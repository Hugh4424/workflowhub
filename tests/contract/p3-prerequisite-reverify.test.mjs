// P3 / AC-P3-002 — ORACLE-P3-PREREQ。
// 只证 stage-close 通用段与任务根逐项复验表的形状；任务 5/6/7 的结论真伪由原件读数背书。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const TASK_ROOT =
  "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206";
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const readTask = (path) => readFileSync(resolve(TASK_ROOT, path), "utf8");

const STAGE_CLOSE = "skills/stage-close/SKILL.md";
const REVERIFY = "quality/evidence/P3/prerequisite-reverify.md";

const GENERIC = [
  "最终报告",
  "独立判词",
  "逐项",
  "真实入口",
  "停该项相关结论",
  "下游失效范围",
  "修复 owner",
];

function genericSection(text) {
  const marker = "**前置任务联合复验（通用段）**";
  const start = text.indexOf(marker);
  expect(start, "stage-close 读不到通用前置复验段").toBeGreaterThan(-1);
  const rest = text.slice(start);
  const end = rest.indexOf("\n\n", marker.length);
  return end < 0 ? rest : rest.slice(0, end);
}

function taskSection(text, id) {
  const start = text.indexOf(`## 任务 ${id}`);
  expect(start, `复验表读不到任务 ${id}`).toBeGreaterThan(-1);
  const end = text.indexOf("\n## ", start + 4);
  return text.slice(start, end < 0 ? undefined : end);
}

function tableRows(section) {
  const lines = section.split(/\r?\n/);
  const header = lines.findIndex((line) => line.includes("报告值") && line.includes("独立判词值"));
  expect(header, "复验表缺「报告值｜独立判词值」表头").toBeGreaterThan(-1);
  const rows = [];
  for (const line of lines.slice(header + 2)) {
    if (!line.startsWith("|")) break;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue;
    rows.push(cells);
  }
  return rows;
}

function unmetRowProblems(row) {
  const problems = [];
  if (row.length !== 8) problems.push(`列数不是 8：${row.length}`);
  const conclusion = row[3];
  if (!["pass", "incomplete", "fail", "unavailable"].includes(conclusion)) {
    problems.push(`结论不是四值之一：${conclusion}`);
  }
  if (conclusion !== "pass") {
    if (!row[6] || row[6] === "—") problems.push("未过项缺下游失效范围");
    if (!row[7] || row[7] === "—") problems.push("未过项缺修复 owner");
  }
  return problems;
}

test("AC-P3-002 stage-close 第 1 节有通用前置联合复验段且不写死名单", () => {
  const section = genericSection(read(STAGE_CLOSE));
  for (const phrase of GENERIC) {
    expect(section, `通用段缺「${phrase}」`).toContain(phrase);
  }
  expect(section, "通用段没写四值").toContain("四值");
  expect(section, "通用段没写不拿其它项通过顶替").toContain("不拿其它项通过顶替");
  expect(
    section,
    "通用段写死了任务 5、6、7 固定名单；名单只能在本任务复验材料里",
  ).not.toMatch(/任务 ?[5-7]/);
});

test("AC-P3-002 本任务复验表：三组齐、逐项八格、未过项有失效范围与 owner", () => {
  const text = readTask(REVERIFY);
  expect(text, "缺任务 1–4 只抽核的口径").toMatch(/任务 1[–-]4[^。\n]*抽核/);

  for (const id of ["5", "6", "7"]) {
    const section = taskSection(text, id);
    const rows = tableRows(section);
    expect(rows.length, `任务 ${id} 逐项表没有数据行`).toBeGreaterThan(0);
    const expected = { 5: 19, 6: 43, 7: 29 }[id];
    expect(rows.length, `任务 ${id} 逐项行数应为 ${expected}（19 AC／18 AC＋25 行／26 AC＋3 成本字段）`)
      .toBe(expected);
    for (const row of rows) {
      expect(unmetRowProblems(row), `任务 ${id} 的未过项没写全：${row.join(" | ")}`).toEqual([]);
    }
    expect(section, `任务 ${id} 缺任务级总结论`).toMatch(/任务级总结论：/);
  }

  expect(taskSection(text, "5"), "任务 5 没记 18/17 算术冲突").toMatch(/18[^\n]*17|17[^\n]*18/);
  expect(taskSection(text, "5"), "任务 5 任务级总结论应为 incomplete").toMatch(
    /任务级总结论：.*incomplete/,
  );
  const t6 = taskSection(text, "6");
  expect(t6, "任务 6 任务级总结论必须为 not_passed").toMatch(/任务级总结论：.*not_passed/);
  expect(t6, "任务 6 缺 AC-GATE-001=fail").toContain("AC-GATE-001");
  const t7 = taskSection(text, "7");
  expect(t7, "任务 7 没记成本三字段").toMatch(/active_minutes[\s\S]*commands[\s\S]*external_wait_minutes/);
  expect(t7, "任务 7 任务级总结论应为 incomplete").toMatch(/任务级总结论：.*incomplete/);
});

test("AC-P3-002 反例夹具：未过项无 owner 被点名", () => {
  const noOwner = unmetRowProblems([
    "AC-X", "pass", "partial", "fail", "review.md:1", "exit 0", "下游 AC-Y 停用", "",
  ]);
  expect(noOwner.join("\n"), "未过项无 owner 没被点名").toMatch(/修复 owner/);
  const noScope = unmetRowProblems([
    "AC-X", "pass", "partial", "incomplete", "review.md:1", "exit 0", "", "任务作者",
  ]);
  expect(noScope.join("\n"), "未过项无下游失效范围没被点名").toMatch(/下游失效范围/);
  expect(unmetRowProblems([
    "AC-X", "pass", "—", "pass", "review.md:1", "exit 0", "—", "—",
  ])).toEqual([]);
});
