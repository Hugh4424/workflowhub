// ORACLE-ARCH-RULES — P1 rule test for the five architecture rules.
//
// This file is self-contained and only reads production sources. Each D2
// counterexample is rebuilt in an isolated copy under mkdtempSync and must
// produce a named red point:
//   D2①  rejection moved into the file adapter, pure judgment loses it
//   D2②  five reverse-dependency variants inside the inner module
//   D2③  real public entry: `receipt_ref` reuses, `receiptRef` is rejected;
//        an isolated copy of the input gate silently accepts `receiptRef`
//   D2③b the real caller chain CLI → usecase → domain is broken in copies
//   D2④  `readTaskFacts` stays a direct pure query; two forwarding layers fail
//
// D2③b shares P2's wiring source: the production side is the CLI assembling
// the usecase, the usecase calling `classifyCaptureOutput`, and that function's
// body calling both predicates. The isolated-copy negatives read only the
// copy's bytes; the other assertions stay untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isSameBytes, isSameInvocation } from "../../src/capture-settlement/domain/reuse-rule.mjs";
import { readTaskFacts } from "../../runtime/task/task-store.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const INNER = join(ROOT, "src/capture-settlement/domain/reuse-rule.mjs");
const USE_CASE = join(ROOT, "src/capture-settlement/usecases/settle-capture-output.mjs");
const TASK_STORE = join(ROOT, "runtime/task/task-store.mjs");

// Same lexical scanner as T001: bare, relative, export-from, literal import()
// and require() are all recognized. It is a text negative, not a real parser.
const EDGE_PATTERNS = Object.freeze([
  { kind: "import", pattern: /\bimport(?!\s*\()\s*(?:[^;"']*?\bfrom\s*)?["']([^"'\n]+)["']/g },
  { kind: "export-from", pattern: /\bexport\s*(?:[^;"']*?\bfrom\s*)["']([^"'\n]+)["']/g },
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

function functionBody(source, name) {
  const start = new RegExp(`\\bfunction\\s+${name}\\s*\\(`).exec(source);
  assert.ok(start, `missing function ${name}`);
  const end = source.indexOf("\n}", start.index);
  assert.ok(end > start.index, `cannot bound function ${name}`);
  return source.slice(start.index, end + 2);
}

// Rule 4/5 scanner for the inner layer. Every entry names the file, line and
// offending symbol so a copy is never reported as an anonymous failure.
const DIRECT_NEW_ALLOWED = new Set(["TypeError", "Error", "Set", "Map", "Array", "Object", "Uint8Array", "Buffer", "Date", "RegExp", "Promise", "URL"]);
const CONCRETE_WRITER = /^\.\/(?:run-command|task-handle|runtime-facade|record-lock|safe-write)\.mjs$/;

function innerViolations(source) {
  const violations = [];
  for (const edge of findImportEdges(source)) {
    if (edge.kind === "require-call") { violations.push({ kind: "require-call", line: edge.line, detail: edge.specifier }); continue; }
    if (edge.specifier.startsWith("node:")) { violations.push({ kind: "bare-node", line: edge.line, detail: edge.specifier }); continue; }
    if (edge.specifier.startsWith("..")) { violations.push({ kind: "cross-module", line: edge.line, detail: edge.specifier }); continue; }
    if (CONCRETE_WRITER.test(edge.specifier)) { violations.push({ kind: "concrete-writer", line: edge.line, detail: edge.specifier }); continue; }
    violations.push({ kind: "relative-import", line: edge.line, detail: edge.specifier });
  }
  for (const match of source.matchAll(/\bprocess\.env\b/g)) {
    violations.push({ kind: "env-selection", line: source.slice(0, match.index).split("\n").length, detail: "process.env" });
  }
  for (const match of source.matchAll(/\bnew\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    if (DIRECT_NEW_ALLOWED.has(match[1])) continue;
    violations.push({ kind: "direct-new", line: source.slice(0, match.index).split("\n").length, detail: `new ${match[1]}` });
  }
  return violations.sort((left, right) => left.line - right.line);
}

function formatViolations(file, violations) {
  return violations.map((violation) => `${file}:${violation.line} ${violation.kind} ${violation.detail}`).join("; ");
}

async function withTemp(prefix, run) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  try { return await run(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

function writeCopy(root, name, source) {
  const path = join(root, name);
  writeFileSync(path, source);
  return path;
}

// ---------------------------------------------------------------------------
// D2①: moving rejection into a file adapter leaves the pure judgment without it
// ---------------------------------------------------------------------------
test("ORACLE-RULES-D2① 拒绝移入适配器：副本失去具名拒绝", async (t) => {
  await withTemp("p1-arch-d2-1-", async (root) => {
    const source = readFileSync(INNER, "utf8");
    const adapter = [
      '',
      'import { readFileSync } from "node:fs";',
      'export function readInvocationAdapter(path) {',
      '  const raw = JSON.parse(readFileSync(path, "utf8"));',
      '  if (!isRecord(raw)) invalid("OUTPUT_REUSE_INVOCATION_INVALID", "adapter must reject");',
      '  return raw;',
      '}',
      '',
    ].join("\n");
    const copySource = source
      .replace('  if (!isRecord(previous)) invalid("OUTPUT_REUSE_INVOCATION_INVALID", "previous invocation must be a plain object");\n', "")
      .replace('  if (!isRecord(observed)) invalid("OUTPUT_REUSE_INVOCATION_INVALID", "observed invocation must be a plain object");\n', "")
      + adapter;
    const copyPath = writeCopy(root, "adapter-owns-rejection.mjs", copySource);
    const copy = await import(pathToFileURL(copyPath).href);
    const previous = { argv: ["node", "owned.mjs"], cwd: "/fixture", exit_code: 0, signal: null, timed_out: false, cancelled: false, truncated: false };

    assert.equal(isSameInvocation(previous, { ...previous }), true);
    assert.throws(() => isSameInvocation(previous, "receipt"), { name: "TypeError", message: /^OUTPUT_REUSE_INVOCATION_INVALID:/ });
    // Same legal input keeps the same verdict; the illegal input is no longer
    // rejected because rejection now lives in the adapter.
    assert.equal(copy.isSameInvocation(previous, { ...previous }), true);
    assert.equal(copy.isSameInvocation(previous, "receipt"), false, `${copyPath} lost the named rejection`);
    const invalidFile = writeCopy(root, "invalid-invocation.json", JSON.stringify([previous]));
    assert.throws(() => copy.readInvocationAdapter(invalidFile), { name: "TypeError", message: /^OUTPUT_REUSE_INVOCATION_INVALID:/ });
    t.diagnostic(`RED ${copyPath}:2 bare-node node:fs (ORACLE-RULES-D2① adapter owns rejection; pure judgment returns false without named rejection)`);
  });
});

// ---------------------------------------------------------------------------
// D2②: five reverse-dependency variants are each named with line and symbol
// ---------------------------------------------------------------------------
test("ORACLE-RULES-D2② 内层反向依赖：五个变体各自被点名", async (t) => {
  await withTemp("p1-arch-d2-2-", (root) => {
    const real = readFileSync(INNER, "utf8");
    const variants = [
      { kind: "bare-node", name: "bare-node-fs.mjs", source: `${real}\nimport "node:fs";\n`, detail: "node:fs", symbol: "node:fs" },
      { kind: "concrete-writer", name: "concrete-writer.mjs", source: `${real}\nimport { captureCommand } from "./run-command.mjs";\n`, detail: "./run-command.mjs", symbol: "captureCommand" },
      { kind: "env-selection", name: "env-selection.mjs", source: `${real}\nconst writer = process.env.WORKFLOWHUB_WRITER;\n`, detail: "process.env", symbol: "process.env.WORKFLOWHUB_WRITER" },
      { kind: "direct-new", name: "direct-new.mjs", source: `${real}\nconst writer = new RunCommandWriter();\n`, detail: "new RunCommandWriter", symbol: "new RunCommandWriter" },
      { kind: "cross-module", name: "cross-module.mjs", source: `${real}\nexport { BOUND_STEP_WRITER } from "../../tools/cli/stage-runtime.mjs";\n`, detail: "../../tools/cli/stage-runtime.mjs", symbol: "BOUND_STEP_WRITER" },
    ];
    assert.deepEqual(innerViolations(real), [], `${INNER} must stay a zero-import inner module`);
    for (const variant of variants) {
      const copyPath = writeCopy(root, variant.name, variant.source);
      const violations = innerViolations(readFileSync(copyPath, "utf8"));
      const hit = violations.find((violation) => violation.kind === variant.kind);
      assert.ok(hit, `${copyPath} was not named for ${variant.kind}; saw ${formatViolations(copyPath, violations)}`);
      assert.equal(hit.detail, variant.detail);
      assert.equal(hit.line, real.split("\n").length + 1, `${copyPath}:${hit.line} must point at the appended edge`);
      t.diagnostic(`RED ${formatViolations(copyPath, [hit])} -> ${variant.symbol} (ORACLE-RULES-D2②)`);
    }
  });
});

// ---------------------------------------------------------------------------
// D2③ / D2③b: real public entry, input gate copy, and caller removal
// ---------------------------------------------------------------------------
function environment(storage, home) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  if (storage) env.WORKFLOWHUB_TASK_DIR = storage;
  if (home) { env.HOME = home; env.XDG_CONFIG_HOME = join(home, ".config"); }
  return env;
}

function git(cwd, ...argv) {
  return spawnSync("git", argv, { cwd, env: environment(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function makeFixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p1-arch-d2-3-")));
  const repo = join(root, "repo"), wt = join(root, "worktree"), storage = join(root, "storage");
  const home = join(root, "home"), taskId = "arch-rules-owned", hooks = join(root, "hooks");
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", taskId);
  mkdirSync(repo); mkdirSync(home); mkdirSync(taskDir, { recursive: true }); mkdirSync(hooks);
  for (const argv of [["init", "-q", "-b", "main"], ["config", "user.name", "P1 rules"], ["config", "user.email", "p1@example.invalid"], ["config", "commit.gpgsign", "false"], ["config", "core.hooksPath", hooks]]) {
    const result = git(repo, ...argv);
    assert.equal(result.status, 0, result.stderr);
  }
  writeFileSync(join(repo, "README.md"), "baseline\n");
  assert.equal(git(repo, "add", ".").status, 0);
  assert.equal(git(repo, "commit", "-qm", "owned baseline").status, 0);
  const worktree = git(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, wt, "main");
  assert.equal(worktree.status, 0, worktree.stderr);
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: wt,
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  return { root, repo, wt, storage, home, taskId, taskDir };
}

function invoke(fixture, input) {
  const inputPath = join(fixture.wt, "rules-input.json");
  writeFileSync(inputPath, JSON.stringify(input));
  return spawnSync(process.execPath, [
    CLI, "verify", "--action=execute", "--stage=build-code", "--project=workflowhub",
    `--task=${fixture.taskId}`, `--task-path=${fixture.taskDir}`, `--input=${inputPath}`,
  ], { cwd: fixture.wt, env: environment(fixture.storage, fixture.home), encoding: "utf8", timeout: 15_000 });
}

// The production gate lives inline in the CLI; this copy keeps the same allowed
// field set so the only difference is the deleted rejection line.
const GATE_SOURCE = [
  'const allowed = new Set(["argv", "shell", "command", "slug", "timeoutMs", "timeout_ms", "receipt_ref", "output_ref"]);',
  "export function gate(input) {",
  '  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("verify input must be an object");',
  '  if (Object.keys(input).some((key) => !allowed.has(key))) throw new TypeError("verify input has unknown fields");',
  "  return true;",
  "}",
  "",
].join("\n");

test("ORACLE-RULES-D2③ 旧调用断链：真实入口两跑与输入门副本", async (t) => {
  const fixture = makeFixture();
  try {
    const argv = [process.execPath, "-e", "console.log('arch-rules-original');process.exit(0)"];
    const firstRun = invoke(fixture, { argv, slug: "arch-rules-first" });
    assert.equal(firstRun.status, 0, firstRun.stderr);
    const first = JSON.parse(firstRun.stdout);

    const reuseRun = invoke(fixture, { argv, slug: "arch-rules-reuse", receipt_ref: first.receipt_ref, output_ref: first.output_ref });
    assert.equal(reuseRun.status, 0, reuseRun.stderr);
    const reuse = JSON.parse(reuseRun.stdout);
    assert.equal(reuse.output_ref, first.output_ref, "receipt_ref must reuse the same output_ref");
    assert.match(reuse.output_disposition, /^reused: .+ \(same bytes\)$/);
    t.diagnostic(`GREEN ${fixture.taskDir} (ORACLE-RULES-D2③ receipt_ref reuse: output_ref=${reuse.output_ref}; output_disposition=${reuse.output_disposition}; exit 0)`);

    const typoRun = invoke(fixture, { argv, slug: "arch-rules-typo", receiptRef: first.receipt_ref });
    assert.notEqual(typoRun.status, 0, "receiptRef must be rejected, not silently accepted");
    assert.match(typoRun.stderr, /unknown fields/);
    t.diagnostic(`RED ${fixture.taskDir} (ORACLE-RULES-D2③ real entry rejects receiptRef with "verify input has unknown fields", exit ${typoRun.status})`);

    // Isolated input gate: deleting only the unknown-key rejection makes the
    // same receiptRef pass silently.
    const gatePath = writeCopy(fixture.root, "gate-with-rejection.mjs", GATE_SOURCE);
    const openPath = writeCopy(fixture.root, "gate-without-rejection.mjs", GATE_SOURCE.replace(
      '  if (Object.keys(input).some((key) => !allowed.has(key))) throw new TypeError("verify input has unknown fields");\n', ""));
    const control = await import(pathToFileURL(gatePath).href);
    const open = await import(pathToFileURL(openPath).href);
    assert.throws(() => control.gate({ argv, slug: "arch-rules-gate", receiptRef: first.receipt_ref }), /unknown fields/);
    assert.equal(open.gate({ argv, slug: "arch-rules-gate", receiptRef: first.receipt_ref }), true);
    assert.notEqual(readFileSync(gatePath, "utf8"), readFileSync(openPath, "utf8"));
    t.diagnostic(`RED ${openPath} (unknown-fields rejection deleted at gate source line 4; ORACLE-RULES-D2③ input gate silently accepts receiptRef)`);
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

function wiringViolations(cli, inner, usecase) {
  const violations = [];
  const body = functionBody(cli, "captureOutputSettlement");
  if (!body.includes("createSettleCaptureOutput(")) violations.push("captureOutputSettlement does not assemble the settlement usecase");
  if (!body.includes("createReceiptFilePort(")) violations.push("captureOutputSettlement does not assemble the read adapter");
  if (!/import\s*\{[^}]*\bcreateSettleCaptureOutput\b[^}]*\}\s*from\s*"\.\.\/\.\.\/src\/capture-settlement\/usecases\/settle-capture-output\.mjs"/.test(cli)) {
    violations.push("cli does not import the settlement usecase from the module");
  }
  if (!/\bfrom\s*"\.\.\/domain\/reuse-rule\.mjs"/.test(usecase)) violations.push("usecase does not import the domain");
  if (!usecase.includes("classifyCaptureOutput(")) violations.push("usecase does not call classifyCaptureOutput");
  if (!usecase.includes("publishReceipt(")) violations.push("usecase does not publish through the write port");
  const classifier = functionBody(inner, "classifyCaptureOutput");
  if (!classifier.includes("isSameInvocation(")) violations.push("classifyCaptureOutput does not call isSameInvocation");
  if (!classifier.includes("isSameBytes(")) violations.push("classifyCaptureOutput does not call isSameBytes");
  return violations;
}

test("ORACLE-RULES-D2③b 真实调用方移除：CLI→usecase→domain 任一环断开都被点名", async (t) => {
  await withTemp("p1-arch-d2-3b-", (root) => {
    const cli = readFileSync(CLI, "utf8"), inner = readFileSync(INNER, "utf8"), usecase = readFileSync(USE_CASE, "utf8");
    assert.deepEqual(wiringViolations(cli, inner, usecase), []);
    const copyPath = join(root, "capture-output-settlement-without-usecase.mjs");
    writeFileSync(copyPath, cli.replace("createSettleCaptureOutput({ port })", "notTheUsecase({ port })"));
    const violations = wiringViolations(readFileSync(copyPath, "utf8"), inner, usecase);
    assert.equal(violations.length, 1, `expected one named violation in ${copyPath}`);
    assert.match(violations[0], /createSettleCaptureOutput|usecase/);
    const noImport = cli.replace(/^import \{ createSettleCaptureOutput \} from "\.\.\/\.\.\/src\/capture-settlement\/usecases\/settle-capture-output\.mjs";$/m, "");
    assert.notEqual(noImport, cli);
    assert.match(wiringViolations(noImport, inner, usecase).join("; "), /does not import the settlement usecase/);
    const noClassifier = usecase.replace("classifyCaptureOutput({", "notTheClassifier({");
    assert.notEqual(noClassifier, usecase);
    assert.match(wiringViolations(cli, inner, noClassifier).join("; "), /usecase does not call classifyCaptureOutput/);
    const noDomain = usecase.replace('from "../domain/reuse-rule.mjs"', 'from "../domain/other.mjs"');
    assert.notEqual(noDomain, usecase);
    assert.match(wiringViolations(cli, inner, noDomain).join("; "), /usecase does not import the domain/);
    t.diagnostic(`RED ${copyPath} (ORACLE-RULES-D2③b real caller removed: ${violations.join("; ")})`);
  });
});

// ---------------------------------------------------------------------------
// D2④: readTaskFacts is a direct pure query; two forwarding layers fail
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

test("ORACLE-RULES-D2④ 纯查询豁免：readTaskFacts 正例与两层纯转发负例", (t) => {
  const store = readFileSync(TASK_STORE, "utf8");
  const body = functionBody(store, "readTaskFacts");
  assert.match(body, /readFile\(/);
  assert.match(body, /factLines\(/);
  assert.deepEqual(pureForwarderChains(store, "readTaskFacts"), [], "readTaskFacts must not be reached through pure forwarding layers");

  const taskRoot = realpathSync(mkdtempSync(join(tmpdir(), "p1-arch-d2-4-")));
  try {
    writeFileSync(join(taskRoot, "task.json"), JSON.stringify({ task_id: "arch-rules-facts", project_name: "workflowhub" }));
    writeFileSync(join(taskRoot, "facts.jsonl"), JSON.stringify({ task_id: "arch-rules-facts", stage: "build-code", source: "owned fact" }) + "\n");
    const facts = readTaskFacts(taskRoot);
    assert.equal(facts.length, 1);
    assert.equal(facts[0].stage, "build-code");
    assert.equal(facts[0].source, "owned fact");

    const copySource = `${store}\nexport function layerOne(taskRoot) { return layerTwo(taskRoot); }\nexport function layerTwo(taskRoot) { return readTaskFacts(taskRoot); }\n`;
    const copyPath = writeCopy(taskRoot, "two-forwarding-layers.mjs", copySource);
    const chains = pureForwarderChains(copySource, "readTaskFacts");
    assert.deepEqual(chains, [{ name: "layerOne", depth: 2 }, { name: "layerTwo", depth: 1 }]);
    t.diagnostic(`RED ${copyPath} (ORACLE-RULES-D2④ pure query split through ${chains.map((chain) => `${chain.name}(depth ${chain.depth})`).join(", ")})`);
  } finally {
    rmSync(taskRoot, { recursive: true, force: true });
  }
});
