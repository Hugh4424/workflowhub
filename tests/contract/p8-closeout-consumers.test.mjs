// P8/T026 — ORACLE-P8-CONSUMER-INPUT / closeout consumers.
// The closeout reads execution-time originals (terminal evidence, four-fact
// handoff envelope, external-write list, real user action, cost readings, risk
// fields). Declarations, merged facts, notifications, placeholders and backfills
// are named refusals; the external-write producer appends immutable records.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const CHAIN = join(ROOT, "tools/cli/check-delivery-claims.mjs");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body.endsWith("\n") ? body : `${body}\n`);
}

function baseRoot() {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-closeout-"));
  roots.push(root);
  mkdirSync(join(root, "quality/evidence/closeout"), { recursive: true });
  write(root, "task.json", JSON.stringify({
    schema_version: "1.0.0", execution_mode: "per_invocation", record_model: "vnext-single-write",
    project_name: "workflowhub", task_id: "p8-closeout", created_at: "2026-11-29T00:00:00.000Z",
    target_repo_root: ROOT, activation_cohort: "post", write_resolution_source: "config",
    baseline_commit: "c5334f16", issue_ids: [], inputs: {},
  }, null, 2));
  writeFileSync(join(root, "facts.jsonl"), "");
  write(root, "final/gate.json", JSON.stringify({ argv: ["node", "tools/cli/run-checks.mjs"], cwd: ROOT, exit_code: 0, stdout_ref: "final/stdout.txt", executed_at: "2026-11-29T06:30:00+08:00" }, null, 2));
  write(root, "final/stdout.txt", "PASS 全部检查通过\n");
  write(root, "facts/checked.md", "# 真实验过\n\nrun-checks 通过。");
  write(root, "facts/missing.md", "# 只是缺件\n\nP9 成本原件未交。");
  write(root, "facts/not-done.md", "# 没有做\n\n没有真实下游接交。");
  write(root, "facts/next.md", "# 下一步\n\nP10 补合同字段。");
  write(root, "cost.md", "# 成本\n活动分钟 42。");
  write(root, "replies/r1.md", "# 用户答复\n\n接受这个风险。");
  return root;
}

function envelope(root, overrides = {}) {
  const body = {
    schema_version: "closeout.v1",
    stage: "build-code",
    final_evidence: { ref: "final/gate.json" },
    four_facts: {
      checked: [{ ref: "facts/checked.md" }],
      missing: [{ ref: "facts/missing.md" }],
      not_done: [{ ref: "facts/not-done.md" }],
      next: [{ ref: "facts/next.md" }],
    },
    external_writes: "quality/evidence/closeout/external-writes",
    real_user_action: { who: "zhipeng", did: "在会话里确认按标准执行 build-code", left: "确认原话", ref: "facts/next.md" },
    cost_readings: { active_minutes: 42, commands: 7, external_wait_minutes: 3, ref: "cost.md" },
    risk_acceptance: [{ risk_id: "RISK-1", user_reply_ref: "replies/r1.md", authorized_scope: "只读诊断" }],
    generated_at: "2026-11-29T07:00:00+08:00",
    ...overrides,
  };
  write(root, "quality/evidence/handoff/build-code-handoff-envelope.json", JSON.stringify(body, null, 2));
  return root;
}

function writes(root, records) {
  const dir = join(root, "quality/evidence/closeout/external-writes");
  mkdirSync(dir, { recursive: true });
  for (const [name, record] of Object.entries(records)) writeFileSync(join(dir, `${name}.json`), `${JSON.stringify(record, null, 2)}\n`);
}

const RECORD = { path: "README.md", original_writer: "p8-dev", action: "append", phase: "P8", source: "task delivery", authorization_ref: "facts/next.md", recorded_at: "2026-11-29T06:40:00+08:00" };

function close(root) {
  const result = spawnSync(process.execPath, [CHAIN, `--task-path=${root}`], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

function refused(name, root, pattern) {
  const run = close(root);
  assert.notEqual(run.code, 0, `${name}: 必须拒绝（实际 ${run.code}）`);
  assert.match(run.out, pattern, `${name}: 拒绝要点名`);
  return run;
}

test("closeout consumers: the good closeout reads the originals and passes", () => {
  const root = baseRoot();
  envelope(root);
  writes(root, { "2026-11-29-001-external-write": RECORD });
  const run = close(root);
  assert.equal(run.code, 0, `好变体必须收口；${run.out}`);
  assert.match(run.out, /closeout: pass/);
});

test("closeout consumers: a declaration-only terminal evidence is refused", () => {
  const root = baseRoot();
  write(root, "final/gate.json", JSON.stringify({ declaration: "已验", summary: "全部通过" }, null, 2));
  envelope(root);
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("声明-only", root, /CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY/);
});

test("closeout consumers: four facts squeezed into one sentence are refused", () => {
  const root = baseRoot();
  envelope(root, { four_facts: "已完成" });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("四类揉一句", root, /CLOSEOUT_FOUR_FACTS_MERGED/);
});

test("closeout consumers: an external-write list with no record leaves the range unknown", () => {
  const root = baseRoot();
  envelope(root);
  refused("无 record", root, /CLOSEOUT_EXTERNAL_WRITES_MISSING/);
});

test("closeout consumers: a real user action written as '已通知' is refused", () => {
  const root = baseRoot();
  envelope(root, { real_user_action: { who: "zhipeng", did: "已通知", left: "无", ref: "facts/next.md" } });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("通知式", root, /CLOSEOUT_NOTIFICATION_ONLY/);
});

test("closeout consumers: dropping any one fact keeps the chain unfinished", () => {
  const root = baseRoot();
  envelope(root, { four_facts: { checked: [{ ref: "facts/checked.md" }], missing: [{ ref: "facts/missing.md" }], not_done: [{ ref: "facts/not-done.md" }], next: [] } });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("抽一类", root, /CLOSEOUT_FOUR_FACTS_MERGED: next/);
});

test("closeout consumers: a missing cost reading is refused", () => {
  const root = baseRoot();
  envelope(root, { cost_readings: null });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("缺成本", root, /CLOSEOUT_COST_MISSING/);
});

test("closeout consumers: a risk acceptance without its reply field is refused", () => {
  const root = baseRoot();
  envelope(root, { risk_acceptance: [{ risk_id: "RISK-1", authorized_scope: "只读诊断" }] });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("缺风险字段", root, /CLOSEOUT_RISK_MISSING/);
});

test("closeout consumers: a placeholder answer is not a fact", () => {
  const root = baseRoot();
  envelope(root, { real_user_action: { who: "zhipeng", did: "确认执行", left: "确认原话", ref: "{ans}" } });
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("占位符", root, /CLOSEOUT_PLACEHOLDER|CLOSEOUT_REAL_USER_MISSING/);
});

test("closeout consumers: a backfilled terminal evidence is refused", () => {
  const root = baseRoot();
  write(root, "final/gate.json", JSON.stringify({ argv: ["node", "x"], cwd: ROOT, exit_code: 0, stdout_ref: "final/stdout.txt", executed_at: "2026-11-29T08:30:00+08:00" }, null, 2));
  envelope(root);
  writes(root, { "2026-11-29-001-external-write": RECORD });
  refused("补录件", root, /CLOSEOUT_BACKFILLED/);
});

test("external write producer: appendRecord writes one immutable record, and an empty write is none.json", () => {
  const root = baseRoot();
  const recordPath = join(root, "record.json");
  writeFileSync(recordPath, JSON.stringify({ path: "README.md", original_writer: "p8-dev", action: "append", phase: "P8", source: "task delivery", authorization_ref: "facts/next.md" }, null, 2));
  const written = spawnSync(process.execPath, [CHAIN, `--task-path=${root}`, `--record-external-write=${recordPath}`], { cwd: ROOT, encoding: "utf8" });
  assert.equal(written.status, 0, `producer 必须成功：${written.stderr}`);
  const dir = join(root, "quality/evidence/closeout/external-writes");
  const files = readdirSync(dir);
  assert.equal(files.length, 1);
  const record = JSON.parse(readFileSync(join(dir, files[0]), "utf8"));
  assert.equal(record.path, "README.md");
  assert.ok(record.recorded_at, "执行时写入 recorded_at");

  const emptyRoot = baseRoot();
  const none = spawnSync(process.execPath, [CHAIN, `--task-path=${emptyRoot}`, "--record-external-write=none"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(none.status, 0, `空写必须成功：${none.stderr}`);
  const noneFiles = readdirSync(join(emptyRoot, "quality/evidence/closeout/external-writes"));
  const noneRecord = JSON.parse(readFileSync(join(emptyRoot, "quality/evidence/closeout/external-writes", noneFiles[0]), "utf8"));
  assert.deepEqual(noneRecord.external_writes, []);
});
