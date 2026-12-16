// ORACLE-ROUTE-ITEMS: T003 route classification and planning/light item reading.
// The exports are optional on purpose: before implementation the behavior
// assertions below fail on real values (undefined item/gap), not on import.
import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as deliveryClaims from '../../runtime/task/delivery-claims.mjs';
import { resolveActionState } from '../../runtime/stage/current-close-projection.mjs';

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });
const classify = (input) => deliveryClaims.classifyRoute?.(input);
const read = (input) => deliveryClaims.readRouteCompletion?.(input);
const codes = (rows) => (rows ?? []).map((gap) => gap.code);
const gapOf = (code, owner, recovery_condition) => ({ code, message: expect.any(String), owner, recovery_condition });

describe('T003 classifyRoute by task type, declared level and explicit stage', () => {
  it.each([
    ['missing stage', { taskType: '普通任务', declaredLevel: 'normal', stage: null }, 'unknown', 'unknown', 'STATUS_STAGE_MISSING'],
    ['empty stage', { taskType: '规划任务', declaredLevel: 'planning', stage: '  ' }, 'unknown', 'unknown', 'STATUS_STAGE_MISSING'],
    ['complex before build-code', { taskType: '普通任务', declaredLevel: 'complex', stage: 'make-decision' }, 'complex', 'complex', 'COMPLEX_NOT_IN_BUILD_CODE'],
    ['complex in build-code', { taskType: '普通任务', declaredLevel: 'complex', stage: 'build-code' }, 'complex', 'complex', null],
    ['planning task type', { taskType: '规划任务', declaredLevel: null, stage: 'make-decision' }, 'planning', 'planning', null],
    ['planning level', { taskType: 'unknown', declaredLevel: 'planning', stage: 'make-decision' }, 'planning', 'planning', null],
    ['planning task in build-code', { taskType: '规划任务', declaredLevel: 'planning', stage: 'build-code' }, 'unknown', 'unknown', 'PLANNING_TASK_IN_BUILD_CODE'],
    ['type and level conflict: normal type with planning level', { taskType: '普通任务', declaredLevel: 'planning', stage: 'make-decision' }, 'unknown', 'unknown', 'ROUTE_SOURCE_CONFLICT'],
    ['type and level conflict: planning type with normal level', { taskType: '规划任务', declaredLevel: 'normal', stage: 'make-decision' }, 'unknown', 'unknown', 'ROUTE_SOURCE_CONFLICT'],
    ['type and level conflict: planning type with complex level', { taskType: '规划任务', declaredLevel: 'complex', stage: 'make-decision' }, 'unknown', 'unknown', 'ROUTE_SOURCE_CONFLICT'],
    ['non-planning build-code uses complex items', { taskType: '普通任务', declaredLevel: 'normal', stage: 'build-code' }, 'complex', 'complex', null],
    ['light normal', { taskType: '普通任务', declaredLevel: 'normal', stage: 'make-decision' }, 'light', 'normal', null],
    ['light small', { taskType: '普通任务', declaredLevel: 'small', stage: 'make-decision' }, 'light', 'small', null],
    ['undeclared level is not light', { taskType: '普通任务', declaredLevel: null, stage: 'make-decision' }, 'unknown', 'unknown', 'LEVEL_UNKNOWN'],
    ['unreadable level is not light', { taskType: '普通任务', declaredLevel: 'unreadable', stage: 'make-decision' }, 'unknown', 'unknown', 'LEVEL_UNKNOWN'],
  ])('classifies %s', (_label, input, route, subroute, gapCode) => {
    const result = classify(input);
    expect(result?.route).toBe(route);
    expect(result?.subroute).toBe(subroute);
    expect(result?.gaps).toEqual(gapCode ? [expect.objectContaining({ code: gapCode })] : []);
  });

  it('ORACLE-ROUTE-ITEMS: complex before build-code keeps in_progress and carries an owner and recovery', () => {
    const result = read({ route: 'complex', subroute: 'complex', stage: 'make-decision', gaps: classify({ taskType: '普通任务', declaredLevel: 'complex', stage: 'make-decision' })?.gaps });
    expect(result?.route).toBe('complex');
    expect(result?.state).toBe('in_progress');
    expect(result?.items).toEqual([]);
    expect(result?.gaps).toEqual(expect.arrayContaining([gapOf('COMPLEX_NOT_IN_BUILD_CODE', 'build-code/复杂路线 owner', '进入 build-code 或交终末原件')]));
    expect((result?.items ?? []).some((item) => String(item.id).startsWith('L-'))).toBe(false);
  });
});

function planningStepsFixture(bySlug = new Map()) {
  return { bySlug, legacy: false, answered_version: 'v2', source_set: ['quality/evidence/decision-log-refs/talk/2026-10-03-001-step2-replies.json'] };
}
const planningSteps = (ids, state = 'completed', limits = []) => ids.map((id) => ({ step_id: id, step_slug: `step-${id}`, state, limits }));

describe('T003 planning item table reads existing planning readers only', () => {
  it('ORACLE-ROUTE-ITEMS: reads P-01..P-08 with complete/missing/unknown results and no build-code envelope', () => {
    const result = read({
      route: 'planning', subroute: 'planning', stage: 'make-decision',
      planningSteps: planningStepsFixture(),
      steps: planningSteps([6, 7, 8, 9, 10, 11]),
      originals: { confirmations: [{ ref: 'quality/evidence/human-confirmations/2026-10-03-001-approved.json', stage: 'make-decision', decision: 'confirmed', reply: 'approved', material_refs: ['prd.md'] }], unreadable: [] },
    });
    expect(result?.route).toBe('planning');
    expect(result?.items.map((item) => item.id)).toEqual(['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08']);
    expect(result?.items.slice(0, 4).every((item) => item.result === 'complete' && item.coverage === 'covered')).toBe(true);
    expect(result?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'complete', coverage: 'covered' });
    expect(result?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'complete' });
    expect(result?.items.find((item) => item.id === 'P-07')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'T007_PLANNING_WALKTHROUGH_UNCOVERED', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(result?.items.find((item) => item.id === 'P-08')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'T007_PLANNING_HANDOFF_UNCOVERED' })] });
    expect(result?.gaps.map((gap) => gap.code)).toEqual(expect.arrayContaining(['T007_PLANNING_WALKTHROUGH_UNCOVERED', 'T007_PLANNING_HANDOFF_UNCOVERED']));
    expect(JSON.stringify(result)).not.toMatch(/build-code-handoff-envelope|CALLS_OFFSET_OFFSET/);
    for (const item of result.items) {
      expect(item).toMatchObject({ id: expect.any(String), title: expect.any(String), result: expect.any(String), coverage: expect.any(String), source_refs: expect.any(Array), gaps: expect.any(Array), action: expect.objectContaining({ state: 'unknown', kind: expect.any(String), actor: expect.any(String), object: expect.any(String), source_ref: expect.any(String), recovery_condition: expect.any(String), required: expect.any(Boolean), gaps: expect.any(Array) }) });
    }
    expect(result?.actions.every((action) => action.state === 'unknown')).toBe(true);
  });

  it('ORACLE-ROUTE-ITEMS: missing planning readers and steps stay unknown/missing with owner and recovery', () => {
    const missing = read({
      route: 'planning', subroute: 'planning', stage: 'make-decision',
      planningSteps: planningStepsFixture(new Map([['direction-outline', ['missing step2 batch']], ['research', ['missing research report']]])),
      steps: planningSteps([6, 7], 'incomplete', ['missing step original']),
      originals: { confirmations: [], unreadable: [] },
    });
    expect(missing?.items.find((item) => item.id === 'P-01')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(missing?.items.find((item) => item.id === 'P-02')).toMatchObject({ result: 'missing' });
    expect(missing?.items.find((item) => item.id === 'P-03')).toMatchObject({ result: 'complete' });
    expect(missing?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'missing', coverage: 'covered' });
    expect(missing?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'missing' });
    expect(missing?.state).toBe('partial');
    const readerDown = read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: null, steps: null, originals: null });
    expect(readerDown?.items.find((item) => item.id === 'P-01')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(readerDown?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(readerDown?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
  });

  it('ORACLE-ROUTE-ITEMS: planning P-05 distinguishes partial, unavailable steps and an all-not-applicable scope', () => {
    expect(read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: [{ step_id: 6, step_slug: 's6', state: 'completed' }, { step_id: 7, step_slug: 's7', state: 'incomplete', limits: ['step 7 evidence missing'] }], originals: { confirmations: [], unreadable: [] } })?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'partial', gaps: [expect.objectContaining({ owner: expect.any(String) })] });
    expect(read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: planningSteps([6, 7], 'unavailable'), originals: { confirmations: [], unreadable: [] } })?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: planningSteps([6, 7], 'not_applicable'), originals: { confirmations: [], unreadable: [] } })?.items.find((item) => item.id === 'P-05')).toMatchObject({ result: 'unknown' });
  });

  it('ORACLE-ROUTE-ITEMS: planning P-06 distinguishes partial and rejected confirmation originals', () => {
    const partial = read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: planningSteps([6, 7, 8, 9, 10, 11]), originals: { confirmations: [{ ref: 'c1', stage: 'make-decision', decision: 'confirmed', reply: 'yes', material_refs: ['prd.md'] }, { ref: 'c2', stage: 'make-decision', decision: 'rejected', reply: 'no', material_refs: ['prd.md'] }], unreadable: [] } });
    expect(partial?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'partial', gaps: [expect.objectContaining({ owner: expect.any(String), recovery_condition: expect.any(String) })] });
    const rejected = read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: planningSteps([6, 7, 8, 9, 10, 11]), originals: { confirmations: [{ ref: 'c2', stage: 'make-decision', decision: 'rejected', reply: 'no', material_refs: ['prd.md'] }], unreadable: [] } });
    expect(rejected?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'missing' });
    const unreadable = read({ route: 'planning', subroute: 'planning', stage: 'make-decision', planningSteps: planningStepsFixture(), steps: planningSteps([6, 7, 8, 9, 10, 11]), originals: { confirmations: [], unreadable: [{ ref: 'quality/evidence/human-confirmations/broken.json', reason: 'invalid JSON' }] } });
    expect(unreadable?.items.find((item) => item.id === 'P-06')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
  });
});

function lightFixture({ gate = true, reviewStatus = 'available' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'workflowhub-route-items-'));
  roots.push(root);
  const taskPath = join(root, 'task');
  const refs = {
    gateRef: 'quality/evidence/gate-results/2026-10-03-001-gate.json',
    outputRef: 'quality/tests/2026-10-03-001-gate.output',
    reviewRef: 'quality/reviews/2026-10-03-001-review.json',
  };
  mkdirSync(join(taskPath, 'quality', 'evidence', 'gate-results'), { recursive: true });
  mkdirSync(join(taskPath, 'quality', 'tests'), { recursive: true });
  mkdirSync(join(taskPath, 'quality', 'reviews'), { recursive: true });
  const artifact = { task_id: 'route-items', stage: 'build-code', argv: ['npx', 'vitest', 'run'], cwd: taskPath, exit_code: 0, started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z', output_ref: refs.outputRef, baseline: '0'.repeat(40), head: '1'.repeat(40) };
  if (gate) writeFileSync(join(taskPath, refs.gateRef), JSON.stringify(artifact));
  writeFileSync(join(taskPath, refs.outputRef), 'ok\n');
  writeFileSync(join(taskPath, refs.reviewRef), JSON.stringify({ version: 'wh-review-result.v1', authoritative: false, task_id: 'task', stage: 'make-decision', review_scope: 'phase', subject_kind: 'phase', surface: 'code', review_kind: null, phase_id: 'P1', status: reviewStatus }));
  const claims = gate ? {
    task_id: 'route-items', required: true, status: 'pass',
    claims: { implemented: { status: 'pass', reasons: [], code: null }, verified: { status: 'pass', reasons: [], code: null } },
    claim_codes: { implemented: null, verified: null },
    gate: { ref: refs.gateRef, sha256: 'a'.repeat(64), exit_code: 0, head: '1'.repeat(40), baseline: '0'.repeat(40), workspace: { branch: 'task/workflowhub/route-items' }, workspace_sha256: 'b'.repeat(64), pending: null },
    material: { sha256: 'c'.repeat(64) },
    closeout: { status: 'pass', stage: 'build-code', envelope_ref: 'quality/evidence/handoff/build-code-handoff-envelope.json', gaps: [] },
  } : { task_id: 'route-items', required: false, status: 'not_required', claims: { implemented: { status: 'fail', reasons: ['not required'], code: 'GATE_NOT_CAPTURED' }, verified: { status: 'fail', reasons: ['not required'], code: 'GATE_NOT_CAPTURED' } }, claim_codes: { implemented: 'GATE_NOT_CAPTURED', verified: 'GATE_NOT_CAPTURED' }, gate: null, material: { sha256: 'c'.repeat(64) }, closeout: { status: 'not_started', envelope_ref: 'quality/evidence/handoff/build-code-handoff-envelope.json', gaps: [] } };
  return { root, taskPath, refs, claims };
}
const lightSteps = (state = 'completed', subroute = 'normal') => [
  { step_id: subroute === 'small' ? 6 : 10, step_slug: subroute === 'small' ? 'reflect-and-handoff' : 'step-10', stage: 'make-decision', source: `workflows/make-decision/flows/${subroute}/steps.json`, state },
  { step_id: subroute === 'small' ? 7 : 11, step_slug: subroute === 'small' ? 'closeout' : 'step-11', stage: 'make-decision', source: `workflows/make-decision/flows/${subroute}/steps.json`, state },
];

describe('T003 light item table reads existing light readers only', () => {
  it('ORACLE-ROUTE-ITEMS: not_required is not_applicable and never complete; pass without a concurrency carrier stays unknown/uncovered', () => {
    const f = lightFixture();
    const notRequired = read({
      route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath,
      steps: lightSteps(),
      claims: { ...f.claims, required: false, status: 'not_required' },
      quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef },
    });
    expect(notRequired?.items.find((item) => item.id === 'L-02')).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable', raw_result: 'not_required' });
    expect(notRequired?.items.find((item) => item.id === 'L-02').result).not.toBe('complete');
    const passed = read({
      route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath,
      steps: lightSteps(), claims: f.claims,
      quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef },
    });
    const runItem = passed?.items.find((item) => item.id === 'L-02');
    expect(runItem).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'CONCURRENCY_CARRIER_UNCOVERED', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(runItem.evidence_dimensions).toMatchObject({ identity: expect.objectContaining({ head: '1'.repeat(40) }), location: expect.objectContaining({ cwd: f.taskPath }), time: expect.objectContaining({ started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z' }) });
    // Removing one existing time dimension must not turn the item into complete.
    const gatePath = join(f.taskPath, f.refs.gateRef);
    const artifact = JSON.parse(readFileSync(gatePath, 'utf8'));
    delete artifact.started_at;
    writeFileSync(gatePath, JSON.stringify(artifact));
    const missingDimension = read({
      route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath,
      steps: lightSteps(), claims: f.claims,
      quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef },
    });
    expect(missingDimension?.items.find((item) => item.id === 'L-02')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(codes(missingDimension?.items.find((item) => item.id === 'L-02').gaps)).toContain('EVIDENCE_DIMENSION_MISSING');
  });

  it('ORACLE-ROUTE-ITEMS: failing claims keep missing/partial gaps and an unavailable reader stays unavailable', () => {
    const f = lightFixture();
    const failed = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, status: 'fail', claims: { implemented: { status: 'pass', reasons: [], code: null }, verified: { status: 'fail', reasons: ['exit 1'], code: 'GATE_VERIFIED_RED' } }, claim_codes: { implemented: null, verified: 'GATE_VERIFIED_RED' } }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } });
    expect(failed?.items.find((item) => item.id === 'L-02')).toMatchObject({ result: 'partial', gaps: [expect.objectContaining({ code: 'GATE_VERIFIED_RED', owner: expect.any(String) })] });
    const unavailable = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { status: 'unavailable', reason: 'claims reader failed' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } });
    expect(unavailable?.items.find((item) => item.id === 'L-02')).toMatchObject({ result: 'unavailable', coverage: 'uncovered' });
  });

  it('ORACLE-ROUTE-ITEMS: review facts are separate from verification and missing review files never complete', () => {
    const f = lightFixture();
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' } };
    expect(read({ ...base, quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef } })?.items.find((item) => item.id === 'L-03')).toMatchObject({ result: 'complete' });
    expect(read({ ...base, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } })?.items.find((item) => item.id === 'L-03')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    writeFileSync(join(f.taskPath, f.refs.reviewRef), JSON.stringify({ version: 'wh-review-result.v1', authoritative: false, task_id: 'task', stage: 'make-decision', review_scope: 'phase', subject_kind: 'phase', surface: 'code', review_kind: null, phase_id: 'P1', status: 'available-with-failures' }));
    expect(read({ ...base, quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef } })?.items.find((item) => item.id === 'L-03')).toMatchObject({ result: 'partial', gaps: [expect.objectContaining({ owner: expect.any(String), recovery_condition: expect.any(String) })] });
    rmSync(join(f.taskPath, f.refs.reviewRef));
    expect(read({ ...base, quality: { status: 'unknown', review_origin: 'conducted', review_result_ref: f.refs.reviewRef } })?.items.find((item) => item.id === 'L-03')).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
  });

  it('ORACLE-ROUTE-ITEMS: L-01 reads only the current subroute make-decision steps, never another stage or a skill row', () => {
    const f = lightFixture();
    const steps = [
      ...lightSteps('incomplete'),
      { step_id: 11, step_slug: 'build-code-11', stage: 'build-code', source: 'workflows/build-code/steps.json', state: 'completed' },
      { step_id: 12, step_slug: 'build-code-12', stage: 'build-code', source: 'workflows/build-code/steps.json', state: 'completed' },
      { step_id: null, step_slug: 'skill-row', stage: 'make-decision', source: 'workflows/make-decision/flows/normal/steps.json', state: 'completed' },
    ];
    const result = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps, claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } });
    const item = result?.items.find((entry) => entry.id === 'L-01');
    expect(item).toMatchObject({ result: 'missing' });
    expect(item.step_results.map((row) => row.step_id)).toEqual([10, 11]);
    expect(item.result).not.toBe('complete');
  });

  it('ORACLE-ROUTE-ITEMS: a legacy {value, reason} review reference shape still opens the existing review record', () => {
    const f = lightFixture();
    const result = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: { value: f.refs.reviewRef, reason: null } } });
    expect(result?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'complete' });
  });

  it('ORACLE-ROUTE-ITEMS: an unrelated make-decision confirmation without a close plan never completes L-04', () => {
    const f = lightFixture();
    const result = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, originals: { confirmations: [{ ref: 'ordinary', stage: 'make-decision', decision: 'confirmed', reply: 'ordinary decision', material_refs: ['spec.md'] }], authorizations: [], unreadable: [] }, planRef: null, operations: [] });
    expect(result?.items.find((entry) => entry.id === 'L-04')).toMatchObject({ result: 'not_applicable' });
    expect(result?.items.find((entry) => entry.id === 'L-04').result).not.toBe('complete');
  });

  it('ORACLE-ROUTE-ITEMS: a normal report with only current flow steps 8/9 names the missing required 10/11 steps instead of treating them as the close item', () => {
    const f = lightFixture();
    const steps = [
      { step_id: 8, step_slug: 'spec-analyze-consistency', stage: 'make-decision', source: 'workflows/make-decision/flows/normal/steps.json', state: 'completed' },
      { step_id: 9, step_slug: 'reflect-and-handoff', stage: 'make-decision', source: 'workflows/make-decision/flows/normal/steps.json', state: 'completed' },
      { step_id: 11, step_slug: 'build-code-11', stage: 'build-code', source: 'workflows/build-code/steps.json', state: 'completed' },
    ];
    const result = read({ route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps, claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } });
    const item = result?.items.find((entry) => entry.id === 'L-01');
    expect(item).toMatchObject({ result: 'missing' });
    expect(item.gaps.some((gap) => /必需步骤 10/.test(gap.message))).toBe(true);
    expect(item.result).not.toBe('complete');
  });

  it('ORACLE-ROUTE-ITEMS: light native execution receipts are read, and a failing receipt stays missing', () => {
    const f = lightFixture();
    const outRef = 'quality/tests/native.output';
    writeFileSync(join(f.taskPath, outRef), 'ok\n');
    const receipt = (exit, started_at = '2026-10-03T01:00:00Z') => ({ argv: ['node', '--test'], cwd: f.taskPath, exit_code: exit, started_at, ended_at: new Date(Date.parse(started_at) + 60000).toISOString().replace('.000Z', 'Z'), output_ref: outRef, task_id: 'task' });
    writeFileSync(join(f.taskPath, 'quality/tests/native.json'), JSON.stringify(receipt(0)));
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } };
    const good = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(good).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(codes(good.gaps)).toEqual(expect.arrayContaining(['CONCURRENCY_CARRIER_UNCOVERED']));
    expect(good.evidence_dimensions).toMatchObject({ time: expect.objectContaining({ started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z' }), output: expect.objectContaining({ readable: true }) });
    writeFileSync(join(f.taskPath, 'quality/tests/native.json'), JSON.stringify(receipt(1)));
    expect(read(base)?.items.find((entry) => entry.id === 'L-02')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'LIGHT_RECEIPT_FAILED' })] });
  });

  it('ORACLE-ROUTE-ITEMS: unrelated or foreign-task failing receipts do not decide L-02, and a superseded failure stays history', () => {
    const f = lightFixture();
    const outRef = 'quality/tests/native.output';
    writeFileSync(join(f.taskPath, outRef), 'ok\n');
    const make = (name, value) => writeFileSync(join(f.taskPath, 'quality/tests', name), JSON.stringify(value));
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } };
    const testReceipt = (exit, started_at) => ({ argv: ['node', '--test'], cwd: f.taskPath, exit_code: exit, started_at, ended_at: started_at, output_ref: outRef, task_id: 'task' });
    // An older failure of the same surface plus a newer pass: current result uses the latest only.
    make('old-failed.json', testReceipt(1, '2026-10-03T01:00:00Z'));
    make('native.json', testReceipt(0, '2026-10-03T03:00:00Z'));
    // Unrelated command failure and a foreign-task failure are not applicable receipts.
    make('unrelated.json', { argv: ['git', 'status'], cwd: f.taskPath, exit_code: 1, started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z', output_ref: outRef, task_id: 'task' });
    make('foreign.json', { ...testReceipt(1, '2026-10-03T04:00:00Z'), task_id: 'another-task' });
    const item = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(item).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(codes(item.gaps)).toEqual(expect.arrayContaining(['CONCURRENCY_CARRIER_UNCOVERED']));
    expect(item.receipt_selection.history).toEqual(expect.arrayContaining([expect.objectContaining({ ref: 'quality/tests/old-failed.json', reason: 'superseded-by-later-command-receipt', exit_code: 1 })]));
    expect(item.receipt_selection.ignored).toEqual(expect.arrayContaining([
      expect.objectContaining({ ref: 'quality/tests/unrelated.json', reason: 'not-a-test-verification-command' }),
      expect.objectContaining({ ref: 'quality/tests/foreign.json', reason: 'foreign-task-id' }),
    ]));
    expect(item.result).not.toBe('missing');
  });

  it('ORACLE-ROUTE-ITEMS: a failure before the current stage window stays history and never permanently makes L-02 missing', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'workflowhub-route-window-')));
    roots.push(root);
    const taskPath = join(root, 'Projects', 'workflowhub', 'tasks', 'window-task');
    mkdirSync(join(taskPath, 'quality', 'tests'), { recursive: true });
    writeFileSync(join(taskPath, 'quality/tests/native.output'), 'old\n');
    writeFileSync(join(taskPath, 'task.json'), JSON.stringify({ schema_version: '1.0.0', project_name: 'workflowhub', task_id: 'window-task', created_at: '2026-10-03T00:00:00Z', target_repo_root: root, record_model: 'vnext-single-write', activation_cohort: 'post' }) + '\n');
    writeFileSync(join(taskPath, 'facts.jsonl'), JSON.stringify({ task_id: 'window-task', record_kind: 'stage', stage: 'make-decision', source: 'owned-test', created_at: '2026-10-03T02:00:00Z' }) + '\n');
    const oldFailure = { argv: ['node', '--test'], cwd: taskPath, exit_code: 1, started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z', output_ref: 'quality/tests/native.output', task_id: 'window-task' };
    writeFileSync(join(taskPath, 'quality/tests/old-failed.json'), JSON.stringify(oldFailure));
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath, steps: lightSteps(), claims: { status: 'not_required', required: false, claims: {}, claim_codes: {}, gate: null, material: {}, closeout: { status: 'not_started' } }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } };
    const historyOnly = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(historyOnly).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable', raw_result: 'not_required' });
    expect(historyOnly.receipt_selection.history).toEqual(expect.arrayContaining([expect.objectContaining({ ref: 'quality/tests/old-failed.json', reason: 'before-stage-window' })]));
    expect(historyOnly.result).not.toBe('missing');
    writeFileSync(join(taskPath, 'quality/tests/current.json'), JSON.stringify({ ...oldFailure, exit_code: 0, started_at: '2026-10-03T03:00:00Z', ended_at: '2026-10-03T03:01:00Z' }));
    const current = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(current).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(codes(current.gaps)).toEqual(expect.arrayContaining(['CONCURRENCY_CARRIER_UNCOVERED']));
  });

  it('ORACLE-ROUTE-ITEMS: same confirmation and branch with a different HEAD never completes L-04', () => {
    const f = lightFixture();
    const planRef = join(f.taskPath, 'quality/evidence/close/2026-10-03-001-close-plan.json');
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, planRef, operations: ['commit', 'merge'], originals: { confirmations: [{ ref: 'c1', decision: 'confirmed', reply: 'approve', material_refs: [planRef], covers_plan: true }], authorizations: [{ ref: 'a1', operation: 'commit', branch: 'task/workflowhub/task', head: '1'.repeat(40), confirmation_ref: 'c1' }, { ref: 'a2', operation: 'merge', branch: 'main', head: '2'.repeat(40), confirmation_ref: 'c1' }], unreadable: [], plan: { task_branch: 'task/workflowhub/task', target_branch: 'main', source_head: '1'.repeat(40), target_head: '2'.repeat(40) }, step_heads: { task: [], target: [] } } };
    expect(read(base)?.items.find((entry) => entry.id === 'L-04')).toMatchObject({ result: 'complete', coverage: 'covered' });
    const wrongHead = { ...base, originals: { ...base.originals, authorizations: base.originals.authorizations.map((grant) => ({ ...grant, head: 'f'.repeat(40) })) } };
    const item = read(wrongHead)?.items.find((entry) => entry.id === 'L-04');
    expect(item).toMatchObject({ result: 'partial' });
    expect(codes(item.gaps)).toContain('AUTHORIZATION_HEAD_MISMATCH');
    expect(item.result).not.toBe('complete');
  });

  it('ORACLE-ROUTE-ITEMS: confirmation/authorization originals are observable and light handoff stays uncovered', () => {
    const f = lightFixture();
    const planRef = join(f.taskPath, 'quality/evidence/close/2026-10-03-001-close-plan.json');
    const operations = ['commit', 'merge'];
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, planRef, operations };
    const covering = { confirmations: [{ ref: 'c1', decision: 'confirmed', reply: 'approve', material_refs: [planRef], covers_plan: true }], authorizations: [{ ref: 'a1', operation: 'commit', confirmation_ref: 'c1' }, { ref: 'a2', operation: 'merge', confirmation_ref: 'c1' }], unreadable: [] };
    const complete = read({ ...base, originals: covering });
    expect(complete?.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'complete', coverage: 'covered' });
    expect(resolveActionState(complete.items.find((item) => item.id === 'L-04').action, { plan_ref: planRef, operations, ...covering })).toBe('allowed');
    const missing = read({ ...base, originals: { confirmations: [], authorizations: [], unreadable: [] } });
    expect(missing?.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'CONFIRMATION_MISSING', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(resolveActionState(missing.items.find((item) => item.id === 'L-04').action, { plan_ref: planRef, operations, confirmations: [], authorizations: [], unreadable: [] })).toBe('waiting');
    const narrowed = read({ ...base, originals: { confirmations: covering.confirmations, authorizations: [covering.authorizations[0]], unreadable: [] } });
    expect(narrowed?.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'partial', gaps: [expect.objectContaining({ code: 'AUTHORIZATION_NARROWED' })] });
    const unreadable = read({ ...base, originals: { confirmations: [], authorizations: [], unreadable: [{ ref: 'broken.json', reason: 'invalid JSON' }] } });
    expect(unreadable?.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'unavailable', coverage: 'uncovered' });
    const notApplicable = read({ ...base, planRef: null, operations: [], originals: { confirmations: [], authorizations: [], unreadable: [] } });
    expect(notApplicable?.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable' });
    expect(complete?.items.find((item) => item.id === 'L-05')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'LIGHT_HANDOFF_UNCOVERED', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(complete?.route).toBe('light');
    expect(complete?.items.map((item) => item.id)).toEqual(['L-01', 'L-02', 'L-03', 'L-04', 'L-05']);
    expect(complete?.state).toBe('partial');
  });
});

describe('T003 round2 L-02/L-03/L-04 receipt and review validation', () => {
  it('ORACLE-ROUTE-ITEMS: a damaged or incomplete light receipt is invalid, not not_applicable', () => {
    const f = lightFixture();
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } };
    writeFileSync(join(f.taskPath, 'quality/tests/broken.json'), '{broken');
    const broken = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(broken).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'LIGHT_RECEIPT_INVALID', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(broken.result).not.toBe('not_applicable');
    expect(broken.receipt_selection.invalid).toEqual([expect.objectContaining({ ref: 'quality/tests/broken.json', reason: 'invalid-json' })]);
    rmSync(join(f.taskPath, 'quality/tests/broken.json'));
    writeFileSync(join(f.taskPath, 'quality/tests/missing-cwd.json'), JSON.stringify({ argv: ['node', '--test'], exit_code: 0, started_at: '2026-10-03T01:00:00Z', ended_at: '2026-10-03T01:01:00Z', output_ref: 'quality/tests/native.output', task_id: 'task' }));
    const missing = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(missing).toMatchObject({ result: 'unknown', gaps: [expect.objectContaining({ code: 'LIGHT_RECEIPT_INVALID' })] });
    expect(missing.result).not.toBe('not_applicable');
  });

  it('ORACLE-ROUTE-ITEMS: direction/document or replaced review originals never complete L-03', () => {
    const f = lightFixture();
    const record = JSON.parse(readFileSync(join(f.taskPath, f.refs.reviewRef), 'utf8'));
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef } };
    expect(read(base)?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'complete' });
    writeFileSync(join(f.taskPath, f.refs.reviewRef), JSON.stringify({ ...record, surface: 'document' }));
    expect(read(base)?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'REVIEW_FACT_INVALID' })] });
    writeFileSync(join(f.taskPath, f.refs.reviewRef), JSON.stringify({ ...record, review_scope: null }));
    expect(read(base)?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'REVIEW_FACT_INVALID' })] });
    writeFileSync(join(f.taskPath, f.refs.reviewRef), JSON.stringify({ ...record, task_id: 'another-task' }));
    expect(read(base)?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'REVIEW_FACT_INVALID' })] });
    writeFileSync(join(f.taskPath, f.refs.reviewRef), JSON.stringify(record));
    const wrongSha = { ...base, quality: { ...base.quality, review_result_ref: { ref: f.refs.reviewRef, sha256: '0'.repeat(64) } } };
    expect(read(wrongSha)?.items.find((entry) => entry.id === 'L-03')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'REVIEW_FACT_SHA_MISMATCH' })] });
  });

  it('ORACLE-ROUTE-ITEMS: a historical rejected confirmation for another plan does not keep L-04 partial', () => {
    const f = lightFixture();
    const planRef = join(f.taskPath, 'quality/evidence/close/2026-10-03-001-close-plan.json');
    const originals = {
      confirmations: [
        { ref: 'current', stage: 'make-decision', decision: 'confirmed', reply: 'approve', material_refs: [planRef], covers_plan: true },
        { ref: 'old', stage: 'make-decision', decision: 'rejected', reply: 'no', material_refs: ['/tmp/other-plan.json'] },
      ],
      authorizations: [
        { ref: 'a1', operation: 'commit', branch: 'task/workflowhub/task', head: '1'.repeat(40), confirmation_ref: 'current' },
        { ref: 'a2', operation: 'merge', branch: 'main', head: '2'.repeat(40), confirmation_ref: 'current' },
      ],
      unreadable: [],
    };
    const base = {
      route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(),
      claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null },
      planRef, operations: ['commit', 'merge'], originals: { ...originals, plan: { task_branch: 'task/workflowhub/task', target_branch: 'main', source_head: '1'.repeat(40), target_head: '2'.repeat(40) } },
    };
    expect(read(base)?.items.find((entry) => entry.id === 'L-04')).toMatchObject({ result: 'complete' });
    const samePlanRejected = { ...base, originals: { ...base.originals, confirmations: [...originals.confirmations, { ref: 'rej', decision: 'rejected', reply: 'no', material_refs: [planRef] }] } };
    expect(read(samePlanRejected)?.items.find((entry) => entry.id === 'L-04')).toMatchObject({ result: 'partial' });
  });

  it('ORACLE-ROUTE-ITEMS: only rejected planning confirmations for current planning materials make P-06 partial', () => {
    const f = lightFixture();
    const base = { route: 'planning', subroute: 'planning', stage: 'make-decision', taskPath: f.taskPath, planningSteps: planningStepsFixture(), steps: [] };
    const confirmed = { ref: 'c', stage: 'make-decision', decision: 'confirmed', reply: 'approve', material_refs: ['prd.md'] };
    const unrelatedRejected = { ref: 'old', stage: 'make-decision', decision: 'rejected', reply: 'no', material_refs: ['quality/reviews/old-direction.json'] };
    expect(read({ ...base, originals: { confirmations: [confirmed, unrelatedRejected], unreadable: [] } })?.items.find((entry) => entry.id === 'P-06')).toMatchObject({ result: 'complete' });
    const sameMaterialRejected = { ref: 'rej', stage: 'make-decision', decision: 'rejected', reply: 'no', material_refs: ['prd.md'] };
    expect(read({ ...base, originals: { confirmations: [confirmed, sameMaterialRejected], unreadable: [] } })?.items.find((entry) => entry.id === 'P-06')).toMatchObject({ result: 'partial' });
  });

  it('ORACLE-ROUTE-ITEMS: stage window upper bound and covering green receipts separate RED/history from current failures', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'workflowhub-route-window2-')));
    roots.push(root);
    const taskPath = join(root, 'Projects', 'workflowhub', 'tasks', 'window2-task');
    mkdirSync(join(taskPath, 'quality', 'tests'), { recursive: true });
    writeFileSync(join(taskPath, 'task.json'), JSON.stringify({ schema_version: '1.0.0', project_name: 'workflowhub', task_id: 'window2-task', created_at: '2026-10-03T00:00:00Z', target_repo_root: root, record_model: 'vnext-single-write', activation_cohort: 'post' }) + '\n');
    writeFileSync(join(taskPath, 'quality/tests/native.output'), 'ok\n');
    writeFileSync(join(taskPath, 'facts.jsonl'), [
      { task_id: 'window2-task', record_kind: 'stage', stage: 'make-decision', source: 'owned-test', created_at: '2026-10-03T02:00:00Z' },
      { task_id: 'window2-task', record_kind: 'stage', stage: 'build-code', source: 'owned-test', created_at: '2026-10-03T05:00:00Z' },
    ].map((row) => JSON.stringify(row)).join('\n') + '\n');
    const receipt = (argv, exit, started) => ({ argv, cwd: taskPath, exit_code: exit, started_at: started, ended_at: new Date(Date.parse(started) + 60000).toISOString().replace('.000Z', 'Z'), output_ref: 'quality/tests/native.output', task_id: 'window2-task' });
    writeFileSync(join(taskPath, 'quality/tests/red.json'), JSON.stringify(receipt(['npx', '--no-install', 'vitest', 'run', 'tests/contract/a.test.mjs'], 1, '2026-10-03T03:00:00Z')));
    writeFileSync(join(taskPath, 'quality/tests/green.json'), JSON.stringify(receipt(['npx', '--no-install', 'vitest', 'run', 'tests/contract/a.test.mjs', 'tests/contract/b.test.mjs'], 0, '2026-10-03T04:00:00Z')));
    writeFileSync(join(taskPath, 'quality/tests/late.json'), JSON.stringify(receipt(['npx', '--no-install', 'vitest', 'run', 'tests/contract/c.test.mjs'], 1, '2026-10-03T06:00:00Z')));
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath, steps: lightSteps(), claims: { status: 'not_required', required: false, claims: {}, claim_codes: {}, gate: null, material: {}, closeout: { status: 'not_started' } }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null } };
    const item = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(item).toMatchObject({ result: 'unknown', coverage: 'uncovered' });
    expect(codes(item.gaps)).toEqual(expect.arrayContaining(['CONCURRENCY_CARRIER_UNCOVERED']));
    expect(item.receipt_selection.history).toEqual(expect.arrayContaining([
      expect.objectContaining({ ref: 'quality/tests/red.json', reason: 'superseded-by-covering-green-receipt' }),
      expect.objectContaining({ ref: 'quality/tests/late.json', reason: 'after-stage-window' }),
    ]));
    writeFileSync(join(taskPath, 'quality/tests/current-fail.json'), JSON.stringify(receipt(['npx', '--no-install', 'vitest', 'run', 'tests/contract/d.test.mjs'], 1, '2026-10-03T04:30:00Z')));
    const failed = read(base)?.items.find((entry) => entry.id === 'L-02');
    expect(failed).toMatchObject({ result: 'missing', coverage: 'covered' });
    const failedGap = failed.gaps.find((gap) => gap.code === 'LIGHT_RECEIPT_FAILED');
    expect(failedGap.message).toContain('current-fail.json');
    expect(failedGap.message).not.toContain('red.json');
    expect(failedGap.message).not.toContain('late.json');
  });

  it('ORACLE-ROUTE-ITEMS: source_refs are portable relative originals, not host absolute paths or directories', () => {
    const f = lightFixture();
    const planRef = join(f.taskPath, 'quality/evidence/close/2026-10-03-001-close-plan.json');
    const result = read({
      route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(),
      claims: { ...f.claims, required: false, status: 'not_required' },
      quality: { status: 'incomplete', review_origin: 'conducted', review_result_ref: f.refs.reviewRef },
      planRef, operations: ['commit'], originals: { confirmations: [{ ref: 'c', decision: 'confirmed', reply: 'ok', material_refs: [planRef], covers_plan: true }], authorizations: [{ ref: 'a', operation: 'commit', confirmation_ref: 'c' }], unreadable: [] },
    });
    expect(result).toBeTruthy();
    const l04 = result.items.find((entry) => entry.id === 'L-04');
    expect(l04.source_refs).toContain('quality/evidence/close/2026-10-03-001-close-plan.json');
    for (const item of result.items) for (const ref of item.source_refs) {
      expect(ref.startsWith('/'), ref).toBe(false);
      expect(ref.endsWith('/'), ref).toBe(false);
    }
    for (const ref of result.source_refs) {
      expect(ref.startsWith('/'), ref).toBe(false);
      expect(ref.endsWith('/'), ref).toBe(false);
    }
  });
});

describe('T003 round3 L-04 reader failure and whole-confirmation coverage', () => {
  it('ORACLE-ROUTE-ITEMS: reader failure/absence is unknown, never not_applicable; only a successful empty read is not_applicable (OCR-037-09)', () => {
    const f = lightFixture();
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, planRef: null, operations: [] };
    const noOriginals = read({ ...base, originals: null })?.items.find((entry) => entry.id === 'L-04');
    expect(noOriginals).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'CONFIRMATION_READER_UNAVAILABLE', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(noOriginals.result).not.toBe('not_applicable');
    const emptyOriginals = read({ ...base, originals: {} })?.items.find((entry) => entry.id === 'L-04');
    expect(emptyOriginals).toMatchObject({ result: 'unknown', gaps: [expect.objectContaining({ code: 'CONFIRMATION_READER_UNAVAILABLE' })] });
    const noPlanOrAuth = read({ ...base, originals: { confirmations: [], authorizations: [], unreadable: [] } })?.items.find((entry) => entry.id === 'L-04');
    expect(noPlanOrAuth).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable' });
    const unreadable = read({ ...base, originals: { confirmations: [], authorizations: [], unreadable: [{ ref: 'quality/evidence/human-confirmations/broken.json', reason: 'invalid JSON' }] } })?.items.find((entry) => entry.id === 'L-04');
    expect(unreadable).toMatchObject({ result: 'unavailable', coverage: 'uncovered' });
  });

  it('ORACLE-ROUTE-ITEMS: two confirmations each covering part of the set never complete the group; one full confirmation does (OCR-037-13)', () => {
    const f = lightFixture();
    const planRef = join(f.taskPath, 'quality/evidence/close/2026-10-03-001-close-plan.json');
    const planInfo = { task_branch: 'task/workflowhub/task', target_branch: 'main', source_head: '1'.repeat(40), target_head: '2'.repeat(40) };
    const base = { route: 'light', subroute: 'normal', stage: 'make-decision', taskPath: f.taskPath, steps: lightSteps(), claims: { ...f.claims, required: false, status: 'not_required' }, quality: { status: 'unknown', review_origin: 'not_run', review_result_ref: null }, planRef, operations: ['commit', 'merge'], originals: { plan: planInfo, unreadable: [] } };
    const confirmation = (ref) => ({ ref, decision: 'confirmed', reply: 'approve', material_refs: [planRef], covers_plan: true });
    const commitGrant = { ref: 'a1', operation: 'commit', branch: 'task/workflowhub/task', head: '1'.repeat(40), confirmation_ref: 'c1' };
    const mergeGrant = { ref: 'a2', operation: 'merge', branch: 'main', head: '2'.repeat(40), confirmation_ref: 'c2' };
    const split = read({ ...base, originals: { ...base.originals, confirmations: [confirmation('c1'), confirmation('c2')], authorizations: [commitGrant, mergeGrant] } })?.items.find((entry) => entry.id === 'L-04');
    expect(split.result).not.toBe('complete');
    expect(split.gaps.map((gap) => gap.code)).toEqual(expect.arrayContaining(['AUTHORIZATION_NARROWED']));
    expect(split.gaps.every((gap) => /同一确认/.test(gap.message))).toBe(true);
    const full = read({ ...base, originals: { ...base.originals, confirmations: [confirmation('c1')], authorizations: [commitGrant, { ...mergeGrant, confirmation_ref: 'c1' }] } })?.items.find((entry) => entry.id === 'L-04');
    expect(full).toMatchObject({ result: 'complete', coverage: 'covered' });
  });
});
