import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync, readdirSync, lstatSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, basename } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as workspaceCheck from "../../runtime/interface/workspace-check.mjs";
import { prepareDeliveryClosePlan, confirmClosePlan, authorizeClosePlan, executeClosePlan, inspectDeliveryCloseState, closeDelivery } from "../../core/task-close.mjs";
const roots=[];let counter=0;
afterEach(()=>{while(roots.length)rmSync(roots.pop(),{recursive:true,force:true});});
function git(root,args){return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();}
function enableFsmonitorNoChangeHook(s,path){
 const hook=join(s.base,"fsmonitor-no-change.sh");
 writeFileSync(hook,"#!/bin/sh\nprintf 'token\\0'\n",{mode:0o700});
 git(s.worktree,["config","--local","core.fsmonitor",hook]);
 git(s.worktree,["config","--local","core.fsmonitorHookVersion","2"]);
 git(s.worktree,["status","--porcelain=v1"]);
 git(s.worktree,["update-index","--fsmonitor"]);
 expect(git(s.worktree,["ls-files","-f","-z","--",path])[0]).toBe("h");
}
// The declared-step gate (core/task-close.mjs) reads real step claims and the
// material's step-consumer declaration. Fixtures seed both so this file keeps
// judging its own subject (authorization, cleanup, resume) instead of tripping
// the gate. Evidence shape follows the P9 hard-gate sample.
const GATE_STEPS=[["make-decision","module-convergence"],["build-plan","spec-plan"],...["write-red-tests","implement-change","inspect-and-route-actual-tests","run-tests","inspect-acceptance-and-ui","scan-diff","review-change","analyze-review-findings"].map(slug=>["build-code",slug])];
function seedStepEvidence(taskDir,materials,id){
  mkdirSync(join(taskDir,"quality","evidence"),{recursive:true});
  const claims=[],table=[];
  for(const[stage,slug]of GATE_STEPS){
    const source=`workflows/${stage}/steps.json`,ref=`quality/evidence/${slug}.json`;
    writeFileSync(join(taskDir,ref),JSON.stringify({task_id:id,source,step_slug:slug,reader:"owned close fixture",inputs:["controlled observation"],observation:"controlled observation read back",criteria_ref:`workflows/${stage}/SKILL.md#方法`,conclusion:"completed",limits:[]})+"\n");
    claims.push({kind:"quality_evidence",source,step_slug:slug,ref,sha256:"0".repeat(64),command:"read controlled claim",exit_code:0,failure_signature:"none"});
    table.push(`| [${stage} steps:1](<../../${source}#L1>) \`${slug}\` | 受控观察 | human | 同 source 只替泛句 |`);
  }
  writeFileSync(join(materials,"step-consumer-design.md"),`# 步骤消费者\n\n${table.join("\n")}\n`);
  const facts=readFileSync(join(taskDir,"facts.jsonl"),"utf8").trim().split("\n").map(line=>JSON.parse(line));
  facts[0]={...facts[0],evidence:{value:claims}};
  writeFileSync(join(taskDir,"facts.jsonl"),facts.map(row=>JSON.stringify(row)).join("\n")+"\n");
}
function fixture({existing=false,remoteTask=true,ignoredPaths=[]}={}){
  const base=realpathSync(mkdtempSync(join(tmpdir(),"workflowhub-close-narrow-")));roots.push(base);
  const repo=join(base,"repo"),bare=join(base,"origin.git"),id=`close-${++counter}`,worktree=join(base,`repo-${id}`),taskDir=join(base,"storage","Projects","workflowhub","tasks",id);
  mkdirSync(repo);mkdirSync(bare);mkdirSync(taskDir,{recursive:true});
  git(repo,["init","-q","-b","main"]);git(repo,["config","user.name","Owned close fixture"]);git(repo,["config","user.email","fixture@local.invalid"]);
  const hooks=join(base,"hooks");mkdirSync(hooks);git(repo,["config","core.hooksPath",hooks]);
  writeFileSync(join(repo,"README.md"),"base\n");
  if(ignoredPaths.length)writeFileSync(join(repo,".gitignore"),`${ignoredPaths.join("\n")}\n`);
  mkdirSync(join(repo,"quality/evidence/build-code"),{recursive:true});
  writeFileSync(join(repo,"quality/evidence/build-code/historical-review.md"),"committed historical review\n");
  git(repo,["add","README.md","quality/evidence/build-code/historical-review.md",...(ignoredPaths.length?[".gitignore"]:[])]);git(repo,["commit","-qm","base"]);
  git(bare,["init","--bare","-q"]);git(repo,["remote","add","origin",bare]);git(repo,["push","-q","origin","main"]);
  const branch=`task/workflowhub/${id}`;git(repo,["worktree","add","-q","-b",branch,worktree,"main"]);
  const source=`specs/${id}`;mkdirSync(join(worktree,source),{recursive:true});writeFileSync(join(worktree,source,"decision-log.md"),"# Decision\n");writeFileSync(join(worktree,source,"spec.md"),"# Spec\n");
  git(worktree,["add",source]);git(worktree,["commit","-qm","materials"]);if(remoteTask)git(worktree,["push","-q","origin",branch]);
  writeFileSync(join(taskDir,"task.json"),JSON.stringify({schema_version:"1.0.0",project_name:"workflowhub",task_id:id,created_at:"2026-10-02T00:00:00Z",target_repo_root:repo,record_model:"vnext-single-write",activation_cohort:"post",...(existing?{workspace_mode:"existing",workspace_root:worktree}:{})})+"\n");
  writeFileSync(join(taskDir,"facts.jsonl"),JSON.stringify({record_kind:"stage",task_id:id,stage:"build-code",source:"owned-close-fixture",created_at:"2026-10-20T00:00:00Z"})+"\n");
  seedStepEvidence(taskDir,join(worktree,source),id);
  return {base,repo,bare,worktree,id,taskDir,branch,source,delivery:{remote:"origin",target_branch:"main",task_branch:branch,spec_source_path:source,spec_archive_path:`specs/archive/${id}`}};
}
async function prepare(s,mode){return prepareDeliveryClosePlan({taskDir:s.taskDir,delivery:s.delivery,...(mode?{closeMode:mode}:{})});}
async function confirm(s,p,outcome="confirmed",replyText="Owned fixture explicit reply"){return confirmClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,outcome,replyText});}
async function authorized(s,p){const c=await confirm(s,p);await authorizeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref});return c;}
async function execute(s,p,c){return executeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref});}

it("allows unchanged tracked historical evidence but rejects dirty or new execution sidecars",async()=>{
 const s=fixture(),historical="quality/evidence/build-code/historical-review.md",historicalPath=join(s.worktree,historical);
 const original=readFileSync(historicalPath);
 expect(original.toString("utf8")).toBe("committed historical review\n");
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
 await expect(prepare(s)).resolves.toMatchObject({quality_status:"unknown"});
 writeFileSync(historicalPath,"changed tracked review\n");
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).not.toBe("");
 await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
 writeFileSync(historicalPath,original);
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
 const sidecar="quality/evidence/build-code/current-output.json";
 writeFileSync(join(s.worktree,sidecar),"unpublished execution output\n");
 expect(git(s.worktree,["status","--porcelain=v1","--",sidecar])).toBe(`?? ${sidecar}`);
 await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
 writeFileSync(join(s.worktree,".gitignore"),"quality/evidence/build-code/ignored-output.log\n");
 const ignored="quality/evidence/build-code/ignored-output.log";
 writeFileSync(join(s.worktree,ignored),"ignored unpublished output\n");
 expect(git(s.worktree,["status","--porcelain=v1","--ignored","--",ignored])).toBe(`!! ${ignored}`);
 await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
});

it("rejects tracked sidecars hidden from status by index flags",async()=>{
 for(const flag of ["assume-unchanged","skip-worktree"]){
  const s=fixture(),historical="quality/evidence/build-code/historical-review.md",path=join(s.worktree,historical);
  git(s.worktree,["update-index",`--${flag}`,"--",historical]);
  writeFileSync(path,`${flag} changed historical review\n`);
  expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
  expect(git(s.worktree,["ls-files","-v","--",historical])[0]).toBe(flag==="assume-unchanged"?"h":"S");
  await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
 }
});


it("keeps clean skip-worktree sidecars fail-closed",async()=>{
 const s=fixture(),historical="quality/evidence/build-code/historical-review.md",path=join(s.worktree,historical),original=readFileSync(path);
 git(s.worktree,["update-index","--skip-worktree",historical]);
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
 expect(git(s.worktree,["ls-files","-v","-z","--",historical])[0]).toBe("S");
 await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
 expect(readFileSync(path)).toEqual(original);
});

it("allows clean fsmonitor-valid historical evidence at close planning",async()=>{
 const s=fixture(),historical="quality/evidence/build-code/historical-review.md",path=join(s.worktree,historical);
 enableFsmonitorNoChangeHook(s,historical);
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
 expect(git(s.worktree,["ls-files","-v","-z","--",historical])[0]).toBe("H");
 expect(git(s.worktree,["ls-files","-f","-z","--",historical])[0]).toBe("h");
 await expect(prepare(s)).resolves.toMatchObject({quality_status:"unknown"});
 expect(existsSync(path)).toBe(true);
 expect(readFileSync(path,"utf8")).toBe("committed historical review\n");
});

it("rejects stale fsmonitor-valid tracked sidecars hidden from status",async()=>{
 const s=fixture(),historical="quality/evidence/build-code/historical-review.md",path=join(s.worktree,historical),changedBytes="fsmonitor-valid hidden historical review\n";
 enableFsmonitorNoChangeHook(s,historical);
 expect(git(s.worktree,["ls-files","-v","-z","--",historical])[0]).toBe("H");
 expect(git(s.worktree,["ls-files","-f","-z","--",historical])[0]).toBe("h");
 writeFileSync(path,changedBytes,"utf8");
 expect(git(s.worktree,["status","--porcelain=v1","--",historical])).toBe("");
 expect(git(s.worktree,["ls-files","-f","-z","--",historical])[0]).toBe("h");
 expect(git(s.worktree,["-c","core.fsmonitor=false","--no-optional-locks","status","--porcelain=v1","--",historical])).toContain(historical);
 await expect(prepare(s)).rejects.toMatchObject({code:"CLOSE_EXECUTION_SIDECARS"});
 expect(readFileSync(path,"utf8")).toBe(changedBytes);
});

it("reports unknown ignored worktree bytes as formally unsafe", async()=>{
 const s=fixture({ignoredPaths:["private-notes/"]}),plan=await prepare(s);
 const path=join(s.worktree,"private-notes","note.txt");mkdirSync(dirname(path),{recursive:true});writeFileSync(path,"unique private note\n");
 expect(git(s.worktree,["status","--porcelain=v1","--ignored","--","private-notes/note.txt"])).toBe("!! private-notes/");
 const status=await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:plan.plan_ref});
 expect(status.facts.formal_cleanup_safe).toBe(false);
 expect(readFileSync(path,"utf8")).toBe("unique private note\n");
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain(`worktree ${s.worktree}`);
 expect(git(s.repo,["rev-parse",`refs/heads/${s.branch}`])).toBe(git(s.worktree,["rev-parse","HEAD"]));
});

it("retains the remote task branch when unknown ignored bytes block worktree cleanup", async()=>{
 const s=fixture({ignoredPaths:["private-notes/"]}),plan=await prepare(s),confirmation=await authorized(s,plan);
 const path=join(s.worktree,"private-notes","note.txt"),remoteRef=`refs/heads/${s.branch}`;
 mkdirSync(dirname(path),{recursive:true});writeFileSync(path,"unique private note\n");
 const remoteHead=git(s.bare,["rev-parse",remoteRef]),result=await execute(s,plan,confirmation);
 expect(result).toMatchObject({status:"failed",operation:"cleanup",error:{code:"CLEANUP_UNSAFE"}});
 const delivered=result.records.find(row=>row.operation==="commit").source_head;
 expect(git(s.bare,["rev-parse",remoteRef])).toBe(delivered);
 expect(delivered).not.toBe(remoteHead);
 expect(readFileSync(path,"utf8")).toBe("unique private note\n");
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain(`worktree ${s.worktree}`);
 expect(git(s.repo,["rev-parse",remoteRef])).toBe(git(s.worktree,["rev-parse","HEAD"]));
});

it.each(["assume-unchanged","skip-worktree"])("blocks non-sidecar tracked changes hidden by %s before close",async(flag)=>{
 const prepared=fixture(),preparePath=join(prepared.worktree,"README.md"),preparedBytes=`${flag} hidden before prepare\n`;
 git(prepared.worktree,["update-index",`--${flag}`,"--","README.md"]);
 writeFileSync(preparePath,preparedBytes);
 expect(git(prepared.worktree,["status","--porcelain=v1","--","README.md"])).toBe("");
 expect(git(prepared.worktree,["ls-files","-v","--","README.md"])[0]).toBe(flag==="assume-unchanged"?"h":"S");
 await expect(prepare(prepared)).rejects.toMatchObject({code:"CLEANUP_UNSAFE"});
 expect(readFileSync(preparePath,"utf8")).toBe(preparedBytes);
 expect(existsSync(prepared.worktree)).toBe(true);
 expect(git(prepared.repo,["worktree","list","--porcelain"])).toContain(`worktree ${prepared.worktree}`);
 const preparedHead=git(prepared.worktree,["rev-parse","HEAD"]);
 expect(git(prepared.repo,["rev-parse",`refs/heads/${prepared.branch}`])).toBe(preparedHead);

 const executing=fixture(),executePath=join(executing.worktree,"README.md"),executeBytes=`${flag} hidden during execute\n`;
 const plan=await prepare(executing),confirmation=await authorized(executing,plan),executeHead=git(executing.worktree,["rev-parse","HEAD"]);
 git(executing.worktree,["update-index",`--${flag}`,"--","README.md"]);
 writeFileSync(executePath,executeBytes);
 expect(git(executing.worktree,["status","--porcelain=v1","--","README.md"])).toBe("");
 expect(git(executing.worktree,["ls-files","-v","--","README.md"])[0]).toBe(flag==="assume-unchanged"?"h":"S");
 const status=await inspectDeliveryCloseState({taskDir:executing.taskDir,planRef:plan.plan_ref});
 expect(status.facts.formal_cleanup_safe).toBe(false);
 const result=await execute(executing,plan,confirmation);
 expect(result).toMatchObject({status:"failed",operation:"commit",error:{code:"CLEANUP_UNSAFE"}});
 expect(readFileSync(executePath,"utf8")).toBe(executeBytes);
 expect(existsSync(executing.worktree)).toBe(true);
 expect(git(executing.repo,["worktree","list","--porcelain"])).toContain(`worktree ${executing.worktree}`);
 expect(git(executing.worktree,["rev-parse","HEAD"])).toBe(executeHead);
 expect(git(executing.repo,["rev-parse",`refs/heads/${executing.branch}`])).toBe(executeHead);
});

it.each(["assume-unchanged","skip-worktree"])("rejects a tracked non-sidecar change injected by the final target push hook with %s before cleanup",async(flag)=>{
 const s=fixture(),plan=await prepare(s);
 expect(plan.plan.steps).toEqual(["commit","merge","archive","push","cleanup"]);
 const confirmation=await authorized(s,plan),path=join(s.worktree,"README.md"),bytes="post-receive hidden cleanup change\n";
 const hook=join(s.bare,"hooks","post-receive");
 // The push hook runs after the last pre-push status guard and immediately
 // before the close transaction enters its cleanup operation.
 writeFileSync(hook,`#!${process.execPath}\nconst fs=require("node:fs"),cp=require("node:child_process");const input=fs.readFileSync(0,"utf8");if(!input.split(/\\r?\\n/).some(line=>line.endsWith("refs/heads/main")))process.exit(0);const env={...process.env};for(const key of Object.keys(env))if(key.startsWith("GIT_"))delete env[key];const r=cp.spawnSync("git",["update-index",${JSON.stringify(`--${flag}`)},"--","README.md"],{cwd:${JSON.stringify(s.worktree)},env,encoding:"utf8"});if(r.error)throw r.error;if(r.status!==0){process.stderr.write(r.stderr||"");process.exit(r.status??1);}fs.writeFileSync(${JSON.stringify(path)},${JSON.stringify(bytes)});\n`,{mode:0o700});
 const result=await execute(s,plan,confirmation);
 expect(result).toMatchObject({status:"failed",operation:"cleanup",error:{code:"CLEANUP_UNSAFE"}});
 expect(result.records.map(row=>row.operation)).toEqual(plan.plan.steps.slice(0,-1));
 expect(git(s.worktree,["status","--porcelain=v1","--","README.md"])).toBe("");
 expect(git(s.worktree,["ls-files","-v","--","README.md"])[0]).toBe(flag==="assume-unchanged"?"h":"S");
 expect(readFileSync(path,"utf8")).toBe(bytes);
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain(`worktree ${s.worktree}`);
 expect(git(s.repo,["rev-parse",`refs/heads/${s.branch}`])).toBe(git(s.worktree,["rev-parse","HEAD"]));
 expect(result.physical.facts.formal_cleanup_safe).toBe(false);
});

it("lets Git preserve a fsmonitor-valid edit injected at final worktree removal",async()=>{
 const s=fixture(),path=join(s.worktree,"README.md"),bytes="last-moment fsmonitor change\n";
 enableFsmonitorNoChangeHook(s,"README.md");
 const plan=await prepare(s),confirmation=await authorized(s,plan),realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),bin=join(s.base,"race-bin"),savedPath=process.env.PATH;
 mkdirSync(bin);
 writeFileSync(join(bin,"git"),`#!/bin/sh
if [ "$1" = "-c" ] && [ "$2" = "core.fsmonitor=false" ] && [ "$3" = "worktree" ] && [ "$4" = "remove" ]; then
  "${realGit}" -C "${s.worktree}" update-index --fsmonitor-valid -- README.md || exit $?
  test "$("${realGit}" -C "${s.worktree}" ls-files -f -- README.md)" = "h README.md" || exit 97
  printf "%b" ${JSON.stringify(bytes)} > ${JSON.stringify(path)}
fi
exec "${realGit}" "$@"
`,{mode:0o700});
 let result;
 try { process.env.PATH=`${bin}:${savedPath}`; result=await execute(s,plan,confirmation); }
 finally { if(savedPath===undefined)delete process.env.PATH;else process.env.PATH=savedPath; }
 expect(result).toMatchObject({status:"failed",operation:"cleanup"});
 expect(readFileSync(path,"utf8")).toBe(bytes);
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain(`worktree ${s.worktree}`);
 expect(git(s.repo,["rev-parse",`refs/heads/${s.branch}`])).toBe(git(s.worktree,["rev-parse","HEAD"]));
});

it.each(["assume-unchanged", "skip-worktree"])("preserves a tracked edit injected with %s after the final close scan", async (flag) => {
 const s=fixture(),path=join(s.worktree,"README.md"),bytes="last-moment "+flag+" change\n",trigger=join(s.base,"index-flag-race-triggered"),countFile=join(s.base,"index-flag-race-count"),lockError=join(s.base,"index-lock-error"),targetHeadBefore=join(s.base,"target-head-before-remove");
 const plan=await prepare(s),confirmation=await authorized(s,plan),realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),bin=join(s.base,"index-flag-race-"+flag),savedPath=process.env.PATH,expectedTag=flag==="assume-unchanged"?"h":"S";
 mkdirSync(bin);
 const wrapper=[
  "#!/bin/sh",
  "real_git="+JSON.stringify(realGit),
  "status_count="+JSON.stringify(countFile),
  "trigger="+JSON.stringify(trigger),
  "lock_error="+JSON.stringify(lockError),
  "target_head_before="+JSON.stringify(targetHeadBefore),
  "if [ \"$(pwd)\" = "+JSON.stringify(s.worktree)+" ] && [ \"$1\" = \"symbolic-ref\" ] && [ \"$2\" = \"--quiet\" ] && [ \"$3\" = \"--short\" ] && [ \"$4\" = \"HEAD\" ]; then",
  "  \"$real_git\" \"$@\"",
  "  command_status=$?",
  "  count=0",
  "  if [ -f \"$status_count\" ]; then read count < \"$status_count\"; fi",
  "  count=$((count + 1))",
  "  printf \"%s\\n\" \"$count\" > \"$status_count\"",
  "  if [ \"$count\" -eq 3 ]; then",
  "    \"$real_git\" -C "+JSON.stringify(s.repo)+" rev-parse main > \"$target_head_before\" || exit $?",
  "    env -u GIT_INDEX_FILE \"$real_git\" -C "+JSON.stringify(s.worktree)+" update-index --"+flag+" -- README.md || exit $?",
  "    test \"$(env -u GIT_INDEX_FILE \"$real_git\" -C "+JSON.stringify(s.worktree)+" ls-files -v -- README.md)\" = "+JSON.stringify(expectedTag+" README.md")+" || exit 97",
  "    printf \"%b\" "+JSON.stringify(bytes)+" > "+JSON.stringify(path),
  "    printf \"%s\\n\" \"$count\" > \"$trigger\"",
  "  fi",
  "  exit \"$command_status\"",
  "fi",
  "if [ \"$1\" = \"-c\" ] && [ \"$2\" = \"core.fsmonitor=false\" ] && [ \"$3\" = \"worktree\" ] && [ \"$4\" = \"remove\" ]; then",
  "  if env -u GIT_INDEX_FILE \"$real_git\" -C "+JSON.stringify(s.worktree)+" update-index --assume-unchanged -- README.md 2>\"$lock_error\"; then exit 98; fi",
  "  grep -q \"index.lock\" \"$lock_error\" || exit 99",
  "fi",
  "exec \"$real_git\" \"$@\""
 ].join("\n")+"\n";
 writeFileSync(join(bin,"git"),wrapper,{mode:0o700});
 let result;
 try { process.env.PATH=bin+":"+savedPath; result=await execute(s,plan,confirmation); }
 finally { if(savedPath===undefined)delete process.env.PATH;else process.env.PATH=savedPath; }
 expect(readFileSync(trigger,"utf8")).toBe("3\n");
 expect(readFileSync(lockError,"utf8")).toContain("index.lock");
 expect(result).toMatchObject({status:"failed",operation:"cleanup"});
 expect(result.error.message).toMatch(/contains modified or untracked files/);
 expect(git(s.worktree,["ls-files","-v","--","README.md"])[0]).toBe(expectedTag);
 expect(readFileSync(path,"utf8")).toBe(bytes);
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain("worktree "+s.worktree);
 const delivered=result.records.find(row=>row.operation==="commit").source_head;
 expect(git(s.repo,["rev-parse","refs/heads/"+s.branch])).toBe(delivered);
 expect(git(s.worktree,["rev-parse","HEAD"])).toBe(delivered);
 expect(delivered).not.toBe(plan.plan.source.head);
 expect(git(s.repo,["show",`${delivered}:README.md`])).toBe("base");
 expect(git(s.repo,["ls-tree","-r","--name-only",delivered,"--",`specs/archive/${s.id}`])).toContain(`specs/archive/${s.id}/spec.md`);
 expect(git(s.repo,["rev-parse","main"])).toBe(readFileSync(targetHeadBefore,"utf8").trim());
});

it("lets Git preserve an ordinary edit injected at final worktree removal",async()=>{
 const s=fixture(),path=join(s.worktree,"README.md"),bytes="last-moment ordinary change\n",trigger=join(s.base,"ordinary-race-triggered");
 const plan=await prepare(s),confirmation=await authorized(s,plan),realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),bin=join(s.base,"ordinary-race-bin"),savedPath=process.env.PATH;
 mkdirSync(bin);
 writeFileSync(join(bin,"git"),`#!/bin/sh
if [ "$1" = "-c" ] && [ "$2" = "core.fsmonitor=false" ] && [ "$3" = "worktree" ] && [ "$4" = "remove" ]; then
  printf "%b" ${JSON.stringify(bytes)} > ${JSON.stringify(path)}
  printf "triggered\\n" > ${JSON.stringify(trigger)}
fi
exec "${realGit}" "$@"
`,{mode:0o700});
 let result;
 try { process.env.PATH=`${bin}:${savedPath}`; result=await execute(s,plan,confirmation); }
 finally { if(savedPath===undefined)delete process.env.PATH;else process.env.PATH=savedPath; }
 expect(readFileSync(trigger,"utf8")).toBe("triggered\n");
 expect(result).toMatchObject({status:"failed",operation:"cleanup"});
 expect(result.error.message).toMatch(/contains modified or untracked files/);
 expect(readFileSync(path,"utf8")).toBe(bytes);
 expect(existsSync(s.worktree)).toBe(true);
 expect(git(s.repo,["worktree","list","--porcelain"])).toContain(`worktree ${s.worktree}`);
 expect(git(s.repo,["rev-parse",`refs/heads/${s.branch}`])).toBe(git(s.worktree,["rev-parse","HEAD"]));
});

it.each(["merge", "archive", "push", "cleanup"])("N12 cancellation during %s async preflight leaves the action unsent and resumes the original plan", async (operation) => {
 const saved={...process.env},s=fixture(),bin=join(s.base,"bin"),calls=join(s.base,"preflight-calls.jsonl"),state=join(s.base,"preflight-pr.json"),identity=lstatSync(s.base);
 const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim();let spy,running,release;
 try {
  mkdirSync(bin);writeFileSync(calls,"");git(s.repo,["remote","set-url","origin","https://github.com/owned/p4-preflight.git"]);
  // The Git and GH command seams stay local: every transport command goes to
  // this fixture's bare repo; the fake GH command only reads/writes local JSON.
  writeFileSync(join(bin,"git"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process');let args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);fs.appendFileSync(${JSON.stringify(calls)},JSON.stringify({tool:'git',args})+'\\n');if(['push','fetch','ls-remote'].includes(args[0])){args=args.map(x=>x==='origin'?${JSON.stringify(s.bare)}:x);if(args.some(x=>/^https?:|^git@/.test(x)))process.exit(96);}const r=cp.spawnSync(${JSON.stringify(realGit)},args,{cwd:process.cwd(),env:process.env,encoding:'utf8'});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exit(r.status??97);\n`,{mode:0o700});
  writeFileSync(join(bin,"gh"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process'),args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);fs.appendFileSync(${JSON.stringify(calls)},JSON.stringify({tool:'gh',args})+'\\n');if(args[0]==='--version'){console.log('owned local gh transport');}else if(args[0]==='auth'){process.exit(0);}else if(args[0]==='repo'){console.log(JSON.stringify({nameWithOwner:'owned/p4-preflight',defaultBranchRef:{name:'main'},viewerPermission:'WRITE'}));}else if(args[0]==='pr'&&args[1]==='create'){const oid=cp.execFileSync(${JSON.stringify(realGit)},['rev-parse','HEAD'],{encoding:'utf8'}).trim();fs.writeFileSync(${JSON.stringify(state)},JSON.stringify({headRefName:${JSON.stringify(s.branch)},baseRefName:'main',headRefOid:oid,url:'https://github.com/owned/p4-preflight/pull/1',number:1}));console.log('https://github.com/owned/p4-preflight/pull/1');}else if(args[0]==='pr'&&(args[1]==='view'||args[1]==='list')){console.log(JSON.stringify(fs.existsSync(${JSON.stringify(state)})?(args[1]==='view'?JSON.parse(fs.readFileSync(${JSON.stringify(state)})):[JSON.parse(fs.readFileSync(${JSON.stringify(state)}))]):[]));}else process.exit(98);\n`,{mode:0o700});
  Object.assign(process.env,{PATH:bin+':'+saved.PATH,WORKFLOWHUB_TASK_DIR:join(s.base,'storage')});
  const p=await prepare(s),c=await authorized(s,p),controller=new AbortController();
  expect(p.plan.steps).toEqual(["commit","push-task","pr","merge","archive","push","cleanup"]);
  const confirmation=readFileSync(c.confirmation_ref),authDir=join(s.taskDir,"quality/evidence/git-authorizations");
  const consumes=()=>readdirSync(authDir).filter(name=>name.includes("-consumed-")).sort().map(name=>({name,bytes:readFileSync(join(authDir,name),"utf8")}));
  const physical=()=>({target:git(s.repo,["rev-parse","HEAD"]),source:git(s.worktree,["rev-parse","HEAD"]),localRefs:git(s.repo,["for-each-ref","--format=%(refname):%(objectname)"]),remoteRefs:git(s.bare,["for-each-ref","--format=%(refname):%(objectname)"]),sourceMaterials:existsSync(join(s.repo,s.source)),archive:existsSync(join(s.repo,`specs/archive/${s.id}`)),worktree:existsSync(s.worktree)});
  let enteredResolve,checks=0;const entered=new Promise(resolve=>enteredResolve=resolve),gate=new Promise(resolve=>release=resolve),original=workspaceCheck.assertCleanTarget;
  const pauseAt=2+["merge","archive","push","cleanup"].indexOf(operation);
  spy=vi.spyOn(workspaceCheck,"assertCleanTarget").mockImplementation(async options=>{
   await original(options);
   if(++checks===pauseAt){enteredResolve();await gate;}
  });
  running=executeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,signal:controller.signal});
  await Promise.race([entered,running.then(()=>{throw Error("async preflight was not reached");})]);
  const before=physical(),beforeConsumes=consumes(),beforeActions=(await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:p.plan_ref})).step_records;
  const expected=p.plan.steps.slice(0,p.plan.steps.indexOf(operation));
  expect(beforeActions.map(row=>row.operation)).toEqual(expected);
  expect(beforeConsumes.some(row=>JSON.parse(row.bytes).step_id===`${p.plan_ref}:${operation}`)).toBe(false);
  controller.abort("owned async preflight cancellation");release();const cancelled=await running;
  expect(cancelled.status).toBe("cancelled");expect(cancelled.records.map(row=>row.operation)).toEqual(expected);
  expect(cancelled.physical.step_records).toEqual(beforeActions);
  expect(consumes()).toEqual(beforeConsumes);expect(physical()).toEqual(before);
  spy.mockRestore();spy=undefined;
  const resumed=await execute(s,p,c);
  expect(resumed.status).toBe("completed");expect(resumed.records.map(row=>row.operation)).toEqual(p.plan.steps);
  expect(resumed.physical.step_records.filter(row=>row.status==="completed").map(row=>row.operation)).toEqual(p.plan.steps);
  expect(readFileSync(c.confirmation_ref)).toEqual(confirmation);
  expect(existsSync(s.worktree)).toBe(false);
  expect(git(s.repo,["cat-file","-e",`main:specs/archive/${s.id}/spec.md`])).toBe("");
  const requests=readFileSync(calls,"utf8").trim().split("\n").map(JSON.parse);
  expect(requests.filter(row=>row.tool==="gh"&&row.args[0]==="pr"&&row.args[1]==="create")).toHaveLength(1);
 } finally {
  release?.();spy?.mockRestore();if(running)await running;
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);
  const current=lstatSync(s.base);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});
  expect(realpathSync(s.base)).toBe(s.base);rmSync(s.base,{recursive:true,force:true});expect(existsSync(s.base)).toBe(false);
 }
}, 30000);

it("N12 invalid cutoff is rejected before any authorized action", async()=>{
 const s=fixture(),p=await prepare(s),c=await authorized(s,p);
 const before=await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:p.plan_ref});
 await expect(executeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,until:"pr"})).rejects.toMatchObject({code:"AUTH_SCOPE"});
 const after=await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:p.plan_ref});
 expect(after.step_records).toEqual(before.step_records);expect(git(s.repo,["rev-parse","HEAD"])).toBe(p.plan.target_head);
});
it("N12 failed cutoff retains failure and does not report partial", async()=>{
 const s=fixture(),p=await prepare(s),c=await confirm(s,p);
 const out=await executeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,until:"commit"});
 expect(out.status).toBe("failed");expect(out.operation).toBe("commit");expect(out.records).toEqual([]);expect(out).not.toHaveProperty("stopped_at");
 expect(JSON.parse(readFileSync(out.failure_ref))).toMatchObject({operation:"commit",status:"failed"});
});

it("N12 cancellation after completed commit preserves sent push and resumes same confirmation without repeat", async()=>{
 const saved={...process.env},s=fixture({existing:true,remoteTask:false}),bin=join(s.base,"bin"),calls=join(s.base,"calls.jsonl"),state=join(s.base,"pr.json"),marker=join(s.base,"push-ready"),release=join(s.base,"push-release"),hook=join(s.base,"hooks","pre-push");
 const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),rootIdentity=lstatSync(s.base);let child,closed=false,childDone;
 try{
  mkdirSync(bin);writeFileSync(calls,"");git(s.repo,["remote","set-url","origin","https://github.com/owned/p4-cancel.git"]);
  writeFileSync(join(bin,"git"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process');let args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);fs.appendFileSync(${JSON.stringify(calls)},JSON.stringify({tool:'git',args})+'\\n');if(['push','fetch','ls-remote'].includes(args[0])){args=args.map(x=>x==='origin'?${JSON.stringify(s.bare)}:x);if(args.some(x=>/^https?:|^git@/.test(x)))process.exit(96);}const r=cp.spawnSync(${JSON.stringify(realGit)},args,{cwd:process.cwd(),env:process.env,encoding:'utf8'});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exit(r.status??97);\n`,{mode:0o700});
  writeFileSync(join(bin,"gh"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process'),args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);fs.appendFileSync(${JSON.stringify(calls)},JSON.stringify({tool:'gh',args})+'\\n');if(args[0]==='--version'){console.log('owned local gh transport');}else if(args[0]==='auth'){process.exit(0);}else if(args[0]==='repo'){console.log(JSON.stringify({nameWithOwner:'owned/p4-cancel',defaultBranchRef:{name:'main'},viewerPermission:'WRITE'}));}else if(args[0]==='pr'&&args[1]==='create'){const oid=cp.execFileSync(${JSON.stringify(realGit)},['rev-parse','HEAD'],{encoding:'utf8'}).trim();fs.writeFileSync(${JSON.stringify(state)},JSON.stringify({headRefName:${JSON.stringify(s.branch)},baseRefName:'main',headRefOid:oid,url:'https://github.com/owned/p4-cancel/pull/1',number:1}));console.log('https://github.com/owned/p4-cancel/pull/1');}else if(args[0]==='pr'&&(args[1]==='view'||args[1]==='list')){console.log(JSON.stringify(fs.existsSync(${JSON.stringify(state)})?(args[1]==='view'?JSON.parse(fs.readFileSync(${JSON.stringify(state)})):[JSON.parse(fs.readFileSync(${JSON.stringify(state)}))]):[]));}else process.exit(98);\n`,{mode:0o700});
  Object.assign(process.env,{PATH:bin+':'+saved.PATH,WORKFLOWHUB_TASK_DIR:join(s.base,'storage')});
  writeFileSync(join(s.worktree,"cancel-change.txt"),"planned real commit before cancellation\n");
  const p=await prepare(s),c=await authorized(s,p);expect(p.plan.steps).toEqual(["commit","push-task","pr","merge","archive","push","cleanup"]);
  const confirmationBytes=readFileSync(c.confirmation_ref),confirmationNames=readdirSync(join(s.taskDir,"quality/evidence/human-confirmations"));
  // The hook pauses a real git push before transmission. The parent sends a
  // real OS signal to the CLI, then releases the already-authorized push.
  writeFileSync(hook,`#!${process.execPath}\nconst fs=require('node:fs');fs.writeFileSync(${JSON.stringify(marker)},'actual pre-push reached');const deadline=Date.now()+15000;while(!fs.existsSync(${JSON.stringify(release)})){if(Date.now()>deadline)process.exit(91);Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,10);}\n`,{mode:0o700});
  const cli=new URL('../../tools/cli/task-close.mjs',import.meta.url).pathname,args=[cli,'execute','--project=workflowhub','--task='+s.id,'--task-path='+s.taskDir,'--plan-ref='+p.plan_ref,'--confirmation-ref='+c.confirmation_ref];
  child=spawn(process.execPath,args,{cwd:s.worktree,env:process.env,detached:true,stdio:['ignore','pipe','pipe']});let stdout='',stderr='';child.stdout.on('data',b=>stdout+=b);child.stderr.on('data',b=>stderr+=b);
  childDone=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(code,signal)=>{closed=true;resolve({code,signal});});});
  const deadline=Date.now()+15000;while(!existsSync(marker)){if(closed||Date.now()>deadline)throw Error('pre-push marker not reached: '+stderr);await new Promise(resolve=>setTimeout(resolve,10));}
  const absent=spawnSync(realGit,['show-ref','--verify','--quiet','refs/heads/'+s.branch],{cwd:s.bare,encoding:'utf8'});expect(absent.status).toBe(1);expect(absent.stdout).toBe('');
  child.kill('SIGINT');writeFileSync(release,'release after SIGINT sent');const exit=await childDone;
  const cancelled=JSON.parse(stdout);expect(cancelled.status,'actual CLI cancellation: '+stderr).toBe('cancelled');expect(exit.code).toBe(130);
  expect(cancelled.records.map(row=>row.operation)).toEqual(['commit','push-task']);expect(cancelled.physical.step_records.map(row=>row.operation)).toEqual(['commit','push-task']);
  const committed=git(s.worktree,['rev-parse','HEAD']);expect(committed).not.toBe(p.plan.source.head);expect(git(s.bare,['rev-parse',s.branch])).toBe(committed);expect(git(s.repo,['rev-parse','main'])).toBe(p.plan.target_head);expect(existsSync(state)).toBe(false);
  rmSync(hook);const resumed=await execute(s,p,c);expect(resumed.status).toBe('completed');const replay=await execute(s,p,c);expect(replay.status).toBe('completed');
  expect(replay.physical.step_records).toEqual(resumed.physical.step_records);expect(resumed.physical.step_records.filter(row=>row.status==='completed').map(row=>row.operation)).toEqual(['commit','push-task','pr','merge','archive','push']);
  const actualCalls=readFileSync(calls,'utf8').trim().split('\n').map(JSON.parse);expect(actualCalls.filter(row=>row.tool==='git'&&row.args[0]==='commit'&&row.args.includes('close '+s.id+': publish task source'))).toHaveLength(1);expect(actualCalls.filter(row=>row.tool==='git'&&row.args[0]==='push'&&row.args.includes(s.branch+':'+s.branch))).toHaveLength(1);expect(actualCalls.filter(row=>row.tool==='gh'&&row.args[1]==='create')).toHaveLength(1);
  expect(readFileSync(c.confirmation_ref)).toEqual(confirmationBytes);expect(readdirSync(join(s.taskDir,'quality/evidence/human-confirmations'))).toEqual(confirmationNames);expect(git(s.worktree,['rev-parse','HEAD'])).toBe(committed);
  console.log(JSON.stringify({scenario:'owned local/bare SIGINT during pre-push',external_gh:false,remote_absent_at_hook:absent.status===1,signal_exit:exit.code,cancelled_status:cancelled.status,completed_before_cancel:cancelled.records.map(row=>({operation:row.operation,source_head:row.source_head,target_head:row.target_head})),actual_source_head:committed,remote_task_head:git(s.bare,['rev-parse',s.branch]),target_before_resume:cancelled.records[0].target_head,resumed_status:resumed.status,replayed_status:replay.status,replayed_action_facts_equal:JSON.stringify(replay.physical.step_records)===JSON.stringify(resumed.physical.step_records),completed_once:resumed.physical.step_records.filter(row=>row.status==='completed').map(row=>row.operation),source_commit_calls:actualCalls.filter(row=>row.tool==='git'&&row.args[0]==='commit'&&row.args.includes('close '+s.id+': publish task source')).length,task_push_calls:actualCalls.filter(row=>row.tool==='git'&&row.args[0]==='push'&&row.args.includes(s.branch+':'+s.branch)).length,pr_fixture_create_calls:actualCalls.filter(row=>row.tool==='gh'&&row.args[1]==='create').length,confirmation_ref:c.confirmation_ref,confirmation_unchanged:readFileSync(c.confirmation_ref).equals(confirmationBytes),hook_removed:!existsSync(hook),cli_child_closed:closed}));
 }finally{
  if(child?.pid&&!closed){writeFileSync(release,'finally release');try{process.kill(-child.pid,'SIGKILL');}catch(error){if(error.code!=='ESRCH')throw error;}await childDone;}
  if(existsSync(hook))rmSync(hook);for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);
  const actual=lstatSync(s.base);expect(realpathSync(s.base)).toBe(s.base);expect(dirname(s.base)).toBe(realpathSync(tmpdir()));expect(basename(s.base).startsWith('workflowhub-close-narrow-')).toBe(true);expect([actual.dev,actual.ino]).toEqual([rootIdentity.dev,rootIdentity.ino]);
  const at=roots.indexOf(s.base);expect(at).not.toBe(-1);roots.splice(at,1);rmSync(s.base,{recursive:true});console.log(JSON.stringify({scenario:'owned cancel fixture finally',root:s.base,original_dev:rootIdentity.dev,original_ino:rootIdentity.ino,root_removed:!existsSync(s.base),child_closed:!child||closed}));
 }
},60000);

// Real-service readback only. The coordinator executes one isolated ordinary
// task, displays its URL in chat, then resumes the same plan without a reply.
// No test creates, merges, archives or deletes anything on GitHub. An absent
// input is explicitly unavailable; the local gh fixtures prove no service AC.
const realPrReadback = process.env.WORKFLOWHUB_CARD05_PR_READBACK;
function readRealPrRun(){
 const input=JSON.parse(readFileSync(realPrReadback,"utf8"));
 const plan=JSON.parse(readFileSync(input.plan_ref,"utf8"));
 const load=name=>{
  const receipt=JSON.parse(readFileSync(input[name],"utf8"));
  expect(receipt.exit_code).toBe(0);expect(receipt.cancelled).toBe(false);expect(receipt.timed_out).toBe(false);
  expect(receipt.cwd).toBe(plan.worktree_root);
  expect(receipt.argv).toContain("--plan-ref="+input.plan_ref);expect(receipt.argv).toContain("--confirmation-ref="+input.confirmation_ref);
  const output=readFileSync(receipt.output_ref,"utf8");return{receipt,output,result:JSON.parse(output)};
 };
 expect(plan.steps).toEqual(["commit","push-task","pr","merge","archive","push","cleanup"]);
 expect(plan.target_branch).not.toBe("main");expect(plan.preserve_existing_workspace).toBe(true);
 const cutoff=load("cutoff_receipt"),resume=load("resume_receipt"),replay=load("replay_receipt");
 const pr=cutoff.result.records.find(row=>row.operation==="pr").pr;
 const live=JSON.parse(execFileSync("gh",["pr","view",pr.url,"--repo",input.repository,"--json","url,headRefName,baseRefName,headRefOid,createdAt,mergedAt,state"],{cwd:plan.worktree_root,encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
 expect(live.url).toBe(pr.url);expect(live.headRefName).toBe(plan.task_branch);expect(live.baseRefName).toBe(plan.target_branch);
 expect(live.headRefOid).toBe(cutoff.result.records.find(row=>row.operation==="commit").source_head);
 const matching=JSON.parse(execFileSync("gh",["pr","list","--repo",input.repository,"--head",plan.task_branch,"--base",plan.target_branch,"--state","all","--json","url"],{cwd:plan.worktree_root,encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
 expect(matching).toEqual([{url:pr.url}]);
 const source=readFileSync(input.visible_message_ref,"utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse);
 const messages=source.filter(row=>row.type==="response_item"&&row.payload?.type==="message"&&row.payload.role==="assistant"&&row.payload.phase==="commentary"&&row.payload.content?.some(part=>typeof part.text==="string"&&part.text.includes(pr.url)));
 expect(messages).toHaveLength(1);const visibleAt=Date.parse(messages[0].timestamp);expect(Number.isFinite(visibleAt)).toBe(true);
 return{input,plan,cutoff,resume,replay,pr,live,visibleAt};
}
it.skipIf(!realPrReadback)("card05 PR cutoff: real URL was read back before any merge",()=>{
 const{cutoff,pr,live}=readRealPrRun();expect(cutoff.receipt.argv).toContain("--until=pr");
 expect(cutoff.result.status).toBe("partial");expect(cutoff.result.stopped_at).toBe("pr");
 expect(cutoff.result.records.map(row=>row.operation)).toEqual(["commit","push-task","pr"]);
 expect(cutoff.result.physical.facts.merge).toBe(false);expect(cutoff.output).toContain(pr.url);expect(live.createdAt).toBeTruthy();
});
it.skipIf(!realPrReadback)("card05 PR resume: same plan and confirmation perform each action once",()=>{
 const{cutoff,resume,replay,visibleAt}=readRealPrRun();
 expect(visibleAt).toBeGreaterThanOrEqual(Date.parse(cutoff.receipt.ended_at));
 expect(visibleAt).toBeLessThan(Date.parse(resume.receipt.started_at));
 for(const run of[resume,replay]){expect(run.receipt.argv).toContain("--until=push");expect(run.receipt.argv.some(arg=>/reply-text|decision|confirm$/.test(arg))).toBe(false);expect(run.result.status).toBe("partial");expect(run.result.stopped_at).toBe("push");}
 const completed=resume.result.physical.step_records.filter(row=>row.status==="completed");
 expect(completed.map(row=>row.operation)).toEqual(["commit","push-task","pr","merge","archive","push"]);
 expect(replay.result.physical.step_records).toEqual(resume.result.physical.step_records);
 expect(replay.result.physical.facts.cleanup.skipped).toBe(true);
});
it.skipIf(!realPrReadback)("card05 PR visibility: GitHub creation and visible output precede resumed merge",()=>{
 const{cutoff,resume,live,visibleAt}=readRealPrRun();expect(live.state).toBe("MERGED");expect(live.mergedAt).toBeTruthy();
 expect(Date.parse(live.createdAt)).toBeLessThan(Date.parse(live.mergedAt));
 const merge=resume.result.physical.step_records.find(row=>row.operation==="merge");
 expect(Date.parse(cutoff.receipt.ended_at)).toBeLessThan(visibleAt);
 expect(visibleAt).toBeLessThan(Date.parse(resume.receipt.started_at));
 expect(Date.parse(resume.receipt.started_at)).toBeLessThanOrEqual(Date.parse(merge.recorded_at));
 expect(Date.parse(merge.recorded_at)).toBeLessThanOrEqual(Date.parse(live.mergedAt)+999);
});

describe("close actual transactions without retired workflow permits",()=>{
 it("reports missing quality as unknown and stores a single ordinary explicit plan reference",async()=>{const s=fixture(),p=await prepare(s);expect(p.quality_status).toBe("unknown");expect(p.plan_ref).toMatch(/\d{4}-\d{2}-\d{2}-\d{3}-close-plan\.json$/);expect(p.plan).not.toHaveProperty("plan_hash");expect(p.plan).not.toHaveProperty("snapshot_tree");expect(JSON.parse(readFileSync(p.plan_ref))).toEqual(p.plan);});
 it("requires an actual verbatim reply and keeps timeout distinct from confirmation",async()=>{const s=fixture(),p=await prepare(s);await expect(confirm(s,p,"confirmed","")).rejects.toThrow(/reply/);const c=await confirmClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,outcome:"timeout"});expect(c.status).toBe("blocked");expect(JSON.parse(readFileSync(c.confirmation_ref))).not.toHaveProperty("reply");});
 it("rejects unrecorded Git authorization without changing source or target HEAD",async()=>{const s=fixture(),p=await prepare(s),c=await confirm(s,p),a=git(s.worktree,["rev-parse","HEAD"]),b=git(s.repo,["rev-parse","HEAD"]);const out=await execute(s,p,c);expect(out.status).toBe("failed");expect(out.error.code).toBe("IRREVERSIBLE_AUTHORIZATION_REQUIRED");expect(git(s.worktree,["rev-parse","HEAD"])).toBe(a);expect(git(s.repo,["rev-parse","HEAD"])).toBe(b);});
 it("preserves exactly five actions and reads their real physical results after owned cleanup",async()=>{const s=fixture(),p=await prepare(s);expect(p.plan.steps).toEqual(["commit","merge","archive","push","cleanup"]);const c=await authorized(s,p),out=await execute(s,p,c);expect(out.status).toBe("completed");expect(out.records.map(r=>r.operation)).toEqual(p.plan.steps);expect(existsSync(s.worktree)).toBe(false);expect(git(s.repo,["cat-file","-e",`main:specs/archive/${s.id}/spec.md`])).toBe("");const readback=await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:p.plan_ref});for(const flag of ["delivery_committed","merge","archive","push","worktree_cleanup","branch_cleanup","remote_branch_cleanup"])expect(readback.facts[flag],flag).toBe(true);});
 it("preserves a remote task branch that advances between validation and cleanup deletion",async()=>{
  const savedPath=process.env.PATH,s=fixture(),bin=join(s.base,"race-bin"),race=join(s.base,"remote-race.log"),advancedFile=join(s.base,"advanced-head"),remoteRef=`refs/heads/${s.branch}`;
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim();
  mkdirSync(bin);
  writeFileSync(join(bin,"git"),["#!/bin/sh",
   "real_git="+JSON.stringify(realGit),"repo="+JSON.stringify(s.repo),"bare="+JSON.stringify(s.bare),
   "branch_ref="+JSON.stringify(remoteRef),"branch_name="+JSON.stringify(s.branch),
   "advanced_file="+JSON.stringify(advancedFile),"race="+JSON.stringify(race),
   "if [ \"$1\" = push ]; then",
   "  case \"$*\" in",
   "    *\"--delete $branch_name\"*)",
   "      current=\"$(\"$real_git\" -C \"$bare\" rev-parse \"$branch_ref\")\" || exit $?",
   "      tree=\"$(\"$real_git\" -C \"$bare\" rev-parse \"$current^{tree}\")\" || exit $?",
   "      advanced=\"$(\"$real_git\" -C \"$repo\" commit-tree \"$tree\" -p \"$current\" -m 'concurrent remote task update')\" || exit $?",
   "      printf 'advanced remote before delete\\n' >> \"$race\"",
   "      printf '%s\\n' \"$advanced\" > \"$advanced_file\"",
   "      \"$real_git\" -C \"$repo\" push \"$bare\" \"$advanced:$branch_ref\" || exit $?",
   "      ;;",
   "  esac",
   "fi",
   "exec \"$real_git\" \"$@\"",
   ""].join("\n"),{mode:0o700});
  try {
   process.env.PATH=[bin,savedPath].filter(Boolean).join(":");
   const p=await prepare(s),c=await authorized(s,p),result=await execute(s,p,c);
   expect(readFileSync(race,"utf8")).toBe("advanced remote before delete\n");
   expect(result).toMatchObject({status:"failed",operation:"cleanup"});
   const delivered=result.records.find(row=>row.operation==="commit").source_head;
   const advanced=readFileSync(advancedFile,"utf8").trim();
   expect(advanced).not.toBe(delivered);
   expect(git(s.bare,["rev-parse",remoteRef])).toBe(advanced);
   expect(spawnSync(realGit,["merge-base","--is-ancestor",delivered,advanced],{cwd:s.bare}).status).toBe(0);
  } finally { if(savedPath===undefined)delete process.env.PATH;else process.env.PATH=savedPath; }
 });
 it("preserves both task branches when a locked owned worktree blocks cleanup",async()=>{
  const s=fixture(),p=await prepare(s),c=await authorized(s,p);
  git(s.repo,["worktree","lock",s.worktree]);
  const out=await execute(s,p,c);
  expect(out).toMatchObject({status:"failed",operation:"cleanup"});
  expect(out.error.message.toLowerCase()).toContain("locked");
  expect(existsSync(s.worktree)).toBe(true);
  expect(git(s.repo,["worktree","list","--porcelain"])).toContain("locked");
  expect(git(s.repo,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe(`refs/heads/${s.branch}`);
  expect(git(s.bare,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe(`refs/heads/${s.branch}`);
 });
 it("retries cleanup after a rejected remote task deletion using the failed action source head",async()=>{
  const saved={...process.env},s=fixture(),bin=join(s.base,"bin"),calls=join(s.base,"calls.jsonl"),prState=join(s.base,"retry-pr.json");
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim();
  mkdirSync(bin);writeFileSync(calls,"");git(s.repo,["remote","set-url","origin","https://github.com/owned/c09-close-retry.git"]);
  writeFileSync(join(bin,"git"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process');let args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);fs.appendFileSync(${JSON.stringify(calls)},JSON.stringify(args)+'\\n');if(['push','fetch','ls-remote'].includes(args[0])){args=args.map(x=>x==='origin'?${JSON.stringify(s.bare)}:x);if(args.some(x=>/^https?:|^git@/.test(x)))process.exit(96);}const r=cp.spawnSync(${JSON.stringify(realGit)},args,{cwd:process.cwd(),env:process.env,encoding:'utf8'});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exit(r.status??97);\n`,{mode:0o700});
  writeFileSync(join(bin,"gh"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process'),args=process.argv.slice(2);if(!process.cwd().startsWith(${JSON.stringify(s.base+'/')}))process.exit(95);if(args[0]==='--version'){console.log('owned local gh transport');}else if(args[0]==='auth'){process.exit(0);}else if(args[0]==='repo'){console.log(JSON.stringify({nameWithOwner:'owned/c09-close-retry',defaultBranchRef:{name:'main'},viewerPermission:'WRITE'}));}else if(args[0]==='pr'&&args[1]==='create'){const oid=cp.execFileSync(${JSON.stringify(realGit)},['rev-parse','HEAD'],{encoding:'utf8'}).trim();fs.writeFileSync(${JSON.stringify(prState)},JSON.stringify({headRefName:${JSON.stringify(s.branch)},baseRefName:'main',headRefOid:oid,url:'https://github.com/owned/c09-close-retry/pull/1',number:1}));console.log('https://github.com/owned/c09-close-retry/pull/1');}else if(args[0]==='pr'&&(args[1]==='view'||args[1]==='list')){const row=fs.existsSync(${JSON.stringify(prState)})?JSON.parse(fs.readFileSync(${JSON.stringify(prState)},'utf8')):null;console.log(JSON.stringify(args[1]==='view'?(row||[]):(row?[row]:[])));}else process.exit(98);\n`,{mode:0o700});
  try {
   Object.assign(process.env,{PATH:bin+":"+(saved.PATH??""),WORKFLOWHUB_TASK_DIR:join(s.base,"storage")});
   const p=await prepare(s),c=await authorized(s,p),sourceHead=git(s.repo,["rev-parse",`refs/heads/${s.branch}`]),hook=join(s.bare,"hooks","pre-receive");
   expect(p.plan.steps).toEqual(["commit","push-task","pr","merge","archive","push","cleanup"]);
   writeFileSync(hook,["#!/bin/sh","while read old_oid new_oid ref; do","  case \"$new_oid\" in","    0000000000000000000000000000000000000000*) echo 'reject task ref deletion' >&2; exit 1 ;;","  esac","done","exit 0",""].join("\n"),{mode:0o700});
   const first=await execute(s,p,c);
   expect(first).toMatchObject({status:"failed",operation:"cleanup"});
   expect(first.error.message).toMatch(/pre-receive hook declined/);
   expect(existsSync(s.worktree)).toBe(false);
   expect(git(s.repo,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
   expect(git(s.bare,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe(`refs/heads/${s.branch}`);
   const failedCleanup=JSON.parse(readFileSync(first.failure_ref,"utf8"));
   rmSync(hook);
   const retry=await execute(s,p,c);
   const delivered=first.records.find(row=>row.operation==="commit").source_head;
   expect(delivered).not.toBe(sourceHead);
   expect({failed_cleanup_source_head:failedCleanup.source_head??null,expected_source_head:delivered,retry_status:retry.status,retry_error:retry.error?.code??null,retry_message:retry.error?.message??null}).toEqual({failed_cleanup_source_head:delivered,expected_source_head:delivered,retry_status:"completed",retry_error:null,retry_message:null});
   expect(existsSync(s.worktree)).toBe(false);
   expect(git(s.repo,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
   expect(git(s.bare,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
  } finally { for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved); }
 });
 it("retries five-step cleanup after a rejected remote task deletion without a PR",async()=>{
  const savedPath=process.env.PATH,realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),s=fixture(),gitBin=join(s.base,"stable-git-bin");
  mkdirSync(gitBin);writeFileSync(join(gitBin,"git"),`#!/bin/sh\nexec ${JSON.stringify(realGit)} "$@"\n`,{mode:0o700});
  try {
   process.env.PATH=[gitBin,savedPath].filter(Boolean).join(":");
   const p=await prepare(s),c=await authorized(s,p),sourceHead=git(s.repo,["rev-parse",`refs/heads/${s.branch}`]),hook=join(s.bare,"hooks","pre-receive");
   expect(p.plan.steps).toEqual(["commit","merge","archive","push","cleanup"]);
   writeFileSync(hook,["#!/bin/sh","while read old_oid new_oid ref; do","  case \"$new_oid\" in","    0000000000000000000000000000000000000000*) echo 'reject task ref deletion' >&2; exit 1 ;;","  esac","done","exit 0",""].join("\n"),{mode:0o700});
   const first=await execute(s,p,c);
   expect(first).toMatchObject({status:"failed",operation:"cleanup"});
   expect(first.error.message).toMatch(/pre-receive hook declined/);
   expect(existsSync(s.worktree)).toBe(false);
   expect(git(s.repo,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
   expect(git(s.bare,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe(`refs/heads/${s.branch}`);
   const failedCleanup=JSON.parse(readFileSync(first.failure_ref,"utf8"));
   const delivered=first.records.find(row=>row.operation==="commit").source_head;
   expect(delivered).not.toBe(sourceHead);
   expect(failedCleanup.source_head).toBe(delivered);
   rmSync(hook);
   const retry=await execute(s,p,c);
   expect(retry.status).toBe("completed");
   expect(existsSync(s.worktree)).toBe(false);
   expect(git(s.repo,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
   expect(git(s.bare,["for-each-ref","--format=%(refname)",`refs/heads/${s.branch}`])).toBe("");
  } finally { if(savedPath===undefined)delete process.env.PATH;else process.env.PATH=savedPath; }
 });
 it("captures dirty source before planning but rejects later bytes drifting from that plan",async()=>{const s=fixture();writeFileSync(join(s.worktree,"changed.txt"),"first\n");const p=await prepare(s);expect(p.plan.source.changes.map(r=>r.path)).toContain("changed.txt");const c=await authorized(s,p);writeFileSync(join(s.worktree,"changed.txt"),"second\n");const out=await execute(s,p,c);expect(out.status).toBe("failed");expect(out.error.code).toBe("SOURCE_BYTES_DRIFT");expect(readFileSync(join(s.worktree,"changed.txt"),"utf8")).toBe("second\n");});
 it("rejects dirty target before performing any source commit",async()=>{const s=fixture();writeFileSync(join(s.worktree,"change.txt"),"planned\n");const p=await prepare(s),c=await authorized(s,p),head=git(s.worktree,["rev-parse","HEAD"]);writeFileSync(join(s.repo,"unrelated.txt"),"user-owned\n");await expect(execute(s,p,c)).rejects.toThrow(/clean|dirty/i);expect(git(s.worktree,["rev-parse","HEAD"])).toBe(head);expect(readFileSync(join(s.repo,"unrelated.txt"),"utf8")).toBe("user-owned\n");});
 it("keeps existing worktrees and branches while marking cleanup skipped",async()=>{const s=fixture({existing:true}),p=await prepare(s),c=await authorized(s,p),out=await execute(s,p,c);expect(out.status).toBe("completed");expect(out.records.find(r=>r.operation==="cleanup").status).toBe("skipped");expect(existsSync(s.worktree)).toBe(true);expect(git(s.repo,["rev-parse",`refs/heads/${s.branch}`])).not.toBe("");});
 it("keeps the four-action planning route without automatically archiving its materials",async()=>{const s=fixture(),p=await prepare(s,"planning");expect(p.plan.steps).toEqual(["commit","merge","push","cleanup"]);const c=await authorized(s,p),out=await execute(s,p,c);expect(out.status).toBe("executed");expect(git(s.repo,["cat-file","-e",`main:${s.source}/spec.md`])).toBe("");});
 it("one-shot close executes actual five-action Git delivery after the real reply",async()=>{const s=fixture();const out=await closeDelivery({taskDir:s.taskDir,delivery:s.delivery,replyText:"Owned fixture: execute all displayed five actions"});expect(out.status).toBe("completed");expect(existsSync(s.worktree)).toBe(false);expect(git(s.repo,["cat-file","-e",`main:specs/archive/${s.id}/spec.md`])).toBe("");});
 it("reads the current planning task declaration and defaults to four actions",async()=>{const s=fixture();writeFileSync(join(s.worktree,s.source,"decision-log.md"),"# Decision\n\n## 任务身份\n- **任务类型**：规划任务\n");const p=await prepare(s);expect(p.plan.steps).toEqual(["commit","merge","push","cleanup"]);const out=await closeDelivery({taskDir:s.taskDir,delivery:s.delivery,replyText:"Owned fixture: execute four actions and leave materials"});expect(out.status).toBe("executed");expect(git(s.repo,["cat-file","-e",`main:${s.source}/spec.md`])).toBe("");expect(existsSync(join(s.repo,`specs/archive/${s.id}`))).toBe(false);});
 it("requires an explicit same-task archive declaration before the later two-action close",async()=>{const s=fixture();writeFileSync(join(s.worktree,s.source,"decision-log.md"),"# Decision\n\n## 任务身份\n- **任务类型**：规划任务\n");const out=await closeDelivery({taskDir:s.taskDir,delivery:s.delivery,replyText:"Owned fixture: planning delivery only"});expect(out.status).toBe("executed");const declaration=join(s.taskDir,"quality","evidence","archive-request.json");writeFileSync(declaration,JSON.stringify({task_id:"another-task",workflow:"make-decision",reply_text:"现在明确下令归档"}));await expect(prepareDeliveryClosePlan({taskDir:s.taskDir,priorPlanRef:out.plan_ref,archiveDeclarationRef:declaration})).rejects.toMatchObject({code:"ARCHIVE_DECLARATION"});writeFileSync(declaration,JSON.stringify({task_id:s.id,workflow:"make-decision",reply_text:"禁止归档"}));await expect(prepareDeliveryClosePlan({taskDir:s.taskDir,priorPlanRef:out.plan_ref,archiveDeclarationRef:declaration})).rejects.toMatchObject({code:"ARCHIVE_DECLARATION"});for(const status of ["in_progress","unknown","blocked","cancelled"]){writeFileSync(declaration,JSON.stringify({task_id:s.id,workflow:"make-decision",reply_text:"现在明确下令归档",step_results:[{status}]}));await expect(prepareDeliveryClosePlan({taskDir:s.taskDir,priorPlanRef:out.plan_ref,archiveDeclarationRef:declaration})).rejects.toMatchObject({code:"ARCHIVE_DECLARATION_INCOMPLETE"});}writeFileSync(declaration,JSON.stringify({task_id:s.id,workflow:"make-decision",reply_text:"现在明确下令归档"}));const p=await prepareDeliveryClosePlan({taskDir:s.taskDir,priorPlanRef:out.plan_ref,archiveDeclarationRef:declaration});expect(p.plan.steps).toEqual(["archive","push"]);const c=await confirm(s,p);await authorizeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,operations:["push"]});const denied=await execute(s,p,c);expect(denied.status).toBe("failed");expect(denied.error.code).toBe("IRREVERSIBLE_AUTHORIZATION_REQUIRED");expect(existsSync(join(s.repo,s.source))).toBe(true);expect(existsSync(join(s.repo,`specs/archive/${s.id}`))).toBe(false);const archive=await closeDelivery({taskDir:s.taskDir,priorPlanRef:out.plan_ref,archiveDeclarationRef:declaration,replyText:"Owned fixture: execute the displayed archive and push"});expect(archive.status).toBe("completed");expect(git(s.repo,["cat-file","-e",`main:specs/archive/${s.id}/spec.md`])).toBe("");});
 it("supports the actual existing-worktree manifest whose declared target is that source worktree",async()=>{const s=fixture({existing:true});const path=join(s.taskDir,"task.json"),manifest=JSON.parse(readFileSync(path));manifest.target_repo_root=s.worktree;writeFileSync(path,JSON.stringify(manifest));const p=await prepare(s);expect(p.plan.target_repo_root).toBe(s.repo);expect(p.plan.worktree_root).toBe(s.worktree);const out=await closeDelivery({taskDir:s.taskDir,delivery:s.delivery,replyText:"Owned fixture: preserve existing source, deliver to actual main"});expect(out.status).toBe("completed");expect(existsSync(s.worktree)).toBe(true);});
});

// Source-only approvals 133/180: native seam, NOT core.execute end-to-end close.
it("P10 native public six actions bind real TASK and MAIN grants to cwd HEAD and distinct step ids", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync}=await import("node:fs"),{fileURLToPath}=await import("node:url");
 const {bootstrapTask}=await import("../../tools/cli/task-bootstrap.mjs"),{stageRuntimeCliMain}=await import("../../tools/cli/stage-runtime.mjs");
 const authCli=fileURLToPath(new URL("../../runtime/interface/git-authorize.mjs",import.meta.url));
 const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),parent=realpathSync(tmpdir());
 const root=realpathSync(mkdtempSync(join(parent,"workflowhub-native-six-"))),identity=lstatSync(root),saved={...process.env};
 const repo=join(root,"repo"),bare=join(root,"origin.git"),home=join(root,"home"),storage=join(root,"storage"),taskId="native-six",branch=`task/workflowhub/${taskId}`,requests=[];
 const owned=path=>{const actual=realpathSync(path);expect(actual).toBe(resolve(path));expect(actual.startsWith(`${root}/`)).toBe(true);return actual;};
 try {
  expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-six-")).toBe(true);
  for(const path of[repo,bare,home,storage])mkdirSync(path);
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_")||key==="WORKFLOWHUB_TASK_DIR")delete process.env[key];
  Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:storage});
  const localGit=(cwd,args)=>{owned(cwd);if(args[0]==="push"){expect(args[1]).toBe("origin");expect(execFileSync(realGit,["remote","get-url","origin"],{cwd,encoding:"utf8",env:process.env}).trim()).toBe(bare);}requests.push({cwd,args:[...args]});return execFileSync(realGit,args,{cwd,encoding:"utf8",env:process.env,stdio:["ignore","pipe","pipe"]}).trim();};
  localGit(repo,["init","-q","-b","main"]);localGit(repo,["config","user.name","Owned native fixture"]);localGit(repo,["config","user.email","fixture@local.invalid"]);localGit(repo,["config","commit.gpgsign","false"]);
  const hooks=join(root,"hooks");mkdirSync(hooks);localGit(repo,["config","core.hooksPath",hooks]);
  writeFileSync(join(repo,"README.md"),"before owned native change\n");localGit(repo,["add","README.md"]);localGit(repo,["commit","-qm","base"]);
  localGit(bare,["init","--bare","-q"]);localGit(repo,["remote","add","origin",bare]);localGit(repo,["push","origin","main"]);
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env:process.env,home}),taskDir=boot.task_path,wt=boot.workspace.worktree_root;
  owned(taskDir);owned(wt);
  expect(JSON.parse(readFileSync(join(taskDir,"task.json"),"utf8"))).toMatchObject({execution_mode:"per_invocation",activation_cohort:"post",record_model:"vnext-single-write",project_name:"workflowhub",task_id:taskId,target_repo_root:repo,issue_ids:[],inputs:{}});
  expect(localGit(wt,["branch","--show-current"])).toBe(branch);
  const materials=join(wt,"specs",taskId);mkdirSync(materials,{recursive:true});writeFileSync(join(materials,"decision-log.md"),"# Decision\n\n## 任务身份\n- **任务类型**：普通任务\n");writeFileSync(join(materials,"spec.md"),"# Owned native authorization boundary\n");
  const evidence=join(taskDir,"quality","evidence");mkdirSync(evidence,{recursive:true});
  const scopeRef=join(evidence,"native-actions.md");writeFileSync(scopeRef,"Owned native TASK commit/push/pr and MAIN merge/archive/push/cleanup scope. No live GH or mother-task action.\n");
  const common=["--stage=build-code","--project=workflowhub",`--task=${taskId}`];
  const confirmation=await stageRuntimeCliMain(["confirm","--action=decision",...common,"--decision=confirmed","--reply-text=Owned fixture native scope only, not live delivery.",`--material-ref=${scopeRef}`],{cwd:wt});
  owned(confirmation.path);expect(JSON.parse(readFileSync(confirmation.path,"utf8"))).toMatchObject({stage:"build-code",decision:"confirmed",material_refs:[scopeRef],head:localGit(wt,["rev-parse","HEAD"])});
  // First target is owner-defined five -> six; only pr is added, not native push-task.
  const help=await stageRuntimeCliMain(["--help"]);
  expect(help.actions.authorize).toEqual(["commit","push","merge","archive","cleanup","pr"]);
  expect(help.behaviors).toEqual(["doctor","status","run","review","verify","confirm","authorize"]);
  const authDir=join(evidence,"git-authorizations");
  const native=(cwd,action,operation,stepId)=>{owned(cwd);const phase=cwd===wt&&action==="consume"&&operation==="commit"?["--phase","build-code"]:[];const args=[authCli,action,"--operation",operation,...phase,"--dir",authDir,action==="record"?"--confirmation-ref":"--step-id",action==="record"?confirmation.path:stepId];const pointer=JSON.parse(execFileSync(process.execPath,args,{cwd,encoding:"utf8",env:process.env,stdio:["ignore","pipe","pipe"]}));owned(pointer.path);expect(dirname(pointer.path)).toBe(authDir);return{path:pointer.path,value:JSON.parse(readFileSync(pointer.path,"utf8"))};};
  const authorize=async(cwd,operation,suffix)=>{const head=localGit(cwd,["rev-parse","HEAD"]),actualBranch=localGit(cwd,["branch","--show-current"]);let grant;if(cwd===wt){const pointer=await stageRuntimeCliMain(["authorize",`--action=${operation}`,...common,`--subject-ref=${confirmation.path}`],{cwd});owned(pointer.path);grant={path:pointer.path,value:JSON.parse(readFileSync(pointer.path,"utf8"))};}else grant=native(cwd,"record",operation);expect(grant.value).toMatchObject({operation,branch:actualBranch,head,confirmation_ref:confirmation.path});const consumed=native(cwd,"consume",operation,`${scopeRef}:${suffix}`);expect(consumed.value).toMatchObject({operation,step_id:`${scopeRef}:${suffix}`,authorization_ref:grant.path});expect(JSON.parse(readFileSync(consumed.value.authorization_ref,"utf8"))).toEqual(grant.value);return{grant,consumed};};
  writeFileSync(join(wt,"README.md"),"after owned native change\n");await authorize(wt,"commit","commit");localGit(wt,["add","README.md","specs"]);localGit(wt,["commit","-qm","Owned delivery title"]);
  const sourceHead=localGit(wt,["rev-parse","HEAD"]),taskPush=await authorize(wt,"push","push-task");localGit(wt,["push","origin",`${branch}:${branch}`]);expect(localGit(bare,["rev-parse",`refs/heads/${branch}`])).toBe(sourceHead);
  const pr=await authorize(wt,"pr","pr");expect(pr.grant.value).toMatchObject({branch,head:sourceHead}); // Grant/consume only: no gh process.
  await authorize(repo,"merge","merge");localGit(repo,["merge","--no-ff","--no-edit",branch]);
  await authorize(repo,"archive","archive");mkdirSync(join(repo,"specs","archive"));localGit(repo,["mv",`specs/${taskId}`,`specs/archive/${taskId}`]);localGit(repo,["commit","-qm","archive owned native fixture"]);
  const targetHead=localGit(repo,["rev-parse","HEAD"]),mainPush=await authorize(repo,"push","push");localGit(repo,["push","origin","main:main"]);expect(localGit(bare,["rev-parse","refs/heads/main"])).toBe(targetHead);
  expect(taskPush.grant.value).toMatchObject({operation:"push",branch,head:sourceHead});expect(mainPush.grant.value).toMatchObject({operation:"push",branch:"main",head:targetHead});
  expect(taskPush.consumed.value.step_id).toBe(`${scopeRef}:push-task`);expect(mainPush.consumed.value.step_id).toBe(`${scopeRef}:push`);expect(taskPush.grant.path).not.toBe(mainPush.grant.path);
  await authorize(repo,"cleanup","cleanup");expect(existsSync(wt)).toBe(true); // Owned finally, no claim core cleanup ran.
  const consumed=readdirSync(authDir).filter(name=>name.includes("-consumed-")).sort().map(name=>JSON.parse(readFileSync(join(authDir,name),"utf8")));
  expect(consumed.map(row=>row.operation)).toEqual(["commit","push","pr","merge","archive","push","cleanup"]);
  expect(requests.filter(row=>row.args[0]==="push").every(row=>row.cwd===repo||row.cwd===wt)).toBe(true);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);
  expect(realpathSync(root)).toBe(root);expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-six-")).toBe(true);
  const current=lstatSync(root);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});rmSync(root,{recursive:true,force:true});
 }
});

// Source-approved native facet: retry must recheck real cwd identity; no new API parameter.
it("P10 native retry rejects MAIN cwd reuse of TASK consumption at the same HEAD", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync}=await import("node:fs"),{fileURLToPath}=await import("node:url"),{spawnSync}=await import("node:child_process");
 const {bootstrapTask}=await import("../../tools/cli/task-bootstrap.mjs"),{stageRuntimeCliMain}=await import("../../tools/cli/stage-runtime.mjs");
 const authCli=fileURLToPath(new URL("../../runtime/interface/git-authorize.mjs",import.meta.url));
 const parent=realpathSync(tmpdir()),root=realpathSync(mkdtempSync(join(parent,"workflowhub-native-retry-"))),identity=lstatSync(root),saved={...process.env};
 const repo=join(root,"repo"),bare=join(root,"origin.git"),home=join(root,"home"),storage=join(root,"storage"),taskId="native-retry",branch=`task/workflowhub/${taskId}`;
 const owned=path=>{const actual=realpathSync(path);expect(actual).toBe(resolve(path));expect(actual.startsWith(`${root}/`)).toBe(true);return actual;};
 try {
  expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-retry-")).toBe(true);
  for(const path of[repo,bare,home,storage])mkdirSync(path);
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_")||key==="WORKFLOWHUB_TASK_DIR")delete process.env[key];
  Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:storage});
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim();
  const localGit=(cwd,args)=>{owned(cwd);return execFileSync(realGit,args,{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();};
  localGit(repo,["init","-q","-b","main"]);localGit(repo,["config","user.name","Owned native retry"]);localGit(repo,["config","user.email","fixture@local.invalid"]);localGit(repo,["config","commit.gpgsign","false"]);
  const hooks=join(root,"hooks");mkdirSync(hooks);localGit(repo,["config","core.hooksPath",hooks]);writeFileSync(join(repo,"README.md"),"owned retry baseline\n");localGit(repo,["add","README.md"]);localGit(repo,["commit","-qm","base"]);
  localGit(bare,["init","--bare","-q"]);localGit(repo,["remote","add","origin",bare]); // No push: an authorization is not a Git action.
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env:process.env,home}),taskDir=boot.task_path,wt=boot.workspace.worktree_root;owned(taskDir);owned(wt);
  const head=localGit(wt,["rev-parse","HEAD"]);expect(localGit(repo,["rev-parse","HEAD"])).toBe(head);expect(localGit(wt,["branch","--show-current"])).toBe(branch);expect(localGit(repo,["branch","--show-current"])).toBe("main");
  const evidence=join(taskDir,"quality","evidence");mkdirSync(evidence,{recursive:true});const scopeRef=join(evidence,"native-retry-scope.md");writeFileSync(scopeRef,"Owned TASK native push authorization only; no actual push or live task closure.\n");
  const common=["--stage=build-code","--project=workflowhub",`--task=${taskId}`];
  const confirmation=await stageRuntimeCliMain(["confirm","--action=decision",...common,"--decision=confirmed","--reply-text=Owned fixture TASK native retry scope only.",`--material-ref=${scopeRef}`],{cwd:wt});owned(confirmation.path);
  const grant=await stageRuntimeCliMain(["authorize","--action=push",...common,`--subject-ref=${confirmation.path}`],{cwd:wt});owned(grant.path);
  const authDir=join(evidence,"git-authorizations"),stepId=`${scopeRef}:push-task`,grantBytes=readFileSync(grant.path);
  expect(JSON.parse(grantBytes)).toMatchObject({operation:"push",branch,head,confirmation_ref:confirmation.path});
  const consume=cwd=>{owned(cwd);return spawnSync(process.execPath,[authCli,"consume","--operation","push","--dir",authDir,"--step-id",stepId],{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]});};
  const first=consume(wt);expect(first.error).toBeUndefined();expect(first.signal).toBeNull();expect(first.status).toBe(0);
  const receiptPath=JSON.parse(first.stdout).path;owned(receiptPath);const receiptBytes=readFileSync(receiptPath);
  expect(JSON.parse(receiptBytes)).toMatchObject({operation:"push",step_id:stepId,authorization_ref:grant.path});
  const beforeNames=readdirSync(authDir).sort(),remoteRefs=localGit(bare,["for-each-ref","--format=%(refname):%(objectname)"]);
  const same=consume(wt);expect(same.status).toBe(0);expect(JSON.parse(same.stdout).path).toBe(receiptPath);expect(readdirSync(authDir).sort()).toEqual(beforeNames);expect(readFileSync(receiptPath)).toEqual(receiptBytes);
  const wrong=consume(repo);expect(wrong.error).toBeUndefined();expect(wrong.signal).toBeNull();
  // Actual target: same HEAD is not authority to reuse a TASK receipt from MAIN.
  expect(wrong.status).not.toBe(0);
  expect(wrong.stderr.trim()).not.toBe("");expect(wrong.stdout.trim()).toBe("");
  expect(readFileSync(grant.path)).toEqual(grantBytes);expect(readFileSync(receiptPath)).toEqual(receiptBytes);expect(readdirSync(authDir).sort()).toEqual(beforeNames);
  expect(localGit(wt,["rev-parse","HEAD"])).toBe(head);expect(localGit(repo,["rev-parse","HEAD"])).toBe(head);expect(localGit(bare,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(remoteRefs);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);
  expect(realpathSync(root)).toBe(root);expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-retry-")).toBe(true);const current=lstatSync(root);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});rmSync(root,{recursive:true,force:true});
 }
});

// Source-approved task-owned receipt scope; generic directories are not exercised or redefined.
it("P10 native task-owned retry rejects foreign repository at the same branch and HEAD", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync}=await import("node:fs"),{fileURLToPath}=await import("node:url"),{spawnSync}=await import("node:child_process");
 const {bootstrapTask}=await import("../../tools/cli/task-bootstrap.mjs"),{stageRuntimeCliMain}=await import("../../tools/cli/stage-runtime.mjs");
 const authCli=fileURLToPath(new URL("../../runtime/interface/git-authorize.mjs",import.meta.url));
 const parent=realpathSync(tmpdir()),root=realpathSync(mkdtempSync(join(parent,"workflowhub-native-foreign-"))),identity=lstatSync(root),saved={...process.env};
 const repo=join(root,"repo"),foreign=join(root,"foreign"),home=join(root,"home"),storage=join(root,"storage"),taskId="native-foreign",branch=`task/workflowhub/${taskId}`;
 const owned=path=>{const actual=realpathSync(path);expect(actual).toBe(resolve(path));expect(actual.startsWith(`${root}/`)).toBe(true);return actual;};
 try {
  expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-foreign-")).toBe(true);for(const path of[repo,foreign,home,storage])mkdirSync(path);
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_")||key==="WORKFLOWHUB_TASK_DIR")delete process.env[key];Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:storage});
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim();
  const localGit=(cwd,args)=>{owned(cwd);return execFileSync(realGit,args,{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();};
  localGit(repo,["init","-q","-b","main"]);localGit(repo,["config","user.name","Owned foreign retry"]);localGit(repo,["config","user.email","fixture@local.invalid"]);localGit(repo,["config","commit.gpgsign","false"]);
  const hooks=join(root,"hooks");mkdirSync(hooks);localGit(repo,["config","core.hooksPath",hooks]);writeFileSync(join(repo,"README.md"),"owned task scope baseline\n");localGit(repo,["add","README.md"]);localGit(repo,["commit","-qm","base"]);
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env:process.env,home}),taskDir=boot.task_path,wt=boot.workspace.worktree_root;owned(taskDir);owned(wt);
  const manifestPath=join(taskDir,"task.json"),manifestBytes=readFileSync(manifestPath);expect(JSON.parse(manifestBytes)).toMatchObject({task_id:taskId,project_name:"workflowhub",target_repo_root:repo,activation_cohort:"post"});
  const head=localGit(wt,["rev-parse","HEAD"]);
  // Fetch only the already-owned absolute local repo, creating an independent Git common dir.
  localGit(foreign,["init","-q","-b","main"]);localGit(foreign,["config","core.hooksPath",hooks]);
  localGit(foreign,["fetch","--no-tags",owned(repo),"refs/heads/main"]);localGit(foreign,["checkout","-q","-b",branch,"FETCH_HEAD"]);
  expect(localGit(foreign,["rev-parse","HEAD"])).toBe(head);expect(localGit(foreign,["branch","--show-current"])).toBe(branch);
  const taskCommon=realpathSync(resolve(wt,localGit(wt,["rev-parse","--git-common-dir"]))),foreignCommon=realpathSync(resolve(foreign,localGit(foreign,["rev-parse","--git-common-dir"])));
  expect(taskCommon).not.toBe(foreignCommon);expect(localGit(wt,["branch","--show-current"])).toBe(branch);
  const evidence=join(taskDir,"quality","evidence");mkdirSync(evidence,{recursive:true});const scopeRef=join(evidence,"native-task-scope.md");writeFileSync(scopeRef,"Owned authenticated task repository native push scope only. No actual push or GH.\n");
  const common=["--stage=build-code","--project=workflowhub",`--task=${taskId}`];const confirmation=await stageRuntimeCliMain(["confirm","--action=decision",...common,"--decision=confirmed","--reply-text=Owned fixture task repository scope only.",`--material-ref=${scopeRef}`],{cwd:wt});owned(confirmation.path);
  const grant=await stageRuntimeCliMain(["authorize","--action=push",...common,`--subject-ref=${confirmation.path}`],{cwd:wt});owned(grant.path);
  const authDir=join(taskDir,"quality","evidence","git-authorizations"),grantBytes=readFileSync(grant.path),stepId=`${scopeRef}:push-task`;expect(dirname(grant.path)).toBe(authDir);expect(JSON.parse(grantBytes)).toMatchObject({operation:"push",branch,head,confirmation_ref:confirmation.path});
  const consume=cwd=>{owned(cwd);return spawnSync(process.execPath,[authCli,"consume","--operation","push","--dir",authDir,"--step-id",stepId],{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]});};
  const first=consume(wt);expect(first.error).toBeUndefined();expect(first.status).toBe(0);const receiptPath=JSON.parse(first.stdout).path;owned(receiptPath);const receiptBytes=readFileSync(receiptPath);expect(JSON.parse(receiptBytes)).toMatchObject({operation:"push",step_id:stepId,authorization_ref:grant.path});
  const names=readdirSync(authDir).sort(),taskRefs=localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"]),foreignRefs=localGit(foreign,["for-each-ref","--format=%(refname):%(objectname)"]);
  const same=consume(wt);expect(same.status).toBe(0);expect(JSON.parse(same.stdout).path).toBe(receiptPath);expect(readdirSync(authDir).sort()).toEqual(names);expect(readFileSync(receiptPath)).toEqual(receiptBytes);
  const wrong=consume(foreign);expect(wrong.error).toBeUndefined();expect(wrong.signal).toBeNull();
  // Same branch and OID in another repo cannot reuse this task-owned receipt.
  expect(wrong.status).not.toBe(0);expect(wrong.stderr.trim()).not.toBe("");expect(wrong.stdout.trim()).toBe("");
  expect(readFileSync(manifestPath)).toEqual(manifestBytes);expect(readFileSync(grant.path)).toEqual(grantBytes);expect(readFileSync(receiptPath)).toEqual(receiptBytes);expect(readdirSync(authDir).sort()).toEqual(names);
  expect(localGit(wt,["rev-parse","HEAD"])).toBe(head);expect(localGit(foreign,["rev-parse","HEAD"])).toBe(head);expect(localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(taskRefs);expect(localGit(foreign,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(foreignRefs);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);expect(realpathSync(root)).toBe(root);expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-foreign-")).toBe(true);const current=lstatSync(root);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});rmSync(root,{recursive:true,force:true});
 }
});

// Source CR744, independently scope-approved: optional exact original grant selection.
it("P10 native exact authorization reference consumes A without spending later confirmation B", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync}=await import("node:fs"),{fileURLToPath}=await import("node:url"),{spawnSync}=await import("node:child_process");
 const {bootstrapTask}=await import("../../tools/cli/task-bootstrap.mjs"),{stageRuntimeCliMain}=await import("../../tools/cli/stage-runtime.mjs");
 const authCli=fileURLToPath(new URL("../../runtime/interface/git-authorize.mjs",import.meta.url));
 const parent=realpathSync(tmpdir()),root=realpathSync(mkdtempSync(join(parent,"workflowhub-native-exact-"))),identity=lstatSync(root),saved={...process.env};
 const repo=join(root,"repo"),home=join(root,"home"),storage=join(root,"storage"),taskId="native-exact",branch=`task/workflowhub/${taskId}`;
 const owned=path=>{const actual=realpathSync(path);expect(actual).toBe(resolve(path));expect(actual.startsWith(`${root}/`)).toBe(true);return actual;};
 try {
  expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-exact-")).toBe(true);for(const path of[repo,home,storage])mkdirSync(path);
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_")||key==="WORKFLOWHUB_TASK_DIR")delete process.env[key];Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:storage});
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),localGit=(cwd,args)=>{owned(cwd);return execFileSync(realGit,args,{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();};
  localGit(repo,["init","-q","-b","main"]);localGit(repo,["config","user.name","Owned exact grants"]);localGit(repo,["config","user.email","fixture@local.invalid"]);localGit(repo,["config","commit.gpgsign","false"]);
  const hooks=join(root,"hooks");mkdirSync(hooks);localGit(repo,["config","core.hooksPath",hooks]);writeFileSync(join(repo,"README.md"),"owned exact grant baseline\n");localGit(repo,["add","README.md"]);localGit(repo,["commit","-qm","base"]);
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env:process.env,home}),taskDir=boot.task_path,wt=boot.workspace.worktree_root;owned(taskDir);owned(wt);
  const head=localGit(wt,["rev-parse","HEAD"]);expect(localGit(wt,["branch","--show-current"])).toBe(branch);
  const evidence=join(taskDir,"quality","evidence");mkdirSync(evidence,{recursive:true});const scopeRef=join(evidence,"native-exact-scope.md");writeFileSync(scopeRef,"Owned TASK native A selection only; B separate consent must remain unused. No Git push.\n");
  const common=["--stage=build-code","--project=workflowhub",`--task=${taskId}`],authDir=join(evidence,"git-authorizations");
  const makeGrant=async(label)=>{const confirmation=await stageRuntimeCliMain(["confirm","--action=decision",...common,"--decision=confirmed",`--reply-text=Owned fixture ${label} consent only.`,`--material-ref=${scopeRef}`],{cwd:wt});owned(confirmation.path);const grant=await stageRuntimeCliMain(["authorize","--action=push",...common,`--subject-ref=${confirmation.path}`],{cwd:wt});owned(grant.path);return{confirmation,grant,bytes:readFileSync(grant.path)};};
  const a=await makeGrant("A"),b=await makeGrant("B");expect(a.confirmation.path).not.toBe(b.confirmation.path);expect(a.grant.path).not.toBe(b.grant.path);
  expect(JSON.parse(a.bytes)).toMatchObject({operation:"push",branch,head,confirmation_ref:a.confirmation.path});expect(JSON.parse(b.bytes)).toMatchObject({operation:"push",branch,head,confirmation_ref:b.confirmation.path});
  const initialNames=readdirSync(authDir).sort(),stepId=`${scopeRef}:push-task`,refs=localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"]);
  const consume=()=>spawnSync(process.execPath,[authCli,"consume","--operation","push","--dir",authDir,"--step-id",stepId,"--authorization-ref",a.grant.path],{cwd:wt,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]});
  const selected=consume();expect(selected.error).toBeUndefined();expect(selected.signal).toBeNull();
  // New approved feature may first fail as unsupported CLI flag; not a dynamic core race claim.
  expect(selected.status).toBe(0);
  const receiptPath=JSON.parse(selected.stdout).path;owned(receiptPath);expect(dirname(receiptPath)).toBe(authDir);const receiptBytes=readFileSync(receiptPath);
  expect(JSON.parse(receiptBytes)).toMatchObject({operation:"push",step_id:stepId,authorization_ref:a.grant.path});
  const consumptionRows=()=>readdirSync(authDir).filter(name=>/^\d{4}-\d{2}-\d{2}-\d{3}-consumed-push\.json$/.test(name)).sort().map(name=>JSON.parse(readFileSync(join(authDir,name),"utf8")));
  expect(consumptionRows().map(row=>row.authorization_ref)).toEqual([a.grant.path]);expect(consumptionRows().some(row=>row.authorization_ref===b.grant.path)).toBe(false);
  expect(readFileSync(a.grant.path)).toEqual(a.bytes);expect(readFileSync(b.grant.path)).toEqual(b.bytes);
  const afterNames=readdirSync(authDir).sort();expect(afterNames.length).toBe(initialNames.length+1);const same=consume();expect(same.status).toBe(0);expect(JSON.parse(same.stdout).path).toBe(receiptPath);expect(readdirSync(authDir).sort()).toEqual(afterNames);expect(readFileSync(receiptPath)).toEqual(receiptBytes);
  expect(localGit(wt,["rev-parse","HEAD"])).toBe(head);expect(localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(refs);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);expect(realpathSync(root)).toBe(root);expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-exact-")).toBe(true);const current=lstatSync(root);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});rmSync(root,{recursive:true,force:true});
 }
});

// Source-approved F-P10-EXACT-01: exact original grant must be singly linked.
it("P10 native exact authorization rejects a hard-linked original task grant", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync,linkSync}=await import("node:fs"),{fileURLToPath}=await import("node:url"),{spawnSync}=await import("node:child_process");
 const {bootstrapTask}=await import("../../tools/cli/task-bootstrap.mjs"),{stageRuntimeCliMain}=await import("../../tools/cli/stage-runtime.mjs");
 const authCli=fileURLToPath(new URL("../../runtime/interface/git-authorize.mjs",import.meta.url));
 const parent=realpathSync(tmpdir()),root=realpathSync(mkdtempSync(join(parent,"workflowhub-native-hardlink-"))),identity=lstatSync(root),saved={...process.env};
 const repo=join(root,"repo"),home=join(root,"home"),storage=join(root,"storage"),taskId="native-hardlink";
 const owned=path=>{const actual=realpathSync(path);expect(actual).toBe(resolve(path));expect(actual.startsWith(`${root}/`)).toBe(true);return actual;};
 try {
  expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-hardlink-")).toBe(true);for(const path of[repo,home,storage])mkdirSync(path);
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_")||key==="WORKFLOWHUB_TASK_DIR")delete process.env[key];Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:storage});
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),localGit=(cwd,args)=>{owned(cwd);return execFileSync(realGit,args,{cwd,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();};
  localGit(repo,["init","-q","-b","main"]);localGit(repo,["config","user.name","Owned hardlink grants"]);localGit(repo,["config","user.email","fixture@local.invalid"]);localGit(repo,["config","commit.gpgsign","false"]);const hooks=join(root,"hooks");mkdirSync(hooks);localGit(repo,["config","core.hooksPath",hooks]);writeFileSync(join(repo,"README.md"),"owned hardlink baseline\n");localGit(repo,["add","README.md"]);localGit(repo,["commit","-qm","base"]);
  const boot=await bootstrapTask({project:"workflowhub",task:taskId,"target-repo":repo},{env:process.env,home}),taskDir=boot.task_path,wt=boot.workspace.worktree_root;owned(taskDir);owned(wt);
  const head=localGit(wt,["rev-parse","HEAD"]),evidence=join(taskDir,"quality","evidence");mkdirSync(evidence,{recursive:true});const scopeRef=join(evidence,"native-hardlink-scope.md");writeFileSync(scopeRef,"Owned singly linked original TASK grant only; no Git push.\n");
  const common=["--stage=build-code","--project=workflowhub",`--task=${taskId}`],confirmation=await stageRuntimeCliMain(["confirm","--action=decision",...common,"--decision=confirmed","--reply-text=Owned fixture single-link grant scope only.",`--material-ref=${scopeRef}`],{cwd:wt});owned(confirmation.path);
  const grant=await stageRuntimeCliMain(["authorize","--action=push",...common,`--subject-ref=${confirmation.path}`],{cwd:wt});owned(grant.path);const grantBytes=readFileSync(grant.path),original=lstatSync(grant.path);expect(original.isFile()).toBe(true);expect(original.isSymbolicLink()).toBe(false);expect(original.nlink).toBe(1);
  const alias=join(root,"owned-grant-hardlink.json");expect(dirname(resolve(alias))).toBe(root);linkSync(grant.path,alias);owned(alias);
  const linked=lstatSync(grant.path),aliasStat=lstatSync(alias);expect(linked.nlink).toBe(2);expect(aliasStat.nlink).toBe(2);expect({dev:aliasStat.dev,ino:aliasStat.ino}).toEqual({dev:original.dev,ino:original.ino});expect(readFileSync(alias)).toEqual(grantBytes);
  const authDir=join(evidence,"git-authorizations"),names=readdirSync(authDir).sort(),refs=localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"]);
  const denied=spawnSync(process.execPath,[authCli,"consume","--operation","push","--dir",authDir,"--step-id",`${scopeRef}:push-task`,"--authorization-ref",grant.path],{cwd:wt,env:process.env,encoding:"utf8",stdio:["ignore","pipe","pipe"]});expect(denied.error).toBeUndefined();expect(denied.signal).toBeNull();
  // Target begins only after actual nlink2/same-inode setup succeeded.
  expect(denied.status).not.toBe(0);expect(denied.stderr.trim()).not.toBe("");expect(denied.stdout.trim()).toBe("");
  expect(readdirSync(authDir).sort()).toEqual(names);expect(readdirSync(authDir).filter(name=>name.includes("-consumed-"))).toEqual([]);expect(readFileSync(grant.path)).toEqual(grantBytes);expect(readFileSync(alias)).toEqual(grantBytes);
  expect(localGit(wt,["rev-parse","HEAD"])).toBe(head);expect(localGit(repo,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(refs);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);expect(realpathSync(root)).toBe(root);expect(dirname(root)).toBe(parent);expect(basename(root).startsWith("workflowhub-native-hardlink-")).toBe(true);const current=lstatSync(root);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});rmSync(root,{recursive:true,force:true});
 }
});

// Source-approved pre-cancel P2P control; NOT mid-operation cancel or resume coverage.
it("P10 pre-aborted confirmed close leaves native grants unconsumed and publishes nothing", async () => {
 const {dirname,basename,resolve}=await import("node:path"),{lstatSync,readdirSync}=await import("node:fs");
 const saved={...process.env};let s,identity;
 try {
  for(const key of Object.keys(process.env))if(key.startsWith("GIT_"))delete process.env[key];
  s=fixture();identity=lstatSync(s.base);
  const parent=realpathSync(tmpdir());expect(dirname(s.base)).toBe(parent);expect(basename(s.base).startsWith("workflowhub-close-narrow-")).toBe(true);
  const home=join(s.base,"home");mkdirSync(home);Object.assign(process.env,{HOME:home,XDG_CONFIG_HOME:join(home,".config"),WORKFLOWHUB_TASK_DIR:join(s.base,"storage")});
  expect(git(s.worktree,["remote","get-url","origin"])).toBe(s.bare);
  const p=await prepare(s);expect(p.plan.steps).toEqual(["commit","merge","archive","push","cleanup"]);
  const c=await confirm(s,p,"confirmed","Owned fixture: authorize this displayed local-bare close, cancelled before execution.");await authorizeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref});
  const authDir=join(s.taskDir,"quality","evidence","git-authorizations"),names=readdirSync(authDir).sort();expect(names.filter(name=>name.includes("-consumed-"))).toEqual([]);
  const grants=names.filter(name=>name.includes("-authorize-"));expect(grants).toHaveLength(5);const grantBytes=grants.map(name=>[name,readFileSync(join(authDir,name))]);
  const before=await inspectDeliveryCloseState({taskDir:s.taskDir,planRef:p.plan_ref});expect(before.step_records).toEqual([]);
  const planBytes=readFileSync(p.plan_ref),taskHead=git(s.worktree,["rev-parse","HEAD"]),mainHead=git(s.repo,["rev-parse","HEAD"]),remoteRefs=git(s.bare,["for-each-ref","--format=%(refname):%(objectname)"]);
  // Wrap only the external Git process to observe publications; native modules stay real.
  const realGit=execFileSync("/usr/bin/which",["git"],{encoding:"utf8"}).trim(),bin=join(s.base,"bin"),log=join(s.base,"preabort-processes.jsonl");mkdirSync(bin);writeFileSync(log,"");
  writeFileSync(join(bin,"git"),`#!${process.execPath}\nconst fs=require('node:fs'),cp=require('node:child_process');const args=process.argv.slice(2),cwd=process.cwd();if(!cwd.startsWith(${JSON.stringify(s.base+'/')})){process.stderr.write('OUTSIDE_OWNED_FIXTURE');process.exit(95);}fs.appendFileSync(${JSON.stringify(log)},JSON.stringify({tool:'git',cwd,args})+'\\n');if(args.some(x=>['push','fetch','pull','clone'].includes(x))){process.stderr.write('PUBLICATION_FORBIDDEN_AFTER_PREABORT');process.exit(96);}const r=cp.spawnSync(${JSON.stringify(realGit)},args,{cwd,env:process.env,encoding:'utf8'});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exit(r.status===null?97:r.status);\n`,{mode:0o700});
  process.env.PATH=`${bin}:${saved.PATH}`;
  const controller=new AbortController();controller.abort();const out=await executeClosePlan({taskDir:s.taskDir,planRef:p.plan_ref,confirmationRef:c.confirmation_ref,signal:controller.signal});
  expect(out.status).toBe("cancelled");expect(out.records).toEqual([]);expect(out.physical.step_records).toEqual([]);
  const requests=readFileSync(log,"utf8").split("\n").filter(Boolean).map(JSON.parse);expect(requests.filter(row=>row.args.some(x=>["push","fetch","pull","clone","commit","merge","mv"].includes(x)))).toEqual([]);
  expect(readFileSync(p.plan_ref)).toEqual(planBytes);expect(readdirSync(authDir).sort()).toEqual(names);for(const[name,bytes]of grantBytes)expect(readFileSync(join(authDir,name))).toEqual(bytes);
  expect(git(s.worktree,["rev-parse","HEAD"])).toBe(taskHead);expect(git(s.repo,["rev-parse","HEAD"])).toBe(mainHead);expect(git(s.bare,["for-each-ref","--format=%(refname):%(objectname)"])).toBe(remoteRefs);expect(existsSync(s.worktree)).toBe(true);
 } finally {
  for(const key of Object.keys(process.env))if(!(key in saved))delete process.env[key];Object.assign(process.env,saved);
  if(s){expect(realpathSync(s.base)).toBe(resolve(s.base));expect(dirname(s.base)).toBe(realpathSync(tmpdir()));expect(basename(s.base).startsWith("workflowhub-close-narrow-")).toBe(true);const current=lstatSync(s.base);expect({dev:current.dev,ino:current.ino}).toEqual({dev:identity.dev,ino:identity.ino});const at=roots.indexOf(s.base);expect(at).not.toBe(-1);roots.splice(at,1);rmSync(s.base,{recursive:true,force:true});}
 }
});
