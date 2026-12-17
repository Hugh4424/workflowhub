// P9/T034 — ORACLE-P9-COST-READING / authoring-originals-required.
// A Phase card is written only with the three execution-time originals and one
// problem-disappearance / adjacent-failure pair. Backfilled originals and
// non-adjacent pairs are named refusals; the store decides, not a text match.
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
const DISPATCH_ID = "dispatch-p9-authoring-001";
const COMMAND = "node --test tests/integration/p9-cost-ledger-migration.node-test.mjs";
const CARD_SUBMITTED = "2026-11-29T02:00:00.000Z";
const THREE = [
  "target-failure",
  "sample-readable",
  "write-set-conflict",
];

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}
function original(kind, { observedAt = "2026-11-29T01:10:00.000Z", dispatchId = DISPATCH_ID, cardPath = "phases/P9.md" } = {}) {
  return {
    kind, dispatch_id: dispatchId, observed_at: observedAt, card_path: cardPath,
    command: kind === "target-failure" ? COMMAND : "shasum -a 256 tests/fixtures/main-agent-cost/dsh-v4.jsonl",
    argv: kind === "target-failure" ? ["node", "--test", "tests/integration/p9-cost-ledger-migration.node-test.mjs"] : ["shasum", "-a", "256", "tests/fixtures/main-agent-cost/dsh-v4.jsonl"],
    cwd: ROOT, exit_code: kind === "target-failure" ? 1 : 0,
    failure_signature: kind === "target-failure" ? "expected 1 but got 0" : "none",
    observation: kind === "sample-readable" ? "读到 24 行会话记录，首行 session.version=4" : "见原件",
    ...(kind === "sample-readable" ? { sample_path: "tests/fixtures/main-agent-cost/dsh-v4.jsonl", sample_sha256: "a".repeat(64) } : {}),
  };
}
function pair({ redInput = "sha-input-001", greenInput = "sha-input-001", pairId = "pair-p9-cost-001", redOk = false } = {}) {
  return {
    pair_id: pairId,
    dispatch_id: DISPATCH_ID,
    command: COMMAND,
    argv: ["node", "--test", "tests/integration/p9-cost-ledger-migration.node-test.mjs"],
    cwd: ROOT,
    red: {
      exit_code: redOk ? 0 : 1, input_sha256: redInput, failure_signature: "ledger_format_invalid: header",
      output_ref: "quality/evidence/p9/authoring/red.output", captured_at: "2026-11-29T03:00:00.000Z", adjacent_change: "T031 迁移前",
    },
    green: {
      exit_code: 0, input_sha256: greenInput, failure_signature: "none",
      output_ref: "quality/evidence/p9/authoring/green.output", captured_at: "2026-11-29T03:05:00.000Z", adjacent_change: "T031 迁移后",
    },
  };
}
function fixture({ observedAt = "2026-11-29T01:10:00.000Z", dispatch = true, missing = null, pairBody = pair(), extra = {} } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-authoring-")));
  roots.push(root);
  writeFileSync(join(root, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-authoring-task",
    created_at: "2026-11-27T00:00:00.000Z", activation_cohort: "post", record_model: "vnext-single-write",
    target_repo_root: ROOT, workspace_root: ROOT, execution_mode: "per_invocation", workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  writeFileSync(join(root, "facts.jsonl"), "");
  write(root, "phases/P9.md", `# Phase P9\n\n本卡于 ${CARD_SUBMITTED} 提交。\n`);
  for (const kind of THREE) {
    if (missing === kind) continue;
    write(root, `quality/evidence/authoring/${kind}.json`, `${JSON.stringify(original(kind, { observedAt, ...extra }), null, 2)}\n`);
    write(root, `quality/evidence/authoring/${kind}.output`, "original output\n");
  }
  write(root, "quality/evidence/p9/authoring/red.output", "ledger_format_invalid: header\n");
  write(root, "quality/evidence/p9/authoring/green.output", "ok\n");
  if (pairBody) write(root, "quality/evidence/authoring/problem-pair.json", `${JSON.stringify(pairBody, null, 2)}\n`);
  if (dispatch) {
    write(root, "quality/evidence/phase-dispatch/P9/dev/dispatch-receipt.json", `${JSON.stringify({
      role: "dev", target_commit: "0".repeat(40), dispatch_id: DISPATCH_ID,
      observed_at: "2026-11-29T01:00:00.000Z", brief_ref: "executor-brief.md", phase_id: "P9",
    }, null, 2)}\n`);
  }
  return root;
}
async function api(name) {
  const module = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  assert.equal(typeof module[name], "function", `authoring-originals-required: task-store 缺 ${name}（P9/T034 未交付）`);
  return module[name];
}

test("authoring-originals-required: build-plan 写卡步骤声明三原件与成对件", () => {
  const steps = JSON.parse(readFileSync(join(ROOT, "skills/legacy/2026-12-14-original/workflows/build-plan/steps.json"), "utf8")).steps;
  const step = steps.find((item) => item.step_slug === "spec-plan");
  const kinds = (step.required_inputs ?? []).map((item) => item.kind);
  for (const kind of ["authoring_original", "authoring_problem_pair"]) {
    assert.ok(kinds.includes(kind), `写卡步骤必须声明 ${kind} 必需输入（实际 ${kinds.join(",")}）`);
  }
  const originals = (step.required_inputs ?? []).filter((item) => item.kind === "authoring_original").map((item) => item.uri_or_path);
  assert.deepEqual(originals.sort(), ["quality/evidence/authoring/sample-readable.json", "quality/evidence/authoring/target-failure.json", "quality/evidence/authoring/write-set-conflict.json"].sort());
  const pair = (step.required_inputs ?? []).find((item) => item.kind === "authoring_problem_pair");
  assert.equal(pair.uri_or_path, "quality/evidence/authoring/problem-pair.json");
});

test("authoring-originals-required: 三原件齐且早于卡片提交时放行", async () => {
  const readAuthoringOriginals = await api("readAuthoringOriginals");
  const root = fixture();
  const result = await readAuthoringOriginals({ taskPath: root });
  assert.equal(result.ok, true, `三原件齐必须放行：${result.reason}`);
  assert.equal(result.status, "present");
  assert.equal(result.originals.length, 3);
  for (const row of result.originals) {
    assert.equal(row.dispatch_id, DISPATCH_ID);
    assert.equal(row.observed_at, "2026-11-29T01:10:00.000Z");
    assert.equal(row.card_path, "phases/P9.md");
  }
});

test("authoring-originals-required: 缺一份或晚于卡片提交都退 AUTHORING_EVIDENCE_BACKFILLED", async () => {
  const readAuthoringOriginals = await api("readAuthoringOriginals");
  const missing = fixture({ missing: "sample-readable" });
  await assert.rejects(() => readAuthoringOriginals({ taskPath: missing }), (error) => {
    assert.equal(error.code, "AUTHORING_EVIDENCE_MISSING", "缺件是缺件，不能被判成回填件");
    assert.match(error.message, /sample-readable|缺/u);
    return true;
  });
  const backfilled = fixture({ observedAt: "2026-11-29T05:00:00.000Z" });
  await assert.rejects(() => readAuthoringOriginals({ taskPath: backfilled }), (error) => {
    assert.equal(error.code, "AUTHORING_EVIDENCE_BACKFILLED");
    return true;
  });
  const noDispatch = fixture({ dispatch: false });
  await assert.rejects(() => readAuthoringOriginals({ taskPath: noDispatch }), (error) => {
    assert.equal(error.code, "AUTHORING_EVIDENCE_BACKFILLED");
    return true;
  });
});

test("authoring-originals-required: 问题消失成对件同源时放行，不同源退 PAIR_NOT_ADJACENT", async () => {
  const verifyProblemPair = await api("verifyProblemPair");
  const root = fixture();
  const result = await verifyProblemPair({ taskPath: root });
  assert.equal(result.ok, true, `同源成对件必须放行：${result.reason}`);
  assert.equal(result.pair_id, "pair-p9-cost-001");
  assert.equal(result.red.exit_code, 1);
  assert.equal(result.green.exit_code, 0);
  const differentInput = fixture({ pairBody: pair({ greenInput: "sha-other" }) });
  await assert.rejects(() => verifyProblemPair({ taskPath: differentInput }), (error) => {
    assert.equal(error.code, "PAIR_NOT_ADJACENT");
    return true;
  });
  const redPassed = fixture({ pairBody: pair({ redOk: true }) });
  await assert.rejects(() => verifyProblemPair({ taskPath: redPassed }), (error) => {
    assert.equal(error.code, "PAIR_NOT_ADJACENT");
    return true;
  });
  const differentPair = fixture({ pairBody: { ...pair(), pair_id: "pair-p9-cost-002" } });
  const result2 = await verifyProblemPair({ taskPath: differentPair });
  assert.equal(result2.ok, true, "不同 pair_id 的另一对只要自身同源也可放行");
});

test("authoring-originals-required: P8 写卡读取面读同一 store，缺件与不同源都具名", async () => {
  const good = fixture();
  const checker = await import(pathToFileURL(join(ROOT, "tools/cli/check-stage-steps.mjs")).href);
  assert.equal(typeof checker.authoringOriginalsGaps, "function", "P8 写卡读取面 authoringOriginalsGaps 必须存在");
  const goodGaps = await checker.authoringOriginalsGaps({ taskPath: good });
  assert.deepEqual(goodGaps, [], `P8 读取面对三原件齐的夹具必须放行：${goodGaps.join("；")}`);
  const backfilled = fixture({ observedAt: "2026-11-29T05:00:00.000Z" });
  const backfilledGaps = await checker.authoringOriginalsGaps({ taskPath: backfilled });
  assert.ok(backfilledGaps.some((gap) => /AUTHORING_EVIDENCE_BACKFILLED/u.test(gap)), `回填件必须被具名拒绝：${backfilledGaps.join("；")}`);
  const differentInput = fixture({ pairBody: pair({ greenInput: "sha-other" }) });
  const pairGaps = await checker.authoringOriginalsGaps({ taskPath: differentInput });
  assert.ok(pairGaps.some((gap) => /PAIR_NOT_ADJACENT/u.test(gap)), `不同源成对件必须被具名拒绝：${pairGaps.join("；")}`);
});
