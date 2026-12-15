#!/usr/bin/env node
// Module split card shape checker. It only judges the shape of a split card and
// the forbidden reasons (file/dir/line counts, shared oracle, placeholder owner);
// whether the verdict itself is right stays with human review.
//
// Card shape: one `### <module> — <verdict>` section per module, twelve
// `- 字段：值` lines. See skills/module-split/SKILL.md#split-card.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const FIELDS = Object.freeze([
  "业务句",
  "候选模块",
  "运行边界",
  "验收边界",
  "回退边界",
  "状态 owner",
  "依赖方向",
  "消费者",
  "判定",
  "依据",
  "合并或例外的四件",
  "验收命令与证据",
]);

const VERDICTS = new Set(["拆", "并", "例外"]);
const COUNT = /(文件数|目录数|行数|测试数|[0-9一二三四五六七八九十百两]+\s*个?\s*(?:文件|目录|子目录|行|测试))/u;
const BOUNDARIES = ["运行边界", "验收边界", "回退边界"];
const PRODUCTION_REF = /(?:runtime|tools|workflows|src|core|scripts|bin)\//u;
const ONLY_TESTS = /(?:尚无|没有|无)\s*[^，。；\n]{0,20}(?:入口|调用点)|(?:仅|只有|唯一)[^，。；\n]{0,20}(?:测试|tests\/)/u;
const PLACEHOLDER = /(?:TBD|待定|以后补|稍后补)/u;
const MUTUAL = /(?:互相调用|互相影响|双向调用)/u;

function sections(text) {
  const found = [];
  let current = null;
  for (const line of text.split("\n")) {
    const heading = /^### (.+?)\s*$/u.exec(line);
    if (heading) {
      current = { heading: heading[1].trim(), lines: [] };
      found.push(current);
      continue;
    }
    if (current) current.lines.push(line);
  }
  return found;
}

function fieldsOf(lines) {
  const fields = {};
  const order = [];
  const duplicates = [];
  for (const line of lines) {
    const match = /^-\s+([^：:]+?)\s*[：:]\s*(.*)$/u.exec(line);
    if (!match) continue;
    const name = match[1].trim();
    if (!FIELDS.includes(name)) continue;
    if (fields[name] !== undefined) {
      duplicates.push(name);
      continue;
    }
    fields[name] = match[2].trim();
    order.push(name);
  }
  return { fields, order, duplicates };
}

function headingVerdict(heading) {
  return /(?:—|--?)\s*(拆|并|例外)\s*$/u.exec(heading)?.[1] ?? "";
}

// A shared oracle is a positive claim; a negated clause ("不与...共用同一 oracle",
// "互不共用") is the opposite and must not be rejected.
function sharesAcceptance(text) {
  for (const clause of text.split(/[；;。]/u)) {
    if (/(?:互不|不|非|未)(?:再|会)?(?:与[^；;。\n]{0,30})?(?:共用|共享|同一)/u.test(clause)) continue;
    if (/(?:与|和)\s*[^，。；\n]{1,24}(?:共用|同一\s*(?:oracle|测试|断言)|共享)/u.test(clause)) return true;
    if (/(?:共用|共享|使用|跑)[^，。\n]{0,10}(?:oracle|测试|断言)/u.test(clause)) return true;
  }
  return false;
}

// A test file that exercises a production file is not itself a production
// consumer; only a production path outside tests/ and outside a "not wired yet"
// clause counts.
function isRealConsumer(text) {
  if (ONLY_TESTS.test(text)) return false;
  const explicit = /生产(?:调用点|入口|消费者)/u.test(text)
    && !/生产(?:调用点|入口|消费者)[^，。；\n]{0,12}(?:未|尚未|没有|无)/u.test(text);
  if (explicit) return true;
  const firstTest = text.search(/tests?\//u);
  const firstProduction = text.search(PRODUCTION_REF);
  if (firstTest >= 0 && (firstProduction < 0 || firstTest < firstProduction)
    && /(?:直接\s*import|\bimport\b|唯一|只有|仅)/u.test(text)) return false;
  const cleaned = text
    .replace(/tests?\/[^\s`，。；)]+/gu, " ")
    .replace(/[（(][^）)]*(?:测试|测|被测|覆盖)[^）)]*[）)]/gu, " ")
    .replace(/[；;]?\s*(?:被测对象|覆盖对象|调用对象)[^，。；\n]{0,40}(?:是|为)[^，。；\n]{0,40}/gu, " ");
  return PRODUCTION_REF.test(cleaned);
}

// Four merge/exception items are `label：value` segments, so a bare "owner"
// elsewhere in the sentence never satisfies the owner requirement.
function itemsOf(field) {
  const items = {};
  for (const segment of field.split(/[；;]|，(?=\s*(?:共享状态|调用方向|拆开条件|owner|原因|影响|恢复条件)[：:])/u)) {
    const match = /^\s*([^：:]{1,8})[：:]\s*(.+?)\s*[。]?\s*$/u.exec(segment);
    if (match) items[match[1].trim()] = match[2].trim();
  }
  return items;
}

function hasCannotSplitReason(text) {
  const match = /不能拆原因[：:]\s*([^；;\n]*)/u.exec(text);
  const reason = match ? match[1].trim() : "";
  return reason.length >= 6 && !/^(?:无|暂无|不适用|没有|待定|TBD)/u.test(reason);
}

function checkSection(section) {
  const errors = [];
  const { fields, order, duplicates } = fieldsOf(section.lines);
  const fail = (code, detail) => errors.push({ code, section: section.heading, detail });
  for (const field of FIELDS) {
    if (!fields[field]) fail("MISSING_FIELD", `${field} 为空`);
  }
  if (duplicates.length) {
    fail("DUPLICATE_FIELD", `重复字段：${[...new Set(duplicates)].join("、")}`);
  }
  const presentInOrder = FIELDS.filter((field) => fields[field] !== undefined);
  if (order.join("\u0000") !== presentInOrder.join("\u0000")) {
    fail("FIELD_ORDER", `字段顺序应为 ${FIELDS.join(" → ")}`);
  }
  const verdict = fields["判定"];
  if (verdict && !VERDICTS.has(verdict)) fail("BAD_VERDICT", `判定只能是 拆/并/例外，实际 ${verdict}`);
  const heading = headingVerdict(section.heading);
  if (!heading) {
    fail("HEADING_VERDICT", "标题应写成 `### <模块> — <拆|并|例外>`");
  } else if (verdict && heading !== verdict) {
    fail("HEADING_VERDICT", `标题判定 ${heading} 与字段判定 ${verdict} 不一致`);
  }
  if (!verdict) return errors;

  if (verdict === "拆") {
    if (!fields["运行边界"]) fail("NO_RUN_BOUNDARY", "拆的卡缺运行边界");
    if (!fields["验收边界"]) fail("NO_ACCEPTANCE_BOUNDARY", "拆的卡缺验收边界");
    if (!fields["回退边界"]) fail("NO_ROLLBACK", "拆的卡缺回退边界");
    if (sharesAcceptance(fields["验收边界"] ?? "")) {
      fail("SHARED_ACCEPTANCE", "拆的验收边界不得与别的模块共用同一 oracle 或同一测试");
    }
    if (!isRealConsumer(fields["消费者"] ?? "")) fail("NO_REAL_CONSUMER", "拆的消费者必须含至少一个生产调用点");
  }

  const fourItems = itemsOf(fields["合并或例外的四件"] ?? "");

  if (verdict === "并") {
    const mergeMissing = ["共享状态", "调用方向", "拆开条件"].filter((label) => !fourItems[label]);
    const mergeComplete = mergeMissing.length === 0 && Boolean(fourItems.owner) && /触发/u.test(fourItems["拆开条件"] ?? "");
    if (!mergeComplete) {
      fail("MERGE_REASON_MISSING", `并的卡缺共享状态/调用方向/拆开条件，或拆开条件缺具名 owner 与触发条件`);
    } else if (MUTUAL.test(Object.values(fields).join(" "))
      && !/(?:并非|不是|不|非)互相调用/u.test(Object.values(fields).join(" "))
      && !hasCannotSplitReason(fields["合并或例外的四件"] ?? "")) {
      fail("MUTUAL_MERGE", "互相调用的功能默认拆；判并必须写明确实不能拆的证据");
    }
  }

  if (verdict === "例外") {
    if (!["原因", "影响", "owner", "恢复条件"].every((label) => fourItems[label])) {
      fail("EXCEPTION_REASON_MISSING", "例外的四件必须写原因、影响、owner、恢复条件");
    }
  }

  if (PLACEHOLDER.test(`${fields["状态 owner"] ?? ""} ${fourItems.owner ?? ""} ${fourItems["恢复条件"] ?? ""}`)) {
    fail("PLACEHOLDER_OWNER", "owner 或恢复条件不得写 TBD/待定/以后补");
  }

  const basis = fields["依据"] ?? "";
  const boundaryHits = BOUNDARIES.filter((name) => basis.includes(name)).length;
  const countAsReason = COUNT.test(basis) && (boundaryHits < BOUNDARIES.length || /(?:所以|因此|故|理由是)/u.test(basis));
  if (countAsReason) fail("FILE_COUNT_ONLY", "依据不得把文件数/目录数/行数/测试数当拆并理由");
  if (COUNT.test(fields["候选模块"] ?? "")) fail("FILE_COUNT_ONLY", "候选模块不得出现文件/目录/行数计数");
  if (COUNT.test(fields["合并或例外的四件"] ?? "") && /(?:文件|目录|行数|测试数)/u.test(fields["合并或例外的四件"] ?? "")) {
    fail("FILE_COUNT_ONLY", "合并或例外的四件不得把文件数/目录数当理由");
  }

  return errors;
}

export function checkSplitCard(text) {
  const found = sections(text);
  if (!found.length) return { ok: false, errors: [{ code: "MISSING_FIELD", section: "(none)", detail: "没有 ### 卡片节" }] };
  const errors = found.flatMap(checkSection);
  return { ok: errors.length === 0, errors };
}

export function main(argv = process.argv.slice(2)) {
  if (!argv.length) {
    console.log("SPLIT_CARD_INVALID NO_INPUT (none)");
    return 1;
  }
  let cards = 0;
  const lines = [];
  for (const file of argv) {
    const text = readFileSync(file, "utf8");
    cards += Math.max(1, (text.match(/^### /gm) ?? []).length);
    for (const error of checkSplitCard(text).errors) {
      lines.push(`SPLIT_CARD_INVALID ${error.code} ${file}#${error.section}`);
    }
  }
  if (lines.length) {
    console.log(lines.join("\n"));
    return 1;
  }
  console.log(`OK ${cards} card(s)`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
