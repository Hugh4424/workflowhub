// Usecase layer of the decision-chain module: one business action — resolve the
// cited original of a 承诺 line, prove it is not the log or the derived index,
// read it synchronously and slice the named line range.
//
// Data comes through the port, judgment about the bytes belongs to the caller
// (the domain's judgeQuoteMatch/judgeTone); this file owns the fixed order
// resolve -> self/derived -> read -> synchronous check -> slice and the four
// named outcomes. It opens no file itself and maps errors without swallowing
// the real code or message.
import { assertOriginalSourcePort } from "../ports/original-source-port.mjs";

// Accepted original-position spellings: path#L7-L7, path#L7, path:7, path:7-9.
const SOURCE_REF = /^(.*?)(?:#L|:)(\d+)(?:-(?:L)?(\d+))?$/;

const unreadable = (code, message) => ({ status: "unreadable", code, message });

function describe(error) {
  const message = typeof error?.message === "string" ? error.message : String(error);
  const code = typeof error?.code === "string" ? error.code : "READ_FAILED";
  return [code, message];
}

export function resolveOriginalLine({ port, ref, identity = {} } = {}) {
  assertOriginalSourcePort(port);
  const raw = String(ref ?? "").trim();
  const match = SOURCE_REF.exec(raw);
  if (!match) return unreadable("INVALID_SOURCE_REFERENCE", `source reference ${JSON.stringify(raw)} has no line position`);
  const start = Number(match[2]);
  const end = match[3] === undefined ? start : Number(match[3]);
  if (!Number.isInteger(start) || start < 1 || !Number.isInteger(end) || end < start) {
    return unreadable("INVALID_SOURCE_REFERENCE", `source reference ${JSON.stringify(raw)} has an invalid line range`);
  }
  // The old CLI swallows a resolve error and lets the read decide: both go
  // through the same locator, so the observable failure is the read's real
  // code/message. Keep that order instead of inventing a resolve-only failure.
  let real = null;
  try {
    real = port.resolve(match[1]);
  } catch {
    real = null;
  }
  // A resolve that returns a promise cannot be compared to the log/index
  // identity path: treating it as "not self" would skip the self/derived guard.
  if (real && typeof real.then === "function") {
    return unreadable("ASYNC_SOURCE_RESOLVE", "the original resolve returned a promise; a commitment needs a synchronous resolve");
  }
  // A pointer back into the decision log or into the derived requirement index
  // is a self-reference: the bytes would match while nothing independent was
  // ever read.
  if (real && identity.log_path && real === identity.log_path) return { status: "self_reference" };
  if (real && identity.index_path && real === identity.index_path) return { status: "derived" };
  let text;
  try {
    text = port.read(match[1]);
  } catch (error) {
    const [code, message] = describe(error);
    return unreadable(code, message);
  }
  if (text && typeof text.then === "function") {
    return unreadable("ASYNC_SOURCE_READ", "the original read returned a promise; a commitment needs a synchronous read");
  }
  if (typeof text !== "string") return unreadable("NO_SOURCE_TEXT", "the original reader returned no text");
  return { status: "observed", text: text.split("\n").slice(start - 1, end).join("\n") };
}
