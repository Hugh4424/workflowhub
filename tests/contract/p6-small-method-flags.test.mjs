// P6 / AC-P6-008 — ORACLE-P6-METHOD-FLAGS。
// small 第 1 步把 step-consumer-design.md 原字节复制进材料根；producer 七步
// method_flags_unknown=false；缺件/重复冲突/非法形状仍 unavailable。
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const DECL = "workflows/make-decision/step-consumer-design.md";
const SMALL = "workflows/make-decision/flows/small/steps.json";

function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "p6-method-flags-")));
  roots.push(base);
  const task = join(base, "task");
  const mat = join(base, "mat");
  mkdirSync(join(task, "quality/evidence"), { recursive: true });
  mkdirSync(mat, { recursive: true });
  writeFileSync(join(task, "quality/evidence/choice.md"), "用户选择小改动\n");
  writeFileSync(join(mat, "decision-log.md"), [
    "# 决策记录", "", "## 级别与路线", "",
    "- 用户选择：小改动",
    "- 原 ref：quality/evidence/choice.md",
    `- sha256：${sha(readFileSync(join(task, "quality/evidence/choice.md")))}`, "",
  ].join("\n"));
  writeFileSync(join(task, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "p6", task_id: "p6-method-flags",
    baseline_commit: "HEAD", target_repo_root: ROOT, activation_cohort: "post",
  }, null, 2));
  writeFileSync(join(task, "facts.jsonl"), `${JSON.stringify({
    record_kind: "stage", task_id: "p6-method-flags", stage: "make-decision", source: "fixture",
    created_at: "2026-12-06T00:00:00.000Z", evidence: { value: [], reason: "none" },
    close_action: { value: null, reason: "none" }, handoff: { value: null, reason: "none" },
  })}\n`);
  return { task, mat };
}

const smallRows = (f) => (runFinalChainCheck({ taskPath: f.task, materialRoot: f.mat, workflowRoot: ROOT }).workflow_steps ?? [])
  .filter((row) => row.source === SMALL);

test("AC-P6-008 材料根文件 sha 与根一致，七步 flags 可读", () => {
  const f = fixture();
  writeFileSync(join(f.mat, "step-consumer-design.md"), readFileSync(join(ROOT, DECL)));
  expect(sha(readFileSync(join(f.mat, "step-consumer-design.md"))), "材料根文件与根不同字节").toBe(sha(readFileSync(join(ROOT, DECL))));
  const rows = smallRows(f);
  expect(rows.map((row) => row.step_slug), "small 七步没读齐").toEqual([
    "entry-route", "outline-hypothesis", "bounded-research", "convergence",
    "per-phase-pipeline", "reflect-and-handoff", "closeout",
  ]);
  for (const row of rows) {
    // The producer omits the flag when the declaration is readable; only the
    // unknown branch sets it to true. Assert the readable shape, not a new key.
    expect(row.method_flags_unknown, `${row.step_slug} 方法标志仍未知`).not.toBe(true);
    expect(typeof row.human_required).toBe("boolean");
    expect(typeof row.program_required).toBe("boolean");
  }
});

test("AC-P6-008 缺文件/重复冲突/非法形状仍 unknown", () => {
  const missing = fixture();
  for (const row of smallRows(missing)) expect(row.method_flags_unknown, `缺件时 ${row.step_slug} 不应可读`).toBe(true);

  const conflict = fixture();
  const original = readFileSync(join(ROOT, DECL), "utf8");
  const entry = original.split("\n").find((line) => line.includes("`entry-route`") && line.includes("small steps:7"));
  expect(entry, "取不到 entry-route 声明行").toBeTruthy();
  writeFileSync(join(conflict.mat, "step-consumer-design.md"), `${original}\n${entry.replace(/human＋program/, "program")}\n`);
  const conflicted = smallRows(conflict).find((row) => row.step_slug === "entry-route");
  expect(conflicted.method_flags_unknown, "重复冲突时 entry-route 不应可读").toBe(true);

  const malformed = fixture();
  writeFileSync(join(malformed.mat, "step-consumer-design.md"),
    "| [small steps:7](<../../workflows/make-decision/flows/small/steps.json#entry-route>) `entry-route` | 无义务声明 | x | y |\n");
  for (const row of smallRows(malformed)) expect(row.method_flags_unknown, `非法形状时 ${row.step_slug} 不应可读`).toBe(true);
});

test("AC-P6-008 small 第 1 步与 steps.json 声明同一供件动作", () => {
  const skill = readFileSync(join(ROOT, "workflows/make-decision/flows/small/SKILL.md"), "utf8");
  const step = skill.slice(skill.indexOf("### 1. `entry-route`"), skill.indexOf("### 2. `outline-hypothesis`"));
  expect(step, "small 第 1 步缺供件动作").toContain("step-consumer-design.md");
  expect(step, "没有写只复制不改内容").toContain("只复制、不改内容");
  const manifest = JSON.parse(readFileSync(join(ROOT, "workflows/make-decision/flows/small/steps.json"), "utf8"));
  expect(manifest.steps.find((item) => item.step_id === 1).observable_result, "steps.json 第 1 步没写供件动作")
    .toContain("step-consumer-design.md");
});
