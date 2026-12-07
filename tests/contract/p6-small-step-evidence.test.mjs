// P6 / AC-P6-006 — ORACLE-P6-SMALL-EVIDENCE。
// small 真实选择下 definition 解析到 small steps.json；ownerRefFor 与 producer
// 的 criterionRef 同值；写入→producer→read→checker 一圈可读；三类破坏非零。
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = "runtime/interface/record-step-evidence.mjs";
const roots = [];
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const SMALL = "workflows/make-decision/flows/small/steps.json";
const NORMAL = "workflows/make-decision/flows/normal/steps.json";
const ROOT_STEPS = "workflows/make-decision/steps.json";
const CRITERIA = "workflows/make-decision/flows/small/SKILL.md#步骤";

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], { cwd: ROOT, encoding: "utf8" });
}

function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "p6-small-evidence-")));
  roots.push(base);
  const task = join(base, "task");
  const mat = join(base, "mat");
  mkdirSync(join(task, "quality/evidence"), { recursive: true });
  mkdirSync(mat, { recursive: true });
  writeFileSync(join(task, "quality/evidence/choice.md"), "用户选择小改动\n");
  const choiceSha = sha(readFileSync(join(task, "quality/evidence/choice.md")));
  writeFileSync(join(mat, "decision-log.md"), [
    "# 决策记录", "", "## 级别与路线", "",
    "- 用户选择：小改动",
    "- 原 ref：quality/evidence/choice.md",
    `- sha256：${choiceSha}`, "",
  ].join("\n"));
  writeFileSync(join(task, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "p6", task_id: "p6-small-evidence",
    baseline_commit: "HEAD", target_repo_root: ROOT, activation_cohort: "post",
  }, null, 2));
  writeFileSync(join(task, "facts.jsonl"), `${JSON.stringify({
    record_kind: "stage", task_id: "p6-small-evidence", stage: "make-decision", source: "fixture",
    created_at: "2026-12-06T00:00:00.000Z", evidence: { value: [], reason: "none" },
    close_action: { value: null, reason: "none" }, handoff: { value: null, reason: "none" },
  })}\n`);
  // Copy the canonical declaration so the producer's method flags are readable.
  writeFileSync(join(mat, "step-consumer-design.md"),
    readFileSync(join(ROOT, "workflows/make-decision/step-consumer-design.md")));
  return { base, task, mat };
}

function claim(task, name, body) {
  const ref = `quality/evidence/${name}.json`;
  writeFileSync(join(task, ref), JSON.stringify({
    task_id: "p6-small-evidence", reader: "fixture", inputs: ["fixture decision log"],
    observation: "read small entry route", conclusion: "completed", limits: [], ...body,
  }, null, 2));
  return ref;
}

function writeArgs(f, ref) {
  return ["--task-path", f.task, "--material-root", f.mat, "--stage", "make-decision", "--step", "1",
    "--phase", "P6", "--ref", ref, "--command", "true", "--exit-code", "0",
    "--failure-signature", "none", "--no-receipt", "--reader-action", "read", "--reader-owner", "fixture", "--json"];
}

test("AC-P6-006 small claim 绑 small 表、ownerRef 与 producer 同值、一圈可读", () => {
  const f = fixture();
  const check = run(["--check", "--task-path", f.task, "--material-root", f.mat, "--stage", "make-decision", "--step", "1", "--phase", "P6", "--json"]);
  expect(check.status, `--check 失败：${check.stderr}`).toBe(0);
  expect(JSON.parse(check.stdout).step_slug, "--check 回落到根表").toBe("entry-route");

  const ref = claim(f.task, "small-step", {
    source: SMALL, step_slug: "entry-route", criteria_ref: CRITERIA,
  });
  const written = run(writeArgs(f, ref));
  expect(written.status, `writer 拒绝了 small claim：${written.stderr}`).toBe(0);
  const result = JSON.parse(written.stdout);
  expect(result.slot).toEqual({ source: SMALL, step_slug: "entry-route" });

  const rows = runFinalChainCheck({ taskPath: f.task, materialRoot: f.mat, workflowRoot: ROOT }).workflow_steps ?? [];
  const row = rows.find((item) => item.source === SMALL && item.step_slug === "entry-route");
  expect(row, "producer 没读到 small 行").toBeTruthy();
  expect(row.owner_ref, "ownerRefFor 与 producer 的 criterionRef 不同值").toBe(CRITERIA);

  const readBack = run(["--check", "--task-path", f.task, "--material-root", f.mat, "--stage", "make-decision", "--step", "1", "--phase", "P6", "--json"]);
  expect(readBack.status).toBe(0);
  const preview = JSON.parse(readBack.stdout);
  expect(preview.step_slug).toBe("entry-route");
  expect(preview.basis.some((entry) => entry.source === SMALL && entry.step_slug === "entry-route"), "checker 读不到刚写的 small 证据").toBe(true);
  // The degraded readback leaves the program subface unmet; that is a named
  // limit of this test, not a fallback to the root table.
  expect(preview.state === "unavailable" || preview.state === "completed").toBe(true);
  expect(preview.gap ?? "", "unavailable 必须点名 program 而非根表回落").not.toMatch(/根表|load-context/);
});

test("AC-P6-006 三类破坏对照非零且 facts 不变", () => {
  const f = fixture();
  const before = readFileSync(join(f.task, "facts.jsonl"));
  const cases = [
    ["root source + small stage", { source: ROOT_STEPS, step_slug: "load-context", criteria_ref: "workflows/make-decision/SKILL.md#方法" }, /不能绑定根表/],
    ["small source + 错 slug", { source: SMALL, step_slug: "not-a-step", criteria_ref: CRITERIA }, /step_slug|不是本步/],
    ["normal 冒 small", { source: NORMAL, step_slug: "module-convergence", criteria_ref: "workflows/make-decision/flows/normal/SKILL.md#步骤" }, /级别未声明为 normal/],
  ];
  for (const [name, body, pattern] of cases) {
    const ref = claim(f.task, `bad-${body.step_slug}`, body);
    const result = run(writeArgs(f, ref));
    expect(result.status, `${name} 破坏对照被接受`).not.toBe(0);
    expect(result.stderr, `${name} 没有具名拒绝`).toMatch(pattern);
  }
  expect(readFileSync(join(f.task, "facts.jsonl")).equals(before), "破坏对照改动了 facts").toBe(true);
});
