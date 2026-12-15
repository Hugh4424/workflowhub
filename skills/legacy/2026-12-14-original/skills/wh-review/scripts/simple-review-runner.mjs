import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { BROKER_HOST_PROVIDER, registerReviewSupplement, ReviewProviderClient, validateDirectionFlow } from "./review-provider-client.mjs";
import { parseReviewerOutput, reviewLensRequirement } from "../../../runtime/review/review-output.mjs";
import {
  loadTrustedThirdReviewConfig,
  resolveTrustedReviewRoute,
  selectTrustedReviewProviderSelection,
} from "./third-review-host-config.mjs";
import { buildReviewMaterials, directionRevealMaterialMessage, materialAllowlistForRule, materialForbiddenMessage, missingDirectionRevealMaterials, reviewInstructionsFor as canonicalReviewInstructionsFor,
  validateMaterialAllowlist, validateBuildPlanRequest } from "./review-materials.mjs";
import { providerAdapter } from "../../../runtime/review/canonical-review-result.mjs";
import { reviewIdentityFromInput, reviewRuleFor, reviewUnitFromMaterials, reviewUnitFromInput, TERMINAL_REVIEW_SCOPE } from "../../../runtime/review/review-policy.mjs";
import { AUTHENTICATED_EVIDENCE_PATH, providerMaterialEntries, providerMaterialPath, redactProviderHostPaths, reviewActivationCohort } from "../../../runtime/review/provider-material-projection.mjs";
import { reviewPacketMaterialId, deliveredMaterialId, authenticatedEvidenceBytes as canonicalAuthenticatedEvidenceBytes } from "../../../runtime/review/review-packet-identity.mjs";
import { resolveReviewRouteIdentity } from "../../../runtime/review/review-route-identity.mjs";
import { compactVerifyCodeMaterials } from "../../../runtime/review/review-input-bounds.mjs";
const SHA256_HEX = /^[a-f0-9]{64}$/;
import stageMaterials from "../../../runtime/review/stage-materials.json" with { type: "json" };

// Managed review ownership lives in 3rd-review. Keep polling the same managed
// request until the broker reports a real terminal state. An explicit
// AbortSignal requests broker cancellation; it does not stop terminal polling.
// Each managed status poll spawns a fresh 3rd-review CLI process, so the poll
// interval is a direct CPU/process-churn knob: at 1s two paired roles spawn
// ~2 processes per second for the whole terminal wait. 5s keeps terminal
// detection within seconds of the provider's real finish while cutting process
// churn ~5x. Callers can still override it per call via
// `dependencies.managedStatusPollMs`.
const DEFAULT_MANAGED_STATUS_POLL_MS = 5000;

// A managed review's providers are owned by 3rd-review, but the local host
// still has to end its own wait in bounded time. Each selected provider gets an
// independent review window and the whole dispatch gets a total budget.
// Reaching either bound stops local polling, asks the broker to cancel the
// group, and records every unfinished provider as `cancelled` with its last
// observed member facts (identity, health, progress) preserved. A provider that
// actually completed keeps its original output/ref; nothing is rewritten to
// `completed` and no result is fabricated. The values are host-side safety
// bounds, not provider quality judgments.
const DEFAULT_MANAGED_PROVIDER_TIMEOUT_MS = 10 * 60_000;
const DEFAULT_MANAGED_TOTAL_BUDGET_MS = 15 * 60_000;

function assertReviewAbortSignal(signal) {
  if (signal === null || signal === undefined) return null;
  if (typeof signal !== "object" || typeof signal.aborted !== "boolean"
      || typeof signal.addEventListener !== "function" || typeof signal.removeEventListener !== "function") {
    throw new TypeError("review signal must be an AbortSignal");
  }
  return signal;
}

function reviewCancelledError(signal) {
  const reason = signal?.reason;
  const message = typeof reason?.message === "string" && reason.message.trim() !== ""
    ? reason.message
    : "review wait was interrupted";
  const error = new Error(message);
  error.code = "REVIEW_CANCELLED";
  return error;
}

function throwIfReviewAborted(signal) {
  if (signal?.aborted) throw reviewCancelledError(signal);
}

function isReviewAbortError(error) {
  return error?.name === "AbortError"
    || ["ABORT_ERR", "CANCELLED", "PROCESS_CANCELLED", "REVIEW_CANCELLED"].includes(error?.code);
}

function brokerFailureDispatchState(error) {
  if(error?.diagnostic?.started===false || error?.code==="BROKER_SPAWN_FAILED") return "blocked_before_dispatch";
  if(error?.diagnostic?.started===true) return "dispatched";
  return error?.managed_observation?.dispatch_state ?? "unknown";
}

async function captureBrokerFailure(error,dependencies,pair=null) {
  const diagnostic=error?.diagnostic;
  if(!diagnostic || typeof dependencies.onProviderOutput!=="function") return {};
  const refs={};
  for(const [channel,key] of [["stdout","raw_stdout"],["stderr","raw_stderr"]]) {
    if(typeof diagnostic[key]==="string" && diagnostic[key].length>0) refs[channel]=await dependencies.onProviderOutput({provider:"broker",role:pair?.role ?? null,channel,output:diagnostic[key]});
  }
  return {broker_raw_refs:refs,broker_process:{started:typeof diagnostic.started==="boolean" ? diagnostic.started : null,cancelled:diagnostic.cancelled===true,timed_out:diagnostic.timed_out===true,exit_code:diagnostic.exit_code ?? null,signal:diagnostic.signal ?? null}};
}

function waitForManagedPoll(delayMs, signal) {
  if (delayMs <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);
    const onAbort = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(reviewCancelledError(signal));
    };
    if (signal?.aborted) return onAbort();
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function redactHostPaths(value) { return redactProviderHostPaths(value); }

const RESULT_PROMPT_INTRO = "Locate review-instructions.md and manifest.json in the delivered packet: a broker may use a bundle/ delivery prefix, while native transport presents them directly at the packet root. Read those files first. Do not run shell commands, list directories, or read any other path. Codex only when the host transport has demonstrated native hard packet filesystem, tool and environment boundaries: read-only file-view commands such as cat, sed or rg may read manifest-listed paths in this packet. This is not general shell permission. Writes, Git, network, parent/host materials, Agent/subagent and wait/poll remain prohibited. Minimal runtime read exceptions exist only to run the tools, never as review materials. Read those files, then every submitted material listed in the manifest. Review only those bytes. Return exactly one JSON object shaped as shown in the sample below.";

function resultPrompt({ lenses = null, requiresPrincipleAnchor = false } = {}) {
  const finding = {
    severity: "major",
    ...(lenses ? { lens: lenses[0] } : {}),
    path: "REPLACE_WITH_MANIFEST_PATH",
    line: 42,
    issue: "FR-REV-002 requires a constitution clause citation, but the evidence field only contains the decision id; acceptance cannot verify clause-level traceability.",
    recommendation: "Add the constitution clause (e.g., F9, F4) to the 'evidence' field of FR-REV-002.",
    root_cause: "New FR was copied without the existing template's evidence field.",
    evidence_kind: "direct",
    evidence: "FR-REV-002 evidence field reads 'D-007' but lacks any '宪法' clause reference, unlike other FRs which cite specific clauses."
      + (requiresPrincipleAnchor ? " Principle unavailable: the supplied principle excerpt does not cover clause-level traceability." : ""),
  };
  return `${RESULT_PROMPT_INTRO}

Example of a complete finding:
${JSON.stringify({ findings: [finding] }, null, 2)}
Example of an empty result (no findings):
{
  "findings": []
}
Output rules:
- Emit exactly one JSON object shaped like the example above.
- severity must be one of: blocking, major, minor.
- evidence_kind must be one of: direct, machine, inferred.
- Replace the example path and line with a real manifest-relative file and a line in that file. Never emit the example placeholder.
- Never prefix path with bundle/; never use an absolute path or a private/source path.
- line must be an integer line number in that file, or omitted.
- Do not output a verdict, summary, pass/fail, checklist, or a second JSON object.
- Do not wrap the JSON in markdown code fences.
${lenses ? `- Every finding must include a lens from this track: ${lenses.join(", ")}. Choose the lens that fits the finding itself.\n` : ""}${requiresPrincipleAnchor ? "- A principle citation is mandatory for every finding. In each finding's evidence, cite the applicable P-0xx number and quote the relevant text from the delivered principle_text material. If no relevant principle text was supplied for that finding, put 'Principle unavailable:' and name the specific missing basis in that same evidence. Keep the concrete card evidence as well. Do not invent a citation or leave the reason in a separate summary.\n" : ""}`;
}

const RESULT_PROMPT = resultPrompt();

function promptForReview(input) {
  const requiredLenses = reviewUnitFromInput(input) ? null : reviewLensRequirement(input.stage, input.review_track);
  const requiresPrincipleAnchor = Object.hasOwn(input.materials ?? {}, "principle_source");
  return requiredLenses || requiresPrincipleAnchor
    ? resultPrompt({ lenses: requiredLenses, requiresPrincipleAnchor })
    : RESULT_PROMPT;
}

function promptForPair(pair, input) {
  const prompt = promptForReview(input);
  if (!pair) return prompt;
  // Two independent packets answer the same questions; the transport keeps its
  // pair identity, but the reviewer is not told which attention lane it owns.
  return `${prompt}\nThis is one of two independent reviews of the same face. Keep this request independent and preserve pair_id=${pair.pair_id}; do not infer or merge the other review's advice.`;
}

const FOCUS = Object.freeze({
  "make-decision/direction": "Challenge whether the proposed direction solves the stated problem with the smallest useful scope. Check assumptions, constraints, failure consequences, and rejected alternatives.",
  "make-decision/detail": "Check scope, complete user flow, pages, data states, success and failure boundaries, acceptance, non-goals, deferred work, risks, and unnecessary complexity.",
  "build-spec": "Check requirement coverage, user journey, states, failure recovery, testable acceptance, and scope.",
  "build-plan": "Check dependencies, implementation order, real consumers, verification, recovery, and unnecessary work.",
  "build-code/phase": "Check the submitted implementation material for correctness, real consumers, failure paths, tests, and unnecessary code.",
  "build-code/integration": "Focus on the final current worktree implementation, the complete user flow, cross-Phase seams, real interfaces, state transitions, failure recovery, necessity, and actionable major or blocking risks. The host validates AC bindings separately; do not report missing or unknown task rows, receipts, snapshots, lineage, or evidence metadata unless it directly causes or conceals a user-visible behavior failure. Do not replay Phase history, cumulative diffs, or require a provider pass.",
  "build-code": "Check the submitted implementation material for correctness, real consumers, failure paths, tests, and unnecessary code.",
  build_prd: "Review only the complete PRD materials (decision log, PRD, task map, design facts, quality facts, and declared supporting facts) for coverage, task ownership, handoff, acceptance, and necessity. This is report-only advice for the non-formal build-prd surface; do not treat it as a formal stage, verdict, completion, or release authorization.",
});

// The simple runner is the public review execution seam used by stage-runtime
// for non-integration requests.  Keep the make-decision contract as a real
// input to the generated provider instructions instead of relying on a
// duplicated focus sentence that can drift from the governed contract.
const MAKE_DECISION_CONTRACT = readFileSync(new URL("../contracts/make-decision.md", import.meta.url), "utf8");

function hash(bytes) { return createHash("sha256").update(bytes).digest("hex"); }

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableValue(value[key])]));
  return value;
}

// Local request-identity input version.  This changes only the managed request
// id's stable input so a protocol revision can be retried within the broker's
// TTL; the managed public envelope and its exact key set remain unchanged.
const MANAGED_REQUEST_ID_PROTOCOL_VERSION = "managed-request-id.v1";

function managedRequestId() {
  // Each invocation is a new review fact. Broker identifiers do not select or
  // reuse a WorkflowHub result by source/material hash.
  return `wh-review-${randomUUID()}`;
}

function providerSelectionShape(selection) {
  const providers = Array.isArray(selection) ? [...selection] : selection?.providers;
  if (!Array.isArray(providers)) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: trusted provider selection is empty");
  }
  if (providers.some((provider) => typeof provider !== "string" || provider.trim() === "")) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: provider names are invalid");
  }
  if (new Set(providers).size !== providers.length) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: provider selection repeats a provider");
  }
  const identities = Array.isArray(selection) ? undefined : (selection?.provider_identities ?? selection?.providerIdentities);
  const models = Array.isArray(selection) ? undefined : (selection?.provider_models ?? selection?.providerModels);
  const rawEligible = Array.isArray(selection) ? undefined : (selection?.eligible_profiles ?? selection?.eligibleProfiles);
  const eligible = rawEligible === undefined || rawEligible === null ? [...providers] : [...rawEligible];
  if (!Array.isArray(eligible) || (providers.length > 0 && eligible.length === 0)
      || eligible.some((provider) => typeof provider !== "string" || !providers.includes(provider))
      || new Set(eligible).size !== eligible.length) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: eligible provider profiles are invalid");
  }
  const shaped = { providers, eligible_profiles: eligible };
  const skipped = Array.isArray(selection) ? undefined : (selection?.skipped_providers ?? selection?.skippedProviders);
  if (skipped !== undefined) {
    if (!Array.isArray(skipped) || skipped.some(item => !plainRecord(item)
        || typeof item.provider !== "string" || item.provider.trim() === "" || item.status !== "failed"
        || !plainRecord(item.error) || typeof item.error.code !== "string" || item.error.code.trim() === ""
        || typeof item.error.message !== "string" || item.error.message.trim() === "")) {
      throw new TypeError("PROVIDER_SELECTION_INVALID: skipped provider facts are invalid");
    }
    if (skipped.length) shaped.skipped_providers = skipped.map(item => ({
      provider: item.provider, status: "failed", error: { code: item.error.code, message: item.error.message },
    }));
  }
  if (providers.length === 0 && (!plainRecord(selection) || !shaped.skipped_providers?.length)) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: trusted provider selection is empty");
  }
  if (models !== undefined && models !== null) {
    if (!plainRecord(models)) throw new TypeError("PROVIDER_SELECTION_INVALID: provider models are invalid");
    const modelKeys = Object.keys(models).sort();
    if (modelKeys.join("\u0000") !== [...providers].sort().join("\u0000")) {
      throw new TypeError("PROVIDER_SELECTION_INVALID: provider models do not match providers");
    }
    shaped.provider_models = Object.fromEntries(providers.map((provider) => {
      const model = models[provider];
      if (model !== null && (typeof model !== "string" || model.trim() === "")) {
        throw new TypeError(`PROVIDER_SELECTION_INVALID: provider model ${provider} is invalid`);
      }
      return [provider, model];
    }));
  }
  if (identities === undefined || identities === null) return shaped;
  if (!plainRecord(identities)) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: provider identities are invalid");
  }
  const identityKeys = Object.keys(identities).sort();
  if (identityKeys.join("\\u0000") !== [...providers].sort().join("\\u0000")) {
    throw new TypeError("PROVIDER_SELECTION_INVALID: provider identities do not match providers");
  }
  return {
    ...shaped,
    provider_identities: Object.fromEntries(providers.map((provider) => {
      const identity = identities[provider];
      exactKeys(identity, ["source_id", "config_id"], `provider identity ${provider}`);
      if (typeof identity.source_id !== "string" || identity.source_id.trim() === ""
          || typeof identity.config_id !== "string" || identity.config_id.trim() === "") {
        throw new TypeError(`PROVIDER_SELECTION_INVALID: provider identity ${provider} is invalid`);
      }
      return [provider, { source_id: identity.source_id, config_id: identity.config_id }];
    })),
  };
}

// Simple review has no minimum heterologous headcount gate (card-03): one
// successful configured provider is enough, as on the OCR path. The value is
// still emitted as minimum_heterologous provenance for downstream records.
const SIMPLE_REVIEW_QUORUM = 1;

function providerSelectionOutput(selection) {
  return {
    providers: [...selection.providers],
    provider_identities: selection.provider_identities ?? null,
    ...(selection.eligible_profiles ? { eligible_profiles: [...selection.eligible_profiles] } : {}),
    ...(selection.provider_models ? { provider_models: { ...selection.provider_models } } : {}),
    ...(selection.skipped_providers ? { skipped_providers: selection.skipped_providers } : {}),
  };
}

/**
 * Validate the broker's provider facts against the trusted dispatch group.
 * The runner keeps partial groups observable, while this strict helper is
 * available to callers that require a complete provider set.
 */
export function validateProviderResultsAgainstSelection(providerResults, selection) {
  const selected = providerSelectionShape(selection);
  if (!Array.isArray(providerResults)) throw new TypeError("PROVIDER_RESULT_INVALID: provider_results must be an array");
  const expected = new Set(selected.providers);
  const seen = new Set();
  for (const item of providerResults) {
    const provider = item?.provider ?? item?.identity?.provider;
    if (!item || typeof item !== "object" || typeof provider !== "string" || provider.trim() === ""
        || !expected.has(provider) || seen.has(provider)) {
      throw new TypeError("PROVIDER_RESULT_INVALID: provider result is not uniquely bound to the selected providers");
    }
    const identity = item.identity;
    if (!identity || typeof identity !== "object" || Array.isArray(identity)
        || identity.provider !== provider || identity.adapter !== providerAdapter(provider)) {
      throw new TypeError(`PROVIDER_RESULT_INVALID: provider identity is missing or does not match ${provider}`);
    }
    const expectedIdentity = selected.provider_identities?.[provider];
    if (selected.provider_identities !== undefined) {
      if (!expectedIdentity || typeof expectedIdentity !== "object" || Array.isArray(expectedIdentity)
          || typeof expectedIdentity.source_id !== "string" || expectedIdentity.source_id.trim() === ""
          || typeof expectedIdentity.config_id !== "string" || expectedIdentity.config_id.trim() === "") {
        throw new TypeError(`PROVIDER_RESULT_INVALID: trusted identity is missing for ${provider}`);
      }
      if (identity.source_id !== expectedIdentity.source_id || identity.config_id !== expectedIdentity.config_id) {
        throw new TypeError(`PROVIDER_RESULT_INVALID: provider identity does not match trusted selection for ${provider}`);
      }
    }
    seen.add(provider);
  }
  if (seen.size !== expected.size) {
    const missing = selected.providers.filter((provider) => !seen.has(provider));
    throw new TypeError(`PROVIDER_RESULT_INVALID: missing provider result ${missing.join(", ")}`);
  }
  return selected;
}

// Caller fields never attest provider routing; this narrow read-only helper is
// shared by the task record route and the bare CLI.
export function resolveSimpleReviewRouteIdentity(input, dependencies = {}) {
  return resolveReviewRouteIdentity(input, {
    loadConfig: dependencies.loadConfig ?? loadTrustedThirdReviewConfig,
    resolveRoute: dependencies.resolveRoute ?? resolveTrustedReviewRoute,
    selectProviders: dependencies.selectProviders ?? selectTrustedReviewProviderSelection,
  });
}

export function reviewSubjectFields(input) {
  return Object.fromEntries([
    ["subject_kind", input.subject_kind], ["phase_id", input.phase_id], ["surface", input.surface],
    ["review_scope", input.review_scope ?? input.reviewScope],
  ].filter(([, value]) => value !== undefined));
}

function surface(input) {
  const kind = input.review_kind ?? input.reviewKind ?? null;
  if (kind) return kind;
  const stage = input.stage;
  const track = input.review_track ?? input.reviewTrack ?? null;
  const scope = input.review_scope ?? input.reviewScope ?? null;
  if (stage === "make-decision") return `${stage}/${track ?? "detail"}`;
  if (stage === "build-code") return `${stage}/${scope ?? "phase"}`;
  return stage;
}

function instructions(input) {
  let identity = null;
  try { identity = reviewIdentityFromInput(input); } catch { /* preserve a diagnostic identity for blocked requests */ }
  if (identity?.reviewKind === "build_prd") {
    return canonicalReviewInstructionsFor("build-prd", null, false, null, "build_prd");
  }
  // Never render a caller-authored instruction source. When the runner owns the
  // bundle this is enforced as a preflight rejection; when the host supplies an
  // already-built bundle the host's fixed template governs, so this helper only
  // needs to stay deterministic.
  const name = surface(input);
  const focus = identity?.stage === "make-decision"
    ? FOCUS[name]
    : identity?.stage === "build-code"
      ? FOCUS[`build-code/${identity.reviewScope ?? "phase"}`] ?? FOCUS["build-code"]
      : FOCUS[name] ?? FOCUS[identity?.stage];
  if (!focus) throw new TypeError(`MATERIAL_INCOMPLETE: review instructions are unavailable for ${name}`);
  return [
    `Review surface: ${name}.`,
    focus,
    ...(identity?.stage === "make-decision" ? [
      "Read and apply the governed make-decision review contract below; it is part of this review's instruction source.",
      "The provider protocol is findings-only: findings:[] is not checked_no_gap, completion, approval, or proof that every OI was covered. Do not invent checked_no_gap or a verdict.",
      "For make-decision, keep findings-only advice separate from stage completion: direction must preserve one reconstruct -> reveal -> challenge flow with current selection hidden until reveal; detail must not substitute for direction or invent OI answers.",
    ] : []),
    "This is heterologous advice only. Review only the submitted material; do not access Workspace, TaskHandle, Git, repository files, shell, network, or host paths.",
    "Report only concrete findings that could change delivery. Merge duplicate root causes. Findings may be empty, but empty findings do not mean completion or approval.",
  ].join("\n");
}

function materialBytes(value) {
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return Buffer.from(value);
  if (typeof value === "string") return Buffer.from(value, "utf8");
  return Buffer.from(`${JSON.stringify(value)}\n`, "utf8");
}

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

const PROVIDER_INPUT_TOP_LEVEL_KEYS = Object.freeze([
  "schema_version", "packet", "host_provider", "providers", "provider_identities",
  "review_mode", "prompt", "subject_binding", "review_policy",
]);
const SIMPLE_PACKET_KEYS = new Set([
  "schema_version", "stage", "review_track", "review_scope", "review_kind",
  "subject_kind", "phase_id", "surface", "materials", "activation_cohort", "authenticated_evidence",
]);
const SERIALIZED_MATERIAL_KEYS = new Set(["key", "value_kind", "content_base64"]);
const REVIEW_MODES = new Set(["single_round", "adaptive", "full_only", "full_on_structural_rework", "legacy"]);

function plainRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    && Object.getPrototypeOf(value) === Object.prototype;
}

function exactKeys(value, expected, label) {
  if (!plainRecord(value) || Object.keys(value).sort().join("\\u0000") !== [...expected].sort().join("\\u0000")) {
    throw new TypeError(`${label} is invalid: unsupported fields`);
  }
}

function jsonClone(value, label) {
  if (value === null) return null;
  if (!plainRecord(value) && !Array.isArray(value)) throw new TypeError(`${label} is invalid`);
  try {
    const encoded = JSON.stringify(value);
    if (encoded === undefined) throw new TypeError();
    return JSON.parse(encoded);
  } catch {
    throw new TypeError(`${label} is invalid`);
  }
}

function canonicalProviderIdentities(providers, identities) {
  if (identities === null || identities === undefined) return null;
  if (!plainRecord(identities)) throw new TypeError("provider identities are invalid");
  const keys = Object.keys(identities).sort();
  if (keys.join("\\u0000") !== [...providers].sort().join("\\u0000")) {
    throw new TypeError("provider identities do not match providers");
  }
  return Object.fromEntries(providers.map((provider) => {
    const identity = identities[provider];
    exactKeys(identity, ["source_id", "config_id"], `provider identity ${provider}`);
    if (typeof identity.source_id !== "string" || identity.source_id.trim() === ""
        || typeof identity.config_id !== "string" || identity.config_id.trim() === "") {
      throw new TypeError(`provider identity ${provider} is invalid`);
    }
    return [provider, { source_id: identity.source_id, config_id: identity.config_id }];
  }));
}

function canonicalProviderEnvelopeFields(value) {
  if (!Array.isArray(value.providers) || value.providers.length === 0
      || value.providers.some((provider) => typeof provider !== "string" || provider.trim() === "")
      || new Set(value.providers).size !== value.providers.length) {
    throw new TypeError("provider input providers are invalid");
  }
  if (typeof value.review_mode !== "string" || !REVIEW_MODES.has(value.review_mode)) throw new TypeError("provider input review_mode is invalid");
  if (typeof value.prompt !== "string" || value.prompt.length === 0) throw new TypeError("provider input prompt is invalid");
  return {
    // Historical provenance only: never read for dispatch or selection. An
    // already frozen envelope keeps its recorded value so its digest holds.
    host_provider: typeof value.host_provider === "string" && value.host_provider.trim() !== ""
      ? value.host_provider : BROKER_HOST_PROVIDER,
    providers: [...value.providers],
    provider_identities: canonicalProviderIdentities(value.providers, value.provider_identities),
    review_mode: value.review_mode,
    prompt: value.prompt,
    subject_binding: jsonClone(value.subject_binding, "provider input subject_binding"),
    review_policy: jsonClone(value.review_policy, "provider input review_policy"),
  };
}

function providerEnvelopeDigest(value) {
  const unsigned = Object.fromEntries(Object.entries(value).filter(([key]) => key !== "envelope_sha256"));
  return hash(Buffer.from(`${canonicalJson(unsigned)}\\n`, "utf8"));
}

function decodeSerializedMaterials(packet) {
  const materials = {};
  for (const entry of packet.materials) {
    exactKeys(entry, SERIALIZED_MATERIAL_KEYS, "provider input material");
    if (typeof entry.key !== "string" || !new Set(["bytes", "text", "json"]).has(entry.value_kind)
        || typeof entry.content_base64 !== "string"
        || Object.hasOwn(materials, entry.key)) throw new TypeError("provider input material is invalid");
    let content;
    try {
      content = Buffer.from(entry.content_base64, "base64");
      if (content.toString("base64") !== entry.content_base64) throw new TypeError();
    } catch { throw new TypeError("provider input material encoding is invalid"); }
    if (entry.value_kind === "json") {
      try { materials[entry.key] = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(content)); }
      catch { throw new TypeError("provider input JSON material is invalid"); }
    } else materials[entry.key] = entry.value_kind === "text" ? new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(content) : redactProviderHostPaths(content);
  }
  return materials;
}

function rebuildSerializedPacket(packet) {
  if (!plainRecord(packet) || packet.schema_version !== "wh-review-simple-packet.v1" || !Array.isArray(packet.materials)) throw new TypeError("provider packet is invalid");
  if (Object.keys(packet).some(key => !SIMPLE_PACKET_KEYS.has(key))) throw new TypeError("provider packet has unsupported fields");
  const identity = reviewIdentityFromInput(packet);
  return createSimpleReviewPacket({ ...packet, stage: identity.stage, review_track: identity.reviewTrack,
    review_scope: identity.reviewScope, review_kind: identity.reviewKind, materials: decodeSerializedMaterials(packet) });
}

// Authenticated evidence has exactly one canonical byte form for the whole
// review path (runtime packet identity, this runner, and the record route).
// Deriving it locally with a second redactor made a path-bearing evidence value
// hash differently from the value the recorder authenticated.
function authenticatedEvidenceFields(input) {
  if (input?.authenticated_evidence === undefined) return {};
  const bytes = canonicalAuthenticatedEvidenceBytes(input.authenticated_evidence);
  return {
    authenticated_evidence: JSON.parse(bytes.toString("utf8")),
  };
}

function authenticatedEvidenceBytes(value) {
  return canonicalAuthenticatedEvidenceBytes(value);
}

function buildBundle(attachmentRoot,input) {
  // AC-REVIEW-003 / P3 face rule: a request that names declared stage material
  // refuses an undeclared key by name. The material-only surface (no declared
  // stage material in the request at all) keeps its visible drop fact instead,
  // and `projectRunnerMaterials` still reports that fact.
  let undeclaredMaterial = "refuse";
  try { if (!shouldRunMaterialPreflight(input, staticReviewRule(input))) undeclaredMaterial = "drop"; }
  catch { undeclaredMaterial = "refuse"; }
  return buildReviewMaterials({attachmentRoot,stage:input.stage,undeclaredMaterial,reviewTrack:input.review_track ?? input.reviewTrack ?? null,
    reviewScope:input.review_scope ?? input.reviewScope ?? null,reviewKind:input.review_kind ?? input.reviewKind ?? null,
    role:input.role ?? null,uiScope:input.ui_scope===true,activationCohort:reviewActivationCohort(input),materials:input.materials,surface:input.surface ?? null,phaseId:input.phase_id ?? null,
    legacy:input.legacy===true,...(Object.hasOwn(input,"request_version") ? {request_version:input.request_version} : {}),
    ...(input.authenticated_evidence===undefined ? {} : {authenticated_evidence:input.authenticated_evidence})});
}

async function waitForManagedTerminal({ lifecycle, client, requestId, providers, materials }, dependencies) {
  const signal = assertReviewAbortSignal(dependencies.signal ?? null);
  const pollMs = dependencies.managedStatusPollMs ?? DEFAULT_MANAGED_STATUS_POLL_MS;
  if (!Number.isSafeInteger(pollMs) || pollMs < 0) throw new TypeError("managedStatusPollMs must be a non-negative safe integer");
  const stallPolls = dependencies.stallPolls ?? 12, maxPollMs = dependencies.maxPollMs ?? 60000;
  if (!Number.isSafeInteger(stallPolls) || stallPolls < 1 || !Number.isSafeInteger(maxPollMs) || maxPollMs < pollMs) throw new TypeError("managed stall polling limits are invalid");
  if (dependencies.onManagedStall !== undefined && typeof dependencies.onManagedStall !== "function") throw new TypeError("onManagedStall must be a function");
  const providerTimeoutMs = dependencies.managedProviderTimeoutMs ?? DEFAULT_MANAGED_PROVIDER_TIMEOUT_MS;
  const totalBudgetMs = dependencies.managedTotalBudgetMs ?? DEFAULT_MANAGED_TOTAL_BUDGET_MS;
  if (!Number.isSafeInteger(providerTimeoutMs) || providerTimeoutMs < 1) throw new TypeError("managedProviderTimeoutMs must be a positive safe integer");
  if (!Number.isSafeInteger(totalBudgetMs) || totalBudgetMs < 1) throw new TypeError("managedTotalBudgetMs must be a positive safe integer");
  const progressSignature = value => {
    const source = value?.providers ?? value?.group?.providers ?? {};
    const members = Array.isArray(source) ? source.map(item => [item?.provider ?? item?.identity?.provider, item]) : Object.entries(source);
    return JSON.stringify(members.map(([provider, item]) => [provider, item?.status ?? null, item?.last_progress_at_ms ?? null]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
  };
  let signature = null, unchangedPolls = 0, unchangedSince = Date.now(), delayMs = pollMs, notified = false;

  let current = lifecycle;
  let lastObservation = lifecycle;
  const context = { requestId, providers, materials, runtimeId: lifecycle.runtime_id };
  let cancellation = null;
  let cancellationRequested = false;
  const cancelManagedReview = async (cause = reviewCancelledError(signal)) => {
    cancellationRequested = true;
    const error = cause;
    try {
      if (typeof client.cancelManaged !== "function") {
        throw Object.assign(new Error("managed review client does not support broker cancellation"), {
          code: "MANAGED_CANCEL_UNAVAILABLE",
        });
      }
      const observation = await client.cancelManaged(context);
      if (observation?.request_id === (lifecycle.request_id ?? requestId)
          && observation?.runtime_id === lifecycle.runtime_id
          && observation?.material_id === materials.materialId) lastObservation = observation;
      else throw Object.assign(new Error("managed cancellation response identity is missing or mismatched"), { code: "PROTOCOL_INCOMPATIBLE" });
    } catch (cancelError) {
      const normalized = normalizeProviderError(cancelError);
      error.message = `${error.message}; broker cancellation failed: ${normalized.code} (${normalized.message})`;
      if (normalized.code) error.cause_code = normalized.code;
    }
    cancellation = normalizeProviderError(error);
  };
  const terminalResult = (value) => cancellation === null
    ? value
    : { ...value, review_cancellation: cancellation };
  const membersOf = (value) => {
    const source = value?.group?.providers ?? value?.providers ?? [];
    return Array.isArray(source)
      ? source.map(item => [item?.provider ?? item?.identity?.provider, item])
      : Object.entries(source);
  };
  const terminalMemberStatuses = new Set(["completed", "failed", "cancelled"]);
  // Host-side clocks start at dispatch. They only bound this host's wait; the
  // broker keeps ownership of provider lifecycle and receives an explicit
  // cancellation when a bound expires.
  const dispatchStartedAt = Date.now();
  const expired = new Map();
  let lastMembers = new Map();
  let budgetStopCause = null;
  const noteObservation = (value) => {
    const members = new Map();
    for (const [provider, item] of membersOf(value)) {
      if (typeof provider === "string" && providers.includes(provider) && !members.has(provider)) members.set(provider, item);
    }
    lastMembers = members;
  };
  noteObservation(lifecycle);
  const budgetCause = () => ({ code: "REVIEW_TOTAL_BUDGET_EXCEEDED",
    message: `review dispatch exceeded its ${totalBudgetMs} ms total budget` });
  const expireRemainingForBudget = () => {
    budgetStopCause ??= budgetCause();
    for (const provider of providers) {
      if (expired.has(provider) || terminalMemberStatuses.has(lastMembers.get(provider)?.status)) continue;
      expired.set(provider, budgetStopCause);
    }
  };
  const observeExpiries = (observation) => {
    noteObservation(observation);
    const now = Date.now();
    const overTotal = now - dispatchStartedAt >= totalBudgetMs;
    for (const provider of providers) {
      if (expired.has(provider) || terminalMemberStatuses.has(lastMembers.get(provider)?.status)) continue;
      if (overTotal) {
        budgetStopCause ??= budgetCause();
        expired.set(provider, budgetStopCause);
      } else if (now - dispatchStartedAt >= providerTimeoutMs) {
        expired.set(provider, { code: "REVIEW_PROVIDER_TIMEOUT",
          message: `provider ${provider} exceeded its ${providerTimeoutMs} ms review window` });
      }
    }
    if (expired.size === 0) return false;
    return providers.every((provider) => expired.has(provider)
      || terminalMemberStatuses.has(lastMembers.get(provider)?.status));
  };
  const stopLocally = async (observation) => {
    noteObservation(observation);
    // Preserve every observed member field verbatim (identity, health,
    // last_progress_at_ms, timing, completed output/ref). Only an unfinished
    // member's status and error are set to the real local stop reason.
    const members = providers.map((provider) => {
      const item = lastMembers.get(provider);
      const base = item && typeof item === "object" ? { ...item, provider } : { provider, status: "running" };
      const expiry = expired.get(provider);
      if (expiry) return { ...base, status: "cancelled", error: expiry };
      if (terminalMemberStatuses.has(base.status)) return base;
      return { ...base, status: "cancelled", error: budgetStopCause ?? {
        code: "REVIEW_PROVIDER_TIMEOUT", message: `provider ${provider} produced no terminal result`,
      } };
    });
    const anyExpired = expired.size > 0;
    if (anyExpired) {
      await cancelManagedReview(budgetStopCause ?? {
        code: "REVIEW_PROVIDER_TIMEOUT",
        message: "one or more providers exceeded their review window; unfinished providers were cancelled",
      });
    } else {
      // Every member is already settled; only the broker's group event is
      // missing. Reap the group without manufacturing a cancellation fact.
      try { await client.cancelManaged?.(context); } catch { /* member facts stay authoritative */ }
    }
    const outcome = members.every((member) => member.status === "completed") ? "completed"
      : members.some((member) => member.status === "completed") ? "partial" : "unavailable";
    return terminalResult({ ...(observation && typeof observation === "object" ? observation : {}), state: "terminal",
      group: { ...(observation?.group ?? lastObservation?.group ?? {}), runtime_id: lifecycle.runtime_id,
        outcome, providers: members } });
  };
  const stopForBudget = async () => {
    expireRemainingForBudget();
    return stopLocally(lastObservation);
  };
  const budgetController = new AbortController();
  let budgetExpired = false;
  let resolveBudget;
  const budgetSignal = new Promise((resolve) => { resolveBudget = resolve; });
  const budgetTimer = setTimeout(() => {
    budgetExpired = true;
    resolveBudget();
    if (!budgetController.signal.aborted) budgetController.abort();
  }, totalBudgetMs);
  budgetTimer.unref?.();
  // The caller's signal keeps its identity for the broker transport. When no
  // caller signal exists, the budget controller is the only transport signal.
  // In both cases the poll/status race below still wakes at the total budget;
  // the broker is then asked to cancel the group.
  const transportSignal = signal ?? budgetController.signal;
  try {
    while (current.state !== "terminal") {
      if (!cancellationRequested && signal?.aborted) {
        await cancelManagedReview();
        // Cancellation is a local terminal observation. Preserve settled members
        // from the last authenticated status, rather than waiting for a broker
        // that may never acknowledge terminal state.
        const members = [];
        for (const [provider, item] of membersOf(lastObservation)) {
          if (typeof provider !== "string" || !item || typeof item !== "object") continue;
          const member = { ...item, provider: item.provider ?? provider };
          members.push(terminalMemberStatuses.has(member.status)
            ? member : { ...member, status: "cancelled", error: cancellation });
        }
        return terminalResult({ ...lastObservation, state: "terminal", group: {
          ...(lastObservation.group ?? {}), runtime_id: lifecycle.runtime_id, outcome: "partial", providers: members,
        } });
      }
      if (budgetExpired) return await stopForBudget();
      try {
        const statusPromise = client.statusManaged({
          ...context,
          ...(cancellationRequested ? {} : { signal: transportSignal }),
        });
        // A timed-out status call may settle (or reject) after this host has
        // stopped; it owns its own transport, so never leave it unhandled.
        statusPromise.catch(() => {});
        const observation = await Promise.race([statusPromise, budgetSignal]);
        if (budgetExpired) return await stopForBudget();
        lastObservation = observation;
        if (observation?.state !== "terminal"
            && (observation?.request_id !== (lifecycle.request_id ?? requestId)
              || observation?.runtime_id !== lifecycle.runtime_id
              || observation?.material_id !== materials.materialId)) {
          throw Object.assign(
            new Error("3rd-review managed status identity differs from the active request"),
            { code: "PROTOCOL_INCOMPATIBLE" },
          );
        }
        current = observation;
      } catch (error) {
        if (!cancellationRequested && budgetExpired) return await stopForBudget();
        if (!cancellationRequested && signal?.aborted && isReviewAbortError(error)) continue;
        if (error && typeof error === "object") error.managed_observation = lastObservation;
        throw error;
      }
      if (current.state === "terminal") return terminalResult(current);
      if (observeExpiries(current)) return await stopLocally(current);
      const observed = progressSignature(current);
      if (observed !== signature) {
        signature = observed; unchangedPolls = 0; unchangedSince = Date.now(); delayMs = pollMs;
      } else unchangedPolls++;
      if (unchangedPolls >= stallPolls) {
        delayMs = Math.min(maxPollMs, Math.max(1, delayMs * 2));
        if (!notified) {
          notified = true;
          await dependencies.onManagedStall?.({ request_id: requestId, providers, unchanged_since_ms: unchangedSince });
        }
      }
      try {
        await Promise.race([
          waitForManagedPoll(delayMs, cancellationRequested ? null : signal),
          budgetSignal,
        ]);
        if (budgetExpired) return await stopForBudget();
      } catch (error) {
        if (!cancellationRequested && budgetExpired) return await stopForBudget();
        if (!cancellationRequested && signal?.aborted && isReviewAbortError(error)) continue;
        if (error && typeof error === "object") error.managed_observation = lastObservation;
        throw error;
      }
    }
    return terminalResult(current);
  } finally {
    clearTimeout(budgetTimer);
  }
}

function materialIdForInput(input) {
  return reviewPacketMaterialId(input, { instructionText: instructions, compactMaterials: compactVerifyCodeMaterials });
}

// The review record authenticates the exact provider bundle, while its frozen
// host record also retains execution evidence that is intentionally not sent
// to a provider. Keep this projection beside the dispatch path so both sides
// calculate the same material identity without widening the stage allowlist.
export function simpleReviewProviderMaterialId(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("review request must be an object");
  const identity = reviewIdentityFromInput(input);
  let providerInput = {
    ...input,
    stage: identity.stage,
    review_track: identity.reviewTrack,
    review_scope: identity.reviewScope,
    review_kind: identity.reviewKind,
  };
  providerInput = projectRunnerMaterials(providerInput).input;
  if (identity.reviewScope === TERMINAL_REVIEW_SCOPE) {
    const projection = compactVerifyCodeMaterials(providerInput.materials);
    if (projection.diff !== null) providerInput = { ...providerInput, materials: projection.materials };
  }
  return materialIdForInput(providerInput);
}

// Inspect byte inputs with the same strict UTF-8 projector used by the writer.
// Undecodable/opaque values fail before config resolution or provider dispatch.
function assertRedactableMaterials(materials) {
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) return;
  for (const value of Object.values(materials)) redactProviderHostPaths(value);
}

export function createSimpleReviewPacket(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("review packet input must be an object");
  const identity = reviewIdentityFromInput(input);
  if (!input.materials || typeof input.materials !== "object" || Array.isArray(input.materials) || Object.keys(input.materials).length === 0) throw new TypeError("materials are required");
  validateDirectPacketMaterials(identity, input.materials);
  providerMaterialEntries(input);
  const values = identity.reviewScope === TERMINAL_REVIEW_SCOPE ? compactVerifyCodeMaterials(input.materials).materials : input.materials;
  const materials = Object.entries(values).map(([key, value]) => {
    const projected = redactProviderHostPaths(value);
    const bytes = materialBytes(projected);
    return Object.freeze({ key, value_kind: Buffer.isBuffer(projected) || projected instanceof Uint8Array ? "bytes" : typeof projected === "string" ? "text" : "json", content_base64: bytes.toString("base64") });
  });
  return Object.freeze({ schema_version: "wh-review-simple-packet.v1", stage: identity.stage,
    review_track: identity.reviewTrack, review_scope: identity.reviewScope, review_kind: identity.reviewKind,
    subject_kind: input.subject_kind ?? (identity.reviewScope === "phase" ? "phase" : null), phase_id: input.phase_id ?? null, surface: input.surface ?? null,
    ...(reviewActivationCohort(input) === "post" ? { activation_cohort: "post" } : {}),
    ...(input.authenticated_evidence === undefined ? {} : { authenticated_evidence: redactProviderHostPaths(input.authenticated_evidence) }),
    materials: Object.freeze(materials) });
}

export function serializeProviderInput(input) {
  const packet = rebuildSerializedPacket(input?.packet);
  const prompt = input?.prompt ?? promptForReview({ ...packet, materials: decodeSerializedMaterials(packet) });
  const envelope = canonicalProviderEnvelopeFields({ host_provider: BROKER_HOST_PROVIDER, providers: input?.providers,
    provider_identities: input?.providerIdentities ?? input?.provider_identities ?? null,
    review_mode: input?.reviewMode ?? input?.review_mode, prompt,
    subject_binding: input?.subjectBinding ?? input?.subject_binding ?? null, review_policy: input?.reviewPolicy ?? input?.review_policy ?? null });
  return Buffer.from(`${JSON.stringify({ schema_version: "wh-review-provider-input.v1", packet, ...envelope })}\n`, "utf8");
}

export function rehydrateProviderInput(bytes, attachmentRoot) {
  let value;
  try { value = JSON.parse(Buffer.isBuffer(bytes) ? bytes.toString("utf8") : String(bytes)); }
  catch { throw new TypeError("provider input is invalid"); }
  exactKeys(value, PROVIDER_INPUT_TOP_LEVEL_KEYS, "provider input");
  if (value.schema_version !== "wh-review-provider-input.v1") throw new TypeError("provider input is invalid");
  const packet = rebuildSerializedPacket(value.packet);
  const envelope = canonicalProviderEnvelopeFields(value);
  const bundle = buildBundle(attachmentRoot, { ...packet, materials: decodeSerializedMaterials(packet) });
  return Object.freeze({ schema_version: "wh-review-provider-input.v1", packet, ...envelope, materials: bundle });
}

export async function dispatchFrozenProviderInput({ bytes, attachmentRoot, client }) {
  if (!client || typeof client.runGroup !== "function") throw new TypeError("review provider client is required");
  const restored = rehydrateProviderInput(bytes, attachmentRoot);
  try {
    return await client.runGroup({
      providers: restored.providers,
      providerIdentities: restored.provider_identities,
      materials: restored.materials,
      prompt: restored.prompt,
      reviewMode: restored.review_mode,
      surface: restored.packet.surface ?? (restored.packet.stage === "build-code" ? "code" : "document"),
      minimumHeterologous: SIMPLE_REVIEW_QUORUM,
      strictProtocol: true,
    });
  } finally { restored.materials.dispose(); }
}

function pairFields(pair) {
  return pair ? { pair_id: pair.pair_id, role: pair.role } : {};
}

function unavailableResult(input, error, pair = null, extra = {}) {
  // An invalid identity cannot produce an authenticated packet id.  The
  // invalid-identity preflight passes material_id=null explicitly; all other
  // unavailable paths still compute the id and therefore fail closed on
  // malformed material or instruction inputs.
  let materialId = Object.hasOwn(extra, "material_id") ? extra.material_id : null;
  // A build-plan unit's real identity comes from its built unit bundle; the
  // fallback stage instruction hash cannot authenticate that packet.
  const unitPacket = input?.materials && Object.hasOwn(input.materials, "unit");
  if (!Object.hasOwn(extra, "material_id") && !unitPacket) {
    try { materialId = materialIdForInput(input); }
    catch { materialId = null; }
  }
  return {
    status: "unavailable",
    stage: input.stage,
    ...reviewSubjectFields(input),
    review_track: input.review_track ?? input.reviewTrack ?? null,
    review_kind: input.review_kind ?? input.reviewKind ?? null,
    material_id: materialId,
    ...authenticatedEvidenceFields(input),
    ...pairFields(pair),
    runtime_id: null,
    outcome: "unavailable",
    provider_results: [],
    findings: [],
    ...extra,
    error,
  };
}

// Private supplement guard, owned here and consumed by this runner and stage review-record.
// Retain while these two transports accept explicit supplements; no persistent selector or public action.
export async function validateReviewSupplement(input,{providers,materialId,taskId,readRecord}={}) {
 const provided=['only_providers','dispatch_reason','supplements'].some(key=>Object.hasOwn(input,key));
 if(!provided)return [...providers];
 const fail=message=>{throw Object.assign(new Error(message),{code:'ROUTE_UNAVAILABLE',dispatch_state:'blocked_before_dispatch',diagnostic:preflightDiagnostic({field:'only_providers',expected:'explicit configured non-completed members of one hash-bound same-subject record',actual:'invalid supplement',nextAction:'repair the original record binding, provider subset and dispatch reason before dispatch'})});};
 const subset=input.only_providers,supp=input.supplements;
 if(!Array.isArray(subset)||!subset.length||subset.some(p=>typeof p!=='string'||!providers.includes(p))||new Set(subset).size!==subset.length)fail('only_providers must be a non-empty unique trusted subset');
 if(typeof input.dispatch_reason!=='string'||!input.dispatch_reason.trim())fail('dispatch_reason is required for an explicit supplement');
 if(!supp||typeof supp!=='object'||Array.isArray(supp)||Object.keys(supp).sort().join(',')!=='record_ref,record_sha256'||typeof supp.record_ref!=='string'||!/^quality\/reviews\/[^/\\]+\.json$/.test(supp.record_ref)||supp.record_ref.includes('..')||!SHA256_HEX.test(supp.record_sha256))fail('supplements must name one ordinary task review JSON and exact sha256');
 if(typeof readRecord!=='function'||typeof taskId!=='string'||!taskId)fail('supplement requires the existing task-bound record reader');
 let bytes,record;try{bytes=await readRecord(supp);if(!(Buffer.isBuffer(bytes)||typeof bytes==='string'))fail('record reader returned no original bytes');if(createHash('sha256').update(bytes).digest('hex')!==supp.record_sha256)fail('supplement record checksum differs');record=JSON.parse(bytes.toString());}catch(error){if(error.code==='ROUTE_UNAVAILABLE')throw error;fail('supplement record could not be read and authenticated');}
 if(record.task_id!==taskId||typeof record.request?.material_id!=='string'||record.request.material_id!==materialId)fail('supplement task or material identity differs from current submitted bytes');
 const tuple=value=>{const identity=reviewIdentityFromInput(value);const scope=identity.stage==='build-code'&&identity.reviewKind===null?identity.reviewScope??'phase':identity.reviewScope;return [identity.stage,identity.reviewTrack,identity.reviewKind,scope,value.subject_kind??(scope==='phase'?'phase':'document'),value.phase_id??value.phaseId??null,value.surface??null];};
 try{if(JSON.stringify(tuple(record.request))!==JSON.stringify(tuple(input)))fail('supplement subject differs from the original record');}catch(error){if(error.code==='ROUTE_UNAVAILABLE')throw error;fail('supplement subject is invalid');}
 if(!Array.isArray(record.provider_results)||subset.some(p=>{const matches=record.provider_results.filter(m=>m.provider===p);return matches.length!==1||matches[0].status==='completed';}))fail('only_providers must exclude every originally completed member');
 return [...subset];
}

function preflightMaterialPresent(value) {
  if (Buffer.isBuffer(value)) return value.length > 0;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && typeof value === "object" && Object.keys(value).length > 0;
}

// One missing-required-material contract for both preflight sites: the detail
// branch below and runMaterialAllowlistPreflight must name the same first
// missing key and return the same blocked shape. The task-bound integration
// bundle owns the honest fallback for missing test evidence: buildReviewMaterials
// adds an unavailable, current-snapshot fact so the provider can still review
// implementation behavior. The static caller preflight must not reject that
// path before the bundle builder gets a chance to publish the fallback. A
// caller-supplied but malformed/empty test_evidence still fails closed. That
// exception is stage/scope-specific and therefore stays inside this finder.
function missingRequiredMaterialKey(input, required) {
  const materials = input.materials;
  return required.find((key) => {
    const canDegradeMissingIntegrationTests = input.stage === "build-code"
      && (input.review_scope === "integration" || input.reviewScope === "integration")
      && key === "test_evidence"
      && !Object.hasOwn(materials, key);
    if (canDegradeMissingIntegrationTests) return false;
    return !Object.hasOwn(materials, key) || !preflightMaterialPresent(materials[key]);
  });
}

function blockedMissingRequiredMaterial(input, missing, pair = null) {
  return blockedPreflight(input, "MATERIAL_INCOMPLETE", `required material ${missing} is missing or empty`, preflightDiagnostic({
    field: missing,
    expected: "non-empty caller material",
    actual: Object.hasOwn(input.materials, missing) ? "empty" : "missing",
    nextAction: "supply current material and retry",
  }), pair, { material_id: null });
}

function preflightDiagnostic({ field, expected, actual, nextAction }) {
  return {
    field,
    expected: redactHostPaths(String(expected)),
    actual: redactHostPaths(String(actual)),
    next_action: nextAction,
  };
}

function blockedPreflight(input, code, message, diagnostic, pair = null, extra = {}) {
  const error = { code, message: redactHostPaths(message), diagnostic };
  return unavailableResult(input, error, pair, {
    dispatch_state: "blocked_before_dispatch",
    provider_attempts: 0,
    provider_results: [],
    findings: [],
    ...extra,
  });
}

function runMaterialAllowlistPreflight(input, rule, pair = null, { rejectGenerated = false } = {}) {
  // `unit` is the review identity, not a material key: take it out before the
  // allowlist so a unit face can be named by the request instead of being
  // smuggled into a text material. The builder resolves it against the matrix.
  const { unit: unitIdentity, ...materials } = input.materials;
  // A unit request is validated against its unit-face rule by the builder; the
  // stage allowlist would refuse every unit material key as unknown.
  if (reviewUnitFromMaterials(input.materials)) return null;
  const allowlist = materialAllowlistForRule(rule);
  const generated = new Set(allowlist.generated);
  const forbidden = new Set(allowlist.forbidden);
  const required = allowlist.required.filter((key) => !generated.has(key));
  const forbiddenMaterial = Object.keys(materials).find((key) =>
    !allowlist.known.includes(key) || forbidden.has(key) || (rejectGenerated && generated.has(key)));
  if (forbiddenMaterial) {
    const actual = !allowlist.known.includes(forbiddenMaterial) ? "unknown" : generated.has(forbiddenMaterial) ? "generated" : "forbidden";
    return blockedPreflight(input, "MATERIAL_FORBIDDEN", materialForbiddenMessage(forbiddenMaterial, rule), preflightDiagnostic({
      field: forbiddenMaterial,
      expected: rejectGenerated ? "caller-owned allowlisted material key" : "allowlisted material key",
      actual,
      nextAction: "remove the unknown, generated, or forbidden material and retry",
    }), pair);
  }
  const directionRevealGaps = input.stage === "make-decision"
    && (input.review_track ?? input.reviewTrack ?? null) === "direction"
    ? missingDirectionRevealMaterials(materials) : [];
  if (directionRevealGaps.length > 0) {
    return blockedPreflight(input, "MATERIAL_INCOMPLETE", directionRevealMaterialMessage(directionRevealGaps), preflightDiagnostic({
      field: "current_selection/alternatives/selection_rationale/key_assumptions",
      expected: "complete direction reveal material in the same request",
      actual: `missing ${directionRevealGaps.join(", ")}`,
      nextAction: "supply the selected direction, alternatives, rationale and key assumptions before dispatch",
    }), pair, reviewActivationCohort(input) === "post" ? { material_id: null } : {});
  }
  const missing = missingRequiredMaterialKey(input, required);
  if (missing) {
    // A missing required key has no authenticated material identity, so this
    // branch always records material_id=null instead of a computed id. The old
    // reviewActivationCohort(input)==="post" condition left make-decision
    // (whose cohort is null) with a computed id for blocked detail results.
    return blockedMissingRequiredMaterial(input, missing, pair);
  }
  if (reviewActivationCohort(input) === "post") {
    try { providerMaterialEntries(input); }
    catch (error) {
      return blockedPreflight(input, "MATERIAL_INCOMPLETE", error.message, preflightDiagnostic({
        field: "phase_authorities/phase_index", expected: "one physical Phase file per index row",
        actual: "missing or inconsistent", nextAction: "repair Phase files and retry",
      }), pair, { material_id: null });
    }
  }
  return null;
}

// Private caller-material preflight reused by the existing code record consumer.
export function validateReviewCallerMaterials(input) {
  if(!input.materials||typeof input.materials!=="object"||Array.isArray(input.materials))return blockedPreflight(input,"MATERIAL_INCOMPLETE","caller materials must be an object",preflightDiagnostic({field:"materials",expected:"non-empty caller materials",actual:"invalid",nextAction:"supply the existing review materials"}));
  return runMaterialAllowlistPreflight(input,staticReviewRule(input));
}
function validateDirectPacketMaterials(identity, materials) {
  if (identity.reviewKind !== "build_prd" && Object.prototype.hasOwnProperty.call(materials, "review_instructions")) {
    throw new TypeError("MATERIAL_FORBIDDEN: review_instructions is runner-generated");
  }
  if (identity.reviewKind !== "build_prd") return;
  const rule = reviewRuleFor("build-prd");
  const invalid = runMaterialAllowlistPreflight(
    { stage: identity.stage, review_kind: identity.reviewKind, materials },
    rule,
    null,
    { rejectGenerated: true },
  );
  if (invalid) throw new TypeError(`MATERIAL_${invalid.error.code === "MATERIAL_FORBIDDEN" ? "FORBIDDEN" : "INCOMPLETE"}: ${invalid.error.message}`);
}

function staticReviewRule(input) {
  const reviewKind = input.review_kind ?? input.reviewKind ?? null;
  const stage = reviewKind === "build_prd" ? "build-prd" : reviewKind ?? input.stage;
  const track = reviewKind === null ? (input.review_track ?? input.reviewTrack ?? null) : null;
  const scope = reviewKind === null ? (input.review_scope ?? input.reviewScope ?? null) : null;
  if (stage === "build-plan" && reviewActivationCohort(input) === "post") {
    const rule = stageMaterials.stages["build-plan"].profiles.post;
    return input.legacy === true || Object.hasOwn(input, "request_version")
      ? { ...rule, required: rule.required.filter(key => key !== "decision_baseline"), optional: [...rule.optional, "decision_baseline"] }
      : rule;
  }
  return reviewRuleFor(stage, track, scope);
}

// direction_flow is an optional broker-owned protocol object, not a caller
// document: omitting it injects fixedFlow below. Without this guidance a
// caller that pastes Markdown, or a file path, only sees a raw JSON.parse or
// protocol error that never names the contract it broke.
const DIRECTION_FLOW_CONTRACT_MESSAGE = "the supplied direction flow must be a broker-owned direction-review.v1 protocol object, not a document: either omit direction_flow so the runner injects the fixed reconstruct -> reveal -> challenge flow, or pass the protocol JSON produced by planDirectionReviewRequests; Markdown text and file paths are not accepted";

/** Fix the existing direction protocol at the actual stage/track boundary. */
function directionRequest(input) {
  if (input.stage !== "make-decision" || input.review_track !== "direction") return input;
  const fixedFlow = validateDirectionFlow();
  const supplied = input.materials?.direction_flow;
  try {
    for (const value of [input.review_flow, input.reviewFlow]) if (value != null) validateDirectionFlow(value);
    if (supplied != null) {
      const value = Buffer.isBuffer(supplied) || supplied instanceof Uint8Array
        ? JSON.parse(Buffer.from(supplied).toString("utf8"))
        : typeof supplied === "string" ? JSON.parse(supplied) : supplied;
      validateDirectionFlow(value);
    }
  } catch (error) {
    throw new TypeError(DIRECTION_FLOW_CONTRACT_MESSAGE, { cause: error });
  }
  return { ...input, review_flow: fixedFlow,
    ...(Object.hasOwn(input, "reviewFlow") ? { reviewFlow: fixedFlow } : {}),
    materials: { ...input.materials, direction_flow: supplied ?? fixedFlow } };
}

function projectRunnerMaterials(input) {
  if (input.stage === "build-prd") return { input, discardedFacts: [] };
  // `unit` is identity, not material: a unit request must not be projected
  // through the stage allowlist, which would refuse the identity key by name.
  if (reviewUnitFromMaterials(input.materials)) return { input, discardedFacts: [] };
  const rule = staticReviewRule(input);
  const allowlist = materialAllowlistForRule(rule);
  const hasKnownMaterial = Object.keys(input.materials ?? {}).some((key) => allowlist.known.includes(key));
  const formalMaterialCheck = input.preflight === true
    || input.review_scope === "integration" || input.reviewScope === "integration";
  if (!hasKnownMaterial && !formalMaterialCheck) return { input, discardedFacts: [] };
  const projection = validateMaterialAllowlist(rule, input.materials ?? {});
  if (Object.keys(projection.materials).length === 0 && Object.keys(input.materials ?? {}).length > 0) {
    return { input, discardedFacts: projection.discarded_facts };
  }
  return { input: { ...input, materials: projection.materials }, discardedFacts: projection.discarded_facts };
}

function shouldRunMaterialPreflight(input, rule) {
  if (input.preflight === true) return true;
  // Integration review requests have a closed material contract. Run the
  // contract check even when a caller supplies only unknown keys so those
  // invocations cannot bypass required/forbidden material validation.
  if (input.review_scope === "integration" || input.reviewScope === "integration") return true;
  const materials = input.materials;
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) return false;
  const allowlist = materialAllowlistForRule(rule);
  const hasKnownMaterial = Object.keys(materials).some((key) => allowlist.known.includes(key));
  return hasKnownMaterial;
}

// A caller may not author the provider instruction source for a formal stage.
// It is generated by the runner from the review identity; only the non-stage
// build-prd surface declares review_instructions as one of its own materials.
function rejectCallerInstructions(materials, { allowDeclaredInstructions = false } = {}) {
  if (allowDeclaredInstructions) return;
  if (materials && typeof materials === "object" && !Array.isArray(materials)
      && Object.prototype.hasOwnProperty.call(materials, "review_instructions")) {
    throw new TypeError("MATERIAL_FORBIDDEN: review_instructions is runner-generated");
  }
}

async function runStaticPreflight(input, {
  route,
  providerSelection,
  runnerOwnsBundle = true,
  providerPreflight = null,
}, pair = null) {
  let rule;
  try {
    rule = staticReviewRule(input);
  } catch (error) {
    return blockedPreflight(input, "MATERIAL_INCOMPLETE", error?.message ?? "review material contract is unavailable", preflightDiagnostic({
      field: "stage",
      expected: "supported review surface",
      actual: input.stage,
      nextAction: "use a configured review surface and retry",
    }), pair);
  }
  try {
    // Only the bundle-owning path may reject a caller-authored instruction
    // source: there the runner renders review-instructions.md itself. A
    // host-supplied bundle has already validated its fixed stage template
    // through buildReviewMaterials, so its material contract governs.
    rejectCallerInstructions(input.materials, {
      allowDeclaredInstructions: !runnerOwnsBundle
        || input.stage === "build-prd" || input.review_kind === "build_prd" || input.reviewKind === "build_prd",
    });
  } catch (error) {
    // The caller-supplied instruction source is exactly what a packet identity
    // would be computed from, so a rejected instruction field has no
    // authenticated material identity. Record that absence explicitly instead
    // of re-deriving an identity from rejected bytes.
    return blockedPreflight(input, "MATERIAL_FORBIDDEN", error.message, preflightDiagnostic({
      field: "review_instructions",
      expected: "runner-generated instruction source",
      actual: "caller-supplied",
      nextAction: "remove review_instructions and retry",
    }), pair, { material_id: null });
  }
  if (!route || !Array.isArray(route.initial) || route.initial.length === 0) {
    return blockedPreflight(input, "ROUTE_UNAVAILABLE", "review route has no initial provider", preflightDiagnostic({
      field: "route",
      expected: "non-empty initial provider list",
      actual: "empty",
      nextAction: "configure an enabled initial provider and retry",
    }), pair);
  }
  if (!providerSelection || !Array.isArray(providerSelection.providers) || providerSelection.providers.length === 0) {
    return blockedPreflight(input, "ROUTE_UNAVAILABLE", "review provider selection is empty", preflightDiagnostic({
      field: "provider_selection",
      expected: "at least one enabled provider",
      actual: "empty",
      nextAction: "configure an enabled provider and retry",
    }), pair);
  }
  const materialPreflight = shouldRunMaterialPreflight(input, rule)
    || input.stage === "build-prd" || input.review_kind === "build_prd" || input.reviewKind === "build_prd";
  const materialResult = materialPreflight ? runMaterialAllowlistPreflight(input, rule, pair) : null;
  if (materialResult) return materialResult;
  // make-decision/detail is the one document surface whose caller material
  // contract is closed and whose keys the projection keeps verbatim. A request
  // that names no key from that contract cannot have delivered raw_requirement
  // or approved_direction; without this branch it is dispatched as a complete
  // review and the provider receives a bundle whose only annotation is
  // "Supplied material is incomplete". Report the missing key before any
  // provider call instead of widening the allowlist contract, whose
  // unknown-key-first result the build-prd and material-only surfaces rely on.
  if (!materialPreflight && input.stage === "make-decision"
      && (input.review_track ?? input.reviewTrack ?? null) === "detail"
      && input.materials && typeof input.materials === "object" && !Array.isArray(input.materials)) {
    const allowlist = materialAllowlistForRule(rule);
    const requiredKeys = allowlist.required.filter((key) => !allowlist.generated.includes(key));
    const missingKey = missingRequiredMaterialKey(input, requiredKeys);
    if (missingKey) return blockedMissingRequiredMaterial(input, missingKey, pair);
  }
  if (typeof providerPreflight !== "function") return null;

  const providerResults = [];
  for (const provider of providerSelection.providers) {
    const result = await providerPreflight({
      provider,
      model: providerSelection.provider_models?.[provider] ?? null,
      identity: providerSelection.provider_identities?.[provider] ?? null,
    });
    if (!result || typeof result !== "object" || Array.isArray(result)
        || !["ready", "blocked"].includes(result.status)) {
      throw new TypeError(`provider preflight result for ${provider} is invalid`);
    }
    if (result.status === "blocked"
        && !["MODEL_ID_INVALID", "CLI_UNAVAILABLE", "AUTH_INVALID", "ACTIVE_PROBE_FAILED"].includes(result.error?.code)) {
      throw new TypeError(`provider preflight error for ${provider} is invalid`);
    }
    providerResults.push({ ...result, provider });
  }
  const blockedProviders = providerResults.filter((result) => result.status === "blocked");
  if (blockedProviders.length === 0) return null;
  if (blockedProviders.length === providerSelection.providers.length) {
    const first = blockedProviders[0];
    const error = first.error && typeof first.error === "object" ? first.error : {};
    return blockedPreflight(
      input,
      error.code,
      error.message ?? "provider static preflight failed",
      error.diagnostic ?? preflightDiagnostic({
        field: "provider_preflight",
        expected: "ready or structured blocked provider preflight result",
        actual: "blocked without diagnostic",
        nextAction: "repair provider preflight and retry",
      }),
      pair,
      { provider_attempts: 0 },
    );
  }
  return { blocked_provider_results: blockedProviders };
}

function callerOwnedPreflightInput(input) {
  if (input.stage !== "build-code" || (input.review_scope ?? input.reviewScope) !== TERMINAL_REVIEW_SCOPE || input.reviewed_execution === undefined) return input;
  // The host adds runtime_* materials after authenticating the execution
  // binding. They are frozen provider evidence, not caller-owned review
  // fields; validate the caller contract without dropping them from the
  // provider packet.
  return {
    ...input,
    materials: Object.fromEntries(Object.entries(input.materials).filter(([key]) => !key.startsWith("runtime_"))),
  };
}

function evidenceAnchorValidity(bundleRoot, findings, deliveryManifest) {
  const deliveredPaths = new Set(
    Array.isArray(deliveryManifest)
      ? deliveryManifest
        .map((entry) => entry?.path)
        .filter((path) => typeof path === "string")
      : [],
  );
  return findings.map((finding) => {
    if (!finding || typeof finding.path !== "string" || finding.path.startsWith("/")
        || finding.path.includes("\\") || finding.path.split("/").includes("..")
        || !deliveredPaths.has(finding.path)) return false;
    const target = join(bundleRoot, ...finding.path.split("/"));
    if (!existsSync(target)) return false;
    if (finding.line === undefined || finding.line === null) return true;
    if (!Number.isSafeInteger(finding.line) || finding.line < 1) return false;
    const content = readFileSync(target, "utf8");
    const lineCount = content.length === 0 ? 0 : content.split(/\r?\n/).length;
    return finding.line <= lineCount;
  });
}

function bindReviewSupplementToSelection(supplement, { selectedSet, selectedIdentities, selectedModels, bundleRoot, deliveryManifest, lensPolicy = "strict" }) {
  const provider = supplement?.provider;
  if (typeof provider !== "string" || !selectedSet.has(provider)) {
    const error = new Error("supplement provider is not part of the trusted review selection");
    error.code = "SUPPLEMENT_PROVIDER_INVALID";
    throw error;
  }
  let parsed;
  try {
    parsed = parseReviewerOutput(JSON.stringify({ findings: supplement.findings }), { requireEvidence: true, lensPolicy });
  } catch (error) {
    const invalid = new Error(`supplement findings are invalid: ${error.message}`);
    invalid.code = "SUPPLEMENT_INVALID";
    throw invalid;
  }
  const evidenceAnchors = evidenceAnchorValidity(bundleRoot, parsed.findings, deliveryManifest);
  if (!evidenceAnchors.every(Boolean)) {
    const error = new Error("supplement finding evidence does not anchor to submitted material");
    error.code = "EVIDENCE_ANCHOR_INVALID";
    throw error;
  }
  const suppliedIdentity = supplement.identity;
  const trustedIdentity = selectedIdentities?.[provider] ?? null;
  if (suppliedIdentity !== undefined) {
    if (!suppliedIdentity || typeof suppliedIdentity !== "object"
        || suppliedIdentity.provider !== provider
        || suppliedIdentity.adapter !== providerAdapter(provider)
        || (trustedIdentity && (suppliedIdentity.source_id !== trustedIdentity.source_id
          || suppliedIdentity.config_id !== trustedIdentity.config_id))
        || (selectedModels && suppliedIdentity.model !== selectedModels[provider])) {
      const error = new Error("supplement identity does not match the trusted review selection");
      error.code = "SUPPLEMENT_PROVIDER_INVALID";
      throw error;
    }
  }
  const identity = suppliedIdentity ?? (trustedIdentity
    ? {
        provider,
        adapter: providerAdapter(provider),
        source_id: trustedIdentity.source_id,
        config_id: trustedIdentity.config_id,
        model: selectedModels?.[provider] ?? null,
      }
    : null);
  return {
    ...supplement,
    ...(identity ? { identity } : {}),
    findings: parsed.findings.map((finding) => ({ ...finding, provider })),
  };
}

// make-decision direction/detail findings must declare one controlled lens.
// Missing or track-illegal values are a provider contract failure, never a
// clean available result; other review surfaces keep the field optional.
function lensContractFailure(findings, requiredLenses) {
  if (!requiredLenses) return null;
  const invalid = findings.filter((finding) => !requiredLenses.includes(finding.lens));
  return invalid.length === 0 ? null : {
    code: "REVIEW_LENS_INVALID",
    message: `provider finding is missing a controlled lens (${invalid.length} finding(s)); allowed: ${requiredLenses.join(", ")}`,
  };
}

async function preservedObservedFacts(source, { bundle, dependencies, pair, selectedIdentities, selectedModels, authenticated = false, requiredLenses = null }) {
  const entries = Array.isArray(source) ? source.map(item => [item?.provider ?? item?.identity?.provider, item])
    : source && typeof source === "object" ? Object.entries(source) : [];
  const names = entries.map(([provider]) => provider), unique = new Set(names).size === names.length;
  const providers = [], findings = [];
  for (const [provider, original] of entries) {
    if (typeof provider !== "string" || !original || typeof original !== "object") continue;
    const item = { ...original, provider: original.provider ?? provider };
    if (!item.raw_output_ref && typeof item.output === "string" && typeof dependencies.onProviderOutput === "function") {
      const ref = await dependencies.onProviderOutput({ provider: item.provider, role: pair?.role ?? null, output: item.output });
      if (typeof ref === "string" && ref.trim() !== "") {
        item.raw_output_ref = ref;
        item.raw_output_sha256 = hash(Buffer.from(item.output));
      }
    }
    const identity = item.identity, expected = selectedIdentities?.[provider];
    const bound = authenticated && unique && !!expected && identity?.provider === provider
      && (identity.adapter === undefined || identity.adapter === providerAdapter(provider))
      && identity.source_id === expected.source_id && identity.config_id === expected.config_id
      && identity.model === selectedModels?.[provider];
    if (item.status === "completed" && !item.error) {
      if (typeof item.output !== "string" || item.output.trim() === "") {
        item.status = "failed";
        item.parse_outcome = "empty_output";
        item.error = { code: "OUTPUT_INVALID", message: "provider completed without a findings output" };
      } else {
        let parsed;
        try {
          parsed = parseReviewerOutput(item.output, { requireEvidence: true, lensPolicy: requiredLenses ? "strict" : "ignore" });
          item.parse_outcome = "ok";
        } catch {
          item.status = "failed";
          item.parse_outcome = "invalid";
          item.error = { code: "OUTPUT_INVALID", message: "provider output is not valid findings JSON" };
        }
        const lensFailure = parsed ? lensContractFailure(parsed.findings, requiredLenses) : null;
        if (lensFailure) {
          parsed = null;
          item.status = "failed";
          item.parse_outcome = "invalid";
          item.error = lensFailure;
        }
        if (bound && parsed) {
          const anchors = evidenceAnchorValidity(bundle.bundleRoot, parsed.findings, bundle.deliveryManifest);
          findings.push(...parsed.findings.filter((_finding, index) => anchors[index]).map(finding => ({ ...finding, provider })));
        }
      }
    }
    providers.push(publicProviderResult({ ...item, identity_authenticated: bound }, undefined, pair));
  }
  return { provider_results: providers, findings };
}

function publicProviderResult(item, evidenceAnchors = undefined, pair = null) {
  return {
    provider: item.provider,
    status: item.status,
    ...(Object.hasOwn(item, "identity_authenticated") ? { identity_authenticated: item.identity_authenticated === true } : {}),
    identity: item.identity,
    ...pairFields(pair),
    session_id: item.session_id ?? null,
    ...(item.last_progress_at_ms === undefined ? {} : { last_progress_at_ms: item.last_progress_at_ms }),
    // Provider adapters are untrusted transport boundaries. Keep the
    // provider's machine-readable code, but never expose raw adapter errors or
    // host paths in the public review result.
    error: item.error === null || item.error === undefined ? null : normalizeProviderError(item.error, { preserveCode: true }),
    timing: item.timing,
    usage: item.usage,
    usage_status: item.usage && typeof item.usage === "object" && !Array.isArray(item.usage) ? "reported" : "not_reported",
    ...(item.parse_outcome === undefined ? {} : { parse_outcome: item.parse_outcome }),
    ...(item.execution ? { execution: item.execution } : {}),
    ...(typeof item.raw_output_ref === "string" && item.raw_output_ref.trim() !== "" ? { raw_output_ref: item.raw_output_ref } : {}),
    ...(item.raw_output_sha256 ? { raw_output_sha256: item.raw_output_sha256 } : {}),
    ...(Array.isArray(item.evidence_refs) ? { evidence_refs: item.evidence_refs.filter(ref => typeof ref === "string" && ref.trim() !== "") } : {}),
    ...(item.transport ? { transport: item.transport } : {}),
    ...(item.unavailable_diagnostics ? { unavailable_diagnostics: item.unavailable_diagnostics } : {}),
    ...(evidenceAnchors === undefined ? {} : { evidence_anchor_valid: evidenceAnchors }),
  };
}

const PUBLIC_FAILURE_CODES = new Map([
  ["OUTPUT_INVALID", "REVIEW_PROVIDER_OUTPUT_INVALID"],
  ["PROVIDER_OUTPUT_INVALID", "REVIEW_PROVIDER_OUTPUT_INVALID"],
  ["PROCESS_TIMEOUT", "REVIEW_EXECUTION_TIMEOUT"],
  ["TIMEOUT", "REVIEW_EXECUTION_TIMEOUT"],
  ["PROCESS_CANCELLED", "REVIEW_CANCELLED"],
  ["CANCELLED", "REVIEW_CANCELLED"],
  ["PROCESS_START_FAILED", "REVIEW_BROKER_START_FAILED"],
  ["BROKER_SPAWN_FAILED", "REVIEW_BROKER_START_FAILED"],
  ["MATERIAL_TOO_LARGE", "REVIEW_INPUT_TOO_LARGE"],
  ["INPUT_TOKEN_LIMIT", "REVIEW_INPUT_TOO_LARGE"],
]);

function normalizeProviderError(error, { preserveCode = false } = {}) {
  const sourceCode = typeof error?.code === "string" && error.code.trim() !== "" ? error.code : null;
  const message = typeof error?.message === "string" && error.message.trim() !== "" ? error.message : "review broker did not produce a semantic result";
  const inferredCode = /prompt\s+too\s+long|input\s+token\s+limit|context\s+length|token\s+limit/i.test(message)
    ? "REVIEW_INPUT_TOO_LARGE"
    : /timeout\s+waiting\s+for\s+response|timeout|timed\s*out|deadline\s+exceeded/i.test(message)
      ? "REVIEW_EXECUTION_TIMEOUT"
      : null;
  const code = preserveCode
    ? (sourceCode ?? inferredCode ?? "REVIEW_BROKER_EXIT_NONZERO")
    : (inferredCode ?? (sourceCode === "REVIEW_PROVIDER_UNAVAILABLE"
      ? "REVIEW_NO_SEMANTIC_RESULT"
      : (PUBLIC_FAILURE_CODES.get(sourceCode) ?? sourceCode ?? "REVIEW_BROKER_EXIT_NONZERO")));
  return {
    code,
    message: redactHostPaths(message),
    ...((code !== sourceCode && sourceCode !== null)
      ? { cause_code: sourceCode }
      : (typeof error?.cause_code === "string" && error.cause_code.trim() !== "" ? { cause_code: error.cause_code } : {})),
  };
}

function unavailableReason(providers) {
  const error = providers.find((item) => item?.error && typeof item.error === "object")?.error;
  return error ? normalizeProviderError(error)
    : { code: "REVIEW_NO_SEMANTIC_RESULT", message: "no provider produced a semantic review result" };
}

function normalizeManagedGroup(lifecycle, selectedIdentities, selectedModels = null, pair = null) {
  const group = lifecycle?.group;
  if (!group || !Array.isArray(group.providers)) throw Object.assign(new Error("managed lifecycle did not return a terminal provider group"), { code: "PROTOCOL_INCOMPATIBLE" });
  const materialId = group.material_id ?? group.materialId ?? lifecycle.material_id ?? lifecycle.materialId;
  return {
    runtimeId: group.runtime_id,
    outcome: group.outcome,
    round: group.round,
    selectedTier: group.selected_tier,
    ...(Object.hasOwn(group, "dispatch_state") ? { dispatch_state: group.dispatch_state } : {}),
    ...(group.transport ? { transport: group.transport } : {}),
    ...(materialId === undefined ? {} : { material_id: materialId }),
    ...(Object.hasOwn(group, "initial_result_ref") ? { initial_result_ref: group.initial_result_ref } : {}),
    ...(group.publication ? { publication: group.publication } : {}),
    ...(Array.isArray(group.supplements) ? { supplements: group.supplements } : {}),
    providers: group.providers.map((item) => {
      // Managed v2 omits source identity: only the trusted route selection may
      // supply it, and no identity-like field may be copied from the broker
      // member. A workflowhub-result.v3 member carries its own broker identity
      // (provider/adapter/source_id/config_id); the shared provider loop below
      // binds that identity to the trusted selection, so it must survive here
      // instead of being replaced by a selection lookup keyed on a field v3
      // members do not have. Provider is derived the same way the loop derives
      // it, so a v3 member is never degraded to PROVIDER_IDENTITY_INVALID.
      const provider = item?.provider ?? item?.identity?.provider ?? null;
      const brokerV3Identity = item?.result_protocol === "workflowhub-result.v3"
        && item?.identity && typeof item.identity === "object" ? item.identity : null;
      return {
        ...item,
        provider,
        // A managed member that is not a workflowhub-result.v3 envelope carries
        // no identity of its own, so the trusted route selection supplies
        // provider/source_id/config_id. The adapter is a pure function of the
        // provider name and is added here when the selection does not carry one,
        // so the normalized member satisfies the same adapter contract as every
        // other path instead of degrading to PROVIDER_IDENTITY_INVALID.
        identity: brokerV3Identity ?? (selectedIdentities?.[provider]
          ? { provider, adapter: providerAdapter(provider), ...selectedIdentities[provider], model: selectedModels?.[provider] ?? item.model ?? null }
          : null),
        ...(pair ? pairFields(pair) : {}),
      };
    }),
  };
}

async function runSimpleReviewSingle(input, dependencies = {}, pair = null) {
  const signal = assertReviewAbortSignal(dependencies.signal ?? null);
  throwIfReviewAborted(signal);
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("review request must be an object");
  if (typeof input.stage !== "string" || input.stage.trim() === "") throw new TypeError("stage is required");
  if (!input.materials || typeof input.materials !== "object" || Array.isArray(input.materials) || Object.keys(input.materials).length === 0) throw new TypeError("materials are required");
  let identity;
  try {
    identity = reviewIdentityFromInput(input);
  } catch (error) {
    const rawReviewKind = input.review_kind ?? input.reviewKind ?? null;
    if (rawReviewKind !== "build_prd" && input.stage !== "build-prd") throw error;
    return blockedPreflight(input, "NON_STAGE_IDENTITY_INVALID", error?.message ?? "invalid build_prd review identity", {
      field: "stage/review_kind/review_track/review_scope",
      expected: "stage=build-prd, review_kind=build_prd, review_track=null, review_scope=null",
      actual: JSON.stringify({
        stage: input.stage,
        review_kind: rawReviewKind,
        review_track: input.review_track ?? input.reviewTrack ?? null,
        review_scope: input.review_scope ?? input.reviewScope ?? null,
      }),
      next_action: "use the non-stage build-prd sentinel or a formal stage review kind",
    }, pair, { material_id: null });
  }
  let canonicalInput = {
    ...input,
    stage: identity.stage,
    review_track: identity.reviewTrack,
    review_scope: identity.reviewScope,
    review_kind: identity.reviewKind,
  };
  let materialDiscardedFacts = [];
  try { canonicalInput = directionRequest(canonicalInput); }
  catch (error) {
    return blockedPreflight(canonicalInput, "MATERIAL_INCOMPLETE", error.message, preflightDiagnostic({
      field: "review_flow/direction_flow",
      expected: "a broker-owned direction-review.v1 protocol object, or direction_flow omitted so the runner injects the fixed flow",
      actual: "supplied direction flow that is not the direction-review.v1 protocol object (for example Markdown text or a file path)",
      nextAction: "omit direction_flow, or pass the protocol JSON produced by planDirectionReviewRequests",
    }), pair, { material_id: null });
  }
  try {
    const projected = projectRunnerMaterials(canonicalInput);
    canonicalInput = projected.input;
    materialDiscardedFacts = projected.discardedFacts;
  } catch (error) {
    // AC-REVIEW-003: an undeclared key is named with its own code and field, not
    // folded into the generic forbidden-material refusal.
    const undeclared = error?.code === "MATERIAL_UNDECLARED_KEY";
    return blockedPreflight(canonicalInput, undeclared ? "MATERIAL_UNDECLARED_KEY" : "MATERIAL_FORBIDDEN", error?.message ?? "review material is forbidden", preflightDiagnostic({
      field: undeclared ? error.dropped_key : "materials",
      expected: "current stage material allowlist",
      actual: undeclared ? "unknown material key" : "forbidden or retired material key",
      nextAction: "remove the unknown or forbidden material and retry",
    }), pair);
  }
  if (identity.stage === "build-prd") {
    let rule;
    try {
      rule = staticReviewRule(canonicalInput);
    } catch (error) {
      return blockedPreflight(canonicalInput, "MATERIAL_INCOMPLETE", error?.message ?? "review material contract is unavailable", preflightDiagnostic({
        field: "material_contract",
        expected: "configured build-prd material allowlist",
        actual: "unavailable",
        nextAction: "configure the build-prd material contract and retry",
      }), pair);
    }
    const preflight = runMaterialAllowlistPreflight(canonicalInput, rule, pair);
    if (preflight) return preflight;
  }
  try {
    // Reject binary materials before route resolution so a material set the
    // redaction boundary cannot inspect never reaches config, broker, or lock.
    assertRedactableMaterials(canonicalInput.materials);
  } catch (error) {
    return blockedPreflight(canonicalInput, "MATERIAL_FORBIDDEN", error.message, preflightDiagnostic({
      field: "materials",
      expected: "text or JSON provider material",
      actual: "binary",
      nextAction: "supply text or JSON materials and retry",
    }), pair, { material_id: null });
  }
  let reviewInput = canonicalInput;
  if (identity.reviewScope === TERMINAL_REVIEW_SCOPE) {
    const projection = compactVerifyCodeMaterials(canonicalInput.materials);
    reviewInput = projection.diff === null ? canonicalInput : { ...canonicalInput, materials: projection.materials };
  }

  const reviewTrack = identity.reviewTrack;
  const reviewScope = identity.reviewScope;
  const reviewKind = identity.reviewKind;
  const loadConfig = dependencies.loadConfig ?? loadTrustedThirdReviewConfig;
  const resolveRoute = dependencies.resolveRoute ?? resolveTrustedReviewRoute;
  const selectProviders = dependencies.selectProviders ?? selectTrustedReviewProviderSelection;
  let trusted;
  let route;
  try {
    trusted = loadConfig({ requestedStage: canonicalInput.stage, requestedTrack: reviewTrack, requestedReviewKind: reviewKind });
    route = resolveRoute(trusted.whReview, canonicalInput.stage, reviewTrack, reviewKind, reviewScope);
  } catch (error) {
    return blockedPreflight(input, "ROUTE_UNAVAILABLE", String(error?.message ?? error), preflightDiagnostic({
      field: "route_config",
      expected: "valid host configuration and route",
      actual: "unavailable",
      nextAction: "repair the trusted review route and retry",
    }), pair);
  }
  if (!route) return blockedPreflight(input, "ROUTE_UNAVAILABLE", "no heterologous review route is configured", preflightDiagnostic({
    field: "route",
    expected: "configured review route",
    actual: "missing",
    nextAction: "configure the review route and retry",
  }), pair);
  let selection;
  try {
    selection = selectProviders(trusted.config, route);
  } catch (error) {
    // The trusted selector reports an all-skipped route by throwing its
    // original per-provider facts. Validate them through the same shape path
    // as a returned selection; they do not describe executed attempts.
    if (Array.isArray(error?.skipped_providers) && error.skipped_providers.length > 0) {
      selection = { providers: [], eligible_profiles: [], skipped_providers: error.skipped_providers };
    } else {
      const source = String(error?.message ?? error);
      return blockedPreflight(input, "ROUTE_UNAVAILABLE", source, preflightDiagnostic({
        field: "provider_selection",
        expected: "enabled provider selection",
        actual: "unavailable",
        nextAction: "repair the provider route and retry",
      }), pair);
    }
  }
  let providerSelection;
  try { providerSelection = providerSelectionShape(selection); }
  catch (error) {
    return blockedPreflight(input, "ROUTE_UNAVAILABLE", error.message, preflightDiagnostic({
      field: "provider_selection",
      expected: "unique enabled provider selection",
      actual: "invalid",
      nextAction: "repair the provider route and retry",
    }), pair);
  }
  // A unit has one review group, not one provider. Preserve the operator's
  // complete trusted pool and let the existing broker dispatch it concurrently.
  if (reviewUnitFromInput(canonicalInput)) route = { ...route, mode: "single_round" };
  const result = await (async () => {
  if (providerSelection.providers.length === 0) {
    return unavailableResult(canonicalInput, { ...providerSelection.skipped_providers[0].error }, pair, {
      provider_selection: providerSelectionOutput(providerSelection),
      provider_attempts: 0, dispatch_state: "blocked_before_dispatch",
    });
  }
  const preflight = await runStaticPreflight(
    callerOwnedPreflightInput(canonicalInput),
    {
      route,
      providerSelection,
      runnerOwnsBundle: typeof dependencies.buildBundle !== "function",
      providerPreflight: dependencies.providerPreflight,
    },
    pair,
  );
  if (preflight?.status) return preflight;
  const blockedProviderResults = [...(preflight?.blocked_provider_results ?? [])];
  let selectedProviders = providerSelection.providers;
  const blockedProviderSet = new Set(blockedProviderResults.map((item) => item.provider));
  // Only a declared native packet fallback dispatches from this host process,
  // so only that route needs a demonstrated packet read root per provider.
  // A document review is the 3rd-review broker's managed session: the broker
  // owns provider dispatch, packet delivery and native filesystem isolation, so
  // its selected members must never be blocked by a local boundary check.
  // Private injected transports retain their own execution responsibility;
  // parser/fake fixtures do not demonstrate native filesystem isolation.
  const nativeClient = dependencies.client ?? new ReviewProviderClient({ command: trusted.command, config: trusted.config });
  // A caller-supplied ReviewProviderClient runs inside this host process, so it
  // can never demonstrate the packet filesystem boundary. That is checked here,
  // before the bundle is built, so material is not materialised for a dispatch
  // that cannot happen. The broker-managed default client is unaffected.
  // Only an explicitly injected ReviewProviderClient is blocked here: it runs in
  // this host process and cannot demonstrate a packet boundary. The default
  // client is the broker-managed path that real reviews use; blocking it would
  // make every document review unavailable (observed on 2026-11-29-032/033).
  const callerSuppliedNativeClient = dependencies.client instanceof ReviewProviderClient;
  for (const provider of selectedProviders) {
    const adapter = providerAdapter(provider);
    if (!callerSuppliedNativeClient) continue;
    if (dependencies.nativePacketFallback === true
        && (nativeClient.transportKind !== "codex-native" || nativeClient.supportsPacketBoundProvider(provider))) continue;
    if (blockedProviderSet.has(provider)) continue;
    blockedProviderSet.add(provider);
    blockedProviderResults.push({ provider, status: "blocked",
      identity: { provider, adapter, ...(providerSelection.provider_identities?.[provider] ?? {}),
        model: providerSelection.provider_models?.[provider] ?? null },
      timing: null, usage: null,
      error: { code: "PROVIDER_PACKET_BOUNDARY_UNAVAILABLE",
        message: adapter === "kimi"
          ? "Kimi broker Read has no verified packet filesystem boundary; review is unavailable"
          : "Selected native provider has no verified packet filesystem boundary; review is unavailable" },
    });
  }
  let dispatchProviders = selectedProviders.filter((provider) => !blockedProviderSet.has(provider));
  if (dispatchProviders.length === 0) return unavailableResult(reviewInput, {
    code: blockedProviderResults.find(item => item.error?.code === "NATIVE_DIRECTION_VISIBILITY_UNAVAILABLE")?.error.code ?? "PROVIDER_PACKET_BOUNDARY_UNAVAILABLE",
    message: "Selected review providers have no verified packet or staged visibility boundary; no review was dispatched",
  }, pair, { provider_selection: providerSelectionOutput(providerSelection),
    provider_attempts: 0, dispatch_state: "blocked_before_dispatch",
    provider_results: blockedProviderResults.map((item) => publicProviderResult({
      ...item, status: "failed",
    }, undefined, pair)),
  });
  const minimum = SIMPLE_REVIEW_QUORUM;
  let selectedIdentities = providerSelection.provider_identities ?? null;
  let selectedModels = providerSelection.provider_models ?? null;
  let selectedSet = new Set(selectedProviders);
  let eligibleSet = new Set(providerSelection.eligible_profiles ?? selectedProviders);
  let bundle;
  try {
    bundle = typeof dependencies.buildBundle === "function"
      ? dependencies.buildBundle(trusted.attachmentRoot, reviewInput)
      : buildBundle(trusted.attachmentRoot, reviewInput);
    if (!bundle || typeof bundle !== "object" || typeof bundle.materialId !== "string"
        || typeof bundle.bundleRoot !== "string" || typeof bundle.dispose !== "function") {
      throw new TypeError("prepared review bundle is invalid");
    }
  } catch (error) {
    // A refusal that happens while preparing the packet never reached a
    // provider. Report that boundary exactly, so an unresolved material ref
    // cannot be recorded as "dispatched" and later read as a provider failure.
    const beforeDispatch = error?.code === "MATERIAL_MISSING" || error?.code === "MATERIAL_INCOMPLETE";
    return unavailableResult(reviewInput, normalizeProviderError(error), pair, {
      minimum_heterologous: minimum,
      provider_selection: providerSelectionOutput(providerSelection),
      ...(beforeDispatch ? { dispatch_state: "blocked_before_dispatch", provider_attempts: 0 } : {}),
    });
  }
  try {
    let subset;
    try{subset=await validateReviewSupplement(input,{providers:selectedProviders,materialId:bundle.materialId,taskId:dependencies.taskId,readRecord:dependencies.readSupplementRecord});}
    catch(error){return blockedPreflight(input,"ROUTE_UNAVAILABLE",error.message,error.diagnostic,pair,{material_id:bundle.materialId});}
    if(subset.length!==selectedProviders.length || input.only_providers!==undefined){
      const set=new Set(subset),filterMap=map=>map?Object.fromEntries(Object.entries(map).filter(([key])=>set.has(key))):map;
      providerSelection={...providerSelection,providers:subset,provider_identities:filterMap(providerSelection.provider_identities),provider_models:filterMap(providerSelection.provider_models),...(providerSelection.eligible_profiles?{eligible_profiles:providerSelection.eligible_profiles.filter(p=>set.has(p))}:{})};
      selectedProviders=subset;dispatchProviders=dispatchProviders.filter(p=>set.has(p));selectedIdentities=providerSelection.provider_identities??null;selectedModels=providerSelection.provider_models??null;selectedSet=set;eligibleSet=new Set(providerSelection.eligible_profiles??subset);
    }
    const client = nativeClient;
    const prompt = promptForPair(pair, canonicalInput);
    let group;
    let reviewCancellation = null;
    if (typeof client.startManaged === "function") {
      const requestId = managedRequestId(input, {
        materialId: bundle.materialId,
        providers: dispatchProviders,
        providerIdentities: selectedIdentities,
        minimumHeterologous: minimum,
        reviewMode: route.mode,
        prompt,
      });
      let lifecycle = null;
      try {
        lifecycle = await client.startManaged({
          requestId, providers: dispatchProviders, materials: bundle, prompt,
          minimumHeterologous: minimum,
          reviewMode: route.mode,
          reviewFlow: canonicalInput.review_flow ?? canonicalInput.reviewFlow ?? null,
          surface: canonicalInput.surface ?? (canonicalInput.stage === "build-code" ? "code" : "document"),
          nativePacketFallback: dependencies.nativePacketFallback === true,
          ...(signal === null ? {} : { signal }),
        });
        if (lifecycle.state !== "terminal") {
          const consumeTerminal = dependencies.onManagedTerminal
            ?? ((value) => waitForManagedTerminal(value, dependencies));
          const terminal = await consumeTerminal({
            lifecycle, client, requestId, providers: dispatchProviders,
            materials: bundle, prompt, reviewMode: route.mode,
          });
          reviewCancellation = terminal?.review_cancellation ?? null;
          lifecycle = terminal?.state ? terminal : { ...lifecycle, state: "terminal", group: terminal };
        }
        if (lifecycle?.state !== "terminal") throw Object.assign(new Error("managed review terminal event is invalid"), { code: "PROTOCOL_INCOMPATIBLE" });
        group = normalizeManagedGroup(lifecycle, selectedIdentities, selectedModels, pair);
      } catch (error) {
        if (error?.code === "REVIEW_SOURCE_DRIFT"
            && lifecycle?.runtime_id
            && typeof client.cancelManaged === "function") {
          try {
            await client.cancelManaged({
              runtimeId: lifecycle.runtime_id,
              requestId,
              providers: dispatchProviders,
              materials: bundle,
            });
          } catch (cancelError) {
            if (error && typeof error === "object") {
            const normalizedCancelError = normalizeProviderError(cancelError);
            error.message = `${error.message}; broker cancellation failed: ${normalizedCancelError.code} (${normalizedCancelError.message})`;
            error.cause_code ??= normalizedCancelError.code;
            error.cancel_error = normalizedCancelError;
            }
          }
        }
        const observation = error?.managed_observation;
        const source = observation?.group?.providers ?? observation?.providers ?? lifecycle?.group?.providers ?? lifecycle?.providers;
        const preserved = await preservedObservedFacts(source, { bundle, dependencies, pair, selectedIdentities, selectedModels,
          requiredLenses: (reviewUnitFromInput(canonicalInput) ? null : reviewLensRequirement(canonicalInput.stage, canonicalInput.review_track)),
          authenticated: observation?.material_id === bundle.materialId && observation?.request_id === requestId
            && observation?.runtime_id === lifecycle?.runtime_id });
        return unavailableResult(input, normalizeProviderError(error), pair, {
          ...(await captureBrokerFailure(error, dependencies, pair)),
          // A transmitted request whose reply could not be parsed is neither
          // "dispatched" nor "blocked_before_dispatch"; keep the transport's own
          // classification when it reported one.
          dispatch_state: observation?.dispatch_state ?? (lifecycle ? "dispatched" : brokerFailureDispatchState(error)),
          request_id: requestId,
          runtime_id: lifecycle?.runtime_id ?? observation?.runtime_id ?? null,
          minimum_heterologous: minimum,
          provider_selection: providerSelectionOutput(providerSelection),
          ...preserved,
          material_id: bundle.materialId,
        });
      }
    } else {
      try {
        group = await client.runGroup({
          providers: dispatchProviders,
          materials: bundle,
          prompt,
          minimumHeterologous: minimum,
          reviewMode: route.mode,
          // The managed and unmanaged transports must expose the same provider
          // contract: a direction review is one request carrying its ordered
          // reconstruct -> reveal -> challenge flow. Omitting it here would let
          // the unmanaged path silently downgrade the governed flow.
          reviewFlow: canonicalInput.review_flow ?? canonicalInput.reviewFlow ?? null,
          surface: canonicalInput.surface ?? (canonicalInput.stage === "build-code" ? "code" : "document"),
          nativePacketFallback: dependencies.nativePacketFallback === true,
          strictProtocol: true,
          ...pairFields(pair),
          ...(signal === null ? {} : { signal }),
        });
      } catch (error) {
        return unavailableResult(input, normalizeProviderError(error), pair, {
          ...(await captureBrokerFailure(error, dependencies, pair)),
          // The provider client was called. Preserve that transport boundary so
          // an external input-limit response cannot be mistaken for the
          // retired local byte-cap preflight.
          dispatch_state: brokerFailureDispatchState(error),
          material_id: bundle.materialId,
          minimum_heterologous: minimum,
          provider_selection: providerSelectionOutput(providerSelection),
        });
      }
    }
    const brokerMaterialIds = ["material_id", "materialId"]
      .filter((key) => Object.prototype.hasOwnProperty.call(group ?? {}, key))
      .map((key) => group[key]);
    if (brokerMaterialIds.some((materialId) => materialId !== bundle.materialId)) {
      const preserved = await preservedObservedFacts(group?.providers, { bundle, dependencies, pair, selectedIdentities, selectedModels,
        requiredLenses: (reviewUnitFromInput(canonicalInput) ? null : reviewLensRequirement(canonicalInput.stage, canonicalInput.review_track)) });
      return unavailableResult(canonicalInput, {
        code: "REVIEW_MATERIAL_IDENTITY_MISMATCH",
        message: "broker material identity does not match the submitted review bundle",
      }, pair, {
        ...preserved, material_id: bundle.materialId,
        runtime_id: group?.runtimeId ?? group?.runtime_id ?? null,
        outcome: group?.outcome ?? "unavailable",
        minimum_heterologous: minimum,
        provider_selection: providerSelectionOutput(providerSelection),
      });
    }
    const findings = [];
    const discardedFacts = [];
    const semanticModels = new Set();
    const receivedProviders = Array.isArray(group?.providers) ? group.providers : [];
    if (typeof dependencies.onProviderOutput === "function") {
      for (const item of receivedProviders) if (item) {
        const provider = item.provider ?? item.identity?.provider;
        // A settled callback may already have saved these originals. Reuse its
        // ref/hash pair instead of writing the same bytes a second time.
        if (typeof item.raw_output_ref === "string" && item.raw_output_ref.trim() !== "") continue;
        const originals = Array.isArray(item.raw_outputs) && item.raw_outputs.length ? item.raw_outputs
          : Buffer.isBuffer(item.raw_output?.stdout) && Buffer.isBuffer(item.raw_output?.stderr) ? [item.raw_output] : [];
        if (originals.length) {
          const refs = [];
          for (const original of originals) for (const stream of ["stdout", "stderr"]) {
            if (!Buffer.isBuffer(original[stream])) throw new TypeError("native provider original stream must be bytes");
            const ref = await dependencies.onProviderOutput({ provider, role: pair?.role ?? null, channel: original.step ? `${original.step}-${stream}` : stream, output: original[stream] });
            if (typeof ref === "string" && ref.trim() !== "") {
              if (refs.length === 0) item.raw_output_sha256 = hash(original[stream]);
              refs.push(ref);
            }
          }
          item.raw_output_ref = refs[0] ?? null;
          item.evidence_refs = refs;
        } else if (typeof item.output === "string") {
          const ref = await dependencies.onProviderOutput({ provider, role: pair?.role ?? null, output: item.output });
          if (typeof ref === "string" && ref.trim() !== "") {
            item.raw_output_ref = ref;
            item.raw_output_sha256 = hash(Buffer.from(item.output));
          }
        }
      }
    }
    const seenProviders = new Set();
    const requiredLenses = (reviewUnitFromInput(canonicalInput) ? null : reviewLensRequirement(canonicalInput.stage, canonicalInput.review_track));
    const providers = receivedProviders.map((rawItem) => {
      const item = rawItem && typeof rawItem === "object"
        ? { ...rawItem, provider: rawItem.provider ?? rawItem.identity?.provider }
        : rawItem;
      const provider = item?.provider;
      const expectedIdentity = selectedIdentities && typeof selectedIdentities === "object"
        ? selectedIdentities[provider] : null;
      const expectedModel = selectedModels?.[provider];
      const identity = item?.identity;
      const identityValid = typeof provider === "string" && selectedSet.has(provider)
        && !seenProviders.has(provider)
        && identity && typeof identity === "object" && identity.provider === provider
        && (identity.adapter === undefined || identity.adapter === providerAdapter(provider))
        && (!selectedIdentities || (expectedIdentity && typeof expectedIdentity === "object"
          && typeof expectedIdentity.source_id === "string" && expectedIdentity.source_id.trim() !== ""
          && typeof expectedIdentity.config_id === "string" && expectedIdentity.config_id.trim() !== ""
          && identity.config_id === expectedIdentity.config_id
          && identity.source_id === expectedIdentity.source_id))
        && (!selectedModels || (item.status !== "completed"
          ? true
          : typeof identity.model === "string" && identity.model === expectedModel));
      seenProviders.add(provider);
      if (!identityValid) {
        // Identity degradation is a member-level fact, not a replacement for
        // the broker's failure reason. Keep the broker's original machine
        // code (e.g. PUBLIC_RESULT_INVALID when the provider output exposed a
        // private host path) and only annotate that the member identity was
        // degraded; do not hide the real cause behind PROVIDER_IDENTITY_INVALID.
        const degraded = publicProviderResult(item, undefined, pair);
        return {
          ...degraded,
          status: "failed",
          identity_degraded: true,
          error: {
            code: item.error?.code ?? "PROVIDER_IDENTITY_INVALID",
            message: "provider result is not bound to the trusted review selection; broker member identity was degraded: "
              + (degraded.error?.message ?? "identity mismatch"),
          },
        };
      }
      if (item.status === "completed" && item.error === null) {
        if (typeof item.output !== "string" || item.output.trim() === "") {
          return {
            ...publicProviderResult(item, undefined, pair), status: "failed", parse_outcome: "empty_output",
            error: { code: "OUTPUT_INVALID", message: "provider completed without a findings output" },
          };
        }
        let parsed;
        try {
          parsed = parseReviewerOutput(item.output, { requireEvidence: true, lensPolicy: requiredLenses ? "strict" : "ignore" });
        } catch (error) {
          const parseError = typeof error?.parse_error === "string" && error.parse_error.trim() !== ""
            ? error.parse_error
            : "provider output candidate is invalid";
          return {
            ...publicProviderResult(item, undefined, pair),
            status: "failed",
            parse_outcome: "invalid",
            error: {
              code: "OUTPUT_INVALID",
              message: "provider output is not valid findings JSON",
              parse_error: redactHostPaths(parseError),
            },
          };
        }
        const lensFailure = lensContractFailure(parsed.findings, requiredLenses);
        if (lensFailure) {
          return {
            ...publicProviderResult(item, undefined, pair),
            status: "failed",
            parse_outcome: "invalid",
            error: lensFailure,
          };
        }
        const providerDiscardedFacts = [...(parsed.discarded_facts ?? [])];
        discardedFacts.push(...providerDiscardedFacts);
        const evidenceAnchors = evidenceAnchorValidity(bundle.bundleRoot, parsed.findings, bundle.deliveryManifest);
        const anchoredFindings = parsed.findings.filter((_finding, index) => evidenceAnchors[index]);
        const anchoredEvidence = evidenceAnchors.filter(Boolean);
        parsed.findings.forEach((finding, index) => {
          if (evidenceAnchors[index]) return;
          const discarded = {
            fact_kind: "unanchored_finding_dropped",
            finding_excerpt: JSON.stringify({ path: finding.path ?? null, line: finding.line ?? null, issue: finding.issue ?? null }),
            reason: "evidence_anchor_invalid",
          };
          providerDiscardedFacts.push(discarded);
          discardedFacts.push(discarded);
        });
        if (eligibleSet.has(item.provider)) semanticModels.add(item.identity.model);
        for (const finding of anchoredFindings) findings.push({ ...finding, provider: item.provider });
        const entries = providerMaterialEntries({ ...canonicalInput, materials: canonicalInput.materials });
        const sourceKeyByProviderKey = new Map(entries.map(([key]) => [key, key]));
        if (reviewActivationCohort(canonicalInput) === "post" && !reviewUnitFromInput(canonicalInput)) {
          for (const path of Object.keys(canonicalInput.materials.phase_authorities)) {
            sourceKeyByProviderKey.set(`phase_authority:${path}`, "phase_authorities");
          }
        }
        const read = [...new Set(entries.flatMap(([key, value], index) => {
          const sourceKey = sourceKeyByProviderKey.get(key);
          return Object.hasOwn(input.materials, sourceKey) && anchoredFindings.some(finding =>
            finding.path === providerMaterialPath(key, index, value)) ? [sourceKey] : [];
        }))];
        const providerResult = { ...publicProviderResult({ ...item, parse_outcome: "ok" }, anchoredEvidence, pair),
          material_coverage: { provider: item.provider, read, unread: [],
            undetermined: Object.keys(input.materials).filter(key => !read.includes(key)) } };
        return providerDiscardedFacts.length > 0
          ? { ...providerResult, discarded_facts: providerDiscardedFacts }
          : providerResult;
      }
      return publicProviderResult(item, undefined, pair);
    });
    // A broker may finish a partial group without emitting a member for every
    // selected provider. Make that omission an explicit failed provider fact;
    // never let a clean-looking result hide an unobserved selected route.
    for (const provider of dispatchProviders) {
      if (seenProviders.has(provider)) continue;
      const expectedIdentity = selectedIdentities && typeof selectedIdentities === "object"
        ? selectedIdentities[provider] : null;
      providers.push(publicProviderResult({
        provider,
        status: "failed",
        identity: { provider, ...(expectedIdentity && typeof expectedIdentity === "object" ? expectedIdentity : {}) },
        error: { code: "PROVIDER_RESULT_MISSING", message: "trusted review route omitted a selected provider result" },
      }, undefined, pair));
    }
    for (const item of blockedProviderResults) {
      const sourceError = item.error && typeof item.error === "object" ? item.error : {};
      const blocked = publicProviderResult({
        ...item,
        status: "failed",
        error: {
          code: ["PROVIDER_PACKET_BOUNDARY_UNAVAILABLE", "NATIVE_DIRECTION_VISIBILITY_UNAVAILABLE"].includes(sourceError.code)
            ? sourceError.code : "PROVIDER_HEALTH_FAILED",
          message: sourceError.message ?? "provider preflight failed",
          ...(typeof sourceError.code === "string" && sourceError.code.trim() !== ""
            ? { cause_code: sourceError.code }
            : {}),
        },
        identity: item.identity ?? null,
        timing: item.timing ?? null,
        usage: item.usage ?? null,
      }, undefined, pair);
      if (item.error?.diagnostic && blocked.error) {
        blocked.error = { ...blocked.error, diagnostic: item.error.diagnostic };
      }
      providers.push(blocked);
    }
    // A broker member without a provider identity cannot be bound to any
    // trusted selection. Do not expose an extra `unknown` member that the
    // canonical recorder must reject as a selection mismatch. Preserve the
    // route selection and the broker/runtime identity as an unavailable fact;
    // the recorder can then persist the failed round without inventing a
    // provider binding.
    const providerNames = providers.map((item) => item?.provider);
    if (providerNames.some((provider) => !selectedSet.has(provider))
        || new Set(providerNames).size !== providerNames.length
        || providerNames.length !== selectedProviders.length) {
      const preserved = await preservedObservedFacts(receivedProviders, { bundle, dependencies, pair, selectedIdentities, selectedModels,
        requiredLenses: (reviewUnitFromInput(canonicalInput) ? null : reviewLensRequirement(canonicalInput.stage, canonicalInput.review_track)) });
      return unavailableResult(input, {
        code: "PROVIDER_RESULT_INVALID",
        message: "broker provider results could not be bound uniquely to the trusted review selection",
      }, pair, {
        ...preserved, material_id: bundle.materialId,
        minimum_heterologous: minimum,
        runtime_id: group.runtimeId,
        outcome: group.outcome,
        provider_selection: providerSelectionOutput(providerSelection),
      });
    }
    const available = semanticModels.size >= minimum;
    const hasSemanticResult = providers.some(item => item.status === "completed" && item.parse_outcome === "ok");
    const complete = available && reviewCancellation === null && providers.every(item => item.status === "completed" && item.parse_outcome === "ok");
    for (const item of providers) {
      if (item.material_coverage) continue;
      const keys = Object.keys(input.materials);
      const blocked = ["PROVIDER_PACKET_BOUNDARY_UNAVAILABLE", "NATIVE_DIRECTION_VISIBILITY_UNAVAILABLE", "PROVIDER_HEALTH_FAILED"].includes(item.error?.code);
      item.material_coverage = { provider: item.provider, read: [], unread: blocked ? keys : [], undetermined: blocked ? [] : keys };
    }
    const observedMaterialId = brokerMaterialIds[0] ?? bundle.materialId;
    const baseResult = {
      status: complete ? "available" : hasSemanticResult ? "available-with-failures" : "unavailable",
      stage: input.stage,
      ...reviewSubjectFields(input),
      review_track: reviewTrack,
      review_kind: reviewKind,
      material_id: observedMaterialId,
      ...pairFields(pair),
      dispatch_state: group.transport === "codex-native" && semanticModels.size === 0 && group.dispatch_state === "dispatched" ? "sent_unparsed" : group.dispatch_state ?? "dispatched",
      provider_attempts: dispatchProviders.length,
      runtime_id: group.runtimeId,
      outcome: group.outcome,
      ...authenticatedEvidenceFields(input),
      ...(group.transport_timeout ? { transport_timeout: group.transport_timeout } : {}),
      ...(Object.hasOwn(group, "initial_result_ref") ? { initial_result_ref: group.initial_result_ref } : {}),
      ...(group.publication ? { publication: group.publication } : {}),
      minimum_heterologous: minimum,
      provider_selection: providerSelectionOutput(providerSelection),
      provider_results: providers,
      findings,
      ...((materialDiscardedFacts.length > 0 || discardedFacts.length > 0)
        ? { discarded_facts: [...materialDiscardedFacts, ...discardedFacts] }
        : {}),
      ...(reviewCancellation !== null
        ? { error: reviewCancellation }
        : available ? {} : { error: unavailableReason(providers) }),
    };
    if (!Array.isArray(group.supplements) || group.supplements.length === 0) {
      return { ...baseResult, ...(Array.isArray(group.supplements) ? { supplements: group.supplements } : {}) };
    }
    try {
      const supplements = group.supplements.map((supplement) => bindReviewSupplementToSelection(supplement, {
        selectedSet, selectedIdentities, selectedModels, bundleRoot: bundle.bundleRoot,
        deliveryManifest: bundle.deliveryManifest,
        lensPolicy: (reviewUnitFromInput(canonicalInput) ? null : reviewLensRequirement(canonicalInput.stage, canonicalInput.review_track)) ? "strict" : "ignore",
      }));
      return supplements.reduce((current, supplement) => registerReviewSupplement(current, supplement), {
        ...baseResult,
        supplements: [],
      });
    } catch (error) {
      return unavailableResult(input, normalizeProviderError(error), pair, {
        dispatch_state: "dispatched",
        minimum_heterologous: minimum,
        runtime_id: group.runtimeId,
        outcome: group.outcome,
        provider_selection: providerSelectionOutput(providerSelection),
        provider_results: providers,
        findings,
        material_id: bundle.materialId,
      });
    }
  } finally {
    bundle.dispose();
  }
  })();
  return result;
}

function isPairedMakeDecisionInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const track = input.review_track ?? input.reviewTrack ?? null;
  const reviewKind = input.review_kind ?? input.reviewKind ?? null;
  return input.stage === "make-decision"
    && track === "direction"
    && reviewKind === null
    && input.pair_id === undefined && input.pairId === undefined
    && input.role === undefined;
}

function pairResultIncomplete(result, materialId) {
  return result.status !== "available"
    || result.outcome !== "completed"
    || result.provider_results.some((provider) => provider.status !== "completed");
}

function uniquePairFindings(roleResults) {
  const findings = new Map();
  for (const result of roleResults) {
    for (const finding of result.findings) {
      // The attention angle is part of the claim identity. Two roles that flag
      // equal anchors and issue text under different lenses are different
      // findings and keep their own source; same-lens contributions merge with
      // every role and provider retained.
      const key = `${finding.path}\u0000${finding.line ?? ""}\u0000${finding.issue}\u0000${finding.lens ?? ""}`;
      const existing = findings.get(key);
      if (existing) {
        existing.providers = [...new Set([...(existing.providers ?? [existing.provider]), finding.provider])].sort();
      } else {
        // pair_id and providers stay for provenance; the lane label is not part
        // of a finding, because both lanes answer the same questions.
        findings.set(key, {
          ...finding, pair_id: result.pair_id, providers: [finding.provider],
        });
      }
    }
  }
  return [...findings.values()];
}

function combinePairedResults(input, pairId, roleResults) {
  if (roleResults.length === 0) throw new TypeError("paired review requires at least one role result");
  const byRole = Object.fromEntries(roleResults.map((result) => [result.role, result]));
  const red = byRole.red;
  const blue = byRole.blue;
  const materialIds = Object.fromEntries(roleResults.map((result) => [result.role, result.material_id]));
  const materialValues = roleResults.map((result) => result.material_id).filter((value) => typeof value === "string");
  const materialConsistent = true; // Independent role packets are transport facts, not a shared advancement identity.
  const expectedMaterialId = materialConsistent ? (materialValues[0] ?? null) : null;
  const incomplete = Object.fromEntries(roleResults.map((result) => [result.role, pairResultIncomplete(result, expectedMaterialId)]));
  const anyAvailable = roleResults.some((result) => ["available", "available-with-failures"].includes(result.status));
  const anyIncomplete = Object.values(incomplete).some(Boolean);
  const allIncomplete = roleResults.every((result) => incomplete[result.role]);
  const status = !anyAvailable ? "unavailable" : (anyIncomplete ? "available-with-failures" : "available");
  const materialStatus = materialConsistent ? "consistent" : "partial";
  // FR-C4-004: the dispatch state belongs to the aggregate result itself, not
  // only to each role record. The pair was blocked before dispatch only when
  // every role was; otherwise at least one role reached the provider.
  const allReused = roleResults.every((result) => result?.dispatch_state === "reused");
  // Older managed group adapters omit dispatch_state after a provider call.
  // Their presence is still evidence that dispatch was attempted; only an
  // explicit blocked_before_dispatch state proves that no role reached a
  // provider.
  const anyDispatched = roleResults.some((result) => result?.dispatch_state === "dispatched"
    || result?.dispatch_state === undefined);
  const dispatchState = allReused
    ? "reused"
    : anyDispatched
      ? "dispatched"
      : "blocked_before_dispatch";
  return {
    status,
    dispatch_state: dispatchState,
    stage: input.stage,
    ...reviewSubjectFields(input),
    review_track: input.review_track ?? input.reviewTrack ?? null,
    review_kind: null,
    pair_id: pairId,
    material_id: expectedMaterialId,
    ...(red?.authenticated_evidence_sha256
      ? {
          authenticated_evidence: red.authenticated_evidence,
          authenticated_evidence_sha256: red.authenticated_evidence_sha256,
        }
      : {}),
    material_ids: materialIds,
    pair_status: status === "available" ? "complete" : "partial",
    runtime_id: null,
    outcome: status === "available" ? "completed" : "partial",
    // Policies and selections belong to each role_result; there is no
    // authenticated shared minimum or selection for a flattened pair.
    provider_results: [...roleResults.flatMap((result) => result.provider_results).reduce((members, item) => {
      const previous = members.get(item.provider);
      const semantic = value => value?.status === "completed" && value.parse_outcome === "ok" && value.identity_authenticated !== false;
      const selected = !previous || (semantic(item) && !semantic(previous)) ? item : previous;
      const siblings = roleResults.flatMap(result=>result.provider_results).filter(value=>value.provider === item.provider);
      const keys = Object.keys(input.materials);
      const read = keys.filter(key=>siblings.some(value=>semantic(value) && value.material_coverage?.provider === item.provider && value.material_coverage.read?.includes(key)));
      const unread = keys.filter(key=>!read.includes(key) && siblings.every(value=>value.material_coverage?.provider === item.provider && value.material_coverage.unread?.includes(key)));
      members.set(item.provider, {...selected,material_coverage:{provider:item.provider,read,unread,undetermined:keys.filter(key=>!read.includes(key)&&!unread.includes(key))}});
      return members;
    }, new Map()).values()],
    findings: uniquePairFindings(roleResults),
    role_results: { red, blue },
    ...(incomplete.red ? { red_incomplete: true } : {}),
    ...(incomplete.blue ? { blue_incomplete: true } : {}),
    ...(allIncomplete && materialConsistent ? { error: { ...(red.error ?? blue.error ?? { code: "REVIEW_NO_SEMANTIC_RESULT" }), message: uniquePairFindings(roleResults).length > 0 ? `paired review is incomplete; ${uniquePairFindings(roleResults).length} findings remain available` : (red.error ?? blue.error)?.message ?? "neither paired review produced a semantic result" } } : {}),
  };
}

export async function runSimpleReview(input, dependencies = {}) {
  // A zero/negative bound would silently restore the unbounded wait this host
  // budget exists to prevent, so refuse it before any dispatch is attempted.
  for (const [name, value] of [
    ["managedProviderTimeoutMs", dependencies.managedProviderTimeoutMs],
    ["managedTotalBudgetMs", dependencies.managedTotalBudgetMs],
  ]) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value < 1)) {
      throw new TypeError(`${name} must be a positive safe integer`);
    }
  }
  try { if (input) validateBuildPlanRequest(input); }
  catch (error) {
    return blockedPreflight(input, error.code ?? "MATERIAL_INCOMPLETE", error.message,
      preflightDiagnostic({ field: "materials", expected: "complete inline build-plan request", actual: "missing, unresolved or out of bounds", nextAction: "supply accepted decisions and complete current material through the existing public ref owner" }), null, { material_id: null });
  }
  if (input && reviewUnitFromInput(input)) {
    const unit = reviewUnitFromInput(input);
    if (unit.rule.source_bundle === "diff") return blockedPreflight(input,"ROUTE_UNAVAILABLE","run-phase requires the existing code review owner and OCR/tier executor",preflightDiagnostic({field:"unit",expected:"code review executor",actual:"document runner",nextAction:"invoke the existing public code review owner"}),null,{material_id:null});
    // Unit identity controls this branch; caller role/pair/legacy cannot fan it out.
    const { pair_id, pairId, role, ...single } = input;
    return runSimpleReviewSingle({ ...single, surface: unit.surface }, dependencies, null);
  }
  const pairedBuildPlan = input?.stage === "build-plan" && reviewActivationCohort(input) === "post"
    && input.legacy !== true && !Object.hasOwn(input, "request_version")
    && input.pair_id === undefined && input.pairId === undefined && input.role === undefined;
  if (!pairedBuildPlan && !isPairedMakeDecisionInput(input)) {
    const pair = input?.pair_id && input?.role ? { pair_id: input.pair_id, role: input.role } : null;
    return runSimpleReviewSingle(input, dependencies, pair);
  }
  const pairId = dependencies.pairId ?? dependencies.pair_id ?? randomUUID();
  const roleResults = await Promise.all(["red", "blue"].map((role) => runSimpleReviewSingle(
    pairedBuildPlan ? { ...input, role } : input,
    dependencies,
    { pair_id: pairId, role },
  )));
  return combinePairedResults(input, pairId, roleResults);
}
