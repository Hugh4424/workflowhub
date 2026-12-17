// ORACLE-REQ-002 — P5/T002. Phase card: specs/clean-architecture-new-feature-default-20261210/phases/P5-requirements-discovery.md
// Judge role id: p5-breakdown-judge (independent of the implementer and of the card author).
// Contract only: it proves the double input, the S1–S8 stops and the four counterexamples are
// written and decidable. The fixture judge below is a test-only restatement used as evidence
// that each stop names its S id; it is not a production checker (the Phase card forbids one).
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

const clause0 = clause(breakdown, '第 0 条 逐条翻译与确认');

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

// The canonical stop names AND conditions live in workflows/make-decision/references/requirements.md#requirements-discovery-gate.
const STOPS = {
  S1: ['等数量替换', '两边键集合不同但条数相同'],
  S2: ['删一条适用来源', '来源集合差集非空'],
  S3: ['删同一来源内一条意图', '意图键集合差集非空'],
  S4: ['分母缺失、不可读', '`status` 不是 active'],
  S5: ['包与分母同源', '`producer_id` 相同'],
  S6: ['版本过期', '`intent_scheme_version` 与当前字节不一致'],
  S7: ['预算超限（已退役，只作观察）', '不再作为停点'],
  S8: ['无有效依据', '处置只有单词'],
};

const keysOf = (side) => {
  const sourceIds = Object.keys(side.sources ?? {}).sort();
  const intentKeys = [];
  for (const id of sourceIds) for (const intent of side.sources[id].intents ?? []) intentKeys.push(`${id}|${side.sources[id].anchor}|${intent}`);
  return { sourceIds, intentKeys: intentKeys.sort() };
};
const same = (left, right) => left.length === right.length && left.every((value, index) => value === right[index]);
const difference = (left, right) => left.filter(value => !right.includes(value));

// Test-only restatement of the documented stops (status, identity, then key sets; budget is observational).
// Returns the stop id, or a named gate precondition when the handoff is not active.
const judge = ({ handoff, denominator }) => {
  if (handoff.status !== 'active') return 'HANDOFF-DRAFT';
  if (!denominator || denominator.status !== 'active' || !denominator.sources) return 'S4';
  if (handoff.producer_id === denominator.producer_id
    || denominator.read_packet_conclusions !== 'no'
    || handoff.read_denominator !== 'no') return 'S5';
  const packetKeys = keysOf(handoff), denominatorKeys = keysOf(denominator);
  if (handoff.intent_scheme_version !== denominator.intent_scheme_version) return 'S6';
  for (const id of Object.keys(handoff.sources)) {
    const other = denominator.sources[id];
    if (other && other.sha256 && handoff.sources[id].sha256 && other.sha256 !== handoff.sources[id].sha256) return 'S6';
  }
  const sameCount = packetKeys.intentKeys.length === denominatorKeys.intentKeys.length;
  if (sameCount && !same(packetKeys.intentKeys, denominatorKeys.intentKeys)) return 'S1';
  if (difference(packetKeys.sourceIds, denominatorKeys.sourceIds).length
    || difference(denominatorKeys.sourceIds, packetKeys.sourceIds).length) return 'S2';
  if (difference(packetKeys.intentKeys, denominatorKeys.intentKeys).length
    || difference(denominatorKeys.intentKeys, packetKeys.intentKeys).length) return 'S3';
  const badDisposition = (handoff.rootCause ?? []).some(item => !item.ref || !item.owner || !/\d{4}-\d{2}-\d{2}/.test(item.date ?? ''));
  if (badDisposition) return 'S8';
  const vagueExclusion = (handoff.exclusions ?? []).some(item => !item.ref && !item.reportLine && !item.jobId);
  if (vagueExclusion) return 'S8';
  if ((handoff.coverageRows ?? []).some(row => !row.evidence || !row.evidence.includes('/'))) return 'S8';
  return null;
};

const base = () => ({
  handoff: {
    producer_id: 'producer-A', read_denominator: 'no', status: 'active',
    scope_answer_ref: 'talk/scope.md', scope_answer_sha256: 'ff', intent_scheme_version: 'v1',
    budget: { lines: 120, files: 8, bytes: 30000 },
    sources: {
      'SRC-raw-001': { anchor: 'user.md:12', sha256: 'aa', intents: ['L1', 'L2'] },
      'SRC-report-002': { anchor: 'report.md:9', sha256: 'bb', intents: ['T1', 'T2'] },
    },
    rootCause: [{ ref: 'root-cause.md:4', owner: 'lead', date: '2026-12-10' }],
    exclusions: [{ ref: 'decision-log.md#p4' }],
    coverageRows: [{ topic: '规划缺口 1', evidence: 'quality/evidence/requirements/report.md' }],
  },
  denominator: {
    producer_id: 'producer-B', read_packet_conclusions: 'no', intent_scheme_version: 'v1', status: 'active',
    sources: {
      'SRC-raw-001': { anchor: 'user.md:12', sha256: 'aa', intents: ['L1', 'L2'] },
      'SRC-report-002': { anchor: 'report.md:9', sha256: 'bb', intents: ['T1', 'T2'] },
    },
  },
});

const variant = (mutate) => { const fixture = base(); mutate(fixture); return fixture; };

describe('ORACLE-REQ-002 clause 0 reads both originals before translating', () => {
  test('clause 0 exists and starts from the two originals, not from a loose requirements list', () => {
    expect(clause0, 'clause 0 逐条翻译与确认').not.toBe('');
    // 断言的是第 0 条**声明的顺序**，不是某一版冻结文案：允许改字，但「开工先核」→「再读两份原件」
    // →「两份原件都 active 后」这三件的先后必须成立。只判各自在场会被「三段倒序」判绿，所以比位置。
    const prerequisite = clause0.indexOf('开工先核');
    const originals = clause0.indexOf('再读两份原件');
    const activeAfter = clause0.indexOf('两份原件都 active 后');
    expect(prerequisite, 'clause 0 缺「开工先核」前置从句').toBeGreaterThanOrEqual(0);
    expect(originals, 'clause 0 缺「再读两份原件」').toBeGreaterThanOrEqual(0);
    expect(activeAfter, 'clause 0 缺「两份原件都 active 后」').toBeGreaterThanOrEqual(0);
    expect(prerequisite, '「开工先核」必须排在「再读两份原件」之前').toBeLessThan(originals);
    expect(originals, '「再读两份原件」必须排在「两份原件都 active 后」之前').toBeLessThan(activeAfter);
    expect(clause0).not.toContain('拿到全部原始需求后');
    // 松散清单不得冒充两份原件：段首插一句「先读需求清单」也必须红。
    expect(clause0).not.toContain('需求清单');
    expect(clause0).toContain('<task>-requirements-handoff.md');
    expect(clause0).toContain('<task>-denominator.md');
  });

  test('clause 0 sends the header fields and the stop conditions to the one canonical section', () => {
    expect(clause0).toContain('核头字段与版本');
    expect(clause0).toContain('workflows/make-decision/SKILL.md#requirements-discovery-gate');
    // P-001: clause 0 must not restate the S conditions; it points at the canonical list.
    expect(clause0).toMatch(/判法只读正本|只读正本/);
    expect(clause0).toMatch(/不复述/);
    expect(clause0).toContain('coverage-check.md');
    // A missing denominator never becomes a pass just because the run is recorded.
    expect(clause0).toContain('登记不是放行');
    expect(clause0).toMatch(/不开工/);
  });

  test('clause 0 lists the four counterexamples and keeps them on the light route', () => {
    for (const [id, name] of [['S1', '等数量替换'], ['S2', '删一条适用来源'], ['S3', '删同一来源内一条意图'], ['S4', '分母缺失']]) {
      expect(clause0, `${id} ${name}`).toContain(id);
      expect(clause0, `${id} ${name} text`).toContain(name);
    }
    expect(clause0).toMatch(/四种反例必须停/);
    expect(clause0).toMatch(/轻档/);
    expect(clause0).toMatch(/S1–S4/);
    expect(clause0).toMatch(/不减件/);
  });

  test('clause 0 points at the one canonical stop list instead of rewriting it', () => {
    expect(clause0).toContain('S1–S8');
    expect(gateSection).not.toBe('');
    for (const [id, [name, condition]] of Object.entries(STOPS)) {
      expect(gateSection, `canonical ${id} name`).toContain(name);
      expect(gateSection, `canonical ${id} condition`).toContain(condition);
    }
  });

  test('a different producer with a matching version is the stated control group', () => {
    expect(clause0).toMatch(/`producer_id` 不同/);
    expect(clause0).toMatch(/放行/);
  });
});

describe('ORACLE-REQ-002 S1–S8 fixtures stop and name their id', () => {
  const cases = [
    ['S1 等数量替换', () => variant(fixture => {
      fixture.handoff.sources['SRC-x-003'] = { anchor: 'other.md:1', sha256: 'cc', intents: ['X1', 'X2'] };
      delete fixture.handoff.sources['SRC-report-002'];
    })],
    ['S2 删一条适用来源', () => variant(fixture => { delete fixture.handoff.sources['SRC-report-002']; })],
    ['S3 删同一来源内一条意图', () => variant(fixture => { fixture.handoff.sources['SRC-raw-001'].intents = ['L1']; })],
    ['S4 分母缺失', () => variant(fixture => { delete fixture.denominator; })],
    ['S4 分母不可读（status draft）', () => variant(fixture => { fixture.denominator.status = 'draft'; })],
    ['S5 同一 producer', () => variant(fixture => { fixture.denominator.producer_id = fixture.handoff.producer_id; })],
    ['S5 分母读了包结论', () => variant(fixture => { fixture.denominator.read_packet_conclusions = 'yes'; })],
    ['S5 包读过分母', () => variant(fixture => { fixture.handoff.read_denominator = 'yes'; })],
    ['S6 意图方案版本不一致', () => variant(fixture => { fixture.denominator.intent_scheme_version = 'v0'; })],
    ['S6 来源字节变化', () => variant(fixture => { fixture.denominator.sources['SRC-raw-001'].sha256 = 'stale'; })],
    ['S8 根因账只有单词处置', () => variant(fixture => { fixture.handoff.rootCause = [{ ref: '', owner: '', date: '' }]; })],
    ['S8 排除项写后续再说', () => variant(fixture => { fixture.handoff.exclusions = [{ text: '后续再说' }]; })],
    ['S8 证据格是空路径', () => variant(fixture => { fixture.handoff.coverageRows = [{ topic: 'L28', evidence: '' }]; })],
  ];

  for (const [label, make] of cases) {
    test(`${label} stops with its named S id`, () => {
      const stop = judge(make());
      expect(stop, label).not.toBeNull();
      const id = label.split(' ')[0];
      expect(stop).toBe(id);
      expect(STOPS[stop], `stop ${stop} is named in the canonical gate`).toBeTruthy();
      expect(gateSection).toContain(STOPS[stop][0]);
    });
  }

  test('a handoff still in draft is not accepted by the downstream step', () => {
    expect(judge(variant(fixture => { fixture.handoff.status = 'draft'; }))).toBe('HANDOFF-DRAFT');
    expect(gateSection).toMatch(/未确认：交接包保持 draft，不交拆包/);
  });

  test('the different-producer control group passes', () => {
    expect(judge(base())).toBeNull();
  });

  test('the canonical gate allows >200 lines, >20 files and >80KB without deleting sources', () => {
    expect(judge(base())).toBeNull();
    expect(gateSection).toContain('超过 200 行、20 个文件或 80KB');
    expect(gateSection).toContain('不删来源');
  });

  for (const [id, label, mutate] of [
    ['S2', '删一条适用来源', fixture => { delete fixture.handoff.sources['SRC-report-002']; }],
    ['S3', '删同一来源内一条意图', fixture => { fixture.handoff.sources['SRC-raw-001'].intents = ['L1']; }],
  ]) {
    test(`250 行交接包仍拒绝${label}`, () => {
      const fixture = variant(mutate);
      expect(judge(fixture)).toBe(id);
    });
  }
});

describe('ORACLE-REQ-002 the light route still runs the first four stops', () => {
  for (const [id, label, make] of [
    ['S1', '等数量替换', () => variant(fixture => {
      fixture.handoff.sources['SRC-x-003'] = { anchor: 'other.md:1', sha256: 'cc', intents: ['X1', 'X2'] };
      delete fixture.handoff.sources['SRC-report-002'];
    })],
    ['S2', '删一条适用来源', () => variant(fixture => { delete fixture.handoff.sources['SRC-report-002']; })],
    ['S3', '删同一来源内一条意图', () => variant(fixture => { fixture.handoff.sources['SRC-raw-001'].intents = ['L1']; })],
    ['S4', '分母缺失', () => variant(fixture => { delete fixture.denominator; })],
  ]) {
    test(`light route ${id} ${label} still stops`, () => {
      expect(judge(make())).toBe(id);
    });
  }

  test('the light route keeps the different-producer control passing', () => {
    expect(judge(base())).toBeNull();
  });
});
