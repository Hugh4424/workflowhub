#!/usr/bin/env node
import { RETIRED_STAGE_BUILD_PRD, STAGE, WORKFLOW_STAGES } from "../../runtime/stage/stage-registry.mjs";
import { breakdownArtifactCheck, firstCardInput, installedSkillBytes, formalIntentChanges, requirementsDiscoveryGateGaps } from "./check-stage-steps.mjs";

import { closeSync, fstatSync, openSync, constants as fsConstants, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { recordSimpleReviewRequest } from "../../runtime/review/review-record-route.mjs";
import { resolveCanonicalTaskPath } from "../../runtime/task/load-config.mjs";
import { bootstrapStage } from "../../runtime/stage/stage-context.mjs";
import { openTask } from "../../runtime/task/task-handle.mjs";
import { invokeRuntimeCommand, RUNTIME_BEHAVIORS } from "../../runtime/interface/runtime-facade.mjs";
import { LOCAL_RUNNER_CONTRACT, LOCAL_SKILL_BUNDLE_CONTRACT } from "../../runtime/interface/runner-contract.mjs";
import { readTaskTypeFromDecisionLog, validatePostPhaseContract, phaseTaskCards, phaseTaskProseGaps, phaseTaskPlaceholderGaps, phaseReadinessRows, readinessMode, readinessProbeArgv, readinessDeclaredTargets, materialFingerprint, readinessFingerprint, checkEvidencePath } from "../../runtime/stage/stage-content-contracts.mjs";
import { CURRENT_MATERIAL_FILES, materialFilesForCohort, phaseFilesFromIndex, isPhaseMaterialFile } from "../../runtime/task/material-workspace.mjs";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";
import { validateBoundStepEvidenceInvocation } from "../../runtime/interface/record-step-evidence.mjs";
import { judgePlanningFirstWrite } from "../../runtime/stage/planning-evidence.mjs";
import { canonicalMapText, mapRowsFromMarkdown, PRD_MAP_COLUMNS, PRD_MAP_SCHEMA } from "../../src/planning-gate/domain/prd-first-write-rule.mjs";
import { deriveStageReflection, readTaskFacts, STAGE_ROW_KEYS, writeStageRow } from "../../runtime/task/task-store.mjs";
import { inspectWorkspace } from "../../runtime/interface/workspace-check.mjs";
import { captureCommand } from "../../runtime/interface/run-command.mjs";
import { createReceiptFilePort } from "../../runtime/interface/capture-settlement-receipts.mjs";
import { createSettleCaptureOutput } from "../../src/capture-settlement/usecases/settle-capture-output.mjs";
import { withLock } from "../../runtime/interface/record-lock.mjs";
import { recordConfirmation, requirePlanningMaterialRefs, resolveMaterialRefPath } from "../../runtime/interface/human-confirm.mjs";
import { confirmClosePlan, inspectDeliveryCloseState, latestDeliveryClosePlanRef, readActionAuthorization } from "../../core/task-close.mjs";
import { environmentFingerprint, gateIdentityFromCapture, graphifyIdentity, workspaceIdentity, pendingSummary, currentBuildCodeStageRow, classifyRoute, readRouteCompletion, aggregateRouteState, readDeliveryClaims, publicSourceRefs } from "../../runtime/task/delivery-claims.mjs";
import { deriveCurrentCloseProjection, portableActionSourceRef, resolveActionState } from "../../runtime/stage/current-close-projection.mjs";
import { validateTaskId } from "../../runtime/task/task-identity.mjs";
import { resolveStorageRoot, resolveStorageRootDetails, workflowHubConfigPath } from "../../runtime/evidence/storage-root.mjs";
import { precheckForActions } from "../../runtime/distribution/precheck.mjs";
import { AUTHENTICATED_EVIDENCE_PATH, redactProviderHostPaths } from "../../runtime/review/provider-material-projection.mjs";
import { deliveredMaterialId, authenticatedEvidenceBytes } from "../../runtime/review/review-packet-identity.mjs";
import { runSimpleReview, validateReviewSupplement, validateReviewCallerMaterials } from "../../skills/wh-review/scripts/simple-review-runner.mjs";
import { prepareConfiguredOcrHostContext, runConfiguredOcrHostReview, runOcrDelegationRound, detectOcr } from "../../runtime/review/ocr-delegation-adapter.mjs";
import { compactReviewDiff, compactVerifyCodeMaterials, gitDiffPath, verifyCodeChangedPaths } from "../../runtime/review/review-input-bounds.mjs";
import { capturePreExecutionTaskChangeScope, collectTaskChangeScope } from "../../workflows/build-code/change-scope.mjs";
import { captureReviewSource, readScopedReviewMaterial } from "../../skills/wh-review/scripts/review-source.mjs";
import { buildReviewMaterials, canonicalMaterialManifest, reviewMaterialBytes, reviewInstructionsFor, validateVerifyAcceptanceSummary } from "../../skills/wh-review/scripts/review-materials.mjs";
import { reviewUnitFromInput } from "../../runtime/review/review-policy.mjs";
import { loadTrustedThirdReviewConfig } from "../../skills/wh-review/scripts/third-review-host-config.mjs";
import { validateAcceptanceEvidence } from "../../runtime/evidence/acceptance-evidence-validator.mjs";
import { buildRiskAcceptance, deriveSeriousReviewPause, validateRiskAcceptance } from "../../runtime/review/stage-review-disposition.mjs";

const DESIGN_ARTIFACTS = Object.freeze({
  "make-decision": new Set(["decision-log.md"]),
  "build-plan": new Set(["plan.md", "tasks.md"]),
});

const PHASE_PROGRESS_ONLY_SOURCE = "phase-progress-cursor";
const WORKFLOW_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const BOUND_STEP_WRITER = resolve(WORKFLOW_ROOT, "runtime/interface/record-step-evidence.mjs");

// One reader for both narrow producer surfaces: P10/T002's declared-`normal`
// first Phase (before the index exists) and P9/T004's planning save. The reader
// is the existing chain check; we consume its `level` only and never let another
// ring's state gate a save. An undeclared, unreadable or conflicting level is
// null here, so the caller keeps its original rejection instead of a default.
function declaredLevel({ taskPath, materialRoot, report = null }) {
  const level = (report ?? runFinalChainCheck({ taskPath, materialRoot, workflowRoot: WORKFLOW_ROOT }))?.level ?? null;
  return level?.declared === true ? level.value : null;
}

// P9/T004: a planning task's own PRD and its named task files. This is the
// narrow producer surface the decision log's planning type authorises; it is
// deliberately not a route classifier and not a new entry field. Both the
// declared task type and the resolved level must hold at once — either one
// alone leaves the write rejected with the original unsupported message.
// P26/R22 split the one old name test into two named conditions: `prd.md` is the
// only name the unique save judgment owns, and the named task-file rule keeps its
// original behaviour (P25's step-7 gate, not this phase, decides task files).
const PLANNING_TASK_FILE = /^tasks\/T(?!0+[-.])[0-9]+-[^/\\.\s|`:\x00-\x1f]+\.md$/;
function planningPrdName(name) {
  return name === "prd.md";
}
function planningTaskFileName(name) {
  return typeof name === "string" && PLANNING_TASK_FILE.test(name);
}

function isDesignArtifact(stage, name, activationCohort = "pre", materials = {}) {
  if (stage === "make-decision" && activationCohort === "post") {
    return materialFilesForCohort(activationCohort, materials, { stage }).includes(name);
  }
  if (stage === "build-plan" && activationCohort === "post") {
    return name === "spec.md" || name === "phases/index.md" || isPhaseMaterialFile(name);
  }
  return DESIGN_ARTIFACTS[stage]?.has(name) ?? false;
}

export function stageRuntimeProcessExitCode(result) {
  const stageRowWriteFailed = typeof result?.stage_row_error === "string"
    || typeof result?.stage_reflection?.stage_row_error === "string";
  if (Number.isInteger(result?.exit_code)) return result.exit_code;
  return result?.status === "protocol_invalid" ? 2 : stageRowWriteFailed ? 1 : 0;
}

const sha256 = (value) => createHash("sha256").update(value).digest("hex");

// P21/T002（N-018）：覆盖已发布草稿之前，必须有一份「对同一份字节做过自核」的原件。
// 首发布不触发：那时还没有可被绕过的核对，也没有已发布正文可对照。
// 两处拒绝各有码：MISSING＝没有自核原件；STALE＝自核记的摘要与本次待发布字节不一致。
const DRAFT_SELFCHECK_OWNER = "写卡作者（自核门 owner）";

function draftSelfcheckRef(taskPath, stage, relativeName) {
  const slug = String(relativeName).replace(/[^A-Za-z0-9._-]+/g, "-");
  return join(taskPath, "quality", "evidence", stage, "selfcheck", `${slug}.selfcheck.json`);
}

function verifyDraftSelfcheck({ taskPath, stage, relativeName, targetPath, bytes }) {
  if (!existsSync(targetPath)) return null;
  let previous;
  try { previous = readFileSync(targetPath); } catch { return null; }
  if (previous.equals(bytes)) return null;
  const ref = draftSelfcheckRef(taskPath, stage, relativeName);
  // 自核门的开关是「这份材料是否已经发布过」，不是「自核目录是否存在」。
  // 走到这里说明 targetPath 已存在且字节不同，即这是一次**覆盖发布**——覆盖必须带自核原件。
  // （原先用 `existsSync(dirname(ref))` 当开关，导致「删掉 selfcheck 目录」可让门失效；
  //  2026-12-04 P21 同源审查 F1 实测三条绕过路径，已按此改。）
  // 首发布仍豁免：上一段 `readFileSync` 抛错时已 `return null`，那时材料还不存在，写卡技能的
  // 顺序是先发布（第 6 步）后自核（第 7 步），首发布不该被门挡住。
  if (!existsSync(ref)) {
    throw new TypeError(`SELFCHECK_MISSING: ${relativeName} 已经发布过，覆盖前先留下自核原件 ${ref}（owner：${DRAFT_SELFCHECK_OWNER}）`);
  }
  let record = null;
  try { record = JSON.parse(readFileSync(ref, "utf8")); } catch { record = null; }
  if (!record || record.material_sha256 !== sha256(bytes)) {
    throw new TypeError(`SELFCHECK_STALE: ${ref} 记的字节摘要与本次待发布字节不一致；按当前字节重跑自核再覆盖（owner：${DRAFT_SELFCHECK_OWNER}）`);
  }
  return ref;
}

// ─── R20–R22：规划 prd 的唯一保存判定与确认核件 ─────────────────────────────
// The planning route's save entry reaches `writeAtomic` through one save
// judgment, and `confirm` runs the same supply reading before
// `recordConfirmation`. Both consume P24's first-write judgment and the P24
// `prd-map.v1` shape: this phase adds no second map file, no second ledger and
// no record field.

// One approval vocabulary for `authorize` and the planning save judgment: a
// non-approval answer is recorded (the verbatim answer is kept) but never
// authorizes bytes.
const APPROVED_DECISIONS = new Set([
  "approved", "accepted", "authorized", "confirmed", "allowed", "approved-with-amendments",
  // Real cross-repository authorization labels observed in task originals.
  "cross-repo-auth", "p6-cross-repo-auth", "p7-cross-repo-auth",
]);
// The planning route records its own confirmation name (`approve-outline` — the
// step-5 skeleton answer). It is an approval, not the git-grant vocabulary above,
// so one predicate accepts both without inventing a third table. `approve-details`
// is deliberately absent: a detail-cycle answer never authorizes the skeleton.
// A save is authorized by the step-5 skeleton answer itself, not by the generic
// git-grant vocabulary: a confirmation worded `approved`/`accepted` is a real
// answer but not this answer (it cites whatever supplies its own caller decided).
const PLANNING_APPROVE_DECISIONS = new Set(["approve-outline"]);
const isPlanningApproval = (decision) => PLANNING_APPROVE_DECISIONS.has(decision);

const PLANNING_CONFIRMATION_DIR = ["quality", "evidence", "human-confirmations"];
const PLANNING_MAP_REF = /-prd-map\.json$/;
const PLANNING_DISPLAY_REF = /(?:^|\/)display[^/]*\.json$/;
const PLANNING_STEP2_REF = /-step2-replies\.json$/;
const PLANNING_RECOMPUTE_REF = /-breakdown-recompute\.json$/;
const PLANNING_CHAIN_REF = /^quality\/tests\/[^/]+\.json$/;
const PLANNING_SUPPLY_LABELS = Object.freeze({
  map: "地图件（prd-map.v1）",
  display: "展示回执",
  step2: "第 2 步批次",
  recompute: "第 4 步复算回执",
  chain: "最小链回执（quality/tests/*.json）",
});
// The exhibit may leave the task-file column as 待建/—; the skeleton then fills
// the real name later. Everything else in the map must stay the same version.
const PLANNING_TASK_FILE_PLACEHOLDERS = new Set(["", "待建", "—", "-", "待定", "空"]);
// P24's row-by-row comparison is the one piece of its verdict this phase takes
// over (the placeholder fill above is legal here). Every other gap keeps P24's
// original wording and is reported as unmet prerequisite.
const P24_MAP_COMPARISON_GAP = Object.freeze([
  /^PLANNING-FIRST-WRITE-DENIED: 目标字节里没有表头恰为/,
  /^PLANNING-FIRST-WRITE-DENIED: 地图表第 \d+ 行不是三列/,
  /^PLANNING-FIRST-WRITE-DENIED: prd\.md 的地图表与证据区地图不是逐行相等/,
]);

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isDigest = (value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);

// A whole-word version/id token: both sides must not be letters or digits, so a
// version `v1` never matches `v10` and an id `display-001` never matches
// `display-0010`.
function wholeWordIn(text, token) {
  if (!isText(token)) return true;
  const escaped = String(token).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "u").test(String(text ?? ""));
}

// One reader for every planning supply ref: task-root relative plain paths only,
// single-link regular files only, never an empty file, JSON parsed when possible.
function planningSupplyRead({ ref, taskPath }) {
  let absolute;
  try {
    absolute = resolveMaterialRefPath({ ref, taskRoot: taskPath, worktreeRoot: taskPath });
  } catch (error) {
    return { ref, ok: false, reason: error.message };
  }
  try {
    const stat = lstatSync(absolute);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1) return { ref, ok: false, reason: "不是单链接普通文件" };
    if (stat.size === 0) return { ref, ok: false, reason: "文件为空" };
    const bytes = readFileSync(absolute);
    let value = null;
    try { value = JSON.parse(bytes.toString("utf8")); } catch { value = null; }
    return { ref, ok: true, absolute, bytes, sha256: sha256(bytes), value };
  } catch (error) {
    return { ref, ok: false, reason: error.code ?? error.message };
  }
}

function classifyPlanningRef(ref) {
  if (typeof ref !== "string") return null;
  if (PLANNING_MAP_REF.test(ref)) return "map";
  if (PLANNING_DISPLAY_REF.test(ref)) return "display";
  if (PLANNING_STEP2_REF.test(ref)) return "step2";
  if (PLANNING_RECOMPUTE_REF.test(ref)) return "recompute";
  if (PLANNING_CHAIN_REF.test(ref)) return "chain";
  return null;
}

// Cell normalisation: strip `<a …>…</a>` tags (the anchor keeps its visible
// text), turn a markdown link `[文字](路径)` into {text, path} so the task-name
// column compares visible text and the task-file column compares the path, then
// drop backticks, trim and collapse whitespace.
function normalizeMapCell(raw) {
  let value = String(raw ?? "").trim();
  let path = null;
  const link = /\[([^\]]*)\]\(([^)]*)\)/.exec(value);
  if (link) {
    path = link[2].replace(/`/g, "").trim();
    value = value.replace(link[0], link[1]);
  }
  value = value.replace(/<a\b[^>]*>/gi, "").replace(/<\/a>/gi, "")
    .replace(/`/g, "").trim().replace(/\s+/g, " ");
  return { text: value, path };
}

function mapTableCells(line) {
  return String(line).trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(normalizeMapCell);
}

// The PRD skeleton's own three-column task map. Exactly one `任务地图` heading
// (any level) and exactly one table with the contract header may exist in the
// file: P24's reader takes the first header-matching table anywhere, so a second
// one — before the section, under another heading, or fenced — is a named refusal
// instead of a silent second map.
function fencedLines(lines) {
  const fenced = [];
  let open = null;
  for (const line of lines) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!open) open = marker[1];
      else if (marker[1][0] === open[0] && marker[1].length >= open.length) open = null;
    }
    fenced.push(open !== null);
  }
  return fenced;
}

function prdMapRows(markdown) {
  const lines = String(markdown ?? "").split(/\r?\n/);
  const fenced = fencedLines(lines);
  const headings = lines.map((line, index) => (!fenced[index] && /^#{1,6}\s+任务地图\s*$/.test(line) ? index : -1))
    .filter((index) => index >= 0);
  if (!headings.length) return { rows: null, reason: "没有独占一行的「任务地图」小节" };
  if (headings.length > 1) return { rows: null, reason: `有 ${headings.length} 个标题文字为「任务地图」的小节，不猜哪一张是本次骨架` };
  const heading = headings[0];
  for (let index = heading + 1; index + 1 < lines.length; index += 1) {
    if (/^#{1,6}\s/.test(lines[index])) break;
    if (fenced[index] || !/^\s*\|/.test(lines[index])) continue;
    if (!/^\s*\|?\s*:?-{2,}/.test(lines[index + 1].trim())) continue;
    const header = mapTableCells(lines[index]).map((cell) => cell.text);
    if (header.length !== PRD_MAP_COLUMNS.length || header.some((cell, at) => cell !== PRD_MAP_COLUMNS[at])) {
      return { rows: null, reason: `「任务地图」表头不是恰三列「${PRD_MAP_COLUMNS.join("｜")}」` };
    }
    const rows = [];
    for (let cursor = index + 2; cursor < lines.length && /^\s*\|/.test(lines[cursor]); cursor += 1) {
      const cells = mapTableCells(lines[cursor]);
      if (cells.length !== PRD_MAP_COLUMNS.length) return { rows: null, reason: `「任务地图」第 ${cursor + 1} 行不是三列` };
      const [taskCell, purposeCell, fileCell] = cells;
      if (!taskCell.text || !purposeCell.text) return { rows: null, reason: `「任务地图」第 ${cursor + 1} 行任务名或一句话目的为空` };
      rows.push({ task: taskCell.text, purpose: purposeCell.text, file: fileCell.path ?? fileCell.text });
    }
    if (!rows.length) return { rows: null, reason: "「任务地图」表格没有数据行" };
    const extraTables = [];
    for (let cursor = 0; cursor + 1 < lines.length; cursor += 1) {
      if (cursor >= index && cursor <= index + 1 + rows.length) continue;
      if (!/^\s*\|/.test(lines[cursor]) || !/^\s*\|?\s*:?-{2,}/.test(lines[cursor + 1].trim())) continue;
      const header = mapTableCells(lines[cursor]).map((cell) => cell.text);
      if (header.length === PRD_MAP_COLUMNS.length && header.every((cell, at) => cell === PRD_MAP_COLUMNS[at])) {
        extraTables.push(cursor + 1);
      }
    }
    if (extraTables.length) {
      return { rows: null, reason: `除本次采纳的表之外还有 ${extraTables.length} 张同表头地图（第 ${extraTables.join("、")} 行，含小节内外的围栏表），不猜哪一张是本次骨架` };
    }
    return { rows, reason: null };
  }
  return { rows: null, reason: "「任务地图」小节里没有三列表格（表头 + 分隔行）" };
}

function exhibitMapRows(rows) {
  return rows.filter(isPlainObject).map((row) => ({
    task: normalizeMapCell(row.task ?? "").text,
    purpose: normalizeMapCell(row.purpose ?? "").text,
    file: normalizeMapCell(row.file ?? "").path ?? normalizeMapCell(row.file ?? "").text,
  }));
}

// The map's key is the task name plus its one-line purpose; the task-file column
// is compared separately because a placeholder may become a real name.
function mapRowKey(row) {
  return `${row.task}\u0000${row.purpose}`;
}

function duplicateMapKeys(rows) {
  const seen = new Set();
  const duplicates = [];
  for (const key of rows.map(mapRowKey)) {
    if (seen.has(key)) duplicates.push(key);
    seen.add(key);
  }
  return duplicates;
}

// Every `make-decision` confirmation original, newest last. Only the recorded
// stage counts; the decision word is judged separately (a revision request is a
// real answer and stays recorded).
function planningConfirmations({ taskPath }) {
  const directory = join(taskPath, ...PLANNING_CONFIRMATION_DIR);
  let names = [];
  try { names = readdirSync(directory).filter((name) => name.endsWith(".json")).sort(); }
  catch { return []; }
  const confirmations = [];
  for (const name of names) {
    const read = planningSupplyRead({ ref: [...PLANNING_CONFIRMATION_DIR, name].join("/"), taskPath });
    if (!read.ok || !isPlainObject(read.value)) continue;
    if (read.value.stage !== "make-decision") continue;
    confirmations.push({
      ref: read.ref,
      value: read.value,
      createdAt: Date.parse(read.value.created_at ?? ""),
    });
  }
  return confirmations;
}

// A save candidate is a recorded confirmation that cites a `prd-map.v1` map.
function planningMapConfirmations({ taskPath }) {
  const candidates = [];
  for (const confirmation of planningConfirmations({ taskPath })) {
    const refs = Array.isArray(confirmation.value.material_refs)
      ? confirmation.value.material_refs.filter(isText) : [];
    const mapRef = refs.find((ref) => PLANNING_MAP_REF.test(ref));
    if (!mapRef) continue;
    const read = planningSupplyRead({ ref: mapRef, taskPath });
    if (!read.ok || !isPlainObject(read.value) || read.value.schema_version !== PRD_MAP_SCHEMA) continue;
    const rows = Array.isArray(read.value.rows) && read.value.rows.length
      ? exhibitMapRows(read.value.rows) : null;
    candidates.push({ ...confirmation, mapRef, map: read.value, rows });
  }
  return candidates;
}

// Selection: the newest recorded `make-decision` confirmation that cites a
// `prd-map.v1` map is the one authorization this save may consume. It never picks
// by key similarity — a target whose keys differ from that confirmation is named
// as `PLANNING_SAVE_MAP_DRIFT`, which is the code AC-P26-002 requires (a
// key-matched search would make that refusal unreachable). Two confirmations at
// the same instant are ambiguous and authorize nothing; an unparseable
// `created_at` cannot be ordered and is named too.
function selectPlanningConfirmation({ taskPath }) {
  const candidates = planningMapConfirmations({ taskPath });
  if (!candidates.length) return { candidate: null, reason: "missing", candidates };
  if (candidates.some((candidate) => !Number.isFinite(candidate.createdAt))) {
    return { candidate: null, reason: "unorderable", candidates };
  }
  const newest = Math.max(...candidates.map((candidate) => candidate.createdAt));
  const top = candidates.filter((candidate) => candidate.createdAt === newest);
  if (top.length > 1) return { candidate: null, reason: "ambiguous", candidates: top };
  return { candidate: top[0], reason: null, candidates };
}

// One reading for both the confirm branch and the save judgment: classify each
// cited ref by the P24 name contract, read the bytes and keep the first readable
// ref of each class. A display receipt is preferred when its id and map_sha256 agree
// with the map's embedded `display`; the map may also name its own ref.
function readPlanningSupplies({ taskPath, confirmation }) {
  const refs = Array.isArray(confirmation?.value?.material_refs)
    ? confirmation.value.material_refs.filter(isText) : [];
  const byKind = {};
  const unreadable = [];
  const displayReads = [];
  const wanted = isPlainObject(confirmation?.map?.display) ? confirmation.map.display : null;
  for (const ref of refs) {
    const kind = classifyPlanningRef(ref);
    if (!kind) continue;
    const read = planningSupplyRead({ ref, taskPath });
    if (!read.ok) unreadable.push({ ref, kind, reason: read.reason });
    if (kind === "display") { displayReads.push(read); continue; }
    if (!byKind[kind]) byKind[kind] = read;
  }
  if (wanted && isText(wanted.ref)) {
    const read = planningSupplyRead({ ref: wanted.ref, taskPath });
    if (!read.ok) unreadable.push({ ref: wanted.ref, kind: "display", reason: read.reason });
    displayReads.unshift(read);
  }
  byKind.display = displayReads.find((read) => read.ok && wanted && isPlainObject(read.value)
      && read.value.id === wanted.id && read.value.map_sha256 === wanted.map_sha256)
    ?? displayReads.find((read) => read.ok)
    ?? displayReads[0];
  return { byKind, unreadable };
}

// R21/P26 — the confirmation branch: before `recordConfirmation` writes anything,
// the same five supplies must be present and of the same version. Only the
// step-5 skeleton confirmation opts in (its `material_refs` name a
// `prd-map.v1` map); the step-9 detail confirmation and every non-planning
// confirmation keep their exact old path. The decision word is not judged here:
// a revision request is a real answer and stays recorded.
function planningConfirmGaps({ taskPath, materialRoot, materialRefs, reply, decision }) {
  const refs = Array.isArray(materialRefs) ? materialRefs.filter(isText) : [];
  const mapRef = refs.find((ref) => PLANNING_MAP_REF.test(ref));
  if (!mapRef) {
    // Only the skeleton answer is mandatory; another decision without a map
    // original keeps its old path (the caller's condition already gates that).
    if (decision !== "approve-outline") return null;
    return [`PLANNING_CONFIRM_SUPPLIES_REQUIRED: 确认缺 ${PLANNING_SUPPLY_LABELS.map}；`
      + "第 5 步骨架确认必须带地图／展示回执／第 2 步批次／第 4 步复算／最小链五类供件"];
  }
  const mapRead = planningSupplyRead({ ref: mapRef, taskPath });
  if (!mapRead.ok) {
    return [`PLANNING_CONFIRM_SUPPLY_UNREADABLE: ${PLANNING_SUPPLY_LABELS.map}不可读：${mapRef}（${mapRead.reason}）`];
  }
  if (!isPlainObject(mapRead.value) || mapRead.value.schema_version !== PRD_MAP_SCHEMA) {
    return [`PLANNING_CONFIRM_SUPPLIES_REQUIRED: ${mapRef} 不是 ${PRD_MAP_SCHEMA} 地图件；确认前先落证据区三列地图`];
  }
  const map = mapRead.value;
  const supplies = readPlanningSupplies({ taskPath, confirmation: { value: { material_refs: refs }, map } });
  supplies.byKind.map = mapRead;
  if (supplies.unreadable.length) {
    return supplies.unreadable.map((item) =>
      `PLANNING_CONFIRM_SUPPLY_UNREADABLE: ${PLANNING_SUPPLY_LABELS[item.kind] ?? item.kind}不可读：${item.ref}（${item.reason}）`);
  }
  const missing = ["map", "display", "step2", "recompute", "chain"].filter((kind) => !supplies.byKind[kind]);
  if (missing.length) {
    return [`PLANNING_CONFIRM_SUPPLIES_REQUIRED: 确认缺 ${missing.map((kind) => PLANNING_SUPPLY_LABELS[kind]).join("、")}；`
      + "第 5 步骨架确认必须带地图／展示回执／第 2 步批次／第 4 步复算／最小链五类供件"];
  }
  const display = isPlainObject(map.display) ? map.display : null;
  const versionGaps = [];
  if (!display) versionGaps.push("地图没有内嵌 display 展示回执；未展示不得确认");
  const rows = Array.isArray(map.rows) ? map.rows : null;
  if (!rows || !rows.length) versionGaps.push("地图 rows 为空");
  else {
    for (const [index, row] of rows.entries()) {
      const shape = isPlainObject(row) ? Object.keys(row).sort() : [];
      if (!isPlainObject(row) || shape.join("\0") !== ["file", "purpose", "task"].join("\0")
          || !isText(row.task) || !isText(row.purpose) || !isText(row.file)) {
        versionGaps.push(`地图第 ${index + 1} 行不是恰三列（任务｜一句话目的｜task 文件）`);
      }
    }
  }
  if (display) {
    if (!isText(display.id)) versionGaps.push("display 缺批次 id");
    if (!isDigest(display.map_sha256)) versionGaps.push("display.map_sha256 不是 64 位十六进制");
    const canonicalSha = rows?.length ? sha256(Buffer.from(canonicalMapText(rows), "utf8")) : null;
    if (canonicalSha && map.map_sha256 !== canonicalSha) versionGaps.push("地图 map_sha256 与当前三列行规范字节不相等（地图被改过，展示与地图不再是同一版）");
    if (canonicalSha && display.map_sha256 !== canonicalSha) versionGaps.push("display.map_sha256 与地图件当前三列行摘要不相等（确认指向的是另一版展示）");
    if (isText(display.id) && !String(reply ?? "").includes(display.id)) versionGaps.push(`答复没有引用本次展示 id「${display.id}」；答的是另一版`);
    if (isText(map.version) && !wholeWordIn(reply, map.version)) versionGaps.push(`答复没有引用地图版本「${map.version}」`);
  }
  if (versionGaps.length) return [`PLANNING_CONFIRM_VERSION_MISMATCH: ${versionGaps.join("；")}`];
  const displayedAt = Date.parse(display.displayed_at ?? "");
  if (!Number.isFinite(displayedAt) || displayedAt > Date.now()) {
    return [`PLANNING_CONFIRM_DISPLAY_TIME_INVALID: display.displayed_at 不是可解析的过去时刻（${display.displayed_at ?? "缺"}）`];
  }
  const breakdownGaps = planningBreakdownGaps({ taskPath, materialRoot });
  if (breakdownGaps.length) return [`PLANNING_CONFIRM_BREAKDOWN_GAP: ${breakdownGaps.join("；")}`];
  return [];
}

// The step-4 recompute stays one existing judgment (P24's checker projection);
// both the confirm branch and the save judgment read it here and neither copies
// its criteria.
function planningBreakdownGaps({ taskPath, materialRoot }) {
  return breakdownArtifactCheck({ taskPath, materialRoot }).gaps;
}

// The map drift a rewrite may not have: adding, deleting or renaming a key is
// refused; the task-file column may only be filled where the exhibit left a
// placeholder.
function planningMapDriftGaps({ target, exhibit }) {
  const gaps = [];
  const exhibitByTask = new Map(exhibit.filter((row) => !target.some((item) => item.task === row.task && item.purpose === row.purpose))
    .map((row) => [row.task, row]));
  for (const row of target) {
    const shown = exhibit.find((item) => item.task === row.task);
    if (shown && shown.purpose !== row.purpose) {
      gaps.push(`任务「${row.task}」的一句话目的从「${shown.purpose}」改成「${row.purpose}」`);
    }
  }
  const renamed = new Set(gaps.length ? target.filter((row) => {
    const shown = exhibit.find((item) => item.task === row.task);
    return shown && shown.purpose !== row.purpose;
  }).map((row) => row.task) : []);
  for (const [task] of exhibitByTask) {
    if (!renamed.has(task)) gaps.push(`展品里的任务「${task}」在拟写地图里不见了`);
  }
  for (const row of target) {
    if (!exhibit.some((item) => item.task === row.task && item.purpose === row.purpose)) {
      gaps.push(`拟写地图多出确认外任务「${row.task}｜${row.purpose}」`);
    }
  }
  for (const row of target) {
    const shown = exhibit.find((item) => item.task === row.task && item.purpose === row.purpose);
    if (!shown) continue;
    if (!PLANNING_TASK_FILE_PLACEHOLDERS.has(shown.file) && shown.file !== row.file) {
      gaps.push(`任务「${row.task}」的 task 文件从「${shown.file}」改成「${row.file || "空"}」`);
    }
  }
  return gaps;
}

// R20/P26 — one save judgment for `prd.md`: first write and rewrite are judged
// by the same four pieces (`mode` only describes which one it was). Refusal
// leaves the target bytes untouched because nothing is written before this
// returns.
function planningSaveGaps({ taskPath, materialRoot, targetName = "prd.md", bytes, mode = "first", taskFile = false }) {
  const p24Gaps = () => judgePlanningFirstWrite({ taskPath, materialRoot, targetName, bytes }).gaps
    .filter((gap) => !P24_MAP_COMPARISON_GAP.some((pattern) => pattern.test(gap)))
    .map((gap) => `PLANNING_SAVE_PREREQUISITE: ${gap}`);
  // A named `tasks/T<n>-*.md` keeps its original first-write rule (P24's: the file
  // may only land a row the confirmed map already lists). The four pieces are not
  // applied to task files — P25's step-7 gate owns them.
  if (taskFile) return p24Gaps();
  const targetText = Buffer.isBuffer(bytes) ? bytes.toString("utf8") : String(bytes ?? "");
  const target = prdMapRows(targetText);
  if (!target.rows) {
    return [`PLANNING_SAVE_MAP_MISSING: 拟写 ${targetName} 的三列任务地图不可判：${target.reason}；保存骨架必须带已确认的三列任务地图`];
  }
  // The reader P24 uses takes the first header-matching table anywhere in the
  // file. Unless that table is this one, the bytes would publish a map nobody
  // confirmed; refuse instead of letting two parsers disagree.
  const p24Target = mapRowsFromMarkdown(targetText);
  if (p24Target.rows) {
    const p24Rows = exhibitMapRows(p24Target.rows);
    if (JSON.stringify(p24Rows) !== JSON.stringify(target.rows)) {
      return [`PLANNING_SAVE_MAP_DRIFT: 拟写字节里第一张同表头任务地图与本次判定的那张不是同一张（P24 读回器读到的行与「## 任务地图」节内的表不相等）；不猜哪一张是骨架`];
    }
  }
  const duplicateKeys = duplicateMapKeys(target.rows);
  if (duplicateKeys.length) {
    return [`PLANNING_SAVE_MAP_DRIFT: 拟写地图有重复任务键（${duplicateKeys.map((key) => key.replace("\u0000", "｜")).join("、")}）；一行任务只能出现一次`];
  }
  const selection = selectPlanningConfirmation({ taskPath });
  if (!selection.candidate) {
    if (selection.reason === "ambiguous") {
      return [`PLANNING_SAVE_CONFIRMATION_AMBIGUOUS: 同一时刻有多条 ${PRD_MAP_SCHEMA} 确认（${selection.candidates.map((item) => item.ref).join("、")}）；不猜哪一条授权本次保存`];
    }
    if (selection.reason === "unorderable") {
      return [`PLANNING_SAVE_CONFIRMATION_AMBIGUOUS: 有确认原件缺可解析的 created_at，无法判定最新一条（${selection.candidates.map((item) => item.ref).join("、")}）；不猜哪一条授权本次保存`];
    }
    return [`PLANNING_SAVE_CONFIRMATION_MISSING: 找不到含 ${PRD_MAP_SCHEMA} 地图的 make-decision 确认；先展示同一版骨架并收到真实答复`];
  }
  const candidate = selection.candidate;
  const supplies = readPlanningSupplies({ taskPath, confirmation: candidate });
  const display = isPlainObject(candidate.map.display) ? candidate.map.display : null;
  const reply = typeof candidate.value.reply === "string" ? candidate.value.reply : "";
  const gaps = [];
  // Same version, real answer: the reply must quote this display id and this map
  // version, the decision must be an approval, and the answer may not predate the
  // display it approves. These are the decisive refusals for this piece, so they
  // stop here: P24's own selection only reads `approve-outline` originals, and its
  // diagnostics would describe a different confirmation.
  const versionGaps = [];
  if (display && isText(display.id) && !reply.includes(display.id)) versionGaps.push(`答复没有引用本次展示 id「${display.id}」`);
  if (isText(candidate.map.version) && !wholeWordIn(reply, candidate.map.version)) versionGaps.push(`答复没有引用地图版本「${candidate.map.version}」`);
  if (display) {
    const createdAt = Date.parse(candidate.value.created_at ?? "");
    const displayedAt = Date.parse(display.displayed_at ?? "");
    if (!Number.isFinite(createdAt)) versionGaps.push(`确认原件缺可解析的 created_at（${candidate.value.created_at ?? "缺"}）；判不了同版先后`);
    else if (Number.isFinite(displayedAt) && createdAt < displayedAt) {
      versionGaps.push(`确认 ${candidate.value.created_at} 早于本次展示 ${display.displayed_at}；旧确认不能授权新地图`);
    }
  }
  if (versionGaps.length) return [`PLANNING_SAVE_VERSION_MISMATCH: ${versionGaps.join("；")}`];
  const decision = typeof candidate.value.decision === "string" ? candidate.value.decision.trim().toLowerCase() : "";
  if (!isPlanningApproval(decision)) {
    return [`PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL: 同版确认的 decision「${candidate.value.decision ?? "缺"}」不是批准词；`
      + "要求修改／拒绝的原答照存，但不得授权保存"];
  }
  // Exhibit: the map file, its display and the current three-column rows must be
  // one version (P24's `map_sha256` and `display.map_sha256` binding).
  if (display && Array.isArray(candidate.map.rows) && candidate.map.rows.length) {
    const canonicalSha = sha256(Buffer.from(canonicalMapText(candidate.map.rows), "utf8"));
    if (candidate.map.map_sha256 !== canonicalSha || display.map_sha256 !== canonicalSha) {
      return [`PLANNING_SAVE_EXHIBIT_DRIFT: 展品与当前三列行不是同一版（display.map_sha256=${display.map_sha256 ?? "缺"}，`
        + `map.map_sha256=${candidate.map.map_sha256 ?? "缺"}，当前三列行=${canonicalSha}）`];
    }
  }
  // The selected confirmation must itself cite the four refs; a sibling
  // confirmation's supplies never stand in for it.
  const missingRefs = [["mapRef", "地图"], ["display", "展示回执"], ["step2", "第 2 步批次"], ["recompute", "第 4 步复算"]]
    .filter(([kind]) => !supplies.byKind[kind === "mapRef" ? "map" : kind])
    .map(([, label]) => label);
  if (missingRefs.length) {
    gaps.push(`PLANNING_SAVE_PREREQUISITE: 授权本次保存的确认缺 ${missingRefs.join("、")} ref（material_refs 只认这条确认自己的供件）`);
  }
  gaps.push(...p24Gaps());
  const breakdownGaps = planningBreakdownGaps({ taskPath, materialRoot });
  if (breakdownGaps.length) gaps.push(`PLANNING_SAVE_BREAKDOWN_GAP: ${breakdownGaps.join("；")}`);
  // Minimal chain: a command receipt under the task root, not "any non-empty file".
  const chain = supplies.byKind.chain;
  if (!chain) {
    gaps.push("PLANNING_SAVE_MINIMAL_CHAIN_MISSING: 确认的 material_refs 里没有任务根 quality/tests/*.json 的最小链回执");
  } else if (!chain.ok) {
    gaps.push(`PLANNING_SAVE_MINIMAL_CHAIN_UNREADABLE: ${chain.ref}（${chain.reason}）`);
  } else if (!isPlainObject(chain.value) || !Number.isInteger(chain.value.exit_code)) {
    gaps.push(`PLANNING_SAVE_MINIMAL_CHAIN_UNREADABLE: ${chain.ref} 不是命令捕获回执（缺整型 exit_code）`);
  } else if (chain.value.exit_code !== 0) {
    gaps.push(`PLANNING_SAVE_MINIMAL_CHAIN_FAILED: ${chain.ref} 记的 exit_code=${chain.value.exit_code}，失败的回执不能解锁保存`);
  }
  const drift = planningMapDriftGaps({ target: target.rows, exhibit: candidate.rows ?? [] });
  if (drift.length) gaps.push(`PLANNING_SAVE_MAP_DRIFT: ${drift.join("；")}`);
  return gaps;
}

const GIT_OID = /^[a-f0-9]{40,64}$/;

export function reviewRecordTimeoutForRunner({ managed = false } = {}) {
  if (typeof managed !== "boolean") throw new TypeError("managed review runner flag must be boolean");
  return managed ? null : undefined;
}

export function writeOcrProviderHealthDiagnostic(health, { stderr = process.stderr } = {}) {
  const provider = typeof health?.provider === "string" && health.provider.length <= 100
    && /^[A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/.test(health.provider)
    ? health.provider : "redacted";
  const status = new Set(["running", "completed", "failed", "cancelled"]).has(health?.status)
    ? health.status : "unknown";
  const count = (value) => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const diagnostic = {
    provider, status, liveness: typeof health?.liveness === "boolean" ? health.liveness : null,
    last_output_at_ms: Number.isSafeInteger(health?.last_output_at_ms) && health.last_output_at_ms >= 0
      ? health.last_output_at_ms : null,
    progress_events: count(health?.progress_events),
    stdout_bytes: count(health?.stdout_bytes), stderr_bytes: count(health?.stderr_bytes),
  };
  try { stderr.write(`[ocr-review] ${JSON.stringify(diagnostic)}\n`); }
  catch { /* diagnostics must not change the review outcome */ }
}

export function resolveWorkflowHubIdentity(values, cwd = process.cwd(), env = process.env) {
  const hasProject = typeof values.project === "string" && values.project.trim() !== "";
  const hasTask = typeof values.task === "string" && values.task.trim() !== "";
  if (hasProject !== hasTask) throw new TypeError("--project and --task must be supplied together");
  const explicit = hasProject
    ? resolveCanonicalTaskPath({ project: values.project, task: values.task, taskPath: values["task-path"], env, home: env?.HOME })
    : null;
  const derived = deriveIdentityFromAuthenticatedWorktree(cwd, env);
  if (explicit && derived
      && (explicit.project !== derived.project || explicit.task !== derived.task)) {
    throw new Error(`WorkflowHub identity conflict: explicit ${explicit.project}/${explicit.task} does not match authenticated worktree ${derived.project}/${derived.task}`);
  }
  if (explicit) return Object.freeze({
    project: explicit.project,
    task: explicit.task,
    taskPath: explicit.taskPath,
    source: "explicit",
    taskPathSource: explicit.source,
  });
  if (derived) return derived;
  throw new Error("WorkflowHub identity missing: supply --project and --task or run from an authenticated task worktree");
}

export function assertTaskWriteIdentity({
  task,
  project,
  taskId,
  taskPath,
  workspace,
  workspaceRoot,
  cwd = process.cwd(),
  env = process.env,
  checkCwd = true,
  requireWorkspace = true,
} = {}) {
  if (!task || typeof task !== "object" || !task.identity || !task.manifest) {
    throw new TypeError("task metadata is required for write identity validation");
  }
  const violations = [];
  if (project !== task.identity.projectName) violations.push("PROJECT_ID_MISMATCH");
  if (taskId !== task.identity.taskId) violations.push("TASK_ID_MISMATCH");

  let canonicalTaskPath;
  try {
    canonicalTaskPath = resolveCanonicalTaskPath({
      project: task.identity.projectName,
      task: task.identity.taskId,
      env,
      home: env?.HOME,
    }).taskPath;
  } catch {
    violations.push("CANONICAL_TASK_PATH_UNAVAILABLE");
  }
  const declaredTaskPath = taskPath ?? task.taskPath;
  if (typeof declaredTaskPath !== "string" || !isAbsolute(declaredTaskPath)) {
    violations.push("TASK_PATH_INVALID");
  } else if (canonicalTaskPath
      && (resolve(declaredTaskPath) !== canonicalTaskPath || resolve(task.taskPath) !== canonicalTaskPath)) {
    violations.push("TASK_PATH_MISMATCH");
  }

  let realDeclaredWorkspaceRoot = null;
  if (requireWorkspace) {
    let authenticatedWorkspaceRoot = null;
    try {
      authenticatedWorkspaceRoot = workspace?.worktreeRoot ?? null;
    } catch {
      violations.push("WORKSPACE_INVALID");
    }
    let declaredWorkspaceRoot = workspaceRoot ?? authenticatedWorkspaceRoot;
    if (typeof declaredWorkspaceRoot !== "string" || !isAbsolute(declaredWorkspaceRoot)) {
      violations.push("WORKSPACE_ROOT_INVALID");
      declaredWorkspaceRoot = null;
    }
    try {
      if (declaredWorkspaceRoot !== null) realDeclaredWorkspaceRoot = realpathSync(resolve(declaredWorkspaceRoot));
    } catch {
      violations.push("WORKSPACE_ROOT_INVALID");
    }
    if (authenticatedWorkspaceRoot !== null && realDeclaredWorkspaceRoot !== null) {
      try {
        if (realpathSync(authenticatedWorkspaceRoot) !== realDeclaredWorkspaceRoot) violations.push("WORKSPACE_ROOT_MISMATCH");
      } catch {
        violations.push("WORKSPACE_INVALID");
      }
    }
    if (typeof task.manifest.workspace_root === "string" && realDeclaredWorkspaceRoot !== null) {
      try {
        if (realpathSync(task.manifest.workspace_root) !== realDeclaredWorkspaceRoot) violations.push("WORKSPACE_ROOT_MISMATCH");
      } catch {
        violations.push("WORKSPACE_ROOT_INVALID");
      }
    }
  }
  if (checkCwd && requireWorkspace) {
    const currentRoot = gitWorktreeRoot(cwd);
    if (!currentRoot) violations.push("CURRENT_WORKTREE_UNAVAILABLE");
    else if (realDeclaredWorkspaceRoot !== null && currentRoot !== realDeclaredWorkspaceRoot) violations.push("CURRENT_WORKTREE_MISMATCH");
  }
  const uniqueViolations = [...new Set(violations)];
  if (uniqueViolations.length) {
    const error = new Error(`WRITE_IDENTITY_PREFLIGHT_FAILED: ${uniqueViolations.join(",")}`);
    error.code = "WRITE_IDENTITY_PREFLIGHT_FAILED";
    error.violations = Object.freeze(uniqueViolations);
    throw error;
  }
  return Object.freeze({
    task_id: task.identity.taskId,
    canonical_task_path: canonicalTaskPath,
    worktree_root: realDeclaredWorkspaceRoot,
  });
}

function gitMetadataEnvironment() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  env.GIT_OPTIONAL_LOCKS = "0";
  return env;
}

function gitWorktreeRoot(cwd) {
  try {
    const value = String(execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd,
      env: gitMetadataEnvironment(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })).trim();
    return realpathSync(value);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.status !== undefined) return null;
    throw error;
  }
}

function gitRepositoryRoot(cwd, worktreeRoot) {
  try {
    const common = String(execFileSync("git", ["rev-parse", "--git-common-dir"], {
      cwd,
      env: gitMetadataEnvironment(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })).trim();
    const commonRoot = realpathSync(resolve(worktreeRoot, common));
    if (basename(commonRoot) !== ".git") return null;
    return dirname(commonRoot);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.status !== undefined) return null;
    throw error;
  }
}

function gitTaskBranchIdentity(cwd) {
  let branch;
  try {
    branch = String(execFileSync("git", ["symbolic-ref", "--quiet", "--short", "HEAD"], {
      cwd,
      env: gitMetadataEnvironment(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })).trim();
  } catch (error) {
    if (error?.code === "ENOENT" || error?.status !== undefined) return null;
    throw error;
  }
  const match = /^task\/([A-Za-z0-9][A-Za-z0-9._-]*)\/([A-Za-z0-9][A-Za-z0-9._-]*)$/.exec(branch);
  return match ? Object.freeze({ projectName: match[1], taskId: match[2] }) : null;
}

function realDirectoryEntry(path, label) {
  const stat = lstatSync(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error(`${label} must be a real directory: ${path}`);
  return realpathSync(path);
}

function registeredTaskCandidates(storageRoot, repositoryRoot, worktreeRoot, taskBranchIdentity) {
  const projectsRoot = resolve(storageRoot, "Projects");
  if (!existsSync(projectsRoot)) return [];
  realDirectoryEntry(projectsRoot, "WorkflowHub Projects root");
  const candidates = [];
  for (const projectEntry of readdirSync(projectsRoot, { withFileTypes: true })) {
    if (!projectEntry.isDirectory() || projectEntry.isSymbolicLink()) continue;
    const projectRoot = resolve(projectsRoot, projectEntry.name);
    const tasksRoot = resolve(projectRoot, "tasks");
    if (!existsSync(tasksRoot)) continue;
    realDirectoryEntry(tasksRoot, "WorkflowHub task directory");
    for (const taskEntry of readdirSync(tasksRoot, { withFileTypes: true })) {
      if (!taskEntry.isDirectory() || taskEntry.isSymbolicLink()) continue;
      const taskId = taskEntry.name;
      let validTaskId;
      try { validTaskId = validateTaskId(taskId); } catch { continue; }
      const taskPath = resolve(tasksRoot, taskId);
      const deterministicRoot = resolve(dirname(repositoryRoot), `${basename(repositoryRoot)}-${validTaskId}`);
      const defaultPath = deterministicRoot === worktreeRoot;
      const defaultIdentityMatches = defaultPath && taskBranchIdentity
        && taskBranchIdentity.projectName === projectEntry.name
        && taskBranchIdentity.taskId === validTaskId;
      const mustAuthenticateDefault = defaultPath && (!taskBranchIdentity || defaultIdentityMatches);
      let manifest;
      let manifestReadable = false;
      {
        const manifestPath = resolve(taskPath, "task.json");
        try {
          const stat = lstatSync(manifestPath);
          if (stat.isSymbolicLink() || !stat.isFile()) throw new Error("task manifest must be a regular file");
          manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
          manifestReadable = true;
        } catch (error) {
          // Keep the default-path candidate so openTask still rejects missing
          // or invalid metadata instead of falling back to explicit identity.
          if (!mustAuthenticateDefault) continue;
        }
        // A matching default-path registration must authenticate before scope
        // filtering: corrupt metadata is an error, not an absent identity.
        // A recognizable task branch lets foreign default registrations be
        // ignored before their corrupt metadata can block the current project.
        if (mustAuthenticateDefault) {
          manifest = openTask(taskPath, projectEntry.name, validTaskId).manifest;
          manifestReadable = true;
        }
        const explicitExisting = manifest?.workspace_mode === "existing" && typeof manifest.workspace_root === "string" && resolve(manifest.workspace_root) === worktreeRoot;
        const targetIsWorkspace = worktreeRoot !== repositoryRoot && manifest?.workspace_mode === undefined && typeof manifest?.target_repo_root === "string" && resolve(manifest.target_repo_root) === worktreeRoot;
        const defaultWorkspace = defaultPath && manifest?.workspace_mode === undefined
          && typeof manifest?.target_repo_root === "string" && resolve(manifest.target_repo_root) === repositoryRoot;
        if (defaultPath && taskBranchIdentity && !defaultIdentityMatches && !explicitExisting && !targetIsWorkspace) continue;
        if (manifestReadable && ((!explicitExisting && !targetIsWorkspace && !defaultWorkspace) || typeof manifest?.target_repo_root !== "string"
            || ![repositoryRoot, worktreeRoot].includes(resolve(manifest.target_repo_root)))) continue;
      }
      candidates.push(Object.freeze({
        projectName: projectEntry.name,
        taskId: validTaskId,
        taskPath,
        manifestReadable,
      }));
    }
  }
  return candidates;
}

function deriveIdentityFromAuthenticatedWorktree(cwd, env) {
  const worktreeRoot = gitWorktreeRoot(cwd);
  if (!worktreeRoot) return null;
  const repositoryRoot = gitRepositoryRoot(cwd, worktreeRoot);
  if (!repositoryRoot) return null;
  const storageRoot = resolveStorageRoot({ env, home: env?.HOME });
  const candidates = registeredTaskCandidates(storageRoot, repositoryRoot, worktreeRoot, gitTaskBranchIdentity(cwd));
  if (candidates.length === 0) return null;
  if (candidates.length > 1) {
    throw new Error(`WorkflowHub identity conflict: multiple task manifests are registered for worktree ${worktreeRoot}`);
  }
  const candidate = candidates[0];
  const metadata = openTask(candidate.taskPath, candidate.projectName, candidate.taskId);
  const declared = metadata.manifest.workspace_mode === "existing" ? metadata.manifest.workspace_root
    : metadata.manifest.workspace_mode === undefined && resolve(metadata.manifest.target_repo_root) === worktreeRoot
      ? worktreeRoot : resolve(dirname(repositoryRoot), `${basename(repositoryRoot)}-${candidate.taskId}`);
  if(typeof declared!=="string" || realpathSync(resolve(declared))!==worktreeRoot)throw new Error("task metadata workspace does not match the current Git worktree");
  return Object.freeze({
    project: metadata.identity.projectName,
    task: metadata.identity.taskId,
    taskPath: metadata.taskPath,
    source: "worktree",
    taskPathSource: "authenticated_worktree",
  });
}

function isTaskBoundBuildCodeReviewRequest(request) {
  const scope = request?.review_scope ?? request?.reviewScope ?? null;
  return request?.stage === "build-code"
    && (scope === "phase" || scope === "terminal");
}

function isNormalOcrCodeReviewRequest(request) {
  const scope = request?.review_scope ?? request?.reviewScope ?? null;
  const kind = request?.review_kind ?? request?.reviewKind ?? null;
  const track = request?.review_track ?? request?.reviewTrack ?? null;
  return track === null && kind === null && (
    (request?.stage === "build-code" && (scope === "phase" || scope === "terminal"))
);
}

function ocrReviewInstructionsFor(request) {
  const focus = reviewInstructionsFor(request.stage, null, false,
    request.review_scope ?? request.reviewScope ?? null, request.review_kind ?? request.reviewKind ?? null, "full", null, true);
  return [
    `OCR code review: ${request.stage}/${request.phase_id ?? request.phaseId ?? "worktree"}.`,
    "Read the complete contracts/build-code.md, contracts/provider-protocol.md and manifest-declared lens skill bodies. Apply the actual stage's reviewer contract and the review focus below; the build-code contract contains both phase and terminal boundaries.",
    "Start with source.json, diff-index.json when present, review-instructions.md and full acceptance-criteria text. The complete diff content is in all manifest-declared per-file patch shards listed in diff-index.json; small packets instead contain changes.diff. Read the complete navigation first, then the relevant full patches and current implementation/consumer/test files according to real entry points, risk and changed interfaces. Do not blindly cat a cumulative diff or every historical/deleted body. Deleted and historical patches remain fully available by index reference and must be read when a concrete removal, consumer or security claim requires them. No diff section is omitted, summarized instead of supplied, or truncated; never infer a source line from a shard line. Do not replace required bodies with summaries or truncate contracts.",
    "When a changed file in the current diff also serves as a fixed reviewer body, its identical manifest entry serves both roles. Review the complete bytes as changed implementation source as well as reviewer instructions; neither role is omitted.",
    focus,
    "按根因合并重复 finding，保留真实消费者、后果和源码行证据。不可用≠空≠pass；缺少可用结果说明限制，不能当作没有问题。",
    "Return exactly one findings JSON. Code findings use packet-relative paths and real positive line numbers. Serious findings also include root_cause, evidence_kind and a verbatim source excerpt in backticks at the cited line or next two lines. Do not output verdict, stage completion or workflow permission.",
    "Read only listed packet files. Only Codex with verified native packet filesystem, tool and environment boundaries may use cat, sed or rg for declared packet paths; this is not general shell permission. Do not access parent directories, Git, network or host paths; do not write. Minimal runtime exceptions are for tool operation, not review material.",
    "Do not invoke Agent, subagent, child-agent, or other agent tools.",
    "Do not wait for or poll agents, sessions, or processes; do not invoke wait/poll tools.",
  ].join("\n");
}

function ocrProviderEvidenceProjection(evidence) {
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) return evidence;
  const current = evidence.runtime_current_materials;
  const diff = evidence.runtime_implementation_diff;
  return {
    ...(current && typeof current === "object" && !Array.isArray(current) ? {
      runtime_current_materials: Object.fromEntries(Object.entries(current).map(([name, value]) => [name, {
        bytes: Buffer.byteLength(String(value), "utf8"), sha256: sha256(String(value)),
      }])),
    } : {}),
    ...(typeof diff === "string" ? {
      runtime_implementation_diff: { bytes: Buffer.byteLength(diff, "utf8"), sha256: sha256(diff) },
    } : diff === undefined ? {} : { runtime_implementation_diff: diff }),
    ...Object.fromEntries(Object.entries(evidence).filter(([key]) => key !== "runtime_current_materials" && key !== "runtime_implementation_diff")),
  };
}

function writeOcrCurrentMaterialProjection(bundleRoot, projected, evidence) {
  const current = evidence?.runtime_current_materials;
  if (!current || typeof current !== "object" || Array.isArray(current)) return;
  const names = Object.keys(current).some((name) => name === "phases/index.md")
    ? ["decision-log.md", "spec.md", "phases/index.md"].filter((name) => Object.hasOwn(current, name))
    : Object.keys(current);
  // Post-cohort Phase bodies remain complete in the authenticated host
  // request, but they are not all provider context. The index and spec are
  // the navigation authority; a provider can use the diff/AC packet to choose
  // any Phase body it actually needs instead of dumping every Phase file.
  for (const name of names) {
    const value = current[name];
    if (typeof value !== "string" || name === "" || isAbsolute(name)
        || name.split("/").some((part) => !part || part === "." || part === "..")) {
      throw new Error("OCR authenticated current material contains an unsafe path or non-text value");
    }
    const path = `context/current-materials/${name}`;
    const bytes = Buffer.from(`${redactProviderHostPaths(value)}`, "utf8");
    const destination = join(bundleRoot, ...path.split("/"));
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, bytes, { flag: "wx", mode: 0o600 });
    projected.push({ path, bytes: bytes.length, sha256: sha256(bytes) });
  }
}

function projectOcrCodeReviewBundle(built, attachmentRoot, request, source) {
  const selected = built.manifest.filter(({ path }) => path !== "packet-plan.json" && path !== "manifest.json");
  const paths = new Set(selected.map(({ path }) => path));
  for (const path of ["contracts/build-code.md", "contracts/provider-protocol.md", "skills/simplicity-guard/SKILL.md", "skills/review/SKILL.md"]) {
    if (!paths.has(path)) throw new Error(`OCR packet is missing its required reviewer body: ${path}`);
  }
  if (!paths.has("review-instructions.md") || !paths.has("source.json")
      || ![...paths].some((path) => /^requirements\/acceptance_criteria\.(?:md|json)$/.test(path))
      || ![...paths].some((path) => path === "changes.diff" || /^diff-shards\/[^/]+\.diff$/.test(path))) {
    throw new Error("OCR packet is missing its instructions, current diff, or full acceptance criteria");
  }
  const bundleRoot = mkdtempSync(join(attachmentRoot, ".ocr-code-review-"));
  try {
    const projected = [];
    for (const entry of selected) {
      if (typeof entry.path !== "string" || isAbsolute(entry.path)
          || entry.path.split("/").some((part) => !part || part === "." || part === "..")) {
        throw new Error("OCR packet contains an invalid relative path");
      }
      const bytes = readFileSync(join(built.bundleRoot, entry.path));
      if (bytes.length !== entry.bytes || sha256(bytes) !== entry.sha256) {
        throw new Error(`OCR source packet changed before projection: ${entry.path}`);
      }
      const destination = join(bundleRoot, entry.path);
      mkdirSync(dirname(destination), { recursive: true });
      const projectedBytes = entry.path === "review-instructions.md"
        ? Buffer.from(bytes.toString("utf8").split("\n").filter((line,index)=>index<4 && !line.startsWith("Review stage ")).join("\n").replaceAll("`changes.diff`","`diff/changes.md`")+"\n"+ocrReviewInstructionsFor(request), "utf8") : bytes;
      if (projectedBytes === bytes) copyFileSync(join(built.bundleRoot, entry.path), destination);
      else writeFileSync(destination, projectedBytes);
      projected.push({ path: entry.path, bytes: projectedBytes.length, sha256: sha256(projectedBytes) });
    }
    // Capture only this selected diff's physical source files, never a tree.
    // Their submitted bytes, not a private Git snapshot, support reviewer lines.
    const diffText=readFileSync(source.diffPath,"utf8");
    const sourcePaths=new Set(), binarySourcePaths=new Set();
    for(const section of diffText.match(/^diff --git [\s\S]*?(?=^diff --git |$(?![\s\S]))/gm) ?? []){
      const line=section.split("\n",1)[0];
      const tokens=line.slice(11).match(/"(?:\\.|[^"\\])*"|\S+/g);
      if(tokens?.length!==2)throw new Error("OCR code diff contains an invalid Git header");
      const path=gitDiffPath(tokens[1]);sourcePaths.add(path);
      if(/^GIT binary patch$/m.test(section))binarySourcePaths.add(path);
    }
    const sourceRoot=source.sourceBytes ? null : realpathSync(source.sourceRoot);
    const includedSources=new Set(), nonTextArchives=[];
    for(const path of sourcePaths){
      if(isAbsolute(path)||path.split("/").some(x=>!x||x==="."||x===".."))throw new Error("OCR source path is unsafe");
      let raw;
      if(source.sourceBytes){
        if(!Object.hasOwn(source.sourceBytes,path))continue;
        raw=source.sourceBytes[path];
      }else{
      const target=join(sourceRoot,path);let named;
      try{let cursor=sourceRoot;for(const part of path.split("/")){cursor=join(cursor,part);const st=lstatSync(cursor);if(st.isSymbolicLink()||realpathSync(cursor)!==cursor)throw new Error(`OCR source path alias: ${path}`);}named=lstatSync(target);}
      catch(error){if(error.code==="ENOENT")continue;throw error;}
      if(!named.isFile()||named.nlink!==1)throw new Error(`OCR source is not a single-link regular file: ${path}`);
      const fd=openSync(target,fsConstants.O_RDONLY|fsConstants.O_NOFOLLOW);
      try{const st=fstatSync(fd);if(st.dev!==named.dev||st.ino!==named.ino||!st.isFile()||st.nlink!==1)throw new Error(`OCR source changed: ${path}`);raw=readFileSync(fd);}finally{closeSync(fd);}
      }
      let bytes;
      try{bytes=reviewMaterialBytes(path,raw);}
      catch(error){
        // A binary archive is not a text source body. Its complete Git binary
        // patch remains supplied; expose the missing text interpretation.
        if(error.code!=="MATERIAL_NOT_UTF8" || !/\.zip$/i.test(path)
            || !binarySourcePaths.has(path) || projected.some(entry=>entry.path===path))throw error;
        nonTextArchives.push({path,source_bytes:raw.length,source_sha256:sha256(raw),
          current_source_listed:false,current_source_ref:null,full_git_binary_diff_available:true,
          limitation:"non-UTF8 archive body is not a packet text source; no archive contents or pixel interpretation was performed"});
        continue;
      }
      includedSources.add(path);
      const existing=projected.find(entry=>entry.path===path);
      if(existing){
        // A changed reviewer body can be both source context and fixed control.
        // Reuse only the complete identical bytes, never replace either role.
        if(!readFileSync(join(bundleRoot,path)).equals(bytes))throw new Error(`OCR source path conflicts with packet control: ${path}`);
        continue;
      }
      const destination=join(bundleRoot,path);mkdirSync(dirname(destination),{recursive:true});writeFileSync(destination,bytes,{flag:"wx",mode:0o600});projected.push({path,bytes:bytes.length,sha256:sha256(bytes)});
    }
    if(nonTextArchives.length){
      const entry=projected.find(item=>item.path==="source.json");
      if(!entry)throw new Error("OCR packet source identity is unavailable");
      const path=join(bundleRoot,"source.json"),identity=JSON.parse(readFileSync(path,"utf8"));
      identity.non_text_archives=nonTextArchives;
      const bytes=reviewMaterialBytes("source.json",identity);
      writeFileSync(path,bytes);entry.bytes=bytes.length;entry.sha256=sha256(bytes);
    }
    const diffIndexEntry=projected.find(entry=>entry.path==="diff-index.json");
    if(diffIndexEntry){
      const indexPath=join(bundleRoot,"diff-index.json");
      const index=JSON.parse(readFileSync(indexPath,"utf8"));
      if(index.schema_version!=="wh-review-diff-index.v1"||!Array.isArray(index.changes))throw new Error("OCR diff index is invalid");
      for(const change of index.changes){
        change.current_source_listed=includedSources.has(change.path);
        change.current_source_ref=change.current_source_listed ? change.path : null;
      }
      const indexBytes=reviewMaterialBytes("diff-index.json",index);
      writeFileSync(indexPath,indexBytes);
      diffIndexEntry.bytes=indexBytes.length;
      diffIndexEntry.sha256=sha256(indexBytes);
    }
    if (request.authenticated_evidence !== undefined) {
      if (paths.has(AUTHENTICATED_EVIDENCE_PATH)) throw new Error("OCR source packet duplicated authenticated evidence");
      // The frozen request keeps the complete authenticated evidence for host
      // verification. Provider transport gets a bounded index instead: the
      // current material bytes are split into ordinary context files, while
      // execution records/outputs remain available behind the explicit
      // authenticated-evidence index. A single multi-megabyte JSON blob made
      // every provider dump unrelated material before it could review code.
      const providerEvidence = ocrProviderEvidenceProjection(request.authenticated_evidence);
      const evidenceBytes = authenticatedEvidenceBytes(providerEvidence);
      writeFileSync(join(bundleRoot, AUTHENTICATED_EVIDENCE_PATH), evidenceBytes, { flag: "wx", mode: 0o600 });
      projected.push({ path: AUTHENTICATED_EVIDENCE_PATH, bytes: evidenceBytes.length, sha256: sha256(evidenceBytes) });
      writeOcrCurrentMaterialProjection(bundleRoot, projected, request.authenticated_evidence);
    }
    const manifestText = canonicalMaterialManifest(projected);
    writeFileSync(join(bundleRoot, "manifest.json"), manifestText);
    return Object.freeze({
      bundleRoot, attachmentRoot, sourcePrefix: relative(attachmentRoot, bundleRoot).replaceAll("\\", "/"),
      materialId: sha256(Buffer.from(manifestText, "utf8")),
      manifest: Object.freeze(projected),
      files: Object.freeze([...projected.map(({ path }) => path), "manifest.json"]),
    });
  } catch (error) {
    rmSync(bundleRoot, { recursive: true, force: true });
    throw error;
  }
}

// The host's private service supplies a short-lived scope. Request/material
// JSON is never consulted for roots or authority. This checks structure and
// the authenticated primary binding; the host retains the human provenance.
function trustedReviewReadScope(context,request,value){
  if(value===undefined||value===null)return undefined;
  const invalid=message=>{throw Object.assign(new Error(`SOURCE_UNAVAILABLE: ${message}`),{code:'SOURCE_UNAVAILABLE'});};
  const pathSafe=path=>typeof path==='string'&&path.length>0&&!isAbsolute(path)&&!/[\\\0*?\[\]{}\x01-\x1f]/.test(path)&&!path.split('/').some(part=>!part||part==='.'||part==='..');
  const rootSafe=root=>typeof root==='string'&&isAbsolute(root)&&resolve(root)===root&&!/[\\\0*?\[\]{}]/.test(root);
  if(value.taskId!==context.task.identity.taskId||value.primaryRoot!==context.workspace.worktreeRoot||!Array.isArray(value.repositories)||value.repositories.length<1||value.repositories.length>2)invalid('scope task/workspace mismatch');
  const ids=new Set();
  const repositories=value.repositories.map(repo=>{
    if(!repo||!['wh','pb'].includes(repo.id)||ids.has(repo.id)||!rootSafe(repo.sourceRoot)||!rootSafe(repo.targetRepoRoot)||!GIT_OID.test(repo.baseCommit??'')||!GIT_OID.test(repo.expectedHead??'')||typeof repo.expectedBranch!=='string'||!repo.expectedBranch||!Array.isArray(repo.paths)||repo.paths.some(path=>!pathSafe(path))||new Set(repo.paths).size!==repo.paths.length)invalid('invalid exact repository scope');
    ids.add(repo.id);
    if(repo.id==='wh'&&(repo.sourceRoot!==context.workspace.worktreeRoot||repo.targetRepoRoot!==context.workspace.targetRepoRoot))invalid('primary repository mismatch');
    if(repo.id==='pb'&&(repo.sourceRoot===context.workspace.worktreeRoot||repo.targetRepoRoot!==repo.sourceRoot))invalid('secondary repository mismatch');
    return Object.freeze({...repo,paths:Object.freeze([...repo.paths])});
  });
  if(!ids.has('wh'))invalid('primary repository scope missing');
  if(!Array.isArray(value.evidenceFiles)||value.evidenceFiles.some(item=>!item||Object.keys(item).join()!=='ref'||!pathSafe(item.ref)||!/^quality\/(?:tests|evidence)\//.test(item.ref)))invalid('invalid exact evidence scope');
  if(!value.authorizationSource||typeof value.authorizationSource.confirmationRef!=='string'||!value.authorizationSource.confirmationRef||!Array.isArray(value.authorizationSource.materialRefs))invalid('scope provenance missing');
  return Object.freeze({...value,repositories:Object.freeze(repositories),evidenceFiles:Object.freeze(value.evidenceFiles.map(item=>Object.freeze({...item}))),taskRoot:context.task.taskPath});
}

function captureScopedReviewSource(context,request,scope,attachmentRoot,captureSource,changeScope){
  let selected=null,reconciliation=changeScope??null;
  if(request.stage==='build-code'&&(request.review_scope??request.reviewScope)==='phase'&&context.manifest.activation_cohort==='post'
      && (request.phase_id != null || (request.review_kind??request.reviewKind??null)!==null)){
    const index=context.artifacts.read('phases/index.md');
    const phases=Object.fromEntries(phaseFilesFromIndex(index).map(ref=>[ref,context.artifacts.read(ref)]));
    // A restricted read domain cannot be compared with the pre-crop range: report
    // the real reason instead of claiming a match, and never widen the read.
    const insufficient = scope.repositories.every(repo=>repo.paths.length===0);
    if (insufficient) reconciliation = Object.freeze({ status: 'unknown_change_scope',
      reason: '精确读域不足（approved read scope is empty）：只有声明内路径，裁剪前完整范围未取得', changed_paths: Object.freeze([]) });
    const parsed=validatePostPhaseContract({spec:context.artifacts.read('spec.md'),index,phases,reviewReadScope:scope,
      changeScope:reconciliation, phase_id:request.phase_id});
    const phase=parsed.facts?.phase_rows?.find(row=>row.id===request.phase_id);
    if(parsed.errors.some(error=>(phase&&error.startsWith(`${phase.path} unsafe Write set path:`))||(error.startsWith('phases/index.md:')&&error.includes(` ${request.phase_id} (`)&&error.includes('unsafe write set path:'))))throw new Error('SOURCE_UNAVAILABLE: Phase path outside approved read scope');
    selected=phase?.write_set;
    // A pointer card that fails by digest or a broken index row must not become
    // an empty read scope. A legal `none` read-only Phase carries no such error.
    const invalidEmpty=(phase?.write_set?.length??0)===0&&parsed.errors.some(error=>error.startsWith(`${phase?.path??''} `)&&/Write set pointer|Write set is missing|Write set none declaration is invalid|write set differs from Phase index/.test(error));
    if(!Array.isArray(selected)||invalidEmpty)throw new Error('MATERIAL_INCOMPLETE: current Phase write set is unavailable');
  }
  // Validate declarations before projecting or starting any repository capture.
  // Task-owned facts retain their existing exact material-reference reader.
  if(selected!==null){
    const declared=selected.map(path=>{
      const canonical=!isAbsolute(path)||resolve(path)===path;
      const matches=scope.repositories.filter(repo=>{
        if(!isAbsolute(path))return repo.id==='wh'&&repo.paths.includes(path);
        const rel=relative(repo.sourceRoot,path);
        return canonical&&rel&&!isAbsolute(rel)&&!rel.split('/').includes('..')&&repo.paths.includes(rel);
      });
      const fact=canonical&&isAbsolute(path)&&scope.evidenceFiles.some(({ref})=>path===resolve(scope.taskRoot,ref));
      return {matches,fact};
    });
    // An approved read domain that cannot cover a single declared Phase path is
    // an unavailable input, not a rejection: no comparison is possible at all
    // (stage-write-set-reconciliation「keeps insufficient read scope
    // unavailable」). The caller may report it as an unavailable fact. A domain
    // that covers some declared paths but not all is a real scope refusal and
    // stays an error.
    if(declared.length>0&&declared.every(item=>item.matches.length!==1&&!item.fact))
      throw Object.assign(new Error('SOURCE_UNAVAILABLE: approved read scope covers none of the declared Phase paths'),{code:'READ_DOMAIN_INSUFFICIENT'});
    for(const {matches,fact} of declared){
      if(matches.length!==1&&!fact)throw new Error('SOURCE_UNAVAILABLE: Phase path outside approved read scope');
      if(matches.length>1)throw new Error('SOURCE_UNAVAILABLE: Phase path has ambiguous approved repository scope');
    }
  }
  const captures=[];
  try{
    for(const repo of scope.repositories){
      const paths=[...new Set(selected===null ? repo.paths : selected.flatMap(path=>{
        if(!isAbsolute(path))return repo.id==='wh'&&repo.paths.includes(path) ? [path] : [];
        const rel=relative(repo.sourceRoot,path);return repo.paths.includes(rel) ? [rel] : [];
      }))];
      captures.push(captureSource({sourceRoot:repo.sourceRoot,targetRepoRoot:repo.targetRepoRoot,baselineCommit:repo.baseCommit,expectedHead:repo.expectedHead,expectedBranch:repo.expectedBranch,writeSet:paths,repositoryId:repo.id,secureRead:true,reviewDataRoot:attachmentRoot,includeDiff:true}));
    }
    const temporary=mkdtempSync(join(attachmentRoot,'review-source-'));
    try{
      for(const captured of captures){
        for(const changedPath of captured.changedPaths??[]){
          if(!changedPath.startsWith(`repos/${captured.repositoryId}/`))throw new Error('MATERIAL_INCOMPLETE: cross-repository capture requires repository-namespaced paths');
        }
      }
      const diffPath=join(temporary,'changes.diff'),diff=captures.map(source=>readFileSync(source.diffPath,'utf8')).join('');
      writeFileSync(diffPath,diff,{flag:'wx',mode:0o600});
      const primary=captures.find(source=>source.repositoryId==='wh');
      return {sourceRoot:scope.primaryRoot,capturedHead:primary.capturedHead,baseCommit:primary.baseCommit,diffPath,diffBytes:Buffer.byteLength(diff),changedPaths:captures.flatMap(source=>source.changedPaths??[]),sourceBytes:Object.assign({},...captures.map(source=>source.sourceBytes)),repositories:captures.map(source=>({id:source.repositoryId,source_root:source.sourceRoot,captured_head:source.capturedHead,baseline_commit:source.baseCommit,changed_paths:source.changedPaths,selected_paths:source.selectedPaths,coverage_limit:selected===null ? 'only exact scoped paths; other working-tree changes were not read or inventoried' : 'only current Phase declared and approved paths; other source content was not captured, read or inventoried'})),dispose(){for(const source of captures)source.dispose?.();rmSync(temporary,{recursive:true,force:true});}};
    }catch(error){rmSync(temporary,{recursive:true,force:true});throw error;}
  }catch(error){for(const source of captures)source.dispose?.();throw error;}
}

function phaseReviewSourceProjection(context, request, source, attachmentRoot, reviewReadScope, changeScope) {
  if (request.stage !== "build-code" || (request.review_kind ?? request.reviewKind ?? null) !== null || (request.review_scope ?? request.reviewScope) !== "phase"
      || context.manifest?.activation_cohort !== "post") return source;
  // A light implementation has no Phase contract: retain the captured whole
  // workspace (or explicitly trusted read scope) and report that it was not checked.
  if (request.phase_id == null) return Object.freeze({ ...source,
    contract_facts: Object.freeze({ contract_ok: null, contract_error_count: null,
      contract_errors: [], ac_coverage: null, fr_coverage: null, command_oracle_checks: null }),
  });
  const index = context.artifacts.read("phases/index.md");
  const phases = Object.fromEntries(phaseFilesFromIndex(index).map((ref) => [ref, context.artifacts.read(ref)]));
  const parsed = validatePostPhaseContract({ spec: context.artifacts.read("spec.md"), index, phases, reviewReadScope,
    require_new_feature: true, new_feature_context: newFeatureContextFor(context, context.artifacts.read("decision-log.md")),
    phase_id: request.phase_id, changeScope });
  const phase = parsed.facts?.phase_rows?.find((row) => row.id === request.phase_id);
  const invalidEmptyScope = phase?.write_set?.length === 0 && parsed.errors.some(error =>
    error.startsWith(`${phase.path} `) && /Write set is missing|Write set none declaration is invalid|unsafe Write set path:|write set differs from Phase index|must declare Phase /.test(error));
  if (!Array.isArray(phase?.write_set) || invalidEmptyScope) throw new Error("MATERIAL_INCOMPLETE: current Phase write set is unavailable");
  // C01 card05-phase-path-and-contract-facts「external Phase has no self-granted
  // default read authority」: without a host-approved scope the packet can only
  // cover this workspace, so a Phase card that names an external (absolute)
  // path would be reviewed on a silent subset. 5a7aab4d removed the write-set
  // path-safety check that used to refuse this by accident; the refusal is
  // stated here for exactly that case instead of widening the read.
  if (reviewReadScope === undefined && phase.write_set.some((path) => isAbsolute(path))) {
    throw new Error("SOURCE_UNAVAILABLE: external Phase path needs a host-approved read scope");
  }
  const selectedPaths=reviewReadScope ? phase.write_set.flatMap(path=>{
    if(!isAbsolute(path))return [`repos/wh/${path}`];
    const repo=reviewReadScope.repositories.find(repo=>repo.paths.includes(relative(repo.sourceRoot,path)));
    return repo ? [`repos/${repo.id}/${relative(repo.sourceRoot,path)}`] : [];
  }) : phase.write_set;
  const contractFacts = Object.freeze({ contract_ok: parsed.ok, contract_error_count: parsed.errors.length,
    contract_errors: parsed.errors, ac_coverage: parsed.facts?.ac_coverage ?? null,
    fr_coverage: parsed.facts?.fr_coverage ?? null, command_oracle_checks: parsed.facts?.command_oracle_checks ?? null,
    // The comparison comes from the pre-crop range, never from the cropped diff.
    write_set_reconciliation: parsed.facts?.write_set_reconciliation ?? null });
  // No comparable source means no crop: keep the unavailable fact, do not invent a diff.
  if (typeof source.diffPath !== "string") return Object.freeze({ ...source, contract_facts: contractFacts });
  const selected = compactReviewDiff(readFileSync(source.diffPath, "utf8"), { writeSet: selectedPaths }).diff;
  const diffPath = join(dirname(source.diffPath), `phase-${request.phase_id}.diff`);
  writeFileSync(diffPath, selected, { flag: "wx", mode: 0o600 });
  return Object.freeze({ ...source, diffPath, diffBytes: Buffer.byteLength(selected, "utf8"), contract_facts: contractFacts });
}

// P24: one build-code stage row per Phase. A read that names a Phase binds to
// that Phase's own row; a read with no Phase binds to the current row, which is
// the most recently written one (the cursor writer keeps it last).
function buildCodeStageRows(rows) {
  return rows.filter(row => row?.record_kind === "stage" && row.stage === "build-code");
}
function buildCodeRowForPhase(rows, phaseId) {
  return buildCodeStageRows(rows).find(row => row.phase_progress?.phase_id === phaseId) ?? null;
}

function phaseReviewDiffBase(context, request) {
  if (request.stage !== "build-code" || (request.review_kind ?? request.reviewKind ?? null) !== null || (request.review_scope ?? request.reviewScope) !== "phase") return null;
  const taskPath = context?.task?.taskPath;
  if (typeof taskPath !== "string") return null;
  try { lstatSync(join(taskPath, "facts.jsonl")); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
  const cursor = buildCodeRowForPhase(readTaskFacts(taskPath), request.phase_id)?.phase_progress;
  return cursor && typeof cursor.base_head === "string" && GIT_OID.test(cursor.base_head)
    ? cursor.base_head : null;
}

// A Phase projection needs a comparable pre-crop range. A restricted read
// domain or a missing Phase start is a named unavailable input, never a claim
// of "no differences"; terminal/document reviews pass nothing and stay unchanged.
function phaseReviewChangeScope(context, request, reviewReadScope, cursorDiffBase) {
  if (request.stage !== "build-code" || (request.review_kind ?? request.reviewKind ?? null) !== null
      || (request.review_scope ?? request.reviewScope) !== "phase" || context.manifest?.activation_cohort !== "post"
      || request.phase_id == null) return undefined;
  if (reviewReadScope) return Object.freeze({ status: "unknown_change_scope",
    reason: "受限读域：只有声明的批准路径，裁剪前完整范围未取得", changed_paths: Object.freeze([]) });
  if (cursorDiffBase === null) return Object.freeze({ status: "unknown_change_scope",
    reason: "缺当前 Phase 匹配的 base_head：不用任务起点或当前 HEAD 冒充 Phase 起点", changed_paths: Object.freeze([]) });
  return collectTaskChangeScope({ workspace: context.workspace, baseline: cursorDiffBase,
    taskId: context.task?.identity?.taskId });
}

// A Git collection failure in the same entry that must report the comparison
// yields an explicit unavailable source, not a fabricated empty diff: the
// packet keeps the real reason and no changed paths.
function unavailablePhaseReviewSource(context, changeScope, error) {
  return Object.freeze({
    sourceRoot: context.workspace?.worktreeRoot ?? null, capturedHead: null, baseCommit: null,
    changedPaths: Object.freeze([]), collection_error: String(error?.message ?? error),
    coverage_limit: "no source was collected; the current Phase range could not be compared",
    write_set_reconciliation: changeScope ?? null,
    dispose() {},
  });
}

export function prepareTaskBoundBuildCodeReviewBundle(context, request, {
  loadConfig = loadTrustedThirdReviewConfig,
  captureSource = captureReviewSource,
  buildMaterials = buildReviewMaterials,
  resolveReviewReadScope,
  reviewReadScope,
} = {}) {
  if (!isTaskBoundBuildCodeReviewRequest(request)) throw new TypeError("task-bound build-code review request required");
  const reviewScope = request.review_scope ?? request.reviewScope;
  const candidateExperiment = isNormalOcrCodeReviewRequest(request);
  if (candidateExperiment && reviewScope === "terminal") {
    validateVerifyAcceptanceSummary(request.materials?.acceptance_criteria);
  }
  // Bind the unique XDG/HOME owner path explicitly; the portable wh-review
  // loader keeps its documented HOME default for bare callers.
  const trusted = loadConfig({ hostConfigPath: workflowHubConfigPath(), requestedStage: request.stage, requestedTrack: request.review_track ?? request.reviewTrack ?? null,
    requestedReviewKind: request.review_kind ?? request.reviewKind ?? null });
  const cursorDiffBase = phaseReviewDiffBase(context, request);
  const scope=trustedReviewReadScope(context,request,typeof resolveReviewReadScope==='function' ? resolveReviewReadScope({task:context.task,workspace:context.workspace,stage:request.stage,phaseId:request.phase_id??null}) : reviewReadScope);
  const changeScope = phaseReviewChangeScope(context, request, scope, cursorDiffBase);
  let source;
  try {
    source = scope ? captureScopedReviewSource(context,request,scope,trusted.attachmentRoot,captureSource,changeScope) : captureSource({ workspace: context.workspace, reviewDataRoot: trusted.attachmentRoot,
      includeDiff: true, taskId: context.task.identity.taskId,
      ...(cursorDiffBase === null ? {} : { baselineCommit: cursorDiffBase }) });
  } catch (error) {
    // Only the same entry's own unavailable read domain degrades: a real source,
    // route or usage error still propagates with its own message.
    const message = String(error?.message ?? "");
    // C01 card05-phase-path-and-contract-facts「empty repositories reject
    // identity drift」/「selected symlink and traversal grant are rejected by
    // real owners」: a capture refusal (Git identity mismatch, symlink alias,
    // untrusted source) is the owner's authenticated answer and must keep its
    // own message — widening this to every SOURCE_UNAVAILABLE (84f76bd4) turned
    // those real rejections into a packet with no diff and surfaced "OCR packet
    // is missing its instructions, current diff, or full acceptance criteria"
    // instead of the real cause. What still degrades is a genuinely absent read
    // domain: a Git comparison failure, or an approved scope covering none of
    // the declared Phase paths.
    const collectionFailure = error?.code === "READ_DOMAIN_INSUFFICIENT"
      || /^Command failed: git\b/.test(message) || /not a git repository/.test(message);
    const unavailableReadDomain = changeScope?.status === "unknown_change_scope" && collectionFailure;
    if (!unavailableReadDomain) throw error;
    source = unavailablePhaseReviewSource(context, changeScope, error);
  }
  try {
    // With execution_files present, freeze the captured changed-file bytes once
    // and let S0 reconciliation, OCR projection and closure consume this same
    // snapshot. Alias/read failures fail closed with the existing named errors.
    if (typeof request.materials?.execution_files === "string" && request.materials.execution_files.trim() !== ""
        && Array.isArray(source.changedPaths) && typeof source.sourceRoot === "string"
        && !(source.sourceBytes && typeof source.sourceBytes === "object")) {
      const frozen = {};
      for (const ref of source.changedPaths) {
        let cursor = source.sourceRoot;
        let missing = false;
        try {
          for (const part of ref.split('/')) {
            cursor = join(cursor, part);
            const stat = lstatSync(cursor);
            if (stat.isSymbolicLink() || realpathSync(cursor) !== cursor) throw new Error(`OCR source path alias: ${ref}`);
          }
        } catch (error) {
          if (error.code === 'ENOENT') { missing = true; } else { throw error; }
        }
        if (missing) continue;
        const named = lstatSync(join(source.sourceRoot, ref));
        if (!named.isFile() || named.nlink !== 1) throw new Error(`OCR source is not a single-link regular file: ${ref}`);
        frozen[ref] = readFileSync(join(source.sourceRoot, ref));
      }
      source = { ...source, sourceBytes: frozen };
    }
    const changedPaths = reviewScope === 'terminal' ? source.changedPaths : undefined;
    const compacted = compactVerifyCodeMaterials(request.materials, { changedPaths });
    const selectedSource = phaseReviewSourceProjection(context, request, source, trusted.attachmentRoot,scope,changeScope);
    assertExecutionFilesS0Binding({ materials: request.materials, source: selectedSource, request });
    const built = buildMaterials({
      reviewDataRoot: trusted.attachmentRoot,
      attachmentRoot: trusted.attachmentRoot,
      source: selectedSource,
      task: context.task,
      taskId: context.task.identity.taskId,
      stage: request.stage,
      phaseId: request.phase_id ?? null,
      reviewTrack: request.review_track ?? request.reviewTrack ?? null,
      reviewScope,
      reviewKind: request.review_kind ?? request.reviewKind ?? null,
      ...(changedPaths === undefined ? {} : { changed_paths: compacted.changed_paths, dropped_materials: compacted.dropped_materials }),
      materials: {
        ...(compacted.materials ?? {}),
        // The fixed instruction is a runner-owned control file. Keep it out
        // of caller packet identity and inject it only after the authenticated
        // current-worktree bundle has been selected.
        review_instructions: reviewInstructionsFor(
          request.stage,
          request.review_track ?? request.reviewTrack ?? null,
          false,
          reviewScope,
          request.review_kind ?? request.reviewKind ?? null,
          "full",
          null,
          candidateExperiment,
        ),
      },
      candidateExperiment,
    });
    let packet;
    try {
      const manifest = built.deliveryManifest ?? built.manifest;
      // An empty delivery manifest is not a packet to project; the OCR body
      // contract is validated against the files the packet builder delivered.
      packet = candidateExperiment && Array.isArray(manifest) && manifest.length > 0
        ? projectOcrCodeReviewBundle({ ...built, manifest }, trusted.attachmentRoot, request, selectedSource)
        : built;
    } catch (error) {
      rmSync(built.bundleRoot, { recursive: true, force: true });
      throw error;
    }
    let disposed = false;
    return Object.freeze({
      ...packet,
      dispose() {
        if (disposed) return;
        if (packet !== built) rmSync(packet.bundleRoot, { recursive: true, force: true });
        rmSync(built.bundleRoot, { recursive: true, force: true });
        disposed = true;
      },
    });
  } finally {
    source.dispose?.();
  }
}

export function writeManagedStallDiagnostic(event, { stderr = process.stderr, now = Date.now() } = {}) {
  const minutes = Math.max(0, Math.floor((now - event.unchanged_since_ms) / 60000));
  stderr.write("审查仍在运行，不是失败；已 " + minutes + " 分钟无新进展。可以继续等待，或按 Ctrl-C 停止等待并收场（已返回的发现会保留）。\n");
}

function parseArgs(argv) {
  const [command, ...raw] = argv;
  const values = {};
  for (const item of raw) {
    const split = item.indexOf("=");
    if (!item.startsWith("--") || split < 3) throw new TypeError(`invalid argument: ${item}`);
    const key = item.slice(2, split);
    if (Object.hasOwn(values, key)) throw new TypeError(`duplicate argument: --${key}`);
    values[key] = item.slice(split + 1);
  }
  if (!new Set(["doctor", "status", "artifact", "review-record", "capture-tests", "run", "confirm", "authorize-operation"]).has(command)) {
    throw new TypeError("usage: stage-runtime.mjs <doctor|status|run|review|verify|confirm|authorize> --stage=<stage> --project=<project> --task=<task> [...]");
  }
  return { command, values };
}

function readTaskBoundInput(context, inputPath) {
  const taskRef=typeof inputPath==="string"&&/^quality\/(?:tests|evidence)\//.test(inputPath)&&!inputPath.split("/").includes("..");
  const path=taskRef ? resolve(context.task.taskPath,inputPath) : resolve(context.workspace.worktreeRoot,inputPath);
  return JSON.parse(readPlainInputFile(path,"review input"));
}

function readPlainInputFile(path,label,encoding="utf8") {
  const absolute=resolve(path);let cursor="/";
  for(const part of absolute.split("/").filter(Boolean)){cursor=join(cursor,part);const stat=lstatSync(cursor);if(stat.isSymbolicLink()||realpathSync(cursor)!==cursor)throw Object.assign(new Error(`${label} path alias`),{code:"TASK_PATH_ALIAS"});}
  const named=lstatSync(absolute);if(!named.isFile()||named.nlink!==1)throw Object.assign(new Error(`${label} must be a single-link regular file`),{code:"TASK_FILE_INVALID"});
  const fd=openSync(absolute,fsConstants.O_RDONLY|fsConstants.O_NOFOLLOW);
  try{const st=fstatSync(fd);if(st.dev!==named.dev||st.ino!==named.ino||!st.isFile()||st.nlink!==1)throw Object.assign(new Error(`${label} changed`),{code:"TASK_FILE_CHANGED"});return readFileSync(fd,encoding);}finally{closeSync(fd);}
}

async function observeReviewMaterials(bundle, observer, signal) {
  if (typeof observer !== "function") throw new TypeError("review materials observer must be a function");
  const manifest = [], members = new Map();
  for (const entry of bundle.manifest ?? []) {
    const path = entry?.path;
    if (typeof path !== "string" || isAbsolute(path) || /[\\\0]/.test(path)
        || path.split("/").some(part => !part || part === "." || part === "..")
        || members.has(path) || !Number.isSafeInteger(entry.bytes) || entry.bytes < 0
        || typeof entry.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
      throw Object.assign(new Error("review materials manifest is invalid or ambiguous"), { code: "MATERIAL_INCOMPLETE" });
    }
    const member = Object.freeze({ path, bytes: entry.bytes, sha256: entry.sha256 });
    members.set(path, member);
    manifest.push(member);
  }
  let active = true;
  const readMaterial = path => {
    if (!active) throw new Error("review materials observation has ended");
    const member = members.get(path);
    if (!member) throw new Error("review material is not a manifest member");
    const bytes = readPlainInputFile(join(bundle.bundleRoot, path), "review material", null);
    if (bytes.length !== member.bytes || sha256(bytes) !== member.sha256) {
      throw Object.assign(new Error("review material changed from its manifest"), { code: "MATERIAL_INCOMPLETE" });
    }
    return bytes;
  };
  const cancelled = () => Object.assign(new Error("review cancelled during material observation"), { code: "REVIEW_CANCELLED", dispatch_state: "blocked_before_dispatch" });
  let onAbort;
  try {
    if (signal?.aborted) throw cancelled();
    const aborted = signal ? new Promise((_, reject) => {
      onAbort = () => { active = false; reject(cancelled()); };
      signal.addEventListener("abort", onAbort, { once: true });
    }) : null;
    // This observer can read authenticated members only. Its return value never
    // supplies a review result or replaces the configured execution route. The
    // signal lets cooperative observers stop; revocation also bounds observers
    // that never settle. Late completion cannot reopen the reader or dispatch.
    const observing = Promise.resolve().then(() => {
      if (signal?.aborted) throw cancelled();
      return observer(Object.freeze({ materialId: bundle.materialId, manifest: Object.freeze(manifest), readMaterial }), Object.freeze({ signal }));
    });
    await (aborted ? Promise.race([observing, aborted]) : observing);
  } finally {
    active = false;
    if (onAbort) signal.removeEventListener("abort", onAbort);
  }
}

// Public review --action=record callers may pass execution_files only as one
// top-level {ref, sha256} descriptor. The resolver turns it into internal text
// for the runner; rejecting any other raw shape here closes the public bypass
// without changing the internal resolved-text preflight or provider records.
function assertRawExecutionFilesDescriptor(request) {
  const materials = request?.materials;
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) return;
  if (!Object.hasOwn(materials, "execution_files")) return;
  const value = materials.execution_files;
  const fail = (reason) => {
    throw Object.assign(new TypeError(`MATERIAL_INCOMPLETE: execution_files ${reason}`), { code: "MATERIAL_INCOMPLETE" });
  };
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) {
    fail("must be a single top-level {ref, sha256} object");
  }
  const keys = Object.keys(value);
  if (keys.length !== 2 || !Object.hasOwn(value, "ref") || !Object.hasOwn(value, "sha256")) {
    fail("must have exactly the top-level ref and sha256 keys");
  }
  if (typeof value.ref !== "string" || value.ref.trim() === "" || isAbsolute(value.ref)
      || value.ref.includes("\\") || value.ref.includes("\0")
      || value.ref.split("/").some((part) => !part || part === "." || part === "..")) {
    fail("ref must be a relative POSIX path with no empty, dot or parent segment");
  }
  if (typeof value.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(value.sha256)) {
    fail("sha256 must be a 64-character lowercase hex digest");
  }
}

// The execution result is only evidence for the review when it names the same
// frozen S0 the reviewer is about to receive. The check is owned by the
// build-code surface and by the execution_files consumer, never by a caller's
// `surface` label. It compares the result's S0 identity with the captured
// change set, base/head commits, optional declared diff and the frozen source
// bytes (or the captured change scope when no frozen byte map exists).
function assertExecutionFilesS0Binding({ materials, source, request }) {
  if (request?.stage !== "build-code") return;
  const value = materials?.execution_files;
  if (typeof value !== "string" || value.trim() === "") return;
  const fail = (reason, cause) => {
    throw Object.assign(new TypeError(`MATERIAL_INCOMPLETE: execution_files ${reason}`), { code: "MATERIAL_INCOMPLETE", ...(cause ? { cause } : {}) });
  };
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    fail("must include a JSON frozen S0 identity (fixed_s0/frozen_s0)");
  }
  const s0 = parsed?.fixed_s0 ?? parsed?.frozen_s0 ?? parsed?.s0 ?? parsed?.S0 ?? null;
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0)) {
    fail("must include a frozen S0 identity (fixed_s0/frozen_s0)");
  }
  const fileHashes = s0.file_sha256;
  if (!fileHashes || typeof fileHashes !== "object" || Array.isArray(fileHashes)) {
    fail("S0 identity must carry a file_sha256 object");
  }
  const changedPaths = Array.isArray(source?.changedPaths) ? source.changedPaths : null;
  if (changedPaths === null) fail("current review change set is unavailable");
  const repoIds = new Set(Array.isArray(source?.repositories) ? source.repositories.map((repo) => repo.id) : []);
  const checkRepoIdentity = (ref) => {
    if (typeof ref !== "string" || ref === "") return false;
    if (ref.startsWith("repos/")) {
      const id = ref.slice("repos/".length).split("/")[0];
      return id !== "" && repoIds.has(id);
    }
    return true;
  };
  const changed = new Set(changedPaths);
  if (changed.size === 0) fail("current review change set is empty; S0 cannot be reconciled");
  if (Array.isArray(materials?.changed_files)) {
    for (const ref of materials.changed_files) {
      if (!checkRepoIdentity(ref) || !changed.has(ref)) fail(`declared changed_files contains a path outside the captured change set or its repository scope: ${String(ref)}`);
    }
  }
  const frozen = source?.sourceBytes && typeof source.sourceBytes === "object" ? source.sourceBytes : null;
  if (frozen === null) fail("frozen source bytes are unavailable for S0 reconciliation");
  const frozenByPath = new Map(Object.entries(frozen));
  const capturedDeleted = new Set([...changed].filter((ref) => !frozenByPath.has(ref)));
  const deletedDeclared = Array.isArray(s0.deleted_files) ? s0.deleted_files : [];
  for (const ref of deletedDeclared) if (!checkRepoIdentity(ref)) fail(`S0 deleted_files names a path outside the captured repository scope: ${String(ref)}`);
  const deleted = new Set(deletedDeclared);
  const hashMap = new Map();
  for (const [ref, expected] of Object.entries(fileHashes)) {
    if (!checkRepoIdentity(ref)) fail(`S0 file_sha256 names a path outside the captured repository scope: ${String(ref)}`);
    if (typeof expected !== "string" || !/^[a-f0-9]{64}$/.test(expected)) fail(`S0 hash is invalid for ${String(ref)}`);
    if (hashMap.has(ref)) fail(`S0 lists a duplicate file identity for ${ref}`);
    hashMap.set(ref, expected);
  }
  const sameSet = (left, right) => left.size === right.size && [...left].every((item) => right.has(item));
  const expectedHashes = new Set([...changed].filter((ref) => !capturedDeleted.has(ref)));
  if (!sameSet(new Set(hashMap.keys()), expectedHashes)) {
    fail(`S0 file_sha256 must cover exactly the captured non-deleted changed files (S0=${[...hashMap.keys()].sort().join(",")}; expected=${[...expectedHashes].sort().join(",")})`);
  }
  if (!sameSet(deleted, capturedDeleted)) {
    fail(`S0 deleted_files differs from the captured deleted set (S0=${[...deleted].sort().join(",")}; captured=${[...capturedDeleted].sort().join(",")})`);
  }
  for (const list of [s0.files, s0.changed_files]) {
    if (!Array.isArray(list)) continue;
    if (!list.every(checkRepoIdentity) || !sameSet(new Set(list), changed)) fail("S0 declared file list differs from the current review changed set");
  }
  if (Array.isArray(source?.repositories) && source.repositories.length > 1) {
    if (!s0.repositories || typeof s0.repositories !== "object" || Array.isArray(s0.repositories)) {
      fail("multi-repository review requires per-repository head/base identity in S0");
    }
    for (const id of Object.keys(s0.repositories)) if (!repoIds.has(id)) fail(`S0 names an unknown repository ${id}`);
    for (const repo of source.repositories) {
      const declared = s0.repositories[repo.id];
      if (!declared || declared.head_commit !== repo.captured_head || declared.base_commit !== repo.baseline_commit) {
        fail(`S0 per-repository identity differs for ${repo.id}`);
      }
    }
  }
  const s0Head = s0.head_commit ?? s0.commit ?? s0.commit_sha ?? s0.fixed_commit ?? null;
  const s0Base = s0.base_commit ?? s0.baseline_commit ?? s0.base ?? null;
  if (typeof s0Head !== "string" || s0Head === "") fail("S0 identity has no head commit");
  if (source?.capturedHead !== s0Head) fail("S0 head commit differs from the captured review source");
  if (typeof s0Base !== "string" || s0Base === "") fail("S0 identity has no baseline commit");
  if (source?.baseCommit !== s0Base) fail("S0 baseline commit differs from the captured review source");
  const declaredDiff = s0.diff_identity?.sha256 ?? s0.diff_sha256 ?? null;
  if (declaredDiff !== null) {
    if (typeof declaredDiff !== "string" || !/^[a-f0-9]{64}$/.test(declaredDiff)) fail("S0 diff identity is invalid");
    if (typeof source?.diffPath !== "string" || !existsSync(source.diffPath)) fail("captured review diff is unavailable");
    const actualDiff = createHash("sha256").update(readFileSync(source.diffPath)).digest("hex");
    if (actualDiff !== declaredDiff) fail("S0 diff identity differs from the captured review diff");
  }
  for (const ref of deleted) {
    const owner = typeof ref === "string" && ref.startsWith("repos/")
      ? source?.repositories?.find((repo) => ref.startsWith(`repos/${repo.id}/`))
      : undefined;
    const diskPath = owner && typeof owner.source_root === "string"
      ? join(owner.source_root, ref.slice(`repos/${owner.id}/`.length))
      : join(source?.sourceRoot ?? "", ref);
    if (frozenByPath.has(ref) || existsSync(diskPath)) {
      fail(`S0 deleted_files lists a file that still exists in the review snapshot: ${ref}`);
    }
  }
  for (const [ref, expected] of hashMap) {
    if (frozen !== null) {
      const bytes = frozenByPath.get(ref);
      if (bytes === undefined) fail(`S0 file is outside the frozen approved snapshot: ${ref}`);
      const observed = createHash("sha256").update(bytes).digest("hex");
      if (observed !== expected) fail(`S0 hash does not match the frozen captured bytes for ${ref}`);
      continue;
    }
    // Plain capture without a frozen byte map may only read paths in the
    // captured change scope; an out-of-scope path is never re-read.
    if (!changed.has(ref)) fail(`S0 file is outside the captured change set: ${ref}`);
    try {
      readScopedReviewMaterial({ sourceRoot: source.sourceRoot, ref, sha256: expected });
    } catch (error) {
      fail(`S0 does not match the current captured code snapshot for ${ref}: ${error.message}`, error);
    }
  }
}

function resolveMaterialRefs(context, materials, reviewReadScope) {
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) return materials;
  return Object.fromEntries(Object.entries(materials).map(([key, value]) => {
    if (!value || typeof value !== "object" || Array.isArray(value)
        || (!Object.hasOwn(value, "ref") && !Object.hasOwn(value, "sha256"))) return [key, value];
    try {
      if (Object.keys(value).sort().join("\0") !== "ref\0sha256"
          || typeof value.ref !== "string" || isAbsolute(value.ref)
          || value.ref.includes("\\") || value.ref.includes("\0")
          || value.ref.split("/").some(part => !part || part === "." || part === "..")
          || typeof value.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(value.sha256)) {
        throw new Error("material reference requires a relative ref and sha256");
      }
      const root = /^quality\/(?:tests|evidence)\//.test(value.ref)
        ? context.task.taskPath : context.workspace.worktreeRoot;
      if(reviewReadScope){
        if(root===context.task.taskPath&&!reviewReadScope.evidenceFiles.some(item=>item.ref===value.ref))throw new Error('material ref is outside approved evidence scope');
        if(root===context.workspace.worktreeRoot){
          const wh=reviewReadScope.repositories.find(repo=>repo.id==='wh');
          const granted=wh.paths.includes(value.ref)||reviewReadScope.authorizationSource.materialRefs.some(ref=>{
            if(typeof ref!=='string'||ref.includes('\\')||ref.includes('\0'))return false;
            const within=isAbsolute(ref)?relative(wh.sourceRoot,ref):ref;
            return within===value.ref;
          });
          if(!granted)throw new Error('material ref is outside approved workspace scope');
        }
        return [key,readScopedReviewMaterial({sourceRoot:root,ref:value.ref,sha256:value.sha256})];
      }
      const path = resolve(root, value.ref);
      const within = relative(resolve(root), path);
      if (!within || isAbsolute(within) || within.split(/[\\/]/).includes("..")) throw new Error("material reference escapes its root");
      // A private Node worker can bind each opened directory to its kernel cwd.
      // Absolute path checks alone cannot prevent parent-directory ABA races.
      const worker = `// CARD09_MATERIAL_CWD_READER
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const input = JSON.parse(fs.readFileSync(0, "utf8")), held = [];
const same = (a, b) => a.dev === b.dev && a.ino === b.ino;
const directoryFlags = fs.constants.O_RDONLY | fs.constants.O_DIRECTORY | fs.constants.O_NOFOLLOW;
function verifyCwd(expected, fd) {
  const current = fs.statSync("."), opened = fs.fstatSync(fd);
  if (!current.isDirectory() || !opened.isDirectory() || !same(current, opened)
      || process.cwd() !== expected) throw new Error("material ancestor changed");
}
try {
  if (!Number.isInteger(fs.constants.O_DIRECTORY) || !Number.isInteger(fs.constants.O_NOFOLLOW)) throw new Error("directory binding unsupported");
  let expected = input.root, directory = 3;
  verifyCwd(expected, directory);
  const parts = input.ref.split("/"), leaf = parts.pop();
  for (const part of parts) {
    const next = fs.openSync(part, directoryFlags); held.push(next);
    process.chdir(part); expected = path.join(expected, part);
    verifyCwd(expected, next); directory = next;
  }
  verifyCwd(expected, directory);
  const fd = fs.openSync(leaf, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK); held.push(fd);
  const before = fs.fstatSync(fd);
  if (!before.isFile() || before.nlink !== 1) throw new Error("material must be a single-link regular file");
  const bytes = fs.readFileSync(fd), after = fs.fstatSync(fd);
  if (!after.isFile() || after.nlink !== 1 || !same(before, after)) throw new Error("material file changed");
  verifyCwd(expected, directory);
  if (createHash("sha256").update(bytes).digest("hex") !== input.sha256) throw new Error("material reference sha256 mismatch");
  if (!Buffer.from(bytes.toString("utf8"), "utf8").equals(bytes)) throw new Error("material must contain valid UTF-8");
  process.stdout.write(bytes);
} catch (error) { process.stderr.write(String(error.message)); process.exitCode = 2; }
finally { for (const fd of held.reverse()) fs.closeSync(fd); }
`;
      const named = lstatSync(root);
      if (!named.isDirectory() || named.isSymbolicLink() || realpathSync(root) !== root) throw new Error("material root alias");
      const rootFd = openSync(root, fsConstants.O_RDONLY | fsConstants.O_DIRECTORY | fsConstants.O_NOFOLLOW);
      try {
        const opened = fstatSync(rootFd);
        if (!opened.isDirectory() || opened.dev !== named.dev || opened.ino !== named.ino) throw new Error("material root changed");
        const result = process.getBuiltinModule("node:child_process").spawnSync(process.execPath, ["--input-type=module", "-e", worker], {
          cwd: root, env: {}, input: JSON.stringify({ root, ref: value.ref, sha256: value.sha256 }),
          stdio: ["pipe", "pipe", "pipe", rootFd], maxBuffer: Infinity,
        });
        if (result.error) throw result.error;
        if (result.status !== 0 || result.signal) throw new Error(String(result.stderr || "material reader failed"));
        if (sha256(result.stdout) !== value.sha256) throw new Error("material reader output changed");
        return [key, result.stdout.toString("utf8")];
      } finally { closeSync(rootFd); }
    } catch (cause) {
      throw Object.assign(new Error(`material ${key}: ${cause.message}`, { cause }), { code: "TASK_FILE_INVALID" });
    }
  }));
}


export function phaseProgressTargetExists(cursor, materials) {
  if (!cursor || typeof cursor !== "object" || !materials || typeof materials !== "object") return false;
  const ref = phaseFilesFromIndex(materials["phases/index.md"]).find(path => path.match(/^phases\/(P[1-9][0-9]*)(?:-|\.md$)/)?.[1] === cursor.phase_id);
  if (!ref || typeof materials[ref] !== "string") return false;
  // Bare legacy T headings remain locators without the outcome required by the full contract.
  return phaseTaskCards(materials[ref]).some(({ taskId, heading }) => taskId
    ? taskId === cursor.task_id
    : /^T[0-9]{3,}$/.test(heading) && heading === cursor.task_id);
}

export function derivePhaseProgressStatus({ cursor = null, currentPhasesHead = null } = {}) {
  if (cursor === null) return null;
  const current = GIT_OID.test(currentPhasesHead ?? "") && cursor.phases_head === currentPhasesHead;
  return Object.freeze({
    freshness: current ? "current" : "stale",
    cursor: Object.freeze({
      phase_id: cursor.phase_id, task_id: cursor.task_id,
      ...(cursor.phases_head === undefined ? {} : { phases_head: cursor.phases_head }),
      ...(cursor.base_head === undefined ? {} : { base_head: cursor.base_head }),
      recorded_at: cursor.recorded_at,
    }),
    ...(current ? {} : { reason: "phases_head_mismatch" }),
  });
}

export function projectStageExecutionOutcome(stage, outcomes, taskRows = []) {
  const outcome = outcomes?.[stage] ?? {
    status: "unavailable", blocking: false, attempt_count: 0, completed_attempt_count: 0, refs: [], diagnostic: null,
  };
  const buildCodeRows = stage === "build-code" ? taskRows.filter((row) =>
    row?.record_kind === "stage" && row.stage === "build-code") : [];
  // Readiness carries an ordinary fact reference on the same cursor source;
  // that extension never turns the cursor into a stage-end result.
  const cursorOnly = buildCodeRows.length > 0 && buildCodeRows.every((row) =>
    row.source === PHASE_PROGRESS_ONLY_SOURCE
    || row.source?.startsWith(`${PHASE_PROGRESS_ONLY_SOURCE}${READINESS_SOURCE_MARKER}`));
  if (!cursorOnly) return outcome;
  return Object.freeze({
    status: "unavailable",
    blocking: false,
    attempt_count: 0,
    completed_attempt_count: 0,
    refs: Object.freeze([]),
    diagnostic: Object.freeze({
      kind: "unavailable",
      code: "phase_progress_cursor_only",
      reason: "facts.jsonl contains a resume cursor but no build-code stage-end result",
      refs: Object.freeze([]),
    }),
  });
}

function currentPostPhaseMaterialState(context) {
  if ((context.manifest?.activation_cohort ?? "pre") !== "post") {
    throw new Error("phase_progress requires a post-cohort task with indexed Phase files");
  }
  if (!context.artifacts) throw new Error("phase_progress requires readable current post-cohort materials");
  const materials = {};
  for (const file of ["decision-log.md", "spec.md", "phases/index.md"]) materials[file] = context.artifacts.read(file);
  const materialFiles = materialFilesForCohort("post", materials);
  for (const file of materialFiles) if (!(file in materials)) materials[file] = context.artifacts.read(file);
  const missing = materialFiles.filter((file) => typeof materials[file] !== "string" || materials[file].trim() === "");
  if (missing.length) throw new Error(`phase_progress current materials are missing: ${missing.join(", ")}`);
  return Object.freeze({
    materials: Object.freeze(materials),
    materialFiles,
    phasesHead: currentPhaseMaterialsHead(context),
  });
}

function currentPhaseMaterialsHead(context) {
  const prefix = `specs/${context.identity.taskId}`;
  const head = execFileSync("git", ["log", "-1", "--format=%H", "--", `${prefix}/spec.md`, `${prefix}/phases/`], {
    cwd: context.workspace.worktreeRoot, env: gitMetadataEnvironment(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  return GIT_OID.test(head) ? head : null;
}

// The one assembly point of the capture-settlement module: build the read
// adapter and the usecase here, then hand the capture owner's write port to the
// usecase on every run. No judgment, no path check and no receipt write lives
// in this function; it only chooses the implementations.
function captureOutputSettlement(input, recordDir) {
  const port = createReceiptFilePort({ recordDir });
  const usecase = createSettleCaptureOutput({ port });
  return {
    resolveOutputRef: (observed, publisher) => usecase.settle({
      observed, outputRef: input.output_ref, receiptRef: input.receipt_ref, publisher,
    }),
  };
}

export { environmentFingerprint, workspaceIdentity, pendingSummary };

function gitCaptureBytes(cwd, argv) {
  return execFileSync("git", argv, { cwd, env: gitMetadataEnvironment(), stdio: ["ignore", "pipe", "pipe"], maxBuffer: 256 * 1024 * 1024 });
}

function taskRelative(taskPath, path) {
  if (typeof path !== "string" || !isAbsolute(path)) return null;
  const rel = relative(taskPath, path);
  return rel && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel) ? rel.split(sep).join("/") : null;
}

// Only the three current material files and the indexed Phase files are bound;
// a malformed index binds no Phase bytes rather than inventing a file list.
function gateMaterials(context) {
  const read = (file) => {
    try { return context.artifacts.read(file); }
    catch (error) { if (error.code === "ENOENT") return null; throw error; }
  };
  const spec = read("spec.md"), index = read("phases/index.md"), phases = {};
  if (index !== null) {
    let names = [];
    try { names = phaseFilesFromIndex(index); } catch { names = []; }
    for (const file of names) { const body = read(file); if (body !== null) phases[file] = body; }
  }
  return { spec, index, phases };
}

// One ordinary gate-results original per real capture. It binds the actual
// argv/exit, the output bytes and receipt, the implementation diff, the
// current material fingerprint and the environment, without a second ledger.
export function buildGateResultArtifact({ taskId, taskPath, worktreeRoot, receipt, materials, phaseId = null, now = new Date().toISOString() }) {
  if (typeof taskId !== "string" || !taskId) throw new TypeError("gate result requires the current task id");
  if (!receipt || typeof receipt !== "object") throw new TypeError("gate result requires the actual capture receipt");
  if (typeof receipt.output_ref !== "string") throw new Error("gate result requires the captured output original");
  const output = readFileSync(receipt.output_ref);
  const head = String(gitCaptureBytes(worktreeRoot, ["rev-parse", "--verify", "HEAD^{commit}"])).trim();
  const manifest = JSON.parse(readFileSync(join(taskPath, "task.json"), "utf8"));
  let baseline = null, committedDiff = Buffer.alloc(0);
  if (GIT_OID.test(manifest.baseline_commit ?? "")) {
    try { gitCaptureBytes(worktreeRoot, ["cat-file", "-e", `${manifest.baseline_commit}^{commit}`]); baseline = manifest.baseline_commit; }
    catch { baseline = null; }
  }
  if (baseline !== null) committedDiff = gitCaptureBytes(worktreeRoot, ["diff", "--no-ext-diff", "--no-textconv", "--binary", `${baseline}..${head}`]);
  const worktreeDiff = gitCaptureBytes(worktreeRoot, ["diff", "--no-ext-diff", "--no-textconv", "--binary", "HEAD", "--"]);
  const untrackedHash = createHash("sha256");
  for (const name of gitCaptureBytes(worktreeRoot, ["ls-files", "--others", "--exclude-standard", "-z"]).toString("utf8").split("\0").filter(Boolean).sort()) {
    untrackedHash.update(name); untrackedHash.update("\0");
    try { const bytes = readFileSync(join(worktreeRoot, name)); untrackedHash.update(`${bytes.length}\0${sha256(bytes)}`); }
    catch (error) { if (error.code !== "ENOENT") throw error; untrackedHash.update("absent"); }
    untrackedHash.update("\0");
  }
  const pending = pendingSummary({ worktreeRoot });
  if (pending === null) throw new Error("gate result requires the current task worktree for its pending implementation summary");
  const workspace = workspaceIdentity({ worktreeRoot });
  const spec = materials?.spec ?? null, index = materials?.index ?? null, phases = materials?.phases ?? {};
  // Which declared Phase gate this capture actually is. A capture of any other
  // command records no identity, so it can never be read back as the delivery
  // gate or replace a red declared gate.
  const gateIdentity = gateIdentityFromCapture({ phases, command: { argv: receipt.argv }, phaseId });
  return {
    schema_version: "gate-results.v1",
    gate_identity: gateIdentity.identity,
    gate_unbound: gateIdentity.unbound,
    gate_unwrap_depth: gateIdentity.depth,
    capture_route: "verify:execute",
    capture_surface: "stage-runtime verify --action=execute (capture-tests)",
    task_id: taskId,
    stage: "build-code",
    command: JSON.stringify(receipt.argv ?? []),
    argv: [...(receipt.argv ?? [])],
    exit_code: Number.isInteger(receipt.exit_code) ? receipt.exit_code : null,
    cancelled: receipt.cancelled === true,
    timed_out: receipt.timed_out === true,
    error: receipt.error ? { code: receipt.error.code ?? null, message: receipt.error.message ?? null } : null,
    output_ref: taskRelative(taskPath, receipt.output_ref) ?? receipt.output_ref,
    output_sha256: sha256(output),
    output_bytes: output.length,
    receipt_ref: taskRelative(taskPath, receipt.receipt_ref) ?? receipt.receipt_ref ?? null,
    receipt_sha256: typeof receipt.receipt_ref === "string" ? sha256(readFileSync(receipt.receipt_ref)) : null,
    started_at: receipt.started_at ?? null,
    ended_at: receipt.ended_at ?? null,
    cwd: worktreeRoot,
    head, baseline,
    diff_sha256: baseline === null ? null : sha256(committedDiff),
    pending,
    pending_digest: pending.digest,
    implementation_sha256: sha256(JSON.stringify({ baseline, head, committed: baseline === null ? null : sha256(committedDiff), pending: pending.digest })),
    worktree_diff_sha256: sha256(worktreeDiff),
    untracked_sha256: untrackedHash.digest("hex"),
    material_sha256: materialFingerprint({ spec: spec ?? "", index: index ?? "", phases }),
    material_missing: [...(spec === null ? ["spec.md"] : []), ...(index === null ? ["phases/index.md"] : [])],
    material_files: [...(spec === null ? [] : ["spec.md"]), ...(index === null ? [] : ["phases/index.md"]), ...Object.keys(phases)],
    environment: { platform: process.platform, arch: process.arch, node: process.version, node_major: process.versions.node.split(".")[0], graphify: graphifyIdentity() },
    environment_sha256: environmentFingerprint(),
    workspace,
    workspace_sha256: workspace.sha256,
    created_at: now,
  };
}

// The reader stays read-only. The authenticated capture owns the immutable
// source snapshot, shared across steps by digest. Its command output remains
// the requested section, and the receipt continues to name those exact bytes.
async function archiveStepSource(context, stage, captured) {
  const { argv, cwd, exit_code: exit } = captured;
  if (exit !== 0 || !Array.isArray(argv) || !argv.some(arg => arg.startsWith("--read-step-skill="))
      || !/^node(?:\.exe)?$/.test(basename(argv[0]))
      || resolve(cwd, argv[1]) !== join(WORKFLOW_ROOT, "tools/cli/check-stage-steps.mjs")) return null;
  const task = context.task;
  const ref = relative(task.taskPath, resolve(task.taskPath, captured.output_ref)).split(sep).join("/");
  if (!ref.startsWith("quality/tests/")) throw new Error("step read output outside task captures");
  const { event, section } = JSON.parse(task.readRecord(ref));
  if (event?.stage !== stage || !argv.includes(`--step=${event.step}`)
      || !argv.some(arg => arg.startsWith("--task-path=") && realpathSync(arg.slice("--task-path=".length)) === realpathSync(task.taskPath)) || !section?.anchor
      || !(argv.includes(`--read-step-skill=${event.skill_path}#${section.anchor}`)
        || argv.includes(`--read-step-skill=${event.skill_path}`))) {
    throw new Error("step read identity differs from the captured command");
  }
  const original = installedSkillBytes(WORKFLOW_ROOT, event.skill_path);
  if (original.length !== event.bytes || sha256(original) !== event.sha256) {
    throw new Error(`step source changed during capture: ${event.skill_path}`);
  }
  const snapshot = `quality/evidence/step-skills/${event.sha256}.md`;
  await task.createRecord(snapshot, original);
  return snapshot;
}

async function recordBuildCodeCommandEvidence(context, receipt) {
  return withLock(context.task.taskPath, "workflowhub-build-code-row", async () => {
    const current = currentBuildCodeStageRow(readTaskFacts(context.task.taskPath));
    const prior = current ? Object.fromEntries([...STAGE_ROW_KEYS, "phase_progress"].filter(key => Object.hasOwn(current, key)).map(key => [key, current[key]])) : {};
    const evidence = [...(current?.evidence?.value ?? [])];
    if (Number.isInteger(receipt.exit_code)) {
      const signature = receipt.cancelled ? `cancelled: ${receipt.cancellation_reason ?? receipt.signal ?? "reason unavailable"}`
        : receipt.timed_out ? "timed out" : receipt.error ? `${receipt.error.code}: ${receipt.error.message}`
          : receipt.exit_code === 0 ? "exit 0; no failing assertion" : `exit ${receipt.exit_code}; output: ${receipt.output_ref}`;
      evidence.push({ command: JSON.stringify(receipt.argv), exit_code: receipt.exit_code,
        failure_signature: receipt.output_disposition && !signature.includes(receipt.output_disposition)
          ? `${signature}; ${receipt.output_disposition}` : signature });
    }
    // The gate original is the only additional pointer; the evidence entry
    // keeps its exact three ordinary fact keys. A failed binding is named in
    // the source so the claim reader rejects the declaration instead of
    // treating a missing marker as "no contract required".
    let gateMarker;
    try {
      const artifact = buildGateResultArtifact({ taskId: context.identity.taskId, taskPath: context.task.taskPath,
        worktreeRoot: context.workspace.worktreeRoot, receipt, materials: gateMaterials(context),
        phaseId: current?.phase_progress?.phase_id ?? null });
      const bytes = Buffer.from(`${JSON.stringify(artifact, null, 2)}\n`, "utf8");
      const phase = current?.phase_progress?.phase_id?.toLowerCase();
      const ref = await context.task.appendRecord({ dir: "quality/evidence/gate-results", slug: `build-code-${phase ?? "unphased"}`, ext: "json", bytes });
      gateMarker = `; gate: ${relative(context.task.taskPath, ref).split(sep).join("/")}#sha256=${sha256(bytes)}`;
    } catch (error) {
      gateMarker = `; gate: unavailable (${error.code ?? error.name ?? "GATE_BINDING"}: ${String(error.message).replace(/[\r\n;]+/g, " ")})`;
    }
    await writeStageRow(context.task.taskPath, { ...prior, record_kind: "stage", task_id: context.identity.taskId, stage: "build-code",
      source: Number.isInteger(receipt.exit_code) ? `${current?.source ?? "command capture"}; receipt: ${receipt.receipt_ref}; output: ${receipt.output_ref}${receipt.output_disposition ? "; " + receipt.output_disposition : ""}${gateMarker}`
        : `${current?.source ?? "command capture unavailable"}; receipt: ${receipt.receipt_ref}; output: ${receipt.output_ref}; ${receipt.error?.message ?? "no integer exit"}${receipt.output_disposition ? "; " + receipt.output_disposition : ""}${gateMarker}`,
      evidence: evidence.length ? { value: evidence } : { value: null, reason: `no integer command exit; receipt: ${receipt.receipt_ref}` } });
  });
}

const READINESS_SOURCE_MARKER = "; readiness: ";
const READINESS_SEGMENT_PREFIX = READINESS_SOURCE_MARKER.slice(2);
const READINESS_RUNNER = "build-code run --action=execute first step";

// A cursor write owns the readiness fact and nothing else. Every other semicolon
// segment on the same source (`receipt:`, `output:`, `gate:` and any later fact)
// belongs to another writer and survives the rebuild byte for byte. Readiness is
// replaced once, where it already sits, and never invented or duplicated.
function sourceWithReadiness(source, readinessRef) {
  const segment = `${READINESS_SEGMENT_PREFIX}${readinessRef}`;
  const rebuilt = [];
  let placed = false;
  for (const part of String(source).split("; ")) {
    if (!part.startsWith(READINESS_SEGMENT_PREFIX)) { rebuilt.push(part); continue; }
    if (!placed) { rebuilt.push(segment); placed = true; }
  }
  // No prior readiness: it follows the source identity, the position the cursor
  // contract already publishes, and every existing fact keeps its order.
  if (!placed) rebuilt.splice(1, 0, segment);
  return rebuilt.join("; ");
}

// Latest readiness original for one Phase, read from the task evidence area.
// The entry is the only executor; every other reader reuses this original.
function latestReadiness(context, phaseId) {
  const dir = join(context.task.taskPath, "quality", "tests");
  let names;
  // ENOENT is the only "no prior original" case. Any other read error
  // (EACCES/EPERM/EMFILE...) is a named failure, never a first-run pass.
  try { names = readdirSync(dir); }
  catch (error) {
    if (error.code === "ENOENT") return null;
    throw new Error(`ORACLE-PHASE-READINESS: cannot read readiness originals in ${dir} `
      + `(${error.code ?? error.message}); refusing to treat it as a first run`);
  }
  const pattern = new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-readiness-${phaseId.toLowerCase()}(-stale)?\\.json$`);
  const matches = names.filter((name) => pattern.test(name)).sort();
  if (matches.length === 0) return null;
  const name = matches.at(-1), ref = join(dir, name);
  let record;
  try { record = JSON.parse(readFileSync(ref, "utf8")); } catch { record = null; }
  return Object.freeze({ ref, record, marker: name.endsWith("-stale.json") });
}

function readinessOwner(rows) {
  const owners = [...new Set(rows.map((row) => row.owner).filter(Boolean))];
  return owners.length ? owners.join(", ") : "计划负责人";
}

// Only a structured EACCES/EPERM error code classifies a permission failure.
// Output text is auxiliary: a normal failed probe that merely prints
// "permission denied" stays a failed probe, never a permission conclusion.
function classifyProbeFailure(receipt) {
  const code = receipt?.error?.code ?? null;
  if (code === "EACCES" || code === "EPERM") {
    return Object.freeze({ kind: "permission-unobservable", reason: `error.code=${code}` });
  }
  let note = "";
  if (receipt?.output_ref) {
    try {
      const observed = readFileSync(receipt.output_ref, "utf8").slice(0, 8192);
      if (/\b(?:EACCES|EPERM)\b|permission denied|operation not permitted/i.test(observed)) {
        note = " (output mentions permission denial; not classified as permission without an errno code)";
      }
    } catch { /* receipt still names the original */ }
  }
  if (receipt?.timed_out === true) return Object.freeze({ kind: "timed out", reason: `probe timed out${note}` });
  return Object.freeze({ kind: "probe failed", reason: `exit mismatch${note}` });
}

async function writeReadinessOriginal(context, phaseId, record) {
  const marker = record.status === "stale";
  const ref = await context.task.appendRecord({
    dir: "quality/tests", slug: `readiness-${phaseId.toLowerCase()}${marker ? "-stale" : ""}`,
    ext: "json", bytes: Buffer.from(`${JSON.stringify(record, null, 2)}\n`, "utf8"),
  });
  let readBack;
  try { readBack = JSON.parse(readFileSync(ref, "utf8")); }
  catch (error) { throw new Error(`ORACLE-PHASE-READINESS: readiness original is not readable: ${ref} (${error.code ?? error.message})`); }
  return { ref, readBack };
}

// One pre-dispatch readiness check. A declared five-column table plus real
// probes is the dispatch condition: a missing table fails by name, a changed
// material fingerprint is refused as stale, and an unchanged passing original
// is reused so repeated calls never re-run non-idempotent probes.
// The pre-crop scope is collected once by the caller with the same baseHead the
// cursor will reuse; this entry only projects the existing fact.
// Exported for the P8 contract test: the trigger is a programmatic fact (first
// build-code Phase without a progress record), never a word scan over card text.
export function preDispatchFirstCard({ indexText = "", phaseId = "", taskPath = "" } = {}) {
  const ordered = [];
  for (const line of String(indexText).split(/\r?\n/u)) {
    const row = /^\|\s*`?(P\d+)`?\s*\|/u.exec(line.trim());
    if (row && !ordered.includes(row[1])) ordered.push(row[1]);
  }
  const progressDir = join(taskPath, "quality/evidence/build-code");
  const firstOpen = ordered.find((id) => !existsSync(join(progressDir, `phase-progress-${id}.json`))) ?? null;
  if (firstOpen === null || phaseId !== firstOpen) return Object.freeze({ checked: false, first_open_phase: firstOpen, facts: Object.freeze([]), gaps: Object.freeze([]) });
  const input = firstCardInput({ taskPath });
  return Object.freeze({ checked: true, first_open_phase: firstOpen, facts: Object.freeze([...input.facts]), gaps: Object.freeze([...input.gaps]) });
}

// 四样锚的解析表：材料里只有锚字符串，真身住仓库的 specs/modules 与 AGENTS.md。
// 读不到时省略 module_docs（判定记 anchor_resolution=unavailable），不凭空判红。
function readNewFeatureAnchorTable(root) {
  if (typeof root !== "string" || root === "") return {};
  const moduleDocs = {};
  try {
    for (const name of readdirSync(join(root, "specs", "modules"))) {
      if (!name.endsWith(".md")) continue;
      try { moduleDocs[`specs/modules/${name}`] = readFileSync(join(root, "specs", "modules", name), "utf8"); } catch { /* unreadable: anchor stays unresolved */ }
    }
  } catch { return {}; }
  let agentsText = null;
  try { agentsText = readFileSync(join(root, "AGENTS.md"), "utf8"); } catch { agentsText = null; }
  return { module_docs: moduleDocs, agents_text: agentsText };
}

function newFeatureContextFor(context, decisionLog) {
  return { decision_log: typeof decisionLog === "string" ? decisionLog : null, ...readNewFeatureAnchorTable(context.workspace?.worktreeRoot) };
}

// Both handoffs bind the displayed and confirmed bytes. The small route owns
// its existing dispatch check. Ordinary work uses the current Phase's feature
// determination in readiness, before a cached pass or a first cursor write.
const HOST_GATE_RECEIPT_POINTS = Object.freeze(["display", "confirm"]);
function hostGateReceiptPath(taskPath, phaseId, point) {
  return join(taskPath, "quality", "tests", `host-gate-${phaseId}-${point}.output`);
}
function readHostGateReceipt(path) {
  let stat;
  try { stat = lstatSync(path); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`receipt 不是单一普通文件: ${path}`);
  return readFileSync(path, "utf8");
}
function hostGateReceiptProblems({ taskPath, materialRoot, phaseId, phaseRef, normal = false }) {
  const inputs = ["spec.md", "phases/index.md", phaseRef, "decision-log.md"];
  const current = Object.fromEntries(inputs.map((rel) => {
    try { return [rel, sha256(readFileSync(join(materialRoot, rel)))]; }
    catch { return [rel, null]; }
  }));
  const problems = [];
  let displayTime;
  for (const point of HOST_GATE_RECEIPT_POINTS) {
    const ref = hostGateReceiptPath(taskPath, phaseId, point);
    let text;
    try { text = readHostGateReceipt(ref); }
    catch (error) { problems.push(`${point} receipt 不可读（${error.message}）: ${ref}`); continue; }
    if (text === null) { problems.push(`${point} receipt 不存在: ${ref}`); continue; }
    const lines = text.split(/\r?\n/);
    // An exact line only: the precondition lines also end in `: exit=0`, so an
    // `includes("exit=0")` would accept a display that only proves a probe ran.
    if (!lines.some((line) => line.trim() === "exit=0")) problems.push(`${point} receipt 缺独立 exit=0 行: ${ref}`);
    const cwd = /^cwd:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (cwd !== materialRoot) problems.push(`${point} receipt cwd 不是声明材料根 ${materialRoot}（实为 ${cwd ?? "无"}）: ${ref}`);
    const argv = /^argv:\s*(.+)$/m.exec(text)?.[1]?.trim() ?? "";
    if (normal) {
      const stamp = Date.parse(/^started_at:[ \t]*(.+)$/m.exec(text)?.[1] ?? "");
      if (!Number.isFinite(stamp) || (point === "confirm" && stamp < displayTime)) {
        problems.push(`${point} receipt started_at 缺失、无效或早于展示: ${ref}`);
      }
      if (point === "display") displayTime = stamp;
      for (const field of ["argv:", "cwd:", "exit=", "material_sha256:", "started_at:"]) {
        if (lines.filter(line => line.trim().startsWith(field)).length !== 1) problems.push(`${point} receipt ${field} 必须唯一: ${ref}`);
      }
      const comparison = point === "confirm" && argv === `shasum -a 256 ${inputs.join(" ")}`;
      if (!comparison) {
        const suffix = ` --material-root ${materialRoot} --stage=make-decision`;
        if (!argv.endsWith(suffix) || !/^(?:\/.*\/)?node \/.*\/tools\/cli\/run-checks\.mjs$/.test(argv.slice(0, -suffix.length))) {
          problems.push(`${point} receipt argv 非本材料根的门命令或确认比对命令: ${ref}`);
        }
        for (const rel of inputs.slice(0, 3)) {
          if (!lines.includes(`test -f ${rel}: exit=0`)) problems.push(`${point} receipt 缺前置检查 ${rel}: ${ref}`);
        }
      }
    } else if (point === "display") {
      const root = /--material-root\s+(\S+)/.exec(argv)?.[1];
      if (root !== materialRoot) problems.push(`display receipt argv --material-root 与声明材料根逐字不等 ${materialRoot}（实为 ${root ?? "无"}）: ${ref}`);
      // A 0 from the diagnostic reader (no `--stage`) is not a pass; require the
      // receipt to be the gate command itself, not any command that happens to
      // carry the same material root.
      if (!/(?:^|[\s/])run-checks\.mjs(?:\s|$)/.test(argv)) problems.push(`display receipt argv 不是 run-checks.mjs 门命令: ${ref}`);
      if (!/(?:^|\s)--stage=make-decision(?:\s|$)/.test(argv)) problems.push(`display receipt argv 缺 --stage=make-decision（诊断态的 0 不算通过）: ${ref}`);
    }
    const block = lines.findIndex((line) => line.trim() === "material_sha256:");
    if (block < 0) { problems.push(`${point} receipt 缺 material_sha256 块: ${ref}`); continue; }
    const rows = [];
    for (let index = block + 1; index < lines.length; index += 1) {
      if (!lines[index].trim()) continue;
      if (/^started_at\s*:/i.test(lines[index])) break;
      rows.push(lines[index].trim());
    }
    if (rows.length !== inputs.length) {
      problems.push(`${point} receipt material_sha256 应为 ${inputs.length} 行、实为 ${rows.length} 行: ${ref}`);
      continue;
    }
    inputs.forEach((rel, index) => {
      if (current[rel] === null) problems.push(`${point} receipt 无法重算当前 ${rel}: ${ref}`);
      else if (rows[index] !== `${current[rel]}  ${rel}`) problems.push(`${point} receipt 第 ${index + 1} 行与当前 ${rel} 的 material_sha256 不一致: ${ref}`);
    });
  }
  return problems;
}
// The route is read from the existing level declaration (never a new flag). Only
// the small route is newly gated here; the normal route already consumes the same
// readiness entry before dispatch. If the level declaration was removed after a
// receipt was produced, the receipt itself is the remaining evidence that this
// task went through the small gate, so a receipt-bearing task is still gated.
// Named limit: a task with no readable level and no receipt is not identifiable as
// the small route here; the P4 card records that gap with its owner/recovery.
function assertHostGateReceiptsForSmallChange(context, materials, phaseId, level) {
  const materialRoot = context.artifacts?.root;
  if (typeof materialRoot !== "string") throw new Error("HOST-GATE-RECEIPT-INVALID: 读不到本次材料根");
  const phaseRef = phaseFilesFromIndex(materials["phases/index.md"])
    .find((ref) => ref.match(/^phases\/(P[1-9][0-9]*)(?:-|\.md$)/)?.[1] === phaseId);
  if (!phaseRef) throw new Error(`HOST-GATE-RECEIPT-INVALID: 索引里读不到 ${phaseId} 的 Phase 卡`);
  if (level !== "small") {
    const receiptPresent = ["display", "confirm"].some((point) => {
      try { lstatSync(hostGateReceiptPath(context.task.taskPath, phaseId, point)); return true; }
      catch { return false; }
    });
    if (!(level === null && receiptPresent)) return;
  }
  const problems = hostGateReceiptProblems({ taskPath: context.task.taskPath, materialRoot, phaseId, phaseRef });
  if (problems.length) throw Object.assign(
    new Error(`HOST-GATE-RECEIPT-INVALID: 小改动首写门拒绝：${problems.join("；")}`),
    { code: "HOST_GATE_RECEIPT_INVALID" });
}

async function evaluateBuildCodeReadiness(context, materials, phaseId, changeScope, firstNormalDispatch) {
  const spec = materials["spec.md"], index = materials["phases/index.md"];
  const phases = Object.fromEntries(Object.entries(materials).filter(([file]) =>
    file.startsWith("phases/") && file !== "phases/index.md"));
  const phaseFile = Object.keys(phases).find((file) => file === `phases/${phaseId}.md` || file.startsWith(`phases/${phaseId}-`));
  if (!phaseFile) throw new Error(`ORACLE-PHASE-READINESS: phase ${phaseId} is not in current materials`);
  const table = phaseReadinessRows(phases[phaseFile]);
  if (!table.declared) {
    throw new Error(`ORACLE-PHASE-READINESS: missing readiness table in ${phaseFile} `
      + `(build-code dispatch requires the five columns 命令/期望/证据/机器或人判/负责人; owner=计划负责人)`);
  }
  // 新功能材料准备与四样判定挂在这一处同一次解析里：!parsed.ok 在
  // 「ORACLE-PHASE-READINESS」抛出，早于下面读最近 readiness 原件（同指纹旧 pass
  // 复用）与写 phase_progress 游标，所以坏材料不可能被旧 pass 放行。
  const parsed = validatePostPhaseContract({ spec, index, phases, require_readiness: true,
    require_new_feature: true, new_feature_context: newFeatureContextFor(context, materials["decision-log.md"]),
    phase_id: phaseId, changeScope });
  if (!parsed.ok) throw new Error(`ORACLE-PHASE-READINESS: ${parsed.errors.join("; ")}`);
  const feature = parsed.facts.new_feature;
  if (firstNormalDispatch && feature.applies && !feature.pure_query.declared
      && (feature.basis.phase_scope.includes(phaseId) || feature.blocks.some(block => block.phase === phaseId))) {
    const problems = hostGateReceiptProblems({ taskPath: context.task.taskPath, materialRoot: context.artifacts.root,
      phaseId, phaseRef: phaseFile, normal: true });
    if (problems.length) throw Object.assign(
      new Error(`HOST-GATE-RECEIPT-INVALID: 普通新功能 ${phaseId} 交接回执无效：${problems.join("；")}`),
      { code: "HOST_GATE_RECEIPT_INVALID" });
  }
  if (table.error) throw new Error(`ORACLE-PHASE-READINESS: ${phaseFile} readiness ${table.error}`);
  if (!table.rows.length) throw new Error(`ORACLE-PHASE-READINESS: ${phaseFile} readiness table has no probe rows (missing probe; owner=计划负责人)`);
  const readinessRows = table.rows.map((row) => Object.freeze({ ...row, kind: readinessMode(row.mode) }));
  // P8/T022: pre-dispatch reads the first card before开发 may start. The duty is
  // declared by the Phase card itself naming the first-card original; a Phase
  // that does not declare one has no first-card dependency to check.
  // P8/T028 (user ruling F11/Q1): the first card is the build-plan → build-code
  // handover input. It is read once, at the first build-code Phase that has no
  // progress record yet; a missing auxiliary card is recorded as a named fact and
  // dispatch continues. Only an existing-but-wrong card blocks, because the next
  // action would read the wrong direction.
  const firstCard = preDispatchFirstCard({
    indexText: String(materials["phases/index.md"] ?? ""),
    phaseId,
    taskPath: context.task.taskPath,
  });
  const firstCardFacts = Object.freeze([...firstCard.facts]);
  if (firstCard.checked && firstCard.gaps.length) {
    throw new Error(`ORACLE-P8-CONSUMER-INPUT: 首卡存在但坏（占位／受阻／缺节／追不到来源），拒绝派发开发：${firstCard.gaps.join("；")}；owner=build-plan 首卡作者`);
  }
  // 2026-11-26 方案 C: the readiness binding is the judged table plus the real
  // state of each probe target, not the whole material snapshot. The gate
  // original below keeps using materialFingerprint for its own contract.
  const material_sha256 = materialFingerprint({ spec, index, phases });
  const readiness_sha256 = readinessFingerprint({ phasePath: phaseFile, rows: readinessRows, cwd: context.workspace.worktreeRoot });
  const previous = latestReadiness(context, phaseId);
  if (previous && previous.record === null) {
    throw new Error(`ORACLE-PHASE-READINESS: latest readiness original is not readable: ${previous.ref} `
      + `(owner=${readinessOwner(table.rows)}; repair or archive it, then rerun the same entry)`);
  }
  const previousReadiness = previous?.record?.readiness_sha256 ?? null;
  const previousScheme = previous?.record?.schema_version === "readiness.v2" && typeof previousReadiness === "string";
  if (previous && previousScheme && previousReadiness === readiness_sha256) {
    if (previous.record.status === "pass" && !previous.marker) {
      return Object.freeze({ ref: previous.ref, record: previous.record, reused: true,
        // P2/T009: the readiness facts also carry the current Phase rows, so the
        // write-set pair check reads the parsed contract once instead of re-parsing.
        phase_rows: parsed.facts?.phase_rows ?? Object.freeze([]),
        write_set_reconciliation: parsed.facts?.write_set_reconciliation ?? null });
    }
    if (previous.marker) {
      // The stale refusal was reviewed; this rerun is the explicit recovery.
    } else {
      throw new Error(`ORACLE-PHASE-READINESS: readiness original ${previous.ref} has status ${JSON.stringify(previous.record.status)}; `
        + `expected pass (owner=${readinessOwner(table.rows)})`);
    }
  } else if (previous) {
    // Two named reasons: a legacy record cannot be compared under the new key
    // (fingerprint scheme changed), while a v2 record is bound to judged
    // objects and only their real change makes it stale.
    const stale = Object.freeze({
      schema_version: "readiness.v2",
      phase: phaseId,
      readiness_sha256,
      material_sha256,
      previous_ref: previous.ref,
      previous_readiness_sha256: previousReadiness,
      previous_schema_version: previous.record.schema_version ?? null,
      stale_kind: previousScheme ? "judged-objects" : "fingerprint-scheme",
      probe: "0 machine; 0 human",
      status: "stale",
      runner: READINESS_RUNNER,
      at: new Date().toISOString(),
      stale_reason: previousScheme
        ? "judged readiness rows or probe target state changed after the recorded pass"
        : "fingerprint scheme changed (readiness.v1 full-material snapshot -> readiness.v2 judged readiness objects)",
      recover: Object.freeze({
        action: "rerun-same-entry",
        command: "run --action=execute (same entry)",
        executor: "the next caller of the same entry; its runner and time are recorded on the recovery original",
        current_original_stays_unchanged: true,
        at: null,
      }),
      owner: readinessOwner(table.rows),
    });
    const written = await writeReadinessOriginal(context, phaseId, stale);
    throw new Error(`ORACLE-PHASE-READINESS: stale readiness result ${previous.ref} is bound to readiness_sha256 `
      + `${previousReadiness ?? "unknown"} (${stale.stale_reason}); current readiness objects are ${readiness_sha256}; `
      + `recorded stale original ${written.ref} (owner=${stale.owner}). `
      + `Recovery: rerun this same entry (run --action=execute) against the current materials; `
      + `the recovered pass records recovered_from=${written.ref} and its executor/time, while the stale original stays unchanged.`);
  }
  const probes = [], humanRows = [];
  for (const [offset, row] of table.rows.entries()) {
    const label = `${phaseFile} readiness row ${offset + 1}`;
    if (row.malformed) throw new Error(`ORACLE-PHASE-READINESS: ${label} needs five columns`);
    if (!row.command) throw new Error(`ORACLE-PHASE-READINESS: ${label} has an empty command`);
    if (!row.evidence) throw new Error(`ORACLE-PHASE-READINESS: ${label} lacks evidence`);
    if (!row.owner) throw new Error(`ORACLE-PHASE-READINESS: ${label} lacks owner`);
    const kind = readinessMode(row.mode);
    if (kind === "unknown") throw new Error(`ORACLE-PHASE-READINESS: ${label} has unknown judgement mode ${JSON.stringify(row.mode)}`);
    if (kind === "human") {
      // Human rows stay unverified; they never block dispatch and never claim a pass.
      humanRows.push(Object.freeze({ command: row.command, expected: row.expected, evidence: row.evidence, owner: row.owner, status: "unverified" }));
      continue;
    }
    if (!/^(?:nonzero|非零|-?\d+)$/i.test(row.expected)) throw new Error(`ORACLE-PHASE-READINESS: ${label} expects a non-integer exit ${JSON.stringify(row.expected)}`);
    const expected = /^-?\d+$/.test(row.expected) ? Number(row.expected) : null;
    let argv;
    try { argv = readinessProbeArgv(row.command); }
    catch (error) { throw new Error(`ORACLE-PHASE-READINESS: ${label} ${error.message} (owner=${row.owner}, evidence=${row.evidence})`); }
    let captured;
    try {
      captured = await context.task.captureCommand({
        cwd: context.workspace.worktreeRoot,
        slug: `readiness-${phaseId.toLowerCase()}-${offset + 1}`,
        argv, timeoutMs: 60_000,
      });
    } catch (error) {
      const code = error.code ?? error.execution_error?.code ?? null;
      const kind = code === "EACCES" || code === "EPERM"
        ? "permission-unobservable" : "probe could not run";
      throw new Error(`ORACLE-PHASE-READINESS: ${label} ${kind}: command=${JSON.stringify(row.command)} `
        + `${code ?? "CAPTURE_FAILED"}: ${error.message} (owner=${row.owner}, evidence=${row.evidence}`
        + `${error.receipt_ref ? `, receipt=${error.receipt_ref}` : ""})`);
    }
    const actual = captured.exit_code;
    const passed = expected === null ? actual !== 0 : actual === expected;
    // P7/T018: a probe whose stdout carries no non-whitespace byte is not a
    // readiness observation. Refuse to write a `pass` original at all: `test -r`
    // with a zero-byte output is exactly the shape this gate exists to reject.
    let outputBytes = null;
    try { outputBytes = readFileSync(captured.output_ref); }
    catch (error) { outputBytes = null; }
    const meaningfulBytes = outputBytes ? outputBytes.toString("utf8").replace(/\s+/g, "").length : 0;
    if (passed && meaningfulBytes === 0) {
      throw new Error(`ORACLE-PHASE-READINESS: ${label} empty-output: command=${JSON.stringify(row.command)} `
        + `produced ${outputBytes ? outputBytes.length : "no"} output bytes with no non-whitespace content `
        + `(owner=${row.owner}, evidence=${row.evidence}, receipt=${captured.receipt_ref}, output=${captured.output_ref}); `
        + `a probe without real output is not readiness — use a read-only command that reports the target it read`);
    }
    // Same single parser as the reader/fingerprint: a probe that names no path
    // or repository fact records no target, so the reader can refuse it.
    const probeTargets = readinessDeclaredTargets(argv);
    const probe = Object.freeze({
      phase: phaseId, readiness_sha256, probe: row.command, status: passed ? "pass" : "failed",
      expected: row.expected, exit_code: actual, signal: captured.signal ?? null,
      timed_out: captured.timed_out === true, argv, cwd: context.workspace.worktreeRoot,
      owner: row.owner, evidence: row.evidence, runner: READINESS_RUNNER,
      at: captured.started_at ?? new Date().toISOString(),
      receipt_ref: captured.receipt_ref, output_ref: captured.output_ref,
      output_bytes: outputBytes ? outputBytes.length : 0,
      output_sha256: outputBytes ? createHash("sha256").update(outputBytes).digest("hex") : null,
      targets: probeTargets,
    });
    if (!passed) {
      const failure = classifyProbeFailure(captured);
      throw new Error(`ORACLE-PHASE-READINESS: ${label} ${failure.kind} (${failure.reason}): command=${JSON.stringify(row.command)} `
        + `expected=${row.expected} actual=${actual ?? captured.signal ?? "no-exit"} `
        + `owner=${row.owner} evidence=${row.evidence} receipt=${captured.receipt_ref} output=${captured.output_ref}`);
    }
    probes.push(probe);
  }
  // Single count source: the stored human rows, counted by their own status.
  const humanUnverified = humanRows.filter((row) => row.status === "unverified").length;
  const record = Object.freeze({
    schema_version: "readiness.v2",
    phase: phaseId,
    readiness_sha256,
    material_sha256,
    probe: `${probes.length} machine; ${humanRows.length} human; 人判未验证＝${humanUnverified}`,
    status: "pass",
    runner: READINESS_RUNNER,
    at: new Date().toISOString(),
    cwd: context.workspace.worktreeRoot,
    phase_file: phaseFile,
    probes: Object.freeze(probes),
    human_rows: Object.freeze(humanRows),
    ...(firstCardFacts.length ? { gaps: firstCardFacts } : {}),
    ...(previous?.marker ? {
      recovered_from: previous.ref,
      recovered: Object.freeze({
        from: previous.ref,
        action: "rerun-same-entry",
        executor: READINESS_RUNNER,
        at: new Date().toISOString(),
      }),
    } : {}),
  });
  const written = await writeReadinessOriginal(context, phaseId, record);
  // A pass is published only after the original reads back with the same binding.
  if (written.readBack?.status !== "pass" || written.readBack?.readiness_sha256 !== readiness_sha256
    || !Array.isArray(written.readBack?.probes) || written.readBack.probes.length !== probes.length) {
    throw new Error(`ORACLE-PHASE-READINESS: readiness original read-back does not match the executed probes: ${written.ref}`);
  }
  return Object.freeze({ ref: written.ref, record, reused: false,
    // P2/T009: same Current Phase rows for the write-set pair check.
    phase_rows: parsed.facts?.phase_rows ?? Object.freeze([]),
    write_set_reconciliation: parsed.facts?.write_set_reconciliation ?? null });
}

// P2/T009 — the one pair check the start gate needs: two Phases whose declared
// write sets share a path must declare an order (either direction of the
// dependency chain). Declaration is read exactly like the material contract reads
// it: the same bare path strings, no directory-prefix folding, so `a/x.mjs` and
// `a/y.mjs` never intersect and `a/` never intersects `a/x.mjs`.
//
// This is the start gate only. It is NOT put into validatePostPhaseContract: the
// 2026-11-25 ruling keeps the write-set column advisory there, and a shared path
// with a one-way dependency must stay `ok:true` in material checks.
const WITHOUT_WRITE_SET_PREDECESSOR = /^(?:none|无|无前序|无依赖)$/i;
function declaredPhaseDependencies(row) {
  const text = String(row?.dependency ?? "");
  if (WITHOUT_WRITE_SET_PREDECESSOR.test(text.trim())) return [];
  return [...new Set([...text.replace(/`/g, " ").matchAll(/\bP[1-9][0-9]*\b/g)].map((match) => match[0]))];
}
// Transitive reachability in either direction: a declared order may be at any
// depth (`P1 → P2 → P3` with P1 and P3 sharing a file is still ordered), which is
// exactly the ancestor case a direct-dependency-only check would wrongly refuse.
function reachableFrom(rows, originPhase, targetPhase) {
  const known = new Set(rows.map((row) => row.id));
  const stack = [originPhase];
  const seen = new Set();
  while (stack.length) {
    const phase = stack.pop();
    if (seen.has(phase) || !known.has(phase)) continue;
    seen.add(phase);
    for (const dependency of declaredPhaseDependencies(rows.find((row) => row.id === phase))) {
      if (dependency === targetPhase) return true;
      stack.push(dependency);
    }
  }
  return false;
}
// Shared paths by exact declared string. A Phase that declared no write set is
// not compared: it cannot be seen to intersect, which is the named coverage limit
// (RISK-005 / unresolved 1), never a silent pass for a Phase that did declare one.
//
// "The second Phase cannot start" is the rule, not "nobody can start": when both
// sides of an unordered overlapping pair are still unstarted, the first one to ask
// is the first writer and starts normally. The other is refused because the first
// now has a row. Comparing by "who already started" instead of by Phase number is
// what keeps this independent of Phase count and of any parallel bookkeeping.
function sharedWriteSetPaths(rows, targetPhaseId, startedPhaseIds) {
  const target = rows.find((row) => row.id === targetPhaseId);
  if (!target || !Array.isArray(target.write_set) || target.write_set.length === 0) return [];
  const targetPaths = new Set(target.write_set);
  const conflicts = [];
  for (const other of rows) {
    if (other.id === targetPhaseId || !Array.isArray(other.write_set)) continue;
    const shared = other.write_set.filter((path) => targetPaths.has(path));
    if (!shared.length) continue;
    // Either direction counts as declared: the pair is ordered if one can reach
    // the other through its dependency chain, at any depth.
    if (reachableFrom(rows, targetPhaseId, other.id) || reachableFrom(rows, other.id, targetPhaseId)) continue;
    // Unordered overlap: only an already-started other Phase blocks this one.
    if (!startedPhaseIds.has(other.id)) continue;
    conflicts.push(Object.freeze({ phase: other.id, paths: Object.freeze(shared), dependency: other.dependency ?? null }));
  }
  return conflicts;
}
/**
 * P2/T009 — refuse the start of a Phase whose declared write set overlaps an
 * already-started Phase's, when neither side declares an order. Raised after the
 * readiness original (an existing product, not a new write) and before the cursor
 * row: a refused start leaves facts.jsonl byte-identical.
 */
function assertWriteSetDisjoint({ phaseRows, targetPhaseId, startedPhaseIds = new Set() } = {}) {
  const rows = Array.isArray(phaseRows) ? phaseRows : [];
  const target = rows.find((row) => row.id === targetPhaseId);
  // F-E: the caller has already proved the target is a Phase indexed in the current
  // materials (phaseProgressTargetExists). So "not in phase_rows" means the contract
  // facts could not be read for a Phase that does exist — that is a named material
  // gap, not a reason to let the start through unexamined.
  if (!target) throw Object.assign(new Error(
    `PHASE_WRITE_SET_UNCHECKED: 读不到 ${targetPhaseId} 在本次材料契约里的 phase_rows（目标已由索引确认存在），`
    + '写集成对判定无法比较，因此不放行；先修当前材料的 Phase 索引／契约头，再重跑本 Phase 的开工'),
  { code: "PHASE_WRITE_SET_UNCHECKED", phase_id: targetPhaseId });
  const conflicts = sharedWriteSetPaths(rows, targetPhaseId, startedPhaseIds);
  if (!conflicts.length) return Object.freeze({ checked: true, target: targetPhaseId, conflicts: Object.freeze([]) });
  const detail = conflicts.map((conflict) => `${conflict.phase} 与 ${targetPhaseId} 共写 ${conflict.paths.join("、")}`).join("；");
  throw Object.assign(new Error(
    `PHASE_WRITE_SET_OVERLAP: ${targetPhaseId} 的写集与已开工的 ${conflicts.map((conflict) => conflict.phase).join("、")} 相交（${detail}），`
    + `而两侧依赖链都没有先后；写集相交必须先声明先后。要改的两处：`
    + `①\`phases/index.md\` Execution Index 的依赖列，把 ${targetPhaseId} 或对方那行写成指向另一方；`
    + `②\`${target.path}\` 卡内的 \`Dependency\` 字段写同一个先后。改完重跑本 Phase 的开工`),
  { code: "PHASE_WRITE_SET_OVERLAP", phase_id: targetPhaseId,
    conflicts: Object.freeze(conflicts.map((conflict) => Object.freeze({ phase: conflict.phase, paths: conflict.paths }))) });
}

async function writeBuildCodePhaseProgressCursor(context, inputCursor) {
  return withLock(context.task.taskPath, "workflowhub-build-code-row", async () => {
    if (!inputCursor || typeof inputCursor !== "object" || Array.isArray(inputCursor)
        || Object.keys(inputCursor).sort().join("\0") !== ["phase_id", "task_id"].sort().join("\0")) {
      throw new TypeError("phase_progress input must contain exactly phase_id and task_id");
    }
    const { materials, phasesHead } = currentPostPhaseMaterialState(context);
    if (phasesHead === null) throw new Error("phase_progress requires a real tracked materials commit");
    if (typeof inputCursor.phase_id !== "string" || !/^P[1-9][0-9]*$/.test(inputCursor.phase_id)
        || typeof inputCursor.task_id !== "string" || !/^T[0-9]{3,}$/.test(inputCursor.task_id)) {
      throw new TypeError("phase_progress phase_id or task_id is invalid");
    }
    if (!phaseProgressTargetExists(inputCursor, materials)) {
      throw new TypeError(`phase_progress target ${inputCursor.phase_id}/${inputCursor.task_id} is not in the current indexed Phase files`);
    }
    // The small route's first-write gate reuses this entry: the receipt check runs
    // before the readiness original and before the cursor row, so a refusal leaves
    // facts.jsonl byte-identical and writes no business file.
    const level = declaredLevel({ taskPath: context.task.taskPath, materialRoot: context.artifacts.root });
    assertHostGateReceiptsForSmallChange(context, materials, inputCursor.phase_id, level);
    const currentRow = buildCodeRowForPhase(readTaskFacts(context.task.taskPath), inputCursor.phase_id);
    const cursor = currentRow?.phase_progress;
    const samePhaseBase = cursor?.phase_id === inputCursor.phase_id && typeof cursor.base_head === "string" && GIT_OID.test(cursor.base_head)
      ? cursor.base_head : null;
    const baseHead = samePhaseBase ?? execFileSync("git", ["rev-parse", "--verify", "HEAD^{commit}"], {
      cwd: context.workspace.worktreeRoot, env: gitMetadataEnvironment(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    if (!GIT_OID.test(baseHead)) throw new TypeError("phase_progress requires a real Phase start Git commit");
    // Collect the pre-crop range once, with the same revision that is about to
    // become this Phase's start; the cursor below reuses it, never re-reads HEAD.
    const changeScope = await capturePreExecutionTaskChangeScope({ workspace: context.workspace,
      baseline: baseHead, taskId: context.identity.taskId });
    const readiness = await evaluateBuildCodeReadiness(context, materials, inputCursor.phase_id, changeScope,
      level === "normal" && !cursor);
    // P2/T009: the pair write-set decision sits at the start gate, between the
    // readiness original (an existing product) and the cursor row. A refused start
    // therefore leaves facts.jsonl byte-identical.
    // Which Phases already ran their start entry is read from the same facts the
    // cursor writer is about to rewrite; an unstarted pair lets the first one in.
    const startedPhaseIds = new Set(readTaskFacts(context.task.taskPath)
      .filter((row) => row?.record_kind === "stage" && row.stage === "build-code")
      .map((row) => row.phase_progress?.phase_id).filter((id) => typeof id === "string" && id !== ""));
    const writeSetCheck = assertWriteSetDisjoint({ phaseRows: readiness.phase_rows, targetPhaseId: inputCursor.phase_id, startedPhaseIds });
    const phaseProgress = Object.freeze({
      phase_id: inputCursor.phase_id,
      task_id: inputCursor.task_id,
      phases_head: phasesHead,
      base_head: baseHead,
      recorded_at: new Date().toISOString(),
    });
    const files = Object.fromEntries(Object.entries(materials).map(([file, content]) => [file, Buffer.byteLength(content, "utf8")]));
    const materialBaseline = Object.keys(files).length ? { value: { total_bytes: Object.values(files).reduce((sum, bytes) => sum + bytes, 0), files } }
      : { value: null, reason: "no current post material sizes available" };
    // P9/T030: the build-code stage row carries the seven-item stage aggregate
    // when the real unit records and cost line exist; otherwise it keeps a named
    // reason. This producer never invents a value, and the publish gate still
    // refuses a handoff until readStageReflection can read the same seven items.
    const derived = await deriveStageReflection(context.task.taskPath, { stage: "build-code" });
    const stageReflection = derived.value ? { value: derived.value } : { value: null, reason: derived.reason };
    // A later cursor write must not freeze an empty aggregate: when a new value is
    // derived it replaces the old one; otherwise the old value (or named reason) stays.
    const priorSpecAnalyze = currentRow?.spec_analyze;
    const mergedSpecAnalyze = stageReflection.value ? stageReflection
      : (priorSpecAnalyze?.value ? priorSpecAnalyze : stageReflection);
    const rowInput = currentRow
      ? { ...Object.fromEntries(STAGE_ROW_KEYS.filter(key => Object.hasOwn(currentRow, key)).map(key => [key, currentRow[key]])), spec_analyze: mergedSpecAnalyze, phase_progress: phaseProgress }
      : {
        record_kind: "stage",
        task_id: context.identity.taskId,
        stage: "build-code",
        source: PHASE_PROGRESS_ONLY_SOURCE,
        phase_progress: phaseProgress,
        review_origin: "not_run",
        review_result_ref: { value: null, reason: "a resume cursor is not a review result" },
        finding_dispositions: [],
        spec_analyze: stageReflection,
        evidence: { value: null, reason: "a resume cursor does not execute stage-end work" },
        serious_issue_disposition: { value: null, reason: "a resume cursor carries no serious-issue disposition" },
        close_action: { value: null, reason: "a resume cursor carries no close action" },
        handoff: { value: null, reason: "a resume cursor publishes no handoff" },
      };
    // A readiness original is linked as an ordinary fact reference on the same
    // stage row; the cursor-only identity stays stable because the marker is a
    // declared extension of PHASE_PROGRESS_ONLY_SOURCE, never a second ledger.
    // The rebuild replaces the readiness segment only: receipt/output/gate facts
    // written by later captures stay on the row, so the declared gate remains
    // readable after a resume cursor write.
    const source = sourceWithReadiness(rowInput.source, readiness.ref);
    const written = await writeStageRow(context.task.taskPath, { ...rowInput, source, material_bytes: materialBaseline });
    return Object.freeze({
      status: "recorded",
      stage: "build-code",
      phase_progress: phaseProgress,
      record_ref: written.ref,
      action: written.action,
      // Report-only facts; never persisted to the readiness original or the stage row.
      write_set_check: writeSetCheck,
      write_set_reconciliation: readiness.write_set_reconciliation ?? null,
      human_unverified: readiness.record.human_rows.filter((row) => row?.status === "unverified").length,
    });
  });
}

function suspectedSecondaryStorageRoots(storageRoot) {
  const normalized = resolve(storageRoot);
  if (basename(normalized) !== "Knowledge") return [];
  const candidate = resolve(dirname(dirname(normalized)), "Knowledge");
  return candidate !== normalized && existsSync(candidate) ? [candidate] : [];
}

function doctorStorage(context, { env = process.env, home = homedir() } = {}) {
  const resolution = resolveStorageRootDetails({ env, home });
  const taskWriteRoot = resolve(dirname(dirname(dirname(dirname(context.task.taskPath)))));
  const suspected = suspectedSecondaryStorageRoots(resolution.storage_root);
  const recordedSource = context.task.manifest.write_resolution_source ?? "unknown";
  const warnings = [];
  if (taskWriteRoot !== resolution.storage_root) {
    warnings.push({ type: "task_write_root_mismatch", path: taskWriteRoot, expected: resolution.storage_root });
  }
  if (recordedSource !== "unknown" && recordedSource !== resolution.selected_source) {
    warnings.push({ type: "write_resolution_source_mismatch", path: context.task.taskPath, expected: resolution.selected_source, actual: recordedSource });
  }
  for (const path of suspected) warnings.push({ type: "suspected_secondary_root", path });
  return Object.freeze({
    resolution_chain: resolution.resolution_chain,
    selected_source: resolution.selected_source,
    task_write_root: taskWriteRoot,
    write_resolution_source: recordedSource,
    suspected_secondary_roots: Object.freeze(suspected),
    warnings: Object.freeze(warnings),
  });
}

async function thinTaskContext(values, cwd, { readOnly = false, allowRetiredReview = false } = {}) {
  const identity = resolveWorkflowHubIdentity(values, cwd);
  const context = await bootstrapStage(values.stage, { projectName: identity.project, taskId: identity.task, taskPath: identity.taskPath, readOnly, ...(allowRetiredReview ? { allowRetiredReview: true } : {}) });
  if (!context.workspace) throw Object.assign(new Error(context.workspace_unavailable?.message ?? "current task workspace is unavailable"), { code: context.workspace_unavailable?.code ?? "CURRENT_WORKTREE_UNAVAILABLE" });
  const target = gitWorktreeRoot(cwd);
  if (!target || target !== context.workspace.worktreeRoot) throw Object.assign(new Error("CURRENT_WORKTREE_MISMATCH: declared task workspace differs from cwd"), { code: "WRITE_IDENTITY_PREFLIGHT_FAILED" });
  const metadataGit = args => execFileSync("git", args, { cwd: target, env: gitMetadataEnvironment(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const head = metadataGit(["rev-parse", "--verify", "HEAD^{commit}"]);
  let baselineCommit = context.manifest.baseline_commit ?? null;
  if (baselineCommit !== null) {
    if (!GIT_OID.test(baselineCommit)) throw new TypeError("task baseline_commit must be a real Git commit");
    metadataGit(["cat-file", "-e", `${baselineCommit}^{commit}`]);
    metadataGit(["merge-base", "--is-ancestor", baselineCommit, head]);
  } else {
    const branches = metadataGit(["for-each-ref", "--format=%(refname)", "refs/heads/main"]);
    baselineCommit = branches ? metadataGit(["merge-base", head, "refs/heads/main"]) : head;
  }
  const workspace = Object.freeze({ ...context.workspace, baselineCommit });
  assertTaskWriteIdentity({ task: context.task, project: identity.project, taskId: identity.task, taskPath: identity.taskPath, workspace, cwd });
  const physical = await inspectWorkspace({ root: workspace.targetRepoRoot, target, baseline: baselineCommit });
  return Object.freeze({ ...context, workspace, physical });
}

function thinMaterials(context) {
  const materials = {};
  const read = (file) => {
    try { materials[file] = context.artifacts.read(file); }
    catch (error) { if (error.code === "ENOENT") materials[file] = null; else throw error; }
  };
  const cohort = context.manifest.activation_cohort ?? "pre";
  for (const file of cohort === "post" ? CURRENT_MATERIAL_FILES : ["decision-log.md", "spec.md", "plan.md", "tasks.md"]) read(file);
  if (cohort === "post") for (const file of materialFilesForCohort(cohort, materials)) if (!(file in materials)) read(file);
  return materials;
}

// This reader projects independently produced ordinary facts. It never changes
// the canonical review, originals, cursor, or delivery authorization.
// P8: the terminal acceptance denominator lives under Appendix A or the current
// `## 验收判据` heading. The slice ends at the next same-level section, so an AC
// named elsewhere in the spec cannot be borrowed as the declared denominator.
function terminalAppendix(spec) {
  const lines=String(spec??"").split(/\r?\n/);
  let start=-1,fence=null;
  for(let index=0;index<lines.length;index+=1){
    const marker=/^\s*(`{3,}|~{3,})/.exec(lines[index]);
    if(fence){if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length)fence=null;continue;}
    if(marker){fence=marker[1];continue;}
    const heading=/^(#{2,6})\s+(.+?)\s*$/.exec(lines[index]);
    if(!heading)continue;
    if(start<0){if(heading[1].length===2&&/^(?:Appendix A\b|验收判据)/.test(heading[2].trim()))start=index+1;continue;}
    if(heading[1].length<=2)return lines.slice(start,index).join("\n");
  }
  return start<0?"":lines.slice(start).join("\n");
}
function terminalAssessmentQuality(context, row) {
  if (!row?.terminal_assessment_ref) return null;
  const gaps = [], coverage = [], refs = [];
  const requireFact = (condition, message) => { if (!condition) gaps.push(message); return condition; };
  const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const reference = value => plain(value) && Object.keys(value).sort().join("\0") === "ref\0sha256"
    && typeof value.ref === "string" && /^quality\/(evidence|reviews|tests)\//.test(value.ref)
    && !value.ref.includes("\\") && !value.ref.split("/").some(p => !p || p === "." || p === "..") && /^[a-f0-9]{64}$/.test(value.sha256 ?? "");
  const read = (value,encoding="utf8") => {
    if (!reference(value)) throw new TypeError("invalid terminal evidence reference");
    const bytes = context.task.readRecordBytes(value.ref);
    if (sha256(bytes) !== value.sha256) throw new Error(`terminal evidence sha256 mismatch: ${value.ref}`);
    refs.push(value);return encoding===null?bytes:bytes.toString(encoding);
  };
  const json = value => JSON.parse(read(value));
  const sameReference=(a,b)=>reference(a)&&reference(b)&&a.ref===b.ref&&a.sha256===b.sha256;
  const identity = value => value?.task_id === context.identity.taskId && value?.stage === "build-code";
  const envelope = json(row.terminal_assessment_ref);
  requireFact(Object.keys(envelope).every(k=>["task_id","stage","raw_ref","reader"].includes(k)),"assessment provenance: conclusions must come only from independent raw");
  if(envelope.task_id!==context.identity.taskId||envelope.stage!=="build-code")throw new Error("assessment provenance differs from current task/stage identity");
  const rawVerdictBytes = envelope.raw_ref ? read(envelope.raw_ref,null) : null;
  const rawVerdict = rawVerdictBytes===null ? null : rawVerdictBytes.toString("utf8");
  const a = rawVerdict === null ? envelope : JSON.parse(rawVerdict);
  requireFact(rawVerdict !== null,"terminal reader: missing original independent verdict");
  if (!identity(a)) throw new Error("terminal assessment differs from current task/stage identity");
  const list = (value,label) => { if (!Array.isArray(value)) { gaps.push(`${label}: missing array`);return []; } return value; };
  const readRefs = (value,label) => {
    const values=list(value,label);requireFact(values.length>0,`${label}: no original evidence`);
    return values.map(ref=>{try{return {ref,raw:read(ref)};}catch(error){if(error.code==="ENOENT"){gaps.push(`${label}: missing ${ref?.ref}`);return {ref,raw:null};}throw error;}});
  };
  // The acceptance-record face of the one evidence reader. It keeps the same
  // shape checks and gap wording as readRefs; only the existence/run-binding
  // decision moves to the shared export. verified refs still load their bytes.
  const classifyEntryRefs = (entry) => {
    const label=`acceptance ${entry?.id}`;
    const values=list(entry?.refs,label);requireFact(values.length>0,`${label}: no original evidence`);
    const sources=[];
    for(const ref of values){
      if(!reference(ref))throw new TypeError("invalid terminal evidence reference");
      const checked=checkEvidencePath(ref.ref,[],context.task.taskPath,{declared_sha256:ref.sha256});
      if(checked.status==="verified"){
        const bytes=context.task.readRecordBytes(ref.ref);
        if(sha256(bytes)!==ref.sha256){gaps.push(`${label}: content-mismatch: 二次读取 ${ref.ref} 的字节与 ref.sha256 不符`);continue;}
        refs.push(ref);
        sources.push({ref,raw:bytes.toString("utf8")});
        continue;
      }
      if(checked.status==="missing"){gaps.push(`${label}: missing ${ref.ref}`);continue;}
      gaps.push(`${label}: ${checked.reason}`);
    }
    return sources;
  };
  let terminalReaderBound=false,terminalReaderDispatch=null;
  const independent = (reader,label,proofRef=null,findingId=null,boundary=null) => {
    if (!plain(reader)||typeof reader.identity!=="string"||!reader.identity.trim()||!reader.source_ref) {gaps.push(`${label}: missing independently bound reader`);return false;}
    const readerBinding=json(reader.source_ref);
    const dispatch=readerBinding.dispatch ? json(readerBinding.dispatch) : readerBinding;
    const terminal=label === "terminal reader";if(terminal)terminalReaderDispatch=dispatch;
    const sameReader=!terminal&&reader.identity===envelope.reader?.identity;
    const roleMatches=terminal||boundary ? dispatch.role==="terminal-assessor" : dispatch.role==="finding-verifier" || dispatch.role==="terminal-assessor"&&sameReader;
    const ok=identity(dispatch)&&roleMatches&&dispatch.agent_thread_id===reader.identity
      &&dispatch.context_mode==="none"&&Array.isArray(dispatch.implementation_authors)&&dispatch.implementation_authors.length>0
      &&!dispatch.implementation_authors.includes(reader.identity);
    requireFact(ok,`${label}: task/role/thread/independent dispatch binding missing`);
    if(sameReader){
      const attested=terminalReaderBound&&(boundary ? boundary.result==="pass"&&(boundary.refs??[]).some(ref=>sameReference(ref,proofRef)) : (a.finding_verification_attestations??[]).some(v=>(v.finding_pointer??v.finding_id)===findingId&&sameReference(v.proof_ref,proofRef)));
      return requireFact(ok&&attested,`${label}: terminal raw lacks exact finding proof attestation`);
    }
    const completion=terminal?null:boundary ? (boundary.completion_ref?[{source_ref:boundary.completion_ref}]:[]) : (a.finding_verification_completions??[]).filter(v=>v.reader_identity===reader.identity&&sameReference(v.proof_ref,proofRef));
    if(!terminal&&!requireFact(completion.length===1,`${label}: missing unique public completion`))return false;
    const binding=terminal?readerBinding:json(completion[0].source_ref);
    if(!terminal&&!requireFact(sameReference(binding.dispatch,readerBinding.dispatch??reader.source_ref),`${label}: public completion dispatch differs`))return false;
    if(!binding.final||!binding.delivery){gaps.push(`${label}: incomplete public delivery binding`);return false;}
    const final=json(binding.final),delivery=json(binding.delivery);
    let outputMatches=false;
    if(typeof final.public_text==="string"){
      if(terminal)outputMatches=rawVerdictBytes!==null&&Buffer.from(final.public_text,"utf8").equals(rawVerdictBytes);
      else outputMatches=Buffer.from(final.public_text,"utf8").equals(read(proofRef,null));
      if(!outputMatches)try{const receipt=JSON.parse(final.public_text);outputMatches=identity(receipt)&&receipt.agent_thread_id===reader.identity&&sameReference(receipt.artifact_ref,terminal?envelope.raw_ref:proofRef);}catch{}
    }
    const completed=final.agent_thread_id===reader.identity&&delivery.agent_thread_id===reader.identity&&typeof final.public_text==="string"&&final.public_text===delivery.public_text&&outputMatches;
    return requireFact(ok&&completed,`${label}: public final/delivery mismatch`);
  };
  terminalReaderBound=independent(envelope.reader,"terminal reader");
  requireFact(a.result==="pass","terminal reader: no independent aggregate pass verdict");
  requireFact(Array.isArray(terminalReaderDispatch?.input_refs)&&terminalReaderDispatch.input_refs.some(ref=>sameReference(ref,a.final_report)),"terminal reader: actual dispatch did not include this report");
  let report=null;
  if(a.final_report){
    const text=read(a.final_report);let format="json";
    try{report=JSON.parse(text);}catch{
      format="md";
      const blocks=[...text.matchAll(/^ {0,3}(`{3,}|~{3,})json[ \t]*\r?\n([\s\S]*?)\r?\n\1[ \t]*$/gm)];
      if(blocks.length===1)try{report=JSON.parse(blocks[0][2]);}catch{}
    }
    requireFact(plain(report),"final report: requires one JSON object or one Markdown machine JSON segment");
    requireFact(format==="json"?a.final_report.ref.endsWith(".json"):/\.(md|markdown)$/.test(a.final_report.ref),"final report: extension differs from actual format");
    if(report!==null)requireFact(identity(report),"final report: wrong task/stage identity");
  }else gaps.push("final report: missing unique ref/hash");
  const materialFiles=materialFilesForCohort(context.manifest.activation_cohort??"pre",thinMaterials(context));
  const workspaceFile=(path)=>{
    if(typeof path!=="string"||isAbsolute(path)||path.includes("\\")||path.split("/").some(p=>!p||p==="."||p===".."))throw new TypeError("invalid terminal source path");
    const file=join(context.workspace.worktreeRoot,path);
    try{return readPlainInputFile(file,"terminal source",null);}catch(error){if(error.code==="ENOENT")return null;throw error;}
  };
  const git=args=>execFileSync("git",args,{cwd:context.workspace.worktreeRoot,env:gitMetadataEnvironment(),encoding:"utf8",stdio:["ignore","pipe","pipe"]});
  // Task creation may precede stage authorization and include other tasks'
  // history. Only a genuine earliest build-code authorization can narrow that
  // implementation boundary; later approvals never reset it.
  let implementationBase=context.workspace.baselineCommit;
  try{
    const directory=context.task.recordPath("quality/evidence/human-confirmations");
    let names;try{names=readdirSync(directory);}catch(error){if(error.code!=="ENOENT")throw error;names=[];}
    const authorizations=names.filter(name=>/^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(name)).map(name=>JSON.parse(context.task.readRecord(`quality/evidence/human-confirmations/${name}`))).filter(value=>value?.stage==="build-code"&&["authorized","approve"].includes(value.decision));
    if(authorizations.length){
      if(authorizations.some(value=>typeof value.created_at!=="string"||!/^\d{4}-\d\d-\d\dT/.test(value.created_at)||!Number.isFinite(Date.parse(value.created_at))))throw Error("authorization creation time unavailable");
      authorizations.sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));
      const first=authorizations[0],earliest=authorizations.filter(value=>Date.parse(value.created_at)===Date.parse(first.created_at)),materialRoot=join(context.workspace.worktreeRoot,"specs",context.identity.taskId);
      if(new Set(earliest.map(value=>value.head)).size!==1)throw Error("earliest authorization is ambiguous");
      const materialBindings=earliest.map(value=>{
        if(!plain(value)||typeof value.reply!=="string"||!value.reply.trim()||value.task_id!==undefined&&value.task_id!==context.identity.taskId||value.project_name!==undefined&&value.project_name!==context.manifest.project_name||!Array.isArray(value.material_refs))throw Error("authorization task materials differ");
        // Preserve the existing specification-reference contract. The alternate
        // source is a trusted operator's transcription, not a host signature.
        if(value.material_refs.includes(join(materialRoot,"spec.md"))&&value.material_refs.every(path=>typeof path==="string"&&isAbsolute(path)&&resolve(path)===path&&path.startsWith(materialRoot+"/")))return "spec";
        if(value.material_refs.length!==1)throw Error("source-only authorization requires one original");
        const path=value.material_refs[0],prefix=context.task.taskPath+"/";
        if(typeof path!=="string"||!isAbsolute(path)||resolve(path)!==path||!path.startsWith(prefix))throw Error("source-only authorization path differs");
        const ref=path.slice(prefix.length);
        if(!/^quality\/evidence\/[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(ref))throw Error("source-only authorization requires a task evidence original");
        const source=JSON.parse(context.task.readRecord(ref));
        if(!plain(source)||Object.keys(source).sort().join("\0")!==["goal_created_at","objective","source","thread_id"].join("\0")||source.source!=="user-provided active Codex goal"||typeof source.thread_id!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(source.thread_id)||source.objective!==value.reply||!Number.isSafeInteger(source.goal_created_at)||source.goal_created_at<=0)throw Error("source-only authorization objective or source differs");
        // These are task-local ordinary records, read with the existing task
        // handle's canonical-path/single-link checks. Never read private sessions
        // or accept a capture's claimed host-verification summary as authority.
        const starts=[];
        for(const name of readdirSync(context.task.recordPath("quality/evidence")).filter(name=>/^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(name))){
          // appendRecord preserves the task-start producer's slug. Also inspect
          // top-level declarations in other readable originals: a different
          // filename must not hide a second valid start. Nested/quoted records
          // are context only, not another producer's top-level declaration.
          const namedStart=/(?:^|-)task-start\.json$/.test(name);
          let bytes,record;
          try{bytes=context.task.readRecord(`quality/evidence/${name}`);}catch{
            if(namedStart)throw Error("source-only task-start original is unreadable");
            context.task.readRecord("task.json"); // Do not swallow a changed task identity.
            continue; // Unrelated aliases are never followed by the task reader.
          }
          try{record=JSON.parse(bytes);}catch{
            // Rejection probe only: native JSON decoding validates the string
            // pair and its top-level prefix. Never salvage a broken original
            // as an authorization fact or interpret nested/quoted context.
            let declaredStart=namedStart;
            if(!declaredStart)for(const match of bytes.matchAll(/("(?:[^"\\]|\\[\s\S])*")\s*:\s*("(?:[^"\\]|\\[\s\S])*")/g)){
              try{
                if(JSON.parse(match[1])!=="event"||JSON.parse(match[2])!=="task-start")continue;
                const prefix=JSON.parse(bytes.slice(0,match.index+match[0].length)+"}");
                if(plain(prefix)&&prefix.event==="task-start"){declaredStart=true;break;}
              }catch{ /* Not a coherent top-level string declaration. */ }
            }
            if(declaredStart)throw Error("source-only task-start original is malformed");
            continue; // Invalid unrelated outputs are not authorization inputs.
          }
          if(namedStart&&(!plain(record)||record.event!=="task-start"))throw Error("source-only task-start declaration differs");
          if(plain(record)&&record.event==="task-start"){
            if(!WORKFLOW_STAGES.includes(record.stage))throw Error("source-only task-start stage is invalid");
            if(record.stage==="build-code")starts.push(record);
          }
        }
        if(starts.length!==1)throw Error("source-only authorization task start is not unique");
        const start=starts[0],started=typeof start.created_at==="string"&&/^\d{4}-\d\d-\d\dT/.test(start.created_at)?Date.parse(start.created_at):NaN;
        if(start.task_id!==context.identity.taskId||start.cwd!==context.workspace.worktreeRoot||start.head!==value.head||!Number.isFinite(started)||source.goal_created_at*1000>started||started>Date.parse(value.created_at))throw Error("source-only authorization task/start/head/time differs");
        if(!GIT_OID.test(value.head??"")||git(["cat-file","-t",`${value.head}:specs/${context.identity.taskId}/spec.md`]).trim()!=="blob")throw Error("source-only authorization specification missing at start");
        return `source:${ref}\0${value.reply}`;
      });
      if(materialBindings.some(binding=>binding!=="spec")&&new Set(materialBindings).size!==1)throw Error("earliest source-only authorization is ambiguous");
      if(!/^[a-f0-9]{40,64}$/.test(first.head??"")||git(["rev-parse","--verify",`${first.head}^{commit}`]).trim()!==first.head)throw Error("authorization head is not a commit");
      git(["merge-base","--is-ancestor",context.workspace.baselineCommit,first.head]);git(["merge-base","--is-ancestor",first.head,"HEAD"]);
      implementationBase=first.head;
    }
  }catch{
    // Parser and I/O messages may contain private source bytes or paths. Public
    // status/page diagnostics disclose only this fixed boundary failure.
    gaps.push("implementation base: authorization boundary could not be verified; retained task baseline");
  }
  const deletedPaths=new Set(git(["diff","--name-only","-z","--diff-filter=D",implementationBase,"--"]).split("\0").filter(Boolean));
  const checkPaths=(values,label,expected=null)=>{
    const paths=list(values,label),seen=new Set();
    for(const entry of paths){
      if(!plain(entry)||typeof entry.path!=="string"||!(entry.deleted===true&&entry.sha256===null&&/^[a-f0-9]{64}$/.test(entry.base_sha256??"")||entry.deleted===undefined&&/^[a-f0-9]{64}$/.test(entry.sha256??"")))throw new TypeError(`invalid ${label} path/hash`);
      requireFact(!seen.has(entry.path),`${label}: duplicate ${entry.path}`);seen.add(entry.path);
      const raw=workspaceFile(entry.path);
      if(entry.deleted===true){
        const reallyDeleted=raw===null&&deletedPaths.has(entry.path);
        requireFact(reallyDeleted,`${label}: deletion does not match actual diff ${entry.path}`);
        if(reallyDeleted){const original=execFileSync("git",["show",`${implementationBase}:${entry.path}`],{cwd:context.workspace.worktreeRoot,env:gitMetadataEnvironment(),stdio:["ignore","pipe","pipe"]});requireFact(sha256(original)===entry.base_sha256,`${label}: deletion base bytes differ ${entry.path}`);}
      }else requireFact(raw!==null&&sha256(raw)===entry.sha256,`${label}: changed or missing ${entry.path}`);
    }
    if(expected)requireFact([...expected].sort().join("\0")===[...seen].sort().join("\0"),`${label}: current path denominator differs; missing=${[...expected].filter(p=>!seen.has(p)).join(",")}; extra=${[...seen].filter(p=>!expected.includes?.(p)&&!expected.has?.(p)).join(",")}`);
    return paths;
  };
  const materialPaths=materialFiles.map(p=>`specs/${context.identity.taskId}/${p}`);
  checkPaths(a.materials,"materials",materialPaths);
  const changed=new Set([...git(["diff","--name-only","-z",implementationBase,"--"]).split("\0"),...git(["ls-files","--others","--exclude-standard","-z"]).split("\0")].filter(Boolean));
  const implementationPaths=new Set([...changed].filter(p=>!materialPaths.includes(p)));
  checkPaths(a.implementation,"implementation",implementationPaths);
  const spec=context.artifacts.read("spec.md"),appendix=terminalAppendix(spec);
  const acIds=[...new Set([...appendix.matchAll(/^\s*(?:-\s*(?:\[[ xX]\]\s*)?\*\*(AC-[A-Za-z0-9][A-Za-z0-9_-]*)\*\*|###\s+(AC-[A-Za-z0-9][A-Za-z0-9_-]*)\b|\|\s*`?(AC-[A-Za-z0-9][A-Za-z0-9_-]*)`?\s*\|)/gm)].map(m=>m[1]??m[2]??m[3]))];
  requireFact(acIds.length>0,"acceptance: current spec has no readable declared AC denominator");
  const results=new Set(["pass","fail","inconclusive","deferred","missing","inconsistent","incomplete","unavailable"]);
  if(plain(report)){
    checkPaths(report.materials,"final report materials",materialPaths);
    requireFact(Array.isArray(report.acceptance)&&report.acceptance.map(v=>v?.id).sort().join("\0")===[...acIds].sort().join("\0")&&report.acceptance.every(v=>results.has(v?.result)),"final report: AC denominator or typed result differs");
    requireFact(Array.isArray(report.six_conclusions)&&report.six_conclusions.length===6&&report.six_conclusions.every(v=>typeof v==="string"&&v.trim()),"final report: six human conclusions missing");
    const request=report.continuation_request;
    requireFact(plain(request)&&typeof request.requested==="boolean","final report: continuation request is not declared");
    if(request?.requested===true){if(reference(request.source_ref))read(request.source_ref);else gaps.push("final report: requested continuation has no actual user source");}
    else requireFact(request?.requested===false&&typeof request.reason==="string"&&request.reason.trim(),"final report: no-continuation reason missing");
    if(requireFact(/^[a-f0-9]{40,64}$/.test(report.head??""),"final report: invalid source HEAD")){
      try{
        requireFact(git(["rev-parse","--verify",`${report.head}^{commit}`]).trim()===report.head,"final report: HEAD is not a commit");
        git(["merge-base","--is-ancestor",implementationBase,report.head]);git(["merge-base","--is-ancestor",report.head,"HEAD"]);
        const treePaths=git(["diff","--name-only","-z",implementationBase,report.head,"--"]).split("\0").filter(p=>p&&!materialPaths.includes(p));
        requireFact([...treePaths].sort().join("\0")===[...implementationPaths].sort().join("\0"),"final report: HEAD tree source denominator differs");
        for(const entry of [...(a.implementation??[]),...(report.materials??[])]){
          const exists=git(["ls-tree","-z",report.head,"--",entry.path]).length>0;
          if(entry.deleted===true)requireFact(!exists,`final report: HEAD tree deletion differs ${entry.path}`);
          else if(requireFact(exists,`final report: HEAD tree lacks ${entry.path}`)){
            const bytes=execFileSync("git",["show",`${report.head}:${entry.path}`],{cwd:context.workspace.worktreeRoot,env:gitMetadataEnvironment(),stdio:["ignore","pipe","pipe"],maxBuffer:Math.max(1,workspaceFile(entry.path)?.length??0)});
            requireFact(sha256(bytes)===entry.sha256,`final report: HEAD tree bytes differ ${entry.path}`);
          }
        }
      }catch{gaps.push("final report: HEAD is foreign, unavailable or not bound to this task snapshot");}
    }
  }
  const sourceCurrent=gaps.length===0;
  const projectedAcceptance=[];
  const entries=list(a.acceptance,"acceptance");
  requireFact(entries.map(v=>v?.id).sort().join("\0")===[...acIds].sort().join("\0"),"acceptance: denominator missing, duplicated, or foreign AC");
  function originalVerdict(value,id){
    if(!plain(value))return null;
    if(value.task_id!==undefined&&value.task_id!==context.identity.taskId||value.stage!==undefined&&value.stage!=="build-code")return null;
    const identifiers=[value.id,value.acceptance_criterion_id,value.criterion_id,value.ac,value.ac_id].filter(v=>v!==undefined);
    if(typeof value.task==="string"&&value.task.split(/[^A-Za-z0-9_-]+/).some(v=>v.startsWith("AC-")))identifiers.push(value.task);
    const matches=v=>typeof v==="string"&&(v===id||v.split(/[^A-Za-z0-9_-]+/).includes(id));
    const found=[];
    if(identifiers.some(matches)){
      const verdicts=[value.result,value.conclusion,value.tier,value.independent_status].filter(v=>v!==undefined);
      if(identifiers.some(v=>!matches(v))||verdicts.some(v=>!results.has(v))||new Set(verdicts).size>1)return "inconsistent";
      if(verdicts.length)found.push(verdicts[0]);
    }
    for(const v of Object.values(value))for(const child of Array.isArray(v)?v:plain(v)?[v]:[]){const verdict=originalVerdict(child,id);if(verdict!==null)found.push(verdict);}
    if(found.length)return new Set(found).size===1?found[0]:"inconsistent";
    return null;
  }
  for(const entry of entries){
    const before=gaps.length;
    requireFact(results.has(entry?.result),`acceptance ${entry?.id}: invalid typed result`);
    requireFact(entries.filter(v=>v?.id===entry?.id).length===1,`acceptance ${entry?.id}: duplicated original`);
    requireFact(typeof entry?.current_applicability?.basis==="string"&&entry.current_applicability.basis.trim().length>0,`acceptance ${entry?.id}: current applicability not independently explained`);
    readRefs(entry?.current_applicability?.refs,`acceptance ${entry?.id} current applicability`);
    const sources=classifyEntryRefs(entry);
    const verdicts=[];
    for(const {ref,raw} of sources){
      if(!requireFact(ref.ref!==a.final_report?.ref&&ref.sha256!==a.final_report?.sha256,`acceptance ${entry.id}: final report cannot be its own upstream verdict`))continue;
      if(raw!==null)try{const value=JSON.parse(raw);
        // Any AC-shaped quality/evidence original carrying result+refs is an
        // acceptance-evidence candidate and is validated unconditionally; the
        // self-declared schema_version is not a gate. Legacy plain verdicts
        // ({id:"AC-…", result, refs}) are projected onto the current contract
        // before validation, so an empty/wrong refs list cannot pass. Non-AC
        // proof facts (for example a finding verification with result+refs but
        // finding_id only) keep the originalVerdict path and are not reclassified.
        const candidate = plain(value)&&ref.ref.startsWith("quality/evidence/")&&("result" in value)&&("refs" in value)
          ? (typeof value.acceptance_criterion_id==="string" ? value
            : typeof value.id==="string"&&/^AC-[A-Za-z0-9._:-]+$/.test(value.id)
              ? {schema_version:"acceptance-evidence.v1",acceptance_criterion_id:value.id,result:value.result,refs:value.refs}
              : null)
          : null;
        if(candidate){
          try{validateAcceptanceEvidence(candidate,`acceptance ${entry.id}`);}
          catch(error){gaps.push(`acceptance ${entry.id}: ${error.message}`);}
        }
        const verdict=originalVerdict(value,entry.id);if(verdict!==null)verdicts.push(verdict);}catch{}
    }
    const conflicting=verdicts.includes("inconsistent")||new Set(verdicts).size>1;
    requireFact(!conflicting,`acceptance ${entry.id}: inconsistent applicable original verdicts`);
    requireFact(verdicts.length>0&&verdicts.every(v=>v===entry.result),`acceptance ${entry.id}: no agreed original typed criterion verdict`);
    if(acIds.includes(entry?.id))projectedAcceptance.push({id:entry.id,result:conflicting?"inconsistent":sourceCurrent&&gaps.length===before?entry.result:"incomplete",refs:entry.refs??[],current_applicability:entry.current_applicability??null});
    if(entry?.result!=="pass")gaps.push(`acceptance ${entry?.id}: ${entry?.result??"unknown"}`);
  }
  for(const id of acIds)if(!projectedAcceptance.some(v=>v.id===id))projectedAcceptance.push({id,result:"missing",refs:[],current_applicability:null});
  for(const dimension of ["business_effect","semantic_test_adequacy"]){
    const facet=a[dimension];requireFact(facet?.result==="pass",`${dimension}: not pass`);readRefs(facet?.refs,dimension);
    requireFact(Array.isArray(facet?.coverage_limits),`${dimension}: coverage unknown`);coverage.push(...(facet?.coverage_limits??[]));
    requireFact(Array.isArray(facet?.covered_ac_ids)&&[...facet.covered_ac_ids].sort().join("\0")===[...acIds].sort().join("\0"),`${dimension}: declared AC scope differs`);
    const proofs=list(facet?.proofs,`${dimension} execution proofs`);
    requireFact(proofs.length>0,`${dimension}: no native execution/source proof`);
    for(const proof of proofs){
      if(!proof?.receipt||!proof?.output){gaps.push(`${dimension}: missing receipt/output pair`);continue;}
      const receipt=json(proof.receipt),output=read(proof.output);
      requireFact(receipt.cwd===context.workspace.worktreeRoot&&Array.isArray(receipt.argv)&&receipt.argv.length>0&&receipt.exit_code===0&&!receipt.signal&&!receipt.timed_out&&!receipt.cancelled&&!receipt.truncated&&Number.isFinite(Date.parse(receipt.started_at))&&Number.isFinite(Date.parse(receipt.ended_at)),`${dimension}: not an intact successful native command receipt`);
      const outputPath=typeof receipt.output_ref==="string"?(isAbsolute(receipt.output_ref)?receipt.output_ref:join(context.task.taskPath,receipt.output_ref)):null;
      requireFact(outputPath===join(context.task.taskPath,proof.output.ref)&&output.length>0,`${dimension}: receipt does not bind actual output original`);
      const inputs=checkPaths(proof.inputs,`${dimension} execution inputs`);requireFact(inputs.length>0,`${dimension}: missing source/input binding`);
      if(dimension==="semantic_test_adequacy"){
        const tests=checkPaths(proof.test_sources,`${dimension} assertion sources`);
        requireFact(tests.length>0&&tests.every(test=>(receipt.argv??[]).some(arg=>typeof arg==="string"&&(arg===test.path||resolve(receipt.cwd??"/",arg)===join(context.workspace.worktreeRoot,test.path)))),`${dimension}: actual command does not consume declared assertion sources`);
      }
    }
  }
  let review=null;
  if(a.review)review=json(a.review);else gaps.push("terminal review: missing original");
  if(review){
    requireFact(a.review.ref.startsWith("quality/reviews/")&&review.version==="wh-review-result.v1"&&review.authoritative===false,"terminal review: not the saved canonical producer artifact");
    requireFact(identity(review)&&review.review_scope==="terminal","terminal review: wrong identity or scope");
    const currentReview=typeof row.review_result_ref==="string"?row.review_result_ref:row.review_result_ref?.value;
    requireFact(row.review_origin==="conducted"&&currentReview===a.review.ref,"terminal review: current published review differs from assessed original");
    const providers=list(review.provider_results,"providers");
    requireFact(providers.some(p=>p.status==="completed"&&(p.parse_outcome??p.execution?.parse_outcome)==="ok"),"providers: no completed parsed source");
    for(const p of providers){
      const originalRefs=[p.raw_ref,p.raw_output_ref,p.raw_response_ref,p.output_ref,...(p.evidence_refs??[])].filter(value=>value!==undefined&&value!==null);
      requireFact(originalRefs.length>0,`provider ${p.provider??p.id}: missing raw original`);
      for(const raw of originalRefs){
        if(reference(raw)){read(raw);continue;}
        if(typeof raw!=="string"){gaps.push(`provider ${p.provider??p.id}: unbound raw original`);continue;}
        const relativeRef=isAbsolute(raw)?relative(context.task.taskPath,raw).split("\\").join("/"):raw;
        const bound=(a.provider_raw_refs??[]).find(value=>reference(value)&&value.ref===relativeRef);
        if(bound){read(bound);continue;}
        // Old canonical records own path-only raw refs. The fresh independent
        // verdict must bind their actual bytes; presence alone is insufficient.
        try{context.task.readRecordBytes(relativeRef);}catch(error){if(error.code==="ENOENT")gaps.push(`provider ${p.provider??p.id}: missing raw`);else throw error;}
        gaps.push(`provider ${p.provider??p.id}: raw sha256 not independently bound ${relativeRef}`);
      }
      if(p.status!=="completed"||(p.parse_outcome??p.execution?.parse_outcome)!=="ok")coverage.push(`provider ${p.provider??p.id}: ${p.status??"unknown"}`);
    }
    const findings=list(review.findings,"review findings");
    const reviewGaps=[];
    if(review.conclusion!=="needs_revision"&&review.conclusion!=="pass"&&!(review.conclusion==="reject"&&findings.length>0))reviewGaps.push(`review:${review.conclusion??"unknown"}`);
    for(const member of Array.isArray(review.material_coverage)?review.material_coverage:[])for(const item of [...(member.unread??[]),...(member.undetermined??[])])reviewGaps.push(`coverage:${member.provider}:${item}`);
    for(const provider of providers)if(provider.status!=="completed"||(provider.parse_outcome??provider.execution?.parse_outcome)!=="ok")reviewGaps.push(`provider:${provider.provider??provider.id}`);
    if(reviewGaps.length){
      const closure=a.review_coverage_closure;
      const expected=[...new Set(reviewGaps)].sort();
      const covered=Array.isArray(closure?.covered_gaps)?[...closure.covered_gaps].sort():[];
      const receipts=[...(a.business_effect?.proofs??[]),...(a.semantic_test_adequacy?.proofs??[])].map(v=>v.receipt);
      const closureRefs=readRefs(closure?.refs,"review coverage closure");
      requireFact(closure?.result==="pass"&&sameReference(closure?.review_ref,a.review)&&typeof closure?.basis==="string"&&closure.basis.trim().length>0&&JSON.stringify(expected)===JSON.stringify(covered)&&receipts.length>=2&&receipts.every(ref=>closureRefs.some(v=>sameReference(v.ref,ref)))&&closureRefs.every(v=>receipts.some(ref=>sameReference(v.ref,ref))),"terminal review: unconfirmed coverage lacks independent current scope closure");
    }
    const dispositions=list(a.finding_dispositions,"finding dispositions");
    requireFact(dispositions.length===findings.length,"findings: disposition denominator differs");
    const sourceRef=review.source_ref??a.review_source_ref;
    let reviewedSource=null,sourceBound=false;
    if(sourceRef){
      try{
        const bytes=read(sourceRef,null),manifest=review.ocr?.manifest,entry=Array.isArray(manifest)?manifest.filter(v=>v.path==="source.json"):[];
        reviewedSource=JSON.parse(bytes);
        const subject=review.request?.subject;
        const sourceIdentity=plain(reviewedSource)&&/^[a-f0-9]{40,64}$/.test(reviewedSource.captured_head??"")&&/^[a-f0-9]{40,64}$/.test(reviewedSource.baseline_commit??"")&&(!Object.hasOwn(reviewedSource,"repositories")||Array.isArray(reviewedSource.repositories));
        // source.json is the canonical packet DTO. Some callers also supply a
        // subject; when present its claims must agree, never override the DTO.
        // Legacy direct paths omit repositories; repos/ paths still require
        // their original repository mapping below.
        // Subject is ordinary producer provenance: only its explicit identity
        // claims constrain the independently authenticated source DTO.
        const subjectMatches=subject===undefined||plain(subject)
          &&[["head",reviewedSource.captured_head],["head_commit",reviewedSource.captured_head],["base",reviewedSource.baseline_commit],["base_commit",reviewedSource.baseline_commit]].every(([key,expected])=>!Object.hasOwn(subject,key)||subject[key]===expected)
          &&(!Object.hasOwn(subject,"changed_files")||Array.isArray(subject.changed_files)&&subject.changed_files.every(file=>typeof file==="string"));
        sourceBound=requireFact(entry.length===1&&entry[0].bytes===bytes.length&&entry[0].sha256===sha256(bytes)&&deliveredMaterialId(manifest)===review.request?.material_id&&sourceIdentity&&subjectMatches,"terminal review: original source packet identity differs");
        if(sourceBound){git(["cat-file","-e",`${reviewedSource.captured_head}^{commit}`]);git(["cat-file","-e",`${reviewedSource.baseline_commit}^{commit}`]);git(["merge-base","--is-ancestor",reviewedSource.baseline_commit,reviewedSource.captured_head]);git(["merge-base","--is-ancestor",reviewedSource.captured_head,"HEAD"]);}
        if(review.source_ref&&a.review_source_ref)requireFact(sameReference(review.source_ref,a.review_source_ref),"terminal review: raw source override differs from canonical");
      }catch(error){sourceBound=false;gaps.push(`terminal review: source binding unavailable: ${error.message}`);}
    }
    const originalSnapshot=f=>Object.fromEntries(["provider","path","line","issue"].map(k=>[k,f[k]??null]));
    const locatorMatches=(value,f,index)=>{
      const explicit=f.finding_id??f.id,pointer=`/findings/${index}`;
      if(value.finding_pointer!==undefined)return value.finding_pointer===pointer&&plain(value.original_finding)&&Object.keys(value.original_finding).sort().join("\0")==="issue\0line\0path\0provider"&&Object.entries(originalSnapshot(f)).every(([key,item])=>value.original_finding[key]===item)&&(value.finding_id===undefined||value.finding_id===explicit);
      return typeof explicit==="string"&&value.finding_id===explicit;
    };
    const originalPath=path=>{
      if(!path.startsWith("repos/"))return path;
      if(!sourceBound)return null;
      const repos=(reviewedSource.repositories??[]).filter(repo=>repo.id==="wh"&&path.startsWith(`repos/${repo.id}/`)&&repo.captured_head===reviewedSource.captured_head&&repo.baseline_commit===reviewedSource.baseline_commit&&repo.selected_paths?.includes(path)&&repo.changed_paths?.includes(path));
      const file=path.slice("repos/wh/".length);
      const entries=(review.ocr?.manifest??[]).filter(v=>v.path===path);
      return repos.length===1&&entries.length===1&&(!Object.hasOwn(review.request?.subject??{},"changed_files")||review.request.subject.changed_files.includes(file))&&implementationPaths.has(file)?file:null;
    };
    const riskReplyRefs=new Map();
    for(const [index,f] of findings.entries()){
      const id=f.finding_id??f.id??`/findings/${index}`,ds=dispositions.filter(d=>locatorMatches(d,f,index));
      if(!requireFact(typeof id==="string"&&ds.length===1,`finding ${id}: missing unique disposition`))continue;
      const d=ds[0];requireFact(sameReference(d.original_review_ref,a.review),`finding ${id}: original review mismatch`);
      const rejected=d.status==="rejected_invalid";
      const accepted=d.status==="accepted_risk";
      let acceptedResolved=false;
      if(accepted){
        // accepted_risk is consumed from the authoritative terminal input field
        // risk_acceptances. Each entry is the existing risk-acceptance shape
        // (finding_id, selected_option, reply, reply_ref, accepted_at,
        // authorized_risk_finding_ids); the reply_ref must be a current task
        // confirmation original whose verbatim reply contains this reply.
        const acceptances=Array.isArray(a.risk_acceptances)?a.risk_acceptances:null;
        if(!acceptances){
          gaps.push(`finding ${id}: missing risk_acceptances; a serious risk cannot be accepted by declaration alone`);
        }else{
          const matches=acceptances.filter(v=>v?.finding_id===id);
          if(matches.length!==1){gaps.push(`finding ${id}: risk acceptance denominator differs (${matches.length})`);}
          else{
            const acceptance=matches[0];
            try{
              const pause=deriveSeriousReviewPause({taskId:context.identity.taskId,stage:"build-code",reviewRef:a.review.ref,result:review});
              buildRiskAcceptance({pause,findingId:id,selectedOption:acceptance.selected_option,replyRef:acceptance.reply_ref,reply:acceptance.reply,acceptedAt:acceptance.accepted_at});
              validateRiskAcceptance({acceptance,pause});
              const authorized=Array.isArray(acceptance.authorized_risk_finding_ids)?acceptance.authorized_risk_finding_ids:[];
              requireFact(authorized.includes(id),`finding ${id}: risk acceptance is not authorized by the current decision`);
              requireFact(typeof acceptance.reply==="string"&&acceptance.reply.trim().length>0,`finding ${id}: risk acceptance reply is empty`);
              const replyRef=acceptance.reply_ref;
              requireFact(typeof replyRef==="string"&&replyRef.startsWith("quality/evidence/human-confirmations/")&&!replyRef.includes("\\")&&!replyRef.split("/").some(part=>!part||part==="."||part===".."),`finding ${id}: risk acceptance reply_ref must name a task confirmation original`);
              const original=JSON.parse(context.task.readRecordBytes(replyRef).toString("utf8"));
              requireFact(original?.stage==="build-code"&&typeof original.reply==="string"&&original.reply.includes(acceptance.reply),`finding ${id}: risk acceptance reply differs from the actual user original`);
              // P7/T019: the reply must be an accept-risk decision whose located
              // material reference names *this* review original and *this* finding.
              // A readable reply that authorizes another risk never closes this one.
              const decision=typeof original?.decision==="string"?original.decision:null;
              requireFact(decision==="accept-risk",`finding ${id}: risk acceptance reply authorizes another risk (decision=${JSON.stringify(decision)}；缺 decision 或不是 accept-risk)`);
              const materialRefs=Array.isArray(original?.material_refs)?original.material_refs.filter(v=>typeof v==="string"):[];
              // P7/T019: the locator is the string "<review original ref>#<finding id>",
              // so compare its reference part with the review ref (not with a
              // {ref, sha256} object, which could never match a string).
              const located=materialRefs.some(value=>{const at=value.lastIndexOf("#");if(at<=0)return false;
                const locatorRef=value.slice(0,at).trim(), locatorFinding=value.slice(at+1).trim();
                return locatorFinding===id&&typeof a.review?.ref==="string"&&locatorRef===a.review.ref;});
              requireFact(located,`finding ${id}: risk acceptance reply authorizes another risk (material_refs 没有「本次审查原件 + #${id}」定位项)`);
              const replyOwner=riskReplyRefs.get(replyRef);
              requireFact(!replyOwner||replyOwner===id,`finding ${id}: risk acceptance reply shared across risks (${replyRef} 已授权 ${replyOwner})`);
              riskReplyRefs.set(replyRef,id);
              acceptedResolved=true;
            }catch(error){gaps.push(`finding ${id}: ${error.message}`);}
          }
        }
      }
      requireFact(d.status==="fixed"||rejected||acceptedResolved,`finding ${id}: unresolved; risk acceptance not inferred`);
      if(!rejected&&!accepted)readRefs(d.fix_refs,`finding ${id} fix`);
      const verifications=accepted?[]:readRefs(d.verification_refs,`finding ${id} independent verification`);
      const paths=list(d.affected_paths,`finding ${id} affected paths`);
      const originalPaths=Array.isArray(f.affected_paths)?f.affected_paths:typeof f.file==="string"?[f.file]:typeof f.path==="string"?[f.path]:typeof f.location?.path==="string"?[f.location.path]:[];
      requireFact(originalPaths.length>0&&originalPaths.every(p=>paths.includes(originalPath(p)))&&(rejected||accepted||paths.every(p=>implementationPaths.has(p))),`finding ${id}: affected scope missing/foreign or differs from original finding`);
      if(!accepted)requireFact(verifications.some(({raw,ref})=>{if(raw===null)return false;let proof;try{proof=JSON.parse(raw);}catch{return false;}
        if(!identity(proof)||!locatorMatches(proof,f,index)||proof.result!=="pass"||!sameReference(proof.original_review_ref,a.review)||!independent(proof.reader,`finding ${id} verifier`,ref,id))return false;
        if(rejected&&!requireFact(proof.disposition==="rejected_invalid"&&typeof proof.reason==="string"&&proof.reason.trim().length>0,`finding ${id}: invalidity not independently explained`))return false;
        readRefs(proof.refs,`finding ${id} proof execution`);checkPaths(proof.implementation,`finding ${id} proof`,paths);return true;
      }),`finding ${id}: no bound independent current-byte verification`);
      requireFact(Array.isArray(d.coverage_limits),`finding ${id}: coverage unknown`);coverage.push(...(d.coverage_limits??[]));
    }
    for(const member of Array.isArray(review.material_coverage)?review.material_coverage:[])coverage.push(...(member.unread??[]),...(member.undetermined??[]));
  }
  for(const id of ["AC-BOUND-001","AC-BOUND-002"]){
    const b=a.boundary_checks?.[id];
    if(!acIds.includes(id))continue;
    requireFact(b?.result==="pass",`${id}: no independent final boundary check`);
    const proofs=readRefs(b?.refs,id);
    requireFact(proofs.some(({raw,ref})=>{if(!raw)return false;try{const v=JSON.parse(raw);if(originalVerdict(v,id)!=="pass")return false;
      if(id==="AC-BOUND-001")return true;
      if(!identity(v)||!sameReference(v.final_report,a.final_report)||!independent(v.reader,"post-report reader",ref,id,b))return false;
      const readerBinding=json(v.reader.source_ref),dispatch=readerBinding.dispatch?json(readerBinding.dispatch):readerBinding;
      const inputs=Array.isArray(dispatch.input_refs)?dispatch.input_refs:[];
      if(!requireFact(inputs.some(value=>sameReference(value,a.final_report)),`${id}: actual dispatch did not include this report`))return false;
      const request=report?.continuation_request;
      if(request?.requested===true){
        if(!requireFact(reference(v.continuation)&&sameReference(v.continuation_request_source,request.source_ref),`${id}: requested continuation or user source missing`))return false;
        read(v.continuation);
        if(!requireFact(inputs.some(value=>sameReference(value,v.continuation))&&inputs.some(value=>sameReference(value,request.source_ref)),`${id}: actual dispatch did not include requested continuation/source`))return false;
      }
      return request?.requested===true||request?.requested===false;
    }catch{return false;}}),`${id}: actual post-report independent readback not established`);
  }
  return {status:gaps.length?"incomplete":"pass",terminal_assessment_ref:row.terminal_assessment_ref,
    acceptance:projectedAcceptance,acceptance_denominator:acIds,final_report:a.final_report??null,review_conclusion:review?.conclusion??null,review_result_ref:a.review??null,
    coverage_limits:[...new Set(coverage)],gaps,evidence_refs:refs};
}

const REPLAY_CASES_REF = /^quality\/evidence\/replay-cases\/[A-Za-z0-9._-][A-Za-z0-9._/-]*$/;

// Bind one frozen replay-cases original to the build-code row. Only the real
// run entry writes this pointer; the replay CLI then re-reads the exact bytes.
async function writeReplayCasesBinding(context, reference) {
  return withLock(context.task.taskPath, "workflowhub-build-code-row", async () => {
    if (!reference || Object.keys(reference).sort().join("\0") !== "ref\0sha256"
        || typeof reference.ref !== "string" || !REPLAY_CASES_REF.test(reference.ref) || reference.ref.includes("\\")
        || reference.ref.split("/").some((part) => !part || part === "." || part === "..")
        || !/^[a-f0-9]{64}$/.test(reference.sha256 ?? "")) throw new TypeError("replay_cases_ref must name a task-relative quality/evidence/replay-cases original with sha256");
    const bytes = context.task.readRecordBytes(reference.ref);
    if (sha256(bytes) !== reference.sha256) throw new Error("replay_cases_ref sha256 mismatch");
    let value;
    try { value = JSON.parse(bytes.toString("utf8")); }
    catch { throw new Error("replay_cases_ref must name a readable replay cases JSON original"); }
    if (!value || typeof value !== "object" || !Array.isArray(value.cases)) throw new Error("replay_cases_ref must name a replay cases JSON original with a cases array");
    const rows = readTaskFacts(context.task.taskPath);
    // P24: the binding is read from the row that already carries it, so a later
    // Phase row cannot turn a bound replay into "unbound".
    const current = rows.filter(row => row?.record_kind === "stage" && row.stage === "build-code")
      .find(row => String(row.source ?? "").includes("; replay-cases: ")) ?? currentBuildCodeStageRow(rows);
    if (!current) throw new Error("replay case binding requires an existing build-code facts row");
    const prior = Object.fromEntries([...STAGE_ROW_KEYS, "phase_progress"].filter(key => Object.hasOwn(current, key)).map(key => [key, current[key]]));
    const marker = `; replay-cases: ${reference.ref}#sha256=${reference.sha256}`;
    const source = String(current.source ?? "replay cases binding").includes(marker) ? String(current.source) : `${current.source ?? "replay cases binding"}${marker}`;
    const saved = await writeStageRow(context.task.taskPath, { ...prior, source });
    const readbackRows = readTaskFacts(context.task.taskPath);
    const row = readbackRows.filter(value => value?.record_kind === "stage" && value.stage === "build-code")
      .find(value => String(value.source ?? "").includes("; replay-cases: ")) ?? currentBuildCodeStageRow(readbackRows);
    if (!String(row?.source ?? "").includes(marker)) throw new Error("replay case binding readback differs");
    return { status: "recorded", task_id: context.identity.taskId, stage: "build-code", replay_cases_ref: { ref: reference.ref, sha256: reference.sha256 }, ref: saved.ref };
  });
}

async function writeTerminalAssessmentReference(context, reference) {
  return withLock(context.task.taskPath,"workflowhub-build-code-row",async()=>{
    if(!reference||Object.keys(reference).sort().join("\0")!=="ref\0sha256"||typeof reference.ref!=="string"||!reference.ref.startsWith("quality/evidence/")||reference.ref.includes("\\")||reference.ref.split("/").some(p=>!p||p==="."||p==="..")||!/^[a-f0-9]{64}$/.test(reference.sha256??""))throw new TypeError("terminal_assessment_ref must contain a safe evidence ref and sha256");
    const raw=context.task.readRecordBytes(reference.ref);
    if(sha256(raw)!==reference.sha256)throw new Error("terminal_assessment_ref sha256 mismatch");
    const original=JSON.parse(raw.toString("utf8"));
    if(original.task_id!==context.identity.taskId||original.stage!=="build-code")throw new Error("terminal assessment differs from current task/stage identity");
    const rows=readTaskFacts(context.task.taskPath);
    // P24: the terminal reference stays on the row that already carries it; a
    // later Phase row must not make the terminal fact unreadable.
    const old=rows.filter(r=>r.record_kind==="stage"&&r.stage==="build-code").find(r=>r.terminal_assessment_ref)??currentBuildCodeStageRow(rows);
    const fields=old?Object.fromEntries([...STAGE_ROW_KEYS,"phase_progress"].filter(k=>Object.hasOwn(old,k)).map(k=>[k,old[k]])):{stage:"build-code",source:"terminal-assessment-reference"};
    const saved=await writeStageRow(context.task.taskPath,{...fields,terminal_assessment_ref:reference});
    return {status:"recorded",task_id:context.identity.taskId,stage:"build-code",terminal_assessment_ref:reference,ref:saved.ref,authoritative:false};
  });
}

function thinQuality(context, row) {
  if (!row || row.review_origin === "not_run") return "unknown";
  if (row.review_origin === "unavailable") return "unavailable";
  const ref = typeof row.review_result_ref === "string" ? row.review_result_ref : row.review_result_ref?.value;
  if (typeof ref !== "string" || !ref.startsWith("quality/reviews/") || isAbsolute(ref) || ref.split(/[\\/]/).some(part => part === ".." || part === "")) return "unknown";
  let result;
  try { result = JSON.parse(readPlainInputFile(join(context.task.taskPath, ref), "review result")); }
  catch (error) { if (error.code === "ENOENT") return "unknown"; throw error; }
  const lightImplementation = row.stage === "make-decision" && result.stage === "build-code"
    && result.review_scope === "phase" && result.subject_kind === "phase"
    && result.review_kind === null && result.phase_id === null;
  if (result.task_id !== context.identity.taskId || result.stage !== row.stage && !lightImplementation) throw new Error("review result differs from current row identity");
  if (result.status === "unavailable") return "unavailable";
  // A review is one quality fact; it cannot certify stage completion.
  return ["available", "available-with-failures", "incomplete"].includes(result.status) ? "incomplete" : "unknown";
}

// P1/T004: one read-only composition of the route tables, the physical
// projection and the existing authorization originals. It writes nothing and
// leaves every old status field exactly as it was.
function statusGap(code, message, owner, recovery_condition) {
  return { code, message, owner, recovery_condition };
}
function statusDedupeGaps(rows) {
  const seen = new Set(), out = [];
  for (const gap of rows ?? []) {
    if (!gap) continue;
    const key = `${gap.code ?? ""}\0${gap.message ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(gap);
  }
  return out;
}
function statusRouteAction({ actor, object, source_ref, kind = "read", recovery_condition = null, required = false }) {
  return {
    state: "unknown", kind, actor, object,
    source_ref: typeof source_ref === "string" && source_ref ? source_ref : "runtime/task/delivery-claims.mjs#readRouteCompletion",
    recovery_condition: typeof recovery_condition === "string" && recovery_condition ? recovery_condition : "按既有入口补齐该项原件后重读。",
    required, gaps: [],
  };
}
function statusOperations(plan) {
  if (!Array.isArray(plan?.steps)) return [];
  const base = [...new Set(plan.steps
    .map((step) => (typeof step === "string" ? step : (typeof step?.operation === "string" ? step.operation : step?.step_id)))
    .filter((value) => typeof value === "string" && value.trim() !== ""))];
  // Keep `push-task` as its own scope (task-branch push, operation "push"
  // bound to task_branch) instead of folding it into the target-branch
  // `push`. Also include the grant the execution entry derives for ordinary
  // plans that declare task_branch_push.
  if (plan?.task_branch_push && (base.includes("merge") || base.includes("push")) && !base.includes("push-task")) base.push("push-task");
  return base;
}
function statusResolveAction(action, { actionOriginals, planRef, operations }) {
  const originals = { ...(actionOriginals ?? {}), plan_ref: planRef ?? null, operations };
  return { ...action, state: resolveActionState(action, originals) };
}
function statusReviewRef(value) {
  if (typeof value === "string") return { ref: value, sha256: null };
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (typeof value.ref === "string") return { ref: value.ref, sha256: typeof value.sha256 === "string" ? value.sha256 : null, object_shape: true };
    if (typeof value.value === "string") return { ref: value.value, sha256: null };
  }
  return null;
}
// C-02 only accepts the current task's terminal review original. It reuses the
// same identity/version/scope/current-publication checks the terminal
// assessment applies and keeps the original ref+sha256 instead of degrading it
// to a bare path. A Phase-only review never stands in for the terminal one.
function statusReviewItem({ taskPath, assessment, quality, taskId, stage }) {
  const owner = "审查 owner/审查记录 owner";
  const currentRef = statusReviewRef(quality?.review_result_ref);
  const reviewRef = statusReviewRef(assessment?.review_result_ref);
  const sourceRefs = ["tools/cli/stage-runtime.mjs#terminalAssessmentQuality", reviewRef?.ref, currentRef && currentRef.ref !== reviewRef?.ref ? currentRef.ref : null].filter(Boolean);
  let result = "unknown", coverage = "uncovered", gaps = [], record = null;
  const setFailure = (resultValue, code, message, recovery, ownerValue = owner) => {
    result = resultValue;
    coverage = resultValue === "unavailable" ? "uncovered" : "covered";
    gaps = [statusGap(code, message, ownerValue, recovery)];
  };
  if (!assessment) {
    if (quality?.review_origin === "not_run") setFailure("unknown", "REVIEW_NOT_RUN", "当前行 review_origin=not_run；终末审查事实未运行", "按既有独立审查入口产出终末审查事实后重读。");
    else if (quality?.review_origin === "unavailable") setFailure("unavailable", "REVIEW_UNAVAILABLE", "既有审查来源不可用", "恢复既有审查来源后重读；不可用不是通过。");
    else setFailure("missing", "TERMINAL_REVIEW_MISSING", "无终末审查原件；仅 Phase/其它 review_result_ref 不作为 C-02 终末事实", "按既有终末审查入口产出当前任务 terminal 审查后重读。");
  } else if (!reviewRef) setFailure("missing", "TERMINAL_REVIEW_MISSING", "终末验收原件缺终末审查引用；终末要求审查而无有效原件", "按既有终末审查入口补当前任务 terminal 审查原件后重读。");
  else if (!reviewRef.sha256) setFailure("missing", "TERMINAL_REVIEW_SHA_MISSING", `终末审查引用缺 sha256：${reviewRef.ref}；不能核对版本`, "补带 sha256 的原终末 review ref 后重读。");
  else if (typeof reviewRef.ref !== "string" || !reviewRef.ref.startsWith("quality/reviews/") || reviewRef.ref.includes("..") || typeof taskPath !== "string" || !taskPath) setFailure("unavailable", "TERMINAL_REVIEW_UNREADABLE", `终末审查原件引用不可读或越界：${reviewRef.ref ?? "unknown"}`, "恢复原终末审查原件可读性后重读。");
  else {
    let bytes = null, readFailure = null;
    try { bytes = readFileSync(join(taskPath, reviewRef.ref)); }
    catch (error) { readFailure = error.code === "ENOENT" ? "missing" : "unreadable"; }
    if (readFailure) setFailure("unavailable", "TERMINAL_REVIEW_UNREADABLE", `终末审查原件读不到：${reviewRef.ref}（${readFailure}）`, "恢复原终末审查原件可读性后重读。");
    else if (sha256(bytes) !== reviewRef.sha256) setFailure("missing", "TERMINAL_REVIEW_SHA_MISMATCH", `终末审查原件字节与 ref.sha256 不符（替换引用）：${reviewRef.ref}`, "重新取得原终末审查原件或按其真实 sha256 重读；不把替换件当终末事实。");
    else {
      try { record = JSON.parse(bytes.toString("utf8")); } catch { record = null; }
      const invalid = !record ? "不是可解析 JSON"
        : record.version !== "wh-review-result.v1" ? `version 不是 wh-review-result.v1（${record.version ?? "缺"}）`
          : record.authoritative !== false ? "authoritative 不是 false"
            : record.task_id !== taskId ? `task_id 不是当前任务（${record.task_id ?? "缺"}）`
              : stage && record.stage !== stage ? `stage 不是 ${stage}（${record.stage ?? "缺"}）`
                : record.review_scope !== "terminal" ? `review_scope 不是 terminal（${record.review_scope ?? "缺"}）`
                  : record.subject_kind !== "worktree" ? `subject_kind 不是 worktree（${record.subject_kind ?? "缺"}）` : null;
      if (invalid) setFailure("missing", "TERMINAL_REVIEW_INVALID", `终末审查身份/版本校验失败：${invalid}；ref=${reviewRef.ref} sha256=${reviewRef.sha256}`, "按既有终末审查入口重出当前任务 terminal 审查后重读；不把 Phase 审查当终末。");
      else if (quality?.review_origin !== "conducted" || !currentRef || currentRef.ref !== reviewRef.ref) setFailure("missing", "TERMINAL_REVIEW_INVALID", `当前发布的 review_result_ref 不是本终末审查原件（当前=${currentRef?.ref ?? "缺"}，原件=${reviewRef.ref}）`, "按既有入口发布当前终末审查后重读。");
      else if (currentRef.object_shape && !currentRef.sha256) setFailure("missing", "TERMINAL_REVIEW_SHA_MISSING", `当前发布的 review_result_ref 对象缺 sha256（ref=${currentRef.ref}）；不能确认发布的是同一版本`, "由既有入口发布带 ref+sha256 的当前终末审查引用后重读。");
      else if (currentRef.sha256 && currentRef.sha256 !== reviewRef.sha256) setFailure("missing", "TERMINAL_REVIEW_SHA_MISMATCH", `当前发布的 review_result_ref sha256 与终末审查原件不一致（当前=${currentRef.sha256}，原件=${reviewRef.sha256}）；同路径错误摘要不作为当前版本`, "重新取得当前终末审查原件或按其真实 sha256 重读；不把错误摘要当已验版本。");
      else {
        const reviewGaps = (assessment.gaps ?? []).filter((gap) => /^(terminal review:|providers:|provider |review:|coverage:)/.test(String(gap)));
        if (reviewGaps.length) { result = "partial"; coverage = "covered"; gaps = [statusGap("REVIEW_FACT_PARTIAL", `终末审查记录含失败/未覆盖来源：${reviewGaps.slice(0, 3).join("；")}`, owner, "补齐失败/未覆盖来源或重跑该审查后重读；只显示事实，不证明行为通过。")]; }
        else if (record.status === "available") { result = "complete"; coverage = "covered"; }
        else if (["available-with-failures", "incomplete"].includes(record.status)) { result = "partial"; coverage = "covered"; gaps = [statusGap("REVIEW_FACT_PARTIAL", `既有终末审查记录含失败/未覆盖来源：status=${record.status}`, owner, "补齐失败/未覆盖来源或重跑该审查后重读；只显示事实，不证明行为通过。")]; }
        else if (record.status === "unavailable") { result = "unavailable"; gaps = [statusGap("REVIEW_UNAVAILABLE", "既有终末审查记录 status=unavailable", owner, "恢复既有终末审查来源后重读。")]; }
        else { result = "unknown"; coverage = "uncovered"; gaps = [statusGap("REVIEW_FACT_UNKNOWN", `既有终末审查记录 status=${record.status ?? "unknown"}；不能判为已验`, owner, "核对既有终末审查记录后重读。")]; }
      }
    }
  }
  const finalRef = reviewRef ?? currentRef;
  return {
    id: "C-02", title: "终末审查事实", result, coverage, source_refs: [...new Set(sourceRefs)], gaps,
    ...(reviewRef ? { review_ref: { ref: reviewRef.ref, sha256: reviewRef.sha256 } } : {}),
    evidence_dimensions: { identity: record ? { task_id: record.task_id ?? null, stage: record.stage ?? null, ref: finalRef?.ref ?? null, sha256: finalRef?.sha256 ?? null, review_scope: record.review_scope ?? null } : null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
    action: statusRouteAction({ actor: "审查 owner/审查记录 owner", object: "C-02 终末审查事实", source_ref: sourceRefs[0], recovery_condition: gaps[0]?.recovery_condition ?? null }),
  };
}
async function statusCurrentClose({ context, rows, explicitStage, row, assessment, quality, qualityStatus, workStatus, missing, phaseProgress }) {
  const taskPath = context.task.taskPath;
  const materialRoot = join(context.workspace.worktreeRoot, "specs", context.identity.taskId);
  let taskType = "unknown";
  try { taskType = readTaskTypeFromDecisionLog(context.artifacts.read("decision-log.md")); } catch { taskType = "unknown"; }
  let chain = null, chainError = null;
  try { chain = runFinalChainCheck({ taskPath, materialRoot, workflowRoot: WORKFLOW_ROOT }); }
  catch (error) { chainError = error.message; }
  const reportedLevel = chain ? declaredLevel({ taskPath, materialRoot, report: chain }) : null;
  const steps = Array.isArray(chain?.workflow_steps) ? chain.workflow_steps : null;
  const classification = explicitStage === null
    ? { route: "unknown", subroute: "unknown", stage: null, gaps: [statusGap("STATUS_STAGE_MISSING", "status 缺显式 --stage；路线不可判", "status 调用者", "带显式 --stage 重读")] }
    : classifyRoute({ taskType, declaredLevel: reportedLevel, stage: explicitStage });
  const routeGaps = [...(classification.gaps ?? [])];
  if (chainError) routeGaps.push(statusGap("ROUTE_READER_UNAVAILABLE", `既有路线读取不可用：${chainError}`, "路线读取 owner/运行 owner", "恢复既有路线报告可读性后重读；不默认轻档或完成。"));
  const lastStageRow = [...rows].reverse().find((value) => value?.record_kind === "stage" && typeof value.stage === "string");
  let stageConflict = false;
  if (explicitStage && lastStageRow && lastStageRow.stage !== explicitStage) {
    stageConflict = true;
    routeGaps.push(statusGap("STATUS_STAGE_CONFLICT", `--stage=${explicitStage} 与 facts 最后 stage 行 ${lastStageRow.stage} 不一致`, "任务事实写主/调用者", "核对任务事实与显式 --stage 后重读；不判完成。"));
  }
  routeGaps.push(statusGap("T002_CONTRACT_UNCOVERED", "T002 合同与旧行为基线仍未交付；引用合同与纯判断归属只能按当前入口基线", "T002 作者/合同 owner", "T002 交付五要素合同与旧行为基线后重读；本 Phase 不把 T002 主张写成完成。"));
  let planRef = null, inspected = null, inspectError = null;
  try { planRef = latestDeliveryClosePlanRef({ taskDir: taskPath }); } catch (error) { inspectError = error.message; }
  if (!inspectError) {
    try { inspected = await inspectDeliveryCloseState({ taskDir: taskPath, ...(planRef ? { planRef } : {}) }); }
    catch (error) { inspectError = error.message; }
  }
  // Normal path: inspectDeliveryCloseState already read one originals snapshot
  // into physical_input. If inspect itself failed, read that snapshot exactly
  // once here and hand it to both the projection and the route layer.
  let fallbackActionOriginals = null;
  if (!inspected?.physical_input) {
    try { fallbackActionOriginals = readActionAuthorization({ taskDir: taskPath, ...(planRef ? { planRef } : {}) }); }
    catch { fallbackActionOriginals = null; }
  }
  const physicalInput = inspected?.physical_input ?? {
    task_id: context.identity.taskId, plan: null, plan_ref: null, source_ref: null, actor: "关闭 owner",
    facts: {}, step_records: [], action_originals: fallbackActionOriginals, ...(inspectError ? { read_error: inspectError } : {}),
  };
  const operations = statusOperations(physicalInput?.plan);
  // One snapshot only: the same physical_input.action_originals that fed the
  // projection's physical action also feeds the route items/actions.
  const actionOriginals = physicalInput?.action_originals ?? null;
  let claims = null;
  if (classification.route === "complex" || classification.route === "light" || explicitStage === "build-code") {
    try { claims = readDeliveryClaims({ taskPath }); }
    catch (error) { claims = { status: "unavailable", reason: error.message }; }
  }
  const qualitySlice = { status: qualityStatus, review_origin: quality.review_origin, review_result_ref: quality.review_result_ref };
  const stageQuality = { ...qualitySlice };
  if (assessment) {
    stageQuality.terminal_assessment = assessment;
    stageQuality.terminal_assessment_ref = quality.terminal_assessment_ref ?? null;
    stageQuality.gaps = Array.isArray(assessment.gaps) ? [...assessment.gaps] : [];
  }
  const workProgress = { status: workStatus, stage: explicitStage, missing_materials: missing, ...(phaseProgress ? { phase_progress: phaseProgress } : {}) };
  const projection = deriveCurrentCloseProjection({ task_id: context.identity.taskId, work_progress: workProgress, stage_quality: stageQuality, close: physicalInput });
  const physical = projection.domains.physical_delivery;
  const baseRefs = [
    "runtime/task/delivery-claims.mjs#readRouteCompletion",
    "runtime/stage/stage-content-contracts.mjs#readTaskTypeFromDecisionLog",
    "runtime/stage/current-close-projection.mjs#deriveCurrentCloseProjection",
  ];
  let routeState;
  if (classification.route === "planning" || classification.route === "light") {
    routeState = readRouteCompletion({
      route: classification.route, subroute: classification.subroute, stage: explicitStage, gaps: routeGaps,
      taskPath, materialRoot, repoRoot: WORKFLOW_ROOT, taskType, declaredLevel: reportedLevel,
      steps, claims, quality: qualitySlice, originals: actionOriginals, planRef, operations,
    });
    const resolvedItems = routeState.items.map((item) => ({
      ...item,
      action: (() => {
        const resolved = statusResolveAction(item.action, { actionOriginals, planRef, operations });
        return resolved.kind === "external" && resolved.state === "waiting"
          ? { ...resolved, gaps: [...(resolved.gaps ?? []), ...(item.gaps ?? [])] }
          : resolved;
      })(),
    }));
    const itemActions = resolvedItems.map((item) => item.action);
    const actions = [...itemActions, ...(physical.action ? [physical.action] : [])];
    const gaps = statusDedupeGaps([...(routeState.gaps ?? []), ...actions.flatMap((action) => action.gaps ?? [])]);
    routeState = { ...routeState, producer: "status", stage: explicitStage, stage_source: "status --stage", items: resolvedItems, actions, gaps };
    routeState.state = stageConflict ? "unknown" : aggregateRouteState({ route: classification.route, items: resolvedItems, actions, gaps });
  } else if (classification.route === "complex" && explicitStage !== "build-code") {
    routeState = {
      schema_version: "route-state.v1", producer: "status", route: "complex", subroute: "complex",
      stage: explicitStage, stage_source: "status --stage", state: stageConflict ? "unknown" : "in_progress",
      items: [], gaps: statusDedupeGaps(routeGaps), actions: [], source_refs: baseRefs,
    };
  } else if (classification.route === "complex") {
    const owner = "build-code 路线 owner";
    const items = [];
    // C-01: the existing terminal assessment; the missing concurrency carrier
    // means an otherwise-passing terminal is still unknown/uncovered.
    if (!assessment) {
      const gaps = [statusGap("TERMINAL_ASSESSMENT_MISSING", "build-code 当前行没有可读终末原件；物理或材料就绪不能替代终末", "build-code 路线 owner/T008 终末读者", "补当前终末验收原件后重读；不得用物理或材料就绪替代。")];
      items.push({
        id: "C-01", title: "复杂终末验收项", result: "unknown", coverage: "uncovered",
        source_refs: ["tools/cli/stage-runtime.mjs#terminalAssessmentQuality"], gaps,
        evidence_dimensions: { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
        action: statusRouteAction({ actor: owner, object: "C-01 复杂终末验收项", source_ref: "tools/cli/stage-runtime.mjs#terminalAssessmentQuality", recovery_condition: gaps[0].recovery_condition }),
      });
    } else {
      const acceptance = Array.isArray(assessment.acceptance) ? assessment.acceptance : [];
      const passed = acceptance.filter((entry) => entry?.result === "pass").length;
      const assessmentGaps = (assessment.gaps ?? []).map((message) => statusGap("TERMINAL_ACCEPTANCE_GAP", String(message), owner, "按既有终末验收入口补齐缺件或复核后重读。"));
      let result = "missing", coverage = "covered", gaps = assessmentGaps;
      if (assessment.status === "pass") {
        result = "unknown"; coverage = "uncovered";
        gaps = [statusGap("CONCURRENCY_CARRIER_UNCOVERED", "当次终末验收没有统一的既有并发/资源域载体；终末验收项不判成立", "T009/运行 owner", "由 T009/运行 owner 确认同一时窗与资源域的既有载体或交真实并发原件后重读；P1 不构造正例。")];
      } else if (passed > 0) {
        result = "partial";
        if (!gaps.length) gaps = [statusGap("TERMINAL_ACCEPTANCE_PARTIAL", "终末验收仅部分 AC 成立", owner, "按既有终末验收入口补齐其余 AC 后重读。")];
      } else if (!gaps.length) gaps = [statusGap("TERMINAL_ACCEPTANCE_MISSING", "终末验收 AC 不成立", owner, "按既有终末验收入口补齐缺件或复核后重读。")];
      const evidenceRefs = Array.isArray(assessment.evidence_refs) ? assessment.evidence_refs.map((entry) => entry?.ref).filter(Boolean) : [];
      items.push({
        id: "C-01", title: "复杂终末验收项", result, coverage,
        source_refs: [...new Set(["tools/cli/stage-runtime.mjs#terminalAssessmentQuality", quality.terminal_assessment_ref, ...evidenceRefs].filter(Boolean))],
        gaps,
        evidence_dimensions: {
          identity: { task_id: context.identity.taskId, terminal_assessment_ref: quality.terminal_assessment_ref ?? null },
          location: null, time: null,
          input: { acceptance_denominator: assessment.acceptance_denominator ?? null },
          output: { acceptance: acceptance.length, passed }, real_user_action: null, concurrency: null,
        },
        action: statusRouteAction({ actor: owner, object: "C-01 复杂终末验收项", source_ref: "tools/cli/stage-runtime.mjs#terminalAssessmentQuality", recovery_condition: gaps[0]?.recovery_condition ?? null }),
      });
    }
    items.push(statusReviewItem({ taskPath, assessment, quality, taskId: context.identity.taskId, stage: explicitStage }));
    // C-03: the physical domain from the same projection input, action kept in
    // the projection's single branch.
    {
      const sourceRefs = ["runtime/stage/current-close-projection.mjs#derivePhysicalDeliveryStatus", "core/task-close.mjs#inspectDeliveryCloseState", physicalInput?.plan_ref, physicalInput?.source_ref].filter(Boolean);
      const completedSteps = Array.isArray(physicalInput?.step_records) ? physicalInput.step_records.filter((step) => step?.status === "completed").length : 0;
      const failed = Array.isArray(physical.failed_steps) ? physical.failed_steps : [];
      let result = "missing", coverage = "covered", gaps = [];
      if (physical.status === "removed") result = "complete";
      else if (physical.status === "not_applicable_recorded") { result = "not_applicable"; coverage = "not_applicable"; }
      else if (physical.status === "incomplete") {
        result = completedSteps > 0 ? "partial" : "missing";
        if (failed.length) gaps = [statusGap("CLOSE_STEP_FAILED", `物理步骤失败：${failed.map((step) => step.operation ?? step.step_id ?? "unknown").join(", ")}`, "关闭 owner/实施者", physical.action?.recovery_condition ?? "先读回失败步骤现场并补做未完成动作。")];
        else if ((physical.missing_facts ?? []).length) gaps = [statusGap("CLOSE_FACT_MISSING", `物理事实缺失：${physical.missing_facts.join(", ")}`, "关闭 owner/实施者", physical.action?.recovery_condition ?? "补齐未完成物理动作并现场读回。")];
        else if ((physical.missing_actions ?? []).length) gaps = [statusGap("CLOSE_ACTION_MISSING", `物理动作缺失：${physical.missing_actions.join(", ")}`, "关闭 owner/实施者", physical.action?.recovery_condition ?? "补齐未完成物理动作并现场读回。")];
        else gaps = [statusGap("CLOSE_INCOMPLETE", "物理交付未完成", "关闭 owner/实施者", physical.action?.recovery_condition ?? "补齐未完成动作并现场读回。")];
      } else if (physical.status === "unknown") { result = "unknown"; coverage = "uncovered"; gaps = [statusGap("CLOSE_STATE_UNKNOWN", physical.reason ?? "物理状态身份不足或冲突", "关闭 owner", "补齐任务身份或冲突原件后重读。")]; }
      else if (physical.status === "unavailable") { result = "unavailable"; coverage = "uncovered"; gaps = [statusGap("CLOSE_READ_UNAVAILABLE", physical.reason ?? "物理现场读取失败", "关闭 owner/运行 owner", "恢复物理现场与 close 原件读取后重读。")]; }
      else gaps = [statusGap("CLOSE_NOT_STARTED", "没有 close plan；物理交付未开始", "关闭 owner", physical.action?.recovery_condition ?? "先按原入口准备并确认 close plan 后再读回。")];
      const action = physical.action ?? statusRouteAction({ actor: "关闭 owner", object: "C-03 物理交付六态与动作", source_ref: sourceRefs[0], recovery_condition: gaps[0]?.recovery_condition ?? null });
      items.push({
        id: "C-03", title: "物理交付六态与动作", result, coverage, source_refs: sourceRefs, gaps, action,
        evidence_dimensions: {
          identity: physicalInput?.plan ? { task_id: physicalInput.task_id ?? context.identity.taskId, plan_ref: physicalInput.plan_ref ?? null } : null,
          location: null, time: null,
          input: { plan_hash: physical.plan_hash ?? null },
          output: { status: physical.status, failed_steps: failed }, real_user_action: null, concurrency: null,
        },
      });
    }
    // C-04: claims, closeout and red-delivery signals.
    {
      const sourceRefs = ["runtime/task/delivery-claims.mjs#readDeliveryClaims", "runtime/task/delivery-claims.mjs#readCloseoutConsumers", claims?.gate?.ref, claims?.closeout?.envelope_ref, "quality/evidence/handoff/build-code-handoff-envelope.json"].filter(Boolean);
      let result = "unknown", coverage = "uncovered", gaps = [], raw_result;
      if (!claims) gaps = [statusGap("DELIVERY_CLAIMS_UNAVAILABLE", "未取得既有 readDeliveryClaims 结果；不显示为已验", "运行 owner", "由既有 readDeliveryClaims 读取当前任务后重读。")];
      else if (claims.status === "unavailable") { result = "unavailable"; gaps = [statusGap("DELIVERY_CLAIMS_UNAVAILABLE", `既有交付 claims 读取失败：${claims.reason ?? "unknown"}`, "运行 owner", "恢复既有交付 claims 读面后重读。")]; }
      else if (claims.status === "not_required") { result = "not_applicable"; coverage = "not_applicable"; raw_result = "not_required"; }
      else if (claims.status === "pass" && claims.closeout?.status === "pass") {
        gaps = [statusGap("CONCURRENCY_CARRIER_UNCOVERED", "当次交付 claims/closeout 通过但缺统一的既有并发/资源域载体；不判成立", "T009/运行 owner", "由 T009/运行 owner 确认同一时窗与资源域的既有载体或交真实并发原件后重读；P1 不构造正例。")];
      } else if (claims.status === "pass") {
        result = "partial"; coverage = "covered";
        gaps = (claims.closeout?.gaps ?? []).map((message) => statusGap("CLOSEOUT_FAILED", String(message), "关闭 owner", "按既有 closeout 原件入口补齐终末证据/四类事实/真实使用者/成本/风险后重读。"));
        if (!gaps.length) gaps = [statusGap("CLOSEOUT_NOT_PASSED", `closeout status=${claims.closeout?.status ?? "unknown"}；不判完成`, "关闭 owner", "按既有 closeout 原件入口补齐后重读。")];
      } else {
        const entries = [
          ["implemented", claims.claims?.implemented, claims.claim_codes?.implemented],
          ["verified", claims.claims?.verified, claims.claim_codes?.verified],
        ];
        const passed = entries.filter(([, entry]) => entry?.status === "pass").length;
        result = passed > 0 ? "partial" : "missing"; coverage = "covered";
        for (const [name, entry, code] of entries) {
          if (entry?.status === "pass") continue;
          gaps.push(statusGap(code ?? `CLAIM_${name.toUpperCase()}_FAILED`, `${name}: ${entry?.reasons?.[0] ?? entry?.status ?? "未取得"}`, "交付 claims owner/运行 owner", "按既有 verify --action=execute 或声明 gate 入口重跑并留真实原件后重读。"));
        }
        if (claims.closeout?.status === "fail") gaps.push(statusGap("CLOSEOUT_FAILED", `closeout: ${claims.closeout.gaps?.[0] ?? "fail"}`, "关闭 owner", "按既有 closeout 原件入口补齐后重读。"));
      }
      items.push({
        id: "C-04", title: "交付 claims、closeout 与红交付信号", result, coverage, source_refs: sourceRefs, gaps,
        ...(raw_result ? { raw_result } : {}),
        evidence_dimensions: (() => {
          const closeout = claims?.closeout ?? null;
          const finalEvidence = closeout?.final_evidence ?? null;
          return {
          identity: claims?.gate ? { task_id: claims.task_id ?? null, head: claims.gate.head ?? null, ref: claims.gate.ref ?? null, sha256: claims.gate.sha256 ?? null } : null,
          location: { workspace: claims?.gate?.workspace ?? null, worktree: claims?.worktree?.path ?? null, cwd: finalEvidence?.cwd ?? null },
          time: finalEvidence?.executed_at ? { executed_at: finalEvidence.executed_at } : null,
          input: { baseline: claims?.gate?.baseline ?? null, material_sha256: claims?.material?.sha256 ?? null, argv: finalEvidence?.argv ?? null },
          output: finalEvidence?.stdout_ref ? { ref: finalEvidence.stdout_ref, readable: Boolean(taskPath && existsSync(join(taskPath, finalEvidence.stdout_ref))) } : null,
          real_user_action: closeout?.real_user_action ?? null,
          concurrency: null,
          };
        })(),
        action: statusRouteAction({ actor: "运行 owner/T009/关闭 owner", object: "C-04 交付 claims、closeout 与红交付信号", source_ref: sourceRefs[0], recovery_condition: gaps[0]?.recovery_condition ?? null }),
      });
    }
    const resolvedItems = items.map((item) => (item.id === "C-03" ? item : {
      ...item,
      action: statusResolveAction(item.action, { actionOriginals, planRef, operations }),
    }));
    const itemActions = resolvedItems.map((item) => item.action);
    const actions = [...new Set(itemActions)];
    const gaps = statusDedupeGaps([...routeGaps, ...resolvedItems.flatMap((item) => item.gaps ?? []), ...actions.flatMap((action) => action.gaps ?? [])]);
    const derivedState = stageConflict || !assessment ? "unknown" : aggregateRouteState({ route: "complex", items: resolvedItems, actions, gaps });
    routeState = {
      schema_version: "route-state.v1", producer: "status", route: "complex", subroute: "complex",
      stage: explicitStage, stage_source: "status --stage", state: derivedState,
      items: resolvedItems, gaps, actions, source_refs: baseRefs,
    };
  } else {
    routeState = {
      schema_version: "route-state.v1", producer: "status", route: "unknown", subroute: "unknown",
      stage: explicitStage, stage_source: "status --stage", state: "unknown",
      items: [], gaps: statusDedupeGaps(routeGaps), actions: [], source_refs: baseRefs,
    };
  }
  // Route-level source_refs and action source_ref values must be portable
  // openable refs: relativize task paths and drop directory/host refs for both
  // the light/planning reader and the complex inline items (P3 may filter
  // further on display). An action source outside the task root becomes null
  // plus a named gap, never a fabricated path.
  const normalizeRouteAction = (action) => (action ? portableActionSourceRef(action, taskPath) : action);
  const actionAddedGaps = [];
  const publicItems = (routeState.items ?? []).map((item) => {
    const action = normalizeRouteAction(item.action);
    if (action !== item.action) {
      const added = (action.gaps ?? []).slice((item.action?.gaps ?? []).length);
      if (added.length) {
        actionAddedGaps.push(...added);
        return { ...item, source_refs: publicSourceRefs(item.source_refs, taskPath), action, gaps: [...(item.gaps ?? []), ...added] };
      }
    }
    return { ...item, source_refs: publicSourceRefs(item.source_refs, taskPath), action };
  });
  const publicActions = (routeState.actions ?? []).map((action) => {
    const normalized = normalizeRouteAction(action);
    if (normalized !== action) actionAddedGaps.push(...(normalized.gaps ?? []).slice((action.gaps ?? []).length));
    return normalized;
  });
  const publicRouteState = {
    ...routeState,
    items: publicItems,
    actions: publicActions,
    gaps: statusDedupeGaps([...(routeState.gaps ?? []), ...actionAddedGaps.map((gap) => ({ ...gap }))]),
    source_refs: publicSourceRefs(routeState.source_refs, taskPath),
  };
  const publicPhysicalAction = portableActionSourceRef(physical.action, taskPath);
  const publicProjection = publicPhysicalAction !== physical.action
    ? { ...projection, domains: { ...projection.domains, physical_delivery: { ...physical, action: publicPhysicalAction } } }
    : projection;
  return { ...publicProjection, route_state: publicRouteState };
}

function requireOptions(values, names, operation) {
  const allowed = new Set(names);
  const unknown = Object.keys(values).filter((key) => !allowed.has(key));
  if (unknown.length) throw new TypeError(`${operation} has unknown options: ${unknown.join(", ")}`);
}

// A real provider spawn/permission failure is post-dispatch, but the caller
// still needs the provider names, the config path and the next executable step.
function enrichOcrProviderDiagnostic(result, trustedContext) {
  if (!result || result.status !== "unavailable" || result.error?.diagnostic) return result;
  const failures = (result.provider_results ?? []).filter((member) => member && member.status !== "completed");
  if (failures.length === 0) return result;
  const names = failures.map((member) => member.provider).filter((name) => typeof name === "string");
  const configPath = trustedContext?.trusted?.config ?? null;
  return {...result, error:{...(result.error ?? {}),
    diagnostic:{field:"provider",expected:"installed provider executable for every selected route provider",
      actual:failures.map((member) => ({provider:member.provider ?? null,code:member.error?.code ?? "PROVIDER_FAILED",message:member.error?.message ?? null})),
      ...(configPath === null ? {} : {config_path:configPath}),
      next_action:`install or repair the executable for ${names.length ? names.join(", ") : "the selected providers"} (providers.<id>.command in ${configPath ?? "the 3rd-review config"}), then rerun the review`},
  }};
}

async function recordTaskReview(context, input, values, services = {}) {
    if(!input || typeof input!=="object" || Array.isArray(input) || !input.request || input.result!==undefined) throw new TypeError("review --action=record requires a request; importing caller-authored results is retired");
    const original=input.request;
    if(original.stage!==undefined && original.stage!==values.stage) throw new TypeError("review request stage differs from CLI stage");
    const request={...original,stage:values.stage,activation_cohort:context.manifest.activation_cohort ?? "pre"};
    const isPhase=values.stage==="build-code" && (request.review_kind ?? request.reviewKind ?? null)===null && (request.review_scope ?? request.reviewScope ?? "phase") === "phase";
    if(isPhase) {
      request.review_scope=request.review_scope ?? request.reviewScope ?? "phase";
      request.phase_id=request.phase_id ?? request.phaseId ?? values["phase-id"] ?? null;
      request.subject_kind=request.subject_kind ?? "phase";
    }
    // P2/T007 (F-A): a Phase with no build-code row is refused BEFORE the review
    // runs, not after. Refusing only at publication time left an unreferenced
    // review original on disk and burned a whole OCR dispatch for a review that
    // could never be attached to a row. The same refusal is repeated under the
    // lock below, so a row that disappears mid-run is still caught.
    const earlyPhase=values.stage==="build-code"?((request.phase_id??request.phaseId??values["phase-id"])??null):null;
    if(earlyPhase!==null&&!buildCodeRowForPhase(readTaskFacts(context.task.taskPath),earlyPhase))throw Object.assign(new Error(
      `REVIEW_PHASE_ROW_MISSING: 没有 Phase ${earlyPhase} 的 build-code 行，审查原件不生成、不派发；`
      + `先跑该 Phase 的开工（stage-runtime run --action=execute --input 带 phase_id=${earlyPhase} 的游标），再提交这次审查`),
    {code:"REVIEW_PHASE_ROW_MISSING",phase_id:earlyPhase});
    const reviewReadScope=trustedReviewReadScope(context,request,typeof services.resolveReviewReadScope==='function' ? services.resolveReviewReadScope({task:context.task,workspace:context.workspace,stage:request.stage,phaseId:request.phase_id??null}) : undefined);
    assertRawExecutionFilesDescriptor(request);
    request.materials = resolveMaterialRefs(context, request.materials,reviewReadScope);
    // R16/P25 — a planning direction review may only judge the outline version
    // the user actually confirmed. The request declares the confirmation and the
    // outline it wants to review; this branch reads the confirmation original,
    // proves the outline ref is one of its recorded bindings, and writes the
    // confirmation ref plus both digests into `request.subject` (which the
    // recorder keeps verbatim). It runs before the runner is even constructed, so
    // a mismatch dispatches zero providers and leaves no review original.
    // Only the planning route's direction review (step 6) binds to the step-5
    // confirmation. The root/complex route has its own direction review with the
    // same stage/track tuple and no planning confirmation, so the route is read
    // from the task's own decision-log (or an explicit planning declaration).
    let planningReview = request.planning === true || request.flow === "planning";
    if (!planningReview) {
      try { planningReview = readTaskTypeFromDecisionLog(context.artifacts.read("decision-log.md")) === "规划任务"; }
      catch { planningReview = false; }
    }
    if (request.stage === "make-decision" && (request.review_track ?? request.reviewTrack) === "direction" && planningReview) {
      const planningInputGap = (message, code = "PLANNING_REVIEW_INPUT_MISSING") => Object.assign(new TypeError(`${code}: ${message}`), { code });
      const planned = request.planning_binding;
      if (!planned || typeof planned !== "object" || Array.isArray(planned)
          || typeof planned.confirmation_ref !== "string" || !planned.confirmation_ref.trim()
          || typeof planned.outline_ref !== "string" || !planned.outline_ref.trim()) {
        throw planningInputGap("规划方向审必须给 planning_binding: {confirmation_ref, outline_ref}");
      }
      const taskRoot = context.task.taskPath, worktreeRoot = context.workspace.worktreeRoot;
      let confirmationPath, outlinePath;
      try {
        confirmationPath = resolveMaterialRefPath({ ref: planned.confirmation_ref, taskRoot, worktreeRoot });
        outlinePath = resolveMaterialRefPath({ ref: planned.outline_ref, taskRoot, worktreeRoot });
      } catch (error) { throw planningInputGap(`规划方向审的材料 ref 读不到：${error.message}`); }
      let confirmationBytes, confirmation;
      try {
        const stat = lstatSync(confirmationPath);
        if (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1) throw new Error("不是单链接普通文件");
        confirmationBytes = readFileSync(confirmationPath);
        confirmation = JSON.parse(confirmationBytes.toString("utf8"));
      } catch (error) { throw planningInputGap(`规划方向审读不到确认记录：${planned.confirmation_ref}（${error.message}）`); }
      if (!confirmation || typeof confirmation !== "object" || Array.isArray(confirmation)
          || confirmation.stage !== "make-decision" || confirmation.decision !== "approve-outline"
          || typeof confirmation.reply !== "string" || !confirmation.reply.trim()) {
        throw planningInputGap(`确认记录必须是 make-decision / approve-outline（第 5 步骨架确认）且有真实答复：${planned.confirmation_ref}`);
      }
      const bounds = Array.isArray(confirmation.material_bindings) ? confirmation.material_bindings : [];
      const bound = bounds.find((binding) => binding && typeof binding.ref === "string" && resolve(binding.ref) === outlinePath);
      if (!bound || typeof bound.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(bound.sha256)) {
        throw planningInputGap(`确认记录没有绑定本次要审的大纲：${planned.outline_ref}`, "PLANNING_REVIEW_VERSION_MISMATCH");
      }
      const declared = original.materials && typeof original.materials === "object" && !Array.isArray(original.materials)
        ? original.materials.convergence_outline : undefined;
      if (!declared || typeof declared !== "object" || Array.isArray(declared)
          || typeof declared.ref !== "string" || typeof declared.sha256 !== "string") {
        throw planningInputGap("规划方向审必须在 materials.convergence_outline 给 {ref, sha256}");
      }
      const versionMismatch = declared.ref !== planned.outline_ref || declared.sha256 !== bound.sha256
        || (planned.outline_sha256 !== undefined && planned.outline_sha256 !== bound.sha256);
      if (versionMismatch) {
        throw planningInputGap("声明的骨架 ref/sha256 与确认记录里那条绑定不相等：审的不是用户确认的那一版", "PLANNING_REVIEW_VERSION_MISMATCH");
      }
      request.subject = {
        ...(request.subject && typeof request.subject === "object" && !Array.isArray(request.subject) ? request.subject : {}),
        planning_binding: {
          confirmation_ref: planned.confirmation_ref,
          confirmation_sha256: sha256(confirmationBytes),
          outline_ref: planned.outline_ref,
          outline_sha256: bound.sha256,
        },
      };
      delete request.planning_binding;
    }
    // A unit request names its identity in materials.unit; the result echoes that
    // identity in the existing `surface` field (unit/card, unit/section, …) so a
    // reader can see which unit face judged, not just that build-code ran.
    // Bad non-unit material shapes retain the recorder/runner's original diagnosis.
    const unitIdentity=request.materials!=null&&Object.hasOwn(request.materials,"unit")?reviewUnitFromInput(request):null;
    const codeUnit=unitIdentity?.rule.source_bundle==="diff";
    if(unitIdentity)request.surface=codeUnit ? "code" : unitIdentity.surface;
    // A run-phase label is ordinary provenance, never permission to bypass the
    // existing code/tier/OCR executor. Strip only its material identity marker.
    if(codeUnit){request.unit=unitIdentity.unit;request.materials=Object.fromEntries(Object.entries(request.materials).filter(([key])=>key!=="unit"));}
    const codeSurface=request.stage === STAGE.BUILD_CODE
      && (request.review_kind ?? request.reviewKind ?? null)===null && request.surface!=="document";
    if(codeSurface)request.surface="code";
    // A caller-provided surface label must not let a build-code request with
    // execution_files skip the code-surface S0 binding.
    if(!codeSurface && request.stage === STAGE.BUILD_CODE && request.materials && typeof request.materials === "object" && Object.hasOwn(request.materials, "execution_files")){
      throw Object.assign(new TypeError("MATERIAL_INCOMPLETE: execution_files on a build-code review requires the code surface; a caller surface label cannot bypass the frozen S0 binding"),{code:"MATERIAL_INCOMPLETE"});
    }
    // Reader-only storage-root adaptation: the authenticated workspace is never mutated or published as this root.
    // Reuses P1's unchanged stable reader; only this task's ordinary review JSON is admitted.
    const readSupplementRecord=({record_ref,record_sha256})=>{
      if(typeof record_ref!=="string"||!/^quality\/reviews\/[^/\\]+\.json$/.test(record_ref)||record_ref.includes(".."))throw Object.assign(new Error("supplement ref must name this task's ordinary review JSON"),{code:"TASK_FILE_INVALID"});
      const storageContext={task:context.task,workspace:{worktreeRoot:context.task.taskPath}};
      return Buffer.from(resolveMaterialRefs(storageContext,{record:{ref:record_ref,sha256:record_sha256}}).record,"utf8");
    };
    const runner=async (current,options)=>{
      const whReview=typeof services.runReviewRound==="function" ? services.runReviewRound : runSimpleReview;
      if(!codeSurface)return whReview(current,{...options,readSupplementRecord,onManagedStall:services.onManagedStall ?? writeManagedStallDiagnostic});
      const materialPreflight=validateReviewCallerMaterials(current);
      if(materialPreflight)return {...materialPreflight,executor:"ocr"};
      // Only the current user config and trusted review route are missing inputs
      // at this dispatch point; installed-provider failure stays a post-dispatch
      // fact and unrelated doctor/status/draft entries never reach this gate.
      const dispatchPrecheck=precheckForActions(["review"],{requestedStage:current.stage,
        requestedTrack:current.review_track??current.reviewTrack??null,
        requestedReviewKind:current.review_kind??current.reviewKind??null});
      const missingInput=dispatchPrecheck.missing[0];
      if(missingInput)return {status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",
        error:{code:"ROUTE_UNAVAILABLE",message:redactProviderHostPaths(String(missingInput.message)),
          diagnostic:{field:missingInput.id,expected:"current user configuration and trusted review route",
            actual:missingInput.code??missingInput.status,next_action:missingInput.next_action??"repair the reported review input before dispatch"}}};
      const detection=detectOcr();
      const ocrNextAction="install open-code-review at version 1.12.9 or newer (the open-code-review/ocr CLI on PATH), then verify with `ocr --version`; no substitute executor is used";
      if(detection.status==="unavailable")return {status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",error:{code:detection.error?.code ?? "OCR_DETECTION_UNAVAILABLE",message:detection.reason,detected_by:detection.detected_by,
        diagnostic:{field:"ocr",expected:"open-code-review >= 1.12.9 on PATH",actual:String(detection.reason),next_action:ocrNextAction}}};
      if(detection.status==="not_installed")return {status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",error:{code:"OCR_NOT_INSTALLED",message:detection.reason,detected_by:detection.detected_by,
        diagnostic:{field:"ocr",expected:"open-code-review >= 1.12.9 on PATH",actual:String(detection.reason),next_action:ocrNextAction}}};
      const onProviderHealth=services.onOcrProviderHealth ?? writeOcrProviderHealthDiagnostic;
      if(typeof onProviderHealth!=="function")throw new TypeError("OCR health observer must be a function");
      const ocrRunner=services.runOcrDelegationRound;
      let bundle,sourceMetadata=null;
      const retainSource=result=>sourceMetadata?{...result,...sourceMetadata,ocr:{...result.ocr,...sourceMetadata.ocr}}:result;
      try {
        try{bundle=prepareTaskBoundBuildCodeReviewBundle(context,current,{reviewReadScope});}catch(error){return retainSource({status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",error:{code:error.code??"ROUTE_UNAVAILABLE",message:redactProviderHostPaths(String(error.message)),diagnostic:{field:"materials/route",expected:"current task-bound materials and trusted route",actual:"invalid",next_action:"repair the reported input or route before dispatch"}}});}
        const sourceBytes=readPlainInputFile(join(bundle.bundleRoot,"source.json"),"review source",null),sourceEntries=(bundle.manifest??bundle.deliveryManifest).filter(v=>v.path==="source.json");
        if(sourceEntries.length!==1||sourceEntries[0].bytes!==sourceBytes.length||sourceEntries[0].sha256!==sha256(sourceBytes))throw new Error("review source bytes differ from packet manifest");
        const digest=sha256(sourceBytes),reviewsDir=join(context.task.taskPath,"quality/reviews");let sourceRef=null;
        for(const name of existsSync(reviewsDir)?readdirSync(reviewsDir):[]){
          if(!name.endsWith(".json"))continue;
          const prior=JSON.parse(context.task.readRecordBytes(`quality/reviews/${name}`).toString("utf8"));
          if(prior.task_id!==context.identity.taskId||prior.source_ref?.sha256!==digest)continue;
          const priorBytes=context.task.readRecordBytes(prior.source_ref.ref);
          if(priorBytes.equals(sourceBytes)){sourceRef=prior.source_ref;break;}
        }
        if(!sourceRef){const path=await context.task.appendRecord({dir:"quality/evidence",slug:"review-source",ext:"json",bytes:sourceBytes});sourceRef={ref:relative(context.task.taskPath,path).split("\\").join("/"),sha256:digest};}
        sourceMetadata={source_ref:sourceRef,material_id:bundle.materialId,ocr:{manifest:bundle.manifest??bundle.deliveryManifest}};
        const manifestHandoff=process.env.WORKFLOWHUB_REVIEW_MANIFEST_OUT;
        if(typeof manifestHandoff==="string"&&manifestHandoff.trim()!==""){
          const files=bundle.manifest??bundle.deliveryManifest;
          for(const entry of files){
            const bytes=readPlainInputFile(join(bundle.bundleRoot,entry.path),"review material",null);
            if(bytes.length!==entry.bytes||sha256(bytes)!==entry.sha256)throw new Error("review material changed before OCR dispatch");
          }
          const handoffTmp=`${manifestHandoff}.tmp-${process.pid}`;
          try{
            writeFileSync(handoffTmp,JSON.stringify({material_id:bundle.materialId,files,bundle_root:bundle.bundleRoot,packet_manifest_ref:join(bundle.bundleRoot,"manifest.json")})+"\n",{flag:"wx",mode:0o600});
            renameSync(handoffTmp,manifestHandoff);
          }finally{rmSync(handoffTmp,{force:true});}
        }
        if (services.onReviewMaterials !== undefined) {
          await observeReviewMaterials(bundle, services.onReviewMaterials, options.signal);
          if (options.signal?.aborted) throw Object.assign(new Error("review cancelled after material observation"), { code: "REVIEW_CANCELLED", dispatch_state: "blocked_before_dispatch" });
        }
        let trustedContext;
        try{trustedContext=prepareConfiguredOcrHostContext(current,{loadConfig:options=>loadTrustedThirdReviewConfig({hostConfigPath:workflowHubConfigPath(),
          requestedStage:options?.requestedStage??current.stage,requestedTrack:options?.requestedTrack??null,requestedReviewKind:options?.requestedReviewKind??null})});}catch(error){
          return retainSource({status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",error:{code:error.code??"ROUTE_UNAVAILABLE",message:redactProviderHostPaths(String(error.message)),diagnostic:{field:"route/provider_selection",expected:"one current trusted code route and valid provider configuration",actual:"invalid",next_action:"repair current route/configuration before dispatch"}}});
        }
        let subset;
        try{subset=await validateReviewSupplement(current,{providers:trustedContext.selection.providers,materialId:bundle.materialId,taskId:context.task.identity.taskId,readRecord:readSupplementRecord});}
        catch(error){return retainSource({status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_results:[],findings:[],executor:"ocr",error:{code:error.code,message:error.message,diagnostic:error.diagnostic}});}
        if(current.only_providers!==undefined){
          const selected=new Set(subset),original=trustedContext.selection,filterMap=map=>map?Object.fromEntries(Object.entries(map).filter(([key])=>selected.has(key))):map;
          // Only selection is narrowed. Preserve the full trusted configuration SHA and route identity drift checks.
          trustedContext={...trustedContext,selection:{...original,providers:subset,eligibleProfiles:original.eligibleProfiles.filter(p=>selected.has(p)),requestedProfiles:original.requestedProfiles.filter(p=>selected.has(p)),requestedProfileSpecs:original.requestedProfileSpecs.filter(p=>selected.has(typeof p==="string"?p:p.provider??p.id)),provider_identities:filterMap(original.provider_identities),provider_models:filterMap(original.provider_models)}};
        }
        if(typeof ocrRunner==="function")return retainSource({...enrichOcrProviderDiagnostic(await ocrRunner(current,{...options,onProviderHealth,bundle,trustedContext}),trustedContext),executor:"ocr"});
        const result=await runOcrDelegationRound(current,{buildBundle:()=>bundle,signal:options.signal,
          onProviderResult: async ({ result: providerResult }) => {
            // The host has already persisted each original stream before settling.
            // Reuse its references; the projected result contains no raw bytes.
            return providerResult?.raw_output_ref ?? providerResult?.evidence_refs?.[0] ?? null;
          },
          executor:params=>runConfiguredOcrHostReview(params,{trustedContext,sourceBundle:bundle,onProviderHealth,
            onProviderResult:params.onProviderResult,
            rawOutputSink:async (hint,bytes,metadata={})=>options.onProviderOutput({provider:metadata.provider ?? "ocr",role:null,channel:metadata.stream ?? "raw-output",output:bytes})})});
        return retainSource({...enrichOcrProviderDiagnostic(result,trustedContext),executor:"ocr"});
      } catch(error){if(sourceMetadata)Object.assign(error,sourceMetadata);throw error;} finally {bundle?.dispose();}
    };
    const saved=await recordSimpleReviewRequest({taskDir:context.task.taskPath,request,runRound:runner,signal:services.reviewSignal ?? null});
    if(typeof saved.result_ref!=="string"||!/^quality\/reviews\/[^/\\]+\.json$/.test(saved.result_ref))throw new Error("saved review artifact reference is invalid");
    const bytes=context.task.readRecordBytes(saved.result_ref),artifact=JSON.parse(bytes.toString("utf8")),digest=sha256(bytes);
    const expected={stage:values.stage,review_track:request.review_track??request.reviewTrack??null,review_kind:request.review_kind??request.reviewKind??null,review_scope:request.review_scope??request.reviewScope??null,phase_id:request.phase_id??request.phaseId??null,subject_kind:request.subject_kind??((request.review_scope??request.reviewScope)==="terminal"?"worktree":(request.review_scope??request.reviewScope)==="phase"?"phase":"document")};
    if(artifact.task_id!==context.identity.taskId||artifact.authoritative!==false||Object.entries(expected).some(([key,value])=>artifact[key]!==value)||!Array.isArray(artifact.provider_results)||!Array.isArray(artifact.findings))throw new Error("saved review artifact differs from authenticated task subject");
    if(unitIdentity)return saved;
    await withLock(context.task.taskPath,`workflowhub-${values.stage}-row`,async()=>{
      if(sha256(context.task.readRecordBytes(saved.result_ref))!==digest)throw new Error("saved review artifact changed before publication");
      const wantedPhase=request.phase_id??request.phaseId??null;
      const rows=readTaskFacts(context.task.taskPath);
      // P2/T007: a review that names a Phase publishes to that Phase's own row and
      // nowhere else. Falling back to the current row (the P24 shape this replaces)
      // attached a Phase that had not run its entry yet to whichever Phase wrote
      // last, so the conclusion landed on the wrong Phase with no signal at all.
      const buildCodeRow=(source)=>wantedPhase===null?(currentBuildCodeStageRow(source)??null):buildCodeRowForPhase(source,wantedPhase);
      const old=values.stage==="build-code"?buildCodeRow(rows):rows.find(row=>row.record_kind==="stage"&&row.stage===values.stage);
      if(values.stage==="build-code"&&wantedPhase!==null&&old===null)throw Object.assign(new Error(
        `REVIEW_PHASE_ROW_MISSING: 没有 Phase ${wantedPhase} 的 build-code 行，审查记录不挂到任何别的 Phase 行；`
        + `先跑该 Phase 的开工（stage-runtime run --action=execute --input 带 phase_id=${wantedPhase} 的游标），再提交这次审查`),
      {code:"REVIEW_PHASE_ROW_MISSING",phase_id:wantedPhase});
      const fields=old?Object.fromEntries([...STAGE_ROW_KEYS,"phase_progress"].filter(key=>Object.hasOwn(old,key)).map(key=>[key,old[key]])):{stage:values.stage,source:"review-record"};
      await writeStageRow(context.task.taskPath,{...fields,review_origin:"conducted",review_result_ref:saved.result_ref});
      const readback=readTaskFacts(context.task.taskPath),row=values.stage==="build-code"?buildCodeRow(readback):readback.find(value=>value.record_kind==="stage"&&value.stage===values.stage);
      if(row?.review_result_ref!==saved.result_ref)throw new Error("saved review publication readback differs");
    });
    return saved;
}


function readConfirmMaterialBinding(ref, { taskRoot, worktreeRoot, unreadablePrefix }) {
  try {
    const absolute = resolveMaterialRefPath({ ref, taskRoot, worktreeRoot });
    const stat = lstatSync(absolute);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1) throw new Error("不是单链接普通文件");
    const bytes = readFileSync(absolute);
    return { ref: absolute, bytes: bytes.length, sha256: sha256(bytes) };
  } catch (error) {
    throw Object.assign(new TypeError(`${unreadablePrefix}：${ref}（${error.message}）`), { code: "CONFIRMATION_MATERIAL_UNREADABLE", cause: error });
  }
}

function reviewShaDeclared(value, expectedSha) {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value) && value === expectedSha;
}

function sameSourceMarkdownPhases(text) {
  const phases = new Set();
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  for (const line of frontmatter.split(/\r?\n/)) {
    const match = line.match(/^(?:phase|phase_id)\s*[:：]\s*[`"']?(P[1-9][0-9]*)[`"']?\s*$/);
    if (match) phases.add(match[1]);
  }
  for (const match of text.matchAll(/^(?:#+\s*同源审查\s+|审查对象\s*[:：]\s*Phase\s+)(P[1-9][0-9]*)(?![0-9A-Za-z])/gm)) {
    phases.add(match[1]);
  }
  return [...phases];
}

function heterologousReviewPhaseId(value, tracks, taskId) {
  const canonicalPhaseId = [value?.phase_id, value?.request?.phase_id, value?.subject?.phase_id]
    .find((id) => typeof id === "string" && tracks.has(id));
  if (value?.version === "wh-review-result.v1"
      && value.stage === "make-decision"
      && value.task_id === taskId
      && canonicalPhaseId
      && Array.isArray(value.provider_results)) {
    return canonicalPhaseId;
  }
  const dispatchPhaseId = [value?.request_binding?.phase_id, value?.phase_id]
    .find((id) => typeof id === "string" && tracks.has(id));
  const hasEvidence = [value?.hetero?.result_ref, value?.result_ref].some((ref) => typeof ref === "string" && ref.trim() !== "")
    || [value?.originals, value?.providers, value?.hetero?.originals, value?.hetero?.providers]
      .some((items) => Array.isArray(items) && items.length > 0);
  return dispatchPhaseId && hasEvidence ? dispatchPhaseId : null;
}

export async function stageRuntimeMain(argv = process.argv.slice(2), { services = {}, cwd = process.cwd() } = {}) {
  const { command, values } = parseArgs(argv);
  const retiredReviewIdentity = values.stage === RETIRED_STAGE_BUILD_PRD && command === "review-record";
  // status may be read without an explicit stage: the route is then unknown
  // and carries STATUS_STAGE_MISSING, never a guessed light route. Every other
  // command keeps the original required-stage rejection.
  const statusStageMissing = command === "status" && (values.stage === undefined || (typeof values.stage === "string" && values.stage.trim() === ""));
  if (!statusStageMissing && !WORKFLOW_STAGES.includes(values.stage) && !retiredReviewIdentity) throw new TypeError("a current workflow --stage is required");
  const common = ["stage", "project", "task", "task-path"];
  const options = {
    doctor: common, status: [...common, "reason"], artifact: [...common, "name", "input"],
    "capture-tests": [...common, "input"], confirm: [...common, "input", "decision", "reply-text", "material-ref"],
    "authorize-operation": [...common, "operation", "subject-ref"], "review-record": [...common, "input"], run: [...common, "input"],
  };
  requireOptions(values, options[command] ?? [], command);
  if (["artifact", "capture-tests", "review-record", "run"].includes(command) && !values.input) throw new TypeError(`${command} requires --input`);
  let context = await thinTaskContext({ ...values, ...(statusStageMissing ? { stage: "make-decision" } : {}) }, cwd, { readOnly: command === "doctor" || command === "status", allowRetiredReview: retiredReviewIdentity });
  const input = values.input === undefined || command === "artifact" ? undefined : readTaskBoundInput(context, values.input);
  if (command === "doctor") return {
    stage: values.stage, task_id: context.task.identity.taskId, worktree_root: context.workspace.worktreeRoot,
    baseline_commit: context.workspace.baselineCommit, workspace: context.physical,
    storage: doctorStorage(context), materials: thinMaterials(context), ocr: detectOcr(), target_workspace: context.targetStatus,
  };
  if (command === "status") {
    const rows = readTaskFacts(context.task.taskPath); // malformed JSON and permissions are real errors
    const materials = thinMaterials(context);
    const cohort = context.manifest.activation_cohort ?? "pre";
    const explicitStage = typeof values.stage === "string" && values.stage.trim() !== "" ? values.stage.trim() : null;
    const needed = explicitStage === "make-decision" ? [] : explicitStage === "build-plan" ? ["decision-log.md"]
      : cohort === "post" ? materialFilesForCohort(cohort, materials) : ["decision-log.md", "spec.md", "plan.md", "tasks.md"];
    const missing = needed.filter((file) => materials[file] === null || !String(materials[file] ?? "").trim());
    const row = explicitStage === "build-code" ? currentBuildCodeStageRow(rows)
      : rows.find((value) => value.record_kind === "stage" && value.stage === explicitStage) ?? null;
    const currentCursor = currentBuildCodeStageRow(rows)?.phase_progress ?? null;
    const phasesHead = cohort === "post" ? currentPhaseMaterialsHead(context) : null;
    const assessment = explicitStage === "build-code" ? terminalAssessmentQuality(context, row) : null;
    const qualityStatus = assessment?.status ?? thinQuality(context, row);
    const quality = { status: qualityStatus, review_origin: row?.review_origin ?? "not_run", review_result_ref: row?.review_result_ref ?? null, ...(assessment ? { terminal_assessment: assessment, terminal_assessment_ref: row.terminal_assessment_ref } : {}) };
    const workStatus = missing.length ? "not_ready" : "ready";
    const phaseProgress = explicitStage === "build-code" ? derivePhaseProgressStatus({ cursor: currentCursor, currentPhasesHead: phasesHead }) : null;
    const currentClose = await statusCurrentClose({ context, rows, explicitStage, row, assessment, quality, qualityStatus, workStatus, missing, phaseProgress });
    return { task_id: context.task.identity.taskId, stage: explicitStage ?? values.stage, work_status: workStatus,
      readiness_source: "current-material-presence", missing_materials: missing, quality_status: qualityStatus,
      quality,
      materials: Object.fromEntries(Object.entries(materials).map(([file, value]) => [file, value !== null])),
      ...(explicitStage === "build-code" ? { phase_progress: phaseProgress } : {}),
      facts: rows, workspace: context.physical, target_workspace: context.targetStatus,
      current_close: currentClose,
    };
  }
  if (command === "artifact") {
    // P10/T002: a declared-normal post make-decision author drafts its first
    // named Phase before the index exists. This is decided before the index is
    // read; every other route keeps its original allow/reject judgement.
    const normalFirstPhase = values.stage === "make-decision" && context.manifest.activation_cohort === "post"
      && typeof values.name === "string" && isPhaseMaterialFile(values.name)
      && declaredLevel({ taskPath: context.task.taskPath, materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId) }) === "normal";
    const indexedMaterials = values.stage === "make-decision" && context.manifest.activation_cohort === "post"
      && typeof values.name === "string" && values.name.startsWith("phases/") && values.name !== "phases/index.md" && !normalFirstPhase
      ? { "phases/index.md": context.artifacts.read("phases/index.md") } : {};
    // P9/T004: a post planning task may save its own `prd.md` and its named
    // `tasks/T<n>-<name>.md` through the current make-decision planning route.
    // Both necessary conditions are read from the real sources above; a missing
    // choice, a `complex`/`normal`/`small` level, an unreadable ref or a
    // conflicting level all keep the original rejection.
    const planningRoute = values.stage === "make-decision" && context.manifest.activation_cohort === "post"
      && (planningPrdName(values.name) || planningTaskFileName(values.name));
    const planningType = planningRoute
      ? readTaskTypeFromDecisionLog(context.artifacts.read("decision-log.md")) : null;
    const planningLevel = planningRoute
      ? declaredLevel({ taskPath: context.task.taskPath,
        materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId) }) : null;
    const planningPrdSave = planningRoute && planningPrdName(values.name)
      && planningType === "规划任务" && planningLevel === "planning";
    const planningTaskFileSave = planningRoute && planningTaskFileName(values.name)
      && planningType === "规划任务" && planningLevel === "planning";
    if (!normalFirstPhase && !planningTaskFileSave && !planningPrdSave && !isDesignArtifact(values.stage, values.name, context.manifest.activation_cohort ?? "pre", indexedMaterials)) throw new TypeError(`unsupported ${values.stage} artifact: ${values.name}`);
    const relativeName = values.name;
    const bytes = readFileSync(values.input);
    if (context.manifest.activation_cohort === "post" && isPhaseMaterialFile(relativeName)) {
      context.artifacts.path(relativeName);
      const gaps = phaseTaskProseGaps(bytes.toString("utf8"));
      if (gaps.length) throw new TypeError(`${relativeName} ${gaps.join(", ")} task card requires reader prose`);
      // A card whose cells are still the template's placeholders reads as filled.
      // This is the same write entry, so the gate belongs here beside the prose
      // one; the two are separate functions only because a template sample and a
      // placeholder-filled card are structurally identical — the file identity,
      // which only this caller has, is what tells them apart.
      const placeholders = phaseTaskPlaceholderGaps(bytes.toString("utf8"));
      if (placeholders.length) throw new TypeError(`${relativeName} ${placeholders.join(", ")} task card still carries the template placeholder in its cells`);
    }
    verifyDraftSelfcheck({
      taskPath: context.task.taskPath, stage: values.stage,
      relativeName, targetPath: context.artifacts.path(relativeName), bytes,
    });
    // R29-a/P30 — the formal intent write is guarded by the requirements
    // discovery gate, not by the solution-research exit. Only a formal change
    // of the 需求意图表 four items (empty -> substantive or a substantive
    // rewrite) consults the gate; early sources, scope, hypotheses, sketches,
    // an empty template and changes to other sections keep their original save
    // path. The gate judges the proposed bytes (this one draft), so a draft that
    // drops the gate section cannot ride on the published one.
    if (values.stage === "make-decision" && relativeName === "decision-log.md") {
      const previousDecision = (() => {
        try { return context.artifacts.read("decision-log.md"); } catch { return ""; }
      })();
      const formalChanges = formalIntentChanges(previousDecision, bytes.toString("utf8"));
      if (formalChanges.length) {
        const gateGaps = requirementsDiscoveryGateGaps({
          taskPath: context.task.taskPath,
          materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId),
          decisionText: bytes.toString("utf8"),
        });
        if (gateGaps.length) {
          throw new TypeError(`正式意图写入门未过：${formalChanges.join("；")} 属正式意图变化，但 ${gateGaps.join("；")}；正式意图只在需求发现闸（交接包／分母／覆盖核对／逐条确认）之后发布，方案调研出口不管这一步；已发布字节保持原样`);
        }
      }
    }
    // R20/R22 — the unique save judgment, before any byte lands. The current
    // make-decision planning route reaches this one call; first write and rewrite
    // are judged by the same four pieces and `mode` only says which one it was.
    // The self-check and research refusals above keep their own wording first,
    // and a refused save leaves the published bytes untouched because nothing is
    // written before this returns.
    if (planningPrdSave || planningTaskFileSave) {
      const target = context.artifacts.path(relativeName);
      let existing = null;
      try { existing = readFileSync(target); } catch { existing = null; }
      const firstWrite = existing === null || existing.length === 0;
      const mode = existing !== null && existing.length > 0 && !existing.equals(bytes) ? "rewrite" : "first";
      const taskFile = !planningPrdSave;
      // A named task file keeps P24's first-write rule and is judged only on its
      // first write, exactly as before; `prd.md` is judged on every write.
      if (!taskFile || firstWrite) {
        const saveGaps = planningSaveGaps({
          taskPath: context.task.taskPath,
          materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId),
          targetName: relativeName,
          bytes,
          mode,
          taskFile,
        });
        if (saveGaps.length) throw new TypeError(`${saveGaps.join("；")}（${relativeName} ${mode === "rewrite" ? "重写" : "首写"}）`);
      }
    }
    await context.artifacts.writeAtomic(relativeName, bytes);
    return { artifact_ref: context.artifacts.reference(relativeName) };
  }
  if (command === "capture-tests") {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("verify input must be an object");
    const allowed = new Set(["argv", "shell", "command", "slug", "timeoutMs", "timeout_ms", "receipt_ref", "output_ref"]);
    if (Object.keys(input).some((key) => !allowed.has(key))) throw new TypeError("verify input has unknown fields");
    if (input.shell !== undefined && input.command !== undefined) throw new TypeError("verify accepts shell or command, not both");
    if (input.timeoutMs !== undefined && input.timeout_ms !== undefined) throw new TypeError("verify accepts one timeout field");
    // P10/T003: a canonical invocation that targets this Runner's private
    // declared-step writer is preflighted by the same parser and source checks
    // the writer itself uses. Any other command keeps the original capture path.
    if (values.stage === "make-decision" && Array.isArray(input.argv) && input.argv.length >= 2
        && /^node(?:\.exe)?$/.test(basename(String(input.argv[0] ?? "")))
        && resolve(String(input.argv[1] ?? "")) === BOUND_STEP_WRITER) {
      validateBoundStepEvidenceInvocation(input.argv, {
        taskPath: context.task.taskPath,
        materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId),
        stage: values.stage,
      });
    }
    // Only supplied current-task originals may be selected before receipt publication.
    const recordDir = join(context.task.taskPath, "quality", "tests");
    mkdirSync(recordDir, { recursive: true });
    const settlement = input.output_ref !== undefined || input.receipt_ref !== undefined ? captureOutputSettlement(input, recordDir) : null;
    let captured;
    try { captured = await context.task.captureCommand({ cwd: context.workspace.worktreeRoot, slug: input.slug ?? `${values.stage}-verify`,
      ...(input.argv === undefined ? {} : { argv: input.argv }),
      ...((input.shell ?? input.command) === undefined ? {} : { shell: input.shell ?? input.command }),
      ...((input.timeoutMs ?? input.timeout_ms) === undefined ? {} : { timeoutMs: input.timeoutMs ?? input.timeout_ms }),
      ...(services.commandSignal === undefined ? {} : { signal: services.commandSignal }),
      ...(settlement ? { resolveOutputRef: settlement.resolveOutputRef } : {}),
    }); } catch (error) {
      const disposition = settlement ? error.code === "OUTPUT_SETTLEMENT_FAILED" ? error.message
        : `deduplication: unknown; capture failed before output settlement; ${error.code ?? "CAPTURE_FAILED"}: ${error.message}` : null;
      if (disposition && error.code !== "OUTPUT_SETTLEMENT_FAILED") error.message = disposition;
      if (values.stage === "build-code" && error.receipt_ref) {
        try {
          const receipt = JSON.parse(readFileSync(error.receipt_ref, "utf8"));
          await recordBuildCodeCommandEvidence(context, { ...receipt, receipt_ref: error.receipt_ref,
            ...(disposition ? { output_disposition: disposition } : {}),
          });
        } catch (evidenceError) {
          // Preserve the capture Error and its receipt; expose the secondary
          // failure through the stack already rendered by the CLI error path.
          error.stack = `${error.stack ?? `${error.name}: ${error.message}`}\n[command-evidence] ${JSON.stringify({ code: evidenceError.code ?? null, message: evidenceError.message })}\n${evidenceError.stack ?? ""}`;
        }
      }
      throw error;
    }
    if (values.stage === "build-code") await recordBuildCodeCommandEvidence(context, captured);
    try {
      const snapshot = await archiveStepSource(context, values.stage, captured);
      return snapshot ? { ...captured, skill_original_ref: snapshot } : captured;
    } catch (error) {
      throw Object.assign(error, { output_ref: captured.output_ref, receipt_ref: captured.receipt_ref });
    }
  }
  if (command === "confirm") {
    const fields = input ?? { stage: values.stage, decision: values.decision, reply: values["reply-text"], materialRefs: values["material-ref"] === undefined ? [] : [values["material-ref"]] };
    if (fields.stage !== undefined && fields.stage !== values.stage) throw new TypeError("confirmation stage differs from CLI stage");
    const refs = fields.materialRefs;
    const closeDir = join(context.task.taskPath, "quality", "evidence", "close");
    const isClosePlanRef = ref => typeof ref === "string"
      && dirname(resolve(context.workspace.worktreeRoot, ref)) === closeDir
      && /^\d{4}-\d{2}-\d{2}-\d{3}-close-plan\.json(?:#.*)?$/.test(basename(ref));
    if ([STAGE.BUILD_CODE, STAGE.MAKE_DECISION].includes(values.stage) && Array.isArray(refs) && refs.some(isClosePlanRef)) {
      if (refs.length !== 1) throw new TypeError("close confirmation requires exactly one plan reference");
      if (refs[0].includes("#") || !isAbsolute(refs[0]) || resolve(refs[0]) !== refs[0]) throw new TypeError("close confirmation requires a canonical plain plan path without fragments");
      if (Object.keys(fields).some(key => !["stage", "decision", "reply", "materialRefs"].includes(key))) throw new TypeError("close confirmation contains unsupported fields");
      const confirmed = await confirmClosePlan({ taskDir: context.task.taskPath, planRef: refs[0], outcome: fields.decision, replyText: fields.reply });
      return { status: "recorded", path: confirmed.confirmation_ref, ...confirmed.record };
    }
    // R21/P26 — the step-5 skeleton confirmation records nothing until the same
    // five supplies the save judgment reads are present and of the same version.
    // Only the planning route's outline confirmation opts in (its `material_refs`
    // name a `prd-map.v1` map); the step-9 detail confirmation and every
    // non-planning confirmation keep their exact old path and field set, and the
    // decision word is not judged here (a revision request is a real answer and
    // stays recorded).
    // The step-5 skeleton answer is exactly the `approve-outline` confirmation; a
    // planning task giving that answer must cite the five supplies even when it
    // cites no map at all (a missing map is a missing piece, not an opt-out). The
    // step-9 detail confirmation (`approve-details`) and every other decision keep
    // their old path untouched.
    if (values.stage === "make-decision" && fields.decision === "approve-outline"
        && Array.isArray(refs) && refs.length > 0) {
      let planningTask;
      try { planningTask = readTaskTypeFromDecisionLog(context.artifacts.read("decision-log.md")) === "规划任务"; }
      catch (error) {
        throw new TypeError(`PLANNING_CONFIRM_SUPPLY_UNREADABLE: 读不到 decision-log.md，判不了这条确认是不是规划骨架确认（${error.code ?? error.message}）`);
      }
      if (planningTask) {
        const confirmGaps = planningConfirmGaps({
          taskPath: context.task.taskPath,
          materialRoot: join(context.workspace.worktreeRoot, "specs", context.identity.taskId),
          materialRefs: refs,
          reply: fields.reply,
          decision: fields.decision,
        });
        if (confirmGaps?.length) throw new TypeError(confirmGaps.join("；"));
      }
    }
    // R19/P25 — the planning confirm branch. Only the planning route's two
    // confirmations (approve-outline / approve-details) opt into material
    // bindings; ordinary/small/root confirmations keep the exact old field set.
    // The recorder never reads files: this branch normalises each ref, reads the
    // bytes and hands the caller a {ref, bytes, sha256} list to persist.
    const planningConfirm = values.stage === "make-decision" && ["approve-outline", "approve-details"].includes(fields.decision);
    if (planningConfirm) {
      if (!Array.isArray(refs) || refs.length === 0) {
        throw Object.assign(new TypeError("规划确认至少要绑定一条材料"), { code: "CONFIRMATION_MATERIAL_REQUIRED" });
      }
      // P24 already owns plainness/existence for the first confirmation; this is
      // an explicit preflight of that same verdict (not a second judgment), kept
      // so a missing first-confirmation ref still reports P24's named code before
      // this branch reads bytes.
      if (fields.decision === "approve-outline") {
        requirePlanningMaterialRefs({ stage: values.stage, decision: fields.decision, materialRefs: refs, taskRoot: context.task.taskPath });
      }
      const taskRoot = context.task.taskPath, worktreeRoot = context.workspace.worktreeRoot;
      const bindings = refs.map((ref) => readConfirmMaterialBinding(ref, {
        taskRoot, worktreeRoot, unreadablePrefix: "CONFIRMATION_MATERIAL_UNREADABLE: 规划材料读不到",
      }));
      // Detail-cycle trigger is the material root's own contents, never a map:
      // once any tasks/T*.md exists, the confirmation must cover prd.md and every
      // one of those task files, or the outline-cycle answer is silently reused.
      const materialRoot = join(worktreeRoot, "specs", context.identity.taskId);
      const tasksDir = join(materialRoot, "tasks");
      const taskFiles = existsSync(tasksDir)
        ? readdirSync(tasksDir).filter((name) => {
          if (!/^T.*\.md$/.test(name)) return false;
          try { const stat = lstatSync(join(tasksDir, name)); return stat.isFile() && !stat.isSymbolicLink(); }
          catch { return false; }
        }).sort()
        : [];
      if (taskFiles.length) {
        const required = [
          { ref: "prd.md", absolute: join(materialRoot, "prd.md") },
          ...taskFiles.map((name) => ({ ref: `tasks/${name}`, absolute: join(tasksDir, name) })),
        ];
        const missingItems = required.filter((item) => !bindings.some((binding) => binding.ref === resolve(item.absolute)));
        if (missingItems.length) {
          const missing = missingItems.map((item) => item.ref);
          const accepted = missingItems.map((item) => `${item.ref}（ref: ${relative(worktreeRoot, item.absolute)}）`);
          throw Object.assign(new TypeError(`CONFIRMATION_MATERIAL_SCOPE: 细节确认必须绑定工作树 prd.md 与每个已存在任务文件，缺：${accepted.join("、")}`), { code: "CONFIRMATION_MATERIAL_SCOPE", missing });
        }
      }
      return { status: "recorded", ...(await context.task.recordConfirmation({ ...fields, stage: values.stage, materialBindings: bindings }, { cwd: worktreeRoot })) };
    }
    const normalSolutionMaterialRoot = join(context.workspace.worktreeRoot, "specs", context.identity.taskId);
    const normalSolutionConfirm = values.stage === "make-decision" && fields.decision === "approve-solution"
      && declaredLevel({ taskPath: context.task.taskPath, materialRoot: normalSolutionMaterialRoot }) === "normal";
    if (normalSolutionConfirm) {
      const taskRoot = context.task.taskPath, worktreeRoot = context.workspace.worktreeRoot;
      const cited = new Map();
      for (const ref of Array.isArray(refs) ? refs : []) {
        const binding = readConfirmMaterialBinding(ref, {
          taskRoot, worktreeRoot, unreadablePrefix: "CONFIRMATION_MATERIAL_UNREADABLE: 普通方案材料读不到",
        });
        cited.set(binding.ref, binding);
      }
      const indexPath = join(normalSolutionMaterialRoot, "phases", "index.md");
      let phaseRefs = [];
      if (existsSync(indexPath)) {
        try { phaseRefs = phaseFilesFromIndex(readFileSync(indexPath, "utf8")); }
        catch (error) { throw Object.assign(new TypeError(`CONFIRMATION_MATERIAL_UNREADABLE: 普通方案索引读不到：${error.message}`), { code: "CONFIRMATION_MATERIAL_UNREADABLE", cause: error }); }
      }
      const missing = ["spec.md", "phases/index.md", ...phaseRefs].filter(rel => !cited.has(resolve(normalSolutionMaterialRoot, rel)));
      if (missing.length) {
        throw Object.assign(new TypeError(`CONFIRMATION_MATERIAL_SCOPE: 普通方案确认必须绑定工作树 spec.md、phases/index.md 与全部 Phase，缺：${missing.join("、")}`), { code: "CONFIRMATION_MATERIAL_SCOPE", missing });
      }
      if (fields.materialBindings !== undefined) {
        if (!Array.isArray(fields.materialBindings)) {
          throw Object.assign(new TypeError("CONFIRMATION_MATERIAL_STALE: materialBindings 必须是数组"), { code: "CONFIRMATION_MATERIAL_STALE" });
        }
        for (const supplied of fields.materialBindings) {
          const current = supplied && typeof supplied.ref === "string" ? cited.get(resolve(supplied.ref)) : null;
          if (!current || supplied.bytes !== current.bytes || supplied.sha256 !== current.sha256) {
            throw Object.assign(new TypeError(`CONFIRMATION_MATERIAL_STALE: 调用方给的摘要与当前文件字节不一致：${supplied?.ref ?? "unknown"}`), { code: "CONFIRMATION_MATERIAL_STALE" });
          }
        }
      }
      const reviewEntries = [...cited.values()].filter(binding => {
        const rel = relative(taskRoot, binding.ref);
        if (!rel || rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return false;
        const posix = rel.split(sep).join("/");
        return posix.startsWith("quality/reviews/") || /(?:^|\/)review\//.test(posix);
      });
      const tracks = new Map(phaseRefs.map(rel => {
        const phaseId = `P${rel.match(/^phases\/P([1-9][0-9]*)/)[1]}`;
        return [phaseId, { sha256: cited.get(resolve(normalSolutionMaterialRoot, rel)).sha256, same: false, hetero: false }];
      }));
      const versionMismatch = (phaseId) => Object.assign(
        new TypeError(`CONFIRMATION_REVIEW_VERSION_MISMATCH: 审查原件登记的 Phase 摘要与当前 ${phaseId} 字节不一致`),
        { code: "CONFIRMATION_REVIEW_VERSION_MISMATCH" },
      );
      for (const binding of reviewEntries) {
        const rel = relative(taskRoot, binding.ref).split(sep).join("/");
        if (!rel.endsWith(".md") && !rel.endsWith(".json")) continue;
        const text = readFileSync(binding.ref, "utf8");
        if (rel.endsWith(".md")) {
          const declaredShas = [...text.matchAll(/^(?:phase_sha256|reviewed_phase_sha256)\s*[:：]\s*(.*)$/gm)].map(match => match[1].trim());
          for (const phaseId of sameSourceMarkdownPhases(text)) {
            const entry = tracks.get(phaseId);
            if (!entry) continue;
            if (declaredShas.some(sha => !reviewShaDeclared(sha, entry.sha256))) throw versionMismatch(phaseId);
            entry.same = true;
          }
        } else {
          let value;
          try { value = JSON.parse(text); }
          catch (error) { throw Object.assign(new TypeError(`CONFIRMATION_MATERIAL_UNREADABLE: 审查原件不是有效 JSON：${rel}（${error.message}）`), { code: "CONFIRMATION_MATERIAL_UNREADABLE", cause: error }); }
          const phaseId = heterologousReviewPhaseId(value, tracks, context.identity.taskId);
          if (!phaseId) continue;
          const entry = tracks.get(phaseId);
          for (const holder of [value, value?.request, value?.subject, value?.request_binding]) {
            if (!holder || typeof holder !== "object") continue;
            for (const key of ["phase_sha256", "reviewed_phase_sha256"]) {
              if (holder[key] != null && !reviewShaDeclared(holder[key], entry.sha256)) throw versionMismatch(phaseId);
            }
          }
          entry.hetero = true;
        }
      }
      const reviewGaps = [...tracks].flatMap(([phaseId, entry]) => [
        ...(!entry.same ? [`${phaseId} 缺同源审查原件`] : []),
        ...(!entry.hetero ? [`${phaseId} 缺异源审查原件`] : []),
      ]);
      if (reviewGaps.length) {
        throw Object.assign(new TypeError(`CONFIRMATION_REVIEW_MISSING: ${reviewGaps.join("；")}`), { code: "CONFIRMATION_REVIEW_MISSING" });
      }
      return { status: "recorded", ...(await context.task.recordConfirmation({ ...fields, stage: values.stage, materialBindings: [...cited.values()] }, { cwd: worktreeRoot })) };
    }
    return { status: "recorded", ...(await context.task.recordConfirmation({ ...fields, stage: values.stage }, { cwd: context.workspace.worktreeRoot })) };
  }
  if (command === "authorize-operation") {
    if (!["commit", "push", "merge", "archive", "cleanup", "pr"].includes(values.operation) || !values["subject-ref"]) throw new TypeError("authorize requires a supported operation and --subject-ref");
    // A grant must cite a real confirmation original, not an arbitrary string.
    // Bind it to the current task tree, the CLI stage and a verbatim reply; a
    // fake or foreign ref is rejected before any authorization record is written.
    const confirmationRef = values["subject-ref"];
    const confirmationDir = join(context.task.taskPath, "quality", "evidence", "human-confirmations");
    const invalidConfirmation = message => Object.assign(new TypeError(message), { code: "AUTHORIZATION_CONFIRMATION_INVALID" });
    if (typeof confirmationRef !== "string" || !isAbsolute(confirmationRef) || resolve(confirmationRef) !== confirmationRef) throw invalidConfirmation("authorize --subject-ref must be an absolute confirmation original under quality/evidence/human-confirmations");
    if (dirname(confirmationRef) !== confirmationDir) throw invalidConfirmation("authorize --subject-ref is outside the current task confirmations");
    let confirmation;
    try {
      const stat = lstatSync(confirmationRef);
      if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1) throw invalidConfirmation("authorize --subject-ref must be a single-link regular confirmation original");
      confirmation = JSON.parse(readFileSync(confirmationRef, "utf8"));
    } catch (error) {
      if (error.code === "AUTHORIZATION_CONFIRMATION_INVALID") throw error;
      throw invalidConfirmation(`authorize --subject-ref is unreadable or invalid: ${error.message}`);
    }
    if (!confirmation || typeof confirmation !== "object" || Array.isArray(confirmation)) throw invalidConfirmation("authorize --subject-ref must name a confirmation object");
    if (confirmation.stage !== values.stage) throw invalidConfirmation("authorize confirmation stage differs from the CLI stage");
    if (typeof confirmation.reply !== "string" || !confirmation.reply.trim()) throw invalidConfirmation("authorize confirmation requires a non-empty verbatim reply");
    // A rejected or unrelated decision must never mint a Git grant. This is a
    // pure exact whitelist: normalize trim+lowercase and require full equality.
    // No substring, suffix or prefix matching. Values come from real
    // confirmation originals; a new label must be added to this set explicitly.
    const normalizedDecision = typeof confirmation.decision === "string" ? confirmation.decision.trim().toLowerCase() : "";
    if (!APPROVED_DECISIONS.has(normalizedDecision)) throw invalidConfirmation("authorize confirmation decision must express approval; rejected or unknown decisions cannot authorize");
    const grant=await context.task.recordGitAuthorization({cwd:context.workspace.worktreeRoot,operation:values.operation,confirmationRef,...(values.stage==="build-code"&&values.operation==="commit"?{phase:"build-code"}:{})});
    return { status: "recorded", ...grant };
  }
  if (command === "run") {
    if(input && values.stage === "build-code" && Object.keys(input).join("\0") === "terminal_assessment_ref") return writeTerminalAssessmentReference(context,input.terminal_assessment_ref);
    if(input && values.stage === "build-code" && Object.keys(input).join("\0") === "replay_cases_ref") return writeReplayCasesBinding(context,input.replay_cases_ref);
    if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).join("\0") !== "phase_progress" || values.stage !== "build-code") {
      throw new TypeError("run --action=execute only records the existing build-code phase_progress cursor; official stage execution is retired");
    }
    return writeBuildCodePhaseProgressCursor(context, input.phase_progress);
  }
  if (command === "review-record") return recordTaskReview(context, input, values, services);

  throw new Error(`unknown internal runtime operation: ${command}`);
}

export async function runReviewRecordWithSignalHandling(run, { signalProcess = process } = {}) {
  if (typeof run !== "function") throw new TypeError("review record runner is required");
  if (!signalProcess || typeof signalProcess.on !== "function" || typeof signalProcess.removeListener !== "function") {
    throw new TypeError("signalProcess must support on/removeListener");
  }
  const controller = new AbortController();
  let interruptedExitCode = null;
  const interrupt = (name, exitCode) => () => {
    if (controller.signal.aborted) return;
    interruptedExitCode = exitCode;
    controller.abort(Object.assign(new Error(`review record interrupted by ${name}`), { code: "REVIEW_CANCELLED" }));
  };
  const onSigterm = interrupt("SIGTERM", 143);
  const onSigint = interrupt("SIGINT", 130);
  // Keep both listeners installed until the canonical attempt settles. A
  // second Ctrl-C/SIGTERM is intentionally idempotent, not permission for the
  // process to bypass the record/lock cleanup half way through its flush.
  signalProcess.on("SIGTERM", onSigterm);
  signalProcess.on("SIGINT", onSigint);
  try {
    return await run(controller.signal);
  } finally {
    signalProcess.removeListener("SIGTERM", onSigterm);
    signalProcess.removeListener("SIGINT", onSigint);
    if (interruptedExitCode !== null) signalProcess.exitCode = interruptedExitCode;
  }
}

export async function stageRuntimeCliMain(argv = process.argv.slice(2), {
  delegate = stageRuntimeMain,
  services = {},
  cwd = process.cwd(),
  skillBundleContract = LOCAL_SKILL_BUNDLE_CONTRACT,
  runnerContract = LOCAL_RUNNER_CONTRACT,
} = {}) {
  const [behavior, ...raw] = argv;
  if (behavior === "--help" || behavior === "help") {
    return {
      behaviors: ["doctor", "status", "run", "review", "verify", "confirm", "authorize"],
      run_execute: "build-code: mutually exclusive phase_progress cursor or terminal_assessment_ref ordinary original reference only; no official stage execution; the retired build-prd portable workflow route is unavailable",
      actions: {
        doctor: ["workspace"],
        status: ["begin"],
        run: ["draft", "execute"],
        review: ["record"],
        verify: ["execute"],
        confirm: ["decision"],
        authorize: ["commit", "push", "merge", "archive", "cleanup", "pr"],
      },
    };
  }
  if (!RUNTIME_BEHAVIORS.includes(behavior)) throw new Error("unknown public runtime behavior");
  const actionArguments = raw.filter((item) => item === "--action" || item.startsWith("--action="));
  if (actionArguments.length !== 1 || !actionArguments[0].startsWith("--action=") || actionArguments[0].slice("--action=".length).trim() === "") {
    throw new TypeError("public runtime behavior requires exactly one --action=<high-level-action>");
  }
  const actionArgument = actionArguments[0];
  if (!actionArgument) throw new TypeError("public runtime behavior requires --action=<high-level-action>");
  const action = actionArgument.slice("--action=".length);
  if (behavior === "run") {
    const commonWriteArguments = ["action", "stage", "project", "task", "task-path"];
    const writeActionArguments = {
      execute: new Set([...commonWriteArguments, "input"]),
      draft: new Set([...commonWriteArguments, "name", "input"]),
    };
    const allowedArguments = Object.hasOwn(writeActionArguments, action) ? writeActionArguments[action] : null;
    if (allowedArguments) {
      const unknownArgument = raw.find((item) => {
        const separator = item.indexOf("=");
        return !item.startsWith("--") || separator < 3 || !allowedArguments.has(item.slice(2, separator));
      });
      if (unknownArgument !== undefined) {
        const separator = unknownArgument.indexOf("=");
        const name = unknownArgument.startsWith("--")
          ? unknownArgument.slice(2, separator < 0 ? undefined : separator)
          : unknownArgument;
        throw new TypeError(`unknown run option: --${name}`);
      }
    }
  }
  const publicRoute = `${behavior}:${action}`;
  const internalOperation = ({
    "doctor:workspace": "doctor",
    "status:begin": "status",
    "run:execute": "run",
    "run:draft": "artifact",
    "review:record": "review-record",
    "verify:execute": "capture-tests",
    "confirm:decision": "confirm",
    "authorize:commit": "authorize-operation",
    "authorize:push": "authorize-operation",
    "authorize:merge": "authorize-operation",
    "authorize:archive": "authorize-operation",
    "authorize:cleanup": "authorize-operation",
    "authorize:pr": "authorize-operation",
  })[publicRoute];
  if (!internalOperation) throw new Error("unknown public runtime action");
  const delegatedArgv = [
    internalOperation,
    ...raw.filter((item) => item !== actionArgument),
    ...(behavior === "authorize" ? [`--operation=${action}`] : []),
  ];
  const invoke = (reviewSignal = null) => invokeRuntimeCommand(
    behavior,
    Object.freeze({ action, argv: delegatedArgv }),
    ({ argv: internalArgv }) => delegate(internalArgv, {
      services: reviewSignal === null ? services : {
        ...services,
        reviewSignal: services.reviewSignal == null
          ? reviewSignal : AbortSignal.any([reviewSignal, services.reviewSignal]),
      },
      cwd,
    }),
    { skillBundleContract, runnerContract },
    internalOperation,
  );
  return publicRoute === "review:record"
    ? runReviewRecordWithSignalHandling(invoke, { signalProcess: services.signalProcess ?? process })
    : invoke();
}

export { runConfiguredOcrHostReview };

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  stageRuntimeCliMain().then((result) => {
    if (result?.status === "valid" && Array.isArray(result.diagnostics) && result.diagnostics.length === 0) {
      process.exitCode = 0;
      return;
    }
    const output = result?.status === "protocol_invalid" && Array.isArray(result.diagnostics)
      ? result.diagnostics
      : result;
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
    process.exitCode ??= stageRuntimeProcessExitCode(result);
  }).catch((error) => {
    if (error?.preflight_protocol === true && error?.diagnostic) {
      process.stdout.write(`${JSON.stringify([error.diagnostic], null, 2)}\n`);
      process.exitCode = 2;
      return;
    }
    process.stderr.write(`${JSON.stringify({ error: error.message, code: error.code ?? null, stack: error.stack ?? null, output_ref: error.output_ref ?? null, ...(error.receipt_ref?{receipt_ref:error.receipt_ref}:{}), ...(error.execution?{execution:error.execution,receipt_saved:error.receipt_saved}:{}),...Object.fromEntries(["subdir","current_bytes","incoming_bytes","hard_bytes","current_files","incoming_files","hard_files"].filter(k=>error[k]!==undefined).map(k=>[k,error[k]])) })}\n`);
    process.exitCode ??= Number.isInteger(error.exitCode) ? error.exitCode : 1;
  });
}
