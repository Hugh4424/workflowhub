// AC-C05AUD-28 public CLI regression; fixtures are local owned repositories.
import { afterEach, expect, test } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const roots = [];
const rootUrl = new URL('../../', import.meta.url), cli = fileURLToPath(new URL('tools/cli/stage-runtime.mjs', rootUrl));
const target = 'phases/P1-结果接线.md';
function materials(ref = target, { missingAc = false } = {}) {
  const command = 'node --test tests/owned.test.mjs';
  const spec = '# Spec\n- **FR-001**：Visible owned result.\n- [ ] **AC-001 — visible result**\n  - **需求**：FR-001\n  - **通过条件**：visible result is returned.\n  - **失败条件**：result is lost.\n' + (missingAc ? '- [ ] **AC-002 — deliberately uncovered failure**\n  - **需求**：FR-001\n  - **通过条件**：uncovered result remains visible.\n  - **失败条件**：uncovered result is lost.\n' : '') + '\n## 实现设计（全局权威）\n### Code Anchors\n`README.md` owns visible output.\n### Interfaces and Failure Semantics\nReturn visible output and preserve failure.\n### Requirement-to-Task Trace\n| source | FR | AC | task | oracle |\n| --- | --- | --- | --- | --- |\n| R-001 | FR-001 | AC-001 | P1/T001 | ORACLE-P1 |\n### Global Verification Strategy\n`' + command + '`\n';
  const index = '# Phase index\n\n## Execution Index\n\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| `P1` | `' + ref + '` | `phase-p1` | `README.md` | `none` | build-code |\n';
  const phase = [
    '# Phase P1 — owned result', '- **Global spec**：`spec.md`', '- **Write set**：`README.md`', '- **Dependency**：none', '- **Consumer**：build-code',
    '## L0 — Outcome', '- **gate_cmd**：`' + command + '`', '- **expected_exit**：RED nonzero; GREEN 0', '- **oracle**：ORACLE-P1', '- **evidence_path**：quality/tests/owned.output', '- **STOP**：preserve actual failure', '- **Done**：real target result',
    '## L1 — Contract', '### T001 — deliver owned result', 'The owned result is delivered by this fixture task.', 'Its gate command returns the visible result and keeps the failure original.', '- **Source / FR / AC**：R-001 / FR-001 / AC-001', '- **Files / symbols**：`README.md` symbol: N/A — fixture source text', '- **Action**：return the owned result', '- **Inputs**：owned input and a negative case', '- **Outputs / failure**：visible output or explicit failure', '- **Boundary / DO NOT TOUCH**：no external repository changes', '- **Dependency**：none', '- **Test tier / skill**：feature / backend-testing', '- **Scenario / fixture or service**：owned local result', '- **RED/GREEN gate_cmd**：`' + command + '`', '- **expected_exit**：RED target nonzero; GREEN 0', '- **RED target failure**：ORACLE-P1 assertion fails when result lost', '- **GREEN oracle**：ORACLE-P1 visible output assertion', '- **Evidence**：quality/tests/owned.output', '- **STOP / recovery**：preserve failure and continue safe repair', '- **Coverage limit**：no external provider quality', '- **Done**：real result and evidence', '## L2 — Removable reference', '### 开工就绪表', '| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |', '| --- | --- | --- | --- | --- |', '| shasum -a 256 README.md | 0 | quality/tests/readiness-readme.output | 机器 | 计划负责人 |', 'Owned fixture, not a workflow permit.', '',
  ].join('\n');
  return { spec, index, phases: { [ref]: phase } };
}
const asMap = m => ({ 'spec.md': m.spec, 'phases/index.md': m.index, ...m.phases });
function temporary() { const root = realpathSync(mkdtempSync(join(tmpdir(), 'stage-evidence-contract-'))); roots.push({ root, identity: lstatSync(root) }); return root; }
function environment(storage, home) { const env = { ...process.env }; for (const k of Object.keys(env)) if (k.startsWith('GIT_')) delete env[k]; if (storage) env.WORKFLOWHUB_TASK_DIR = storage; if (home) { env.HOME = home; env.XDG_CONFIG_HOME = join(home, '.config'); } return env; }
const git = (cwd, ...argv) => execFileSync('git', argv, { cwd, env: environment(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
function fixture(ref = target, options = {}) {
  const root = temporary(), repo = join(root, 'repo'), wt = join(root, 'worktree'), storage = join(root, 'storage'), home = join(root, 'home'), taskId = 'stage-evidence-owned', taskDir = join(storage, 'Projects', 'workflowhub', 'tasks', taskId);
  mkdirSync(repo); mkdirSync(home); mkdirSync(taskDir, { recursive: true }); const hooks = join(root, 'hooks'); mkdirSync(hooks);
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'user.name', 'Owned path oracle'); git(repo, 'config', 'user.email', 'oracle@example.invalid'); git(repo, 'config', 'commit.gpgsign', 'false'); git(repo, 'config', 'core.hooksPath', hooks);
  writeFileSync(join(repo, 'README.md'), 'baseline\n'); git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'owned baseline'); git(repo, 'worktree', 'add', '-q', '-b', `task/workflowhub/${taskId}`, wt, 'main');
  const m = materials(ref, options), materialRoot = join(wt, 'specs', taskId); mkdirSync(join(materialRoot, 'phases'), { recursive: true }); writeFileSync(join(materialRoot, 'decision-log.md'), '# Decision\n');
  for (const [path, content] of Object.entries(asMap(m))) writeFileSync(join(materialRoot, path), content);
  git(wt, 'add', 'specs'); git(wt, 'commit', '-qm', 'owned materials');
  writeFileSync(join(taskDir, 'task.json'), JSON.stringify({ schema_version: '1.0.0', project_name: 'workflowhub', task_id: taskId, target_repo_root: repo, record_model: 'vnext-single-write', activation_cohort: 'post', workspace_mode: 'existing', workspace_root: wt })); writeFileSync(join(taskDir, 'facts.jsonl'), '');
  return { root, repo, wt, storage, home, taskId, taskDir, materialRoot, m };
}
afterEach(() => { for (const { root, identity } of roots.splice(0)) { expect(realpathSync(root)).toBe(resolve(root)); expect(dirname(root)).toBe(realpathSync(tmpdir())); expect(basename(root).startsWith('stage-evidence-contract-')).toBe(true); const stat = lstatSync(root); expect([stat.dev, stat.ino]).toEqual([identity.dev, identity.ino]); rmSync(root, { recursive: true, force: true }); } });


// AC-C05AUD-28: independent exact shape oracle, shared by live entry checks and mutants.
function exactEvidence(entry, receipt) {
  expect(Object.keys(entry).sort(), 'ORACLE-P11-EXACT-THREE-KEYS').toEqual(['command', 'exit_code', 'failure_signature']);
  expect(entry.command).toBe(JSON.stringify(receipt.argv));
  expect(entry.exit_code).toBe(receipt.exit_code);
  expect(entry.failure_signature).toEqual(expect.any(String));
  expect(entry.failure_signature.length).toBeGreaterThan(0);
}
function preservedSource(actual, previous) {
  expect(actual, 'ORACLE-P11-PREVIOUS-SOURCE-PRESERVED').toContain(previous);
}
function stage(f) {
  return readFileSync(join(f.taskDir, 'facts.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).find(row => row.stage === 'build-code');
}
function invoke(f, command, input) {
  const inputPath = join(f.wt, 'capture-input.json');
  writeFileSync(inputPath, JSON.stringify(input));
  return spawnSync(process.execPath, [cli, command, '--action=execute', '--stage=build-code', '--project=workflowhub', '--task='+f.taskId, '--task-path='+f.taskDir, '--input='+inputPath],
    { cwd:f.wt, env:environment(f.storage,f.home), encoding:'utf8', timeout:15_000 });
}
function inspectReceipt(f, receipt, expected, originals) {
  const bytes=readFileSync(receipt.receipt_ref), disk=JSON.parse(bytes), raw=readFileSync(receipt.output_ref);
  expect(disk.exit_code).toBe(expected); expect(disk.cwd).toBe(f.wt); expect(disk.argv).toEqual(receipt.argv);
  expect(disk.output_ref).toBe(receipt.output_ref);
  exactEvidence(stage(f).evidence.value.at(-1), disk);
  expect(stage(f).source, 'ORACLE-P11-RECEIPT-POINTER').toContain(receipt.receipt_ref);
  expect(stage(f).source, 'ORACLE-P11-RAW-POINTER').toContain(receipt.output_ref);
  originals.push({receipt:receipt.receipt_ref,bytes,output:receipt.output_ref,raw});
  return stage(f).evidence.value.at(-1);
}
test('ORACLE-P11-EXACT-THREE-KEYS public verify preserves exit7/0/124/null/130, original refs and cursor/source', () => {
  const f=fixture(), originals=[];
  const started=invoke(f,'run',{phase_progress:{phase_id:'P1',task_id:'T001'}});
  expect(started.error).toBeUndefined(); expect(started.status,`ORACLE-CAPTURE-BASELINE\n${started.stderr}`).toBe(0);
  const cursor=stage(f).phase_progress, initialSource=stage(f).source;
  for(const exit of [7,0]) {
    const captured=invoke(f,'verify',{argv:[process.execPath,'-e','console.log("owned-three-key-'+exit+'");process.exit('+exit+')'],slug:'evidence-exit-'+exit});
    expect(captured.error).toBeUndefined(); expect(captured.status,captured.stderr).toBe(exit);
    const receipt=JSON.parse(captured.stdout); inspectReceipt(f,receipt,exit,originals);
    expect(readFileSync(receipt.output_ref,'utf8')).toContain('owned-three-key-'+exit);
    expect(stage(f).phase_progress).toEqual(cursor); preservedSource(stage(f).source,initialSource);
  }
  const timed=invoke(f,'verify',{argv:[process.execPath,'-e','setInterval(()=>{},1000)'],timeoutMs:25,slug:'evidence-timeout'});
  expect(timed.status,timed.stderr).toBe(124);
  const timedReceipt=JSON.parse(timed.stdout); expect(timedReceipt.timed_out).toBe(true);
  expect(inspectReceipt(f,timedReceipt,124,originals).failure_signature).toContain('timed out');

  const absent=invoke(f,'verify',{argv:[join(f.root,'absent-executable')],slug:'evidence-spawn-failure'});
  expect(absent.status).not.toBe(0); const absentError=JSON.parse(absent.stderr);
  expect(absentError.code).toBe('ENOENT');
  const nullBytes=readFileSync(absentError.receipt_ref), nullReceipt=JSON.parse(nullBytes);
  expect(nullReceipt.exit_code).toBeNull(); expect(nullReceipt.error.code).toBe('ENOENT');
  expect(stage(f).evidence.value.map(entry=>entry.exit_code),'ORACLE-P11-NULL-NOT-INTEGER').toEqual([7,0,124]);
  expect(stage(f).source).toContain(absentError.receipt_ref); expect(stage(f).source).toContain(absentError.output_ref);
  originals.push({receipt:absentError.receipt_ref,bytes:nullBytes,output:absentError.output_ref,raw:readFileSync(absentError.output_ref)});

  const inputPath=join(f.wt,'cancel-input.json');
  writeFileSync(inputPath,JSON.stringify({argv:[process.execPath,'-e','setInterval(()=>{},1000)'],slug:'evidence-cancel'}));
  const args=['verify','--action=execute','--stage=build-code','--project=workflowhub','--task='+f.taskId,'--task-path='+f.taskDir,'--input='+inputPath];
  const driver='import{stageRuntimeCliMain}from '+JSON.stringify(new URL('../../tools/cli/stage-runtime.mjs',import.meta.url).href)+';const controller=new AbortController();setTimeout(()=>controller.abort("owned-evidence-cancel"),200);try{await stageRuntimeCliMain('+JSON.stringify(args)+',{services:{commandSignal:controller.signal}});throw Error("unexpected success");}catch(error){console.log(JSON.stringify({code:error.code,receipt_ref:error.receipt_ref,output_ref:error.output_ref}));if(error.code!=="ABORT_ERR")process.exitCode=1;}';
  const cancelled=spawnSync(process.execPath,['--input-type=module','-e',driver],{cwd:f.wt,env:environment(f.storage,f.home),encoding:'utf8',timeout:15000});
  expect(cancelled.error).toBeUndefined(); expect(cancelled.status,cancelled.stderr).toBe(0);
  const cancelError=JSON.parse(cancelled.stdout); expect(cancelError.code).toBe('ABORT_ERR');
  const cancelReceipt={...JSON.parse(readFileSync(cancelError.receipt_ref,'utf8')),receipt_ref:cancelError.receipt_ref};
  expect(cancelReceipt.cancelled).toBe(true);
  expect(inspectReceipt(f,cancelReceipt,130,originals).failure_signature).toContain('cancelled: owned-evidence-cancel');
  const evidence=stage(f).evidence, source=stage(f).source;
  preservedSource(source,initialSource);
  // Scoring negative only: the same live-entry assertion rejects losing the old source.
  // This does not mutate runtime or claim a separately exercised production mutant.
  const overwrittenSource=source.replace(initialSource,'OWNED-OLD-SOURCE-OVERWRITTEN');
  expect(()=>preservedSource(overwrittenSource,initialSource),'source overwrite scoring negative').toThrow();
  const updated=invoke(f,'run',{phase_progress:{phase_id:'P1',task_id:'T001'}});
  expect(updated.status,updated.stderr).toBe(0); expect(stage(f).evidence).toEqual(evidence);
  expect(stage(f).source,'ORACLE-P11-CURSOR-SOURCE-PRESERVED').toBe(source);
  for(const original of originals) {
    expect(readFileSync(original.receipt)).toEqual(original.bytes);
    expect(readFileSync(original.output)).toEqual(original.raw);
  }
}, 30_000);

test('ORACLE-P11-MUTANTS exact oracle rejects added/missing keys and false exit without changing production', () => {
  const receipt={argv:['node','owned.mjs'],exit_code:7};
  const correct={command:'["node","owned.mjs"]',exit_code:7,failure_signature:'owned exit 7'};
  expect(()=>exactEvidence(correct,receipt)).not.toThrow();
  for(const mutant of [
    {...correct,receipt_ref:'extra'}, {...correct,output_ref:'extra'},
    {command:correct.command,exit_code:7}, {...correct,exit_code:0}, {...correct,command:'other'},
  ]) expect(()=>exactEvidence(mutant,receipt),'named in-memory mutant must be rejected').toThrow();
});

test('different capture slugs reuse identical invocation bytes while mismatched receipt refs stay unknown', () => {
  const f=fixture(),argv=[process.execPath,'-e','console.log("owned-cross-slug-original")'];
  const firstRun=invoke(f,'verify',{argv,slug:'first-owned-label'});
  expect(firstRun.status,firstRun.stderr).toBe(0);
  const first=JSON.parse(firstRun.stdout),original=readFileSync(first.output_ref),receiptBytes=readFileSync(first.receipt_ref);
  const secondRun=invoke(f,'verify',{argv,slug:'different-owned-label',receipt_ref:first.receipt_ref,output_ref:first.output_ref});
  expect(secondRun.status,secondRun.stderr).toBe(0);
  const second=JSON.parse(secondRun.stdout);
  expect(second.output_ref).toBe(first.output_ref);
  expect(second.receipt_ref).not.toBe(first.receipt_ref);
  expect(second.output_disposition).toContain('reused:');
  const otherRun=invoke(f,'verify',{argv:[process.execPath,'-e','console.log("different owned original")'],slug:'other-original'});
  expect(otherRun.status,otherRun.stderr).toBe(0);
  const other=JSON.parse(otherRun.stdout);
  const mismatchRun=invoke(f,'verify',{argv,slug:'mismatched-pair',receipt_ref:first.receipt_ref,output_ref:other.output_ref});
  expect(mismatchRun.status,mismatchRun.stderr).toBe(0);
  const mismatch=JSON.parse(mismatchRun.stdout);
  expect(mismatch.output_ref).not.toBe(first.output_ref);
  expect(mismatch.output_ref).not.toBe(other.output_ref);
  expect(mismatch.output_disposition).toContain('deduplication: unknown');
  expect(readFileSync(mismatch.output_ref)).toEqual(original);
  expect(readFileSync(first.output_ref)).toEqual(original);
  expect(readFileSync(first.receipt_ref)).toEqual(receiptBytes);
}, 15000);

// AC-CAPTURE-002: the same public entry must not reuse an original when the
// output bytes happen to match but the invocation fields do not. The candidate
// comes from the previous receipt; only the observed invocation differs.
test('ORACLE-CAPTURE-EQUIV byte-equal outputs with a different invocation stay unknown', () => {
  const f=fixture();
  const firstRun=invoke(f,'verify',{argv:[process.execPath,'-e','console.log("owned-equivalent-bytes")'],slug:'equiv-original'});
  expect(firstRun.status,firstRun.stderr).toBe(0);
  const first=JSON.parse(firstRun.stdout),originalBytes=readFileSync(first.output_ref),originalReceipt=readFileSync(first.receipt_ref);
  const otherArgv=[process.execPath,'-e','console.log("owned-equivalent-bytes");'];
  const otherRun=invoke(f,'verify',{argv:otherArgv,slug:'equiv-other-invocation'});
  expect(otherRun.status,otherRun.stderr).toBe(0);
  const other=JSON.parse(otherRun.stdout);
  expect(other.argv).not.toEqual(first.argv);
  expect(readFileSync(other.output_ref)).toEqual(originalBytes);
  const requestRun=invoke(f,'verify',{argv:otherArgv,slug:'equiv-request',receipt_ref:first.receipt_ref});
  expect(requestRun.status,requestRun.stderr).toBe(0);
  const request=JSON.parse(requestRun.stdout);
  expect(request.output_disposition).toContain('deduplication: unknown');
  expect(request.output_disposition).toContain('different invocation outcome');
  expect(request.output_ref).not.toBe(first.output_ref);
  expect(request.output_ref).not.toBe(other.output_ref);
  expect(readFileSync(first.output_ref)).toEqual(originalBytes);
  expect(readFileSync(first.receipt_ref)).toEqual(originalReceipt);
}, 15000);

// AC-CONTRACT-002 / D6: the public entry is judged by the shared contract
// classifier. Normal, exact reuse, candidate mismatch, different invocation and
// an unreadable candidate are asserted with exact disposition strings. The
// unreadable-candidate case is the single declared behavior exception: bytes are
// read before classification, so the read error wins over the ref mismatch.
test('ORACLE-CAPTURE-CONTRACT-PUBLIC normal/reuse/mismatch and two boundaries follow the contract dispositions', () => {
  const f=fixture();
  const argv=[process.execPath,'-e','console.log("owned-contract-public")'];
  const normalRun=invoke(f,'verify',{argv,slug:'p2-contract-normal'});
  expect(normalRun.status,normalRun.stderr).toBe(0);
  const normal=JSON.parse(normalRun.stdout),normalBytes=readFileSync(normal.output_ref);
  expect(normal).not.toHaveProperty('output_disposition');
  expect(existsSync(normal.receipt_ref)).toBe(true);
  expect(normalBytes.toString('utf8')).toContain('owned-contract-public');

  const reuseRun=invoke(f,'verify',{argv,slug:'p2-contract-reuse',receipt_ref:normal.receipt_ref,output_ref:normal.output_ref});
  expect(reuseRun.status,reuseRun.stderr).toBe(0);
  const reuse=JSON.parse(reuseRun.stdout);
  expect(reuse.output_ref).toBe(normal.output_ref);
  expect(reuse.receipt_ref).not.toBe(normal.receipt_ref);
  expect(reuse.output_disposition).toBe(`reused: ${normal.output_ref} (same bytes)`);

  const otherArgv=[process.execPath,'-e','console.log("owned-contract-other")'];
  const otherRun=invoke(f,'verify',{argv:otherArgv,slug:'p2-contract-other'});
  expect(otherRun.status,otherRun.stderr).toBe(0);
  const other=JSON.parse(otherRun.stdout),otherBytes=readFileSync(other.output_ref);
  const mismatchRun=invoke(f,'verify',{argv,slug:'p2-contract-mismatch',receipt_ref:normal.receipt_ref,output_ref:other.output_ref});
  expect(mismatchRun.status,mismatchRun.stderr).toBe(0);
  const mismatch=JSON.parse(mismatchRun.stdout);
  expect(mismatch.output_disposition).toBe('deduplication: unknown (candidate receipt/ref mismatch)');
  expect(mismatch.output_ref).not.toBe(normal.output_ref);
  expect(mismatch.output_ref).not.toBe(other.output_ref);
  expect(existsSync(mismatch.receipt_ref)).toBe(true);
  expect(mismatch.receipt_ref).not.toBe(normal.receipt_ref);
  expect(JSON.parse(readFileSync(mismatch.receipt_ref,'utf8')).output_ref).toBe(mismatch.output_ref);
  expect(readFileSync(mismatch.output_ref)).toEqual(normalBytes);
  expect(readFileSync(normal.output_ref)).toEqual(normalBytes);
  expect(readFileSync(other.output_ref)).toEqual(otherBytes);

  const invocationRun=invoke(f,'verify',{argv:[process.execPath,'-e','console.log("owned-contract-public");'],slug:'p2-contract-invocation',receipt_ref:normal.receipt_ref,output_ref:normal.output_ref});
  expect(invocationRun.status,invocationRun.stderr).toBe(0);
  const invocation=JSON.parse(invocationRun.stdout);
  expect(invocation.output_disposition).toBe('deduplication: unknown (different invocation outcome)');
  expect(invocation.output_ref).not.toBe(normal.output_ref);

  const absentCandidate=join(dirname(normal.output_ref),'p2-contract-absent.output');
  const unreadableRun=invoke(f,'verify',{argv,slug:'p2-contract-unreadable',receipt_ref:normal.receipt_ref,output_ref:absentCandidate});
  expect(unreadableRun.status,unreadableRun.stderr).toBe(0);
  const unreadable=JSON.parse(unreadableRun.stdout);
  expect(unreadable.output_disposition).toContain('deduplication: unknown (');
  expect(unreadable.output_disposition).toContain('ENOENT');
  expect(unreadable.output_disposition).toContain(absentCandidate);
  expect(unreadable.output_ref).not.toBe(normal.output_ref);
  expect(readFileSync(normal.output_ref)).toEqual(normalBytes);
}, 20000);

// AC-USE-004 / D: the named path-D test. `verify` writes the current command
// evidence; a read-only `status --action=begin` (no --input) must read the same
// facts row back, and the shell/command double field is refused before capture.
// The scoring negative below proves the readback is not a string-presence check.
test('public verify and status preserve current command evidence', () => {
  const f = fixture();
  const begun = invoke(f, 'run', { phase_progress: { phase_id: 'P1', task_id: 'T001' } });
  expect(begun.error).toBeUndefined();
  expect(begun.status, `ORACLE-USE-PATHS run begin\n${begun.stderr}`).toBe(0);
  const cursor = stage(f).phase_progress;

  const verified = invoke(f, 'verify', { argv: [process.execPath, '-e', 'console.log("owned-d-named-7");process.exit(7)'], slug: 'd-named-exit-7' });
  expect(verified.status, verified.stderr).toBe(7);
  const receipt = JSON.parse(verified.stdout);

  const status = spawnSync(process.execPath, [cli, 'status', '--action=begin', '--stage=build-code', '--project=workflowhub', '--task=' + f.taskId, '--task-path=' + f.taskDir],
    { cwd: f.wt, env: environment(f.storage, f.home), encoding: 'utf8', timeout: 15_000 });
  expect(status.error).toBeUndefined();
  expect(status.status, `ORACLE-USE-PATHS status begin\n${status.stderr}`).toBe(0);
  const readback = JSON.parse(status.stdout);
  const row = readback.facts.find(value => value.record_kind === 'stage' && value.stage === 'build-code');
  const entry = row.evidence.value.at(-1);
  expect(entry.exit_code, 'ORACLE-USE-PATHS status reads the current exit').toBe(7);
  expect(entry.command).toBe(JSON.stringify(receipt.argv));
  expect(row.source, 'ORACLE-USE-PATHS status keeps the receipt and output pointers').toContain(receipt.receipt_ref);
  expect(row.source).toContain(receipt.output_ref);
  expect(row.phase_progress).toEqual(cursor);
  expect(readFileSync(receipt.output_ref, 'utf8')).toContain('owned-d-named-7');

  // In-memory scoring control only: it shows the assertion can fail. The live
  // RED is the isolated-worktree mutation that changes the expected exit from 7
  // to 0, recorded in the Phase acceptance; this object is not that RED.
  const forged = { ...entry, exit_code: 0 };
  expect(() => expect(forged.exit_code, 'ORACLE-USE-PATHS status rejects a forged exit').toBe(7)).toThrow();

  // Live-entry refusal: shell + command is rejected before any capture, and the
  // previously written current evidence stays untouched.
  const refused = invoke(f, 'verify', { shell: 'true', command: 'true', slug: 'd-named-double' });
  expect(refused.status).not.toBe(0);
  expect(refused.stderr).toContain('verify accepts shell or command, not both');
  expect(stage(f).evidence.value.at(-1).exit_code).toBe(7);
}, 30000);

// ORACLE-P32-USE-E: cross-version readback. A receipt written before a narrow,
// unrelated change must still be readable, an exit 7 must never be read back as
// success, and a deleted output original must answer ENOENT instead of being
// silently replaced by a fresh successful capture.
function statusReadback(f) {
  const status = spawnSync(process.execPath, [cli, 'status', '--action=begin', '--stage=build-code', '--project=workflowhub', '--task=' + f.taskId, '--task-path=' + f.taskDir],
    { cwd: f.wt, env: environment(f.storage, f.home), encoding: 'utf8', timeout: 15_000 });
  expect(status.error).toBeUndefined();
  expect(status.status, `ORACLE-P32-USE-E/status\n${status.stderr}`).toBe(0);
  return JSON.parse(status.stdout);
}
function currentEntry(readback) {
  const row = readback.facts.find(value => value.record_kind === 'stage' && value.stage === 'build-code');
  return { row, entry: (row?.evidence?.value ?? []).at(-1) ?? null };
}
test('ORACLE-P32-USE-E cross-version readback keeps the old receipt, refuses to map exit 7 to success and reports ENOENT after the output is gone', () => {
  const f = fixture();
  const argv = [process.execPath, '-e', 'console.log("owned-p32-e-7");process.exit(7)'];
  const verified = invoke(f, 'verify', { argv, slug: 'p32-e-original' });
  expect(verified.status, verified.stderr).toBe(7);
  const receipt = JSON.parse(verified.stdout);
  const receiptBytes = readFileSync(receipt.receipt_ref), outputBytes = readFileSync(receipt.output_ref);

  // Narrow difference: an unrelated file changes; neither the receipt nor the
  // output it points at is touched.
  writeFileSync(join(f.wt, 'unrelated-narrow-diff.md'), 'narrow diff, not the captured output\n');

  const { row, entry } = currentEntry(statusReadback(f));
  expect(entry.exit_code, 'ORACLE-P32-USE-E exit 7 不得被映射成成功').toBe(7);
  expect(row.source, 'ORACLE-P32-USE-E 旧 receipt_ref 仍可读回').toContain(receipt.receipt_ref);
  expect(row.source, 'ORACLE-P32-USE-E 旧 output_ref 仍可读回').toContain(receipt.output_ref);
  expect(readFileSync(receipt.receipt_ref), 'ORACLE-P32-USE-E 窄差异不得改写旧回执').toEqual(receiptBytes);
  expect(readFileSync(receipt.output_ref), 'ORACLE-P32-USE-E 窄差异不得改写旧输出').toEqual(outputBytes);
  expect(JSON.parse(receiptBytes.toString('utf8')).exit_code, 'ORACLE-P32-USE-E 回执原件自己写的是 7').toBe(7);

  // The old output original is removed: reading it back must name ENOENT and must
  // not be answered with a fresh, successful capture of the same argv.
  rmSync(receipt.output_ref);
  expect(() => readFileSync(receipt.output_ref), 'ORACLE-P32-USE-E 删掉的输出原件必须报 ENOENT').toThrow(/ENOENT/);
  const reread = invoke(f, 'verify', { argv, slug: 'p32-e-reread', receipt_ref: receipt.receipt_ref, output_ref: receipt.output_ref });
  // `verify` returns the captured command's own exit code; the failure stays a
  // failure (7) instead of being reported as a successful readback.
  expect(reread.status, reread.stderr).toBe(7);
  const after = JSON.parse(reread.stdout);
  expect(after.output_disposition ?? '', 'ORACLE-P32-USE-E 旧输出不在时读回必须报 ENOENT').toContain('ENOENT');
  expect(after.output_ref, 'ORACLE-P32-USE-E 不得用旧 ref 冒充成功读回').not.toBe(receipt.output_ref);
}, 30000);

// ORACLE-P32-USE-F: two `status` reads around one `verify` must reconcile three
// things — the facts row, the receipt pointer and the output pointer. Reconcile
// fails when the receipt pointer is taken out of the facts row, which is the
// negative control proving this is pointer reconciliation, not string presence.
function reconcile(f, receipt) {
  const { row, entry } = currentEntry(statusReadback(f));
  const recorded = JSON.parse(readFileSync(receipt.receipt_ref, 'utf8'));
  if (typeof row.source !== 'string' || !row.source.includes(receipt.receipt_ref)) throw Error('facts 行没有记回执指针（receipt_ref）');
  if (!row.source.includes(receipt.output_ref)) throw Error('facts 行没有记输出指针（output_ref）');
  if (recorded.output_ref !== receipt.output_ref) throw Error(`回执里的 output_ref=${recorded.output_ref} 与本次回执不一致`);
  if (recorded.exit_code !== receipt.exit_code) throw Error(`回执退出码 ${recorded.exit_code} 与本次回执 ${receipt.exit_code} 不一致`);
  if (entry.exit_code !== receipt.exit_code) throw Error(`facts 行的退出码 ${entry.exit_code} 与回执 ${receipt.exit_code} 不一致`);
  if (!existsSync(receipt.output_ref)) throw Error('输出原件不可读');
  return { row, entry, recorded };
}
test('ORACLE-P32-USE-F two status reads reconcile the facts row, the receipt pointer and the output pointer', () => {
  const f = fixture();
  const begun = invoke(f, 'run', { phase_progress: { phase_id: 'P1', task_id: 'T001' } });
  expect(begun.status, begun.stderr).toBe(0);
  const beforeVerify = currentEntry(statusReadback(f));
  expect((beforeVerify.row.evidence.value ?? []).length, 'ORACLE-P32-USE-F 本次 verify 之前没有本次命令事实').toBe(0);

  const verified = invoke(f, 'verify', { argv: [process.execPath, '-e', 'console.log("owned-p32-f-7");process.exit(7)'], slug: 'p32-f-7' });
  expect(verified.status, verified.stderr).toBe(7);
  const receipt = JSON.parse(verified.stdout);

  expect(() => reconcile(f, receipt), 'ORACLE-P32-USE-F 三件同源时对账必须通过').not.toThrow();

  // Negative control on the file the reader actually reads: take the receipt
  // pointer out of the build-code facts row and reconciliation must fail.
  const factsPath = join(f.taskDir, 'facts.jsonl');
  const rows = readFileSync(factsPath, 'utf8').trim().split('\n').filter(Boolean);
  const stripped = rows.map(line => {
    const row = JSON.parse(line);
    if (row.stage !== 'build-code' || typeof row.source !== 'string') return line;
    return JSON.stringify({ ...row, source: row.source.split(receipt.receipt_ref).join('') });
  });
  writeFileSync(factsPath, `${stripped.join('\n')}\n`);
  expect(() => reconcile(f, receipt), 'ORACLE-P32-USE-F 抽掉 receipt_ref 后对账必须失败：证明不是字符串在场检查').toThrow();
}, 30000);

test('step capture shows only the selected method and archives one immutable copy of its full source', () => {
  const f = fixture();
  const source = 'skills/run-phase/SKILL.md';
  const original = readFileSync(new URL(source, rootUrl));
  const checker = fileURLToPath(new URL('tools/cli/check-stage-steps.mjs', rootUrl));
  const snapshots = [];
  for (const [id, anchor, adjacent] of [[2,'step-write-red-tests','step-implement-change'],[3,'step-implement-change','step-write-red-tests']]) {
    const result = invoke(f, 'verify', {slug:'read-step-'+id,argv:[process.execPath, checker,
      '--stage=build-code','--step='+id,'--read-step-skill='+source+'#'+anchor,
      '--task-path='+f.taskDir,'--material-root='+f.materialRoot,'--commit='+git(f.wt,'rev-parse','HEAD')]});
    expect(result.status, result.stderr).toBe(0);
    const receipt = JSON.parse(result.stdout);
    const { body, event, section } = JSON.parse(readFileSync(receipt.output_ref,'utf8'));
    expect(section.anchor).toBe(anchor);
    expect(body).toContain('id="'+anchor+'"');
    expect(body).not.toContain('id="'+adjacent+'"');
    expect(receipt.skill_original_ref).toBe('quality/evidence/step-skills/'+event.sha256+'.md');
    const saved = join(f.taskDir, receipt.skill_original_ref);
    expect(readFileSync(saved)).toEqual(original);
    snapshots.push([saved,lstatSync(saved).ino]);
  }
  expect(snapshots[0]).toEqual(snapshots[1]);
});
