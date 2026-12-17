#!/usr/bin/env node
// One-call wh-review dispatch.
//
// The author calls this once per review point. The call pre-checks the
// materials required by that point, runs the heterologous path automatically
// (document face -> third-review; code face -> the OCR record entry
// `stage-runtime review --action=record`), emits the fixed same-source brief
// template, and returns every path's status and originals. If the same-source
// evidence or the heterologous evidence is missing, the call returns
// `blocked` and names the gap: it never reports a review as done.
//
// The executor fills only `same_source.brief`; the template body is fixed.
// Same-source subagents are hosted by the caller, so this action cannot spawn
// them, but it does own both the template and the completion gate.

import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, watch as watchDirectory, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir, tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deliveredMaterialId } from "../../../runtime/review/review-packet-identity.mjs";

// Each point is route metadata only. The judging body stays in the contract
// and references; this table says which face, which heterologous entry, and
// which top-level material keys are mandatory before anything is dispatched.
export const REVIEW_POINTS = Object.freeze({
  direction: Object.freeze({
    label: "方向审",
    face: "document",
    contract: "contracts/make-decision-direction.md",
    hetero: "third-review",
    requiredMaterials: ["raw_requirement", "research_context", "objective_facts", "current_selection", "alternatives", "selection_rationale", "key_assumptions"],
    sameSourceAxes: 1,
  }),
  detail: Object.freeze({
    label: "细节审",
    face: "document",
    contract: "contracts/make-decision-detail.md",
    hetero: "third-review",
    requiredMaterials: ["decision_log"],
    sameSourceAxes: 1,
  }),
  "spec-maker": Object.freeze({
    label: "spec-maker 规格审",
    face: "document",
    contract: "contracts/phase.md",
    hetero: "third-review",
    requiredMaterials: ["unit_material", "intent_translation", "source_refs", "context_packet", "principle_source", "principle_check"],
    sameSourceAxes: 1,
  }),
  "task-maker": Object.freeze({
    label: "task-maker 任务审",
    face: "document",
    contract: "contracts/task.md",
    hetero: "third-review",
    requiredMaterials: ["task_section", "map_row", "reply_text"],
    sameSourceAxes: 1,
  }),
  "run-phase": Object.freeze({
    label: "run-phase 代码审",
    face: "code",
    contract: "contracts/build-code-phase.md",
    hetero: "OCR",
    requiredMaterials: ["approved_spec", "acceptance_criteria", "test_evidence", "consumers", "execution_files"],
    sameSourceAxes: 2,
  }),
  terminal: Object.freeze({
    label: "终末审",
    face: "code",
    contract: "contracts/build-code-terminal.md",
    hetero: "OCR",
    requiredMaterials: ["acceptance_criteria", "changed_files", "implementation_assessment", "test_context", "open_risks", "risk_acceptances", "authorized_risk_finding_ids"],
    sameSourceAxes: 2,
  }),
});

const SAME_SOURCE_TEMPLATE = `# 同源独立审查派发（{{label}}）

你与作者不是同一上下文；只读本次材料，不读作者自评、胜利摘要或整段父会话，不运行测试。

- 目标：{{goal}}
- 边界：{{boundary}}
- 输入引用：{{input_refs}}
- 可检查结果：{{checkable_result}}

固定要求：
1. 先读 \`{{contract}}\` 与 \`contracts/provider-protocol.md\`，再读本审查点声明的镜头全文。
2. 按合同判断本次对象；材料不足写清未覆盖范围，不猜、不拿旧审查或上游结论代替本次对象。
3. 只交一个 findings JSON；空 findings 只表示本轮没提出具体问题，不是质量通过。
4. 不代跑测试：测试由 run-phase 单独派测试子代理，wh-review 不代跑、不重复。
5. 回传固定六项：任务；结论与状态；已做与未做；产物或原件引用；失败与限制；下一消费者动作。
`;

// Provider selection is a host-config decision, not a third-review decision.
// Each document-face review point names the `wh_review` route that owns its
// provider list; the dispatch action hands that list to third-review instead of
// letting the broker pick from its own `tiers`. Code-face points keep using OCR
// and therefore have no `wh_review` route here.
//
// Host-config provider routes are keyed by review contract, not by workflow
// stage. Each review point names exactly one contract; the reviewer list is
// read from `wh_review.stages.<contract>.initial` and handed to the executor,
// so neither third-review nor the OCR entry chooses providers on its own.
//
// The code face stays a code review (OCR) even though its route comes from the
// same table: `run-phase` owns the Phase code contract, `terminal` the final
// delivery contract.
export const REVIEW_POINT_CONTRACTS = Object.freeze({
  direction: Object.freeze({ contract: "direction", face: "document" }),
  detail: Object.freeze({ contract: "detail", face: "document" }),
  "spec-maker": Object.freeze({ contract: "spec-maker", face: "document" }),
  "task-maker": Object.freeze({ contract: "task-maker", face: "document" }),
  "run-phase": Object.freeze({ contract: "code-phase", face: "code", review_scope: "phase" }),
  terminal: Object.freeze({ contract: "terminal", face: "code", review_scope: "terminal" }),
});

const RESULT_PROTOCOLS_WITH_ALLOWLIST = new Set(["workflowhub-result.v2", "workflowhub-result.v3"]);

// Document/plan reviews never read test results. The material allowlist is the
// source of truth inside the packet builder; the one-call dispatch action is
// also the author's first gate for externally prepared document attachments,
// so it refuses the same keys before any third-review process is spawned.
const DOCUMENT_TEST_RESULT_KEYS = Object.freeze(["test_evidence", "test_context", "acceptance_evidence", "execution_files"]);

/**
 * Read the `initial` provider list that owns one review point. Returns `null`
 * when the host config declares no route for that contract, so the caller can
 * record `STAGE_ROUTE_MISSING` instead of falling back to an executor's own
 * provider list.
 */
export function resolveStageProviderRoute(whReview, reviewPoint) {
  const descriptor = REVIEW_POINT_CONTRACTS[reviewPoint] ?? null;
  if (!descriptor) return null;
  const route = whReview?.stages?.[descriptor.contract];
  const initial = Array.isArray(route?.initial) ? route.initial.filter((provider) => typeof provider === "string" && provider !== "") : [];
  if (initial.length === 0) return null;
  const providerSource = `wh_review.stages.${descriptor.contract}`;
  return {
    review_point: reviewPoint,
    contract: descriptor.contract,
    face: descriptor.face,
    review_scope: descriptor.review_scope ?? null,
    source: `${providerSource}.initial`,
    provider_source: providerSource,
    mode: typeof route.mode === "string" ? route.mode : null,
    providers: [...initial],
  };
}

/** A returned provider outside the stage list is a selection failure, not a review. */
export function checkStageProviderConformance(expected, returned) {
  const allowed = new Set(expected);
  const actual = [...new Set(returned)];
  return {
    conforms: actual.every((provider) => allowed.has(provider)),
    unexpected: actual.filter((provider) => !allowed.has(provider)),
    missing: expected.filter((provider) => !actual.includes(provider)),
  };
}

function isPresent(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
}

// `execution_files` is the actual-results channel: one top-level descriptor
// (relative POSIX ref + 64 lowercase hex sha256). Arrays, nested refs and other
// shapes are refused before any provider is spawned; the packet entry resolves
// the descriptor into the actual bytes, not into a JSON echo of the pointer.
function isSingleExecutionFilesRef(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (Object.getPrototypeOf(value) !== Object.prototype) return false;
  if (Object.keys(value).sort().join("\0") !== "ref\0sha256") return false;
  if (typeof value.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(value.sha256)) return false;
  if (typeof value.ref !== "string" || value.ref === "" || value.ref.startsWith("/")
      || value.ref.includes("\\") || value.ref.includes("\0")) return false;
  return !value.ref.split("/").some((part) => part === "" || part === "." || part === "..");
}

function resolveFrom(baseDir, path) {
  return isAbsolute(path) ? path : resolve(baseDir, path);
}

function readJsonFile(path, label) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw Object.assign(new Error(`${label} is not readable JSON: ${error.message}`), { code: "DISPATCH_INPUT_INVALID" });
  }
}

// Materials are the dispatch gate: a missing mandatory key stops the call
// before any provider process is spawned.
export function precheckMaterials(reviewPoint, materials) {
  const point = REVIEW_POINTS[reviewPoint];
  if (!point) return { ok: false, code: "REVIEW_POINT_INVALID", message: `unknown review_point: ${String(reviewPoint)}`, missing: [] };
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) {
    return { ok: false, code: "MATERIAL_INCOMPLETE", message: "materials must be an object", missing: ["materials"] };
  }
  if (point.face === "document") {
    const forbidden = Object.keys(materials).filter((key) => DOCUMENT_TEST_RESULT_KEYS.includes(key));
    if (forbidden.length > 0) {
      return {
        ok: false,
        code: "MATERIAL_FORBIDDEN",
        message: `document/plan review refuses test-result keys: ${forbidden.join(", ")}; document review does not read test results`,
        missing: forbidden,
      };
    }
  }
  const missing = point.requiredMaterials.filter((key) => !isPresent(materials[key]));
  if (missing.length > 0) {
    return {
      ok: false,
      code: "MATERIAL_INCOMPLETE",
      message: `missing mandatory material keys for ${reviewPoint}: ${missing.join(", ")}`,
      missing,
    };
  }
  if (point.face === "code" && Object.hasOwn(materials, "execution_files")
      && !isSingleExecutionFilesRef(materials.execution_files)) {
    return {
      ok: false,
      code: "MATERIAL_INCOMPLETE",
      message: "execution_files must be a single top-level {ref, sha256} descriptor with a relative POSIX ref and a 64-char lowercase hex sha256; arrays and nested refs are refused",
      missing: ["execution_files"],
    };
  }
  return { ok: true, code: null, message: null, missing: [] };
}

function normalizeSameSource(sameSource) {
  if (!sameSource || typeof sameSource !== "object" || Array.isArray(sameSource)) return { refs: [], brief: {}, axes: [] };
  const raw = sameSource.result_refs ?? sameSource.result_ref ?? [];
  const refs = (Array.isArray(raw) ? raw : [raw]).filter((value) => typeof value === "string" && value.trim() !== "");
  const axes = Array.isArray(sameSource.axes) ? sameSource.axes.filter((value) => typeof value === "string" && value.trim() !== "") : [];
  const brief = sameSource.brief && typeof sameSource.brief === "object" && !Array.isArray(sameSource.brief) ? sameSource.brief : {};
  return { refs, brief, axes };
}

function inspectSameSource(sameSource, taskDir, requiredAxes) {
  const { refs, brief, axes } = normalizeSameSource(sameSource);
  const originals = refs.map((ref) => {
    const absolute = resolveFrom(taskDir, ref);
    let present = false;
    try {
      present = existsSync(absolute) && statSync(absolute).isFile() && statSync(absolute).size > 0;
    } catch {
      present = false;
    }
    return { ref, status: present ? "present" : "missing" };
  });
  const presentCount = originals.filter((original) => original.status === "present").length;
  const axisGap = axes.length > 0 && axes.length < requiredAxes;
  return {
    status: presentCount >= requiredAxes && !axisGap ? "present" : "missing",
    required_axes: requiredAxes,
    present_axes: presentCount,
    ...(axes.length > 0 ? { axes } : {}),
    originals,
    brief,
  };
}

function renderBrief(reviewPoint, brief, materialManifest = null) {
  const point = REVIEW_POINTS[reviewPoint];
  const slot = (key, fallback) => (typeof brief[key] === "string" && brief[key].trim() !== "" ? brief[key].trim() : fallback);
  const template = SAME_SOURCE_TEMPLATE
    .replaceAll("{{label}}", point.label)
    .replaceAll("{{contract}}", point.contract)
    .replaceAll("{{goal}}", slot("goal", "〔执行者填：本次要判的产物与用户结果〕"))
    .replaceAll("{{boundary}}", slot("boundary", "〔执行者填：读什么、不读什么、允许范围〕"))
    .replaceAll("{{input_refs}}", slot("input_refs", "〔执行者填：本次材料的真实引用〕"))
    .replaceAll("{{checkable_result}}", slot("checkable_result", "〔执行者填：回件形状与完成判据〕"));
  if (!materialManifest) return template;
  const manifestRef = materialManifest.ref ? `\n- 冻结包清单：\`${materialManifest.ref}\`` : "";
  return `${template}\n## 冻结材料清单（同源与异源共读同一份字节）\n\n- material_id：\`${materialManifest.material_id}\`${manifestRef}\n- 开工前先逐项核对下列 path、bytes、sha256；任一项缺失或与原件摘要不符即记未覆盖，不换读其它同名副本。\n\n\`\`\`json\n${JSON.stringify(materialManifest.files.map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })), null, 2)}\n\`\`\`\n`;
}

const SAFE_PACKET_REL = (ref) => typeof ref === "string" && ref !== ""
  && !isAbsolute(ref) && !ref.includes("\\") && !ref.includes("\0")
  && !ref.split("/").some((part) => !part || part === "." || part === "..");

function packetManifestEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)
      || !SAFE_PACKET_REL(entry.path) || !Number.isSafeInteger(entry.bytes) || entry.bytes < 0
      || typeof entry.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
    throw Object.assign(new Error("packet manifest entry is invalid"), { code: "HETERO_INPUT_INVALID" });
  }
  return { path: entry.path, bytes: entry.bytes, sha256: entry.sha256 };
}

function defaultAttachmentRoot(taskDir, hostConfigPath, trustedConfig) {
  if (typeof trustedConfig?.attachmentRoot === "string" && trustedConfig.attachmentRoot !== "") return trustedConfig.attachmentRoot;
  let raw;
  try {
    raw = readFileSync(workflowHubConfigPath(hostConfigPath), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return taskDir;
    throw Object.assign(new Error(`host config is not readable: ${error.message}`), { code: "HETERO_INPUT_INVALID" });
  }
  let host;
  try {
    host = JSON.parse(raw);
  } catch (error) {
    throw Object.assign(new Error(`host config is not valid JSON: ${error.message}`), { code: "HETERO_INPUT_INVALID" });
  }
  const root = host?.third_review?.attachment_root;
  if (typeof root === "string" && root.trim() !== "") return resolveFrom(taskDir, root);
  return taskDir;
}

function resolveAttachmentsPath(taskDir, attachments, attachmentsRoot) {
  if (isAbsolute(attachments)) return attachments;
  const rooted = typeof attachmentsRoot === "string" && attachmentsRoot !== ""
    ? resolveFrom(attachmentsRoot, attachments) : null;
  if (rooted && existsSync(rooted)) return rooted;
  return resolveFrom(taskDir, attachments);
}

function loadDocumentPacketManifest(hetero, taskDir, defaultRoot = taskDir) {
  if (typeof hetero?.attachments !== "string" || hetero.attachments.trim() === "") return null;
  const root = hetero.attachments_root ? resolveFrom(taskDir, hetero.attachments_root) : defaultRoot;
  const manifestPath = resolveAttachmentsPath(taskDir, hetero.attachments, root);
  if (!existsSync(manifestPath)) {
    throw Object.assign(new Error(`hetero.attachments manifest not found: ${hetero.attachments}`), { code: "HETERO_INPUT_MISSING" });
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    throw Object.assign(new Error(`hetero.attachments is not readable JSON: ${error.message}`), { code: "HETERO_INPUT_INVALID" });
  }
  if (!Array.isArray(parsed?.files) || parsed.files.length === 0) {
    throw Object.assign(new Error("hetero.attachments manifest carries no files"), { code: "HETERO_INPUT_INVALID" });
  }
  const packetRoot = dirname(manifestPath);
  const files = parsed.files.map(packetManifestEntry);
  for (const entry of files) {
    const target = resolve(packetRoot, entry.path);
    const within = relative(packetRoot, target);
    if (!within || within.startsWith("..") || isAbsolute(within)) {
      throw Object.assign(new Error(`packet manifest entry escapes packet root: ${entry.path}`), { code: "HETERO_INPUT_INVALID" });
    }
    const bytes = readFileSync(target);
    if (bytes.length !== entry.bytes || createHash("sha256").update(bytes).digest("hex") !== entry.sha256) {
      throw Object.assign(new Error(`packet manifest bytes mismatch: ${entry.path}`), { code: "HETERO_INPUT_INVALID" });
    }
  }
  return {
    ref: manifestPath,
    packet_root: packetRoot,
    material_id: deliveredMaterialId(files),
    files,
  };
}

function fallbackMaterialManifest(materials) {
  const entries = Object.keys(materials ?? {}).sort().map((key) => {
    const value = materials[key];
    const bytes = Buffer.isBuffer(value) ? value : Buffer.from(typeof value === "string" ? value : JSON.stringify(value), "utf8");
    return { path: key, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
  });
  return { ref: null, source: "request_materials", material_id: deliveredMaterialId(entries), files: entries };
}

function validateOcrPacketManifest(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)
      || typeof parsed.material_id !== "string" || !/^[a-f0-9]{64}$/.test(parsed.material_id)
      || !Array.isArray(parsed.files) || parsed.files.length === 0) {
    throw Object.assign(new Error("OCR packet manifest handoff is invalid"), { code: "HETERO_INPUT_INVALID" });
  }
  const files = parsed.files.map(packetManifestEntry);
  if (deliveredMaterialId(files) !== parsed.material_id) {
    throw Object.assign(new Error("OCR packet manifest material_id does not match its file entries"), { code: "HETERO_INPUT_INVALID" });
  }
  if (typeof parsed.bundle_root === "string" && parsed.bundle_root !== "" && existsSync(parsed.bundle_root)) {
    for (const entry of files) {
      const bytes = readFileSync(join(parsed.bundle_root, entry.path));
      if (bytes.length !== entry.bytes || createHash("sha256").update(bytes).digest("hex") !== entry.sha256) {
        throw Object.assign(new Error(`OCR packet material bytes mismatch: ${entry.path}`), { code: "HETERO_INPUT_INVALID" });
      }
    }
  }
  return {
    ref: typeof parsed.packet_manifest_ref === "string" ? parsed.packet_manifest_ref : null,
    packet_root: typeof parsed.bundle_root === "string" ? parsed.bundle_root : null,
    material_id: parsed.material_id,
    files,
  };
}

function parseProviderList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => ({
    // workflowhub-result.v3 members carry their provider id under
    // `identity.provider`; v1/v2 results carry a top-level `provider`.
    source: item?.provider ?? item?.identity?.provider ?? item?.source ?? "unknown",
    status: item?.status ?? null,
    ref: item?.raw_output_ref ?? item?.output_ref ?? item?.result_ref ?? item?.evidence_refs?.[0] ?? null,
  }));
}

function heteroOutcome({ exitCode, stdout, stderr, stdoutSaved, stderrSaved }) {
  let parsed = null;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    parsed = null;
  }
  const providers = [...parseProviderList(parsed?.providers), ...parseProviderList(parsed?.provider_results)];
  const claimed = parsed?.status ?? parsed?.outcome ?? null;
  const originals = [
    ...providers.filter((provider) => typeof provider.ref === "string" && provider.ref !== "").map((provider) => ({ source: provider.source, status: provider.status, ref: provider.ref })),
    ...(typeof parsed?.result_ref === "string" ? [{ source: "result", status: claimed ?? "recorded", ref: parsed.result_ref }] : []),
    ...(stdoutSaved ? [{ source: "stdout", status: "saved", ref: stdoutSaved }] : []),
    ...(stderrSaved ? [{ source: "stderr", status: "saved", ref: stderrSaved }] : []),
  ];
  const ok = exitCode === 0 && (claimed === null || ["available", "available-with-failures", "completed", "recorded"].includes(claimed));
  return {
    status: ok ? "available" : "unavailable",
    ok,
    exit_code: exitCode,
    declared_status: claimed,
    providers,
    originals,
    result_ref: typeof parsed?.result_ref === "string" ? parsed.result_ref : null,
    error: ok ? null : (stderr.trim() || (typeof parsed?.message === "string" ? parsed.message : `heterologous entry exited ${exitCode}`)),
    parsed,
  };
}

function saveRaw(outDir, name, bytes) {
  if (!outDir) return null;
  mkdirSync(outDir, { recursive: true });
  const path = join(outDir, name);
  writeFileSync(path, bytes, { flag: "w" });
  return path;
}

function selectionFailure({ code, message, selection = null }) {
  return {
    status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [],
    error: message,
    code,
    ...(selection ? { provider_selection: selection } : {}),
  };
}

// Write the exact provider list handed to third-review into the run directory so
// the receipt can point at the bytes that selected providers, not just at the
// host config that produced them.
function writeSelectionArtifact(dir, name, value) {
  mkdirSync(dir, { recursive: true });
  const bytes = Buffer.from(`${JSON.stringify(value, null, 2)}\n`, "utf8");
  const path = join(dir, name);
  writeFileSync(path, bytes, { flag: "w" });
  return { path, sha256: createHash("sha256").update(bytes).digest("hex") };
}

async function runThirdReview(request, { taskDir, cwd, outDir, hostConfigPath = null, trustedConfig = null }) {
  const descriptor = REVIEW_POINT_CONTRACTS[request.review_point] ?? null;
  let trusted;
  try {
    if (trustedConfig) trusted = trustedConfig;
    else {
      // Candidate packages live under `skills/changed/<skill>/`, one directory
      // deeper than the installed skill, so their sibling copy of the host
      // loader cannot reach `runtime/`. Try the sibling first and, only when
      // its runtime imports are not resolvable from here, use the installed
      // loader (same bytes). Promotion makes the sibling path correct and the
      // fallback unused.
      const scriptDir = dirname(fileURLToPath(import.meta.url));
      const sibling = "./third-review-host-config.mjs";
      const localRuntime = join(scriptDir, "../../../runtime/review/review-policy.mjs");
      const loaderPath = existsSync(localRuntime) ? sibling : "../../../wh-review/scripts/third-review-host-config.mjs";
      const { loadTrustedThirdReviewConfig } = await import(loaderPath);
      trusted = loadTrustedThirdReviewConfig(hostConfigPath === null ? {} : { hostConfigPath });
    }
  } catch (error) {
    return selectionFailure({
      code: "HETERO_CONFIG_UNAVAILABLE",
      message: `third-review trusted config unavailable: ${error.message}`,
    });
  }
  // The contract route is the only valid provider source for a document
  // review: a review point without a configured `initial` list stops here
  // instead of silently inheriting the broker's own tier order.
  const stageRoute = resolveStageProviderRoute(trusted.whReview, request.review_point);
  if (!stageRoute) {
    return selectionFailure({
      code: "STAGE_ROUTE_MISSING",
      message: descriptor === null
        ? `${String(request.review_point)} has no wh_review route; provider selection is host-config owned`
        : `workflowhub host config wh_review.stages.${descriptor.contract} has no provider list for ${request.review_point}`,
    });
  }
  const requestFile = request.hetero?.request;
  if (typeof requestFile !== "string" || requestFile.trim() === "") {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: "document face needs hetero.request (the 3rd-review request JSON)", code: "HETERO_INPUT_MISSING" };
  }
  const absoluteRequest = resolveFrom(taskDir, requestFile);
  if (!existsSync(absoluteRequest)) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `3rd-review request not found: ${requestFile}`, code: "HETERO_INPUT_MISSING" };
  }
  // 3rd-review has no provider-filter argument. Its provider selection comes
  // from `config.tiers`, and for v2/v3 result protocols from the request's
  // `provider_allowlist`. Both inputs are handed the stage list so neither can
  // fall back to a different order:
  //   - a derived config whose only tier is the route's `initial` list;
  //   - a derived request whose `provider_allowlist` is the same list when the
  //     request already uses a protocol that reads it.
  let brokerConfig = null;
  try {
    brokerConfig = JSON.parse(readFileSync(trusted.config, "utf8"));
  } catch (error) {
    return selectionFailure({
      code: "HETERO_CONFIG_UNAVAILABLE",
      message: `3rd-review config unavailable: ${error.message}`,
      selection: stageRoute,
    });
  }
  const unconfigured = stageRoute.providers.filter((provider) => !brokerConfig?.providers || typeof brokerConfig.providers[provider] !== "object");
  if (unconfigured.length > 0) {
    return selectionFailure({
      code: "STAGE_PROVIDER_NOT_CONFIGURED",
      message: `${stageRoute.source} lists provider(s) that 3rd-review config does not define: ${unconfigured.join(", ")}`,
      selection: stageRoute,
    });
  }
  let originalRequest = null;
  try {
    originalRequest = JSON.parse(readFileSync(absoluteRequest, "utf8"));
  } catch {
    originalRequest = null;
  }
  const carriesAllowlist = RESULT_PROTOCOLS_WITH_ALLOWLIST.has(originalRequest?.required_result_protocol);
  const derivedRequest = carriesAllowlist && originalRequest
    ? { ...originalRequest, provider_allowlist: [...stageRoute.providers] }
    : null;
  const selectionDir = outDir ?? mkdtempSync(join(tmpdir(), "wh-review-selection-"));
  const configArtifact = writeSelectionArtifact(selectionDir, "hetero-third-review.config.json", {
    ...brokerConfig,
    tiers: [stageRoute.providers],
  });
  const requestArtifact = derivedRequest === null
    ? null
    : writeSelectionArtifact(selectionDir, "hetero-third-review.request.json", derivedRequest);
  const requestPath = requestArtifact?.path ?? absoluteRequest;
  const args = [...trusted.command.slice(1), "run", `--request=${requestPath}`, `--config=${configArtifact.path}`];
  if (request.hetero.attachments) {
    const attachmentsRoot = request.hetero.attachments_root ?? trusted.attachmentRoot;
    args.push(`--attachments=${resolveAttachmentsPath(taskDir, request.hetero.attachments, attachmentsRoot)}`);
    args.push(`--attachments-root=${attachmentsRoot}`);
    args.push("--attachment-delivery=file_only");
  }
  let spawned;
  try {
    spawned = spawnSync(trusted.command[0], args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } finally {
    // The broker reads its config before spawning providers, so a temporary
    // selection directory can be removed as soon as the process exits. A run
    // directory (`--out-dir`) keeps both artifacts as provenance.
    if (outDir === null) rmSync(selectionDir, { recursive: true, force: true });
  }
  const stdout = spawned.stdout ?? "";
  const stderr = spawned.stderr ?? "";
  if (spawned.error) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `third-review could not start: ${spawned.error.message}`, code: "HETERO_SPAWN_FAILED" };
  }
  const stdoutSaved = saveRaw(outDir, "hetero-third-review.stdout.txt", stdout);
  const stderrSaved = saveRaw(outDir, "hetero-third-review.stderr.txt", stderr);
  const outcome = heteroOutcome({ exitCode: spawned.status, stdout, stderr, stdoutSaved, stderrSaved });
  const returned = [...new Set(outcome.providers.map((provider) => provider.source).filter((source) => source !== "unknown"))];
  const conformance = checkStageProviderConformance(stageRoute.providers, returned);
  const providerSelection = {
    ...stageRoute,
    dispatched: [...stageRoute.providers],
    returned,
    ...conformance,
    // Which third-review inputs carried the list, so the receipt shows how the
    // selection was transported rather than only what it contained.
    transport: [
      "config.tiers",
      ...(derivedRequest === null ? [] : ["request.provider_allowlist"]),
    ],
    config_ref: outDir === null ? null : configArtifact.path,
    config_sha256: configArtifact.sha256,
    request_ref: requestArtifact?.path ?? null,
    request_sha256: requestArtifact?.sha256 ?? null,
  };
  if (!conformance.conforms) {
    return {
      ...outcome,
      // An out-of-list provider means the run did not answer as the declared
      // review surface, so it cannot stand as heterologous evidence.
      ok: false,
      status: "unavailable",
      code: "provider_not_in_stage_config",
      error: `third-review returned provider(s) outside ${stageRoute.source}: ${conformance.unexpected.join(", ")}`,
      provider_selection: providerSelection,
    };
  }
  return { ...outcome, provider_selection: providerSelection };
}

function workflowHubConfigPath(hostConfigPath) {
  return hostConfigPath ?? join(process.env.HOME || homedir(), ".config", "workflowhub", "config.json");
}

// Read the declared code-face provider list for one review point from the same
// host config the OCR entry reads. The contract owns the list: Phase reviews
// read `code-phase`, the terminal review reads `terminal`.
function resolveCodeFaceProviderRoute(hostConfigPath, reviewPoint) {
  const descriptor = REVIEW_POINT_CONTRACTS[reviewPoint] ?? null;
  if (!descriptor || descriptor.face !== "code") return { error: { code: "STAGE_ROUTE_MISSING", message: `${String(reviewPoint)} has no OCR code route` } };
  let host;
  try {
    host = JSON.parse(readFileSync(workflowHubConfigPath(hostConfigPath), "utf8"));
  } catch (error) {
    return { error: { code: "HETERO_CONFIG_UNAVAILABLE", message: `workflowhub host config unavailable: ${error.message}` } };
  }
  const whReview = host?.wh_review;
  if (!whReview || typeof whReview !== "object" || whReview.version !== 2 || !whReview.stages || typeof whReview.stages !== "object") {
    return { error: { code: "STAGE_ROUTE_MISSING", message: "workflowhub host wh_review must be version 2 with stages" } };
  }
  const route = whReview.stages[descriptor.contract];
  const initial = Array.isArray(route?.initial)
    ? route.initial.filter((provider) => typeof provider === "string" && provider !== "")
    : [];
  if (initial.length === 0) {
    return { error: { code: "STAGE_ROUTE_MISSING", message: `workflowhub host wh_review.stages.${descriptor.contract} has no provider list for ${reviewPoint}` } };
  }
  return {
    review_point: reviewPoint,
    contract: descriptor.contract,
    face: descriptor.face,
    provider_source: `wh_review.stages.${descriptor.contract}`,
    source: `wh_review.stages.${descriptor.contract}.initial`,
    review_scope: descriptor.review_scope,
    mode: typeof route.mode === "string" ? route.mode : null,
    providers: [...initial],
  };
}

async function runOcr(request, { taskDir, cwd, outDir, hostConfigPath = null, onMaterialManifest = null }) {
  const hetero = request.hetero ?? {};
  if (typeof hetero.input !== "string" || hetero.input.trim() === "") {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: "code face needs hetero.input (the stage-runtime review input JSON)", code: "HETERO_INPUT_MISSING" };
  }
  const input = resolveFrom(taskDir, hetero.input);
  if (!existsSync(input)) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `review input not found: ${hetero.input}`, code: "HETERO_INPUT_MISSING" };
  }
  const entry = resolve(cwd, "tools/cli/stage-runtime.mjs");
  if (!existsSync(entry)) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `stage-runtime entry not found: ${entry}`, code: "HETERO_ENTRY_MISSING" };
  }
  const missingArgs = ["project", "task", "task_path"].filter((key) => typeof hetero[key] !== "string" || hetero[key].trim() === "");
  if (missingArgs.length > 0) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `code face needs hetero.${missingArgs.join(", hetero.")}`, code: "HETERO_ARGS_MISSING" };
  }
  // The OCR entry selects providers from the host-owned code route. The
  // receipt needs that declared list so an out-of-route provider cannot pass as
  // a valid code review.
  const declaredRoute = resolveCodeFaceProviderRoute(hostConfigPath, request.review_point);
  if (!declaredRoute || declaredRoute.error) {
    return selectionFailure({
      code: declaredRoute?.error?.code ?? "STAGE_ROUTE_MISSING",
      message: declaredRoute?.error?.message ?? `${String(request.review_point)} has no wh_review code route`,
    });
  }
  const args = [
    entry, "review", "--action=record",
    "--stage", hetero.stage ?? "build-code",
    "--project", hetero.project,
    "--task", hetero.task,
    "--task-path", resolveFrom(taskDir, hetero.task_path),
    "--input", input,
  ];
  const handoffDir = outDir ?? mkdtempSync(join(tmpdir(), "wh-review-ocr-manifest-"));
  mkdirSync(handoffDir, { recursive: true });
  const handoffPath = join(handoffDir, "ocr-manifest-handoff.json");
  let materialManifest = null;
  let manifestError = null;
  const readHandoff = () => {
    if (!existsSync(handoffPath)) return;
    try {
      const manifest = validateOcrPacketManifest(JSON.parse(readFileSync(handoffPath, "utf8")));
      materialManifest = manifest;
      manifestError = null;
      if (typeof onMaterialManifest === "function") onMaterialManifest(manifest);
    } catch (error) {
      if (materialManifest === null) manifestError = error;
    }
  };
  const watcher = watchDirectory(handoffDir, (_eventType, filename) => {
    if (filename !== null && filename !== "ocr-manifest-handoff.json") return;
    readHandoff();
  });
  let spawned;
  try {
    spawned = await new Promise((resolvePromise, rejectPromise) => {
      const child = spawn(process.execPath, args, {
        cwd,
        env: {
          ...process.env,
          WORKFLOWHUB_REVIEW_MANIFEST_OUT: handoffPath,
          ...(outDir ? { WORKFLOWHUB_REVIEW_BRIEF_OUT: outDir } : {}),
        },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let stdout = "";
      let stderr = "";
      let spawnError = null;
      child.stdout.setEncoding("utf8");
      child.stderr.setEncoding("utf8");
      child.stdout.on("data", (chunk) => { stdout += chunk; });
      child.stderr.on("data", (chunk) => { stderr += chunk; });
      child.on("error", (error) => { spawnError = error; });
      child.on("close", (status) => resolvePromise({ status, stdout, stderr, error: spawnError }));
    });
  } finally {
    if (materialManifest === null) readHandoff();
    watcher.close();
    if (outDir === null) rmSync(handoffDir, { recursive: true, force: true });
    else rmSync(handoffPath, { force: true });
  }
  const stdout = spawned.stdout ?? "";
  const stderr = spawned.stderr ?? "";
  if (spawned.error) {
    return { status: "unavailable", ok: false, exit_code: null, declared_status: null, providers: [], originals: [], error: `stage-runtime could not start: ${spawned.error.message}`, code: "HETERO_SPAWN_FAILED" };
  }
  if (manifestError !== null) {
    return { status: "unavailable", ok: false, exit_code: spawned.status, declared_status: null, providers: [], originals: [], error: `OCR packet manifest handoff failed: ${manifestError.message}`, code: manifestError.code ?? "HETERO_INPUT_INVALID" };
  }
  const stdoutSaved = saveRaw(outDir, "hetero-ocr.stdout.txt", stdout);
  const stderrSaved = saveRaw(outDir, "hetero-ocr.stderr.txt", stderr);
  const outcome = heteroOutcome({ exitCode: spawned.status, stdout, stderr, stdoutSaved, stderrSaved });
  if (materialManifest === null && typeof outcome.parsed?.material_id === "string" && Array.isArray(outcome.parsed?.ocr?.manifest)) {
    materialManifest = validateOcrPacketManifest({ material_id: outcome.parsed.material_id, files: outcome.parsed.ocr.manifest });
    if (typeof onMaterialManifest === "function") onMaterialManifest(materialManifest);
  }
  const returned = [...new Set(outcome.providers.map((provider) => provider.source).filter((source) => source !== "unknown"))];
  const conformance = checkStageProviderConformance(declaredRoute.providers, returned);
  const providerSelection = {
    ...declaredRoute,
    dispatched: [...declaredRoute.providers],
    returned,
    ...conformance,
    transport: ["ocr.trusted-route"],
    config_ref: null,
    config_sha256: null,
    request_ref: null,
    request_sha256: null,
  };
  if (!conformance.conforms) {
    return {
      ...outcome,
      ok: false,
      status: "unavailable",
      code: "provider_not_in_stage_config",
      error: `OCR returned provider(s) outside ${declaredRoute.provider_source}: ${conformance.unexpected.join(", ")}`,
      provider_selection: providerSelection,
    };
  }
  return { ...outcome, provider_selection: providerSelection, ...(materialManifest ? { material_manifest: materialManifest } : {}) };
}

const POSIX_RELATIVE_REF = (ref) => typeof ref === "string" && ref !== ""
  && !isAbsolute(ref) && !ref.includes("\\") && !ref.includes("\0")
  && !ref.split("/").some((part) => !part || part === "." || part === "..");

// Resolve one task-root-contained file reference (recorded_ref, result_ref,
// source_ref, and task-owned material roots). Absolute paths are refused so a
// caller cannot step outside the task root; every component is lstat-checked
// so a symlink cannot redirect the read either.
function resolveContainedFile(rootDir, ref, label) {
  if (typeof rootDir !== "string" || rootDir === "") return { error: `${label} root is unavailable` };
  if (!POSIX_RELATIVE_REF(ref)) return { error: `${label} must be a task-relative POSIX path with no empty, dot or parent segment` };
  let root;
  try { root = realpathSync(rootDir); } catch { return { error: `${label} root is not readable` }; }
  let cursor = root;
  for (const part of ref.split("/")) {
    cursor = join(cursor, part);
    let named;
    try { named = lstatSync(cursor); } catch { return { error: `${label} is not readable: ${ref}` }; }
    if (named.isSymbolicLink()) return { error: `${label} must not resolve through a symbolic link: ${ref}` };
  }
  const absolute = resolve(root, ref);
  const within = relative(root, absolute);
  if (!within || within.startsWith("..") || isAbsolute(within)) return { error: `${label} escapes the task root: ${ref}` };
  let stat;
  try { stat = lstatSync(absolute); } catch { return { error: `${label} is not readable: ${ref}` }; }
  if (!stat.isFile()) return { error: `${label} must be a regular file: ${ref}` };
  return { path: absolute, root };
}

function recordedHetero(request, { taskDir, worktreeRoot = null, exclude = [] }) {
  const recorded = request.hetero?.recorded_ref;
  if (typeof recorded !== "string" || recorded.trim() === "") return null;
  const resolved = resolveContainedFile(taskDir, recorded, "hetero.recorded_ref");
  if (resolved.error) {
    return { status: "unavailable", ok: false, originals: [], providers: [], error: resolved.error, code: "HETERO_RECORD_INVALID" };
  }
  const absolute = resolved.path;
  try {
    const parsed = JSON.parse(readFileSync(absolute, "utf8"));
    const bindingError = verifyRecordedBinding(request, parsed, { taskDir, worktreeRoot, exclude });
    if (bindingError) {
      return {
        status: "unavailable",
        ok: false,
        exit_code: null,
        declared_status: parsed.status ?? null,
        providers: [],
        originals: [{ source: "recorded_hetero_unbound", status: parsed.status ?? "unknown", ref: recorded }],
        result_ref: parsed.result_ref ?? recorded,
        ...(parsed.provider_selection && typeof parsed.provider_selection === "object" ? { provider_selection: parsed.provider_selection } : {}),
        error: `recorded heterologous result is not bound to this dispatch request/S0: ${bindingError}`,
        code: "HETERO_RECORD_UNBOUND",
        recorded: true,
      };
    }
    const providers = [...parseProviderList(parsed.providers), ...parseProviderList(parsed.provider_results)];
    const terminal = ["available", "available-with-failures", "unavailable", "incomplete"].includes(parsed.status);
    return {
      status: terminal ? parsed.status : "incomplete",
      ok: ["available", "available-with-failures"].includes(parsed.status),
      exit_code: null,
      declared_status: parsed.status ?? null,
      providers,
      originals: [{ source: "recorded_hetero", status: parsed.status ?? "unknown", ref: recorded }],
      result_ref: parsed.result_ref ?? recorded,
      request_binding: parsed.request_binding,
      // Preserve the provider provenance recorded by the run that produced this
      // result; a closing call must not lose which stage route selected them.
      ...(parsed.provider_selection && typeof parsed.provider_selection === "object" ? { provider_selection: parsed.provider_selection } : {}),
      error: ["available", "available-with-failures"].includes(parsed.status) ? null : "recorded heterologous result is not a terminal success",
      recorded: true,
    };
  } catch {
    return { status: "unavailable", ok: false, originals: [], providers: [], error: `hetero.recorded_ref is not readable JSON: ${recorded}`, code: "HETERO_RECORD_INVALID" };
  }
}

function canonicalBindingValue(value) {
  if (Array.isArray(value)) return value.map(canonicalBindingValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalBindingValue(value[key])]));
  }
  return value;
}

// The review worktree is the task's own workspace, never the caller's launch
// directory. A task without a readable workspace root has no usable S0.
function taskWorktreeRoot(taskDir) {
  try {
    const manifest = JSON.parse(readFileSync(join(taskDir, "task.json"), "utf8"));
    const target = manifest.target_repo_root;
    if (typeof target !== "string" || target.trim() === "") return null;
    const nonEmpty = (value) => typeof value === "string" && value.trim() !== "";
    // Mirror the authenticated workspace derivation: an "existing" task must
    // carry a real workspace_root; an empty/whitespace value is not a root and
    // must never resolve against the caller's launch directory.
    let existing = manifest.workspace_mode === "existing";
    let existingRoot = existing ? manifest.workspace_root : null;
    if (!existing && manifest.workspace_mode === undefined) {
      const dotGit = lstatSync(join(target, ".git"));
      if (dotGit.isFile() && !dotGit.isSymbolicLink() && dotGit.nlink === 1) {
        existing = true;
        existingRoot = target;
      } else if (!dotGit.isDirectory() || dotGit.isSymbolicLink()) {
        return null;
      }
    }
    let candidate;
    if (existing) {
      if (!nonEmpty(existingRoot)) return null;
      candidate = existingRoot;
    } else if (manifest.workspace_mode === undefined) {
      candidate = resolve(dirname(target), `${basename(target)}-${manifest.task_id}`);
    } else {
      // Unknown workspace_mode is not a licence to guess a workspace.
      return null;
    }
    if (!nonEmpty(candidate)) return null;
    const resolved = resolve(candidate);
    return existsSync(resolved) ? realpathSync(resolved) : null;
  } catch {
    return null;
  }
}

// HEAD + uncommitted diff + untracked files, excluding the task root and the
// out directory (review artifacts written there must not invalidate the very
// snapshot the closing call binds to). An unavailable git read is not a usable
// S0 identity.
function worktreeIdentity(worktreeRoot, { exclude = [] } = {}) {
  if (typeof worktreeRoot !== "string" || worktreeRoot === "") {
    return { available: false, reason: "task worktree root is unavailable" };
  }
  let root;
  try { root = realpathSync(worktreeRoot); } catch { return { available: false, reason: "task worktree root is not readable" }; }
  const head = spawnSync("git", ["-C", root, "rev-parse", "--verify", "HEAD"], { encoding: "utf8" });
  if (head.status !== 0) return { available: false, reason: "git HEAD is unavailable" };
  const diff = spawnSync("git", ["-C", root, "diff", "--binary", "HEAD", "--"], { maxBuffer: 64 * 1024 * 1024 });
  if (diff.status !== 0) return { available: false, reason: "git worktree diff is unavailable" };
  const untracked = spawnSync("git", ["-C", root, "ls-files", "--others", "--exclude-standard", "-z"], { encoding: "utf8" });
  if (untracked.status !== 0) return { available: false, reason: "untracked file inventory is unavailable" };
  const excludeRoots = exclude.filter((item) => typeof item === "string" && item !== "").map((item) => {
    try { return realpathSync(item); } catch { return resolve(item); }
  });
  const isExcluded = (absolute) => excludeRoots.some((excluded) => absolute === excluded || absolute.startsWith(`${excluded}/`) || (existsSync(excluded) && lstatSync(excluded).isFile() && absolute === excluded));
  const hash = createHash("sha256").update(head.stdout.trim()).update("\0").update(diff.stdout ?? Buffer.alloc(0));
  for (const rel of untracked.stdout.split("\0").filter(Boolean).sort()) {
    const absolute = join(root, rel);
    if (isExcluded(absolute)) continue;
    hash.update("\0").update(rel).update("\0");
    let bytes;
    try { bytes = readFileSync(absolute); } catch (error) {
      return { available: false, reason: `untracked file is unreadable: ${rel} (${error.code ?? error.message})` };
    }
    hash.update(bytes);
  }
  return { available: true, head: head.stdout.trim(), sha256: hash.digest("hex") };
}

function bindingForRequest(request, taskDir, { worktreeRoot = null, exclude = [] } = {}) {
  const point = REVIEW_POINTS[request.review_point] ?? null;
  const face = point?.face ?? null;
  const field = face === "document" ? "request" : "input";
  const inputRef = typeof request.hetero?.[field] === "string" ? request.hetero[field] : null;
  let inputSha = null;
  if (inputRef !== null) {
    try {
      const inputPath = resolveFrom(taskDir, inputRef);
      if (existsSync(inputPath)) inputSha = createHash("sha256").update(readFileSync(inputPath)).digest("hex");
    } catch { inputSha = null; }
  }
  const worktree = face === "code" ? worktreeIdentity(worktreeRoot, { exclude }) : null;
  return {
    review_point: request.review_point ?? null,
    face,
    contract: point?.contract ?? null,
    materials_sha256: createHash("sha256").update(JSON.stringify(canonicalBindingValue(request.materials ?? {}))).digest("hex"),
    input_field: field,
    input_ref: inputRef,
    input_sha256: inputSha,
    ...(face === "code"
      ? (worktree?.available === true
        ? { worktree_identity: { head: worktree.head, sha256: worktree.sha256 } }
        : { worktree_identity: null, worktree_unavailable: worktree?.reason ?? "task worktree root is unavailable" })
      : {}),
  };
}

// The reviewed result is identified by the bytes of result_ref and by its
// source_ref (the frozen captured source record). A missing or mismatching
// source_ref is a named gap, never an accepted identity.
function resultIdentityFor(hetero, taskDir) {
  const ref = typeof hetero?.result_ref === "string" ? hetero.result_ref : null;
  if (ref === null || ref.trim() === "") return { error: "result_ref is missing" };
  const resolved = resolveContainedFile(taskDir, ref, "result_ref");
  if (resolved.error) return { error: resolved.error };
  let bytes;
  try { bytes = readFileSync(resolved.path); } catch { return { error: "result_ref is not readable" }; }
  let record;
  try { record = JSON.parse(bytes); } catch { return { error: "result_ref is not readable JSON" }; }
  const sourceRef = record?.source_ref;
  if (!sourceRef || typeof sourceRef !== "object" || Array.isArray(sourceRef)) return { error: "result record has no source_ref" };
  if (typeof sourceRef.ref !== "string" || typeof sourceRef.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(sourceRef.sha256)) {
    return { error: "result record source_ref is incomplete" };
  }
  const sourceFile = resolveContainedFile(taskDir, sourceRef.ref, "source_ref");
  if (sourceFile.error) return { error: sourceFile.error };
  let sourceBytes;
  try { sourceBytes = readFileSync(sourceFile.path); } catch { return { error: "source_ref is not readable" }; }
  const actualSourceSha = createHash("sha256").update(sourceBytes).digest("hex");
  if (actualSourceSha !== sourceRef.sha256) return { error: "source_ref sha256 does not match its bytes" };
  let parsedSource;
  try { parsedSource = JSON.parse(sourceBytes); } catch { return { error: "source_ref is not readable JSON" }; }
  return {
    result_ref: ref,
    result_sha256: createHash("sha256").update(bytes).digest("hex"),
    task_id: record?.task_id ?? null,
    stage: record?.stage ?? record?.request?.stage ?? null,
    review_scope: record?.review_scope ?? record?.request?.review_scope ?? null,
    phase_id: record?.phase_id ?? record?.request?.phase_id ?? null,
    has_phase_id: Object.hasOwn(record ?? {}, "phase_id") || Object.hasOwn(record?.request ?? {}, "phase_id"),
    material_id: record?.request?.material_id ?? null,
    material_keys: record?.request?.material_keys ?? null,
    source: { ref: sourceRef.ref, sha256: actualSourceSha, captured_head: parsedSource?.captured_head ?? null, baseline_commit: parsedSource?.baseline_commit ?? null },
  };
}

function expectedReviewIdentity(request, taskDir, recordedBinding = null) {
  const point = REVIEW_POINTS[request.review_point] ?? null;
  if (point?.face !== "code") return null;
  let taskId = null;
  try { taskId = JSON.parse(readFileSync(join(taskDir, "task.json"), "utf8"))?.task_id ?? null; } catch { taskId = null; }
  const stage = request.hetero?.stage ?? "build-code";
  const reviewScope = REVIEW_POINT_CONTRACTS[request.review_point]?.review_scope ?? null;
  let phaseId = null;
  const inputRef = (typeof request.hetero?.input === "string" && request.hetero.input.trim() !== "" ? request.hetero.input : null)
    ?? (typeof recordedBinding?.input_ref === "string" ? recordedBinding.input_ref : null);
  if (typeof inputRef === "string" && inputRef.trim() !== "") {
    const inputFile = resolveContainedFile(taskDir, inputRef, "hetero.input");
    if (!inputFile.error) {
      try {
        const parsedInput = JSON.parse(readFileSync(inputFile.path, "utf8"));
        phaseId = parsedInput?.request?.phase_id ?? parsedInput?.request?.phaseId ?? null;
      } catch { phaseId = null; }
    }
  }
  return { task_id: typeof taskId === "string" && taskId !== "" ? taskId : null, stage, review_scope: reviewScope, phase_id: reviewScope === "terminal" ? null : phaseId };
}

function enrichBinding(binding, hetero, { taskDir, request, worktreeRoot = null, exclude = [] }) {
  const enriched = { ...binding };
  if (binding.face === "code") {
    const resultIdentity = resultIdentityFor(hetero, taskDir);
    if (!resultIdentity.error) enriched.result_identity = resultIdentity;
    else enriched.result_identity_error = resultIdentity.error;
  }
  const current = bindingForRequest(request, taskDir, { worktreeRoot, exclude });
  if (current.input_sha256 !== binding.input_sha256) enriched.input_sha256_after = current.input_sha256;
  if (binding.worktree_identity) {
    if (current.worktree_identity === null || current.worktree_identity.sha256 !== binding.worktree_identity.sha256) {
      enriched.worktree_identity_after = current.worktree_identity;
      if (current.worktree_unavailable) enriched.worktree_unavailable_after = current.worktree_unavailable;
    }
  } else if (binding.worktree_unavailable) {
    enriched.worktree_unavailable = binding.worktree_unavailable;
  }
  return enriched;
}

// Materials resolve in the same root the envelope will: task-owned
// quality/tests|evidence refs come from the task root, everything else from the
// task worktree. A same-named copy in the other root is never a fallback.
function materialTargetGap(materials, { taskDir, worktreeRoot }) {
  for (const [key, value] of Object.entries(materials ?? {})) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    if (Object.keys(value).sort().join("\0") !== "ref\0sha256") continue;
    if (typeof value.ref !== "string" || typeof value.sha256 !== "string") return `${key} target descriptor is invalid`;
    const root = /^quality\/(?:tests|evidence)\//.test(value.ref) ? taskDir : worktreeRoot;
    if (typeof root !== "string" || root === "") return `${key} target root is unavailable: ${value.ref}`;
    const resolved = resolveContainedFile(root, value.ref, `${key} target`);
    if (resolved.error) return resolved.error;
    try {
      const observed = createHash("sha256").update(readFileSync(resolved.path)).digest("hex");
      if (observed !== value.sha256) return `${key} target bytes changed: ${value.ref}`;
    } catch { return `${key} target is not readable: ${value.ref}`; }
  }
  return null;
}

// A recorded hetero result is the optional closing shortcut, not licence to
// carry an earlier S0 into a new review. Bind it to the same review point,
// materials, frozen input bytes, reviewed result/source identity, current
// task worktree S0/diff and material target bytes.
function verifyRecordedBinding(request, parsed, { taskDir, worktreeRoot = null, exclude = [] }) {
  const recordedBinding = parsed?.request_binding;
  if (!recordedBinding || typeof recordedBinding !== "object" || Array.isArray(recordedBinding)) {
    return "the recorded result carries no request_binding";
  }
  const current = bindingForRequest(request, taskDir, { worktreeRoot, exclude });
  for (const field of ["review_point", "face", "contract", "materials_sha256"]) {
    if (recordedBinding[field] !== current[field]) return `${field} differs from the recorded dispatch`;
  }
  if (typeof recordedBinding.input_ref !== "string" || !recordedBinding.input_ref
      || typeof recordedBinding.input_sha256 !== "string" || !/^[a-f0-9]{64}$/.test(recordedBinding.input_sha256)) {
    return "the recorded result has no frozen input identity";
  }
  let inputSha = current.input_sha256;
  if (inputSha === null) {
    try {
      const recordedInput = resolveFrom(taskDir, recordedBinding.input_ref);
      if (!existsSync(recordedInput)) return "the frozen input is not readable";
      inputSha = createHash("sha256").update(readFileSync(recordedInput)).digest("hex");
    } catch {
      return "the frozen input is not readable";
    }
  }
  if (inputSha !== recordedBinding.input_sha256) return "the frozen input bytes changed";
  if (recordedBinding.input_sha256_after !== undefined
      && recordedBinding.input_sha256_after !== recordedBinding.input_sha256) {
    return "the frozen input changed while the heterologous review ran";
  }
  if (current.face === "code") {
    if (recordedBinding.worktree_identity === null || recordedBinding.worktree_unavailable) {
      return `the recorded review has no usable S0 identity${recordedBinding.worktree_unavailable ? `: ${recordedBinding.worktree_unavailable}` : ""}`;
    }
    if (!recordedBinding.worktree_identity || typeof recordedBinding.worktree_identity.head !== "string"
        || typeof recordedBinding.worktree_identity.sha256 !== "string") {
      return "the recorded review carries no usable worktree S0/diff identity";
    }
    if (recordedBinding.worktree_unavailable_after
        || (Object.hasOwn(recordedBinding, "worktree_identity_after")
          && (recordedBinding.worktree_identity_after === null
            || recordedBinding.worktree_identity_after.sha256 !== recordedBinding.worktree_identity.sha256))) {
      return "the code snapshot changed or became unavailable while the heterologous review ran";
    }
    if (current.worktree_identity === null) {
      return `the current worktree S0/diff is unavailable${current.worktree_unavailable ? `: ${current.worktree_unavailable}` : ""}`;
    }
    if (current.worktree_identity.head !== recordedBinding.worktree_identity.head
        || current.worktree_identity.sha256 !== recordedBinding.worktree_identity.sha256) {
      return "the current worktree S0/diff differs from the recorded review";
    }
  }
  const targetGap = materialTargetGap(request.materials, { taskDir, worktreeRoot });
  if (targetGap !== null) return targetGap;
  if (current.face === "code") {
    if (typeof parsed.result_ref !== "string" || parsed.result_ref.trim() === "") return "the recorded result has no result_ref";
    const recordedResult = recordedBinding.result_identity;
    if (!recordedResult) {
      return `the recorded review has no result identity${recordedBinding.result_identity_error ? `: ${recordedBinding.result_identity_error}` : ""}`;
    }
    if (typeof recordedResult.result_sha256 !== "string"
        || typeof recordedResult.material_id !== "string" || recordedResult.material_id === "") {
      return "the recorded review carries no result_ref material identity";
    }
    if (recordedResult.result_ref !== parsed.result_ref) {
      return "the recorded review verified result_ref differs from the returned result_ref";
    }
    const currentResult = resultIdentityFor({ result_ref: recordedResult.result_ref }, taskDir);
    if (currentResult.error) return `the recorded result_ref is not readable: ${currentResult.error}`;
    if (currentResult.result_sha256 !== recordedResult.result_sha256) return "the recorded result_ref bytes changed";
    if (typeof recordedBinding.input_ref === "string" && current.input_ref !== null
        && current.input_ref !== recordedBinding.input_ref) {
      return "the frozen input ref differs from the recorded dispatch";
    }
    const expected = expectedReviewIdentity(request, taskDir, recordedBinding);
    if (expected === null || expected.task_id === null) return "the current task identity is unavailable";
    if (currentResult.task_id !== expected.task_id) return "the recorded result task_id does not match the current task";
    if (currentResult.stage !== expected.stage) return "the recorded result stage does not match this review";
    if (currentResult.review_scope !== expected.review_scope) return "the recorded result review_scope does not match this review point";
    if (currentResult.phase_id !== expected.phase_id) return "the recorded result phase_id does not match this review";
    if (!currentResult.source) return "the recorded review carries no source_ref identity";
    if (!recordedResult.source || currentResult.source.sha256 !== recordedResult.source.sha256
        || currentResult.source.ref !== recordedResult.source.ref) {
      return "the recorded review source_ref changed";
    }
    if (currentResult.source.captured_head && current.worktree_identity
        && currentResult.source.captured_head !== current.worktree_identity.head) {
      return "the recorded review source head differs from the current worktree HEAD";
    }
  }
  return null;
}

// The caller prechecks request.materials, but the OCR entry consumes
// hetero.input.request.materials. Require the same required-key precheck and
// the same execution_files descriptor on both sides before any provider runs.
function inspectCodeFaceInnerMaterials(request, point, taskDir) {
  const inputRef = request.hetero?.input;
  if (typeof inputRef !== "string" || inputRef.trim() === "") return null;
  const inputPath = resolveFrom(taskDir, inputRef);
  if (!existsSync(inputPath)) return null;
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(inputPath, "utf8"));
  } catch (error) {
    return { code: "HETERO_INPUT_INVALID", message: `hetero.input is not readable JSON: ${error.message}` };
  }
  const innerMaterials = parsed?.request?.materials;
  if (!innerMaterials || typeof innerMaterials !== "object" || Array.isArray(innerMaterials)) {
    return { code: "HETERO_INPUT_MISMATCH", message: "hetero.input.request.materials must be an object" };
  }
  const innerPrecheck = precheckMaterials(request.review_point, innerMaterials);
  if (!innerPrecheck.ok) {
    return { code: "HETERO_INPUT_MISMATCH", message: `hetero.input materials fail the same precheck: ${innerPrecheck.code}: ${innerPrecheck.message}`, missing: innerPrecheck.missing };
  }
  const outerMaterials = request.materials ?? {};
  if (JSON.stringify(canonicalBindingValue(outerMaterials)) !== JSON.stringify(canonicalBindingValue(innerMaterials))) {
    const outerKeys = Object.keys(outerMaterials).sort();
    const innerKeys = Object.keys(innerMaterials).sort();
    const differing = [...new Set([...outerKeys, ...innerKeys])]
      .filter((key) => JSON.stringify(canonicalBindingValue(outerMaterials[key])) !== JSON.stringify(canonicalBindingValue(innerMaterials[key])));
    return { code: "HETERO_INPUT_MISMATCH", message: `hetero.input.request.materials must equal outer request.materials (keys and values); differing: ${differing.join(", ")}`, missing: differing };
  }
  const expectedStage = request.hetero?.stage ?? "build-code";
  if (parsed?.request?.stage !== expectedStage) {
    return { code: "HETERO_INPUT_MISMATCH", message: `hetero.input.request.stage must be ${expectedStage}` };
  }
  const expectedScope = REVIEW_POINT_CONTRACTS[request.review_point]?.review_scope ?? null;
  const actualScope = parsed?.request?.review_scope ?? parsed?.request?.reviewScope ?? null;
  if (expectedScope !== null && actualScope !== expectedScope) {
    return { code: "HETERO_INPUT_MISMATCH", message: `hetero.input.request.review_scope must be ${expectedScope} for ${request.review_point}` };
  }
  if (expectedScope === "terminal" && parsed?.request?.phase_id != null) {
    return { code: "HETERO_INPUT_MISMATCH", message: "hetero.input.request.phase_id must be absent for terminal review" };
  }
  if (parsed?.request?.surface !== undefined && parsed.request.surface !== "code") {
    return { code: "HETERO_INPUT_MISMATCH", message: "hetero.input.request.surface must be code for a code-face review" };
  }
  return null;
}

async function defaultRunHetero(request, context) {
  const point = REVIEW_POINTS[request.review_point];
  const recorded = recordedHetero(request, { taskDir: context.taskDir, worktreeRoot: context.worktreeRoot ?? null, exclude: context.exclude ?? [] });
  if (recorded) return recorded;
  return point.face === "document" ? runThirdReview(request, context) : runOcr(request, context);
}

export async function dispatchReview(request, { taskDir = process.cwd(), cwd = process.cwd(), outDir = null, runHetero = null, hostConfigPath = null, trustedConfig = null } = {}) {
  if (!request || typeof request !== "object" || Array.isArray(request)) throw new TypeError("dispatch request must be an object");
  const point = REVIEW_POINTS[request.review_point];
  let briefTemplate = (point ? renderBrief(request.review_point, normalizeSameSource(request.same_source).brief) : null);

  if (!point) {
    return {
      status: "blocked",
      code: "REVIEW_POINT_INVALID",
      message: `unknown review_point: ${String(request.review_point)}`,
      missing: ["review_point"],
      reviewed: false,
      same_source: { status: "missing", originals: [], required_axes: 0, present_axes: 0 },
      hetero: { status: "not_run", originals: [], providers: [] },
      brief_template: null,
    };
  }

  const precheck = precheckMaterials(request.review_point, request.materials);
  const sameSource = inspectSameSource(request.same_source, taskDir, point.sameSourceAxes);
  const missing = [];
  let hetero;

  if (!precheck.ok) {
    // A missing mandatory key blocks before any provider is spawned. The
    // same-source inspection is still reported so the caller sees both gaps.
    hetero = { status: "not_run", ok: false, originals: [], providers: [], error: precheck.message, code: precheck.code };
    missing.push(...precheck.missing.map((key) => `material:${key}`));
    if (sameSource.status !== "present") missing.push("same_source");
    const blocked = {
      status: "blocked",
      code: precheck.code,
      message: precheck.message,
      review_point: request.review_point,
      face: point.face,
      hetero_path: point.hetero,
      missing,
      reviewed: false,
      same_source: sameSource,
      hetero,
      brief_template: briefTemplate,
      next_action: "补必填材料键后重跑本动作；未补前不建包、不派异源",
    };
    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      saveRaw(outDir, "same-source-brief.md", briefTemplate);
      writeFileSync(join(outDir, "dispatch-result.json"), `${JSON.stringify({ ...blocked, brief_template: undefined }, null, 2)}\n`, { flag: "w" });
    }
    return blocked;
  }

  const heteroInput = point.face === "document" ? request.hetero?.request : request.hetero?.input;
  const recordedRef = typeof request.hetero?.recorded_ref === "string" && request.hetero.recorded_ref.trim() !== "";
  const heteroInputMissing = (typeof heteroInput !== "string" || heteroInput.trim() === "") && !recordedRef;
  if (!recordedRef && point.face === "code") {
    const innerGap = inspectCodeFaceInnerMaterials(request, point, taskDir);
    if (innerGap) {
      const blocked = {
        status: "blocked",
        code: innerGap.code,
        message: innerGap.message,
        review_point: request.review_point,
        face: point.face,
        hetero_path: point.hetero,
        missing: (innerGap.missing ?? []).map((key) => `material:${key}`),
        reviewed: false,
        same_source: sameSource,
        hetero: { status: "not_run", ok: false, originals: [], providers: [], error: innerGap.message, code: innerGap.code },
        brief_template: briefTemplate,
        next_action: "让 hetero.input.request.materials 与外层预检使用同一份材料（含同一 execution_files 描述符），再重跑本动作",
      };
      if (outDir) {
        mkdirSync(outDir, { recursive: true });
        saveRaw(outDir, "same-source-brief.md", briefTemplate);
        writeFileSync(join(outDir, "dispatch-result.json"), `${JSON.stringify({ ...blocked, brief_template: undefined }, null, 2)}\n`, { flag: "w" });
      }
      return blocked;
    }
  }
  // Capture the frozen request identity before the provider runs; binding it
  // after the run would let a request edited mid-flight be treated as the
  // input the review actually consumed.
  const taskWorktree = taskWorktreeRoot(taskDir);
  // Exclude the task root and only the exact files this action writes; a
  // caller-supplied out-dir may contain real untracked implementation files.
  const OUT_ARTIFACTS = ["hetero-result.json", "dispatch-result.json", "same-source-brief.md",
    "hetero-third-review.config.json", "hetero-third-review.request.json", "hetero-third-review.stdout.txt", "hetero-third-review.stderr.txt",
    "hetero-ocr.stdout.txt", "hetero-ocr.stderr.txt", "ocr-manifest-handoff.json"];
  const excludeReviewArtifacts = [taskDir, ...(typeof outDir === "string" && outDir !== "" ? OUT_ARTIFACTS.map((name) => join(outDir, name)) : [])].filter(Boolean);
  const preRunBinding = recordedRef ? null : bindingForRequest(request, taskDir, { worktreeRoot: taskWorktree, exclude: excludeReviewArtifacts });
  const recorded = recordedHetero(request, { taskDir, worktreeRoot: taskWorktree, exclude: excludeReviewArtifacts });
  const runner = runHetero ?? ((value, context) => defaultRunHetero(value, context));
  let materialManifest = null;
  const writeBrief = () => {
    briefTemplate = renderBrief(request.review_point, normalizeSameSource(request.same_source).brief, materialManifest);
    if (outDir) saveRaw(outDir, "same-source-brief.md", briefTemplate);
  };
  try {
    if (recorded?.request_binding?.material_manifest) {
      materialManifest = {
        ...recorded.request_binding.material_manifest,
        material_id: recorded.request_binding.material_id ?? recorded.request_binding.material_manifest.material_id,
      };
    } else if (!heteroInputMissing && point.face === "document") {
      materialManifest = loadDocumentPacketManifest(request.hetero, taskDir, defaultAttachmentRoot(taskDir, hostConfigPath, trustedConfig));
    }
    if (materialManifest !== null || heteroInputMissing) writeBrief();
    hetero = recorded ?? (heteroInputMissing
      ? { status: "missing", ok: false, originals: [], providers: [], error: point.face === "document" ? "document face needs hetero.request" : "code face needs hetero.input", code: "HETERO_INPUT_MISSING" }
      : await runner(request, {
        taskDir, cwd, outDir, hostConfigPath, trustedConfig, worktreeRoot: taskWorktree, exclude: excludeReviewArtifacts,
        onMaterialManifest(manifest) {
          materialManifest = manifest;
          writeBrief();
        },
      }));
  } catch (error) {
    hetero = { status: "unavailable", ok: false, originals: [], providers: [], error: error?.message ?? String(error), code: error?.code ?? "HETERO_FAILED" };
  }
  if (materialManifest === null && !heteroInputMissing && typeof runHetero === "function") materialManifest = fallbackMaterialManifest(request.materials);
  if (materialManifest !== null) writeBrief();
  if (!hetero || typeof hetero !== "object" || typeof hetero.status !== "string") {
    hetero = { status: "incomplete", ok: false, originals: [], providers: [], error: "heterologous runner returned no status" };
  }

  const heteroOriginals = Array.isArray(hetero.originals) ? hetero.originals : [];
  // Raw stdout alone proves a process ran, not which source answered. A real
  // heterologous path needs at least one provider/source original.
  const heteroEvidence = (Array.isArray(hetero.providers) && hetero.providers.length > 0)
    || heteroOriginals.some((original) => original?.source !== "stdout" && original?.source !== "stderr");
  const heteroOk = hetero.ok === true
    && ["available", "available-with-failures"].includes(hetero.status)
    && heteroOriginals.length > 0 && heteroEvidence;
  if (sameSource.status !== "present") missing.push("same_source");
  if (!heteroOk) missing.push("hetero");

  const status = missing.length === 0 ? "complete" : "blocked";
  const briefPath = outDir ? saveRaw(outDir, "same-source-brief.md", briefTemplate) : null;
  const result = {
    status,
    code: status === "complete" ? null : (heteroOk ? "SAME_SOURCE_MISSING" : "HETERO_EVIDENCE_MISSING"),
    message: status === "complete"
      ? "same-source originals and heterologous originals are both present"
      : `dispatch blocked: ${missing.join(", ")}`,
    review_point: request.review_point,
    face: point.face,
    hetero_path: point.hetero,
    missing,
    reviewed: status === "complete",
    ...(materialManifest ? { material_id: materialManifest.material_id, material_manifest: materialManifest } : {}),
    same_source: sameSource,
    hetero: {
      status: hetero.status,
      ok: heteroOk,
      ...(hetero.exit_code === undefined ? {} : { exit_code: hetero.exit_code }),
      ...(hetero.declared_status === undefined ? {} : { declared_status: hetero.declared_status }),
      ...(hetero.result_ref ? { result_ref: hetero.result_ref } : {}),
      ...(hetero.error ? { error: hetero.error } : {}),
      ...(hetero.code ? { code: hetero.code } : {}),
      ...(hetero.recorded ? { recorded: true } : {}),
      ...(hetero.provider_selection ? {
        provider_selection: hetero.provider_selection,
        provider_source: hetero.provider_selection.provider_source ?? hetero.provider_selection.source ?? null,
      } : {}),
      originals: hetero.originals ?? [],
      providers: hetero.providers ?? [],
    },
    brief_template: briefTemplate,
    ...(briefPath ? { brief_template_path: briefPath } : {}),
    next_action: status === "complete"
      ? "两者原件都在；由主审记录作者按合同消费并写第一段结论与方案结论"
      : sameSource.status !== "present"
        ? "把 brief_template 连同 brief 交给同源子代理，收回原件后带 same_source.result_refs 再调一次本动作"
        : "异源未成立：按返回 error／code 修通 third-review 或 OCR 后重跑；不要把状态改成通过",
  };

  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    // Keep the heterologous result as a standalone original so the closing
    // call can pass it back as hetero.recorded_ref instead of paying for a
    // second provider run.
    // A failed recorded_ref retry must not overwrite a still-usable
    // hetero-result.json; only a fresh run or a successful recorded close may
    // replace that original.
    const preserveRecordedFailure = recordedRef && result.hetero.ok !== true;
    if (!preserveRecordedFailure) {
      const requestBinding = recorded?.request_binding
        ?? enrichBinding(preRunBinding, hetero, { taskDir, request, worktreeRoot: taskWorktree, exclude: excludeReviewArtifacts });
      if (materialManifest && requestBinding) {
        requestBinding.material_id = materialManifest.material_id;
        requestBinding.material_manifest = materialManifest;
      }
      writeFileSync(join(outDir, "hetero-result.json"), `${JSON.stringify({
        status: result.hetero.status,
        result_ref: result.hetero.result_ref ?? null,
        providers: result.hetero.providers,
        originals: result.hetero.originals,
        provider_source: result.hetero.provider_source ?? null,
        provider_selection: result.hetero.provider_selection ?? null,
        error: result.hetero.error ?? null,
        request_binding: requestBinding,
      }, null, 2)}\n`, { flag: "w" });
    }
    writeFileSync(join(outDir, "dispatch-result.json"), `${JSON.stringify({ ...result, brief_template: undefined }, null, 2)}\n`, { flag: "w" });
  }
  return result;
}

function parseCli(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) throw new TypeError(`unsupported argument: ${item}`);
    const [key, inline] = item.slice(2).split("=", 2);
    if (!key) throw new TypeError(`unsupported argument: ${item}`);
    if (inline !== undefined) values[key] = inline;
    else if (index + 1 < argv.length && !argv[index + 1].startsWith("--")) values[key] = argv[(index += 1)];
    else values[key] = true;
  }
  return values;
}

function main() {
  const values = parseCli(process.argv.slice(2));
  if (!values.request || values.request === true) {
    process.stderr.write(JSON.stringify({ code: "DISPATCH_INPUT_INVALID", message: "usage: dispatch-review.mjs --request <request.json> [--task-dir <dir>] [--out-dir <dir>]" }) + "\n");
    process.exitCode = 2;
    return;
  }
  const requestPath = resolve(values.request);
  let request;
  try {
    request = readJsonFile(requestPath, "dispatch request");
  } catch (error) {
    process.stderr.write(JSON.stringify({ code: error.code ?? "DISPATCH_INPUT_INVALID", message: error.message }) + "\n");
    process.exitCode = 2;
    return;
  }
  const taskDir = resolve(values["task-dir"] ?? process.cwd());
  const outDir = values["out-dir"] ? resolve(values["out-dir"]) : null;
  dispatchReview(request, { taskDir, cwd: process.cwd(), outDir })
    .then((result) => {
      process.stdout.write(JSON.stringify(result, null, 2) + "\n");
      process.exitCode = result.status === "complete" ? 0 : 1;
    })
    .catch((error) => {
      process.stderr.write(JSON.stringify({ code: error?.code ?? "DISPATCH_FAILED", message: error?.message ?? String(error) }) + "\n");
      process.exitCode = 2;
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
