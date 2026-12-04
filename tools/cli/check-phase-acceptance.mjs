#!/usr/bin/env node
// P7/T019: the末道门禁 reads execution facts, not strings or counts.
//
// Two faces, one reader:
//   --final --ac=<table>   each AC row must be a real receipt this window
//                          (argv / cwd / exit_code / stdout_ref / executed_at),
//                          and the expected AC set comes from
//                          `spec.md#Appendix A`, never from the table.
//   --phase=<card>         each `### 验收` section must carry the six pieces
//                          (怎么验 / 测试数据从哪来 / 怎样算通过 / 证据是哪一份 /
//                          谁判 / 什么条件停手), with pointers that can be read.
//                          「怎么验／怎样算通过」的反引号必须是真指针：命令的首个
//                          脚本路径在仓内存在，或仓库相对路径可读；假命令／假路径
//                          退 pointer-not-found，只有说明性单词（`stage`/`unit`）
//                          也必须另有真指针。「谁判」needs a readback pointer or a
//                          named judge; a bare “已确认/OK/通过” is refused as
//                          human-judge-missing.
//
// `includes()` hits, heading counts and file existence are never a pass
// condition. A string-only gate is refused with `string-gate` (exit 2).
//
// P22/T002: the reader judges SHAPE, and only shape. What it can read is that
// the six pieces are present and their pointers resolve; it cannot read whether
// the work was done, so its verdict word is 形状合规, never 通过, and every
// summary line carries 「不代表功能通过」. Exit 0 carries the same narrow
// meaning: shape compliant. It is not a functional pass and must not be quoted
// as one (N-026).
const SHAPE_VERDICT = "形状合规";
const SHAPE_VIOLATION = "形状不合规";
const SHAPE_ONLY_CAVEAT = "只判形状合规，不代表功能通过";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const AC_ID = /AC-[A-Z0-9-]+\d/;
const SIX = Object.freeze([
  { key: "怎么验", aliases: ["怎么验"], needsReceipt: true },
  { key: "测试数据从哪来", aliases: ["测试数据从哪来", "数据"], needsReceipt: false },
  { key: "怎样算通过", aliases: ["怎样算通过", "判据"], needsReceipt: true },
  { key: "证据是哪一份", aliases: ["证据是哪一份", "证据"], needsReceipt: false, needsEvidence: true },
  { key: "谁判", aliases: ["谁判"], needsReceipt: false, needsJudge: true },
  { key: "什么条件停手", aliases: ["什么条件停手", "停手"], needsReceipt: false },
]);
const STRING_GATE_PATTERNS = [
  /includes\s*\(/, /grep\s+-c\b/, /wc\s+-l\b/, /\.match\s*\(\s*\/\^#/,
  /=== *\d+/, />= *\d+/,
];
const NEGATIVE_CONTROL = /反例|负控|弄坏必红|必红|删掉.*红|delete.*red/i;

// 「谁判」不是写着“已确认”就算有判者：一句话要么给出可读回的原件指针
// （反引号里的路径/命令），要么点名判者身份（`p6-stage-reader` 这类角色 id，
// 或「未参与…的独立读者」这类带独立性的角色名）。只有确认词的句子没有读回
// 对象，等于自判。判据只用字符串，不读外部。
const JUDGE_GENERIC = /^(?:已?确认(?:无误|通过)?|确认|ok|okay|pass|passed|通过|是|对|yes|y|完成|done|符合预期|没问题|无异议|可以|行|好|无)$/i;
const JUDGE_ROLE_ID = /\bp\d+-[a-z0-9][a-z0-9-]*\b/i;
const JUDGE_ROLE_INTRO = /(?:独立|未参与|第三方|第三人)[^\n。；]{0,40}?(?:读者|测试者|审查者|判者|校验者|评审人|验收人)/;
const READBACK_COMMAND = /^(?:node|npm|pnpm|npx|yarn|git|bash|sh|python3?|pytest|vitest|rg|grep|awk|sed|cat|jq|curl|make|deno|bun)\b/i;

function backtickedTokens(value) {
  return [...String(value ?? "").matchAll(/`([^`\n]+)`/g)].map((hit) => hit[1].trim()).filter(Boolean);
}

// 「怎么验／怎样算通过」的反引号必须是能核的指针，不是任意 token：
//   · 命令（node/npx/git/…）的首个脚本路径必须在仓内存在；
//   · 仓库相对路径（首个路径段是仓根真实目录，如 tools/、tests/、runtime/）必须可读；
//   · 角色 id、flag 与标识符不算路径，按原判；单个小写单词（`stage`、`unit`
//     这类说明词）不算指针，必须另有真指针。
// `quality/…` 是任务库证据指针：它可能在任务库里，也可能是尚未产出的计划产物，
// 所以只核形状，不在仓库里查存在性。占位符与 glob 同理，不按字面路径核。
const SCRIPT_RUNNER = /^(?:node|npm|pnpm|npx|yarn|bash|sh|python3?|pytest|vitest|deno|bun|make)\b/i;
const DESCRIPTIVE_WORD = /^[a-z]+$/;
const POINTER_PLACEHOLDER = /^[<{$]/;

function repoRootFor(phasePath) {
  let dir = dirname(resolve(phasePath));
  let packageRoot = null;
  for (;;) {
    if (existsSync(resolve(dir, ".git"))) return dir;
    if (!packageRoot && existsSync(resolve(dir, "package.json"))) packageRoot = dir;
    const parent = dirname(dir);
    if (parent === dir) return packageRoot ?? process.cwd();
    dir = parent;
  }
}

function pointerPathOf(raw) {
  let value = String(raw).replace(/^["'`]+|["'`]+$/g, "");
  const anchor = value.indexOf("#");
  if (anchor > 0) value = value.slice(0, anchor);
  value = value.replace(/:\d+(?:-\d+)?$/, "");
  return value.replace(/[\\/]$/, "");
}

function commandScriptOf(token) {
  for (const part of String(token).trim().split(/\s+/).slice(1)) {
    if (!part || part.startsWith("-")) continue;
    const gitObject = /^<[^>]+>:(.+)$/.exec(part);
    if (gitObject) return gitObject[1];
    if (POINTER_PLACEHOLDER.test(part)) continue;
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(part)) continue;
    if (/[\\/]/.test(part) || /\.[A-Za-z0-9]{1,8}(?::\d+(?:-\d+)?)?$/.test(part)) return part;
  }
  return null;
}

// A token names a repository path only when its first segment is a real root
// entry. Material surface names (`unit/card`, `build-code/phase`) and
// material-relative cards (`phases/P8.md`) do not resolve here and stay
// "按原判"; absolute paths are external and are not checked against the repo.
function repoRelativePathOf(raw, repoRoot) {
  const value = pointerPathOf(raw).replace(/^\.\//, "");
  if (!value || isAbsolute(value) || !/[\\/]/.test(value)) return null;
  const first = value.split(/[\\/]/)[0];
  if (!first || !existsSync(resolve(repoRoot, first))) return null;
  return value;
}

function receiptTokenVerdict(token, repoRoot) {
  const text = String(token ?? "").trim();
  if (!text) return { counts: false };
  const scriptCommand = SCRIPT_RUNNER.test(text) || /^git\b/i.test(text);
  if (scriptCommand) {
    const script = commandScriptOf(text);
    if (!script) return { counts: true };
    if (script.startsWith("quality/") || script.includes("*")) return { counts: true };
    const path = repoRelativePathOf(script, repoRoot);
    if (!path) return { counts: true };
    if (existsSync(resolve(repoRoot, path))) return { counts: true };
    return { counts: false, code: "pointer-not-found", detail: `命令「${text}」的首个脚本路径「${path}」在仓内不存在` };
  }
  if (/[\\/]/.test(text)) {
    if (text.startsWith("quality/") || text.includes("*")) return { counts: true };
    const path = repoRelativePathOf(text, repoRoot);
    if (!path) return { counts: true };
    if (existsSync(resolve(repoRoot, path))) return { counts: true };
    return { counts: false, code: "pointer-not-found", detail: `路径「${path}」不可读` };
  }
  if (/\s/.test(text)) return { counts: true };
  if (JUDGE_ROLE_ID.test(text) || /^(?:lead|captain)$/i.test(text)) return { counts: true };
  if (text.startsWith("-")) return { counts: true };
  if (DESCRIPTIVE_WORD.test(text)) return { counts: false };
  return { counts: true };
}

function receiptVerdict(value, repoRoot) {
  const tokens = backtickedTokens(value);
  if (!tokens.length) return { code: "none" };
  const failures = [];
  let counts = false;
  for (const token of tokens) {
    const verdict = receiptTokenVerdict(token, repoRoot);
    if (verdict.code) failures.push(verdict);
    else if (verdict.counts) counts = true;
  }
  if (failures.length) {
    return { code: "pointer-not-found", detail: failures.map((item) => item.detail).join("；") };
  }
  if (!counts) {
    return { code: "pointer-not-found", detail: `只有说明性 token（${tokens.join("、")}），没有可执行命令或可读路径` };
  }
  return { code: null };
}

function isReadbackPointer(token) {
  if (!token) return false;
  if (/^(?:lead|captain)$/i.test(token)) return true;
  if (JUDGE_ROLE_ID.test(token)) return true;
  if (READBACK_COMMAND.test(token)) return true;
  if (/[\\/]/.test(token)) return true;
  return /\.[A-Za-z0-9]{1,8}$/.test(token);
}

function isGenericJudge(value) {
  const bare = String(value ?? "").replace(/[`"'“”‘’\s，。、；：,.;:!?！？—_-]/g, "");
  return JUDGE_GENERIC.test(bare);
}

export function judgeIsVerifiable(value) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  if (backtickedTokens(text).some(isReadbackPointer)) return true;
  if (JUDGE_ROLE_ID.test(text)) return true;
  return JUDGE_ROLE_INTRO.test(text);
}

// 判者必须是独立来源：实施者/开发者 id（`phase2-dev`、`p7-gate-dev`、
// `p3-dev-reader`）与 implementer/author 这类自判身份不算判者。但句式可能是
// 「A 只写，不判自己；B 判」：第一个身份后面紧跟否定式时跳过它，继续找下一
// 个具名身份；只有整句找不到第二个身份、或第一个身份没被否定时才算自判。
// 也不按“出现 -dev 就报”的字面判：卡上写「非 `phase2-dev`」是声明独立。
const IMPLEMENTER_TOKEN = /(?:^|-)(?:dev|implements?|implementer|author|writer|executor)(?:-|$)/i;
const IMPLEMENTER_WORD = /^(?:实现者|开发者|实施者|执行者|写者|作者|author|writer|implementer|implements|executor)$/i;
const JUDGE_NEGATION = /不判|不参与|未参与|不做出判断|不自行判|由他人判|不是判者|非判者/;

function judgeIdentityCandidates(text) {
  const found = [];
  for (const hit of text.matchAll(/`([^`\n]+)`/g)) {
    const token = hit[1].trim();
    if (!token) continue;
    if (JUDGE_ROLE_ID.test(token) || IMPLEMENTER_TOKEN.test(token)) {
      found.push({ token, end: hit.index + hit[0].length });
    }
  }
  for (const hit of text.matchAll(/\b[a-z0-9][a-z0-9-]*(?:-dev(?:-[a-z0-9-]+)?|-(?:implements?|implementer|author|writer|executor))\b/gi)) {
    if (found.some((item) => item.token === hit[0])) continue;
    found.push({ token: hit[0], end: hit.index + hit[0].length });
  }
  return found.sort((left, right) => left.end - right.end);
}

export function judgeIsSelfSigned(value) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  const bare = text.replace(/[`\s，。、；：,.;:!?！？—_-]/g, "");
  if (IMPLEMENTER_WORD.test(bare)) return true;
  if (JUDGE_ROLE_INTRO.test(text)) return false;
  const candidates = judgeIdentityCandidates(text);
  if (!candidates.length) return false;
  let sawImplementer = false;
  for (const { token, end } of candidates) {
    const implementer = IMPLEMENTER_TOKEN.test(token);
    if (implementer) sawImplementer = true;
    const clause = text.slice(end).split(/[。；\n]/)[0];
    if (JUDGE_NEGATION.test(clause)) continue;
    return implementer;
  }
  return sawImplementer;
}

// 「证据是哪一份」不能只非空：要么反引号里给出可解析的路径/命令，要么写
// 具名件名（如 `facts.jsonl`）；「无/待补/TBD」这类空话拒。
const EVIDENCE_GENERIC = /^(?:无|没有|暂无|待补|待定|tbd|tbc|n\/a|na|none|nil|—|-)$/i;
const EVIDENCE_FILE = /(?:^|[\s、，；：])([A-Za-z0-9_./-]+\.(?:md|markdown|json|jsonl|output|diff|txt|log|png|jpe?g|svg|pdf|csv|tsv|ya?ml|sh|mjs|js|ts|html))(?=$|[\s、，；。])/i;

function isDocumentPointer(token) {
  if (!token) return false;
  if (READBACK_COMMAND.test(token)) return true;
  if (/[\\/]/.test(token)) return true;
  if (/^《[^》]+》$/.test(token)) return true;
  return /\.[A-Za-z0-9]{1,8}$/.test(token);
}

// P22/T007 (N-054): evidence has ONE written shape — a directory. The token is
// accepted when it is a command, a named document, or a directory-shaped path.
// A file-shaped path is accepted only when the file really exists; a file-shaped
// path that cannot be found is judged missing, not "a planned artifact". A bare
// name (`facts.jsonl`) still names a piece rather than a path.
function evidenceTokenReadable(token, repoRoot) {
  if (READBACK_COMMAND.test(token)) return true;
  if (/^《[^》]+》$/.test(token)) return true;
  const raw = String(token).trim().replace(/[#?].*$/, "");
  // A trailing slash is a directory, whatever the last segment looks like:
  // `` `doc-1/` `` and `` `face-1/` `` are the supported shape, not file names.
  if (/[\\/]$/.test(raw)) return true;
  const path = pointerPathOf(token);
  if (!/[\\/]/.test(path)) return /\.[A-Za-z0-9]{1,8}$/.test(path);
  if (!/\.[A-Za-z0-9]{1,8}$/.test(path.split(/[\\/]/).pop() ?? "")) return true;
  // N-054: evidence has ONE written shape, a directory. A file-shaped PATH is
  // refused whether or not the file exists — accepting an existing file is the
  // second shape this rule exists to remove. `quality/…` (a task-kit pointer)
  // and repository paths follow the same rule; only a bare named piece such as
  // `facts.jsonl`, with no path separator, still names a document.
  return false;
}

export function evidenceIsReadable(value, { repoRoot = process.cwd() } = {}) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  const bare = text.replace(/[`"'“”‘’\s，。、；：,.;:!?！？—_-]/g, "");
  if (EVIDENCE_GENERIC.test(bare)) return false;
  if (backtickedTokens(text).some((token) => evidenceTokenReadable(token, repoRoot))) return true;
  const unquoted = EVIDENCE_FILE.exec(text);
  return unquoted ? evidenceTokenReadable(unquoted[1], repoRoot) : false;
}

function fail(code, detail) {
  return Object.assign(new Error(detail), { code });
}

function readText(path) {
  try { return readFileSync(path, "utf8"); } catch (error) { throw fail("READ_FAILED", `${path} 不可读：${error.code ?? error.message}`); }
}

// Appendix A is the only authority for the AC set: `- [ ] **AC-…**` lines.
export function registeredAcIds(specText) {
  const ids = [];
  for (const line of String(specText ?? "").split(/\r?\n/)) {
    if (!/^\s*-\s*\[[ xX]\]\s/.test(line)) continue;
    const match = AC_ID.exec(line);
    if (match && !ids.includes(match[0])) ids.push(match[0]);
  }
  return ids;
}

// P7/T019 (F4-2): Appendix A also registers *how* each AC is judged
// (`判定方式：只能人读` / `机器可判` / `需真实环境…`). A table row may not
// self-declare a different mode: a human-only criterion presented as a machine
// row with a receipt is exactly the bypass this gate exists to close.
export function registeredAcModes(specText) {
  const modes = new Map();
  const lines = String(specText ?? "").split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    if (!/^\s*-\s*\[[ xX]\]\s/.test(line)) continue;
    const id = AC_ID.exec(line)?.[0];
    if (!id || modes.has(id)) continue;
    let declared = null;
    for (const next of lines.slice(index + 1, index + 24)) {
      if (/^\s*-\s*\[[ xX]\]\s/.test(next)) break;
      const match = /判定方式[：:]\s*(.+)$/.exec(next);
      if (!match) continue;
      const text = match[1];
      declared = /只能人读|人读/.test(text) ? "human"
        : /机器可判|自动化采集/.test(text) ? "machine" : null;
      break;
    }
    if (declared) modes.set(id, declared);
  }
  return modes;
}

function splitTableRow(line) {
  const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
  return cells;
}

// The evidence table is either JSON (`{rows:[…]}`) or a pipe table whose header
// names the columns. Both produce the same row objects; nothing is inferred from
// prose.
export function parseAcTable(text, baseDir) {
  const body = String(text ?? "").trim();
  if (!body) return { rows: [], error: "empty-table" };
  if (body.startsWith("{") || body.startsWith("[")) {
    let parsed;
    try { parsed = JSON.parse(body); } catch (error) { throw fail("TABLE_UNREADABLE", `--ac 不是有效 JSON：${error.message}`); }
    const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : null;
    if (!rows) throw fail("TABLE_UNREADABLE", "--ac 必须是行数组或 {rows:[…]}");
    return { rows: rows.map((row) => ({ ...row, base_dir: baseDir })) };
  }
  const lines = body.split(/\r?\n/).filter((line) => /^\s*\|/.test(line));
  if (lines.length < 2) throw fail("TABLE_UNREADABLE", "--ac 表至少要有表头与一行");
  const header = splitTableRow(lines[0]).map((cell) => cell.replace(/[*`]/g, ""));
  const pick = (...names) => header.findIndex((cell) => names.some((name) => cell.includes(name)));
  const idx = {
    id: pick("编号", "AC", "id"), verdict: pick("档位", "结论", "verdict", "结果"),
    mode: pick("方式", "机器或人", "mode", "读法"), evidence: pick("证据", "回执", "evidence", "receipt"),
    judge: pick("判者", "谁判", "judge"), readback: pick("读回", "readback"),
    counterexample: pick("反例", "counterexample"), executed: pick("执行时点", "executed", "时间"),
    note: pick("说明", "note"),
  };
  const rows = [];
  for (const line of lines.slice(2)) {
    const cells = splitTableRow(line);
    const value = (key) => (idx[key] >= 0 ? cells[idx[key]] ?? "" : "");
    rows.push({
      id: value("id"), verdict: value("verdict"), mode: value("mode"), evidence: value("evidence"),
      judge: value("judge"), readback: value("readback"), counterexample: value("counterexample"),
      executed_at: value("executed"), note: value("note"), base_dir: baseDir,
    });
  }
  return { rows };
}

function readReceipt(row, baseDir) {
  const raw = row.evidence ?? row.receipt ?? null;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return null;
  const path = isAbsolute(raw.trim()) ? raw.trim() : resolve(baseDir, raw.trim());
  if (!existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; }
}

function readOutput(receipt, baseDir) {
  const ref = typeof receipt?.stdout_ref === "string" ? receipt.stdout_ref : null;
  if (!ref) return { ok: false, reason: "empty-output", detail: "回执没有 stdout_ref" };
  const path = isAbsolute(ref) ? ref : resolve(baseDir, ref);
  let bytes;
  try { bytes = readFileSync(path); } catch (error) {
    return { ok: false, reason: "empty-output", detail: `stdout_ref 不可读：${ref}（${error.code ?? error.message}）` };
  }
  if (bytes.toString("utf8").replace(/\s+/g, "").length === 0) {
    return { ok: false, reason: "empty-output", detail: `stdout_ref 只有空白（${bytes.length} 字节）：零输出不是结论` };
  }
  return { ok: true, bytes: bytes.length };
}

const isHumanRow = (row) => /人|human/i.test(String(row.mode ?? row.kind ?? ""));

// `pass ↔ 0`, `fail ↔ 非零`; anything else is a verdict/behaviour mismatch.
function verdictMatchesExit(verdict, exitCode) {
  const text = String(verdict ?? "").trim().toLowerCase();
  const pass = /^(pass|通过|完成|closed|done)$/.test(text);
  const failed = /^(fail|失败|未通过|incomplete|reject)$/.test(text);
  if (pass) return exitCode === 0;
  if (failed) return Number.isInteger(exitCode) && exitCode !== 0;
  return false;
}

export function checkPhaseAcceptance({ acPath = null, phasePath = null, specPath, since = null, json = false } = {}) {
  const rows = [];
  const errors = [];
  if (acPath) {
    const baseDir = dirname(resolve(acPath));
    const table = parseAcTable(readText(acPath), baseDir);
    if (table.error === "empty-table" || table.rows.length === 0) {
      rows.push({ id: null, verdict: "fail", reason: "empty-table", detail: "读回表是空表；空表不是 vacuous pass" });
    }
    const specText = readText(specPath);
    const expected = new Set(registeredAcIds(specText));
    const registeredModes = registeredAcModes(specText);
    const seen = new Map();
    for (const source of table.rows) {
      const id = String(source.id ?? "").trim();
      const row = { id: id || null, verdict: String(source.verdict ?? ""), reason: null, detail: null,
        mode: isHumanRow(source) ? "human" : "machine", judge: null };
      rows.push(row);
      if (!id) { row.reason = "no-id"; continue; }
      if (!expected.has(id)) { row.reason = "ac-unknown"; row.detail = `${id} 不在 Appendix A 的应验集合里`; continue; }
      if (seen.has(id)) { row.reason = "ac-duplicate"; row.detail = `${id} 出现多行`; seen.get(id).reason = "ac-duplicate"; seen.get(id).detail = `${id} 出现多行`; continue; }
      seen.set(id, row);
      const registered = registeredModes.get(id) ?? null;
      if (registered && registered !== row.mode) {
        row.reason = "judge-mode-mismatch";
        row.detail = `Appendix A 登记该 AC 的判定方式为 ${registered === "human" ? "只能人读" : "机器可判"}，读回行自报 ${row.mode}；自报方式不能改判据`;
        continue;
      }
      if (row.mode === "human") {
        const judge = String(source.judge ?? "").trim();
        row.judge = judge || null;
        row.readback = String(source.readback ?? "").trim() || null;
        row.counterexample = String(source.counterexample ?? "").trim() || null;
        const readback = String(source.readback ?? "").trim();
        const counterexample = String(source.counterexample ?? "").trim();
        // A human row is only readable when an independent, verifiable judge
        // signed it (same judge rule as the --phase face), the original readback
        // is a real document with substance, and the counterexample is concrete.
        // A bare confirmation ("已确认") in any of those fields is refused.
        const shallow = /^(?:已确认|确认|无|没有|ok|pass|通过|符合预期|—|-)$/i;
        if (!judge) row.reason = "human-judge-missing";
        else if (judgeIsSelfSigned(judge)) row.reason = "human-judge-not-independent";
        else if (!judgeIsVerifiable(judge)) row.reason = "human-judge-missing";
        else if (!readback) row.reason = "human-judge-missing";
        else {
          let body = "";
          try { body = readFileSync(isAbsolute(readback) ? readback : resolve(baseDir, readback), "utf8"); } catch { body = ""; }
          if (body.replace(/[#*`\s]/g, "").length < 20 || shallow.test(body.replace(/[#*`\s]/g, ""))) row.reason = "human-judge-missing";
        }
        if (!row.reason && (!counterexample || shallow.test(counterexample))) row.reason = "human-judge-missing";
        continue;
      }
      const receipt = readReceipt(source, baseDir);
      if (!receipt) { row.reason = "no-receipt"; row.detail = "没有可解析的回执（argv/exit_code/stdout_ref/executed_at）"; continue; }
      const missing = ["argv", "cwd", "exit_code", "stdout_ref", "executed_at"].filter((key) => receipt[key] === undefined || receipt[key] === null);
      if (missing.length) { row.reason = "no-receipt"; row.detail = `回执缺 ${missing.join("、")}`; continue; }
      const output = readOutput(receipt, baseDir);
      if (!output.ok) { row.reason = output.reason; row.detail = output.detail; continue; }
      if (!verdictMatchesExit(source.verdict, receipt.exit_code)) {
        row.reason = "verdict-mismatch";
        row.detail = `档位 ${JSON.stringify(source.verdict)} 与退出码 ${receipt.exit_code} 不符`;
        continue;
      }
      if (since) {
        const at = Date.parse(String(receipt.executed_at));
        const floor = Date.parse(String(since));
        if (!Number.isFinite(at) || (Number.isFinite(floor) && at < floor)) {
          row.reason = "stale-receipt";
          row.detail = `executed_at ${receipt.executed_at} 早于本阶段开工 ${since}`;
          continue;
        }
      }
      // F4-1: a machine row has no human judge, but the row must say so instead of
      // leaving the field absent; the receipt is the judge it actually used.
      row.judge = "机器回执（无人工判者）";
      row.evidence = { argv: receipt.argv, exit_code: receipt.exit_code, output_ref: receipt.stdout_ref, executed_at: receipt.executed_at };
    }
    for (const id of expected) if (!seen.has(id)) rows.push({ id, verdict: "fail", reason: `ac-missing:${id}`, detail: `${id} 在 Appendix A 里但没有读回行` });
  }
  if (phasePath) {
    const text = readText(phasePath);
    const repoRoot = repoRootFor(phasePath);
    // `--reject-string-gates` (default on): a gate whose only evidence is a
    // string hit or a count, with no "break it and it must go red" control, is
    // refused. Reading file contents for a concrete assertion stays allowed.
    const commands = [];
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      const hit = /^-\s*\*\*(?:gate_cmd|RED\/GREEN 门禁命令)\*\*[：:]\s*(.+)$/.exec(line);
      if (hit) commands.push({ ref: `${phasePath}:${index + 1}`, text: hit[1] });
    }
    // P20/T007 A2: the oracle field now has an assertion position, and a name
    // that no test asserts is refused instead of counting as coverage.
    const oracleLine = /^-\s*\*\*oracle\*\*[：:]\s*(.+)$/mu.exec(text);
    const oracleGaps = oracleLine
      ? oracleBackedGaps({
        oracle: oracleLine[1],
        position: ORACLE_ASSERTION_POSITION.exec(oracleLine[1])?.[1] ?? null,
        repoRoot,
      })
      : [];
    if (oracleGaps.length) {
      return {
        exit_code: 2, mode: "phase",
        rows: oracleGaps.map((gap) => ({ id: gap.oracle, verdict: "fail", reason: gap.reason ?? "oracle-not-backed", detail: `${gap.oracle} 在 tests/、tools/、runtime/ 全仓零命中，且没有声明断言位置（测试文件:行 或 人读协议＋判者角色 id）` })),
        errors, summary: `${oracleGaps.length} oracles without an assertion`,
      };
    }
    const gateGaps = stringGateGaps(commands);
    if (gateGaps.length) {
      return {
        exit_code: 2, mode: "phase",
        rows: gateGaps.map((gap) => ({ id: gap.ref, verdict: "fail", reason: "string-gate", detail: `只把字符串在场或计数当通过，且没有弄坏必红反例：${gap.pattern}` })),
        errors, summary: `${gateGaps.length} string gates`,
      };
    }
    const sections = [];
    const lines = text.split(/\r?\n/);
    let current = null;
    for (const line of lines) {
      const heading = /^###\s+验收\s*\d*[:：]?\s*(.*)$/.exec(line);
      if (heading) { current = { name: line.trim(), body: [] }; sections.push(current); continue; }
      if (/^##\s+/.test(line)) { current = null; continue; }
      if (current) current.body.push(line);
    }
    for (const section of sections) {
      const item = { section: section.name, pieces: {}, reason: null, detail: null };
      rows.push(item);
      const body = section.body.join("\n");
      const blockOf = (aliases) => {
        const linesOf = body.split(/\r?\n/);
        for (const [index, line] of linesOf.entries()) {
          const hit = aliases.find((alias) => new RegExp(`^-\\s*\\*\\*${alias}\\*\\*[：:]`).test(line));
          if (!hit) continue;
          const block = [line.replace(/^-\s*\*\*[^*]+\*\*[：:]\s*/, "")];
          for (const next of linesOf.slice(index + 1)) {
            if (/^-\s*\*\*/.test(next) || /^#{2,}/.test(next)) break;
            block.push(next);
          }
          return block.join("\n").trim();
        }
        return null;
      };
      for (const piece of SIX) {
        const value = blockOf(piece.aliases);
        item.pieces[piece.key] = value;
        if (!value || !value.trim()) {
          item.reason = piece.key === "谁判" ? "no-judge" : piece.needsEvidence ? "evidence-unreadable" : `no-pointer:${piece.key}`;
          item.detail = `${section.name} 缺「${piece.key}」或该件为空`;
          break;
        }
        if (piece.needsJudge && judgeIsSelfSigned(value)) {
          item.reason = "human-judge-not-independent";
          item.detail = `${section.name} 的「谁判」写的是实现者/开发者身份，不是独立判者：${value.slice(0, 60)}`;
          break;
        }
        if (piece.needsJudge && !judgeIsVerifiable(value)) {
          item.reason = "human-judge-missing";
          item.detail = isGenericJudge(value)
            ? `${section.name} 的「谁判」只有泛词「${value.replace(/[`\s，。、；：,.;:]/g, "").slice(0, 20)}」，没有可读回的原件指针或具名判者`
            : `${section.name} 的「谁判」没有可读回的原件指针或具名判者：${value.slice(0, 60)}`;
          break;
        }
        if (piece.needsEvidence && !evidenceIsReadable(value, { repoRoot })) {
          item.reason = "evidence-unreadable";
          const bare = value.replace(/[`\s，。、；：,.;:]/g, "");
          item.detail = EVIDENCE_GENERIC.test(bare)
            ? `${section.name} 的「证据是哪一份」只有泛词「${bare.slice(0, 20)}」，没有可解析指针或具名件名`
            : `${section.name} 的「证据是哪一份」没有可解析指针或具名件名：${value.slice(0, 60)}`;
          break;
        }
        if (piece.needsReceipt) {
          const receipt = receiptVerdict(value, repoRoot);
          if (receipt.code === "none") {
            item.reason = `no-pointer:${piece.key}`;
            item.detail = `${section.name} 的「${piece.key}」没有可执行指针（命令或路径）：${value.slice(0, 60)}`;
            break;
          }
          if (receipt.code) {
            item.reason = receipt.code;
            item.detail = `${section.name} 的「${piece.key}」反引号指针核不过：${receipt.detail}`;
            break;
          }
        }
      }
    }
  }
  const failures = rows.filter((row) => row.reason);
  if (rows.length === 0) {
    return { exit_code: 2, mode: acPath ? "final" : "phase", rows, errors: [...errors, "没有任何可读行：空输出不是形状合规"], summary: `0 rows（${SHAPE_ONLY_CAVEAT}）` };
  }
  return { exit_code: failures.length ? 1 : 0, mode: acPath ? "final" : "phase", rows, errors, summary: `${rows.length} rows; ${failures.length} failed（${SHAPE_ONLY_CAVEAT}）` };
}

// P20/T007 A2: a gate can name an oracle that nothing in the repository asserts.
// Filling `- **oracle**: ORACLE-X` used to be pure format: the name matched the
// shape, the checker never looked for it, and the target assertion had never
// run. The minimum honest refusal is named: a name with zero hits in tests/,
// tools/ and runtime/ AND no declared assertion position is `oracle-not-backed`.
// A declared position of `测试文件:行` is trusted to the named file existing; a
// declared `人读协议` is trusted to the named judge role, because that assertion
// really is read by a person and no file can hold it.
const ORACLE_NAME = /^ORACLE-[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const ORACLE_ASSERTION_POSITION = /断言位置\s*[=＝:：]\s*([^\n]+)/u;
const ASSERTION_TEST_POINTER = /([A-Za-z0-9_./-]+\.(?:test|spec)\.mjs)(?::(\d+))?/u;
const ASSERTION_HUMAN_PROTOCOL = /人读协议/u;
const ASSERTION_JUDGE_ROLE = /\bp\d+-[a-z0-9][a-z0-9-]*\b/u;

// The refusal is narrow on purpose: it fires only when the name is genuinely
// absent from every assertion-bearing tree. A name that a real test mentions
// already has an assertion somewhere; requiring a declared position on top
// would turn an honest existing gate red for a formatting reason.
function oracleMentionCount(name, repoRoot) {
  let hits = 0;
  for (const tree of ["tests", "tools", "runtime"]) {
    const root = resolve(repoRoot, tree);
    if (!existsSync(root)) continue;
    hits += countNameInTree(root, name);
  }
  return hits;
}
function countNameInFile(file, name) {
  let hits = 0;
  try {
    const body = readFileSync(file, "utf8");
    if (body.includes(name)) hits += 1;
  } catch {
    return 0;
  }
  return hits;
}

function countNameInTree(dir, name, depth = 0) {
  if (depth > 12) return 0;
  let hits = 0;
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return 0; }
  for (const entry of entries) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== "node_modules") hits += countNameInTree(path, name, depth + 1); }
    else if (entry.isFile()) {
      try { if (readFileSync(path, "utf8").includes(name)) hits += 1; } catch { /* unreadable is not a hit */ }
    }
  }
  return hits;
}
export function oracleBackedGaps({ oracle, position, repoRoot }) {
  // 2026-12-04（stage-close 的「仍适用判据必须打破一次」）：**第一段可能是「ORACLE-X（说明…）」**，
  // 原截断只切 `；;，,。`，不切全角括号，于是 `name` 变成 `ORACLE-X（**真标签**`，
  // `ORACLE_NAME` 匹配不上 → **提前 return []，整个 oracle 检查被跳过**。
  // 四张卡（P21–P24）的 oracle 行都带说明，所以这条一直没生效。
  const name = String(oracle ?? "").trim().split(/[`；;，,。（(、]/u)[0].trim();
  if (!ORACLE_NAME.test(name)) return [];
  if (oracleMentionCount(name, repoRoot) > 0) return [];
  const declared = String(position ?? "").trim();
  // Zero hits: only a declared human-read protocol with a named judge excuses it.
  const testPointer = ASSERTION_TEST_POINTER.exec(declared);
  // 2026-12-04（spec-analyze 根因分析）：**「声明的测试文件存在」不等于「断言真的在」**。
  // 原逻辑只要那个文件在磁盘上就放行，于是卡可以写一个全仓零命中的标签 + 一个真实存在的测试文件，
  // 两者毫不相干也判绿。这就要求「标签必须出现在所声明的那个文件里」。
  if (testPointer && existsSync(resolve(repoRoot, testPointer[1]))) {
    const declaredHits = countNameInFile(resolve(repoRoot, testPointer[1]), name);
    if (declaredHits > 0) return [];
    return [{ oracle: name, reason: "oracle-label-missing", detail: testPointer[1] }];
  }
  if (ASSERTION_HUMAN_PROTOCOL.test(declared) && ASSERTION_JUDGE_ROLE.test(declared)) return [];
  return [{ oracle: name, reason: "oracle-not-backed" }];
}

// A gate whose only evidence is "the string is present" is refused. A string
// assertion next to a documented "break it and it must go red" negative control
// is allowed: that one really reads behaviour.
export function stringGateGaps(commands) {
  const gaps = [];
  for (const command of commands) {
    if (NEGATIVE_CONTROL.test(command.text)) continue;
    const hit = STRING_GATE_PATTERNS.find((pattern) => pattern.test(command.text));
    if (hit) gaps.push({ ref: command.ref, pattern: String(hit), reason: "string-gate" });
  }
  return gaps;
}

function parse(argv) {
  const values = { json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") { values.json = true; continue; }
    if (arg === "--final") { values.final = true; continue; }
    const match = /^--([a-z-]+)=(.*)$/.exec(arg);
    if (!match) throw fail("BAD_ARGUMENT", `不支持参数：${arg}`);
    if (match[2] === "") throw fail("BAD_ARGUMENT", `参数缺值：--${match[1]}`);
    if (Object.hasOwn(values, match[1])) throw fail("BAD_ARGUMENT", `重复参数：--${match[1]}`);
    values[match[1]] = match[2];
  }
  return values;
}

export async function checkPhaseAcceptanceMain(argv = process.argv.slice(2)) {
  let options;
  try { options = parse(argv); } catch (error) { process.stderr.write(`${error.code}: ${error.message}\n`); return 2; }
  const materialRoot = options["material-root"] ? resolve(options["material-root"]) : process.cwd();
  const specPath = options.spec ? resolve(options.spec) : resolve(materialRoot, "spec.md");
  const acPath = options.ac ? resolve(options.ac) : null;
  const phasePath = options.phase ? resolve(options.phase) : null;
  if (!acPath && !phasePath) { process.stderr.write("BAD_ARGUMENT: 需要 --final --ac=<表> 或 --phase=<卡>\n"); return 2; }
  if (acPath && !existsSync(acPath)) { process.stderr.write(`READ_FAILED: --ac 指向不存在的表：${acPath}\n`); return 2; }
  if (phasePath && !existsSync(phasePath)) { process.stderr.write(`READ_FAILED: --phase 指向不存在的卡：${phasePath}\n`); return 2; }
  let result;
  try {
    result = checkPhaseAcceptance({ acPath, phasePath, specPath, since: options.since ?? null, json: options.json });
  } catch (error) {
    process.stderr.write(`${error.code ?? "READ_FAILED"}: ${error.message}\n`);
    return 2;
  }
  if (options.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const row of result.rows) {
      const label = row.id ?? row.section ?? "?";
      process.stdout.write(`${label}：${row.reason ? `${SHAPE_VIOLATION} ${row.reason}（${row.detail ?? ""}）` : SHAPE_VERDICT}${row.mode ? ` [${row.mode}]` : ""}\n`);
    }
    process.stdout.write(`汇总：${result.summary}\n`);
  }
  return result.exit_code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  checkPhaseAcceptanceMain(process.argv.slice(2)).then((code) => { process.exitCode = code; });
}
