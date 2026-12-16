// Single read-only reader for the two delivery claims (implemented / verified).
// It binds each claim to one ordinary original: the gate-results receipt written
// by the real `verify --execute` capture, and the capture receipt named by that
// gate result. Nothing here writes a second ledger, guesses a newest same-named
// file, or re-runs a gate.
//
// P1/T003 route read surface (below): `classifyRoute` and `readRouteCompletion`
// (plus the pure `aggregateRouteState` helper) compose the planning and light
// route item tables only from the existing readers and their fields. They never
// judge complex terminal quality, never read authorization state into item
// results and never write a fact. Consumer: public `status` (P1/T004), read-only.
// Owner: T008 completion read-surface owner. Tests:
// `tests/contract/route-completion-reader.test.mjs`. Delete condition: once the
// public status migrates to a documented single completion read owner with
// equivalent positive/negative replay, keep the old readers and this surface
// readable until that consumer migration is proven.
//
// File-level provenance cannot prove which caller wrote a JSON file. The gate
// original is therefore cross-checked against an independent producer (the
// capture receipt and its output bytes) and against recomputable Git/material
// state; `capture_route` is a type marker, not a signature. The verifiable
// alternative for real provenance is driving the public `verify --action=execute`
// entry and reading the receipt it leaves.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { phaseFilesFromIndex } from "./material-workspace.mjs";
import { acCardStatuses, applyRefVerdicts, checkEvidencePath, materialFingerprint } from "../stage/stage-content-contracts.mjs";
import { judgePlanningSteps, planningGateConfig } from "../stage/planning-evidence.mjs";
import { readTaskFacts } from "./task-store.mjs";
import { portableActionSourceRef, portableSourceRef, resolveActionAuthorization } from "../stage/current-close-projection.mjs";

export const GATE_RESULTS_DIR = "quality/evidence/gate-results";
export const REPLAY_CASES_DIR = "quality/evidence/replay-cases";
const GATE_MARKER = /; gate: ([^\n;]+)/g;
const CLAIM_NAMES = Object.freeze(["implemented", "verified"]);
const HEX = /^[a-f0-9]{64}$/;
const OID = /^[a-f0-9]{40,64}$/;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const plain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const text = (value) => typeof value === "string" && value.trim() !== "";
const failure = (code, message) => Object.assign(new Error(message), { code });

function git(cwd, argv, { encoding = "buffer", optional = false } = {}) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  env.GIT_OPTIONAL_LOCKS = "0";
  const result = spawnSync("git", argv, { cwd, env, encoding, maxBuffer: 256 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0 && !optional) throw failure("GIT_COMMAND_FAILED", `git ${argv.join(" ")} failed: ${String(result.stderr ?? "").trim()}`);
  return result;
}

let graphifyProbe = null;
// A comparable toolchain environment. The probe is memoized per process and
// keeps only the first version line; an absent tool is a stable fact, not a
// failure of the reader.
export function graphifyIdentity() {
  if (graphifyProbe !== null) return graphifyProbe;
  let value;
  try {
    const result = spawnSync("graphify", ["--version"], { encoding: "utf8", timeout: 3000, maxBuffer: 64 * 1024 });
    if (result.error) value = { available: false, code: result.error.code ?? "PROBE_FAILED" };
    else if (result.status !== 0) value = { available: false, code: `exit ${result.status}` };
    else {
      const version = String(result.stdout ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean)[0] ?? "";
      value = version ? { available: true, version: version.slice(0, 120) } : { available: false, code: "empty_version" };
    }
  } catch (error) { value = { available: false, code: error.code ?? "PROBE_FAILED" }; }
  graphifyProbe = Object.freeze({ ...value });
  return graphifyProbe;
}

// Runtime/toolchain comparability only: the same code executed from a different
// worktree must still be comparable, so cwd is deliberately excluded here.
export function environmentFingerprint(environment = {}) {
  const value = {
    arch: environment.arch ?? process.arch,
    graphify: environment.graphify ?? graphifyIdentity(),
    node: environment.node ?? process.version,
    node_major: environment.node_major ?? process.versions.node.split(".")[0],
    platform: environment.platform ?? process.platform,
  };
  return sha256(JSON.stringify(value));
}

// Repository identity is recorded separately because the task worktree may be
// removed by a lawful close after the gate ran.
export function workspaceIdentity({ cwd, worktreeRoot } = {}) {
  const path = worktreeRoot ?? cwd;
  const absent = { worktree_root: null, branch: null, head: null };
  if (!text(path) || !existsSync(path)) return Object.freeze({ ...absent, sha256: sha256(JSON.stringify(absent)) });
  try {
    const top = git(path, ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).stdout.trim();
    const head = git(path, ["rev-parse", "--verify", "HEAD^{commit}"], { encoding: "utf8" }).stdout.trim();
    const branchResult = git(path, ["branch", "--show-current"], { encoding: "utf8", optional: true });
    const branch = branchResult.status === 0 && text(branchResult.stdout) ? branchResult.stdout.trim() : null;
    if (!text(top) || !OID.test(head)) return Object.freeze({ ...absent, sha256: sha256(JSON.stringify(absent)) });
    const value = { worktree_root: top, branch, head };
    return Object.freeze({ ...value, sha256: sha256(JSON.stringify(value)) });
  } catch {
    return Object.freeze({ ...absent, sha256: sha256(JSON.stringify(absent)) });
  }
}

// Pending implementation bytes: tracked and untracked changes against HEAD,
// excluding `specs/` because material bytes are bound by the separate material
// fingerprint. The digest is recomputable at claim time while the worktree
// exists, so an uncommitted edit cannot hide behind a committed-only diff.
export function pendingSummary({ worktreeRoot } = {}) {
  if (!text(worktreeRoot) || !existsSync(worktreeRoot)) return null;
  const relative = (value) => value.replace(/^\.\//, "");
  const tracked = git(worktreeRoot, ["diff", "--name-only", "-z", "HEAD"], { encoding: "utf8" }).stdout
    .split("\0").filter(Boolean).map(relative).filter((path) => !path.startsWith("specs/")).sort();
  const trackedDiff = tracked.length
    ? git(worktreeRoot, ["diff", "--no-ext-diff", "--no-textconv", "--binary", "HEAD", "--", ...tracked]).stdout
    : Buffer.alloc(0);
  const untracked = git(worktreeRoot, ["ls-files", "--others", "--exclude-standard", "-z"], { encoding: "utf8" }).stdout
    .split("\0").filter(Boolean).map(relative).filter((path) => !path.startsWith("specs/")).sort();
  const untrackedHash = createHash("sha256");
  for (const name of untracked) {
    untrackedHash.update(name); untrackedHash.update("\0");
    try {
      const bytes = readFileSync(join(worktreeRoot, name));
      untrackedHash.update(`${bytes.length}\0${sha256(bytes)}`);
    } catch (error) { if (error.code !== "ENOENT") throw error; untrackedHash.update("absent"); }
    untrackedHash.update("\0");
  }
  const trackedDiffSha = sha256(trackedDiff), untrackedSha = untrackedHash.digest("hex");
  return Object.freeze({
    tracked_diff_sha256: trackedDiffSha,
    untracked_sha256: untrackedSha,
    changed_paths: Object.freeze([...new Set([...tracked, ...untracked])].sort()),
    untracked_files: Object.freeze([...untracked]),
    digest: sha256(JSON.stringify({ tracked_diff_sha256: trackedDiffSha, untracked_sha256: untrackedSha })),
  });
}

// Task-relative originals only. Symlinked ancestors, multi-link files and
// escaping references are real errors, not silently skipped evidence.
function readTaskRelative(taskPath, ref) {
  if (!text(ref) || isAbsolute(ref) || ref.includes("\\") || ref.includes("\0")
      || ref.split("/").some((part) => !part || part === "." || part === "..")
      || !/^quality\/(?:evidence|reviews|tests)\//.test(ref)) {
    throw failure("CLAIM_REFERENCE", `claim evidence reference is not a task-relative quality original: ${String(ref)}`);
  }
  let cursor = resolve(taskPath);
  for (const part of ref.split("/")) {
    cursor = join(cursor, part);
    const stat = lstatSync(cursor);
    if (stat.isSymbolicLink()) throw failure("PATH_ALIAS", `claim evidence ancestor is a symlink: ${cursor}`);
  }
  const named = lstatSync(cursor);
  if (!named.isFile() || named.nlink !== 1) throw failure("UNSAFE_FILE", `claim evidence must be a single-link regular file: ${cursor}`);
  return readFileSync(cursor);
}

function reference(value) {
  return plain(value) && Object.keys(value).sort().join("\0") === "ref\0sha256"
    && text(value.ref) && HEX.test(value.sha256 ?? "");
}

function readReference(taskPath, value, label) {
  if (!reference(value)) return { status: "fail", reasons: [`${label}: a {ref, sha256} task-relative original is required`], evidence: null };
  let bytes;
  try { bytes = readTaskRelative(taskPath, value.ref); }
  catch (error) {
    if (error.code === "ENOENT") return { status: "fail", reasons: [`${label}: named original is missing: ${value.ref}`], evidence: value };
    return { status: "fail", reasons: [`${label}: original is not readable: ${value.ref} (${error.code ?? error.message})`], evidence: value };
  }
  if (sha256(bytes) !== value.sha256) return { status: "fail", reasons: [`${label}: original bytes differ from the recorded sha256: ${value.ref}`], evidence: value };
  return { status: "pass", reasons: [], evidence: value, bytes };
}

function jsonReference(taskPath, value, label) {
  const read = readReference(taskPath, value, label);
  if (read.status !== "pass") return read;
  try { return { ...read, value: JSON.parse(read.bytes.toString("utf8")) }; }
  catch { return { status: "fail", reasons: [`${label}: named original is not JSON: ${value.ref}`], evidence: value }; }
}

// Current material bytes come from the declared task worktree while it exists
// and from the target repository's archived tree after delivery. Every
// candidate is a declared/derived task root, never a directory scan.
function materialSnapshot(taskPath) {
  const manifest = JSON.parse(readFileSync(join(resolve(taskPath), "task.json"), "utf8"));
  if (!text(manifest.task_id) || !isAbsolute(manifest.target_repo_root ?? "")) throw failure("CLAIM_TASK", "task.json identity or repository is invalid");
  const repo = realpathSync(manifest.target_repo_root);
  const bases = [];
  if (text(manifest.workspace_root) && isAbsolute(manifest.workspace_root) && existsSync(manifest.workspace_root)) bases.push(manifest.workspace_root);
  bases.push(resolve(dirname(repo), `${basename(repo)}-${manifest.task_id}`));
  bases.push(repo);
  let root = null, archived = false;
  for (const base of bases) {
    const current = join(base, "specs", manifest.task_id), archive = join(base, "specs", "archive", manifest.task_id);
    if (existsSync(join(current, "spec.md")) || existsSync(join(current, "phases/index.md"))) { root = current; archived = false; break; }
    if (existsSync(join(archive, "spec.md")) || existsSync(join(archive, "phases/index.md"))) { root = archive; archived = true; break; }
  }
  if (root === null) return { sha256: null, root: null, archived: false, missing: ["spec.md", "phases/index.md"], files: [] };
  const read = (file) => {
    try { return readFileSync(join(root, file), "utf8"); }
    catch (error) { if (error.code === "ENOENT") return null; throw error; }
  };
  const spec = read("spec.md"), index = read("phases/index.md");
  let names = [];
  if (index !== null) { try { names = phaseFilesFromIndex(index); } catch { names = []; } }
  const phases = {};
  for (const name of names) { const body = read(name); if (body !== null) phases[name] = body; }
  const missing = [["spec.md", spec], ["phases/index.md", index]].filter(([, body]) => body === null).map(([name]) => name);
  const files = [...(spec === null ? [] : ["spec.md"]), ...(index === null ? [] : ["phases/index.md"]), ...Object.keys(phases)];
  return {
    sha256: materialFingerprint({ spec: spec ?? "", index: index ?? "", phases }),
    root, archived, missing, files, phases,
    // Raw bodies let the delivery reader recompute the same card status with the
    // same pure function the material check and the terminal chain use.
    spec: spec ?? "", index: index ?? "",
  };
}

// The task worktree is declared (explicit or deterministic sibling), never the
// target checkout. Returns null after a lawful close removed it.
function taskWorktreeRoot(manifest, repo) {
  const candidates = [];
  if (text(manifest.workspace_root) && isAbsolute(manifest.workspace_root)) candidates.push(manifest.workspace_root);
  candidates.push(resolve(dirname(repo), `${basename(repo)}-${manifest.task_id}`));
  for (const path of candidates) {
    if (!existsSync(path)) continue;
    try {
      const top = git(path, ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).stdout.trim();
      if (realpathSync(top) === realpathSync(path)) return path;
    } catch { /* not a registered worktree; keep looking */ }
  }
  return null;
}

// --- Declared Phase gate identity -----------------------------------------
// A capture only proves the delivery gate when its actual command is the gate
// the Phase material declares. Without that identity, any later green capture
// (a stray verify, a shortcut command) silently replaced a red gate because the
// reader only looked at the last pointer. The identity is recomputed here from
// the captured argv and the current Phase text; the artifact's recorded
// `gate_identity` must agree with it.
// One matcher for the `**gate_cmd**` declaration line. Both the gate-identity
// reader and the coverage reader derive from this single pattern so they cannot
// drift; the backticked command is extracted by one helper, not a second regex.
const GATE_DECL_PATTERN = String.raw`^[ \t]*[-*][ \t]+\*\*gate_cmd\*\*[ \t]*[:：][ \t]*(.*)$`;
const GATE_DECL_GLOBAL = new RegExp(GATE_DECL_PATTERN, "gm");
const GATE_DECL_LINE = new RegExp(GATE_DECL_PATTERN);
function declaredGateCommand(tail) {
  const match = /^`([^`]+)`/.exec(String(tail ?? "").trim());
  return match ? match[1].trim() : null;
}
const PHASE_REF = /^phases\/(P[1-9][0-9]*)(?:-|\.)/;

// Minimal POSIX word split for a declared shell command. Only quoting and
// backslash escapes matter here: operators stay literal tokens so a compound
// command is compared as written, never interpreted.
export function shellWords(command) {
  const words = [];
  let word = "", quote = null, started = false;
  for (let index = 0; index < command.length; index += 1) {
    const char = command[index];
    if (quote === "'") { if (char === "'") quote = null; else word += char; started = true; continue; }
    if (quote === '"') {
      if (char === '"') quote = null;
      else if (char === "\\" && /["\\$`]/.test(command[index + 1] ?? "")) word += command[++index];
      else word += char;
      started = true; continue;
    }
    if (char === "'" || char === '"') { quote = char; started = true; continue; }
    if (char === "\\" && index + 1 < command.length) { word += command[++index]; started = true; continue; }
    if (/\s/.test(char)) { if (started) { words.push(word); word = ""; started = false; } continue; }
    word += char; started = true;
  }
  if (quote !== null) return null;
  if (started) words.push(word);
  return words;
}

function sameTokens(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

// A real capture wraps shell text as ["/bin/sh","-c",<text>], and the declared
// gate may itself be a `bash -c '…'` command, so the writer and the reader
// unwrap the same wrapper repeatedly. The cap stops a deeply wrapped command
// from being unwrapped forever; exceeding it is "未取得", never a silent skip.
const MAX_COMMAND_UNWRAP = 4;

// argv[0] is compared by program name (the real capture records the resolved
// absolute interpreter); a `sh -c`/`bash -c` capture is unwrapped to the script
// text on both sides so the declared `sh -c '…'` gate and its capture agree.
function canonicalCommandDepth(command) {
  const unwrap = (words) => {
    if (words.length === 3 && ["sh", "bash"].includes(basename(words[0])) && words[1] === "-c" && typeof words[2] === "string") {
      const inner = shellWords(words[2]);
      return inner === null ? null : inner;
    }
    return words;
  };
  let words;
  if (Array.isArray(command.argv)) { if (!command.argv.length || command.argv.some((value) => typeof value !== "string")) return { words: null, depth: 0, exceeded: false }; words = [...command.argv]; }
  else if (typeof command.shell === "string") { words = shellWords(command.shell); if (words === null) return { words: null, depth: 0, exceeded: false }; }
  else return { words: null, depth: 0, exceeded: false };
  if (!words.length) return { words: null, depth: 0, exceeded: false };
  let depth = 0;
  for (;;) {
    const next = unwrap(words);
    if (next === words) break;
    if (next === null || !next.length) return { words: null, depth, exceeded: false };
    words = next;
    depth += 1;
    if (depth === MAX_COMMAND_UNWRAP && unwrap(words) !== words) return { words: null, depth, exceeded: true };
  }
  const normalized = [...words];
  normalized[0] = basename(normalized[0]);
  return { words: normalized, depth, exceeded: false };
}

function canonicalCommand(command) {
  return canonicalCommandDepth(command).words;
}

export function declaredPhaseGates(phases) {
  const gates = [];
  for (const [ref, body] of Object.entries(phases ?? {})) {
    if (typeof body !== "string") continue;
    const phaseId = PHASE_REF.exec(ref)?.[1] ?? null;
    for (const match of body.matchAll(GATE_DECL_GLOBAL)) {
      const gate = declaredGateCommand(match[1]);
      if (gate !== null) gates.push(Object.freeze({ phase_id: phaseId, phase_ref: ref, gate_cmd: gate, gate_cmd_sha256: sha256(gate) }));
    }
  }
  return gates;
}

// The two named reasons a capture cannot be classified as a declared gate.
// Both are "未取得": the reader stops at that original instead of treating it as
// "not a gate" and falling back to an earlier green capture.
const GATE_UNBOUND = Object.freeze({ UNPARSABLE: "unparsable", DEPTH_EXCEEDED: "depth-exceeded" });

// Gate identity recorded by the real capture. The command itself selects the
// declared gate (the current-phase gate is preferred when a cursor names it);
// a capture that is not a declared gate records null identity, and a capture
// that could not be classified records why it is "未取得".
export function gateIdentityFromCapture({ phases, command, phaseId = null } = {}) {
  const parsed = canonicalCommandDepth(command ?? {});
  if (parsed.words === null) {
    return Object.freeze({ identity: null, unbound: parsed.exceeded ? GATE_UNBOUND.DEPTH_EXCEEDED : GATE_UNBOUND.UNPARSABLE, depth: parsed.depth });
  }
  const captured = parsed.words;
  const matching = declaredPhaseGates(phases).filter((gate) => {
    const declared = canonicalCommand({ shell: gate.gate_cmd });
    return declared !== null && sameTokens(declared, captured);
  });
  if (!matching.length) return Object.freeze({ identity: null, unbound: null, depth: parsed.depth });
  const scoped = phaseId ? matching.filter((gate) => gate.phase_id === phaseId) : matching;
  if (!scoped.length || (!phaseId && scoped.length > 1)) return Object.freeze({ identity: null, unbound: null, depth: parsed.depth });
  return Object.freeze({ identity: Object.freeze({ ...scoped[0] }), unbound: null, depth: parsed.depth });
}

function gateMarkers(facts) {
  // P24: one build-code row per Phase, so the stage's gate markers are spread
  // across those rows. Read every row (not just the current one) and keep one
  // entry per captured original, in first-seen order.
  const rows = facts.filter((value) => value?.record_kind === "stage" && value.stage === "build-code");
  const seen = new Set(), markers = [];
  for (const row of rows) {
    const source = typeof row.source === "string" ? row.source : "";
    for (const match of source.matchAll(GATE_MARKER)) {
      const raw = match[1].trim();
      if (seen.has(raw)) continue;
      seen.add(raw);
      const bound = /^([A-Za-z0-9._/-]+)#sha256=([a-f0-9]{64})$/.exec(raw);
      markers.push(bound ? Object.freeze({ ref: bound[1], sha256: bound[2] }) : Object.freeze({ invalid: raw }));
    }
  }
  return markers;
}

// The delivery gate is the latest capture whose own `gate_identity` names the
// declared Phase gate for the current phase cursor. The reader trusts that
// self-declared identity (user decision 2026-11-24, option D): it never
// recomputes the captured command, and it stops at every unknown or mismatched
// original instead of falling back to an earlier green capture. Only two
// conditions skip an original, and both are known negatives rather than
// ignorance: the writer recorded it as "not any declared gate" (identity null
// with no gate_unbound), or it belongs to another declared Phase.
function gateFailure(code, reason, marker = null) {
  return { code, reason, evidence: marker ? Object.freeze({ ref: marker.ref, sha256: marker.sha256 }) : null };
}

function selectDeclaredGate({ taskPath, markers, phases, phaseId }) {
  if (!markers.length) return gateFailure("GATE_ABSENT", "no gate-results original is recorded in the build-code facts source");
  const declared = declaredPhaseGates(phases);
  if (!declared.length) return gateFailure("GATE_DECLARED_ABSENT", "the current Phase material declares no gate_cmd; the delivery gate identity cannot be bound");
  const scoped = phaseId ? declared.filter((gate) => gate.phase_id === phaseId) : declared;
  if (!scoped.length) return gateFailure("GATE_DECLARED_ABSENT", `the current Phase material declares no gate_cmd for ${phaseId}; the delivery gate identity cannot be bound`);
  const notGate = [], otherPhase = [];
  for (let index = markers.length - 1; index >= 0; index -= 1) {
    const marker = markers[index];
    if (marker.invalid) return gateFailure("GATE_MARKER_INVALID", `the recorded gate pointer is not a task-relative original with a sha256: ${marker.invalid}`);
    let artifact;
    try { artifact = JSON.parse(readTaskRelative(taskPath, marker.ref).toString("utf8")); }
    catch (error) { return gateFailure("GATE_ORIGINAL_UNREADABLE", `gate original unreadable (原件不可读): ${marker.ref} (${error.code ?? error.message})`, marker); }
    if (!plain(artifact)) return gateFailure("GATE_ORIGINAL_UNREADABLE", `gate original is not a JSON object (原件不可读): ${marker.ref}`, marker);
    if (!Object.hasOwn(artifact, "gate_identity")) {
      return gateFailure("GATE_IDENTITY_MISSING", `the recorded gate original declares no gate identity (身份缺失/未取得): ${marker.ref}; a record without identity is never a valid check and never falls back to an earlier capture`, marker);
    }
    const identity = artifact.gate_identity;
    if (identity === null) {
      const unbound = artifact.gate_unbound ?? null;
      if (unbound === null) {
        // Known negative A: the writer classified this capture as "not any
        // declared gate"; it is skipped, not read as a fallback.
        notGate.push({ ref: marker.ref, command: artifact.command ?? null });
        continue;
      }
      // Any other non-null value is unknown (including a writer reason this
      // reader does not recognise). It stops here and never falls into the
      // skip above, so an unrecognised original cannot reach an earlier green
      // capture. Known and unknown reasons share the named "未取得" failure.
      return gateFailure("GATE_IDENTITY_UNOBTAINED", `the capture could not be classified as a declared gate (未取得: ${unbound}): ${marker.ref}`, marker);
    }
    if (!plain(identity) || !text(identity.phase_ref) || !HEX.test(identity.gate_cmd_sha256 ?? "")) {
      return gateFailure("GATE_IDENTITY_MALFORMED", `the recorded gate identity is malformed: ${marker.ref}`, marker);
    }
    const hit = scoped.find((gate) => gate.phase_ref === identity.phase_ref && gate.gate_cmd_sha256 === identity.gate_cmd_sha256);
    if (hit) return { pointer: marker, artifact, declared: hit, notGate, otherPhase };
    const elsewhere = declared.some((gate) => gate.phase_ref === identity.phase_ref && gate.gate_cmd_sha256 === identity.gate_cmd_sha256);
    if (elsewhere) {
      // Known negative B: this original is another declared Phase's gate.
      otherPhase.push({ ref: marker.ref, command: artifact.command ?? null });
      continue;
    }
    return gateFailure("GATE_IDENTITY_MISMATCH", `the recorded gate identity does not match any currently declared gate (身份不符): ${marker.ref}`, marker);
  }
  return gateFailure("GATE_NOT_CAPTURED", `no recorded capture declares the current ${phaseId ?? "Phase"} gate identity (${notGate.length} capture(s) declare no gate; ${otherPhase.length} declare another Phase's gate)`);
}

function claim(status, reasons, evidence = null, code = null) { return { status, reasons: [...new Set(reasons)], evidence, code }; }


// --- Version reconciliation: report, commits, reuse, gate coverage ----------
// Four facts that used to be absent from the delivery side. All four are pure
// projections of originals the reader already holds; none of them changes a
// claim, a selection or an exit code.

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (plain(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  return JSON.stringify(value === undefined ? null : value);
}

// The report reference is declared by the closeout step evidence, never guessed
// from the directory (stage-close:12: the caller names the one report, no newest
// file). Zero or several different paths is a named unknown.
function finalReportRef(taskPath) {
  const directory = join(resolve(taskPath), "quality", "evidence", "step-evidence");
  let names;
  try { names = readdirSync(directory).filter((name) => name.endsWith(".json")).sort(); }
  catch (error) { if (error.code === "ENOENT") return { ref: null, reason: "no-closeout-step-evidence" }; throw error; }
  const refs = new Set();
  // Every step-evidence file that could not be read is named so an `unknown`
  // report is attributable, never a silent skip.
  const skipped = [];
  for (const name of names) {
    let record;
    try { record = JSON.parse(readFileSync(join(directory, name), "utf8")); }
    catch (error) { skipped.push(Object.freeze({ name, reason: `unparseable-json: ${error.code ?? error.message}` })); continue; }
    if (!plain(record)) { skipped.push(Object.freeze({ name, reason: "not-a-json-object" })); continue; }
    // Only this stage's closeout declares this stage's report; another stage's
    // closeout record names its own handoff, not the build-code final report.
    if (record.step_slug !== "closeout") continue;
    if (!Array.isArray(record.inputs)) { skipped.push(Object.freeze({ name, reason: "closeout-inputs-not-an-array" })); continue; }
    if (!/build-code/.test(`${record.source ?? ""} ${name}`)) continue;
    for (const input of record.inputs) {
      if (!text(input)) continue;
      const path = input.replace(/:\d+(?:-\d+)?$/, "").trim();
      if (path === "" || isAbsolute(path) || path.includes("\\") || path.split("/").some((part) => !part || part === "." || part === "..")) continue;
      refs.add(path);
    }
  }
  if (refs.size === 0) return { ref: null, reason: "no-closeout-step-evidence", skipped };
  if (refs.size > 1) return { ref: null, reason: "ambiguous-closeout-inputs", skipped };
  return { ref: [...refs][0], reason: null, skipped };
}

const REPORT_STATUS = /(\d+)\s*(pass|incomplete|partial|inconclusive|unavailable|inconsistent|fail|deferred|missing)\b/g;
const REPORT_NON_PASS = new Set(["incomplete", "partial", "inconclusive", "unavailable", "inconsistent", "fail", "deferred", "missing"]);

// Reads the declared total and its own status parts from one machine-readable
// place: the single ```json section, else the one summary line. The report is a
// reconciliation object, so a missing line is a named unknown, not a pass.
export function reportReconciliation({ taskPath = null, reportBytes = null, acStatus = null } = {}) {
  const empty = { ref: null, sha256: null, source: "unknown", declared_total: null, parts_sum: null, diff: null, status_counts: {}, status_mismatches: [], non_pass_rows: null, reported_non_pass: null, consistent: false, coverage_limits: [], skipped_step_evidence: [] };
  let bytes = reportBytes, ref = null, reason = null, skippedStepEvidence = [];
  if (bytes === null || bytes === undefined) {
    if (!text(taskPath) || !isAbsolute(taskPath)) return Object.freeze({ ...empty, reason: "no-task-path" });
    const resolved = finalReportRef(taskPath);
    skippedStepEvidence = resolved.skipped ?? [];
    if (resolved.ref === null) return Object.freeze({ ...empty, reason: resolved.reason, skipped_step_evidence: skippedStepEvidence });
    ref = resolved.ref;
    try { bytes = readTaskRelative(taskPath, ref); }
    catch (error) { return Object.freeze({ ...empty, ref, reason: `report-unreadable: ${error.code ?? error.message}`, skipped_step_evidence: skippedStepEvidence }); }
  }
  const raw = Buffer.isBuffer(bytes) ? bytes.toString("utf8") : String(bytes);
  const sha = sha256(Buffer.isBuffer(bytes) ? bytes : Buffer.from(raw, "utf8"));
  let declaredTotal = null, counts = {}, source = "unknown", nonPassRows = null;
  // More than one machine-readable section means the report states several
  // conflicting facts; the first one is not the report's answer.
  const jsonSections = [...raw.matchAll(/```json\s*\r?\n([\s\S]*?)```/g)];
  const jsonSection = jsonSections.length === 1 ? jsonSections[0] : null;
  if (jsonSections.length > 1) reason = "multiple-json-sections";
  if (jsonSection) {
    try {
      const parsed = JSON.parse(jsonSection[1]);
      if (plain(parsed) && (Number.isInteger(parsed.declared_total) || plain(parsed.status_counts))) {
        declaredTotal = Number.isInteger(parsed.declared_total) ? parsed.declared_total : null;
        if (plain(parsed.status_counts)) for (const [key, value] of Object.entries(parsed.status_counts)) if (Number.isInteger(value)) counts[key] = value;
        nonPassRows = Number.isInteger(parsed.non_pass_rows) ? parsed.non_pass_rows : null;
        source = "json-section";
      }
    } catch { /* a broken fence falls through to the summary line */ }
  }
  if (source === "unknown") {
    const line = raw.split(/\r?\n/).map((value) => value.replace(/\*\*/g, "")).find((value) => /^\s*\d+\s*条判据中/.test(value));
    if (line) {
      const total = /^\s*(\d+)\s*条判据中/.exec(line);
      declaredTotal = Number(total[1]);
      for (const match of line.matchAll(REPORT_STATUS)) counts[match[2]] = Number(match[1]);
      // A line that names a total but no status part is not the canonical
      // summary: free prose is never parsed into a count.
      if (Object.keys(counts).length > 0) source = "summary-line";
      nonPassRows = raw.split(/\r?\n/).filter((value) => {
        if (!/^\s*\|/.test(value)) return false;
        return value.split("|").some((cell) => REPORT_NON_PASS.has(cell.replace(/[`*\s]/g, "")));
      }).length;
    }
  }
  if (source === "unknown") {
    return Object.freeze({
      ...empty, ref, sha256: sha,
      reason: reason ?? "summary-line-not-found",
      json_sections: jsonSections.length,
      skipped_step_evidence: skippedStepEvidence,
    });
  }
  const values = Object.values(counts);
  const partsSum = values.length ? values.reduce((left, right) => left + right, 0) : null;
  const diff = declaredTotal !== null && partsSum !== null ? declaredTotal - partsSum : null;
  const mismatches = [];
  const cardCounts = plain(acStatus?.counts) ? acStatus.counts : {};
  let sameAsCard = true;
  for (const [status, value] of Object.entries(counts)) {
    if (!Number.isInteger(cardCounts[status])) continue;
    if (cardCounts[status] !== value) { mismatches.push({ status, report: value, card: cardCounts[status] }); sameAsCard = false; }
  }
  // A card status the report never mentions used to disappear here. It is not a
  // same-status count difference, so it is named separately: `status_mismatches`
  // keeps the like-for-like pairs, `absent_from_report` names the omissions.
  const absentFromReport = [];
  for (const [status, value] of Object.entries(cardCounts)) {
    if (!Number.isInteger(value) || value === 0 || Object.hasOwn(counts, status)) continue;
    absentFromReport.push({ status, report: 0, card: value });
  }
  const consistent = declaredTotal !== null && partsSum === declaredTotal
    && (plain(acStatus) ? declaredTotal === acStatus.total_declared && sameAsCard && absentFromReport.length === 0 : true);
  const reportedNonPass = Object.entries(counts).filter(([status]) => status !== "pass").reduce((left, [, value]) => left + value, 0);
  const coverageLimits = [];
  if (Number.isInteger(nonPassRows) && nonPassRows !== reportedNonPass) {
    coverageLimits.push(`非 pass 表 ${nonPassRows} 行与自述 ${reportedNonPass} 条差 ${Math.abs(nonPassRows - reportedNonPass)}；只记覆盖限制，不作通过条件`);
  }
  return Object.freeze({
    ref, sha256: sha, source, reason: null,
    declared_total: declaredTotal, parts_sum: partsSum, diff,
    status_counts: Object.freeze({ ...counts }),
    status_mismatches: Object.freeze(mismatches.map((item) => Object.freeze(item))),
    absent_from_report: Object.freeze(absentFromReport.map((item) => Object.freeze(item))),
    non_pass_rows: nonPassRows, reported_non_pass: reportedNonPass,
    consistent, coverage_limits: Object.freeze(coverageLimits),
    reported_declared_total: declaredTotal,
    json_sections: jsonSections.length,
    skipped_step_evidence: Object.freeze(skippedStepEvidence),
  });
}

// The target commit is the completed merge's target head, never a commit
// action's target head: that one is the pre-merge branch tip, and comparing a
// source commit against it would flag every normal delivery as non-ancestor.
// `delivered` means "a source commit exists and the delivery action completed";
// it never implies the merge landed.
export function deliveryCommit({ actions = [], repo = null } = {}) {
  const rows = (Array.isArray(actions) ? actions : []).filter(plain);
  const completed = rows.filter((row) => row.status === "completed");
  const commit = completed.filter((row) => row.operation === "commit" && OID.test(row.source_head ?? "")).at(-1) ?? null;
  const merge = completed.filter((row) => row.operation === "merge" && OID.test(row.target_head ?? "")).at(-1) ?? null;
  const sourceCommit = commit?.source_head ?? null;
  const targetCommit = merge?.target_head ?? null;
  let ancestry = "unknown";
  if (targetCommit !== null && sourceCommit !== null && text(repo)) {
    try {
      const result = git(repo, ["merge-base", "--is-ancestor", sourceCommit, targetCommit], { optional: true });
      ancestry = result.status === 0 ? true : false;
    } catch { ancestry = "unknown"; }
  }
  return Object.freeze({
    source_commit: sourceCommit,
    target_commit: targetCommit,
    target_commit_reason: sourceCommit === null ? "no-commit-action" : (targetCommit === null ? "no-completed-merge" : null),
    delivered: sourceCommit !== null && commit !== null,
    ancestry,
    rules: Object.freeze({
      source_commit: "completed commit action's source_head",
      target_commit: "completed merge action's target_head",
      delivered: "a source commit exists and the commit action completed; it does not imply the merge landed",
    }),
  });
}

const REUSE_INPUT_OK = (value) => plain(value) && text(value.path ?? value.ref) && HEX.test(value.sha256 ?? "");
const VERSION_HEX = (value) => typeof value === "string" && HEX.test(value);
const VERSION_OID = (value) => typeof value === "string" && OID.test(value);

// A reuse key names the same command, inputs and scope; it deliberately leaves
// the observed time out, so two executions of one command agree. Reuse is then
// bounded by the verification version: only an identical version can be reused,
// a moved version is a named refusal, and a narrower scope is partial.
export function evidenceReuseKey({ argv = null, cwd = null, inputs = null, scope = null, tool = null, observed_at = null, version = null, previous = null } = {}) {
  const reasons = [];
  const typedInputs = Array.isArray(inputs) && inputs.length > 0 && inputs.every(REUSE_INPUT_OK)
    ? inputs.map((item) => ({ path: item.path ?? item.ref, sha256: String(item.sha256).toLowerCase() })) : null;
  if (!Array.isArray(argv) || argv.length === 0 || argv.some((value) => typeof value !== "string")) reasons.push("missing:argv");
  if (!text(cwd)) reasons.push("missing:cwd");
  if (typedInputs === null) reasons.push("missing:inputs");
  if (!Array.isArray(scope) || scope.length === 0 || scope.some((value) => typeof value !== "string")) reasons.push("missing:scope");
  if (!text(tool)) reasons.push("missing:tool");
  const key = reasons.length === 0
    ? sha256(canonicalJson({ argv, cwd, inputs: typedInputs, scope: [...scope].sort(), tool })) : null;
  const observedAt = text(observed_at) ? observed_at : null;

  const source = plain(version) ? version : {};
  let verificationVersion = null;
  if (VERSION_HEX(source.material_sha256) && VERSION_HEX(source.environment_sha256) && VERSION_OID(source.source_commit)
      && (source.target_commit === null || VERSION_OID(source.target_commit))) {
    verificationVersion = Object.freeze({
      material_sha256: source.material_sha256.toLowerCase(),
      source_commit: source.source_commit.toLowerCase(),
      target_commit: source.target_commit === null ? null : source.target_commit.toLowerCase(),
      environment_sha256: source.environment_sha256.toLowerCase(),
    });
  }
  let reuse = "unknown", stillApplicable = "unknown";
  const affected = [];
  if (key === null) {
    // No comparable identity: "unknown", never a silent reuse.
  } else if (verificationVersion === null) {
    reasons.push("missing-version");
  } else if (!plain(previous) || !text(previous.key)) {
    reasons.push("no-prior-record");
  } else if (previous.key !== key) {
    // The key includes the scope, so a scope-only change still has a comparable
    // identity: recompute this record against the prior scope and treat the
    // dropped items as the named partial.
    const priorScope = Array.isArray(previous.scope) ? previous.scope : [];
    const sameCommandAtPriorScope = sha256(canonicalJson({ argv, cwd, inputs: typedInputs, scope: [...priorScope].sort(), tool }));
    const dropped = priorScope.filter((item) => !scope.includes(item));
    if (sameCommandAtPriorScope === previous.key && dropped.length) {
      reuse = "partial";
      stillApplicable = false;
      affected.push(...dropped);
    } else if (sameCommandAtPriorScope === previous.key) {
      reuse = "true";
      stillApplicable = true;
    } else {
      reasons.push("different-key");
    }
  } else if (canonicalJson(previous.verification_version ?? null) !== canonicalJson(verificationVersion)) {
    const priorVersion = plain(previous.verification_version) ? previous.verification_version : {};
    for (const field of ["material_sha256", "source_commit", "target_commit", "environment_sha256"]) {
      if (canonicalJson(priorVersion[field] ?? null) !== canonicalJson(verificationVersion[field] ?? null)) {
        reasons.push(`version:${field === "material_sha256" ? "material" : field === "environment_sha256" ? "environment" : field}`);
        affected.push(field);
      }
    }
    reuse = "false";
    stillApplicable = false;
  } else {
    const priorScope = Array.isArray(previous.scope) ? previous.scope : [...scope];
    const dropped = priorScope.filter((item) => !scope.includes(item));
    if (dropped.length) { reuse = "partial"; stillApplicable = false; affected.push(...dropped); }
    else { reuse = "true"; stillApplicable = true; }
  }
  return Object.freeze({
    key, verification_version: verificationVersion, observed_at: observedAt,
    // Echo the scope so this record can itself be the `previous` of a next
    // comparison (a scope-only narrowing must stay detectable).
    scope: Array.isArray(scope) ? Object.freeze([...scope]) : null,
    still_applicable: stillApplicable, reuse, affected: Object.freeze([...new Set(affected)]),
    reasons: Object.freeze([...new Set(reasons)]),
  });
}

const GATE_PHASE_LEVEL = /^phases\/(P[1-9][0-9]*)(?:-|\.)/;

function phaseSort(left, right) { return Number(left.slice(1)) - Number(right.slice(1)); }

// Declared gate coverage: how many gate commands the cards declare, how many are
// readable, how many captures exist, which captures bind no declared gate, and
// which Phases were never covered. A non-empty difference is a reported fact;
// it never becomes a failure gate and never changes an exit code.
export function declaredGateCoverage({ phases = {}, captures = [], selected = null } = {}) {
  const declared = [];
  for (const [ref, body] of Object.entries(phases ?? {})) {
    if (typeof body !== "string") continue;
    const phaseId = GATE_PHASE_LEVEL.exec(ref)?.[1] ?? null;
    let inTaskCard = false;
    for (const [index, line] of body.split(/\r?\n/).entries()) {
      if (/^###\s+T\d{3,}\b/.test(line)) { inTaskCard = true; continue; }
      if (/^##\s+/.test(line)) { inTaskCard = false; continue; }
      const match = GATE_DECL_LINE.exec(line);
      if (!match) continue;
      const raw = match[1].trim();
      const command = declaredGateCommand(raw);
      declared.push(Object.freeze({
        phase_ref: ref, phase_id: phaseId, line: index + 1,
        level: inTaskCard ? "task" : "phase",
        gate_cmd: command ?? raw,
        readable: command !== null,
        reason: command === null ? "not-backticked" : null,
      }));
    }
  }
  const phaseLevel = declared.filter((item) => item.level === "phase");
  const taskLevel = declared.filter((item) => item.level === "task");
  const readable = declared.filter((item) => item.readable).length;
  const unreadable = declared.filter((item) => !item.readable).map((item) => Object.freeze({
    phase_ref: item.phase_ref, line: item.line, reason: item.reason ?? "not-backticked",
  }));
  const declaredPhaseIds = [...new Set(phaseLevel.map((item) => item.phase_id).filter((id) => id !== null))].sort(phaseSort);
  const bound = new Map();
  let unbound = 0;
  const orphan = [];
  for (const capture of Array.isArray(captures) ? captures : []) {
    const identity = capture?.gate_identity ?? null;
    if (identity === null || identity === undefined) { unbound += 1; continue; }
    const phaseId = typeof identity.phase_id === "string" ? identity.phase_id : null;
    if (phaseId === null) continue;
    bound.set(phaseId, (bound.get(phaseId) ?? 0) + 1);
    if (!declaredPhaseIds.includes(phaseId)) orphan.push(Object.freeze({ ref: capture.ref ?? null, phase_id: phaseId }));
  }
  const byPhase = {};
  for (const id of [...bound.keys()].sort(phaseSort)) byPhase[id] = bound.get(id);
  const uncovered = declaredPhaseIds.filter((id) => !bound.has(id));
  const unexecutable = declared
    .filter((item) => /<[^<>\s]+>/.test(item.gate_cmd))
    .map((item) => Object.freeze({
      phase_id: item.phase_id, phase_ref: item.phase_ref, line: item.line,
      reason: "unsubstituted-placeholder", gate_cmd: item.gate_cmd,
    }));
  // P7/T020: the difference is a gate, not a report. A task root with Phase
  // cards but no gate declaration is `undeclared`; a task root with no Phase
  // card at all (light route) produces no difference and is `not-applicable`.
  const hasCards = Object.keys(phases ?? {}).length > 0;
  // Per card, not per task: one card without any gate declaration is a named
  // failure even when the other cards declare gates.
  const declaredByRef = new Map();
  for (const item of declared) declaredByRef.set(item.phase_ref, (declaredByRef.get(item.phase_ref) ?? 0) + 1);
  const undeclared = Object.freeze(Object.keys(phases ?? {})
    .filter((ref) => (declaredByRef.get(ref) ?? 0) === 0)
    .map((ref) => Object.freeze({
      phase_ref: ref, phase_id: GATE_PHASE_LEVEL.exec(ref)?.[1] ?? null,
      reason: "no-gate-declaration", detail: "该 Phase 卡没有任何 gate_cmd 声明；有卡零声明不是闭合",
    })));
  // Every uncovered Phase also names the card line its first declaration sits on,
  // so a reader can go straight to the card instead of re-deriving the phase id.
  const uncovered_detail = Object.freeze(uncovered.map((id) => {
    const first = phaseLevel.find((item) => item.phase_id === id) ?? null;
    return Object.freeze({
      phase_id: id, phase_ref: first?.phase_ref ?? null, line: first?.line ?? null,
      reason: first ? "declared-but-no-capture" : "declared-with-unreadable-command",
    });
  }));
  const difference = Object.freeze({
    uncovered: Object.freeze([...uncovered]),
    uncovered_detail,
    unreadable: Object.freeze([...unreadable]),
    unexecutable: Object.freeze([...unexecutable]),
    orphan: Object.freeze([...orphan]),
    undeclared,
  });
  const notApplicable = !hasCards;
  const differenceCount = difference.uncovered.length + difference.unreadable.length
    + difference.unexecutable.length + difference.orphan.length + difference.undeclared.length;
  return Object.freeze({
    not_applicable: notApplicable,
    difference,
    exit_code: notApplicable || differenceCount === 0 ? 0 : 1,
    declared_total: declared.length,
    phase_level: phaseLevel.length,
    task_level: taskLevel.length,
    readable,
    unreadable: Object.freeze(unreadable),
    coverage_denominator: declaredPhaseIds.length,
    declared_phases: Object.freeze(declaredPhaseIds),
    captured: Array.isArray(captures) ? captures.length : 0,
    unbound,
    by_phase: Object.freeze(byPhase),
    uncovered: Object.freeze(uncovered),
    orphan: Object.freeze(orphan),
    unexecutable: Object.freeze(unexecutable),
    selected: selected ?? null,
    declarations: Object.freeze(declared),
    definitions: Object.freeze({
      unbound: "captures whose gate_identity is null: they are bound to no declared gate",
      orphan: "captures whose gate_identity.phase_id is set but is not one of the declared phase-level Phases",
    }),
  });
}


// P8/T026 — closeout consumers. These read the production-side originals the
// closeout must consume: the terminal-evidence original, the four-fact handoff
// envelope, the external-write list, the real user's action, the cost readings
// and the risk-acceptance fields. A declaration, a placeholder, a backfilled
// record or a merged "已完成" sentence is a named refusal, not a pass.
const CLOSEOUT_PLACEHOLDER = /(?:\{[^}]*\}|<[^<>]*待[^<>]*>|\bTBD\b|\bTODO\b|待填)/u;
const FOUR_FACTS = ['checked', 'missing', 'not_done', 'next'];
const EXTERNAL_WRITE_FIELDS = ['path', 'original_writer', 'action', 'phase', 'source', 'authorization_ref'];

function closeoutText(taskPath, ref) {
  const abs = isAbsolute(ref) ? ref : join(taskPath, ref);
  try { return readFileSync(abs, 'utf8'); } catch (error) {
    return Object.assign(new Error(`${ref} 不可读：${error.code ?? error.message}`), { code: error.code });
  }
}

function closeoutRefGaps(taskPath, value, label, { json = false } = {}) {
  if (typeof value !== 'string' || !value.trim()) return [`CLOSEOUT_REF_MISSING: ${label} 没有原件 ref`];
  if (CLOSEOUT_PLACEHOLDER.test(value)) return [`CLOSEOUT_PLACEHOLDER: ${label} 的 ref 是占位符（${value}）`];
  const body = closeoutText(taskPath, value);
  if (body instanceof Error) return [`CLOSEOUT_REF_UNREADABLE: ${label} 的 ref 读不到（${value}）：${body.message}`];
  if (!body.trim()) return [`CLOSEOUT_REF_UNREADABLE: ${label} 的 ref 是空文件（${value}）`];
  if (json) { try { JSON.parse(body); } catch (error) { return [`CLOSEOUT_REF_UNREADABLE: ${label} 的 ref 不是 JSON（${value}）：${error.message}`]; } }
  return [];
}

// T026 producer: each external write is one immutable record appended through
// the repository's existing safe-write primitive; an empty write is `none.json`
// with `external_writes: []`. No central ledger is created.
export async function recordExternalWrite({ taskPath, record = null, none = false } = {}) {
  if (!text(taskPath) || !isAbsolute(taskPath)) throw new TypeError("recordExternalWrite requires an absolute task path");
  const dir = join(taskPath, "quality/evidence/closeout/external-writes");
  const { appendRecord } = await import("../interface/safe-write.mjs");
  mkdirSync(dir, { recursive: true });
  if (none) {
    const bytes = `${JSON.stringify({ external_writes: [], recorded_at: new Date().toISOString() }, null, 2)}\n`;
    const path = await appendRecord(dir, "none", "json", bytes);
    return { ref: path, record: { external_writes: [] } };
  }
  if (!plain(record)) throw failure("EXTERNAL_WRITE_INVALID", "external write record must be an object");
  const missing = EXTERNAL_WRITE_FIELDS.filter((key) => !text(record[key]));
  if (missing.length) throw failure("EXTERNAL_WRITE_INVALID", `external write record missing ${missing.join(", ")}`);
  if (EXTERNAL_WRITE_FIELDS.some((key) => CLOSEOUT_PLACEHOLDER.test(record[key]))) throw failure("EXTERNAL_WRITE_INVALID", "external write record contains a placeholder");
  const body = { ...record, recorded_at: new Date().toISOString() };
  const path = await appendRecord(dir, "external-write", "json", `${JSON.stringify(body, null, 2)}\n`);
  return { ref: path, record: body };
}

// The consumer reads the envelope P9 produces and the external-write list T026
// produces. With neither an envelope nor a list nor a close intent, the closeout
// has not started: that is a fact, not a pass.
export function readCloseoutConsumers({ taskPath } = {}) {
  if (!text(taskPath) || !isAbsolute(taskPath)) throw new TypeError("readCloseoutConsumers requires an absolute task path");
  const root = resolve(taskPath);
  let stage = "build-code";
  try {
    const facts = readTaskFacts(root);
    const buildCode = facts.find((value) => value?.record_kind === "stage" && value.stage === "build-code") ?? null;
    if (text(buildCode?.stage)) stage = buildCode.stage;
  } catch { /* the envelope path falls back to build-code */ }
  const envelopeRef = `quality/evidence/handoff/${stage}-handoff-envelope.json`;
  const writesDir = join(root, "quality/evidence/closeout/external-writes");
  const closeIntent = existsSync(join(root, "quality/evidence/close/final-report.md"));
  const envelopeBody = closeoutText(root, envelopeRef);
  if (envelopeBody instanceof Error && !existsSync(writesDir) && !closeIntent) {
    return Object.freeze({ status: "not_started", stage, envelope_ref: envelopeRef, gaps: Object.freeze([]), writes: Object.freeze([]), real_user_action: null, final_evidence: null });
  }
  const gaps = [];
  let envelope = null;
  let realUserAction = null;
  let finalEvidence = null;
  if (envelopeBody instanceof Error) gaps.push(`CLOSEOUT_ENVELOPE_MISSING: ${envelopeBody.message}`);
  else {
    try { envelope = JSON.parse(envelopeBody); } catch (error) { gaps.push(`CLOSEOUT_ENVELOPE_INVALID: ${error.message}`); }
  }
  if (envelope && !plain(envelope)) { gaps.push("CLOSEOUT_ENVELOPE_INVALID: envelope 不是对象"); envelope = null; }
  if (envelope) {
    if (envelope.schema_version !== "closeout.v1") gaps.push("CLOSEOUT_ENVELOPE_INVALID: schema_version 不是 closeout.v1");
    if (envelope.stage !== stage) gaps.push(`CLOSEOUT_ENVELOPE_INVALID: envelope stage 是 ${envelope.stage ?? "缺"}，不是 ${stage}`);
    gaps.push(...closeoutRefGaps(root, envelope.final_evidence?.ref, "终末证据", { json: true }));
    const evidence = envelope.final_evidence?.ref ? (() => { try { return JSON.parse(readFileSync(isAbsolute(envelope.final_evidence.ref) ? envelope.final_evidence.ref : join(root, envelope.final_evidence.ref), "utf8")); } catch { return null; } })() : null;
    if (evidence && !Array.isArray(evidence.argv)) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据没有 argv；只有声明或摘要不算原件");
    else if (evidence) {
      if (!Array.isArray(evidence.argv) || !evidence.argv.length) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据 argv 为空");
      if (!text(evidence.cwd)) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据缺 cwd");
      if (!Number.isInteger(evidence.exit_code)) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据缺 exit_code");
      if (!text(evidence.stdout_ref)) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据缺原始输出 ref");
      else gaps.push(...closeoutRefGaps(root, evidence.stdout_ref, "终末证据原始输出"));
      const executed = Date.parse(String(evidence.executed_at ?? ""));
      if (Number.isNaN(executed)) gaps.push("CLOSEOUT_FINAL_EVIDENCE_DECLARATION_ONLY: 终末证据缺执行时刻");
      const generated = Date.parse(String(envelope.generated_at ?? ""));
      if (!Number.isNaN(executed) && !Number.isNaN(generated) && executed > generated) gaps.push("CLOSEOUT_BACKFILLED: 终末证据的执行时刻晚于交接生成时刻，按补录处理");
    }
    const four = envelope.four_facts;
    if (!plain(four)) gaps.push("CLOSEOUT_FOUR_FACTS_MERGED: four_facts 不是四类分开的对象（真实验过／只是缺件／没有做／下一步）");
    else for (const key of FOUR_FACTS) {
      const rows = Array.isArray(four[key]) ? four[key] : null;
      if (!rows || !rows.length) { gaps.push(`CLOSEOUT_FOUR_FACTS_MERGED: ${key} 类不是带原件的清单`); continue; }
      for (const row of rows) gaps.push(...closeoutRefGaps(root, row?.ref, `四类事实 ${key}`));
    }
    gaps.push(...realUserActionGaps(root, envelope.real_user_action));
    if (plain(envelope.real_user_action)) {
      realUserAction = {
        who: envelope.real_user_action.who ?? null, did: envelope.real_user_action.did ?? null,
        left: envelope.real_user_action.left ?? null, ref: envelope.real_user_action.ref ?? null,
      };
    }
    if (plain(evidence)) {
      finalEvidence = {
        ref: envelope.final_evidence?.ref ?? null, argv: Array.isArray(evidence.argv) ? [...evidence.argv] : null,
        cwd: evidence.cwd ?? null, exit_code: Number.isInteger(evidence.exit_code) ? evidence.exit_code : null,
        executed_at: evidence.executed_at ?? null, stdout_ref: evidence.stdout_ref ?? null,
      };
    }
    gaps.push(...costReadingGaps(root, envelope.cost_readings));
    gaps.push(...riskAcceptanceGaps(root, envelope.risk_acceptance));
  }
  gaps.push(...externalWriteGaps(root, writesDir, envelope?.external_writes));
  return Object.freeze({ status: gaps.length ? "fail" : "pass", stage, envelope_ref: envelopeRef, gaps: Object.freeze([...new Set(gaps)]), writes: Object.freeze([]), real_user_action: realUserAction, final_evidence: finalEvidence });
}

function realUserActionGaps(root, action) {
  if (!plain(action)) return ["CLOSEOUT_REAL_USER_MISSING: 交接缺「真实使用者动作：谁、做了什么、留下什么」"];
  const gaps = [];
  const who = String(action.who ?? "").trim();
  if (!who || /^(?:用户|使用者|相关人|团队|实施者|已通知)$/u.test(who)) gaps.push(`CLOSEOUT_REAL_USER_MISSING: who 不是具名真实使用者（${who || "空"}）`);
  const did = String(action.did ?? "").trim();
  if (!did || /^(?:已通知|已说明|已告知|通知了|说明了)[。．.]?$/u.test(did)) gaps.push(`CLOSEOUT_NOTIFICATION_ONLY: 真实使用者动作只写「${did || "空"}」，没有真实动作`);
  if (!String(action.left ?? "").trim()) gaps.push("CLOSEOUT_REAL_USER_MISSING: 没写真实使用者留下了什么");
  gaps.push(...closeoutRefGaps(root, action.ref, "真实使用者动作"));
  return gaps;
}

function costReadingGaps(root, cost) {
  if (!plain(cost)) return ["CLOSEOUT_COST_MISSING: 收口缺成本读数（活动分钟、命令数、外部等待）"];
  const gaps = [];
  for (const key of ["active_minutes", "commands", "external_wait_minutes"]) {
    if (!Number.isFinite(Number(cost[key]))) gaps.push(`CLOSEOUT_COST_MISSING: 成本读数缺 ${key}`);
  }
  gaps.push(...closeoutRefGaps(root, cost.ref, "成本读数"));
  return gaps;
}

function riskAcceptanceGaps(root, rows) {
  if (!Array.isArray(rows)) return ["CLOSEOUT_RISK_MISSING: 风险接受不是数组；无风险时写 []，不得缺字段"];
  const gaps = [];
  for (const [index, row] of rows.entries()) {
    if (!plain(row)) { gaps.push(`CLOSEOUT_RISK_MISSING: 第 ${index + 1} 条不是对象`); continue; }
    if (!text(row.risk_id)) gaps.push(`CLOSEOUT_RISK_MISSING: 第 ${index + 1} 条缺风险编号`);
    if (!text(row.authorized_scope)) gaps.push(`CLOSEOUT_RISK_MISSING: 第 ${index + 1} 条缺授权范围`);
    gaps.push(...closeoutRefGaps(root, row.user_reply_ref, `风险 ${row.risk_id ?? index + 1} 的用户答复`).map((gap) => gap.replace(/^CLOSEOUT_REF_/u, "CLOSEOUT_RISK_")));
  }
  return gaps;
}

function externalWriteGaps(root, dir, declaredRef) {
  if (!existsSync(dir)) return ["CLOSEOUT_EXTERNAL_WRITES_MISSING: 外置写入目录不存在；范围 unknown，不收口"];
  const files = readdirSync(dir).filter((name) => name.endsWith(".json"));
  if (!files.length) return ["CLOSEOUT_EXTERNAL_WRITES_MISSING: 目录里没有任何 record（连 none.json 都没有）；范围 unknown"];
  const gaps = [];
  const none = files.filter((name) => /-none\.json$/.test(name));
  const writes = files.filter((name) => !/-none\.json$/.test(name));
  if (none.length && writes.length) gaps.push("CLOSEOUT_EXTERNAL_WRITES_MIXED: none.json 与其它 record 并存");
  if (none.length && none.length !== files.length) gaps.push("CLOSEOUT_EXTERNAL_WRITES_MIXED: none.json 不是唯一 record");
  for (const name of files) {
    let record;
    try { record = JSON.parse(readFileSync(join(dir, name), "utf8")); } catch (error) { gaps.push(`CLOSEOUT_EXTERNAL_WRITES_INVALID: ${name} 不可读（${error.message}）`); continue; }
    if (!plain(record)) { gaps.push(`CLOSEOUT_EXTERNAL_WRITES_INVALID: ${name} 不是对象`); continue; }
    if (/-none\.json$/.test(name)) {
      if (!Array.isArray(record.external_writes) || record.external_writes.length) gaps.push(`CLOSEOUT_EXTERNAL_WRITES_INVALID: ${name} 必须写 external_writes: []`);
      continue;
    }
    const missing = EXTERNAL_WRITE_FIELDS.filter((key) => !text(record[key]));
    if (missing.length) gaps.push(`CLOSEOUT_EXTERNAL_WRITES_INVALID: ${name} 缺 ${missing.join("、")}`);
    if (EXTERNAL_WRITE_FIELDS.some((key) => text(record[key]) && CLOSEOUT_PLACEHOLDER.test(record[key]))) gaps.push(`CLOSEOUT_PLACEHOLDER: ${name} 含占位符`);
    if (text(record.authorization_ref)) {
      const auth = closeoutText(root, record.authorization_ref.replace(/^git-authorize:/u, "quality/evidence/git-authorizations/"));
      if (auth instanceof Error) gaps.push(`CLOSEOUT_EXTERNAL_WRITES_INVALID: ${name} 的授权 ref 读不到（${record.authorization_ref}）`);
    }
  }
  return gaps;
}


// The single shared current-row rule (stage-runtime consumes this export; its
// former duplicate `currentBuildCodeRow` is gone): replacing a row keeps its
// position, so the current row is the one whose own cursor was recorded most
// recently, not simply the last line.
export function currentBuildCodeStageRow(facts) {
  const candidates = facts.filter((value) => value?.record_kind === "stage" && value.stage === "build-code");
  if (!candidates.length) return null;
  const recorded = (row) => Date.parse(row.phase_progress?.recorded_at ?? "");
  const timed = candidates.filter((row) => Number.isFinite(recorded(row)));
  if (!timed.length) return candidates.at(-1);
  return timed.reduce((best, row) => (recorded(row) >= recorded(best) ? row : best));
}

export function readDeliveryClaims({ taskPath } = {}) {
  if (!text(taskPath) || !isAbsolute(taskPath)) throw new TypeError("readDeliveryClaims requires an absolute task path");
  const root = resolve(taskPath);
  const manifest = JSON.parse(readFileSync(join(root, "task.json"), "utf8"));
  const taskId = manifest.task_id;
  const facts = readTaskFacts(root);
  const material = materialSnapshot(root);
  // 2026-12-04（stage-close 门禁实测）：**两处「当前行」口径必须一致**。
  // 写入侧（`tools/cli/stage-runtime.mjs` 消费的共享 `currentBuildCodeStageRow`）按
  // `phase_progress.recorded_at` 取**最近记录**的那一行，注释写明「替换一行会保留位置，
  // 所以『最后一行』不等于『最后记录』」。这里原用 `.at(-1)`（按行位置），
  // 于是**判据认的 Phase 与写入侧认的不是同一个**：本任务 facts 行序是
  // P19/P24/P21/P22/P23，`.at(-1)` 得 P23，而写入侧按时间戳得 P24，
  // 结果无论跑多少次 P24 的 gate 都匹配不上（`GATE_NOT_CAPTURED`）。
  // 改成同一口径：按 `recorded_at` 取最近记录，与写入侧对齐。
  const buildCodeRow = currentBuildCodeStageRow(facts);
  const markers = gateMarkers(facts);
  const phaseId = buildCodeRow?.phase_progress?.phase_id ?? null;
  const selection = selectDeclaredGate({ taskPath: root, markers, phases: material.phases, phaseId });
  const pointer = selection.pointer ?? null;
  // A build-code facts row is a delivery declaration only when it actually
  // carries delivery evidence. The review-record path (`review --action=record`)
  // also writes a build-code stage row, and that row records
  // `evidence: {value: null, reason: "no executed command evidence"}` — a review
  // happened, the delivery was not gated. Treating the mere presence of such a
  // row as a claim made every reviewed task unclosable: the gate original it
  // then demanded is written only by `verify --action=execute`, which the review
  // path never runs. Routes without a build-code stage (小改动/轻档 complete
  // inside make-decision) already produce no row and stay closable; this keeps
  // that same rule for a row that declares nothing.
  // A row still counts when it carries executed-command evidence, and any bound
  // gate marker counts on its own.
  const carriesDeliveryEvidence = (row) => Array.isArray(row?.evidence?.value) && row.evidence.value.length > 0;
  const required = Boolean(markers.length || (buildCodeRow && carriesDeliveryEvidence(buildCodeRow)));
  const repo = realpathSync(manifest.target_repo_root);
  const worktree = taskWorktreeRoot(manifest, repo);
  const currentEnvironment = environmentFingerprint();

  // Same pure parse and same evidence reader as the material check and the
  // terminal chain: the delivery side never merges its own card status.
  const acSeed = acCardStatuses({ spec: material.spec ?? "", phases: material.phases ?? {} });
  const acVerdicts = {};
  for (const entry of acSeed.entries) {
    for (const [index, ref] of entry.refs.entries()) {
      if (ref.kind !== "task-relative") continue;
      if (ref.token.endsWith("/")) { acVerdicts[`${entry.id}#${index}`] = { status: "unverified", reason: "directory-path: 引用的是目录而不是单一原件" }; continue; }
      const checked = checkEvidencePath(ref.token, [], root);
      acVerdicts[`${entry.id}#${index}`] = { status: checked.status, ...(checked.reason ? { reason: checked.reason } : {}) };
    }
  }
  const acStatus = applyRefVerdicts(acSeed, acVerdicts);
  const closeActions = [], unreadableCloseActions = [];
  try {
    const directory = join(root, "quality", "evidence", "close");
    for (const name of readdirSync(directory).filter((value) => /-close-action\.json$/.test(value)).sort()) {
      try {
        const record = JSON.parse(readFileSync(join(directory, name), "utf8"));
        if (plain(record)) closeActions.push(record);
        else unreadableCloseActions.push(`quality/evidence/close/${name}`);
      } catch { unreadableCloseActions.push(`quality/evidence/close/${name}`); }
    }
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  // The capture surface is the facts' `gate:` markers only; a directory scan
  // would introduce a "newest file" reading the close rules forbid.
  const captures = [], captureOriginals = [], unreadableCaptures = [];
  for (const marker of markers) {
    if (marker.invalid) { unreadableCaptures.push(marker.invalid); continue; }
    let artifact;
    try { artifact = JSON.parse(readTaskRelative(root, marker.ref).toString("utf8")); }
    catch { unreadableCaptures.push(marker.ref); continue; }
    if (!plain(artifact)) { unreadableCaptures.push(marker.ref); continue; }
    captureOriginals.push({ ref: marker.ref, artifact });
    captures.push(Object.freeze({ ref: marker.ref, gate_identity: artifact.gate_identity ?? null }));
  }
  // The reuse verdict needs a comparison partner, so the reader supplies one:
  // the immediately earlier capture of the same command (same key). The first
  // capture of a command has no prior record and stays `unknown/no-prior-record`
  // rather than pretending to be reusable.
  const reuseInput = (artifact) => ({
    argv: artifact.argv, cwd: artifact.cwd, inputs: artifact.inputs, scope: artifact.material_files,
    tool: artifact.capture_route ?? null, observed_at: artifact.started_at,
    version: {
      material_sha256: artifact.material_sha256, source_commit: artifact.head, target_commit: null,
      environment_sha256: artifact.environment_sha256,
    },
  });
  const reuseOrder = captureOriginals
    .map((item) => ({ ...item, started: String(item.artifact.started_at ?? "") }))
    .sort((left, right) => left.started.localeCompare(right.started) || left.ref.localeCompare(right.ref));
  const priorByKey = new Map();
  const reuseByRef = new Map();
  for (const { ref, artifact } of reuseOrder) {
    const input = reuseInput(artifact);
    const base = evidenceReuseKey(input);
    const previous = base.key === null ? null : priorByKey.get(base.key) ?? null;
    const verdict = previous === null ? base : evidenceReuseKey({ ...input, previous });
    reuseByRef.set(ref, Object.freeze({ ref, ...verdict }));
    if (base.key !== null) priorByKey.set(base.key, { key: base.key, verification_version: base.verification_version, scope: base.scope });
  }
  const evidenceReuse = captureOriginals.map(({ ref }) => reuseByRef.get(ref));

  const claims = {};
  let gate = null;
  if (!pointer) {
    // Every named failure keeps the two-value claim status; "未取得" is carried
    // by the code and the reason text, never by a third status.
    claims.implemented = claim("fail", [`implemented: ${selection.reason}`], selection.evidence ?? null, selection.code ?? "GATE_NOT_CAPTURED");
    claims.verified = claim("fail", [`verified: ${selection.reason}`], selection.evidence ?? null, selection.code ?? "GATE_NOT_CAPTURED");
  } else {
    const read = jsonReference(root, pointer, "gate-results");
    if (read.status === "pass") gate = { ...pointer, artifact: read.value, bytes: read.bytes };
    const artifact = gate?.artifact;
    const reasons = [...read.reasons];
    if (artifact) {
      if (artifact.schema_version !== "gate-results.v1" || artifact.task_id !== taskId || artifact.stage !== "build-code") reasons.push("gate-results: schema, task or stage identity differs");
      if (artifact.capture_route !== "verify:execute") reasons.push("gate-results: the original was not produced by the real `verify --action=execute` capture route");
      if (!Array.isArray(artifact.argv) || artifact.argv.length === 0 || artifact.argv.some((value) => typeof value !== "string")) reasons.push("gate-results: the actual argv is missing");
      else if (artifact.command !== JSON.stringify(artifact.argv)) reasons.push("gate-results: the recorded command and argv differ");
      if (!(Number.isInteger(artifact.exit_code) || artifact.error)) reasons.push("gate-results: neither an integer exit nor a named capture error is bound");
      if (!Number.isFinite(Date.parse(artifact.started_at ?? "")) || !Number.isFinite(Date.parse(artifact.ended_at ?? ""))) reasons.push("gate-results: the capture start/end times are missing");
      if (!HEX.test(artifact.material_sha256 ?? "") || !Array.isArray(artifact.material_missing)) reasons.push("gate-results: the material fingerprint is missing");
      if (!reference({ ref: artifact.output_ref, sha256: artifact.output_sha256 }) || !HEX.test(artifact.output_sha256 ?? "")) reasons.push("gate-results: output_ref/output_sha256 binding is missing");
      else {
        const output = readReference(root, { ref: artifact.output_ref, sha256: artifact.output_sha256 }, "gate-results output");
        reasons.push(...output.reasons);
      }
      const head = artifact.head, baseline = artifact.baseline;
      if (!text(head) || !OID.test(head) || git(repo, ["cat-file", "-e", `${head}^{commit}`], { optional: true }).status !== 0) reasons.push("gate-results: recorded head is not a real Git commit");
      else if (text(baseline) && (!OID.test(baseline) || git(repo, ["merge-base", "--is-ancestor", baseline, head], { optional: true }).status !== 0)) reasons.push("gate-results: recorded baseline is not an ancestor of the recorded head");
      else if (text(baseline)) {
        const diff = git(repo, ["diff", "--no-ext-diff", "--no-textconv", "--binary", `${baseline}..${head}`], { optional: true });
        if (diff.status !== 0) reasons.push("gate-results: the recorded implementation diff cannot be recomputed");
        else if (sha256(diff.stdout) !== artifact.diff_sha256) reasons.push("gate-results: the recorded implementation diff digest differs from the real Git bytes");
      } else reasons.push("gate-results: no implementation baseline is bound; the diff claim cannot be verified");
      if (!HEX.test(artifact.environment_sha256 ?? "")) reasons.push("gate-results: the environment fingerprint is missing");
      if (!plain(artifact.environment) || artifact.environment.platform !== process.platform
          || artifact.environment.arch !== process.arch
          || artifact.environment.node_major !== process.versions.node.split(".")[0]) reasons.push("gate-results: the platform/architecture/node-major environment differs from the captured gate; re-run the gate");
      if (!plain(artifact.workspace) || !HEX.test(artifact.workspace_sha256 ?? "")) reasons.push("gate-results: the worktree/branch identity is missing");
      else {
        if (artifact.workspace.head !== artifact.head) reasons.push("gate-results: the recorded workspace head differs from the gate head");
        if (worktree !== null) {
          const current = workspaceIdentity({ worktreeRoot: worktree });
          if (artifact.workspace.branch !== null && current.branch !== artifact.workspace.branch) reasons.push("gate-results: the current task branch differs from the captured branch");
        }
      }
      if (!plain(artifact.pending) || !HEX.test(artifact.pending.digest ?? "")) reasons.push("gate-results: the pending implementation summary is missing");
      else if (artifact.pending.digest !== sha256(JSON.stringify({ tracked_diff_sha256: artifact.pending.tracked_diff_sha256, untracked_sha256: artifact.pending.untracked_sha256 }))) reasons.push("gate-results: the pending implementation summary is not recomputable");
      else if (worktree !== null) {
        const current = pendingSummary({ worktreeRoot: worktree });
        if (current === null || current.digest !== artifact.pending.digest) reasons.push("gate-results: uncommitted implementation bytes differ from the captured gate");
      }
    }
    claims.implemented = claim(reasons.length ? "fail" : "pass", reasons, read.evidence, reasons.length ? "GATE_ORIGINAL_INVALID" : null);
    const verifiedReasons = [...reasons];
    // Failure count fixed before the report-only later-capture line is appended.
    let verifiedFailures = verifiedReasons.length;
    if (artifact) {
      if (artifact.exit_code !== 0) verifiedReasons.push(`verified: the captured gate exit is ${artifact.exit_code === null ? "unreadable" : artifact.exit_code}, not 0`);
      const receiptRef = { ref: artifact.receipt_ref, sha256: artifact.receipt_sha256 };
      if (!reference(receiptRef)) verifiedReasons.push("verified: the capture receipt is not a bound {ref, sha256} original");
      else {
        const receiptRead = jsonReference(root, receiptRef, "capture receipt");
        verifiedReasons.push(...receiptRead.reasons);
        const receipt = receiptRead.value;
        if (receipt) {
          if (receipt.exit_code !== artifact.exit_code) verifiedReasons.push("verified: the capture receipt exit differs from the gate result");
          if (JSON.stringify(receipt.argv ?? null) !== JSON.stringify(artifact.argv ?? null)) verifiedReasons.push("verified: the capture receipt argv differs from the gate result");
          if (receipt.started_at !== artifact.started_at || receipt.ended_at !== artifact.ended_at) verifiedReasons.push("verified: the capture receipt times differ from the gate result");
          if ((receipt.cancelled === true) !== (artifact.cancelled === true) || (receipt.timed_out === true) !== (artifact.timed_out === true)) verifiedReasons.push("verified: the capture receipt cancellation/timeout differs from the gate result");
          const absoluteOutput = (value) => isAbsolute(value) ? value : resolve(root, value);
          if (absoluteOutput(receipt.output_ref) !== absoluteOutput(artifact.output_ref)) verifiedReasons.push("verified: the capture receipt names a different output original");
        }
      }
      // Report-only position of every capture that came after the selected gate:
      // a later green capture of another command never replaces it, and the
      // reason names both rounds' commands so the two are distinguishable. The
      // report never changes the verdict; the failure set below was fixed
      // before this point, so a green declared gate with later noise still passes.
      verifiedFailures = verifiedReasons.length;
      const acceptedIndex = markers.indexOf(pointer);
      const later = acceptedIndex >= 0 ? markers.slice(acceptedIndex + 1) : [];
      if (later.length) {
        const latestLater = later.at(-1);
        let laterArtifact = null;
        if (!latestLater.invalid) { try { laterArtifact = JSON.parse(readTaskRelative(root, latestLater.ref).toString("utf8")); } catch { laterArtifact = null; } }
        verifiedReasons.push(`verified: ${later.length} later capture(s) are not the declared ${phaseId ?? "Phase"} gate and do not replace it; gate command=${JSON.stringify(artifact.command ?? null)}; latest later capture=${JSON.stringify(laterArtifact?.command ?? null)}; latest later original=${latestLater.ref ?? null}`);
      }
    }
    claims.verified = claim(verifiedFailures ? "fail" : "pass", verifiedReasons, read.evidence, verifiedFailures ? "GATE_VERIFIED_RED" : null);
  }

  const status = !required ? "not_required"
    : CLAIM_NAMES.every((name) => claims[name].status === "pass") ? "pass" : "fail";
  return Object.freeze({
    task_id: taskId, required, status,
    closeout: readCloseoutConsumers({ taskPath: root }),
    material: Object.freeze({ sha256: material.sha256, root: material.root, archived: material.archived, missing: Object.freeze([...material.missing]), files: Object.freeze([...material.files]) }),
    gate: gate ? Object.freeze({ ref: pointer.ref, sha256: pointer.sha256, exit_code: gate.artifact.exit_code, head: gate.artifact.head ?? null, baseline: gate.artifact.baseline ?? null, workspace: gate.artifact.workspace ?? null, workspace_sha256: gate.artifact.workspace_sha256 ?? null, pending: gate.artifact.pending ?? null }) : null,
    worktree: Object.freeze({ path: worktree, pending_recheck: worktree === null ? "worktree_absent" : "recomputed" }),
    claims: Object.freeze(Object.fromEntries(CLAIM_NAMES.map((name) => [name, Object.freeze(claims[name])]))),
    claim_codes: Object.freeze(Object.fromEntries(CLAIM_NAMES.map((name) => [name, claims[name].code ?? null]))),
    environment: Object.freeze({ sha256: currentEnvironment, platform: process.platform, arch: process.arch, node: process.version, node_major: process.versions.node.split(".")[0], graphify: graphifyIdentity() }),
    // Five reconciliation facts. They are reported, never folded into a claim
    // status or an exit code.
    ac_status: Object.freeze({ ...acStatus }),
    report: reportReconciliation({ taskPath: root, acStatus }),
    delivery_commit: Object.freeze({ ...deliveryCommit({ actions: closeActions, repo }), unreadable: Object.freeze(unreadableCloseActions) }),
    evidence_reuse: Object.freeze(evidenceReuse),
    evidence_reuse_unreadable: Object.freeze(unreadableCaptures),
    gate_coverage: declaredGateCoverage({
      phases: material.phases ?? {},
      captures,
      selected: selection.pointer
        ? Object.freeze({ ref: selection.pointer.ref, phase_id: selection.declared?.phase_id ?? null, exit_code: gate?.artifact?.exit_code ?? null })
        : null,
    }),
  });
}

// ---------------------------------------------------------------------------
// P1/T003 — current route classification and planning/light item reading.
// These adapters compose only existing readers and their fields. They never
// judge complex terminal quality, never read authorization state into item
// results and never write a fact, record or cached projection.
// ---------------------------------------------------------------------------
const ROUTE_WORKFLOW_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ROUTE_STEP_REPORT_REF = "runtime/task/final-chain-runner.mjs#runFinalChainCheck:workflow_steps";
const ROUTE_PLANNING_READER_REF = "runtime/stage/planning-evidence.mjs#judgePlanningSteps";
const ROUTE_CLASSIFY_GAP = Object.freeze({
  STATUS_STAGE_MISSING: ["status 缺显式 --stage；路线不可判", "status 调用者", "带显式 --stage 重读"],
  COMPLEX_NOT_IN_BUILD_CODE: ["已声明 complex 的任务当前不在 build-code；保持 complex，不套轻档项表", "build-code/复杂路线 owner", "进入 build-code 或交终末原件"],
  PLANNING_TASK_IN_BUILD_CODE: ["规划任务进入 build-code；任务类型与阶段不符", "规划路线 owner", "核对 decision-log 任务类型与 --stage 来源"],
  ROUTE_SOURCE_CONFLICT: ["任务类型与已声明级别一个规划一个非规划；不猜哪个来源为准", "任务类型/级别读取 owner", "核对 decision-log 的任务类型与用户选定级别后重读"],
  LEVEL_UNKNOWN: ["轻档路线未声明级别；不默认轻档", "级别读取 owner", "在 decision-log 声明级别后重读"],
});
function routeGap(code) {
  const [message, owner, recovery_condition] = ROUTE_CLASSIFY_GAP[code];
  return { code, message, owner, recovery_condition };
}
function routeGapRows(code) { return [routeGap(code)]; }
function t002ContractGap() {
  return {
    code: "T002_CONTRACT_UNCOVERED",
    message: "T002 合同与旧行为基线仍未交付；引用合同与纯判断归属只能按当前入口基线",
    owner: "T002 作者/合同 owner",
    recovery_condition: "T002 交付五要素合同与旧行为基线后重读；本 Phase 不把 T002 主张写成完成。",
  };
}

export function classifyRoute({ taskType = null, declaredLevel = null, stage = null } = {}) {
  const explicitStage = typeof stage === "string" ? stage.trim() : "";
  if (!explicitStage) return { route: "unknown", subroute: "unknown", stage: null, table: null, gaps: routeGapRows("STATUS_STAGE_MISSING") };
  const type = typeof taskType === "string" ? taskType.trim() : "";
  const level = typeof declaredLevel === "string" ? declaredLevel.trim() : "";
  const planningType = type === "规划任务";
  const planningLevel = level === "planning";
  const nonPlanningType = type === "普通任务";
  const nonPlanningLevel = ["complex", "normal", "small"].includes(level);
  const base = { stage: explicitStage, stage_source: "status --stage" };
  if ((planningType && nonPlanningLevel) || (nonPlanningType && planningLevel)) {
    return { ...base, route: "unknown", subroute: "unknown", table: null, gaps: routeGapRows("ROUTE_SOURCE_CONFLICT") };
  }
  if (planningType || planningLevel) {
    if (explicitStage === "build-code") return { ...base, route: "unknown", subroute: "unknown", table: null, gaps: routeGapRows("PLANNING_TASK_IN_BUILD_CODE") };
    return { ...base, route: "planning", subroute: "planning", table: "planning", gaps: [] };
  }
  if (level === "complex") {
    if (explicitStage !== "build-code") return { ...base, route: "complex", subroute: "complex", table: null, gaps: routeGapRows("COMPLEX_NOT_IN_BUILD_CODE") };
    return { ...base, route: "complex", subroute: "complex", table: "complex", gaps: [] };
  }
  if (explicitStage === "build-code") return { ...base, route: "complex", subroute: "complex", table: "complex", gaps: [] };
  if (["normal", "small"].includes(level)) return { ...base, route: "light", subroute: level, table: "light", gaps: [] };
  return { ...base, route: "unknown", subroute: "unknown", table: null, gaps: routeGapRows("LEVEL_UNKNOWN") };
}

function routeItem({ id, title, result, coverage = "covered", source_refs = [], gaps = [], action, evidence_dimensions = null, extra = {} }) {
  return {
    id, title, result, coverage,
    source_refs: [...new Set(source_refs.filter(text))],
    gaps,
    action,
    ...(evidence_dimensions ? { evidence_dimensions } : {}),
    ...extra,
  };
}
function routeAction({ actor, object, source_ref, kind = "read", recovery_condition = null, required = false }) {
  return {
    state: "unknown", kind, actor, object,
    source_ref: text(source_ref) ? source_ref : "runtime/task/delivery-claims.mjs#readRouteCompletion",
    recovery_condition: text(recovery_condition) ? recovery_condition : "按既有入口补齐该项原件后重读。",
    required, gaps: [],
  };
}
function firstOpenRef(refs, fallback) {
  return refs.find((ref) => typeof ref === "string" && !ref.startsWith("runtime/") && !ref.startsWith("tools/")) ?? fallback;
}
function gapsText(gap) {
  return { code: gap.code, message: gap.message, owner: gap.owner, recovery_condition: gap.recovery_condition };
}

const ROUTE_OWNERS = Object.freeze({
  planning: "规划路线 owner/规划步骤原 reader",
  light: "轻档路线 owner",
  steps: "任务步骤报告 owner/运行 owner",
  review: "审查 owner/审查记录 owner",
  close: "关闭 owner/授权原件 owner",
  runner: "运行 owner/T009",
});

function planningDefs() {
  return [
    { id: "P-01", title: "步骤 2 方向纲要", slug: "direction-outline", refs: ["quality/evidence/decision-log-refs/talk/"] },
    { id: "P-02", title: "步骤 3 调研", slug: "research", refs: ["quality/evidence/research/"] },
    { id: "P-03", title: "步骤 4 初稿修订与拆包", slug: "outline-revision", refs: ["quality/evidence/breakdown/"] },
    { id: "P-04", title: "步骤 5 确认纲要", slug: "approve-outline", refs: ["quality/evidence/human-confirmations/", "prd.md"] },
  ];
}

function stepEvidenceItem({ rows, scope, id, title, codePrefix, owner, sourceRefs, extra = {} }) {
  const evidence_dimensions = {
    identity: rows ? { steps: rows.map((row) => ({ step_id: row.step_id ?? null, step_slug: row.step_slug ?? null, state: row.state ?? null })) } : null,
    location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null,
  };
  const gap = (code, message) => ({ code, message, owner, recovery_condition: "补齐该步骤既有原件并按既有步骤报告重新判定后重读。" });
  if (!Array.isArray(rows)) {
    const gaps = [gap(`${codePrefix}_REPORT_UNAVAILABLE`, `${scope} 步骤报告不可读；不能判为完成`)];
    return routeItem({ id, title, result: "unknown", coverage: "uncovered", source_refs: sourceRefs, gaps, evidence_dimensions, action: routeAction({ actor: owner, object: `${id} ${title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_STEP_REPORT_REF), recovery_condition: gaps[0].recovery_condition }), extra });
  }
  if (!rows.length) {
    const gaps = [gap(`${codePrefix}_SCOPE_EMPTY`, `${scope} 范围内没有可读步骤；空范围不是通过`)];
    return routeItem({ id, title, result: "unknown", coverage: "uncovered", source_refs: sourceRefs, gaps, evidence_dimensions, action: routeAction({ actor: owner, object: `${id} ${title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_STEP_REPORT_REF), recovery_condition: gaps[0].recovery_condition }), extra });
  }
  const unavailable = rows.filter((row) => row.state === "unavailable");
  if (unavailable.length) {
    const detail = unavailable.map((row) => `${row.step_id ?? "?"}:${row.step_slug ?? "?"} ${row.limits?.[0] ?? row.gap ?? "unavailable"}`).join("；");
    const gaps = [gap(`${codePrefix}_UNAVAILABLE`, `${scope} 步骤判定不可用：${detail}`)];
    return routeItem({ id, title, result: "unknown", coverage: "uncovered", source_refs: sourceRefs, gaps, evidence_dimensions, action: routeAction({ actor: owner, object: `${id} ${title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_STEP_REPORT_REF), recovery_condition: gaps[0].recovery_condition }), extra });
  }
  const applicable = rows.filter((row) => row.state !== "not_applicable");
  if (!applicable.length) {
    const gaps = [gap(`${codePrefix}_NOT_APPLICABLE`, `${scope} 全部步骤标为不适用；全阶段不适用按 unknown 处理`)];
    return routeItem({ id, title, result: "unknown", coverage: "uncovered", source_refs: sourceRefs, gaps, evidence_dimensions, action: routeAction({ actor: owner, object: `${id} ${title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_STEP_REPORT_REF), recovery_condition: gaps[0].recovery_condition }), extra });
  }
  const completed = applicable.filter((row) => row.state === "completed");
  const failed = applicable.filter((row) => row.state !== "completed");
  const gaps = failed.map((row) => gap(`${codePrefix}_MISSING`, `${row.step_id ?? "?"}:${row.step_slug ?? "?"} ${row.limits?.[0] ?? row.gap ?? row.state ?? "未留痕"}`));
  const result = !failed.length ? "complete" : completed.length ? "partial" : "missing";
  return routeItem({
    id, title, result,
    coverage: "covered",
    source_refs: sourceRefs,
    gaps,
    evidence_dimensions,
    action: routeAction({ actor: owner, object: `${id} ${title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_STEP_REPORT_REF), recovery_condition: gaps[0]?.recovery_condition ?? null }),
    extra,
  });
}

function planningItems(input, classification, shared) {
  const items = [];
  const owner = ROUTE_OWNERS.planning;
  const judged = shared.judged;
  const configOk = shared.configOk;
  const configError = shared.configError;
  const readerError = shared.readerError;
  for (const def of planningDefs()) {
    const sourceRefs = [ROUTE_PLANNING_READER_REF, ...def.refs, ...(Array.isArray(judged?.source_set) ? judged.source_set : [])];
    let result = "unknown", coverage = "uncovered", gaps = [];
    if (readerError) gaps = [{ code: "PLANNING_READER_UNAVAILABLE", message: `既有规划步骤 reader 不可用：${readerError}`, owner, recovery_condition: "修复既有规划步骤 reader 后重读；不编造规划步骤结果。" }];
    else if (configOk === false) gaps = [{ code: "PLANNING_GATE_CONFIG_UNAVAILABLE", message: `规划闸配置不可用：${configError ?? "unknown"}`, owner, recovery_condition: "恢复既有 config/planning-gates.json 后可读后重读。" }];
    else if (!judged) gaps = [{ code: "PLANNING_READER_UNAVAILABLE", message: "未取得既有 judgePlanningSteps 结果；不能判完成", owner, recovery_condition: "由既有规划步骤 reader 读取当前任务后重读。" }];
    else {
      const slugGaps = judged.bySlug?.get?.(def.slug) ?? [];
      if (slugGaps.length) {
        result = "missing"; coverage = "covered";
        gaps = slugGaps.map((message) => ({ code: "PLANNING_STEP_GAP", message: String(message), owner, recovery_condition: "补齐该规划步骤的既有原件后重读；不新造规划判法。" }));
      } else { result = "complete"; coverage = "covered"; }
    }
    const evidence_dimensions = {
      identity: null, location: { material_root: input.materialRoot ?? null },
      time: null,
      input: { answered_version: judged?.answered_version ?? null, legacy: judged?.legacy ?? null, source_set: Array.isArray(judged?.source_set) ? judged.source_set : [] },
      output: null, real_user_action: null, concurrency: null,
    };
    items.push(routeItem({
      id: def.id, title: def.title, result, coverage, source_refs: sourceRefs, gaps, evidence_dimensions,
      action: routeAction({ actor: owner, object: `${def.id} ${def.title}`, source_ref: firstOpenRef(sourceRefs, ROUTE_PLANNING_READER_REF), recovery_condition: gaps[0]?.recovery_condition ?? null }),
    }));
  }
  // P-05: readable 6-11 step evidence from the existing step report.
  const stepRows = Array.isArray(input.steps)
    ? input.steps.filter((row) => (row?.stage ?? "make-decision") === "make-decision" && Number(row?.step_id) >= 6 && Number(row?.step_id) <= 11)
    : null;
  items.push(stepEvidenceItem({
    rows: stepRows, scope: "规划 6–11 步", id: "P-05", title: "步骤 6–11 可读步骤证据", codePrefix: "PLANNING_STEP_EVIDENCE",
    owner, sourceRefs: [ROUTE_STEP_REPORT_REF],
    extra: { step_results: (stepRows ?? []).map((row) => ({ step_id: row.step_id ?? null, step_slug: row.step_slug ?? null, state: row.state ?? null, gap: row.limits?.[0] ?? row.gap ?? null })) },
  }));
  // P-06: confirmations from the existing originals reader (plain values).
  {
    const originals = input.originals;
    const sourceRefs = ["runtime/stage/planning-evidence.mjs#human-confirmations", "quality/evidence/human-confirmations/", ...(originals?.confirmations ?? []).map((row) => row?.ref)];
    let result = "unknown", coverage = "uncovered", gaps = [];
    if (!originals) gaps = [{ code: "PLANNING_CONFIRMATION_READER_UNAVAILABLE", message: "未取得既有 human-confirmations 原件读法；不能判完成", owner, recovery_condition: "由既有原件读法读取 human-confirmations 后重读。" }];
    else if ((originals.unreadable ?? []).filter((row) => /human-confirmations|confirmations/.test(String(row?.ref ?? ""))).length) gaps = [{ code: "PLANNING_CONFIRMATION_UNREADABLE", message: `既有确认原件读不到：${originals.unreadable.filter((row) => /human-confirmations|confirmations/.test(String(row?.ref ?? ""))).map((row) => row?.ref ?? "unknown").join(", ")}`, owner, recovery_condition: "恢复既有确认原件可读性后重读；不自动确认。" }];
    else {
      const taskId = text(input.taskPath) ? basename(resolve(input.taskPath)) : null;
      const planningMaterial = (ref) => typeof ref === "string" && (ref === "prd.md" || ref === "decision-log.md" || ref.startsWith("tasks/") || ref.startsWith("specs/") || (taskId !== null && ref.includes(taskId)));
      const rows = (Array.isArray(originals.confirmations) ? originals.confirmations : [])
        .filter((row) => row?.stage === "make-decision"
          && Array.isArray(row?.material_refs) && row.material_refs.some(planningMaterial)
          && ["confirmed", "rejected", "timeout"].includes(row?.decision));
      const confirmed = rows.filter((row) => row?.decision === "confirmed" && text(row?.reply) && Array.isArray(row?.material_refs) && row.material_refs.some(planningMaterial));
      // Only rejections for the current planning materials count; historical
      // confirmations for other materials/stages never keep P-06 partial.
      const rejected = rows.filter((row) => row?.decision === "rejected");
      if (!confirmed.length) { result = "missing"; coverage = "covered"; gaps = [{ code: "PLANNING_CONFIRMATION_MISSING", message: rows.length ? "既有确认原件只有被拒绝或未确认的答复" : "缺该路线需要的既有规划确认/决定原件（或原件不在规划 stage/材料范围）", owner, recovery_condition: "按既有入口记录对该规划步骤的 confirmed 答复后重读；不自动确认。" }]; }
      else if (rejected.length) { result = "partial"; coverage = "covered"; gaps = [{ code: "PLANNING_CONFIRMATION_PARTIAL", message: `${rejected.length} 份既有确认原件被拒绝；部分原件未覆盖`, owner, recovery_condition: "按既有入口重新取得未覆盖步骤的确认答复后重读。" }]; }
      else { result = "complete"; coverage = "covered"; }
    }
    items.push(routeItem({
      id: "P-06", title: "确认/决定/消费原件（能读到的）", result, coverage, source_refs: sourceRefs, gaps,
      evidence_dimensions: { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
      action: routeAction({ actor: owner, object: "P-06 确认/决定/消费原件", source_ref: firstOpenRef(sourceRefs, "quality/evidence/human-confirmations/"), recovery_condition: gaps[0]?.recovery_condition ?? null }),
    }));
  }
  // P-07: no existing producer for the real planning-level walkthrough.
  items.push(routeItem({
    id: "P-07", title: "T007 真实规划级走查与调研/消费原件", result: "unknown", coverage: "uncovered",
    source_refs: [ROUTE_PLANNING_READER_REF, "quality/evidence/research/"],
    gaps: [{ code: "T007_PLANNING_WALKTHROUGH_UNCOVERED", message: "T007 真实规划级宿主走查与真实消费原件没有既有生产 reader", owner: "T007 作者/下一次真实规划级任务", recovery_condition: "真实规划级走查、确认、调研消费原件落盘后重读（未决 2）。" }],
    evidence_dimensions: { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
    action: routeAction({ actor: "T007 作者/下一次真实规划级任务", object: "P-07 真实规划级走查与消费原件", source_ref: "quality/evidence/research/", recovery_condition: "真实规划级走查、确认、调研消费原件落盘后重读。" }),
  }));
  // P-08: step evidence readable through P-05, real handoff/readback has no P1 reader.
  items.push(routeItem({
    id: "P-08", title: "规划交接与接手读回", result: "unknown", coverage: "uncovered",
    source_refs: [ROUTE_STEP_REPORT_REF, "quality/evidence/handoff/"],
    gaps: [{ code: "T007_PLANNING_HANDOFF_UNCOVERED", message: "规划真实交接发布与接手读回原件没有既有 P1 reader（stage-handoff 由 P3 接）", owner: "规划路线 owner/T007 作者", recovery_condition: "真实规划级交接与接手读回原件落盘后重读。" }],
    evidence_dimensions: { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
    action: routeAction({ actor: "规划路线 owner/T007 作者", object: "P-08 规划交接与接手读回", source_ref: "quality/evidence/handoff/", recovery_condition: "真实规划级交接与接手读回原件落盘后重读。" }),
  }));
  return items;
}

function readGateDimensions(taskPath, claims) {
  const empty = { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null };
  const missing = [];
  if (!text(taskPath) || !text(claims?.gate?.ref)) {
    return { dimensions: empty, missing: ["identity", "location", "time", "input", "output"] };
  }
  const root = resolve(taskPath);
  const absolute = resolve(root, claims.gate.ref);
  if (!absolute.startsWith(`${root}${sep}`)) return { dimensions: empty, missing: ["identity", "location", "time", "input", "output"] };
  let artifact;
  try { artifact = JSON.parse(readFileSync(absolute, "utf8")); }
  catch { return { dimensions: empty, missing: ["identity", "location", "time", "input", "output"], unreadable: claims.gate.ref }; }
  const outputReadable = text(artifact?.output_ref) && (() => { const output = resolve(root, artifact.output_ref); return output.startsWith(`${root}${sep}`) && existsSync(output); })();
  const dimensions = {
    identity: { task_id: artifact?.task_id ?? null, stage: artifact?.stage ?? null, head: artifact?.head ?? null, ref: claims.gate.ref, sha256: claims.gate.sha256 ?? null },
    location: { cwd: artifact?.cwd ?? null, workspace: claims.gate.workspace ?? null },
    time: artifact?.started_at || artifact?.ended_at ? { started_at: artifact?.started_at ?? null, ended_at: artifact?.ended_at ?? null } : null,
    input: { argv: Array.isArray(artifact?.argv) ? artifact.argv : null, baseline: artifact?.baseline ?? claims.gate.baseline ?? null, material_sha256: claims.material?.sha256 ?? null },
    output: { output_ref: artifact?.output_ref ?? null, readable: Boolean(outputReadable) },
    real_user_action: null, concurrency: null,
  };
  if (!dimensions.identity.task_id || !dimensions.identity.head) missing.push("identity");
  if (!dimensions.location.cwd && !dimensions.location.workspace) missing.push("location");
  if (!artifact?.started_at || !artifact?.ended_at) missing.push("time");
  if (!Array.isArray(artifact?.argv) || !artifact.argv.length || !text(artifact?.baseline) && !text(claims.gate.baseline)) missing.push("input");
  if (!outputReadable) missing.push("output");
  return { dimensions, missing };
}

// Applicable light-route native receipts. Selection is explicit: task identity
// (task_id when present, cwd and output inside this task), a test/verification
// command shape, the current stage time window, and the latest receipt per
// command surface. Older failures stay as history; unrelated commands and
// foreign-task receipts never decide the current result.
function lightTestCommand(argv) {
  if (!Array.isArray(argv) || !argv.length) return false;
  const exe = basename(argv[0]);
  const args = argv.slice(1);
  if (/(?:^|\/)(vitest|jest|mocha|pytest|tap)(?:\.[a-z]+)?$/.test(exe)) return true;
  if (args.some((arg) => arg === "--test" || /^--test(?:\b|=)/.test(arg))) return true;
  if (/(?:^|\/)(node|node\.exe)$/.test(exe) && args.some((arg) => /(?:^|\/)[^/]+\.(?:test|spec)\.[cm]?jsx?$/.test(arg))) return true;
  if (/(?:^|\/)(npm|pnpm|yarn|bun)$/.test(exe) && args.some((arg) => /^(?:test|run\s+test)(?:\b|$)/.test(arg))) return true;
  if (args.some((arg) => /(?:^|\/)(?:run-checks|verify-structure|check-stage-steps|check-specs-archive)(?:\.mjs)?$/.test(arg))) return true;
  if (/(?:^|\/)(npx|pnpm|yarn|npm)$/.test(exe) && args.some((arg) => /(?:^|\/)(vitest|jest|pytest|mocha)$/.test(arg))) return true;
  return false;
}
// Stage window for the light route: receipts are only current evidence for
// the stage that produced them. A stage with its own facts row runs from its
// last recorded creation time until the next stage row; a make-decision read
// with no make-decision row is bounded by the first implementation-stage row.
function lightStageWindow(rows, stage) {
  const entries = (Array.isArray(rows) ? rows : [])
    .filter((row) => row?.record_kind === "stage" && text(row.stage))
    .map((row) => ({ stage: row.stage, at: Date.parse(String(row.created_at ?? "")) }))
    .filter((row) => Number.isFinite(row.at))
    .sort((left, right) => left.at - right.at || String(left.stage).localeCompare(String(right.stage)));
  if (!entries.length) return { start: null, end: null };
  const target = entries.filter((row) => row.stage === stage);
  if (target.length) {
    const start = target.at(-1).at;
    const next = entries.find((row) => row.at > start && row.stage !== stage);
    return { start, end: next ? next.at : null };
  }
  if (stage === "make-decision") {
    const other = entries.find((row) => row.stage !== stage);
    if (other) return { start: null, end: other.at };
  }
  return { start: null, end: null };
}
function lightTestTargets(receipt) {
  const argv = Array.isArray(receipt?.argv) ? receipt.argv : [];
  const targets = new Set();
  let skipNext = false;
  for (const arg of argv) {
    if (skipNext) { skipNext = false; continue; }
    if (arg === "--exclude" || arg === "--config" || arg === "-c" || arg === "--reporter" || arg === "--outputFile") { skipNext = true; continue; }
    if (/^--(?:exclude|config|reporter|outputFile)=/.test(arg)) continue;
    if (typeof arg === "string" && /(?:^|\/)[^/\s]+\.(?:test|spec)\.(?:[cm]?jsx?|mjs)$/.test(arg)) targets.add(arg);
  }
  return [...targets];
}
// Applicable light-route native receipts. Selection is explicit: task identity
// (task_id when present, cwd and output inside this task), a test/verification
// command shape, the current stage window (lower and upper bounds), and the
// latest receipt per command surface. Older failures stay as history; a RED or
// superseded failure covered by a later green receipt is history, not the
// current result. Malformed receipt-shaped JSON is recorded as invalid with
// its ref instead of silently dropping the evidence fault.
function readLightExecutionReceipts({ taskPath, stage } = {}) {
  if (!text(taskPath)) return { receipts: null, reason: "taskPath is unavailable" };
  const root = resolve(taskPath);
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(join(root, "task.json"), "utf8")); }
  catch { manifest = null; }
  const taskId = text(manifest?.task_id) ? manifest.task_id : basename(root);
  let window = { start: null, end: null };
  try { window = lightStageWindow(readTaskFacts(root), text(stage) ? stage : "make-decision"); }
  catch { /* no facts: no stage window to apply */ }
  const allowedCwds = new Set([root, manifest?.target_repo_root, manifest?.workspace_root, manifest?.target_repo_root ? resolve(dirname(manifest.target_repo_root), `${basename(manifest.target_repo_root)}-${manifest.task_id ?? basename(root)}`) : null].filter((value) => typeof value === "string" && value));
  let names;
  try { names = readdirSync(join(root, "quality", "tests")).filter((name) => name.endsWith(".json")).sort(); }
  catch (error) { if (error.code === "ENOENT") return { receipts: [], invalid: [], history: [], ignored: [] }; return { receipts: null, reason: error.message }; }
  const receipts = [], history = [], ignored = [], invalid = [];
  for (const name of names) {
    const ref = `quality/tests/${name}`;
    let value;
    try { value = JSON.parse(readFileSync(join(root, "quality", "tests", name), "utf8")); }
    catch (error) { invalid.push({ ref, reason: "invalid-json", message: error.message }); continue; }
    if (!value || typeof value !== "object" || Array.isArray(value)) { invalid.push({ ref, reason: "not-an-object" }); continue; }
    // `cwd` alone is common to non-command reports (e.g. readiness summaries);
    // a command receipt carries at least one execution field.
    const receiptShaped = ["argv", "exit_code", "output_ref", "started_at", "ended_at", "signal", "timed_out", "cancelled", "truncated"].some((key) => key in value);
    if (!receiptShaped) { ignored.push({ ref, reason: "not-a-command-receipt" }); continue; }
    if (!Array.isArray(value.argv) || !value.argv.length || !value.argv.every((entry) => typeof entry === "string")) { invalid.push({ ref, reason: "missing-argv" }); continue; }
    if (!Number.isInteger(value.exit_code)) { invalid.push({ ref, reason: "missing-exit-code" }); continue; }
    if (!text(value.cwd)) { invalid.push({ ref, reason: "missing-cwd" }); continue; }
    if (value.task_id !== undefined && value.task_id !== taskId) { ignored.push({ ref, reason: "foreign-task-id" }); continue; }
    const cwd = resolve(value.cwd);
    if (!allowedCwds.has(cwd)) continue;
    if (!lightTestCommand(value.argv)) { ignored.push({ ref, reason: "not-a-test-verification-command" }); continue; }
    const start = Date.parse(String(value.started_at ?? "")), end = Date.parse(String(value.ended_at ?? ""));
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) { invalid.push({ ref, reason: "invalid-timing" }); continue; }
    const outputPath = text(value.output_ref) ? resolve(root, value.output_ref) : null;
    if (!outputPath || !outputPath.startsWith(`${root}${sep}`)) { ignored.push({ ref, reason: "output-outside-this-task" }); continue; }
    if (window.start !== null && start < window.start) { history.push({ ref, receipt: value, reason: "before-stage-window" }); continue; }
    if (window.end !== null && start >= window.end) { history.push({ ref, receipt: value, reason: "after-stage-window" }); continue; }
    receipts.push({ ref, receipt: value, output_readable: Boolean(outputPath && existsSync(outputPath)) });
  }
  const grouped = new Map(), latest = [];
  for (const entry of receipts) {
    const key = entry.receipt.argv.join("\0");
    const list = grouped.get(key) ?? [];
    list.push(entry);
    grouped.set(key, list);
  }
  for (const list of grouped.values()) {
    list.sort((left, right) => Date.parse(left.receipt.started_at) - Date.parse(right.receipt.started_at) || left.ref.localeCompare(right.ref));
    latest.push(list.at(-1));
    for (const older of list.slice(0, -1)) history.push({ ref: older.ref, receipt: older.receipt, reason: "superseded-by-later-command-receipt" });
  }
  // A failed run whose test targets are all covered by a later green run (one
  // superset command or the union of later green commands) is a RED/superseded
  // history item. Uncovered failures stay current.
  const green = latest.filter((entry) => entry.receipt.exit_code === 0 && Date.parse(entry.receipt.started_at) >= 0)
    .map((entry) => ({ at: Date.parse(entry.receipt.started_at), targets: lightTestTargets(entry.receipt) }));
  const current = [];
  for (const entry of latest) {
    if (entry.receipt.exit_code === 0) { current.push(entry); continue; }
    const targets = lightTestTargets(entry.receipt);
    if (!targets.length) { current.push(entry); continue; }
    const covered = new Set();
    for (const later of green.filter((greenEntry) => greenEntry.at >= Date.parse(entry.receipt.started_at))) for (const target of later.targets) covered.add(target);
    if (targets.every((target) => covered.has(target))) history.push({ ref: entry.ref, receipt: entry.receipt, reason: "superseded-by-covering-green-receipt" });
    else current.push(entry);
  }
  return {
    receipts: current, history, ignored, invalid,
    allowedCwds: [...allowedCwds], taskId,
    window: { start: window.start, end: window.end },
  };
}

function lightStepRows(input, subroute, requiredIds) {
  if (!Array.isArray(input.steps)) return null;
  // Only the current light subroute's own make-decision flow steps count.
  // Skill/definition rows without a numeric step id and rows from another
  // stage (for example a build-code row merged into a normal report) remain
  // in the report but never become the close/handoff item of this route.
  const expectedSource = `workflows/make-decision/flows/${subroute}/steps.json`;
  const present = input.steps
    .filter((row) => row && row.stage === "make-decision" && row.source === expectedSource
      && Number.isInteger(Number(row.step_id)) && requiredIds.includes(Number(row.step_id)));
  const missing = requiredIds.filter((id) => !present.some((row) => Number(row.step_id) === id)).map((id) => ({
    step_id: id, step_slug: null, stage: "make-decision", source: expectedSource, state: "missing",
    limits: [`必需步骤 ${id} 在当前子档步骤报告中不可读（项表：${subroute === "small" ? "小改动第 6/7 步" : "普通第 10/11 步"}；当前 flow 步表可能不一致）`],
  }));
  return [...present, ...missing].sort((left, right) => Number(left.step_id) - Number(right.step_id));
}

function lightItems(input, classification, shared) {
  const owner = ROUTE_OWNERS.light;
  const subroute = classification.subroute;
  const items = [];
  const requiredIds = subroute === "small" ? [6, 7] : [10, 11];
  const steps = lightStepRows(input, subroute, requiredIds);
  items.push(stepEvidenceItem({
    rows: steps, scope: `${subroute === "small" ? "小改动" : "普通"}收口/交接步骤`, id: "L-01", title: "适用步骤证据", codePrefix: "LIGHT_STEP_EVIDENCE",
    owner, sourceRefs: [ROUTE_STEP_REPORT_REF],
    extra: { step_results: (steps ?? []).map((row) => ({ step_id: row.step_id ?? null, step_slug: row.step_slug ?? null, state: row.state ?? null, gap: row.limits?.[0] ?? row.gap ?? null })) },
  }));
  // L-02: actual verification/run receipts (claims) with existing evidence dimensions.
  {
    const claims = input.claims;
    const view = readGateDimensions(input.taskPath, claims);
    const light = readLightExecutionReceipts({ taskPath: input.taskPath, stage: input.stage });
    const sourceRefs = ["runtime/task/delivery-claims.mjs#readDeliveryClaims", claims?.gate?.ref, claims?.closeout?.envelope_ref];
    let result = "unknown", coverage = "uncovered", gaps = [], raw_result;
    let evidenceDimensions = view.dimensions;
    const nativeReceipts = Array.isArray(light.receipts) ? light.receipts : [];
    const invalidReceipts = Array.isArray(light.invalid) ? light.invalid : [];
    if (nativeReceipts.length) {
      sourceRefs.unshift(...nativeReceipts.map((entry) => entry.ref));
      const valid = nativeReceipts.filter((entry) => entry.receipt && entry.receipt.exit_code === 0);
      const failed = nativeReceipts.filter((entry) => entry.receipt && entry.receipt.exit_code !== 0);
      const unreadable = nativeReceipts.filter((entry) => entry.receipt && !entry.output_readable);
      const latestReceipt = (valid.at(-1) ?? nativeReceipts.filter((entry) => entry.receipt).at(-1))?.receipt ?? null;
      if (latestReceipt) {
        evidenceDimensions = {
          identity: { task_id: latestReceipt.task_id ?? null, ref: nativeReceipts.find((entry) => entry.receipt === latestReceipt)?.ref ?? null },
          location: { cwd: latestReceipt.cwd ?? null },
          time: { started_at: latestReceipt.started_at ?? null, ended_at: latestReceipt.ended_at ?? null },
          input: { argv: Array.isArray(latestReceipt.argv) ? latestReceipt.argv : null },
          output: { output_ref: latestReceipt.output_ref ?? null, readable: Boolean(nativeReceipts.find((entry) => entry.receipt === latestReceipt)?.output_readable) },
          real_user_action: null, concurrency: null,
        };
      }
      if (failed.length) {
        result = "missing"; coverage = "covered";
        gaps = [{ code: "LIGHT_RECEIPT_FAILED", message: `轻档原生回执失败：${failed.map((entry) => `${entry.ref} exit=${entry.receipt.exit_code}`).join(", ")}`, owner: ROUTE_OWNERS.runner, recovery_condition: "按既有命令入口修复后重跑并保留原生回执与输出后重读。" }];
      } else if (unreadable.length) {
        result = "unknown"; coverage = "uncovered";
        gaps = [{ code: "LIGHT_RECEIPT_OUTPUT_UNREADABLE", message: `轻档原生回执输出不可读：${unreadable.map((entry) => entry.ref).join(", ")}`, owner: ROUTE_OWNERS.runner, recovery_condition: "恢复原生回执 output_ref 的输出原件后重读。" }];
      } else {
        result = "unknown"; coverage = "uncovered";
        gaps = [{ code: "CONCURRENCY_CARRIER_UNCOVERED", message: "当次轻档执行回执通过但没有统一的既有并发/资源域载体；执行类项不判成立", owner: ROUTE_OWNERS.runner, recovery_condition: "由 T009/运行 owner 确认同一时窗与资源域的既有载体或交真实并发原件后重读；P1 不构造正例。" }];
        if (!latestReceipt?.task_id) gaps.push({ code: "EVIDENCE_DIMENSION_MISSING", message: "执行证据缺既有维度：identity（原生回执没有 task_id 身份字段）", owner: ROUTE_OWNERS.runner, recovery_condition: "使用带任务身份绑定的既有回执原件后重读；不新增留证字段。" });
      }
    } else if (light.receipts === null) {
      gaps = [{ code: "LIGHT_RECEIPT_READER_UNAVAILABLE", message: `轻档原生回执目录不可读：${light.reason ?? "unknown"}`, owner: ROUTE_OWNERS.runner, recovery_condition: "恢复 quality/tests 可读性后重读。" }];
    }
    if (invalidReceipts.length) {
      // A damaged or incomplete receipt-shaped original is an evidence fault,
      // not "no receipt": it must not silently fall through to not_applicable.
      result = "unknown"; coverage = "uncovered";
      gaps = [{ code: "LIGHT_RECEIPT_INVALID", message: `轻档原生回执损坏或缺必需字段：${invalidReceipts.map((entry) => `${entry.ref}（${entry.reason}）`).join(", ")}`, owner: ROUTE_OWNERS.runner, recovery_condition: "按既有 capture 入口重新执行并留下可读原生回执后重读。" }];
      raw_result = undefined;
    } else if (!nativeReceipts.length && light.receipts !== null && !claims) gaps = [{ code: "LIGHT_RUN_EVIDENCE_UNAVAILABLE", message: "未取得既有 readDeliveryClaims 结果；不显示为已验", owner: ROUTE_OWNERS.runner, recovery_condition: "由既有 readDeliveryClaims 读取当前任务后重读。" }];
    else if (!nativeReceipts.length && light.receipts !== null && claims.status === "unavailable") { result = "unavailable"; gaps = [{ code: "LIGHT_RUN_EVIDENCE_UNAVAILABLE", message: `既有交付 claims 读取失败：${claims.reason ?? "unknown"}`, owner: ROUTE_OWNERS.runner, recovery_condition: "恢复既有交付 claims 读面后重读；读取失败不是完成。" }]; }
    else if (!nativeReceipts.length && light.receipts !== null && claims.status === "not_required") { result = "not_applicable"; coverage = "not_applicable"; raw_result = "not_required"; }
    else if (!nativeReceipts.length && light.receipts !== null && claims.status === "pass") {
      gaps = [{ code: "CONCURRENCY_CARRIER_UNCOVERED", message: "当次执行没有统一的既有并发/资源域载体；执行类项不判成立", owner: ROUTE_OWNERS.runner, recovery_condition: "由 T009/运行 owner 确认同一时窗与资源域的既有载体或交真实并发原件后重读；P1 不构造正例。" }];
      result = "unknown"; coverage = "uncovered";
    } else if (!nativeReceipts.length && light.receipts !== null) {
      const claimStates = ["implemented", "verified"].map((name) => ({ name, row: claims.claims?.[name] ?? null, code: claims.claim_codes?.[name] ?? null }));
      const passed = claimStates.filter((entry) => entry.row?.status === "pass").length;
      result = passed > 0 ? "partial" : "missing"; coverage = "covered";
      for (const entry of claimStates.filter((item) => item.row?.status !== "pass")) {
        gaps.push({ code: entry.code ?? `CLAIM_${entry.name.toUpperCase()}_FAILED`, message: `${entry.name}: ${entry.row?.reasons?.[0] ?? entry.row?.status ?? "未取得"}`, owner: "交付 claims owner/运行 owner", recovery_condition: "按既有 verify --action=execute 或声明 gate 入口重跑并留真实原件后重读。" });
      }
      if (claims.closeout?.status === "fail") gaps.push({ code: "CLOSEOUT_FAILED", message: `closeout: ${claims.closeout.gaps?.[0] ?? "fail"}`, owner: ROUTE_OWNERS.close, recovery_condition: "按既有 closeout 原件入口补齐终末证据/四类事实/真实使用者/成本/风险后重读。" });
    }
    if (!nativeReceipts.length && !invalidReceipts.length && result === "unknown" && claims?.status === "pass") {
      for (const dimension of view.missing) gaps.push({ code: "EVIDENCE_DIMENSION_MISSING", message: `执行证据缺既有维度：${dimension}`, owner: ROUTE_OWNERS.runner, recovery_condition: `补齐既有 gate 原件的 ${dimension} 字段后重读；不新增留证字段。` });
    }
    const itemExtra = {};
    if (raw_result) itemExtra.raw_result = raw_result;
    if ((light.history ?? []).length || (light.ignored ?? []).length || invalidReceipts.length) {
      itemExtra.receipt_selection = {
        history: (light.history ?? []).map((entry) => ({ ref: entry.ref, reason: entry.reason, exit_code: entry.receipt?.exit_code ?? null, started_at: entry.receipt?.started_at ?? null })),
        ignored: light.ignored ?? [],
        ...(invalidReceipts.length ? { invalid: invalidReceipts.map((entry) => ({ ref: entry.ref, reason: entry.reason })) } : {}),
      };
    }
    items.push(routeItem({
      id: "L-02", title: "实际验证/运行回执", result, coverage, source_refs: sourceRefs, gaps,
      evidence_dimensions: evidenceDimensions,
      ...(Object.keys(itemExtra).length ? { extra: itemExtra } : {}),
      action: routeAction({ actor: ROUTE_OWNERS.runner, object: "L-02 实际验证/运行回执", source_ref: firstOpenRef(sourceRefs, "runtime/task/delivery-claims.mjs#readDeliveryClaims"), recovery_condition: gaps[0]?.recovery_condition ?? null }),
    }));
  }
  // L-03: a review fact, never verification. The existing review record is
  // only an applicable code-review fact for this task/stage when its version,
  // identity, code surface, phase scope and (when supplied) reference SHA hold.
  // A direction/document review or a replaced original never completes it.
  {
    const quality = input.quality ?? null;
    const rawReviewRef = quality?.review_result_ref;
    // Existing facts rows can carry a string, the older { value, reason }
    // shape, or { ref, sha256 }. Accept all without treating an object as a path.
    let ref = null, expectedSha = null;
    if (typeof rawReviewRef === "string") ref = rawReviewRef;
    else if (rawReviewRef && typeof rawReviewRef === "object" && !Array.isArray(rawReviewRef)) {
      ref = typeof rawReviewRef.value === "string" ? rawReviewRef.value : typeof rawReviewRef.ref === "string" ? rawReviewRef.ref : null;
      if (typeof rawReviewRef.sha256 === "string") expectedSha = rawReviewRef.sha256;
    }
    const sourceRefs = ["tools/cli/stage-runtime.mjs#thinQuality", ref];
    const stage = text(input.stage) ? input.stage : "make-decision";
    const taskId = (() => {
      try { const manifest = JSON.parse(readFileSync(join(resolve(input.taskPath), "task.json"), "utf8")); return text(manifest?.task_id) ? manifest.task_id : null; }
      catch { return text(input.taskPath) ? basename(resolve(input.taskPath)) : null; }
    })();
    let result = "unknown", coverage = "uncovered", gaps = [];
    let record = null, readFailure = null, bytes = null;
    if (text(input.taskPath) && text(ref) && ref.startsWith("quality/reviews/") && !ref.includes("..")) {
      try { bytes = readFileSync(join(resolve(input.taskPath), ref)); }
      catch (error) { readFailure = error.code === "ENOENT" ? "missing" : "unreadable"; }
    } else if (text(ref)) readFailure = "invalid";
    if (quality === null) gaps = [{ code: "LIGHT_REVIEW_READER_UNAVAILABLE", message: "未取得既有审查质量读法；不显示为已验", owner: ROUTE_OWNERS.review, recovery_condition: "由既有 thinQuality 读法读取当前 row 后重读。" }];
    else if (quality.review_origin === "not_run") gaps = [{ code: "REVIEW_NOT_RUN", message: "当前 row 的 review_origin=not_run；既有审查事实未运行", owner: ROUTE_OWNERS.review, recovery_condition: "按既有独立审查入口产出审查事实后重读。" }];
    else if (quality.review_origin === "unavailable") { result = "unavailable"; gaps = [{ code: "REVIEW_UNAVAILABLE", message: "既有审查来源不可用", owner: ROUTE_OWNERS.review, recovery_condition: "恢复既有审查来源后重读；不可用不是通过。" }]; }
    else if (!text(ref)) gaps = [{ code: "REVIEW_FACT_MISSING", message: "审查已运行但缺可打开的质量原件引用", owner: ROUTE_OWNERS.review, recovery_condition: "补齐既有审查原件引用后重读。" }];
    else if (readFailure === "missing") gaps = [{ code: "REVIEW_FACT_MISSING", message: `既有审查原件读不到：${ref}`, owner: ROUTE_OWNERS.review, recovery_condition: "恢复既有审查原件可读性后重读。" }];
    else if (readFailure) { result = "unavailable"; gaps = [{ code: "REVIEW_FACT_UNREADABLE", message: `既有审查原件不可读：${ref}`, owner: ROUTE_OWNERS.review, recovery_condition: "恢复既有审查原件可读性后重读。" }]; }
    else {
      if (expectedSha && sha256(bytes) !== expectedSha) {
        result = "missing"; coverage = "covered";
        gaps = [{ code: "REVIEW_FACT_SHA_MISMATCH", message: `既有审查原件字节与引用 sha256 不符（替换引用）：${ref}`, owner: ROUTE_OWNERS.review, recovery_condition: "重新取得原审查原件或按真实 sha256 重读；不把替换件当审查事实。" }];
      } else {
        try { record = JSON.parse(bytes.toString("utf8")); } catch { record = null; }
        const lightImplementation = stage === "make-decision" && record?.stage === "build-code"
          && record?.review_scope === "phase" && record?.subject_kind === "phase"
          && (record?.review_kind ?? null) === null;
        const invalid = !record ? "不是可解析 JSON"
          : record.version !== "wh-review-result.v1" ? `version 不是 wh-review-result.v1（${record.version ?? "缺"}）`
            : record.authoritative !== false ? "authoritative 不是 false"
              : !taskId || record.task_id !== taskId ? `task_id 不是当前任务（${record.task_id ?? "缺"}）`
                : record.stage !== stage && !lightImplementation ? `stage 不是 ${stage}（${record.stage ?? "缺"}）`
                  : record.review_scope !== "phase" ? `review_scope 不是 phase（${record.review_scope ?? "缺"}；方向/文档审查不适用）`
                    : record.subject_kind !== "phase" ? `subject_kind 不是 phase（${record.subject_kind ?? "缺"}）`
                      : record.surface !== "code" ? `surface 不是 code（${record.surface ?? "缺"}；不是代码审查面）` : null;
        if (invalid) {
          result = "missing"; coverage = "covered";
          gaps = [{ code: "REVIEW_FACT_INVALID", message: `既有审查原件身份/版本/审查面校验失败：${invalid}；ref=${ref}`, owner: ROUTE_OWNERS.review, recovery_condition: "按既有独立审查入口产出当前任务适用代码审查原件后重读；不把方向审或替换件当审查完成。" }];
        } else if (record.status === "available") { result = "complete"; coverage = "covered"; }
        else if (["available-with-failures", "incomplete"].includes(record.status)) { result = "partial"; coverage = "covered"; gaps = [{ code: "REVIEW_FACT_PARTIAL", message: `既有审查记录含失败/未覆盖来源：status=${record.status}`, owner: ROUTE_OWNERS.review, recovery_condition: "补齐失败/未覆盖来源或重跑该审查后重读；只显示事实，不证明行为通过。" }]; }
        else if (record.status === "unavailable") { result = "unavailable"; gaps = [{ code: "REVIEW_UNAVAILABLE", message: "既有审查记录 status=unavailable", owner: ROUTE_OWNERS.review, recovery_condition: "恢复既有审查来源后重读。" }]; }
        else gaps = [{ code: "REVIEW_FACT_UNKNOWN", message: `既有审查记录 status=${record?.status ?? "unknown"}；不能判为已验`, owner: ROUTE_OWNERS.review, recovery_condition: "核对既有审查记录后重读。" }];
      }
    }
    items.push(routeItem({
      id: "L-03", title: "适用独立审查事实", result, coverage, source_refs: sourceRefs, gaps,
      evidence_dimensions: { identity: record ? { task_id: record.task_id ?? null, stage: record.stage ?? null, ref, sha256: expectedSha } : null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
      action: routeAction({ actor: ROUTE_OWNERS.review, object: "L-03 适用独立审查事实", source_ref: firstOpenRef(sourceRefs, "tools/cli/stage-runtime.mjs#thinQuality"), recovery_condition: gaps[0]?.recovery_condition ?? null }),
    }));
  }
  // L-04: actual close/confirmation/authorization originals from the plain reader.
  {
    const originals = input.originals;
    const planRef = text(input.planRef) ? input.planRef : null;
    const rawOperations = Array.isArray(input.operations) ? [...new Set(input.operations.filter(text))] : [];
    const rows = originals?.confirmations ?? [];
    const sourceRefs = ["core/task-close.mjs#readActionAuthorization", "quality/evidence/human-confirmations/", "quality/evidence/git-authorizations/", ...rows.map((row) => row?.ref), ...(originals?.authorizations ?? []).map((row) => row?.ref), planRef];
    let result = "unknown", coverage = "uncovered", gaps = [];
    // Reader failure is not "no applicable authorization": only a successful
    // read that really has no plan/authorization may be not_applicable.
    const readerOk = Boolean(originals) && typeof originals === "object"
      && Array.isArray(originals.confirmations) && Array.isArray(originals.authorizations) && Array.isArray(originals.unreadable);
    if (!readerOk) gaps = [{ code: "CONFIRMATION_READER_UNAVAILABLE", message: "未取得既有确认/授权原件读法（reader 不可用或缺结果）；不能把读取失败当作无需授权", owner: ROUTE_OWNERS.close, recovery_condition: "由既有 readActionAuthorization 成功读取原件后重读。" }];
    else if (originals.plan_read?.status === "failed") { result = "unavailable"; coverage = "uncovered"; gaps = [{ code: originals.plan_read.code ?? "AUTHORIZATION_PLAN_UNAVAILABLE", message: `当前 close plan 读取或校验失败：${originals.plan_read.reason ?? "unknown"}（ref=${originals.plan_read.ref ?? planRef}）`, owner: "关闭 owner/plan 原件 owner", recovery_condition: "修复 plan 原件或读取后重读；不自动授权。" }]; }
    else if ((originals.unreadable ?? []).length) { result = "unavailable"; gaps = [{ code: "AUTHORIZATION_UNREADABLE", message: `既有确认/授权原件读不到：${originals.unreadable.map((row) => row?.ref ?? "unknown").join(", ")}`, owner: ROUTE_OWNERS.close, recovery_condition: "恢复既有确认/授权原件可读性后重读；读不到不是已授权。" }]; }
    else if (!planRef && (originals.authorizations ?? []).length === 0) { result = "not_applicable"; coverage = "not_applicable"; }
    else if (!planRef) gaps = [{ code: "CONFIRMATION_PLAN_MISSING", message: "存在既有授权原件但没有当前 close plan；不能证明收口范围", owner: ROUTE_OWNERS.close, recovery_condition: "先按原入口取得该任务的 close plan 后重读。" }];
    else {
      // A close confirmation must cover this exact plan; any ordinary
      // make-decision confirmation with unrelated materials is not an
      // authorization for a close.
      const confirmed = rows.filter((row) => row?.decision === "confirmed" && text(row?.reply) && row?.covers_plan === true && Array.isArray(row?.material_refs) && row.material_refs.includes(planRef));
      // A rejected confirmation only belongs to the current item when it
      // references this same plan; older/other-plan rejections stay history.
      const rejected = rows.filter((row) => row?.decision === "rejected" && Array.isArray(row?.material_refs) && row.material_refs.includes(planRef));
      const confirmationFailures = (Array.isArray(originals.failures) ? originals.failures : []).filter((failure) => failure && failure.kind === "confirmation" && text(failure.code));
      if (!confirmed.length) {
        result = "missing"; coverage = "covered";
        gaps = confirmationFailures.length
          ? confirmationFailures.slice(0, 8).map((failure) => ({ code: failure.code, message: `既有确认原件未覆盖当前 plan：${failure.reason ?? failure.code}（ref=${failure.ref ?? "unknown"}）`, owner: ROUTE_OWNERS.close, recovery_condition: "按既有入口恢复/重做该确认原件后重读；不自动确认。" }))
          : [{ code: "CONFIRMATION_MISSING", message: rejected.length ? "既有确认原件被拒绝；当前 plan 缺有效确认" : "缺该路线收口需要的既有确认原件", owner: ROUTE_OWNERS.close, recovery_condition: "按既有入口记录对该计划的 confirmed 答复后重读；不自动确认。" }];
      }
      else if (rejected.length) { result = "partial"; coverage = "covered"; gaps = [{ code: "CONFIRMATION_MISSING", message: `${rejected.length} 份当前 plan 的确认原件被拒绝；部分原件未覆盖`, owner: ROUTE_OWNERS.close, recovery_condition: "按既有入口重新取得未覆盖部分的确认答复后重读。" }]; }
      else if (!rawOperations.length) gaps = [{ code: "AUTHORIZATION_SCOPE_UNKNOWN", message: "存在 close plan 但没有既有动作范围；不能证明授权覆盖", owner: ROUTE_OWNERS.close, recovery_condition: "由既有 close plan 读出动作范围后重读。" }];
      else {
        const confirmationRefs = new Set(confirmed.map((row) => row?.ref).filter(text));
        const grants = (originals.authorizations ?? []).filter((row) => confirmationRefs.has(row?.confirmation_ref));
        // One authorization owner: reuse the same pure judge as the projection's
        // physical/route actions for the WHOLE action set of one confirmation
        // (push-task stays distinct from target push). L-04 only maps the
        // judge's outcome to the item result and gaps, so item and action
        // cannot disagree about a partially-confirmed group.
        const actionTemplate = { kind: "external", actor: ROUTE_OWNERS.close, object: "L-04 实际收口/确认授权原件", source_ref: planRef, recovery_condition: "按既有入口完成确认/授权后重读。", required: true };
        const judged = resolveActionAuthorization(actionTemplate, { ...originals, plan_ref: planRef, operations: rawOperations });
        if (judged.state !== "allowed") {
          result = grants.length ? "partial" : "missing"; coverage = "covered";
          const seenGap = new Set();
          gaps = judged.gaps.filter((gap) => { const key = `${gap?.code ?? ""}\0${gap?.message ?? ""}`; if (seenGap.has(key)) return false; seenGap.add(key); return true; });
        } else { result = "complete"; coverage = "covered"; }
      }
    }
    const external = result !== "not_applicable";
    items.push(routeItem({
      id: "L-04", title: "实际收口/确认授权原件", result, coverage, source_refs: sourceRefs, gaps,
      evidence_dimensions: { identity: planRef ? { plan_ref: planRef } : null, location: null, time: null, input: rawOperations.length ? { operations: rawOperations } : null, output: null, real_user_action: null, concurrency: null },
      action: routeAction({ actor: ROUTE_OWNERS.close, object: "L-04 实际收口/确认授权原件", source_ref: planRef ?? "quality/evidence/human-confirmations/", kind: external ? "external" : "read", required: external, recovery_condition: gaps[0]?.recovery_condition ?? "按既有入口完成确认/授权后重读。" }),
    }));
  }
  // L-05: no existing light handoff/readback producer.
  items.push(routeItem({
    id: "L-05", title: "轻档交接与接手读回", result: "unknown", coverage: "uncovered",
    source_refs: [ROUTE_STEP_REPORT_REF, "quality/evidence/handoff/"],
    gaps: [{ code: "LIGHT_HANDOFF_UNCOVERED", message: "轻档真实交接与接手读回没有既有生产 reader（readCloseoutConsumers 固定 build-code 入口）", owner: "stage-handoff/answer-as-page owner 与轻档路线 owner", recovery_condition: "真实轻档交接/接手读回原件落盘后重读。" }],
    evidence_dimensions: { identity: null, location: null, time: null, input: null, output: null, real_user_action: null, concurrency: null },
    action: routeAction({ actor: "stage-handoff/answer-as-page owner 与轻档路线 owner", object: "L-05 轻档交接与接手读回", source_ref: "quality/evidence/handoff/", recovery_condition: "真实轻档交接/接手读回原件落盘后重读。" }),
  }));
  return items;
}

export function aggregateRouteState({ route = null, items = [], actions = [], gaps = [] } = {}) {
  if (route === "complex" && (gaps ?? []).some((gap) => gap?.code === "COMPLEX_NOT_IN_BUILD_CODE")) return "in_progress";
  if ((items ?? []).some((item) => item?.result === "blocked")) return "blocked";
  const requiredExternal = (actions ?? []).filter((action) => action && action.required !== false && action.kind === "external" && action.state === "waiting");
  if (requiredExternal.length) return "blocked";
  const applicable = (items ?? []).filter((item) => item?.result !== "not_applicable");
  if (applicable.length && applicable.every((item) => item.result === "complete") && (gaps ?? []).length === 0) return "complete";
  if (applicable.some((item) => item.result === "complete" || item.result === "partial")
    || (actions ?? []).some((action) => action && action.required !== false && action.kind === "external" && action.state === "allowed")) return "partial";
  return "unknown";
}

export function readRouteCompletion(input = {}) {
  const classification = input.route
    ? { route: input.route, subroute: input.subroute ?? input.route, stage: input.stage ?? null, gaps: Array.isArray(input.gaps) ? [...input.gaps] : [] }
    : classifyRoute({ taskType: input.taskType, declaredLevel: input.declaredLevel, stage: input.stage });
  const route = classification.route;
  const base = {
    schema_version: "route-state.v1",
    producer: "readRouteCompletion",
    route,
    subroute: classification.subroute,
    stage: classification.stage ?? input.stage ?? null,
    stage_source: "status --stage",
    state: "unknown",
    items: [],
    gaps: [...(classification.gaps ?? []), t002ContractGap()],
    actions: [],
    source_refs: [
      "runtime/task/delivery-claims.mjs#readRouteCompletion",
      "runtime/stage/stage-content-contracts.mjs#readTaskTypeFromDecisionLog",
      "tools/cli/stage-runtime.mjs#declaredLevel",
    ],
  };
  if (route === "unknown") return base;
  if (route === "complex") {
    base.state = aggregateRouteState({ route, items: [], actions: [], gaps: base.gaps });
    return base;
  }
  const repoRoot = text(input.repoRoot) ? input.repoRoot : ROUTE_WORKFLOW_ROOT;
  const shared = { judged: input.planningSteps ?? null, configOk: null, configError: null, readerError: null };
  if (route === "planning") {
    try {
      const config = planningGateConfig({ repoRoot });
      shared.configOk = config.ok;
      shared.configError = config.ok ? null : config.error;
    } catch (error) { shared.configOk = false; shared.configError = error.message; }
    if (!shared.judged && text(input.taskPath)) {
      try { shared.judged = judgePlanningSteps({ taskPath: input.taskPath, materialRoot: input.materialRoot ?? null, repoRoot }); }
      catch (error) { shared.readerError = error.message; }
    }
  }
  const items = route === "planning" ? planningItems(input, classification, shared) : lightItems(input, classification, shared);
  // Route actions share the same portable ref shape as source_refs: an action
  // source_ref under the task root becomes task-relative; a host path outside
  // the task root is filtered to null with a named gap (never a fake path).
  const publicItems = items.map((item) => {
    const before = item.action;
    const action = before ? portableActionSourceRef(before, input.taskPath) : before;
    const addedGaps = action !== before ? (action.gaps ?? []).slice((before?.gaps ?? []).length) : [];
    return {
      ...item,
      source_refs: publicSourceRefs(item.source_refs, input.taskPath),
      action,
      ...(addedGaps.length ? { gaps: [...(item.gaps ?? []), ...addedGaps] } : {}),
    };
  });
  const actions = publicItems.map((item) => item.action);
  const deduped = [];
  const seen = new Set();
  for (const gap of [...base.gaps, ...publicItems.flatMap((item) => item.gaps ?? [])]) {
    const key = `${gap?.code ?? ""}\0${gap?.message ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(gapsText(gap));
  }
  return {
    ...base,
    state: aggregateRouteState({ route, items: publicItems, actions, gaps: deduped }),
    items: publicItems,
    gaps: deduped,
    actions,
    source_refs: publicSourceRefs([...base.source_refs, ...publicItems.flatMap((item) => item.source_refs ?? [])], input.taskPath),
  };
}

/**
 * Read-face source refs must be portable, openable original references or
 * reader symbol refs: task-root absolute paths become task-relative, directory
 * refs (not originals) and host paths outside this task are filtered out.
 * Display owners (P3) may still filter further; this is the P1-side shape.
 */
export function publicSourceRefs(refs = [], taskPath = null) {
  const out = [];
  for (const ref of Array.isArray(refs) ? refs : []) {
    if (!text(ref)) continue;
    const normalized = portableSourceRef(ref, taskPath);
    if (normalized) out.push(normalized);
  }
  return [...new Set(out)];
}
