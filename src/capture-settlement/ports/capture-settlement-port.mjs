// Ports layer of the capture-settlement module: the four capabilities the
// usecase may use, declared as names and shapes only. This file imports nothing:
// implementations live outside (`runtime/interface/capture-settlement-receipts.mjs`
// reads, `runtime/interface/run-command.mjs` publishes) and are chosen once at
// the entry.
export const CAPTURE_SETTLEMENT_PORT = Object.freeze({
  resolveRef: "resolveRef(value) -> absolute path | null",
  readReceipt: "readReceipt(path) -> plain object",
  readBytes: "readBytes(path) -> Uint8Array",
  publishReceipt: "publishReceipt({ output_ref, disposition }) -> receipt ref (disposition is CLI presentation only; a write implementation must not persist it)",
});

const READ_CAPABILITIES = Object.freeze(["resolveRef", "readReceipt", "readBytes"]);

export function assertCaptureSettlementPort(port, { publish = false } = {}) {
  const fail = (detail) => { throw new TypeError(`CAPTURE_SETTLEMENT_PORT_INVALID: ${detail}`); };
  if (port === null || typeof port !== "object" || Array.isArray(port)) fail("capture settlement port must be a plain object");
  for (const name of READ_CAPABILITIES) {
    if (typeof port[name] !== "function") fail(`port.${name} must be a function`);
  }
  if (publish && typeof port.publishReceipt !== "function") fail("port.publishReceipt must be a function");
  return port;
}
