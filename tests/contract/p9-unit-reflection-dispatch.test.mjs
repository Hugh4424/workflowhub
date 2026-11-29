// P9/T029 — ORACLE-P9-COST-READING / unit-reflection-required.
// A unit reflection record is a dispatch input: the dispatch step declares it and
// the store reads the same bytes back. A missing record, a record for another
// task and a record observed after the dispatch started are named refusals.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { realpathSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const STORE = join(ROOT, "runtime/task/task-store.mjs");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function store() {
  assert.ok(pathToFileURL(STORE), "store path");
  return import(pathToFileURL(STORE).href);
}
async function api(name) {
  const module = await store();
  assert.equal(typeof module[name], "function", `unit-reflection-required: task-store 缺 ${name}（P9/T029 未交付）`);
  return module[name];
}
function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
  return abs;
}
function fixture({ taskId = "p9-unit-task", record = true, recordTaskId = null, observedAt = "2026-11-29T01:00:00.000Z" } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-unit-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: taskId,
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  writeFileSync(join(root, "facts.jsonl"), "");
  if (record) {
    write(root, "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md", [
      "# 单元复盘记录",
      "",
      `- task_id: ${recordTaskId ?? taskId}`,
      `- unit_slug: p8-unit`,
      "- dispatch_id: dispatch-p9-001",
      `- observed_at: ${observedAt}`,
      "",
      "## 总结原文",
      "",
      "1. 派发不读上一单元复盘。",
      "",
      "## 五问",
      "",
      "- 问题：派发步骤不读单元复盘｜以前有没有：命中｜实际改了什么：记录成为派发必需输入｜为什么不用更高层：先在步骤声明与 store 读回落地｜怎么证明：quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md",
      "",
      "## 三组只读行",
      "",
      "- 晋升：单元复盘为派发必需输入→skills/stage-reflection/SKILL.md（旧错 workflows/build-plan/steps.json:1；当前 quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md）",
      "- 驳回：无（本单元没有驳回候选）",
      "- 未执行：无（本单元没有未执行动作）",
      "",
      "## 读数与下次",
      "",
      "- 读数：单元记录 0 条 → 1 条",
      "- 下次改什么：下一次派发 brief 带上一单元晋升项",
      "",
    ].join("\n"));
  }
  return root;
}
function steps() {
  const read = (stage) => JSON.parse(readFileSync(join(ROOT, `workflows/${stage}/steps.json`), "utf8"));
  return { plan: read("build-plan"), code: read("build-code") };
}
const unitInput = (manifest) => (manifest.steps.find((step) => step.step_slug === "spec-plan")?.required_inputs ?? [])
  .filter((item) => item.kind === "unit_reflection");

test("unit-reflection-required: build-plan/build-code 派发步骤声明 unit_reflection 必需输入", () => {
  const { plan, code } = steps();
  const planRows = unitInput(plan);
  assert.equal(planRows.length, 1, "build-plan 第 6 步（派发 phase-maker）必须声明一条 unit_reflection 必需输入");
  assert.equal(planRows[0].uri_or_path, "quality/evidence/reflection/", "unit_reflection 必须指向任务根反射目录");
  const dispatch = code.steps.find((step) => step.step_slug === "write-red-tests");
  const codeRows = (dispatch?.required_inputs ?? []).filter((item) => item.kind === "unit_reflection");
  assert.equal(codeRows.length, 1, "build-code 派发步骤（第 2 步 run-phase）必须声明 unit_reflection 必需输入");
  assert.match(String(dispatch.observable_result), /上一单元复盘|unit_reflection/, "派发步骤的可观察结果必须点名上一单元复盘");
});

test("unit-reflection-required: store 读回同一字节，三组只读行与五问可解析", async () => {
  const readUnitReflection = await api("readUnitReflection");
  const root = fixture();
  const ref = "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md";
  const bytes = readFileSync(join(root, ref), "utf8");
  const record = await readUnitReflection(root, { taskId: "p9-unit-task", dispatchStartedAt: "2026-11-29T02:00:00.000Z" });
  assert.equal(record.ref, ref);
  assert.equal(record.sha256, sha(Buffer.from(bytes)), "读回必须是同一字节");
  assert.equal(record.task_id, "p9-unit-task");
  assert.equal(record.dispatch_id, "dispatch-p9-001");
  assert.equal(record.observed_at, "2026-11-29T01:00:00.000Z");
  assert.match(record.questions, /问题：.*以前有没有：.*实际改了什么：.*为什么不用更高层：.*怎么证明：/s);
  assert.ok(Array.isArray(record.promoted) && record.promoted.length === 1);
  assert.ok(Array.isArray(record.dismissed) && record.dismissed.length === 1);
  assert.ok(Array.isArray(record.not_executed) && record.not_executed.length === 1);
});

test("unit-reflection-required: 一条记录都没有时抛 UNIT_REFLECTION_MISSING", async () => {
  const readUnitReflection = await api("readUnitReflection");
  const root = fixture({ record: false });
  await assert.rejects(() => readUnitReflection(root, { taskId: "p9-unit-task" }), (error) => {
    assert.equal(error.code, "UNIT_REFLECTION_MISSING");
    return true;
  });
});

test("unit-reflection-required: 错任务与晚于派发的 observed_at 各退具名码", async () => {
  const readUnitReflection = await api("readUnitReflection");
  const wrong = fixture({ recordTaskId: "another-task" });
  await assert.rejects(() => readUnitReflection(wrong, { taskId: "p9-unit-task" }), (error) => {
    assert.equal(error.code, "UNIT_REFLECTION_TASK_MISMATCH");
    return true;
  });
  const late = fixture({ observedAt: "2026-11-29T05:00:00.000Z" });
  await assert.rejects(() => readUnitReflection(late, { taskId: "p9-unit-task", dispatchStartedAt: "2026-11-29T02:00:00.000Z" }), (error) => {
    assert.equal(error.code, "UNIT_REFLECTION_STALE");
    return true;
  });
});
