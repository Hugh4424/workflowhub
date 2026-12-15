// ORACLE-REQ-001 — P5/T001. Phase card: specs/clean-architecture-new-feature-default-20261210/phases/P5-requirements-discovery.md
// Judge role id: p5-gate-judge (independent of the implementer and of the card author).
// DO NOT weaken: this file is the only assertion surface for the step-1 exit gate.
// Contract only: it proves the method text exists, the eight actions are written with
// owner/output/failure-return, and the step evidence is wired. It does not prove that a
// real agent followed the gate (that needs consumer-run, see the Phase card acceptance).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, test, expect } from 'vitest';

const read = path => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');
const root = read('workflows/make-decision/SKILL.md');
const steps = JSON.parse(read('workflows/make-decision/steps.json'));
const methodRef = steps.common_steps.find(item => item.common_id === 'requirements-discovery-gate').section;
const split = methodRef.startsWith('workflows/make-decision/references/');
const skill = read(methodRef.split('#')[0]);
const complex = split ? read('workflows/make-decision/flows/complex/SKILL.md') : root;
const ANCHOR = '<a id="requirements-discovery-gate"></a>';

const gate = (() => {
  const lines = skill.split('\n');
  const start = lines.findIndex(line => line.includes(ANCHOR));
  if (start < 0) return null;
  const level = /^(#{1,6})\s/.exec(lines[start])[1].length;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const heading = /^(#{1,6})\s/.exec(lines[index]);
    if (heading && heading[1].length <= level) { end = index; break; }
    if (/^\d+\. <a id="[^"]+"><\/a>/.test(lines[index])) { end = index; break; }
  }
  return { level, heading: lines[start], body: lines.slice(start, end).join('\n') };
})();

const methodSection = (() => {
  const chunks = complex.split(/^## /m);
  const found = chunks.find(chunk => chunk.split('\n')[0] === '方法');
  return found ?? '';
})();

const rowsOf = body => body.split('\n').filter(line => /^\| \d+ \|/.test(line))
  .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));

const ACTIONS = [
  ['来源清单', 'make-decision 发现者'],
  ['内外部调研', '独立调研子代理'],
  ['歧义登记与可查先查', '发现者'],
  ['只问用户能答的', '主会话（talk-with-zhipeng）'],
  ['用户确认真实范围', '用户'],
  ['交接包草案', '发现者（不是分母记录者）'],
  ['独立分母', '独立分母记录者（未写包、不读包结论）'],
  ['比对与覆盖', split ? '独立覆盖核对者' : '拆包第 0/1 条执行者'],
];

// Each stop id must keep its condition text, not only its name.
const STOPS = [
  ['S1 等数量替换', '两边键集合不同但条数相同'],
  ['S2 删一条适用来源', '来源集合差集非空'],
  ['S3 删同一来源内一条意图', '意图键集合差集非空'],
  ['S4 分母缺失、不可读或 `status` 不是 active', '分母缺失、不可读或 `status` 不是 active'],
  ['S5 包与分母同源', '`producer_id` 相同'],
  ['S6 版本过期', '`intent_scheme_version` 与当前字节不一致'],
  ['S7 预算超限', '正文 >200 行'],
  ['S8 内容类、报告行或根因账处置无有效依据', '处置只有单词没有 ref 或 owner＋日期'],
];

const SOURCE_CLASSES = [
  '全部用户原话', '两份复盘报告', 'PRD', '任务卡', '旧决策与确认件',
  '前置任务交付', '代码与规范', '知识图', '外部调研', '上一轮根因账',
];

const HANDOFF_CLASSES = [
  '全部用户原话', '全部有用调研结论', '全部已确认决定与答复', '需求全集与每条意图四件',
  '范围与影响', '明确排除项与 owner/恢复条件', '歧义清单', '覆盖双向差集',
];

const ORIGINAL_EVIDENCE = [
  { kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' },
  { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' },
  { kind: 'task_original_ref', uri_or_path: 'ui_source_reply' },
];

describe('ORACLE-REQ-001 the step-1 exit gate exists where step 2 can read it', () => {
  test('the gate heading is a ### section inside ## 方法, after step 1 and before step 2', () => {
    expect(gate, `missing ${ANCHOR}`).not.toBeNull();
    if (split) {
      expect(root).toContain('(references/requirements.md#requirements-discovery-gate)');
      expect(steps.common_steps.find(item=>item.section === methodRef).attach_to.complex).toBe('load-context');
      expect(methodSection.indexOf('step-load-context')).toBeLessThan(methodSection.indexOf('requirements.md#requirements-discovery-gate'));
      expect(methodSection.indexOf('requirements.md#requirements-discovery-gate')).toBeLessThan(methodSection.indexOf('step-outline-hypothesis-talk'));
      return;
    }
    // A ## heading would cut the frozen 方法 section that tests/contract/make-decision-flow.test.mjs reads.
    expect(gate.level, 'gate heading level').toBe(3);
    expect(methodSection).toContain(ANCHOR);
    const at = skill.indexOf(ANCHOR), step1 = skill.indexOf('<a id="step-load-context"></a>'), step2 = skill.indexOf('<a id="step-outline-hypothesis-talk"></a>');
    expect(step1).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(step1);
    expect(at).toBeLessThan(step2);
  });

  test('the gate keeps the fifteen step identities and does not add a step number', () => {
    expect(steps.steps.map(({ step_id, step_slug }) => [step_id, step_slug])).toEqual([
      [1, 'load-context'], [2, 'outline-hypothesis-talk'], [3, 'research-and-diverge'],
      [4, 'outline-revision-check'], [5, 'outline-talk'], [6, 'adversarial-direction-check'],
      [7, 'direction-advice'], [8, 'module-breadth-confirm'], [9, 'module-convergence'],
      [10, 'detail-advice'], [11, 'grill-with-docs'], [12, 'write-decision-draft'],
      [13, 'stage-end-spec-analyze'], [14, 'approve-decision'], [15, 'closeout'],
    ]);
    expect([...methodSection.matchAll(/^(?:### )?\d+\. (?:<a id="[^"]+"><\/a>)?`/gm)]).toHaveLength(15);
  });
});

describe('ORACLE-REQ-001 the eight discovery actions are written with owner, output and failure return', () => {
  test('the action table has eight numbered rows in method order', () => {
    expect(gate).not.toBeNull();
    const rows = rowsOf(gate.body);
    expect(rows.map(row => Number(row[0]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(rows.map(row => row[1])).toEqual(ACTIONS.map(([action]) => action));
  });

  test('every action names who does it, where it lands and where it returns on failure', () => {
    const rows = rowsOf(gate.body);
    expect(rows).toHaveLength(8);
    for (const [index, row] of rows.entries()) {
      const [id, action, who, output, failure] = row;
      expect(action, `row ${id} action`).toBe(ACTIONS[index][0]);
      expect(who, `row ${id} owner`).toBe(ACTIONS[index][1]);
      for (const [label, value] of [['output', output], ['failure return', failure]]) {
        expect(value, `row ${id} ${label}`).toBeTruthy();
        expect(value.length, `row ${id} ${label} is not a placeholder`).toBeGreaterThan(2);
        expect(value, `row ${id} ${label} placeholder`).not.toMatch(/^(?:无|待定|同上|见上|略|N\/A)$/);
      }
      expect(output, `row ${id} output path`).toMatch(/(?:quality\/evidence\/|交接包 §)/);
    }
  });

  test('the ten source classes each need applicability plus one openable evidence', () => {
    expect(gate).not.toBeNull();
    expect(gate.body).toContain('来源清单十类');
    for (const name of SOURCE_CLASSES) expect(gate.body, `source class ${name}`).toContain(name);
    expect(gate.body).toContain('适用/不适用＋理由＋一条可打开的证据');
    // Only an applicable-but-missing class stops at that action; a class marked 不适用
    // without a reason or evidence is a content class without basis and stops as S8.
    expect(gate.body).toMatch(/只有「适用但缺失或不可读」才停/);
    expect(gate.body).toMatch(/标不适用却缺理由[^\n]*S8/);
    expect(gate.body).toMatch(/首次任务没有上一轮根因账时写不适用/);
  });

  test('the enumeration roots are listed, hashed, and exclude this run s own three outputs', () => {
    for (const root of ['quality/evidence/raw-requirements/', 'quality/evidence/decision-log-refs/',
      'quality/evidence/breakdown/', 'quality/evidence/research/', 'quality/evidence/requirements/',
      'specs/archive/', 'graphify-out/graph.json']) {
      expect(gate.body, `enumeration root ${root}`).toContain(root);
    }
    expect(gate.body).toContain('find <根> -type f | sort | shasum -a 256');
    // Without this exclusion the gate reads its own output as a source (self-reference).
    expect(gate.body).toContain('排除本次新产的三份文件');
    expect(gate.body).toContain('<task>-requirements-handoff.md');
    expect(gate.body).toContain('<task>-denominator.md');
    expect(gate.body).toContain('<task>-coverage-check.md');
  });

  test('the five checkpoints record usage readings, not only a status word', () => {
    expect(gate.body).toContain('五个检查点');
    expect(steps.common_steps.find(r => r.section === methodRef).evidence.uri_or_path).toBe('decision-log.md#需求发现与交接');
    expect(gate.body).toMatch(/每个检查点写[^\n]*已用分钟[^\n]*问答轮次[^\n]*外部调用[^\n]*图查询/);
    expect(gate.body).toContain('120 分钟');
    expect(gate.body).toContain('12 次外部调用');
    expect(gate.body).toContain('3 次图查询');
    expect(gate.body).toContain('90 分钟');
    expect(gate.body).toContain('30 分钟');
    expect(gate.body).toContain('1 次图查询');
    expect(gate.body).toMatch(/超预算是停手报告点|超预算停并报告用户/);
    expect(gate.body).toContain('不静默通过');
  });

  test('the four routes are named with their real reachability, and the planning pointer is owned', () => {
    if (split) {
      const gateRow = steps.common_steps.find(row => row.section === methodRef);
      expect(gateRow.attach_to).toEqual({complex:'load-context',normal:'outline-hypothesis',small:'outline-hypothesis',planning:'direction-outline'});
      for (const name of Object.keys(gateRow.attach_to)) {
        const flow = read('workflows/make-decision/flows/'+name+'/SKILL.md');
        expect(flow).toContain('requirements.md#requirements-discovery-gate');
      }
      expect(gate.body).toMatch(/轻档简写[\s\S]*八个动作.*独立分母.*S1–S8.*保留/);
      return;
    }
    expect(gate.body).toMatch(/四路线都读本节/);
    // P1/T005 (E12): after the shared-steps mechanism lands, all four routes inherit
    // the gate through the root `common_steps` declaration, and the planning flow now
    // carries a short pointer. The old assertion required the opposite ("planning has
    // no pointer, so the gate must not claim it"); this is synced to the current real
    // state without weakening it — the declaration face and the planning body pointer
    // are now asserted too, and the owner sentence is still required.
    expect(gate.body).toMatch(/common_steps/);
    expect(gate.body).toMatch(/#common-steps/);
    expect(gate.body).toMatch(/规划路线[^\n]*direction-outline/);
    expect(gate.body).toMatch(/规划路线[^\n]*具名缺口[^\n]*owner/);
    expect(gate.body).toMatch(/轻档/);
    expect(gate.body).toMatch(/不是免做/);
    expect(gate.body).toMatch(/简写/);
    const rootManifest = JSON.parse(read('workflows/make-decision/steps.json'));
    const declaration = (rootManifest.common_steps ?? []).find(entry => entry.common_id === 'requirements-discovery-gate');
    expect(declaration, 'the gate is declared once at the root').toBeTruthy();
    expect(Object.keys(declaration.attach_to).sort()).toEqual(['complex', 'normal', 'planning', 'small']);
    expect(read('workflows/make-decision/flows/planning/SKILL.md')).toContain('requirements-discovery-gate');
  });
});

describe('ORACLE-REQ-001 the handoff and the independent denominator are separate carriers', () => {
  test('the handoff carries eight content classes and its own header fields', () => {
    expect(gate.body).toContain('交接包八类内容');
    for (const name of HANDOFF_CLASSES) expect(gate.body, `handoff class ${name}`).toContain(name);
    for (const field of ['producer_id', 'read_denominator: no', 'scope_answer_ref',
      'scope_answer_sha256', 'intent_scheme_version', 'status: draft/active/voided']) {
      expect(gate.body, `handoff header ${field}`).toContain(field);
    }
  });

  test('the denominator records no packet conclusion and is compared by key, not by count', () => {
    expect(gate.body).toContain('read_packet_conclusions: no');
    expect(gate.body).toContain('INT-<SRC-ID>-<NNN>');
    expect(gate.body).toContain('(SRC-ID, 源锚点, 归一化后的逐字意图)');
    expect(gate.body).toMatch(/不是裸 ID/);
  });

  test('all eight unified stop points keep their names and their conditions', () => {
    expect(gate.body).toContain('S1–S8');
    for (const [name, condition] of STOPS) {
      expect(gate.body, `stop ${name}`).toContain(name);
      expect(gate.body, `stop condition ${name}`).toContain(condition);
    }
  });

  test('a semantic change voids the old handoff while formatting-only edits do not', () => {
    expect(gate.body).toContain('voided_by_ref');
    expect(gate.body).toMatch(/语义变化/);
    expect(gate.body).toMatch(/纯排版编辑不算/);
    expect(gate.body).toMatch(/保留旧字节/);
    // A formatting-only edit must also be able to re-baseline, or S6 would stop it forever.
    expect(gate.body).toContain('rebaseline_ref');
  });

  test('read-back budget is 200 lines / 20 files / 80KB and over-budget stops for the user', () => {
    expect(gate.body).toContain('正文 ≤200 行');
    expect(gate.body).toContain('≤20 个文件');
    expect(gate.body).toContain('≤80KB');
    if (split) {
      expect(gate.body).toMatch(/不删来源.*S7.*停.*报告/);
      expect(gate.body).toContain('wc -c');
      return;
    }
    expect(gate.body).toContain('不得删来源');
    expect(gate.body).toMatch(/报告用户/);
    // The three numbers are an initial threshold calibrated on a real handoff.
    expect(gate.body).toMatch(/初始阈值/);
    expect(gate.body).toMatch(/实测/);
  });
});

describe('ORACLE-REQ-001 the report coverage, the root-cause ledger and the one-page view', () => {
  test('the 16 report topics plus L28 are judged line by line, not by row count', () => {
    expect(gate.body).toContain('16 主题');
    expect(gate.body).toContain('L28');
    expect(gate.body).toContain('17 行');
    expect(gate.body).toContain('抽 3 行');
    expect(gate.body).toMatch(/不按行数判通过/);
    expect(gate.body).toMatch(/「后续再说」按 S8 停/);
    expect(gate.body).toMatch(/空路径或占位按 S8 停/);
  });

  test('a missing report row stops and names the row', () => {
    expect(gate.body).toMatch(/缺任一行即停/);
    expect(gate.body).toMatch(/缺哪一行/);
    expect(gate.body).toMatch(/不得用「其余都在」代替/);
  });

  test('the previous root-cause ledger is required reading with per-item disposition', () => {
    expect(gate.body).toContain('根因账');
    expect(gate.body).toMatch(/证据 ref 或接手 owner＋日期/);
    expect(gate.body).toMatch(/只有「已修」「转交」一个词按 S8 停/);
  });

  test('the one-page view names five items and an independent reader must repeat them', () => {
    expect(gate.body).toContain('一页展示');
    expect(gate.body).toContain('原始需求、意图、覆盖、未覆盖/排除、下一步');
    expect(gate.body).toContain('独立读者');
    expect(gate.body).toContain('无遗漏、无排除');
    expect(gate.body).toMatch(/说不出就重写/);
  });

  test('the judge roles are named so the independence is traceable', () => {
    if (split) {
      expect(gate.body).toMatch(/未参与写卡与实现的独立判者.*来源与交接.*拆包差集.*报告覆盖.*一页复读/);
      return;
    }
    for (const role of ['p5-gate-judge', 'p5-breakdown-judge', 'p5-coverage-judge', 'p5-page-reader']) {
      expect(gate.body, `judge role ${role}`).toContain(role);
    }
    expect(gate.body).toMatch(/未参与实现与写卡/);
  });

  test('the runtime decision-log heading is written verbatim and the machine boundary is stated', () => {
    expect(gate.body).toMatch(/节标题逐字写 `需求发现与交接`/);
    if (split) return expect(gate.body).toContain('日志留痕不证明判定通过');
    expect(gate.body).toMatch(/留痕边界/);
    expect(gate.body).toMatch(/章节存在不等于闸过/);
  });

  test('historical tasks are not retrofitted and say so with an owner', () => {
    if (split) return expect(gate.body).toMatch(/历史任务未适用.*incomplete.*负责人.*不追填/);
    expect(gate.body).toMatch(/历史任务不追溯/);
    expect(gate.body).toMatch(/门未适用/);
    expect(gate.body).toMatch(/owner 主会话/);
  });
});

describe('ORACLE-REQ-001 step evidence wiring', () => {
  const step = id => steps.steps.find(row => row.step_id === id);

  test('step 1 keeps its original three completion originals and adds exactly one', () => {
    expect(step(1).completion_evidence).toHaveLength(4);
    expect(step(1).completion_evidence.slice(0, 3)).toEqual(ORIGINAL_EVIDENCE);
    expect(step(1).completion_evidence[3]).toEqual({
      kind: 'decision_log_section', uri_or_path: 'decision-log.md#需求发现与交接',
    });
  });

  test('step 1 keeps its original evidence mapping and appends the gate pointer at the end', () => {
    if (split) {
      expect(step(1).observable_result).toContain('flows/complex/SKILL.md#step-load-context；原件：decision级别节');
      expect(step(1).observable_result).toContain('requirements-discovery-gate');
      return;
    }
    expect(step(1).observable_result).toMatch(/判定消费[：:]\s*SKILL\.md#方法 第1步[；;]\s*原件[：:]\s*decision级别节/);
    expect(step(1).observable_result).toMatch(/出口另见 `#requirements-discovery-gate`/);
    expect(step(1).observable_result.trimEnd().endsWith('出口另见 `#requirements-discovery-gate`。')).toBe(true);
  });

  test('step 2 starts from the handoff and the denominator before it outlines', () => {
    const text = step(2).observable_result;
    if (split) {
      expect(methodSection).toMatch(/范围未确认.*版本失效.*S1–S8.*不得进入大纲/);
      expect(methodSection).toMatch(/先读同版交接包和分母.*出大纲前.*用户选/);
      expect(text).toContain('未答不写');
      expect(text).toContain('flows/complex/SKILL.md#step-outline-hypothesis-talk；原件：decision大纲与真实Talk回复');
      return;
    }
    expect(text).toContain('先读包与分母');
    expect(text).toContain('核版本');
    expect(text).toContain('S1–S8 停');
    // The two refusal clauses are the ones AC-REQ-001 judges; deleting them must fail here.
    expect(text).toContain('包/分母缺失');
    expect(text).toContain('范围未确认');
    expect(text).toContain('就不开工本步');
    // The original step-2 obligations survive the prefix.
    expect(text).toContain('大纲前真实提问并等待本题调研答复，未答不产大纲');
    expect(text).toContain('判定消费：SKILL.md#方法 第2步；原件：decision大纲与真实Talk回复');
    expect(text.indexOf('先读包与分母')).toBeLessThan(text.indexOf('主会话产出问题与边界'));
  });
});
