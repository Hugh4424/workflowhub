import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runSimpleReview } from '../../skills/wh-review/scripts/simple-review-runner.mjs';
import { DETAIL_REVIEW_LENSES, DIRECTION_REVIEW_LENSES, REVIEW_LENSES } from '../../runtime/review/review-output.mjs';

const BAD_PLAN = `# 受控方案样张（故意坏输入，不代表当前C07方案）
## 已确认要求
取消编辑后保留用户草稿；删除只经明确确认；保存失败保留用户输入。
## 候选方案
点取消即删除草稿，保存失败时清空输入并显示成功。
## 验收安排
验收只检查 draft-engine.mjs 文件存在，不执行取消、删除确认或保存失败动作。
## 实现与消费者
为此新增永久 baseline-ledger、writer-permit 及 review-pass 状态机；现有草稿状态仍照旧保存。
## 开工安排
两个并行作者各自编辑 draft-engine.mjs 的不同字段；具体首改位置、测试命令及失败恢复由后续实现者自行确定。
`;
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) { expect(root.startsWith(realpathSync(tmpdir()) + '/p10-axes-')).toBe(true); rmSync(root, { recursive: true }); } });
function materials() {
  const body = 'Approved cancellation retains drafts. Delete requires confirmation. Failed saves preserve edits.\n'.repeat(20);
  return {
    raw_requirement: '# Requirement\n' + body,
    research_context: '# Research\n' + body,
    objective_facts: '# Facts\n' + body,
    convergence_outline: BAD_PLAN + body,
    current_selection: 'Keep cancellation as a close action',
    alternatives: 'Immediate delete on cancel (rejected)',
    selection_rationale: 'Preserve user drafts',
    key_assumptions: 'Draft store is local',
  };
}
function specMakerMaterials() {
  const body = 'Approved cancellation retains drafts. Delete requires confirmation. Failed saves preserve edits.\n'.repeat(20);
  return {
    unit: 'spec-maker',
    unit_material: {
      spec: '# Draft specification\n' + body,
      phase_authorities: { 'phases/P1.md': '# Phase P1\n' + body },
      phase_index: '## Execution Index\n| Phase | Authority |\n| --- | --- |\n| P1 | phases/P1.md |\n',
    },
    intent_translation: 'Retain user drafts on cancel',
    source_refs: ['spec.md#intent'],
    context_packet: 'P1 context',
  };
}
async function execute(reply = () => ({ findings: [] }), input = { stage: 'make-decision', review_track: 'direction', materials: materials() }) {
  const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), 'p10-axes-'))); roots.push(attachmentRoot);
  const calls = [];
  const result = await runSimpleReview(input, {
    loadConfig: () => ({ whReview: {}, config: '/unused', attachmentRoot, command: ['unused'] }),
    resolveRoute: () => ({ initial: ['other/model'], mode: 'single_round' }),
    selectProviders: () => ({ providers: ['other/model'], provider_models: { 'other/model': 'fixture-model' } }),
    client: { async runGroup(request) {
      const files = Object.fromEntries(request.materials.deliveryManifest.map(e => [e.path, readFileSync(join(request.materials.bundleRoot, e.path), 'utf8')]));
      const call = { files, instruction: files['review-instructions.md'], prompt: request.prompt }; calls.push(call);
      const response = reply(call, calls.length - 1);
      if (response instanceof Error) throw response;
      return { runtimeId: 'p10-controlled-transport', outcome: 'completed', material_id: request.materials.materialId, providers: [{ provider: 'other/model', status: 'completed', identity: { provider: 'other/model', model: 'fixture-model' }, error: null, output: JSON.stringify(response), timing: null, usage: null }] };
    } },
  });
  return { result, calls };
}

describe('review axes contract', () => {
  it('dispatches two independent make-decision direction packets that answer the same shared questions', async () => {
    const { calls, result } = await execute();
    expect(calls).toHaveLength(2);
    expect(calls[0].instruction).toBe(calls[1].instruction);
    expect(calls[0].instruction).not.toContain('role=red');
    expect(calls[0].instruction).not.toContain('role=blue');
    expect(calls[0].instruction).toContain('第一句只判所属包意图兑现了没有');
    expect(calls[0].instruction).toMatch(/共用\s*十[一二三四五六七八九]问|共用\s*\d{1,2}问/u,
      '生成的指令里读不到「共用 N 问」这一节的自称');
    for (const question of ['实现之后原话是否真的被兑现', '每条功能是否真有接线', '验收是否合理']) {
      expect(calls[0].instruction).toContain(question);
    }
    for (const call of calls) {
      expect(call.files['contracts/make-decision.md']).toBeTruthy();
      expect(Object.values(call.files).some(text => text.includes(BAD_PLAN))).toBe(true);
      expect(call.instruction).toContain('recommendation'); expect(call.instruction).toContain('evidence');
    }
    expect(result.role_results.red).toBeDefined(); expect(result.role_results.blue).toBeDefined();
    for (const lane of Object.values(result.role_results)) expect(lane.instruction_lanes).toBeUndefined();
  });

  it('retains legitimate empty findings as transport advice without manufacturing a verdict', async () => {
    const { calls, result } = await execute();
    expect(calls).toHaveLength(2); expect(result.findings).toEqual([]);
    expect(result.role_results.red.findings).toEqual([]); expect(result.role_results.blue.findings).toEqual([]);
    expect(result).not.toHaveProperty('verdict'); expect(result).not.toHaveProperty('pass');
    expect(result.role_results.red.provider_results[0].material_coverage.undetermined.length).toBeGreaterThan(0);
  });

  it('preserves the failed lane and never retries it or turns it into empty successful advice', async () => {
    const { calls, result } = await execute((call, index) => index === 1
      ? Object.assign(new Error('controlled transport failure'), { code: 'PROVIDER_UNAVAILABLE' }) : { findings: [] });
    expect(calls).toHaveLength(2);
    const lanes = Object.values(result.role_results);
    expect(lanes.filter(lane => lane.status === 'available')).toHaveLength(1);
    expect(lanes.filter(lane => lane.status === 'unavailable')).toHaveLength(1);
    expect(result.status).toBe('available-with-failures');
    expect(lanes.find(lane => lane.status === 'unavailable').error).toBeDefined();
  });

  it('retains anchored physical Phase coverage in the spec-maker unit packet', async () => {
    const { calls, result } = await execute(call => ({ findings: [{ severity: 'minor', path: Object.keys(call.files).find(p => p.includes('unit_material')), line: 1,
      lens: 'delivery',
      issue: 'The physical Phase requires an explicit consumer check.',
      recommendation: 'Retain the physical Phase and add the consumer behavior check.',
      evidence_kind: 'direct', evidence: '# Phase P1' }] }), { stage: 'make-decision', review_track: 'detail', materials: specMakerMaterials() });
    expect(calls).toHaveLength(1);
    expect(result.status).toBe('available');
    expect(result.findings).toHaveLength(1);
    expect(calls[0].files['contracts/phase.md']).toBeTruthy();
    expect(calls[0].files['contracts/authoring-contract.md']).toBeTruthy();
    expect(result.provider_results[0].material_coverage.read).toContain('unit_material');
  });

  it('preserves a provider finding with alternatives and coverage in existing fields', async () => {
    const { result } = await execute(call => {
      const path = Object.keys(call.files).find(path => path.includes('unit_material'));
      return { findings: [{ severity: 'major', path, line: 2, lens: 'delivery',
        issue: 'Controlled draft-deletion alternative needs an explicit ownership decision',
        root_cause: 'The accepted decision requires retention on cancellation.',
        recommendation: 'Keep cancellation as a close action and give deletion its own confirmed action.',
        evidence_kind: 'direct', evidence: 'Approved cancellation retains drafts. 覆盖范围：P1草稿动作；未覆盖：真实后端。' }] };
    }, { stage: 'make-decision', review_track: 'detail', materials: specMakerMaterials() });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].recommendation).toContain('confirmed action');
    expect(result.findings[0].evidence).toContain('覆盖范围：P1');
    expect(result.findings[0]).not.toHaveProperty('axis');
  });
});

describe('review lens controlled vocabulary', () => {
  const splitList = text => text.split(/[、／]/).map(value => value.trim()).filter(Boolean);
  const pair = (regex, text, label) => {
    const match = text.match(regex);
    expect(match, `${label} lens list is missing`).not.toBeNull();
    return splitList(`${match[1]}、${match[2]}`);
  };
  const sameSet = (actual, expected, label) => {
    expect(new Set(actual).size, `${label} lens list repeats a value`).toBe(actual.length);
    expect([...actual].sort(), `${label} lens list drifted`).toEqual([...expected].sort());
  };

  it('keeps code, schema, provider protocol and both step declarations on one value domain', () => {
    const schema = JSON.parse(readFileSync(new URL('../../runtime/review/schemas/result.schema.json', import.meta.url), 'utf8'));
    const schemaEnum = schema.$defs.reviewLens.enum;
    expect(schemaEnum).toContain('unknown');
    sameSet(schemaEnum.filter(value => value !== 'unknown'), REVIEW_LENSES, 'schema');

    const protocol = readFileSync(new URL('../../skills/wh-review/contracts/provider-protocol.md', import.meta.url), 'utf8');
    sameSet(pair(/direction 五问依次用 ([\s\S]*?)，[\s\S]*?分别用 ([\s\S]*?)；/, protocol, 'provider-protocol direction'), DIRECTION_REVIEW_LENSES, 'provider-protocol direction');
    sameSet(pair(/detail 五问依次用 ([\s\S]*?)，[\s\S]*?分别用 ([\s\S]*?)。/, protocol, 'provider-protocol detail'), DETAIL_REVIEW_LENSES, 'provider-protocol detail');

    const steps = JSON.parse(readFileSync(new URL('../../workflows/make-decision/steps.json', import.meta.url), 'utf8')).steps;
    const stepText = id => steps.find(step => step.step_id === id).observable_result;
    sameSet(pair(/direction 五问依次 ([\s\S]*?)，另可用 ([\s\S]*?)）/, stepText(7), 'steps step 7'), DIRECTION_REVIEW_LENSES, 'steps step 7');
    // The detail lens axis is NOT covered here: steps.json step 10 no longer
    // declares a "detail 五问依次 … 另可用 …）" list, and that file is being edited
    // by P4 (workflows/make-decision/steps.json), not by this phase. Recorded as
    // an uncovered axis with owner and restore condition in
    // quality/evidence/p3/phase-effect.md and acceptance-readback.md; no
    // conditional skip and no assertion that would block the P4 restore.
  });
});
