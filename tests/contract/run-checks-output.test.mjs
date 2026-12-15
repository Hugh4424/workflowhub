// P39 contract test (node:test under `node --test`, vitest under the repo suite).
//
// Oracles:
//   ORACLE-P39-FOLD    -- a passing checker's read-only report is folded into one
//     named summary line, while a non-zero exit is forwarded whole; `--verbose`
//     restores the original bytes. The fold rule lives in exactly one pure
//     function and is never applied without `--material-root`.
//   ORACLE-P39-VERBOSE -- the summary names the checker and its line count, and
//     `--verbose` brings back exactly that many raw lines.
//   ORACLE-P39-BLOCK   -- a forced failure still exits 1 with `FORCED FAILURE`
//     and `FAILED: <name>` visible; the malformed decision log keeps exit 1 and
//     prints the same `level.unreadable` sentence once on stdout (stderr keeps
//     its own copy: streams are not merged).
//
// The pure-function cases read their argument only. The CLI cases spawn the real
// command against a throw-away fixture; nothing is written inside the repository.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import * as runChecksModule from "../../tools/cli/run-checks.mjs";

const nodeTest = await import("node:test");
const vitest = process.env.VITEST ? await import("vitest") : null;
const test = vitest ? vitest.test : nodeTest.default;

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "tools/cli/run-checks.mjs");
const REPORT_ONLY = "report-only";
const SUMMARY_HINT = "--verbose 展开";

const validLog = "# 决策日志\n\n## 级别与路线\n\n- 用户选择：普通\n";
const malformedLog = "# 决策日志\n\n- 用户选择：普通\n";

function fixture(logText) {
  const dir = mkdtempSync(join(tmpdir(), "p39-test-"));
  writeFileSync(join(dir, "decision-log.md"), logText);
  return dir;
}

function runCli(args, extraEnv = {}) {
  const env = { ...process.env, ...extraEnv };
  if (!("RUN_CHECKS_FORCE_FAIL_CHECKER" in extraEnv)) delete env.RUN_CHECKS_FORCE_FAIL_CHECKER;
  // A hung child must fail the test, not hang the suite forever.
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd: ROOT, encoding: "utf8", env, timeout: 120_000 });
  if (result.error) throw result.error;
  return result;
}

// The raw block a checker printed between its "running" line and the next
// aggregate line. Used to compare the summary count with what --verbose restores.
function checkerBlock(stdout, name) {
  const lines = stdout.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`[run-checks] running ${name}`));
  if (start === -1) return null;
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("[run-checks] running ") || line.startsWith("[run-checks][material]")
      || line.startsWith("[run-checks] ALL CHECKS") || line.startsWith("[run-checks] 可运行检查")) break;
    block.push(line);
  }
  return block.filter((line) => line.trim() !== "");
}

const summaryOf = (stdout, name) => {
  const match = new RegExp(`\\[run-checks\\] ${name}: (OK|WARN) \\((\\d+) 行(只读)?[；;]${SUMMARY_HINT}\\)`).exec(stdout);
  return match ? { severity: match[1], count: Number(match[2]) } : null;
};

const occurrences = (text, needle) => text.split(needle).length - 1;

// ---------------------------------------------------------------------------
// ORACLE-P39-FOLD: the one pure rule
// ---------------------------------------------------------------------------

test("foldCheckerReport: verbose or non-zero keeps the original bytes", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const fold = runChecksModule.foldCheckerReport;
  const out = "line one\nline two\n";
  const err = "stderr one\n";
  assert.deepEqual(fold({ name: "c", code: 0, stdout: out, stderr: err, verbose: true }), { stdout: out, stderr: err });
  assert.deepEqual(fold({ name: "c", code: 1, stdout: out, stderr: err }), { stdout: out, stderr: err });
  assert.deepEqual(fold({ name: "c", code: 2, stdout: out, stderr: "" }), { stdout: out, stderr: "" });
});

test("foldCheckerReport: a passing checker with no output is one OK line", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const folded = runChecksModule.foldCheckerReport({ name: "silent-check", code: 0, stdout: "", stderr: "" });
  assert.deepEqual(folded, { stdout: "[run-checks] silent-check: OK\n", stderr: "" });
});

test("foldCheckerReport: a passing checker keeps its name and non-empty line count", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const folded = runChecksModule.foldCheckerReport({ name: "plain-check", code: 0, stdout: "a\n\nb\n", stderr: "c" });
  assert.equal(folded.stdout, "[run-checks] plain-check: OK (3 行；--verbose 展开)\n");
  assert.equal(folded.stderr, "");
});

test("foldCheckerReport: read-only markers become WARN, never PASS", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const fold = runChecksModule.foldCheckerReport;
  for (const text of ["[x] WARNING something\n", "[x] just a warn line\n", "[x] something; report-only\n", "[x] 缺件结论 1 条\n"]) {
    const folded = fold({ name: "marked-check", code: 0, stdout: text });
    assert.equal(folded.stdout, "[run-checks] marked-check: WARN (1 行只读；--verbose 展开)\n", text.trim());
  }
  const onStderr = fold({ name: "stderr-warn", code: 0, stdout: "ok\n", stderr: "warn: be careful\n" });
  assert.equal(onStderr.stdout, "[run-checks] stderr-warn: WARN (2 行只读；--verbose 展开)\n");
  assert.equal(onStderr.stderr, "");
});

test("foldCheckerReport: WARN_CHECKERS is an explicit table, not a text guess", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const fold = runChecksModule.foldCheckerReport;
  // No warning keyword anywhere: the name alone must still yield WARN.
  for (const name of ["check-decision-log-chain", "check-skill-consistency"]) {
    const folded = fold({ name, code: 0, stdout: "all quiet\n" });
    assert.equal(folded.stdout, `[run-checks] ${name}: WARN (1 行只读；--verbose 展开)\n`);
  }
  // A checker outside the table with clean output stays OK.
  assert.equal(fold({ name: "check-anti-host", code: 0, stdout: "ok\n" }).stdout,
    "[run-checks] check-anti-host: OK (1 行；--verbose 展开)\n");
});

test("foldCheckerReport: a missing name falls back to checker", () => {
  assert.equal(typeof runChecksModule.foldCheckerReport, "function", "foldCheckerReport must be exported");
  const folded = runChecksModule.foldCheckerReport({ code: 0, stdout: "ok\n" });
  assert.equal(folded.stdout, "[run-checks] checker: OK (1 行；--verbose 展开)\n");
});

// ---------------------------------------------------------------------------
// ORACLE-P39-VERBOSE / ORACLE-P39-BLOCK: the real command
// ---------------------------------------------------------------------------

test("CLI: material-mode default folds read-only reports and is stable across runs", () => {
  const dir = fixture(validLog);
  try {
    const first = runCli(["--material-root", dir, "--stage=make-decision"]);
    const second = runCli(["--material-root", dir, "--stage=make-decision"]);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(first.stdout, second.stdout, "folding must not introduce randomness");
    assert.equal(first.stderr, second.stderr, "folding must not introduce randomness");
    assert.equal(occurrences(first.stdout, REPORT_ONLY), 0, "no per-line read-only rows in the default view");
    const consistency = summaryOf(first.stdout, "check-skill-consistency");
    assert.ok(consistency, "check-skill-consistency must be summarised with its name and line count");
    assert.equal(consistency.severity, "WARN");
    assert.ok(consistency.count >= 1);
    assert.ok(summaryOf(first.stdout, "check-decision-log-chain"), "advisory checker is summarised as WARN");
    // Local (in-process) checks stay one raw line each: they were never forwarded.
    assert.match(first.stdout, /\[check-metrics-schema\] PASS/);
    assert.match(first.stdout, /\[skill-static-deps\] PASS/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI: --verbose restores exactly the raw lines the summary counted", () => {
  const dir = fixture(validLog);
  try {
    const plain = runCli(["--material-root", dir, "--stage=make-decision"]);
    const verbose = runCli(["--material-root", dir, "--stage=make-decision", "--verbose"]);
    assert.equal(plain.status, 0, plain.stderr);
    assert.equal(verbose.status, 0, verbose.stderr);
    assert.equal(occurrences(verbose.stdout, SUMMARY_HINT), 0, "verbose must not keep summary lines");
    for (const name of ["check-anti-host", "check-stage-quality", "check-skill-consistency", "check-decision-log-chain"]) {
      const summary = summaryOf(plain.stdout, name);
      assert.ok(summary, `${name} must have a summary line in the default view`);
      const restored = checkerBlock(verbose.stdout, name);
      assert.ok(restored, `${name} must print its raw block in verbose mode`);
      assert.equal(restored.length, summary.count,
        `${name}: the summary count must equal the raw line count --verbose restores`);
    }
    assert.ok(occurrences(verbose.stdout, REPORT_ONLY) >= 1, "verbose restores the per-line read-only rows");
    assert.equal(occurrences(plain.stdout, REPORT_ONLY), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI: forced failures for both advisory and blocking checkers are never folded", () => {
  const dir = fixture(validLog);
  try {
    for (const name of ["check-anti-host", "check-skill-consistency"]) {
      const result = runCli(["--material-root", dir, "--stage=make-decision"], {
        RUN_CHECKS_FORCE_FAIL_CHECKER: name,
      });
      assert.equal(result.status, 1, name);
      assert.match(result.stdout, /FORCED FAILURE/, name);
      assert.match(result.stderr, new RegExp(`FAILED: ${name}`), name);
      assert.doesNotMatch(result.stdout, new RegExp(`${name}: (?:OK|WARN) \\(`), name);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI: the malformed decision log keeps exit 1 and dedupes one stdout sentence", () => {
  const dir = fixture(malformedLog);
  try {
    const result = runCli(["--material-root", dir, "--stage=make-decision"]);
    assert.equal(result.status, 1);
    assert.equal(occurrences(result.stdout, "level.unreadable lines="), 1,
      "the same error row is printed once on stdout (make-decision branch dedupe)");
    assert.equal(occurrences(result.stderr, "level.unreadable lines="), 1,
      "stderr keeps its own copy: streams are not merged");
    assert.match(result.stdout, /errors=1/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI: without --material-root the aggregate output is not folded", () => {
  const result = runCli([]);
  assert.ok(result.stdout.includes("[run-checks] running check-skill-consistency ..."), result.stderr);
  assert.equal(summaryOf(result.stdout, "check-skill-consistency"), null,
    "no summary line without --material-root");
  assert.equal(occurrences(result.stdout, SUMMARY_HINT), 0);
});

test("CLI: --verbose is only meaningful with --material-root and is rejected otherwise", () => {
  const result = runCli(["--verbose"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unsupported arguments/);
});
