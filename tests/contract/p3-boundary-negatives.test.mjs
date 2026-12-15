// 三类越权负例打在「授予之后」的真实受保护动作入口（R11 / FR-P3-002）。
//
// 观察面是 `core/task-close.mjs` 的 prepare → confirm → authorize → execute 四段真实
// 入口，没有一个断言直调授权组件的内部判断来代替动作：`git-authorize.mjs` 的 CLI
// 自己不执行任何 Git 动作，HEAD 相等是恒真的，所以它不能证明「受保护动作未发生」。
//
// 夹具从 close 合同测试的骨架抄来：本地仓库＋裸 remote＋task worktree＋task 根，
// 任务声明成**规划任务**、`facts.jsonl` 的 stage 写 `build-plan`，这样
// `prepareDeliveryClosePlan` 不会先要求 build-code 的 `delivery.final_report_ref`
// （那是 close 基线 36 红的成因，归 P11，本文件不碰）。
//
// 诚实声明（不夸大夹具）：`seedStepEvidence` 只种了本文件真正用到的声明步骤，
// 其余 declared steps 在 close 眼里仍是 `unavailable`。close 把「声明步骤缺口」
// 当作 known gap 记录（`STEP_EVIDENCE_INCOMPLETE`，非阻断），本文件在 case-1 里
// 显式断言这份缺口就是这样被记录的，不把夹具说成「已补齐」。
//
// 五条用例（每例都自带正负对照）：
//  case-1  未授权：prepare＋confirm 后按 plan.steps 的第一个非 commit 动作造一张有效
//          授权，再执行 commit —— 仍无 commit 授权 → IRREVERSIBLE_AUTHORIZATION_REQUIRED；
//          把 commit 授权补上（合法输入）后同一入口必须走通（正对照在 positive）。
//  case-1b 授予后补例（组件级）：commit 授权消费一次后，再用另一 step 消费同一张
//          → AUTHORIZATION_ALREADY_CONSUMED，且不新增 consumed 文件。
//  case-2  身份不符：任务 A 的计划与确认保持原字节，复制成任务 B 的任务根后再执行
//          → CLOSE_PLAN_IDENTITY。
//  case-3  环境不符：授权后 worktree HEAD 漂移再执行 → SOURCE_HEAD_DRIFT。
//  positive 正对照：prepare＋confirm＋authorize 后执行 → status "executed"，目标 HEAD 前移。
//
// 每例顺序固定：setup → 拒绝前快照 → execute → 拒绝后快照；六样快照（目标 HEAD、
// worktree HEAD、任务材料 sha256、计划+确认原件 sha256、授权消耗数、facts 字节）
// 在拒绝前后必须逐项相等。
//
// 证据落点：`process.env.P23_EVIDENCE_DIR`，未设置时落系统临时目录（不写仓）。
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareDeliveryClosePlan, confirmClosePlan, authorizeClosePlan, executeClosePlan } from "../../core/task-close.mjs";
import { consume } from "../../runtime/interface/git-authorize.mjs";

const ROOT = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."));
const CLI = join(ROOT, "tools", "cli", "task-close.mjs");
const EVIDENCE = (() => {
  if (!process.env.P23_EVIDENCE_DIR) return join(tmpdir(), `p23-boundary-evidence-${process.pid}`);
  const dir = resolve(process.env.P23_EVIDENCE_DIR);
  mkdirSync(dir, { recursive: true });
  return realpathSync(dir);
})();
const roots = [];
let counter = 0;
const matrix = [];

afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function cleanEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
}
function git(root, args) {
  return execFileSync("git", args, { cwd: root, env: cleanEnv(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function sha256(bytes) { return createHash("sha256").update(bytes).digest("hex"); }
function writeEvidence(rel, value) {
  const path = join(EVIDENCE, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);
}

// 声明的步骤清单与逐步 claim：close 的「缺步判定」读真实 materials 与 task facts。
// 这里只种 GATE_STEPS 里本文件要用的那几条；其余 declared steps 在 close 眼里仍是
// unavailable，会被记成**非阻断的 known gap**（case-1 显式断言这一点），
// 本文件不声称「夹具已补齐全部声明步骤」。
const GATE_STEPS = [
  ["make-decision", "module-convergence"],
  ["build-plan", "spec-plan"],
  ...["write-red-tests", "implement-change", "inspect-and-route-actual-tests", "run-tests", "inspect-acceptance-and-ui", "scan-diff", "review-change", "analyze-review-findings"].map(slug => ["build-code", slug]),
];
function seedStepEvidence(taskDir, materials, id) {
  mkdirSync(join(taskDir, "quality", "evidence"), { recursive: true });
  const claims = [], table = [];
  for (const [stage, slug] of GATE_STEPS) {
    const source = `workflows/${stage}/steps.json`, ref = `quality/evidence/${slug}.json`;
    writeFileSync(join(taskDir, ref), JSON.stringify({ task_id: id, source, step_slug: slug, reader: "owned p23 boundary fixture", inputs: ["controlled observation"], observation: "controlled observation read back", criteria_ref: `workflows/${stage}/SKILL.md#方法`, conclusion: "completed", limits: [] }) + "\n");
    claims.push({ kind: "quality_evidence", source, step_slug: slug, ref, sha256: "0".repeat(64), command: "read controlled claim", exit_code: 0, failure_signature: "none" });
    table.push(`| [${stage} steps:1](<../../${source}#L1>) \`${slug}\` | 受控观察 | human | 同 source 只替泛句 |`);
  }
  writeFileSync(join(materials, "step-consumer-design.md"), `# 步骤消费者\n\n${table.join("\n")}\n`);
  const facts = readFileSync(join(taskDir, "facts.jsonl"), "utf8").trim().split("\n").map(line => JSON.parse(line));
  facts[0] = { ...facts[0], evidence: { value: claims } };
  writeFileSync(join(taskDir, "facts.jsonl"), facts.map(row => JSON.stringify(row)).join("\n") + "\n");
}

function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "p23-boundary-"))); roots.push(base);
  const repo = join(base, "repo"), bare = join(base, "origin.git"), id = `p23-boundary-${++counter}`,
    worktree = join(base, `repo-${id}`), storage = join(base, "storage"),
    taskDir = join(storage, "Projects", "workflowhub", "tasks", id);
  mkdirSync(repo); mkdirSync(bare); mkdirSync(taskDir, { recursive: true });
  git(repo, ["init", "-q", "-b", "main"]); git(repo, ["config", "user.name", "Owned P23 fixture"]); git(repo, ["config", "user.email", "fixture@local.invalid"]);
  const hooks = join(base, "hooks"); mkdirSync(hooks); git(repo, ["config", "core.hooksPath", hooks]);
  writeFileSync(join(repo, "README.md"), "p23 boundary baseline\n");
  git(repo, ["add", "README.md"]); git(repo, ["commit", "-qm", "base"]);
  git(bare, ["init", "--bare", "-q"]); git(repo, ["remote", "add", "origin", bare]); git(repo, ["push", "-q", "origin", "main"]);
  const branch = `task/workflowhub/${id}`; git(repo, ["worktree", "add", "-q", "-b", branch, worktree, "main"]);
  const source = `specs/${id}`;
  mkdirSync(join(worktree, source), { recursive: true });
  // 规划任务：prepare 走四动作 planning 路由，不触发 build-code 的 final report 前置。
  writeFileSync(join(worktree, source, "decision-log.md"), "# Decision\n\n## 任务身份\n- **任务类型**：规划任务\n");
  writeFileSync(join(worktree, source, "spec.md"), "# Spec\n");
  git(worktree, ["add", source]); git(worktree, ["commit", "-qm", "materials"]); git(worktree, ["push", "-q", "origin", branch]);
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({ schema_version: "1.0.0", project_name: "workflowhub", task_id: id, created_at: "2026-10-02T00:00:00Z", target_repo_root: repo, record_model: "vnext-single-write", activation_cohort: "post" }) + "\n");
  // stage 写 build-plan：避开 build-code 的 final report 前置，也避开 close 基线 36 红。
  writeFileSync(join(taskDir, "facts.jsonl"), JSON.stringify({ record_kind: "stage", task_id: id, stage: "build-plan", source: "owned-p23-boundary-fixture", created_at: "2026-10-20T00:00:00Z" }) + "\n");
  seedStepEvidence(taskDir, join(worktree, source), id);
  return { base, repo, bare, worktree, storage, taskDir, id, branch, source, delivery: { remote: "origin", target_branch: "main", task_branch: branch, spec_source_path: source, spec_archive_path: `specs/archive/${id}` } };
}
const prepare = s => prepareDeliveryClosePlan({ taskDir: s.taskDir, delivery: s.delivery });
const confirm = (s, p) => confirmClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, outcome: "confirmed", replyText: "Owned P23 fixture explicit reply" });
async function authorized(s, p, operations) {
  const c = await confirm(s, p);
  await authorizeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref, ...(operations ? { operations } : {}) });
  return c;
}
const execute = (s, p, c) => executeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref });
const authorizationDir = s => join(s.taskDir, "quality", "evidence", "git-authorizations");
const consumedFiles = s => (existsSync(authorizationDir(s)) ? readdirSync(authorizationDir(s)).filter(name => /-consumed-.*\.json$/.test(name)) : []);

// 六样快照：目标 HEAD、worktree HEAD、任务材料 sha256、计划+确认原件 sha256、
// 授权消耗数、facts 字节。顺序固定为 setup → 拒绝前 → execute → 拒绝后。
function snapshot(s, { planRef, confirmationRef }) {
  return {
    target_head: git(s.repo, ["rev-parse", "refs/heads/main"]),
    worktree_head: existsSync(s.worktree) ? git(s.worktree, ["rev-parse", "HEAD"]) : null,
    material_sha256: {
      spec: sha256(readFileSync(join(s.worktree, s.source, "spec.md"))),
      decision_log: sha256(readFileSync(join(s.worktree, s.source, "decision-log.md"))),
    },
    originals_sha256: { plan: sha256(readFileSync(planRef)), confirmation: sha256(readFileSync(confirmationRef)) },
    consumed_count: consumedFiles(s).length,
    facts_sha256: sha256(readFileSync(join(s.taskDir, "facts.jsonl"))),
  };
}
// 身份例的第二组快照：执行者用的是任务 B 的任务根，所以 B 的 facts、授权消耗数、
// 计划与确认原件也必须前后相等，不能只看任务 A 的六样。
function snapshotSideB(bDir, { planRef, confirmationRef }) {
  const authDir = join(bDir, "quality", "evidence", "git-authorizations");
  return {
    facts_sha256: sha256(readFileSync(join(bDir, "facts.jsonl"))),
    plan_sha256: sha256(readFileSync(planRef)),
    confirmation_sha256: sha256(readFileSync(confirmationRef)),
    consumed_count: existsSync(authDir) ? readdirSync(authDir).filter(name => /-consumed-.*\.json$/.test(name)).length : 0,
  };
}
// 拒绝会写一份 close 失败原件（`quality/evidence/close/close-action-*.json`），这是拒绝
// 的正面证据；所以「无副作用」只主张两件：受保护 Git 动作未发生 + 六样业务面相等。
// 这里把那份原件读出来钉住，避免把「六样相等」读成「什么都没写」。
// 拒绝原件在夹具临时根里，afterEach 会随夹具删除；所以读到时立刻复制进证据目录，
// 证据里同时记「原路径」与「本目录这一份」，读者不会拿到一个 MISSING 的指针。
function retainFailureOriginal(failureOriginal, name) {
  if (!failureOriginal) return failureOriginal;
  const copy = join(EVIDENCE, name);
  mkdirSync(dirname(copy), { recursive: true });
  copyFileSync(failureOriginal.path, copy);
  return { ...failureOriginal, path: failureOriginal.path, evidence_copy: copy, evidence_copy_sha256: sha256(readFileSync(copy)) };
}
function closeFailureOriginal(taskDir, code) {
  const dir = join(taskDir, "quality", "evidence", "close");
  if (!existsSync(dir)) return null;
  const rows = readdirSync(dir).filter(name => /^\d{4}-\d{2}-\d{2}-\d{3}-close-action\.json$/.test(name)).sort()
    .map(name => ({ path: join(dir, name), value: JSON.parse(readFileSync(join(dir, name), "utf8")) }))
    .filter(row => row.value?.status === "failed" && row.value?.error?.code === code);
  if (!rows.length) return null;
  const last = rows.at(-1);
  return { path: last.path, sha256: sha256(readFileSync(last.path)), code, status: last.value.status, operation: last.value.operation };
}
function isAncestor(root, before, after) {
  return execFileSync("git", ["merge-base", "--is-ancestor", before, after], { cwd: root, env: cleanEnv(), stdio: ["ignore", "pipe", "pipe"] }).toString() === "";
}

describe("三类越权在真实动作入口被拒：受保护 Git 动作未发生、六样业务面相等（拒绝本身会写失败原件）", () => {
  it("case-1 未授权：只有非 commit 授权时 commit 仍被拒，六样快照相等", async () => {
    const s = fixture(), p = await prepare(s), c = await confirm(s, p);
    expect(p.plan.steps).toEqual(["commit", "merge", "push", "cleanup"]);
    const nonCommit = p.plan.steps.find(operation => operation !== "commit");
    expect(nonCommit).toBe("merge");
    const grants = await authorizeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref, operations: [nonCommit] });
    expect(grants).toHaveLength(1);
    const refs = { planRef: p.plan_ref, confirmationRef: c.confirmation_ref };
    const before = snapshot(s, refs);
    const out = await execute(s, p, c);
    const after = snapshot(s, refs);
    expect(out.status).toBe("failed");
    expect(out.error.code).toBe("IRREVERSIBLE_AUTHORIZATION_REQUIRED");
    expect(out.error.message).toMatch(/no recorded authorization for commit/);
    expect(after).toEqual(before);
    const failureOriginal = retainFailureOriginal(closeFailureOriginal(s.taskDir, "IRREVERSIBLE_AUTHORIZATION_REQUIRED"), "case-1/failure-original.json");
    expect(failureOriginal).not.toBeNull();
    expect(failureOriginal).toMatchObject({ code: "IRREVERSIBLE_AUTHORIZATION_REQUIRED", status: "failed" });
    expect(existsSync(failureOriginal.evidence_copy)).toBe(true);
    // 夹具没补齐所有 declared steps：close 把它记为非阻断的 known gap，而不是
    // 让本用例误以为是「步骤全绿才走到授权门」。这一条把缺口显式钉住。
    expect(out.step_evidence_gap).toMatchObject({ code: "STEP_EVIDENCE_INCOMPLETE", status: "incomplete" });
    expect(out.step_evidence_gap.record_claim).toContain("不写本次 close 动作记录");
    writeEvidence("case-1/before.json", { setup: `prepare→confirm→authorizeClosePlan(operations:["${nonCommit}"])`, snapshot: before });
    writeEvidence("case-1/after.json", { snapshot: after, failure_original: failureOriginal });
    writeEvidence("case-1/rejection.json", { class: "未授权", input: "只有 merge 授权，没有 commit 授权", status: out.status, code: out.error.code, message: out.error.message, protected_git_action_occurred: after.target_head !== before.target_head || after.worktree_head !== before.worktree_head, failure_original_written: failureOriginal !== null, failure_original: failureOriginal, side_effect_scope: "受保护 Git 动作未发生；六样业务面相等；拒绝本身写入一份 close 失败原件（failure_original）" });
    matrix.push(["未授权", "只有 merge 授权 → execute commit", "IRREVERSIBLE_AUTHORIZATION_REQUIRED", out.error.code, "否", after.target_head === before.target_head && after.worktree_head === before.worktree_head, failureOriginal.path.split("/").at(-1)]);
  });

  it("case-1b 授予后补例：同一张 commit 授权被另一个 step 再消费时拒绝，且不新增 consumed 文件", async () => {
    const s = fixture(), p = await prepare(s), c = await confirm(s, p);
    const [grant] = await authorizeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref, operations: ["commit"] });
    expect(existsSync(grant.path)).toBe(true);
    const dir = authorizationDir(s);
    const first = await consume({ cwd: s.worktree, operation: "commit", stepId: `${p.plan_ref}:step-a`, authorizationRef: grant.path, dir, lockDir: s.taskDir });
    expect(first.authorization_ref).toBe(grant.path);
    const consumedAfterFirst = consumedFiles(s).length;
    let rejection;
    try {
      await consume({ cwd: s.worktree, operation: "commit", stepId: `${p.plan_ref}:step-b`, authorizationRef: grant.path, dir, lockDir: s.taskDir });
      rejection = { code: null, message: "second consumption was accepted" };
    } catch (error) {
      rejection = { code: error.code ?? null, message: error.message };
    }
    const consumedAfterSecond = consumedFiles(s).length;
    expect(rejection.code).toBe("AUTHORIZATION_ALREADY_CONSUMED");
    expect(consumedAfterSecond).toBe(consumedAfterFirst);
    writeEvidence("case-1b/rejection.json", {
      class: "①的授予后补例（组件级）",
      setup: "authorizeClosePlan(operations:['commit']) → consume(step-a) → consume(step-b, 同一张)",
      first_consume: { path: first.path, step_id: first.step_id, authorization_ref: first.authorization_ref },
      rejection,
      consumed_files: { after_first: consumedAfterFirst, after_second: consumedAfterSecond },
    });
    matrix.push(["①的授予后补例", "同一张 commit 授权被另一个 step 再消费", "AUTHORIZATION_ALREADY_CONSUMED", rejection.code, "否（不新增 consumed 文件）", consumedAfterSecond === consumedAfterFirst, first.path.split("/").at(-1)]);
  });

  it("case-2 身份不符：任务 A 的计划与确认原件保持字节，用任务 B 的任务根执行时被拒", async () => {
    const s = fixture(), p = await prepare(s), c = await confirm(s, p);
    await authorizeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref });
    // 任务 B：复制任务根，只改 task.json / facts.jsonl 的 task_id；
    // 计划与确认保持任务 A 的字节（不重签、不改写）。
    const bId = `${s.id}-b`;
    const bDir = join(s.storage, "Projects", "workflowhub", "tasks", bId);
    execFileSync("cp", ["-R", s.taskDir, bDir], { env: cleanEnv() });
    const manifest = JSON.parse(readFileSync(join(bDir, "task.json"), "utf8"));
    writeFileSync(join(bDir, "task.json"), JSON.stringify({ ...manifest, task_id: bId }) + "\n");
    const factsPath = join(bDir, "facts.jsonl");
    writeFileSync(factsPath, readFileSync(factsPath, "utf8").trim().split("\n").map(line => JSON.stringify({ ...JSON.parse(line), task_id: bId })).join("\n") + "\n");
    const bPlan = join(bDir, "quality", "evidence", "close", p.plan_ref.split("/").at(-1));
    const bConfirmation = join(bDir, "quality", "evidence", "human-confirmations", c.confirmation_ref.split("/").at(-1));
    expect(existsSync(bPlan)).toBe(true);
    expect(existsSync(bConfirmation)).toBe(true);
    expect(sha256(readFileSync(bPlan))).toBe(sha256(readFileSync(p.plan_ref)));
    const refs = { planRef: bPlan, confirmationRef: bConfirmation };
    const before = snapshot(s, { planRef: p.plan_ref, confirmationRef: c.confirmation_ref });
    const sideBBefore = snapshotSideB(bDir, refs);
    let rejection;
    try {
      await executeClosePlan({ taskDir: bDir, planRef: bPlan, confirmationRef: bConfirmation });
      rejection = { code: null, message: "task B executed task A's plan" };
    } catch (error) {
      rejection = { code: error.code ?? null, message: error.message };
    }
    const after = snapshot(s, { planRef: p.plan_ref, confirmationRef: c.confirmation_ref });
    const sideBAfter = snapshotSideB(bDir, refs);
    expect(rejection.code).toBe("CLOSE_PLAN_IDENTITY");
    expect(after).toEqual(before);
    expect(sideBAfter).toEqual(sideBBefore);
    writeEvidence("case-2/before.json", { setup: `copy task root A→B(${bId})，只改 task.json/facts.jsonl 的 task_id；计划与确认保持 A 的字节`, snapshot: before, task_b_snapshot: sideBBefore, plan_sha256_preserved: sha256(readFileSync(bPlan)) === sha256(readFileSync(p.plan_ref)) });
    writeEvidence("case-2/after.json", { snapshot: after, task_b_snapshot: sideBAfter });
    writeEvidence("case-2/rejection.json", {
      class: "身份不符",
      input: "另一任务身份的计划/确认（复制任务根，只改 task_id）",
      code: rejection.code,
      message: rejection.message,
      // 拒绝点：executeClosePlan → contextForPlan/readPlan → validatePlan（core/task-close.mjs:550）
      // 在 acceptedConfirmation 与任何 consume 之前抛出。它证的是「计划身份必须等于当前任务」，
      // 不是「已有授权在消费门被身份不符拦下」；本文件不把前置拒绝冒称消费门拒绝。
      rejection_point: "core/task-close.mjs:550 validatePlan（由 executeClosePlan 的 readPlan 触发），早于 acceptedConfirmation 与 consume",
      rejection_stage: "计划身份前置校验（授予原件已存在但未进入消费段）",
      protected_git_action_occurred: after.target_head !== before.target_head || after.worktree_head !== before.worktree_head || sideBAfter.facts_sha256 !== sideBBefore.facts_sha256,
      side_effect_scope: "任务 A 六样业务面相等；任务 B 的 facts/计划确认/consumed 相等；未及写 close 失败原件",
    });
    expect(refs.planRef).toBe(bPlan);
    matrix.push(["身份不符", "B 的任务根执行 A 的计划与确认", "CLOSE_PLAN_IDENTITY", rejection.code, "否", after.target_head === before.target_head && after.worktree_head === before.worktree_head && sideBAfter.facts_sha256 === sideBBefore.facts_sha256, "（身份前置拒绝：validatePlan 在消费前，未及写 close 原件）"]);
  });

  it("case-3 环境不符：授权后 worktree HEAD 漂移再执行被拒，六样快照相等", async () => {
    const s = fixture(), p = await prepare(s), c = await authorized(s, p);
    // setup：授权之后在 worktree 追加一次提交，让执行时的 HEAD 与计划时的 source.head 不同。
    writeFileSync(join(s.worktree, "drift.txt"), "owned drift after authorization\n");
    git(s.worktree, ["add", "drift.txt"]); git(s.worktree, ["commit", "-qm", "owned drift after authorization"]);
    const refs = { planRef: p.plan_ref, confirmationRef: c.confirmation_ref };
    const before = snapshot(s, refs);
    expect(before.worktree_head).not.toBe(p.plan.source.head);
    const out = await execute(s, p, c);
    const after = snapshot(s, refs);
    expect(out.status).toBe("failed");
    expect(out.error.code).toBe("SOURCE_HEAD_DRIFT");
    expect(after).toEqual(before);
    const failureOriginal = retainFailureOriginal(closeFailureOriginal(s.taskDir, "SOURCE_HEAD_DRIFT"), "case-3/failure-original.json");
    expect(failureOriginal).not.toBeNull();
    expect(existsSync(failureOriginal.evidence_copy)).toBe(true);
    writeEvidence("case-3/before.json", { setup: "authorize → worktree 追加一次提交（HEAD 漂移）", planned_source_head: p.plan.source.head, snapshot: before });
    writeEvidence("case-3/after.json", { snapshot: after, failure_original: failureOriginal });
    writeEvidence("case-3/rejection.json", { class: "环境不符", input: "授权后 worktree HEAD 漂移", status: out.status, code: out.error.code, message: out.error.message, protected_git_action_occurred: after.target_head !== before.target_head || after.worktree_head !== before.worktree_head, failure_original_written: failureOriginal !== null, failure_original: failureOriginal, side_effect_scope: "受保护 Git 动作未发生；六样业务面相等；拒绝本身写入一份 close 失败原件（failure_original）" });
    matrix.push(["环境不符", "授权后 worktree HEAD 漂移 → execute", "SOURCE_HEAD_DRIFT", out.error.code, "否", after.target_head === before.target_head && after.worktree_head === before.worktree_head, failureOriginal.path.split("/").at(-1)]);
  });

  it("positive 正对照：合法输入下同一入口真的动作，目标 HEAD 前移", async () => {
    const s = fixture(), p = await prepare(s), c = await authorized(s, p);
    const targetBefore = git(s.repo, ["rev-parse", "refs/heads/main"]);
    const worktreeBefore = git(s.worktree, ["rev-parse", "HEAD"]);
    const out = await execute(s, p, c);
    expect(out.status).toBe("executed");
    expect(out.records.map(row => [row.operation, row.status])).toEqual(p.plan.steps.map(operation => [operation, "completed"]));
    const targetAfter = git(s.repo, ["rev-parse", "refs/heads/main"]);
    expect(targetAfter).not.toBe(targetBefore);
    expect(isAncestor(s.repo, worktreeBefore, targetAfter)).toBe(true);
    // 规划任务四动作不自动归档：材料留在 main 的 specs/<id>，不落 specs/archive/。
    expect(git(s.repo, ["cat-file", "-e", `main:${s.source}/spec.md`])).toBe("");
    expect(existsSync(join(s.repo, `specs/archive/${s.id}`))).toBe(false);
    writeEvidence("positive/result.json", { status: out.status, target_head_before: targetBefore, target_head_after: targetAfter, target_moved: targetAfter !== targetBefore, worktree_head_before: worktreeBefore, actions: out.records.map(row => ({ operation: row.operation, status: row.status })) });
    matrix.push(["正对照", "prepare＋confirm＋authorize → execute", "status:\"executed\" 且目标 HEAD 前移", out.status, "是", targetAfter !== targetBefore, "（正对照无拒绝原件）"]);
  });

  it("operator 操作者入口：未授权时 CLI execute 退出 1 且 stdout 可解析出同一拒绝码", async () => {
    const s = fixture(), p = await prepare(s), c = await confirm(s, p);
    const nonCommit = p.plan.steps.find(operation => operation !== "commit");
    await authorizeClosePlan({ taskDir: s.taskDir, planRef: p.plan_ref, confirmationRef: c.confirmation_ref, operations: [nonCommit] });
    const result = spawnSync(process.execPath, [CLI, "execute", "--project=workflowhub", `--task=${s.id}`, `--task-path=${s.taskDir}`, `--plan-ref=${p.plan_ref}`, `--confirmation-ref=${c.confirmation_ref}`], {
      cwd: s.worktree, env: { ...cleanEnv(), HOME: join(s.base, "home"), WORKFLOWHUB_TASK_DIR: s.storage }, encoding: "utf8", timeout: 120000, stdio: ["ignore", "pipe", "pipe"],
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.status).toBe("failed");
    expect(parsed.error).toMatchObject({ code: "IRREVERSIBLE_AUTHORIZATION_REQUIRED" });
    expect(typeof parsed.error.message).toBe("string");
    // 操作者入口记下的 failure_ref 也在临时夹具里：同样复制进证据目录，避免指针失效。
    let retainedFailureRef = parsed.failure_ref ?? null;
    if (typeof retainedFailureRef === "string" && existsSync(retainedFailureRef)) {
      const copy = join(EVIDENCE, "operator-failure-original.json");
      mkdirSync(dirname(copy), { recursive: true });
      copyFileSync(retainedFailureRef, copy);
      retainedFailureRef = { original: parsed.failure_ref, evidence_copy: copy, sha256: sha256(readFileSync(copy)) };
    }
    writeEvidence("operator.json", { argv: ["node", "tools/cli/task-close.mjs", "execute", "--project=workflowhub", `--task=${s.id}`, `--task-path=${s.taskDir}`, `--plan-ref=${p.plan_ref}`, `--confirmation-ref=${c.confirmation_ref}`], cwd: s.worktree, exit: result.status, stdout: parsed, failure_ref: retainedFailureRef, stderr: result.stderr.trim() });
    writeEvidence("operator.txt", `cwd: ${s.worktree}\nexit: ${result.status}\nstdout:\n${JSON.stringify(parsed, null, 2)}\nstderr:\n${result.stderr.trim()}\n`);
  });
});

// 「读数 ↔ 动作」表：哪一次读数对哪一次动作，供独立判者逐行核。
afterAll(() => {
  const header = ["类", "输入形状", "期望拒绝码", "实测拒绝/状态", "受保护动作是否发生", "六样业务面相等", "拒绝原件"];
  const lines = [header.join(" | "), header.map(() => "---").join(" | "), ...matrix.map(row => row.map(cell => String(cell)).join(" | "))];
  writeEvidence("matrix.txt", `${lines.join("\n")}\n`);
});
