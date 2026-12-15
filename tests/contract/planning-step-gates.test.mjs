// ORACLE-P24-STEP2-REPLY / ORACLE-P24-STEP3-ZERO-CALL /
// ORACLE-P24-BREAKDOWN-RECOMPUTE / ORACLE-P24-FIRST-WRITE.
//
// Phase card: specs/clean-architecture-planning-verify-20261212/phases/P24-planning-step-gates.md
// Every assertion below drives the production judgment or the real CLI on an
// isolated task root; nothing about the gates is mocked. Most fixtures use a small
// controlled requirement set (R01/R02); the 42-row case below additionally proves
// the same judgment at the real row count. What the gate decides is the shape and
// the three-way set comparison, not the row count.
//
// Coverage limits (same as the card): this file proves the gates turn red on the
// named bad examples and green on the same-version good examples. It does not
// prove that a reply came from the user, that a breakdown is well designed, or
// that a PRD skeleton is useful.
import { describe, it, expect, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { judgeResearchOpen, judgeStep2Replies } from '../../src/planning-gate/domain/planning-reply-rule.mjs';
import { judgePrdFirstWrite } from '../../src/planning-gate/domain/prd-first-write-rule.mjs';
import { judgePlanningSteps, planningGateConfig } from '../../runtime/stage/planning-evidence.mjs';
import { runResearch } from '../../skills/deep-research/scripts/research-run.mjs';
import { stageRuntimeMain } from '../../tools/cli/stage-runtime.mjs';

const ROOT = resolve('.');
const ENTRY = resolve('tools/cli/check-stage-steps.mjs');
const RECORD = resolve('tools/cli/record-planning-evidence.mjs');
const DISPATCH = resolve('skills/decision-maker/scripts/dispatch.mjs');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function makeCase({ createdAt = '2026-12-14T00:00:00+08:00', ids = ['R01', 'R02'] } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p24-')));
  roots.push(root);
  const task = join(root, 'Projects/controlled/tasks/plan-case');
  const materials = join(root, 'materials/specs/plan-case');
  const put = (base, rel, value) => {
    const file = join(base, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
  };
  put(task, 'task.json', {
    schema_version: '1.0.0', project_name: 'controlled', task_id: 'plan-case', created_at: createdAt,
    baseline_commit: 'HEAD', target_repo_root: root, activation_cohort: 'post',
  });
  put(task, 'facts.jsonl', '');
  put(task, 'quality/evidence/planning-choice.md', '受控夹具：用户选择规划。\n');
  put(task, 'quality/evidence/decision-log-refs/requirement-index.md',
    ['# 需求索引（受控夹具）', '', ...ids.map((id, index) => `${id}｜来源=controlled#${index + 1}｜确认=未确认`)].join('\n') + '\n');
  put(materials, 'decision-log.md', DECISION_LOG);
  execFileSync('git', ['init', '-q'], { cwd: join(root, 'materials') });
  execFileSync('git', ['config', 'user.name', 'P24 fixture'], { cwd: join(root, 'materials') });
  execFileSync('git', ['config', 'user.email', 'p24@example.invalid'], { cwd: join(root, 'materials') });
  execFileSync('git', ['add', '.'], { cwd: join(root, 'materials') });
  execFileSync('git', ['commit', '-qm', 'controlled materials'], { cwd: join(root, 'materials') });
  return { root, task, materials, put, ids };
}

// One valid step-2 batch: index ref, four-row display, per-requirement replies
// whose originals live under the talk batch directory and are hash-bound.
function writeStep2Batch(c, { batchId = 'batch-001', version = 'v1', answeredVersion = version, ids = c.ids, replies: overrideReplies = null } = {}) {
  const indexRef = 'quality/evidence/decision-log-refs/requirement-index.md';
  const indexBytes = readFileSync(join(c.task, indexRef));
  const display = {
    id: batchId, version, displayed_at: '2026-12-14T00:00:00+08:00', host: 'controlled-host',
    sha256: sha256(`display-${batchId}-${version}`), rows: [['来源', '原话', '意图', '判据']],
  };
  const replies = overrideReplies ?? ids.map((id, index) => {
    const replyRef = `quality/evidence/decision-log-refs/talk/reply-${batchId}-${id}.md`;
    const bytes = `受控夹具答复：${id} 已逐条确认（第 ${index + 1} 条）。\n`;
    c.put(c.task, replyRef, bytes);
    return {
      id, answer: `受控夹具答复 ${id}`, version: answeredVersion,
      display_sha256: display.sha256, reply_ref: replyRef, reply_sha256: sha256(bytes),
    };
  });
  const batch = {
    schema_version: 'step2-replies.v1', task_id: 'plan-case',
    source_index_ref: indexRef, source_index_sha256: sha256(indexBytes),
    source_set: [...ids], display, answered_version: answeredVersion, replies,
  };
  writeBatch(c, 'step2-replies', batch);
  return batch;
}

function writeBatch(c, slug, value) {
  const input = join(c.root, `${slug}-input.json`);
  writeFileSync(input, `${JSON.stringify(value, null, 2)}\n`);
  execFileSync(process.execPath, [RECORD, `--task-path=${c.task}`, `--slug=${slug}`, `--input=${input}`], { encoding: 'utf8' });
}

function latestRef(c, slug) {
  const dir = slug === 'breakdown-recompute' ? 'quality/evidence/breakdown' : 'quality/evidence/decision-log-refs/talk';
  const name = readdirSync(join(c.task, dir)).filter(entry => entry.endsWith(`-${slug}.json`)).sort().at(-1);
  return `${dir}/${name}`;
}

function runChecker(c, flags) {
  const result = spawnSync(process.execPath, [ENTRY, `--task-path=${c.task}`, `--material-root=${c.materials}`,
    `--repo-root=${ROOT}`, ...flags, '--json'], { encoding: 'utf8', cwd: ROOT });
  let report = null;
  try { report = JSON.parse(result.stdout); } catch { report = null; }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, report };
}

const DECISION_LOG = [
  '# Decision（受控夹具）', '', '## 任务身份', '| 任务类型 | 规划任务 |', '', '## 级别与路线',
  '- 用户选择：规划', '- 原 ref：quality/evidence/planning-choice.md', '', '## 方案调研与确认', '- 结论：认可当稿', '',
].join('\n');

const stepOf = (report, slug) => report?.stages?.[0]?.steps?.find(step => step.step_slug === slug) ?? null;

describe('ORACLE-P24-STEP2-REPLY 第 2 步缺一条逐条答复即红并点名 R 编号', () => {
  it('a group-level answer with no per-requirement replies is red and names the missing R id', () => {
    const c = makeCase();
    // 组级答复：有 display、有 answered_version，但 replies 为空。
    writeStep2Batch(c, { replies: [] });
    const result = runChecker(c, ['--stage=make-decision', '--step=2']);
    expect(result.status, '坏例必须退非零').not.toBe(0);
    expect(result.stdout).toContain('planning_step2_reply_missing');
    expect(result.stdout).toContain('R1');
    const step = stepOf(result.report, 'direction-outline');
    expect(step, '坏例必须投影出第 2 步').toBeTruthy();
    expect(step.judgment).not.toBe('已完成');
    expect(step.gap).toContain('规划步真门未过');
  });

  it('an old source index, a reused reply ref or a v2 answer on a v3 display is red', () => {
    const c = makeCase();
    const batch = writeStep2Batch(c);
    const oldIndex = { ...batch, source_index_sha256: sha256('another index bytes') };
    expect(judgeStep2Replies({ batch: oldIndex, indexRaw: readFileSync(join(c.task, batch.source_index_ref), 'utf8'),
      indexSha: sha256(readFileSync(join(c.task, batch.source_index_ref))), readReply: () => ({ readable: true, sha256: 'a'.repeat(64) }) }).gaps)
      .toContain('planning_step2_source_index_stale: source_index_sha256 与当前需求正本字节不相等；来源集合对的是旧版正本');
    const reused = { ...batch, replies: batch.replies.map(reply => ({ ...reply, reply_ref: batch.replies[0].reply_ref })) };
    expect(judgeStep2Replies({ batch: reused }).gaps.join('\n')).toContain('planning_step2_reply_ref_reused');
    const versionDrift = { ...batch, replied: undefined, replies: batch.replies.map(reply => ({ ...reply, version: 'v2' })), answered_version: 'v3' };
    expect(judgeStep2Replies({ batch: versionDrift }).gaps.join('\n')).toContain('planning_step2_version_mismatch');
    expect(judgeStep2Replies({ batch: { ...batch, replies: batch.replies.map(reply => ({ ...reply, answer: '未确认' })) } }).gaps.join('\n'))
      .toContain('planning_step2_reply_missing');
  });

  it('self-made reply refs outside the batch directory are red instead of counting as answers', () => {
    const c = makeCase();
    const batch = writeStep2Batch(c);
    const fabricated = {
      ...batch,
      replies: batch.replies.map((reply, index) => {
        const ref = `quality/evidence/decision-log-refs/talk/fabricated-${index + 1}.md`;
        c.put(c.task, ref, '自造的散件答复，不在批次命名里。\n');
        return { ...reply, reply_ref: ref, reply_sha256: sha256(readFileSync(join(c.task, ref))) };
      }),
    };
    expect(judgeStep2Replies({ batch: fabricated }).gaps.join('\n')).toContain('planning_step2_reply_ref_invalid');
  });

  it('the same question answered with all 42-style rows and the same version is green', () => {
    const c = makeCase();
    const batch = writeStep2Batch(c);
    const verdict = judgeStep2Replies({
      batch,
      indexRaw: readFileSync(join(c.task, batch.source_index_ref), 'utf8'),
      indexSha: sha256(readFileSync(join(c.task, batch.source_index_ref))),
      readReply: ref => {
        const bytes = readFileSync(join(c.task, ref));
        return { readable: true, sha256: sha256(bytes) };
      },
    });
    expect(verdict.gaps).toEqual([]);
    expect(verdict.ok).toBe(true);
    // 真实 CLI 的规划门在这个好例上不产生 planning_step2 缺口。
    const result = runChecker(c, ['--stage=make-decision', '--step=2']);
    const step = stepOf(result.report, 'direction-outline');
    expect(step, '好例也必须读出第 2 步（否则 CLI 接线坏掉也会绿）').toBeTruthy();
    expect(step.planning_gate, JSON.stringify(step)).toBeUndefined();
    expect(step.gap ?? '').not.toContain('planning_step2');
  });

  it('42 requirement rows with 42 per-row replies and one version pass', () => {
    const ids = Array.from({ length: 42 }, (_, index) => `R${String(index + 1).padStart(2, '0')}`);
    const c = makeCase({ ids });
    const batch = writeStep2Batch(c, { ids });
    const verdict = judgeStep2Replies({
      batch,
      indexRaw: readFileSync(join(c.task, batch.source_index_ref), 'utf8'),
      indexSha: sha256(readFileSync(join(c.task, batch.source_index_ref))),
      readReply: ref => ({ readable: true, sha256: sha256(readFileSync(join(c.task, ref))) }),
    });
    expect(verdict.gaps).toEqual([]);
    expect(verdict.source_set).toHaveLength(42);
    expect(verdict.answered_version).toBe('v1');
  });

  it('a pre-activation task batch is grandfathered, steps 3–5 are not', () => {
    const config = planningGateConfig({ repoRoot: ROOT });
    expect(config.ok).toBe(true);
    const c = makeCase({ createdAt: '2026-12-12T00:00:00+08:00' });
    const judged = judgePlanningSteps({ taskPath: c.task, materialRoot: c.materials, repoRoot: ROOT, step: 2 });
    expect(judged.legacy).toBe(true);
    expect(judged.bySlug.get('direction-outline') ?? []).toEqual([]);
    const later = judgePlanningSteps({ taskPath: c.task, materialRoot: c.materials, repoRoot: ROOT, step: 4 });
    expect((later.bySlug.get('outline-revision') ?? []).join('\n')).toContain('planning_step2_batch_missing');
  });
});

describe('ORACLE-P24-STEP3-ZERO-CALL 第 3 步拒绝时外部调用为零', () => {
  const callbacks = () => {
    const calls = { search: 0, fetch: 0 };
    return {
      calls,
      search: async () => { calls.search += 1; throw Error('错版时 search 不得被调用'); },
      fetch: async () => { calls.fetch += 1; throw Error('错版时 fetch 不得被调用'); },
    };
  };
  const queries = [{ query: 'controlled query', language: 'en' }];

  it('a v2 answer against a v1 batch returns blocked with zero external calls and a receipt', async () => {
    const c = makeCase();
    const batch = writeStep2Batch(c, { batchId: 'batch-001', version: 'v1' });
    const probes = callbacks();
    const recordDir = join(c.task, 'quality/evidence/research');
    mkdirSync(recordDir, { recursive: true });
    const gate = judgeResearchOpen({ batch, currentVersion: 'v2' });
    expect(gate.ok).toBe(false);
    const result = await runResearch({
      question: 'controlled question', decisionAxis: 'controlled axis', queries,
      search: probes.search, fetch: probes.fetch, recordDir, taskId: 'plan-case', stage: 'make-decision',
      planning: true, openGate: gate,
    });
    expect(result.state).toBe('blocked');
    expect(result.external_calls).toBe(0);
    expect(probes.calls).toEqual({ search: 0, fetch: 0 });
    expect(result.value.state).toBe('blocked');
    expect(result.value.external_calls).toBe(0);
    expect(result.value.input_gate).toBeTruthy();
    expect(result.value.input_gate.answered_version).toBe('v1');
  });

  it('a planning call without the open gate is blocked instead of silently running', async () => {
    const c = makeCase();
    writeStep2Batch(c);
    const probes = callbacks();
    const result = await runResearch({
      question: 'controlled question', decisionAxis: 'controlled axis', queries,
      search: probes.search, fetch: probes.fetch, recordDir: join(c.task, 'quality/evidence/research'),
      taskId: 'plan-case', stage: 'make-decision', planning: true,
    });
    expect(result.state).toBe('blocked');
    expect(probes.calls).toEqual({ search: 0, fetch: 0 });
  });

  it('the same version runs the real callbacks once each and records an integer external_calls', async () => {
    const c = makeCase();
    const batch = writeStep2Batch(c);
    const recordDir = join(c.task, 'quality/evidence/research');
    mkdirSync(recordDir, { recursive: true });
    const calls = { search: 0, fetch: 0 };
    const result = await runResearch({
      question: 'controlled question', decisionAxis: 'controlled axis', queries,
      search: async () => {
        calls.search += 1;
        return { tool: 'probe-search', results: [1, 2, 3].map(n => ({ url: `https://example.org/${n}`, source_tier: n === 1 ? 'primary' : 'secondary' })) };
      },
      fetch: async url => { calls.fetch += 1; return { tool: 'probe-fetch', url, text: `原文 ${url}`, locator: 'section 1' }; },
      recordDir, taskId: 'plan-case', stage: 'make-decision',
      planning: true, openGate: judgeResearchOpen({ batch, currentVersion: 'v1' }),
    });
    expect(result.value.status).toBe('completed');
    expect(calls).toEqual({ search: 1, fetch: 3 });
    expect(Number.isInteger(result.value.external_calls)).toBe(true);
    expect(result.value.external_calls).toBe(4);
    expect(result.value.input_gate.answered_version).toBe('v1');
  });

  it('the internal brief dispatch refuses a wrong-version pack before creating its output directory', () => {
    const c = makeCase();
    writeStep2Batch(c, { version: 'v3' });
    const context = join(c.root, 'context.json');
    writeFileSync(context, `${JSON.stringify({
      name: 'controlled package', goal: 'controlled goal', requirements: [{ source: 'specs/plan-case/decision-log.md#级别与路线', intent: 'controlled intent' }],
      evidence: ['controlled evidence'], boundaries: ['controlled boundary'], acceptance: ['controlled acceptance'],
      open_questions: ['controlled question'], output_path: join(c.root, 'out'), upstream_evidence: 'quality/evidence/planning-choice.md',
      input_gate: { answered_version: 'v2' },
    }, null, 2)}\n`);
    const out = join(c.root, 'dispatch-out');
    const result = spawnSync(process.execPath, [DISPATCH, context, '--out', out], {
      encoding: 'utf8', cwd: c.root, env: { ...process.env, WORKFLOWHUB_TASK_ROOT: c.task, WORKFLOWHUB_REPO_ROOT: ROOT },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_OPEN_GATE_BLOCKED');
    expect(existsSync(out)).toBe(false);
  });

  it('a planning pack that declares planning but omits input_gate is refused, not skipped', () => {
    const c = makeCase();
    writeStep2Batch(c);
    const context = join(c.root, 'context-no-gate.json');
    writeFileSync(context, `${JSON.stringify({
      name: 'controlled package', goal: 'controlled goal', requirements: [{ source: 'specs/plan-case/decision-log.md#级别与路线', intent: 'controlled intent' }],
      evidence: ['controlled evidence'], boundaries: ['controlled boundary'], acceptance: ['controlled acceptance'],
      open_questions: ['controlled question'], output_path: join(c.root, 'out'), upstream_evidence: 'quality/evidence/planning-choice.md',
      planning: true,
    }, null, 2)}\n`);
    const out = join(c.root, 'dispatch-out-missing-gate');
    const result = spawnSync(process.execPath, [DISPATCH, context, '--out', out], {
      encoding: 'utf8', cwd: c.root, env: { ...process.env, WORKFLOWHUB_TASK_ROOT: c.task, WORKFLOWHUB_REPO_ROOT: ROOT },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_OPEN_GATE_MISSING');
    expect(existsSync(out)).toBe(false);
  });

  it('a completed same-version retry clears an earlier blocked receipt', () => {
    const c = makeCase();
    writeStep2Batch(c);
    c.put(c.task, 'quality/evidence/research/2026-12-13-001-research-run.json', {
      schema_version: 'research-report.v1', task_id: 'plan-case', status: 'unavailable', state: 'blocked',
      external_calls: 0, input_gate: { answered_version: 'v1' }, reason: 'wrong version at the time', pending_questions: ['q'],
    });
    // 拒绝原件保留为历史；它不是最新一次尝试。
    c.put(c.task, 'quality/evidence/research/2026-12-14-001-research-run.json', {
      schema_version: 'research-report.v1', task_id: 'plan-case', status: 'completed', state: 'completed',
      external_calls: 4, input_gate: { answered_version: 'v1' },
    });
    const step3 = judgePlanningSteps({ taskPath: c.task, materialRoot: c.materials, repoRoot: ROOT, step: 3 });
    expect((step3.bySlug.get('research') ?? []).join('\n'), '最新一次是 completed 同版，旧 blocked 只是历史').not.toContain('planning_step3_open_gate');
    const step4 = judgePlanningSteps({ taskPath: c.task, materialRoot: c.materials, repoRoot: ROOT, step: 4 });
    expect((step4.bySlug.get('outline-revision') ?? []).join('\n')).not.toContain('blocked 回执');
  });
});

describe('ORACLE-P24-BREAKDOWN-RECOMPUTE 第 4 步拆包复算', () => {
  const TASK_HEADER = [
    '| 任务 | 一句目的 | 包 | 需求 | 写集 | 验收一句 | 依赖 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];
  const TASK_ROWS = [
    '| T01 | 第一件事 | P1 | R01 | `a/` | a 能独立验收 | 无 |',
    '| T02 | 第二件事 | P1 | R02 | `b/` | b 能独立验收 | T01 |',
  ];
  const TASK_TABLE = [...TASK_HEADER, ...TASK_ROWS];
  const AC_TABLE = [
    '| R | 需求一句 | 包 | 任务 | AC |',
    '| --- | --- | --- | --- | --- |',
    '| R01 | 第一需求 | P1 | T01 | AC-01 |',
    '| R02 | 第二需求 | P1 | T02 | AC-02 |',
  ];
  const goodReceipt = {
    schema_version: 'breakdown-recompute.v1', task_id: 'plan-case', reader_id: 'independent-reader',
    source_sha256: null,
    mapping: {
      R01: { packages: ['P1'], tasks: ['T01'], acs: ['AC-01'] },
      R02: { packages: ['P1'], tasks: ['T02'], acs: ['AC-02'] },
    },
    dependencies: { T01: [], T02: ['T01'] },
    one_person: { T01: { judgment: 'one' }, T02: { judgment: 'two', reason: '需要两人分工', reviewer: 'second-reader' } },
  };
  function breakdownCase({ tasks = TASK_TABLE, acs = AC_TABLE, receipt = goodReceipt, staleSha = null } = {}) {
    const c = makeCase();
    writeStep2Batch(c);
    // 第 4 步门要求第 3 步留下 completed 且同版的回执（卡：blocked 停在第 3 步）。
    c.put(c.task, 'quality/evidence/research/2026-12-13-001-research-run.json', {
      schema_version: 'research-report.v1', task_id: 'plan-case', status: 'completed', state: 'completed',
      external_calls: 4, input_gate: { answered_version: 'v1' }, question: 'controlled', decision_axis: 'controlled',
    });
    const markdown = ['# 受控拆包件', '', '## 任务表', ...tasks, '', '## 需求到验收', ...acs, ''].join('\n');
    c.put(c.task, 'quality/evidence/breakdown/controlled-breakdown.md', markdown);
    const bytes = readFileSync(join(c.task, 'quality/evidence/breakdown/controlled-breakdown.md'));
    const value = { ...receipt, source_sha256: staleSha ?? sha256(bytes) };
    writeBatch(c, 'breakdown-recompute', value);
    return c;
  }
  const gapsFor = c => (judgePlanningSteps({ taskPath: c.task, materialRoot: c.materials, repoRoot: ROOT, step: 4 }).bySlug.get('outline-revision') ?? []).join('\n');
  const cliGapsFor = c => {
    const result = runChecker(c, ['--stage=make-decision', '--step=4']);
    const step = stepOf(result.report, 'outline-revision');
    expect(step, '第 4 步必须被真实 CLI 投影出来').toBeTruthy();
    return { exit: result.status, gap: step.gap ?? '' };
  };

  it('a dependency on a later task is red and names the reversed task', () => {
    const c = breakdownCase({ tasks: [...TASK_HEADER, '| T01 | 第一件事 | P1 | R01 | `a/` | a 能独立验收 | T02 |', TASK_ROWS[1]] });
    expect(gapsFor(c)).toContain('planning_breakdown_dependency_reversed: T1 依赖 T2');
    const cli = cliGapsFor(c);
    expect(cli.exit, '走真实 CLI 时坏例也必须退非零').not.toBe(0);
    expect(cli.gap).toContain('planning_breakdown_dependency_reversed');
  });

  it('one AC landing on two tasks is red and names the AC', () => {
    const c = breakdownCase({ acs: [...AC_TABLE, '| R02 | 第二需求 | P1 | T02 | AC-01 |'] });
    expect(gapsFor(c)).toContain('planning_breakdown_ac_double: AC-01');
    const cli = cliGapsFor(c);
    expect(cli.exit).not.toBe(0);
    expect(cli.gap).toContain('planning_breakdown_ac_double: AC-01');
  });

  it('a missing or duplicated requirement in the task table is red and names the R id', () => {
    const missing = breakdownCase({ tasks: [...TASK_HEADER, TASK_ROWS[0]] });
    expect(gapsFor(missing)).toContain('planning_breakdown_source_missing: 第 2 步同版来源有、任务表缺 R2');
    const duplicated = breakdownCase({ tasks: [...TASK_HEADER, TASK_ROWS[0], '| T02 | 第二件事 | P1 | R01 | `b/` | b 能独立验收 | T01 |'] });
    expect(gapsFor(duplicated)).toContain('planning_breakdown_source_duplicate: R1');
  });

  it('a two-person task without a reason or reviewer is red and names the task', () => {
    const receipt = { ...goodReceipt, one_person: { T01: { judgment: 'one' }, T02: { judgment: 'two' } } };
    expect(gapsFor(breakdownCase({ receipt }))).toContain('planning_breakdown_two_person_no_reason: T2');
    const absent = { ...goodReceipt, one_person: { T01: { judgment: 'one' } } };
    expect(gapsFor(breakdownCase({ receipt: absent }))).toContain('planning_breakdown_one_person_missing: T2');
  });

  it('a recompute receipt whose mapping disagrees with the checker is red', () => {
    const receipt = { ...goodReceipt, mapping: { R01: { packages: ['P1'], tasks: ['T02'], acs: ['AC-01'] } } };
    expect(gapsFor(breakdownCase({ receipt }))).toContain('planning_breakdown_recompute_mismatch');
  });

  it('a recompute receipt written by the checker itself, or against older bytes, is red', () => {
    const self = { ...goodReceipt, reader_id: 'checker-executor' };
    const c1 = breakdownCase({ receipt: self });
    const saved = process.env.WORKFLOWHUB_EXECUTOR_ID;
    process.env.WORKFLOWHUB_EXECUTOR_ID = 'checker-executor';
    try { expect(gapsFor(c1)).toContain('planning_breakdown_recompute_self'); }
    finally { if (saved === undefined) delete process.env.WORKFLOWHUB_EXECUTOR_ID; else process.env.WORKFLOWHUB_EXECUTOR_ID = saved; }
    expect(gapsFor(breakdownCase({ receipt: goodReceipt, staleSha: sha256('another breakdown') }))).toContain('planning_breakdown_recompute_stale');
  });

  it('the good tables and the matching independent recompute pass', () => {
    const c = breakdownCase();
    expect(gapsFor(c)).toBe('');
    const result = runChecker(c, ['--stage=make-decision', '--step=4']);
    const step = stepOf(result.report, 'outline-revision');
    expect(step, '好例必须投影出第 4 步').toBeTruthy();
    expect(step.gap ?? '').not.toContain('planning_breakdown_');
  });
});

describe('ORACLE-P24-FIRST-WRITE 确认前两个保存入口都写不出，确认后能首写', () => {
  // P26 (R20) widened the save judgment from "a first write" to "the unique save
  // judgment": the same four pieces now include the step-4 current breakdown and a
  // minimal-chain receipt under the task root. These two fixtures are what that
  // widening needs — the assertions below are unchanged, only the fixture supplies
  // the real inputs the save judgment reads.
  const BREAKDOWN_DECISION_SECTIONS = [
    '', '## 3. 包目录', '',
    '| 包 | 名字 |', '| --- | --- |', '| 包 1 | 包 1 的名字 |', '',
    '#### 需求意图表', '',
    '##### 需求 1：需求 1 的名字',
    '- **根本问题**：真实问题', '- **什么才算真被解决**：真实判据',
    '- **理解错的样子**：真实误解', '- **预期方案**：真实方向', '',
  ].join('\n');
  const BREAKDOWN_CURRENT_DRAFT = [
    '## 意图翻译', '',
    '### 需求 1：需求 1 的名字',
    '- **根本问题**：真实问题', '- **什么才算真被解决**：真实判据',
    '- **理解错的样子**：真实误解', '- **预期方案**：真实方向', '',
    '## 覆盖', '', '### 覆盖表', '| 需求 | 覆盖 |', '| --- | --- |', '| 1 | 包 1 |', '',
    '### 方向一', '- 差集 = ∅', '', '### 方向二', '- 差集 = ∅', '',
    '## 每包人话卡', '',
    '### 包 1：包 1 的名字',
    '① 根本问题：同行正文可读。', '② 为什么这样解：真实理由与代价。',
    '③ 包含需求：需求原文一句。', '④ 合并理由：共享同一个问题。', '',
  ].join('\n');
  const MINIMAL_CHAIN_REF = 'quality/tests/2026-12-14-001-minimal-chain.json';

  function runtimeCase() {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p24-first-write-')));
    roots.push(root);
    const repo = join(root, 'repo'), bare = join(root, 'origin.git');
    const id = 'plan-first-write';
    const worktree = join(root, `repo-${id}`);
    const taskDir = join(root, 'storage/Projects/workflowhub/tasks', id);
    const branch = `task/workflowhub/${id}`;
    const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    mkdirSync(repo); mkdirSync(bare); mkdirSync(taskDir, { recursive: true });
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, 'config', 'user.name', 'P24 fixture');
    git(repo, 'config', 'user.email', 'p24@example.invalid');
    writeFileSync(join(repo, 'README.md'), 'base\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-qm', 'base');
    git(bare, 'init', '--bare', '-q');
    git(repo, 'remote', 'add', 'origin', bare);
    git(repo, 'push', '-q', 'origin', 'main');
    git(repo, 'worktree', 'add', '-q', '-b', branch, worktree, 'main');
    const specs = join(worktree, 'specs', id);
    mkdirSync(specs, { recursive: true });
    writeFileSync(join(specs, 'decision-log.md'), `${DECISION_LOG}${BREAKDOWN_DECISION_SECTIONS}`
      .replace('## 方案调研与确认', '## 方案调研与确认\n- material_refs：quality/evidence/decision-log-refs/talk/ 与 quality/evidence/breakdown/\n#keep'));
    writeFileSync(join(specs, 'spec.md'), '# 受控 spec\n');
    git(worktree, 'add', '.');
    git(worktree, 'commit', '-qm', 'materials');
    writeFileSync(join(taskDir, 'task.json'), `${JSON.stringify({
      schema_version: '1.0.0', project_name: 'workflowhub', task_id: id, created_at: '2026-12-14T00:00:00+08:00',
      target_repo_root: repo, record_model: 'vnext-single-write', activation_cohort: 'post',
    })}\n`);
    writeFileSync(join(taskDir, 'facts.jsonl'), [
      { record_kind: 'stage', task_id: id, stage: 'make-decision', source: 'controlled' },
      { record_kind: 'stage', task_id: id, stage: 'build-prd', source: 'controlled' },
    ].map(row => JSON.stringify(row)).join('\n') + '\n');
    const put = (rel, value) => {
      const file = join(taskDir, rel);
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
    };
    put('quality/evidence/planning-choice.md', '受控夹具：用户选择规划。\n');
    put('quality/evidence/decision-log-refs/requirement-index.md', '# 受控索引\n\nR01｜来源=controlled#1\nR02｜来源=controlled#2\n');
    put('quality/evidence/breakdown/2026-12-14-001-intent-coverage-cards.md', BREAKDOWN_CURRENT_DRAFT);
    put(MINIMAL_CHAIN_REF, { argv: ['node', '--version'], cwd: worktree, exit_code: 0, signal: null });
    return { root, repo, worktree, taskDir, task: taskDir, specs, id, put, git, branch };
  }

  async function runConfirm(c, refs) {
    const saved = process.env.WORKFLOWHUB_TASK_DIR;
    process.env.WORKFLOWHUB_TASK_DIR = join(c.root, 'storage');
    try {
      const inputPath = join(c.root, 'confirm.json');
      writeFileSync(inputPath, `${JSON.stringify({ stage: 'make-decision', decision: 'approve-outline', reply: '确认 display-001 版 v1 方向骨架', materialRefs: refs })}\n`);
      return await stageRuntimeMain(['confirm', '--project=workflowhub', `--task=${c.id}`, `--task-path=${c.taskDir}`, '--stage=make-decision', `--input=${inputPath}`], { cwd: c.worktree });
    } finally {
      if (saved === undefined) delete process.env.WORKFLOWHUB_TASK_DIR; else process.env.WORKFLOWHUB_TASK_DIR = saved;
    }
  }

  async function runtime(c, stage, input) {
    const saved = process.env.WORKFLOWHUB_TASK_DIR;
    process.env.WORKFLOWHUB_TASK_DIR = join(c.root, 'storage');
    try {
      const path = join(c.root, `${stage}-input.json`);
      writeFileSync(path, `${JSON.stringify(input, null, 2)}\n`);
      const file = join(c.root, 'artifact-bytes.md');
      if (input.bytes !== undefined) writeFileSync(file, input.bytes);
      return await stageRuntimeMain(['artifact', '--project=workflowhub', `--task=${c.id}`, `--task-path=${c.taskDir}`,
        `--stage=${stage}`, '--name=prd.md', `--input=${file}`], { cwd: c.worktree });
    } finally {
      if (saved === undefined) delete process.env.WORKFLOWHUB_TASK_DIR; else process.env.WORKFLOWHUB_TASK_DIR = saved;
    }
  }

  function mapPayload(c) {
    const rows = [{ task: 'T01', purpose: '第一件事', file: 'tasks/T01-first.md' }];
    // The expected canonical bytes are spelled out here, not produced by the
    // production helper: a same-source comparison would prove nothing.
    const canonical = ['任务｜一句话目的｜task 文件', 'T01｜第一件事｜tasks/T01-first.md', ''].join('\n');
    const mapSha = sha256(Buffer.from(canonical, 'utf8'));
    const display = {
      id: 'display-001', version: 'v1', displayed_at: '2026-12-13T12:00:00+08:00', host: 'controlled-host',
      map_sha256: mapSha, rows: [['任务', '一句话目的', 'task 文件']],
    };
    // The map binds to the same reply version the confirmation cites.
    const answeredVersion = 'v1';
    return { rows, canonical, mapSha, display, answeredVersion };
  }

  const prdBytes = rows => [
    '# 受控 PRD 骨架', '', '## 任务地图', '', '| 任务 | 一句话目的 | task 文件 |', '| --- | --- | --- |',
    ...rows.map(row => `| ${row.task} | ${row.purpose} | ${row.file} |`), '',
  ].join('\n');

  it('before any confirmation the current save entry is refused and the target bytes stay absent', async () => {
    const c = runtimeCase();
    const { rows } = mapPayload(c);
    // 没有证据区地图、没有确认原件：两个入口都必须被唯一保存判定拒绝（P26 起不是旧首写门的 PLANNING-FIRST-WRITE-DENIED）。
    // 另放一份空 prd.md 再试一次：拒绝后字节必须原样（不是「文件不存在」这一种证明）。
    await expect(runtime(c, 'make-decision', { bytes: prdBytes(rows) })).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_MISSING/);
    expect(existsSync(join(c.specs, 'prd.md'))).toBe(false);
    await expect(runtime(c, 'build-prd', { bytes: prdBytes(rows) })).rejects.toThrow(/a current workflow --stage is required/);
    expect(existsSync(join(c.specs, 'prd.md'))).toBe(false);
    // 已存在一份空 prd.md 时，覆盖前先被既有自核门挡住（P3 的 SELFCHECK_MISSING），
    // 仍然必须「拒绝且字节原样」：这里断言的是字节不变量，不抢自核门的判词。
    writeFileSync(join(c.specs, 'prd.md'), '');
    const emptySha = sha256(readFileSync(join(c.specs, 'prd.md')));
    await expect(runtime(c, 'make-decision', { bytes: prdBytes(rows) })).rejects.toThrow();
    expect(sha256(readFileSync(join(c.specs, 'prd.md')))).toBe(emptySha);
  });

  it('after a same-version confirmation the current make-decision entry writes its first prd.md', async () => {
    const stage = 'make-decision';
    const c = runtimeCase();
    const { rows, mapSha, display } = mapPayload(c);
    const { answeredVersion } = mapPayload(c);
    writeBatch(c, 'prd-map', { schema_version: 'prd-map.v1', task_id: c.id, version: 'v1', rows, map_sha256: mapSha, sha256: mapSha, display, answered_version: answeredVersion });
    // 首写门现在读第 2 步批次与复算回执的内容：空 replies／空 mapping 的批次不能解锁首写。
    writeBatch(c, 'step2-replies', {
      schema_version: 'step2-replies.v1', answered_version: answeredVersion,
      display: { id: 'batch-001', version: answeredVersion, sha256: display.map_sha256, displayed_at: display.displayed_at, host: display.host, rows: [['来源', '原话', '意图', '判据']] },
      source_set: ['R01', 'R02'], source_index_ref: 'quality/evidence/decision-log-refs/requirement-index.md',
      source_index_sha256: sha256(readFileSync(join(c.taskDir, 'quality/evidence/decision-log-refs/requirement-index.md'))),
      replies: ['R01', 'R02'].map(id => {
        const bytes = `answer ${id}\n`;
        c.put(`quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`, bytes);
        return { id, answer: `answer ${id}`, version: answeredVersion,
          display_sha256: display.map_sha256, reply_ref: `quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`, reply_sha256: sha256(Buffer.from(bytes, 'utf8')) };
      }),
    });
    writeBatch(c, 'breakdown-recompute', { schema_version: 'breakdown-recompute.v1', reader_id: 'independent-reader', source_sha256: 'a'.repeat(64),
      mapping: { R1: { packages: ['P1'], tasks: ['T1'], acs: ['AC-01'] } }, dependencies: { T1: [] }, one_person: { T1: { judgment: 'one' } } });
    c.put('quality/evidence/decision-log-refs/talk/display-001.json', display);
    const refs = [latestRef(c, 'prd-map'), 'quality/evidence/decision-log-refs/talk/display-001.json',
      latestRef(c, 'step2-replies'), latestRef(c, 'breakdown-recompute'), MINIMAL_CHAIN_REF];
    // 先证明这一入口对「未确认」真的拒绝，再放同一入口的确认后首写。
    expect(existsSync(join(c.specs, 'prd.md'))).toBe(false);
    await expect(runtime(c, stage, { bytes: prdBytes(rows) })).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_MISSING/);
    expect(existsSync(join(c.specs, 'prd.md'))).toBe(false);
    await runConfirm(c, refs);
    const written = await runtime(c, stage, { bytes: prdBytes(rows) });
    expect(written.artifact_ref).toBeTruthy();
    const target = readFileSync(join(c.specs, 'prd.md'), 'utf8');
    for (const row of rows) expect(target).toContain(`| ${row.task} | ${row.purpose} | ${row.file} |`);
  });

  it('the checker step-5 projection reads the same evidence after the first write', async () => {
    const c = runtimeCase();
    const { rows, mapSha, display } = mapPayload(c);
    const { answeredVersion } = mapPayload(c);
    writeBatch(c, 'prd-map', { schema_version: 'prd-map.v1', task_id: c.id, version: 'v1', rows, map_sha256: mapSha, sha256: mapSha, display, answered_version: answeredVersion });
    writeBatch(c, 'step2-replies', {
      schema_version: 'step2-replies.v1', answered_version: answeredVersion,
      display: { id: 'batch-001', version: answeredVersion, sha256: display.map_sha256, displayed_at: display.displayed_at, host: display.host, rows: [['来源', '原话', '意图', '判据']] },
      source_set: ['R01', 'R02'], source_index_ref: 'quality/evidence/decision-log-refs/requirement-index.md',
      source_index_sha256: sha256(readFileSync(join(c.taskDir, 'quality/evidence/decision-log-refs/requirement-index.md'))),
      replies: ['R01', 'R02'].map(id => {
        const bytes = `answer ${id}\n`;
        c.put(`quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`, bytes);
        return { id, answer: `answer ${id}`, version: answeredVersion,
          display_sha256: display.map_sha256, reply_ref: `quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`, reply_sha256: sha256(Buffer.from(bytes, 'utf8')) };
      }),
    });
    writeBatch(c, 'breakdown-recompute', { schema_version: 'breakdown-recompute.v1', reader_id: 'independent-reader', source_sha256: 'a'.repeat(64),
      mapping: { R1: { packages: ['P1'], tasks: ['T1'], acs: ['AC-01'] } }, dependencies: { T1: [] }, one_person: { T1: { judgment: 'one' } } });
    c.put('quality/evidence/decision-log-refs/talk/display-001.json', display);
    const refs = [latestRef(c, 'prd-map'), 'quality/evidence/decision-log-refs/talk/display-001.json',
      latestRef(c, 'step2-replies'), latestRef(c, 'breakdown-recompute'), MINIMAL_CHAIN_REF];
    // 确认前：检查器第 5 步必须点名缺地图或未首写（不允许「静默不算」）。
    const before = judgePlanningSteps({ taskPath: c.task, materialRoot: c.specs, repoRoot: ROOT, step: 5 });
    expect((before.bySlug.get('approve-outline') ?? []).join('\n')).toContain('planning_step5_prd_map');
    await runConfirm(c, refs);
    const written = await runtime(c, 'make-decision', { bytes: prdBytes(rows) });
    expect(written.artifact_ref).toBeTruthy();
    // 确认并首写后：检查器第 5 步不再有 planning_step5 缺口。这条证明 materialRoot
    // 被真的传进声明读回（而不是永远从任务根读 decision-log 恒红）。
    const after = judgePlanningSteps({ taskPath: c.task, materialRoot: c.specs, repoRoot: ROOT, step: 5 });
    expect((after.bySlug.get('approve-outline') ?? []).join('\n')).not.toContain('planning_step5_prd_map');
  });

  it('a first write is refused when the cited reply batch has no readable reply originals', async () => {
    const c = runtimeCase();
    const { rows, mapSha, display } = mapPayload(c);
    const { answeredVersion } = mapPayload(c);
    writeBatch(c, 'prd-map', { schema_version: 'prd-map.v1', task_id: c.id, version: 'v1', rows, map_sha256: mapSha, sha256: mapSha, display, answered_version: answeredVersion });
    // 只有 {id,answer,version}、没有 reply_ref/sha 的「答复」不是同版真答原件。
    writeBatch(c, 'step2-replies', {
      schema_version: 'step2-replies.v1', answered_version: answeredVersion,
      display: { id: 'batch-001', version: answeredVersion, sha256: display.map_sha256, displayed_at: display.displayed_at, host: display.host, rows: [['来源', '原话', '意图', '判据']] },
      source_set: ['R01', 'R02'], source_index_ref: 'quality/evidence/decision-log-refs/requirement-index.md',
      source_index_sha256: sha256(readFileSync(join(c.taskDir, 'quality/evidence/decision-log-refs/requirement-index.md'))),
      replies: ['R01', 'R02'].map(id => ({ id, answer: `answer ${id}`, version: answeredVersion })),
    });
    writeBatch(c, 'breakdown-recompute', { schema_version: 'breakdown-recompute.v1', reader_id: 'independent-reader', source_sha256: 'a'.repeat(64),
      mapping: { R1: { packages: ['P1'], tasks: ['T1'], acs: ['AC-01'] } }, dependencies: { T1: [] }, one_person: { T1: { judgment: 'one' } } });
    c.put('quality/evidence/decision-log-refs/talk/display-001.json', display);
    const refs = [latestRef(c, 'prd-map'), 'quality/evidence/decision-log-refs/talk/display-001.json',
      latestRef(c, 'step2-replies'), latestRef(c, 'breakdown-recompute'), MINIMAL_CHAIN_REF];
    await runConfirm(c, refs);
    await expect(runtime(c, 'make-decision', { bytes: prdBytes(rows) }))
      .rejects.toThrow(/第 2 步批次内容不合格/);
    expect(existsSync(join(c.specs, 'prd.md'))).toBe(false);
  });

  it('a confirmation whose material refs are missing cannot be recorded', async () => {
    const c = runtimeCase();
    const saved = process.env.WORKFLOWHUB_TASK_DIR;
    process.env.WORKFLOWHUB_TASK_DIR = join(c.root, 'storage');
    try {
      const inputPath = join(c.root, 'confirm-missing.json');
      writeFileSync(inputPath, `${JSON.stringify({
        stage: 'make-decision', decision: 'approve-outline', reply: '确认地图', materialRefs: ['quality/evidence/decision-log-refs/talk/prd-map-404.json'],
      })}\n`);
      // P26/R21 answers this refusal first: an approve-outline skeleton answer
      // must carry the five supplies, so the missing map is named as a supply gap
      // before P25's plain-path preflight runs. Either way no original is stored.
      await expect(stageRuntimeMain(['confirm', '--project=workflowhub', `--task=${c.id}`, `--task-path=${c.taskDir}`,
        '--stage=make-decision', `--input=${inputPath}`], { cwd: c.worktree }))
        .rejects.toThrow(/PLANNING_CONFIRM_(SUPPLIES_REQUIRED|SUPPLY_UNREADABLE)/);
    } finally {
      if (saved === undefined) delete process.env.WORKFLOWHUB_TASK_DIR; else process.env.WORKFLOWHUB_TASK_DIR = saved;
    }
    // 记不下来：确认目录里不能留下任何 approve-outline 原件。
    const confirmationDir = join(c.taskDir, 'quality/evidence/human-confirmations');
    const left = existsSync(confirmationDir)
      ? readdirSync(confirmationDir).filter(name => /-make-decision-approve-outline\.json$/.test(name)) : [];
    expect(left).toEqual([]);
  });

  it('the pure judgment refuses a display that hashes another map and a confirmation older than the display', () => {
    const { rows, mapSha, display } = { rows: [{ task: 'T01', purpose: 'p', file: 'tasks/T01.md' }], mapSha: sha256('map'), display: { id: 'd1', version: 'v1', displayed_at: '2026-12-14T00:00:00+08:00', host: 'h', map_sha256: 'b'.repeat(64) } };
    const refs = {
      map: { ref: 'm', readable: true }, display: { ref: 'd', readable: true },
      step2: { ref: 's', readable: true }, recompute: { ref: 'r', readable: true },
    };
    const base = {
      map: { schema_version: 'prd-map.v1', rows, version: 'v1', map_sha256: mapSha, sha256: mapSha, display },
      canonicalSha: mapSha, display,
      decisionText: '## 方案调研与确认\n- 结论：认可当稿\n',
      confirmations: [{ ref: 'c', value: { created_at: '2026-12-13T23:00:00+08:00', reply: '确认 d1 版 v1' } }],
      refs,
    };
    const mismatched = judgePrdFirstWrite(base).gaps.join('\n');
    expect(mismatched).toContain('display.map_sha256 与 map.map_sha256 不相等');
    const older = judgePrdFirstWrite({ ...base, display: { ...display, map_sha256: mapSha } }).gaps.join('\n');
    expect(older).toContain('早于本次展示');
    const rejected = judgePrdFirstWrite({ ...base, display: { ...display, map_sha256: mapSha }, decisionText: '## 方案调研与确认\n- 结论：否决当稿\n' }).gaps.join('\n');
    expect(rejected).toContain('不是「认可当稿」');
    const good = judgePrdFirstWrite({ ...base, display: { ...display, map_sha256: mapSha },
      confirmations: [{ ref: 'c', value: { created_at: '2026-12-14T00:00:01+08:00', reply: '确认 d1 版 v1 骨架' } }] });
    expect(good.gaps).toEqual([]);
    // 负例：四列地图、缺展示回执、任务文件不在地图里。
    const fourColumns = judgePrdFirstWrite({ ...base, display: { ...display, map_sha256: mapSha },
      map: { ...base.map, rows: [{ task: 'T01', purpose: 'p', file: 'tasks/T01.md', owner: 'x' }] },
      confirmations: [{ ref: 'c', value: { created_at: '2026-12-14T00:00:01+08:00', reply: '确认 d1 版 v1' } }] }).gaps.join('\n');
    expect(fourColumns).toContain('不是恰三列');
    const noDisplay = judgePrdFirstWrite({ ...base, display: null, confirmations: [] }).gaps.join('\n');
    expect(noDisplay).toContain('没有 display 展示回执');
    const outsideMap = judgePrdFirstWrite({ ...base, display: { ...display, map_sha256: mapSha }, targetName: 'tasks/T09-other.md',
      targetText: 'x', confirmations: [{ ref: 'c', value: { created_at: '2026-12-14T00:00:01+08:00', reply: '确认 d1 版 v1' } }] }).gaps.join('\n');
    expect(outsideMap).toContain('不在证据区地图');
  });
});
