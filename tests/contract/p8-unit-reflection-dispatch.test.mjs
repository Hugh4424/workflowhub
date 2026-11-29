// P8/T023 (second file) — ORACLE-P8-CONSUMER-INPUT / unit reflection & dispatch id.
// A dispatch with a real earlier unit must carry that unit's reflection into the
// brief; hiding it is a missing input. Every role dispatch also leaves its own
// dispatch_id and an execution-time observed_at, not a hand-written count.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { realpathSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "skills/decision-maker/scripts/dispatch.mjs");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, `${body}\n`);
}

function fixture({ unit = "上单元：问题=派发漏复盘；实际改了什么=加必读；怎么证明=brief 有该节。" } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-unit-"));
  roots.push(root);
  mkdirSync(join(root, "out"), { recursive: true });
  write(root, "upstream.md", `dispatch_id: dispatch-prev\nobserved_at: ${new Date().toISOString()}\nbody`);
  write(root, "spec.md", "# spec\n\n## x\n\nbody\n");
  write(root, "qa.json", JSON.stringify({ batch_id: "b1", rows: [{ question: "q", type: "取舍", status: "答", answer: "a", landing: "spec.md#x" }] }, null, 2));
  write(root, "reflection.md", "# 复盘\n上一批：只问了一题。");
  if (unit) write(root, "unit.md", `# 单元复盘\n\n- ${unit}`);
  write(root, "consumption.md", "# 六列\n六列都读到了。");
  write(root, "phase.md", ["# Phase", "", "## 派发预算", "", "- soft_min: 20", "- hard_min: 40", "- source: provisional", "", "## 七步", "", "1. a", "2. b", "3. c", "4. d", "5. e", "6. f", "7. g"].join("\n"));
  write(root, "context.json", JSON.stringify({
    schema_version: "2",
    name: "unit reflection fixture",
    goal: "上一单元复盘进 brief",
    requirements: [{ source: "skills/backend-testing/SKILL.md#自动作业与对外传输", intent: "方法节必读" }],
    evidence: [`${root}/upstream.md`], boundaries: ["只读"], acceptance: ["缺复盘不派发"], open_questions: ["无"],
    output_path: `${root}/out`, upstream_evidence: `${root}/upstream.md`,
    prior_qa: { batch_ref: "qa.json", batch_id: "b1", rows: [{ question: "q", type: "取舍", status: "答", answer: "a", landing: "spec.md#x" }] },
    triage: [{ question: "q", disposition: "只有用户能答", basis_ref: "reflection.md" }],
    reflection: { ref: "reflection.md" },
    ...(unit ? { unit_reflection: { ref: "unit.md" } } : {}),
    context_consumption: ["原文句", "技能节", "角色", "原件", "读者", "失败验收"].map((column) => ({ column, read_by: "p8-unit-reader", ref: "consumption.md", verdict: "接住" })),
    method_refs: [{ ref: "skills/backend-testing/SKILL.md#自动作业与对外传输" }],
    dispatch_budget: { soft_min: 20, hard_min: 40, source: "provisional", phase_card_ref: "phase.md#派发预算", seven_steps_ref: "phase.md#七步" },
  }, null, 2));
  return root;
}

function run(root, extra = []) {
  const result = spawnSync(process.execPath, [CLI, join(root, "context.json"), "--out", join(root, "out"), ...extra], {
    cwd: root, encoding: "utf8", env: { ...process.env, WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_ROOT: root },
  });
  let briefs = [];
  try { briefs = readdirSync(join(root, "out")); } catch { briefs = []; }
  return { code: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", briefs };
}

test("unit reflection: an earlier unit without its reflection is refused", () => {
  const root = fixture({ unit: null });
  const result = run(root);
  assert.notEqual(result.code, 0, `必须拒绝（实际 ${result.code}）`);
  assert.match(result.stderr, /UNIT_REFLECTION_MISSING/);
  assert.equal(result.briefs.filter((name) => name.endsWith(".md")).length, 0, "拒绝后不得生成 brief");
});

test("unit reflection: the brief carries the previous unit's reflection section and its evidence", () => {
  const root = fixture();
  const result = run(root);
  assert.equal(result.code, 0, `好变体必须放行；stderr=${result.stderr}`);
  const brief = readFileSync(join(root, "out", "executor-brief.md"), "utf8");
  assert.match(brief, /## 上一单元复盘/);
  assert.match(brief, /unit\.md/);
  assert.match(brief, /派发漏复盘/);
});

test("dispatch id: each role dispatch gets a distinct execution-time id and observed_at", () => {
  const root = fixture();
  const first = run(root, ["--role=dev", `--target-commit=${"c".repeat(40)}`]);
  assert.equal(first.code, 0, `派发失败：${first.stderr}`);
  const one = JSON.parse(readFileSync(join(root, "out", "dispatch-receipt.json"), "utf8"));
  const second = run(root, ["--role=dev", `--target-commit=${"c".repeat(40)}`]);
  assert.equal(second.code, 0, `第二次派发失败：${second.stderr}`);
  const two = JSON.parse(readFileSync(join(root, "out", "dispatch-receipt.json"), "utf8"));
  assert.notEqual(one.dispatch_id, two.dispatch_id, "两次派发不能共用 dispatch_id");
  assert.ok(Date.parse(one.observed_at) <= Date.parse(two.observed_at), "observed_at 必须是执行时先后");
});
