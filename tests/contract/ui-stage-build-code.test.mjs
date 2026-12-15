// ORACLE-CODE-UI: reads the build-code method, its step manifest, the
// frontend-testing page-audit reference and the dependency manifest as text.
// Passing proves a UI task makes build-code step 1 read the five-segment UI six
// items read back by build-plan, step 6 compare the design against the two
// fixed viewports (1440×900, 390×844) in a fixed environment and record the
// user-accepted deviation, steps 6–7 state the frontend quality minimum
// (LCP/CLS/INP with their source, 200% zoom, physical screen-reader fallback),
// step 7 write component reuse and the component spec back under the target
// project root and emit the seven UI judgment fields, steps 8–9 add a design
// review angle and joint visual/functional re-verification, and the terminal
// re-check the comparison conclusion. The stage now delegates steps 2–9.
// Preserve the historical pack bytes and stable manifest fields, and check
// the actual owner, evidence route and UI conditions at each call site.
// It does not prove a real build-code executor follows the method, nor that a
// real screenshot matches the design; those belong to P9.
// In-memory counterexamples never touch disk.
import { buildCodePackages } from '../support/workflow-methods.mjs';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { describe, expect, test } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const RUN_PHASE = 'skills/run-phase/SKILL.md';
const STEPS = 'workflows/build-code/steps.json';
const PACK = 'skills/frontend-testing/references/page-audit.md';
const DEPS = 'workflows/build-code/skill-deps.yaml';
const BASELINE = '998614bd'; // task baseline cited by the phase card

const UI_STEPS = [1, 6, 7, 8, 9];
const NON_UI_STEPS = [2, 3, 4, 5, 10, 11, 12];

// The six field names come from build-plan's step 7; build-code consumes them.
const UI_SIX = [
  '设计源引用',
  '页面／路由／组件与状态乘视口',
  '视觉对照项',
  '前端质量门',
  '组件复用与沉淀',
  '独立设计审查与证据',
];

// Decision-log work package 4「数据与状态」names the seven judgment fields.
const UI_SEVEN = [
  'UI 适用性',
  'UI 合同',
  '组件质量图',
  '真实消费者',
  '状态所有者',
  '类型化视图模型',
  '样式令牌所有者',
];

// Two fixed viewports and the four fixed environment facts.
const VIEWPORTS = ['1440×900', '390×844'];
const ENVIRONMENT = ['固定浏览器', '系统默认字体', '缩放 100%', '固定数据'];

// Frontend quality minimum: thresholds, their source sentence, zoom, a11y.
const QUALITY = [
  'LCP 不超过 2.5 秒',
  'CLS 不超过 0.1',
  'INP 不超过 200 毫秒',
  '决策记录工作包 4',
  '前端质量的最小判据',
  '无控制台错误',
  '无横向滚动',
  '390 宽',
  '主操作不被裁切',
  '可键盘到达',
  '焦点可见',
  '可访问名非空',
  '200% 缩放',
  '读屏',
  '不可用',
  '负责人',
  '恢复条件',
];

const WRITEBACK = [
  '组件复用与沉淀',
  '目标项目根下的组件规范',
  '演练副本',
  '无沉淀',
  '缺任一项证据即未通过',
  '实现者不能自签',
];

const read = path => readFileSync(resolve(root, path), 'utf8');
const gitShow = (commit, path) => {
  const out = spawnSync('git', ['show', `${commit}:${path}`], { cwd: root, encoding: 'utf8' });
  expect(out.status, `基线 ${commit} 上可读 ${path}：${out.stderr ?? ''}`).toBe(0);
  return out.stdout;
};

// A numbered step runs until the next numbered step or the next level-2
// heading, so an appended UI block stays inside its own step. The method's
// step 1 is the first "1. " in the file; later numbered lists start after the
// last method step.
const stepSection = (text, id) => {
  // Scope to the method section: the stage preflight section also has a
  // numbered list, and must never be mistaken for method step 1.
  const methodAt = text.search(/^## 方法$/m);
  const scoped = methodAt < 0 ? text : text.slice(methodAt);
  const start = scoped.search(new RegExp(`^${id}\\. `, 'm'));
  if (start < 0) return '';
  const body = scoped.slice(start + `${id}. `.length);
  const end = body.search(/^(?:\d+\. |## )/m);
  return end < 0 ? body : body.slice(0, end);
};

// The UI-conditioned part of a run-phase step: from its UI premise to the
// end of the step. Baseline prefixes never count, as in the build-code test.
const uiPortion = text => {
  const at = text.indexOf('UI 任务时');
  return at < 0 ? '' : text.slice(at);
};

// run-phase declares each step with an explicit anchor, not a numbered list.
const phaseStepSection = (text, anchor, nextAnchor) => {
  const start = text.indexOf(`<a id="${anchor}"></a>`);
  if (start < 0) return '';
  const rest = text.slice(start);
  const end = nextAnchor ? rest.indexOf(`<a id="${nextAnchor}"></a>`) : -1;
  return end < 0 ? rest : rest.slice(0, end);
};

const stepRow = (steps, id) => steps.steps.find(step => step.step_id === id) ?? {};

const missing = (gaps, token) => gaps.some(gap => gap.includes(token));

// Every non-empty baseline line that is not the version line must still occur
// in the current file, in the baseline order; new lines may only be inserted.
function firstOutOfOrder(baseline, current) {
  const base = baseline.split('\n').filter(line => line.trim() !== '' && !/^version: /.test(line));
  const lines = current.split('\n');
  let at = -1;
  for (const line of base) {
    const found = lines.indexOf(line, at + 1);
    if (found < 0) return line;
    at = found;
  }
  return null;
}

const uiTail = (text, label, gaps) => {
  const match = /UI 任务时[^。]*?非 UI 跳过。/u.exec(text);
  if (!match) gaps.push(label + ' 缺完整 UI 条件句');
  return match?.[0] ?? '';
};

const evidenceSlots = {2:'write-red-tests', 4:'actual-tests-route', 5:'run-tests', 8:'review-change', 9:'review-findings'};
const receipt = ['receipt_ref', 'receipt_kind', 'dispatch_id', 'argv', 'cwd', 'exit_code', 'started_at'];
const nonUiActions = {
  2: /真 RED/, 3: /最小(?:实现|纵切)/, 4: /测试面|changed files/, 5: /原输出|捕获/,
  10: /最终聚合/, 11: /spec-analyze/, 12: /stage-reflection/,
};
const uiAction = /截图|页面审计|390[× ]|1440×|组件复用与沉淀|设计审查角度|视觉问题|references\/ui\.md/u;

function checkBuildCodeUi({ method, design, terminal, phase, steps, pack, deps, baselineSteps, baselinePack, baselineDeps }) {
  const gaps = [];
  const first = stepSection(method, 1);
  if (!/UI 任务[\s\S]*?非 UI 跳过/u.test(first)) gaps.push('第 1 步缺 UI 前提或非 UI 跳过');
  const step1 = design;
  if (!step1) gaps.push('第 1 步缺设计判断');
  if (step1) {
    if (!step1.includes('设计源')) gaps.push('第 1 步缺：设计源');
    if (!step1.includes('已批准原型')) gaps.push('第 1 步缺：已批准原型');
    for (const name of UI_SIX) if (!step1.includes(name)) gaps.push(`第 1 步缺：${name}`);
  }

  // The routed run-phase sections are the executable methods for steps 6–9.
  gaps.push(...checkPhaseQuality(phase[6], phase[7]));
  const step8 = phase[8].split('UI 任务另加')[1]?.split('非 UI 跳过')[0] ?? '';
  if (!step8 || !phase[8].includes('非 UI 跳过')) gaps.push('第 8 步缺 UI 前提或非 UI 跳过');
  if (step8) {
    if (!step8.includes('设计审查角度')) gaps.push('第 8 步缺：设计审查角度');
    if (!step8.includes('截图')) gaps.push('第 8 步缺：截图');
    if (!step8.includes('差异')) gaps.push('第 8 步缺：差异');
  }
  const step9 = uiPortion(phase[9]);
  if (!step9.includes('非 UI 跳过')) gaps.push('第 9 步缺 UI 前提或非 UI 跳过');
  if (step9) {
    if (!step9.includes('视觉问题')) gaps.push('第 9 步缺：视觉问题');
    if (!step9.includes('功能问题')) gaps.push('第 9 步缺：功能问题');
    if (!step9.includes('同修同复验')) gaps.push('第 9 步缺：同修同复验');
  }

  // 6. The terminal re-checks the comparison conclusion for a UI task.
  if (!/UI 任务[^。]*复核第 6 步(?:的)?对照结论与第 7 步(?:的)?组件沉淀/u.test(terminal)) gaps.push('终末缺 UI 对照结论复核');
  if (!terminal.includes('非 UI 跳过')) gaps.push('终末缺「非 UI 跳过」');

  // A missing delegation or an unconditional UI action in a non-UI step
  // changes the path, even when another step still mentions that skill.
  for (const id of NON_UI_STEPS) {
    const current = stepSection(method, id);
    const row = stepRow(steps, id);
    if (!current.includes('<a id="' + row.method_anchor + '"></a>')
        || !nonUiActions[id].test(current)
        || (id <= 5 && !current.includes('`' + row.skill + '`'))
        || [current, phase[id] ?? '', row.observable_result].some(text => uiAction.test(text))) {
      gaps.push(`第 ${id} 步非 UI 任务多出动作或缺原入口`);
    }
  }
  if ([method, design, terminal, ...Object.values(phase)].some(text => text.includes('实现者确认偏差'))) gaps.push('偏差写成实现者自签');

  // Only the existing dispatch, receipt, reflection and closeout fields extend the baseline.
  if (JSON.stringify(steps.steps.map(step => step.step_id)) !== JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])) {
    gaps.push('steps.json 步骤编号序列改变');
  }
  for (const row of steps.steps) {
    const base = stepRow(baselineSteps, row.step_id);
    if (!base.step_slug) {
      gaps.push(`steps.json 第 ${row.step_id} 项基线读不到`);
      continue;
    }
    const keys = [...Object.keys(base), 'required_evidence'];
    if (row.step_id >= 2 && row.step_id <= 9) keys.push('skill');
    if (row.step_id === 2) keys.push('required_inputs');
    if (row.step_id === 12) keys.push('closeout_handoff_ref', 'closeout_phase_dispatch_ref');
    if (JSON.stringify(Object.keys(row).sort()) !== JSON.stringify(keys.sort())) {
      gaps.push(`steps.json 第 ${row.step_id} 项键集合改变`);
    }
    if (row.step_slug !== base.step_slug) gaps.push(`steps.json 第 ${row.step_id} 项 step_slug 改变`);
    if (row.method_anchor !== base.method_anchor) gaps.push(`steps.json 第 ${row.step_id} 项 method_anchor 改变`);
    if (row.requires_user_reply !== base.requires_user_reply) {
      gaps.push(`steps.json 第 ${row.step_id} 项 requires_user_reply 改变`);
    }
    const slot = evidenceSlots[row.step_id];
    const evidence = slot ? [base.completion_evidence[0], {kind:'task_original_ref', uri_or_path:'facts.jsonl#' + slot}] : base.completion_evidence;
    if (JSON.stringify(row.completion_evidence) !== JSON.stringify(evidence)
        || JSON.stringify(row.required_evidence) !== JSON.stringify(receipt)) gaps.push(`steps.json 第 ${row.step_id} 项证据不符`);
    if (row.step_id >= 2 && row.step_id <= 9 && row.skill !== RUN_PHASE + '#' + base.method_anchor) gaps.push(`第 ${row.step_id} 步委派错误`);
    if (row.step_id === 1 && !row.observable_result.startsWith(base.observable_result.split('，历史')[0])) {
      gaps.push('steps.json 第 1 项 非 UI 路径与原句不逐字相同');
    }
    if (!UI_STEPS.includes(row.step_id) && row.observable_result.includes('UI 任务时')) gaps.push(`steps.json 第 ${row.step_id} 项非 UI 任务多出动作`);
  }
  const stepTokens = {
    1: [...UI_SIX, '已批准原型'],
    6: [...VIEWPORTS, ...ENVIRONMENT, 'LCP 不超过 2.5 秒', 'CLS 不超过 0.1', 'INP 不超过 200 毫秒', '前端质量的最小判据', '200% 缩放', '读屏', '不可用'],
    7: ['组件复用与沉淀', '目标项目根下的组件规范', ...UI_SEVEN, '缺任一项证据即未通过'],
    // The executable step names the design review angle. The manifest
    // must identify all of its inputs and the outcome for missing evidence.
    8: ['两尺寸截图', '逐项差异', '组件沉淀', '七项', '缺证据记未测'],
    9: ['视觉问题', '功能问题', '同修同复验', '只复验受影响项'],
  };
  for (const id of UI_STEPS) {
    const row = stepRow(steps, id);
    const tail = uiTail(String(row.observable_result ?? ''), `steps.json 第 ${id} 项`, gaps);
    if (!tail) continue;
    if (id === 8 && !/另加设计审查角度|同批审两尺寸截图与逐项差异/u.test(tail)) gaps.push('steps.json 第 8 项缺：设计审查角度');
    for (const token of stepTokens[id]) {
      if (!tail.includes(token)) gaps.push(`steps.json 第 ${id} 项缺：${token}`);
    }
  }

  // 10. page-audit.md appends the component reuse and write-back section with
  //     the seven judgment fields, never rewriting the existing judgment text.
  if (!baselinePack) gaps.push('page-audit.md 基线读不到，无法比对');
  else if (!pack.startsWith(baselinePack)) gaps.push('page-audit.md 改前正文与原字节不同');
  else {
    const tail = pack.slice(baselinePack.length).trim();
    if (!tail) gaps.push('page-audit.md 缺组件复用与沉淀结论段');
    else {
      if (!tail.includes('组件复用与沉淀')) gaps.push('page-audit.md 缺：组件复用与沉淀');
      if (!tail.includes('目标项目根下的组件规范')) gaps.push('page-audit.md 缺：组件规范写回位置');
      if (!tail.includes('无沉淀')) gaps.push('page-audit.md 缺：无可复用组件时的记法');
      if (!tail.includes('UI 任务时')) gaps.push('page-audit.md 缺 UI 任务前提');
      if (!tail.includes('非 UI 跳过')) gaps.push('page-audit.md 缺「非 UI 跳过」');
      if (!tail.includes('缺任一项证据即未通过')) gaps.push('page-audit.md 缺「缺任一项证据即未通过」');
      for (const name of UI_SEVEN) if (!tail.includes(name)) gaps.push(`page-audit.md 缺：${name}`);
    }
  }
  const packOutOfOrder = firstOutOfOrder(baselinePack, pack);
  if (packOutOfOrder) gaps.push(`page-audit.md 基线原有行不再按序在：${packOutOfOrder.slice(0, 40)}`);

  // 11. The dependency manifest stays parseable, adds no key and keeps the
  //     frontend-testing trigger; a UI-condition note records the consumption.
  let manifest;
  try {
    manifest = yaml.load(deps);
  } catch {
    gaps.push('skill-deps.yaml 不可解析');
  }
  if (manifest && manifest.stage !== 'build-code') gaps.push('skill-deps.yaml stage 不是 build-code');
  let baselineManifest;
  try {
    baselineManifest = yaml.load(baselineDeps);
  } catch {
    gaps.push('skill-deps.yaml 基线不可解析');
  }
  if (manifest && baselineManifest) {
    if (JSON.stringify(Object.keys(manifest).sort()) !== JSON.stringify([...Object.keys(baselineManifest), 'files'].sort())) {
      gaps.push('skill-deps.yaml 新增键');
    }
    // TCR-P3-SKILL-KEY: baseline rows keep their exact key set; additional
    // current rows (P1/P3 stage skills) are allowed and are validated by the
    // skill-usage contract instead of this UI oracle.
    const currentByName = new Map(manifest.skills.map(skill => [skill.name, skill]));
    const missingBase = baselineManifest.skills.filter(skill => !currentByName.has(skill.name));
    if (missingBase.length) gaps.push(`skill-deps.yaml 缺少基线条目：${missingBase.map(skill => skill.name).join('、')}`);
    for (const base of baselineManifest.skills) {
      const current = currentByName.get(base.name);
      if (!current) continue;
      if (JSON.stringify(Object.keys(current).sort()) !== JSON.stringify(Object.keys(base).sort())) {
        gaps.push('skill-deps.yaml 条目键集合改变');
        break;
      }
    }
    const frontend = manifest.skills.filter(skill => skill.name === 'frontend-testing');
    if (frontend.length !== 1) gaps.push('skill-deps.yaml frontend-testing 条目不是唯一');
    else if (frontend[0].trigger !== 'actual_frontend_test_or_browser_visible_page_audit') {
      gaps.push('skill-deps.yaml frontend-testing trigger 被改写');
    }
    const frontendBlock = deps.split(/\n(?=  - name: )/).find(block => block.includes('name: frontend-testing')) ?? '';
    const notes = frontendBlock.split('\n').filter(line => /^\s+#/.test(line));
    if (!notes.some(note => note.includes('UI 任务') && note.includes('非 UI 跳过'))) {
      gaps.push('skill-deps.yaml 前端测试条目缺 UI 条件说明');
    }
  }

  return gaps;
}

// ORACLE-CODE-UI run-phase side: the same UI literals now live in the
// run-phase step sections. Assertions are unchanged; only the read position moves.
function checkRunPhaseUi(phase) {
  return checkPhaseQuality(
    phaseStepSection(phase, 'step-inspect-acceptance-and-ui', 'step-scan-diff'),
    phaseStepSection(phase, 'step-scan-diff', 'step-review-change')
  );
}

function checkPhaseQuality(six, seven) {
  const gaps = [];
  const step6 = uiPortion(six);
  if (!step6.includes('非 UI 跳过')) gaps.push('第 6 步缺非 UI 跳过');
  const step7 = uiPortion(seven);
  if (!step7 || !seven.includes('非 UI 却无理由跳过页面审计')) gaps.push('第 7 步缺 UI 条件或跳过依据');
  for (const token of [...VIEWPORTS, ...ENVIRONMENT, '逐项', '差异']) {
    if (!step6.includes(token)) gaps.push(`第 6 步缺：${token}`);
  }
  if (!step6.includes('偏差由用户确认')) gaps.push('第 6 步缺「偏差由用户确认」');
  if (!step6.includes('不由实现者自签')) gaps.push('第 6 步缺「不由实现者自签」');
  for (const token of QUALITY) {
    if (!`${step6}\n${step7}`.includes(token)) gaps.push(`前端质量最低判据缺：${token}`);
  }
  for (const token of WRITEBACK) if (!step7.includes(token)) gaps.push(`第 7 步缺：${token}`);
  for (const name of UI_SEVEN) if (!step7.includes(name)) gaps.push(`第 7 步缺：${name}`);
  if ([six, seven].some(text => text.includes('实现者确认偏差'))) gaps.push('偏差写成实现者自签');
  return gaps;
}

let baseline;
function originalInputs() {
  return baseline ??= {
    baselineSteps: JSON.parse(gitShow(BASELINE, STEPS)),
    baselinePack: gitShow(BASELINE, PACK),
    baselineDeps: gitShow(BASELINE, DEPS),
  };
}

describe.each(buildCodePackages())('ORACLE-CODE-UI build-code UI quality criteria $dir', pkg => {
  const fixture = () => ({
    method: pkg.method,
    design: pkg.split ? pkg.linked(pkg.step(1), 'references/ui.md', '设计判断') : uiPortion(pkg.step(1)),
    terminal: pkg.split ? (pkg.terminal().split('\n').find(line => line.startsWith('7. ')) ?? '') : pkg.audit(),
    phase: Object.fromEntries([2,3,4,5,6,7,8,9].map(id => [id, pkg.phase(id)])),
    steps: structuredClone(pkg.steps),
    pack: read(PACK),
    deps: pkg.deps,
    ...originalInputs(),
  });

  test('第 1 步读设计源、已批准原型与 build-plan 的 UI 六项', () => {
    const legal = fixture();
    const step1 = legal.design;
    expect(step1, '第 1 步缺：设计源').toContain('设计源');
    for (const name of UI_SIX) {
      expect(step1, `第 1 步缺：${name}`).toContain(name);
    }
    const gaps = checkBuildCodeUi(legal);
    expect(gaps, `ORACLE-CODE-UI 缺口：${gaps.join('；')}`).toEqual([]);
  });

  test('第 6 步按 1440×900 与 390×844 固定环境截图并记用户接受的偏差', () => {
    const step6 = phaseStepSection(read(RUN_PHASE), 'step-inspect-acceptance-and-ui', 'step-scan-diff');
    for (const token of [...VIEWPORTS, ...ENVIRONMENT]) {
      expect(step6, `第 6 步缺：${token}`).toContain(token);
    }
    expect(step6, '第 6 步缺「偏差由用户确认」').toContain('偏差由用户确认');
    expect(step6, '第 6 步缺「不由实现者自签」').toContain('不由实现者自签');
    expect(step6, '第 6 步缺「逐项」').toContain('逐项');
    expect(step6, '第 6 步缺「差异」').toContain('差异');
  });

  test('三项速度阈值带来源句，200% 缩放与读屏不可用记法写全', () => {
    const phase = read(RUN_PHASE);
    const block = `${phaseStepSection(phase, 'step-inspect-acceptance-and-ui', 'step-scan-diff')}\n${phaseStepSection(phase, 'step-scan-diff', 'step-review-change')}`;
    for (const token of QUALITY) {
      expect(block, `前端质量最低判据缺：${token}`).toContain(token);
    }
  });

  test('第 7 步写组件复用与沉淀、写回目标项目根并产出七项界面判定字段', () => {
    const legal = fixture();
    const step7 = phaseStepSection(read(RUN_PHASE), 'step-scan-diff', 'step-review-change');
    for (const token of WRITEBACK) {
      expect(step7, `第 7 步缺：${token}`).toContain(token);
    }
    for (const name of UI_SEVEN) {
      expect(step7, `第 7 步缺：${name}`).toContain(name);
    }
    expect(legal.pack, 'page-audit.md 缺「无沉淀」记法').toContain('无沉淀');
    expect(legal.pack, 'page-audit.md 缺「非 UI 跳过」').toContain('非 UI 跳过');
    expect(legal.pack, 'page-audit.md 缺 UI 任务前提').toContain('UI 任务时');
    for (const name of UI_SEVEN) {
      expect(legal.pack, `page-audit.md 缺：${name}`).toContain(name);
    }
  });

  test('第 8 步加设计审查角度、第 9 步同修同复验、终末复核对照结论', () => {
    const legal = fixture();
    expect(legal.phase[8], '第 8 步缺：设计审查').toContain('设计审查');
    expect(legal.phase[9], '第 9 步缺：同修同复验').toContain('同修同复验');
    expect(legal.terminal, '终末缺对照结论复核').toContain('对照结论');
    const gaps = checkBuildCodeUi(legal);
    expect(gaps, `ORACLE-CODE-UI 缺口：${gaps.join('；')}`).toEqual([]);
  });

  test('非 UI 步骤保留真实入口且不增 UI 动作，页面审计判据保留原有行序', () => {
    const legal = fixture();
    expect(firstOutOfOrder(legal.baselinePack, legal.pack), 'page-audit.md 基线原有行不再按序在').toBe(null);
    expect(checkBuildCodeUi(legal)).toEqual([]);
  });

  test('steps.json 只在第 1、6–9 步使用 UI 条件句，不新增 UI 键', () => {
    const legal = fixture();
    const conditional = legal.steps.steps.filter(row => row.observable_result.includes('UI 任务时'));
    expect(conditional.map(row => row.step_id)).toEqual(UI_STEPS);
    for (const row of conditional) expect(row.observable_result).toMatch(/UI 任务时[^。]*非 UI 跳过。/u);
    expect(checkBuildCodeUi(legal)).toEqual([]);
  });

  test('第 8、9 步和终末缺规定动作时，其他步骤的同名内容不能补足', () => {
    const legal = fixture();
    const changed = structuredClone(legal);
    changed.phase[8] = changed.phase[8].replaceAll('设计审查', '');
    changed.phase[9] = changed.phase[9].replaceAll('同修同复验', '');
    changed.terminal = changed.terminal.replaceAll('对照结论', '');
    expect(checkBuildCodeUi(changed)).toEqual(expect.arrayContaining([
      '第 8 步缺：设计审查角度', '第 9 步缺：同修同复验', '终末缺 UI 对照结论复核',
    ]));
  });

  test('内存副本删「390×844」，检查函数必须报缺该尺寸', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replaceAll('390×844', '');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '第 6 步缺：390×844'), `缺口：${gaps.join('；')}`).toBe(true);
    expect(checkRunPhaseUi(legal), '原字节不被反例污染').toEqual([]);
  });

  test('内存副本加一句「实现者确认偏差」，检查函数必须报偏差自签', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replace('偏差由用户确认', '实现者确认偏差');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '偏差写成实现者自签'), `缺口：${gaps.join('；')}`).toBe(true);
    expect(missing(gaps, '第 6 步缺「偏差由用户确认」'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本删「逐项写通过、差异」，第 6 步断言必须变红', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replaceAll('逐项写通过、差异', '');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '第 6 步缺：逐项'), `缺口：${gaps.join('；')}`).toBe(true);
    expect(missing(gaps, '第 6 步缺：差异'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本删「可访问名非空」，检查函数必须报缺该句', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replaceAll('可访问名非空', '');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '前端质量最低判据缺：可访问名非空'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本删「无横向滚动」，检查函数必须报缺该句', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replaceAll('无横向滚动', '');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '前端质量最低判据缺：无横向滚动'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本从七项界面判定字段删「状态所有者」，检查函数必须报缺', () => {
    const legal = read(RUN_PHASE);
    const changed = legal.replaceAll('状态所有者', '');
    expect(changed).not.toBe(legal);
    const gaps = checkRunPhaseUi(changed);
    expect(missing(gaps, '第 7 步缺：状态所有者'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本删 page-audit.md「目标项目根下的组件规范」，检查函数必须报缺写回位置', () => {
    const legal = fixture();
    const changed = { ...legal, pack: legal.pack.replaceAll('目标项目根下的组件规范', '') };
    expect(changed.pack).not.toBe(legal.pack);
    const gaps = checkBuildCodeUi(changed);
    expect(missing(gaps, 'page-audit.md 缺：组件规范写回位置'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本删一行原有非 UI 正文，基线比对必须变红', () => {
    const legal = fixture();
    const step2 = stepSection(legal.method, 2);
    expect(step2, '第 2 步基线可定位').toBeTruthy();
    const firstLine = step2.split('\n').find(line => line.trim() !== '');
    const changed = { ...legal, method: legal.method.replace(firstLine, '') };
    expect(changed.method).not.toBe(legal.method);
    const gaps = checkBuildCodeUi(changed);
    expect(missing(gaps, '第 2 步非 UI 任务多出动作'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本给非 UI 步骤新增一行不带 UI 前提的动作，必须报「非 UI 任务多出动作」', () => {
    const legal = fixture();
    const step3 = stepSection(legal.method, 3);
    expect(step3, '第 3 步基线可定位').toBeTruthy();
    const changed = { ...legal, method: legal.method.replace(step3, `${step3.trimEnd()}\n补一张 390 宽截图。\n`) };
    expect(changed.method).not.toBe(legal.method);
    const gaps = checkBuildCodeUi(changed);
    expect(missing(gaps, '第 3 步非 UI 任务多出动作'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本改动 steps.json 原有字句，去掉追加句后的比对必须变红', () => {
    const legal = fixture();
    const changed = structuredClone(legal);
    const row = changed.steps.steps.find(step => step.step_id === 1);
    row.observable_result = row.observable_result.replace('当前spec', '当前规格');
    expect(row.observable_result).not.toBe(stepRow(legal.steps, 1).observable_result);
    const gaps = checkBuildCodeUi(changed);
    expect(missing(gaps, 'steps.json 第 1 项 非 UI 路径与原句不逐字相同'), `缺口：${gaps.join('；')}`).toBe(true);
  });

  test('内存副本给 steps.json 新增一个键，键集合比对必须变红', () => {
    const legal = fixture();
    const changed = structuredClone(legal);
    changed.steps.steps.find(step => step.step_id === 1).design_screen = 'components.md';
    const gaps = checkBuildCodeUi(changed);
    expect(missing(gaps, 'steps.json 第 1 项键集合改变'), `缺口：${gaps.join('；')}`).toBe(true);
  });
});
