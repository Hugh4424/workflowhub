// P6 / AC-P6-004 — ORACLE-P6-MINIMUM-LINE。
// 五项单元最低流程件写在内核一处；task-breakdown 四段是唯一派发准备契约；
// spec-maker 第 5 步完成信号含「下游可开工实证」。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function between(text, start, end) {
  const from = text.indexOf(start);
  expect(from, `读不到「${start}」`).toBeGreaterThan(-1);
  const to = text.indexOf(end, from + start.length);
  expect(to, `读不到「${end}」`).toBeGreaterThan(-1);
  return text.slice(from + start.length, to);
}

test("AC-P6-004 内核五项齐且各指已有正文", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  const section = between(kernel, "## 单元最低流程件", "## 谁写、谁判、谁签");
  for (const item of ["派发前准备", "流程", "完成信号", "双路审", "陌生人首步回放"]) {
    expect(section, `内核最低流程件缺「${item}」`).toContain(item);
  }
  expect(section, "派发前准备没指 task-breakdown 四段").toContain("skills/task-breakdown/SKILL.md#frontmatter-consumption");
  expect(section, "双路审没指四个必做动作").toContain("单元四个必做动作");
  expect(section, "双路审没指三段式判据").toContain("三段式判据");
  expect(section, "双路审没指真实审查入口").toContain("skills/wh-review/SKILL.md#author-review-dispatch");
  expect(section, "完成信号没指 spec-maker 第 5 步").toMatch(/spec-maker 第 5 步/);
  for (const question of ["先改哪个文件与符号", "先跑哪条命令与期望", "卡在哪一句", "够不够开工", "读了哪些卡外文件"]) {
    expect(section, `陌生人回放缺五问之一「${question}」`).toContain(question);
  }
});

test("AC-P6-004 P6 交付面只有三处，其它三支指针交包 7", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  const section = between(kernel, "## 单元最低流程件", "## 谁写、谁判、谁签");
  expect(section, "P6 交付面没写三处").toContain("P6 交付面只有三处");
  expect(section, "没写包 7 接口边界").toMatch(/包 7 的接口/);
  expect(section, "把包 7 接口当成本包通过条件").toMatch(/不作为本包（P6）的通过条件/);
});

test("AC-P6-004 task-breakdown 四段标为唯一派发准备契约并指回内核", () => {
  const text = read("skills/task-breakdown/SKILL.md");
  const section = between(text, "## 前置编排", "<a id=\"stop-conditions\">");
  expect(section, "四段没标唯一派发准备契约").toContain("唯一的「派发准备契约」");
  expect(section, "四段没指回内核最低流程件").toContain("skills/unit-kernel/SKILL.md#单元最低流程件");
});

test("AC-P6-004 spec-maker 第 5 步完成信号含下游可开工实证", () => {
  const text = read("skills/spec-maker/SKILL.md");
  // 正本回 AC-P5-002：第 5 步自己写规格增量并核交付，其后是第 6 步独立 Phase；
  // 完成信号仍要求「下游可开工实证」。
  const step = between(text, "### 5. 写规格增量并核交付（N-035）", "### 6. 独立 Phase");
  expect(step, "第 5 步完成信号缺「下游可开工实证」").toContain("下游可开工实证");
  for (const token of ["首个实现动作", "首条验法", "未定处", "原答留证"]) {
    expect(step, `下游可开工实证缺「${token}」`).toContain(token);
  }
  // 同一位置仍要求逐格可追，即完成信号不止于「文件能打开」。
  expect(step, "第 5 步仍只到文件能打开").toContain("11 格逐格可追");
});
