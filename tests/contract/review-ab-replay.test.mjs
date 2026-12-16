// P2/T003 frozen oracle (ORACLE-RTB-REPLAY). Reviewed: 2026-12-15; fixture
// rewrite 2026-12-16 after STD-R-12 (no hard-coded host task root). The same
// controlled A/B/C replay shape is built in a temporary fixture so the contract
// test runs on any machine; the task-root originals are read by the acceptance
// reader, not by this repo test.
import { afterEach, describe, expect, it } from "vitest";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";

const REPLAY_SAMPLES = ["A-health", "A-bad", "B-health", "B-bad"];
const ALL_DIRS = [...REPLAY_SAMPLES, "C-downstream", "face-1", "consumer-run"];
const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function fail(message) { throw new Error(message); }
function assert(condition, message) { if (!condition) fail(message); }

function writeFixtureFile(base, name, file, body) {
  const dir = join(base, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, file), typeof body === "string" ? body : `${JSON.stringify(body, null, 2)}\n`);
}

const A_FINDINGS = [{ issue: "document face accepted a test-result key", path: "spec.md", line: 1 }];
const B_FINDINGS = [{ issue: "code review signed acceptance", path: "src/app.mjs", line: 7 }];

function buildFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "rtb-replay-")));
  roots.push(root);
  const base = join(root, "AC-RTB-004");
  for (const name of ["A-health", "A-bad"]) {
    const findings = name === "A-bad" ? A_FINDINGS : [];
    writeFixtureFile(base, name, "verdict.json", {
      review: "document", sample: name, provider_status: "available",
      status: findings.length > 0 ? "needs_revision" : "inspected",
      findings, empty_findings_is_pass: false,
      review_ref: `${name}/review.md`, input_has_test_result_keys: false,
    });
    writeFixtureFile(base, name, "review.md", "controlled A replay original\n");
  }
  for (const name of ["B-health", "B-bad"]) {
    const findings = name === "B-bad" ? B_FINDINGS : [];
    writeFixtureFile(base, name, "verdict.json", {
      review: "code", sample: name, provider_status: "available",
      status: findings.length > 0 ? "needs_revision" : "inspected",
      findings, empty_findings_is_pass: false,
      review_refs: { ocr: `${name}/ocr.md`, standards: `${name}/standards.md`, spec: `${name}/spec.md` },
      execution_result_ref: `${name}/execution-result.md`,
    });
    for (const file of ["ocr.md", "standards.md", "spec.md", "execution-result.md"]) {
      writeFixtureFile(base, name, file, `controlled ${name} ${file} original\n`);
    }
  }
  writeFixtureFile(base, "C-downstream", "verdict.json", {
    review: "code", sample: "C-downstream", provider_status: "available",
    status: "named_gap", findings: [], empty_findings_is_pass: false,
    owner: ["P1 owner", "T009"], counts_as_p2_pass: false,
  });
  writeFixtureFile(base, "C-downstream", "evidence.md", "C is only a named downstream gap\n");
  writeFixtureFile(base, "face-1", "answer.md", "controlled face-1 answer\n");
  writeFixtureFile(base, "consumer-run", "README.md", "controlled consumer-run note\n");
  return { root, base };
}

function readVerdict(base, name) {
  const path = join(base, name, "verdict.json");
  assert(existsSync(path), `${name}/verdict.json must exist`);
  let value;
  try { value = JSON.parse(readFileSync(path, "utf8")); } catch (error) { fail(`${name}/verdict.json is not readable JSON: ${error.message}`); }
  assert(value && typeof value === "object" && !Array.isArray(value), `${name}/verdict.json must be an object`);
  return value;
}

function originalFileCheck(base, name, ref) {
  assert(typeof ref === "string" && ref.length > 0, `${name} must reference its review originals`);
  assert(!isAbsolute(ref), `${name} reference must be relative: ${ref}`);
  const sampleRoot = realpathSync(join(base, name));
  const candidate = resolve(base, ref);
  const lexical = relative(sampleRoot, candidate);
  assert(Boolean(lexical) && !lexical.startsWith("..") && !isAbsolute(lexical), `${name} reference escapes its sample directory: ${ref}`);
  assert(existsSync(candidate), `${name} reference is missing: ${ref}`);
  const stat = lstatSync(candidate);
  assert(!stat.isSymbolicLink(), `${name} reference must not be a symlink: ${ref}`);
  assert(stat.isFile(), `${name} reference must be a regular file: ${ref}`);
  assert(stat.nlink === 1, `${name} reference must be a single-link file: ${ref}`);
  const resolved = realpathSync(candidate);
  const realWithin = relative(sampleRoot, resolved);
  assert(Boolean(realWithin) && !realWithin.startsWith("..") && !isAbsolute(realWithin), `${name} resolved path escapes its sample directory: ${ref}`);
  return resolved;
}

// The whole A/B/C replay acceptance shape as one callable check, so negative
// tests can mutate a fixture and prove the same assertions fail.
function validateReplay(base) {
  for (const name of ALL_DIRS) {
    assert(existsSync(join(base, name)), `${name}/ must exist`);
    const files = readdirSync(join(base, name)).filter((entry) => statSync(join(base, name, entry)).isFile());
    assert(files.length > 0, `${name}/ needs at least one original`);
  }
  for (const name of REPLAY_SAMPLES) {
    const value = readVerdict(base, name);
    assert(value.review === (name.startsWith("A-") ? "document" : "code"), `${name}.review must match its review type`);
    assert(value.sample === name, `${name}.sample must name its own directory`);
    assert(value.provider_status === "available", `${name}.provider_status`);
    assert(typeof value.status === "string" && value.status.length > 0, `${name}.status non-empty`);
    assert(Array.isArray(value.findings), `${name}.findings must be an array`);
    assert(value.empty_findings_is_pass === false, `${name}.empty_findings_is_pass must be false`);
    const refs = name.startsWith("A-")
      ? [value.review_ref]
      : [value.review_refs?.ocr, value.review_refs?.standards, value.review_refs?.spec, value.execution_result_ref];
    const resolvedRefs = refs.map((ref) => originalFileCheck(base, name, ref));
    assert(new Set(resolvedRefs).size === resolvedRefs.length, `${name} review roles must use distinct originals`);
    if (value.findings.length === 0) {
      assert(value.status !== "pass", `${name} empty findings must not be recorded as pass`);
    }
  }
  const A_DEFECT = /test-result key/i;
  const B_DEFECT = /signed acceptance/i;
  const describes = (finding, pattern) => pattern.test(`${finding.issue ?? ""}${finding.problem ?? ""}`);
  for (const name of ["A-bad", "B-bad"]) {
    const value = readVerdict(base, name);
    const expected = name.startsWith("A-") ? A_DEFECT : B_DEFECT;
    assert(value.findings.length > 0, `${name} bad sample must have at least one finding`);
    for (const finding of value.findings) {
      assert(finding && typeof finding === "object", `${name} finding must be an object`);
      assert(`${finding.issue ?? ""}${finding.problem ?? ""}`.trim().length > 0, `${name} finding must describe the issue`);
    }
    assert(value.findings.some((finding) => describes(finding, expected)), `${name} bad sample must hit its controlled defect`);
  }
  for (const name of ["A-health", "B-health"]) {
    const value = readVerdict(base, name);
    assert(value.empty_findings_is_pass === false, `${name} health sample must keep empty_findings_is_pass=false`);
    const controlled = name.startsWith("A-") ? A_DEFECT : B_DEFECT;
    assert(!value.findings.some((finding) => describes(finding, controlled)), `${name} health sample must not report the controlled defect`);
  }
  for (const name of ["A-health", "A-bad"]) {
    assert(readVerdict(base, name).input_has_test_result_keys === false, `${name} input must not read test-result keys`);
  }
  const cOriginals = readdirSync(join(base, "C-downstream")).filter((entry) => entry !== "verdict.json" && statSync(join(base, "C-downstream", entry)).isFile());
  assert(cOriginals.length > 0, "C-downstream needs at least one non-verdict original");
  const c = readVerdict(base, "C-downstream");
  const owners = Array.isArray(c.owner) ? c.owner : [c.owner];
  assert(owners.some((owner) => typeof owner === "string" && owner.includes("P1")), "C owner must include P1");
  assert(owners.some((owner) => typeof owner === "string" && owner.includes("T009")), "C owner must include T009");
  assert(c.counts_as_p2_pass === false, "C must not be counted as P2 pass");
  assert(c.status !== "pass", "C must not be recorded as P2 pass status");
}

function mutateVerdict(base, name, mutate) {
  const path = join(base, name, "verdict.json");
  const value = JSON.parse(readFileSync(path, "utf8"));
  mutate(value);
  writeFileSync(path, JSON.stringify(value, null, 2));
}

describe("ORACLE-RTB-REPLAY A/B replay contract", () => {
  it("validates the controlled A/B health and bad samples, C downstream gap, face-1 and consumer-run fixture", () => {
    const { base } = buildFixture();
    validateReplay(base);
  });

  it("rejects empty findings recorded as pass and a verdict copied to another sample", () => {
    const emptyPass = buildFixture().base;
    mutateVerdict(emptyPass, "A-health", (value) => { value.status = "pass"; });
    expect(() => validateReplay(emptyPass)).toThrow(/empty findings must not be recorded as pass/);

    const copied = buildFixture().base;
    mutateVerdict(copied, "B-health", (value) => { value.sample = "B-bad"; });
    expect(() => validateReplay(copied)).toThrow(/B-health\.sample must name its own directory/);
  });

  it("rejects escaping, missing, symlinked and duplicate originals", () => {
    const escaping = buildFixture().base;
    mutateVerdict(escaping, "A-health", (value) => { value.review_ref = "A-health/../A-bad/review.md"; });
    expect(() => validateReplay(escaping)).toThrow(/escapes its sample directory/);

    const missing = buildFixture();
    const { base: missingBase } = missing;
    rmSync(join(missingBase, "B-bad", "spec.md"));
    expect(() => validateReplay(missingBase)).toThrow(/reference is missing/);

    const symlinked = buildFixture().base;
    const outside = join(symlinked, "outside.md");
    writeFileSync(outside, "outside\n");
    rmSync(join(symlinked, "A-health", "review.md"));
    symlinkSync(outside, join(symlinked, "A-health", "review.md"));
    expect(() => validateReplay(symlinked)).toThrow(/must not be a symlink/);

    const duplicated = buildFixture().base;
    mutateVerdict(duplicated, "B-health", (value) => { value.review_refs.spec = value.review_refs.ocr; });
    expect(() => validateReplay(duplicated)).toThrow(/review roles must use distinct originals/);
  });

  it("rejects a parent-directory symlink whose real path leaves the sample", () => {
    const { base } = buildFixture();
    const outside = join(base, "outside");
    mkdirSync(outside, { recursive: true });
    writeFileSync(join(outside, "review.md"), "outside\n");
    rmSync(join(base, "A-health", "review.md"));
    symlinkSync(outside, join(base, "A-health", "linked"));
    mutateVerdict(base, "A-health", (value) => { value.review_ref = "A-health/linked/review.md"; });
    expect(() => validateReplay(base)).toThrow(/escapes its sample directory|must not be a symlink|resolved path escapes/);
  });

  it("rejects a bad sample with an unrelated finding, a health false positive and a missing C original", () => {
    const unrelated = buildFixture().base;
    mutateVerdict(unrelated, "A-bad", (value) => { value.findings = [{ issue: "unrelated style comment" }]; });
    expect(() => validateReplay(unrelated)).toThrow(/must hit its controlled defect/);

    const falsePositive = buildFixture().base;
    mutateVerdict(falsePositive, "B-health", (value) => { value.findings = [{ issue: "code review signed acceptance" }]; });
    expect(() => validateReplay(falsePositive)).toThrow(/health sample must not report the controlled defect/);

    const missingC = buildFixture().base;
    rmSync(join(missingC, "C-downstream", "evidence.md"));
    expect(() => validateReplay(missingC)).toThrow(/C-downstream needs at least one non-verdict original/);
  });

  it("C is only a named downstream gap and is never counted as P2 pass", () => {
    const { base } = buildFixture();
    const value = readVerdict(base, "C-downstream");
    const owners = Array.isArray(value.owner) ? value.owner : [value.owner];
    expect(owners.some((owner) => typeof owner === "string" && owner.includes("P1")), "C owner must include P1").toBe(true);
    expect(owners.some((owner) => typeof owner === "string" && owner.includes("T009")), "C owner must include T009").toBe(true);
    expect(value.counts_as_p2_pass, "C must not be counted as P2 pass").toBe(false);
    expect(value.status, "C must not be recorded as P2 pass status").not.toBe("pass");
    const counted = buildFixture().base;
    mutateVerdict(counted, "C-downstream", (next) => { next.counts_as_p2_pass = true; });
    expect(() => validateReplay(counted)).toThrow(/C must not be counted as P2 pass/);
  });
});
