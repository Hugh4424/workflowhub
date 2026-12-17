// P9/T032 — ORACLE-P9-COST-READING / closeout-handoff-required.
// Stages that publish an outbound handoff declare its pointer and the publisher
// verifies it before writing; normal/small build-code closeout declares no
// outbound handoff and goes straight to stage-close on per-Phase conclusions.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { realpathSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const POINTER_STAGES = ["build-plan"];
const STAGES = ["make-decision", "build-plan", "build-code"];
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const BODY = "# 阶段交接\n\n阶段复盘｜晋升：单元复盘进派发→skills/stage-reflection/SKILL.md（旧错 workflows/build-plan/steps.json:1；当前 quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md）｜驳回：无（没有驳回候选）｜未执行：无（没有未执行动作）｜记录 quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md\n";

function manifest(stage) {
  return JSON.parse(readFileSync(join(ROOT, `workflows/${stage}/steps.json`), "utf8"));
}
function closeoutOf(stage, flow = "normal") {
  const root = manifest(stage);
  const steps = root.steps ?? JSON.parse(readFileSync(join(ROOT, root.flows[flow].steps), "utf8")).steps;
  return steps.find((step) => step.step_slug === "closeout") ?? steps.at(-1);
}
function buildCodePublishManifest() {
  const value = manifest("build-code");
  const step = closeoutOf("build-code");
  value.steps.find((item) => item.step_id === step.step_id).closeout_handoff_ref = {
    kind: "handoff_pointer", uri_or_path: "quality/evidence/p9/build-code-handoff.json",
  };
  return value;
}
function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}
function fixture(stage = "build-code") {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-closeout-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-closeout-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  write(root, "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md", "# 单元复盘记录\n\n- task_id: p9-closeout-task\n- 晋升：单元复盘进派发→skills/stage-reflection/SKILL.md\n- 驳回：无（没有驳回候选）\n- 未执行：无（没有未执行动作）\n");
  write(root, "main-agent-cost.md", [
    "| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |",
    `| ${Array(27).fill("---").join(" | ")} |`,
    `| 2026-11-29T01:10:00.000Z | ${stage} | 2026-11-29T00:00:00.000Z | 2026-11-29T01:05:00.000Z | quality/evidence/start.json#seq=1 | available | 3600000 | 3600000 | 3500000 | 100000 | 1000 | 200 | not_reported:none | not_reported:none | not_reported:none | 12 | not_reported:not_codex | 3 | 30 | 4 | 40 | not_reported:no_authoritative_host_injection_source | not_reported:no_new_report_in_window | not_reported:build_prd_material_refs_not_supplied | [] | [] | [] |`,
    "",
  ].join("\n"));
  const row = {
    record_kind: "stage", task_id: "p9-closeout-task", stage, source: "p9 fixture",
    created_at: "2026-11-29T01:30:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: { value: {
      record_refs: ["quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md"],
      cost_ref: "main-agent-cost.md#L3",
      promoted: [{ summary: "单元复盘进派发", landing: "skills/stage-reflection/SKILL.md", command: "node --test tests/contract/p9-unit-reflection-dispatch.test.mjs", cwd: ROOT }],
      dismissed: [{ summary: "无（本阶段没有驳回候选）" }],
      not_executed: [{ summary: "无（本阶段没有未执行动作）" }],
      readings_changed: "单元记录 0 条 → 1 条",
      next_action: "下一次派发读上一单元复盘",
    } },
    evidence: { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
  };
  writeFileSync(join(root, "facts.jsonl"), `${JSON.stringify(row)}\n`);
  mkdirSync(join(root, "quality/evidence/handoff"), { recursive: true });
  write(root, `quality/evidence/p9/${stage}-handoff.json`, `${JSON.stringify({
    kind: "handoff_pointer",
    handoff_path: `quality/evidence/handoff/${stage}-handoff.md`,
    handoff_sha256: sha(Buffer.from(BODY)),
    fifth_line_ref: "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md#三组只读行",
    cost_line_ref: "main-agent-cost.md#L3",
    spec_analyze_ref: "facts.jsonl#1",
  }, null, 2)}\n`);
  return root;
}

test("closeout-handoff-required: 活跃规划阶段保留交接指针，build-code 第 12 步不再声明 closeout_handoff_ref", () => {
  for (const stage of STAGES.filter((name) => !POINTER_STAGES.includes(name))) {
    assert.equal(closeoutOf(stage).closeout_handoff_ref, undefined, `${stage} 收口步骤不再声明对外 handoff 指针`);
  }
  for (const stage of POINTER_STAGES) {
    const step = closeoutOf(stage);
    const pointer = step.closeout_handoff_ref;
    assert.ok(pointer, `${stage} 收口步骤（第 ${step.step_id} 步）必须在 closeout_handoff_ref 声明交接指针`);
    assert.equal(pointer.kind, "handoff_pointer", `${stage} 指针 kind 必须是 handoff_pointer`);
    assert.equal(pointer.uri_or_path, `quality/evidence/p9/${stage}-handoff.json`, `${stage} 必须指向固定指针路径`);
    const inDeclared = (step.completion_evidence ?? []).filter((item) => String(item.uri_or_path ?? "").includes("quality/evidence/p9/"));
    assert.equal(inDeclared.length, 0, `${stage} 指针不得再进 completion_evidence（两处冻结件零改动）`);
    assert.match(String(step.observable_result), /交接|复盘/u, `${stage} 收口步骤的可观察结果必须点名交接或复盘`);
  }
});

test("closeout-handoff-required: 发布入口读到指针才放行，三负例各点名拒发", async () => {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module.assertStageHandoffPublish, "function", "closeout-handoff-required: task-store 缺 assertStageHandoffPublish（P9/T030 未交付）");
  const root = fixture();
  const publishManifest = buildCodePublishManifest();
  const assertion = await module.assertStageHandoffPublish({ taskRoot: root, stage: "build-code", bytes: Buffer.from(BODY), stepsManifest: publishManifest });
  assert.equal(typeof assertion.token, "string");
  const dropPointer = structuredClone(publishManifest);
  const closeDrop = dropPointer.steps.find((step) => step.step_slug === "closeout");
  delete closeDrop.closeout_handoff_ref;
  closeDrop.completion_evidence = closeDrop.completion_evidence.filter((item) => item.kind !== "handoff_pointer");
  await assert.rejects(() => module.assertStageHandoffPublish({ taskRoot: root, stage: "build-code", bytes: Buffer.from(BODY), stepsManifest: dropPointer }), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISSING");
    assert.match(error.message, /build-code|第 \d+ 步/u, "必须点名该步骤");
    return true;
  });
  const badSha = fixture();
  write(badSha, "quality/evidence/p9/build-code-handoff.json", `${JSON.stringify({
    kind: "handoff_pointer", handoff_path: "quality/evidence/handoff/build-code-handoff.md",
    handoff_sha256: "0".repeat(64), fifth_line_ref: "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md#三组只读行",
    cost_line_ref: "main-agent-cost.md#L3", spec_analyze_ref: "facts.jsonl#1",
  }, null, 2)}\n`);
  await assert.rejects(() => module.assertStageHandoffPublish({ taskRoot: badSha, stage: "build-code", bytes: Buffer.from(BODY), stepsManifest: publishManifest }), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISMATCH");
    return true;
  });
  const onlyOriginal = structuredClone(publishManifest);
  const onlyStep = onlyOriginal.steps.find((step) => step.step_slug === "closeout");
  delete onlyStep.closeout_handoff_ref;
  onlyStep.completion_evidence = [{ kind: "task_original_ref", uri_or_path: "facts.jsonl#handoff" }];
  await assert.rejects(() => module.assertStageHandoffPublish({ taskRoot: root, stage: "build-code", bytes: Buffer.from(BODY), stepsManifest: onlyOriginal }), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISSING");
    return true;
  });
});

test("closeout-handoff-required: 第二次收口新增不可变件且旧 handoff 字节不变", async () => {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  const { appendRecord } = await import(pathToFileURL(join(ROOT, "runtime/interface/safe-write.mjs")).href);
  const root = fixture("build-plan");
  const firstBytes = Buffer.from(BODY);
  const assertion = await module.assertStageHandoffPublish({ taskRoot: root, stage: "build-plan", bytes: firstBytes });
  const first = await appendRecord(join(root, "quality/evidence/handoff"), "build-plan-handoff", "md", firstBytes, { assertion });
  const firstHash = sha(readFileSync(first));
  const secondBody = `${BODY}\n第二次收口：新增一条真实读数。\n`;
  write(root, "quality/evidence/p9/build-plan-handoff.json", `${JSON.stringify({
    kind: "handoff_pointer", handoff_path: "quality/evidence/handoff/build-plan-handoff.md",
    handoff_sha256: sha(Buffer.from(secondBody)), fifth_line_ref: "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md#三组只读行",
    cost_line_ref: "main-agent-cost.md#L3", spec_analyze_ref: "facts.jsonl#1",
  }, null, 2)}\n`);
  const secondAssertion = await module.assertStageHandoffPublish({ taskRoot: root, stage: "build-plan", bytes: Buffer.from(secondBody) });
  const second = await appendRecord(join(root, "quality/evidence/handoff"), "build-plan-handoff", "md", Buffer.from(secondBody), { assertion: secondAssertion });
  assert.notEqual(second, first, "第二次收口必须是新增不可变件");
  assert.equal(sha(readFileSync(first)), firstHash, "旧 handoff 字节不得改变");
  assert.equal(sha(readFileSync(second)), sha(Buffer.from(secondBody)));
});
