// ORACLE-DISP-ROUTE — P3/T002. The three make-decision routes read the same
// public current_close inside their existing closeout readback steps.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test, expect } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');
const read = path => readFileSync(join(ROOT, path), 'utf8');

function stepBlock(doc, slug) {
  const lines = doc.split('\n');
  const start = lines.findIndex(line => /^### \d+\. /.test(line) && line.includes('id="step-' + slug + '"'));
  if (start < 0) return '';
  let end = start + 1;
  while (end < lines.length && !/^### \d+\. /.test(lines[end]) && !/^## /.test(lines[end])) end += 1;
  return lines.slice(start, end).join('\n');
}

const routes = {
  planning: { file: 'workflows/make-decision/flows/planning/SKILL.md', steps: 11, targets: [10, 11], planning: true, legacy: ['交真实成本、经验或无发现依据及唯一可读交接路径', '不产规格与 Phase，不实施、不物理交付', '后继按用户授权启动'] },
  normal: { file: 'workflows/make-decision/flows/normal/SKILL.md', steps: 9, targets: [9], planning: false, legacy: ['交 build-code 的材料含最终规格', '不实施、不测试、不提交', '不自动启动后继'] },
  small: { file: 'workflows/make-decision/flows/small/SKILL.md', steps: 7, targets: [6, 7], planning: false, legacy: ['一致性核对', '实际验收结论', '物理交付', '最终归档与清理前'] },
};

const commonMarkers = [
  ['current_close', /current_close/],
  ['explicit make-decision stage', /--stage=make-decision/],
  ['route_state', /route_state/],
  ['domains.stage_quality', /domains\.stage_quality/],
  ['route state', /三态/],
  ['item results', /项表逐项结果/],
  ['quality summary', /质量摘要/],
  ['STATUS_STAGE_CONFLICT', /STATUS_STAGE_CONFLICT/],
  ['necessary condition', /必要条件/],
  ['stage_source display only', /stage_source/],
  ['no self-proof', /不单独自证/],
  ['action actor', /执行主体/],
  ['action object', /对象/],
  ['action source', /来源/],
  ['action recovery', /恢复条件/],
  ['waiting/unknown not executable', /等待\/未知不显示为可执行/],
  ['missing action fields', /缺字段[^。]*unknown/],
  ['gap source_refs', /source_refs/],
  ['gap impact', /影响/],
  ['gap owner', /owner/],
  ['red delivery signal', /红交付/],
  ['review/test split', /审查与测试分列/],
  ['legacy top-level quality', /旧顶层/],
  ['history/compat marker', /历史\/兼容/],
  ['CLI for no-page route', /CLI/],
  ['stage-handoff for no-page route', /stage-handoff/],
  ['no new steps/roles/gates', /不新增步骤/],
  ['original publisher', /原发布者/],
  ['original publish command', /原发布命令/],
];

function issuesFor(level, doc = read(routes[level].file)) {
  const route = routes[level];
  const issues = [];
  const headings = doc.split('\n').filter(line => /^### \d+\. /.test(line));
  if (headings.length !== route.steps) issues.push(`step count ${headings.length} differs from ${route.steps}`);
  const manifest = JSON.parse(read(route.file.replace(/SKILL\.md$/, 'steps.json')));
  const slugs = headings.map(line => /id="step-([a-z0-9-]+)"/.exec(line)?.[1]);
  if (JSON.stringify(slugs) !== JSON.stringify(manifest.steps.map(row => row.step_slug))) issues.push('step slugs differ from steps.json');
  const firstId = route.targets[0];
  const firstRow = manifest.steps.find(item => item.step_id === firstId);
  const full = firstRow ? stepBlock(doc, firstRow.step_slug) : '';
  if (!full) issues.push(`missing step ${firstId}`);
  else {
    for (const [name, pattern] of commonMarkers) if (!pattern.test(full)) issues.push(`step ${firstId} missing ${name}`);
    for (const field of ['items[].id/title/result/coverage/source_refs/gaps/action', 'actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps', 'gaps[].code/message/owner/recovery_condition/source_refs', 'domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps']) if (!full.includes(field)) issues.push(`step ${firstId} missing structured field list ${field}`);
    for (const phrase of ['动作执行主体/对象/来源/恢复条件逐项显示', '缺口逐项显示 source_refs/影响/owner/恢复条件', '审查与测试分列各带 result/owner/gaps/source_refs']) if (!full.includes(phrase)) issues.push(`step ${firstId} missing structured readback rule: ${phrase}`);
    if (route.planning && !/not_applicable/.test(full)) issues.push(`step ${firstId} missing planning not_applicable`);
    if (route.planning && !/规划项表/.test(full)) issues.push(`step ${firstId} missing planning item-table reference`);
  }
  const stepMarkers = [
    ['current_close', /current_close/], ['explicit make-decision stage', /--stage=make-decision/], ['route_state', /route_state/],
    ['domains.stage_quality', /domains\.stage_quality/], ['STATUS_STAGE_CONFLICT', /STATUS_STAGE_CONFLICT/],
    ['review/test split', /审查[\/与]测试分列/], ['no new steps', /不新增步骤/],
    ['owner/recovery/next-step handoff', /缺件[^。]*下一步/],
  ];
  for (const id of route.targets) {
    const row = manifest.steps.find(item => item.step_id === id);
    const body = row ? stepBlock(doc, row.step_slug) : '';
    if (!body) { issues.push(`missing step ${id}`); continue; }
    for (const [name, pattern] of stepMarkers) if (!pattern.test(body)) issues.push(`step ${id} missing ${name}`);
    if (route.planning) {
      if (!/not_applicable/.test(body)) issues.push(`step ${id} missing planning not_applicable`);
      if (!/规划项表/.test(body)) issues.push(`step ${id} missing planning item-table reference`);
    }
  }
  for (const phrase of route.legacy) if (!doc.includes(phrase)) issues.push(`legacy wording lost: ${phrase}`);
  if (/第二套三态|各写一套|第二份路由表/.test(doc)) issues.push('a second route state judgement or second route table was introduced');
  return issues;
}

for (const level of Object.keys(routes)) {
  test(`ORACLE-DISP-ROUTE ${level}: existing closeout steps read the same public current_close without adding steps, roles, gates or pages`, () => {
    expect(issuesFor(level)).toEqual([]);
  });
}

test('ORACLE-DISP-ROUTE planning: step 10/11 both read current_close and mark planning review/test not_applicable with the P1 planning table', () => {
  const doc = read(routes.planning.file);
  const ten = stepBlock(doc, 'reflect-and-handoff');
  const eleven = stepBlock(doc, 'closeout');
  for (const body of [ten, eleven]) {
    expect(body).toContain('current_close');
    expect(body).toContain('--stage=make-decision');
    expect(body).toContain('规划项表');
    expect(body).toContain('not_applicable');
    expect(body).toContain('P1');
  }
  expect(ten).toMatch(/L-02\/L-03\/C-01\/C-02|L-02[^\n]*L-03[^\n]*C-01[^\n]*C-02/);
});

test('ORACLE-DISP-ROUTE normal/small: no-page routes keep CLI + stage-handoff and never build a page', () => {
  for (const level of ['normal', 'small']) {
    const doc = read(routes[level].file);
    for (const id of routes[level].targets) {
      const row = JSON.parse(read(routes[level].file.replace(/SKILL\.md$/, 'steps.json'))).steps.find(item => item.step_id === id);
      const body = stepBlock(doc, row.step_slug);
      expect(body).toMatch(/无页[^\n]*CLI[^\n]*stage-handoff/);
      expect(body).toMatch(/不新增[^\n]*页面/);
    }
    expect(doc).not.toMatch(/新页面[^\n]*发布者/);
  }
});

test('ORACLE-DISP-ROUTE negative: removing the current_close readback or the explicit stage makes the same assertions red', () => {
  for (const level of Object.keys(routes)) {
    const doc = read(routes[level].file);
    expect(issuesFor(level, doc.replaceAll('current_close', 'removed_marker')).length).toBeGreaterThan(0);
    expect(issuesFor(level, doc.replaceAll('--stage=make-decision', '--stage=removed')).length).toBeGreaterThan(0);
    expect(issuesFor(level, doc.replaceAll('审查与测试分列', '合并通过')).length).toBeGreaterThan(0);
  }
});

test('ORACLE-DISP-ROUTE negative: a route that splits the same state into its own second judgement or adds a new step fails', () => {
  const doc = read(routes.planning.file);
  const extra = doc.replace('### 1. ', '### 0. `extra-gate` — 新门\n\n不读 current_close。\n\n### 1. ');
  expect(issuesFor('planning', extra).length).toBeGreaterThan(0);
  const second = doc.replace('三态', '本路线自有第二套三态');
  expect(issuesFor('planning', second).length).toBeGreaterThan(0);
});
