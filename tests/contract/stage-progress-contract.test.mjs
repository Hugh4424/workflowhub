import { describe, expect, it, test } from "vitest";
import { derivePhaseProgressStatus, phaseProgressTargetExists } from "../../tools/cli/stage-runtime.mjs";

const POST_PHASE_MATERIALS = {
  "phases/index.md": "# Phase index\n\n## Execution Index\n\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| `P1` | `phases/P1.md` | `phase-p1` | `src/a.mjs` | `none` | `build-code` |\n",
  "phases/P1.md": "# Phase P1\n\n## L1 — Tasks\n\n### T001 — First task\n\n### T002 — Second task\n",
};

describe("WorkflowHub current Git resume cursor contract", () => {
  it("reads a current Git cursor without projecting completion or quality", () => {
    const cursor = { phase_id: "P1", task_id: "T002", phases_head: "a".repeat(40), recorded_at: "2026-09-25T01:02:03.000Z" };
    expect(derivePhaseProgressStatus({ cursor, currentPhasesHead: cursor.phases_head })).toEqual({ freshness: "current", cursor });
  });
  it("labels a cursor stale when the material Git commit changes", () => {
    const cursor = { phase_id: "P1", task_id: "T002", phases_head: "a".repeat(40), recorded_at: "2026-09-25T01:02:03.000Z" };
    expect(derivePhaseProgressStatus({ cursor, currentPhasesHead: "b".repeat(40) })).toMatchObject({ freshness: "stale", reason: "phases_head_mismatch", cursor });
  });
  it("validates targets against indexed physical Phase and Task cards", () => {
    const materials = { ...POST_PHASE_MATERIALS, "spec.md": "Current spec" };
    expect(phaseProgressTargetExists({ phase_id: "P1", task_id: "T002" }, materials)).toBe(true);
    expect(phaseProgressTargetExists({ phase_id: "P1", task_id: "T999" }, materials)).toBe(false);
    expect(phaseProgressTargetExists({ phase_id: "P2", task_id: "T002" }, materials)).toBe(false);
  });
});

describe("Reader-facing Task locator", () => {
  const target = { phase_id: "P1", task_id: "T011" };
  const withPhase = body => ({ ...POST_PHASE_MATERIALS, "phases/P1.md": body });
  const readerCard = id => `# Phase P1\n\n### 任务 3：保留原任务\n\n执行当前任务。\n\n- **任务编号**：${id}\n\n## 机器字段\n\n- **Phase**：P1\n`;

  it("resolves a reader-facing Task through an indexed named Phase", () => {
    const ref = "phases/P1-reader-task.md";
    const materials = {
      "phases/index.md": POST_PHASE_MATERIALS["phases/index.md"].replace("phases/P1.md", ref),
      [ref]: readerCard("T011"),
    };
    expect(phaseProgressTargetExists({ phase_id: "P1", task_id: "T011" }, materials)).toBe(true);
    expect(phaseProgressTargetExists({ phase_id: "P1", task_id: "T999" }, materials)).toBe(false);
    expect(phaseProgressTargetExists({ phase_id: "P2", task_id: "T011" }, materials)).toBe(false);
  });

  it("accepts the stable id field inside a reader-facing Task card", () => {
    expect(phaseProgressTargetExists(target, withPhase(readerCard("T011")))).toBe(true);
  });

  it.each(["T011", "T011 — Legacy task"])("keeps the legacy heading %s", heading => {
    expect(phaseProgressTargetExists(target, withPhase(`# Phase P1\n\n## L1 — Tasks\n\n### ${heading}\n`))).toBe(true);
  });

  it.each(["T0110", "XT011", "T011_extra", "T011.tail", "T011附注"])("does not match a partial stable id %s", id => {
    expect(phaseProgressTargetExists(target, withPhase(readerCard(id)))).toBe(false);
    expect(phaseProgressTargetExists(target, withPhase(`# Phase P1\n\n## L1 — Tasks\n\n### ${id} — Other task\n`))).toBe(false);
  });

  it("does not promote prose references or an id outside a Task card", () => {
    expect(phaseProgressTargetExists(target, withPhase("# Phase P1\n\n## L1 — Tasks\n\n### T002 — Other task\n\nOnly refers to T011.\n"))).toBe(false);
    expect(phaseProgressTargetExists(target, withPhase("# Phase P1\n\nOnly refers to T011.\n\n- **任务编号**：T011\n\n## 机器字段\n"))).toBe(false);
    expect(phaseProgressTargetExists(target, withPhase("# Phase P1\n\n## L1 — Tasks\n\n```md\n### T011 — Example only\n```\n"))).toBe(false);
  });
});

// T022 independent behavioral oracles: actual public run -> JSONL -> status.
import assert from 'node:assert/strict';import {execFileSync,spawn,spawnSync}from'node:child_process';import{existsSync,mkdirSync,mkdtempSync,writeFileSync,readFileSync,rmSync,realpathSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
import { fileURLToPath } from 'node:url';
const WT=fileURLToPath(new URL('../../', import.meta.url)).replace(/\/$/,'');const CLI=WT+'/tools/cli/stage-runtime.mjs';const store=await import(WT+'/runtime/task/task-store.mjs');
const empty = () => ({ value:null,reason:'owned historical fixture' });
const historicalTemplate={record_kind:'stage',task_id:'overridden-by-fixture',stage:'make-decision',source:'owned-history',created_at:'2026-09-25T01:02:03.000Z',material_digest:empty(),snapshot_tree:empty(),review_origin:'not_run',review_result_ref:empty(),finding_dispositions:[],spec_analyze:empty(),evidence:empty(),layer_states:{implementation_completion:'incomplete',stage_quality:'incomplete',delivery:'unavailable',task_closure:'unavailable'},serious_issue_disposition:empty(),close_action:empty(),handoff:empty()};
function fixture(){
  const root=realpathSync(mkdtempSync(join(tmpdir(),'t022-git-cursor-'))),ownedRoot=root,primary=join(root,'primary'),linked=join(root,'repo'),storage=join(root,'storage'),taskId='cursor-oracle',taskPath=join(storage,'Projects','workflowhub','tasks',taskId);
  const cleanup=()=>{assert.equal(root,ownedRoot);assert.equal(realpathSync(root),ownedRoot);assert.ok(ownedRoot.startsWith(realpathSync(tmpdir())+'/t022-git-cursor-'));rmSync(ownedRoot,{recursive:true,force:true});};
  try{
    mkdirSync(primary);mkdirSync(taskPath,{recursive:true});const env={...process.env,WORKFLOWHUB_TASK_DIR:storage};for(const key of Object.keys(env))if(key.startsWith('GIT_'))delete env[key];const gitAt=(cwd,args)=>execFileSync('/usr/bin/git',args,{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();gitAt(primary,['init','-q','-b','main']);gitAt(primary,['config','user.name','Owned cursor oracle']);gitAt(primary,['config','user.email','cursor@example.invalid']);
    const baselineMaterials=join(primary,'specs',taskId);mkdirSync(join(baselineMaterials,'phases'),{recursive:true});writeFileSync(join(baselineMaterials,'decision-log.md'),'# Decision\n');writeFileSync(join(baselineMaterials,'spec.md'),'# Spec\n');writeFileSync(join(baselineMaterials,'phases','index.md'),'# Phase index\n\n## Execution Index\n\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| `P1` | `phases/P1.md` | `phase-p1` | `src/a.mjs` | `none` | `build-code` |\n');writeFileSync(join(baselineMaterials,'phases','P1.md'),'# Phase P1\n\n## L1 — Tasks\n\n### T001 — First task\n');writeFileSync(join(primary,'code.mjs'),'export const value=1;\n');gitAt(primary,['add','.']);gitAt(primary,['commit','-qm','materials baseline']);gitAt(primary,['worktree','add','-q','-b','task/workflowhub/'+taskId,linked,'HEAD']);
    const repo=realpathSync(linked),materials=join(repo,'specs',taskId),git=args=>gitAt(repo,args);writeFileSync(join(taskPath,'task.json'),JSON.stringify({schema_version:'1.0.0',project_name:'workflowhub',task_id:taskId,activation_cohort:'post',record_model:'vnext-single-write',workspace_mode:'existing',workspace_root:repo,target_repo_root:primary}));writeFileSync(join(taskPath,'facts.jsonl'),'');writeFileSync(join(repo,'cursor-input.json'),JSON.stringify({phase_progress:{phase_id:'P1',task_id:'T001'}}));const invoke=(behavior,action,input)=>{const argv=[CLI,behavior,'--action='+action,'--stage=build-code','--project=workflowhub','--task='+taskId,'--task-path='+taskPath,...(input?['--input='+input]:[])];const result=spawnSync(process.execPath,argv,{cwd:repo,env,encoding:'utf8',timeout:15000,maxBuffer:4*1024*1024});return {exit:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,json:result.status===0?JSON.parse(result.stdout):null};};const run=()=>invoke('run','execute',join(repo,'cursor-input.json')),status=()=>invoke('status','begin');const history=(stage='make-decision')=>({...historicalTemplate,task_id:taskId,stage});return{root,repo,storage,taskId,taskPath,materials,git,run,status,invoke,history,cleanup};
  }catch(error){try{cleanup();}catch(cleanupError){Object.defineProperty(error,'cleanupError',{value:cleanupError});}throw error;}
}
const success=(r)=>{assert.equal(r.exit,0,r.stderr);assert.equal(r.signal,null);return r.json;};
test('ORACLE-CURSOR-GIT: public run writes only current Git cursor and no retired row fields',async()=>{const f=fixture();try{await store.initializeTaskStore(f.taskPath,{taskId:f.taskId});const phaseStart=f.git(['rev-parse','--verify','HEAD^{commit}']);const result=success(f.run()),head=f.git(['log','-1','--format=%H','--','specs/'+f.taskId+'/spec.md','specs/'+f.taskId+'/phases']);assert.equal(result.phase_progress.phases_head,head);assert.deepEqual(Object.keys(result.phase_progress).sort(),['phase_id','task_id','phases_head','recorded_at','base_head'].sort());assert.equal(result.phase_progress.base_head,phaseStart);const rows=store.readTaskFacts(f.taskPath);assert.equal(rows.length,1);assert.equal(rows[0].source,'phase-progress-cursor');assert.equal(rows[0].handoff.value,null);assert.equal(rows[0].spec_analyze.value,null);assert.equal(rows[0].evidence.value,null);for(const key of ['material_digest','snapshot_tree','layer_states'])assert.equal(Object.hasOwn(rows[0],key),false,key);const status=success(f.status());assert.equal(status.phase_progress.freshness,'current');assert.equal(status.quality_status,'unknown');assert.equal(status.work_status,'ready');assert.equal(Object.hasOwn(status,'implementation_completion'),false);assert.equal(Object.hasOwn(status,'status'),false);assert.equal(Object.hasOwn(status,'completed_attempt_count'),false);console.log(JSON.stringify({oracle:'new-row',head,result,status:{freshness:status.phase_progress.freshness,quality:status.quality_status,work:status.work_status}}));}finally{f.cleanup();}});
test('ORACLE-CURSOR-GIT: material commit changes stale, pure code commit does not, uncommitted material remains current',()=>{const f=fixture();try{const firstHead=f.git(['rev-parse','--verify','HEAD^{commit}']);const first=success(f.run());assert.equal(first.phase_progress.base_head,firstHead);writeFileSync(join(f.repo,'code.mjs'),'export const value=2;\n');f.git(['add','code.mjs']);f.git(['commit','-qm','code only']);assert.equal(success(f.status()).phase_progress.freshness,'current');assert.notEqual(f.git(['rev-parse','--verify','HEAD^{commit}']),firstHead);const updated=success(f.run());assert.equal(updated.phase_progress.base_head,firstHead);writeFileSync(join(f.materials,'spec.md'),'# Spec\nUncommitted material\n');assert.equal(success(f.status()).phase_progress.freshness,'current','declared uncommitted-material loss retained');f.git(['add','specs/'+f.taskId+'/spec.md']);f.git(['commit','-qm','material commit']);const changed=success(f.status());assert.equal(changed.phase_progress.freshness,'stale');assert.notEqual(changed.phase_progress.cursor.phases_head,f.git(['log','-1','--format=%H','--','specs/'+f.taskId+'/spec.md','specs/'+f.taskId+'/phases']));console.log(JSON.stringify({oracle:'commits',first:first.phase_progress,material_status:changed.phase_progress}));}finally{f.cleanup();}});
test('ORACLE-CURSOR-HISTORY: other row bytes and passive finding values remain verbatim on current cursor replacement',()=>{const f=fixture();try{const history={...f.history(),historical_extra:{owner:'original',value:17},finding_dispositions:[{original_finding:'kept passive'}]},oldCursor={...f.history('build-code'),source:'phase-progress-cursor',phase_progress:{phase_id:'P1',task_id:'T001',material_revision:'revision-'+'a'.repeat(64),recorded_at:'2026-09-25T01:02:03.000Z'}};const rawHistory='  '+JSON.stringify(history)+'  \n',raw=rawHistory+JSON.stringify(oldCursor)+'\n';writeFileSync(join(f.taskPath,'facts.jsonl'),raw);const before=success(f.status());assert.equal(before.phase_progress.freshness,'stale');const written=success(f.run());assert.equal(written.action,'replaced');const after=readFileSync(join(f.taskPath,'facts.jsonl'),'utf8');assert.equal(after.split('\n')[0]+'\n',rawHistory);const rows=store.readTaskFacts(f.taskPath);assert.deepEqual(rows[0].finding_dispositions,history.finding_dispositions);assert.equal(rows.length,2);for(const key of ['material_digest','snapshot_tree','layer_states'])assert.equal(Object.hasOwn(rows[1],key),false,key);assert.equal(success(f.status()).phase_progress.freshness,'current');console.log(JSON.stringify({oracle:'history',other_row_bytes:Buffer.byteLength(rawHistory),rows:rows.length,retired_fields_absent:true}));}finally{f.cleanup();}});
test('ORACLE-CURSOR-ERROR: malformed JSON is loud through public status/run and leaves original bytes unchanged',()=>{const f=fixture();try{const broken='{"record_kind":"stage"\n';writeFileSync(join(f.taskPath,'facts.jsonl'),broken);for(const invoke of [f.status,f.run]){const result=invoke();assert.notEqual(result.exit,0);assert.match(result.stdout+result.stderr,/invalid JSON|JSON|Unexpected|unterminated/i);assert.equal(readFileSync(join(f.taskPath,'facts.jsonl'),'utf8'),broken);}console.log(JSON.stringify({oracle:'bad-json',byte_preserved:true}));}finally{f.cleanup();}});
for(const scenario of ['missing-pointer','named-unavailable','origin-unavailable'])test('ORACLE-CURSOR-QUALITY: '+scenario+' cannot use historical completed layer as current quality',()=>{const f=fixture();try{const ref='quality/reviews/2026-10-03-001-controlled-unavailable.json';if(scenario==='named-unavailable'){mkdirSync(join(f.taskPath,'quality/reviews'),{recursive:true});writeFileSync(join(f.taskPath,ref),JSON.stringify({task_id:f.taskId,stage:'build-code',status:'unavailable'}));}const row={...f.history('build-code'),review_origin:scenario==='origin-unavailable'?'unavailable':'conducted',review_result_ref:scenario==='origin-unavailable'?{value:null,reason:'controlled unavailable origin'}:{value:scenario==='named-unavailable'?ref:'quality/reviews/missing.json'},layer_states:{implementation_completion:'completed',stage_quality:'completed',delivery:'completed',task_closure:'completed'}};writeFileSync(join(f.taskPath,'facts.jsonl'),JSON.stringify(row)+'\n');const status=success(f.status());assert.equal(status.quality_status,scenario==='missing-pointer'?'unknown':'unavailable');console.log(JSON.stringify({oracle:'quality-current-fact',scenario,status:status.quality_status}));}finally{f.cleanup();}});
test('ORACLE-CURSOR-TARGET: unknown task and phase reject without altering facts bytes',()=>{const f=fixture();try{for(const target of [{phase_id:'P1',task_id:'T999'},{phase_id:'P2',task_id:'T001'}]){writeFileSync(join(f.repo,'cursor-input.json'),JSON.stringify({phase_progress:target}));const before=readFileSync(join(f.taskPath,'facts.jsonl'),'utf8'),result=f.run();assert.notEqual(result.exit,0);assert.match(result.stdout+result.stderr,/current indexed Phase|not in|target/i);assert.equal(readFileSync(join(f.taskPath,'facts.jsonl'),'utf8'),before);}console.log(JSON.stringify({oracle:'negative-target',mutations:0}));}finally{f.cleanup();}});

test('ORACLE-CURSOR-READINESS: public status needs readable nonempty current materials, not completed prose',()=>{const f=fixture();try{writeFileSync(join(f.materials,'spec.md'),'# Spec\nLegacy prose: build-code completed; quality_status=incomplete\n');const ready=success(f.status());assert.equal(ready.work_status,'ready');assert.equal(ready.quality_status,'unknown');assert.equal(Object.hasOwn(ready,'status'),false);writeFileSync(join(f.materials,'spec.md'),'');const empty=success(f.status());assert.equal(empty.work_status,'not_ready');assert.ok(empty.missing_materials.includes('spec.md'));rmSync(join(f.materials,'spec.md'));const missing=success(f.status());assert.equal(missing.work_status,'not_ready');assert.ok(missing.missing_materials.includes('spec.md'));console.log(JSON.stringify({oracle:'material-readiness',ready:ready.work_status,empty:empty.work_status,missing:missing.work_status,quality:'unknown'}));}finally{f.cleanup();}});

// ---------------------------------------------------------------------------
// P24 — 进度按 Phase 分键（宪法级，单独验证）。
// 这两条用例必须走真实的 `run --action=execute` 写入入口，并且断言落在原始
// `facts.jsonl` 的行数上：`store.readTaskFacts` 是被测系统自己的读函数，
// 一个「写侧 append、读侧按 phase_id 去重」的实现会让它全绿而原文有三行。
// 夹具沿用 tests/contract/build-code-readiness.test.mjs 已验证的合法形状：
// 没有开工就绪表时 run 会先红在 ORACLE-PHASE-READINESS，根本走不到游标写入，
// 那样的红不是本用例要抓的目标断言。
const P24_PROBE = 'git rev-parse --show-toplevel';
const P24_GATE = 'node --test tests/owned.test.mjs';
const P24_ORACLE = 'ORACLE-P24-SPLIT-CURSOR';
function p24PhaseDoc(id, dependency) {
  return [
    `# Phase ${id} — progress split`,
    '- **Global spec**：`spec.md`',
    '- **Write set**：`README.md`',
    `- **Dependency**：${dependency}`,
    '- **Consumer**：build-code',
    '## L0 — Outcome',
    '### 开工就绪表',
    '| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |',
    '| --- | --- | --- | --- | --- |',
    `| \`${P24_PROBE}\` | 0 | quality/tests/p24-readiness.output | 机器 | 计划负责人 |`,
    '| 人工核对样本 | 样本与当前版本一致 | quality/tests/human-sample.md | 人 | 数据负责人 |',
    `- **gate_cmd**：\`${P24_GATE}\``,
    '- **expected_exit**：RED nonzero; GREEN 0',
    `- **oracle**：${P24_ORACLE}`,
    '- **evidence_path**：planned: quality/tests/p24-split.output',
    '- **STOP**：preserve actual failure',
    '- **Done**：real target result',
    '## L1 — Contract',
    '### T001 — deliver owned result',
    'This card delivers the owned visible result and keeps the lost-output failure replayable.',
    '- **Source / FR / AC**：R-001 / FR-001 / AC-001',
    '- **Files / symbols**：`README.md` symbol: N/A — fixture source text',
    '- **Action**：return the owned result',
    '- **Inputs**：owned input and a negative case',
    '- **Outputs / failure**：visible output or explicit failure',
    '- **Boundary / DO NOT TOUCH**：no external repository changes',
    `- **Dependency**：${dependency}`,
    '- **Test tier / skill**：feature / backend-testing',
    '- **Scenario / fixture or service**：owned local result',
    `- **RED/GREEN gate_cmd**：\`${P24_GATE}\``,
    '- **expected_exit**：RED target nonzero; GREEN 0',
    `- **RED target failure**：${P24_ORACLE} assertion fails when result lost`,
    `- **GREEN oracle**：${P24_ORACLE} visible output assertion`,
    '- **Evidence**：quality/tests/p24-split.output',
    '- **STOP / recovery**：preserve failure and continue safe repair',
    '- **Coverage limit**：no external provider quality',
    '- **Done**：real result and evidence',
    '## L2 — Removable reference',
    'Owned fixture, not a workflow permit.',
    '',
  ].join('\n');
}
function p24Materials() {
  const phases = {}, indexRows = [], traceRows = [];
  for (let n = 1; n <= 24; n += 1) {
    const id = `P${n}`, dependency = n === 1 ? 'none' : `P${n - 1}`;
    phases[`phases/${id}-progress.md`] = p24PhaseDoc(id, dependency);
    // Phase 索引必须从 P1 起连续编号（phaseFilesFromIndex 的既有约束）。
    indexRows.push(`| \`${id}\` | \`phases/${id}-progress.md\` | \`phase-${id.toLowerCase()}\` | \`README.md\` | \`${dependency}\` | build-code |`);
    traceRows.push(`| R-001 | FR-001 | AC-001 | ${id}/T001 | ${P24_ORACLE} |`);
  }
  const spec = [
    '# Spec',
    '- **FR-001**：Visible owned result.',
    '- [ ] **AC-001 — visible result**',
    '  - **需求**：FR-001',
    '  - **通过条件**：visible result is returned.',
    '  - **失败条件**：result is lost.',
    '',
    '## 实现设计（全局权威）',
    '### Code Anchors',
    '`README.md` owns visible output.',
    '### Interfaces and Failure Semantics',
    'Return visible output and preserve failure.',
    '### Requirement-to-Task Trace',
    '| source | FR | AC | task | oracle |',
    '| --- | --- | --- | --- | --- |',
    ...traceRows,
    '### Global Verification Strategy',
    `\`${P24_GATE}\``,
    '',
  ].join('\n');
  const index = [
    '# Phase index',
    '',
    '## Execution Index',
    '',
    '| phase | authority ref | semantic anchor | write set | dependency | consumer |',
    '| --- | --- | --- | --- | --- | --- |',
    ...indexRows,
    '',
  ].join('\n');
  return { spec, index, phases };
}
function p24Fixture() {
  const ownedRoot = realpathSync(mkdtempSync(join(tmpdir(), 'p24-split-cursor-')));
  const repo = join(ownedRoot, 'repo'), worktree = join(ownedRoot, 'worktree');
  const storage = join(ownedRoot, 'storage'), home = join(ownedRoot, 'home'), hooks = join(ownedRoot, 'hooks');
  const taskId = 'p24-split-cursor', taskDir = join(storage, 'Projects', 'workflowhub', 'tasks', taskId);
  for (const dir of [repo, home, taskDir, hooks]) mkdirSync(dir, { recursive: true });
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key];
  env.WORKFLOWHUB_TASK_DIR = storage; env.HOME = home; env.XDG_CONFIG_HOME = join(home, '.config');
  const gitAt = (cwd, ...argv) => execFileSync('git', argv, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const git = (...argv) => gitAt(repo, ...argv);
  git('init', '-q', '-b', 'main');
  for (const [key, value] of [['user.name', 'P24 split oracle'], ['user.email', 'oracle@example.invalid'], ['commit.gpgsign', 'false'], ['core.hooksPath', hooks]]) git('config', key, value);
  writeFileSync(join(repo, 'README.md'), 'owned baseline\n');
  git('add', '.');
  git('commit', '-qm', 'owned baseline');
  git('worktree', 'add', '-q', '-b', `task/workflowhub/${taskId}`, worktree, 'main');
  const materialRoot = join(worktree, 'specs', taskId), phaseDir = join(materialRoot, 'phases');
  mkdirSync(phaseDir, { recursive: true });
  writeFileSync(join(materialRoot, 'decision-log.md'), '# Decision\n');
  const docs = p24Materials();
  writeFileSync(join(materialRoot, 'spec.md'), docs.spec);
  writeFileSync(join(materialRoot, 'phases/index.md'), docs.index);
  for (const [path, body] of Object.entries(docs.phases)) writeFileSync(join(materialRoot, path), body);
  gitAt(worktree, 'add', 'specs');
  gitAt(worktree, 'commit', '-qm', 'owned materials');
  writeFileSync(join(taskDir, 'task.json'), JSON.stringify({
    schema_version: '1.0.0', project_name: 'workflowhub', task_id: taskId, target_repo_root: repo,
    record_model: 'vnext-single-write', activation_cohort: 'post', workspace_mode: 'existing', workspace_root: worktree,
  }));
  writeFileSync(join(taskDir, 'facts.jsonl'), '');
  const argvFor = phase => [CLI, 'run', '--action=execute', '--stage=build-code', '--project=workflowhub',
    `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${join(ownedRoot, `cursor-${phase}.json`)}`];
  const inputFor = phase => JSON.stringify({ phase_progress: { phase_id: phase, task_id: 'T001' } });
  const record = (result, phase) => ({ phase, exit: result.status, signal: result.signal ?? null,
    stdout: result.stdout ?? '', stderr: result.stderr ?? '',
    get json() { return this.exit === 0 ? JSON.parse(this.stdout) : null; } });
  const run = phase => {
    writeFileSync(join(ownedRoot, `cursor-${phase}.json`), inputFor(phase));
    return record(spawnSync(process.execPath, argvFor(phase), { cwd: worktree, env, encoding: 'utf8', timeout: 30_000 }), phase);
  };
  // 并发正例：两个独立进程、两个独立输入文件。barrier 放在**进入写入入口之前**：
  // 两个子进程先到齐，再同时启动真实 CLI，让读-改-写窗口自然重叠。
  // 卡点若放在「读到同一旧状态之后」，正确加锁的实现会互相卡死（卡 finding 10）。
  const barrierChild = join(ownedRoot, 'p24-barrier-child.mjs');
  writeFileSync(barrierChild, [
    "import { existsSync } from 'node:fs';",
    "import { spawnSync } from 'node:child_process';",
    'const [barrier, ...argv] = process.argv.slice(2);',
    'const wait = () => new Promise(resolve => setTimeout(resolve, 10));',
    'while (!existsSync(barrier)) await wait();',
    'const result = spawnSync(process.execPath, argv, { stdio: "inherit" });',
    'process.exit(result.status ?? 1);',
    '',
  ].join('\n'));
  const runAsync = (phase, { barrier = null } = {}) => new Promise(resolve => {
    writeFileSync(join(ownedRoot, `cursor-${phase}.json`), inputFor(phase));
    const argv = barrier === null ? argvFor(phase) : [barrierChild, barrier, ...argvFor(phase)];
    const child = spawn(process.execPath, argv, { cwd: worktree, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('close', (status, signal) => resolve(record({ status, signal, stdout, stderr }, phase)));
  });
  const readRaw = () => readFileSync(join(taskDir, 'facts.jsonl'), 'utf8').split('\n').filter(Boolean)
    .map(line => JSON.parse(line)).filter(row => row.record_kind === 'stage' && row.stage === 'build-code');
  const result = {
    ownedRoot, repo, worktree, storage, home, taskId, taskDir, materialRoot, docs, git, env, run, runAsync,
    rawRows: readRaw,
    rowsFor: phase => readRaw().filter(row => row.phase_progress?.phase_id === phase),
    cleanup: () => {
      assert.equal(realpathSync(ownedRoot), ownedRoot, 'owned fixture root must not change');
      assert.ok(ownedRoot.startsWith(realpathSync(tmpdir()) + '/p24-split-cursor-'));
      rmSync(ownedRoot, { recursive: true, force: true });
    },
  };
  return result;
}
test('P24 分键：同一 stage 内两个 Phase 各留一条，同一 Phase 重写只覆盖自己那条', async () => {
  const f = p24Fixture();
  try {
    await store.initializeTaskStore(f.taskDir, { taskId: f.taskId });
    const write = phase => {
      const result = f.run(phase);
      assert.equal(result.exit, 0, result.stderr || result.stdout);
      return result.json;
    };
    const first23 = write('P23');
    await new Promise(resolve => setTimeout(resolve, 16));
    const first24 = write('P24');
    assert.equal(f.rawRows().length, 2, '同一 build-code stage 内两个 Phase 各写一次后原始 facts.jsonl 应有两条');
    await new Promise(resolve => setTimeout(resolve, 16));
    const again23 = write('P23');
    assert.equal(f.rawRows().length, 2, '同一 Phase 重写后总数仍应为 2；append-only 会变 3');
    assert.equal(f.rowsFor('P23').length, 1, '同一 Phase 只该留一条；append-only 会是 2');
    assert.equal(f.rowsFor('P24').length, 1, '另一 Phase 不受这次重写影响');
    assert.notEqual(again23.phase_progress.recorded_at, first23.phase_progress.recorded_at, '重写必须留下新值');
    assert.equal(f.rowsFor('P23')[0].phase_progress.recorded_at, again23.phase_progress.recorded_at, '留下的应是最后一次写入');
    assert.equal(f.rowsFor('P24')[0].phase_progress.recorded_at, first24.phase_progress.recorded_at, 'P24 的值不得被改写');
    console.log(JSON.stringify({ oracle: 'p24-split', rows: f.rawRows().length, p23: again23.phase_progress.recorded_at, p24: first24.phase_progress.recorded_at }));
  } finally { f.cleanup(); }
}, 90_000);
test('P24 并发：两个 Phase 真正重叠地各写一次，两条记录与各自的值都还在', async () => {
  const f = p24Fixture();
  try {
    await store.initializeTaskStore(f.taskDir, { taskId: f.taskId });
    const barrier = join(f.ownedRoot, 'p24-start-line');
    const racing = [f.runAsync('P23', { barrier }), f.runAsync('P24', { barrier })];
    // 两个写入者都已就位（都停在入口之前）后同批放行；先放行再 await，避免自锁。
    await new Promise(resolve => setTimeout(resolve, 150));
    writeFileSync(barrier, 'release');
    const [a, b] = await Promise.all(racing);
    assert.equal(a.exit, 0, a.stderr || a.stdout);
    assert.equal(b.exit, 0, b.stderr || b.stdout);
    assert.equal(a.signal, null);
    assert.equal(b.signal, null);
    assert.equal(f.rawRows().length, 2, '并发两次写入后原始 facts.jsonl 应恰好两条 build-code 记录；只剩一条即丢更新');
    for (const result of [a, b]) {
      const rows = f.rowsFor(result.phase);
      assert.equal(rows.length, 1, `${result.phase} 应各有一条记录`);
      assert.deepEqual(rows[0].phase_progress, result.json.phase_progress, `${result.phase} 的游标值不得被对方改写`);
    }
    console.log(JSON.stringify({ oracle: 'p24-concurrent', phases: [a.phase, b.phase], rows: f.rawRows().length }));
  } finally { f.cleanup(); }
}, 120_000);
test('P24 生产锁路径：写者 A 持锁停在临界区内时写者 B 进不来，释放后两条记录都在', async () => {
  const f = p24Fixture();
  try {
    await store.initializeTaskStore(f.taskDir, { taskId: f.taskId });
    const first = f.run('P23');
    assert.equal(first.exit, 0, first.stderr || first.stdout);
    // 预热 P24 的就绪原件与行：B 的写入路径因此变短，去锁负例里 B 会在 A 的
    // 持锁窗口内完成（否则 B 自身的就绪耗时会把负例掩成「还没跑到」）。
    const warm = f.run('P24');
    assert.equal(warm.exit, 0, warm.stderr || warm.stdout);
    const before = readFileSync(join(f.taskDir, 'facts.jsonl'), 'utf8');
    const { withLock } = await import('../../runtime/interface/record-lock.mjs');
    // 用生产锁本身当「写者 A 已持锁、停在临界区内」：同一 task、同一锁名。
    let inside = null;
    await withLock(f.taskDir, 'workflowhub-build-code-row', async () => {
      inside = { lock: existsSync(join(f.taskDir, '.workflowhub-build-code-row.lock')), bytes: readFileSync(join(f.taskDir, 'facts.jsonl'), 'utf8') };
      // 写者 B 是真入口 run --action=execute，在 A 未释放前必须拿不到锁。
      let finished = false;
      const blocked = f.runAsync('P24').then(result => { finished = true; return result; });
      // 1800ms：足以让「没有锁的写者」跑完并落盘，又仍在生产锁 2000ms 的等待预算内。
      await new Promise(resolve => setTimeout(resolve, 1800));
      assert.equal(existsSync(join(f.taskDir, '.workflowhub-build-code-row.lock')), true, '生产锁文件在临界区内应存在');
      assert.equal(readFileSync(join(f.taskDir, 'facts.jsonl'), 'utf8'), before, 'A 持锁期间 B 不得改写 facts.jsonl');
      assert.equal(finished, false, 'A 未释放前 B 不得完成写入');
      inside.pending = blocked;
    });
    assert.equal(inside?.lock, true);
    assert.equal(inside?.bytes, before);
    const b = await inside.pending;
    assert.equal(b.exit, 0, b.stderr || b.stdout);
    assert.equal(b.signal, null);
    assert.equal(f.rawRows().length, 2, 'A 释放后 B 写入，最终应恰好两条 build-code 记录');
    assert.deepEqual(f.rowsFor('P24')[0].phase_progress, b.json.phase_progress);
    assert.deepEqual(f.rowsFor('P23')[0].phase_progress, first.json.phase_progress, 'A 的记录不得被 B 覆盖');
    console.log(JSON.stringify({ oracle: 'p24-lock-path', lock_held: inside.lock, rows: f.rawRows().length }));
  } finally { f.cleanup(); }
}, 120_000);
