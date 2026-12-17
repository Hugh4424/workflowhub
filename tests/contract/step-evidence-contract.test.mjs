import { afterEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { runStageStepsCheck } from "../../tools/cli/check-stage-steps.mjs";
import { appendStepEvidence, verifyStepEvidence } from "../../runtime/task/task-store.mjs";

const REPO_ROOT = resolve(import.meta.dirname, "../..");
const STEP_CLI = join(REPO_ROOT, "runtime/interface/record-step-evidence.mjs");

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function put(base, path, value) {
  const file = join(base, path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
}

function inspect({ evidence, facts = "", files = [], material = "# Controlled\n## 级别与路线\n- 推荐级别：复杂\n", methodAnchor }) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "declared-evidence-")));
  roots.push(root);
  const repo = join(root, "repo"), task = join(root, "task"), materialRoot = join(root, "materials");
  const source = "workflows/make-decision/steps.json";
  const step = {
    step_id: 1, step_slug: "case-step",
    observable_result: "Controlled. 判定消费：workflows/make-decision/SKILL.md#方法；原件：controlled original",
    completion_evidence: evidence,
    ...(methodAnchor ? { method_anchor: methodAnchor } : {}),
  };
  put(repo, "workflows/make-decision/SKILL.md", "# Controlled\n## 方法\nOwned observation.\n");
  put(repo, source, { schema_version: "2.0.0", stage_slug: "make-decision", steps: [step] });
  put(task, "task.json", { schema_version: "1.0.0", project_name: "controlled", task_id: "declared-evidence",
    baseline_commit: "HEAD", target_repo_root: repo, activation_cohort: "post" });
  put(task, "facts.jsonl", facts);
  put(materialRoot, "decision-log.md", material);
  put(materialRoot, "step-consumer-design.md", "| [controlled](../../workflows/make-decision/steps.json#L1) `case-step` | observation | human | owner |\n");
  for (const [path, value] of files) put(task, path, value);
  return runStageStepsCheck({ taskPath: task, materialRoot, repoRoot: repo, stage: "make-decision" });
}

describe("ORACLE-DECLARED-EVIDENCE real kind, identity and navigation", () => {
  it("dispatches a review declaration changed to test through command-receipt comparison", () => {
    const report = inspect({
      evidence: [{ kind: "test", uri_or_path: "quality/reviews/current.json" }, { kind: "phase_task_facts", uri_or_path: "facts.jsonl" }],
      files: [["quality/reviews/current.json", { stage: "make-decision", status: "available", findings: [] }]],
    });
    const row = report.stages[0].steps[0];
    expect(row.evidence[0].present, "review JSON is not an argv/cwd/exit command receipt").toBe(false);
    expect(`${row.evidence[0].reason ?? ""}${row.gap ?? ""}`).toMatch(/命令|捕获|argv|cwd|exit/i);
  });

  it("keeps a non-empty shared directory as navigation rather than completion evidence", () => {
    const report = inspect({
      evidence: [{ kind: "review", uri_or_path: "quality/reviews/" }, { kind: "phase_task_facts", uri_or_path: "facts.jsonl" }],
      files: [["quality/reviews/unrelated.json", { stage: "make-decision", status: "available" }]],
    });
    expect(report.stages[0].steps[0].evidence[0].present).toBe(false);
  });

  it("rejects a missing method_anchor instead of silently falling back to the root method", () => {
    const report = inspect({
      evidence: [{ kind: "decision_log_section", uri_or_path: "decision-log.md#级别与路线" }, { kind: "phase_task_facts", uri_or_path: "facts.jsonl" }],
    });
    expect(report.stages[0].definition).toBe("unavailable");
    expect(report.errors.join("\n")).toMatch(/method_anchor|方法入口/);
  });

  it("rejects multiple otherwise eligible dynamic originals instead of taking the latest", () => {
    const source = "workflows/make-decision/steps.json";
    const facts = JSON.stringify({
      record_kind: "stage", task_id: "declared-evidence", stage: "make-decision", source: "controlled",
      evidence: { value: [
        { ref: "quality/evidence/old.json", source, step_slug: "case-step" },
        { ref: "quality/evidence/new.json", source, step_slug: "case-step" },
      ] },
    }) + "\n";
    const report = inspect({
      evidence: [{ kind: "task_original_ref", uri_or_path: "facts.jsonl#diff-commit" }, { kind: "phase_task_facts", uri_or_path: "facts.jsonl" }],
      facts,
      files: [
        ["quality/evidence/old.json", { task_id: "declared-evidence", result: "old" }],
        ["quality/evidence/new.json", { task_id: "declared-evidence", result: "new" }],
      ],
    });
    const row = report.stages[0].steps[0];
    expect(row.state).not.toBe("completed");
    expect(`${report.errors.join("\n")}${row.gap ?? ""}${JSON.stringify(row.evidence)}`).toMatch(/歧义|多份|多个|唯一/);
  });
});

describe("registered workspace step evidence", () => {
  const command = "node --test gate.test.mjs";
  const source = "workflows/make-decision/steps.json";
  const ref = "quality/evidence/steps/make-decision-1.json";
  const receiptRef = "quality/tests/capture.json";
  const git = (cwd, args) => {
    const result = spawnSync("git", args, { cwd, encoding: "utf8" });
    if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
    return result.stdout.trim();
  };
  function workspaceFixture() {
    const base = realpathSync(mkdtempSync(join(tmpdir(), "pr4-step-auth-")));
    roots.push(base);
    const repo = join(base, "repo"), taskId = "pr4-step-auth", task = join(base, "task");
    const worktree = join(base, `repo-${taskId}`);
    mkdirSync(repo, { recursive: true });
    git(repo, ["init", "-q"]);
    git(repo, ["config", "user.name", "Fixture"]);
    git(repo, ["config", "user.email", "fixture@example.invalid"]);
    put(repo, "README.md", "# fixture\n");
    git(repo, ["add", "README.md"]);
    git(repo, ["commit", "-qm", "baseline"]);
    git(repo, ["worktree", "add", "-q", "-b", `task/pr4/${taskId}`, worktree, "HEAD"]);
    put(task, "task.json", {
      schema_version: "1.0.0", project_name: "pr4", task_id: taskId,
      baseline_commit: git(repo, ["rev-parse", "HEAD"]), target_repo_root: repo, activation_cohort: "post",
    });
    put(task, "facts.jsonl", `${JSON.stringify({
      record_kind: "stage", task_id: taskId, stage: "make-decision", source: "fixture",
      created_at: new Date().toISOString(), evidence: { value: null, reason: "none" },
    })}\n`);
    put(task, "quality/evidence/phase-dispatch/P1/dev/dispatch-receipt.json", {
      dispatch_id: "dispatch-pr4-001", role: "dev", phase_id: "P1",
      observed_at: new Date(Date.now() - 60_000).toISOString(),
    });
    put(task, ref, {
      task_id: taskId, source, step_slug: "load-context", reader: "fixture", inputs: ["gate"],
      observation: "observed", criteria_ref: "workflows/make-decision/flows/complex/SKILL.md#step-load-context",
      conclusion: "completed", limits: [],
    });
    put(task, "quality/tests/capture.output", "ok\n");
    return { base, repo, task, taskId, worktree, materialRoot: join(worktree, "specs", taskId) };
  }
  function writeCapture(plan, materialRoot, cwd) {
    put(materialRoot, "phases/P1-auth.md", [
      "# Phase P1 auth", "",
      "| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据 |",
      "| --- | --- | --- | --- | --- |",
      `| 证据 | T001 | GREEN | \`${command}\` 与 \`0\` | x |`, "",
    ].join("\n"));
    put(plan.task, receiptRef, {
      task_id: plan.taskId, argv: ["node", "--test", "gate.test.mjs"], cwd, exit_code: 0,
      started_at: new Date(Date.now() - 30_000).toISOString(), ended_at: new Date(Date.now() - 25_000).toISOString(),
      output_ref: "quality/tests/capture.output", signal: null, timed_out: false, cancelled: false, truncated: false,
    });
  }
  function runCli(plan, materialRoot) {
    return spawnSync(process.execPath, [
      STEP_CLI, `--task-path=${plan.task}`, "--stage=make-decision", "--step=1", "--phase=P1",
      `--ref=${ref}`, `--command=${command}`, "--exit-code=0", "--failure-signature=none",
      "--dispatch-id=dispatch-pr4-001", `--receipt=${receiptRef}`, `--material-root=${materialRoot}`, "--json",
    ], { cwd: plan.base, encoding: "utf8" });
  }
  const storeInput = (plan, materialRoot) => ({
    materialRoot, taskId: plan.taskId, stage: "make-decision", source, stepSlug: "load-context",
    ref, sha256: createHash("sha256").update(readFileSync(join(plan.task, ref))).digest("hex"),
    command, exitCode: 0, failureSignature: "none", receiptRef, receiptKind: "capture", dispatchId: "dispatch-pr4-001",
  });

  it("accepts a real capture from a subdirectory of the deterministic sibling worktree", async () => {
    const plan = workspaceFixture();
    const cwd = join(plan.worktree, "nested");
    mkdirSync(cwd, { recursive: true });
    writeCapture(plan, plan.materialRoot, cwd);
    const result = runCli(plan, plan.materialRoot);
    expect(result.status, result.stderr).toBe(0);
    const row = readFileSync(join(plan.task, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse)
      .find((item) => item.stage === "make-decision");
    expect(row.evidence.value).toHaveLength(1);
    expect(row.evidence.value[0]).toMatchObject({ receipt_ref: receiptRef, receipt_kind: "capture" });
    expect(row.evidence.value[0].gate_command_ref).toMatch(/phases\/P1-auth\.md#L5$/);
    await expect(verifyStepEvidence(plan.task, { taskId: plan.taskId, entry: row.evidence.value[0] }))
      .resolves.toMatchObject({ ok: true, receipt_ref: receiptRef });
  });

  it("accepts a real capture from a linked worktree declared via workspace_mode existing", async () => {
    const plan = workspaceFixture();
    const existingWorktree = join(plan.base, "existing-worktree");
    git(plan.repo, ["worktree", "add", "-q", "-b", "feature/existing-workspace", existingWorktree, "HEAD"]);
    put(plan.task, "task.json", {
      ...JSON.parse(readFileSync(join(plan.task, "task.json"), "utf8")),
      workspace_mode: "existing",
      workspace_root: existingWorktree,
    });
    const materialRoot = join(existingWorktree, "specs", plan.taskId);
    writeCapture(plan, materialRoot, existingWorktree);
    const result = runCli(plan, materialRoot);
    expect(result.status, result.stderr).toBe(0);
    const row = readFileSync(join(plan.task, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse)
      .find((item) => item.stage === "make-decision");
    expect(row.evidence.value).toHaveLength(1);
    expect(row.evidence.value[0]).toMatchObject({ receipt_ref: receiptRef, receipt_kind: "capture" });
    await expect(verifyStepEvidence(plan.task, { taskId: plan.taskId, entry: row.evidence.value[0] }))
      .resolves.toMatchObject({ ok: true, receipt_ref: receiptRef });
  });

  it("rejects a detached deterministic sibling worktree with STEP_EVIDENCE_NOT_AT_EXECUTION", async () => {
    const plan = workspaceFixture();
    const otherTaskId = "pr4-step-detached";
    const detached = join(plan.base, `repo-${otherTaskId}`);
    git(plan.repo, ["worktree", "add", "-q", "--detach", detached, "HEAD"]);
    put(plan.task, "task.json", {
      ...JSON.parse(readFileSync(join(plan.task, "task.json"), "utf8")),
      task_id: otherTaskId,
    });
    put(plan.task, ref, {
      ...JSON.parse(readFileSync(join(plan.task, ref), "utf8")),
      task_id: otherTaskId,
    });
    const materialRoot = join(detached, "specs", otherTaskId);
    writeCapture(plan, materialRoot, detached);
    put(plan.task, receiptRef, {
      ...JSON.parse(readFileSync(join(plan.task, receiptRef), "utf8")),
      task_id: otherTaskId,
    });
    const before = readFileSync(join(plan.task, "facts.jsonl"));
    const result = runCli({ ...plan, taskId: otherTaskId }, materialRoot);
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/cwd|工作区/);
    await expect(appendStepEvidence(plan.task, { ...storeInput(plan, materialRoot), taskId: otherTaskId }))
      .rejects.toMatchObject({ code: "STEP_EVIDENCE_NOT_AT_EXECUTION" });
    expect(readFileSync(join(plan.task, "facts.jsonl")).equals(before)).toBe(true);
  });

  it("rejects a forged material root and leaves facts.jsonl unchanged", () => {
    const plan = workspaceFixture();
    const forged = join(plan.base, "forged");
    const materialRoot = join(forged, "specs", plan.taskId);
    writeCapture(plan, materialRoot, forged);
    const before = readFileSync(join(plan.task, "facts.jsonl"));
    const result = runCli(plan, materialRoot);
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/cwd|工作区/);
    expect(readFileSync(join(plan.task, "facts.jsonl")).equals(before)).toBe(true);
  });

  it("rejects an unregistered directory and another repository's worktree with STEP_EVIDENCE_NOT_AT_EXECUTION", async () => {
    const plan = workspaceFixture();
    const unregistered = join(plan.base, "unregistered");
    mkdirSync(unregistered);
    writeCapture(plan, plan.materialRoot, unregistered);
    const before = readFileSync(join(plan.task, "facts.jsonl"));
    await expect(appendStepEvidence(plan.task, storeInput(plan, plan.materialRoot))).rejects.toMatchObject({
      code: "STEP_EVIDENCE_NOT_AT_EXECUTION",
    });
    const other = join(plan.base, "other-repo");
    mkdirSync(other);
    git(other, ["init", "-q"]);
    git(other, ["config", "user.name", "Other"]);
    git(other, ["config", "user.email", "other@example.invalid"]);
    put(other, "README.md", "# other\n");
    git(other, ["add", "README.md"]);
    git(other, ["commit", "-qm", "other baseline"]);
    writeCapture(plan, plan.materialRoot, other);
    await expect(appendStepEvidence(plan.task, storeInput(plan, plan.materialRoot))).rejects.toMatchObject({
      code: "STEP_EVIDENCE_NOT_AT_EXECUTION",
    });
    expect(readFileSync(join(plan.task, "facts.jsonl")).equals(before)).toBe(true);
  });
});
