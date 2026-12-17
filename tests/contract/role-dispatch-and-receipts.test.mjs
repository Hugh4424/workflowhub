import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const RUNTIME = join(ROOT, 'tools/cli/stage-runtime.mjs');
const CHECKER = join(ROOT, 'tools/cli/check-stage-steps.mjs');
const DISPATCH = join(ROOT, 'tools/cli/dispatch-package.mjs');
const BASELINE = 'c5334f16aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const OTHER_COMMIT = 'd148b0b2bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const WINDOW = '2026-12-17T00:00:00+08:00';

const roots = [];
afterEach(() => {
  for (const { root, identity } of roots.splice(0)) {
    expect(realpathSync(root)).toBe(resolve(root));
    expect(dirname(root)).toBe(realpathSync(tmpdir()));
    const now = lstatSync(root);
    expect([now.dev, now.ino]).toEqual([identity.dev, identity.ino]);
    rmSync(root, { recursive: true, force: true });
  }
});

function makeRoot(prefix) {
  const root = realpathSync(mkdtempSync(join(realpathSync(tmpdir()), prefix)));
  roots.push({ root, identity: lstatSync(root) });
  return root;
}

function put(base, relative, value) {
  const file = join(base, relative);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
  return file;
}

function runNode(script, args, { cwd = ROOT, env = {} } = {}) {
  const cleanEnv = { ...process.env };
  for (const key of Object.keys(cleanEnv)) if (key.startsWith('GIT_')) delete cleanEnv[key];
  return spawnSync(process.execPath, [script, ...args], {
    cwd, encoding: 'utf8', env: { ...cleanEnv, ...env }, timeout: 60000,
  });
}

function git(cwd, ...args) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key];
  return execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function briefFixture(overrides = {}) {
  const root = makeRoot('role-brief-');
  const repo = join(root, 'repo');
  const taskDir = join(root, 'task');
  const outDir = join(root, 'out');
  put(taskDir, 'task.json', { schema_version: '1.0.0', project_name: 'controlled', task_id: 'role-case', activation_cohort: 'post' });
  put(taskDir, 'facts.jsonl', '');
  const upstreamPath = put(repo, 'upstream.md', `dispatch_id: dispatch-prev\nobserved_at: ${new Date().toISOString()}\nbody\n`);
  const specPath = put(repo, 'spec.md', '# Spec\n\n## 本包规格\n\n根本问题：包缺少可独立执行的规格\n什么才算真被解决：本包规格与独立 Phase 可读\n理解错的样子：只写流程编号\n预期方案：由角色作者按方法节续写规格与 Phase\n');
  put(repo, 'consumption.md', '# 六列读回\n六列都已读。\n');
  put(repo, 'phase.md', '# Phase\n\n## 派发预算\n\n按角色派发。\n\n## 七步\n\n1. a\n2. b\n3. c\n4. d\n5. e\n6. f\n7. g\n');
  put(repo, 'steps.json', { steps: ['1. 读需求', '2. 写规格'] });
  put(repo, 'history.json', { prior_dispatches: [] });
  const ctx = {
    schema_version: '2',
    name: 'role fixture',
    goal: '按当前角色交付本包结果',
    requirements: [{ source: `${specPath}#本包规格`, intent: '交付本包规格与独立验收' }],
    evidence: [upstreamPath],
    boundaries: ['只动本包声明写集'],
    acceptance: ['通过条件：本包验收四件齐全', '失败条件：缺原件'],
    open_questions: ['无'],
    output_path: outDir,
    upstream_evidence: upstreamPath,
    first_unit: { steps_ref: 'steps.json', dispatch_history_ref: 'history.json' },
    context_consumption: ['原文句', '技能节', '角色', '原件', '读者', '失败验收'].map((column) => ({
      column, read_by: 'role-reader', ref: 'consumption.md', verdict: '接住',
    })),
    method_refs: [{ ref: 'skills/backend-testing/SKILL.md#自动作业与对外传输' }],
    dispatch_budget: { phase_card_ref: 'phase.md#派发预算', seven_steps_ref: 'phase.md#七步' },
    ...overrides,
  };
  const ctxPath = put(repo, 'context.json', ctx);
  const run = (extra = []) => {
    const result = runNode(DISPATCH, [ctxPath, '--out', outDir, ...extra], {
      cwd: repo,
      env: { WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_ROOT: taskDir },
    });
    const markdowns = existsSync(outDir) ? readdirSync(outDir).filter((name) => name.endsWith('.md')).sort() : [];
    const brief = existsSync(join(outDir, 'executor-brief.md')) ? readFileSync(join(outDir, 'executor-brief.md'), 'utf8') : '';
    const receipt = existsSync(join(outDir, 'dispatch-receipt.json'))
      ? JSON.parse(readFileSync(join(outDir, 'dispatch-receipt.json'), 'utf8')) : null;
    return { ...result, markdowns, brief, receipt, outDir };
  };
  return { root, repo, taskDir, outDir, ctxPath, run };
}

describe('dispatch-package role briefs and receipts', () => {
  it('spec-maker writes one ordinary-package brief without complex research/card outputs or extra briefs', () => {
    const f = briefFixture();
    const result = f.run(['--role=spec-maker']);
    expect(result.status, result.stderr).toBe(0);
    expect(result.markdowns).toEqual(['executor-brief.md']);
    expect(result.brief).toContain('skills/spec-maker/SKILL.md#ordinary-package-work');
    expect(result.brief).toContain('规格增量');
    expect(result.brief).toContain('独立 Phase');
    expect(result.brief).toContain('自派');
    expect(result.brief).not.toContain(`${result.outDir}/research.md`);
    expect(result.brief).not.toContain(`${result.outDir}/card.md`);
    expect(result.brief).not.toContain('十一格卡');
    expect(result.brief).not.toContain('做调研并给候选');
    expect(existsSync(join(result.outDir, 'research.md'))).toBe(false);
    expect(existsSync(join(result.outDir, 'card.md'))).toBe(false);
    expect(result.receipt).toMatchObject({
      role: 'spec-maker', target_commit: null, task_id: 'role-case', stage: null, step: null, package: null, phase_id: null,
      brief_ref: 'executor-brief.md', brief_refs: ['executor-brief.md'],
    });
  });

  it('task-maker and phase-maker write their own single briefs', () => {
    for (const [role, anchor] of [['task-maker', 'skills/task-maker/SKILL.md'], ['phase-maker', 'skills/phase-maker/SKILL.md']]) {
      const f = briefFixture();
      const result = f.run([`--role=${role}`]);
      expect(result.status, result.stderr).toBe(0);
      expect(result.markdowns).toEqual(['executor-brief.md']);
      expect(result.brief).toContain(anchor);
      expect(result.brief).not.toContain('做调研并给候选');
    }
  });

  it('dev writes one Phase implementation brief with write-set and ready duties plus full receipt identity', () => {
    const f = briefFixture({ stage: 'build-code', phase_id: 'P1', step: 2, package_id: 'pkg-auth' });
    const result = f.run(['--role=dev', `--target-commit=${BASELINE}`]);
    expect(result.status, result.stderr).toBe(0);
    expect(result.markdowns).toEqual(['executor-brief.md']);
    expect(result.brief).toContain('P1');
    expect(result.brief).toContain('写集');
    expect(result.brief).toContain('就绪');
    expect(result.brief).not.toContain('十一格卡');
    expect(result.brief).not.toContain('做调研并给候选');
    expect(result.receipt).toMatchObject({
      role: 'dev', target_commit: BASELINE, task_id: 'role-case', stage: 'build-code', step: 2,
      package: 'pkg-auth', phase_id: 'P1', brief_ref: 'executor-brief.md',
    });
    expect(result.receipt.dispatch_id).toEqual(expect.any(String));
    expect(Date.parse(result.receipt.observed_at)).not.toBeNaN();
  });

  it('test writes one read-only independent test brief without 11-grid or research-candidate instructions', () => {
    const f = briefFixture({ stage: 'build-code', phase_id: 'P2', package_id: 'P2' });
    const result = f.run(['--role=test', `--target-commit=${BASELINE}`]);
    expect(result.status, result.stderr).toBe(0);
    expect(result.markdowns).toEqual(['executor-brief.md']);
    expect(result.brief).toContain('Phase');
    expect(result.brief).toMatch(/真实差异|git diff/u);
    expect(result.brief).toContain('verify --action=execute');
    expect(result.brief).toContain('回开发');
    expect(result.brief).not.toContain('十一格卡');
    expect(result.brief).not.toContain('做调研并给候选');
    expect(result.brief).not.toContain('reviewer-brief.md');
    expect(result.brief).not.toContain('heterologous-brief.md');
    expect(result.receipt).toMatchObject({
      role: 'test', target_commit: BASELINE, task_id: 'role-case', stage: 'build-code', step: null, package: 'P2', phase_id: 'P2',
    });
  });

  it('review writes one read-only independent code review brief without 11-grid or research-candidate instructions', () => {
    const f = briefFixture({ stage: 'build-code', phase_id: 'P3' });
    const result = f.run(['--role=review', `--target-commit=${OTHER_COMMIT}`]);
    expect(result.status, result.stderr).toBe(0);
    expect(result.markdowns).toEqual(['executor-brief.md']);
    expect(result.brief).toContain('Phase');
    expect(result.brief).toMatch(/真实差异|git diff/u);
    expect(result.brief).toMatch(/规范|标准/u);
    expect(result.brief).toContain('findings');
    expect(result.brief).toContain('回开发');
    expect(result.brief).not.toContain('十一格卡');
    expect(result.brief).not.toContain('做调研并给候选');
    expect(result.brief).not.toContain('reviewer-brief.md');
    expect(result.brief).not.toContain('heterologous-brief.md');
    expect(result.receipt).toMatchObject({
      role: 'review', target_commit: OTHER_COMMIT, task_id: 'role-case', stage: 'build-code', step: null, package: 'P3', phase_id: 'P3',
    });
  });

  it('decision-maker role and omitted role keep the legacy three-brief complex set', () => {
    const explicit = briefFixture().run(['--role=decision-maker']);
    expect(explicit.status, explicit.stderr).toBe(0);
    expect(explicit.markdowns).toEqual(['executor-brief.md', 'heterologous-brief.md', 'reviewer-brief.md']);
    expect(explicit.brief).toContain('十一格卡');
    expect(explicit.brief).toContain('做调研并给候选');
    expect(explicit.receipt).toMatchObject({ role: 'decision-maker', target_commit: null });

    const legacy = briefFixture().run();
    expect(legacy.status, legacy.stderr).toBe(0);
    expect(legacy.markdowns).toEqual(['executor-brief.md', 'heterologous-brief.md', 'reviewer-brief.md']);
    expect(legacy.brief).toContain('十一格卡');
    expect(legacy.receipt).toBeNull();
  });

  it('keeps --target-commit required for execution roles and rejects role collisions in one out directory', () => {
    const missingCommit = briefFixture({ stage: 'build-code', phase_id: 'P1' }).run(['--role=dev']);
    expect(missingCommit.status).toBe(2);
    const f = briefFixture({ stage: 'build-code', phase_id: 'P1' });
    expect(f.run(['--role=dev', `--target-commit=${BASELINE}`]).status).toBe(0);
    const collision = f.run(['--role=test', `--target-commit=${BASELINE}`]);
    expect(collision.status).toBe(1);
    expect(collision.stderr).toContain('DISPATCH_RECEIPT_COLLISION');
  });
});

function phaseReadFixture() {
  const root = makeRoot('phase-skill-read-');
  const repo = join(root, 'repo');
  const wt = join(root, 'worktree');
  const taskDir = join(root, 'storage/Projects/controlled/tasks/card-case');
  mkdirSync(repo);
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.name', 'Controlled fixture');
  git(repo, 'config', 'user.email', 'fixture@example.invalid');
  git(repo, 'config', 'commit.gpgsign', 'false');
  git(repo, 'config', 'core.hooksPath', join(root, 'hooks'));
  put(repo, 'README.md', 'baseline\n');
  git(repo, 'add', '.');
  git(repo, 'commit', '-qm', 'baseline');
  git(repo, 'worktree', 'add', '-q', '-b', 'task/workflowhub/card-case', wt, 'main');

  const materials = join(wt, 'specs/card-case');
  const sourceSteps = JSON.parse(readFileSync(join(ROOT, 'workflows/make-decision/steps.json'), 'utf8'));
  for (const step of sourceSteps.steps) {
    for (const ref of [step.skill, ...(step.method_refs ?? [])]) {
      const file = typeof ref === 'string' ? ref.split('#')[0] : ref?.file;
      if (file && existsSync(join(ROOT, file))) put(wt, file, readFileSync(join(ROOT, file), 'utf8'));
    }
  }
  put(wt, 'workflows/make-decision/SKILL.md', '# Controlled\n## 方法\nOwned observation.\n## End\nOther bytes.\n');
  put(wt, 'workflows/make-decision/steps.json', {
    schema_version: '2.0.0', stage_slug: 'make-decision', steps: [{
      step_id: 1, step_slug: 'current-step', method_anchor: '方法', requires_user_reply: false,
      observable_result: 'Controlled current identity. 判定消费：SKILL.md#方法；原件：quality/evidence/steps/current.json',
      completion_evidence: [
        { kind: 'quality_evidence', uri_or_path: 'quality/evidence/steps/current.json' },
        { kind: 'phase_task_facts', uri_or_path: 'facts.jsonl' },
      ],
    }],
  });
  put(wt, 'tools/cli/check-stage-steps.mjs', readFileSync(CHECKER, 'utf8'));
  for (const dir of ['runtime', 'src', 'config']) symlinkSync(join(ROOT, dir), join(wt, dir), 'dir');
  put(materials, 'decision-log.md', '# Controlled\n## 级别与路线\n- 推荐级别：复杂\n');
  put(materials, 'spec.md', '# Controlled current specification\n');
  put(materials, 'phases/index.md', '# Pure pointer index\n## Execution Index\n| 阶段 | 权威引用 |\n| --- | --- |\n| `P1` | `phases/P1-controlled.md` |\n| `P2` | `phases/P2-controlled.md` |\n');
  put(materials, 'phases/P1-controlled.md', '# Phase P1\n## L1\n### T001\nControlled first task.\n');
  put(materials, 'phases/P2-controlled.md', '# Phase P2\n## L1\n### T002\nControlled second task.\n');
  put(materials, 'step-consumer-design.md', '| [controlled](../../workflows/make-decision/steps.json#L1) `current-step` | observation | human | owner |\n');
  git(wt, 'add', '.');
  git(wt, 'commit', '-qm', 'controlled P1/P2 materials');
  const head = git(wt, 'rev-parse', 'HEAD');

  put(taskDir, 'task.json', {
    schema_version: '1.0.0', project_name: 'controlled', task_id: 'card-case', baseline_commit: head,
    target_repo_root: repo, workspace_mode: 'existing', workspace_root: wt, activation_cohort: 'post',
  });
  const observationRef = 'quality/evidence/steps/current.json';
  put(taskDir, observationRef, {
    task_id: 'card-case', source: 'workflows/make-decision/steps.json', step_slug: 'current-step',
    reader: 'controlled independent reader', inputs: ['owned observation'], observation: 'Read current owned result.',
    criteria_ref: 'workflows/make-decision/SKILL.md#方法', conclusion: 'completed', limits: [], created_at: '2026-02-01T00:00:00.000Z',
  });
  const cursor = (phase, taskId) => ({
    record_kind: 'stage', task_id: 'card-case', stage: 'build-code',
    phase_progress: { phase_id: phase, task_id: taskId, phases_head: head, base_head: head, recorded_at: new Date().toISOString() },
  });
  const stageRow = {
    record_kind: 'stage', task_id: 'card-case', stage: 'make-decision', source: 'controlled',
    evidence: { value: [{ ref: observationRef, source: 'workflows/make-decision/steps.json', step_slug: 'current-step' }] },
  };
  put(taskDir, 'facts.jsonl', `${[cursor('P1', 'T001'), cursor('P2', 'T002'), stageRow].map((row) => JSON.stringify(row)).join('\n')}\n`);

  const read = (phase, slug) => {
    const inputPath = put(wt, `${slug}.json`, {
      slug,
      argv: [process.execPath, join(wt, 'tools/cli/check-stage-steps.mjs'),
        '--read-step-skill=workflows/make-decision/SKILL.md#方法', '--stage=make-decision', '--step=1',
        ...(phase ? [`--phase=${phase}`] : []),
        `--task-path=${taskDir}`, `--material-root=${materials}`, `--commit=${head}`],
    });
    const result = runNode(RUNTIME, ['verify', '--action=execute', '--stage=make-decision',
      '--project=controlled', '--task=card-case', `--task-path=${taskDir}`, `--input=${inputPath}`], {
      cwd: wt, env: { WORKFLOWHUB_TASK_DIR: join(root, 'storage') },
    });
    expect(result.status, `${slug} verify failed: ${result.stderr}`).toBe(0);
    return JSON.parse(result.stdout);
  };
  const check = (phase, receipts) => {
    const result = runNode(join(wt, 'tools/cli/check-stage-steps.mjs'), [
      `--task-path=${taskDir}`, `--material-root=${materials}`, '--stage=make-decision', '--step=1', `--phase=${phase}`,
      ...receipts.map((ref) => `--current-read-receipt=${ref}`), '--json',
    ], { cwd: wt, env: { WORKFLOWHUB_TASK_DIR: join(root, 'storage') } });
    return { ...result, report: JSON.parse(result.stdout) };
  };
  const stepOf = (result) => result.report.stages[0].steps[0];
  return { root, wt, taskDir, read, check, stepOf };
}

describe('phase-scoped skill read receipts', () => {
  it('P1 and P2 same-step reads of the same skill both validate as completed for their own Phase', () => {
    const f = phaseReadFixture();
    const p1 = f.read('P1', 'p1-read');
    const p2 = f.read('P2', 'p2-read');
    expect(p1.receipt_ref).not.toBe(p2.receipt_ref);
    const p1Check = f.check('P1', [p1.receipt_ref]);
    expect(p1Check.status, p1Check.report.errors.join('\n')).toBe(0);
    expect(f.stepOf(p1Check).state).toBe('completed');
    const p2Check = f.check('P2', [p2.receipt_ref]);
    expect(p2Check.status, p2Check.report.errors.join('\n')).toBe(0);
    expect(f.stepOf(p2Check).state).toBe('completed');
  });

  it('binds two --current-read-receipt entries for the same step to their own Phase', () => {
    const f = phaseReadFixture();
    const p1 = f.read('P1', 'p1-read');
    const p2 = f.read('P2', 'p2-read');
    const p1Check = f.check('P1', [p1.receipt_ref, p2.receipt_ref]);
    expect(p1Check.status, p1Check.report.errors.join('\n')).toBe(0);
    expect(f.stepOf(p1Check).state).toBe('completed');
    const p2Check = f.check('P2', [p1.receipt_ref, p2.receipt_ref]);
    expect(p2Check.status, p2Check.report.errors.join('\n')).toBe(0);
    expect(f.stepOf(p2Check).state).toBe('completed');
  });

  it('missing P2 receipt fails by name and never falls back to P1; later P2 read keeps P1 valid while later P1 read supersedes P1', () => {
    const f = phaseReadFixture();
    const p1 = f.read('P1', 'p1-read');
    const p2 = f.read('P2', 'p2-read');
    rmSync(p2.receipt_ref);
    const missing = f.check('P2', [p2.receipt_ref]);
    expect(missing.status).not.toBe(0);
    expect(f.stepOf(missing).state).not.toBe('completed');
    expect(missing.report.errors.join('\n')).toMatch(/当前读取回执无效|ENOENT|不可读/u);
    expect(f.stepOf(f.check('P1', [p1.receipt_ref])).state).toBe('completed');

    const laterP2 = f.read('P2', 'p2-reread');
    const p1AfterP2 = f.check('P1', [p1.receipt_ref]);
    expect(p1AfterP2.status, p1AfterP2.report.errors.join('\n')).toBe(0);
    expect(f.stepOf(p1AfterP2).state).toBe('completed');
    expect(f.stepOf(f.check('P2', [laterP2.receipt_ref])).state).toBe('completed');

    const laterP1 = f.read('P1', 'p1-reread');
    const staleP1 = f.check('P1', [p1.receipt_ref]);
    expect(staleP1.status).not.toBe(0);
    expect(f.stepOf(staleP1).state).not.toBe('completed');
    expect(JSON.stringify(staleP1.report)).toContain('存在更晚的同步骤读取回执');
    expect(f.stepOf(f.check('P1', [laterP1.receipt_ref])).state).toBe('completed');
  });
});

function phaseDispatchFixture() {
  const root = makeRoot('phase-dispatch-precommit-');
  const dir = join(root, 'quality/evidence/phase-dispatch/P1');
  const writeRole = (role, { commit = BASELINE, phaseId = 'P1' } = {}) => {
    put(dir, `${role}/executor-brief.md`, `# ${role} brief\n`);
    put(dir, `${role}/dispatch-receipt.json`, {
      role, target_commit: commit, dispatch_id: `dispatch-${role}-1`,
      observed_at: '2026-12-17T01:00:00+08:00', brief_ref: 'executor-brief.md', phase_id: phaseId,
    });
  };
  for (const role of ['dev', 'test', 'review']) writeRole(role);
  const card = put(root, 'quality/evidence/build-code/phase-progress-P1.json', { dispatches: { dev: 1, review: 1, test: 1, total: 3 } });
  const ledger = put(root, 'ledger.json', { subagent_dispatches: 3 });
  const close = (extra = []) => runNode(CHECKER, [
    '--consumer=phase-dispatch', `--task-path=${root}`, '--phase=P1', `--receipts-dir=${dir}`,
    `--stage-card=${card}`, `--session-ledger=${ledger}`,
    `--baseline-commit=${BASELINE}`, `--implementation-commit=${BASELINE}`, `--dispatch-window-start=${WINDOW}`, ...extra,
  ]);
  return { root, dir, writeRole, close };
}

describe('phaseDispatchGaps pre-commit review/test receipts', () => {
  it('accepts dev/test/review receipts targeting the baseline when implementation is uncommitted', () => {
    const run = phaseDispatchFixture().close();
    expect(run.status, run.stderr).toBe(0);
  });

  it('still rejects a review targeting a different commit than implementationCommit', () => {
    const run = phaseDispatchFixture().close([`--implementation-commit=${OTHER_COMMIT}`]);
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('DISPATCH_COMMIT_MISMATCH');
  });

  it('checks phase_id on dev and test receipts as well as review', () => {
    for (const role of ['dev', 'test']) {
      const f = phaseDispatchFixture();
      f.writeRole(role, { phaseId: 'P2' });
      const run = f.close();
      expect(run.status).toBe(1);
      expect(run.stderr).toContain('DISPATCH_RECEIPT_INVALID');
    }
  });

  it('ignores unrelated .json files in the receipts directory', () => {
    const f = phaseDispatchFixture();
    put(f.dir, 'notes.json', { note: 'not a role receipt' });
    const run = f.close();
    expect(run.status, run.stderr).toBe(0);
  });

  it('reports a missing review/dispatch-receipt.json by role name', () => {
    const f = phaseDispatchFixture();
    rmSync(join(f.dir, 'review/dispatch-receipt.json'));
    const run = f.close();
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('DISPATCH_RECEIPT_MISSING: 缺 review 角色的回执');
  });
});
