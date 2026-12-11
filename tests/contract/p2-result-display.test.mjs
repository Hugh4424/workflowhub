// P2 / AC-P2-02 — ORACLE-P2-RESULT-DISPLAY.
// 方法开头写死两个展示点的顺序；第 9 条① 一次给全包清单、覆盖双向差集、依赖、每包人话卡四样。
// 形状判定写在本文件内：正例通过；只报包名、缺依赖两种反例各判红。不新增生产检查器。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function between(text, start, end) {
  const from = text.indexOf(start);
  expect(from, `读不到「${start}」`).toBeGreaterThan(-1);
  const to = text.indexOf(end, from + start.length);
  return text.slice(from, to < 0 ? undefined : to);
}

const RESULT_HEADING = "## 拆包结果展示（第 9 条）";
const SECTIONS = ["### 包清单", "### 覆盖（双向差集）", "### 依赖", "### 每包人话卡"];

function packageCards(markdown) {
  const blocks = [];
  let current = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^####\s+包\s+\d+：/u.test(line)) {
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

function resultProblems(markdown) {
  const problems = [];
  if (!markdown.includes(RESULT_HEADING)) problems.push("缺「拆包结果展示（第 9 条）」节");
  const intentAt = markdown.indexOf("## 意图翻译（第 0 条）");
  const resultAt = markdown.indexOf(RESULT_HEADING);
  if (intentAt >= 0 && resultAt >= 0 && resultAt < intentAt) problems.push("结果展示排到了意图展示之前（顺序倒置）");
  for (const heading of SECTIONS) if (!markdown.includes(heading)) problems.push(`缺 ${heading}`);
  const sectionSlice = (heading) => {
    const start = markdown.indexOf(heading);
    if (start < 0) return "";
    const tail = markdown.slice(start + heading.length);
    const end = tail.search(/\n###\s/u);
    return end < 0 ? tail : tail.slice(0, end);
  };
  const coverage = sectionSlice("### 覆盖（双向差集）");
  if (!coverage.includes("#### 覆盖表")) problems.push("覆盖节内缺 #### 覆盖表");
  const first = coverage.indexOf("#### 方向一：源 − 覆盖");
  const second = coverage.indexOf("#### 方向二：覆盖 − 源");
  if (first < 0) problems.push("覆盖节内缺 #### 方向一：源 − 覆盖");
  if (second < 0) problems.push("覆盖节内缺 #### 方向二：覆盖 − 源");
  const conclusion = (block, label) => {
    if (!/差集\s*=\s*(?:∅|空)/u.test(block) && !/差集\s*=\s*`?[^\n]*(?:需求|包|R-|FR-|AC-)/u.test(block)) {
      problems.push(`${label}没有「差集 = ∅」或具名差集结论`);
    }
  };
  if (first >= 0 && second > first) conclusion(coverage.slice(first, second), "方向一");
  if (second >= 0) conclusion(coverage.slice(second), "方向二");
  const sectionBody = (heading) => {
    const start = markdown.indexOf(heading);
    if (start < 0) return "";
    const tail = markdown.slice(start + heading.length);
    const end = tail.search(/\n#{2,4}\s/u);
    return end < 0 ? tail : tail.slice(0, end);
  };
  if (!/^\s*[-*]\s+包\s*\d+/mu.test(sectionBody("### 包清单"))) problems.push("包清单没有一行一包的内容");
  if (!/^\s*[-*]\s+/mu.test(sectionBody("### 依赖"))) problems.push("依赖节没有内容");
  const cards = packageCards(markdown);
  if (cards.length === 0) problems.push("缺每包人话卡小节");
  cards.forEach((lines, index) => {
    const body = lines.map((line) => line.trim()).filter(Boolean).join("\n");
    for (const marker of ["①", "②", "③", "④"]) {
      if (!body.includes(marker)) problems.push(`包 ${index + 1} 人话卡缺 ${marker}`);
    }
  });
  return problems;
}

const positive = [
  "# 2026-12-11 展示记录",
  "## 拆包结果展示（第 9 条）",
  "### 包清单",
  "- 包 1：需求发现与交接闸",
  "- 包 2：拆包展示与意图格式",
  "### 覆盖（双向差集）",
  "#### 覆盖表",
  "| 需求 | 覆盖位置 |",
  "| --- | --- |",
  "| R-17.1 | 包 2 |",
  "#### 方向一：源 − 覆盖",
  "差集 = ∅",
  "#### 方向二：覆盖 − 源",
  "差集 = ∅",
  "### 依赖",
  "- 包 2：依赖包 1（先有需求集，再定展示形状）",
  "### 每包人话卡",
  "#### 包 1：需求发现与交接闸",
  "① 解决交接包压掉子项的根本问题。",
  "② 不这么解会继续出现顶层项替代子项。",
  "③ 包含 R-17.1、R-17.4 两条需求。",
  "④ 它们共用同一个问题：需求集被压缩。",
].join("\n");

describe("ORACLE-P2-RESULT-DISPLAY 第 9 条① 写死四样写法", () => {
  const skill = read("skills/task-breakdown/SKILL.md");
  const methodOpen = between(skill, "## 拆包方法", "\n### 第 0 条");
  const stepNine = between(skill, "### 第 9 条 停止条件与方向审", "\n<a id=\"scale-required\">");

  test("方法开头写死两个展示点的顺序，点外不贴", () => {
    expect(methodOpen).toMatch(/第 0 条[^。]*展示[^。]*逐条确认/u);
    expect(methodOpen).toMatch(/第 1[–-]9 条/u);
    expect(methodOpen).toMatch(/第 9 条①/u);
    expect(methodOpen).toMatch(/两个展示点/u);
    expect(methodOpen).toMatch(/之外不贴/u);
    const firstShow = methodOpen.indexOf("第 0 条");
    const middle = methodOpen.indexOf("第 1–9 条");
    const resultShow = methodOpen.indexOf("第 9 条①");
    expect(firstShow, "缺第 0 条展示点").toBeGreaterThan(-1);
    expect(middle, "缺第 1–9 条").toBeGreaterThan(firstShow);
    expect(resultShow, "第 9 条① 展示点不在最后").toBeGreaterThan(middle);
  });

  test("第 9 条① 四样各有写法与落盘节", () => {
    const one = between(stepNine, "① **一次完整展示拆包结果**", "\n② ");
    expect(one).toContain("一次完整展示拆包结果");
    for (const item of ["包清单", "覆盖双向差集", "依赖", "每包人话卡"]) {
      expect(one, `① 缺「${item}」`).toContain(item);
    }
    expect(one).toContain(RESULT_HEADING);
    expect(one).toMatch(/源\s*−\s*覆盖/u);
    expect(one).toMatch(/覆盖\s*−\s*源/u);
    expect(one).toContain("#### 覆盖表");
    expect(one).toContain("#### 方向一：源 − 覆盖");
    expect(one).toContain("#### 方向二：覆盖 − 源");
    expect(one).toMatch(/差集 = ∅/u);
    expect(one, "① 没写只报包名按没展示算").toMatch(/只报包名/u);
  });

  test("②③④ 关键句仍在，既有硬字符串在场", () => {
    for (const hard of ["② **自派方向审并绑快照**", "③ **findings 四态处置**", "④ **停手项与交卡**"]) {
      expect(stepNine, `丢了 ${hard}`).toContain(hard);
    }
    for (const hard of ["自派独立上下文", "sha256", "四态", "停手项与交卡"]) {
      expect(stepNine).toContain(hard);
    }
    expect(stepNine).toMatch(/sha256[^。]*不匹配[^。]*不交|不匹配[^。]*不交/u);
    // 第 9 条②–④ 的正文必须仍按原句出现，P2 不扩写它们。
    expect(stepNine).toContain("读同一版完整拆包包");
    expect(stepNine).toContain("未处置的不得交卡");
    expect(stepNine).toContain("停在方向审，不交每包人话卡");
  });

  test("反例附件补结果展示正反例（只报包名、先送审后展示）", () => {
    const refs = read("skills/task-breakdown/references/拆包第0至9条正反例.md");
    expect(refs).toMatch(/只报包名/u);
    expect(refs).toMatch(/先送审后展示/u);
    expect(refs).toContain("包清单");
    expect(refs).toContain("每包人话卡");
  });
});

describe("ORACLE-P2-RESULT-DISPLAY 形状判定：正例通过，两条反例各判红", () => {
  test("正例（四样齐、双向差集空写 ∅、人话卡 ①–④）通过", () => {
    expect(resultProblems(positive)).toEqual([]);
  });

  test("反例一（只报包名）判红并指出缺覆盖、依赖与人话卡", () => {
    const namesOnly = ["## 拆包结果展示（第 9 条）", "- 包 1：需求发现与交接闸", "- 包 2：拆包展示与意图格式"].join("\n");
    const problems = resultProblems(namesOnly).join("；");
    expect(problems).toMatch(/缺 ### 包清单/u);
    expect(problems).toMatch(/缺 ### 覆盖（双向差集）/u);
    expect(problems).toMatch(/缺 ### 依赖/u);
    expect(problems).toMatch(/缺 ### 每包人话卡/u);
  });

  test("反例二（结果展示排在意图展示之前）判红并指出顺序倒置", () => {
    const swapped = `${positive}\n## 意图翻译（第 0 条）\n\n#### 需求 99：占位\n`;
    const problems = resultProblems(swapped);
    expect(problems.join("；")).toMatch(/顺序倒置/u);
  });

  test("反例三（标题在、内容空）判红并指出空节", () => {
    const empty = positive
      .replace("- 包 1：需求发现与交接闸\n- 包 2：拆包展示与意图格式", "")
      .replace("- 包 2：依赖包 1（先有需求集，再定展示形状）", "");
    const problems = resultProblems(empty).join("；");
    expect(problems).toMatch(/包清单没有一行一包的内容/u);
    expect(problems).toMatch(/依赖节没有内容/u);
  });

  test("反例二（缺依赖节）判红并指出缺依赖", () => {
    const noDependency = positive.replace("### 依赖\n- 包 2：依赖包 1（先有需求集，再定展示形状）\n", "");
    const problems = resultProblems(noDependency);
    expect(problems).toContain("缺 ### 依赖");
  });
});
