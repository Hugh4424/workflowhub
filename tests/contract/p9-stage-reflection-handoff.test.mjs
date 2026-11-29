// P9/T030 — ORACLE-P9-COST-READING / handoff-contract-consumer.
// The stage handoff is a consumer of the stage reflection: the contract text says
// so and the store reads the same seven-item aggregate back. A stage row with no
// aggregate is a named refusal, never an empty success.
import test from "node:test";
import assert from "node:assert/strict";
import { realpathSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}
const SEVEN = Object.freeze(["record_refs", "cost_ref", "promoted", "dismissed", "not_executed", "readings_changed", "next_action"]);

function fixture({ aggregate = true, reason = null } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-stage-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-stage-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  write(root, "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md", "# 单元复盘记录\n\n- task_id: p9-stage-task\n- 晋升：单元复盘进派发→skills/stage-reflection/SKILL.md\n- 驳回：无（没有驳回候选）\n- 未执行：无（没有未执行动作）\n");
  write(root, "main-agent-cost.md", [
    "| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |",
    `| ${Array(27).fill("---").join(" | ")} |`,
    "| 2026-11-29T01:00:00.000Z | build-code | 2026-11-29T00:00:00.000Z | 2026-11-29T00:55:00.000Z | quality/evidence/start.json#seq=1 | available | 3300000 | 3300000 | 3200000 | 100000 | 900 | 180 | not_reported:none | not_reported:none | not_reported:none | 11 | not_reported:not_codex | 3 | 28 | 4 | 36 | not_reported:no_authoritative_host_injection_source | not_reported:no_new_report_in_window | not_reported:build_prd_material_refs_not_supplied | [] | [] | [] |",
    "",
  ].join("\n"));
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
    : { value: null, reason: reason ?? "a resume cursor does not run stage-end reflection" };
  const row = {
    record_kind: "stage", task_id: "p9-stage-task", stage: "build-code", source: "p9 fixture",
    created_at: "2026-11-29T01:30:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: specAnalyze,
    evidence: { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
  };
  writeFileSync(join(root, "facts.jsonl"), `${JSON.stringify(row)}\n`);
  return root;
}

test("handoff-contract-consumer: stage-handoff 第 8 行把复盘写成必需消费者", () => {
  const body = readFileSync(join(ROOT, "skills/stage-handoff/SKILL.md"), "utf8");
  const line8 = body.split("\n")[7] ?? "";
  assert.match(line8, /必需消费者/u, "第 8 行必须写明交接是阶段复盘与成本读数的必需消费者");
  assert.doesNotMatch(line8, /不作[^。]*reflection 的消费者/u, "第 8 行不得再写“不作 reflection 的消费者”");
  assert.match(line8, /复盘/u);
  assert.match(line8, /成本/u);
});

test("handoff-contract-consumer: 第五行、下一步行与成本行读出七项与账本", () => {
  const body = readFileSync(join(ROOT, "skills/stage-handoff/SKILL.md"), "utf8");
  assert.match(body, /阶段复盘｜晋升：/u, "第五行格式必须保留");
  assert.match(body, /spec_analyze\.value/u, "第五行必须读 spec_analyze.value 聚合");
  for (const key of ["record_refs", "cost_ref", "promoted", "dismissed", "not_executed"]) {
    assert.ok(body.includes(key), `第五行/聚合合同必须点名 ${key}`);
  }
  assert.match(body, /「下一步」[^\n]*(?:晋升|promoted)/u, "「下一步」行必须引用晋升落点");
  assert.match(body, /成本行[^\n]*账本|账本[^\n]*成本行/u, "成本行必须读同一成本账本");
  const reflection = readFileSync(join(ROOT, "skills/stage-reflection/SKILL.md"), "utf8");
  assert.match(reflection, /七项/u, "stage-reflection 必须定义七项聚合合同");
  for (const key of SEVEN) assert.ok(reflection.includes(key), `七项聚合合同必须逐字点名 ${key}`);
});

test("handoff-contract-consumer: store 读回同一七项聚合", async () => {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module.readStageReflection, "function", "handoff-contract-consumer: task-store 缺 readStageReflection（P9/T030 未交付）");
  const root = fixture();
  const result = await module.readStageReflection(root, { taskId: "p9-stage-task", stage: "build-code" });
  for (const key of SEVEN) assert.ok(Object.hasOwn(result.value, key), `读回必须含 ${key}`);
  assert.deepEqual(result.value.record_refs, ["quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md"]);
  assert.equal(result.value.cost_ref, "main-agent-cost.md#L3");
});

test("handoff-contract-consumer: 没有聚合或记录不可读时抛 STAGE_REFLECTION_MISSING", async () => {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module.readStageReflection, "function", "handoff-contract-consumer: task-store 缺 readStageReflection");
  await assert.rejects(() => module.readStageReflection(fixture({ aggregate: false }), { taskId: "p9-stage-task", stage: "build-code" }), (error) => {
    assert.equal(error.code, "STAGE_REFLECTION_MISSING");
    return true;
  });
  const broken = fixture();
  rmSync(join(broken, "quality/evidence/reflection/unit-2026-11-29-001-p8-unit.md"));
  await assert.rejects(() => module.readStageReflection(broken, { taskId: "p9-stage-task", stage: "build-code" }), (error) => {
    assert.equal(error.code, "STAGE_REFLECTION_MISSING");
    assert.match(error.message, /record_refs|不可读/u);
    return true;
  });
});

test("handoff-contract-consumer: 七项生产者把真实记录与账本行写成聚合", async () => {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module.deriveStageReflection, "function", "handoff-contract-consumer: task-store 缺 deriveStageReflection 七项生产者（P9/T030 未交付）");
  const root = fixture({ aggregate: false });
  const derived = await module.deriveStageReflection(root, { taskId: "p9-stage-task", stage: "build-code" });
  assert.equal(derived.value !== null, true, `有记录与账本时必须产出七项聚合：${derived.reason}`);
  for (const key of SEVEN) assert.ok(Object.hasOwn(derived.value, key), `生产者必须写 ${key}`);
  assert.match(String(derived.value.cost_ref), /^main-agent-cost\.md#L\d+$/u);
});
