// P5 / AC-P5-007 —— ORACLE-P5-MERGE-STEPS。
// 第 9、10 步合并为第 10 步「索引行与交卡」：同时交索引行与 -chat-card.md 卡草稿，
// 卡按内核 R10 写四件 + 3–5 句白话复述；全文 11 步，旧「12 步」与「5–8 条要点」零残留。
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

function steps() {
  return [...read("skills/spec-maker/SKILL.md").matchAll(/^### (\d+)\. (.+)$/gm)].map((hit) => ({
    ordinal: Number(hit[1]),
    title: hit[2],
  }));
}

function stepBody(ordinal) {
  const text = read("skills/spec-maker/SKILL.md");
  const start = text.indexOf(`### ${ordinal}. `);
  const next = text.indexOf(`### ${ordinal + 1}. `, start + 1);
  return text.slice(start, next > start ? next : text.indexOf("## 一步做完往哪走", start));
}

test("AC-P5-007 恰 11 个编号步，节标题与步号一起改，旧 12 步引用零残留", () => {
  const list = steps();
  expect(list.map((step) => step.ordinal), "步骤编号不是 1..11 连号").toEqual(
    Array.from({ length: 11 }, (_, index) => index + 1),
  );
  const text = read("skills/spec-maker/SKILL.md");
  expect(text, "节标题仍是「12 步」").not.toContain("普通包怎样走完 12 步");
  expect(text, "spec-maker 全文仍出现「12 步」").not.toContain("12 步");
  expect(text, "仍出现旧第 11、12 步交叉引用").not.toMatch(/第 11、12 步|第 12 步/);
});

test("AC-P5-007 第 10 步同时交索引行与 -chat-card.md 卡草稿", () => {
  const list = steps();
  expect(list[9].title, "第 10 步标题不是「索引行与交卡」").toContain("索引行与交卡");
  const body = stepBody(10);
  expect(body, "第 10 步没有交索引行").toContain("index.md");
  expect(body, "第 10 步没有交卡草稿").toContain("-chat-card.md");
  expect(body, "第 10 步没有写卡由主会话收口后贴").toMatch(/主会话[^。]*贴/);
});

test("AC-P5-007 卡草稿按 R10 写四件 + 3–5 句白话复述，不再只写 5–8 条要点", () => {
  const body = stepBody(10);
  for (const piece of ["方案与取舍", "代价", "不做什么", "验收"]) {
    expect(body, `卡面四件缺「${piece}」`).toContain(piece);
  }
  expect(body, "白话复述不是 3–5 句").toMatch(/3–5 句白话复述/);
  expect(body, "白话复述缺「改什么／为什么／怎么算成／什么算失败／还有什么没定」").toMatch(
    /改什么、为什么、怎么算成、什么算失败、还有什么没定/,
  );
  // 2026-12-14 转正后：卡面不再写审查原件（卡上不出现内部编号与机器字段）；
  // 两路原件的路径只入内部回件。provenance 要求换位置断言，仍要求两路原件可追。
  expect(body, "第 10 步没有交代两路审查原件的去向").toContain("两路原件");
  expect(body, "两路原件没有落到内部回件").toContain("内部回件");
  expect(body, "第 10 步仍把读数当方案").not.toMatch(/验证读数（命令与数字）[^。]*交了什么/);
});

test("AC-P5-007 派发入口不再出现 12 步；内核贴卡要点与 R10 人话卡同一形状", () => {
  const normal = read("workflows/make-decision/flows/normal/SKILL.md");
  expect(normal, "普通路线派发入口仍写 12 步").not.toContain("12 步");
  // 2026-12-14 转正后：步数只在包作者正文里声明一次，普通路线入口只留单元指针，
  // 故「11 步」的断言改为断入口指到的那份单元正文仍写 11 步。
  expect(normal, "普通路线派发入口没把包作者指到 spec-maker 正文").toContain("skills/spec-maker/SKILL.md#ordinary-package-work");
  expect(read("skills/spec-maker/SKILL.md"), "包作者正文的步骤标题不是 11 步").toContain("普通包怎样走完 11 步");
  const kernel = read("skills/unit-kernel/SKILL.md");
  const row = kernel.split("\n").find((line) => line.startsWith("| 贴卡要点 |"));
  expect(row, "内核读不到「贴卡要点」行").toBeTruthy();
  expect(row, "内核贴卡要点仍只写 5–8 条要点").not.toContain("5–8 条要点");
  for (const piece of ["方案与取舍", "代价", "不做什么", "验收", "3–5 句白话复述"]) {
    expect(row, `内核贴卡要点缺「${piece}」`).toContain(piece);
  }
});
