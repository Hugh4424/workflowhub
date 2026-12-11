// ORACLE-MOD-001 / ORACLE-MOD-003 — P1 usecase oracle.
//
// The usecase is exercised with fake ports only: no filesystem, no CLI and no
// repository fixture. The fake write port records the call sequence, so
// "classify, then write once" and "a rejected reuse falls back to the current
// submission" are observable without touching disk. A static block
// (`ORACLE-MOD-003`) rejects a usecase that is only a pure forwarder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const MODULE = join(ROOT, "src/capture-settlement");
const DOMAIN = join(MODULE, "domain/reuse-rule.mjs");
const PORTS = join(MODULE, "ports/capture-settlement-port.mjs");
const USECASE = join(MODULE, "usecases/settle-capture-output.mjs");
const usecaseModule = await load(USECASE);

async function load(path) {
  assert.ok(existsSync(path), `ORACLE-MOD-001 must exist at ${path}`);
  return import(pathToFileURL(path).href);
}

const FRESH = "/task/quality/tests/2026-12-10-002-fresh.output";
const OLD = "/task/quality/tests/2026-12-10-001-original.output";
const INVOCATION = Object.freeze({
  argv: ["node", "-e", "owned"], cwd: "/fixture", exit_code: 0, signal: null,
  timed_out: false, cancelled: false, truncated: false,
});
const OBSERVED = Object.freeze({
  ...INVOCATION, started_at: "2026-12-10T00:00:00.000Z", ended_at: "2026-12-10T00:00:01.000Z", output_ref: FRESH,
});
const BYTES = Uint8Array.from([1, 2, 3]);

function priorReceipt(overrides = {}) {
  return { ...INVOCATION, output_ref: OLD, ...overrides };
}

// Fake read port: every read is recorded so the order against the write port
// is observable. `bytes` maps an absolute path to the bytes it returns.
function readPort({ receipt = priorReceipt(), bytes = {}, resolve = {}, failBytes = null, failReceipt = null } = {}) {
  const events = [];
  const port = {
    resolveRef(value) {
      events.push(`resolve:${String(value)}`);
      if (value === undefined || value === null) return null;
      if (!value.startsWith("/")) return resolve[value] ?? `/task/${value}`;
      return value;
    },
    readReceipt(path) {
      events.push(`receipt:${String(path)}`);
      if (failReceipt) throw failReceipt;
      return receipt;
    },
    readBytes(path) {
      events.push(`bytes:${String(path)}`);
      if (failBytes) throw failBytes;
      if (!(path in bytes)) throw Object.assign(new Error(`ENOENT: no such file or directory, open '${path}'`), { code: "ENOENT" });
      return bytes[path];
    },
  };
  return { port, events };
}

function publisherOf(events, { failOn = {} } = {}) {
  const calls = [];
  const succeeded = [];
  const publisher = {
    calls,
    succeeded,
    async publishReceipt(request) {
      calls.push(request);
      events.push(`publish:${request.output_ref}:${request.disposition}`);
      const failure = failOn[calls.length];
      if (failure) throw failure;
      succeeded.push(request);
      return `/task/quality/tests/receipt-${calls.length}.json`;
    },
  };
  return publisher;
}

async function run(usecase, { port, publisher, observed = OBSERVED, outputRef = OLD, receiptRef = undefined }) {
  return usecase.settle({ observed, outputRef, receiptRef, publisher });
}

// ---------------------------------------------------------------------------
// The four usecase behaviour groups, all without the filesystem.
// ---------------------------------------------------------------------------
test("ORACLE-MOD-001 reuse: classify first, then publish the prior ref exactly once", async () => {
  const usecase = await load(USECASE);
  const { port, events } = readPort({ bytes: { [OLD]: BYTES, [FRESH]: Uint8Array.from(BYTES) } });
  const publisher = publisherOf(events);
  const settle = usecase.createSettleCaptureOutput({ port });
  const result = await run(settle, { port, publisher, outputRef: OLD, receiptRef: `${OLD.slice(0, -7)}.json` });
  assert.equal(result.output_disposition, `reused: ${OLD} (same bytes)`);
  assert.equal(publisher.succeeded.length, 1, "a settled run publishes exactly once");
  assert.equal(publisher.succeeded[0].output_ref, OLD, "reuse writes the prior ref");
  assert.ok(publisher.succeeded[0].disposition.startsWith("reused: "));
  const firstPublish = events.findIndex((event) => event.startsWith("publish:"));
  const lastRead = Math.max(...events.map((event, index) => (event.startsWith("bytes:") ? index : -1)));
  assert.ok(firstPublish > lastRead, `publish must follow every byte read: ${events.join(" -> ")}`);
});

test("ORACLE-MOD-001 non-reuse: publish the current ref once with the declared reason", async () => {
  const usecase = await load(USECASE);
  const cases = [
    { label: "bytes differ", bytes: { [OLD]: BYTES, [FRESH]: Uint8Array.from([9, 9, 9]) }, reason: "bytes differ" },
    { label: "different invocation", observed: { ...OBSERVED, argv: ["node", "-e", "other"] }, reason: "different invocation outcome" },
    { label: "candidate mismatch", receipt: priorReceipt({ output_ref: "/task/quality/tests/other.output" }), reason: "candidate receipt/ref mismatch" },
  ];
  for (const scenario of cases) {
    const { port, events } = readPort({
      receipt: scenario.receipt ?? priorReceipt(),
      bytes: scenario.bytes ?? { [OLD]: BYTES, [FRESH]: Uint8Array.from(BYTES) },
    });
    const publisher = publisherOf(events);
    const result = await run(usecase.createSettleCaptureOutput({ port }), {
      port, publisher, outputRef: OLD, observed: scenario.observed ?? OBSERVED,
    });
    assert.equal(result.output_disposition, `deduplication: unknown (${scenario.reason})`, scenario.label);
    assert.equal(publisher.succeeded.length, 1, scenario.label);
    assert.equal(publisher.succeeded[0].output_ref, FRESH, `${scenario.label}: the current ref is published`);
  }
});

test("ORACLE-MOD-001 candidate read errors become unknown text and still publish the current ref", async () => {
  const usecase = await load(USECASE);
  const { port, events } = readPort({ failBytes: Object.assign(new Error("candidate outside current task tests"), { code: undefined }) });
  const publisher = publisherOf(events);
  const result = await run(usecase.createSettleCaptureOutput({ port }), { port, publisher, outputRef: OLD });
  assert.equal(result.output_disposition, "deduplication: unknown (candidate outside current task tests)");
  assert.equal(publisher.succeeded.length, 1);
  assert.equal(publisher.succeeded[0].output_ref, FRESH);

  const unreadable = readPort({ failReceipt: Object.assign(new Error("ENOENT: no such file or directory, open '/task/x.json'"), { code: "ENOENT" }) });
  const second = publisherOf(unreadable.events);
  const ENOENT = await run(usecase.createSettleCaptureOutput({ port: unreadable.port }), { port: unreadable.port, publisher: second, outputRef: OLD });
  assert.match(ENOENT.output_disposition, /^deduplication: unknown \(ENOENT: /);
  assert.equal(second.succeeded.length, 1);
});

test("ORACLE-MOD-001 a rejected reuse falls back to the current submission and never writes the old ref", async () => {
  const usecase = await load(USECASE);
  const { port, events } = readPort({ bytes: { [OLD]: BYTES, [FRESH]: Uint8Array.from(BYTES) } });
  const rejected = Object.assign(new Error("candidate replaced"), { code: "OUTPUT_REUSE_CHANGED" });
  const publisher = publisherOf(events, { failOn: { 1: rejected } });
  const result = await run(usecase.createSettleCaptureOutput({ port }), { port, publisher, outputRef: OLD });
  assert.equal(result.output_disposition, "deduplication: unknown (OUTPUT_REUSE_CHANGED: candidate replaced)");
  assert.equal(publisher.calls.length, 2, "one failed reuse attempt and one current submission");
  assert.equal(publisher.calls[0].output_ref, OLD);
  assert.equal(publisher.succeeded.length, 1, "exactly one publish succeeds");
  assert.equal(publisher.succeeded[0].output_ref, FRESH);
  assert.ok(!publisher.succeeded.some((request) => request.output_ref === OLD), "the saved receipt must not carry the old ref");
});

test("ORACLE-MOD-001 a publication error that is not a reuse rejection propagates instead of being swallowed", async () => {
  const usecase = await load(USECASE);
  const { port, events } = readPort({ bytes: { [OLD]: BYTES, [FRESH]: Uint8Array.from(BYTES) } });
  const failure = Object.assign(new Error("record directory replaced"), { code: "ANCESTOR_REPLACED" });
  const publisher = publisherOf(events, { failOn: { 1: failure } });
  await assert.rejects(() => run(usecase.createSettleCaptureOutput({ port }), { port, publisher, outputRef: OLD }), (error) => {
    assert.equal(error.code, "ANCESTOR_REPLACED");
    return true;
  });
  assert.equal(publisher.calls.length, 1, "a non-reuse error must not be retried");
});

test("ORACLE-MOD-001 the usecase refuses a port without the four capabilities and a missing write port", async () => {
  const usecase = await load(USECASE);
  assert.throws(() => usecase.createSettleCaptureOutput({}), { name: "TypeError", message: /^CAPTURE_SETTLEMENT_PORT_INVALID:/ });
  await assert.rejects(() => usecase.createSettleCaptureOutput({ port: { resolveRef() {}, readReceipt() {}, readBytes() {} } }).settle({
    observed: OBSERVED, outputRef: OLD, publisher: {},
  }), { name: "TypeError", message: /^CAPTURE_SETTLEMENT_PORT_INVALID:/ });
});

// ---------------------------------------------------------------------------
// ORACLE-MOD-003: the usecase must not be a pure forwarder. The static markers
// are the anti-pure-forwarding oracle the acceptance names.
// ---------------------------------------------------------------------------
function usecaseMarkers(source) {
  const missing = [];
  for (const [label, marker] of [
    ["ref derivation", /\.endsWith\(["']\.output["']\)/],
    ["candidate selection", /selectCandidateRef\(/],
    ["disposition mapping", /`reused: |deduplication: unknown \(/],
    ["write port", /\.publishReceipt\(/],
    ["port reads", /\.readReceipt\(/],
  ]) if (!marker.test(source)) missing.push(label);
  return missing;
}

test("ORACLE-MOD-003 the usecase carries ref derivation, candidate selection, disposition mapping and the write port", () => {
  const source = readFileSync(USECASE, "utf8");
  assert.deepEqual(usecaseMarkers(source), []);
  assert.ok(!source.includes("node:fs"), "the usecase must not read files itself");
  assert.ok(!source.includes("readFileSync"), "the usecase must not read files itself");
  assert.ok(!source.includes("process.env"), "the usecase must not select by environment");
  assert.ok(!source.includes("new Date"), "the usecase is not the receipt writer");
  // A pure forwarder copy loses every marker at once.
  const forwarder = "export function createSettleCaptureOutput({ port }) {\n  return { settle: (input) => port.settle(input) };\n}\n";
  assert.deepEqual(usecaseMarkers(forwarder).sort(), ["candidate selection", "disposition mapping", "port reads", "ref derivation", "write port"]);
});

test("ORACLE-MOD-002 a reuse whose receipt cannot be published names the surviving prior ref", async () => {
  const { captureCommand } = await import(pathToFileURL(join(ROOT, "runtime/interface/run-command.mjs")).href);
  const { createReceiptFilePort } = await import(pathToFileURL(join(ROOT, "runtime/interface/capture-settlement-receipts.mjs")).href);
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p1-reuse-publish-fail-")));
  try {
    const recordDir = join(root, "records");
    mkdirSync(recordDir);
    const argv = [process.execPath, "-e", "console.log('owned-reuse-publish')"];
    const first = await captureCommand({ cwd: root, recordDir, slug: "first", argv });
    const usecase = usecaseModule.createSettleCaptureOutput({ port: createReceiptFilePort({ recordDir }) });
    let caught;
    try {
      await captureCommand({
        cwd: root, recordDir, slug: "second", argv,
        resolveOutputRef: (observed, publisher) => usecase.settle({ observed, outputRef: first.output_ref, receiptRef: first.receipt_ref, publisher }),
        performWrite: async (request, actual) => {
          if (request.kind === "receipt") throw Object.assign(new Error("full"), { code: "TASK_DISK_BUDGET_EXCEEDED" });
          return actual();
        },
      });
    } catch (error) { caught = error; }
    assert.ok(caught, "the refused publication must reject");
    assert.equal(caught.code, "TASK_DISK_BUDGET_EXCEEDED");
    assert.equal(caught.receipt_saved, false);
    assert.equal(caught.output_ref, first.output_ref, "the error must name the surviving prior ref");
    assert.equal(caught.execution.output_ref, first.output_ref);
    assert.ok(existsSync(first.output_ref), "the prior ref must still exist");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("ORACLE-MOD-003 removing the domain module reddens the chain by naming the missing file", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p1-capture-domain-gone-")));
  try {
    const moduleRoot = join(root, "src/capture-settlement");
    mkdirSync(join(moduleRoot, "ports"), { recursive: true });
    mkdirSync(join(moduleRoot, "usecases"), { recursive: true });
    writeFileSync(join(moduleRoot, "ports/capture-settlement-port.mjs"), readFileSync(PORTS, "utf8"));
    writeFileSync(join(moduleRoot, "usecases/settle-capture-output.mjs"), readFileSync(USECASE, "utf8"));
    await assert.rejects(async () => { await import(pathToFileURL(join(moduleRoot, "usecases/settle-capture-output.mjs")).href); },
      (error) => {
        assert.match(String(error.code), /ERR_MODULE_NOT_FOUND/);
        assert.match(error.message, /reuse-rule\.mjs/);
        return true;
      });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("ORACLE-MOD-001 the usecase names only its own domain and ports files", () => {
  const source = readFileSync(USECASE, "utf8");
  const imports = [...source.matchAll(/\bfrom\s*["']([^"']+)["']/g)].map((match) => match[1]).sort();
  assert.deepEqual(imports, ["../domain/reuse-rule.mjs", "../ports/capture-settlement-port.mjs"]);
  assert.ok(!/from\s*["'][^"']*(?:runtime|tools)\//.test(source), "no outer tree import");
});
