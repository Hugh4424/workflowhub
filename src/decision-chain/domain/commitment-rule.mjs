// Domain layer of the decision-chain module: the one pure judgment for a
// 承诺 line and the five-element contract that declares it. This file is the
// contract's only home. Zero imports is a contract: resolving a path and
// reading bytes belong to the usecase and its port; this layer never reads,
// writes or looks at the environment.
const COMMITMENT_STATES = Object.freeze({ 必须: "require", 允许: "permit", 本次不做: "reject" });
const COMMITMENT_STATE_NAMES = Object.freeze(Object.keys(COMMITMENT_STATES));
const COMMITMENT_PENDING = "待定";
const COMMITMENT_PENDING_PARTS = Object.freeze(["未答", "负责人", "恢复条件"]);
// Exactly one index pointer, nothing else, after the full quote.
const COMMITMENT_POINTER = /^[A-Z][A-Z0-9]*-\d+$/;
const TONE_GRADES = Object.freeze(["permit", "require", "recommend", "reject"]);
// The repository's requirement index may spell 语气 in Chinese; the four words
// name the same grades, so the comparison is on grades, never on glyphs.
const TONE_SPELLINGS = new Map([["要求", "require"], ["允许", "permit"], ["建议", "recommend"], ["拒绝", "reject"]]);

const CONTRACT_IDENTITY = Object.freeze({
  subject: "decision-log-commitment-original-line",
  caller: "tools/cli/check-decision-log-chain.mjs#commitmentWarnings",
});

export const DECISION_CHAIN_CONTRACT = Object.freeze({
  identity: Object.freeze({
    subject: CONTRACT_IDENTITY.subject,
    boundary: "pure judgment only; resolving a path and reading bytes belong to the usecase and its port",
    module_url: import.meta.url,
    caller: CONTRACT_IDENTITY.caller,
  }),
  shape: Object.freeze({
    segments: "string[] split on ｜ and trimmed: [state, quote, pointer, ...rest]",
    judgment: "{ kind: 'pending'|'state_undeclared'|'unsourced'|'commitment', state, quote, pointer, problems, expectedTone }",
    line: "{ status: 'observed', text } | { status: 'self_reference' } | { status: 'derived' } | { status: 'unreadable', code, message }",
  }),
  semantics: Object.freeze({
    states: COMMITMENT_STATES,
    pending: "待定 names the unanswered question plus 未答、负责人、恢复条件; an empty slot is not a question",
    pointer: "exactly one index pointer after the full quote, nothing else",
    quote: "the observed slice equals the whole original line; one leading list marker or one backticked span is allowed; an observed empty text still has to pass this judgment",
    tone: "state and original tone must name the same grade; a commitment may neither raise nor weaken it",
  }),
  exceptions: Object.freeze(["INVALID_SOURCE_REFERENCE", "ASYNC_SOURCE_RESOLVE", "ASYNC_SOURCE_READ", "NO_SOURCE_TEXT", "READ_FAILED"]),
});

function normalizeQuote(value) {
  // Keep literal *, backticks and command syntax; only normalize whitespace.
  return String(value).replace(/\s+/g, " ").trim();
}

function stripLeadingMarker(value) {
  // Only one leading list number/bullet is removed: 3. / 3、 / 3) / 3） /
  // （3） / (3) / - / * / +. Parenthesized numbers inside the reply stay.
  return value.replace(/^\s*(?:[-*+]\s+|\d+\s*[.、)）](?!\d)\s*|[（(]\d+[）)]\s*)/, "");
}

// Split the 承诺 line in the frozen order: state word, 待定 parts or pointer,
// then the quote. This function never touches an index row or a file.
export function judgeCommitmentSegments(segments) {
  if (!Array.isArray(segments)) {
    throw new TypeError("DECISION_CHAIN_SEGMENTS_INVALID: segments must be an array");
  }
  const parts = segments.map((part) => String(part).trim());
  const [state = "", quote = "", pointer = "", ...rest] = parts;
  if (state === COMMITMENT_PENDING) {
    const tail = parts.slice(2).join("｜");
    const missing = COMMITMENT_PENDING_PARTS.filter((label) => !new RegExp(`${label}[\\t ]*[:：]`).test(tail));
    const problems = [];
    // 待定 names the question still open; an empty slot is not a question.
    if (!parts[1]) problems.push("names no unanswered question");
    if (parts.length < 3) problems.push("has no 未答/负责人/恢复条件 part");
    else if (missing.length) problems.push(`is missing ${missing.join("、")}`);
    return { kind: "pending", state, quote, pointer, problems };
  }
  if (!COMMITMENT_STATE_NAMES.includes(state)) {
    return { kind: "state_undeclared", state, quote, pointer };
  }
  if (!COMMITMENT_POINTER.test(pointer) || rest.length) {
    return { kind: "unsourced", state, quote, pointer };
  }
  return { kind: "commitment", state, quote, pointer, expectedTone: COMMITMENT_STATES[state] };
}

// 答复原文 must be the reply payload of the cited line, not a fragment of it.
// Accepted payloads: the whole line (a leading list number/bullet is allowed),
// or one backticked span on that line.
export function judgeQuoteMatch(observed, quote) {
  const normalized = normalizeQuote(quote);
  if (!normalized) return false;
  if (normalizeQuote(observed) === normalized) return true;
  if (normalizeQuote(stripLeadingMarker(observed)) === normalized) return true;
  for (const match of String(observed).matchAll(/`([^`]+)`/g)) {
    if (normalizeQuote(match[1]) === normalized) return true;
  }
  return false;
}

// A commitment may neither raise nor weaken the original reply's strength.
export function judgeTone(state, originalTone) {
  const expected = COMMITMENT_STATE_NAMES.includes(state) ? COMMITMENT_STATES[state] : null;
  if (expected === null) return { ok: false, reason: "unknown_state", expected: null, tone: null };
  // Map.get keeps inherited keys (`toString`, `constructor`) undeclared instead of
  // reading them off Object.prototype and calling the tone mismatched.
  const tone = TONE_GRADES.includes(originalTone) ? originalTone : (TONE_SPELLINGS.get(originalTone) ?? null);
  if (tone === null) return { ok: false, reason: "undeclared_tone", expected, tone: null };
  if (tone !== expected) return { ok: false, reason: "tone_mismatch", expected, tone };
  return { ok: true, reason: null, expected, tone };
}
