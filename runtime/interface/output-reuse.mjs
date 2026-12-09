// Inner predicates for captured-output reuse. This module is the single inner
// layer for the reuse decision: it only compares data and never reads files.
// The CLI caller owns reading the candidate receipt/bytes and combining both
// predicates; the capture owner uses only `isSameBytes` as its write invariant.
// Zero imports is a contract: the callers, not this module, own I/O and paths.
const INVOCATION_FIELDS = Object.freeze([
  "argv", "cwd", "exit_code", "signal", "timed_out", "cancelled", "truncated", "error",
]);

function invalid(code, detail) {
  throw new TypeError(`${code}: ${detail}`);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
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
