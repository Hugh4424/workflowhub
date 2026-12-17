import { createHash } from "node:crypto";
import { constants, closeSync, fstatSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isUnresolvedMaterialRef, redactProviderHostPaths, providerMaterialEntries, providerMaterialPath } from "../../../runtime/review/provider-material-projection.mjs";
import { deliveredMaterialId } from "../../../runtime/review/review-packet-identity.mjs";
import { gitDiffPath } from "../../../runtime/review/review-input-bounds.mjs";
import { assertReviewIdentity, reviewIdentityFromInput, reviewRuleFor, reviewUnitFromMaterials, reviewUnitFromInput, TERMINAL_REVIEW_SCOPE } from "../../../runtime/review/review-policy.mjs";
import { DETAIL_REVIEW_LENSES, DIRECTION_REVIEW_LENSES } from "../../../runtime/review/review-output.mjs";
import stageMaterials from "../../../runtime/review/stage-materials.json" with { type: "json" };
const here=dirname(fileURLToPath(import.meta.url));
const skillPlan=JSON.parse(readFileSync(resolve(here,"..","stage-skill-plan.json"),"utf8"));
const workflowhubSkills=resolve(here,"..","..");
const ACCEPTANCE_ID=/(?<![A-Za-z0-9_.-])AC-[A-Za-z0-9][A-Za-z0-9_-]*(?![A-Za-z0-9_.-])/;
const ACCEPTANCE_IDS=/(?<![A-Za-z0-9_.-])AC-[A-Za-z0-9][A-Za-z0-9_-]*(?![A-Za-z0-9_.-])/g;
const ANCHOR_PATH=/^(?:[A-Za-z0-9_][A-Za-z0-9._-]*)(?:\/[A-Za-z0-9_][A-Za-z0-9._-]*)*$/;
export const RETIRED_MATERIAL_KEYS=new Set(["phase_coverage","seam_index","phase_map_trace","integration_map"]);

// The review standard lives once, in skills/wh-review/SKILL.md. These two
// strings are the same words the generated instruction opens with, so the
// standard cannot drift into a second version inside the packet builder.
export const SHARED_INTENT_FIRST = "第一句只判所属包意图兑现了没有：差在哪、谁吃亏；只列字段、编号、齐备不算审过。";
// P20/T002: the name says how many questions live here, so it must follow the
// count. A name that says ELEVEN while the body carries twelve is one fact told
// two ways; every reference site changes in the same batch (SKILL.md heading,
// this constant, the three interpolations below, and the three test anchors).
export const SHARED_REVIEW_QUESTIONS = "共用十二问：1 意图兑现了没有 2 这一处要改什么 3 为什么必须改 4 边界在哪 5 怎么验 6 证据在哪 7 更小、更简单的做法与被否代价 8 藏了哪些没写出来的假设 9 是不是做复杂了 10 配套要改、迁、删什么 11 还有什么没定 12 规范合规（违反哪条产品原则、哪条代码规范、哪条边界）。";

// P20/T003: the principle slot names a location, never the text. Copying the
// fifteen principles into the packet would create a second authority and blow
// the 307200-byte budget, so the value is one pointer plus one digest.
export const PRINCIPLE_SOURCE_POINTER = "specs/Principles/README.md";
export const PRINCIPLE_SOURCE_SHAPE = /^specs\/Principles\/README\.md#[^\s#][^\s]*\ssha256=[a-f0-9]{64}$/u;
export const PRINCIPLE_SLOT_CONTRACT = "原则槽怎么读：principle_source 只装原则原文的位置（specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>）；派发入口按它把命中的那一条正文切出来，作为 principle_text 材料随包送达——那是只读切片，正本就是 specs/Principles/，不回写。第 12 问第①件直接引切片里那一条的编号与原句，不要再打开 README：本包读不到包外文件，包里出现 principle_text 就说明指针已校验通过。锚在 README 里不存在、组文件里切不出正文、sha256 对不上时，入口直接拒（PRINCIPLE_ANCHOR_NOT_FOUND／PRINCIPLE_BODY_NOT_FOUND／PRINCIPLE_SOURCE_DIGEST_MISMATCH），请求到不了你面前。切片缺失时将第 12 问的原则原文记为 unavailable；切片存在也不代表它适用于所有发现。principle_check 装作者按原文核对后的结论，三段齐：命中哪条原则（编号）→ 这条意图或设计为什么撞上它 → 怎么改或为什么不该改；它不是十五条的抄本，也不是审查者自己的判断。";
/** Refuse a principle slot that carries text instead of a pointer+digest. */
export function assertPrincipleSourceShape(value, surface = "review") {
  if (value === undefined) return;
  if (typeof value !== "string" || !PRINCIPLE_SOURCE_SHAPE.test(value)) {
    throw Object.assign(new Error(`MATERIAL_INCOMPLETE: principle_source for ${surface} must be the pointer plus sha256 form ${PRINCIPLE_SOURCE_POINTER}#<anchor> sha256=<64 lowercase hex>; inline principle text is refused because it would become a second authority`), { code: "MATERIAL_INCOMPLETE" });
  }
}

// The provider is packet-bound: it can open no file the packet does not carry.
// A pointer to specs/Principles/README.md therefore never reached the principle
// body, so 第 12 问第①件 could only answer `unavailable`. At dispatch the single
// entry now cuts exactly the one principle the pointer names — and only that one
// — out of its group file and delivers it as `principle_text`.
// The original does not move and is not copied wholesale: specs/Principles/ is
// still the only authority, and this material is a read-only dispatch slice that
// records the README and group digests it was cut from and is never written back.
// N-049 result side: a finding with no principle anchor cannot be traced back to
// a rule, and a packet full of them is what 「37 条 finding 带锚 0 条」 looked like.
// An anchor is a P-0xx citation, or an explicit `unavailable` WITH its named
// reason; a bare `unavailable` is the same as no anchor at all.
const PRINCIPLE_ANCHOR = /\bP-0\d{2}\b/u;
export function findingAnchorGaps(findings) {
  const list = Array.isArray(findings) ? findings : Array.isArray(findings?.findings) ? findings.findings : [];
  const gaps = [];
  list.forEach((finding, index) => {
    const text = typeof finding === "string" ? finding : JSON.stringify(finding ?? {});
    if (PRINCIPLE_ANCHOR.test(text)) return;
    const named = typeof finding === "object" && finding !== null
      ? ["reason", "why", "detail", "note", "evidence", "explanation"].map(key => String(finding[key] ?? "").trim()).filter(Boolean).join(" ")
      : "";
    if (/unavailable/i.test(text) && [...named].length >= 8) return;
    gaps.push(`finding ${index + 1} 缺原则锚（P-0xx 编号，或 unavailable＋具名原因）：${text.slice(0, 60)}`);
  });
  return gaps;
}

export const PRINCIPLE_MATERIAL_KEY = "principle_text";
export const PRINCIPLE_DIRECTORY = "specs/Principles";
// The slice is the citation unit 第 12 问第①件 needs: the one heading, the one
// falsifiable sentence, and 什么算违反. Measured across all fifteen entries of
// this repository it is 187-265 bytes, so a 4096-byte cap is far above any real
// entry and still refuses a fixture that would smuggle a whole group file in.
export const PRINCIPLE_TEXT_LIMIT_BYTES = 4096;
const PRINCIPLE_ID_ANCHOR = /^p-(\d{3})$/u;
const PRINCIPLE_GROUP_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.md$/u;
// The skill lives inside the repository that holds specs/Principles; contracts
// and reviewer skill bodies are already read from that same tree by this entry.
const PRINCIPLE_REPOSITORY_ROOT = resolve(here, "..", "..", "..");

function principleRefusal(code, message) {
  return Object.assign(new Error(`MATERIAL_INCOMPLETE: ${code}: ${message}`), { code: "MATERIAL_INCOMPLETE", principle_code: code });
}

/** GitHub-style heading slug for the CJK + ASCII headings these files use. */
export function principleHeadingSlug(value) {
  return String(value).trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]+/gu, "").replace(/\s+/gu, "-");
}

// The README is a five-column navigation table; each row names one principle,
// links the正文锚点 in its group file, and carries no body text of its own.
function principleRows(readmeText) {
  const rows = [];
  for (const line of readmeText.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map(cell => cell.trim());
    if (cells.length < 2) continue;
    const heading = /^P-(\d{3})\s+(\S.*)$/u.exec(cells[0]);
    if (!heading) continue;
    const link = /\[[^\]]*\]\(([^)\s]+)\)/u.exec(cells[1]);
    if (!link) continue;
    const [file, subAnchor] = link[1].split("#");
    rows.push({ id: `P-${heading[1]}`, title: heading[2], label: cells[0], file: file ?? "", subAnchor: subAnchor ?? "" });
  }
  return rows;
}

/**
 * Cut the judgement body of one principle out of its group file.
 * Returns null when the sub-anchor names no `###` heading, which is the
 * "slug 错位" case: the README row exists, the body does not.
 */
export function principleEntrySlice(groupText, subAnchor) {
  const lines = groupText.split("\n");
  const want = String(subAnchor);
  let start = -1;
  for (const [index, line] of lines.entries()) {
    const heading = /^###\s+(\S.*)$/u.exec(line);
    if (heading && principleHeadingSlug(heading[1]) === want) { start = index; break; }
  }
  if (start < 0) return null;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index++) {
    if (/^#{1,3}\s/u.test(lines[index])) { end = index; break; }
  }
  const block = lines.slice(start, end);
  // The slice is the citation unit, not the whole entry: the row label, the one
  // falsifiable sentence, and 什么算违反. 旧错原件 and 为什么 stay in the
  // authority — the reviewer quotes a rule and its violation test, not the
  // case history, and the packet budget only has ~200 bytes of headroom.
  let sentence = null;
  for (let index = 1; index < block.length; index++) {
    const line = block[index].trim();
    if (line === "") continue;
    if (/^(?:\*\*|#)/u.test(line)) break;
    sentence = line;
    break;
  }
  const violation = block.find(line => /^\*\*什么算违反\*\*/u.test(line.trim()))?.trim() ?? null;
  const parts = [block[0].trim().replace(/^###\s+(?:\d+\.\s+)?/u, "")];
  if (sentence !== null) parts.push(sentence);
  if (violation !== null) parts.push(violation.replace(/^\*\*什么算违反\*\*：/u, "违反："));
  return {
    lineStart: start + 1,
    lineEnd: end,
    sentence: sentence !== null,
    violation: violation !== null,
    text: parts.join("\n") + "\n",
  };
}

// One provenance line, not a second document: the provider must be able to see
// that this is a dispatch slice of a read-only authority and which bytes it came
// from, without the packet carrying the authority itself. It travels in
// review-instructions.md, which the entry writes outside the material budget, so
// the declaration costs the packet no bytes it would otherwise have to take from
// the card under review.
function principleProvenance(slice) {
  return `Principle slice this packet carries (material ${PRINCIPLE_MATERIAL_KEY}): ${slice.principle} ${slice.title} cut from ${PRINCIPLE_DIRECTORY}/${slice.groupFile} lines ${slice.lineStart}-${slice.lineEnd} (sha256=${slice.groupSha256}) via ${PRINCIPLE_SOURCE_POINTER}#${slice.anchor} (sha256=${slice.readmeSha256}). It is a read-only dispatch slice, not a second authority: ${PRINCIPLE_DIRECTORY}/ stays the only original and this material is never written back. It is the only principle text in this packet; ${PRINCIPLE_SOURCE_POINTER} itself is not delivered and cannot be opened from here.`}

/**
 * Resolve `principle_source` into exactly one principle's text.
 *
 * Three refusals, all raised here at the single entry and therefore before any
 * provider is dispatched: the README digest must match the pointer, the anchor
 * must exist as a README row, and that row's group file must yield the body at
 * the sub-anchor it declares. A group file's own digest cannot be compared with
 * the pointer (the pointer carries README's digest only); it is recorded in the
 * slice so a reader can prove which bytes were opened.
 */
export function readPrincipleSlice(pointer, { surface = "review", repositoryRoot = PRINCIPLE_REPOSITORY_ROOT } = {}) {
  assertPrincipleSourceShape(pointer, surface);
  const [location, digest] = pointer.split(" sha256=");
  const anchor = location.slice(location.indexOf("#") + 1);
  let readmeBytes;
  try {
    readmeBytes = readRegisteredFile(resolve(repositoryRoot, PRINCIPLE_SOURCE_POINTER), PRINCIPLE_SOURCE_POINTER);
  } catch (error) {
    throw principleRefusal("PRINCIPLE_SOURCE_NOT_FOUND", `${PRINCIPLE_SOURCE_POINTER} could not be read (${error.message}); the principle slot cannot be resolved for ${surface}`);
  }
  const readmeDigest = sha256(readmeBytes);
  if (readmeDigest !== digest) {
    throw principleRefusal("PRINCIPLE_SOURCE_DIGEST_MISMATCH", `principle_source for ${surface} declares sha256=${digest} but ${PRINCIPLE_SOURCE_POINTER} is sha256=${readmeDigest}; re-read the file and use its current digest`);
  }
  const rows = principleRows(readmeBytes.toString("utf8"));
  const idAnchor = PRINCIPLE_ID_ANCHOR.exec(anchor);
  const row = idAnchor
    ? rows.find(candidate => candidate.id === `P-${idAnchor[1]}`)
    : rows.find(candidate => principleHeadingSlug(candidate.label) === anchor);
  if (!row) {
    throw principleRefusal("PRINCIPLE_ANCHOR_NOT_FOUND", `principle_source for ${surface} names #${anchor}, which is no row of ${PRINCIPLE_SOURCE_POINTER}; legal anchors are "#p-001".."#p-015" or a row's own title slug such as "#p-004-不许假绿"`);
  }
  if (!PRINCIPLE_GROUP_FILE.test(row.file) || row.file === "README.md" || !row.subAnchor) {
    throw principleRefusal("PRINCIPLE_BODY_NOT_FOUND", `row ${row.id} in ${PRINCIPLE_SOURCE_POINTER} does not link a principle group file anchor (found ${JSON.stringify(row.file)}#${JSON.stringify(row.subAnchor)})`);
  }
  let groupBytes;
  try {
    groupBytes = readRegisteredFile(resolve(repositoryRoot, PRINCIPLE_DIRECTORY, row.file), `${PRINCIPLE_DIRECTORY}/${row.file}`);
  } catch (error) {
    throw principleRefusal("PRINCIPLE_BODY_NOT_FOUND", `row ${row.id} points at ${PRINCIPLE_DIRECTORY}/${row.file}, which could not be read (${error.message})`);
  }
  const slice = principleEntrySlice(groupBytes.toString("utf8"), row.subAnchor);
  if (slice === null) {
    throw principleRefusal("PRINCIPLE_BODY_NOT_FOUND", `row ${row.id} points at ${PRINCIPLE_DIRECTORY}/${row.file}#${row.subAnchor}, and no "### " heading there has that slug`);
  }
  if (!slice.sentence) {
    throw principleRefusal("PRINCIPLE_BODY_NOT_FOUND", `row ${row.id} resolves to ${PRINCIPLE_DIRECTORY}/${row.file}#${row.subAnchor}, but that entry has no falsifiable sentence under its heading; there is no principle text to cite`);
  }
  const bytes = Buffer.byteLength(slice.text, "utf8");
  if (bytes > PRINCIPLE_TEXT_LIMIT_BYTES) {
    throw principleRefusal("PRINCIPLE_BODY_TOO_LARGE", `${row.id} carries ${bytes} bytes of principle text, over the ${PRINCIPLE_TEXT_LIMIT_BYTES}-byte single-principle slice cap`);
  }
  const groupDigest = sha256(groupBytes);
  // The delivered material is the slice alone: provenance travels in
  // review-instructions.md, so the budget pays for the principle text and not
  // for a header repeating what the instruction already says.
  const text = slice.text;
  return Object.freeze({
    key: PRINCIPLE_MATERIAL_KEY,
    text,
    bytes: Buffer.byteLength(text, "utf8"),
    bodyBytes: bytes,
    principle: row.id,
    title: row.title,
    anchor,
    groupFile: row.file,
    subAnchor: row.subAnchor,
    lineStart: slice.lineStart,
    lineEnd: slice.lineEnd,
    readmeSha256: readmeDigest,
    groupSha256: groupDigest,
  });
}
export function principleSlotOf(rule) {
  const keys = [...(rule?.required ?? []), ...(rule?.optional ?? [])];
  return ["principle_source", "principle_check"].some((key) => keys.includes(key));
}

// Unit faces are contract and instruction projections, not new stages and not a
// second public command. Their rules are declared in the material matrix
// (`units`) after TCR-G5; nothing is duplicated in code.
export const UNIT_INLINE_LIMIT_BYTES = 300 * 1024;
export const MATERIAL_SHARD_TARGET_BYTES = 96 * 1024;
export function unitMaterialRule(unit) {
  return reviewUnitFromMaterials({ unit }).rule;
}
export const BULK_CARRIER_LIMIT_BYTES = 4 * 1024 * 1024;
// Hard ceiling on how many Phase rows one package-level review may carry. Over the
// ceiling the face blocks (records unavailable) instead of sharding: sharding would
// break "review the whole package once", which is the only basis for judging whether
// this round's increment is right. 2026-12-03 user ruling.
export const PHASE_ROW_LIMIT = 24;
export function measureMaterialBytes(rule, materials) {
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) {
    throw new TypeError("MATERIAL_INCOMPLETE: materials must be a plain object");
  }
  const parts = [];
  let total = 0;
  for (const [key, value] of Object.entries(materials)) {
    if (rule.generated?.includes(key) && key !== PRINCIPLE_MATERIAL_KEY) continue;
    const bytes = materialBytes(value).length;
    total += bytes;
    parts.push(`${key}=${bytes}`);
  }
  return Object.freeze({ total, parts: Object.freeze(parts) });
}
function sha256(bytes){return createHash("sha256").update(bytes).digest("hex");}
function materialBytes(value){if(Buffer.isBuffer(value)||value instanceof Uint8Array)return Buffer.from(value);if(typeof value==="string")return Buffer.from(value,"utf8");return Buffer.from(JSON.stringify(value,null,2)+"\n","utf8");}
function materialPresent(value){return typeof value==="string" ? value.trim().length>0 : value!==undefined&&value!==null;}
// These reveal materials are part of the same direction request. The broker
// keeps them hidden until reconstruct completes, but their absence is not a
// simplification option: reveal has no content and challenge cannot run.
const DIRECTION_REVEAL_MATERIALS = Object.freeze(["current_selection","alternatives","selection_rationale","key_assumptions"]);
function materialValueMissing(value) {
  if (!materialPresent(value)) return true;
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return value.byteLength === 0;
  return typeof value === "object" && !Buffer.isBuffer(value) && !(value instanceof Uint8Array)
    && Object.keys(value).length === 0;
}
export function missingDirectionRevealMaterials(materials) {
  if (!materials || typeof materials !== "object" || Array.isArray(materials)) return [...DIRECTION_REVEAL_MATERIALS];
  return DIRECTION_REVEAL_MATERIALS.filter((key) => !Object.hasOwn(materials, key) || materialValueMissing(materials[key]));
}
export function directionRevealMaterialMessage(missing) {
  return `方向审查缺少揭示材料，challenge 无法执行（缺少 ${missing.join("、")}）；同一请求必须同时提供已选方向、备选方案、选择理由和关键假设`;
}
export const PHASE_DIFF_INLINE_LIMIT_BYTES = 288 * 1024;

// The runner owns requests; buildReviewMaterials remains the low-level packet
// transport used by existing callers. References are resolved by the public
// task owner before this boundary, never by a second filesystem reader here.
// P22/T005 (N-041 / D-7): a code review request must say which bytes it reviews
// and from which baseline. Without the scoped diff the reviewer diffs the whole
// tree; without the baseline commit his readings match no version. Four errors,
// none of them reported, and the reviewer fixes it himself.
const WHOLE_SPEC_TITLE = /^#\s+功能规格：/mu;
const WHOLE_SPEC_SECTIONS = Object.freeze([
  "## 这是什么，给谁用？",
  "## 一页看懂：谁要什么结果，怎么算通过？",
  "## 为什么做，给谁用？",
  "## 做成什么样？",
  "## 打算怎么做？",
  "## 阶段大纲：几个阶段，各交什么？",
  "## 谁先谁后？",
  "## 还有什么没定？",
  "## 实现设计（全局权威）",
  "## 怎么算通过？",
  "## 测试计划是什么？",
  "## 有什么风险和未决？",
  "## Appendix A — 验收判据（唯一权威）",
  "## Appendix B — 需求与编号对照",
]);

// A package spec-delta may legitimately quote one template heading; pasting the
// whole-document frame (title + several whole-document sections) is a substitution.
export function assertSpecIncrementNotWholeSpec(value) {
  if (typeof value !== "string") return;
  const lines = new Set(value.split(/\r?\n/u).map((line) => line.trim()));
  const matched = WHOLE_SPEC_SECTIONS.filter((heading) => lines.has(heading));
  if ((WHOLE_SPEC_TITLE.test(value) && matched.length >= 3) || matched.length >= 5) {
    throw Object.assign(new Error(`MATERIAL_FORBIDDEN: unit_material.spec_increment carries the whole spec.md skeleton (${matched.length} whole-document sections); supply only this package's spec-delta (FR/AC/Appendix A slice), never a pasted spec.md`), { code: "MATERIAL_FORBIDDEN" });
  }
}

function requireReviewScope(input) {
  const source = input && typeof input.source === "object" && input.source !== null ? input.source : {};
  const diffPath = typeof source.diffPath === "string" ? source.diffPath.trim() : "";
  const baseCommit = typeof source.baseCommit === "string" ? source.baseCommit.trim() : "";
  if (!diffPath) throw Object.assign(new Error("MATERIAL_MISSING: 审查范围清单 requires the scoped diff bytes (source.diffPath); the entry must not hand the reviewer the whole tree"), { code: "MATERIAL_MISSING" });
  if (!/^[a-f0-9]{40,64}$/.test(baseCommit)) throw Object.assign(new Error("MATERIAL_MISSING: 基线 commit requires source.baseCommit as a 40-64 lowercase hex commit id; without it the readings match no version"), { code: "MATERIAL_MISSING" });
}

export function validateBuildPlanRequest(input) {
  const materials = input.materials;
  const unit = materials && typeof materials === "object" && Object.hasOwn(materials,"unit") ? reviewUnitFromInput(input) : null;
  if (unit && unit.rule.source_bundle !== "diff") {
    assertPlainMaterials(materials);
    const { rule } = unit;
    const callerRoute = ["provider", "providers", "model", "route", "provider_allowlist", "provider_selection", "provider_models", "provider_identities"].find(key => Object.hasOwn(input, key));
    if (callerRoute) throw Object.assign(new Error(`ROUTE_UNAVAILABLE: ${callerRoute} is owned by the trusted route`), { code: "ROUTE_UNAVAILABLE" });
    const content = Object.fromEntries(Object.entries(materials).filter(([key]) => key !== "unit"));
    const legal = new Set([...rule.required, ...rule.optional]);
    for (const key of Object.keys(content)) {
      if (!legal.has(key) || rule.generated.includes(key)) throw Object.assign(new Error(materialForbiddenMessage(key, rule)), { code: "MATERIAL_FORBIDDEN" });
    }
    if (rule.artifact_shape === "text" && (typeof content.unit_material !== "string" || !content.unit_material.trim())) throw new Error("MATERIAL_INCOMPLETE: unit_material requires the complete author artifact text");
    if (rule.artifact_shape === "plan") {
      const body=content.unit_material;
      const keys=body&&typeof body==="object"&&!Array.isArray(body)?Object.keys(body).sort().join(","):"";
      // spec-maker has its own contract since P5: the reviewed object is the
      // package increment (spec increment + convergence card + intent), not the
      // whole plan. The historical full-plan shape stays accepted so old
      // requests and old originals remain readable.
      const specMakerShape=rule.surface==="unit/spec-maker"&&keys==="convergence_card,intent_translation,route,spec_increment";
      if (specMakerShape) {
        for (const key of ["spec_increment","convergence_card","intent_translation","route"]) {
          const value=body[key];
          const emptyObject=value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===0;
          if (!materialPresent(value)||emptyObject) throw new Error(`MATERIAL_INCOMPLETE: unit_material.${key} requires the spec-maker review material`);
        }
        assertSpecIncrementNotWholeSpec(body.spec_increment);
      } else if (keys==="phase_authorities,phase_index,spec"&&typeof body.spec==="string"&&body.spec.trim()) {
        // Reuse the existing physical Phase/index reconciliation; never accept a
        // map of unresolved ref descriptors as full Phase bodies.
        providerMaterialEntries({stage:"build-plan",activation_cohort:"post",materials:{phase_authorities:body.phase_authorities,phase_index:body.phase_index}});
      } else {
        throw new Error("MATERIAL_INCOMPLETE: unit_material requires either the spec-maker increment package {spec_increment, convergence_card, intent_translation, route} or the historical {spec, phase_authorities, phase_index} plan shape");
      }
    }
    measureMaterialBytes(rule, content);
    return;
  }
  if (input.stage !== "build-plan" || (input.activation_cohort ?? input.activationCohort ?? "pre") !== "post") return;
  assertPlainMaterials(materials);
  const legacy = input.legacy === true || Object.hasOwn(input, "request_version");
  const required = stageMaterials.stages["build-plan"].profiles.post.required;
  if (!legacy) {
    for (const key of required) {
      if (key === "review_instructions") continue;
      const value = materials[key];
      const descriptor = value && typeof value === "object" && (Object.hasOwn(value, "ref") || Object.hasOwn(value, "sha256"));
      const nonTextBaseline = key === "decision_baseline" && typeof value !== "string";
      if (nonTextBaseline || !materialPresent(value) || descriptor) {
        throw Object.assign(new Error(`MATERIAL_MISSING: ${key} requires nonempty inline content`), { code: "MATERIAL_MISSING" });
      }
    }
    // A required key already refuses above. An optional key must refuse by the
    // same name: an unresolved top-level descriptor on any key would otherwise
    // be serialized into the packet as JSON text and read as delivered bytes.
    for (const [key, value] of Object.entries(materials)) {
      if (isUnresolvedMaterialRef(value)) {
        throw Object.assign(new Error(`MATERIAL_MISSING: ${key} reference must be resolved by the public review owner before packet delivery`), { code: "MATERIAL_MISSING" });
      }
    }
  } else {
    for (const [key, value] of Object.entries(materials)) {
      if (isUnresolvedMaterialRef(value)) {
        throw Object.assign(new Error(`MATERIAL_MISSING: ${key} reference must be resolved by the public review owner before packet delivery`), { code: "MATERIAL_MISSING" });
      }
    }
    if (!materialPresent(materials.decision_baseline)) console.warn("LEGACY_DECISION_BASELINE_MISSING: supplied historical request has no decision baseline; review coverage is limited");
  }
}

const PHASE_DIFF_SHARD_TARGET_BYTES = 96 * 1024;
const FULL_PHASE_DIFF_PREFIXES = [
  "runtime/",
  "workflows/",
  "skills/grill-with-docs/",
  "skills/spec-clarify/",
  "skills/talk-with-zhipeng/",
  "skills/wh-review/",
  "skills/backend-testing/",
  "skills/frontend-testing/",
  "skills/fullstack-slice-testing/",
  "skills/plan-ceo-review/",
  "skills/plan-design-review/",
  "skills/plan-eng-review/",
  "skills/simplicity-guard/",
  "skills/spec-analyze/",
  "skills/test-routing-advisor/",
  "tools/cli/",
];
const FULL_PHASE_DIFF_FILES = new Set(["skills/catalog.yaml"]);

// Provider-visible Phase diffs must include implementation and test source
// code regardless of which project owns the path. Keep documentation,
// configuration, fixtures, and generated reports as bounded summaries unless
// they are selected through the normal context/authority maps. If the complete
// semantic packet still exceeds the hard cap, the caller fails closed instead
// of replacing these sources with summaries.
const FULL_PHASE_DIFF_CODE_EXTENSIONS = new Set([
  ".c", ".cc", ".cpp", ".cxx", ".css", ".fish", ".go", ".h", ".hpp",
  ".java", ".js", ".jsx", ".kt", ".m", ".mjs", ".mm", ".php", ".py",
  ".pyi", ".rb", ".rs", ".sass", ".scss", ".sh", ".sql", ".svelte",
  ".swift", ".ts", ".tsx", ".vue", ".zsh",
]);
const VERIFY_CODE_EXCLUDED_PATH_SEGMENTS = new Set([
  ".git", "node_modules", ".venv", "vendor", "dist", "build", "coverage",
  "test-results", "__pycache__", "generated",
]);
const VERIFY_CODE_TEST_PATH_SEGMENTS = new Set(["test", "tests", "__tests__", "spec", "specs"]);

// Terminal review examines the current implementation, not every test, fixture,
// report, and workflow note changed while the task was being executed. Keep
// the production seams complete and deliver the directly relevant contract
// tests; all other changed paths remain represented by bounded summaries and
// the canonical diff archive. This is packet slicing only, not evidence
// deletion or a second review scope.
const VERIFY_CODE_FULL_DIFF_PREFIXES = [
  "core/",
  "runtime/",
  "skills/wh-review/scripts/",
  "skills/architect-code-review/",
  "tools/cli/",
  "tools/host/",
];
const VERIFY_CODE_FULL_DIFF_FILES = new Set([
  "skills/catalog.yaml",
  "skills/wh-review/SKILL.md",
  "skills/wh-review/contracts/provider-protocol.md",
  "skills/wh-review/contracts/build-code.md",
  "skills/wh-review/skill-bundle.json",
  "runtime/review/stage-materials.json",
  "workflows/build-code/SKILL.md",
  "workflows/build-code/skill-deps.yaml",
  "workflows/build-code/steps.json",
]);
const VERIFY_CODE_RELEVANT_TEST_FILES = new Set([
  "tests/contract/ocr-delegation-adapter.test.mjs",
  "tests/contract/ocr-delegation-route.test.mjs",
  "tests/contract/ocr-production-cutover.test.mjs",
  "tests/review/review-record-route.test.mjs",
  "tests/contract/review-materials-contract.test.mjs",
  "tests/contract/verify-architect-acceptance.test.mjs",
  "tests/stage-review-cost-policy.test.mjs",
]);
// The terminal OCR surface is the host/provider boundary and its
// authenticated execution consumer. Other implementation changes remain in
// the canonical diff index and summaries; sending every historical task
// helper/test implementation to a provider turns a code review into a bulk
// repository scan and is the source of the observed multi-minute stalls.
const VERIFY_CODE_REVIEW_SURFACE_PREFIXES = [
  "runtime/review/",
  "tools/cli/stage-runtime.mjs",
  "skills/wh-review/scripts/review-materials.mjs",
  "skills/wh-review/scripts/simple-review-runner.mjs",
  "workflows/build-code/",
];
/**
 * Large Phase packets keep the implementation and workflow boundaries that
 * directly own the current contract complete. Configuration, generic skill
 * catalog/registry metadata, architecture reports, fixtures, generated
 * reports, and task materials stay provider-visible only as bounded summaries;
 * their canonical bytes remain available for audit. This keeps the provider
 * packet below the hard transport limit without hiding changed-file coverage.
 */
export function phaseDiffDeliveryForPath(path) {
  return FULL_PHASE_DIFF_FILES.has(path)
    || FULL_PHASE_DIFF_PREFIXES.some((prefix) => path.startsWith(prefix))
    || FULL_PHASE_DIFF_CODE_EXTENSIONS.has(extname(path).toLowerCase())
    ? "included"
    : "summary";
}

function excludedVerifyCodePath(path) {
  const segments = String(path).split("/");
  const lowerSegments = segments.map((segment) => segment.toLowerCase());
  if (lowerSegments.some((segment) => VERIFY_CODE_EXCLUDED_PATH_SEGMENTS.has(segment))) return true;
  const basename = lowerSegments.at(-1) ?? "";
  return /\.(?:min|bundle|generated)(?:\.[^.]+)+$/.test(basename);
}

/** Classify source changes without resolving or normalizing their paths. */
export function classifyReviewableCodePath(path) {
  if (typeof path !== "string" || excludedVerifyCodePath(path)) return null;
  if (!FULL_PHASE_DIFF_CODE_EXTENSIONS.has(extname(path).toLowerCase())) return null;
  const segments = path.toLowerCase().split("/");
  const basename = segments.at(-1) ?? "";
  const isTest = segments.some((segment) => VERIFY_CODE_TEST_PATH_SEGMENTS.has(segment))
    || /(?:^|[._-])(?:test|spec)(?:[._-]|$)/.test(basename);
  return isTest ? "test" : "implementation";
}

export function verifyCodeDiffDeliveryForPath(path) {
  return typeof path === "string" && !excludedVerifyCodePath(path) && (VERIFY_CODE_RELEVANT_TEST_FILES.has(path)
    || VERIFY_CODE_FULL_DIFF_FILES.has(path)
    || VERIFY_CODE_FULL_DIFF_PREFIXES.some((prefix) => path.startsWith(prefix))
    // Terminal review is used by projects outside WorkflowHub too.  A project
    // path must not fall back to a summary merely because it is not in this
    // runtime's own prefix list; otherwise the provider receives no code
    // anchor for the actual subject under review.
    || classifyReviewableCodePath(path) !== null)
    ? "included"
    : "summary";
}

// Declarative terminal=complete-packet seam; diff presentation never filters paths.
export function selectTerminalDiffPaths(sections, stage, reviewScope) {
  if(stage !== "build-code" || reviewScope !== TERMINAL_REVIEW_SCOPE) return null;
  return new Set(sections.map(section => section.path));
}

export function selectVerifyCodeDiffPaths(sections, stage) {
  if (stage !== "verify-code") return null;
  return new Set(sections
    .filter((section) => VERIFY_CODE_FULL_DIFF_FILES.has(section.path)
      || VERIFY_CODE_REVIEW_SURFACE_PREFIXES.some((prefix) => section.path === prefix || section.path.startsWith(prefix))
      || ["implementation", "test"].includes(classifyReviewableCodePath(section.path))
      || VERIFY_CODE_RELEVANT_TEST_FILES.has(section.path))
    .map((section) => section.path));
}


export function materialAllowlistForRule(rule, { includeGenerated = true } = {}) {
  if (!rule || typeof rule !== "object" || Array.isArray(rule)) {
    throw new TypeError("MATERIAL_INCOMPLETE: material rule must be an object");
  }
  const required = [...(rule.required ?? [])];
  const optional = [...(rule.optional ?? [])];
  const generated = [...(rule.generated ?? [])];
  const forbidden = [...(rule.forbidden ?? [])];
  const generatedKeys = new Set(generated);
  const legal = [...new Set([...required, ...optional])]
    .filter((key) => includeGenerated || !generatedKeys.has(key))
    .sort((left, right) => Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8")));
  const known = [...new Set([...required, ...optional, ...generated, ...forbidden])];
  return Object.freeze({
    required: Object.freeze(required),
    optional: Object.freeze(optional),
    generated: Object.freeze(generated),
    forbidden: Object.freeze(forbidden),
    legal: Object.freeze(legal),
    known: Object.freeze(known),
  });
}

export function materialForbiddenMessage(key, rule, { allowedKeys = null } = {}) {
  const allowlist = materialAllowlistForRule(rule);
  const legal = allowedKeys ?? allowlist.legal;
  return `MATERIAL_FORBIDDEN: ${key} is not allowed for this review; legal material keys: ${legal.join(", ")}`;
}

function assertPlainMaterials(materials) {
  if (!materials || typeof materials !== "object" || Array.isArray(materials)
      || Object.getPrototypeOf(materials) !== Object.prototype) {
    throw new TypeError("MATERIAL_INCOMPLETE: materials must be a plain object");
  }
}

/** Validate direction inputs before creating a packet; no decision-log comparison. */
export function validateDirectionReviewInput({ materials } = {}) {
  assertPlainMaterials(materials);
  const rule = reviewRuleFor("make-decision", "direction");
  const allowlist = materialAllowlistForRule(rule, { includeGenerated: false });
  const errors = [];
  // Reveal keys are required, but they are reported together as one explicit
  // incomplete-request error instead of a generic per-key "missing <key>".
  const revealGaps = missingDirectionRevealMaterials(materials);
  for (const key of allowlist.required.filter((key) => !allowlist.generated.includes(key) && !DIRECTION_REVEAL_MATERIALS.includes(key))) {
    if (!Object.hasOwn(materials, key)) errors.push("missing " + key);
    else if (!materialPresent(materials[key])
        || (typeof materials[key] === "object" && Object.keys(materials[key]).length === 0)) {
      errors.push("empty " + key);
    }
  }
  if (revealGaps.length) errors.push(directionRevealMaterialMessage(revealGaps));
  const forbidden = Object.keys(materials).filter((key) => !allowlist.legal.includes(key));
  if (forbidden.length) errors.push("forbidden " + forbidden.join(", ") + "; legal material keys: " + allowlist.legal.join(", "));
  if (errors.length) {
    const error = new Error("MATERIAL_INCOMPLETE: direction input " + errors.join("; "));
    error.code = "MATERIAL_INCOMPLETE";
    throw error;
  }
  return true;
}

export function validateVerifyAcceptanceSummary(value, { expectedCriterionIds = null } = {}) {
  const raw = Buffer.isBuffer(value) ? value.toString("utf8") : typeof value === "string" ? value : JSON.stringify(value);
  if (typeof raw !== "string" || raw.trim() === "") throw new Error("MATERIAL_INCOMPLETE: terminal acceptance_criteria is empty");
  const text = raw.trim();
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* Markdown summaries are also supported. */ }
  if (/"criteria"\s*:\s*\[\s*\]/i.test(text) || /"acceptance_criteria"\s*:\s*\[\s*\]/i.test(text)) {
    throw new Error("MATERIAL_INCOMPLETE: terminal acceptance_criteria contains an empty criteria list");
  }
  const candidateArrays = [];
  if (Array.isArray(parsed)) candidateArrays.push(parsed);
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    for (const key of ["criteria", "acceptance_criteria", "items"]) {
      if (Object.hasOwn(parsed, key)) candidateArrays.push(parsed[key]);
    }
  }
  for (const entries of candidateArrays) {
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error("MATERIAL_INCOMPLETE: terminal acceptance_criteria must contain current AC entries");
    }
    if (entries.some((entry) => {
      if (typeof entry === "string") return !ACCEPTANCE_ID.test(entry);
      return !entry || typeof entry !== "object" || !ACCEPTANCE_ID.test(String(entry.acceptance_criterion_id ?? entry.id ?? ""));
    })) {
      throw new Error("MATERIAL_INCOMPLETE: terminal acceptance_criteria entries must identify ACs");
    }
  }
  if (!ACCEPTANCE_ID.test(text)) throw new Error("MATERIAL_INCOMPLETE: terminal acceptance_criteria must name current ACs");
  if (Array.isArray(expectedCriterionIds) && expectedCriterionIds.length > 0) {
    const actual = [...new Set([...text.matchAll(ACCEPTANCE_IDS)].map(([id]) => id.toUpperCase()))].sort();
    const expected = [...new Set(expectedCriterionIds.map((id) => String(id).toUpperCase()))].sort();
    if (actual.length !== expected.length || actual.some((id, index) => id !== expected[index])) {
      throw new Error(`MATERIAL_INCOMPLETE: terminal acceptance_criteria does not match current spec AC set (expected ${expected.join(", ")}, received ${actual.join(", ")})`);
    }
  }
  return true;
}

export function validateAuthorityMap(key, value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`MATERIAL_INCOMPLETE: ${key} requires a structured map`);
  if (!["complete", "unknown"].includes(value.state)) throw new Error(`MATERIAL_INCOMPLETE: ${key}.state must be complete or unknown`);
  if (typeof value.summary !== "string" || value.summary.trim() === "") throw new Error(`MATERIAL_INCOMPLETE: ${key}.summary is required`);
  if (!Array.isArray(value.entries)) throw new Error(`MATERIAL_INCOMPLETE: ${key}.entries must be an array`);
  for (const entry of value.entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
        typeof entry.id !== "string" || entry.id.trim() === "" ||
        typeof entry.subject !== "string" || entry.subject.trim() === "" ||
        typeof entry.rationale !== "string" || entry.rationale.trim() === "") {
      throw new Error(`MATERIAL_INCOMPLETE: ${key}.entries require id, subject, and rationale`);
    }
    if (Object.hasOwn(entry, "not_needed_reason")) throw new Error(`MATERIAL_FORBIDDEN: ${key}.${entry.id}.not_needed_reason is retired; declare a disposition instead`);
    if (!['complete', 'not_applicable', 'unknown'].includes(entry.disposition)) throw new Error(`MATERIAL_INCOMPLETE: ${key}.${entry.id}.disposition is required`);
    if (entry.disposition === 'complete') {
      validateAnchors(key, entry.id, entry.anchors);
    } else {
      if (entry.anchors !== undefined) throw new Error(`MATERIAL_INCOMPLETE: ${key}.${entry.id} may not mix ${entry.disposition} with anchors`);
      if (typeof entry.reason_code !== 'string' || entry.reason_code.trim() === '' || typeof entry.reason !== 'string' || entry.reason.trim() === '') {
        throw new Error(`MATERIAL_INCOMPLETE: ${key}.${entry.id} requires reason_code and reason for ${entry.disposition}`);
      }
    }
  }
  if (key === "evidence_map") validateDistinctAcceptanceEvidenceAnchors(value);
  if (value.state === "unknown" && (typeof value.unknown_reason !== "string" || value.unknown_reason.trim() === "")) {
    throw new Error(`MATERIAL_INCOMPLETE: ${key}.unknown_reason is required when state is unknown`);
  }
}

function validateDistinctAcceptanceEvidenceAnchors(value) {
  const owners = [];
  for (const entry of value.entries.filter(({ id, disposition }) => disposition === "complete" && /^AC-/.test(id))) {
    for (const anchor of entry.anchors ?? []) {
      const previous = owners.find(({ anchor: previousAnchor, entryId }) => entryId !== entry.id
        && previousAnchor.path === anchor.path
        && previousAnchor.start_line <= anchor.end_line
        && anchor.start_line <= previousAnchor.end_line);
      if (previous !== undefined) {
        throw new Error(`MATERIAL_INCOMPLETE: evidence_map ${previous.entryId} and ${entry.id} overlap one proving anchor; each AC needs a distinct implementation/test block`);
      }
      owners.push({ anchor, entryId: entry.id });
    }
  }
}

function validateAnchors(key, entryId, anchors) {
  if (!Array.isArray(anchors) || anchors.length === 0) throw new Error(`MATERIAL_INCOMPLETE: ${key}.${entryId}.anchors must be a non-empty array`);
  const ids = new Set();
  for (const anchor of anchors) {
    if (!anchor || typeof anchor !== "object" || Array.isArray(anchor) ||
        typeof anchor.id !== "string" || anchor.id.trim() === "" || ids.has(anchor.id) ||
        !ANCHOR_PATH.test(anchor.path ?? "") || !Number.isSafeInteger(anchor.start_line) || anchor.start_line < 1 ||
        !Number.isSafeInteger(anchor.end_line) || anchor.end_line < anchor.start_line ||
        typeof anchor.role !== "string" || anchor.role.trim() === "" ||
        typeof anchor.reason !== "string" || anchor.reason.trim() === "") {
      throw new Error(`MATERIAL_INCOMPLETE: ${key}.${entryId}.anchors require unique id, snapshot path, line range, role, and reason`);
    }
    ids.add(anchor.id);
  }
}

export function validateBuildCodeAcceptanceMap(value) {
  if (!Array.isArray(value.acceptance_ids) || value.acceptance_ids.length === 0 || value.acceptance_ids.some((id) => typeof id !== "string" || id.trim() === "") || new Set(value.acceptance_ids).size !== value.acceptance_ids.length) {
    throw new Error("MATERIAL_INCOMPLETE: acceptance_map.acceptance_ids must be a non-empty unique AC list");
  }
  const entryIds = new Set();
  for (const entry of value.entries) {
    if (!value.acceptance_ids.includes(entry.id) || entryIds.has(entry.id)) throw new Error("MATERIAL_INCOMPLETE: acceptance_map entries must map each declared AC exactly once");
    entryIds.add(entry.id);
    if (typeof entry.implementation !== "string" || entry.implementation.trim() === "" || typeof entry.verification !== "string" || entry.verification.trim() === "") {
      throw new Error("MATERIAL_INCOMPLETE: acceptance_map entries require implementation and verification");
    }
    for (const key of ["implementation_anchor_ids", "verification_anchor_ids"]) {
      if (!Array.isArray(entry[key]) || entry[key].length === 0
          || new Set(entry[key]).size !== entry[key].length
          || entry[key].some((id) => typeof id !== "string" || id.trim() === "")) {
        throw new Error(`MATERIAL_INCOMPLETE: acceptance_map ${entry.id} requires non-empty ${key}`);
      }
    }
  }
  if (entryIds.size !== value.acceptance_ids.length) throw new Error("MATERIAL_INCOMPLETE: acceptance_map must map every declared AC");
  if (value.acceptance_ids.length > 1) {
    const signatures = value.entries.map((entry) => JSON.stringify({
      change_ids: entry.change_ids ?? [],
      implementation: entry.implementation,
      verification: entry.verification,
      anchors: entry.anchors ?? [],
    }));
    if (new Set(signatures).size === 1) throw new Error("MATERIAL_INCOMPLETE: acceptance_map requires distinct evidence for each AC; generic mapping is not allowed");
  }
}

export function validatePhaseTestManifest({ required, listed } = {}) {
  if (!Array.isArray(required) || required.length === 0 || !Array.isArray(listed)) {
    throw new TypeError("phase test manifest requires required and listed path arrays");
  }
  const declared = new Set(listed);
  const missing = [...new Set(required)].filter((path) => !declared.has(path));
  if (missing.length > 0) throw new Error(`MATERIAL_INCOMPLETE: Phase test manifest is missing ${missing.join(", ")}`);
  return Object.freeze({ required: [...new Set(required)], listed: [...declared].sort() });
}

// `repos/<repo-id>/<repo-relative path>`: the multi-repository source namespace.
// The runtime owns both ends (tools/cli/stage-runtime.mjs projects the key for
// multi-repo scopes and reads it back out of the packet), so it is a request surface
// rather than an undeclared semantic key. This function only rejects shapes that
// cannot name a repo file (empty/`..` segments, absolute paths); bounding the key to
// the task's changed paths is the caller's job where it has that set, and is not
// asserted here.
function repoNamespacedMaterialKey(key) {
  if (typeof key !== "string" || !key.startsWith("repos/")) return false;
  const segments = key.split("/");
  return segments.length >= 3 && segments[0] === "repos"
    && segments.slice(1).every(segment => segment !== "" && segment !== "." && segment !== "..");
}

export function validateMaterialAllowlist(rule, materials, { undeclaredMaterial = "refuse" } = {}) {
  const allowlist = materialAllowlistForRule(rule);
  const filtered = {};
  const discarded_facts = [];
  for (const key of Object.keys(materials)) {
    if (allowlist.legal.includes(key)) {
      filtered[key] = materials[key];
      continue;
    }
    if (allowlist.forbidden.includes(key) || RETIRED_MATERIAL_KEYS.has(key)) throw new Error(materialForbiddenMessage(key, rule));
    // A repo-namespaced source key (`repos/<repo-id>/<path>`) is a request surface the
    // runtime projects itself (tools/cli/stage-runtime.mjs builds it for multi-repo
    // scopes and reads it back from the packet). It is not an undeclared semantic key,
    // so it passes through; every other undeclared key still refuses by name.
    if (repoNamespacedMaterialKey(key)) {
      filtered[key] = materials[key];
      continue;
    }
    // AC-REVIEW-003 / P3 face rule: a stage face declares its material keys, so an
    // undeclared key is a named refusal, never a silent drop. The material-only
    // surface (a request that names no declared material at all) still records a
    // visible drop fact, and only that surface may ask for it.
    if (undeclaredMaterial === "drop") {
      discarded_facts.push({ fact_kind: "material_unknown_key_dropped", dropped_key: key,
        finding_excerpt: JSON.stringify({ dropped_key: key }), reason: "not_in_stage_material_allowlist" });
      continue;
    }
    throw Object.assign(
      new Error(`MATERIAL_UNDECLARED_KEY: ${key} is not declared for this review face; legal material keys: ${allowlist.legal.join(", ")}`),
      { code: "MATERIAL_UNDECLARED_KEY", dropped_key: key },
    );
  }
  if (discarded_facts.length) for (const fact of discarded_facts) console.warn(`MATERIAL_UNKNOWN_KEY_DROPPED: ${fact.dropped_key} is not in the ${rule.stage ?? "stage"} material allowlist`);
  return { materials: filtered, discarded_facts };
}

export function buildPlanningArtifacts({
  activationCohort = "pre",
  rawRequirementIndex = null,
  approvedSpec = null,
  draftSpec = null,
  acceptanceCriteria = null,
  draftPlan = null,
  draftTasks = null,
  phaseAuthorities = null,
  phaseIndex = null,
  deferredItems = null,
  openItems = null,
} = {}) {
  const derivedDeferredItems = deferredItems
    ?? (rawRequirementIndex && typeof rawRequirementIndex === "object" ? rawRequirementIndex.deferred_items ?? null : null);
  const derivedOpenItems = openItems
    ?? (rawRequirementIndex && typeof rawRequirementIndex === "object" ? rawRequirementIndex.open_items ?? null : null);
  const common = {
    schema_version: "spec-analyze-planning-artifacts.v1",
    source_artifact: "decision-log",
    raw_requirement_index: rawRequirementIndex,
    acceptance_criteria: acceptanceCriteria,
    ...(derivedDeferredItems === null ? {} : { deferred_items: derivedDeferredItems }),
    ...(derivedOpenItems === null ? {} : { open_items: derivedOpenItems }),
    finding_disposition: "pending_main_agent_review",
  };
  if (activationCohort === "post") return Object.freeze({
    ...common,
    schema_version: "spec-analyze-planning-artifacts.v2",
    activation_cohort: "post",
    draft_spec: draftSpec,
    phase_authorities: phaseAuthorities,
    phase_index: phaseIndex,
  });
  if (activationCohort !== "pre") throw new Error(`MATERIAL_INCOMPLETE: invalid build-plan activation cohort ${activationCohort}`);
  return Object.freeze({ ...common, approved_spec: approvedSpec, draft_plan: draftPlan, draft_tasks: draftTasks });
}

const ruleFor = reviewRuleFor;

function ruleForIdentity(stage, reviewTrack, reviewScope, reviewKind = null) {
  return ruleFor(reviewKind === "build_prd" ? "build-prd" : reviewKind ?? stage, reviewTrack, reviewKind ? null : reviewScope);
}

function stagePlanFor(stage, track, reviewKind = null, reviewScope = null) {
  if (reviewKind === "build_prd") return skillPlan.non_stage?.build_prd;
  const stagePlan = skillPlan.stages[stage === "build-code" && reviewScope === TERMINAL_REVIEW_SCOPE ? "build-code/terminal" : stage];
  return stage === "make-decision" ? stagePlan?.tracks?.[track] : stagePlan;
}

// UI facts are optional packet content, not a caller flag or a quality gate.
// Read only own data descriptors: references never resolve host paths or invoke getters.
function ownMaterialData(value, key) {
  if (!value || typeof value !== "object"
      || (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype)) return undefined;
  if (Array.isArray(value) && !/^(?:0|[1-9][0-9]*)$/.test(key)) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor && Object.hasOwn(descriptor, "value") ? descriptor.value : undefined;
}

function packetSourceTarget(materials, reference, fact) {
  if (typeof reference !== "string" || reference.trim() !== reference || !reference) return undefined;
  const parts = reference.split("#");
  if (parts.length > 2) return undefined;
  const [key, pointer] = parts;
  if (fact === "raw_requirement" && key !== "raw_requirement") return undefined;
  if (fact === "project_inventory" && (key !== "context_map" || !pointer?.startsWith("/project_inventory"))) return undefined;
  if (fact === "planned_or_changed_frontend_fact" && !["draft_spec", "approved_spec", "phase_authorities"].includes(key)) return undefined;
  let target = ownMaterialData(materials, key);
  if (pointer !== undefined) {
    if (!pointer.startsWith("/")) return undefined;
    const tokens = pointer.slice(1).split("/");
    for (const [index, token] of tokens.entries()) {
      if (/~(?:[^01]|$)/.test(token)) return undefined;
      const name = token.replace(/~1/g, "/").replace(/~0/g, "~");
      if (fact === "project_inventory" && index === 0 && name !== "project_inventory") return undefined;
      target = ownMaterialData(target, name);
      if (target === undefined) return undefined;
    }
  }
  return target === null || (typeof target === "string" && !target.trim()) ? undefined : target;
}

function buildPlanUiFacts(materials) {
  const facts = ownMaterialData(ownMaterialData(materials, "context_map"), "ui_applicability");
  const names = ["raw_requirement", "project_inventory", "planned_or_changed_frontend_fact"];
  const gaps = [], scopes = [];
  for (const name of names) {
    const record = ownMaterialData(facts, name);
    if (!record || typeof record !== "object" || Array.isArray(record) || Object.getPrototypeOf(record) !== Object.prototype) {
      gaps.push(`${name}: missing or malformed UI fact`);
      continue;
    }
    const scope = ownMaterialData(record, "ui_scope");
    const reason = ownMaterialData(record, "reason");
    const reference = ownMaterialData(record, "source_ref");
    if (scope !== true && scope !== false) gaps.push(`${name}: unknown/null or missing UI fact`);
    else if (typeof reason !== "string" || !reason.trim()) gaps.push(`${name}: missing source reason`);
    else if (packetSourceTarget(materials, reference, name) === undefined) gaps.push(`${name}: source_ref unavailable in supplied materials`);
    scopes.push(scope);
  }
  return gaps.length ? { applicability: "unknown", gaps } : { applicability: scopes.some(value => value === true) ? "ui" : "non_ui", gaps };
}

function selectReviewerSkills(stage, track, reviewKind, uiScope, materials, codePacket = false, reviewScope = null) {
  const plan = stagePlanFor(stage, track, reviewKind, reviewScope);
  if (!plan) throw new Error(`MATERIAL_INCOMPLETE: no review skill plan for ${stage}/${track ?? "default"}`);
  const ui = stage === "build-plan" && reviewKind === null ? buildPlanUiFacts(materials) : null;
  const includeUi = ui ? ui.applicability === "ui" : uiScope === true;
  const plans = codePacket ? [stagePlanFor("build-code", null), stagePlanFor("build-code", null, null, TERMINAL_REVIEW_SCOPE)] : [plan];
  if(plans.some(value=>!value || !Array.isArray(value.required_skills) || value.required_skills.length===0))throw new Error("MATERIAL_INCOMPLETE: missing required phase/terminal skill plan");
  const skills = [...new Set(plans.flatMap(value => [...(value.required_skills ?? []), ...(includeUi ? (value.optional_skills ?? []).filter(({ when }) => when === "ui").map(({ name }) => name) : [])]))];
  return { skills, ui };
}

export function reviewSurfaceFor(stage, track, reviewScope, reviewKind) {
  if (reviewKind === "build_prd") return "build-prd";
  if (stage === "make-decision") return `${stage}/${track ?? ""}`;
  if (stage === "build-code") return `${stage}/${reviewScope ?? "phase"}`;
  return stage;
}

function problemOrderFor(stage, track, reviewScope, reviewKind) {
  const surface = reviewSurfaceFor(stage, track, reviewScope, reviewKind);
  return stageMaterials.surfaces?.[surface]?.problem_order ?? [];
}

function stageReviewFocus(stage, track, reviewScope, reviewKind = null, directionMode = "full", role = null) {
  // One direction judgment contract for every delivery mode: the reviewer must
  // read the submitted requirement, research and concrete outline, not just the
  // outline heading, and cite the exact section behind each answer.
  const directionMaterials = "raw_requirement, research_context, objective_facts, convergence_outline, current_selection, alternatives, selection_rationale, key_assumptions";
  const directionJudgement = `Within the challenge, read every material in full: ${directionMaterials}. alternatives must state the initial proposal, who rejected it and why; a bare 「已决定」 is an unsupported answer. Every answer must cite the specific section of those materials it relies on, not just the outline heading; an answer with no cited section is unsupported and is itself a finding. 本面先看五件，逐条落回共用十二问，不新增必答：①实现之后原话是否真的被兑现、每条要求是否落在能兑现它的包上（第 1 问）；②每条功能是否真有接线，上游输出是否被下游真读，有没有产出无人消费或消费方拿不到输入（第 10 问）；③每条验收是否合理、可判、可证伪，有没有独立观察者能套用的反例（第 5 问）；④范围、风险、依赖与失败后果、回退是否覆盖（第 4 问）；⑤效果谁看、何时看、用什么证据、用户实际看见什么（第 1 问的兑现侧）。只查格式、合同或退出码不算效果。 Every finding must declare one controlled lens: ${DIRECTION_REVIEW_LENSES.slice(0, 5).join(", ")} in question order, or ${DIRECTION_REVIEW_LENSES.slice(5).join(", ")}. A provider or role name is never a lens. Findings with different lenses stay separate; same-lens findings keep every contributing provider and its original output reference. An unanswerable or "cannot judge" answer is a finding naming the question, the missing evidence and who must supply it; when none of the five is a problem, record the compared range (packages, dependencies, acceptance) in evidence instead of inventing a finding.`;
  const order = problemOrderFor(stage, track, reviewScope, reviewKind);
  const ordered = order.length ? ` Review in this order: ${order.join(" -> ")}.` : "";
  // One face, one question set: the two independent packets of a paired
  // transport answer the same eleven questions and are never told which
  // attention lane they own.
  const roleFocus = "";
  if (reviewKind === "build_prd") return `Focus on one complete PRD review: coverage, card ownership, user flow and states, dependencies and handoff, applicable design/source facts, acceptance/failure criteria, and unnecessary scope. When raw_requirement is supplied, read the original text in full and check the PRD coverage against it; when it is absent, record the coverage limit in evidence with a finding and do not infer the original requirement from the PRD. When the PRD replaces an old file, read source_facts for the old file's full text plus the known/unknown/conflict research facts and risk facts. A missing old file, or source_facts that only summarises it, is a coverage limit recorded as incomplete, never inferred or filled from the PRD itself. This is a non-stage report-only surface; debate is limited to substantive product-direction disagreement (at most two rounds), while analyze/reflection remain report-only facts. Preserve provider, transport, partial, and unavailable facts; do not invent build-plan materials or a stage result.${ordered}`;
  if (stage === "make-decision" && track === "direction" && directionMode === "reconstruct") {
    return `First request: independently reconstruct the problem, user flow, hard constraints, non-goals, failure consequences, and the smallest reversible boundary from only the raw requirement and objective facts. Do not look for or infer a current choice.${roleFocus}${ordered}`;
  }
  if (stage === "make-decision" && track === "direction" && directionMode === "combined") {
    return `One public request: execute the broker-owned direction-review.v1 flow in order reconstruct -> reveal -> challenge. The reconstruct step may see only the raw requirement and objective facts; reveal the current choice only after the internal reconstruction is recorded; challenge the revealed choice and report one final findings object. Do not create a second public request. ${directionJudgement}${roleFocus}${ordered}`;
  }
  if (stage === "make-decision" && track === "direction" && directionMode === "challenge") {
    return `Second request: use the blind reconstruction, then inspect the revealed current choice, alternatives, rationale, and assumptions. Attack the choice, failure modes, and smaller reversible alternatives; report only delivery-threatening findings. ${directionJudgement}${roleFocus}${ordered}`;
  }
  if (stage === "make-decision" && track === "direction") {
    return `Judge whether this outline can stand once implemented, not whether the raw requirement is meaningful and not a coarser outline. ${directionJudgement} Do not propose an implementation solution.${roleFocus}${ordered}`;
  }
  if (stage === "make-decision" && track === "detail") {
    return `Review the complete design at design depth, not the file surface: the complete flow from the approved direction through page scope, data states, success/failure boundaries, non-goals and deferred handoff. 本面先看五件，逐条落回共用十二问，不新增必答：①选定做法能否兑现它声称的要求，被否替代与代价是否交代（第 7 问）；②验收能否判真伪，有没有 AC、通过/失败信号与新读者能套用的反例（第 5 问）；③是否超出已确认范围、漏掉声称的要求或自带未确认能力（第 4 问）；④失败后果、回退、外部依赖与未决项是否覆盖（第 4 问）；⑤效果谁看、何时看、用什么证据、用户实际看见什么（第 1 问的兑现侧）。只查格式、合同或退出码不算效果。 Every finding must declare one controlled lens: ${DETAIL_REVIEW_LENSES.slice(0, 5).join(", ")} in question order, or ${DETAIL_REVIEW_LENSES.slice(5).join(", ")}. A provider or role name is never a lens. Findings with different lenses stay separate; same-lens findings keep every contributing provider and its original output reference. Read the context_map.proposal_projection row or the per_package_projection row (scope, plan, acceptance, risk, source_ref) for every package when it is supplied; a missing row is a coverage limit naming that package, not a verdict that the package was not submitted for review. When requirement_index is supplied, read every entry and cite each requirement id with its original-text ref+sha256 and the user reply location. An index or projection you can see but that lacks a required entry/row, and an optional index/projection that was not supplied, are both a coverage limit (覆盖限制) written into evidence together with a finding naming the unverifiable range; never fill either by inference. An unanswerable or "cannot judge" answer is a finding naming the question, the missing evidence and the owner; when none of the five is a problem, record the compared range in evidence. For every package check the ten template design items, including the four 配套与影响 items (配套调整、配套迁移、配套移除、影响范围); a missing item is a named gap with an owner, never inferred or filled by the reviewer. Do not invent a new direction.${roleFocus}${ordered}`;
  }
  if (stage === "build-spec") {
    return `Focus on traceability from the approved decision to user behavior, states, boundaries, interfaces, objective acceptance, and AC 可判断性与验收盲区. Explicitly check 横向第三路、隐藏前提、防虚假共识、纵向否定. Do not re-decide product direction or plan implementation work.${ordered}`;
  }
  if (stage === "build-plan") {
    if (role !== null) {
      // Two independent reviewers answer the same four plan questions; there is
      // no A/B lane that owns half of them.
      const focus = "For post build-plan, judge the proposal against decision_baseline, draft_spec, acceptance_criteria and the complete physical Phase authorities. 本面先看四件（contracts/phase.md 的四问，逐条落回共用十二问，不新增必答）：方案成立吗（第 1 问）、验收可判吗（第 5 问）、范围越界吗（第 4 问）、风险覆盖吗（第 10 问）；每个 Phase 与每条 AC 都答这四件，答不出就是 finding 并点名缺哪份证据。 When requirement_index, phase_risk_index or decision_log is supplied, read it and cite it; a supplied index that lacks a required entry, and an optional index that was not supplied, are both a coverage limit (覆盖限制) recorded in evidence with a finding naming the unverifiable range — never filled by inference.";
      return `${focus} Text alignment, identifier and shape checks belong to the existing scripts, not model findings. Alternative solutions are allowed within the accepted direction; cite the accepted decision rather than treating internal consistency as sufficiency. The Phase index remains pointers only. Review is advice, never permission to proceed.`;
    }
    return `For post, focus on whether the current draft spec and each independent Phase execute the accepted decision in dependency order, with real consumers and test or evidence oracles; the Phase index must remain pointers only. Check that the spec and each Phase actually consume each package's interface, write set, acceptance and risk, plus the four 配套与影响 items (配套调整、配套迁移、配套移除、影响范围); this is a downstream-consumption check, not a completeness gate. 本面先看四件（contracts/phase.md 的四问，逐条落回共用十二问，不新增必答）：方案成立吗（第 1 问）、验收可判吗（第 5 问）、范围越界吗（第 4 问）、风险覆盖吗（第 10 问）；答不出就是 finding 并点名缺哪份证据。 When requirement_index, phase_risk_index or decision_log is supplied, read it and cite it; a supplied index that lacks a required entry, and an optional index that was not supplied, are both a coverage limit (覆盖限制) recorded in evidence with a finding naming the unverifiable range — never filled by inference. For pre/history, inspect the legacy approved spec, plan and tasks. Do not add requirements or treat review as permission to proceed.${ordered}`;
  }
  if (stage === "build-code" && reviewScope === "phase") {
    return `Focus on the complete current Phase diff, its direct consumers, tests, acceptance trace, and actionable major or blocking risks. Ignore unrelated history and do not require a provider pass.${ordered}`;
  }
  if (stage === "build-code" && reviewScope === "integration") {
    return `Focus on the final current worktree implementation, the complete user flow, cross-Phase seams, real interfaces, state transitions, failure recovery, necessity, and actionable major or blocking risks. The host validates AC bindings separately; do not report missing or unknown task rows, receipts, snapshots, lineage, or evidence metadata unless it directly causes or conceals a user-visible behavior failure. Do not replay Phase history, cumulative diffs, or require a provider pass.${ordered}`;
  }
  if (stage === "build-code" && reviewScope === TERMINAL_REVIEW_SCOPE) {
    return `Focus on the current code diff, real entry points, direct consumers, lifecycle and failure paths, security boundaries, test strength, and open implementation risks. If authenticated-evidence.json is supplied for a reviewed_execution-bound request, use it only to check whether current code and test claims match the recorded execution and to identify false-green behavior. Do not audit evidence completeness or turn missing evidence into a code finding or stage gate; report code findings only.${ordered}`;
  }
  return "Focus on the supplied stage subject, its contract, and its evidence; report advice only.";
}

const PACKET_BOUND_CODEX_READ_EXCEPTION = "Codex only when the host transport has demonstrated native hard packet filesystem, tool and environment boundaries: read-only file-view commands such as cat, sed or rg may read manifest-listed paths in this packet. This is not general shell permission. Writes, Git, network, parent/host materials, Agent/subagent and wait/poll remain prohibited. Minimal runtime read exceptions exist only to run the tools, never as review materials.";

export function reviewInstructionsFor(stage, track = null, uiScope = false, reviewScope = null, reviewKind = null, directionMode = "full", role = null, candidateExperiment = false, navigation = null) {
  const selection = selectReviewerSkills(stage, track, reviewKind, uiScope, undefined, false, reviewScope);
  return renderReviewInstructionsFor(stage, track, uiScope, reviewScope, reviewKind, directionMode, role, candidateExperiment, navigation, selection);
}

function renderReviewInstructionsFor(stage, track, uiScope, reviewScope, reviewKind, directionMode, role, candidateExperiment, navigation, selection) {
  assertReviewIdentity({ stage, reviewTrack: track, reviewScope, reviewKind });
  if (role !== null && !["red", "blue"].includes(role)) throw new Error(`MATERIAL_INCOMPLETE: invalid review role ${role}`);
  const rule = ruleForIdentity(stage, track, reviewScope, reviewKind);
  const selectedSkills = selection.skills;
  const uiNote = selection.ui?.applicability === "unknown"
    ? `UI applicability unknown: ${selection.ui.gaps.join("; ")}. Keep the default reviewer lenses; these source gaps are not non-UI/N/A, a quality pass, or a review admission gate. Review supplied facts for scope and semantic consistency.`
    : selection.ui ? `UI applicability: ${selection.ui.applicability}, based on all three supplied source facts. Source references locate content, not certify semantic truth.` : "";
  if ((stage === "build-code") && selectedSkills.length === 0) throw new Error(`MATERIAL_INCOMPLETE: ${stage} requires explicit reviewer skills`);
  const scope = reviewKind ?? (stage === "make-decision" ? `${stage}/${track}` : stage === "build-code" ? `${stage}/${reviewScope ?? "phase"}` : stage);
  const blind = stage === "make-decision" && track === "direction" && directionMode === "reconstruct"
    ? "The bundle intentionally contains no proposed solution. Judge only the requirement, facts, constraints, and decision direction."
    : (stage === "build-code" && reviewScope === TERMINAL_REVIEW_SCOPE)
    ? "Judge only the supplied implementation and code-review contract; the upstream stage materials are context, not a verification target."
    : "Judge the supplied stage artifact against its requirements, contract, and evidence.";
  const skillInstruction = selectedSkills.length ? `Read these manifest-declared reviewer skills before reviewing: ${selectedSkills.map((name) => `skills/${name}/SKILL.md`).join(", ")}.` : "No reviewer skills are declared for this stage.";
  const reviewInstruction = "This is a full review of the supplied current stage subject.";
  const stageFocus = stageReviewFocus(stage, track, reviewScope, reviewKind, directionMode, role);
  const verifyBound = reviewKind === "build_prd"
    ? "This is one dedicated non-stage build-prd review. Do not substitute a formal stage review, persist a canonical stage attempt/result, demand a provider verdict, or repeat an unchanged review."
    : (stage === "build-code" && reviewScope === TERMINAL_REVIEW_SCOPE)
    ? "This is one bounded post-repair code review. Inspect the current diff, implementation assessment, real entry points and consumers, relevant test context, lifecycle and failure paths, security boundaries, and open implementation risks. When authenticated-evidence.json is supplied, use it only to check code/test execution claims for false-green behavior; do not audit completeness. Do not demand a full evidence tree, acceptance replay, material completeness, historical replay, provider pass, or another review; report only findings that can affect code delivery."
    : `${blind} ${reviewInstruction}`;
  const adviceBoundary = "Every stage produces heterologous advice as a quality fact only; this is advice only, not a completion license. An unavailable or non-terminal provider result is not advice, not empty findings, and not pass. Do not keep calling the broker to obtain pass or empty findings.";
  const buildCodeBoundary = stage === "build-code" && reviewKind === null
    ? "For build-code, record this review's real findings and transport status as advice. Downstream finding disposition and repairs continue through the manifest; they do not dispatch this completed review step again or seek a clean/provider-pass result."
    : "";
  const subjectReading = stage === "build-code" && reviewScope === TERMINAL_REVIEW_SCOPE
    ? "Read the entire delivery diff from task baseline to frozen implementation head, full applicable AC and supplied execution context. This is one terminal review, not a Phase diff."
    : reviewKind === "build_prd"
    ? "Read the complete PRD, parent decision, task map, design facts, quality facts, and any declared source/confirmation/delivery facts; do not infer missing materials or read a repository."
    : stage === "build-code" && reviewScope === "integration" && candidateExperiment
    ? "For this isolated OCR candidate integration, read the complete current worktree diff together with the final current worktree subject, full acceptance criteria, relevant test outcome, and selected implementation context. AC bindings and evidence-ledger details are host-only and are not review targets."
    : stage === "build-code" && reviewScope === "integration"
    ? "For ordinary integration, read the final current worktree subject, compact behavior requirements, relevant test outcome, and selected implementation context. No changes.diff is supplied. AC bindings and evidence-ledger details are host-only and are not review targets."
    : candidateExperiment && (stage === "build-code")
    ? "This isolated OCR candidate packet includes the full acceptance-criteria text; read it in full and do not substitute a compact map summary."
    : stage === "make-decision" && track === "direction" && directionMode === "reconstruct"
    ? "Read only the raw requirement and objective facts; the current choice is intentionally absent."
    : stage === "make-decision" && track === "direction" && directionMode === "challenge"
    ? "Read the raw requirement, objective facts, revealed current choice, alternatives, rationale, assumptions, and the blind reconstruction; do not treat the reconstruction as a verdict."
    : stage === "make-decision" && track === "direction" && directionMode === "combined"
    ? "Read the direction-review.v1 flow and all declared fields, but rely on the broker-enforced reveal boundary: the reconstruct step must not read current_selection before reveal."
    : "Read the complete submitted materials and any explicitly supplied diff. Do not infer files or evidence outside this bundle.";
  const roleBoundary = role
    ? " Two independent reviewers answer the same questions from separate contexts; record this reviewer's own advice and do not merge or rank the two packets."
    : "";
  const findingBudget = stage === "build-plan"
    ? "每条 finding 给五项：锚点用 path/line，问题用 issue，依据在 root_cause/evidence 引用决定基线或可核原文，替代方案写 recommendation，覆盖范围也写 evidence，说明审到与未审到的对象。这是文档面审查，finding 允许 3–5 句：issue 先写哪一问不成立、会怎样让承诺失败；root_cause 写机制；recommendation 给最小修复；evidence 引原文与行号。四问都无 finding 时不得造 finding。按根因合并，保留独立风险。合法空 findings 不代表全覆盖；不要编造发现或新增 JSON 字段，不输出 verdict、summary 或检查清单。"
    : "按根因合并同类问题；不要把同一个问题重复写成多条 finding，也不要重复描述 provider、packet、snapshot、receipt 或审查流程。每条 finding 只写最小必要的 issue、root_cause、recommendation 和一到两句可复核 evidence；不要输出推理过程、背景复述或长篇总结。不要为了凑数量少报真正独立的交付风险。";
  const codeToolBoundaries = stage === "build-code" && reviewKind === null
    ? " Do not invoke Agent, subagent, child-agent, or other agent tools. Do not wait for or poll agents, sessions, or processes; do not invoke wait/poll tools."
    : "";
  // Presentation only; paths derive from the same material projection and normalized diff bytes.
  const nav=[];
  if(navigation && (stage === "build-code")) {
    const paths=new Map(navigation.entries.map(([key,value],index)=>[key,navigation.codePacket&&key==="acceptance_criteria" ? `requirements/acceptance_criteria.${typeof value==="string"?"md":"json"}` : providerMaterialPath(key,index,redactProviderHostPaths(value))]));
    const refs=keys=>keys.filter(key=>paths.has(key)).map(key=>"\x60"+paths.get(key)+"\x60").join("、");
    nav.push("先读风险与验收："+refs(["approved_spec","draft_spec","open_risks","acceptance_criteria"]));
    nav.push("真实消费者与接口："+refs(["phase_map","implementation_assessment","context_map","approved_spec"]));
    if(navigation.diffBytes!==null)nav.push("完整变更：\x60"+(navigation.diffBytes>PHASE_DIFF_INLINE_LIMIT_BYTES?"diff-index.json":"changes.diff")+"\x60（索引所列分片完整保留字节）。");
    nav.push("以上仅为导航；按完整合同核对正文和失败边界。");
  }
  return nav.map(line=>line+"\n").join("")+`Review stage ${scope}. ${SHARED_INTENT_FIRST} ${SHARED_REVIEW_QUESTIONS} Read the manifest-listed relative packet paths only; begin with review-instructions.md. Read bundle/review-instructions.md and bundle/manifest.json first. If those exact paths do not exist, read review-instructions.md and manifest.json at the packet root; do not run shell commands or list directories. Do not add that transport prefix to findings anchors. Read contracts/ and ${skillInstruction} The manifest lists the supplied provider files. If a material file is a JSON pointer with shard_index_ref, read that shard index and concatenate its shards in offset order for the complete body. Do not fetch excluded raw logs or treat receipts and checksums as workflow permission. ${subjectReading} Use context/ only for map-selected dependencies. ${stageFocus}${uiNote ? ` ${uiNote}` : ""} ${verifyBound} ${roleBoundary} ${adviceBoundary} ${buildCodeBoundary} ${findingBudget} Return only one JSON object with findings using the requested findings-only reviewer schema; findings may be empty. Do not output verdict, pass/fail status, summary, checklist, skill execution receipts, or a second JSON object. Do not access the repository, parent directories, Git, general shell, network, or host paths. ${PACKET_BOUND_CODEX_READ_EXCEPTION}${codeToolBoundaries}\n`;
}

function readRegisteredFile(path,label) {
  const absolute=resolve(path);let cursor="/";
  for(const part of absolute.split("/").filter(Boolean)){cursor=join(cursor,part);const st=lstatSync(cursor);if(st.isSymbolicLink()||realpathSync(cursor)!==cursor)throw new Error(`MATERIAL_INCOMPLETE: ${label} path alias ${cursor}`);}
  const named=lstatSync(absolute);if(!named.isFile()||named.nlink!==1)throw new Error(`MATERIAL_INCOMPLETE: ${label} must be a single-link regular file ${absolute}`);
  const fd=openSync(absolute,constants.O_RDONLY|constants.O_NOFOLLOW);try{const opened=fstatSync(fd);if(opened.dev!==named.dev||opened.ino!==named.ino||!opened.isFile()||opened.nlink!==1)throw new Error(`MATERIAL_INCOMPLETE: ${label} changed ${absolute}`);return readFileSync(fd);}finally{closeSync(fd);}
}

export {redactProviderHostPaths};
export function canonicalMaterialManifest(entries){return JSON.stringify([...entries].sort((a,b)=>Buffer.compare(Buffer.from(a.path),Buffer.from(b.path))).map(({path,bytes,sha256})=>({path,bytes,sha256})));}
export function reviewMaterialBytes(key,value){return materialBytes(redactProviderHostPaths(value));}
export function requirementIds(value){return [...new Set([...String(value).matchAll(ACCEPTANCE_IDS)].map(([id])=>id))];}

function materialDerivation(sourceBytes, deliveredBytes) {
  const replacements = bytes => (bytes.toString("utf8").match(/<host-path-redacted>/g) ?? []).length;
  return { source_bytes: sourceBytes.length,
    host_path_replacements: replacements(deliveredBytes) - replacements(sourceBytes),
    byte_delta: deliveredBytes.length - sourceBytes.length };
}

function diffLines(text) {
  return text.match(/[^\n]*(?:\n|$)/g)?.filter(line => line.length > 0) ?? [];
}

function splitMaterialShards(bytes) {
  const parts = [];
  const text = bytes.toString("utf8");
  const lines = diffLines(text);
  if (lines.length > 0 && Buffer.from(lines.join(""), "utf8").equals(bytes)) {
    let current = [];
    let currentBytes = 0;
    for (const line of lines) {
      const lineBytes = Buffer.from(line, "utf8");
      if (lineBytes.length > BULK_CARRIER_LIMIT_BYTES) {
        if (current.length > 0) { parts.push(Buffer.concat(current)); current = []; currentBytes = 0; }
        for (let offset = 0; offset < lineBytes.length; offset += MATERIAL_SHARD_TARGET_BYTES) {
          parts.push(lineBytes.subarray(offset, Math.min(offset + MATERIAL_SHARD_TARGET_BYTES, lineBytes.length)));
        }
        continue;
      }
      if (currentBytes > 0 && currentBytes + lineBytes.length > MATERIAL_SHARD_TARGET_BYTES) {
        parts.push(Buffer.concat(current));
        current = [];
        currentBytes = 0;
      }
      current.push(lineBytes);
      currentBytes += lineBytes.length;
    }
    if (current.length > 0) parts.push(Buffer.concat(current));
  } else {
    for (let offset = 0; offset < bytes.length; offset += MATERIAL_SHARD_TARGET_BYTES) {
      parts.push(bytes.subarray(offset, Math.min(offset + MATERIAL_SHARD_TARGET_BYTES, bytes.length)));
    }
  }
  return parts;
}

function writeProviderMaterial(write, writeProjected, path, key, value, index) {
  const sourceBytes = materialBytes(value);
  const bytes = materialBytes(redactProviderHostPaths(value));
  if (bytes.length <= UNIT_INLINE_LIMIT_BYTES) {
    write(path, value);
    return;
  }
  const base = basename(path).replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_-]/g, "_").slice(-72) || `material_${index + 1}`;
  const dirStem = `${String(index + 1).padStart(2, "0")}-${base}`;
  const ext = extname(path) || ".txt";
  const derivation = materialDerivation(sourceBytes, bytes);
  const shards = splitMaterialShards(bytes).map((part, ordinal) => {
    const shardId = `M-${dirStem}-P${String(ordinal + 1).padStart(4, "0")}`;
    const ref = `material-shards/${dirStem}/part-${String(ordinal + 1).padStart(4, "0")}${ext}`;
    writeProjected(ref, part, { source_bytes: part.length, host_path_replacements: 0, byte_delta: 0 });
    return { shard_id: shardId, ref, offset: 0, bytes: part.length, sha256: sha256(part) };
  });
  let offset = 0;
  for (const shard of shards) { shard.offset = offset; offset += shard.bytes; }
  const indexRef = `material-shards/${dirStem}/index.json`;
  write(indexRef, `${JSON.stringify({
    schema_version: "wh-review-material-shards.v1",
    key,
    path,
    full_bytes: bytes.length,
    full_sha256: sha256(bytes),
    source_bytes: derivation.source_bytes,
    source_sha256: sha256(sourceBytes),
    derivation,
    shards,
  }, null, 2)}\n`);
  write(path, `${JSON.stringify({
    schema_version: "wh-review-material-pointer.v1",
    key,
    shard_index_ref: indexRef,
    full_bytes: bytes.length,
    full_sha256: sha256(bytes),
  }, null, 2)}\n`);
}

// Presentation only: all selected patch bytes survive in declared file shards.
// The inline threshold changes neither scope nor provider/quality eligibility.
function writeReviewDiff(write, writeProjected, raw) {
  const bytes = reviewMaterialBytes("changes.diff", raw);
  if (bytes.length <= PHASE_DIFF_INLINE_LIMIT_BYTES) {
    write("changes.diff", raw);
    return;
  }
  const text = bytes.toString("utf8");
  const sourceLines = diffLines(raw.toString("utf8")), deliveredLines = diffLines(text);
  if (sourceLines.length !== deliveredLines.length || !Buffer.from(sourceLines.join(""), "utf8").equals(raw)) {
    throw new Error("MATERIAL_INCOMPLETE: cannot pair original and delivered diff lines");
  }
  const sections = text.match(/^diff --git [\s\S]*?(?=^diff --git |$(?![\s\S]))/gm) ?? [];
  if (sections.length === 0 || sections.join("") !== text) {
    throw new Error("MATERIAL_INCOMPLETE: cannot split the complete diff without losing bytes");
  }
  const changes = [];
  let diffOffset = 0, sourceLineOffset = 0;
  for (const [ordinal, section] of sections.entries()) {
    const tokens = section.split("\n", 1)[0].slice("diff --git ".length).match(/"(?:\\.|[^"\\])*"|\S+/g);
    if (tokens?.length !== 2) throw new Error("MATERIAL_INCOMPLETE: invalid diff section header");
    const [oldPath, path] = tokens.map(gitDiffPath);
    for (const name of [oldPath, path]) {
      if (isAbsolute(name) || name.includes("\\") || name.split("/").some(part => !part || part === "." || part === "..")) {
        throw new Error("MATERIAL_INCOMPLETE: unsafe diff section path");
      }
    }
    const patch = Buffer.from(section, "utf8"), shards = [];
    const status = /^deleted file mode /m.test(section) ? "deleted"
      : /^new file mode /m.test(section) ? "added"
      : /^rename from /m.test(section) || oldPath !== path ? "renamed" : "modified";
    const stem = path.replace(/[^A-Za-z0-9_-]/g, "_").slice(-72);
    const sectionLines = diffLines(section);
    let offset = 0, lineOffset = 0;
    while (lineOffset < sectionLines.length) {
      const sourceParts = [], deliveredParts = [];
      let partBytes = 0;
      do {
        const delivered = Buffer.from(sectionLines[lineOffset], "utf8");
        if (partBytes > 0 && partBytes + delivered.length > PHASE_DIFF_SHARD_TARGET_BYTES) break;
        sourceParts.push(Buffer.from(sourceLines[sourceLineOffset + lineOffset], "utf8"));
        deliveredParts.push(delivered);
        partBytes += delivered.length;
        lineOffset += 1;
        // A complete long line may exceed the presentation target. Never
        // split its replacement or guess the corresponding source byte offset.
      } while (lineOffset < sectionLines.length && partBytes < PHASE_DIFF_SHARD_TARGET_BYTES);
      const part = Buffer.concat(deliveredParts), original = Buffer.concat(sourceParts);
      const shardId = `S-${String(ordinal + 1).padStart(5, "0")}-${stem}-P${String(shards.length + 1).padStart(4, "0")}`;
      const ref = `diff-shards/${shardId}.diff`;
      writeProjected(ref, part, materialDerivation(original, part));
      shards.push({shard_id:shardId, ref, delivery:"included", offset, bytes:part.length, sha256:sha256(part)});
      offset += part.length;
    }
    sourceLineOffset += sectionLines.length;
    changes.push({path, old_path:oldPath, status, binary:/^GIT binary patch$|^Binary files /m.test(section),
      diff_offset:diffOffset, bytes:patch.length, line_count:(section.match(/\n/g) ?? []).length + (section.endsWith("\n") ? 0 : 1),
      sha256:sha256(patch), shards});
    diffOffset += patch.length;
  }
  write("diff-index.json", {schema_version:"wh-review-diff-index.v1", presentation:"complete_file_shards",
    full_diff_bytes:bytes.length, full_diff_sha256:sha256(bytes),
    captured_diff_bytes:raw.length, captured_diff_sha256:sha256(raw), changes});
}

// The face decides the lens, not the label: decision-maker and phase-maker both
// review a card, task-maker reviews a section, run-phase reviews the build-code
// phase face. Reading the label directly sent three of the four units the wrong lens.
function unitFaceOf(unit) {
  if (unit === "run-phase") return "phase-code";
  if (unit === "task-maker" || unit === "section") return "section";
  return "card";
}
function renderUnitInstructions(unit, rule, principleSlice = null) {
  // P20/T003 generation rule: a required slot with no reading contract is a blank
  // the author can only guess at. These three answers travel with the
  // instruction whenever the face carries a principle slot: where to read it,
  // which entries to pick, and what to write when nothing applies.
  const principleRule = principleSlotOf(rule)
    ? ` ${PRINCIPLE_SLOT_CONTRACT} From where: the material ${PRINCIPLE_MATERIAL_KEY} in this packet is the one principle the pointer named, already cut; the fifteen-row table at ${PRINCIPLE_SOURCE_POINTER} is not in this packet and cannot be opened from here. Which entries: the one whose own sentence names a decision this unit actually makes — a card that decides scope is checked against the principles about intent, scope and false green, and against the single entry the pointer selected, not against all fifteen. ${principleSlice === null
      ? "When none applies: write 无原则可查 plus the owner, and do not claim a check you did not perform. The slice is missing from this packet, so 第 12 问第①件 is unavailable this round."
      : "For each finding, keep the concrete artifact evidence and cite the applicable principle number and its delivered text in that finding's evidence. When the necessary principle text is not in the packet, use 'Principle unavailable:' with the specific missing basis in the same evidence. Do not claim a check you did not perform."}`
    : "";
  if (rule.bulk_materials?.includes("unit_material")) {
    return `Review unit ${rule.surface}: the complete author artifact, including all its submitted sections, shared definitions, acceptance and declared Phase bodies/index where present. ${SHARED_INTENT_FIRST} ${SHARED_REVIEW_QUESTIONS} Read review-instructions.md, ${rule.contract}, contracts/provider-protocol.md and every manifest-listed material. If a material file is a JSON pointer with shard_index_ref, read that shard index and concatenate its shards in offset order for the complete body. Review the entire declared author artifact without sampling or truncating it. Do not substitute for its independently authored card/section reviews or a whole-stage conclusion. Do not read unrelated stage documents, author self assessment, repository, Git, shell or network. Missing source is a coverage limit, not a pass. Preserve unavailable and invalid provider facts.${principleRule} Return only one findings JSON with manifest-relative paths and concrete evidence, without verdict or completion claims. ${PACKET_BOUND_CODEX_READ_EXCEPTION}\n`;
  }
  const face = unitFaceOf(unit);
  const focus = face === "card"
    ? "Review one unit card: does this card serve the intent it names, is the translation right, are boundary, verification, open items and the paired migration/removal described, is one rejected alternative and its cost stated, can the four acceptance pieces be judged true or false?"
    : face === "section"
    ? "Review one task section: is the result this section delivers independently visible to the user, who supplies the prerequisites and what happens when they are missing, does acceptance have a comparison object and an independent re-computer, and does 为什么做 quote the original words?"
    : "Review one build-code Phase: does the current Phase diff deliver its accepted spec, are the real consumers wired, are the declared tests strong enough to fail, is failure visible, and are open items written with a recovery condition?";
  const notMine = face === "phase-code"
    ? "不归本面：计划意图、规则正文、测试与材料。"
    : "不归本面：代码规范、实现细节、重写所属 Phase 的验法。";
  return `Review unit ${rule.surface}. ${SHARED_INTENT_FIRST} ${SHARED_REVIEW_QUESTIONS} Read the manifest-listed relative packet paths only; begin with review-instructions.md. Read contracts/${rule.contract.replace("contracts/", "")} and contracts/provider-protocol.md first. Read the complete current unit_material, the intent translation, the source pointers it names and the context packet. If unit_material is a JSON pointer with shard_index_ref, read that shard index and concatenate its shards in offset order for the complete body. Do not read unrelated whole decision logs or specifications, other Phase card bodies, the full requirement index, or the executioner's research, design and self assessment; those unrelated documents are not this unit's review material. ${focus} ${notMine} Opening a source means following the pointer to the original file; a claim about the executioner's own reasoning is not a source. Missing material is a coverage limit, not a pass. An unavailable or non-terminal provider result is not advice and not empty findings.${principleRule} Return only one JSON object with findings using the requested findings-only reviewer schema; findings may be empty. Do not output verdict, pass/fail status, summary or checklist. ${PACKET_BOUND_CODEX_READ_EXCEPTION}\n`;
}

export function buildReviewMaterials({attachmentRoot,reviewDataRoot,stage,reviewTrack=null,reviewScope=null,reviewKind=null,materials,source=null,role=null,uiScope=false,activationCohort="pre",authenticated_evidence=undefined,surface=null,phaseId=null,legacy=false,unit=null,undeclaredMaterial="refuse",principleRoot=PRINCIPLE_REPOSITORY_ROOT,...requestMetadata}={}) {
  // `unit` is an identity, not a material: accept it from the request's materials
  // map (the only place a caller can name it without a new field) and remove it
  // before key validation. An unknown unit is refused by name in unitMaterialRule.
  assertPlainMaterials(materials);
  const declaredUnit=reviewUnitFromMaterials(materials);
  let unitIdentity=unit;
  if((unitIdentity===null||unitIdentity===undefined)&&declaredUnit){
    unitIdentity=materials.unit;
    materials=Object.fromEntries(Object.entries(materials).filter(([key])=>key!=="unit"));
  }
  const unitRule=unitIdentity===null||unitIdentity===undefined?null:unitMaterialRule(unitIdentity);
  const identity=unitRule?Object.freeze({stage:null,reviewTrack:null,reviewScope:null,reviewKind:null}):reviewIdentityFromInput({stage,review_track:reviewTrack,review_scope:reviewScope,review_kind:reviewKind});
  if(!unitRule&&reviewScope===TERMINAL_REVIEW_SCOPE && (phaseId!==null || surface==="document" || !source?.diffPath || !/^[a-f0-9]{40,64}$/.test(source.baseCommit ?? "") || !/^[a-f0-9]{40,64}$/.test(source.capturedHead ?? ""))) throw new Error("MATERIAL_INCOMPLETE: terminal requires whole delivery diff, task base/frozen head, worktree subject and null phase_id");
  // P22/T005 (N-041/N-049): the two refusals live where the packet is actually
  // built, not in the earlier request preflight — the preflight's own refusal
  // order (a bare run-phase request stays ROUTE_UNAVAILABLE) is a frozen contract.
  if(unitRule && unitRule.source_bundle==="diff") requireReviewScope({source});
  const rule=unitRule??(identity.stage==="build-plan"&&activationCohort==="post" ? stageMaterials.stages["build-plan"].profiles.post : ruleForIdentity(identity.stage,identity.reviewTrack,identity.reviewScope,identity.reviewKind));
  assertPlainMaterials(materials);
  let filtered;
  if(unitRule){
    // Unit faces reject undeclared and whole-document keys instead of dropping
    // them: a unit packet that silently loses the intent is worse than a refusal.
    const legal=new Set([...unitRule.required,...unitRule.optional,...unitRule.generated]);
    for(const key of Object.keys(materials)) if(!legal.has(key)) throw Object.assign(new Error(materialForbiddenMessage(key,unitRule)),{code:"MATERIAL_FORBIDDEN"});
    // principle_text is cut here, from principle_source, by the same read-only
    // resolver that refuses a bad anchor. A caller-supplied slice would skip
    // those checks and become a second authority for the principle body.
    if(Object.hasOwn(materials, PRINCIPLE_MATERIAL_KEY)) throw Object.assign(new Error(`MATERIAL_FORBIDDEN: ${PRINCIPLE_MATERIAL_KEY} is cut by the review entry from principle_source; the caller supplies the pointer, never the body`),{code:"MATERIAL_FORBIDDEN"});
    if(unitIdentity==="spec-maker"&&materials.unit_material&&typeof materials.unit_material==="object") assertSpecIncrementNotWholeSpec(materials.unit_material.spec_increment);
    assertPrincipleSourceShape(materials.principle_source, unitRule.surface);
    const principleSlice=materials.principle_source===undefined?null:readPrincipleSlice(materials.principle_source,{surface:unitRule.surface,repositoryRoot:principleRoot});
    const delivered=principleSlice===null?{...materials}:{...materials,[PRINCIPLE_MATERIAL_KEY]:principleSlice.text};
    measureMaterialBytes(unitRule,delivered);
    filtered={materials:delivered,discarded_facts:[],principle_slice:principleSlice};
  } else {
    // The direction track owns its refusal text (MATERIAL_INCOMPLETE naming the
    // forbidden reveal key), so it runs before the shared allowlist and a
    // direction face keeps that established named refusal.
    if(stage==="make-decision" && reviewTrack==="direction") validateDirectionReviewInput({materials});
    measureMaterialBytes(rule,materials); filtered=validateMaterialAllowlist(rule,materials,{undeclaredMaterial});
  }
  const legacyBuildPlan=!unitRule&&stage==="build-plan"&&activationCohort==="post"&&(legacy===true||Object.hasOwn(requestMetadata,"request_version"));
  const generated=new Set(rule.generated ?? []);const missing=(rule.required ?? []).filter(key=>!generated.has(key)&&!materialPresent(filtered.materials[key])&&!(legacyBuildPlan&&key==="decision_baseline"));
  const legacyNote=legacyBuildPlan&&!materialPresent(filtered.materials.decision_baseline) ? "\nLEGACY_DECISION_BASELINE_MISSING: this historical request has no decision baseline; requirement coverage remains limited.\n" : "";
  const base=resolve(attachmentRoot ?? reviewDataRoot);if(realpathSync(base)!==base||!lstatSync(base).isDirectory())throw new Error("MATERIAL_INCOMPLETE: attachment root must be a real directory");
  const packetParent=join(base,".wh-review-packets");mkdirSync(packetParent,{recursive:true});if(realpathSync(packetParent)!==packetParent)throw new Error("MATERIAL_INCOMPLETE: packet path alias");
  const bundleRoot=mkdtempSync(join(packetParent,"review-"));const entries=[];
  const writeBytes=(path,bytes,derivation)=>{
    if(isAbsolute(path)||path.split("/").some(x=>!x||x===".."||x==="."))throw new Error("MATERIAL_INCOMPLETE: unsafe bundle path");
    const target=join(bundleRoot,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,bytes,{flag:"wx",mode:0o600});entries.push({path,bytes:bytes.length,sha256:sha256(bytes),derivation});
  };
  const write=(path,value)=>{
    const sourceBytes=materialBytes(value),bytes=materialBytes(redactProviderHostPaths(value));
    writeBytes(path,bytes,materialDerivation(sourceBytes,bytes));
  };
  const writeProjected=(path,redactedBytes,derivation)=>writeBytes(path,redactedBytes,derivation);
  try {
    const documentFace=unitRule===null&&surface==="document"&&stage==="build-code";
    const codePacket=unitRule===null&&(stage === "build-code")&&!documentFace;
    const baseSelection=unitRule?{skills:[],ui:null}:selectReviewerSkills(stage,reviewTrack,reviewKind,uiScope,filtered.materials,codePacket,reviewScope);
    const selection=stage==="build-plan"&&role!==null ? {...baseSelection,skills:[...new Set([...baseSelection.skills,"spec-specify"])]} : baseSelection;
    const instructionSelection=stage==="build-plan" && reviewKind===null
      ? selection : unitRule?baseSelection:selectReviewerSkills(stage,reviewTrack,reviewKind,uiScope,filtered.materials,false,reviewScope);
    const instruction=unitRule?renderUnitInstructions(unitIdentity,unitRule,filtered.principle_slice)+(filtered.principle_slice===null?"":` ${principleProvenance(filtered.principle_slice)}`):documentFace
      ? `Review stage build-code; subject_kind=phase; review_scope=phase; phase_id=${phaseId ?? "not supplied"}; surface=document. This is the current Phase's document review, not a build-plan stage result or an OCR code review. Read the complete submitted specification, Phase material, method/contract documents and metadata. Apply contracts/phase.md as the existing document review lens: requirement-to-implementation-to-consumer-to-verification, dependencies, boundary, recovery and necessity. The actual stage remains build-code. Do not evaluate unsubmitted code or demand snapshot/hash/receipt/lineage permits. Read manifest-declared reviewer skills and contracts/provider-protocol.md. Report only concrete delivery findings with relative file/line anchors and genuine serious evidence. Findings, including empty findings, are advice only; missing quality stays unknown and provider/transport/parse failure remains unavailable/incomplete. Do not access repository files, Git, general shell, network or host paths. ${PACKET_BOUND_CODEX_READ_EXCEPTION} Return exactly one findings JSON.\n`
      : renderReviewInstructionsFor(stage,reviewTrack,uiScope,reviewScope,reviewKind,stage==="make-decision"&&reviewTrack==="direction"?"combined":"full",role,false,{entries:providerMaterialEntries({stage,review_track:reviewTrack,review_scope:reviewScope,review_kind:reviewKind,activation_cohort:activationCohort,materials:filtered.materials}),codePacket,diffBytes:source?.diffPath ? reviewMaterialBytes("changes.diff",readRegisteredFile(source.diffPath,"supplied diff")).length : null},instructionSelection);
    write("review-instructions.md",instruction+legacyNote+(missing.length ? `\nSupplied material is incomplete: ${missing.join(", ")}. Missing quality is unknown, not a pass.\n` : ""));
    const surfaceName=unitRule?unitRule.surface:surface==="document"&&stage==="build-code" ? "build-plan" : reviewSurfaceFor(stage,reviewTrack,reviewScope,reviewKind);const contract=unitRule?unitRule.contract:stageMaterials.surfaces?.[surfaceName]?.contract;
    if(typeof contract!=="string" || !/^contracts\/[a-z0-9-]+\.md$/.test(contract))throw new Error(`MATERIAL_INCOMPLETE: missing contract for ${surfaceName}`);
    write(contract,readRegisteredFile(resolve(here,"..",contract),contract));
    if((stage==="build-plan"&&role!==null) || unitRule?.contract==="contracts/build-plan.md" || unitRule?.contract==="contracts/phase.md")write("contracts/authoring-contract.md",readRegisteredFile(resolve(workflowhubSkills,"spec-plan/references/authoring-contract.md"),"authoring-contract.md"));
    write("contracts/provider-protocol.md",readRegisteredFile(resolve(here,"..","contracts","provider-protocol.md"),"provider-protocol.md"));
    for(const name of selection.skills) {
      if(typeof name!=="string" || !/^[a-z0-9][a-z0-9-]*$/.test(name))throw new Error("MATERIAL_INCOMPLETE: unsafe skill name");
      write(`skills/${name}/SKILL.md`,readRegisteredFile(resolve(workflowhubSkills,name,"SKILL.md"),name));
    }
    providerMaterialEntries({stage:unitRule?null:stage,review_track:reviewTrack,review_scope:reviewScope,review_kind:reviewKind,activation_cohort:activationCohort,materials:filtered.materials}).forEach(([key,value],index)=>{if(key!=="review_instructions")writeProviderMaterial(write,writeProjected,codePacket&&key==="acceptance_criteria" ? `requirements/acceptance_criteria.${typeof value==="string" ? "md" : "json"}` : providerMaterialPath(key,index,redactProviderHostPaths(value)),key,value,index);});
    if(codePacket&&source)write("source.json",{captured_head:source.capturedHead,baseline_commit:source.baseCommit,...(source.repositories===undefined ? {} : {repositories:source.repositories}),...(source.contract_facts===undefined ? {} : {contract_facts:source.contract_facts})});
    if(source?.diffPath)writeReviewDiff(write,writeProjected,readRegisteredFile(source.diffPath,"supplied diff"));
    if(authenticated_evidence!==undefined)write("authenticated-evidence.json",authenticated_evidence);
    const manifest={version:1,stage:unitRule?null:stage,review_scope:reviewScope,subject_kind:unitRule?unitRule.surface:reviewScope==="phase" ? "phase" : reviewScope===TERMINAL_REVIEW_SCOPE ? "worktree" : "document",phase_id:phaseId,surface:unitRule?unitRule.surface:surface ?? reviewKind ?? stage,files:[...entries]};write("manifest.json",JSON.stringify(manifest,null,2)+"\n");
    return {bundleRoot,attachmentRoot:base,sourcePrefix:relative(base,bundleRoot).split("\\").join("/"),materialId:deliveredMaterialId(entries),deliveryManifest:entries.map(({path,bytes,sha256})=>({path,bytes,sha256})),discarded_facts:filtered.discarded_facts,dispose(){rmSync(bundleRoot,{recursive:true,force:true});}};
  } catch(error){rmSync(bundleRoot,{recursive:true,force:true});throw error;}
}
