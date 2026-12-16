// ORACLE-DISP-HANDOFF — P3/T003. stage-handoff reads the same public
// current_close in its existing steps, writes a publish-time projection
// snapshot and stays a derived, non-quality-gate view.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test, expect } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');
const DOC_PATH = 'skills/stage-handoff/SKILL.md';
const read = () => readFileSync(join(ROOT, DOC_PATH), 'utf8');

function stepBody(doc, number) {
  const lines = doc.split('\n');
  const start = lines.findIndex(line => new RegExp('^### 步骤 ' + number + '：').test(line));
  if (start < 0) return '';
  let end = start + 1;
  while (end < lines.length && !/^### 步骤 \d+：/.test(lines[end]) && !/^## /.test(lines[end])) end += 1;
  return lines.slice(start, end).join('\n');
}

const markers = [
  ['current_close', /current_close/],
  ['route_state', /route_state/],
  ['domains.stage_quality', /domains\.stage_quality/],
  ['explicit stage', /--stage/],
  ['three states', /三态/],
  ['quality summary', /质量摘要/],
  ['item results', /项表逐项结果/],
  ['actor/object/source/recovery', /执行主体[^。]*对象[^。]*来源[^。]*恢复条件/],
  ['waiting/unknown not executable', /等待\/未知不显示为可执行/],
  ['missing action fields', /缺字段[^。]*unknown/],
  ['gap source_refs', /source_refs/],
  ['gap impact', /影响/],
  ['gap owner', /owner/],
  ['red delivery signal', /红交付/],
  ['review/test split', /审查与测试分列/],
  ['publish-time projection snapshot', /发布时投影快照/],
  ['snapshot task_id', /task_id/],
  ['snapshot stage', /stage/],
  ['snapshot route_state.state', /route_state\.state/],
  ['snapshot item id/result', /id\/result/],
  ['snapshot gap code/owner/source_refs', /code\/owner\/source_refs/],
  ['snapshot route_state.source_refs', /route_state\.source_refs/],
  ['snapshot status ref/sha', /ref\/sha/],
  ['HANDOFF_SNAPSHOT_MISSING', /HANDOFF_SNAPSHOT_MISSING/],
  ['publisher owner', /publisher/],
  ['post-publication progress', /发布后进展/],
  ['not inconsistent', /不判不一致/],
  ['STATUS_STAGE_CONFLICT', /STATUS_STAGE_CONFLICT/],
  ['stage_source', /stage_source/],
  ['no self-proof', /不单独自证/],
  ['incomplete', /incomplete/],
  ['unavailable', /unavailable/],
  ['legacy top-level quality', /旧顶层/],
  ['history/compat block', /历史\/兼容/],
  ['no new facts fields', /不新增 facts 字段/],
  ['T010 boundary', /T010/],
  ['non-quality gate', /非质量门/],
  ['single status output for body and snapshot', /一份公开 status 输出/],
];

function issuesFor(doc = read()) {
  const issues = [];
  const stepHeadings = doc.split('\n').filter(line => /^### 步骤 \d+：/.test(line));
  if (stepHeadings.length !== 7) issues.push(`step count ${stepHeadings.length} differs from 7`);
  const full = stepBody(doc, 2);
  if (!full) issues.push('missing step 2');
  else {
    for (const [name, pattern] of markers) if (!pattern.test(full)) issues.push(`step 2 missing ${name}`);
    for (const field of ['items[].id/title/result/coverage/source_refs/gaps/action', 'actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps', 'gaps[].code/message/owner/recovery_condition/source_refs', 'domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps']) if (!full.includes(field)) issues.push(`step 2 missing structured field list ${field}`);
    for (const phrase of ['动作执行主体/对象/来源/恢复条件逐项显示', '缺口逐项显示 source_refs/影响/owner/恢复条件', '审查与测试分列各带 result/owner/gaps/source_refs']) if (!full.includes(phrase)) issues.push(`step 2 missing structured readback rule: ${phrase}`);
  }
  const stepMarkers = [
    ['current_close', /current_close/], ['explicit stage', /--stage/], ['route_state', /route_state/],
    ['domains.stage_quality', /domains\.stage_quality/], ['STATUS_STAGE_CONFLICT', /STATUS_STAGE_CONFLICT/],
    ['HANDOFF_SNAPSHOT_MISSING', /HANDOFF_SNAPSHOT_MISSING/], ['publisher owner', /owner=交接发布者（publisher）/],
    ['steps 2 rule pointer', /步骤 2/],
  ];
  for (const number of [2, 3, 4, 7]) {
    const body = stepBody(doc, number);
    if (!body) { issues.push(`missing step ${number}`); continue; }
    for (const [name, pattern] of stepMarkers) if (!pattern.test(body)) issues.push(`step ${number} missing ${name}`);
  }
  return issues;
}

const stageValues = ['not-started', 'in-progress', 'succeeded', 'failed', 'blocked', 'unverified', 'abandoned'];
const blocks = ['任务身份', '背景与目标', '当前阶段与进度', '重要决策', '核心方案', '踩过的坑', '重要参考调研', '关键事实与数据状态', '成功与失败边界', '未决项与风险', '下一步动作', '待读文件清单', '可自行判断与必须问用户的边界'];

test('ORACLE-DISP-HANDOFF steps 2/3/4/7 read the same public current_close and carry the snapshot, gaps and review/test split', () => {
  expect(issuesFor()).toEqual([]);
});

test('ORACLE-DISP-HANDOFF keeps the seven stage values, 13 blocks, publish token, takeover sentences and non-quality-gate boundaries', () => {
  const doc = read();
  for (const value of stageValues) expect(doc).toContain(value);
  for (const block of blocks) expect(doc).toContain(block);
  expect(doc).toContain('assertStageHandoffPublish');
  expect(doc).toContain('appendRecord');
  expect(doc).toContain('发布令牌');
  expect(doc).toContain('做到哪');
  expect(doc).toContain('还差什么');
  expect(doc).toContain('下一步等谁');
  expect(doc).toContain('非质量门');
  expect(doc).toContain('不新增 facts 字段');
  expect(doc).not.toMatch(/### 步骤 8：/);
});

test('ORACLE-DISP-HANDOFF step 7 uses the publish-time snapshot as the baseline and labels later state changes as post-publication progress', () => {
  const body = stepBody(read(), 7);
  expect(body).toMatch(/发布时投影快照[^。]*为基准|以发布时快照为基准/);
  expect(body).toContain('当前同任务同阶段状态只作「发布后进展」对照');
  expect(body).toContain('变化标「发布后进展」、不判不一致');
  expect(body).toContain('快照缺失或读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件');
  expect(body).toContain('不覆盖旧交接');
  for (const phrase of ['做到哪', '还差什么', '下一步等谁']) expect(body).toContain(phrase);
});

test('ORACLE-DISP-HANDOFF negative: removing the current_close readback, the snapshot, the missing-snapshot gap or the stage conflict makes the same assertions red', () => {
  const doc = read();
  expect(issuesFor(doc.replaceAll('current_close', 'removed_marker')).length).toBeGreaterThan(0);
  expect(issuesFor(doc.replaceAll('发布时投影快照', '普通备注')).length).toBeGreaterThan(0);
  expect(issuesFor(doc.replaceAll('HANDOFF_SNAPSHOT_MISSING', 'REMOVED')).length).toBeGreaterThan(0);
  expect(issuesFor(doc.replaceAll('STATUS_STAGE_CONFLICT', 'REMOVED')).length).toBeGreaterThan(0);
  const extra = doc.replace('### 步骤 1：', '### 步骤 0：新门\n\n不读 current_close。\n\n### 步骤 1：');
  expect(issuesFor(extra).length).toBeGreaterThan(0);
});

test('ORACLE-DISP-HANDOFF negative: a second completion ledger or a new fields/schema promise fails the text contract', () => {
  const doc = read();
  expect(issuesFor(doc.replace('不新增 facts 字段', '新增 facts 字段 handoff_snapshot')).length).toBeGreaterThan(0);
  expect(issuesFor(doc.replace('非质量门', '质量门')).length).toBeGreaterThan(0);
});
