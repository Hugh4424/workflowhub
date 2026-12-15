// ORACLE-P32-LEGACY-LIST / ORACLE-P32-LEGACY-SHA / ORACLE-P32-LEGACY-CONSUME /
// ORACLE-P32-LEGACY-NO-SIGNAL / ORACLE-P32-LEGACY-RULE-SURFACE /
// ORACLE-P32-KIND-THREE-WAY.
//
// Phase card: specs/clean-architecture-planning-verify-20261212/phases/P32-five-deferred-products.md
// T001 wrote these assertions before any implementation: at that HEAD the
// `legacy_choice` kind is unregistered, so the checker can only answer
// 「未注册的 evidence kind」 and all four behavioural oracles are RED. The red
// readings are kept in
// quality/evidence/build-code/P32/acceptance/V1-legacy/red/.
//
// Coverage limits (same as the card): the machine judgment only sees the list
// exists, has nine columns, numbers contiguously, is sha-bound by the question
// and that nobody wrote a scope before the answer. It never judges whether the
// list content is true, whether the answer came from the user, or whether a task
// that produced no signal at all was really a legacy change (证明上限 9).
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve('.');
const ENTRY = resolve('tools/cli/check-stage-steps.mjs');
const RECORD = resolve('tools/cli/record-planning-evidence.mjs');
const TASK_ID = 'plan-task';
const LIST_REF = `quality/evidence/research/${TASK_ID}-legacy-impact.md`;
// The checker's own pass set; anything else is named in `blocking` and exits 1.
const PASS_SET = ['已完成', '已留痕'];
const sha256 = value => createHash('sha256').update(value).digest('hex');
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

// Isolated task root + linked material repo. The planning flow is selected by
// `- 用户选择：规划`, so the two `legacy_choice` declarations this Phase adds to
// workflows/make-decision/flows/planning/steps.json are the ones being judged.
function makeCase() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p32-legacy-')));
  roots.push(root);
  const repo = join(root, 'repo');
  const workspace = join(root, 'repo-plan-task');
  const task = join(root, 'Projects/controlled/tasks', TASK_ID);
  const materials = join(workspace, 'specs', TASK_ID);
  const put = (base, rel, value) => {
    const file = join(base, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
  };
  // The material root must be this task's own workspace: the P29 solution gate
  // refuses a material root whose Git common dir differs from the task repo.
  mkdirSync(repo);
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.name', 'P32 fixture');
  git(repo, 'config', 'user.email', 'p32@example.invalid');
  writeFileSync(join(repo, 'README.md'), 'base\n');
  git(repo, 'add', '.');
  git(repo, 'commit', '-qm', 'base');
  git(repo, 'worktree', 'add', '-q', '-b', `task/controlled/${TASK_ID}`, workspace, 'main');
  put(task, 'task.json', {
    schema_version: '1.0.0', project_name: 'controlled', task_id: TASK_ID, created_at: '2026-12-14T00:00:00+08:00',
    baseline_commit: 'HEAD', target_repo_root: repo, workspace_mode: 'existing', workspace_root: workspace, activation_cohort: 'post',
  });
  put(task, 'facts.jsonl', '');
  put(task, 'quality/evidence/planning-choice.md', '受控夹具：用户选择规划。\n');
  put(task, 'quality/evidence/decision-log-refs/requirement-index.md',
    ['# 需求索引（受控夹具）', '', 'R01｜来源=controlled#1｜确认=已确认', 'R02｜来源=controlled#2｜确认=已确认'].join('\n') + '\n');
  // P29 solution-research exit: three distinct readable originals plus the
  // eight fields. They are peers of the legacy question, not its subject.
  put(task, 'quality/evidence/research/controlled-research.md', '# 受控调研\n\n- 受控候选一。\n');
  put(task, 'quality/evidence/research/controlled-sketch.md', '# 受控草图 v1\n\n- 受控草图一行。\n');
  put(task, 'quality/evidence/decision-log-refs/talk/controlled-reply.md', '用户答复：认可 v1 当稿。\n');
  put(materials, 'decision-log.md', decisionLog());
  return { root, repo, workspace, task, materials, put };
}

function decisionLog({ question = null, answer = null, scope = null, taskType = '规划任务' } = {}) {
  const lines = [
    '# Decision（受控夹具）', '',
    '## 任务身份', `| 任务类型 | ${taskType} |`, '',
    '## 级别与路线', '- 用户选择：规划', '- 原 ref：quality/evidence/planning-choice.md', '',
    '## 方案调研与确认', '',
    '- **题面**：受控夹具的旧改选择点之外，本步先判方案调研出口。',
    '- **研究原件**：`quality/evidence/research/controlled-research.md`',
    '- **候选与取舍**：候选一取，候选二舍（受控夹具）。',
    '- **草图展示**：`quality/evidence/research/controlled-sketch.md`',
    '- **展示版本**：v1',
    '- **当稿版本**：v1',
    '- **用户原答**：`quality/evidence/decision-log-refs/talk/controlled-reply.md`',
    '- **结论**：认可当稿', '',
  ];
  if (question || answer) {
    lines.push('## 未决项（OI）', '');
    if (question) lines.push(question, '');
    if (answer) lines.push(answer, '');
  }
  if (scope) lines.push('## 受影响范围', '', scope, '');
  return lines.join('\n');
}

// The eight-criteria question face, five items plus the list ref + sha binding.
// `missing` drops one of the five items so the incomplete-question case is real.
function legacyQuestion({ sha, ref = LIST_REF, missing = null }) {
  const items = [
    ['已证条目', 'L-01、L-02'],
    ['两路代价', '只改功能：只动旧入口返回值；改架构：先冻结基线再逐批切换'],
    ['未知与 owner', 'L-02 的调用点分母未查清，owner＝调研执行者'],
    ['推荐与理由', '先只改功能，理由＝当前调用点只有一处'],
    ['不答后果', '停在第 4 步，不产生已选范围'],
  ];
  return [
    '- **本题是旧功能改造吗：改架构，还是只改功能？**',
    `  - 清单 ref：\`${ref}\``,
    `  - 清单 sha256：\`${sha}\``,
    ...items.filter(([label]) => label !== missing).map(([label, value]) => `  - ${label}：${value}`),
  ].join('\n');
}

const legacyAnswer = sha => ['- 用户答复：只改功能', `  - 清单 sha256：\`${sha}\``].join('\n');

const LIST_HEADER = '| 编号 | 功能与入口 | 调用方五格 | 读写边 | 违反规则 | 两路代价 | 授权需求 | 未知与 owner | 证据 |';
const LIST_DIVIDER = '| --- | --- | --- | --- | --- | --- | --- | --- | --- |';
function legacyList({ columns = 9, skip = null, rows = 2 } = {}) {
  const line = id => {
    const cells = [
      id, '`src/legacy.mjs:12`', '有 `src/caller.mjs:3`／无／未知＋owner 调研者／无／有',
      '读→写', '规则二 依赖朝里', '只改功能：改动面 1 处；改架构：冻结基线后逐批切换',
      '无（只改功能）', '无', '`src/legacy.mjs:12`',
    ].slice(0, columns);
    return `| ${cells.join(' | ')} |`;
  };
  const ids = Array.from({ length: rows }, (_, index) => `L-${String(index + 1).padStart(2, '0')}`)
    .filter(id => id !== skip);
  return ['# 旧改影响清单（受控夹具）', '', LIST_HEADER, LIST_DIVIDER, ...ids.map(line), ''].join('\n');
}

// Step-2 batch + a completed same-version research receipt: without them the
// P24 planning gates make every step 3/4 judgment red for reasons that have
// nothing to do with this Phase, and the assertion would stop being precise.
function writeStep2Batch(c) {
  const indexRef = 'quality/evidence/decision-log-refs/requirement-index.md';
  const ids = ['R01', 'R02'];
  const display = {
    id: 'batch-001', version: 'v1', displayed_at: '2026-12-14T00:00:00+08:00', host: 'controlled-host',
    sha256: sha256('p32-display-batch-001-v1'), rows: [['来源', '原话', '意图', '判据']],
  };
  const replies = ids.map(id => {
    const replyRef = `quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`;
    const bytes = `受控夹具答复：${id} 已逐条确认。\n`;
    c.put(c.task, replyRef, bytes);
    return { id, answer: `受控夹具答复 ${id}`, version: 'v1', display_sha256: display.sha256, reply_ref: replyRef, reply_sha256: sha256(bytes) };
  });
  writeBatch(c, 'step2-replies', {
    schema_version: 'step2-replies.v1', task_id: TASK_ID,
    source_index_ref: indexRef, source_index_sha256: sha256(readFileSync(join(c.task, indexRef))),
    source_set: ids, display, answered_version: 'v1', replies,
  });
}

function writeBatch(c, slug, value) {
  const input = join(c.root, `${slug}-input.json`);
  writeFileSync(input, `${JSON.stringify(value, null, 2)}\n`);
  execFileSync(process.execPath, [RECORD, `--task-path=${c.task}`, `--slug=${slug}`, `--input=${input}`], { encoding: 'utf8' });
}

function writeResearchReceipt(c) {
  c.put(c.task, 'quality/evidence/research/2026-12-14-001-research-run.json', {
    schema_version: 'research-report.v1', task_id: TASK_ID, status: 'completed', state: 'completed',
    external_calls: 4, input_gate: { answered_version: 'v1' },
  });
}

// The five research_report originals step 3 declares, plus the「到期处置」section
// step 4 declares. They are peers of the legacy declaration, not its subject.
function writeDeclaredReports(c) {
  // Exactly one heading may match the declared anchor: the checker rejects a
  // second matching title (fenced or suffixed) as ambiguous.
  const section = (heading, body) => `# 受控夹具\n\n## ${heading}\n\n${body}\n`;
  c.put(c.task, 'quality/evidence/research/planning-current-capability.md', section('现状运行证据', '- 受控证据一行。'));
  c.put(c.task, 'quality/evidence/research/planning-assumptions.md',
    ['# 假设（受控夹具）', '', '## 未验证假设', '', '- A1：受控假设。', '', '## 到期处置', '', '- A1 已在第 3 步前验证。', ''].join('\n'));
  c.put(c.task, 'quality/evidence/research/planning-history-faults.md', section('历史故障账', '- 受控故障一行。'));
  c.put(c.task, 'quality/evidence/verify/planning-minimal-chain.md', section('最小链', '- 受控最小链一行。'));
  c.put(c.task, 'quality/evidence/research/planning-history-replay.md', section('回放', '- 受控回放一行。'));
}

// Step 4 also needs the P24 planning gates: one breakdown table and its
// independent recompute receipt. Copied in shape from the P24 contract file.
function writeBreakdown(c) {
  const markdown = [
    '# 受控拆包件', '', '## 任务表',
    '| 任务 | 一句目的 | 包 | 需求 | 写集 | 验收一句 | 依赖 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    '| T01 | 第一件事 | P1 | R01 | `a/` | a 能独立验收 | 无 |',
    '| T02 | 第二件事 | P1 | R02 | `b/` | b 能独立验收 | T01 |', '',
    '## 需求到验收',
    '| R | 需求一句 | 包 | 任务 | AC |',
    '| --- | --- | --- | --- | --- |',
    '| R01 | 第一需求 | P1 | T01 | AC-01 |',
    '| R02 | 第二需求 | P1 | T02 | AC-02 |', '',
  ].join('\n');
  c.put(c.task, 'quality/evidence/breakdown/controlled-breakdown.md', markdown);
  writeBatch(c, 'breakdown-recompute', {
    schema_version: 'breakdown-recompute.v1', task_id: TASK_ID, reader_id: 'independent-reader',
    source_sha256: sha256(readFileSync(join(c.task, 'quality/evidence/breakdown/controlled-breakdown.md'))),
    mapping: {
      R01: { packages: ['P1'], tasks: ['T01'], acs: ['AC-01'] },
      R02: { packages: ['P1'], tasks: ['T02'], acs: ['AC-02'] },
    },
    dependencies: { T01: [], T02: ['T01'] },
    one_person: { T01: { judgment: 'one' }, T02: { judgment: 'two', reason: '需要两人分工', reviewer: 'second-reader' } },
  });
}

// A case that already satisfies every non-legacy declaration of steps 3 and 4.
function readyCase() {
  const c = makeCase();
  writeStep2Batch(c);
  writeResearchReceipt(c);
  writeDeclaredReports(c);
  writeBreakdown(c);
  return c;
}

function runChecker(c, flags) {
  const result = spawnSync(process.execPath, [ENTRY, `--task-path=${c.task}`, `--material-root=${c.materials}`,
    `--repo-root=${ROOT}`, ...flags, '--json'], { encoding: 'utf8', cwd: ROOT });
  let report = null;
  try { report = JSON.parse(result.stdout); } catch { report = null; }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, report };
}
const stepOf = (report, slug) => report?.stages?.flatMap(stage => stage.steps ?? []).find(step => step.step_slug === slug) ?? null;
const judgedPass = step => Boolean(step) && PASS_SET.includes(step.judgment);
const legacyCheck = step => (step?.evidence ?? []).find(entry => entry.kind === 'legacy_choice') ?? null;
const legacyReason = step => legacyCheck(step)?.reason ?? '';
const putLog = (c, options) => c.put(c.materials, 'decision-log.md', decisionLog(options));

describe('ORACLE-P32-LEGACY-LIST 清单缺失或形状不足九列，第 3 步判不完成并点名缺哪一件', () => {
  it('a legacy question with no impact list is red and names LEGACY_CHOICE_LIST_MISSING', () => {
    const c = readyCase();
    putLog(c, { question: legacyQuestion({ sha: sha256('no such list') }) });
    const { status, report, stderr } = runChecker(c, ['--stage=make-decision', '--step=3']);
    const step = stepOf(report, 'research');
    expect(step, `ORACLE-P32-LEGACY-LIST 第 3 步必须被真实 CLI 投影出来\n${stderr}`).toBeTruthy();
    expect(judgedPass(step), '清单不存在时第 3 步不得判完成').toBe(false);
    expect(status, '有具名缺口时真实入口必须退非零').not.toBe(0);
    expect(legacyReason(step), '缺口要点名是哪一件，而不是只说缺原件').toContain('LEGACY_CHOICE_LIST_MISSING');
  });

  it('an impact list whose rows are not nine columns is red and names LEGACY_CHOICE_LIST_SHAPE', () => {
    const c = readyCase();
    const bad = legacyList({ columns: 7 });
    c.put(c.task, LIST_REF, bad);
    putLog(c, { question: legacyQuestion({ sha: sha256(readFileSync(join(c.task, LIST_REF))) }) });
    const { status, report } = runChecker(c, ['--stage=make-decision', '--step=3']);
    const step = stepOf(report, 'research');
    expect(judgedPass(step)).toBe(false);
    expect(status).not.toBe(0);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_LIST_SHAPE');
  });

  it('a list that skips an L number is red as well', () => {
    const c = readyCase();
    const bad = legacyList({ rows: 3, skip: 'L-02' });
    c.put(c.task, LIST_REF, bad);
    putLog(c, { question: legacyQuestion({ sha: sha256(readFileSync(join(c.task, LIST_REF))) }) });
    const { report } = runChecker(c, ['--stage=make-decision', '--step=3']);
    expect(legacyReason(stepOf(report, 'research'))).toContain('LEGACY_CHOICE_LIST_SHAPE');
  });

  // 五件不只看标签：标签后面空着也算缺（审查 F2 指出的「五件全空也返回 []」）。
  it('a question whose item has a label but no content is red at the real entry', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    const listSha = sha256(readFileSync(join(c.task, LIST_REF)));
    const emptyItem = legacyQuestion({ sha: listSha }).replace('  - 两路代价：只改功能：只动旧入口返回值；改架构：先冻结基线再逐批切换', '  - 两路代价：');
    putLog(c, { question: emptyItem });
    const { status, report } = runChecker(c, ['--stage=make-decision', '--step=3']);
    const step = stepOf(report, 'research');
    expect(judgedPass(step)).toBe(false);
    expect(status).not.toBe(0);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_QUESTION_INCOMPLETE');
    expect(legacyReason(step)).toContain('只有标签没有内容');
  });

  // 验收 1 ④：题面五件缺一件，真实入口也要判不完成并点名 QUESTION_INCOMPLETE。
  // 这条走真实 CLI，不是只判纯规则：没有它，「题面缺件」这一格就只有规则层读数。
  it('a question missing one of the five items is red at the real entry and names LEGACY_CHOICE_QUESTION_INCOMPLETE', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    putLog(c, { question: legacyQuestion({ sha: sha256(readFileSync(join(c.task, LIST_REF))), missing: '不答后果' }) });
    const { status, report } = runChecker(c, ['--stage=make-decision', '--step=3']);
    const step = stepOf(report, 'research');
    expect(judgedPass(step), '题面缺一件时第 3 步不得判完成').toBe(false);
    expect(status, '有具名缺口时真实入口必须退非零').not.toBe(0);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_QUESTION_INCOMPLETE');
  });
});

describe('ORACLE-P32-LEGACY-SHA 题面绑的 sha 与清单当前字节不等，第 3 步判不完成', () => {
  it('a stale sha on the question is red and names LEGACY_CHOICE_SHA_MISMATCH', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    putLog(c, { question: legacyQuestion({ sha: sha256('stale bytes that are not the list') }) });
    const { report } = runChecker(c, ['--stage=make-decision', '--step=3']);
    const step = stepOf(report, 'research');
    expect(judgedPass(step)).toBe(false);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_SHA_MISMATCH');
  });

  // 题面里的清单 ref 带 `#锚` 时，仍按整份清单读：不能因为「有锚但无该节」误报清单缺失。
  it('a list ref carrying a section anchor is still read as the whole list', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    const listSha = sha256(readFileSync(join(c.task, LIST_REF)));
    putLog(c, { question: legacyQuestion({ sha: listSha, ref: `${LIST_REF}#清单` }) });
    const step = stepOf(runChecker(c, ['--stage=make-decision', '--step=3']).report, 'research');
    expect(legacyReason(step)).not.toContain('LEGACY_CHOICE_LIST_MISSING');
    expect(legacyCheck(step)?.present).toBe(true);
  });

  it('the same case with the current bytes as sha passes, so the red above is the binding', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    putLog(c, { question: legacyQuestion({ sha: sha256(readFileSync(join(c.task, LIST_REF))) }) });
    const step = stepOf(runChecker(c, ['--stage=make-decision', '--step=3']).report, 'research');
    expect(judgedPass(step), `清单在、九列、sha 相符、题面五件齐时第 3 步应放行；实际 judgment=${step?.judgment}；gap=${step?.gap}`).toBe(true);
    expect(legacyCheck(step)?.present, '放行时 legacy_choice 声明必须真的取得，而不是「没报缺口」').toBe(true);
    expect(legacyReason(step)).not.toContain('LEGACY_CHOICE_');
  });
});

describe('ORACLE-P32-LEGACY-CONSUME 未答却写了受影响范围，第 4 步判不完成', () => {
  it('an unanswered legacy question with a written scope is red and names LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    putLog(c, {
      question: legacyQuestion({ sha: sha256(readFileSync(join(c.task, LIST_REF))) }),
      scope: '- 受影响范围：`src/legacy.mjs` 与 `src/caller.mjs`（用户尚未答复时不得写这一节）',
    });
    const { status, report } = runChecker(c, ['--stage=make-decision', '--step=4']);
    const step = stepOf(report, 'outline-revision');
    expect(step).toBeTruthy();
    expect(judgedPass(step), '未答写了范围时第 4 步不得判完成').toBe(false);
    expect(status).not.toBe(0);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER');
  });

  it('an answered question bound to the same sha passes step 4', () => {
    const c = readyCase();
    c.put(c.task, LIST_REF, legacyList());
    const listSha = sha256(readFileSync(join(c.task, LIST_REF)));
    putLog(c, {
      question: legacyQuestion({ sha: listSha }),
      answer: legacyAnswer(listSha),
      scope: '- 受影响范围：`src/legacy.mjs`，`src/caller.mjs` 只读复查',
    });
    const step = stepOf(runChecker(c, ['--stage=make-decision', '--step=4']).report, 'outline-revision');
    expect(judgedPass(step), '原答在、sha 一致、范围写在答复之后时应放行').toBe(true);
    expect(legacyCheck(step)?.present, '放行时 legacy_choice 声明必须真的取得').toBe(true);
    expect(legacyReason(step)).not.toContain('LEGACY_CHOICE_');
  });
});

describe('ORACLE-P32-LEGACY-NO-SIGNAL 零信号任务第 3／4 步都放行', () => {
  it('a task with no question sentence, no list and no L-NN sha reference passes both steps', () => {
    const c = readyCase();
    putLog(c, {});
    const three = stepOf(runChecker(c, ['--stage=make-decision', '--step=3']).report, 'research');
    const four = stepOf(runChecker(c, ['--stage=make-decision', '--step=4']).report, 'outline-revision');
    expect(judgedPass(three), `零信号不得被误挡（普通任务假红护栏）；实际 judgment=${three?.judgment}；gap=${three?.gap}`).toBe(true);
    expect(judgedPass(four)).toBe(true);
    expect(legacyCheck(three)?.present, '零信号时 legacy_choice 声明应算已取得').toBe(true);
    expect(legacyReason(three)).not.toContain('LEGACY_CHOICE_');
  });

  it('declaring 旧功能改造 with no record at all is red and names LEGACY_CHOICE_DECLARED_NO_RECORD', () => {
    const c = readyCase();
    putLog(c, { taskType: '旧功能改造' });
    const step = stepOf(runChecker(c, ['--stage=make-decision', '--step=3']).report, 'research');
    expect(judgedPass(step)).toBe(false);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_DECLARED_NO_RECORD');
  });

  it('declaring a new feature while the impact list exists is still judged strictly', () => {
    const c = readyCase();
    const bad = legacyList({ columns: 7 });
    c.put(c.task, LIST_REF, bad);
    putLog(c, { taskType: '新功能', question: legacyQuestion({ sha: sha256(bad) }) });
    const step = stepOf(runChecker(c, ['--stage=make-decision', '--step=3']).report, 'research');
    expect(judgedPass(step), '声明压不过实物信号：有清单就要按有信号严格判').toBe(false);
    expect(legacyReason(step)).toContain('LEGACY_CHOICE_LIST_SHAPE');
  });
});

describe('ORACLE-P32-LEGACY-RULE-SURFACE 纯规则零 import、只吃字符串', () => {
  it('the domain rule exposes the three judgments and contains no import', async () => {
    const module = await import('../../src/decision-chain/domain/legacy-choice-rule.mjs');
    for (const name of ['impactListGaps', 'legacyQuestionGaps', 'legacyAnswerGaps', 'legacyQuestionBinding', 'legacyChoiceFields']) {
      expect(typeof module[name], `纯规则必须导出 ${name}`).toBe('function');
    }
    const source = readFileSync(resolve('src/decision-chain/domain/legacy-choice-rule.mjs'), 'utf8');
    expect(source, '内层规则不得 import 外层：零 import 是架构规则二' ).not.toMatch(/^\s*import\s/m);
    expect(source).not.toMatch(/require\(/);

    expect(module.impactListGaps(legacyList())).toEqual([]);
    expect(module.impactListGaps('清单见 `specs/modules/capture-settlement.md` 一节').join()).toContain('LEGACY_CHOICE_LIST_MISSING');
    expect(module.impactListGaps(legacyList({ columns: 8 })).join()).toContain('LEGACY_CHOICE_LIST_SHAPE');

    const goodSha = sha256('controlled list bytes');
    const good = module.legacyQuestionGaps({ questionBlock: legacyQuestion({ sha: goodSha }), listSha256: goodSha });
    expect(good).toEqual([]);
    expect(module.legacyQuestionBinding(legacyQuestion({ sha: goodSha }))).toEqual({ ref: LIST_REF, sha256: goodSha });
    expect(module.legacyQuestionGaps({ questionBlock: legacyQuestion({ sha: goodSha, missing: '不答后果' }), listSha256: goodSha }).join())
      .toContain('LEGACY_CHOICE_QUESTION_INCOMPLETE');
    expect(module.legacyQuestionGaps({ questionBlock: legacyQuestion({ sha: sha256('other') }), listSha256: goodSha }).join())
      .toContain('LEGACY_CHOICE_SHA_MISMATCH');

    expect(module.legacyAnswerGaps({ answerBlock: legacyAnswer(goodSha), listSha256: goodSha, scopeWritten: true })).toEqual([]);
    expect(module.legacyAnswerGaps({ answerBlock: null, listSha256: goodSha, scopeWritten: true }).join())
      .toContain('LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER');
    expect(module.legacyAnswerGaps({ answerBlock: null, listSha256: goodSha, scopeWritten: false }).join())
      .toContain('LEGACY_CHOICE_ANSWER_MISSING');
    // 四档的步骤名不同：出题面与消费面各按一组 slug 认，认不出才是不认识的步骤。
    expect(module.legacyChoiceFace('research')).toBe('question');
    expect(module.legacyChoiceFace('research-and-diverge')).toBe('question');
    expect(module.legacyChoiceFace('outline-revision')).toBe('answer');
    expect(module.legacyChoiceFace('module-convergence')).toBe('answer');
    expect(module.legacyChoiceFace('closeout')).toBe(null);
    // 五件只有标签、没有内容，也算缺。
    const emptyLabelled = legacyQuestion({ sha: goodSha }).replace('  - 已证条目：L-01、L-02', '  - 已证条目：');
    expect(module.legacyQuestionGaps({ questionBlock: emptyLabelled, listSha256: goodSha }).join())
      .toContain('只有标签没有内容');
  });
});

describe('ORACLE-P32-KIND-THREE-WAY 三处 kind 词表逐项相等', () => {
  it('the producer list, the checker set and the wiring mirror name the same kinds', async () => {
    const { EVIDENCE_KINDS } = await import('../../runtime/task/final-chain-runner.mjs');
    expect(new Set(EVIDENCE_KINDS).size, '词表内不得有重复项').toBe(EVIDENCE_KINDS.length);
    const checker = readFileSync(ENTRY, 'utf8');
    expect(checker, '检查器的 kind 词表必须从生产者词表派生，不能抄第二份').toContain('new Set(EVIDENCE_KINDS)');
    const mirrorSource = readFileSync(resolve('tests/contract/four-skill-wiring.test.mjs'), 'utf8');
    const literal = /const REGISTERED_EVIDENCE_KINDS = new Set\(\[([\s\S]*?)\]\);/.exec(mirrorSource)?.[1] ?? '';
    const mirror = [...literal.matchAll(/"([^"]+)"/g)].map(match => match[1]);
    expect(mirror.length, 'four-skill-wiring 镜像必须是可解析的字符串列表').toBeGreaterThan(0);
    expect([...EVIDENCE_KINDS].sort(), '三处 kind 词表必须逐项相等：新增 kind 同批改镜像').toEqual([...mirror].sort());
    expect(EVIDENCE_KINDS, 'P32 的 legacy_choice 必须登记进词表').toContain('legacy_choice');
  });
});
