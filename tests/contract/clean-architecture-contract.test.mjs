// ORACLE-CAPTURE-CONTRACT — P2 contract test for the captured-output reuse
// declaration on the inner module.
//
// The subject is the real inner module `src/capture-settlement/domain/reuse-rule.mjs`
// by default (the old path is a re-export bucket). `OUTPUT_REUSE_SUBJECT` points
// the same command at an isolated copy
// (for example one whose `export` was deleted, or one that tampers with the
// contract) so the named assertions report the copy path instead of passing on
// the real module. The subject copy is loaded at test-module evaluation; the
// conflict copies below are loaded inside their tests so a load-time rejection
// is observed instead of crashing the whole file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const REAL_MODULE = join(ROOT, "src/capture-settlement/domain/reuse-rule.mjs");
const SUBJECT = process.env.OUTPUT_REUSE_SUBJECT ? realpathSync(resolve(process.env.OUTPUT_REUSE_SUBJECT)) : REAL_MODULE;
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const USECASE = join(ROOT, "src/capture-settlement/usecases/settle-capture-output.mjs");
const SUBJECT_IS_COPY = SUBJECT !== REAL_MODULE;
const subject = await import(pathToFileURL(SUBJECT).href);

const INVOCATION = Object.freeze({
  argv: ["node", "-e", "owned"], cwd: "/fixture", exit_code: 0, signal: null,
  timed_out: false, cancelled: false, truncated: false,
});
const OUTPUT_REF = "/fixture/tests/owned.output";
const BYTES = Uint8Array.from([1, 2, 3]);

function receiptOf(overrides = {}) {
  return { ...INVOCATION, output_ref: OUTPUT_REF, ...overrides };
}

function inputOf(overrides = {}) {
  return Object.freeze({
    priorReceipt: receiptOf(),
    observedInvocation: { ...INVOCATION },
    candidateRef: OUTPUT_REF,
    previousBytes: Uint8Array.from(BYTES),
    freshBytes: Uint8Array.from(BYTES),
    ...overrides,
  });
}

function invalidCode() {
  const code = subject.CAPTURE_SETTLEMENT_CONTRACT?.exceptions?.invalidInput;
  return typeof code === "string" && code.length ? code : "OUTPUT_SETTLEMENT_CONTRACT_INVALID";
}

function invalidPattern() {
  return new RegExp(`^${invalidCode().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:`);
}

function functionBody(source, name) {
  const start = new RegExp(`\\bfunction\\s+${name}\\s*\\(`).exec(source);
  assert.ok(start, `missing function ${name}`);
  const end = source.indexOf("\n}", start.index);
  assert.ok(end > start.index, `cannot bound function ${name}`);
  return source.slice(start.index, end + 2);
}

async function withTemp(prefix, run) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  try {
    return await run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function writeCopy(root, name, source) {
  const path = join(root, name);
  writeFileSync(path, source);
  return path;
}

function copyOfReal(root, name, replace, withValue) {
  const source = readFileSync(REAL_MODULE, "utf8");
  assert.ok(source.includes(replace), `phantom mutation: ${REAL_MODULE} does not contain ${JSON.stringify(replace)}`);
  return writeCopy(root, name, source.replace(replace, withValue));
}

// ---------------------------------------------------------------------------
// Top-level oracle: the contract object and the classifier exist.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT the inner module exports the five-element contract and a classifier", () => {
  const contract = subject.CAPTURE_SETTLEMENT_CONTRACT;
  assert.ok(contract && typeof contract === "object" && !Array.isArray(contract), `${SUBJECT} must export CAPTURE_SETTLEMENT_CONTRACT`);
  assert.deepEqual(Object.keys(contract).sort(), ["exceptions", "identity", "semantics", "shape", "state"]);
  assert.deepEqual(Object.keys(contract.identity).sort(), ["boundary", "caller", "module_url", "subject"]);
  assert.equal(typeof subject.classifyCaptureOutput, "function", `${SUBJECT} must export classifyCaptureOutput`);
});

// ---------------------------------------------------------------------------
// D4: five positives and five negatives judged from the contract's shape.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-D4-P1 same invocation, ref and bytes reuse", () => {
  assert.deepEqual(subject.classifyCaptureOutput(inputOf()), { kind: "reused", outputRef: OUTPUT_REF });
});

test("ORACLE-CAPTURE-CONTRACT-D4-P2 different slug with identical recorded fields reuses", () => {
  const observed = { ...INVOCATION, slug: "another-owned-label" };
  assert.deepEqual(subject.classifyCaptureOutput(inputOf({ observedInvocation: observed })), { kind: "reused", outputRef: OUTPUT_REF });
});

test("ORACLE-CAPTURE-CONTRACT-D4-P3 extra keys on both sides are ignored", () => {
  const input = inputOf({
    priorReceipt: receiptOf({ extraReceiptKey: 1 }),
    observedInvocation: { ...INVOCATION, extraObservedKey: "ignored" },
  });
  assert.deepEqual(subject.classifyCaptureOutput(input), { kind: "reused", outputRef: OUTPUT_REF });
});

test("ORACLE-CAPTURE-CONTRACT-D4-P4 both sides missing the same field reuse", () => {
  const { truncated, ...shared } = INVOCATION;
  assert.equal(truncated, false);
  const input = inputOf({ priorReceipt: { ...shared, output_ref: OUTPUT_REF }, observedInvocation: { ...shared } });
  assert.deepEqual(subject.classifyCaptureOutput(input), { kind: "reused", outputRef: OUTPUT_REF });
});

test("ORACLE-CAPTURE-CONTRACT-D4-P5 both sides with the same explicit null reuse", () => {
  const input = inputOf({
    priorReceipt: receiptOf({ error: null }),
    observedInvocation: { ...INVOCATION, error: null },
  });
  assert.deepEqual(subject.classifyCaptureOutput(input), { kind: "reused", outputRef: OUTPUT_REF });
});

test("ORACLE-CAPTURE-CONTRACT-D4-N1 missing priorReceipt or an extra top-level key is rejected", () => {
  const { priorReceipt, ...missing } = inputOf();
  assert.equal(priorReceipt.output_ref, OUTPUT_REF);
  assert.throws(() => subject.classifyCaptureOutput(missing), { name: "TypeError", message: invalidPattern() });
  assert.throws(() => subject.classifyCaptureOutput({ ...inputOf(), extraTopLevel: true }), { name: "TypeError", message: invalidPattern() });
});

test("ORACLE-CAPTURE-CONTRACT-D4-N2 candidateRef must be a non-empty string", () => {
  for (const candidateRef of ["", 7, null]) {
    assert.throws(() => subject.classifyCaptureOutput(inputOf({ candidateRef })), { name: "TypeError", message: invalidPattern() });
  }
});

test("ORACLE-CAPTURE-CONTRACT-D4-N3 observedInvocation must be a plain object", () => {
  for (const observedInvocation of ["invocation", [], null]) {
    assert.throws(() => subject.classifyCaptureOutput(inputOf({ observedInvocation })), { name: "TypeError", message: invalidPattern() });
  }
});

test("ORACLE-CAPTURE-CONTRACT-D4-N4 priorReceipt null is rejected", () => {
  assert.throws(() => subject.classifyCaptureOutput(inputOf({ priorReceipt: null })), { name: "TypeError", message: invalidPattern() });
});

test("ORACLE-CAPTURE-CONTRACT-D4-N5 bytes must be Uint8Array", () => {
  assert.throws(() => subject.classifyCaptureOutput(inputOf({ previousBytes: "bytes" })), { name: "TypeError", message: invalidPattern() });
  assert.throws(() => subject.classifyCaptureOutput(inputOf({ freshBytes: [1, 2, 3] })), { name: "TypeError", message: invalidPattern() });
});

// ---------------------------------------------------------------------------
// S1–S3: the three unknown reasons come from the contract.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-S1 ref mismatch reason comes from the contract", () => {
  const reasons = subject.CAPTURE_SETTLEMENT_CONTRACT.semantics.reasons;
  assert.deepEqual(subject.classifyCaptureOutput(inputOf({ candidateRef: "/fixture/tests/other.output" })),
    { kind: "unknown", reason: reasons.candidateMismatch });
});

test("ORACLE-CAPTURE-CONTRACT-S2 invocation mismatch reason comes from the contract", () => {
  const reasons = subject.CAPTURE_SETTLEMENT_CONTRACT.semantics.reasons;
  const observed = { ...INVOCATION, argv: ["node", "-e", "different"] };
  assert.deepEqual(subject.classifyCaptureOutput(inputOf({ observedInvocation: observed })),
    { kind: "unknown", reason: reasons.invocationMismatch });
  // Zero signal: failed observations never reuse, even with identical fields.
  for (const zeroSignal of [{ timed_out: true }, { cancelled: true }, { error: { code: "CAPTURE_FAILED" } }]) {
    assert.deepEqual(subject.classifyCaptureOutput(inputOf({ observedInvocation: { ...INVOCATION, ...zeroSignal } })),
      { kind: "unknown", reason: reasons.invocationMismatch });
  }
});

test("ORACLE-CAPTURE-CONTRACT-S3 bytes mismatch reason comes from the contract", () => {
  const reasons = subject.CAPTURE_SETTLEMENT_CONTRACT.semantics.reasons;
  assert.deepEqual(subject.classifyCaptureOutput(inputOf({ freshBytes: Uint8Array.from([9, 9, 9]) })),
    { kind: "unknown", reason: reasons.bytesMismatch });
});

// ---------------------------------------------------------------------------
// Named export: deleting the contract export must fail this assertion by name.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-EXPORT contract and classifier are exported from the subject module", () => {
  assert.ok(subject.CAPTURE_SETTLEMENT_CONTRACT && typeof subject.CAPTURE_SETTLEMENT_CONTRACT === "object",
    `ORACLE-CAPTURE-CONTRACT-EXPORT ${SUBJECT} must export CAPTURE_SETTLEMENT_CONTRACT`);
  assert.equal(typeof subject.classifyCaptureOutput, "function",
    `ORACLE-CAPTURE-CONTRACT-EXPORT ${SUBJECT} must export classifyCaptureOutput`);
});

// ---------------------------------------------------------------------------
// Same source: CLI, this test and `identity.module_url` resolve one module.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-SAME-SOURCE CLI, usecase, test and contract resolve the same inner module", (t) => {
  if (SUBJECT_IS_COPY) {
    t.diagnostic(`SKIP same-source assertion: subject is the isolated copy ${SUBJECT}; only the target negative runs`);
    return;
  }
  const cli = readFileSync(CLI, "utf8");
  const imported = /\bfrom\s*"([^"]*settle-capture-output\.mjs)"/.exec(cli);
  assert.ok(imported, `ORACLE-CAPTURE-CONTRACT-SAME-SOURCE ${CLI} does not import the settlement usecase`);
  const cliResolved = realpathSync(resolve(dirname(CLI), imported[1]));
  const usecaseResolved = realpathSync(fileURLToPath(new URL("../../src/capture-settlement/usecases/settle-capture-output.mjs", import.meta.url)));
  assert.equal(cliResolved, usecaseResolved, `CLI resolves ${cliResolved}; this test resolves ${usecaseResolved}`);
  const usecase = readFileSync(usecaseResolved, "utf8");
  const domainImport = /\bfrom\s*"([^"]*domain\/reuse-rule\.mjs)"/.exec(usecase);
  assert.ok(domainImport, `ORACLE-CAPTURE-CONTRACT-SAME-SOURCE ${USECASE} does not import the domain`);
  const domainResolved = realpathSync(resolve(dirname(usecaseResolved), domainImport[1]));
  const testResolved = realpathSync(fileURLToPath(new URL("../../src/capture-settlement/domain/reuse-rule.mjs", import.meta.url)));
  assert.equal(domainResolved, testResolved, `usecase resolves ${domainResolved}; this test resolves ${testResolved}`);
  assert.equal(subject.CAPTURE_SETTLEMENT_CONTRACT.identity.module_url, pathToFileURL(REAL_MODULE).href,
    "identity.module_url must name the real inner module");
});

// ---------------------------------------------------------------------------
// Classifier wiring: the classifier body calls both retained predicates; an
// isolated copy that drops either call must be named.
// ---------------------------------------------------------------------------
function classifierViolations(source) {
  const body = functionBody(source, "classifyCaptureOutput");
  const violations = [];
  if (!body.includes("isSameInvocation(")) violations.push("classifyCaptureOutput does not call isSameInvocation");
  if (!body.includes("isSameBytes(")) violations.push("classifyCaptureOutput does not call isSameBytes");
  return violations;
}

test("ORACLE-CAPTURE-CONTRACT-CLASSIFIER-WIRING classifier body calls both predicates", async () => {
  const real = readFileSync(SUBJECT, "utf8");
  assert.deepEqual(classifierViolations(real), [], `${SUBJECT} classifier must call both predicates`);
  await withTemp("p2-contract-wiring-", (root) => {
    const dropped = writeCopy(root, "classifier-without-invocation.mjs", real.replace(
      '  if (!isSameInvocation(input.priorReceipt, input.observedInvocation)) return { kind: "unknown", reason: reasons.invocationMismatch };\n', ""));
    const violations = classifierViolations(readFileSync(dropped, "utf8"));
    assert.equal(violations.length, 1, `expected one named violation in ${dropped}`);
    assert.match(violations[0], /isSameInvocation/);
  });
});

// ---------------------------------------------------------------------------
// Conflict copies: every deviation from the declared five-element shape is
// rejected at module load with the contract's invalid-input code.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-CONFLICT conflicting copies are rejected at load", async () => {
  const conflicts = [
    { name: "missing-state.mjs", replace: "  state: Object.freeze({", with: "  stateUnused: Object.freeze({", label: "missing state element" },
    { name: "replay-true.mjs", replace: "    replay: false,", with: "    replay: true,", label: "state.replay true" },
    { name: "other-subject.mjs", replace: 'subject: "captured-output-reuse-settlement"', with: 'subject: "another-settlement"', label: "identity.subject changed" },
    { name: "missing-reason.mjs", replace: '      bytesMismatch: "bytes differ",\n', with: "", label: "semantics.reasons.bytesMismatch deleted" },
    { name: "empty-code.mjs", replace: 'invalidInput: "OUTPUT_SETTLEMENT_CONTRACT_INVALID",', with: 'invalidInput: "",', label: "exceptions.invalidInput empty uses the fixed fallback" },
  ];
  await withTemp("p2-contract-conflict-", async (root) => {
    for (const conflict of conflicts) {
      const copy = copyOfReal(root, conflict.name, conflict.replace, conflict.with);
      const url = pathToFileURL(copy).href;
      await assert.rejects(async () => { await import(url); }, (error) => {
        assert.equal(error.name, "TypeError", `${copy} (${conflict.label}) must throw a TypeError`);
        assert.match(error.message, invalidPattern(), `${copy} (${conflict.label}) must carry the contract code`);
        return true;
      });
    }
  });
});

// ---------------------------------------------------------------------------
// Tampered copies: changing one contract value changes the observable behavior.
// ---------------------------------------------------------------------------
test("ORACLE-CAPTURE-CONTRACT-TAMPER shape.input word, invalid code and reason follow the contract", async () => {
  await withTemp("p2-contract-tamper-", async (root) => {
    const candidateRefBytes = copyOfReal(root, "candidate-ref-bytes.mjs", 'candidateRef: "non-empty-string",', 'candidateRef: "Uint8Array",');
    const bytesCopy = await import(pathToFileURL(candidateRefBytes).href);
    assert.throws(() => bytesCopy.classifyCaptureOutput(inputOf()), { name: "TypeError", message: invalidPattern() },
      `${candidateRefBytes} must reject the string candidateRef after the word swap`);

    const renamedCode = copyOfReal(root, "renamed-code.mjs", 'invalidInput: "OUTPUT_SETTLEMENT_CONTRACT_INVALID",', 'invalidInput: "TAMPERED_INVALID",');
    const codeCopy = await import(pathToFileURL(renamedCode).href);
    assert.throws(() => codeCopy.classifyCaptureOutput({ ...inputOf(), extraTopLevel: true }), { message: /^TAMPERED_INVALID:/ },
      `${renamedCode} must surface the renamed code`);

    const renamedReason = copyOfReal(root, "renamed-reason.mjs", 'bytesMismatch: "bytes differ",', 'bytesMismatch: "TAMPERED",');
    const reasonCopy = await import(pathToFileURL(renamedReason).href);
    assert.deepEqual(reasonCopy.classifyCaptureOutput(inputOf({ freshBytes: Uint8Array.from([9, 9, 9]) })),
      { kind: "unknown", reason: "TAMPERED" }, `${renamedReason} must surface the renamed reason`);
  });
});
