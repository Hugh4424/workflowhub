/**
 * Native aggregation of retained development checkers.
 * Blocking failures exit 1 and name each checker; decision-log chain is advisory.
 * RUN_CHECKS_FORCE_FAIL_CHECKER provides the existing failure-injection seam.
 *
 * Material mode:
 *   node tools/cli/run-checks.mjs --material-root <绝对路径> [--stage=<阶段>]
 * --stage relaxes the make-decision post-phase input requirement: that stage
 * has not produced spec.md/phases yet. When --stage is omitted this reader does
 * not enforce: stored build-code readiness originals are read back, but a
 * missing table, missing original, stale fingerprint or drift never changes the
 * exit code. Each such gap still has a named conclusion line
 * (`[run-checks][material] 缺件结论 …`), but the default view keeps only the
 * `缺件结论合计=` count and --verbose restores the per-site lines: diagnostics
 * alone left the only machine conclusion in the task-side `limits`, so a reader
 * of this output could not tell which phase had no original. The conclusion
 * block is a record, not a gate -- nothing in it enters `errors` and the exit
 * code is unchanged. A
 * non-archive material rooted at
 * .../specs/<task> that has both phases/P*.md and decision-log.md is the
 * canonical build-code shape this reader recognizes when --stage is omitted;
 * archive and other helper directories keep the old diagnostic behavior. Only
 * an explicit --stage=build-code turns those readiness gaps into failures
 * (exit 1). The dispatch gate itself stays the build-code entry
 * `run --action=execute` first step; this reader only replays its evidence. No
 * implicit build-plan pass.
 *
 * Task report mode:
 *   node tools/cli/run-checks.mjs --task-path <任务根> [--workflow-root <绝对路径>]
 * --workflow-root explicitly names the step-definition root (it must be an
 * absolute path). Without it the final-chain runner reads the installed
 * workflowhub package; a relative value is rejected instead of falling back.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { validateSkillBundle } from "../../runtime/adapters/local-skill-resolver.mjs";
import { findUndeclaredStaticDependencies } from "../../runtime/evidence/skill-static-deps.mjs";
import yaml from "js-yaml";
import { readFileSync, statSync, existsSync, readdirSync, realpathSync } from "node:fs";
import { validateContract } from "../../runtime/evidence/validate-contract.mjs";
import { CORE_FIELDS, validateRecord } from "../../metrics/record-schema.mjs";
import { GAP, SIX_KEYS, validateExecutionRecord } from "../../metrics/execution-record.mjs";
import { validateKnowledgeCard } from "../../metrics/knowledge-card.mjs";
import { resolve, dirname, isAbsolute, basename, sep, join } from "node:path";
import { fileURLToPath } from "node:url";
import { declaredStepCoverage, applyRecordModelExclusions } from "../../runtime/task/step-coverage.mjs";
import { readinessFingerprint, legacyReadinessChanges, readinessDeclaredTargets, readinessProbeArgv } from "../../runtime/stage/stage-content-contracts.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const node = process.execPath;

const USAGE = [
  "usage:",
  "  node tools/cli/run-checks.mjs",
  "  node tools/cli/run-checks.mjs --material-root <绝对路径> [--stage=<阶段>]",
  "  node tools/cli/run-checks.mjs --task-path <任务根> [--workflow-root <绝对路径>]",
  "  --material-root 与 --task-path 是两种模式，不能混用。",
  "  --stage 只与 --material-root 同用：make-decision 阶段允许尚无 spec.md/phases。",
  "  --verbose 只与 --material-root 同用：退出 0 的只读报告默认折成一行摘要，加 --verbose 恢复逐条原文；退出非 0 的失败始终全文。",
  "  省略 --stage 时只诊断：不把材料推断成交付门；缺表、缺原件、stale 或 drift 只打印 warning；默认只给「缺件结论合计」计数，逐条具名「缺件结论」行加 --verbose 展开，退出码不变。",
  "  省略 --stage 时，只有 非 archive、根为 .../specs/<task>、有 phases/P*.md、有 decision-log.md 的材料",
  "  才按 build-code 面读取；其余材料保留旧的诊断行为。",
  "  显式 --stage=build-code 才把上述就绪缺口当失败（exit 1）；派发门仍是 build-code 入口 run --action=execute 首步。",
  "  --workflow-root 显式指定步骤定义根，必须是绝对路径；缺省读取安装根。",
].join("\n");

// P39: the one place that decides what a passing checker contributes to the
// default view. Pure judgement only -- no IO, no env, no dynamic import. A
// non-zero exit or --verbose always keeps the original bytes, so a real failure
// is never folded; the summary names the checker and counts the non-empty lines
// the fold hid. `WARN_CHECKERS` is an explicit table (the two advisory checkers
// are known to exit 0 while carrying warnings); `WARN_MARKERS` is only a
// conservative fallback for any other checker, so it can raise OK to WARN but
// never turns a warning into a pass.
const WARN_CHECKERS = new Set(["check-decision-log-chain", "check-skill-consistency"]);
const WARN_MARKERS = ["WARNING", "warn", "report-only", "缺件"];

export function foldCheckerReport({ name, code, stdout, stderr, verbose } = {}) {
  const out = typeof stdout === "string" ? stdout : "";
  const err = typeof stderr === "string" ? stderr : "";
  if (verbose === true || code !== 0) return { stdout: out, stderr: err };
  const label = typeof name === "string" && name.trim() !== "" ? name : "checker";
  const lines = [...out.split(/\r?\n/), ...err.split(/\r?\n/)].filter((line) => line.trim() !== "");
  if (lines.length === 0) return { stdout: `[run-checks] ${label}: OK\n`, stderr: "" };
  const text = `${out}\n${err}`;
  const readOnly = WARN_CHECKERS.has(label) || WARN_MARKERS.some((marker) => text.includes(marker));
  const summary = readOnly
    ? `[run-checks] ${label}: WARN (${lines.length} 行只读；--verbose 展开)\n`
    : `[run-checks] ${label}: OK (${lines.length} 行；--verbose 展开)\n`;
  return { stdout: summary, stderr: "" };
}

// One parser for both modes; mixed task/material arguments stay unsupported.
function parseArguments(args) {
  const keys = { "--task-path": "taskPath", "--workflow-root": "workflowRoot", "--material-root": "materialRoot", "--stage": "stage" };
  const booleans = { "--verbose": "verbose" };
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    let name = args[index], value;
    if (typeof name !== "string" || !name.startsWith("--")) return null;
    const equalAt = name.indexOf("=");
    if (equalAt > 0) { value = name.slice(equalAt + 1); name = name.slice(0, equalAt); }
    else if (booleans[name]) {
      if (options[booleans[name]]) return null;
      options[booleans[name]] = true;
      continue;
    }
    else { value = args[index + 1]; index += 1; }
    const key = keys[name];
    if (!key || !value || value.startsWith("-") || options[key]) return null;
    options[key] = value;
  }
  if (options.taskPath && options.materialRoot) return null;
  if (options.workflowRoot && !options.taskPath) return null;
  if (options.stage && !options.materialRoot) return null;
  if (options.verbose && !options.materialRoot) return null;
  if (options.materialRoot && !isAbsolute(options.materialRoot)) return null;
  return options;
}

// P39: the one forwarding seam for a checker result. Both a real spawn result
// and the injected failure go through here, so the fold wiring (including the
// non-zero guard) is covered by the same code path the tests exercise. Only the
// material mode folds; the no-argument aggregate keeps forwarding every byte.
function forwardCheckerOutput(checkerName, result, { materialRoot, verbose } = {}) {
  if (materialRoot) {
    const folded = foldCheckerReport({ name: checkerName, code: result.status ?? 1, stdout: result.stdout, stderr: result.stderr, verbose });
    if (folded.stdout) process.stdout.write(folded.stdout);
    if (folded.stderr) process.stderr.write(folded.stderr);
    return result.status ?? 1;
  }
  // Print checker output so aggregate stdout contains checker names.
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  return result.status ?? 1;
}

function runChecker(checkerName, checkerArgs, localCheck, { materialRoot, verbose } = {}) {
  const forceFailTarget = process.env.RUN_CHECKS_FORCE_FAIL_CHECKER;
  if (forceFailTarget && forceFailTarget === checkerName) {
    // Test injection: simulate checker failure without running the real script.
    // It still goes through forwardCheckerOutput, so a broken fold wiring that
    // hides a non-zero result is caught instead of bypassed.
    return forwardCheckerOutput(checkerName, {
      status: 1,
      stdout: `[run-checks] ${checkerName}: FORCED FAILURE (test injection)\n`,
      stderr: "",
    }, { materialRoot, verbose });
  }

  // Retained metrics smoke uses the existing validators directly. Its old CLI
  // wrapper can retire without creating another run-checks writer in P6.
  if (localCheck) {
    try {
      const failures = localCheck();
      for (const failure of failures) console.error(`[${checkerName}] FAIL: ${failure}`);
      if (failures.length === 0) console.log(`[${checkerName}] PASS — retained validator and contract samples checked`);
      return failures.length === 0 ? 0 : 1;
    } catch (error) {
      console.error(`[${checkerName}] ERROR: ${error.message}`);
      return 2;
    }
  }

  const scriptPath = resolve(here, `${checkerName}.mjs`);
  const result = spawnSync(node, [scriptPath, ...checkerArgs], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: "pipe",
  });

  return forwardCheckerOutput(checkerName, result, { materialRoot, verbose });
}

// Owner: P2 run-checks; consumer: runAggregate's existing development check.
// Replaces the check-metrics-schema CLI's indirect validator/contract smoke.
// Remove when retained metrics/contract duties retire or an approved replacement
// consumes them; no M2 registry/extensibility capability is retained here.
function checkMetricsSchema() {
  const failures = [];
  const requireValid = (label, result) => {
    if (!result.valid) failures.push(`${label}: ${result.errors.join("; ")}`);
  };
  const requireInvalid = (label, result) => {
    if (result.valid) failures.push(`${label}: invalid sample was wrongly accepted`);
  };

  // These are the existing check-metrics-schema samples. Keep the raw GAP
  // declaration separate from the sourced objects expected by the contract.
  const core = Object.fromEntries(CORE_FIELDS.map(({ name }) => [name, null]));
  Object.assign(core, { execution_id: "exec-smoke-1", skill_or_stage: "apply", stage: "apply", skill_version: "0.1.0", executed: true });
  requireValid("core record", validateRecord(core));
  requireInvalid("core record", validateRecord({ execution_id: "x" }));

  const execution = {
    execution_id: "exec-smoke-1", progress: {}, facts: {}, metrics: {}, feedback: {},
    boundary_decisions: GAP, trace_index: GAP,
  };
  requireValid("execution record", validateExecutionRecord(execution));
  requireInvalid("execution record", validateExecutionRecord({ execution_id: "" }));
  const sourcedExecution = { execution_id: "exec-smoke-1" };
  for (const key of SIX_KEYS) sourcedExecution[key] = { source: "smoke" };
  const executionContract = JSON.parse(readFileSync(resolve(repoRoot, "contracts/execution-record.contract.json"), "utf8"));
  requireValid("execution record contract", validateContract(sourcedExecution, executionContract));

  const card = {
    type: "gate_deadlock", stage: "apply", root_cause: "smoke", resolution: "smoke",
    resolved: true, occurred_at: "2026-06-23T00:00:00Z",
  };
  requireValid("knowledge card", validateKnowledgeCard(card));
  requireInvalid("knowledge card", validateKnowledgeCard({ type: "not-real" }));
  const cardContract = JSON.parse(readFileSync(resolve(repoRoot, "contracts/knowledge-card.contract.json"), "utf8"));
  requireValid("knowledge card contract", validateContract(card, cardContract));
  return failures;
}

function checkSkillStaticDependencies() {
  const catalog=yaml.load(readFileSync(resolve(repoRoot,"skills/catalog.yaml"),"utf8"));
  const entries=Array.isArray(catalog?.skills)?catalog.skills:[];
  const failures=[];
  for(const entry of entries) {
    if(entry.status==="retired") continue;
    if(typeof entry.path!=="string" || !entry.path.startsWith("skills/")) continue;
    const skillDir=dirname(resolve(repoRoot,entry.path));
    const checked=validateSkillBundle(repoRoot,`${entry.path.slice(0,-"SKILL.md".length)}skill-bundle.json`,entry.path);
    for(const item of findUndeclaredStaticDependencies({skillDir,fileEntries:checked.fileEntries})) failures.push(`${entry.name}/${item.source}: ${item.locator} ${item.reason}`);
  }
  return failures;
}

async function runAggregate({ materialRoot, stage, verbose } = {}) {
  const failures = [];

  // 1. check-anti-host (no args, scans core/**/*.mjs via scan-core-files)
  console.log("[run-checks] running check-anti-host ...");
  const antiHostCode = runChecker("check-anti-host", [], undefined, { materialRoot, verbose });
  if (antiHostCode !== 0) {
    failures.push({ name: "check-anti-host", code: antiHostCode });
  }

  console.log("[run-checks] running check-metrics-schema ...");
  const metricsCode = runChecker("check-metrics-schema", [], checkMetricsSchema, { materialRoot, verbose });
  if (metricsCode !== 0) failures.push({ name: "check-metrics-schema", code: metricsCode });

  // The source registry is not part of the Runner release. When it is absent,
  // the two registry checks are named NOT RUN with the actual reason instead of
  // failing on ENOENT or being silently skipped. Source checkouts keep them.
  const catalogPath = resolve(repoRoot, "skills/catalog.yaml");
  if (existsSync(catalogPath)) {
    console.log("[run-checks] running skill-static-deps ...");
    const skillDepsCode=runChecker("skill-static-deps",[],checkSkillStaticDependencies,{ materialRoot, verbose });
    if(skillDepsCode!==0)failures.push({name:"skill-static-deps",code:skillDepsCode});

    console.log("[run-checks] running check-skill-consistency ...");
    const consistencyCode=runChecker("check-skill-consistency",["--root",repoRoot],undefined,{ materialRoot, verbose });
    if(consistencyCode!==0)failures.push({name:"check-skill-consistency",code:consistencyCode});
  } else {
    console.log("[run-checks] NOT RUN skill-static-deps — skills/catalog.yaml is absent from this root (installed release carries no source registry); source-registry coverage is unavailable here");
    console.log("[run-checks] NOT RUN check-skill-consistency — skills/catalog.yaml is absent from this root (installed release carries no source registry); source-registry coverage is unavailable here");
  }

  // 2. check-stage-quality (M5 FR-GATE-001/002 — quality-class blocking gates = 0)
  console.log("[run-checks] running check-stage-quality ...");
  const stageQualityCode = runChecker("check-stage-quality", [], undefined, { materialRoot, verbose });
  if (stageQualityCode !== 0) {
    failures.push({ name: "check-stage-quality", code: stageQualityCode });
  }

  // 3. check-decision-log-chain (FR-DLOG-003 — advisory only; never a gate)
  console.log("[run-checks] running check-decision-log-chain (advisory warnings; make-decision named evidence gaps return non-zero) ...");
  const decisionLogChainCode = runChecker("check-decision-log-chain", [], undefined, { materialRoot, verbose });
  if (decisionLogChainCode !== 0) {
    console.error(`[run-checks] check-decision-log-chain advisory failed (exit ${decisionLogChainCode}); not added to failures`);
  }

  const materialResult = materialRoot ? await runMaterialChecks(materialRoot, { stage, verbose }) : true;
  if (materialResult === false) failures.push({ name: "material-contract", code: 1 });
  if (!materialRoot) console.error("[run-checks] material check not run: no --material-root");

  if (failures.length === 0) {
    if (materialResult === "partial") console.log("[run-checks] 可运行检查均通过；material 仅覆盖本次可检查范围，阶段完成未判");
    else console.log(materialResult === null ? "[run-checks] material input absent; material check not run" : "[run-checks] ALL CHECKS PASSED");
    // P39: let the process drain naturally. process.exit() while a caller pipes
    // stdout/stderr can truncate the folded/verbose report before it is flushed.
    process.exitCode = 0;
  } else {
    for (const f of failures) {
      console.error(`[run-checks] FAILED: ${f.name} (exit ${f.code})`);
    }
    console.error(`[run-checks] ${failures.length} checker(s) failed — aggregated exit 1`);
    process.exitCode = 1;
  }
}

const isMain = process.argv[1]
  && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

// A planned evidence path is an explicit known gap: not a failure, but it must
// not hide behind errors=0. Missing paths already fail the validator below, and
// this same line keeps their count visible next to the named errors.
const UNVERIFIED_LABELS = Object.freeze({
  unreadable: "打不开",
  "content-mismatch": "内容不符",
  "no-run-binding": "没有本次锚",
  "not-single-path": "不是单一可打开路径",
});

function unverifiedReasonSummary(items) {
  const counts = new Map();
  for (const item of items ?? []) {
    const word = String(item?.reason ?? "").split(":")[0];
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()].map(([word, count]) => `${UNVERIFIED_LABELS[word] ?? word} ${count}`).join("、");
}

// P5/C6: a material-side gap is a named conclusion, never a gate. The gap line
// itself is printed at the site that found it (`缺件结论 …`), and this block
// closes the run with one count. Nothing here enters `errors`, changes the exit
// code or adds a gate; the task-level conclusion carrier stays the `limits`
// list of `--task-path`. A gap is `{ kind, phase }` only -- the per-site text
// already names the phase, the path and the reason.
function logMaterialGapConclusions(gaps) {
  if (!gaps || gaps.length === 0) return;
  const kinds = new Map();
  for (const gap of gaps) kinds.set(gap.kind, (kinds.get(gap.kind) ?? 0) + 1);
  const detail = [...kinds].map(([kind, count]) => `${kind} ${count}`).join("、");
  console.log(`[run-checks][material] 缺件结论合计=${gaps.length} 条（${detail}；`
    + `只记录：不改退出码、不新增门；任务级未取得项仍在 --task-path 的 limits）`);
}

// P5/T023: a material-side named gap when the current unit has no readable
// review original for one of the two required classes. It is a record only:
// the helper returns gaps, the call site prints one line per gap and pushes it
// into `gapConclusions`; it never touches `errors`, so both explicit-stage and
// non-stage runs keep their exit code. The unit is the stage's real unit, so an
// original from another unit or another Phase in the same reviews directory is
// not counted as this unit's.
const REVIEW_GAP_KIND = "review.missing-original";
const REVIEW_GAP_CLASSES = [
  { slot: "same_source", label: "同源", matches: (name) => !/\.verbatim\./i.test(name) && /same-source|同源/i.test(name) },
  { slot: "cross_source", label: "异源", matches: (name) => !/\.verbatim\./i.test(name) && /heterologous|cross-source|异源|document-provider/i.test(name) },
];
function currentBuildPhase(materialRoot, recordRoot) {
  let index = "";
  try { index = readFileSync(resolve(materialRoot, "phases", "index.md"), "utf8"); } catch { return null; }
  const listed = [...index.matchAll(/P(\d+)/g)].map((m) => Number(m[1]));
  if (!listed.length) return null;
  let withEvidence = [];
  try {
    withEvidence = readdirSync(resolve(recordRoot, "quality", "evidence", "build-code"))
      .map((name) => /^P(\d+)$/.exec(name))
      .filter(Boolean)
      .map((m) => Number(m[1]));
  } catch { withEvidence = []; }
  const both = listed.filter((id) => withEvidence.includes(id));
  return both.length ? Math.max(...both) : null;
}
function reviewUnitForStage(stage, { materialRoot, recordRoot } = {}) {
  if (stage === "build-code") {
    const phase = recordRoot ? currentBuildPhase(materialRoot, recordRoot) : null;
    return phase ? ["run-phase", `p${phase}`] : ["run-phase"];
  }
  if (stage === "build-plan") return ["phase-maker", "spec-plan", "spec-specify"];
  if (stage === "build-prd") return ["task-maker", "spec-prd"];
  if (stage === "make-decision") return ["decision-maker", "spec-maker"];
  return null;
}
function reviewOriginalGaps(reviewsDir, { stage, gapConclusions, root, materialRoot, recordRoot, verbose }) {
  const units = reviewUnitForStage(stage, { materialRoot, recordRoot });
  if (!units) return;
  let names = [];
  try {
    names = readdirSync(reviewsDir).filter((name) => {
      try {
        const stat = statSync(resolve(reviewsDir, name));
        return stat.isFile() && stat.size > 0;
      } catch { return false; }
    });
  } catch { names = []; }
  // Prefer the current Phase token when the material index and the evidence
  // directory agree on one; that keeps another Phase's original (and another
  // unit's) out. Fall back to the stage unit when no owned phase file exists,
  // so a task that names originals by unit only is still recognised.
  const phaseTokens = units.filter((unit) => /^p\d+$/.test(unit));
  const phaseOwned = phaseTokens.length ? names.filter((name) => phaseTokens.some((token) => name.includes(token))) : [];
  const unitOwned = names.filter((name) => units.some((unit) => name.includes(unit)));
  const owned = phaseOwned.length ? phaseOwned : unitOwned;
  for (const cls of REVIEW_GAP_CLASSES) {
    if (owned.some(cls.matches)) continue;
    if (verbose) console.log(`[run-checks][material] ${root} 缺件结论 ${REVIEW_GAP_KIND} class=${cls.slot} stage=${stage} unit=${units.join("|")} 期望目录=quality/reviews/（本任务根下 ${reviewsDir}，${cls.label}没有可读审查原件；只记录、不改退出码）`);
    gapConclusions.push({ kind: REVIEW_GAP_KIND, phase: stage, class: cls.slot });
  }
}

function logEvidencePathSummary(facts) {
  // The validator returns facts: null for structural input errors; those errors
  // are already printed, so there is no evidence breakdown to add.
  const evidence = facts?.evidence_paths;
  if (!evidence) return;
  // Archive material stays quiet: historical paths are not today's gate, and
  // re-printing them every run trains readers to ignore the line.
  const quiet = evidence.planned_count === 0 && evidence.missing_count === 0
    && (evidence.unverified_count === 0 || evidence.archive_diagnostic === true);
  if (quiet) return;
  let line = `[run-checks][material] 证据路径：${evidence.verified_count} 份已生成，`
    + `${evidence.planned_count} 份 planned（未生成），${evidence.missing_count} 份缺失`;
  if (evidence.unverified_count > 0) {
    line += `，${evidence.unverified_count} 份验证不了（${unverifiedReasonSummary(evidence.unverified)}）`;
  }
  console.log(line);
}

// Material-only callers have no task flag. A recorded task branch supplies the
// identity; the existing manifest/workspace owners must authenticate the match.
// Failure leaves the original missing-path result; never scan or guess roots.
async function materialTaskRecordRoot(materialRoot) {
  const root = resolve(materialRoot), specsAt = root.lastIndexOf(`${sep}specs${sep}`);
  if (specsAt < 1) return undefined;
  const worktreeRoot = root.slice(0, specsAt), env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  const branch = spawnSync("git", ["branch", "--show-current"], { cwd: worktreeRoot, env, encoding: "utf8" });
  if (branch.status !== 0) return undefined;
  const identity = /^task\/([^/]+)\/([^/]+)$/.exec(branch.stdout.trim());
  if (!identity || identity[2] !== basename(root)) return undefined;
  try {
    const { resolveCanonicalTaskPath } = await import("../../runtime/task/load-config.mjs");
    const { openTask } = await import("../../runtime/task/task-handle.mjs");
    const { openCurrentTaskWorkspace } = await import("../../runtime/task/workspace.mjs");
    const resolution = resolveCanonicalTaskPath({ project: identity[1], task: identity[2] });
    const task = openTask(resolution.taskPath, resolution.project, resolution.task);
    const workspace = await openCurrentTaskWorkspace(task);
    if (root !== resolve(workspace.worktreeRoot, "specs", task.identity.taskId)) return undefined;
    return task.taskPath;
  } catch { return undefined; }
}

async function materialConvergenceErrors(root, files, { taskPath = null } = {}) {
  const { convergencePointerRefs, coldReadGaps, fiveMaterialDeclarationGaps, fiveMaterialHeading } = (await import("./check-stage-steps.mjs")).directionMaterialApi();
  const decision = String(files?.['decision-log.md'] ?? '');
  // The direction checker and this material reader share one pointer parse:
  // any backticked current convergence-checklist path, not only a "清单：" line.
  const pointers = convergencePointerRefs(decision);
  if (!pointers.length) {
    // A bare pre-convergence log stays clean; one that already declares
    // packages must name its current checklist. Returning [] here would let a
    // missing pointer pass as a clean material.
    return /^####\s*WP-?\d+|^###\s*工作包\s*\d+|^\|\s*\d+\s*\|/m.test(decision)
      ? ['收敛清单指针未取得：已声明工作包'] : [];
  }
  if (pointers.length > 1) return [`收敛清单指针候选数：${pointers.length}`];
  const pointer = pointers[0];
  if (pointer.split('/').some(part => part === '..' || part === '.') || pointer.includes('\\')) return [`收敛清单越界：${pointer}`];
  const candidates = [resolve(root, pointer), resolve(root, 'quality/evidence/decision-log-refs', pointer)];
  const ledgerPath = candidates.find(candidate => existsSync(candidate));
  if (!ledgerPath) return [`收敛清单不可读：${pointer}`];
  let ledger = '';
  try { ledger = readFileSync(ledgerPath, 'utf8'); } catch { return [`收敛清单不可读：${pointer}`]; }
  const errors = [];
  // A declared package set with no readable/unique module rows cannot pass the
  // material side merely because a checklist file exists.
  const declaredIds = [...decision.matchAll(/^#{2,4}\s*(?:WP-?(\d+)|工作包\s*(\d+)|包\s*(\d+))/gm)]
    .map(match => String(Number(match[1] ?? match[2] ?? match[3])));
  const ledgerIds = [...ledger.matchAll(/^\|\s*(\d+)\s*\|/gm)].map(match => String(Number(match[1])));
  if (declaredIds.length && (!ledgerIds.length || new Set(ledgerIds).size !== ledgerIds.length)) {
    errors.push('权威模块集合未取得或重复');
  }
  // Every 已收敛 row goes through the main checker's own cold-read parser. This
  // entry keeps no weaker regex copy: the trigger is the row's real state, and the
  // criterion (six/ five answers, reader independence, card digest, re-read) is the
  // one the other convergence entry already applies.
  for (const line of ledger.split('\n')) {
    if (!/^\s*\|/.test(line)) continue;
    const cells = line.split('|').map(cell => cell.trim());
    const id = cells[1], state = cells[2];
    if (!/^\d+$/.test(id) || !/^已收敛/.test(state ?? '')) continue;
    for (const gap of coldReadGaps({ id, body: ledger, taskPath, taskName: `包 ${id}` }).errors) errors.push(gap);
  }
  // Every 已收敛 row needs its five-original declaration; block absence is a
  // named gap, not a legacy pass. File-byte identity still needs --task-path.
  const ids = new Set([...ledger.matchAll(new RegExp(`^###\\s*包\\s*(\\d+)\\s*${fiveMaterialHeading}\\s*$`, "gm"))].map(match => match[1]));
  for (const line of ledger.split('\n')) {
    if (!/^\s*\|/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
    const id = /^(\d+)/.exec(cells[0] ?? '')?.[1];
    if (id && cells.includes('已收敛')) ids.add(id);
  }
  for (const id of ids) {
    const result = fiveMaterialDeclarationGaps({ id, body: ledger, taskPath: null, taskName: `包 ${id}` });
    errors.push(...result.gaps);
  }
  return errors;
}


// Pre-dispatch readiness on the material side: the same five columns and the
// same parsed facts as the build-code entry, with real argv-only probes and a
// stale read-back against the stored dispatch original. This reader never
// writes the aggregate original; the entry owns that record.
// Inference is deliberately narrow and diagnostic-only. Only this exact shape
// is read back against build-code originals when --stage is omitted: a
// non-archive root at .../specs/<task> that has phases/P*.md and a non-empty
// decision-log.md. The four conditions are named in USAGE and in
// workflows/build-code/SKILL.md; an explicit --stage=build-code is the only
// way to make a readiness gap non-zero here.
function inferMaterialStage(root, hasPhase, hasDecisionLog) {
  const archived = /(?:^|[\\/])archive(?:[\\/]|$)/.test(root);
  const canonicalMaterial = /(?:^|[\\/])specs[\\/][^\\/]+[\\/]?$/.test(root);
  return !archived && canonicalMaterial && hasPhase && hasDecisionLog ? "build-code" : null;
}

// Readiness evidence column semantics: the five-column table names the planned
// original path under the task evidence root (`quality/...`); the real original
// is the entry-stored receipt/output referenced by the stored readiness record.
// This reader therefore rejects a malformed declaration (absolute path, `..`,
// backslash) and reports whether the declared path already resolves; a planned
// path is allowed only because the stored original was checked first.
export function readinessEvidenceStatus(evidence, { recordRoot = null, materialRoot = null, probe = null } = {}) {
  const declared = String(evidence ?? "").trim();
  if (!declared) return Object.freeze({ status: "missing", problem: "证据列为空" });
  const parts = declared.split("/");
  const invalid = !/^quality\/[^\\]+$/.test(declared) || parts.some((part) => !part || part === "." || part === "..")
    || /[\\:*?"<>|]/.test(declared);
  if (invalid) {
    return Object.freeze({ status: "invalid",
      problem: `证据列必须是任务证据根相对的 quality/... 路径，不得为绝对路径、反斜杠、通配符或含 ..（实际 ${JSON.stringify(declared)}）` });
  }
  // P7/T018: the probe's own output is the evidence, not the mere existence of a
  // receipt file. A zero or whitespace-only output is a named refusal, and a v2
  // original without an output digest cannot claim its output was read.
  if (probe && typeof probe === "object") {
    const outputRef = typeof probe.output_ref === "string" && probe.output_ref ? probe.output_ref : null;
    if (!outputRef) {
      return Object.freeze({ status: "empty-output",
        problem: `readiness.empty-output 探针没有输出原件（probe=${JSON.stringify(probe.probe ?? "")}）；空输出不算 pass` });
    }
    const legacyOriginal = probe.__legacy === true;
    if (!legacyOriginal && (typeof probe.output_sha256 !== "string" || !/^[a-f0-9]{64}$/.test(probe.output_sha256))) {
      return Object.freeze({ status: "missing-digest",
        problem: `readiness.missing-digest 探针原件缺 output_sha256（probe=${JSON.stringify(probe.probe ?? "")}，output=${outputRef}）；没有摘要的输出不算证据` });
    }
    let bytes;
    try { bytes = readFileSync(outputRef); }
    catch (error) {
      return Object.freeze({ status: "empty-output",
        problem: `readiness.empty-output 探针输出不可读（output=${outputRef}，${error.code ?? error.message}）；空输出不算 pass` });
    }
    const meaningful = bytes.toString("utf8").replace(/\s+/g, "").length;
    if (meaningful === 0) {
      return Object.freeze({ status: "empty-output",
        problem: `readiness.empty-output 探针输出只有空白（output=${outputRef}，${bytes.length} 字节）；空输出不算 pass` });
    }
    if (!legacyOriginal && probe.output_sha256 !== createHash("sha256").update(bytes).digest("hex")) {
      return Object.freeze({ status: "digest-mismatch",
        problem: `readiness.digest-mismatch 探针输出与 output_sha256 不一致（output=${outputRef}）；被换掉或清空过的输出不是证据` });
    }
  }
  for (const base of [recordRoot, materialRoot].filter(Boolean)) {
    const absolute = join(base, declared);
    if (!existsSync(absolute)) continue;
    try { readFileSync(absolute); return Object.freeze({ status: "resolved", resolved: absolute }); }
    catch (error) { return Object.freeze({ status: "invalid",
      problem: `证据列声明的原件不可读：${declared}（${error.code ?? error.message}）` }); }
  }
  return Object.freeze({ status: "planned", resolved: null });
}

function sectionBody(text, name) {
  const lines = String(text ?? "").split(/\r?\n/);
  // The real checklists use a numbered heading with a parenthetical, for
  // example `## 6. failures（五要素：…）`. Accept that shape (optional numeric
  // prefix and annotation) as well as the bare `## failures`; only the heading
  // is widened, the five-element rule below is unchanged.
  const heading = new RegExp(`^##\\s+(?:\\d+(?:\\.\\d+)*[.、]?\\s*)?${name}(?:\\s*[（(].*)?\\s*$`, "i");
  const start = lines.findIndex((line) => heading.test(line));
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s+/.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}

function meaningfulText(value) {
  const text = String(value ?? "").replace(/[*_`]/g, "").trim();
  return text.length >= 2 && !/^(?:无|没有|空|—|-|n\/?a|未取得|unknown|tbd|todo|待补|待定|暂无)$/i.test(text);
}

const FAILURE_ELEMENTS = ["轮次", "新事实", "严重度", "结果", "选择"];

function failureRows(body) {
  const lines = String(body ?? "").split(/\r?\n/);
  const header = lines.find((line) => /^\s*\|/.test(line) && FAILURE_ELEMENTS.every((name) => line.includes(name)));
  if (header) {
    const columns = header.split("|").slice(1, -1).map((cell) => cell.trim());
    const index = Object.fromEntries(FAILURE_ELEMENTS.map((name) => [name, columns.indexOf(name)]));
    const rows = [];
    for (const line of lines.slice(lines.indexOf(header) + 1)) {
      if (!/^\s*\|/.test(line)) break;
      if (/^\s*\|\s*[-: ]+\|/.test(line)) continue;
      const cells = line.split("|").slice(1, -1);
      if (cells.every((cell) => /^\s*$/.test(cell))) continue;
      rows.push(Object.fromEntries(FAILURE_ELEMENTS.map((name) => [name, (cells[index[name]] ?? "").trim()])));
    }
    return rows;
  }
  const rows = [];
  for (const line of lines) {
    const found = {};
    for (const name of FAILURE_ELEMENTS) {
      const match = line.match(new RegExp(`${name}\\s*[：:]\\s*([^；;|\\n]*)`));
      if (match) found[name] = match[1].trim();
    }
    if (Object.keys(found).length >= 2) rows.push(found);
  }
  return rows;
}

/** 五要素、两轮锚与三类伪新事实的最小可执行记录校验。 */
export function failureDispositionProblems(text, label = "failures") {
  const body = sectionBody(text, "failures");
  if (body === null) return [`${label}：执行清单缺 failures 段`];
  if (/未发生失败|没有实际失败|本\s*Phase\s*无失败|无失败轮次/.test(body)) return [];
  const rows = failureRows(body);
  if (rows.length === 0) {
    return [`${label}：failures 未取得五要素记录（轮次/新事实/严重度/结果/选择），也没有声明「本 Phase 无失败」`];
  }
  const problems = [];
  for (const [offset, row] of rows.entries()) {
    for (const name of FAILURE_ELEMENTS) {
      const filled = name === "轮次" ? /^\d+$/.test(String(row[name] ?? "").trim()) : meaningfulText(row[name]);
      if (!filled) problems.push(`${label}：第 ${offset + 1} 行缺${name}或写空`);
    }
  }
  if (rows.length >= 2 && !/两轮/.test(body)) problems.push(`${label}：缺两轮锚（每两轮修复加验收后必须回看本段）`);
  else if (rows.length < 2 && !/未到两轮|不足两轮|仅一轮/.test(body)) problems.push(`${label}：缺两轮锚（不足两轮要写明未到两轮及原因）`);
  for (const row of rows) {
    const fact = String(row["新事实"] ?? "");
    if (/^(?:仅|只|只是|单纯)?\s*(?:改|换|移动|调整|挪)?\s*(?:报错)?行号|^只(?:是)?换(?:了)?夹具|^(?:只|仅)?(?:改|调整)断言/.test(fact.replace(/[*_`。；;]/g, ""))) {
      problems.push(`${label}：新事实写成「${row["新事实"]}」，只改行号/只换夹具/改断言都不算新事实`);
    }
  }
  for (let index = 1; index < rows.length; index += 1) {
    const previous = rows[index - 1], current = rows[index];
    const none = (value) => /^(?:无|没有|none)$/i.test(String(value ?? "").replace(/[*_`。；;\s]/g, ""));
    if (none(previous["新事实"]) && none(current["新事实"]) && /继续修/.test(String(current["选择"] ?? ""))) {
      problems.push(`${label}：连续两轮同因且新事实都写「无」仍选「继续修」，应停原样修复并转查根因`);
    }
  }
  return problems;
}

// AC-P8-001：数据来源、每任务上限依据、单命令复跑、版本校验与清理五件，
// 只能从任务证据根里真实可读的原件判；没有可读原件就不算通过。
function jsonObjects(text) {
  const objects = [];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] !== "{") continue;
    let depth = 0, inString = false, escaped = false;
    for (let cursor = index; cursor < text.length; cursor += 1) {
      const char = text[cursor];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === "{") depth += 1;
      else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          try { objects.push(JSON.parse(text.slice(index, cursor + 1))); } catch { /* not an object */ }
          index = cursor;
          break;
        }
      }
    }
  }
  return objects;
}

export function acceptanceP8Problems(phaseBody, { recordRoot = null, materialRoot = null } = {}) {
  const declared = [...String(phaseBody ?? "").matchAll(/quality\/[A-Za-z0-9._/-]+/g)].map((match) => match[0]);
  const readable = [];
  for (const path of [...new Set(declared)]) {
    for (const base of [recordRoot, materialRoot].filter(Boolean)) {
      const absolute = join(base, path);
      if (!existsSync(absolute)) continue;
      try { readable.push({ path, text: readFileSync(absolute, "utf8") }); } catch { /* unreadable stays missing */ }
      break;
    }
  }
  if (readable.length === 0) {
    return ["AC-P8-001：Phase 声明的证据路径下没有可读原件，无法核数据来源/上限依据/单命令/版本校验/清理"];
  }
  const objects = readable.flatMap((entry) => jsonObjects(entry.text));
  const prepare = objects.find((entry) => entry?.action === "prepare" && entry.data_source);
  const clean = objects.find((entry) => entry?.action === "clean" && entry.complete === true);
  const problems = [];
  if (!prepare) problems.push("AC-P8-001：可读原件中缺 prepare 回执（数据来源与上限依据无处核）");
  else {
    const source = prepare.data_source ?? {};
    if (source.kind !== "synthetic-seed" || !meaningfulText(source.seed) || !meaningfulText(source.sample_version)) {
      problems.push("AC-P8-001：数据来源不是可回读的 synthetic-seed（含 seed 与 sample_version）");
    }
    const limit = prepare.per_task_limit_basis ?? {};
    if (!(Number(limit.bytes) > 0) || !(Number(limit.records) > 0 || Number(limit.files) > 0) || !meaningfulText(limit.basis)) {
      problems.push("AC-P8-001：每任务上限依据缺正数 bytes/记录数或依据说明");
    }
    const version = prepare.version_check ?? {};
    if (!meaningfulText(version.requested) || !meaningfulText(version.required) || !meaningfulText(version.status)) {
      problems.push("AC-P8-001：版本校验缺 requested/required/status");
    }
    const command = String(prepare.reproduce_command ?? "");
    if (!/^node\s+\S*prepare-test-data\.mjs\s+.*--data-root\s+\S+.*--sample-version\s+\S+/.test(command) || /[;&|]/.test(command)) {
      problems.push("AC-P8-001：缺单条可复跑命令（一条 node … --data-root … --sample-version …，不得串联多命令）");
    }
    const cleanup = prepare.cleanup ?? {};
    if (!meaningfulText(cleanup.owner) || !meaningfulText(cleanup.completion_signal)) {
      problems.push("AC-P8-001：清理缺负责人 owner 或完成信号 completion_signal");
    }
  }
  if (!clean) problems.push("AC-P8-001：可读原件中缺清理回执（complete:true 的 clean 原件）");
  return problems;
}

/** 从执行清单读 P6 失败处置记录；清单不在时记一条缺件结论，不是新增门。 */
function runFailureRecordChecks(root, facts, recordRoot, { gaps = [], verbose } = {}) {
  const errors = [];
  for (const phase of facts?.phase_rows ?? []) {
    const acs = phase.acs ?? [];
    if (!acs.includes("AC-P5-001") && !acs.includes("AC-P5-002")) continue;
    if (!recordRoot) {
      errors.push(`${root} ${phase.path} 失败处置记录需要认证任务根才能读（owner=实施负责人）`);
      continue;
    }
    const checklist = join(recordRoot, "quality", "evidence", "build-code", `execution-checklist-${String(phase.id).toLowerCase()}.md`);
    if (!existsSync(checklist)) {
      // P5/C6: a missing checklist is a named conclusion, not a gate. The
      // enforcing branch cannot state it (the material reader has no certified
      // task-root scale), so this line names the phase and the path and the
      // conclusion count closes the run; it never enters `errors` or the exit
      // code, and the task-side `limits` stays the task-level carrier.
      gaps.push({ kind: "execution-checklist.missing", phase: phase.id });
      if (verbose) console.log(`[run-checks][material] 缺件结论 execution-checklist.missing phase=${phase.id} `
        + `${root} ${phase.path} 执行清单缺 ${phase.id}：${checklist}（只记录，不进 errors、不改退出码）`);
      continue;
    }
    let text;
    try { text = readFileSync(checklist, "utf8"); }
    catch (error) {
      errors.push(`${root} ${phase.path} 执行清单不可读：${checklist}（${error.code ?? error.message}）`);
      continue;
    }
    for (const problem of failureDispositionProblems(text, `${phase.id} ${checklist}`)) errors.push(`${root} ${problem}`);
  }
  return errors;
}

// The readiness probes run at the workspace root, which owns the relative path
// tokens in their argv. A material root under .../specs/<task> names it; other
// roots keep the diagnostic path and never invent a working directory.
function readinessProbeWorktree(materialRoot) {
  const absolute = resolve(materialRoot), marker = `${sep}specs${sep}`, at = absolute.lastIndexOf(marker);
  return at > 0 ? absolute.slice(0, at) : null;
}

// The stored `targets` are authoritative; an older original falls back to its
// argv so a pre-existing table is named, never silently treated as targeted.
function readinessTargetsFromArgv(argv) {
  if (!Array.isArray(argv)) return [];
  try { return [...readinessDeclaredTargets(argv)]; } catch { return []; }
}

async function runReadinessChecks(root, facts, recordRoot, stage, { explicit = false, gaps = [], verbose } = {}) {
  const phases = facts?.readiness?.phases ?? [];
  if (phases.length === 0) return [];
  const errors = [];
  // Only explicit build-code enforces readiness. Earlier stages may declare
  // probes before the build-code entry has recorded their originals.
  const enforce = explicit && stage === "build-code";
  // P5/C6: the non-enforcing branch states a conclusion (`缺件结论` plus the
  // kind and the phase) instead of only a warning. It is still a record: the
  // exit code, `errors` and the dispatch gate never read this list.
  const gap = (kind, message, phase = "unknown") => {
    // F-G3-1: the enforced path must keep the named reason code; a machine
    // consumer reads `readiness.no-target` / `readiness.drift`, not prose.
    if (enforce) { errors.push(message.includes(kind) ? message : `${kind}: ${message}`); return; }
    gaps.push({ kind, phase });
    if (verbose) console.log(`[run-checks][material] 缺件结论 ${kind} phase=${phase} ${message} `
      + `(diagnostic only: ${explicit ? `stage=${stage}` : "--stage was omitted"}; rerun with --stage=build-code to enforce)`);
  };
  const declared = phases.filter((phase) => phase.declared);
  for (const phase of phases.filter((entry) => !entry.declared)) {
    if (enforce) {
      // The material-side build-code check is a dispatch gate too: deleting the
      // five columns must not turn into a green result here.
      errors.push(`${root} ${phase.path} missing readiness table `
        + `(stage=build-code requires the five columns 命令/期望/证据/机器或人判/负责人; owner=计划负责人)`);
      continue;
    }
    gaps.push({ kind: "readiness.missing-table", phase: phase.phase_id });
    if (verbose) console.log(`[run-checks][material] 缺件结论 readiness.missing-table phase=${phase.phase_id} readiness phase=${phase.phase_id} declared=false status=unverified`
      + ` (${stage === "build-code" ? "stage inferred from the material shape" : `stage=${stage ?? "unspecified"}`} `
      + `allows no readiness table; the build-code entry requires one; diagnostic only)`);
  }
  if (declared.length === 0) return errors;
  const recordDir = recordRoot ? join(recordRoot, "quality", "tests") : null;
  for (const phase of declared) {
    const human = phase.rows.filter((row) => row.kind === "human");
    if (!recordRoot || !recordDir) {
      gap("readiness.no-task-root",
        `${root} readiness phase=${phase.phase_id} has no authenticated task root to read its original`, phase.phase_id);
      continue;
    }
    let names;
    try { names = readdirSync(recordDir); } catch { names = []; }
    const pattern = new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-readiness-${String(phase.phase_id).toLowerCase()}(-stale)?\\.json$`);
    const matches = names.filter((name) => pattern.test(name)).sort();
    if (matches.length === 0) {
      gap("readiness.missing-original",
        `${root} readiness result missing: phase=${phase.phase_id} has no stored original; `
        + `run the build-code entry (run --action=execute first step) to record it (owner=${phase.rows[0]?.owner ?? "计划负责人"})`,
        phase.phase_id);
      continue;
    }
    const ref = join(recordDir, matches.at(-1));
    let stored;
    try { stored = JSON.parse(readFileSync(ref, "utf8")); }
    catch (error) {
      gap("readiness.original-unreadable",
        `${root} readiness original is not readable: ${ref} (${error.code ?? error.message})`, phase.phase_id);
      continue;
    }
    // 2026-11-26 方案 C: compare this Phase's judged objects (its readiness rows
    // and the real state of its probe targets), never the whole material set.
    const probeCwd = readinessProbeWorktree(root)
      ?? (typeof stored.cwd === "string" && existsSync(stored.cwd) ? stored.cwd : null);
    const currentReadiness = probeCwd
      ? readinessFingerprint({ phasePath: phase.path, rows: phase.rows, cwd: probeCwd }) : null;
    if (stored.status === "stale") {
      gap("readiness.stale",
        `${root} readiness stale: stored result ${ref} is itself a stale refusal `
        + `(${stored.stale_reason ?? "reason unavailable"}); rerun the build-code entry to recover`, phase.phase_id);
      continue;
    }
    const legacy = stored.schema_version !== "readiness.v2" || typeof stored.readiness_sha256 !== "string";
    // F-G3-2: the original records the worktree it was captured in. When this
    // material root is not that worktree's `specs/<task>` any more (an archived
    // or historical copy), the original is read-only history: record
    // `readiness.unavailable` and never re-judge it against current objects.
    const recordedMaterialRoot = typeof stored.cwd === "string" && stored.cwd
      ? resolve(stored.cwd, "specs", basename(resolve(root))) : null;
    if (recordedMaterialRoot) {
      let historical = false;
      try { historical = realpathSync(recordedMaterialRoot) !== realpathSync(resolve(root)); }
      catch { historical = true; }
      if (historical) {
        gap("readiness.unavailable",
          `${root} readiness original ${ref} was recorded in ${stored.cwd}, not in this material root; `
          + `archived/historical materials are read-only and are not re-judged (owner=${phase.rows[0]?.owner ?? "计划负责人"})`,
          phase.phase_id);
        continue;
      }
    }
    if (legacy) {
      // A v1 original has no per-phase key. Its own probes and outputs still
      // name the judged objects, so the reader names what actually changed.
      const changes = currentReadiness === null
        ? ["probe working directory is unavailable"]
        : legacyReadinessChanges({ record: stored, rows: phase.rows, cwd: probeCwd });
      if (changes.length) {
        gap("readiness.stale",
          `${root} readiness stale (legacy ${stored.schema_version ?? "unknown"}): judged objects changed: `
          + `${changes.join("; ")}; current ${currentReadiness ?? "unknown"} (original ${ref})`, phase.phase_id);
        continue;
      }
      console.log(`[run-checks][material] readiness phase=${phase.phase_id} legacy ${stored.schema_version ?? "unknown"}: `
        + `fingerprint scheme changed; recorded rows and probe targets unchanged; rerun the entry to record readiness.v2 (original ${ref})`);
    } else if (currentReadiness === null) {
      gap("readiness.stale",
        `${root} readiness stale: cannot resolve the probe working directory for ${ref}`, phase.phase_id);
      continue;
    } else if (stored.readiness_sha256 !== currentReadiness) {
      gap("readiness.stale",
        `${root} readiness stale: stored result ${ref} is bound to readiness_sha256 `
        + `${stored.readiness_sha256}, current ${currentReadiness}`, phase.phase_id);
      continue;
    }
    if (stored.status !== "pass") {
      gap("readiness.status",
        `${root} readiness status is ${JSON.stringify(stored.status)} for ${ref}, not pass`, phase.phase_id);
      continue;
    }
    let failed = false;
    let machineIndex = 0;
    const tableTargets = [];
    for (const row of phase.rows) {
      const humanRow = row.kind === "human";
      // The original stores machine probes only, in table order; align by that
      // counter rather than by the raw table row index.
      const probe = humanRow ? null : (Array.isArray(stored.probes) ? stored.probes[machineIndex] : null);
      if (!humanRow) machineIndex += 1;
      const evidence = readinessEvidenceStatus(row.evidence, {
        recordRoot, materialRoot: root,
        probe: probe ? { ...probe, __legacy: legacy } : null,
      });
      if (["invalid", "missing", "empty-output", "missing-digest", "digest-mismatch"].includes(evidence.status)) {
        gap("readiness.evidence",
          `${root} readiness phase=${phase.phase_id} row=${JSON.stringify(row.command)} ${evidence.problem} (owner=${row.owner})`,
          phase.phase_id);
        failed = true;
      }
      if (humanRow) continue;
      if (Array.isArray(probe?.targets)) tableTargets.push(...probe.targets.filter((target) => typeof target === "string" && target));
      else tableTargets.push(...readinessTargetsFromArgv(probe?.argv));
      const receiptReadable = probe?.receipt_ref ? existsSync(probe.receipt_ref) : false;
      const outputReadable = probe?.output_ref ? existsSync(probe.output_ref) : false;
      let receipt = null;
      if (receiptReadable) { try { receipt = JSON.parse(readFileSync(probe.receipt_ref, "utf8")); } catch { receipt = null; } }
      const drift = !probe || probe.probe !== row.command || probe.expected !== row.expected
        || probe.status !== "pass" || !receiptReadable || !outputReadable || !receipt
        || receipt.exit_code !== probe.exit_code
        || JSON.stringify(receipt.argv) !== JSON.stringify(probe.argv);
      const status = drift ? "drift" : "pass";
      console.log(`[run-checks][material] readiness phase=${phase.phase_id} probe=${JSON.stringify(row.command)} `
        + `expected=${row.expected} exit=${probe?.exit_code ?? "unknown"} status=${status} owner=${row.owner} `
        + `evidence=${row.evidence} evidence_status=${evidence.status} receipt=${probe?.receipt_ref ?? "missing"}`);
      if (drift) {
        gap("readiness.drift",
          `${root} readiness original drift: phase=${phase.phase_id} machine_row=${machineIndex} `
          + `does not match command/expected/exit/argv/receipt in ${ref} (owner=${row.owner}); rerun the build-code entry`,
          phase.phase_id);
        failed = true;
      }
    }
    const machineRows = phase.rows.filter((row) => row.kind !== "human").length;
    if (machineRows === 0) {
      gap("readiness.no-machine-row",
        `${root} readiness phase=${phase.phase_id} has no machine row; an all-human table is not readiness`, phase.phase_id);
      failed = true;
    } else if (tableTargets.length === 0) {
      // One declared object for the whole table: a probe that reads nothing
      // (`date +%s`) cannot attest that the declared targets are ready.
      gap("readiness.no-target",
        `${root} readiness phase=${phase.phase_id} machine probes read no declared target (path or repository fact); `
        + `an all-target-free table is not readiness (owner=${phase.rows[0]?.owner ?? "计划负责人"})`, phase.phase_id);
      failed = true;
    }
    if (!failed) {
      // Same single source as the readiness original: human rows counted by
      // their own status, not by array length.
      const humanUnverified = Array.isArray(stored.human_rows)
        ? stored.human_rows.filter((row) => row?.status === "unverified").length : 0;
      console.log(`[run-checks][material] readiness phase=${phase.phase_id} status=pass `
        + `machine=${phase.rows.filter((row) => row.kind === "machine").length} human=${human.length} `
        + `human_unverified=${humanUnverified} (人判未验证＝${humanUnverified}) `
        + `readiness_sha256=${currentReadiness ?? "unknown"} original=${ref}`);
    }
  }
  return errors;
}

// 判级行有三个真实写法：历史日志的 `推荐级别`、模板 v2 的
// `级别选择与用户答复`、当前 make-decision 入口原答的 `用户选择：<档位>`。
// `decideLevel` 与 `runMaterialChecks` 共用这一处读法，不再各写一份正则；
// 读不到或两种写法冲突时报具名缺口并不按默认级别继续。
const LEVEL_WORD = "(轻档|小改动|单点小改动|普通|复杂|规划|small|normal|complex|planning)";
// 旧日志的 `推荐级别` 行允许带理由尾巴（`复杂。理由：…`、`复杂（高亮）。…`）；
// 级别词后必须是行尾、空白、标点或括号，所以 `轻档误写` 仍读不到。
const LEGACY_LEVEL_LINE = new RegExp(`^\\s*-?\\s*(?:\\*\\*)?推荐级别(?:\\*\\*)?[:：]\\s*${LEVEL_WORD}(?:任务)?(?=$|[\\s。．；;（(、，,.*])`);
const ANSWER_LEVEL_LINE = new RegExp(`^\\s*-?\\s*(?:\\*\\*)?(?:级别选择与用户答复|用户选择|真实用户选择|用户已确认级别|确认级别)(?:\\*\\*)?[:：]\\s*(.+)$`);
const ANSWER_NEW_FORM = new RegExp(`^\\s*-?\\s*(?:\\*\\*)?级别选择与用户答复(?:\\*\\*)?[:：]\\s*(.+)$`);
// 级别区域允许 `##`（旧模板）与 `###`（v2 模板在「1. 入口」内的子节）两种标题深度。
const LEVEL_SECTION = /^#{2,3} 级别与路线\s*$/m;
const LEVEL_DECLARATION_LINE = /^\s*-?\s*(?:\*\*)?(?:推荐级别|级别选择与用户答复|用户选择|真实用户选择|用户已确认级别|确认级别)(?:\*\*)?[:：]/m;
// 只有日志自己声明过级别区域时，“读不到”才是失败；没有级别区域的旧材料保持诊断行为。
const declaresLevelArea = (text) => LEVEL_SECTION.test(String(text ?? "")) || LEVEL_DECLARATION_LINE.test(String(text ?? ""));
// 归一沿用现语义，规划/planning 单列（卡 T004 步骤②）；唯一包外消费者
// convergenceChecklistGaps 只对 "small" 分支（check-stage-steps.mjs:1549），
// 因此 planning 与 full 同走非轻档检查，不新增档位语义或第二套判据。
const normalizeLevelValue = (word) => /^(?:轻档|小改动|单点小改动|small)$/.test(word) ? "small"
  : /^(?:规划|planning)$/.test(word) ? "planning" : "full";
function levelWordFromAnswer(payload) {
  // 明确用户选择优先：`用户选复杂；其余问题未答` 仍要读出复杂。
  const userChoice = new RegExp(`用户(?:实际)?(?:选择|选|答复|已确认级别|确认级别)[^；;，,。\\n]*?${LEVEL_WORD}`).exec(payload);
  if (userChoice) return userChoice[1];
  // 没有用户选择时，“未答/未选”与“只有推荐”都不算用户选择，不能据此走轻档早退。
  if (/未答|未选|尚未选择|待用户|用户取消|用户拒绝/.test(payload)) return null;
  if (/推荐/.test(payload)) return null;
  return new RegExp(LEVEL_WORD).exec(payload)?.[1] ?? null;
}
function scanLevelLines(lines, offset, { newFormOnly = false } = {}) {
  const hits = [];
  for (const [index, line] of lines.entries()) {
    const legacy = LEGACY_LEVEL_LINE.exec(line);
    if (legacy) { hits.push({ form: "推荐级别", level: normalizeLevelValue(legacy[1]), raw: line, line: index + 1 + offset }); continue; }
    const declaration = newFormOnly ? ANSWER_NEW_FORM.exec(line) : null;
    const answer = declaration ?? (newFormOnly ? null : ANSWER_LEVEL_LINE.exec(line));
    if (!answer) continue;
    const word = levelWordFromAnswer(answer[1]);
    if (word) hits.push({ form: "级别选择与用户答复", level: normalizeLevelValue(word), raw: line, line: index + 1 + offset });
  }
  return hits;
}
function readLevelLine(text) {
  const raw = String(text ?? "");
  const lines = raw.split(/\r?\n/);
  const section = raw.match(/^#{2,3} 级别与路线\s*\n([\s\S]*?)(?=^#{1,3} |$(?![\s\S]))/m);
  // 先按「级别与路线」节读；节内读不到才回退全文，且回退只认声明行
  // （`推荐级别`、`级别选择与用户答复`），不把散文里的“用户选择：…”当声明。
  let scope = "none";
  let hits = [];
  if (section) {
    const headingLine = raw.slice(0, section.index).split("\n").length;
    hits = scanLevelLines(section[1].split(/\r?\n/), headingLine);
    if (hits.length) scope = "section";
  }
  if (!hits.length) {
    hits = scanLevelLines(lines, 0, { newFormOnly: true });
    if (hits.length) scope = "document";
  }
  if (!hits.length) return { level: null, raw: null, scope: "none", lineRange: [1, lines.length] };
  const levels = [...new Set(hits.map(hit => hit.level))];
  if (levels.length > 1) return { level: null, raw: null, conflict: levels, lines: hits.map(hit => hit.line), scope, lineRange: [1, lines.length] };
  const preferred = hits.find(hit => hit.form !== "推荐级别") ?? hits[0];
  return { level: levels[0], raw: preferred.raw, form: preferred.form, line: preferred.line, scope, lineRange: [1, lines.length] };
}

// 四样锚解析要看的东西：材料只写锚字符串，真身住仓库的 specs/modules 与 AGENTS.md。
// 读不到模块目录时返回 null（判定记 anchor_resolution=unavailable），不凭空判红。
function readNewFeatureAnchorTable() {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const moduleDir = resolve(repoRoot, "specs", "modules");
  const moduleDocs = {};
  try {
    for (const name of readdirSync(moduleDir)) {
      if (!name.endsWith(".md")) continue;
      try { moduleDocs[`specs/modules/${name}`] = readFileSync(resolve(moduleDir, name), "utf8"); } catch { /* unreadable doc: its anchor stays unresolved */ }
    }
  } catch { return null; }
  let agentsText = null;
  try { agentsText = readFileSync(resolve(repoRoot, "AGENTS.md"), "utf8"); } catch { agentsText = null; }
  return { module_docs: moduleDocs, agents_text: agentsText };
}

async function runMaterialChecks(root, { stage, verbose } = {}) {
  try {
    const rootStat = statSync(root);
    const noInput = (why) => {
      if (stage === "make-decision") {
        console.log(`[run-checks][material] ${root} ${why}；make-decision 至少需要 decision-log.md`);
        console.log("[run-checks][material] errors=1");
        return false;
      }
      console.log(`[run-checks][material] ${root} 没有输入，未检查`);
      return null;
    };
    if (rootStat.isFile() && rootStat.size === 0) return noInput("材料为空文件");
    if (!rootStat.isDirectory()) throw new Error("expected a directory or empty file");
    const { inspectMaterialWorkspace, phaseFilesFromIndex } = await import("../../runtime/task/material-workspace.mjs");
    const { validatePostPhaseContract } = await import("../../runtime/stage/stage-content-contracts.mjs");
    const inspection = inspectMaterialWorkspace(root);
    if (!Object.keys(inspection.files).length && !inspection.errors.length) return noInput("材料目录为空");
    const decisionText = inspection.files["decision-log.md"] ?? "";
    const levelReading = readLevelLine(decisionText);
    const levelDeclared = declaresLevelArea(decisionText);
    // 声明过级别区域的日志读不到级别 = 具名失败，不再只报不拦；没有级别区域的旧材料保持诊断行为。
    const levelErrors = [];
    const basis = levelReading.conflict ? "不一致（两种级别写法冲突，本次判失败）" : levelReading.raw;
    const light = levelReading.level === "small";
    if (levelReading.conflict) {
      levelErrors.push(`级别写法不一致（${levelReading.conflict.join(" / ")}；行 ${levelReading.lines.join("、")}；levelUnjudged）；不静默选一个`);
    } else if (!levelReading.level && levelDeclared) {
      levelErrors.push(`level.unreadable lines=${levelReading.lineRange[0]}-${levelReading.lineRange[1]}；未读到级别事实（认「推荐级别」「级别选择与用户答复」「用户选择」三种行）；不按默认级别继续`);
    }
    for (const error of levelErrors) console.error(`[run-checks][material] ${root} ${error}`);
    console.log(`[run-checks][material] level basis: ${basis ?? (levelDeclared ? "未读到级别事实（具名缺口 level.unreadable，本次判失败）" : "未读到级别事实，按完整材料检查")}`);
    const phaseDirectory = resolve(root, "phases");
    const hasPhase = existsSync(phaseDirectory) && readdirSync(phaseDirectory).some(name => /^P\d+.*\.md$/.test(name));
    if (light && !inspection.errors.length && !existsSync(resolve(root, "spec.md")) && !existsSync(resolve(root, "phases/index.md")) && !hasPhase) {
      console.log(`[run-checks][material] ${root} 这个级别不适用这类材料${stage ? '；本行不判阶段完成' : ''}`); return stage === 'make-decision' ? 'partial' : true;
    }
    // make-decision produces decision-log.md; spec.md and phases belong to the
    // next stage. A missing post-phase contract here is the stage's normal
    // input state, not a defect. Once spec/phases exist they are still checked.
    const postPhaseMaterials = Boolean(inspection.files["spec.md"] || inspection.files["phases/index.md"] || hasPhase);
    if (stage === "make-decision" && !postPhaseMaterials) {
      const errors = [...inspection.errors, ...levelErrors];
      if (!String(inspection.files["decision-log.md"] ?? "").trim()) errors.push("decision-log.md 未取得：make-decision 阶段至少要有一份可读决策日志");
      // P39: this branch used to print the same rows twice (once here and once
      // after the convergence rows were appended). Print each distinct row once,
      // but keep the first batch printed before the convergence read so a reader
      // failure there cannot take the earlier error rows with it. The exit code
      // and the error set are unchanged; stderr stays a separate stream.
      const printedErrors = new Set();
      const printUnprintedErrors = () => {
        for (const error of errors) {
          if (printedErrors.has(error)) continue;
          printedErrors.add(error);
          console.log(`[run-checks][material] ${root} ${error}`);
        }
      };
      printUnprintedErrors();
      const convergenceErrors = await materialConvergenceErrors(root, inspection.files, { taskPath: await materialTaskRecordRoot(root) });
      errors.push(...convergenceErrors);
      if (errors.length) {
        printUnprintedErrors();
        console.log(`[run-checks][material] errors=${printedErrors.size}`);
        return false;
      }
      console.log(`[run-checks][material] ${root} stage=make-decision：本次只核 decision-log 可读与材料结构错误=0；未要求 spec.md/phases，不判阶段完成，也不证明步骤齐备`);
      return 'partial';
    }
    const phases = {};
    if (inspection.files["phases/index.md"]) {
      try { for (const path of phaseFilesFromIndex(inspection.files["phases/index.md"])) phases[path] = inspection.files[path]; }
      catch { /* The reader and validator retain the named index error below. */ }
    }
    // 新功能材料准备与四样判定：两个入口（材料检查 / build-code 开工核对）共用同一份
    // 输入。第二次 parse 只多带 task_record_root，新判定入参逐字相同——否则判定会被
    // 静默丢掉，两次解析的错误集合也就不一致了。
    const newFeatureContext = {
      decision_log: inspection.files["decision-log.md"] ?? null,
      ...(readNewFeatureAnchorTable() ?? {}),
    };
    const input = { spec: inspection.files["spec.md"], index: inspection.files["phases/index.md"], phases, material_path: root,
      require_new_feature: true, new_feature_context: newFeatureContext };
    let result = validatePostPhaseContract(input);
    if (result.facts?.evidence_paths?.missing?.some(item => item.path.startsWith("quality/"))) {
      const taskRoot = await materialTaskRecordRoot(root);
      if (taskRoot) result = validatePostPhaseContract({ ...input, task_record_root: taskRoot });
    }
    const newFeatureReading = result.facts?.new_feature ?? null;
    if (newFeatureReading) {
      if (newFeatureReading.applies !== true) {
        console.log(`[run-checks][material] new-feature: not applicable (${newFeatureReading.reason})`);
      } else if (newFeatureReading.pure_query?.declared === true && (newFeatureReading.conflicts ?? []).length === 0
        && (newFeatureReading.gaps ?? []).length === 0) {
        console.log(`[run-checks][material] new-feature: 不适用（纯查询）：${newFeatureReading.pure_query.evidence_line ?? "（缺依据行）"}`);
      } else {
        console.log(`[run-checks][material] new-feature: applies=true gaps=${newFeatureReading.gaps.length} basis=${JSON.stringify(newFeatureReading.basis)}`);
        if (newFeatureReading.anchor_resolution !== "available") {
          console.log(`[run-checks][material] new-feature: 锚解析=${newFeatureReading.anchor_resolution}（仓库 specs/modules 不可读时只判锚形，不冒充已解析；owner=计划负责人）`);
        }
      }
    }
    for (const item of result.facts?.evidence_paths?.verified ?? []) {
      if (item.resolution_source === "task_root") console.log(`[run-checks][material] resolution_source=task_root phase=${item.phase_id} path=${item.path} resolved=${item.resolved}`);
    }
    const effectiveStage = stage ?? inferMaterialStage(root, hasPhase, typeof inspection.files["decision-log.md"] === "string" && inspection.files["decision-log.md"].trim() !== "");
    const recordRoot = result.ok ? await materialTaskRecordRoot(root) : null;
    // The named-gap record for this run. It is a conclusion carrier only: the
    // `errors` array below, the exit code and the dispatch gate never read it.
    const gapConclusions = [];
    const reviewRecordRoot = recordRoot ?? await materialTaskRecordRoot(root);
    if (reviewRecordRoot) {
      reviewOriginalGaps(resolve(reviewRecordRoot, "quality", "reviews"), {
        stage: effectiveStage, gapConclusions, root, materialRoot: root, recordRoot: reviewRecordRoot, verbose,
      });
    }
    const readinessErrors = result.ok
      ? await runReadinessChecks(root, result.facts, recordRoot, effectiveStage, { explicit: stage !== undefined, gaps: gapConclusions, verbose })
      : [];
    // AC-P8-001 与 P6 失败处置记录只在显式 build-code 面上强制；省略 --stage 时
    // 与就绪检查同样只打印诊断，不改变旧材料的历史退出码。
    const enforcement = stage === "build-code";
    const acceptanceErrors = [], failureRecordErrors = [];
    const note = (bucket, message) => {
      if (enforcement) bucket.push(message);
      else console.log(`[run-checks][material] ${message} (diagnostic only: --stage was omitted; rerun with --stage=build-code to enforce)`);
    };
    if (result.ok && effectiveStage === "build-code") {
      // AC-P8-001 只在首个承接 Phase（P4 测试数据段）判一次；P10 等终末段也会
      // 在覆盖表里点名全部 AC，重复判会把同一缺口报成多份。
      const p8 = (result.facts.phase_rows ?? []).find((phase) => (phase.acs ?? []).includes("AC-P8-001"));
      if (p8) {
        const body = phases[p8.path] ?? inspection.files[p8.path] ?? "";
        for (const problem of acceptanceP8Problems(body, { recordRoot, materialRoot: root })) note(acceptanceErrors, `${root} ${p8.path} ${problem}`);
      }
      for (const error of runFailureRecordChecks(root, result.facts, recordRoot, { gaps: gapConclusions, verbose })) note(failureRecordErrors, error);
    }
    const errors = [...inspection.errors, ...result.errors, ...triageSkipReasons(phases), ...levelErrors, ...readinessErrors, ...acceptanceErrors, ...failureRecordErrors];
    // A side: the card status is printed on every run (with or without --stage,
    // archived or not) with the fingerprint and the full id lists. A named error
    // per forced item is only added for non-archive material at build-code, so
    // historical material never gains a new failing gate.
    const acStatus = result.facts?.ac_status ?? null;
    if (acStatus) {
      console.log(`[run-checks][material] ac_status=${JSON.stringify({
        total_declared: acStatus.total_declared, resolved: acStatus.resolved, counts: acStatus.counts,
        conflicts: acStatus.conflicts, clean_pass: acStatus.clean_pass,
        pass_without_ref: acStatus.pass_without_ref,
        unparsed: (acStatus.unparsed ?? []).map((item) => ({ id: item.id, path: item.path ?? null, line: item.line ?? null, reason: item.reason })),
        fingerprint: acStatus.fingerprint,
      })}`);
      const archivedMaterial = result.facts?.evidence_paths?.archive_diagnostic === true
        || /(?:^|[/\\])archive(?:[/\\]|$)/.test(root ?? "");
      if (!archivedMaterial) {
        for (const conflict of acStatus.conflicts ?? []) {
          const [first, second] = conflict.sources ?? [];
          note(errors, `ac_status ${conflict.id} 两处状态冲突（${first?.path}:${first?.line} ${first?.raw_status} / ${second?.path}:${second?.line} ${second?.raw_status}）`);
        }
        // A criterion with no status slot on any card (`no-slot-on-any-card`) is a
        // normal shape for readiness/plan materials and is never a material
        // error; only a slot that exists but states an unknown word is enforced.
        for (const item of acStatus.unparsed ?? []) {
          if (item.reason !== "unparsed-grade") continue;
          note(errors, `ac_status ${item.id ?? "unknown"} 状态词无法解析（${item.path ?? "unknown"}:${item.line ?? "?"} ${item.reason}）`);
        }
        // A card that states fail / missing / deferred is a named result: it must
        // appear as an error row, not only inside the JSON summary.
        for (const entry of acStatus.entries ?? []) {
          if (!["fail", "missing", "deferred"].includes(entry.status)) continue;
          const first = (entry.sources ?? [])[0];
          note(errors, `ac_status ${entry.id} 卡面判为 ${entry.status}（${first?.path ?? "unknown"}:${first?.line ?? "?"}；fingerprint=${String(acStatus.fingerprint).slice(0, 12)}）`);
        }
        for (const id of acStatus.pass_without_ref ?? []) {
          note(errors, `ac_status ${id} pass 但无证据引用（clean_pass=${acStatus.clean_pass}/${acStatus.counts?.pass ?? 0}，fingerprint=${String(acStatus.fingerprint).slice(0, 12)}）`);
        }
      }
    }
    for (const error of errors) console.log(`[run-checks][material] ${root} ${error}`);
    // The gap conclusions print on both exits: a failing material still names
    // which readiness originals or checklists were absent, and a passing one
    // states how many recorded gaps it carries. Neither changes the exit code.
    if (errors.length) {
      logMaterialGapConclusions(gapConclusions);
      logEvidencePathSummary(result.facts);
      console.log(`[run-checks][material] errors=${errors.length}`);
      return false;
    }
    console.log(`[run-checks][material] PASS ${root} phase_count=${result.facts.phase_count} task_count=${result.facts.task_count} errors=0`);
    logMaterialGapConclusions(gapConclusions);
    logEvidencePathSummary(result.facts);
    return true;
  } catch (error) { console.error(`[run-checks][material] cannot read material root ${root}: ${error.code ?? error.message}`); return false; }
}

function triageSkipReasons(phases) {
  const errors = [];
  for (const [path, body] of Object.entries(phases)) {
    let fence = false;
    for (const [index, line] of (body ?? "").split(/\r?\n/).entries()) {
      if (/^\s*```/.test(line)) { fence = !fence; continue; }
      if (fence || /^\s*>/.test(line)) continue;
      const field = /^\s*[-*]\s+(?:\*\*)?([^:：]+?)(?:\*\*)?[:：]\s*(.*)$/.exec(line);
      const value = field?.[2].trim();
      // Dependency None is a valid graph declaration, not a skipped obligation.
      const skipField = field && /状态|适用|RED 证据|必留/.test(field[1]);
      const notApplicable = skipField && /^(?:N\/A|None|不适用)(?:\s*[—–-]\s*(.*))?$/i.exec(value);
      if (notApplicable && !/[\p{L}\p{N}]/u.test(notApplicable[1] ?? "")) errors.push(`${path}:${index + 1} ${field[1]} 缺不适用理由`);
      const declaration = skipField ? value : /^\s*\|/.test(line) ? line.split("|").find(cell => /^\s*deferred\s*$/.test(cell))?.trim() : null;
      if (declaration && /^deferred(?:$|[；;])/.test(declaration)) {
        const fields = new Map();
        const readFields = text => {
          let recognized = false;
          for (const token of text.split(/[；;|]/)) {
            const match = /^\s*(?:[-*]\s+)?(?:\*\*)?(责任卡|责任|负责人|owner|触发条件|受影响结果)(?:\*\*)?\s*[:：]\s*(.*?)\s*$/i.exec(token);
            if (!match) continue;
            recognized = true;
            const name = /^(?:责任卡|责任|负责人|owner)$/i.test(match[1]) ? "责任卡" : match[1];
            if (/[\p{L}\p{N}]/u.test(match[2])) fields.set(name, match[2]);
          }
          return recognized;
        };
        readFields(line.replace(/^.*?deferred(?:[；;]|$)/, ""));
        for (const next of body.split(/\r?\n/).slice(index + 1)) {
          // Only immediately adjacent structured fields belong to this state.
          // Headings, another declaration, examples and prose end that block.
          if (!readFields(next)) break;
        }
        for (const name of ["责任卡", "触发条件", "受影响结果"]) if (!fields.has(name)) errors.push(`${path}:${index + 1} deferred 缺${name}`);
      }
    }
  }
  return errors;
}

// The declared-step decision lives in the runtime module; this CLI only adapts
// its report input and keeps the historical `stepCoverageExit` report shape.
// TCR-2 (decision-log 2026-11-26 裁决三, P11/C4): the report face was the one
// open face -- an unreadable step definition kept exit 0 here while the close
// face (core/task-close.mjs) already refused it. This adapter is the report
// face, so it passes the same `failClosed: true` the close face uses.
export { declaredStepCoverage } from "../../runtime/task/step-coverage.mjs";
export function stepCoverageExit(report) {
  const { declared, evaluable, named_evidence_gap, ...coverage } = declaredStepCoverage(report, { failClosed: true });
  return coverage;
}
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) return runAggregate();
  const options = parseArguments(args);
  if (!options) {
    console.error(`[run-checks] unsupported arguments: ${args.join(" ")}`);
    console.error(USAGE);
    process.exit(1);
  }
  // Load the stage registry only when --stage is used, so the no-argument
  // aggregate keeps its existing exact import closure.
  if (options.stage) {
    const { WORKFLOW_STAGE_SET } = await import("../../runtime/stage/stage-registry.mjs");
    if (!WORKFLOW_STAGE_SET.has(options.stage)) {
      console.error(`[run-checks] unsupported arguments: ${args.join(" ")}`);
      console.error(USAGE);
      process.exit(1);
    }
  }
  if (!options.taskPath) return runAggregate({ materialRoot: options.materialRoot, stage: options.stage, verbose: options.verbose });
  // A relative definition root is an invocation error, never a silent fallback
  // to the installed package: an explicit root either wins or is rejected.
  if (options.workflowRoot !== undefined && !isAbsolute(options.workflowRoot)) {
    console.error(`[run-checks] --workflow-root must be an absolute path: ${options.workflowRoot}`);
    process.exit(1);
  }
  try {
    const { runFinalChainCheck } = await import("../../runtime/task/final-chain-runner.mjs");
    const report = runFinalChainCheck({
      taskPath: resolve(options.taskPath),
      ...(options.workflowRoot === undefined ? {} : { workflowRoot: options.workflowRoot }),
    });
    // Record-model boundary: the single decision lives in step-coverage; this
    // call only makes the printed coverage metrics use the same denominator.
    applyRecordModelExclusions(report);
    // P7/T017 (F2-1): `stepCoverageExit` deliberately strips `declared` for its
    // historical report shape, so read the same decision through the module here
    // instead of destructuring the adapter's output (which was always undefined).
    const full = declaredStepCoverage(report, { failClosed: true });
    const { exit_code, declared, evaluable, named_evidence_gap, ...coverage } = full;
    for (const row of declared ?? []) console.log(`[run-checks][steps] declared ${row.source}#${row.step_slug}（${row.state}）`);
    coverage.declared = declared ?? [];
    let convergenceExit = exit_code;
    let convergenceChecked = false;
    try {
      const manifest = JSON.parse(readFileSync(join(resolve(options.taskPath), "task.json"), "utf8"));
      const material = join(manifest.target_repo_root, "specs", manifest.task_id);
      if (existsSync(material)) {
        const { runStageStepsCheck } = await import("./check-stage-steps.mjs");
        const checked = runStageStepsCheck({ taskPath: resolve(options.taskPath), materialRoot: material, repoRoot: options.workflowRoot ?? undefined, stage: "make-decision" });
        // P3/AC-P3-009: read the same frozen code table through the one seam;
        // this entry keeps no second text predicate.
        const { convergenceExitCode } = (await import("./check-stage-steps.mjs")).directionMaterialApi();
        if (convergenceExitCode({ stage: "make-decision", gap_codes: checked.convergence?.gap_codes ?? [] }) === 1) convergenceExit = 1;
      }
    } catch (error) {
      // The material root existed, so a throw here is a real reader failure:
      // keep the named error and fail instead of falling back to success.
      console.error(`[run-checks] make-decision convergence check failed: ${error.message}`);
      convergenceExit = 1;
      convergenceChecked = true;
    }
    // A task-path-only call still has the task's own convergence checklist. The
    // named gaps (eleven cells, six/nine questions, same reviewer, two rounds)
    // must fail this public exit too; the check-stage-steps material entry is
    // not the only reader of the same checklist bytes.
    if (!convergenceChecked) {
      const taskRoot = resolve(options.taskPath);
      const manifest = JSON.parse(readFileSync(join(taskRoot, "task.json"), "utf8"));
      let material = join(manifest.target_repo_root, "specs", manifest.task_id);
      // A task branch worktree is the real material owner in this repository; the
      // manifest target_repo_root can point at the base checkout. Prefer the
      // current worktree when it has the task material.
      if (!existsSync(join(material, "decision-log.md"))) {
        const cwdMaterial = join(process.cwd(), "specs", manifest.task_id);
        if (existsSync(join(cwdMaterial, "decision-log.md"))) material = cwdMaterial;
      }
      const { convergencePointerRefs, convergenceChecklistGaps, gapFailureCode, convergenceExitCode } = (await import("./check-stage-steps.mjs")).directionMaterialApi();
      const reportGaps = [];
      let body = null, level = null, decision = "", levelFailed = false;
      const decideLevel = (text, source) => {
        const reading = readLevelLine(text);
        if (reading.conflict) {
          reportGaps.push(`级别写法不一致（${reading.conflict.join(" / ")}；行 ${reading.lines.join("、")}；levelUnjudged）：不静默选一个`);
          levelFailed = true;
          return null;
        }
        if (!reading.level) {
          if (declaresLevelArea(text)) {
            reportGaps.push(`level.unreadable ${source} lines=${reading.lineRange[0]}-${reading.lineRange[1]}`);
            levelFailed = true;
          }
          return null;
        }
        if (reading.scope === "document") reportGaps.push(`level.scope-fallback ${source}：级别行不在「级别与路线」节内（行 ${reading.line}），按声明行读出`);
        return reading.level;
      };
      // Pointer first: the task material owns the single current checklist
      // pointer. A missing pointer file is a named gap, never a silent exit 0.
      let decisionPath = join(material, "decision-log.md");
      if (!existsSync(decisionPath)) {
        const taskDecision = join(taskRoot, "quality/evidence/decision-log.md");
        if (existsSync(taskDecision)) decisionPath = taskDecision;
      }
      if (existsSync(decisionPath)) {
        try {
          decision = readFileSync(decisionPath, "utf8");
          level = decideLevel(decision, decisionPath);
          const pointers = convergencePointerRefs(decision);
          if (pointers.length > 1) {
            reportGaps.push(`收敛清单指针候选数：${pointers.length}`);
          } else if (pointers.length === 1) {
            const candidates = [join(taskRoot, pointers[0]), join(taskRoot, "quality/evidence/decision-log-refs", pointers[0])];
            const found = candidates.find(candidate => existsSync(candidate));
            if (!found) reportGaps.push(`收敛清单不可读：${pointers[0]}`);
            else body = readFileSync(found, "utf8");
          } else if (/^#{2,4}\s*(?:WP-?\d+|工作包\s*\d+|包\s*\d+)|^\|\s*\d+\s*\|/m.test(decision)) {
            reportGaps.push("收敛清单缺指针：已声明工作包");
          } else if (level === "small") {
            reportGaps.push("轻档缺收敛清单或一卡一次冷读声明");
          }
        } catch (error) {
          reportGaps.push(`decision-log 不可读：${error.message}`);
        }
      }
      if (levelFailed) convergenceExit = 1;
      // No material (or no pointer): use the task root's canonical checklist.
      // Multiple candidate files are not a failure by themselves; the pointer
      // is the authority, and a batch-prefixed pointer file is a normal shape.
      if (!body) {
        const evidenceRoot = join(taskRoot, "quality/evidence");
        const canonical = join(evidenceRoot, "decision-log-refs/convergence-checklist.md");
        if (existsSync(canonical)) body = readFileSync(canonical, "utf8");
        else if (existsSync(evidenceRoot)) {
          const found = readdirSync(evidenceRoot, { recursive: true })
            .map(rel => join(evidenceRoot, String(rel)))
            .filter(path => /convergence-checklist[^/]*\.md$/.test(path));
          if (found.length === 1) body = readFileSync(found[0], "utf8");
          else if (found.length > 1) reportGaps.push(`收敛清单指针候选数：${found.length}`);
        }
      }
      if (body) {
        try {
          reportGaps.push(...convergenceChecklistGaps({ taskPath: taskRoot, taskId: manifest.task_id, body, level }));
        } catch (error) {
          reportGaps.push(`收敛清单读取失败：${error.message}`);
        }
      }
      const gaps = [...new Set(reportGaps)];
      for (const gap of gaps) console.error(`[run-checks] ${gap}`);
      if (convergenceExitCode({ stage: "make-decision", gap_codes: gaps.map(gapFailureCode) }) === 1) convergenceExit = 1;
    }
    process.stdout.write(`${JSON.stringify({ ...report, ...coverage }, null, 2)}\n`);
    process.exitCode = convergenceExit;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

if (isMain) await main();
