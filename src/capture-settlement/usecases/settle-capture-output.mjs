// Usecase layer of the capture-settlement module: one business action —
// settle this run's output_ref and write the receipt.
//
// Data comes through the port, judgment comes from the domain, and the receipt
// is written exactly once through `publishReceipt`. This file owns ref
// derivation, candidate selection, the disposition text and the error mapping;
// it owns no file descriptor, path check or atomic publication (the write port
// keeps those invariants).
import { classifyCaptureOutput, selectCandidateRef } from "../domain/reuse-rule.mjs";
import { assertCaptureSettlementPort } from "../ports/capture-settlement-port.mjs";

const REUSE_REJECTION = "OUTPUT_REUSE_";

function describe(error) {
  const message = typeof error?.message === "string" ? error.message : String(error);
  const code = typeof error?.code === "string" ? error.code : null;
  return code && !message.startsWith(`${code}:`) ? `${code}: ${message}` : message;
}

function isReuseRejection(error) {
  return typeof error?.code === "string" && error.code.startsWith(REUSE_REJECTION);
}

export function createSettleCaptureOutput({ port } = {}) {
  assertCaptureSettlementPort(port);

  async function settle({ observed, outputRef, receiptRef, publisher }) {
    if (typeof publisher?.publishReceipt !== "function") {
      throw new TypeError("CAPTURE_SETTLEMENT_PORT_INVALID: port.publishReceipt must be a function");
    }

    let settlement;
    try {
      const explicitOutput = port.resolveRef(outputRef);
      const receiptPath = port.resolveRef(receiptRef)
        ?? (typeof explicitOutput === "string" && explicitOutput.endsWith(".output") ? `${explicitOutput.slice(0, -7)}.json` : null);
      const prior = port.readReceipt(receiptPath);
      const priorRef = port.resolveRef(prior.output_ref);
      const candidate = selectCandidateRef({ explicitOutput, priorOutputRef: priorRef });
      const previousBytes = port.readBytes(candidate);
      const freshBytes = port.readBytes(observed.output_ref);
      settlement = classifyCaptureOutput({
        priorReceipt: { ...prior, output_ref: priorRef },
        observedInvocation: observed,
        candidateRef: candidate,
        previousBytes,
        freshBytes,
      });
    } catch (error) {
      return publishUnknown(observed, publisher, describe(error));
    }

    if (settlement.kind !== "reused") return publishUnknown(observed, publisher, settlement.reason);

    const disposition = `reused: ${settlement.outputRef} (same bytes)`;
    try {
      await publisher.publishReceipt({ output_ref: settlement.outputRef, disposition });
      return { output_ref: settlement.outputRef, output_disposition: disposition };
    } catch (error) {
      // The writer re-checks the candidate before suppressing the new output.
      // Only a rejected reuse falls back to this run's own output; every other
      // write failure keeps its own error and must not be retried here.
      if (!isReuseRejection(error)) throw error;
      return publishUnknown(observed, publisher, describe(error));
    }
  }

  async function publishUnknown(observed, publisher, reason) {
    const disposition = `deduplication: unknown (${reason})`;
    await publisher.publishReceipt({ output_ref: observed.output_ref, disposition });
    return { output_disposition: disposition };
  }

  return { settle };
}
