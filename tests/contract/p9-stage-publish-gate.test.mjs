// P9/T030 — ORACLE-P9-COST-READING / stage-reflection-publish-gate.
// The one publish entry refuses a handoff when the stage reflection, the cost row
// or the declared handoff pointer is missing or stale. A direct write outside the
// gate leaves a named bypass record instead of passing silently.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { realpathSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const HANDOFF = "# 阶段交接\n\n首段：目标到了。\n\n阶段复盘｜晋升：单元复盘进派发→skills/stage-reflection/SKILL.md（旧错 workflows/build-plan/steps.json:1；当前 quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md）｜驳回：无（没有驳回候选）｜未执行：无（没有未执行动作）｜记录 quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md\n";

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}
function fixture({ stage = "build-plan", aggregate = true, cost = true, pointer = true, pointerSha = null, pointerKind = "handoff_pointer", declaration = null } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-gate-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-gate-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  write(root, "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md", "# 单元复盘记录\n\n- task_id: p9-gate-task\n- 晋升：单元复盘进派发→skills/stage-reflection/SKILL.md\n- 驳回：无（没有驳回候选）\n- 未执行：无（没有未执行动作）\n");
  if (cost) write(root, "main-agent-cost.md", `| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| 2026-11-29T01:10:00.000Z | ${stage} | 2026-11-29T00:00:00.000Z | 2026-11-29T01:05:00.000Z | quality/evidence/start.json#seq=1 | available | 3600000 | 3600000 | 3500000 | 100000 | 1000 | 200 | not_reported:none | not_reported:none | not_reported:none | 12 | not_reported:not_codex | 3 | 30 | 4 | 40 | not_reported:no_authoritative_host_injection_source | not_reported:no_new_report_in_window | not_reported:build_prd_material_refs_not_supplied | [] | [] | [] |\n`);
  const specAnalyze = aggregate
    ? { value: {
      record_refs: ["quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md"],
      cost_ref: "main-agent-cost.md#L3",
      promoted: [{ summary: "单元复盘进派发", landing: "skills/stage-reflection/SKILL.md", command: "node --test tests/contract/p9-unit-reflection-dispatch.test.mjs", cwd: ROOT }],
      dismissed: [{ summary: "无（本阶段没有驳回候选）" }],
      not_executed: [{ summary: "无（本阶段没有未执行动作）" }],
      readings_changed: "单元记录 0 条 → 1 条",
      next_action: "下一次派发读上一单元复盘",
    } }
    : { value: null, reason: "no stage reflection recorded" };
  const row = {
    record_kind: "stage", task_id: "p9-gate-task", stage, source: "p9 fixture",
    created_at: "2026-11-29T01:30:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: specAnalyze, evidence: { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
  };
  writeFileSync(join(root, "facts.jsonl"), `${JSON.stringify(row)}\n`);
  mkdirSync(join(root, "quality/evidence/handoff"), { recursive: true });
  if (pointer) {
    const body = {
      kind: pointerKind,
      handoff_path: `quality/evidence/handoff/${stage}-handoff.md`,
      handoff_sha256: pointerSha ?? sha(Buffer.from(HANDOFF)),
      fifth_line_ref: "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md#三组只读行",
      cost_line_ref: "main-agent-cost.md#L3",
      spec_analyze_ref: "facts.jsonl#1",
    };
    write(root, `quality/evidence/p9/${stage}-handoff.json`, `${JSON.stringify(body, null, 2)}\n`);
  }
  const steps = JSON.parse(readFileSync(join(ROOT, `workflows/${stage}/steps.json`), "utf8"));
  const closeout = steps.steps.find((item) => item.step_slug === "closeout");
  if (declaration) {
    delete closeout.closeout_handoff_ref;
    closeout.completion_evidence = declaration;
  } else if (stage === "build-code") {
    closeout.closeout_handoff_ref = { kind: "handoff_pointer", uri_or_path: `quality/evidence/p9/${stage}-handoff.json` };
  }
  return { root, steps, stage };
}

test("stage-reflection-publish-gate: 真实 build-code 第 12 步不再声明 closeout_handoff_ref，合成声明仍走同一发布门", async () => {
  const realSteps = JSON.parse(readFileSync(join(ROOT, "workflows/build-code/steps.json"), "utf8"));
  const closeout = realSteps.steps.find((item) => item.step_slug === "closeout");
  assert.equal(closeout.closeout_handoff_ref, undefined);
  const module = await gate();
  const synthetic = fixture({ stage: "build-code" });
  const assertion = await module.assertStageHandoffPublish({ taskRoot: synthetic.root, stage: "build-code", bytes: Buffer.from(HANDOFF), stepsManifest: synthetic.steps });
  assert.match(assertion.token, /^stage-reflection:[a-f0-9]{64}$/u);
  const missing = fixture({ stage: "build-code", pointer: false });
  await assert.rejects(() => module.assertStageHandoffPublish({ taskRoot: missing.root, stage: "build-code", bytes: Buffer.from(HANDOFF), stepsManifest: missing.steps }), (error) => error.code === "HANDOFF_POINTER_MISSING");
  await assert.rejects(() => module.assertStageHandoffPublish({ taskRoot: synthetic.root, stage: "build-code", bytes: Buffer.from(HANDOFF) }), (error) => error.code === "HANDOFF_POINTER_MISSING");
});
async function gate() {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module.assertStageHandoffPublish, "function", "stage-reflection-publish-gate: task-store 缺 assertStageHandoffPublish（P9/T030 未交付）");
  return module;
}
function handoffFiles(root) {
  const dir = join(root, "quality/evidence/handoff");
  try { return readdirSync(dir).filter((name) => name.endsWith("-handoff.md")); } catch { return []; }
}
async function publish({ root, steps, stage }, extra = {}) {
  const module = await gate();
  const bytes = Buffer.from(HANDOFF, "utf8");
  const assertion = await module.assertStageHandoffPublish({ taskRoot: root, stage, bytes, stepsManifest: steps });
  const { appendRecord } = await import(pathToFileURL(join(ROOT, "runtime/interface/safe-write.mjs")).href);
  const path = await appendRecord(join(root, "quality/evidence/handoff"), `${stage}-handoff`, "md", bytes, { assertion, ...extra });
  return { path, assertion };
}

test("stage-reflection-publish-gate: 缺复盘时拒发且不落交接件", async () => {
  const fixturePlan = fixture({ aggregate: false });
  await assert.rejects(() => publish(fixturePlan), (error) => {
    assert.equal(error.code, "STAGE_REFLECTION_MISSING");
    return true;
  });
  assert.deepEqual(handoffFiles(fixturePlan.root), [], "拒发后不得留下任何交接件");
});

test("stage-reflection-publish-gate: 缺成本账本退 COST_LEDGER_MISSING 且不落交接件", async () => {
  const plan = fixture({ cost: false });
  await assert.rejects(() => publish(plan), (error) => {
    assert.equal(error.code, "COST_LEDGER_MISSING");
    return true;
  });
  assert.deepEqual(handoffFiles(plan.root), []);
});

test("stage-reflection-publish-gate: 缺指针、sha 不符、只给 task_original_ref 三个负例都拒发", async () => {
  const missing = fixture({ pointer: false });
  await assert.rejects(() => publish(missing), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISSING");
    return true;
  });
  assert.deepEqual(handoffFiles(missing.root), []);
  const stale = fixture({ pointerSha: "0".repeat(64) });
  await assert.rejects(() => publish(stale), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISMATCH");
    return true;
  });
  assert.deepEqual(handoffFiles(stale.root), []);
  const declarationOnly = fixture({ declaration: [{ kind: "task_original_ref", uri_or_path: "facts.jsonl#handoff" }] });
  await assert.rejects(() => publish(declarationOnly), (error) => {
    assert.equal(error.code, "HANDOFF_POINTER_MISSING");
    return true;
  });
  assert.deepEqual(handoffFiles(declarationOnly.root), []);
});

test("stage-reflection-publish-gate: 补齐后同一入口只发布一次，重复发布退 HANDOFF_ALREADY_PUBLISHED", async () => {
  const plan = fixture();
  const first = await publish(plan);
  assert.match(first.path, new RegExp(`quality/evidence/handoff/\\d{4}-\\d{2}-\\d{2}-\\d{3}-${plan.stage}-handoff\\.md$`, "u"));
  assert.equal(sha(readFileSync(first.path)), sha(Buffer.from(HANDOFF)), "发布的必须是同一字节");
  assert.match(first.assertion.token, /^stage-reflection:[a-f0-9]{64}$/u);
  await assert.rejects(() => publish(plan), (error) => {
    assert.equal(error.code, "HANDOFF_ALREADY_PUBLISHED");
    return true;
  });
  assert.equal(handoffFiles(plan.root).length, 1, "重复发布不得新增第二份交接");
});

test("stage-reflection-publish-gate: 无断言令牌的直写退非零并留具名 bypass record", async () => {
  const plan = fixture();
  const { appendRecord } = await import(pathToFileURL(join(ROOT, "runtime/interface/safe-write.mjs")).href);
  await assert.rejects(() => appendRecord(join(plan.root, "quality/evidence/handoff"), "build-code-handoff", "md", Buffer.from(HANDOFF)), (error) => {
    assert.ok(["HANDOFF_ASSERTION_REQUIRED", "STAGE_REFLECTION_MISSING"].includes(error.code), `实际 ${error.code}`);
    return true;
  });
  assert.deepEqual(handoffFiles(plan.root), [], "直写不得落交接件");
  const dir = join(plan.root, "quality/evidence/closeout/external-writes");
  assert.ok(existsSync(dir), "直写必须留下 external-writes 目录");
  const records = readdirSync(dir).filter((name) => name.endsWith(".json"));
  assert.ok(records.length >= 1, "直写必须留下具名 bypass record");
  const record = JSON.parse(readFileSync(join(dir, records[0]), "utf8"));
  assert.equal(record.kind, "handoff_assertion_bypass");
  assert.equal(record.stage, "build-code");
  assert.ok(record.recorded_at && !Number.isNaN(Date.parse(record.recorded_at)));
  assert.ok(String(record.why ?? "").length > 0, "bypass record 必须写原因");
});

test("stage-reflection-publish-gate: 其它导出与前缀 slug 都绕不过发布门", async () => {
  const plan = fixture();
  const sw = await import(pathToFileURL(join(ROOT, "runtime/interface/safe-write.mjs")).href);
  // 1) createFileOnce writes a fixed-name handoff without appendRecord; it must be refused.
  await assert.rejects(() => sw.createFileOnce(plan.root, "quality/evidence/handoff/2026-11-29-001-build-code-handoff.md", Buffer.from(HANDOFF)), (error) => {
    assert.ok(["STAGE_REFLECTION_MISSING", "HANDOFF_ASSERTION_REQUIRED"].includes(error.code), `实际 ${error.code}`);
    return true;
  });
  assert.deepEqual(handoffFiles(plan.root), [], "createFileOnce 直写不得落交接件");
  // 2) a prefixed slug still produces a readable *-build-code-handoff.md; it must be refused too.
  await assert.rejects(() => sw.appendRecord(join(plan.root, "quality/evidence/handoff"), "x-build-code-handoff", "md", Buffer.from(HANDOFF)), (error) => {
    assert.ok(["STAGE_REFLECTION_MISSING", "HANDOFF_ASSERTION_REQUIRED"].includes(error.code), `实际 ${error.code}`);
    return true;
  });
  assert.deepEqual(handoffFiles(plan.root), [], "前缀 slug 不得产出可读交接件");
  // Both direct-write attempts leave a named bypass record.
  const dir = join(plan.root, "quality/evidence/closeout/external-writes");
  assert.ok(existsSync(dir), "直写必须留下 external-writes 目录");
  const records = readdirSync(dir).filter((name) => name.endsWith(".json"));
  assert.ok(records.length >= 2, `两次直写必须各留一条 bypass record（实际 ${records.length}）`);
});

test("stage-reflection-publish-gate: 只有两列的假成本行不能通过发布门", async () => {
  const plan = fixture();
  writeFileSync(join(plan.root, "main-agent-cost.md"), "| 记录时间(UTC) | 阶段 |\n| --- | --- |\n| 2026-11-29T01:10:00.000Z | build-code |\n");
  await assert.rejects(() => publish(plan), (error) => {
    assert.ok(["COST_LEDGER_EMPTY", "COST_LEDGER_MISSING"].includes(error.code), `实际 ${error.code}`);
    return true;
  });
  assert.deepEqual(handoffFiles(plan.root), [], "假成本行不得放行任何交接件");
});
