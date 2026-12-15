/**
 * Runtime adapter for the planning route's four gates (R12–R15).
 *
 * The pure judgments live in `src/planning-gate/domain/*`; this file owns every
 * read: the batch files the record entry appends, the requirement index, the
 * decision log, the confirmation originals and the target bytes. Keeping the IO
 * here is what lets the checker, `stage-runtime` and the record entry share one
 * judgment instead of three drifting copies.
 *
 * Governance: private runtime capability of the planning route. It adds no
 * public runtime behavior, no second ledger and no new progress source. Owner:
 * the planning-gate module (`src/planning-gate/`). Delete condition: when the
 * planning route's four gates are replaced by an independently verified owner
 * and every caller is migrated; the existing evidence files stay read-only.
 */
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import {
  judgeResearchOpen, judgeStep2Replies, PLANNING_REPLY_SCHEMA,
} from '../../src/planning-gate/domain/planning-reply-rule.mjs';
import {
  BREAKDOWN_RECOMPUTE_SCHEMA, judgeBreakdownRecompute, parseBreakdownTables,
} from '../../src/planning-gate/domain/breakdown-recompute-rule.mjs';
import {
  canonicalMapText, judgePrdFirstWrite, PRD_MAP_DIR, PRD_MAP_SCHEMA,
} from '../../src/planning-gate/domain/prd-first-write-rule.mjs';

const text = value => typeof value === 'string' && value.trim() !== '';
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export const PLANNING_GATE_CONFIG = 'config/planning-gates.json';
export const TALK_DIR = 'quality/evidence/decision-log-refs/talk/';
export const BREAKDOWN_DIR = 'quality/evidence/breakdown/';
export const RESEARCH_DIR = 'quality/evidence/research/';
export const CONFIRMATION_DIR = 'quality/evidence/human-confirmations/';
export const REQUIREMENT_INDEX = 'quality/evidence/decision-log-refs/requirement-index.md';
export const BREAKDOWN_RECOMPUTE_SUFFIX = '-breakdown-recompute.json';

const BATCH_KINDS = Object.freeze({
  // The record entry appends `<date>-<seq>-<slug>.json`: the slug is the suffix,
  // not the prefix, so the pattern must match the real filename it produces.
  step2: { dir: TALK_DIR, pattern: /-step2-replies\.json$/, schema: PLANNING_REPLY_SCHEMA, label: '第 2 步逐条答复批次' },
  'prd-map': { dir: PRD_MAP_DIR, pattern: /-prd-map\.json$/, schema: PRD_MAP_SCHEMA, label: '第 5 步证据区地图' },
  'breakdown-recompute': { dir: BREAKDOWN_DIR, pattern: new RegExp(`${BREAKDOWN_RECOMPUTE_SUFFIX.replace('.', '\\.')}$`), schema: BREAKDOWN_RECOMPUTE_SCHEMA, label: '第 4 步独立复算回执' },
});

/** The activation day and its owner. Missing/unparseable config is a named gap, never a silent legacy fallback. */
export function planningGateConfig({ repoRoot } = {}) {
  let raw;
  try { raw = readFileSync(resolve(repoRoot ?? '.', PLANNING_GATE_CONFIG), 'utf8'); }
  catch { return { ok: false, error: `闸配置不可读：读不到 ${PLANNING_GATE_CONFIG}；缺启用日不能静默退回旧判据` }; }
  try {
    const parsed = JSON.parse(raw);
    const activatedAt = text(parsed.activated_at) ? parsed.activated_at.trim() : null;
    const time = activatedAt ? Date.parse(activatedAt) : NaN;
    if (!Number.isFinite(time)) return { ok: false, error: `闸配置不可读：activated_at「${activatedAt ?? '缺'}」不可解析` };
    if (!text(parsed.owner) || !text(parsed.delete_condition)) {
      return { ok: false, error: '闸配置不可读：缺 owner 或 delete_condition；过渡机制必须写明谁负责与何时删除' };
    }
    return { ok: true, activatedAt, time, owner: parsed.owner, deleteCondition: parsed.delete_condition };
  } catch (error) { return { ok: false, error: `闸配置不可读：${error.message}` }; }
}

/**
 * Read a task-root-relative original without following a link or escaping the
 * task root. Returns bytes + sha or a named reason; never throws into a gate.
 */
export function readPlanningFile({ taskPath, ref, rootPath = null, label = '任务根' }) {
  if (!text(ref) || ref.includes('\0') || ref.includes('\\') || isAbsolute(ref)) return { ok: false, reason: `路径不可用：${ref}` };
  let root;
  try { root = realpathSync(rootPath ?? taskPath); } catch (error) { return { ok: false, reason: `${label}不可解析：${error.code ?? error.message}` }; }
  let path;
  try { path = realpathSync(resolve(root, ref)); } catch (error) { return { ok: false, reason: `原件不可读：${error.code ?? error.message}` }; }
  const rel = relative(root, path);
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return { ok: false, reason: `原件越出任务根：${ref}` };
  let stat;
  try { stat = lstatSync(resolve(root, ref)); } catch (error) { return { ok: false, reason: `原件不可读：${error.code ?? error.message}` }; }
  if (stat.isSymbolicLink()) return { ok: false, reason: `原件是符号链接：${ref}` };
  if (!stat.isFile()) return { ok: false, reason: `原件不是普通文件：${ref}` };
  try {
    const bytes = readFileSync(path);
    return { ok: true, ref: rel.split(sep).join('/'), bytes, sha256: sha256(bytes) };
  } catch (error) { return { ok: false, reason: `原件不可读：${error.code ?? error.message}` }; }
}

function parseJson(bytes, label) {
  try { return { ok: true, value: JSON.parse(bytes.toString('utf8')) }; }
  catch (error) { return { ok: false, reason: `${label} 不是可解析 JSON：${error.message}` }; }
}

function safeMtime(path) {
  try { return lstatSync(path).mtimeMs; } catch { return 0; }
}

function batchRank(value, stat) {
  for (const candidate of [value?.recorded_at, value?.completed_at, value?.created_at, value?.display?.displayed_at]) {
    const time = Date.parse(candidate ?? '');
    if (Number.isFinite(time)) return time;
  }
  return stat.mtimeMs;
}

/**
 * List the append-only batches of one kind. A batch is a named regular JSON file
 * inside the task root; the newest unique batch is the current one, and two
 * batches with the same rank are ambiguous instead of being picked by filename.
 */
export function planningBatches({ taskPath, kind }) {
  const definition = BATCH_KINDS[kind];
  if (!definition) return { ok: false, reason: `未知的规划批次类型：${kind}` };
  const directory = resolve(taskPath, definition.dir);
  let names;
  try { names = readdirSync(directory); }
  catch (error) { return { ok: true, batches: [], invalid: [], reason: `${definition.dir} 不可读（${error.code ?? error.message}）` }; }
  const batches = [];
  const invalid = [];
  for (const name of names.filter(name => definition.pattern.test(name)).sort()) {
    const read = readPlanningFile({ taskPath, ref: `${definition.dir}${name}` });
    if (!read.ok) { invalid.push({ name, rank: safeMtime(join(directory, name)), reason: read.reason }); continue; }
    const parsed = parseJson(read.bytes, `${definition.dir}${name}`);
    if (!parsed.ok) { invalid.push({ name, rank: safeMtime(join(directory, name)), reason: parsed.reason }); continue; }
    const stat = lstatSync(join(directory, name));
    batches.push({ name, ref: read.ref, bytes: read.bytes, value: parsed.value, rank: batchRank(parsed.value, stat) });
  }
  return { ok: true, batches, invalid };
}

export function latestPlanningBatch({ taskPath, kind }) {
  const definition = BATCH_KINDS[kind];
  const listed = planningBatches({ taskPath, kind });
  if (!listed.ok) return listed;
  if (!listed.batches.length && !listed.invalid.length) {
    return { ok: false, reason: `${definition.label}缺：${definition.dir} 下没有 ${definition.pattern} 批次` };
  }
  const sorted = [...listed.batches].sort((left, right) => right.rank - left.rank || right.name.localeCompare(left.name));
  const newestInvalid = [...listed.invalid].sort((left, right) => right.rank - left.rank)[0] ?? null;
  // The newest batch by time wins. If that newest file is unreadable or broken,
  // falling back to an older valid batch would silently answer with history.
  if (newestInvalid && (!sorted.length || newestInvalid.rank >= sorted[0].rank)) {
    return { ok: false, reason: `${definition.label}最新批次不可读或不是 JSON：${newestInvalid.name}（${newestInvalid.reason}）；不退回更旧的批次` };
  }
  if (!sorted.length) return { ok: false, reason: `${definition.label}缺：${definition.dir} 下没有可读批次` };
  if (sorted.length > 1 && sorted[0].rank === sorted[1].rank) {
    return { ok: false, reason: `${definition.label}当前稿不唯一：${sorted[0].name} 与 ${sorted[1].name} 排序键相同；不按文件名取第一份` };
  }
  return { ok: true, batch: sorted[0], batches: sorted };
}

function taskCreatedAt(taskPath) {
  const read = readPlanningFile({ taskPath, ref: 'task.json' });
  if (!read.ok) return { ok: false, reason: read.reason };
  const parsed = parseJson(read.bytes, 'task.json');
  if (!parsed.ok) return { ok: false, reason: parsed.reason };
  const createdAt = text(parsed.value?.created_at) ? parsed.value.created_at : null;
  const time = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(time)) return { ok: false, reason: 'task.json 缺可解析的 created_at；拿不到任务年龄不能判历史豁免' };
  return { ok: true, createdAt, time };
}

function readReplyOriginal({ taskPath }) {
  return ref => {
    const read = readPlanningFile({ taskPath, ref });
    return read.ok ? { readable: true, sha256: read.sha256 } : { readable: false, reason: read.reason };
  };
}

function step2Context({ taskPath }) {
  const batch = latestPlanningBatch({ taskPath, kind: 'step2' });
  const indexRead = text(batch.ok ? batch.batch.value?.source_index_ref : null)
    ? readPlanningFile({ taskPath, ref: batch.batch.value.source_index_ref })
    : readPlanningFile({ taskPath, ref: REQUIREMENT_INDEX });
  return { batch, indexRead };
}

function step2Judgment({ taskPath, indexOverride = null }) {
  const { batch, indexRead } = step2Context({ taskPath });
  const indexRaw = indexOverride ?? (indexRead.ok ? indexRead.bytes.toString('utf8') : null);
  const indexSha = indexRead.ok ? indexRead.sha256 : null;
  const judgment = judgeStep2Replies({
    batch: batch.ok ? batch.batch.value : null,
    indexRaw,
    indexSha,
    readReply: readReplyOriginal({ taskPath }),
  });
  if (!batch.ok && judgment.gaps.every(gap => !gap.startsWith('planning_step2_batch_missing'))) {
    judgment.gaps.unshift(`planning_step2_batch_missing: ${batch.reason}`);
  }
  return { ...judgment, batch: batch.ok ? batch.batch : null, batchReason: batch.ok ? null : batch.reason };
}

function unavailableGaps(prefix, reason) {
  return [`${prefix}: ${reason}`];
}

/**
 * True only for the step-2 batch that a pre-activation task completed before the
 * activation day. Steps 3–5 are never exempted by age.
 */
export function planningStep2Legacy({ taskPath, repoRoot } = {}) {
  const config = planningGateConfig({ repoRoot });
  if (!config.ok) return false;
  const created = taskCreatedAt(taskPath);
  if (!created.ok || created.time >= config.time) return false;
  const batch = latestPlanningBatch({ taskPath, kind: 'step2' });
  if (!batch.ok) return true;
  const completed = Date.parse(batch.batch.value?.completed_at ?? batch.batch.value?.display?.displayed_at ?? '');
  return Number.isFinite(completed) && completed < config.time;
}

/**
 * The four planning step gates. `step` names which step's card is being judged;
 * `null` judges all four (whole-stage report). Every return value is a list of
 * named gaps keyed by the planning step slug they belong to.
 */
export function judgePlanningSteps({ taskPath, materialRoot = null, repoRoot = null, step = null, target = null } = {}) {
  const bySlug = new Map();
  const add = (slug, gaps) => { if (gaps.length) bySlug.set(slug, gaps); };
  const config = planningGateConfig({ repoRoot });
  const slugs = { 2: 'direction-outline', 3: 'research', 4: 'outline-revision', 5: 'approve-outline' };
  const wanted = step === null ? [2, 3, 4, 5] : [step];
  const created = taskCreatedAt(taskPath);
  const step2 = wanted.some(item => item >= 2) ? step2Judgment({ taskPath }) : null;
  if (!config.ok) {
    for (const item of wanted) add(slugs[item], [config.error]);
    return { bySlug, legacy: false, answered_version: null, source_set: [] };
  }
  // Grandfather: only the step-2 batch that was completed before the activation
  // day is exempt. Steps 3–5 stay enforced for old tasks' new actions.
  const batchCompleted = () => {
    const batch = step2?.batch?.value;
    const time = Date.parse(batch?.completed_at ?? batch?.display?.displayed_at ?? '');
    return Number.isFinite(time) ? time : null;
  };
  const step2Legacy = created.ok && created.time < config.time
    && (!step2?.batch || (batchCompleted() !== null && batchCompleted() < config.time));
  for (const item of wanted) {
    const slug = slugs[item];
    if (item === 2) {
      if (step2Legacy) { add(slug, []); continue; }
      add(slug, step2.gaps);
      continue;
    }
    if (item === 3) {
      add(slug, [...step2.gaps, ...researchGaps({ taskPath, step2 })]);
      continue;
    }
    if (item === 4) {
      add(slug, [...step2BatchOnlyGaps(step2), ...researchGaps({ taskPath, step2, requireCompleted: true }), ...breakdownGaps({ taskPath, step2,
        executorId: target?.executorId ?? process.env.WORKFLOWHUB_EXECUTOR_ID ?? null })]);
      continue;
    }
    if (item === 5) {
      add(slug, [...step2BatchOnlyGaps(step2), ...prdJudgment({ taskPath, materialRoot, target, readTargetFromTask: true })]);
    }
  }
  return {
    bySlug,
    legacy: step2Legacy,
    answered_version: step2?.answered_version ?? null,
    source_set: step2?.source_set ?? [],
  };
}

// Steps 3–5 need the same-version batch, not every reply original's bytes: re-reading
// 42 answer files on each later step would make one gate judge another step's files.
function step2BatchOnlyGaps(step2) {
  const gaps = [];
  if (!step2?.batch) {
    gaps.push(`planning_step2_batch_missing: ${step2?.batchReason ?? '没有 step2-replies 批次'}`);
    return gaps;
  }
  const verdict = judgeResearchOpen({ batch: step2.batch.value, currentVersion: step2.batch.value?.display?.version });
  return verdict.gaps;
}

function researchReportFor({ taskPath }) {
  const directory = resolve(taskPath, RESEARCH_DIR);
  let names;
  try { names = readdirSync(directory).filter(name => name.endsWith('.json')).sort(); }
  catch { return { ok: false, reason: `${RESEARCH_DIR} 不可读；第 3 步开工回执没有落点` }; }
  const reports = [];
  const invalid = [];
  for (const name of names) {
    const read = readPlanningFile({ taskPath, ref: `${RESEARCH_DIR}${name}` });
    if (!read.ok) { invalid.push({ name, rank: safeMtime(join(directory, name)), reason: read.reason }); continue; }
    const parsed = parseJson(read.bytes, `${RESEARCH_DIR}${name}`);
    if (!parsed.ok || parsed.value?.schema_version !== 'research-report.v1') {
      invalid.push({ name, rank: safeMtime(join(directory, name)), reason: parsed.ok ? '不是 research-report.v1' : parsed.reason });
      continue;
    }
    const recorded = Date.parse(parsed.value.recorded_at ?? '');
    reports.push({ name, ref: read.ref, value: parsed.value,
      rank: Number.isFinite(recorded) ? recorded : safeMtime(join(directory, name)) });
  }
  if (!reports.length && !invalid.length) return { ok: false, reason: `${RESEARCH_DIR} 没有 research-report.v1 回执；第 3 步开工门的同版绑定没有原件` };
  reports.sort((left, right) => left.rank - right.rank || left.name.localeCompare(right.name));
  const newestInvalid = [...invalid].sort((left, right) => right.rank - left.rank)[0] ?? null;
  // Same rule as the append-only batches: a newer broken receipt is a named gap,
  // never a silent fall-back to an older completed one.
  if (newestInvalid && (!reports.length || newestInvalid.rank > reports.at(-1).rank)) {
    return { ok: true, reports, newestInvalid };
  }
  return { ok: true, reports };
}

function researchGaps({ taskPath, step2, requireCompleted = false }) {
  const prefix = 'planning_step3_open_gate';
  if (!step2?.batch) return [`${prefix}: 第 2 步没有 step2-replies 批次，开工门无法核对同版答复`];
  const answered = step2.answered_version;
  const found = researchReportFor({ taskPath });
  if (!found.ok) return [`${prefix}: ${found.reason}`];
  if (found.newestInvalid) {
    return [`${prefix}: 最新科研回执不可读或不是 research-report.v1：${found.newestInvalid.name}（${found.newestInvalid.reason}）；不退回更旧的回执`];
  }
  const gaps = [];
  let completed = 0;
  // Only the newest receipt is the current attempt. An earlier blocked receipt is
  // retained as history, but it cannot keep the step red after the caller re-runs
  // it with the same version and gets a completed original.
  const newest = found.reports.at(-1);
  for (const report of [newest]) {
    const gate = report.value.input_gate;
    const state = report.value.state ?? null;
    if (state === 'blocked') {
      if (report.value.external_calls !== 0) {
        gaps.push(`${prefix}: 拒绝回执 ${report.ref} 的 external_calls 不是 0（${report.value.external_calls ?? '缺'}）；拒绝后仍发生外部调用`);
      }
      // A blocked receipt means the research never ran. It is not a completed
      // step-3 exit and it must stop the breakdown step from starting.
      gaps.push(`${prefix}: ${report.ref} 是 blocked 回执（external_calls=${report.value.external_calls ?? '缺'}）；被拒绝的第 3 步不能当已完成，停在第 3 步`);
      continue;
    }
    completed += 1;
    if (!object(gate)) { gaps.push(`${prefix}: ${report.ref} 没有 input_gate，无法证明开工前核过第 2 步同版答复`); continue; }
    if (!text(gate.answered_version)) gaps.push(`${prefix}: ${report.ref} 的 input_gate 缺 answered_version`);
    else if (answered && gate.answered_version !== answered) {
      gaps.push(`${prefix}: ${report.ref} 的 input_gate.answered_version「${gate.answered_version}」与当前第 2 步批次「${answered}」不同版`);
    }
    if (!Number.isInteger(report.value.external_calls)) {
      gaps.push(`${prefix}: ${report.ref} 缺整数 external_calls；外部调用次数不可读`);
    }
  }
  if (requireCompleted && completed === 0) {
    gaps.push(`${prefix}: 没有 state=completed 的调研回执；第 4 步拆包不接受被拒绝或被跳过的第 3 步`);
  }
  return gaps;
}

function breakdownSource({ taskPath }) {
  const directory = resolve(taskPath, BREAKDOWN_DIR);
  let names;
  try { names = readdirSync(directory).filter(name => name.endsWith('.md')).sort(); }
  catch { return { ok: false, reason: `${BREAKDOWN_DIR} 不可读；没有拆包件` }; }
  const holders = [];
  for (const name of names) {
    const read = readPlanningFile({ taskPath, ref: `${BREAKDOWN_DIR}${name}` });
    if (!read.ok) continue;
    const parsed = parseBreakdownTables(read.bytes.toString('utf8'));
    if (parsed.taskTableLine === null) continue;
    holders.push({ name, ref: read.ref, bytes: read.bytes, sha256: read.sha256, text: read.bytes.toString('utf8') });
  }
  if (!holders.length) return { ok: false, reason: `${BREAKDOWN_DIR} 内没有含任务表的拆包件` };
  if (holders.length > 1) return { ok: false, reason: `${BREAKDOWN_DIR} 有多份含任务表的拆包件（${holders.map(item => item.name).join('、')}）；当前稿不唯一` };
  return { ok: true, holder: holders[0] };
}

function breakdownGaps({ taskPath, step2, executorId = null }) {
  const source = breakdownSource({ taskPath });
  if (!source.ok) return [`planning_breakdown_table_missing: ${source.reason}`];
  const receipt = latestPlanningBatch({ taskPath, kind: 'breakdown-recompute' });
  const verdict = judgeBreakdownRecompute({
    markdown: source.holder.text,
    sourceSet: step2?.source_set ?? [],
    recompute: receipt.ok ? receipt.batch.value : null,
    breakdownSha: source.holder.sha256,
    executorId,
  });
  const gaps = [...verdict.gaps];
  if (!receipt.ok && !gaps.some(gap => gap.startsWith('planning_breakdown_recompute_missing'))) {
    gaps.push(`planning_breakdown_recompute_missing: ${receipt.reason}`);
  }
  return gaps;
}

function confirmationsFor({ taskPath }) {
  const directory = resolve(taskPath, CONFIRMATION_DIR);
  let names;
  try { names = readdirSync(directory).filter(name => /-make-decision-approve-outline\.json$/.test(name)).sort(); }
  catch { return []; }
  const confirmations = [];
  for (const name of names) {
    const read = readPlanningFile({ taskPath, ref: `${CONFIRMATION_DIR}${name}` });
    if (!read.ok) continue;
    const parsed = parseJson(read.bytes, `${CONFIRMATION_DIR}${name}`);
    if (!parsed.ok) continue;
    confirmations.push({ ref: read.ref, value: parsed.value });
  }
  return confirmations;
}

function classifyRef(ref) {
  const base = ref.slice(ref.lastIndexOf('/') + 1);
  if (/-prd-map\.json$/.test(base)) return 'map';
  if (/display[^/]*\.json$/.test(base)) return 'display';
  if (/-step2-replies\.json$/.test(base)) return 'step2';
  if (base.endsWith(BREAKDOWN_RECOMPUTE_SUFFIX)) return 'recompute';
  return null;
}

// One place builds the four refs a confirmation must carry. Missing ones stay
// explicit (`ref: null`) so the rule names each missing piece by label instead of
// reporting one anonymous "no refs".
function prdContext({ taskPath, materialRoot = null }) {
  const mapBatch = latestPlanningBatch({ taskPath, kind: 'prd-map' });
  const map = mapBatch.ok ? mapBatch.batch.value : null;
  const canonicalSha = object(map) && Array.isArray(map.rows) ? sha256(Buffer.from(canonicalMapText(map.rows), 'utf8')) : null;
  const confirmations = confirmationsFor({ taskPath });
  const latest = [...confirmations]
    .sort((left, right) => String(left.value?.created_at ?? '').localeCompare(String(right.value?.created_at ?? '')) || String(left.ref).localeCompare(String(right.ref)))
    .at(-1) ?? null;
  const approvalRefs = new Set(Array.isArray(latest?.value?.material_refs) ? latest.value.material_refs.filter(text) : []);
  const refs = {};
  for (const ref of approvalRefs) {
    const kind = classifyRef(ref);
    if (!kind || refs[kind]) continue;
    const read = readPlanningFile({ taskPath, ref });
    const parsed = read.ok ? parseJson(read.bytes, ref) : { ok: false };
    refs[kind] = { ref, readable: read.ok, reason: read.ok ? null : read.reason, value: parsed.ok ? parsed.value : null };
  }
  for (const [label, kind] of [['地图', 'map'], ['展示回执', 'display'], ['第 2 步批次', 'step2'], ['第 4 步复算', 'recompute']]) {
    if (!refs[kind]) refs[kind] = { ref: null, readable: false, reason: `确认原件 material_refs 不含${label}` };
  }
  // Existing, readable refs are not enough: a confirmation that cites an older
  // map, another display or an empty reply batch would otherwise authorize the
  // first write. Each ref's bytes are read and must agree with the current batch.
  const contentGaps = [];
  if (refs.map.readable && mapBatch.ok && refs.map.ref !== mapBatch.batch.ref) {
    contentGaps.push(`planning_step5_prd_map: 确认指向的地图 ${refs.map.ref} 不是当前最新批次 ${mapBatch.batch.ref}`);
  }
  if (refs.map.readable && !object(refs.map.value)) contentGaps.push('planning_step5_prd_map: 地图 ref 不是可解析对象');
  const mapAnswered = object(map) && text(map.answered_version) ? map.answered_version.trim() : null;
  const step2Value = refs.step2.readable && object(refs.step2.value) ? refs.step2.value : null;
  if (refs.step2.readable) {
    if (!step2Value) contentGaps.push('planning_step5_prd_map: 第 2 步批次 ref 不是可解析对象');
    else {
      // The first write needs the same-version *real replies*, not just a
      // non-empty array: the full step-2 judgment is run against the cited batch.
      const indexRead = text(step2Value.source_index_ref)
        ? readPlanningFile({ taskPath, ref: step2Value.source_index_ref }) : { ok: false, reason: '批次缺 source_index_ref' };
      const verdict = judgeStep2Replies({
        batch: step2Value,
        indexRaw: indexRead.ok ? indexRead.bytes.toString('utf8') : null,
        indexSha: indexRead.ok ? indexRead.sha256 : null,
        readReply: readReplyOriginal({ taskPath }),
      });
      if (!verdict.ok) contentGaps.push(`planning_step5_prd_map: 第 2 步批次内容不合格：${verdict.gaps.join('；')}`);
      if (!mapAnswered) contentGaps.push('planning_step5_prd_map: 地图缺 answered_version，无法与第 2 步批次同版绑定');
      else if (mapAnswered !== verdict.answered_version) {
        contentGaps.push(`planning_step5_prd_map: 地图 answered_version「${mapAnswered}」与第 2 步批次「${verdict.answered_version ?? '缺'}」不同版`);
      }
    }
  }
  if (refs.display.readable) {
    const shown = object(refs.display.value) ? refs.display.value : null;
    if (!shown) contentGaps.push('planning_step5_prd_map: 展示回执 ref 不是可解析对象');
    else if (object(map) && object(map.display)) {
      if (shown.id !== map.display.id) contentGaps.push(`planning_step5_prd_map: 展示回执 id「${shown.id ?? '缺'}」与地图记录的「${map.display.id ?? '缺'}」不同`);
      if (shown.map_sha256 !== map.display.map_sha256) contentGaps.push('planning_step5_prd_map: 展示回执 map_sha256 与地图记录的三列行摘要不同');
    }
  }
  if (refs.recompute.readable) {
    const recompute = object(refs.recompute.value) ? refs.recompute.value : null;
    if (!recompute) contentGaps.push('planning_step5_prd_map: 第 4 步复算 ref 不是可解析对象');
    else {
      if (recompute.schema_version !== BREAKDOWN_RECOMPUTE_SCHEMA) contentGaps.push('planning_step5_prd_map: 复算 ref 的 schema_version 不是 breakdown-recompute.v1');
      if (!text(recompute.reader_id)) contentGaps.push('planning_step5_prd_map: 复算 ref 缺 reader_id');
      if (!object(recompute.mapping) || !object(recompute.dependencies)) contentGaps.push('planning_step5_prd_map: 复算 ref 缺 mapping 或 dependencies');
    }
  }
  return { map, mapBatch, canonicalSha, confirmations, approvalRefs, refs, contentGaps, decisionText: readDecision(materialRoot) };
}

function readDecision(materialRoot) {
  if (!text(materialRoot)) return null;
  const read = readPlanningFile({ materialRoot, ref: 'decision-log.md', rootPath: materialRoot, label: '材料根' });
  return read.ok ? read.bytes.toString('utf8') : null;
}

function prdJudgment({ taskPath, materialRoot = null, target, readTargetFromTask = false }) {
  const context = prdContext({ taskPath, materialRoot });
  if (!context.mapBatch.ok) return [`planning_step5_prd_map_missing: ${context.mapBatch.reason}`];
  let targetText = null;
  const targetName = target?.name ?? 'prd.md';
  if (target?.text !== undefined) targetText = target.text;
  else if (readTargetFromTask) {
    // The PRD skeleton is written by the artifact entry under the material root
    // (`<worktree>/specs/<task>/prd.md`), not under the task evidence root.
    const read = materialRoot
      ? readPlanningFile({ materialRoot, ref: targetName, rootPath: materialRoot, label: '材料根' })
      : { ok: false, reason: '材料根未取得' };
    if (!read.ok) {
      const verdict = judgePrdFirstWrite({ ...context, refs: { ...context.refs, approvalRefs: context.approvalRefs },
        display: object(context.map) ? context.map.display : null, targetText: null, targetName });
      return [...context.contentGaps, ...verdict.gaps.map(gap => gap.replace(/^PLANNING-FIRST-WRITE-DENIED: /, 'planning_step5_prd_map: ')),
        `planning_step5_prd_map_missing: 确认后仍未首写 ${targetName}（${read.reason}）`];
    }
    targetText = read.bytes.toString('utf8');
  }
  const verdict = judgePrdFirstWrite({
    map: context.map, canonicalSha: context.canonicalSha,
    display: object(context.map) ? context.map.display : null,
    decisionText: context.decisionText, confirmations: context.confirmations,
    refs: { ...context.refs, approvalRefs: context.approvalRefs },
    targetText, targetName,
  });
  return [...context.contentGaps, ...verdict.gaps.map(gap => gap.replace(/^PLANNING-FIRST-WRITE-DENIED: /, 'planning_step5_prd_map: '))];
}

/**
 * The first-write gate used by both `artifact` branches. Returns the same named
 * gaps `judgePrdFirstWrite` produces, ready for the caller's error mapping.
 */
export function judgePlanningFirstWrite({ taskPath, materialRoot = null, targetName, bytes }) {
  const verdict = judgePrdFirstWriteFromContext({ taskPath, materialRoot, targetName, bytes });
  const contentGaps = verdict.contentGaps ?? [];
  const gaps = [...contentGaps, ...verdict.gaps];
  return { ok: gaps.length === 0, gaps: gaps.map(gap => gap.startsWith('planning_step5_prd_map: ') ? `PLANNING-FIRST-WRITE-DENIED: ${gap.slice('planning_step5_prd_map: '.length)}` : gap) };
}

function judgePrdFirstWriteFromContext({ taskPath, materialRoot = null, targetName, bytes }) {
  const context = prdContext({ taskPath, materialRoot });
  const targetText = Buffer.isBuffer(bytes) ? bytes.toString('utf8') : Buffer.from(String(bytes ?? ''), 'utf8').toString('utf8');
  const verdict = judgePrdFirstWrite({
    map: context.map, canonicalSha: context.canonicalSha,
    display: object(context.map) ? context.map.display : null,
    decisionText: context.decisionText, confirmations: context.confirmations,
    refs: { ...context.refs, approvalRefs: context.approvalRefs },
    targetText, targetName,
  });
  return { ok: verdict.ok && !context.contentGaps.length, gaps: verdict.gaps, contentGaps: context.contentGaps };
}

/**
 * `readDeclaredEvidence` support for the four planning kinds: the declaration
 * names the evidence directory and this resolves the newest unique batch there.
 */
export function resolveDeclaredPlanningBatch({ taskPath, dir, kind }) {
  const normalizedDir = String(dir ?? '').trim();
  const expected = kind === 'planning_replies' ? TALK_DIR
    : kind === 'prd_map' ? TALK_DIR
      : kind === 'breakdown_recompute' ? BREAKDOWN_DIR
        : kind === 'research_open' ? RESEARCH_DIR : null;
  if (expected === null) return { ok: false, reason: `未知的规划证据 kind：${kind}` };
  if (normalizedDir !== expected && normalizedDir !== expected.replace(/\/$/, '')) {
    return { ok: false, reason: `声明目录不是 ${kind} 的证据区（期望 ${expected}，实际 ${normalizedDir || '缺'}）` };
  }
  if (kind === 'research_open') {
    const found = researchReportFor({ taskPath });
    if (!found.ok) return { ok: false, reason: found.reason };
    const latest = found.reports.at(-1);
    return { ok: true, ref: latest.ref, bytes: Buffer.from(JSON.stringify(latest.value), 'utf8'), value: latest.value };
  }
  const batchKind = kind === 'planning_replies' ? 'step2' : kind === 'prd_map' ? 'prd-map' : 'breakdown-recompute';
  const batch = latestPlanningBatch({ taskPath, kind: batchKind });
  if (!batch.ok) return { ok: false, reason: batch.reason };
  return { ok: true, ref: batch.batch.ref, bytes: batch.batch.bytes, value: batch.batch.value };
}

/** The named-gap judgment for one declared planning-kind original. */
export function judgePlanningDeclaredEvidence({ kind, taskPath, materialRoot = null, value, repoRoot = null }) {
  const config = planningGateConfig({ repoRoot });
  if (!config.ok) return [config.error];
  const step2 = step2Judgment({ taskPath });
  if (kind === 'planning_replies') {
    return judgeStep2Replies({
      batch: value,
      indexRaw: (() => {
        const read = readPlanningFile({ taskPath, ref: REQUIREMENT_INDEX });
        return read.ok ? read.bytes.toString('utf8') : null;
      })(),
      indexSha: (() => {
        const read = readPlanningFile({ taskPath, ref: REQUIREMENT_INDEX });
        return read.ok ? read.sha256 : null;
      })(),
      readReply: readReplyOriginal({ taskPath }),
    }).gaps;
  }
  if (kind === 'research_open') {
    return researchGaps({ taskPath, step2 });
  }
  if (kind === 'breakdown_recompute') {
    return breakdownGaps({ taskPath, step2, executorId: process.env.WORKFLOWHUB_EXECUTOR_ID ?? null });
  }
  if (kind === 'prd_map') {
    void repoRoot;
    return [...prdJudgment({ taskPath, materialRoot, target: null, readTargetFromTask: true })];
  }
  return [`未知的规划证据 kind：${kind}`];
}

export const PLANNING_GATE_KINDS = Object.freeze(['planning_replies', 'research_open', 'prd_map', 'breakdown_recompute']);
