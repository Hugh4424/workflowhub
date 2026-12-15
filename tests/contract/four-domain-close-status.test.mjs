import { afterEach, describe, expect, it } from "vitest";

import {
  CURRENT_STATUS_DOMAINS,
  deriveCurrentCloseProjection,
  derivePhysicalDeliveryStatus,
} from "../../runtime/stage/current-close-projection.mjs";

const COMPLETE_FACTS = Object.freeze({
  delivery_committed: true,
  archive: true,
  merge: true,
  push: true,
  worktree_cleanup: true,
  formal_cleanup_safe: true,
  branch_cleanup: true,
  cleanup: { removed: true },
});

const PLAN = Object.freeze({
  schema_version: "task-close-plan.v1",
  task_id: "task",
  plan_hash: "plan-hash",
  steps: [
    { step_id: "commit-delivery", operation: "commit-delivery" },
    { step_id: "merge-task-branch", operation: "merge-task-branch" },
    { step_id: "archive-spec", operation: "archive-spec" },
    { step_id: "push-target-branch", operation: "push-target-branch" },
    { step_id: "cleanup", operation: "cleanup" },
  ],
});

function baseProjection(close = {}) {
  return deriveCurrentCloseProjection({
    task_id: "task",
    work_progress: { status: "ready", stage: "verify-code" },
    stage_quality: { status: "incomplete", gaps: ["code_review"] },
    root_causes: [{ root_cause_id: "code_review", status: "actionable", refs: ["facts.jsonl"] }],
    named_refs: [{ class: "K2", refs: ["facts.jsonl"] }],
    status_matrix: { status: "incomplete" },
    close,
  });
}

describe("S7 current close projection", () => {
  it("always returns the three stable domains plus named status facts", () => {
    const projection = baseProjection({ plan: null });

    expect(Object.keys(projection.domains)).toEqual([...CURRENT_STATUS_DOMAINS]);
    expect(projection.domains).toMatchObject({
      work_progress: { status: "ready" },
      stage_quality: { status: "incomplete" },
      physical_delivery: { status: "not_started" },
    });
    expect(projection.domains.stage_quality.gaps).toEqual(["code_review"]);
    expect(projection.root_causes).toEqual([{ root_cause_id: "code_review", status: "actionable", refs: ["facts.jsonl"] }]);
    expect(projection.named_refs).toEqual([{ class: "K2", refs: ["facts.jsonl"] }]);
    expect(projection).not.toHaveProperty("product_release");
  });

  it.each([
    ["no plan", { plan: null }, "not_started"],
    ["planned but incomplete", {
      plan: PLAN,
      step_records: [{ step_id: "cleanup", status: "failed", error: "permission denied" }],
      facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } },
    }, "incomplete"],
    ["physical facts without a completed result", {
      plan: PLAN,
      step_records: PLAN.steps.map((step) => ({ step_id: step.step_id, status: "completed" })),
      completed: null,
      facts: COMPLETE_FACTS,
    }, "incomplete"],
    ["deterministic cleanup completed", {
      plan: PLAN,
      step_records: PLAN.steps.map((step) => ({ step_id: step.step_id, status: "completed" })),
      completed: { schema_version: "task-close-completed.v1", task_id: "task", plan_hash: "plan-hash", status: "completed" },
      facts: COMPLETE_FACTS,
    }, "removed"],
    ["existing workspace", {
      plan: PLAN,
      workspace_mode: "existing",
      step_records: PLAN.steps.map((step) => ({ step_id: step.step_id, status: "completed" })),
      facts: { ...COMPLETE_FACTS, cleanup: { skipped: true, reason: "existing workspace is retained" } },
    }, "not_applicable_recorded"],
    ["physical read failure without a readable plan", { plan: null, read_error: "EIO" }, "unavailable"],
    ["physical read failure", { plan: PLAN, read_error: "EIO" }, "unavailable"],
    ["insufficient identity", { plan: PLAN, identity_status: "insufficient" }, "unknown"],
  ])("maps %s to one physical status", (_label, close, expected) => {
    expect(derivePhysicalDeliveryStatus(close)).toMatchObject({ status: expected });
  });

  it("keeps failed steps visible and does not invent a completed result", () => {
    const projection = baseProjection({
      plan: PLAN,
      step_records: [{ step_id: "cleanup", status: "failed", error: "permission denied" }],
      facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } },
    });

    expect(projection.domains.physical_delivery).toMatchObject({
      status: "incomplete",
      failed_steps: [{ step_id: "cleanup", error: "permission denied" }],
      next_action: expect.any(String),
    });
    expect(projection.close.completed).toBeNull();
  });

  it("projects recovered physical completion while retaining the immutable failed step", () => {
    const failedStep = { step_id: "cleanup", status: "failed", error: "transient permission denied" };
    const projection = baseProjection({
      plan: PLAN,
      step_records: [failedStep, ...PLAN.steps.filter((step) => step.step_id !== "cleanup").map((step) => ({ step_id: step.step_id, status: "completed" }))],
      completed: { schema_version: "task-close-completed.v1", task_id: "task", plan_hash: "plan-hash", status: "completed" },
      facts: COMPLETE_FACTS,
    });

    expect(projection.domains.physical_delivery).toMatchObject({ status: "removed" });
    expect(projection.close.step_records).toContainEqual(failedStep);
    expect(projection.close.completed).toMatchObject({ status: "completed", plan_hash: "plan-hash" });
  });

  it("separates immutable plan, step records, and the single completed result", () => {
    const stepRecords = PLAN.steps.map((step) => ({ step_id: step.step_id, status: "completed" }));
    const projection = baseProjection({ plan: PLAN, step_records: stepRecords, completed: null, facts: COMPLETE_FACTS });

    expect(projection.close.plan).toMatchObject({ plan_hash: "plan-hash" });
    expect(projection.close.step_records).toEqual(stepRecords);
    expect(projection.close.completed).toBeNull();
    expect(JSON.stringify(projection)).not.toMatch(/correction|recovery/);
  });
});

// ORACLE-CLOSE-ACTION: T002 read-only physical action, action state from
// existing confirmation/authorization originals, selector and inspect fields.
import * as closeProjection from "../../runtime/stage/current-close-projection.mjs";
import * as closeCore from "../../core/task-close.mjs";
import { taskCloseMain } from "../../tools/cli/task-close.mjs";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PLAN_REF = "quality/evidence/close/2026-10-03-001-close-plan.json";
const roots = [];
const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function actionOriginals({ operations = PLAN.steps.map(step => step.operation), grants = operations, confirmations } = {}) {
  const confirmationRef = {
    ref: "quality/evidence/human-confirmations/2026-10-03-001-close-confirmed.json",
    stage: "build-code",
    decision: "confirmed",
    reply: "Owned human: approve displayed close scope",
    material_refs: [PLAN_REF, `${PLAN_REF}#sha256=${"a".repeat(64)}`],
    covers_plan: true,
  };
  return {
    plan_ref: PLAN_REF,
    operations,
    confirmations: confirmations ?? [confirmationRef],
    authorizations: grants.map(operation => ({
      ref: `quality/evidence/git-authorizations/2026-10-03-001-authorize-${operation}.json`,
      operation,
      branch: "task/workflowhub/task",
      head: "1".repeat(40),
      confirmation_ref: confirmationRef.ref,
    })),
    unreadable: [],
  };
}

describe("T002 physical action and authorization originals", () => {
  it("ORACLE-CLOSE-ACTION: keeps next_action and adds one structured action from the same failed-step branch", () => {
    const originals = actionOriginals();
    const physical = derivePhysicalDeliveryStatus({
      plan: PLAN,
      step_records: [{ step_id: "cleanup", operation: "cleanup", status: "failed", error: "permission denied" }],
      facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } },
      plan_ref: PLAN_REF,
      source_ref: PLAN_REF,
      actor: "close-operator",
      action_originals: originals,
    });
    expect(physical).toMatchObject({
      status: "incomplete",
      next_action: "沿用同一 close plan，先读回失败步骤的现场状态，再补做未完成动作。",
      action: {
        state: "allowed",
        kind: "external",
        actor: "close-operator",
        object: expect.any(String),
        source_ref: PLAN_REF,
        recovery_condition: "沿用同一 close plan，先读回失败步骤的现场状态，再补做未完成动作。",
        required: true,
      },
    });
    expect(physical.action.gaps).toEqual([]);
  });

  it.each([
    ["missing authorization originals", []],
    ["narrowed authorization originals", ["commit-delivery"]],
  ])("ORACLE-CLOSE-ACTION: waiting when %s", (_label, grants) => {
    const physical = derivePhysicalDeliveryStatus({
      plan: PLAN,
      step_records: [{ step_id: "cleanup", operation: "cleanup", status: "failed", error: "permission denied" }],
      facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } },
      plan_ref: PLAN_REF, source_ref: PLAN_REF, actor: "close-operator",
      action_originals: actionOriginals({ grants }),
    });
    expect(physical.action.state).toBe("waiting");
    expect(physical.action.gaps.map(gap => gap.code)).toContain(grants.length ? "AUTHORIZATION_NARROWED" : "AUTHORIZATION_MISSING");
    expect(physical.action.gaps[0]).toMatchObject({ owner: expect.any(String), recovery_condition: expect.any(String) });
  });

  it("ORACLE-CLOSE-ACTION: missing plan/source/actor keeps the old six states and reports unknown with owner and recovery", () => {
    const physical = derivePhysicalDeliveryStatus({
      plan: PLAN,
      step_records: [{ step_id: "cleanup", operation: "cleanup", status: "failed", error: "permission denied" }],
      facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } },
    });
    expect(physical.status).toBe("incomplete");
    expect(physical.next_action).toEqual(expect.any(String));
    expect(physical.action.state).toBe("unknown");
    expect(physical.action.gaps[0]).toMatchObject({ code: expect.any(String), owner: expect.any(String), recovery_condition: expect.any(String) });
  });

  it("ORACLE-CLOSE-ACTION: resolveActionState reads existing confirmation and authorization plain values", () => {
    const action = { state: "unknown", kind: "external", actor: "close-operator", object: "close plan", source_ref: PLAN_REF, recovery_condition: "resume", required: true, gaps: [] };
    expect(closeProjection.resolveActionState?.(action, actionOriginals())).toBe("allowed");
    expect(closeProjection.resolveActionState?.(action, actionOriginals({ confirmations: [] }))).toBe("waiting");
    expect(closeProjection.resolveActionState?.(action, actionOriginals({ grants: [] }))).toBe("waiting");
    expect(closeProjection.resolveActionState?.({ ...action, source_ref: "unknown" }, actionOriginals())).toBe("unknown");
    expect(closeProjection.resolveActionState?.({ ...action, kind: "read" }, {})).toBe("allowed");
    const failedClose = { plan: PLAN, step_records: [{ step_id: "cleanup", operation: "cleanup", status: "failed", error: "permission denied" }], facts: { ...COMPLETE_FACTS, cleanup: { incomplete: true } }, plan_ref: PLAN_REF, source_ref: PLAN_REF, actor: "close-operator" };
    const noConfirmation = derivePhysicalDeliveryStatus({ ...failedClose, action_originals: actionOriginals({ confirmations: [] }) });
    expect(noConfirmation.action.gaps.map((gap) => gap.code)).toContain("CONFIRMATION_MISSING");
    expect(noConfirmation.action.gaps[0]).toMatchObject({ owner: expect.any(String), recovery_condition: expect.any(String) });
    const unreadable = actionOriginals();
    unreadable.unreadable = [{ ref: "quality/evidence/git-authorizations/broken.json", reason: "invalid JSON" }];
    const unreadablePhysical = derivePhysicalDeliveryStatus({ ...failedClose, action_originals: unreadable });
    expect(unreadablePhysical.action.gaps.map((gap) => gap.code)).toContain("AUTHORIZATION_UNREADABLE");
    expect(unreadablePhysical.action.gaps[0]).toMatchObject({ owner: expect.any(String), recovery_condition: expect.any(String) });
    // A grant for another confirmation, or for the wrong branch, must not make the action allowed.
    const base = actionOriginals();
    const planOriginals = {
      plan_ref: PLAN_REF, plan: {
        task_branch: "task/workflowhub/task", target_branch: "main",
        source_head: "1".repeat(40), target_head: "2".repeat(40),
      },
      operations: ["commit", "cleanup"],
      confirmations: [{ ...base.confirmations[0] }],
      authorizations: [
        { ref: "a1", operation: "commit", branch: "task/workflowhub/task", head: "1".repeat(40), confirmation_ref: base.confirmations[0].ref },
        { ref: "a2", operation: "cleanup", branch: "main", head: "2".repeat(40), confirmation_ref: base.confirmations[0].ref },
      ],
      unreadable: [],
    };
    expect(closeProjection.resolveActionState?.(action, planOriginals)).toBe("allowed");
    expect(closeProjection.resolveActionState?.(action, { ...planOriginals, authorizations: planOriginals.authorizations.map((grant) => ({ ...grant, branch: "wrong-branch" })) })).toBe("waiting");
    expect(closeProjection.resolveActionState?.(action, { ...planOriginals, authorizations: planOriginals.authorizations.map((grant) => ({ ...grant, confirmation_ref: "other-confirmation" })) })).toBe("waiting");
    // Same confirmation, same branch, different HEAD: the execution path would
    // reject AUTHORIZATION_HEAD_MISMATCH, so display must not say allowed.
    const wrongHead = { ...planOriginals, authorizations: planOriginals.authorizations.map((grant) => ({ ...grant, head: "f".repeat(40) })) };
    expect(closeProjection.resolveActionState?.(action, wrongHead)).toBe("waiting");
    const wrongHeadAction = { ...action, object: "close plan", source_ref: PLAN_REF };
    expect(closeProjection.resolveActionState?.(wrongHeadAction, wrongHead)).toBe("waiting");
  });
});

function latestPlanSelectorFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "workflowhub-close-selector-")));
  roots.push(root);
  const taskDir = join(root, "storage", "Projects", "workflowhub", "tasks", "close-selector");
  const dir = join(taskDir, "quality", "evidence", "close");
  return { root, taskDir, dir };
}

describe("T002 latest close plan selector", () => {
  it("ORACLE-CLOSE-ACTION: no plan, multiple plans and same timestamp candidates choose only the newest task-owned plan", () => {
    const { taskDir, dir } = latestPlanSelectorFixture();
    expect(closeCore.latestDeliveryClosePlanRef?.({ taskDir })).toBeNull();
    mkdirSync(dir, { recursive: true });
    for (const name of ["2026-10-03-001-close-plan.json", "2026-10-03-010-close-plan.json", "2026-10-03-002-close-plan.json", "2026-10-02-999-close-plan.json"]) {
      writeFileSync(join(dir, name), "{}");
    }
    writeFileSync(join(dir, "2026-10-03-011-close-plan.json.bak"), "{}");
    expect(closeCore.latestDeliveryClosePlanRef?.({ taskDir })).toBe(join(dir, "2026-10-03-010-close-plan.json"));
    writeFileSync(join(dir, "2026-10-03-012-close-plan.json"), "{}");
    expect(closeCore.latestDeliveryClosePlanRef?.({ taskDir })).toBe(join(dir, "2026-10-03-012-close-plan.json"));
  });
});

function closeFixture({ stages = ["make-decision"] } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "workflowhub-close-action-")));
  roots.push(root);
  const repo = join(root, "repo"), bare = join(root, "origin.git"), id = "close-action";
  const worktree = join(root, `repo-${id}`), taskDir = join(root, "storage", "Projects", "workflowhub", "tasks", id);
  const branch = `task/workflowhub/${id}`, source = `specs/${id}`;
  mkdirSync(repo); mkdirSync(bare); mkdirSync(taskDir, { recursive: true });
  git(repo, ["init", "-q", "-b", "main"]); git(repo, ["config", "user.name", "Owned close action"]); git(repo, ["config", "user.email", "owned@test.invalid"]);
  writeFileSync(join(repo, "README.md"), "base\n"); git(repo, ["add", "."]); git(repo, ["commit", "-qm", "base"]);
  git(bare, ["init", "--bare", "-q"]); git(repo, ["remote", "add", "origin", bare]); git(repo, ["push", "-q", "origin", "main"]);
  git(repo, ["worktree", "add", "-q", "-b", branch, worktree, "main"]);
  mkdirSync(join(worktree, source), { recursive: true });
  writeFileSync(join(worktree, source, "decision-log.md"), "# Decision\n"); writeFileSync(join(worktree, source, "spec.md"), "# Spec\n");
  git(worktree, ["add", "."]); git(worktree, ["commit", "-qm", "materials"]);
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({ schema_version: "1.0.0", project_name: "workflowhub", task_id: id, created_at: "2026-10-20T00:00:00Z", target_repo_root: repo, record_model: "vnext-single-write", activation_cohort: "post" }) + "\n");
  writeFileSync(join(taskDir, "facts.jsonl"), stages.map(stage => JSON.stringify({ task_id: id, record_kind: "stage", stage, source: "owned-test", created_at: "2026-10-20T00:00:00Z" })).join("\n") + "\n");
  return { root, repo, bare, id, worktree, taskDir, delivery: { remote: "origin", target_branch: "main", task_branch: branch, spec_source_path: source, spec_archive_path: `specs/archive/${id}` } };
}

describe("T002 inspectDeliveryCloseState exposes physical delivery, input and action", () => {
  it("ORACLE-CLOSE-ACTION: returns the same physical input for the projection and observes authorization removal/restore", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const confirmed = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, replyText: "Owned human: approve displayed close scope" });
    const grants = await closeCore.authorizeClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, confirmationRef: confirmed.confirmation_ref });
    expect(grants.length).toBeGreaterThan(0);
    const inspected = await closeCore.inspectDeliveryCloseState({ taskDir: f.taskDir, planRef: prepared.plan_ref, actor: "close-operator" });
    expect(inspected.physical_delivery_status).toBe("incomplete");
    expect(inspected.physical_delivery).toMatchObject({ status: "incomplete" });
    expect(inspected.physical_delivery.action).toMatchObject({
      state: "allowed", kind: "external", actor: "close-operator",
      source_ref: expect.stringMatching(/^quality\/evidence\/close\/\d{4}-\d{2}-\d{2}-\d{3}-close-plan\.json$/),
      object: expect.any(String),
      recovery_condition: prepared.plan.steps?.length ? expect.any(String) : expect.any(String),
    });
    // SPEC-R-06 action source: task-relative and actually locatable at that ref.
    expect(inspected.physical_delivery.action.source_ref.startsWith("/")).toBe(false);
    expect(existsSync(join(f.taskDir, inspected.physical_delivery.action.source_ref))).toBe(true);
    expect(inspected.physical_input).toMatchObject({
      plan_ref: prepared.plan_ref, source_ref: prepared.plan_ref, actor: "close-operator",
    });
    expect(inspected.physical_input.plan).toMatchObject({ task_id: f.id });
    const projected = deriveCurrentCloseProjection({
      task_id: f.id,
      work_progress: { status: "ready" },
      stage_quality: { status: "unknown" },
      close: inspected.physical_input,
    });
    expect(projected.domains.physical_delivery).toMatchObject({ status: "incomplete", action: { state: "allowed" } });

    const grantPaths = readdirSync(join(f.taskDir, "quality", "evidence", "git-authorizations")).filter(name => /-authorize-/.test(name)).map(name => join(f.taskDir, "quality", "evidence", "git-authorizations", name));
    expect(grantPaths.length).toBeGreaterThan(0);
    const removed = grantPaths.map(path => [path, readFileSync(path)]);
    for (const path of grantPaths) rmSync(path);
    const waiting = await closeCore.inspectDeliveryCloseState({ taskDir: f.taskDir, planRef: prepared.plan_ref, actor: "close-operator" });
    expect(waiting.physical_delivery.action.state).toBe("waiting");
    expect(waiting.physical_delivery.action.gaps.map(gap => gap.code)).toContain("AUTHORIZATION_MISSING");
    for (const [path, body] of removed) writeFileSync(path, body);
    const restored = await closeCore.inspectDeliveryCloseState({ taskDir: f.taskDir, planRef: prepared.plan_ref, actor: "close-operator" });
    expect(restored.physical_delivery.action.state).toBe("allowed");

    const passthrough = await taskCloseMain(["status", "--project=workflowhub", `--task=${f.id}`, `--task-path=${f.taskDir}`, `--plan-ref=${prepared.plan_ref}`], { cwd: f.worktree });
    expect(passthrough.physical_delivery).toMatchObject({ status: restored.physical_delivery.status, action: { kind: "external", source_ref: restored.physical_delivery.action.source_ref, recovery_condition: restored.physical_delivery.action.recovery_condition } });
    expect(passthrough.physical_delivery.action.source_ref.startsWith("/")).toBe(false);
    expect(existsSync(join(f.taskDir, passthrough.physical_delivery.action.source_ref))).toBe(true);
    expect(passthrough.physical_input).toMatchObject({ plan_ref: prepared.plan_ref, actor: "关闭 owner" });
  });
});

describe("T002 shared default plan selection (SPEC-T-03)", () => {
  it("ORACLE-CLOSE-ACTION: task-close status without --plan-ref picks the same latest task plan as the explicit entry", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const explicit = await taskCloseMain(["status", "--project=workflowhub", `--task=${f.id}`, `--task-path=${f.taskDir}`, `--plan-ref=${prepared.plan_ref}`], { cwd: f.worktree });
    const implicit = await taskCloseMain(["status", "--project=workflowhub", `--task=${f.id}`, `--task-path=${f.taskDir}`], { cwd: f.worktree });
    expect(implicit.plan_ref).toBe(prepared.plan_ref);
    expect(implicit.physical_input?.plan_ref).toBe(prepared.plan_ref);
    expect(implicit.physical_delivery).toMatchObject({ status: explicit.physical_delivery.status, action: explicit.physical_delivery.action });
  });
});

describe("T002 named authorization failures (STD-T-03)", () => {
  it("rejected confirmation keeps CONFIRMATION_REJECTED with its original ref", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const rejected = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, outcome: "rejected", replyText: "Owned human: reject displayed close scope" });
    const originals = closeCore.readActionAuthorization({ taskDir: f.taskDir, planRef: prepared.plan_ref });
    expect(originals.failures).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "confirmation", code: "CONFIRMATION_REJECTED", ref: rejected.confirmation_ref })]));
    const physical = derivePhysicalDeliveryStatus({ plan: prepared.plan, step_records: [], facts: {}, plan_ref: prepared.plan_ref, source_ref: prepared.plan_ref, actor: "close-operator", action_originals: originals });
    expect(physical.action.state).toBe("waiting");
    expect(physical.action.gaps.map((gap) => gap.code)).toContain("CONFIRMATION_REJECTED");
    expect(physical.action.gaps.find((gap) => gap.code === "CONFIRMATION_REJECTED").message).toContain(rejected.confirmation_ref);
    expect(physical.action.gaps.map((gap) => gap.code)).not.toContain("CONFIRMATION_MISSING");
  });

  it("an unreadable plan keeps a plan failure with ref instead of flattening to CONFIRMATION_MISSING", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const bytes = readFileSync(prepared.plan_ref);
    writeFileSync(prepared.plan_ref, "{broken");
    const originals = closeCore.readActionAuthorization({ taskDir: f.taskDir, planRef: prepared.plan_ref });
    expect(originals.plan_read).toMatchObject({ status: "failed", ref: prepared.plan_ref });
    const physical = derivePhysicalDeliveryStatus({ plan: prepared.plan, step_records: [], facts: {}, plan_ref: prepared.plan_ref, source_ref: prepared.plan_ref, actor: "close-operator", action_originals: originals });
    expect(physical.action.state).toBe("unknown");
    expect(physical.action.gaps[0].message).toContain(prepared.plan_ref);
    expect(physical.action.gaps.map((gap) => gap.code)).not.toContain("CONFIRMATION_MISSING");
    writeFileSync(prepared.plan_ref, bytes);
  });

  it("a changed plan bytes names CONFIRMATION_PLAN_CHANGED on its confirmation failure with ref", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const confirmed = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, replyText: "Owned human: approve displayed close scope" });
    writeFileSync(prepared.plan_ref, readFileSync(prepared.plan_ref, "utf8") + "\n");
    const originals = closeCore.readActionAuthorization({ taskDir: f.taskDir, planRef: prepared.plan_ref });
    expect(originals.failures).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "confirmation", code: "CONFIRMATION_PLAN_CHANGED", ref: confirmed.confirmation_ref })]));
  });
});

describe("T002 additional named authorization failures (STD-T-03)", () => {
  it("a changed remote scope names REMOTE_SCOPE_CHANGED instead of confirmation missing", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const confirmed = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, replyText: "Owned human: approve displayed close scope" });
    const other = join(f.root, "other-origin.git");
    mkdirSync(other);
    git(other, ["init", "--bare", "-q"]);
    git(f.repo, ["remote", "set-url", "origin", other]);
    const originals = closeCore.readActionAuthorization({ taskDir: f.taskDir, planRef: prepared.plan_ref });
    expect(originals.failures).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "confirmation", code: "REMOTE_SCOPE_CHANGED", ref: confirmed.confirmation_ref })]));
    const physical = derivePhysicalDeliveryStatus({ plan: prepared.plan, step_records: [], facts: {}, plan_ref: prepared.plan_ref, source_ref: prepared.plan_ref, actor: "close-operator", action_originals: originals });
    expect(physical.action.state).toBe("waiting");
    expect(physical.action.gaps.map((gap) => gap.code)).toContain("REMOTE_SCOPE_CHANGED");
    expect(physical.action.gaps.map((gap) => gap.code)).not.toContain("CONFIRMATION_MISSING");
  });

  it("an unreadable confirmation original stays AUTHORIZATION_UNREADABLE with its ref", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const confirmed = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, replyText: "Owned human: approve displayed close scope" });
    writeFileSync(confirmed.confirmation_ref, "{broken");
    const originals = closeCore.readActionAuthorization({ taskDir: f.taskDir, planRef: prepared.plan_ref });
    expect(originals.unreadable).toEqual(expect.arrayContaining([expect.objectContaining({ ref: confirmed.confirmation_ref })]));
    const physical = derivePhysicalDeliveryStatus({ plan: prepared.plan, step_records: [], facts: {}, plan_ref: prepared.plan_ref, source_ref: prepared.plan_ref, actor: "close-operator", action_originals: originals });
    expect(physical.action.state).toBe("waiting");
    expect(physical.action.gaps.map((gap) => gap.code)).toContain("AUTHORIZATION_UNREADABLE");
    expect(physical.action.gaps[0].message).toContain(confirmed.confirmation_ref);
  });
});

describe("T002 latest matching grant and push-task scope (OCR-032-12/13, STD-R-09/R-10)", () => {
  const action = { state: "unknown", kind: "external", actor: "close-operator", object: "close plan", source_ref: PLAN_REF, recovery_condition: "resume", required: true, gaps: [] };
  const confirmation = { ref: "quality/evidence/human-confirmations/2026-10-03-001-close-confirmed.json", stage: "build-code", decision: "confirmed", reply: "approve", material_refs: [PLAN_REF], covers_plan: true };
  const planInfo = {
    plan_ref: PLAN_REF,
    plan: { task_branch: "task/workflowhub/task", target_branch: "main", source_head: "1".repeat(40), target_head: "2".repeat(40) },
    confirmations: [confirmation], unreadable: [],
  };
  const grant = (name, operation, branch, head) => ({ ref: `quality/evidence/git-authorizations/${name}.json`, operation, branch, head, confirmation_ref: confirmation.ref });

  it("ORACLE-CLOSE-ACTION: the latest matching grant decides HEAD coverage instead of any older valid grant", () => {
    const oldValid = grant("2026-10-03-001-authorize-commit", "commit", "task/workflowhub/task", "1".repeat(40));
    const newInvalid = grant("2026-10-03-002-authorize-commit", "commit", "task/workflowhub/task", "f".repeat(40));
    expect(closeProjection.resolveActionState(action, { ...planInfo, operations: ["commit"], authorizations: [oldValid, newInvalid] })).toBe("waiting");
    const judged = closeProjection.resolveActionAuthorization(action, { ...planInfo, operations: ["commit"], authorizations: [oldValid, newInvalid] });
    expect(judged.gaps.map((gap) => gap.code)).toContain("AUTHORIZATION_HEAD_MISMATCH");
    const oldInvalid = grant("2026-10-03-001-authorize-commit", "commit", "task/workflowhub/task", "f".repeat(40));
    const newValid = grant("2026-10-03-002-authorize-commit", "commit", "task/workflowhub/task", "1".repeat(40));
    expect(closeProjection.resolveActionState(action, { ...planInfo, operations: ["commit"], authorizations: [oldInvalid, newValid] })).toBe("allowed");
  });

  it("ORACLE-CLOSE-ACTION: push-task keeps its own task-branch scope distinct from target-branch push", () => {
    const pushTask = grant("2026-10-03-001-authorize-push", "push", "task/workflowhub/task", "1".repeat(40));
    const pushTarget = grant("2026-10-03-002-authorize-push", "push", "main", "2".repeat(40));
    expect(closeProjection.resolveActionState(action, { ...planInfo, operations: ["push-task", "push"], authorizations: [pushTask, pushTarget] })).toBe("allowed");
    const noTaskPush = closeProjection.resolveActionAuthorization(action, { ...planInfo, operations: ["push-task", "push"], authorizations: [pushTarget] });
    expect(noTaskPush.state).toBe("waiting");
    expect(noTaskPush.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: "AUTHORIZATION_NARROWED", message: expect.stringContaining("push-task") })]));
    const wrongHead = grant("2026-10-03-001-authorize-push", "push", "task/workflowhub/task", "f".repeat(40));
    const headMismatch = closeProjection.resolveActionAuthorization(action, { ...planInfo, operations: ["push-task", "push"], authorizations: [wrongHead, pushTarget] });
    expect(headMismatch.state).toBe("waiting");
    expect(headMismatch.gaps.map((gap) => gap.code)).toContain("AUTHORIZATION_HEAD_MISMATCH");
  });
});


describe("T002 portable action source_ref (SPEC-R-06)", () => {
  it("ORACLE-CLOSE-ACTION: task-root absolute action sources become relative locatable refs; host paths outside the task root are filtered with a named gap", () => {
    const taskRoot = "/tmp/owned-portable-action";
    const relativeAction = closeProjection.portableActionSourceRef({
      state: "allowed", kind: "external", actor: "close-operator", object: "close plan",
      source_ref: `${taskRoot}/quality/evidence/close/2026-10-03-001-close-plan.json`,
      recovery_condition: "resume", required: true, gaps: [],
    }, taskRoot);
    expect(relativeAction).toMatchObject({
      state: "allowed",
      source_ref: "quality/evidence/close/2026-10-03-001-close-plan.json",
    });
    const outside = closeProjection.portableActionSourceRef({
      state: "allowed", kind: "external", actor: "close-operator", object: "close plan",
      source_ref: "/Users/host/foreign/close-plan.json",
      recovery_condition: "resume", required: true, gaps: [],
    }, taskRoot);
    expect(outside.source_ref).toBeNull();
    expect(outside.state).toBe("unknown");
    expect(outside.gaps).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "ACTION_SOURCE_REF_UNPORTABLE", owner: expect.any(String), recovery_condition: expect.any(String) }),
    ]));
    expect(outside.gaps[0].message).not.toContain("quality/evidence/close/");
    const symbolRef = closeProjection.portableActionSourceRef({
      state: "allowed", kind: "read", actor: "reader", object: "review",
      source_ref: "runtime/task/delivery-claims.mjs#readRouteCompletion",
      recovery_condition: "resume", required: false, gaps: [],
    }, taskRoot);
    expect(symbolRef.source_ref).toBe("runtime/task/delivery-claims.mjs#readRouteCompletion");
  });
});

describe("T002 round3 whole-confirmation coverage and verified step heads", () => {
  const action = { state: "unknown", kind: "external", actor: "close-operator", object: "close plan", source_ref: PLAN_REF, recovery_condition: "resume", required: true, gaps: [] };
  const planInfo = {
    plan_ref: PLAN_REF,
    plan: { task_branch: "task/workflowhub/task", target_branch: "main", source_head: "1".repeat(40), target_head: "2".repeat(40) },
    unreadable: [],
  };
  const confirmation = (ref) => ({ ref, stage: "build-code", decision: "confirmed", reply: "approve", material_refs: [PLAN_REF], covers_plan: true });
  const grant = (name, operation, branch, head, confirmationRef) => ({ ref: `quality/evidence/git-authorizations/${name}.json`, operation, branch, head, confirmation_ref: confirmationRef });

  it("ORACLE-CLOSE-ACTION: two confirmations each covering part of the group never make the group executable (OCR-037-13)", () => {
    const commitGrant = grant("2026-10-03-001-authorize-commit", "commit", "task/workflowhub/task", "1".repeat(40), "c1");
    const mergeGrant = grant("2026-10-03-001-authorize-merge", "merge", "main", "2".repeat(40), "c2");
    const originals = { ...planInfo, confirmations: [confirmation("c1"), confirmation("c2")], authorizations: [commitGrant, mergeGrant], operations: ["commit", "merge"] };
    expect(closeProjection.resolveActionState(action, originals)).toBe("waiting");
    const judged = closeProjection.resolveActionAuthorization(action, originals);
    expect(judged.state).toBe("waiting");
    expect(judged.gaps.map((gap) => gap.code)).toEqual(expect.arrayContaining(["AUTHORIZATION_NARROWED"]));
    expect(judged.gaps.every((gap) => /同一确认/.test(gap.message))).toBe(true);
    const full = { ...originals, confirmations: [confirmation("c1")], authorizations: [commitGrant, { ...mergeGrant, confirmation_ref: "c1" }] };
    expect(closeProjection.resolveActionState(action, full)).toBe("allowed");
  });

  it("ORACLE-CLOSE-ACTION: an unverified stale step HEAD is not a valid authorization head, at both reading entries (OCR-037-14)", async () => {
    const f = closeFixture();
    const prepared = await closeCore.prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    const confirmed = await closeCore.confirmClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, replyText: "Owned human: approve displayed close scope" });
    await closeCore.authorizeClosePlan({ taskDir: f.taskDir, planRef: prepared.plan_ref, confirmationRef: confirmed.confirmation_ref });
    const staleHead = "f".repeat(40);
    const authDir = join(f.taskDir, "quality", "evidence", "git-authorizations");
    const commitGrants = readdirSync(authDir).filter((name) => /-authorize-commit\.json$/.test(name)).map((name) => join(authDir, name));
    expect(commitGrants.length).toBeGreaterThan(0);
    for (const path of commitGrants) writeFileSync(path, readFileSync(path, "utf8").replace(/"head": "[a-f0-9]+"/, `"head": "${staleHead}"`));
    // A completed step row whose HEAD was not verified by the execution chain
    // (object absent / readback fails) must not contribute a step head.
    writeFileSync(join(f.taskDir, "quality", "evidence", "close", "2026-10-03-001-close-action.json"), JSON.stringify({
      task_id: f.id, plan_ref: prepared.plan_ref, operation: "commit", status: "completed",
      source_head: staleHead, target_head: prepared.plan.target_head,
    }));
    const inspected = await closeCore.inspectDeliveryCloseState({ taskDir: f.taskDir, planRef: prepared.plan_ref, actor: "close-operator" });
    expect(inspected.physical_delivery.action).toMatchObject({ state: "waiting" });
    expect(inspected.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: "AUTHORIZATION_HEAD_MISMATCH", owner: expect.any(String), recovery_condition: expect.any(String) })]));
    const passthrough = await taskCloseMain(["status", "--project=workflowhub", `--task=${f.id}`, `--task-path=${f.taskDir}`, `--plan-ref=${prepared.plan_ref}`], { cwd: f.worktree });
    expect(passthrough.physical_delivery.action).toMatchObject({ state: "waiting" });
    expect(passthrough.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: "AUTHORIZATION_HEAD_MISMATCH" })]));
  });
});
