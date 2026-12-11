// P2 / AC-P2-03 — ORACLE-P2-HANDOFF-FULLSET.
// 交接包八类内容④ 写死：组只作导航、组下列全部子项、每条一行带来源锚点/意图四件行锚/依赖；
// 把一组写成「共 N 条」按缺第④类记，不转 active。
// 形状判定写在本文件内：正例通过；组压缩、缺依赖两条反例各判红。不新增生产检查器。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function clause(text, heading, next = "\n#### ") {
  const from = text.indexOf(heading);
  expect(from, `读不到「${heading}」`).toBeGreaterThan(-1);
  const to = text.indexOf(next, from + heading.length);
  return text.slice(from, to < 0 ? undefined : to);
}

const itemLines = (markdown) => markdown
  .split(/\r?\n/u)
  .map((line) => line.trim())
  .filter((line) => /^[-*]\s*需求\s*\d+/u.test(line));

function handoffProblems(markdown) {
  const problems = [];
  if (/共\s*\d+\s*条/u.test(markdown)) problems.push("组被写成「共 N 条」而没有逐条列");
  const items = itemLines(markdown);
  if (items.length === 0) problems.push("没有任何逐条子项行");
  items.forEach((line, index) => {
    if (!/来源[:：]\s*`?[^`｜|]+[#:][^`｜|]+`?/u.test(line)) problems.push(`第 ${index + 1} 条缺来源锚点`);
    if (!/意图[:：]\s*`?[^`｜|]+[#:][^`｜|]+`?/u.test(line)) problems.push(`第 ${index + 1} 条缺意图四件行锚`);
    if (!/依赖[:：]\s*\S+/u.test(line)) problems.push(`第 ${index + 1} 条缺依赖`);
  });
  return problems;
}

const positive = [
  "# 需求交接包",
  "### 组：R-17 交接包保留完整需求集（组只作导航）",
  "- 需求 13 R-17.1｜来源：`quality/evidence/requirements/2026-12-11-requirement-intents.md:196`｜意图：`same:199`｜依赖：无（排在最前）",
  "- 需求 14 R-17.2｜来源：`quality/evidence/requirements/2026-12-11-requirement-intents.md:203`｜意图：`same:206`｜依赖：需求 13",
  "- 需求 15 R-17.3｜来源：`quality/evidence/requirements/2026-12-11-requirement-intents.md:210`｜意图：`same:213`｜依赖：需求 14",
].join("\n");

describe("ORACLE-P2-HANDOFF-FULLSET 交接包④ 写死组只作导航与逐条三样", () => {
  const skill = read("workflows/make-decision/SKILL.md");
  const section = clause(skill, "#### 交接包八类内容");

  test("④ 含组导航、逐条来源/意图/依赖与「共 N 条」反例判定", () => {
    expect(section).toContain("组只作导航");
    expect(section).toContain("组下列全部子项");
    expect(section).toContain("来源锚点");
    expect(section).toContain("意图四件所在行锚");
    expect(section).toContain("依赖");
    for (const field of ["｜来源：", "｜意图：", "｜依赖："]) {
      expect(section, `④ 没写行式 ${field}`).toContain(field);
    }
    expect(section).toMatch(/共 N 条/u);
    expect(section).toMatch(/按缺第④类记/u);
    expect(section).toContain("不转 active");
  });

  test("其余七类与 200 行预算仍逐字在场", () => {
    for (const hard of [
      "① 全部用户原话",
      "② 全部有用调研结论",
      "③ 全部已确认决定与答复",
      "⑤ 范围与影响",
      "⑥ 明确排除项",
      "⑦ 歧义清单",
      "⑧ 覆盖双向差集",
      "正文 ≤200 行",
      "缺任一类不转 active",
    ]) {
      expect(section, `八类内容丢了：${hard}`).toContain(hard);
    }
  });

  test("旧的一行写法（④ 后面直接接 ⑤）已被替换", () => {
    expect(section).not.toContain("④ 需求全集与每条意图四件；⑤");
  });
});

describe("ORACLE-P2-HANDOFF-FULLSET 形状判定：正例通过，两条反例各判红", () => {
  test("正例（组标题下逐条、每条三样齐）通过", () => {
    expect(handoffProblems(positive)).toEqual([]);
  });

  test("反例一（把一组写成共 8 条）判红并指出组压缩", () => {
    const compressed = ["# 需求交接包", "### 组：R-17", "本组共 8 条，见下表。"].join("\n");
    const problems = handoffProblems(compressed);
    expect(problems).toContain("组被写成「共 N 条」而没有逐条列");
    expect(problems).toContain("没有任何逐条子项行");
  });

  test("反例二（逐条但缺依赖）判红并指出缺依赖", () => {
    const missing = positive.replace("｜依赖：需求 14", "");
    expect(handoffProblems(missing).join("；")).toMatch(/第 3 条缺依赖/u);
  });
});
