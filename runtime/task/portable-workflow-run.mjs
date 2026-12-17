import { constants, closeSync, fstatSync, lstatSync, openSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

// Generic read-only step-manifest and outcome validation (formerly the
// build-prd portable workflow writer). The build-prd workflow is retired; this
// module now serves only current-stage final-chain validation and historical
// original reads. No active module writes a portable workflow outcome here.
const STEP_STATUSES = new Set(["completed", "in-progress", "failed", "unverified", "blocked", "abandoned", "unavailable", "incomplete"]);

function requireWorkflow(workflow) {
  if (typeof workflow !== "string" || !/^[a-z][a-z0-9-]*$/.test(workflow)) throw new TypeError("portable workflow namespace is invalid");
  return workflow;
}
function stepResultPattern(workflow) {
  return new RegExp(`^quality/evidence/portable-workflow-outcomes/${workflow}/[A-Za-z0-9][A-Za-z0-9._-]*\\.json$`);
}
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requirePortableSteps(value, workflow) {
  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    throw new Error(`portable ${workflow} steps manifest is invalid`);
  }
  const seenIds = new Set();
  const seenSlugs = new Set();
  for (const [index, step] of value.steps.entries()) {
    if (!isPlainObject(step)
        || !Number.isSafeInteger(step.step_id) || step.step_id !== index + 1 || seenIds.has(step.step_id)
        || typeof step.step_slug !== "string" || !step.step_slug.trim() || seenSlugs.has(step.step_slug)
        || typeof step.observable_result !== "string" || !step.observable_result.trim()) {
      throw new Error(`portable ${workflow} step ${index + 1} is invalid`);
    }
    seenIds.add(step.step_id);
    seenSlugs.add(step.step_slug);
  }
  return Object.freeze({ ...value, steps: Object.freeze(value.steps.map((step) => Object.freeze({ ...step }))) });
}

function requirePortableRouteTable(value, workflow) {
  const flowEntries = Object.entries(value.flows);
  if (!flowEntries.length || flowEntries.some(([level, flow]) => !/^[a-z][a-z0-9-]*$/.test(level) || !isPlainObject(flow)
      || typeof flow.skill !== "string" || !flow.skill.trim() || typeof flow.steps !== "string" || !flow.steps.trim())) {
    throw new Error(`portable ${workflow} route table flows are invalid`);
  }
  if (value.common_steps !== undefined && (!Array.isArray(value.common_steps) || !value.common_steps.length)) {
    throw new Error(`portable ${workflow} route table common_steps is invalid`);
  }
  const flows = Object.fromEntries(flowEntries.map(([level, flow]) => [level, Object.freeze({ ...flow })]));
  return Object.freeze({
    ...value,
    steps: Object.freeze([]),
    flows: Object.freeze(flows),
    ...(value.common_steps ? { common_steps: Object.freeze(value.common_steps.map((step) => Object.freeze({ ...step }))) } : {}),
  });
}

function requirePortableManifest(value, workflow) {
  if (!isPlainObject(value) || value.schema_version !== "2.0.0" || value.stage_slug !== workflow) {
    throw new Error(`portable ${workflow} steps manifest is invalid`);
  }
  const isRouteTable = !Object.prototype.hasOwnProperty.call(value, "steps") && isPlainObject(value.flows) && Object.keys(value.flows).length > 0;
  return isRouteTable ? requirePortableRouteTable(value, workflow) : requirePortableSteps(value, workflow);
}

function readPortableManifestFile({ worktreeRoot, workflow, source, read = readFileSync }) {
  const path = resolve(worktreeRoot, source);
  if (!path.startsWith(`${resolve(worktreeRoot)}/`)) throw new Error("portable workflow manifest escapes worktree");
  let value;
  try { value = JSON.parse(read(path, "utf8")); }
  catch (error) { throw new Error(`portable ${workflow} steps manifest is unreadable: ${error.message}`); }
  return requirePortableManifest(value, workflow);
}

export function loadPortableWorkflowManifest({ worktreeRoot, workflow, read = readFileSync } = {}) {
  requireWorkflow(workflow);
  if (typeof worktreeRoot !== "string" || !isAbsolute(worktreeRoot)) throw new TypeError("portable workflow worktreeRoot must be absolute");
  return readPortableManifestFile({ worktreeRoot, workflow, source: join("workflows", workflow, "steps.json"), read });
}

export function loadPortableWorkflowFlow({ worktreeRoot, workflow, level, read = readFileSync } = {}) {
  const root = loadPortableWorkflowManifest({ worktreeRoot, workflow, read });
  const flow = typeof level === "string" ? root.flows?.[level] : undefined;
  const source = isPlainObject(flow) ? flow.steps : flow;
  if (typeof source !== "string" || !source.startsWith(`workflows/${workflow}/flows/${level}/`) || source.includes("..")) {
    throw new Error(`portable ${workflow} flow ${String(level)} is unavailable or outside the declared flow`);
  }
  return readPortableManifestFile({ worktreeRoot, workflow, source, read });
}

function readOriginal(path) {
  const absolute=resolve(path);let cursor="/";
  for(const part of absolute.split("/").filter(Boolean)){cursor=join(cursor,part);const st=lstatSync(cursor);if(st.isSymbolicLink()||realpathSync(cursor)!==cursor)throw new Error("portable record path alias");}
  const named=lstatSync(absolute);if(!named.isFile()||named.nlink!==1)throw new Error("portable record must be single-link regular file");
  const fd=openSync(absolute,constants.O_RDONLY|constants.O_NOFOLLOW);
  try{const opened=fstatSync(fd);if(opened.dev!==named.dev||opened.ino!==named.ino)throw new Error("portable record changed");return readFileSync(fd,"utf8");}finally{closeSync(fd);}
}

export function validateStepResultEvidence(task, result, taskId, step, { workflow, verifyEvidence } = {}) {
  requireWorkflow(workflow);
  const ref = result.result_ref;
  const injected = workflow === "final-chain" && typeof verifyEvidence === "function";
  const safeOriginal = typeof ref === "string" && !isAbsolute(ref) && !ref.includes("\0") && !ref.includes("\\")
    && !ref.split("/").some(part => part === ".." || part === "." || part === "")
    && (/^quality\/(?:tests|reviews|evidence)\//.test(ref) || /^(?:decision-log|spec)\.md$/.test(ref) || /^(?:phases|raw-requirements)\//.test(ref))
    && (!ref.startsWith("quality/evidence/portable-workflow-outcomes/") || stepResultPattern(workflow).test(ref));
  if (!stepResultPattern(workflow).test(ref) && !(injected && safeOriginal)) return `portable workflow step result_ref is outside the canonical outcome namespace for ${step.step_slug}`;
  if (injected) {
    if (typeof verifyEvidence !== "function") throw new TypeError("portable workflow verifyEvidence must be a function");
    const error = verifyEvidence(task, result, taskId, step, { workflow });
    if (error !== null && (typeof error !== "string" || !error.trim())) throw new TypeError("portable workflow verifier must return null or a concrete error");
    return error;
  }
  let raw;
  try { raw = readOriginal(join(task.taskPath, result.result_ref)); }
  catch (error) { return `portable workflow step result evidence is unavailable for ${step.step_slug}: ${error.message}`; }
  let value;
  try { value = JSON.parse(raw); }
  catch { return `portable workflow step result evidence is not JSON for ${step.step_slug}`; }
  if (!value || typeof value !== "object" || Array.isArray(value)
      || value.task_id !== taskId || value.workflow !== workflow || !Array.isArray(value.step_results)) {
    return `portable workflow step result evidence is not bound to ${step.step_slug}`;
  }
  const attestations = value.step_results.filter((item) => item && typeof item === "object" && !Array.isArray(item)
    && item.step_id === step.step_id && item.step_slug === step.step_slug);
  if (attestations.length !== 1) return `portable workflow step result evidence must attest ${step.step_slug} exactly once`;
  return attestations[0].status === result.status
    ? null
    : `portable workflow step result evidence does not attest ${step.step_slug} as ${result.status}`;
}

export function validateStepResults(input, taskId, steps, task, { workflow, verifyEvidence } = {}) {
  requireWorkflow(workflow);
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "portable workflow input is invalid" };
  if (input.task_id !== taskId) return { error: "portable workflow input task_id is invalid" };
  if (input.workflow !== workflow) return { error: "portable workflow input workflow is invalid" };
  if (!Array.isArray(input.step_results)) return { error: "portable workflow input step_results is invalid" };
  const byId = new Map();
  for (const value of input.step_results) {
    if (!value || typeof value !== "object" || Array.isArray(value)
        || !Number.isSafeInteger(value.step_id) || byId.has(value.step_id)) return { error: "portable workflow step result is invalid" };
    byId.set(value.step_id, value);
  }
  const normalized = [];
  for (const step of steps) {
    const result = byId.get(step.step_id);
    if (!result) return { missingStep: step.step_slug, refs: normalized.map(({ result_ref }) => result_ref) };
    if (result.task_id !== taskId || result.workflow !== workflow || result.step_slug !== step.step_slug
        || !STEP_STATUSES.has(result.status) || typeof result.result_ref !== "string") {
      return { error: `portable workflow step result is invalid for ${step.step_slug}`, failedStep: step.step_slug, refs: normalized.map(({ result_ref }) => result_ref) };
    }
    if (result.status === "blocked" && (typeof result.dependency !== "string" || !result.dependency.trim()
        || typeof result.unblock_condition !== "string" || !result.unblock_condition.trim())) {
      return { error: `portable workflow blocked step is missing dependency facts: ${step.step_slug}`, failedStep: step.step_slug, refs: normalized.map(({ result_ref }) => result_ref) };
    }
    const evidenceError = validateStepResultEvidence(task, result, taskId, step, { workflow, verifyEvidence });
    if (evidenceError !== null) {
      return { error: evidenceError, failedStep: step.step_slug, refs: normalized.map(({ result_ref }) => result_ref) };
    }
    normalized.push(result);
  }
  if (byId.size !== steps.length) return { error: "portable workflow step_results contain an unknown step", refs: normalized.map(({ result_ref }) => result_ref) };
  return { results: normalized, refs: normalized.map(({ result_ref }) => result_ref) };
}

export function stateForStepResults(results) {
  const first = results.find(({ status }) => status !== "completed");
  if (!first) return { state: "succeeded", failedStep: null, reason: "all supplied portable step outcomes are completed" };
  if (first.status === "in-progress") return { state: "in-progress", failedStep: first.step_slug, reason: `portable step is in progress: ${first.step_slug}` };
  if (first.status === "unverified") return { state: "unverified", failedStep: first.step_slug, reason: `portable step requires verification: ${first.step_slug}` };
  if (first.status === "blocked") return { state: "blocked", failedStep: first.step_slug, reason: `portable step waits for ${first.dependency}: ${first.unblock_condition}` };
  if (first.status === "abandoned") return { state: "abandoned", failedStep: first.step_slug, reason: `portable workflow was abandoned at ${first.step_slug}` };
  return { state: "failed", failedStep: first.step_slug, reason: `portable step did not complete: ${first.step_slug} (${first.status})` };
}
