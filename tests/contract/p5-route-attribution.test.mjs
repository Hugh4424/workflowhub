// P5 / AC-P5-001、AC-P5-003、AC-P5-004、AC-P5-009 —— ORACLE-P5-ROUTE。
// 「谁产出十一格卡」只在内核 R6 定义一次；其余站点只留按路线的指针。
// 本条读六份正文的真实字节、spec 的逐格映射表与复杂路线派发句，不读摘要。
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => {
  let text = readFileSync(resolve(ROOT, path), "utf8");
  if (path.endsWith("/SKILL.md")) {
    const refs = resolve(ROOT, path, "..", "references");
    if (existsSync(refs)) {
      for (const f of readdirSync(refs)) {
        if (f.endsWith(".md")) text += "\n" + readFileSync(resolve(refs, f), "utf8");
      }
    }
  }
  return text;
};

const CARRIERS = [
  "skills/unit-kernel/SKILL.md",
  "skills/spec-maker/SKILL.md",
  "skills/phase-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/run-phase/SKILL.md",
  "skills/spec-task/SKILL.md",
];
const UNCONDITIONAL = [/十一格卡只归 decision-maker/, /十一格卡与十项只由 decision-maker/, /本技能不写/];

test("AC-P5-001 R6 含四条路线行，十一格归属只在这一条判据里", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  const r6 = kernel.split("\n").find((line) => line.startsWith("| R6 |"));
  expect(r6, "unit-kernel 条款表读不到 R6").toBeTruthy();
  for (const route of ["复杂路线", "普通路线", "小改动路线"]) {
    expect(r6, `R6 缺「${route}」这一行`).toContain(route);
  }
  expect(r6, "R6 没有写其它单元不产十一格").toMatch(/其它单元|其余单元/);
  expect(r6, "R6 没有写复杂路线不派 spec-maker").toContain("不派 spec-maker");
  expect(r6, "R6 没有写普通路线由 spec-maker 产出").toMatch(/普通路线由 spec-maker/);
  expect(r6, "R6 没有写小改动直做").toMatch(/小改动路线[^。]*spec-maker/);
  expect(r6, "R6 没有指向逐格定义节").toContain("十一格卡与五段逐包格式的权威归口");
});

test("AC-P5-001 九个站点无条件旧句零残留，每个载体都按 R6 指名", () => {
  for (const file of CARRIERS) {
    const text = read(file);
    for (const pattern of UNCONDITIONAL) {
      expect(text, `${file} 仍有旧无条件句 ${pattern}`).not.toMatch(pattern);
    }
    expect(text, `${file} 没有指向内核 R6 的路线判据`).toMatch(/内核 R6/);
    expect(text, `${file} 仍有 AC-P5-001 宽口径旧句`).not.toMatch(/只归 decision-maker|只由 decision-maker|本技能不写/);
  }
});

test("AC-P5-002 普通路线自收敛、同一实例自写规格，不再派专职写者", () => {
  const spec = read("skills/spec-maker/SKILL.md");
  const normal = read("workflows/make-decision/flows/normal/SKILL.md");
  expect(spec).not.toContain("专职 spec 写者");
  expect(normal).not.toContain("专职 spec 写者");
  // 宽口径：不只「专职 spec 写者」，任何「专职…写者」的同义派发句都不得残留。
  expect(spec, "spec-maker 仍有专职写者同义句").not.toMatch(/专职[^\n]{0,8}写者/);
  expect(normal, "normal 仍有专职写者同义句").not.toMatch(/专职[^\n]{0,8}写者/);
  expect(spec, "spec-maker 第 5 步没有写本实例自己写规格").toMatch(/本实例[^。]{0,40}写规格增量/);
  expect(normal, "普通路线第 4 步没有写 spec-maker 自己收敛").toMatch(/第 4 步[^。]*spec-maker[^。]*自己收敛|自己收敛出完整十一格卡/);
  expect(normal, "普通路线第 4 步没有写拆包完成后逐包派").toMatch(/拆包（task-breakdown）完成后逐包派/);
  expect(normal, "普通路线第 5 步没有写同一实例自写").toMatch(/同一实例[^。]*自己写|由它续写/);
  expect(normal, "普通路线第 5 步仍写两层派发").not.toMatch(/两层不是一个人/);
});

test("AC-P5-004 十一格逐格转 FR/AC：收敛要求映射，规格含 11 行有 FR/AC", () => {
  const specMaker = read("skills/spec-maker/SKILL.md");
  expect(specMaker, "收敛步骤没有要求格→FR→AC 映射表").toMatch(/格→FR→AC/);
  expect(specMaker, "收敛步骤没有写 11 格每格一行").toMatch(/11 格每格至少一行/);

  // 2026-12-14：旧任务材料已移入 `specs/archive/`，路径前缀随归档更新，断言不变。
  const spec = read("specs/archive/delivery-quality-closeout-20261206/spec.md");
  const lines = spec.split("\n");
  const start = lines.findIndex((line) => line.startsWith("| 格 | FR | AC | 转换 |"));
  expect(start, "spec.md 读不到十一格映射表表头").toBeGreaterThan(-1);
  const rows = [];
  for (let index = start + 2; index < lines.length; index += 1) {
    if (!lines[index].startsWith("|")) break;
    rows.push(lines[index].split("|").slice(1, -1).map((cell) => cell.trim()));
  }
  expect(rows.length, `映射表只有 ${rows.length} 行，不是 11 行`).toBe(11);
  const GRID = [
    "一句话结果", "对应需求", "现状缺口", "方案与取舍", "边界", "数据与状态",
    "验收", "风险与回退", "未决", "白话复述", "配套与影响",
  ];
  expect(rows.map((row) => row[0]), "映射表的格名不是十一格各一次、按原序").toEqual(GRID);
  // 编号必须真实存在：重复一格、漏一格、填不存在的编号都不能靠「11 行非空」过关。
  const definedFr = new Set([...spec.matchAll(/\*\*(FR-P5-\d{3})\*\*/g)].map((hit) => hit[1]));
  const definedAc = new Set([...spec.matchAll(/\| (AC-P5-\d{3}) /g)].map((hit) => hit[1]));
  for (const [name, fr, ac] of rows.map((row) => [row[0], row[1], row[2]])) {
    // 「验收」格写「全部 AC」是验收表自指，仍算有 FR/AC；其余编号必须能在规格里找到定义。
    const frIds = fr === "全部 AC" ? [] : [...fr.matchAll(/FR-P5-\d{3}/g)].map((hit) => hit[0]);
    const acIds = ac === "全部 AC" ? [] : [...ac.matchAll(/AC-P5-\d{3}/g)].map((hit) => hit[0]);
    expect(frIds.length + (fr === "全部 AC" ? 1 : 0), `映射行「${name}」没有 FR`).toBeGreaterThan(0);
    expect(acIds.length + (ac === "全部 AC" ? 1 : 0), `映射行「${name}」没有 AC`).toBeGreaterThan(0);
    for (const id of frIds) expect(definedFr.has(id), `映射行「${name}」引用了未定义的 ${id}`).toBe(true);
    for (const id of acIds) expect(definedAc.has(id), `映射行「${name}」引用了未定义的 ${id}`).toBe(true);
  }
});

test("AC-P5-003 小改动直做：由 spec-maker 从收敛做到规格与 Phase，无上游卡分支", () => {
  const spec = read("skills/spec-maker/SKILL.md");
  expect(spec, "spec-maker 没写「小改动直做」规则").toContain("小改动直做");
  expect(spec, "spec-maker 仍出现「上游卡」分支").not.toContain("上游卡");
  expect(spec, "spec-maker 没写不派 decision-maker").toMatch(/小改动[^。]{0,40}不派 decision-maker/);
  expect(spec, "spec-maker 的路线声明没有收窄到普通与小改动").toMatch(/只服务普通路线与小改动路线/);
  expect(spec, "spec-maker 仍声明服务复杂路线").not.toMatch(/服务[^。]{0,10}复杂/);
});

test("AC-P5-009 复杂路线不派 spec-maker：收敛归 decision-maker，规格与 Phase 归 phase-maker", () => {
  // 2026-12-14 转正后：路线与执行单元的对应写在 make-decision 的「派谁，什么时候派？」派发表，
  // 不再有单句「不派 spec-maker」。按表的行断同一件事：spec-maker 行只覆盖普通与小改动，
  // 复杂行派 decision-maker，Phase 由 build-plan 派 phase-maker。
  const route = read("workflows/make-decision/SKILL.md");
  const rows = route.split("\n").filter((line) => line.startsWith("|"));
  const specMakerRow = rows.find((line) => line.startsWith("| 一份独立 Phase |"));
  expect(specMakerRow, "make-decision 派发表没有「一份独立 Phase」行").toBeTruthy();
  expect(specMakerRow, "spec-maker 的调用时机没有收窄到普通与小改动").toMatch(/普通、小改动/);
  expect(specMakerRow, "spec-maker 行没点名 spec-maker").toContain("spec-maker");
  const complexRows = rows.filter((line) => line.includes("复杂"));
  expect(complexRows.length, "派发表没有复杂路线行").toBeGreaterThan(0);
  for (const row of complexRows) {
    expect(row, `复杂路线行仍派 spec-maker：${row}`).not.toContain("spec-maker");
  }
  expect(route, "复杂路线没写收敛归 decision-maker").toMatch(/复杂[^\n]*decision-maker/);
  expect(route, "复杂路线没写 Phase 归 phase-maker").toMatch(/phase-maker/);
  expect(route, "复杂路线没写规格与 Phase 归 build-plan").toMatch(/build-plan/);

  const buildPlan = read("workflows/build-plan/SKILL.md");
  expect(buildPlan, "build-plan 的 Phase 作者不是 phase-maker").toMatch(/phase-maker/);
  const spec = read("skills/spec-maker/SKILL.md");
  expect(spec, "spec-maker 的路线声明没有排除复杂路线").toMatch(/只服务普通路线与小改动路线/);
});
