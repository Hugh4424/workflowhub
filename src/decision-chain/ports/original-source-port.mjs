// Ports layer of the decision-chain module: the two capabilities the usecase
// may use, declared as names and shapes only. This file imports nothing and
// performs no IO; the CLI adapts its existing `read_source` at the one call
// site, so path safety and error text stay outside the module.
export const ORIGINAL_SOURCE_PORT = Object.freeze({
  resolve: "resolve(ref) -> absolute path of the cited original (throws the real error)",
  read: "read(ref) -> original text (synchronous; throws the real error)",
});

const CAPABILITIES = Object.freeze(["resolve", "read"]);

export function assertOriginalSourcePort(candidate) {
  const fail = (detail) => { throw new TypeError(`DECISION_CHAIN_PORT_INVALID: ${detail}`); };
  if (candidate === null || typeof candidate !== "object" || Array.isArray(candidate)) {
    fail("original source port must be a plain object");
  }
  for (const name of CAPABILITIES) {
    if (typeof candidate[name] !== "function") fail(`port.${name} must be a function`);
    // An async function would return a promise; the judgment order requires a
    // synchronous read, so reject it at the boundary instead of discovering it
    // after a half-read line.
    if (candidate[name].constructor?.name === "AsyncFunction") fail(`port.${name} must be synchronous`);
  }
  return candidate;
}
