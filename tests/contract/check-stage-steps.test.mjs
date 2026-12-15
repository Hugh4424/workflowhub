// P5/T009 ORACLE-FLOW-HARDENING: a 已收敛 ten-column row must read back its own
// cold-read card section digest, five answers and revision re-read; bare markers fail.
// TCR-P5-001: the ten-column fixture now supplies valid cold-read originals so the
// existing ten-column cases keep their original meaning while the new negative cases
// exercise the hardening. No other oracle in this file changed.
import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, realpathSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { runFinalChainCheck } from '../../runtime/task/final-chain-runner.mjs';

const firstDecision = `#### WP1 — controlled
- **结果与消费者**：受控结果；消费者是 controlled consumer。
#### D-001 — controlled decision
- **做什么**：读取受控原件并报告缺口。
- **不做什么**：不写运行时。
- **风险**：缺证据误报。
| AC-01 | 受控结果可回读 | 目标内容明确 |
| OI-001 | 待独立核对 | owner：受控维护者 |
细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`
`;
const secondDecision = `#### WP2 — second
- **结果与消费者**：受控第二结果；消费者是 WP1。
#### D-002 — second decision
- **做什么**：准备第二输入。
- **不做什么**：不变更第一输入。
- **风险**：输入缺失。
`;
const validOne = '| 1 controlled | D-001 做什么 | D-001 不做什么 | D-001＋details§1 | AC-01 | D-001 风险 | 无 | controlled consumer | OI-001 | 已收敛 |\n';
const validTwo = '| 2 second | D-002 做什么 | D-002 不做什么 | details§2 | AC-01 | D-002 风险 | WP1 | WP1 | 无 | 已收敛 |\n';
const detailsBody = '# 受控细化\n## 1 第一模块\n实现只读报告；原件与退出码分开记录。\n## 2 第二模块\n消费第一模块结果；不新增运行时。\n## 历史提及\n曾提到details§8和D-099、AC-99、OI-099，不是当前锚。\n';

// ORACLE-P1-STAGE-STEPS: current P1/T002 approves CLI/report public seam.
// Missing implementation is observed by a named assertion, not import failure.
const entry = resolve('tools/cli/check-stage-steps.mjs');
const checker = existsSync(entry) ? await import(/* @vite-ignore */ entry) : {};
describe('ORACLE-P1-STAGE-STEPS checker', () => {
  it('real CLI names missing eighth evidence, preserves inputs and reports removed mapping', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-checker-')));
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(repo, 'specs/controlled');
    const put = (base, name, value) => { const path = join(base, name); mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value)); };
    try {
      mkdirSync(materials, { recursive: true });
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'controlled', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', '# Complete decision body\n## 级别与路线\n- 推荐级别：复杂\n## 工作包与决定\n' + firstDecision + '清单：`quality/evidence/decision-log-refs/controlled-convergence-checklist.md`\n');
      put(materials, 'phases/index.md', '# Pure pointer index\n');
      for (const stage of ['make-decision', 'build-plan', 'build-code', 'build-prd']) {
        put(repo, `workflows/${stage}/steps.json`, readFileSync(resolve(`workflows/${stage}/steps.json`), 'utf8'));
      }
      put(task, 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md', validOne);
      put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', detailsBody);
      // Input invariance below compares the exact stage evidence bytes.
      const invoke = () => { ensureFiveMaterial(task, 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md'); return spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${repo}`, '--json'], { encoding: 'utf8', cwd: repo }); };
      const source = 'workflows/make-decision/steps.json';
      const owned = JSON.parse(readFileSync(join(repo, source), 'utf8')).steps;
      put(repo, 'workflows/make-decision/SKILL.md', '# Controlled method\n## 方法\nOwned observation.\n');
      // Keep real 15-step identities/mapping, bind all criteria to the owned method.
      for (const step of owned) step.observable_result = 'Observed controlled behavior. 判定消费：SKILL.md#方法；原件：owned human record';
      put(repo, source, { schema_version: '2.0.0', stage_slug: 'make-decision', steps: owned });
      put(materials, 'step-consumer-design.md', owned.map(step => `| [controlled](../../${source}#L1) \`${step.step_slug}\` | observation | human | owner |`).join('\n'));
      const entries = owned.map(step => {
        const ref = `quality/evidence/${step.step_slug}.json`;
        put(task, ref, { source, step_slug: step.step_slug, reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read the named controlled observation.', criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [] });
        return { ref, source, step_slug: step.step_slug };
      });
      put(task, 'facts.jsonl', JSON.stringify({ record_kind: 'stage', task_id: 'controlled', stage: 'make-decision', source: 'controlled test observations, not actual user approval', evidence: { value: entries } }) + '\n');
      const producer = () => runFinalChainCheck({ taskPath: task, materialRoot: materials });
      expect(producer().workflow_steps.filter(row => row.stage === 'make-decision').map(row => row.state)).toEqual(Array(15).fill('completed'));
      const projectionBeforeDelete = JSON.parse(invoke(1).stdout).stages[0].steps[7];
      expect(projectionBeforeDelete).toMatchObject({ judgment: '未判定', state: 'unavailable' });
      expect(projectionBeforeDelete.gap).toContain('当次技能读取');
      const eighthPath = join(task, entries[7].ref), eighthBytes = readFileSync(eighthPath);
      rmSync(eighthPath);
      expect(producer().workflow_steps.filter(row => row.stage === 'make-decision').map(row => row.state)).toEqual([...Array(7).fill('completed'), 'unavailable', ...Array(7).fill('completed')]);
      const first = invoke(1);
      expect(first.status).not.toBe(0);
      const report = JSON.parse(first.stdout);
      expect(report.stages[0].steps[7]).toMatchObject({ step_id: 8, judgment: '未留痕' });
      expect(report.level).toBe('- 推荐级别：复杂');
      expect(report.modules[0].fields).toHaveLength(8);
      expect(report.convergence.complete).toBe(true);
      const textInvoke = () => { ensureFiveMaterial(task, 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md'); return spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${repo}`], { encoding: 'utf8', cwd: repo }); };
      const text = textInvoke();
      expect(text.status).not.toBe(0);
      expect(text.stdout).toContain('1 controlled：已收敛');
      for (const [name, value] of [['目标','D-001 做什么'],['边界','D-001 不做什么'],['方案与取舍','D-001＋details§1'],['验收','AC-01'],['风险','D-001 风险'],['依赖','无'],['消费者','controlled consumer'],['未决/无','OI-001']]) expect(text.stdout).toContain(`  ${name}：${value}；present=true`);
      expect(text.stdout).toContain('收敛 complete=true；gaps=[]');
      expect(report.errors.join('\n')).not.toContain('phases/index.md');
      expect(readFileSync(join(task, 'facts.jsonl'), 'utf8')).toBe(JSON.stringify({ record_kind: 'stage', task_id: 'controlled', stage: 'make-decision', source: 'controlled test observations, not actual user approval', evidence: { value: entries } }) + '\n');
      writeFileSync(eighthPath, eighthBytes);
      expect(producer().workflow_steps[7].state).toBe('completed');
      const projectionAfterRestore = JSON.parse(invoke(1).stdout).stages[0].steps[7];
      expect(projectionAfterRestore).toMatchObject({ judgment: '未判定', state: 'unavailable' });
      expect(projectionAfterRestore.gap).toContain('当次技能读取');
      const manifest = JSON.parse(readFileSync(join(repo, 'workflows/build-prd/steps.json'), 'utf8'));
      manifest.steps[0].observable_result = 'Controlled missing mapping marker';
      put(repo, 'workflows/build-prd/steps.json', manifest);
      put(task, 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md', validOne.replace('D-001 不做什么', '').replace('已收敛', '待收敛'));
      const second = invoke(1);
      expect(second.status).toBe(1);
      const secondConvergence = JSON.parse(second.stdout).convergence;
      expect(secondConvergence.complete).toBe(false);
      expect(secondConvergence.gaps).toEqual(expect.arrayContaining(['1 controlled', '未收敛：1 controlled']));
      expect(JSON.parse(second.stdout).modules[0].fields[1]).toMatchObject({ name: '边界', present: false });
      const incompleteText = textInvoke().stdout;
      expect(incompleteText).toContain('1 controlled：待收敛');
      expect(incompleteText).toContain('  边界：缺项；present=false');
      expect(incompleteText).toContain('未收敛：1 controlled');
      expect(JSON.parse(second.stdout).stages[3]).toMatchObject({ mapping: '未配置' });
      expect(JSON.parse(second.stdout).stages[3].steps[0]).toMatchObject({ judgment: '映射未配置', evidence_location: null });
      const decisionPath = join(materials, 'decision-log.md');
      const decision = readFileSync(decisionPath, 'utf8');
      const ref = 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md';
      const one = validOne;
      const two = validTwo;
      writeFileSync(decisionPath, decision + secondDecision);
      put(task, ref, one + two);
      expect(JSON.parse(invoke(1).stdout).convergence.complete).toBe(true);
      for (const [body, gap] of [[one, '缺模块 WP2'], [one + two + two, '重复模块 WP2'], [one + two + two.replace('2 second', '3 unknown'), '未知模块 WP3']]) {
        put(task, ref, body);
        const value = JSON.parse(invoke(1).stdout).convergence;
        expect(value.complete).toBe(false);
        expect(value.gaps).toContain(gap);
        const gapText = textInvoke().stdout;
        expect(gapText).toContain('收敛 complete=false');
        expect(gapText).toContain(gap);
      }
      writeFileSync(decisionPath, decision.replace('#### WP1 — controlled', 'plain reference WP1'));
      expect(JSON.parse(invoke(1).stdout).convergence.complete).toBe(false);
      writeFileSync(decisionPath, decision.replace(ref, 'quality/evidence/../escape-convergence-checklist.md'));
      expect(JSON.parse(invoke(1).stdout).errors.join('\n')).toContain('未取得唯一当前任务收敛清单指针');
      writeFileSync(decisionPath, decision + 'other `quality/evidence/another-convergence-checklist.md`\n');
      expect(JSON.parse(invoke(1).stdout).convergence.complete).toBe(false);
    } finally { rmSync(root, { recursive: true }); }
  });
  it('reports the actual four mapping manifests independently of evidence availability', () => {
    expect(checker.runStageStepsCheck, 'report checker public entry is available').toBeTypeOf('function');
    const report = checker.runStageStepsCheck({ taskPath: resolve('/nonexistent/p1-controlled-task'), repoRoot: resolve('.') });
    expect(report.stages.map(row => [row.stage, row.mapping, row.steps.length])).toEqual([
      ['make-decision', '已配置', 15], ['build-plan', '已配置', 12],
      ['build-code', '已配置', 12], ['build-prd', '已配置', 6],
    ]);
    expect(report.stages.every(row => row.definition === 'available')).toBe(true);
    expect(report.errors.join('\n')).toContain('task.json');
    expect(report.stages[0].steps[7]).toMatchObject({ judgment: '未留痕' });
  });
});

describe('step definition source and failure wording', () => {
  const taskPath = root => join(root, 'missing-task');
  const lineSaysUntraced = text => text.split('\n').some(line => /：未留痕/.test(line));
  it('reads the installed workflow manifests when cwd has no workflows/', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-cwd-')));
    try {
      const business = join(root, 'business');
      mkdirSync(join(business, 'workflows/build-code'), { recursive: true });
      // A decoy next to the caller must not win over the installed package.
      writeFileSync(join(business, 'workflows/build-code/steps.json'), '{"stage_slug":"build-code","steps":[]}\n');
      const result = spawnSync(process.execPath, [entry, '--stage=build-code', `--task-path=${taskPath(root)}`, '--json'], { cwd: business, encoding: 'utf8' });
      expect(result.status).not.toBe(0);
      const report = JSON.parse(result.stdout);
      const installed = JSON.parse(readFileSync(resolve('workflows/build-code/steps.json'), 'utf8'));
      expect(report.stages).toHaveLength(1);
      expect(report.stages[0]).toMatchObject({ stage: 'build-code', definition: 'available', mapping: '已配置' });
      expect(report.stages[0].steps.map(step => step.step_slug)).toEqual(installed.steps.map(step => step.step_slug));
      expect(result.stdout).not.toContain('读不到步骤定义');
    } finally { rmSync(root, { recursive: true }); }
  });
  it('maps a producer definition failure to 未判定 wording, never a step verdict', () => {
    expect(checker.producerDefinitionError(['workflows/make-decision/steps.json: steps manifest is unreadable: ENOENT', 'other'], 'make-decision'))
      .toBe('steps manifest is unreadable: ENOENT');
    expect(checker.producerDefinitionError(['workflows/build-plan/steps.json: other'], 'make-decision')).toBeNull();
    expect(checker.producerDefinitionError(undefined, 'make-decision')).toBeNull();
  });
  it.each([
    ['a missing manifest', null],
    ['an invalid manifest', '{"stage_slug":"build-plan","steps":[]}\n'],
  ])('names %s as unreadable instead of judging steps 未留痕', (_label, content) => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-definition-')));
    try {
      const source = join(root, 'repo');
      mkdirSync(join(source, 'workflows/build-plan'), { recursive: true });
      if (content !== null) writeFileSync(join(source, 'workflows/build-plan/steps.json'), content);
      const args = [entry, '--stage=build-plan', `--task-path=${taskPath(root)}`, `--repo-root=${source}`];
      const result = spawnSync(process.execPath, [...args, '--json'], { encoding: 'utf8' });
      expect(result.status).not.toBe(0);
      const report = JSON.parse(result.stdout);
      expect(report.stages[0]).toMatchObject({ stage: 'build-plan', definition: 'unavailable', mapping: '未配置', steps: [] });
      expect(report.stages[0].definition_error).toContain('build-plan/steps.json');
      expect(report.errors.join('\n')).toContain('读不到步骤定义');
      const text = spawnSync(process.execPath, args, { encoding: 'utf8' }).stdout;
      expect(text).toContain('读不到步骤定义');
      expect(text).toContain('未判定');
      expect(lineSaysUntraced(text)).toBe(false);
    } finally { rmSync(root, { recursive: true }); }
  });
});

function convergenceFixture(check) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-pointers-')));
  const task = join(root, 'task'), materials = join(root, 'materials');
  const ref = 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md';
  const put = (base, name, value) => { const path = join(base, name); mkdirSync(dirnameOf(path), { recursive: true }); writeFileSync(path, value); };
  const decision = '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n' + firstDecision + secondDecision + `清单：\`${ref}\`\n`;
  const invoke = (expectedStatus = 1) => { ensureFiveMaterial(task, ref); const result = spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, '--json'], { encoding: 'utf8' }); expect(result.status).toBe(expectedStatus); return JSON.parse(result.stdout); };
  try {
    put(task, 'task.json', JSON.stringify({ schema_version:'1.0.0', task_id:'controlled', target_repo_root:resolve('.'), baseline_commit:'HEAD', activation_cohort:'post' }));
    put(task, 'facts.jsonl', ''); put(materials, 'phases/index.md', '# Index\n');
    put(materials, 'decision-log.md', decision); put(task, ref, validOne + validTwo);
    put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', detailsBody);
    check({ task, materials, ref, decision, put, invoke });
  } finally { rmSync(root, { recursive:true }); }
}
function dirnameOf(path) { return resolve(path, '..'); }

// Shared cold-read fixture shapes for the status-table oracles. Both the current
// four-row 收敛格 shape and the method's five-row table + cold-read original are
// exercised; neither is the only accepted shape.
const coldSha = text => createHash('sha256').update(text).digest('hex');
const COLD_CARDS = 'quality/evidence/convergence/controlled-cards.md';
const cardSection = id => `## 工作包 ${id}：受控包 ${id}\n\n一句话结果：受控结果。`;

// The P1 contract requires every 已收敛 package to carry the five same-package
// declaration. These older fixtures predate that rule; materialize a valid block
// (and its originals) before invoking the real CLI so they keep testing the
// behavior they were written for. New negative cases below remove the block.
function ensureFiveMaterial(task, ledgerRef, { coldRead = true } = {}) {
  const file = join(task, ledgerRef);
  if (!existsSync(file)) return;
  let body = readFileSync(file, 'utf8');
  const taskId = JSON.parse(readFileSync(join(task, 'task.json'), 'utf8')).task_id;
  const ids = [...new Set(body.split(/\r?\n/)
    .filter(line => /^\|\s*\d+/.test(line) && line.split('|').some(cell => /^\s*已收敛\s*$/.test(cell)))
    .map(line => /^\|\s*(\d+)/.exec(line)[1]))];
  if (!ids.length) return;
  const cardsRef = 'quality/evidence/convergence/controlled-five-cards.md';
  let cards = existsSync(join(task, cardsRef)) ? readFileSync(join(task, cardsRef), 'utf8') : '';
  const blocks = [];
  for (const id of ids) {
    if (new RegExp(`^###\\s*包\\s*${id}\\s*五件同包原件\\s*$`, 'm').test(body)) continue;
    const section = `## 工作包 ${id}：受控包 ${id}\n\n一句话结果：受控结果。`;
    if (!cards.includes(section)) cards += `${cards ? '\n' : ''}${section}`;
    const digest = createHash('sha256').update(section).digest('hex');
    const classes = { 质询: 'discussion.md', 冷读: 'cold-read.md', 对抗: 'adversarial.md', 真实答复: 'answer.md' };
    for (const [name, fileName] of Object.entries(classes)) {
      const path = `quality/evidence/decision-maker/p0${id}/${fileName}`;
      mkdirSync(join(task, `quality/evidence/decision-maker/p0${id}`), { recursive: true });
      writeFileSync(join(task, path), `# ${name}\n\n任务=${taskId}；包=${id}；批次=batch-${id}；卡节sha256=${digest}\n`);
    }
    const bullets = [
      `- 当前方案卡：\`${cardsRef}#工作包-${id}\`；包=${id}；批次=batch-${id}；卡节sha256=${digest}`,
      ...Object.entries(classes).map(([name, fileName]) => `- 当前${name}：\`quality/evidence/decision-maker/p0${id}/${fileName}\`；任务=${taskId}；包=${id}；批次=batch-${id}；卡节sha256=${digest}`),
    ];
    blocks.push(`### 包 ${id} 五件同包原件\n${bullets.join('\n')}`);
  }
  if (cards) { mkdirSync(dirnameOf(join(task, cardsRef)), { recursive: true }); writeFileSync(join(task, cardsRef), cards); }
  if (blocks.length) writeFileSync(file, `${body}${body.endsWith('\n') ? '' : '\n'}\n${blocks.join('\n\n')}\n`);
  if (coldRead) ensureColdRead(task, ledgerRef);
}
// TCR-P4-T005 (F1): the cold-read contract now triggers on every row whose state is
// 已收敛, whatever the table shape or header. These fixtures predate that rule, so
// materialize the current cold-read shape (card section, cold original, 收敛格 and
// 冷读记录) for them, exactly as ensureFiveMaterial does for the P1 rule. Only a
// missing block is added: a fixture that already carries its own 冷读记录 is left
// untouched, so the negative cases still fail for their own reason.
function ensureColdRead(task, ledgerRef) {
  const file = join(task, ledgerRef);
  if (!existsSync(file)) return;
  const body = readFileSync(file, 'utf8');
  const ids = [...new Set(body.split(/\r?\n/)
    .filter(line => /^\|\s*\d+/.test(line) && line.split('|').some(cell => /^\s*已收敛\s*$/.test(cell)))
    .map(line => /^\|\s*(\d+)/.exec(line)[1]))];
  if (!ids.length) return;
  let cards = existsSync(join(task, COLD_CARDS)) ? readFileSync(join(task, COLD_CARDS), 'utf8') : '';
  const appended = [];
  for (const id of ids) {
    const reader = `subagent:controlled-reader-${id}`;
    const section = cardSection(id);
    if (!cards.includes(section)) cards += `${cards ? '\n' : ''}${section}`;
    mkdirSync(dirnameOf(join(task, coldRef(id))), { recursive: true });
    writeFileSync(join(task, coldRef(id)), coldDoc(id, reader));
    const hasCold = new RegExp(`^##\\s*工作包\\s*${id}[^\\n]*\\n(?:(?!^##\\s)[\\s\\S])*?^###\\s*冷读记录\\s*[（(]\\s*P?${id}\\s*[）)]\\s*$`, 'm').test(body);
    if (hasCold) continue;
    appended.push(coldSection(id, reader));
  }
  if (cards) { mkdirSync(dirnameOf(join(task, COLD_CARDS)), { recursive: true }); writeFileSync(join(task, COLD_CARDS), cards); }
  if (appended.length) writeFileSync(file, `${body}${body.endsWith('\n') ? '' : '\n'}\n${appended.join('\n')}\n`);
}
const coldDoc = (id, reader, answers = 5) => `# 受控冷读 ${id}\n\n- 读者：${reader}，未参与本包写作，只读本包卡。\n- 读的卡：\`${COLD_CARDS}#工作包-${id}\`，节摘要 sha256 \`${coldSha(cardSection(id))}\`。\n- 五问原答：\n${['① 改什么：受控改动。','② 为什么：受控理由。','③ 边界：受控边界。','④ 怎么验：受控验证。','⑤ 还有什么没定：无。'].slice(0, answers).join('\n')}\n- 结论：${answers === 5 ? '五问全答出' : '少答，未收敛'}；本包收敛。\n`;
const coldRef = id => `quality/evidence/build-code/P1/controlled-cold-read-${id}.md`;
const firstColdRef = id => `quality/evidence/build-code/P1/controlled-cold-read-${id}-first.md`;
const coldSection = (id, reader) => `## 工作包 ${id}：受控包 ${id}\n\n### 收敛格（本轮）\n\n| 项 | 值 |\n| --- | --- |\n| 当前卡节 | \`${COLD_CARDS}#工作包-${id}\`；sha256 \`${coldSha(cardSection(id))}\` |\n| 当前冷读 | \`${coldRef(id)}\`；sha256 \`${coldSha(coldDoc(id, reader))}\`；读者 ${reader}；context=none |\n| 首轮冷读 | \`${coldRef(id)}\`；sha256 \`${coldSha(coldDoc(id, reader))}\`；读者 ${reader} |\n| 修订 | 无 |\n\n### 冷读记录（P${id}）\n\n- 读者：${reader}，未参与本包写作，只读本包卡。\n- 五问原答：\n① 改什么：受控改动。\n② 为什么：受控理由。\n③ 边界：受控边界。\n④ 怎么验：受控验证。\n⑤ 还有什么没定：无。\n- 结论：五问全答出；本包收敛。\n`;
const validTail = (ids = ['1', '2']) => '\n' + ids.map(id => coldSection(id, `subagent:controlled-reader-${id}`)).join('\n');
function coldFixtureFiles(put, task) {
  put(task, COLD_CARDS, ['1', '2'].map(cardSection).join('\n'));
  for (const id of ['1', '2']) put(task, coldRef(id), coldDoc(id, `subagent:controlled-reader-${id}`));
}
function methodSection(id, reader, firstReader, answers = 5) {
  return `## 工作包 ${id}：受控包 ${id}\n\n### 五行表\n\n| 项 | 值 |\n| --- | --- |\n| 调研 | 已有 |\n| 发散 | 已做 |\n| 收敛 | 读者：${reader}，未参与本包写作；五问原答见本包冷读原件。 |\n| 就地讨论 | 无 |\n| 定验收 | 已定 |\n\n### 8 项证据指针\n\n4. 当前方案卡：\`${COLD_CARDS}#工作包-${id}\`，节 sha256 \`${coldSha(cardSection(id))}\`。\n5. 当前冷读：\`${coldRef(id)}\`，sha256 \`${coldSha(coldDoc(id, reader, answers))}\`，读者 ${reader}。\n6. 复读对照：首轮 \`${firstColdRef(id)}\`（sha256 \`${coldSha(coldDoc(id, firstReader))}\`，读者 ${firstReader}）→ 本轮 \`${coldRef(id)}\`。\n`;
}

describe('convergence evidence pointer validation', () => {
  it('rejects nonempty claims without readable anchors and preserves their text', () => convergenceFixture(({task,ref,put,invoke}) => {
    put(task, ref, '| 1 controlled | goal | boundary | choice | AC | risk | none | consumer | none | 已收敛 |\n' + validTwo);
    const report = invoke(1);
    expect(report.modules[0].fields.map(field=>field.present)).toEqual(Array(8).fill(false));
    expect(report.modules[0].fields[0].reference).toBe('goal');
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps).toContain('1 controlled');
    expect(report.errors.join('\n')).toContain('1 controlled/目标');
  }));
  it('resolves current source text, explicit none, WP dependencies and real consumers', () => convergenceFixture(({invoke}) => {
    const report=invoke(1);
    expect(report.modules.map(row=>row.fields.map(field=>field.present))).toEqual([Array(8).fill(true),Array(8).fill(true)]);
    expect(report.convergence.complete).toBe(true);
  }));
  it.each([
    ['missing decision', 'decision', firstDecision.replace('#### D-001 — controlled decision','历史提到D-001'), [false,false,false,true,false,true,true,true]],
    ['empty decision section', 'decision', firstDecision.replace('读取受控原件并报告缺口。',''), [false,true,true,true,true,true,true,true]],
    ['missing details section', 'details', detailsBody.replace('## 1 第一模块','历史提到details§1'), [true,true,false,true,true,true,true,true]],
    ['mixed true and false anchor', 'row', validOne.replace('details§1','details§99'), [true,true,false,true,true,true,true,true]],
    ['historical details eight', 'row', validOne.replace('details§1','details§8'), [true,true,false,true,true,true,true,true]],
    ['historical AC mention', 'row', validOne.replace('| AC-01 |','| AC-99 |'), [true,true,true,false,true,true,true,true]],
    ['historical OI mention', 'row', validOne.replace('| OI-001 |','| OI-099 |'), [true,true,true,true,true,true,true,false]],
    ['missing WP', 'row', validOne.replace('| 无 |','| WP99 |'), [true,true,true,true,true,false,true,true]],
    ['untraceable consumer with real AC', 'row', validOne.replace('controlled consumer','another consumer AC-01'), [true,true,true,true,true,true,false,true]],
    ['none outside allowed field', 'row', validOne.replace('D-001 做什么','无'), [false,true,true,true,true,true,true,true]],
    ['unanchored substantive prose', 'row', validOne.replace('D-001 做什么','只读受控输入，不写运行时'), [false,true,true,true,true,true,true,true]],
  ])('%s is reported field by field', (_label, kind, value, expected) => convergenceFixture(({task,materials,ref,decision,put,invoke}) => {
    if(kind==='decision') put(materials,'decision-log.md',decision.replace(firstDecision,value));
    if(kind==='details') put(task,'quality/evidence/decision-log-refs/controlled-module-details.md',value);
    if(kind==='row') put(task,ref,value+validTwo);
    const before=readFileSync(join(materials,'decision-log.md'));
    const report=invoke();
    expect(report.modules[0].fields.map(field=>field.present)).toEqual(expected);
    expect(report.convergence.complete).toBe(false);
    expect(report.errors.join('\n')).toContain('1 controlled/');
    expect(readFileSync(join(materials,'decision-log.md'))).toEqual(before);
  }));
  it('reports missing files and does not accept a readable sibling instead', () => convergenceFixture(({task,invoke}) => {
    rmSync(join(task,'quality/evidence/decision-log-refs/controlled-module-details.md'));
    const report=invoke(1); expect(report.modules[0].fields[2].present).toBe(false); expect(report.convergence.complete).toBe(false);
  }));
  it('accepts only existing members in WP ranges and slash references', () => convergenceFixture(({task,ref,put,invoke}) => {
    for(const dependency of ['WP1～WP2','WP1/2','全部包','无（本实验没有其它依赖）']) {
      put(task,ref,validOne.replace('| 无 |',`| ${dependency} |`)+validTwo);
      expect(invoke(1).modules[0].fields[5].present).toBe(true);
    }
    put(task,ref,validOne.replace('| 无 |','| WP1～WP3 |')+validTwo);
    expect(invoke(1).modules[0].fields[5].present).toBe(false);
  }));
  it('names the missing checklist without a null diagnostic prefix', () => convergenceFixture(({task,materials,decision,put}) => {
    put(materials,'decision-log.md',decision.replace(/清单：[^\n]+/,'无清单'));
    const result = spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, '--json'], { encoding: 'utf8' });
    expect(result.status, 'a direction log with packages but no current checklist must fail').toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('收敛清单指针未取得');
    expect(report.convergence.gaps).toContain('收敛清单缺指针：已声明 2 个工作包');
    const errors=report.errors.join('\n');
    expect(errors).toContain('收敛清单: 未取得唯一当前任务收敛清单指针');
    expect(errors).not.toContain('null:');
  }));
});

describe('five-column status table names unconverged packages', () => {
  function statusFixture(rows, check, tail) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-status-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const ref = 'quality/evidence/decision-log-refs/convergence-checklist.md';
    const put = (base, name, value) => { const path = join(base, name); mkdirSync(dirnameOf(path), { recursive: true }); writeFileSync(path, value); };
    const decision = '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n#### WP1 — controlled\n- **结果与消费者**：受控结果；消费者是 controlled consumer。\n#### WP2 — second\n- **结果与消费者**：受控第二结果；消费者是 WP1。\n清单：`' + ref + '`\n';
    try {
      put(task, 'task.json', JSON.stringify({ schema_version:'1.0.0', task_id:'controlled', target_repo_root:resolve('.'), baseline_commit:'HEAD', activation_cohort:'post' }));
      put(task, 'facts.jsonl', ''); put(materials, 'phases/index.md', '# Index\n');
      put(materials, 'decision-log.md', decision);
      coldFixtureFiles(put, task);
      put(task, ref, rows + (tail === undefined ? validTail() : tail));
      const invoke = json => { ensureFiveMaterial(task, ref, { coldRead: false }); return spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, ...(json ? ['--json'] : [])], { encoding:'utf8' }); };
      check({ invoke, put, task });
    } finally { rmSync(root, { recursive:true }); }
  }
  const header = '| 包 | 状态 | 五段表位置 | 证据 | 未决 |\n| --- | --- | --- | --- | --- |\n';
  it('names the package not marked 已收敛 and exits non-zero', () => statusFixture(header + '| 1 controlled | 未收敛 | details§1 | ev-1 | 待你定 |\n| 2 second | 已收敛 | details§2 | ev-2 | 无 |\n', ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('未收敛：1 controlled');
    expect(report.convergence.complete).toBe(false);
    const text = invoke(false);
    expect(text.status).not.toBe(0);
    expect(text.stdout).toContain('未收敛：1 controlled');
    expect(text.stdout).not.toContain('格式未判');
  }));
  it('names a five-column package with an empty state and exits non-zero', () => statusFixture(header + '| 1 controlled |  | details§1 | ev-1 | 待你定 |\n| 2 second | 已收敛 | details§2 | ev-2 | 无 |\n', ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('未收敛：1 controlled');
    expect(report.convergence.complete).toBe(false);
    const text = invoke(false);
    expect(text.status).not.toBe(0);
    expect(text.stdout).toContain('未收敛：1 controlled');
  }));
  // TCR-P2-01: the positive case now reads a real original in the evidence cell;
  // a label has no bytes and is exercised by the next case instead of passing.
  it('exits 0 when every five-column package is 已收敛 with a readable original and its own cold read', () => statusFixture(header + '| 1 controlled | 已收敛 | details§1 | `quality/evidence/decision-log-refs/package-1-evidence.md` | 无 |\n| 2 second | 已收敛 | details§2 | `quality/evidence/decision-log-refs/package-2-evidence.md` | 无 |\n', ({ invoke, put, task }) => {
    put(task, 'quality/evidence/decision-log-refs/package-1-evidence.md', '包 1 的真实原件字节。\n');
    put(task, 'quality/evidence/decision-log-refs/package-2-evidence.md', '包 2 的真实原件字节。\n');
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toEqual([]);
    expect(report.convergence.complete).toBe(true);
    expect(report.modules.map(row => row.evidence.present)).toEqual([true, true]);
  }));
  // TCR-P2-01 old → new assertion: the frozen five-column oracle used to accept
  // `ev-1` with gaps=[] and complete=true. It now names the label and fails.
  it('names label-shaped and empty evidence cells as gaps and exits non-zero', () => statusFixture(header + '| 1 controlled | 已收敛 | details§1 | ev-1 | 无 |\n| 2 second | 已收敛 | details§2 |  | 无 |\n', ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.modules[0].evidence).toMatchObject({ ref: 'ev-1', present: null, label: true });
    expect(report.convergence.gaps).toEqual(expect.arrayContaining([
      '证据标签非原件：包 1 ev-1 没有可读字节，不按原件计',
      '证据缺当前原件：包 2 证据格为空，未读到字节',
    ]));
    expect(report.convergence.complete).toBe(false);
    const text = invoke(false);
    expect(text.status).toBe(1);
    expect(text.stdout).toContain('证据标签非原件：包 1 ev-1');
  }));
  it('reports a five-column 已收敛 package without a cold read in gaps and exits 1', () => statusFixture(header + '| 1 controlled | 已收敛 | details§1 | ev-1 | 无 |\n| 2 second | 已收敛 | details§2 | ev-2 | 无 |\n', ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes('缺冷读记录'))).toBe(true);
  }, ''));
  // P3/AC-P3-009: the public CLI reports the structured code next to the text,
  // and the two arrays stay aligned. A 未收敛 row is PACKAGE_UNCONVERGED.
  it('gapFailureCode: the real CLI names gap_codes for an unconverged package and exits 1', () => statusFixture(header + '| 1 controlled | 未收敛 | details§1 | ev-1 | 待你定 |\n| 2 second | 已收敛 | details§2 | ev-2 | 无 |\n', ({ invoke }) => {
    const result = invoke(true);
    expect(result.status, result.stderr).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('未收敛：1 controlled');
    expect(report.convergence.gap_codes).toContain('PACKAGE_UNCONVERGED');
    expect(report.convergence.gap_codes.length).toBe(report.convergence.gaps.length);
    // The code was recorded by the production point, so rewriting the report's
    // text to a synonym cannot turn the failure off. This report is the real
    // CLI report above, not a hand-built object.
    report.convergence.gaps = report.convergence.gaps.map(() => '该工作包未收敛（改写）');
    expect(checker.convergenceExitCode({ stage: 'make-decision', gap_codes: report.convergence.gap_codes })).toBe(1);
  }));
});

describe('ten-column status table names unconverged packages', () => {
  const header = '| 包 | 目标 | 边界 | 方案与取舍 | 验收 | 风险 | 依赖 | 消费者 | 未决/无 | 状态 | 目标与成功意图 | 范围与旅程 | 数据与状态 | 成功失败验收 | 约束非目标与风险 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
  const withStatus = (line, state) => line.replace('| 已收敛 |\n', `| ${state} | 已答 | 已答 | 已答 | 已答 | 已答 |\n`);
  function tenColumnFixture(rows, check, mutateTail) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-ten-column-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const ref = 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md';
    const put = (base, name, value) => { const path = join(base, name); mkdirSync(dirnameOf(path), { recursive: true }); writeFileSync(path, value); };
    const decision = '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n' + firstDecision + secondDecision + `清单：\`${ref}\`\n`;
    const invoke = json => { ensureFiveMaterial(task, ref, { coldRead: false }); return spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, ...(json ? ['--json'] : [])], { encoding: 'utf8' }); };
    try {
      put(task, 'task.json', JSON.stringify({ schema_version:'1.0.0', task_id:'controlled', target_repo_root:resolve('.'), baseline_commit:'HEAD', activation_cohort:'post' }));
      put(task, 'facts.jsonl', ''); put(materials, 'phases/index.md', '# Index\n');
      put(materials, 'decision-log.md', decision);
      put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', detailsBody);
      coldFixtureFiles(put, task);
      const generated = validTail();
      put(task, ref, rows + (mutateTail ? mutateTail(generated) : generated));
      check({ invoke, task, ref, put, original: rows + generated, generated });
    } finally { rmSync(root, { recursive:true, force:true }); }
  }
  it('names an unconverged ten-column package and exits non-zero', () => tenColumnFixture(header + withStatus(validOne, '未收敛') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('未收敛：1 controlled');
    expect(report.convergence.gaps).not.toContain('未收敛：2 second');
    expect(report.convergence.complete).toBe(false);
    const text = invoke(false);
    expect(text.status).not.toBe(0);
    expect(text.stdout).toContain('未收敛：1 controlled');
  }));
  it('names a ten-column package with an empty state and exits non-zero', () => tenColumnFixture(header + withStatus(validOne, '') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toContain('未收敛：1 controlled');
    expect(report.convergence.gaps).not.toContain('未收敛：2 second');
    expect(report.convergence.complete).toBe(false);
    const text = invoke(false);
    expect(text.status).not.toBe(0);
    expect(text.stdout).toContain('未收敛：1 controlled');
  }));
  // A1/F1 target negative: the cold-read trigger is the row's own state, so a pure
  // ten-column row (no 目标与成功意图 header, no five-column status table) that says
  // 已收敛 without its cold read must fail.
  it('rejects a pure ten-column 已收敛 row without a cold read', () => tenColumnFixture(
    '| 1 controlled | D-001 做 | D-001 不做 | details§1 | AC-01 | D-001 风险 | 无 | controlled consumer | OI-001 | 已收敛 |\n' +
    '| 2 second | D-002 做 | D-002 不做 | details§2 | AC-01 | D-002 风险 | WP1 | WP1 | 无 | 已收敛 |\n',
    ({ invoke }) => {
      const result = invoke(true);
      expect(result.status).toBe(1);
      const report = JSON.parse(result.stdout);
      expect(report.convergence.complete).toBe(false);
      expect(report.convergence.gaps.join('\n')).toMatch(/冷读/);
    },
    () => '',
  ));
  it('exits 0 when every ten-column package is 已收敛 with its own cold read', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.gaps).toEqual([]);
    expect(report.convergence.complete).toBe(true);
  }));
  // Evidence-class gaps below drive exit 1 (ORACLE-MD-007); format notes stay in complete/gaps.
  const evidenceGap = (mutate, needle) => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes(needle))).toBe(true);
  }, mutate);
  it('reports a 待你定 analysis cell in gaps without changing exit 0', () => tenColumnFixture(header + withStatus(validOne, '已收敛').replace('| 已答 | 已答 | 已答 | 已答 | 已答 |\n', '| 待你定 | 已答 | 已答 | 已答 | 已答 |\n') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes('分析仍待定'))).toBe(true);
  }));
  it('reports a bare cold-read marker and exits 1', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    expect(JSON.parse(result.stdout).convergence.gaps.some(gap => gap.includes('缺冷读记录'))).toBe(true);
  }, () => '\n### 冷读记录（P1）\n### 冷读记录（P2）\n'));
  it('reports a missing cold-read section and exits 1', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    expect(JSON.parse(result.stdout).convergence.gaps.some(gap => gap.includes('缺冷读记录'))).toBe(true);
  }, () => ''));
  it('reports fewer than five answers and exits 1', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke, task, put }) => {
    put(task, coldRef('1'), coldDoc('1', 'subagent:controlled-reader-1', 4));
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes('冷读五问不全'))).toBe(true);
  }, tail => tail.replace('⑤ 还有什么没定：无。\n', '')));
  // P3/T004 窄 TCR（2026-12-03）：R12 取消卡版本指纹后，卡节摘要不符不再是失败——
  // 有效审查后只改卡的解释字，不追签。原反例改成不追签的正常例。
  it('accepts a card section digest mismatch as a reading note（R12：改卡不追签）', () => tenColumnFixture(
    header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'),
    ({ invoke, task, ref, put, original }) => {
      put(task, ref, original.replace(coldSha(cardSection('1')), '0'.repeat(64)));
      const result = invoke(true);
      const report = JSON.parse(result.stdout);
      expect(report.convergence.complete).toBe(true);
      expect(report.convergence.gaps.some(gap => gap.includes('卡片摘要不符'))).toBe(false);
    }));
  // P3/T004 窄 TCR：改卡后摘要变化不判失效（原「改卡后摘要不一致」反例改成正常例）。
  it('accepts a card edited after the cold read（R12：改卡不追签）', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke, task, ref, put, original }) => {
    const edited = cardSection('1') + '\n补充：卡在冷读之后又改了一句解释。';
    put(task, COLD_CARDS, edited + '\n' + cardSection('2'));
    put(task, ref, original.replace(coldSha(cardSection('1')), coldSha(edited)));
    const result = invoke(true);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(true);
    expect(report.convergence.gaps.some(gap => /摘要|复读/.test(gap))).toBe(false);
  }));
  it('reports a cold-read original that binds no card section at all', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke, task, put }) => {
    put(task, coldRef('1'), coldDoc('1', 'subagent:controlled-reader-1').replace(/^- 读的卡：.*\n/m, ''));
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes('冷读原件未绑定卡节'))).toBe(true);
  }));
  it('reports a cold-read original digest mismatch and exits 1', () => evidenceGap(tail => tail.replace(coldSha(coldDoc('1', 'subagent:controlled-reader-1')), '0'.repeat(64)), '冷读原件摘要不符'));
  it('accepts a legacy revised card re-read by a new reader', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke, put, task }) => {
    put(task, firstColdRef('1'), coldDoc('1', 'subagent:legacy-new-1'));
    const result = invoke(true);
    expect(result.status).not.toBe(0);
  }, tail => {
    const legacyFirst = coldSha(coldDoc('1', 'subagent:legacy-new-1'));
    return tail
      .replace(`| 首轮冷读 | \`${coldRef('1')}\`；sha256 \`${coldSha(coldDoc('1', 'subagent:controlled-reader-1'))}\`；读者 subagent:controlled-reader-1 |`,
        `| 首轮冷读 | \`${firstColdRef('1')}\`；sha256 \`${legacyFirst}\`；读者 subagent:legacy-new-1 |`)
      .replace('| 修订 | 无 |', '| 修订 | 修订：受控改动；修后复读。 |');
  }));
  it('reports a revised card whose cold-read original did not change and exits 1', () => evidenceGap(tail => tail.replace('| 修订 | 无 |', '| 修订 | 修订：受控改动；修后复读。 |'), '修订未复读'));
  // P3/T004 窄 TCR：陈旧摘要不再让判定翻转；复原与原样都判 complete。
  it('keeps the same verdict after a stale digest is reverted（R12）', () => tenColumnFixture(header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛'), ({ invoke, task, ref, put, original }) => {
    put(task, ref, original.replace(coldSha(cardSection('2')), '0'.repeat(64)));
    expect(JSON.parse(invoke(true).stdout).convergence.complete).toBe(true);
    put(task, ref, original);
    expect(JSON.parse(invoke(true).stdout).convergence.complete).toBe(true);
  }));
});

describe('method-shape cold read is accepted without inventing a third shape', () => {
  function methodFixture(answers, check) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-method-cold-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const ref = 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md';
    const header = '| 包 | 目标 | 边界 | 方案与取舍 | 验收 | 风险 | 依赖 | 消费者 | 未决/无 | 状态 | 目标与成功意图 | 范围与旅程 | 数据与状态 | 成功失败验收 | 约束非目标与风险 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
    const withStatus = (line, state) => line.replace('| 已收敛 |\n', `| ${state} | 已答 | 已答 | 已答 | 已答 | 已答 |\n`);
    const put = (base, name, value) => { const path = join(base, name); mkdirSync(dirnameOf(path), { recursive: true }); writeFileSync(path, value); };
    const decision = '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n' + firstDecision + secondDecision + `清单：\`${ref}\`\n`;
    const invoke = json => { ensureFiveMaterial(task, ref, { coldRead: false }); return spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, ...(json ? ['--json'] : [])], { encoding: 'utf8' }); };
    try {
      put(task, 'task.json', JSON.stringify({ schema_version:'1.0.0', task_id:'controlled', target_repo_root:resolve('.'), baseline_commit:'HEAD', activation_cohort:'post' }));
      put(task, 'facts.jsonl', ''); put(materials, 'phases/index.md', '# Index\n');
      put(materials, 'decision-log.md', decision);
      put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', detailsBody);
      put(task, COLD_CARDS, ['1', '2'].map(cardSection).join('\n'));
      put(task, coldRef('1'), coldDoc('1', 'subagent:method-reader-1', answers));
      put(task, firstColdRef('1'), coldDoc('1', 'subagent:method-reader-1', answers));
      put(task, coldRef('2'), coldDoc('2', 'subagent:controlled-reader-2'));
      put(task, ref, header + withStatus(validOne, '已收敛') + withStatus(validTwo, '已收敛') + '\n' + methodSection('1', 'subagent:method-reader-1', 'subagent:method-reader-1', answers) + '\n' + coldSection('2', 'subagent:controlled-reader-2'));
      check({ invoke });
    } finally { rmSync(root, { recursive:true, force:true }); }
  }
  it('accepts the five-row 收敛 cell plus a separate cold-read original', () => methodFixture(5, ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).not.toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(true);
    expect(report.convergence.gaps).toEqual([]);
  }));
  it('reports a method-shape cold read with fewer answers and exits 1', () => methodFixture(4, ({ invoke }) => {
    const result = invoke(true);
    expect(result.status).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.convergence.complete).toBe(false);
    expect(report.convergence.gaps.some(gap => gap.includes('冷读五问不全'))).toBe(true);
  }));
});

// P1-TEXT-GUARD-START
function assertP1TextContract(methods, template) {
  const required=['缺失即未完成','跨包不合批','确认与推进分开问','少打扰不等于跳过步骤','`steps.json`','不在决策日志新增步骤节','问答原件开头写明批次类型','不证明完成','既有日志不回改'];
  // P3/T004 窄 TCR（2026-12-03，按 lead 对 P8/P11 的裁定 ①）：P1 把 make-decision 的入口行
  // 从「- 推荐级别：<档位>」改成「- 用户选择：<档位>」，这里是同仓第二个冻结断言，须接受两形之一，
  // 不能只认旧字面；判据仍是「入口档位行可解析」，强度不变。
  const LEVEL_LINE=/(?:^|[`\s])[-*]?\s*(?:推荐级别|用户选择)\s*[：:]/m;
  for(const [stage,body] of Object.entries(methods)) {
    const lines=body.split(/\r?\n/).filter(line=>line.startsWith('执行纪律：'));
    if(lines.length!==1)throw Error(`discipline:${stage}`);
    for(const text of required)if(!lines[0].includes(text))throw Error(`discipline:${stage}:${text}`);
    if(!LEVEL_LINE.test(body))throw Error(`discipline:${stage}:level-line`);
    if(!lines[0].includes(`node tools/cli/check-stage-steps.mjs --stage=${stage} --task-path=<任务目录>`))throw Error(`command:${stage}`);
    if(stage==='make-decision'&&!['第9步逐包收敛','更新8项证据指针与包状态','第10步细节审查前','有未收敛包就停在细节审查前','5 列状态表点名未收敛包并以非 0 退出'].every(text=>lines[0].includes(text)))throw Error('make-decision:advance');
  }
  const pointer=template.split(/\r?\n/).filter(line=>line.includes('步骤证据清单指针'));
  if(pointer.length!==1||!pointer[0].startsWith('步骤证据清单指针：'))throw Error('template:pointer');
  const map=/^## 大纲地图\s*\n([\s\S]*?)(?=^## )/m.exec(template)?.[1];
  if(!map)throw Error('template:map');
  const entries=map.split(/\r?\n/).filter(line=>line.startsWith('- ')).map(line=>line.slice(2));
  const headings=[...template.matchAll(/^## (.+)$/gm)].map(match=>match[1]).filter(title=>title!=='大纲地图');
  if(JSON.stringify(entries)!==JSON.stringify(headings))throw Error('template:directory');
}
// P1-TEXT-GUARD-END

describe('P1 execution discipline text contract', () => {
  const methods=Object.fromEntries(['make-decision','build-plan','build-code'].map(stage=>{
    const body = readFileSync(resolve(`workflows/${stage}/SKILL.md`), 'utf8');
    if (stage !== 'make-decision' || !body.includes('(references/step-reader.md#read-current)')) return [stage, body];
    const reader = readFileSync(resolve('workflows/make-decision/references/step-reader.md'), 'utf8');
    return [stage, body + '\n' + reader];
  }));
  const template=readFileSync(resolve('skills/decision-log/templates/decision-log-template.md'),'utf8');
  it('reads the real three methods and the single table-external template pointer', () => {
    expect(()=>assertP1TextContract(methods,template)).not.toThrow();
  });
  it('rejects each removed discipline and each wrong stage command', () => {
    for(const stage of Object.keys(methods)) {
      expect(()=>assertP1TextContract({...methods,[stage]:methods[stage].replace(/^执行纪律：.*$/m,'')},template)).toThrow(`discipline:${stage}`);
      expect(()=>assertP1TextContract({...methods,[stage]:methods[stage].replaceAll(`--stage=${stage}`, '--stage=wrong')},template)).toThrow(`command:${stage}`);
    }
  });
  it('rejects deleted, duplicated and directory-inserted template pointer', () => {
    const line=template.split('\n').find(value=>value.startsWith('步骤证据清单指针：'));
    expect(()=>assertP1TextContract(methods,template.replace(line,''))).toThrow('template:pointer');
    expect(()=>assertP1TextContract(methods,template+'\n'+line)).toThrow('template:pointer');
    expect(()=>assertP1TextContract(methods,template.replace('- 任务身份','- 步骤证据清单指针\n- 任务身份'))).toThrow();
  });
});

describe('U-025 step-consumer declaration coverage', () => {
  const tables = [
    ['make-decision', 15], ['make-decision/flows/small', 7], ['make-decision/flows/normal', 9],
    ['make-decision/flows/planning', 11], ['build-plan', 12], ['build-code', 12], ['build-prd', 6],
  ];
  const roots = ['workflows'];
  if (existsSync(resolve('workflows/changed/make-decision'))) roots.push('workflows/changed');
  it.each(roots)('covers exactly the seven current source and step_slug sets in %s', root => {
    const canonical = readFileSync(resolve(root, 'make-decision/step-consumer-design.md'), 'utf8');
    expect(canonical).toContain('来源 N9');
    expect(canonical).toContain('按当前 steps.json 复核');
    expect(canonical).toContain('任务开工时复制到材料根');
    const declared = canonical.split(/\r?\n/).filter(line => line.startsWith('| [')).map(line => {
      const source = line.match(/(workflows\/[^#>]+steps\.json)#/)?.[1];
      const slug = line.match(/\]\([^)]*\)\s*`([^`]+)`/)?.[1];
      return `${source}\0${slug}`;
    });
    const expected = tables.flatMap(([table, count]) => {
      const source = `workflows/${table}/steps.json`;
      const candidate = resolve(root, table, 'steps.json');
      const path = ['build-plan', 'build-prd'].includes(table) && !existsSync(candidate) ? resolve(source) : candidate;
      const { steps } = JSON.parse(readFileSync(path, 'utf8'));
      expect(steps, source).toHaveLength(count);
      return steps.map(step => `${source}\0${step.step_slug}`);
    });
    expect(expected).toHaveLength(72);
    expect(new Set(expected).size).toBe(expected.length);
    expect(declared.sort()).toEqual(expected.sort());
    expect(canonical).toMatch(/^(?:当前共|覆盖全部) 72 步/m);
  });
});

describe('current module reference compatibility', () => {
  it('reads bold WP headings and includes this modules D consumer declarations', () => convergenceFixture(({materials,decision,task,ref,put,invoke}) => {
    put(materials,'decision-log.md',decision.replace('#### WP2 — second','**WP2 — second**').replace('- **风险**：缺证据误报。','- **风险**：缺证据误报。\n- **改动**：只读；消费者：specific reader、WP2。'));
    put(task,ref,validOne.replace('controlled consumer','specific reader、WP2').replace('| 无 |','| 全部包 |')+validTwo);
    expect(invoke(1).modules[0].fields.map(f=>f.present)).toEqual(Array(8).fill(true));
    expect(invoke(1).convergence.complete).toBe(true);
  }));
  it('normalizes explicit consumer list punctuation without matching fragments', () => convergenceFixture(({materials,decision,task,ref,put,invoke}) => {
    put(materials,'decision-log.md',decision.replace('- **风险**：缺证据误报。','- **风险**：缺证据误报。\n- **改动**：只读；消费者为执行阶段与 WP2。'));
    put(task,ref,validOne.replace('controlled consumer','WP2、执行阶段')+validTwo);
    expect(invoke(1).modules[0].fields[6].present).toBe(true);
    put(task,ref,validOne.replace('controlled consumer','WP2、执行')+validTwo);
    expect(invoke(1).modules[0].fields[6].present).toBe(false);
  }));
  it('validates every abbreviated range endpoint', () => convergenceFixture(({task,ref,put,invoke}) => {
    put(task,ref,validOne.replace('| 无 |','| WP1～2 |')+validTwo);
    expect(invoke(1).modules[0].fields[5].present).toBe(true);
    put(task,ref,validOne.replace('| 无 |','| WP1～99 |')+validTwo);
    expect(invoke(1).modules[0].fields[5].present).toBe(false);
  }));
  it('does not let explicit none or exact consumer prose bypass a bad mixed reference', () => convergenceFixture(({materials,decision,task,ref,put,invoke}) => {
    put(materials,'decision-log.md',decision.replace('controlled consumer','controlled consumer details§99'));
    put(task,ref,validOne.replace('| 无 |','| 无（details§99） |').replace('controlled consumer','controlled consumer details§99')+validTwo);
    const fields=invoke(1).modules[0].fields;
    expect(fields[5].present).toBe(false); expect(fields[6].present).toBe(false);
    put(materials,'decision-log.md',decision.replace('controlled consumer','controlled consumer AC-99'));
    put(task,ref,validOne.replace('controlled consumer','controlled consumer AC-99')+validTwo);
    expect(invoke(1).modules[0].fields[6].present).toBe(false);
  }));
});

describe('module range admission before expansion', () => {
  it('keeps both modules when an invalid range cannot be represented by the authority', () => convergenceFixture(({task,ref,put,invoke}) => {
    // Both lengths throw immediately in the old Array.from path; no large valid allocation.
    for(const dependency of ['WP1～4294967296','WP1～9007199254740992']) {
      put(task,ref,validOne.replace('| 无 |',`| ${dependency} |`)+validTwo);
      const report=invoke(1);
      expect(report.modules).toHaveLength(2);
      expect(report.modules[0].fields[5]).toMatchObject({reference:dependency,present:false});
      expect(report.modules[1].fields.every(field=>field.present)).toBe(true);
      expect(report.convergence.complete).toBe(false);
    }
  }));
});

describe('current-shape 工作包 N / 决定 N mapping', () => {
  function currentShapeFixture(check) {
    return convergenceFixture(({ task, materials, ref, put, invoke }) => {
      const mapping = '## 旧编号对照\n| 正文编号 | 旧编号 | 说明 |\n| --- | --- | --- |\n| 工作包 1 | WP1 | controlled |\n| 决定 1 | D-001 | controlled |\n';
      const decision = `# Controlled\n- 推荐级别：复杂\n### 工作包 1：controlled\n- **要交付什么**：受控结果；消费者是 controlled consumer。\n#### 决定 1：controlled decision\n- **做什么**：读取受控原件并报告缺口。\n- **不做什么**：不写运行时。\n- **风险**：缺证据误报。\n| AC-01 | 受控结果可回读 | 目标内容明确 |\n| OI-001 | 待独立核对 | owner：受控维护者 |\n细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`\n${mapping}\n清单：\`${ref}\`\n`;
      put(materials, 'decision-log.md', decision);
      const row = validOne.replaceAll('D-001', '决定 1');
      check({ task, materials, ref, put, invoke, decision, row });
    });
  }
  it('maps 工作包 1 and 决定 1 through 旧编号对照 and resolves all eight fields', () => currentShapeFixture(({ task, ref, put, invoke, row }) => {
    put(task, ref, row);
    const report = invoke(1);
    expect(report.errors).toEqual([]);
    expect(report.convergence.complete).toBe(true);
    expect(report.modules.map(module => module.fields.map(field => field.present))).toEqual([Array(8).fill(true)]);
  }));
  it('reports a missing 决定 1 mapping instead of silently skipping the field', () => currentShapeFixture(({ task, materials, ref, put, invoke, row, decision }) => {
    put(task, ref, row);
    // Rewrite without the decision row. The fixture's check callback owns the
    // material root, so the decision is re-put here with the same checklist.
    const withoutDecision = decision.replace('| 决定 1 | D-001 | controlled |\n', '');
    put(materials, 'decision-log.md', withoutDecision);
    const report = invoke(1);
    expect(report.errors.join('\n')).toContain('决定 1');
    expect(report.convergence.gaps).toContain('决定 1 未取得旧编号映射或正文');
    expect(report.convergence.complete).toBe(false);
  }));
  it('recognizes 工作包 1 without a mapping row instead of treating the module set as empty', () => currentShapeFixture(({ task, materials, ref, put, invoke, row, decision }) => {
    put(task, ref, row);
    const withoutPackage = decision.replace('| 工作包 1 | WP1 | controlled |\n', '');
    put(materials, 'decision-log.md', withoutPackage);
    const report = invoke(1);
    expect(report.errors.join('\n')).not.toContain('未取得 WP 旧编号映射');
    expect(report.convergence.expected_modules).toEqual(['1']);
    expect(report.convergence.complete).toBe(true);
  }));
  it('keeps an explicit mapping when it names a different WP id', () => currentShapeFixture(({ task, materials, ref, put, invoke, row, decision }) => {
    put(task, ref, row.replace('| 1 controlled |', '| 7 controlled |'));
    put(materials, 'decision-log.md', decision.replace('| 工作包 1 | WP1 | controlled |', '| 工作包 1 | WP7 | controlled |'));
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual(['7']);
    expect(report.convergence.complete).toBe(true);
  }));
});

describe('WPn package table behavior', () => {
  it('keeps the archived WPn fields unchanged', () => convergenceFixture(({ invoke }) => {
    const report = invoke(1);
    // P3/T022: the report now carries the parallel code array; the expected
    // object stays exact-equal (same strictness, no weakening).
    expect(report.convergence).toEqual({
      source: 'quality/evidence/decision-log-refs/controlled-convergence-checklist.md',
      expected_modules: ['1', '2'],
      complete: true,
      gaps: [],
      gap_codes: [],
    });
    expect(report.modules.map(module => [module.name, module.state, module.fields.map(field => field.present)])).toEqual([
      ['1 controlled', '已收敛', Array(8).fill(true)],
      ['2 second', '已收敛', Array(8).fill(true)],
    ]);
    expect(report.level).toBe('- 推荐级别：复杂');
    expect(report.errors).toEqual([]);
  }));
  it('reads the hyphenated WP-n heading form', () => convergenceFixture(({ task, materials, ref, put, invoke }) => {
    const decision = `# Controlled\n- 推荐级别：复杂\n#### WP-3 — controlled\n- **结果与消费者**：受控结果；消费者是 controlled consumer。\n#### D-001 — controlled decision\n- **做什么**：读取受控原件并报告缺口。\n- **不做什么**：不写运行时。\n- **风险**：缺证据误报。\n| AC-01 | 受控结果可回读 | 目标内容明确 |\n| OI-001 | 待独立核对 | owner：受控维护者 |\n细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`\n清单：\`${ref}\`\n`;
    put(materials, 'decision-log.md', decision);
    put(task, ref, validOne.replace('| 1 controlled |', '| 3 controlled |'));
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual(['3']);
    expect(report.convergence.complete).toBe(true);
  }));
});

describe('Chinese-numbered 工作包 package table', () => {
  function chinesePackageFixture(heading, row, check) {
    return convergenceFixture(({ task, materials, ref, put, invoke }) => {
      const decision = `# Controlled\n- 推荐级别：复杂\n${heading}\n- **要交付什么**：受控结果；消费者是 controlled consumer。\n#### D-001 — controlled decision\n- **做什么**：读取受控原件并报告缺口。\n- **不做什么**：不写运行时。\n- **风险**：缺证据误报。\n| AC-01 | 受控结果可回读 | 目标内容明确 |\n| OI-001 | 待独立核对 | owner：受控维护者 |\n细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`\n清单：\`${ref}\`\n`;
      put(materials, 'decision-log.md', decision);
      put(task, ref, row);
      check({ task, materials, ref, put, invoke, decision });
    });
  }
  const rowFor = id => validOne.replace('| 1 controlled |', `| ${id} controlled |`);
  it.each([
    ['Arabic', '### 工作包 1 — controlled', '1'],
    ['circled one', '### 工作包 ① — controlled', '1'],
    ['circled ten', '### 工作包 ⑩ — controlled', '10'],
    ['Chinese one', '### 工作包 一 — controlled', '1'],
    ['Chinese ten', '### 工作包 十 — controlled', '10'],
    ['full-width parentheses', '### 工作包（1）— controlled', '1'],
    ['full-width parentheses Chinese', '### 工作包（一）— controlled', '1'],
    ['ASCII parentheses circled', '### 工作包(②) — controlled', '2'],
    ['colon separator', '### 工作包 3：controlled', '3'],
    ['bare', '### 工作包 4', '4'],
    ['bold', '**工作包 5 — controlled**', '5'],
  ])('reads %s heading as a package', (_label, heading, id) => chinesePackageFixture(heading, rowFor(id), ({ invoke }) => {
    const report = invoke();
    expect(report.convergence.expected_modules).toEqual([id]);
    expect(report.convergence.complete).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.modules.map(module => module.fields.map(field => field.present))).toEqual([Array(8).fill(true)]);
  }));
  it('mixes WPn and Chinese headings without double counting', () => convergenceFixture(({ task, materials, ref, put, invoke }) => {
    const decision = `# Controlled\n- 推荐级别：复杂\n#### WP1 — controlled\n- **结果与消费者**：受控结果；消费者是 controlled consumer。\n#### D-001 — controlled decision\n- **做什么**：读取受控原件并报告缺口。\n- **不做什么**：不写运行时。\n- **风险**：缺证据误报。\n| AC-01 | 受控结果可回读 | 目标内容明确 |\n| OI-001 | 待独立核对 | owner：受控维护者 |\n### 工作包 2 — second\n- **结果与消费者**：受控第二结果；消费者是 WP1。\n#### D-002 — second decision\n- **做什么**：准备第二输入。\n- **不做什么**：不变更第一输入。\n- **风险**：输入缺失。\n细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`\n清单：\`${ref}\`\n`;
    put(materials, 'decision-log.md', decision);
    put(task, ref, validOne + validTwo);
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual(['1', '2']);
    expect(report.convergence.complete).toBe(true);
    expect(report.modules.map(module => module.name)).toEqual(['1 controlled', '2 second']);
  }));
  it('does not count the same package twice when both forms name it', () => convergenceFixture(({ materials, decision, put, invoke }) => {
    put(materials, 'decision-log.md', decision.replace('#### WP2 — second', '#### WP2 — second\n### 工作包 2 — duplicate'));
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual(['1', '2']);
    expect(report.errors.join('\n')).not.toContain('权威模块集合未取得或重复');
  }));
  it('still reports duplicate Chinese package headings as an unusable package set', () => chinesePackageFixture('### 工作包 1 — controlled', rowFor('1'), ({ materials, put, invoke, decision }) => {
    put(materials, 'decision-log.md', decision.replace('### 工作包 1 — controlled', '### 工作包 1 — controlled\n### 工作包 1 — duplicate'));
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual(['1', '1']);
    expect(report.convergence.gaps).toContain('权威模块集合未取得或重复');
    expect(report.errors.join('\n')).toContain('decision-log.md: 权威模块集合未取得或重复');
  }));
  it('does not treat prose or mapping-table rows as package headings', () => convergenceFixture(({ materials, decision, put, invoke }) => {
    put(materials, 'decision-log.md', decision.replace('#### WP1 — controlled', '### 结果 — controlled').replace('#### WP2 — second', '### 第二结果 — second') + '\n正文提到 工作包 1 — 旧映射见附录。\n\n| 工作包 1 | WP1 | controlled |\n');
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual([]);
    expect(report.convergence.gaps).toContain('权威模块集合未取得或重复');
  }));
  it('still requires a package table when neither form exists', () => convergenceFixture(({ materials, decision, put, invoke }) => {
    put(materials, 'decision-log.md', decision.replace('#### WP1 — controlled', '### 结果 — controlled').replace('#### WP2 — second', '### 第二结果 — second'));
    const report = invoke(1);
    expect(report.convergence.expected_modules).toEqual([]);
    expect(report.convergence.complete).toBe(false);
    expect(report.errors.join('\n')).toContain('decision-log.md: 权威模块集合未取得或重复');
  }));
});

// A readable original is a trace fact, not a completion verdict. Completion is
// only the existing final-chain producer's completed state; these cases keep
// the two layers separate without adding a new state or progress object.
describe('declared originals are trace only', () => {
  function traceCase({ evidence, material = '# Controlled\n', files = [], facts = '' }) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-trace-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(repo, 'workflows/make-decision/SKILL.md', '# Controlled\n## 方法\nOwned observation.\n');
      put(repo, 'workflows/make-decision/steps.json', { schema_version: '2.0.0', stage_slug: 'make-decision', steps: [{ step_id: 1, step_slug: 'case-step', method_anchor: '方法', requires_user_reply: false, observable_result: 'Controlled. 判定消费：workflows/make-decision/SKILL.md#方法；原件：controlled original', completion_evidence: evidence }] });
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'trace-case', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
      put(task, 'facts.jsonl', facts);
      put(materials, 'decision-log.md', material);
      put(materials, 'step-consumer-design.md', '| [controlled](../../workflows/make-decision/steps.json#L1) `case-step` | observation | human | owner |');
      for (const [path, value] of files) put(task, path, value);
      const report = checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: repo, stage: 'make-decision' });
      return report.stages[0].steps[0];
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  const facts = { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' };
  const human = { source: 'workflows/make-decision/steps.json', step_slug: 'case-step', reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read the named controlled observation.', criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [] };
  const humanFacts = JSON.stringify({ record_kind: 'stage', task_id: 'trace-case', stage: 'make-decision', source: 'controlled', evidence: { value: [{ ref: 'quality/evidence/case.json', source: 'workflows/make-decision/steps.json', step_slug: 'case-step' }] } }) + '\n';

  it('a readable original is 已留痕/unavailable, never completed', () => {
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n' })).toMatchObject({ judgment: '已留痕', state: 'unavailable' });
  });
  it('a self-report without the declared original is 未留痕', () => {
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n本步已完成。\n', facts: JSON.stringify({ record_kind: 'stage', task_id: 'trace-case', stage: 'make-decision', source: 'self report', note: '已完成' }) + '\n' })).toMatchObject({ judgment: '未留痕' });
  });
  it('an empty-shell section is 未留痕', () => {
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n   \n' })).toMatchObject({ judgment: '未留痕' });
  });
  it('an unrelated research file is trace only', () => {
    expect(traceCase({ evidence: [{ kind: 'research_report', uri_or_path: 'quality/evidence/research/other-topic.json' }, facts], files: [['quality/evidence/research/other-topic.json', { topic: 'unrelated' }]] })).toMatchObject({ judgment: '已留痕', state: 'unavailable' });
  });
  it('a stored user reply is trace only', () => {
    expect(traceCase({ evidence: [{ kind: 'human_confirmation', uri_or_path: 'quality/evidence/human-confirmations/reply.json' }, facts], files: [['quality/evidence/human-confirmations/reply.json', { stage: 'make-decision', decision: 'approved', reply: '好' }]] })).toMatchObject({ judgment: '已留痕', state: 'unavailable' });
  });
  it('an old direction review is trace only', () => {
    // TCR-P4-T005 (A6): a review original now has to carry its task and result
    // pointer. The fixture supplies them; the "trace only" meaning is unchanged.
    expect(traceCase({ evidence: [{ kind: 'review', uri_or_path: 'quality/reviews/direction.json' }, facts], files: [['quality/reviews/direction.json', { task_id: 'trace-case', stage: 'make-decision', review_track: 'direction', status: 'available', result_ref: 'quality/reviews/direction.json' }]] })).toMatchObject({ judgment: '已留痕', state: 'unavailable' });
  });
  function stageScopeCase(material) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-scope-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(repo, 'workflows/make-decision/SKILL.md', '# C\n## 方法\nOwned.\n');
      put(repo, 'workflows/build-code/SKILL.md', '# C\n## 方法\nOwned.\n');
      const manifest = (stage, slug) => ({ schema_version: '2.0.0', stage_slug: stage, steps: [{ step_id: 1, step_slug: slug, method_anchor: '方法', requires_user_reply: false, observable_result: `Controlled. 判定消费：workflows/${stage}/SKILL.md#方法；原件：decision-log.md#级别与路线`, completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' }] }] });
      put(repo, 'workflows/make-decision/steps.json', manifest('make-decision', 'case-step'));
      put(repo, 'workflows/build-code/steps.json', manifest('build-code', 'first'));
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'scope-case', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', material);
      put(materials, 'step-consumer-design.md', '| [make](x) `case-step` | observation | human | owner |\n| [build](x) `first` | observation | human | owner |\n');
      return checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: repo });
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it('scopes a numeric invalidation to its named stage and leaves another stage alone', () => {
    const report = stageScopeCase('# C\n## 级别与路线\n- 推荐级别：复杂\n- 失效步骤：1；阶段：make-decision\n');
    expect(report.stages.find(stage => stage.stage === 'make-decision').steps[0]).toMatchObject({ judgment: '待重做', state: 'incomplete' });
    expect(report.stages.find(stage => stage.stage === 'build-code').steps[0].judgment).not.toBe('待重做');
  });
  it('reports an unknown invalidated slug instead of silently ignoring it', () => {
    const report = stageScopeCase('# C\n## 级别与路线\n- 推荐级别：复杂\n- 失效步骤：no-such-step；阶段：make-decision\n');
    expect(report.errors.join('\n')).toContain('未匹配当前阶段步骤表');
    expect(report.limits.join('\n')).toContain('未知失效范围未判');
    expect(report.stages.find(stage => stage.stage === 'make-decision').steps[0].judgment).not.toBe('待重做');
  });
  it('does not apply an invalidation without a recognizable stage', () => {
    const report = stageScopeCase('# C\n## 级别与路线\n- 推荐级别：复杂\n- 失效步骤：1\n');
    expect(report.errors.join('\n')).toContain('未写可识别阶段');
    expect(report.stages.find(stage => stage.stage === 'make-decision').steps[0].judgment).not.toBe('待重做');
  });
  function levelCase(material) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-level-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'level-case', baseline_commit: 'HEAD', target_repo_root: resolve('.'), activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', material);
      return checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: resolve('.'), stage: 'make-decision' });
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it('does not pick the first or last recommendation when the authority section conflicts', () => {
    const report = levelCase('# C\n## 级别与路线\n- 推荐级别：轻档\n- 推荐级别：复杂\n');
    expect(report.stages[0].definition).toBe('unavailable');
    expect(report.errors.join('\n')).toContain('多个不同推荐');
  });
  it('does not trust a fenced-only declaration when no current choice exists outside fences', () => {
    const report = levelCase('# C\n## 级别与路线\n```\n- 用户选择：轻档\n```\n');
    expect(report.stages[0].source).toBe('workflows/make-decision/steps.json');
  });
  it('ignores a fenced level example and uses the single current recommendation', () => {
    const report = levelCase('# C\n## 级别与路线\n```\n- 推荐级别：轻档\n```\n- 推荐级别：复杂\n');
    expect(report.stages[0].source).toBe('workflows/make-decision/steps.json');
    expect(report.level).toBe('- 推荐级别：复杂');
  });
  it('uses the existing 小改动 level name for the light flow', () => {
    const report = levelCase('# C\n## 级别与路线\n- 推荐级别：小改动\n');
    expect(report.stages[0].source).toContain('/flows/small/');
    // P1/T003: the small route is seven steps now (九步改七步).
    expect(report.stages[0].steps).toHaveLength(7);
  });
  // The v2 template writes `### 级别与路线` inside `## 1. 入口`; a reader that
  // only accepts `##` silently takes the complex table instead.
  it('reads the v2 template subsection form as the current 级别与路线 area', () => {
    const report = levelCase('# C\n## 1. 入口\n### 级别与路线\n- 推荐级别：小改动\n');
    expect(report.stages[0].source).toContain('/flows/small/');
  });
  it('keeps the complex fallback when no level is recorded', () => {
    const report = levelCase('# C\n');
    expect(report.stages[0].source).toBe('workflows/make-decision/steps.json');
    expect(report.level).toContain('未读到级别事实');
  });
  it('does not treat a 级别与路线历史 heading as the current section', () => {
    const report = levelCase('# C\n## 级别与路线历史\n- 推荐级别：轻档\n');
    expect(report.stages[0].source).toBe('workflows/make-decision/steps.json');
  });
  it('reports conflicting user choices as unjudged', () => {
    const report = levelCase('# C\n## 级别与路线\n- 推荐级别：复杂\n- 用户选择：轻档\n- 用户选择：复杂\n');
    expect(report.stages[0].definition).toBe('unavailable');
    expect(report.errors.join('\n')).toContain('多个不同用户选择');
  });
  // ORACLE-PLANNING-ROUTE-PROJECTION: the planning flow table is selected by the
  // decision log's own route, independent of a symlinked material root and of
  // whether the producer could verify the choice's original ref.
  function planningRouteCase({ linkRoot = false, choiceRef = true } = {}) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-planning-route-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'planning-route', baseline_commit: 'HEAD', target_repo_root: root, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      if (choiceRef) put(task, 'quality/evidence/choice.md', '规划；受控夹具选择。\n');
      put(materials, 'decision-log.md', '# C\n## 级别与路线\n- 用户选择：规划\n- 原 ref：quality/evidence/choice.md\n');
      const materialRoot = linkRoot ? join(root, 'materials-link') : materials;
      if (linkRoot) symlinkSync(materials, materialRoot, 'dir');
      return checker.runStageStepsCheck({ taskPath: task, materialRoot, repoRoot: resolve('.'), stage: 'make-decision', step: 2, card: true });
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it('projects the planning step table from the decision log user choice', () => {
    const report = planningRouteCase();
    expect(report.stages[0].source).toBe('workflows/make-decision/flows/planning/steps.json');
    expect(report.card?.step_slug).toBe('direction-outline');
  });
  it('keeps the planning projection when the material root is reached through a symlink', () => {
    const report = planningRouteCase({ linkRoot: true });
    expect(report.stages[0].source, JSON.stringify(report.level)).toBe('workflows/make-decision/flows/planning/steps.json');
    expect(report.card?.step_slug).toBe('direction-outline');
  });
  it('projects the single written choice and names it unverified when the producer cannot confirm the ref', () => {
    const report = planningRouteCase({ choiceRef: false });
    expect(report.stages[0].source).toBe('workflows/make-decision/flows/planning/steps.json');
    expect(report.level).toContain('选择原件未核');
  });
  function sharedTraceCase() {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-shared-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(repo, 'workflows/make-decision/SKILL.md', '# C\n## 方法\nOwned.\n');
      const evidence = [{ kind: 'review', uri_or_path: 'quality/reviews/' }, { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' }];
      put(repo, 'workflows/make-decision/steps.json', { schema_version: '2.0.0', stage_slug: 'make-decision', steps: [
        { step_id: 1, step_slug: 'first', method_anchor: '方法', requires_user_reply: false, observable_result: 'Controlled. 判定消费：workflows/make-decision/SKILL.md#方法；原件：quality/reviews/', completion_evidence: evidence },
        { step_id: 2, step_slug: 'second', method_anchor: '方法', requires_user_reply: false, observable_result: 'Controlled. 判定消费：workflows/make-decision/SKILL.md#方法；原件：quality/reviews/', completion_evidence: evidence },
      ] });
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'shared-case', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(task, 'quality/reviews/one.json', { stage: 'make-decision', status: 'available' });
      put(materials, 'decision-log.md', '# C\n## 级别与路线\n- 推荐级别：复杂\n');
      put(materials, 'step-consumer-design.md', '| [x](x) `first` | observation | human | owner |\n| [x](x) `second` | observation | human | owner |\n');
      return checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: repo, stage: 'make-decision' }).stages[0].steps;
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  // TCR-P4-T005: the shared directory is now navigation for every step. Its old
  // 已留痕 reading credited a directory as generic trace; the declaration must
  // instead read a named file or the producer's unique dynamic ref.
  it('labels a shared directory as navigation rather than step-specific evidence', () => {
    const steps = sharedTraceCase();
    expect(steps).toHaveLength(2);
    for (const step of steps) {
      expect(step.judgment).toBe('未留痕');
      expect(step.state).not.toBe('completed');
      expect(step.evidence[0].present).toBe(false);
      expect(step.evidence[0].reason).toContain('目录仅作导航');
      expect(step.gap).toContain('目录仅作导航');
    }
  });
  it('does not complete a producer row without its current skill read when its declared physical piece is missing', () => {
    const row = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(row).toMatchObject({ judgment: '未判定', state: 'unavailable' });
    expect(row.gap).toContain('当次技能读取');
  });
  // A2/F2 target negative: a directory is navigation, so a step whose only
  // declaration is a directory cannot be reported completed even when the producer
  // says so.
  it('does not complete a producer row whose declaration is only a directory', () => {
    const row = traceCase({ evidence: [{ kind: 'review', uri_or_path: 'quality/reviews/' }, facts],
      files: [['quality/reviews/one.json', { task_id: 'trace-case', stage: 'make-decision', status: 'available', result_ref: 'quality/reviews/one.json' }]],
      facts: humanFacts });
    expect(row.state).not.toBe('completed');
    expect(row.evidence[0].present).toBe(false);
    expect(row.evidence[0].reason).toContain('目录仅作导航');
  });
  it('a historical-looking heading is not the declared section', () => {
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线历史\n旧方向\n' })).toMatchObject({ judgment: '未留痕' });
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线（历史）\n旧方向\n' })).toMatchObject({ judgment: '未留痕' });
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线：走哪条路线？\n真实记录。\n' })).toMatchObject({ judgment: '已留痕' });
    expect(traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 1. 入口\n### 级别与路线\n真实记录。\n' })).toMatchObject({ judgment: '已留痕' });
  });
  it('only the existing producer with the current skill read can establish completion', () => {
    const row = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(row).toMatchObject({ judgment: '未判定', state: 'unavailable' });
    expect(row.gap).toContain('当次技能读取');
  });
  it('reads numeric and multiple invalidation lines', () => {
    const numeric = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n- 失效步骤：1；阶段：make-decision\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(numeric).toMatchObject({ judgment: '待重做', state: 'incomplete' });
    const ranged = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n- 失效步骤：1～2；阶段：make-decision\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(ranged).toMatchObject({ judgment: '待重做', state: 'incomplete' });
    const multiple = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n- 失效步骤：other-step；阶段：make-decision\n- 失效步骤：case-step；阶段：make-decision\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(multiple).toMatchObject({ judgment: '待重做', state: 'incomplete' });
  });
  it('an invalidated step cannot stay completed from old producer facts', () => {
    const row = traceCase({ evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, facts], material: '# C\n## 级别与路线\n真实记录。\n- 失效步骤：case-step；阶段：make-decision\n', files: [['quality/evidence/case.json', human]], facts: humanFacts });
    expect(row).toMatchObject({ judgment: '待重做', state: 'incomplete' });
  });
});

describe('AC token boundaries, ranges and D-001 field scope', () => {
  function acField(ac, acRows, fullReport = false) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-ac-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'ac-case', baseline_commit: 'HEAD', target_repo_root: root, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', ['# C', '', '## 级别与路线', '- 推荐级别：复杂', '', '## 工作包与决定', '', '#### WP1 — controlled', '- **结果与消费者**：受控结果；消费者是 controlled consumer。', '', '#### D-001 — controlled decision', '- **做什么**：读取受控原件并报告缺口。', '- **不做什么**：不写运行时。', '- **风险**：缺证据误报。', '', ...acRows.map(row => `| ${row} | 受控结果可回读 | 目标内容明确 |`), '| OI-001 | 待独立核对 | owner：受控维护者 |', '', '## 旧编号对照', '| 决定 1 | D-001 |', '', '细化：`quality/evidence/decision-log-refs/module-details.md`', '清单：`quality/evidence/decision-log-refs/convergence-checklist.md`', ''].join('\n'));
      put(task, 'quality/evidence/decision-log-refs/module-details.md', '# Details\n## 1 module\nread only.\n');
      put(task, 'quality/evidence/decision-log-refs/convergence-checklist.md', `| 1 controlled | D-001 做什么 | D-001 不做什么 | D-001＋details§1 | ${ac} | D-001 风险 | 无 | controlled consumer | OI-001 | 已收敛 |\n`);
      const report = checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: resolve('.'), stage: 'make-decision' });
      return fullReport ? report : report.modules[0]?.fields.find(field => field.name === '验收')?.present;
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it.each([['AC-01', ['AC-01']], ['AC-C06-1', ['AC-C06-1']], ['AC-D01', ['AC-D01']]])('accepts legal %s', (ac, rows) => expect(acField(ac, rows)).toBe(true));
  it.each([['AC-C06-1-junk', ['AC-C06-1']], ['AC-C06', ['AC-C06-1']], ['AC-C06-1～3 with one row', ['AC-C06-1']]])('rejects %s instead of truncating', (ac, rows) => expect(acField(ac, rows)).toBe(false));
  it('expands a full range only when every endpoint row exists', () => {
    expect(acField('AC-C06-1～3', ['AC-C06-1', 'AC-C06-2', 'AC-C06-3'])).toBe(true);
    expect(acField('AC-C06-1～3', ['AC-C06-1', 'AC-C06-2'])).toBe(false);
  });
  it('a bare D-001 does not fill the acceptance field', () => {
    expect(acField('D-001', ['AC-C06-1'])).toBe(false);
    expect(acField('D-001＋AC-C06-1', ['AC-C06-1'])).toBe(true);
  });  it('supports AC-D01 numeric-suffix ranges and rejects left-adjacent tokens', () => {
    expect(acField('AC-D01～D03', ['AC-D01', 'AC-D02', 'AC-D03'])).toBe(true);
    expect(acField('XAC-01', ['AC-01'])).toBe(false);
    expect(acField('AC-C06-1＋AC-C06-1-junk', ['AC-C06-1'])).toBe(false);
  });
  it('rejects cross-prefix range ends and prefix-adjacent contamination', () => {
    expect(acField('AC-D01～AC-X03', ['AC-D01', 'AC-D02', 'AC-D03'])).toBe(false);
    expect(acField('AC-D01～AC-E03', ['AC-D01', 'AC-D02', 'AC-D03'])).toBe(false);
    expect(acField('AC-C07-010～AC-OTHER-011', ['AC-C07-010', 'AC-C07-011'])).toBe(false);
    expect(acField('AC-C07-010、prefixAC-C07-010', ['AC-C07-010'])).toBe(false);
    expect(acField('AC-C07-010～AC-C07-011', ['AC-C07-010', 'AC-C07-011'])).toBe(true);
    expect(acField('AC-C07-010', ['AC-C07-010'])).toBe(true);
    const report = acField('AC-D01～AC-X03', ['AC-D01', 'AC-D02', 'AC-D03'], true);
    expect(report.errors.join('\n')).toContain('AC-D01～AC-X03');
    expect(report.convergence.complete).toBe(false);
  });
  it('treats Chinese decision references with the same field boundary as D ids', () => {
    expect(acField('决定 1', ['AC-C06-1'])).toBe(false);
    expect(acField('决定 1＋AC-C06-1', ['AC-C06-1'])).toBe(true);
    expect(acField('决定 01＋AC-C06-1', ['AC-C06-1'])).toBe(true);
  });

});

describe('light route reads its declared step table', () => {
  it('uses flows/small/steps.json when the decision declares 轻档', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-light-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'light-case', baseline_commit: 'HEAD', target_repo_root: root, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', '# C\n## 级别与路线\n- 推荐级别：轻档\n');
      const report = checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: resolve('.'), stage: 'make-decision' });
      expect(report.stages[0].source).toBe('workflows/make-decision/flows/small/steps.json');
      expect(report.stages[0].steps).toHaveLength(7);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

// C06 P1/T001-T002 frozen oracle. The public seams are the checker CLI and the
// three workflow method/step contracts; expected values come from D-026/D-032,
// FR-C06-012 and AC-C06-7, not from the current implementation.
// DO NOT TOUCH in this prewrite task: checker, steps, SKILL, spec/Phase/index,
// final-chain-runner, task-store, run-checks, build-prd and every other test.
// Read and check the same controlled installation. The real CLI resolves
// methods from its own package, never from a business repository or --repo-root.
function fixtureChecker(repo) {
  const tool = join(repo, 'tools/cli/check-stage-steps.mjs');
  mkdirSync(dirnameOf(tool), { recursive: true });
  writeFileSync(tool, readFileSync(entry));
  for (const dir of ['runtime', 'src', 'config']) symlinkSync(resolve(dir), join(repo, dir), 'dir');
  return tool;
}
function p1CurrentCardFixture({ singleStep = false } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-current-card-')));
  const task = join(root, 'Projects/controlled/tasks/card-case');
  const repo = join(root, 'repo'), materials = join(repo, 'specs/card-case');
  const put = (base, path, value) => {
    const file = join(base, path);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value));
  };
  const stages = ['make-decision', 'build-plan', 'build-code'];
  for (const stage of stages) {
    put(repo, `workflows/${stage}/SKILL.md`, readFileSync(resolve(`workflows/${stage}/SKILL.md`), 'utf8'));
    const stepsText = readFileSync(resolve(`workflows/${stage}/steps.json`), 'utf8');
    put(repo, `workflows/${stage}/steps.json`, stepsText);
    // 夹具服从真实声明面：steps.json 里声明过的技能文件也复制进来，
    // 否则挂载后「技能文件不存在」会让本夹具假红。
    for (const step of JSON.parse(stepsText).steps) {
      for (const ref of [step.skill, ...(step.method_refs ?? [])]) {
        const file = typeof ref === 'string' ? ref.split('#')[0] : ref?.file;
        if (file) put(repo, file, readFileSync(resolve(file), 'utf8'));
      }
    }
  }
  if (singleStep) {
    put(repo, 'workflows/make-decision/SKILL.md', '# Controlled\n## 方法\nOwned observation.\n## End\nOther bytes.\n');
    put(repo, 'workflows/make-decision/steps.json', {
      schema_version: '2.0.0', stage_slug: 'make-decision', steps: [{
        step_id: 1, step_slug: 'current-step', method_anchor: '方法', requires_user_reply: false,
        observable_result: 'Controlled current identity. 判定消费：SKILL.md#方法；原件：quality/evidence/steps/current.json',
        completion_evidence: [
          { kind: 'quality_evidence', uri_or_path: 'quality/evidence/steps/current.json' },
          { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' },
        ],
      }],
    });
  }
  put(task, 'task.json', {
    schema_version: '1.0.0', project_name: 'controlled', task_id: 'card-case',
    baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post',
  });
  put(task, 'facts.jsonl', '');
  // TCR-P4-T005 (F2): the single step declares this original; write it so the
  // declaration face is satisfied and these oracles keep testing identity/capture.
  put(task, 'quality/evidence/steps/current.json', { task_id: 'card-case', step_slug: 'current-step', phase: 'P1', observation: 'Controlled declared original.' });
  put(materials, 'decision-log.md', '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n');
  put(materials, 'spec.md', '# Controlled current specification\n');
  put(materials, 'phases/index.md', '# Pure pointer index\n## Execution Index\n| 阶段 | 权威引用 |\n| --- | --- |\n| `P1` | `phases/P1-controlled.md` |\n');
  put(materials, 'phases/P1-controlled.md', '# Phase P1\n## L1\n### T001\nControlled current task.\n');
  const mappings = [];
  for (const stage of stages) {
    const manifest = JSON.parse(readFileSync(join(repo, `workflows/${stage}/steps.json`), 'utf8'));
    for (const step of manifest.steps) mappings.push(`| [controlled](../../workflows/${stage}/steps.json#L1) \`${step.step_slug}\` | observation | human | owner |`);
  }
  put(materials, 'step-consumer-design.md', mappings.join('\n'));
  // TCR-P1-001: enrich only fixture prerequisites. A successful skip now has
  // tracked Phase material and the real existing current cursor, not a label.
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=Controlled fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'Controlled current materials']]) {
    const git = spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
    if (git.status !== 0) throw Error(`fixture git setup failed: ${git.stderr}`);
  }
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  const cursor = { record_kind: 'stage', task_id: 'card-case', stage: 'build-code', phase_progress: {
    phase_id: 'P1', task_id: 'T001', phases_head: head, base_head: head, recorded_at: new Date().toISOString(),
  } };
  put(task, 'facts.jsonl', JSON.stringify(cursor) + '\n');
  const tool = singleStep ? fixtureChecker(repo) : entry;
  const invoke = args => {
    const result = spawnSync(process.execPath, [
      tool, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${repo}`, ...args, '--json',
    ], { cwd: repo, encoding: 'utf8' });
    return { ...result, report: JSON.parse(result.stdout) };
  };
  return { root, task, repo, materials, put, invoke, head, cursor, tool };
}

describe('ORACLE-P1-CARD current step public CLI contract', () => {
  it.each([
    [5, 'outline-talk', true],
    [6, 'adversarial-direction-check', false],
    [8, 'module-breadth-confirm', true],
  ])('make-decision step %i projects only itself and prerequisites, with an executable card', (stepId, slug, needsReply) => {
    const fixture = p1CurrentCardFixture();
    try {
      const result = fixture.invoke(['--stage=make-decision', `--step=${stepId}`, '--card', '--phase=P1']);
      expect(result.status).not.toBe(0);
      expect(result.report.stages).toHaveLength(1);
      expect(result.report.stages[0].steps.map(step => step.step_id),
        '--step must not expand the whole stage').toEqual(Array.from({ length: stepId }, (_, index) => index + 1));
      const card = result.report.card;
      expect(card).toMatchObject({ stage: 'make-decision', step_id: stepId, step_slug: slug });
      for (const field of ['result', 'entry', 'stop', 'self_check']) {
        expect(card[field], `card.${field} must be readable`).toEqual(expect.any(String));
        expect(card[field].trim().length, `card.${field} must not be empty`).toBeGreaterThan(0);
      }
      expect(card.self_check).toContain(`--step=${stepId}`);
      expect(card.paths.length).toBeGreaterThan(0);
      expect(card.paths.length).toBeLessThanOrEqual(3);
      expect(card.evidence.length).toBeGreaterThan(0);
      expect(card.requires_user_reply).toBe(needsReply);
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  });

  it.each(['build-plan', 'build-code'])('%s step 1 also projects a readable current card', (stage) => {
    const fixture = p1CurrentCardFixture();
    try {
      const result = fixture.invoke([`--stage=${stage}`, '--step=1', '--card', '--phase=P1']);
      expect(result.status, 'build-plan 第 1 步未留痕应退非零；build-code 第 1 步已留痕仍退 0').toBe(stage === 'build-plan' ? 1 : 0);
      expect(result.report.card).toMatchObject({ stage, step_id: 1 });
      expect(result.report.stages[0].steps.map(step => step.step_id),
        '--step must not expand the whole stage').toEqual([1]);
      expect(result.report.card.paths.length).toBeGreaterThan(0);
      expect(result.report.card.paths.length).toBeLessThanOrEqual(3);
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  });

  it('rejects identical artifact bytes whose identity belongs to an old run', () => {
    const fixture = p1CurrentCardFixture({ singleStep: true });
    try {
      const oldArtifact = {
        task_id: 'card-case', run_id: 'old-run', step_slug: 'current-step',
        artifact_sha: 'a'.repeat(64), created_at: '2026-11-01T00:00:00.000Z', observation: 'same bytes',
      };
      const oldBytes = JSON.stringify(oldArtifact);
      fixture.put(fixture.task, 'quality/evidence/steps/current.json', oldBytes);
      fixture.put(fixture.task, 'quality/evidence/steps/old-run-copy.json', oldBytes);
      expect(readFileSync(join(fixture.task, 'quality/evidence/steps/current.json'), 'utf8'))
        .toBe(readFileSync(join(fixture.task, 'quality/evidence/steps/old-run-copy.json'), 'utf8'));
      const oldRun = fixture.invoke(['--stage=make-decision', '--step=1', '--run-id=current-run']);
      expect(oldRun.status).not.toBe(0);
      expect(oldRun.report.stages[0].steps[0].judgment,
        'same bytes from old-run must not become current-run evidence').toBe('未留痕');
      expect(oldRun.report.stages[0].steps[0].evidence[0].present).toBe(false);
      expect(oldRun.report.stages[0].steps[0].evidence[0].reason).toContain('old-run');

      fixture.put(fixture.task, 'quality/evidence/steps/current.json', {
        ...oldArtifact, run_id: 'current-run', created_at: '2026-11-01T01:00:00.000Z',
      });
      const currentRun = fixture.invoke(['--stage=make-decision', '--step=1', '--run-id=current-run']);
      expect(currentRun.status).toBe(0);
      expect(currentRun.report.stages[0].steps[0].judgment).toBe('已留痕');
      expect(currentRun.report.stages[0].steps[0].evidence[0].present).toBe(true);
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  });

  it('requires reason/owner/recovery for a skip and keeps its unresolved closeout gap incomplete at exit 0', () => {
    const fixture = p1CurrentCardFixture();
    const reason = '等待真实骨架答复';
    const owner = '阶段主会话';
    const recovery = '取得真实骨架答复后重跑第5步';
    try {
      const missingOwner = fixture.invoke([
        '--stage=make-decision', '--skip-with-gap=5', `--reason=${reason}`, `--recovery=${recovery}`,
        '--phase=P1', '--card',
      ]);
      expect(missingOwner.status).not.toBe(0);
      expect(missingOwner.report.errors.join('\n')).toMatch(/owner|负责人/);
      expect(missingOwner.report.card.step_id).toBe(5);
      expect(missingOwner.report.skip_gap).toBeNull();

      const skipped = fixture.invoke([
        '--stage=make-decision', '--skip-with-gap=5', `--reason=${reason}`, `--owner=${owner}`,
        `--recovery=${recovery}`, '--phase=P1', '--card',
      ]);
      expect(skipped.status).not.toBe(0);
      expect(skipped.report.card.step_id).toBe(5);
      expect(skipped.report.skip_next).toEqual({ step_id: 6, step_slug: 'adversarial-direction-check' });
      expect(skipped.report.skip_gap).toMatchObject({
        stage: 'make-decision', step_id: 5, step_slug: 'outline-talk', reason, owner, recovery, phase: 'P1',
      });
      const ref = skipped.report.skip_gap.evidence_ref;
      expect(ref).toMatch(/^quality\/evidence\//);
      const saved = JSON.parse(readFileSync(join(fixture.task, ref), 'utf8'));
      expect(saved).toMatchObject({
        task_id: 'card-case', stage: 'make-decision', step_id: 5, step_slug: 'outline-talk',
        reason, owner, recovery, phase: 'P1',
      });
      expect(saved.created_at).toEqual(expect.any(String));
      expect(skipped.report.closeout).toMatchObject({ state: 'incomplete' });
      expect(skipped.report.closeout.gaps).toEqual(expect.arrayContaining([
        expect.objectContaining({ step_id: 5, reason, owner, recovery }),
      ]));

      const closeoutReadback = fixture.invoke(['--stage=make-decision', '--step=6', '--card', '--phase=P1']);
      expect(closeoutReadback.status).not.toBe(0);
      expect(closeoutReadback.report.closeout.state,
        'an unresolved named skip must not be closed as completed').toBe('incomplete');
      expect(closeoutReadback.report.closeout.gaps).toEqual(expect.arrayContaining([
        expect.objectContaining({ step_id: 5, evidence_ref: ref }),
      ]));
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  });
});

describe('ORACLE-P1-BASELINE material simplification and reading baseline', () => {
  it('removes the duplicate make-decision observable-result table while retaining steps.json as authority', () => {
    const skill = readFileSync(resolve('workflows/make-decision/SKILL.md'), 'utf8');
    const manifest = JSON.parse(readFileSync(resolve('workflows/make-decision/steps.json'), 'utf8'));
    expect(manifest.steps).toHaveLength(15);
    expect(skill).not.toContain('可核运行清单：以下15行投影本阶段步骤表');
    expect(skill).not.toContain('| step_slug | 完成判据（observable_result） |');
    for (const step of manifest.steps) expect(skill).not.toContain(`| \`${step.step_slug}\` |`);
  });

  it('binds each of the seven build-code fact steps to named step-specific originals, never facts-only or generic directories', () => {
    const manifest = JSON.parse(readFileSync(resolve('workflows/build-code/steps.json'), 'utf8'));
    const expected = new Map([
      [3, [/diff|commit/i]],
      [6, [/acceptance|ac[-_]|ui/i]],
      [7, [/diff[-_/]?scan|diff/i]],
      [10, [/acceptance[-_/]?trace|ac[-_/]?trace/i]],
      [11, [/spec[-_/]?analyze/i]],
      [12, [/handoff/i]],
    ]);
    const first = manifest.steps.find(step => step.step_id === 1);
    const firstNamed = (first.completion_evidence ?? []).filter(item =>
      item.uri_or_path && item.uri_or_path !== 'facts.jsonl' && item.uri_or_path !== './facts.jsonl' && !item.uri_or_path.endsWith('/'));
    expect(firstNamed.length, 'read-current-task-documents must not remain facts-only').toBeGreaterThan(0);
    expect(firstNamed.length).toBeLessThanOrEqual(3);
    for (const pattern of [/decision-log\.md/, /spec\.md/, /phases\/[^/]+\.md/]) {
      expect(firstNamed.some(item => pattern.test(item.uri_or_path)),
        `read-current-task-documents missing ${pattern}`).toBe(true);
    }
    for (const [stepId, patterns] of expected) {
      const step = manifest.steps.find(item => item.step_id === stepId);
      const named = (step.completion_evidence ?? []).filter(item =>
        item.uri_or_path && item.uri_or_path !== 'facts.jsonl' && item.uri_or_path !== './facts.jsonl' && !item.uri_or_path.endsWith('/'));
      expect(named.length, `${step.step_slug} must not remain facts-only or use a generic directory`).toBeGreaterThan(0);
      expect(named.length, `${step.step_slug} declares at most three original paths`).toBeLessThanOrEqual(3);
      for (const pattern of patterns) {
        expect(named.some(item => pattern.test(item.uri_or_path)), `${step.step_slug} missing ${pattern}`).toBe(true);
      }
    }
  });

  it('requires five raw before/after baseline readings in every main-stage method without an improvement claim', () => {
    for (const stage of ['make-decision', 'build-plan', 'build-code']) {
      const skill = readFileSync(resolve(`workflows/${stage}/SKILL.md`), 'utf8');
      const lines = skill.split(/\r?\n/).filter(line => line.startsWith('阅读基线：'));
      expect(lines, `${stage} needs one explicit reading-baseline contract`).toHaveLength(1);
      const line = lines[0] ?? '';
      for (const field of ['路径', '字节', '跳步', '返工', 'Phase 时长', '前后', '原始读数']) {
        expect(line, `${stage} baseline missing ${field}`).toContain(field);
      }
      expect(line).toMatch(/不宣称|只建立基线/);
      expect(line, `${stage} baseline must not claim a percentage improvement`).not.toMatch(/\d+(?:\.\d+)?\s*%/);
    }
  });
});

// TCR-P1-001 approved by original independent Spec reader, task original 026.
// Existing ORACLE-P1 assertions above remain unchanged.
describe('ORACLE-P1-CARD TCR-P1-001 current originals and unresolved gaps', () => {
  async function gapOriginal(f, identity = { phase: 'P1' }) {
    const { openTask } = await import('../../runtime/task/task-handle.mjs');
    const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
    const gap = { task_id: 'card-case', stage: 'make-decision', step_id: 1, step_slug: 'current-step',
      reason: 'missing current input', owner: 'controlled owner', recovery: 'provide current input',
      created_at: '2026-01-01T00:00:00.000Z', ...identity };
    const path = await task.appendRecord({ dir: 'quality/evidence', slug: 'step-gap', ext: 'json', bytes: JSON.stringify(gap) });
    return { ...gap, evidence_ref: path.slice(f.task.length + 1) };
  }
  function completion(f, { phase = 'P1', invalidated = false } = {}) {
    const ref = 'quality/evidence/2026-11-02-099-current-observation.json';
    const source = 'workflows/make-decision/steps.json';
    const human = { task_id: 'card-case', source, step_slug: 'current-step', phase,
      reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read current owned result.',
      criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [],
      created_at: '2026-02-01T00:00:00.000Z' };
    f.put(f.repo, 'workflows/make-decision/SKILL.md', '# Controlled\n## 方法\nOwned observation.\n');
    f.put(f.materials, 'decision-log.md', '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n' + (invalidated ? '- 失效步骤：current-step；阶段：make-decision\n' : ''));
    f.put(f.materials, 'step-consumer-design.md', '| [controlled](../../workflows/make-decision/steps.json#L1) `current-step` | observation | human | owner |');
    f.put(f.task, ref, human);
    f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision', source: 'controlled',
      evidence: { value: [{ ref, source, step_slug: 'current-step' }] } }].map(row => JSON.stringify(row)).join('\n') + '\n');
    return ref;
  }
  it.each([['--phase=P2', { phase: 'P1' }], ['--commit=new-sha', { commit: 'old-sha' }], ['--run-id=new-run', { run_id: 'old-run' }]])('keeps unresolved original visible after %s', async (flag, identity) => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const gap = await gapOriginal(f, identity);
      const result = f.invoke(['--stage=make-decision', '--step=1', flag]);
      expect(result.status).not.toBe(0);
      expect(result.report.closeout).toMatchObject({ state: 'incomplete', gaps: [expect.objectContaining({ evidence_ref: gap.evidence_ref, owner: gap.owner, recovery: gap.recovery })] });
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each([['P0', false], ['P1', true]])('does not clear a current gap with producer completion phase=%s invalidated=%s', async (phase, invalidated) => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const gap = await gapOriginal(f);
      completion(f, { phase, invalidated });
      // A current trace is not the old producer's completion proof.
      f.put(f.task, 'quality/evidence/steps/current.json', { task_id: 'card-case', step_slug: 'current-step', phase: 'P1', observation: 'Current readable trace only.' });
      const producer = runFinalChainCheck({ taskPath: f.task, materialRoot: f.materials, workflowRoot: f.repo });
      // This must hit the real producer-completed seam, not an unavailable fixture.
      expect(producer.workflow_steps.find(row => row.step_slug === 'current-step').state).toBe('completed');
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1']);
      expect(result.report.closeout.gaps).toEqual([expect.objectContaining({ evidence_ref: gap.evidence_ref })]);
      expect(result.report.stages[0].steps[0].state).not.toBe('completed');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each([false, true])('rejects a producer note for current invalid trace even with self-declared completed=%s', async selfDeclared => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const gap = await gapOriginal(f);
      completion(f, { phase: 'P0' });
      const ref = 'quality/evidence/current-invalid-observation.json';
      const source = 'workflows/make-decision/steps.json', step_slug = 'current-step';
      f.put(f.task, ref, { task_id: 'card-case', source, step_slug, phase: 'P1',
        observation: 'Current trace has no reader, inputs or criterion.', created_at: '2026-02-02T00:00:00.000Z',
        ...(selfDeclared ? { conclusion: 'completed' } : {}) });
      const facts = readFileSync(join(f.task, 'facts.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
      facts.find(row => row.stage === 'make-decision').evidence.value.push({ ref, source, step_slug });
      f.put(f.task, 'facts.jsonl', facts.map(row => JSON.stringify(row)).join('\n') + '\n');
      const producer = runFinalChainCheck({ taskPath: f.task, materialRoot: f.materials, workflowRoot: f.repo });
      const step = producer.workflow_steps.find(row => row.step_slug === step_slug);
      expect(step.state).toBe('completed');
      expect(step.basis).toEqual(expect.arrayContaining([expect.objectContaining({ ref, evidence_level: null })]));
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1', '--card']);
      console.log(JSON.stringify({ case: 'invalid current human note cannot complete old producer result', selfDeclared,
        projected: result.report.stages[0].steps[0].state, closeout: result.report.closeout }));
      expect.soft(result.report.stages[0].steps[0].state).not.toBe('completed');
      expect.soft(result.report.closeout.gaps).toEqual([expect.objectContaining({ evidence_ref: gap.evidence_ref })]);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  // TCR-P4-T005 (F2): one missing declared peer now blocks completion. This case
  // used to assert the opposite; the fixture is unchanged and the assertion is
  // strictly stronger.
  it('does not complete when one of several declared originals is missing', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      completion(f);
      const manifest = JSON.parse(readFileSync(join(f.repo, 'workflows/make-decision/steps.json'), 'utf8'));
      manifest.steps[0].completion_evidence.push({ kind: 'quality_evidence', uri_or_path: 'quality/evidence/missing-peer.json' });
      f.put(f.repo, 'workflows/make-decision/steps.json', manifest);
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      const read = await task.captureCommand({ cwd: f.repo, slug: 'p1-missing-peer-skill-read', argv: [process.execPath, f.tool,
        '--read-step-skill=workflows/make-decision/SKILL.md', '--stage=make-decision', '--step=1',
        `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`] });
      expect(read.exit_code).toBe(0);
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1', `--current-read-receipt=${read.receipt_ref}`]);
      const step = result.report.stages[0].steps[0];
      expect(step.state).not.toBe('completed');
      expect(step.gap).toContain('missing-peer.json');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('clears only a matching current gap through its real producer original', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      await gapOriginal(f);
      const ref = completion(f);
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      const read = await task.captureCommand({ cwd: f.repo, slug: 'p1-gap-skill-read', argv: [process.execPath, f.tool,
        '--read-step-skill=workflows/make-decision/SKILL.md', '--stage=make-decision', '--step=1',
        `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`] });
      expect(read.exit_code).toBe(0);
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1', '--card', `--current-read-receipt=${read.receipt_ref}`]);
      expect(result.status).toBe(0);
      expect(result.report.stages[0].steps[0]).toMatchObject({ state: 'completed' });
      // TCR-P4-T005 (F2): the declared piece is now present, so no declaration gap
      // remains; the step completes with an empty gap.
      expect(result.report.stages[0].steps[0].gap).toBe('');
      expect(result.report.card.evidence).toEqual(expect.arrayContaining([expect.objectContaining({ ref, present: true })]));
      expect(result.report.closeout.gaps).toEqual([]);
      // TCR-P4-T005 (F2): the declared original is a prerequisite of completion now,
      // so the fixture keeps it (the old case proved the opposite rule).
      expect(existsSync(join(f.task, 'quality/evidence/steps/current.json'))).toBe(true);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each(['--commit=does-not-exist', '--commit=' + '0'.repeat(40), '--phase=P999', '--run-id=made-up-run'])('refuses unverified skip identity %s without writing or advancing', flag => {
    const f = p1CurrentCardFixture();
    try {
      const result = f.invoke(['--stage=make-decision', '--skip-with-gap=5', '--card', '--reason=missing input', '--owner=controlled owner', '--recovery=provide input', flag]);
      expect(result.status).not.toBe(0);
      expect(result.report.skip_gap).toBeNull();
      expect(result.report.card.step_id).toBe(5);
      expect(result.report.errors.join('\n')).toMatch(/身份|unavailable|HEAD|Phase|run/);
      expect(result.report.closeout.gaps).toEqual([]);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('accepts the actual temporary repository HEAD as a skip identity', () => {
    const f = p1CurrentCardFixture();
    try {
      const result = f.invoke(['--stage=make-decision', '--skip-with-gap=5', '--card', '--reason=missing input', '--owner=controlled owner', '--recovery=provide input', `--commit=${f.head}`]);
      expect(result.status).not.toBe(0);
      expect(result.report.skip_gap).toMatchObject({ commit: f.head, step_id: 5 });
      expect(result.report.card.step_id).toBe(5);
      expect(result.report.skip_next).toEqual({ step_id: 6, step_slug: 'adversarial-direction-check' });
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('real step6 does not accept an unrelated old original in a generic directory', () => {
    const f = p1CurrentCardFixture();
    try {
      f.put(f.task, 'quality/tests/unrelated.json', { task_id: 'another-task', run_id: 'old-run', observation: 'old' });
      const result = f.invoke(['--stage=make-decision', '--step=6', '--card', '--run-id=current-run']);
      expect(result.report.card.evidence.some(item => item.ref.endsWith('/') && item.present === true)).toBe(false);
      expect(result.report.stages[0].steps.at(-1).judgment).toBe('未留痕');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('real step6 consumes its unique current appendRecord ref and rejects changed task/step/phase identities', async () => {
    const f = p1CurrentCardFixture();
    try {
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      const source = 'workflows/make-decision/steps.json', step_slug = 'adversarial-direction-check';
      const original = { task_id: 'card-case', source, step_slug, phase: 'P1', observation: 'Current step6 named controlled observation.' };
      const path = await task.appendRecord({ dir: 'quality/evidence', slug: 'step6-observation', ext: 'json', bytes: JSON.stringify(original) });
      const ref = path.slice(f.task.length + 1);
      f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision',
        evidence: { value: [{ ref, source, step_slug }] } }].map(row => JSON.stringify(row)).join('\n') + '\n');
      const valid = f.invoke(['--stage=make-decision', '--step=6', '--card', '--phase=P1']);
      expect(valid.report.card.paths).toContain(ref);
      expect(valid.report.card.evidence).toEqual(expect.arrayContaining([expect.objectContaining({ ref, present: true })]));
      expect(valid.report.stages[0].steps.at(-1).judgment).toBe('已留痕');
      // Controlled negative inputs change only identity bytes at the same ref.
      for (const changed of [{ task_id: 'other-task' }, { step_slug: 'other-step' }, { phase: 'P0' }]) {
        f.put(f.task, ref, { ...original, ...changed });
        const invalid = f.invoke(['--stage=make-decision', '--step=6', '--card', '--phase=P1']);
        expect(invalid.report.card.evidence.find(item => item.ref === ref).present).toBe(false);
        expect(invalid.report.stages[0].steps.at(-1).judgment).toBe('未留痕');
      }
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each(['absolute', 'parent', 'ancestor-symlink'])('does not accept external content through a %s original ref', mode => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      f.put(f.root, 'outside.json', { task_id: 'card-case', run_id: 'current-run', observation: 'outside source' });
      if (mode === 'ancestor-symlink') symlinkSync(f.root, join(f.materials, 'escape'));
      const ref = mode === 'absolute' ? join(f.root, 'outside.json') : mode === 'parent' ? '../outside.json' : 'escape/outside.json';
      const manifestPath = 'workflows/make-decision/steps.json';
      const manifest = JSON.parse(readFileSync(join(f.repo, manifestPath), 'utf8'));
      manifest.steps[0].completion_evidence = [{ kind: 'quality_evidence', uri_or_path: ref }];
      f.put(f.repo, manifestPath, manifest);
      const result = f.invoke(['--stage=make-decision', '--step=1', '--run-id=current-run']);
      expect(result.report.stages[0].steps[0].evidence[0]).toMatchObject({ present: false });
      expect(result.report.stages[0].steps[0].evidence[0].reason).toMatch(/越界|符号链接/);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

describe('ORACLE-P1-BASELINE TCR-P1-001 actual current reading denominator', () => {
  it.each([
    ['selected', '<a name="selected"></a>\r\n\r\n## 选中\r\n1. 输入\r\n2. 输出\r\n### 子节\r\n保留', '<a id="next"></a>\n## 下节'],
    ['selected', '## 正文 <a id="selected"></a>\n保留', '## 下节'],
    ['selected', '### 4. <a id="selected"></a>`read` — 选中\n保留', '### 5. 下节'],
    ['selected', '4. <a id="selected"></a>选中\n1. 清单\n2. 保留', '5. <a id="next"></a>下节'],
    ['selected', '## 选中 {#selected}\n~~~md\n## 假标题\n<a id="selected"></a>\n~~~\n保留', '# 下节'],
    ['15. `closeout` — 反思与交接（不提交）', '15. <a id="step-closeout"></a>`closeout` — 反思与交接（不提交）：\n保留', '## 下节'],
    ['选中章节', '## 选中章节\n```md\n## 选中章节\n```\n### 子节\n保留', '## 下节'],
  ])('keeps the declared section and excludes its peer %s', (anchor, section, sibling) => {
    const bytes = Buffer.from(`# 文档\n忽略\n${section}\n\n${sibling}\n不要读\n`);
    expect(checker.projectReading(bytes, anchor)).toEqual({
      body: section, bytes: Buffer.byteLength(section), sha256: createHash('sha256').update(section).digest('hex'),
      file_bytes: bytes.length, file_sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  });

  it('refuses code-only, ambiguous and empty targets', () => {
    for (const text of ['```\n## 目标\n```', '## 目标\n一\n## 目标\n二', '<a id="目标"></a>\n']) {
      expect(() => checker.projectReading(Buffer.from(text), '目标')).toThrow(/目标/);
    }
  });

  it('keeps normal build-code on its own manifest after the route choice', () => {
    const f = p1CurrentCardFixture();
    try {
      f.put(f.materials, 'decision-log.md', '# 任务\n## 级别与路线\n- 用户选择：普通\n- 原 ref：quality/evidence/choice.md\n');
      f.put(f.task, 'quality/evidence/choice.md', '普通\n');
      const result = f.invoke(['--stage=build-code', '--step=2', '--phase=P1', '--card']);
      expect(result.report.level).toContain('普通');
      expect(result.report.step_gate.scope).toEqual(['build-code']);
      expect(result.report.step_gate.in_scope).toEqual([1, 2]);
      expect(result.report.stages[0].source).toBe('workflows/build-code/steps.json');
      expect(result.report.reading_skill).toEqual({ file: 'skills/run-phase/SKILL.md', anchor: 'step-write-red-tests' });
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it.each([5, 6, 8])('measures actual step%i method sections and marks unobserved duration explicitly', stepId => {
    const f = p1CurrentCardFixture();
    try {
      const inputs = new Map([
        [5, '5. <a id="step-outline-talk"></a>Read the fifth controlled input.'],
        [6, '6. <a id="step-adversarial-direction-check"></a>Read the sixth controlled input.'],
        [8, '8. <a id="step-module-breadth-confirm"></a>Read the eighth controlled input.'],
      ]);
      const step = JSON.parse(readFileSync(join(f.repo, 'workflows/make-decision/steps.json'), 'utf8')).steps.find(row => row.step_id === stepId);
      const methodFile = (typeof step.skill === 'string' ? step.skill.split('#')[0] : step.skill?.file) ?? 'workflows/make-decision/SKILL.md';
      f.put(f.repo, methodFile, '# Controlled reader\n## 方法\n' + [...inputs.values()].join('\n') + '\n## End\n');
      const result = f.invoke(['--stage=make-decision', `--step=${stepId}`, '--card', '--phase=P1']);
      const baseline = result.report.card.reading_baseline;
      expect(baseline).toMatchObject({ paths: expect.any(Array), path_count: expect.any(Number), bytes: expect.any(Number) });
      expect(baseline.path_count).toBe(baseline.paths.length);
      expect(baseline.path_count).toBeLessThanOrEqual(3);
      expect(baseline.bytes).toBeGreaterThan(0);
      const method = baseline.paths.find(item => item.ref.includes('SKILL.md#'));
      expect(method).toMatchObject({ observed: true, bytes: expect.any(Number) });
      expect(method.bytes).toBe(Buffer.byteLength(inputs.get(stepId)));
      expect(baseline.bytes).toBe(Buffer.byteLength(inputs.get(stepId)) + Buffer.byteLength(readFileSync(join(f.repo, 'workflows/make-decision/steps.json'))));
      expect(method.file_bytes).toBe(readFileSync(join(f.repo, methodFile)).length);
      expect(method.bytes).toBeLessThan(method.file_bytes);
      expect(baseline.phase_duration).toMatchObject({ value: null, reason: expect.any(String) });
      expect(baseline.skips).toMatchObject({ value: null, reason: expect.any(String) });
      expect(baseline.rework).toMatchObject({ value: null, reason: expect.any(String) });
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});


describe('P7 terminal current-proof regression', () => {
  function original(f, { markdown = false, identity = { phase: 'P1' }, source = 'workflows/make-decision/steps.json' } = {}) {
    const ref = `quality/evidence/p7-current-proof.${markdown ? 'md' : 'json'}`;
    const criteria = source.replace('steps.json', 'SKILL.md') + '#方法';
    f.put(f.repo, source.replace('steps.json', 'SKILL.md'), '# Controlled\n## 方法\nOwned observation.\n');
    f.put(f.materials, 'step-consumer-design.md', `| [controlled](../../${source}#L1) \`current-step\` | observation | human | owner |`);
    const human = { task_id: 'card-case', source, step_slug: 'current-step', ...identity,
      reader: 'independent fixture reader', inputs: ['owned source'], observation: 'Owned observation.',
      criteria_ref: criteria, conclusion: 'completed', limits: [], created_at: '2026-01-02T00:00:00Z' };
    f.put(f.task, ref, markdown ? [
      `task_id: ${human.task_id}`, `source: ${source}`, 'step_slug: current-step',
      ...Object.entries(identity).map(([key,value]) => `${key}: ${value}`),
      '执行者: independent fixture reader', '实际输入: owned source', '实际观察: Owned observation.',
      `原方法判据: ${criteria}`, '结论: completed', '限制: controlled fixture only',
    ].join('\n') + '\n' : human);
    f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision',
      evidence: { value: [{ ref, source, step_slug: 'current-step' }] } }].map(row => JSON.stringify(row)).join('\n') + '\n');
    const producer = runFinalChainCheck({ taskPath: f.task, materialRoot: f.materials, workflowRoot: f.repo });
    expect(producer.workflow_steps.find(row => row.source === source && row.step_slug === 'current-step')?.state, JSON.stringify(producer.limits)).toBe('completed');
    return ref;
  }
  it.each([
    [[], { phase: 'P0' }],
    [['--phase=P9'], { phase: 'P9' }],
    [['--commit=' + 'f'.repeat(40)], { commit: 'f'.repeat(40) }],
    [['--run-id=invented-run'], { run_id: 'invented-run' }],
  ])('does not advance a current card with missing or unverified identity %j', (flags, identity) => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      original(f, { identity });
      const result = f.invoke(['--stage=make-decision', '--card', ...flags]);
      expect(result.report.stages[0].steps[0].state).not.toBe('completed');
      expect(result.report.card?.step_id).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each([['phase', 'P0', '--phase=P1'], ['commit', 'old-head', null], ['run_id', 'old-run', '--run-id=new-run']])('rejects old legitimate Markdown %s proof for a new identity', (field, value, flag) => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      original(f, { markdown: true, identity: { [field]: value } });
      const result = f.invoke(['--stage=make-decision', '--step=1', flag ?? '--commit=' + f.head]);
      expect(result.report.stages[0].steps[0].state).not.toBe('completed');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each([false, true])('keeps a legitimate current proof usable, Markdown=%s', async markdown => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      original(f, { markdown });
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      const read = await task.captureCommand({ cwd: f.repo, slug: `p7-skill-read-${markdown ? 'md' : 'json'}`, argv: [process.execPath, f.tool,
        '--read-step-skill=workflows/make-decision/SKILL.md', '--stage=make-decision', '--step=1',
        `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`] });
      expect(read.exit_code).toBe(0);
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1', `--current-read-receipt=${read.receipt_ref}`]);
      expect(result.report.stages[0].steps[0].state).toBe('completed');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('keeps a >512KB capture unresolved instead of treating it as no later read', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      original(f, { markdown: false });
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      const read = await task.captureCommand({ cwd: f.repo, slug: 'p7-skill-read-large', argv: [process.execPath, f.tool,
        '--read-step-skill=workflows/make-decision/SKILL.md', '--stage=make-decision', '--step=1',
        `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`] });
      expect(read.exit_code).toBe(0);
      const flags = ['--stage=make-decision', '--step=1', '--phase=P1', `--current-read-receipt=${read.receipt_ref}`];
      expect(f.invoke(flags).report.stages[0].steps[0].state, '受控前置：正常回执应可完成').toBe('completed');
      // The marker sits beyond the old 16KB head read, so only a whole-file
      // (chunked) scan can see that this might be a later read.
      const padded = '{"padding":"' + 'a'.repeat(700 * 1024) + '","argv":["node","check-stage-steps.mjs",'
        + '"--read-step-skill=workflows/make-decision/SKILL.md","--stage=make-decision","--step=1"]}\n';
      writeFileSync(join(f.task, 'quality/tests/2026-11-20-large-possible-later-capture.json'), padded);
      const blocked = f.invoke(flags);
      expect(blocked.report.stages[0].steps[0].state, '超大捕获可能更晚时不得完成').not.toBe('completed');
      expect(JSON.stringify(blocked.report)).toContain('无法核对');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each([['small', '小改动'], ['normal', '普通任务'], ['planning', '规划任务']])('clears an actual completed gap using the active %s flow source', async (flow, label) => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const source = `workflows/make-decision/flows/${flow}/steps.json`;
      const definition = JSON.parse(readFileSync(join(f.repo, 'workflows/make-decision/steps.json'), 'utf8'));
      f.put(f.repo, source, definition);
      f.put(f.repo, 'workflows/make-decision/steps.json', { ...definition, flows: { [flow]: { steps: source } } });
      const choiceRef = 'quality/evidence/p7-controlled-choice.md';
      f.put(f.task, choiceRef, `受控夹具选择 ${flow}；不授权真实任务。\n`);
      f.put(f.task, 'quality/evidence/p7-controlled-entry.json', { flags: { boundary_clear: true, single_outcome: true, limited_impact: true, major_architecture: false, migration: false, permission: false, security: false } });
      const facts = { scope: 'bounded', change_kind: 'code', independent_units: 1, risk: 'bounded', credentials: false, dependencies: 'none', acceptance: 'observable test' };
      f.put(f.materials, 'decision-log.md', `# Controlled\n## 级别与路线\n用户选择：${flow}\n原 ref：${choiceRef}\n入口返回原 ref：quality/evidence/p7-controlled-entry.json\n` + Object.entries(facts).map(([key, value]) => `${key}：${value}；来源：${choiceRef}`).join('\n') + '\n');
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
      await task.appendRecord({ dir: 'quality/evidence', slug: 'step-gap', ext: 'json', bytes: JSON.stringify({
        task_id: 'card-case', stage: 'make-decision', step_id: 1, step_slug: 'current-step', phase: 'P1',
        reason: 'owned missing step', owner: 'fixture reader', recovery: 'supply same-flow completion', created_at: '2026-01-01T00:00:00Z',
      }) });
      original(f, { source });
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1']);
      expect(result.report.stages[0].source).toBe(source);
      expect(result.report.closeout.gaps).toEqual([]);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

// ORACLE-P1-CURRENT-SKILL-LOAD, frozen before implementation: a step that only has an
// earlier producer completion, or only an earlier call's skill read receipt, must not be
// projected as completed for the current step. The real CLI is driven on the existing
// controlled temporary task; nothing about the checker is mocked. A failure outside the
// named assertions is reported as 装置失败 so it cannot be read as the target RED.
describe('ORACLE-P1-CURRENT-SKILL-LOAD current step needs its own skill read receipt', () => {
  const device = (condition, message) => { if (!condition) throw Error(`装置失败：${message}`); };
  it('does not complete the current step from a missing or stale skill load', () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const source = 'workflows/make-decision/steps.json';
      const skill = 'workflows/make-decision/SKILL.md';
      const ref = 'quality/evidence/2026-11-20-099-current-observation.json';
      const body = '# Controlled\n## 方法\nOwned observation.\n';
      f.put(f.repo, skill, body);
      f.put(f.materials, 'decision-log.md', '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n');
      f.put(f.materials, 'step-consumer-design.md', `| [controlled](../../${source}#L1) \`current-step\` | observation | human | owner |`);
      f.put(f.task, ref, { task_id: 'card-case', source, step_slug: 'current-step', phase: 'P1',
        reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read current owned result.',
        criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [],
        created_at: '2026-02-01T00:00:00.000Z' });
      f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision',
        source: 'controlled', evidence: { value: [{ ref, source, step_slug: 'current-step' }] } }]
        .map(row => JSON.stringify(row)).join('\n') + '\n');
      // Precondition: the existing producer really reports this step completed from the
      // earlier original. If not, the fixture (not the oracle) is the failure.
      const producer = runFinalChainCheck({ taskPath: f.task, materialRoot: f.materials, workflowRoot: f.repo });
      const produced = producer.workflow_steps.find(row => row.source === source && row.step_slug === 'current-step');
      device(produced?.state === 'completed', `受控任务没有被既有 producer 判为完成：${JSON.stringify(producer.limits)}`);

      // An earlier call's skill read receipt: real event fields, but a past capture time.
      const oldRef = 'quality/tests/2026-11-20-old-skill-load-receipt.json';
      f.put(f.task, oldRef, {
        argv: [process.execPath, entry, `--read-step-skill=${skill}`, '--stage=make-decision', '--step=1',
          `--task-path=${f.task}`, `--material-root=${f.materials}`, '--commit=0000000000000000000000000000000000000000'],
        cwd: f.materials, at: '2026-11-01T00:00:00.000Z', exit_code: 0,
        output: JSON.stringify({ stage: 'make-decision', step: 1, skill_path: skill,
          sha256: createHash('sha256').update(Buffer.from(body)).digest('hex'), bytes: Buffer.byteLength(body),
          at: '2026-11-01T00:00:00.000Z' }) + '\n',
      });

      const missing = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1']);
      device(missing.status !== 0, `检查模式真实退出 ${missing.status}：${missing.stderr}`);
      const missingStep = missing.report.stages[0].steps[0];
      device(missingStep !== undefined, '检查报告没有投影受控任务的第 1 步');
      expect.soft(missingStep.state, 'ORACLE-P1-CURRENT-SKILL-LOAD 目标断言：缺当次技能读取回执时，当前步骤不得报为完成').not.toBe('completed');
      expect.soft(missingStep.judgment, 'ORACLE-P1-CURRENT-SKILL-LOAD 目标断言：缺当次技能读取回执时，判定不得为已完成').not.toBe('已完成');

      const stale = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1', `--current-read-receipt=${oldRef}`]);
      device(stale.status !== 0, `检查模式真实退出 ${stale.status}：${stale.stderr}`);
      const staleStep = stale.report.stages[0].steps[0];
      device(staleStep !== undefined, '检查报告没有投影受控任务的第 1 步');
      expect.soft(staleStep.state, 'ORACLE-P1-CURRENT-SKILL-LOAD 目标断言：上一轮技能读取回执不得让当前步骤完成').not.toBe('completed');
      expect.soft(staleStep.judgment, 'ORACLE-P1-CURRENT-SKILL-LOAD 目标断言：陈旧加载下判定不得为已完成').not.toBe('已完成');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('a task with no skill load record at all cannot complete its step', () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      const source = 'workflows/make-decision/steps.json';
      const ref = 'quality/evidence/2026-11-20-no-load-observation.json';
      f.put(f.repo, 'workflows/make-decision/SKILL.md', '# Controlled\n## 方法\nOwned observation.\n');
      f.put(f.materials, 'decision-log.md', '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n');
      f.put(f.materials, 'step-consumer-design.md', `| [controlled](../../${source}#L1) \`current-step\` | observation | human | owner |`);
      f.put(f.task, ref, { task_id: 'card-case', source, step_slug: 'current-step', phase: 'P1',
        reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read current owned result.',
        criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [],
        created_at: '2026-02-01T00:00:00.000Z' });
      f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision',
        source: 'controlled', evidence: { value: [{ ref, source, step_slug: 'current-step' }] } }]
        .map(row => JSON.stringify(row)).join('\n') + '\n');
      const producer = runFinalChainCheck({ taskPath: f.task, materialRoot: f.materials, workflowRoot: f.repo });
      expect(producer.workflow_steps.find(row => row.source === source && row.step_slug === 'current-step')?.state).toBe('completed');
      const result = f.invoke(['--stage=make-decision', '--step=1', '--phase=P1']);
      expect(result.status).not.toBe(0);
      const step = result.report.stages[0].steps[0];
      expect(step.state).not.toBe('completed');
      expect(step.judgment).toBe('未判定');
      expect(step.gap).toContain('当次技能读取');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

// P2/T002 ORACLE-P2-CURRENT-V2-CHECKLIST
// Oracle provenance (F3): the named-case shape follows the pre-frozen
// independent script quality/tests/2026-11-19-020-build-plan-p2-v2-checklist-target-red.mjs
// (positive: convergence.source + expected_modules=['1'] + module source/line=3
// + frozen ledger bytes) plus the Phase card's RED/GREEN semantics. This block
// is stronger than 020: the row names real task originals (not ev-1/details§1)
// and asserts the digests the checker itself reports, so the read is proven
// rather than re-hashed by the test.
describe('ORACLE-P2-CURRENT-V2-CHECKLIST current v2 package set and checklist', () => {
  const ref = 'quality/evidence/decision-log-refs/convergence-checklist.md';
  const cardRef = 'quality/evidence/convergence/controlled-cards.md';
  const coldRef = 'quality/evidence/build-code/P1/controlled-cold-read-1.md';
  const evidenceRef = 'quality/evidence/convergence/p1-evidence.md';
  const reader = 'subagent:controlled-reader-1';
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  const card = '## 工作包 1：受控包 1\n\n一句话结果：受控结果。';
  const answers = '① 改什么：受控改动。\n② 为什么：受控理由。\n③ 边界：受控边界。\n④ 怎么验：受控验证。\n⑤ 还有什么没定：无。';
  const cold = `# 受控冷读 1\n\n- 读者：${reader}，未参与本包写作，只读本包卡。\n- 读的卡：\`${cardRef}#工作包-1\`，节摘要 sha256 \`${sha(card)}\`。\n- 五问原答：\n${answers}\n- 结论：五问全答出；本包收敛。\n`;
  const evidenceBody = '# 受控证据\n\n包 1 的真实原件内容。\n';
  // The five-column tail every ledger variant shares: the per-package cold-read
  // readback that a 已收敛 row must carry. 五段表位置 is a locator label, not an
  // evidence cell; the 证据 cell is the only one read and hashed.
  const tail = `\n## 工作包 1：受控包 1\n\n### 收敛格（本轮）\n\n| 项 | 值 |\n| --- | --- |\n| 当前卡节 | \`${cardRef}#工作包-1\`；sha256 \`${sha(card)}\` |\n| 当前冷读 | \`${coldRef}\`；sha256 \`${sha(cold)}\`；读者 ${reader}；context=none |\n| 首轮冷读 | \`${coldRef}\`；sha256 \`${sha(cold)}\`；读者 ${reader} |\n| 修订 | 无 |\n\n### 冷读记录（P1）\n\n- 读者：${reader}，未参与本包写作，只读本包卡。\n- 五问原答：\n${answers}\n- 结论：五问全答出；本包收敛。\n`;
  const ledgerFor = (evidenceCell, position = 'details§1', state = '已收敛') =>
    `| 包 | 状态 | 五段表位置 | 证据 | 未决 |\n| --- | --- | --- | --- | --- |\n| 1 受控包 | ${state} | ${position} | ${evidenceCell} | 无 |\n${tail}`;
  const checklist = ledgerFor(`\`${evidenceRef}\``);
  const pointer = `\n清单：\`${ref}\`\n`;
  const level = '# Controlled decision\n\n## 级别与路线\n- 推荐级别：复杂\n\n';
  // The current v2 material: an ordered package directory and 4.n section headings.
  const current = `${level}## 3. 包目录\n\n1. **受控包** —— 报告同包原件。\n\n## 4. 每包设计\n\n### 4.1 受控包\n\n- **结果与消费者**：受控结果；消费者是规划作者。\n${pointer}`;
  const legacy = `${level}#### WP1 — 受控包\n- **结果与消费者**：受控结果；消费者是规划作者。\n${pointer}`;
  let frozenChecklist = sha(checklist);
  const runCheck = ({ decision, ledger }) => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p2-v2-checklist-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const put = (base, name, value) => { const file = join(base, name); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, value); };
    mkdirSync(materials, { recursive: true });
    put(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'controlled', target_repo_root: resolve('.'), baseline_commit: 'HEAD', activation_cohort: 'post' }));
    put(task, 'facts.jsonl', '');
    put(materials, 'decision-log.md', decision);
    put(materials, 'phases/index.md', '# Index\n');
    put(task, 'quality/evidence/decision-log-refs/convergence-checklist.md', checklist);
    put(task, cardRef, card);
    put(task, coldRef, cold);
    put(task, evidenceRef, evidenceBody);
    if (ledger === null) rmSync(join(task, ref));
    else if (ledger !== undefined) put(task, ref, ledger);
    ensureFiveMaterial(task, ref);
    if (existsSync(join(task, ref))) frozenChecklist = sha(readFileSync(join(task, ref)));
    const result = spawnSync(process.execPath, [entry, '--stage=make-decision', `--task-path=${task}`, `--material-root=${materials}`, '--json'], { cwd: resolve('.'), encoding: 'utf8' });
    const report = result.status === null || !result.stdout ? null : JSON.parse(result.stdout);
    rmSync(root, { recursive: true });
    return { status: result.status, report, stderr: result.stderr };
  };

  it('binds a legal current v2 package to the read-back checklist and evidence bytes', () => {
    const { status, report, stderr } = runCheck({ decision: current });
    expect(stderr).toBe('');
    expect(status, stderr).not.toBe(0);
    expect(report.convergence).toEqual({ source: ref, expected_modules: ['1'], complete: true, gaps: [], gap_codes: [] });
    expect(report.modules).toHaveLength(1);
    expect(report.modules[0]).toMatchObject({ source: ref, line: 3, state: '已收敛' });
    // The checker reports the digest of the very bytes it opened; the frozen
    // ledger and evidence digests must match what it reports.
    expect(report.modules[0].source_digest).toBe(frozenChecklist);
    expect(report.modules[0].evidence).toMatchObject({ ref: evidenceRef, present: true });
    expect(report.modules[0].evidence.digest).toBe(sha(evidenceBody));
    expect(report.errors).toEqual([]);
  });

  it('reads an evidence cell that carries an anchor without treating it as a file name', () => {
    const anchored = `${evidenceRef}#工作包-1`;
    const { report } = runCheck({ decision: current, ledger: ledgerFor(`\`${anchored}\``) });
    expect(report.modules[0].evidence).toMatchObject({ ref: anchored, present: true, anchor: '#工作包-1' });
    expect(report.modules[0].evidence.digest).toBe(sha(evidenceBody));
    expect(report.convergence.gaps).toEqual([]);
    expect(report.errors).toEqual([]);
  });

  // A v2 ledger carries no version field; its own derivation sentence is the
  // only marker. When that sentence names the decision log and a sha256, the
  // check aligns it with the bytes it just read and an old pointer is a named
  // gap. This replaces the old "old and current are physically
  // indistinguishable" limit with an actual refusal.
  it('names a checklist whose declared derivation digest is an older decision log', () => {
    const oldDigest = sha('# an older decision log');
    const derivation = `- 派生来源：工作树 \`${'a'.repeat(40)}\` 的 \`specs/p2-controlled/decision-log.md\`（sha256 \`${oldDigest}\`）。\n`;
    const { status, report } = runCheck({ decision: current, ledger: derivation + ledgerFor(`\`${evidenceRef}\``) });
    const gap = report.convergence.gaps.find(value => String(value).startsWith('引用旧清单：'));
    expect(gap, '旧清单必须具名').toBeDefined();
    expect(gap).toContain(oldDigest);
    expect(gap).toContain('与当前 decision-log 字节');
    expect(report.convergence.complete).toBe(false);
    expect(status).toBe(1);
  });

  it('keeps a checklist whose declared derivation digest matches the current decision log', () => {
    const derivation = `- 派生来源：工作树 \`${'b'.repeat(40)}\` 的 \`specs/p2-controlled/decision-log.md\`（sha256 \`${sha(current)}\`）。\n`;
    const { status, report } = runCheck({ decision: current, ledger: derivation + ledgerFor(`\`${evidenceRef}\``) });
    expect(report.convergence.gaps).toEqual([]);
    expect(report.convergence.complete).toBe(true);
    expect(status).not.toBe(0);
  });

  it('publishes the AC-narrowing boundary when the checklist declares no derivation', () => {
    const { report } = runCheck({ decision: current });
    expect(report.limits.join('\n')).toContain('清单未自述派生来源');
    expect(report.limits.join('\n')).toContain('AC 需收窄');
  });

  it('names a label-shaped evidence cell as a gap instead of a read original', () => {
    const { status, report } = runCheck({ decision: current, ledger: ledgerFor('ev-1') });
    // TCR-P2-01: a label carries no bytes. It is reported as label=true /
    // present=null, becomes a named gap, and the exit fails; it is never a
    // complete row that only happens to look bound.
    expect(report.modules[0].evidence).toMatchObject({ ref: 'ev-1', present: null, label: true });
    expect(report.modules[0].evidence.digest).toBeUndefined();
    expect(report.convergence.gaps).toContain('证据标签非原件：包 1 ev-1 没有可读字节，不按原件计');
    expect(report.convergence.complete).toBe(false);
    expect(status).toBe(1);
  });

  it('keeps the legacy WPn package control on its previous result', () => {
    const { status, report } = runCheck({ decision: legacy });
    expect(status).not.toBe(0);
    expect(report.convergence).toEqual({ source: ref, expected_modules: ['1'], complete: true, gaps: [], gap_codes: [] });
  });

  it('names a missing pointer, an unreadable ledger and an out-of-range ledger separately', () => {
    const missing = runCheck({ decision: level + '#### WP1 — 受控包\n- **结果与消费者**：受控结果；消费者是规划作者。\n' }).report;
    expect(missing.convergence.gaps).toContain('收敛清单指针未取得');
    expect(missing.convergence.complete).toBe(false);
    const unreadable = runCheck({ decision: legacy, ledger: null }).report;
    expect(unreadable.convergence.gaps).toContain('收敛清单不可读');
    // A ledger that could not be opened must not also claim, per package, that a
    // row is missing (F6).
    expect(unreadable.convergence.gaps.join('\n')).not.toContain('缺模块');
    const outOfRange = runCheck({ decision: legacy.replace(ref, 'quality/evidence/../escape-convergence-checklist.md') });
    expect(outOfRange.report.convergence.gaps.some(gap => /^收敛清单越界/.test(gap))).toBe(true);
    expect(outOfRange.report.convergence.gaps).not.toContain('收敛清单不可读');
    expect(outOfRange.report.convergence.gaps.join('\n')).not.toContain('缺模块');
    expect(outOfRange.report.convergence.complete).toBe(false);
    // Two declared checklists is a non-unique pointer. A physically older ledger
    // carries no version field, so this case pins the pointer rule only; the same
    // boundary is published in the report's limits.
    const duplicatePointer = runCheck({ decision: `${legacy}\n清单：\`quality/evidence/another-convergence-checklist.md\`\n` }).report;
    expect(duplicatePointer.convergence.gaps).toContain('收敛清单指针未取得');
    // Two declared pointers mean no unique ledger pointer, so no version can be
    // read here. The old "old and current are physically indistinguishable" limit
    // is gone; the AC-narrowing boundary is published on the readable-ledger case
    // by the dedicated test below.
    expect(duplicatePointer.limits.join('\n')).toContain('未取得唯一清单指针，未判版本');
  });

  it('names the wrong package instead of reporting the same bytes as converged', () => {
    const wrong = runCheck({ decision: legacy, ledger: checklist.replace('| 1 受控包 |', '| 3 受控包 |') });
    expect(wrong.report.convergence.gaps).toEqual(expect.arrayContaining(['未知模块 WP3', '缺模块 WP1']));
    expect(wrong.report.convergence.complete).toBe(false);
  });

  it('reports a package directory that contradicts the authoritative package sections', () => {
    const contradictory = `${level}## 3. 包目录\n\n1. **受控包** —— 报告同包原件。\n2. **幻影包** —— 只有目录没有包节。\n\n## 4. 每包设计\n\n### 4.1 受控包\n\n- **结果与消费者**：受控结果；消费者是规划作者。\n\n\`\`\`\n### 4.2 幻影包\n\`\`\`\n${pointer}`;
    const { report } = runCheck({ decision: contradictory });
    // The fenced 4.2 section is an example, not a package; the directory-only
    // entry is a named gap instead of a silent add.
    expect(report.convergence.expected_modules).toEqual(['1']);
    expect(report.convergence.gaps).toContain('包目录与包节不一致：包 2 只有目录无包节');
    expect(report.convergence.complete).toBe(false);
  });

  it('reads a package directory table row as the directory form', () => {
    const table = `${level}## 3. 包目录\n\n| 包 | 名字 |\n| --- | --- |\n| 1 | 受控包 |\n\n## 4. 每包设计\n\n### 4.1 受控包\n\n- **结果与消费者**：受控结果；消费者是规划作者。\n${pointer}`;
    const { report } = runCheck({ decision: table });
    expect(report.convergence.expected_modules).toEqual(['1']);
    expect(report.convergence.gaps).toEqual([]);
    expect(report.convergence.complete).toBe(true);
  });

  it('names an empty package directory instead of silently agreeing', () => {
    const empty = `${level}## 3. 包目录\n\n（无）\n\n## 4. 每包设计\n\n### 4.1 受控包\n\n- **结果与消费者**：受控结果；消费者是规划作者。\n${pointer}`;
    const { report } = runCheck({ decision: empty });
    expect(report.convergence.gaps).toContain('包目录未列任何包：目录索引为空，不能核对包节');
    expect(report.convergence.complete).toBe(false);
  });

  it('does not mint a package from a numbered heading outside 每包设计', () => {
    const outside = `${level}## 3. 包目录\n\n1. **受控包** —— 报告同包原件。\n\n## 4. 每包设计\n\n### 4.1 受控包\n\n- **结果与消费者**：受控结果；消费者是规划作者。\n\n## 5. 验收\n\n### 4.2 幻影包\n\n受控。\n${pointer}`;
    const { report } = runCheck({ decision: outside });
    expect(report.convergence.expected_modules).toEqual(['1']);
    expect(report.convergence.gaps).toEqual([]);
  });

  it('reports the same checklist digest on repeated runs of the same bytes', () => {
    const first = runCheck({ decision: current });
    const second = runCheck({ decision: current });
    expect(first.report.modules[0].source_digest).toBe(frozenChecklist);
    expect(second.report.modules[0].source_digest).toBe(first.report.modules[0].source_digest);
  });
});

// ORACLE-P1-RECEIPT-BYTES / ORACLE-P1-RECEIPT-SWAP: the current read receipt
// binds the skill bytes plus the task/stage/step identity. The captured
// --commit is provenance only, so a later code snapshot must not make the read
// stale while changed skill bytes must. Every counterexample below uses two
// real `captureCommand` runs, never a hand-written receipt; deleting
// `laterSkillReadReceipt` turns the later-receipt case red.
describe('ORACLE-P1-RECEIPT-BYTES receipt binds bytes and identity, not HEAD', () => {
  const skill = 'workflows/make-decision/SKILL.md';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const seedCompletedStep = f => {
    const ref = 'quality/evidence/2026-11-21-001-receipt-observation.json';
    f.put(f.task, ref, { task_id: 'card-case', source: 'workflows/make-decision/steps.json', step_slug: 'current-step', phase: 'P1',
      reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read current owned result.',
      criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [], created_at: '2026-02-01T00:00:00.000Z' });
    f.put(f.task, 'facts.jsonl', [f.cursor, { record_kind: 'stage', task_id: 'card-case', stage: 'make-decision',
      source: 'controlled', evidence: { value: [{ ref, source: 'workflows/make-decision/steps.json', step_slug: 'current-step' }] } }]
      .map(row => JSON.stringify(row)).join('\n') + '\n');
  };
  const capture = async (f, slug, argv1 = f.tool) => {
    const { openTask } = await import('../../runtime/task/task-handle.mjs');
    const task = openTask(f.task, { projectName: 'controlled', taskId: 'card-case' });
    const read = await task.captureCommand({ cwd: f.repo, slug, argv: [process.execPath, argv1,
      `--read-step-skill=${skill}`, '--stage=make-decision', '--step=1',
      `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`] });
    expect(read.exit_code, '受控前置：真实捕获必须成功').toBe(0);
    return read;
  };
  const flags = receiptRef => ['--stage=make-decision', '--step=1', '--phase=P1', `--current-read-receipt=${receiptRef}`];
  const stepOf = result => result.report.stages[0].steps[0];

  it('binds visible bytes to the card, rejects a self-consistent substitution and accepts a historical whole-file receipt', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(f);
      const read = await capture(f, 'receipt-visible-section');
      const original = readFileSync(join(f.repo, skill));
      const payload = JSON.parse(readFileSync(read.output_ref, 'utf8'));
      const digest = value => createHash('sha256').update(value).digest('hex');
      const body = '## 方法\nOwned observation.';
      const result = f.invoke([...flags(read.receipt_ref), '--card']);
      expect(stepOf(result).state).toBe('completed');
      expect(payload.body).toBe(body);
      expect(payload.original_ref).toBe(skill);
      expect(JSON.stringify(payload)).not.toContain('Other bytes.');
      expect(payload.event).toMatchObject({ bytes: original.length, sha256: digest(original) });
      expect(payload.section).toEqual({ anchor: '方法', bytes: Buffer.byteLength(body), sha256: digest(body) });
      expect(result.report.card.reading_baseline.paths[0]).toMatchObject({
        ref: `${skill}#方法`, bytes: payload.section.bytes, sha256: payload.section.sha256,
        file_bytes: payload.event.bytes, file_sha256: payload.event.sha256,
      });
      const replace = value => {
        writeFileSync(read.output_ref, JSON.stringify(value));
        return stepOf(f.invoke(flags(read.receipt_ref)));
      };
      const fake = '## 方法\nMade up.';
      expect(replace({ ...payload, body: fake, section: { ...payload.section, bytes: Buffer.byteLength(fake), sha256: digest(fake) } }).state).not.toBe('completed');
      expect(replace({ ...payload, section: { ...payload.section, anchor: 'End' } }).state).not.toBe('completed');
      expect(replace({ ...payload, original_ref: '../other.md' }).state).not.toBe('completed');
      const legacy = { event: payload.event, encoding: 'utf8', body };
      expect(replace(legacy).state).not.toBe('completed');
      expect(replace({ ...legacy, body: original.toString('utf8') }).state).toBe('completed');
      expect(replace(payload).state).toBe('completed');
      f.put(f.repo, skill, original.toString('utf8').replace('Other bytes.', 'Other changed bytes.'));
      expect(stepOf(f.invoke(flags(read.receipt_ref))).gap).toContain('当前实际技能哈希');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it('keeps the receipt valid after the code snapshot advances', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(f);
      const read = await capture(f, 'receipt-old-head');
      const before = f.invoke(flags(read.receipt_ref));
      expect(stepOf(before).state, '受控前置：同一 HEAD 下回执应完成本步').toBe('completed');
      // A new code snapshot that does not touch the materials: HEAD moves, the
      // skill bytes do not. The captured commit is not compared, so the receipt
      // must stay valid.
      f.put(f.repo, 'later-code-snapshot.txt', 'later code snapshot\n');
      for (const args of [['add', '.'], ['-c', 'user.name=Controlled fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'later code snapshot']]) {
        const git = spawnSync('git', args, { cwd: f.repo, encoding: 'utf8' });
        expect(git.status, git.stderr).toBe(0);
      }
      const newHead = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: f.repo, encoding: 'utf8' }).stdout.trim();
      expect(newHead).not.toBe(f.head);
      const after = f.invoke(flags(read.receipt_ref));
      expect(stepOf(after).state, '提交后回执仍有效：代码快照变化本身不使回执 stale').toBe('completed');
      expect(JSON.stringify(stepOf(after))).not.toContain('不是当前真实 HEAD');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it('rejects the receipt when the declared skill bytes change', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(f);
      const read = await capture(f, 'receipt-bytes-change');
      expect(stepOf(f.invoke(flags(read.receipt_ref))).state, '受控前置：同字节下回执应完成本步').toBe('completed');
      // The declared skill file changes after the read: the receipt is stale.
      f.put(f.repo, skill, '# Controlled\n## 方法\nChanged skill bytes after the read.\n');
      const stale = f.invoke(flags(read.receipt_ref));
      expect(stepOf(stale).state, '技能字节变化后回执必须 stale').not.toBe('completed');
      expect(JSON.stringify(stepOf(stale))).toContain('当前实际技能哈希');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it('rejects two real captures whose output originals are swapped', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(f);
      const first = await capture(f, 'receipt-swap-first');
      await sleep(50);
      const second = await capture(f, 'receipt-swap-second');
      const firstPath = first.receipt_ref, secondPath = second.receipt_ref;
      const firstRecord = JSON.parse(readFileSync(firstPath, 'utf8'));
      const secondRecord = JSON.parse(readFileSync(secondPath, 'utf8'));
      writeFileSync(firstPath, JSON.stringify({ ...firstRecord, output_ref: secondRecord.output_ref }, null, 2) + '\n');
      const swapped = f.invoke(flags(first.receipt_ref));
      expect(stepOf(swapped).state, '互换原输出后回执必须被拒').not.toBe('completed');
      expect(JSON.stringify(stepOf(swapped))).toContain('读取时点不在该捕获区间');
      // Control: the untouched second receipt still completes the step.
      expect(stepOf(f.invoke(flags(second.receipt_ref))).state).toBe('completed');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it('rejects a real capture made for another task', async () => {
    const a = p1CurrentCardFixture({ singleStep: true });
    const b = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(a); seedCompletedStep(b);
      const read = await capture(a, 'receipt-cross-task');
      const relativeRef = read.receipt_ref.slice(a.task.length + 1);
      b.put(b.task, relativeRef, JSON.parse(readFileSync(read.receipt_ref, 'utf8')));
      const result = b.invoke(flags(relativeRef));
      expect(stepOf(result).state, '跨任务回执必须被拒').not.toBe('completed');
      expect(JSON.stringify(stepOf(result))).toContain('捕获任务根不是当前任务');
    } finally {
      rmSync(a.root, { recursive: true, force: true });
      rmSync(b.root, { recursive: true, force: true });
    }
  });

  it('rejects an earlier real capture when a later same-step capture exists', async () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      seedCompletedStep(f);
      const earlier = await capture(f, 'receipt-earlier');
      await sleep(50);
      const later = await capture(f, 'receipt-later');
      const blocked = f.invoke(flags(earlier.receipt_ref));
      expect(stepOf(blocked).state, '存在更晚同步骤回执时,更早件不得完成本步').not.toBe('completed');
      expect(JSON.stringify(stepOf(blocked))).toContain('存在更晚的同步骤读取回执');
      expect(stepOf(f.invoke(flags(later.receipt_ref))).state, '最新回执仍是当前读取').toBe('completed');
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

// P1/T001 ORACLE-SAME-PACKAGE: once a checklist package declares the five
// same-package originals, every class and identity field is checked. The public
// CLI cases live in package-material-consumption.test.mjs; these unit cases pin
// the removed-card, removed-cold-read, removed-answer, swapped-package and
// same-number-different-version counterexamples the declaration must reject.
describe('P1 five same-package original declaration', () => {
  const digestOf = value => createHash('sha256').update(value).digest('hex');
  const cardText = '## 工作包 1：受控包 1\n\n一句话结果：受控结果。';
  const digest = digestOf(cardText);
  const files = { 质询: 'discussion.md', 冷读: 'cold-read.md', 对抗: 'adversarial.md', 真实答复: 'answer.md' };
  function fixture(variant) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-five-')));
    const task = join(root, 'task');
    const put = (path, bytes) => { const file = join(task, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, bytes); };
    put('task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'same-package', baseline_commit: 'HEAD', target_repo_root: resolve('.'), activation_cohort: 'post' }));
    put('facts.jsonl', '');
    put('quality/evidence/convergence/cards.md', cardText);
    for (const [name, file] of Object.entries(files)) put(`quality/evidence/decision-maker/p01/${file}`, `# ${name}\n\n任务=same-package；包=1；批次=batch-1；卡节sha256=${digest}\n`);
    let bullets = [
      `- 当前方案卡：\`quality/evidence/convergence/cards.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${digest}`,
      ...Object.entries(files).map(([name, file]) => `- 当前${name}：\`quality/evidence/decision-maker/p01/${file}\`；任务=same-package；包=1；批次=batch-1；卡节sha256=${digest}`),
    ];
    if (variant === '缺方案卡') bullets = bullets.filter(line => !line.includes('当前方案卡'));
    if (variant === '缺冷读') bullets = bullets.filter(line => !line.includes('当前冷读'));
    if (variant === '缺真实答复') bullets = bullets.filter(line => !line.includes('当前真实答复'));
    if (variant === '换包') bullets = bullets.map(line => line.includes('当前质询') ? line.replace('包=1', '包=2') : line);
    if (variant === '异版') bullets = bullets.map(line => line.includes('当前质询') ? line.replace(digest, '0'.repeat(64)) : line);
    if (variant === '卡节不符') bullets = bullets.map(line => line.includes('当前方案卡') ? line.replace(digest, '0'.repeat(64)) : line);
    const body = `| 1 controlled | target | boundary | decision | AC-01 | risk | none | consumer | none | 已收敛 |\n\n### 包 1 五件同包原件\n${bullets.join('\n')}\n`;
    try {
      return checker.directionMaterialApi().fiveMaterialDeclarationGaps({ id: '1', body, taskPath: task, taskName: '1 controlled', taskId: 'same-package' });
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it('accepts the complete declaration without gaps', () => {
    expect(fixture('正常')).toEqual({ present: true, gaps: [], errors: [] });
  });
  it.each([
    ['缺方案卡', /方案卡：缺方案卡当前原件/],
    ['缺冷读', /冷读：缺冷读当前原件/],
    ['缺真实答复', /真实答复：缺真实答复当前原件/],
    ['换包', /质询：包号不符/],
  ])('rejects %s with a named package-class gap', (variant, pattern) => {
    const result = fixture(variant);
    expect(result.present).toBe(true);
    expect(result.gaps.join('\n')).toMatch(pattern);
  });
  // P3/T004 窄 TCR：卡节摘要不再判失效——异版引用与方案卡摘要不符都只作人读事实。
  it.each(['异版', '卡节不符'])('accepts %s as a reading note, not a failure（R12：改卡不追签）', variant => {
    const result = fixture(variant);
    expect(result.present).toBe(true);
    expect(result.gaps).toEqual([]);
  });
});

// P1 ORACLE-SAME-PACKAGE real-entry negative controls. The frozen oracle lives
// in package-material-consumption.test.mjs; these cases exercise the same CLI
// with the eight failure classes the Phase card names, including a card section
// from another package whose digest is internally consistent.
describe('P1 same-package five originals through the real CLI', () => {
  const digestOf = value => createHash('sha256').update(value).digest('hex');
  const section = id => `## 工作包 ${id}：受控包 ${id}\n\n一句话结果：受控结果。`;
  const h3Section = id => `### 工作包 ${id}：受控包 ${id}\n\n一句话结果：受控结果。`;
  function fixture(variant) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-five-cli-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const put = (base, path, bytes) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, bytes); };
    const ref = 'quality/evidence/decision-log-refs/convergence-checklist.md';
    put(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'same-package', baseline_commit: 'HEAD', target_repo_root: resolve('.'), activation_cohort: 'post' }));
    put(task, 'facts.jsonl', '');
    put(materials, 'phases/index.md', '# Index\n');
    put(materials, 'decision-log.md', [
      '# Controlled', '## 级别与路线', '- 推荐级别：复杂',
      '#### WP1 — controlled', '- **结果与消费者**：受控；消费者是 consumer。',
      '#### D-001 — controlled', '- **做什么**：读。', '- **不做什么**：不写。', '- **风险**：误。',
      '| AC-01 | 受控 | 明确 |', '| OI-001 | 待核 | owner：controlled |',
      '细化：`quality/evidence/decision-log-refs/controlled-module-details.md`',
      ...(variant === '删指针' ? [] : [`清单：\`${ref}\``]), '',
    ].join('\n'));
    put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', '# Details\n## 1 details\ndetails\n');
    put(task, 'quality/evidence/convergence/cards.md', [1, 2, 10].map(section).join('\n'));
    put(task, 'quality/evidence/convergence-cards.md', section(1));
    put(task, 'quality/evidence/talk/overall-confirm.md', section(1));
    const digest = digestOf(section(1));
    const classes = { 质询: 'discussion.md', 冷读: 'cold-read.md', 对抗: 'adversarial.md', 真实答复: 'answer.md' };
    for (const [name, file] of Object.entries(classes)) put(task, `quality/evidence/decision-maker/p01/${file}`, `# ${name}\n\n任务=same-package；包=1；批次=batch-1；卡节sha256=${digest}\n`);
    if (variant === '缺原件身份') put(task, 'quality/evidence/decision-maker/p01/discussion.md', '# 质询\n\n没有身份字段。\n');
    if (variant === '假卡原件') put(task, 'quality/evidence/decision-maker/p01/notes.md', section(1));
    let bullets = [
      `- 当前方案卡：\`quality/evidence/convergence/cards.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${digest}`,
      ...Object.entries(classes).map(([name, file]) => `- 当前${name}：\`quality/evidence/decision-maker/p01/${file}\`；任务=same-package；包=1；批次=batch-1；卡节sha256=${digest}`),
    ];
    if (variant === '删卡行') bullets = bullets.filter(line => !line.includes('当前方案卡'));
    if (variant.startsWith('缺') && variant !== '缺五件块') bullets = bullets.filter(line => !line.includes(`当前${variant.slice(1)}`));
    if (variant === '换包') bullets = bullets.map(line => line.includes('当前质询') ? line.replace('包=1', '包=2') : line);
    if (variant === '异版') bullets = bullets.map(line => line.includes('当前质询') ? line.replace(digest, '0'.repeat(64)) : line);
    if (variant === '他包卡节') bullets = bullets.map(line => line.includes('当前方案卡')
      ? `- 当前方案卡：\`quality/evidence/convergence/cards.md#工作包-2\`；包=1；批次=batch-1；卡节sha256=${digestOf(section(2))}` : line);
    if (variant === '总确认代卡') bullets = bullets.map(line => line.includes('当前方案卡')
      ? `- 当前方案卡：\`quality/evidence/talk/overall-confirm.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${digest}` : line);
    if (variant === '假卡原件') bullets = bullets.map(line => line.includes('当前方案卡')
      ? `- 当前方案卡：\`quality/evidence/decision-maker/p01/notes.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${digest}` : line);
    if (variant === 'convergence-cards') bullets = bullets.map(line => line.includes('当前方案卡')
      ? `- 当前方案卡：\`quality/evidence/convergence-cards.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${digest}` : line);
    if (variant === 'H3卡节') {
      const h3Digest = digestOf(h3Section(1));
      put(task, 'quality/evidence/convergence/h3-cards.md', h3Section(1));
      for (const [name, file] of Object.entries(classes)) put(task, `quality/evidence/decision-maker/p01/${file}`, `# ${name}\n\n任务=same-package；包=1；批次=batch-1；卡节sha256=${h3Digest}\n`);
      bullets = bullets.map(line => line.includes('当前方案卡')
        ? `- 当前方案卡：\`quality/evidence/convergence/h3-cards.md#工作包-1\`；包=1；批次=batch-1；卡节sha256=${h3Digest}`
        : line.replace(digest, h3Digest));
    }
    const block = variant === '缺五件块' ? '' : `\n### 包 1 五件同包原件\n${bullets.join('\n')}\n`;
    put(task, ref, `| 1 controlled | D-001 做 | D-001 不做 | D-001＋details§1 | AC-01 | D-001 风险 | 无 | consumer | OI-001 | 已收敛 |\n${block}`);
    // TCR-P4-T005 (F1): the 已收敛 row also needs its current cold read.
    ensureColdRead(task, ref);
    const result = spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, '--json'], { encoding: 'utf8' });
    const report = JSON.parse(result.stdout);
    rmSync(root, { recursive: true, force: true });
    return { status: result.status, report };
  }
  it('accepts the complete same-package set', () => {
    const { status, report } = fixture('正常');
    expect(status).not.toBe(0);
    expect(report.convergence.complete).toBe(true);
  });
  it.each(['convergence-cards', 'H3卡节'])('accepts the registered card shape %s', variant => {
    const { status, report } = fixture(variant);
    expect(status).not.toBe(0);
    expect(report.convergence.complete).toBe(true);
  });
  it.each([
    ['删卡行', /方案卡：缺方案卡当前原件/],
    ['删指针', /收敛清单缺指针/],
    ['缺五件块', /方案卡：缺五件声明/],
    ['他包卡节', /方案卡：锚点未点名本包/],
    ['缺冷读', /冷读：缺冷读当前原件/],
    ['缺质询', /质询：缺质询当前原件/],
    ['缺对抗', /对抗：缺对抗当前原件/],
    ['缺真实答复', /真实答复：缺真实答复当前原件/],
    ['换包', /质询：包号不符/],
    ['总确认代卡', /方案卡：不是方案卡原件/],
    ['假卡原件', /方案卡：不是方案卡原件/],
    ['缺原件身份', /质询：原件缺任务身份/],
  ])('rejects %s through the real CLI', (variant, pattern) => {
    const { status, report } = fixture(variant);
    expect(status, `${variant} must fail the direction check`).toBe(1);
    expect(report.convergence.complete, `${variant} must not leave a complete package`).toBe(false);
    expect(report.convergence.gaps.join('\n')).toMatch(pattern);
  });
  // P22/T006（ORACLE-P22-FIVE-GATES）：五件各有一个具名 gap，缺哪件报哪件。
  // 四个「缺X当前原件」原有用例已逐类覆盖；这一档补的是「整块一件都没交」——
  // 旧实现只报「方案卡：缺五件声明」，另外四件一件都不报，等于交零件与交三件同名。
  it('names every one of the five pieces when the same-package block is absent', () => {
    const { status, report } = fixture('缺五件块');
    expect(status).toBe(1);
    const gaps = report.convergence.gaps.join('\n');
    for (const cls of ['方案卡', '质询', '冷读', '对抗', '真实答复']) {
      expect(gaps, `整块缺失时没有点名 ${cls}：只报一件等于其余四件没门`).toMatch(new RegExp(`${cls}：缺`));
    }
  });
  // P3/T004 窄 TCR：真实入口上，异版引用（卡节 sha256 不同）不再判失效。
  it('accepts a stale card-section digest through the real CLI（R12：改卡不追签）', () => {
    const { report } = fixture('异版');
    expect(report.convergence.complete).toBe(true);
    expect(report.convergence.gaps.join('\n')).not.toMatch(/异版|卡节 sha256/);
  });
});

// P3 ORACLE-CONVERGENCE-VERSION negatives and the small-route boundary. The
// current version is the bare `### 包 N` block plus a `轮次` field; the P1
// `### 包 N 五件同包原件` block remains the historical shape. Every case runs
// the real public CLI and records an exit code, not only an in-memory gap list.
describe('P3 current convergence version: rounds, six/nine and same reviewer', () => {
  const P3_TASK = 'controlled-p3';
  function fixture(variant) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p3-current-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const put = (base, path, bytes) => { const file = join(base, path); mkdirSync(dirnameOf(file), { recursive: true }); writeFileSync(file, bytes); };
    const rows = [
      ['一句话结果', '受控结果'], ['对应需求', '同包默认'], ['现状缺口', '旧版冒绿'], ['方案与取舍', '最小方案'],
      ['边界', '不新增步骤'], ['数据与状态', '同包同批'], ['验收', '通过、失败、反例、证据均可读'],
      ['风险与回退', '缺件回 owner'], ['未决', '无'], ['白话复述', '读者能判假'], ['配套与影响', '调整、迁移、移除、影响范围均明确'],
    ];
    const tableCard = revision => `## 工作包 1：受控包 1\n\n| 格 | 内容 |\n| --- | --- |\n${rows.map(([key, value]) => `| ${key} | ${value}${key === '一句话结果' ? `，修订 ${revision}` : ''} |`).join('\n')}\n`;
    const headingCard = (revision, count = 11, numbered = false) => `## 工作包 1：受控包 1\n\n${rows.slice(0, count).map(([key, value], index) => `${numbered ? `${index + 1}.` : '###'} ${key}：${value}${key === '一句话结果' ? `，修订 ${revision}` : ''}`).join('\n')}\n`;
    const currentCard = variant === 'heading-card' || variant === 'heading-card-missing' || variant === 'heading-card-numbered'
      ? headingCard(2, variant === 'heading-card-missing' ? 10 : 11, variant === 'heading-card-numbered')
      : tableCard(2);
    const previousCard = variant === 'heading-card' || variant === 'heading-card-missing' || variant === 'heading-card-numbered'
      ? headingCard(1, variant === 'heading-card-missing' ? 10 : 11, variant === 'heading-card-numbered')
      : tableCard(1);
    const digest = createHash('sha256').update(currentCard.trim()).digest('hex');
    const previousDigest = createHash('sha256').update(previousCard.trim()).digest('hex');
    const reread = variant === 'reread' || variant === 'reread-changed-reader';
    const round = variant === 'third-round' ? 3 : reread ? 2 : 1;
    const coldCount = variant === 'missing-sixth' || variant === 'old-five-current' ? 5 : 6;
    const adversarialCount = variant === 'missing-ninth' ? 8 : 9;
    const role = (kind, count, { digest: cardDigest = digest, round: roleRound = round, reviewer = 'same-reviewer', conclusion = '六问全答出' } = {}) => {
      const answers = Array.from({ length: count }, (_, index) => `${['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'][index]} 回答 ${index + 1}`).join('\n');
      const numbered = variant === 'template-literal' ? answers.replace(/^([①②③④⑤⑥⑦⑧⑨])/gm, (_m, mark) => `${['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'].indexOf(mark) + 1}. `) : answers;
      return [
        'agent: rev', 'dispatched_at: 2026-11-23T07:00:00+08:00',
        `- reviewer: ${reviewer}`, '- designer: designer',
        `- reviewed_card_sha256: ${cardDigest}`, `- round: ${roleRound}`,
        `任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${cardDigest}`, '',
        kind === '冷读' ? `## 六问原文\n${numbered}` : `## 九问原文\n${numbered}`,
        kind === '冷读' ? `- 结论：${conclusion}` : '## 阻塞项\n\n- 无',
      ].join('\n');
    };
    const line = (cls, file, extra = '') => `- 当前${cls}：\`quality/evidence/decision-maker/p01/${file}\`；任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${digest}${extra}`;
    const light = variant === 'light' || variant === 'light-no-cold' || variant === 'light-no-marker';
    const taskLight = variant === 'light' || variant === 'light-no-cold';
    const roundField = variant === 'missing-round' || variant === 'legacy-mixed' ? '' : `；轮次=${round}`;
    const bullets = light
      ? [...(variant === 'light-no-marker' ? [] : ['- 路线：小改']), line('方案卡', 'card.md#工作包-1'), ...(variant === 'light-no-cold' ? [] : [line('冷读', 'cold-read.md', roundField)])]
      : [
        line('方案卡', 'card.md#工作包-1'),
        line('质询', 'discussion.md'),
        line('冷读', 'cold-read.md', roundField),
        line('对抗', 'adversarial.md', roundField),
        line('真实答复', 'answer.md'),
      ];
    if (reread) bullets.push(
      `- 首轮冷读：\`quality/evidence/decision-maker/p01/cold-read-first.md\`；任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${previousDigest}；轮次=1`,
      `- 首轮对抗：\`quality/evidence/decision-maker/p01/adversarial-first.md\`；任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${previousDigest}；轮次=1`,
    );
    const fiveColumn = variant === 'five-column-no-block' || variant === 'five-column-current';
    const tableHeader = fiveColumn ? '| 包 | 状态 | 五段表位置 | 证据 | 未决 |\n| --- | --- | --- | --- | --- |\n' : '';
    const row = fiveColumn
      ? '| 1 controlled | 已收敛 | details§1 | 无 | 无 |\n'
      : '| 1 controlled | D-001 做什么 | D-001 不做什么 | details§1 | AC-01 | D-001 风险 | 无 | controlled consumer | OI-001 | 已收敛 |\n';
    const heading = variant === 'legacy-mixed' ? '### 包 1 五件同包原件' : '### 包 1';
    const versionMarker = variant === 'legacy-mixed' ? '\n版本：当前；轮次=1\n' : '';
    const checklist = `${tableHeader}${row}${variant === 'five-column-no-block' ? '' : `\n${heading}\n${bullets.join('\n')}\n${versionMarker}`}`;
    try {
      put(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: P3_TASK, target_repo_root: resolve('.'), baseline_commit: 'HEAD', activation_cohort: 'post', record_model: 'vnext-single-write' }));
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', `# Controlled\n## 级别与路线\n- 推荐级别：${taskLight ? '轻档' : '复杂'}\n#### WP1 — controlled\n- **结果与消费者**：受控结果；消费者是 controlled consumer。\n#### D-001 — controlled decision\n- **做什么**：读。\n- **不做什么**：不写。\n- **风险**：误。\n| AC-01 | 受控 | 明确 |\n| OI-001 | 待核 | owner：受控 |\n细化：\`quality/evidence/decision-log-refs/controlled-module-details.md\`\n清单：\`quality/evidence/decision-log-refs/current-convergence-checklist.md\`\n`);
      put(materials, 'phases/index.md', '# Index\n');
      put(task, 'quality/evidence/convergence/cards.md', currentCard);
      put(task, 'quality/evidence/decision-maker/p01/card.md', currentCard);
      put(task, 'quality/evidence/decision-maker/p01/discussion.md', `# 质询\n\n任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${digest}\n讨论前展示：当前卡\n复述＋用户原话：确认本包\n`);
      put(task, 'quality/evidence/decision-maker/p01/cold-read.md', role('冷读', coldCount, { conclusion: variant === 'old-five-current' ? '五问全答出' : '六问全答出' }));
      put(task, 'quality/evidence/decision-maker/p01/adversarial.md', role('对抗', adversarialCount, { reviewer: variant === 'changed-reader' ? 'other-reviewer' : 'same-reviewer' }));
      put(task, 'quality/evidence/decision-maker/p01/answer.md', `# 真实答复\n\n任务=${P3_TASK}；包=1；批次=batch-1；卡节sha256=${digest}\n用户原文：确认本包\n`);
      if (reread) {
        const firstReviewer = variant === 'reread-changed-reader' ? 'other-reviewer' : 'same-reviewer';
        put(task, 'quality/evidence/decision-maker/p01/cold-read-first.md', role('冷读', 6, { digest: previousDigest, round: 1, reviewer: firstReviewer }));
        put(task, 'quality/evidence/decision-maker/p01/adversarial-first.md', role('对抗', 9, { digest: previousDigest, round: 1, reviewer: firstReviewer }));
      }
      put(task, 'quality/evidence/decision-log-refs/controlled-module-details.md', '## 1 第一模块\n实现只读报告。\n');
      put(task, 'quality/evidence/decision-log-refs/current-convergence-checklist.md', checklist);
      // TCR-P4-T005 (F1): the 已收敛 row also needs its current cold read.
      ensureColdRead(task, 'quality/evidence/decision-log-refs/current-convergence-checklist.md');
      const result = spawnSync(process.execPath, [entry, `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${resolve('.')}`, '--json'], { encoding: 'utf8' });
      const report = (() => { try { return JSON.parse(result.stdout); } catch { return null; } })();
      return { status: result.status, report, output: `${result.stdout}${result.stderr}` };
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  it('accepts the current one-round package', () => {
    const { status, report } = fixture('normal');
    expect(status).not.toBe(0);
    expect(report.convergence.complete).toBe(true);
  });
  it('accepts a current same-reviewer round-two re-read', () => {
    const { status } = fixture('reread');
    expect(status).not.toBe(0);
  });
  it('accepts a template-literal six/nine review (numbered questions, dashed reviewer)', () => {
    const { status } = fixture('template-literal');
    expect(status).not.toBe(0);
  });
  it('accepts a heading-style eleven-cell card', () => {
    const { status } = fixture('heading-card');
    expect(status).not.toBe(0);
  });
  it('accepts a numbered heading-style card', () => {
    const { status } = fixture('heading-card-numbered');
    expect(status).not.toBe(0);
  });
  it('rejects a heading-style card missing the eleventh cell', () => {
    const { status, report } = fixture('heading-card-missing');
    expect(status).toBe(1);
    expect(report.convergence.gaps.some(gap => /十一格|配套与影响/.test(gap))).toBe(true);
  });
  it('rejects an old five-question package in the current bare block', () => {
    const { status, report } = fixture('old-five-current');
    expect(status).toBe(1);
    expect(report.convergence.gaps.join('\n')).toMatch(/冷读六问不全|六问全答出/);
  });
  it('rejects a current five-column row that tries to skip the current block', () => {
    const { status } = fixture('five-column-no-block');
    expect(status).toBe(1);
  });
  it('rejects a legacy-title block without rounds inside a current checklist', () => {
    const { status, report } = fixture('legacy-mixed');
    expect(status).toBe(1);
    expect(report.convergence.gaps.join('\n')).toMatch(/缺轮次/);
  });
  it('rejects a light block without an explicit small-route marker', () => {
    const { status } = fixture('light-no-marker');
    expect(status).toBe(1);
  });
  it.each([
    ['missing-sixth', /冷读六问不全/],
    ['missing-ninth', /对抗九问不全/],
    ['changed-reader', /同一审查者/],
    ['reread-changed-reader', /换读者/],
    ['third-round', /第三遍.*两遍上限/],
    ['missing-round', /缺轮次/],
  ])('rejects %s with a named gap and exit 1', (variant, pattern) => {
    const { status, report } = fixture(variant);
    expect(status).toBe(1);
    expect(report.convergence.gaps.join('\n')).toMatch(pattern);
  });
  it('accepts the small-route one-card one-cold-read thin convergence', () => {
    const { status, report } = fixture('light');
    expect(status).not.toBe(0);
    expect(report.convergence.complete).toBe(true);
  });
  it('rejects a small-route package with no cold read', () => {
    const { status, report } = fixture('light-no-cold');
    expect(status).toBe(1);
    expect(report.convergence.gaps.join('\n')).toMatch(/缺一次冷读/);
  });
});

// ORACLE-INVALIDATED-LINE-FIELDS (P4/T004): a direction change must keep the
// archived c06 line working while the same line gains 标注人／修改权／理由／新依据／
// 受影响位置／接手人. New fields are report-only: a missing 标注人 is a named gap,
// never an error, and never a reason to drop the old 待重做 verdict.
describe('invalidated line fields — archived line, new responsibility fields and gaps', () => {
  // Verbatim archived line from specs/archive/workflowhub-ui-frontend-c06-spec-driven-implementation-20261031/decision-log.md:21
  // (steps 4–15 invalidated, steps 1–3 reused); it carries none of the new labels.
  const c06Line = '- 失效步骤：4、5、6、7、8、9、10、11、12、13、14、15；阶段：make-decision；重做范围：按 2026-11-01 新版 make-decision 规范重跑；未失效：1、2、3 的原始需求与调研结论（复用）。';
  const fullLine = ({ annotator = '标注人：p04-test-author；', owner = '接手人：P6 独立计划作者；' } = {}) =>
    '- 失效步骤：4～15；阶段：make-decision；重做范围：按新版第 9 步规范重跑；'
    + annotator
    + '修改权：材料主会话＋用户；理由：旧口径把“阶段：build-code”写进了受影响位置；'
    + '新依据：decision-log.md#决定12、requirement-change-log.md#变更1；'
    + '受影响位置：首卡 P4 失效段与第 9 步台账；'
    + owner
    + '未失效：1、2、3';
  // One controlled task root: the same temporary-root recipe as the existing
  // stageScopeCase, widened to the 15 real archived step ids plus a second stage
  // whose name appears inside the new 理由 value.
  function invalidationCase(line) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p4-invalidated-fields-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(root, 'materials');
    try {
      const evidence = [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' }];
      const counts = { 'make-decision': 15, 'build-plan': 1, 'build-code': 2, 'build-prd': 1 };
      const slugOf = (stage, index) => `${stage === 'make-decision' ? 'step' : `${stage}-step`}-${index + 1}`;
      const manifest = (stage, count) => ({ schema_version: '2.0.0', stage_slug: stage, steps: Array.from({ length: count }, (_, index) => ({ step_id: index + 1, step_slug: slugOf(stage, index), method_anchor: '方法', requires_user_reply: false, observable_result: 'Controlled. 判定消费：workflows/' + stage + '/SKILL.md#方法；原件：decision-log.md#级别与路线', completion_evidence: evidence })) });
      for (const stage of Object.keys(counts)) {
        put(repo, `workflows/${stage}/SKILL.md`, '# C\n## 方法\nOwned.\n');
        put(repo, `workflows/${stage}/steps.json`, manifest(stage, counts[stage]));
      }
      put(task, 'task.json', { schema_version: '1.0.0', task_id: 'invalidated-fields-case', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', '# C\n## 级别与路线\n- 推荐级别：复杂\n' + line + '\n');
      put(materials, 'step-consumer-design.md', Object.entries(counts).flatMap(([stage, count]) =>
        Array.from({ length: count }, (_, index) => `| [${stage}](x) \`${slugOf(stage, index)}\` | observation | human | owner |`)).join('\n') + '\n');
      return checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: repo });
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  const stepsOf = (report, stage) => report.stages.find(row => row.stage === stage)?.steps ?? [];
  const verdicts = (report, stage) => stepsOf(report, stage).map(step => step.judgment);

  it('keeps every archived c06 step 4–15 待重做 and leaves the reused steps 1–3 alone', () => {
    const report = invalidationCase(c06Line);
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id >= 4).map(step => step.judgment)).toEqual(Array(12).fill('待重做'));
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id <= 3).map(step => step.judgment)).toEqual(Array(3).fill('已留痕'));
    expect(report.supersede.invalidated).toEqual(['4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15']);
  });

  it('reads 标注人、受影响位置 and 接手人 from a complete new line without changing scope or verdicts', () => {
    const report = invalidationCase(fullLine());
    const records = report.supersede.records ?? [];
    expect(records).toHaveLength(1);
    const record = JSON.stringify(records[0]);
    for (const value of ['p04-test-author', '材料主会话＋用户', '按新版第 9 步规范重跑', '旧口径把“阶段：build-code”写进了受影响位置', 'decision-log.md#决定12', '首卡 P4 失效段与第 9 步台账', 'P6 独立计划作者']) {
      expect(record).toContain(value);
    }
    expect(report.supersede.gaps).toEqual([]);
    expect(report.supersede.invalidated).toEqual(['4～15']);
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id >= 4).map(step => step.judgment)).toEqual(Array(12).fill('待重做'));
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id <= 3).map(step => step.judgment)).toEqual(Array(3).fill('已留痕'));
    // The 理由 value names build-code; the real scope stays make-decision.
    expect(verdicts(report, 'build-code').every(judgment => judgment !== '待重做')).toBe(true);
  });

  it('names the missing 标注人 gap on a new line and still keeps its steps 待重做', () => {
    const report = invalidationCase(fullLine({ annotator: '' }));
    const gaps = report.supersede.gaps ?? [];
    expect(gaps.length).toBeGreaterThan(0);
    expect(gaps.join('\n')).toContain('标注人');
    expect(report.errors.join('\n')).not.toContain('标注人');
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id >= 4).every(step => step.judgment === '待重做')).toBe(true);
    expect(report.supersede.invalidated).toHaveLength(1);
  });

  it('names a missing 接手人 gap without changing the step verdict', () => {
    const report = invalidationCase(fullLine({ owner: '' }));
    const gaps = report.supersede.gaps ?? [];
    expect(gaps.join('\n')).toContain('接手人');
    expect(report.errors.join('\n')).not.toContain('接手人');
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id >= 4).every(step => step.judgment === '待重做')).toBe(true);
  });

  it('names the new fields missing from the archived c06 line only as report gaps', () => {
    const report = invalidationCase(c06Line);
    const gaps = (report.supersede.gaps ?? []).join('\n');
    for (const field of ['标注人', '受影响位置', '接手人']) expect(gaps).toContain(field);
    expect(report.errors.join('\n')).not.toMatch(/标注人|受影响位置|接手人/);
    expect(stepsOf(report, 'make-decision').filter(step => step.step_id >= 4).every(step => step.judgment === '待重做')).toBe(true);
  });

  it('does not invalidate neighbouring steps outside the recorded range', () => {
    const report = invalidationCase('- 失效步骤：4；阶段：make-decision；重做范围：只重跑第 4 步');
    const steps = stepsOf(report, 'make-decision');
    expect(steps.find(step => step.step_id === 4).judgment).toBe('待重做');
    expect(steps.filter(step => step.step_id !== 4).map(step => step.judgment)).toEqual(Array(14).fill('已留痕'));
  });

  it('does not infer numbers across a missing, unknown or other stage', () => {
    const missingStage = invalidationCase('- 失效步骤：2');
    expect(verdicts(missingStage, 'make-decision').every(judgment => judgment !== '待重做')).toBe(true);
    expect(missingStage.errors.join('\n')).toContain('未写可识别阶段');
    const unknownStep = invalidationCase('- 失效步骤：99；阶段：make-decision');
    expect(verdicts(unknownStep, 'make-decision').every(judgment => judgment !== '待重做')).toBe(true);
    expect(unknownStep.errors.join('\n')).toContain('未匹配当前阶段步骤表');
    const otherStage = invalidationCase('- 失效步骤：2；阶段：build-code');
    expect(verdicts(otherStage, 'make-decision').every(judgment => judgment !== '待重做')).toBe(true);
    expect(verdicts(otherStage, 'build-code')[1]).toBe('待重做');
  });

  it('keeps named field gaps out of errors so the existing exit semantics stay unchanged', () => {
    const complete = invalidationCase(fullLine());
    const missing = invalidationCase(fullLine({ annotator: '' }));
    expect(missing.errors).toEqual(complete.errors);
    expect(missing.convergence.gaps).toEqual(complete.convergence.gaps);
  });
});

// A gate card writes `--task-path /path`; the checker used to accept only
// `--key=value` and still exit 0 while reporting every real flag as unsupported,
// so the gate checked nothing. The same task/material read must be observable
// through the card's space-separated form.
describe('CLI space-separated flags — gate commands are not silently ignored', () => {
  function spacedFixture(line) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'cli-space-flags-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
    const repo = join(root, 'repo'), task = join(root, 'task'), materials = join(root, 'materials');
    const evidence = [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }, { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' }];
    const counts = { 'make-decision': 15, 'build-plan': 1, 'build-code': 1, 'build-prd': 1 };
    const slugOf = (stage, index) => `${stage === 'make-decision' ? 'step' : `${stage}-step`}-${index + 1}`;
    for (const [stage, count] of Object.entries(counts)) {
      put(repo, `workflows/${stage}/SKILL.md`, '# C\n## 方法\nOwned.\n');
      put(repo, `workflows/${stage}/steps.json`, { schema_version: '2.0.0', stage_slug: stage, steps: Array.from({ length: count }, (_, index) => ({ step_id: index + 1, step_slug: slugOf(stage, index), method_anchor: '方法', requires_user_reply: false, observable_result: `Controlled. 判定消费：workflows/${stage}/SKILL.md#方法；原件：decision-log.md#级别与路线`, completion_evidence: evidence })) });
    }
    put(task, 'task.json', { schema_version: '1.0.0', task_id: 'cli-space-flags-case', baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post' });
    put(task, 'facts.jsonl', '');
    put(materials, 'decision-log.md', '# C\n## 级别与路线\n- 推荐级别：复杂\n' + line + '\n');
    put(materials, 'step-consumer-design.md', Object.entries(counts).flatMap(([stage, count]) =>
      Array.from({ length: count }, (_, index) => `| [${stage}](x) \`${slugOf(stage, index)}\` | observation | human | owner |`)).join('\n') + '\n');
    return { root, repo, task, materials };
  }

  it('reads `--task-path <dir>` and `--material-root <dir>` from the card form instead of ignoring them', () => {
    const fixture = spacedFixture('- 失效步骤：4；阶段：make-decision；重做范围：只重跑第 4 步');
    try {
      const result = spawnSync(process.execPath, [entry, '--stage=make-decision', '--task-path', fixture.task, '--material-root', fixture.materials, '--repo-root', fixture.repo, '--json'], { cwd: fixture.repo, encoding: 'utf8' });
      expect(result.status).not.toBe(0);
      const report = JSON.parse(result.stdout);
      expect(report.errors.join('\n')).not.toContain('不支持参数');
      expect(report.errors.join('\n')).not.toMatch(/材料根未取得|当前任务事实不可读|taskPath must be absolute/);
      expect(report.supersede.invalidated).toEqual(['4']);
      expect(report.stages.find(stage => stage.stage === 'make-decision').steps.find(step => step.step_id === 4).judgment).toBe('待重做');
    } finally { rmSync(fixture.root, { recursive: true, force: true }); }
  });
});

// P3/AC-P3-009: one frozen four-value table decides both the readable code and
// the public exit; the gap text is never parsed for the exit decision.
describe('P3 AC-P3-009 gapFailureCode and convergenceExitCode', () => {
  it('gapFailureCode closes four values with evidence before direction, and convergenceExitCode follows the frozen table', () => {
    const { gapFailureCode, convergenceExitCode, GAP_CODES } = checker;
    // ① value domain, evidence table judged before the direction table.
    expect(gapFailureCode('未收敛：1 controlled')).toBe('PACKAGE_UNCONVERGED');
    expect(gapFailureCode('冷读原件未绑定卡摘要')).toBe('EVIDENCE_MISSING');
    expect(gapFailureCode('收敛清单缺指针：已声明 3 个工作包')).toBe('DIRECTION_MATERIAL');
    expect(gapFailureCode('跨包合批：批次 b1 被包 1、2 共用')).toBe('UNCLASSIFIED');
    expect(gapFailureCode('讨论原件缺质询')).toBe('UNCLASSIFIED');
    // A text matching both tables keeps the evidence verdict; direction-first
    // would relax it outside the direction stage.
    expect(gapFailureCode('包 2 冷读：缺冷读原件')).toBe('EVIDENCE_MISSING');
    expect(GAP_CODES).toEqual(['PACKAGE_UNCONVERGED', 'EVIDENCE_MISSING', 'DIRECTION_MATERIAL', 'UNCLASSIFIED']);
    expect(GAP_CODES).toContain(gapFailureCode('未收敛：1 controlled'));
    // ② exit codes: rule 1 fails everywhere, "direction" fails only there,
    // UNCLASSIFIED is recorded only. A code outside the table and a non-array
    // input are named input errors, never a silent 0: the user decision covers
    // UNCLASSIFIED only, not a misspelling or a future unregistered code.
    expect(convergenceExitCode({ stage: 'build-code', gap_codes: ['PACKAGE_UNCONVERGED'] })).toBe(1);
    expect(convergenceExitCode({ stage: 'build-code', gap_codes: ['EVIDENCE_MISSING'] })).toBe(1);
    expect(convergenceExitCode({ stage: 'build-code', gap_codes: ['DIRECTION_MATERIAL'] })).toBe(0);
    expect(convergenceExitCode({ stage: 'make-decision', gap_codes: ['DIRECTION_MATERIAL'] })).toBe(1);
    expect(convergenceExitCode({ gap_codes: ['DIRECTION_MATERIAL'] })).toBe(1);
    expect(convergenceExitCode({ gap_codes: ['UNCLASSIFIED'] })).toBe(0);
    expect(() => convergenceExitCode({ gap_codes: ['BOGUS'] }), 'unregistered code must be a named input error').toThrow(/unregistered gap code/);
    expect(() => convergenceExitCode({ gap_codes: 'PACKAGE_UNCONVERGED' }), 'non-array input must be a named input error').toThrow(/requires gap_codes as an array/);
    // ③ the exit reads only gap_codes. The production points record the kind
    // with the text (gapOf), so the real-CLI case above already proves a
    // rewritten text keeps failing; this unit assertion keeps the pure rule.
    const synonym = '该工作包未收敛（改写）';
    const rewritten = { convergence: { gaps: [synonym], gap_codes: ['PACKAGE_UNCONVERGED'] } };
    expect(gapFailureCode(synonym)).toBe('UNCLASSIFIED');
    expect(convergenceExitCode({ stage: 'make-decision', gap_codes: rewritten.convergence.gap_codes })).toBe(1);
    // ④ an old gap without kind falls back to the same tables: recognisable
    // ones still fail, unrecognised ones are recorded only.
    expect(gapFailureCode('未收敛：1 controlled')).toBe('PACKAGE_UNCONVERGED');
    expect(convergenceExitCode({ stage: 'make-decision', gap_codes: ['未收敛：1 controlled'].map(gapFailureCode) })).toBe(1);
    expect(convergenceExitCode({ stage: 'make-decision', gap_codes: ['跨包合批：批次 b1 被包 1、2 共用'].map(gapFailureCode) })).toBe(0);
  });
});

// P8 ORACLE-READER-COMPAT (task 4): the build-prd step-4 card projection reads a
// real task body. The old same-document section must carry its six fields and
// per-result four rows; the current three-column map must resolve a material
// `tasks/*.md` file, its provider and its coverage row; a titled but empty body
// is a named gap with the actual path, never present=true.
describe('P8 PRD task layout compatibility', () => {
  const six = ['为什么做', '交付什么', '不做什么', '前置／依赖', '怎么验收', '风险与没定'].map(name => `- **${name}**：受控内容 ${name}。`).join('\n');
  const four = ['目标', '怎么操作', '什么条件', '怎样算通过'].map(name => `- ${name}：受控 ${name}。`).join('\n');
  function prdCase({ prd, files = [] }) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p8-prd-')));
    const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, value); };
    const task = join(root, 'task'), materials = join(root, 'materials');
    try {
      put(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'p8-prd', baseline_commit: 'HEAD', target_repo_root: resolve('.'), activation_cohort: 'post' }));
      put(task, 'facts.jsonl', '');
      put(materials, 'decision-log.md', '# D\n## 原始需求\nR-001。\n');
      put(materials, 'phases/index.md', '# Index\n');
      put(materials, 'spec.md', '# Spec\n');
      put(materials, 'prd.md', prd);
      for (const [path, value] of files) put(materials, path, value);
      return checker.runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: resolve('.'), stage: 'build-prd', step: 4, card: true }).card?.task_section ?? null;
    } finally { rmSync(root, { recursive: true, force: true }); }
  }
  const oldPrd = `# PRD\n> 写入者：prd-author\n## 任务卡\n### CARD-001 — 配置位置\n${six}\n#### 结果 1\n${four}\n## 附录 B\n| 任务 | 落点 |\n| --- | --- |\n| CARD-001 | prd.md#CARD-001 |\n`;
  const twoResults = oldPrd.replace(`#### 结果 1\n${four}\n`, `#### 结果 1\n${four}\n#### 结果 2\n${four}\n`).replace(`#### 结果 2\n${four}`, `#### 结果 2\n- 目标：受控 目标。\n`);
  const mapPrd = `# PRD\n> 写入者：prd-author\n## 任务地图\n| 任务名 | 一句话目的 | task 文件路径 |\n| --- | --- | --- |\n| CARD-001 | 配置位置可读 | tasks/CARD-001-config-location.md |\n## 附录 B\n| 任务 | 落点 |\n| --- | --- |\n| CARD-001 | tasks/CARD-001-config-location.md |\n`;
  const taskBody = `# CARD-001 配置位置\n${six}\n- **具体改动点**：改一处。\n${four}\n`;
  it('ORACLE-READER-COMPAT: the old same-document section needs its six fields and four rows', () => {
    expect(prdCase({ prd: oldPrd })).toMatchObject({ present: true, path: 'prd.md', task_id: 'CARD-001', provider: 'prd-author' });
    const missing = prdCase({ prd: oldPrd.replace('- **交付什么**：受控内容 交付什么。\n', '') });
    expect(missing.present).toBe(false);
    expect(missing.reason).toContain('交付什么');
  });
  it('ORACLE-READER-COMPAT: each result segment must carry its own four rows', () => {
    const fact = prdCase({ prd: twoResults });
    expect(fact.present).toBe(false);
    expect(fact.reason).toContain('第 2 个结果缺四行');
  });
  it('ORACLE-READER-COMPAT: the three-column map reads the real task body, provider and coverage', () => {
    const fact = prdCase({ prd: mapPrd, files: [['tasks/CARD-001-config-location.md', taskBody]] });
    expect(fact).toMatchObject({ present: true, path: 'tasks/CARD-001-config-location.md', task_id: 'CARD-001', heading: 'CARD-001 配置位置', line: 1, provider: 'prd-author', provider_ref: 'prd.md:2', coverage_ref: 'prd.md:10' });
  });
  it('ORACLE-READER-COMPAT: coverage only comes from the appendix row, never the map row', () => {
    const noRow = mapPrd.replace('| CARD-001 | tasks/CARD-001-config-location.md |\n', '');
    const fact = prdCase({ prd: noRow, files: [['tasks/CARD-001-config-location.md', taskBody]] });
    expect(fact.present).toBe(true);
    expect(fact.coverage_ref).toBe(null);
  });
  it('ORACLE-READER-COMPAT: the map task body also needs the four result rows', () => {
    const fact = prdCase({ prd: mapPrd, files: [['tasks/CARD-001-config-location.md', `# CARD-001 配置位置\n${six}\n- **具体改动点**：改一处。\n`]] });
    expect(fact.present).toBe(false);
    expect(fact.reason).toContain('缺结果四行');
  });
  it('ORACLE-READER-COMPAT: a bad first map row is named and later rows are not used', () => {
    const prd = mapPrd.replace('| CARD-001 | 配置位置可读 | tasks/CARD-001-config-location.md |', '| CARD-001 |  | tasks/CARD-001-config-location.md |\n| CARD-002 | 合法第二行 | tasks/CARD-002.md |');
    const fact = prdCase({ prd, files: [['tasks/CARD-001-config-location.md', taskBody], ['tasks/CARD-002.md', taskBody.replaceAll('CARD-001', 'CARD-002')]] });
    expect(fact.present).toBe(false);
    expect(fact.reason).toContain('第 6 行');
    expect(fact.reason).toContain('空目的');
    expect(fact.task_id).toBe('CARD-001');
  });
  it('ORACLE-READER-COMPAT: an empty map is a named gap, not a fallback to the old section', () => {
    const empty = '# PRD\n> 写入者：prd-author\n## 任务地图\n| 任务名 | 一句话目的 | task 文件路径 |\n| --- | --- | --- |\n## 任务卡\n### CARD-001 — 配置位置\n' + six + '\n' + four + '\n';
    const fact = prdCase({ prd: empty });
    expect(fact.present).toBe(false);
    expect(fact.reason).toContain('任务地图为空');
  });
  it('ORACLE-READER-COMPAT: a conflicting identity (CARD-001 vs CARD-0010) is rejected', () => {
    const fact = prdCase({ prd: mapPrd, files: [['tasks/CARD-001-config-location.md', `# CARD-0010 配置位置\n${six}\n- **具体改动点**：改一处。\n${four}\n`]] });
    expect(fact.present).toBe(false);
    expect(fact.reason).toContain('冲突身份');
  });
  it('ORACLE-READER-COMPAT: a titled but empty task file stays present=false with the real path', () => {
    const fact = prdCase({ prd: mapPrd, files: [['tasks/CARD-001-config-location.md', '# CARD-001 配置位置\n']] });
    expect(fact).toMatchObject({ present: false, path: 'tasks/CARD-001-config-location.md', task_id: 'CARD-001' });
    expect(fact.reason).toContain('为什么做');
  });
});

// P24 — 进度按 Phase 分键的读侧：同一 build-code stage 内两条记录时，
// 身份校验必须按 --phase 取自己那条，而不是按 stage 取第一条。
describe('P24 分键读侧：同一 stage 内两条 build-code 记录', () => {
  it('P24 分键读侧：按 --phase 取到自己那条记录，而不是第一条', () => {
    const f = p1CurrentCardFixture({ singleStep: true });
    try {
      f.put(f.materials, 'phases/index.md', [
        '# Pure pointer index',
        '## Execution Index',
        '| 阶段 | 权威引用 |',
        '| --- | --- |',
        '| `P1` | `phases/P1-controlled.md` |',
        '| `P2` | `phases/P2-controlled.md` |',
        '',
      ].join('\n'));
      f.put(f.materials, 'phases/P2-controlled.md', '# Phase P2\n## L1\n### T002\nControlled second task.\n');
      const added = spawnSync('git', ['add', 'specs/card-case'], { cwd: f.repo, encoding: 'utf8' });
      expect(added.status, added.stderr).toBe(0);
      const committed = spawnSync('git', ['-c', 'user.name=Controlled fixture', '-c', 'user.email=fixture@example.invalid',
        'commit', '-qm', 'controlled P2 phase'], { cwd: f.repo, encoding: 'utf8' });
      expect(committed.status, committed.stderr).toBe(0);
      const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: f.repo, encoding: 'utf8' }).stdout.trim();
      const row = phase => ({ record_kind: 'stage', task_id: 'card-case', stage: 'build-code',
        phase_progress: { phase_id: phase, task_id: phase === 'P1' ? 'T001' : 'T002', phases_head: head, base_head: head,
          recorded_at: phase === 'P1' ? '2026-12-04T00:00:00.000Z' : '2026-12-04T00:00:01.000Z' } });
      f.put(f.task, 'facts.jsonl', [row('P1'), row('P2')].map(value => JSON.stringify(value)).join('\n') + '\n');
      const errorsFor = phase => f.invoke(['--stage=make-decision', '--step=1', `--phase=${phase}`]).report.errors.join('\n');
      expect(errorsFor('P2'), '第二条记录必须能按自己的 Phase 读到').not.toMatch(/Phase 身份 unavailable/);
      expect(errorsFor('P1'), '第一条记录同样可读').not.toMatch(/Phase 身份 unavailable/);
      expect(errorsFor('P3'), '不存在的 Phase 仍必须具名拒绝').toMatch(/Phase 身份 unavailable/);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

// P3/T010–T011 ORACLE-BREAKDOWN-GATE / ORACLE-BREAKDOWN-CONTENT。
// 判定单位是 quality/evidence/breakdown/ 整个目录合并后的三节，不是某一份文件；
// 三节 = 意图翻译（四件判据源是 decision-log.md 的需求意图表）、覆盖（两个方向各要结论）、
// 每包人话卡（每包四样）。RED 先行：判据接上之前这七条全部失败——缺节不红、占位不红、
// 只做一个方向也不红，正是「跳过拆包没人发现」的现场。
const P3_DECISION = `# Controlled decision log
## 级别与路线
- 推荐级别：复杂

## 方案调研与确认

- **题面**：受控拆包题面：受控需求一与受控需求二是否都有机器判据。
- **研究原件**：quality/evidence/research/controlled-research.md
- **候选与取舍**：两个方向不同的做法与代价（受控）：只写声明；或产物落盘并由检查器读回。
- **草图展示**：quality/evidence/decision-log-refs/controlled-display.md
- **展示版本**：v1
- **当稿版本**：v1
- **用户原答**：quality/evidence/decision-log-refs/controlled-reply.md
- **结论**：认可当稿


#### 需求意图表（P-001 正本，逐字）

##### 需求 1：受控需求一

- **根本问题**：受控需求一今天没有机器判据，跳过它也没人发现。
- **什么才算真被解决**：判据是「跳过它时命令退非零并点名缺哪一件」。
- **理解错的样子**：用户以为写了声明就算做过；实际机器只读到声明、不读产物。
- **预期方案**：把产物落盘并由检查器读回。

##### 需求 2：受控需求二

- **根本问题**：受控需求二没有双向覆盖判据。
- **什么才算真被解决**：判据是「两个方向的差集都被重算并给出结论」。
- **理解错的样子**：用户以为把表填满就是覆盖；实际只算了一个方向。
- **预期方案**：两个方向各判一次，差集空或具名非空。
`;
const P3_INTENT = `# 逐条意图翻译（拆包第 0 条）

## 需求 1：受控需求一

- **根本问题**：受控需求一今天没有机器判据。
- **什么才算真被解决**：跳过它时命令退非零。
- **理解错的样子**：用户以为写了声明就算做过。
- **预期方案**：产物落盘并由检查器读回。

## 需求 2：受控需求二

- **根本问题**：受控需求二没有双向覆盖判据。
- **什么才算真被解决**：两个方向的差集都被重算。
- **理解错的样子**：用户以为填满表就是覆盖。
- **预期方案**：两个方向各判一次。
`;
const P3_COVERAGE = `# 第 8 条 覆盖（双向差集）

## 源清单（分母）

需求 1、需求 2。

## 覆盖表

| 包 | 覆盖的需求 |
| --- | --- |
| 包 1 | 需求 1、需求 2 |

## 方向一：源 − 覆盖

**差集 = ∅**

## 方向二：覆盖 − 源

**差集 = ∅**
`;
const P3_CARDS = `# 二、逐包人话卡

## 包 1：受控包

### ① 根本问题

受控包解决一个能判真假的问题。

### ② 为什么这么解决

不这么解就没有机器判据。

### ③ 包含哪些需求

需求 1、需求 2。

### ④ 为什么能放一个包

两条需求共用同一条判据。
`;
function p3BreakdownFixture({ intent = P3_INTENT, coverage = P3_COVERAGE, cards = P3_CARDS, decision = P3_DECISION } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p3-breakdown-')));
  const task = join(root, 'Projects/controlled/tasks/breakdown-case');
  const repo = join(root, 'repo'), materials = join(repo, 'specs/breakdown-case');
  const put = (base, path, value) => { const file = join(base, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); };
  put(repo, 'skills/task-breakdown/SKILL.md', readFileSync(resolve('skills/task-breakdown/SKILL.md'), 'utf8'));
  put(repo, 'workflows/make-decision/steps.json', {
    schema_version: '2.0.0', stage_slug: 'make-decision', steps: [{
      step_id: 1, step_slug: 'controlled-step', method_anchor: 'breakdown-method', requires_user_reply: false,
      observable_result: '受控第 1 步。 判定消费：SKILL.md#方法 第1步；原件：quality/reviews/controlled.json。',
      completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
    }, {
      step_id: 2, step_slug: 'outline-hypothesis-talk', method_anchor: 'breakdown-method', requires_user_reply: true,
      observable_result: '受控大纲。 判定消费：SKILL.md#方法 第2步；原件：decision大纲与真实Talk回复。',
      completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
    }, {
      step_id: 3, step_slug: 'research-and-diverge', method_anchor: 'breakdown-method', requires_user_reply: true,
      observable_result: '受控调研出口。 判定消费：SKILL.md#方法 第3步；原件：decision调研节。',
      completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
    }, {
      step_id: 4, step_slug: 'outline-revision-check', method_anchor: 'breakdown-method', requires_user_reply: true,
      observable_result: '受控拆包入口。 判定消费：SKILL.md#方法 第4步；原件：decision大纲与真实Talk回复。 拆包产物落 quality/evidence/breakdown/，三节：意图翻译、覆盖、每包人话卡；缺任一节即该步未判定。',
      completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
      skill: 'skills/task-breakdown/SKILL.md#breakdown-method',
    }, {
      step_id: 5, step_slug: 'controlled-after', method_anchor: 'breakdown-method', requires_user_reply: false,
      observable_result: '受控第 5 步。 判定消费：SKILL.md#方法 第5步；原件：decision级别节。',
      completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
    }],
  });
  const tool = fixtureChecker(repo);
  put(task, 'task.json', { schema_version: '1.0.0', project_name: 'controlled', task_id: 'breakdown-case', created_at: '2026-01-01T00:00:00.000Z',
    baseline_commit: 'HEAD', target_repo_root: repo, activation_cohort: 'post', workspace_mode: 'existing', workspace_root: repo });
  put(task, 'facts.jsonl', '');
  if (intent !== null) put(task, 'quality/evidence/breakdown/2026-12-05-001-intent-translation.md', intent);
  if (coverage !== null) put(task, 'quality/evidence/breakdown/2026-12-05-003-breakdown.md', coverage);
  if (cards !== null) put(task, 'quality/evidence/breakdown/2026-12-05-004-rebreakdown.md', cards);
  put(task, 'quality/evidence/research/controlled-research.md', '# 受控研究\n\n## 候选与取舍\n\n两个方向不同的做法与代价。\n');
  put(task, 'quality/evidence/decision-log-refs/controlled-display.md', '# 受控草图展示（v1）\n\n把产物落盘并由检查器读回。\n');
  put(task, 'quality/evidence/decision-log-refs/controlled-reply.md', '# 受控用户原答（v1）\n\n认可当稿：按落盘方案做。\n');
  put(materials, 'decision-log.md', decision);
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=Controlled fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'Controlled P3 breakdown materials']]) {
    const git = spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
    if (git.status !== 0) throw Error(`fixture git setup failed: ${git.stderr}`);
  }
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  const invoke = args => {
    const result = spawnSync(process.execPath, [tool, `--task-path=${task}`, `--material-root=${materials}`,
      `--repo-root=${repo}`, ...args, '--json'], { cwd: repo, encoding: 'utf8' });
    return { ...result, report: result.stdout ? JSON.parse(result.stdout) : null };
  };
  const captureReceipt = async () => {
    const { openTask } = await import('../../runtime/task/task-handle.mjs');
    const handle = openTask(task, { projectName: 'controlled', taskId: 'breakdown-case' });
    return handle.captureCommand({ cwd: repo, slug: 'p3-breakdown-skill-read', argv: [process.execPath, tool,
      '--read-step-skill=skills/task-breakdown/SKILL.md#breakdown-method', '--stage=make-decision', '--step=4',
      `--task-path=${task}`, `--material-root=${materials}`, `--commit=${head}`] });
  };
  return { root, task, repo, materials, put, invoke, head, captureReceipt, tool };
}
const p3BreakdownStep = report => report.stages.find(row => row.stage === 'make-decision')?.steps.find(row => row.step_id === 4);

describe('ORACLE-BREAKDOWN-GATE 第 4 步读拆包产物：缺目录或缺节即退非零并点名', () => {
  it('reads the shared research method only on its mounted step, without leaking the next section', () => {
    const f = p3BreakdownFixture();
    try {
      const path = 'workflows/make-decision/steps.json';
      const root = JSON.parse(readFileSync(join(f.repo,path),'utf8'));
      const method = 'skills/solution-research/SKILL.md';
      const section = method+'#solution-research-gate';
      root.common_steps = [{common_id:'solution-research-gate', section, required:true, excludes:[],
        attach_to:{complex:'research-and-diverge'},
        evidence:{kind:'decision_log_section',uri_or_path:'decision-log.md#方案调研与确认'}}];
      f.put(f.repo,path,root);
      f.put(f.repo,'workflows/make-decision/SKILL.md','## 拆包 {#breakdown-method}\n当前步的主方法。\n');
      const candidate = resolve('skills/changed', 'solution-research/SKILL.md');
      f.put(f.repo,method,readFileSync(existsSync(candidate) ? candidate : resolve(method),'utf8'));
      const read = id => spawnSync(process.execPath,[f.tool,'--stage=make-decision','--step='+id,
        '--read-step-skill='+section,'--task-path='+f.task,'--material-root='+f.materials,'--commit='+f.head],
        {cwd:f.repo,encoding:'utf8'});
      expect(read(2).status).not.toBe(0);
      const result = read(3);
      expect(result.status,result.stderr).toBe(0);
      const payload = JSON.parse(result.stdout);
      expect(payload.section.anchor).toBe('solution-research-gate');
      expect(payload.body).toContain('方案调研出口');
      expect(payload.body).not.toContain('id="solution-research-limits"');
      const {card} = f.invoke(['--stage=make-decision','--step=3','--card','--commit='+f.head]).report;
      expect(card.skill.file).toBe('workflows/make-decision/SKILL.md');
      expect(card.skill_refs).toContainEqual({file:method,anchor:'solution-research-gate'});
    } finally { rmSync(f.root,{recursive:true,force:true}); }
  });

  it('exposes the first read without a dispatch card, then authenticates the two ordered method receipts', async () => {
    const f = p3BreakdownFixture();
    try {
      const source = 'workflows/make-decision/steps.json';
      const manifest = JSON.parse(readFileSync(join(f.repo, source), 'utf8'));
      const step = manifest.steps.find(row => row.step_id === 4);
      const primary = { file: 'workflows/make-decision/flows/complex/SKILL.md', anchor: 'step-outline-revision-check' };
      const breakdown = { file: 'skills/task-breakdown/SKILL.md', anchor: 'breakdown-method' };
      step.method_refs = [step.skill];
      step.skill = primary;
      f.put(f.repo, source, manifest);
      f.put(f.repo, primary.file, '## 方向\n### 4. <a id="step-outline-revision-check"></a>主方法\n交付本步。\n### 5. 下一步\n');
      const args = ['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`];
      const card = ref => f.invoke([...args, ...(ref ? [`--current-read-receipt=${ref}`] : [])]).report;
      const first = card();
      expect(first.card).toBeNull();
      expect(first.reading_skill).toEqual(breakdown);
      const { openTask } = await import('../../runtime/task/task-handle.mjs');
      const handle = openTask(f.task, { projectName: 'controlled', taskId: 'breakdown-case' });
      const readMain = ref => handle.captureCommand({ cwd: f.repo, slug: 'read-main', argv: [process.execPath, f.tool,
        `--read-step-skill=${primary.file}#${primary.anchor}`, '--stage=make-decision', '--step=4',
        `--task-path=${f.task}`, `--material-root=${f.materials}`, `--commit=${f.head}`,
        ...(ref ? [`--current-read-receipt=${ref}`] : [])] });
      expect((await readMain()).exit_code).not.toBe(0);
      const before = await f.captureReceipt();
      expect(before.exit_code).toBe(0);
      const opened = card(before.receipt_ref);
      expect(opened.reading_skill).toEqual(primary);
      expect(opened.card.skill_refs).toEqual([primary, breakdown]);
      expect(opened.card.paths).toContain(`${breakdown.file}#${breakdown.anchor}`);
      const after = await readMain(before.receipt_ref);
      expect(after.exit_code).toBe(0);
      expect(JSON.parse(readFileSync(after.output_ref, 'utf8')).body).not.toContain('下一步');
      expect(card(after.receipt_ref).skill_binding.ok).toBe(true);
      expect((await readMain(after.receipt_ref)).exit_code).not.toBe(0);
      const record = JSON.parse(readFileSync(after.receipt_ref, 'utf8'));
      record.argv[record.argv.length - 1] = `--current-read-receipt=${after.receipt_ref}`;
      writeFileSync(after.receipt_ref, JSON.stringify(record));
      expect(card(after.receipt_ref).skill_binding.ok).toBe(false);
      f.put(f.materials, 'decision-log.md', P3_DECISION.replace('结论**：认可当稿', '结论**：待答'));
      expect(card().reading_skill).toBeNull();
      expect((await f.captureReceipt()).exit_code).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });

  it('names the whole directory and the three required sections when quality/evidence/breakdown/ is absent', async () => {
    const f = p3BreakdownFixture({ intent: null, coverage: null, cards: null });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(step.gap).toContain('目录');
      expect(step.gap).toContain('意图翻译');
      expect(step.gap).toContain('每包人话卡');
      expect(result.report.step_gate.exit_code).toBe(1);
      expect(result.status).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names the missing 覆盖 section when the other two are formed', async () => {
    const f = p3BreakdownFixture({ coverage: null });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(step.gap).toContain('覆盖');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  // 2026-12-06: the whole-stage run (no --step/--card) is the reading closeout
  // consumes through --stage-gate-ref. Before this case, a skipped breakdown was
  // named only on the step's own card, so the stage gate exited 0 and closeout
  // passed while the breakdown was never done.
  it('names the missing breakdown on the whole-stage run too, so a skipped breakdown reaches step_gate', async () => {
    const f = p3BreakdownFixture({ intent: null, coverage: null, cards: null });
    try {
      const result = f.invoke(['--stage=make-decision', `--commit=${f.head}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(result.report.step_gate.exit_code).toBe(1);
      expect(result.status).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names the missing breakdown section from the next step card, so skipping step 4 cannot pass', async () => {
    const f = p3BreakdownFixture({ coverage: null });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=5', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(step.gap).toContain('覆盖');
      expect(result.report.step_gate.exit_code).toBe(1);
      expect(result.status).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('exits 0 and prints the three source file names when all three sections are formed', async () => {
    const f = p3BreakdownFixture();
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(result.report.errors.filter(error => /拆包产物|意图翻译|覆盖|人话卡/.test(error)), JSON.stringify(result.report.errors)).toEqual([]);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(step.gap).not.toContain('拆包产物');
      expect(result.report.breakdown).toMatchObject({ ok: true });
      expect(result.report.breakdown.sections.map(item => item.files)).toEqual([
        ['2026-12-05-001-intent-translation.md'],
        ['2026-12-05-003-breakdown.md'],
        ['2026-12-05-004-rebreakdown.md'],
      ]);
      expect(result.report.breakdown.readout).toContain('2026-12-05-001-intent-translation.md');
      expect(result.status, JSON.stringify({ gate: result.report.step_gate, convergence: result.report.convergence, errors: result.report.errors, skill: result.report.skill_binding })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

// F3（外源审查 2026-12-06，kimi/flash + codex/flash 均 completed）：目录检查用
// statSync，会跟随符号链接；后续 readdir/read 也跟随。于是指向任务根之外的
// breakdown 目录能提供三节并让整阶段门禁放行。三条反向用例钉住：目录本身是
// 外链要红、目录下某个 .md 是外链要红、无链接的正常目录仍绿（防误伤）。
describe('ORACLE-BREAKDOWN-ESCAPE 拆包目录/文件指向任务根之外的符号链接即红', () => {
  const outsideFiles = (root) => {
    const out = join(root, 'outside-breakdown');
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, '2026-12-05-001-intent-translation.md'), P3_INTENT);
    writeFileSync(join(out, '2026-12-05-003-breakdown.md'), P3_COVERAGE);
    writeFileSync(join(out, '2026-12-05-004-rebreakdown.md'), P3_CARDS);
    return out;
  };
  it('rejects a breakdown/ that is a symlink to a directory outside the task root and names 不在任务根内', async () => {
    const f = p3BreakdownFixture({ intent: null, coverage: null, cards: null });
    try {
      const outside = outsideFiles(f.root);
      mkdirSync(join(f.task, 'quality/evidence'), { recursive: true });
      symlinkSync(outside, join(f.task, 'quality/evidence/breakdown'), 'dir');
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(step.gap).toContain('不在任务根内');
      expect(result.report.breakdown).toMatchObject({ ok: false });
      expect(result.report.step_gate.exit_code).toBe(1);
      expect(result.status).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('rejects one .md inside breakdown/ that is a symlink to a file outside the task root', async () => {
    const f = p3BreakdownFixture({ intent: null, coverage: null, cards: null });
    try {
      const breakdown = join(f.task, 'quality/evidence/breakdown');
      mkdirSync(breakdown, { recursive: true });
      const outsideFile = join(f.root, 'outside-intent.md');
      writeFileSync(outsideFile, P3_INTENT);
      symlinkSync(outsideFile, join(breakdown, '2026-12-05-001-intent-translation.md'));
      writeFileSync(join(breakdown, '2026-12-05-003-breakdown.md'), P3_COVERAGE);
      writeFileSync(join(breakdown, '2026-12-05-004-rebreakdown.md'), P3_CARDS);
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('拆包产物缺');
      expect(step.gap).toContain('2026-12-05-001-intent-translation.md');
      expect(step.gap).toContain('不在任务根内');
      expect(result.report.breakdown).toMatchObject({ ok: false });
      expect(result.report.step_gate.exit_code).toBe(1);
      expect(result.status).not.toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('still passes a real breakdown/ directory with no links, so the guard does not turn the normal path red', async () => {
    const f = p3BreakdownFixture();
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(result.report.errors.filter(error => /拆包产物|任务根|符号链接/.test(error)), JSON.stringify(result.report.errors)).toEqual([]);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(result.report.breakdown).toMatchObject({ ok: true });
      expect(result.status, JSON.stringify({ gate: result.report.step_gate, errors: result.report.errors })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});

describe('ORACLE-BREAKDOWN-CONTENT 三节在但内容占位、单向覆盖、人话卡缺样也红', () => {
  it('names the requirement and its 理解错的样子 when that item is only 待定', async () => {
    const f = p3BreakdownFixture({ decision: P3_DECISION.replace('用户以为写了声明就算做过；实际机器只读到声明、不读产物。', '待定') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('需求 1');
      expect(step.gap).toContain('理解错的样子');
      expect(step.gap).toContain('待定');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names 覆盖缺方向二 when the coverage keeps only one direction', async () => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('## 方向二：覆盖 − 源\n\n**差集 = ∅**\n', '') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('覆盖缺方向二');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names 覆盖方向一缺结论 when the conclusion is only 待定', async () => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('**差集 = ∅**\n\n## 方向二', '**差集 = 待定**\n\n## 方向二') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('覆盖方向一缺结论');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  // F3（外源审查 2026-12-05-031，codex/flash）：`差集 = 非空` 曾单独通过，
  // 因此一个没有列出任何未覆盖项的结论也能把第 4 步判成已完成。空差集仍接受；
  // 非空差集必须逐项具名，占位词单独出现不算结论。
  it.each(['非空', '具名', '未覆盖'])('rejects 覆盖方向一 when the difference line is only the word %s', async word => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('**差集 = ∅**\n\n## 方向二', `**差集 = ${word}**\n\n## 方向二`) });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('覆盖方向一缺结论');
      expect(step.gap).toContain('没有列出');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('accepts a named non-empty difference stated on the conclusion line', async () => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('**差集 = ∅**\n\n## 方向二', '**差集 = 非空：需求 2 在覆盖表里没有对应包**\n\n## 方向二') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(step.gap).not.toContain('覆盖方向一缺结论');
      expect(result.status, JSON.stringify({ gate: result.report.step_gate })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('accepts a named non-empty difference listed under the conclusion line', async () => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('**差集 = ∅**\n\n## 方向二', '**差集 = 非空**\n\n- 需求 2：覆盖表里没有对应包\n\n## 方向二') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(step.gap).not.toContain('覆盖方向一缺结论');
      expect(result.status, JSON.stringify({ gate: result.report.step_gate })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it.each(['空集', '为空', '无差异'])('still accepts an empty difference written as %s', async word => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('**差集 = ∅**\n\n## 方向二', `**差集 = ${word}**\n\n## 方向二`) });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(step.gap).not.toContain('覆盖方向一缺结论');
      expect(result.status, JSON.stringify({ gate: result.report.step_gate })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names the hollow intent section when a requirement keeps only its heading', async () => {
    const hollow = P3_INTENT.replace(
      ['- **根本问题**：受控需求一今天没有机器判据。', '- **什么才算真被解决**：跳过它时命令退非零。', '- **理解错的样子**：用户以为写了声明就算做过。', '- **预期方案**：产物落盘并由检查器读回。'].join('\n'),
      '');
    const f = p3BreakdownFixture({ intent: hollow });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('需求 1');
      expect(step.gap).toContain('拆包产物缺：意图翻译');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('recognizes the Chinese-numbered 覆盖双向差集 heading form', async () => {
    const f = p3BreakdownFixture({ coverage: P3_COVERAGE.replace('# 第 8 条 覆盖（双向差集）', '# 五、覆盖双向差集') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).not.toBe('未判定');
      expect(step.gap).not.toContain('拆包产物');
      expect(result.report.breakdown).toMatchObject({ ok: true });
      expect(result.status, JSON.stringify({ gate: result.report.step_gate })).toBe(0);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names 包 1 缺第四样 when a package card loses its fourth item', async () => {
    const f = p3BreakdownFixture({ cards: P3_CARDS.replace('### ④ 为什么能放一个包\n\n两条需求共用同一条判据。\n', '') });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('包 1');
      expect(step.gap).toContain('第四样');
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
  it('names the empty coverage conclusion when both direction headings keep only titles', async () => {
    const f = p3BreakdownFixture({ coverage: '# 第 8 条 覆盖（双向差集）\n\n## 方向一：源 − 覆盖\n\n## 方向二：覆盖 − 源\n' });
    try {
      const read = await f.captureReceipt();
      const result = f.invoke(['--stage=make-decision', '--step=4', '--card', `--commit=${f.head}`, `--current-read-receipt=${read.receipt_ref}`]);
      const step = p3BreakdownStep(result.report);
      expect(step.judgment, JSON.stringify(step)).toBe('未判定');
      expect(step.gap).toContain('覆盖');
      expect(step.gap).toMatch(/缺结论|没有结论/);
      expect(result.report.step_gate.exit_code).toBe(1);
    } finally { rmSync(f.root, { recursive: true, force: true }); }
  });
});
