// Domain layer of the capture-settlement module: the one pure judgment for a
// captured output that may be reused, plus the five-element contract that
// declares it. This file is the contract's only home; the old path
// `runtime/interface/output-reuse.mjs` is a re-export bucket.
//
// Zero imports is a contract: callers own files, paths, receipts, disposition
// text and the write port. This layer never reads or writes anything.
const INVOCATION_FIELDS = Object.freeze([
  "argv", "cwd", "exit_code", "signal", "timed_out", "cancelled", "truncated", "error",
]);

const CONTRACT_IDENTITY = Object.freeze({
  subject: "captured-output-reuse-settlement",
  caller: "tools/cli/stage-runtime.mjs#captureOutputSettlement",
});
const INPUT_TYPE_WORDS = Object.freeze(["plain-object", "non-empty-string", "Uint8Array"]);
// Fallback for a contract that lost its own code: the contract itself cannot
// supply one after it is malformed. Owner: runtime/interface owner; trigger:
// exceptions.invalidInput missing or empty; reverse case: the empty-code
// conflict copy in ORACLE-CAPTURE-CONTRACT-CONFLICT.
const DEFAULT_INVALID_CODE = "OUTPUT_SETTLEMENT_CONTRACT_INVALID";

function invalid(code, detail) {
  throw new TypeError(`${code}: ${detail}`);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export const CAPTURE_SETTLEMENT_CONTRACT = Object.freeze({
  identity: Object.freeze({
    subject: CONTRACT_IDENTITY.subject,
    boundary: "data-only inner classifier; callers own files, paths, receipts and disposition text",
    module_url: import.meta.url,
    caller: CONTRACT_IDENTITY.caller,
  }),
  shape: Object.freeze({
    input: Object.freeze({
      priorReceipt: "plain-object",
      observedInvocation: "plain-object",
      candidateRef: "non-empty-string",
      previousBytes: "Uint8Array",
      freshBytes: "Uint8Array",
    }),
    result: Object.freeze({
      reused: "{ kind: 'reused', outputRef: string }",
      unknown: "{ kind: 'unknown', reason: string }",
    }),
  }),
  semantics: Object.freeze({
    reused: "candidateRef equals normalized priorReceipt.output_ref and isSameInvocation and isSameBytes",
    unknownNoCandidate: "caller keeps 'deduplication: unknown (no eligible candidate)'; classifier is not called",
    unknownReceiptUnreadable: "caller's receipt/candidate read throws before classification; caller keeps 'deduplication: unknown (<read error>)' and publishes a fresh output",
    reasons: Object.freeze({
      candidateMismatch: "candidate receipt/ref mismatch",
      invocationMismatch: "different invocation outcome",
      bytesMismatch: "bytes differ",
    }),
    failedObservation: "timed_out/cancelled/error makes isSameInvocation false and yields invocationMismatch",
  }),
  exceptions: Object.freeze({
    invalidInput: "OUTPUT_SETTLEMENT_CONTRACT_INVALID",
    predicateCodes: Object.freeze(["OUTPUT_REUSE_INVOCATION_INVALID", "OUTPUT_REUSE_BYTES_INVALID"]),
    callerSurface: "OUTPUT_SETTLEMENT_FAILED",
    handledBy: "caller turns a thrown classifier error into 'deduplication: unknown (...)' and keeps the fresh output",
  }),
  state: Object.freeze({
    writes: false,
    mutatesInputs: false,
    reuseRewritesBytes: false,
    receiptPerRun: true,
    replay: false,
  }),
});

// The contract is its own single source: every load re-checks the declaration
// recursively and refuses a conflicting copy with the code the contract names.
function contractCode(contract) {
  const code = contract?.exceptions?.invalidInput;
  return typeof code === "string" && code.length > 0 ? code : DEFAULT_INVALID_CODE;
}

function assertExactKeys(value, keys, label, code) {
  if (!isRecord(value)) invalid(code, `${label} must be a plain object`);
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    invalid(code, `${label} must have exactly ${expected.join(", ")}; saw ${actual.length ? actual.join(", ") : "none"}`);
  }
}

function nonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

function inputTypeHolds(word, value) {
  if (word === "plain-object") return isRecord(value);
  if (word === "non-empty-string") return nonEmptyString(value);
  if (word === "Uint8Array") return value instanceof Uint8Array;
  return false;
}

function validateCaptureSettlementContract(contract) {
  const code = contractCode(contract);
  assertExactKeys(contract, ["identity", "shape", "semantics", "exceptions", "state"], "contract", code);
  assertExactKeys(contract.identity, ["subject", "boundary", "module_url", "caller"], "identity", code);
  // The fixed identity strings are re-declared here on purpose: a conflicting
  // copy that rewrites the declaration must not also rewrite the expectation.
  if (contract.identity.subject !== "captured-output-reuse-settlement") invalid(code, "identity.subject must stay captured-output-reuse-settlement");
  if (contract.identity.caller !== "tools/cli/stage-runtime.mjs#captureOutputSettlement") invalid(code, "identity.caller must stay tools/cli/stage-runtime.mjs#captureOutputSettlement");
  for (const key of ["boundary", "module_url"]) {
    if (!nonEmptyString(contract.identity[key])) invalid(code, `identity.${key} must be a non-empty string`);
  }
  assertExactKeys(contract.shape, ["input", "result"], "shape", code);
  assertExactKeys(contract.shape.input, ["priorReceipt", "observedInvocation", "candidateRef", "previousBytes", "freshBytes"], "shape.input", code);
  for (const [key, word] of Object.entries(contract.shape.input)) {
    if (!INPUT_TYPE_WORDS.includes(word)) invalid(code, `shape.input.${key} must be one of ${INPUT_TYPE_WORDS.join(", ")}; saw ${String(word)}`);
  }
  assertExactKeys(contract.shape.result, ["reused", "unknown"], "shape.result", code);
  assertExactKeys(contract.semantics, ["reused", "unknownNoCandidate", "unknownReceiptUnreadable", "reasons", "failedObservation"], "semantics", code);
  assertExactKeys(contract.semantics.reasons, ["candidateMismatch", "invocationMismatch", "bytesMismatch"], "semantics.reasons", code);
  for (const key of ["candidateMismatch", "invocationMismatch", "bytesMismatch"]) {
    if (!nonEmptyString(contract.semantics.reasons[key])) invalid(code, `semantics.reasons.${key} must be a non-empty string`);
  }
  assertExactKeys(contract.exceptions, ["invalidInput", "predicateCodes", "callerSurface", "handledBy"], "exceptions", code);
  if (!nonEmptyString(contract.exceptions.invalidInput)) invalid(code, "exceptions.invalidInput must be a non-empty string");
  assertExactKeys(contract.state, ["writes", "mutatesInputs", "reuseRewritesBytes", "receiptPerRun", "replay"], "state", code);
  if (contract.state.replay !== false) invalid(code, "state.replay must stay false");
}

validateCaptureSettlementContract(CAPTURE_SETTLEMENT_CONTRACT);

function assertClassifierInput(input) {
  const contract = CAPTURE_SETTLEMENT_CONTRACT;
  const code = contract.exceptions.invalidInput;
  assertExactKeys(input, Object.keys(contract.shape.input), "classifier input", code);
  for (const [key, word] of Object.entries(contract.shape.input)) {
    if (!inputTypeHolds(word, input[key])) invalid(code, `classifier input.${key} must be ${word}`);
  }
}

export function classifyCaptureOutput(input) {
  assertClassifierInput(input);
  const reasons = CAPTURE_SETTLEMENT_CONTRACT.semantics.reasons;
  if (input.priorReceipt.output_ref !== input.candidateRef) return { kind: "unknown", reason: reasons.candidateMismatch };
  if (!isSameInvocation(input.priorReceipt, input.observedInvocation)) return { kind: "unknown", reason: reasons.invocationMismatch };
  if (!isSameBytes(input.previousBytes, input.freshBytes)) return { kind: "unknown", reason: reasons.bytesMismatch };
  return { kind: "reused", outputRef: input.candidateRef };
}

export function isSameInvocation(previous, observed) {
  if (!isRecord(previous)) invalid("OUTPUT_REUSE_INVOCATION_INVALID", "previous invocation must be a plain object");
  if (!isRecord(observed)) invalid("OUTPUT_REUSE_INVOCATION_INVALID", "observed invocation must be a plain object");
  // A failed, timed out or cancelled run never becomes the reusable original,
  // even when every recorded field happens to equal the previous receipt.
  if (observed.timed_out || observed.cancelled || observed.error) return false;
  return INVOCATION_FIELDS.every((key) => JSON.stringify(previous[key]) === JSON.stringify(observed[key]));
}

export function isSameBytes(left, right) {
  if (!(left instanceof Uint8Array)) invalid("OUTPUT_REUSE_BYTES_INVALID", "left bytes must be a Uint8Array");
  if (!(right instanceof Uint8Array)) invalid("OUTPUT_REUSE_BYTES_INVALID", "right bytes must be a Uint8Array");
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

// Candidate choice is domain judgment too: an explicit caller ref always wins
// over the ref named by the prior receipt; neither present means no candidate.
export function selectCandidateRef({ explicitOutput, priorOutputRef } = {}) {
  return explicitOutput ?? priorOutputRef ?? null;
}
