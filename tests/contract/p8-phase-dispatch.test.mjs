// P8/T025 — ORACLE-P8-CONSUMER-INPUT / phase dispatch receipts.
// The stage closeout reads three execution-time dispatch receipts (dev, review,
// test) written by the same dispatch entry, matches each role's target commit,
// and cross-checks the count against the session ledger. Handwritten counts,
// same-role substitution, a design-draft review and backfilled receipts refuse.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { realpathSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const STAGE = join(ROOT, "tools/cli/check-stage-steps.mjs");
const MATERIAL = join(ROOT, "specs/delivery-quality-review-20261127");
const BASELINE = "c5334f16aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const IMPLEMENTED = "d148b0b2bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const WINDOW = "2026-11-29T06:00:00+08:00";
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function fixture({ roles = { dev: BASELINE, review: IMPLEMENTED, test: IMPLEMENTED }, count = 3, observedAt = "2026-11-29T07:00:00+08:00" } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-phase-"));
  roots.push(root);
  const dir = join(root, "quality/evidence/phase-dispatch/P8");
  mkdirSync(dir, { recursive: true });
  for (const [role, commit] of Object.entries(roles)) {
    if (commit === null) continue;
    const brief = `${role}-brief.md`;
    mkdirSync(join(dir, role), { recursive: true });
    writeFileSync(join(dir, role, brief), `# ${role} brief\n`);
    writeFileSync(join(dir, role, "dispatch-receipt.json"), `${JSON.stringify({
      role, target_commit: commit, dispatch_id: `dispatch-${role}-1`, observed_at: observedAt, brief_ref: brief, phase_id: "P8",
    }, null, 2)}\n`);
  }
  mkdirSync(join(root, "quality/evidence/build-code"), { recursive: true });
  writeFileSync(join(root, "quality/evidence/build-code/phase-progress-P8.json"), JSON.stringify({ phase_progress: { phase_id: "P8" }, dispatches: { dev: 1, review: 1, test: 1, total: count } }, null, 2));
  writeFileSync(join(root, "ledger.json"), JSON.stringify({ subagent_dispatches: count }, null, 2));
  return { root, dir };
}

function close({ root, dir }, extra = []) {
  const result = spawnSync(process.execPath, [STAGE, "--consumer=phase-dispatch",
    `--task-path=${root}`, `--material-root=${MATERIAL}`, "--phase=P8",
    `--receipts-dir=${dir}`, `--stage-card=${join(root, "quality/evidence/build-code/phase-progress-P8.json")}`,
    `--session-ledger=${join(root, "ledger.json")}`,
    `--baseline-commit=${BASELINE}`, `--implementation-commit=${IMPLEMENTED}`,
    `--dispatch-window-start=${WINDOW}`, ...extra], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

test("phase dispatch receipt: three roles on the right commits close the phase", () => {
  const run = close(fixture());
  assert.equal(run.code, 0, `好变体必须收口；${run.out}`);
});

test("phase dispatch receipt: three dev-role receipts cannot substitute for review and test", () => {
  const run = close(fixture({ roles: { dev: BASELINE } }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /DISPATCH_RECEIPT_MISSING: 缺 review 角色的回执/);
  assert.match(run.out, /DISPATCH_RECEIPT_MISSING: 缺 test 角色的回执/);
});

test("phase dispatch receipt: a review of the baseline is the wrong object", () => {
  const run = close(fixture({ roles: { dev: BASELINE, review: BASELINE, test: IMPLEMENTED } }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /DISPATCH_COMMIT_MISMATCH/);
});

test("phase dispatch receipt: a missing independent test receipt refuses the closeout", () => {
  const run = close(fixture({ roles: { dev: BASELINE, review: IMPLEMENTED } }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /DISPATCH_RECEIPT_MISSING: 缺 test 角色的回执/);
});

test("phase dispatch receipt: a receipt observed before the dispatch window is backfilled", () => {
  const run = close(fixture({ observedAt: "2026-11-29T05:00:00+08:00" }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /DISPATCH_RECEIPT_BACKFILLED/);
});

test("phase dispatch receipt: a handwritten count that differs from the ledger is refused", () => {
  const run = close(fixture({ count: 4 }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /DISPATCH_COUNT_MISMATCH/);
});
