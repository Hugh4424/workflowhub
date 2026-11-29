// P8/T023 — ORACLE-P8-CONSUMER-INPUT / dispatch input gate.
// The brief generator refuses to write any brief when the previous batch's
// four-column Q&A, the true-trade-off triage, the reflection, the previous
// unit's reflection, the context-consumption six columns, the method pointer or
// the dispatch budget are missing. A genuine first unit and a genuine
// "no questions" batch pass as facts, never as an exemption.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { realpathSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "skills/decision-maker/scripts/dispatch.mjs");
const THIRTY = "a".repeat(40);
const FORTY = "b".repeat(40);
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

const SIX_COLUMNS = ["原文句", "技能节", "角色", "原件", "读者", "失败验收"];
const METHODS = [{ ref: "skills/backend-testing/SKILL.md#自动作业与对外传输" }];

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body.endsWith("\n") ? body : `${body}\n`);
  return abs;
}

function fixtureRoot() {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-dispatch-"));
  roots.push(root);
  mkdirSync(join(root, "out"), { recursive: true });
  write(root, "upstream.md", `dispatch_id: dispatch-0001\nobserved_at: ${new Date().toISOString()}\n上一步的真实原件。`);
  write(root, "qa-batch.json", JSON.stringify({
    batch_id: "batch-1",
    rows: [{ question: "缓存策略选哪个", type: "取舍", status: "答", answer: "先用内存", landing: "spec.md#缓存" }],
  }, null, 2));
  write(root, "reflection.md", "# 复盘\n\n上一批复盘：问了三题，两题答，一题转仓库能答。\n");
  write(root, "unit.md", "# 单元复盘\n\n- 问题：摘要过短｜以前有没有：有｜实际改了什么：加指针｜怎么证明：brief 里有指针。\n");
  write(root, "consumption.md", "# 六列消费记录\n\n原文句、技能节、角色、原件、读者、失败验收各读到一次。\n");
  write(root, "steps.json", JSON.stringify({ stage_slug: "build-plan", steps: [{ step_id: 1, step_slug: "read-current-materials" }] }, null, 2));
  write(root, "history.json", JSON.stringify({ prior_dispatches: [] }, null, 2));
  write(root, "history-with-prior.json", JSON.stringify({ prior_dispatches: [{ dispatch_id: "earlier-1" }] }, null, 2));
  write(root, "phase.md", [
    "# Phase fixture",
    "",
    "## 派发预算",
    "",
    "本卡派三次：调研与落卡一次、同源审查一次、异源一次；并行面写在卡内。",
    "",
    "## 七步",
    "",
    "1. 派研究",
    "2. 落卡",
    "3. 自检",
    "4. 独立审查",
    "5. 独立测试",
    "6. 修",
    "7. 复验",
  ].join("\n"));
  write(root, "spec.md", "# spec\n\n## 缓存\n\n先用内存。\n");
  write(root, "mentions.md", "# 引用\n\n自动作业与对外传输见 skills/backend-testing/SKILL.md#自动作业与对外传输。\n");
  return root;
}

function context(root, overrides = {}) {
  const body = {
    schema_version: "2",
    name: "P8 dispatch fixture",
    goal: "让派发先读上一批问答与分诊",
    requirements: [{ source: "skills/backend-testing/SKILL.md#自动作业与对外传输", intent: "派发前读到方法节" }],
    evidence: [`${root}/upstream.md`],
    boundaries: ["只读 fixture"],
    acceptance: ["缺列不生成 brief"],
    open_questions: ["无"],
    output_path: `${root}/out`,
    upstream_evidence: `${root}/upstream.md`,
    prior_qa: { batch_ref: "qa-batch.json", batch_id: "batch-1", rows: [{ question: "缓存策略选哪个", type: "取舍", status: "答", answer: "先用内存", landing: "spec.md#缓存" }] },
    triage: [{ question: "缓存策略选哪个", disposition: "只有用户能答", basis_ref: "reflection.md" }],
    reflection: { ref: "reflection.md" },
    unit_reflection: { ref: "unit.md" },
    context_consumption: SIX_COLUMNS.map((column) => ({ column, read_by: "p8-dispatch-reader", ref: "consumption.md", verdict: "接住" })),
    method_refs: METHODS,
    dispatch_budget: { phase_card_ref: "phase.md#派发预算", seven_steps_ref: "phase.md#七步" },
    ...overrides,
  };
  write(root, "context.json", JSON.stringify(body, null, 2));
  return `${root}/context.json`;
}

function run(root, contextPath, extra = []) {
  const result = spawnSync(process.execPath, [CLI, contextPath, "--out", join(root, "out"), ...extra], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_ROOT: root },
  });
  const briefs = (() => { try { return readdirSync(join(root, "out")); } catch { return []; } })();
  return { code: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", briefs };
}

function readBrief(root) {
  return readFileSync(join(root, "out", "executor-brief.md"), "utf8");
}

function refused(name, overrides, pattern) {
  const root = fixtureRoot();
  const result = run(root, context(root, overrides));
  assert.notEqual(result.code, 0, `${name}: 必须拒绝（实际 ${result.code}）`);
  assert.match(`${result.stdout}${result.stderr}`, pattern, `${name}: 拒绝要点名`);
  assert.deepEqual(result.briefs.filter((name) => name.endsWith(".md")), [], `${name}: 拒绝后不得生成 brief`);
  return result;
}

test("prior qa and triage: the good context writes briefs the executor can read back", () => {
  const root = fixtureRoot();
  const result = run(root, context(root));
  assert.equal(result.code, 0, `好变体必须放行；stderr=${result.stderr}`);
  const brief = readBrief(root);
  for (const needle of ["上一批问答", "原问题", "落点", "分诊", "复盘", "上一单元复盘", "上下文消费", "七步", "自动作业与对外传输"]) {
    assert.match(brief, new RegExp(needle), `brief 必须能读到「${needle}」`);
  }
  // 退役（2026-11-29）：brief 不再渲染派发预算三个数字。
  assert.doesNotMatch(brief, /soft_min|hard_min|派发预算/, "brief 不得再带预算数字或派发预算节");
});

test("prior qa and triage: a missing landing column is refused before any brief", () => {
  refused("缺落点", { prior_qa: { batch_ref: "qa-batch.json", batch_id: "batch-1", rows: [{ question: "缓存策略选哪个", type: "取舍", status: "答", answer: "先用内存" }] } }, /PRIOR_QA_MISSING_COLUMN: 第 1 题缺「落点」/);
});

test("prior qa and triage: a batch id that does not match the original is wrong-batch", () => {
  refused("错批次", { prior_qa: { batch_ref: "qa-batch.json", batch_id: "batch-2", rows: [{ question: "缓存策略选哪个", type: "取舍", status: "答", answer: "先用内存", landing: "spec.md#缓存" }] } }, /PRIOR_QA_WRONG_BATCH/);
});

test("prior qa and triage: a question with no four-way disposition never enters the brief", () => {
  refused("未分诊", { triage: [] }, /TRIAGE_MISSING/);
});

test("prior qa and triage: a question triaged as answerable from the repo is still refused", () => {
  refused("仓库能答却问用户", { triage: [{ question: "缓存策略选哪个", disposition: "仓库能答", basis_ref: "reflection.md" }] }, /TRIAGE_REPO_ANSWERABLE_ASKED/);
});

test("prior qa and triage: a batch with questions but zero rows is refused", () => {
  refused("有提问却 0 行", { prior_qa: { batch_ref: "qa-batch.json", batch_id: "batch-1", rows: [] } }, /PRIOR_QA_EMPTY/);
});

test("prior qa and triage: a placeholder answer is not a reply", () => {
  refused("占位答复", { prior_qa: { batch_ref: "qa-batch.json", batch_id: "batch-1", rows: [{ question: "缓存策略选哪个", type: "取舍", status: "答", answer: "{ans}", landing: "spec.md#缓存" }] } }, /PRIOR_QA_PLACEHOLDER/);
});

test("prior qa and triage: a missing reflection stops the brief", () => {
  refused("缺复盘", { reflection: null }, /REFLECTION_MISSING/);
});

test("prior qa and triage: a missing previous-unit reflection stops the brief", () => {
  refused("缺单元复盘", { unit_reflection: null }, /UNIT_REFLECTION_MISSING/);
});

test("prior qa and triage: a missing seven-step pointer stops the brief, budget numbers are no longer required", () => {
  refused("缺七步", { dispatch_budget: { phase_card_ref: "phase.md#派发预算" } }, /SEVEN_STEPS_MISSING/);
  refused("整块派发说明缺失", { dispatch_budget: null }, /SEVEN_STEPS_MISSING/);
});

test("prior qa and triage: budget numbers that differ from the phase card are no longer refused", () => {
  const root = fixtureRoot();
  const result = run(root, context(root, { dispatch_budget: { soft_min: 10, hard_min: 20, source: "provisional", phase_card_ref: "phase.md#派发预算", seven_steps_ref: "phase.md#七步" } }));
  assert.equal(result.code, 0, `数字不一致不再拒发；stderr=${result.stderr}`);
  assert.doesNotMatch(readBrief(root), /soft_min|hard_min/, "brief 不得把数字抄进去");
});

test("prior qa and triage: context consumption must be the six columns with readable refs", () => {
  refused("缺列", { context_consumption: SIX_COLUMNS.slice(0, 5).map((column) => ({ column, read_by: "p8-dispatch-reader", ref: "consumption.md", verdict: "接住" })) }, /CONTEXT_CONSUMPTION_INVALID/);
});

test("prior qa and triage: a genuine first unit passes and the brief says so", () => {
  const root = fixtureRoot();
  const result = run(root, context(root, {
    first_unit: { steps_ref: "steps.json", dispatch_history_ref: "history.json" },
    prior_qa: null, triage: null, reflection: null, unit_reflection: null,
  }));
  assert.equal(result.code, 0, `合法首次单元必须放行；stderr=${result.stderr}`);
  assert.match(readBrief(root), /首次单元，无上一单元复盘/);
});

test("prior qa and triage: hiding a real earlier dispatch behind first_unit is refused", () => {
  refused("隐瞒前序", {
    first_unit: { steps_ref: "steps.json", dispatch_history_ref: "history-with-prior.json" },
    prior_qa: null, triage: null, reflection: null, unit_reflection: null,
  }, /FIRST_UNIT_CONTRADICTED/);
});

test("prior qa and triage: a no-questions batch passes with its triage basis, not an empty table", () => {
  const root = fixtureRoot();
  const result = run(root, context(root, {
    prior_qa: { no_questions: true, triage: [
      { question: "跑哪条命令", disposition: "能定向运行", basis_ref: "reflection.md" },
      { question: "接口字段叫什么", disposition: "仓库能答", basis_ref: "reflection.md" },
      { question: "外部规范是哪份", disposition: "要外部供件", basis_ref: "reflection.md" },
    ] },
    triage: [{ question: "跑哪条命令", disposition: "能定向运行", basis_ref: "reflection.md" }],
  }));
  assert.equal(result.code, 0, `无提问批必须放行；stderr=${result.stderr}`);
  const brief = readBrief(root);
  assert.match(brief, /本批无提问/);
  assert.match(brief, /能定向运行/);
});

test("dispatch receipt: a role dispatch writes one execution-time receipt next to the brief", () => {
  const root = fixtureRoot();
  const result = run(root, context(root), ["--role=review", `--target-commit=${THIRTY}`]);
  assert.equal(result.code, 0, `带角色派发必须成功；stderr=${result.stderr}`);
  const receipt = JSON.parse(readFileSync(join(root, "out", "dispatch-receipt.json"), "utf8"));
  assert.equal(receipt.role, "review");
  assert.equal(receipt.target_commit, THIRTY);
  assert.match(receipt.dispatch_id, /^dispatch-/);
  assert.ok(!Number.isNaN(Date.parse(receipt.observed_at)));
  assert.equal(receipt.brief_ref, "executor-brief.md");
});

test("dispatch receipt: an unknown role or a non-commit target is refused", () => {
  const root = fixtureRoot();
  const bad = run(root, context(root), ["--role=boss", `--target-commit=${THIRTY}`]);
  assert.equal(bad.code, 2, `非法角色是参数错误`);
  assert.deepEqual(bad.briefs.filter((name) => name.endsWith(".md")), []);
  const root2 = fixtureRoot();
  const badCommit = run(root2, context(root2), ["--role=dev", "--target-commit=nope"]);
  assert.equal(badCommit.code, 2, `非法 commit 是参数错误`);
});
