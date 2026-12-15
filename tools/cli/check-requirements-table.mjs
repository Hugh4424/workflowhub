#!/usr/bin/env node
/**
 * 逐需求表完整性检查（R-22.2 的实施物原型）。
 *
 * 落点（本包卡要求实现者逐字节落盘，不重写）：`tools/cli/check-requirements-table.mjs`。
 * 只读，不写任何文件；只用 node 内置模块。
 *
 * 被检形状（模板见 `skills/task-breakdown/references/逐需求表模板.md`）：
 *   每个需求一节：`## <需求编号> <一句名>`；
 *   节内 10 个字段：`- **<列名>**：<内容>`；
 *   11 列 = 节标题的「需求」列 + 10 个字段。
 *
 * 六组检查（前五组是 R-22.2 要求的，第 6 组判「五问格不是 ✓ 串」）：
 *   C1 行数／集合：节数＝需求数；给了 --ids-file 时逐条比对，重复节报错。
 *   C2 列齐：每节 11 列齐、列名逐字、顺序一致，无未知列、无重复列。
 *   C3 空列：空值或只有占位词（无／待定／同上／见上／略）即报。
 *   C4 反证：必须写「推翻」与一条读数，不得写成验收失败条件。
 *   C5 覆盖：引用的 INT 必须在覆盖核对附录 A 里存在，且目标集合包含本节；
 *      组级引用只按附录 A 的目标范围判定，表内自写的组范围不能替代目标；
 *      0 目标节必须逐个出现在 --gap-set 里并在格里写 G1。
 *   C6 五问：五问按「问题：存在：根因：影响：消失：」顺序齐，逐问不少于 8 字且带依据，
 *      不得只用 ✓，全表不得同一串（同串率过低说明没逐条判）。
 *
 * 用法：
 *   node tools/cli/check-requirements-table.mjs <table.md>
 *     [--expect-count 57] [--ids-file <file>] [--coverage <附录A.md>]
 *     [--gap-set R-17.2,R-18.1,...] [--packages P1=13,P2=12,...]
 *     [--repo <仓库根>] [--task-root <任务材料根>]
 * 退出码：0 通过；1 不通过（逐条 FAIL 行）；2 用法错误。
 */
import { readFileSync, statSync } from "node:fs";
import { resolve, isAbsolute } from "node:path";

const FIELDS = [
  "包", "谁/场景", "现在怎么坏", "存在性", "成功判据",
  "失败/反例", "证据", "五问", "反证", "覆盖",
];
const PLACEHOLDERS = new Set(["无", "待定", "同上", "见上", "略", "TBD", "N/A", "后续补", "本次执行", "见上文"]);
const CMD_RE = /\b(grep|rg|sed|ls|git|node|python3?|cat|find|wc|diff|shasum|head|awk|npx|curl)\b/;
const PATH_RE = /((?:\/[^\s`#|]+)|(?:[^\s`#|]+\.(?:md|json|mjs|yaml|yml|txt|js)))#L(\d+)(?:-L?(\d+))?/g;
const FAIL_AS_COUNTER = ["失败条件", "则失败", "若不做到", "做不到就失败", "不通过", "就失败", "没做到", "属失败"];
const FIVE = ["问题：", "存在：", "根因：", "影响：", "消失："];

const usage = `用法：node tools/cli/check-requirements-table.mjs <table.md> [--expect-count N] [--ids-file F]
      [--coverage F] [--gap-set ID,ID] [--packages P=NN,...] [--repo 路径] [--task-root 路径]`;

function parseArgs(argv) {
  const opts = { table: null, expectCount: null, idsFile: null, coverage: null, gapSet: [], packages: [], repo: process.cwd(), taskRoot: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      const value = argv[i + 1];
      if (value == null || value.startsWith("--")) throw new Error(`${arg} 缺少取值`);
      i += 1;
      return value;
    };
    if (arg === "--help" || arg === "-h") {
      console.log(usage);
      process.exit(0);
    } else if (arg === "--expect-count") opts.expectCount = Number(next());
    else if (arg === "--ids-file") opts.idsFile = next();
    else if (arg === "--coverage") opts.coverage = next();
    else if (arg === "--gap-set") opts.gapSet = next().split(",").map((s) => s.trim()).filter(Boolean);
    else if (arg === "--packages") opts.packages = next().split(",").map((s) => s.trim()).filter(Boolean).map((pair) => {
      const [name, count] = pair.split("=");
      return { name, count: Number(count) };
    });
    else if (arg === "--repo") opts.repo = resolve(next());
    else if (arg === "--task-root") opts.taskRoot = resolve(next());
    else if (arg.startsWith("--")) throw new Error(`未知参数 ${arg}`);
    else if (opts.table == null) opts.table = arg;
    else throw new Error(`多余的位置参数 ${arg}`);
  }
  if (!opts.table) throw new Error("缺被检表路径");
  return opts;
}

let opts;
try {
  opts = parseArgs(process.argv.slice(2));
} catch (error) {
  console.error(`[table-check] 用法错误：${error.message}\n${usage}`);
  process.exit(2);
}

const fail = [];
const note = [];
const readText = (path) => readFileSync(path, "utf8");

// ---------- 解析 ----------
let raw;
try {
  raw = readText(opts.table);
} catch (error) {
  console.error(`[table-check] 读不到被检表 ${opts.table}：${error.code ?? error.message}`);
  process.exit(1);
}

const sections = new Map();
const order = [];
let current = null;
const SECTION_RE = /^##\s+((?:R-\d+\.\d+)|(?:P-\d\d))\s*(.*)$/;
const FIELD_RE = /^-\s+\*\*(.+?)\*\*[:：]\s*(.*)$/;
readText(opts.table).split(/\r?\n/).forEach((line, index) => {
  const section = line.match(SECTION_RE);
  if (section) {
    current = section[1];
    if (sections.has(current)) fail.push(`C1 重复节：${current}（第 ${index + 1} 行）`);
    sections.set(current, { title: section[2].trim(), line: index + 1, fields: new Map() });
    order.push(current);
    return;
  }
  // 任何非需求节的 `##` 标题都结束当前节；否则 §5／§6 里的
  // `- **说明**：…` 会被算进最后一节，报成「未知列」。
  if (!section && /^##\s+/.test(line)) current = null;
  const field = line.match(FIELD_RE);
  if (field && current) {
    const name = field[1].trim();
    const value = field[2].trim();
    const bucket = sections.get(current).fields;
    if (!FIELDS.includes(name)) fail.push(`C2 ${current} 未知列：${name}（第 ${index + 1} 行）`);
    if (bucket.has(name)) fail.push(`C2 ${current} 重复列：${name}`);
    bucket.set(name, value);
  }
});

// ---------- C1 行数／集合 ----------
if (!opts.idsFile) {
  fail.push("C1 缺独立需求清单：必须是 --ids-file（来自需求原件，不是从被检表里抄的）；只给 --expect-count 时漏一条再补一条等量替换仍会 PASS");
}
if (opts.expectCount != null && order.length !== opts.expectCount) {
  fail.push(`C1 节数 ${order.length} != 期望 ${opts.expectCount}`);
}
if (order.length === 0) fail.push("C1 表里没有任何需求节");

// 1b) 未知标题：不算节也不报错的 ## 标题必须显式报出（否则换标题的表全绿）
// 只把「像需求节、却不是需求编号」的标题算错；表尾说明节（如「表尾：计数与具名缺口」）不算。
const strayHeadings = raw.split(/\r?\n/).filter((line) => /^##\s+\S/.test(line) && !/^##\s+(?:(?:R-\d+\.\d+)|(?:P-\d\d))\s+/.test(line));
const requirementLike = strayHeadings.filter((line) => /^##\s+(?:需求|R-\d|P-\d)/.test(line));
if (requirementLike.length) {
  fail.push(`C1 有 ${requirementLike.length} 个 ## 标题像需求节却不是「R-x.y 或 P-xx 编号＋一句名」：${requirementLike.slice(0, 3).join(" / ")}`);
}
if (opts.idsFile) {
  const expected = readText(opts.idsFile).split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const missing = expected.filter((id) => !sections.has(id));
  const extra = order.filter((id) => !expected.includes(id));
  if (missing.length) fail.push(`C1 缺节 ${missing.length}：${missing.slice(0, 8).join("、")}`);
  if (extra.length) fail.push(`C1 多节 ${extra.length}：${extra.slice(0, 8).join("、")}`);
  if (expected.length !== new Set(expected).size) fail.push("C1 需求清单自身有重复 ID");
  note.push(`需求清单 ${expected.length} 条`);
}

// ---------- C2 列齐 ----------
const columnProblems = [];
for (const [id, section] of sections) {
  const names = [...section.fields.keys()];
  const missing = FIELDS.filter((name) => !section.fields.has(name));
  if (missing.length) columnProblems.push(`${id} 缺列：${missing.join("、")}`);
  const present = names.filter((name) => FIELDS.includes(name));
  const expectedOrder = FIELDS.filter((name) => present.includes(name));
  if (present.join("|") !== expectedOrder.join("|")) columnProblems.push(`${id} 列序与模板不一致`);
  if (!section.title) columnProblems.push(`${id} 节标题只有编号，没有一句名（需求列缺内容）`);
}
if (columnProblems.length) fail.push(`C2 列问题 ${columnProblems.length}：${columnProblems.slice(0, 8).join("；")}`);

// ---------- C3 空列 ----------
const empty = [];
for (const [id, section] of sections) {
  for (const name of FIELDS) {
    const value = (section.fields.get(name) ?? "").trim();
    const bare = value.replace(/[。．.；;，,！!？?\s「」『』（）()\[\]]/gu, "");
    if (!value) empty.push(`${id}.${name}=空`);
    else if ([...PLACEHOLDERS].some((word) => bare === word)) empty.push(`${id}.${name}=占位词`);
  }
}
if (empty.length) fail.push(`C3 空列/占位 ${empty.length}：${empty.slice(0, 8).join("、")}`);

// ---------- C4 反证不是失败条件 ----------
const counterProblems = [];
for (const [id, section] of sections) {
  const value = (section.fields.get("反证") ?? "").trim();
  if (!value) continue;
  if (!value.includes("推翻")) counterProblems.push(`${id} 没写「推翻」`);
  if (!/(读数|#L|→|grep|sed|命中|读到|exit|实测)/.test(value)) counterProblems.push(`${id} 缺推翻读数`);
  const bad = FAIL_AS_COUNTER.find((word) => value.includes(word));
  if (bad) counterProblems.push(`${id} 写成验收失败条件（含「${bad}」）`);
}
if (counterProblems.length) fail.push(`C4 反证问题 ${counterProblems.length}：${counterProblems.slice(0, 8).join("；")}`);

// ---------- C5 覆盖 ----------
const coverageProblems = [];
let referencedInts = 0;
if (opts.coverage) {
  let coverageLines;
  try {
    coverageLines = readText(opts.coverage).split(/\r?\n/);
  } catch {
    console.log("[table-check] 结果：FAIL");
    console.log(`[table-check] FAIL C5 覆盖核对文件打不开：${opts.coverage}`);
    process.exit(1);
  }
  const start = coverageLines.findIndex((line) => line.startsWith("## 附录 A"));
  if (start < 0) fail.push("C5 覆盖核对里找不到「## 附录 A」");
  const targets = new Map();
  // 目标集合按三类解析：逐条编号、整组（R-a 或 R-a..b）、跨组范围（R-a.b..R-c.d）。
  // 范围用区间比较判定，不展开成编号列表：跨组范围若只展开起始组会漏掉后续组（审查 OCR 发现）。
  const expand = (text) => {
    const ids = new Set();
    const groups = new Set();
    const ranges = [];
    for (const part of text.split(/[,，]\s*/).map((item) => item.trim())) {
      if (!part || part.startsWith("EXCL:") || part === "NON-INTENT") continue;
      let m = part.match(/^R-(\d+)\.(\d+)\.\.R-(\d+)\.(\d+)$/);
      if (m) { ranges.push({ g1: Number(m[1]), s1: Number(m[2]), g2: Number(m[3]), s2: Number(m[4]) }); continue; }
      m = part.match(/^R-(\d+)\.(\d+)\.\.(\d+)\.(\d+)$/);
      if (m) { ranges.push({ g1: Number(m[1]), s1: Number(m[2]), g2: Number(m[1]), s2: Number(m[4]) }); continue; }
      m = part.match(/^R-(\d+)\.(\d+)\.\.(\d+)$/);
      if (m) { ranges.push({ g1: Number(m[1]), s1: Number(m[2]), g2: Number(m[1]), s2: Number(m[3]) }); continue; }
      m = part.match(/^R-(\d+)$/);
      if (m) { groups.add(Number(m[1])); continue; }
      ids.add(part);
    }
    return { ids, groups, ranges };
  };
  const covers = (target, id) => {
    if (target.ids.has(id)) return true;
    const [groupPart, indexPart] = id.split(".");
    const group = Number(groupPart.replace(/^R-/, ""));
    const index = Number(indexPart);
    if (target.groups.has(group)) return true;
    return target.ranges.some((range) => {
      const afterStart = group > range.g1 || (group === range.g1 && index >= range.s1);
      const beforeEnd = group < range.g2 || (group === range.g2 && index <= range.s2);
      return afterStart && beforeEnd;
    });
  };
  if (start >= 0) {
    for (const line of coverageLines.slice(start)) {
      const m = line.match(/^\|\s*(INT-[A-Za-z0-9]+(?:-\d+)+)\s*\|.+?\|\s*(.+?)\s*\|$/);
      if (m) targets.set(m[1], expand(m[2]));
    }
  }
  for (const [id, section] of sections) {
    const value = (section.fields.get("覆盖") ?? "").trim();
    const ids = value.match(/INT-[A-Za-z0-9]+(?:-\d+)+/g) ?? [];
    referencedInts += ids.length;
    if (!ids.length) {
      if (!opts.gapSet.includes(id)) coverageProblems.push(`${id} 0 个 INT 目标，又不在 --gap-set`);
      else if (!value.includes("G1")) coverageProblems.push(`${id} 0 目标但格里没写 G1`);
      continue;
    }
    for (const iid of ids) {
      if (!targets.has(iid)) { coverageProblems.push(`${id} 引用附录 A 里没有的 ${iid}`); continue; }
      if (covers(targets.get(iid), id)) continue;
      // 「组级」不是通行证：是否覆盖只看附录 A 的目标，表内自写的组范围不能替代目标。
      if (value.includes("组级")) coverageProblems.push(`${id} 写了「组级」，但 ${iid} 在附录 A 的目标不含本节`);
      else coverageProblems.push(`${id} 引用的 ${iid} 目标不含本节，又没标「组级」`);
    }
  }
  // 缺口清单由作者申报，但检查器必须反查附录 A：被申报为 0 目标的节，若有任何 INT 的目标集合含它，就不是缺口。
  for (const id of opts.gapSet) {
    if (!sections.has(id)) { coverageProblems.push(`--gap-set 里的 ${id} 不在表内`); continue; }
    const hit = [...targets.entries()].find(([, target]) => covers(target, id));
    if (hit) coverageProblems.push(`--gap-set 把 ${id} 申报为 0 目标，但附录 A 的 ${hit[0]} 目标含本节`);
    const cited = (sections.get(id).fields.get("覆盖") ?? "").match(/INT-[A-Za-z0-9]+(?:-\d+)+/g) ?? [];
    if (cited.length) coverageProblems.push(`--gap-set 里的 ${id} 仍引用 ${cited.length} 个 INT，不是 0 目标`);
  }
  const zeroTarget = order.filter((id) => !(sections.get(id).fields.get("覆盖") ?? "").match(/INT-[A-Za-z0-9]+(?:-\d+)+/));
  const gapDiff = zeroTarget.filter((id) => !opts.gapSet.includes(id)).concat(opts.gapSet.filter((id) => !zeroTarget.includes(id)));
  if (gapDiff.length) coverageProblems.push(`0 目标集合与 --gap-set 不一致：${gapDiff.join("、")}`);
}
if (coverageProblems.length) fail.push(`C5 覆盖问题 ${coverageProblems.length}：${coverageProblems.slice(0, 8).join("；")}`);

// ---------- C6 五问 ----------
const fiveProblems = [];
const fiveValues = [];
for (const [id, section] of sections) {
  const value = (section.fields.get("五问") ?? "").trim();
  fiveValues.push(value);
  let cursor = -1;
  for (const label of FIVE) {
    const at = value.indexOf(label);
    if (at < 0 || at < cursor) { fiveProblems.push(`${id} 五问缺或乱序：${label}`); break; }
    cursor = at;
    const rest = value.slice(at + label.length);
    const segment = rest.split(/问题：|存在：|根因：|影响：|消失：/)[0].trim();
    if (segment.length < 8) fiveProblems.push(`${id} ${label}内容过短`);
    else if (!/(依据|#L|读数|实测|命令|intents|§|判据|grep)/.test(segment)) fiveProblems.push(`${id} ${label}没给依据`);
  }
  if (/[✓✔]/.test(value)) fiveProblems.push(`${id} 用 ✓ 代替依据`);
}
if (fiveValues.length > 1) {
  const unique = new Set(fiveValues).size;
  const ratio = unique / fiveValues.length;
  if (ratio < 0.9) fiveProblems.push(`五问同串：去重 ${unique}/${fiveValues.length}`);
}
if (fiveProblems.length) fail.push(`C6 五问问题 ${fiveProblems.length}：${fiveProblems.slice(0, 8).join("；")}`);

// ---------- 证据路径（可选：--repo/--task-root 存在时对 证据 列做行锚核对） ----------
const evidenceProblems = [];
const resolveTarget = (path) => {
  if (isAbsolute(path)) return path;
  if (path.startsWith("quality/") && opts.taskRoot) return resolve(opts.taskRoot, path);
  return resolve(opts.repo, path);
};
for (const [id, section] of sections) {
  const value = (section.fields.get("证据") ?? "").trim();
  if (!value) continue;
  const hits = [...value.matchAll(PATH_RE)];
  if (!hits.length) { evidenceProblems.push(`${id} 证据没有「路径#L行号」`); continue; }
  for (const hit of hits) {
    const path = resolveTarget(hit[1]);
    let total;
    try {
      if (!statSync(path).isFile()) { evidenceProblems.push(`${id} ${hit[1]} 不是文件`); continue; }
      total = readText(path).split(/\r?\n/).length;
    } catch {
      evidenceProblems.push(`${id} ${hit[1]} 打不开`);
      continue;
    }
    const high = Number(hit[3] ?? hit[2]);
    if (high > total) evidenceProblems.push(`${id} ${hit[1]}#L${high} 超过文件 ${total} 行`);
  }
}
if (evidenceProblems.length) fail.push(`证据行锚问题 ${evidenceProblems.length}：${evidenceProblems.slice(0, 8).join("；")}`);

// ---------- 包计数 ----------
if (opts.packages.length) {
  const counts = new Map();
  for (const id of order) {
    const pkg = (sections.get(id).fields.get("包") ?? "").trim();
    counts.set(pkg, (counts.get(pkg) ?? 0) + 1);
  }
  for (const { name, count } of opts.packages) {
    const got = counts.get(name) ?? 0;
    if (got !== count) fail.push(`包计数 ${name}=${got}，期望 ${count}`);
  }
}

// ---------- 报告 ----------
console.log("[table-check] 逐需求表完整性检查");
console.log(`[table-check] 被检文件：${opts.table}`);
console.log(`[table-check] C1 节数=${order.length}${opts.expectCount != null ? `（期望 ${opts.expectCount}）` : ""}${note.length ? `；${note.join("；")}` : ""}`);
console.log(`[table-check] C2 列：模板 ${FIELDS.length + 1} 列（需求＋${FIELDS.length} 字段），列问题 ${columnProblems.length}`);
console.log(`[table-check] C3 空列/占位 ${empty.length}`);
console.log(`[table-check] C4 反证：问题 ${counterProblems.length}（含失败条件措辞 ${counterProblems.filter((item) => item.includes("失败条件")).length}）`);
console.log(`[table-check] C5 覆盖：引用 ${referencedInts} 个 INT，问题 ${coverageProblems.length}${opts.gapSet.length ? `；0 目标 ${opts.gapSet.length} 节＝缺口登记` : ""}`);
console.log(`[table-check] C6 五问：问题 ${fiveProblems.length}，去重 ${new Set(fiveValues).size}/${fiveValues.length}`);
console.log(`[table-check] 证据行锚：问题 ${evidenceProblems.length}`);
if (fail.length) {
  console.log("[table-check] 结果：FAIL");
  for (const item of fail) console.log(`[table-check] FAIL ${item}`);
  process.exit(1);
}
console.log("[table-check] 结果：PASS");
process.exit(0);
