// P3 / AC-P3-001 — ORACLE-P3-CARD-EVIDENCE。
// 只证两个技能正文的判据句与两个反例夹具能被点名；真实执行者按新正文跑过归 T004 试点。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

const TASK_ROOT =
  "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206";
const RUN_PHASE = "skills/run-phase/SKILL.md";
const TEMPLATE = "skills/spec-plan/templates/phase-template.md";

function realCardEvidence(id) {
  const dir = resolve(TASK_ROOT, "quality/evidence/P3/card-completion", id);
  const readIf = (name) => {
    try {
      return readFileSync(resolve(dir, name), "utf8").trim();
    } catch {
      return null;
    }
  };
  return { argv: readIf("argv.txt"), cwd: readIf("cwd.txt"), exit: readIf("exit.txt"), stdout: readIf("stdout.txt") };
}

const REQUIRED = [
  "卡完成时",
  "只逐任务核",
  "退出 0",
  "通过判据",
  "argv",
  "cwd",
  "原始输出",
  "不得记 Done",
];

function stepNine(text) {
  const start = text.indexOf("## 第 9 步：处置 findings");
  expect(start, "读不到 run-phase 第 9 步").toBeGreaterThan(-1);
  const end = text.indexOf("\n## ", start + 10);
  return text.slice(start, end < 0 ? undefined : end);
}

function doneField(text) {
  const line = text.split(/\r?\n/).find((item) => item.startsWith("- **Done**:"));
  expect(line, "读不到 Phase 模板的 Done 字段").toBeTruthy();
  return line;
}

// 反例夹具校验器：四件齐、退出 0、原输出满足通过判据才算完成；
// 只有完成自述、缺件或退出非 0 都必须被点名。
function validateCardEvidence(record) {
  const problems = [];
  if (record?.claim === "已完成" || record?.claim === "已跑") {
    problems.push("只有完成自述，没有四件（argv/cwd/退出码/原始输出）不能记 Done");
    return problems;
  }
  for (const field of ["argv", "cwd", "exit", "stdout"]) {
    if (record?.[field] === undefined || record?.[field] === "") {
      problems.push(`缺四件之一：${field}`);
    }
  }
  if (record?.exit !== undefined && Number(record.exit) !== 0) {
    problems.push(`退出非 0（exit=${record.exit}），不得记 Done`);
  }
  if (record?.stdout !== undefined && String(record.stdout).trim() === "") {
    problems.push("原始输出为空，不得记 Done");
  }
  return problems;
}

test("AC-P3-001 run-phase 第 9 步含卡完成四件判据", () => {
  const section = stepNine(read(RUN_PHASE));
  expect(section, "四件判据不在第 9 步").toContain("契约头承接");
  for (const phrase of REQUIRED) {
    expect(section, `第 9 步缺判据句「${phrase}」`).toContain(phrase);
  }
  expect(section, "没写 gate_cmd").toContain("gate_cmd");
  expect(section, "没写 evidence_path").toContain("evidence_path");
  expect(section, "没写补跑标时点与原因").toContain("补跑");
});

test("AC-P3-001 Phase 模板 Done 含卡完成四件判据", () => {
  const done = doneField(read(TEMPLATE));
  for (const phrase of REQUIRED) {
    expect(done, `Done 字段缺判据句「${phrase}」`).toContain(phrase);
  }
  expect(done, "Done 没写 gate_cmd").toContain("gate_cmd");
  expect(done, "Done 没写 evidence_path").toContain("evidence_path");
});

test("AC-P3-001 真实卡四件齐：删 cwd 或 exit 非 0 即被点名", () => {
  for (const id of ["P3/T001", "P3/T002", "P3/T003", "P5/phase-card", "P6/phase-card", "P7/phase-card"]) {
    const problems = validateCardEvidence(realCardEvidence(id));
    expect(problems, `${id} 的真实四件不齐：${problems.join("；")}`).toEqual([]);
  }
});

test("AC-P3-001 反例夹具：只有「已完成」与四件齐但 exit=1 都被点名", () => {
  const onlyDone = validateCardEvidence({ claim: "已完成" });
  expect(onlyDone.join("\n"), "只有完成自述的卡没被点名").toMatch(/完成自述|四件/);

  const exitOne = validateCardEvidence({
    argv: "npx --no-install vitest run tests/contract/example.test.mjs",
    cwd: ROOT,
    exit: 1,
    stdout: "1 failed",
  });
  expect(exitOne.join("\n"), "四件齐但 exit=1 仍被判完成").toMatch(/退出非 0|exit=1/);
  expect(validateCardEvidence({
    argv: "cmd", cwd: ROOT, exit: 0, stdout: "ok",
  }), "正常四件被判失败").toEqual([]);

  const missingCwd = validateCardEvidence({
    argv: "cmd", exit: 0, stdout: "ok",
  });
  expect(missingCwd.join("\n"), "删掉 cwd 没被点名").toMatch(/cwd/);
});
