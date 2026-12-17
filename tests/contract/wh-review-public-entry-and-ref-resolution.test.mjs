// C01 frozen oracle: public ref-resolution is existing behavior (GUARD); method clarity is document TARGET.
// Synthetic provider observes the real public seam. No real review/provider/network is executed.
import { afterEach, expect, test, vi } from 'vitest';
const fakeHost = vi.hoisted(() => ({ trusted: null }));
vi.mock('../../skills/wh-review/scripts/third-review-host-config.mjs', async importOriginal => ({
  ...await importOriginal(),
  loadTrustedThirdReviewConfig: () => { if (!fakeHost.trusted) throw new Error('test host fixture missing'); return fakeHost.trusted; },
}));
import { ReviewProviderClient } from '../../skills/wh-review/scripts/review-provider-client.mjs';
import * as ocrAdapter from '../../runtime/review/ocr-delegation-adapter.mjs';
import { createSimpleReviewPacket, serializeProviderInput, rehydrateProviderInput, runSimpleReview } from '../../skills/wh-review/scripts/simple-review-runner.mjs';
import { redactProviderHostPaths } from '../../runtime/review/provider-material-projection.mjs';
import { writeStageRow } from '../../runtime/task/task-store.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stageRuntimeCliMain } from '../../tools/cli/stage-runtime.mjs';
import { runReviewRecovery } from '../../skills/wh-review/scripts/wh-review-cli.mjs';
import { buildReviewMaterials } from '../../skills/wh-review/scripts/review-materials.mjs';
const roots = [];
const originalTaskDir = process.env.WORKFLOWHUB_TASK_DIR;
const hash = text => createHash('sha256').update(text).digest('hex');
const environment = () => {
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  for (const key of Object.keys(env)) if (key.startsWith('GIT_') && !['GIT_CONFIG_GLOBAL', 'GIT_CONFIG_SYSTEM', 'GIT_CONFIG_NOSYSTEM'].includes(key)) delete env[key];
  return env;
};
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: environment(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
afterEach(() => { vi.restoreAllMocks(); fakeHost.trusted = null; for (const path of roots.splice(0)) {
  // Cleanup only a verified absolute temporary root created by this test.
  if (!path.startsWith(realpathSync(tmpdir()) + '/c01-public-ref-')) throw new Error('unexpected fixture cleanup path');
  rmSync(path, { recursive: true, force: true });
} if (originalTaskDir === undefined) delete process.env.WORKFLOWHUB_TASK_DIR; else process.env.WORKFLOWHUB_TASK_DIR = originalTaskDir; });
function fixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'c01-public-ref-'))); roots.push(root);
  const repo = join(root, 'repo'), work = join(root, 'worktree'), task = join(root, 'Projects', 'workflowhub', 'tasks', 'c01-ref-fixture');
  process.env.WORKFLOWHUB_TASK_DIR = root;
  mkdirSync(repo); mkdirSync(task, { recursive: true }); mkdirSync(join(root, 'hooks'));
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'user.name', 'Owned C01 oracle'); git(repo, 'config', 'user.email', 'oracle@example.invalid'); git(repo, 'config', 'commit.gpgsign', 'false'); git(repo, 'config', 'core.hooksPath', join(root, 'hooks'));
  writeFileSync(join(repo, 'material.md'), 'CURRENT ACTUAL MATERIAL BYTES\n'); git(repo, 'add', 'material.md'); git(repo, 'commit', '-qm', 'owned baseline'); git(repo, 'worktree', 'add', '-q', '-b', 'task/workflowhub/c01-ref-fixture', work, 'main');
  writeFileSync(join(task, 'task.json'), JSON.stringify({ schema_version: '1.0.0', project_name: 'workflowhub', task_id: 'c01-ref-fixture', target_repo_root: repo, workspace_mode: 'existing', workspace_root: work, activation_cohort: 'post', record_model: 'vnext-single-write', inputs: {} }));
  writeFileSync(join(task, 'facts.jsonl'), ''); mkdirSync(join(task, 'quality', 'evidence'), { recursive: true });
  const request = { stage: 'make-decision', review_track: 'detail', surface: 'document', materials: { raw_requirement: { ref: 'material.md', sha256: hash('CURRENT ACTUAL MATERIAL BYTES\n') }, approved_direction: 'owned direction' } };
  const input = join(task, 'quality', 'evidence', 'request.json');
  const save = () => writeFileSync(input, JSON.stringify({ request })); save();
  const argv = ['review', '--action=record', '--stage=make-decision', '--project=workflowhub', '--task=c01-ref-fixture', `--task-path=${task}`, '--input=quality/evidence/request.json'];
  return { root, repo, work, task, request, save, argv };
}
function unavailable(req) { return { status: 'unavailable', stage: req.stage, review_track: req.review_track ?? null, review_kind: req.review_kind ?? null, review_scope: req.review_scope ?? null, subject_kind: 'document', phase_id: null, provider_results: [], findings: [], error: { code: 'OWNED_OBSERVER_ONLY', message: 'Synthetic interface observation; not provider quality' } }; }
test('GUARD ORACLE-C01-PUBLIC-REF public owner resolves top-level worktree and task evidence refs before dispatch', async () => {
  const f = fixture(); writeFileSync(join(f.task, 'quality', 'evidence', 'owned.md'), 'TASK EVIDENCE BYTES\n');
  f.request.materials.context_map = { ref: 'quality/evidence/owned.md', sha256: hash('TASK EVIDENCE BYTES\n') }; f.save();
  let observed, calls = 0;
  const record = await stageRuntimeCliMain(f.argv, { cwd: f.work, services: { runReviewRound: async req => { calls++; observed = req; return unavailable(req); } } });
  expect(calls).toBe(1); expect(observed.materials.raw_requirement).toBe('CURRENT ACTUAL MATERIAL BYTES\n'); expect(observed.materials.context_map).toBe('TASK EVIDENCE BYTES\n'); expect(observed.activation_cohort).toBe('post');
  const stageRow = JSON.parse(readFileSync(join(f.task, 'facts.jsonl'), 'utf8').trim());
  expect(stageRow).toMatchObject({ stage: 'make-decision', review_origin: 'conducted', review_result_ref: record.result_ref });
  expect(JSON.parse(readFileSync(record.path, 'utf8')).status).toBe('unavailable');
});
test('GUARD ORACLE-C01-PUBLIC-REF hash mismatch rejects before any provider dispatch', async () => {
  const f = fixture(); f.request.materials.raw_requirement.sha256 = '0'.repeat(64); f.save(); let calls = 0;
  await expect(stageRuntimeCliMain(f.argv, { cwd: f.work, services: { runReviewRound: async req => { calls++; return unavailable(req); } } })).rejects.toThrow(/sha256 mismatch/);
  expect(calls).toBe(0);
});
test('GUARD ORACLE-C01-PUBLIC-REF nonauthenticated current worktree is rejected before dispatch', async () => {
  const f = fixture(); let calls = 0;
  await expect(stageRuntimeCliMain(f.argv, { cwd: f.repo, services: { runReviewRound: async req => { calls++; return unavailable(req); } } })).rejects.toThrow(/CURRENT_WORKTREE_MISMATCH/);
  expect(calls).toBe(0); expect(existsSync(join(f.task, 'quality', 'reviews'))).toBe(false);
});
test('GUARD ORACLE-C01-PUBLIC-REF nested phase refs are not recursively resolved', async () => {
  const f = fixture(), nested = { 'phases/P1-结果.md': { ref: 'missing-phase.md', sha256: '1'.repeat(64) } };
  f.request.materials.context_map = nested; f.save(); let observed;
  await stageRuntimeCliMain(f.argv, { cwd: f.work, services: { runReviewRound: async req => { observed = req.materials.context_map; return unavailable(req); } } });
  expect(observed).toEqual(nested);
});
test('GUARD ORACLE-C01-PUBLIC-REF bare seam refuses a top-level ref instead of serializing it as delivered bytes', async () => {
  const f = fixture(); let calls = 0;
  await expect(runReviewRecovery({ stage: 'make-decision', review_track: 'detail', materials: { raw_requirement: f.request.materials.raw_requirement, approved_direction: 'owned direction' } }, { runRound: async req => { calls++; return unavailable(req); } }))
    .rejects.toMatchObject({ code: 'MATERIAL_MISSING' });
  expect(calls).toBe(0);
  // The same descriptor through the public owner becomes real bytes; the
  // public-owner resolution cases above already assert that seam directly.
});
// Regression oracle: original 070 public unit request failed with MATERIAL_MISSING
// decision_baseline before dispatch (025). Fake host/transport below never runs a model.
function unitMaterials() {
  if (process.env.UNIT_REVIEW_REPLAY_FILE) return JSON.parse(readFileSync(process.env.UNIT_REVIEW_REPLAY_FILE, 'utf8')).request.materials;
  return { unit: 'card', unit_material: '# Phase P1 — one result\n', intent_translation: 'Honor the chosen route.', source_refs: ['spec.md#route'], context_packet: { goal: 'Review this one card', evidence: ['spec.md#route'] } };
}
function fakeTrustedTransport(f, receive, member = {}, groupFields = {}) {
  const providers = ['kimi/first', 'pi/second', 'antigravity/third', 'codex/fourth', 'antigravity/fifth'];
  const config = join(f.root, 'fake-broker.json');
  writeFileSync(config, JSON.stringify({ version: 4, tiers: [providers], providers: Object.fromEntries(providers.map((p, i) => [p, { enabled: true, source_id: `fake-source-${i}`, model: `fake-model-${i}` }])) }));
  const attachmentRoot = join(f.root, 'packets'); mkdirSync(attachmentRoot);
  fakeHost.trusted = { config, attachmentRoot, command: ['FAKE-NEVER-SPAWN'], whReview: { version: 2, stages: { direction: { initial: providers, mode: 'single_round' }, detail: { initial: providers, mode: 'single_round' }, 'spec-maker': { initial: providers, mode: 'single_round' } } } };
  vi.spyOn(ReviewProviderClient.prototype, 'startManaged').mockImplementation(async function(request) {
    receive(request);
    return { state: 'terminal', runtime_id: 'fake-runtime', group: { runtime_id: 'fake-runtime', material_id: request.materials.materialId, outcome: 'completed', ...groupFields, providers: request.providers.map(provider => ({ provider, status: 'completed', output: '{"findings":[]}', error: null, usage: null, timing: null, ...member })) } };
  });
  return { providers, attachmentRoot };
}
test.each(['card', 'spec-maker'])('UNIT-FINDING %s keeps a real nonempty evidence-bound unit opinion without a stage lens', async unit => {
  const f=fixture();f.request.stage='make-decision';f.request.review_track='detail';
  const body=unit==='spec-maker'?{spec:'No recovery owner is declared.',phase_authorities:{'phases/P1.md':'# Phase P1\nComplete current phase'},phase_index:'## Execution Index\n| phase | authority ref |\n| --- | --- |\n| P1 | phases/P1.md |\n'}:'# Package boundary\nNo recovery owner is declared.';
  f.request.materials={...unitMaterials(),unit,unit_material:body};f.save();
  const finding={severity:'minor',path:`materials/01-unit_material.${typeof body==='string'?'md':'json'}`,line:2,issue:'A failed dependency has no recovery owner.',recommendation:'Name the consumer and recovery condition.',evidence_kind:'direct',evidence:'`No recovery owner is declared.`'};
  const {providers}=fakeTrustedTransport(f,()=>{},{output:JSON.stringify({findings:[finding]})});fakeHost.trusted.whReview.stages['detail']={initial:providers,mode:'single_round'};fakeHost.trusted.whReview.stages['direction']={initial:providers,mode:'single_round'};
  const saved=await stageRuntimeCliMain(f.argv.map(a=>a==='--stage=make-decision'?'--stage=make-decision':a),{cwd:f.work});const result=JSON.parse(readFileSync(saved.path,'utf8'));
  expect(result.status,JSON.stringify(result.error)).toBe('available');expect(result.findings).toHaveLength(5);expect(result.provider_results.every(p=>p.parse_outcome==='ok')).toBe(true);expect(readFileSync(join(f.task,'facts.jsonl'),'utf8')).toBe('');
});
test('UNIT-CODE bare document runner refuses run-phase before loading any provider route', async () => {
  let loads = 0;
  const result = await runSimpleReview({ stage: 'build-code', review_scope: 'phase', materials: { unit: 'run-phase', approved_spec: 'current code spec', acceptance_criteria: 'AC-1', test_evidence: 'test original' } }, { loadConfig: () => { loads++; throw new Error('must not load a document route'); } });
  expect(result.error.code).toBe('ROUTE_UNAVAILABLE'); expect(result.dispatch_state).toBe('blocked_before_dispatch'); expect(loads).toBe(0);
});
test('UNIT-CODE run-phase retains the existing OCR executor and cannot enter the document provider group', async () => {
  const f = fixture(); f.request.stage = 'build-code'; f.request.review_track = null;
  f.request.materials = { unit: 'run-phase', approved_spec: 'Current accepted code behavior', acceptance_criteria: 'AC-1 actual code route', test_evidence: 'Controlled existing evidence' }; f.save();
  vi.spyOn(ocrAdapter, 'detectOcr').mockReturnValue({ status: 'not_installed', reason: 'controlled fixture: OCR executable absent', detected_by: 'controlled test' });
  let documentCalls = 0;
  const saved = await stageRuntimeCliMain(f.argv.map(arg => arg === '--stage=make-decision' ? '--stage=build-code' : arg), { cwd: f.work, services: { runReviewRound: async req => { documentCalls++; return unavailable(req); } } });
  const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(documentCalls).toBe(0); expect(result.executor).toBe('ocr'); expect(result.error.code).toBe('OCR_NOT_INSTALLED');
  expect(result.surface).toBe('code'); expect(result.review_scope).toBe('phase'); expect(result.unit).toBe('run-phase');
  expect(readFileSync(join(f.task, 'facts.jsonl'), 'utf8')).toBe('');
});
test.each(['spec-prd', 'spec-maker'])('UNIT-GLOBAL %s delivers the complete author artifact as one group without publishing a whole-stage row', async unit => {
  const f = fixture(); const stage = unit === 'spec-prd' ? 'build-prd' : 'make-decision';
  f.request.stage = stage; if (stage === 'build-prd') { f.request.review_kind = 'build_prd'; f.request.review_track = null; } if (stage === 'make-decision') f.request.review_track = 'detail';
  const spec = '# Full author artifact\n' + 'A complete visible requirement.\n'.repeat(6000);
  const body = unit === 'spec-maker' ? { spec, phase_authorities: { 'phases/P1.md': '# Phase P1\nComplete phase body\n' }, phase_index: '# Phase index\n## Execution Index\n| phase | authority ref |\n| --- | --- |\n| P1 | phases/P1.md |\n' } : spec;
  f.request.materials = { ...unitMaterials(), unit, unit_material: body }; f.save();
  const seen = []; const { providers } = fakeTrustedTransport(f, request => {
    const row = request.materials.deliveryManifest.find(row => row.path.includes('-unit_material.'));
    seen.push({ providers: [...request.providers], body: readFileSync(join(request.materials.bundleRoot, row.path), 'utf8'), instructions: readFileSync(join(request.materials.bundleRoot, 'review-instructions.md'), 'utf8'), hasAuthoring: request.materials.deliveryManifest.some(e=>e.path==='contracts/authoring-contract.md') });
  });
  fakeHost.trusted.whReview.stages['task-maker'] = { initial: providers, mode: 'single_round' };
  fakeHost.trusted.whReview.stages['detail'] = { initial: providers, mode: 'single_round' };
  const saved = await stageRuntimeCliMain(f.argv.map(arg => arg === '--stage=make-decision' ? `--stage=${stage}` : arg), { cwd: f.work });
  const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(seen).toHaveLength(1); expect(seen[0].providers).toEqual(providers);
  expect(typeof body === 'string' ? seen[0].body : JSON.parse(seen[0].body)).toEqual(body);
  expect(seen[0].instructions).toContain('complete author artifact'); expect(seen[0].hasAuthoring).toBe(unit!=='spec-prd');
  expect(result.surface).toBe(`unit/${unit}`); expect(result.role_results).toBeUndefined();
  expect(readFileSync(join(f.task, 'facts.jsonl'), 'utf8')).toBe('');
});
test('UNIT-ROUTE spec-maker at make-decision/detail selects wh_review.stages.spec-maker and never detail', async () => {
  const f = fixture();
  f.request.stage = 'make-decision'; f.request.review_track = 'detail';
  f.request.materials = { ...unitMaterials(), unit: 'spec-maker', unit_material: {
    spec_increment: '## 本包规格增量\nAC-1: 单一增量',
    convergence_card: '十一格卡',
    intent_translation: 'R-1 -> P1',
    route: 'normal',
  } };
  f.save();
  const seen = [];
  const { providers: specProviders } = fakeTrustedTransport(f, request => seen.push([...request.providers]));
  const detailProviders = ['codex/detail-only'];
  const broker = JSON.parse(readFileSync(fakeHost.trusted.config, 'utf8'));
  broker.providers['codex/detail-only'] = { enabled: true, source_id: 'fake-detail', model: 'fake-detail' };
  writeFileSync(fakeHost.trusted.config, JSON.stringify(broker));
  fakeHost.trusted.whReview.stages.detail = { initial: detailProviders, mode: 'single_round' };
  const saved = await stageRuntimeCliMain(f.argv.map(arg => arg === '--stage=make-decision' ? '--stage=make-decision' : arg), { cwd: f.work });
  const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.error?.code, JSON.stringify(result.error)).toBeUndefined();
  expect(seen).toEqual([specProviders]);
  expect(result.provider_selection.providers).toEqual(specProviders);
  expect(readFileSync(join(f.task, 'facts.jsonl'), 'utf8')).toBe('');
});
test.each([['card', 'make-decision', 'direction'], ['card', 'build-code', null], ['spec-maker', 'build-code', null], ['run-phase', 'make-decision', 'detail']])('UNIT-STAGE mismatched %s at %s rejects before dispatch', async (unit, stage, track) => {
  const f = fixture(); f.request.stage = stage; f.request.review_track = track;
  f.request.materials = { ...unitMaterials(), unit }; f.save(); let calls = 0;
  await expect(stageRuntimeCliMain(f.argv.map(arg => arg === '--stage=make-decision' ? `--stage=${stage}` : arg), { cwd: f.work, services: { runReviewRound: async request => { calls++; return unavailable(request); } } })).rejects.toThrow(/unit.*stage|unit.*identity/);
  expect(calls).toBe(0);
});
test('UNIT-POOL-5 public unit dispatches the complete trusted initial group exactly once', async () => {
  const f = fixture(); f.request.materials = unitMaterials(); f.save();
  await writeStageRow(f.task, { stage: 'make-decision', source: 'pool-guard', review_origin: 'conducted', review_result_ref: 'quality/reviews/formal-stage-original.json' });
  const priorFacts = readFileSync(join(f.task, 'facts.jsonl'));
  const seen = []; const { providers } = fakeTrustedTransport(f, r => seen.push({ providers: [...r.providers], mode: r.reviewMode }));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work });
  const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(seen).toEqual([{ providers, mode: 'single_round' }]);
  expect(result.provider_selection.providers).toEqual(providers);
  expect(result.provider_results.map(row => row.provider)).toEqual(providers);
  expect(result.provider_results.every(row => row.status === 'completed' && row.parse_outcome === 'ok')).toBe(true);
  expect(result.role_results).toBeUndefined();
  expect((result.discarded_facts ?? []).filter(row => row.fact_kind === 'unit_provider_not_selected')).toEqual([]);
  expect(readFileSync(join(f.task, 'facts.jsonl'))).toEqual(priorFacts);
  for (const row of result.provider_results) expect(readFileSync(join(f.task, row.raw_output_ref), 'utf8')).toBe('{"findings":[]}');
});
test.each(['card'])('UNIT-070 real public %s materials reach runner and serialized packet without stage baseline or Phase expansion', async unit => {
  const f = fixture(); const materials = { ...unitMaterials(), unit }; f.request.materials = materials; f.save();
  await writeStageRow(f.task, { stage: 'make-decision', source: 'unit-budget-oracle', review_origin: 'conducted', review_result_ref: 'quality/reviews/formal-stage-original.json' });
  const priorFacts = readFileSync(join(f.task, 'facts.jsonl'), 'utf8');
  const seen = []; const { attachmentRoot, providers: pool } = fakeTrustedTransport(f, request => {
    const delivered = Object.fromEntries(request.materials.deliveryManifest.filter(row => row.path.startsWith('materials/')).map(row => [row.path, readFileSync(join(request.materials.bundleRoot, row.path), 'utf8')]));
    seen.push({ providers: request.providers, reviewMode: request.reviewMode, delivered, instructions: readFileSync(join(request.materials.bundleRoot, 'review-instructions.md'), 'utf8') });
  });
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work });
  const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.error?.code, JSON.stringify(result.error)).not.toBe('MATERIAL_MISSING');
  expect(seen, JSON.stringify(result)).toHaveLength(1);
  expect(seen[0].providers).toEqual(pool); expect(seen[0].reviewMode).toBe('single_round');
  expect(seen[0].instructions).toContain(`Review unit unit/${unit}`); expect(seen[0].instructions).toContain('complete current unit_material');
  expect(result.status).toBe('available');
  expect(result.provider_results).toHaveLength(5); expect(result.provider_results[0].parse_outcome).toBe('ok');
  expect(readFileSync(join(f.task, result.provider_results[0].raw_output_ref), 'utf8')).toBe('{"findings":[]}');
  expect((result.discarded_facts ?? []).filter(row => row.fact_kind === 'unit_provider_not_selected')).toEqual([]);
  expect(readFileSync(join(f.task, 'facts.jsonl'), 'utf8')).toBe(priorFacts);
  expect(Object.keys(seen[0].delivered)).toHaveLength(4);
  for (const key of ['unit_material', 'intent_translation', 'source_refs', 'context_packet']) {
    const entry = Object.entries(seen[0].delivered).find(([path]) => path.includes(`-${key}.`));
    expect(entry, key).toBeDefined();
    expect(typeof materials[key] === 'string' ? entry[1] : JSON.parse(entry[1])).toEqual(redactProviderHostPaths(materials[key]));
  }
  expect(result.material_coverage[0].undetermined).toEqual(['unit', 'unit_material', 'intent_translation', 'source_refs', 'context_packet']);
  expect(result.role_results).toBeUndefined(); expect(result.surface).toBe(`unit/${unit}`);
  const packet = createSimpleReviewPacket({ stage: 'make-decision', review_track: 'detail', surface: `unit/${unit}`, materials });
  const restored = rehydrateProviderInput(serializeProviderInput({ packet, providers: ['kimi/first'], reviewMode: 'single_round' }), attachmentRoot);
  try {
    expect(restored.packet.materials.find(row => row.key === 'unit')).toBeDefined();
    expect(restored.materials.materialId).toBe(result.request.material_id);
    expect(restored.materials.deliveryManifest.some(row => row.path.startsWith('requirements/phases/'))).toBe(false);
  } finally { restored.materials.dispose(); }
});

test.each([{ legacy: true }, { request_version: 1 }])('UNIT-SPEC01 legacy marker %j cannot change unit packet identity', async marker => {
  const f = fixture(); f.request.materials = unitMaterials(); Object.assign(f.request, marker); f.save();
  let instructions; const { attachmentRoot } = fakeTrustedTransport(f, r => { instructions = readFileSync(join(r.materials.bundleRoot, 'review-instructions.md'), 'utf8'); });
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  const packet = createSimpleReviewPacket({ ...f.request, activation_cohort: 'post' });
  const restored = rehydrateProviderInput(serializeProviderInput({ packet, providers: ['kimi/first'], reviewMode: 'single_round' }), attachmentRoot);
  try { expect(restored.materials.materialId).toBe(result.request.material_id); expect(instructions).not.toContain('LEGACY_DECISION_BASELINE_MISSING'); }
  finally { restored.materials.dispose(); }
});
test('UNIT-SPEC02 invalid supplement preserves the known delivered packet identity and raw original', async () => {
  const f = fixture(); f.request.materials = unitMaterials(); f.save(); let deliveredId;
  fakeTrustedTransport(f, r => { deliveredId = r.materials.materialId; }, {}, { supplements: [{}] });
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.status).toBe('unavailable'); expect(result.error.code).toBe('SUPPLEMENT_PROVIDER_INVALID');
  expect(result.request.material_id).toBe(deliveredId);
  expect(result.provider_results).toHaveLength(5); expect(result.provider_results[0].provider).toBe('kimi/first');
  expect(readFileSync(join(f.task, result.provider_results[0].raw_output_ref), 'utf8')).toBe('{"findings":[]}');
});
test.each(['missing', 'null', 'array'])('UNIT-SPEC03 unit %s unit_material retains recorded preflight diagnosis', async kind => {
  const f = fixture(); f.request.materials = { unit: 'card' };
  if (kind !== 'missing') f.request.materials.unit_material = kind === 'null' ? null : [];
  f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(r));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result).toMatchObject({ status: 'unavailable', dispatch_state: 'blocked_before_dispatch', provider_attempts: 0, error: { code: 'MATERIAL_INCOMPLETE' } });
  expect(received).toEqual([]); expect(result.request.material_id).toBeNull();
});
test.each(['valid', 'wrong hash', 'wrong worktree'])('UNIT-REF %s uses authenticated public ref resolution before the real runner', async mode => {
  const f = fixture(); const card = '# Phase P1\nACTUAL CARD FROM WORKTREE\n', intent = 'ACTUAL INTENT FROM TASK EVIDENCE\n';
  writeFileSync(join(f.work, 'one-card.md'), card); writeFileSync(join(f.task, 'quality/evidence/one-intent.md'), intent);
  f.request.materials = { ...unitMaterials(), unit_material: { ref: 'one-card.md', sha256: mode === 'wrong hash' ? '0'.repeat(64) : hash(card) }, intent_translation: { ref: 'quality/evidence/one-intent.md', sha256: hash(intent) } }; f.save();
  const received = []; fakeTrustedTransport(f, r => received.push(r.materials.deliveryManifest.filter(row => /-(?:unit_material|intent_translation)\.md$/.test(row.path)).map(row => readFileSync(join(r.materials.bundleRoot, row.path), 'utf8'))));
  if (mode === 'valid') {
    const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); expect(JSON.parse(readFileSync(saved.path, 'utf8')).status).toBe('available');
    expect(received).toEqual([[card, intent]]);
  } else {
    await expect(stageRuntimeCliMain(f.argv, { cwd: mode === 'wrong worktree' ? f.repo : f.work })).rejects.toThrow(mode === 'wrong hash' ? /sha256 mismatch/ : /CURRENT_WORKTREE_MISMATCH/);
    expect(received).toEqual([]); expect(existsSync(join(f.task, 'quality/reviews'))).toBe(false);
  }
});

test('UNIT-GUARD full make-decision direction retains red blue and all five trusted members plus stage publication', async () => {
  const f = fixture();
  f.request.review_track = 'direction';
  f.request.materials = { raw_requirement: 'R-1', research_context: 'Research: source spec.md; known: one; unknown: none; conflict: none.', objective_facts: 'fact', convergence_outline: 'One bounded phase', current_selection: 'Keep', alternatives: 'Drop', selection_rationale: 'Bounded', key_assumptions: 'Holds' }; f.save();
  const received = []; const { providers } = fakeTrustedTransport(f, r => received.push({ providers: r.providers, mode: r.reviewMode }));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(received).toEqual([{ providers, mode: 'single_round' }, { providers, mode: 'single_round' }]);
  expect(Object.keys(result.role_results)).toEqual(['red', 'blue']);
  const row = readFileSync(join(f.task, 'facts.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).find(row => row.stage === 'make-decision');
  expect(row.review_result_ref).toBe(saved.result_ref);
});
test.each([
  ['spawn failure', null, { code: 'BROKER_SPAWN_FAILED', message: 'fake spawn failure' }, { code: 'REVIEW_BROKER_START_FAILED', cause: 'BROKER_SPAWN_FAILED', members: 0 }],
  ['cancelled', { status: 'cancelled', output: '', error: { code: 'CANCELLED', message: 'fake cancellation' } }, null, { code: 'REVIEW_CANCELLED', cause: 'CANCELLED', members: 1, memberCode: 'CANCELLED', memberStatus: 'cancelled' }],
  ['invalid JSON', { output: 'bad JSON' }, null, { code: 'REVIEW_PROVIDER_OUTPUT_INVALID', cause: 'OUTPUT_INVALID', members: 1, memberCode: 'OUTPUT_INVALID', memberStatus: 'failed', parse: 'invalid', raw: 'bad JSON' }],
  ['empty output', { output: '' }, null, { code: 'REVIEW_PROVIDER_OUTPUT_INVALID', cause: 'OUTPUT_INVALID', members: 1, memberCode: 'OUTPUT_INVALID', memberStatus: 'failed', parse: 'empty_output' }],
  ['unavailable member', { status: 'failed', output: '', error: { code: 'AUTH_INVALID', message: 'fake unavailable' } }, null, { code: 'AUTH_INVALID', members: 1, memberCode: 'AUTH_INVALID', memberStatus: 'failed' }],
])('UNIT-FAIL %s preserves one full trusted group without fallback or a second attempt', async (_name, member, thrown, expected) => {
  const f = fixture(); f.request.materials = unitMaterials(); f.save(); const received = [];
  await writeStageRow(f.task, { stage: 'make-decision', source: 'failed-unit-oracle', review_origin: 'conducted', review_result_ref: 'quality/reviews/formal-stage-original.json' });
  const priorFacts = readFileSync(join(f.task, 'facts.jsonl'), 'utf8');
  fakeTrustedTransport(f, request => { received.push({ providers: [...request.providers], materialId: request.materials.materialId }); if (thrown) throw Object.assign(new Error(thrown.message), thrown); }, member ?? {});
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(received.map(row => row.providers)).toEqual([['kimi/first', 'pi/second', 'antigravity/third', 'codex/fourth', 'antigravity/fifth']]); expect(result.status).toBe('unavailable');
  expect(result.request.material_id).toBe(received[0].materialId);
  expect(result.error.code).toBe(expected.code); expect(result.error.cause_code).toBe(expected.cause);
  expect(result.provider_results).toHaveLength(expected.members * 5);
  const rawFiles = readdirSync(join(f.task, 'quality/reviews')).filter(name => name.endsWith('.output'));
  if (expected.members === 0) {
    expect(result.error.message).toBe('fake spawn failure'); expect(result.dispatch_state).toBe('blocked_before_dispatch'); expect(rawFiles).toEqual([]);
  } else {
    const actual = result.provider_results[0];
    expect(actual.provider).toBe('kimi/first'); expect(actual.status).toBe(expected.memberStatus);
    expect(actual.identity).toMatchObject({ provider: 'kimi/first', source_id: 'fake-source-0', model: 'fake-model-0' });
    expect(actual.error.code).toBe(expected.memberCode); expect(actual.parse_outcome).toBe(expected.parse);
    if (expected.raw) {
      expect(typeof actual.raw_output_ref).toBe('string'); expect(rawFiles).toHaveLength(5);
      expect(readFileSync(join(f.task, actual.raw_output_ref), 'utf8')).toBe(expected.raw);
      expect(actual.raw_output_sha256).toBe(hash('bad JSON'));
    } else {
      expect(actual.raw_output_ref).toBeUndefined(); expect(rawFiles).toEqual([]);
      expect(result.discarded_facts).toContainEqual({ fact_kind: 'provider_output_not_persisted', dropped_key: 'provider-output:kimi/first', reason: 'zero_bytes' });
      if (member.error) expect(actual.error.message).toBe(member.error.message);
    }
  }
  expect(readFileSync(join(f.task, 'facts.jsonl'), 'utf8')).toBe(priorFacts);
  expect((result.discarded_facts ?? []).filter(row => row.fact_kind === 'unit_provider_not_selected')).toEqual([]);
});
test('UNIT-ROUTE keeps the configured contract order and rejects the retired priority override', async () => {
  const f = fixture(); f.request.materials = unitMaterials(); f.request.role = 'red'; f.request.pair_id = 'caller-pair'; f.save(); const received = [];
  const { providers: configured } = fakeTrustedTransport(f, r => received.push([...r.providers]));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(received).toEqual([configured]); expect(result.provider_selection.providers).toEqual(configured);
  expect(Object.keys(result.provider_selection.provider_identities)).toEqual(configured);
  expect(result.provider_selection.eligible_profiles).toEqual(configured);
  // The retired priority override is not a route key; it cannot reorder dispatch.
  fakeHost.trusted.whReview.stages['detail'].profile_priorities = { 'pi/second': 1, 'kimi/first': 2 };
  const blocked = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const blockedResult = JSON.parse(readFileSync(blocked.path, 'utf8'));
  expect(blockedResult.status).toBe('unavailable'); expect(blockedResult.error.code).toBe('ROUTE_UNAVAILABLE');
  expect(result.pair_id).toBeUndefined(); expect(result.role).toBeUndefined(); expect(result.role_results).toBeUndefined();
});
test('UNIT-ROUTE no eligible member records unavailable without dispatch', async () => {
  const f = fixture(); f.request.materials = unitMaterials(); f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(r)); const config = JSON.parse(readFileSync(fakeHost.trusted.config, 'utf8'));
  for (const provider of Object.values(config.providers)) provider.enabled = false;
  writeFileSync(fakeHost.trusted.config, JSON.stringify(config));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.status).toBe('unavailable'); expect(result.provider_attempts).toBe(0); expect(received).toEqual([]);
  expect(result.provider_selection.skipped_providers).toHaveLength(5);
});
test('UNIT-COVERAGE missing unit source remains explicitly incomplete in the delivered packet', async () => {
  const f = fixture(); f.request.materials = { ...unitMaterials(), unit_material: 'One card only' }; f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(readFileSync(join(r.materials.bundleRoot, 'review-instructions.md'), 'utf8')));
  await stageRuntimeCliMain(f.argv, { cwd: f.work });
  expect(received).toHaveLength(1); expect(received[0]).toContain('Supplied material is incomplete: principle_check, principle_source');
});
test.each(['provider', 'model', 'route'])('UNIT-BOUND caller %s cannot select an external reviewer', async key => {
  const f = fixture(); f.request.materials = unitMaterials(); f.request[key] = 'caller-choice'; f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(r));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.error.code).toBe('ROUTE_UNAVAILABLE'); expect(result.dispatch_state).toBe('blocked_before_dispatch'); expect(received).toEqual([]);
});
test.each(['', 'unknown', { unit: 'card' }])('UNIT-BOUND invalid own unit %j rejects before fake receiver', async unit => {
  const f = fixture(); f.request.materials = { ...unitMaterials(), unit }; f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(r));
  await expect(stageRuntimeCliMain(f.argv, { cwd: f.work })).rejects.toThrow(/unknown unit/); expect(received).toEqual([]);
});
test.each(['spec', 'decision_log', 'phase_authorities', 'self_assessment', 'unknown_key', 'review_instructions'])('UNIT-BOUND legal unit refuses material %s before fake receiver', async key => {
  const f = fixture(); f.request.materials = { ...unitMaterials(), [key]: 'whole document or caller instructions' }; f.save(); const received = [];
  fakeTrustedTransport(f, r => received.push(r));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }); const result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.error.code).toBe('MATERIAL_FORBIDDEN'); expect(received).toEqual([]);
});

// Stage transport uses the immutable complete preparation request, never the unit replay.
function stageTransportReplay() {
  const bytes = readFileSync(process.env.STAGE_REVIEW_REPLAY_FILE);
  expect(hash(bytes)).toBe('df3ba0a98dbff349dc6549c92b93979eb7e471143ac02ba0bb81d5024644a838');
  return JSON.parse(bytes).request;
}
function stageExpectedMaterials(materials) {
  const entries = Object.entries(materials).flatMap(([key, value]) => key === 'phase_authorities'
    ? Object.entries(value).map(([ref, body]) => [`phase_authority:${ref}`, body]) : [[key, value]]);
  return Object.fromEntries(entries.map(([key, value], index) => {
    const projected = redactProviderHostPaths(value);
    const path = key.startsWith('phase_authority:') ? `requirements/${key.slice('phase_authority:'.length)}`
      : `materials/${String(index + 1).padStart(2, '0')}-${key}.${typeof projected === 'string' ? 'md' : 'json'}`;
    return [path, typeof projected === 'string' ? projected : JSON.stringify(projected, null, 2) + '\n'];
  }));
}
test.skipIf(!process.env.STAGE_REVIEW_REPLAY_FILE)('STAGE-TRANSPORT original complete 003 reaches both default stage groups with every source byte', async () => {
  const f = fixture(); Object.assign(f.request, stageTransportReplay()); f.save();
  const expected = stageExpectedMaterials(f.request.materials), seen = [];
  expect(Object.keys(f.request.materials.phase_authorities)).toHaveLength(19); expect(Object.keys(expected)).toHaveLength(25);
  const { providers, attachmentRoot } = fakeTrustedTransport(f, request => {
    const rows = request.materials.deliveryManifest.filter(row => row.path.startsWith('materials/') || row.path.startsWith('requirements/phases/'));
    const delivered = Object.fromEntries(rows.map(row => {
      const bytes = readFileSync(join(request.materials.bundleRoot, row.path));
      expect(bytes.length, row.path).toBe(row.bytes); expect(hash(bytes), row.path).toBe(row.sha256);
      return [row.path, bytes.toString('utf8')];
    }));
    seen.push({ providers: request.providers, mode: request.reviewMode, delivered, materialId: request.materials.materialId });
  });
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }), result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(seen, JSON.stringify(result.error)).toHaveLength(2);
  for (const actual of seen) { expect(actual.providers).toEqual(providers); expect(actual.mode).toBe('single_round'); expect(actual.delivered).toEqual(expected); }
  expect(result.status).toBe('available'); expect(Object.keys(result.role_results)).toEqual(['red', 'blue']);
  for (const role of ['red', 'blue']) expect(result.role_results[role].provider_results.map(row => row.provider)).toEqual(providers);
  expect(seen[0].materialId).toMatch(/^[a-f0-9]{64}$/); expect(seen[1].materialId).toBe(seen[0].materialId);
  expect(result.request.material_id).toBe(seen[0].materialId);
  for (const role of ['red', 'blue']) expect(result.role_results[role].material_id).toBe(seen[0].materialId);
  const restored = rehydrateProviderInput(serializeProviderInput({ packet: createSimpleReviewPacket({ ...f.request, activation_cohort: 'post' }), providers, reviewMode: 'single_round' }), attachmentRoot);
  const bare = buildReviewMaterials({ attachmentRoot, stage: f.request.stage, surface: f.request.surface, activationCohort: 'post', role: null, materials: f.request.materials });
  try {
    expect(restored.materials.materialId).toBe(bare.materialId);
    for (const bundle of [bare, restored.materials]) {
      const delivered = Object.fromEntries(bundle.deliveryManifest.filter(row => row.path.startsWith('materials/') || row.path.startsWith('requirements/phases/')).map(row => [row.path, readFileSync(join(bundle.bundleRoot, row.path), 'utf8')]));
      expect(delivered).toEqual(expected);
    }
  } finally { restored.materials.dispose(); bare.dispose(); }
  const row = readFileSync(join(f.task, 'facts.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).find(row => row.stage === 'build-plan');
  expect(row.review_result_ref).toBe(saved.result_ref);
});
test.skipIf(!process.env.STAGE_REVIEW_REPLAY_FILE).each(['metadata overflow', 'unknown field', 'phase object', 'extra phase'])('STAGE-TRANSPORT %s is refused before the controlled receiver', async mode => {
  const f = fixture(); Object.assign(f.request, stageTransportReplay());
  if (mode === 'metadata overflow') f.request.materials.context_map = { note: 'x'.repeat(320 * 1024) };
  if (mode === 'unknown field') f.request.materials.not_a_stage_material = 'forbidden';
  if (mode === 'phase object') f.request.materials.phase_authorities = [];
  if (mode === 'extra phase') f.request.materials.phase_authorities['phases/../../spec.md'] = '# Phase P20\nundeclared out-of-range member\n';
  f.save(); const seen = []; fakeTrustedTransport(f, request => seen.push(request));
  const saved = await stageRuntimeCliMain(f.argv, { cwd: f.work }), result = JSON.parse(readFileSync(saved.path, 'utf8'));
  expect(result.status).toBe('unavailable'); expect(seen).toEqual([]);
  expect(result.error.code).toBe(mode === 'unknown field' ? 'MATERIAL_UNDECLARED_KEY' : mode === 'phase object' || mode === 'extra phase' ? 'MATERIAL_INCOMPLETE' : 'MATERIAL_FORBIDDEN');
});
test.skipIf(!process.env.STAGE_REVIEW_REPLAY_FILE).each(['bad hash', 'wrong worktree', 'descriptor'])('STAGE-TRANSPORT public %s retains the original read boundary', async mode => {
  const f = fixture(); Object.assign(f.request, stageTransportReplay());
  if (mode !== 'wrong worktree') f.request.materials.draft_spec = { ref: 'material.md', sha256: mode === 'bad hash' ? '0'.repeat(64) : hash('CURRENT ACTUAL MATERIAL BYTES\n'), ...(mode === 'descriptor' ? { selector: 'Appendix A' } : {}) };
  f.save(); const seen = []; fakeTrustedTransport(f, request => seen.push(request));
  await expect(stageRuntimeCliMain(f.argv, { cwd: mode === 'wrong worktree' ? f.repo : f.work })).rejects.toThrow(mode === 'bad hash' ? /sha256 mismatch/ : mode === 'descriptor' ? /relative ref and sha256/ : /CURRENT_WORKTREE_MISMATCH/);
  expect(seen).toEqual([]); expect(existsSync(join(f.task, 'quality/reviews'))).toBe(false);
});

test('TARGET ORACLE-C01-PUBLIC-REF wh-review method names the one review entry, the retired bare run, ref parsing and the refusal', () => {
  const method = readFileSync(new URL('../../skills/wh-review/references/code-entry-and-long-review.md', import.meta.url), 'utf8');
  expect(readFileSync(new URL('../../skills/wh-review/SKILL.md', import.meta.url), 'utf8')).toContain('references/code-entry-and-long-review.md');
  for (const literal of ['stage-runtime.mjs review --action=record', 'resolveMaterialRefs', '顶层', 'wh-review-cli.mjs run', 'CURRENT_WORKTREE_MISMATCH', '唯一']) expect(method, `ORACLE-C01-PUBLIC-REF method missing ${literal}`).toContain(literal);
  expect(method).toMatch(/request[\s\S]*materials/);
  expect(method).toMatch(/(?:裸|bare)[^\n]*(?:不解析|does not resolve|不.*ref)/i);
  expect(method).toMatch(/MATERIAL_MISSING/);
});
