// ORACLE-DISP-PAGE — P3/T001. Display-only contract: the existing page entry
// `buildPageData` consumes the same public `current_close` a route reader reads.
// Every new-state assertion below drives the real page derivation; the pure
// `routeStatusView` mapping is only a supplement, never the sole gate.
import { afterEach, expect, test, vi } from 'vitest';
import { mkdtempSync, realpathSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { createTask } from '../../runtime/task/task-handle.mjs';
import { renderAnswerPage } from '../../skills/answer-as-page/scripts/render-answer-page.mjs';
import { buildPageData } from '../../skills/answer-as-page/scripts/build-page-data.mjs';
import { writeStageRow } from '../../runtime/task/task-store.mjs';

// The public status entry is replaced by controlled P1-shaped DTOs; no test-only
// production parameter is added and the page code path is the real one.
const statusBox = vi.hoisted(() => ({ responder: null, calls: [] }));
vi.mock('../../tools/cli/stage-runtime.mjs', () => ({
  stageRuntimeCliMain: async (argv = [], options = {}) => {
    statusBox.calls.push({ argv: [...argv], cwd: options.cwd });
    if (!statusBox.responder) throw new Error('controlled status responder is not set');
    return statusBox.responder(argv, options);
  },
}));

const roots = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  statusBox.calls.length = 0;
  statusBox.responder = null;
});

function contractPhase(phase, cards) {
  const command = 'node --version', files = cards.map(t => 'owned-' + t.id + '.mjs');
  const tasks = cards.map(t => {
    const acs = t.acs.length ? t.acs : ['AC-CARD-001'];
    const fields = {
      'Source / FR / AC': 'R-001 / FR-CARD-001 / ' + acs.join(' / '),
      'Files / symbols': '`owned-' + t.id + '.mjs`; symbol: result', Action: '1）读取真实失败原件。\n2）核对保存后的来源指针。',
      Inputs: 'Owned local module and fixed source text.', 'Outputs / failure': 'Result is 1; wrong result is nonzero.',
      'Boundary / DO NOT TOUCH': 'Other materials stay readonly.', Dependency: 'none',
      'Test tier / skill': 'contract / backend-testing', 'Scenario / fixture or service': 'Local temporary Git fixture; no network.',
      'RED/GREEN gate_cmd': '`' + command + '`', 'expected_exit': 'RED nonzero; GREEN 0',
      'RED target failure': 'ORACLE-CARDS expected result 1; result 0 assertion fails.',
      'GREEN oracle': 'ORACLE-CARDS actual result is 1.', 'Evidence': 'Actual output and exit; no prefilled pass.',
      'STOP / recovery': 'Preserve failure and return to original developer.',
      'Coverage limit': 'Local card fixture only, no real user completion.', Done: acs.join(', ') + ' has actual result and evidence.',
    };
    return '### ' + t.id + ' — ' + t.title + '\n\n本卡交付「' + t.title + '」的可见结果，并保留失败时的原始错误。\n\n' + Object.entries(fields).map(([k, v]) => '- **' + k + '**: ' + v).join('\n');
  }).join('\n\n');
  return '# Phase ' + phase + ' — 来源卡片\n\n- **Global spec**: `spec.md#实现设计全局权威`\n- **Write set**: ' + files.map(x => '`' + x + '`').join('; ') + '\n- **Dependency**: none\n- **Consumer**: reader\n- **gate_cmd**: `' + command + '`\n- **oracle**: ORACLE-CARDS\n- **evidence_path**: `quality/tests/cards.output`\n- **STOP**: Preserve missing input and failure.\n- **Done**: Real card source and actual result.\n\n## L0 — 来源卡片\n\nFR-CARD-001 / ' + cards.flatMap(t => t.acs).join(' / ') + '\n\n## L1 — executable contract\n\n' + tasks + '\n\n## L2 — reference\n\nControlled source fixture.\n';
}

async function fixture(taskId = 'p3page') {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p3-page-')));
  roots.push(root);
  const repo = join(root, 'repo'), work = join(root, 'work');
  mkdirSync(repo);
  const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git(repo, ['init', '-q', '-b', 'main']);
  git(repo, ['config', 'user.name', 'P3 Test']);
  git(repo, ['config', 'user.email', 'test@example.invalid']);
  writeFileSync(join(repo, 'base.txt'), 'baseline');
  git(repo, ['add', '.']);
  git(repo, ['commit', '-qm', 'baseline']);
  const base = git(repo, ['rev-parse', 'HEAD']);
  git(repo, ['worktree', 'add', '-qb', 'test-' + taskId, work]);
  mkdirSync(join(root, 'store'));
  const task = await createTask({ storageRoot: join(root, 'store'), manifest: {
    schema_version: '1.0.0', project_name: 'Demo', task_id: taskId, created_at: '2026-10-27T00:00:00Z',
    target_repo_root: repo, workspace_mode: 'existing', workspace_root: work, baseline_commit: base,
    activation_cohort: 'post', execution_mode: 'per_invocation', record_model: 'vnext-single-write', issue_ids: [], inputs: {},
  } });
  writeFileSync(join(task.taskPath, 'facts.jsonl'), '');
  const material = join(work, 'specs', taskId);
  mkdirSync(join(material, 'phases'), { recursive: true });
  writeFileSync(join(material, 'decision-log.md'), '# 当前决策\n## 目标\n让真实状态可见\n- U-001 用户要求同一状态可见\n## WP1\n只读页面\n');
  writeFileSync(join(material, 'spec.md'), '# 真实驾驶舱\n## 功能需求\nFR-ONE-001 只读生成\n- **FR-CARD-001**: R-001; 只读生成，缺数据标缺。\n\n## 实现设计（全局权威）\n### 代码锚点\n`phases/P1-真实交付.md`: Task T007 material; `owned-T007.mjs`: symbol result.\n### 接口与失败语义\n只读页面，失败保原件。\n### 全局验证策略\n`node custom-oracle.mjs` proves the fixture source condition only.\n### 需求到任务追踪\n| Source | FR | AC | Phase/Task | oracle |\n| --- | --- | --- | --- | --- |\n| R-001 | FR-CARD-001 | AC-CARD-001 | P1/T007 | ORACLE-CARDS |\n\n## Appendix A\n- [ ] **AC-ONE**：缺数据标缺\n- **AC-CARD-001**: 缺数据标缺。\n## 风险\n风险：缺少原件\n');
  writeFileSync(join(material, 'phases/index.md'), '# Index\n## Execution Index\n| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |\n| --- | --- | --- | --- | --- | --- |\n| `P1` | `phases/P1-真实交付.md` | L0 — 来源卡片 | `owned-T007.mjs` | none | reader |\n');
  writeFileSync(join(material, 'phases/P1-真实交付.md'), contractPhase('P1', [{ id: 'T007', title: '真实交付', acs: ['AC-CARD-001'] }]).replaceAll('node --version', 'node custom-oracle.mjs').replace('1）读取真实失败原件。\n2）核对保存后的来源指针。', '只读页面'));
  writeFileSync(join(work, 'changed.txt'), 'real diff');
  git(work, ['add', '.']);
  git(work, ['commit', '-qm', 'real change']);
  await task.appendRecord({ dir: 'quality/tests', slug: 'actual-test', ext: 'json', bytes: JSON.stringify({ argv: ['node', '--test', 'example.test.mjs'], exit_code: 0 }) });
  await task.appendRecord({ dir: 'quality/reviews', slug: 'actual-review', ext: 'json', bytes: JSON.stringify({ status: 'completed', findings: [] }) });
  const terminalOriginal = await task.appendRecord({ dir: 'quality/evidence', slug: 'terminal-original', ext: 'json', bytes: JSON.stringify({ task_id: taskId, stage: 'build-code' }) });
  const terminalRef = { ref: terminalOriginal.slice(task.taskPath.length + 1), sha256: createHash('sha256').update(readFileSync(terminalOriginal)).digest('hex') };
  const reportPath = join(root, 'report.json');
  writeFileSync(reportPath, JSON.stringify({ task_id: taskId, rings: Array.from({ length: 10 }, (_, i) => ({ ring: i + 1, name: ['原始需求', 'decision-log', '调研方案', '方案', 'spec', 'phase', '代码实现', '测试验证', '最终审查', '提交 PR'][i], state: i === 9 ? 'skipped' : 'incomplete', basis: [], applicability: 'required', evidence_type: [], counted_in_denominator: true, conflict: null })) }));
  return { taskPath: task.taskPath, reportPath, outDir: join(task.taskPath, 'quality/evidence/pages'), htmlName: 'pages.html', material, terminalRef };
}

const dataOf = path => JSON.parse(/const DATA = (\{[\s\S]*?\n?\});/.exec(readFileSync(path, 'utf8'))[1]);
function templateView(path, expression) {
  const script = /<script>([\s\S]*?)<\/script>/.exec(readFileSync(path, 'utf8'))[1];
  return runInNewContext(script + '\nconst ui={sources:new Set(),srcRows:new Set(),plan:false,fileFold:false};let sel="progress";const hist=[];const CHANGED=new Set(),RELATED=new Set();let storageError="";\n' + expression);
}

const action = (over = {}) => ({ state: 'allowed', kind: 'read', actor: 'P3 读者', object: '读取当前状态', source_ref: 'tools/cli/stage-runtime.mjs#statusCurrentClose', recovery_condition: '按公开 status 重读', required: true, gaps: [], ...over });
const gap = (code, message, owner = 'P1 路线项读面', recovery_condition = '补齐公开 status 后重读', extra = {}) => ({ code, message, owner, recovery_condition, ...extra });
const item = (id, title, result, extra = {}) => ({ id, title, result, coverage: 'covered', source_refs: ['tools/cli/stage-runtime.mjs#' + id], gaps: [], action: action(), ...extra });
const closeOf = (taskId, { route, subroute, stage = 'make-decision', state, items, gaps = [], actions = [], source_refs, domains }) => ({
  task_id: taskId, domains: domains ?? { stage_quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } },
  route_state: { schema_version: 'route-state.v1', producer: 'status', route, subroute, stage, stage_source: 'status --stage', state, items, gaps, actions, source_refs: source_refs ?? ['runtime/task/delivery-claims.mjs#readRouteCompletion'] },
});
const statusOf = (taskId, stage, close, extra = {}) => ({
  task_id: taskId, stage, work_status: 'ready', quality_status: extra.quality_status ?? close?.domains?.stage_quality?.status ?? 'unknown',
  quality: extra.quality ?? { status: close?.domains?.stage_quality?.status ?? 'unknown', review_origin: 'not_run', review_result_ref: null },
  current_close: close,
});
const planningClose = (taskId) => closeOf(taskId, { route: 'planning', subroute: 'planning', state: 'complete', items: ['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08'].map((id, i) => item(id, '规划项 ' + id, 'complete')) });
const lightClose = (taskId, { test = true, review = true, state = 'partial' } = {}) => closeOf(taskId, {
  route: 'light', subroute: 'normal', state,
  items: [item('L-01', '适用步骤证据', 'complete'), ...(test ? [item('L-02', '实际验证/运行回执', 'complete', { source_refs: ['tools/cli/stage-runtime.mjs#L-02'] })] : []), ...(review ? [item('L-03', '适用独立审查事实', 'complete')] : []), item('L-04', '收口确认授权', 'unknown', { gaps: [gap('AUTHORIZATION_UNREADABLE', '既有授权原件读不到', '授权原件 owner')] }), item('L-05', '轻档交接与接手读回', 'unknown', { coverage: 'uncovered', gaps: [gap('LIGHT_HANDOFF_UNCOVERED', '轻档真实交接与接手读回无既有生产 reader', 'stage-handoff/answer-as-page owner 与轻档路线 owner')] })],
  gaps: [gap('LIGHT_HANDOFF_UNCOVERED', '轻档真实交接与接手读回无既有生产 reader', 'stage-handoff/answer-as-page owner 与轻档路线 owner')],
});
const complexClose = (taskId, { state = 'complete', missingReview = false } = {}) => closeOf(taskId, {
  route: 'complex', subroute: 'complex', stage: 'build-code', state,
  items: [item('C-01', '复杂终末验收项', 'complete'), ...(missingReview ? [] : [item('C-02', '终末审查事实', 'complete')]), item('C-03', '物理交付六态与动作', 'complete'), item('C-04', '交付 claims、closeout 与红交付信号', 'unknown', { gaps: [gap('DELIVERY_CLAIMS_REJECTED', 'gates: claim implemented 未通过', '运行 owner/T009', '按既有 verify 入口重跑并留真实原件', { source_refs: ['quality/evidence/handoff/build-code-handoff-envelope.json'] })] })],
  gaps: [gap('DELIVERY_CLAIMS_REJECTED', 'gates: claim implemented 未通过', '运行 owner/T009', '按既有 verify 入口重跑并留真实原件')],
});

test('ORACLE-DISP-PAGE planning: the page reads current_close through buildPageData with the page stage and shows the route state, items and planning not_applicable columns', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page planning', handoff: { value: 'published' } });
  statusBox.responder = (argv) => { expect(argv).toContain('--stage=make-decision'); return statusOf('p3page', 'make-decision', planningClose('p3page')); };
  const built = await buildPageData(f);
  const status = built.pageData.stageStatus;
  expect(status, 'page must expose the current route state read from public status').toBeTruthy();
  expect(status.route_state.route).toBe('planning');
  expect(status.route_label).toBe('完成');
  expect(status.items.map(x => x.id)).toContain('P-01');
  expect(status.items.every(x => x.result === 'complete')).toBe(true);
  expect(status.quality_summary.status).toBe('unknown');
  expect(status.review.result).toBe('not_applicable');
  expect(status.test.result).toBe('not_applicable');
  expect(status.review.reason).toContain('P1 规划项表无 L-02/L-03/C-01/C-02');
  expect(status.review.source_refs.join(' ')).toContain('spec.md#规划项表routeplanning');
  expect(status.gap_details.some(x => x.code === 'STATUS_STAGE_CONFLICT')).toBe(false);
  expect(status.same_source).toBe(true);
  expect(status.stage_source).toBe('status --stage');
});

test('ORACLE-DISP-PAGE light: quality summary comes only from current_close.domains.stage_quality while the old top-level quality stays readable as read-only history', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page light', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  close.domains = { stage_quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: { ref: 'quality/reviews/current.json', sha256: 'a'.repeat(64) } } };
  const legacyQuality = { status: 'pass', review_origin: 'not_run', review_result_ref: null, terminal_assessment: { status: 'pass', acceptance: [{ id: 'AC-CARD-001', result: 'pass', refs: [] }] } };
  statusBox.responder = () => statusOf('p3page', 'make-decision', close, { quality_status: 'pass', quality: legacyQuality });
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.route_state.route).toBe('light');
  expect(status.quality_summary.status).toBe('incomplete');
  expect(status.quality_summary.review_origin).toBe('conducted');
  expect(status.quality_summary.terminal_assessment).toBeUndefined();
  expect(status.quality_summary.gaps).toBeUndefined();
  expect(status.quality).toEqual(legacyQuality);
  expect(status.history.readonly).toBe(true);
  expect(status.history.legacy_label).toBe(null);
  expect(status.history.legacy_quality_status).toBe('pass');
  expect(status.history.note).toBe('旧终末（历史/兼容）');
  // current gap + legacy pass is displayed as a display conflict, never as current pass
  expect(status.gap_details.some(x => x.code === 'DISPLAY_INPUT_CONFLICT')).toBe(true);
  expect(status.gap_details.find(x => x.code === 'DISPLAY_INPUT_CONFLICT').owner).toBeTruthy();
  expect(status.route_label).not.toBe('完成');
});

test('ORACLE-DISP-PAGE split columns: review and test are separate, and one missing side is never filled by the other', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page split', handoff: { value: 'published' } });
  const reviewOnly = lightClose('p3page', { test: false, review: true });
  statusBox.responder = () => statusOf('p3page', 'make-decision', reviewOnly);
  const noTest = (await buildPageData(f)).pageData.stageStatus;
  expect(noTest.review.result).toBe('complete');
  expect(noTest.test.result).not.toBe('complete');
  expect(noTest.test.gaps.some(x => x.code === 'DISPLAY_SPLIT_ITEM_MISSING' && x.owner)).toBe(true);
  expect(noTest.test.items).toEqual([]);

  const testOnly = lightClose('p3page', { test: true, review: false });
  statusBox.responder = () => statusOf('p3page', 'make-decision', testOnly);
  const noReview = (await buildPageData(f)).pageData.stageStatus;
  expect(noReview.test.result).toBe('complete');
  expect(noReview.review.result).not.toBe('complete');
  expect(noReview.review.gaps.some(x => x.code === 'DISPLAY_SPLIT_ITEM_MISSING' && x.owner)).toBe(true);
  expect(noReview.review.items).toEqual([]);
});

test('ORACLE-DISP-PAGE route complete but a required split item missing becomes a display conflict without rewriting route_state', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page conflict', handoff: { value: 'published' } });
  const close = lightClose('p3page', { test: true, review: false, state: 'complete' });
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.route_state.state).toBe('complete');
  expect(status.route_label).toBe('未证明');
  expect(status.route_tone).toBe('unk');
  const conflict = status.gap_details.find(x => x.code === 'DISPLAY_INPUT_CONFLICT');
  expect(conflict, 'route_state complete with a missing required split item must be a named display gap').toBeTruthy();
  expect(conflict.owner).toBeTruthy();
  expect(conflict.recovery_condition).toBeTruthy();
  expect(status.review.result).not.toBe('complete');
  expect(status.review.not_applicable).not.toBe(true);
});

test('ORACLE-DISP-PAGE actions: waiting/unknown actions are never executable, missing fields show unknown with owner, and a missing item result is a gap', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page actions', handoff: { value: 'published' } });
  const close = closeOf('p3page', { route: 'light', subroute: 'small', state: 'unknown', items: [
    item('L-02', '测试回执', 'unknown', { gaps: [gap('TEST_UNKNOWN', '无可用回执', '测试 owner')] }),
    item('L-03', '审查事实', undefined),
  ], gaps: [], actions: [
    { state: 'waiting', kind: 'external', actor: '关闭 owner', object: '提交', source_ref: 'close-plan', recovery_condition: '等用户确认', required: true, gaps: [gap('CONFIRMATION_MISSING', '缺覆盖当前 plan 的确认', 'human-confirm owner')] },
    { state: 'unknown', kind: 'external', gaps: [], required: true },
  ] });
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  const waiting = status.actions.find(a => a.state === 'waiting');
  const unknown = status.actions.find(a => a.state === 'unknown');
  expect(waiting.executable).toBe(false);
  expect(waiting.state_label).toBe('等待（不可执行）');
  expect(waiting.actor).toBe('关闭 owner');
  expect(waiting.gaps[0].owner).toBe('human-confirm owner');
  expect(unknown.executable).toBe(false);
  expect(unknown.actor).toBe('unknown');
  expect(unknown.object).toBe('unknown');
  expect(unknown.source_ref).toBe('unknown');
  expect(unknown.recovery_condition).toBe('unknown');
  expect(unknown.owner).toBeTruthy();
  expect(unknown.missing_fields).toEqual(expect.arrayContaining(['actor', 'object', 'source_ref', 'recovery_condition']));
  expect(unknown.gaps.some(x => x.code === 'ACTION_INPUT_UNKNOWN' && x.owner && x.recovery_condition)).toBe(true);
  const missingResult = status.items.find(i => i.id === 'L-03');
  expect(missingResult.result).toBe('unknown');
  expect(missingResult.gaps.some(x => x.code === 'ITEM_RESULT_MISSING' && x.owner)).toBe(true);
  expect(status.items.find(i => i.id === 'L-02').result).toBe('unknown');
});

test('ORACLE-DISP-PAGE gaps: source_refs, impact, owner and recovery stay openable, missing source_refs is GAP_SOURCE_UNKNOWN, and red-delivery failure codes keep their original signal', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page gaps', handoff: { value: 'published' } });
  const close = closeOf('p3page', { route: 'light', subroute: 'normal', state: 'blocked', items: [
    item('L-02', '测试回执', 'missing', { source_refs: [], gaps: [{ code: 'GATE_ABSENT', message: 'gate 原件缺失', owner: '运行 owner', recovery_condition: '补齐 gate 原件后重读' }] }),
    item('L-03', '审查事实', 'complete'),
    item('L-04', '收口确认授权', 'blocked', { gaps: [gap('AUTHORIZATION_NARROWED', '授权范围收窄')] }),
  ], gaps: [gap('DELIVERY_CLAIMS_REJECTED', 'claim implemented 未通过', '运行 owner/T009', '重跑既有 verify 并留原件', { source_refs: ['quality/evidence/handoff/build-code-handoff-envelope.json'] })], source_refs: [] });
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  const gate = status.gap_details.find(x => x.code === 'GATE_ABSENT');
  expect(gate.impact).toBe('gate 原件缺失');
  expect(gate.owner).toBe('运行 owner');
  expect(gate.recovery_condition).toBe('补齐 gate 原件后重读');
  expect(gate.source_refs).toEqual([]);
  expect(gate.source_refs_unknown).toBe(true);
  const narrowed = status.gap_details.find(x => x.code === 'AUTHORIZATION_NARROWED');
  expect(narrowed.source_refs.join(' ')).toContain('stage-runtime.mjs#L-04');
  const red = status.gap_details.find(x => x.code === 'DELIVERY_CLAIMS_REJECTED');
  expect(red.source_refs).toContain('quality/evidence/handoff/build-code-handoff-envelope.json');
  expect(status.gaps).toEqual(expect.arrayContaining([expect.stringContaining('GATE_ABSENT'), expect.stringContaining('DELIVERY_CLAIMS_REJECTED')]));
});

test('ORACLE-DISP-PAGE missing/failed/conflict: STATUS_CURRENT_CLOSE_MISSING, STATUS_UNAVAILABLE, ROUTE_UNKNOWN/ROUTE_READER_UNAVAILABLE and STATUS_STAGE_CONFLICT are named gaps with owners and never complete', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page failures', handoff: { value: 'published' } });

  statusBox.responder = () => statusOf('p3page', 'make-decision', undefined);
  const missing = (await buildPageData(f)).pageData.stageStatus;
  expect(missing.gap_details.some(x => x.code === 'STATUS_CURRENT_CLOSE_MISSING' && x.owner && x.recovery_condition)).toBe(true);
  expect(missing.route_label).not.toBe('完成');
  expect(missing.same_source).toBe(false);

  statusBox.responder = () => { throw new Error('controlled status read failure'); };
  const unavailable = (await buildPageData(f)).pageData.stageStatus;
  expect(unavailable.gap_details.some(x => x.code === 'STATUS_UNAVAILABLE' && x.owner && x.recovery_condition)).toBe(true);
  expect(unavailable.route_label).not.toBe('完成');

  statusBox.responder = () => ({ task_id: 'p3page', stage: 'make-decision', work_status: 'ready', quality_status: 'unknown', quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, current_close: { task_id: 'p3page', domains: {}, route_state: 'broken' } });
  const malformed = (await buildPageData(f)).pageData.stageStatus;
  expect(malformed.gap_details.some(x => ['ROUTE_UNKNOWN', 'ROUTE_READER_UNAVAILABLE'].includes(x.code) && x.owner && x.recovery_condition)).toBe(true);
  expect(malformed.route_label).not.toBe('完成');

  const conflictClose = lightClose('p3page');
  conflictClose.route_state.gaps = [gap('STATUS_STAGE_CONFLICT', '--stage=make-decision 与 facts 最后 stage 行不一致', '任务事实写主/调用者', '核对后重读；不判完成')];
  conflictClose.route_state.state = 'unknown';
  statusBox.responder = () => statusOf('p3page', 'make-decision', conflictClose);
  const conflict = (await buildPageData(f)).pageData.stageStatus;
  expect(conflict.stage_conflict).toBe(true);
  expect(conflict.same_source).toBe(false);
  expect(conflict.gap_details.some(x => x.code === 'STATUS_STAGE_CONFLICT' && x.owner)).toBe(true);
  expect(conflict.route_label).toBe('未证明');
  expect(conflict.route_state.stage_source).toBe('status --stage');
});

test('ORACLE-DISP-PAGE terminal: the old terminal DTO fields stay original while the new route block and read-only history marker are added; status failure degrades to a named gap with the old fallback', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'build-code', source: 'p3 page terminal', phase_progress: { phase_id: 'P1', task_id: 'T007', phases_head: 'a'.repeat(40), base_head: 'b'.repeat(40), recorded_at: '2026-10-27T00:00:00Z' }, terminal_assessment_ref: f.terminalRef });
  const close = complexClose('p3page', { state: 'unknown', missingReview: true });
  close.route_state.items.find(i => i.id === 'C-01').result = 'unknown';
  close.domains = { stage_quality: { status: 'pass', review_origin: 'conducted', review_result_ref: { ref: 'quality/reviews/current.json', sha256: 'a'.repeat(64) }, terminal_assessment_ref: f.terminalRef, terminal_assessment: { status: 'pass', acceptance: [{ id: 'AC-CARD-001', result: 'pass', refs: [] }], evidence_refs: [] }, gaps: [] } };
  const legacyQuality = { status: 'pass', review_origin: 'conducted', review_result_ref: { ref: 'quality/reviews/current.json', sha256: 'a'.repeat(64) }, terminal_assessment: { status: 'pass', acceptance: [{ id: 'AC-CARD-001', result: 'pass', refs: [] }], evidence_refs: [{ ref: join(f.taskPath, 'quality/evidence/legacy-a.json'), sha256: 'a'.repeat(64) }, { ref: '/etc/hosts', sha256: 'b'.repeat(64) }, { ref: join(f.taskPath, 'quality/evidence/research/'), sha256: 'c'.repeat(64) }] }, terminal_assessment_ref: f.terminalRef };
  statusBox.responder = () => statusOf('p3page', 'build-code', close, { quality_status: 'pass', quality: legacyQuality });
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.label).toBe('最终复验通过');
  expect(status.quality_status).toBe('pass');
  expect(status.quality_status).toBe(status.quality.status);
  expect(status.quality.terminal_assessment.status).toBe('pass');
  expect(status.route_state.route).toBe('complex');
  expect(status.route_label).toBe('未证明');
  expect(status.history.legacy_label).toBe('最终复验通过');
  expect(status.history.legacy_quality_status).toBe('pass');
  expect(status.gap_details.some(x => x.code === 'CONCURRENCY_CARRIER_UNCOVERED')).toBe(false);
  expect(status.gap_details.some(x => x.code === 'DISPLAY_INPUT_CONFLICT')).toBe(true);
  expect(status.review.result).not.toBe('complete');
  expect(status.test.result).not.toBe('complete');
  expect(status.sources.map(source => source.ref)).toEqual(['quality/evidence/legacy-a.json']);
  expect(status.history.legacy_sources.map(source => source.ref)).toEqual(['quality/evidence/legacy-a.json']);
  expect((await buildPageData(f)).pageData.stages.find(stage => stage.id === 'build-code').label).toBe('未证明');

  statusBox.responder = () => { throw new Error('terminal status failure'); };
  const callsBeforeFailure = statusBox.calls.length;
  const degraded = await buildPageData(f);
  const degradedStatus = degraded.pageData.stageStatus;
  expect(degradedStatus.gap_details.some(x => x.code === 'STATUS_UNAVAILABLE' && x.owner && x.recovery_condition)).toBe(true);
  expect(degradedStatus.route_label).toBe('未证明');
  expect(degradedStatus.route_state).toBe(null);
  expect(degradedStatus.same_source).toBe(false);
  expect(degraded.pageData.stages.find(stage => stage.id === 'build-code').label).not.toBe('最终复验通过');
  expect(statusBox.calls.length - callsBeforeFailure).toBe(1);
});

test('ORACLE-DISP-PAGE legacy: a page without a stage context makes no new status call and keeps the old P5 projection and facts bytes', async () => {
  const f = await fixture();
  const before = readFileSync(join(f.taskPath, 'facts.jsonl'));
  statusBox.responder = () => { throw new Error('a page without stage context must not call status'); };
  const built = await buildPageData(f);
  expect(statusBox.calls).toEqual([]);
  expect(built.pageData.stageStatus).toBeUndefined();
  expect(built.pageData.objects.some(o => o.kind === 'task')).toBe(true);
  expect(readFileSync(join(f.taskPath, 'facts.jsonl')).equals(before)).toBe(true);
});

test('ORACLE-DISP-PAGE render: the emitted template consumes the new route fields and shows old label with a read-only history/compat block in both progress and header', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page render', handoff: { value: 'published' } });
  const close = lightClose('p3page', { test: false, review: true });
  close.domains = { stage_quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: null } };
  close.route_state.source_refs = [];
  close.route_state.items.find(i => i.id === 'L-05').source_refs = [];
  close.route_state.actions = [{ state: 'waiting', kind: 'external', actor: '关闭 owner', object: '提交', source_ref: 'close-plan', recovery_condition: '等确认', required: true, gaps: [{ code: 'CONFIRMATION_MISSING', message: '缺覆盖当前 plan 的确认', owner: 'human-confirm owner', recovery_condition: '补齐后重读' }] }];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close, { quality_status: 'pass', quality: { status: 'pass', review_origin: 'not_run', review_result_ref: null } });
  let result;
  try { result = await renderAnswerPage({ ...f, open: false }); } catch (error) { throw error; }
  expect(result.htmlPath).toBeTruthy();
  const d = dataOf(result.htmlPath);
  expect(d.stageStatus.route_state.route).toBe('light');
  expect(d.stageStatus.route_label).toBe('部分完成');
  expect(d.stageStatus.items.map(x => x.id)).toEqual(['L-01', 'L-03', 'L-04', 'L-05']);
  expect(d.stageStatus.test.result).not.toBe('complete');
  expect(d.stageStatus.gap_details.some(x => x.code === 'GAP_SOURCE_UNKNOWN' || x.source_refs_unknown)).toBe(true);
  const progress = templateView(result.htmlPath, 'progressHtml()');
  const header = templateView(result.htmlPath, 'headerHtml()');
  for (const view of [progress, header]) {
    expect(view).toContain('部分完成');
    expect(view).toContain('历史/兼容（只读）');
  }
  expect(progress).toContain('测试');
  expect(progress).toContain('审查');
  expect(progress).toContain('等待（不可执行）');
  expect(progress).toContain('GAP_SOURCE_UNKNOWN');
});

test('ORACLE-DISP-PAGE routeStatusView is a pure supplement over current_close and never reads legacy fields as current input', async () => {
  const mod = await import('../../skills/answer-as-page/scripts/build-page-data.mjs');
  expect(typeof mod.routeStatusView).toBe('function');
  const view = mod.routeStatusView(closeOf('p3page', { route: 'light', subroute: 'normal', state: 'partial', items: [item('L-02', '测试', 'complete'), item('L-03', '审查', 'unknown')] }), { label: '最终复验通过', quality_status: 'pass' });
  expect(view.route_label).toBe('部分完成');
  expect(view.review.result).toBe('unknown');
  expect(view.test.result).toBe('complete');
  expect(view.history.legacy_label).toBe('最终复验通过');
  expect(view.history.readonly).toBe(true);
  const mismatched = mod.routeStatusView(closeOf('p3page', { route: 'light', subroute: 'normal', stage: 'build-code', state: 'complete', items: [item('L-01', '适用步骤证据', 'complete'), item('L-02', '测试', 'complete'), item('L-03', '审查', 'complete'), item('L-04', '收口', 'complete'), item('L-05', '交接', 'complete')] }), { label: null, quality_status: 'unknown', task_id: 'p3page', stage_context: 'make-decision' });
  expect(mismatched.stage_conflict).toBe(false);
  expect(mismatched.same_source).toBe(false);
  expect(mismatched.route_label).toBe('未证明');
  expect(mismatched.gap_details.some(x => x.code === 'DISPLAY_STAGE_MISMATCH' && x.owner && x.recovery_condition)).toBe(true);
});

test('ORACLE-DISP-PAGE writes nothing: buildPageData leaves facts and task root bytes unchanged while reading current status', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page readonly', handoff: { value: 'published' } });
  statusBox.responder = () => statusOf('p3page', 'make-decision', planningClose('p3page'));
  const factsPath = join(f.taskPath, 'facts.jsonl');
  const before = readFileSync(factsPath);
  await buildPageData(f);
  expect(readFileSync(factsPath).equals(before)).toBe(true);
  expect(statusBox.calls.length).toBeGreaterThan(0);
});


test('ORACLE-DISP-PAGE shape: non-terminal identity mismatch is STATUS_UNAVAILABLE, a route_state object missing source_refs or items is ROUTE_UNKNOWN, and a missing item coverage is unknown with a gap', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page identity', handoff: { value: 'published' } });

  statusBox.responder = () => ({ ...statusOf('p3page', 'make-decision', lightClose('p3page')), task_id: 'another-task' });
  const identity = (await buildPageData(f)).pageData.stageStatus;
  expect(identity.gap_details.some(x => x.code === 'STATUS_UNAVAILABLE' && x.owner && x.recovery_condition)).toBe(true);
  expect(identity.route_label).not.toBe('完成');

  const badSourceRefs = lightClose('p3page');
  badSourceRefs.route_state.source_refs = 'broken';
  statusBox.responder = () => statusOf('p3page', 'make-decision', badSourceRefs);
  const malformed = (await buildPageData(f)).pageData.stageStatus;
  expect(malformed.gap_details.some(x => x.code === 'ROUTE_UNKNOWN' && x.owner && x.recovery_condition)).toBe(true);
  expect(malformed.route_state).toBe(null);
  expect(malformed.route_label).toBe('未证明');

  const noItems = lightClose('p3page');
  delete noItems.route_state.items;
  statusBox.responder = () => statusOf('p3page', 'make-decision', noItems);
  const missingItems = (await buildPageData(f)).pageData.stageStatus;
  expect(missingItems.gap_details.some(x => x.code === 'ROUTE_UNKNOWN')).toBe(true);

  const badCoverage = lightClose('p3page');
  delete badCoverage.route_state.items.find(i => i.id === 'L-01').coverage;
  statusBox.responder = () => statusOf('p3page', 'make-decision', badCoverage);
  const coverage = (await buildPageData(f)).pageData.stageStatus;
  const l01 = coverage.items.find(i => i.id === 'L-01');
  expect(l01.coverage).toBe('unknown');
  expect(l01.gaps.some(x => x.code === 'ITEM_COVERAGE_MISSING' && x.owner)).toBe(true);
});

test('ORACLE-DISP-PAGE split: light/complex required items with P1 result not_applicable are not shown as a not_applicable column', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page split-na', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  close.route_state.items.find(i => i.id === 'L-02').result = 'not_applicable';
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.test.result).not.toBe('not_applicable');
  expect(status.test.result).toBe('unknown');
  expect(status.test.gaps.some(x => x.code === 'DISPLAY_SPLIT_ITEM_NOT_APPLICABLE' && x.owner && x.recovery_condition)).toBe(true);
  expect(status.test.owner).toBeTruthy();
});

test('ORACLE-DISP-PAGE status stage: a historical build-code terminal_assessment_ref does not override the page own stage; current uses the page stage and old terminal stays in history', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'build-code', source: 'p3 page terminal trigger', terminal_assessment_ref: f.terminalRef });
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page later handoff', handoff: { value: 'published' } });
  const compat = { task_id: 'p3page', stage: 'build-code', work_status: 'ready', quality_status: 'pass', quality: { status: 'pass', review_origin: 'conducted', review_result_ref: null, terminal_assessment: { status: 'pass', acceptance: [], evidence_refs: [], gaps: [] }, terminal_assessment_ref: { ref: 'quality/evidence/terminal-old.json', sha256: 'a'.repeat(64) } } };
  statusBox.responder = (argv) => {
    if (argv.includes('--stage=make-decision')) return statusOf('p3page', 'make-decision', lightClose('p3page'));
    if (argv.includes('--stage=build-code')) return compat;
    throw new Error('unexpected stage call');
  };
  const built = await buildPageData(f);
  const status = built.pageData.stageStatus;
  expect(status.task_id).toBe('p3page');
  expect(status.stage).toBe('make-decision');
  expect(status.route_state.route).toBe('light');
  expect(status.label).toBe('部分完成');
  expect(status.history.legacy_label).toBe('最终复验通过');
  expect(statusBox.calls.map(call => call.argv.find(arg => arg.startsWith('--stage=')))).toEqual(expect.arrayContaining(['--stage=make-decision', '--stage=build-code']));
  const buildStage = built.pageData.stages.find(stage => stage.id === 'build-code');
  expect(buildStage.state).not.toBe('now');
  expect(buildStage.state).not.toBe('done');
  expect(buildStage.label).not.toContain('最终复验');
});


test('ORACLE-DISP-PAGE quality gaps and item actions: stage_quality gaps are kept without terminal_assessment, and item-level actions are shown when route actions omit them', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page quality-gaps', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  close.domains = { stage_quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: null, gaps: ['质量缺口一'] } };
  const l5 = close.route_state.items.find(i => i.id === 'L-05');
  l5.action = { state: 'waiting', kind: 'external', actor: '关闭 owner', object: '发布', source_ref: 'close-plan', recovery_condition: '等确认', required: true, gaps: [gap('CONFIRMATION_MISSING', '缺确认', 'human-confirm owner', '补齐确认后重读')] };
  close.route_state.actions = [];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.quality_summary.gaps).toEqual(['质量缺口一']);
  expect(status.actions.some(a => a.state === 'waiting' && a.object === '发布' && a.executable === false && a.owner === 'human-confirm owner')).toBe(true);
  expect(status.gap_details.some(x => x.code === 'CONFIRMATION_MISSING' && x.owner === 'human-confirm owner')).toBe(true);
});

test('ORACLE-DISP-PAGE planning complete with a missing planning item is not displayed as complete', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page planning-missing', handoff: { value: 'published' } });
  const close = planningClose('p3page');
  close.route_state.items = close.route_state.items.filter(i => i.id !== 'P-08');
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.route_state.state).toBe('complete');
  expect(status.route_label).toBe('未证明');
  expect(status.gap_details.some(x => x.code === 'ROUTE_ITEMS_MISSING' && x.message.includes('P-08') && x.owner)).toBe(true);
  expect(status.gap_details.some(x => x.code === 'DISPLAY_INPUT_CONFLICT' && x.owner)).toBe(true);
});

test('ORACLE-DISP-PAGE legacy explicit data: an old-format stageStatus keeps its old gaps, sources and coverage limits rendered', async () => {
  const f = await fixture();
  const built = await buildPageData(f);
  const pageData = built.pageData;
  pageData.stageStatus = { label: '最终复验通过', tone: 'ok', gaps: ['旧缺口'], sources: [{ ref: 'quality/evidence/old.json', sha256: 'a'.repeat(64) }], quality: { terminal_assessment: { coverage_limits: ['旧覆盖限制'] } } };
  statusBox.responder = () => { throw new Error('legacy caller data must not call status'); };
  const result = await renderAnswerPage({ ...f, decisionLogPath: built.decisionLogPath, pageData, htmlName: 'legacy-old.html', open: false });
  const view = templateView(result.htmlPath, 'stageStatusHtml()');
  expect(view).toContain('最终复验通过');
  expect(view).toContain('旧缺口');
  expect(view).toContain('quality/evidence/old.json');
  expect(view).toContain('旧覆盖限制');
});


test('ORACLE-DISP-PAGE gap refs: a route-level gap without its own source_refs stays GAP_SOURCE_UNKNOWN and duplicate item gaps merge their specific refs', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page gap-refs', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  const itemGap = gap('DUP_GAP', '重复缺口', 'owner', '恢复条件');
  close.route_state.items.find(i => i.id === 'L-02').source_refs = ['quality/evidence/item-ref.json'];
  close.route_state.items.find(i => i.id === 'L-02').gaps = [itemGap];
  close.route_state.gaps = [gap('ROUTE_GAP_NO_REF', '路线缺口无引用', 'owner', '恢复条件'), itemGap];
  close.route_state.source_refs = ['runtime/task/delivery-claims.mjs#readRouteCompletion'];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  const routeGap = status.gap_details.find(x => x.code === 'ROUTE_GAP_NO_REF');
  expect(routeGap.source_refs).toEqual([]);
  expect(routeGap.source_refs_unknown).toBe(true);
  const merged = status.gap_details.find(x => x.code === 'DUP_GAP');
  expect(merged.source_refs).toContain('quality/evidence/item-ref.json');
  expect(merged.source_refs_unknown).toBe(false);
});


test('ORACLE-DISP-PAGE action fields: an allowed action with any missing actor/object/source_ref/recovery_condition is not executable, while a fully specified allowed action is', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page action-fields', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  close.route_state.actions = [
    { state: 'allowed', kind: 'read', actor: 'A', object: '完整动作', source_ref: 's', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '缺恢复', source_ref: 's', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '缺来源', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', source_ref: 's', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', object: '缺主体', source_ref: 's', recovery_condition: 'r', gaps: [] },
  ];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  expect(status.actions[0].executable).toBe(true);
  expect(status.actions[0].state).toBe('allowed');
  expect(status.actions[0].state_label).toBe('可执行');
  for (const [index, field] of [[1, 'recovery_condition'], [2, 'source_ref'], [3, 'object'], [4, 'actor']]) {
    const action = status.actions[index];
    expect(action.executable).toBe(false);
    expect(action.state).not.toBe('allowed');
    expect(action.state).toBe('unknown');
    expect(action.state_label).toBe('未知（不可执行）');
    expect(action.missing_fields).toContain(field);
    expect(action[field]).toBe('unknown');
    expect(action.gaps.some(gap => gap.code === 'ACTION_INPUT_UNKNOWN' && gap.owner && gap.recovery_condition)).toBe(true);
  }
});

test('ORACLE-DISP-PAGE portable files: page builder, page skill, route skills and handoff skill do not hardcode this task spec path', () => {
  const root = resolve(import.meta.dirname, '../..');
  const portable = [
    'skills/answer-as-page/scripts/build-page-data.mjs',
    'skills/answer-as-page/templates/overview-template.html',
    'skills/answer-as-page/SKILL.md',
    'workflows/make-decision/flows/planning/SKILL.md',
    'workflows/make-decision/flows/normal/SKILL.md',
    'workflows/make-decision/flows/small/SKILL.md',
    'skills/stage-handoff/SKILL.md',
  ];
  for (const file of portable) {
    const text = readFileSync(join(root, file), 'utf8');
    expect(text, file).not.toContain('clean-architecture-closeout-evidence-20261215');
  }
  expect(readFileSync(join(root, 'skills/answer-as-page/scripts/build-page-data.mjs'), 'utf8')).toContain('spec.md#规划项表routeplanning');
});

test('ORACLE-DISP-PAGE negative control: breaking buildPageData current_close mapping makes the same planning page assertion red in an isolated copy', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page negative control', handoff: { value: 'published' } });
  statusBox.responder = () => statusOf('p3page', 'make-decision', planningClose('p3page'));
  const root = resolve(import.meta.dirname, '../..');
  const source = readFileSync(join(root, 'skills/answer-as-page/scripts/build-page-data.mjs'), 'utf8');
  const marker = 'const routeView=sanitizeRouteViewRefs(routeStatusView(current?.current_close,legacy,{sourceRef:pageRefNormalizer}),[task.taskPath,root]);';
  expect(source).toContain(marker);
  const tempRoot = realpathSync(mkdtempSync(join(tmpdir(), 'p3-negative-')));
  roots.push(tempRoot);
  mkdirSync(join(tempRoot, 'skills/answer-as-page/scripts'), { recursive: true });
  symlinkSync(join(root, 'runtime'), join(tempRoot, 'runtime'), 'dir');
  symlinkSync(join(root, 'tools'), join(tempRoot, 'tools'), 'dir');
  const copied = join(tempRoot, 'skills/answer-as-page/scripts/build-page-data.mjs');
  writeFileSync(copied, source.replace(marker, 'const routeView=sanitizeRouteViewRefs(routeStatusView(null,legacy,{sourceRef:pageRefNormalizer}),[task.taskPath,root]);'));
  const broken = (await import(pathToFileURL(copied).href)).buildPageData;
  const assertPlanningPage = async build => {
    const built = await build({ taskPath: f.taskPath, reportPath: f.reportPath });
    const status = built.pageData.stageStatus;
    expect(status.route_label).toBe('完成');
    expect(status.items.map(item => item.id)).toContain('P-01');
  };
  await assertPlanningPage(buildPageData);
  await expect(assertPlanningPage(broken)).rejects.toThrow();
});


test('ORACLE-DISP-PAGE status detail: a route_state complete with a stage conflict is shown as 未证明 in both header and detail, not as a second current 完成', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page detail status', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  close.route_state.state = 'complete';
  close.route_state.gaps = [gap('STATUS_STAGE_CONFLICT', '--stage 与 facts 最后 stage 不一致', '任务事实写主/调用者', '核对后重读；不判完成')];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const result = await renderAnswerPage({ ...f, htmlName: 'detail-conflict.html', open: false });
  const view = templateView(result.htmlPath, 'progressHtml()');
  const d = dataOf(result.htmlPath);
  expect(d.stageStatus.route_state.state).toBe('complete');
  expect(d.stageStatus.route_label).toBe('未证明');
  expect(view).toContain('状态 未证明');
  expect(view).toContain('原始 route_state.state complete');
  expect(view).not.toContain('状态 complete');
  expect(templateView(result.htmlPath, 'headerHtml()')).toContain('未证明');
});

test('ORACLE-DISP-PAGE contrast: the tag-unk token meets WCAG AA 4.5:1 on its soft background', () => {
  const css = readFileSync(join(resolve(import.meta.dirname, '../..'), 'skills/answer-as-page/templates/overview-template.html'), 'utf8');
  const token = name => new RegExp('--' + name + '\\s*:\\s*(#[0-9a-fA-F]{6})').exec(css)?.[1];
  const unk = token('unk'), unkSoft = token('unk-soft');
  expect(unk).toBeTruthy();
  expect(unkSoft).toBeTruthy();
  const rgb = hex => [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
  const lum = hex => rgb(hex).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * c, 0);
  const a = lum(unk), b = lum(unkSoft);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

test('ORACLE-DISP-PAGE refs: page display makes task-root absolute source_refs task-relative and filters host paths and directory refs', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page refs', handoff: { value: 'published' } });
  const close = lightClose('p3page');
  const itemRef = join(f.taskPath, 'quality/evidence/item.json');
  const dirRef = join(f.taskPath, 'quality/evidence/research/');
  const hostRef = '/etc/hosts';
  close.route_state.items.find(i => i.id === 'L-02').source_refs = [itemRef, dirRef, hostRef, 'tools/cli/stage-runtime.mjs#L-02'];
  close.route_state.items.find(i => i.id === 'L-02').gaps = [{ code: 'GAP_ABS', message: '绝对路径缺口', owner: 'owner', recovery_condition: '恢复条件', source_refs: [hostRef, itemRef] }];
  close.route_state.actions = [{ state: 'waiting', kind: 'read', actor: 'A', object: 'O', source_ref: itemRef, recovery_condition: 'r', gaps: [{ code: 'GAP_A', message: 'm', owner: 'o', recovery_condition: 'r', source_refs: [dirRef] }] }];
  close.route_state.gaps = [{ code: 'GAP_ROUTE', message: 'm', owner: 'o', recovery_condition: 'r', source_refs: [itemRef, hostRef] }];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const result = await renderAnswerPage({ ...f, htmlName: 'refs.html', open: false });
  const d = dataOf(result.htmlPath);
  const status = d.stageStatus;
  expect(status.items.find(i => i.id === 'L-02').source_refs).toEqual(['quality/evidence/item.json', 'tools/cli/stage-runtime.mjs#L-02']);
  expect(status.actions[0].source_ref).toBe('quality/evidence/item.json');
  expect(status.actions[0].gaps[0].source_refs).toEqual(['quality/evidence/item.json']);
  expect(status.gap_details.find(g => g.code === 'GAP_ABS').source_refs).toEqual(expect.arrayContaining(['quality/evidence/item.json']));
  for (const gapDetail of status.gap_details) for (const ref of gapDetail.source_refs) { expect(ref).not.toContain('/etc/'); expect(ref).not.toContain(f.taskPath); expect(ref.endsWith('/')).toBe(false); }
  expect(status.gap_details.find(g => g.code === 'GAP_A').source_refs.every(ref => !ref.includes('research/'))).toBe(true);
  expect(status.gap_details.find(g => g.code === 'GAP_ROUTE').source_refs).toEqual(['quality/evidence/item.json']);
  const html = readFileSync(result.htmlPath, 'utf8');
  expect(html).not.toContain('"/etc/hosts"');
  expect(html).not.toContain(f.taskPath + '/quality/evidence');
  expect(templateView(result.htmlPath, 'progressHtml()')).toContain('quality/evidence/item.json');
});


test('ORACLE-DISP-PAGE action source: a directory or host-outside source_ref is normalized before state, so it is never executable, while relative and task-root refs stay executable', async () => {
  const f = await fixture();
  await writeStageRow(f.taskPath, { stage: 'make-decision', source: 'p3 page action-source', handoff: { value: 'published' } });
  mkdirSync(join(f.taskPath, 'quality/evidence/research'), { recursive: true });
  const close = lightClose('p3page');
  close.route_state.actions = [
    { state: 'allowed', kind: 'read', actor: 'A', object: '目录来源', source_ref: 'quality/evidence/research', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '站外绝对来源', source_ref: '/etc/hosts', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '越界相对来源', source_ref: '../outside.json', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '正常相对来源', source_ref: 'tools/cli/stage-runtime.mjs#statusCurrentClose', recovery_condition: 'r', gaps: [] },
    { state: 'allowed', kind: 'read', actor: 'A', object: '任务根绝对来源', source_ref: join(f.taskPath, 'quality/evidence/action.json'), recovery_condition: 'r', gaps: [] },
  ];
  statusBox.responder = () => statusOf('p3page', 'make-decision', close);
  const status = (await buildPageData(f)).pageData.stageStatus;
  for (const [index, object] of [[0, '目录来源'], [1, '站外绝对来源'], [2, '越界相对来源']]) {
    const action = status.actions[index];
    expect(action.object).toBe(object);
    expect(action.source_ref).toBe('unknown');
    expect(action.executable).toBe(false);
    expect(action.state).not.toBe('allowed');
    expect(action.state_label).not.toBe('可执行');
    expect(action.missing_fields).toContain('source_ref');
    expect(action.gaps.some(gap => gap.code === 'ACTION_INPUT_UNKNOWN' && gap.owner && gap.recovery_condition)).toBe(true);
    expect(status.gap_details.some(gap => gap.code === 'ACTION_INPUT_UNKNOWN' && gap.impact.includes('source_ref'))).toBe(true);
  }
  expect(status.actions[3].source_ref).toBe('tools/cli/stage-runtime.mjs#statusCurrentClose');
  expect(status.actions[3].executable).toBe(true);
  expect(status.actions[3].state_label).toBe('可执行');
  expect(status.actions[4].source_ref).toBe('quality/evidence/action.json');
  expect(status.actions[4].executable).toBe(true);
});
