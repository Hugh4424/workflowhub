// P8/T024 — ORACLE-P8-CONSUMER-INPUT / invalidation consumer.
// A supersede row must carry six responsibility labels (with time), a readable
// new basis and an existing handover owner; build-plan step 1 must then leave a
// read-back proving the affected first card actually changed to the new basis.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { realpathSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const CHAIN = join(ROOT, "tools/cli/check-decision-log-chain.mjs");
const STAGE = join(ROOT, "tools/cli/check-stage-steps.mjs");
const MATERIAL = join(ROOT, "specs/delivery-quality-review-20261127");
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

const CARD_BEFORE = "# 首卡\n\n## 改什么\n\n按旧依据改。\n";
const CARD_AFTER = "# 首卡\n\n## 改什么\n\n按 basis.md#新策略 改。\n";
const sha = (text) => createHash("sha256").update(text).digest("hex");

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body.endsWith("\n") ? body : `${body}\n`);
}

function fixture({ row = ROW, basis = true, readback = "changed", cardAfter = CARD_AFTER } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-invalidation-"));
  roots.push(root);
  write(root, "task.json", JSON.stringify({ schema_version: "1.0.0", task_id: "p8-invalidation", project_name: "workflowhub", target_repo_root: ROOT }, null, 2));
  write(root, "facts.jsonl", "");
  write(root, "quality/evidence/decision-log-refs/owners.json", JSON.stringify({ owners: ["p8-dev", "p8-test-reader"] }));
  if (basis) write(root, "quality/evidence/decision-log-refs/basis.md", "# 新策略\n\n新依据正文：改成读收敛清单。\n");
  write(root, "quality/evidence/build-plan/first-card.md", cardAfter);
  write(root, "decision-log.md", `# 决策日志\n\n## 变更\n\n${row}\n`);
  if (readback !== null) {
    const line = readFileSync(join(root, "decision-log.md"), "utf8").split("\n").findIndex((value) => value.startsWith("- 失效行")) + 1;
    const record = readback === "unchanged"
      ? { rows: [{ invalidation_line: line, label: "p8-dev", owner: "p8-test-reader", cards: [{ ref: "quality/evidence/build-plan/first-card.md", before_sha256: sha(CARD_BEFORE), after_sha256: sha(CARD_BEFORE), new_basis_ref: "quality/evidence/decision-log-refs/basis.md#新策略" }] }] }
      : { rows: [{ invalidation_line: line, label: "p8-dev", owner: "p8-test-reader", cards: [{ ref: "quality/evidence/build-plan/first-card.md", before_sha256: sha(CARD_BEFORE), after_sha256: sha(cardAfter), new_basis_ref: "quality/evidence/decision-log-refs/basis.md#新策略" }] }] };
    write(root, "quality/evidence/build-plan/step1-invalidation-readback.json", JSON.stringify(record, null, 2));
  }
  return root;
}

const ROW = "- 失效行：标注人：p8-dev；时间：2026-11-29T09:00:00+08:00；理由：旧依据把阶段写错；新依据：quality/evidence/decision-log-refs/basis.md#新策略；受影响位置：包15 首卡「改什么」；接手人：p8-test-reader；修改权：用户；步骤：build-plan 第 1 步；阶段：build-plan";

function chain(root) {
  const result = spawnSync(process.execPath, [CHAIN, "--file", join(root, "decision-log.md"), "--source-root", root], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

function consumer(root) {
  const result = spawnSync(process.execPath, [STAGE, "--consumer=invalidation-readback", `--task-path=${root}`, `--material-root=${MATERIAL}`, `--decision-log=${join(root, "decision-log.md")}`], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

test("invalidation consumer: a complete supersede row passes the checker and step 1 changes the card", () => {
  const root = fixture();
  const checked = chain(root);
  assert.equal(checked.code, 0, `好变体必须通过检查器；${checked.out}`);
  assert.match(checked.out, /invalidation rows: 1 active/);
  const read = consumer(root);
  assert.equal(read.code, 0, `好变体的第 1 步读回必须通过；${read.out}`);
});

test("invalidation consumer: a missing responsibility label is non-zero", () => {
  const root = fixture({ row: ROW.replace(/；时间：[^；]+/u, "") });
  const checked = chain(root);
  assert.notEqual(checked.code, 0, "缺时间仍通过即失败");
  assert.match(checked.out, /INVALIDATION_INCOMPLETE: 第 \d+ 行缺 时间/);
});

test("invalidation consumer: an unreadable new basis is non-zero", () => {
  const root = fixture({ basis: false });
  const checked = chain(root);
  assert.notEqual(checked.code, 0, "新依据读不到仍通过即失败");
  assert.match(checked.out, /INVALIDATION_BASIS_UNREADABLE/);
});

test("invalidation consumer: a handover owner that does not exist is non-zero", () => {
  const root = fixture({ row: ROW.replace("接手人：p8-test-reader", "接手人：nobody-in-roster") });
  const checked = chain(root);
  assert.notEqual(checked.code, 0, "接手人不存在仍通过即失败");
  assert.match(checked.out, /INVALIDATION_OWNER_UNKNOWN/);
});

test("invalidation consumer: an unchanged first card stops build-plan step 1", () => {
  const root = fixture({ readback: "unchanged", cardAfter: CARD_BEFORE });
  const read = consumer(root);
  assert.notEqual(read.code, 0, "首卡字节没变仍放行即失败");
  assert.match(read.out, /FIRST_CARD_UNCHANGED/);
});

test("invalidation consumer: an active row without any step-1 read-back is refused", () => {
  const root = fixture({ readback: null });
  const read = consumer(root);
  assert.notEqual(read.code, 0);
  assert.match(read.out, /INVALIDATION_READBACK_MISSING/);
});
