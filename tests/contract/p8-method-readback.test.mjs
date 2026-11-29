// P8/T027 — ORACLE-P8-CONSUMER-INPUT / method section, seven steps and budget.
// A build-code dispatch must carry the method-section pointer, the four-skill
// seven-step flow and the Phase card's dispatch budget; the review brief must be
// able to answer "证到哪段 / 拒了什么 / 接收侧有没有收到". A Phase card whose
// acceptance sections lack one of the six pieces fails its reader.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const DISPATCH = join(ROOT, "skills/decision-maker/scripts/dispatch.mjs");
const ACCEPTANCE = join(ROOT, "tools/cli/check-phase-acceptance.mjs");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body.endsWith("\n") ? body : `${body}\n`);
}

function fixture({ sevenSteps = true } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-method-"));
  roots.push(root);
  mkdirSync(join(root, "out"), { recursive: true });
  write(root, "upstream.md", `dispatch_id: method-prev\nobserved_at: ${new Date().toISOString()}\nbody`);
  write(root, "unit.md", "# 单元复盘\n\n问题／以前有没有／实际改了什么／怎么证明，各一句。");
  write(root, "reflection.md", "# 复盘\n上一批只问了一题。");
  write(root, "consumption.md", "# 六列\n六列都读到。");
  write(root, "phase.md", [
    "# Phase fixture",
    "",
    "## 派发预算",
    "\n本卡派三次：调研与落卡、同源审查、异源；并行面写卡内。\n",
    sevenSteps ? "## 七步\n\n1. 派研究\n2. 落卡\n3. 自检\n4. 独立审查\n5. 独立测试\n6. 修\n7. 复验\n" : "## 七步\n\n1. 只有一步\n",
  ].join("\n"));
  return root;
}

function context(root, overrides = {}) {
  write(root, "context.json", JSON.stringify({
    schema_version: "2",
    name: "method fixture", goal: "方法节与预算进入派发", requirements: [{ source: "skills/backend-testing/SKILL.md#自动作业与对外传输", intent: "派发前读到方法节" }],
    evidence: [`${root}/upstream.md`], boundaries: ["只读"], acceptance: ["缺预算不派发"], open_questions: ["无"],
    output_path: `${root}/out`, upstream_evidence: `${root}/upstream.md`,
    ...baseInputs(root),
    ...overrides,
  }, null, 2));
  return join(root, "context.json");
}

function baseInputs(root) {
  return {
    prior_qa: { batch_ref: "phase.md", no_questions: true, triage: [
      { question: "跑哪条命令", disposition: "能定向运行", basis_ref: "reflection.md" },
      { question: "字段叫什么", disposition: "仓库能答", basis_ref: "reflection.md" },
    ] },
    triage: [],
    reflection: { ref: "reflection.md" },
    unit_reflection: { ref: "unit.md" },
    context_consumption: ["原文句", "技能节", "角色", "原件", "读者", "失败验收"].map((column) => ({ column, read_by: "p8-method-reader", ref: "consumption.md", verdict: "接住" })),
    method_refs: [{ ref: "skills/backend-testing/SKILL.md#自动作业与对外传输" }],
    dispatch_budget: { phase_card_ref: "phase.md#派发预算", seven_steps_ref: "phase.md#七步" },
  };
}

function dispatch(root, ctx = context(root)) {
  const result = spawnSync(process.execPath, [DISPATCH, ctx, "--out", join(root, "out")], {
    cwd: root, encoding: "utf8", env: { ...process.env, WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_ROOT: root },
  });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

const SIX = ["怎么验", "测试数据从哪来", "怎样算通过", "证据是哪一份", "谁判", "什么条件停手"];

function phaseCard({ omit = null } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-card-"));
  roots.push(root);
  const body = [
    "# Phase fixture",
    "",
    "## 这一 Phase 怎么验收？",
    "",
    "### 验收 1：样例",
    "",
    ...SIX.map((piece, index) => `- **${piece}**：${piece === omit ? "" : piece === "怎么验" ? "跑 `quality/tests/run.output`，读真实退出码。" : piece === "怎样算通过" ? "读 `quality/tests/run.output` 的退出码为 0 且点名。" : piece === "谁判" ? "`p8-method-reader` 未参与实现，读 `quality/tests/run.output`。" : piece === "证据是哪一份" ? "`quality/tests/run.output`。" : "真实内容，能打开原件。"}`),
  ].join("\n");
  write(root, "phase.md", body);
  return join(root, "phase.md");
}

function acceptance(path) {
  const result = spawnSync(process.execPath, [ACCEPTANCE, `--phase=${path}`], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

test("method and budget readback: the good dispatch carries the method section and seven steps, no budget numbers", () => {
  const root = fixture();
  const run = dispatch(root);
  assert.equal(run.code, 0, `好变体必须放行；${run.out}`);
  const brief = readFileSync(join(root, "out", "executor-brief.md"), "utf8");
  assert.match(brief, /自动作业与对外传输/);
  assert.match(brief, /## 七步流程/);
  assert.doesNotMatch(brief, /soft_min|hard_min|## 派发预算/, "brief 不得再带预算数字或派发预算节");
  const review = readFileSync(join(root, "out", "reviewer-brief.md"), "utf8");
  for (const question of ["证到哪一段", "拒了什么", "接收侧有没有收到"]) assert.match(review, new RegExp(question), `review brief 必须能答「${question}」`);
});

test("method and budget readback: a phase-card pointer that does not open stops the brief", () => {
  const root = fixture();
  const run = dispatch(root, context(root, { dispatch_budget: { phase_card_ref: "phase.md#没有这一节", seven_steps_ref: "phase.md#七步" } }));
  assert.notEqual(run.code, 0, "卡上派发说明节打不开仍派发即失败");
  assert.match(run.out, /INPUT_UNREADABLE/);
});

test("method and budget readback: a brief without the method pointer is refused", () => {
  const root = fixture();
  const run = dispatch(root, context(root, { method_refs: [{ ref: "reflection.md#复盘" }] }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /METHOD_REF_MISSING/);
});

test("method and budget readback: a card whose seven-step pointer is not seven steps is refused", () => {
  const root = fixture({ sevenSteps: false });
  const run = dispatch(root);
  assert.notEqual(run.code, 0);
  assert.match(run.out, /SEVEN_STEPS_MISSING/);
});

test("method and budget readback: a six-piece acceptance section passes the phase reader", () => {
  const run = acceptance(phaseCard());
  assert.equal(run.code, 0, `六件齐的卡必须通过；${run.out}`);
});

test("method and budget readback: a card missing one of the six pieces fails the reader", () => {
  const run = acceptance(phaseCard({ omit: "谁判" }));
  assert.notEqual(run.code, 0, "六件不齐仍通过即失败");
  assert.match(run.out, /谁判|six|验收/u);
});
