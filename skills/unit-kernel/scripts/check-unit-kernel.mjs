#!/usr/bin/env node
/**
 * unit-kernel 的可执行检查（ORACLE-UK-*）。
 *
 * 判据来自内核正文与合同测试已经要求的事实：版本同版、条款表可解析、引用件都在
 * bundle 里、锚不悬空、各节形状（十一格 / 七节卡 / 八类影响面 / 四个动作 / 三件 /
 * 最低流程件 / 十参数）不被改坏。它只判这些机械事实，不判规则语义与审查质量。
 *
 * 用法：
 *   node skills/changed/unit-kernel/scripts/check-unit-kernel.mjs [--root <repo>]
 *   node skills/changed/unit-kernel/scripts/check-unit-kernel.mjs --selftest
 *
 * 退出码：0 全过；1 有具名失败；2 用法错误。
 * 失败码：UK-VERSION / UK-CLAUSE / UK-REF / UK-ANCHOR / UK-SHAPE / UK-LAYOUT。
 */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));

const REQUIRED_TOPICS = ["审查周期", "唯一写主", "能定不问", "升版核读者", "发现四态"];
const REQUIRED_ANCHORS = [
  "单元交付三件",
  "四个必做动作",
  "谁写谁判谁签",
  "共享文件写主",
  "单元最低流程件",
  "方案卡人话标准",
  "三段式判据",
  "八类影响面",
  "单元总结卡的权威归口",
  "十一格卡与五段逐包格式的权威归口",
];
const GRID = [
  "一句话结果", "对应需求", "现状缺口", "方案与取舍", "边界", "数据与状态",
  "验收", "风险与回退", "未决", "白话复述", "配套与影响",
];
const CARD_SECTIONS = [
  "问题：这个单元要解决谁的什么问题？",
  "原文：用户原来怎么说？",
  "意图翻译：那句话翻成什么可执行的结果？",
  "方案：选了哪条路，为什么？",
  "审查与修复：抓到了什么，改成了什么？",
  "验收：怎么算成，怎么算不成？",
  "说人话：不打开原件也能复述什么？",
];
const ACTIONS = ["机械自检", "贴卡要点", "同源＋异源两路审", "落正本"];
const STAGES = [
  ["workflows/make-decision/SKILL.md", "make-decision"],
  ["workflows/build-plan/SKILL.md", "build-plan"],
  ["workflows/build-prd/SKILL.md", "build-prd"],
  ["workflows/build-code/SKILL.md", "build-code"],
];
const UNIT_SKILLS = [
  ["skills/decision-maker/SKILL.md", "decision-maker"],
  ["skills/phase-maker/SKILL.md", "phase-maker"],
  ["skills/task-maker/SKILL.md", "task-maker"],
  ["skills/spec-maker/SKILL.md", "spec-maker"],
  ["skills/run-phase/SKILL.md", "run-phase"],
];

function fail(code, message) {
  return { code, message };
}

function readText(path) {
  return readFileSync(path, "utf8");
}

function rows(tableText) {
  return tableText.split("\n").filter((line) => /^\s*\|/.test(line));
}

function cells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function section(text, heading) {
  const start = text.indexOf(`## ${heading}`);
  if (start < 0) return null;
  const rest = text.slice(start + heading.length + 3);
  const end = rest.indexOf("\n## ");
  return end < 0 ? rest : rest.slice(0, end);
}

/** 内部与外部 `#anchor` 的可用形态：显式 id 或标题文本归一化后相等。 */
function anchorsOf(text) {
  const found = new Set();
  for (const match of text.matchAll(/<a id="([^"]+)"><\/a>/g)) found.add(match[1]);
  for (const match of text.matchAll(/^#{1,6}\s+(.*\S)\s*$/gm)) {
    found.add(match[1].trim());
    found.add(match[1].trim().toLowerCase().replace(/[\s:：，,。.、（）()「」【】]/g, "-"));
  }
  return found;
}

function linkTargets(text) {
  const targets = [];
  for (const match of text.matchAll(/`?([\w./-]+\.(?:md|json|mjs|ya?ml))#([\w\u4e00-\u9fff-]+)`?/g)) {
    targets.push({ file: match[1], anchor: match[2] });
  }
  return targets;
}

function checkVersion(skillText, root, includeRepo) {
  const issues = [];
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/m.exec(skillText);
  const frontVersion = frontmatter && /^version:\s*['"]?(v?\d+\.\d+\.\d+)/m.exec(frontmatter[1]);
  const bodyMatch = /内核版本[：:]\s*`?(v?\d+\.\d+\.\d+)/.exec(skillText);
  if (!bodyMatch) {
    issues.push(fail("UK-VERSION", "内核缺机器可读版本：正文需要一行「内核版本：vX.Y.Z」"));
  } else if (frontVersion && frontVersion[1].replace(/^v/, "") !== bodyMatch[1].replace(/^v/, "")) {
    issues.push(fail("UK-VERSION", `frontmatter 版本 ${frontVersion[1]} 与正文内核版本 ${bodyMatch[1]} 不一致`));
  }
  if (!includeRepo || !bodyMatch) return issues;
  const version = bodyMatch[1].replace(/^v/, "");
  for (const [file, stage] of STAGES) {
    const path = join(root, file);
    if (!existsSync(path)) {
      issues.push(fail("UK-VERSION", `${stage} 入口不存在：${file}`));
      continue;
    }
    const entry = /入口版本[：:]\s*`?(v?\d+\.\d+\.\d+)/.exec(readText(path));
    if (!entry) {
      issues.push(fail("UK-VERSION", `${stage} 缺「入口版本：vX.Y.Z」`));
      continue;
    }
    if (entry[1].replace(/^v/, "") !== version) {
      issues.push(fail("UK-VERSION", `${stage} 入口版本 ${entry[1]} 与内核版本 v${version} 不同版`));
    }
  }
  return issues;
}

function checkClauses(skillText) {
  const issues = [];
  const table = section(skillText, "规则条款表");
  if (!table) return [fail("UK-CLAUSE", "缺「规则条款表」节")];
  const lines = rows(table);
  if (!lines.length || cells(lines[0]).join("|") !== "条款号|主题|规则") {
    return [fail("UK-CLAUSE", "条款表表头不是逐字「| 条款号 | 主题 | 规则 |」")];
  }
  const clauses = [];
  for (const line of lines.slice(2)) {
    const [id, topic, rule] = cells(line);
    if (!/^R\d{1,2}$/.test(id ?? "")) {
      issues.push(fail("UK-CLAUSE", `条款号不合形：${id}`));
      continue;
    }
    clauses.push({ id, topic, rule: rule ?? "" });
  }
  const seen = new Set();
  for (const clause of clauses) {
    if (seen.has(clause.id)) issues.push(fail("UK-CLAUSE", `条款号重复：${clause.id}`));
    seen.add(clause.id);
    if (String(clause.rule).length < 8) issues.push(fail("UK-CLAUSE", `条款 ${clause.id} 规则正文过短或缺失`));
  }
  for (const topic of REQUIRED_TOPICS) {
    if (!clauses.some((clause) => clause.topic === topic)) {
      issues.push(fail("UK-CLAUSE", `条款表缺主题「${topic}」`));
    }
  }
  const r6 = clauses.find((clause) => clause.id === "R6");
  if (!r6) issues.push(fail("UK-CLAUSE", "条款表缺 R6"));
  else {
    for (const route of ["复杂路线", "普通路线", "小改动路线"]) {
      if (!r6.rule.includes(route)) issues.push(fail("UK-CLAUSE", `R6 缺路线「${route}」`));
    }
    if (!r6.rule.includes("十一格卡与五段逐包格式的权威归口")) {
      issues.push(fail("UK-CLAUSE", "R6 没有指向逐格定义节"));
    }
  }
  const r2 = clauses.find((clause) => clause.id === "R2");
  if (r2) {
    if (!/设计最多同时\s*5\s*包/.test(r2.rule)) issues.push(fail("UK-CLAUSE", "R2 缺「设计最多同时 5 包」"));
    if (!/开发最多同时\s*3\s*个 Phase/.test(r2.rule)) issues.push(fail("UK-CLAUSE", "R2 缺「开发最多同时 3 个 Phase」"));
  }
  for (const id of ["R10", "R11", "R12", "R13"]) {
    if (!seen.has(id)) issues.push(fail("UK-CLAUSE", `条款表缺 ${id}`));
  }
  return issues;
}

function checkReferences(skillDir, skillText) {
  const issues = [];
  const bundlePath = join(skillDir, "skill-bundle.json");
  if (!existsSync(bundlePath)) return [fail("UK-REF", "缺 skill-bundle.json")];
  let bundle;
  try {
    bundle = JSON.parse(readText(bundlePath));
  } catch (error) {
    return [fail("UK-REF", `skill-bundle.json 不是合法 JSON：${error.message}`)];
  }
  const listed = new Set(Array.isArray(bundle.files) ? bundle.files : []);
  if (!listed.has("SKILL.md")) issues.push(fail("UK-REF", "bundle files 没有列 SKILL.md"));

  const actual = [];
  for (const dir of ["references", "templates", "scripts"]) {
    const absolute = join(skillDir, dir);
    if (!existsSync(absolute) || !statSync(absolute).isDirectory()) continue;
    for (const entry of readdirSync(absolute, { recursive: true })) {
      const rel = `${dir}/${String(entry).split(sep).join("/")}`;
      const full = join(absolute, String(entry));
      if (!statSync(full).isFile()) continue;
      if (/(?:^|\/)[^/]*\.(?:test|spec)\.[^/]+$/.test(rel)) continue;
      actual.push(rel);
    }
  }
  for (const rel of actual) {
    if (!listed.has(rel)) issues.push(fail("UK-REF", `bundle files 没有列随包文件：${rel}`));
  }
  for (const rel of listed) {
    if (!existsSync(join(skillDir, rel))) issues.push(fail("UK-REF", `bundle 列出的 ${rel} 不存在`));
  }
  for (const match of skillText.matchAll(/`?(references\/[\w./-]+\.(?:md|json|mjs))`?/g)) {
    const rel = match[1];
    if (!existsSync(join(skillDir, rel))) issues.push(fail("UK-REF", `正文引用的 ${rel} 不存在`));
    else if (!listed.has(rel)) issues.push(fail("UK-REF", `正文引用的 ${rel} 没有列进 bundle`));
  }
  return issues;
}

function checkAnchors(skillText, skillDir) {
  const issues = [];
  const available = anchorsOf(skillText);
  for (const anchor of REQUIRED_ANCHORS) {
    if (!available.has(anchor)) issues.push(fail("UK-ANCHOR", `缺必需锚「${anchor}」`));
  }
  for (const { file, anchor } of linkTargets(skillText)) {
    if (file.startsWith("references/")) {
      const path = join(skillDir, file);
      if (!existsSync(path)) issues.push(fail("UK-ANCHOR", `${file}#${anchor} 指向不存在的文件`));
      else if (!anchorsOf(readText(path)).has(anchor)) {
        issues.push(fail("UK-ANCHOR", `${file}#${anchor} 是悬空锚`));
      }
    }
  }
  return issues;
}

function checkShape(skillText) {
  const issues = [];
  const gridSection = section(skillText, "十一格卡与五段逐包格式的权威归口");
  if (!gridSection) {
    issues.push(fail("UK-SHAPE", "缺「十一格卡与五段逐包格式的权威归口」节"));
  } else {
    const starts = gridSection.split("\n").filter((line) => /^\|\s*[^|]+\s*\|/.test(line));
    // 只取定义表里出现的前 11 个合法格名，防止把「档」等其它表混进来。
    const gridRows = starts
      .map((line) => cells(line))
      .filter((row) => row.length >= 2 && (GRID.includes(row[0]) || row[0] === "格"));
    if (gridRows[0]?.[0] === "格") gridRows.shift();
    const observed = gridRows.map((row) => row[0]);
    if (observed.length !== GRID.length || observed.some((name, index) => name !== GRID[index])) {
      issues.push(fail("UK-SHAPE", `十一格不是逐字 11 行：${observed.join("、")}`));
    }
  }

  const card = section(skillText, "单元总结卡的权威归口");
  if (!card) {
    issues.push(fail("UK-SHAPE", "缺「单元总结卡的权威归口」节"));
  } else {
    for (const title of CARD_SECTIONS) {
      if (!card.includes(`### ${title}`)) issues.push(fail("UK-SHAPE", `七节卡缺「${title}」`));
    }
  }

  const impact = section(skillText, "八类影响面");
  if (!impact) {
    issues.push(fail("UK-SHAPE", "缺「八类影响面」节"));
  } else {
    const numbers = rows(impact)
      .map((line) => cells(line)[0])
      .filter((cell) => /^\d+$/.test(cell ?? ""));
    if (numbers.length !== 8 || numbers.some((n, i) => Number(n) !== i + 1)) {
      issues.push(fail("UK-SHAPE", `八类影响面不是 1–8 逐类一行：${numbers.join(",")}`));
    }
  }

  const actions = section(skillText, "单元四个必做动作");
  if (!actions) {
    issues.push(fail("UK-SHAPE", "缺「单元四个必做动作」节"));
  } else {
    const names = rows(actions).map((line) => cells(line)[0]);
    for (const action of ACTIONS) {
      if (names.filter((name) => name === action).length !== 1) {
        issues.push(fail("UK-SHAPE", `动作「${action}」不是恰一条表行`));
      }
    }
  }

  const delivery = section(skillText, "单元交付三件");
  if (!delivery) issues.push(fail("UK-SHAPE", "缺「单元交付三件」节"));
  else {
    for (const piece of ["第一件", "第二件", "第三件"]) {
      if (!delivery.includes(piece)) issues.push(fail("UK-SHAPE", `三件缺「${piece}」`));
    }
  }

  const human = section(skillText, "方案卡人话标准");
  if (!human) issues.push(fail("UK-SHAPE", "缺「方案卡人话标准」节"));
  else {
    const numbered = human.split("\n").filter((line) => /^\d+\.\s/.test(line));
    if (numbered.length !== 5) issues.push(fail("UK-SHAPE", `人话标准不是五条：${numbered.length}`));
    for (const token of ["四件", "白话", "未解释内部编号", "不拿读数当方案", "主会话发出前检查", "**正例**", "**反例**"]) {
      if (!human.includes(token)) issues.push(fail("UK-SHAPE", `人话标准缺「${token}」`));
    }
  }

  const minimum = section(skillText, "单元最低流程件");
  if (!minimum) issues.push(fail("UK-SHAPE", "缺「单元最低流程件」节"));
  else {
    const numbered = minimum.split("\n").filter((line) => /^\d+\.\s/.test(line));
    if (numbered.length !== 5) issues.push(fail("UK-SHAPE", `最低流程件不是五项：${numbered.length}`));
    for (const token of ["派发前准备", "完成信号", "双路审", "陌生人首步回放"]) {
      if (!minimum.includes(token)) issues.push(fail("UK-SHAPE", `最低流程件缺「${token}」`));
    }
  }

  const params = section(skillText, "阶段参数十参数表");
  if (!params) issues.push(fail("UK-SHAPE", "缺「阶段参数十参数表」节"));
  else {
    const numbered = params.split("\n").filter((line) => /^\|\s*\d+\s*\|/.test(line));
    if (numbered.length !== 3) issues.push(fail("UK-SHAPE", `十参数表已点名项不是三项：${numbered.length}`));
    if (!params.includes("第 4–10 项")) issues.push(fail("UK-SHAPE", "十参数表没有显式声明第 4–10 项未取得"));
  }

  if (/第 ?[0-9]+ ?问/.test(skillText)) {
    issues.push(fail("UK-SHAPE", "正文出现「第 N 问」编号引用：编号定义不在本文件"));
  }
  return issues;
}

function checkPointers(root) {
  const issues = [];
  for (const [file, name] of UNIT_SKILLS) {
    const path = join(root, file);
    if (!existsSync(path)) {
      issues.push(fail("UK-LAYOUT", `${name} 技能不存在：${file}`));
      continue;
    }
    const text = readText(path);
    if (!text.includes("skills/unit-kernel/SKILL.md#四个必做动作")) {
      issues.push(fail("UK-LAYOUT", `${name} 没有把四个必做动作指到内核`));
    }
    if (!text.includes("skills/unit-kernel/SKILL.md#谁写谁判谁签")) {
      issues.push(fail("UK-LAYOUT", `${name} 没有把谁写谁判口径指到内核一处`));
    }
  }
  return issues;
}

function checkSkill(root, { includeRepo = true } = {}) {
  const skillDir = join(root, "skills", "unit-kernel");
  const issues = [];
  if (!existsSync(join(skillDir, "SKILL.md"))) {
    return [fail("UK-LAYOUT", `缺 ${relative(root, join(skillDir, "SKILL.md"))}`)];
  }
  const skillText = readText(join(skillDir, "SKILL.md"));
  issues.push(...checkVersion(skillText, root, includeRepo));
  issues.push(...checkClauses(skillText));
  issues.push(...checkReferences(skillDir, skillText));
  issues.push(...checkAnchors(skillText, skillDir));
  issues.push(...checkShape(skillText));
  if (includeRepo) issues.push(...checkPointers(root));
  return issues;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write("用法：node check-unit-kernel.mjs [--root <repo>] [--selftest]\n");
    return 0;
  }
  if (args.includes("--selftest")) return selftest();
  const rootIndex = args.indexOf("--root");
  const root = rootIndex >= 0 ? resolve(args[rootIndex + 1] ?? ".") : resolve(SCRIPT_DIR, "..", "..", "..");
  const issues = checkSkill(root, { includeRepo: true });
  if (!issues.length) {
    process.stdout.write(`check-unit-kernel: OK（root=${root}）\n`);
    return 0;
  }
  for (const issue of issues) process.stdout.write(`${issue.code} ${issue.message}\n`);
  process.stdout.write(`check-unit-kernel: ${issues.length} 项失败\n`);
  return 1;
}

function copySkill() {
  const base = mkdtempSync(join(tmpdir(), "unit-kernel-selftest-"));
  const target = join(base, "repo", "skills", "unit-kernel");
  mkdirSync(target, { recursive: true });
  const source = resolve(SCRIPT_DIR, "..");
  for (const entry of readdirSync(source, { recursive: true })) {
    const rel = String(entry);
    const from = join(source, rel);
    if (!statSync(from).isFile()) continue;
    const to = join(target, rel);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, readFileSync(from));
  }
  return { base, target };
}

function mutate(target, code, change) {
  const root = resolve(target, "..", "..");
  const skillFile = join(target, "SKILL.md");
  const original = readText(skillFile);
  const skillText = change.skill ? change.skill(original) : original;
  if (skillText !== original) writeFileSync(skillFile, skillText);
  if (change.bundle) {
    const path = join(target, "skill-bundle.json");
    const bundle = JSON.parse(readText(path));
    change.bundle(bundle);
    writeFileSync(path, `${JSON.stringify(bundle, null, 2)}\n`);
  }
  if (change.file) {
    const path = join(target, change.file);
    if (change.deleteFile) rmSync(path, { force: true });
    else writeFileSync(path, change.content ?? "");
  }
  const issues = checkSkill(root, { includeRepo: false });
  const hit = issues.some((issue) => issue.code === code);
  return { ok: hit, issues };
}

function selftest() {
  const cases = [
    {
      name: "版本不同版",
      code: "UK-VERSION",
      change: { skill: (text) => text.replace(/^---\n/, "---\nversion: 9.9.9\n") },
    },
    {
      name: "条款号重复",
      code: "UK-CLAUSE",
      change: { skill: (text) => text.replace("| R4 |", "| R3 |") },
    },
    {
      name: "必需主题被改名",
      code: "UK-CLAUSE",
      change: { skill: (text) => text.replace("| R1 | 审查周期 |", "| R1 | 审查轮次 |") },
    },
    {
      name: "正文引用不存在的参考件",
      code: "UK-REF",
      change: { skill: (text) => `${text}\n\n见 \`references/missing.md\`。\n` },
    },
    {
      name: "bundle 漏列随包文件",
      code: "UK-REF",
      change: { bundle: (bundle) => { bundle.files = bundle.files.filter((file) => file !== "references/wiring.md"); } },
    },
    {
      name: "出现未登记文件",
      code: "UK-REF",
      change: { file: "references/orphan.md", content: "# orphan\n" },
    },
    {
      name: "必需锚被删",
      code: "UK-ANCHOR",
      change: {
        skill: (text) => text
          .replace("## 方案卡人话标准", "## 卡片人话标准")
          .replace('<a id="方案卡人话标准"></a>', ""),
      },
    },
    {
      name: "十一格格名被改",
      code: "UK-SHAPE",
      change: { skill: (text) => text.replace("| 边界 | 做什么、不做什么；不做的交给谁。 |", "| 范围 | 做什么、不做什么；不做的交给谁。 |") },
    },
    {
      name: "七节卡少一节",
      code: "UK-SHAPE",
      change: { skill: (text) => text.replace("### 原文：用户原来怎么说？", "### 原话：用户原来怎么说？") },
    },
    {
      name: "八类影响面少一类",
      code: "UK-SHAPE",
      change: { skill: (text) => text.replace("| 8 | 跨包与跨阶段依赖 |", "| 八 | 跨包与跨阶段依赖 |") },
    },
    {
      name: "动作名被同义替换",
      code: "UK-SHAPE",
      change: { skill: (text) => text.replace("| 落正本 |", "| 收尾归档 |") },
    },
    {
      name: "R2 在途上限被改回旧口径",
      code: "UK-CLAUSE",
      change: { skill: (text) => text.replace("设计最多同时 5 包", "设计最多同时 3 包") },
    },
  ];
  let red = 0;
  for (const item of cases) {
    const { base, target } = copySkill();
    try {
      const result = mutate(target, item.code, item.change);
      if (result.ok) {
        red += 1;
        process.stdout.write(`selftest OK  ${item.code} ${item.name}\n`);
      } else {
        process.stdout.write(`selftest RED ${item.code} ${item.name}：未按预期失败（${result.issues.map((i) => i.code).join(",") || "无失败"}）\n`);
      }
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  }
  const { base, target } = copySkill();
  let green = false;
  try {
    const issues = checkSkill(resolve(target, "..", ".."), { includeRepo: false });
    green = issues.length === 0;
    if (!green) process.stdout.write(`selftest 干净副本变红：${issues.map((i) => `${i.code} ${i.message}`).join("；")}\n`);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
  process.stdout.write(`check-unit-kernel --selftest：${red}/${cases.length} 坏例红，干净副本${green ? "绿" : "红"}\n`);
  return red === cases.length && green ? 0 : 1;
}

process.exitCode = main();
