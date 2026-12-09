import { STAGE, RETIRED_STAGE_VERIFY_CODE } from "../runtime/stage/stage-registry.mjs";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { setImmediate as yieldToEvents } from "node:timers/promises";
import { inspectWorkspace, assertCleanTarget } from "../runtime/interface/workspace-check.mjs";
import { withLock } from "../runtime/interface/record-lock.mjs";
import { appendRecord } from "../runtime/interface/safe-write.mjs";
import { recordConfirmation } from "../runtime/interface/human-confirm.mjs";
import { readTaskFacts } from "../runtime/task/task-store.mjs";
import { openTask } from "../runtime/task/task-handle.mjs";
import { createTaskWorktreeRemoval, inspectWorktreeCleanup } from "../runtime/task/workspace.mjs";
import { derivePhysicalDeliveryStatus } from "../runtime/stage/current-close-projection.mjs";
import { deliveryCommit, readDeliveryClaims } from "../runtime/task/delivery-claims.mjs";
import { readTaskTypeFromDecisionLog } from "../runtime/stage/stage-content-contracts.mjs";

const OPERATIONS = new Set(["commit", "merge", "archive", "push", "cleanup", "pr"]);
const AUTH = fileURLToPath(new URL("../runtime/interface/git-authorize.mjs", import.meta.url));
const SIDECARS = ["quality/", "evidence/", ".multica/", "qa-artifacts/"];
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
// The four gap classes are a closed set owned by the gap-triage contract: 设计／
// 实现／验收标准／资源. The close gate below judges only membership; owner,
// action and evidence stay human-read in the report, and an `incomplete` gap
// that carries a class is explicitly allowed through.
const GAP_CLASSES = new Set(["设计", "实现", "验收标准", "资源"]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function failure(code, message) { return Object.assign(new Error(message), { code }); }
function gitEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  env.GIT_OPTIONAL_LOCKS = "0";
  return env;
}
function git(root, argv, { optional = false } = {}) {
  const result = spawnSync("git", argv, { cwd: root, env: gitEnv(), encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0 && !optional) throw failure("GIT_COMMAND_FAILED", `git ${argv.join(" ")} failed: ${result.stderr}`);
  return optional ? result : result.stdout.trimEnd();
}
function safeRelative(value, label) {
  if (typeof value !== "string" || !value || isAbsolute(value) || value.includes("\0") || value.split(/[\\/]/).some((p) => p === ".." || p === "")) throw failure("UNSAFE_PATH", `${label} must be a relative path`);
  return value;
}
function realDirectory(path) {
  const absolute = resolve(path); let cursor = sep;
  for (const part of absolute.slice(1).split(sep)) {
    cursor = join(cursor, part);
    const stat = lstatSync(cursor);
    if (!stat.isDirectory() || stat.isSymbolicLink() || realpathSync(cursor) !== cursor) throw failure("PATH_ALIAS", `not a canonical real directory: ${cursor}`);
  }
  return absolute;
}
function readFile(root, rel) {
  safeRelative(rel, "file"); const path = join(root, rel); let cursor = root;
  for (const part of rel.split(/[\\/]/)) {
    cursor = join(cursor, part);
    if (lstatSync(cursor).isSymbolicLink() || realpathSync(cursor) !== cursor) throw failure("PATH_ALIAS", `aliased file path: ${cursor}`);
  }
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.nlink !== 1) throw failure("UNSAFE_FILE", `a singly linked regular file is required: ${path}`);
  return readFileSync(path);
}
function closeEvidencePath(taskDir) {
  return realDirectory(join(realDirectory(taskDir), "quality", "evidence", "close"));
}
function assertPostWriter(taskDir) {
  const directory = realDirectory(taskDir);
  const pathIdentity = directory.split(sep).slice(-4);
  const task = openTask(directory, { projectName: pathIdentity[1], taskId: pathIdentity[3] });
  if (task.manifest.activation_cohort !== "post") throw failure("TASK_HISTORY_READ_ONLY", "pre/history or unknown task metadata is read-only");
}
function evidenceDirectory(taskDir) {
  let cursor = realDirectory(taskDir);
  for (const part of ["quality", "evidence", "close"]) {
    cursor = join(cursor, part);
    if (!existsSync(cursor)) mkdirSync(cursor);
    realDirectory(cursor);
  }
  return cursor;
}
function authorizationDirectory(taskDir) {
  let cursor = realDirectory(taskDir);
  for (const part of ["quality", "evidence", "git-authorizations"]) {
    cursor = join(cursor, part); if (!existsSync(cursor)) mkdirSync(cursor); realDirectory(cursor);
  }
  return cursor;
}
function context(taskDir, { worktreeRequired = true, targetBranch = "main" } = {}) {
  const directory = realDirectory(taskDir);
  const manifest = JSON.parse(readFile(directory, "task.json"));
  if (!manifest || typeof manifest !== "object" || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(manifest.task_id ?? "") || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(manifest.project_name ?? "")) throw failure("TASK_IDENTITY_INVALID", "task.json identity is invalid");
  if (directory.split(sep).slice(-4).join("/") !== `Projects/${manifest.project_name}/tasks/${manifest.task_id}`) throw failure("TASK_PATH_MISMATCH", "task directory does not match task.json identity");
  const declaredRoot = realDirectory(manifest.target_repo_root);
  if (git(declaredRoot, ["rev-parse", "--show-toplevel"]) !== declaredRoot) throw failure("TARGET_ROOT_INVALID", "declared repository must be a Git toplevel");
  const common = realpathSync(resolve(declaredRoot, git(declaredRoot, ["rev-parse", "--git-common-dir"])));
  const registrations = git(declaredRoot, ["worktree", "list", "--porcelain", "-z"]).split("\0\0").map((block) => Object.fromEntries(block.split("\0").filter(Boolean).map((line) => [line.slice(0, line.indexOf(" ")), line.slice(line.indexOf(" ") + 1)])));
  const targets = registrations.filter((entry) => entry.branch === `refs/heads/${targetBranch}`);
  if (targets.length !== 1) throw failure("TARGET_CHECKOUT_UNAVAILABLE", "the requested target branch must have exactly one registered checkout");
  const root = realDirectory(targets[0].worktree);
  if (git(root, ["rev-parse", "--show-toplevel"]) !== root || realpathSync(resolve(root, git(root, ["rev-parse", "--git-common-dir"]))) !== common || git(root, ["branch", "--show-current"]) !== targetBranch) throw failure("TARGET_IDENTITY", "target checkout/common directory/branch differs from registration");
  const explicit = manifest.workspace_mode === "existing";
  const branch = `task/${manifest.project_name}/${manifest.task_id}`;
  const worktree = explicit ? resolve(manifest.workspace_root) : resolve(dirname(root), `${basename(root)}-${manifest.task_id}`);
  if (worktreeRequired || existsSync(worktree)) {
    if (!registrations.some((entry) => entry.worktree === worktree && (explicit || entry.branch === `refs/heads/${branch}`))) throw failure("WORKTREE_NOT_REGISTERED", "task worktree is not registered at its declared or deterministic owned path");
    realDirectory(worktree);
    if (git(worktree, ["rev-parse", "--show-toplevel"]) !== worktree || realpathSync(resolve(worktree, git(worktree, ["rev-parse", "--git-common-dir"]))) !== common) throw failure("WORKTREE_ROOT_INVALID", "task worktree must share the authenticated Git common directory");
    if (!explicit && git(worktree, ["branch", "--show-current"]) !== branch) throw failure("WORKTREE_BRANCH_MISMATCH", "task branch does not match task.json");
  }
  const facts = readTaskFacts(directory);
  return { taskDir: directory, manifest, root, worktree, explicit, facts };
}
function contextForPlan(taskDir, planRef) {
  const dir = realDirectory(taskDir), base = closeEvidencePath(dir), path = resolve(planRef);
  if (dirname(path) !== base || !/^\d{4}-\d{2}-\d{2}-\d{3}-close-plan\.json$/.test(basename(path))) throw failure("CLOSE_PLAN_REFERENCE", "an explicit task-owned ordinary plan reference is required");
  const preview = JSON.parse(readFile(base, basename(path)));
  return context(dir, { worktreeRequired: false, targetBranch: preview.target_branch });
}
function actionFacts(c, planRef) {
  const base = closeEvidencePath(c.taskDir);
  return readdirSync(base).filter(name => /^\d{4}-\d{2}-\d{2}-\d{3}-close-action\.json$/.test(name)).sort().map(name => JSON.parse(readFile(base,name))).filter(row => row.plan_ref === planRef);
}
// The recorded declared-step gap, read back from the one close evidence
// original the execution gate wrote. A plan without that original has no
// recorded gap; the reader never re-judges the steps itself.
function stepEvidenceReceipt(c, planRef) {
  const base = closeEvidencePath(c.taskDir);
  return readdirSync(base).filter(name => /^\d{4}-\d{2}-\d{2}-\d{3}-close-steps\.json$/.test(name)).sort()
    .map(name => ({ row: JSON.parse(readFile(base, name)), path: join(base, name) }))
    .filter(entry => entry.row.plan_ref === planRef).at(-1) ?? null;
}
const GRAPH_DIRECTORY = "graphify-out";
const GRAPH_UPDATE_COMMAND = ["update", ".", "--no-cluster"];
const GRAPH_RECEIPT = /^\d{4}-\d{2}-\d{2}-\d{3}-close-graph\.json$/;
function graphReceipts(c, planRef) {
  const base = closeEvidencePath(c.taskDir);
  return readdirSync(base).filter(name => GRAPH_RECEIPT.test(name)).sort()
    .map(name => ({ row: JSON.parse(readFile(base, name)), path: join(base, name) }))
    .filter(entry => entry.row.plan_ref === planRef);
}
// The two pushes are separate native actions under one confirmed plan. Their
// immutability lives in the consumed grants; read the original grant rather
// than inventing a second receipt shape.
function pushReceipts(c, planRef) {
  const dir = join(realDirectory(c.taskDir), "quality", "evidence", "git-authorizations");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(name => /^\d{4}-\d{2}-\d{2}-\d{3}-consumed-push\.json$/.test(name)).sort()
    .map(name => {
      const row = JSON.parse(readFile(dir, name));
      if (typeof row.step_id !== "string" || !row.step_id.startsWith(`${planRef}:`)) return null;
      if (typeof row.authorization_ref !== "string" || dirname(row.authorization_ref) !== dir || basename(row.authorization_ref) === "") throw failure("PUSH_RECEIPT_UNREADABLE", `consumed push receipt ${name} references a grant outside this task`);
      let grant;
      try { grant = JSON.parse(readFile(dir, basename(row.authorization_ref))); }
      catch (error) { throw failure("PUSH_RECEIPT_UNREADABLE", `consumed push receipt ${name} has an unreadable grant: ${error.message}`); }
      if (!grant || grant.operation !== "push" || typeof grant.branch !== "string" || typeof grant.head !== "string" || typeof grant.confirmation_ref !== "string") throw failure("PUSH_RECEIPT_UNREADABLE", `consumed push receipt ${name} has an invalid original grant`);
      return { step_id: row.step_id, branch: grant.branch, head: grant.head, confirmation_ref: grant.confirmation_ref };
    }).filter(Boolean);
}
function graphReadback(c, planRef) {
  const rows = graphReceipts(c, planRef);
  const latest = rows.at(-1);
  if (!latest) return { status: "not_started", reason: "no close graph receipt exists for this plan", receipt_ref: null };
  const row = latest.row;
  return { status: row.status, reason: row.reason ?? null, receipt_ref: latest.path, command: row.command ?? null,
    exit_code: row.exit_code ?? null, signal: row.signal ?? null, timed_out: row.timed_out === true, changed_paths: Array.isArray(row.changed_paths) ? row.changed_paths : [],
    sidecar_paths: Array.isArray(row.sidecar_paths) ? row.sidecar_paths : [], changed_objects: Array.isArray(row.changed_objects) ? row.changed_objects : [] };
}
function pathUnder(prefix, path) { return path === prefix || path.startsWith(`${prefix}/`); }
function isGraphPayload(path) {
  if (!path.startsWith(`${GRAPH_DIRECTORY}/`)) return false;
  const rest = path.slice(GRAPH_DIRECTORY.length + 1);
  return rest === "graph.json" || rest === "manifest.json" || rest === ".graphify_analysis.json" || rest.startsWith("cache/semantic/");
}
function stagedRows(root, rel) {
  return git(root, ["ls-files", "-s", "-z", "--", rel]).split("\0").filter(Boolean).map(row => {
    const tab = row.indexOf("\t"), meta = row.slice(0, tab).split(" ");
    return { mode: meta[0], blob: meta[1], stage: meta[2], path: row.slice(tab + 1) };
  });
}
function relativeRows(rows, prefix) {
  return rows.map(row => ({ mode: row.mode, blob: row.blob, path: row.path.slice(prefix.length + 1) })).sort((a, b) => a.path.localeCompare(b.path));
}
function treeRows(root, commit, rel) {
  return git(root, ["ls-tree", "-r", "-z", "--full-tree", commit, "--", rel]).split("\0").filter(Boolean).map(row => {
    const tab = row.indexOf("\t"), meta = row.slice(0, tab).split(" ");
    return { mode: meta[0], type: meta[1], blob: meta[2], path: row.slice(tab + 1) };
  });
}
function verifyArchiveReadback(root, plan, commit, expectation) {
  const source = git(root, ["ls-tree", "-r", "--name-only", commit, "--", plan.spec_source_path]).trim();
  const rows = treeRows(root, commit, plan.spec_archive_path);
  const relative = rows.map(row => ({ mode: row.mode, blob: row.blob, path: row.path.slice(plan.spec_archive_path.length + 1) }));
  const result = { status: "ok", source_present: Boolean(source), object_count: relative.length, missing: [], extra: [], mismatched: [], complete: Boolean(expectation?.objects) };
  if (!rows.length) result.reason = "the delivered archive tree is empty";
  else if (source) result.reason = `the source path is still active at ${plan.spec_source_path}`;
  if (expectation?.objects) {
    const expected = expectation.objects.slice().sort((a, b) => a.path.localeCompare(b.path));
    const actual = relative.slice().sort((a, b) => a.path.localeCompare(b.path));
    const expectedMap = new Map(expected.map(row => [row.path, row])), actualMap = new Map(actual.map(row => [row.path, row]));
    result.missing = expected.filter(row => !actualMap.has(row.path)).map(row => row.path);
    result.extra = actual.filter(row => !expectedMap.has(row.path)).map(row => row.path);
    result.mismatched = expected.filter(row => { const actualRow = actualMap.get(row.path); return actualRow && (actualRow.mode !== row.mode || actualRow.blob !== row.blob); }).map(row => row.path);
  }
  const mismatch = !rows.length || Boolean(source) || result.missing.length > 0 || result.extra.length > 0 || result.mismatched.length > 0;
  if (mismatch) {
    result.status = "mismatch";
    result.reason = result.reason ?? [result.missing.length ? `missing ${result.missing.join(", ")}` : "", result.extra.length ? `unexpected ${result.extra.join(", ")}` : "", result.mismatched.length ? `changed ${result.mismatched.join(", ")}` : ""].filter(Boolean).join("; ");
  }
  return result;
}
async function recordCloseGraph(c, plan, planRef, timeoutMs) {
  if (plan.archive_before_commit !== true) return null;
  const existing = graphReceipts(c, planRef).at(-1);
  if (existing) return existing.row;
  const directory = join(plan.worktree_root, GRAPH_DIRECTORY);
  if (!existsSync(directory) || !lstatSync(directory).isDirectory()) {
    const value = { plan_ref: planRef, stage: "close", kind: "code", command: `graphify ${GRAPH_UPDATE_COMMAND.join(" ")}`, cwd: plan.worktree_root,
      status: "not_applicable", reason: "the task worktree has no code graph directory", exit_code: null, signal: null, timed_out: false,
      stdout: "", stderr: "", changed_paths: [], sidecar_paths: [], changed_objects: [], recorded_at: new Date().toISOString() };
    const ref = await writeEvidence(c, "close-graph", value);
    return { ...value, ref };
  }
  const env = { ...process.env };
  delete env.GRAPHIFY_FORCE;
  const timeout = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 120000;
  const result = spawnSync("graphify", GRAPH_UPDATE_COMMAND, { cwd: plan.worktree_root, env, encoding: "utf8", timeout, maxBuffer: 16 * 1024 * 1024 });
  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const timedOut = result.error?.code === "ETIMEDOUT" || result.signal === "SIGTERM";
  let changedRows = null, changedError = null;
  try {
    changedRows = git(plan.worktree_root, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--", GRAPH_DIRECTORY]).split("\0").filter(Boolean)
      .map(row => ({ path: safeRelative(row.slice(3), "graph changed path"), status: row.slice(0, 2) }));
  } catch (error) { changedError = error.message; }
  const payload = (changedRows ?? []).filter(row => isGraphPayload(row.path));
  const sidecars = (changedRows ?? []).filter(row => !isGraphPayload(row.path)).map(row => row.path);
  const changedObjects = payload.filter(row => row.status !== " D" && existsSync(join(plan.worktree_root, row.path))).map(row => {
    const file = join(plan.worktree_root, row.path), stat = lstatSync(file);
    if (!stat.isFile()) throw failure("UNSAFE_FILE", `graph payload is not a regular file: ${row.path}`);
    const hashed = spawnSync("git", ["hash-object", "--path", row.path, file], { cwd: plan.worktree_root, env: gitEnv(), encoding: "utf8" });
    if (hashed.error || hashed.status !== 0) throw failure("GIT_COMMAND_FAILED", `graph payload blob could not be read: ${row.path}`);
    return { path: row.path, mode: stat.mode & 0o111 ? "100755" : "100644", blob: hashed.stdout.trim() };
  });
  const noWork = /no incremental changes|outputs left untouched|no changes detected|nothing to update|no tracked code files in change set|none of the .* scanned files differ|no (?:code[- ]graph )?work|没有(?:任何)?(?:变更|变化)/i.test(output);
  let status, reason;
  if (result.error?.code === "ENOENT") { status = "unavailable"; reason = "graphify is not installed in this environment"; }
  else if (timedOut) { status = "failed"; reason = `graph command timed out after ${timeout}ms`; }
  else if (changedError) { status = "failed"; reason = `graph byte changes could not be read: ${changedError}`; }
  else if (result.status !== 0 && noWork && payload.length === 0) { status = "unchanged"; reason = "graph command reported no work"; }
  else if (result.status !== 0) { status = "failed"; reason = `graph command exited ${result.status ?? result.signal ?? "unknown"}`; }
  else if (noWork) { status = "unchanged"; reason = "graph command reported no work"; }
  else if (payload.length > 0) { status = "updated"; reason = "graph payload bytes changed"; }
  else { status = "unchanged"; reason = "graph command exited 0 without graph payload byte changes"; }
  const trackedSidecars = (changedRows ?? []).filter(row => !isGraphPayload(row.path) && row.status[0] !== "?").map(row => row.path);
  const trackedPayload = payload.filter(row => row.status[0] !== "?").map(row => row.path);
  const revertedPayload = status === "updated" ? [] : trackedPayload;
  const revert = [...new Set([...trackedSidecars, ...revertedPayload])];
  if (revert.length) {
    try { git(plan.worktree_root, ["checkout", "--", ...revert]); }
    catch { /* the receipt keeps the observed paths even if the worktree cannot be restored */ }
  }
  const value = { plan_ref: planRef, stage: "close", kind: "code", command: `graphify ${GRAPH_UPDATE_COMMAND.join(" ")}`, cwd: plan.worktree_root,
    status, reason, exit_code: result.status ?? null, signal: result.signal ?? null, timed_out: timedOut,
    stdout: String(result.stdout ?? "").slice(0, 65536), stderr: String(result.stderr ?? "").slice(0, 65536),
    // A non-updated run reverts the payload above, so it must not keep a
    // "changed object" expectation: the commit seal compares staged blobs with
    // these objects, and a reverted path can never match. Keeping the observed
    // path list is enough for the record; the object list follows what is
    // actually on disk after the revert. (2026-12-09 实测：graphify 在报告
    // 「无内容变化」时仍重写 manifest 时间戳，旧写法让每次收口都报
    // GRAPH_BYTES_UNSEALED。)
    changed_paths: payload.map(row => row.path), sidecar_paths: sidecars,
    changed_objects: status === "updated" ? changedObjects : [], reverted_payload_paths: revertedPayload, changed_error: changedError, recorded_at: new Date().toISOString() };
  const ref = await writeEvidence(c, "close-graph", value);
  return { ...value, ref };
}
// Move the whole task materials directory inside the task worktree and stage
// it together with the delivery bytes. Every object is checked against the
// original relative path, mode and Git blob before the delivery commit.
function moveMaterials(c, plan) {
  const root = c.worktree, sourceRel = plan.spec_source_path, archiveRel = plan.spec_archive_path;
  const sourcePath = join(root, sourceRel), archivePath = join(root, archiveRel);
  if (!within(root, sourcePath) || !within(root, archivePath)) throw failure("ARCHIVE_SCOPE", "archive source/target is outside the task worktree");
  realDirectory(sourcePath);
  if (existsSync(archivePath) || git(root, ["ls-files", "-z", "--", archiveRel]).trim() !== ""
      || git(root, ["cat-file", "-e", `HEAD:${archiveRel}`], { optional: true }).status === 0) throw failure("ARCHIVE_TARGET_CONFLICT", "the archive target already exists; refusing to absorb it into the delivery commit");
  const files = [];
  const walk = rel => {
    for (const name of readdirSync(join(root, rel)).sort()) {
      const child = `${rel}/${name}`;
      const stat = lstatSync(join(root, child));
      if (stat.isSymbolicLink()) throw failure("PATH_ALIAS", `archive source contains a symlink: ${child}`);
      if (stat.isDirectory()) { realDirectory(join(root, child)); walk(child); continue; }
      if (!stat.isFile()) throw failure("UNSAFE_FILE", `archive source contains a non-regular file: ${child}`);
      files.push(child);
    }
  };
  walk(sourceRel);
  const tracked = new Set(git(root, ["ls-files", "-z", "--", sourceRel]).split("\0").filter(Boolean));
  const planned = new Set(plan.source.changes.map(row => row.path));
  const unexpected = files.filter(rel => !tracked.has(rel) && !planned.has(rel));
  if (unexpected.length) throw failure("ARCHIVE_CONTENT_MISMATCH", `archive source contains bytes outside the confirmed plan: ${unexpected.join(", ")}`);
  git(root, ["add", "-A", "--", sourceRel]);
  const expected = relativeRows(stagedRows(root, sourceRel), sourceRel);
  if (!expected.length) throw failure("ARCHIVE_CONTENT_MISMATCH", "the archive source contains no files to move");
  const parent = dirname(archivePath);
  if (!existsSync(parent)) mkdirSync(parent, { recursive: true });
  realDirectory(parent);
  git(root, ["mv", "--", sourceRel, archiveRel]);
  const actual = relativeRows(stagedRows(root, archiveRel), archiveRel);
  if (!same(actual, expected)) throw failure("ARCHIVE_BLOB_MISMATCH", "archived Git objects differ from the original relative paths, modes or blob digests");
  if (stagedRows(root, sourceRel).length) throw failure("ARCHIVE_BLOB_MISMATCH", "the source path is still present in the index after the move");
  return { file_count: expected.length, objects: expected.map(row => ({ path: row.path, mode: row.mode, blob: row.blob })) };
}
function stagedDelivery(root, plan, graphExpectation = null) {
  const staged = git(root, ["diff", "--cached", "--name-only", "-z"]).split("\0").filter(Boolean);
  const graphObjects = new Map((graphExpectation?.changed_objects ?? []).map(row => [row.path, row]));
  const allowed = path => plan.source.changes.some(change => change.path === path || change.source_path === path)
    || pathUnder(plan.spec_source_path, path) || pathUnder(plan.spec_archive_path, path) || graphObjects.has(path);
  const unexpected = staged.filter(path => !allowed(path));
  if (unexpected.length) throw failure("ARCHIVE_CONTENT_MISMATCH", `staged bytes outside the confirmed delivery: ${unexpected.join(", ")}`);
  for (const [path, expected] of graphObjects) {
    const rows = stagedRows(root, path);
    if (!rows.some(row => row.path === path && row.mode === expected.mode && row.blob === expected.blob)) throw failure("GRAPH_BYTES_UNSEALED", `staged graph bytes differ from the close graph receipt: ${path}`);
  }
  for (const change of plan.source.changes) {
    const archived = plan.archive_before_commit === true && pathUnder(plan.spec_source_path, change.path) ? `${plan.spec_archive_path}${change.path.slice(plan.spec_source_path.length)}` : change.path;
    if (change.sha256 === null) {
      if (git(root, ["ls-files", "-z", "--", archived]).trim() !== "") throw failure("ARCHIVE_BLOB_MISMATCH", `a planned deletion is still staged: ${archived}`);
      continue;
    }
    const blob = spawnSync("git", ["show", `:${archived}`], { cwd: root, env: gitEnv(), maxBuffer: 256 * 1024 * 1024 });
    if (blob.error || blob.status !== 0 || digest(blob.stdout) !== change.sha256) throw failure("ARCHIVE_BLOB_MISMATCH", `staged bytes differ from the confirmed plan: ${archived}`);
    if (change.source_path && git(root, ["ls-files", "-z", "--", change.source_path]).trim() !== "") throw failure("ARCHIVE_BLOB_MISMATCH", `a planned rename source is still staged: ${change.source_path}`);
  }
  return staged;
}
function entries(root) {
  const fields = git(root, ["-c", "core.fsmonitor=false", "status", "--porcelain=v1", "-z", "--untracked-files=all"]).split("\0");
  const rows = [];
  for (let i = 0; i < fields.length; i++) {
    const text = fields[i]; if (!text) continue;
    const status = text.slice(0, 2), path = safeRelative(text.slice(3), "Git status path");
    const row = { status, path };
    if (/[RC]/.test(status)) row.source_path = safeRelative(fields[++i], "rename source");
    rows.push(row);
  }
  return rows;
}
function trackedIndexRows(root) {
  // `-v` exposes assume-unchanged and skip-worktree; fsmonitor-valid is checked by entries().
  return git(root, ["ls-files", "-v", "-z"]).split("\0").filter(Boolean);
}
function assertNoSidecars(root, taskId) {
  const trackedRows = trackedIndexRows(root);
  const tracked = new Set(trackedRows.map((row) => row.slice(2)));
  // `entries()` disables fsmonitor for a full content check; non-H `-v` tags remain fail-closed.
  const hiddenTracked = trackedRows.filter((row) => row[0] !== "H").map((row) => row.slice(2));
  const untracked = git(root, ["ls-files", "--others", "--exclude-standard", "-z"]).split("\0").filter(Boolean);
  const ignored = git(root, ["ls-files", "--others", "--ignored", "--exclude-standard", "-z"]).split("\0").filter(Boolean);
  const changed = new Set([...hiddenTracked, ...entries(root).flatMap((r) => [r.path, r.source_path].filter(Boolean))]);
  const all = [...new Set([...tracked, ...untracked, ...ignored, ...changed])];
  const isSidecar = (p) => SIDECARS.some((prefix) => p.startsWith(prefix) || p.startsWith(`specs/${taskId}/${prefix}`));
  const unsafe = all.filter((p) => (!tracked.has(p) || changed.has(p)) && isSidecar(p));
  if (unsafe.length) throw failure("CLOSE_EXECUTION_SIDECARS", `publish task-owned execution sidecars before close: ${unsafe.join(", ")}`);
  const hiddenTrackedSource = hiddenTracked.filter((p) => !isSidecar(p));
  if (hiddenTrackedSource.length) throw failure("CLEANUP_UNSAFE", `tracked source paths use non-normal Git index flags: ${hiddenTrackedSource.join(", ")}`);
}
function sourceState(root, taskId) {
  assertNoSidecars(root, taskId);
  const changes = entries(root).map((entry) => {
    let sha256 = null;
    if (existsSync(join(root, entry.path))) sha256 = digest(readFile(root, entry.path));
    return { ...entry, sha256 };
  });
  return { head: git(root, ["rev-parse", "HEAD"]), branch: git(root, ["branch", "--show-current"]), changes,
    index_patch: git(root, ["diff", "--cached", "--binary"]) };
}
function branchOid(root, branch) { const r = git(root, ["rev-parse", "--verify", `refs/heads/${branch}^{commit}`], { optional: true }); return r.status === 0 ? r.stdout.trim() : null; }
function remoteOid(root, remote, branch) {
  const r = git(root, ["ls-remote", "--heads", remote, `refs/heads/${branch}`], { optional: true });
  if (r.status !== 0) return { status: "unavailable", reason: r.stderr.trim() || "remote probe failed", oid: null };
  return { status: r.stdout.trim() ? "available" : "absent", reason: r.stdout.trim() ? null : "remote target ref is absent", oid: r.stdout.trim().split(/\s/)[0] || null };
}
function within(root, path) { const r = relative(root, path); return r !== "" && !r.startsWith(`..${sep}`) && r !== ".." && !isAbsolute(r); }
function prCommand(root, argv, input) {
  return spawnSync("gh", argv, { cwd: root, env: { ...gitEnv(), GH_PROMPT_DISABLED: "1" }, encoding: "utf8", timeout: 15000, maxBuffer: 1024 * 1024, ...(input === undefined ? {} : { input }) });
}
function validateRemoteIdentity(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).sort().join("\0") !== ["fetch_urls", "push_urls"].sort().join("\0")
      || [value.fetch_urls, value.push_urls].some(urls => !Array.isArray(urls) || !urls.length || urls.some(url => typeof url !== "string" || !url || /[\r\n\0]/.test(url)))) throw failure("REMOTE_IDENTITY_UNAVAILABLE", "remote scope must identify every fetch and push destination in order");
  return value;
}
function remoteIdentity(c, remote) {
  const root = existsSync(c.worktree) ? c.worktree : c.root;
  const urls = args => {
    const values = git(root, ["remote", "get-url", ...args, "--all", remote]).split("\n");
    if (!values.length || values.some(value => !value || value.includes("\0"))) throw failure("REMOTE_IDENTITY_UNAVAILABLE", "actual remote destinations could not be read");
    return values;
  };
  return validateRemoteIdentity({ fetch_urls: urls([]), push_urls: urls(["--push"]) });
}
function prRepository(c, remote) {
  const root = existsSync(c.worktree) ? c.worktree : c.root;
  const url = git(root, ["remote", "get-url", remote]);
  const repository = url.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/)?.[1];
  if (!repository) throw failure("GIT_COMMAND_FAILED", "PR remote is not an identified GitHub repository");
  return repository;
}
function probePrSupport(c, { remote, head, base, baseline, sourceHead, pendingChanges }) {
  const unavailable = (reason) => ({ status: "unavailable", reason });
  const url = git(c.worktree, ["remote", "get-url", remote]);
  const match = url.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (!match) return unavailable("PR creation is unsupported for this remote: a GitHub repository remote is required");
  if (head === base) return unavailable("PR head and base are the same branch");
  const ahead = git(c.worktree, ["rev-list", "--count", `${baseline}..${sourceHead}`]);
  if (!/^\d+$/.test(ahead) || Number(ahead) === 0 && !pendingChanges?.length) return unavailable("task HEAD has no commits ahead of the PR base");
  const checked = (argv, label) => {
    const result = prCommand(c.worktree, argv);
    // Do not copy authentication stderr, tokens, or credential configuration
    // into a plan. Preserve the actual failure kind/exit/signal instead.
    const reason = result.error ? `${label}: ${result.error.code ?? "process error"}`
      : result.status !== 0 ? `${label}: exit ${result.status ?? "unknown"}${result.signal ? ` (${result.signal})` : ""}` : null;
    return { result, reason };
  };
  for (const [argv, label] of [[["--version"], "gh is unavailable"], [["auth", "status", "--hostname", "github.com"], "GitHub authentication probe failed"]]) {
    const { reason } = checked(argv, label); if (reason) return unavailable(reason);
  }
  const { result, reason } = checked(["repo", "view", match[1], "--json", "nameWithOwner,defaultBranchRef,viewerPermission"], "GitHub repository probe failed");
  if (reason) return unavailable(reason);
  let repository;
  try { repository = JSON.parse(result.stdout); }
  catch { return unavailable("GitHub repository probe returned invalid JSON"); }
  if (!repository || repository.nameWithOwner?.toLowerCase() !== match[1].toLowerCase() || !repository.defaultBranchRef?.name) return unavailable("GitHub repository identity or default branch could not be read");
  if (repository.viewerPermission !== undefined && !["ADMIN", "MAINTAIN", "WRITE"].includes(repository.viewerPermission)) return unavailable(`GitHub repository permission does not allow PR delivery: ${repository.viewerPermission}`);
  return { status: "available", reason: null };
}
// Conservative client policy below publicly reported GitHub character ceilings.
// UTF-8 byte bounds are not a claim about the service's Unicode counting unit.
const PR_BODY_BYTES = 65535, PR_TITLE_BYTES = 255;
// The final report's four-fact table is a fixed contract (P1/T001): four rows,
// in order, each naming the actual step and original, and a missing row must
// say `未取得` with a named owner and recovery condition. The two delivery
// questions reuse the same placeholder matcher.
const REPORT_FACT_LABELS = ["产品行为", "代码质量", "实际物理交付", "实际运行启用"];
const REPORT_HEADER_CELLS = ["事实", "做到哪一步", "当时原件", "未覆盖条件或未取得（owner）"];
const REPORT_PLACEHOLDERS = new Set(["无", "N/A", "NA", "unknown", "TBD", "TODO", "待补", "待填", "待确认", "待定", "{…}", "<…待…>"]);
const REPORT_ORIGIN_BLOB = /^commit:[0-9a-f]{7,64}:[^\s#]+#[0-9a-f]{40,64}$/u;
const REPORT_ORIGIN_SHA = /^[^\s#]+#sha256=[a-f0-9]{64}$/u;
function reportPlaceholder(value) {
  const text = String(value ?? "").trim().replace(/[。；;，,.]+$/u, "").trim();
  return !text || REPORT_PLACEHOLDERS.has(text) || /^<[^>]*>$/u.test(text);
}
function reportCells(line) {
  return line.trim().replace(/^\|/u, "").replace(/\|$/u, "").split("|").map((cell) => cell.trim());
}
function validateReportRow(cells, index) {
  const label = REPORT_FACT_LABELS[index];
  if (cells.length < 4) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${index + 1} (${label}) requires four columns`);
  const [fact, step, origin, uncovered] = cells;
  if (fact !== label) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${index + 1} must name ${label}, not ${fact || "(empty)"}`);
  if (!step || step === "已完成" || reportPlaceholder(step)) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${label} requires the actual step or 未取得, not a bare completion or placeholder word`);
  if (!origin) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${label} requires the original or 未取得`);
  if (origin !== "未取得" && !REPORT_ORIGIN_BLOB.test(origin) && !REPORT_ORIGIN_SHA.test(origin)) {
    throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${label} original must be <path>#sha256=<64 hex> or commit:<sha>:<path>#<blob>`);
  }
  const missing = step === "未取得" || origin === "未取得";
  if (missing) {
    const owner = /(?:owner|负责人)[ \t]*[：:][ \t]*([^\r\n；;]*)/iu.exec(uncovered)?.[1];
    const recovery = /恢复条件[ \t]*[：:][ \t]*([^\r\n；;]*)/u.exec(uncovered)?.[1];
    if (reportPlaceholder(owner) || reportPlaceholder(recovery)) {
      throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${label} writes 未取得 without a named owner and recovery condition`);
    }
  }
  if (!missing && !uncovered) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report row ${label} requires the uncovered condition or 无`);
  return { fact, step, origin, uncovered };
}
function reportLinesFacts(text) {
  const lines = text.split(/\r?\n/u);
  const headerAt = lines.findIndex((line) => {
    if (!line.trim().startsWith("|")) return false;
    const cells = reportCells(line);
    return cells[0] === REPORT_HEADER_CELLS[0] && cells[1] === REPORT_HEADER_CELLS[1] && cells[2] === REPORT_HEADER_CELLS[2] && cells[3] === REPORT_HEADER_CELLS[3];
  });
  if (headerAt < 0) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "final report does not contain the fixed four-fact table header");
  const rows = [];
  let separator = false;
  for (let index = headerAt + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim().startsWith("|")) break;
    const cells = reportCells(line);
    if (cells.every((cell) => /^:?-{3,}:?$/u.test(cell))) { separator = true; continue; }
    rows.push(cells);
  }
  if (!separator) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "final report four-fact table has no header separator");
  if (rows.length !== REPORT_FACT_LABELS.length) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report requires exactly ${REPORT_FACT_LABELS.length} fact rows, found ${rows.length}`);
  return rows.map((cells, index) => validateReportRow(cells, index));
}
function reportJsonFacts(text) {
  let value;
  try { value = JSON.parse(text); } catch { throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "final report JSON is not parseable"); }
  const rows = value?.delivery_facts;
  if (!Array.isArray(rows) || rows.length !== REPORT_FACT_LABELS.length) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `final report requires delivery_facts with exactly ${REPORT_FACT_LABELS.length} objects`);
  return rows.map((row, index) => {
    const cells = [row?.fact, row?.step, row?.origin, row?.uncovered].map((part) => typeof part === "string" ? part.trim() : "");
    return validateReportRow(cells, index);
  });
}
function reportQuestion(text, label) {
  const match = new RegExp(`^[ \\t]*${label}[ \\t]*:[ \\t]*(\\S[^\\r\\n]*)$`, "mu").exec(text);
  return match?.[1]?.trim() ?? null;
}
export function checkFinalReportFacts(taskDir, ref) {
  const directory = realDirectory(taskDir);
  if (typeof ref !== "string" || !ref) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "delivery.final_report_ref is required for a build-code final report");
  if (!/\.(?:md|json)$/iu.test(ref)) throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "delivery.final_report_ref must name a .md or .json report");
  let bytes;
  try { bytes = readFile(directory, ref); }
  catch { throw failure("FINAL_REPORT_FACTS_INCOMPLETE", `declared final report ${ref} is not readable from the task directory`); }
  const text = bytes.toString("utf8");
  const isJson = /\.json$/iu.test(ref);
  const facts = isJson ? reportJsonFacts(text) : reportLinesFacts(text);
  const changePath = isJson ? (typeof JSON.parse(text).change_path === "string" ? JSON.parse(text).change_path.trim() : null) : reportQuestion(text, "Change Path");
  const recovery = isJson ? (typeof JSON.parse(text).recovery === "string" ? JSON.parse(text).recovery.trim() : null) : reportQuestion(text, "Recovery");
  return { status: "ok", ref, format: isJson ? "json" : "markdown", facts, sha256: digest(bytes), changePath, recovery };
}
function prSummarySection(body) {
  const headings = [...body.matchAll(/^## (Summary|Evidence|Merge Danger)[ \t]*$/gm)];
  if (headings.length < 2) throw failure("PR_DESCRIPTION_INCOMPLETE", "PR body requires the ordered Summary/Evidence/Merge Danger sections");
  return body.slice(headings[0].index + headings[0][0].length, headings[1].index);
}
function prTwoQuestions(body) {
  const summary = prSummarySection(body);
  const values = {};
  for (const label of ["Change Path", "Recovery"]) {
    const matches = [...summary.matchAll(new RegExp(`^[ \\t]*${label}[ \\t]*:[ \\t]*([^\\r\\n]*)$`, "gmu"))];
    if (matches.length !== 1) throw failure("PR_DESCRIPTION_INCOMPLETE", `PR Summary requires exactly one ${label}: line`);
    if (reportPlaceholder(matches[0][1])) throw failure("PR_DESCRIPTION_INCOMPLETE", `PR Summary ${label}: must not be empty or a placeholder`);
    values[label] = matches[0][1].trim();
  }
  return { changePath: values["Change Path"], recovery: values.Recovery };
}
function validatePrTwoQuestions(body, finalReport) {
  const values = prTwoQuestions(body);
  if (finalReport?.status !== "ok") return;
  for (const [label, actual, expected] of [["Change Path", values.changePath, finalReport.changePath], ["Recovery", values.recovery, finalReport.recovery]]) {
    if (!expected) throw failure("PR_DESCRIPTION_INCOMPLETE", `no change-path source: final-report is missing the ${label}: line`);
    if (actual !== expected) throw failure("PR_DESCRIPTION_INCOMPLETE", `PR Summary ${label}: must reuse the final-report line verbatim`);
  }
}
function utf8Prefix(text, limit) {
  let result = "", bytes = 0;
  for (const character of text) {
    const size = Buffer.byteLength(character, "utf8");
    if (bytes + size > limit) break;
    result += character; bytes += size;
  }
  return result;
}
function prExcerpt(text, limit) {
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes <= limit) return text;
  const marker = "\n[preview excerpt; omitted content — use the full source command below]";
  return utf8Prefix(text, Math.max(0, limit - Buffer.byteLength(marker, "utf8"))) + marker;
}
function buildDefaultPrDescription(c, { baseline, source, head, base, finalReport }) {
  const questions = finalReport?.status === "ok"
    ? (() => {
      if (!finalReport.changePath || !finalReport.recovery) throw failure("PR_DESCRIPTION_INCOMPLETE", "no change-path source: final-report must carry non-empty Change Path: and Recovery: lines");
      return `Change Path: ${finalReport.changePath}\nRecovery: ${finalReport.recovery}\n`;
    })()
    : "";
  const spec = readFile(c.worktree, `specs/${c.manifest.task_id}/spec.md`).toString("utf8");
  if (!spec.trim()) throw failure("PR_DESCRIPTION_INCOMPLETE", "task spec is empty; a source-defined PR description is unavailable");
  const titles = git(c.worktree, ["log", "--format=%s", `${baseline}..${source.head}`]).split("\n").filter(Boolean);
  const sourceTitle = titles[0] ?? `Deliver ${c.manifest.task_id}`;
  const originalTitle = /^(feat|fix|docs|test|chore|refactor)\([^()\s]+\): \S/.test(sourceTitle) ? sourceTitle : `chore(${c.manifest.task_id}): ${sourceTitle}`;
  const title = Buffer.byteLength(originalTitle, "utf8") <= PR_TITLE_BYTES ? originalTitle : `${utf8Prefix(originalTitle, PR_TITLE_BYTES - 3)}...`;
  const changes = git(c.worktree, ["diff", "--no-ext-diff", "--no-textconv", "--name-status", baseline, "--"]);
  const patch = git(c.worktree, ["diff", "--no-ext-diff", "--no-textconv", "--unified=3", baseline, "--"]);
  const summary = spec.split(/\r?\n/).find(line => /^#\s+\S/.test(line))?.replace(/^#\s+/, "") ?? c.manifest.task_id;
  const before = patch.split("\n").filter(line => line.startsWith("-") && !line.startsWith("---")).join("\n");
  const after = patch.split("\n").filter(line => line.startsWith("+") && !line.startsWith("+++")).join("\n");
  const tests = c.facts.flatMap(row => Array.isArray(row.evidence?.value) ? row.evidence.value : []);
  const evidence = tests.length ? tests.map(row => `- ${JSON.stringify(row.command)}: exit ${row.exit_code}; ${JSON.stringify(row.failure_signature)}`).join("\n")
    : "Tests: unavailable — no executed command evidence is recorded in task facts.";
  const pending = source.changes.length ? `\nPending source paths: ${source.changes.map(row => row.path).join(", ")}.` : "";
  const fullSource = `\nFull source: task specs/${c.manifest.task_id}/spec.md; tests and failures in the existing task facts.jsonl evidence references.\nExact committed diff: git diff --no-ext-diff --no-textconv --binary ${baseline} ${source.head} --\n${source.changes.length ? `Pending source at preparation (not a committed snapshot): git diff --no-ext-diff --no-textconv --binary ${baseline} --\nPending paths are declared in this displayed plan; untracked bytes require those original paths.\n` : ""}Previews below are source excerpts, not complete functional acceptance.\n`;
  const parts = [summary, titles.map(value => `- ${value}`).join("\n"), before || "unavailable — no removed text in the actual diff",
    after || "unavailable — no added text in the actual diff", evidence, pending, changes || "unavailable — no tracked changes against the actual base"];
  const render = values => `## Summary\n${values[0]}\nTask: ${c.manifest.task_id}.\n${values[1]}\n${questions}\n## Evidence\nBefore (${baseline}):\n${values[2]}\nAfter (${source.head} plus current worktree):\n${values[3]}\n${values[4]}${values[5]}\n${fullSource}\n## Merge Danger\nDoor: two-way for source commits by revert; one-way for remote publication and owned cleanup; publish ${head} and open a PR into ${base} before the displayed merge/archive/push/owned-cleanup actions; each irreversible action still requires native authorization.\nBlast Radius: actual changed paths below; runtime/remote effects outside this diff remain unverified.\n${values[6]}\n`;
  let body = render(parts);
  if (Buffer.byteLength(body, "utf8") > PR_BODY_BYTES) {
    const fixed = Buffer.byteLength(render(parts.map(() => "")), "utf8");
    const allowance = Math.floor((PR_BODY_BYTES - fixed) / parts.length);
    if (allowance <= Buffer.byteLength("\n[preview excerpt; omitted content — use the full source command below]", "utf8")) throw failure("PR_DESCRIPTION_TOO_LARGE", "required source and operation scope cannot fit the conservative PR body policy");
    body = render(parts.map(text => prExcerpt(text, allowance)));
  }
  validatePrDescription(body); validatePrTitle(title);
  return { title, body };
}
function validatePrTitle(title) {
  if (typeof title !== "string" || !/^(feat|fix|docs|test|chore|refactor)\([^()\s]+\): \S[^\r\n]*$/.test(title) || /^(?:update stuff|changes|misc)[.! ]*$/i.test(title.split(": ").slice(1).join(": ").trim())) throw failure("PR_DESCRIPTION_INCOMPLETE", "PR title requires type(scope): concrete domain summary");
  if (Buffer.byteLength(title, "utf8") > PR_TITLE_BYTES) throw failure("PR_DESCRIPTION_TOO_LARGE", "PR title exceeds the conservative 255 UTF-8 byte policy; supply a shorter title");
}
function validatePrDescription(body) {
  if (typeof body === "string" && Buffer.byteLength(body, "utf8") > PR_BODY_BYTES) throw failure("PR_DESCRIPTION_TOO_LARGE", "PR body exceeds the conservative 65535 UTF-8 byte policy; supply a shorter description");
  const incomplete=()=>{throw failure("PR_DESCRIPTION_INCOMPLETE", "PR body requires Summary, Before/After Evidence and Merge Danger with separate Door and Blast Radius fields");};
  if(typeof body!=="string")incomplete();
  const headings=[...body.matchAll(/^## (Summary|Evidence|Merge Danger)[ \t]*$/gm)];
  if(headings.map(m=>m[1]).join("|")!=="Summary|Evidence|Merge Danger")incomplete();
  const sections=headings.map((m,i)=>body.slice(m.index+m[0].length,headings[i+1]?.index??body.length).trim());
  if(sections.some(text=>!text))incomplete();
  const before=/^[ \t]*(?:- )?Before(?:[ \t]*\([^\r\n]*\))?[ \t]*:/m.exec(sections[1]),after=/^[ \t]*(?:- )?After(?:[ \t]*\([^\r\n]*\))?[ \t]*:/m.exec(sections[1]);
  if(!before||!after||before.index>=after.index||!sections[1].slice(before.index+before[0].length,after.index).trim()||!sections[1].slice(after.index+after[0].length).trim())incomplete();
  if(!/^[ \t]*(?:\*\*)?Door(?:\*\*)?[ \t]*:[ \t]*(?:one-way|two-way)\b[^\r\n]*$/mi.test(sections[2])||!/^[ \t]*(?:\*\*)?Blast Radius(?:\*\*)?[ \t]*:[ \t]*[^ \t\r\n][^\r\n]*$/mi.test(sections[2]))incomplete();
  if(/^[ \t]*(?:\*\*)?(?:Door|Blast Radius)(?:\*\*)?[ \t]*:/mi.test(sections[0]+"\n"+sections[1]))incomplete();
}
function preparePr(c, input, fields) {
  if (input !== undefined && (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).some(key => !["enabled", "title", "body"].includes(key))
    || input.enabled !== undefined && typeof input.enabled !== "boolean" || input.title !== undefined && (typeof input.title !== "string" || !input.title.trim()) || input.body !== undefined && typeof input.body !== "string")) throw failure("PR_DESCRIPTION_INCOMPLETE", "delivery.pr must contain only optional enabled, nonempty title and text body");
  if (input?.enabled === false) return null;
  if (input?.body !== undefined) validatePrDescription(input.body);
  if (input?.title !== undefined) validatePrTitle(input.title);
  const defaults = input?.title !== undefined && input?.body !== undefined ? null : buildDefaultPrDescription(c, fields);
  const body = input?.body ?? defaults.body;
  // The two delivery questions are the final-report pair reused in Summary.
  // They are enforced at plan preparation only, so old plans execute unchanged.
  if (fields.finalReport?.status === "ok") validatePrTwoQuestions(body, fields.finalReport);
  return { ...probePrSupport(c, { ...fields, sourceHead: fields.source.head, pendingChanges: fields.source.changes }), head: fields.head, base: fields.base, title: input?.title ?? defaults.title, body };
}
function validatePlan(plan, c) {
  // Unknown keys stay readable: a plan written before `gap_triage` existed has
  // no such key, and an empty declaration is judged at the execute gate, never
  // here. Only the declared-gap shape is parsed while a plan is assembled.
  if (!plan || typeof plan !== "object" || plan.task_id !== c.manifest.task_id || plan.project_name !== c.manifest.project_name || plan.target_repo_root !== c.root) throw failure("CLOSE_PLAN_IDENTITY", "close plan identity mismatch");
  const expected = plan.mode === "planning" ? ["commit", "merge", "push", "cleanup"] : plan.mode === "post-cleanup-archive" ? ["archive", "push"]
    : plan.mode === "ordinary" && plan.pr?.status === "available" ? ["commit", "push-task", "pr", "merge", "archive", "push", "cleanup"] : ["commit", "merge", "archive", "push", "cleanup"];
  if (!same(plan.steps, expected)) throw failure("CLOSE_PLAN_ACTIONS", "close action set was changed");
  // A declared task-branch publication is part of the confirmed plan bytes; a
  // plan that still carries a declaration must keep it consistent with the
  // action set it belongs to. Old plans without the declaration stay readable.
  if (plan.task_branch_push !== undefined) {
    const push = plan.task_branch_push;
    if (!push || typeof push !== "object" || Array.isArray(push) || push.step !== "push-task" || push.operation !== "push"
      || push.branch !== plan.task_branch || push.remote !== plan.remote || push.ordering !== "before merge"
      || expected.includes("push-task")) throw failure("CLOSE_PLAN_ACTIONS", "the declared task-branch publication differs from the plan's action set");
  }
  if (plan.archive_before_commit !== (plan.mode === "ordinary")) throw failure("CLOSE_PLAN_ORDER", "archive_before_commit must be declared exactly for the ordinary delivery order");
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(plan.task_branch) || !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(plan.target_branch) || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(plan.remote)) throw failure("CLOSE_PLAN_REFS", "unsafe branch or remote");
  if (plan.worktree_root !== (plan.mode === "post-cleanup-archive" ? c.root : c.worktree)) throw failure("CLOSE_PLAN_WORKTREE", "close plan worktree differs from the registered task");
  if (plan.source?.remote_identity !== undefined) validateRemoteIdentity(plan.source.remote_identity);
  if (plan.source?.branch !== plan.task_branch || !c.explicit && plan.mode !== "post-cleanup-archive" && plan.task_branch !== `task/${c.manifest.project_name}/${c.manifest.task_id}`) throw failure("CLOSE_PLAN_REFS", "close source branch differs from the actual task scope");
  if (plan.pr?.status === "available" && (plan.pr.head !== plan.task_branch || plan.pr.base !== plan.target_branch)) throw failure("CLOSE_PLAN_REFS", "PR head/base differs from the planned task/target scope");
  safeRelative(plan.spec_source_path, "source"); safeRelative(plan.spec_archive_path, "archive");
  if (plan.spec_source_path !== `specs/${plan.task_id}` || plan.spec_archive_path !== `specs/archive/${plan.task_id}`) throw failure("ARCHIVE_SCOPE", "archive scope must be this task's materials");
  return plan;
}
function planBytes(c, planRef) {
  if (typeof planRef !== "string" || !isAbsolute(planRef) || planRef.includes("#") || resolve(planRef) !== planRef) throw failure("CLOSE_PLAN_REFERENCE", "a canonical plain close plan path without fragments is required");
  const base = closeEvidencePath(c.taskDir);
  if (dirname(planRef) !== base || !/^\d{4}-\d{2}-\d{2}-\d{3}-close-plan\.json$/.test(basename(planRef))) throw failure("CLOSE_PLAN_REFERENCE", "an explicit ordinary close plan evidence reference is required");
  return readFile(base, basename(planRef));
}
function readPlan(c, planRef) {
  return validatePlan(JSON.parse(planBytes(c, planRef)), c);
}
async function writeEvidence(c, slug, value) { return appendRecord(evidenceDirectory(c.taskDir), slug, "json", `${JSON.stringify(value, null, 2)}\n`); }
function closeActionScope(c, action) {
  const operation = action === "push-task" ? "push" : action;
  if (!OPERATIONS.has(operation)) throw failure("AUTH_OPERATION", "unsupported close action");
  return { operation, cwd: ["commit", "push-task", "pr"].includes(action) ? c.worktree : c.root };
}
function authorizationForPlan(c, operation, confirmationRef, branch) {
  const dir = authorizationDirectory(c.taskDir);
  const files = readdirSync(dir).filter((name) => new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-authorize-${operation}\\.json$`).test(name)).sort();
  const grants = files.map((name) => ({ path: join(dir, name), value: JSON.parse(readFile(dir, name)) }));
  const grant = grants.filter((row) => row.value.operation === operation && row.value.confirmation_ref === confirmationRef && (branch === undefined || row.value.branch === branch)).at(-1);
  if (!grant) throw failure("IRREVERSIBLE_AUTHORIZATION_REQUIRED", `no recorded authorization for ${operation} under this user-confirmed plan`);
  return grant;
}
function authorize(c, operation, action, input) {
  if (!OPERATIONS.has(operation)) throw failure("AUTH_OPERATION", "unsupported Git operation");
  const cwd = input.cwd ?? (operation === "commit" || (operation === "archive" && !input.targetArchive) ? input.worktree ?? c.worktree : c.root);
  const args = [AUTH, action, "--operation", operation, "--dir", authorizationDirectory(c.taskDir), action === "record" ? "--confirmation-ref" : "--step-id", action === "record" ? input.confirmationRef : input.stepId,
    ...(action === "consume" && input.authorizationRef !== undefined ? ["--authorization-ref", input.authorizationRef] : [])];
  try {
    const pointer = JSON.parse(execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
    const dir = authorizationDirectory(c.taskDir);
    if (typeof pointer.path !== "string" || !isAbsolute(pointer.path) || resolve(pointer.path) !== pointer.path || dirname(pointer.path) !== dir) throw failure("AUTHORIZATION_RECORD_PATH", "native authorization pointer is not inside this task's actual authorization directory");
    const expectedSlug = action === "consume" ? "consumed" : "authorize";
    if (!new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-${expectedSlug}-${operation}\\.json$`).test(basename(pointer.path))) throw failure("AUTHORIZATION_RECORD_PATH", "native authorization record filename differs from operation");
    if (action === "record") return pointer;
    // The CLI publishes only a real path. Read the actual immutable consume
    // bytes; do not invent wrapper fields or change the standalone protocol.
    return { ...JSON.parse(readFile(dir, basename(pointer.path))), path: pointer.path };
  }
  catch (error) { let native; try { native = JSON.parse(String(error.stderr)); } catch { throw error; } throw failure(native.code ?? "AUTHORIZATION_FAILED", native.message ?? String(error.stderr)); }
}
// Shape only: a declared-gap list must be an array of rows with a non-empty
// id. A row whose class is absent or blank is kept as `null` so the class
// decision happens at the execute gate, not while a plan is being written.
function parseGapTriage(value) {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value)) throw failure("GAP_TRIAGE_UNCLASSIFIED", "declared gap triage must be a list of {id, class} rows");
  return value.map((row) => {
    const id = row && typeof row === "object" && typeof row.id === "string" ? row.id.trim() : "";
    if (!id) throw failure("GAP_TRIAGE_UNCLASSIFIED", "every declared gap needs a non-empty id");
    return { id, class: typeof row.class === "string" && row.class.trim() ? row.class : null };
  });
}
// The single machine judgement: every declared gap carries one of the four
// closed classes. Only declarations are judged; the gate never reads materials
// to look for unreported gaps and never rejects a classified `incomplete`.
function assertGapTriage(plan) {
  const rows = plan.gap_triage ?? [];
  const unclassified = rows.filter((row) => !GAP_CLASSES.has(row.class))
    .map((row) => `${row.id}:${row.class ?? "(none)"}`);
  if (unclassified.length) {
    throw failure("GAP_TRIAGE_UNCLASSIFIED", `every declared gap needs one of ${[...GAP_CLASSES].join("/")}; unclassified: ${unclassified.join(", ")}`);
  }
}
export async function prepareDeliveryClosePlan({ taskDir, delivery = {}, closeMode, priorPlanRef, archiveDeclarationRef } = {}) {
  assertPostWriter(taskDir);
  if (priorPlanRef !== undefined || archiveDeclarationRef !== undefined) {
    if (!priorPlanRef || !archiveDeclarationRef) throw failure("ARCHIVE_DECLARATION", "post-cleanup archive requires explicit prior plan and human-readable declaration references");
    const c = contextForPlan(taskDir, priorPlanRef);
    const prior = readPlan(c, priorPlanRef);
    if (prior.mode !== "planning") throw failure("ARCHIVE_MODE", "post-cleanup archive requires a planning task's four-action close");
    realDirectory(dirname(resolve(archiveDeclarationRef)));
    const declaration = JSON.parse(readFile(dirname(resolve(archiveDeclarationRef)), basename(resolve(archiveDeclarationRef))));
    if (declaration.task_id !== c.manifest.task_id || declaration.workflow !== "build-prd" || typeof declaration.reply_text !== "string" || !/归档|\barchive\b/i.test(declaration.reply_text) || /不(?:要|得|能|应)?归档|禁止\s*归档|拒绝\s*归档|暂缓\s*归档|别\s*归档|暂不|do not|not yet/i.test(declaration.reply_text)) throw failure("ARCHIVE_DECLARATION", "a real explicit archive instruction for this planning task is required");
    if (Array.isArray(declaration.step_results) && declaration.step_results.some(row => ["incomplete", "unavailable", "failed", "error", "in_progress", "unknown", "blocked", "cancelled", "pending", "running", "not_started"].includes(row.status))) throw failure("ARCHIVE_DECLARATION_INCOMPLETE", "the declared planning result still reports unfinished work");
    const physical = await inspectDeliveryCloseState({ taskDir, planRef: priorPlanRef });
    if (!physical.facts.merge || !physical.facts.push || !physical.facts.cleanup?.removed) throw failure("ARCHIVE_PHYSICAL_STATE", "planning delivery and owned cleanup must actually precede post-cleanup archive");
    const head = branchOid(c.root, prior.target_branch);
    await assertCleanTarget({ root: c.root, target: c.root, baseline: head, expectBranch: prior.target_branch });
    realDirectory(join(c.root, prior.spec_source_path));
    if (existsSync(join(c.root, prior.spec_archive_path))) throw failure("ARCHIVE_SCOPE", "archive target already exists");
    const source = { ...sourceState(c.root, prior.task_id), remote_identity: remoteIdentity(c, prior.remote) };
    const plan = { ...prior, mode: "post-cleanup-archive", archive_before_commit: false, worktree_root: c.root, task_branch: prior.target_branch, target_head: head,
      remote_target_head: remoteOid(c.root, prior.remote, prior.target_branch).oid, remote_task_head: null,
      source, preserve_existing_workspace: true, steps: ["archive", "push"], archive_declaration_ref: archiveDeclarationRef, created_at: new Date().toISOString() };
    validatePlan(plan, c);
    return { plan, plan_ref: await writeEvidence(c, "close-plan", plan), quality_status: "unknown" };
  }
  const c = context(taskDir, { targetBranch: delivery.target_branch ?? "main" }); const source = sourceState(c.worktree, c.manifest.task_id);
  // A build-code close must point at the actual immutable final report and the
  // report must carry the fixed four-fact table. Non-build-code tasks without
  // one stay readable and record the skip explicitly.
  const buildCodeTask = c.facts.some((row) => row.record_kind === "stage" && row.stage === STAGE.BUILD_CODE);
  let finalReport = { status: "not_applicable" };
  if (delivery.final_report_ref !== undefined || buildCodeTask) {
    if (delivery.final_report_ref === undefined || delivery.final_report_ref === null || delivery.final_report_ref === "") {
      throw failure("FINAL_REPORT_FACTS_INCOMPLETE", "a build-code close requires delivery.final_report_ref pointing at the actual final report");
    }
    finalReport = checkFinalReportFacts(c.taskDir, delivery.final_report_ref);
  }
  let taskType = "unknown";
  try { taskType = readTaskTypeFromDecisionLog(readFile(c.worktree, `specs/${c.manifest.task_id}/decision-log.md`).toString("utf8")); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  const mode = taskType === "规划任务" ? "planning" : closeMode ?? delivery.close_mode ?? "ordinary";
  if (!["ordinary", "planning"].includes(mode)) throw failure("CLOSE_MODE", "unsupported close mode");
  const taskBranch = git(c.worktree, ["branch", "--show-current"]), targetBranch = delivery.target_branch ?? "main", remote = delivery.remote ?? "origin";
  source.remote_identity = remoteIdentity(c, remote);
  if (delivery.task_branch !== undefined && delivery.task_branch !== taskBranch) throw failure("CLOSE_TASK_BRANCH", "declared task branch differs from actual Git");
  const baseline = branchOid(c.root, targetBranch); if (!baseline) throw failure("TARGET_UNAVAILABLE", "target branch is absent");
  const remoteTarget = remoteOid(c.root, remote, targetBranch);
  if (remoteTarget.status !== "available") throw failure("REMOTE_TARGET_UNAVAILABLE", remoteTarget.reason);
  if (remoteTarget.oid !== baseline) throw failure("TARGET_REMOTE_HEAD_MISMATCH", "target branch differs from its remote before planning");
  await assertCleanTarget({ root: c.root, target: c.root, baseline, expectBranch: targetBranch });
  const pr = mode === "ordinary" ? preparePr(c, delivery.pr, { baseline, source, head: taskBranch, base: targetBranch, remote, finalReport }) : null;
  // The ordinary non-PR route publishes the task branch as a named sub-step of
  // the single push authorization. The displayed plan declares it, so the
  // confirmation binds an action the user can actually read.
  const taskBranchPush = mode === "ordinary" && pr?.status !== "available"
    ? { step: "push-task", operation: "push", branch: taskBranch, remote, ordering: "before merge", scope: "this plan's push authorization" } : undefined;
  // Same conditional-expansion shape as `task_branch_push`: a caller that does
  // not declare gaps writes no key, so old plans and fixtures keep their bytes.
  const gapTriage = parseGapTriage(delivery.gap_triage);
  const plan = { task_id: c.manifest.task_id, project_name: c.manifest.project_name, mode, archive_before_commit: mode === "ordinary", target_repo_root: c.root,
    worktree_root: c.worktree, task_branch: taskBranch, target_branch: targetBranch, target_head: baseline,
    remote, remote_target_head: remoteTarget.oid, remote_task_head: remoteOid(c.root, remote, taskBranch).oid,
    spec_source_path: delivery.spec_source_path ?? `specs/${c.manifest.task_id}`, spec_archive_path: delivery.spec_archive_path ?? `specs/archive/${c.manifest.task_id}`,
    preserve_existing_workspace: c.explicit, source, steps: mode === "planning" ? ["commit", "merge", "push", "cleanup"]
      : pr?.status === "available" ? ["commit", "push-task", "pr", "merge", "archive", "push", "cleanup"] : ["commit", "merge", "archive", "push", "cleanup"],
    ...(taskBranchPush ? { task_branch_push: taskBranchPush } : {}), ...(gapTriage ? { gap_triage: gapTriage } : {}), ...(pr ? { pr } : {}),
    final_report: finalReport.status === "ok" ? { ref: finalReport.ref, status: "ok", format: finalReport.format, sha256: finalReport.sha256 } : "not_applicable",
    known_gaps: delivery.known_gaps ?? [], created_at: new Date().toISOString() };
  validatePlan(plan, c);
  realDirectory(join(c.worktree, plan.spec_source_path));
  const planRef = await writeEvidence(c, "close-plan", plan);
  return { plan, plan_ref: planRef, quality_status: "unknown" };
}
// Facts are passive historical input: only actual stage rows determine close identity.
export function closeConfirmationStage(taskDir) {
  const stages = new Set(readTaskFacts(taskDir).filter(row => row.record_kind === "stage").map(row => row.stage));
  for (const stage of [STAGE.BUILD_CODE, STAGE.BUILD_PRD, STAGE.BUILD_PLAN, STAGE.MAKE_DECISION]) if (stages.has(stage)) return stage;
  // Historical stage labels remain passive input; a terminal-only old task belongs to the current implementation route.
  if (stages.has(RETIRED_STAGE_VERIFY_CODE)) return STAGE.BUILD_CODE;
  throw failure("CLOSE_CONFIRMATION_STAGE_UNAVAILABLE", "close confirmation requires an actual task stage fact");
}
export async function confirmClosePlan({ taskDir, planRef, outcome = "confirmed", replyText } = {}) {
  assertPostWriter(taskDir);
  const c = contextForPlan(taskDir, planRef); const plan = readPlan(c, planRef);
  const task=openTask(c.taskDir,{projectName:c.manifest.project_name,taskId:c.manifest.task_id});
  if (plan.mode === "post-cleanup-archive") c.worktree = c.root;
  else realDirectory(c.worktree);
  if (!["confirmed", "rejected", "timeout"].includes(outcome)) throw failure("CONFIRMATION_OUTCOME", "unsupported close decision");
  if (outcome === "timeout") {
    if (replyText !== undefined && replyText !== "") throw failure("CONFIRMATION_REPLY", "timeout must not invent a human reply");
    return { status: "blocked", outcome, confirmation_ref: await task.appendRecord({dir:"quality/evidence/close",slug:"close-timeout",ext:"json",bytes:JSON.stringify({ plan_ref: planRef, outcome, recorded_at: new Date().toISOString() },null,2)+"\n"}) };
  }
  const bytes = planBytes(c, planRef);
  if (!same(validatePlan(JSON.parse(bytes), c), plan)) throw failure("CLOSE_PLAN_CHANGED", "close plan changed while its confirmation was prepared");
  const remote = remoteIdentity(c, plan.remote);
  if (plan.source.remote_identity !== undefined && !same(remote, plan.source.remote_identity)) throw failure("REMOTE_SCOPE_CHANGED", "actual remote destinations differ from the displayed plan source");
  const value = await task.recordConfirmation({ stage: closeConfirmationStage(c.taskDir), decision: outcome, reply: replyText, materialRefs: [planRef, `${planRef}#sha256=${digest(bytes)}`, `${planRef}#remote=${encodeURIComponent(JSON.stringify(remote))}`] }, { cwd: c.worktree });
  if (!same(remoteIdentity(c, plan.remote), remote)) throw failure("REMOTE_SCOPE_CHANGED", "remote destinations changed while their confirmation was recorded; original reply remains unchanged");
  if (!planBytes(c, planRef).equals(bytes)) throw failure("CLOSE_PLAN_CHANGED", "close plan changed while its confirmation was recorded; original reply remains unchanged");
  return { status: outcome === "confirmed" ? "confirmed" : "blocked", outcome, confirmation_ref: value.path, record: value };
}
function acceptedConfirmation(c, planRef, confirmationRef, expectedPlan) {
  const root = dirname(resolve(confirmationRef));
  const roots = [join(c.taskDir, "quality", "evidence", "human-confirmations"), join(c.taskDir, "quality", "confirmations")];
  if (!roots.includes(root)) throw failure("CONFIRMATION_REFERENCE", "confirmation must be this task's explicit native record");
  // Old confirmation originals are read in place; new writes use evidence only.
  const value = JSON.parse(readFile(root, resolve(confirmationRef).slice(root.length + 1)));
  const stage = closeConfirmationStage(c.taskDir);
  const matchesStage = value.stage === stage || value.stage === RETIRED_STAGE_VERIFY_CODE;
  if (value.decision !== "confirmed" || !matchesStage || !value.reply || !Array.isArray(value.material_refs) || !value.material_refs.includes(planRef)) throw failure("CONFIRMATION_REJECTED", "confirmed verbatim user reply for this plan is required");
  const fragments = value.material_refs.filter(ref => typeof ref === "string" && ref.startsWith(`${planRef}#`));
  const bindings = fragments.filter(ref => ref.startsWith(`${planRef}#sha256=`));
  const remotes = fragments.filter(ref => ref.startsWith(`${planRef}#remote=`));
  if (bindings.length !== 1 || !/^sha256=[a-f0-9]{64}$/.test(bindings[0].slice(planRef.length + 1))) throw failure("CONFIRMATION_CONTENT_UNKNOWN", "the original reply does not identify exact close plan bytes; display the current plan for an actual confirmation before new actions");
  if (remotes.length !== 1 || fragments.length !== 2) throw failure("CONFIRMATION_REMOTE_UNKNOWN", "the original reply does not identify exact remote destinations; display the actual remote scope for confirmation before new actions");
  const bytes = planBytes(c, planRef);
  if (bindings[0] !== `${planRef}#sha256=${digest(bytes)}`) throw failure("CONFIRMATION_PLAN_CHANGED", "close plan bytes differ from the original confirmed material");
  const current = validatePlan(JSON.parse(bytes), c);
  let confirmedRemote;
  try { confirmedRemote = validateRemoteIdentity(JSON.parse(decodeURIComponent(remotes[0].slice(`${planRef}#remote=`.length)))); }
  catch { throw failure("CONFIRMATION_REMOTE_UNKNOWN", "confirmed remote material reference is malformed"); }
  if (remotes[0] !== `${planRef}#remote=${encodeURIComponent(JSON.stringify(confirmedRemote))}` || current.source.remote_identity !== undefined && !same(confirmedRemote, current.source.remote_identity)
      || !same(remoteIdentity(c, current.remote), confirmedRemote)) throw failure("REMOTE_SCOPE_CHANGED", "actual remote destinations differ from the original confirmed scope");
  if (expectedPlan && !same(current, expectedPlan)) throw failure("CLOSE_PLAN_CHANGED", "executing close plan differs from the confirmed current material");
  return value;
}
export async function authorizeClosePlan({ taskDir, planRef, confirmationRef, operations } = {}) {
  assertPostWriter(taskDir);
  const c = contextForPlan(taskDir, planRef); const plan = readPlan(c, planRef);
  if (plan.mode === "post-cleanup-archive") c.worktree = c.root; else realDirectory(c.worktree);
  acceptedConfirmation(c, planRef, confirmationRef, plan);
  const chosen = operations ?? plan.steps;
  if (!Array.isArray(chosen) || chosen.some((op) => !plan.steps.includes(op))) throw failure("AUTH_SCOPE", "authorization exceeds the displayed close plan");
  // The declared task-branch publication is recorded with the actions that can
  // perform it (merge publishes it before merging; push is its own scope). Its
  // own step id keeps a separate receipt from the target push.
  const declared = plan.task_branch_push && (chosen.includes("merge") || chosen.includes("push")) ? ["push-task"] : [];
  return [...new Set([...chosen, ...declared])].map((action) => {
    const { operation, cwd } = closeActionScope(c, action);
    acceptedConfirmation(c, planRef, confirmationRef, plan);
    return authorize(c, operation, "record", { confirmationRef, targetArchive: true, cwd });
  });
}
const PR_READ_FIELDS = "headRefName,baseRefName,headRefOid,url,number";
function readPrCommand(c, plan, args) {
  const result = prCommand(existsSync(c.worktree) ? c.worktree : c.root, [...args, "--repo", prRepository(c, plan.remote)]);
  if (result.error || result.status !== 0) throw failure("GIT_COMMAND_FAILED", `gh ${args.slice(0, 2).join(" ")} read failed: ${result.error?.code ?? `exit ${result.status ?? "unknown"}`}`);
  try { return JSON.parse(result.stdout); }
  catch { throw failure("GIT_COMMAND_FAILED", "GitHub PR read returned invalid JSON"); }
}
function matchingPr(c, plan, sourceHead, url) {
  const repository = prRepository(c, plan.remote);
  const identifyUrl = value => {
    const match = typeof value === "string" ? value.match(/^https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)\/pull\/([1-9]\d*)$/) : null;
    if (!match || match[1].toLowerCase() !== repository.toLowerCase()) throw failure("GIT_COMMAND_FAILED", "PR URL differs from the actual remote repository");
    return Number(match[2]);
  };
  if (url !== undefined) identifyUrl(url);
  const listed = url ? [readPrCommand(c, plan, ["pr", "view", url, "--json", PR_READ_FIELDS])]
    : readPrCommand(c, plan, ["pr", "list", "--head", plan.pr.head, "--base", plan.pr.base, "--state", "all", "--json", PR_READ_FIELDS]);
  if (!Array.isArray(listed)) throw failure("GIT_COMMAND_FAILED", "GitHub PR list returned an invalid shape");
  const matching = listed.filter(row => row?.headRefName === plan.pr.head && row?.baseRefName === plan.pr.base);
  if (matching.length > 1) throw failure("GIT_COMMAND_FAILED", "multiple PRs match the planned head/base; inspect before retry");
  if (!matching.length) return null;
  const row = matching[0];
  if (row.headRefOid !== sourceHead || !Number.isSafeInteger(row.number) || row.number < 1 || identifyUrl(row.url) !== row.number || url !== undefined && row.url !== url) throw failure("GIT_COMMAND_FAILED", "PR head/base/OID/requested URL readback differs from the delivered task");
  return { head: row.headRefName, base: row.baseRefName, url: row.url };
}
function cleanupWasSent(c, plan, planRef, targetHead) {
  if (!actionFacts(c, planRef).some(row => row.operation === "cleanup" && row.status === "failed")) return false;
  const dir = realDirectory(join(c.taskDir, "quality", "evidence", "git-authorizations"));
  return readdirSync(dir).filter(name => /^\d{4}-\d{2}-\d{2}-\d{3}-consumed-cleanup\.json$/.test(name)).some(name => {
    const consumed = JSON.parse(readFile(dir, name));
    if (consumed.operation !== "cleanup" || consumed.step_id !== `${planRef}:cleanup`) return false;
    if (dirname(consumed.authorization_ref) !== dir) throw failure("AUTH_SCOPE_CONSUMPTION", "cleanup consumption grant is outside this task");
    const grant = JSON.parse(readFile(dir, basename(consumed.authorization_ref)));
    if (grant.operation !== "cleanup" || grant.branch !== plan.target_branch || grant.head !== targetHead) return false;
    acceptedConfirmation(c, planRef, grant.confirmation_ref, plan);
    return true;
  });
}
export async function inspectDeliveryCloseState({ taskDir, planRef } = {}) {
  const c = planRef ? contextForPlan(taskDir, planRef) : context(taskDir, { worktreeRequired: false });
  if (!planRef) return { status: "not_started", task_id: c.manifest.task_id, quality_status: "unknown", facts: {}, physical_delivery_status: derivePhysicalDeliveryStatus({ plan: null, facts: {}, step_records: [] }).status };
  const plan = readPlan(c, planRef);
  const readErrors = [];
  const check = (result, label, absentStatus) => {
    if (result.status !== 0 && result.status !== absentStatus) readErrors.push(`${label}: ${result.stderr?.trim() || `exit ${result.status ?? "unknown"}`}`);
    return result.status === 0;
  };
  const branch = name => {
    const present = git(c.root, ["show-ref", "--verify", "--quiet", `refs/heads/${name}`], { optional: true });
    if (!check(present, `branch ${name}`, 1)) return null;
    const oid = git(c.root, ["rev-parse", "--verify", `refs/heads/${name}^{commit}`], { optional: true });
    return check(oid, `branch HEAD ${name}`) ? oid.stdout.trim() : null;
  };
  const target = branch(plan.target_branch), task = branch(plan.task_branch);
  if (!target) readErrors.push("target branch HEAD is unavailable");
  const remote = remoteOid(c.root, plan.remote, plan.target_branch), remoteTask = remoteOid(c.root, plan.remote, plan.task_branch);
  if (remote.status === "unavailable") readErrors.push(remote.reason);
  if (remoteTask.status === "unavailable") readErrors.push(remoteTask.reason);
  const actions = actionFacts(c, planRef);
  const commitAction = actions.find(row => row.operation === "commit" && row.status === "completed");
  const validOid = value => typeof value === "string" && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
  const existingHead = row => validOid(row.source_head) && git(c.root, ["cat-file", "-e", `${row.source_head}^{commit}`], { optional: true }).status === 0;
  let sourceCommit = task ?? actions.filter(row => row.status === "completed" && existingHead(row)).at(-1)?.source_head ?? commitAction?.source_head ?? plan.source.head;
  let sourceAnchor = task ?? (remoteTask.status === "available" ? remoteTask.oid : null);
  if (plan.steps.includes("pr") && !sourceAnchor) {
    try {
      const listed = readPrCommand(c, plan, ["pr", "list", "--head", plan.pr.head, "--base", plan.pr.base, "--state", "all", "--json", PR_READ_FIELDS]);
      if (!Array.isArray(listed)) throw failure("GIT_COMMAND_FAILED", "PR source anchor list has invalid shape");
      const matching = listed.filter(row => row?.headRefName === plan.pr.head && row?.baseRefName === plan.pr.base);
      if (matching.length > 1) throw failure("GIT_COMMAND_FAILED", "PR source anchor is ambiguous");
      if (matching.length === 1 && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(matching[0].headRefOid)) {
        matchingPr(c, plan, matching[0].headRefOid, matching[0].url);
        sourceAnchor = matching[0].headRefOid;
      }
    } catch (error) { readErrors.push(error.message); }
  }
  if (plan.steps.includes("pr") && sourceAnchor) sourceCommit = sourceAnchor;
  const sourceAvailable = check(git(c.root, ["cat-file", "-e", `${sourceCommit}^{commit}`], { optional: true }), "source commit object");
  const merged = Boolean(target && sourceAvailable && check(git(c.root, ["merge-base", "--is-ancestor", sourceCommit, target], { optional: true }), "source/target ancestry", 1));
  const archiveReadback = verifyArchiveReadback(c.root, plan, target ?? plan.target_head, commitAction?.archive);
  const archive = archiveReadback.status === "ok";
  let existing = false, cleanupScan;
  try {
    try { lstatSync(plan.worktree_root); existing = true; } catch (error) { if (error.code !== "ENOENT") throw error; }
    if (existing) {
      realDirectory(plan.worktree_root);
      cleanupScan = inspectWorktreeCleanup(plan.worktree_root);
    }
  } catch (error) { readErrors.push(`worktree read: ${error.message}`); }
  // The two commits are read from the same action records the claims reader
  // uses: the source from a completed commit, the target only from a completed
  // merge (a commit action's target_head is the pre-merge tip, not a target).
  const commitFacts = deliveryCommit({ actions, repo: c.root });
  const facts = { delivery_committed: sourceAvailable && Boolean(commitAction || task) && (plan.source.changes.length === 0 || sourceCommit !== plan.source.head),
    source_commit: commitFacts.source_commit, target_commit: commitFacts.target_commit,
    target_commit_reason: commitFacts.target_commit_reason, delivered: commitFacts.delivered,
    merge: Boolean(merged), archive,
    push: remote.status === "available" && remote.oid === target, worktree_cleanup: plan.preserve_existing_workspace ? false : !existing,
    formal_cleanup_safe: !existing || cleanupScan?.safe === true, branch_cleanup: plan.preserve_existing_workspace ? false : task === null,
    remote_branch_cleanup: plan.preserve_existing_workspace ? false : remoteTask.status === "absent",
    cleanup: plan.preserve_existing_workspace ? { skipped: true, reason: "existing workspace is not task-owned" } : { removed: !existing && task === null } };
  let pr;
  if (plan.steps.includes("pr")) {
    const pushed = actions.filter(row => row.operation === "push-task" && row.status === "completed").at(-1);
    let partialCleanup = false;
    if (remoteTask.status === "absent" && !facts.cleanup?.removed && merged && archive && facts.push && facts.formal_cleanup_safe) {
      try { partialCleanup = cleanupWasSent(c, plan, planRef, target); }
      catch (error) { readErrors.push(error.message); }
    }
    facts.task_branch_pushed = remoteTask.status === "unavailable" ? null : Boolean(pushed && pushed.source_head === sourceCommit
      && (remoteTask.oid === sourceCommit || remoteTask.status === "absent" && (facts.cleanup?.removed || partialCleanup) && merged && facts.push));
    const opened = actions.filter(row => row.operation === "pr" && row.status === "completed" && row.pr?.url).at(-1);
    try {
      const actual = matchingPr(c, plan, sourceCommit, opened?.pr.url);
      facts.pull_request_opened = Boolean(actual);
      pr = actual ? { status: "available", ...actual, reason: null } : { status: "absent", head: plan.pr.head, base: plan.pr.base, url: null, reason: "no matching PR was read back" };
    } catch (error) {
      readErrors.push(error.message);
      facts.pull_request_opened = null;
      pr = { status: "unavailable", head: plan.pr.head, base: plan.pr.base, url: null, reason: error.message };
    }
    if (remoteTask.status === "unavailable") pr = { ...pr, status: "unavailable", reason: remoteTask.reason };
  }
  const pushes = pushReceipts(c, planRef);
  if (!plan.steps.includes("pr") && plan.archive_before_commit === true) {
    // The task-branch push is a separate native action. Its receipt is the
    // immutable consumed grant; the remote ref alone cannot carry the branch.
    const receipt = pushes.find(row => row.branch === plan.task_branch && row.head === sourceCommit);
    const published = remoteTask.status === "available" && remoteTask.oid === sourceCommit;
    const cleanupDone = actions.some(row => row.operation === "cleanup" && row.status === "completed");
    // Consumed authorization is issued before the native send, so it is not
    // by itself proof of publication. A remote-equivalent OID before cleanup
    // is; after cleanup the completed cleanup action is the postcondition.
    facts.task_branch_pushed = Boolean(receipt) && (published || cleanupDone);
  }
  let verifiedActions = actions;
  if (plan.steps.includes("pr")) {

    const selected = [], oid = value => typeof value === "string" && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
    const object = value => {
      if (!oid(value)) return false;
      const result = git(c.root, ["cat-file", "-e", `${value}^{commit}`], { optional: true });
      if (result.status !== 0 && !/not a valid object|bad object|could not get object|Not a valid object/i.test(result.stderr ?? "")) readErrors.push(`action object read: ${result.stderr || result.status}`);
      return result.status === 0;
    };
    const ancestor = (before, after) => object(before) && object(after) && check(git(c.root, ["merge-base", "--is-ancestor", before, after], { optional: true }), "action ancestry", 1);
    const archiveAt = value => {
      const result = git(c.root, ["ls-tree", "--name-only", value, "--", plan.spec_archive_path], { optional: true });
      return check(result, "action archive tree") && result.stdout.trim() !== "";
    };
    let priorTarget = plan.target_head, afterIndex = -1;
    for (const operation of plan.steps) {
      const candidates = actions.map((row, index) => ({ row, index })).filter(({ row, index }) => index > afterIndex && row.operation === operation && row.status === "completed").reverse();
      const picked = candidates.find(({ row }) => {
        if (!sourceAnchor || row.source_head !== sourceAnchor || !object(row.source_head) || !object(row.target_head) || !ancestor(plan.source.head, sourceAnchor)) return false;
        if (operation === "commit") {
          if (row.target_head !== plan.target_head || plan.source.changes.length && sourceAnchor === plan.source.head) return false;
          return plan.source.changes.every(change => {
            const archived = plan.archive_before_commit === true && pathUnder(plan.spec_source_path, change.path) ? `${plan.spec_archive_path}${change.path.slice(plan.spec_source_path.length)}` : change.path;
            if (change.sha256 === null) {
              const result = git(c.root, ["ls-tree", "--name-only", sourceAnchor, "--", archived], { optional: true });
              return check(result, "committed deletion tree") && result.stdout.trim() === "";
            }
            const blob = spawnSync("git", ["show", `${sourceAnchor}:${archived}`], { cwd: c.root, env: gitEnv(), maxBuffer: 256 * 1024 * 1024 });
            if (blob.error) { readErrors.push(`committed planned blob: ${blob.error.message}`); return false; }
            return check({ ...blob, stderr: blob.stderr?.toString("utf8") }, "committed planned blob") && digest(blob.stdout) === change.sha256;
          });
        }
        if (["push-task", "pr"].includes(operation)) return row.target_head === priorTarget
          && (operation === "push-task" ? facts.task_branch_pushed === true : facts.pull_request_opened === true && row.pr?.url === pr?.url && row.pr?.head === plan.pr.head && row.pr?.base === plan.pr.base);
        if (operation === "merge") return ancestor(priorTarget, row.target_head) && ancestor(sourceAnchor, row.target_head) && ancestor(row.target_head, target);
        if (operation === "archive") return ancestor(priorTarget, row.target_head) && ancestor(row.target_head, target) && archiveAt(row.target_head);
        if (operation === "push") return row.target_head === target && row.target_head === remote.oid && row.target_head === priorTarget;
        if (operation === "cleanup") return row.target_head === priorTarget && row.target_head === target && facts.cleanup?.removed === true && facts.push === true;
        return false;
      });
      if (!picked) break;
      selected.push(picked.row); afterIndex = picked.index; priorTarget = picked.row.target_head;
    }
    // Only the local reader input excludes unverified successful rows. The
    // immutable original action view, including failed/tampered bytes, stays.
    verifiedActions = actions.filter(row => row.status !== "completed" || selected.includes(row));
  } else if (plan.archive_before_commit === true) {
    const selected = [], oid = value => typeof value === "string" && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
    const object = value => {
      if (!oid(value)) return false;
      const result = git(c.root, ["cat-file", "-e", `${value}^{commit}`], { optional: true });
      if (result.status !== 0 && !/not a valid object|bad object|could not get object|Not a valid object/i.test(result.stderr ?? "")) readErrors.push(`action object read: ${result.stderr || result.status}`);
      return result.status === 0;
    };
    const ancestor = (before, after) => object(before) && object(after) && check(git(c.root, ["merge-base", "--is-ancestor", before, after], { optional: true }), "action ancestry", 1);
    let priorTarget = plan.target_head, afterIndex = -1;
    for (const operation of plan.steps) {
      const candidates = actions.map((row, index) => ({ row, index })).filter(({ row, index }) => index > afterIndex && row.operation === operation && row.status === "completed").reverse();
      const picked = candidates.find(({ row }) => {
        if (!object(row.source_head) || !object(row.target_head)) return false;
        if (operation === "commit") {
          if (row.target_head !== plan.target_head || !facts.delivery_committed || existsSync(c.worktree) && entries(c.worktree).length || plan.source.changes.length && row.source_head === plan.source.head) return false;
          const blobs = plan.source.changes.every(change => {
            const archived = pathUnder(plan.spec_source_path, change.path) ? `${plan.spec_archive_path}${change.path.slice(plan.spec_source_path.length)}` : change.path;
            if (change.sha256 === null) return git(c.root, ["ls-tree", "--name-only", row.source_head, "--", archived]).trim() === "";
            const blob = spawnSync("git", ["show", `${row.source_head}:${archived}`], { cwd: c.root, env: gitEnv(), maxBuffer: 256 * 1024 * 1024 });
            return !blob.error && blob.status === 0 && digest(blob.stdout) === change.sha256;
          });
          return blobs && verifyArchiveReadback(c.root, plan, row.source_head, row.archive).status === "ok";
        }
        if (operation === "merge") return ancestor(priorTarget, row.target_head) && ancestor(row.source_head, row.target_head) && ancestor(row.target_head, target);
        if (operation === "archive") {
          const commitRow = selected.find(entry => entry.operation === "commit");
          return row.target_head === priorTarget && verifyArchiveReadback(c.root, plan, row.target_head, commitRow?.archive).status === "ok";
        }
        if (operation === "push") return row.target_head === target && row.target_head === remote.oid;
        if (operation === "cleanup") return row.target_head === target && facts.cleanup?.removed === true && facts.push === true;
        return false;
      });
      if (!picked) break;
      selected.push(picked.row); afterIndex = picked.index; priorTarget = picked.row.target_head;
    }
    verifiedActions = actions.filter(row => row.status !== "completed" || selected.includes(row));
  }
  const physical = derivePhysicalDeliveryStatus({ task_id: plan.task_id, plan, facts, step_records: verifiedActions, workspace_mode: c.manifest.workspace_mode,
    ...(readErrors.length ? { read_error: readErrors.join("; ") } : {}) });
  // Read-only projection of the two delivery claims. Quality stays "unknown"
  // as before; this field never becomes a close or Git permit by itself.
  let deliveryClaims;
  try { deliveryClaims = readDeliveryClaims({ taskPath: c.taskDir }); }
  catch (error) { deliveryClaims = { status: "unavailable", reason: error.message, claims: {} }; }
  // A step-evidence gap recorded by this plan's close is a known gap, not a
  // rejection: status reads the original so a reader can name what is missing.
  const stepGap = stepEvidenceReceipt(c, planRef);
  return { task_id: plan.task_id, plan_ref: planRef, facts, remote, pushes, graph: graphReadback(c, planRef), archive_readback: archiveReadback, step_records: actions, quality_status: "unknown", delivery_claims: deliveryClaims, known_gaps: plan.known_gaps, ...(stepGap ? { step_evidence_gap: { ...stepGap.row, receipt_ref: stepGap.path } } : {}), ...(readErrors.length ? { read_error: readErrors.join("; ") } : {}), ...(pr ? { pr } : {}), physical_delivery_status: physical.status };
}
export async function executeClosePlan({ taskDir, planRef, confirmationRef, signal, until, graphTimeoutMs } = {}) {
  assertPostWriter(taskDir);
  const c = contextForPlan(taskDir, planRef); const plan = readPlan(c, planRef);
  if (until !== undefined && !plan.steps.includes(until)) throw failure("AUTH_SCOPE", "close cutoff must be an action in the confirmed plan");
  // The ordinary non-PR route publishes the task branch during merge. A plan
  // that does not declare that publication cannot push under a scope its user
  // never saw; the current plan is re-prepared instead.
  if (plan.mode === "ordinary" && plan.archive_before_commit === true && !plan.steps.includes("push-task") && !plan.task_branch_push) {
    throw failure("PUSH_STEP_UNDECLARED", "the confirmed plan does not declare the task-branch publication; display a current plan before publishing");
  }
  if (plan.mode === "post-cleanup-archive") c.worktree = c.root;
  else if (existsSync(c.worktree)) realDirectory(c.worktree);
  else if (plan.preserve_existing_workspace || !cleanupWasSent(c, plan, planRef, branchOid(c.root, plan.target_branch))) throw failure("CLEANUP_UNSAFE", "missing task worktree is not covered by a prior authorized cleanup");
  acceptedConfirmation(c, planRef, confirmationRef, plan);
  const directory = evidenceDirectory(c.taskDir);
  // The declared-step gap is captured out of the lock callback so every return
  // path (completed, partial, cancelled, failed) carries the same fact.
  let stepEvidenceGap = null;
  const result = await withLock(dirname(directory), "close.execution", async () => {
    // Both declaration layers run inside the close lock before the first close
    // action record, in the documented order 缺步判定 → 缺口分诊 (identity and
    // authorization were judged above). Reading them under the lock keeps the
    // facts from changing between judgement and record. The declared-step gate
    // is the execution-path counterpart of the early gate in closeDelivery, so
    // prepare→confirm→manual-close→execute cannot bypass it; the confirmed
    // plan's `target_branch` is authoritative here, and the early gate's
    // delivery hint never overrides this judgement.
    stepEvidenceGap = await assertDeclaredStepsComplete(taskDir, { target_branch: plan.target_branch }, { recordClaim: "不写本次 close 动作记录、不发起 Git 动作" });
    assertGapTriage(plan);
    // A gap is written as one ordinary close evidence original once the plan's
    // own declaration gate passed and before any close action runs. A plan
    // refused by gap triage stays untouched, exactly as before: no record is
    // written for a close that never started. The written original is the only
    // new state: status reads it back and the returning payload carries it.
    if (stepEvidenceGap) {
      stepEvidenceGap.receipt_ref = await writeEvidence(c, "close-steps", { plan_ref: planRef, ...stepEvidenceGap, recorded_at: new Date().toISOString() });
    }
    // The two delivery claims (implemented / verified) are re-read from their
    // gate originals before any Git action. A failed or missing claim rejects
    // the close instead of publishing a success it cannot source; nothing is
    // deleted on rejection.
    const claims = readDeliveryClaims({ taskPath: c.taskDir });
    const failedClaims = Object.entries(claims.claims).filter(([, value]) => value.status !== "pass");
    if (claims.required && failedClaims.length) {
      const message = `close refuses the unproven delivery claims [${failedClaims.map(([, value]) => value.code ?? "UNCODED").join(",")}]: ${failedClaims.map(([name, value]) => `${name} (${value.reasons.join("; ")})`).join(" | ")}`;
      const ref = await writeEvidence(c, "close-action", { operation: "claims", status: "failed", plan_ref: planRef,
        error: { code: "DELIVERY_CLAIMS_REJECTED", message }, recorded_at: new Date().toISOString() });
      return { status: "failed", operation: "claims", error: { code: "DELIVERY_CLAIMS_REJECTED", message }, failure_ref: ref, records: [],
        physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
    }
    // The P8/T026 closeout consumers are read by the same claims projection. A
    // closeout that has started but cannot be read as a pass is `fail`: the
    // close names every gap and stops instead of delivering over it. The
    // not-started fact stays a report, not a rejection, so older close shapes
    // keep their existing semantics.
    if (claims.closeout?.status === "fail") {
      const gaps = claims.closeout.gaps ?? [];
      const message = `close refuses the unclosed closeout gaps [${gaps.length}]: ${gaps.join("; ")}`;
      const ref = await writeEvidence(c, "close-action", { operation: "closeout", status: "failed", plan_ref: planRef,
        error: { code: "CLOSEOUT_GAPS_REJECTED", message }, recorded_at: new Date().toISOString() });
      return { status: "failed", operation: "closeout", error: { code: "CLOSEOUT_GAPS_REJECTED", message }, failure_ref: ref, records: [],
        physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
    }
    let sourceHead = plan.source.head, targetHead = plan.target_head;
    const records = [];
    const priorActions = actionFacts(c, planRef);
    const validOid = value => typeof value === "string" && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
    // Any verified completed action is an actual original: resume from it
    // instead of re-running already published work. Failed rows stay visible.
    const shouldReplayActions = priorActions.some(row => row.status === "completed");
    if (shouldReplayActions) {
      const physical = await inspectDeliveryCloseState({ taskDir, planRef });
      if (physical.physical_delivery_status === "unavailable") throw failure("REMOTE_UNAVAILABLE", physical.pr?.reason ?? physical.remote.reason ?? "required close readback is unavailable");
      const actualSourceBranch = branchOid(c.root, plan.task_branch), actualTarget = branchOid(c.root, plan.target_branch);
      const failedCleanup = priorActions.filter(row => row.operation === "cleanup" && row.status === "failed").at(-1);
      const cleanupRetrySource = failedCleanup?.source_head;
      const retrySourceIsKnown = !actualSourceBranch && validOid(cleanupRetrySource)
        && git(c.root, ["cat-file", "-e", `${cleanupRetrySource}^{commit}`], { optional: true }).status === 0
        && cleanupWasSent(c, plan, planRef, actualTarget);
      const actualSource = actualSourceBranch ?? (retrySourceIsKnown ? cleanupRetrySource : null);
      const ancestor = (before, after) => validOid(before) && validOid(after) && git(c.root, ["cat-file", "-e", `${before}^{commit}`], { optional: true }).status === 0
        && git(c.root, ["cat-file", "-e", `${after}^{commit}`], { optional: true }).status === 0
        && git(c.root, ["merge-base", "--is-ancestor", before, after], { optional: true }).status === 0;
      let index = -1;
      for (const operation of plan.steps) {
        const candidates = priorActions.map((row, i) => ({ row, i })).filter(({ row, i }) => i > index && row.operation === operation && row.status === "completed").reverse();
        const picked = candidates.find(({ row }) => {
          if (!actualSource || row.source_head !== actualSource || !validOid(row.target_head) || !ancestor(plan.source.head, actualSource)) return false;
          if (operation === "commit") {
            if (row.target_head !== plan.target_head || !physical.facts.delivery_committed || existsSync(c.worktree) && entries(c.worktree).length || plan.source.changes.length && actualSource === plan.source.head) return false;
            return plan.source.changes.every(change => {
              const archived = plan.archive_before_commit === true && pathUnder(plan.spec_source_path, change.path) ? `${plan.spec_archive_path}${change.path.slice(plan.spec_source_path.length)}` : change.path;
              if (change.sha256 === null) return git(c.root, ["ls-tree", "--name-only", actualSource, "--", archived]).trim() === "";
              const blob = spawnSync("git", ["show", `${actualSource}:${archived}`], { cwd: c.root, env: gitEnv(), maxBuffer: 256 * 1024 * 1024 });
              return !blob.error && blob.status === 0 && digest(blob.stdout) === change.sha256;
            });
          }
          if (operation === "push-task") return row.target_head === targetHead && physical.facts.task_branch_pushed === true;
          if (operation === "pr") return row.target_head === targetHead && physical.facts.pull_request_opened === true && row.pr?.url === physical.pr?.url;
          if (operation === "merge") return ancestor(targetHead, row.target_head) && ancestor(actualSource, row.target_head) && ancestor(row.target_head, actualTarget);
          if (operation === "archive") return ancestor(targetHead, row.target_head) && ancestor(row.target_head, actualTarget) && git(c.root, ["ls-tree", "--name-only", row.target_head, "--", plan.spec_archive_path]).trim() !== "";
          if (operation === "push") return row.target_head === targetHead && row.target_head === actualTarget && physical.remote.oid === actualTarget;
          return false;
        });
        if (!picked) break;
        records.push(picked.row); index = picked.i; sourceHead = picked.row.source_head; targetHead = picked.row.target_head;
      }
    }
    await assertCleanTarget({ root: c.root, target: c.root, baseline: targetHead, expectBranch: plan.target_branch });
    const consume = (action, targetArchive = false) => {
      acceptedConfirmation(c, planRef, confirmationRef, plan);
      const { operation, cwd } = closeActionScope(c, action), taskAction = cwd === c.worktree && ["commit", "push-task", "pr"].includes(action);
      const branch = git(cwd, ["branch", "--show-current"]), expectedBranch = taskAction ? plan.task_branch : plan.target_branch;
      const current = git(cwd, ["rev-parse", "HEAD"]), expectedCurrent = taskAction ? sourceHead : targetHead;
      if (branch !== expectedBranch || current !== expectedCurrent) throw failure("AUTHORIZATION_HEAD_MISMATCH", "HEAD or branch moved outside this close transaction");
      const initial = taskAction ? plan.source.head : plan.target_head;
      const knownHeads = [initial, ...records.map(row => taskAction ? row.source_head : row.target_head)];
      const priorConsumes = readdirSync(authorizationDirectory(c.taskDir)).filter(name => new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-consumed-${operation}\\.json$`).test(name))
        .map(name => JSON.parse(readFile(authorizationDirectory(c.taskDir), name)));
      const retry = priorConsumes.find(row => row.step_id === `${planRef}:${action}`);
      if (retry) {
        if (dirname(retry.authorization_ref) !== authorizationDirectory(c.taskDir)) throw failure("AUTH_SCOPE_CONSUMPTION", "prior consume grant is outside this task");
        const original = JSON.parse(readFile(authorizationDirectory(c.taskDir), basename(retry.authorization_ref)));
        if (original.operation !== operation || original.confirmation_ref !== confirmationRef || original.branch !== branch || !knownHeads.includes(original.head)) throw failure("AUTH_SCOPE_CONSUMPTION", "prior consumed grant differs from the verified plan scope");
        const consumed = authorize(c, operation, "consume", { stepId: `${planRef}:${action}`, authorizationRef: retry.authorization_ref, targetArchive, cwd });
        acceptedConfirmation(c, planRef, confirmationRef, plan);
        return consumed;
      }
      const grant = authorizationForPlan(c, operation, confirmationRef, branch);
      if (!knownHeads.includes(grant.value.head)) throw failure("AUTHORIZATION_HEAD_MISMATCH", "recorded authorization does not cover a verified transaction HEAD");
      // The recorded grant for this confirmed action must cover a verified
      // transaction HEAD; a fresh native record is written immediately before
      // the consume at the actual action HEAD.
      const fresh = authorize(c, operation, "record", { confirmationRef, targetArchive, cwd });
      const actual = JSON.parse(readFile(authorizationDirectory(c.taskDir), basename(fresh.path)));
      if (actual.operation !== operation || actual.confirmation_ref !== confirmationRef || actual.head !== current || actual.branch !== branch) throw failure("AUTH_SCOPE", "fresh native grant differs from the verified action identity");
      const consumed = authorize(c, operation, "consume", { stepId: `${planRef}:${action}`, authorizationRef: fresh.path, targetArchive, cwd });
      if (consumed.authorization_ref !== fresh.path || consumed.operation !== operation || consumed.step_id !== `${planRef}:${action}`) throw failure("AUTH_SCOPE_CONSUMPTION", "native consumer selected another grant; no action performed");
      acceptedConfirmation(c, planRef, confirmationRef, plan);
      return consumed;
    };
    const previouslySent = action => {
      if (!priorActions.some(row => row.operation === action && row.status === "failed")) return false;
      const operation = closeActionScope(c, action).operation, dir = authorizationDirectory(c.taskDir);
      return readdirSync(dir).filter(name => new RegExp(`^\\d{4}-\\d{2}-\\d{2}-\\d{3}-consumed-${operation}\\.json$`).test(name))
        .some(name => {
          const row = JSON.parse(readFile(dir, name));
          return row.operation === operation && row.step_id === `${planRef}:${action}`;
        });
    };
    let currentAction = null, archiveExpectation = null;
    const replayedCommit = records.find(row => row.operation === "commit");
    if (replayedCommit?.archive) archiveExpectation = replayedCommit.archive;
    for (const operation of plan.steps) {
      if (signal?.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
      if (records.some(row => row.operation === operation && row.status === "completed")) {
        if (operation === until) return { status: "partial", stopped_at: operation, records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
        continue;
      }
      try {
        acceptedConfirmation(c, planRef, confirmationRef, plan);
        let prResult;
        currentAction = operation;
        closeActionScope(c, operation);
        if (existsSync(plan.worktree_root)) {
          assertNoSidecars(plan.worktree_root, plan.task_id);
          if (git(plan.worktree_root, ["branch", "--show-current"]) !== plan.task_branch || git(plan.worktree_root, ["rev-parse", "HEAD"]) !== sourceHead) throw failure("SOURCE_HEAD_DRIFT", "task branch or HEAD changed after close planning");
        }
        if (git(c.root, ["branch", "--show-current"]) !== plan.target_branch || branchOid(c.root, plan.target_branch) !== targetHead) throw failure("TARGET_HEAD_DRIFT", "target branch or HEAD changed after close planning");
        if (operation === "commit") {
          const priorGraph = graphReceipts(c, planRef).at(-1)?.row ?? null;
          const graphPaths = new Set(priorGraph?.changed_paths ?? []);
          const actualSource = sourceState(c.worktree, plan.task_id);
          if (graphPaths.size) actualSource.changes = actualSource.changes.filter(row => !graphPaths.has(row.path) && !(row.source_path && graphPaths.has(row.source_path)));
          if (plan.source.remote_identity !== undefined) actualSource.remote_identity = remoteIdentity(c, plan.remote);
          if (!same(actualSource, plan.source)) throw failure("SOURCE_BYTES_DRIFT", "task source bytes or remote destinations changed after close planning");
          consume("commit");
          let graphReceipt = priorGraph;
          if (plan.archive_before_commit === true) {
            // Best-effort code graph update at close: an explicit receipt is
            // published for updated/unchanged/failed, and none of those states
            // may block a lawful close.
            graphReceipt = await recordCloseGraph(c, plan, planRef, graphTimeoutMs);
            if (graphReceipt?.status === "updated" && graphReceipt.changed_paths.length) git(c.worktree, ["add", "-A", "--", ...graphReceipt.changed_paths]);
            const moved = moveMaterials(c, plan);
            archiveExpectation = { source_path: plan.spec_source_path, archive_path: plan.spec_archive_path, objects: moved.objects };
          }
          const paths = [...new Set(plan.source.changes.flatMap((row) => [row.path, ...(row.source_path ? [row.source_path] : [])]))]
            .filter((path) => plan.archive_before_commit !== true || (!pathUnder(plan.spec_source_path, path) && !pathUnder(plan.spec_archive_path, path)));
          if (paths.length) git(c.worktree, ["add", "-A", "--", ...paths]);
          assertNoSidecars(c.worktree, plan.task_id);
          if (stagedDelivery(c.worktree, plan, graphReceipt).length) {
            git(c.worktree, ["commit", "-m", `close ${plan.task_id}: publish task source`]);
            sourceHead = git(c.worktree, ["rev-parse", "HEAD"]);
          }
        } else if (operation === "push-task") {
          const remoteTask = remoteOid(c.root, plan.remote, plan.task_branch);
          if (remoteTask.status === "unavailable") throw failure("REMOTE_UNAVAILABLE", remoteTask.reason);
          const alreadyPublished = remoteTask.oid === sourceHead && previouslySent("push-task");
          if (remoteTask.oid !== plan.remote_task_head && !alreadyPublished) throw failure("REMOTE_TASK_DRIFT", "remote task branch changed before task publication");
          // Revalidate the original plan consumption even when the prior send
          // lost its response. Observe its exact postcondition, never resend.
          consume("push-task");
          if (!alreadyPublished) git(c.worktree, ["push", plan.remote, `${plan.task_branch}:${plan.task_branch}`]);
          if (remoteOid(c.root, plan.remote, plan.task_branch).oid !== sourceHead) throw failure("PUSH_READBACK", "remote task differs after task push");
        } else if (operation === "pr") {
          validatePrDescription(plan.pr.body); validatePrTitle(plan.pr.title);
          const remoteTask = remoteOid(c.root, plan.remote, plan.task_branch);
          if (remoteTask.status !== "available" || remoteTask.oid !== sourceHead) throw failure("PUSH_READBACK", "actual task HEAD must be published before PR creation");
          consume("pr");
          let actual = matchingPr(c, plan, sourceHead);
          if (!actual) {
            acceptedConfirmation(c, planRef, confirmationRef, plan);
            const result = prCommand(c.worktree, ["pr", "create", "--head", plan.pr.head, "--base", plan.pr.base, "--title", plan.pr.title, "--body-file", "-", "--repo", prRepository(c, plan.remote)], plan.pr.body);
            if (result.error || result.status !== 0) {
              // Inspect once after a potentially successful external send, but
              // retain the command failure. A later invocation must inspect
              // that matching PR rather than blindly creating another one.
              try { matchingPr(c, plan, sourceHead); } catch { /* failure evidence and physical readback retain unavailable */ }
              throw failure("GIT_COMMAND_FAILED", `gh pr create failed: ${result.error?.code ?? `exit ${result.status ?? "unknown"}`}`);
            }
            const url = result.stdout.trim();
            actual = matchingPr(c, plan, sourceHead, url);
            if (!actual) throw failure("GIT_COMMAND_FAILED", "created PR was not read back with matching head/base/OID/URL");
          } else actual = matchingPr(c, plan, sourceHead, actual.url);
          if (!actual) throw failure("GIT_COMMAND_FAILED", "matching PR could not be read back");
          prResult = actual;
        } else if (operation === "merge") {
          await assertCleanTarget({ root: c.root, target: c.root, baseline: targetHead, expectBranch: plan.target_branch });
          if (signal?.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
          if (entries(c.worktree).length) throw failure("SOURCE_DIRTY_AFTER_COMMIT", "source must be clean before merge");
          if (plan.archive_before_commit === true && !plan.steps.includes("pr")) {
            // Without a PR the task branch still gets its own publication and
            // receipt before the merge; it is not the target push.
            currentAction = "push-task";
            const remoteTask = remoteOid(c.root, plan.remote, plan.task_branch);
            if (remoteTask.status === "unavailable") throw failure("REMOTE_UNAVAILABLE", remoteTask.reason);
            const receipt = pushReceipts(c, planRef).find(row => row.step_id === `${planRef}:push-task` && row.branch === plan.task_branch && row.head === sourceHead);
            const alreadyPublished = remoteTask.oid === sourceHead && Boolean(receipt);
            if (plan.remote_task_head !== null && remoteTask.status === "absent") throw failure("REMOTE_TASK_DRIFT", "the planned remote task branch disappeared before task publication");
            if (remoteTask.oid !== plan.remote_task_head && !alreadyPublished) throw failure("REMOTE_TASK_DRIFT", "remote task branch changed before task publication");
            if (!alreadyPublished) {
              // The declared sub-step consumes its own recorded grant; no fresh
              // grant is manufactured outside the confirmed plan.
              consume("push-task");
              git(c.worktree, ["push", plan.remote, `${plan.task_branch}:${plan.task_branch}`]);
              if (remoteOid(c.root, plan.remote, plan.task_branch).oid !== sourceHead) throw failure("PUSH_READBACK", "remote task differs after task push");
            }
            currentAction = "merge";
          }
          consume("merge");
          try { git(c.root, ["merge", "--no-ff", "--no-edit", plan.task_branch]); }
          catch (error) {
            if (git(c.root, ["rev-parse", "--verify", "MERGE_HEAD"], { optional: true }).status === 0) {
              try { git(c.root, ["merge", "--abort"]); }
              catch (abortError) { throw new AggregateError([error, abortError], "close merge and abort failed"); }
            }
            throw error;
          }
          targetHead = branchOid(c.root, plan.target_branch);
        } else if (operation === "archive") {
          await assertCleanTarget({ root: c.root, target: c.root, baseline: targetHead, expectBranch: plan.target_branch });
          if (signal?.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
          if (plan.archive_before_commit === true) {
            // The ordinary route already moved the whole directory inside the
            // delivery commit; this action only reads the delivered tree back.
            const expectation = archiveExpectation ?? actions.find(row => row.operation === "commit" && row.status === "completed")?.archive;
            const readback = verifyArchiveReadback(c.root, plan, targetHead, expectation);
            if (readback.status !== "ok") throw failure("ARCHIVE_READBACK", readback.reason ?? "the delivered target tree does not match the archived objects");
            consume("archive", true);
          } else {
            if (!within(c.root, join(c.root, plan.spec_source_path)) || existsSync(join(c.root, plan.spec_archive_path))) throw failure("ARCHIVE_SCOPE", "archive source/target is unsafe");
            realDirectory(join(c.root, plan.spec_source_path));
            consume("archive", true);
            const parent = join(c.root, "specs", "archive"); if (!existsSync(parent)) mkdirSync(parent); realDirectory(parent);
            git(c.root, ["mv", "--", plan.spec_source_path, plan.spec_archive_path]);
            git(c.root, ["commit", "-m", `archive ${plan.spec_source_path}`]); targetHead = branchOid(c.root, plan.target_branch);
            if (plan.mode === "post-cleanup-archive") sourceHead = targetHead;
          }
        } else if (operation === "push") {
          await assertCleanTarget({ root: c.root, target: c.root, baseline: targetHead, expectBranch: plan.target_branch });
          if (signal?.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
          const remote = remoteOid(c.root, plan.remote, plan.target_branch);
          const alreadyPublished = remote.status === "available" && remote.oid === targetHead && previouslySent("push");
          if (remote.status !== "available" || remote.oid !== plan.remote_target_head && !alreadyPublished) throw failure("REMOTE_HEAD_DRIFT", "remote target changed since close planning");
          consume("push");
          if (!alreadyPublished) git(c.root, ["push", plan.remote, `${plan.target_branch}:${plan.target_branch}`]);
          if (remoteOid(c.root, plan.remote, plan.target_branch).oid !== targetHead) throw failure("PUSH_READBACK", "remote target differs after push");
        } else if (operation === "cleanup") {
          if (plan.preserve_existing_workspace) {
            records.push({ operation, status: "skipped", reason: "existing workspace is not task-owned" }); continue;
          }
          await assertCleanTarget({ root: c.root, target: c.root, baseline: targetHead, expectBranch: plan.target_branch });
          if (signal?.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
          const sourceExists = existsSync(c.worktree);
          if (sourceExists) {
            assertNoSidecars(c.worktree, plan.task_id);
            if (entries(c.worktree).length) throw failure("CLEANUP_UNSAFE", "task worktree has uncommitted files");
            const ignored = git(c.worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "-z"]).split("\0").filter(Boolean);
            if (ignored.length) throw failure("CLEANUP_UNSAFE", `ignored files must be preserved before removal: ${ignored.join(", ")}`);
          }
          const cleanupRetry = cleanupWasSent(c, plan, planRef, targetHead);
          if (!sourceExists && !cleanupRetry) throw failure("CLEANUP_UNSAFE", "task worktree is absent without a prior authorized cleanup");
          const localTaskHead = branchOid(c.root, plan.task_branch);
          const failedCleanup = priorActions.filter(row => row.operation === "cleanup" && row.status === "failed").at(-1);
          const branchWasRemovedByRetry = !sourceExists && cleanupRetry && localTaskHead === null
            && validOid(sourceHead) && failedCleanup?.source_head === sourceHead
            && git(c.root, ["cat-file", "-e", `${sourceHead}^{commit}`], { optional: true }).status === 0;
          if (localTaskHead !== sourceHead && !branchWasRemovedByRetry) throw failure("SOURCE_HEAD_DRIFT", "task branch moved before cleanup");
          if (git(c.root, ["merge-base", "--is-ancestor", sourceHead, targetHead], { optional: true }).status !== 0) throw failure("CLEANUP_UNSAFE", "task branch is not merged into the delivered target");
          const delivered = remoteOid(c.root, plan.remote, plan.target_branch);
          if (delivered.status !== "available" || delivered.oid !== targetHead) throw failure("PUSH_READBACK", "delivered target differs before cleanup");
          const remoteTask = remoteOid(c.root, plan.remote, plan.task_branch);
          if (remoteTask.status === "unavailable") throw failure("REMOTE_UNAVAILABLE", remoteTask.reason);
          const pushedTask = records.filter(row => row.operation === "push-task" && row.status === "completed").at(-1);
          const taskReceipt = pushReceipts(c, planRef).find(row => row.branch === plan.task_branch && row.head === remoteTask.oid);
          if (remoteTask.oid !== (pushedTask?.source_head ?? plan.remote_task_head) && !taskReceipt && !(remoteTask.status === "absent" && cleanupRetry)) throw failure("REMOTE_TASK_DRIFT", "remote task branch differs from the actual planned publication");
          if (remoteTask.oid && (git(c.root, ["cat-file", "-e", `${remoteTask.oid}^{commit}`], { optional: true }).status !== 0 || git(c.root, ["merge-base", "--is-ancestor", remoteTask.oid, sourceHead], { optional: true }).status !== 0 || git(c.root, ["merge-base", "--is-ancestor", remoteTask.oid, targetHead], { optional: true }).status !== 0)) throw failure("REMOTE_TASK_UNMERGED", "remote task tip is unavailable or contains work not merged into the delivered source/target; refusing deletion");
          consume("cleanup");
          if (sourceExists) {
            assertNoSidecars(c.worktree, plan.task_id);
            if (entries(c.worktree).length || git(c.worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "-z"]).length) throw failure("CLEANUP_UNSAFE", "task worktree changed immediately before removal");
            const taskHandle = openTask(c.taskDir, { projectName: c.manifest.project_name, taskId: c.manifest.task_id });
            await createTaskWorktreeRemoval(taskHandle).execute();
          }
          if (!branchWasRemovedByRetry) git(c.root, ["branch", "-d", "--", plan.task_branch]);
          // Keep the delayed remote deletion conditional on the checked remote tip.
          if (remoteTask.oid) git(c.root, [
            "push", `--force-with-lease=refs/heads/${plan.task_branch}:${remoteTask.oid}`,
            plan.remote, "--delete", plan.task_branch,
          ]);
        }
        const record = { operation, status: "completed", source_head: sourceHead, target_head: targetHead, ...(archiveExpectation && operation === "commit" ? { archive: archiveExpectation } : {}), ...(prResult ? { pr: prResult } : {}), recorded_at: new Date().toISOString() };
        record.ref = await writeEvidence(c, "close-action", { ...record, plan_ref: planRef }); records.push(record);
        // Synchronous Git/gh calls queue OS signal callbacks. Let the existing
        // controller observe them after recording the effect, before cutoff
        // or another action can report completion or send more work.
        if (signal) {
          await yieldToEvents();
          if (signal.aborted) return { status: "cancelled", records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
        }
        if (operation === until) return { status: "partial", stopped_at: operation, records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
      } catch (error) {
        if (currentAction === "commit") {
          const receipt = graphReceipts(c, planRef).at(-1)?.row;
          if (receipt?.changed_objects?.length) {
            try { git(c.worktree, ["reset", "-q", "HEAD", "--", ...receipt.changed_objects.map(row => row.path)]); } catch { /* the failure original stays authoritative */ }
          }
          // A failed delivery commit must not leave the archive move staged: the
          // whole directory goes back to its source path and both index entries
          // are reset, so the same confirmed plan stays retryable instead of
          // failing on SOURCE_BYTES_DRIFT or ARCHIVE_TARGET_CONFLICT. A commit
          // that already landed keeps its archived tree untouched.
          const archivedInHead = git(c.worktree, ["cat-file", "-e", `HEAD:${plan.spec_archive_path}`], { optional: true }).status === 0;
          if (plan.archive_before_commit === true && !archivedInHead
            && existsSync(join(c.worktree, plan.spec_archive_path)) && !existsSync(join(c.worktree, plan.spec_source_path))) {
            try {
              git(c.worktree, ["mv", "--", plan.spec_archive_path, plan.spec_source_path]);
              git(c.worktree, ["reset", "-q", "HEAD", "--", plan.spec_source_path, plan.spec_archive_path]);
            } catch { /* the failure original stays authoritative */ }
          }
        }
        const ref = await writeEvidence(c, "close-action", { operation: currentAction, plan_action: operation, ...(currentAction !== operation ? { sub_action: currentAction } : {}), status: "failed", plan_ref: planRef, ...(currentAction === "cleanup" ? { source_head: sourceHead } : {}), error: { code: error.code ?? null, message: error.message }, recorded_at: new Date().toISOString() });
        return { status: "failed", operation: currentAction, error: { code: error.code ?? null, message: error.message }, failure_ref: ref, records, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
      }
    }
    return { status: plan.mode === "planning" ? "executed" : "completed", records, delivery_claims: claims, physical: await inspectDeliveryCloseState({ taskDir, planRef }) };
  });
  // One projection surface for every outcome: the same recorded gap object the
  // evidence original holds, so the CLI output never disagrees with the record.
  return stepEvidenceGap ? { ...result, step_evidence_gap: stepEvidenceGap } : result;
}
// The declared-step gate must read the same material root the close plan will
// publish: the task worktree owns `specs/<task-id>` even when the process runs
// from the target checkout. Candidates are tried in order and the first one
// with a readable decision-log.md wins; an empty list is a hard failure, never a
// silent fallback to "no missing steps".
function declaredStepMaterialRoot(taskDir, manifest, targetBranch) {
  const candidates = [];
  // `context` with worktreeRequired=false only throws for identity/registration
  // failures; a genuinely absent worktree falls through. Never swallow an
  // identity failure and silently read an unrelated checkout, and use the same
  // target branch the close plan will use.
  const c = context(taskDir, { worktreeRequired: false, targetBranch });
  candidates.push(join(c.worktree, "specs", manifest.task_id), join(c.worktree, "specs", "archive", manifest.task_id));
  for (const root of [manifest.target_repo_root, manifest.workspace_root, process.cwd()].filter(value => typeof value === "string" && value)) {
    candidates.push(join(root, "specs", manifest.task_id), join(root, "specs", "archive", manifest.task_id));
  }
  return candidates.find(candidate => {
    try { return lstatSync(join(candidate, "decision-log.md")).isFile(); } catch { return false; }
  }) ?? null;
}
// A missing step claim is an auxiliary fact, not a work permit. Constitution
// F11: an absent helper fact must not block the same task's ordinary work by
// itself. So this gate records the gap and returns it; only an *unjudgeable*
// report (no material root, no step definition) still refuses, because there
// nothing can be named honestly. The gap is written to one ordinary close
// evidence original by the execution gate and read back by `task-close status`;
// the `DELIVERY_CLAIMS_REJECTED` gate is unrelated and stays untouched.
function declaredStepGapOwner(declared) {
  const stages = [...new Set((declared ?? [])
    .map(row => /^workflows\/([^/]+)\/(?:flows\/[^/]+\/)?steps\.json$/.exec(String(row?.source ?? ""))?.[1])
    .filter(stage => typeof stage === "string" && stage))];
  return stages.length
    ? `${stages.join("、")} 的阶段写主（各阶段执行者）`
    : "该任务材料根（specs/<task-id>/）的阶段写主（各阶段执行者）";
}
async function assertDeclaredStepsComplete(taskDir, delivery = {}, { recordClaim = "不写 plan、确认或 close 记录" } = {}) {
  const manifest = JSON.parse(readFile(taskDir, "task.json"));
  const targetBranch = delivery.target_branch ?? "main";
  const materialRoot = declaredStepMaterialRoot(taskDir, manifest, targetBranch);
  if (!materialRoot) {
    throw failure("STEP_EVIDENCE_UNREADABLE", "收口前读不到任何含 decision-log.md 的任务材料根；声明步骤无法判定，不回落成通过");
  }
  const { runFinalChainCheck } = await import("../runtime/task/final-chain-runner.mjs");
  const { declaredStepCoverage } = await import("../runtime/task/step-coverage.mjs");
  let report;
  try {
    report = runFinalChainCheck({ taskPath: taskDir, materialRoot });
  } catch (error) {
    throw failure("STEP_EVIDENCE_UNREADABLE", `收口前读不到步骤报告（${materialRoot}）：${error.message}`);
  }
  const coverage = declaredStepCoverage(report, { failClosed: true });
  if (coverage.evaluable !== true && coverage.definition_unavailable) {
    throw failure("STEP_EVIDENCE_UNDEFINED", `收口前读不到步骤定义：${coverage.definition_unavailable.stages.join("、")}；声明步骤无法判定，${recordClaim}`);
  }
  // The card status divergence is copied from the report the terminal chain
  // produced; the close gate never re-judges the card itself.
  const divergence = (() => {
    const entries = Array.isArray(report?.ac_status?.divergence) ? report.ac_status.divergence : [];
    if (!entries.length) return "";
    const ids = [...new Set(entries.flatMap((entry) => Array.isArray(entry.ids) ? entry.ids : []))];
    const named = ids.length ? ids.join("、") : entries.map((entry) => entry.code).join("、");
    return `；卡面状态与合同原件不一致：${named}（fingerprint ${String(report?.ac_status?.fingerprint ?? "").slice(0, 12)}）`;
  })();
  if (coverage.exit_code === 0) return null;
  const missing = (coverage.declared ?? []).map(row => `${row.source}#${row.step_slug}（${row.state}）`).join("；");
  // Distinguish the three causes of a gap: a declared-step gap names the steps;
  // the pre-existing make-decision named-evidence gap is not a declared step, so
  // it must not be reported as "declared steps: unavailable"; the third line is
  // an exit without a named cause and must stay visible as such.
  const cause = missing ? "declared-steps" : coverage.named_evidence_gap ? "make-decision-named-evidence" : "unnamed";
  const detail = missing ? `收口前声明步骤未完成：${missing}`
    : coverage.named_evidence_gap ? "收口前 make-decision 具名证据缺口未完成（本行不是声明步骤缺口）"
    : "收口前步骤判定未通过（未取得具名缺步原因）";
  return {
    code: "STEP_EVIDENCE_INCOMPLETE",
    status: "incomplete",
    cause,
    exit_code: coverage.exit_code,
    missing_steps: missing,
    declared: coverage.declared ?? [],
    missing_step_rows: coverage.missing_steps ?? [],
    named_evidence_gap: Boolean(coverage.named_evidence_gap),
    record_claim: recordClaim,
    divergence,
    owner: declaredStepGapOwner(coverage.declared),
    recovery: "补出真实步骤证据（state=completed）后重跑本次收口；在此之前按已知缺口记录，不单独阻塞。",
    message: `${detail}；${recordClaim}${divergence}`,
  };
}
// The supplied real user reply covers the displayed action set. Record each
// native operation grant explicitly, then run its physical transaction. Later
// known HEAD changes still require a fresh native record under that scope.
export async function closeDelivery({ taskDir, delivery, closeMode, replyText, priorPlanRef, archiveDeclarationRef, signal } = {}) {
  assertPostWriter(taskDir);
  // Two declared-step gates cover this chain. The early gate here runs before
  // any close plan, confirmation or close record exists and uses the caller's
  // delivery hint (`delivery.target_branch`). The execution gate in
  // executeClosePlan runs inside the close lock against the confirmed plan's
  // `target_branch`, and it is authoritative: it is the only one that judges at
  // the point where records could still change the facts. Both are the same
  // assertDeclaredStepsComplete and both only record a gap: the execution gate
  // writes the plan-bound evidence original, and its result carries the fact.
  await assertDeclaredStepsComplete(taskDir, delivery);
  const prepared = await prepareDeliveryClosePlan({ taskDir, delivery, closeMode, priorPlanRef, archiveDeclarationRef });
  const confirmed = await confirmClosePlan({ taskDir, planRef: prepared.plan_ref, replyText });
  await authorizeClosePlan({ taskDir, planRef: prepared.plan_ref, confirmationRef: confirmed.confirmation_ref });
  const result = await executeClosePlan({ taskDir, planRef: prepared.plan_ref, confirmationRef: confirmed.confirmation_ref, signal });
  return { ...result, plan_ref: prepared.plan_ref, confirmation_ref: confirmed.confirmation_ref };
}
