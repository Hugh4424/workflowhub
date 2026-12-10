// Compatibility bucket for the capture-settlement domain. The judgment and its
// five-element contract live in `src/capture-settlement/domain/reuse-rule.mjs`;
// this path stays importable for the existing capture owner and tests and only
// re-exports, so there is no second copy to drift.
export { CAPTURE_SETTLEMENT_CONTRACT, classifyCaptureOutput, isSameInvocation, isSameBytes } from "../../src/capture-settlement/domain/reuse-rule.mjs";
