// Read-side adapter for the capture-settlement usecase. It implements the three
// read capabilities of the port over the real filesystem and keeps the original
// path safety checks and error text byte for byte:
//   candidate outside current task tests
//   candidate is not a canonical single-link original
//   candidate replaced
//   candidate changed
// The write capability stays with the capture owner (`run-command.mjs`); this
// adapter never constructs the usecase and never classifies.
import {
  closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, realpathSync,
} from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { assertCaptureSettlementPort } from "../../src/capture-settlement/ports/capture-settlement-port.mjs";

export function createReceiptFilePort({ recordDir } = {}) {
  if (typeof recordDir !== "string" || !recordDir) {
    throw new TypeError("CAPTURE_SETTLEMENT_PORT_INVALID: recordDir is required");
  }
  const taskRoot = dirname(dirname(recordDir));
  const read = (path) => {
    if (typeof path !== "string" || resolve(path) !== path || dirname(path) !== recordDir) throw new Error("candidate outside current task tests");
    const named = lstatSync(path);
    if (!named.isFile() || named.isSymbolicLink() || named.nlink !== 1 || realpathSync(path) !== path) throw new Error("candidate is not a canonical single-link original");
    const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const before = fstatSync(fd);
      if (before.dev !== named.dev || before.ino !== named.ino) throw new Error("candidate replaced");
      const bytes = readFileSync(fd), after = fstatSync(fd), current = lstatSync(path);
      if (before.size !== after.size || before.mtimeMs !== after.mtimeMs || current.dev !== after.dev || current.ino !== after.ino) throw new Error("candidate changed");
      return bytes;
    } finally { closeSync(fd); }
  };
  return assertCaptureSettlementPort({
    resolveRef(value) {
      return typeof value === "string" ? (isAbsolute(value) ? value : resolve(taskRoot, value)) : null;
    },
    readReceipt(path) {
      return JSON.parse(read(path).toString("utf8"));
    },
    readBytes(path) {
      return read(path);
    },
  });
}
