// Usecase layer of the decision-chain module: the one business action that
// judges a 承诺 line end to end. It owns the frozen order
//   segments -> index row + whole quote + source class -> tone -> ref legality
//   -> resolve/read the cited original -> quote-vs-original
// and returns a semantic outcome. Warning codes, fields, messages and the exit
// code stay in the CLI; this file never formats output, opens files or reads
// the environment.
//
// Early exits are part of the contract: 待定/undeclared state/extra segments
// stop before any index lookup, a bad tone stops before the original is read,
// and an illegal 原件ref is named before a missing reader is reported.
import {
  judgeCommitmentSegments,
  judgeQuoteMatch,
  judgeTone,
} from "../domain/commitment-rule.mjs";
import { assertOriginalSourcePort } from "../ports/original-source-port.mjs";
import { resolveOriginalLine } from "./resolve-original-line.mjs";

// The P1 source contract is owned by the entry (index parsing and the four
// classes live there); this usecase only judges membership. The CLI passes its
// current list, tests may pass a controlled one, and the default is the same
// four classes so an in-process caller cannot silently widen a commitment.
const DEFAULT_SOURCE_GRADES = Object.freeze(["自由手写", "明确选项采纳", "保存转录", "作者推断"]);
const DEFAULT_INFERENCE_GRADE = "作者推断";
const SOURCE_REF = /^(.*?)(?:#L|:)(\d+)(?:-(?:L)?(\d+))?$/;
const normalizeQuote = (value) => String(value).replace(/\s+/g, " ").trim();

const out = (status, extra = {}) => ({ status, ...extra });

// `rows` is the parsed requirement-index map supplied by the caller (the CLI
// owns index parsing and never hands over raw markdown). `port` is the outer
// adapter shaped { resolve, read }; a missing/async port is an outcome, never a
// throw.
export function checkCommitment({ segments = [], rows = null, port = null, identity = {}, sourceGrades = DEFAULT_SOURCE_GRADES, inferenceGrade = DEFAULT_INFERENCE_GRADE } = {}) {
  const judgment = judgeCommitmentSegments(segments);
  // A 待定 line with all three parts is a legal pending declaration, not a
  // warning: the old inline branch only failed when it named problems. Keeping
  // that distinction is part of "same input, same warnings".
  if (judgment.kind === "pending") return out(judgment.problems.length ? "pending" : "pending_complete", { judgment });
  if (judgment.kind === "state_undeclared") return out("state_undeclared", { judgment });
  if (judgment.kind === "unsourced") return out("unsourced", { judgment });
  const { state, quote, pointer } = judgment;
  if (!rows) return out("index_missing", { judgment });
  const row = rows.get(pointer);
  if (!row) return out("row_missing", { judgment });
  const rowQuote = normalizeQuote(row.quote);
  const lineQuote = normalizeQuote(quote);
  if (!rowQuote) return out("reply_empty", { judgment, row });
  if (!lineQuote) return out("line_quote_empty", { judgment, row });
  if (lineQuote !== rowQuote) {
    // A fragment of the reply keeps its own named failure; a different reply is
    // an anchor mismatch. Both stop before tone or any read.
    return out(rowQuote.includes(lineQuote) ? "partial_quote" : "quote_mismatch", { judgment, row });
  }
  if (!sourceGrades.includes(row.grade)) return out("grade_undeclared", { judgment, row });
  if (row.grade === inferenceGrade) return out("inference_as_user", { judgment, row });
  // A commitment may neither raise nor weaken the original tone. This runs
  // before the cited original is touched; a bad tone never causes a read.
  const tone = judgeTone(state, row.tone);
  if (!tone.ok) return out(tone.reason === "tone_mismatch" ? "tone_mismatch" : "tone_undeclared", { judgment, row, tone });
  const rawRef = String(row.ref ?? "").trim();
  const ref = SOURCE_REF.exec(rawRef);
  if (!ref) return out("ref_missing", { judgment, row });
  const start = Number(ref[2]);
  const end = ref[3] === undefined ? start : Number(ref[3]);
  if (!Number.isInteger(start) || start < 1 || !Number.isInteger(end) || end < start) return out("ref_invalid", { judgment, row });
  if (!port) return out("reader_missing", { judgment, row });
  try {
    assertOriginalSourcePort(port);
  } catch {
    return out("reader_async", { judgment, row });
  }
  const line = resolveOriginalLine({ port, ref: rawRef, identity });
  if (line.status === "self_reference") return out("self_reference", { judgment, row, line });
  if (line.status === "derived") return out("derived", { judgment, row, line });
  if (line.status === "unreadable") {
    if (line.code === "ASYNC_SOURCE_READ") return out("read_async", { judgment, row, line });
    if (line.code === "NO_SOURCE_TEXT") return out("read_no_text", { judgment, row, line });
    return out("read_failed", { judgment, row, line });
  }
  if (!judgeQuoteMatch(line.text, row.quote)) return out("quote_not_original", { judgment, row, line });
  return out("ok", { judgment, row, line });
}
