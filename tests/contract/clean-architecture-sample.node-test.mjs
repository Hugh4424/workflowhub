// AC-CAPTURE-003 chain-local oracle. The dependency scanner stays in this test
// file; it is not a repository-wide dependency checker. The predicate block
// below never touches the filesystem: it exercises the inner module with data
// only. `OUTPUT_REUSE_SUBJECT` lets an acceptance run point the same command at
// an isolated copy of the module, so a copy with `import "node:fs"` exits 1 and
// names the copy path; the default run scans the real module.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as outputReuse from "../../runtime/interface/output-reuse.mjs";
import { isSameBytes, isSameInvocation } from "../../runtime/interface/output-reuse.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const REAL_MODULE = join(ROOT, "runtime/interface/output-reuse.mjs");
const SUBJECT = process.env.OUTPUT_REUSE_SUBJECT ? resolve(process.env.OUTPUT_REUSE_SUBJECT) : REAL_MODULE;
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const OWNER = join(ROOT, "runtime/interface/run-command.mjs");

// One scanner for this chain's inner closure. It must recognize bare
// specifiers (`node:fs`), relative specifiers, `export … from`, and literal
// `import()` / `require()` calls; `runtime/evidence/skill-static-deps.mjs`
// only matches relative specifiers and silently misses every bare one.
const EDGE_PATTERNS = Object.freeze([
  { kind: "import", pattern: /\bimport(?!\s*\()\s*(?:[^"']*?\bfrom\s*)?["']([^"'\n]+)["']/g },
  { kind: "export-from", pattern: /\bexport\s*(?:[^"']*?\bfrom\s*)["']([^"'\n]+)["']/g },
  { kind: "import-call", pattern: /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g },
  { kind: "require-call", pattern: /\brequire\s*\(\s*["']([^"'\n]+)["']\s*\)/g },
]);

function findImportEdges(source) {
  const edges = [];
  for (const { kind, pattern } of EDGE_PATTERNS) {
    for (const match of source.matchAll(pattern)) {
      edges.push({ kind, specifier: match[1], line: source.slice(0, match.index).split("\n").length });
    }
  }
  return edges.sort((left, right) => left.line - right.line);
}

function edgeMessage(edges) {
  return edges.map((edge) => `${edge.line}:${edge.kind} ${edge.specifier}`).join(", ");
}

function functionBody(source, name) {
  const start = new RegExp(`\\bfunction\\s+${name}\\s*\\(`).exec(source);
  assert.ok(start, `missing function ${name}`);
  const end = source.indexOf("\n}", start.index);
  assert.ok(end > start.index, `cannot bound function ${name}`);
  return source.slice(start.index, end + 2);
}

// Wiring is lexical evidence only; behavioral wiring is proven by the public
// entry and the isolated-copy negatives recorded with T002.
function wiringViolations(cli, owner) {
  const violations = [];
  const cliImport = /import\s*\{[^}]*\bclassifyCaptureOutput\b[^}]*\}\s*from\s*"\.\.\/\.\.\/runtime\/interface\/output-reuse\.mjs"/;
  if (!cliImport.test(cli)) violations.push("cli does not import the classifier from the inner module");
  const ownerImport = /import\s*\{[^}]*\bisSameBytes\b[^}]*\}\s*from\s*"\.\/output-reuse\.mjs"/;
  if (!ownerImport.test(owner)) violations.push("owner does not import isSameBytes from the inner module");
  const settlement = functionBody(cli, "captureOutputSettlement");
  if (!settlement.includes("classifyCaptureOutput(")) violations.push("captureOutputSettlement does not call classifyCaptureOutput");
  if (settlement.includes("isSameInvocation(")) violations.push("captureOutputSettlement still calls isSameInvocation directly");
  if (settlement.includes("isSameBytes(")) violations.push("captureOutputSettlement still calls isSameBytes directly");
  if (settlement.includes(".equals(") || settlement.includes("fields.some(")) violations.push("captureOutputSettlement still carries an inline comparison");
  const settle = functionBody(owner, "settleOutputReference");
  if (!settle.includes("isSameBytes(")) violations.push("settleOutputReference does not call isSameBytes");
  if (settle.includes(".bytes.equals(")) violations.push("settleOutputReference still carries an inline byte comparison");
  for (const marker of ["OUTPUT_REUSE_PATH_INVALID", "OUTPUT_REUSE_BYTES_DIFFER", "storage.verify()"]) {
    if (!settle.includes(marker)) violations.push(`settleOutputReference lost ${marker}`);
  }
  return violations;
}

// AC-CAPTURE-003: this block compares data only; it must never read a file.
test("ORACLE-CAPTURE-LAYER predicates decide from data alone", () => {
  const previous = { argv: ["node", "-e", "one"], cwd: "/fixture", exit_code: 0, signal: null, timed_out: false, cancelled: false, truncated: false };
  assert.equal(isSameInvocation(previous, { ...previous, argv: ["node", "-e", "one"] }), true);
  assert.equal(isSameInvocation(previous, { ...previous, argv: ["node", "-e", "two"] }), false);
  assert.equal(isSameInvocation(previous, { ...previous, exit_code: 7 }), false);
  assert.equal(isSameInvocation(previous, { ...previous, timed_out: true }), false);
  assert.equal(isSameInvocation(previous, { ...previous, cancelled: true }), false);
  assert.equal(isSameInvocation(previous, { ...previous, error: { code: "CAPTURE_FAILED" } }), false);
  assert.throws(() => isSameInvocation(null, previous), { name: "TypeError", message: /^OUTPUT_REUSE_INVOCATION_INVALID:/ });
  assert.throws(() => isSameInvocation([], previous), { name: "TypeError", message: /^OUTPUT_REUSE_INVOCATION_INVALID:/ });
  assert.throws(() => isSameInvocation(previous, "receipt"), { name: "TypeError", message: /^OUTPUT_REUSE_INVOCATION_INVALID:/ });
  assert.equal(isSameBytes(Uint8Array.from([1, 2, 3]), Buffer.from([1, 2, 3])), true);
  assert.equal(isSameBytes(Buffer.from([1, 2, 3]), Uint8Array.from([1, 2, 3])), true);
  assert.equal(isSameBytes(Uint8Array.from([1, 2, 3]), Uint8Array.from([1, 2, 4])), false);
  assert.equal(isSameBytes(Uint8Array.from([1, 2, 3]), Uint8Array.from([1, 2])), false);
  assert.throws(() => isSameBytes("bytes", Uint8Array.from([1])), { name: "TypeError", message: /^OUTPUT_REUSE_BYTES_INVALID:/ });
  assert.throws(() => isSameBytes(Uint8Array.from([1]), [1]), { name: "TypeError", message: /^OUTPUT_REUSE_BYTES_INVALID:/ });
});

test("ORACLE-CAPTURE-LAYER inner module exports the contract, the classifier and the two predicates", () => {
  assert.deepEqual(Object.keys(outputReuse).sort(), ["CAPTURE_SETTLEMENT_CONTRACT", "classifyCaptureOutput", "isSameBytes", "isSameInvocation"]);
});

test("ORACLE-CAPTURE-LAYER scanner recognizes every specifier form", () => {
  // Both spaced and unspaced legal forms must be recognized; a comment between
  // `import` and its specifier still escapes this lexical scan (oracle boundary).
  const sample = [
    'import "node:fs";',
    'import"node:fs/promises";',
    'import { readFile } from "./relative.mjs";',
    'import{readFileSync as rs}from"./relative-unspaced.mjs";',
    'export { target } from "../outer-target.mjs";',
    'export{target as alias}from"../outer-unspaced-target.mjs";',
    'const lazy = await import("node:path");',
    'const legacy = require("node:util");',
  ].join("\n");
  assert.deepEqual(findImportEdges(sample).map((edge) => [edge.kind, edge.specifier]), [
    ["import", "node:fs"],
    ["import", "node:fs/promises"],
    ["import", "./relative.mjs"],
    ["import", "./relative-unspaced.mjs"],
    ["export-from", "../outer-target.mjs"],
    ["export-from", "../outer-unspaced-target.mjs"],
    ["import-call", "node:path"],
    ["require-call", "node:util"],
  ]);
});

test("ORACLE-CAPTURE-LAYER inner module declares no imports", () => {
  const source = readFileSync(SUBJECT, "utf8");
  const edges = findImportEdges(source);
  assert.equal(edges.length, 0, `${SUBJECT} must stay a zero-import inner module; found ${edgeMessage(edges)}`);
});

test("ORACLE-CAPTURE-LAYER isolated copies with forbidden edges are reported", () => {
  const root = mkdtempSync(join(tmpdir(), "p2-layer-copies-"));
  try {
    const real = readFileSync(REAL_MODULE, "utf8");
    const bare = join(root, "bare-node-fs.mjs");
    writeFileSync(bare, `${real}\nimport "node:fs";\n`);
    const bareEdges = findImportEdges(readFileSync(bare, "utf8"));
    assert.deepEqual(bareEdges.map((edge) => edge.specifier), ["node:fs"], `${bare}: ${edgeMessage(bareEdges)}`);
    const reexport = join(root, "reexport-outer.mjs");
    writeFileSync(reexport, `${real}\nexport { BOUND_STEP_WRITER } from "../../tools/cli/stage-runtime.mjs";\n`);
    const reexportEdges = findImportEdges(readFileSync(reexport, "utf8"));
    assert.deepEqual(reexportEdges.map((edge) => edge.specifier), ["../../tools/cli/stage-runtime.mjs"], `${reexport}: ${edgeMessage(reexportEdges)}`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("ORACLE-CAPTURE-WIRING both real call sites import and call the predicates", () => {
  const cli = readFileSync(CLI, "utf8");
  const owner = readFileSync(OWNER, "utf8");
  assert.deepEqual(wiringViolations(cli, owner), []);
  // Negative in memory: the same check must reject a call site that drops the
  // predicate call or restores an inline comparison. Keeps the check honest
  // without mutating production sources.
  const dropped = cli.replace("classifyCaptureOutput({", "notTheClassifier({");
  assert.notDeepEqual(wiringViolations(dropped, owner), []);
  // Deleting the import must also be named; otherwise the import half of the
  // wiring assertion could be weakened without any red.
  const noImport = cli.replace(/^import \{ classifyCaptureOutput \} from "\.\.\/\.\.\/runtime\/interface\/output-reuse\.mjs";$/m, "");
  assert.notEqual(noImport, cli);
  assert.match(wiringViolations(noImport, owner).join("; "), /does not import the classifier/);
  const inlined = owner.replace("if (!isSameBytes(canonical.bytes, fresh.bytes))", "if (!canonical.bytes.equals(fresh.bytes))");
  assert.notDeepEqual(wiringViolations(cli, inlined), []);
});
