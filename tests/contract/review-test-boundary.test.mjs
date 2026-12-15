// P2/T001 frozen oracle (ORACLE-RTB-BOUNDARY). Reviewed: 2026-12-15.
// Asserts the review/test boundary through the existing material allowlist,
// preflight, dispatch required-material check and provider packet builder.
// No real provider, network or production task is touched.
import { afterEach, describe, expect, it } from "vitest";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { accessSync, constants as fsConstants, existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { precheckMaterials, REVIEW_POINTS } from "../../skills/wh-review/scripts/dispatch-review.mjs";
import { validateReviewCallerMaterials } from "../../skills/wh-review/scripts/simple-review-runner.mjs";
import {
  buildReviewMaterials,
  materialAllowlistForRule,
  unitMaterialRule,
} from "../../skills/wh-review/scripts/review-materials.mjs";
import { reviewRuleFor } from "../../runtime/review/review-policy.mjs";
import { recordSimpleReviewRequest } from "../../runtime/review/review-record-route.mjs";
import { createTask } from "../../runtime/task/task-handle.mjs";
import { stageRuntimeCliMain } from "../../tools/cli/stage-runtime.mjs";

const ROOT = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), "utf8");
const json = (path) => JSON.parse(read(path));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });
function tempRoot(prefix = "review-test-boundary-") {
  const root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  roots.push(root);
  return root;
}
const README_SHA = sha256(readFileSync(new URL("specs/Principles/README.md", ROOT)));
const PRINCIPLE = `specs/Principles/README.md#p-004-不许假绿 sha256=${README_SHA}`;
const HASH = "a".repeat(64);
const EXECUTION = { ref: "quality/evidence/execution-result.json", sha256: HASH };
const RESULT_BYTES = "ACTUAL_EXECUTION_RESULT_BYTES: exit_code=0; raw output preserved\n";
const RESULT_DESCRIPTOR = { ref: "quality/evidence/execution-result.md", sha256: sha256(RESULT_BYTES) };

function scopedDiff() {
  const root = tempRoot("review-test-boundary-diff-");
  const path = join(root, "scoped.diff");
  writeFileSync(path, "diff --git a/src/app.mjs b/src/app.mjs\n@@ -1 +1 @@\n-old\n+new\n");
  return path;
}
const phaseMaterials = () => ({
  approved_spec: "AC-RTB-001: code review reads declarations and the result channel.",
  acceptance_criteria: "AC-RTB-001: documented boundary.",
  test_evidence: "Declaration only: files, cases, literal commands, inputs, oracle, AC map, declared coverage limits.",
  test_context: "Declaration only: phase test context with declared coverage limits.",
  acceptance_evidence: "Criteria only: AC-RTB-001 acceptance object and expected evidence type.",
});
const terminalMaterials = () => ({
  changed_files: ["src/app.mjs"],
  implementation_assessment: "Controlled terminal implementation assessment.",
  test_context: "Declaration only: per-Phase declared test faces and coverage limits.",
  test_evidence: "Declaration only: phase test evidence summary for the terminal review.",
  open_risks: "Controlled open risk.",
  risk_acceptances: ["none"],
  authorized_risk_finding_ids: ["none"],
  acceptance_criteria: "AC-RTB-001: documented terminal boundary.",
  acceptance_evidence: "Criteria only: AC-RTB-001 acceptance object and expected evidence type.",
  execution_files: EXECUTION,
});
const unitMaterials = () => ({
  approved_spec: "AC-RTB-001: run-phase declaration and result channel.",
  acceptance_criteria: "AC-RTB-001: documented boundary.",
  test_evidence: "Declaration only: run-phase test face and oracle.",
  test_context: "Declaration only: run-phase test context and coverage limits.",
  acceptance_evidence: "Criteria only: run-phase acceptance criteria.",
  principle_source: PRINCIPLE,
  principle_check: "P-004 → declaration-only material is checked by the real preflight → keep actual results in execution_files.",
});
const resultBytes = (input) => {
  const entry = input.deliveryManifest.find((item) => item.path.includes("execution_files"));
  return entry === undefined ? null : readFileSync(join(input.bundleRoot, entry.path), "utf8");
};

describe("ORACLE-RTB-BOUNDARY material boundary", () => {
  it("document faces reject test-result keys through the real material preflight", () => {
    const keys = ["test_evidence", "test_context", "acceptance_evidence", "execution_files"];
    for (const key of keys) {
      const direction = validateReviewCallerMaterials({
        stage: "make-decision", review_track: "direction",
        materials: { raw_requirement: "R-001 controlled requirement", [key]: "controlled" },
      });
      expect(direction?.error?.code, `direction accepted ${key}`).toBe("MATERIAL_FORBIDDEN");
      const detail = validateReviewCallerMaterials({
        stage: "make-decision", review_track: "detail",
        materials: { raw_requirement: "R-001 controlled requirement", approved_direction: "controlled approved direction", [key]: "controlled" },
      });
      expect(detail?.error?.code, `detail accepted ${key}`).toBe("MATERIAL_FORBIDDEN");
      for (const [unit, stage, reviewKind] of [["spec-maker", "make-decision", null], ["task-maker", "build-prd", "build_prd"]]) {
        const allowlist = materialAllowlistForRule(unitMaterialRule(unit));
        expect(allowlist.known, `${unit} allowlist includes ${key}`).not.toContain(key);
        expect(() => buildReviewMaterials({
          attachmentRoot: tempRoot("review-test-boundary-unit-"), stage, reviewKind,
          materials: {
            unit, unit_material: "controlled author material", intent_translation: "controlled intent",
            source_refs: ["spec.md#x"], context_packet: "controlled context",
            principle_source: PRINCIPLE, principle_check: "P-004 → document review only → slice checked",
            [key]: "controlled",
          },
        }), `${unit} accepted ${key}`).toThrow(/MATERIAL_FORBIDDEN/);
      }
    }
    // The one-call dispatch action is the author's first gate; it refuses the
    // same test-result keys before any third-review process is spawned.
    for (const point of ["direction", "detail", "spec-maker", "task-maker"]) {
      const base = Object.fromEntries(REVIEW_POINTS[point].requiredMaterials.map((key) => [key, "controlled"]));
      for (const key of keys) {
        const blocked = precheckMaterials(point, { ...base, [key]: "controlled" });
        expect(blocked.code, `${point} dispatch accepted ${key}`).toBe("MATERIAL_FORBIDDEN");
      }
    }
  });

  it("code faces accept all declaration fields, consumers and a single top-level execution_files {ref,sha256}", () => {
    const runPayload = { ...phaseMaterials(), consumers: "controlled consumer", execution_files: EXECUTION };
    expect(precheckMaterials("run-phase", runPayload).ok, JSON.stringify(precheckMaterials("run-phase", runPayload))).toBe(true);
    expect(validateReviewCallerMaterials({ stage: "build-code", review_scope: "phase", materials: runPayload })).toBeNull();
    expect(validateReviewCallerMaterials({ stage: "build-code", review_scope: "terminal", materials: terminalMaterials() })).toBeNull();
    const terminalOk = precheckMaterials("terminal", terminalMaterials());
    expect(terminalOk.ok, JSON.stringify(terminalOk)).toBe(true);
    // The three declaration fields are accepted on every code face; the unit
    // rule's allowlist is the same published contract.
    const runRule = materialAllowlistForRule(unitMaterialRule("run-phase"));
    for (const key of ["test_evidence", "test_context", "acceptance_evidence", "execution_files", "consumers"]) {
      expect(runRule.legal, `run-phase allowlist missing ${key}`).toContain(key);
    }
    // The public author precheck refuses a bare string, arrays, nested refs,
    // empty values and extra keys. Only the owner-resolved internal text
    // preflight accepts resolved bytes.
    const badValues = [
      RESULT_BYTES,
      [EXECUTION],
      { ref: { ref: EXECUTION.ref }, sha256: HASH },
      { ref: EXECUTION.ref },
      { ref: EXECUTION.ref, sha256: "" },
      { ref: EXECUTION.ref, sha256: HASH, extra: "nested" },
      { ref: EXECUTION.ref, sha256: HASH, nested: { ref: EXECUTION.ref, sha256: HASH } },
      null,
    ];
    for (const bad of badValues) {
      expect(precheckMaterials("run-phase", { ...runPayload, execution_files: bad }).ok,
        `dispatch accepted ${JSON.stringify(bad)}`).toBe(false);
      const blocked = validateReviewCallerMaterials({
        stage: "build-code", review_scope: "phase",
        materials: { ...phaseMaterials(), consumers: "controlled consumer", execution_files: bad },
      });
      if (bad === RESULT_BYTES) {
        expect(blocked, "internal resolved-text preflight must continue to accept owner-resolved bytes").toBeNull();
      } else {
        expect(blocked?.error?.code, `preflight accepted ${JSON.stringify(bad)}`).toBe("MATERIAL_INCOMPLETE");
      }
    }
  });

  it("missing required declarations and missing run-phase execution_files remain material failures", () => {
    expect(validateReviewCallerMaterials({
      stage: "build-code", review_scope: "phase",
      materials: { approved_spec: "s", acceptance_criteria: "AC-1" },
    })?.error?.code).toBe("MATERIAL_INCOMPLETE");
    expect(precheckMaterials("run-phase", {
      approved_spec: "s", acceptance_criteria: "AC-1", test_evidence: "declaration", consumers: "c",
    })).toMatchObject({ ok: false, code: "MATERIAL_INCOMPLETE" });
    expect(precheckMaterials("run-phase", {
      approved_spec: "s", acceptance_criteria: "AC-1", test_evidence: "declaration", execution_files: EXECUTION,
    })).toMatchObject({ ok: false, code: "MATERIAL_INCOMPLETE" });
    expect(validateReviewCallerMaterials({
      stage: "build-code", review_scope: "terminal",
      materials: terminalMaterials(),
    })).toBeNull();
  });

  it("resolved execution_files bytes enter the provider packet for phase, terminal and run-phase", () => {
    for (const [label, args] of [
      ["phase", { stage: "build-code", reviewScope: "phase", materials: { ...phaseMaterials(), execution_files: RESULT_BYTES }, source: { diffPath: scopedDiff(), baseCommit: "b".repeat(40), capturedHead: "a".repeat(40) } }],
      ["terminal", { stage: "build-code", reviewScope: "terminal", materials: { ...terminalMaterials(), execution_files: RESULT_BYTES }, source: { diffPath: scopedDiff(), baseCommit: "b".repeat(40), capturedHead: "a".repeat(40) } }],
      ["run-phase", { unit: "run-phase", materials: { ...unitMaterials(), execution_files: RESULT_BYTES }, source: { diffPath: scopedDiff(), baseCommit: "b".repeat(40) } }],
    ]) {
      const built = buildReviewMaterials({ attachmentRoot: tempRoot(`review-test-boundary-${label}-`), ...args });
      try {
        expect(resultBytes(built), `${label} packet omitted execution_files`).toBe(RESULT_BYTES);
      } finally {
        built.dispose();
      }
    }
    // The packet builder refuses an unresolved descriptor; the public owner must resolve it first.
    expect(() => buildReviewMaterials({
      attachmentRoot: tempRoot("review-test-boundary-unresolved-"), stage: "build-code", reviewScope: "phase",
      materials: { ...phaseMaterials(), execution_files: EXECUTION },
    })).toThrow(/MATERIAL_MISSING/);
  });

  it("build-code execution_files cannot bypass the code surface with a caller surface=document label", async () => {
    const root = tempRoot("review-test-boundary-owner-");
    const repo = join(root, "repo"), work = join(root, "worktree"), taskId = "rtb-owner-fixture";
    const taskDir = join(root, "Projects", "workflowhub", "tasks", taskId);
    mkdirSync(repo); mkdirSync(taskDir, { recursive: true });
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "-q", "-b", "main"); git("config", "user.name", "RTB owner fixture"); git("config", "user.email", "rtb@example.invalid");
    writeFileSync(join(repo, "README.md"), "fixture\n"); git("add", "."); git("commit", "-qm", "baseline");
    git("worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, work, "main");
    writeFileSync(join(taskDir, "task.json"), JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
      workspace_mode: "existing", workspace_root: work, activation_cohort: "post",
      record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    writeFileSync(join(taskDir, "facts.jsonl"), `${JSON.stringify({
      record_kind: "stage", task_id: taskId, stage: "build-code",
      source: "rtb owner fixture", created_at: "2026-12-15T00:00:00.000Z",
      phase_progress: {
        phase_id: "P1", task_id: "T001", phases_head: "a".repeat(40),
        base_head: "b".repeat(40), recorded_at: "2026-12-15T00:00:00.000Z",
      },
    })}\n`);
    mkdirSync(join(taskDir, "quality", "evidence"), { recursive: true });
    writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), RESULT_BYTES);
    const request = {
      stage: "build-code", review_scope: "phase", subject_kind: "phase", phase_id: "P1", surface: "document",
      materials: { approved_spec: "s", acceptance_criteria: "AC-1", test_evidence: "declaration", execution_files: RESULT_DESCRIPTOR },
    };
    const input = join(taskDir, "quality", "evidence", "request.json");
    writeFileSync(input, JSON.stringify({ request }));
    let documentCalls = 0, ocrCalls = 0;
    const previousTaskDir = process.env.WORKFLOWHUB_TASK_DIR;
    process.env.WORKFLOWHUB_TASK_DIR = root;
    try {
      await expect(stageRuntimeCliMain([
        "review", "--action=record", "--stage=build-code", "--project=workflowhub",
        `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${input}`,
      ], { cwd: work, services: {
        runReviewRound: async () => { documentCalls += 1; throw new Error("document runner must not run"); },
        runOcrDelegationRound: async () => { ocrCalls += 1; throw new Error("provider must not run"); },
      } })).rejects.toThrow(/MATERIAL_INCOMPLETE: execution_files on a build-code review requires the code surface/);
    } finally {
      if (previousTaskDir === undefined) delete process.env.WORKFLOWHUB_TASK_DIR;
      else process.env.WORKFLOWHUB_TASK_DIR = previousTaskDir;
    }
    expect(documentCalls).toBe(0);
    expect(ocrCalls).toBe(0);
    const reviewsDir = join(taskDir, "quality", "reviews");
    expect(existsSync(reviewsDir) ? readdirSync(reviewsDir).length : 0).toBe(0);
  });

  it("resolves the descriptor through the public code-review owner into the terminal provider packet", async () => {
    const root = tempRoot("review-test-boundary-terminal-"), repo = join(root, "repo"), work = join(root, "worktree");
    const taskId = "rtb-terminal-fixture", taskDir = join(root, "Projects", "workflowhub", "tasks", taskId);
    mkdirSync(repo); mkdirSync(taskDir, { recursive: true });
    const env = { ...process.env }; for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "-q", "-b", "main"); git("config", "user.name", "RTB terminal fixture"); git("config", "user.email", "rtb@example.invalid");
    writeFileSync(join(repo, "account.mjs"), "export const rate = 1;\n"); git("add", "."); git("commit", "-qm", "baseline");
    git("worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, work, "main");
    const workHead = git("rev-parse", "HEAD");
    const accountBytes = "export const rate = 2;\n";
    writeFileSync(join(work, "account.mjs"), accountBytes);
    const executionBytes = JSON.stringify({
      schema_version: "p2-execution-result.v1",
      fixed_s0: {
        head_commit: workHead, base_commit: workHead,
        files: ["account.mjs"], file_sha256: { "account.mjs": sha256(accountBytes) },
      },
    });
    const executionDescriptor = { ref: "quality/evidence/execution-result.md", sha256: sha256(executionBytes) };
    writeFileSync(join(taskDir, "task.json"), JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: work,
      workspace_mode: "existing", workspace_root: work, activation_cohort: "post",
      record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    writeFileSync(join(taskDir, "facts.jsonl"), "");
    mkdirSync(join(taskDir, "quality", "evidence"), { recursive: true });
    writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), executionBytes);
    // Hermetic host config: only the terminal code-face route exists; the
    // runner is injected below so no provider can be spawned.
    const home = join(root, "home"), hostDir = join(home, ".config", "workflowhub"), attachments = join(root, "attachments");
    mkdirSync(hostDir, { recursive: true }); mkdirSync(attachments);
    const brokerConfig = join(root, "providers.json");
    writeFileSync(brokerConfig, JSON.stringify({
      tiers: [["codex/owned"]],
      providers: { "codex/owned": { enabled: true, model: "owned-model", command: join(root, "never-spawned-provider") } },
      attachment_roots: [{ root: attachments, sources: [".wh-review-packets"] }],
    }));
    writeFileSync(join(hostDir, "config.json"), JSON.stringify({
      task_dir: root,
      third_review: { command: [join(root, "never-spawned-broker")], config: brokerConfig, attachment_root: attachments },
      wh_review: { version: 2, stages: {
        "code-phase": { initial: ["codex/owned"], mode: "full_only" },
        terminal: { initial: ["codex/owned"], mode: "single_round" },
      } },
    }));
    const stubDir = join(root, "bin"); mkdirSync(stubDir);
    writeFileSync(join(stubDir, "ocr"), "#!/bin/sh\nif [ \"$1\" = \"--version\" ]; then\n  printf 'open-code-review v1.12.9 (test-stub) darwin/arm64\\n'\n  exit 0\nfi\nexit 1\n", { mode: 0o700 });
    const previous = Object.fromEntries(["HOME", "WORKFLOWHUB_TASK_DIR", "PATH"].map((key) => [key, process.env[key]]));
    process.env.HOME = home;
    process.env.WORKFLOWHUB_TASK_DIR = root;
    process.env.PATH = `${stubDir}:${(previous.PATH ?? "").split(":").filter((dir) => {
      try { accessSync(join(dir, "ocr"), fsConstants.X_OK); return false; } catch { return Boolean(dir); }
    }).join(":")}`;
    const request = {
      stage: "build-code", review_scope: "terminal", subject_kind: "worktree", phase_id: null, surface: "code",
      materials: {
        changed_files: ["account.mjs"], implementation_assessment: "Controlled rate change.",
        test_context: "Declaration only: one rate assertion case.", open_risks: "Controlled.",
        risk_acceptances: ["none"], authorized_risk_finding_ids: ["none"],
        acceptance_criteria: "AC-RTB-TERM-001: rate is 2.",
        execution_files: executionDescriptor,
      },
    };
    // Public raw requests accept only one top-level {ref, sha256} descriptor.
    // A bare string, array, nested ref, empty value, missing key or extra key
    // is refused before the owner resolves materials or any provider runs.
    const badExecutionValues = [
      "bare execution text", [executionDescriptor], { ref: { ref: executionDescriptor.ref }, sha256: executionDescriptor.sha256 },
      { ref: executionDescriptor.ref }, { ref: executionDescriptor.ref, sha256: "" },
      { ref: executionDescriptor.ref, sha256: executionDescriptor.sha256, extra: "x" },
      { ref: "/absolute/result.md", sha256: executionDescriptor.sha256 },
    ];
    let invalidProviderCalls = 0;
    for (const [index, bad] of badExecutionValues.entries()) {
      const badInput = join(taskDir, "quality", "evidence", `invalid-request-${index}.json`);
      writeFileSync(badInput, JSON.stringify({ request: { ...request, materials: { ...request.materials, execution_files: bad } } }));
      await expect(stageRuntimeCliMain([
        "review", "--action=record", "--stage=build-code", "--project=workflowhub",
        `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${badInput}`,
      ], { cwd: work, services: { runOcrDelegationRound: async () => {
        invalidProviderCalls += 1;
        throw new Error("provider must not run for an invalid public execution_files");
      } } })).rejects.toThrow(/MATERIAL_INCOMPLETE/);
    }
    expect(invalidProviderCalls).toBe(0);
    expect(existsSync(join(taskDir, "quality", "reviews")) ? readdirSync(join(taskDir, "quality", "reviews")).length : 0).toBe(0);
    // A code review execution result must carry a frozen S0 identity. Plain
    // text without S0 hashes is a named material gap, not an accepted result.
    writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), RESULT_BYTES);
    const missingS0Input = join(taskDir, "quality", "evidence", "missing-s0-request.json");
    writeFileSync(missingS0Input, JSON.stringify({ request: { ...request, materials: { ...request.materials, execution_files: RESULT_DESCRIPTOR } } }));
    const missingS0Result = await stageRuntimeCliMain([
      "review", "--action=record", "--stage=build-code", "--project=workflowhub",
      `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${missingS0Input}`,
    ], { cwd: work, services: { runOcrDelegationRound: async () => {
      invalidProviderCalls += 1;
      throw new Error("provider must not run when execution_files has no S0 identity");
    } } });
    const missingS0Review = JSON.parse(readFileSync(join(taskDir, missingS0Result.result_ref), "utf8"));
    expect(missingS0Result.status).toBe("unavailable");
    expect(missingS0Review.error?.code).toBe("MATERIAL_INCOMPLETE");
    expect(String(missingS0Review.error?.message)).toMatch(/execution_files/);
    writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), executionBytes);
    // The S0 identity must match the current worktree, including uncommitted
    // changes; a later edit after testing is a named material conflict.
    writeFileSync(join(work, "account.mjs"), "export const rate = 3;\n");
    const mismatchedInput = join(taskDir, "quality", "evidence", "s0-mismatch-request.json");
    writeFileSync(mismatchedInput, JSON.stringify({ request }));
    const mismatchResult = await stageRuntimeCliMain([
      "review", "--action=record", "--stage=build-code", "--project=workflowhub",
      `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${mismatchedInput}`,
    ], { cwd: work, services: { runOcrDelegationRound: async () => {
      invalidProviderCalls += 1;
      throw new Error("provider must not run when the execution S0 differs from the worktree");
    } } });
    const mismatchReview = JSON.parse(readFileSync(join(taskDir, mismatchResult.result_ref), "utf8"));
    expect(mismatchResult.status).toBe("unavailable");
    expect(mismatchReview.error?.code).toBe("MATERIAL_INCOMPLETE");
    expect(String(mismatchReview.error?.message)).toMatch(/execution_files S0/);
    writeFileSync(join(work, "account.mjs"), accountBytes);
    expect(invalidProviderCalls).toBe(0);
    const inputPath = join(taskDir, "quality", "evidence", "request.json");
    writeFileSync(inputPath, JSON.stringify({ request }));
    let captured = null;
    try {
      await stageRuntimeCliMain([
        "review", "--action=record", "--stage=build-code", "--project=workflowhub",
        `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${inputPath}`,
      ], { cwd: work, services: { runOcrDelegationRound: async (current, options) => {
        const entry = options?.bundle?.manifest?.find((item) => item.path.includes("execution_files"));
        captured = {
          materials: current.materials,
          entryPath: entry?.path ?? null,
          bytes: entry === undefined ? null : readFileSync(join(options.bundle.bundleRoot, entry.path), "utf8"),
        };
        return { status: "unavailable", outcome: "unavailable", dispatch_state: "blocked_before_dispatch",
          provider_results: [], findings: [], error: { code: "OWNED_FIXTURE", message: "synthetic observation only" } };
      } } });
      // Round-2 S0 negatives: changed-set coverage, base/head mismatch and a
      // deleted-file claim that is false must all be named material gaps.
      const round2Review = async (label, fixedS0) => {
        const bytes = JSON.stringify({ schema_version: "p2-execution-result.v1", fixed_s0: fixedS0 });
        writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), bytes);
        const descriptor = { ref: "quality/evidence/execution-result.md", sha256: sha256(bytes) };
        const variant = join(taskDir, "quality", "evidence", `round2-${label}.json`);
        writeFileSync(variant, JSON.stringify({ request: { ...request, materials: { ...request.materials, execution_files: descriptor } } }));
        const result = await stageRuntimeCliMain([
          "review", "--action=record", "--stage=build-code", "--project=workflowhub",
          `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${variant}`,
        ], { cwd: work, services: { runOcrDelegationRound: async () => {
          invalidProviderCalls += 1;
          throw new Error("provider must not run for a mismatched S0");
        } } });
        return JSON.parse(readFileSync(join(taskDir, result.result_ref), "utf8"));
      };
      const baseS0 = { head_commit: workHead, base_commit: workHead, files: ["account.mjs"], file_sha256: { "account.mjs": sha256(accountBytes) } };
      writeFileSync(join(work, "other.mjs"), "export const other = 1;\n");
      const unlisted = await round2Review("unlisted", baseS0);
      expect(unlisted.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(unlisted.error?.message)).toMatch(/S0 file_sha256 must cover exactly the captured non-deleted changed files/);
      rmSync(join(work, "other.mjs"));
      const wrongHead = await round2Review("wrong-head", { ...baseS0, head_commit: "a".repeat(40) });
      expect(wrongHead.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(wrongHead.error?.message)).toMatch(/S0 head commit differs/);
      const wrongBase = await round2Review("wrong-base", { ...baseS0, base_commit: "b".repeat(40) });
      expect(wrongBase.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(wrongBase.error?.message)).toMatch(/S0 baseline commit differs/);
      const extra = await round2Review("extra", { ...baseS0, files: ["account.mjs", "ghost.mjs"], file_sha256: { ...baseS0.file_sha256, "ghost.mjs": "c".repeat(64) } });
      expect(extra.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(extra.error?.message)).toMatch(/S0 file_sha256 must cover exactly/);
      const falseDeletion = await round2Review("false-deletion", { ...baseS0, deleted_files: ["account.mjs"] });
      expect(falseDeletion.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(falseDeletion.error?.message)).toMatch(/deleted_files differs|deleted_files lists a file that still exists/);
      const emptyHash = await round2Review("empty-hash", { head_commit: workHead, base_commit: workHead, files: ["account.mjs"], file_sha256: {} });
      expect(emptyHash.error?.code).toBe("MATERIAL_INCOMPLETE");
      expect(String(emptyHash.error?.message)).toMatch(/file_sha256 must cover exactly/);
      expect(invalidProviderCalls).toBe(0);
      // A pure deletion is a legitimate delivery: an empty hash map is accepted
      // only when every changed path is in the captured deleted set.
      rmSync(join(work, "account.mjs"));
      const deletionS0 = { head_commit: workHead, base_commit: workHead, files: ["account.mjs"], changed_files: ["account.mjs"], deleted_files: ["account.mjs"], file_sha256: {} };
      const deletionBytes = JSON.stringify({ schema_version: "p2-execution-result.v1", fixed_s0: deletionS0 });
      writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), deletionBytes);
      const deletionInput = join(taskDir, "quality", "evidence", "round3-pure-deletion.json");
      writeFileSync(deletionInput, JSON.stringify({ request: { ...request, materials: { ...request.materials, changed_files: ["account.mjs"], execution_files: { ref: "quality/evidence/execution-result.md", sha256: sha256(deletionBytes) } } } }));
      let deletionBoundary = 0;
      await stageRuntimeCliMain([
        "review", "--action=record", "--stage=build-code", "--project=workflowhub",
        `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${deletionInput}`,
      ], { cwd: work, services: { runOcrDelegationRound: async () => {
        deletionBoundary += 1;
        return { status: "unavailable", outcome: "unavailable", dispatch_state: "blocked_before_dispatch",
          provider_results: [], findings: [], error: { code: "OWNED_FIXTURE", message: "synthetic observation only" } };
      } } });
      expect(deletionBoundary, "pure deletion must pass S0 reconciliation and reach the OCR boundary").toBe(1);
      writeFileSync(join(work, "account.mjs"), accountBytes);
      writeFileSync(join(taskDir, "quality", "evidence", "execution-result.md"), executionBytes);
    } finally {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key]; else process.env[key] = value;
      }
    }
    expect(captured?.materials?.execution_files).toBe(executionBytes);
    expect(captured?.entryPath, "terminal packet omitted execution_files").not.toBeNull();
    expect(captured?.bytes).toBe(executionBytes);
  });

  it("legacy review records stay readable at their original bytes", () => {
    const legacy = "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json";
    const bytes = readFileSync(legacy);
    expect(sha256(bytes)).toBe("a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef");
    const record = JSON.parse(bytes.toString("utf8"));
    expect(record.version).toBe("wh-review-result.v1");
    expect(record.request.material_keys).toContain("test_evidence");
    expect(record).toHaveProperty("ocr.preview.reviewable_files");
  });

  it("written review records keep the current known fields and never grow runtime/concurrency fields", async () => {
    const root = tempRoot("review-test-boundary-record-"), repo = join(root, "repo");
    mkdirSync(repo);
    const task = await createTask({ storageRoot: root, manifest: {
      schema_version: "1.0.0", project_name: "workflowhub", task_id: randomUUID(),
      created_at: "2026-12-15T00:00:00Z", target_repo_root: repo, activation_cohort: "post",
      record_model: "vnext-single-write", execution_mode: "per_invocation", issue_ids: [], inputs: {},
    } });
    const request = {
      stage: "build-code", review_scope: "terminal", subject_kind: "worktree", phase_id: null, surface: "code",
      materials: {
        changed_files: ["src/app.mjs"], implementation_assessment: "controlled", test_context: "declaration only",
        open_risks: "none", risk_acceptances: ["none"], authorized_risk_finding_ids: ["none"],
      },
    };
    const result = await recordSimpleReviewRequest({ taskDir: task.taskPath, request, runRound: async () => ({
      status: "available",
      provider_results: [
        { provider: "owned-a", status: "completed", parse_outcome: "ok",
          material_coverage: { provider: "owned-a", read: ["changed_files"], unread: [], undetermined: ["test_context"] } },
        { provider: "owned-b", status: "failed", parse_outcome: null,
          error: { code: "OWNED_FAILED", message: "controlled failure" },
          material_coverage: { provider: "owned-b", read: ["open_risks"], unread: [], undetermined: [] } },
      ],
      findings: [],
    }) });
    const record = JSON.parse(task.readRecord(result.result_ref));
    for (const field of ["runtime_evidence", "concurrency", "resource_domain"]) {
      expect(Object.hasOwn(record, field), `record grew ${field}`).toBe(false);
      expect(record.provider_results.some((member) => Object.hasOwn(member, field)), `provider_results grew ${field}`).toBe(false);
      expect(record.provider_results.some((member) => member.material_coverage && Object.hasOwn(member.material_coverage, field)), `material_coverage grew ${field}`).toBe(false);
    }
    expect(Object.hasOwn(record, "providerCoverage")).toBe(false);
    expect(Object.keys(record.provider_results[0]).some((key) => key.includes("runtime") || key.includes("concurrency"))).toBe(false);
    expect(record.material_coverage.map((entry) => Object.keys(entry).sort())).toEqual([
      ["provider", "read", "undetermined", "unread"], ["provider", "read", "undetermined", "unread"],
    ]);
    expect(Object.keys(record).sort()).toEqual([
      "authoritative", "completed_at", "conclusion", "coverage", "discarded_facts", "findings",
      "material_coverage", "phase_id", "provider_results", "request", "review_facts", "review_kind",
      "review_scope", "review_track", "stage", "started_at", "status", "subject_kind", "surface",
      "task_id", "version",
    ]);
    expect(Object.keys(record.provider_results[0]).sort()).toEqual(["material_coverage", "parse_outcome", "provider", "status"]);
    expect(Object.keys(record.provider_results[1]).sort()).toEqual(["error", "material_coverage", "parse_outcome", "provider", "status"]);
    // providerCoverage still moves a failed member's read keys into undetermined.
    const failed = record.material_coverage.find((entry) => entry.provider === "owned-b");
    expect(failed.read).toEqual([]);
    expect(failed.undetermined).toEqual(["open_risks"]);
    expect(record.conclusion).toBe("inconclusive");
  });

  it("contracts and references state the boundary: declarations/criteria, execution channel, findings only", () => {
    const phase = read("skills/wh-review/contracts/build-code-phase.md");
    const terminal = read("skills/wh-review/contracts/build-code-terminal.md");
    const protocol = read("skills/wh-review/contracts/provider-protocol.md");
    const skill = read("skills/wh-review/SKILL.md");
    const points = read("skills/wh-review/references/review-points.md");
    const routing = read("skills/wh-review/references/unit-routing.md");
    for (const text of [phase, terminal, protocol]) {
      expect(text).toContain("execution_files");
      expect(text).toContain("只交 findings");
    }
    expect(phase).toContain("三字段只装声明/判据");
    expect(phase).toContain("实际结果只经 `execution_files`");
    expect(phase).toContain("单个顶层 `{ref, sha256}`");
    expect(phase).toContain("不签验收");
    expect(phase).toContain("文档/方案审不读测试结果");
    expect(phase).toContain("代码审在测试回件交回后开始");
    expect(terminal).toContain("`test_context`");
    expect(terminal).toContain("`acceptance_evidence`");
    expect(terminal).toContain("结果未读");
    expect(terminal).toContain("single_round");
    expect(skill).toContain("文档/方案审（方向、细节、spec-maker、task-maker）不读测试结果");
    expect(skill).toContain("execution_files");
    expect(points).toContain("execution_files");
    expect(routing).toContain("execution_files");
    const matrix = json("runtime/review/stage-materials.json");
    expect(matrix.stages["build-code"].profiles.phase.optional).toContain("execution_files");
    expect(matrix.stages["build-code"].profiles.terminal.optional).toContain("execution_files");
    expect(matrix.units["run-phase"].optional).toContain("execution_files");
    expect(matrix.stages["build-code"].profiles.phase.required).toContain("test_evidence");
    expect(matrix.stages["build-code"].profiles.phase.generated).toContain("test_summary");
    for (const key of ["test_evidence", "test_context", "acceptance_evidence", "execution_files"]) {
      expect(matrix.stages["build-code"].profiles.phase.optional.includes(key) || matrix.stages["build-code"].profiles.phase.required.includes(key), `phase missing ${key}`).toBe(true);
      expect(matrix.stages["build-code"].profiles.terminal.optional.includes(key) || matrix.stages["build-code"].profiles.terminal.required.includes(key), `terminal missing ${key}`).toBe(true);
      expect(matrix.units["run-phase"].optional.includes(key) || matrix.units["run-phase"].required.includes(key), `run-phase missing ${key}`).toBe(true);
    }
    for (const [label, rule] of [["phase", matrix.stages["build-code"].profiles.phase], ["run-phase", matrix.units["run-phase"]]]) {
      expect(rule.optional.includes("consumers") || rule.required.includes("consumers"), `${label} dispatch-required consumers missing from allowlist`).toBe(true);
    }
  });

  it("external OCR reference documents execution_files and stays aligned with the code-face allowlist", () => {
    const doc = read("skills/run-phase/references/external-ocr.md");
    const marker = "的键只能取这些：";
    const start = doc.indexOf(marker) + marker.length;
    const end = doc.indexOf("自造键", start);
    const documented = [...doc.slice(start, end).matchAll(/`([^`]+)`/g)].map((match) => match[1]);
    const expected = materialAllowlistForRule(reviewRuleFor("build-code", null, "phase")).legal;
    expect([...new Set(documented)].sort()).toEqual([...new Set([...expected, "unit"])].sort());
    expect(doc).toContain('"execution_files":{');
    expect(doc).toContain("单个顶层 `{ref, sha256}`");
  });
});
