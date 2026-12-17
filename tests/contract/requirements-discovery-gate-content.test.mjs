// ORACLE-P29-ACTIONS / ORACLE-P29-IDENTITY / ORACLE-P29-CONFIRMATION / ORACLE-P29-COVERAGE
// Phase card: specs/clean-architecture-planning-verify-20261212/phases/P29-requirements-discovery-gate.md
// 目标合同：deny 四类假动作（4 条卡、组级答复、空草图、自造答复），八动作各有点名缺口，
// 17 行缺一行即停，S1–S8 结论可解析。断言先于实现写死；改实现不收窄本文件。
// 结构面 only：不证明动作真由人做过、不证明答复来自用户。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test, expect } from 'vitest';

const checker = await import('../../tools/cli/check-stage-steps.mjs');
const reader = await import('../../runtime/stage/requirements-gate-evidence.mjs');

const sha256 = value => createHash('sha256').update(value).digest('hex');
const TASK_ID = 'p29-gate-fixture';
const NEW_TASK = { created_at: '2026-12-15T00:00:00.000Z' };

function makeSite() {
  const root = mkdtempSync(join(tmpdir(), 'p29-gate-'));
  const work = join(root, 'work');
  const task = join(root, 'tasks', TASK_ID);
  const materials = join(work, 'specs', TASK_ID);
  for (const dir of [work, task, materials]) mkdirSync(dir, { recursive: true });
  // 材料根必须属于当前任务的 workspace_root（solutionResearchGateGaps 的身份门）。
  execFileSync('git', ['init', '-q'], { cwd: work });
  execFileSync('git', ['-c', 'user.email=p29@example.com', '-c', 'user.name=p29', 'commit', '-q', '--allow-empty', '-m', 'fixture'], { cwd: work });
  const put = (base, rel, body) => {
    const file = join(base, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof body === 'string' ? body : JSON.stringify(body));
  };
  const api = {
    root, work, task, materials,
    putTask: (rel, body) => put(task, rel, body),
    putMaterial: (rel, body) => put(materials, rel, body),
    readTask: rel => readFileSync(join(task, rel), 'utf8'),
    readMaterial: rel => readFileSync(join(materials, rel), 'utf8'),
    editTask: (rel, updater) => writeFileSync(join(task, rel), updater(readFileSync(join(task, rel), 'utf8'))),
    editMaterial: (rel, updater) => writeFileSync(join(materials, rel), updater(readFileSync(join(materials, rel), 'utf8'))),
    appendTask: (rel, body) => writeFileSync(join(task, rel), `${readFileSync(join(task, rel), 'utf8')}\n${body}`),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
  api.putTask('task.json', { schema_version: '1.0.0', task_id: TASK_ID, project_name: 'fixture', created_at: NEW_TASK.created_at, workspace_root: work, target_repo_root: work, activation_cohort: 'post' });
  api.putTask('facts.jsonl', '');
  return api;
}

function sourceRow(index, klass) {
  const evidence = klass === '外部调研' ? '2026-12-15-001 §7' : '`quality/evidence/raw-requirements/words.md`';
  return `| S${index} | ${klass} | 适用：夹具逐类在场 | ${evidence} |`;
}

// 完整好夹具：42 条需求、42 条逐条确认、四件意图、四档问题、13 条约束双向账、
// 17 行表、S1–S8 未命中、research 先于确认。
function makeGoodSite({ requirements = 42 } = {}) {
  const site = makeSite();
  const scopeFile = { schema_version: '1.0.0', source: 'ask_user_question', task: TASK_ID, question: '范围是否全部承接？', answers: [{ id: 'scope', selected: ['全部承接'] }] };
  const scopeBody = JSON.stringify(scopeFile);
  site.putTask('quality/evidence/decision-log-refs/talk/scope-answer.json', scopeBody);
  const scopeSha = sha256(scopeBody);

  site.putTask('quality/evidence/decision-log-refs/talk/tier-question.json', {
    schema_version: '1.0.0', source: 'ask_user_question', task: TASK_ID,
    question: '这次是普通、小改动、复杂，还是规划？', answers: [{ id: 'task_tier', selected: ['复杂'] }],
  });
  site.putTask('quality/evidence/raw-requirements/words.md', '# 用户原话\n\n- 夹具原话。\n');
  site.putTask('quality/evidence/research/fixture-research.md', '# 需求调研\n\n## 逐条结论\n\n- 结论 1：来源清单十类在场。\n- 被排除结论：旧判据只数文件。理由：本轮改为逐动作读产物。\n');
  site.putTask('quality/evidence/sketch-v1.md', '# 草图 v1\n\n四件意图逐条确认后展示。\n');
  site.putTask('quality/evidence/answer-v1.md', '认可 v1 当稿。\n');
  site.putTask('quality/evidence/budget-approval.md', '用户批准预算例外的原话。\n');
  site.putTask('quality/evidence/constraints.md', '# 13 条执行约束\n\n' + Array.from({ length: 13 }, (_, index) => `- C-${String(index + 1).padStart(2, '0')} 执行约束`).join('\n') + '\n');

  // display：42 条需求，每条四件意图。
  const display = ['# 意图翻译'];
  for (let index = 1; index <= requirements; index += 1) {
    display.push(`#### 需求 ${index}：夹具需求 ${index}`, '- 根本问题：根问题', '- 什么才算真被解决：可验证结果', '- 理解错的样子：误认成形式检查', '- 预期方案：逐条机器判', '');
  }
  site.putTask('quality/evidence/breakdown/fixture-display.md', `${display.join('\n')}\n`);

  // 逐条确认批次 + 问题项 + 唯一答复文件。
  const items = [];
  const confirmations = [];
  for (let index = 1; index <= requirements; index += 1) {
    items.push({ id: `req-${index}`, requirement: index, question: `需求 ${index} 的四件意图是否准确？` });
    const answerBody = JSON.stringify({ requirement: index, selected: ['准确'] });
    site.putTask(`quality/evidence/decision-log-refs/talk/answers/req-${index}.json`, answerBody);
    confirmations.push({
      requirement: index,
      question_ref: 'quality/evidence/decision-log-refs/talk/questions.json',
      questionItemId: `req-${index}`,
      answer_ref: `quality/evidence/decision-log-refs/talk/answers/req-${index}.json`,
      answer_sha256: sha256(answerBody),
      source: 'ask_user_question',
      answered_at: '2026-12-15T00:10:00.000Z',
    });
  }
  site.putTask('quality/evidence/decision-log-refs/talk/questions.json', { schema_version: '1.0.0', source: 'ask_user_question', task: TASK_ID, items });
  site.putTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', { schema: 'intent-confirmations.v1', task_id: TASK_ID, source: 'ask_user_question', requirements: confirmations });

  // 交接包：§1 十类、§3 范围、§4 逐条、§5 歧义、§6 范围、§7 排除、§8 三数。
  site.putMaterial('decision-log.md', [
    '# 夹具决策日志', '',
    '## 级别与路线', '',
    '- 用户选择：复杂',
    '- 原 ref：`quality/evidence/decision-log-refs/talk/tier-question.json`', '',
    '## 需求发现与交接', '',
    '| 检查点 | 状态 | 已用分钟 | 用户问答轮次 | 外部调用 | 图查询 | 放行/停手 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    '| 1 来源清单 | 已写 | 10 | 0 | 0 | 0 | 放行 |',
    '| 2 内外部调研 | 已完成 | 20 | 0 | 1 | 0 | 放行 |',
    '| 3 歧义登记 | 已写 | 5 | 0 | 0 | 0 | 放行 |',
    '| 4 用户答复 | 已答 | 5 | 1 | 0 | 0 | 放行 |',
    '| 5 范围确认 | 已答 | 5 | 1 | 0 | 0 | 放行 |',
    '| 6 交接包 | active | 10 | 0 | 0 | 0 | 放行 |',
    '| 7 独立分母 | active | 10 | 0 | 0 | 0 | 放行 |',
    '| 8 比对与覆盖 | 已写 | 10 | 0 | 1 | 0 | 放行 |', '',
    '## 方案调研与确认', '',
    '- **题面**：把需求逐条确认接进闸。',
    '- **研究原件**：`quality/evidence/research/fixture-research.md`',
    '- **候选与取舍**：A 直读文件（已选）；B 另建脚本（未选）',
    '- **草图展示**：`quality/evidence/sketch-v1.md`',
    '- **展示版本**：v1',
    '- **当稿版本**：v1',
    '- **用户原答**：`quality/evidence/answer-v1.md`',
    '- **结论**：认可当稿', '',
  ].join('\n'));

  const handoff = [
    '# 需求交接包', '',
    '- producer_id: handoff-writer',
    '- read_denominator: no',
    '- scope_answer_ref: quality/evidence/decision-log-refs/talk/scope-answer.json',
    `- scope_answer_sha256: ${scopeSha}`,
    '- intent_scheme_version: 2026-12-15.v1',
    '- status: active',
    '- constraint_source: quality/evidence/constraints.md', '',
    '## §1 来源表', '',
    '| # | 类别 | 适用/不适用与理由 | 一条可打开的证据 |',
    '| --- | --- | --- | --- |',
    ...['全部用户原话', '两份复盘报告', 'PRD', '任务卡', '旧决策与确认件', '前置任务交付', '代码与规范', '知识图', '外部调研', '上一轮根因账']
      .map((klass, index) => sourceRow(index + 1, klass)),
    '', '## §2 调研结论', '',
    '- 结论 1：来源清单十类在场，逐条结论可回读。',
    '- 被排除结论：旧判据只数文件；理由见 research。', '',
    '## §3 范围答复', '',
    '- 用户选择：全部承接',
    '- 原 ref：`quality/evidence/decision-log-refs/talk/scope-answer.json`', '',
    '## §4 需求全集', '',
    '- 13 条执行约束 C-01–C-13 全部进入分母。', '',
    '| ID | 需求一句 | 来源 | 依赖 |',
    '| --- | --- | --- | --- |',
    ...Array.from({ length: requirements }, (_, index) => `| ${index + 1} | 夹具需求 ${index + 1} | quality/evidence/raw-requirements/words.md#L${index + 1} | — |`),
    '', '## §5 歧义清单', '',
    '| Q | 问题 | 谁能答 | 已查 | 状态 |',
    '| --- | --- | --- | --- | --- |',
    '| Q1 | 夹具歧义 | 用户 | 已查命令与读数 | 已答 |', '',
    '## §6 范围与影响', '',
    '- 代码：tools/cli/check-stage-steps.mjs',
    '- 测试：tests/contract/requirements-discovery-gate-content.test.mjs', '',
    '## §7 明确排除项', '',
    '- 无', '',
    '## §8 覆盖双向差集', '',
    `- 全局分母：${requirements}`,
    `- 本包切片：${requirements}`,
    '- 引用或不承接：0',
    '- 差集：∅', '',
  ].join('\n');
  site.putTask('quality/evidence/requirements/fixture-requirements-handoff.md', handoff);

  // 独立分母：producer 不同、不读包结论、同版本、active、INT 条数 = N。
  const denominator = [
    '# 独立分母', '', '```text',
    'producer_id: denominator-writer',
    'read_packet_conclusions: no',
    'intent_scheme_version: 2026-12-15.v1',
    'status: active',
    '```', '',
    '- 13 条执行约束 C-01–C-13 全部独立重算。', '',
    '## 条目', '',
    ...Array.from({ length: requirements }, (_, index) => `| INT-SRC-01-${String(index + 1).padStart(3, '0')} | 逐字意图 ${index + 1} |`),
    '',
  ].join('\n');
  site.putTask('quality/evidence/requirements/fixture-requirements-denominator.md', denominator);

  // 覆盖核对：17 行 + S1–S8 + 空差集 + 两条 sha。
  const coverage = [
    '# 覆盖核对', '',
    '- 双输入：',
    `  - 交接包：\`quality/evidence/requirements/fixture-requirements-handoff.md\`，sha256 \`${'a'.repeat(64)}\``,
    `  - 独立分母：\`quality/evidence/requirements/fixture-requirements-denominator.md\`，sha256 \`${'b'.repeat(64)}\``, '',
    '## 一、17 行报告', '',
    '| 行 | 承接/排除 | 证据路径 |',
    '| --- | --- | --- |',
    ...Array.from({ length: 17 }, (_, index) => {
      const keys = ['规划缺口 1', '规划缺口 2', '规划缺口 3', '规划缺口 4', '规划缺口 5', '规划缺口 6', '规划缺口 7', '规划缺口 8',
        '交付质量 A', '交付质量 B', '交付质量 C', '交付质量 D', '交付质量 E', '交付质量 F', '交付质量 G', '交付质量 H', 'L28'];
      return `| ${keys[index]} | 承接 | \`quality/evidence/research/fixture-research.md\` |`;
    }),
    '', '## 二、S1–S8 结论', '',
    '| 项 | 结论 | 依据 |',
    '| --- | --- | --- |',
    ...['S1 等数量替换', 'S2 删一条适用来源', 'S3 删同一来源内一条意图', 'S4 分母缺失、不可读或 status 不是 active',
      'S5 包与分母同源', 'S6 版本过期', 'S7 预算超限', 'S8 内容类、报告行或根因账处置无有效依据']
      .map(item => `| ${item} | 未命中 | 夹具读数 |`),
    '', '## 三、差异清单', '',
    '- 差集：∅', '',
  ].join('\n');
  site.putTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', coverage);
  return site;
}

function gate(site, options = {}) {
  return checker.requirementsDiscoveryGateGaps({ taskPath: site.task, materialRoot: site.materials, ...options });
}

const joined = list => list.join('\n');

describe('ORACLE-P29-ACTIONS 八动作逐项读取、声明步出口与具名缺口', () => {
  test('the complete fixture passes and a legacy task skips content judging', () => {
    const site = makeGoodSite();
    try {
      expect(gate(site), '完整好夹具必须退 0').toEqual([]);
      // 启用日只对新任务生效：旧 created_at 走旧四件并保留 legacy: true。
      site.putTask('task.json', { schema_version: '1.0.0', task_id: TASK_ID, project_name: 'fixture', created_at: '2026-12-01T00:00:00.000Z', workspace_root: site.work, target_repo_root: site.work });
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('## §1 来源表', '## 来源表'));
      expect(gate(site), '存量任务不追改内容判据').toEqual([]);
    } finally { site.cleanup(); }
  });

  test('a small-route task is not forced through the fixed 17-row table or the 13 C constraints', () => {
    const site = makeGoodSite();
    try {
      // v2 template shape: the level is a `###` subsection inside `## 1. 入口`.
      site.editMaterial('decision-log.md', text => text.replace('## 级别与路线', '## 1. 入口\n\n### 级别与路线'));
      site.editMaterial('decision-log.md', text => text.replace('- 用户选择：复杂', '- 用户选择：小改动'));
      rmSync(join(site.task, 'quality/evidence/requirements/fixture-requirements-coverage-check.md'));
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text
        .replace('- constraint_source: quality/evidence/constraints.md\n', '')
        .replace('- 13 条执行约束 C-01–C-13 全部进入分母。\n', ''));
      site.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text
        .replace('- 13 条执行约束 C-01–C-13 全部独立重算。\n', ''));
      expect(gate(site), 'small 档不再要求固定 17 行表或 C 集合').toEqual([]);
      // The relaxation is level-scoped: the same materials on the complex route
      // must still stop at the missing coverage report.
      site.editMaterial('decision-log.md', text => text.replace('- 用户选择：小改动', '- 用户选择：复杂'));
      expect(joined(gate(site)), '复杂档仍要求覆盖核对').toContain('没有 *-coverage-check.md（覆盖核对）');
    } finally { site.cleanup(); }
  });

  test('deleting any of actions 1–6 names that action', () => {
    const cases = [
      ['action-1', site => site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/## §1 来源表[\s\S]*?## §2/, '## §2')), 1],
      ['action-2', site => rmSync(join(site.task, 'quality/evidence/research'), { recursive: true, force: true }), 2],
      ['action-3', site => site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/## §5 歧义清单[\s\S]*?## §6/, '## §6')), 3],
      ['action-4', [site => site.editTask('quality/evidence/decision-log-refs/talk/tier-question.json', () => JSON.stringify({ schema_version: '1.0.0', source: 'ask_user_question', task: TASK_ID, question: '这次是普通、小改动、复杂，还是规划？' })),
        site => site.editTask('quality/evidence/decision-log-refs/talk/scope-answer.json', () => JSON.stringify({ source: 'ask_user_question' }))], 4],
      ['action-5', site => site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/- scope_answer_sha256: [0-9a-f]+/, '- scope_answer_sha256: deadbeef')), 5],
      ['action-6', site => site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- status: active', '- status: draft')), 6],
    ];
    for (const [label, mutate, action] of cases) {
      const site = makeGoodSite();
      try {
        const mutations = Array.isArray(mutate) ? mutate : [mutate];
        for (const apply of mutations) apply(site);
        const gaps = gate(site);
        expect(joined(gaps), `${label} 必须点名闸动作 ${action}`).toContain(`闸动作 ${action}`);
      } finally { site.cleanup(); }
    }
  });

  test('a missing source class, a missing task.json and a missing config each stay red', () => {
    const site = makeGoodSite();
    try {
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('| S3 | PRD | 适用：夹具逐类在场 | `quality/evidence/raw-requirements/words.md` |\n', ''));
      expect(joined(gate(site)), '十类缺一类').toContain('闸动作 1');
    } finally { site.cleanup(); }
    const missingTask = makeGoodSite();
    try {
      rmSync(join(missingTask.task, 'task.json'));
      expect(joined(gate(missingTask)), '缺 task.json 不许静默走旧判据').toContain('任务清单不可读');
    } finally { missingTask.cleanup(); }
    const missingConfig = makeGoodSite();
    try {
      const gaps = gate(missingConfig, { repoRoot: missingConfig.root });
      expect(joined(gaps), '缺 config 不许静默走旧判据').toContain('闸配置不可读');
    } finally { missingConfig.cleanup(); }
  });

  test('strict mode bypasses the activation date and reads content on a legacy task', () => {
    const site = makeGoodSite();
    try {
      site.putTask('task.json', { schema_version: '1.0.0', task_id: TASK_ID, project_name: 'fixture', created_at: '2026-12-01T00:00:00.000Z', workspace_root: site.work, target_repo_root: site.work });
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/## §1 来源表[\s\S]*?## §2/, '## §2'));
      expect(gate(site), '存量任务非 strict 只走旧四件').toEqual([]);
      const strict = joined(gate(site, { strict: true }));
      expect(strict, 'strict 绕过启用日读内容').toContain('闸动作 1');
    } finally { site.cleanup(); }
  });

  test('the declared step exit judges the same gate on --step=1 (complex) and --step=4', () => {
    const site = makeGoodSite();
    try {
      const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: site.work, encoding: 'utf8' }).trim();
      const run = () => checker.runStageStepsCheck({
        taskPath: site.task, materialRoot: site.materials, repoRoot: process.cwd(),
        stage: 'make-decision', step: 1, card: true, commit,
      });
      const good = JSON.stringify(run());
      expect(good, '完整夹具的声明步出口不新增闸缺口').not.toContain('声明步出口的需求发现闸未过');
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/## §1 来源表[\s\S]*?## §2/, '## §2'));
      const bad = JSON.stringify(run());
      expect(bad, '第 1 步出口也判同一闸').toContain('声明步出口的需求发现闸未过');
      expect(bad).toContain('闸动作 1');
      const step4 = checker.runStageStepsCheck({
        taskPath: site.task, materialRoot: site.materials, repoRoot: process.cwd(),
        stage: 'make-decision', step: 4, card: true, commit,
      });
      expect(JSON.stringify(step4), '第 4 步读回也判同一闸').toContain('闸动作 1');
    } finally { site.cleanup(); }
  });
});

describe('ORACLE-P29-IDENTITY 分母身份、13 条约束双向账与退役预算停点', () => {
  test('same producer, packet conclusions and version drift are red', () => {
    const cases = [
      ['same-producer', site => site.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text.replace('producer_id: denominator-writer', 'producer_id: handoff-writer')), 'S5'],
      ['packet-read', site => site.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text.replace('read_packet_conclusions: no', 'read_packet_conclusions: yes')), 'S5'],
      ['version', site => site.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text.replace('intent_scheme_version: 2026-12-15.v1', 'intent_scheme_version: 2026-12-14.v1')), 'S6'],
      ['both-missing-c07', site => {
        site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('C-01–C-13', 'C-01–C-06、C-08–C-13'));
        site.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text.replace('C-01–C-13', 'C-01–C-06、C-08–C-13'));
      }, 'S8'],
    ];
    for (const [label, mutate, code] of cases) {
      const site = makeGoodSite();
      try {
        mutate(site);
        const gaps = gate(site);
        expect(joined(gaps), `${label} 必须点名 ${code}`).toContain(code);
      } finally { site.cleanup(); }
    }
  });

  const padLargeHandoff = site => {
    for (let index = 1; index <= 22; index += 1) {
      site.putTask(`quality/evidence/appendix/note-${String(index).padStart(2, '0')}.md`, `# 附录读数 ${index}\n\n逐条来源读数与意图锚点记录。\n`);
    }
    const appendix = ['## §9 附录与逐条读数'];
    for (let index = 1; index <= 165; index += 1) {
      const ref = index <= 22 ? ` \`quality/evidence/appendix/note-${String(index).padStart(2, '0')}.md\`` : '';
      appendix.push(`- 第 ${index} 项来源与意图核对读数已归档，不删来源。${ref}`);
    }
    site.appendTask('quality/evidence/requirements/fixture-requirements-handoff.md', appendix.join('\n'));
  };

  test('a 250-line handoff referencing 22 evidence files without budget_exception_ref passes', () => {
    const site = makeGoodSite();
    try {
      padLargeHandoff(site);
      const text = site.readTask('quality/evidence/requirements/fixture-requirements-handoff.md');
      expect(text.split('\n').length).toBeGreaterThanOrEqual(250);
      expect(text).not.toContain('budget_exception_ref');
      expect(gate(site), '250 行、22 个证据文件、无预算例外的交接包必须退 0').toEqual([]);
      const model = reader.requirementsGateEvidence({ taskPath: site.task, materialRoot: site.materials });
      expect(model.handoff.head.budget_exception_ref).toBeUndefined();
    } finally { site.cleanup(); }
  });

  test('omitting one original requirement from §4 or from the denominator is still rejected', () => {
    const missingSlice = makeGoodSite();
    try {
      padLargeHandoff(missingSlice);
      missingSlice.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('| 42 | 夹具需求 42 | quality/evidence/raw-requirements/words.md#L42 | — |\n', ''));
      const gaps = joined(gate(missingSlice));
      expect(gaps, '250 行交接包漏一条 §4 需求仍按动作 7 拒绝').toContain('闸动作 7');
      expect(gaps).toContain('42');
    } finally { missingSlice.cleanup(); }

    const missingDenominator = makeGoodSite();
    try {
      padLargeHandoff(missingDenominator);
      missingDenominator.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => text.replace('| INT-SRC-01-042 | 逐字意图 42 |\n', ''));
      const gaps = joined(gate(missingDenominator));
      expect(gaps, '250 行交接包漏一条分母 INT 仍按动作 7 拒绝').toContain('闸动作 7');
      expect(gaps).toContain('41');
    } finally { missingDenominator.cleanup(); }
  });

  test('N/M/K drift, a 4-row packet with self-consistent numbers and an M mismatch are red', () => {
    const site = makeGoodSite();
    try {
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- 全局分母：42\n- 本包切片：42\n- 引用或不承接：0', '- 全局分母：100\n- 本包切片：80\n- 引用或不承接：30'));
      expect(joined(gate(site)), 'N≠M+K').toContain('闸动作 7');
    } finally { site.cleanup(); }

    const cards = makeGoodSite({ requirements: 4 });
    try {
      cards.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text =>
        text.replace(/- 全局分母：4\n- 本包切片：4\n- 引用或不承接：0/, '- 全局分母：313\n- 本包切片：4\n- 引用或不承接：309'));
      // 分母仍是 313 条；§7 补 309 条引用行让 N/M/K 数字自洽。
      const denominatorEntries = Array.from({ length: 309 }, (_, index) => `| INT-SRC-01-${String(index + 1).padStart(3, '0')} | 逐字意图 ${index + 1} |`);
      for (let index = 4; index < 313; index += 1) {
        const value = String(index + 1).padStart(3, '0');
        if (!denominatorEntries.some(line => line.includes(`INT-SRC-01-${value}`))) denominatorEntries.push(`| INT-SRC-01-${value} | 逐字意图 ${index + 1} |`);
      }
      cards.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text =>
        text.replace(/(## 条目\n\n)[\s\S]*$/, `$1${[...new Set(denominatorEntries)].join('\n')}\n`));
      const exclusions = Array.from({ length: 309 }, (_, index) => `- 引用项 ${index + 1}：由前置任务承接`);
      cards.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- 无', exclusions.join('\n')));
      // 差集 240 条，但 N=M+K 且差集写 ∅：4 条卡不得当需求全集。
      const diffs = Array.from({ length: 240 }, (_, index) => `${index + 1}. 差集项 ${index + 1}：分母有、交接包未承`);
      cards.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text =>
        text.replace('- 差集：∅', diffs.join('\n')));
      const gaps = gate(cards);
      expect(joined(gaps), '4 条卡自洽账仍必须红并点名动作 8').toContain('闸动作 8');
    } finally { cards.cleanup(); }

    const mismatch = makeGoodSite({ requirements: 79 });
    try {
      mismatch.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- 本包切片：79', '- 本包切片：80'));
      expect(joined(gate(mismatch)), 'M 声明与实际行数不符').toContain('闸动作 7');
    } finally { mismatch.cleanup(); }
  });

  test('a 250-line packet without budget_exception_ref passes and historical refs stay read-only metadata', () => {
    const site = makeGoodSite();
    try {
      padLargeHandoff(site);
      expect(site.readTask('quality/evidence/requirements/fixture-requirements-handoff.md').split('\n').length).toBeGreaterThanOrEqual(250);
      expect(gate(site), '无 budget_exception_ref 的 250 行交接包必须退 0').toEqual([]);
      // 历史 budget_exception_ref 只读进 head，不核可读性、不作放行条件。
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- status: active', '- status: active\n- budget_exception_ref: quality/evidence/historical-moved-approval.md'));
      site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text =>
        text.replace('| S7 预算超限 | 未命中 | 夹具读数 |', '| S7 预算超限 | 命中，已处置：`quality/evidence/historical-moved-approval.md` | 历史批准记录 |'));
      expect(gate(site), '历史 budget_exception_ref 指向已移动文件也不触发 S7 预算闸').toEqual([]);
      const model = reader.requirementsGateEvidence({ taskPath: site.task, materialRoot: site.materials });
      expect(model.handoff.head.budget_exception_ref).toBe('quality/evidence/historical-moved-approval.md');
      expect(model.constraintSource.keys).toHaveLength(13);
      expect(model.constraintSource.keys[0]).toBe('C-01');
      expect(model.constraintSource.keys[12]).toBe('C-13');
    } finally { site.cleanup(); }
  });
});

describe('ORACLE-P29-CONFIRMATION 逐条确认、四件意图、档位四档与顺序', () => {
  const partial = site => {
    site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', () => JSON.stringify({
      schema: 'intent-confirmations.v1', task_id: TASK_ID, source: 'ask_user_question',
      requirements: [1, 2, 3, 4].map(index => ({
        requirement: index,
        question_ref: 'quality/evidence/decision-log-refs/talk/questions.json',
        questionItemId: `req-${index}`,
        answer_ref: `quality/evidence/decision-log-refs/talk/answers/req-${index}.json`,
        answer_sha256: sha256(JSON.stringify({ requirement: index, selected: ['准确'] })),
        source: 'ask_user_question',
        answered_at: '2026-12-15T00:10:00.000Z',
      })),
    }));
  };

  test('a 4-entry packet names the missing requirements, and a group reply never advances', () => {
    const site = makeGoodSite();
    try {
      partial(site);
      const gaps = joined(gate(site));
      expect(gaps).toContain('intent_confirmation');
      expect(gaps).toContain('需求 5');
      const group = makeGoodSite();
      try {
        group.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
          const parsed = JSON.parse(text);
          parsed.requirements = [{ requirements: [1, 2, 3, 4], source: 'ask_user_question', answered_at: '2026-12-15T00:10:00.000Z' }];
          return JSON.stringify(parsed);
        });
        expect(joined(gate(group)), '组级答复不能推进').toContain('组级答复');
      } finally { group.cleanup(); }
    } finally { site.cleanup(); }
  });

  test('reused answers, self-authored sources, missing intent pieces and bad bindings are red', () => {
    const cases = [
      ['reuse-answer', site => site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements[1].answer_ref = parsed.requirements[0].answer_ref;
        return JSON.stringify(parsed);
      }), 'answer_ref 被多条需求复用'],
      ['self-source', site => site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements[0].source = 'self';
        return JSON.stringify(parsed);
      }), 'source'],
      ['missing-intent', site => site.editTask('quality/evidence/breakdown/fixture-display.md', text => text.replace('- 理解错的样子：误认成形式检查\n', '').replace(/#### 需求 2：夹具需求 2[\s\S]*?(?=#### 需求 3)/, match => match.replace('- 理解错的样子：误认成形式检查\n', ''))), '需求 2 缺意图件'],
      ['bad-question-ref', site => site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements[0].question_ref = 'quality/evidence/decision-log-refs/talk/no-such.json';
        return JSON.stringify(parsed);
      }), 'question_ref'],
      ['answer-to-other', site => {
        site.putTask('quality/evidence/decision-log-refs/talk/answers/req-1.json', JSON.stringify({ requirement: 2, selected: ['准确'] }));
      }, '指向需求 2'],
    ];
    for (const [label, mutate, expected] of cases) {
      const site = makeGoodSite();
      try {
        mutate(site);
        expect(joined(gate(site)), `${label} 必须红并点名`).toContain(expected);
      } finally { site.cleanup(); }
    }
  });

  test('tier four options, a missing choice line and a missing research report are red', () => {
    const noChoice = makeGoodSite();
    try {
      noChoice.editMaterial('decision-log.md', text => text.replace('- 用户选择：复杂\n', ''));
      expect(joined(gate(noChoice)), '没问档位').toContain('没问档位');
    } finally { noChoice.cleanup(); }

    const noRef = makeGoodSite();
    try {
      noRef.editMaterial('decision-log.md', text => text.replace('- 原 ref：`quality/evidence/decision-log-refs/talk/tier-question.json`\n', ''));
      expect(joined(gate(noRef)), '档位没有原 ref').toContain('原 ref');
    } finally { noRef.cleanup(); }

    const twoOptions = makeGoodSite();
    try {
      twoOptions.editTask('quality/evidence/decision-log-refs/talk/tier-question.json', () => JSON.stringify({ source: 'ask_user_question', question: '这次是普通还是复杂？', answers: [{ id: 'task_tier', selected: ['复杂'] }] }));
      const gaps = joined(gate(twoOptions));
      expect(gaps).toContain('小改动');
      expect(gaps).toContain('规划');
    } finally { twoOptions.cleanup(); }

    const noResearch = makeGoodSite();
    try {
      rmSync(join(noResearch.task, 'quality/evidence/research'), { recursive: true, force: true });
      expect(joined(gate(noResearch)), '未调研先确认').toContain('未调研先确认');
    } finally { noResearch.cleanup(); }
  });

  test('an incomplete batch beside 认可当稿 is stopped by the solution gate as 先意图后草图', () => {
    const site = makeGoodSite();
    try {
      site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements = parsed.requirements.slice(0, 4);
        return JSON.stringify(parsed);
      });
      const gaps = checker.solutionResearchGateGaps({ taskPath: site.task, materialRoot: site.materials });
      expect(joined(gaps), '逐条确认未完成不得认可草图').toContain('先意图后草图');
    } finally { site.cleanup(); }
  });

  test('test_simulated and test_e2e are marked E2E routes while unknown sources stay red', () => {
    for (const source of ['test_simulated', 'test_e2e']) {
      const site = makeGoodSite();
      try {
        site.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
          const parsed = JSON.parse(text);
          parsed.requirements = parsed.requirements.map(entry => ({ ...entry, source }));
          return JSON.stringify(parsed);
        });
        expect(gate(site), `source=${source} 是测试路线，不判红`).toEqual([]);
        const route = reader.intentConfirmationTestRoute({ taskPath: site.task, materialRoot: site.materials });
        expect(route.testRoute).toBe(true);
        expect(route.testSources).toEqual([source]);
        expect(route.requirements).toHaveLength(42);
        expect(route.limit).toContain('E2E');
      } finally { site.cleanup(); }
    }

    const real = makeGoodSite();
    try {
      expect(gate(real), 'ask_user_question 行为不变').toEqual([]);
      expect(reader.intentConfirmationTestRoute({ taskPath: real.task, materialRoot: real.materials }).testRoute).toBe(false);
    } finally { real.cleanup(); }

    const fake = makeGoodSite();
    try {
      fake.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements[0].source = 'fake_source';
        return JSON.stringify(parsed);
      });
      const gaps = joined(gate(fake));
      expect(gaps, 'fake_source 仍红并点名').toContain('source');
      expect(gaps).toContain('fake_source');
      expect(reader.intentConfirmationTestRoute({ taskPath: fake.task, materialRoot: fake.materials }).testRoute).toBe(false);
    } finally { fake.cleanup(); }
  });
});

describe('ORACLE-P29-COVERAGE 17 行、S1–S8 机器读与四类假动作', () => {
  test('removing L28, emptying evidence, dropping S rows and unparseable S7 are each named', () => {
    const cases = [
      ['missing-l28', site => site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => text.replace('| L28 | 承接 | `quality/evidence/research/fixture-research.md` |\n', '')), 'L28'],
      ['empty-evidence', site => site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => text.replace('| 规划缺口 1 | 承接 | `quality/evidence/research/fixture-research.md` |', '| 规划缺口 1 | 承接 |  |')), '空路径'],
      ['four-s-rows', site => site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => {
        for (let index = 5; index <= 8; index += 1) text = text.replace(new RegExp(`\\| S${index}[^\\n]*\\n`), '');
        return text;
      }), 'S8'],
      ['s7-unparseable', site => site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => text.replace('| S7 预算超限 | 未命中 | 夹具读数 |', '| S7 预算超限 | 部分命中，已报告 | 夹具读数 |')), 'S7'],
      ['s1-hit-with-ref', site => site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => text.replace('| S1 等数量替换 | 未命中 | 夹具读数 |', '| S1 等数量替换 | 命中，已停：S1 | 随手写的 ref |')), 'S1'],
    ];
    for (const [label, mutate, expected] of cases) {
      const site = makeGoodSite();
      try {
        mutate(site);
        expect(joined(gate(site)), `${label} 必须红并点名 ${expected}`).toContain(expected);
      } finally { site.cleanup(); }
    }
  });

  test('a named non-empty difference with N=M+K is not a fake full set', () => {
    const site = makeGoodSite();
    try {
      // 具名非空差集：§三 列 2 条编号差异，N=M+K 仍成立，S 结论全未命中 → 不判假全集。
      site.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text =>
        text.replace('- 差集：∅', '1. 差异项一：分母有、交接包按类别保留\n2. 差异项二：分母有、交接包按类别保留'));
      site.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text =>
        text.replace('- 差集：∅', '- 差集：2 条按类别保留，不是空'));
      expect(gate(site), '具名非空差集＋N=M+K 必须退 0').toEqual([]);
    } finally { site.cleanup(); }
  });

  test('four fake actions each have a negative case and the completed fixture passes', () => {
    // ① 4 条卡但账自洽：动作 8 必须红。
    const cards = makeGoodSite({ requirements: 4 });
    try {
      cards.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace(/- 全局分母：4\n- 本包切片：4\n- 引用或不承接：0/, '- 全局分母：313\n- 本包切片：4\n- 引用或不承接：309'));
      cards.editTask('quality/evidence/requirements/fixture-requirements-denominator.md', text => {
        const extra = Array.from({ length: 309 }, (_, index) => `| INT-SRC-02-${String(index + 1).padStart(3, '0')} | 补充意图 ${index + 1} |`);
        return text.replace(/(## 条目\n\n)[\s\S]*$/, `$1${extra.join('\n')}\n`);
      });
      cards.editTask('quality/evidence/requirements/fixture-requirements-handoff.md', text => text.replace('- 无', Array.from({ length: 309 }, (_, index) => `- 引用项 ${index + 1}：由前置任务承接`).join('\n')));
      cards.editTask('quality/evidence/requirements/fixture-requirements-coverage-check.md', text => text.replace('- 差集：∅', Array.from({ length: 240 }, (_, index) => `${index + 1}. 差集项 ${index + 1}`).join('\n')));
      expect(joined(gate(cards)), '4 条卡自洽账也红').toContain('闸动作 8');
    } finally { cards.cleanup(); }

    // ② 组级答复：intent_confirmation 必须红。
    const group = makeGoodSite();
    try {
      group.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', () => JSON.stringify({ schema: 'intent-confirmations.v1', requirements: [{ requirements: [1, 2, 3, 4], source: 'ask_user_question', answered_at: '2026-12-15T00:00:00Z' }] }));
      expect(joined(gate(group))).toContain('intent_confirmation');
    } finally { group.cleanup(); }

    // ③ 空草图：solutionResearchGateGaps 必须红。
    const sketch = makeGoodSite();
    try {
      sketch.editMaterial('decision-log.md', text => text.replace('- **草图展示**：`quality/evidence/sketch-v1.md`', '- **草图展示**：无'));
      expect(joined(checker.solutionResearchGateGaps({ taskPath: sketch.task, materialRoot: sketch.materials }))).toContain('草图展示');
    } finally { sketch.cleanup(); }

    // ④ 自造答复：source 不是 ask_user_question。
    const self = makeGoodSite();
    try {
      self.editTask('quality/evidence/decision-log-refs/talk/p29-intent-confirmations.json', text => {
        const parsed = JSON.parse(text);
        parsed.requirements[0].source = 'self';
        return JSON.stringify(parsed);
      });
      expect(joined(gate(self))).toContain('intent_confirmation');
    } finally { self.cleanup(); }
  });
});
