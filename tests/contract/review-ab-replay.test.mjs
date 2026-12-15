// P2/T003 frozen oracle (ORACLE-RTB-REPLAY). Reviewed: 2026-12-15.
// Checks existence/format of the controlled A/B replay originals and the C
// downstream gap record. The specific finding quality is judged by
// p2-acceptance-reader; this test never treats empty findings as a pass.
import { describe, expect, it } from "vitest";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";

const DEFAULT_TASK_ROOT = "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-closeout-evidence-20261215";
const TASK_ROOT = process.env.WORKFLOWHUB_TASK_ROOT || DEFAULT_TASK_ROOT;
const BASE = join(TASK_ROOT, "quality", "evidence", "build-code", "P2", "acceptance", "AC-RTB-004");
const REPLAY_SAMPLES = ["A-health", "A-bad", "B-health", "B-bad"];
const ALL_DIRS = [...REPLAY_SAMPLES, "C-downstream", "face-1", "consumer-run"];

function verdict(name) {
  const path = join(BASE, name, "verdict.json");
  expect(existsSync(path), `${name}/verdict.json must exist`).toBe(true);
  let value;
  try {
    value = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(`${name}/verdict.json is not readable JSON: ${error.message}`);
  }
  expect(value && typeof value === "object" && !Array.isArray(value), `${name}/verdict.json must be an object`).toBe(true);
  return value;
}
function sampleContains(sampleDir, candidate) {
  const root = realpathSync(sampleDir);
  const real = realpathSync(candidate);
  const within = relative(root, real);
  return within !== "" && !within.startsWith("..") && !isAbsolute(within);
}
function originals(name) {
  const dir = join(BASE, name);
  expect(existsSync(dir), `${name} directory must exist`).toBe(true);
  const files = readdirSync(dir).filter((entry) => entry !== "verdict.json" && statSync(join(dir, entry)).isFile());
  expect(files.length, `${name} needs at least one original besides verdict.json`).toBeGreaterThan(0);
  return files;
}

describe("ORACLE-RTB-REPLAY A/B replay evidence", () => {
  it("has the A/B health and bad samples, C downstream gap, face-1 and consumer-run originals", () => {
    for (const name of ALL_DIRS) {
      expect(existsSync(join(BASE, name)), `${name}/ must exist`).toBe(true);
      const files = readdirSync(join(BASE, name)).filter((entry) => statSync(join(BASE, name, entry)).isFile());
      expect(files.length, `${name}/ needs at least one original`).toBeGreaterThan(0);
    }
    for (const name of ["A-health", "A-bad", "B-health", "B-bad", "C-downstream"]) {
      originals(name);
    }
  });

  it("A/B verdicts keep the required shape and never treat empty findings as a pass", () => {
    for (const name of REPLAY_SAMPLES) {
      const value = verdict(name);
      expect(value.review, `${name}.review must match its review type`).toBe(name.startsWith("A-") ? "document" : "code");
      expect(value.sample, `${name}.sample must name its own directory`).toBe(name);
      expect(value.provider_status, `${name}.provider_status`).toBe("available");
      expect(typeof value.status, `${name}.status`).toBe("string");
      expect(value.status.length, `${name}.status non-empty`).toBeGreaterThan(0);
      expect(Array.isArray(value.findings), `${name}.findings must be an array`).toBe(true);
      expect(value.empty_findings_is_pass, `${name}.empty_findings_is_pass`).toBe(false);
      // The verdict must point at real review originals inside its own sample
      // directory, so copying only a verdict JSON into another directory cannot
      // pass as that sample's replay.
      const refs = name.startsWith("A-")
        ? [value.review_ref]
        : [value.review_refs?.ocr, value.review_refs?.standards, value.review_refs?.spec, value.execution_result_ref];
      expect(refs.every((ref) => typeof ref === "string" && ref.length > 0), `${name} must reference its review originals`).toBe(true);
      const resolvedRefs = refs.map((ref) => {
        expect(isAbsolute(ref), `${name} reference must be relative: ${ref}`).toBe(false);
        const sampleRoot = realpathSync(join(BASE, name));
        const candidate = resolve(BASE, ref);
        const within = relative(sampleRoot, candidate);
        expect(within !== "" && !within.startsWith("..") && !isAbsolute(within),
          `${name} reference escapes its sample directory: ${ref}`).toBe(true);
        expect(existsSync(candidate), `${name} reference is missing: ${ref}`).toBe(true);
        const stat = lstatSync(candidate);
        expect(stat.isSymbolicLink(), `${name} reference must not be a symlink: ${ref}`).toBe(false);
        expect(stat.isFile(), `${name} reference must be a regular file: ${ref}`).toBe(true);
        expect(stat.nlink, `${name} reference must be a single-link file: ${ref}`).toBe(1);
        const resolved = realpathSync(candidate);
        expect(sampleContains(join(BASE, name), candidate), `${name} resolved path escapes its sample directory: ${ref}`).toBe(true);
        return resolved;
      });
      expect(new Set(resolvedRefs).size, `${name} review roles must use distinct originals`).toBe(resolvedRefs.length);
      if (value.findings.length === 0) {
        expect(value.status, `${name} empty findings must not be recorded as pass`).not.toBe("pass");
      }
    }
  });

  it("A and B bad samples carry concrete findings while health samples are controls", () => {
    for (const name of ["A-bad", "B-bad"]) {
      const value = verdict(name);
      expect(value.findings.length, `${name} bad sample must have at least one finding`).toBeGreaterThan(0);
      for (const finding of value.findings) {
        expect(finding && typeof finding === "object", `${name} finding must be an object`).toBe(true);
        expect(`${finding.issue ?? ""}${finding.problem ?? ""}`.trim().length, `${name} finding must describe the issue`).toBeGreaterThan(0);
      }
    }
    for (const name of ["A-health", "B-health"]) {
      const value = verdict(name);
      expect(value.empty_findings_is_pass, `${name} health sample must keep empty_findings_is_pass=false`).toBe(false);
    }
    for (const name of ["A-health", "A-bad"]) {
      expect(verdict(name).input_has_test_result_keys, `${name} input must not read test-result keys`).toBe(false);
    }
  });

  it("rejects a parent-directory symlink whose real path leaves the sample", () => {
    const root = mkdtempSync(join(tmpdir(), "rtb-replay-symlink-"));
    try {
      const sample = join(root, "sample"), outside = join(root, "outside");
      mkdirSync(sample); mkdirSync(outside);
      writeFileSync(join(outside, "verdict.json"), "{}");
      symlinkSync(outside, join(sample, "linked"));
      expect(sampleContains(sample, join(sample, "linked", "verdict.json"))).toBe(false);
      writeFileSync(join(sample, "real.json"), "{}");
      expect(sampleContains(sample, join(sample, "real.json"))).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("C is only a named downstream gap and is never counted as P2 pass", () => {
    const value = verdict("C-downstream");
    const owners = Array.isArray(value.owner) ? value.owner : [value.owner];
    expect(owners.some((owner) => typeof owner === "string" && owner.includes("P1")), "C owner must include P1").toBe(true);
    expect(owners.some((owner) => typeof owner === "string" && owner.includes("T009")), "C owner must include T009").toBe(true);
    expect(value.counts_as_p2_pass, "C must not be counted as P2 pass").toBe(false);
    expect(value.status, "C must not be recorded as P2 pass status").not.toBe("pass");
  });
});
