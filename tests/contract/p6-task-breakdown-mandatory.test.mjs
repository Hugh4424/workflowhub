// P6 / AC-P6-001/002/003 — ORACLE-P6-MANDATORY、ORACLE-P6-INTENT-DISPLAY、
// ORACLE-P6-BREAKDOWN-DISPLAY。
// 十步每档有「必做」或「简写：<最小产物>」；意图一次展示逐条确认；
// 第 9 条四段含方向审并绑 ref＋sha256。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function section(text, heading, next = "\n### ") {
  const start = text.indexOf(heading);
  expect(start, `读不到「${heading}」`).toBeGreaterThan(-1);
  const tail = text.slice(start + heading.length);
  const end = tail.indexOf(next);
  return tail.slice(0, end < 0 ? undefined : end);
}

function scaleRows(text) {
  const table = section(text, "### 按规模的必做与简写", "\n### 三型拆法与子锚");
  const lines = table.split(/\r?\n/).filter((line) => line.trim().startsWith("|"));
  return lines.map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
}

test("AC-P6-001 十步 × 四档规模表：每格必做或简写、质量项零「可跳过」", () => {
  const text = read("skills/task-breakdown/SKILL.md");
  const rows = scaleRows(text).filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
  expect(rows.length, "规模表必须 10 行数据").toBe(11);
  expect(rows[0], "表头必须逐字是「步骤 | 轻档/小改动 | 普通 | 复杂 | 规划」").toEqual([
    "步骤", "轻档/小改动", "普通", "复杂", "规划",
  ]);
  const tiers = rows.slice(1);
  expect(tiers.map((row) => row.length), "每行必须是 5 格").toEqual(Array(10).fill(5));
  for (const [index, row] of tiers.entries()) {
    expect(row[0], `第 ${index} 行缺步骤名`).toMatch(/^第 [0-9] 条/);
    for (const cell of row.slice(1)) {
      expect(cell, `第 ${index} 行某档格为空`).not.toBe("");
      expect(cell, `第 ${index} 行某档写了跳过`).not.toMatch(/可跳过|不做|按需/);
      expect(cell, `第 ${index} 行某档既非必做也非简写：${cell}`).toMatch(/^(?:必做|简写：.+)$/);
    }
  }
  const fields = new Map([
    [0, "四行"], [1, "八格"], [2, "三态"], [6, "四件"], [8, "双向差集"], [9, "四段"],
  ]);
  for (const [index, token] of fields) {
    expect(tiers[index].join(" "), `第 ${index} 行的简写格没写该步字段「${token}」`).toContain(token);
  }
  const quality = section(text, "### 按规模的必做与简写", "\n### 三型拆法与子锚");
  for (const item of ["意图四件", "存在性最小复现", "消失验收四件", "覆盖双向差集", "方向审"]) {
    expect(quality, `五类质量项缺「${item}」`).toContain(item);
  }
  const allCells = tiers.flatMap((row) => row.slice(1));
  expect(new Set(allCells).size, "全表填同一句不算按规模拆读").toBeGreaterThan(1);
});

test("AC-P6-002 第 0 条：一次展示全部需求四行、逐条确认、两条完成信号", () => {
  const text = read("skills/task-breakdown/SKILL.md");
  const step = section(text, "### 第 0 条 逐条翻译与确认", "\n### 第 1 条");
  expect(step, "缺「一次展示全部需求四行」").toContain("一次展示全部需求四行");
  expect(step, "缺「逐条确认」").toContain("逐条确认");
  expect(step, "缺两条完成信号").toContain("完成信号（两条）");
  expect(step, "完成信号没有展示记录全部行齐").toContain("全部需求的四行齐");
  expect(step, "完成信号没有逐条确认原答或未确认").toMatch(/用户确认原答/);
  expect(step, "未确认仍可进第 1 条").toMatch(/未确认[^。]*不进第 1 条/);
});

test("AC-P6-003 第 9 条四段：一次展示、自派方向审带 ref＋sha256、四态处置、停手与交卡", () => {
  const text = read("skills/task-breakdown/SKILL.md");
  expect(text, "第 9 条没改名").toContain("### 第 9 条 停止条件与方向审");
  const step = section(text, "### 第 9 条 停止条件与方向审", "\n<a id=\"scale-required\">");
  for (const marker of ["①", "②", "③", "④"]) {
    expect(step, `第 9 条缺第 ${marker} 段`).toContain(marker);
  }
  expect(step, "缺一次完整展示拆包结果").toContain("一次完整展示拆包结果");
  expect(step, "方向审没有自派独立上下文").toContain("自派独立上下文");
  expect(step, "原件没绑 ref").toContain("ref");
  expect(step, "原件没绑 sha256").toContain("sha256");
  expect(step, "findings 没有四态处置").toContain("四态");
  expect(step, "缺停手项与交卡").toContain("停手项与交卡");
  expect(step, "sha 不匹配没有停手").toMatch(/sha256[^。]*不匹配[^。]*不交|不匹配[^。]*不交/);
  const orchestration = section(text, "## 前置编排", "\n<a id=\"stop-conditions\">");
  expect(orchestration, "前置编排第 4 段没读方向审 ref").toMatch(/第 9 条产出的方向审 ref/);
  expect(orchestration, "前置编排没写 sha 不匹配即停").toContain("sha 不匹配即停");
});
