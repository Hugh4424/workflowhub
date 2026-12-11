// P2 / AC-P2-01 — ORACLE-P2-INTENT-DISPLAY.
// 第 0 条意图展示可照做：一条需求一个小节、四段各一段、意图翻译第一段、每条带依赖、不用表格。
// 形状判定写在本文件内（正例通过；四列大表、意图排后、缺依赖三种反例各判红），
// 不新增生产检查器。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function clause(text, start, end) {
  const from = text.indexOf(start);
  expect(from, `读不到「${start}」`).toBeGreaterThan(-1);
  const to = text.indexOf(end, from + start.length);
  return text.slice(from, to < 0 ? undefined : to);
}

// 展示记录里一条需求一个小节；这里只读 #### 需求 <序号> 起、到下一个标题止的块。
function demandBlocks(markdown) {
  const blocks = [];
  let current = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^####\s+需求\s+\d+：/u.test(line)) {
      if (current) blocks.push(current);
      current = [];
      continue;
    }
    if (current) {
      if (/^#{2,4}\s/u.test(line)) { blocks.push(current); current = null; continue; }
      current.push(line);
    }
  }
  if (current) blocks.push(current);
  return blocks;
}

function sentences(text) {
  return text.split(/[。！？]/u).map((item) => item.trim()).filter(Boolean);
}

function blockProblems(lines) {
  const problems = [];
  const body = lines.map((line) => line.trim()).filter(Boolean);
  if (body.some((line) => line.startsWith("|"))) problems.push("出现了四列大表");
  const first = body[0] ?? "";
  if (!first.startsWith("> **意图翻译**")) problems.push("意图翻译不在第一段");
  const intentIndex = body.findIndex((line) => line.startsWith("> **意图翻译**"));
  const sourceIndex = body.findIndex((line) => line.startsWith("- 来源："));
  const sentence = body.find((line) => line.startsWith("> **意图翻译**"))?.replace(/^>\s*\*\*意图翻译\*\*[:：]?/u, "") ?? "";
  const count = sentences(sentence).length;
  if (count < 2 || count > 4) problems.push(`意图翻译不是 2–4 句（实为 ${count} 句）`);
  for (const label of ["根本问题", "什么才算真被解决", "理解错的样子", "预期方案"]) {
    if (!body.some((line) => line.startsWith(`- **${label}**`))) problems.push(`缺四件里的「${label}」`);
  }
  if (sourceIndex < 0) problems.push("缺来源行");
  if (intentIndex >= 0 && sourceIndex >= 0 && intentIndex > sourceIndex) problems.push("意图翻译排在来源之后");
  if (!body.some((line) => /^- 来源：`[^`]+[#:][^`]*`$/u.test(line))) problems.push("来源不是可回读的原件路径");
  if (!body.some((line) => /^- 原句：「.+」$/u.test(line))) problems.push("缺原句或原句没有逐字引号");
  const dependency = body.find((line) => line.startsWith("- 依赖："));
  if (!dependency) problems.push("缺依赖行");
  else if (dependency.replace(/^-\s*依赖[:：]/u, "").trim().length === 0) problems.push("依赖行是空的");
  return problems;
}

const DISPLAY_PATH = "quality/evidence/breakdown/<task>-display.md";

function displayProblems(markdown) {
  const problems = [];
  if (!markdown.includes("## 意图翻译（第 0 条）")) problems.push("缺题头「## 意图翻译（第 0 条）」");
  if (markdown.includes("共 ") && /共\s*\d+\s*条/u.test(markdown)) problems.push("组被压缩成「共 N 条」");
  const blocks = demandBlocks(markdown);
  if (blocks.length === 0) problems.push("没有任何「#### 需求 N：」小节");
  blocks.forEach((lines, index) => {
    for (const problem of blockProblems(lines)) problems.push(`第 ${index + 1} 条：${problem}`);
  });
  return problems;
}

const positive = [
  "## 意图翻译（第 0 条）",
  "### 组：R-17 交接包保留完整需求集",
  "#### 需求 13：R-17.1 交接包不压缩完整需求集",
  "> **意图翻译**：交接包要保留全部需求子项，组只作导航。我要逐条看到来源、意图与依赖，而不是几个顶层项。",
  "- **根本问题**：分组被当成压缩，子项在交接时消失。",
  "- **什么才算真被解决**：57 条子项逐条在，每条带来源、意图行锚与依赖。",
  "- **理解错的样子**：以为把组列全就等于需求集全。",
  "- **预期方案**：交接包按组分节，组下列全部子项，一条一行。",
  "- 来源：`quality/evidence/requirements/2026-12-11-requirement-intents.md:196`",
  "- 原句：「交接包保留完整需求集（组＋子项），每条有来源、意图、依赖；不把分组当压缩」",
  "- 依赖：无（排在最前，前置需求不存在）",
  "#### 需求 14：R-17.2 展示不用密集表格",
  "> **意图翻译**：一次展示全部子项时一条一个小节。我要能一眼读完每条，而不是在大表里找行。",
  "- **根本问题**：四列大表把每条压成一行，读不完。",
  "- **什么才算真被解决**：读者能逐条读出意图、来源、原句与依赖。",
  "- **理解错的样子**：以为表格更「紧凑」所以更好读。",
  "- **预期方案**：一条需求一个小节，四段各成一段。",
  "- 来源：`quality/evidence/requirements/2026-12-11-requirement-intents.md:203`",
  "- 原句：「一次展示全部，不用密集表格」",
  "- 依赖：需求 13（先定需求集再定展示形状）",
].join("\n");

describe("ORACLE-P2-INTENT-DISPLAY 第 0 条正文写死可照做的展示形状", () => {
  const skill = read("skills/task-breakdown/SKILL.md");
  const stepZero = clause(skill, "### 第 0 条 逐条翻译与确认", "\n## 意图翻译判据（唯一一处）");

  test("一条需求一个小节、四段各一段、意图翻译第一段、每条带依赖、不用表格", () => {
    expect(stepZero).toContain("一条需求一个小节");
    expect(stepZero).toContain("> **意图翻译**");
    for (const label of ["根本问题", "什么才算真被解决", "理解错的样子", "预期方案"]) {
      expect(stepZero, `块模板缺四件「${label}」`).toContain(`- **${label}**`);
    }
    expect(stepZero).toContain("- 来源：");
    expect(stepZero).toContain("- 原句：");
    expect(stepZero).toContain("- 依赖：");
    expect(stepZero, "缺落盘位置").toContain(DISPLAY_PATH);
    expect(stepZero, "缺读器认的题头").toContain("## 意图翻译（第 0 条）");
    expect(stepZero, "缺「组只作导航」").toContain("组只作导航");
    expect(stepZero, "没有禁止表格").toMatch(/不得用表格/u);
    const intentAt = stepZero.indexOf("> **意图翻译**");
    const sourceAt = stepZero.indexOf("- 来源：");
    const originalAt = stepZero.indexOf("- 原句：");
    const dependencyAt = stepZero.indexOf("- 依赖：");
    expect(intentAt, "块模板没有意图翻译").toBeGreaterThan(-1);
    expect(intentAt, "意图翻译不在来源之前").toBeLessThan(sourceAt);
    expect(sourceAt, "来源不在原句之前").toBeLessThan(originalAt);
    expect(originalAt, "原句不在依赖之前").toBeLessThan(dependencyAt);
  });

  test("展示与确认两步、两条完成信号与四条硬字符串仍在", () => {
    for (const hard of ["一次展示全部需求四行", "逐条确认", "完成信号（两条）", "全部需求的四行齐"]) {
      expect(stepZero, `既有硬字符串丢了：${hard}`).toContain(hard);
    }
    expect(stepZero).toMatch(/用户确认原答/u);
    expect(stepZero).toMatch(/未确认[^。]*不进第 1 条/u);
  });

  test("四段与四行的读法、两种「四种」判失败写在意图翻译节", () => {
    const section = clause(skill, "## 意图翻译判据（唯一一处）", "\n### 第 1 条");
    expect(section).toMatch(/「?四行」?是四个字段，不是四列表/u);
    expect(section).toMatch(/「四段一行」按「一条需求内四段齐全」读/u);
    expect(section).toMatch(/写法四种直接判失败/u);
    expect(section).toMatch(/形状四种直接判失败/u);
    expect(section).toMatch(/四列大表/u);
  });

  test("反例附件补了表格、意图排后、缺依赖三条展示反例", () => {
    const refs = read("skills/task-breakdown/references/拆包第0至9条正反例.md");
    for (const label of ["反例五", "反例六", "反例七"]) expect(refs, `附件缺 ${label}`).toContain(label);
    expect(refs).toMatch(/反例五（四列大表）/u);
    expect(refs).toMatch(/反例六（意图翻译排在最后）/u);
    expect(refs).toMatch(/反例七（缺依赖行）/u);
  });
});

describe("ORACLE-P2-INTENT-DISPLAY 形状判定：正例通过，三条反例各判红", () => {
  test("正例（一条一个小节、四段齐、带依赖、无表格）通过", () => {
    expect(displayProblems(positive)).toEqual([]);
  });

  test("反例一（四列大表）判红并指出表格", () => {
    const table = [
      "## 意图翻译（第 0 条）",
      "#### 需求 13：R-17.1 交接包不压缩完整需求集",
      "| 需求 | 来源 | 原句 | 意图翻译 |",
      "| --- | --- | --- | --- |",
      "| 需求 13 R-17.1 | req.md:196 | 「保留完整需求集」 | 保留全部子项 |",
    ].join("\n");
    const problems = displayProblems(table);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join("；")).toMatch(/四列大表/u);
  });

  test("反例二（意图翻译排在最后）判红并指出意图排后", () => {
    const moved = positive
      .replace("> **意图翻译**：交接包要保留全部需求子项，组只作导航。我要逐条看到来源、意图与依赖，而不是几个顶层项。\n", "")
      .replace("- 依赖：无（排在最前，前置需求不存在）", "- 依赖：无（排在最前，前置需求不存在）\n> **意图翻译**：交接包要保留全部需求子项，组只作导航。我要逐条看到来源、意图与依赖，而不是几个顶层项。");
    const problems = displayProblems(moved);
    expect(problems.join("；")).toMatch(/意图翻译不在第一段|意图翻译排在来源之后/u);
  });

  test("反例三（缺依赖行）判红并指出缺依赖", () => {
    const missing = positive.replace("- 依赖：无（排在最前，前置需求不存在）\n", "");
    const problems = displayProblems(missing);
    expect(problems.join("；")).toMatch(/缺依赖行/u);
  });
});
