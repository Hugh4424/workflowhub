// P9/T033 — ORACLE-P9-COST-READING / execution-time-capture-only.
// A declared-step evidence entry is only accepted when it carries a real capture
// receipt (argv/cwd/exit_code/started_at), the dispatch that produced it, and a
// store-stamped written_at. A readback relabelled as capture is refused by name.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { realpathSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const WORKSPACE = ROOT;
const DISPATCH_ID = "dispatch-p9-evidence-001";
const COMMAND = "node --test tests/contract/p9-step-evidence-provenance.test.mjs";

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}
function fixture({ receipt = {}, dispatch = true, receiptRel = "quality/tests/2026-11-29-001-capture.json" } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-evidence-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-evidence-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  write(root, "quality/evidence/steps/build-code-2.json", `${JSON.stringify({
    task_id: "p9-evidence-task", source: "workflows/build-code/steps.json", step_slug: "write-red-tests",
    reader: "p9 fixture", inputs: ["RED capture"], observation: "read back", criteria_ref: "workflows/build-code/SKILL.md#方法",
    conclusion: "completed", limits: [],
  }, null, 2)}\n`);
  const stageRow = {
    record_kind: "stage", task_id: "p9-evidence-task", stage: "build-code", source: "p9 fixture",
    created_at: "2026-11-29T02:00:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: { value: null, reason: "no stage reflection yet" },
    evidence: { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
  };
  writeFileSync(join(root, "facts.jsonl"), `${JSON.stringify(stageRow)}\n`);
  if (dispatch) {
    write(root, "quality/evidence/phase-dispatch/P9/dev/dispatch-receipt.json", `${JSON.stringify({
      role: "dev", target_commit: "0".repeat(40), dispatch_id: DISPATCH_ID,
      observed_at: "2026-11-29T01:00:00.000Z", brief_ref: "executor-brief.md", phase_id: "P9",
    }, null, 2)}\n`);
  }
  const body = {
    task_id: "p9-evidence-task", argv: ["node", "--test", "tests/contract/p9-step-evidence-provenance.test.mjs"],
    cwd: WORKSPACE, exit_code: 0, started_at: "2026-11-29T03:00:00.000Z", ended_at: "2026-11-29T03:01:00.000Z",
    output_ref: "quality/tests/2026-11-29-001-capture.output",
    signal: null, timed_out: false, cancelled: false, truncated: false,
    ...receipt,
  };
  for (const key of Object.keys(body)) if (body[key] === undefined) delete body[key];
  write(root, receiptRel, `${JSON.stringify(body, null, 2)}\n`);
  write(root, "quality/tests/2026-11-29-001-capture.output", "ok\n");
  // The Phase card is the existing source of truth for "which command this step
  // must run"; the store reconciles the receipt argv against it.
  const materialRoot = join(root, "materials");
  write(root, "materials/phases/P9-fixture.md", [
    "# Phase P9 fixture",
    "",
    "| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据 |",
    "| --- | --- | --- | --- | --- |",
    `| 证据 | T033 | RED | \`${COMMAND}\` 与 \`1\` | x |`,
    `| 证据 | T033 | GREEN | \`${COMMAND}\` 与 \`0\` | x |`,
    "",
  ].join("\n"));
  return { root, receiptRef: receiptRel, materialRoot };
}
function base({ root, receiptRef, materialRoot }) {
  return {
    materialRoot,
    taskId: "p9-evidence-task", stage: "build-code", source: "workflows/build-code/steps.json", stepSlug: "write-red-tests",
    ref: "quality/evidence/steps/build-code-2.json", sha256: sha(readFileSync(join(root, "quality/evidence/steps/build-code-2.json"))),
    command: COMMAND, exitCode: 0, failureSignature: "none",
    receiptRef, receiptKind: "capture", dispatchId: DISPATCH_ID,
  };
}
async function api(name) {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module[name], "function", `execution-time-capture-only: task-store 缺 ${name}（P9/T033 未交付）`);
  return module[name];
}

test("execution-time-capture-only: 真捕获写入通过，written_at 由 store 盖章", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  const before = readFileSync(join(plan.root, "facts.jsonl"), "utf8");
  const started = Date.now();
  const result = await appendStepEvidence(plan.root, base(plan));
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  const entry = rows.find((row) => row.record_kind === "stage").evidence.value[0];
  assert.equal(entry.receipt_ref, plan.receiptRef);
  assert.equal(entry.receipt_kind, "capture");
  assert.equal(entry.dispatch_id, DISPATCH_ID);
  const writtenAt = Date.parse(entry.written_at);
  assert.ok(Number.isFinite(writtenAt), `written_at 必须由 store 盖章：${entry.written_at}`);
  assert.ok(writtenAt >= started - 2000, "written_at 必须是本次写入时刻");
  assert.equal(entry.started_at, "2026-11-29T03:00:00.000Z");
  assert.notEqual(before, readFileSync(join(plan.root, "facts.jsonl"), "utf8"));
  assert.equal(result.slot.step_slug, "write-red-tests");
});

test("execution-time-capture-only: 调用方传 written_at 被拒", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  await assert.rejects(() => appendStepEvidence(plan.root, { ...base(plan), writtenAt: "2026-11-29T02:00:00.000Z" }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_WRITTEN_AT_CALLER");
    return true;
  });
});

test("execution-time-capture-only: 只给 ref/sha256 或收据缺项退 STEP_EVIDENCE_RECEIPT_INCOMPLETE", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const bare = fixture();
  const withoutReceipt = { ...base(bare) };
  delete withoutReceipt.receiptRef;
  delete withoutReceipt.receiptKind;
  await assert.rejects(() => appendStepEvidence(bare.root, withoutReceipt), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_RECEIPT_INCOMPLETE");
    return true;
  });
  for (const missing of ["argv", "cwd", "exit_code", "started_at"]) {
    const plan = fixture({ receipt: { [missing]: undefined } });
    await assert.rejects(() => appendStepEvidence(plan.root, base(plan)), (error) => {
      assert.equal(error.code, "STEP_EVIDENCE_RECEIPT_INCOMPLETE", `缺 ${missing} 必须退 RECEIPT_INCOMPLETE`);
      assert.match(error.message, new RegExp(missing, "u"), `必须点名缺 ${missing}`);
      return true;
    });
  }
});

test("execution-time-capture-only: 回填件改标 capture 退 STEP_EVIDENCE_NOT_AT_EXECUTION", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture({ receipt: { started_at: "2026-11-26T08:00:00.000Z", ended_at: "2026-11-26T08:01:00.000Z" } });
  await assert.rejects(() => appendStepEvidence(plan.root, base(plan)), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_NOT_AT_EXECUTION");
    return true;
  });
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  assert.equal(rows[0].evidence.value, null, "被拒的改标件不得落盘");
});

test("execution-time-capture-only: 派发不匹配与回填时刻各退具名码", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  const noDispatch = fixture({ dispatch: false });
  await assert.rejects(() => appendStepEvidence(noDispatch.root, base(noDispatch)), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_DISPATCH_MISMATCH");
    return true;
  });
  const plan = fixture();
  assert.equal(typeof module.verifyStepEvidenceProvenance, "function", "execution-time-capture-only: task-store 缺 verifyStepEvidenceProvenance");
  const written = await appendStepEvidence(plan.root, base(plan));
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  const stage = rows.find((row) => row.record_kind === "stage");
  const backfilled = { ...stage.evidence.value[0], written_at: "2026-11-29T01:00:00.000Z" };
  await assert.rejects(() => module.verifyStepEvidenceProvenance({ taskRoot: plan.root, taskId: "p9-evidence-task", entry: backfilled }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_BACKFILLED");
    return true;
  });
  assert.ok(written.ref);
});

test("execution-time-capture-only: 历史事实原字节不动，步骤表声明必需证据字段", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  const before = sha(readFileSync(join(plan.root, "facts.jsonl")));
  await appendStepEvidence(plan.root, base(plan));
  for (const stage of ["make-decision", "build-plan", "build-prd", "build-code"]) {
    const steps = JSON.parse(readFileSync(join(ROOT, `workflows/${stage}/steps.json`), "utf8")).steps;
    const step = steps.find((item) => item.step_slug === "closeout") ?? steps.at(-1);
    const fields = step.required_evidence ?? [];
    for (const field of ["receipt_ref", "receipt_kind", "dispatch_id", "argv", "cwd", "exit_code", "started_at"]) {
      assert.ok(fields.includes(field), `${stage} 第 ${step.step_id} 步必须声明必需证据 ${field}`);
    }
    assert.equal(fields.includes("written_at"), false, "written_at 由 store 生成，不列调用方必需字段");
  }
  const historical = JSON.parse(readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n")[0]);
  assert.equal(historical.source, "p9 fixture", "历史行来源不变");
  assert.notEqual(sha(readFileSync(join(plan.root, "facts.jsonl"))), before);
  const dispatchBytes = readFileSync(join(plan.root, "quality/evidence/phase-dispatch/P9/dev/dispatch-receipt.json"));
  assert.equal(sha(dispatchBytes), sha(readFileSync(join(plan.root, "quality/evidence/phase-dispatch/P9/dev/dispatch-receipt.json"))));
});

test("execution-time-capture-only: 带四项但没有捕获信封的读回件改标 capture 被拒", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  // A human readback: the four fields plus the reader's own identity, no execution envelope.
  writeFileSync(join(plan.root, plan.receiptRef), `${JSON.stringify({
    task_id: "p9-evidence-task", argv: ["node", "--test", "tests/contract/p9-step-evidence-provenance.test.mjs"],
    cwd: WORKSPACE, exit_code: 0, started_at: "2026-11-29T03:00:00.000Z",
    reader: "收口补录读者", verified: true, read_at: "2026-11-29T03:30:00.000Z",
  }, null, 2)}\n`);
  await assert.rejects(() => appendStepEvidence(plan.root, base(plan)), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_NOT_AT_EXECUTION");
    return true;
  });
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  assert.equal(rows[0].evidence.value, null, "改标件不得落盘");
});

test("execution-time-capture-only: 别的工作区里跑出的真捕获（含完整信封）改标后仍被拒", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  // F-01 shape: a real `captureCommand` receipt captured in ANOTHER task's
  // worktree (a `sed` read of a document), with the full execution envelope and
  // every receipt field present. Relabelling it `capture` must still fail,
  // because the execution did not happen in this task's worktrees.
  const plan = fixture();
  writeFileSync(join(plan.root, plan.receiptRef), `${JSON.stringify({
    argv: ["sed", "-n", "1550,1575p", "specs/delivery-quality-code-20261124/decision-log.md"],
    cwd: "/tmp/another-task-worktree",
    exit_code: 0, signal: null, timed_out: false, cancelled: false, truncated: false,
    started_at: "2026-11-29T03:00:00.000Z", ended_at: "2026-11-29T03:00:05.000Z",
    output_ref: "quality/tests/2026-11-29-001-capture.output",
  }, null, 2)}\n`);
  await assert.rejects(() => appendStepEvidence(plan.root, {
    ...base(plan), command: "sed -n 1550,1575p specs/delivery-quality-code-20261124/decision-log.md",
  }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_NOT_AT_EXECUTION");
    assert.match(error.message, /不在本任务的工作区/u, "必须点名执行不在本任务工作区");
    return true;
  });
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  assert.equal(rows[0].evidence.value, null, "别处的捕获件不得落盘");
});

test("execution-time-capture-only: 收据声明的任务不是本任务时退 STEP_EVIDENCE_NOT_AT_EXECUTION", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture({ receipt: { task_id: "delivery-quality-code-20261124" } });
  await assert.rejects(() => appendStepEvidence(plan.root, base(plan)), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_NOT_AT_EXECUTION");
    assert.match(error.message, /属于任务/u);
    return true;
  });
});

test("execution-time-capture-only: 收据 argv 必须是 Phase 卡声明的门禁命令，读文件命令被拒", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  const materialRoot = plan.materialRoot;
  // A capture of a read command: full execution envelope, real dispatch, real time window.
  const readCommand = ["sed", "-n", "1,120p", "phases/P9-fixture.md"];
  const receiptPath = join(plan.root, plan.receiptRef);
  const receipt = JSON.parse(readFileSync(receiptPath, "utf8"));
  writeFileSync(receiptPath, `${JSON.stringify({ ...receipt, argv: readCommand, command: readCommand.join(" ") }, null, 2)}\n`);
  await assert.rejects(() => appendStepEvidence(plan.root, {
    ...base(plan), command: readCommand.join(" "), materialRoot,
  }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_NOT_AT_EXECUTION");
    return true;
  });
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  assert.equal(rows[0].evidence.value, null, "读文件命令不得落盘");
});

test("execution-time-capture-only: 读不到卡上门禁命令时退 STEP_EVIDENCE_GATE_COMMAND_UNAVAILABLE", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  const emptyRoot = join(plan.root, "no-cards");
  mkdirSync(emptyRoot, { recursive: true });
  await assert.rejects(() => appendStepEvidence(plan.root, { ...base(plan), materialRoot: emptyRoot }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_GATE_COMMAND_UNAVAILABLE");
    return true;
  });
});

test("execution-time-capture-only: 命中卡上多条命令中的一条即放行，并记 gate_command_ref", async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = fixture();
  const result = await appendStepEvidence(plan.root, base(plan));
  const rows = readFileSync(join(plan.root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
  const entry = rows[0].evidence.value[0];
  assert.match(entry.gate_command_ref, /P9-fixture\.md#L\d+$/u);
  assert.equal(result.slot.step_slug, "write-red-tests");
});

// ---------------------------------------------------------------------------
// P2/T006 — ORACLE-PAR-STEP-EVIDENCE: 两个 Phase 同时改代码时，步证据各归各行。
//
// 这一组只判「evidence 落哪一行」。三条反向断言是卡里写死的：要不到本 Phase 的
// 行、同 Phase 命中多条、以及历史单行无游标的兼容分支。既有 12 条用例不受影响：
// 它们用的单行夹具没有 phase_progress，走的就是兼容分支。
const PAR_ORACLE = "ORACLE-PAR-STEP-EVIDENCE";
const PAR_SOURCE = "workflows/build-code/steps.json";
const PAR_SLUG = "write-red-tests";
const PAR_COMMAND = "node --test tests/contract/p9-step-evidence-provenance.test.mjs";
// 两个 Phase 的两条派发回执各带自己的 phase_id：写入侧按派发身份选行。
const PAR_PHASES = [
  { phase: "P1", task: "T001", dispatch: "dispatch-p2-par-p1", recordedAt: "2026-11-29T01:00:00.000Z" },
  { phase: "P2", task: "T002", dispatch: "dispatch-p2-par-p2", recordedAt: "2026-11-29T02:00:00.000Z" },
];
function parRow({ phase, task, recordedAt, evidence = null }) {
  return {
    record_kind: "stage", task_id: "p9-evidence-task", stage: "build-code", source: `p2 par fixture ${phase}`,
    created_at: "2026-11-29T02:00:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: { value: null, reason: "no stage reflection yet" },
    evidence: evidence ? { value: evidence } : { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
    phase_progress: { phase_id: phase, task_id: task, phases_head: "a".repeat(40), base_head: "b".repeat(40), recorded_at: recordedAt },
  };
}
// 两条 build-code 行各带自己的 phase_progress；两条派发回执各带自己的 phase_id。
// 每条派发配一份自己的捕获收据，这样两次写入各自独立、不会共用同一份回执。
function parFixture({ phases = PAR_PHASES, rows = null } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-par-evidence-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-evidence-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  writeFileSync(join(root, "facts.jsonl"), `${(rows ?? phases.map(parRow)).map((row) => JSON.stringify(row)).join("\n")}\n`);
  const materialRoot = join(root, "materials");
  for (const { phase, task, dispatch } of phases) {
    write(root, `quality/evidence/phase-dispatch/${phase}/dev/dispatch-receipt.json`, `${JSON.stringify({
      role: "dev", target_commit: "0".repeat(40), dispatch_id: dispatch,
      observed_at: "2026-11-29T01:00:00.000Z", brief_ref: "executor-brief.md", phase_id: phase,
    }, null, 2)}\n`);
    const capture = `quality/tests/2026-11-29-${phase}-capture.json`;
    write(root, capture, `${JSON.stringify({
      task_id: "p9-evidence-task", argv: ["node", "--test", "tests/contract/p9-step-evidence-provenance.test.mjs"],
      cwd: WORKSPACE, exit_code: 0, started_at: "2026-11-29T03:00:00.000Z", ended_at: "2026-11-29T03:01:00.000Z",
      output_ref: `quality/tests/2026-11-29-${phase}-capture.output`,
      signal: null, timed_out: false, cancelled: false, truncated: false,
    }, null, 2)}\n`);
    write(root, `quality/tests/2026-11-29-${phase}-capture.output`, `${phase} ok\n`);
    write(root, "materials/phases/P9-fixture.md", [
      "# Phase P9 fixture", "", "| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据 |", "| --- | --- | --- | --- | --- |",
      `| 证据 | T033 | RED | \`${PAR_COMMAND}\` 与 \`1\` | x |`,
      `| 证据 | T033 | GREEN | \`${PAR_COMMAND}\` 与 \`0\` | x |`, "",
    ].join("\n"));
  }
  return { root, materialRoot, phases };
}
function parBase(plan, phase) {
  const { phases } = plan;
  const found = phases.find((entry) => entry.phase === phase);
  const ref = `quality/evidence/steps/build-code-2-${phase}.json`;
  write(plan.root, ref, `${JSON.stringify({
    task_id: "p9-evidence-task", source: PAR_SOURCE, step_slug: PAR_SLUG, reader: "p2 par fixture",
    inputs: [`${phase} RED capture`], observation: "read back", criteria_ref: "workflows/build-code/SKILL.md#方法",
    conclusion: "completed", limits: [],
  }, null, 2)}\n`);
  return {
    materialRoot: plan.materialRoot, taskId: "p9-evidence-task", stage: "build-code",
    source: PAR_SOURCE, stepSlug: PAR_SLUG, ref,
    sha256: sha(readFileSync(join(plan.root, ref))), command: PAR_COMMAND, exitCode: 0, failureSignature: "none",
    receiptRef: `quality/tests/2026-11-29-${phase}-capture.json`, receiptKind: "capture", dispatchId: found.dispatch,
  };
}
const parRows = (root) => readFileSync(join(root, "facts.jsonl"), "utf8").trim().split("\n").map(JSON.parse);
const evidenceRefs = (row) => (row?.evidence?.value ?? []).map((entry) => entry.ref);

test(`${PAR_ORACLE}: 两 Phase 各写一份步证据，各落自己行（并发同时发出）`, async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const plan = parFixture();
  // 卡里写死：用 Promise.all 同时发出，先后调用证不了并发时不丢写。
  const [first, second] = await Promise.all([
    appendStepEvidence(plan.root, parBase(plan, "P1")),
    appendStepEvidence(plan.root, parBase(plan, "P2")),
  ]);
  assert.equal(first.action, "inserted");
  assert.equal(second.action, "inserted");
  const rows = parRows(plan.root);
  assert.equal(rows.length, 2, "两 Phase 各写一次后，facts.jsonl 必须仍是两条 build-code 行");
  const p1 = rows.find((row) => row.phase_progress?.phase_id === "P1");
  const p2 = rows.find((row) => row.phase_progress?.phase_id === "P2");
  assert.ok(p1 && p2, "两条行必须各带自己的 phase_id");
  assert.equal(p1.phase_progress.task_id, "T001");
  assert.equal(p2.phase_progress.task_id, "T002");
  assert.deepEqual(evidenceRefs(p1), ["quality/evidence/steps/build-code-2-P1.json"], "P1 行只含 P1 那份");
  assert.deepEqual(evidenceRefs(p2), ["quality/evidence/steps/build-code-2-P2.json"], "P2 行只含 P2 那份");
});

test(`${PAR_ORACLE}: 要不到本 Phase 的行时具名拒绝，facts.jsonl 字节不变`, async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  // 只有 P1 的行，却拿 P4 的派发去写：现状会回落当前行，写成无声错行。
  const plan = parFixture({ phases: PAR_PHASES, rows: [parRow(PAR_PHASES[0])] });
  write(plan.root, "quality/evidence/phase-dispatch/P4/dev/dispatch-receipt.json", `${JSON.stringify({
    role: "dev", target_commit: "0".repeat(40), dispatch_id: "dispatch-p2-par-p4",
    observed_at: "2026-11-29T01:00:00.000Z", brief_ref: "executor-brief.md", phase_id: "P4",
  }, null, 2)}\n`);
  const before = readFileSync(join(plan.root, "facts.jsonl"));
  await assert.rejects(() => appendStepEvidence(plan.root, {
    ...parBase(plan, "P1"), dispatchId: "dispatch-p2-par-p4",
    ref: "quality/evidence/steps/build-code-2-P4.json",
    receiptRef: "quality/tests/2026-11-29-P1-capture.json",
  }), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_PHASE_ROW_MISSING", "要不到本 Phase 的行必须具名拒绝");
    assert.match(error.message, /P4/u, "拒词要点名是哪个 Phase 缺行");
    return true;
  });
  assert.deepEqual(readFileSync(join(plan.root, "facts.jsonl")), before, "被拒的写入不得改动 facts.jsonl 一个字节");
  assert.deepEqual(evidenceRefs(parRows(plan.root)[0]), [], "P1 行不得多出别人的证据");
});

test(`${PAR_ORACLE}: 同 Phase 命中多条行时具名拒绝，不按行序挑一条`, async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const duplicated = { ...parRow(PAR_PHASES[0]), source: "p2 par duplicate" };
  const plan = parFixture({ phases: PAR_PHASES, rows: [parRow(PAR_PHASES[0]), duplicated] });
  const before = readFileSync(join(plan.root, "facts.jsonl"));
  await assert.rejects(() => appendStepEvidence(plan.root, parBase(plan, "P1")), (error) => {
    assert.equal(error.code, "STEP_EVIDENCE_PHASE_AMBIGUOUS", "同 Phase 多条行必须具名拒绝");
    assert.match(error.message, /P1/u);
    return true;
  });
  assert.deepEqual(readFileSync(join(plan.root, "facts.jsonl")), before, "被拒的写入不得改动 facts.jsonl");
});

test(`${PAR_ORACLE}: 历史单行无游标的数据仍照旧写（兼容分支不许丢）`, async () => {
  const appendStepEvidence = await api("appendStepEvidence");
  const legacy = { ...parRow(PAR_PHASES[0]) };
  delete legacy.phase_progress;
  const plan = parFixture({ phases: PAR_PHASES, rows: [legacy] });
  const input = { ...parBase(plan, "P1") };
  // 无 Phase 身份的写入沿用当前行：把派发换成不带 phase_id 的那条。
  write(plan.root, "quality/evidence/phase-dispatch/P9/dev/dispatch-receipt.json", `${JSON.stringify({
    role: "dev", target_commit: "0".repeat(40), dispatch_id: "dispatch-p2-par-legacy",
    observed_at: "2026-11-29T01:00:00.000Z", brief_ref: "executor-brief.md",
  }, null, 2)}\n`);
  const result = await appendStepEvidence(plan.root, { ...input, dispatchId: "dispatch-p2-par-legacy" });
  assert.equal(result.action, "inserted");
  const rows = parRows(plan.root);
  assert.equal(rows.length, 1, "历史单行数据不得因为分键多出一条行");
  assert.deepEqual(evidenceRefs(rows[0]), [input.ref]);
});

