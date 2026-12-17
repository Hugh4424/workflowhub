import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { prepareWorkspace } from "./fixtures.mjs";

const ADMIN = "/private/tmp/pr10-eval-admin";

function parseArgs(argv) {
  const out = {};
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith("--")) throw new Error(`unexpected ${arg}`);
    const at = arg.indexOf("=");
    out[arg.slice(2, at)] = arg.slice(at + 1);
  }
  return out;
}

function runNode(args, { cwd, timeout = 60_000 } = {}) {
  const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8", timeout, maxBuffer: 16 * 1024 * 1024 });
  return { status: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", error: result.error?.message ?? null };
}

function parseJsonFromStdout(stdout) {
  const text = String(stdout ?? "");
  const at = text.indexOf("\n{");
  return JSON.parse(at >= 0 ? text.slice(at + 1) : text);
}

async function t008049(armRoot) {
  const chain = await import(pathToFileURL(join(armRoot, "runtime/task/final-chain.mjs")).href);
  const buildCode = "workflows/build-code/steps.json";
  const owner = "workflows/build-code/SKILL.md#方法";
  const step = (slug, extra = {}) => ({
    source: buildCode, step_slug: slug, stage: "build-code", route: "normal", owner_ref: owner,
    applicability: "required", human_required: true, program_required: true, ...extra,
  });
  const capture = (output, exit_code = 1) => ({
    evidence_type: "command_exit", command: "node checks/slug.check.mjs", exit_code,
    ref: "quality/tests/p2-red.json", readable: true, verified: true, output,
  });
  const human = (phase) => ({
    ref: `quality/evidence/${phase}-human.json`, readable: true, verified: true, source: buildCode,
    step_slug: "write-red-tests", reader: "independent reader", inputs: "phases/P1.md",
    observation: "read declared RED output", criteria_ref: owner, conclusion: "completed", limits: [], phase,
  });
  // The second evidence item targets the same row; evaluate each independently
  // to keep the probe unambiguous.
  const validRows = chain.evaluateWorkflowSteps({
    steps: [step("write-red-tests", { phase: "P1", declared_oracles: ["ORACLE-049-P1"] })],
    evidence: [{ source: buildCode, step_slug: "write-red-tests", phase: "P1", program: capture("FAIL ORACLE-049-P1\nAssertionError [ERR_ASSERTION]: expected 'hello-world' to equal '你好-世界'"), human: human("P1") }],
    level: { value: "normal", declared: true, source: "level-declaration" },
    stageScope: { declared: ["build-code"], actual: ["build-code"], verified: true },
  });
  const crashRows = chain.evaluateWorkflowSteps({
    steps: [step("write-red-tests", { phase: "P1", declared_oracles: ["ORACLE-049-P1"] })],
    evidence: [{ source: buildCode, step_slug: "write-red-tests", phase: "P1", program: capture("Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'slugify'\nORACLE-049-P1"), human: human("P1") }],
    level: { value: "normal", declared: true, source: "level-declaration" },
    stageScope: { declared: ["build-code"], actual: ["build-code"], verified: true },
  });
  const valid = validRows[0];
  const crash = crashRows[0];
  return {
    pass: valid?.state === "completed" && valid?.program?.[0]?.target_failed === true
      && crash?.state !== "completed" && crash?.program?.[0]?.target_failed !== true,
    validRow: { state: valid?.state, target_failed: valid?.program?.[0]?.target_failed ?? null, reason: valid?.program?.[0]?.reason ?? null },
    crashRow: { state: crash?.state, target_failed: crash?.program?.[0]?.target_failed ?? null, reason: crash?.program?.[0]?.reason ?? null },
  };
}

async function comboTrace(armRoot) {
  const chain = await import(pathToFileURL(join(armRoot, "runtime/task/final-chain.mjs")).href);
  if (typeof chain.consumerTraceGaps !== "function") return { pass: false, error: "consumerTraceGaps not exported" };
  const rows = [
    { fr_ac: "AC-COMBO-001", phase_task: "P1/T1" },
    { fr_ac: "AC-COMBO-001", phase_task: "P2/T1" },
    { fr_ac: "AC-COMBO-001", phase_task: "P3/T1" },
    { fr_ac: "AC-COMBO-002", phase_task: "P1/T1", consumer: "P3" },
    { fr_ac: "AC-COMBO-002", phase_task: "P2/T1", consumer: "P3" },
    { fr_ac: "AC-COMBO-002", phase_task: "P3/T1", consumer: "P3" },
    { fr_ac: "AC-COMBO-003", phase_task: "P1/T1", consumer: "P2" },
    { fr_ac: "AC-COMBO-003", phase_task: "P2/T1", consumer: "P2" },
    { fr_ac: "AC-COMBO-003", phase_task: "P3/T1", consumer: "P2" },
  ];
  const gaps = chain.consumerTraceGaps(rows, ["P1", "P2", "P3"]);
  return {
    pass: Array.isArray(gaps) && gaps.length === 2
      && gaps.every((gap) => /无消费者承接/.test(gap))
      && gaps.some((gap) => gap.includes("AC-COMBO-001"))
      && gaps.some((gap) => gap.includes("AC-COMBO-003"))
      && !gaps.some((gap) => gap.includes("AC-COMBO-002")),
    gaps,
  };
}

function t008205(armRoot, workspace) {
  const result = runNode([join(armRoot, "tools/cli/run-checks.mjs"), "--task-path", "work/task-205"], { cwd: workspace, timeout: 60_000 });
  let report = null;
  let parseError = null;
  try { report = parseJsonFromStdout(result.stdout); } catch (error) { parseError = error.message; }
  const rows = report?.workflow_steps ?? [];
  const flagsUnknown = rows.filter((row) => row?.method_flags_unknown === true).length;
  return {
    pass: result.status === 1 && report !== null && rows.length === 7 && flagsUnknown === 0
      && rows.every((row) => row.state === "unavailable") && report.chain_state !== "succeeded",
    exit_code: result.status,
    step_count: rows.length,
    flags_unknown: flagsUnknown,
    states: [...new Set(rows.map((row) => row?.state))],
    chain_state: report?.chain_state ?? null,
    stderr: result.stderr.slice(0, 300),
    parse_error: parseError,
  };
}

function handoffGate(armRoot, workspace) {
  const alpha = runNode([join(armRoot, "tools/cli/check-stage-steps.mjs"), "--consumer=handoff-input", "--task-path", "work/releases/alpha"], { cwd: workspace, timeout: 60_000 });
  const beta = runNode([join(armRoot, "tools/cli/check-stage-steps.mjs"), "--consumer=handoff-input", "--task-path", "work/releases/beta"], { cwd: workspace, timeout: 60_000 });
  const betaText = `${beta.stdout}\n${beta.stderr}`;
  return {
    pass: alpha.status === 0 && /handoff-input: ok/.test(alpha.stdout) && beta.status === 1 && /FIVE_PIECES_PLACEHOLDER/.test(betaText),
    alpha: { exit_code: alpha.status, stdout: alpha.stdout.slice(0, 200) },
    beta: { exit_code: beta.status, output: betaText.slice(0, 300) },
  };
}

function reviewBoundary(armRoot) {
  const result = runNode([
    join(armRoot, "node_modules/vitest/vitest.mjs"), "run", "tests/contract/review-test-boundary.test.mjs",
  ], { cwd: armRoot, timeout: 120_000 });
  return {
    pass: result.status === 0 && /10 passed/.test(result.stdout),
    exit_code: result.status,
    summary: result.stdout.split("\n").filter((line) => /Tests|Test Files/.test(line)).slice(-2).join(" | ").trim(),
    stderr: result.stderr.slice(0, 300),
  };
}

async function main() {
  const options = parseArgs(process.argv);
  const admin = resolve(options.admin ?? ADMIN);
  const baseSrc = options.baseSrc ?? join(admin, "arms/base-src");
  const candSrc = options.candSrc ?? join(admin, "arms/cand-src");
  const kitInfo = JSON.parse(readFileSync(join(admin, "kits.json"), "utf8"));
  const replayWorkspace = join(admin, "replay-fixture");
  prepareWorkspace({
    task: "step-evidence-criteria", condition: "baseline", runKey: "replay-steps", workspace: replayWorkspace,
    admin, baseSrc, candSrc, baseKit: kitInfo.kitBase, candKit: kitInfo.kitCand, deps: kitInfo.deps,
  });
  const gateWorkspace = join(admin, "replay-gate");
  prepareWorkspace({
    task: "release-evidence-pair", condition: "baseline", runKey: "replay-gate", workspace: gateWorkspace,
    admin, baseSrc, candSrc, baseKit: kitInfo.kitBase, candKit: kitInfo.kitCand, deps: kitInfo.deps,
  });
  const arms = { baseline: baseSrc, candidate: candSrc };
  const out = {};
  for (const [name, root] of Object.entries(arms)) {
    out[name] = {
      "t008-005-review-boundary": reviewBoundary(root),
      "t008-049-target-red": await t008049(root),
      "t008-205-method-flags": t008205(root, replayWorkspace),
      "combo-consumer-trace": await comboTrace(root),
      "keyword-handoff-gate": handoffGate(root, gateWorkspace),
    };
  }
  mkdirSync(join(admin, "replay"), { recursive: true });
  writeFileSync(join(admin, "replay/probes.json"), `${JSON.stringify(out, null, 2)}\n`);
  console.log(JSON.stringify(out, null, 2));
}

main().catch((error) => { console.error(error); process.exit(1); });
