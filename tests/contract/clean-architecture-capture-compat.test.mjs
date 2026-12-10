// ORACLE-MOD-002 — P1 old-path compatibility oracle.
//
// `runtime/interface/output-reuse.mjs` must stay importable and export the four
// original symbols as the very same entities the domain exports. The bucket may
// only re-export: a second contract copy or a widened export surface is named.
// Signatures are asserted by arity so a signature change cannot pass behind a
// green CLI run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OLD = join(ROOT, "runtime/interface/output-reuse.mjs");
const DOMAIN = join(ROOT, "src/capture-settlement/domain/reuse-rule.mjs");
const OWNER = join(ROOT, "runtime/interface/run-command.mjs");

const ORIGINAL_SYMBOLS = ["CAPTURE_SETTLEMENT_CONTRACT", "classifyCaptureOutput", "isSameInvocation", "isSameBytes"];

async function load(path) {
  assert.ok(existsSync(path), `ORACLE-MOD-002 must exist at ${path}`);
  return import(pathToFileURL(path).href);
}

// A compat bucket may hold comments, blank lines and export-from lines only.
function compatViolations(source) {
  const violations = [];
  const code = source.split("\n").filter((line) => line.trim() && !line.trim().startsWith("//"));
  for (const line of code) {
    if (!/^\s*export\s*\{[^}]*\}\s*from\s*"[^"]+";\s*$/.test(line)) violations.push(`non re-export line: ${line.trim()}`);
  }
  if (/\bexport\s*\*/.test(source)) violations.push("export * is forbidden in the compat bucket");
  const exported = [...source.matchAll(/export\s*\{([^}]*)\}\s*from/g)]
    .flatMap((match) => match[1].split(",").map((name) => name.trim()).filter(Boolean));
  const unique = [...new Set(exported)].sort();
  if (unique.length !== ORIGINAL_SYMBOLS.length || unique.some((name) => !ORIGINAL_SYMBOLS.includes(name))) {
    violations.push(`compat bucket exports ${unique.join(", ") || "nothing"}; expected ${ORIGINAL_SYMBOLS.join(", ")}`);
  }
  for (const literal of [
    "captured-output-reuse-settlement", "OUTPUT_SETTLEMENT_CONTRACT_INVALID", "candidate receipt/ref mismatch",
    "bytes differ", "different invocation outcome", "function classifyCaptureOutput", "const CAPTURE",
  ]) {
    if (source.includes(literal)) violations.push(`second contract copy: ${literal}`);
  }
  return violations;
}

test("ORACLE-MOD-002 the old path exports the four original symbols as the same domain entities", async () => {
  const old = await load(OLD);
  const domain = await load(DOMAIN);
  assert.deepEqual(Object.keys(old).sort(), [...ORIGINAL_SYMBOLS].sort(), `${OLD} must export exactly the four original symbols`);
  for (const name of ORIGINAL_SYMBOLS) {
    assert.equal(old[name], domain[name], `${name} from ${OLD} must be the same entity as from ${DOMAIN}`);
  }
});

test("ORACLE-MOD-002 the old path is a pure re-export bucket with no second contract", () => {
  const source = readFileSync(OLD, "utf8");
  assert.deepEqual(compatViolations(source), []);
  assert.ok(!source.includes("selectCandidateRef"), "the bucket must not widen to the new domain symbol");
  const removed = source.replace(/CAPTURE_SETTLEMENT_CONTRACT,\s*/, "");
  assert.notEqual(removed, source);
  assert.match(compatViolations(removed).join("; "), /compat bucket exports/);
  const widened = `${source}\nexport * from "../../src/capture-settlement/domain/reuse-rule.mjs";\n`;
  assert.match(compatViolations(widened).join("; "), /export \* is forbidden/);
  const secondCopy = `${source}\nexport const CAPTURE_SETTLEMENT_CONTRACT = { identity: { subject: "captured-output-reuse-settlement" } };\n`;
  assert.match(compatViolations(secondCopy).join("; "), /second contract copy/);
});

test("ORACLE-MOD-002 the capture owner still imports its byte predicate from the old path", () => {
  const owner = readFileSync(OWNER, "utf8");
  assert.match(owner, /^import \{ isSameBytes \} from "\.\/output-reuse\.mjs";$/m,
    `${OWNER} must keep importing isSameBytes from the old path`);
  const dropped = owner.replace(/^import \{ isSameBytes \} from "\.\/output-reuse\.mjs";\n?/m, "");
  assert.notEqual(dropped, owner, "the import line must be present to drop");
  assert.doesNotMatch(dropped, /^import \{ isSameBytes \} from "\.\/output-reuse\.mjs";$/m);
});

test("ORACLE-MOD-002 original signatures and the contract identity are unchanged", async () => {
  const old = await load(OLD);
  const domain = await load(DOMAIN);
  assert.equal(old.classifyCaptureOutput.length, 1, "classifyCaptureOutput must keep one parameter");
  assert.equal(old.isSameInvocation.length, 2, "isSameInvocation must keep two parameters");
  assert.equal(old.isSameBytes.length, 2, "isSameBytes must keep two parameters");
  const contract = old.CAPTURE_SETTLEMENT_CONTRACT;
  assert.equal(contract, domain.CAPTURE_SETTLEMENT_CONTRACT);
  assert.equal(contract.identity.subject, "captured-output-reuse-settlement");
  assert.equal(contract.identity.caller, "tools/cli/stage-runtime.mjs#captureOutputSettlement");
  assert.equal(contract.identity.module_url, pathToFileURL(DOMAIN).href, "the contract must name the domain file");
  assert.equal(contract.state.writes, false);
  assert.equal(contract.state.replay, false);
  assert.deepEqual(Object.keys(contract).sort(), ["exceptions", "identity", "semantics", "shape", "state"]);
});

test("ORACLE-MOD-002 a detached copy of the bucket that loses one export is named", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p1-capture-compat-")));
  try {
    const source = readFileSync(OLD, "utf8");
    const copy = join(root, "output-reuse.mjs");
    const localized = source.replace('"../../src/capture-settlement/domain/reuse-rule.mjs"',
      JSON.stringify(pathToFileURL(DOMAIN).href));
    writeFileSync(copy, localized.replace(/isSameInvocation,\s*/, ""));
    assert.ok(!readFileSync(copy, "utf8").includes("isSameInvocation,"));
    assert.match(compatViolations(readFileSync(copy, "utf8")).join("; "), /compat bucket exports/);
    const copyModule = await import(pathToFileURL(copy).href);
    assert.equal(copyModule.isSameInvocation, undefined, `${copy} must lose the detached export`);
    assert.ok(resolve(copy).startsWith(realpathSync(tmpdir())), "the copy stays in the temp root");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
