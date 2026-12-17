// P6 / AC-P6-008 — ORACLE-P6-METHOD-FLAGS。
// producer 从安装根 workflowRoot 读 step-consumer-design.md，七步
// method_flags_unknown=false；缺件/重复冲突/非法形状仍 unavailable。
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";
import { captureCommand } from "../../runtime/interface/run-command.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const DECL = "workflows/make-decision/step-consumer-design.md";
const SMALL = "workflows/make-decision/flows/small/steps.json";
const INSTALL_FILES = [
  "workflows/make-decision/steps.json",
  SMALL,
  "workflows/make-decision/flows/small/SKILL.md",
  "workflows/make-decision/skill-deps.yaml",
  DECL,
  "skills/spec-maker/SKILL.md",
];

function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "p6-method-flags-")));
  roots.push(base);
  const task = join(base, "task");
  const mat = join(base, "mat");
  const workflowRoot = join(base, "workflow-root");
  mkdirSync(join(task, "quality/evidence"), { recursive: true });
  mkdirSync(mat, { recursive: true });
  for (const rel of INSTALL_FILES) {
    const target = join(workflowRoot, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, readFileSync(join(ROOT, rel)));
  }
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
  return { task, mat, workflowRoot };
}

const smallRows = (f) => (runFinalChainCheck({ taskPath: f.task, materialRoot: f.mat, workflowRoot: f.workflowRoot }).workflow_steps ?? [])
  .filter((row) => row.source === SMALL);

test("AC-P6-008 安装根声明文件 sha 与仓内一致，七步 flags 可读", () => {
  const f = fixture();
  expect(sha(readFileSync(join(f.workflowRoot, DECL))), "安装根文件与仓内不同字节").toBe(sha(readFileSync(join(ROOT, DECL))));
  const rows = smallRows(f);
  expect(rows.map((row) => row.step_slug), "small 七步没读齐").toEqual([
    "entry-route", "outline-hypothesis", "bounded-research", "convergence",
    "per-phase-pipeline", "reflect-and-handoff", "closeout",
  ]);
  for (const row of rows) {
    expect(row.method_flags_unknown, `${row.step_slug} 方法标志仍未知`).not.toBe(true);
    expect(typeof row.human_required).toBe("boolean");
    expect(typeof row.program_required).toBe("boolean");
  }
});

test("AC-P6-008 缺文件/重复冲突/非法形状仍 unknown", () => {
  const missing = fixture();
  rmSync(join(missing.workflowRoot, DECL));
  for (const row of smallRows(missing)) expect(row.method_flags_unknown, `缺件时 ${row.step_slug} 不应可读`).toBe(true);

  const conflict = fixture();
  const original = readFileSync(join(conflict.workflowRoot, DECL), "utf8");
  const entry = original.split("\n").find((line) => line.includes("`entry-route`") && line.includes("small steps"));
  expect(entry, "取不到 entry-route 声明行").toBeTruthy();
  writeFileSync(join(conflict.workflowRoot, DECL), `${original}\n${entry.replace(/human＋program/, "program")}\n`);
  const conflicted = smallRows(conflict).find((row) => row.step_slug === "entry-route");
  expect(conflicted.method_flags_unknown, "重复冲突时 entry-route 不应可读").toBe(true);

  const malformed = fixture();
  writeFileSync(join(malformed.workflowRoot, DECL),
    "| [small steps:7](<../../workflows/make-decision/flows/small/steps.json#entry-route>) `entry-route` | 无义务声明 | x | y |\n");
  for (const row of smallRows(malformed)) expect(row.method_flags_unknown, `非法形状时 ${row.step_slug} 不应可读`).toBe(true);
});

test("AC-P6-008 伪造 criteria_ref 被拒，合法 criteria_ref 在安装根声明下完成", async () => {
  const f = fixture();
  mkdirSync(join(f.task, "quality/tests"), { recursive: true });
  const capture = await captureCommand({ cwd: ROOT, recordDir: join(f.task, "quality/tests"), slug: "entry-check", argv: [process.execPath, "-e", "process.exit(0)"], timeoutMs: 10000 });
  const receipt = JSON.parse(readFileSync(capture.receipt_ref, "utf8"));
  const humanRef = "quality/evidence/entry-human.json";
  const writeHuman = (criteria_ref) => writeFileSync(join(f.task, humanRef), JSON.stringify({
    task_id: "p6-method-flags", source: SMALL, step_slug: "entry-route",
    reader: "independent reader", inputs: ["decision-log.md"], observation: "small choice verified",
    criteria_ref, conclusion: "completed", limits: [],
  }));
  const bind = (command) => writeFileSync(join(f.task, "facts.jsonl"), [
    JSON.stringify({ record_kind: "stage", task_id: "p6-method-flags", stage: "make-decision", source: "fixture", created_at: "2026-12-06T00:00:00.000Z", evidence: { value: [{ ref: humanRef }, command] } }),
  ].join("\n") + "\n");
  writeHuman("workflows/make-decision/flows/small/SKILL.md#步骤");
  bind({ ref: capture.receipt_ref, receipt_ref: capture.receipt_ref, command: JSON.stringify(receipt.argv), exit_code: 0, source: SMALL, step_slug: "entry-route" });
  const forged = smallRows(f).find((row) => row.step_slug === "entry-route");
  expect(forged.state).not.toBe("completed");
  expect(forged.basis.some((item) => item.evidence_level === "record_ref")).toBe(false);

  writeHuman("workflows/make-decision/flows/small/SKILL.md#step-entry-route");
  const valid = smallRows(f).find((row) => row.step_slug === "entry-route");
  expect(valid.state).toBe("completed");
});

test("AC-P6-008 small 第 1 步与 steps.json 声明同一安装根供件合同", () => {
  const skill = readFileSync(join(ROOT, "workflows/make-decision/flows/small/SKILL.md"), "utf8");
  const start = skill.indexOf('<a id="step-entry-route"></a>');
  const step = skill.slice(start, skill.indexOf("### 2.", start));
  expect(start).toBeGreaterThanOrEqual(0);
  expect(step, "small 第 1 步缺安装根供件说明").toContain("step-consumer-design.md");
  expect(step, "第 1 步仍要求复制进材料根").not.toContain("只复制、不改内容");
  const manifest = JSON.parse(readFileSync(join(ROOT, SMALL), "utf8"));
  expect(manifest.steps.find((item) => item.step_id === 1).observable_result, "steps.json 第 1 步判据锚漂移")
    .toContain("workflows/make-decision/flows/small/SKILL.md#step-entry-route");
});
