// ORACLE-MOD-001 — P1 structural oracle for the capture-settlement module.
//
// The three layers are asserted by current bytes first (existence and symbol
// presence), so a missing target fails by name instead of crashing on import.
// Isolated copies under mkdtempSync rebuild every negative: an inner edge, a
// second assembly site, a pure reader without the write port, a usecase that
// writes by itself, and a removed domain module.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const MODULE = join(ROOT, "src/capture-settlement");
const DOMAIN = join(MODULE, "domain/reuse-rule.mjs");
const PORTS = join(MODULE, "ports/capture-settlement-port.mjs");
const USECASE = join(MODULE, "usecases/settle-capture-output.mjs");
const ADAPTER = join(ROOT, "runtime/interface/capture-settlement-receipts.mjs");
const COMPAT = join(ROOT, "runtime/interface/output-reuse.mjs");
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");

// Same lexical scanner as ORACLE-RULES-D2②: bare, relative, export-from,
// literal import() and require() are recognized. It is a text negative.
const EDGE_PATTERNS = Object.freeze([
  { kind: "import", pattern: /\bimport(?!\s*\()\s*(?:[^;"']*?\bfrom\s*)?["']([^"'\n]+)["']/g },
  { kind: "export-from", pattern: /\bexport\s*(?:[^;"']*?\bfrom\s*)["']([^"'\n]+)["']/g },
  { kind: "import-call", pattern: /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g },
  { kind: "require-call", pattern: /\brequire\s*\(\s*["']([^"'\n]+)["']\s*\)/g },
]);

function importEdges(source) {
  const edges = [];
  for (const { kind, pattern } of EDGE_PATTERNS) {
    for (const match of source.matchAll(pattern)) {
      edges.push({ kind, specifier: match[1], line: source.slice(0, match.index).split("\n").length });
    }
  }
  return edges.sort((left, right) => left.line - right.line);
}

function functionBody(source, name) {
  const start = new RegExp(`\\b(?:async\\s+)?function\\s+${name}\\s*\\(`).exec(source);
  assert.ok(start, `missing function ${name}`);
  const end = source.indexOf("\n}", start.index);
  assert.ok(end > start.index, `cannot bound function ${name}`);
  return source.slice(start.index, end + 2);
}

const DIRECT_NEW_ALLOWED = new Set(["TypeError", "Error", "Set", "Map", "Array", "Object", "Uint8Array", "Buffer", "Date", "RegExp", "Promise"]);

// A src layer may only name its own module's relative files. Anything that
// leaves src (parent-parent), a bare package specifier, node: or the outer
// runtime/tools trees is a reverse dependency.
function srcLayerViolations(source, file) {
  const violations = [];
  for (const edge of importEdges(source)) {
    if (edge.specifier.startsWith("node:")) { violations.push({ file, line: edge.line, kind: "bare-node", detail: edge.specifier }); continue; }
    if (edge.specifier.startsWith("../..")) { violations.push({ file, line: edge.line, kind: "cross-layer", detail: edge.specifier }); continue; }
    if (edge.specifier.includes("/runtime/") || edge.specifier.includes("/tools/") || edge.specifier.startsWith("runtime/") || edge.specifier.startsWith("tools/")) {
      violations.push({ file, line: edge.line, kind: "outer-tree", detail: edge.specifier }); continue;
    }
    if (!edge.specifier.startsWith(".")) { violations.push({ file, line: edge.line, kind: "bare-package", detail: edge.specifier }); continue; }
  }
  for (const match of source.matchAll(/\bprocess\.env\b/g)) {
    violations.push({ file, line: source.slice(0, match.index).split("\n").length, kind: "env-selection", detail: "process.env" });
  }
  for (const match of source.matchAll(/\bnew\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    if (DIRECT_NEW_ALLOWED.has(match[1])) continue;
    violations.push({ file, line: source.slice(0, match.index).split("\n").length, kind: "direct-new", detail: `new ${match[1]}` });
  }
  return violations.sort((left, right) => left.line - right.line);
}

function formatted(violations) {
  return violations.map((v) => `${v.file}:${v.line} ${v.kind} ${v.detail}`).join("; ");
}

function moduleFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .filter((name) => String(name).endsWith(".mjs"))
    .map((name) => join(dir, String(name)));
}

function assemblySites(name, roots = [join(ROOT, "runtime"), join(ROOT, "tools"), join(ROOT, "src")]) {
  const files = roots.flatMap((root) => moduleFiles(root));
  const pattern = new RegExp(`\\b${name}\\s*\\(`, "g");
  const hits = [];
  for (const file of files) {
    const count = (readFileSync(file, "utf8").match(pattern) ?? []).length;
    if (count) hits.push({ file, count });
  }
  return hits;
}

function withTemp(prefix, run) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  try { return run(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

async function load(path) {
  assert.ok(existsSync(path), `ORACLE-MOD-001 must exist at ${path}`);
  return import(pathToFileURL(path).href);
}

// ---------------------------------------------------------------------------
// Target assertions: the files and symbols are the RED points before T001.
// ---------------------------------------------------------------------------
test("ORACLE-MOD-001 the three layers and the read adapter exist at their declared paths", () => {
  for (const path of [DOMAIN, PORTS, USECASE, ADAPTER]) {
    assert.ok(existsSync(path), `ORACLE-MOD-001 must exist at ${path}`);
  }
});

test("ORACLE-MOD-001 domain exports the contract, the classifier, both predicates and selectCandidateRef", async () => {
  const domain = await load(DOMAIN);
  assert.deepEqual(Object.keys(domain).sort(),
    ["CAPTURE_SETTLEMENT_CONTRACT", "classifyCaptureOutput", "isSameBytes", "isSameInvocation", "selectCandidateRef"],
    `${DOMAIN} must export exactly the five domain symbols`);
  assert.equal(domain.CAPTURE_SETTLEMENT_CONTRACT.identity.module_url, pathToFileURL(DOMAIN).href);
  assert.equal(domain.CAPTURE_SETTLEMENT_CONTRACT.identity.subject, "captured-output-reuse-settlement");
  assert.equal(domain.selectCandidateRef({ explicitOutput: "/a.output", priorOutputRef: "/b.output" }), "/a.output");
  assert.equal(domain.selectCandidateRef({ explicitOutput: null, priorOutputRef: "/b.output" }), "/b.output");
});

test("ORACLE-MOD-001 ports declare the four capabilities and assert them", async () => {
  const ports = await load(PORTS);
  assert.deepEqual(Object.keys(ports).sort(), ["CAPTURE_SETTLEMENT_PORT", "assertCaptureSettlementPort"]);
  assert.deepEqual(Object.keys(ports.CAPTURE_SETTLEMENT_PORT).sort(),
    ["publishReceipt", "readBytes", "readReceipt", "resolveRef"],
    `${PORTS} must name exactly the four capabilities`);
  const complete = { resolveRef() {}, readReceipt() {}, readBytes() {}, publishReceipt() {} };
  assert.equal(ports.assertCaptureSettlementPort(complete), complete);
  const readsOnly = { resolveRef() {}, readReceipt() {}, readBytes() {} };
  assert.equal(ports.assertCaptureSettlementPort(readsOnly), readsOnly, "the read port needs three capabilities");
  assert.throws(() => ports.assertCaptureSettlementPort({ resolveRef() {}, readBytes() {} }),
    { name: "TypeError", message: /^CAPTURE_SETTLEMENT_PORT_INVALID:/ });
  assert.throws(() => ports.assertCaptureSettlementPort({ ...complete, publishReceipt: "write" }, { publish: true }),
    { name: "TypeError", message: /^CAPTURE_SETTLEMENT_PORT_INVALID:/ });
  assert.throws(() => ports.assertCaptureSettlementPort(null), { name: "TypeError", message: /^CAPTURE_SETTLEMENT_PORT_INVALID:/ });
});

test("ORACLE-MOD-001 usecase and adapter export one construction symbol each", async () => {
  const usecase = await load(USECASE);
  const adapter = await load(ADAPTER);
  assert.deepEqual(Object.keys(usecase), ["createSettleCaptureOutput"]);
  assert.deepEqual(Object.keys(adapter), ["createReceiptFilePort"]);
});

// ---------------------------------------------------------------------------
// Dependency direction: zero edges out of src, and the usecase only names its
// own domain/ports files.
// ---------------------------------------------------------------------------
test("ORACLE-MOD-001 domain and ports stay zero-import; usecase only imports its own domain and ports", () => {
  const domainEdges = importEdges(readFileSync(DOMAIN, "utf8"));
  assert.deepEqual(domainEdges.map((e) => e.specifier), [], `${DOMAIN} must stay zero-import; found ${formatted(
    domainEdges.map((e) => ({ file: DOMAIN, ...e })))}`);
  const portsEdges = importEdges(readFileSync(PORTS, "utf8"));
  assert.deepEqual(portsEdges.map((e) => e.specifier), [], `${PORTS} must stay zero-import; found ${formatted(
    portsEdges.map((e) => ({ file: PORTS, ...e })))}`);
  const usecaseEdges = importEdges(readFileSync(USECASE, "utf8")).map((e) => e.specifier).sort();
  assert.deepEqual(usecaseEdges, ["../domain/reuse-rule.mjs", "../ports/capture-settlement-port.mjs"],
    `${USECASE} must only import its own domain and ports`);
  assert.deepEqual(srcLayerViolations(readFileSync(USECASE, "utf8"), USECASE), []);
});

test("ORACLE-MOD-001 every file under src has zero edges to runtime, tools and node", () => {
  const files = moduleFiles(join(ROOT, "src"));
  assert.ok(files.length >= 3, "src must hold the three capture-settlement layers");
  const violations = files.flatMap((file) => srcLayerViolations(readFileSync(file, "utf8"), file));
  assert.deepEqual(violations, [], formatted(violations));
});

function adapterViolations(source) {
  const violations = [];
  for (const specifier of importEdges(source).map((edge) => edge.specifier)) {
    if (specifier.startsWith("node:")) continue;
    if (specifier.endsWith("capture-settlement-port.mjs")) continue;
    violations.push(`forbidden adapter import ${specifier}`);
  }
  if (source.includes("createSettleCaptureOutput(")) violations.push("adapter constructs the usecase");
  if (source.includes("classifyCaptureOutput(")) violations.push("adapter classifies instead of the domain");
  if (!source.includes("readBytes(") || !source.includes("readReceipt(")) violations.push("adapter does not implement the read capabilities");
  return violations;
}

test("ORACLE-MOD-001 the adapter reads files but never constructs the usecase or domain", () => {
  const source = readFileSync(ADAPTER, "utf8");
  assert.deepEqual(adapterViolations(source), []);
  const outer = `${source}\nexport { createSettleCaptureOutput } from "../../src/capture-settlement/usecases/settle-capture-output.mjs";\n`;
  assert.match(adapterViolations(outer).join("; "), /forbidden adapter import/);
  assert.match(adapterViolations(outer).join("; "), /constructs the usecase|forbidden/);
});

// ---------------------------------------------------------------------------
// One assembly site: construction happens once, in the CLI, and the resolver
// hands the write port to the usecase.
// ---------------------------------------------------------------------------
function assemblyViolations(cliSource) {
  const violations = [];
  if (!/import\s*\{[^}]*\bcreateReceiptFilePort\b[^}]*\}\s*from\s*"\.\.\/\.\.\/runtime\/interface\/capture-settlement-receipts\.mjs"/.test(cliSource)) {
    violations.push("cli does not import createReceiptFilePort from the read adapter");
  }
  if (!/import\s*\{[^}]*\bcreateSettleCaptureOutput\b[^}]*\}\s*from\s*"\.\.\/\.\.\/src\/capture-settlement\/usecases\/settle-capture-output\.mjs"/.test(cliSource)) {
    violations.push("cli does not import createSettleCaptureOutput from the usecase");
  }
  if (/\bclassifyCaptureOutput\b/.test(cliSource)) violations.push("cli still names the classifier directly");
  const body = functionBody(cliSource, "captureOutputSettlement");
  if (!body.includes("createReceiptFilePort({ recordDir })")) violations.push("captureOutputSettlement does not build the read adapter");
  if (!body.includes("createSettleCaptureOutput({ port })")) violations.push("captureOutputSettlement does not build the usecase");
  if (!/\(\s*observed\s*,\s*publisher\s*\)\s*=>/.test(body)) violations.push("captureOutputSettlement resolver does not receive the write port");
  if (!/settle\(\{[\s\S]*?publisher[\s\S]*?\}\)/.test(body)) violations.push("captureOutputSettlement does not hand the publisher to the usecase");
  return violations;
}

test("ORACLE-MOD-001 construction symbols have exactly one definition and one call site, all in the CLI", () => {
  for (const [name, definitions] of [["createSettleCaptureOutput", [USECASE]], ["createReceiptFilePort", [ADAPTER]]]) {
    const hits = assemblySites(name);
    const calls = hits.reduce((total, hit) => total + hit.count, 0);
    assert.equal(hits.length, 2, `${name} must have exactly one definition and one call site; saw ${hits.map((h) => `${h.file}:${h.count}`).join(", ")}`);
    assert.equal(calls, 2, `${name} must be defined once and called once; saw ${calls}`);
    const definition = hits.find((hit) => definitions.includes(hit.file));
    assert.ok(definition, `${name} must be defined in ${definitions.join(", ")}`);
    assert.equal(definition.count, 1, `${name} must be defined once in ${definition.file}`);
    const call = hits.find((hit) => hit.file === CLI);
    assert.ok(call, `${name} must be called from ${CLI}`);
    assert.equal(call.count, 1, `${name} must be called once from ${CLI}`);
  }
  const cli = readFileSync(CLI, "utf8");
  assert.deepEqual(assemblyViolations(cli), []);
});

test("ORACLE-MOD-001 a second assembly site in a scanned root is named", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p1-second-assembly-")));
  try {
    const probe = join(root, "second-assembly.mjs");
    writeFileSync(probe, 'import { createSettleCaptureOutput } from "../../src/capture-settlement/usecases/settle-capture-output.mjs";\nexport const probe = () => createSettleCaptureOutput({ port: {} });\n');
    const repoHits = assemblySites("createSettleCaptureOutput");
    assert.equal(repoHits.reduce((total, hit) => total + hit.count, 0), 2, "the product tree keeps one definition and one call");
    const probeHits = assemblySites("createSettleCaptureOutput", [root]);
    assert.equal(probeHits.reduce((total, hit) => total + hit.count, 0), 1);
    assert.equal(probeHits[0].file, probe, `the probe ${probe} must be named`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("ORACLE-MOD-001 a CLI copy that drops the write port is named by the assembly oracle", () => {
  const cli = readFileSync(CLI, "utf8");
  const noPublisher = cli.replace("(observed, publisher) =>", "(observed) =>");
  assert.notEqual(noPublisher, cli, "phantom mutation: the CLI resolver must take (observed, publisher)");
  assert.match(assemblyViolations(noPublisher).join("; "), /does not receive the write port/);
  const noUsecase = cli.replace("createSettleCaptureOutput({ port })", "notTheUsecase({ port })");
  assert.notEqual(noUsecase, cli);
  assert.match(assemblyViolations(noUsecase).join("; "), /does not build the usecase/);
});

// ---------------------------------------------------------------------------
// Pure query stays a single direct read.
// ---------------------------------------------------------------------------
function pureForwarderChains(source, target) {
  const wrappers = new Map();
  for (const match of source.matchAll(/\bfunction\s+([A-Za-z0-9_$]+)\s*\([^)]*\)\s*\{\s*return\s+([A-Za-z0-9_$]+)\s*\([^)]*\)\s*;?\s*\}/g)) {
    wrappers.set(match[1], match[2]);
  }
  const chains = [];
  for (const name of wrappers.keys()) {
    let current = name, depth = 0;
    while (wrappers.has(current) && depth < 32) { current = wrappers.get(current); depth += 1; }
    if (current === target) chains.push({ name, depth });
  }
  return chains;
}

test("ORACLE-MOD-001 readTaskFacts stays a single direct pure query and src never references it", async () => {
  const store = readFileSync(join(ROOT, "runtime/task/task-store.mjs"), "utf8");
  const body = functionBody(store, "readTaskFacts");
  assert.match(body, /readFile\(/);
  assert.match(body, /factLines\(/);
  assert.deepEqual(pureForwarderChains(store, "readTaskFacts"), [], "readTaskFacts must not be reached through pure forwarding layers");
  const files = moduleFiles(join(ROOT, "src"));
  for (const file of files) {
    assert.ok(!readFileSync(file, "utf8").includes("readTaskFacts"), `${file} must not wrap the pure query readTaskFacts`);
  }
  const copy = `${store}\nexport function layerOne(taskRoot) { return layerTwo(taskRoot); }\nexport function layerTwo(taskRoot) { return readTaskFacts(taskRoot); }\n`;
  assert.deepEqual(pureForwarderChains(copy, "readTaskFacts").map((chain) => chain.name), ["layerOne", "layerTwo"]);
});

// ---------------------------------------------------------------------------
// Isolated copies: every forbidden shape must be named with file:line.
// ---------------------------------------------------------------------------
test("ORACLE-MOD-001 isolated domain/usecase copies with forbidden edges are named with file:line", async () => {
  await withTemp("p1-capture-layers-", async (root) => {
    const domainSource = readFileSync(DOMAIN, "utf8");
    const inner = join(root, "domain-with-node-fs.mjs");
    writeFileSync(inner, `${domainSource}\nimport "node:fs";\n`);
    const innerViolations = srcLayerViolations(readFileSync(inner, "utf8"), inner);
    assert.deepEqual(innerViolations.map((v) => [v.kind, v.detail]),
      [["bare-node", "node:fs"]], formatted(innerViolations));
    assert.equal(innerViolations[0].line, domainSource.split("\n").length + 1);

    const usecaseSource = readFileSync(USECASE, "utf8");
    const outer = join(root, "usecase-reads-adapter.mjs");
    writeFileSync(outer, `${usecaseSource}\nimport { createReceiptFilePort } from "../../runtime/interface/capture-settlement-receipts.mjs";\n`);
    const outerViolations = srcLayerViolations(readFileSync(outer, "utf8"), outer);
    assert.ok(outerViolations.some((v) => v.kind === "cross-layer" && v.detail.includes("capture-settlement-receipts.mjs")), formatted(outerViolations));

    const adapterSource = readFileSync(ADAPTER, "utf8");
    const adapter = join(root, "adapter-constructs-usecase.mjs");
    writeFileSync(adapter, `${adapterSource}\nexport { createSettleCaptureOutput } from "../../src/capture-settlement/usecases/settle-capture-output.mjs";\n`);
    assert.match(adapterViolations(readFileSync(adapter, "utf8")).join("; "), /forbidden adapter import/);
  });
});

// ---------------------------------------------------------------------------
// The usecase must write through the port, in order. A pure reader (no write
// port) and a write-before-classify copy are both named.
// ---------------------------------------------------------------------------
function usecaseViolations(source) {
  const violations = [];
  if (!source.includes("selectCandidateRef(")) violations.push("usecase does not select the candidate through the domain");
  if (!source.includes("classifyCaptureOutput(")) violations.push("usecase does not call the classifier");
  if (!source.includes("publishReceipt(")) violations.push("usecase does not publish through the write port");
  if (!/\.endsWith\(["']\.output["']\)/.test(source)) violations.push("usecase does not derive the receipt ref from the output ref");
  if (!source.includes("deduplication: unknown (")) violations.push("usecase does not map unknown to the declared disposition text");
  if (!source.includes("reused: ")) violations.push("usecase does not map reused to the declared disposition text");
  if (!source.includes("port.readReceipt(") || !source.includes("port.readBytes(")) violations.push("usecase does not read through the port");
  const classify = source.indexOf("classifyCaptureOutput(");
  const publish = source.indexOf("publishReceipt(");
  if (classify >= 0 && publish >= 0 && publish < classify) violations.push("usecase publishes before classifying");
  return violations;
}

test("ORACLE-MOD-001 the usecase carries ref derivation, candidate selection, disposition mapping and one write", () => {
  const source = readFileSync(USECASE, "utf8");
  assert.deepEqual(usecaseViolations(source), []);
  const noPublish = source.replaceAll("publishReceipt(", "readOnlyPort(");
  assert.notEqual(noPublish, source);
  assert.match(usecaseViolations(noPublish).join("; "), /does not publish through the write port/);
  const writeFirst = `const early = publisher.publishReceipt({ output_ref: "x" });\n${source}`;
  assert.match(usecaseViolations(writeFirst).join("; "), /publishes before classifying/);
  const noSelection = source.replaceAll("selectCandidateRef(", "explicitly(");
  assert.match(usecaseViolations(noSelection).join("; "), /does not select the candidate/);
  const nodeWrite = `${source}\nimport("node:fs");\n`;
  assert.notDeepEqual(srcLayerViolations(nodeWrite, USECASE), []);
});

// ---------------------------------------------------------------------------
// Removing the domain module turns the chain into a named missing-file failure.
// ---------------------------------------------------------------------------
test("ORACLE-MOD-001 removing the domain module fails by name instead of silently passing", async () => {
  await withTemp("p1-capture-missing-domain-", async (root) => {
    const moduleRoot = join(root, "src/capture-settlement");
    mkdirSync(join(moduleRoot, "ports"), { recursive: true });
    mkdirSync(join(moduleRoot, "usecases"), { recursive: true });
    writeFileSync(join(moduleRoot, "ports/capture-settlement-port.mjs"), readFileSync(PORTS, "utf8"));
    writeFileSync(join(moduleRoot, "usecases/settle-capture-output.mjs"), readFileSync(USECASE, "utf8"));
    await assert.rejects(async () => { await import(pathToFileURL(join(moduleRoot, "usecases/settle-capture-output.mjs")).href); },
      (error) => {
        assert.match(String(error.code), /ERR_MODULE_NOT_FOUND/);
        assert.match(error.message, /reuse-rule\.mjs/, `${root} must name the missing domain file`);
        return true;
      });
  });
});
