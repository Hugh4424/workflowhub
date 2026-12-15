import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createTask } from "../../runtime/task/task-handle.mjs";
import { initializeTaskStore, writeStageRow } from "../../runtime/task/task-store.mjs";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";
import { evaluateEntryRoute } from "../../workflows/make-decision/scripts/entry-evaluation.mjs";

const runtime = fileURLToPath(new URL("../../tools/cli/stage-runtime.mjs", import.meta.url));

describe("public vNext runtime cutover", () => {
  it("exposes only the compact public behavior surface", () => {
    const help = spawnSync(process.execPath, [runtime, "help"], { encoding: "utf8" });
    expect(help.status, help.stderr).toBe(0);
    expect(JSON.parse(help.stdout).behaviors).toEqual(expect.arrayContaining([
      "doctor", "status", "run", "review", "verify", "confirm", "authorize",
    ]));
  });

  it.each(["prepare", "recover-run", "verify-recovery", "invoke-stage-skill"])(
    "proves deleted internal command %s is unreachable",
    (command) => {
      const result = spawnSync(process.execPath, [
        runtime, command, "--stage=make-decision", "--project=Demo", "--task=missing",
      ], { encoding: "utf8" });
      expect(result.status).not.toBe(0);
      expect(`${result.stdout}${result.stderr}`).toMatch(/unknown public runtime behavior|usage/i);
    },
  );

  it.each([
    ["doctor", "workspace"],
    ["status", "begin"],
    ["run", "execute"],
    ["review", "record"],
    ["verify", "execute"],
    ["confirm", "decision"],
    ["authorize", "commit"],
  ])("routes %s:%s before task lookup", (behavior, action) => {
    const reviewRecord = behavior === "review" && action === "record";
    const root = reviewRecord
      ? realpathSync(mkdtempSync(join(tmpdir(), "card10-review-route-"))) : null;
    try {
      let taskArguments = ["--project=Demo", "--task=missing"];
      let missingTaskPath;
      if (reviewRecord) {
        missingTaskPath = join(root, "Projects", "workflowhub", "tasks", "missing-review-owned");
        const inputPath = join(root, "review-request.json");
        const envelope = { request: {
          stage: "make-decision", review_track: "direction",
          subject_kind: "document", surface: "document",
          materials: {
            raw_requirement: "# Owned routing requirement\n",
            objective_facts: "# Owned routing facts\n",
            convergence_outline: "# Owned convergence outline\n",
            current_selection: "# Owned routing selection\n",
            alternatives: "# Owned routing alternatives\n",
            selection_rationale: "# Owned routing rationale\n",
            key_assumptions: "# Owned routing assumptions\n",
          },
        } };
        mkdirSync(missingTaskPath, { recursive: true });
        writeFileSync(inputPath, `${JSON.stringify(envelope)}\n`);
        taskArguments = ["--project=workflowhub", "--task=missing-review-owned",
          `--task-path=${missingTaskPath}`, `--input=${inputPath}`];
      }
      const result = spawnSync(process.execPath, [
        runtime, behavior, `--action=${action}`, "--stage=make-decision",
        ...taskArguments,
      ], { encoding: "utf8", ...(reviewRecord ? { cwd: root } : {}) });
    expect(`${result.stdout}${result.stderr}`).not.toMatch(/unknown public runtime behavior|unknown public runtime action/i);
      if (reviewRecord) {
        expect(result.status).not.toBe(0);
        const error = JSON.parse(result.stderr.trim());
        expect(error.code).toBe("ENOENT");
        expect(error.error).toContain(join(missingTaskPath, "task.json"));
        expect(error.stack).toContain("openTask");
        expect(error.stack).toContain("bootstrapStage");
        expect(`${result.stdout}${result.stderr}`).not.toMatch(/requires --input|requires a request|MATERIAL_INCOMPLETE|REVIEW_IDENTITY_INVALID/);
        expect(existsSync(join(missingTaskPath, "task.json"))).toBe(false);
      }
    } finally {
      if (root !== null) rmSync(root, { recursive: true, force: true });
    }
  });


  it("rejects retired review:risk without changing actual owned task facts", async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "card10-retired-risk-")));
    try {
      const createdAt = new Date().toISOString();
      const task = await createTask({
        storageRoot: root,
        manifest: {
          schema_version: "1.0.0", project_name: "workflowhub",
          task_id: "card10-retired-risk-owned", created_at: createdAt,
          target_repo_root: root, activation_cohort: "post",
          record_model: "vnext-single-write", execution_mode: "per_invocation",
          issue_ids: [], inputs: {},
        },
      });
      await initializeTaskStore(task.taskPath, { taskId: task.identity.taskId });
      await writeStageRow(task.taskPath, {
        task_id: task.identity.taskId, stage: "make-decision",
        source: "owned retired-risk rejection fixture; no completion claim",
        created_at: createdAt,
      });
      const factsPath = join(task.taskPath, "facts.jsonl");
      const before = readFileSync(factsPath);
      expect(before.length).toBeGreaterThan(0);
      const result = spawnSync(process.execPath, [
        runtime, "review", "--action=risk", "--stage=make-decision",
        "--project=workflowhub", "--task=card10-retired-risk-owned",
        `--task-path=${task.taskPath}`,
      ], { encoding: "utf8" });
      expect(result.status).not.toBe(0);
      expect(`${result.stdout}${result.stderr}`).toMatch(/unknown public runtime action/i);
      expect(readFileSync(factsPath).equals(before)).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

});

// ---------------------------------------------------------------------------
// P10/T002 + T003 controlled e2e additions.
//
// Controlled local tasks never represent a real user's choice or business PASS.
// These cases drive the public runtime seam only. Every case above is untouched
// and keeps its original bytes and meaning.
// ---------------------------------------------------------------------------

const sourceRoot = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));
const evidenceWriter = fileURLToPath(new URL("../../runtime/interface/record-step-evidence.mjs", import.meta.url));
const NORMAL_FLOW_STEPS = "workflows/make-decision/flows/normal/steps.json";
const CONTROLLED_PROJECT = "workflowhub";
const CONTROLLED_TASK = "p10-controlled-stage-e2e";
const CONTROLLED_PHASE_REF = "phases/P1-controlled.md";
const CONTROLLED_SLUG = "module-convergence";
const CONTROLLED_OWNER_REF = "skills/spec-maker/SKILL.md#ordinary-package-work";
const CONTROLLED_READER = "controlled-independent-reader";
const CONTROLLED_TIMEOUT = 180000;

// The controlled Phase body is a publication input, not completed business work.
// It carries the reader prose the existing post-cohort gate requires.
const CONTROLLED_PHASE_BODY = `# Phase P1 — Controlled result publication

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

function fixtureGit(cwd, args, env) {
  return execFileSync("git", args, {
    cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20000,
  }).trim();
}

function controlledDecisionLog(choiceRef, entryRef, levelValue) {
  const facts = {
    scope: "one local Phase draft",
    change_kind: "controlled feature",
    independent_units: "1",
    risk: "bounded local draft",
    credentials: "none",
    dependencies: "local existing runtime only",
    acceptance: "exact draft bytes",
  };
  const lines = Object.entries(facts).map(([key, value]) => `${key}：${value}；来源：${choiceRef}`).join("\n");
  return `# Controlled T002/T003 e2e input

## 任务身份

- **任务类型**：普通任务

## 级别与路线

Controlled fixture selection, never a real user reply.
用户选择：${levelValue}
原 ref：${choiceRef}
入口返回原 ref：${entryRef}
${lines}
`;
}

async function controlledFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p10-stage-e2e-")));
  const repo = join(root, "repo");
  const worktree = join(root, "worktree");
  const storage = join(root, "storage");
  const home = join(root, "child-home");
  for (const dir of [storage, home]) mkdirSync(dir);
  const env = {
    ...process.env, HOME: home, XDG_CONFIG_HOME: join(home, ".config"),
    WORKFLOWHUB_TASK_DIR: storage, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null",
  };
  for (const key of Object.keys(env)) {
    if (key.startsWith("GIT_") && !["GIT_CONFIG_NOSYSTEM", "GIT_CONFIG_GLOBAL"].includes(key)) delete env[key];
  }
  const baseline = fixtureGit(sourceRoot, ["rev-parse", "HEAD"], env);
  // Local object reuse only: no new commit, network fetch, provider, or install.
  fixtureGit(root, ["clone", "--quiet", "--shared", "--single-branch", "--branch", "main", sourceRoot, repo], env);
  fixtureGit(repo, ["worktree", "add", "--quiet", "-b", `task/${CONTROLLED_PROJECT}/${CONTROLLED_TASK}`, worktree, baseline], env);
  const task = await createTask({ storageRoot: storage, manifest: {
    schema_version: "1.0.0", project_name: CONTROLLED_PROJECT, task_id: CONTROLLED_TASK,
    created_at: new Date().toISOString(), target_repo_root: repo,
    workspace_mode: "existing", workspace_root: worktree, baseline_commit: baseline,
    activation_cohort: "post", execution_mode: "per_invocation",
    record_model: "vnext-single-write", issue_ids: [], inputs: {},
  } });
  await initializeTaskStore(task.taskPath, { taskId: CONTROLLED_TASK });
  const materialRoot = join(worktree, "specs", CONTROLLED_TASK);
  mkdirSync(materialRoot, { recursive: true });
  const original = async (slug, value) => {
    const ref = await task.appendRecord({ dir: "quality/evidence/controlled-fixture",
      slug, ext: "json", bytes: `${JSON.stringify(value, null, 2)}\n` });
    return relative(task.taskPath, ref);
  };
  const entry = evaluateEntryRoute({ boundary_clear: true, single_outcome: true,
    limited_impact: true, major_architecture: false, migration: false,
    permission: false, security: false });
  expect(entry.status, "controlled entry assessment must actually run").toBe("suitable");
  const entryRef = await original("controlled-entry", { kind: "controlled-fixture", result: entry });
  const choiceRef = await original("controlled-choice", {
    kind: "controlled-fixture-not-user-reply", selected: "normal",
  });
  writeFileSync(join(materialRoot, "decision-log.md"), controlledDecisionLog(choiceRef, entryRef, "normal"));
  writeFileSync(join(materialRoot, "spec.md"), "# Controlled specification\n\nFR-001 / AC-001 preserve the controlled result.\n");
  const source = join(root, "controlled-phase.md");
  writeFileSync(source, CONTROLLED_PHASE_BODY);
  // Authenticate the fixture through the real reader, not a manufactured flag.
  const level = runFinalChainCheck({ taskPath: task.taskPath, materialRoot, workflowRoot: sourceRoot }).level;
  expect(level, "controlled original references and seven facts must resolve through the actual reader")
    .toEqual({ value: "normal", declared: true, source: "level-declaration" });
  return {
    root, repo, worktree, storage, home, env, task, materialRoot, source, baseline,
    decisionRef: choiceRef, entryRef,
    dispose: () => rmSync(root, { recursive: true, force: true }),
  };
}

function controlledCli(f, behavior, stage, extra = []) {
  return spawnSync(process.execPath, [runtime, behavior,
    ...(behavior === "status" ? ["--action=begin"] : ["--action=draft"]),
    `--stage=${stage}`, `--project=${CONTROLLED_PROJECT}`, `--task=${CONTROLLED_TASK}`,
    `--task-path=${f.task.taskPath}`, ...extra], {
    cwd: f.worktree, env: f.env, encoding: "utf8", timeout: 60000,
  });
}

function controlledStageRow(f, stage = "make-decision") {
  const raw = readFileSync(join(f.task.taskPath, "facts.jsonl"), "utf8");
  const rows = raw.trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
  return rows.find(row => row.record_kind === "stage" && row.stage === stage) ?? null;
}

function controlledSlots(f, { source = NORMAL_FLOW_STEPS, stepSlug = CONTROLLED_SLUG, stage = "make-decision" } = {}) {
  const row = controlledStageRow(f, stage);
  const values = Array.isArray(row?.evidence?.value) ? row.evidence.value : [];
  return values.filter(entry => entry?.source === source && entry?.step_slug === stepSlug);
}

// A declared-step write needs an existing same-stage row; without it the store
// refuses with STEP_EVIDENCE_STAGE_ROW_MISSING and the case would prove nothing.
async function controlledStageEvidenceRow(f) {
  await writeStageRow(f.task.taskPath, {
    task_id: CONTROLLED_TASK, stage: "make-decision",
    source: "controlled T003 owner-bridge fixture; no completion claim",
    created_at: new Date().toISOString(),
  });
}

function controlledClaim(f, slug, overrides = {}) {
  const claim = {
    source: NORMAL_FLOW_STEPS,
    step_slug: CONTROLLED_SLUG,
    reader: CONTROLLED_READER,
    criteria_ref: CONTROLLED_OWNER_REF,
    inputs: [`quality/evidence/controlled-fixture/readback-${slug}-input.json`],
    observation: `controlled module-convergence readback observation for ${slug}`,
    conclusion: "completed",
    limits: [],
    commit: f.baseline,
    ...overrides,
  };
  const dir = join(f.task.taskPath, "quality", "evidence", "controlled-fixture");
  mkdirSync(dir, { recursive: true });
  const ref = `quality/evidence/controlled-fixture/readback-${slug}.json`;
  writeFileSync(join(f.task.taskPath, ref), `${JSON.stringify(claim, null, 2)}\n`);
  writeFileSync(join(f.task.taskPath, claim.inputs[0]), `${JSON.stringify({ slot: slug }, null, 2)}\n`);
  return ref;
}

function controlledWriterArgv(f, ref, options = {}) {
  const {
    replaceSha, readerOwner = CONTROLLED_READER, stage = "make-decision",
    step = "4", taskPath = f.task.taskPath,
    command = "controlled module-convergence readback",
  } = options;
  return [process.execPath, evidenceWriter,
    `--task-path=${taskPath}`,
    `--stage=${stage}`,
    `--step=${step}`,
    `--ref=${ref}`,
    `--commit=${f.baseline}`,
    `--material-root=${f.materialRoot}`,
    `--command=${command}`,
    "--exit-code=0",
    "--failure-signature=none",
    "--no-receipt",
    `--reader-action=${command}`,
    `--reader-owner=${readerOwner}`,
    "--json",
    ...(replaceSha === undefined ? [] : ["--replace", `--expect-sha256=${replaceSha}`])];
}

function controlledSubmit(f, argv, slug, stage = "make-decision") {
  const inputPath = join(f.root, `verify-${slug}.json`);
  writeFileSync(inputPath, `${JSON.stringify({ argv, slug })}\n`);
  return spawnSync(process.execPath, [runtime, "verify", "--action=execute",
    `--stage=${stage}`, `--project=${CONTROLLED_PROJECT}`, `--task=${CONTROLLED_TASK}`,
    `--task-path=${f.task.taskPath}`, `--input=${inputPath}`], {
    cwd: f.worktree, env: f.env, encoding: "utf8", timeout: 60000,
  });
}

// Attribution only: the capture file merges the child's stdout and stderr, so
// the trailing text (or, for a rejected write, the whole file) is the writer's
// own message. This never feeds an assertion.
function capturedWriterMessage(result) {
  try {
    const capture = JSON.parse(result.stdout);
    if (!capture?.output_ref) return "";
    const text = readFileSync(capture.output_ref, "utf8");
    const cut = text.lastIndexOf("}");
    const tail = (cut >= 0 ? text.slice(cut + 1) : text).trim();
    return (tail || text.trim()).replace(/\s+/g, " ").slice(0, 260);
  } catch {
    return "";
  }
}

function controlledDiagnose(label, result) {
  const detail = `stdout=${result.stdout || ""} stderr=${result.stderr || ""}`.replace(/\s+/g, " ").slice(0, 500);
  const writer = capturedWriterMessage(result);
  console.log(`[p10-diag] ${label}: exit=${result.status} signal=${result.signal ?? "null"} ${detail}${writer ? ` writer=${writer}` : ""}`);
}

function capturedWriterOutput(result) {
  const capture = JSON.parse(result.stdout);
  // The capture file merges the child's stdout and stderr. The writer's --json
  // object is written first and is the only JSON value in the file; the
  // degraded-readback notice follows it as plain stderr text.
  const text = readFileSync(capture.output_ref, "utf8");
  return JSON.parse(text.slice(0, text.lastIndexOf("}") + 1));
}

describe("P10 T002 controlled normal first-Phase publication", () => {
  it("T002 e2e: a declared-normal post author saves its first Phase before the index", async () => {
    const f = await controlledFixture();
    try {
      expect(existsSync(join(f.materialRoot, "phases/index.md"))).toBe(false);
      const first = controlledCli(f, "run", "make-decision",
        [`--name=${CONTROLLED_PHASE_REF}`, `--input=${f.source}`]);
      controlledDiagnose("T002 first Phase draft", first);
      expect(first.status, first.stderr).toBe(0);
      expect(JSON.parse(first.stdout).artifact_ref).toBe(`specs/${CONTROLLED_TASK}/${CONTROLLED_PHASE_REF}`);
      expect(readFileSync(join(f.materialRoot, CONTROLLED_PHASE_REF))).toEqual(Buffer.from(CONTROLLED_PHASE_BODY));
      expect(existsSync(join(f.materialRoot, "phases/index.md")),
        "Phase drafting must not fabricate its navigation index").toBe(false);

      const indexBody = `## Execution Index\n\n| phase | authority ref |\n| --- | --- |\n| \`P1\` | \`${CONTROLLED_PHASE_REF}\` |\n`;
      const indexPath = join(f.root, "controlled-index.md");
      writeFileSync(indexPath, indexBody);
      const indexed = controlledCli(f, "run", "make-decision",
        ["--name=phases/index.md", `--input=${indexPath}`]);
      controlledDiagnose("T002 later index draft", indexed);
      expect(indexed.status, indexed.stderr).toBe(0);
      expect(JSON.parse(indexed.stdout).artifact_ref).toBe(`specs/${CONTROLLED_TASK}/phases/index.md`);

      const readback = controlledCli(f, "status", "make-decision");
      controlledDiagnose("T002 indexed readback", readback);
      expect(readback.status, readback.stderr).toBe(0);
      const status = JSON.parse(readback.stdout);
      expect(status.materials[CONTROLLED_PHASE_REF]).toBe(true);
      expect(status.missing_materials).toEqual([]);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);
});

describe("P10 T002 level counterexamples keep their original rejection", () => {
  async function rejected(mutate, label) {
    const f = await controlledFixture();
    try {
      const logPath = join(f.materialRoot, "decision-log.md");
      writeFileSync(logPath, mutate(readFileSync(logPath, "utf8")));
      const result = controlledCli(f, "run", "make-decision",
        [`--name=${CONTROLLED_PHASE_REF}`, `--input=${f.source}`]);
      controlledDiagnose(label, result);
      expect(result.status, `${label}: ${result.stderr}`).not.toBe(0);
      expect(existsSync(join(f.materialRoot, CONTROLLED_PHASE_REF)),
        `${label}: a rejected route must not publish a Phase`).toBe(false);
    } finally {
      f.dispose();
    }
  }

  it("T002 e2e counterexample: a missing 用户选择 line leaves the level undeclared", async () => {
    await rejected(text => text.replace(/^用户选择：.*\n/m, ""), "level missing");
  }, CONTROLLED_TIMEOUT);

  it("T002 e2e counterexample: 用户选择：复杂 is not the declared normal route", async () => {
    await rejected(text => text.replace("用户选择：normal", "用户选择：复杂"), "level complex");
  }, CONTROLLED_TIMEOUT);

  it("T002 e2e counterexample: a small route keeps its indexed-Phase requirement", async () => {
    await rejected(text => text.replace("用户选择：normal", "用户选择：small"), "level small unindexed");
  }, CONTROLLED_TIMEOUT);
});

describe("P10 T003 private declared-step owner bridge", () => {
  it("T003 e2e: one normal module-convergence claim binds exactly one declared slot", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const ref = controlledClaim(f, "normal4-owner-readback");
      const result = controlledSubmit(f, controlledWriterArgv(f, ref), "normal4-owner-readback");
      controlledDiagnose("T003 positive write", result);
      expect(result.status, result.stderr).toBe(0);

      const slots = controlledSlots(f);
      expect(slots).toHaveLength(1);
      expect(slots[0].source).toBe(NORMAL_FLOW_STEPS);
      expect(slots[0].step_slug).toBe(CONTROLLED_SLUG);
      expect(slots[0].receipt_kind).toBe("readback");
      expect(slots[0].degraded?.owner).toBe(CONTROLLED_READER);

      const factsBefore = readFileSync(join(f.task.taskPath, "facts.jsonl"));
      const replay = controlledSubmit(f, controlledWriterArgv(f, ref), "normal4-owner-readback-replay");
      controlledDiagnose("T003 same-ref replay", replay);
      expect(replay.status, replay.stderr).toBe(0);
      expect(capturedWriterOutput(replay).action).toBe("unchanged");
      expect(readFileSync(join(f.task.taskPath, "facts.jsonl")).equals(factsBefore),
        "an unchanged replay must not rewrite facts").toBe(true);
      expect(controlledSlots(f)).toHaveLength(1);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e CAS: --replace with the actual sha rewrites the slot and keeps the old ref", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const firstRef = controlledClaim(f, "normal4-owner-readback");
      const first = controlledSubmit(f, controlledWriterArgv(f, firstRef), "normal4-first");
      controlledDiagnose("T003 CAS first write", first);
      expect(first.status, first.stderr).toBe(0);
      const firstSlot = controlledSlots(f);
      expect(firstSlot).toHaveLength(1);
      const firstSha = firstSlot[0].sha256;

      // A replacement claim is a new file with different bytes, same source/slug.
      const secondRef = controlledClaim(f, "normal4-owner-replacement");
      const replaced = controlledSubmit(f, controlledWriterArgv(f, secondRef, { replaceSha: firstSha }), "normal4-replace");
      controlledDiagnose("T003 CAS replace", replaced);
      expect(replaced.status, replaced.stderr).toBe(0);
      const afterReplace = controlledSlots(f);
      expect(afterReplace).toHaveLength(1);
      expect(afterReplace[0].sha256).not.toBe(firstSha);
      expect(afterReplace[0].replaces?.ref).toBe(firstRef);
      expect(afterReplace[0].replaces?.sha256).toBe(firstSha);

      const wrongRef = controlledClaim(f, "normal4-owner-wrong-cas");
      const wrongSha = "0".repeat(64);
      const wrong = controlledSubmit(f, controlledWriterArgv(f, wrongRef, { replaceSha: wrongSha }), "normal4-wrong-cas");
      controlledDiagnose("T003 CAS wrong sha", wrong);
      expect(wrong.status, wrong.stderr).not.toBe(0);
      const afterWrong = controlledSlots(f);
      expect(afterWrong).toHaveLength(1);
      expect(afterWrong[0].sha256).toBe(afterReplace[0].sha256);
      expect(afterWrong[0].ref).toBe(afterReplace[0].ref);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e counterexample: a wrong stage never binds the normal slot", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const ref = controlledClaim(f, "normal4-wrong-stage");
      const result = controlledSubmit(f, controlledWriterArgv(f, ref, { stage: "build-plan" }), "normal4-wrong-stage", "build-plan");
      controlledDiagnose("T003 wrong stage", result);
      expect(result.status, result.stderr).not.toBe(0);
      expect(controlledSlots(f)).toHaveLength(0);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e counterexample: a wrong task-path cannot borrow the authenticated task", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const factsBefore = readFileSync(join(f.task.taskPath, "facts.jsonl"));
      // A foreign task needs its own worktree: two manifests on one worktree is
      // an identity conflict, not the foreign-task rejection this case proves.
      const foreignWorktree = join(f.root, "foreign-worktree");
      fixtureGit(f.repo, ["worktree", "add", "--quiet", "-b",
        `task/${CONTROLLED_PROJECT}/p10-other-controlled`, foreignWorktree, f.baseline], f.env);
      const other = await createTask({ storageRoot: f.storage, manifest: {
        schema_version: "1.0.0", project_name: CONTROLLED_PROJECT, task_id: "p10-other-controlled",
        created_at: new Date().toISOString(), target_repo_root: f.repo,
        workspace_mode: "existing", workspace_root: foreignWorktree, baseline_commit: f.baseline,
        activation_cohort: "post", execution_mode: "per_invocation",
        record_model: "vnext-single-write", issue_ids: [], inputs: {},
      } });
      await initializeTaskStore(other.taskPath, { taskId: "p10-other-controlled" });
      const ref = controlledClaim(f, "normal4-wrong-task-path");
      const result = controlledSubmit(f, controlledWriterArgv(f, ref, { taskPath: other.taskPath }), "normal4-wrong-task-path");
      controlledDiagnose("T003 wrong task-path", result);
      expect(result.status, result.stderr).not.toBe(0);
      expect(readFileSync(join(f.task.taskPath, "facts.jsonl")).equals(factsBefore),
        "a rejected foreign task-path must not touch the authenticated facts").toBe(true);
      expect(controlledSlots(f)).toHaveLength(0);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e counterexample: step 5 is not the module-convergence declaration", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const ref = controlledClaim(f, "normal4-wrong-step");
      const result = controlledSubmit(f, controlledWriterArgv(f, ref, { step: "5" }), "normal4-wrong-step");
      controlledDiagnose("T003 wrong step", result);
      expect(result.status, result.stderr).not.toBe(0);
      expect(controlledSlots(f)).toHaveLength(0);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e counterexample: a decision-log without a level cannot resolve the flow", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const logPath = join(f.materialRoot, "decision-log.md");
      writeFileSync(logPath, readFileSync(logPath, "utf8").replace(/^用户选择：.*\n/m, ""));
      const ref = controlledClaim(f, "normal4-missing-level");
      const result = controlledSubmit(f, controlledWriterArgv(f, ref), "normal4-missing-level");
      controlledDiagnose("T003 missing level", result);
      expect(result.status, result.stderr).not.toBe(0);
      expect(controlledSlots(f)).toHaveLength(0);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);

  it("T003 e2e counterexample: a reader-owner that differs from the claim reader is refused", async () => {
    const f = await controlledFixture();
    try {
      await controlledStageEvidenceRow(f);
      const ref = controlledClaim(f, "normal4-wrong-reader");
      const result = controlledSubmit(f,
        controlledWriterArgv(f, ref, { readerOwner: "someone-else" }), "normal4-wrong-reader");
      controlledDiagnose("T003 wrong reader", result);
      expect(result.status, result.stderr).not.toBe(0);
      expect(controlledSlots(f)).toHaveLength(0);
    } finally {
      f.dispose();
    }
  }, CONTROLLED_TIMEOUT);
});

// ---------------------------------------------------------------------------
// P9/T004 controlled planning save additions.
//
// Controlled local tasks never represent a real user's choice or business PASS.
// These cases drive the public runtime seam only. The planning level and the
// planning task type are read back by the real readers (the chain check and the
// decision-log task identity reader), never manufactured by this file. Every
// case above keeps its original bytes and meaning, and no existing helper is
// modified.
// ---------------------------------------------------------------------------

const PLANNING_SAVE_PROJECT = "workflowhub";
const PLANNING_SAVE_TASK = "p9-controlled-planning-save";
const PLANNING_SAVE_TIMEOUT = 180000;

// Distinct bodies per saved file: each target is compared with its own input
// bytes, so a cross-file copy cannot satisfy a positive assertion.
// P26/R20: a planning skeleton is no longer writable as bare prose — the bytes
// must carry the same three-column task map the confirmation exhibited. The body
// keeps the original prose line and gains that map; nothing else changes.
const PLANNING_MAP_ROWS = Object.freeze([Object.freeze({ task: "T1", purpose: "受控规划任务", file: "tasks/T1-controlled.md" })]);
const PLANNING_PRD_BODY = [
  "# Controlled planning PRD", "",
  "## 任务地图", "",
  "| 任务 | 一句话目的 | task 文件 |", "| --- | --- | --- |",
  ...PLANNING_MAP_ROWS.map((row) => `| ${row.task} | ${row.purpose} | ${row.file} |`),
  "", "FR-001 / AC-001 keep the controlled planning draft.", "",
].join("\n");
const PLANNING_TASK_BODY = "# Controlled planning task T1\n\nControlled fixture work item; never real user work.\n";

// The declared planning type and the declared planning level are both fixture
// inputs. They are not a real user reply and not a business conclusion.
function planningDecisionLog(choiceRef, entryRef, { taskType = "规划任务", level = "规划" } = {}) {
  const facts = {
    scope: "one controlled planning PRD and its named task file",
    change_kind: "controlled planning draft",
    independent_units: "1",
    risk: "bounded local draft",
    credentials: "none",
    dependencies: "local existing runtime only",
    acceptance: "exact draft bytes",
  };
  const lines = Object.entries(facts).map(([key, value]) => `${key}：${value}；来源：${choiceRef}`).join("\n");
  return `# Controlled P9 planning e2e input

## 任务身份

- **任务类型**：${taskType}

## 级别与路线

Controlled fixture selection, never a real user reply.
用户选择：${level}
原 ref：${choiceRef}
入口返回原 ref：${entryRef}
${lines}

## 3. 包目录

| 包 | 名字 |
| --- | --- |
| 包 1 | 受控规划包 |

#### 需求意图表

##### 需求 1：受控规划需求
- **根本问题**：受控夹具
- **什么才算真被解决**：受控夹具
- **理解错的样子**：受控夹具
- **预期方案**：受控夹具

## 方案调研与确认

- 结论：认可当稿
`;
}

async function planningSaveFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-planning-e2e-")));
  const repo = join(root, "repo");
  const worktree = join(root, "worktree");
  const storage = join(root, "storage");
  const home = join(root, "child-home");
  for (const dir of [storage, home]) mkdirSync(dir);
  const env = {
    ...process.env, HOME: home, XDG_CONFIG_HOME: join(home, ".config"),
    WORKFLOWHUB_TASK_DIR: storage, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null",
  };
  for (const key of Object.keys(env)) {
    if (key.startsWith("GIT_") && !["GIT_CONFIG_NOSYSTEM", "GIT_CONFIG_GLOBAL"].includes(key)) delete env[key];
  }
  const baseline = fixtureGit(sourceRoot, ["rev-parse", "HEAD"], env);
  // Local object reuse only: no new commit, network fetch, provider, or install.
  fixtureGit(root, ["clone", "--quiet", "--shared", "--single-branch", "--branch", "main", sourceRoot, repo], env);
  fixtureGit(repo, ["worktree", "add", "--quiet", "-b",
    `task/${PLANNING_SAVE_PROJECT}/${PLANNING_SAVE_TASK}`, worktree, baseline], env);
  const task = await createTask({ storageRoot: storage, manifest: {
    schema_version: "1.0.0", project_name: PLANNING_SAVE_PROJECT, task_id: PLANNING_SAVE_TASK,
    created_at: new Date().toISOString(), target_repo_root: repo,
    workspace_mode: "existing", workspace_root: worktree, baseline_commit: baseline,
    activation_cohort: "post", execution_mode: "per_invocation",
    record_model: "vnext-single-write", issue_ids: [], inputs: {},
  } });
  await initializeTaskStore(task.taskPath, { taskId: PLANNING_SAVE_TASK });
  const materialRoot = join(worktree, "specs", PLANNING_SAVE_TASK);
  mkdirSync(materialRoot, { recursive: true });
  const original = async (slug, value) => {
    const ref = await task.appendRecord({ dir: "quality/evidence/controlled-fixture",
      slug, ext: "json", bytes: `${JSON.stringify(value, null, 2)}\n` });
    return relative(task.taskPath, ref);
  };
  const entry = evaluateEntryRoute({ boundary_clear: true, single_outcome: true,
    limited_impact: true, major_architecture: false, migration: false,
    permission: false, security: false });
  expect(entry.status, "controlled entry assessment must actually run").toBe("suitable");
  const entryRef = await original("controlled-entry", { kind: "controlled-fixture", result: entry });
  const choiceRef = await original("controlled-planning-choice", {
    kind: "controlled-fixture-not-user-reply", selected: "planning",
  });
  const decisionLogPath = join(materialRoot, "decision-log.md");
  writeFileSync(decisionLogPath, planningDecisionLog(choiceRef, entryRef));
  writeFileSync(join(materialRoot, "spec.md"),
    "# Controlled planning specification\n\nFR-001 / AC-001 keep the controlled planning draft.\n");
  // P26/R20-R21 controlled supplies: the evidence-area map, its display receipt,
  // the step-2 batch, the step-4 recompute receipt and a minimal-chain receipt,
  // plus a same-version approval original. They are fixtures, not a real reply.
  const fixtureWrite = (rel, value) => {
    const file = join(task.taskPath, rel);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);
    return relative(task.taskPath, file);
  };
  const canonical = ["任务｜一句话目的｜task 文件",
    ...PLANNING_MAP_ROWS.map((row) => `${row.task}｜${row.purpose}｜${row.file}`), ""].join("\n");
  const mapSha = createHash("sha256").update(Buffer.from(canonical, "utf8")).digest("hex");
  const controlledDisplay = {
    id: "controlled-display-001", version: "v1",
    displayed_at: "2026-01-01T00:00:00+08:00", host: "controlled-fixture-host", map_sha256: mapSha,
  };
  const mapRef = fixtureWrite("quality/evidence/decision-log-refs/talk/2026-01-01-001-prd-map.json", {
    schema_version: "prd-map.v1", task_id: PLANNING_SAVE_TASK, version: "v1",
    rows: PLANNING_MAP_ROWS, map_sha256: mapSha, sha256: mapSha,
    display: controlledDisplay, answered_version: "v1",
  });
  const displayRef = fixtureWrite("quality/evidence/decision-log-refs/talk/display-controlled.json", controlledDisplay);
  const indexRef = "quality/evidence/decision-log-refs/requirement-index.md";
  fixtureWrite(indexRef, "# Controlled requirement index\n\nR01｜来源=controlled#1｜确认=受控夹具\n");
  const indexSha = createHash("sha256").update(readFileSync(join(task.taskPath, indexRef))).digest("hex");
  const step2Display = {
    id: "controlled-batch-001", version: "v1", displayed_at: "2026-01-01T00:00:00+08:00",
    host: "controlled-fixture-host", rows: [["来源", "原话", "意图", "判据"]], sha256: mapSha,
  };
  const replyBytes = "受控夹具答复：R01 已逐条确认。\n";
  const replyRef = fixtureWrite("quality/evidence/decision-log-refs/talk/reply-controlled-batch-001-R01.md", replyBytes);
  const replySha = createHash("sha256").update(Buffer.from(replyBytes, "utf8")).digest("hex");
  const step2Ref = fixtureWrite("quality/evidence/decision-log-refs/talk/2026-01-01-001-step2-replies.json", {
    schema_version: "step2-replies.v1", answered_version: "v1",
    source_index_ref: indexRef, source_index_sha256: indexSha,
    source_set: ["R01"], display: step2Display,
    replies: [{ id: "R01", answer: "受控夹具答复 R01", version: "v1", display_sha256: mapSha,
      reply_ref: replyRef, reply_sha256: replySha }],
  });
  const recomputeRef = fixtureWrite("quality/evidence/breakdown/2026-01-01-001-breakdown-recompute.json", {
    schema_version: "breakdown-recompute.v1", reader_id: "controlled-fixture-reader",
    source_sha256: "a".repeat(64),
    mapping: { R01: { packages: ["1"], tasks: ["T1"] } }, dependencies: {}, one_person: { T1: { judgment: "one" } },
  });
  const chainRef = fixtureWrite("quality/tests/2026-01-01-001-minimal-chain.json",
    { argv: ["node", "--version"], cwd: worktree, exit_code: 0, signal: null });
  fixtureWrite("quality/evidence/breakdown/2026-01-01-001-intent-coverage-cards.md", [
    "## 意图翻译", "", "### 需求 1：受控规划需求",
    "- **根本问题**：受控夹具", "- **什么才算真被解决**：受控夹具",
    "- **理解错的样子**：受控夹具", "- **预期方案**：受控夹具", "",
    "## 覆盖", "", "### 覆盖表", "| 需求 | 覆盖 |", "| --- | --- |", "| 1 | 包 1 |", "",
    "### 方向一", "- 差集 = ∅", "", "### 方向二", "- 差集 = ∅", "",
    "## 每包人话卡", "", "### 包 1：受控规划包",
    "① 根本问题：受控夹具正文。", "② 为什么这样解：受控夹具理由。",
    "③ 包含需求：受控夹具需求。", "④ 合并理由：受控夹具理由。", "",
  ].join("\n"));
  fixtureWrite("quality/evidence/human-confirmations/2026-01-02-001-make-decision-approve-outline.json", {
    stage: "make-decision", decision: "approve-outline",
    reply: `确认 ${controlledDisplay.id} 版 ${controlledDisplay.version} 骨架`,
    material_refs: [mapRef, displayRef, step2Ref, recomputeRef, chainRef],
    head: "0".repeat(40), created_at: "2026-01-02T00:00:00+08:00",
  });
  const source = join(root, "controlled-prd.md");
  writeFileSync(source, PLANNING_PRD_BODY);
  const taskSource = join(root, "controlled-task.md");
  writeFileSync(taskSource, PLANNING_TASK_BODY);
  // Authenticate the fixture through the real reader, not a manufactured flag.
  const level = runFinalChainCheck({ taskPath: task.taskPath, materialRoot, workflowRoot: sourceRoot }).level;
  expect(level, "the planning level must be resolved by the real chain reader, not manufactured here")
    .toEqual({ value: "planning", declared: true, source: "level-declaration" });
  return {
    root, repo, worktree, storage, home, env, task, materialRoot, source, taskSource,
    baseline, decisionLogPath, choiceRef, entryRef,
    dispose: () => rmSync(root, { recursive: true, force: true }),
  };
}

function planningSaveCli(f, name, input, stage = "make-decision") {
  return spawnSync(process.execPath, [runtime, "run", "--action=draft", `--stage=${stage}`,
    `--project=${PLANNING_SAVE_PROJECT}`, `--task=${PLANNING_SAVE_TASK}`,
    `--task-path=${f.task.taskPath}`, `--name=${name}`, `--input=${input}`], {
    cwd: f.worktree, env: f.env, encoding: "utf8", timeout: 60000,
  });
}

function planningSaveError(result) {
  try { return JSON.parse(String(result.stderr).trim()).error; } catch { return null; }
}

describe("P9 T004 controlled planning save", () => {
  it("T004 e2e: a declared planning post author saves prd.md and its named task file", async () => {
    const f = await planningSaveFixture();
    try {
      // Read again after the fixture is built: the saving CLI must agree with
      // this same real reader, so the assertion is not a captured constant.
      expect(runFinalChainCheck({ taskPath: f.task.taskPath, materialRoot: f.materialRoot, workflowRoot: sourceRoot }).level)
        .toEqual({ value: "planning", declared: true, source: "level-declaration" });
      expect(existsSync(join(f.materialRoot, "prd.md"))).toBe(false);
      const decisionBefore = readFileSync(f.decisionLogPath);

      const prd = planningSaveCli(f, "prd.md", f.source);
      expect(prd.status, prd.stderr).toBe(0);
      expect(JSON.parse(prd.stdout).artifact_ref).toBe(`specs/${PLANNING_SAVE_TASK}/prd.md`);
      expect(readFileSync(join(f.materialRoot, "prd.md"))).toEqual(Buffer.from(PLANNING_PRD_BODY));

      const named = planningSaveCli(f, "tasks/T1-controlled.md", f.taskSource);
      expect(named.status, named.stderr).toBe(0);
      expect(JSON.parse(named.stdout).artifact_ref).toBe(`specs/${PLANNING_SAVE_TASK}/tasks/T1-controlled.md`);
      expect(readFileSync(join(f.materialRoot, "tasks/T1-controlled.md")))
        .toEqual(Buffer.from(PLANNING_TASK_BODY));

      // The save publishes the target only; the decision log keeps its bytes.
      expect(readFileSync(f.decisionLogPath).equals(decisionBefore),
        "a planning save must not rewrite its own decision log").toBe(true);
    } finally {
      f.dispose();
    }
  }, PLANNING_SAVE_TIMEOUT);

  it("T004 e2e counterexample: 用户选择：复杂 is not a declared planning level", async () => {
    const f = await planningSaveFixture();
    try {
      writeFileSync(f.decisionLogPath, readFileSync(f.decisionLogPath, "utf8")
        .replace("用户选择：规划", "用户选择：复杂"));
      const specBefore = readFileSync(join(f.materialRoot, "spec.md"));
      const result = planningSaveCli(f, "prd.md", f.source);
      expect(result.status, result.stderr).not.toBe(0);
      expect(planningSaveError(result)).toBe("unsupported make-decision artifact: prd.md");
      expect(existsSync(join(f.materialRoot, "prd.md")),
        "a rejected level must not publish prd.md").toBe(false);
      expect(readFileSync(join(f.materialRoot, "spec.md")).equals(specBefore),
        "a rejected save must not touch other material bytes").toBe(true);
    } finally {
      f.dispose();
    }
  }, PLANNING_SAVE_TIMEOUT);

  it("T004 e2e counterexample: 用户选择：普通 is not a declared planning level", async () => {
    const f = await planningSaveFixture();
    try {
      writeFileSync(f.decisionLogPath, readFileSync(f.decisionLogPath, "utf8")
        .replace("用户选择：规划", "用户选择：普通"));
      const result = planningSaveCli(f, "prd.md", f.source);
      expect(result.status, result.stderr).not.toBe(0);
      expect(planningSaveError(result)).toBe("unsupported make-decision artifact: prd.md");
      expect(existsSync(join(f.materialRoot, "prd.md"))).toBe(false);
    } finally {
      f.dispose();
    }
  }, PLANNING_SAVE_TIMEOUT);

  it("T004 e2e counterexample: a 普通任务 identity keeps the unsupported rejection", async () => {
    const f = await planningSaveFixture();
    try {
      writeFileSync(f.decisionLogPath, readFileSync(f.decisionLogPath, "utf8")
        .replace("- **任务类型**：规划任务", "- **任务类型**：普通任务"));
      for (const [name, input] of [["prd.md", f.source], ["tasks/T1-controlled.md", f.taskSource]]) {
        const result = planningSaveCli(f, name, input);
        expect(result.status, `${name}: ${result.stderr}`).not.toBe(0);
        expect(planningSaveError(result), `${name}: the original rejection sentence must survive`)
          .toBe(`unsupported make-decision artifact: ${name}`);
        expect(existsSync(join(f.materialRoot, name)),
          `${name}: a non-planning identity must not publish`).toBe(false);
      }
    } finally {
      f.dispose();
    }
  }, PLANNING_SAVE_TIMEOUT);

  it("T004 e2e counterexample: names outside the planning save surface stay rejected", async () => {
    const f = await planningSaveFixture();
    try {
      const outcomes = [];
      for (const name of ["tasks/T0-x.md", "tasks/T1-x.txt", "tasks/sub/T1-x.md", "plan.md"]) {
        const result = planningSaveCli(f, name, f.taskSource);
        outcomes.push({
          name, status: result.status, error: planningSaveError(result),
          published: existsSync(join(f.materialRoot, name)),
          stderr: result.stderr,
        });
      }
      for (const outcome of outcomes) {
        expect(outcome.status, `${outcome.name}: ${outcome.stderr}`).not.toBe(0);
        expect(outcome.error, `${outcome.name}: the rejection must name that exact name`)
          .toBe(`unsupported make-decision artifact: ${outcome.name}`);
        expect(outcome.published, `${outcome.name}: a rejected name must not publish`).toBe(false);
      }
      expect(existsSync(join(f.materialRoot, "prd.md")),
        "an unlisted name must not fall back to prd.md").toBe(false);
    } finally {
      f.dispose();
    }
  }, PLANNING_SAVE_TIMEOUT);
});
