// P8/T026 — closeout gate on the real close path (缺口二).
// `readDeliveryClaims` already returns `closeout.status`; before this gate the
// close only read `claims.claims`, so a task whose closeout had started and
// failed (e.g. `CLOSEOUT_ENVELOPE_MISSING`) could still deliver. The negative
// control plants exactly that started-but-failed closeout and requires the
// close to refuse by name with a non-zero CLI exit.
import {afterEach,expect,it} from "vitest";
import {execFileSync,spawnSync} from "node:child_process";
import {mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {bootstrapTask} from "../../tools/cli/task-bootstrap.mjs";
import {prepareDeliveryClosePlan,confirmClosePlan,authorizeClosePlan,executeClosePlan} from "../../core/task-close.mjs";

const ROOT=resolve(import.meta.dirname,"../..");
const STAGES=["make-decision","build-plan","build-code"];
const roots=[];
afterEach(()=>{while(roots.length)rmSync(roots.pop(),{recursive:true,force:true});});
const stepsOf=stage=>JSON.parse(readFileSync(join(ROOT,"workflows",stage,"steps.json"),"utf8")).steps.map(step=>step.step_slug);

async function fixture(){
  const root=realpathSync(mkdtempSync(join(tmpdir(),"owned-closeout-gate-")));roots.push(root);
  const repo=join(root,"repo"),bare=join(root,"origin.git"),storage=join(root,"storage"),home=join(root,"home");
  for(const dir of[repo,bare,storage,home])mkdirSync(dir);
  const env={...process.env,HOME:home,WORKFLOWHUB_TASK_DIR:storage};
  for(const key of Object.keys(env))if(key.startsWith("GIT_"))delete env[key];
  const git=(cwd,args)=>execFileSync("git",args,{cwd,env,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  git(repo,["init","-q","-b","main"]);git(repo,["config","user.name","Owned closeout"]);git(repo,["config","user.email","owned@test.invalid"]);
  writeFileSync(join(repo,"README.md"),"owned base\n");git(repo,["add","README.md"]);git(repo,["commit","-qm","base"]);
  git(bare,["init","--bare","-q"]);git(repo,["remote","add","origin",bare]);git(repo,["push","-q","origin","main"]);
  const taskId="owned-closeout";
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env,home});
  const wt=boot.workspace.worktree_root,taskDir=boot.task_path,materials=join(wt,"specs",taskId);
  mkdirSync(materials,{recursive:true});
  writeFileSync(join(materials,"decision-log.md"),"# Current decision\n## 任务身份\n- **任务类型**：普通任务\n");
  writeFileSync(join(materials,"spec.md"),"# Owned actual delivery\n");
  writeFileSync(join(taskDir,"facts.jsonl"),JSON.stringify({record_kind:"stage",task_id:taskId,stage:"verify-code",source:"owned closeout fixture",created_at:"2026-10-20T00:00:00Z"})+"\n");
  // The declared-step gate is not this case's subject: seed every declared step
  // with its controlled claim and consumer table row (same shape as the P9
  // hard-gate sample). With that gate satisfied the only variable left is the
  // closeout status.
  mkdirSync(join(taskDir,"quality","evidence"),{recursive:true});
  const claims=[],table=[];
  for(const stage of STAGES){
    for(const slug of stepsOf(stage)){
      const source=`workflows/${stage}/steps.json`,ref=`quality/evidence/${stage}-${slug}.json`;
      writeFileSync(join(taskDir,ref),`${JSON.stringify({task_id:taskId,source,step_slug:slug,reader:"owned closeout fixture",inputs:["controlled observation"],observation:"controlled observation read back",criteria_ref:`workflows/${stage}/SKILL.md#方法`,conclusion:"completed",limits:[]})}\n`);
      claims.push({kind:"quality_evidence",source,step_slug:slug,ref,sha256:"0".repeat(64),command:"read controlled claim",exit_code:0,failure_signature:"none"});
      table.push(`| [${stage} steps:1](<../../${source}#L1>) \`${slug}\` | 受控观察 | human | 同 source 只替泛句 |`);
    }
  }
  writeFileSync(join(materials,"step-consumer-design.md"),`# 步骤消费者\n\n${table.join("\n")}\n`);
  writeFileSync(join(taskDir,"facts.jsonl"),readFileSync(join(taskDir,"facts.jsonl"),"utf8")+JSON.stringify({record_kind:"step_claims",task_id:taskId,created_at:"2026-10-20T00:00:00Z",evidence:{value:claims}})+"\n");
  return{root,repo,wt,taskDir,taskId,env,git};
}

function closeCli(f,args){
  const cli=join(ROOT,"tools/cli/task-close.mjs");
  const result=spawnSync(process.execPath,[cli,...args],{cwd:f.wt,env:f.env,encoding:"utf8"});
  return{exit:result.status,stdout:result.stdout.trim(),stderr:result.stderr.trim()};
}

it("refuses a failed closeout by name with a non-zero exit and no Git action",async()=>{
  const f=await fixture();
  // A started closeout: the external-write directory exists, so the consumer
  // does not read it as `not_started`; with no envelope and no record it is
  // `fail`.
  mkdirSync(join(f.taskDir,"quality/evidence/closeout/external-writes"),{recursive:true});
  const p=await prepareDeliveryClosePlan({taskDir:f.taskDir});
  const c=await confirmClosePlan({taskDir:f.taskDir,planRef:p.plan_ref,replyText:"Approve this exact owned closeout plan."});
  await authorizeClosePlan({taskDir:f.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref});
  const base=f.git(f.repo,["rev-parse","HEAD"]);
  const run=closeCli(f,["execute","--project=workflowhub",`--task=${f.taskId}`,`--plan-ref=${p.plan_ref}`,`--confirmation-ref=${c.confirmation_ref}`]);
  expect(run.exit,run.stderr||run.stdout).toBe(1);
  const result=JSON.parse(run.stdout);
  expect(result.status).toBe("failed");
  expect(result.operation).toBe("closeout");
  expect(result.error.code).toBe("CLOSEOUT_GAPS_REJECTED");
  expect(result.error.message).toContain("CLOSEOUT_ENVELOPE_MISSING");
  expect(result.error.message).toContain("CLOSEOUT_EXTERNAL_WRITES_MISSING");
  expect(f.git(f.repo,["rev-parse","HEAD"])).toBe(base);
  expect(f.git(f.repo,["ls-remote","--heads","origin","refs/heads/main"]).split(/\s/)[0]).toBe(base);
  const failure=JSON.parse(readFileSync(result.failure_ref,"utf8"));
  expect(failure).toMatchObject({operation:"closeout",status:"failed",plan_ref:p.plan_ref});
  // Removing the started closeout restores the prior `not_started` fact; the
  // same plan then completes, so the refusal is the failed status, not a
  // blanket block on every close.
  rmSync(join(f.taskDir,"quality/evidence/closeout/external-writes"),{recursive:true,force:true});
  const final=await executeClosePlan({taskDir:f.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,graphTimeoutMs:1000});
  expect(final.status,JSON.stringify(final.error)).toBe("completed");
});
