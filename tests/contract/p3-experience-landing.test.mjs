// P3 / AC-P3-003 — ORACLE-P3-LANDING。
// 只证 stage-reflection 六入口段与本任务经验落点表；不证全部历史经验已归档。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const TASK_ROOT =
  "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206";
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const readTask = (path) => readFileSync(resolve(TASK_ROOT, path), "utf8");

const REFLECTION = "skills/stage-reflection/SKILL.md";
const LANDING = "quality/evidence/P3/experience-landing.md";
const ENTRIES = ["导航", "工具", "检查", "标准", "信息访问", "验证"];

function landingSection(text) {
  const marker = "**经验落六入口（单元复盘收尾）**";
  const start = text.indexOf(marker);
  expect(start, "stage-reflection 读不到六入口段").toBeGreaterThan(-1);
  const rest = text.slice(start);
  const end = rest.indexOf("\n\n", marker.length);
  return end < 0 ? rest : rest.slice(0, end);
}

function tableRows(section) {
  const lines = section.split(/\r?\n/);
  const header = lines.findIndex((line) => line.trim().startsWith("|") && line.includes("入口") && line.includes("下一读者"));
  expect(header, "经验表缺「入口｜下一读者」表头").toBeGreaterThan(-1);
  const rows = [];
  for (const line of lines.slice(header + 2)) {
    if (!line.startsWith("|")) break;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue;
    rows.push(cells);
  }
  return rows;
}

function landingProblems(row) {
  const problems = [];
  const [experience, entry, reader, action] = row;
  if (!experience) problems.push("缺经验");
  for (const token of entry.split("＋")) {
    if (!ENTRIES.includes(token)) problems.push(`入口不在六类：${token}`);
  }
  if (!reader) problems.push("缺下一读者");
  if (!action) problems.push("缺真实动作");
  return problems;
}

test("AC-P3-003 stage-reflection 单元模式有六入口段且不另建台账", () => {
  const section = landingSection(read(REFLECTION));
  for (const entry of ENTRIES) {
    expect(section, `六入口段缺「${entry}」`).toContain(entry);
  }
  expect(section, "缺下一读者").toContain("下一读者");
  expect(section, "缺真实动作").toContain("真实动作");
  expect(section, "缺不另建台账").toContain("不另建台账");
  expect(section, "没写落不下时写具名原因与 owner").toMatch(/具名原因[^。]*owner|owner[^。]*具名原因/);
});

test("AC-P3-003 本任务经验表每条有入口、下一读者、真实动作", () => {
  const rows = tableRows(readTask(LANDING));
  expect(rows.length, "经验表必须 6 条").toBe(6);
  const seen = new Set();
  for (const row of rows) {
    expect(landingProblems(row), `经验行没写全：${row.join(" | ")}`).toEqual([]);
    for (const token of row[1].split("＋")) seen.add(token);
  }
  expect([...seen].sort(), "六类入口没有全部落点").toEqual([...ENTRIES].sort());
});

test("AC-P3-003 反例夹具：新建台账与无下一读者都被点名", () => {
  const ledger = landingProblems(["某经验", "新建台账", "下一读者", "打开"]);
  expect(ledger.join("\n"), "新建台账没被点名").toMatch(/入口不在六类/);
  const noReader = landingProblems(["某经验", "检查", "", "跑测试"]);
  expect(noReader.join("\n"), "无下一读者没被点名").toMatch(/下一读者/);
  expect(landingProblems(["某经验", "检查", "下一读者", "跑 p6-index-designed-set"])).toEqual([]);
});
