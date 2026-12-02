// ORACLE-ROUTE-011 proposal: one public draft seam, not the whole T011 oracle.
// Controlled local tasks never represent a real user's choice or business PASS.
// Existing contracts/production stay unchanged. Select an installed source tree
// with WORKFLOWHUB_T011_SOURCE_ROOT when this proposal has no local dependencies.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const sourceRoot = realpathSync(process.env.WORKFLOWHUB_T011_SOURCE_ROOT
  ?? fileURLToPath(new URL('../../', import.meta.url)));
const load = locator => import(pathToFileURL(join(sourceRoot, locator)).href);
const { createTrackedTempDir } = await load('runtime/interface/temp-dir.mjs');
const { createTask } = await load('runtime/task/task-handle.mjs');
const { initializeTaskStore } = await load('runtime/task/task-store.mjs');
const { evaluateEntryRoute } = await load('workflows/make-decision/scripts/entry-evaluation.mjs');
const { runFinalChainCheck } = await load('runtime/task/final-chain-runner.mjs');
const runtime = join(sourceRoot, 'tools/cli/stage-runtime.mjs');
const taskId = 't011-controlled-first-phase';
const projectName = 'fixture';
const phaseRef = 'phases/P1-controlled-result.md';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

const phase = `# Phase P1 — Controlled result publication

## L0 — Outcome
This controlled draft is a publication input, not completed business work.

## L1 — Contract
### T001 — Preserve the controlled result

Why: the next author needs the exact saved Phase, not a placeholder index.
Deliver src/controlled-result.mjs with its existing controlledResult export.
Read the single controlled input and preserve its result without external I/O.
Verify the value with the named local check; an original error stays visible.
If the input is absent, return to this fixture's author rather than proceeding.

- **Source / FR / AC**: R-001 / FR-001 / AC-001
- **Files / symbols**: \`src/controlled-result.mjs\`; symbol: controlledResult
- **Action**: Preserve controlledResult for the one controlled input.
- **Inputs**: Controlled local source and its one expected result.
- **Outputs / failure**: Exact controlled result or the original input error.
- **Boundary / DO NOT TOUCH**: No external I/O or other source changes.
- **Dependency**: none
- **Test tier / skill**: simple / backend-testing
- **Scenario / fixture or service**: Controlled local input; no real service.
- **RED/GREEN gate_cmd**: \`node --test tests/controlled-result.test.mjs\`
- **expected_exit**: RED nonzero; GREEN 0
- **RED target failure**: ORACLE-CONTROLLED-RESULT asserts the result is retained.
- **GREEN oracle**: ORACLE-CONTROLLED-RESULT
- **Evidence**: planned: quality/tests/controlled-result.json
- **STOP / recovery**: Missing controlled input returns to the fixture author.
- **Coverage limit**: One local controlled result, no real business conclusion.
- **Done**: The independent controlled result check passes.

## L2 — Reference
The first authored Phase is saved before its navigation index is added.
`;

function git(cwd, args, env) {
  return execFileSync('git', args, {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20000,
  }).trim();
}

async function fixture() {
  const lease = createTrackedTempDir('workflowhub-t011-red-');
  try {
    const root = lease.path;
    const repo = join(root, 'repo');
    const worktree = join(root, 'worktree');
    const storage = join(root, 'storage');
    const home = join(root, 'child-home');
    for (const path of [storage, home]) mkdirSync(path);
    const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: join(home, '.config'),
      WORKFLOWHUB_TASK_DIR: storage, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
    for (const key of Object.keys(env)) {
      if (key.startsWith('GIT_') && !['GIT_CONFIG_NOSYSTEM', 'GIT_CONFIG_GLOBAL'].includes(key)) delete env[key];
    }
    const baseline = git(sourceRoot, ['rev-parse', 'HEAD'], env);
    // Local object reuse only: no new commit, network fetch, provider, or install.
    git(root, ['clone', '--quiet', '--shared', '--single-branch', '--branch', 'main', sourceRoot, repo], env);
    git(repo, ['worktree', 'add', '--quiet', '-b', `task/${projectName}/${taskId}`, worktree, baseline], env);
    const task = await createTask({ storageRoot: storage, manifest: {
      schema_version: '1.0.0', project_name: projectName, task_id: taskId,
      created_at: new Date().toISOString(), target_repo_root: repo,
      workspace_mode: 'existing', workspace_root: worktree, baseline_commit: baseline,
      activation_cohort: 'post', execution_mode: 'per_invocation',
      record_model: 'vnext-single-write', issue_ids: [], inputs: {},
    } });
    await initializeTaskStore(task.taskPath, { taskId });
    const materialRoot = join(worktree, 'specs', taskId);
    mkdirSync(materialRoot, { recursive: true });
    const original = async (slug, value) => {
      const ref = await task.appendRecord({ dir: 'quality/evidence/controlled-fixture',
        slug, ext: 'json', bytes: JSON.stringify(value, null, 2) + '\n' });
      return relative(task.taskPath, ref);
    };
    const entry = evaluateEntryRoute({ boundary_clear: true, single_outcome: true,
      limited_impact: true, major_architecture: false, migration: false,
      permission: false, security: false });
    assert.equal(entry.status, 'suitable', 'fixture entry assessment must actually run');
    const entryRef = await original('controlled-entry', { kind: 'controlled-fixture', result: entry });
    const choiceRef = await original('controlled-choice', {
      kind: 'controlled-fixture-not-user-reply', selected: 'normal',
      scope: 'one local Phase draft', change_kind: 'controlled feature',
      independent_units: 1, risk: 'bounded local draft', credentials: 'none',
      dependencies: 'local existing runtime only', acceptance: 'exact draft bytes',
    });
    const decision = `# Controlled T011 publication input\n\n## 任务身份\n\n- **任务类型**：普通任务\n\n## 级别与路线\n\nControlled fixture selection, never a real user reply.\n用户选择：normal\n原 ref：${choiceRef}\n入口返回原 ref：${entryRef}\nscope：one local Phase draft；来源：${choiceRef}\nchange_kind：controlled feature；来源：${choiceRef}\nindependent_units：1；来源：${choiceRef}\nrisk：bounded local draft；来源：${choiceRef}\ncredentials：none；来源：${choiceRef}\ndependencies：local existing runtime only；来源：${choiceRef}\nacceptance：exact draft bytes；来源：${choiceRef}\n`;
    writeFileSync(join(materialRoot, 'decision-log.md'), decision);
    writeFileSync(join(materialRoot, 'spec.md'), '# Controlled specification\n\nFR-001 / AC-001 preserve the controlled result.\n');
    const source = join(root, 'controlled-phase.md');
    writeFileSync(source, phase);
    // Use the existing real reader to establish eligibility; do not manufacture
    // safe/readable/verified flags or any completed stage row.
    const level = runFinalChainCheck({ taskPath: task.taskPath, materialRoot, workflowRoot: sourceRoot }).level;
    assert.deepEqual(level, { value: 'normal', declared: true, source: 'level-declaration' },
      'controlled original references and seven facts must resolve through the actual reader');
    const originals = Object.fromEntries(['task.json', 'facts.jsonl'].map(path =>
      [path, readFileSync(join(task.taskPath, path))]));
    return { ...lease, repo, worktree, task, materialRoot, env, source, originals, level };
  } catch (error) {
    const cleanup = [];
    try { lease.dispose(); } catch (cleanupError) { cleanup.push(cleanupError); }
    rethrowWithSecondary(error, cleanup, 'fixture setup');
  }
}

function cli(f, behavior, stage, extra = []) {
  return spawnSync(process.execPath, [runtime, behavior,
    ...(behavior === 'status' ? ['--action=begin'] : ['--action=draft']),
    `--stage=${stage}`, `--project=${projectName}`, `--task=${taskId}`,
    `--task-path=${f.task.taskPath}`, ...extra], {
    cwd: f.worktree, env: f.env, encoding: 'utf8', timeout: 20000,
  });
}

function draft(f, stage) {
  return cli(f, 'run', stage, [`--name=${phaseRef}`, `--input=${f.source}`]);
}

function successfulJson(result, context) {
  assert.equal(result.error, undefined, `${context}: child process launch must succeed`);
  assert.equal(result.signal, null, `${context}: child must finish normally`);
  assert.equal(result.status, 0, `${context}: ${result.stderr}`);
  return JSON.parse(result.stdout);
}

function rethrowWithSecondary(primary, secondary, context) {
  const failures = [primary, ...secondary].filter(error => error !== undefined);
  if (failures.length === 1) throw failures[0];
  if (failures.length > 1) {
    throw new AggregateError(failures,
      `T011 ${context}: primary, immutable-state and/or cleanup errors retained in order`,
      { cause: primary ?? failures[0] });
  }
}

function finishFixture(f, primary) {
  const secondary = [];
  for (const [path, bytes] of Object.entries(f.originals)) {
    try {
      assert.deepEqual(readFileSync(join(f.task.taskPath, path)), bytes,
        `controlled draft must not rewrite ${path}`);
    } catch (error) { secondary.push(error); }
  }
  try { f.dispose(); } catch (error) { secondary.push(error); }
  rethrowWithSecondary(primary, secondary, 'fixture settlement');
}

function provenance(t, f) {
  t.diagnostic(JSON.stringify({ kind: 'controlled T011 publication fixture; not business PASS',
    source_root: sourceRoot, source_head: git(sourceRoot, ['rev-parse', 'HEAD'], f.env),
    runtime_sha256: sha(readFileSync(runtime)), phase_sha256: sha(phase),
    level: f.level, temporary_root: f.path }));
}

test('T011 fixture control: the public build-plan writer accepts the exact first-Phase input', async t => {
  const f = await fixture();
  let primary;
  try {
    provenance(t, f);
    const before = successfulJson(cli(f, 'status', 'make-decision'), 'authenticated fixture status');
    assert.equal(before.work_status, 'ready');
    assert.deepEqual(before.facts, []);
    assert.equal(existsSync(join(f.materialRoot, 'phases/index.md')), false);
    const saved = successfulJson(draft(f, 'build-plan'), 'existing build-plan Phase writer');
    assert.equal(saved.artifact_ref, `specs/${taskId}/${phaseRef}`);
    assert.deepEqual(readFileSync(join(f.materialRoot, phaseRef)), Buffer.from(phase));
  } catch (error) { primary = error; }
  finishFixture(f, primary);
});

test('ORACLE-ROUTE-011: authenticated normal make-decision saves its first Phase before the index', async t => {
  const f = await fixture();
  let primary;
  try {
    provenance(t, f);
    const before = successfulJson(cli(f, 'status', 'make-decision'), 'authenticated normal fixture status');
    assert.equal(before.work_status, 'ready');
    assert.deepEqual(before.facts, []);
    assert.equal(existsSync(join(f.materialRoot, 'phases/index.md')), false);
    assert.equal(existsSync(join(f.materialRoot, phaseRef)), false);
    const result = draft(f, 'make-decision');
    t.diagnostic(JSON.stringify({ kind: 'actual public draft result',
      status: result.status, signal: result.signal,
      stdout: result.stdout, stderr: result.stderr, error: result.error?.message ?? null }));
    assert.equal(result.error, undefined, 'target child launch must succeed');
    assert.equal(result.signal, null, 'target child must finish normally');
    assert.equal(result.status, 0,
      'ORACLE-ROUTE-011: a valid post normal author must save its first Phase before creating its index');
    assert.equal(JSON.parse(result.stdout).artifact_ref, `specs/${taskId}/${phaseRef}`);
    assert.deepEqual(readFileSync(join(f.materialRoot, phaseRef)), Buffer.from(phase));
    assert.equal(existsSync(join(f.materialRoot, 'phases/index.md')), false,
      'Phase drafting must not fabricate its navigation index');
    const indexBody = `## Execution Index\n\n| phase | authority ref |\n| --- | --- |\n| \`P1\` | \`${phaseRef}\` |\n`;
    const indexSource = join(f.path, 'controlled-index.md');
    writeFileSync(indexSource, indexBody);
    const indexed = successfulJson(cli(f, 'run', 'make-decision',
      ['--name=phases/index.md', `--input=${indexSource}`]), 'same author publishes the later index');
    assert.equal(indexed.artifact_ref, `specs/${taskId}/phases/index.md`);
    assert.deepEqual(readFileSync(join(f.materialRoot, 'phases/index.md')), Buffer.from(indexBody));
    const readback = successfulJson(cli(f, 'status', 'make-decision'), 'public indexed Phase readback');
    // Status reports presence, not body bytes or business quality. The bytes
    // above are the published artifact itself, not a private storage side channel.
    assert.equal(readback.materials[phaseRef], true);
    assert.deepEqual(readback.missing_materials, []);
    assert.deepEqual(readback.facts, []);
    assert.equal(readback.quality_status, 'unknown');
  } catch (error) { primary = error; }
  finishFixture(f, primary);
});
