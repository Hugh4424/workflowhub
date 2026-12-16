#!/usr/bin/env node
import { readFileSync, readdirSync, lstatSync, existsSync, realpathSync } from 'node:fs';
import { join, resolve, relative, isAbsolute, basename, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { openTask } from '../../../runtime/task/task-handle.mjs';
import { openCurrentTaskWorkspace } from '../../../runtime/task/workspace.mjs';
import { readTaskFacts } from '../../../runtime/task/task-store.mjs';
import { validatePostPhaseContract } from '../../../runtime/stage/stage-content-contracts.mjs';
import { phaseFilesFromIndex } from '../../../runtime/task/material-workspace.mjs';
import { stageRuntimeCliMain } from '../../../tools/cli/stage-runtime.mjs';

export const KIND_SOURCES = Object.freeze({req:'decision-log.md / raw-requirements',spec:'spec.md',dec:'decision-log.md',goal:'decision-log.md',wp:'decision-log.md',ires:'quality/evidence/research',eres:'quality/evidence/research / spec.md',phase:'phases/index.md',task:'phases/P*.md / facts.jsonl',file:'git diff baseline_commit..HEAD',test:'quality/tests',review:'quality/reviews',acc:'spec.md / Appendix A',risk:'spec.md / decision-log.md',pr:'report / ring 10'});
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const short = text => text.replace(/^[#*\s-]+/u,'').replace(/\*\*/g,'').trim().slice(0,140);
const qualityRefs = text => [...new Set(((text??'').match(/quality\/evidence\/[^\s`"'<>|；:：，。)\]]+/g)??[]).map(ref=>ref.split('#')[0].replace(/[.;]+$/u,'')))];

// P3/T001: page-only read-only display mapping over the public current_close.
// It never invents current values or writes back to facts, review or acceptance.
const ROUTE_STATE_LABELS = Object.freeze({ complete: '完成', partial: '部分完成', blocked: '阻塞', unknown: '未证明', in_progress: '进行中' });
const ROUTE_STATE_TONES = Object.freeze({ complete: 'ok', partial: 'unk', blocked: 'fail', unknown: 'unk', in_progress: 'unk' });
const ROUTE_ITEM_RESULTS = Object.freeze(['complete', 'partial', 'missing', 'unavailable', 'blocked', 'unknown', 'not_applicable']);
const ROUTE_ITEM_LABELS = Object.freeze({ complete: '完成', partial: '部分完成', missing: '缺失', unavailable: '不可用', blocked: '阻塞', unknown: '未证明', not_applicable: '不适用' });
const PLANNING_ITEM_TABLE_REF = 'spec.md#规划项表routeplanning';
const PAGE_DISPLAY_OWNER = 'P1 公开 status 读面';

function knownText(value) {
 return typeof value === 'string' && value.trim() !== '' && value.trim() !== 'unknown' ? value.trim() : 'unknown';
}

function pageGapDetail(gap, fallbackRefs = []) {
 const source = gap && typeof gap === 'object' && !Array.isArray(gap) ? gap : {};
 const message = typeof source.message === 'string' && source.message
  ? source.message : typeof gap === 'string' && gap ? gap : '缺口说明未取得';
 const refs = [...new Set([
  ...(Array.isArray(source.source_refs) ? source.source_refs : []).filter(ref => typeof ref === 'string' && ref),
  ...(typeof source.source_ref === 'string' && source.source_ref ? [source.source_ref] : []),
  ...fallbackRefs,
 ].filter(ref => typeof ref === 'string' && ref))];
 return {
  code: typeof source.code === 'string' && source.code ? source.code : 'GAP_CODE_UNKNOWN',
  message,
  impact: typeof source.impact === 'string' && source.impact ? source.impact : message,
  owner: typeof source.owner === 'string' && source.owner.trim() ? source.owner : 'unknown',
  recovery_condition: typeof source.recovery_condition === 'string' && source.recovery_condition.trim() ? source.recovery_condition : 'unknown',
  source_refs: refs,
  source_refs_unknown: refs.length === 0,
  source_refs_code: refs.length === 0 ? 'GAP_SOURCE_UNKNOWN' : null,
 };
}

function pageActionView(action, normalizeSource = value => value) {
 const source = action && typeof action === 'object' && !Array.isArray(action) ? action : null;
 const view = {
  state: 'unknown', kind: 'unknown', actor: 'unknown', object: 'unknown', source_ref: 'unknown',
  recovery_condition: 'unknown', required: null, executable: false, state_label: '未知（不可执行）',
  owner: '动作来源 owner', gaps: [], missing_fields: [],
 };
 let declaredState = 'unknown';
 if (source) {
  declaredState = typeof source.state === 'string' && ['allowed', 'waiting', 'unknown'].includes(source.state) ? source.state : 'unknown';
  view.kind = typeof source.kind === 'string' && source.kind ? source.kind : 'unknown';
  for (const key of ['actor', 'object', 'source_ref', 'recovery_condition']) view[key] = knownText(key === 'source_ref' ? normalizeSource(source[key]) : source[key]);
  view.required = source.required ?? null;
  const fallback = view.source_ref === 'unknown' ? [] : [view.source_ref];
  for (const gap of Array.isArray(source.gaps) ? source.gaps : []) view.gaps.push(pageGapDetail(gap, fallback));
 }
 view.missing_fields = ['actor', 'object', 'source_ref', 'recovery_condition'].filter(key => view[key] === 'unknown');
 // OCR-T-03/08: fields are validated before state/executable; an allowed
 // action with a missing required field is neither allowed nor executable.
 view.state = view.missing_fields.length ? (declaredState === 'waiting' ? 'waiting' : 'unknown') : declaredState;
 view.executable = view.state === 'allowed';
 view.state_label = view.state === 'allowed' ? '可执行' : view.state === 'waiting' ? '等待（不可执行）' : '未知（不可执行）';
 if (view.missing_fields.length && !view.gaps.some(gap => gap.code === 'ACTION_INPUT_UNKNOWN')) {
  view.gaps.push({
   code: 'ACTION_INPUT_UNKNOWN',
   message: `动作缺 ${view.missing_fields.join('/')}；未知字段不编造`,
   impact: `动作缺 ${view.missing_fields.join('/')}`,
   owner: '动作来源 owner',
   recovery_condition: '由调用入口传入既有角色与原件引用后重读',
   source_refs: view.source_ref === 'unknown' ? [] : [view.source_ref],
   source_refs_unknown: view.source_ref === 'unknown',
   source_refs_code: view.source_ref === 'unknown' ? 'GAP_SOURCE_UNKNOWN' : null,
  });
 }
 const owner = view.gaps.map(gap => gap.owner).find(value => value && value !== 'unknown');
 view.owner = owner ?? '动作来源 owner';
 return view;
}

function pageItemView(raw, normalizeSource = value => value) {
 const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
 const refs = source && Array.isArray(source.source_refs) ? source.source_refs.filter(ref => typeof ref === 'string' && ref) : [];
 const resultOk = Boolean(source && typeof source.result === 'string' && ROUTE_ITEM_RESULTS.includes(source.result));
 const result = resultOk ? source.result : 'unknown';
 const coverageOk = Boolean(source && typeof source.coverage === 'string' && ['covered', 'uncovered', 'not_applicable'].includes(source.coverage));
 const gaps = [];
 if (source && Array.isArray(source.gaps)) for (const gap of source.gaps) gaps.push(pageGapDetail(gap, refs));
 if (!resultOk) gaps.push({
  code: 'ITEM_RESULT_MISSING',
  message: `路线项 ${source?.id ?? 'unknown'} 的逐项结果缺失或不在结果词表内；不显示完成`,
  impact: `路线项 ${source?.id ?? 'unknown'} 的逐项结果不可用`,
  owner: PAGE_DISPLAY_OWNER,
  recovery_condition: '公开 status 补齐该路线项 result 后重读',
  source_refs: refs, source_refs_unknown: refs.length === 0,
  source_refs_code: refs.length === 0 ? 'GAP_SOURCE_UNKNOWN' : null,
 });
 if (!coverageOk) gaps.push({
  code: 'ITEM_COVERAGE_MISSING',
  message: `路线项 ${source?.id ?? 'unknown'} 的 coverage 缺失或形状不符；不编造覆盖`,
  impact: `路线项 ${source?.id ?? 'unknown'} 的覆盖范围未知`,
  owner: PAGE_DISPLAY_OWNER,
  recovery_condition: '公开 status 补齐该路线项的 coverage 后重读',
  source_refs: refs, source_refs_unknown: refs.length === 0,
  source_refs_code: refs.length === 0 ? 'GAP_SOURCE_UNKNOWN' : null,
 });
 return {
  id: source && typeof source.id === 'string' && source.id ? source.id : 'unknown',
  title: source && typeof source.title === 'string' && source.title ? source.title : '未知路线项',
  result, result_label: ROUTE_ITEM_LABELS[result],
  coverage: coverageOk ? source.coverage : 'unknown',
  source_refs: refs, gaps, action: pageActionView(source?.action, normalizeSource),
 };
}

function pickKnownFields(value, keys) {
 if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
 const picked = {};
 for (const key of keys) if (Object.hasOwn(value, key)) picked[key] = value[key];
 return picked;
}

// SPEC-R-06 (display side): page display never shows a host-absolute path or a
// directory reference in source_refs; task-root/workspace paths are shown
// task-relative, other host paths and directories are filtered out.
function portablePageRef(ref, roots) {
 if (typeof ref !== 'string' || ref.trim() === '') return null;
 const value = ref.trim();
 if (/[\\/]$/.test(value)) return null;
 if (!isAbsolute(value)) return value;
 for (const root of roots ?? []) {
  if (typeof root !== 'string' || !root) continue;
  const rel = relative(resolve(root), resolve(value));
  if (rel && !rel.startsWith('..') && !isAbsolute(rel) && !rel.endsWith('/')) return rel.split(sep).join('/');
 }
 return null;
}
function makePageRefNormalizer(roots) {
 return ref => {
  const value = portablePageRef(ref, roots);
  if (typeof value !== 'string' || value === '') return value === '' ? null : value;
  if (value.split(/[\\/]/).includes('..')) return null;
  if (!isAbsolute(value)) {
   for (const root of roots ?? []) {
    if (typeof root !== 'string' || !root) continue;
    try { if (lstatSync(resolve(root, value)).isDirectory()) return null; } catch { /* not an existing path; symbol refs stay */ }
   }
  }
  return value;
 };
}
function portableRefList(refs, roots) {
 return (Array.isArray(refs) ? refs : []).map(ref => portablePageRef(ref, roots)).filter(Boolean);
}
function sanitizeGapRefs(gap, roots) {
 if (!gap || typeof gap !== 'object') return gap;
 const refs = portableRefList(gap.source_refs, roots);
 return { ...gap, source_refs: refs, source_refs_unknown: refs.length === 0, source_refs_code: refs.length === 0 ? 'GAP_SOURCE_UNKNOWN' : null };
}
function portableSourceList(list, roots) {
 return (Array.isArray(list) ? list : []).map(entry => {
  if (typeof entry === 'string') return portablePageRef(entry, roots);
  if (entry && typeof entry === 'object' && typeof entry.ref === 'string') {
   const portable = portablePageRef(entry.ref, roots);
   return portable ? { ...entry, ref: portable } : null;
  }
  return entry;
 }).filter(Boolean);
}
function sanitizeRouteViewRefs(view, roots) {
 if (!view || typeof view !== 'object') return view;
 const sanitizeAction = action => {
  if (!action || typeof action !== 'object') return action;
  const sourceRef = portablePageRef(action.source_ref, roots);
  const missing = action.source_ref === 'unknown' || sourceRef === null ? (action.source_ref === 'unknown' ? action.missing_fields : [...new Set([...(action.missing_fields ?? []), 'source_ref'])]) : action.missing_fields;
  return { ...action, source_ref: sourceRef ?? 'unknown', missing_fields: missing, gaps: (action.gaps ?? []).map(gap => sanitizeGapRefs(gap, roots)) };
 };
 const sanitizeItem = item => ({ ...item, source_refs: portableRefList(item.source_refs, roots), gaps: (item.gaps ?? []).map(gap => sanitizeGapRefs(gap, roots)), action: sanitizeAction(item.action) });
 const items = (view.items ?? []).map(sanitizeItem);
 const actions = (view.actions ?? []).map(sanitizeAction);
 const gapDetails = (view.gap_details ?? []).map(gap => sanitizeGapRefs(gap, roots));
 const sanitizeColumn = column => column && typeof column === 'object' ? { ...column, items: (column.items ?? []).map(sanitizeItem), source_refs: portableRefList(column.source_refs, roots), gaps: (column.gaps ?? []).map(gap => sanitizeGapRefs(gap, roots)) } : column;
 const qualitySummary = view.quality_summary && typeof view.quality_summary === 'object' ? { ...view.quality_summary } : view.quality_summary;
 const ref = refValue => { if (typeof refValue === 'string') return portablePageRef(refValue, roots) ?? '未取得'; if (refValue && typeof refValue === 'object' && typeof refValue.ref === 'string') { const portable = portablePageRef(refValue.ref, roots); return portable ? { ...refValue, ref: portable } : { ...refValue, ref: '未取得' }; } return refValue; };
 if (qualitySummary && typeof qualitySummary === 'object') { qualitySummary.review_result_ref = ref(qualitySummary.review_result_ref); qualitySummary.terminal_assessment_ref = ref(qualitySummary.terminal_assessment_ref); }
 return {
  ...view,
  route_state: view.route_state && typeof view.route_state === 'object' ? { ...view.route_state, source_refs: portableRefList(view.route_state.source_refs, roots) } : view.route_state,
  items, actions, gap_details: gapDetails,
  review: sanitizeColumn(view.review), test: sanitizeColumn(view.test),
  quality_summary: qualitySummary,
 };
}

/**
 * Pure page display mapping over the P1 public `current_close`.
 * Only `current_close.route_state` and `current_close.domains.stage_quality`
 * feed current values; `legacy` only labels read-only history/compat.
 */
export function routeStatusView(currentClose, legacy = {}, options = {}) {
 const normalizeSource = typeof options?.sourceRef === 'function' ? options.sourceRef : value => value;
 const closePresent = Boolean(currentClose && typeof currentClose === 'object' && !Array.isArray(currentClose));
 const rawRoute = closePresent ? currentClose.route_state : undefined;
 const routeObject = Boolean(rawRoute && typeof rawRoute === 'object' && !Array.isArray(rawRoute));
 const validShape = routeObject
  && typeof rawRoute.state === 'string' && Object.hasOwn(ROUTE_STATE_LABELS, rawRoute.state)
  && Array.isArray(rawRoute.items) && Array.isArray(rawRoute.actions) && Array.isArray(rawRoute.gaps) && Array.isArray(rawRoute.source_refs);
 const routeUsable = routeObject && validShape;
 const state = routeUsable ? rawRoute.state : 'unknown';
 const routeName = routeUsable && typeof rawRoute.route === 'string' && rawRoute.route ? rawRoute.route : 'unknown';
 const rawSourceRefs = routeUsable && Array.isArray(rawRoute.source_refs) ? rawRoute.source_refs.filter(ref => typeof ref === 'string' && ref) : [];
 const statusError = typeof legacy.status_error === 'string' && legacy.status_error.trim() ? legacy.status_error.trim() : null;

 const structuralGaps = [];
 if (statusError) {
  structuralGaps.push(pageGapDetail({ code: 'STATUS_UNAVAILABLE', message: `公开 status 读取失败或身份不符：${statusError}；当前状态不可用，不显示完成`, owner: `${PAGE_DISPLAY_OWNER}/调用者`, recovery_condition: '恢复公开 status 读取与任务身份匹配后重读；旧投影只作只读历史' }));
 } else if (!closePresent) {
  structuralGaps.push(pageGapDetail({ code: 'STATUS_CURRENT_CLOSE_MISSING', message: '公开 status 可读但缺 current_close；当前状态不可用', owner: PAGE_DISPLAY_OWNER, recovery_condition: '按公开 status 同一次输出补齐 current_close 后重读；旧投影只作只读历史' }));
 } else if (!routeObject) {
  structuralGaps.push(pageGapDetail({ code: 'ROUTE_READER_UNAVAILABLE', message: 'current_close 缺可读 route_state；路线读面不可用', owner: PAGE_DISPLAY_OWNER, recovery_condition: '让公开 status 返回可读 route_state 后重读' }));
 } else if (!validShape) {
  structuralGaps.push(pageGapDetail({ code: 'ROUTE_UNKNOWN', message: 'current_close.route_state 形状畸形；路线状态未知', owner: PAGE_DISPLAY_OWNER, recovery_condition: '核对 P1 route_state 的 state/items/actions/gaps 形状后重读' }));
 }

 const itemViews = routeUsable ? rawRoute.items.map(item => pageItemView(item, normalizeSource)) : [];
 const actions = routeUsable ? rawRoute.actions.map(action => pageActionView(action, normalizeSource)) : [];
 const actionIdentity = action => JSON.stringify([action.state, action.kind, action.actor, action.object, action.source_ref, action.recovery_condition]);
 for (const item of itemViews) if (item.action && !actions.some(action => actionIdentity(action) === actionIdentity(item.action))) actions.push(item.action);
 const routeGapDetails = routeUsable ? rawRoute.gaps.map(gap => pageGapDetail(gap, [])) : [];
 const expectedItemIds = routeName === 'planning' ? ['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08']
  : routeName === 'light' ? ['L-01', 'L-02', 'L-03', 'L-04', 'L-05']
   : routeName === 'complex' ? ['C-01', 'C-02', 'C-03', 'C-04'] : [];
 const missingExpectedIds = routeUsable ? expectedItemIds.filter(id => !itemViews.some(item => item.id === id)) : [];
 if (routeUsable && missingExpectedIds.length) {
  structuralGaps.push(pageGapDetail({ code: 'ROUTE_ITEMS_MISSING', message: `路线 ${routeName} 的项表缺 ${missingExpectedIds.join('/')}；不显示完成`, owner: PAGE_DISPLAY_OWNER, recovery_condition: '公开 status 补齐缺失路线项后重读' }, rawSourceRefs));
 }

 const splitColumn = role => {
  const label = role === 'review' ? '审查' : '测试/验收';
  if (routeName === 'planning') {
   return { result: 'not_applicable', result_label: '不适用', label, owner: null, gaps: [], items: [], missing_item_ids: [], source_refs: [PLANNING_ITEM_TABLE_REF], reason: 'P1 规划项表无 L-02/L-03/C-01/C-02（P-01–P-08 无分列项）' };
  }
  const expected = routeName === 'light' ? (role === 'review' ? ['L-03'] : ['L-02'])
   : routeName === 'complex' ? (role === 'review' ? ['C-02'] : ['C-01']) : null;
  if (!expected) {
   const gaps = routeUsable ? [pageGapDetail({ code: 'DISPLAY_SPLIT_ROUTE_UNKNOWN', message: `路线 ${routeName} 无既有${label}分列项；不默认轻档`, owner: PAGE_DISPLAY_OWNER, recovery_condition: '公开 status 返回可判路线后重读' }, rawSourceRefs)] : [];
   return { result: 'unknown', result_label: '未证明', label, owner: PAGE_DISPLAY_OWNER, gaps, items: [], missing_item_ids: [], source_refs: [], reason: `路线 ${routeName} 的${label}分列不可判` };
  }
  const found = expected.map(id => itemViews.find(item => item.id === id)).filter(Boolean);
  const missing = expected.filter(id => !found.some(item => item.id === id));
  const gaps = [];
  if (missing.length) gaps.push(pageGapDetail({ code: 'DISPLAY_SPLIT_ITEM_MISSING', message: `缺失${label}分列项 ${missing.join('/')}；不用另一类替代`, owner: PAGE_DISPLAY_OWNER, recovery_condition: '公开 status 补齐该分列项后重读' }, rawSourceRefs));
  const results = found.map(item => item.result);
  let result = 'unknown';
  if (found.length && !missing.length) {
   if (results.every(value => value === 'complete')) result = 'complete';
   else if (results.includes('blocked')) result = 'blocked';
   else if (results.includes('unavailable')) result = 'unavailable';
   else if (results.includes('missing')) result = 'missing';
   else if (results.includes('partial')) result = 'partial';
   else result = 'unknown';
  }
  if (results.includes('not_applicable')) gaps.push(pageGapDetail({
   code: 'DISPLAY_SPLIT_ITEM_NOT_APPLICABLE',
   message: `P1 项结果为 not_applicable，但轻档/复杂路线应有${label}分列项；列不显示为不适用`,
   owner: PAGE_DISPLAY_OWNER,
   recovery_condition: '由公开 status 补齐该分列项的适用结果后重读',
  }, rawSourceRefs));
  const itemGaps = found.flatMap(item => item.gaps);
  const owner = [...gaps, ...itemGaps].map(gap => gap.owner).find(value => value && value !== 'unknown')
   ?? (result === 'complete' || result === 'not_applicable' ? null : PAGE_DISPLAY_OWNER);
  return {
   result, result_label: ROUTE_ITEM_LABELS[result], label, owner, gaps: [...gaps, ...itemGaps], items: found,
   missing_item_ids: missing, source_refs: [...new Set(found.flatMap(item => item.source_refs))],
   ...(missing.length ? { reason: `缺失分列项 ${missing.join('/')}` } : {}),
   ...(result !== 'complete' && result !== 'not_applicable' ? { recovery_condition: gaps[0]?.recovery_condition ?? '补齐公开 status 分列项后重读' } : {}),
  };
 };
 const review = splitColumn('review');
 const test = splitColumn('test');

 const stageQuality = closePresent && currentClose.domains && typeof currentClose.domains === 'object' && !Array.isArray(currentClose.domains) ? currentClose.domains.stage_quality : null;
 const stageQualityValid = Boolean(stageQuality && typeof stageQuality === 'object' && !Array.isArray(stageQuality));
 const terminal = stageQualityValid ? pickKnownFields(stageQuality.terminal_assessment, ['status', 'terminal_assessment_ref', 'acceptance', 'acceptance_denominator', 'final_report', 'review_conclusion', 'review_result_ref', 'coverage_limits', 'gaps', 'evidence_refs']) : null;
 const qualitySummary = stageQualityValid ? {
  status: typeof stageQuality.status === 'string' ? stageQuality.status : 'unknown',
  review_origin: typeof stageQuality.review_origin === 'string' ? stageQuality.review_origin : 'unknown',
  review_result_ref: stageQuality.review_result_ref ?? null,
 } : { status: 'unknown', review_origin: 'unknown', review_result_ref: null, missing: true };
 if (terminal) {
  qualitySummary.terminal_assessment = terminal;
  qualitySummary.terminal_assessment_ref = stageQuality.terminal_assessment_ref ?? null;
 } else if (stageQualityValid && stageQuality.terminal_assessment_ref !== undefined) {
  qualitySummary.terminal_assessment_ref = stageQuality.terminal_assessment_ref ?? null;
 }
 if (stageQualityValid && Array.isArray(stageQuality.gaps)) qualitySummary.gaps = [...stageQuality.gaps];
 const qualityGaps = [];
 if (closePresent && !stageQualityValid) qualityGaps.push(pageGapDetail({ code: 'STAGE_QUALITY_UNKNOWN', message: 'current_close.domains.stage_quality 不可读；质量摘要未知', owner: PAGE_DISPLAY_OWNER, recovery_condition: '按公开 status 的 current_close.domains.stage_quality 重读' }, rawSourceRefs));
 const qualityFieldsOk = stageQualityValid && typeof stageQuality.status === 'string' && typeof stageQuality.review_origin === 'string' && Object.hasOwn(stageQuality, 'review_result_ref');
 if (stageQualityValid && !qualityFieldsOk) qualityGaps.push(pageGapDetail({ code: 'STAGE_QUALITY_FIELDS_MISSING', message: 'current_close.domains.stage_quality 缺冻结字段 status/review_origin/review_result_ref；质量摘要不完整', owner: PAGE_DISPLAY_OWNER, recovery_condition: '按 P1 冻结子字段补齐后重读' }, rawSourceRefs));

 const legacyQualityStatus = typeof legacy.quality_status === 'string' ? legacy.quality_status : (legacy.quality && typeof legacy.quality.status === 'string' ? legacy.quality.status : null);
 const legacyPass = legacyQualityStatus === 'pass' || Boolean(legacy.quality?.terminal_assessment && legacy.quality.terminal_assessment.status === 'pass');
 const legacyHasTerminal = Boolean((typeof legacy.label === 'string' && legacy.label) || legacy.quality?.terminal_assessment);
 const history = {
  readonly: true,
  legacy_label: typeof legacy.label === 'string' ? legacy.label : null,
  legacy_quality_status: legacyQualityStatus,
  note: legacyHasTerminal ? '旧终末（历史/兼容）' : '历史/兼容（只读）：旧顶层 quality/quality_status 不是当前输入',
 };

 const gapDetails = [];
 const addDetail = detail => {
  const key = JSON.stringify([detail.code, detail.message, detail.owner, detail.recovery_condition]);
  const existing = gapDetails.find(value => JSON.stringify([value.code, value.message, value.owner, value.recovery_condition]) === key);
  if (existing) {
   const refs = [...new Set([...(existing.source_refs ?? []), ...(detail.source_refs ?? [])])];
   existing.source_refs = refs;
   existing.source_refs_unknown = refs.length === 0;
   existing.source_refs_code = refs.length === 0 ? 'GAP_SOURCE_UNKNOWN' : null;
   return existing;
  }
  gapDetails.push(detail);
  return detail;
 };
 const identityMatch = closePresent && routeUsable && typeof currentClose.task_id === 'string' && currentClose.task_id === legacy.task_id;
 const stageMatch = routeUsable && typeof rawRoute.stage === 'string' && rawRoute.stage === legacy.stage_context;
 const identityMismatch = closePresent && routeUsable && typeof legacy.task_id === 'string' && typeof currentClose.task_id === 'string' && !identityMatch;
 const stageMismatch = routeUsable && typeof legacy.stage_context === 'string' && typeof rawRoute.stage === 'string' && !stageMatch;
 const mismatchGaps = [];
 if (identityMismatch) mismatchGaps.push(pageGapDetail({ code: 'STATUS_UNAVAILABLE', message: `current_close.task_id=${currentClose.task_id} 与页面任务身份 ${legacy.task_id} 不一致；不判同源或完成`, owner: `${PAGE_DISPLAY_OWNER}/调用者`, recovery_condition: '用同任务公开 status 重读；旧投影只作只读历史' }, rawSourceRefs));
 if (stageMismatch) mismatchGaps.push(pageGapDetail({ code: 'DISPLAY_STAGE_MISMATCH', message: `route_state.stage=${rawRoute.stage} 与页面显式 --stage=${legacy.stage_context} 不一致；同源未证，不判完成`, owner: `${PAGE_DISPLAY_OWNER}/任务事实写主`, recovery_condition: '核对显式 --stage 与任务事实后重读' }, rawSourceRefs));
 const addAll = list => { for (const detail of list) addDetail(detail); };
 addAll(structuralGaps);
 addAll(mismatchGaps);
 addAll(routeGapDetails);
 for (const item of itemViews) addAll(item.gaps);
 for (const action of actions) addAll(action.gaps);
 addAll(qualityGaps);
 addAll(review.gaps);
 addAll(test.gaps);

 const splitIncomplete = (routeName === 'light' || routeName === 'complex') && (review.result !== 'complete' || test.result !== 'complete');
 const itemIncomplete = itemViews.some(item => ['missing', 'partial', 'unavailable', 'blocked', 'unknown'].includes(item.result));
 const routeCompleteSplitIssue = routeUsable && state === 'complete' && routeName !== 'unknown' && routeName !== 'planning' && (review.result !== 'complete' || test.result !== 'complete');
 const routeCompleteItemsIssue = routeUsable && state === 'complete' && (itemIncomplete || missingExpectedIds.length > 0);
 const legacyConflict = routeUsable && legacyPass && routeName !== 'planning' && (state !== 'complete' || rawRoute.gaps.length > 0 || splitIncomplete);
 const stageConflict = gapDetails.some(detail => detail.code === 'STATUS_STAGE_CONFLICT');
 if (routeCompleteSplitIssue || routeCompleteItemsIssue || legacyConflict) {
  const completeIssue = routeCompleteSplitIssue || routeCompleteItemsIssue;
  const conflict = addDetail(pageGapDetail({
   code: 'DISPLAY_INPUT_CONFLICT',
   message: completeIssue
    ? 'route_state=complete 但必需分列/分项结果缺失或未完成；显示为未证明，不改判 route_state'
    : '旧终末通过记录与当前路线状态/缺口并存；当前按缺口显示，旧值只作只读历史',
   owner: '页面显示 owner/旧原件 owner',
   recovery_condition: '以当前公开 status 的 route_state 与项表结果为准；旧终末原件归档保留',
  }, rawSourceRefs));
  for (const column of [review, test]) {
   if (column.result !== 'complete' && column.result !== 'not_applicable') {
    column.result = 'unknown'; column.result_label = '未证明';
    if (!column.gaps.includes(conflict)) column.gaps.push(conflict);
    column.owner = column.owner ?? '页面显示 owner/旧原件 owner';
    column.recovery_condition = column.recovery_condition ?? conflict.recovery_condition;
   }
  }
 }

 const sameSource = Boolean(closePresent && routeUsable && identityMatch && stageMatch && !stageConflict && !statusError);
 const routeNotComplete = routeCompleteSplitIssue || routeCompleteItemsIssue || stageConflict || identityMismatch || stageMismatch;
 const routeLabel = routeNotComplete ? '未证明' : (state === 'unknown' && !routeUsable ? '未证明' : ROUTE_STATE_LABELS[state]);
 const routeTone = routeNotComplete ? 'unk' : ROUTE_STATE_TONES[state];
 const legacyGaps = gapDetails.map(detail => `${detail.code}：${detail.message}（owner=${detail.owner}；恢复=${detail.recovery_condition}）`);

 return {
  route_state: routeUsable ? pickKnownFields(rawRoute, ['schema_version', 'producer', 'route', 'subroute', 'stage', 'stage_source', 'state', 'source_refs']) : null,
  route_label: routeLabel,
  route_tone: routeTone,
  same_source: sameSource,
  stage_conflict: stageConflict,
  stage_source: routeUsable && typeof rawRoute.stage_source === 'string' ? rawRoute.stage_source : null,
  items: itemViews,
  actions,
  gap_details: gapDetails,
  quality_summary: qualitySummary,
  review,
  test,
  history,
  legacy: history,
  gaps: legacyGaps,
 };
}

// Presentation-only readers for the existing documents, not a public material parser.
function sections(text, level) {
 const rows=(text??'').split('\n'),result=[];let active=null,fenced=false;
 rows.forEach((line,index)=>{if(/^\s*```/.test(line)){fenced=!fenced;if(active)active.lines.push(line);return;}if(fenced){if(active)active.lines.push(line);return;}const h=/^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);if(h&&h[1].length<=level)active=null;if(h&&h[1].length===level){active={heading:h[2],line:index+1,lines:[]};result.push(active);}else if(active)active.lines.push(line);});
 return result.map(({lines,...section})=>({...section,body:lines.join('\n')}));
}
// One numbering map for every legacy id the current materials still write.
// Sources: a reader-visible 编号对照 section (label -> legacy id) and, in the
// same rows, the confirmed "原日志 <id>" crosswalk that resolves a retired id.
// Both shapes are read once here; a missing row stays a gap at the call site and
// no reader guesses an id from a numeric prefix.
const NUMBERING_HEADING = /旧编号对照|编号对照/;
const NUMBERING_LABEL_SOURCE = /^(?:决定|工作包|变更|用户答复|任务|需求|验收|未决|风险)\s*\d+$/;
const NUMBERING_ID_SOURCE = /^(?:ADR-\d+|D-\d+|U-\d+|WP-?\d+|T\d{3,}|R-\d{3}[a-z]*|AC-[A-Z0-9-]+|OI-\d+|RISK-\d+|OPEN-\d+|UC-\d+)$/;
const NUMBERING_LABEL = /(?:决定|工作包|变更|用户答复|任务|需求|验收|未决|风险)\s*(\d+)/;
const NUMBERING_ID = /(?:ADR-\d+|D-\d+|U-\d+|WP-?\d+|T\d{3,}|R-\d{3}[a-z]*|AC-[A-Z0-9-]+|OI-\d+|RISK-\d+|OPEN-\d+|UC-\d+)/;
const CURRENT_AC_ID = /^AC-[A-Z]+\d*-\d{3}$/;
function numberingMappings(markdown, currentAcIds = new Set()) {
 // A retired short acceptance id is the same number written without zero
 // padding; it resolves only when the spec declares that exact current id.
 const canonicalId = value => {
  const match = /^(AC-[A-Z]+\d*-)(\d+)$/.exec(value ?? '');
  if (!match) return value ?? null;
  if (match[2].length >= 3) return value;
  const padded = `${match[1]}${match[2].padStart(3, '0')}`;
  return currentAcIds.has(padded) ? padded : null;
 };
 const labels=new Map(),confirmed=new Map();let inSection=false,level=0,fence=false;
 for(const line of (markdown??'').split('\n')){
  const marker=/^\s*(`{3,}|~{3,})/.exec(line);
  if(marker){if(!fence)fence=marker[1];else if(marker[1][0]===fence[0]&&marker[1].length>=fence.length)fence=null;continue;}
  if(fence)continue;
  const heading=/^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
  if(heading){if(inSection&&heading[1].length<=level)inSection=false;if(!inSection&&NUMBERING_HEADING.test(heading[2])){inSection=true;level=heading[1].length;}continue;}
  if(!inSection)continue;
  let row=[];
  if(/^\s*\|/.test(line))row=line.trim().replace(/^\||\|$/g,'').split('|').map(value=>value.replace(/\*\*|`/g,'').trim());
  let label=row.find(value=>NUMBERING_LABEL_SOURCE.test(value))??null,id=row.find(value=>NUMBERING_ID_SOURCE.test(value))??null;
  if(!label||!id){
   const l=NUMBERING_LABEL.exec(line),g=NUMBERING_ID.exec(line);
   if(l&&g){label=l[0].replace(/\s+/g,' ');id=g[0];}
  }
  if(label&&id)labels.set(label.replace(/\s+/g,' '),canonicalId(id)??id);
  // The confirmed crosswalk is the same table: 验收 N | current id | 原日志 old id | …
  const legacy=/原日志\s*(AC-[A-Z0-9-]+)/.exec(row.slice(2).join(' '))?.[1],current=row.find(value=>CURRENT_AC_ID.test(value));
  if(legacy&&current&&legacy!==current)confirmed.set(legacy,current);
 }
 return {labels,confirmed,canonicalId};
}
// One bold-field reader for every card body; continuation lines belong to the
// field above them and keep their own line breaks for display. Task-card
// actions may keep blank lines between numbered steps, so a blank line only
// ends a field where the declared shape separates fields by blank lines.
function boldFields(body,{blankEndsField=false}={}){const result={};let key;for(const line of (body??'').split('\n')){const m=/^\s*(?:[-*]\s*)?\*\*([^*]+)\*\*\s*[:：]\s*(.*)$/.exec(line);if(m){key=m[1].trim();result[key]=m[2];}else if(/^#/.test(line)||(blankEndsField&&/^\s*$/.test(line))){key=undefined;}else if(key&&(line.trim()||key==='动作'||key==='Action'))result[key]+='\n'+line;}return result;}
const cells=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(value=>value.trim().replace(/`/g,''));
const ids=(text,pattern)=>[...new Set((text??'').match(pattern)??[])];
const explicitPackageIds=value=>/^\s*WP\d+(?:\s*[,、，/]\s*WP\d+)*\s*$/.test(value??'')?ids(value,/WP\d+/g):[];
// A collection reference is meaningful only when its stated quantity matches the sourced set.
function declaresPackageSet(text,count){
 if(/(?:全部|所有)工作包/.test(text))return true;
 const token=/(\d+|[一二两三四五六七八九十]+)个工作包/.exec(text)?.[1];if(!token)return false;
 const digit=value=>({一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}[value]);
 const number=/^\d+$/.test(token)?Number(token):token.includes('十')?((digit(token.split('十')[0])??1)*10+(digit(token.split('十')[1])??0)):digit(token);
 return number===count;
}
function bullets(text){
 const circled=/^\s*[①-⑳]/u.test(text??''),stepStart=circled?/^\s*[①-⑳]/u:/^\s*\d+[）)]/;
 const lines=(text??'').split(circled?/\n|(?=[①-⑳])/u:/\n|(?=\d+[）)])/u),numbered=lines.some(line=>stepStart.test(line));
 if(!numbered)return (text??'').trim().split(/\n\s*\n/)[0].split('\n').filter(line=>!/^\s*[|#]/.test(line)).map(line=>line.replace(/^\s*[-*]\s*/,'').trim()).filter(Boolean);
 const steps=[];let continuing=false;
 for(const line of lines){const value=line.trim();if(stepStart.test(value)){steps.push(value);continuing=true;}else if(!value||/^[|#]/.test(value)||/^(?:附件|说明)[：:]/.test(value)){continuing=false;}else if(continuing)steps[steps.length-1]+=' '+value;}
 return steps;
}

// The current package tables declare acceptance ids in the short AC-Pn-x form;
// they resolve only through the single numbering map above.
const AC_ID=/AC-[A-Z]+\d*-\d+/g;
// The package table is structured input: 包 | 名称 | 依赖 | 覆盖需求 | 主 AC | 来源.
function packageTable(text){
 const rows=[];let header=null;
 for(const [index,line] of (text??'').split('\n').entries()){
  if(!/^\s*\|/.test(line)){header=null;continue;}
  const row=cells(line);
  if(row[0]==='包'&&row.includes('名称')){header=row;continue;}
  if(!header)continue;
  const number=/^\d+$/.test(row[0])?Number(row[0]):null;if(!number)continue;
  const name=row[header.indexOf('名称')]??'',ac=row[header.indexOf('主 AC')]??'',landing=row[header.indexOf('来源')]??'';
  rows.push({number,name,ac_ids:ids(ac,AC_ID),landing,line:index+1});
 }
 return rows;
}
// One declaration per AC: the evidence tier is a sourced attribute, never a guess.
function declaredTiers(body){
 const tierPattern=/evidence_tier\s*[:：=]\s*`?([^\s`；;。，,）)]+)/gu;
 const tiers=[...new Set([...(body??'').matchAll(tierPattern)].map(match=>match[1]))];
 if(!tiers.length)return {value:'unknown',reason:'缺证据级别声明',tiers};
 if(tiers.length>1)return {value:'unknown',reason:'证据级别声明冲突：'+tiers.join('、'),tiers};
 return {value:tiers[0],reason:'',tiers};
}
function externalPointers(text, supplementOnly=false) {
 const pointers=[];let active=!supplementOnly,sectionDepth=0,fenced=false;
 for(const line of (text??'').split('\n')) {
  if(/^\s*```/.test(line)){fenced=!fenced;continue;}
  if(fenced)continue;
  const heading=/^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
  if(heading){if(supplementOnly){if(heading[2]==='补充材料'){active=true;sectionDepth=heading[1].length;}else if(active&&heading[1].length<=sectionDepth)active=false;}continue;}
  if(!active)continue;
  for(const match of line.matchAll(/https?:\/\/[^\s<>()`"'\]]+/g)) {
   const pointer=match[0].replace(/[.,;，。；]+$/u,'');
   try { const url=new URL(pointer);if(['http:','https:'].includes(url.protocol)&&url.hostname)pointers.push(pointer); } catch { /* A malformed claimed pointer is not external evidence. */ }
  }
 }
 return [...new Set(pointers)];
}

// A narrow receipt classification, not a test executor or a claim of complete coverage.
function isTestReceipt(record, declaredGates) {
 const argv=record?.argv;
 if(!Array.isArray(argv)||!argv.length||argv.some(arg=>typeof arg!=='string')||!Object.hasOwn(record,'exit_code'))return false;
 const executable=basename(argv[0]).replace(/\.exe$/i,'').toLowerCase(),args=argv.slice(1);
 if(declaredGates.has(argv.join(' '))||declaredGates.has([executable,...args].join(' ')))return true;
 if(['vitest','pytest','jest','mocha'].includes(executable))return true;
 if(['npx','pnpm','yarn','bunx'].includes(executable)) {
  const command=args.filter(arg=>!['exec','dlx','--yes','-y'].includes(arg))[0];
  if(['vitest','pytest','jest','mocha'].includes(command))return true;
 }
 if(['npm','pnpm','yarn','bun'].includes(executable)) {
  const script=args[0]==='run'?args[1]:args[0];
  if(typeof script==='string'&&/^test(?::|$)/.test(script))return true;
 }
 if(['python','python3'].includes(executable)&&args[0]==='-m'&&args[1]==='pytest')return true;
 if(['node','nodejs'].includes(executable)) {
  for(const arg of args) {
   if(['-e','--eval','-p','--print','--'].includes(arg))return false;
   if(arg==='--test'||arg.startsWith('--test='))return true;
   if(!arg.startsWith('-'))return /\.test\.[cm]?[jt]sx?$/.test(arg);
  }
 }
 if(['sh','bash','zsh','cmd'].includes(executable)) {
  const index=args.findIndex(arg=>['-c','-lc','/c'].includes(arg));
  return index>=0&&declaredGates.has(args[index+1]);
 }
 return false;
}

/** Read-only task projection. Missing evidence is a node with an explicit gap, never a completion. */
export async function buildPageData({ taskPath, reportPath } = {}) {
 if (!taskPath || !isAbsolute(taskPath) || !reportPath) throw Error('absolute taskPath and reportPath are required for derivation');
 const manifest=JSON.parse(readFileSync(join(taskPath,'task.json'),'utf8'));
 const task=openTask(resolve(taskPath),{projectName:manifest.project_name,taskId:manifest.task_id});
 const workspace=await openCurrentTaskWorkspace(task), root=workspace.worktreeRoot, material=join(root,'specs',manifest.task_id);
 const fingerprints={};
 function read(path,optional=false){try{const rel=relative(task.taskPath,path),inTask=rel!==''&&rel!=='..'&&!rel.startsWith(`..${sep}`)&&!isAbsolute(rel);let bytes;if(inTask)bytes=task.readRecordBytes(rel.split(sep).join('/'));else{const stat=lstatSync(path);if(!stat.isFile()||stat.isSymbolicLink()||realpathSync(path)!==resolve(path))throw Error(`source alias or non-regular file: ${path}`);bytes=readFileSync(path);}fingerprints[path]=hash(bytes);return bytes.toString('utf8');}catch(error){if(optional&&error.code==='ENOENT')return null;throw error;}}
 const report=JSON.parse(read(resolve(reportPath)));
 // Immutable report references and generation timestamps are provenance, not a new result.
 delete fingerprints[resolve(reportPath)];
 fingerprints.report_rings_sha256=hash(JSON.stringify(report.rings));
 if(report.task_id!==manifest.task_id)throw Error('report task identity differs from task manifest');
 if(!Array.isArray(report.rings)||!report.rings.length||report.rings.length>10||new Set(report.rings.map(r=>r.ring)).size!==report.rings.length||report.rings.some(r=>!Number.isInteger(r.ring)||r.ring<1||r.ring>10))throw Error('report rings[] must contain unique numbered rings 1–10');
 read(join(task.taskPath,'task.json'));
 const decisionPath=join(material,'decision-log.md'),specPath=join(material,'spec.md'),indexPath=join(material,'phases/index.md');
 const decision=read(decisionPath,true),spec=read(specPath,true),index=read(indexPath,true),facts=read(join(task.taskPath,'facts.jsonl'),true);
 // Every legacy id resolves through the one numbering map: the confirmed
 // crosswalk first, then its single zero-padding normalization. An id it cannot
 // resolve stays an explicit gap, never a numeric same-family guess.
 const specAcIds=new Set((spec??'').match(/AC-[A-Z]+\d*-\d{3}/g)??[]);
 const decisionNumbering=numberingMappings(decision,specAcIds),specNumbering=numberingMappings(spec,specAcIds);
 const resolveAcId=id=>{
  if(/-\d{3}$/.test(id))return id;
  return specNumbering.confirmed.get(id)??specNumbering.canonicalId(id);
 };
 // JSONL corruption is a real input error; the cursor is displayed, never changed here.
 const decisionMappings=decisionNumbering.labels,specMappings=specNumbering.labels;
 const rows=facts===null?[]:readTaskFacts(task.taskPath);
 const factsPath=join(task.taskPath,'facts.jsonl'),factsHash=fingerprints[factsPath]??'missing';
 delete fingerprints[factsPath];
 const cursorRow=rows.find(row=>row.stage==='build-code'&&/^P[1-9][0-9]*$/.test(row.phase_progress?.phase_id??'')&&/^T[0-9]{3,}$/.test(row.phase_progress?.task_id??''));
 const lastStageRow=rows.filter(row=>typeof row.stage==='string').at(-1),bareBuild=lastStageRow?.stage==='build-code'&&!lastStageRow.phase_progress&&!lastStageRow.evidence?.value?lastStageRow:null,positionRow=cursorRow??bareBuild??rows.findLast(row=>row.handoff?.value||row.close_action?.value),cursor=cursorRow?.phase_progress;
 // These are the only fact fields consumed by the task-node display below.
 fingerprints.facts_cursor_sha256=hash(JSON.stringify({phase_id:cursor?.phase_id??null,task_id:cursor?.task_id??null,stage:positionRow?.stage??null}));
 const objects=[],phaseTasks={};
 const source=(path,loc)=>({kind:path.endsWith('task.json')?'任务元数据':path.endsWith('facts.jsonl')?'任务事实':path.includes(`${sep}raw-requirements${sep}`)?'原始需求':path.includes(`${sep}quality${sep}tests`)?'测试记录':path.includes(`${sep}quality${sep}reviews`)?'审查记录':path.includes(`${sep}quality${sep}evidence${sep}research`)?'调研原件':path===resolve(reportPath)?'十环报告':'任务材料',name:relative(root,path)||path,path,loc});
 const metadata=join(task.taskPath,'task.json');
 function node(kind,title,path,loc,{missing=false,id,phase,summary}={}){
  const object={id:id??`${kind}-${objects.filter(o=>o.kind===kind).length+1}`,kind,title:title.replace(/^\s*#{1,6}\s+/u,'').trim(),short:short(title),label:short(title),summary:summary??short(title),src:[source(path??metadata,loc??KIND_SOURCES[kind])],status:{text:missing?'缺':kind==='pr'?'尚未产生':kind==='file'?'真实改动':'未判定',tone:'unk'}};
  if(phase)object.phase=phase;objects.push(object);return object;
 }
 function section(kind,text,path,pattern){const match=text?.split('\n').find(line=>pattern.test(line));return node(kind,match??`缺：${KIND_SOURCES[kind]}`,text===null?metadata:path,match?short(match):`缺 ${KIND_SOURCES[kind]}`,{missing:!match});}
 const taskIndexPath=join(task.taskPath,'index.json'),taskIndex=read(taskIndexPath,true),routingOrigins=[];
 // Existing index bytes are navigation/provenance, not a second progress source.
 delete fingerprints[taskIndexPath];
 if(taskIndex!==null)routingOrigins.push(taskIndexPath);
 const initialRefs=qualityRefs([decision,taskIndex,JSON.stringify(manifest.inputs)].filter(Boolean).join('\n'));
 const rawRefs=new Set(initialRefs.filter(ref=>ref.startsWith('quality/evidence/raw-requirements/')));
 for(const ref of initialRefs.filter(ref=>/(?:^|\/)[^/]*index[^/]*\.(?:md|json)$/i.test(ref))) {
  const path=task.recordPath(ref),text=read(path,true);delete fingerprints[path];
  if(text!==null){routingOrigins.push(path);for(const raw of qualityRefs(text).filter(value=>value.startsWith('quality/evidence/raw-requirements/')))rawRefs.add(raw);
   // The current index maps its ORIG prefix to the readable original request.
   if(/original-request\.md|`ORIG`/.test(text))rawRefs.add('quality/evidence/original-request.md');}
 }
 const rawSources=[],rawGaps=[];
 for(const ref of rawRefs){const path=task.recordPath(ref),text=read(path,true);if(text===null||!text.trim()){rawGaps.push(`缺：${ref}`);continue;}rawSources.push({path,text});}
 const decisionRequirement=decision?.split('\n').find(line=>/U-\d+|原始需求|用户要求/.test(line));
 const routingTexts=routingOrigins.map(path=>({path,text:read(path,true)})).filter(entry=>entry.text!==null);
 const requirementIndex=routingTexts.find(entry=>/后建索引编号/.test(entry.text));
 const rawReference=locator=>{
  const refs=qualityRefs(locator).filter(ref=>ref.startsWith('quality/evidence/raw-requirements/'));
  // The requirement index's confirmed ORIG prefix resolves to the readable original.
  const orig=/`?ORIG:(\d+)/.exec(locator ?? '');
  const raw=refs.length===1?rawSources.find(entry=>entry.path===task.recordPath(refs[0]))
   :refs.length===0&&orig?rawSources.find(entry=>entry.path===task.recordPath('quality/evidence/original-request.md'))
   :refs.length===0&&rawSources.length===1?rawSources[0]:undefined;
  const lineNumber=Number(/(?:原件[:：]|#L|:)(\d+)/.exec(locator)?.[1]);
  const quote=raw&&lineNumber?raw.text.split('\n')[lineNumber-1]:undefined;
  return {raw,lineNumber,quote};
 };
 const requirementAliases=new Map();
 if(requirementIndex){
  let table='';for(const [lineIndex,line]of requirementIndex.text.split('\n').entries()){
   if(!/^\s*\|/.test(line)){table='';continue;}const row=cells(line);
   if(row[0]==='后建索引编号'){table='requirements';continue;}if(row[0]==='最初主文编号'){table='aliases';continue;}
   if(!/^R-\d{3}[a-z]*$/.test(row[0]))continue;
   if(table==='aliases'){requirementAliases.set(row[0],ids(row[2].split('；')[0],/R-\d{3}[a-z]*\b/g));continue;}
   if(table!=='requirements')continue;
   const sourceId='后建索引 '+row[0];if(objects.some(o=>o.source_id===sourceId))throw Error('duplicate requirement identity: '+sourceId);
   const {raw,lineNumber,quote}=rawReference(row[2]);
   const req=node('req',row[1],raw?.path??metadata,raw?`line:${lineNumber}`:'原话来源未明确或未取得',{missing:!quote,id:'req-index-'+row[0],summary:row[1]});
   Object.assign(req,{source_id:sourceId,label:sourceId,short:sourceId+' · '+short(row[1]),quote:quote??'',source:raw?'用户原始需求':'原件未取得',declared_wp_ids:explicitPackageIds(row[3]),aliases:[...requirementAliases].filter(([,targets])=>targets.includes(row[0])).map(([alias])=>'v1主文 '+alias)});
   req.src=[...(raw?[source(raw.path,`line:${lineNumber}；逐字原话`)]:[source(metadata,'原话来源未明确或未取得')]),source(requirementIndex.path,`line:${lineIndex+1}；${sourceId} 摘要（非逐字）`)];
  }
  // The alias table follows the primary table; resolve only its explicit crosswalk.
  for(const req of objects.filter(o=>o.kind==='req'))req.aliases=[...requirementAliases].filter(([,targets])=>targets.includes(req.source_id.replace('后建索引 ',''))).map(([alias])=>'v1主文 '+alias);
 }
 if(!requirementIndex){
  const requirements=sections(decision,2).find(block=>block.heading==='原始需求');
  for(const [offset,line]of (requirements?.body??'').split('\n').entries()){
   if(!/^\s*\|/.test(line))continue;const row=cells(line);if(!/^R-\d{3}[a-z]*$/.test(row[0])||row.length<4)continue;
   const {raw,lineNumber,quote}=rawReference(row[2]),req=node('req',row[1],raw?.path??decisionPath,raw?`line:${lineNumber}`:'原话来源未明确或未取得',{id:'req-'+row[0],missing:!quote,summary:row[1]});
   Object.assign(req,{source_id:row[0],label:row[0],quote:quote??'',source:quote?'用户原始需求':'原话未取得',declared_wp_ids:explicitPackageIds(row[3])});
   req.src=[source(decisionPath,`line:${requirements.line+offset+1}；${row[0]} 来源与落点`),...(raw?[source(raw.path,`line:${lineNumber}；逐字原话`)]:[])];
  }
 }
 if(!objects.some(o=>o.kind==='req')){
  const raw=rawSources.length===1?rawSources[0]:undefined;
  const routingText=routingTexts.map(entry=>entry.text).join('\n');
  const originalLine=Number(/`?ORIG:(\d+)/.exec(routingText)?.[1] ?? NaN);
  const quoteLine=Number.isInteger(originalLine)?raw?.text.split('\n')[originalLine-1]?.trim().replace(/^\s*>\s?/,''):undefined;
  const title=raw?quoteLine??raw.text.split('\n').find(line=>line.trim()&&!/^\s*[#>]/.test(line))?.replace(/^\s*>\s?/,''):undefined;
  const req=node('req',title??decisionRequirement??'原始需求未取得',raw?.path??(decisionRequirement?decisionPath:metadata),raw?(Number.isInteger(originalLine)?`line:${originalLine}；原始逐字需求`:'原始逐字需求'):'原始需求来源缺口',{missing:!raw,id:'req-1',summary:raw?title:'缺 quality/evidence/raw-requirements 原件'});
  Object.assign(req,{quote:title??'',source:raw?'用户原始需求':'原件未取得'});req.src.push(...routingOrigins.map(path=>source(path,'既有需求索引指针')));
 }
 const packages=[],packageBlocks=[];
 for(const block of sections(decision,3)){
  const old=/^WP(\d+)\s+[—–-]\s+/.exec(block.heading);
  if(old){packageBlocks.push({block,sourceId:`WP${old[1]}`,title:block.heading.replace(/^WP\d+\s+[—–-]\s+/,''),shape:'old'});continue;}
  const n=/^工作包\s*(\d+)\s*[:：]/.exec(block.heading)?.[1];if(!n)continue;
  const mapped=decisionMappings.get(`工作包 ${n}`);
  if(!mapped||!/^WP-?\d+$/.test(mapped)){
   const title=block.heading.replace(/^工作包\s*\d+\s*[:：]\s*/,'').trim()||`工作包 ${n}`;
   const missing=node('wp',title,decisionPath,`line:${block.line}；工作包 ${n}`,{missing:true,id:`wp-missing-${n}`,summary:`工作包 ${n} 未取得 WP 旧编号映射`});
   missing.source_id=`工作包 ${n}`;packages.push(missing);continue;
  }
  packageBlocks.push({block,sourceId:mapped.replace(/^WP-?/,'WP'),title:block.heading.replace(/^工作包\s*\d+\s*[:：]\s*/,''),shape:'new'});
 }
 for(const {block,sourceId,title,shape} of packageBlocks){
  if(packages.some(o=>o.source_id===sourceId))throw Error('duplicate work package: '+sourceId);
  const f=boldFields(block.body);
  const goalText=shape==='new'?f['目标']??f['要交付什么']??'':f['目标'];
  const boundaryText=shape==='new'?f['边界']??f['不做什么']??'':f['边界'];
  const planText=shape==='new'?f['已定做法']??'':f['已定做法'];
  const wp=node('wp',title,decisionPath,`line:${block.line}；${sourceId}`,{id:'wp-'+sourceId,summary:goalText??''});
  Object.assign(wp,{source_id:sourceId,items:[boundaryText,planText].filter(Boolean),goal:goalText??'',boundary:boundaryText??'',planSummary:planText??'',adopted_refs:qualityRefs(block.body)});packages.push(wp);
  if(goalText){const goal=node('goal',goalText,decisionPath,`line:${block.line}；${sourceId} 目标`,{id:'goal-'+sourceId});goal.owner=wp.id;}
  if(planText){const dec=node('dec',sourceId+' 已定做法',decisionPath,`line:${block.line}；${sourceId} 已定做法`,{id:'dec-'+sourceId});Object.assign(dec,{owner:wp.id,detail:planText,why:f['理由']??'',summary:planText});}
 }
 for(const block of [...sections(decision,3),...sections(decision,4)].filter(block=>/^决定\s*\d+\s*[:：]/.test(block.heading))){
  const n=/^决定\s*(\d+)\s*[:：]/.exec(block.heading)?.[1],mapped=decisionMappings.get(`决定 ${n}`);
  if(!mapped||!/^(?:ADR|D)-\d+$/.test(mapped)){
   const missing=node('dec',`缺：决定 ${n} 的 ADR/D 编号映射`,decisionPath,`line:${block.line}；决定 ${n}`,{missing:true,id:`dec-missing-${n}`,summary:`决定 ${n} 未取得 ADR/D 旧编号映射`});
   missing.source_id=`决定 ${n}`;continue;
  }
  if(objects.some(o=>o.kind==='dec'&&o.id==='dec-'+mapped))continue;
  const f=boldFields(block.body),dec=node('dec',block.heading.replace(/^决定\s*\d+\s*[:：]\s*/,''),decisionPath,`line:${block.line}；${mapped}`,{id:'dec-'+mapped,summary:f['做什么']??''});
  Object.assign(dec,{source_id:mapped,detail:f['做什么']??'',why:f['为什么']??'',items:[f['不做什么']].filter(Boolean),owners:[]});
 }
 // Only explicit selected-decision originals supply named decisions and their affected packages.
 for(const ref of initialRefs.filter(ref=>/requirement-change-log.*\.md$/.test(ref))){
  const path=task.recordPath(ref),text=read(path,true);if(text===null)continue;
  for(const block of sections(text,2).filter(block=>/^U-\d+.*选定/.test(block.heading))){
   const sourceId=/^U-\d+/.exec(block.heading)[0],affected=/^受影响[：:]([^\n]+)/m.exec(block.body)?.[1]??'',owners=packages.filter(wp=>ids(affected,/WP\d+/g).includes(wp.source_id));
   const selected=[...block.body.matchAll(/^>\s*(.+)$/gm)].map(match=>match[1]);if(!selected.length||!owners.length)continue;
   const detail=/^真实处置[：:]([^\n]+)/m.exec(block.body)?.[1]??'';
   const dec=node('dec',block.heading,path,`line:${block.line}；${/问题原文未取得/.test(block.body)?'问题原文未取得；':''}选中项逐字`,{id:'dec-'+sourceId,summary:detail});
   Object.assign(dec,{source_id:sourceId,items:selected,detail,why:'',owners:owners.map(wp=>wp.id)});
  }
 }
 const changeSection=sections(decision,2).find(block=>/后来改了什么|需求变更/.test(block.heading));
 if(changeSection){
  const items=[];
  for(const block of [...sections(changeSection.body,3),...sections(changeSection.body,4)]){
   const match=/^(?:变更|用户答复)\s*(\d+)\s*[:：]/.exec(block.heading);if(!match)continue;
   items.push({n:match[1],title:block.heading,body:block.body,line:changeSection.line+block.line});
  }
  for(const [offset,line] of changeSection.body.split('\n').entries()){
   const match=/^(?:变更|用户答复)\s*(\d+)[^\n：:]*[：:]\s*(.+)$/.exec(line.trim());if(!match)continue;
   if(items.some(item=>item.n===match[1]))continue;
   items.push({n:match[1],title:line.trim().split(/[：:]/)[0],body:line,line:changeSection.line+offset+1});
  }
  for(const item of items){
   const mapped=decisionMappings.get(`变更 ${item.n}`)??decisionMappings.get(`用户答复 ${item.n}`);
   if(!mapped||!/^U-\d+$/.test(mapped)){
    const missing=node('dec',`缺：变更 ${item.n} 的 U 编号映射`,decisionPath,`line:${item.line}；变更 ${item.n}`,{missing:true,id:`dec-missing-U-${item.n}`,summary:`变更 ${item.n} 未取得 U 旧编号映射`});
    missing.source_id=`变更 ${item.n}`;continue;
   }
   if(objects.some(o=>o.kind==='dec'&&o.id==='dec-'+mapped))continue;
   const dec=node('dec',item.title,decisionPath,`line:${item.line}；${mapped}`,{id:'dec-'+mapped,summary:item.title});
   Object.assign(dec,{source_id:mapped,detail:item.body.trim(),items:[],owners:[]});
  }
 }
 // Current decision-log shape: a package directory table plus ## 每包设计 → ### n.m 包.
 // Both are structured inputs; a disagreement is a named reconciliation error,
 // not a silently chosen side.
 let packageReconciliation=null;
 // The decision-log 5.0 G table names the owning package for each acceptance id.
 // Ownership is read row by row; conflicts are named, never overwritten.
 const acIndex=new Map();
 for(const line of (decision??'').split('\n')){const row=cells(line);if(!/^AC-[A-Z]+\d+-\d+$/.test(row[0]??''))continue;if(!/^\d+$/.test(row[1]??''))continue;const resolved=resolveAcId(row[0]);if(!resolved)continue;const set=acIndex.get(resolved)??new Set();set.add(Number(row[1]));acIndex.set(resolved,set);}
 const acOwnerIssues=[];
 for(const [id,set] of acIndex)if(set.size>1)acOwnerIssues.push(`AC ${id} 在 5.0 AC 索引中归属冲突：包 ${[...set].sort((a,b)=>a-b).join('、')}`);
 if(!packages.length){
  const design=sections(decision,2).find(block=>/每包设计/.test(block.heading));
  const declaredTable=[...routingTexts,...(requirementIndex?[{path:requirementIndex.path,text:requirementIndex.text}]:[])].map(entry=>({path:entry.path,rows:packageTable(entry.text)})).find(entry=>entry.rows.length);
  const declared=declaredTable?.rows??[];
  const cards=design?[...sections(design.body,3)].map(block=>{
   const match=/^(\d+)\.(\d+)\s+(\S.+?)\s*$/.exec(block.heading);if(!match)return null;
   return {number:Number(match[2]),title:match[3].trim(),block,line:design.line+block.line};
  }).filter(Boolean):[];
  if(cards.length){
   const issues=[];
   if(declared.length&&declared.length!==cards.length)issues.push(`包目录 ${declared.length} 个，正文 ${cards.length} 个`);
   // Unmapped short ids are a named reconciliation gap, never a silent guess.
   const resolveAll=(values,label)=>values.flatMap(value=>{const resolved=resolveAcId(value);if(resolved)return [resolved];issues.push(`${label} ${value} 未在已确认编号对照中`);return [];});
   let projected=0;
   for(const card of cards){
    const row=declared.find(entry=>entry.number===card.number);
    if(declared.length&&!row){issues.push(`包 ${card.number} 未在包目录声明`);continue;}
    if(row&&row.name!==card.title)issues.push(`包 ${card.number} 标题不一致：${row.name} ≠ ${card.title}`);
    const fieldsBody=boldFields(card.block.body,{blankEndsField:true});
    const acIds=[...new Set([...resolveAll(row?.ac_ids??[],`包 ${card.number} 的声明验收`),...resolveAll(ids(fieldsBody['验收']??'',AC_ID),`包 ${card.number} 的验收正文`)])];
    if(!acIds.length)issues.push(`包 ${card.number} 缺验收编号`);
    for(const ac of acIds){
     const owners=acIndex.get(ac);
     if(!owners){issues.push(`验收 ${ac} 未在 5.0 AC 索引中声明归属包（owner：spec/日志作者）`);continue;}
     if(owners.size>1)continue;
     const declaredOwner=[...owners][0];
     if(declaredOwner!==card.number)issues.push(`AC ${ac} 属于包 ${declaredOwner}，页面绑到包 ${card.number}`);
    }
    const wp=node('wp',card.title,decisionPath,`line:${card.line}；包 ${card.number}`,{id:'wp-pkg-'+card.number,summary:fieldsBody['最终决定']??card.title});
    Object.assign(wp,{package_number:card.number,source_id:'包 '+card.number,goal:fieldsBody['最终决定']??fieldsBody['原始需求']??'',boundary:fieldsBody['范围']??'',planSummary:fieldsBody['完整方案']??'',items:[fieldsBody['配套与影响'],fieldsBody['风险/回退'],acIds.length?'验收：'+acIds.join('、'):null].filter(Boolean),ac_ids:acIds,adopted_refs:qualityRefs(card.block.body)});
    packages.push(wp);projected++;
    if(wp.goal){const goal=node('goal',wp.goal,decisionPath,`line:${card.line}；包 ${card.number} 最终决定`,{id:'goal-pkg-'+card.number,summary:card.title});goal.owner=wp.id;}
    if(wp.planSummary){const dec=node('dec','包 '+card.number+' 完整方案',decisionPath,`line:${card.line}；包 ${card.number} 完整方案`,{id:'dec-pkg-'+card.number,summary:wp.planSummary});Object.assign(dec,{owner:wp.id,detail:wp.planSummary,why:fieldsBody['最终决定']??''});}
   }
   // An acceptance id that no package card claims is a displayed gap, not a
   // misbinding; only a package claiming another package's id is an error.
   packageReconciliation={declared:declared.length,projected,issues:[...issues,...acOwnerIssues]};
  }
 }
 if(!packages.length){const wp=section('wp',decision,decisionPath,/^#{1,3}\s+WP\d+\b/);packages.push(wp);section('goal',decision,decisionPath,/^#{1,3}\s+目标/);section('dec',decision,decisionPath,/U-\d+|ADR-|决定|决策/);}
 if(!objects.some(o=>o.kind==='goal'))node('goal','目标未取得',decision===null?metadata:decisionPath,'缺工作包目标正文',{missing:true});
 if(!objects.some(o=>o.kind==='dec'))node('dec','决定未取得',decision===null?metadata:decisionPath,'缺工作包决定正文',{missing:true});
 for(const block of sections(spec,3)){
  const match=/^(FR-[A-Z0-9-]+)(?:\b|[：:])/.exec(block.heading);if(match){const o=node('spec',block.heading.replace(/^FR-[A-Z0-9-]+\s*[—–:：-]?\s*/,''),specPath,`line:${block.line}；${match[1]}`,{id:'spec-'+match[1],summary:short(block.body)});o.source_id=match[1];}
 }
 // FR definitions in this repository are list items, not table references.
 for(const [i,line]of (spec??'').split('\n').entries()){
  const m=/^\s*-\s*(?:\[.\]\s*)?\*\*(FR-[A-Z0-9-]+)\*\*\s*(?:[:：]\s*)?(.+)/.exec(line);
  if(m&&!objects.some(o=>o.source_id===m[1])){const o=node('spec',m[2],specPath,`line:${i+1}；${m[1]}`,{id:'spec-'+m[1]});o.source_id=m[1];}
 }
 const appendix=sections(spec,2).filter(block=>/Appendix A|验收标准|验收判据/.test(block.heading));
 for(const block of appendix){
  const lines=block.body.split('\n');
  for(let i=0;i<lines.length;i++){
   const m=/^\s*-\s*\[([ xX])\]\s*\*\*(AC-[A-Z0-9-]+)\*\*\s*(?:[:：]\s*)?(.+)/.exec(lines[i]);if(!m||objects.some(o=>o.source_id===m[2]))continue;
   // The declared evidence tier belongs to the whole AC entry, not just its first line.
   let end=i+1;while(end<lines.length&&!/^\s*-\s*\[[ xX]\]\s*\*\*AC-/.test(lines[end])&&!/^#{1,6}\s+/.test(lines[end]))end++;
   const body=lines.slice(i+1,end).join('\n'),tier=declaredTiers(body),tierSource=body.split('\n').find(line=>/evidence_tier\s*=/u.test(line));
   const acc=node('acc',m[3],specPath,`line:${block.line+i+1}；${m[2]}`,{id:'acc-'+m[2],summary:'判定见原验收记录'});acc.source_id=m[2];
   Object.assign(acc,{level:{value:tier.value,text:'级别 '+tier.value,reason:tier.reason,sources:[source(specPath,`line:${block.line+i+1}；${m[2]}${tierSource?'；'+tierSource.trim():''}`)]},declared_tier:tier.value});
   acc.status.text=`级别 ${tier.value} · ${m[1].toLowerCase()==='x'?'材料勾选；待核证据':'未取得判定'}`;
   i=end-1;
  }
 }
 if(!objects.some(o=>o.kind==='spec'))node('spec','规格未取得',spec===null?metadata:specPath,'缺功能需求权威正文',{missing:true});
 if(!objects.some(o=>o.kind==='acc'))node('acc','验收条目未取得',spec===null?metadata:specPath,'缺Appendix A验收正文',{missing:true});
 // F2: every acceptance in Appendix A must reach a package. The AC index supplies
 // the owner; an unowned acceptance is a named reconciliation error, not a silent 4/8.
 if(packageReconciliation){
  for(const acc of objects.filter(o=>o.kind==='acc')){
   if(packages.some(wp=>wp.ac_ids?.includes(acc.source_id)))continue;
   const owners=acIndex.get(acc.source_id);
   if(!owners||owners.size!==1){packageReconciliation.issues.push(`验收 ${acc.source_id} ${owners?'在 5.0 AC 索引中归属冲突':'未在 5.0 AC 索引中声明归属包'}（owner：spec/日志作者）`);continue;}
   const owner=[...owners][0],wp=packages.find(candidate=>candidate.package_number===owner);
   if(!wp){packageReconciliation.issues.push(`验收 ${acc.source_id} 归属包 ${owner} 不在包目录中（owner：spec/日志作者）`);continue;}
   wp.ac_ids=[...(wp.ac_ids??[]),acc.source_id];
   wp.src.push(source(decisionPath,`${acc.source_id} 归属包 ${owner}（AC 索引 5.0）`));
  }
 }
 const riskSection=sections(spec,2).find(block=>/风险、未决|风险与未决|有什么风险和未决/.test(block.heading));
 const riskLines=(riskSection?.body??'').split('\n');
 for(let i=0;i<riskLines.length;i++){
  const m=/^-\s*\*\*((?:RISK|OPEN)-\d+)\*\*[:：]\s*(.+)/.exec(riskLines[i]);
  if(m){
   let end=i+1;while(end<riskLines.length&&!/^-\s*\*\*(?:RISK|OPEN)-/.test(riskLines[end]))end++;
   const f=boldFields(riskLines.slice(i+1,end).join('\n')),o=node('risk',m[2],specPath,`line:${riskSection.line+i+1}；${m[1]}`,{id:'risk-'+m[1],summary:f['触发条件']??f['影响']??'触发条件未取得'});Object.assign(o,{source_id:m[1],ac_ids:ids(f['受影响 ID'],/AC-[A-Z0-9-]+/g),details:f});continue;
  }
  const n=/^-\s*\*\*(风险|未决)\s*(\d+)\*\*[:：]\s*(.+)/.exec(riskLines[i]);if(!n)continue;
  let end=i+1;while(end<riskLines.length&&!/^-\s*\*\*(?:RISK|OPEN|风险|未决)(?=\s|\d|[:：])/.test(riskLines[end]))end++;
  const mapped=specMappings.get(`${n[1]} ${n[2]}`);
  if(!mapped||!/^(?:RISK|OPEN)-\d+$/.test(mapped)){
   const missing=node('risk',`缺：${n[1]} ${n[2]} 的 RISK/OPEN 编号映射`,specPath,`line:${riskSection.line+i+1}；${n[1]} ${n[2]}`,{missing:true,id:'risk-missing-spec-'+hash(`${n[1]} ${n[2]}`).slice(0,16),summary:`${n[1]} ${n[2]} 未取得 RISK/OPEN 旧编号映射`});missing.source_id=`${n[1]} ${n[2]}`;i=end-1;continue;
  }
  const o=node('risk',n[3],specPath,`line:${riskSection.line+i+1}；${mapped}`,{id:'risk-'+mapped,summary:n[3]});
  Object.assign(o,{source_id:mapped,ac_ids:[],details:boldFields(riskLines.slice(i+1,end).join('\n'))});i=end-1;
 }
 const issues=sections(decision,2).find(block=>/^(?:未决项|还有什么没定)/.test(block.heading));
 for(const line of (issues?.body??'').split('\n')){
  if(!/^\s*\|\s*(?:OI-\d+|未决\s*\d+)/.test(line))continue;
  const row=cells(line),oi=/^OI-\d+/.exec(row[0])?.[0]??decisionMappings.get(row[0].replace(/\s+/g,' '));
  if(!oi||!/^OI-\d+$/.test(oi)){
   const missing=node('risk',`缺：${row[0]} 的 OI 编号映射`,decisionPath,row[0],{missing:true,id:'risk-missing-decision-'+hash(row[0]).slice(0,16),summary:`${row[0]} 未取得 OI 旧编号映射`});missing.source_id=row[0];continue;
  }
  const o=node('risk',row[1],decisionPath,row[0],{id:'risk-'+oi,summary:row[2]}),related=ids(row.slice(1).join(' '),/WP\d+/g);
  for(const m of row.slice(1).join(' ').matchAll(/工作包\s*(\d+)/g)){const wp=decisionMappings.get(`工作包 ${m[1]}`);if(wp)related.push(wp);}
  Object.assign(o,{source_id:oi,source_state:row[2],related_wp_ids:[...new Set(related)]});o.status.text=/^(?:open|closed|confirmed)(?:（[^）]*）)?/.exec(row[2])?.[0]??'原状态未取得';
 }
 if(!objects.some(o=>o.kind==='risk'))node('risk','风险原件待查',spec===null?metadata:specPath,'风险与未决节',{missing:!riskSection,summary:riskSection?'风险与未决条目见原件':'风险原件未取得'});
 function files(directory,{recursive=false}={}){
  let stat;try{stat=lstatSync(directory);}catch(error){if(error.code==='ENOENT')return [];throw error;}
  if(stat.isSymbolicLink()||!stat.isDirectory())throw Error(`source directory alias or non-directory rejected: ${directory}`);
  const actual=realpathSync(directory),rel=relative(task.taskPath,actual);
  if(actual!==resolve(directory)||rel==='..'||rel.startsWith(`..${sep}`)||isAbsolute(rel))throw Error(`source directory outside task scope or alias: ${directory}`);
  return readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(entry=>{const path=join(directory,entry.name);if(entry.isSymbolicLink())throw Error(`source alias rejected: ${path}`);return entry.isFile()?[path]:recursive&&entry.isDirectory()?files(path,{recursive}):[];});
 }
 const research=files(join(task.taskPath,'quality/evidence/research'),{recursive:true}).map(path=>({path,text:read(path)}));
 const researchTitle=entry=>entry.text.split('\n').find(line=>/^#\s+/.test(line))?.replace(/^#\s+/,'')??basename(entry.path);
 const finding=entry=>sections(entry.text,2).find(block=>/^(?:结论|调研结论|研究结论|关键发现)(?:\s|$)/.test(block.heading))?.body.trim()??'';
 for(const entry of research.filter(entry=>!/external|外部/i.test(entry.path))){const o=node('ires',researchTitle(entry),entry.path,'研究原件',{summary:finding(entry)?short(finding(entry)):'结论未取得'});Object.assign(o,{finding:finding(entry),origin:basename(entry.path),record_ref:entry.path});}
 if(!objects.some(o=>o.kind==='ires'))node('ires','内部调研未取得',metadata,'缺内部研究原件',{missing:true});
 const external=research.map(entry=>({...entry,urls:externalPointers(entry.text)})).filter(entry=>entry.urls.length);
 for(const entry of external){const o=node('eres',researchTitle(entry),entry.path,'外部来源指针',{summary:`${entry.urls.length} 个来源指针；未抓取外部原文`});Object.assign(o,{finding:finding(entry),origin:'本地研究原件；外部原文未抓取',record_ref:entry.path});o.src=entry.urls.map(url=>source(entry.path,`外部来源指针（未抓取）：${url}`));}
 if(!objects.some(o=>o.kind==='eres')){const urls=externalPointers(spec,true);if(urls.length){const o=node('eres','规格补充材料',specPath,'补充材料外部指针',{summary:urls[0]+'；未抓取原文'});o.src=urls.map(url=>source(specPath,`外部来源指针（未抓取）：${url}`));}else node('eres','外部来源未取得',spec===null?metadata:specPath,'缺可定位的外部来源指针',{missing:true});}
 const phasePaths=(()=>{try{return phaseFilesFromIndex(index??'');}catch(error){if(error instanceof TypeError&&['post Phase index is missing','post Phase index lacks Execution Index section'].includes(error.message))return [];throw error;}})();
 const declaredGates=new Set(),phaseInputs={};
 for(const ref of phasePaths){const phaseRoot=join(material,'phases'),path=resolve(phaseRoot,ref.replace(/^phases\//,'')),rel=relative(phaseRoot,path);if(rel===''||rel==='..'||rel.startsWith(`..${sep}`)||isAbsolute(rel))throw Error('phase index path escapes phases');const text=read(path,true);if(text!==null)phaseInputs['phases/'+rel.split(sep).join('/')]=text;}
 const contract=validatePostPhaseContract({spec:spec??'',index:index??'',phases:phaseInputs});
 const phaseRows=contract.facts?.phase_rows??[],phaseRecords=new Map(),phaseCommits=new Map(),taskCommitProofs=new Map(),acceptanceClaims=new Map();
 const committed=commit=>{if(!/^[a-f0-9]{40}$/i.test(commit??''))return false;try{execFileSync('git',['merge-base','--is-ancestor',commit,'HEAD'],{cwd:root,stdio:'ignore'});return true;}catch{return false;}};
 for(const row of phaseRows){
  const text=phaseInputs[row.path],path=join(material,row.path);if(!text)continue;
  for(const match of text.matchAll(/\*\*(?:gate_cmd|RED\/GREEN 门禁命令)\*\*[:：]\s*`([^`]+)`/gu))declaredGates.add(match[1]);
  const evidenceRef=/^\s*-\s*\*\*evidence_path\*\*[:：]\s*`([^`]+)`/m.exec(text)?.[1];
  if(evidenceRef?.startsWith('quality/')&&evidenceRef.endsWith('.json')){const evidencePath=task.recordPath(evidenceRef),raw=read(evidencePath,true);delete fingerprints[evidencePath];if(raw!==null){const record=JSON.parse(raw);if((record.phase_id??record.phase)===row.id){phaseRecords.set(row.id,{record,path:evidencePath});for(const claim of Array.isArray(record.acceptance)?record.acceptance:Array.isArray(record.ac_results)?record.ac_results:[]){const ac=claim.ac??claim.id,tier=claim.tier??claim.result;if(ac&&typeof tier==='string'){const list=acceptanceClaims.get(ac)??[];list.push({tier,path:evidencePath});acceptanceClaims.set(ac,list);}}}}}
  const header=text.split('\n').find(line=>/^# /.test(line))??row.id,p=node('phase',header,path,'Phase '+row.id,{id:'phase-'+row.id,summary:'契约原件'});p.source_id=row.id;p.label=row.id;phaseTasks[p.id]=[];
  const l1=sections(text,2).find(block=>/^L1\b/.test(block.heading)),phaseMappings=numberingMappings(text).labels,taskBlocks=[];
  for(const block of sections(l1?.body??text,3)){
   const old=/^T(\d{3,})\s+[—–-]\s+\S/.exec(block.heading);
   if(old){taskBlocks.push({block,taskId:`T${old[1]}`,title:block.heading.replace(/^T\d{3,}\s+[—–-]\s+/,''),shape:'old'});continue;}
   const n=/^任务\s*(\d+)\s*[:：]/.exec(block.heading)?.[1];if(!n)continue;
   taskBlocks.push({block,n,title:block.heading.replace(/^任务\s*\d+\s*[:：]\s*/,''),shape:'new'});
  }
  for(const entry of taskBlocks){
   const {block,title,shape}=entry;let taskId=entry.taskId;
   if(shape==='new'){
    const idField=boldFields(block.body)['任务编号'];
    taskId=/^T\d{3,}$/.test(idField??'')?idField:phaseMappings.get(`任务 ${entry.n}`);
   }
   if(!taskId||!/^T\d{3,}$/.test(taskId)){
    const missing=node('task',`缺：任务 ${entry.n} 的 T 编号映射`,path,'### '+block.heading,{missing:true,id:`task-missing-${entry.n}`,phase:p.id,summary:`任务 ${entry.n} 未取得 T 旧编号映射`});
    missing.source_id=`任务 ${entry.n}`;phaseTasks[p.id].push(missing.id);continue;
   }
   if(row.task_ids&&!row.task_ids.includes(taskId))continue;
   if(objects.some(o=>o.kind==='task'&&o.source_id===taskId))throw Error('duplicate strict Task identity: '+taskId);
   const f=boldFields(block.body),action=f['动作']??f.Action??'',t=node('task',title,path,'### '+block.heading,{id:'task-'+taskId,phase:p.id,summary:action||'任务正文未取得'});
   Object.assign(t,{source_id:taskId,label:taskId,goal:f['目标']??f.Goal??'',items:bullets(action),plan:ids(f['文件 / 符号']??f['Files / symbols'],/[\p{L}\p{N}_.-]+(?:\/[\p{L}\p{N}_.-]+)*\.[A-Za-z0-9]+/gu),fr_ids:ids(f['来源 / FR / AC']??f['Source / FR / AC'],/FR-[A-Z0-9-]+/g),ac_ids:ids(f['来源 / FR / AC']??f['Source / FR / AC'],/AC-[A-Z0-9-]+/g),gate_commands:[...block.body.matchAll(/\*\*(?:RED\/GREEN 门禁命令|RED\/GREEN gate_cmd)\*\*[:：]\s*`([^`]+)`/g)].map(m=>m[1])});
   t.status.text=cursor?.task_id===taskId&&cursor?.phase_id===row.id?'当前游标':'结果未取得';phaseTasks[p.id].push(t.id);if(facts!==null)t.src.push(source(join(task.taskPath,'facts.jsonl'),'当前游标；不证明完成'));
  }
 }
 if(!objects.some(o=>o.kind==='phase')){const p=node('phase','缺：Phase 卡',index===null?metadata:indexPath,'缺可读 Phase 卡',{missing:true});phaseTasks[p.id]=[];}
 if(!objects.some(o=>o.kind==='task'))node('task','缺：Task 卡',metadata,'缺 Task 卡',{missing:true});
 if(!manifest.baseline_commit||manifest.baseline_commit.startsWith('-'))throw Error('manifest baseline_commit is required for real diff');
 const env={...process.env,GIT_OPTIONAL_LOCKS:'0'};for(const key of Object.keys(env))if(key.startsWith('GIT_')&&key!=='GIT_OPTIONAL_LOCKS')delete env[key];
 const diff=execFileSync('git',['diff','--name-only','-z',`${manifest.baseline_commit}..HEAD`],{cwd:root,env,maxBuffer:16*1024*1024});fingerprints['git diff baseline..HEAD']=hash(diff);
 const changed=diff.toString('utf8').split('\0').filter(Boolean);for(const path of changed)node('file',path,existsSync(join(root,path))?join(root,path):metadata,`git diff --name-only -z ${manifest.baseline_commit}..HEAD；路径 ${path}${existsSync(join(root,path))?'':' 已删除，来源为真实 diff'}`);if(!changed.length)node('file','缺真实改动',metadata,'git diff baseline..HEAD 为空',{missing:true});
 const excludedCommandRefs=[],testRuns=[];
 for(const [kind,dir] of [['test','quality/tests'],['review','quality/reviews']]) {
  const directory=join(task.taskPath,dir),candidates=files(directory).filter(path=>path.endsWith('.json'));let count=0;
  for(const path of candidates){
   const raw=read(path),record=JSON.parse(raw);
   if(kind==='test'&&record.exit_code===0&&!record.truncated&&typeof record.cwd==='string'&&resolve(record.cwd)===root&&Array.isArray(record.argv)&&/^(?:.*\/)?git$/.test(record.argv[0])){
    let commit=record.argv.includes('diff-tree')?record.argv.find(arg=>/^[a-f0-9]{40}$/i.test(arg)):undefined;
    if(record.argv[1]==='commit'&&record.output_ref){const ref=isAbsolute(record.output_ref)?relative(task.taskPath,record.output_ref).split(sep).join('/'):record.output_ref,output=task.readRecordBytes(ref).toString('utf8'),abbreviated=/^\[[^\n]* ([a-f0-9]{7,40})\]/m.exec(output)?.[1];if(abbreviated){try{commit=execFileSync('git',['rev-parse','--verify',abbreviated+'^{commit}'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{}}}
    if(committed(commit)){const changed=execFileSync('git',['diff-tree','--no-commit-id','--name-only','-z','-r',commit],{cwd:root}).toString().split('\0'),touched=phaseRows.filter(row=>changed.includes(relative(root,join(material,row.path)).split(sep).join('/')));const materialPrefix=relative(root,material).split(sep).join('/')+'/';
     const hasImplementation=touched.length===1&&changed.some(file=>file&&!file.startsWith(materialPrefix)&&touched[0].write_set.some(scope=>file===scope||file.startsWith(scope.replace(/\/$/,'')+'/')));
     if(hasImplementation&&!phaseCommits.has(touched[0].id))phaseCommits.set(touched[0].id,{commit,path});
     // A single-Task original can bind its own implementation even when the
     // same commit includes explicitly declared planner-only material edits.
     const localPath=value=>typeof value==='string'&&value.length>0&&!isAbsolute(value)&&!value.includes('\\')&&!value.includes('\0')&&value.split('/').every(part=>part&&part!=='.'&&part!=='..');
     for(const row of touched){
      const entry=phaseRecords.get(row.id),original=entry?.record,own=relative(root,join(material,row.path)).split(sep).join('/'),implementation=original?.implementation,planner=original?.materials?.planner_only;
      if(row.task_ids?.length!==1||original?.task!==row.task_ids[0]||original?.materials?.phase!==own||!Array.isArray(implementation)||!implementation.length||!Array.isArray(planner)||!planner.every(localPath))continue;
      const allowed=new Set([own,...planner]);let verified=true;
      for(const item of implementation){
       if(!localPath(item?.path)||!/^[a-f0-9]{64}$/i.test(item.sha256??'')||!changed.includes(item.path)){verified=false;break;}
       allowed.add(item.path);
       try{if(hash(execFileSync('git',['show',commit+':'+item.path],{cwd:root,env,maxBuffer:16*1024*1024}))!==item.sha256){verified=false;break;}}catch{verified=false;break;}
      }
      if(verified&&changed.filter(Boolean).every(file=>allowed.has(file))&&!taskCommitProofs.has(original.task))taskCommitProofs.set(original.task,{commit,path});
     }
}
   }
   if(kind==='test'&&!isTestReceipt(record,declaredGates)){delete fingerprints[path];excludedCommandRefs.push(path);continue;}count++;
   if(kind==='test'){
    // A declared output is readable only inside this task; an unreadable source
    // never fills the pass count.
    const declared=typeof record.output_ref==='string'&&record.output_ref!=='';
    const outputRef=declared?(isAbsolute(record.output_ref)?relative(task.taskPath,record.output_ref):record.output_ref):null;
    const localRef=outputRef!==null&&outputRef!==''&&outputRef!=='..'&&!outputRef.startsWith(`..${sep}`)&&!isAbsolute(outputRef)?outputRef.split(sep).join('/'):null;
    const outputPath=localRef===null?null:task.recordPath(localRef);
    let outputBytes=null;
    if(localRef!==null){try{outputBytes=task.readRecordBytes(localRef);}catch(error){if(error.code!=='ENOENT')throw error;}}
    testRuns.push({path,raw,record,outputPath,outputBytes,readable:!declared||outputBytes!==null});
    continue;
   }
   {
    const providerRows=Array.isArray(record.provider_results)?record.provider_results:[],summary=providerRows.length?providerRows.map(p=>`${p.provider??p.id??'provider'}：${p.status??'状态未取得'}`).join('；'):`原始记录：${record.status??'状态未取得'}`;
    const o=node('review',`${record.phase_id??''} ${record.review_kind??'审查'} · ${basename(path)}`.trim(),path,'原始审查记录',{id:'review-'+hash(path).slice(0,16),summary});o.record_ref=path;o.status.text=record.status??'状态未取得';if(record.phase_id)o.context_phase='phase-'+record.phase_id;
   }
  }
  if(!count)node(kind,kind==='test'?'测试执行未取得':'审查记录未取得',metadata,`缺 ${dir} 可识别原件`,{missing:true});
 }
 // Same executed command = one traceable node: task identity + actual cwd + the
 // full argument sequence. Two real runs stay two results; an identical original
 // byte copy counts once. Failures, timeouts and cancels never count as pass.
 if(testRuns.length){
  const groups=new Map();
  const normalize=argv=>argv.join(' ');
  for(const run of testRuns){
   const command=normalize(run.record.argv),key=JSON.stringify([manifest.task_id,typeof run.record.cwd==='string'?resolve(run.record.cwd):'cwd未取得',command]);
   const group=groups.get(key)??{key,command,seen:new Set(),runs:[]};
   const original=hash(run.raw+'\0'+(run.outputBytes?run.outputBytes.toString('utf8'):''));
   if(!group.seen.has(original)){group.seen.add(original);group.runs.push(run);}
   groups.set(key,group);
  }
  for(const group of groups.values()){
   const runs=group.runs;
   const successful=runs.filter(run=>run.record.exit_code===0&&!run.record.timed_out&&!run.record.cancelled);
   const failed=runs.filter(run=>run.record.exit_code!==0||run.record.timed_out||run.record.cancelled);
   const unreadable=successful.filter(run=>!run.readable),passed=successful.length-unreadable.length;
   const exits=[...new Set(runs.map(run=>run.record.exit_code))],first=runs[0];
   const explain=`同命令 ${runs.length} 次真实执行：成功 ${passed} 次；失败 ${failed.length} 次${unreadable.length?`；${unreadable.length} 次成功但原输出不可回读，不计通过`:''}。按任务、实际工作目录与完整参数序列归并；重复引用同一原件只计一次；失败、超时与取消不计通过；普通未分类命令及不可回读的来源不计入通过数；逐次回执与输出见来源。`;
   const o=node('test',group.command,first.path,'原始执行回执',{id:'test-'+hash(group.key).slice(0,16),summary:explain});
   o.src=[source(first.path,`原始执行回执；${group.command}`)];
   const seenSources=new Set([first.path]);
   for(const run of runs.slice(1))if(!seenSources.has(run.path)){seenSources.add(run.path);o.src.push(source(run.path,'同命令另一次真实执行回执'));}
   for(const run of runs)if(run.outputPath&&run.outputBytes&&!seenSources.has(run.outputPath)){seenSources.add(run.outputPath);o.src.push(source(run.outputPath,'原始命令输出'));}
   Object.assign(o,{pass:passed,fail:failed.length,exit:exits.length===1?exits[0]:undefined,explain,command:group.command,record_ref:first.path});
   o.status={text:`同命令 ${runs.length} 次：通过 ${passed} · 失败 ${failed.length}${unreadable.length?` · 不可回读 ${unreadable.length}`:''}${exits.length===1?` · 退出 ${exits[0]}`:' · 退出不一致'}`,tone:failed.length?'fail':unreadable.length?'unk':passed?'ok':'unk'};
  }
 }
 const ring10=report.rings.find(r=>r.ring===10);const pr=node('pr',ring10?`提交 PR：${ring10.state??'未取得'}`:'缺：报告第 10 环',resolve(reportPath),'rings[ring=10]',{missing:!ring10,summary:ring10?'报告原件第10环':'缺第 10 环'});if(ring10)pr.status.text=ring10.state==='skipped'?'尚未产生；到 stage-close 后补':`报告：${ring10.state??'未取得'}`;
 const edges=[],sideEdges=[];
 const edge=(list,a,b)=>{if(a&&b&&a!==b&&!list.some(pair=>pair[0]===a&&pair[1]===b))list.push([a,b]);};
 const criterionIds=text=>{const found=ids(text,/AC-[A-Z]+-\d{3}/g);for(const m of (text??'').matchAll(/(AC-[A-Z]+-)(\d{3})\s*至\s*\1(\d{3})/g)){const first=Number(m[2]),last=Number(m[3]);if(last-first<100&&last>=first)for(let n=first;n<=last;n++)found.push(m[1]+String(n).padStart(3,'0'));}return [...new Set(found)];};
 // Requirement processing declarations and code acceptance are separate sourced facts.
 const handling=new Map();let handlingColumns=null;
 for(const [lineIndex,line]of (spec??'').split('\n').entries()){
  if(!/^\s*\|/.test(line)){handlingColumns=null;continue;}
  const row=cells(line),rawCells=line.trim().replace(/^\||\|$/g,'').split('|').map(value=>value.trim());
  if(['来源','落点','状态','结论来源ref','代码AC适用说明'].every(name=>row.includes(name))){handlingColumns=Object.fromEntries(row.map((name,index)=>[name,index]));continue;}
  if(!handlingColumns||row.every(value=>/^[-: ]+$/.test(value)))continue;
  const field=name=>row[handlingColumns[name]]??'',sourceNames=[];
  for(const match of field('来源').matchAll(/后建(?:索引)?\s*((?:R-\d{3}[a-z]*(?:\s*[、，,]\s*)?)+)/g))sourceNames.push(...ids(match[1],/R-\d{3}[a-z]*/g).map(id=>'后建索引 '+id));
  if(/^R-\d{3}[a-z]*(?:\s*[,、，/]\s*R-\d{3}[a-z]*)*\s*$/.test(field('来源')))sourceNames.push(...ids(field('来源'),/R-\d{3}[a-z]*/g));
  for(const req of objects.filter(value=>value.kind==='req'&&sourceNames.includes(value.source_id))){
   const refs=[...(rawCells[handlingColumns['结论来源ref']]??'').matchAll(/`([^`]+)`/g)].map(match=>match[1]).filter(ref=>/\.[A-Za-z][A-Za-z0-9]*(?:#[^\s]*)?$/.test(ref)),missing=[];
   for(const ref of refs){
    const fileRef=ref.split('#')[0];
    if(isAbsolute(fileRef)||fileRef.includes('\\')||fileRef.split('/').some(part=>!part||part==='.'||part==='..')){missing.push(ref);continue;}
    const path=fileRef.startsWith('quality/')?task.recordPath(fileRef):fileRef==='task.json'?metadata:join(material,fileRef);
    if(read(path,true)===null)missing.push(ref);else req.src.push(source(path,'需求处理声明来源；'+ref));
   }
   req.src.push(source(specPath,'line:'+(lineIndex+1)+'；'+req.source_id+' 处理声明与代码验收适用说明'));
   const record={state:field('状态'),reason:field('代码AC适用说明'),missing:!refs.length?['结论来源ref未取得']:missing};
   const records=handling.get(req.id)??[];records.push(record);handling.set(req.id,records);
   const landing=field('落点');if(!/依赖|相关|来源/.test(landing)){
    record.unsupportedAC=/AC-/.test(landing)&&(!/^AC-[A-Z]+-\d{3}(?:\s*至\s*AC-[A-Z]+-\d{3})?(?:\s*[、，,;/]\s*AC-[A-Z]+-\d{3}(?:\s*至\s*AC-[A-Z]+-\d{3})?)*$/.test(landing.trim())||[...landing.matchAll(/(AC-[A-Z]+-)(\d{3})\s*至\s*(AC-[A-Z]+-)(\d{3})/g)].some(match=>match[1]!==match[3]||Number(match[4])<Number(match[2])||Number(match[4])-Number(match[2])>=100));
    req.ac_ids=[...new Set([...(req.ac_ids??[]),...criterionIds(landing)])];req.declared_wp_ids=[...new Set([...(req.declared_wp_ids??[]),...explicitPackageIds(landing)])];
   }
  }
 }
 for(const req of objects.filter(value=>value.kind==='req')){
  const records=handling.get(req.id);if(!records)continue;
  const states=[...new Set(records.map(record=>record.state).filter(Boolean))],missing=records.flatMap(record=>record.missing);
  req.implementation={text:states.length===1?'材料记载：'+states[0]:states.length?'处理声明不一致：'+states.join(' / '):'处理声明未取得'};
  if(missing.length)req.implementation.text+=' · 结论来源未取得：'+missing.join('、');
  req.acceptance={text:'代码验收未取得',results:[],reason:[...new Set(records.map(record=>record.reason).filter(Boolean))].join('；')};
 }
 const requirementMapping=req=>{const owners=(req.declared_wp_ids??[]).map(id=>packages.find(wp=>wp.source_id===id));return {complete:owners.every(wp=>Array.isArray(wp?.ac_ids)&&wp.ac_ids.length>0)&&!(handling.get(req.id)??[]).some(record=>record.unsupportedAC),ids:[...new Set([...(req.ac_ids??[]),...owners.flatMap(wp=>wp?.ac_ids??[])])]};};
 const setRequirementAcceptance=(req,a,mapping)=>{
  const reason=req.acceptance?.reason??'',text=!mapping.complete?'验收归属未取得':mapping.ids.length?a.text:reason?(/不(?:直接)?适用代码AC|无本任务代码AC/.test(reason)?'代码验收不适用（来源说明）':'代码验收未取得'):a.text;
  req.acceptance={text,results:a.claims??[],...(reason?{reason}:{})};req.status={text:req.implementation?.text??(req.source==='原件未取得'||req.status.text==='缺'?'缺':'需求已记录 · '+text),tone:req.implementation?'unk':a.tone};
 };
 const wpMappings=sections(spec,3).filter(block=>/^\s*\|\s*WP\d+\b.*AC-[A-Z]+-\d{3}/m.test(block.body));
 for(const req of objects.filter(o=>o.kind==='req'))for(const wpId of req.declared_wp_ids??[]){const wp=packages.find(o=>o.source_id===wpId);if(wp)edge(edges,req.id,wp.id);else{req.status.text=req.status.text==='缺'?'缺':'归属未取得';req.unresolved_refs=[...(req.unresolved_refs??[]),wpId];}}
 for(const line of wpMappings.flatMap(block=>block.body.split('\n'))){if(!/^\s*\|\s*WP\d+\b/.test(line))continue;const row=cells(line),wp=packages.find(o=>o.source_id===/^WP\d+/.exec(row[0])?.[0]);if(!wp)continue;const acs=criterionIds(row[1]);wp.ac_ids=acs;wp.src.push(source(specPath,`${wp.source_id} → ${acs.join('、')} 显式映射`));for(const t of objects.filter(o=>o.kind==='task'&&o.ac_ids?.some(id=>acs.includes(id))))edge(edges,wp.id,t.id);for(const a of objects.filter(o=>o.kind==='acc'&&acs.includes(o.source_id))){a.owners=[...(a.owners??[]),wp.id];}}
 // A package reaches its acceptance and the tasks that declare that acceptance.
 for(const wp of packages.filter(candidate=>candidate.ac_ids?.length)){
  for(const ac of wp.ac_ids){
   for(const acc of objects.filter(o=>o.kind==='acc'&&o.source_id===ac)){acc.owners=[...new Set([...(acc.owners??[]),wp.id])];edge(edges,wp.id,acc.id);}
   for(const t of objects.filter(o=>o.kind==='task'&&o.ac_ids?.includes(ac)))edge(edges,wp.id,t.id);
  }
 }
 for(const o of objects.filter(o=>['goal','dec'].includes(o.kind)))for(const owner of o.owners??(o.owner?[o.owner]:[]))edge(sideEdges,o.id,owner);
 for(const line of (decision??'').split('\n')){if(!/^\s*\|\s*v1主文 R-\d{3}[a-z]*\b/.test(line))continue;const row=cells(line),alias=/R-\d{3}[a-z]*\b/.exec(row[0])?.[0],reqs=objects.filter(o=>o.kind==='req'&&o.aliases?.includes('v1主文 '+alias));for(const req of reqs){req.src.push(source(decisionPath,`v1主文 ${alias} → ${row.at(-1)} 来源对照`));const landing=row.at(-1),collection=declaresPackageSet(landing,packages.length)?packages.map(wp=>wp.source_id):[];for(const wpId of [...ids(landing,/WP\d+/g),...collection])edge(edges,req.id,packages.find(o=>o.source_id===wpId)?.id);}}
 for(const t of objects.filter(o=>o.kind==='task')){
  for(const o of objects.filter(o=>o.kind==='spec'&&t.fr_ids?.includes(o.source_id)))edge(edges,o.id,t.id);
  for(const o of objects.filter(o=>o.kind==='acc'&&t.ac_ids?.includes(o.source_id)))edge(edges,t.id,o.id);
 }
 for(const wp of packages)for(const research of objects.filter(o=>['ires','eres'].includes(o.kind)&&o.record_ref&&(wp.adopted_refs??[]).includes(relative(task.taskPath,o.record_ref).split(sep).join('/'))))edge(sideEdges,research.id,wp.id);
 for(const t of objects.filter(o=>o.kind==='task'))for(const test of objects.filter(o=>o.kind==='test'&&o.command&&t.gate_commands?.includes(o.command)))edge(edges,t.id,test.id);
 for(const risk of objects.filter(o=>o.kind==='risk'))risk.owners=[...packages.filter(wp=>(risk.related_wp_ids??[]).includes(wp.source_id)||risk.ac_ids?.some(id=>wp.ac_ids?.includes(id))).map(o=>o.id),...objects.filter(o=>o.kind==='task'&&risk.ac_ids?.some(id=>o.ac_ids?.includes(id))).map(o=>o.id)];
 // Existing declared originals supply claims, not a new mandatory Phase manifest protocol.
 const acceptanceFor=acIds=>{const claims=(acIds??[]).flatMap(ac=>acceptanceClaims.get(ac)??[]),covered=(acIds??[]).filter(ac=>acceptanceClaims.has(ac));if(!claims.length)return {text:'验收结论未记录',tone:'unk'};const conflict=(acIds??[]).some(ac=>new Set((acceptanceClaims.get(ac)??[]).map(c=>c.tier)).size>1);if(conflict)return {text:'验收记录不一致',tone:'fail',claims};if(covered.length===(acIds??[]).length&&claims.every(c=>c.tier==='pass'))return {text:'验收通过（原件）',tone:'ok',claims};return {text:'验收待完成（原件：'+[...new Set(claims.map(c=>c.tier))].join('、')+'）',tone:'unk',claims};};
 for(const t of objects.filter(o=>o.kind==='task'&&o.source_id&&o.status.text!=='缺')){
  const phase=objects.find(o=>o.id===t.phase),entry=phaseRecords.get(phase?.source_id),record=entry?.record;
  const diffs=record?.diffs;
  let commitClaims=[];
  if(Array.isArray(diffs))commitClaims=diffs.map(d=>d.reviewed_head??d.commit??d.head);
  else if(diffs!==undefined&&diffs!==null){
   if(typeof diffs!=='object')throw Error('Phase evidence diffs invalid: '+entry.path);
   if(Object.hasOwn(diffs,'reviewed_implementation_commit')){
    if(typeof diffs.reviewed_implementation_commit!=='string'||!/^[a-f0-9]{40}$/i.test(diffs.reviewed_implementation_commit))throw Error('Phase evidence diffs invalid: '+entry.path);
    commitClaims=[diffs.reviewed_implementation_commit];
   }else{
    // The ordinary execution checklist also records paths/numstat without any
    // reviewed commit claim. Read those facts; never promote them to delivery.
    const paths=diffs.paths,counts=diffs.numstat;
    if(!Array.isArray(paths)||!paths.length||!paths.every(p=>typeof p==='string'&&p.trim())||!(typeof counts==='string'&&counts.trim()||Array.isArray(counts)&&counts.length))throw Error('Phase evidence diffs invalid: '+entry.path);
   }
  }
  const commits=commitClaims.filter(committed),invalidCommit=commits.length!==commitClaims.length,taskClaim=!invalidCommit&&record?.task_ids?.includes(t.source_id)&&commits.length,phaseProof=phaseCommits.get(phase?.source_id),taskProof=taskCommitProofs.get(t.source_id),current=cursor?.task_id===t.source_id&&cursor?.phase_id===phase?.source_id;
  const text=invalidCommit?'提交声明无效（未核实）':taskClaim?'已交付（具名记录）':taskProof?'已提交（具名Task原件）':phaseProof?'已提交（Phase范围）':current?'当前游标（执行位置）':'实施结论未记录',acceptance=acceptanceFor(t.ac_ids);
  t.implementation={text,scope:invalidCommit?'position':taskClaim||taskProof?'Task':phaseProof?'Phase':'position',...(invalidCommit?{}:taskClaim?{commit:commits.at(-1)}:taskProof?{commit:taskProof.commit}:phaseProof?{commit:phaseProof.commit}:{})};t.acceptance={text:acceptance.text};t.status={text:text+' · '+acceptance.text,tone:invalidCommit?'fail':current?'accent':acceptance.tone};
  if(entry)t.src.push(source(entry.path,'已记录的实施/验收结论；不从测试exit推断'));if(phaseProof)t.src.push(source(phaseProof.path,'真实Phase交付提交；不代Task逐项验收'));if(taskProof)t.src.push(source(taskProof.path,'真实提交与具名Task实施路径逐字绑定；不代验收'));
 }
 for(const wp of packages){if(wp.status.text==='缺')continue;const a=acceptanceFor(wp.ac_ids);wp.status={text:(wp.planSummary?'方案已定':'工作包已记录')+' · '+a.text,tone:a.tone};for(const path of new Set((a.claims??[]).map(c=>c.path)))wp.src.push(source(path,'显式AC的既有验收结论'));}
 for(const req of objects.filter(o=>o.kind==='req')){const mapping=requirementMapping(req);setRequirementAcceptance(req,acceptanceFor(mapping.ids),mapping);}
 fingerprints.phase_statuses_sha256=hash(JSON.stringify(objects.filter(o=>['req','wp','task'].includes(o.kind)).map(o=>({id:o.id,status:o.status,implementation:o.implementation,acceptance:o.acceptance}))));
 const linked=new Set([...edges,...sideEdges].flat());for(const o of objects)if(!linked.has(o.id)&&!o.owners?.length&&!['req','wp','task','phase'].includes(o.kind))o.scope='task';
 const businessTitle=/^- \*\*功能名\*\*[:：]\s*(.+)$/m.exec(spec??'')?.[1]??/^#\s+(?:功能规格[:：]\s*)?(.+)$/m.exec(spec??'')?.[1]??manifest.task_id;
 const stageNames={'make-decision':'定方向','build-plan':'写计划','build-code':'写代码'},stageId=positionRow?.stage,stageLabel=stageId?(stageNames[stageId]??stageId)+(cursor?' · '+[cursor.phase_id,cursor.task_id].filter(Boolean).join(' / '):''):'当前位置未取得';
 const stages=Object.entries(stageNames).map(([id,name])=>({id,name:id+' · '+name,state:id===stageId?'now':'todo',label:id===stageId?'当前':id==='make-decision'&&decision?'已有决策材料':id==='build-plan'&&spec&&index?'已有计划材料':'阶段结论未记录',hint:id===stageId?(cursor?[cursor.phase_id,cursor.task_id].join(' / '):'当前记录阶段：'+name+(id==='build-code'?'；Phase / Task 位置未记录':'')):'材料存在不代阶段完成'}));
 // Preserve ordinary P5 projections when no terminal original was supplied.
 // Only the public runtime derives quality; this adapter maps its DTO to view text.
 let stageStatus=null;
 // P3/T001: an existing page with a stage context reads the same public status
 // the route readers use. No stage context keeps the old P5 projection with no new call.
 const terminalRefPresent=rows.some(row=>row.stage==='build-code'&&row.terminal_assessment_ref);
 // OCR-T-09: the page's own stage selects the current status call; the old
 // build-code terminal read is only a compatibility read when the page has moved on.
 const pageStage=typeof positionRow?.stage==='string'&&positionRow.stage?positionRow.stage:(terminalRefPresent?'build-code':null);
 let terminalStageLabel=false;
 if(pageStage){
  let current=null,statusError=null;
  try{current=await stageRuntimeCliMain(['status','--action=begin',`--stage=${pageStage}`,`--project=${manifest.project_name}`,`--task=${manifest.task_id}`,`--task-path=${task.taskPath}`],{cwd:root});}
  catch(error){statusError=error;}
  // OCR-032-15: a historical terminal reference must not turn a status read
  // failure into a broken page; degrade to a named STATUS_UNAVAILABLE gap so
  // the old P5 fallback stays readable.
  const terminalMode=terminalRefPresent&&pageStage==='build-code'&&!statusError;
  let oldLabel=null,oldTone=null,oldSources=[],oldGaps=[],oldClosed=false,compat=null;
  if(terminalMode){
   if(current.task_id!==manifest.task_id||current.stage!=='build-code')throw Error('public status task/stage differs from page identity');
   const q=current.quality_status,assessment=current.quality?.terminal_assessment;
   if(!['pass','unknown','incomplete','unavailable'].includes(q))throw Error('public status quality is unavailable or invalid');
   oldClosed=q==='pass'&&current.quality?.terminal_assessment_ref;
   terminalStageLabel=true;
   oldLabel=oldClosed?'最终复验通过':q==='unavailable'?'最终复验不可用':'最终复验有缺口';
   oldTone=oldClosed?'ok':'unk';
   oldSources=portableSourceList(assessment?.evidence_refs??[],[task.taskPath,root]);
   oldGaps=assessment?.gaps??[];
  }else{
   if(terminalRefPresent&&!statusError){
    try{compat=await stageRuntimeCliMain(['status','--action=begin','--stage=build-code',`--project=${manifest.project_name}`,`--task=${manifest.task_id}`,`--task-path=${task.taskPath}`],{cwd:root});}
    catch(error){compat=null;}
   }
   if(current&&(current.task_id!==manifest.task_id||current.stage!==pageStage)){
    // Non-terminal identity mismatch is a named gap, not a broken old page.
    statusError=new Error('public status task/stage differs from page identity');
    current=null;
   }
  }
  const compatQuality=terminalMode?null:compat?.quality;
  const compatQ=terminalMode?null:compat?.quality_status;
  const compatLabel=compatQ==='pass'&&compatQuality?.terminal_assessment_ref?'最终复验通过':compatQ==='unavailable'?'最终复验不可用':['incomplete','unknown'].includes(compatQ)?'最终复验有缺口':null;
  const legacyQuality=terminalMode?current?.quality:(compat?.quality??current?.quality);
  const legacyStatus=terminalMode?current?.quality_status??null:(compat?.quality_status??current?.quality_status??null);
  const legacy={label:terminalMode?oldLabel:compatLabel,quality_status:legacyStatus,quality:legacyQuality??null,task_id:manifest.task_id,stage_context:pageStage,status_error:statusError?String(statusError.message??statusError):null};
  const pageRefNormalizer=makePageRefNormalizer([task.taskPath,root]);
  const routeView=sanitizeRouteViewRefs(routeStatusView(current?.current_close,legacy,{sourceRef:pageRefNormalizer}),[task.taskPath,root]);
  stageStatus={
   ...routeView,
   task_id:current?.task_id??manifest.task_id,
   stage:current?.stage??pageStage,
   work_status:current?.work_status??'unknown',
   quality_status:current?.quality_status??'unavailable',
   quality:current?.quality??{},
   label:terminalMode?oldLabel:routeView.route_label,
   tone:terminalMode?oldTone:routeView.route_tone,
   sources:terminalMode?oldSources:portableSourceList(routeView.quality_summary?.terminal_assessment?.evidence_refs??[],[task.taskPath,root]),
   gaps:terminalMode?oldGaps:routeView.gaps,
  };
  if(!terminalMode&&compat){
   const compatAssessment=compat.quality?.terminal_assessment;
   stageStatus.history.legacy_gaps=Array.isArray(compatAssessment?.gaps)?compatAssessment.gaps:[];
   stageStatus.history.legacy_sources=portableSourceList(Array.isArray(compatAssessment?.evidence_refs)?compatAssessment.evidence_refs:[],[task.taskPath,root]);
  }
  if(terminalMode){
   stageStatus.history.legacy_gaps=oldGaps;
   stageStatus.history.legacy_sources=oldSources;
   const assessment=current.quality?.terminal_assessment;
   const currentComplete=routeView.route_label==='完成';
   const build=stages.find(stage=>stage.id==='build-code');build.state=currentComplete?'done':'now';build.label=routeView.route_label||oldLabel;build.hint=[cursor?.phase_id,cursor?.task_id].filter(Boolean).join(' / ');
   for(const stage of stages)if(stage.id!=='build-code'&&stage.state==='now')stage.state='todo';
   // Explicit AC relations consume the already verified runtime DTO. Stage
   // aggregates never fill an object's missing or foreign AC association.
   const acs=new Map((assessment?.acceptance??[]).map(value=>[value.id,value]));
   function acceptanceView(declared){
    if(!Array.isArray(declared)||declared.length===0)return {text:'未关联验收',tone:'unk',claims:[]};
    const claims=declared.map(id=>acs.get(id));
    if(claims.some(value=>!value))return {text:'关联验收不在当前分母',tone:'unk',claims:claims.filter(Boolean)};
    const passed=claims.filter(value=>value.result==='pass').length;
    return {text:passed===claims.length?'验收已通过':claims.some(value=>value.result==='fail')?'验收未通过':passed?'部分通过 · 仍有缺口':'验收未完成',tone:passed===claims.length?'ok':claims.some(value=>value.result==='fail')?'fail':'unk',claims};
   }
   for(const t of objects.filter(o=>o.kind==='task'&&o.status.text!=='缺')){const a=acceptanceView(t.ac_ids);t.acceptance={text:a.text,results:a.claims};t.status={text:t.implementation.text+' · '+a.text,tone:a.tone};}
   for(const wp of packages.filter(wp=>wp.status.text!=='缺')){const a=acceptanceView(wp.ac_ids);wp.acceptance={text:a.text,results:a.claims};wp.status={text:(wp.planSummary?'方案已定':'工作包已记录')+' · '+a.text,tone:a.tone};}
   for(const req of objects.filter(o=>o.kind==='req'&&o.status.text!=='缺')){
    const mapping=requirementMapping(req);setRequirementAcceptance(req,acceptanceView(mapping.ids),mapping);
   }
   for(const o of objects.filter(o=>o.kind==='acc')){const claim=acs.get(o.source_id);if(claim)o.status={text:claim.result==='pass'?'验收已通过':claim.result==='fail'?'验收未通过':'验收未完成',tone:claim.result==='pass'?'ok':claim.result==='fail'?'fail':'unk'};}
   for(const o of objects.filter(o=>['req','wp','task'].includes(o.kind)))for(const claim of o.acceptance?.results??[])for(const ref of claim.refs??[])o.src.push(source(join(task.taskPath,ref.ref),'public status 已核AC原件 '+claim.id));
   fingerprints.terminal_status_sha256=hash(JSON.stringify(stageStatus));
  }
 }
 const pageData={task:businessTitle,generatedAt:new Date().toISOString(),taskIdentity:`${manifest.project_name}/${manifest.task_id}`,stageLabel:stageStatus&&terminalStageLabel?stageStatus.stage+' · '+stageNames[stageStatus.stage]:stageLabel,...(stageStatus?{stageStatus}:{}),...(packageReconciliation?{packageReconciliation}:{}),sourceDir:material,stages,currentObjectId:objects.find(o=>o.kind==='task'&&o.source_id===cursor?.task_id)?.id??null,initialSelection:objects.find(o=>o.kind==='task'&&o.source_id===cursor?.task_id)?.id??'progress',hasPhase:objects.some(o=>o.kind==='phase'),objects,edges,sideEdges,phaseTasks,progress:{reqIds:objects.filter(o=>o.kind==='req').map(o=>o.id),unlinkedTaskIds:objects.filter(o=>o.kind==='task'&&!o.phase).map(o=>o.id)},changedChips:[],initialChanged:[]};
 return {pageData,report,decisionLogPath:decisionPath,decisionMissing:decision===null,workspaceRoot:root,taskIdentity:task.identity,sourceFingerprint:fingerprints,factsProvenance:{ref:factsPath,sha256:factsHash},excludedCommandRefs,gaps:objects.filter(o=>o.status.text==='缺').map(o=>({kind:o.kind,reason:o.summary||o.title})),factsRows:rows.length,contractFacts:contract.facts,contractErrors:contract.errors};
}
export async function main(argv=process.argv.slice(2)){if(argv.length!==4||argv[0]!=='--task-path'||argv[2]!=='--report')throw Error('usage: --task-path <absolute root> --report <report>');return buildPageData({taskPath:argv[1],reportPath:argv[3]});}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.message);process.exitCode=1;});
