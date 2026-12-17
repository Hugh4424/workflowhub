// ORACLE-REQ-003 — P5/T003. Phase card: specs/clean-architecture-new-feature-default-20261210/phases/P5-requirements-discovery.md
// Judge role id: p5-coverage-judge, plus p5-page-reader for the one-page read-back.
// Contract only: it proves clause 1 asks the coverage question, the 17 report rows are judged
// one by one (not by count), missing rows stop, and an independent reader
// can repeat the one-page view. The fixture judge and reader below are test-only restatements.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, test, expect } from 'vitest';

const read = path => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');
const breakdown = read('skills/task-breakdown/SKILL.md');
const steps = JSON.parse(read('workflows/make-decision/steps.json'));
const methodRef = steps.common_steps.find(item => item.common_id === 'requirements-discovery-gate').section;
const gateSource = read(methodRef.split('#')[0]);

const clause = (text, title) => {
  const lines = text.split('\n');
  const start = lines.findIndex(line => line.trim() === `### ${title}`);
  if (start < 0) return '';
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^#{2,3} /.test(lines[index])) { end = index; break; }
  }
  return lines.slice(start, end).join('\n');
};
const clause1 = clause(breakdown, '第 1 条 问题陈述');

const gateSection = (() => {
  const lines = gateSource.split('\n');
  const start = lines.findIndex(line => line.includes('<a id="requirements-discovery-gate"></a>'));
  if (start < 0) return '';
  const level = /^(#{1,6})\s/.exec(lines[start])?.[1].length ?? 3;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const heading = /^(#{1,6})\s/.exec(lines[index]);
    if (heading && heading[1].length <= level) { end = index; break; }
    if (/^\d+\. <a id="[^"]+"><\/a>/.test(lines[index])) { end = index; break; }
  }
  return lines.slice(start, end).join('\n');
})();

const L28 = 'L28 这种架构是不是更好维护开发';
const TOPICS = Array.from({ length: 16 }, (_, index) => `主题 ${index + 1}`);

// Rows are identified by topic, never by array length: a swapped row is a missing row.
const reportRows = ({ dropTopic = null, patch = null } = {}) => {
  const rows = [];
  for (const topic of TOPICS) {
    rows.push({ topic, sink: 'P5 需求发现', ref: `report.md:${Number(topic.split(' ')[1]) + 8}`, evidence: 'quality/evidence/requirements/report.md' });
  }
  rows.push({ topic: L28, sink: 'P1 收益对照', ref: 'user-words.md:28', evidence: 'quality/evidence/requirements/report.md:25' });
  const filtered = dropTopic ? rows.filter(row => !row.topic.startsWith(dropTopic)) : rows;
  if (patch) patch(filtered);
  return filtered;
};

const rootCause = () => [{ item: '上一轮分母只接 1/20 条', ref: 'root-cause.md:4', owner: 'lead', date: '2026-12-10' }];

// Test-only restatement: the 17 rows are judged by identity; S8 a row without basis.
// Read-back volume is observational only. A missing row is a named stop that points at the missing topic.
const judgeReport = ({ rows, rootCause: ledger = rootCause(), sample = [] }) => {
  if (!rows.some(row => row.topic.includes('L28'))) return 'MISSING-ROW:L28';
  const present = new Set(rows.map(row => row.topic));
  for (const topic of TOPICS) if (!present.has(topic)) return `MISSING-ROW:${topic}`;
  for (const row of rows) {
    if (!row.sink || !row.ref) return 'S8';
    if (!row.evidence || !row.evidence.includes('/')) return 'S8';
    if (/后续再说/.test(row.sink) || /后续再说/.test(row.ref)) return 'S8';
  }
  if (ledger.some(item => !item.ref || !item.owner || !/\d{4}-\d{2}-\d{2}/.test(item.date ?? ''))) return 'S8';
  if (sample.some(item => !item.matches)) return 'SAMPLE-MISMATCH';
  return null;
};

const pageOf = ({ exclusions = [], next = '下一步：交 build-plan 写 Phase 卡与索引。' }) => [
  '- 原始需求：make-decision 第 1 步出口缺需求发现。',
  '- 意图：拆包前先找全来源再翻译。',
  '- 覆盖：交接包 8 类、报告 17 行。',
  exclusions.length ? `- 未覆盖/排除：${exclusions.map(item => `${item}（ref decision-log.md#p4）`).join('；')}` : '- 未覆盖/排除：无遗漏、无排除。',
  `- ${next}`,
].join('\n');

// Test-only reader: an unreadable page (or one with no usable next step) returns null,
// and the method then says 重写. The next step is read out, not fabricated.
const readPage = (text) => {
  const five = ['原始需求', '意图', '覆盖', '未覆盖/排除', '下一步'].every(name => text.includes(name));
  if (!five) return null;
  const next = /下一步：(.+)/.exec(text);
  if (!next || !next[1].trim()) return null;
  if (text.includes('无遗漏、无排除')) return { complete: true, items: [], next: next[1].trim() };
  const items = [...text.matchAll(/^- 未覆盖\/排除：(.+)$/gm)].flatMap(match => match[1].split('；'));
  if (!items.length) return null;
  return { complete: false, items, next: next[1].trim() };
};

describe('ORACLE-REQ-003 clause 1 asks the coverage question before it can pass', () => {
  test('clause 1 exists and carries the coverage line as a must-answer', () => {
    expect(clause1, 'clause 1 问题陈述').not.toBe('');
    expect(clause1).toContain('覆盖行（必答）');
    expect(clause1).toContain('是否覆盖交接包的全部原始意图、调研结论、决定、影响范围、报告 16 主题＋L28 与上一轮根因账逐项处置');
    expect(clause1).toMatch(/不覆盖即停/);
    expect(clause1).toMatch(/不进入第 2 条/);
  });

  test('clause 1 judges the 16 topics plus L28 line by line, not by row count', () => {
    expect(clause1).toContain('16 主题');
    expect(clause1).toContain('L28');
    expect(clause1).toContain('17 行');
    expect(clause1).toContain('抽 3 行');
    expect(clause1).toMatch(/不按行数判通过/);
    expect(clause1).toContain('第 9–24 行');
    expect(clause1).toContain('第 25 行');
  });

  test('clause 1 stops an exclusion without ref, an empty evidence cell and a one-word disposition', () => {
    expect(clause1).toMatch(/决定 ref、作业 ID 或报告行号/);
    expect(clause1).toMatch(/可打开路径/);
    expect(clause1).toMatch(/「后续再说」/);
    expect(clause1).toContain('根因账');
    expect(clause1).toMatch(/证据 ref 或接手 owner＋日期/);
    expect(clause1).toContain('S8');
  });

  test('a missing report row stops and names the row, in the canonical gate too', () => {
    expect(clause1).toMatch(/缺任一行即停/);
    expect(gateSection).toMatch(/缺任一行即停/);
    expect(gateSection).toMatch(/缺哪一行/);
  });

  test('the one-page view rules and the judge roles stay in the canonical gate section', () => {
    expect(gateSection).toContain('一页展示');
    expect(gateSection).toContain('原始需求、意图、覆盖、未覆盖/排除、下一步');
    expect(gateSection).toContain('无遗漏、无排除');
    expect(gateSection).toContain('独立读者');
    expect(gateSection).toContain('未参与写卡与实现的独立判者');
    expect(gateSection).toContain('报告覆盖及一页复读');
  });
});

describe('ORACLE-REQ-003 the 17 rows are judged one by one', () => {
  test('a complete 16 topics plus L28 table passes', () => {
    expect(reportRows()).toHaveLength(17);
    expect(judgeReport({ rows: reportRows() })).toBeNull();
  });

  test('dropping the L28 row stops and names L28', () => {
    expect(judgeReport({ rows: reportRows({ dropTopic: 'L28' }) })).toBe('MISSING-ROW:L28');
  });

  test('dropping a middle topic stops and names that topic, even with the same row count', () => {
    const rows = reportRows({ dropTopic: '主题 5', patch: list => list.push({ topic: '主题 99', sink: 'P5', ref: 'report.md:99', evidence: 'quality/evidence/requirements/report.md' }) });
    expect(rows).toHaveLength(17);
    expect(judgeReport({ rows })).toBe('MISSING-ROW:主题 5');
  });

  test('a row whose exclusion says 后续再说 stops as S8', () => {
    expect(judgeReport({ rows: reportRows({ patch: rows => { rows[3].sink = '后续再说'; rows[3].ref = '后续再说'; } }) })).toBe('S8');
  });

  test('a row whose evidence cell is an empty path stops as S8', () => {
    expect(judgeReport({ rows: reportRows({ patch: rows => { rows[6].evidence = ''; } }) })).toBe('S8');
  });

  test('a root-cause item with a one-word disposition stops as S8', () => {
    expect(judgeReport({ rows: reportRows(), rootCause: [{ item: '上一轮分母', ref: '', owner: '', date: '' }] })).toBe('S8');
  });

  test('three sampled rows must match the original report', () => {
    const sample = [{ row: 1, matches: true }, { row: 9, matches: true }, { row: 17, matches: false }];
    expect(judgeReport({ rows: reportRows(), sample })).toBe('SAMPLE-MISMATCH');
  });
});

describe('ORACLE-REQ-003 read-back volume is observational while missing rows stop', () => {
  test('the canonical gate allows >200 lines, >20 files and >80KB without deleting sources', () => {
    expect(judgeReport({ rows: reportRows() })).toBeNull();
    expect(gateSection).toContain('超过 200 行、20 个文件或 80KB');
    expect(gateSection).toContain('不删来源');
  });

  test('a missing report row is a named stop, never a count that still adds up', () => {
    const rows = reportRows({ dropTopic: 'L28' });
    expect(rows).toHaveLength(16);
    expect(judgeReport({ rows })).toBe('MISSING-ROW:L28');
  });
});

describe('ORACLE-REQ-003 an independent reader repeats the one-page view', () => {
  test('full coverage states no omission, no exclusion, and the next step', () => {
    const answer = readPage(pageOf({}));
    expect(answer).not.toBeNull();
    expect(answer.complete).toBe(true);
    expect(answer.next).toBe('交 build-plan 写 Phase 卡与索引。');
  });

  test('a page with exclusions yields at least one item and the next step', () => {
    const answer = readPage(pageOf({ exclusions: ['需求 14 旧改 → T005', '需求 17 测试复用 → T011'] }));
    expect(answer).not.toBeNull();
    expect(answer.complete).toBe(false);
    expect(answer.items.length).toBeGreaterThanOrEqual(1);
    expect(answer.next).toBe('交 build-plan 写 Phase 卡与索引。');
  });

  test('a page that cannot name the five items is unreadable and must be rewritten', () => {
    const broken = pageOf({}).split('\n').filter(line => !line.startsWith('- 下一步')).join('\n');
    expect(readPage(broken)).toBeNull();
    expect(gateSection).toMatch(/说不出就重写/);
  });

  test('a page whose next step is empty is unusable', () => {
    expect(readPage(pageOf({ next: '下一步：   ' }))).toBeNull();
  });
});
