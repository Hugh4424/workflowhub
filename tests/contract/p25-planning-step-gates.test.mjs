// ORACLE-P25-CONFIRM-BINDING / ORACLE-P25-CONFIRM-SCOPE /
// ORACLE-P25-REVIEW-VERSION / ORACLE-P25-DISPATCH-SUPPLY /
// ORACLE-P25-STEP8-SENTENCE.
//
// Phase card: specs/clean-architecture-planning-verify-20261212/phases/P25-planning-step-gates.md
// Every assertion drives the real CLI on an isolated task root + linked Git
// worktree; the only injected dependency is the review transport (`runReviewRound`),
// so a version refusal can be observed with a provable provider-call count of 0.
//
// Coverage limits (same as the card): this file proves the gates stop the named
// bad examples and let the same-version good examples through. It does not prove
// that what the host displayed equals what the confirmation read, that a review
// is any good, or that the host really launched the dispatched package.
import { describe, it, expect, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { recordConfirmation } from '../../runtime/interface/human-confirm.mjs';
import { stageRuntimeMain, stageRuntimeCliMain } from '../../tools/cli/stage-runtime.mjs';

const ROOT = resolve('.');
const DISPATCH = resolve('skills/decision-maker/scripts/dispatch.mjs');
const ID = 'plan-p25';
const MAP_REF = 'quality/evidence/decision-log-refs/talk/2026-12-14-001-prd-map.json';
const DISPLAY_REF = 'quality/evidence/decision-log-refs/talk/display.json';
const STEP2_REF = 'quality/evidence/decision-log-refs/talk/2026-12-14-001-step2-replies.json';
const RECOMPUTE_REF = 'quality/evidence/breakdown/2026-12-14-001-breakdown-recompute.json';
const CHAIN_REF = 'quality/tests/2026-12-14-001-minimal-chain.json';
// P26/R21: a planning approve-outline now has to carry the five supplies the
// confirm gate reads. The fixture supplies them; the assertions below are not
// weakened (they only count the refs this fixture actually records).
const OUTLINE_REFS = [MAP_REF, DISPLAY_REF, STEP2_REF, RECOMPUTE_REF, CHAIN_REF];
const STEP8_SENTENCE = '第 8 步纳入：逐卡核对「谁／何时／失败信号」与 `skills/task-breakdown/SKILL.md#breakdown-method` 的五问；由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/` 的 detail 回件；材料未提供的写覆盖限制并点名该卡。';

const sha256 = value => createHash('sha256').update(value).digest('hex');
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function makeCase({ taskType = '规划任务', withTasks = false, withPrd = true } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p25-')));
  roots.push(root);
  const repo = join(root, 'repo');
  const worktree = join(root, `repo-${ID}`);
  const storage = join(root, 'storage');
  const taskDir = join(storage, 'Projects', 'workflowhub', 'tasks', ID);
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  mkdirSync(repo);
  mkdirSync(taskDir, { recursive: true });
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.name', 'P25 fixture');
  git(repo, 'config', 'user.email', 'p25@example.invalid');
  writeFileSync(join(repo, 'README.md'), 'base\n');
  git(repo, 'add', '.');
  git(repo, 'commit', '-qm', 'base');
  git(repo, 'worktree', 'add', '-q', '-b', `task/workflowhub/${ID}`, worktree, 'main');
  const specs = join(worktree, 'specs', ID);
  mkdirSync(specs, { recursive: true });
  writeFileSync(join(specs, 'decision-log.md'), [
    '# Decision（受控夹具）', '',
    ...(taskType === null ? [] : ['## 任务身份', '', `| 任务类型 | ${taskType} |`, '']),
    '## 级别与路线', '', '- 用户选择：规划', '',
    '## 3. 包目录', '', '| 包 | 名字 |', '| --- | --- |', '| 包 1 | 包 1 的名字 |', '',
    '#### 需求意图表', '',
    '##### 需求 1：需求 1 的名字',
    '- **根本问题**：真实问题', '- **什么才算真被解决**：真实判据',
    '- **理解错的样子**：真实误解', '- **预期方案**：真实方向', '',
  ].join('\n'));
  const put = (base, rel, value) => {
    const file = join(base, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
    return file;
  };
  put(taskDir, 'task.json', {
    schema_version: '1.0.0', project_name: 'workflowhub', task_id: ID, created_at: '2026-12-14T00:00:00+08:00',
    target_repo_root: repo, workspace_mode: 'existing', workspace_root: worktree,
    record_model: 'vnext-single-write', activation_cohort: 'post',
  });
  put(taskDir, 'facts.jsonl', '');
  if (withPrd) put(specs, 'prd.md', '# 受控 PRD 骨架\n');
  if (withTasks) put(specs, 'tasks/T001-a.md', '# T001-a\n');
  const canonical = ['任务｜一句话目的｜task 文件', 'T001｜第一件事｜tasks/T001-a.md', ''].join('\n');
  const mapSha = sha256(Buffer.from(canonical, 'utf8'));
  put(taskDir, MAP_REF, {
    schema_version: 'prd-map.v1', task_id: ID, version: 'v1',
    rows: [{ task: 'T001', purpose: '第一件事', file: 'tasks/T001-a.md' }],
    map_sha256: mapSha, sha256: mapSha, answered_version: 'v1',
    display: { id: 'display-001', version: 'v1', displayed_at: '2026-12-13T12:00:00+08:00', host: 'controlled-host', map_sha256: mapSha },
  });
  put(taskDir, DISPLAY_REF, { id: 'display-001', version: 'v1', displayed_at: '2026-12-13T12:00:00+08:00', host: 'controlled-host', map_sha256: mapSha });
  put(taskDir, STEP2_REF, { schema_version: 'step2-replies.v1', answered_version: 'v1' });
  put(taskDir, RECOMPUTE_REF, { schema_version: 'breakdown-recompute.v1', reader_id: 'independent-reader' });
  put(taskDir, CHAIN_REF, { argv: ['node', '--version'], cwd: worktree, exit_code: 0, signal: null });
  put(taskDir, 'quality/evidence/breakdown/2026-12-14-001-intent-coverage-cards.md', [
    '## 意图翻译', '', '### 需求 1：需求 1 的名字',
    '- **根本问题**：真实问题', '- **什么才算真被解决**：真实判据',
    '- **理解错的样子**：真实误解', '- **预期方案**：真实方向', '',
    '## 覆盖', '', '### 覆盖表', '| 需求 | 覆盖 |', '| --- | --- |', '| 1 | 包 1 |', '',
    '### 方向一', '- 差集 = ∅', '', '### 方向二', '- 差集 = ∅', '',
    '## 每包人话卡', '', '### 包 1：包 1 的名字',
    '① 根本问题：同行正文可读。', '② 为什么这样解：真实理由与代价。',
    '③ 包含需求：需求原文一句。', '④ 合并理由：共享同一个问题。', '',
  ].join('\n'));
  git(worktree, 'add', '.');
  git(worktree, 'commit', '-qm', 'materials');
  return { root, repo, worktree, storage, taskDir, specs, git, put };
}

function withStorage(c, fn) {
  const saved = process.env.WORKFLOWHUB_TASK_DIR;
  process.env.WORKFLOWHUB_TASK_DIR = c.storage;
  return Promise.resolve().then(fn).finally(() => {
    if (saved === undefined) delete process.env.WORKFLOWHUB_TASK_DIR;
    else process.env.WORKFLOWHUB_TASK_DIR = saved;
  });
}

async function runConfirm(c, fields, stage = 'make-decision') {
  return withStorage(c, async () => {
    const input = join(c.root, `confirm-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    writeFileSync(input, `${JSON.stringify(fields, null, 2)}\n`);
    return stageRuntimeMain(['confirm', '--project=workflowhub', `--task=${ID}`, `--task-path=${c.taskDir}`,
      `--stage=${stage}`, `--input=${input}`], { cwd: c.worktree });
  });
}

const confirmationFiles = c => {
  const dir = join(c.taskDir, 'quality/evidence/human-confirmations');
  return existsSync(dir) ? readdirSync(dir).filter(name => name.endsWith('.json')).sort() : [];
};
const latestConfirmation = c => {
  const names = confirmationFiles(c);
  return names.length ? join(c.taskDir, 'quality/evidence/human-confirmations', names.at(-1)) : null;
};

const reviewFiles = c => {
  const dir = join(c.taskDir, 'quality/reviews');
  return existsSync(dir) ? readdirSync(dir).filter(name => name.endsWith('.json')).sort() : [];
};

function writeReview(c, {
  confirmationRef, confirmationSha, outlineRef, outlineSha,
  findings = [], status = 'available', name = '2026-12-14-001-make-decision-direction.json',
  planningBinding = true,
} = {}) {
  const record = {
    version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', review_track: 'direction',
    review_kind: null, review_scope: null, subject_kind: 'document', phase_id: null, surface: null,
    status, provider_results: [], findings,
    request: {
      stage: 'make-decision', review_track: 'direction',
      ...(planningBinding ? {
        subject: { planning_binding: { confirmation_ref: confirmationRef, confirmation_sha256: confirmationSha, outline_ref: outlineRef, outline_sha256: outlineSha } },
      } : {}),
    },
    authoritative: false,
  };
  c.put(c.taskDir, `quality/reviews/${name}`, record);
  return `quality/reviews/${name}`;
}

const minorFinding = () => [{
  id: 'F1', provider: 'controlled', severity: 'minor', path: 'specs/plan-p25/prd.md',
  issue: '受控 minor：任务卡缺一条失败信号', evidence: '受控夹具', lens: 'requirement-trace',
}];

function writeDisposition(c, reviewRef, items) {
  const ref = 'quality/evidence/reviews/plan-dispositions.json';
  c.put(c.taskDir, ref, { review_ref: reviewRef, items });
  return ref;
}

function writeContext(c, overrides = {}) {
  const upstream = join(c.taskDir, 'quality/evidence/upstream.md');
  writeFileSync(upstream, `dispatch_id: dispatch-prev\nobserved_at: ${new Date().toISOString()}\nbody\n`);
  const context = {
    name: '受控规划包', goal: '证明缺料不写 brief',
    requirements: [{ source: 'skills/backend-testing/SKILL.md#自动作业与对外传输', intent: '方法节必读' }],
    evidence: [upstream], boundaries: ['只读'], acceptance: ['缺料不派发'], open_questions: ['无'],
    output_path: join(c.root, 'out'), upstream_evidence: upstream,
    flow: 'planning',
    ...overrides,
  };
  if (context.flow === undefined || context.flow === null) delete context.flow;
  const path = join(c.root, 'context.json');
  writeFileSync(path, `${JSON.stringify(context, null, 2)}\n`);
  return path;
}

function runDispatch(c, contextPath, out) {
  return spawnSync(process.execPath, [DISPATCH, contextPath, '--out', out], {
    encoding: 'utf8', cwd: c.root,
    env: { ...process.env, WORKFLOWHUB_TASK_ROOT: c.taskDir, WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_DIR: c.storage },
  });
}

const outHasBriefs = out => existsSync(out) && readdirSync(out).includes('executor-brief.md');

describe('ORACLE-P25-CONFIRM-BINDING 确认时记下每条材料的字节身份', () => {
  it('a planning confirmation records material_bindings whose ref/bytes/sha256 match the real files', async () => {
    const c = makeCase();
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-outline', reply: '确认 display-001 版 v1 方向骨架',
      materialRefs: OUTLINE_REFS,
    });
    const path = latestConfirmation(c);
    expect(path).toBeTruthy();
    const record = JSON.parse(readFileSync(path, 'utf8'));
    expect(Array.isArray(record.material_bindings)).toBe(true);
    expect(record.material_bindings).toHaveLength(OUTLINE_REFS.length);
    for (const [index, ref] of OUTLINE_REFS.entries()) {
      const binding = record.material_bindings[index];
      const absolute = join(c.taskDir, ref);
      const bytes = readFileSync(absolute);
      expect(binding.ref).toBe(absolute);
      expect(binding.bytes).toBe(bytes.length);
      expect(binding.sha256).toBe(sha256(bytes));
    }
    // The plain path list is still recorded exactly as supplied.
    expect(record.material_refs).toEqual(OUTLINE_REFS);
  });

  it('a non-planning confirmation keeps exactly the historical field set', async () => {
    const c = makeCase();
    await runConfirm(c, { stage: 'build-code', decision: 'accepted', reply: '普通确认原话', materialRefs: [] }, 'build-code');
    const path = latestConfirmation(c);
    const record = JSON.parse(readFileSync(path, 'utf8'));
    expect(Object.keys(record).sort()).toEqual(['created_at', 'decision', 'head', 'material_refs', 'reply', 'stage'].sort());
    expect(record).not.toHaveProperty('material_bindings');
  });

  it('an unreadable planning material ref is a named refusal and leaves no confirmation file behind', async () => {
    const c = makeCase({ withTasks: true });
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: ['quality/evidence/decision-log-refs/talk/prd-map-404.json'],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_UNREADABLE' });
    expect(confirmationFiles(c)).toEqual(before);
  });

  it('a malformed materialBindings shape is refused before any record storage exists', async () => {
    const c = makeCase();
    const bad = [
      [{ ref: 'relative/path.md', bytes: 1, sha256: 'a'.repeat(64) }],
      [{ ref: join(c.taskDir, MAP_REF), bytes: -1, sha256: 'a'.repeat(64) }],
      [{ ref: join(c.taskDir, MAP_REF), bytes: 1, sha256: 'A'.repeat(64) }],
      [{ ref: join(c.taskDir, MAP_REF), bytes: 1 }],
    ];
    for (const materialBindings of bad) {
      const dir = join(c.root, `confirm-dir-${Math.random().toString(16).slice(2)}`);
      await expect(recordConfirmation({
        stage: 'make-decision', decision: 'approve-details', reply: '确认细节', materialRefs: [], materialBindings,
      }, { cwd: c.worktree, dir })).rejects.toMatchObject({ code: 'INVALID_MATERIAL_BINDINGS' });
      expect(existsSync(dir)).toBe(false);
    }
    // The conditional field belongs only to the planning branch; a non-planning
    // caller cannot write it even with a perfectly shaped list.
    await expect(recordConfirmation({
      stage: 'build-code', decision: 'accepted', reply: '普通确认',
      materialRefs: [], materialBindings: [{ ref: join(c.taskDir, MAP_REF), bytes: readFileSync(join(c.taskDir, MAP_REF)).length, sha256: sha256(readFileSync(join(c.taskDir, MAP_REF))) }],
    }, { cwd: c.worktree, dir: join(c.root, 'non-planning-bindings') })).rejects.toMatchObject({ code: 'INVALID_MATERIAL_BINDINGS' });
 });

  it('a parent-directory symlink that leaves the task root is refused instead of read', async () => {
    const c = makeCase({ withTasks: true });
    const outside = join(c.root, 'outside');
    mkdirSync(outside, { recursive: true });
    writeFileSync(join(outside, 'leak.md'), 'outside root\n');
    mkdirSync(join(c.taskDir, 'quality/evidence'), { recursive: true });
    symlinkSync(outside, join(c.taskDir, 'quality/evidence/link'));
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: ['quality/evidence/link/leak.md'],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_UNREADABLE' });
    expect(confirmationFiles(c)).toEqual(before);
  });

  it('an empty planning material list is refused as CONFIRMATION_MATERIAL_REQUIRED', async () => {
    const c = makeCase();
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-outline', reply: '确认骨架', materialRefs: [],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_REQUIRED' });
    expect(confirmationFiles(c)).toEqual(before);
  });

  it('a directory ref is refused as unreadable instead of counted as material', async () => {
    const c = makeCase();
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: ['quality/evidence'],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_UNREADABLE' });
    expect(confirmationFiles(c)).toEqual(before);
  });
});

describe('ORACLE-P25-CONFIRM-SCOPE 细节答复不能拿骨架那次顶', () => {
  it('the outline cycle (no tasks/T*.md yet) accepts evidence-area refs', async () => {
    const c = makeCase();
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-outline', reply: '确认 display-001 版 v1 骨架',
      materialRefs: OUTLINE_REFS,
    });
    const record = JSON.parse(readFileSync(latestConfirmation(c), 'utf8'));
    expect(record.material_bindings).toHaveLength(OUTLINE_REFS.length);
  });

  it('the detail cycle accepts prd.md plus every existing tasks/T*.md', async () => {
    const c = makeCase({ withTasks: true });
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: [`specs/${ID}/prd.md`, `specs/${ID}/tasks/T001-a.md`],
    });
    const record = JSON.parse(readFileSync(latestConfirmation(c), 'utf8'));
    expect(record.material_bindings.map(binding => binding.ref).sort()).toEqual([
      join(c.specs, 'prd.md'), join(c.specs, 'tasks', 'T001-a.md'),
    ].sort());
  });

  it('reusing the outline-cycle evidence refs once task files exist is refused and names the missing file', async () => {
    const c = makeCase({ withTasks: true });
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '骨架那次再提一次',
      materialRefs: OUTLINE_REFS,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_SCOPE', missing: ['prd.md', 'tasks/T001-a.md'] });
    expect(confirmationFiles(c)).toEqual(before);
  });

  it('prd.md alone is refused and the message lists the existing task file', async () => {
    const c = makeCase({ withTasks: true });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '只给 prd',
      materialRefs: [`specs/${ID}/prd.md`],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_SCOPE', missing: ['tasks/T001-a.md'] });
  });
});

describe('ORACLE-P25-REVIEW-VERSION 方向审只能对那一版开审', () => {
  const confirmationOf = async (c) => {
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-outline', reply: '确认 display-001 版 v1 方向骨架',
      materialRefs: OUTLINE_REFS,
    });
    const path = latestConfirmation(c);
    const record = JSON.parse(readFileSync(path, 'utf8'));
    const outlineBytes = readFileSync(join(c.taskDir, MAP_REF));
    const heading = `quality/evidence/human-confirmations/${path.split('/').at(-1)}`;
    return {
      confirmationPath: path,
      confirmationRef: heading,
      confirmationSha: sha256(readFileSync(path)),
      outlineRef: MAP_REF,
      outlineSha: sha256(outlineBytes),
      record,
    };
  };

  const runReview = async (c, services = {}) => withStorage(c, () => stageRuntimeCliMain([
    'review', '--action=record', '--stage=make-decision', '--project=workflowhub', `--task=${ID}`,
    `--task-path=${c.taskDir}`, '--input=quality/evidence/review-request.json',
  ], { cwd: c.worktree, services }));

  const fakeRunner = (state) => async (request) => {
    state.calls += 1;
    state.received = request;
    return { status: 'unavailable', outcome: 'unavailable', provider_results: [], findings: [],
      error: { code: 'CONTROLLED_UNAVAILABLE', message: 'controlled transport observation, not quality' } };
  };

  const writeRequest = (c, request) => c.put(c.taskDir, 'quality/evidence/review-request.json', { request });

  it('a matching version records confirmation_ref plus both digests and strips planning_binding from the runner request', async () => {
    const c = makeCase();
    const bound = await confirmationOf(c);
    const before = reviewFiles(c).length;
    const state = { calls: 0, received: null };
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      planning_binding: { confirmation_ref: bound.confirmationRef, outline_ref: bound.outlineRef },
      materials: { convergence_outline: { ref: bound.outlineRef, sha256: bound.outlineSha } },
    });
    await runReview(c, { runReviewRound: fakeRunner(state) });
    expect(state.calls).toBe(1);
    expect(state.received).not.toHaveProperty('planning_binding');
    const files = reviewFiles(c);
    expect(files).toHaveLength(before + 1);
    const record = JSON.parse(readFileSync(join(c.taskDir, 'quality/reviews', files.at(-1)), 'utf8'));
    const binding = record.request.subject.planning_binding;
    expect(binding).toEqual({
      confirmation_ref: bound.confirmationRef,
      confirmation_sha256: bound.confirmationSha,
      outline_ref: bound.outlineRef,
      outline_sha256: bound.outlineSha,
    });
  });

  it('a declared outline digest that differs by one character is refused before any provider call', async () => {
    const c = makeCase();
    const bound = await confirmationOf(c);
    const before = reviewFiles(c).length;
    const state = { calls: 0, received: null };
    const drifted = `${bound.outlineSha.slice(0, -1)}${bound.outlineSha.endsWith('0') ? '1' : '0'}`;
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      planning_binding: { confirmation_ref: bound.confirmationRef, outline_ref: bound.outlineRef, outline_sha256: drifted },
      materials: { convergence_outline: { ref: bound.outlineRef, sha256: bound.outlineSha } },
    });
    await expect(runReview(c, { runReviewRound: fakeRunner(state) }))
      .rejects.toMatchObject({ code: 'PLANNING_REVIEW_VERSION_MISMATCH' });
    expect(state.calls).toBe(0);
    expect(reviewFiles(c)).toHaveLength(before);
  });

  it('a real byte change in the outline is refused by the existing material reader as TASK_FILE_INVALID', async () => {
    const c = makeCase();
    const bound = await confirmationOf(c);
    const before = reviewFiles(c).length;
    const state = { calls: 0, received: null };
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      planning_binding: { confirmation_ref: bound.confirmationRef, outline_ref: bound.outlineRef },
      materials: { convergence_outline: { ref: bound.outlineRef, sha256: bound.outlineSha } },
    });
    writeFileSync(join(c.taskDir, MAP_REF), `${JSON.stringify({ rows: [['任务', '一句话目的', 'task 文件']] }, null, 2)}\n`);
    await expect(runReview(c, { runReviewRound: fakeRunner(state) }))
      .rejects.toMatchObject({ code: 'TASK_FILE_INVALID' });
    expect(state.calls).toBe(0);
    expect(reviewFiles(c)).toHaveLength(before);
  });

  it('a planning direction review without planning_binding is refused as a missing input', async () => {
    const c = makeCase();
    const state = { calls: 0, received: null };
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      materials: { convergence_outline: '受控大纲文本' },
    });
    await expect(runReview(c, { runReviewRound: fakeRunner(state) }))
      .rejects.toMatchObject({ code: 'PLANNING_REVIEW_INPUT_MISSING' });
    expect(state.calls).toBe(0);
    expect(reviewFiles(c)).toHaveLength(0);
  });

  it('a root/complex direction review (other task type, no planning_binding) still reaches the runner', async () => {
    const c = makeCase({ taskType: '普通任务' });
    const state = { calls: 0, received: null };
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      materials: { raw_requirement: '受控根路线方向审材料' },
    });
    await runReview(c, { runReviewRound: fakeRunner(state) });
    expect(state.calls).toBe(1);
    const files = reviewFiles(c);
    expect(files).toHaveLength(1);
    const record = JSON.parse(readFileSync(join(c.taskDir, 'quality/reviews', files.at(-1)), 'utf8'));
    expect(record.request.subject?.planning_binding).toBeUndefined();
  });

  it('an approve-details confirmation cannot stand in for the step-5 confirmation', async () => {
    const c = makeCase({ withTasks: true });
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: [`specs/${ID}/prd.md`, `specs/${ID}/tasks/T001-a.md`],
    });
    const detailsPath = latestConfirmation(c);
    const detailsRef = `quality/evidence/human-confirmations/${detailsPath.split('/').at(-1)}`;
    const outlineSha = sha256(readFileSync(join(c.taskDir, MAP_REF)));
    const state = { calls: 0, received: null };
    writeRequest(c, {
      stage: 'make-decision', review_track: 'direction',
      planning_binding: { confirmation_ref: detailsRef, outline_ref: MAP_REF },
      materials: { convergence_outline: { ref: MAP_REF, sha256: outlineSha } },
    });
    await expect(runReview(c, { runReviewRound: fakeRunner(state) }))
      .rejects.toMatchObject({ code: 'PLANNING_REVIEW_INPUT_MISSING' });
    expect(state.calls).toBe(0);
    expect(reviewFiles(c)).toHaveLength(0);
  });
});

describe('ORACLE-P25-DISPATCH-SUPPLY 缺一件就不写 brief', () => {
  async function boundCase({ findings = [], taskType = '规划任务', withTasks = false } = {}) {
    const c = makeCase({ taskType, withTasks });
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-outline', reply: '确认 display-001 版 v1 方向骨架',
      materialRefs: OUTLINE_REFS,
    });
    const confirmationPath = latestConfirmation(c);
    const confirmationRef = `quality/evidence/human-confirmations/${confirmationPath.split('/').at(-1)}`;
    const confirmationSha = sha256(readFileSync(confirmationPath));
    const outlineSha = sha256(readFileSync(join(c.taskDir, MAP_REF)));
    const reviewRef = writeReview(c, {
      confirmationRef, confirmationSha, outlineRef: MAP_REF, outlineSha, findings,
    });
    return { ...c, confirmationPath, confirmationRef, confirmationSha, outlineRef: MAP_REF, outlineSha, reviewRef };
  }

  it('a fully supplied planning package writes three briefs and the executor brief names both supplies', async () => {
    const c = await boundCase({ findings: minorFinding() });
    const dispositionRef = writeDisposition(c, c.reviewRef, [{
      finding_id: 'F1', status: 'fixed', original_fact: '缺失败信号', source: '受控审查 F1',
      consequence: '任务无法判失败', next_action: '补一条失败信号',
    }]);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { review_dispositions: dispositionRef }), out);
    expect(result.status, result.stderr).toBe(0);
    expect(outHasBriefs(out)).toBe(true);
    const executor = readFileSync(join(out, 'executor-brief.md'), 'utf8');
    expect(executor).toContain(`第 5 步确认：${c.confirmationRef}（sha256 ${c.confirmationSha}）`);
    expect(executor).toContain(`第 6 步方向审：${c.reviewRef}（available）`);
  });

  it('an unavailable direction review with partial findings passes with its coverage line instead of a disposition gate', async () => {
    const c = await boundCase();
    const recordPath = join(c.taskDir, 'quality/reviews', c.reviewRef.split('/').at(-1));
    const record = JSON.parse(readFileSync(recordPath, 'utf8'));
    writeFileSync(recordPath, `${JSON.stringify({
      ...record, status: 'unavailable', findings: [{ id: 'F9', severity: 'minor', issue: 'provider 没跑完' }],
      error: { code: 'PROVIDER_UNAVAILABLE', message: 'controlled provider failure' },
    }, null, 2)}\n`);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status, result.stderr).toBe(0);
    const executor = readFileSync(join(out, 'executor-brief.md'), 'utf8');
    expect(executor).toContain(`第 6 步方向审：${c.reviewRef}（unavailable（PROVIDER_UNAVAILABLE））；覆盖限制见 ${c.reviewRef}`);
  });

  it('a rewrite of prd.md after confirmation does not self-lock the gate', async () => {
    const c = await boundCase();
    writeFileSync(join(c.specs, 'prd.md'), '# PRD 骨架\n\n第 7 步合法续写的一段。\n');
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status, result.stderr).toBe(0);
    expect(outHasBriefs(out)).toBe(true);
  });

  it('a missing confirmation record refuses with PLANNING_SUPPLY_UNMET and creates no output directory', async () => {
    const c = await boundCase();
    rmSync(c.confirmationPath);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('a missing direction review record refuses with PLANNING_SUPPLY_UNMET', async () => {
    const c = await boundCase();
    rmSync(join(c.taskDir, c.reviewRef));
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('a confirmation file changed after the review refuses with PLANNING_SUPPLY_CONFIRM_DRIFT', async () => {
    const c = await boundCase();
    const record = JSON.parse(readFileSync(c.confirmationPath, 'utf8'));
    writeFileSync(c.confirmationPath, `${JSON.stringify({ ...record, reply: `${record.reply}（已被改）` }, null, 2)}\n`);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_CONFIRM_DRIFT');
    expect(existsSync(out)).toBe(false);
  });

  it('one missing minor finding disposition refuses instead of letting the package through', async () => {
    const c = await boundCase({ findings: minorFinding() });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(result.stderr).toContain('F1');
    expect(existsSync(out)).toBe(false);
  });

  it('accepted_risk without a real user reply refuses because the finding is not actually accepted', async () => {
    const c = await boundCase({ findings: minorFinding() });
    const dispositionRef = writeDisposition(c, c.reviewRef, [{
      finding_id: 'F1', status: 'accepted_risk', original_fact: '缺失败信号', source: '受控审查 F1',
      consequence: '任务无法判失败', next_action: '接受风险',
    }]);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { review_dispositions: dispositionRef }), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('two matching direction reviews are ambiguous instead of picking one', async () => {
    const c = await boundCase();
    writeReview(c, {
      confirmationRef: c.confirmationRef, confirmationSha: c.confirmationSha,
      outlineRef: c.outlineRef, outlineSha: c.outlineSha,
      name: '2026-12-14-002-make-decision-direction.json',
    });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_REVIEW_AMBIGUOUS');
    expect(existsSync(out)).toBe(false);
  });

  it('an unknown task type plus an explicit planning declaration still runs the gate (fail-closed by declaration)', async () => {
    const c = await boundCase({ taskType: null });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { flow: 'planning' }), out);
    expect(result.status, result.stderr).toBe(0);
    expect(outHasBriefs(out)).toBe(true);
  });

  it('a task-type planning declaration alone is enough to run the supply gate', async () => {
    const c = await boundCase({ taskType: '规划任务' });
    rmSync(c.confirmationPath);
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { flow: null }), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('an explicit planning declaration on a known other task type is a named route conflict', async () => {
    const c = await boundCase({ taskType: '普通任务' });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { flow: 'planning' }), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_ROUTE_CONFLICT');
    expect(existsSync(out)).toBe(false);
  });

  it('a known normal route that carries both shared P3 fields is not mistaken for the planning route', async () => {
    const c = await boundCase({ taskType: '普通任务' });
    const section9 = join(c.taskDir, 'quality/evidence/section9.json');
    writeFileSync(section9, '{}\n');
    const authorization = join(c.taskDir, 'quality/evidence/authorization.json');
    writeFileSync(authorization, '{}\n');
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, {
      flow: null, stage: 'make-decision', section9_review: section9, dispatch_authorization: authorization,
    }), out);
    expect(result.stderr).not.toContain('PLANNING_SUPPLY_UNMET');
    expect(result.stderr).not.toContain('PLANNING_ROUTE_CONFLICT');
    expect(result.stderr).toContain('DISPATCH_PRECONDITION_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('an undeclared context carrying both shared P3 fields is decided by the P3 research gate, not the planning supply gate', async () => {
    const c = makeCase({ taskType: null });
    const section9 = join(c.taskDir, 'quality/evidence/section9.json');
    writeFileSync(section9, '{}\n');
    const authorization = join(c.taskDir, 'quality/evidence/authorization.json');
    writeFileSync(authorization, '{}\n');
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, {
      flow: null, stage: 'make-decision', section9_review: section9, dispatch_authorization: authorization,
    }), out);
    expect(result.status).toBe(1);
    // P30 修 P25 回归：两个 P3 共用字段不再等于规划路线。缺席任务身份时由
    // P3 的研究出口拦下（fail-closed 仍在，拒绝码不同）。
    expect(result.stderr).toContain('DISPATCH_PRECONDITION_UNMET');
    expect(result.stderr).not.toContain('PLANNING_SUPPLY_UNMET');
    expect(existsSync(out)).toBe(false);
  });

  it('an approve-details confirmation is not accepted as the step-5 supply', async () => {
    const c = makeCase({ withTasks: true });
    await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-details', reply: '确认细节',
      materialRefs: [`specs/${ID}/prd.md`, `specs/${ID}/tasks/T001-a.md`],
    });
    const detailsPath = latestConfirmation(c);
    const detailsRef = `quality/evidence/human-confirmations/${detailsPath.split('/').at(-1)}`;
    writeReview(c, {
      confirmationRef: detailsRef,
      confirmationSha: sha256(readFileSync(detailsPath)),
      outlineRef: MAP_REF,
      outlineSha: sha256(readFileSync(join(c.taskDir, MAP_REF))),
    });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c), out);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('PLANNING_SUPPLY_UNMET');
    expect(result.stderr).toContain('approve-outline');
    expect(existsSync(out)).toBe(false);
  });

  it('a normal task with no task-type declaration and no planning declaration keeps the old behaviour', async () => {
    const c = makeCase({ taskType: null });
    const out = join(c.root, 'dispatch-out');
    const result = runDispatch(c, writeContext(c, { flow: null }), out);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stderr).not.toContain('PLANNING_SUPPLY_UNMET');
    expect(result.stderr).not.toContain('PLANNING_ROUTE_CONFLICT');
    expect(outHasBriefs(out)).toBe(true);
  });
});

describe('ORACLE-P25-STEP8-SENTENCE 第 8 步有一句能判的处置', () => {
  const read = path => readFileSync(resolve(ROOT, path), 'utf8');
  const THIRD_PLACE = 'specs/clean-architecture-planning-verify-20261212/step-consumer-design.md';

  it('the same sentence is present exactly once in all three declared places', () => {
    const steps = read('workflows/make-decision/flows/planning/steps.json');
    const skill = read('workflows/make-decision/flows/planning/SKILL.md');
    const material = read(THIRD_PLACE);
    expect(steps.split(STEP8_SENTENCE)).toHaveLength(2);
    expect(skill.split(STEP8_SENTENCE)).toHaveLength(2);
    expect(material.split(STEP8_SENTENCE)).toHaveLength(2);
    expect(STEP8_SENTENCE).toContain('#breakdown-method');
    expect(STEP8_SENTENCE).toContain('quality/reviews/');
    expect(STEP8_SENTENCE).toContain('覆盖限制');
  });

  it('steps 6/7/9 carry the judging sentences they must consume', () => {
    const steps = read('workflows/make-decision/flows/planning/steps.json');
    const skill = read('workflows/make-decision/flows/planning/SKILL.md');
    expect(steps).toContain('读回本次骨架与同版问答');
    expect(skill).toContain('读回本次骨架与同版问答');
    expect(steps).toContain('缺供件即停');
    expect(skill).toContain('缺供件即停');
    expect(steps).toContain('不能用骨架答复代替');
    expect(steps).toContain('按展示字节摘要');
    expect(skill).toContain('不能用骨架答复代替');
    expect(skill).toContain('按展示字节摘要');
    expect(steps).toContain('确认调用时读到的字节');
    expect(skill).toContain('确认调用时读到的字节');
  });

  it('the review contract and the package-context template name the new record shapes', () => {
    expect(read('skills/wh-review/contracts/make-decision.md')).toContain('request.subject.planning_binding');
    expect(read('skills/decision-maker/templates/package-context.md')).toContain('review_dispositions');
  });
});
