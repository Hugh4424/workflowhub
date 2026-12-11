#!/usr/bin/env node
// 结构验收脚本：机器校验 M1 交付物是否满足验收（F9 可证伪——故意删一条宪法/漏一个 checklist 项会真报错）。
// 纳入 npm run check，与 markdownlint 一起构成"克隆后最小检查命令"。
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { githubAnchorSlug } from "./rule-tables.mjs";

const errors = [];
const fail = (m) => errors.push(m);
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : null);

const EXPECTED_ARTICLES = 22;
const DENYLIST = ["Wish","Dispatcher","harness","host","checkpoint","runtime","metering","observability","email-reply"];
const FIVE_STAGES = ["intake","design","plan","apply","test-acceptance"];
const FOUR_PARTS = ["定义","最佳实践解释","正例","反例"];

// ── AC-2: 宪法 22 条，每条四段非空 ──
const con = read("CONSTITUTION.md");
const slugSet = new Set();
if (!con) fail("CONSTITUTION.md 不存在");
else {
  const articleRe = /^### ([FQS]\d+ .+)$/gm;
  const titles = [...con.matchAll(articleRe)].map((m) => m[1]);
  if (titles.length !== EXPECTED_ARTICLES)
    fail(`宪法条目数=${titles.length}，应为 ${EXPECTED_ARTICLES}`);
  // 编号集合须严格等于 F1-F9 / Q1-Q3 / S1-S8（防未来同步误改编号仍绿）
  const EXPECTED_IDS = new Set([
    ...Array.from({length:11},(_,i)=>`F${i+1}`),
    ...Array.from({length:3},(_,i)=>`Q${i+1}`),
    ...Array.from({length:8},(_,i)=>`S${i+1}`),
  ]);
  const gotIds = new Set(titles.map((t)=>t.split(/\s/)[0]));
  for (const id of EXPECTED_IDS) if (!gotIds.has(id)) fail(`宪法缺编号 ${id}`);
  for (const id of gotIds) if (!EXPECTED_IDS.has(id)) fail(`宪法出现非预期编号 ${id}`);
  titles.forEach((t) => slugSet.add(githubAnchorSlug(t)));
  // split bodies
  const parts = con.split(/^### [FQS]\d+ .+$/m).slice(1);
  titles.forEach((t, i) => {
    const body = parts[i] || "";
    FOUR_PARTS.forEach((seg) => {
      const m = body.match(new RegExp("\\*\\*" + seg + "\\*\\*：(.+)"));
      if (!m || m[1].trim().length < 5) { fail(`宪法 [${t}] 缺/空 段「${seg}」`); return; }
      const PLACEHOLDER = /(待补充|待填|后续填写|后续补充|占位|placeholder|todo|tbd|xxx|……$|\.\.\.$)/i;
      if (PLACEHOLDER.test(m[1].trim())) fail(`宪法 [${t}] 段「${seg}」疑似占位文本：${m[1].trim().slice(0,20)}`);
    });
  });
}

// ── AC-3: checklist 22 条，每条锚点回指真实存在的宪法条款 ──
const chk = read("constitution-checklist.md");
if (!chk) fail("constitution-checklist.md 不存在");
else {
  // 按 checklist item 行逐条解析：每条恰好 1 个 CONSTITUTION.md 锚点，
  // 且该锚点 === 该条标题的 githubAnchorSlug（GitHub 精确规则：不合并连续连字符）（逐条身份绑定，防 F1↔F2 互链仍集合相等的假绿）
  // Only the primary 22-item checklist is identity-checked here. The close
  // interpretation section intentionally repeats four constitutional items
  // as explanatory bullets and must not be counted as additional bindings.
  const primaryChecklist = chk.split(/^## close 三义判据/m, 1)[0];
  const lines = primaryChecklist.split(/\r?\n/);
  const itemLines = lines.filter((l) => /^- \[[ x]\] \*\*[FQS]\d+ /.test(l));
  if (itemLines.length !== EXPECTED_ARTICLES)
    fail(`checklist 条目数=${itemLines.length}，应为 ${EXPECTED_ARTICLES}`);
  const boundSlugs = new Set();
  for (const line of itemLines) {
    const titleM = line.match(/\*\*([FQS]\d+ [^*]+?)\*\*/);
    const title = titleM ? titleM[1].trim() : null;
    const anchorsInLine = [...line.matchAll(/\]\(CONSTITUTION\.md#([^)]+)\)/g)].map((m) => m[1]);
    if (!title) { fail(`checklist 某条无法解析标题：${line.slice(0, 30)}`); continue; }
    if (anchorsInLine.length !== 1)
      fail(`checklist [${title}] 须恰好 1 个宪法锚点，实际 ${anchorsInLine.length} 个`);
    const want = githubAnchorSlug(title);
    if (anchorsInLine[0] !== want)
      fail(`checklist [${title}] 锚点应为 #${want}，实际 #${anchorsInLine[0]}（逐条对应错）`);
    if (!slugSet.has(want))
      fail(`checklist [${title}] 对应宪法条款 #${want} 不存在`);
    if (boundSlugs.has(want)) fail(`宪法条款 #${want} 被多条 checklist 重复绑定`);
    boundSlugs.add(want);
  }
  // 反向：每个宪法条款都须被恰好一条 checklist 绑定
  for (const s of slugSet) if (!boundSlugs.has(s)) fail(`宪法条款 #${s} 未被任何 checklist 条目回指（漏项）`);
  if (!/原 S2/.test(chk)) fail("checklist 缺 S1 注明「原 S2 已并入」");
}

// ── AC-4: README 三段 ──
const rm = read("README.md");
if (!rm) fail("README.md 不存在");
else ["是什么", "怎么装", "五段流程"].forEach((s) => {
  if (!new RegExp("^## .*" + s, "m").test(rm)) fail(`README 缺段「${s}」`);
});

// ── AC-6: CLAUDE/AGENTS/GLOSSARY 非空；GLOSSARY 含五段术语、不含 denylist ──
["CLAUDE.md","AGENTS.md","GLOSSARY.md"].forEach((f) => {
  const c = read(f);
  if (!c || c.trim().length < 10) fail(`${f} 缺/空`);
});
const ctx = read("GLOSSARY.md") || "";
FIVE_STAGES.forEach((s) => { if (!ctx.includes(s)) fail(`GLOSSARY.md 缺五段术语「${s}」`); });
DENYLIST.forEach((d) => {
  if (new RegExp("\\b" + d.replace(/[-]/g, "\\-") + "\\b").test(ctx))
    fail(`GLOSSARY.md 含排除术语「${d}」`);
});

// ── P6: 专业规范索引（AGENTS 七行 + 六域五列表 + legacy 双连字符锚） ──
const collapse = (s) => s.replace(/-+/g, "-");
const headSlugs = (c) => [
  ...[...c.matchAll(/^#{1,6} (.+)$/gm)].map((m) => collapse(githubAnchorSlug(m[1]))),
  ...[...c.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => collapse(m[1])),
];
const checkLink = (fromDir, href) => {
  const [p, a] = href.split("#");
  const target = p === "" ? null : join(fromDir, p);
  if (target && existsSync(target) && statSync(target).isDirectory())
    return a ? `目录不能带锚点：${target}` : null;
  const c = target === null ? null : read(target);
  if (target && (c === null || c.trim().length === 0)) return `目标不存在或为空：${target}`;
  if (target && a && target.endsWith(".md") && !headSlugs(c).includes(collapse(a)))
    return `锚点不可达：${target}#${a}`;
  return null;
};
const AG_HEADER = "| 域 | 实质源入口 | 何时读 / 谁读 |";
const TBL_HEADER = "| 规则 | 正文锚点 | 靠什么强制 | 状态 | 什么时候读 |";
// 维护约束：DOMAINS 与七行索引、AG_LABELS 必须与 AGENTS 索引表、specs/<域>/README.md 同步；
// 新增/退役域时同批改本文件、AGENTS 与域目录，否则本段会按旧名单误判（owner：规范索引维护者）。
const DOMAINS = ["design", "frontend", "backend", "api", "acceptance", "code-changes"];
const AG_LABELS = { design: "设计", frontend: "前端", backend: "后端", api: "接口", acceptance: "验收", "code-changes": "代码改动" };
const AG_ROW_LABELS = [...DOMAINS.map((d) => AG_LABELS[d]), "外部引用"];
const blockRows = (lines, header) => {
  const i = lines.findIndex((l) => l.trim() === header);
  if (i < 0) return null;
  const out = [];
  for (let j = i + 1; j < lines.length && lines[j].startsWith("|"); j += 1)
    if (lines[j].includes("](")) out.push(lines[j]);
  return out;
};
const ag = read("AGENTS.md");
if (!ag) fail("AGENTS.md 不存在");
else {
  const lines = ag.split(/\r?\n/);
  if (lines.filter((l) => l.trim() === AG_HEADER).length !== 1)
    fail("AGENTS 索引表头应恰 1 行且逐字一致");
  const sectionStart = lines.findIndex((l) => l.trim() === "## 项目专业规范索引");
  let sectionLines = [];
  if (sectionStart < 0) fail("AGENTS 缺「项目专业规范索引」节");
  else {
    const rest = lines.slice(sectionStart + 1);
    const sectionEnd = rest.findIndex((l) => /^##\s+/.test(l));
    sectionLines = sectionEnd < 0 ? rest : rest.slice(0, sectionEnd);
    const blocks = [];
    let current = null;
    for (const l of sectionLines) {
      if (l.startsWith("|")) { if (!current) { current = []; blocks.push(current); } current.push(l); }
      else current = null;
    }
    if (blocks.length !== 1) fail(`AGENTS 索引节应只有一张索引表，实际 ${blocks.length} 张`);
    else if (blocks[0][0].trim() !== AG_HEADER) fail(`AGENTS 索引表头应逐字为：${AG_HEADER}`);
  }
  const rows = blockRows(sectionLines, AG_HEADER) || [];
  if (rows.length !== 7) fail(`AGENTS 索引表应有 7 行（每域一行），实际 ${rows.length}`);
  const seenLabels = new Set();
  rows.forEach((l) => {
    const cells = l.split("|").slice(1, -1).map((s) => s.trim());
    if (cells.length !== 3) { fail(`AGENTS 索引行不是 3 列：${l.slice(0, 40)}`); return; }
    const label = cells[0];
    if (!AG_ROW_LABELS.includes(label)) fail(`AGENTS 索引行首格不是已知域名：${label || "空"}`);
    else if (seenLabels.has(label)) fail(`AGENTS 索引行重复：${label}`);
    else seenLabels.add(label);
    if (!cells[2]) fail(`AGENTS 索引行缺「何时读 / 谁读」：${label || l.slice(0, 20)}`);
    const hrefs = [...cells[1].matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
    if (hrefs.length === 0) fail(`AGENTS 索引行无指针：${l.slice(0, 40)}`);
    hrefs.forEach((u) => { const e = checkLink(".", u); if (e) fail(`AGENTS 索引行 ${e}`); });
  });
  for (const label of AG_ROW_LABELS)
    if (!seenLabels.has(label)) fail(`AGENTS 索引缺行：${label}`);
  for (const d of DOMAINS) {
    const wanted = AG_LABELS[d];
    const row = rows.find((l) => l.split("|").slice(1, -1).map((s) => s.trim())[0] === wanted);
    if (!row) { fail(`AGENTS 索引缺域行：${d}（${wanted}）`); continue; }
    const cells = row.split("|").slice(1, -1).map((s) => s.trim());
    if (!(cells[1] || "").includes(`specs/${d}/README.md`))
      fail(`AGENTS 索引域行第 2 格应指 specs/${d}/README.md：${d}（第 2 格=${(cells[1] || "空").slice(0, 60)}）`);
  }
  for (const item of [
    { lit: "kr-evid-001--分开版本事实归档绑定与权利", min: 2, file: "specs/acceptance/evidence.md" },
    { lit: "kr-done-001--只退出已承接的对应规则", min: 1, file: "specs/acceptance/done.md" },
  ]) {
    const hits = lines.map((l, i) => (l.includes(item.lit) ? i + 1 : 0)).filter(Boolean);
    if (hits.length < item.min)
      fail(`AGENTS 既有双连字符锚被改名或缺失：${item.lit}（应 ≥${item.min} 处，实际 ${hits.length} 处${hits.length ? `，行 ${hits.join(",")}` : ""}）`);
    const e = checkLink(".", `${item.file}#${item.lit}`); if (e) fail(`legacy 锚 ${e}`);
  }
  for (const d of DOMAINS) {
    const f = `specs/${d}/README.md`, c = read(f);
    if (!c) { fail(`域入口不存在：${f}`); continue; }
    const trows = blockRows(c.split(/\r?\n/), TBL_HEADER);
    if (trows === null) { fail(`${f} 缺五列表头`); continue; }
    if (trows.length === 0) fail(`${f} 五列表无数据行`);
    trows.forEach((l) => {
      const cells = l.split("|").slice(1, -1).map((s) => s.trim());
      if (cells.length !== 5) { fail(`${f} 表行不是 5 列：${l.slice(0, 30)}`); return; }
      if (!cells[0]) fail(`${f} 规则格为空：${l.slice(0, 30)}`);
      const hrefs = [...cells[1].matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
      if (hrefs.length === 0) fail(`${f} 行无正文锚点：${l.slice(0, 30)}`);
      hrefs.forEach((u) => { const e = checkLink(dirname(f), u); if (e) fail(`${f} ${e}`); });
      if (!["已强制", "待落", "已退"].includes(cells[3])) fail(`${f} 状态非三值：${cells[3]}`);
    });
  }
}

// ── P2/AC-A-002: AGENTS/CLAUDE 全部本地链接与锚可达（断链点名文件与锚） ──
// 覆盖上限：只收无空格内联链接（`](...)`）；标题式与引用式链接不在本检查范围，写进审查覆盖限制。
for (const file of ["AGENTS.md", "CLAUDE.md"]) {
  const body = read(file);
  if (!body) continue; // 缺件已在上文报出，这里不重复报
  const localSlugs = headSlugs(body);
  for (const match of body.matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = match[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue; // http/https/mailto 等外链
    if (href.startsWith("#")) {
      if (!localSlugs.includes(collapse(href.slice(1))))
        fail(`ORACLE-AGENTS-LINK ${file} 锚点不可达：${href}`);
      continue;
    }
    const linkError = checkLink(".", href);
    if (linkError) fail(`ORACLE-AGENTS-LINK ${file} ${href}：${linkError}`);
  }
}

// ── P1/T003: GLOSSARY 词条模板、同域重复与锚可达（ORACLE-RULES-TERM） ──
// 必填字段只从 GLOSSARY-FORMAT 的可复制模板读，不在本文件另写一份字段表。
// 旧词清单是模板生效前的词名冻结集：清单内的旧词允许保留旧格式；清单外的任何
// 新词必须带模板锚与全部必填字段。TEMPLATE_TERMS 是本任务实际接入模板、回退到
// 旧格式也必须继续被抓的词；词表 owner 在新词接入模板时同批追加。
const LEGACY_GLOSSARY_TERMS = new Set([
  "任务",
  "普通任务",
  "规划任务",
  "工作区与任务分支",
  "业务仓",
  "开发阶段",
  "build-prd 规划工作流",
  "方向决策",
  "承诺四态",
  "方向假设",
  "fog",
  "决策轴与问题 frontier",
  "非目标与退役",
  "当前材料",
  "交付与收口总纲",
  "post 与 pre/history",
  "产品规格与全局实现设计",
  "Phase",
  "实施 Task",
  "Task 图与实施 frontier",
  "纵切",
  "写集与 owner",
  "可独立交付验收单元",
  "导航游标",
  "决策链",
  "拆并卡",
  "并发",
  "派发与回传合同",
  "限定 pass",
  "对象版本三件套",
  "模块台账",
  "开局调研决策",
  "方向审查顺序偏差",
  "提前细节审查",
  "流程修复",
  "知识图谱",
  "代码图 / 文档图",
  "规范同步",
  "项目规范索引",
  "规范条款 ID",
  "模块文档",
  "锚指纹",
  "AC",
  "PFACT",
  "状态读取",
  "oracle",
  "质量事实与原件",
  "逐 AC 业务效果",
  "真实使用方",
  "同包身份",
  "已验证接上 / 已验证退出",
  "具名未跑",
  "安装态自检",
  "带欠账完成",
  "设计源",
  "设计依据",
  "项目设计规范",
  "项目专业规范",
  "任务功能规格",
  "设计组件",
  "前端组件",
  "设计布局",
  "前端布局",
  "用户任务模式",
  "设计审查",
  "流程端到端验证",
  "业务端到端验收",
  "设计审计",
  "页面审计",
  "受控测试页",
  "四态",
  "证据绑定",
  "回修闭环",
  "规范消费",
  "校准负例",
  "引擎回退",
  "页面层验收",
  "独立审查与三审查点",
  "finding",
  "发现处置与风险承担",
  "内容确认",
  "任务行动授权",
  "Git 授权记录",
  "阶段收口与物理 close",
  "人读交接",
  "业务仓经验文件",
  "可搬运技能、工作流与窄工具",
  "来源权威与真实消费者",
  "机器权威与人读投影",
  "来源三层",
  "vendored 字节"
]);
const TEMPLATE_TERMS = ["状态读取", "质量事实与原件", "捕获输出复用"];
const formatDoc = read("skills/grill-with-docs/GLOSSARY-FORMAT.md");
const glossaryDoc = read("GLOSSARY.md");
if (!formatDoc) fail("GLOSSARY-FORMAT.md 不存在（词条模板缺件）");
else if (!glossaryDoc) fail("GLOSSARY.md 不存在（词条模板与实例都不可读）");
else {
  const formatLines = formatDoc.split(/\r?\n/);
  const templateHeading = formatLines.findIndex((line) => /^### 可复制词条模板/.test(line));
  const templateBlock = [];
  if (templateHeading >= 0) {
    let fenced = false;
    for (const line of formatLines.slice(templateHeading + 1)) {
      if (line.startsWith("```")) {
        if (fenced) break;
        fenced = true;
        continue;
      }
      if (fenced) templateBlock.push(line);
      else if (/^#{2,3} /.test(line)) break;
    }
  }
  const requiredFields = templateBlock
    .map((line) => /^- \*\*(.+?)\*\*：/.exec(line))
    .filter(Boolean)
    .map((match) => match[1].trim());
  if (requiredFields.length === 0) fail("GLOSSARY-FORMAT 的可复制模板没有可判必填字段");

  const glossaryLines = glossaryDoc.split(/\r?\n/);
  const entries = [];
  const declaredAnchors = [];
  let section = "";
  for (let index = 0; index < glossaryLines.length; index += 1) {
    const line = glossaryLines[index];
    const heading = /^### (.+)$/.exec(line);
    if (heading) section = heading[1].trim();
    const anchorMatch = /^<a id="([^"]+)"><\/a>\s*$/.exec(line);
    if (anchorMatch) {
      const next = glossaryLines.slice(index + 1).find((candidate) => candidate.trim()) ?? "";
      declaredAnchors.push({ id: anchorMatch[1], line: index + 1, next });
    }
    const defIndex = anchorMatch ? index + 1 : index;
    const definition = /^\*\*(.+?)\*\*(?:（[^）]*）)?：(.+)$/.exec(glossaryLines[defIndex] ?? "");
    if (!definition) continue;
    const full = definition[1].trim();
    const term = full.replace(/（[^）]*）$/, "").trim();
    const fields = {};
    let end = defIndex + 1;
    for (; end < glossaryLines.length; end += 1) {
      const current = glossaryLines[end];
      if (/^<a id="/.test(current) || /^\*\*.+?\*\*(?:（[^）]*）)?：/.test(current) || /^#{2,3} /.test(current)) break;
      const field = /^- \*\*(.+?)\*\*：(.+)$/.exec(current);
      if (field) fields[field[1].trim()] = field[2].trim();
    }
    entries.push({
      term,
      anchor: anchorMatch ? anchorMatch[1] : null,
      fields,
      section,
      scope: (fields["作用域"] ?? section).split("；")[0].trim(),
      block: glossaryLines.slice(anchorMatch ? index : defIndex, end).join("\n"),
      line: defIndex + 1,
    });
    index = end - 1;
  }

  if (entries.length === 0) fail("GLOSSARY.md 没有可读词条");

  // 重复锚与无主锚按全文所有 <a id> 判，不只看已解析词条。
  const anchorSeen = new Map();
  for (const anchor of declaredAnchors) {
    if (anchorSeen.has(anchor.id)) fail(`ORACLE-RULES-TERM 重复锚：${anchor.id}（${anchorSeen.get(anchor.id)} 与 ${anchor.line}）`);
    else anchorSeen.set(anchor.id, anchor.line);
    if (!/^\*\*(.+?)\*\*(?:（[^）]*）)?：/.test(anchor.next)) fail(`ORACLE-RULES-TERM 无主锚：${anchor.id}（行 ${anchor.line} 后没有词条定义）`);
  }

  // 同域重复：词名相同，且作用域、owner 或旧词所在节相同。改写作用域措辞但保留
  // 同一 owner 的重复词条仍会被点名；跨域同名因 scope/owner/节不同而允许。
  const normalize = (value) => String(value).replace(/[（(][^）)]*[）)]/g, "").replace(/[\s，,。；;：:、·]/g, "").toLowerCase();
  const seen = new Map();
  for (const entry of entries) {
    const keys = [`${entry.term}@scope:${normalize(entry.scope)}`];
    if (entry.fields.owner) keys.push(`${entry.term}@owner:${normalize(entry.fields.owner)}`);
    if (!entry.fields["作用域"] && !entry.fields.owner) keys.push(`${entry.term}@section:${normalize(entry.section)}`);
    for (const key of keys) {
      if (seen.has(key)) fail(`ORACLE-RULES-TERM 同域重复：${entry.term}（${key.split("@")[1]}，行 ${seen.get(key)} 与 ${entry.line}）`);
      else seen.set(key, entry.line);
    }
  }

  // 同页锚按文件自身标题与显式 <a id> 解析。
  const pageAnchors = new Set([
    ...glossaryLines.map((line) => /^#{1,6} (.+)$/.exec(line)).filter(Boolean).map((match) => collapse(githubAnchorSlug(match[1]))),
    ...declaredAnchors.map((anchor) => collapse(anchor.id)),
  ]);
  const inScope = (entry) =>
    Boolean(entry.anchor) || Object.keys(entry.fields).length > 0
    || TEMPLATE_TERMS.includes(entry.term) || !LEGACY_GLOSSARY_TERMS.has(entry.term);
  for (const entry of entries.filter(inScope)) {
    if (!entry.anchor) fail(`ORACLE-RULES-TERM ${entry.term}：缺模板锚（<a id>）`);
    for (const field of requiredFields) {
      if (!(field in entry.fields)) fail(`ORACLE-RULES-TERM ${entry.term}：缺字段「${field}」`);
      else if (!entry.fields[field]) fail(`ORACLE-RULES-TERM ${entry.term}：字段「${field}」为空`);
    }
    for (const match of entry.block.matchAll(/\]\((?:<([^>]+)>|([^)\s]+))\)/g)) {
      const href = (match[1] ?? match[2]).trim();
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
      const [linkPath, anchor = ""] = href.split("#");
      if (!linkPath) {
        if (!/^L\d+(?:-L\d+)?$/.test(anchor) && !pageAnchors.has(collapse(anchor))) fail(`ORACLE-RULES-TERM ${entry.term}：断链 ${href}（同页锚不可达）`);
        continue;
      }
      // 行号锚只跳过锚点比对，目标文件仍须存在且非空。
      const lineAnchor = /^L\d+(?:-L\d+)?$/.test(anchor);
      const gap = lineAnchor ? checkLink(".", linkPath) : checkLink(".", href);
      if (gap) fail(`ORACLE-RULES-TERM ${entry.term}：断链 ${href}（${gap}）`);
    }
  }
}


// ── P1/AC-001: 四种写处齐备；P1 归属文档的链接不得指回源项目或仓库外 ──
const REPO_ROOT = resolve(process.cwd());
const agentsDoc = read("AGENTS.md") ?? "";
const lookupSection = agentsDoc.split("## 从业务问题查模块")[1]?.split("\n## ")[0] ?? "";
for (const site of ["词义", "模块", "项目规范", "专业"]) {
  if (!lookupSection.includes(`**${site}**`)) fail(`ORACLE-RULES-HOME 缺写处「${site}」`);
}
if (!lookupSection.includes("owner") || !lookupSection.includes("退出条件")) fail("ORACLE-RULES-HOME 四种写处缺 owner/退出条件");
for (const file of ["AGENTS.md", "GLOSSARY.md", "skills/grill-with-docs/GLOSSARY-FORMAT.md"]) {
  const body = read(file);
  if (!body) continue;
  for (const match of body.matchAll(/\]\((?:<([^>]+)>|([^)\s]+))\)/g)) {
    const href = (match[1] ?? match[2]).trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("#")) continue;
    const [linkPath] = href.split("#");
    if (!linkPath) continue;
    const target = resolve(dirname(resolve(REPO_ROOT, file)), linkPath);
    const within = relative(REPO_ROOT, target);
    if (isAbsolute(linkPath) || within.startsWith("..") || isAbsolute(within))
      fail(`ORACLE-RULES-HOME 错指源项目/仓库外路径：${file} → ${href}`);
  }
}

// ── P1/AC-002: 索引业务词与「无现行卡」裁决；删词即红，入口直链不能掩盖 ──
const moduleIndexText = read("specs/modules/index.md");
if (!moduleIndexText) fail("ORACLE-RULES-NAV 缺模块索引");
else {
  const indexRows = moduleIndexText.split(/\r?\n/).filter((line) => line.startsWith("| "));
  const statusRow = indexRows.find((line) => line.includes("状态读取")) ?? "";
  if (!statusRow.includes("任务状态")) fail("ORACLE-RULES-NAV 索引缺业务词「任务状态」");
  if (!statusRow.includes("当前无现行卡")) fail("ORACLE-RULES-NAV 状态读取行缺「当前无现行卡」裁决");
  if (!/merged=false/.test(statusRow)) fail("ORACLE-RULES-NAV 状态读取行缺 merged=false");
  const commandRow = indexRows.find((line) => line.includes("run-command")) ?? "";
  if (!commandRow.includes("命令回执")) fail("ORACLE-RULES-NAV 索引缺业务词「命令回执」");
  if (!commandRow.includes("当前无现行卡，仅模块表")) fail("ORACLE-RULES-NAV 命令回执行缺「当前无现行卡，仅模块表」裁决");
  if (!commandRow.includes("../../AGENTS.md#核心模块")) fail("ORACLE-RULES-NAV 命令回执行缺模块表链接");
  const triState = (moduleIndexText.split("## 状态三态")[1] ?? "").split("\n## ")[0];
  if (!triState.includes("归档不是现行")) fail("ORACLE-RULES-NAV 状态三态缺「归档不是现行」");
}

if (errors.length) {
  console.error("结构验收 FAILED：");
  errors.forEach((e) => console.error("  - " + e));
  process.exit(1);
}
console.log(`结构验收 PASS：宪法 ${EXPECTED_ARTICLES} 条 + checklist 锚点全可达 + README 三段 + 文档三件 + GLOSSARY 术语/denylist 合规 + 词条模板/同域重复/锚可达 + 专业规范索引 7 域可达`);
