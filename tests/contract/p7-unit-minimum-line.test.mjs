// P7 / AC-P7-001、002、003 与 R20 —— ORACLE-P7-DECISION-ONLY、ORACLE-P7-TASK-MIN、ORACLE-P7-HUMAN。
// 只证正文结构：三份单元各有八件落点、五问指针与同一组件名；
// decision-maker 只在复杂路线；task-maker 有陌生人首步回放；
// 五支最终方案卡共用一份人话标准，读数不替代方案。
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

const ITEMS = ["意图门", "收敛", "产物", "双路审", "陌生人首步回放", "机械自检", "落正本", "单元复盘"];
const FIVE = ["先改哪个文件与符号", "先跑哪条命令与期望", "卡在哪一句", "够不够开工", "读了哪些卡外文件"];
const UNITS = [
  "skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md",
  "skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/spec-maker/SKILL.md",
  "skills/run-phase/SKILL.md",
];

function ordered(text, items) {
  const positions = items.map((item) => text.indexOf(`| ${item} |`));
  return positions.every((pos) => pos >= 0) && positions.every((pos, i) => i === 0 || pos > positions[i - 1]);
}

test("AC-P7-001 decision-maker 只在复杂路线，并接内核最低线", () => {
  const text = read("skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md");
  expect(text, "decision-maker 没写「只在复杂路线使用」").toContain("只在复杂路线使用");
  expect(text, "decision-maker 仍写「普通任务和复杂任务都用」").not.toContain("普通任务和复杂任务都用");
  expect(text, "decision-maker 的十一格卡句没有复杂路线限定").toContain("复杂路线十一格卡与十项只由本技能产出");
  expect(text, "decision-maker 仍写「第 11 步双路审」").not.toContain("第 11 步双路审");
  expect(text, "decision-maker 没写同源＋异源两路审").toContain("同源＋异源两路审");
  expect(text.includes("本节只留这一行指针"), "decision-maker 的纯指针句没有清零").toBe(false);
  expect(text, "decision-maker 没写「单元最低流程件落点」").toContain("单元最低流程件落点");
  expect(ordered(text, ITEMS), "decision-maker 八件落点不齐或顺序不对").toBe(true);
  expect(text, "decision-maker 没指内核五问原文").toContain("skills/unit-kernel/SKILL.md#单元最低流程件");
});

test("AC-P7-002 phase-maker 方法正文一处，八件与五问落点齐", () => {
  const text = read("skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md");
  expect(text, "phase-maker 没写方法正文唯一一处").toContain("方法正文的唯一一处");
  for (const marker of ["P7-METHOD-SLICE", "P7-METHOD-READBACK", "P7-METHOD-RADIUS"]) {
    expect(text, `phase-maker 缺标识串 ${marker}`).toContain(marker);
  }
  expect(text, "phase-maker 没写「单元最低流程件落点」").toContain("单元最低流程件落点");
  expect(ordered(text, ITEMS), "phase-maker 八件落点不齐或顺序不对").toBe(true);
  expect(text, "phase-maker 没指内核五问原文").toContain("skills/unit-kernel/SKILL.md#单元最低流程件");
  for (const question of FIVE) expect(text, `phase-maker 首卡回读缺五问之一「${question}」`).toContain(question);
});

test("AC-P7-003 task-maker 八件落点与陌生人首步回放", () => {
  const text = read("skills/task-maker/SKILL.md");
  expect(text, "task-maker 没写「单元最低流程件」指针").toContain("单元最低流程件");
  expect(text, "task-maker 没写「单元最低流程件落点」").toContain("单元最低流程件落点");
  expect(ordered(text, ITEMS), "task-maker 八件落点不齐或顺序不对").toBe(true);
  expect(text, "task-maker 没写「陌生人首步回放」").toContain("陌生人首步回放");
  expect(text, "task-maker 没写五问原答落点").toMatch(/原答落任务证据区/);
  expect(text, "task-maker 的完成信号仍只到「两路审过」").toContain("八件落点逐项可读");
  expect(text, "task-maker 的完成信号没有指向内核最低流程件").toMatch(/完成信号[^。\n]{0,80}单元最低流程件/);
  for (const question of FIVE) expect(text, `task-maker 缺五问之一「${question}」`).toContain(question);
  expect(text, "task-maker 仍有纯指针句").not.toContain("本节只留这一行指针");
});

test("三份单元的八件名同一组同序", () => {
  const sequences = [
    read("skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md"),
    read("skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md"),
    read("skills/task-maker/SKILL.md"),
  ].map((text) => ITEMS.filter((item) => text.includes(`| ${item} |`)).join("|"));
  expect(new Set(sequences).size, "三份单元的八件名单不是同一组").toBe(1);
});

// R20：所有单元最终方案卡统一人话标准；五支只留指针，读数只进证据指针或未验行。
test("R20 内核有方案卡人话标准与主会话发出前检查，含正反例", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  expect(kernel, "内核缺「方案卡人话标准」节").toContain("## 方案卡人话标准");
  expect(kernel, "内核缺锚 #方案卡人话标准").toContain('<a id="方案卡人话标准"></a>');
  for (const phrase of ["四件", "白话", "未解释内部编号", "不拿读数当方案", "主会话发出前检查", "退回"]) {
    expect(kernel, `内核人话标准缺「${phrase}」`).toContain(phrase);
  }
  expect(kernel, "内核人话标准缺正例").toContain("**正例**");
  expect(kernel, "内核人话标准缺反例").toContain("**反例**");
  const negative = kernel.slice(kernel.indexOf("**反例**"), kernel.indexOf("**反例**") + 160);
  expect(negative, "反例没有演示拿读数当方案").toMatch(/读数|passed|exit|grep/);
  expect(kernel, "内核四个必做动作仍把读数当完成条件").not.toContain("读数带命令");
  expect(kernel, "内核贴卡要点没有写读数只进证据指针或未验行").toContain("读数只进证据指针或未验行");
});

test("R20 五支只留指针，spec-maker 的矛盾句已删", () => {
  for (const file of UNITS) {
    expect(read(file), `${file} 没指向 #方案卡人话标准`).toContain("skills/unit-kernel/SKILL.md#方案卡人话标准");
  }
  const spec = read("skills/spec-maker/SKILL.md");
  expect(spec, "spec-maker 第 10 步仍有「读数带命令」").not.toContain("读数带命令");
  expect(spec, "spec-maker 第 10 步没有写读数只进证据指针或未验行").toContain("读数只进证据指针或未验行");
  expect(spec, "spec-maker 第 10 步仍把读数当完成信号").not.toMatch(/完成信号[^。]{0,80}读数带命令/);
});
