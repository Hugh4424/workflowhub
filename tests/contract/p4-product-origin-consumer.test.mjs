// P4/T008 B2–B3b — a unit product is accepted only when the `origin` in its
// header is the brief of the CURRENT dispatch. The negative case that used to be
// accepted everywhere is `roles/negative/forged-origin-unit.md`: a real product
// header whose origin points at another round's real brief.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { productOriginGaps } from "../../tools/cli/check-stage-steps.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function put(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}

function fixture(origin) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p4-product-origin-")));
  roots.push(root);
  put(root, "quality/evidence/build-code/P4/cadence/regular-dispatch/reviewer-brief.md", "# 本轮 reviewer brief\n\nunit=decision-maker\n");
  put(root, "quality/evidence/build-code/P2/baseline/briefs/reviewer-brief.md", "# 别一轮的 reviewer brief\n\nunit=decision-maker\n");
  put(root, "quality/evidence/phase-dispatch/P4/dev/dispatch-receipt.json", JSON.stringify({
    role: "dev", dispatch_id: "dispatch-p4-origin", target_commit: "0".repeat(40),
    observed_at: "2026-11-28T23:00:00+08:00", brief_ref: CURRENT, phase_id: "P4",
  }));
  put(root, "quality/evidence/build-code/P4/roles/unit-review.readback.md", [
    "agent: p4-tester",
    "dispatched_at: 2026-11-28T23:22:00+08:00",
    "reviewer: p4-tester",
    "designer: phase4-dev",
    `origin: ${origin}`,
    "",
    "# 单元审查回传",
    "",
    "冷读栏与对抗栏见下。",
    "",
  ].join("\n"));
  return root;
}

const CURRENT = "quality/evidence/build-code/P4/cadence/regular-dispatch/reviewer-brief.md";
const FOREIGN = "quality/evidence/build-code/P2/baseline/briefs/reviewer-brief.md";
const PRODUCT = "quality/evidence/build-code/P4/roles/unit-review.readback.md";

describe("P4 product origin consumer", () => {
  it("accepts a product whose origin is this dispatch's brief", () => {
    const root = fixture(CURRENT);
    expect(productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT })).toEqual([]);
  });

  it("refuses a forged origin copied from another dispatch's real brief, by name", () => {
    const root = fixture(FOREIGN);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps).toHaveLength(1);
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_FOREIGN:/u);
    expect(gaps[0]).toContain(FOREIGN);
    expect(gaps[0]).toContain(CURRENT);
  });

  it("refuses a product header without an origin instead of reading it as current", () => {
    const root = fixture("（缺）");
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps[0]).toMatch(/^PRODUCT_HEADER_INCOMPLETE:/u);
    expect(gaps[0]).toContain("origin");
  });

  it("reports an unbound dispatch brief as undecidable, never as a pass", () => {
    const root = fixture(CURRENT);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_UNBOUND:/u);
  });

  it("refuses a product written outside the declared output directory", () => {
    const root = fixture(CURRENT);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT, outputDir: "quality/evidence/build-code/P4/observation/briefs" });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_DIR_MISMATCH:/u);
  });

  it("refuses a forged origin even when the caller hands back the foreign brief as current", () => {
    const root = fixture(FOREIGN);
    // The caller certifies its own origin by passing the foreign brief as
    // --dispatch-brief; the real dispatch receipt names the current brief, so this
    // is still a foreign origin, never a pass.
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: FOREIGN });
    expect(gaps).toHaveLength(1);
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_FOREIGN:/u);
  });

  it("reports a task root without a dispatch receipt as undecidable, never a pass", () => {
    const root = fixture(CURRENT);
    rmSync(join(root, "quality/evidence/phase-dispatch"), { recursive: true, force: true });
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_UNVERIFIED:/u);
  });

  it("refuses an output directory outside the task root", () => {
    const root = fixture(CURRENT);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT, outputDir: "/" });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_UNBOUND:/u);
  });

  it("accepts a product whose dispatched_at equals the receipt observed_at", () => {
    const root = fixture(CURRENT);
    const product = join(root, PRODUCT);
    const receiptAt = JSON.parse(readFileSync(join(root, "quality/evidence/phase-dispatch/P4/dev/dispatch-receipt.json"), "utf8")).observed_at;
    writeFileSync(product, readFileSync(product, "utf8").replace(/^dispatched_at:.*$/mu, `dispatched_at: ${receiptAt}`));
    expect(productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT })).toEqual([]);
  });

  it("keeps the re-dispatch floor at the latest receipt for the same brief", () => {
    const root = fixture(CURRENT);
    const later = join(root, "quality/evidence/phase-dispatch/P4/review/dispatch-receipt.json");
    mkdirSync(join(later, ".."), { recursive: true });
    writeFileSync(later, JSON.stringify({ role: "review", dispatch_id: "dispatch-later", target_commit: "1".repeat(40), observed_at: "2026-11-28T23:30:00+08:00", brief_refs: [CURRENT], phase_id: "P4" }));
    // 产物 23:22 早于「最后一次派发」23:30：旧产物配新回执，必须拒
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_PRE_DISPATCH:/u);
  });

  it("refuses a product whose dispatched_at precedes the dispatch receipt by years", () => {
    const root = fixture(CURRENT);
    const product = join(root, PRODUCT);
    const body = readFileSync(product, "utf8").replace(/^dispatched_at:.*$/mu, "dispatched_at: 2000-01-01T00:00:00+08:00");
    writeFileSync(product, body);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps).toHaveLength(1);
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_PRE_DISPATCH:/u);
    expect(gaps[0]).toContain("2000-01-01T00:00:00+08:00");
  });

  it("refuses a product whose dispatched_at is far in the future", () => {
    const root = fixture(CURRENT);
    const product = join(root, PRODUCT);
    const body = readFileSync(product, "utf8").replace(/^dispatched_at:.*$/mu, "dispatched_at: 2099-01-01T00:00:00+08:00");
    writeFileSync(product, body);
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_FUTURE_TIME:/u);
  });

  it("refuses a receipt without a readable observed_at instead of guessing the dispatch time", () => {
    const root = fixture(CURRENT);
    const receipt = join(root, "quality/evidence/phase-dispatch/P4/dev/dispatch-receipt.json");
    const record = JSON.parse(readFileSync(receipt, "utf8"));
    delete record.observed_at;
    writeFileSync(receipt, JSON.stringify(record));
    const gaps = productOriginGaps({ taskPath: root, product: PRODUCT, dispatchBrief: CURRENT });
    expect(gaps[0]).toMatch(/^PRODUCT_ORIGIN_UNVERIFIED:/u);
  });

  it("refuses the pre-dispatch product through the consumer gate entry with exit 1", () => {
    const root = fixture(CURRENT);
    const product = join(root, PRODUCT);
    writeFileSync(product, readFileSync(product, "utf8").replace(/^dispatched_at:.*$/mu, "dispatched_at: 2000-01-01T00:00:00+08:00"));
    let code = 0;
    let stderr = "";
    try {
      execFileSync(process.execPath, [join(ROOT, "tools/cli/check-stage-steps.mjs"), `--consumer=product-origin`, `--task-path=${root}`, `--product=${PRODUCT}`, `--dispatch-brief=${CURRENT}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (error) { code = error.status; stderr = String(error.stderr ?? ""); }
    expect(code).toBe(1);
    expect(stderr).toContain("PRODUCT_ORIGIN_PRE_DISPATCH");
  });

  it("exposes the same refusal through the consumer gate entry", () => {
    const root = fixture(FOREIGN);
    let code = 0;
    let stderr = "";
    try {
      execFileSync(process.execPath, [join(ROOT, "tools/cli/check-stage-steps.mjs"), `--consumer=product-origin`, `--task-path=${root}`, `--product=${PRODUCT}`, `--dispatch-brief=${CURRENT}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (error) { code = error.status; stderr = String(error.stderr ?? ""); }
    expect(code).toBe(1);
    expect(stderr).toContain("PRODUCT_ORIGIN_FOREIGN");
  });
});
