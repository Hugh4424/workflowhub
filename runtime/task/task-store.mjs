import { createHash } from "node:crypto";
import { FORMAL_DEVELOPMENT_STAGE_SET, WORKFLOW_STAGE_SET } from "../stage/stage-registry.mjs";
import { constants, closeSync, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, readdirSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { withLock } from "../interface/record-lock.mjs";
import { createFileOnce, writeFileAtomic } from "../interface/safe-write.mjs";

const STAGES = FORMAL_DEVELOPMENT_STAGE_SET;
// P9 reads the four declared stages: the closeout pointer is declared for the
// portable build-prd stage as well as the three formal ones.
const WORKFLOW_STAGES = WORKFLOW_STAGE_SET;
export const TASK_RECORD_KINDS = Object.freeze(["stage", "close_action"]);
export const STAGE_ROW_KEYS = Object.freeze([
  "record_kind", "task_id", "stage", "source", "created_at", "review_origin", "review_result_ref",
  "finding_dispositions", "spec_analyze", "evidence", "serious_issue_disposition", "close_action", "handoff", "material_bytes", "terminal_assessment_ref",
]);
export const REVIEW_ORIGINS = Object.freeze(["conducted", "unavailable", "not_run", "same_source_degraded", "dispatched_uncollected"]);
export const CLOSE_ACTIONS = Object.freeze(["delivery_committed", "archive", "merge", "push", "worktree_cleanup", "task_branch_pushed", "pull_request_opened"]);

function plain(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function text(value) { return typeof value === "string" && value.trim() !== ""; }
function readFile(path) {
  const absolute=resolve(path);let cursor="/";
  for(const part of absolute.split("/").filter(Boolean)){cursor=join(cursor,part);const st=lstatSync(cursor);if(st.isSymbolicLink()||realpathSync(cursor)!==cursor)throw new Error("task store path alias");}
  const named=lstatSync(absolute);if(!named.isFile()||named.nlink!==1)throw new Error("task store file must be single-link regular file");
  const fd=openSync(absolute,constants.O_RDONLY|constants.O_NOFOLLOW);
  try {const opened=fstatSync(fd);if(opened.dev!==named.dev||opened.ino!==named.ino)throw new Error("task store file changed while opening");const raw=readFileSync(fd,"utf8");const after=lstatSync(absolute);if(after.isSymbolicLink()||after.dev!==opened.dev||after.ino!==opened.ino||after.nlink!==1)throw new Error("task store file replaced while reading");return raw;}finally{closeSync(fd);}
}
function assertRoot(taskRoot, taskId) {
  if(typeof taskRoot!=="string"||!isAbsolute(taskRoot))throw new TypeError("task root must be absolute");
  const root=resolve(taskRoot),manifest=JSON.parse(readFile(join(root,"task.json")));
  if(!plain(manifest)||!text(manifest.task_id)||!text(manifest.project_name))throw new Error("task manifest identity is required");
  if(taskId!==undefined&&manifest.task_id!==taskId)throw new Error("task identity mismatch");
  return {root,taskId:manifest.task_id,projectName:manifest.project_name,manifest};
}
function factLines(raw, identity) {
  if(raw==="")return [];
  const lines=raw.split("\n");if(lines.at(-1)==="")lines.pop();
  return lines.map((line,index)=>{
    let value;try{value=JSON.parse(line);}catch{throw new Error(`facts.jsonl line ${index+1} is invalid JSON`);}
    if(!plain(value)||value.task_id!==identity.taskId||value.project_name!==undefined&&value.project_name!==identity.projectName)throw new Error(`facts.jsonl line ${index+1} has invalid task identity`);
    // Existing JSON is passive source data. Retired completion/hash fields are
    // not evaluated or rewritten when the current cursor is read or replaced.
    return {line,value};
  });
}
export function readTaskFacts(taskRoot) {
  const identity=assertRoot(taskRoot);
  return factLines(readFile(join(identity.root,"facts.jsonl")),identity).map(({value})=>value);
}
export async function withStoreLock(root, operation) { return withLock(root,"workflowhub-task-store",operation); }
export async function initializeTaskStore(taskRoot,{taskId}={}) {
  const identity=assertRoot(taskRoot,taskId);
  return withStoreLock(identity.root,async()=>{
    for(const path of ["quality","quality/reviews","quality/tests"]){const target=join(identity.root,path);try{const st=lstatSync(target);if(st.isSymbolicLink()||!st.isDirectory())throw new Error("task quality storage must be a real directory");}catch(error){if(error.code!=="ENOENT")throw error;mkdirSync(target,{mode:0o700});}}
    try{readFile(join(identity.root,"facts.jsonl"));}catch(error){if(error.code!=="ENOENT")throw error;await createFileOnce(identity.root,"facts.jsonl","");}
    return Object.freeze({task_id:identity.taskId,root:identity.root,record_ref:"facts.jsonl"});
  });
}
function condition(value,label) {
  if(!plain(value)||!Object.hasOwn(value,"value")||Object.keys(value).some(key=>!["value","reason"].includes(key)))throw new TypeError(`${label} must carry only value and reason`);
  if(value.value===null&&!text(value.reason))throw new TypeError(`${label} requires a reason when empty`);
  if(typeof value.value==="string"&&!text(value.value))throw new TypeError(`${label} value must not be empty text`);
  return value;
}
function validateCursor(value) {
  if(!plain(value)||Object.keys(value).sort().join("\0")!==["phase_id","task_id","phases_head","base_head","recorded_at"].sort().join("\0")||!/^P[1-9][0-9]*$/.test(value.phase_id??"")||!/^T[0-9]{3,}$/.test(value.task_id??"")||typeof value.phases_head!=="string"||!/^[a-f0-9]{40,64}$/.test(value.phases_head)||typeof value.base_head!=="string"||!/^[a-f0-9]{40,64}$/.test(value.base_head)||!Number.isFinite(Date.parse(value.recorded_at)))throw new TypeError("phase_progress is invalid");
}
function currentRow(input,identity,now) {
  if(!plain(input)||Object.keys(input).some(key=>![...STAGE_ROW_KEYS,"phase_progress"].includes(key)))throw new TypeError("task row contains unsupported fields");
  if(input.task_id!==undefined&&input.task_id!==identity.taskId)throw new Error("task identity mismatch");
  const empty=reason=>({value:null,reason});
  const row={record_kind:input.record_kind??"stage",task_id:identity.taskId,stage:input.stage,source:input.source,created_at:input.created_at??now,
    review_origin:input.review_origin??"not_run",review_result_ref:input.review_result_ref??empty("no review result recorded"),finding_dispositions:input.finding_dispositions??[],
    spec_analyze:input.spec_analyze??empty("spec analysis not run"),evidence:input.evidence??empty("no executed command evidence"),
    serious_issue_disposition:input.serious_issue_disposition??empty("no serious issue disposition"),close_action:input.close_action??empty("this row carries no close action"),handoff:input.handoff??empty("no handoff recorded"),material_bytes:Object.hasOwn(input,"material_bytes")?input.material_bytes:empty("no material size baseline recorded")};
  if(!TASK_RECORD_KINDS.includes(row.record_kind)||!text(row.source)||!Number.isFinite(Date.parse(row.created_at)))throw new TypeError("task row identity or time is invalid");
  if(row.record_kind==="stage"){if(!STAGES.has(row.stage))throw new TypeError("task row stage is invalid");condition(row.close_action,"close_action");if(row.close_action.value!==null)throw new TypeError("stage rows cannot carry close actions");}
  else if(row.stage!=="close"||!plain(row.close_action)||!CLOSE_ACTIONS.includes(row.close_action.action)||!text(row.close_action.result))throw new TypeError("close action row is invalid");
  if(!REVIEW_ORIGINS.includes(row.review_origin))throw new TypeError("review origin is invalid");
  if(row.review_origin==="conducted"){const ref=plain(row.review_result_ref)?row.review_result_ref.value:row.review_result_ref;if(!text(ref))throw new TypeError("conducted review requires named reference");}
  else{condition(row.review_result_ref,"review_result_ref");if(row.review_result_ref.value!==null)throw new TypeError("unconducted review must carry empty reference");}
  if(!Array.isArray(row.finding_dispositions))throw new TypeError("finding_dispositions must be an array of passive facts");
  for(const key of ["spec_analyze","evidence","serious_issue_disposition","handoff"])condition(row[key],key);
  condition(row.material_bytes,"material_bytes");
  if(row.material_bytes.value!==null){
    const baseline=row.material_bytes.value;
    const valid=plain(baseline)&&Object.keys(baseline).sort().join("\0")===["total_bytes","files"].sort().join("\0")&&Number.isSafeInteger(baseline.total_bytes)&&baseline.total_bytes>=0&&plain(baseline.files)&&Object.entries(baseline.files).every(([key,value])=>text(key)&&Number.isSafeInteger(value)&&value>=0);
    const total=valid?Object.values(baseline.files).reduce((sum,value)=>sum+value,0):null;
    if(!valid||!Number.isSafeInteger(total)||total!==baseline.total_bytes)throw new TypeError("material_bytes baseline is not recomputable");
  }
  if(row.evidence.value!==null){if(!Array.isArray(row.evidence.value)||!row.evidence.value.length||row.evidence.value.some(entry=>!plain(entry)||!text(entry.command)||!Number.isInteger(entry.exit_code)||!text(entry.failure_signature)))throw new TypeError("evidence must carry actual command, exit_code, failure_signature");}
  if(Object.hasOwn(input,"phase_progress")){if(row.record_kind!=="stage"||row.stage!=="build-code")throw new TypeError("phase_progress is only a build-code cursor");validateCursor(input.phase_progress);row.phase_progress=input.phase_progress;}
  if(Object.hasOwn(input,"terminal_assessment_ref")){
    const ref=input.terminal_assessment_ref;
    if(row.record_kind!=="stage"||row.stage!=="build-code"||!plain(ref)||Object.keys(ref).sort().join("\0")!=="ref\0sha256"||typeof ref.ref!=="string"||!ref.ref.startsWith("quality/evidence/")||ref.ref.includes("\\")||ref.ref.split("/").some(p=>!p||p==="."||p==="..")||!/^([a-f0-9]{64})$/.test(ref.sha256??""))throw new TypeError("terminal_assessment_ref requires a build-code evidence ref and sha256");
    if(createHash("sha256").update(readFile(join(identity.root,ref.ref))).digest("hex")!==ref.sha256)throw new Error("terminal_assessment_ref sha256 mismatch");
    row.terminal_assessment_ref={ref:ref.ref,sha256:ref.sha256};
  }
  return row;
}
// The store lock only guards one facts.jsonl read-modify-write. Callers that
// also own a stage lock (the stage row writers) call this unlocked core while
// already holding that stage lock, so a facts row is never rewritten by two
// writers that both believe they read the current bytes.
// P24: one build-code stage row per Phase. A read with no explicit Phase binds
// to the current row: the one whose own cursor was recorded last, not simply the
// last line (replacing a row keeps its position).
function buildCodePositions(rows) {
  return rows.map(({ value }, position) => value.record_kind === "stage" && value.stage === "build-code" ? position : -1).filter(position => position >= 0);
}
function currentBuildCodePosition(rows) {
  const positions = buildCodePositions(rows);
  if (!positions.length) return -1;
  const recorded = (position) => Date.parse(rows[position].value.phase_progress?.recorded_at ?? "");
  const timed = positions.filter(position => Number.isFinite(recorded(position)));
  if (!timed.length) return positions.at(-1);
  return timed.reduce((best, position) => recorded(position) >= recorded(best) ? position : best);
}
/**
 * P2/T006 — the one place that answers "which build-code row is which Phase".
 * The write side (appendStepEvidence) and the read side (check-stage-steps)
 * share it so the two can never drift. Returns the row position, or -1.
 *
 * A named Phase binds only to its own row. The single historical exception is a
 * facts file that carries no Phase identity at all: when the only build-code row
 * has no phase_progress, reads and writes keep using it. Once any row carries a
 * Phase, a missing Phase is answered with -1 and the caller refuses by name — it
 * never falls back to another row, which is how the two Phases overwrote each
 * other before this task.
 */
export function buildCodeRowPositionForPhase(rows, phaseId) {
  return buildCodeRowPositionForPhaseDetailed(rows, phaseId).position;
}
/**
 * The three answers a Phase-keyed selection can give. `ambiguous` and `missing`
 * are different refusals: several rows for one Phase would have to be picked by
 * line order, while no row for that Phase must never fall back to another
 * Phase's row — that fallback is how two Phases used to overwrite each other.
 */
function buildCodeRowPositionForPhaseDetailed(rows, phaseId) {
  const positions = buildCodePositions(rows);
  const named = positions.filter(position => rows[position].value.phase_progress?.phase_id === phaseId);
  if (named.length === 1) return { position: named[0], reason: "phase" };
  if (named.length > 1) return { position: -1, reason: "ambiguous", count: named.length };
  // Historical single-row data: one build-code row that carries no Phase at all.
  // Reads and writes keep using it until a really keyed row exists.
  if (positions.length === 1 && !text(rows[positions[0]].value.phase_progress?.phase_id)) {
    return { position: positions[0], reason: "historical-single-row" };
  }
  return { position: -1, reason: "missing" };
}
/**
 * P2/T006 — the writing side's answer to "which row may this Phase's evidence
 * land on". Both refusals are raised before anything is written, so a refused
 * write leaves facts.jsonl byte-identical.
 */
export function buildCodeRowPositionForPhaseOrThrow(rows, phaseId) {
  const found = buildCodeRowPositionForPhaseDetailed(rows, phaseId);
  if (found.position >= 0) return found.position;
  if (found.reason === "ambiguous") {
    throw stepEvidenceError("STEP_EVIDENCE_PHASE_AMBIGUOUS",
      `facts.jsonl has ${found.count} build-code rows for Phase ${phaseId}; one Phase must own one row before evidence can be attributed`,
      { phase_id: phaseId, row_count: found.count });
  }
  throw stepEvidenceError("STEP_EVIDENCE_PHASE_ROW_MISSING",
    `facts.jsonl has no build-code row for Phase ${phaseId}; run that Phase's entry first — this writer never attaches evidence to another Phase's row`,
    { phase_id: phaseId });
}
async function writeStageRowLocked(identity,input,options={}) {
  const prior=factLines(readFile(join(identity.root,"facts.jsonl")),identity);
  // P24: a build-code row is keyed by the Phase it carries, so two Phases in
  // the same stage keep two rows instead of replacing each other. A write that
  // carries no Phase identity (evidence, review record, terminal assessment)
  // continues the most recently written build-code row, the one it read from.
  const inputPhase=input?.stage==="build-code"?(input?.phase_progress?.phase_id??null):null;
  const same=value=>{
    if(value.record_kind!==(input?.record_kind??"stage"))return false;
    if(input?.record_kind==="close_action")return value.close_action?.action===input.close_action?.action;
    if(value.stage!==input?.stage)return false;
    return inputPhase===null||value.phase_progress?.phase_id===inputPhase;
  };
  const matches=prior.map(({value},position)=>same(value)?position:-1).filter(position=>position>=0);
  const index=input?.stage==="build-code"&&inputPhase===null
    ? (matches.includes(currentBuildCodePosition(prior))?currentBuildCodePosition(prior):(matches.at(-1)??-1))
    : (matches[0]??-1);
  const oldCursor=index>=0?prior[index].value.phase_progress:null;
  const nextInput=!Object.hasOwn(input??{},"phase_progress")&&oldCursor?.phases_head&&input?.stage==="build-code"?{...input,phase_progress:oldCursor}:input;
  const row=currentRow(nextInput,identity,options.now??new Date().toISOString());
  const line=JSON.stringify(row);const lines=prior.map(entry=>entry.line);
  if(index<0)lines.push(line);else lines[index]=line;
  await writeFileAtomic(identity.root,"facts.jsonl",lines.join("\n")+"\n");
  return Object.freeze({action:index<0?"inserted":"replaced",ref:`facts.jsonl#${index<0?lines.length:index+1}`,value:Object.freeze(row)});
}
export async function writeStageRow(taskRoot,input,options={}) {
  const identity=assertRoot(taskRoot,input?.task_id);
  return withStoreLock(identity.root,()=>writeStageRowLocked(identity,input,options));
}
const STEP_EVIDENCE_FIELDS = Object.freeze(["ref","sha256","command","exit_code","failure_signature","receipt_ref","receipt_kind","dispatch_id","written_at","started_at","degraded"]);
function stepEvidenceError(code,message,detail={}){const error=new Error(message);error.code=code;Object.assign(error,detail);return error;}
function sameStepEvidence(left,right){return STEP_EVIDENCE_FIELDS.filter(key=>key!=="written_at").every(key=>JSON.stringify(left?.[key]??null)===JSON.stringify(right?.[key]??null));}
// P9/T033 — one argv/command matcher shared by the CLI entry and the store, so
// a receipt's argv and the declared command can never disagree by parser drift.
export function argvMatchesCommand(command,argv){
 if(!Array.isArray(argv)||!argv.length||!argv.every(value=>typeof value==="string"&&value.trim()!==""))return false;
 try{const parsed=JSON.parse(command);if(Array.isArray(parsed))return JSON.stringify(parsed)===JSON.stringify(argv);}catch{/* literal command */}
 if(argv.length===3&&/(?:^|\/)sh$/.test(argv[0])&&argv[1]==="-c")return command===argv[2];
 return argv.every(arg=>/^[a-zA-Z0-9_./:@%+=,-]+$/.test(arg))&&command===argv.join(" ");
}
const DISPATCH_RECEIPT_LIMIT = 6;
const CAPTURE_WINDOW_MS = 24*60*60*1000;
const GATE_COMMAND_PREFIX = /^(?:node|npx|npm|sh|bash|git|\.\/|python3?)\b/;
/**
 * P9/G16 — read the commands a Phase card already declares. The card is the
 * existing source of truth for "which command this step must run": `gate_cmd`
 * rows and `RED/GREEN 门禁命令` rows carry the command in backticks. No new
 * field, no new file, no placeholder guessing.
 */
export function parseGateCommands(cardText) {
  const lines = String(cardText).split("\n");
  const commands = [];
  let inGateTable = false;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\s*\|/.test(line) && /gate_cmd|门禁命令/.test(line)) inGateTable = true;
    else if (inGateTable && !/^\s*\|/.test(line)) inGateTable = false;
    if (!/gate_cmd|门禁命令/.test(line) && !inGateTable) continue;
    for (const match of line.matchAll(/`([^`\n]+)`/g)) {
      const command = match[1].trim().replace(/[。；，、]+$/u, "");
      if (GATE_COMMAND_PREFIX.test(command)) commands.push({ command, line: index + 1 });
    }
  }
  return commands;
}
function gateMaterialRoots({ identity, manifest, materialRoot }) {
  const roots = [];
  if (text(materialRoot)) roots.push(resolve(materialRoot));
  if (text(manifest.workspace_root)) roots.push(join(manifest.workspace_root, "specs", identity.taskId));
  if (text(manifest.target_repo_root)) roots.push(join(manifest.target_repo_root, "specs", identity.taskId));
  roots.push(join(process.cwd(), "specs", identity.taskId));
  return [...new Set(roots)];
}
function cardFiles(materialRoot) {
  try { return readdirSync(join(materialRoot, "phases")).filter((name) => /^P[0-9]+.*\.md$/.test(name)).sort(); }
  catch (error) { if (error.code === "ENOENT" || error.code === "ENOTDIR") return []; throw error; }
}
function commandMatchesDeclaredGate(argv, declared) {
  if (argvMatchesCommand(declared, argv)) return true;
  // A declared row may chain several commands; one matching segment is enough.
  for (const segment of declared.split(/&&|\|\||;/)) {
    const single = segment.trim();
    if (single && argvMatchesCommand(single, argv)) return true;
  }
  return false;
}
/**
 * P9/G16 — reconcile a capture receipt's argv against the command its Phase card
 * declares. A receipt proves "some command ran"; only this reconciliation ties it
 * to "the command this step must run". A read-only command (`sed`, `cat`, ...)
 * never matches a declared gate command, so relabelling a readback still fails.
 */
export function phaseGateCommands({ taskRoot, manifest, materialRoot, phaseId } = {}) {
  const identity = assertRoot(taskRoot);
  const details = manifest ?? identity.manifest;
  const cards = [];
  for (const root of gateMaterialRoots({ identity, manifest: details, materialRoot })) {
    const names = cardFiles(root);
    if (!names.length) continue;
    const wanted = text(phaseId) ? names.filter((name) => name.startsWith(`${phaseId}-`) || name === `${phaseId}.md`) : names;
    const selected = wanted.length ? wanted : names;
    for (const name of selected) {
      const ref = join(root, "phases", name);
      const commands = parseGateCommands(readFile(ref).toString("utf8")).map((item) => ({ ...item, ref }));
      cards.push({ ref, commands });
    }
    if (cards.length) break;
  }
  return cards;
}
export function assertDeclaredGateCommand({ taskRoot, manifest, materialRoot, phaseId, argv } = {}) {
  const cards = phaseGateCommands({ taskRoot, manifest, materialRoot, phaseId });
  const declared = cards.flatMap((card) => card.commands.map((item) => ({ ...item, card_ref: card.ref })));
  if (!declared.length) {
    throw stepEvidenceError("STEP_EVIDENCE_GATE_COMMAND_UNAVAILABLE",
      `读不到 ${phaseId ?? "当前 Phase"} 卡上声明的 gate_cmd／门禁命令；捕获证据无法与「该步该跑什么」对账（检查 --material-root 与 phases/*.md）`);
  }
  const hit = declared.find((item) => commandMatchesDeclaredGate(argv, item.command));
  if (!hit) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION",
      `收据 argv=${JSON.stringify(argv)} 不是该 Phase 卡声明的门禁命令；读文件类命令（sed/cat/head 等）不能当执行时证据`);
  }
  return { command: hit.command, card_ref: hit.card_ref, line: hit.line };
}
function stepEvidenceReceipt(taskRoot, ref) {
  if (!text(ref)) throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", "capture 证据必须给 receipt_ref；只给 ref/sha256 不算执行时捕获");
  if (ref.includes("\\") || ref.split("/").some((part) => !part || part === "." || part === "..")) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `receipt_ref 必须是任务根下的安全相对路径：${ref}`);
  }
  if (!/^quality\/(tests|evidence)\//.test(ref)) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `收据必须在 quality/tests 或 quality/evidence 下：${ref}`);
  }
  let body;
  try { body = readFile(join(taskRoot, ref)); }
  catch (error) { throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `收据不可读：${ref}（${error.code ?? error.message}）`); }
  try { return JSON.parse(body.toString("utf8")); }
  catch (error) { throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `收据不是可解析 JSON：${ref}（${error.message}）`); }
}
function findDispatchReceipts(taskRoot) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth < 0) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); }
    catch (error) { if (error.code === "ENOENT" || error.code === "ENOTDIR") return; throw error; }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) { if (!["node_modules", ".git"].includes(entry.name)) walk(path, depth - 1); continue; }
      if (entry.name !== "dispatch-receipt.json") continue;
      try { found.push({ path, value: JSON.parse(readFile(path)) }); } catch { /* an unreadable receipt is not a dispatch */ }
    }
  };
  walk(taskRoot, DISPATCH_RECEIPT_LIMIT);
  return found;
}
function requireDispatch(taskRoot, dispatchId) {
  if (!text(dispatchId)) {
    throw stepEvidenceError("STEP_EVIDENCE_DISPATCH_MISMATCH", "声明步证据必须带 dispatch_id；没有派发标识就是无来源记录");
  }
  const match = findDispatchReceipts(taskRoot).find((item) => item.value?.dispatch_id === dispatchId);
  if (!match) {
    throw stepEvidenceError("STEP_EVIDENCE_DISPATCH_MISMATCH", `dispatch_id=${dispatchId} 不在当前任务的派发回执里；改标或补录件不能当执行时证据`);
  }
  return { dispatch_id: dispatchId, observed_at: match.value.observed_at ?? null, role: match.value.role ?? null,
    phase_id: text(match.value.phase_id) ? match.value.phase_id : null, ref: match.path };
}
function insideRoot(root, candidate) {
  try { const rel = relative(realpathSync(root), realpathSync(candidate)); return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel)); }
  catch { return false; }
}
// The capture's cwd is where the command actually ran. A readback copied from
// another task's worktree keeps that task's cwd, so it is not this execution.
function assertCaptureWorktree({ taskRoot, manifest, receipt, receiptRef }) {
  // The task root itself is not a worktree: commands run in the repo/worktree the
  // task points at, so accepting the task root would let a copy placed there pass.
  const roots = [manifest?.target_repo_root, manifest?.workspace_root].filter(text);
  if (!roots.length) return;
  if (!roots.some((root) => insideRoot(root, receipt.cwd))) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 的 cwd=${receipt.cwd} 不在本任务的工作区（${roots.join("、")}）；历史件或别的派发件不能当本次执行证据`);
  }
  // A cwd that is a file is not a working directory.
  try {
    if (!lstatSync(receipt.cwd).isDirectory()) {
      throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 的 cwd=${receipt.cwd} 不是目录；不是执行目录的捕获不算执行证据`);
    }
  } catch (error) {
    if (error.code === "STEP_EVIDENCE_NOT_AT_EXECUTION") throw error;
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 的 cwd=${receipt.cwd} 不可读（${error.code ?? error.message}）`);
  }
  if (text(receipt.task_id) && receipt.task_id !== manifest?.task_id) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 属于任务 ${receipt.task_id}，不是本任务 ${manifest?.task_id}`);
  }
}
// The claim the evidence points at declares which task, step and claim it is. A
// claim copied from another task keeps that task's identity, so it cannot be
// relabelled into this task's slot either.
function assertClaimIdentity({ taskRoot, identity, input }) {
  const ref = String(input.ref ?? "");
  if (!ref || ref.includes("\\") || ref.split("/").some((part) => !part || part === "." || part === "..")) return;
  let claim;
  try { claim = JSON.parse(readFile(join(taskRoot, ref))); } catch { return; }
  if (!plain(claim)) return;
  if (text(claim.task_id) && claim.task_id !== identity.taskId) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${ref} 属于任务 ${claim.task_id}，不是本任务 ${identity.taskId}；别的任务的证据件不能改标成本任务的执行证据`);
  }
  if (text(claim.source) && claim.source !== input.source) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${ref} 声明的来源 ${claim.source} 不是本步的 ${input.source}`);
  }
  if (text(claim.step_slug) && claim.step_slug !== input.stepSlug) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${ref} 声明的步骤 ${claim.step_slug} 不是本步的 ${input.stepSlug}`);
  }
}
function verifyCaptureReceipt({ taskRoot, receipt, receiptRef, command, exitCode, dispatch, manifest = null }) {
  if (receipt?.capture === false || receipt?.readback === true || receipt?.kind === "readback" || receipt?.receipt_kind === "readback") {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 是读回件，不是命令捕获；改标 capture 一律拒收`);
  }
  const missing = [];
  if (!Array.isArray(receipt?.argv) || !receipt.argv.length) missing.push("argv");
  if (!text(receipt?.cwd)) missing.push("cwd");
  if (!Number.isInteger(receipt?.exit_code)) missing.push("exit_code");
  if (!text(receipt?.started_at) || !Number.isFinite(Date.parse(receipt.started_at))) missing.push("started_at");
  if (missing.length) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 缺 ${missing.join(", ")}；四项收据不齐不算执行时捕获`);
  }
  if (receipt.exit_code !== exitCode) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 的 exit_code=${receipt.exit_code} 与证据项 exit_code=${exitCode} 不一致`);
  }
  if (!argvMatchesCommand(command, receipt.argv)) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 的 argv 与证据项 command 不一致：${JSON.stringify(receipt.argv)}`);
  }
  assertCaptureWorktree({ taskRoot, manifest, receipt, receiptRef });
  // A capture is identified positively, not by the four fields alone: the capture
  // owner always writes the execution envelope (signal/timed_out/cancelled/
  // truncated + ended_at + output_ref + the output file). A human readback that
  // carries the four items and is relabelled capture has no envelope and is not
  // an execution-time capture.
  const captureFlags = ["signal", "timed_out", "cancelled", "truncated"];
  const envelope = captureFlags.every((key) => Object.hasOwn(receipt, key)) && text(receipt.ended_at) && text(receipt.output_ref);
  const readbackShaped = Object.hasOwn(receipt, "reader") || Object.hasOwn(receipt, "readback") || Object.hasOwn(receipt, "read_at")
    || Object.hasOwn(receipt, "verified") || !text(receipt.ended_at) || !text(receipt.output_ref);
  if (!envelope && readbackShaped) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 没有捕获执行信封（signal/timed_out/cancelled/truncated/ended_at/output_ref），是读回件；改标 capture 一律拒收`);
  }
  if (!envelope) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 缺捕获执行信封（signal/timed_out/cancelled/truncated/ended_at/output_ref）；四项齐不等于捕获`);
  }
  try {
    const output = /^\//.test(receipt.output_ref) ? receipt.output_ref : join(taskRoot, receipt.output_ref);
    const within = relative(realpathSync(taskRoot), realpathSync(output));
    if (!within || within === ".." || within.startsWith(`..${sep}`) || isAbsolute(within)) throw new Error("OUTPUT_OUTSIDE_TASK");
    readFile(output);
  } catch (error) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 的 output_ref 不可读或越出任务根：${receipt.output_ref}（${error.code ?? error.message}）`);
  }
  const started = Date.parse(receipt.started_at);
  const dispatched = Date.parse(dispatch.observed_at ?? "");
  if (Number.isFinite(dispatched) && started < dispatched) {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `${receiptRef} 的 started_at=${receipt.started_at} 早于本次派发 ${dispatch.observed_at}；历史捕获不能当本次执行证据`);
  }
  if (receipt.ended_at !== undefined && (!Number.isFinite(Date.parse(receipt.ended_at)) || Date.parse(receipt.ended_at) < started)) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", `${receiptRef} 的 ended_at 非法或早于 started_at`);
  }
  return receipt;
}
/**
 * Append (or idempotently re-read, or CAS-replace) the one quality-evidence
 * entry for a declared step. The stage row itself must already exist: this
 * writer never invents the stage fact. Slot identity is source + step_slug and
 * follows the same single-eligible-ref rule as check-stage-steps.
 */
export async function appendStepEvidence(taskRoot,input,options={}) {
  const identity=assertRoot(taskRoot,input?.taskId);
  if(typeof input?.stage!=="string"||!STAGES.has(input.stage))throw new TypeError("appendStepEvidence requires an existing stage");
  if(typeof input?.source!=="string"||!text(input.source))throw new TypeError("appendStepEvidence requires the declared source");
  if(typeof input?.stepSlug!=="string"||!text(input.stepSlug))throw new TypeError("appendStepEvidence requires the declared step_slug");
  if(typeof input?.ref!=="string"||!text(input.ref))throw new TypeError("appendStepEvidence requires a readable evidence ref");
  if(typeof input?.sha256!=="string"||!/^[a-f0-9]{64}$/.test(input.sha256))throw new TypeError("appendStepEvidence requires the evidence sha256");
  if(typeof input?.command!=="string"||!text(input.command))throw new TypeError("appendStepEvidence requires the executed command");
  if(!Number.isInteger(input?.exitCode))throw new TypeError("appendStepEvidence requires an integer exit code");
  if(typeof input?.failureSignature!=="string"||!text(input.failureSignature))throw new TypeError("appendStepEvidence requires a failure signature");
  if(input.exitCode!==0&&input.failureSignature==="none")throw new TypeError("a non-zero command needs a named failure signature");
  if(input.degraded!==undefined&&input.receiptRef!==undefined)throw new TypeError("a degraded human entry must not also claim a program receipt");
  if(input.writtenAt!==undefined)throw stepEvidenceError("STEP_EVIDENCE_WRITTEN_AT_CALLER","written_at 只由 store 在写入时盖章；调用方传值即拒");
  const receiptKind=input.receiptKind??(input.receiptRef!==undefined?"capture":undefined);
  if(receiptKind===undefined||!["capture","readback"].includes(receiptKind))throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE","声明步证据必须声明 receipt_kind=capture（或显式 degraded 的 readback）；只给 ref/sha256 不算");
  if(receiptKind==="capture"&&input.receiptRef===undefined)throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE","capture 证据必须给 receipt_ref；只给 ref/sha256 不算执行时捕获");
  if(receiptKind==="readback"&&input.degraded===undefined)throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION","没有收据的条目必须显式声明 degraded 读回通道；否则就是拿补录件当执行证据");
  // A declared readback is not an execution-time claim, so it needs no dispatch
  // identity; every capture claim does, and an unresolvable one is refused.
  const dispatch=receiptKind==="capture"?requireDispatch(identity.root,input.dispatchId):(text(input.dispatchId)?requireDispatch(identity.root,input.dispatchId):null);
  const writtenAt=new Date(options.now??Date.now()).toISOString();
  let receipt=null;
  if(receiptKind==="capture")assertClaimIdentity({taskRoot:identity.root,identity,input});
  if(receiptKind==="capture")receipt=verifyCaptureReceipt({taskRoot:identity.root,receipt:stepEvidenceReceipt(identity.root,input.receiptRef),receiptRef:input.receiptRef,command:input.command,exitCode:input.exitCode,dispatch,manifest:identity.manifest});
  const gate=receiptKind==="capture"?assertDeclaredGateCommand({taskRoot:identity.root,manifest:identity.manifest,materialRoot:input.materialRoot,phaseId:dispatch?.phase_id,argv:receipt.argv}):null;
  const entry={kind:"quality_evidence",source:input.source,step_slug:input.stepSlug,ref:input.ref,sha256:input.sha256,
    command:input.command,exit_code:input.exitCode,failure_signature:input.failureSignature,
    receipt_kind:receiptKind,dispatch_id:dispatch?.dispatch_id??null,written_at:writtenAt,
    ...(gate?{gate_command_ref:`${gate.card_ref}#L${gate.line}`}:{}),
    ...(receipt?{started_at:receipt.started_at}:{}),
    ...(input.receiptRef!==undefined?{receipt_ref:input.receiptRef}:{}),
    ...(input.degraded!==undefined?{degraded:{reason:input.degraded.reason,owner:input.degraded.owner,...(input.degraded.action!==undefined?{action:input.degraded.action}:{})}}:{}),
    ...(input.replaces!==undefined?{replaces:input.replaces}:{})};
  return withLock(identity.root,`workflowhub-${input.stage}-row`,()=>withStoreLock(identity.root,async()=>{
    const prior=factLines(readFile(join(identity.root,"facts.jsonl")),identity);
    // P2/T006: on build-code the target row is chosen by the writer's Phase
    // identity, not by "whichever row is current". Two Phases writing at once
    // therefore land on two rows. A write with no Phase identity keeps the
    // historical behaviour: the stage's only row, or the current one.
    const stageIndexes=prior.map(({value},position)=>value.record_kind==="stage"&&value.stage===input.stage?position:-1).filter(position=>position>=0);
    let stageIndex;
    // F-D: "no build-code row at all" keeps the pre-existing named error. A Phase
    // keyed write used to skip straight to STEP_EVIDENCE_PHASE_ROW_MISSING, which
    // replaced a public code for the same situation; the Phase-specific refusal
    // stays for "the stage exists but this Phase has no row".
    if(input.stage==="build-code"&&!stageIndexes.length)throw stepEvidenceError("STEP_EVIDENCE_STAGE_ROW_MISSING",`facts.jsonl has no ${input.stage} stage row; run the stage entry first`);
    if(input.stage==="build-code"&&text(dispatch?.phase_id)){
      stageIndex=buildCodeRowPositionForPhaseOrThrow(prior,dispatch.phase_id);
    }else stageIndex=input.stage==="build-code"?currentBuildCodePosition(prior):(stageIndexes[0]??-1);
    if(stageIndex<0)throw stepEvidenceError("STEP_EVIDENCE_STAGE_ROW_MISSING",`facts.jsonl has no ${input.stage} stage row; run the stage entry first`);
    const stageRow=prior[stageIndex].value;
    // P2/T006: the slot is scanned inside the chosen row only. Before this, a
    // second Phase's write found the first Phase's entry, called it a conflict,
    // and wrote into that row — the two records overwrote each other.
    const slot=(Array.isArray(stageRow.evidence?.value)?stageRow.evidence.value:[])
      .map((existing,index)=>({existing,lineIndex:stageIndex,index}))
      .filter(item=>item.existing&&item.existing.source===input.source&&item.existing.step_slug===input.stepSlug);
    if(slot.length>1)throw stepEvidenceError("EVIDENCE_SLOT_AMBIGUOUS",`${input.source}#${input.stepSlug} has ${slot.length} quality evidence entries in facts.jsonl#${stageIndex+1}; fix the facts slot before writing`,{slot_count:slot.length});
    if(slot.length===1){
      const current=slot[0].existing;
      if(input.replace===undefined){
        if(sameStepEvidence(current,entry))return Object.freeze({action:"unchanged",ref:`facts.jsonl#${slot[0].lineIndex+1}`,slot:{source:input.source,step_slug:input.stepSlug},value:Object.freeze(current)});
        throw stepEvidenceError("EVIDENCE_SLOT_CONFLICT",`${input.source}#${input.stepSlug} already has different evidence; re-run with --replace --expect-sha256=<current sha256>`,{current_sha256:current.sha256??null,current_ref:current.ref??null,current_command:current.command??null});
      }
      if(typeof input.replace.expectSha256!=="string"||current.sha256!==input.replace.expectSha256)throw stepEvidenceError("EVIDENCE_SLOT_CONFLICT",`--replace CAS mismatch for ${input.source}#${input.stepSlug}; the slot was not rewritten`,{current_sha256:current.sha256??null,current_ref:current.ref??null,current_command:current.command??null});
    }
    const evidence=[...(stageRow.evidence?.value??[])];
    if(slot.length===1){
      const current=slot[0].existing;
      // The stored index belongs to this row's own array now, so it can never
      // address another row's slot.
      if(!Number.isInteger(slot[0].index)||slot[0].index<0||slot[0].index>=evidence.length)throw stepEvidenceError("EVIDENCE_SLOT_AMBIGUOUS",`${input.source}#${input.stepSlug} slot index ${slot[0].index} is outside facts.jsonl#${stageIndex+1}'s evidence array`,{slot_index:slot[0].index,row_length:evidence.length});
      const replaces={ref:current.ref,sha256:current.sha256,command:current.command,exit_code:current.exit_code,failure_signature:current.failure_signature};
      evidence[slot[0].index]={...entry,replaces};
    }else evidence.push(entry);
    // Rebuild from the same fields the stage writers carry (STAGE_ROW_KEYS +
    // the cursor), so a whole-row rewrite cannot smuggle retired fields in.
    const fields=Object.fromEntries([...STAGE_ROW_KEYS,"phase_progress"].filter(key=>Object.hasOwn(stageRow,key)).map(key=>[key,stageRow[key]]));
    const updated={...fields,evidence:{value:evidence,...(stageRow.evidence?.reason!==undefined?{reason:stageRow.evidence.reason}:{})}};
    const written=await writeStageRowLocked(identity,updated,options);
    return Object.freeze({action:slot.length===1?"replaced":"inserted",ref:`facts.jsonl#${stageIndex+1}`,slot:{source:input.source,step_slug:input.stepSlug},value:Object.freeze(written.value)});
  }));
}
/**
 * P9/T033 — re-validate one stored entry against its capture receipt. The four
 * receipt fields must still agree with the entry; a readback kind never passes.
 */
export async function verifyStepEvidence(taskRoot, { taskId, entry } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  if (!plain(entry)) throw new TypeError("verifyStepEvidence requires the stored entry");
  if (entry.receipt_kind !== "capture") {
    throw stepEvidenceError("STEP_EVIDENCE_NOT_AT_EXECUTION", `证据项 receipt_kind=${entry.receipt_kind ?? "（缺）"} 不是执行时捕获`);
  }
  const receipt = stepEvidenceReceipt(identity.root, entry.receipt_ref);
  const dispatch = requireDispatch(identity.root, entry.dispatch_id);
  verifyCaptureReceipt({ taskRoot: identity.root, receipt, receiptRef: entry.receipt_ref, command: entry.command,
    exitCode: entry.exit_code, dispatch });
  return Object.freeze({ ok: true, receipt_ref: entry.receipt_ref, dispatch_id: entry.dispatch_id,
    started_at: receipt.started_at, ended_at: receipt.ended_at ?? null, written_at: entry.written_at ?? null,
    gate_command_ref: entry.gate_command_ref ?? null });
}
/**
 * P9/T033 — reconcile dispatch identity and the store-stamped written_at against
 * the capture window. An entry written before its capture started, or long after
 * the stage closed, is a named backfill/stale refusal.
 */
export async function verifyStepEvidenceProvenance({ taskRoot, taskId, entry } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  if (!plain(entry)) throw new TypeError("verifyStepEvidenceProvenance requires the stored entry");
  const dispatch = requireDispatch(identity.root, entry.dispatch_id);
  const written = Date.parse(entry.written_at ?? "");
  if (!Number.isFinite(written)) {
    throw stepEvidenceError("STEP_EVIDENCE_BACKFILLED", "证据项没有 store 盖章的 written_at；补录件不能当执行时证据");
  }
  let started = Date.parse(entry.started_at ?? "");
  let ended = NaN;
  if (entry.receipt_ref) {
    const receipt = stepEvidenceReceipt(identity.root, entry.receipt_ref);
    if (Number.isFinite(Date.parse(receipt.started_at ?? ""))) started = Date.parse(receipt.started_at);
    ended = Date.parse(receipt.ended_at ?? "");
  }
  if (!Number.isFinite(started)) {
    throw stepEvidenceError("STEP_EVIDENCE_RECEIPT_INCOMPLETE", "证据项没有可读的捕获开始时刻");
  }
  if (written < started) {
    throw stepEvidenceError("STEP_EVIDENCE_BACKFILLED", `written_at=${entry.written_at} 早于收据 started_at=${new Date(started).toISOString()}；写入时刻不在捕获窗口内`);
  }
  if (Number.isFinite(ended) && written > ended + CAPTURE_WINDOW_MS) {
    throw stepEvidenceError("STEP_EVIDENCE_STALE", `written_at=${entry.written_at} 晚于捕获窗口 ${new Date(ended).toISOString()}；超出捕获窗口的记录按补录处理`);
  }
  return Object.freeze({ ok: true, dispatch_id: dispatch.dispatch_id, dispatch_observed_at: dispatch.observed_at,
    written_at: entry.written_at, started_at: new Date(started).toISOString() });
}
/** Existing confirmation reader is retained only until the old producer is
 * removed; no current writer or hash authentication is added here. */
export function listCanonicalConfirmationRefs(taskRoot,taskId) {
  const identity=assertRoot(taskRoot,taskId),dir=join(identity.root,"quality","confirmations");
  let names;try{for(const target of [join(identity.root,"quality"),dir]){const st=lstatSync(target);if(st.isSymbolicLink()||!st.isDirectory())throw new Error("confirmation storage must be real");}names=readdirSync(dir);}catch(error){if(error.code==="ENOENT")return [];throw error;}
  return names.filter(name=>/^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(name)).sort().map(name=>{const ref=`quality/confirmations/${name}`;readFile(join(identity.root,ref));return ref;});
}
/** Passive finding facts for the existing human handoff reader; no completion
 * validator, verdict counters or new persisted object are created. */
export function readCurrentStageFindingDispositionSummary(taskRoot,{taskId,stage}={}) {
  assertRoot(taskRoot,taskId);const rows=readTaskFacts(taskRoot).filter(value=>value.record_kind==="stage"&&value.stage===stage),row=stage==="build-code"?rows[currentBuildCodePosition(rows.map(value=>({value})))]:rows[0];
  return row?{items:row.finding_dispositions??[]}:null;
}

// ---------------------------------------------------------------------------
// P9/T029–T034 — reflection records, the stage handoff gate, execution-time
// step evidence and the authoring originals. These functions only read and
// refuse by name; they never invent a record, rewrite a historical byte or act
// as a second progress ledger. Consumers: the dispatch brief reader (P8/T023),
// the one publish entry (safe-write.appendRecord), the declared-step evidence
// writer and the build-plan authoring reader (P8/T022).
// ---------------------------------------------------------------------------
const UNIT_REFLECTION_DIR = "quality/evidence/reflection";
const COST_LEDGER_REF = "main-agent-cost.md";
export const STAGE_REFLECTION_KEYS = Object.freeze([
  "record_refs", "cost_ref", "promoted", "dismissed", "not_executed", "readings_changed", "next_action",
]);
export const AUTHORING_ORIGINAL_KINDS = Object.freeze(["target-failure", "sample-readable", "write-set-conflict"]);

function p9Error(code, message, detail = {}) {
  const error = new Error(message);
  error.code = code;
  Object.assign(error, detail);
  return error;
}
function p9Canonical(value) {
  if (Array.isArray(value)) return value.map(p9Canonical);
  if (plain(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, p9Canonical(value[key])]));
  return value;
}
function p9Digest(value) { return createHash("sha256").update(JSON.stringify(p9Canonical(value))).digest("hex"); }
function p9Ref(root, ref) {
  if (!text(ref) || ref.includes("\\") || ref.split("/").some((part) => !part || part === "." || part === "..")) {
    throw p9Error("REFLECTION_REF_INVALID", `ref 必须是任务根下的安全相对路径：${ref}`);
  }
  return readFile(join(root, ref));
}
function p9LineField(body, key) {
  const match = new RegExp(`^-\\s*${key}\\s*[:：]\\s*(.+)$`, "m").exec(body);
  return match ? match[1].trim() : null;
}
function p9Group(body, label) {
  const rows = [];
  for (const line of body.split("\n")) {
    const match = new RegExp(`^-\\s*${label}\\s*[:：]\\s*(.*)$`).exec(line.trim());
    if (!match) continue;
    const value = match[1].trim();
    if (!value) continue;
    const landing = /→([^\s（(]+)/.exec(value)?.[1] ?? null;
    const command = /command\s*[:：]\s*([^；;]+)/.exec(value)?.[1]?.trim() ?? null;
    const cwd = /cwd\s*[:：]\s*([^；;]+)/.exec(value)?.[1]?.trim() ?? null;
    rows.push({ label, summary: value, landing, command, cwd, empty: value === "无" });
  }
  return rows;
}
/** Parse one unit reflection record. Shared by the reader and the stage
 * aggregate so both use the same field grammar (no second parser). */
function parseUnitReflection(body, ref) {
  const taskId = p9LineField(body, "task_id");
  const unitSlug = p9LineField(body, "unit_slug");
  const dispatchId = p9LineField(body, "dispatch_id");
  const observedAt = p9LineField(body, "observed_at");
  const questions = /^-\s*问题：.*$/m.exec(body)?.[0]?.trim() ?? null;
  const five = ["问题", "以前有没有", "实际改了什么", "为什么不用更高层", "怎么证明"];
  const promoted = p9Group(body, "晋升");
  const dismissed = p9Group(body, "驳回");
  const notExecuted = p9Group(body, "未执行");
  const allEmpty = [promoted, dismissed, notExecuted].every((rows) => !rows.length || rows.some((row) => row.empty));
  return {
    ref, task_id: taskId, unit_slug: unitSlug, dispatch_id: dispatchId, observed_at: observedAt,
    questions, promoted, dismissed, not_executed: notExecuted, all_empty: allEmpty,
    readings: p9LineField(body, "读数"), next_action: p9LineField(body, "下次改什么"),
    five_labels_complete: Boolean(questions) && five.every((label) => questions.includes(label)),
  };
}
/**
 * P9/T029 — read back the newest unit reflection record. Unit completion writes
 * the Markdown; this reader is the only store-side accessor (no second writer).
 * Named refusals: UNIT_REFLECTION_MISSING, UNIT_REFLECTION_TASK_MISMATCH,
 * UNIT_REFLECTION_STALE.
 */
export async function readUnitReflection(taskRoot, { taskId, dispatchStartedAt, unitSlug } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  const dir = join(identity.root, UNIT_REFLECTION_DIR);
  let names;
  try { names = readdirSync(dir).filter((name) => /^unit-.+\.md$/.test(name)).sort(); }
  catch (error) { if (error.code === "ENOENT") names = []; else throw error; }
  if (unitSlug) names = names.filter((name) => name.includes(`-${unitSlug}-`) || name.endsWith(`-${unitSlug}.md`));
  if (!names.length) {
    throw p9Error("UNIT_REFLECTION_MISSING", `没有单元复盘记录：${UNIT_REFLECTION_DIR}/unit-*.md；单元完成时必须当场写一条（owner＝该单元收尾者）`);
  }
  const ref = `${UNIT_REFLECTION_DIR}/${names.at(-1)}`;
  const body = p9Ref(identity.root, ref);
  const record = parseUnitReflection(body, ref);
  record.sha256 = createHash("sha256").update(body).digest("hex");
  record.bytes = Buffer.byteLength(body, "utf8");
  if (record.task_id !== identity.taskId) {
    throw p9Error("UNIT_REFLECTION_TASK_MISMATCH", `${ref} 的 task_id=${record.task_id ?? "（缺）"} 不是当前任务 ${identity.taskId}`);
  }
  const observed = Date.parse(record.observed_at ?? "");
  if (!Number.isFinite(observed)) {
    throw p9Error("UNIT_REFLECTION_STALE", `${ref} 的 observed_at 不是真实发出时刻：${record.observed_at ?? "（缺）"}`);
  }
  if (text(dispatchStartedAt)) {
    const started = Date.parse(dispatchStartedAt);
    if (!Number.isFinite(started)) throw new TypeError("dispatchStartedAt must be a real time");
    if (observed > started) {
      throw p9Error("UNIT_REFLECTION_STALE", `${ref} 的 observed_at=${record.observed_at} 晚于本次派发开始 ${dispatchStartedAt}；后写的记录不能冒充上一单元复盘`);
    }
  }
  if (!text(record.unit_slug)) throw p9Error("UNIT_REFLECTION_MISSING", `${ref} 缺 unit_slug；记录必须点名它属于哪个单元`);
  if (!text(record.dispatch_id)) throw p9Error("UNIT_REFLECTION_MISSING", `${ref} 缺 dispatch_id；没有派发标识的记录不能作为下一单元的派发输入`);
  if (!record.five_labels_complete) {
    throw p9Error("UNIT_REFLECTION_MISSING", `${ref} 缺五问一行（问题／以前有没有／实际改了什么／为什么不用更高层／怎么证明）`);
  }
  if (record.all_empty) {
    throw p9Error("UNIT_REFLECTION_MISSING", `${ref} 的三组只读行全空；至少一组要给实或“无＋理由”`);
  }
  return Object.freeze(record);
}
function stageRowEntry(identity, stage) {
  const prior = factLines(readFile(join(identity.root, "facts.jsonl")), identity);
  const positions = prior.map(({ value }, position) => value.record_kind === "stage" && value.stage === stage ? position : -1).filter(position => position >= 0);
  if (stage === "build-code") {
    // P24: the stage aggregate may sit on an earlier Phase row while the new
    // Phase has not written one yet; the gate reads the newest real aggregate.
    const recorded = (position) => Date.parse(prior[position].value.phase_progress?.recorded_at ?? "");
    const withValue = positions.filter(position => prior[position].value.spec_analyze?.value);
    if (withValue.length) {
      const index = withValue.reduce((best, position) => recorded(position) >= recorded(best) ? position : best);
      return { index, value: prior[index].value };
    }
  }
  const index = stage === "build-code" ? currentBuildCodePosition(prior) : (positions[0] ?? -1);
  return index < 0 ? null : { index, value: prior[index].value };
}
// One strict reading of "which line is a cost row": a 27-column escaped row whose
// first cell is a real ISO timestamp. Without it a two-column fake could pass the
// gate while `--read` rejects the same file (two decoders, one door).
function isCostLedgerRow(line) {
  if (!line.startsWith("|") || !line.endsWith("|")) return false;
  const cells = line.split("|").slice(1, -1);
  if (cells.length !== 27) return false;
  const first = cells[0].trim();
  return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(first) && Number.isFinite(Date.parse(first));
}
function costRowRef(root) {
  let body;
  try { body = readFile(join(root, COST_LEDGER_REF)); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
  const lines = body.split("\n");
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (isCostLedgerRow(lines[index])) return { ref: `${COST_LEDGER_REF}#L${index + 1}`, body };
  }
  return { ref: null, body };
}
function assertReflectionValue(identity, value) {
  if (!plain(value)) throw p9Error("STAGE_REFLECTION_MISSING", "spec_analyze.value 不是七项对象");
  const missing = STAGE_REFLECTION_KEYS.filter((key) => !Object.hasOwn(value, key));
  if (missing.length) throw p9Error("STAGE_REFLECTION_MISSING", `spec_analyze.value 缺七项中的 ${missing.join(", ")}`);
  if (!Array.isArray(value.record_refs) || value.record_refs.length === 0) {
    throw p9Error("STAGE_REFLECTION_MISSING", "spec_analyze.value.record_refs 为空；阶段复盘必须指向真实单元记录");
  }
  for (const ref of value.record_refs) {
    try { p9Ref(identity.root, ref); }
    catch (error) {
      throw p9Error("STAGE_REFLECTION_MISSING", `spec_analyze.value.record_refs 的 ${ref} 不可读：${error.code ?? error.message}`);
    }
  }
  for (const key of ["promoted", "dismissed", "not_executed"]) {
    if (!Array.isArray(value[key]) || !value[key].length) throw p9Error("STAGE_REFLECTION_MISSING", `spec_analyze.value.${key} 必须是至少一条的真实清单（无事项写“无（理由）”）`);
  }
  for (const key of ["readings_changed", "next_action"]) {
    if (!text(value[key])) throw p9Error("STAGE_REFLECTION_MISSING", `spec_analyze.value.${key} 不能为空`);
  }
  if (!text(value.cost_ref) || !/^main-agent-cost\.md#L\d+$/.test(value.cost_ref)) {
    throw p9Error("STAGE_REFLECTION_MISSING", `spec_analyze.value.cost_ref 不是账本行指针：${value.cost_ref ?? "（缺）"}`);
  }
  return value;
}
/**
 * P9/T030 — read the seven-item stage aggregate from the current stage row.
 * A null value, a missing item, an unreadable record ref or a cost ref that does
 * not point at a ledger line is STAGE_REFLECTION_MISSING.
 */
export async function readStageReflection(taskRoot, { taskId, stage } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  if (!WORKFLOW_STAGES.has(stage)) throw new TypeError("stage reflection requires a current stage");
  const entry = stageRowEntry(identity, stage);
  if (!entry) throw p9Error("STAGE_REFLECTION_MISSING", `facts.jsonl 没有 ${stage} 阶段行；没有阶段行就没有阶段复盘`);
  const wrapped = entry.value.spec_analyze;
  if (plain(wrapped) && wrapped.value === null) {
    throw p9Error("STAGE_REFLECTION_MISSING", `${stage} 阶段行的 spec_analyze 为空：${wrapped.reason ?? "no reason recorded"}`);
  }
  const value = assertReflectionValue(identity, plain(wrapped) ? wrapped.value : null);
  const rowRef = `facts.jsonl#${entry.index + 1}`;
  return Object.freeze({ stage, ref: rowRef, value });
}
/**
 * P9/T030 — the publish gate's first assertion. Returns the token the one
 * publish entry requires; the token is recomputed from the current stage row,
 * so it cannot be minted without a real aggregate.
 */
export async function assertStageReflection(taskRoot, { taskId, stage } = {}) {
  const reflection = await readStageReflection(taskRoot, { taskId, stage });
  return Object.freeze({ stage, ref: reflection.ref, value: reflection.value, token: `stage-reflection:${p9Digest(reflection.value)}` });
}
/**
 * P9/T030 — the closeout producer. Builds the seven items from the real unit
 * records and the real cost line; when either is absent it returns a named
 * reason instead of inventing values, and the publish gate keeps refusing.
 */
export async function deriveStageReflection(taskRoot, { taskId, stage } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  if (!WORKFLOW_STAGES.has(stage)) throw new TypeError("stage reflection requires a current stage");
  const dir = join(identity.root, UNIT_REFLECTION_DIR);
  let names;
  try { names = readdirSync(dir).filter((name) => /^unit-.+\.md$/.test(name)).sort(); }
  catch (error) { if (error.code === "ENOENT") names = []; else throw error; }
  if (!names.length) return Object.freeze({ value: null, reason: `STAGE_REFLECTION_MISSING: ${UNIT_REFLECTION_DIR} 没有单元记录` });
  const recordRefs = names.map((name) => `${UNIT_REFLECTION_DIR}/${name}`);
  const records = recordRefs.map((ref) => parseUnitReflection(p9Ref(identity.root, ref), ref));
  const cost = costRowRef(identity.root);
  if (!cost || !cost.ref) {
    return Object.freeze({ value: null, reason: "STAGE_REFLECTION_MISSING: main-agent-cost.md 没有真实账本行" });
  }
  const last = records.at(-1);
  // The stage aggregate merges every unit record in order; a later record adds to
  // the stage, it does not replace what earlier units promoted or dismissed.
  const merged = (key) => records.flatMap((record) => record[key] ?? []);
  const value = {
    record_refs: recordRefs,
    cost_ref: cost.ref,
    promoted: merged("promoted"),
    dismissed: merged("dismissed"),
    not_executed: merged("not_executed"),
    readings_changed: records.map((record) => record.readings).filter((row) => text(row)).at(-1)
      ?? "无（本阶段单元记录没有读数变化，原因：记录未写读数行）",
    next_action: last.next_action ?? "无（本单元没有写下一步，原因：记录未写该句）",
  };
  return Object.freeze({ value: Object.freeze(value), reason: null });
}
function currentWorkflows(stage) {
  return JSON.parse(readFileSync(new URL(`../../workflows/${stage}/steps.json`, import.meta.url), "utf8"));
}
function closeoutStepOf(manifest) {
  const steps = Array.isArray(manifest?.steps) ? manifest.steps : [];
  return steps.find((step) => step?.step_slug === "closeout") ?? steps.at(-1) ?? null;
}
// The pointer is declared on the closeout step's own field. It is deliberately
// NOT appended to completion_evidence: two earlier accepted contracts freeze that
// array byte for byte, and the pointer is read by this publish gate rather than
// by the declared-evidence reader.
function handoffPointerEntry(manifest) {
  const step = closeoutStepOf(manifest);
  if (!step) return { step: null, entry: null, field: null };
  const declared = step.closeout_handoff_ref;
  const rows = Array.isArray(declared) ? declared : declared ? [declared] : [];
  const fromNewField = rows.find((row) => row?.kind === "handoff_pointer")
    ?? rows.find((row) => typeof row?.uri_or_path === "string" && row.uri_or_path.startsWith("quality/evidence/p9/") && row.uri_or_path.endsWith(".json"));
  if (fromNewField) return { step, entry: fromNewField, field: "closeout_handoff_ref" };
  // Compatibility: a manifest that still carries the pointer inside the declared
  // evidence list is read the same way, never silently ignored.
  const legacy = Array.isArray(step.completion_evidence) ? step.completion_evidence : [];
  const entry = legacy.find((row) => row?.kind === "handoff_pointer")
    ?? legacy.find((row) => typeof row?.uri_or_path === "string" && row.uri_or_path.startsWith("quality/evidence/p9/") && row.uri_or_path.endsWith(".json"));
  return { step, entry: entry ?? null, field: entry ? "completion_evidence" : null };
}
/**
 * P9/T030 + T032 — the one publish gate. A handoff may only be published after
 * (1) the stage aggregate exists, (2) the cost ledger has a real row, (3) the
 * closeout step declares the handoff pointer and (4) that pointer binds the
 * exact bytes being published. Named refusals per check; nothing is written here.
 */
export async function assertStageHandoffPublish({ taskRoot, taskId, stage, bytes, stepsManifest } = {}) {
  const identity = assertRoot(taskRoot, taskId);
  if (!WORKFLOW_STAGES.has(stage)) throw new TypeError("handoff publication requires a current stage");
  if (!Buffer.isBuffer(bytes) && typeof bytes !== "string") throw new TypeError("handoff publication requires the exact bytes");
  const payload = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const reflection = await assertStageReflection(identity.root, { stage });
  const cost = costRowRef(identity.root);
  if (!cost) throw p9Error("COST_LEDGER_MISSING", `${COST_LEDGER_REF} 不存在；阶段交接必须有成本行（owner＝阶段收口执行者）`);
  if (!cost.ref) throw p9Error("COST_LEDGER_EMPTY", `${COST_LEDGER_REF} 没有 27 列真实数据行（只有表头或行不完整）；先跑 --record`);
  if (reflection.value.cost_ref !== cost.ref) {
    throw p9Error("COST_LEDGER_MISSING", `阶段复盘的 cost_ref=${reflection.value.cost_ref} 与账本最新行 ${cost.ref} 不一致；先补齐本次成本行`);
  }
  const manifest = stepsManifest ?? currentWorkflows(stage);
  const { step, entry, field } = handoffPointerEntry(manifest);
  if (!step || !entry) {
    throw p9Error("HANDOFF_POINTER_MISSING", `${stage} 收口步骤的 closeout_handoff_ref 没有声明 quality/evidence/p9/${stage}-handoff.json 指针（owner＝phase9-dev）`);
  }
  let pointer;
  try { pointer = JSON.parse(p9Ref(identity.root, entry.uri_or_path).toString("utf8")); }
  catch (error) {
    if (error.code === "HANDOFF_POINTER_MISSING") throw error;
    throw p9Error("HANDOFF_POINTER_MISSING", `${stage} 第 ${step.step_id} 步声明的指针不可读：${entry.uri_or_path}（${error.code ?? error.message}）`);
  }
  const fields = ["handoff_path", "handoff_sha256", "fifth_line_ref", "cost_line_ref", "spec_analyze_ref"];
  const missing = fields.filter((key) => !text(pointer?.[key]));
  if (missing.length) throw p9Error("HANDOFF_POINTER_MISMATCH", `${entry.uri_or_path} 缺指针字段 ${missing.join(", ")}`);
  const digest = createHash("sha256").update(payload).digest("hex");
  if (pointer.handoff_sha256 !== digest) {
    throw p9Error("HANDOFF_POINTER_MISMATCH", `${entry.uri_or_path} 的 handoff_sha256 与本次交接字节不符；指针必须是本次写出的`);
  }
  if (pointer.cost_line_ref !== reflection.value.cost_ref) {
    throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 cost_line_ref=${pointer.cost_line_ref} 不是当前成本行 ${reflection.value.cost_ref}`);
  }
  if (pointer.spec_analyze_ref !== reflection.ref) {
    throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 spec_analyze_ref=${pointer.spec_analyze_ref} 不是当前阶段行 ${reflection.ref}`);
  }
  const fifthFile = String(pointer.fifth_line_ref).split("#")[0];
  const fifthBody = p9Ref(identity.root, fifthFile).toString("utf8");
  if (!/阶段复盘|晋升/.test(fifthBody)) {
    throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 fifth_line_ref 读不到阶段复盘行内容：${pointer.fifth_line_ref}`);
  }
  if (pointer.handoff_path) {
    let existing;
    try { existing = join(identity.root, pointer.handoff_path); if (!/^quality\/evidence\/handoff\//.test(pointer.handoff_path)) throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 handoff_path 不在 quality/evidence/handoff 下：${pointer.handoff_path}`); }
    catch (error) { if (error.code === "HANDOFF_POINTER_MISMATCH") throw error; throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 handoff_path 非法：${pointer.handoff_path}`); }
    try {
      const prior = readFile(existing);
      if (createHash("sha256").update(prior).digest("hex") !== digest) {
        throw p9Error("HANDOFF_POINTER_MISMATCH", `指针的 handoff_path 已存在且字节不同：${pointer.handoff_path}`);
      }
    } catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  const dir = join(identity.root, "quality", "evidence", "handoff");
  try {
    for (const name of readdirSync(dir)) {
      if (!name.endsWith(`-${stage}-handoff.md`)) continue;
      const prior = readFile(join(dir, name));
      if (createHash("sha256").update(prior).digest("hex") === digest) {
        throw p9Error("HANDOFF_ALREADY_PUBLISHED", `${stage} 已发布过同一字节的交接：${name}；重复发布不新增第二份`);
      }
    }
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  return Object.freeze({ stage, token: reflection.token, reflection: reflection.value, cost_ref: cost.ref,
    pointer_ref: entry.uri_or_path, pointer_field: field, handoff_sha256: digest });
}

// ---------------------------------------------------------------------------
// P9/T034 — the authoring originals and the problem-disappearance / adjacent
// failure pair. The declaration lives in workflows/build-plan/steps.json; these
// readers consume that declaration, so a missing declaration is itself a named
// refusal instead of a silent pass.
// ---------------------------------------------------------------------------
function buildPlanSpecStep() {
  const manifest = JSON.parse(readFileSync(new URL("../../workflows/build-plan/steps.json", import.meta.url), "utf8"));
  const step = (manifest.steps ?? []).find((item) => item?.step_slug === "spec-plan") ?? null;
  return { manifest, step };
}
function authoringDeclaration() {
  const { step } = buildPlanSpecStep();
  if (!step) return { step: null, originals: [], pair: null };
  const inputs = Array.isArray(step.required_inputs) ? step.required_inputs : [];
  return {
    step,
    originals: inputs.filter((item) => item?.kind === "authoring_original").map((item) => item.uri_or_path),
    pair: inputs.find((item) => item?.kind === "authoring_problem_pair")?.uri_or_path ?? null,
  };
}
function cardSubmittedAt(root, cardPath) {
  const body = p9Ref(root, cardPath).toString("utf8");
  const match = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)/.exec(body);
  if (match && Number.isFinite(Date.parse(match[1]))) return Date.parse(match[1]);
  const stat = lstatSync(join(root, cardPath));
  if (!Number.isFinite(stat.mtimeMs)) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `卡片 ${cardPath} 没有可读的提交时刻`);
  return stat.mtimeMs;
}
/**
 * P9/T034 — read the three execution-time authoring originals. Each one must
 * carry its dispatch id, its own observed_at and the card it was written for,
 * and must predate that card's submission. Anything else is a backfilled
 * original, refused by name.
 */
export async function readAuthoringOriginals({ taskPath, taskId } = {}) {
  const identity = assertRoot(taskPath, taskId);
  const declaration = authoringDeclaration();
  if (!declaration.step) throw p9Error("AUTHORING_EVIDENCE_MISSING", "workflows/build-plan/steps.json 没有写卡步骤（spec-plan）；缺声明即缺证据（owner＝phase9-dev）");
  const declared = declaration.originals;
  const missingKinds = AUTHORING_ORIGINAL_KINDS.filter((kind) => !declared.some((ref) => ref.includes(kind)));
  if (!declared.length || missingKinds.length) {
    throw p9Error("AUTHORING_EVIDENCE_MISSING", `写卡步骤没有声明三原件 ${missingKinds.join(", ") || "（全部）"}；缺声明即缺证据（owner＝phase9-dev）`);
  }
  const originals = [];
  for (const ref of declared) {
    let body;
    try { body = JSON.parse(p9Ref(identity.root, ref).toString("utf8")); }
    catch (error) {
      if (error.code === "AUTHORING_EVIDENCE_BACKFILLED" || error.code === "AUTHORING_EVIDENCE_MISSING") throw error;
      if (error.code === "ENOENT") throw p9Error("AUTHORING_EVIDENCE_MISSING", `三原件 ${ref} 不存在；缺件是缺件，不是回填件（owner＝写卡者）`);
      throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `三原件 ${ref} 不可读或不是 JSON：${error.code ?? error.message}`);
    }
    const kind = String(body?.kind ?? ref.split("/").at(-1).replace(/\.json$/, ""));
    if (!AUTHORING_ORIGINAL_KINDS.includes(kind)) {
      throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 kind=${kind} 不是三原件之一`);
    }
    for (const field of ["dispatch_id", "observed_at", "card_path", "command", "argv", "cwd", "exit_code", "failure_signature"]) {
      if (body?.[field] === undefined || body?.[field] === null || body?.[field] === "") {
        throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 缺 ${field}；三原件必须是执行时捕获`);
      }
    }
    const observed = Date.parse(body.observed_at);
    if (!Number.isFinite(observed)) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 observed_at 不是时间`);
    const submitted = cardSubmittedAt(identity.root, body.card_path);
    if (observed > submitted) {
      throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 observed_at=${body.observed_at} 晚于卡片 ${body.card_path} 提交时刻；事后补写不算现场件`);
    }
    let dispatch;
    try { dispatch = requireDispatch(identity.root, body.dispatch_id); }
    catch (error) {
      throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 dispatch_id 不在当前任务派发回执里；无来源的现场件按回填处理`);
    }
    if (Number.isFinite(Date.parse(dispatch.observed_at ?? "")) && observed < Date.parse(dispatch.observed_at)) {
      throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 observed_at 早于本次派发 ${dispatch.observed_at}；不是本次现场捕获`);
    }
    if (kind === "sample-readable") {
      const reading = String(body.observation ?? "").trim();
      if (!reading || reading.length < 4) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 没有写“读到什么”；一条 test -r 不算样本可读`);
      if (!text(body.sample_path) && !text(body.sample_sha256)) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 没有样本路径或 sha256；样本可读要指向真实样本`);
    }
    if (kind === "target-failure") {
      if (!Number.isInteger(body.exit_code) || body.exit_code === 0) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 exit_code 必须是真实非零退出；先通过的不算目标失败`);
      if (!text(body.failure_signature) || body.failure_signature === "none") throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 必须带原始失败签名`);
      if (!argvMatchesCommand(body.command, body.argv)) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 的 argv 与 command 不是同一条命令`);
    }
    if (kind === "write-set-conflict" && !text(body.observation)) throw p9Error("AUTHORING_EVIDENCE_BACKFILLED", `${ref} 没有写检查输出与冲突项`);
    originals.push(Object.freeze({
      kind, ref, dispatch_id: body.dispatch_id, observed_at: body.observed_at, card_path: body.card_path,
      command: body.command, exit_code: body.exit_code, failure_signature: body.failure_signature,
    }));
  }
  return Object.freeze({ ok: true, status: "present", step: declaration.step.step_id,
    originals: Object.freeze(originals), refs: Object.freeze(declared) });
}
/**
 * P9/T034 — verify the problem-disappearance pair and the adjacent failure: one
 * command, one argv, one cwd, one input hash, a failing RED next to a passing
 * GREEN that makes the original signature disappear.
 */
export async function verifyProblemPair({ taskPath, taskId } = {}) {
  const identity = assertRoot(taskPath, taskId);
  const declaration = authoringDeclaration();
  if (!declaration.pair) {
    throw p9Error("PAIR_NOT_ADJACENT", "写卡步骤没有声明问题消失/就近失败成对件（authoring_problem_pair）");
  }
  let pair;
  try { pair = JSON.parse(p9Ref(identity.root, declaration.pair).toString("utf8")); }
  catch (error) {
    if (error.code === "PAIR_NOT_ADJACENT") throw error;
    throw p9Error("PAIR_NOT_ADJACENT", `成对件 ${declaration.pair} 不可读或不是 JSON：${error.code ?? error.message}`);
  }
  const red = pair?.red, green = pair?.green;
  if (!plain(red) || !plain(green)) throw p9Error("PAIR_NOT_ADJACENT", "成对件必须同时有 red 与 green 两件");
  for (const field of ["pair_id", "command", "argv", "cwd"]) {
    if (!text(pair?.[field]) && !Array.isArray(pair?.[field])) throw p9Error("PAIR_NOT_ADJACENT", `成对件缺 ${field}`);
  }
  if (!Array.isArray(pair.argv) || !pair.argv.length) throw p9Error("PAIR_NOT_ADJACENT", "成对件 argv 必须是命令数组");
  if (!argvMatchesCommand(pair.command, pair.argv)) throw p9Error("PAIR_NOT_ADJACENT", "成对件 argv 与 command 不是同一条命令");
  for (const side of ["red", "green"]) {
    const item = side === "red" ? red : green;
    if (!Number.isInteger(item.exit_code)) throw p9Error("PAIR_NOT_ADJACENT", `${side} 缺整数 exit_code`);
    if (!text(item.input_sha256)) throw p9Error("PAIR_NOT_ADJACENT", `${side} 缺 input_sha256`);
    if (!text(item.output_ref)) throw p9Error("PAIR_NOT_ADJACENT", `${side} 缺 output_ref`);
    if (!Number.isFinite(Date.parse(item.captured_at ?? ""))) throw p9Error("PAIR_NOT_ADJACENT", `${side} 缺真实 captured_at`);
    try { p9Ref(identity.root, item.output_ref); }
    catch (error) { throw p9Error("PAIR_NOT_ADJACENT", `${side} 的 output_ref 不可读：${item.output_ref}`); }
  }
  if (red.exit_code === 0) throw p9Error("PAIR_NOT_ADJACENT", "RED 必须非零退出；先通过的不算失败原件");
  if (green.exit_code !== 0) throw p9Error("PAIR_NOT_ADJACENT", "GREEN 必须退 0；没有通过就没有问题消失");
  if (red.input_sha256 !== green.input_sha256) {
    throw p9Error("PAIR_NOT_ADJACENT", `RED/GREEN 的 input_sha256 不同（${red.input_sha256} ≠ ${green.input_sha256}）；不是同一输入的前后相邻件`);
  }
  if (!text(red.failure_signature) || red.failure_signature === "none") {
    throw p9Error("PAIR_NOT_ADJACENT", "RED 必须带原始失败签名");
  }
  if (green.failure_signature !== "none") {
    throw p9Error("PAIR_NOT_ADJACENT", `GREEN 仍带失败签名 ${green.failure_signature}；原签名没有消失`);
  }
  const redAt = Date.parse(red.captured_at), greenAt = Date.parse(green.captured_at);
  if (greenAt < redAt) throw p9Error("PAIR_NOT_ADJACENT", "GREEN 早于 RED；前后顺序不成立");
  const observed = Date.parse(pair.observed_at ?? red.captured_at);
  let dispatch;
  try { dispatch = requireDispatch(identity.root, pair.dispatch_id ?? red.dispatch_id); }
  catch (error) {
    throw p9Error("PAIR_NOT_ADJACENT", `成对件没有可解析的 dispatch_id；无来源的前后件不算就近失败`);
  }
  if (Number.isFinite(Date.parse(dispatch.observed_at ?? "")) && redAt < Date.parse(dispatch.observed_at)) {
    throw p9Error("PAIR_NOT_ADJACENT", `RED 的 captured_at=${red.captured_at} 早于本次派发 ${dispatch.observed_at}；历史基线不算本次失败`);
  }
  return Object.freeze({ ok: true, pair_id: pair.pair_id, ref: declaration.pair, command: pair.command,
    argv: pair.argv, cwd: pair.cwd, input_sha256: red.input_sha256,
    red: Object.freeze({ exit_code: red.exit_code, failure_signature: red.failure_signature, output_ref: red.output_ref, captured_at: red.captured_at }),
    green: Object.freeze({ exit_code: green.exit_code, failure_signature: green.failure_signature, output_ref: green.output_ref, captured_at: green.captured_at }),
    observed_at: Number.isFinite(observed) ? new Date(observed).toISOString() : null });
}
