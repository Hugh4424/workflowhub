#!/usr/bin/env node
import { WORKFLOW_STAGES } from '../../runtime/stage/stage-registry.mjs';
// Step-gate judgment plus report over the existing final-chain evidence producer.
// Runtime-facing exports and failure semantics: specs/api/contract.md#checker-与-runtime-的共享事实 (single source; do not copy).
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync, openSync, readSync, closeSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative, isAbsolute, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runFinalChainCheck, EVIDENCE_KINDS } from '../../runtime/task/final-chain-runner.mjs';
import { openTask } from '../../runtime/task/task-handle.mjs';
import { readTaskFacts } from '../../runtime/task/task-store.mjs';
import { execFileSync } from 'node:child_process';
import { phaseFilesFromIndex } from '../../runtime/task/material-workspace.mjs';
import { phaseTaskCards } from '../../runtime/stage/stage-content-contracts.mjs';
import { evaluateStageCost } from '../../runtime/task/stage-cost.mjs';
// P29 — 需求发现闸的内容判据：纯判断在内层，本文件只做启用日开关与接线。
import {
  intentConfirmationGapsFromModel,
  requirementsGateEvidence as requirementsGateEvidenceFromReader,
  requirementsGateContentGaps,
} from '../../runtime/stage/requirements-gate-evidence.mjs';
// 档位裁剪的读法只有一份：小改动档不要求固定覆盖核对件，其余档位照旧。
import { levelFromSection } from '../../src/requirements-gate/domain/requirements-gate-rule.mjs';
// P30 — 方案调研出口的启用日分档：读取器只读配置与 task.json，不写任何文件。
import { solutionResearchProtocol, solutionResearchQualityGaps } from '../../runtime/stage/solution-research-evidence.mjs';
// P30 — 标签与 ref 的解析只有一份（纯判断模块导出），CLI 与读取器不再各写一条正则。
import { parseSolutionResearchFields, solutionResearchRefValue } from '../../src/solution-research/domain/solution-research-rule.mjs';
// P24 — 规划路线第 2–5 步的四道真门：纯判断在内层，本文件只做步投影与读回。
import {
  judgePlanningDeclaredEvidence,
  judgePlanningSteps,
  planningStep2Legacy,
  PLANNING_GATE_KINDS,
  resolveDeclaredPlanningBatch,
} from '../../runtime/stage/planning-evidence.mjs';
// P32 — 旧改记录的两条真判据：纯判断在内层，本文件只做读件与接线。
import {
  impactListGaps,
  legacyAnswerGaps,
  legacyChoiceFace,
  legacyChoiceFields,
  legacyQuestionBinding,
  legacyQuestionGaps,
} from '../../src/decision-chain/domain/legacy-choice-rule.mjs';

// Step definitions belong to the installed workflowhub package, never to the
// project being checked. Walk up from this file so nested install layouts also
// work; the historical two-levels-up layout stays as the last resort.
function installedWorkflowRoot(start) {
  for (let current = resolve(start); ; current = dirname(current)) {
    if (existsSync(join(current, 'workflows'))) return current;
    if (dirname(current) === current) return resolve(start, '../..');
  }
}
const repository = installedWorkflowRoot(dirname(fileURLToPath(import.meta.url)));
const stages = WORKFLOW_STAGES;
const MAPPING_HEADING = /旧编号对照|编号对照/;
// Package headings are written as WPn in archived material and as Chinese
// numbering (工作包 N / ①-⑳ / 一-十, optionally in full-width brackets) now.
// Only the heading form expands here; module counts and gap rules stay put.
const PACKAGE_NUMBER_SOURCE = '(?:[0-9]+|[①-⑳]|[一二三四五六七八九十])';
const PACKAGE_HEADING = new RegExp(`^(?:#{1,6}\\s+|\\*\\*)(?:WP-?(\\d+)\\s*[—–-]|工作包\\s*(?:[（(]\\s*(${PACKAGE_NUMBER_SOURCE})\\s*[）)]|(${PACKAGE_NUMBER_SOURCE}))\\s*(?:[—–\\-:：]|$)|包\\s*(${PACKAGE_NUMBER_SOURCE})\\s*(?:[—–\\-:：]|$))`);
const CIRCLED_PACKAGE_NUMBERS = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const CHINESE_PACKAGE_NUMBERS = Object.freeze({ 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 });
const packageNumber = token => {
  if (/^[0-9]+$/.test(token)) return String(Number(token));
  const circled = CIRCLED_PACKAGE_NUMBERS.indexOf(token);
  if (circled >= 0) return String(circled + 1);
  return CHINESE_PACKAGE_NUMBERS[token] ? String(CHINESE_PACKAGE_NUMBERS[token]) : null;
};
function legacyIdMappings(markdown) {
  const mappings = new Map();
  let inSection = false, level = 0, fence = false;
  const labelSource = /^(?:决定|工作包|变更|用户答复|任务|需求|验收|未决|风险)\s*\d+$/;
  const legacySource = /^(?:ADR-\d+|D-\d+|U-\d+|WP-?\d+|T\d{3,}|R-\d{3}[a-z]*|AC-[A-Z0-9-]+|OI-\d+|RISK-\d+|OPEN-\d+|UC-\d+)$/;
  for (const line of String(markdown ?? "").split("\n")) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      if (inSection && heading[1].length <= level) inSection = false;
      if (!inSection && MAPPING_HEADING.test(heading[2])) { inSection = true; level = heading[1].length; }
      continue;
    }
    if (!inSection) continue;
    let label = null, legacy = null;
    if (/^\s*\|/.test(line)) {
      const row = line.trim().replace(/^\||\|$/g, "").split("|").map(value => value.replace(/\*\*|`/g, "").trim());
      label = row.find(value => labelSource.test(value)) ?? null;
      legacy = row.find(value => legacySource.test(value)) ?? null;
    }
    if (!label || !legacy) {
      const l = /(?:决定|工作包|变更|用户答复|任务|需求|验收|未决|风险)\s*(\d+)/.exec(line);
      const g = /(?:ADR-\d+|D-\d+|U-\d+|WP-?\d+|T\d{3,}|R-\d{3}[a-z]*|AC-[A-Z0-9-]+|OI-\d+|RISK-\d+|OPEN-\d+|UC-\d+)/.exec(line);
      if (l && g) { label = l[0].replace(/\s+/g, " "); legacy = g[0]; }
    }
    if (label && legacy) mappings.set(label.replace(/\s+/g, " "), legacy);
  }
  return mappings;
}
// The evidence producer reads step definitions from the installed workflowhub
// package, or from the explicit --repo-root this checker passes through. When
// that root has no workflows/<stage> it cannot define any step, so an empty
// judgement means "definition unreadable", not "not done".
export function producerDefinitionError(limits, name) {
  const prefix = `workflows/${name}/steps.json: `;
  const limit = (Array.isArray(limits) ? limits : []).find(value => typeof value === 'string' && value.startsWith(prefix));
  return limit ? limit.slice(prefix.length) : null;
}

// P7/T016: the step declaration gate has exactly one machine projection.
// `pass_set` is the frozen set of judgments that may leave `blocking` empty;
// everything else — 未留痕 / 未判定 / 未收敛 / 待重做 / 映射未配置 / 不适用 /
// definition-unavailable / empty scope / a closeout without its stage receipt —
// is named in `blocking` and makes `exit_code` 1. Exit 0 therefore only means
// "nothing in scope is unattested"; it never means the stage is complete, and a
// whole not-applicable stage has no zero exit at all (the human decides).
export const STEP_GATE_PASS_SET = Object.freeze(['已完成', '已留痕']);
export const STEP_GATE_CLOSEOUT = 'closeout';

function materialDigest(materialRoot) {
  const hash = createHash('sha256');
  for (const file of ['decision-log.md', 'spec.md', 'phases/index.md']) {
    hash.update(`${file}\0`);
    let bytes = null;
    try { bytes = readFileSync(resolve(materialRoot, file)); } catch { bytes = null; }
    hash.update(bytes ? createHash('sha256').update(bytes).digest('hex') : 'absent');
    hash.update('\0');
  }
  return hash.digest('hex');
}

function currentHead(materialRoot) {
  try { return execFileSync('git', ['-C', materialRoot, 'rev-parse', '--verify', 'HEAD^{commit}'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return null; }
}

// A closeout receipt is the existing command capture of one whole-stage run
// (`quality/tests/<id>-stage-gate.json` + its `.output`). It is readable, its
// argv carries no `--step`, and the report it captured is itself a stage-level
// `step_gate` bound to the same head and material bytes. Anything else is named.
function sameRealPath(left, right) {
  try { return realpathSync(resolve(left)) === realpathSync(resolve(right)); } catch { return false; }
}

function stageGateRefGap(ref, { stage, materialRoot, taskPath, head, material_sha256 }) {
  if (!ref) return { reason: 'missing-stage-gate', detail: 'closeout 步缺本阶段无 --step 的 step_gate 回执；用 --stage-gate-ref=<capture.json> 传入（既有 capture 写法，不新增账本）' };
  const readJson = path => {
    const source = taskRelativeBytes(taskPath, path);
    if (!source.ref.startsWith('quality/tests/')) throw Error('回执及原输出必须是本任务命令捕获原件');
    return JSON.parse(source.bytes.toString('utf8'));
  };
  let receipt;
  try { receipt = readJson(ref); }
  catch (error) { return { reason: 'stage-gate-unreadable', detail: `stage_gate_ref 不可读：${ref}（${error.code ?? error.message}）` }; }
  const argv = Array.isArray(receipt?.argv) && receipt.argv.every(value => typeof value === 'string') ? receipt.argv : [];
  if (argv.some(value => value === '--step' || value.startsWith('--step='))) {
    return { reason: 'stage-gate-stepped', detail: `stage_gate_ref 的 argv 含 --step：${ref}；只收无 --step 的全阶段回执` };
  }
  const option = flag => {
    const arg = argv.find(value => value === flag || value.startsWith(flag + '='));
    return arg === flag ? argv[argv.indexOf(arg) + 1] : arg?.slice(flag.length + 1);
  };
  if (receipt.exit_code !== 0 || receipt.error || receipt.timed_out || receipt.cancelled || receipt.signal
      || !/^node(?:\.exe)?$/.test(basename(argv[0] ?? '')) || basename(argv[1] ?? '') !== 'check-stage-steps.mjs'
      || !argv.includes('--json') || argv.includes('--card')
      || option('--stage') !== stage || !option('--task-path') || !option('--material-root')
      || !sameRealPath(option('--task-path'), taskPath) || !sameRealPath(option('--material-root'), materialRoot)) {
    return { reason: 'stage-gate-identity', detail: '回执须绑定本任务、本材料根、本阶段成功的全阶段检查命令' };
  }
  if (typeof receipt?.output_ref !== 'string') return { reason: 'stage-gate-output-missing', detail: `stage_gate_ref 缺 output_ref：${ref}` };
  let captured;
  try { captured = readJson(receipt.output_ref); }
  catch (error) { return { reason: 'stage-gate-output-missing', detail: `stage_gate_ref 的原输出不可读：${receipt.output_ref}（${error.code ?? error.message}）` }; }
  const gate = captured?.step_gate;
  if (!gate || typeof gate !== 'object' || Array.isArray(gate)) {
    return { reason: 'missing-step-gate', detail: `stage_gate_ref 的捕获里没有 step_gate 字段：${receipt.output_ref}` };
  }
  if (gate.stage_level_judged !== true || gate.scope?.length !== 1 || gate.scope[0] !== stage) return { reason: 'stage-gate-stepped', detail: 'stage_gate_ref 的捕获本身只判了部分步骤' };
  if (!head || gate.head !== head) {
    return { reason: 'stage-gate-stale', detail: `stage_gate_ref 的 head ${gate.head} 与当前 ${head} 不一致` };
  }
  if (!material_sha256 || gate.material_sha256 !== material_sha256) {
    return { reason: 'stage-gate-stale', detail: 'stage_gate_ref 的材料摘要与当前材料不一致' };
  }
  if (gate.exit_code !== 0) return { reason: 'stage-gate-failed', detail: `stage_gate_ref 捕获的 step_gate.exit_code=${gate.exit_code}` };
  return null;
}

function buildStepGate({ reports = [], selectedStep, producingStageReport = false, stageGateRef = null, materialRoot, taskPath, cost = null }) {
  const pass = new Set(STEP_GATE_PASS_SET);
  const blocking = [], not_applicable = [], not_applicable_stage = [], definition_unavailable = [], empty_scope = [];
  const inScope = [];
  const by_judgment = {}, by_state = {};
  let steps = 0;
  const head = currentHead(materialRoot);
  const material_sha256 = materialRoot ? materialDigest(materialRoot) : null;
  // The closeout step also needs this stage's whole-stage receipt. A receipt that
  // is absent, stepped, unreadable, stale or itself missing `step_gate` turns the
  // closeout judgment into 未留痕 instead of letting the step pass on its own word.
  const closeout = reports.flatMap(report => (report.steps ?? [])
    .filter(step => step.step_slug === STEP_GATE_CLOSEOUT)
    .map(step => ({ stage: report.stage, step })))[0] ?? null;
  // The stage report is the source of the receipt. It judges all original
  // evidence (including closeout), but cannot consume its own future capture.
  // A closeout step/card must also consume that independent, current capture.
  const gateRef = closeout && (!producingStageReport || stageGateRef)
    ? stageGateRefGap(stageGateRef, { stage: closeout.stage, materialRoot, taskPath, head, material_sha256 }) : null;
  for (const report of reports) {
    if (report.definition === 'unavailable') {
      definition_unavailable.push({ stage: report.stage, source: report.source, definition_error: report.definition_error ?? null });
      blocking.push({
        stage: report.stage, step_id: null, step_slug: null, judgment: '未判定', state: 'unavailable',
        kind: 'definition-unavailable', reason: report.definition_error ?? '读不到步骤定义；步骤是否完成未判定',
      });
    }
    for (const step of report.steps ?? []) {
      steps += 1;
      if (!inScope.includes(step.step_id)) inScope.push(step.step_id);
      let judgment = step.judgment, state = step.state, reason = step.gap ?? '';
      if (gateRef && closeout && step.step_slug === STEP_GATE_CLOSEOUT && report.stage === closeout.stage) {
        judgment = '未留痕';
        state = 'incomplete';
        reason = `${gateRef.detail}；收口不能只凭自己的留痕`;
      }
      by_judgment[judgment] = (by_judgment[judgment] ?? 0) + 1;
      by_state[state] = (by_state[state] ?? 0) + 1;
      if (judgment === '不适用') not_applicable.push({ stage: report.stage, step_id: step.step_id, step_slug: step.step_slug });
      if (!pass.has(judgment)) {
        blocking.push({
          stage: report.stage, step_id: step.step_id, step_slug: step.step_slug,
          judgment, state, kind: 'step', reason,
          ...(judgment === '不适用' ? { not_applicable: true } : {}),
          ...(gateRef && step.step_slug === STEP_GATE_CLOSEOUT ? { gate_ref_reason: gateRef.reason } : {}),
        });
      }
    }
    const rows = report.steps ?? [];
    if (rows.length && rows.every(step => step.state === 'not_applicable')) {
      not_applicable_stage.push({ stage: report.stage, steps: rows.length });
    }
  }
  if (steps === 0) {
    empty_scope.push({ reason: 'no-scope', detail: '范围内没有任何阶段或步骤；空报告不是通过' });
    blocking.push({ stage: null, step_id: null, step_slug: null, judgment: '未判定', state: 'unavailable', kind: 'empty-scope', reason: '范围内没有任何阶段或步骤' });
  }
  // A whole not-applicable stage is a named state with a blocking exit: it is not
  // "traced", and no decision ref changes the exit code (only the wording).
  for (const entry of not_applicable_stage) {
    blocking.push({ stage: entry.stage, step_id: null, step_slug: null, judgment: '不适用', state: 'not_applicable', kind: 'not-applicable-stage', reason: `${entry.stage} 全阶段不适用：全 N/A 不是全部留痕，退非零，由人决定该 Phase 是否算完成` });
  }
  return Object.freeze({
    scope: reports.map(report => report.stage),
    in_scope: Object.freeze([...inScope].sort((left, right) => left - right)),
    pass_set: STEP_GATE_PASS_SET,
    blocking: Object.freeze(blocking),
    definition_unavailable: Object.freeze(definition_unavailable),
    not_applicable: Object.freeze(not_applicable),
    not_applicable_stage: Object.freeze(not_applicable_stage),
    empty_scope: Object.freeze(empty_scope),
    counts: Object.freeze({ total: steps, by_judgment: Object.freeze(by_judgment), by_state: Object.freeze(by_state) }),
    stage_level_judged: selectedStep === undefined,
    stage_gate_ref: closeout ? Object.freeze({
      ref: stageGateRef ?? null,
      verified: Boolean(stageGateRef) && !gateRef,
      ...(gateRef ? { reason: gateRef.reason, detail: gateRef.detail } : {}),
    }) : null,
    head,
    material_sha256,
    cost,
    exit_code: blocking.length ? 1 : 0,
  });
}
// Steps now declare the original artifact they leave behind (decision-log
// section, task original, review record, handoff, ...) instead of the never
// written facts row. A declaration turns green only when that original is
// readable and non-empty; a self-description alone leaves the step red.
const FACTS_EVIDENCE = value => value === 'facts.jsonl' || value === './facts.jsonl';
const inside = (root, path) => {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
};
// One heading exactly (fenced examples are ignored) and a non-empty body.
function sectionAfterHeading(raw, anchor) {
  const lines = String(raw ?? '').split(/\r?\n/);
  let fence = null, found = null;
  for (let index = 0; index < lines.length; index += 1) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(lines[index]);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[index]);
    if (!heading) continue;
    const title = heading[2].replace(/\s+#+$/, '').trim();
    const suffix = title === anchor ? '' : title.startsWith(anchor) ? title.slice(anchor.length) : null;
    if (suffix === null || (suffix !== '' && !/^[：:—–\-？?，,（(\s]/.test(suffix))) continue;
    if (/历史|旧方向|归档/.test(suffix)) continue;
    if (found) return null;
    found = { index, level: heading[1].length };
  }
  if (!found) return null;
  let end = found.index + 1;
  while (end < lines.length && !new RegExp(`^#{1,${found.level}}\\s`).test(lines[end])) end += 1;
  return lines.slice(found.index + 1, end).join('\n').trim() || null;
}
// A declaration's kind is a real dispatch, not a label. The vocabulary is owned
// by the runtime producer (`runtime/task/final-chain-runner.mjs`) and imported
// here, so the two readers cannot drift.
const DECLARED_EVIDENCE_KINDS = new Set(EVIDENCE_KINDS);
// The authenticated command capture is the only shape a `test`/`command_receipt`
// may take: argv, cwd, exit and the captured output original. A review JSON that
// only renames its declared kind is not a command receipt.
function commandReceiptGap(body, { taskPath, taskId, source, stepSlug } = {}) {
  const fail = detail => `kind=test/command_receipt 需已认证命令捕获（argv/cwd/exit/output）：${detail}`;
  let record;
  try { record = JSON.parse(body); } catch { return fail('原件不是可解析的命令捕获 JSON'); }
  if (!record || typeof record !== 'object' || Array.isArray(record)) return fail('原件不是命令捕获记录');
  if (!Array.isArray(record.argv) || !record.argv.length || record.argv.some(value => typeof value !== 'string')) return fail('缺完整 argv');
  if (typeof record.cwd !== 'string' || !record.cwd.trim()) return fail('缺 cwd');
  if (!Number.isInteger(record.exit_code)) return fail('缺 exit_code');
  if (record.exit_code !== 0) return fail(`exit_code=${record.exit_code}；非零、超时、取消或截断不得冒通过`);
  if (typeof record.output_ref !== 'string' || !record.output_ref.trim()) return fail('缺 output_ref（不接受内联输出）');
  const started = Date.parse(record.started_at), ended = Date.parse(record.ended_at);
  if (!Number.isFinite(started) || !Number.isFinite(ended) || ended < started) return fail('缺可读的执行区间');
  // Identity: the receipt must belong to this task and this step, not just look
  // like a capture.
  if (typeof record.task_id === 'string' && taskId && record.task_id !== taskId) return fail(`收据属于另一任务：${record.task_id}`);
  if (typeof record.stage === 'string' && source && !source.endsWith(`${record.stage}/steps.json`)) return fail(`收据阶段 ${record.stage} 不是当前步骤表`);
  if (typeof record.step_slug === 'string' && stepSlug && record.step_slug !== stepSlug) return fail(`收据步骤 ${record.step_slug} 不是当前步骤`);
  const argv = record.argv.join(' ');
  const stageFlag = /--stage=([^\s]+)/.exec(argv)?.[1];
  const stepFlag = /--step=([^\s]+)/.exec(argv)?.[1];
  if (stageFlag && source && !source.includes(`/${stageFlag}/`)) return fail(`argv --stage=${stageFlag} 不是当前阶段`);
  if (stepFlag && !/^\d+$/.test(stepFlag)) return fail(`argv --step=${stepFlag} 不是步骤号`);
  // The captured output original must be readable, inside the task root, non-empty.
  if (typeof taskPath !== 'string' || !taskPath) return fail('缺任务根，无法回读 output_ref');
  const outRef = record.output_ref.trim();
  // The capture wrapper keeps `output_ref` absolute inside the task root; both
  // forms are read as the same in-root original, and traversal stays rejected.
  const outParts = outRef.split('/').slice(isAbsolute(outRef) ? 1 : 0);
  if (!outRef || outParts.some(part => !part || part === '..' || part === '.')) return fail('output_ref 越界或为空');
  try {
    const root = realpathSync(taskPath), outPath = realpathSync(resolve(taskPath, outRef)), rel = relative(root, outPath);
    if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) return fail('output_ref 越出任务根');
    if (!readFileSync(outPath).length) return fail('output_ref 原件为空');
  } catch (error) { return fail(`output_ref 原件不可读：${error.message}`); }
  return null;
}
function reviewRecordGap(body, { taskId } = {}) {
  const fail = detail => `kind=review 需现行 review 记录（stage 与 status/outcome 可读）：${detail}`;
  let record;
  try { record = JSON.parse(body); } catch { return fail('原件不是 review JSON'); }
  if (!record || typeof record !== 'object' || Array.isArray(record)) return fail('原件不是 review 对象');
  if (Array.isArray(record.argv) || 'exit_code' in record) return fail('命令捕获不能代替 review 记录');
  if (typeof record.stage !== 'string' || !record.stage.trim()) return fail('缺 stage');
  if (!(typeof record.status === 'string' && record.status.trim()) && !(typeof record.outcome === 'string' && record.outcome.trim())) return fail('缺 status/outcome');
  // Identity and the canonical result pointer are part of the review contract; a
  // bare stage+status pair is not a review record.
  if (typeof record.task_id !== 'string' || !record.task_id.trim()) return fail('缺 task_id');
  if (taskId && record.task_id !== taskId) return fail(`review 属于另一任务：${record.task_id}`);
  const resultRef = record.result_ref ?? record.review_result_ref ?? record.material_id ?? null;
  if (typeof resultRef !== 'string' || !resultRef.trim()) return fail('缺 result_ref/review_result_ref');
  return null;
}
// P32 — the impact list and the answer live in different roots on purpose
// (`decision-log.md` is material-root; `quality/…` is task-root). The list ref is
// read through `readDeclaredEvidence` so the existing symlink/escape/directory/
// empty rejections still decide readability; only the validated bytes are read
// here, and the comparator itself never writes.
const LEGACY_IMPACT_DIR = 'quality/evidence/research/';
function legacyImpactOriginal(ref, taskPath) {
  if (typeof ref !== 'string' || !ref.trim()) return { present: false, reason: '题面缺清单 ref' };
  // 清单是整份文件，题面里带 `#锚` 也只读整份：按锚切节会把「有锚但无该节」误报成清单缺失。
  const at = ref.indexOf('#');
  const file = (at >= 0 ? ref.slice(0, at) : ref).trim();
  if (!file) return { present: false, reason: '题面缺清单 ref' };
  const checked = readDeclaredEvidence({ kind: 'material', uri_or_path: file },
    { taskPath, materialRoot: taskPath, namedOnly: true });
  if (checked.present !== true) return { present: false, reason: checked.reason };
  try {
    return { present: true, ref: checked.ref, text: readFileSync(resolve(taskPath, checked.ref), 'utf8') };
  } catch (error) { return { present: false, reason: `清单不可读：${error.message}` }; }
}
const legacySha = text => createHash('sha256').update(text).digest('hex');
// One dispatch face, two steps: step 3 emits the list and the question, step 4
// consumes the answer. Zero signal passes by design (a machine cannot tell
// "new feature" from "skipped legacy change"); a legacy declaration with no
// record at all is the one case that must stay red.
function legacyChoiceGap(body, { taskId, taskPath, stepSlug } = {}) {
  if (typeof taskPath !== 'string' || !taskPath) return 'kind=legacy_choice 缺任务根，读不到影响清单与原答';
  const fields = legacyChoiceFields(body);
  const canonical = typeof taskId === 'string' && taskId ? `${LEGACY_IMPACT_DIR}${taskId}-legacy-impact.md` : null;
  const canonicalRead = canonical ? legacyImpactOriginal(canonical, taskPath) : { present: false };
  const signaled = fields.hasQuestionSignal || fields.hasShaRefSignal || canonicalRead.present === true;
  if (!signaled) {
    if (fields.declaresLegacy) {
      return 'LEGACY_CHOICE_DECLARED_NO_RECORD：decision-log.md 声明旧功能改造，但既没有题面句、也没有影响清单、也没有 L-NN＋sha256 引用；先补记录再判';
    }
    return null;
  }
  const face = legacyChoiceFace(stepSlug);
  if (face === 'question') {
    const binding = legacyQuestionBinding(fields.questionBlock);
    const list = binding.ref ? legacyImpactOriginal(binding.ref, taskPath) : { present: false, reason: '题面缺清单 ref' };
    if (!list.present) return `LEGACY_CHOICE_LIST_MISSING：${list.reason}`;
    const gaps = [...impactListGaps(list.text), ...legacyQuestionGaps({ questionBlock: fields.questionBlock, listSha256: legacySha(list.text) })];
    return gaps.length ? gaps.join('；') : null;
  }
  if (face === 'answer') {
    const binding = legacyQuestionBinding(fields.questionBlock);
    const list = binding.ref ? legacyImpactOriginal(binding.ref, taskPath)
      : canonicalRead.present ? canonicalRead : { present: false, reason: '题面缺清单 ref' };
    const gaps = legacyAnswerGaps({
      answerBlock: fields.answerBlock,
      listSha256: list.present ? legacySha(list.text) : null,
      scopeWritten: fields.scopeWritten,
    });
    return gaps.length ? gaps.join('；') : null;
  }
  return `LEGACY_CHOICE_UNKNOWN_STEP：legacy_choice 只挂在「第 3 步出题」与「第 4 步消费」两组步骤名上（出题 research／research-and-diverge；消费 outline-revision／outline-revision-check／module-convergence／convergence），当前步骤 ${stepSlug ?? '（缺）'} 不在其中`;
}
// The remaining registered kinds each read their own real content instead of
// accepting any non-empty file. The comparators are deliberately named and
// minimal: they reject a clearly different artifact, and never invent a pass.
function kindSpecificGap(kind, body, { taskId, taskPath, materialRoot, repoRoot, stepSlug } = {}) {
  const has = pattern => pattern.test(body);
  if (kind === 'legacy_choice') return legacyChoiceGap(body, { taskId, taskPath, stepSlug });
  if (PLANNING_GATE_KINDS.includes(kind)) {
    let value;
    try { value = JSON.parse(body); }
    catch (error) { return `kind=${kind} 不是可解析 JSON：${error.message}；规划批次必须是 JSON 原件`; }
    if (typeof taskPath !== 'string' || !taskPath) return `kind=${kind} 缺任务根，读不到规划证据区`;
    const gaps = judgePlanningDeclaredEvidence({ kind, taskPath, materialRoot, value, repoRoot });
    if (gaps.length) return `${kind}：${gaps.join('；')}`;
    return null;
  }
  if (kind === 'talk_original' || kind === 'human_confirmation') {
    if (!has(/用户原文|真实答复|答复[：:]|回复[：:]|"?reply"?|"?answer"?|确认|approved|用户选择/)) {
      return `kind=${kind} 需真实问答/确认答复；原件里没有答复正文`;
    }
    if (taskId && has(/"?task_id"?|任务[=:：]/) && !body.includes(taskId)) return `kind=${kind} 答复原件的任务身份不是当前任务`;
    return null;
  }
  if (kind === 'cost_ledger') {
    if (!has(/窗口|session|start_ref|until|token|成本|budget/i)) return `kind=${kind} 需当前阶段成本账本（窗口与会话身份）；原件里没有窗口/成本字段`;
    return null;
  }
  if (kind === 'git_authorization') {
    if (!has(/HEAD|commit|[a-f0-9]{40}|授权|confirmation/i)) return `kind=${kind} 需真实 Git 授权原件（操作、确认 ref 与 HEAD）；原件里没有这些字段`;
    return null;
  }
  return null;
}
function evidenceRootFor(ref, taskPath, materialRoot) {
  if (/^(?:quality\/|facts\.jsonl$|main-agent-cost\.md$)/.test(ref)) return { label: '任务', root: taskPath };
  return { label: '材料', root: materialRoot };
}
// Read existing original identity fields; the completion verdict remains with
// final-chain. Markdown proof and JSON proof must establish the same identity.
function executionOriginalFields(body, ref) {
  try {
    const value = JSON.parse(body);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('身份原件不是对象');
    return value;
  } catch (error) {
    if (ref.endsWith('.json')) throw Error(`身份原件不是有效 JSON：${error.message}`);
    const allowed = new Set(['task_id', 'source', 'step_slug', 'phase', 'phase_id', 'commit', 'run_id', 'created_at', 'conclusion']);
    const value = {};
    for (const line of body.split(/\r?\n/)) {
      const match = /^([A-Za-z_]+)\s*[:：]\s*(.+)$/.exec(line);
      if (!match || !allowed.has(match[1])) continue;
      const field = match[1], current = match[2].trim();
      if (value[field] !== undefined && value[field] !== current) throw Error(`原件 ${field} 身份冲突`);
      value[field] = current;
    }
    return value;
  }
}

function readDeclaredEvidence(entry, { taskPath, materialRoot, shared = false, identity = {}, namedOnly = false, taskId, source, stepSlug, requireTaskIdentity = false } = {}) {
  const kind = typeof entry?.kind === 'string' ? entry.kind : null;
  const raw = typeof entry?.uri_or_path === 'string' ? entry.uri_or_path.trim() : '';
  const sharedNote = shared ? '；同 stage 多步共用，通用留痕不归本步' : '';
  // `reading_input` is this checker's own card read, not a completion kind.
  if (kind && !DECLARED_EVIDENCE_KINDS.has(kind) && kind !== 'reading_input') {
    return { kind, ref: raw, present: false, reason: `未注册的 evidence kind：${kind}；先在声明面登记再计证据` };
  }
  if (!raw) return { kind, ref: raw, present: false, reason: 'evidence 条目缺 uri_or_path' };
  if (kind === 'task_original_ref') return { kind, ref: raw, present: false, reason: '现有 facts 的本步具名原件 ref 未取得；逻辑槽不是固定物理文件名' };
  if (FACTS_EVIDENCE(raw)) return { kind: kind ?? 'phase_task_facts', ref: raw, present: null, reason: 'facts 补充通道' };
  const hashAt = raw.indexOf('#');
  const ref = hashAt >= 0 ? raw.slice(0, hashAt) : raw;
  const anchor = hashAt >= 0 ? raw.slice(hashAt + 1).trim() : '';
  if (!ref || isAbsolute(ref) || ref.includes('\0') || ref.includes('\\') || ref.split('/').some(part => !part || part === '..' || part === '.')) {
    // A trailing slash is a historical directory declaration, not a named
    // current original. Preserve its navigation meaning below.
    if (!(ref.endsWith('/') && !isAbsolute(ref) && !ref.includes('\0') && !ref.includes('\\') && ref.slice(0, -1).split('/').every(part => part && part !== '..' && part !== '.'))) {
    return { kind, ref: raw, present: false, reason: '原件路径越界或为空' };
    }
  }
  // P24 — the planning kinds declare their evidence *directory*; the batch file
  // is append-only, so the adapter resolves the newest unique batch there and
  // the normal physical-file checks below still decide readability and identity.
  let planningBatch = null;
  if (PLANNING_GATE_KINDS.includes(kind)) {
    const resolved = resolveDeclaredPlanningBatch({ taskPath, dir: raw, kind });
    // A pre-activation task's step-2 batch is exempt from the new declaration too:
    // judging it red would punish history the activation day explicitly grandfathers.
    if (!resolved.ok && kind === 'planning_replies' && planningStep2Legacy({ taskPath, repoRoot: repository })) {
      return { kind, ref: raw, present: true,
        reason: '存量任务第 2 步历史批次在激活日前完成：legacy: true，不追溯判红' };
    }
    if (!resolved.ok) return { kind, ref: raw, present: false, reason: resolved.reason };
    planningBatch = resolved;
  }
  const { label, root } = evidenceRootFor(planningBatch ? planningBatch.ref : ref, taskPath, materialRoot);
  if (typeof root !== 'string' || !root) return { kind, ref: raw, present: false, reason: `${label}根未取得，无法回读原件` };
  const physical = planningBatch ? planningBatch.ref : ref;
  const named = resolve(root, physical);
  // Check each component before opening it, so an ancestor symlink cannot
  // cause a metadata probe outside the authenticated source root.
  let cursor = root;
  for (const component of physical.split('/').filter(Boolean)) {
    cursor = join(cursor, component);
    try { if (lstatSync(cursor).isSymbolicLink()) return { kind, ref: raw, present: false, reason: '原件路径含符号链接，可能越界' }; }
    catch (error) { return { kind, ref: raw, present: false, reason: `原件不可读：${error.message}` }; }
  }
  try { if (lstatSync(named).isSymbolicLink()) return { kind, ref: raw, present: false, reason: '原件是符号链接' }; }
  catch { return { kind, ref: raw, present: false, reason: `原件不存在：${ref}` }; }
  let path;
  try {
    const realRoot = realpathSync(root), realPath = realpathSync(named);
    if (!inside(realRoot, realPath)) return { kind, ref: raw, present: false, reason: `原件越出${label}根：${ref}` };
    path = realPath;
  } catch (error) { return { kind, ref: raw, present: false, reason: `原件不可读：${error.message}` }; }
  let stat;
  try { stat = statSync(path); }
  catch (error) { return { kind, ref: raw, present: false, reason: `原件不可读：${error.message}` }; }
  if (stat.isDirectory()) {
    if (anchor) return { kind, ref: raw, present: false, reason: '目录不能带节锚点' };
    // A directory is navigation only, for every step and every identity. It never
    // satisfies a completion declaration: the physical original must be a named
    // file or the producer's unique eligible dynamic ref.
    return { kind, ref: raw, present: false, navigation: true,
      reason: `目录仅作导航；不满足完成声明（需具名文件或唯一动态 ref）${sharedNote}` };
  }
  if (!stat.isFile()) return { kind, ref: raw, present: false, reason: '原件不是普通文件' };
  let body;
  try { body = readFileSync(path, 'utf8'); }
  catch (error) { return { kind, ref: raw, present: false, reason: `原件不可读：${error.message}` }; }
  // The declared kind decides the real comparison before any identity read: a
  // test slot must be an authenticated command capture, and a review slot must be
  // the review contract record. Renaming a kind alone cannot move a declaration
  // into the other comparison.
  if (kind === 'test' || kind === 'command_receipt') {
    const gap = commandReceiptGap(body, { taskPath, taskId, source, stepSlug });
    if (gap) return { kind, ref: raw, present: false, reason: gap };
  }
  if (kind === 'review') {
    const gap = reviewRecordGap(body, { taskId });
    if (gap) return { kind, ref: raw, present: false, reason: gap };
  }
  const specific = kindSpecificGap(kind, body, { taskId, taskPath, materialRoot, repoRoot: repository, stepSlug });
  if (specific) return { kind, ref: raw, present: false, reason: specific };
  // A section anchor or prose extension cannot bypass execution identity.
  if (label === '任务' && (Object.keys(identity).length || requireTaskIdentity)) {
      let original;
      try { original = executionOriginalFields(body, ref); }
      catch (error) { return { kind, ref: raw, present: false, reason: error.message }; }
      // A command capture carries its commit identity in argv; the capture wrapper
      // records no separate `commit` field. Use that argv value only for capture
      // kinds, so prose originals still have to state their identity themselves.
      if ((kind === 'test' || kind === 'command_receipt') && original.commit === undefined) {
        const flag = (Array.isArray(original.argv) ? original.argv : [])
          .find(value => typeof value === 'string' && value.startsWith('--commit='));
        const commit = flag ? flag.slice('--commit='.length) : null;
        if (commit && /^[a-f0-9]{40,64}$/.test(commit)) original.commit = commit;
      }
      if (original.task_id !== undefined && original.task_id !== taskId) return { kind, ref: raw, present: false, reason: '原件属于另一任务' };
      if (original.source !== undefined && source && original.source !== source || original.step_slug !== undefined && stepSlug && original.step_slug !== stepSlug) return { kind, ref: raw, present: false, reason: '原件属于另一步骤' };
      for (const [key, expected] of Object.entries(identity)) {
        const actual = key === 'phase' ? original.phase ?? original.phase_id : original[key];
        if (actual !== expected) return { kind, ref: raw, present: false,
          reason: `${key}=${actual ?? '未取得'}，当前为 ${expected}；旧或缺身份原件不算当前证据` };
      }
  }
  if (planningBatch && !anchor) {
    return { kind, ref: planningBatch.ref, present: body.trim().length > 0,
      reason: body.trim().length > 0 ? '规划批次原件非空' + sharedNote : '规划批次原件为空' };
  }
  if (!anchor) {
    const present = body.trim().length > 0;
    return { kind, ref: raw, present, reason: present ? '文件非空' + sharedNote : '文件为空' };
  }
  const section = sectionAfterHeading(body, anchor);
  return { kind, ref: raw, present: Boolean(section), reason: section ? `节「${anchor}」非空${sharedNote}` : `节「${anchor}」不存在或为空` };
}
// A direction change records which steps this supersede invalidated and must be
// re-done. Every current line counts; slugs and 1-based step numbers are both
// accepted. Deleting the line is a material-history responsibility boundary,
// not a machine fact this report can reconstruct. The six responsibility labels
// are read for the report only: a missing label becomes a named report gap and
// never an error, a different scope or a changed 待重做 verdict.
const INVALIDATION_FIELDS = ['标注人', '修改权', '理由', '新依据', '受影响位置', '接手人'];
function invalidatedSteps(markdown) {
  const records = [];
  let fence = null;
  let lineNumber = 0;
  for (const line of String(markdown ?? '').split(/\r?\n/)) {
    lineNumber += 1;
    const marker = /^\s*(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const match = /失效步骤\s*[:：]\s*([^\n]*)/.exec(line);
    if (!match) continue;
    // The first separator ends the step list; the rest may name the stage.
    const parts = match[1].split(/[；;]/);
    const idsPart = parts.shift();
    // Scope is read only from the start of a `；` segment, never by scanning the
    // joined line: a 理由 value that mentions another stage must not become the
    // scope. The first 阶段/stage/重做范围 segment wins, as before.
    let rawScope = null;
    for (const part of parts) {
      const scoped = /^\s*(?:阶段|stage|重做范围)\s*[:：]\s*([^\s；;，,、]+)/i.exec(part);
      if (!scoped) continue;
      rawScope = scoped[1].replace(/[`*]/g, '').trim() || null;
      break;
    }
    const scope = rawScope && stages.includes(rawScope) ? rawScope : null;
    // Labels are per-`；` segment and must start the segment, so a value that
    // mentions another label or stage name cannot re-open parsing.
    const fields = {};
    let rework = null;
    for (const part of parts) {
      const labeled = /^\s*(阶段|stage|重做范围|标注人|修改权|理由|新依据|受影响位置|接手人)\s*[:：]\s*([\s\S]*)$/i.exec(part);
      if (!labeled) continue;
      const key = labeled[1] === 'stage' ? '阶段' : labeled[1];
      const value = labeled[2].replace(/[`*]/g, '').trim();
      if (key === '重做范围') { rework = value || null; continue; }
      if (INVALIDATION_FIELDS.includes(key) && value && fields[key] === undefined) fields[key] = value;
    }
    const slugs = new Set(), ranges = [];
    for (const token of idsPart.split(/[、，,\s]+/)) {
      const clean = token.replace(/[`*]/g, '').trim();
      if (!clean) continue;
      if (/^[a-z][a-z0-9-]*$/.test(clean)) { slugs.add(clean); continue; }
      if (/^\d+$/.test(clean)) { slugs.add(String(Number(clean))); continue; }
      const range = /^(\d+)\s*[～~-]\s*(\d+)$/.exec(clean);
      if (!range) continue;
      const start = Number(range[1]), end = Number(range[2]);
      if (Number.isSafeInteger(start) && Number.isSafeInteger(end) && start >= 1 && end >= start) ranges.push({ from: start, to: end });
    }
    records.push({ scope, rawScope, slugs, ranges, fields, rework, line: lineNumber });
  }
  return records;
}
// AC ids use AC-D01 and AC-C06-1 forms. A range endpoint may repeat only the
// numeric suffix. The expansion is bounded by the real AC table row count; an
// unreadable/invalid range is reported invalid instead of being under-counted.
function expandAcRange(start, end, rowLimit) {
  if (!end) return { ids: [start], invalid: false };
  const startMatch = /^(AC-.*?)(\d+)$/.exec(start);
  if (!startMatch) return { ids: [start], invalid: true };
  const prefix = startMatch[1], startDigits = startMatch[2], startNumber = Number(startDigits);
  let endNumber;
  if (/^\d+$/.test(end)) endNumber = Number(end);
  else {
    const fullEnd = /^(AC-.*?)(\d+)$/.exec(end);
    if (fullEnd && fullEnd[1] !== prefix) return { ids: [start], invalid: true };
    const suffixEnd = fullEnd ? null : /^([A-Za-z]+)(\d+)$/.exec(end);
    const endMatch = fullEnd ?? (suffixEnd && `AC-${suffixEnd[1]}` === prefix ? suffixEnd : null);
    if (!endMatch) return { ids: [start], invalid: true };
    endNumber = Number(endMatch[2]);
  }
  if (!Number.isSafeInteger(startNumber) || !Number.isSafeInteger(endNumber)
      || startNumber < 1 || endNumber < startNumber) return { ids: [start], invalid: true };
  const count = endNumber - startNumber + 1;
  if (!Number.isSafeInteger(rowLimit) || rowLimit < 1 || count > rowLimit) return { ids: [start], invalid: true };
  return {
    ids: Array.from({ length: count }, (_, index) => `${prefix}${String(startNumber + index).padStart(startDigits.length, '0')}`),
    invalid: false,
  };
}
const LEVEL_NAMES = Object.freeze({ 轻档: 'small', 小改动: 'small', 普通: 'normal', 复杂: 'complex', 规划: 'planning', small: 'small', normal: 'normal', complex: 'complex', planning: 'planning' });
function outsideFenceLines(raw) {
  const lines = [];
  let fence = null;
  for (const line of String(raw ?? '').split(/\r?\n/)) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (!fence) lines.push(line);
  }
  return lines;
}
// The current level authority is the unique 级别与路线 section; the existing
// runtime levelDeclaration/confirm owner supplies declared choices. This helper
// only checks the fence-aware section for conflicts and recommendation lines.
function levelAuthority(decision) {
  const body = sectionAfterHeading(decision, '级别与路线');
  if (!body) return { body: null, choices: [], recommendations: [] };
  const lines = outsideFenceLines(body).filter(line => !/^\s*>/.test(line));
  const choice = /^\s*-?\s*(?:\*\*)?(?:用户选择|真实用户选择|用户已确认级别|确认级别)(?:\*\*)?[:：]\s*(轻档|小改动|普通|复杂|规划|small|normal|complex|planning)/;
  const recommendation = /^\s*-?\s*(?:\*\*)?推荐级别(?:\*\*)?[:：]\s*(轻档|小改动|普通|复杂|规划|small|normal|complex|planning)/;
  const collect = pattern => lines.map(line => ({ line: line.trim(), match: pattern.exec(line) })).filter(item => item.match).map(item => ({ line: item.line, level: LEVEL_NAMES[item.match[1]] }));
  return { body, choices: collect(choice), recommendations: collect(recommendation) };
}
// The producer tags accepted human originals as record_ref. Its diagnostic
// notes also carry refs, but are never completion proofs.
function completedHumanOriginals(row) {
  return (row?.basis ?? []).filter(proof => proof.evidence_level === 'record_ref' && proof.conclusion === 'completed');
}

function sectionRange(text, pattern) {
  const lines = String(text ?? '').split(/\r?\n/);
  const matches = lines.map((line, index) => pattern.test(line) ? index : -1).filter(index => index >= 0);
  if (matches.length !== 1) return null;
  const start = matches[0];
  const depth = /^#+/.exec(lines[start])?.[0].length ?? 0;
  let end = start + 1;
  while (end < lines.length && !new RegExp(`^#{1,${depth}}\\s`).test(lines[end])) end += 1;
  return { lines, start, end };
}
const PACKAGE_SECTION = /^##\s*工作包\s*[（(]?\s*(\d+)\s*[）)]?\s*(?:[—–\-:：]|$)/;
const coldDigest = text => createHash('sha256').update(text).digest('hex');
function pointerFields(value) {
  const ref = /`([^`]+)`/.exec(value)?.[1] ?? null;
  const digest = /sha256\s*`?([0-9a-f]{64})`?/i.exec(value)?.[1] ?? null;
  const reader = /读者\s+([^；;\s）)]+)/.exec(value)?.[1] ?? null;
  return { ref, digest, reader };
}
export function pageTriggerGapFor(step, stage) {
  if (stage !== 'make-decision' || step.step_slug !== 'approve-decision') return null;
  const text = step.observable_result ?? '';
  if (!/page_trigger/.test(text)) return 'page_trigger：出页三问未声明';
  const asked = [/三个以上|分支|多维对比|层级/.test(text), /小聊|一句事实|纯文字/.test(text), /理由/.test(text)];
  if (asked.filter(Boolean).length < 3) return 'page_trigger：三问不全';
  // Only an explicit outcome ("本次命中/本次均否") is checked here; the step
  // declaration itself states the rule, not this task's outcome.
  if (/本次命中/.test(text) && !/出页回执|出页证据|页面[:：]\s*`|\.html|quality\/evidence/.test(text)) {
    return 'page_trigger：命中却未出页';
  }
  if (/本次均否/.test(text) && !/理由\s*[:：]\s*\S/.test(text)) return 'page_trigger：均否无理由';
  return null;
}

export function uiCardContext(materialRoot) {
  if (!materialRoot) return null;
  let decision = '';
  try { decision = readFileSync(join(materialRoot, 'decision-log.md'), 'utf8'); } catch { return null; }
  if (/## 非UI及理由/.test(decision)) return { isUi: false };
  const section = /## UI 范围与设计基准[\s\S]*?(?=\n## |$)/.exec(decision)?.[0];
  if (!section) {
    if (/raw_requirement|设计源|UI 范围与设计基准/.test(decision)) return { isUi: false, gap: 'UI范围与设计基准：缺「是不是 UI」判定' };
    return { isUi: false };
  }
  const row = /\|\s*是不是 UI\s*\|\s*([^|\n]*)/.exec(section)?.[1]?.trim() ?? '';
  if (!row) return { isUi: false, gap: 'UI范围与设计基准：缺「是不是 UI」行' };
  if (/^否/.test(row)) return { isUi: false };
  return { isUi: /^是/.test(row), section };
}

function uiSourceGap({ taskPath, materialRoot }) {
  const card = uiCardContext(materialRoot);
  if (!card?.isUi) return null;
  const questionRef = /UI设计源问题原件：`([^`]+)`/.exec(card.section)?.[1];
  const answerRef = /UI设计源答复原件：`([^`]+)`/.exec(card.section)?.[1];
  const root = realpathSync(taskPath) + '/';
  const read = (ref) => {
    const file = isAbsolute(ref) ? ref : join(taskPath, ref);
    try {
      const real = realpathSync(file);
      if (!real.startsWith(root)) return { file: real, outside: true };
      return { file: real, text: readTaskOriginal(taskPath, ref) };
    } catch { return null; }
  };
  const tupleOf = (text) => {
    const raw = /questionItemId=(\[[^\n]+?\])/.exec(text)?.[1];
    try { return JSON.parse(raw); } catch { return null; }
  };
  const question = questionRef ? read(questionRef) : null;
  const questionTuple = question ? tupleOf(question.text) : null;
  const questionBatch = question ? /批次类型：([^\n。]+)/.exec(question.text)?.[1]?.trim() : null;
  if (!question || !/axis:\s*design_source/.test(question.text) || !questionTuple || questionTuple[2] !== 0) {
    return 'UI设计源首问：问题原件未取得';
  }
  const answer = answerRef ? read(answerRef) : null;
  if (answer?.outside) return 'UI设计源首问：答复任务/批次/调用不匹配';
  const reply = answer ? /## 用户答复原文\s*\n([\s\S]*?)(?=\n## |$)/.exec(answer.text)?.[1]?.trim() : '';
  if (!reply) return 'UI设计源首问：真实答复未取得';
  const answerTuple = tupleOf(answer.text);
  const answerBatch = /批次类型：([^\n。]+)/.exec(answer.text)?.[1]?.trim();
  if (!answer.file.startsWith(root)) return 'UI设计源首问：答复任务/批次/调用不匹配';
  const declaredTask = /task_id[:：]\s*([^\n]+)/.exec(answer.text)?.[1]?.trim();
  const manifestTask = (() => { try { return JSON.parse(readFileSync(join(taskPath, 'task.json'), 'utf8')).task_id; } catch { return null; } })();
  if (declaredTask && manifestTask && declaredTask !== manifestTask) return 'UI设计源首问：答复任务/批次/调用不匹配';
  if (!questionBatch || answerBatch !== questionBatch || !answerTuple
      || answerTuple[0] !== questionTuple[0] || answerTuple[1] !== questionTuple[1] || answerTuple[2] !== 0) {
    return 'UI设计源首问：答复任务/批次/调用不匹配';
  }
  return null;
}

function readTaskOriginal(taskPath, ref) {
  if (typeof ref !== 'string' || !ref || isAbsolute(ref) || ref.split('/').some(part => part === '..' || part === '.')) {
    throw Error(`冷读指针越界：${ref ?? '缺路径'}`);
  }
  const root = realpathSync(taskPath);
  const path = realpathSync(resolve(taskPath, ref));
  const rel = relative(root, path);
  if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw Error(`冷读指针越出任务根：${ref}`);
  return readFileSync(path, 'utf8');
}
function anchoredSection(text, anchor) {
  const target = String(anchor ?? '').replace(/^#/, '');
  if (!target) return null;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[\\s\\-—–:：]*');
  const range = sectionRange(text, new RegExp(`^(#{2,6})\\s*${escaped}(?!\\d).*$`));
  return range ? range.lines.slice(range.start, range.end).join('\n').trim() : null;
}
function tableValue(block, label) {
  const line = block.split(/\r?\n/).find(value => new RegExp(`^\\|\\s*${label}\\s*\\|`).test(value));
  return line ? line.split('|').slice(2, -1).map(cell => cell.trim()).join(' | ') : '';
}
function numberedPointer(block, number, label) {
  const line = block.split(/\r?\n/).find(value => new RegExp(`^${number}\\.\\s*${label}[：:]`).test(value.trim()));
  return line ? line.trim() : '';
}
function cardPointer(value) {
  const pointer = pointerFields(value);
  if (pointer.ref && !pointer.ref.includes('#')) {
    const packageNumber = /工作包\s*(\d+)/.exec(value)?.[1];
    if (packageNumber) pointer.ref = `${pointer.ref}#工作包-${packageNumber}`;
  }
  return pointer;
}
// 冷读原件自己必须绑定它读的那张卡与节摘要：只在收敛格里改摘要不算复读。
function coldCardBinding(text) {
  const source = String(text ?? '');
  const line = source.split(/\r?\n/).find((value) => /读的卡|当前方案卡/.test(value));
  if (!line) return null;
  const ref = /`([^`]+)`/.exec(line)?.[1] ?? null;
  if (!ref) return null;
  const digest = /sha256\s*`?([0-9a-f]{64})`?/i.exec(line)?.[1]
    ?? /卡节\s*sha256\s*[:：]?\s*`?([0-9a-f]{64})`?/i.exec(source)?.[1] ?? null;
  const title = /「([^」]+)」/.exec(line)?.[1] ?? null;
  return {ref, digest, title};
}
function cardIdentity(ref, title) {
  const parts = String(ref ?? '').split('#');
  const file = parts[0];
  const anchor = parts.length > 1 ? parts.slice(1).join('#') : (title ?? '');
  const number = /工作包[\s\-—–:：]*(\d+)/.exec(anchor)?.[1] ?? null;
  return {file, anchor, number};
}
function discoverColdReadOriginal(taskPath, id) {
  const root = resolve(taskPath, 'quality/evidence');
  if (!existsSync(root)) return null;
  const pattern = new RegExp(`cold-read-p0?${Number(id)}\\.md$`);
  const matches = readdirSync(root, { recursive: true }).filter(file => pattern.test(String(file)));
  if (matches.length !== 1) return null;
  return `quality/evidence/${String(matches[0])}`;
}
// A v2 ledger is a derived index and carries no version field. Its own
// derivation sentence is the only version marker the format can hold: it names
// the decision log and the sha256 it was derived from. That declaration is
// aligned with the decision-log bytes this check just read, so an old pointer
// becomes a named「引用旧清单」gap instead of a report limit. A ledger without
// that sentence cannot be versioned here; that boundary is published and the AC
// has to be narrowed (see limits), it is never silently kept.
function checklistDerivationGaps({ body, decisionBytes }) {
  const declaration = String(body ?? '').split(/\r?\n/).find(line => /派生来源/.test(line));
  if (!declaration) return { gaps: [], declared: false, commit: null, date: null };
  const commit = /工作树\s*`?([0-9a-f]{7,64})`?/.exec(declaration)?.[1] ?? null;
  // The derivation date is usually a separate header line ("本清单于 <date> …");
  // it is recorded in the gap text, never used as the verdict (the format has
  // no machine-readable version timeline, so the byte digest is the judgement).
  const dated = String(body ?? '').split(/\r?\n/).find(line => /本清单于/.test(line) && /\d{4}-\d{2}-\d{2}/.test(line));
  const date = /(\d{4}-\d{2}-\d{2})/.exec(declaration)?.[1]
    ?? (dated ? /(\d{4}-\d{2}-\d{2})/.exec(dated)[1] : null);
  const pairs = [...declaration.matchAll(/`([^`\n]+)`\s*[（(]\s*sha256\s*`?([0-9a-f]{64})`?\s*[）)]/g)]
    .map(match => ({ path: match[1], digest: match[2] }));
  if (!pairs.length) return { gaps: [], declared: false, commit, date };
  // Without readable decision-log bytes no current digest exists; the pointer
  // gap already names that, so this check does not claim a stale digest.
  if (!decisionBytes) return { gaps: [], declared: true, commit, date };
  const currentDigest = createHash('sha256').update(decisionBytes).digest('hex');
  const gaps = pairs
    .filter(pair => /(?:^|\/)decision-log\.md$/.test(pair.path) && pair.digest !== currentDigest)
    .map(pair => `引用旧清单：清单自述派生来源 ${pair.path} 的 sha256 ${pair.digest} 与当前 decision-log 字节 ${currentDigest} 不符`
      + `${commit ? `（清单派生自工作树 ${commit}${date ? `，${date}` : ''}；日期与批次只记录、不当判据）` : ''}`);
  return { gaps, declared: true, commit, date };
}
function packageBlock(body, id) {
  const lines = String(body ?? '').split(/\r?\n/);
  const start = lines.findIndex(line => {
    const match = PACKAGE_SECTION.exec(line);
    return match && String(Number(match[1])) === String(Number(id));
  });
  if (start < 0) return null;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s/.test(lines[index])) { end = index; break; }
  }
  return lines.slice(start, end).join('\n');
}
function tableCells(line) {
  return String(line).split('|').slice(1, -1).map(cell => cell.trim());
}
function normalizeBatch(value) {
  return String(value ?? '').replace(/`/g, '')
    .replace(/[（(][^（）()]*[）)]/g, '')
    .replace(/[，,]\s*(?:与冷读|同批|与讨论|见冷读|冷读)[\s\S]*$/, '')
    .replace(/[。、，,\s]+$/g, '')
    .trim();
}
function packageBatches(block) {
  const out = new Set();
  const lines = String(block ?? '').split(/\r?\n/);
  for (const line of lines) {
    const colon = /(?:讨论批次|批次号)\s*[:：]\s*([^|；;]+)/.exec(line);
    if (colon) out.add(normalizeBatch(colon[1]));
  }
  for (let index = 0; index < lines.length; index += 1) {
    if (!/^\|/.test(lines[index]) || !/批次/.test(lines[index])) continue;
    const header = tableCells(lines[index]);
    const column = header.indexOf('批次');
    if (column < 0) continue;
    for (let row = index + 2; row < lines.length && /^\|/.test(lines[row]); row += 1) {
      if (/^\|\s*-/.test(lines[row])) continue;
      const value = tableCells(lines[row])[column];
      if (value && !/^批次$/.test(value)) out.add(normalizeBatch(value));
    }
  }
  return [...out].filter(Boolean);
}
function chatReceiptOk({ id, block, taskPath, batch }) {
  const line = String(block ?? '').split(/\r?\n/).find(value => /聊天/.test(value) && /`[^`]+`/.test(value));
  if (!line) return false;
  const refs = [...line.matchAll(/`([^`]+)`/g)].map(match => match[1]);
  const digests = [...line.matchAll(/sha256\s*`?([0-9a-f]{64})`?/gi)].map(match => match[1]);
  const receiptRef = refs[0], cardRef = refs.find(value => /cards?-|cards\.md|convergence/.test(value));
  if (!receiptRef || !digests.length) return false;
  try {
    const text = readTaskOriginal(taskPath, receiptRef.split('#')[0]);
    // 回执自身的内容摘要仍要核（破原件仍拒），这是原件完整性，不是被审对象的版本绑定。
    if (createHash('sha256').update(text).digest('hex') !== digests[0]) return false;
    if (!new RegExp(`工作包\\s*${Number(id)}`).test(text)) return false;
    if (batch && !text.includes(batch)) return false;
    // R12：聊天展示里点名的那一节卡只要可回读即可；不再要求第二份卡节摘要、
    // 也不再拿它与当前卡字节比对（改卡解释字不追签）。
    if (!cardRef) return false;
    const cardBytes = readTaskOriginal(taskPath, cardRef.split('#')[0]);
    const anchor = cardRef.split('#')[1] ?? '';
    const cardText = anchor ? (anchoredSection(cardBytes, anchor) ?? '') : cardBytes.trim();
    if (!cardText) return false;
    return true;
  } catch { return false; }
}
function boundDiscussionRef(block) {
  const line = String(block ?? '').split(/\r?\n/).find(value => /就地讨论|讨论原件/.test(value) && /`[^`]+`/.test(value));
  return /`([^`]+)`/.exec(line ?? '')?.[1] ?? null;
}
function discussionBindingOk({ id, block, taskPath, batch }) {
  const ref = boundDiscussionRef(block);
  if (!ref) return false;
  try {
    const text = readTaskOriginal(taskPath, ref.split('#')[0]);
    if (!new RegExp(`工作包\\s*${Number(id)}`).test(text)) return false;
    if (batch && !text.includes(batch)) return false;
    const four = /工作包/.test(text) && /讨论前展示/.test(text)
      && /复述/.test(text) && /(原话|用户)/.test(text) && /批次/.test(text);
    return four;
  } catch { return false; }
}
function p5StrictGaps({ id, block, taskPath, batch }) {
  const gaps = [];
  if (!/真实问答/.test(block ?? '')) gaps.push('缺真实问答指针');
  const discussionBound = Boolean(batch) && discussionBindingOk({ id, block, taskPath, batch });
  if (!discussionBound) gaps.push('冷读五问未绑定');
  // The bound discussion original carries this package's 质询 line. Only the
  // tagged line's existence is machine-read; its wording, in-original order,
  // the applicable object and whether the reply really answers stay AC-P5-001
  // human-read. This gap is report-only: it is absent from the failure lists,
  // and the exit predicates drop it before matching (a row name may itself
  // contain failure words like 复读/轮次). A missing/misbound 质询 original still
  // fails through the five-original declaration path, never through this hint.
  else if (!discussionGrillOk({ block, taskPath })) gaps.push('讨论原件缺质询');
  if (!chatReceiptOk({ id, block, taskPath, batch })) gaps.push('聊天呈现未取得');
  if (!/(先设计|先给设计|设计先于|先展示后提问|设计后提问)/.test(block ?? '')) gaps.push('先设计后提问缺证');
  return gaps;
}
// Same placeholder convention as run-checks/check-decision-log-chain none():
// 无 / 没有 / 未取得 / 未知 are not content, even with a trailing explanation.
function placeholderOnly(value) {
  const text = String(value ?? '').replace(/[*_`。；;，,\s]/g, '');
  return text === ''
    || /^(?:无|没有|none|未取得|未知|n\/a|—|-{1,2})$/i.test(text)
    || /^(?:无|没有|未取得|未知|none|n\/a|—)(?=[。；;，,、：:]|\s|$)/i.test(String(value ?? '').trim());
}
function discussionGrillOk({ block, taskPath }) {
  const ref = boundDiscussionRef(block);
  if (!ref) return false;
  try {
    const text = readTaskOriginal(taskPath, ref.split('#')[0]);
    // Literal line shape is defined by steps.json step 9 (identity of the line,
    // not just a word): a line beginning 质询： (optionally behind a list bullet).
    // Placeholders use the repository's none() convention, so 质询：无 / 未取得 do
    // not pass. The content itself stays human-read.
    const match = /^\s*(?:[-*]\s*)?质询\s*[：:]\s*(.*)$/m.exec(String(text));
    return Boolean(match) && !placeholderOnly(match[1]);
  } catch { return false; }
}
function coldReadGaps({ id, body, taskPath, taskName }) {
  const gaps = [], errors = [];
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex(line => {
    const match = PACKAGE_SECTION.exec(line);
    return match && String(Number(match[1])) === String(Number(id));
  });
  if (start < 0) {
    gaps.push('缺冷读记录');
    errors.push(`${taskName}/冷读: 缺工作包 ${id} 的收敛块`);
    return { gaps, errors };
  }
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s/.test(lines[index])) { end = index; break; }
  }
  const block = lines.slice(start, end).join('\n');
  const coldRange = sectionRange(block, new RegExp(`^###\\s*冷读记录\\s*[（(]\\s*P?${Number(id)}\\s*[）)]\\s*$`));
  const cold = coldRange ? coldRange.lines.slice(coldRange.start, coldRange.end).join('\n') : '';
  // The method's shape records the read in the 收敛 cell of the per-package five-row
  // table, with a separate cold-read original. Both that shape and the current
  // four-row 收敛格 shape are read; neither is invented by the tests.
  const convergenceCell = tableValue(block, '收敛');
  const cardLine = tableValue(block, '当前卡节') || numberedPointer(block, '4', '当前方案卡') || (cold || '');
  const currentLine = tableValue(block, '当前冷读') || numberedPointer(block, '5', '当前冷读') || convergenceCell;
  const firstLine = tableValue(block, '首轮冷读') || numberedPointer(block, '6', '复读对照');
  const revisionText = tableValue(block, '修订');
  const readerMatch = (text) => /(?:读者|审查者|reviewer)\s*[：:]\s*([^\n，,；;]+)/.exec(text)?.[1]?.trim() ?? '';
  const reader = readerMatch(cold) || readerMatch(convergenceCell) || '';
  const independent = /未参与本[包卡]写作|独立(?:读者|审查)|^\s*[-*]?\s*reviewer\s*[:：]/m.test(`${cold}\n${convergenceCell}`);
  let currentPointer = pointerFields(currentLine);
  if (!currentPointer.ref) {
    const discovered = discoverColdReadOriginal(taskPath, id);
    if (discovered) currentPointer = { ref: discovered, digest: null, reader: null };
  }
  const hasEvidence = Boolean(reader || currentPointer.ref || convergenceCell || /[①②③④⑤]/.test(cold));
  if (!hasEvidence) {
    gaps.push('缺冷读记录');
    errors.push(`${taskName}/冷读: 缺冷读记录或可回读的冷读原件`);
    return { gaps, errors };
  }
  if (!currentPointer.ref) {
    gaps.push('缺冷读原件');
    errors.push(`${taskName}/冷读: 缺可回读的逐包冷读原件`);
  }
  let coldOriginal = '';
  let currentDigest = null;
  if (currentPointer.ref) {
    try {
      coldOriginal = readTaskOriginal(taskPath, currentPointer.ref);
      currentDigest = coldDigest(coldOriginal);
      if (currentPointer.digest && currentDigest !== currentPointer.digest) {
        gaps.push('冷读原件摘要不符');
        errors.push(`${taskName}/冷读: 冷读原件摘要不符`);
      }
    } catch (error) {
      gaps.push('冷读原件摘要不符');
      errors.push(`${taskName}/冷读: 冷读原件不可回读（${error.message}）`);
    }
  }
  const candidates = [cold, convergenceCell, coldOriginal].filter(Boolean);
  const readerFinal = readerMatch(coldOriginal) || reader;
  if (!readerFinal || !(independent || /未参与本[包卡]写作|^\s*[-*]?\s*reviewer\s*[:：]/m.test(coldOriginal))) {
    gaps.push('冷读读者未声明独立');
    errors.push(`${taskName}/冷读: 读者或“未参与本包写作”缺失`);
  }
  // 当前默认是六问；只有没有轮次/六问标记的历史件才按旧五问读。
  const versionedCold = /轮次|round\s*[:：]/i.test(block) || candidates.some(text => /⑥/.test(text));
  const markPool = ['①', '②', '③', '④', '⑤', '⑥'];
  const marks = markPool.slice(0, versionedCold ? 6 : 5);
  const answers = new Map();
  for (const candidate of candidates) {
    for (const line of candidate.split(/\r?\n/)) {
      const text = line.trim();
      const circled = /^([①②③④⑤⑥])\s*(.+)$/.exec(text);
      const numbered = /^(\d+)\.\s*(.+)$/.exec(text);
      const mark = circled ? circled[1] : (numbered && Number(numbered[1]) >= 1 && Number(numbered[1]) <= marks.length ? marks[Number(numbered[1]) - 1] : null);
      if (!mark || answers.has(mark)) continue;
      const content = (circled ? circled[2] : numbered[2]).replace(/^[^：:]*[：:]\s*/, '').trim();
      if (content) answers.set(mark, content);
    }
  }
  const missing = marks.filter(mark => !answers.get(mark) || /^(?:待补|未答|TODO)/i.test(answers.get(mark)));
  if (missing.length) {
    gaps.push(versionedCold ? '冷读六问不全' : '冷读五问不全');
    errors.push(`${taskName}/冷读: ${versionedCold ? '六' : '五'}问少答 ${missing.join('')}`);
  }
  const conclusionPattern = versionedCold ? /六问全答(?:得)?出/ : /五问全答出/;
  if (!candidates.some(text => conclusionPattern.test(text))) {
    gaps.push(`冷读结论未写${versionedCold ? '六问全答出' : '五问全答出'}`);
    errors.push(`${taskName}/冷读: 结论未写“${versionedCold ? '六问全答出' : '五问全答出'}”`);
  }
  const card = cardPointer(cardLine);
  // R12：收敛格只要点名可回读的当前卡节；卡节 sha256 可写可不写，不再据它判失效。
  if (!card.ref || !card.ref.includes('#')) {
    gaps.push('收敛格缺当前卡节');
    errors.push(`${taskName}/冷读: 缺可回读的当前卡节`);
  } else {
    try {
      const [ref, anchor] = card.ref.split('#');
      const sectionText = anchoredSection(readTaskOriginal(taskPath, ref), anchor);
      if (!sectionText) {
        gaps.push('收敛格缺当前卡节');
        errors.push(`${taskName}/冷读: 当前卡节不可回读`);
      }
    } catch (error) {
      gaps.push('收敛格缺当前卡节');
      errors.push(`${taskName}/冷读: 卡片不可回读（${error.message}）`);
    }
  }
  // 冷读原件绑定：原件的卡引用、节摘要与当前卡节逐项比较；缺绑定或不一致都算未复读。
  if (coldOriginal) {
    const bound = coldCardBinding(coldOriginal);
    if (!bound || !bound.ref) {
      gaps.push('冷读原件未绑定卡节');
      errors.push(`${taskName}/冷读: 冷读原件未绑定当前卡节`);
    } else {
      const boundIdentity = cardIdentity(bound.ref, bound.title);
      if (card.ref) {
        const blockIdentity = cardIdentity(card.ref, null);
        // 卡文件可以被重版本（同一节字节搬到新文件），内容身份由摘要承担；
        // 这里只要求指向同一工作包，摘要一致性由下面两条分别核对。
        const sameSection = !boundIdentity.number || !blockIdentity.number
          ? boundIdentity.anchor === blockIdentity.anchor
          : boundIdentity.number === blockIdentity.number;
        if (!sameSection) {
          gaps.push('冷读原件读的卡与当前卡节不一致');
          errors.push(`${taskName}/冷读: 冷读原件读的卡与当前卡节不一致`);
        }
        // R12：不再比对两份卡节摘要。
      }
      const boundRef = bound.ref.split('#')[0];
      const boundAnchor = bound.ref.includes('#')
        ? boundIdentity.anchor
        : (bound.title || (boundIdentity.number ? `工作包 ${boundIdentity.number}` : null));
      if (!boundAnchor) {
        gaps.push('冷读原件未绑定卡节');
        errors.push(`${taskName}/冷读: 冷读原件没有可回读的卡节锚点`);
      } else {
        try {
          const boundSection = anchoredSection(readTaskOriginal(taskPath, boundRef), boundAnchor);
          if (!boundSection) {
            gaps.push('冷读原件未绑定卡节');
            errors.push(`${taskName}/冷读: 冷读原件绑定的卡节不可回读`);
          }
        } catch (error) {
          gaps.push('冷读原件未绑定卡节');
          errors.push(`${taskName}/冷读: 冷读原件绑定的卡不可回读（${error.message}）`);
        }
      }
    }
  }
  const first = pointerFields(firstLine);
  // R12：修订与否只看收敛格里写明的「修订」与首轮对照指针，不再拿摘要变化去猜。
  const revised = Boolean(revisionText && !/^(?:无|不适用)/.test(revisionText));
  if (revised) {
    const firstReader = first.reader || readerMatch(firstLine);
    if (!first.ref || !first.digest) {
      gaps.push('修订未复读');
      errors.push(`${taskName}/冷读: 有修订但缺首轮冷读对照`);
    } else if (versionedCold && firstReader && readerFinal && firstReader !== readerFinal) {
      gaps.push('修订未复读');
      errors.push(`${taskName}/冷读: 修订后换读者复读（当前版本要求同一审查者复读）`);
    } else if (!versionedCold && firstReader && readerFinal && firstReader === readerFinal) {
      gaps.push('修订未复读');
      errors.push(`${taskName}/冷读: 修订后仍由原读者复读（历史版本规则）`);
    }
    // R12：不再用「首轮与复读摘要相同」判未复读；轮次与读者身份仍是判据。
  }
  return { gaps, errors };
}
// P1 same-package five originals: every 已收敛 package must declare one current
// pointer per class under 「### 包 N 五件同包原件」. The card must be this
// package's own card section (`## 工作包 N`), not the decision log or an overall
// confirmation; the other four must bind the same task, package, discussion
// batch and card-section sha256. Missing blocks, classes and identity fields are
// named gaps, not a legacy pass.
const FIVE_MATERIAL_CLASSES = Object.freeze(['方案卡', '质询', '冷读', '对抗', '真实答复']);
const FIVE_MATERIAL_CLASS_PATTERN = FIVE_MATERIAL_CLASSES.join('|');
const FIVE_MATERIAL_HEADING = '五件同包原件';
const fiveMaterialHeadingPattern = id => new RegExp(`^###\\s*包\\s*${Number(id)}(?!\\d)(?:\\s*${FIVE_MATERIAL_HEADING})?\\s*$`);
function convergencePointerRefs(decision) {
  return [...new Set([...String(decision ?? '').matchAll(/`(quality\/evidence\/[^`\n]*convergence-checklist[^`\n]*\.md)`/g)].map(match => match[1]))];
}
// Single failure predicate shared by check-stage-steps and run-checks, so a gap
// that fails one entry cannot stay green in the other.
// Single source of convergence failures. Both public exits and the direction
// predicate read this list; no second hand-copied list may narrow or widen it.
const CONVERGENCE_FAILURE_PATTERNS = Object.freeze([
  /聊天呈现未取得/, /卡片摘要不符/, /缺少?真实问答指针/, /冷读五问未绑定/,
  /缺冷读记录/, /缺冷读原件/, /收敛格缺当前卡节/, /冷读读者未声明独立/,
  /冷读五问不全/, /冷读六问不全/, /冷读结论未写五问全答出/, /冷读结论未写六问全答出/,
  /冷读原件未绑定卡摘要/, /冷读原件摘要不符/, /修订未复读/, /先设计后提问缺证/,
  /冷读原件读的卡与当前卡节不一致/, /卡片摘要与冷读原件不一致/,
  /十一格/, /配套与影响/, /冷读六问/, /对抗九问/, /六问全答出/, /阻塞项/,
  /轮次/, /第三轮/, /两轮/, /第二轮/, /复读/, /换读者/, /同一审查者/, /审查者与设计者/,
  /方案卡形状不可读/, /缺一卡一次冷读/, /缺一次冷读/, /轻档缺收敛清单/, /小改/,
  /UI设计源首问/, /证据标签非原件/, /证据缺当前原件/, /引用旧清单/,
]);
// A package row is named by its own text (for example "5 复读对照"), so a
// report-only hint can contain failure-looking words. The hint is dropped here
// before any failure pattern reads the string; it never names an evidence or
// direction failure on its own. Real gaps keep their own entries and still fail.
const REPORT_ONLY_GAP_PATTERN = /讨论原件缺质询/;
// Direction-only material failures. The evidence table is judged before this
// one, so a gap matching both stays an evidence failure (which fails at every
// stage) instead of relaxing to the direction-only rule.
const DIRECTION_MATERIAL_PATTERNS = Object.freeze([
  /收敛清单缺指针/, /收敛清单指针候选数/, /权威模块集合未取得或重复（已声明收敛）/,
  /收敛清单不可读/, /收敛清单越界/,
  new RegExp(`包 \\d+ (?:${FIVE_MATERIAL_CLASS_PATTERN})：`),
  /包 \d+ 同包五件：/,
]);
export function isConvergenceEvidenceFailure(gap) {
  const text = String(gap);
  if (REPORT_ONLY_GAP_PATTERN.test(text)) return false;
  return CONVERGENCE_FAILURE_PATTERNS.some(pattern => pattern.test(text));
}
function isDirectionMaterialFailure(gap) {
  const text = String(gap);
  if (REPORT_ONLY_GAP_PATTERN.test(text)) return false;
  return DIRECTION_MATERIAL_PATTERNS.some(pattern => pattern.test(text)) || isConvergenceEvidenceFailure(gap);
}
// P3/AC-P3-009: one frozen name table is the only authority for the readable
// code, the value domain and the exit. The gap text stays a human record; no
// exit reads it. Order matters: report-only first, the machine-generated 未收敛：
// prefix second, the evidence table before the direction table (so a double hit
// cannot relax), then the only-record UNCLASSIFIED fallback (user decision
// 2026-11-25). A code outside the table or a non-array input is a named input
// error, never a silent 0: the user decision covers UNCLASSIFIED only.
const GAP_CODE = Object.freeze({
  PACKAGE_UNCONVERGED: "PACKAGE_UNCONVERGED",
  EVIDENCE_MISSING: "EVIDENCE_MISSING",
  DIRECTION_MATERIAL: "DIRECTION_MATERIAL",
  UNCLASSIFIED: "UNCLASSIFIED",
});
export const GAP_CODES = Object.freeze(Object.values(GAP_CODE));
const GAP_CODE_EXIT = Object.freeze({
  [GAP_CODE.PACKAGE_UNCONVERGED]: 1,
  [GAP_CODE.EVIDENCE_MISSING]: 1,
  [GAP_CODE.DIRECTION_MATERIAL]: "direction",
  [GAP_CODE.UNCLASSIFIED]: 0,
});
export function gapFailureCode(gap) {
  const text = String(gap);
  if (REPORT_ONLY_GAP_PATTERN.test(text)) return GAP_CODE.UNCLASSIFIED;
  if (/^未收敛：/.test(text)) return GAP_CODE.PACKAGE_UNCONVERGED;
  if (CONVERGENCE_FAILURE_PATTERNS.some(pattern => pattern.test(text))) return GAP_CODE.EVIDENCE_MISSING;
  if (DIRECTION_MATERIAL_PATTERNS.some(pattern => pattern.test(text))) return GAP_CODE.DIRECTION_MATERIAL;
  return GAP_CODE.UNCLASSIFIED;
}
export function convergenceExitCode({ stage = null, gap_codes = [] } = {}) {
  if (!Array.isArray(gap_codes)) {
    throw Object.assign(new TypeError(`convergenceExitCode requires gap_codes as an array, got ${typeof gap_codes}`), { code: "GAP_CODES_INVALID" });
  }
  const direction = !stage || stage === "make-decision";
  for (const code of gap_codes) {
    if (!GAP_CODES.includes(code)) {
      throw Object.assign(new TypeError(`unregistered gap code: ${JSON.stringify(code)}`), { code: "GAP_CODE_UNREGISTERED" });
    }
    const rule = GAP_CODE_EXIT[code];
    if (rule === 1) return 1;
    if (rule === "direction" && direction) return 1;
  }
  return 0;
}
// Explicit version boundary. A current package is a bare `### 包 N` block or any
// declaration carrying 轮次; it must record the reviewer, round and reviewed card
// digest, keep eleven card cells, six cold-read questions, nine adversarial
// questions, the same reviewer for both, and at most two rounds (first review +
// one same-reviewer re-read). A current package without 轮次 is a named gap, not
// a skip. The legacy `### 包 N 五件同包原件` block without any 轮次 stays on the
// P1 rules and its historical verdicts are not re-judged here.
// The field names, direction-card labels and per-card precision tiers come from
// the one unit-fields dictionary. This checker only dispatches by card type; it
// never keeps a second field table or a hand-copied precision mapping.
const UNIT_FIELDS_PATH = join(repository, 'skills/unit-kernel/references/unit-fields.json');
const UNIT_CARD_TYPE = '方向卡';
let directionFieldsCache = null;
// Read lazily: the step/receipt checks do not need card fields, and a controlled
// package that only carries this tool plus workflows must not fail at import.
// When a card really is checked, the dictionary must exist and is read for real.
function directionFields() {
  if (directionFieldsCache) return directionFieldsCache;
  const document = JSON.parse(readFileSync(UNIT_FIELDS_PATH, 'utf8'));
  const tiers = new Set(Object.keys(document.tiers ?? {}));
  // Dispatch by unit: only fields the dictionary gives a direction-card precision
  // tier are required cells of the direction card.
  directionFieldsCache = Object.freeze((document.fields ?? [])
    .filter(field => tiers.has(field?.cards?.[UNIT_CARD_TYPE]))
    .map(field => Object.freeze({
      name: field.name,
      label: field.direction_label ?? field.name,
    })));
  return directionFieldsCache;
}
const directionCardCells = () => directionFields().map(field => field.label);
const directionRowLabel = name => directionFields().find(field => field.name === name)?.label ?? name;
const VERSION_COLD_MARKS = Object.freeze(['①', '②', '③', '④', '⑤', '⑥']);
const VERSION_ADVERSARIAL_MARKS = Object.freeze(['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨']);
function declarationField(text, key) {
  return new RegExp(`${key}\\s*[=:：]\\s*([^；;\\s）)]+)`).exec(String(text ?? ''))?.[1] ?? null;
}
function declarationRound(text) {
  const raw = declarationField(text, '轮次');
  return raw && /^\d+$/.test(raw) ? Number(raw) : null;
}
function missingReviewMarks(text, marks) {
  const found = new Set();
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const trimmed = line.trim();
    const circled = /^([①②③④⑤⑥⑦⑧⑨])\s*/.exec(trimmed);
    const numbered = /^(\d+)\.\s*/.exec(trimmed);
    if (circled) found.add(circled[1]);
    else if (numbered && Number(numbered[1]) >= 1 && Number(numbered[1]) <= marks.length) found.add(marks[Number(numbered[1]) - 1]);
  }
  return marks.filter(mark => !found.has(mark));
}
function reviewIdentity(text) {
  const value = label => new RegExp(`^\\s*[-*]?\\s*${label}\\s*[:：]\\s*(.+)$`, 'm').exec(String(text ?? ''))?.[1]?.trim() ?? null;
  const reviewer = value('reviewer');
  const designer = value('designer');
  const round = value('round');
  const digest = /^\s*[-*]?\s*reviewed_card_sha256\s*[:：]\s*([0-9a-f]{64})/m.exec(String(text ?? ''))?.[1] ?? null;
  return { reviewer, designer, round: round && /^\d+$/.test(round) ? Number(round) : null, digest };
}
function cardTableCells(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const start = lines.findIndex(line => /^\|\s*格\s*\|/.test(line));
  if (start >= 0) {
    const cells = [];
    for (let index = start + 2; index < lines.length && /^\|/.test(lines[index]); index += 1) {
      const first = lines[index].split('|').slice(1, -1).map(cell => cell.trim())[0];
      if (first) cells.push(first);
    }
    return cells;
  }
  // Heading-style cards are a real card shape: `### 一句话结果` or `1. 一句话结果`.
  // Read the declared cell titles; never silently skip the eleven-cell check.
  const cells = [];
  for (const line of lines) {
    const heading = /^#{2,4}\s*(?:格[：:]\s*)?(?:\d+\.\s*)?([^\s#：:]+)/.exec(line.trim());
    const numbered = /^(\d+)\.\s*([^\s：:]+)/.exec(line.trim());
    const name = heading ? heading[1] : (numbered ? numbered[2] : null);
    if (name && directionCardCells().includes(name)) cells.push(name);
  }
  return cells.length ? cells : null;
}
function versionedReviewGaps({ id, block, taskPath, taskName, cardText }) {
  const packageId = String(Number(id));
  const name = taskName || `包 ${packageId}`;
  const gaps = [], errors = [];
  const push = detail => {
    gaps.push(`包 ${packageId} ${detail}`);
    errors.push(`${name}: ${detail}`);
  };
  const linesOfBlock = String(block ?? '').split(/\r?\n/);
  const lineOf = cls => linesOfBlock.find(line => new RegExp(`^-\\s*当前${cls}\\s*[：:]`).test(line.trim())) ?? '';
  const lineNamed = label => linesOfBlock.find(line => new RegExp(`^-\\s*${label}\\s*[：:]`).test(line.trim())) ?? '';
  const coldLine = lineOf('冷读'), adversarialLine = lineOf('对抗');
  const coldRound = declarationRound(coldLine), adversarialRound = declarationRound(adversarialLine);
  if (coldRound === null || adversarialRound === null) {
    push('冷读或对抗缺轮次（新版完成判据要求记录首审与复读轮次）');
    return { gaps, errors };
  }
  if (coldRound !== adversarialRound) push(`冷读与对抗轮次不一致（${coldRound}/${adversarialRound}）`);
  const currentRound = Math.max(coldRound, adversarialRound);
  if (currentRound > 2) push(`第三遍超出两遍上限（当前遍次 ${currentRound}；两遍是同一上限，归内核 R1）`);
  const coldRef = pointerFields(coldLine).ref, adversarialRef = pointerFields(adversarialLine).ref;
  if (!coldRef || !adversarialRef) {
    push('冷读或对抗缺原件指针');
    return { gaps, errors };
  }
  if (!taskPath) return { gaps, errors };
  let coldText = '', adversarialText = '';
  try { coldText = readTaskOriginal(taskPath, coldRef); }
  catch (error) { push(`冷读原件不可回读（${error.message}）`); }
  try { adversarialText = readTaskOriginal(taskPath, adversarialRef); }
  catch (error) { push(`对抗原件不可回读（${error.message}）`); }
  const cold = reviewIdentity(coldText), adversarial = reviewIdentity(adversarialText);
  if (cold.reviewer && adversarial.reviewer && cold.reviewer !== adversarial.reviewer) {
    push(`冷读与对抗不是同一审查者（${cold.reviewer}/${adversarial.reviewer}）`);
  }
  const reviewer = cold.reviewer || adversarial.reviewer;
  if (reviewer && cold.designer && reviewer === cold.designer) push('审查者与设计者同一身份');
  if (cold.round !== null && cold.round !== coldRound) push(`冷读原件轮次与声明不一致（${cold.round}/${coldRound}）`);
  if (adversarial.round !== null && adversarial.round !== adversarialRound) push(`对抗原件轮次与声明不一致（${adversarial.round}/${adversarialRound}）`);
  // R12：审查原件不再绑定被审版本。这里不据卡节摘要比对判失效：
  // 有效审查后只改卡的解释字，不追签、也不要求第二轮复读。
  if (currentRound >= 2) {
    const firstColdLine = lineNamed('首轮冷读'), firstAdversarialLine = lineNamed('首轮对抗');
    if (!firstColdLine || !firstAdversarialLine) {
      push('第二轮缺首轮冷读或首轮对抗对照');
    } else {
      if ((declarationRound(firstColdLine) ?? declarationRound(firstAdversarialLine)) !== 1) push('首轮对照未记轮次=1');
      const firstColdRef = pointerFields(firstColdLine).ref, firstAdversarialRef = pointerFields(firstAdversarialLine).ref;
      if (!firstColdRef || !firstAdversarialRef) push('首轮对照缺原件指针');
      else if (reviewer) {
        try {
          const firstCold = reviewIdentity(readTaskOriginal(taskPath, firstColdRef));
          const firstAdversarial = reviewIdentity(readTaskOriginal(taskPath, firstAdversarialRef));
          if (firstCold.reviewer && firstCold.reviewer !== reviewer) push(`修订后换读者（首轮 ${firstCold.reviewer}，复读 ${reviewer}）`);
          if (firstAdversarial.reviewer && firstAdversarial.reviewer !== reviewer) push(`修订后换读者（首轮对抗 ${firstAdversarial.reviewer}，复读 ${reviewer}）`);
          // R12：首轮与复读不再按摘要比对判「未变化」；轮次与读者身份仍是判据。
        } catch (error) { push(`首轮对照原件不可回读（${error.message}）`); }
      }
    }
  }
  const missingCold = missingReviewMarks(coldText, VERSION_COLD_MARKS);
  if (missingCold.length) push(`冷读六问不全：少答 ${missingCold.join('')}`);
  if (!/六问全答(?:得)?出/.test(coldText)) push('冷读结论未写六问全答出');
  const missingAdversarial = missingReviewMarks(adversarialText, VERSION_ADVERSARIAL_MARKS);
  if (missingAdversarial.length) push(`对抗九问不全：少答 ${missingAdversarial.join('')}`);
  if (!/阻塞项/.test(adversarialText) || !/处置|无/.test(adversarialText)) push('对抗缺阻塞项或处置记录');
  if (cardText) {
    const cells = cardTableCells(cardText);
    if (!cells) {
      push('方案卡形状不可读：既无「| 格 |」表也无标题式格');
    } else {
      const missingCells = directionCardCells().filter(cell => !cells.includes(cell));
      if (missingCells.length) push(`方案卡十一格不全：缺 ${missingCells.join('、')}`);
      const acceptance = String(cardText).split(/\r?\n/).find(line => new RegExp(`^\\|\\s*${directionRowLabel('验收')}\\s*\\|`).test(line)) ?? '';
      if (acceptance) for (const item of ['通过', '失败', '反例', '证据']) if (!acceptance.includes(item)) push(`方案卡验收四件缺：${item}`);
      const companion = String(cardText).split(/\r?\n/).find(line => new RegExp(`^\\|\\s*${directionRowLabel('配套与写集')}\\s*\\|`).test(line)) ?? '';
      if (companion) for (const item of ['调整', '迁移', '移除', '影响范围']) if (!companion.includes(item)) push(`方案卡配套与影响四项缺：${item}`);
    }
  }
  return { gaps, errors };
}
// Small-route (轻档) thin convergence: one eleven-cell card and one six-question
// cold read, no full three-role set and no adversarial nine. This is the single
// machine definition of the convergence-checklist exception only. The review
// ring's applicability and completion state are never judged here: this file
// only calls runFinalChainCheck (imported at :8), whose report carries them;
// the ring matrix itself lives in final-chain.mjs. The
// full per-package checks do not run on a light route, and a light route
// without a card or a cold read still fails by name.
function lightPackageGaps({ id, body, taskPath, taskName }) {
  const packageId = String(Number(id));
  const name = taskName || `包 ${packageId}`;
  const gaps = [], errors = [];
  const push = detail => {
    gaps.push(`包 ${packageId} ${detail}`);
    errors.push(`${name}/小改: ${detail}`);
  };
  const heading = fiveMaterialHeadingPattern(id);
  const headings = String(body ?? '').split(/\r?\n/).filter(line => heading.test(line)).length;
  if (!headings) {
    push('缺一卡一次冷读声明');
    return { gaps, errors };
  }
  const range = sectionRange(body, heading);
  const block = range.lines.slice(range.start, range.end).join('\n');
  const lineNamed = label => block.split(/\r?\n/)
    .find(line => new RegExp(`^-\\s*(?:当前)?${label}\\s*[：:]`).test(line.trim())) ?? '';
  const cardLine = lineNamed('方案卡');
  const coldLine = lineNamed('冷读');
  if (!cardLine) push('缺当前方案卡');
  if (!coldLine) push('缺一次冷读（当前冷读）');
  if (!taskPath) return { gaps, errors };
  if (cardLine) {
    const [file, anchor] = String(/`([^`]+)`/.exec(cardLine)?.[1] ?? '').split('#');
    if (!file || !anchor) push('方案卡缺本包卡节锚点');
    else {
      try {
        const cardText = anchoredSection(readTaskOriginal(taskPath, file), anchor);
        const cells = cardTableCells(cardText);
        if (!cells) push('方案卡形状不可读：既无「| 格 |」表也无标题式格');
        else {
          const missing = directionCardCells().filter(cell => !cells.includes(cell));
          if (missing.length) push(`方案卡十一格不全：缺 ${missing.join('、')}`);
        }
      } catch (error) { push(`方案卡不可回读（${error.message}）`); }
    }
  }
  if (coldLine) {
    const coldRef = /`([^`]+)`/.exec(coldLine)?.[1];
    if (!coldRef) push('冷读缺原件指针');
    else {
      try {
        const coldText = readTaskOriginal(taskPath, coldRef);
        const missing = missingReviewMarks(coldText, VERSION_COLD_MARKS);
        if (missing.length) push(`冷读六问不全：少答 ${missing.join('')}`);
        if (!/六问全答(?:得)?出/.test(coldText)) push('冷读结论未写六问全答出');
      } catch (error) { push(`冷读原件不可回读（${error.message}）`); }
    }
  }
  return { gaps, errors };
}
function fiveMaterialDeclarationGaps({ id, body, taskPath, taskName, taskId, versioned = false }) {
  const packageId = String(Number(id));
  const name = taskName || `包 ${packageId}`;
  const gaps = [], errors = [];
  const pushGap = (cls, detail) => {
    gaps.push(`包 ${packageId} ${cls}：${detail}`);
    errors.push(`${name}/同包五件: 包 ${packageId} ${cls}：${detail}`);
  };
  const heading = fiveMaterialHeadingPattern(id);
  const headings = String(body ?? '').split(/\r?\n/).filter(line => heading.test(line)).length;
  if (!headings) {
    // When the whole declaration block is absent, every one of the five pieces is
    // missing. Naming only 方案卡 made 「交三件」 and 「一件都没交」 read the same;
    // each class gets its own named gap so the report says which piece is absent.
    for (const cls of FIVE_MATERIAL_CLASSES) pushGap(cls, '缺五件声明');
    return { present: false, gaps, errors };
  }
  if (headings > 1) {
    const detail = '重复声明块';
    return { present: true, gaps: [`包 ${packageId} 同包五件：${detail}`], errors: [`${name}/同包五件: 包 ${packageId} 同包五件：${detail}`] };
  }
  const range = sectionRange(body, heading);
  const block = range.lines.slice(range.start, range.end).join('\n');
  const declared = new Map();
  const linePattern = new RegExp(`^-\\s*(?:当前)?(${FIVE_MATERIAL_CLASS_PATTERN})\\s*[：:]\\s*(.+)$`);
  for (const line of block.split(/\r?\n/)) {
    const match = linePattern.exec(line.trim());
    if (!match) continue;
    declared.set(match[1], [...(declared.get(match[1]) ?? []), match[2]]);
  }
  const field = (text, key) => new RegExp(`${key}\\s*[=:：]\\s*([^；;\\s）)]+)`).exec(String(text ?? ''))?.[1] ?? null;
  // Only real card originals may supply the current card section: the
  // per-package decision-maker card, the convergence card ledger, or a
  // controlled convergence cards file. Any other evidence file (notes,
  // research, design, discussion) is rejected even with a matching heading.
  const isCardOriginal = file => /^quality\/evidence\/decision-maker\/p\d+\/card\.md$/.test(file)
    || /^quality\/evidence\/convergence-cards\.md$/.test(file)
    || /^quality\/evidence\/decision-log-refs\/(?:[^/]*-)?cards(?:-\d+)?\.md$/.test(file)
    || /^quality\/evidence\/convergence\/(?:[^/]+\/)*(?:[^/]*-)?cards(?:-\d+)?\.md$/.test(file)
    || /^quality\/evidence\/convergence\/(?:[^/]+\/)*card\.md$/.test(file);

  let cardBatch = null;
  let cardText = '';
  const historicalBlock = /历史只读|历史版本/.test(String(block ?? ''));
  for (const cls of FIVE_MATERIAL_CLASSES) {
    const entries = declared.get(cls) ?? [];
    if (!entries.length) { pushGap(cls, `缺${cls}当前原件`); continue; }
    if (entries.length > 1) { pushGap(cls, `重复${cls}当前原件`); continue; }
    const value = entries[0];
    const ref = /`([^`]+)`/.exec(value)?.[1] ?? null;
    if (!ref) { pushGap(cls, `缺${cls}指针`); continue; }
    const declaredPackage = field(value, '包');
    // R12：卡节 sha256 只作人读参考，缺失或与当前卡不同都不再判失效。
    const batch = field(value, '批次');
    const declaredTaskExplicit = field(value, '任务');
    const declaredTask = declaredTaskExplicit;
    if (!declaredPackage) { pushGap(cls, '缺包号身份'); continue; }
    if (String(Number(declaredPackage)) !== packageId) { pushGap(cls, `包号不符（声明 ${declaredPackage}）`); continue; }
    if (!batch) { pushGap(cls, '缺批次身份'); continue; }
    if (cls === '方案卡') {
      if (!ref.includes('#')) { pushGap(cls, '缺本包卡节锚点；总确认或整份文件不能代替'); continue; }
      const [file] = ref.split('#');
      if (!isCardOriginal(file)) {
        pushGap(cls, '不是方案卡原件；决策日志、总确认、notes/research/design 等普通证据加锚点不能代卡');
        continue;
      }
      const identity = cardIdentity(ref, null);
      if (!identity.number || identity.number !== packageId || !/工作包/.test(identity.anchor)) {
        pushGap(cls, '锚点未点名本包'); continue;
      }
      // Declared digest/batch are pure declaration facts: compare them before
      // any file read so material-only callers keep the same identity checks.
      cardBatch = batch;
      if (!taskPath) continue;
      let sectionText = null;
      try { sectionText = anchoredSection(readTaskOriginal(taskPath, file), identity.anchor); }
      catch (error) { pushGap(cls, `卡节不可回读（${error.message}）`); continue; }
      if (!sectionText) { pushGap(cls, '卡节不可回读'); continue; }
      const headingMatch = /^#{2,6}\s*工作包\s*(\d+)(?!\d)/.exec(sectionText.split(/\r?\n/)[0]);
      if (!headingMatch || Number(headingMatch[1]) !== Number(id)) {
        pushGap(cls, '卡节标题不是本包 ## 工作包 N'); continue;
      }
      // R12：不再把卡节摘要当版本绑定。
      cardText = sectionText;
      continue;
    }
    if (!declaredTask) { pushGap(cls, '缺任务身份'); continue; }
    if (taskId && declaredTask !== taskId) { pushGap(cls, `任务不符（声明 ${declaredTask}）`); continue; }
    // R12：原件与方案卡的卡节摘要一致性不再判失效。
    if (cardBatch && batch !== cardBatch) { pushGap(cls, '批次与方案卡不一致'); continue; }
    if (!taskPath) continue;
    let text;
    try { text = readTaskOriginal(taskPath, ref.split('#')[0]); }
    catch (error) { pushGap(cls, `原件不可回读（${error.message}）`); continue; }
    const actualTask = field(text, '任务'), actualPackage = field(text, '包');
    const actualBatch = field(text, '批次');
    if (!actualTask) { pushGap(cls, '原件缺任务身份'); continue; }
    if (actualTask !== declaredTask) { pushGap(cls, `原件任务不符（声明 ${actualTask}）`); continue; }
    if (!actualPackage) { pushGap(cls, '原件缺包号身份'); continue; }
    if (String(Number(actualPackage)) !== packageId) { pushGap(cls, `原件包号不符（声明 ${actualPackage}）`); continue; }
    if (!actualBatch) { pushGap(cls, '原件缺批次身份'); continue; }
    if (actualBatch !== batch) { pushGap(cls, '原件批次不符'); continue; }
    // R12：原件的卡节摘要不再与方案卡比对；身份用任务/包/批次三项核。
  }
  const declaresRound = ['冷读', '对抗'].some(cls => (declared.get(cls) ?? []).some(value => /轮次\s*[=:：]/.test(value)));
  if (!historicalBlock && (versioned || declaresRound)) {
    const version = versionedReviewGaps({ id, block, taskPath, taskName, cardText });
    gaps.push(...version.gaps);
    errors.push(...version.errors);
  }
  return { present: true, gaps, errors };
}
function declarationBlock(body, id) {
  const heading = fiveMaterialHeadingPattern(id);
  const range = sectionRange(body, heading);
  return range ? range.lines.slice(range.start, range.end).join('\n') : '';
}
// A light package keeps only one card and one cold read in its own block; it
// may sit in a normal task. The convergence-checklist exception above is per
// package, not per task: this function only recognises that block's shape and
// judges nothing about the review ring (that judgement only comes from the
// runFinalChainCheck report this file calls at :2308).
function isLightPackageBlock(block) {
  const text = String(block ?? '');
  const hasCard = /^-\s*(?:当前)?方案卡\s*[：:]/m.test(text);
  const hasCold = /^-\s*(?:当前)?冷读\s*[：:]/m.test(text);
  const hasFullRoles = /^-\s*(?:当前)?(?:质询|对抗|真实答复)\s*[：:]/m.test(text);
  const declaresSmall = /(?:^|\n)\s*[-*]?\s*(?:路线|级别)\s*[:：]\s*(?:小改|轻档|small)|(?:^|\n)\s*历史只读\s*[:：]\s*否/m.test(text);
  return hasCard && hasCold && !hasFullRoles && declaresSmall;
}
// Shared checklist entry for the task-path-only public exit. It reads the same
// table rows and calls the same declaration/versioned parser as the material
// entry; run-checks must not carry its own id regex or path literal.
export function convergenceChecklistGaps({ taskPath, taskId, body, level = null }) {
  const gaps = [];
  // Current version marker: a round field, or the bare `### 包 N` block that
  // the new default uses. The legacy `### 包 N 五件同包原件` block stays on the
  // P1 rules; a current bare block without rounds is a named gap, not a skip.
  const versioned = /轮次\s*[=:：]|(?:^|\n)\s*round\s*[:：]/m.test(String(body ?? ''))
    || /^###\s*包\s*\d+\s*$/m.test(String(body ?? ''));
  // Historical five-column ledgers stay read-only: their state is reported, but
  // the current five-material/round contract is not re-applied to old rows.
  const fiveColumn = /^\|\s*包\s*\|\s*状态\s*\|/m.test(String(body ?? ''));
  const rows = String(body ?? '').split(/\r?\n/).filter(line => /^\|\s*\d+/.test(line));
  for (const line of rows) {
    const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
    const id = /^(\d+)/.exec(cells[0] ?? '')?.[1];
    if (!id) continue;
    if (!cells.includes('已收敛')) {
      gaps.push(`未收敛：${cells[0]}`);
      continue;
    }
    const block = declarationBlock(body, id);
    if (level === 'small' || isLightPackageBlock(block)) {
      const light = lightPackageGaps({ id, body, taskPath, taskName: cells[0] });
      gaps.push(...light.gaps);
      continue;
    }
    if (fiveColumn) continue;
    const result = fiveMaterialDeclarationGaps({ id, body, taskPath, taskName: cells[0], taskId, versioned });
    gaps.push(...result.gaps);
  }
  return [...new Set(gaps)];
}
// Single exported seam for the two internal readers. run-checks imports this
// object instead of copying the pointer, class or failure lists.
export function directionMaterialApi() {
  return { convergencePointerRefs, convergenceChecklistGaps, coldReadGaps, fiveMaterialDeclarationGaps, isDirectionMaterialFailure, isConvergenceEvidenceFailure, gapFailureCode, convergenceExitCode, GAP_CODES, fiveMaterialHeading: FIVE_MATERIAL_HEADING, lightPackageGaps };
}
// A skill read is evidence only when the host opened the declared file in the
// current call. The host keeps the returned section. The event still binds
// the whole installed original. Reopening it can disprove a receipt, never
// replace a missing receipt or supply a missing section in the capture.
const SKILL_LOAD_EVENT_KEYS = ['at', 'bytes', 'sha256', 'skill_path', 'stage', 'step'];
const skillLoadFailure = reason => ({ ok: false, reason });
function skillRefParts(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  const separator = raw.indexOf('#');
  return separator < 0 ? { file: raw, anchor: null } : { file: raw.slice(0, separator), anchor: raw.slice(separator + 1) || null };
}
// P3 designated steps: the step table's own method file is a real skill file
// with a jumpable anchor, not the stage's default method. The map is the one
// machine-readable copy of the P3 card table; a missing declaration must fail
// here by name instead of silently falling back to workflows/<stage>/SKILL.md.
const BREAKDOWN_METHOD_REF = Object.freeze({ file: 'skills/task-breakdown/SKILL.md', anchor: 'breakdown-method' });
const DESIGNATED_STEP_SKILLS = new Map([
  ['make-decision:4', { file: 'skills/task-breakdown/SKILL.md', anchor: 'breakdown-method' }],
  ['build-plan:1', { file: 'skills/task-breakdown/SKILL.md', anchor: 'breakdown-method' }],
  ['build-prd:1', { file: 'skills/task-breakdown/SKILL.md', anchor: 'breakdown-method' }],
  ['make-decision:9', { file: 'skills/decision-maker/SKILL.md', anchor: 'package-convergence' }],
  ['build-prd:4', { file: 'skills/task-maker/SKILL.md', anchor: 'expand-task-section' }],
  ['build-plan:6', { file: 'skills/phase-maker/SKILL.md', anchor: '八步' }],
  ['build-code:2', { file: 'skills/run-phase/SKILL.md', anchor: 'step-write-red-tests' }],
  ['build-code:3', { file: 'skills/run-phase/SKILL.md', anchor: 'step-implement-change' }],
  ['build-code:4', { file: 'skills/run-phase/SKILL.md', anchor: 'step-inspect-and-route-actual-tests' }],
  ['build-code:5', { file: 'skills/run-phase/SKILL.md', anchor: 'step-run-tests' }],
  ['build-code:6', { file: 'skills/run-phase/SKILL.md', anchor: 'step-inspect-acceptance-and-ui' }],
  ['build-code:7', { file: 'skills/run-phase/SKILL.md', anchor: 'step-scan-diff' }],
  ['build-code:8', { file: 'skills/run-phase/SKILL.md', anchor: 'step-review-change' }],
  ['build-code:9', { file: 'skills/run-phase/SKILL.md', anchor: 'step-analyze-review-findings' }],
]);
// The P3 table applies to the canonical stage table only. Every flow table
// (workflows/<stage>/flows/<level>/steps.json, any level) keeps its own step 9
// and must not inherit the canonical declaration by stage/step number alone;
// the guard below keys on the exact canonical source, not on the level name.
// P2/T003: the root, normal and planning tables each carry one translation step.
// Its missing skill declaration and its missing current read are named separately
// in both reading modes (whole stage and --card). The light flow, build-plan,
// build-prd and every other step keep the previous report semantics; this map is
// not a second P3 designated table and does not feed designatedSkillFor.
const TRANSLATION_STEP_SOURCES = new Map([
  ['workflows/make-decision/steps.json', { step_id: 4, step_slug: 'outline-revision-check' }],
  ['workflows/make-decision/flows/normal/steps.json', { step_id: 4, step_slug: 'module-convergence' }],
  ['workflows/make-decision/flows/planning/steps.json', { step_id: 4, step_slug: 'outline-revision' }],
  ['workflows/make-decision/flows/small/steps.json', { step_id: 4, step_slug: 'convergence' }],
]);
// P3/T010–T011 — the breakdown artifact is one directory, not one file. The
// three sections are judged after merging every .md under
// quality/evidence/breakdown/; a missing section, a placeholder item, a
// one-direction coverage or a package card without its fourth item is a named
// gap on the translation step. A skill read receipt only proves the method file
// was opened, which is exactly the form-over-substance reading this replaces.
const BREAKDOWN_DIRECTORY = 'quality/evidence/breakdown';
export const BREAKDOWN_SECTION_LABELS = Object.freeze({ intent: '意图翻译', coverage: '覆盖', cards: '每包人话卡' });
const BREAKDOWN_SECTION_RULES = Object.freeze([
  { key: 'intent', label: BREAKDOWN_SECTION_LABELS.intent, heading: /^(?:[一二三四五六七八九十]+、)?(?:逐条)?意图翻译/ },
  { key: 'coverage', label: BREAKDOWN_SECTION_LABELS.coverage, heading: /^(?:[一二三四五六七八九十]+、)?(?:第\s*8\s*条\s*)?覆盖(?:(?:（双向差集）)|双向差集)?$/ },
  { key: 'cards', label: BREAKDOWN_SECTION_LABELS.cards, heading: /^(?:[一二三四五六七八九十]+、)?(?:每包|逐包)人话卡/ },
]);
const BREAKDOWN_PLACEHOLDERS = Object.freeze(['无', '待定', '同上', '见上', '略']);
// The four items' authoritative text is the decision-log 需求意图表 (P-001
// 正本). `## 需求 N` headings in the breakdown files are only the writing
// shape: they prove the requirement was written down, not that it falls back
// into the breakdown directory as a second judge source.
const INTENT_TRANSLATION_ITEMS = Object.freeze(['根本问题', '什么才算真被解决', '理解错的样子', '预期方案']);
const PACKAGE_CARD_MARKS = Object.freeze(['①', '②', '③', '④']);
const PACKAGE_CARD_ITEM_LABELS = Object.freeze({ '①': '第一样', '②': '第二样', '③': '第三样', '④': '第四样' });
function breakdownPlaceholder(value) {
  const text = String(value ?? '').replace(/[\s*`#。！？；：，、（）()「」""'']/g, '');
  return !text || BREAKDOWN_PLACEHOLDERS.includes(text);
}
// Headings are read outside fenced code only, and each heading carries its own
// body (until the next heading of the same or higher level) so a section
// includes its sub-headings. This is a reader, not a second markdown parser.
function markdownHeadings(body) {
  const lines = String(body ?? '').split(/\r?\n/);
  const fenced = [];
  let open = null;
  for (const line of lines) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!open) open = marker[1];
      else if (marker[1][0] === open[0] && marker[1].length >= open.length) open = null;
    }
    fenced.push(open !== null);
  }
  const headings = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (fenced[index]) continue;
    const match = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(lines[index]);
    if (match) headings.push({ level: match[1].length, text: match[2].trim(), start: index });
  }
  for (let index = 0; index < headings.length; index += 1) {
    let end = lines.length;
    for (let next = index + 1; next < headings.length; next += 1) {
      if (headings[next].level <= headings[index].level) { end = headings[next].start; break; }
    }
    headings[index].end = end;
  }
  return { lines, headings };
}
// `#### 需求意图表` blocks, one requirement per `##### 需求 N`; the four items
// are the fixed labels from skills/task-breakdown/SKILL.md#intent-translation.
function intentRequirementTable(decision) {
  const { lines, headings } = markdownHeadings(decision);
  const requirements = [];
  for (const table of headings.filter(heading => /^需求意图表/.test(heading.text))) {
    for (const heading of headings) {
      if (heading.start <= table.start || heading.start >= table.end || heading.level <= table.level) continue;
      const match = /^需求\s*(\d+)\s*[：:]?\s*(.*)$/.exec(heading.text);
      if (!match) continue;
      const items = new Map();
      for (let index = heading.start + 1; index < heading.end; index += 1) {
        const item = /^-\s*\*\*(根本问题|什么才算真被解决|理解错的样子|预期方案)\*\*\s*[：:]\s*(.*)$/.exec(lines[index]);
        if (!item) continue;
        let value = item[2];
        for (let next = index + 1; next < heading.end; next += 1) {
          const continuation = lines[next];
          if (!continuation.trim() || /^(?:#{1,6}\s|-\s|\||>)/.test(continuation)) break;
          value += `\n${continuation.trim()}`;
        }
        items.set(item[1], value.trim());
      }
      requirements.push({ id: match[1], title: match[2].trim(), items });
    }
  }
  return requirements;
}
function breakdownIntentSections(files) {
  // Per-requirement sections written in the breakdown directory. The merged
  // directory view decides: an older incomplete copy and a newer complete copy
  // are allowed to coexist, and a requirement counts only when at least one
  // `## 需求 N` section carries all four items with real bodies.
  const byId = new Map();
  for (const file of files) {
    if (!file) continue;
    for (const heading of file.headings) {
      const match = /^需求\s*(\d+)\s*[：:]?\s*(.*)$/.exec(heading.text);
      if (!match) continue;
      const items = new Map();
      for (let index = heading.start + 1; index < heading.end; index += 1) {
        const item = /^-\s*\*\*(根本问题|什么才算真被解决|理解错的样子|预期方案)\*\*\s*[：:]\s*(.*)$/.exec(file.lines[index]);
        if (!item) continue;
        let value = item[2];
        for (let next = index + 1; next < heading.end; next += 1) {
          const continuation = file.lines[next];
          if (!continuation.trim() || /^(?:#{1,6}\s|-\s|\||>)/.test(continuation)) break;
          value += `\n${continuation.trim()}`;
        }
        items.set(item[1], value.trim());
      }
      if (!byId.has(match[1])) byId.set(match[1], []);
      byId.get(match[1]).push({ file: file.name, title: match[2].trim(), items });
    }
  }
  return byId;
}
// Current draft per section: the file whose name carries the largest number.
// The last standalone number wins so a dated `2026-12-06-004-...` sorts by 004.
function breakdownDraftOrdinal(name) {
  const matches = [...String(name).matchAll(/(?:^|[-_])(\d{2,})(?=[-_.]|$)/g)];
  return matches.length ? Number(matches.at(-1)[1]) : null;
}
function breakdownPackageDirectory(decision) {
  const { lines, headings } = markdownHeadings(decision);
  const directory = headings.find((heading) => /包目录/.test(heading.text));
  if (!directory) return null;
  const packages = new Set();
  for (const heading of headings) {
    if (heading.start <= directory.start || heading.start >= directory.end || heading.level <= directory.level) continue;
    const match = /^包\s*(\d+)\s*[：:]/.exec(heading.text);
    if (match) packages.add(Number(match[1]));
  }
  // The canonical package directory is a table (`| 包 1 | ...`), not headings;
  // read both shapes so the real decision-log is not judged as an empty set.
  for (let index = directory.start + 1; index < directory.end; index += 1) {
    const line = lines[index];
    if (!/^\s*\|/.test(line)) continue;
    const match = /^包\s*(\d+)$/.exec((line.split('|').slice(1, -1).map((cell) => cell.trim())[0] ?? '').replace(/`/g, ''));
    if (match) packages.add(Number(match[1]));
  }
  return packages;
}
export function breakdownArtifactCheck({ taskPath, materialRoot }) {
  const three = BREAKDOWN_SECTION_RULES.map(rule => rule.label).join('、');
  if (typeof taskPath !== 'string' || !taskPath) {
    return { gaps: [`拆包产物缺：任务根未取得，读不到 ${BREAKDOWN_DIRECTORY}/；第 2 步必须交三节：${three}`], sections: [], readout: null };
  }
  const directory = resolve(taskPath, BREAKDOWN_DIRECTORY);
  // The breakdown must really live inside the task root: statSync/readFileSync
  // follow symlinks, so a link to a directory outside the task would otherwise
  // supply the three sections and pass the gate (F3, 2026-12-06 review).
  let taskRoot;
  try { taskRoot = realpathSync(taskPath); }
  catch (error) {
    return { gaps: [`拆包产物缺：任务根不可解析（${error.code ?? error.message}），无法证明 ${BREAKDOWN_DIRECTORY}/ 在任务根内；第 2 步必须交三节：${three}`], sections: [], readout: null };
  }
  // `path.relative` answers '' for the root itself and never yields a leading
  // '..' for a descendant; a sibling like `<root>-other` therefore cannot pass
  // the way a bare startsWith() would allow.
  const insideTaskRoot = target => {
    const rest = relative(taskRoot, target);
    return rest === '' || (!rest.startsWith('..') && !isAbsolute(rest));
  };
  let names;
  try {
    const link = lstatSync(directory);
    if (link.isSymbolicLink()) {
      return { gaps: [`拆包产物缺：${BREAKDOWN_DIRECTORY}/ 是符号链接，不是任务根内的真实目录（不在任务根内）；第 2 步必须交三节：${three}`], sections: [], readout: null };
    }
    if (!statSync(directory).isDirectory()) throw Object.assign(Error('不是目录'), { code: 'ENOTDIR' });
    const real = realpathSync(directory);
    if (!insideTaskRoot(real)) {
      return { gaps: [`拆包产物缺：${BREAKDOWN_DIRECTORY}/ 解析到任务根之外（${real}），不在任务根内；第 2 步必须交三节：${three}`], sections: [], readout: null };
    }
    names = readdirSync(directory).filter(name => name.endsWith('.md')).sort();
  } catch (error) {
    return { gaps: [`拆包产物缺：${BREAKDOWN_DIRECTORY}/ 目录不可读（${error.code ?? error.message}）；第 2 步必须交三节：${three}`], sections: [], readout: null };
  }
  if (!names.length) {
    return { gaps: [`拆包产物缺：${BREAKDOWN_DIRECTORY}/ 下没有 .md 产物；第 2 步必须交三节：${three}`], sections: [], readout: null };
  }
  // Same rule one level down: a .md that links outside the task root is a named
  // gap, not a readable artifact. Bad links also block the stage readout, since
  // the directory as a whole is then not a real in-task breakdown.
  const outsideLinks = names.filter(name => {
    try {
      if (!lstatSync(join(directory, name)).isSymbolicLink()) return false;
      return !insideTaskRoot(realpathSync(join(directory, name)));
    } catch { return true; }
  });
  if (outsideLinks.length) {
    return { gaps: outsideLinks.map(name => `拆包产物缺：${BREAKDOWN_DIRECTORY}/${name} 是指向任务根之外（不在任务根内）的符号链接，不算拆包产物`), sections: [], readout: null };
  }
  const gaps = [];
  const sections = BREAKDOWN_SECTION_RULES.map(rule => ({ rule, hits: [] }));
  const files = names.map(name => {
    try { return { name, ...markdownHeadings(readFileSync(join(directory, name), 'utf8')) }; }
    catch (error) {
      gaps.push(`拆包产物缺：${BREAKDOWN_DIRECTORY}/${name} 不可读（${error.code ?? error.message}），不把读不到当不存在`);
      return null;
    }
  });
  for (const file of files) {
    if (!file) continue;
    for (const heading of file.headings) {
      for (const section of sections) if (section.rule.heading.test(heading.text)) section.hits.push({ file, heading });
    }
  }
  // Each section is judged from its own current draft only: three sections may
  // come from different files, and an older draft never accumulates gaps into
  // the current judgment. A tie at the top number is named, not silently picked.
  for (const section of sections) {
    if (!section.hits.length) {
      gaps.push(`拆包产物缺：${section.rule.label}（${BREAKDOWN_DIRECTORY}/ 内没有以「${section.rule.label}」为题的节）`);
      continue;
    }
    const candidates = [...new Map(section.hits.map(hit => [hit.file.name, hit.file])).values()]
      .map(file => ({ file, ordinal: breakdownDraftOrdinal(file.name) }))
      .filter(item => item.ordinal !== null);
    if (!candidates.length) {
      gaps.push(`拆包产物缺：${section.rule.label}（${BREAKDOWN_DIRECTORY}/ 内该节的候选文件都没有可解析编号，无法判定当前稿）`);
      section.hits = [];
      continue;
    }
    const max = Math.max(...candidates.map(item => item.ordinal));
    const top = candidates.filter(item => item.ordinal === max);
    if (top.length > 1) {
      gaps.push(`拆包产物缺：${section.rule.label} 当前稿不唯一：AMBIGUOUS_CURRENT_DRAFT（${top.map(item => item.file.name).join('、')} 都是最大编号 ${max}）`);
      section.hits = [];
      continue;
    }
    section.current = top[0].file;
    section.hits = section.hits.filter(hit => hit.file === section.current);
  }
  const intent = sections.find(section => section.rule.key === 'intent');
  if (intent.hits.length) {
    let decision = null;
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch { decision = null; }
    if (decision === null) gaps.push('拆包产物缺：意图翻译（读不到 decision-log.md 的需求意图表，四件没有判据源）');
    else {
      const requirements = intentRequirementTable(decision);
      if (!requirements.length) gaps.push('拆包产物缺：意图翻译（decision-log.md 里没有「需求意图表」正本，四件没有判据源）');
      const written = breakdownIntentSections(intent.current ? [intent.current] : []);
      for (const requirement of requirements) {
        // The authoritative four items are judged in the decision-log table.
        for (const item of INTENT_TRANSLATION_ITEMS) {
          const value = requirement.items.get(item);
          if (value === undefined) gaps.push(`拆包产物缺：意图翻译（需求 ${requirement.id}「${requirement.title}」缺「${item}」）`);
          else if (breakdownPlaceholder(value)) gaps.push(`拆包产物缺：意图翻译（需求 ${requirement.id}「${requirement.title}」的「${item}」只有占位词「${value.trim().replace(/\n/g, ' ')}」）`);
        }
        // The breakdown directory must also carry a formed section for it: a
        // shell that keeps only the heading is exactly the "形式通过" failure.
        const candidates = written.get(requirement.id) ?? [];
        const formed = candidates.find(section => INTENT_TRANSLATION_ITEMS.every(item => section.items.has(item) && !breakdownPlaceholder(section.items.get(item))));
        if (!formed) {
          const label = candidates[0]?.file ?? '拆包目录';
          const missing = INTENT_TRANSLATION_ITEMS.filter(item => !candidates.some(section => section.items.has(item) && !breakdownPlaceholder(section.items.get(item))));
          gaps.push(candidates.length
            ? `拆包产物缺：意图翻译（需求 ${requirement.id}「${requirement.title}」的${label}小节缺 ${missing.join('、') || '可判正文'} 或只有占位词）`
            : `拆包产物缺：意图翻译（${BREAKDOWN_DIRECTORY}/ 内没有需求 ${requirement.id} 的小节）`);
        }
      }
    }
  }
  const coverage = sections.find(section => section.rule.key === 'coverage');
  if (coverage.hits.length) {
    const table = coverage.hits.some(hit => hit.file.headings.some(heading =>
      heading.start > hit.heading.start && heading.start < hit.heading.end && /覆盖表/.test(heading.text)));
    if (!table) gaps.push(`拆包产物缺：覆盖缺覆盖表（${BREAKDOWN_DIRECTORY}/ 的覆盖节没有可回读的覆盖表；分母不能只靠正文）`);
    for (const direction of [
      { key: '方向一', heading: /方向一|源\s*[−-]\s*覆盖/ },
      { key: '方向二', heading: /方向二|覆盖\s*[−-]\s*源/ },
    ]) {
      const found = [];
      for (const hit of coverage.hits) {
        for (const heading of hit.file.headings) {
          if (heading.start <= hit.heading.start || heading.start >= hit.heading.end) continue;
          if (direction.heading.test(heading.text)) found.push({ file: hit.file, heading });
        }
      }
      if (!found.length) { gaps.push(`拆包产物缺：覆盖缺${direction.key}（${BREAKDOWN_DIRECTORY}/ 的覆盖节没有「${direction.key}」；两个方向的差集都要重算）`); continue; }
      // The conclusion must state an empty difference or name at least one
      // uncovered item. 「差集 = 非空」（or 具名／未覆盖）only repeats that the
      // difference is not empty, so it is a placeholder, not a recomputed
      // difference: the reader cannot tell which item is missing. Empty is
      // still accepted (∅/空集/为空/无); a non-empty difference must carry an
      // identifier, either inline or as the list right under the conclusion.
      const bare = (value) => value.replace(/[*_`"'“”‘’（）()\s。.；;，,、:：]/g, '');
      const differenceState = (value) => {
        // Keep the parenthetical emptiness evidence: `∅（…）` is still empty.
        const head = value.trim().replace(/^[*_`\s"“”]+/, '');
        const headText = head.replace(/[*_`\s]+$/g, '');
        if (/^∅/.test(head)) return 'empty';
        if (/^(?:空集|为空|空|无(?:差异)?)(?:$|[\s（(：:，,。.；;)）])/.test(headText)) return 'empty';
        // 编号加缺什么：需求 12／包 3／R-012／FR-…／AC-…／P1 或反引号里的具名项。
        if (/`[^`]+`|(?:需求|包|条目|编号)\s*[0-9]+|(?:R|FR|AC|P)[-_]?[0-9]+[A-Za-z0-9_-]*|#[0-9]+/i.test(value)) return 'named';
        const tail = bare(headText);
        if (!tail || /^(?:非空|未覆盖|具名|待定|待补|tbd|有|若干|见上|同上|略)$/i.test(tail)) return 'placeholder';
        return 'unnamed';
      };
      const directionConclusion = ({ file, heading }) => {
        const lines = file.lines;
        let firstReason = null;
        for (let index = heading.start + 1; index < heading.end; index += 1) {
          const line = lines[index];
          if (!/差集/.test(line) || !/[=＝]/.test(line)) continue;
          const value = line.replace(/^.*?[=＝]/, '');
          const state = differenceState(value);
          if (state === 'empty' || state === 'named') return null;
          // A non-empty conclusion may name its items as a list right below it.
          for (let next = index + 1; next < heading.end; next += 1) {
            const item = lines[next].trim();
            if (!item) continue;
            const listed = /^(?:[-*+]|\d+[.、])\s+(.+)$/.exec(item);
            if (listed && differenceState(listed[1]) === 'named') return null;
            break;
          }
          if (firstReason === null) {
            const shown = value.trim().replace(/^[*_`\s]+|[*_`\s]+$/g, '');
            firstReason = state === 'placeholder'
              ? `只写了「${shown || '占位词'}」，没有列出任何未覆盖项`
              : `没有列出具名差集（写成「${shown || '空'}」）`;
          }
        }
        return firstReason ?? '没有一行写明差集空或具名非空';
      };
      const reasons = found.map(directionConclusion);
      if (reasons.every(reason => reason !== null)) gaps.push(`拆包产物缺：覆盖${direction.key}缺结论（${BREAKDOWN_DIRECTORY}/ 的「${direction.key}」${reasons.find(reason => reason !== null)}）`);
    }
  }
  const cards = sections.find(section => section.rule.key === 'cards');
  if (cards.hits.length) {
    const cardPackages = new Set();
    for (const hit of cards.hits) {
      for (const pack of hit.file.headings) {
        if (pack.start <= hit.heading.start || pack.start >= hit.heading.end) continue;
        const match = /^包\s*(\d+)\s*[：:]/.exec(pack.text);
        if (!match) continue;
        cardPackages.add(Number(match[1]));
        const marks = new Map();
        for (let index = pack.start + 1; index < pack.end; index += 1) {
          const stripped = hit.file.lines[index].replace(/^[#>\s*]+/, '').replace(/\*/g, '');
          const mark = PACKAGE_CARD_MARKS.find(candidate => stripped.startsWith(candidate));
          if (!mark || marks.has(mark)) continue;
          // The item body may sit on the mark's own line (`① 根本问题：正文`) or
          // on the following line; both are read. Only the next mark or heading
          // closes the body.
          const inline = stripped.slice(mark.length).trim();
          const bodyLines = inline ? [inline] : [];
          for (let next = index + 1; next < pack.end; next += 1) {
            const raw = hit.file.lines[next];
            const line = raw.replace(/^[#>\s*]+/, '').replace(/\*/g, '');
            if (PACKAGE_CARD_MARKS.some(candidate => line.startsWith(candidate))) break;
            if (/^#{1,6}\s/.test(raw)) break;
            bodyLines.push(raw.trim());
          }
          marks.set(mark, bodyLines.join('').trim());
        }
        for (const mark of PACKAGE_CARD_MARKS) {
          if (!marks.has(mark)) gaps.push(`拆包产物缺：每包人话卡包 ${match[1]} 缺${PACKAGE_CARD_ITEM_LABELS[mark]}（${BREAKDOWN_DIRECTORY}/ 的包 ${match[1]} 只有 ${[...marks.keys()].join('') || '无样'}）`);
          else if (breakdownPlaceholder(marks.get(mark))) gaps.push(`拆包产物缺：每包人话卡包 ${match[1]} 的${PACKAGE_CARD_ITEM_LABELS[mark]}是空壳（正文为空或只有占位词）`);
        }
      }
    }
    if (!cardPackages.size) gaps.push(`拆包产物缺：每包人话卡没有包小节（${BREAKDOWN_DIRECTORY}/ 的人话卡节没有「包 N：」）`);
    // The card package numbers and decision-log's package directory must match
    // in both directions; a missing or extra package is named, never ignored.
    let decision = null;
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch { decision = null; }
    const declared = decision === null ? null : breakdownPackageDirectory(decision);
    if (declared === null) {
      gaps.push('拆包产物缺：每包人话卡（读不到 decision-log.md 的包目录，无法双向核包号）');
    } else {
      for (const number of [...declared].sort((left, right) => left - right)) {
        if (!cardPackages.has(number)) gaps.push(`拆包产物缺：每包人话卡缺包 ${number}（decision-log.md 包目录有、当前稿没有）`);
      }
      for (const number of [...cardPackages].sort((left, right) => left - right)) {
        if (!declared.has(number)) gaps.push(`拆包产物缺：每包人话卡多出包 ${number}（当前稿有、decision-log.md 包目录没有）`);
      }
    }
  }
  const formed = sections.filter(section => section.hits.length)
    .map(section => ({ section: section.rule.label, files: [...new Set(section.hits.map(hit => hit.file.name))].sort() }));
  return {
    gaps,
    sections: formed,
    readout: gaps.length ? null : `拆包产物成形：${formed.map(item => `${item.section}（${item.files.join('、')}）`).join('；')}`,
  };
}
function designatedSkillFor(name, stepId, source) {
  if (source !== `workflows/${name}/steps.json`) return null;
  return DESIGNATED_STEP_SKILLS.get(`${name}:${stepId}`) ?? null;
}
// The step table's own method file: an explicit `skill` declaration wins; a
// flow table resolves to that flow's SKILL, never to the complex root method.
function skillFileFor(source, name, step) {
  const explicit = parseDeclaredSkill(step?.skill);
  if (explicit?.file) return explicit.file;
  const flow = /^workflows\/[^/]+\/flows\/([^/]+)\/steps\.json$/.exec(String(source ?? ''));
  return flow ? `workflows/${name}/flows/${flow[1]}/SKILL.md` : `workflows/${name}/SKILL.md`;
}
// The frozen contract accepts a string (`file#anchor`) or an object with
// `file`/`path` plus `anchor`/`section`; an empty declaration is no declaration.
function parseDeclaredSkill(value) {
  if (typeof value === 'string') return skillRefParts(value);
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const file = [value.file, value.path, value.skill_file, value.skill]
      .find(item => typeof item === 'string' && item.trim())?.trim() ?? '';
    const anchor = [value.anchor, value.section]
      .find(item => typeof item === 'string' && item.trim())?.trim() ?? '';
    return file ? { file, anchor: anchor || null } : null;
  }
  return null;
}
function declaredSkillRef(source, name, step) {
  const explicit = parseDeclaredSkill(step?.skill);
  return { file: skillFileFor(source, name, step), anchor: explicit?.anchor ?? step?.method_anchor ?? null };
}
// A step may carry more than one method entry: `skill` stays the step's primary
// method, `method_refs` adds a second real file#anchor. P3 uses this on the
// make-decision step-4 entry so the breakdown method and the route's original
// author method (for example spec-maker on the normal route) are both declared
// by the same step without inventing a second step table.
function declaredSkillRefs(source, name, step) {
  const refs = [];
  const explicit = parseDeclaredSkill(step?.skill);
  if (explicit?.file) refs.push({ file: explicit.file, anchor: explicit.anchor ?? step?.method_anchor ?? null });
  for (const item of Array.isArray(step?.method_refs) ? step.method_refs : []) {
    const parsed = parseDeclaredSkill(item);
    if (!parsed?.file) continue;
    const ref = { file: parsed.file, anchor: parsed.anchor ?? null };
    if (!refs.some(existing => existing.file === ref.file && existing.anchor === ref.anchor)) refs.push(ref);
  }
  return refs;
}
// Same anchor semantics as the frozen contract: an explicit <a id/name>, a
// `{#id}` suffix, or a heading whose slug matches. Failure names the file and
// anchor at the caller; this helper only answers whether it can jump.
function headingSlugs(heading) {
  const cleaned = heading
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s*\{#[^}]*\}\s*$/, '')
    .replace(/[*_~]/g, '')
    .trim()
    .toLowerCase();
  const slug = cleaned.replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '');
  return [...new Set([slug, slug.replace(/-+/g, '-').replace(/^-|-$/g, '')])];
}
// Only actual Markdown targets participate. Keep offsets in the original text
// so internal line endings and indentation survive the projection verbatim.
function methodSection(text, anchor) {
  if (!anchor) throw Error('步骤方法缺锚，不能以整件代替');
  const targets = [];
  let fence = null, pending = null;
  for (const match of text.matchAll(/^.*$/gm)) {
    const line = match[0];
    if (!line.trim()) continue;
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      continue;
    }
    if (marker) { fence = marker[1]; pending = null; continue; }
    const heading = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    const label = heading?.[2].replace(/^\d+[.)]\s+/, '') ?? numbered?.[1] ?? line;
    const tagText = label.replace(/`+[^`]*`+/g, token => '_'.repeat(token.length));
    const tag = /<a\s+[^>]*?\b(?:id|name)\s*=\s*["']([^"']+)["'][^>]*>[ \t]*(?:<\/a>)?/i.exec(tagText);
    const suffix = /\s*\{#([^}]+)\}\s*$/.exec(tagText);
    if (!heading && !numbered && tag && !/^ {0,3}$/.test(label.slice(0, tag.index))) { pending = null; continue; }
    if (!heading && !numbered && !tag && !suffix) { pending = null; continue; }
    const ids = [tag?.[1], suffix?.[1]].filter(Boolean);
    const standalone = tag && !heading && !numbered && !line.replace(tag[0], '').trim();
    if (pending && (heading || numbered || standalone)) {
      ids.push(...pending.ids);
      targets.pop();
    } else pending = null;
    const title = label.replace(tag?.[0] ?? '', '').trim();
    const names = heading
      ? [heading[2], heading[2].replace(tag?.[0] ?? '', ''), title, ...headingSlugs(heading[2])]
      : numbered ? [line, line.replace(tag?.[0] ?? '', '').replace(/：$/, '').trim()] : [];
    const target = { start: pending?.start ?? match.index, level: heading?.[1].length, numbered: Boolean(numbered), ids, names };
    targets.push(target);
    pending = standalone ? target : null;
  }
  const key = anchor.toLowerCase();
  const matches = values => values.some(value => value.toLowerCase() === key);
  const explicit = targets.filter(item => matches(item.ids));
  const found = explicit.length ? explicit : targets.filter(item => matches(item.names));
  if (!found.length) throw Error(`锚 #${anchor} 在该文件里没有可跳转目标`);
  if (found.length !== 1) throw Error(`锚 #${anchor} 在该文件里有多个目标，无法确定本步节`);
  const [start] = found;
  const next = targets.find(item => {
    if (item.start <= start.start) return false;
    if (start.level) return item.level <= start.level;
    if (start.numbered) return item.level || (item.numbered && (!start.ids.length || item.ids.length));
    return item.level || item.ids.length;
  });
  const body = text.slice(start.start, next?.start).replace(/(?:\r?\n)+$/, '');
  if (!body.replace(/<a\b[^>]*>\s*<\/a>/gi, '').trim()) throw Error(`锚 #${anchor} 只有空标记，缺本步正文`);
  return body;
}
const skillDigest = bytes => createHash('sha256').update(bytes).digest('hex');
export function projectReading(bytes, anchor) {
  const file_sha256 = skillDigest(bytes);
  if (!anchor) return { bytes: bytes.length, sha256: file_sha256, file_bytes: bytes.length, file_sha256 };
  const text = bytes.toString('utf8');
  if (!Buffer.from(text).equals(bytes)) throw Error('步骤原件不是可逆 UTF-8，无法定位正文');
  const body = methodSection(text, anchor);
  return { body, bytes: Buffer.byteLength(body), sha256: skillDigest(body), file_bytes: bytes.length, file_sha256 };
}
export function installedSkillBytes(root, file) {
  if (typeof file !== 'string' || !/^(?:skills|workflows)\/.+\.md$/.test(file) || file.includes('\\')
      || file.split('/').some(part => !part || part === '.' || part === '..')) {
    throw Error(`技能文件路径越界：${file}`);
  }
  const path = resolve(root, file);
  const named = lstatSync(path);
  if (!named.isFile() || named.isSymbolicLink() || realpathSync(path) !== resolve(realpathSync(root), file)) throw Error(`${file} 不是安装根内的普通文件`);
  return readFileSync(path);
}
// Validate the declarations of the selected stage/step projection. Only the
// card and per-step exits enforce this: a whole-stage report keeps its existing
// report-only semantics. A designated step with no declaration is a named
// failure, never a fallback to the stage's default method.
function skillDeclarationGaps({ definitions, name, source, repoRoot }) {
  const gaps = [];
  for (const step of definitions) {
    const designated = designatedSkillFor(name, step.step_id, source);
    const refs = declaredSkillRefs(source, name, step);
    const fail = message => gaps.push(message);
    if (!refs.length) {
      if (!designated) continue;
      fail(`指定步骤缺少 skill 声明：${name} 第 ${step.step_id} 步（${step.step_slug}）的 steps.json 没有可读 skill 字段；期望 ${designated.file}#${designated.anchor}，不能回退阶段默认 ${skillFileFor(source, name)}#${step.method_anchor}`);
      continue;
    }
    let brokenDesignation = false;
    for (const ref of refs) {
      if (!ref.anchor) {
        fail(`指定步骤技能声明缺锚：${name} 第 ${step.step_id} 步（${step.step_slug}）声明了 ${ref.file} 但没有 anchor；技能必须指向真实可跳转的章节`);
        if (designated && ref.file === designated.file) brokenDesignation = true;
        continue;
      }
      if (isAbsolute(ref.file) || ref.file.split(/[\\/]/).includes('..')) {
        fail(`技能文件路径越界：${ref.file}（${name} 第 ${step.step_id} 步 ${step.step_slug}）`);
        if (designated && ref.file === designated.file) brokenDesignation = true;
        continue;
      }
      let stat = null;
      try { stat = lstatSync(resolve(repoRoot, ref.file)); } catch { stat = null; }
      if (!stat || !stat.isFile() || stat.isSymbolicLink()) {
        fail(`技能文件不存在：${ref.file}（${name} 第 ${step.step_id} 步 ${step.step_slug} 声明 ${ref.file}#${ref.anchor}）`);
        if (designated && ref.file === designated.file) brokenDesignation = true;
        continue;
      }
      let body;
      try { body = installedSkillBytes(repoRoot, ref.file); }
      catch (error) {
        fail(`技能文件不可读：${ref.file}（${name} 第 ${step.step_id} 步 ${step.step_slug}：${error.code ?? error.message}）`);
        continue;
      }
      try { projectReading(body, ref.anchor); }
      catch ({ message: problem }) {
        fail(`技能锚不可跳转：${ref.file}#${ref.anchor}（${problem}；${name} 第 ${step.step_id} 步 ${step.step_slug}）`);
        if (designated && ref.file === designated.file && ref.anchor === designated.anchor) brokenDesignation = true;
      }
    }
    const declaredDesignation = designated && refs.some(ref => ref.file === designated.file && ref.anchor === designated.anchor);
    if (designated && !declaredDesignation && !brokenDesignation) {
      fail(`指定步骤技能声明与 P3 卡不符：${name} 第 ${step.step_id} 步期望 ${designated.file}#${designated.anchor}，实际 ${refs.map(ref => `${ref.file}#${ref.anchor ?? ''}`).join('、')}`);
    }
  }
  return { gaps };
}
function stepSkillRefs(source, name, step) {
  const primary = declaredSkillRef(source, name, step);
  return [primary, ...declaredSkillRefs(source, name, step).filter(ref => ref.file !== primary.file || ref.anchor !== primary.anchor)];
}
const isBreakdownMethod = ref => ref?.file === BREAKDOWN_METHOD_REF.file && ref?.anchor === BREAKDOWN_METHOD_REF.anchor;
function cardSkillRef({ taskPath, materialRoot, name, stepId, commit, requested, currentReadReceipt }) {
  const report = runStageStepsCheck({ taskPath, materialRoot, stage: name, step: stepId, card: true, commit, currentReadReceipt });
  const row = report.stages?.find(item => item.stage === name)?.steps?.find(item => item.step_id === stepId);
  const refs = row?.skill_refs ?? [];
  // A file-only request means the card's primary section when another
  // method of that same file is mounted. Auxiliary reads use explicit anchors.
  const target = !requested.anchor && requested.file === row?.skill?.file ? row.skill : requested;
  const candidates = refs.filter(ref => ref.file === target.file && (!target.anchor || ref.anchor === target.anchor));
  if (candidates.length !== 1) {
    throw Error(`技能位置不在当前卡声明内或不唯一：${requested.file}#${requested.anchor ?? ''}；${name} 第 ${stepId} 步声明为 ${refs.map(ref => `${ref.file}#${ref.anchor ?? ''}`).join('、')}`);
  }
  const [declared] = candidates;
  const translation = TRANSLATION_STEP_SOURCES.get(row.source);
  if (translation?.step_id === stepId) {
    if (translation.step_slug !== row.step_slug) throw Error('第 4 步拆包身份与当前路线不符');
    if (isBreakdownMethod(declared) && currentReadReceipt) throw Error('首次读取拆包方法不接受 --current-read-receipt');
    if (!isBreakdownMethod(declared) && !currentReadReceipt) throw Error('第 4 步读取主方法须传 --current-read-receipt=<拆包回执>');
    if (report.reading_skill?.file === declared.file && report.reading_skill.anchor === declared.anchor) {
      if (currentReadReceipt && report.reading_prerequisite !== currentReadReceipt) throw Error('第 4 步主方法只接受直接拆包回执');
      return declared;
    }
  } else if (!currentReadReceipt && report.card?.paths.includes(`${declared.file}#${declared.anchor}`)) return declared;
  throw Error(`当前卡未给出 ${name} 第 ${stepId} 步声明的技能位置：${declared.file}#${declared.anchor ?? ''}；${report.skill_binding?.errors.join('；') ?? ''}`);
}
// A passed receipt is stale when a later capture for the same stage/step exists.
// The later record is never selected as the current identity; it only proves the
// passed one is older. Any capture that carries the read marker but cannot be
// structurally checked stays unresolved rather than silently skipped, because
// it could be the later read.
// Large captures are scanned in chunks (with a marker-length overlap) so a
// marker beyond the head is still found; only a marker absent from the whole
// file means this file cannot be a later read and is safe to skip.
function captureMentionsSkillRead(path) {
  const marker = Buffer.from('--read-step-skill=', 'utf8');
  const chunkBytes = 64 * 1024;
  const fd = openSync(path, 'r');
  try {
    const buffer = Buffer.alloc(chunkBytes);
    let carry = Buffer.alloc(0);
    for (;;) {
      const read = readSync(fd, buffer, 0, buffer.length, null);
      if (read <= 0) return false;
      const window = carry.length ? Buffer.concat([carry, buffer.subarray(0, read)]) : buffer.subarray(0, read);
      if (window.includes(marker)) return true;
      carry = Buffer.from(window.subarray(Math.max(0, window.length - (marker.length - 1))));
    }
  } finally { closeSync(fd); }
}
function laterSkillReadReceipt(taskPath, passedRef, name, stepId, declaredFile, declaredAnchor, passedEnded) {
  if (!Number.isFinite(passedEnded) || typeof taskPath !== 'string' || !isAbsolute(taskPath)) return null;
  let names;
  try { names = readdirSync(resolve(taskPath, 'quality/tests')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  for (const entry of names) {
    if (!entry.endsWith('.json')) continue;
    const ref = `quality/tests/${entry}`;
    if (ref === passedRef) continue;
    let text;
    try {
      if (statSync(resolve(taskPath, ref)).size > 512 * 1024) {
        // Too large to parse as a receipt, but never silently skipped: a marker
        // anywhere in the bytes keeps this capture unresolved (unknown), since
        // it could be the later same-step read.
        if (!captureMentionsSkillRead(resolve(taskPath, ref))) continue;
        return `存在无法核对的读取捕获 ${ref}（超过 512KB 且未完整解析）；不能证明本次回执是最新`;
      }
      text = readFileSync(resolve(taskPath, ref), 'utf8');
    }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (!text.includes('--read-step-skill=')) continue;
    let record;
    try { record = JSON.parse(text); } catch { return `存在无法核对的读取捕获 ${ref}（坏 JSON）；不能证明本次回执是最新`; }
    // Only a successful read of the same step, skill file and anchor is a later
    // read of this step; failed or differently anchored attempts never reject a
    // legitimate current receipt.
    if (record?.exit_code !== 0) continue;
    const argv = Array.isArray(record?.argv) ? record.argv.filter(value => typeof value === 'string') : [];
    const flag = key => argv.find(value => value.startsWith(`--${key}=`))?.slice(key.length + 3) ?? null;
    const requested = skillRefParts(flag('read-step-skill'));
    if (requested.file !== declaredFile) continue;
    if (requested.anchor && requested.anchor !== declaredAnchor) continue;
    if (flag('stage') !== name || flag('step') !== String(stepId)) continue;
    const ended = Date.parse(record.ended_at ?? record.started_at ?? record.at);
    if (!Number.isFinite(ended)) return `存在无法核对的读取捕获 ${ref}（无捕获时点）；不能证明本次回执是最新`;
    if (ended > passedEnded) return `存在更晚的同步骤读取回执 ${ref}（${record.ended_at ?? record.started_at ?? record.at}）；传入的是更早回执`;
  }
  return null;
}
function worktreeIdentity(materialRoot) {
  if (typeof materialRoot !== 'string' || !materialRoot) throw Error('材料根未取得，不能核对真实提交');
  const git = args => execFileSync('git', args, { cwd: materialRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  return { root: realpathSync(git(['rev-parse', '--show-toplevel'])), head: git(['rev-parse', '--verify', 'HEAD^{commit}']) };
}
function taskRelativeBytes(taskPath, ref) {
  const raw = typeof ref === 'string' ? ref.trim() : '';
  if (!raw) throw Error('路径为空');
  const root = realpathSync(taskPath);
  const path = resolve(root, raw);
  const relativeRef = relative(root, path);
  if (!relativeRef || relativeRef === '..' || relativeRef.startsWith('../') || isAbsolute(relativeRef)) throw Error('路径越出任务根');
  if (!relativeRef.startsWith('quality/tests/')) throw Error('只接受本任务 quality/tests/ 下的命令捕获原件');
  const manifest = JSON.parse(readFileSync(resolve(root, 'task.json'), 'utf8'));
  const task = openTask(root, { projectName: manifest.project_name, taskId: manifest.task_id });
  return { ref: relativeRef, bytes: task.readRecordBytes(relativeRef) };
}
// The only writer of a current skill read: authenticate the task and step, open
// exactly the file the current card declares, and emit the six-field event plus
// the exact section cut from those same bytes. Nothing is written here; the
// host runs it through the authenticated capture, which keeps the receipt.
function readStepSkill({ skillPath, stage: name, step: stepId, taskPath, materialRoot, commit, currentReadReceipt } = {}) {
  if (!stages.includes(name)) throw Error('--stage 必须是当前阶段');
  if (!Number.isSafeInteger(stepId) || stepId < 1) throw Error('--step 必须为正整数');
  if (typeof taskPath !== 'string' || !isAbsolute(taskPath)) throw Error('--task-path 必须是绝对路径');
  if (typeof materialRoot !== 'string' || !isAbsolute(materialRoot)) throw Error('--material-root 必须是绝对路径');
  if (typeof commit !== 'string' || !/^[a-f0-9]{40,64}$/.test(commit)) throw Error('--commit 必须是真实提交');
  const manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8'));
  openTask(resolve(taskPath), { projectName: manifest.project_name, taskId: manifest.task_id });
  const workspace = worktreeIdentity(materialRoot);
  if (workspace.head !== commit) throw Error(`提交身份 unavailable：--commit 必须等于真实工作区 HEAD ${workspace.head}`);
  const requested = skillRefParts(skillPath);
  if (!requested.file) throw Error('--read-step-skill 必须给出 file 或 file#anchor');
  // The card/ref check is the same one the step's own card must pass: an
  // undeclared file or anchor is refused here, and the P3 research exit is
  // consumed before the step-4 breakdown body is returned.
  const declared = cardSkillRef({ taskPath, materialRoot, name, stepId, commit, requested, currentReadReceipt });
  if (!declared.anchor || skillPath.endsWith('#')) throw Error('步骤方法缺锚');
  const view = projectReading(installedSkillBytes(repository, declared.file), declared.anchor);
  return {
    event: { stage: name, step: stepId, skill_path: declared.file, sha256: view.file_sha256, bytes: view.file_bytes, at: new Date().toISOString() },
    original_ref: declared.file,
    section: { anchor: declared.anchor, bytes: view.bytes, sha256: view.sha256 },
    encoding: 'utf8', body: view.body,
  };
}
function validateSkillReadReceipt({ taskPath, receiptRef, stage: name, step: stepId, declared, materialRoot, workspace, needsBreakdown = false }) {
  let record, recordRef;
  try { const read = taskRelativeBytes(taskPath, receiptRef); recordRef = read.ref; record = JSON.parse(read.bytes.toString('utf8')); }
  catch (error) { return skillLoadFailure(`当前读取回执不可读：${error.message}`); }
  if (!recordRef.startsWith('quality/tests/')) return skillLoadFailure(`当前读取回执不是本任务的命令捕获原件：${recordRef}`);
  if (!record || typeof record !== 'object' || Array.isArray(record)) return skillLoadFailure('当前读取回执不是对象');
  if (record.exit_code !== 0) return skillLoadFailure(`捕获退出码 ${record.exit_code ?? '未取得'}，不是成功的读取`);
  if (record.error) return skillLoadFailure(`捕获有真实错误：${record.error.code ?? ''} ${record.error.message ?? ''}`.trim());
  const started = Date.parse(record.started_at), ended = Date.parse(record.ended_at);
  if (!Number.isFinite(started) || !Number.isFinite(ended) || ended < started) return skillLoadFailure('捕获区间不可读');
  const argv = Array.isArray(record.argv) ? record.argv : null;
  if (!argv || argv.length < 3 || typeof argv[0] !== 'string' || typeof argv[1] !== 'string') return skillLoadFailure('捕获 argv 不完整');
  if (!/^node(?:\.exe)?$/.test(basename(argv[0]))) return skillLoadFailure('捕获不是 node 调用');
  if (basename(argv[1]) !== 'check-stage-steps.mjs') return skillLoadFailure('捕获不是本工具的读取动作');
  const flags = new Map();
  for (const arg of argv.slice(2)) {
    if (typeof arg !== 'string') return skillLoadFailure('捕获 argv 含非字符串参数');
    const match = /^--([a-z-]+)=(.+)$/.exec(arg);
    if (!match) return skillLoadFailure(`捕获含非固定参数：${arg}`);
    if (flags.has(match[1])) return skillLoadFailure(`捕获含重复参数：--${match[1]}`);
    flags.set(match[1], match[2]);
  }
  const fixed = ['read-step-skill', 'stage', 'step', 'task-path', 'material-root', 'commit'];
  if (needsBreakdown) fixed.push('current-read-receipt');
  if (flags.size !== fixed.length || fixed.some(key => !flags.has(key))) return skillLoadFailure(`捕获不是固定 argv：${[...flags.keys()].join('、') || '（空）'}`);
  const requested = skillRefParts(flags.get('read-step-skill'));
  if (requested.file !== declared.file) return skillLoadFailure(`捕获技能路径不是当前卡声明：${requested.file || '（空）'}`);
  if (requested.anchor && requested.anchor !== declared.anchor) return skillLoadFailure(`捕获技能锚不是当前步声明：${requested.anchor}`);
  if (flags.get('stage') !== name || flags.get('step') !== String(stepId)) return skillLoadFailure(`捕获阶段/步骤不是当前步骤：${flags.get('stage')} 第 ${flags.get('step')} 步`);
  if (!sameRealPath(flags.get('task-path'), taskPath)) return skillLoadFailure('捕获任务根不是当前任务');
  if (!sameRealPath(flags.get('material-root'), materialRoot)) return skillLoadFailure('捕获材料根不是当前材料根');
  // The receipt binds the skill bytes plus the task/stage/step identity. The
  // captured --commit is provenance only and is deliberately NOT compared with
  // the live HEAD: a later code snapshot does not make this read stale.
  if (!/^[a-f0-9]{40,64}$/.test(flags.get('commit'))) return skillLoadFailure(`捕获提交 ${flags.get('commit')} 不是提交标识`);
  if (!sameRealPath(record.cwd, workspace.root)) return skillLoadFailure(`捕获工作目录 ${record.cwd ?? '未取得'} 必须是当前工作树根 ${workspace.root}；在子目录执行会得到这条明确错误`);
  if (typeof record.output_ref !== 'string') return skillLoadFailure('捕获没有 output_ref；只认现有命令捕获结构，不接受内联输出');
  const outputRead = (() => { try { return taskRelativeBytes(taskPath, record.output_ref); } catch (error) { throw Error(`捕获原输出不可读：${error.message}`); } })();
  if (!outputRead.ref.startsWith('quality/tests/')) return skillLoadFailure(`捕获原输出不是本任务 quality/tests 原件：${outputRead.ref}`);
  let payload;
  try { payload = JSON.parse(outputRead.bytes.toString('utf8')); } catch (error) { return skillLoadFailure(`捕获原输出不是 JSON 事件：${error.message}`); }
  const event = payload?.event;
  if (!event || typeof event !== 'object' || Array.isArray(event)) return skillLoadFailure('捕获原输出没有读取事件');
  if (JSON.stringify(Object.keys(event).sort()) !== JSON.stringify(SKILL_LOAD_EVENT_KEYS)) return skillLoadFailure('读取事件不是固定六字段');
  if (event.stage !== name || event.step !== stepId || event.skill_path !== declared.file) return skillLoadFailure('读取事件的阶段、步骤或技能路径不符');
  if (typeof event.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(event.sha256)) return skillLoadFailure('读取事件的 sha256 不合法');
  if (!Number.isSafeInteger(event.bytes) || event.bytes < 0) return skillLoadFailure('读取事件的 bytes 不合法');
  let bytes;
  if (payload.encoding === 'base64') {
    if (typeof payload.body_base64 !== 'string') return skillLoadFailure('读取事件的正文编码缺失');
    bytes = Buffer.from(payload.body_base64, 'base64');
    if (bytes.toString('base64') !== payload.body_base64) return skillLoadFailure('读取事件的正文不是可逆 base64');
  } else {
    if (typeof payload.body !== 'string') return skillLoadFailure('读取事件的原正文缺失');
    bytes = Buffer.from(payload.body, 'utf8');
  }
  const at = Date.parse(event.at);
  if (!Number.isFinite(at) || at < started || at > ended) return skillLoadFailure('读取时点不在该捕获区间');
  let current;
  try { current = installedSkillBytes(repository, declared.file); }
  catch (error) { return skillLoadFailure(`当前实际技能不可读：${error.message}`); }
  const currentDigest = skillDigest(current);
  if (currentDigest !== event.sha256) return skillLoadFailure(`当前实际技能哈希 ${currentDigest} 与事件 ${event.sha256} 不符；旧字节或改自洽的正文都不算本次读取`);
  if (current.length !== event.bytes) return skillLoadFailure('当前实际技能字节与事件不符');
  if (Object.hasOwn(payload, 'section') || Object.hasOwn(payload, 'original_ref')) {
    if (payload.original_ref !== declared.file || payload.section?.anchor !== declared.anchor
        || !declared.anchor || payload.encoding !== 'utf8' || Object.hasOwn(payload, 'body_base64')) {
      return skillLoadFailure('捕获原件路径、节锚或编码与当前步不符');
    }
    const view = projectReading(current, declared.anchor);
    if (payload.body !== view.body || payload.section.bytes !== view.bytes || payload.section.sha256 !== view.sha256) {
      return skillLoadFailure('捕获正文或节摘要与当前声明的技能节不符');
    }
  } else if (!bytes.equals(current)) {
    // Historical receipts contained the whole original, including base64 for
    // non-UTF8. Removing the section metadata must never validate a partial body.
    return skillLoadFailure('原正文重算哈希或字节与整件事件不符');
  }
  return { ok: true, ref: recordRef, event, started, ended, section: payload.section, prerequisite: flags.get('current-read-receipt') };
}
// ---------------------------------------------------------------------------
// P1/T001–T003 共用步骤：根 steps.json 的 `common_steps` 是唯一声明权威。
// 读取器先按 `flows.<档位>` 切到本档步骤表，再由 resolveCommonSteps 按
// `attach_to` 把每一共用项的证据位去重合并进挂载步的 completion_evidence。
// 缺口一律具名返回，由调用方 push 进 errors 令本次检查退出非 0：漏一档、
// 挂载步解析不到、excludes 缺 reason/owner 都不静默回落单档。
const COMMON_STEP_LEVELS = Object.freeze(['complex', 'small', 'normal', 'planning']);
const REQUIREMENTS_GATE_COMMON_ID = 'requirements-discovery-gate';
const REQUIREMENTS_GATE_EVIDENCE = 'decision-log.md#需求发现与交接';
// P3：四档共用的方案调研出口。它只在 make-decision 根表声明；四档各挂第 3 步
// 调研步，required=true 且无例外，且必须早于第 4 步拆包入口。
const SOLUTION_RESEARCH_COMMON_ID = 'solution-research-gate';
const SOLUTION_RESEARCH_STEP_ID = 3;
const BREAKDOWN_STEP_ID = 4;
// 四档首次派逐包作者的步骤：复杂交 decision-maker（第 9 步），普通第 4 步、
// 小改动与规划第 5 步。派发前读同一张「第 4 步完成卡」。
// 首次派包作者的步骤可以是多个真实入口：规划路线第 5 步 approve-outline 是
// task-maker 的第一次实际内容调用，第 7 步是首个逐包调用；两处都要读同一张
// 「第 4 步完成卡」，只守第 7 步会漏掉第一次作者派发。
const DISPATCH_AUTHOR_STEPS = new Map([
  ['workflows/make-decision/steps.json', [9]],
  ['workflows/make-decision/flows/normal/steps.json', [4]],
  ['workflows/make-decision/flows/small/steps.json', [4]],
  ['workflows/make-decision/flows/planning/steps.json', [5, 7]],
]);

export function resolveCommonSteps({ rootManifest = null, level = null, definitions = null } = {}) {
  const steps = Array.isArray(definitions) ? definitions : [];
  const declared = Array.isArray(rootManifest?.common_steps) ? rootManifest.common_steps : null;
  // 只增不改：没有声明面的阶段按原步骤表读，不合并、不报缺口。声明面存在但形状
  // 不可读（非数组／空数组）不是「没有声明面」：那是手误，必须具名，不静默失效。
  if (!declared) {
    const declaredButUnreadable = rootManifest && typeof rootManifest === 'object'
      && Object.prototype.hasOwnProperty.call(rootManifest, 'common_steps');
    if (declaredButUnreadable) {
      return { merged: steps, entries: [],
        gaps: ['共用步骤声明面：common_steps 不是数组；声明面不可读，四档继承结果未判定，不静默回落单档'] };
    }
    return { merged: steps, entries: [], gaps: [] };
  }
  if (!declared.length) {
    return { merged: steps, entries: [],
      gaps: ['共用步骤声明面：common_steps 是空数组；声明面存在但没有条目，四档继承结果未判定'] };
  }
  const flowKeys = rootManifest?.flows && typeof rootManifest.flows === 'object' ? Object.keys(rootManifest.flows) : [];
  const supported = COMMON_STEP_LEVELS.filter(name => name === 'complex' || flowKeys.includes(name));
  const merged = steps.map(step => ({
    ...step,
    completion_evidence: Array.isArray(step.completion_evidence)
      ? step.completion_evidence.map(entry => ({ ...entry })) : [],
  }));
  const entries = [];
  const gaps = [];
  if (typeof level !== 'string' || !level) {
    gaps.push('共用步骤声明面：未取得当前档位（level）；继承结果未判定，不静默回落单档');
  } else if (!supported.includes(level)) {
    gaps.push(`共用步骤声明面：当前档位 ${level} 不在该阶段支持的档位里（${supported.join('、')}）；继承结果未判定`);
  }
  for (const entry of declared) {
    const commonId = typeof entry?.common_id === 'string' && entry.common_id.trim() ? entry.common_id.trim() : null;
    if (!commonId) { gaps.push('共用步骤声明面：common_steps 有一条缺 common_id；声明不可读，不按缺省继承'); continue; }
    const attach = entry.attach_to && typeof entry.attach_to === 'object' ? entry.attach_to : {};
    const excludes = Array.isArray(entry.excludes) ? entry.excludes : [];
    const evidence = entry.evidence && typeof entry.evidence === 'object' ? entry.evidence : null;
    if (!evidence || typeof evidence.uri_or_path !== 'string' || !evidence.uri_or_path.trim()) {
      gaps.push(`共用步骤 ${commonId} 缺 evidence（步骤证据位）；没有证据位的共用项没有可判的留痕`);
    } else if (typeof evidence.kind !== 'string' || !evidence.kind.trim()) {
      gaps.push(`共用步骤 ${commonId} 的 evidence 缺 kind；证据条目形状必须与步骤表同形，不静默补默认 kind`);
    }
    // excludes 每项三项必填：例外必须可定位到理由与 owner，不静默豁免。
    for (const exclusion of excludes) {
      const missing = ['level', 'reason', 'owner'].filter(key => typeof exclusion?.[key] !== 'string' || !exclusion[key].trim());
      if (missing.length) gaps.push(`共用步骤 ${commonId}：excludes 有一条缺 ${missing.join('、')}；例外必须写 reason 与 owner`);
    }
    const excludedLevels = new Set(excludes.map(item => item?.level).filter(name => typeof name === 'string'));
    const uncovered = supported.filter(name => !(name in attach) && !excludedLevels.has(name));
    if (uncovered.length) {
      gaps.push(`共用步骤 ${commonId} 缺档继承声明：attach_to 未覆盖 ${uncovered.join('、')}（该阶段支持的档位：${supported.join('、')}）；漏一档不得静默通过`);
    }
    const record = {
      common_id: commonId,
      level,
      section: entry.section ?? null,
      required: entry.required !== false,
      attached: typeof attach[level] === 'string' && attach[level].trim() ? attach[level] : null,
      mounted: false,
      excluded: false,
    };
    const exclusion = excludes.find(item => item?.level === level);
    if (exclusion && typeof exclusion.reason === 'string' && exclusion.reason.trim()
        && typeof exclusion.owner === 'string' && exclusion.owner.trim()) {
      record.excluded = true;
      record.exclusion = { reason: exclusion.reason, owner: exclusion.owner };
      if (commonId === SOLUTION_RESEARCH_COMMON_ID) {
        gaps.push(`共用步骤 ${commonId}：${level} 档用 excludes 免掉了四档共用出口；该出口 required=true 且无例外，不能以有理由的例外遮住当前需求`);
      }
      entries.push(record);
      continue;
    }
    if (!record.attached) {
      if (level) gaps.push(`共用步骤 ${commonId} 缺 ${level} 档继承声明（attach_to 无该项）；漏一档不得静默通过`);
      entries.push(record);
      continue;
    }
    const mounted = merged.find(step => step.step_slug === record.attached);
    if (!mounted) {
      gaps.push(`共用步骤 ${commonId}：${level} 档挂载步 ${record.attached} 在该档 steps.json 里不存在；继承落点必须可解析`);
      entries.push(record);
      continue;
    }
    // P3：方案调研出口四档各挂一处、required=true、位置在第 3 步调研步，并且
    // 早于第 4 步拆包入口。挂到存在但过早的步骤（例如第 2 步大纲）不是接通。
    if (commonId === SOLUTION_RESEARCH_COMMON_ID && rootManifest?.stage_slug === 'make-decision') {
      if (entry.required === false) {
        gaps.push(`共用步骤 ${commonId}：required=false；四档共用出口必须 required=true，不得免做`);
      }
      // Compare numeric ids and real positions, not `typeof === 'number'` plus a
      // membership lookup: a string `"3"`, a renamed/renumbered outline step or a
      // step-4 entry placed before step 3 must not pass as the required order.
      const stepNumber = value => (typeof value === 'number' ? value
        : typeof value === 'string' && /^\s*\d+\s*$/.test(value) ? Number(value.trim()) : NaN);
      const mountedNumber = stepNumber(mounted.step_id);
      if (!Number.isInteger(mountedNumber)) {
        gaps.push(`共用步骤 ${commonId}：${level} 档挂载步 ${record.attached} 的 step_id 不是可判整数（${String(mounted.step_id)}）；方案调研出口的位置未判定`);
      } else if (mountedNumber !== SOLUTION_RESEARCH_STEP_ID) {
        gaps.push(`共用步骤 ${commonId}：${level} 档挂在第 ${mountedNumber} 步（${record.attached}）；方案调研出口必须挂在第 ${SOLUTION_RESEARCH_STEP_ID} 步调研步，挂在存在但过早/过晚的步骤不算接通`);
      }
      const breakdownIndex = merged.findIndex(step => stepNumber(step.step_id) === BREAKDOWN_STEP_ID);
      if (breakdownIndex < 0) {
        gaps.push(`共用步骤 ${commonId}：${level} 档没有第 ${BREAKDOWN_STEP_ID} 步拆包入口；研究出口早于首次拆包的前置无法成立`);
      } else {
        const mountedIndex = merged.indexOf(mounted);
        if (mountedIndex < 0 || mountedIndex >= breakdownIndex) {
          gaps.push(`共用步骤 ${commonId}：${level} 档研究出口在第 ${mountedNumber} 步，但第 ${BREAKDOWN_STEP_ID} 步拆包入口排在其前或同位置；研究必须先于首次拆包`);
        }
      }
    }
    if (evidence && typeof evidence.uri_or_path === 'string' && evidence.uri_or_path.trim()) {
      const duplicate = mounted.completion_evidence.some(item => item.kind === (evidence.kind ?? null)
        && item.uri_or_path === evidence.uri_or_path);
      if (!duplicate) mounted.completion_evidence.push({ kind: evidence.kind, uri_or_path: evidence.uri_or_path });
      // Reuse the card’s existing method_refs projection. A mounted section is
      // readable by its executor only at this step, never a primary receipt.
      const methods = Array.isArray(mounted.method_refs) ? mounted.method_refs : [];
      if (typeof entry.section === 'string' && entry.section && ![mounted.skill, ...methods].includes(entry.section)) {
        mounted.method_refs = [...methods, entry.section];
      }
      record.mounted = true;
      entries.push(record);
      continue;
    }
    // 没有可合并的证据位时不许报 mounted:true：报告字段必须与合并事实一致。
    entries.push(record);
  }
  return { merged, entries, gaps };
}

// 闸证据的读回：拆包三节齐也不能顶掉闸。decision-log.md 的节标题要逐字写
// 「需求发现与交接」；交接包 status: voided 即作废，不能当证据。
// P29 的启用日开关：配置文件缺失、不可读或 activated_at 不可解析都按红处理，
// 不静默退回旧四件；{strict: true} 只给验收 6 与坏例测试，绕过启用日。
function requirementsGateActivation({ repoRoot }) {
  let raw;
  try { raw = readFileSync(resolve(repoRoot, 'config/requirements-gate.json'), 'utf8'); }
  catch { return { ok: false, error: '闸配置不可读：读不到 config/requirements-gate.json；缺启用日不能静默退回旧四件判据' }; }
  try {
    const parsed = JSON.parse(raw);
    const activatedAt = typeof parsed.activated_at === 'string' ? parsed.activated_at : null;
    const time = activatedAt ? Date.parse(activatedAt) : NaN;
    if (!Number.isFinite(time)) return { ok: false, error: `闸配置不可读：activated_at「${activatedAt ?? '缺'}」不可解析；无法判任务是否在启用日后` };
    return { ok: true, activatedAt, time };
  } catch (error) {
    return { ok: false, error: `闸配置不可读：${error.message}` };
  }
}

// `decisionText`（可选）是拟发布字节：正式意图写入门在落盘前用同一份 draft 判闸，
// 不让磁盘上的旧「需求发现与交接」节替新稿放行；缺省仍读材料根的 decision-log.md。
export function requirementsDiscoveryGateGaps({ taskPath = null, materialRoot = null, strict = false, content = true, repoRoot = repository, decisionText = null } = {}) {
  const gaps = [];
  let decision = null;
  if (typeof decisionText === 'string') decision = decisionText;
  else {
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch { decision = null; }
  }
  if (decision === null) {
    return [`拆包前的需求发现闸未留痕：读不到 decision-log.md（共用步骤 ${REQUIREMENTS_GATE_COMMON_ID} 的证据位 ${REQUIREMENTS_GATE_EVIDENCE}）；闸证据缺时拆包三节齐也不判第 2 步完成`];
  }
  if (!anchoredSection(decision, '需求发现与交接')) {
    gaps.push(`拆包前的需求发现闸未留痕：decision-log.md 没有标题逐字写「需求发现与交接」的一节（证据位 ${REQUIREMENTS_GATE_EVIDENCE}）；闸证据缺时拆包三节齐也不判第 2 步完成`);
  }
  let names = [];
  const requirementsDir = resolve(taskPath, 'quality/evidence/requirements');
  try { names = readdirSync(requirementsDir); }
  catch { names = []; }
  const handoffNames = names.filter(name => /-requirements-handoff\.md$/.test(name));
  const readHead = name => {
    try { return readFileSync(resolve(requirementsDir, name), 'utf8').split(/\r?\n/).slice(0, 40).join('\n'); }
    catch { return null; }
  };
  const statusOf = head => /^\s*[-*]?\s*status\s*:\s*([a-z]+)\b/m.exec(head ?? '')?.[1] ?? null;
  const handoffs = handoffNames.map(name => ({ name, head: readHead(name) })).filter(item => item.head !== null);
  // 闸节的失效规则是「旧包写 voided、保留旧字节、重跑新包」。因此只要目录里还有
  // 一份 status: active 的交接包，旧 voided 件就是历史，不是当前闸；只有没有 active
  // 且存在 voided 时才阻断，避免「合法重跑被判死锁」。
  const activeHandoff = handoffs.find(item => statusOf(item.head) === 'active');
  if (!activeHandoff) {
    for (const item of handoffs) {
      if (statusOf(item.head) === 'voided') {
        gaps.push(`拆包前的需求发现闸已作废：quality/evidence/requirements/${item.name} 的 status: voided；作废的交接包不能当闸证据，拆包三节齐也不判第 2 步完成`);
      }
    }
  }
  // 闸的产物件也是闸证据：只有 decision-log 的一节标题、没有交接包/独立分母/覆盖核对，
  // 说明闸没真跑（八动作里的动作 6/7/8 没交件），不能靠一节自述让第 2 步完成。
  const activeHandoffName = activeHandoff?.name ?? null;
  if (!activeHandoffName) {
    gaps.push('拆包前的需求发现闸证据不全：quality/evidence/requirements/ 没有 status: active 的 *-requirements-handoff.md（交接包）；decision-log 的一节自述不能代替动作 6 的产物');
  }
  const denominators = names.filter(name => /-denominator\.md$/.test(name))
    .map(name => ({ name, head: readHead(name) })).filter(item => item.head !== null);
  if (!denominators.some(item => statusOf(item.head) === 'active')) {
    gaps.push('拆包前的需求发现闸证据不全：quality/evidence/requirements/ 没有 status: active 的 *-denominator.md（独立分母）；分母缺失或非 active 按 S4 停，不是放行');
  }
  // 小改动档只要求来源清单、歧义、范围答复、需求全集与 N=M+K 覆盖，
  // 不要求固定 17 行表的 coverage-check 文件；档位读不到按复杂档判。
  const smallRoute = levelFromSection(anchoredSection(decision, '级别与路线')) === 'small';
  if (!smallRoute && !names.some(name => /-coverage-check\.md$/.test(name))) {
    gaps.push('拆包前的需求发现闸证据不全：quality/evidence/requirements/ 没有 *-coverage-check.md（覆盖核对）；S1–S8 的比对结果没有落点');
  }
  // 旧四件都过之后才跑内容判据：文件在场不等于闸真的执行过。
  if (!content) return gaps;
  if (gaps.length) {
    // 有交接包但 status 不是 active 时，旧四件的缺口之外仍点名动作 6：草案不
    // 得交拆包，不能拿「没有 active 包」这一条掩盖动作 6 自己的判据。
    if (handoffs.length && !activeHandoff) {
      gaps.push('闸动作 6：交接包 status 不是 active；草案不得交拆包，旧四件的缺件不能代替动作 6 的判据');
    }
    return gaps;
  }
  const activation = requirementsGateActivation({ repoRoot });
  if (!activation.ok) return [...gaps, activation.error];
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8')); }
  catch { return [...gaps, '任务清单不可读：读不到 task.json；缺清单不是旧任务，不能静默退回旧四件判据']; }
  const createdAt = typeof manifest?.created_at === 'string' ? manifest.created_at : null;
  if (!createdAt) return [...gaps, '任务清单不可读：task.json 缺 created_at；拿不到任务年龄不能判是否追改历史任务'];
  const createdTime = Date.parse(createdAt);
  if (!Number.isFinite(createdTime)) return [...gaps, `任务清单不可读：task.json 的 created_at「${createdAt}」不可解析`];
  // 存量任务只走旧四件并保留 legacy: true；新任务走内容判据。
  if (!strict && createdTime < activation.time) return gaps;
  return [...gaps, ...requirementsGateContentGaps({ taskPath, materialRoot, repoRoot, decisionText })];
}

// runStageStepsCheck 的拆包读回用这个入口：只在该阶段真的声明了闸这一共用项
// 时才要求闸证据，其余阶段行为不变（只增不改）。
export function requirementsGateReadbackGaps({ taskPath = null, materialRoot = null, required = false, content = true, strict = false, repoRoot = repository } = {}) {
  return required ? requirementsDiscoveryGateGaps({ taskPath, materialRoot, content, strict, repoRoot }) : [];
}

// 存量任务标记：可读 task.json 且 created_at 早于启用日才为 true。
function requirementsGateLegacy({ taskPath, repoRoot = repository } = {}) {
  const activation = requirementsGateActivation({ repoRoot });
  if (!activation.ok) return false;
  try {
    const manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8'));
    const createdTime = Date.parse(manifest?.created_at ?? '');
    return Number.isFinite(createdTime) && createdTime < activation.time;
  } catch { return false; }
}

// 声明步出口专用：只对启用日后的新任务把闸缺口投影成步失败。存量任务与
// 任务年龄未知的夹具保持既有语义（旧四件原本只在第 4 步读回时要求）；直接调用
// `requirementsDiscoveryGateGaps` 时仍按启用日 fail-closed。
function requirementsGateExitGaps({ taskPath, materialRoot, repoRoot = repository } = {}) {
  const activation = requirementsGateActivation({ repoRoot });
  if (!activation.ok) return [activation.error];
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8')); }
  catch { return ['任务清单不可读：读不到 task.json；缺清单不是旧任务，不能静默退回旧四件判据']; }
  const createdAt = typeof manifest?.created_at === 'string' ? manifest.created_at : null;
  if (!createdAt) return ['任务清单不可读：task.json 缺 created_at；拿不到任务年龄不能判是否追改历史任务'];
  const createdTime = Date.parse(createdAt);
  if (!Number.isFinite(createdTime)) return [`任务清单不可读：task.json 的 created_at「${createdAt}」不可解析`];
  // 只有「可读 task.json 且 created_at 早于启用日」的存量任务才跳过内容判据；
  // 缺配置、缺清单、缺 created_at 一律 fail-closed，不静默退回旧四件。
  if (createdTime < activation.time) return [];
  const gaps = requirementsDiscoveryGateGaps({ taskPath, materialRoot, content: true, repoRoot });
  return gaps;
}

// P3/FR-RULES-009 — the one shared research exit for all four make-decision
// routes. Its body lives in skills/solution-research/SKILL.md#solution-research-gate;
// the formal trace is one decision-log section. The checker only reads named
// references, the same displayed version and an affirmative conclusion: whether
// the sketch is workable or the reply is really the user's stays human-judged
// (see the skill's coverage limits).
const SOLUTION_RESEARCH_HEADING = '方案调研与确认';
const SOLUTION_RESEARCH_FIELDS = Object.freeze(['题面', '研究原件', '候选与取舍', '草图展示', '展示版本', '当稿版本', '用户原答', '结论']);
const SOLUTION_RESEARCH_EMPTY = Object.freeze(['无', '待定', '同上', '见上', '略', 'tbd', 'todo', '暂无', '待补']);
const SOLUTION_RESEARCH_REJECTION = /(?:否决|不(?:同意|接受|认可)|拒绝|不要(?:这|该)版|改用第)/;
function solutionResearchFields(block) {
  const fields = new Map();
  const parsed = parseSolutionResearchFields(block);
  for (const key of SOLUTION_RESEARCH_FIELDS) {
    if (key in parsed) fields.set(key, parsed[key]);
  }
  return fields;
}
const solutionResearchRef = solutionResearchRefValue;
function solutionResearchOriginal(ref, { taskPath, materialRoot }) {
  if (!ref) return { ok: false, reason: '缺路径' };
  if (isAbsolute(ref)) return { ok: false, reason: '必须是任务根或材料根内的相对路径' };
  const roots = [taskPath, materialRoot].filter(root => typeof root === 'string' && root);
  for (const root of roots) {
    let named;
    try { named = lstatSync(resolve(root, ref)); } catch { continue; }
    if (!named.isFile() || named.isSymbolicLink()) continue;
    let realRoot, realPath;
    try {
      realRoot = realpathSync(root);
      realPath = realpathSync(resolve(root, ref));
    } catch { continue; }
    const rest = relative(realRoot, realPath);
    if (rest.startsWith('..') || isAbsolute(rest)) continue;
    let bytes;
    try { bytes = readFileSync(realPath); } catch { continue; }
    return { ok: true, bytes, real: realPath };
  }
  return { ok: false, reason: '文件不存在、不可读或越出任务根／材料根' };
}
const solutionResearchEmpty = value => {
  const text = String(value ?? '').replace(/[\s*`#。！？；：，、（）()「」""'']/g, '');
  return !text || SOLUTION_RESEARCH_EMPTY.includes(text.toLowerCase());
};
const solutionResearchVersion = value => String(value ?? '').replace(/[`*_\s]/g, '').trim();
const gitCommonDir = (root) => {
  const raw = execFileSync('git', ['rev-parse', '--git-common-dir'], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  return realpathSync(isAbsolute(raw) ? raw : resolve(root, raw));
};
// The material root must belong to this authenticated task. A task with
// workspace_root is pinned to <workspace_root>/specs/<task_id>. A legacy task
// without workspace_root keeps working through a minimal proof: the root is a
// `specs/<task_id>` directory inside a worktree of the task's target repository
// (same Git common dir). Residual risk: another worktree of the same repository
// could still carry a forged `specs/<task_id>`; owner = task-store/review-entry
// owner, recorded in route-replay §7.
function materialRootOwnerGap({ taskPath, materialRoot, boundary = '方案调研出口' }) {
  if (typeof taskPath !== 'string' || !taskPath) return null;
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8')); }
  catch { return `${boundary}：任务身份不可读（task.json 读不到）；材料根是否属于当前任务未判定`; }
  if (!manifest || typeof manifest.task_id !== 'string' || !manifest.task_id) {
    return `${boundary}：任务身份不可读（task.json 缺 task_id）；材料根是否属于当前任务未判定`;
  }
  if (typeof manifest.workspace_root === 'string' && manifest.workspace_root) {
    const expected = resolve(manifest.workspace_root, 'specs', manifest.task_id);
    let same = false;
    try { same = realpathSync(expected) === realpathSync(materialRoot); } catch { same = false; }
    return same ? null : `${boundary}：材料根不属于当前任务（${materialRoot} 不是 ${expected}）；同 HEAD 的其它 worktree 不能提供本任务的当稿认可`;
  }
  // Legacy task without workspace metadata: no exact worktree is declared, so
  // accept only the task's own specs directory in a worktree of its repository.
  if (basename(resolve(materialRoot)) !== manifest.task_id || basename(dirname(resolve(materialRoot))) !== 'specs') {
    return `${boundary}：材料根不是 specs/${manifest.task_id} 形状（${materialRoot}）；遗留任务只能用本任务材料根`;
  }
  if (typeof manifest.target_repo_root !== 'string' || !isAbsolute(manifest.target_repo_root)) {
    return `${boundary}：遗留任务缺可读 target_repo_root；材料根归属未判定，不借其它仓库`;
  }
  try {
    if (gitCommonDir(materialRoot) === gitCommonDir(manifest.target_repo_root)) return null;
  } catch (error) {
    return `${boundary}：材料根与任务仓库的 Git common dir 不可比（${error.message}）；材料根归属未判定`;
  }
  return `${boundary}：材料根属于另一仓库的 worktree（${materialRoot}）；不能提供本任务的当稿认可`;
}

export function solutionResearchGateGaps({ taskPath = null, materialRoot = null, decisionText = null, repoRoot = repository, protocol = null } = {}) {
  if (typeof materialRoot !== 'string' || !materialRoot) {
    return ['方案调研出口：材料根未取得，读不到 decision-log.md 的「方案调研与确认」；当稿是否获认可未判定'];
  }
  // The authenticated task owns one material root. Binding only the material
  // root's git HEAD (not its task identity) let a same-HEAD worktree of another
  // task supply the approval record; the ownership gap is named here.
  const ownerGap = materialRootOwnerGap({ taskPath, materialRoot });
  if (ownerGap) return [ownerGap];
  let decision;
  if (typeof decisionText === 'string') decision = decisionText;
  else {
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch (error) {
      return [`方案调研出口未留痕：读不到 decision-log.md（${error.code ?? error.message}）；四档第 3 步出口的证据位是 decision-log.md#${SOLUTION_RESEARCH_HEADING}`];
    }
  }
  const block = anchoredSection(decision, SOLUTION_RESEARCH_HEADING);
  if (!block) {
    return [`方案调研出口未留痕：decision-log.md 没有标题逐字写「${SOLUTION_RESEARCH_HEADING}」的一节；第 3 步出口、首次读拆包、首次派包作者前必须先有本稿的同版认可`];
  }
  const fields = solutionResearchFields(block);
  const value = key => fields.get(key) ?? '';
  const gaps = [];
  for (const key of SOLUTION_RESEARCH_FIELDS) {
    if (!fields.has(key) || solutionResearchEmpty(value(key))) gaps.push(`「${key}」空缺`);
  }
  // 题面必须能指回本题；只写「见上」「同上」这类占位词不算。
  if (!fields.has('题面')) gaps.push('「题面」空缺');
  const research = solutionResearchRef(value('研究原件'));
  if (fields.has('研究原件') && !solutionResearchEmpty(value('研究原件'))) {
    const original = solutionResearchOriginal(research, { taskPath, materialRoot });
    if (!original.ok) gaps.push(`「研究原件」不可读（${research || '空'}：${original.reason}）`);
  }
  const sketch = solutionResearchRef(value('草图展示'));
  if (fields.has('草图展示') && !solutionResearchEmpty(value('草图展示'))) {
    const original = solutionResearchOriginal(sketch, { taskPath, materialRoot });
    if (!original.ok) gaps.push(`「草图展示」不可读（${sketch || '空'}：${original.reason}）`);
  }
  const displayed = solutionResearchVersion(value('展示版本'));
  const current = solutionResearchVersion(value('当稿版本'));
  if (displayed && current && displayed !== current) {
    gaps.push(`「展示版本」${displayed} 与「当稿版本」${current} 不同：用户同意的是另一版，旧答不适用于当前稿，必须重新展示并取得新答`);
  }
  // The displayed sketch and the user's answer must be two different originals,
  // and the research original must not double as either: one self-made file cannot
  // stand in for both the shown draft and the reply.
  const distinct = [
    ['研究原件', research], ['草图展示', sketch],
  ];
  const replyRef = solutionResearchRef(value('用户原答'));
  const replyPath = replyRef;
  for (const [label, ref] of distinct) {
    if (ref && replyPath && ref === replyPath) {
      gaps.push(`「${label}」与「用户原答」指向同一个文件（${replyPath}）；一份自造文件不能同时充当依据与答复`);
    }
  }
  if (research && sketch && research === sketch) {
    gaps.push(`「研究原件」与「草图展示」指向同一个文件（${sketch}）；候选依据与展示草图必须分开`);
  }
  let reply = null;
  if (fields.has('用户原答') && !solutionResearchEmpty(value('用户原答'))) {
    reply = solutionResearchOriginal(replyRef, { taskPath, materialRoot });
    if (!reply.ok) gaps.push(`「用户原答」不可读（${replyRef || '空'}：${reply.reason}）`);
    else {
      const text = reply.bytes.toString('utf8');
      // Bind the whole version token, not a substring: a reply about v10 is not
      // a reply about v1, and a stray digit must not look like the same draft.
      const versionPattern = current ? new RegExp(`(?:^|[^A-Za-z0-9])${current.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9])`) : null;
      if (versionPattern && !versionPattern.test(text)) gaps.push(`「用户原答」没有绑定当稿版本 ${current}：答复对不上这一版`);
      if (SOLUTION_RESEARCH_REJECTION.test(text)) gaps.push(`「用户原答」原文是否决或要求改稿，不能当认可`);
    }
  }
  const conclusion = solutionResearchVersion(value('结论'));
  if (conclusion && conclusion !== '认可当稿') {
    gaps.push(`「结论」是「${conclusion}」，不是「认可当稿」；否决、待答、范围答复或有条件未落实都停在本出口`);
  }
  gaps.push(...solutionResearchOrderGaps({ taskPath, materialRoot, decisionText: decision }));
  // P30/T003–T004 — 启用日后的新任务再加研究质量：研究原件四节与条目、草图
  // schema、答复绑定（T003）与独立读者、题面模板（T004）。存量任务只判八字段，
  // 不追改历史材料；配置读不到时由第 3 步出口按 v1 fail-closed 具名拒绝。
  // 调用方已经算过protocol 时不再重算（同一任务的 v0/v1 只推导一处）。
  const resolved = protocol ?? solutionResearchProtocol({ taskPath, repoRoot });
  if (resolved.protocol === 'v1') {
    const choices = levelAuthority(decision).choices ?? [];
    const level = choices.length ? choices[choices.length - 1].level : null;
    if (resolved.incomplete) gaps.push(resolved.incomplete);
    gaps.push(...solutionResearchQualityGaps({ taskPath, materialRoot, decisionText: decision, level }));
  }
  return gaps;
}

// P29/T003 — 逐条确认与调研顺序：没有调研报告先有确认批次即“未调研先确认”；
// 逐条确认未完成却已写「认可当稿」即“先意图后草图”，第 3 步不得通过。
// P30 — 这一段单独出口：存量任务（v0）在第 3 步只判这两条顺序，不判八字段。
export function solutionResearchOrderGaps({ taskPath = null, materialRoot = null, decisionText = null } = {}) {
  let decision;
  if (typeof decisionText === 'string') decision = decisionText;
  else {
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch (error) {
      return [`方案调研出口顺序判据：读不到 decision-log.md（${error.code ?? error.message}）；先意图后草图／未调研先确认未判定`];
    }
  }
  const block = anchoredSection(decision, SOLUTION_RESEARCH_HEADING);
  if (!block) return [];
  const conclusion = solutionResearchVersion(solutionResearchFields(block).get('结论') ?? '');
  const gaps = [];
  try {
    const evidence = requirementsGateEvidenceFromReader({ taskPath, materialRoot });
    if (evidence.confirmations.present) {
      const batchGaps = intentConfirmationGapsFromModel(evidence);
      if (!evidence.research.present) {
        gaps.push('未调研先确认：已有逐条确认批次但没有任何 research 报告；顺序必须是调研→确认→拆包');
      }
      if (batchGaps.length && conclusion === '认可当稿') {
        gaps.push(`先意图后草图：逐条确认尚未完成（${batchGaps.join('；')}）；正式意图没逐条认过之前不得认可方案草图`);
      }
    }
  } catch (error) {
    gaps.push(`逐条确认读取器失败：${error.message}；先意图后草图未判定`);
  }
  return gaps;
}

// P3 — 正式需求意图四件的变化检测。只有从空到有实质内容、或已发布正式值被
// 实质改写才需要先过方案调研出口；空模板、占位词、只有标题、以及早期来源/草图
// 与别节修改都按原入口正常保存。
export function formalIntentChanges(before, after) {
  const formal = value => value !== undefined && !breakdownPlaceholder(value);
  const previous = new Map(intentRequirementTable(before).map(requirement => [requirement.id, requirement]));
  const changes = [];
  for (const requirement of intentRequirementTable(after)) {
    const earlier = previous.get(requirement.id);
    for (const item of INTENT_TRANSLATION_ITEMS) {
      const next = requirement.items.get(item);
      if (!formal(next)) continue;
      const last = earlier?.items.get(item);
      if (!earlier) changes.push(`需求 ${requirement.id} 首次写入「${item}」`);
      else if (!formal(last)) changes.push(`需求 ${requirement.id} 首次写入「${item}」`);
      else if (last.trim() !== next.trim()) changes.push(`需求 ${requirement.id} 实质改写「${item}」`);
    }
  }
  return changes;
}

export function runStageStepsCheck({ taskPath, materialRoot, repoRoot = repository, stage, step: selectedStep, card = false, runId, phase, commit, currentReadReceipt, skipGap = null, stageGateRef = null, costDecisionRef = null, costReasonRef = null, inputErrors = [] } = {}) {
  const errors = [];
  // P3/AC-P3-009: each production point records the kind of the text it pushes.
  // The report prefers that explicit kind; only gaps without one fall back to
  // the text classifier. convergenceChecklistGaps (:1348) keeps the
  // machine-generated prefix and is classified afterwards.
  const explicitKinds = new Map();
  const gapOf = (kind, text) => { explicitKinds.set(text, kind); return text; };
  errors.push(...inputErrors);
  // The authentic-original readers below (the final-chain producer) reject any
  // symlinked path segment. A caller may pass the material root through a
  // platform alias (macOS /tmp -> /private/tmp) or another symlink; canonicalize
  // once here so the route declaration is read from the same real bytes instead
  // of silently falling back to the complex step table. Unknown/unreadable
  // paths stay as-is so the existing named errors still fire.
  const canonicalInputPath = value => {
    if (typeof value !== 'string' || !value) return value;
    try { return realpathSync(value); } catch { return value; }
  };
  taskPath = canonicalInputPath(taskPath);
  materialRoot = canonicalInputPath(materialRoot);
  const executionIdentity = { ...(runId ? { run_id: runId } : {}), ...(phase ? { phase } : {}), ...(commit ? { commit } : {}) };
  let manifest = {}, factRows = [];
  try {
    manifest = JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8'));
    factRows = readFileSync(resolve(taskPath, 'facts.jsonl'), 'utf8').split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line));
  } catch (error) { errors.push(`当前任务事实不可读：${error.message}`); }
  // P2/T008 — the read side answers "which row / which originals" by Phase, not by
  // line position. The Phase sets are resolved once here and shared by originalsFor
  // and currentPhase, so the two faces cannot disagree about which Phase is read.
  const namedPhase = typeof phase === 'string' && phase.trim() !== '' ? phase : null;
  const buildCodeRows = factRows.filter(row => row.task_id === manifest.task_id && row.stage === 'build-code');
  const phasesOf = rows => [...new Set(rows.map(row => row.phase_progress?.phase_id).filter(pid => typeof pid === 'string' && pid.trim() !== ''))];
  const declaredPhases = phasesOf(buildCodeRows);
  // A facts file whose only build-code row carries no Phase at all is historical
  // single-row data: that row stays readable, exactly as buildCodeRowPositionForPhase
  // in runtime/task/task-store.mjs decides it.
  const historicalSingleRow = buildCodeRows.length === 1 && !buildCodeRows[0].phase_progress?.phase_id ? buildCodeRows[0] : null;
  const namedRows = namedPhase === null ? [] : buildCodeRows.filter(row => row.phase_progress?.phase_id === namedPhase);
  // A named Phase that has no row of its own falls back only to the historical
  // row that carries no Phase at all — never to another Phase's row.
  // Once any build-code row carries a Phase, only Phase-keyed rows count: the
  // historical clause is for a facts file that has no Phase identity anywhere, and
  // letting an unidentified row into a keyed read would mix two writers' evidence.
  const keyedRows = buildCodeRows.filter(row => typeof row.phase_progress?.phase_id === 'string' && row.phase_progress.phase_id.trim() !== '');
  // F-B: once Phase-keyed rows exist, an unkeyed historical row's step evidence is
  // no longer read. That is correct (it must not mix into a keyed read) but it must
  // not be silent: name the rows whose evidence this read cannot see, so the
  // operator can find out why a previously recorded step now reads as 未留痕.
  const droppedUnkeyed = keyedRows.length > 0 ? buildCodeRows.filter(row => !(typeof row.phase_progress?.phase_id === 'string' && row.phase_progress.phase_id.trim() !== '')) : [];
  if (droppedUnkeyed.length) errors.push(gapOf('dispatch_phase_unbound',
    `build-code 有 ${droppedUnkeyed.length} 条无 phase_progress 的历史行未纳入本次读（已存在 ${declaredPhases.join('、')} 的分键行）：`
    + '这些行上已记录的步证据本次读不到；按旧口径需要人工确认后补 phase_progress，或补 --phase 明确读哪一份'));
  const rowsForReadPhase = namedPhase === null
    ? (historicalSingleRow ? [historicalSingleRow] : (keyedRows.length ? keyedRows : buildCodeRows))
    : (namedRows.length ? namedRows : (historicalSingleRow ? [historicalSingleRow] : []));
  // P2/T008: only the rows of the Phase being read are scanned, so the second
  // Phase's originals are never candidates for the first Phase's step. Phase
  // scoping applies to build-code only — every other stage keeps its own single
  // row, and that row's originals must stay readable exactly as before.
  const rowsForStage = (stage) => stage === 'build-code'
    ? rowsForReadPhase
    : factRows.filter(row => row.task_id === manifest.task_id && row.stage === stage);
  const originalsFor = (name, source, slug) => rowsForStage(name)
    .filter(row => row.task_id === manifest.task_id)
    .flatMap(row => Array.isArray(row.evidence?.value) ? row.evidence.value : [])
    .filter(entry => entry.source === source && entry.step_slug === slug && typeof entry.ref === 'string')
    .map(entry => ({ kind: 'task_original', uri_or_path: entry.ref }));
  let currentIdentityAvailable = true;
  if (card || selectedStep !== undefined) {
    try {
      if (!phase && !commit) throw Error('当前卡身份 unavailable：需要已核当前 Phase 或真实 HEAD；没有现役 run-id 权威');
      const task = openTask(resolve(taskPath), { projectName: manifest.project_name, taskId: manifest.task_id });
      validateSkipIdentity({ materialRoot, phase, commit, runId }, task);
    } catch (error) { currentIdentityAvailable = false; errors.push(error.message); }
  }
  // P2/T008 — a read with no explicit --phase is decided by the de-duplicated Phase
  // set, never by line position. Exactly one Phase is that Phase; more than one with
  // no --phase is a named gap, because picking a row would make the Phase that gets
  // read depend on write order. Historical single-row data has no Phase and keeps
  // reading without --phase.
  const currentPhase = namedPhase ?? (declaredPhases.length === 1 ? declaredPhases[0] : undefined);
  if (namedPhase === null && declaredPhases.length > 1 && (card || selectedStep !== undefined || materialRoot)) {
    errors.push(gapOf('dispatch_phase_unbound',
      `当前 Phase unavailable：facts.jsonl 有 ${declaredPhases.length} 条 build-code 行（${declaredPhases.join('、')}），没有 --phase 就无法判定在读哪个 Phase；`
      + '不按行位置取最后一条，也不取 recorded_at 最新。补 --phase=<P#> 后重跑'));
  }
  // F-C: --phase naming a Phase with no row of its own would otherwise read every
  // evidence face as empty and report 未留痕, while the write side refuses the same
  // situation by name. Refuse here too instead of implying "this step was never done".
  if (namedPhase !== null && namedRows.length === 0 && !historicalSingleRow) {
    errors.push(gapOf('dispatch_phase_unbound',
      `当前 Phase unavailable：--phase=${namedPhase} 在 facts.jsonl 没有自己的 build-code 行，读侧不拿别的 Phase 的行顶替；`
      + '先跑该 Phase 的开工'));
  }
  let phaseRef;
  if (currentPhase && materialRoot) {
    try {
      const index = readFileSync(resolve(materialRoot, 'phases/index.md'), 'utf8');
      phaseRef = [...index.matchAll(/phases\/(P[1-9][0-9]*[^`\s|()[\]]*\.md)/g)]
        .map(match => `phases/${match[1]}`).find(ref => new RegExp(`^phases/${currentPhase}(?:[-.]|$)`).test(ref));
    } catch (error) { errors.push(`当前 Phase 指针不可读：${error.message}`); }
  }
  // P7/T021: the closeout step also needs this stage's cost readings. The Phase
  // card's budget and the append-only ledger are the only inputs; a missing
  // reading is a named gap, never a silent pass.
  let stageCost = null;
  if (phaseRef && materialRoot) {
    try {
      const phaseCardText = readFileSync(resolve(materialRoot, phaseRef), 'utf8');
      let costLedger = '';
      try { costLedger = readFileSync(resolve(taskPath, 'main-agent-cost.md'), 'utf8'); } catch { costLedger = ''; }
      let decision = null;
      if (costDecisionRef) {
        try { decision = { ...JSON.parse(readFileSync(isAbsolute(costDecisionRef) ? costDecisionRef : resolve(taskPath, costDecisionRef), 'utf8')), ref: costDecisionRef }; }
        catch { decision = null; }
      }
      stageCost = evaluateStageCost({ phaseCard: phaseCardText, ledger: costLedger, stage: stage ?? 'build-code', phase: currentPhase, decision, reasonRef: costReasonRef });
    } catch (error) { stageCost = { branch: 'unrecorded', exit_code: 1, readings: { active_minutes: null, command_calls: null, external_wait: null }, reasons: [`阶段成本不可求值：${error.message}`], missing: [{ field: 'phase_card', provider: 'Phase 卡作者' }] }; }
  }
  if ((selectedStep !== undefined || card) && !stage) errors.push('当前卡/按步检查需要显式 --stage');
  if (selectedStep !== undefined && (!Number.isSafeInteger(selectedStep) || selectedStep < 1)) errors.push('--step 必须为正整数');
  const unmatchedInvalidations = [];
  let evidence = [];
  let producerLimits = [];
  let producerLevel = null;
  try {
    // Pass the same explicit root this checker reads: --repo-root keeps its
    // current meaning, and its default is the installed workflowhub package.
    const report = runFinalChainCheck({ taskPath, ...(materialRoot ? { materialRoot } : {}), workflowRoot: resolve(repoRoot) });
    producerLevel = report.level ?? null;
    evidence = report.workflow_steps;
    producerLimits = report.limits ?? [];
    if (!materialRoot) materialRoot = report.material_root;
  }
  catch (error) { errors.push(error.message); }
  // The supersede record lives in the decision log; read it before judging
  // steps so an invalidated step cannot be reported as still evidenced.
  let decision = '';
  try {
    if (typeof materialRoot !== 'string' || !materialRoot) throw Error('材料根未取得');
    decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8');
  } catch (error) { errors.push(`decision-log.md: ${error.message}`); }
  const invalidated = invalidatedSteps(decision);
  // Route selection uses the existing final-chain level declaration/confirm
  // semantics. The authority section only contributes conflict detection and a
  // single recommendation when no declared choice exists.
  const levelInfo = levelAuthority(decision);
  const declaredLevel = producerLevel?.declared === true ? producerLevel.value : null;
  const choiceLevels = [...new Set(levelInfo.choices.map(item => item.level))];
  const recommendationLevels = [...new Set(levelInfo.recommendations.map(item => item.level))];
  let levelValue = producerLevel?.value ?? null;
  let levelUnjudged = null;
  let levelDisplay = '未读到级别事实，按完整材料检查';
  if (choiceLevels.length > 1) {
    levelUnjudged = `级别与路线存在多个不同用户选择（${choiceLevels.join('、')}）；未判`;
    levelValue = null;
  } else if (declaredLevel && choiceLevels.length === 1 && choiceLevels[0] !== declaredLevel) {
    levelUnjudged = `级别确认（${declaredLevel}）与权威节用户选择（${choiceLevels[0]}）不一致；未判`;
    levelValue = null;
  } else if (declaredLevel && choiceLevels.length === 1) {
    levelValue = declaredLevel;
    levelDisplay = levelInfo.choices.at(-1).line;
  } else {
    // A declaration whose only choice sits in a fence is not trusted.
    if (recommendationLevels.length > 1) {
      levelUnjudged = `级别与路线存在多个不同推荐（${recommendationLevels.join('、')}）；未判`;
      levelValue = null;
    } else if (recommendationLevels.length === 1) {
      levelValue = recommendationLevels[0];
      levelDisplay = levelInfo.recommendations.at(-1).line;
    } else if (choiceLevels.length === 1) {
      // A producer that cannot verify the choice's original ref withholds the
      // level *declaration*, not the user's written choice. The authority
      // section's single outside-fence choice still names the route the task is
      // run under; project that route's step table and say the choice is
      // unverified. Completion is still judged per step from its own originals,
      // so this never declares a step complete and never hides the missing ref.
      levelValue = choiceLevels[0];
      levelDisplay = `决策日志用户选择：${levelInfo.choices.at(-1).line}（选择原件未核；按该路线取步骤表，完成仍逐步按原件判）`;
    } else {
      levelValue = (declaredLevel && choiceLevels.length === 0) ? 'complex' : (producerLevel?.value ?? 'complex');
      levelDisplay = '未读到级别事实，按完整材料检查';
    }
  }
  if (!levelValue && !levelUnjudged) levelValue = 'complex';
  if (levelUnjudged) levelDisplay = levelUnjudged;
  const flowSourceFor = name => {
    if (name !== 'make-decision' || !levelValue || levelValue === 'complex') return null;
    try {
      const root = JSON.parse(readFileSync(resolve(repoRoot, `workflows/${name}/steps.json`), 'utf8'));
      const flow = root.flows?.[levelValue];
      const source = typeof flow === 'string' ? flow : flow?.steps;
      return source === `workflows/make-decision/flows/${levelValue}/steps.json` ? source : null;
    } catch { return null; }
  };
  const readReceiptCache = new Map();
  // A stage report can cover several completed steps. Group only the explicit
  // captures by their own argv, never search history or reuse a sibling's read.
  const bindings = new Map();
  let receiptError = null;
  if (Array.isArray(currentReadReceipt)) {
    for (const ref of currentReadReceipt) {
      try {
        const read = taskRelativeBytes(taskPath, ref);
        if (!read.ref.startsWith('quality/tests/')) throw Error('读取回执不在命令捕获目录');
        const { argv } = JSON.parse(read.bytes.toString('utf8'));
        const id = argv.find(arg => /^--step=[1-9]\d*$/.test(arg))?.slice(7);
        if (!id || !stage || !argv.includes(`--stage=${stage}`) || (selectedStep && Number(id) > selectedStep)
            || bindings.has(Number(id))) throw Error('逐步读取回执必须同阶段、在范围内且每步唯一');
        bindings.set(Number(id), ref);
      } catch (error) {
        receiptError = `--current-read-receipt ${ref}：${error.message}`;
        errors.push(receiptError);
        break;
      }
    }
  }
  const bindingFor = id => Array.isArray(currentReadReceipt)
    ? bindings.get(id) : typeof currentReadReceipt === 'string' ? currentReadReceipt.trim() : null;
  const skillLoadFor = (name, step, source, preferred = null) => {
    const binding = bindingFor(step.step_id);
    if (!binding) return skillLoadFailure('本次调用缺 --current-read-receipt；缺当次技能读取不能支持本步完成');
    const key = `${source}#${step.step_id}#${preferred ? 'breakdown' : 'primary'}`;
    if (readReceiptCache.has(key)) return readReceiptCache.get(key);
    const primary = declaredSkillRef(source, name, step);
    const translation = TRANSLATION_STEP_SOURCES.get(source);
    const paired = translation?.step_id === step.step_id && translation.step_slug === step.step_slug
      && !isBreakdownMethod(primary) && declaredSkillRefs(source, name, step).some(isBreakdownMethod);
    let result;
    try {
      const workspace = worktreeIdentity(materialRoot);
      const validate = (receiptRef, declared, needsBreakdown = false) => {
        const attempt = validateSkillReadReceipt({ taskPath, receiptRef, stage: name, step: step.step_id,
          declared, materialRoot, workspace, needsBreakdown });
        if (!attempt.ok) return attempt;
        const later = laterSkillReadReceipt(taskPath, attempt.ref, name, step.step_id,
          declared.file, declared.anchor, attempt.ended);
        return later ? skillLoadFailure(later) : attempt;
      };
      // The first receipt opens the author card. Only a main-method receipt
      // with a validated, earlier breakdown read can complete a paired step.
      // Follow one fixed edge only: the breakdown command has no parent flag.
      result = validate(binding, preferred ?? primary, paired && !preferred);
      if (paired && (!preferred || !result.ok)) {
        const main = preferred ? validate(binding, primary, true) : result;
        if (main.ok) {
          const first = validate(main.prerequisite, BREAKDOWN_METHOD_REF);
          if (!first.ok) result = skillLoadFailure(`主方法所引拆包回执无效：${first.reason}`);
          else if (first.ended > main.started) result = skillLoadFailure('拆包读取必须在主方法读取开始前完成');
          else result = preferred ? first : main;
        }
      }
    } catch (error) { result = skillLoadFailure(`当前读取回执不可校验：${error.message}`); }
    readReceiptCache.set(key, result);
    return result;
  };
  const readRootCommonManifest = () => {
    try { return JSON.parse(readFileSync(resolve(repoRoot, 'workflows/make-decision/steps.json'), 'utf8')); }
    catch { return null; }
  };
  const reports = [];
  const commonStepGaps = [];
  const skillBindingErrors = receiptError ? [receiptError] : [];
  let translationBindingActive = false;
  let breakdownReport = null;
  let firstReadingSkill = null;
  let readingPrerequisite = null;
  for (const name of stages.filter(name => !stage || name === stage)) {
    const flowSource = flowSourceFor(name);
    if (name === 'make-decision' && !levelUnjudged && levelValue !== 'complex' && !flowSource) {
      levelUnjudged = `已选 ${levelValue} 的流程声明缺失或路径不符，不能改读复杂路线`;
    }
    if (name === 'make-decision' && levelUnjudged) {
      errors.push(`读不到步骤定义：make-decision（${levelUnjudged}）；步骤是否完成未判定，不按「未留痕」报告`);
      reports.push({ stage: name, source: 'workflows/make-decision/steps.json', definition: 'unavailable', definition_error: levelUnjudged, mapping: '未配置', steps: [] });
      continue;
    }
    const source = flowSource ?? `workflows/${name}/steps.json`;
    const manifestPath = resolve(repoRoot, source);
    let definitions;
    let stageCommonEntries = [];
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      if (manifest.stage_slug !== name || !Array.isArray(manifest.steps) || !manifest.steps.length) throw Error('invalid steps manifest');
      definitions = manifest.steps;
      // P1/T003：共用步骤只在 make-decision 由根 steps.json 声明，读取器在按
      // `flows.<level>` 切源之后、按 --step 过滤之前合并，读回的就是本档证据位。
      if (name === 'make-decision') {
        const rootManifest = source === 'workflows/make-decision/steps.json' ? manifest : readRootCommonManifest();
        if (!rootManifest) {
          errors.push('读不到共用步骤声明面：workflows/make-decision/steps.json 不可读；四档继承结果未判定，不静默回落单档');
          commonStepGaps.push('读不到共用步骤声明面：workflows/make-decision/steps.json 不可读；四档继承结果未判定，不静默回落单档');
        } else {
          const resolution = resolveCommonSteps({ rootManifest, level: levelValue, definitions });
          for (const gap of resolution.gaps) { errors.push(gap); commonStepGaps.push(gap); }
          definitions = resolution.merged;
          stageCommonEntries = resolution.entries;
        }
      }
      if (selectedStep !== undefined && stage === name) {
        if (!definitions.some(item => item.step_id === selectedStep)) errors.push(`${name} 不存在步骤 ${selectedStep}`);
        definitions = definitions.filter(item => item.step_id <= selectedStep);
      }
    } catch (error) {
      const detail = `${manifestPath}: ${error.message}`;
      errors.push(`读不到步骤定义：${source}（${detail}）；步骤是否完成未判定，不按「未留痕」报告`);
      reports.push({ stage: name, source, definition: 'unavailable', definition_error: detail, mapping: '未配置', steps: [] });
      continue;
    }
    // P1/T003：拆包三节齐也不顶掉闸。只在本阶段把闸声明成共用步骤且挂载成功时
    // 要求这份证据，其余阶段（没有 common_steps 的夹具与旧阶段）行为不变。
    const requirementsGateRequired = stageCommonEntries.some(entry =>
      entry.common_id === REQUIREMENTS_GATE_COMMON_ID && entry.mounted && !entry.excluded);
    // Card and per-step exits enforce the P3 declarations. With --step only
    // the selected step is judged: earlier designated steps stay outside this
    // projection, so a valid step 7 card is not failed by step 6. A whole-stage
    // report keeps its existing report-only semantics.
    const enforceSkillBinding = Boolean(card || selectedStep !== undefined) && stage === name;
    const scopedDefinitions = selectedStep !== undefined
      ? definitions.filter(step => step.step_id === selectedStep)
      : definitions;
    const skillBinding = enforceSkillBinding
      ? skillDeclarationGaps({ definitions: scopedDefinitions, name, source, repoRoot })
      : { gaps: [] };
    for (const gap of skillBinding.gaps) { errors.push(gap); skillBindingErrors.push(gap); }
    // P2/T003: right after the shared declaration face and before the step
    // projection. Only the translation step of the three make-decision sources is
    // in scope. A whole-stage run (no --step/--card) now names both gaps too, but
    // the old enforceSkillBinding switch stays off for every other step.
    const translationTarget = name === 'make-decision' ? TRANSLATION_STEP_SOURCES.get(source) : null;
    // Only this step and the whole-stage report consume the translation
    // receipt. Unrelated later cards must not inherit an earlier read identity.
    const translationReadingMode = Boolean(translationTarget)
      && ((selectedStep === undefined && !card) || selectedStep === translationTarget.step_id);
    const translationGapsBySlug = new Map();
    if (translationReadingMode) {
      const translationStep = definitions.find(step => step.step_id === translationTarget.step_id
        && step.step_slug === translationTarget.step_slug);
      if (translationStep) {
        const gaps = [];
        let declarationGap = null;
        const translationRefs = declaredSkillRefs(source, name, translationStep);
        const breakdownDeclared = translationRefs.some(isBreakdownMethod);
        const declaredSkill = BREAKDOWN_METHOD_REF;
        const declarationNamed = skillBinding.gaps.some(gap => gap.includes(`${name} 第 ${translationStep.step_id} 步`));
        if (!breakdownDeclared && !declarationNamed) {
          declarationGap = `三来源翻译步缺声明：${name} 第 ${translationStep.step_id} 步（${translationStep.step_slug}）来自 ${source} 的 steps.json 没有拆包方法声明；期望 ${declaredSkill.file}#${declaredSkill.anchor}，删掉声明不得回退流程方法`;
          gaps.push(declarationGap);
        }
        // With no declaration there is no declared read to judge: the fallback
        // stage method would make every retained receipt look mismatched and
        // report a second cause that the step does not actually have.
        if (breakdownDeclared) {
          const stepReceipt = bindingFor(translationStep.step_id);
          if (!declarationNamed && (card || selectedStep !== undefined || stepReceipt)) {
            const approval = solutionResearchGateGaps({ taskPath, materialRoot, repoRoot });
            if (approval.length) gaps.push(`方案调研出口未过：${approval.join('；')}；当稿未获认可前不返回拆包正文`);
            else if (card && !stepReceipt) firstReadingSkill = BREAKDOWN_METHOD_REF;
          }
          const load = skillLoadFor(name, translationStep, source, BREAKDOWN_METHOD_REF);
          if (card && load.ok && !isBreakdownMethod(declaredSkillRef(source, name, translationStep))) {
            readingPrerequisite = resolve(taskPath, load.ref) === resolve(taskPath, stepReceipt) ? stepReceipt : load.ref;
          }
          if (!load.ok) gaps.push(`三来源翻译步缺本次读取：${name} 第 ${translationStep.step_id} 步（${translationStep.step_slug}）来自 ${source} 的拆包方法读取回执无效：${load.reason}`);
        }
        // P3/T010–T011: a receipt can prove the method was read; only the
        // artifact directory can prove the breakdown was done, so the step is
        // withheld when a section is missing or hollow. 2026-12-06: the judgment
        // used to run only on this step's own card, which left the whole-stage
        // gate (the reading closeout consumes) silent about a skipped breakdown.
        // It now runs in both modes this card already names through
        // `translationReadingMode`, so a skipped breakdown reaches `step_gate`.
        if (translationReadingMode) {
          const breakdown = breakdownArtifactCheck({ taskPath, materialRoot });
          // 内容判据只对启用日后的新任务在按步/卡模式跑：整阶段报告与任务年龄
          // 未知的夹具保持既有语义，不让历史基线多出失败名（AC-P29-007）。
          const baselineGate = requirementsGateReadbackGaps({ taskPath, materialRoot, required: requirementsGateRequired, content: false });
          const contentGate = (card || selectedStep !== undefined) ? (requirementsGateExitGaps({ taskPath, materialRoot, repoRoot }) ?? []) : [];
          const gateGaps = [...new Set([...baselineGate, ...contentGate])];
          const readbackGaps = [...gateGaps, ...breakdown.gaps];
          if (readbackGaps.length) { gaps.push(...readbackGaps); breakdownReport = { ok: false, gaps: readbackGaps }; }
          else breakdownReport = { ok: true, sections: breakdown.sections, readout: breakdown.readout };
        }
        if (gaps.length) {
          translationGapsBySlug.set(translationStep.step_slug, gaps);
          translationBindingActive = true;
          // Both gaps enter the existing skill_binding face; only the declaration
          // gap joins the general errors list, exactly like the existing P3
          // declaration face. The read gap is named by skill_binding and by the
          // step projection instead of turning every clean whole-stage report red.
          for (const gap of gaps) skillBindingErrors.push(gap);
          if (declarationGap) errors.push(declarationGap);
        }
      }
    }
    // A skipped translation step is caught from the next step's card too:
    // reading step 3+ does not prove the breakdown was done, so the same
    // directory judgment is named on the earlier row. It stays out of
    // skill_binding here so another step's artifact gap cannot withhold the card
    // that is actually being read.
    if (card && translationTarget && selectedStep !== undefined && selectedStep > translationTarget.step_id) {
      const breakdown = breakdownArtifactCheck({ taskPath, materialRoot });
      const gateGaps = [...new Set([
        ...requirementsGateReadbackGaps({ taskPath, materialRoot, required: requirementsGateRequired, content: false }),
        ...(requirementsGateExitGaps({ taskPath, materialRoot, repoRoot }) ?? []),
      ])];
      const readbackGaps = [...gateGaps, ...breakdown.gaps];
      const earlier = definitions.find(step => step.step_id === translationTarget.step_id);
      if (readbackGaps.length && earlier) {
        translationGapsBySlug.set(earlier.step_slug, readbackGaps);
        translationBindingActive = true;
      }
      if (readbackGaps.length) breakdownReport = { ok: false, gaps: readbackGaps };
      else if (!breakdownReport) breakdownReport = { ok: true, sections: breakdown.sections, readout: breakdown.readout };
    }
    // P29/T001：声明步出口（复杂第 1 步、普通/小改动/规划第 2 步）也判同一闸的
    // 内容，不等到拆包前才看。只在按步/卡模式跑，整阶段报告保持既有语义。
    const gateGapsBySlug = new Map();
    const gateLegacySlugs = new Set();
    if ((card || selectedStep !== undefined) && requirementsGateRequired) {
      const mounted = stageCommonEntries.find(entry =>
        entry.common_id === REQUIREMENTS_GATE_COMMON_ID && entry.mounted && !entry.excluded);
      const mountedStep = mounted?.attached ? definitions.find(step => step.step_slug === mounted.attached) : null;
      if (mountedStep && selectedStep === mountedStep.step_id) {
        // 存量任务不追溯内容判据，但要把 legacy: true 记进本次报告，不能与
        // “闸真过了”混成同一个空结果。
        if (requirementsGateLegacy({ taskPath, repoRoot })) {
          gateLegacySlugs.add(mountedStep.step_slug);
          errors.push('需求发现闸：存量任务（task.json.created_at 早于启用日）只走旧四件，记 legacy: true；本步不判内容判据');
        }
        const contentGaps = requirementsGateExitGaps({ taskPath, materialRoot, repoRoot });
        if (contentGaps && contentGaps.length) {
          gateGapsBySlug.set(mountedStep.step_slug, contentGaps);
          // 闸缺口是步骤级判词，不是技能声明缺口：不并入 skill_binding，
          // 否则当前卡会被连带判空，读取动作与派发卡都看不见。
          errors.push(`第 ${mountedStep.step_id} 步（${mountedStep.step_slug}）声明步出口的需求发现闸未过：${contentGaps.join('；')}`);
        }
      }
    }
    // P29/T003：研究步出口也判“先意图后草图 / 未调研先确认”，不只在首次派包步判。
    // P30/T002：按启用日分档——v1 判八字段＋研究质量，v0 只判这两条顺序；配置
    // 缺失或非法按 v1（fail-closed），并把 incomplete 记进本步判词。
    const solutionGapsBySlug = new Map();
    const solutionProtocolBySlug = new Map();
    if (card || selectedStep !== undefined) {
      const mountedResearch = stageCommonEntries.find(entry =>
        entry.common_id === 'solution-research-gate' && entry.mounted && !entry.excluded);
      const researchStep = mountedResearch?.attached ? definitions.find(step => step.step_slug === mountedResearch.attached) : null;
      if (researchStep && selectedStep === researchStep.step_id) {
        const protocol = solutionResearchProtocol({ taskPath, repoRoot });
        solutionProtocolBySlug.set(researchStep.step_slug, protocol.protocol);
        // protocol 只推导一次；v1 把同一份 protocol 传进共享出口，incomplete 只由
        // 出口内部 push 一次（不再在调用方 prepend，避免同一句缺口进两遍）。
        const gateGaps = protocol.protocol === 'v1'
          ? solutionResearchGateGaps({ taskPath, materialRoot, repoRoot, protocol })
          : null;
        // 早退（任务身份不可读）时共享出口走不到 protocol.incomplete，这里补一次；
        // 走到时缺口已由出口 push，按逐字相等去重，不重复同一句。
        const researchGaps = gateGaps === null
          ? solutionResearchOrderGaps({ taskPath, materialRoot })
          : (protocol.incomplete && !gateGaps.includes(protocol.incomplete)
            ? [protocol.incomplete, ...gateGaps]
            : gateGaps);
        if (researchGaps.length) {
          solutionGapsBySlug.set(researchStep.step_slug, researchGaps);
          errors.push(`第 ${researchStep.step_id} 步（${researchStep.step_slug}）方案调研出口未过：${researchGaps.join('；')}`);
        }
      }
    }
    // P3 — 首次派包作者前的同一第 4 步完成卡。四档的首个包作者步在 card 模式下
    // 必须先看到本档研究出口的同版认可与成形的拆包产物；缺任一件就不给可派发卡，
    // 主会话据同一张卡决定是否派发。复杂路线另有 dispatch.mjs 在写 brief 前复读。
    const authorSteps = name === 'make-decision' ? DISPATCH_AUTHOR_STEPS.get(source) : null;
    if (card && Array.isArray(authorSteps) && selectedStep !== undefined && authorSteps.includes(selectedStep)) {
      // P38 — planning's steps 5/7 are its first author dispatches. Judge the
      // material root's ownership first, named against this step, so a wrong
      // root is not reported under the research exit's「方案调研出口」prefix.
      // Only the planning source changes; normal/small/root steps 4/9 keep the
      // previous behavior and the research-exit messages keep their old text.
      const planningSource = source === 'workflows/make-decision/flows/planning/steps.json';
      const planningRootGap = planningSource && typeof materialRoot === 'string' && materialRoot
        ? materialRootOwnerGap({ taskPath, materialRoot, boundary: `第 ${selectedStep} 步` })
        : null;
      if (planningRootGap) {
        const message = `派包前置未成立：${planningRootGap}；材料根必须是本任务的 specs/<task_id> 或隔离夹具`;
        errors.push(message);
        skillBindingErrors.push(message);
      } else {
        const approved = solutionResearchGateGaps({ taskPath, materialRoot, repoRoot });
        const dispatchBreakdown = breakdownArtifactCheck({ taskPath, materialRoot });
        const dispatchGaps = [...approved, ...dispatchBreakdown.gaps];
        if (dispatchGaps.length) {
          const message = `派包前置未成立：${dispatchGaps.join('；')}；第 ${selectedStep} 步是首次派包作者入口，研究出口未过或拆包未成形前不给可派发卡`;
          errors.push(message);
          skillBindingErrors.push(message);
        }
      }
    }
    if (enforceSkillBinding && selectedStep !== undefined && !card) {
      const selected = definitions.find(step => step.step_id === selectedStep);
      if (selected && designatedSkillFor(name, selected.step_id, source)) {
        const load = skillLoadFor(name, selected, source);
        if (!load.ok) {
          const message = `指定步骤 ${name} 第 ${selected.step_id} 步（${selected.step_slug}）当前读取回执无效：${load.reason}`;
          errors.push(message);
          skillBindingErrors.push(message);
        }
      }
    }
    const applicableInvalidations = invalidated.filter(record => record.scope === name);
    for (const record of applicableInvalidations) {
      for (const token of record.slugs) {
        const numeric = /^\d+$/.test(token);
        const matched = numeric
          ? definitions.some(step => step.step_id === Number(token))
          : definitions.some(step => step.step_slug === token);
        if (!matched) unmatchedInvalidations.push(`${name}:${token}`);
      }
      for (const range of record.ranges) {
        for (let id = range.from; id <= range.to; id += 1) {
          if (!definitions.some(step => step.step_id === id)) unmatchedInvalidations.push(`${name}:${id}（范围 ${range.from}～${range.to}）`);
        }
      }
    }
    // A light-route table that still declares only facts would silently keep
    // the retired channel. Report the definition as unjudged instead.
    if (source !== `workflows/${name}/steps.json`
        && !definitions.some(step => (Array.isArray(step.completion_evidence) ? step.completion_evidence : []).some(entry => !FACTS_EVIDENCE(entry?.uri_or_path)))) {
      const reason = `${source}: 轻档步骤表仍是 facts-only，未承接声明原件；不把根复杂步骤套到轻档，也不沿用旧 facts 通道判完成`;
      errors.push(`读不到步骤定义：${source}（${reason}）；步骤是否完成未判定，不按「未留痕」报告`);
      reports.push({ stage: name, source, definition: 'unavailable', definition_error: reason, mapping: '未配置', steps: [] });
      continue;
    }
    // Both declaration fields are mandatory for every step: no silent fallback to
    // the root `#方法` anchor and no `false` masking a missing boolean. A missing
    // field is a definition error, not a missing execution fact.
    const definitionFieldGaps = new Map();
    for (const step of definitions) {
      const missing = [];
      if (typeof step.method_anchor !== 'string' || !step.method_anchor.trim()) missing.push('method_anchor（方法入口）');
      if (typeof step.requires_user_reply !== 'boolean') missing.push('requires_user_reply（显式布尔）');
      if (missing.length) definitionFieldGaps.set(step.step_slug,
        `${source} 第 ${step.step_id} 步（${step.step_slug}）缺 ${missing.join('、')}：定义错误，不回落 #方法、不用 false 掩盖`);
    }
    for (const reason of definitionFieldGaps.values()) errors.push(reason);
    const declaredCounts = new Map();
    for (const step of definitions) for (const entry of (Array.isArray(step.completion_evidence) ? step.completion_evidence : [])) {
      if (!FACTS_EVIDENCE(entry?.uri_or_path)) declaredCounts.set(entry.uri_or_path, (declaredCounts.get(entry.uri_or_path) ?? 0) + 1);
    }
    // P24 — 规划路线第 2–5 步的四道真门。只在按步/卡模式下判（整阶段报告保持既有
    // 语义），缺口按 step_slug 汇总，不新增步骤、不换判据来源。
    const planningGatesBySlug = new Map();
    const planningLegacySlugs = new Set();
    if (name === 'make-decision' && levelValue === 'planning' && (card || selectedStep !== undefined)) {
      const judged = judgePlanningSteps({
        taskPath, materialRoot, repoRoot,
        step: selectedStep ?? null,
        target: { executorId: process.env.WORKFLOWHUB_EXECUTOR_ID ?? runId ?? null },
      });
      for (const [slug, gaps] of judged.bySlug) planningGatesBySlug.set(slug, gaps);
      if (judged.legacy) planningLegacySlugs.add('direction-outline');
    }
    const producerFailure = producerDefinitionError(producerLimits, name);
    const steps = definitions.map(step => {
      const mapping = /判定消费[：:]\s*([^；;\n]+)[；;]\s*原件[：:]\s*([^。\n]+)/.exec(step.observable_result ?? '');
      const declared = (Array.isArray(step.completion_evidence) ? step.completion_evidence : []).map(entry => entry.uri_or_path === 'phases/{phase}.md'
        ? { ...entry, uri_or_path: phaseRef ?? entry.uri_or_path } : entry);
      const dynamic = originalsFor(name, source, step.step_slug);
      const dynamicChecks = dynamic.map(entry => readDeclaredEvidence(entry, { taskPath, materialRoot, shared: false,
        identity: executionIdentity, namedOnly: card || selectedStep !== undefined, taskId: manifest.task_id, source,
        stepSlug: step.step_slug, requireTaskIdentity: true }));
      // Zero eligible refs leaves the logical slot unfinished; more than one is an
      // ambiguity. The checker never resolves it by taking the newest or the first.
      const eligible = dynamicChecks.filter(check => check.present === true);
      const dynamicSlot = !dynamic.length ? []
        : eligible.length === 1 ? [eligible[0]]
          : [{ kind: 'task_original', ref: eligible.length ? eligible.map(check => check.ref).join('、') : dynamicChecks.map(check => check.ref).join('、'),
            present: false,
            reason: eligible.length > 1
              ? `多个合格动态引用（${eligible.length}）：歧义，不取最新也不取第一份；需生产者只写本步唯一合格 ref`
              : `本步逻辑槽未取得唯一合格动态 ref：${dynamicChecks.map(check => `${check.ref}（${check.reason}）`).join('；')}` }];
      const evaluated = declared.filter(entry => entry.kind !== 'task_original_ref')
        .filter(entry => !FACTS_EVIDENCE(entry?.uri_or_path))
        .filter((entry, index, all) => all.findIndex(item => item.uri_or_path === entry.uri_or_path) === index)
        .map(entry => readDeclaredEvidence(entry, { taskPath, materialRoot, shared: (declaredCounts.get(entry.uri_or_path) ?? 0) > 1, identity: executionIdentity,
          namedOnly: card || selectedStep !== undefined, taskId: manifest.task_id, source, stepSlug: step.step_slug }));
      // A declared logical slot with no producer ref stays visible as unfinished.
      if (!dynamic.length) for (const entry of declared.filter(item => item.kind === 'task_original_ref')) {
        evaluated.push(readDeclaredEvidence(entry, { taskPath, materialRoot, identity: executionIdentity, namedOnly: true,
          taskId: manifest.task_id, source, stepSlug: step.step_slug }));
      }
      const checks = [...evaluated, ...dynamicSlot];
      const factsDeclared = declared.some(entry => FACTS_EVIDENCE(entry?.uri_or_path));
      const original = checks.find(check => check.present === true) ?? null;
      // 目录声明只是导航指针，不是具名证据：它不参与「缺件即未留痕」，
      // 否则每个把目录当入口的步骤都会被判缺件。
      const declaredPhysical = declared.filter(entry => entry.kind !== 'task_original_ref'
        && !FACTS_EVIDENCE(entry.uri_or_path)
        && !String(entry.uri_or_path ?? '').trim().endsWith('/'));
      const declaredPhysicalMissing = declaredPhysical.length > 0 && !checks.some(check => check.present === true && declaredPhysical.some(entry => entry.uri_or_path === check.ref));
      const pageTriggerGap = pageTriggerGapFor(step, name);
      const uiSlotDeclared = declared.some(entry => entry.uri_or_path === 'ui_source_reply');
      const uiApplicable = name === 'make-decision' && step.step_slug === 'load-context';
      const uiCard = uiApplicable ? uiCardContext(materialRoot) : null;
      const uiGap = uiApplicable
        ? (uiCard?.gap ?? (uiCard?.isUi
          ? (uiSlotDeclared ? uiSourceGap({ taskPath, materialRoot }) : 'UI设计源首问：槽未声明（ui_source_reply）')
          : null))
        : null;
      // The closeout step must carry this stage's cost readings. A non-zero
      // branch (unrecorded/between without reason/over without a bound decision)
      // turns the step into 未留痕 with the branch named in its gap.
      if (step.step_slug === 'closeout' && stageCost && stageCost.exit_code !== 0) {
        const identity = { stage: name, step_id: step.step_id, step_slug: step.step_slug, source };
        return { ...identity, judgment: '未留痕', state: 'incomplete', basis: [],
          gap: `阶段成本门未通过：branch=${stageCost.branch}；${(stageCost.reasons ?? []).join('；')}` };
      }
      const stepSkill = declaredSkillRef(source, name, step);
      const identity = { stage: name, step_id: step.step_id, step_slug: step.step_slug, source,
        skill: { file: stepSkill.file, anchor: stepSkill.anchor },
        skill_refs: stepSkillRefs(source, name, step),
        evidence_location: mapping?.[2] ?? null, consumer: mapping?.[1] ?? null,
        evidence: checks, result: step.observable_result, method_anchor: step.method_anchor, requires_user_reply: step.requires_user_reply };
      const definitionGap = definitionFieldGaps.get(step.step_slug);
      if (definitionGap) return { ...identity, judgment: '未判定', state: 'unavailable', basis: [], definition_error: definitionGap, gap: definitionGap };
      if (pageTriggerGap) return { ...identity, judgment: '未收敛', state: 'incomplete', basis: [], gap: pageTriggerGap };
      if (uiGap) return { ...identity, judgment: '未收敛', state: 'incomplete', basis: [], gap: uiGap };
      if (producerFailure) return { ...identity, judgment: '未判定', state: 'unavailable', basis: [],
        gap: `读不到步骤定义：证据生产者未能从材料仓读取 ${source}；本条不是「步骤没做」` };
      const row = evidence.find(row => row.source === source && row.step_slug === step.step_slug);
      const producerState = row?.state;
      // A current trace cannot lend its identity to another original that the
      // producer completed. The very same basis ref must pass current checks.
      const producerCurrent = currentIdentityAvailable && (!Object.keys(executionIdentity).length || completedHumanOriginals(row).some(proof =>
        typeof proof.ref === 'string' && checks.some(check => check.ref === proof.ref && check.present === true)));
      const currentProducerState = producerCurrent ? producerState : 'unavailable';
      const stale = invalidated.some(record => record.scope === name
        && (record.slugs.has(step.step_slug) || record.slugs.has(String(step.step_id))
          || record.ranges.some(range => step.step_id >= range.from && step.step_id <= range.to)));
      if (stale) return { ...identity,
        judgment: '待重做', state: 'incomplete', basis: row?.basis ?? [],
        gap: `方向变更记录把 ${step.step_slug} 列为失效步骤：旧原件和旧 producer 事实都不算最新方向的真实执行；重做后按材料责任更新该行，本报告不建历史谱系` };
      if (!mapping) return { ...identity,
        judgment: '映射未配置', state: producerState ?? 'unavailable', basis: row?.basis ?? [],
        gap: `${source}#${step.step_slug} 缺判定消费/原件标记` };
      // Only the existing final-chain producer can establish completion. A
      // readable artifact is trace, never a completion verdict.
      // A declaration face with no readable original (empty, unreadable, or only
      // navigation directories) is itself a gap: the producer's word does not
      // complete the step while its own declaration is unmet.
      // Any declared physical original that is missing (or every declaration
      // unreadable, or only navigation directories) blocks completion: one missing
      // peer is enough, not just an all-missing face.
      // Any declared physical original without its own readable check is a gap —
      // one missing peer is enough, not just an all-missing face.
      const missingDeclaredPhysical = declaredPhysical.filter(entry => !checks.some(check => check.present === true && check.ref === entry.uri_or_path));
      const declarationUnsupported = missingDeclaredPhysical.length > 0
        || (checks.length > 0 && !checks.some(check => check.present === true));
      // P2/T003: a producer's completed original never exempts the translation
      // step from its declaration and current-read obligations, and both gaps
      // are named before any completion projection.
      const translationGap = translationGapsBySlug.get(step.step_slug);
      if (translationGap) return { ...identity,
        judgment: '未判定', state: 'unavailable', basis: row?.basis ?? [],
        gap: `${translationGap.join('；')}；三来源翻译步的缺声明与缺本次读取分别具名，二者任一存在都不投影 completed` };
      if (producerState === 'completed' && producerCurrent) {
        const skillLoad = skillLoadFor(name, step, source);
        if (!skillLoad.ok) return { ...identity, judgment: '未判定', state: 'unavailable', basis: row?.basis ?? [],
          gap: `当前步骤只接受当次技能读取：${skillLoad.reason}；旧加载或旧完成原件不能支持本次完成` };
        // One missing declared peer (or only navigation) is enough: the producer's
        // own declaration is unmet, so the step cannot be reported completed.
        if (declarationUnsupported) return { ...identity,
          judgment: '未留痕', state: 'incomplete', basis: row?.basis ?? [],
          gap: `既有 producer 判完成；声明面缺原件（${checks.filter(check => check.present !== true).map(check => `${check.ref || '（缺路径）'}（${check.reason}）`).join('；') || '步骤表未声明'}）；声明缺口阻止完成` };
        return { ...identity,
          judgment: '已完成', state: 'completed', basis: row?.basis ?? [],
          skill_load: { ref: skillLoad.ref, sha256: skillLoad.event.sha256, bytes: skillLoad.event.bytes, at: skillLoad.event.at,
            ...(skillLoad.section ? { section: skillLoad.section } : {}) },
          gap: original && !declaredPhysicalMissing ? '' : `既有 producer 判完成；声明原件未取得：${checks.filter(check => check.present !== true).map(check => `${check.ref || '（缺路径）'}（${check.reason}）`).join('；') || '步骤表未声明'}${original ? `；已沿实际 ref 读取 ${original.ref}` : ''}；完成事实来自 producer，不证明本步语义` };
      }
      if (producerState === 'not_applicable' && producerCurrent) return { ...identity,
        judgment: '不适用', state: 'not_applicable', basis: row?.basis ?? [],
        gap: '既有 producer 判不适用；本检查不另作完成判断' };
      const producerGap = (row?.limits ?? []).join('；');
      // P21/R01：调研交三样，缺一不算完成。声明缺任一件在任何 producer 状态下
      // 都判未留痕，不只在 producer 已判完成时才升级；只点名不挡就是假绿。
      if (missingDeclaredPhysical.length) return { ...identity,
        judgment: '未留痕', state: 'incomplete', basis: row?.basis ?? [],
        gap: `声明面缺原件：${missingDeclaredPhysical.map(entry => entry.uri_or_path).join('；')}；缺任一件即未留痕，不是只点名` };
      if (original) return { ...identity,
        judgment: '已留痕', state: 'unavailable', basis: row?.basis ?? [],
        gap: [`原件只证明留痕，不判完成；完成事实需既有 producer 判据${checks.some(check => check.reason.includes('多步共用')) ? '；含同 stage 共用目录/文件，通用留痕不等于本步专属原件' : ''}`, producerGap].filter(Boolean).join('；') };
      const missing = checks.length
        ? `声明的原件不可回读：${checks.map(check => `${check.ref || '（缺路径）'}（${check.reason}）`).join('；')}`
        : '本步未取得可回读声明原件；机检未读到不证明未执行；自述不代原件';
      return { ...identity,
        judgment: '未留痕', state: currentProducerState ?? 'unavailable', basis: row?.basis ?? [],
        gap: `${missing}；facts 补充通道${factsDeclared ? (row ? `未判完成${producerGap ? `（${producerGap}）` : ''}` : '缺行') : '未声明'}` };
    });
    // P24：规划真门的缺口先记进判词，再走同一张步投影；不早退、不丢 skill_refs。
    for (const row of steps) {
      const planningGap = planningGatesBySlug.get(row.step_slug);
      if (planningGap && planningGap.length) {
        row.judgment = '未判定';
        row.state = 'incomplete';
        row.gap = `${row.gap ? `${row.gap}；` : ''}规划步真门未过：${planningGap.join('；')}`;
        row.planning_gate = true;
        errors.push(`第 ${row.step_id} 步（${row.step_slug}）规划步真门未过：${planningGap.join('；')}`);
      }
      if (planningLegacySlugs.has(row.step_slug)) row.planning_gate_legacy = true;
    }
    // P29：闸缺口只改判词，不丢技能/证据字段——早退会把 skill_refs 一起丢掉，
    // 卡生成与读取动作会被连带打断，闸缺口反而看不见。
    for (const row of steps) {
      const gateGap = gateGapsBySlug.get(row.step_slug);
      if (gateGap) {
        row.judgment = '未判定';
        row.state = 'unavailable';
        row.gap = `${row.gap ? `${row.gap}；` : ''}声明步出口的需求发现闸未过：${gateGap.join('；')}`;
        row.gate_gap = true;
      }
      const solutionGap = solutionGapsBySlug.get(row.step_slug);
      if (solutionGap) {
        row.judgment = '未判定';
        row.state = 'unavailable';
        row.gap = `${row.gap ? `${row.gap}；` : ''}方案调研出口未过：${solutionGap.join('；')}`;
        row.solution_gap = true;
      }
      const protocolOf = solutionProtocolBySlug.get(row.step_slug);
      if (protocolOf) row.solution_research_protocol = protocolOf;
      if (gateLegacySlugs.has(row.step_slug)) row.requirements_gate_legacy = true;
    }
    if (producerFailure) errors.push(`读不到步骤定义：${source} 的证据生产者读取失败（${producerFailure}）；留痕状态未判定`);
    const definitionError = producerFailure ?? (definitionFieldGaps.size ? [...definitionFieldGaps.values()].join('；') : null);
    reports.push({ stage: name, source, definition: definitionError ? 'unavailable' : 'available',
      definition_error: definitionError, mapping: steps.every(row => row.consumer && row.evidence_location) ? '已配置' : '未配置', steps,
      ...(stageCommonEntries.length ? { common_steps: stageCommonEntries } : {}) });
  }
  if (stage && !stages.includes(stage)) errors.push(`未知阶段：${stage}`);
  // P7/T016: one machine projection of the same judgments; the process exit
  // reads this and nothing else about steps.
  const stepGate = buildStepGate({ reports, selectedStep, stageGateRef, materialRoot, taskPath, cost: stageCost,
    producingStageReport: Boolean(stage) && selectedStep === undefined && !card && reports.length === 1 });
  let modules = [];
  let batchGaps = [];
  let deferralGaps = [];
  let strictUnconverged = [];
  let convergenceReadable = false;
  let convergenceFormat = null;
  const fiveMaterialGaps = [];
  // The current decision owns both the module set and its evidence pointer.
  const mappings = legacyIdMappings(decision);
  // Old WPn headings and Chinese package headings name the same package set.
  // An explicit 旧编号对照 row still wins when it maps a Chinese number to a
  // different WP id; without one the Chinese number itself is the module id.
  const mappingGaps = [];
  const expected = [];
  const unpairedHeadings = { wp: new Map(), chinese: new Map(), v2: new Map() };
  const headingNumber = match => match[1] ?? packageNumber(match[2] ?? match[3] ?? match[4]);
  const mappedPackageId = number => {
    const mapped = mappings.get(`工作包 ${number}`);
    return mapped && /^WP-?\d+$/.test(mapped) ? String(Number(mapped.match(/\d+/)[0])) : number;
  };
  // Fenced examples are examples: a fenced `### 4.1` or a fenced 包目录 row must
  // not create a phantom package. Scan line by line with an explicit mask.
  const decisionLines = decision.split(/\r?\n/);
  const fencedLine = (() => {
    const mask = [];
    let fence = null;
    for (const line of decisionLines) {
      const marker = /^\s*(`{3,}|~{3,})/.exec(line);
      if (marker) {
        if (!fence) fence = marker[1];
        else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
        mask.push(true);
        continue;
      }
      mask.push(fence !== null);
    }
    return mask;
  })();
  // The current v2 material separates navigation from content: 「## <n>. 包目录」
  // is an ordered/table index only, and 「## <n>. 每包设计」 carries one
  // `### <n>.<package>` section per package. The package sections are
  // authoritative for the module set (they hold the design); the directory is
  // compared against them and any one-sided entry is a named gap, never silently
  // added or dropped. The section number is read from the real heading instead
  // of assuming 4, and a log without that section keeps the old WP/Chinese
  // reading unchanged.
  const sectionHeadingIndex = (number, title) => decisionLines.findIndex((line, index) =>
    !fencedLine[index] && new RegExp(`^##\\s*${number}\\.\\s*${title}\\s*$`).test(line));
  const anySectionHeadingIndex = title => decisionLines.findIndex((line, index) =>
    !fencedLine[index] && new RegExp(`^##\\s*\\d+\\.\\s*${title}\\s*$`).test(line));
  const designIndex = ['每包设计', '工作包与决定'].map(title => anySectionHeadingIndex(title)).filter(index => index >= 0).sort((left, right) => left - right)[0] ?? -1;
  const designNumber = designIndex >= 0 ? /^##\s*(\d+)\./.exec(decisionLines[designIndex])[1] : null;
  const v2Heading = designNumber ? new RegExp(`^###\\s+${designNumber}\\.(\\d+)\\s`) : null;
  // The v2 section form counts only inside 「每包设计」; a `### <n>.<m>` heading in
  // any other section is that section's numbering, not a package.
  const designEnd = designIndex < 0 ? -1 : (() => {
    for (let index = designIndex + 1; index < decisionLines.length; index += 1) {
      if (/^##\s/.test(decisionLines[index])) return index;
    }
    return decisionLines.length;
  })();
  const inDesignSection = index => designIndex >= 0 && index > designIndex && index < designEnd;
  const pairPackage = (id, form) => {
    for (const [name, bucket] of Object.entries(unpairedHeadings)) {
      if (name === form) continue;
      const paired = bucket.get(id) ?? 0;
      if (paired > 0) { bucket.set(id, paired - 1); return; }
    }
    expected.push(id);
    unpairedHeadings[form].set(id, (unpairedHeadings[form].get(id) ?? 0) + 1);
  };
  const packageEntries = [];
  const packageIdAt = decisionLines.map((line, index) => {
    if (fencedLine[index]) return null;
    if (v2Heading && inDesignSection(index)) {
      const v2 = v2Heading.exec(line);
      if (v2) { const id = String(Number(v2[1])); packageEntries.push({ id, form: 'v2' }); return id; }
    }
    const match = PACKAGE_HEADING.exec(line);
    if (!match) return null;
    const number = headingNumber(match);
    if (number === null) return null;
    const form = match[1] ? 'wp' : 'chinese';
    const id = form === 'wp' ? number : mappedPackageId(number);
    packageEntries.push({ id, form });
    return id;
  });
  for (const { id, form } of packageEntries) pairPackage(id, form);
  // A 包目录 that contradicts the authoritative 包节 is a named gap. Only the
  // bounded 包目录 section is read, and only fenced-free lines, so prose and
  // example rows cannot mint packages.
  const directoryIds = (() => {
    const start = sectionHeadingIndex('\\d+', '包目录');
    if (start < 0) return null;
    let end = decisionLines.length;
    for (let index = start + 1; index < decisionLines.length; index += 1) {
      if (/^##\s/.test(decisionLines[index])) { end = index; break; }
    }
    const ids = [];
    for (let index = start + 1; index < end; index += 1) {
      if (fencedLine[index]) continue;
      const row = /^\|\s*(?:包\s*)?(\d+)\s*\|/.exec(decisionLines[index]);
      const item = /^(\d+)\.\s/.exec(decisionLines[index]);
      if (row) ids.push(String(Number(row[1])));
      else if (item) ids.push(String(Number(item[1])));
    }
    return ids;
  })();
  const packageSetGaps = [];
  // A declared 包目录 with no readable entry is a named gap: an empty index can
  // neither confirm nor contradict the authoritative package sections.
  // Only the v2 `### <n>.<m>` section form is compared with the directory; a
  // 包目录 with real `### 包 N：` sections must not be reported as directory-only.
  const hasV2Sections = packageEntries.some(entry => entry.form === 'v2');
  if (v2Heading && hasV2Sections && directoryIds && directoryIds.length === 0) packageSetGaps.push('包目录未列任何包：目录索引为空，不能核对包节');
  if (v2Heading && hasV2Sections && directoryIds) {
    const sectionIds = packageEntries.filter(entry => entry.form === 'v2').map(entry => entry.id);
    for (const id of new Set(directoryIds.filter(value => !sectionIds.includes(value)))) packageSetGaps.push(`包目录与包节不一致：包 ${id} 只有目录无包节`);
    for (const id of new Set(sectionIds.filter(value => !directoryIds.includes(value)))) packageSetGaps.push(`包目录与包节不一致：包 ${id} 只有包节无目录`);
  }
  const pointers = convergencePointerRefs(decision);
  // Resolve only the current decision's own references; prose alone is not proof.
  const section = (body, pattern) => {
    const range = sectionRange(body, pattern);
    return range ? range.lines.slice(range.start + 1, range.end).join('\n') : '';
  };
  const moduleBody = id => {
    const starts=decisionLines.map((line,index)=>packageIdAt[index]===id?index:-1).filter(index=>index>=0);
    if(starts.length!==1)return '';
    let end=starts[0]+1;
    while(end<decisionLines.length&&!packageIdAt[end]&&!/^#{1,3}\s/.test(decisionLines[end]))end++;
    return decisionLines.slice(starts[0]+1,end).join('\n');
  };
  const decisionBody = id => {
    const direct=section(decision,new RegExp(`^#{1,6}\\s+${id}\\s*[—–-]`));
    if(direct)return direct;
    for(const [label,legacy] of mappings){
      if(legacy!==id||!label.startsWith('决定 '))continue;
      const body=section(decision,new RegExp(`^#{1,6}\\s+决定\\s*${label.slice(3)}\\s*[:：]`));
      if(body)return body;
    }
    return '';
  };
  const tableRow = id => decision.split(/\r?\n/).filter(line=>new RegExp(`^\\|\\s*${id}\\s*\\|`).test(line));
  // Range expansion is bounded by the real AC rows, not a fixed quota.
  const acRowCount = decision.split(/\r?\n/).filter(line => /^\|\s*AC-[A-Z0-9-]+\s*\|/.test(line)).length;
  let details = '';
  const detailRefs = [...new Set([...decision.matchAll(/`(quality\/evidence\/[^`\n]*module-details[^`\n]*\.md)`/g)].map(match=>match[1]))];
  if(detailRefs.length===1 && !detailRefs[0].split('/').some(part=>part==='..'||part==='.') && !detailRefs[0].includes('\\')) {
    try {
      const root=realpathSync(resolve(taskPath,'quality/evidence')), path=realpathSync(resolve(taskPath,detailRefs[0])), rel=relative(root,path);
      if(rel!=='..'&&!rel.startsWith('../')&&!isAbsolute(rel))details=readFileSync(path,'utf8');
    } catch { /* Each dependent cell reports its unresolved details anchor below. */ }
  }
  const compact = value => value.replace(/\s+/g,'');
  const cellPresent = (value, field, moduleId) => {
    if(!value)return false;
    const allModules=field==='依赖'&&value==='全部包'&&expected.length>0&&expected.every(id=>moduleBody(id).trim());
    const explicitNone=/^(?:依赖|未决\/无)$/.test(field)&&/^无(?:（[^）]*）)?$/.test(value);
    // Lists compare complete named consumers, never arbitrary word fragments.
    const consumerList = text => text.split(/[、，,]|与/).map(compact).filter(Boolean).sort().join('\n');
    const consumers=field==='消费者'?moduleBody(moduleId).split(/\r?\n/).filter(line=>/消费者/.test(line)).join('\n'):'';
    const sourcedConsumer=[...consumers.matchAll(/消费者(?:是|为|[：:])\s*([^。\n；]+)/g)].some(match=>consumerList(match[1])===consumerList(value));
    let found=false, valid=true;
    // A decision id can evidence goal, boundary, risk and the chosen approach.
    // It cannot stand in for acceptance, dependency, consumer or open-item
    // fields; those need their own token species.
    for(const match of value.matchAll(/D-\d{3}/g)) {
      if(!['目标','边界','风险','方案与取舍'].includes(field)) continue;
      found=true;
      const body=decisionBody(match[0]);
      const label=field==='目标'?'做什么':field==='边界'?'不做什么':field==='风险'?'风险':null;
      const content=label?body.split(/\r?\n/).find(line=>new RegExp(`^- \\*\\*${label}\\*\\*[：:]\\s*\\S`).test(line)):body.trim();
      if(!content)valid=false;
    }
    // A Chinese decision reference can evidence the same fields as a D id; it
    // cannot stand in for acceptance, dependency, consumer or open-item fields.
    for(const match of value.matchAll(/(?<![\w-])决定\s*(\d+)(?!\d)/g)) {
      if(!['目标','边界','风险','方案与取舍'].includes(field)) continue;
      found=true;
      const decisionId=String(Number(match[1]));
      const mapped=mappings.get(`决定 ${decisionId}`), body=mapped?decisionBody(mapped):'';
      const label=field==='目标'?'做什么':field==='边界'?'不做什么':field==='风险'?'风险':null;
      const content=label?body.split(/\r?\n/).find(line=>new RegExp(`^- \\*\\*${label}\\*\\*[：:]\\s*\\S`).test(line)):body.trim();
      if(!body||!content){valid=false;mappingGaps.push(`决定 ${decisionId} 未取得旧编号映射或正文`);errors.push(`${moduleId}/${field}: 决定 ${decisionId} 未取得旧编号映射或正文`);}
    }
    // Project AC ids carry a package prefix (AC-C06-1, AC-D01) next to the
    // plain AC-01 form. The token still has to resolve to exactly one real
    // table row with a non-empty cell; nothing else about the check relaxes.
    const acSpans=[];
    for(const match of value.matchAll(/(?<![\w-])AC-(?:[A-Z][A-Z0-9]*(?:-\d+)?|\d+)[a-z]?(?:\s*[～~]\s*(?:AC-[A-Z0-9-]+|\d+|[A-Za-z][A-Za-z0-9-]*\d))?(?![\w~～-])/g)) {
      found=true;
      acSpans.push({index:match.index,end:match.index+match[0].length});
      const raw=match[0].replace(/\s+/g,'');
      const [start,end]=raw.split(/[～~]/);
      const expanded=expandAcRange(start,end,acRowCount);
      if(expanded.invalid){valid=false;continue;}
      for(const id of expanded.ids){
        const rows=tableRow(id);
        if(rows.length!==1||!rows[0].split('|').slice(2,-1).some(cell=>cell.trim()))valid=false;
      }
    }
    // A legal token must not hide a malformed AC-like token in the same cell.
    for(const broad of value.matchAll(/AC-[A-Za-z0-9-]+/g)) {
      if(!acSpans.some(span=>broad.index>=span.index&&broad.index+broad[0].length<=span.end))valid=false;
    }
    for(const match of value.matchAll(/OI-\d+/g)) {
      found=true; const rows=tableRow(match[0]);
      if(rows.length!==1||!rows[0].split('|').slice(2,-1).some(cell=>cell.trim()))valid=false;
    }
    for(const match of value.matchAll(/details§(\d+)/g)) {
      found=true;
      if(!section(details,new RegExp(`^#{1,6}\\s+${match[1]}(?:\\s|[.)、])`)).trim())valid=false;
    }
    for(const match of value.matchAll(/WP(\d+)(?:(?:[～~–-](?:WP)?(\d+))|((?:\/\d+)+))?/g)) {
      found=true;
      const start=Number(match[1]), end=Number(match[2]), count=end-start+1;
      if(match[2]&&(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||count>expected.length)){valid=false;continue;}
      const ids=match[2]?Array.from({length:count},(_,i)=>String(start+i)):match[3]?[match[1],...match[3].slice(1).split('/')]:[match[1]];
      if(!ids.length||ids.some(id=>!expected.includes(id)||!moduleBody(id).trim()))valid=false;
    }
    // A real AC/WP token does not vouch for an unrelated named consumer.
    if(field==='消费者'&&!sourcedConsumer&&!/^(?:WP\d+(?:[、,\/～~–-](?:WP)?\d+)*)$/.test(value))return false;
    return valid&&(allModules||explicitNone||sourcedConsumer||found);
  };
  const convergenceRef = pointers.length === 1 ? pointers[0] : null;
  const safeRef = convergenceRef && !convergenceRef.split('/').some(part => part === '..' || part === '.') && !convergenceRef.includes('\\');
  // A missing pointer and a pointer that escapes the task evidence range are
  // different failures: the first has no reference at all, the second has one
  // that resolves outside the only place a current checklist may live.
  let rangeGap = null;
  let checklistDigest = null;
  let checklistVersionGaps = [];
  let checklistDerivation = null;
  const originalEvidenceGaps = [];
  // A package row may name its own original as a task-relative path, optionally
  // with a `#anchor`. Only the path part is opened; the anchor is kept in the
  // report but never resolved as a file name. A label-shaped cell (`ev-1`) or an
  // empty cell exposes no bytes, so it is a named gap and `complete=false`: it
  // must not be read as an accepted original. TCR-P2-01 (2026-11-21) supersedes
  // the frozen five-column oracle that used to accept `ev-1` silently.
  const packageEvidence = (cell, id) => {
    const text = String(cell ?? '').trim();
    const raw = /`([^`]+)`/.exec(text)?.[1]
      ?? (/^quality\/\S+\.(?:md|json|txt|output)(?:#\S*)?$/.test(text) ? text : null);
    if (!raw) {
      if (!text || /^[\s—\-]*$/.test(text)) {
        originalEvidenceGaps.push(`证据缺当前原件：${id ? `包 ${id} ` : ''}证据格为空，未读到字节`);
        return null;
      }
      originalEvidenceGaps.push(`证据标签非原件：${id ? `包 ${id} ` : ''}${text} 没有可读字节，不按原件计`);
      return { ref: text, present: null, label: true };
    }
    const [ref, anchor] = raw.split('#');
    if (!ref || !/^quality\//.test(ref) || ref.split(/[\\/]/).includes('..')) {
      originalEvidenceGaps.push(`证据标签非原件：${id ? `包 ${id} ` : ''}${text} 不是本任务 quality/ 下的可读原件`);
      return { ref: text, present: null, label: true };
    }
    try {
      const evidenceRoot = realpathSync(resolve(taskPath, 'quality/evidence'));
      const resolved = realpathSync(resolve(taskPath, ref));
      const evidenceRel = relative(evidenceRoot, resolved);
      if (evidenceRel === '..' || evidenceRel.startsWith('../') || isAbsolute(evidenceRel)) throw Error('越出当前任务证据范围');
      const bytes = readFileSync(resolved);
      return { ref: raw, present: true, digest: createHash('sha256').update(bytes).digest('hex'),
        ...(anchor ? { anchor: `#${anchor}` } : {}) };
    } catch (error) {
      originalEvidenceGaps.push(`证据原件不可读：${id ? `包 ${id} ` : ''}${ref}（${error.message}）`);
      errors.push(`${id}/证据: 原件不可读：${ref}（${error.message}）`);
      return { ref: raw, present: false, reason: error.message, ...(anchor ? { anchor: `#${anchor}` } : {}) };
    }
  };
  try {
    if (!convergenceRef) throw Error('未取得唯一当前任务收敛清单指针');
    if (!safeRef) { rangeGap = '指针越出当前任务证据目录'; throw Error(`收敛清单越界：${convergenceRef}（${rangeGap}；未取得唯一当前任务收敛清单指针）`); }
    const root = realpathSync(resolve(taskPath, 'quality/evidence'));
    const path = realpathSync(resolve(taskPath, convergenceRef));
    const rel = relative(root, path);
    if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) { rangeGap = '实际路径越出当前任务证据目录'; throw Error(`收敛清单越界：${convergenceRef}（${rangeGap}）`); }
    const bodyBytes = readFileSync(path);
    checklistDigest = createHash('sha256').update(bodyBytes).digest('hex');
    const body = bodyBytes.toString('utf8');
    // The ledger's own derivation sentence is the only version marker the v2
    // format carries. Align it with the decision-log bytes this check read; a
    // stale pointer is a named gap, not a limit that keeps the row complete.
    checklistDerivation = checklistDerivationGaps({ body, decisionBytes: decision ? Buffer.from(decision, 'utf8') : null });
    checklistVersionGaps = checklistDerivation.gaps;
    const tableLines = body.split(/\r?\n/);
    const header = tableLines.find(line => /^\|\s*包\s*\|/.test(line));
    const headerCells = header ? header.split('|').slice(1, -1).map(cell => cell.trim()) : [];
    // A 5-column status table (包/状态/五段表位置/证据/未决) has no 8-field
    // evidence, but its state column is a real per-package verdict. The
    // ten-column checklist (8 field cells + 状态, optionally followed by the
    // five analysis columns) declares 状态 in its header too; both formats name
    // every package whose state is not 已收敛.
    const fiveColumn = headerCells.length === 5 && headerCells[0] === '包' && headerCells[1] === '状态';
    const statusColumn = fiveColumn || headerCells.includes('状态');
    const statusIndex = fiveColumn ? 1 : statusColumn ? headerCells.indexOf('状态') : 9;
    modules = tableLines.map((line, index) => ({ line, number: index + 1 }))
      .filter(entry => /^\|\s*\d+\s/.test(entry.line)).map(({ line, number }) => {
        const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
        const packageId = /^\d+/.exec(cells[0])?.[0];
        if (fiveColumn) return { name: cells[0], fields: [], state: cells[1] ?? '', pending: cells[4] ?? '', source: convergenceRef, line: number,
          source_digest: checklistDigest, evidence: packageEvidence(cells[3], packageId) };
        const fields = ['目标', '边界', '方案与取舍', '验收', '风险', '依赖', '消费者', '未决/无'];
        return { name: cells[0], fields: fields.map((name, index) => {
          const reference=cells[index+1]??'', present=cellPresent(reference,name,packageId);
          if(!present)errors.push(`${cells[0]}/${name}: 未取得可回读的当前证据：${reference||'缺项'}`);
          return {name,reference,present};
        }), state: cells[statusIndex] ?? '', pending: cells[8] ?? '', analysis: cells.slice(statusIndex + 1), source: convergenceRef, line: number,
          source_digest: checklistDigest };
      });
    convergenceReadable = true;
    if (!modules.length) errors.push(`${convergenceRef}: 未读到模块行`);
    // A self-declared 已收敛 row still has to show its own independent cold read:
    // a per-package 冷读记录 section that safely reads back the card section
    // digest, the cold-read original digest and the five/six answers, and that a
    // revision was re-read by a new reader. Bare markers and headings do not pass.
    // The trigger is the row's own state, never a five-column table nor a
    // 「目标与成功意图」 header: a pure ten-column row that says 已收敛 without its
    // cold read fails too. These gaps stay in complete/gaps only: the public exit
    // code reflects the 状态 column, as make-decision states.
    const fullTen = headerCells.includes('目标与成功意图');
    const modsForStrict = modules;
    const packageBatchMap = new Map(modules.map(row => {
      const id = /^\d+/.exec(row.name)?.[0];
      return [id, id ? packageBatches(packageBlock(body, id)) : []];
    }));
    for (const row of modules) {
      if (row.state !== '已收敛') continue;
      const id = /^\d+/.exec(row.name)?.[0];
      const gaps = [];
      if ((row.analysis ?? []).some(cell => /待你定/.test(cell))) {
        gaps.push('分析仍待定');
        errors.push(`${row.name}/五类分析: 已收敛行仍有待你定项`);
      }
      if (id) {
        const cold = coldReadGaps({ id, body, taskPath, taskName: row.name });
        gaps.push(...cold.gaps);
        errors.push(...cold.errors);
        // P5/ORACLE-MD-005: every包 in a full ledger (>=3 packages) must bind a
        // readable chat receipt, the discussion batch and design order; missing
        // the 真实问答 pointer itself is a gap. Two-package controlled fixtures
        // stay governed by their own frozen oracles.
        const block = packageBlock(body, id);
        // The extra P5 strict pair (真实问答/讨论批次/先设计后提问) stays a
        // full-ledger rule: F1 only widens the cold-read trigger, it does not
        // impose the three-plus-package extras on a bare ten-column row.
        if ((fiveColumn || fullTen) && block && Array.isArray(modsForStrict) && modsForStrict.length >= 3) {
          const batch = (packageBatchMap.get(id) ?? [])[0] ?? null;
          gaps.push(...p5StrictGaps({ id, block, taskPath, batch }));
          // 讨论原件四要素/批次对不上：不是证据缺口，而是未收敛点名。
          if (!batch || !discussionBindingOk({ id, block, taskPath, batch })) strictUnconverged.push(gapOf('PACKAGE_UNCONVERGED', '未收敛：' + row.name));
        }
      } else {
        gaps.push('缺冷读记录');
        errors.push(`${row.name}/冷读: 已收敛行缺包编号，无法回读冷读`);
      }
      if (gaps.length) row.evidenceGaps = [...new Set(gaps)];
    }
    // The P1 declaration block is read for every table shape: once a package
    // declares the five same-package originals, its missing classes and
    // identity mismatches join the evidence gaps (and therefore the exit code).
    const lightRoute = levelValue === 'small';
    const checklistVersioned = /轮次\s*[=:：]|(?:^|\n)\s*round\s*[:：]/m.test(body)
      || /^###\s*包\s*\d+\s*$/m.test(body);
    for (const row of modules) {
      const id = /^\d+/.exec(row.name)?.[0];
      if (!id || row.state !== '已收敛') continue;
      const block = declarationBlock(body, id);
      const lightPackage = lightRoute || isLightPackageBlock(block);
      const declared = lightPackage
        ? lightPackageGaps({ id, body, taskPath, taskName: row.name })
        : fiveMaterialDeclarationGaps({ id, body, taskPath, taskName: row.name, taskId: manifest?.task_id, versioned: checklistVersioned });
      row.evidenceGaps = [...new Set([...(row.evidenceGaps ?? []), ...declared.gaps])];
      fiveMaterialGaps.push(...declared.gaps);
      if (!lightPackage && declared.gaps.some(gap => /缺五件声明/.test(gap))) strictUnconverged.push(gapOf('PACKAGE_UNCONVERGED', `未收敛：${row.name}（缺五件声明）`));
      errors.push(...declared.errors);
    }
    convergenceFormat = fiveColumn ? 'five-column-status' : statusColumn ? 'status-column-evidence' : 'eight-field-evidence';
    // 跨包不合批：同一讨论批次被多个包共用就是病根，直接点名，不靠目录非空。
    const batchUse = new Map();
    for (const row of modules) {
      const id = /^\d+/.exec(row.name)?.[0];
      if (!id) continue;
      for (const batch of packageBatchMap.get(id) ?? []) {
        const list = batchUse.get(batch) ?? [];
        list.push(row.name);
        batchUse.set(batch, list);
      }
    }
    batchGaps = [...batchUse.entries()].filter(([, names]) => new Set(names).size > 1)
      .map(([batch, names]) => `跨包合批：批次 ${batch} 被包 ${[...new Set(names)].join('、')} 共用`);
    // 已收敛但带可推迟项的包：可推迟不是通过。
    const deferralRows = modules.filter(row => {
      const id = /^\d+/.exec(row.name)?.[0];
      if (!id || row.state !== '已收敛') return false;
      const visible = (packageBlock(body, id) ?? '').split(/\r?\n/)
        .filter(line => !/无\s*[（(][^）)]*可推迟/.test(line))
        .filter(line => !/可推迟\s*[:：]\s*无/.test(line)).join('\n');
      return /可推迟/.test(visible);
    }).map(row => gapOf('PACKAGE_UNCONVERGED', '未收敛：' + row.name));
    deferralGaps = deferralRows;
  } catch (error) { errors.push(`${convergenceRef ?? '收敛清单'}: ${error.message}`); }
  const level = levelDisplay;
  const ids = modules.map(row => /^\d+/.exec(row.name)?.[0]);
  const missing = expected.filter(id => !ids.includes(id));
  const duplicate = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  const unknown = ids.filter(id => !expected.includes(id));
  const statusColumnFormat = convergenceFormat === 'five-column-status';
  // A 状态 cell that is not 已收敛 is a named unconverged package in every
  // status-bearing table. Empty or missing state never passes as converged;
  // a missing package name falls back to the row line instead of an empty
  // string. Missing field evidence stays a separate gap.
  const statusBearing = convergenceFormat === 'five-column-status' || convergenceFormat === 'status-column-evidence';
  const stateGaps = modules
    .filter(row => row.state !== '已收敛' && (statusBearing || (row.state ?? '') !== ''))
    .map(row => gapOf('PACKAGE_UNCONVERGED', '未收敛：' + (row.name || `第 ${row.line} 行`)));
  // 「无（…）」不是无：括号里交代了未测/交接但仍写「无」，按未收敛点名。
  const ordinaryPendingGaps = modules
    .filter(row => /^已收敛/.test(String(row.state ?? '')))
    .filter(row => {
      const pending = String(row.pending ?? '').trim();
      if (!pending || /^(?:无|—|-|不适用|无未决)$/.test(pending)) return false;
      if (/^无\s*[（(]/.test(pending)) return false;
      if (/^可推迟\s*[:：]\s*无/.test(pending)) return false;
      return true;
    })
    .map(row => gapOf('PACKAGE_UNCONVERGED', '未收敛：' + (row.name || `第 ${row.line} 行`)));
  const parenthesizedPendingGaps = modules
    .filter(row => /^无\s*[（(]/.test(String(row.pending ?? '')))
    .filter(row => !/^无\s*[（(]\s*(?:理由|原因|可推迟|不适用|本包无未决|已核)/.test(String(row.pending ?? '')))
    .map(row => gapOf('PACKAGE_UNCONVERGED', '未收敛：' + (row.name || `第 ${row.line} 行`)));
  // ORACLE-MD-007: evidence-class gaps are real failures and set exit 1 below;
  // naming/format notes stay report-only. Keep this list aligned with the
  // gaps.push sites in coldReadGaps/packageBlock and with SKILL:382/462.
  const evidenceGaps = modules.flatMap(row => (row.evidenceGaps ?? []).map(gap => `${row.name || `第 ${row.line} 行`}：${gap}`));
  const fieldGaps = statusColumnFormat ? [] : modules.filter(row => row.fields.some(field => !field.present)).map(row => row.name);
  const strictGaps = [...new Set([...deferralGaps, ...strictUnconverged])];
  const gaps = statusColumnFormat
    ? (modules.length ? [...stateGaps, ...parenthesizedPendingGaps, ...ordinaryPendingGaps, ...strictGaps, ...evidenceGaps, ...fiveMaterialGaps, ...batchGaps] : ['收敛清单无可读模块行'])
    : [...stateGaps, ...parenthesizedPendingGaps, ...strictGaps, ...evidenceGaps, ...fiveMaterialGaps, ...fieldGaps, ...batchGaps];
  // A package is only "missing" once the current checklist itself was read; an
  // absent or out-of-range ledger is already named by the pointer gap and must
  // not also claim, per package, a fact about bytes nobody opened.
  gaps.push(...(convergenceReadable ? missing.map(id => `缺模块 WP${id}`) : []), ...duplicate.map(id => `重复模块 WP${id}`), ...unknown.map(id => `未知模块 WP${id}`), ...mappingGaps,
    ...packageSetGaps, ...originalEvidenceGaps, ...checklistVersionGaps);
  if (!expected.length || new Set(expected).size !== expected.length) {
    gaps.push('权威模块集合未取得或重复');
    errors.push('decision-log.md: 权威模块集合未取得或重复');
    // A log that already declares packages (package directory, headings or a
    // checklist pointer) cannot leave the authoritative module set empty or
    // duplicated and still pass the direction stage. A bare pre-convergence
    // log keeps the report-only gap.
    const declaresPackages = pointers.length > 0
      || /^##\s*\d+\.\s*包目录/m.test(decision)
      || /^#{2,4}\s*(?:WP-?\d+|工作包\s*\d+)/m.test(decision);
    if (declaresPackages) gaps.push('权威模块集合未取得或重复（已声明收敛）');
  }
  if (!convergenceRef) gaps.push('收敛清单指针未取得');
  else if (rangeGap) gaps.push(`收敛清单越界：${convergenceRef}（${rangeGap}）`);
  else if (!convergenceReadable) gaps.push('收敛清单不可读');
  // A direction log that already declares packages must name its current
  // checklist. A bare pre-convergence log (no packages) keeps exit 0.
  if (!convergenceRef && expected.length) gaps.push(`收敛清单缺指针：已声明 ${expected.length} 个工作包`);
  // A task that declares no convergence checklist at all is a legitimate
  // pre-convergence state (exit stays 0). Two or more candidate pointers is a
  // different failure: the single current checklist is not identifiable.
  if (pointers.length > 1) gaps.push(`收敛清单指针候选数：${pointers.length}`);
  const gap_codes = gaps.map(gap => explicitKinds.get(gap) ?? gapFailureCode(gap));
  const convergence = { source: convergenceRef, expected_modules: expected, complete: gaps.length === 0 && expected.length > 0, gaps, gap_codes };
  const invalidatedList = invalidated.flatMap(record => [...record.slugs, ...record.ranges.map(range => `${range.from}～${range.to}`)]);
  // Per-line readable record values, plus one named gap per missing label. Both
  // stay in the report: named field gaps never enter errors or the exit code.
  const invalidatedRecords = invalidated.map(record => ({
    line: record.line,
    scope: record.scope,
    raw_scope: record.rawScope,
    rework: record.rework,
    steps: [...record.slugs],
    ranges: record.ranges.map(range => ({ from: range.from, to: range.to })),
    fields: { ...record.fields },
  }));
  const invalidationGaps = invalidated.flatMap(record => INVALIDATION_FIELDS
    .filter(field => !record.fields[field])
    .map(field => `第${record.line}行缺${field}`));
  const unscopedInvalidations = invalidated.filter(record => !record.scope);
  if (unscopedInvalidations.length) errors.push(`失效步骤未写可识别阶段：${unscopedInvalidations.flatMap(record => [...record.slugs, ...record.ranges.map(range => `${range.from}～${range.to}`)]).join('、')}；未应用，不跨 stage 推断`);
  for (const value of unmatchedInvalidations) errors.push(`失效步骤未匹配当前阶段步骤表：${value}；未应用`);
  const invalidationLimit = unmatchedInvalidations.length
    ? `未知失效范围未判：${unmatchedInvalidations.join('、')}；未清除任何步骤的既有 producer 完成事实；该事实只作历史，不证明当前失效范围完成`
    : null;
  const skipGaps = [];
  // Ordinary immutable task originals are the sole source, never a cursor or
  // a second step ledger. Completed producer facts can resolve a named gap.
  try {
    const dir = resolve(taskPath, 'quality/evidence');
    const files = existsSync(dir) ? readdirSync(dir).filter(file => /-step-gap\.json$/.test(file)) : [];
    const manifest = files.length ? JSON.parse(readFileSync(resolve(taskPath, 'task.json'), 'utf8')) : null;
    const task = files.length ? openTask(resolve(taskPath), { projectName: manifest.project_name, taskId: manifest.task_id }) : null;
    for (const file of files) {
      const ref = `quality/evidence/${file}`;
      const gap = JSON.parse(task.readRecord(ref));
      if (gap.task_id !== manifest.task_id || (stage && gap.stage !== stage)) continue;
      const activeSource = reports.find(report => report.stage === gap.stage)?.source;
      const row = evidence.find(row => row.source === activeSource && row.step_slug === gap.step_slug);
      const stale = invalidated.some(record => record.scope === gap.stage
        && (record.slugs.has(gap.step_slug) || record.slugs.has(String(gap.step_id))
          || record.ranges.some(range => gap.step_id >= range.from && gap.step_id <= range.to)));
      const gapIdentity = Object.fromEntries(['phase', 'commit', 'run_id'].filter(key => typeof gap[key] === 'string' && gap[key]).map(key => [key, gap[key]]));
      const resolved = !stale && row?.state === 'completed' && Object.keys(gapIdentity).length > 0
        && completedHumanOriginals(row).some(proof => {
          if (typeof proof.ref !== 'string') return false;
          try {
            const original = executionOriginalFields(task.readRecord(proof.ref), proof.ref);
            return original.task_id === gap.task_id && original.source === row.source && original.step_slug === gap.step_slug
              && original.conclusion === 'completed'
              && Object.entries(gapIdentity).every(([key, value]) => (key === 'phase' ? original.phase ?? original.phase_id : original[key]) === value)
              && Number.isFinite(Date.parse(original.created_at)) && Date.parse(original.created_at) > Date.parse(gap.created_at);
          } catch { return false; } // Missing proof retains the gap, never clears it.
        });
      if (!resolved) skipGaps.push({ ...gap, evidence_ref: ref });
    }
  } catch (error) { errors.push(`跳过缺口不可读：${error.message}`); }
// PRD step 4: locate the current PRD's actual task section and its provider
// from the same doc. This is a narrow read of an existing material, not a new
// checker; other stages/steps keep the old card output unchanged.
const PRD_TASK_FIELDS = Object.freeze(['为什么做', '交付什么', '不做什么', '前置／依赖', '怎么验收', '风险与没定']);
const PRD_RESULT_ROWS = Object.freeze(['目标', '怎么操作', '什么条件', '怎样算通过']);
const PRD_TASK_SECTIONS = Object.freeze([...PRD_TASK_FIELDS, '具体改动点']);
const prdPlaceholder = value => !String(value ?? '').trim() || /^(?:无|没有|待定|待补|待第\s*\d+\s*步|TBD|todo|—|-{1,2})[。；;！!]?$/i.test(String(value ?? '').trim());
const prdCells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim().replace(/\*\*|`/g, ''));
const prdVisible = lines => { const out = []; let fence = null; lines.forEach((text, index) => { const marker = /^\s*(`{3,}|~{3,})/.exec(text); if (fence) { if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null; return; } if (marker) { fence = marker[1]; return; } out.push({ text, index }); }); return out; };
// The task-file face accepts the downstream `前置依赖` spelling beside the PRD
// card's `前置／依赖`: P9/P13 already write the former in their own cards, and a
// material task file must not be judged missing for that literal. The PRD card
// face stays literal to skills/spec-prd/templates/prd-template.md.
const prdFieldValue = (lines, name) => prdLabelValue(lines, name) ?? (name === '前置／依赖' ? prdLabelValue(lines, '前置依赖') : null);
const prdLabelValue = (body, label) => { for (const line of body) { const index = line.indexOf(label); if (index < 0) continue; const value = line.slice(index + label.length).replace(/^[\s*:：|]+/, '').trim(); if (!prdPlaceholder(value)) return value; } return null; };
const prdCoverageAt = (lines, taskId) => { if (!taskId) return -1; const visible = prdVisible(lines); const section = visible.find(item => /^##\s+.*(?:附录 B|决策覆盖表)/.test(item.text)); if (!section) return -1; let end = lines.length; for (let index = section.index + 1; index < lines.length; index += 1) if (/^##\s+/.test(lines[index])) { end = index; break; } for (let index = section.index + 1; index < end; index += 1) { if (!/^\s*\|/.test(lines[index])) continue; const cells = prdCells(lines[index]); if (cells.some(cell => cell.split(/[\s，,、;；:：/|（）()]+/).filter(Boolean).includes(taskId))) return index; } return -1; };
// P8 T004: two already-decided PRD layouts. The old same-document section is
// read from `## 任务卡`; the current map is the three-column `## 任务地图`
// (任务名 / 一句话目的 / task 文件路径) whose third cell points at a material
// task file. A titled but empty section or a titled but empty task file is a
// named gap, never present=true. The map is only recognised when its header
// carries the task-file column, so the older five-column map keeps the old path.
function prdTaskSectionFact({ stage: cardStage, stepId, materialRoot: root, taskPath } = {}) {
  if (cardStage !== 'build-prd' || stepId !== 4 || !root) return null;
  const file = 'prd.md';
  let text;
  try { text = readFileSync(join(root, file), 'utf8'); }
  catch (error) { return { present: false, path: file, reason: `${file} 不可读：${error.code ?? error.message}` }; }
  const lines = text.split(/\r?\n/);
  const providerAt = prdVisible(lines).find(item => /^>\s*写入者[：:]/.test(item.text))?.index ?? -1;
  const provider = providerAt >= 0
    ? (/^>\s*写入者[：:]\s*([^|\n]+)/.exec(lines[providerAt])?.[1]?.trim().replace(/`/g, '') ?? null)
    : null;
  const common = taskId => ({ provider, provider_ref: providerAt >= 0 ? `${file}:${providerAt + 1}` : null, coverage_ref: (at => at >= 0 ? `${file}:${at + 1}` : null)(prdCoverageAt(lines, taskId)) });
  const visible = prdVisible(lines);
  // New layout: six sections of a real material task file.
  const mapAt = visible.find(item => /^##\s+任务地图\s*$/.test(item.text))?.index ?? -1;
  if (mapAt >= 0) {
    let end = lines.length;
    for (let index = mapAt + 1; index < lines.length; index += 1) if (/^##\s+/.test(lines[index])) { end = index; break; }
    const headerLine = (() => { for (let index = mapAt + 1; index < end - 1; index += 1) if (/^\s*\|/.test(lines[index]) && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1] ?? '')) return index; return -1; })();
    const header = headerLine < 0 ? [] : prdCells(lines[headerLine]);
    const rows = [];
    for (let index = headerLine < 0 ? mapAt + 1 : headerLine + 2; index < end; index += 1) {
      if (!/^\s*\|/.test(lines[index])) continue;
      const cells = prdCells(lines[index]);
      if (!cells.length || cells.every(cell => /^:?-{3,}:?$/.test(cell))) continue;
      rows.push({ index, cells });
    }
    const currentMap = header.length === 3 && /task/i.test(header[2] ?? '') && /文件|路径/.test(header[2] ?? '');
    if (currentMap && !rows.length) return { present: false, path: file, reason: '任务地图为空：没有数据行' };
    if (rows.length) {
      if (currentMap) {
        const first = rows[0];
        const [taskId, purpose, declared] = first.cells;
        const defect = !taskId ? '空任务名'
          : prdPlaceholder(purpose) ? '空目的'
          : prdPlaceholder(declared) ? '无 task 文件路径'
          : !/^tasks\/[^/\\]+\.md$/.test(declared) ? 'task 文件路径必须是材料根内 tasks/*.md'
          : null;
        if (defect) return { present: false, path: file, reason: `任务地图第 ${first.index + 1} 行：${defect}`, task_id: taskId || null };
        const checked = readDeclaredEvidence({ kind: 'material', uri_or_path: declared }, { taskPath, materialRoot: root });
        if (!checked.present) return { present: false, path: declared, reason: `任务地图第 ${first.index + 1} 行指向的 task 文件不可读：${checked.reason ?? '未取得'}` };
        let body = '';
        try { body = readFileSync(resolve(root, declared), 'utf8'); } catch (error) { return { present: false, path: declared, reason: `task 文件不可读：${error.code ?? error.message}` }; }
        const bodyLines = body.split(/\r?\n/);
        const headingAt = bodyLines.findIndex(line => /^#{1,3}\s+/.test(line));
        const heading = headingAt < 0 ? null : bodyLines[headingAt].replace(/^#{1,3}\s+/, '').trim();
        const tokens = value => String(value ?? '').split(/[^A-Za-z0-9\u4e00-\u9fff-]+/).filter(Boolean);
        const idShaped = /^(?:CARD-\d+|T\d{3,})$/;
        const headingId = tokens(heading).find(token => idShaped.test(token));
        const declaredHasTask = tokens(declared).some(token => token === taskId || token.startsWith(`${taskId}-`));
        if (heading && headingId ? headingId !== taskId : !declaredHasTask) return { present: false, path: declared, reason: `冲突身份：地图任务 ${taskId} 与 ${declared} 的标题「${heading ?? ''}」不一致`, task_id: taskId };
        const bodyVisible = prdVisible(bodyLines).map(item => item.text);
        const missing = PRD_TASK_SECTIONS.find(name => !prdFieldValue(bodyVisible, name));
        if (missing) return { present: false, path: declared, reason: `task 正文缺实质：${missing}`, task_id: taskId, ...common(taskId) };
        const missingRow = PRD_RESULT_ROWS.find(name => !prdLabelValue(bodyVisible, name));
        if (missingRow) return { present: false, path: declared, reason: `task 正文缺结果四行：${missingRow}`, task_id: taskId, ...common(taskId) };
        return {
          present: true, path: declared, line: headingAt < 0 ? null : headingAt + 1, heading, task_id: taskId,
          ...common(taskId), reason: '任务地图与 task 正文可读',
        };
      }
    }
  }
  // Old same-document layout: `## 任务卡` with H3/H4 task sections.
  const sectionAt = visible.find(item => /^##\s+任务卡\s*$/.test(item.text))?.index ?? -1;
  if (sectionAt < 0) return { present: false, path: file, reason: '缺「## 任务卡」节' };
  let headingAt = -1, heading = null, taskId = null;
  for (const item of visible) {
    if (item.index <= sectionAt) continue;
    if (/^##\s+/.test(item.text)) break;
    const match = /^#{3,4}\s+(.+?)\s*$/.exec(item.text);
    if (!match || /空卡模板|四行验收/.test(match[1])) continue;
    const id = /(?:CARD-[A-Z0-9-]+|\bT\d{3,}\b|任务\s*\d+)/.exec(match[1])?.[0] ?? null;
    if (id) { headingAt = item.index; heading = match[1]; taskId = id; break; }
    if (headingAt < 0) { headingAt = item.index; heading = match[1]; }
  }
  if (headingAt < 0) return { present: false, path: file, reason: '「任务卡」节没有任务分节' };
  if (!taskId) taskId = /(?:CARD-[A-Z0-9-]+|\bT\d{3,}\b|任务\s*\d+)/.exec(heading)?.[0] ?? null;
  const level = /^(#{1,6})/.exec(lines[headingAt])?.[1]?.length ?? 3;
  const body = [];
  for (const item of visible) {
    if (item.index <= headingAt) continue;
    const next = /^(#{1,6})\s+/.exec(item.text);
    if (next && next[1].length <= level) break;
    body.push(item.text);
  }
  const missingField = PRD_TASK_FIELDS.find(name => !prdLabelValue(body, name));
  if (missingField) return { present: false, path: file, reason: `任务分节缺字段或正文：${missingField}`, task_id: taskId, ...common(taskId) };
  const resultBlocks = [];
  let block = null;
  for (const line of body) {
    const heading = /^#{3,6}\s+(.+)$/.exec(line);
    if (heading && /结果|验收/.test(heading[1])) { block = []; resultBlocks.push(block); continue; }
    if (block) block.push(line);
  }
  if (resultBlocks.length) {
    for (const [index, lines] of resultBlocks.entries()) {
      const missingRow = PRD_RESULT_ROWS.find(name => !prdLabelValue(lines, name));
      if (missingRow) return { present: false, path: file, reason: `第 ${index + 1} 个结果缺四行：${missingRow}`, task_id: taskId, ...common(taskId) };
    }
  } else {
    const missingRow = PRD_RESULT_ROWS.find(name => !prdLabelValue(body, name));
    if (missingRow) return { present: false, path: file, reason: `任务分节缺结果四行：${missingRow}`, task_id: taskId, ...common(taskId) };
  }
  return {
    present: true, path: file, line: headingAt + 1, heading, task_id: taskId,
    ...common(taskId), reason: provider ? '同稿任务分节与提供者可读' : '同稿任务分节可读；PRD 头缺「> 写入者：」行，提供者未取得',
  };
}

  const currentStage = reports.find(row => row.stage === stage);
  const current = selectedStep !== undefined
    ? currentStage?.steps.find(row => row.step_id === selectedStep)
    : currentStage?.steps.find(row => !['completed', 'not_applicable'].includes(row.state));
  const prdTask = card && current ? prdTaskSectionFact({ stage, stepId: current.step_id, materialRoot, taskPath }) : null;
  const autoTranslation = card && selectedStep === undefined && current
    && TRANSLATION_STEP_SOURCES.get(current.source)?.step_slug === current.step_slug;
  // An automatic cursor has not evaluated the step-specific approval or
  // dispatch conditions. Only expose methods after selecting the actual step.
  if (autoTranslation) skillBindingErrors.push('当前为拆包入口，请指定 --step=4 --card 核同版认可与拆包回执');
  const currentCard = card && current?.skill && !skillBindingErrors.length ? {
    stage, step_id: current.step_id, step_slug: current.step_slug,
    skill: current.skill, skill_refs: current.skill_refs,
    result: current.result ?? '按本步方法留下具名原件；未取得不能冒完成。',
    entry: `先读本步方法；核对前置步骤具名原件与当前 ${runId ? `run ${runId}` : phase ? `Phase ${phase}` : commit ? `commit ${commit}` : '身份（尚未提供）'}，缺项如实记录。`,
    stop: `${current.requires_user_reply
      ? current.step_slug === 'conditional-ui-readiness'
        ? 'UI 任务需要真实用户答复；未答停在本步。非 UI 任务在本步写不适用＋理由后继续。'
        : '需要真实用户答复；未答停在本步。'
      : '缺少本步必需输入时停止该路径，保留原因、负责人和恢复条件。'}可读或 exit 0 不代表完成；按本步判据独立核对。`,
    paths: [...new Set([...current.skill_refs.map(ref => `${ref.file}#${ref.anchor}`), current.source,
      ...(prdTask?.present ? [prdTask.path] : []),
      (current.evidence.find(item => item.present === true) ?? current.evidence.find(item => item.ref && !item.ref.endsWith('/') && item.kind !== 'task_original_ref'))?.ref].filter(Boolean))],
    evidence: [
      ...(current.evidence.length ? current.evidence : [{ ref: current.evidence_location, present: false, reason: '尚未取得具名原件' }]),
      ...(prdTask ? [{
        kind: 'prd_task_section',
        ref: prdTask.present ? `${prdTask.path}:${prdTask.line}` : prdTask.path,
        present: prdTask.present === true,
        reason: prdTask.reason,
      }] : []),
    ],
    ...(prdTask ? { task_section: prdTask } : {}),
    self_check: `node tools/cli/check-stage-steps.mjs --stage=${stage} --step=${current.step_id} --card --task-path=${taskPath}${materialRoot ? ` --material-root=${materialRoot}` : ''}${runId ? ` --run-id=${runId}` : ''}${phase ? ` --phase=${phase}` : ''}${commit ? ` --commit=${commit}` : ''}`,
    requires_user_reply: current.requires_user_reply,
  } : null;
  if (currentCard) {
    const readings = currentCard.paths.map(ref => {
      const [file, anchor] = ref.split('#');
      const installed = file.startsWith('workflows/') || file.startsWith('skills/');
      const root = installed ? repoRoot : evidenceRootFor(file, taskPath, materialRoot).root;
      const checked = readDeclaredEvidence({ kind: 'reading_input', uri_or_path: file }, { taskPath, materialRoot: root, namedOnly: true });
      if (!checked.present) return { ref, observed: false, bytes: null, sha256: null, file_bytes: null, file_sha256: null, reason: checked.reason };
      try {
        const original = anchor && installed
          ? installedSkillBytes(root, file)
          : readFileSync(resolve(root, file));
        const { body, ...sizes } = projectReading(original, anchor);
        return { ref, observed: true, ...sizes, scope: anchor ? '本步节原文' : '所列文件原文' };
      } catch (error) { return { ref, observed: false, bytes: null, sha256: null, file_bytes: null, file_sha256: null, reason: error.message }; }
    });
    currentCard.reading_baseline = {
      paths: readings, path_count: readings.length, bytes: readings.reduce((sum, item) => sum + (item.bytes ?? 0), 0),
      file_bytes: readings.reduce((sum, item) => sum + (item.file_bytes ?? 0), 0),
      complete: readings.every(item => item.observed),
      skips: { value: null, reason: '卡只能读到缺口原件，未观测任务全部实际跳步；由 Phase 执行原件提供' },
      rework: { value: null, reason: '返工不是步骤持久状态；由本 Phase 实际失败与修复原件提供' },
      phase_duration: { value: null, reason: 'Phase 尚未终结；由最终开工/结束事实计算，当前不造时长' },
      limits: 'bytes 为卡所列原文或节的可见字节，file_bytes 为逐项原件字节。卡只计量可读范围，实际方法读取另核捕获，不代表模型消耗或改善幅度。',
    };
  }
  if (card && current && selectedStep === undefined) currentStage.steps = currentStage.steps.filter(row => row.step_id <= current.step_id);
  return { stages: reports, step_gate: stepGate, ...(card ? { card: currentCard, reading_skill: currentCard?.skill ?? firstReadingSkill, ...(currentCard && readingPrerequisite ? { reading_prerequisite: readingPrerequisite } : {}) } : {}), skip_gap: skipGap,
    ...(card || selectedStep !== undefined || translationBindingActive || receiptError ? { skill_binding: { ok: skillBindingErrors.length === 0, errors: skillBindingErrors } } : {}),
    ...(breakdownReport ? { breakdown: breakdownReport } : {}),
    closeout: { state: skipGaps.length || errors.some(error => error.startsWith('跳过缺口不可读')) ? 'incomplete' : 'unavailable', gaps: skipGaps,
      reason: '收口必须逐项消费未清缺口；无跳过缺口也不证明步骤或阶段完成。' },
    modules, convergence, level,
    // P1/T003：声明面缺口的退出载体。report.errors 只被打印，不参与一般退出判定；
    // 共用步骤漏接必须在退出码上具名生效，所以另立一个与 skill_binding 同形的面。
    common_steps: { ok: commonStepGaps.length === 0, gaps: commonStepGaps },
    supersede: { source: 'decision-log.md', invalidated: invalidatedList, records: invalidatedRecords, gaps: invalidationGaps }, errors,
    limits: [`收敛清单版本：${convergenceRef ? `当前声明的唯一指针是 ${convergenceRef}` : '当前没有取得唯一清单指针'}；${!convergenceRef ? '未取得唯一清单指针，未判版本' : checklistDerivation === null ? '清单不可读，未判版本' : checklistDerivation.declared ? `清单自述派生来源，已把其声明的 decision-log sha256 与本次读到的字节比对，不一致即「引用旧清单」具名 gap；自述里的日期与批次只记录、不当判据（清单没有机器可读的版本时间线）` : '清单未自述派生来源，本检查判不出旧版：AC 需收窄为「清单自述派生来源 sha256 与当前 decision-log 字节一致」。可选方案：A 清单头部写派生来源（工作树提交＋decision-log sha256），检查器机检（已实现）；B 清单头登记版本号并由日志指针命名该版本；C 接受不判旧版并把 AC 文字收窄。裁决前该边界保持公开，不静默保留。'}。`, '只报告映射、声明原件的可读性、既有 producer 判定与模块结构；不证明步骤完成或模块语义。未留痕只表示机检未读到声明原件，不证明步骤未执行；无持久原件的方法交既有 decision/GLOSSARY/ADR 原件由独立读者判断。失效步骤只按当前 decision-log 行读取，删行不重建历史。每步完成都要求本次 --current-read-receipt 绑定的命令捕获原件：缺当次回执、无任何加载记录、旧回执或内联输出均记未判定；捕获保存本节，原件按安装根相对路径回读。校验整件哈希、字节和重切节原文，历史整件回执按原文比对，原件变更后旧回执不能证明当前读取。回执只绑技能字节 sha256 与任务/阶段/步骤身份；捕获里的 --commit 只记录，不与实时 HEAD 比较，代码快照变化本身不使回执 stale。同 task/stage/step/技能字节的多份回执，本检查在存在更晚同步骤捕获时拒绝传入的更早件，不按时间挑最新；没有更晚件也没有会话标识时，单份旧回执与本次读取物理不可区分，记该能力边界。每步必需子技能清单未在本卡声明，本检查只覆盖该步声明的技能文件。读取动作按当前卡投影定位声明技能，依赖同一次只读检查报告；该依赖不写状态，影响是读取成本与同一路由，不建新抽象。', ...(invalidationLimit ? [invalidationLimit] : []), ...producerLimits] };
}

function validateSkipIdentity(options, task) {
  if (options.runId) throw Error('当前 run 身份 unavailable：没有现役运行编号权威，改用已核 Phase 或真实提交');
  const cwd = options.materialRoot;
  if (typeof cwd !== 'string') throw Error('当前身份 unavailable：需要真实材料根定位工作区');
  const git = args => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const root = git(['rev-parse', '--show-toplevel']);
  if (options.commit) {
    const head = git(['rev-parse', '--verify', 'HEAD^{commit}']);
    if (!/^[a-f0-9]{40,64}$/.test(options.commit) || options.commit !== head) throw Error('提交身份 unavailable：必须等于真实工作区 HEAD');
  }
  if (options.phase) {
    const rows = task.readRecord('facts.jsonl').split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line));
    // P24: bind to this Phase's own row, never to whichever build-code row is first.
    const cursor = rows.find(row => row.task_id === task.identity.taskId && row.record_kind === 'stage' && row.stage === 'build-code'
      && row.phase_progress?.phase_id === options.phase)?.phase_progress;
    if (!cursor || cursor.phase_id !== options.phase) throw Error('Phase 身份 unavailable：未读到相同的既有当前 phase_progress');
    const index = readFileSync(resolve(cwd, 'phases/index.md'), 'utf8');
    const ref = phaseFilesFromIndex(index).find(ref => ref.match(/^phases\/(P[1-9][0-9]*)(?:-|\.md$)/)?.[1] === options.phase);
    if (!ref || !readDeclaredEvidence({ uri_or_path: ref }, { taskPath: task.taskPath, materialRoot: cwd, namedOnly: true }).present) throw Error('Phase 身份 unavailable：当前索引或物理 Phase 不可读');
    if (!phaseTaskCards(readFileSync(resolve(cwd, ref), 'utf8')).some(card => card.taskId === cursor.task_id || card.heading === cursor.task_id)) throw Error('Phase 身份 unavailable：当前任务不在物理 Phase');
    const materialsHead = git(['-C', root, 'log', '-1', '--format=%H', '--', relative(root, resolve(cwd, 'spec.md')), relative(root, resolve(cwd, 'phases'))]);
    if (!materialsHead || cursor.phases_head !== materialsHead) throw Error('Phase 身份 unavailable：既有游标与当前材料提交不符');
  }
}


// P8/T022–T025 — consumers that read the previous action's product before the
// next action may start. Each gate returns named refusals; an empty list is a
// real pass, never a file-existence count. The same functions are called from
// the step path and from `--consumer=<name>`, so refusal has one implementation.
const P8_FIVE_PIECES = Object.freeze(['方案卡', '质询', '冷读', '对抗', '真实答复']);
const P8_FIRST_CARD_ELEMENTS = Object.freeze(['改什么', '不做什么', '怎样验', '依赖谁', '失败怎么退']);
const P8_PLACEHOLDER = /(?:\{[^}]*\}|<[^<>]*待[^<>]*>|\bTBD\b|\bTODO\b|待填|占位)/u;
const P8_CONVERGENCE = 'quality/evidence/decision-log-refs/convergence-checklist.md';
const P8_OWNERS = 'quality/evidence/decision-log-refs/owners.json';
const P8_FIRST_CARD = 'quality/evidence/build-plan/first-card.md';
const P8_INVALIDATION_READBACK = 'quality/evidence/build-plan/step1-invalidation-readback.json';

function p8read(taskPath, ref) {
  const abs = isAbsolute(ref) ? ref : join(taskPath, ref);
  try { return readFileSync(abs, 'utf8'); } catch (error) {
    return Object.assign(new Error(`${ref} 不可读：${error.code ?? error.message}`), { code: error.code });
  }
}

function p8headingExists(body, wanted) {
  const headings = String(body).split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/<[^>]+>/g, '').trim());
  return headings.some((heading) => heading === wanted) || String(body).includes(`<a id="${wanted}"`) || String(body).includes(`{#${wanted}}`);
}

// A pointer is `path#heading`; the file must be readable and the heading must
// exist. Line-number pointers and bare names are refused, like dispatch does.
export function p8PointerGaps(taskPath, label, pointer) {
  // The current producer writes `<ref>` inside backticks; strips are a pointer
  // spelling, not part of the path.
  const raw = String(pointer ?? '').trim().replace(/^`+|`+$/gu, '').trim();
  if (!raw || P8_PLACEHOLDER.test(raw)) return [`FIVE_PIECES_PLACEHOLDER: ${label} 的指针是空值或占位符（${raw || '空'}）`];
  const cut = raw.indexOf('#');
  if (cut < 1) return [`FIVE_PIECES_POINTER_UNREADABLE: ${label} 的指针不是「文件#标题」（${raw}）`];
  const file = raw.slice(0, cut);
  const wanted = raw.slice(cut + 1).trim();
  if (/^\d+(?:-\d+)?$/.test(wanted)) return [`FIVE_PIECES_POINTER_UNREADABLE: ${label} 用了行号（${raw}）；行号会漂`];
  const body = p8read(taskPath, file);
  if (body instanceof Error) return [`FIVE_PIECES_POINTER_UNREADABLE: ${label} 的指针读不到（${raw}）：${body.message}`];
  if (!p8headingExists(body, wanted)) return [`FIVE_PIECES_POINTER_UNREADABLE: ${label} 的指针标题不存在（${raw}）`];
  return [];
}

// The unique convergence checklist plus the current package's five-piece block.
// Five pieces of different batches/packages/tasks are a wrong-batch read, not a
// pass. Only packages named by `packageId` are judged when one is given.
export function handoffInputGaps({ taskPath, packageId = null } = {}) {
  if (!taskPath || !existsSync(join(taskPath, 'task.json'))) return [`CONVERGENCE_CHECKLIST_MISSING: 任务根不可读（${taskPath ?? '未给'}）`];
  const body = p8read(taskPath, P8_CONVERGENCE);
  const gaps = [];
  if (body instanceof Error) return [`CONVERGENCE_CHECKLIST_MISSING: ${body.message}`];
  const lines = body.split(/\r?\n/);
  const blocks = [];
  let current = null;
  for (const line of lines) {
    const legacy = /^###\s+包\s*(\d+)\s*五件同包原件\s*$/u.exec(line.trim());
    const shaped = /^###\s+包\s*(\d+)\s*$/u.exec(line.trim());
    if (legacy || shaped) { current = { id: Number((legacy ?? shaped)[1]), legacy: Boolean(legacy), rows: [] }; blocks.push(current); continue; }
    if (/^#{1,3}\s+/.test(line)) { current = null; continue; }
    if (current && /^[-*]\s+/u.test(line)) current.rows.push(line.replace(/^[-*]\s+/, ''));
  }
  const wanted = packageId === null ? blocks : blocks.filter((block) => block.id === Number(packageId));
  if (!wanted.length) {
    const gaps = [`FIVE_PIECES_BLOCK_MISSING: 收敛清单里没有「### 包 ${packageId ?? '<N>'}」或「### 包 N 五件同包原件」声明块`];
    // P22/T006: with the whole block absent, all five pieces are missing. Naming
    // only the block made「一件都没交」and「缺第 N 件」report the same thing; each
    // class gets its named gap whenever a package was named.
    if (packageId !== null) for (const label of P8_FIVE_PIECES) gaps.push(`FIVE_PIECES_INCOMPLETE: 包 ${Number(packageId)} 缺 ${label}`);
    return gaps;
  }
  for (const block of wanted) {
    const seen = {};
    for (const row of block.rows) {
      const match = /^([^：:]+)[：:]\s*(.+)$/u.exec(row);
      if (!match) continue;
      const label = match[1].trim().replace(/^当前/u, '');
      if (!P8_FIVE_PIECES.includes(label)) continue;
      const meta = block.legacy ? /（([^）]*)）/u.exec(match[2]) : null;
      const pointer = block.legacy ? match[2].replace(/（[^）]*）/u, '').trim() : match[2].split(/[；;]/u)[0].trim();
      const unquote = (value) => String(value ?? '').trim().replace(/^`+|`+$/gu, '').trim();
      const fields = block.legacy
        ? Object.fromEntries(String(meta?.[1] ?? '').split(/[；;]/u).map((part) => part.split(/[：:]/u)).filter((pair) => pair.length === 2).map(([key, value]) => [unquote(key), unquote(value)]))
        : Object.fromEntries(match[2].split(/[；;]/u).slice(1).map((part) => /^([^=＝]+)[=＝](.+)$/u.exec(part.trim())).filter(Boolean).map((pair) => [unquote(pair[1]), unquote(pair[2])]));
      seen[label] = { pointer, ...fields };
      gaps.push(...p8PointerGaps(taskPath, `包 ${block.id} ${label}`, pointer));
    }
    for (const label of P8_FIVE_PIECES) {
      if (!seen[label]) { gaps.push(`FIVE_PIECES_INCOMPLETE: 包 ${block.id} 缺 ${label}`); continue; }
      const row = seen[label];
      if (!row['批次'] || !row['任务'] || !row['包']) gaps.push(`FIVE_PIECES_INCOMPLETE: 包 ${block.id} ${label} 缺批次／任务／包标识`);
      else if (P8_PLACEHOLDER.test(`${row['批次']}${row['任务']}${row['包']}`)) gaps.push(`FIVE_PIECES_PLACEHOLDER: 包 ${block.id} ${label} 的批次／任务／包是占位符`);
    }
    const batches = new Set(Object.values(seen).map((row) => row['批次']).filter(Boolean));
    const packages = new Set(Object.values(seen).map((row) => row['包']).filter(Boolean));
    const tasks = new Set(Object.values(seen).map((row) => row['任务']).filter(Boolean));
    if (batches.size > 1) gaps.push(`FIVE_PIECES_WRONG_BATCH: 包 ${block.id} 的五件不属于同一批次（${[...batches].join('、')}）`);
    if (packages.size > 1) gaps.push(`FIVE_PIECES_WRONG_BATCH: 包 ${block.id} 的五件不属于同一包号（${[...packages].join('、')}）`);
    if (tasks.size > 1) gaps.push(`FIVE_PIECES_WRONG_BATCH: 包 ${block.id} 的五件不属于同一任务（${[...tasks].join('、')}）`);
  }
  return [...new Set(gaps)];
}

function p8section(body, element) {
  const escaped = element.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const lines = String(body).split(/\r?\n/);
  const start = lines.findIndex((line) => new RegExp(`^##\\s+${escaped}\\s*$`, 'u').test(line.trim()));
  if (start < 0) return null;
  const bodyLines = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) break;
    bodyLines.push(lines[index]);
  }
  return bodyLines.join('\n');
}

// The first card: five elements, each with readable content, not a blocked
// draft, and every element traceable to a pointer or a checklist conclusion.
export function firstCardGaps({ taskPath } = {}) {
  if (!taskPath) return ['FIRST_CARD_MISSING: 未给任务根'];
  const body = p8read(taskPath, P8_FIRST_CARD);
  if (body instanceof Error) return [`FIRST_CARD_MISSING: ${body.message}`];
  if (/受阻|blocked/iu.test(body)) return ['FIRST_CARD_BLOCKED: 这是受阻版，不是接包首卡'];
  const gaps = [];
  for (const element of P8_FIRST_CARD_ELEMENTS) {
    const section = p8section(body, element);
    if (section === null) { gaps.push(`FIRST_CARD_ELEMENT_MISSING: ${element}`); continue; }
    const content = section.replace(/[\s|>:：-]/gu, '');
    if (!content) gaps.push(`FIRST_CARD_ELEMENT_MISSING: ${element}（正文为空）`);
    else if (P8_PLACEHOLDER.test(section)) gaps.push(`FIRST_CARD_ELEMENT_MISSING: ${element}（正文是占位符）`);
    else if (content.length < 12) gaps.push(`FIRST_CARD_ELEMENT_MISSING: ${element}（正文只有 ${content.length} 字，不构成结论）`);
    else if (!/(?:quality\/|specs\/|skills\/|workflows\/)[^\s，。；）]+|\.md#[^\s，。；）]+/u.test(section)) gaps.push(`FIRST_CARD_ELEMENT_MISSING: ${element}（追不到来源：没有可打开的指针）`);
  }
  return gaps;
}

// P8/T028 (user ruling F11/Q1): a missing auxiliary first card is a fact, not
// a stop. Only an existing-but-wrong card blocks. This split is the one place
// that decides "absent" from "present but invalid".
export function firstCardInput({ taskPath } = {}) {
  if (!taskPath) return { present: false, gaps: [], facts: ["FIRST_CARD_MISSING: 未给任务根"] };
  const body = p8read(taskPath, P8_FIRST_CARD);
  if (body instanceof Error) return { present: false, gaps: [], facts: [`FIRST_CARD_MISSING: ${body.message}`] };
  return { present: true, gaps: firstCardGaps({ taskPath }), facts: [] };
}

// P9/T034 owns readAuthoringOriginals / verifyProblemPair in
// runtime/task/task-store.mjs. Until delivered, the authoring-originals face
// stays incomplete with a named owner; a text substitute is refused.
export async function authoringOriginalsGaps({ taskPath } = {}) {
  let store;
  try { store = await import('../../runtime/task/task-store.mjs'); } catch (error) {
    return [`AUTHORING_EVIDENCE_UNVALIDATED: task-store 不可读（${error.message}）；owner=phase9-dev`];
  }
  if (typeof store.readAuthoringOriginals !== 'function' || typeof store.verifyProblemPair !== 'function') {
    return ['AUTHORING_EVIDENCE_UNVALIDATED: P9/T034 的 readAuthoringOriginals／verifyProblemPair 未交付（owner=phase9-dev）；写卡面不用文本比对代判'];
  }
  // Once delivered, delegate instead of substituting a text check: the store
  // decides backfilled originals and non-adjacent pairs by name.
  try {
    const originals = await store.readAuthoringOriginals({ taskPath });
    if (!originals || originals.status === 'missing' || originals.ok === false) return [`AUTHORING_EVIDENCE_BACKFILLED: ${originals?.reason ?? '三原件缺件或事后回填'}（owner=phase9-dev）`];
    const pair = await store.verifyProblemPair({ taskPath });
    if (pair && pair.ok === false) return [`PAIR_NOT_ADJACENT: ${pair.reason ?? '成对件不同源'}（owner=phase9-dev）`];
    return [];
  } catch (error) {
    const code = error?.code === 'AUTHORING_EVIDENCE_BACKFILLED' ? 'AUTHORING_EVIDENCE_BACKFILLED'
      : error?.code === 'PAIR_NOT_ADJACENT' ? 'PAIR_NOT_ADJACENT' : 'AUTHORING_EVIDENCE_UNVALIDATED';
    return [`${code}: ${error.message}（owner=phase9-dev）`];
  }
}

// T024 consumer: when the decision log carries an active new-shape invalidation
// row, build-plan step 1 must leave a read-back that names which affected card
// changed and the new bytes. "Only an invalidation row, no card change" stops.
export function invalidationReadbackGaps({ taskPath, materialRoot, decisionLog } = {}) {
  if (!taskPath) return ['INVALIDATION_READBACK_MISSING: 未给任务根'];
  const logRef = decisionLog ?? (materialRoot ? join(materialRoot, 'decision-log.md') : null);
  if (!logRef) return [];
  const log = p8read(taskPath, logRef);
  if (log instanceof Error) return [`INVALIDATION_READBACK_MISSING: 决策日志不可读（${logRef}）：${log.message}`];
  const active = String(log).split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter(({ line }) => /^[-*]\s*失效行[：:]/u.test(line));
  if (!active.length) return [];
  const roster = p8read(taskPath, P8_OWNERS);
  const gaps = [];
  if (roster instanceof Error) gaps.push(`OWNER_ROSTER_MISSING: active 失效行要核接手人，但 ${roster.message}`);
  const readback = p8read(taskPath, P8_INVALIDATION_READBACK);
  if (readback instanceof Error) return [`INVALIDATION_READBACK_MISSING: 日志有 ${active.length} 条 active 失效行，但没有第 1 步读回（${P8_INVALIDATION_READBACK}）`];
  let record;
  try { record = JSON.parse(readback); } catch (error) { return [`INVALIDATION_READBACK_MISSING: 读回不是 JSON：${error.message}`]; }
  const rows = Array.isArray(record?.rows) ? record.rows : [];
  for (const row of active) {
    const match = rows.find((item) => Number(item?.invalidation_line) === row.number);
    if (!match) { gaps.push(`INVALIDATION_READBACK_MISSING: 第 1 步没有读第 ${row.number} 行失效行`); continue; }
    if (!match.label || !match.owner) gaps.push(`INVALIDATION_READBACK_INCOMPLETE: 第 ${row.number} 行缺标注人或接手人`);
    if (!Array.isArray(match.cards) || match.cards.length === 0) { gaps.push(`FIRST_CARD_UNCHANGED: 失效行 ${row.number} 没有改任何受影响首卡`); continue; }
    for (const card of match.cards) {
      if (!card?.ref || !card?.before_sha256 || !card?.after_sha256) { gaps.push(`INVALIDATION_READBACK_INCOMPLETE: 第 ${row.number} 行的改卡缺少 ref／新旧 sha256`); continue; }
      if (card.before_sha256 === card.after_sha256) { gaps.push(`FIRST_CARD_UNCHANGED: ${card.ref} 的字节没有变，首卡没改`); continue; }
      if (!card.new_basis_ref) { gaps.push(`INVALIDATION_READBACK_INCOMPLETE: ${card.ref} 的改卡没写新依据 ref，无法判是否改到新依据`); continue; }
      const after = p8read(taskPath, card.ref);
      if (after instanceof Error) { gaps.push(`INVALIDATION_READBACK_INCOMPLETE: ${card.ref} 不可读`); continue; }
      if (createHash('sha256').update(after).digest('hex') !== card.after_sha256) { gaps.push(`INVALIDATION_READBACK_INCOMPLETE: ${card.ref} 当前字节与读回的 after_sha256 不一致`); continue; }
      const basisFile = String(card.new_basis_ref).split('#')[0];
      const basisBase = basisFile.split('/').pop();
      if (!after.includes(basisFile) && !after.includes(basisBase)) gaps.push(`FIRST_CARD_UNCHANGED: ${card.ref} 的改文没有指向新依据 ${card.new_basis_ref}`);
    }
  }
  return gaps;
}

// P4/T008 B2–B3b — the unit product header's `origin` must be THIS dispatch's
// brief. A product copied from another round keeps that round's real brief path,
// so it is refused by name instead of being accepted on "the origin is readable".
// B8 checks the same three-way agreement: origin path, dispatch brief and the
// output directory the product was written into.
const PRODUCT_HEADER_FIELDS = Object.freeze(["agent", "dispatched_at", "origin"]);
const PRODUCT_ORIGIN_KEYS = Object.freeze(["agent", "dispatched_at", "reviewer", "designer", "origin"]);

function productHeader(body) {
  const header = {};
  for (const line of String(body).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) { if (Object.keys(header).length) break; continue; }
    if (/^#{1,6}\s/u.test(trimmed)) break;
    const match = /^([A-Za-z_][A-Za-z0-9_-]*)\s*[：:]\s*(.+)$/u.exec(trimmed);
    if (match && PRODUCT_ORIGIN_KEYS.includes(match[1].toLowerCase())) header[match[1].toLowerCase()] = match[2].trim().replace(/^`+|`+$/gu, "").trim();
  }
  return header;
}

function normalizedOrigin(taskPath, ref) {
  const value = String(ref ?? "").trim().replace(/^`+|`+$/gu, "").trim();
  if (!value) return null;
  const absolute = isAbsolute(value) ? resolve(value) : resolve(taskPath, value);
  try { return realpathSync(absolute); } catch { return absolute; }
}

// The dispatch receipts are the only in-task record of "which brief this
// dispatch handed out". Depth-limited like the store reader so a deep temp dir is
// never scanned.
function dispatchBriefs(taskPath) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth < 0) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) { if (!["node_modules", ".git"].includes(entry.name)) walk(path, depth - 1); continue; }
      if (entry.name !== "dispatch-receipt.json") continue;
      try {
        const receipt = JSON.parse(readFileSync(path, "utf8"));
        for (const ref of [receipt?.brief_ref, ...(Array.isArray(receipt?.brief_refs) ? receipt.brief_refs : [])]) if (typeof ref === 'string' && ref.trim()) found.push(ref.trim());
      } catch { /* an unreadable receipt is not a dispatch */ }
    }
  };
  walk(taskPath, 6);
  return found;
}

// Same walk, but keeps the execution-time facts the receipt already carries:
// observed_at is written before the briefs are handed out, so a product that
// claims to belong to this dispatch cannot precede it. No new field is added.
function dispatchRecords(taskPath) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth < 0) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) { if (!["node_modules", ".git"].includes(entry.name)) walk(path, depth - 1); continue; }
      if (entry.name !== "dispatch-receipt.json") continue;
      try {
        const receipt = JSON.parse(readFileSync(path, "utf8"));
        const refs = [receipt?.brief_ref, ...(Array.isArray(receipt?.brief_refs) ? receipt.brief_refs : [])];
        for (const ref of refs) {
          if (typeof ref !== 'string' || !ref.trim()) continue;
          found.push({ ref: ref.trim(), observedAt: receipt?.observed_at ?? null, dispatchId: receipt?.dispatch_id ?? null, receiptPath: path });
        }
      } catch { /* an unreadable receipt is not a dispatch */ }
    }
  };
  walk(taskPath, 6);
  return found;
}

// A product may not precede the dispatch it claims: the receipt's observed_at is
// written at execution time, before the briefs are handed out. Zero tolerance on
// the earlier side (same task, same host, receipt first), five minutes on the
// later side for a genuinely slow renderer; a timestamp far in the future is an
// impossible fact and is refused by name.
const PRODUCT_DISPATCH_SKEW_MS = 0;
const PRODUCT_FUTURE_SKEW_MS = 5 * 60 * 1000;

// B2/B3b: refuse the product unless its origin is the brief of the current
// dispatch. Unbound input is a named "undecidable" fact, never a pass.
export function productOriginGaps({ taskPath, product, dispatchBrief, outputDir = null } = {}) {
  if (!taskPath) return ["PRODUCT_ORIGIN_UNBOUND: 未给任务根，无法核产物出处"];
  const productRef = String(product ?? "").trim();
  if (!productRef) return ["PRODUCT_ORIGIN_UNBOUND: 未给产物（--product），无法核产物出处"];
  const body = p8read(taskPath, productRef);
  if (body instanceof Error) return [`PRODUCT_ORIGIN_UNREADABLE: 产物不可读（${productRef}）：${body.message}`];
  const header = productHeader(body);
  const headerPlaceholder = /(?:\{[^}]*\}|<[^<>]*待[^<>]*>|\bTBD\b|\bTODO\b|待填|占位|^（?缺）?$|未取得|^N\/A$)/u;
  const missing = PRODUCT_HEADER_FIELDS.filter((key) => !header[key] || P8_PLACEHOLDER.test(header[key]) || headerPlaceholder.test(header[key]));
  if (missing.length) return [`PRODUCT_HEADER_INCOMPLETE: 产物头缺 ${missing.join("、")}（${productRef}）`];
  if (!Number.isFinite(Date.parse(header.dispatched_at))) return [`PRODUCT_HEADER_INCOMPLETE: dispatched_at 不是可读时间（${header.dispatched_at}）`];
  const briefRef = String(dispatchBrief ?? "").trim();
  if (!briefRef) return ["PRODUCT_ORIGIN_UNBOUND: 未给本次派发的 brief（--dispatch-brief）；没有本次出处可比，停收"];
  if (p8read(taskPath, briefRef) instanceof Error) return [`PRODUCT_ORIGIN_UNBOUND: 本次派发的 brief 不可读（${briefRef}）`];
  const declared = normalizedOrigin(taskPath, header.origin);
  const current = normalizedOrigin(taskPath, briefRef);
  if (!declared || declared !== current) {
    return [`PRODUCT_ORIGIN_FOREIGN: 产物头 origin=${header.origin} 不是本次派发的 brief=${briefRef}；照抄别次派发的出处即停收`];
  }
  // A caller-supplied --dispatch-brief proves nothing by itself: handing back the
  // foreign brief used to make the forged header pass. The brief must be the one a
  // dispatch receipt actually dispatched; with no receipt the face is undecidable
  // (exit 3), never a pass.
  const dispatched = dispatchBriefs(taskPath);
  if (!dispatched.length) return ["PRODUCT_ORIGIN_UNVERIFIED: 任务根没有派发回执（dispatch-receipt.json），--dispatch-brief 无法证明是本次派发；owner=P8/T023（派发回执生产），恢复条件＝该 Phase 落一份带回执的派发"];
  if (!dispatched.some((ref) => normalizedOrigin(taskPath, ref) === current)) {
    return [`PRODUCT_ORIGIN_FOREIGN: 给的 brief=${briefRef} 不在任何派发回执的 brief_ref 里；调用方自证的出处不算本次派发`];
  }
  const observedTimes = dispatchRecords(taskPath)
    .filter((record) => normalizedOrigin(taskPath, record.ref) === current)
    .map((record) => Date.parse(String(record.observedAt ?? "")))
    .filter(Number.isFinite);
  if (!observedTimes.length) {
    return [`PRODUCT_ORIGIN_UNVERIFIED: 本轮派发回执没有可读的 observed_at（brief=${briefRef}）；派发时刻无法证明，不收`];
  }
  const dispatchedAtMs = Date.parse(header.dispatched_at);
  // 同一份 brief 被重派过时，只有**最后一次**派发算「本轮」：早于最后一次派发的产物
  // 就是拿旧产物配新回执的补录件。取最大值而不是最小值，才不会被旧回执压低地板。
  const latestDispatchMs = Math.max(...observedTimes);
  if (Number.isFinite(dispatchedAtMs) && dispatchedAtMs < latestDispatchMs - PRODUCT_DISPATCH_SKEW_MS) {
    const behindSeconds = ((latestDispatchMs - dispatchedAtMs) / 1000).toFixed(3);
    return [`PRODUCT_ORIGIN_PRE_DISPATCH: 产物 dispatched_at=${header.dispatched_at} 早于本轮派发回执 observed_at=${new Date(latestDispatchMs).toISOString()}（差 ${behindSeconds} 秒）；派发之前写好的产物按补录件拒收`];
  }
  if (Number.isFinite(dispatchedAtMs) && dispatchedAtMs > Date.now() + PRODUCT_FUTURE_SKEW_MS) {
    return [`PRODUCT_ORIGIN_FUTURE_TIME: 产物 dispatched_at=${header.dispatched_at} 晚于当前时刻超过 5 分钟；不可能的时间戳按假件拒收`];
  }
  if (outputDir) {
    const dir = normalizedOrigin(taskPath, outputDir);
    if (!dir || dir === resolve("/") || relative(resolve(taskPath), dir).startsWith("..")) {
      return [`PRODUCT_ORIGIN_UNBOUND: 输出目录 ${outputDir} 必须是任务根内的目录，不能用根目录或仓外路径`];
    }
    const productPath = normalizedOrigin(taskPath, productRef);
    const inside = dir && productPath && !relative(dir, productPath).startsWith('..') && relative(dir, productPath) !== '';
    if (!inside) {
      return [`PRODUCT_ORIGIN_DIR_MISMATCH: 产物 ${productRef} 不在声明的输出目录 ${outputDir} 下；出处、brief 与目录三处对不上即停收`];
    }
  }
  return [];
}

// T025 consumer: three execution-time dispatch receipts, one per role. The
// receipt travels with the brief it dispatched; a closeout reads them back
// instead of trusting a handwritten count on the stage card.
export function phaseDispatchGaps({ receiptsDir, stageCardPath, ledgerPath, phaseId = null, baselineCommit = null, implementationCommit = null, dispatchWindowStart = null } = {}) {
  const gaps = [];
  if (!receiptsDir || !existsSync(receiptsDir)) return [`DISPATCH_RECEIPT_MISSING: 没有派发回执目录（${receiptsDir ?? '未给'}）`];
  // Receipts travel with their own brief, so each role may have its own
  // subdirectory (P/<role>/dispatch-receipt.json); the closeout reads the
  // directory and its immediate role folders, never a central ledger.
  const receiptFiles = [];
  for (const entry of readdirSync(receiptsDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.json')) receiptFiles.push({ name: entry.name, path: join(receiptsDir, entry.name) });
    else if (entry.isDirectory()) {
      for (const inner of readdirSync(join(receiptsDir, entry.name)).filter((name) => name.endsWith('.json'))) {
        receiptFiles.push({ name: `${entry.name}/${inner}`, path: join(receiptsDir, entry.name, inner) });
      }
    }
  }
  const receipts = [];
  for (const { name, path: file } of receiptFiles) {
    try {
      const record = JSON.parse(readFileSync(file, 'utf8'));
      if (!plainObject(record)) { gaps.push(`DISPATCH_RECEIPT_INVALID: ${name} 不是对象`); continue; }
      receipts.push({ name, ...record });
    } catch (error) { gaps.push(`DISPATCH_RECEIPT_INVALID: ${name} 不可读（${error.code ?? error.message}）`); }
  }
  if (!receipts.length) return [...gaps, 'DISPATCH_RECEIPT_MISSING: 回执目录里没有任何 dispatch-receipt.json'];
  const roles = new Set(receipts.map((receipt) => receipt.role));
  for (const role of ['dev', 'review', 'test']) if (!roles.has(role)) gaps.push(`DISPATCH_RECEIPT_MISSING: 缺 ${role} 角色的回执`);
  for (const role of roles) if (!['dev', 'review', 'test'].includes(role)) gaps.push(`DISPATCH_RECEIPT_INVALID: 角色 ${role} 不在 dev／review／test 内`);
  for (const role of ['dev', 'review', 'test']) {
    const own = receipts.filter((receipt) => receipt.role === role);
    if (own.length > 1) gaps.push(`DISPATCH_RECEIPT_INVALID: 角色 ${role} 有多份回执（${own.map((receipt) => receipt.name).join('、')}）`);
  }
  const byRole = Object.fromEntries(['dev', 'review', 'test'].map((role) => [role, receipts.find((receipt) => receipt.role === role) ?? null]));
  if (!baselineCommit || !implementationCommit) gaps.push('DISPATCH_COMMIT_UNBOUND: 收口必须给出开工基线与实现提交，否则角色与 commit 无法匹配');
  const expected = { dev: baselineCommit, review: implementationCommit, test: implementationCommit };
  for (const role of ['dev', 'review', 'test']) {
    const receipt = byRole[role];
    if (!receipt) continue;
    if (!/^[a-f0-9]{7,64}$/u.test(String(receipt.target_commit ?? ''))) gaps.push(`DISPATCH_RECEIPT_INVALID: ${role} 的 target_commit 不是真实提交（${receipt.target_commit ?? '缺'}）`);
    else if (expected[role] && receipt.target_commit !== expected[role]) gaps.push(`DISPATCH_COMMIT_MISMATCH: ${role} 对的是 ${receipt.target_commit}，应分别是 dev=${baselineCommit ?? '开工基线'}、review／test=${implementationCommit ?? '实现提交'}`);
    if (role !== 'dev' && baselineCommit && receipt.target_commit === baselineCommit) gaps.push(`DISPATCH_COMMIT_MISMATCH: ${role} 审查的是开工基线，不是本 Phase 实现 diff`);
    if (!receipt.dispatch_id) gaps.push(`DISPATCH_RECEIPT_INVALID: ${role} 缺 dispatch_id`);
    const observed = Date.parse(String(receipt.observed_at ?? ''));
    if (Number.isNaN(observed)) gaps.push(`DISPATCH_RECEIPT_INVALID: ${role} 的 observed_at 不是时间`);
    else {
      if (observed > Date.now() + 60_000) gaps.push(`DISPATCH_RECEIPT_BACKFILLED: ${role} 的 observed_at 晚于当前时刻`);
      if (!dispatchWindowStart) gaps.push(`DISPATCH_RECEIPT_WINDOW_UNBOUND: ${role} 的回执没有派发窗口可核，分不清执行时还是补录`);
      else if (Date.parse(dispatchWindowStart) > observed) gaps.push(`DISPATCH_RECEIPT_BACKFILLED: ${role} 的回执早于派发窗口开始，不是这一次派发`);
    }
    if (!receipt.brief_ref) gaps.push(`DISPATCH_RECEIPT_INVALID: ${role} 缺 brief_ref`);
    else {
      const brief = p8read(receiptsDir, `${receipt.name.includes('/') ? `${receipt.name.split('/')[0]}/` : ''}${receipt.brief_ref}`);
      if (brief instanceof Error) gaps.push(`DISPATCH_RECEIPT_INVALID: ${role} 的 brief_ref 读不到（${receipt.brief_ref}）`);
    }
  }
  if (stageCardPath) {
    const cardBody = p8read('.', stageCardPath);
    if (cardBody instanceof Error) gaps.push(`STAGE_CARD_UNREADABLE: ${cardBody.message}`);
    else {
      let card;
      try { card = JSON.parse(cardBody); } catch (error) { gaps.push(`STAGE_CARD_UNREADABLE: ${error.message}`); card = null; }
      const handwritten = card?.dispatches?.total;
      if (Number.isInteger(handwritten) && handwritten !== receipts.length) gaps.push(`DISPATCH_COUNT_MISMATCH: 阶段卡写 ${handwritten} 次，回执只有 ${receipts.length} 份`);
      for (const role of ['dev', 'review', 'test']) {
        const perRole = card?.dispatches?.[role];
        if (Number.isInteger(perRole) && perRole !== 1) gaps.push(`DISPATCH_COUNT_MISMATCH: 阶段卡写 ${role} ${perRole} 次，本 Phase 每个角色只应一次`);
      }
      if (ledgerPath) {
        const ledgerBody = p8read('.', ledgerPath);
        if (ledgerBody instanceof Error) gaps.push(`SESSION_LEDGER_UNAVAILABLE: ${ledgerBody.message}`);
        else {
          let ledger;
          try { ledger = JSON.parse(ledgerBody); } catch (error) { gaps.push(`SESSION_LEDGER_UNAVAILABLE: ${error.message}`); ledger = null; }
          if (ledger && Number.isInteger(ledger.subagent_dispatches) && ledger.subagent_dispatches !== receipts.length) gaps.push(`DISPATCH_COUNT_MISMATCH: session ledger 记 ${ledger.subagent_dispatches} 次，回执只有 ${receipts.length} 份`);
        }
      }
    }
  }
  if (phaseId && byRole.review?.phase_id && byRole.review.phase_id !== phaseId) gaps.push(`DISPATCH_RECEIPT_INVALID: review 回执的 Phase 是 ${byRole.review.phase_id}，不是 ${phaseId}`);
  return [...new Set(gaps)];
}

function plainObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }

// G15: an old-shape dispatch context declared none of the new input fields and
// so walked past every dispatch refusal. This gate refuses it by name before any
// brief is produced; a partially new context names the missing fields too.
const P8_DISPATCH_INPUTS = ['prior_qa', 'triage', 'reflection', 'unit_reflection', 'context_consumption', 'method_refs', 'dispatch_budget'];

export function dispatchInputsGaps({ taskPath, context = null } = {}) {
  if (!context) return ['DISPATCH_INPUTS_UNREADABLE: 没有给上下文包（--context）'];
  const abs = isAbsolute(context) ? context : (taskPath ? join(taskPath, context) : context);
  let body;
  try { body = readFileSync(abs, 'utf8'); } catch (error) { return [`DISPATCH_INPUTS_UNREADABLE: ${context} 不可读（${error.code ?? error.message}）`]; }
  let ctx;
  try { ctx = JSON.parse(body); } catch (error) { return [`DISPATCH_INPUTS_UNREADABLE: ${context} 不是 JSON（${error.message}）`]; }
  if (!ctx || typeof ctx !== 'object' || Array.isArray(ctx)) return [`DISPATCH_INPUTS_UNREADABLE: ${context} 不是对象`];
  const declared = P8_DISPATCH_INPUTS.filter((key) => Object.prototype.hasOwnProperty.call(ctx, key));
  if (declared.length === 0) return [`DISPATCH_INPUTS_LEGACY_SHAPE: 上下文只声明旧字段，没有任何派发输入（${P8_DISPATCH_INPUTS.join('／')}）；旧形状不得作为派发输入，先按 skills/decision-maker/templates/package-context.md 补字段`];
  const firstUnit = Boolean(ctx.first_unit);
  const required = P8_DISPATCH_INPUTS.filter((key) => !(firstUnit && ['prior_qa', 'triage', 'reflection', 'unit_reflection'].includes(key)));
  const missing = required.filter((key) => !Object.prototype.hasOwnProperty.call(ctx, key) || ctx[key] === null || ctx[key] === undefined);
  if (missing.length) return [`DISPATCH_INPUTS_INCOMPLETE: 缺 ${missing.join('、')}（空值也算缺）；有前序单元时这些字段不得省`];
  return [];
}

// One dispatch of the consumer gate: exit 0 pass, 1 named refusal, 3 the face is
// not decidable yet because its owner has not delivered the reader (incomplete,
// with a named owner). No gate ever writes a first card or a dispatch.
export async function runConsumerGate(name, options = {}) {
  if (name === 'handoff-input') return { gaps: handoffInputGaps(options) };
  if (name === 'product-origin') {
    const gaps = productOriginGaps({ taskPath: options.taskPath, product: options.product, dispatchBrief: options.dispatchBrief, outputDir: options.outputDir ?? null });
    return { gaps, undecidable: gaps.length > 0 && gaps.every((gap) => gap.startsWith('PRODUCT_ORIGIN_UNBOUND')) };
  }
  if (name === 'first-card') {
    const input = firstCardInput(options);
    // Absent: record the named fact and keep dispatching. Present but wrong:
    // refuse, because the next action would read the wrong direction.
    if (!input.present) return { gaps: [], facts: input.facts, factsOnly: true };
    return { gaps: input.gaps, facts: [] };
  }
  if (name === 'invalidation-readback') return { gaps: invalidationReadbackGaps(options) };
  if (name === 'phase-dispatch') return { gaps: phaseDispatchGaps(options) };
  if (name === 'dispatch-inputs') return { gaps: dispatchInputsGaps(options) };
  if (name === 'authoring-originals') {
    const gaps = await authoringOriginalsGaps(options);
    return { gaps, undecidable: gaps.length > 0 && gaps.every((gap) => gap.startsWith('AUTHORING_EVIDENCE_UNVALIDATED')) };
  }
  return { gaps: [`UNKNOWN_CONSUMER: ${name}；可用 handoff-input／first-card／invalidation-readback／phase-dispatch／dispatch-inputs／authoring-originals／product-origin`], unknown: true };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = {};
  const inputErrors = [];
  let json = false;
  let skipStep, reason, owner, recovery, readStepSkillRef;
  // Stage cards use both `--task-path <dir>` and `--task-path=<dir>` (P1–P3
  // cards use spaces, this card uses `=`), so both forms are accepted. An
  // unknown flag stays a named error, and a real value is never silently
  // consumed as another flag.
  const VALUE_FLAGS = new Set(['task-path', 'material-root', 'repo-root', 'stage', 'step', 'run-id', 'phase', 'commit', 'read-step-skill', 'current-read-receipt', 'skip-with-gap', 'reason', 'owner', 'recovery', 'stage-gate-ref', 'cost-decision-ref', 'cost-reason-ref', 'consumer', 'package', 'receipts-dir', 'stage-card', 'session-ledger', 'decision-log', 'baseline-commit', 'implementation-commit', 'dispatch-window-start', 'gaps-out', 'product', 'dispatch-brief', 'output-dir', 'context']);
  const argv = process.argv.slice(2);
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--json') { json = true; continue; }
    if (arg === '--card') { options.card = true; continue; }
    let key, value;
    const equals = /^--([a-z0-9-]+)=(.*)$/.exec(arg);
    if (equals) {
      [, key, value] = equals;
      if (!VALUE_FLAGS.has(key)) { inputErrors.push(`不支持参数：${arg}`); continue; }
      if (!value) { inputErrors.push(`参数缺值：--${key}`); continue; }
    } else if (/^--[a-z0-9-]+$/.test(arg)) {
      key = arg.slice(2);
      if (!VALUE_FLAGS.has(key)) { inputErrors.push(`不支持参数：${arg}`); continue; }
      const next = argv[index + 1];
      if (next === undefined || /^--/.test(next)) { inputErrors.push(`参数缺值：${arg}`); continue; }
      index += 1;
      value = next;
    } else { inputErrors.push(`不支持参数：${arg}`); continue; }
    if (key === 'skip-with-gap') skipStep = Number(value);
    else if (key === 'reason') reason = value.trim();
    else if (key === 'owner') owner = value.trim();
    else if (key === 'recovery') recovery = value.trim();
    else if (key === 'read-step-skill') readStepSkillRef = value;
    else if (key === 'current-read-receipt') options.currentReadReceipt = options.currentReadReceipt
      ? [].concat(options.currentReadReceipt, value) : value;
    else options[{ 'task-path': 'taskPath', 'material-root': 'materialRoot', 'repo-root': 'repoRoot', stage: 'stage', step: 'step', 'run-id': 'runId', phase: 'phase', commit: 'commit', 'stage-gate-ref': 'stageGateRef', 'cost-decision-ref': 'costDecisionRef', 'cost-reason-ref': 'costReasonRef', consumer: 'consumer', package: 'packageId', 'receipts-dir': 'receiptsDir', 'stage-card': 'stageCard', 'session-ledger': 'sessionLedger', 'decision-log': 'decisionLog', 'baseline-commit': 'baselineCommit', 'implementation-commit': 'implementationCommit', 'dispatch-window-start': 'dispatchWindowStart', 'gaps-out': 'gapsOut', product: 'product', 'dispatch-brief': 'dispatchBrief', 'output-dir': 'outputDir', context: 'context' }[key]] = ['step', 'package'].includes(key) ? Number(value) : value;
  }
  if (options.consumer !== undefined) {
    if (readStepSkillRef !== undefined || options.card || skipStep !== undefined) inputErrors.push('--consumer 只读验收位，不与 --card／--read-step-skill／--skip-with-gap 同用');
    const outcome = inputErrors.length ? { gaps: inputErrors, unknown: true } : await runConsumerGate(options.consumer, {
      taskPath: options.taskPath, materialRoot: options.materialRoot, packageId: options.packageId ?? null,
      decisionLog: options.decisionLog ?? null, receiptsDir: options.receiptsDir ?? null, context: options.context ?? null,
      stageCardPath: options.stageCard ?? null, ledgerPath: options.sessionLedger ?? null,
      phaseId: options.phase ?? null, baselineCommit: options.baselineCommit ?? null,
      implementationCommit: options.implementationCommit ?? null, dispatchWindowStart: options.dispatchWindowStart ?? null,
      product: options.product ?? null, dispatchBrief: options.dispatchBrief ?? null, outputDir: options.outputDir ?? null,
    });
    if (json) console.log(JSON.stringify({ consumer: options.consumer, ...outcome }, null, 2));
    if (outcome.unknown) { console.error(`consumer 未执行：${outcome.gaps.join('；')}`); process.exitCode = 2; }
    else if (outcome.gaps.length === 0) {
      if (outcome.facts?.length) {
        console.log(`${options.consumer}: 放行，并记录具名事实：${outcome.facts.join('；')}`);
        if (options.gapsOut) {
          try {
            writeFileSync(options.gapsOut, `${JSON.stringify({ consumer: options.consumer, gaps: outcome.facts, recorded_at: new Date().toISOString() }, null, 2)}\n`);
          } catch (error) { console.error(`写事实落点失败：${options.gapsOut}：${error.message}`); process.exitCode = 2; }
        }
      } else console.log(`${options.consumer}: ok（读了政策原件，不是数文件）`);
      process.exitCode = 0;
    }
    else if (outcome.undecidable) { console.error(`${outcome.gaps.join('\n')}`); process.exitCode = 3; }
    else { console.error(`${options.consumer}: 拒绝：${outcome.gaps.join('；')}`); process.exitCode = 1; }
  } else if (readStepSkillRef !== undefined) {
    if (options.card || options.runId || options.phase || skipStep !== undefined) inputErrors.push('读取动作只接受 --read-step-skill、--stage、--step、--task-path、--material-root、--commit');
    if (options.repoRoot) inputErrors.push('读取动作不接受 --repo-root；步骤定义和技能都从当前安装根读取');
    if (json) inputErrors.push('读取动作不接受 --json；读取结果固定输出 JSON 事件与正文');
    if (!options.stage || !stages.includes(options.stage)) inputErrors.push('读取动作需要有效 --stage');
    if (!Number.isSafeInteger(options.step) || options.step < 1) inputErrors.push('读取动作需要正整数 --step');
    if (!options.taskPath || !options.materialRoot || !options.commit) inputErrors.push('读取动作需要 --task-path、--material-root 与真实 --commit');
    if (Array.isArray(options.currentReadReceipt)) inputErrors.push('读取主方法只接受一份拆包回执');
    if (options.currentReadReceipt && (options.stage !== 'make-decision' || options.step !== BREAKDOWN_STEP_ID)) inputErrors.push('只有 make-decision 第 4 步读主方法时接受 --current-read-receipt=<拆包回执>');
    if (inputErrors.length) { console.error(`技能读取未执行：${inputErrors.join('；')}`); process.exitCode = 2; }
    else {
      try { console.log(JSON.stringify(readStepSkill({ skillPath: readStepSkillRef, ...options }))); }
      catch (error) { console.error(`技能读取失败：${error.message}`); process.exitCode = 1; }
    }
  } else {
  if (skipStep !== undefined) {
    options.step = skipStep;
    if (!reason || !owner || !recovery) inputErrors.push('显式跳过需要 reason（原因）、owner（负责人）和 recovery（恢复条件）');
    if (!options.phase && !options.commit && !options.runId) inputErrors.push('跳过身份 unavailable：需要当前 --phase、--commit 或 --run-id；交阶段主会话恢复');
    if (!options.stage || !stages.includes(options.stage) || !Number.isSafeInteger(skipStep) || skipStep < 1) inputErrors.push('跳过需要有效阶段和正整数步骤');
    if (!inputErrors.length) {
      try {
        const before = runStageStepsCheck(options);
        const row = before.stages.find(row => row.stage === options.stage);
        const step = row?.steps.find(row => row.step_id === skipStep);
        if (!step) throw Error('当前步骤定义不可读，不能记录跳过');
        const manifest = JSON.parse(readFileSync(resolve(options.taskPath, 'task.json'), 'utf8'));
        const task = openTask(resolve(options.taskPath), { projectName: manifest.project_name, taskId: manifest.task_id });
        if (row.definition !== 'available' || before.errors.some(error => /当前任务事实不可读|读不到步骤定义|当前 Phase 指针不可读/.test(error))) throw Error('本步或身份来源 unavailable，不能记录跳过');
        validateSkipIdentity(options, task);
        const gap = { task_id: manifest.task_id, stage: options.stage, step_id: skipStep, step_slug: step.step_slug,
          reason, owner, recovery, ...(options.phase ? { phase: options.phase } : {}),
          ...(options.commit ? { commit: options.commit } : {}), ...(options.runId ? { run_id: options.runId } : {}), created_at: new Date().toISOString() };
        const path = await task.appendRecord({ dir: 'quality/evidence', slug: 'step-gap', ext: 'json', bytes: JSON.stringify(gap, null, 2) + '\n' });
        options.skipGap = { ...gap, evidence_ref: relative(task.taskPath, path) };
        // A skip keeps the current step (with its named gap). The next card is
        // only a hint in this same reply; report flow and progress do not move.
        const full = runStageStepsCheck({ ...options, step: undefined, card: false });
        const next = full.stages.find(row => row.stage === options.stage)?.steps.find(row => row.step_id > skipStep);
        options.skipNext = next ? { step_id: next.step_id, step_slug: next.step_slug } : null;
      } catch (error) { inputErrors.push(`跳过未记录：${error.message}`); }
    }
  }
  options.inputErrors = inputErrors;
  const report = runStageStepsCheck(options);
  if (options.skipNext) report.skip_next = options.skipNext;
  // P8/T022–T025: the same consumer gates run on the step that depends on the
  // product. They can only add a failure, never clear one. The authoring-originals
  // face stays on `--consumer` only while P9/T034's store functions are absent.
  const consumerGaps = [];
  if (options.taskPath) {
    if (options.stage === 'build-plan' && options.step === 1) {
      consumerGaps.push(...handoffInputGaps({ taskPath: options.taskPath, packageId: options.packageId ?? null }));
      consumerGaps.push(...invalidationReadbackGaps({ taskPath: options.taskPath, materialRoot: options.materialRoot, decisionLog: options.decisionLog ?? null }));
    }
    if (options.stage === 'build-plan' && options.step === 6 && options.card !== true) {
      consumerGaps.push(...firstCardGaps({ taskPath: options.taskPath }));
    }
    if (options.stage === 'build-code' && options.step === 12) {
      // 收口不因为「回执目录还没建」或「没给 --phase」就跳过：两者都是缺回执。
      let phaseId = options.phase ?? null;
      if (!phaseId) {
        try {
          const facts = readTaskFacts(options.taskPath);
          const rows = facts.filter((value) => value?.record_kind === 'stage' && value.stage === 'build-code');
          // P2/T008: the closeout Phase is decided by the de-duplicated Phase set,
          // not by the last line. Several Phases with no --phase is the existing
          // DISPATCH_PHASE_UNBOUND gap — a named refusal, never a guess by row order.
          const phases = [...new Set(rows.map((row) => row.phase_progress?.phase_id)
            .filter((id) => typeof id === 'string' && id.trim() !== ''))];
          phaseId = phases.length === 1 ? phases[0] : null;
        } catch { phaseId = null; }
      }
      if (!phaseId) consumerGaps.push('DISPATCH_PHASE_UNBOUND: 收口步没有 --phase，facts 也没有唯一 build-code 的 phase_progress（零条或多条 Phase 都不猜）；读不到三角色派发回执');
      else {
        let declaredRef = 'quality/evidence/phase-dispatch/';
        try {
          const steps = JSON.parse(readFileSync(join(repository, 'workflows/build-code/steps.json'), 'utf8'));
          const closeout = (steps.steps ?? []).find((step) => step.step_slug === 'closeout');
          if (typeof closeout?.closeout_phase_dispatch_ref === 'string' && closeout.closeout_phase_dispatch_ref.trim()) declaredRef = closeout.closeout_phase_dispatch_ref.trim();
        } catch { /* fall back to the default location */ }
        const receiptsDir = join(options.taskPath, declaredRef, phaseId);
        const stageCard = join(options.taskPath, 'quality/evidence/build-code', `phase-progress-${phaseId}.json`);
        consumerGaps.push(...phaseDispatchGaps({ receiptsDir, stageCardPath: existsSync(stageCard) ? stageCard : null, ledgerPath: options.sessionLedger ?? null, phaseId, baselineCommit: options.baselineCommit ?? null, implementationCommit: options.implementationCommit ?? null, dispatchWindowStart: options.dispatchWindowStart ?? null }));
      }
    }
  }
  if (consumerGaps.length) {
    if (json) report.consumer_gaps = consumerGaps;
    else for (const gap of consumerGaps) console.error(`consumer 拒绝：${gap}`);
    if (process.exitCode !== 2) process.exitCode = 1;
  }
  // A named unconverged package is a real gap, not a format note: surface it
  // through the exit code so a skipped convergence cannot pass as clean.
  if (report.skill_binding && report.skill_binding.ok === false) process.exitCode = 1;
  // P1/AC-SHARED-001：共用步骤漏接、挂载步解析不到、excludes 缺 reason/owner、
  // 声明面形状不可读，都必须让本次检查退出非 0，不能被「打印了缺口但退 0」吞掉。
  if (report.common_steps && report.common_steps.ok === false) process.exitCode = 1;
  // P3/AC-P3-009: the exit reads only the frozen code table. A named
  // PACKAGE_UNCONVERGED/EVIDENCE_MISSING fails at every stage, DIRECTION_MATERIAL
  // fails only at the direction stage, and an unrecognised legacy gap
  // (UNCLASSIFIED) is recorded without blocking (user decision 2026-11-25).
  if (convergenceExitCode({ stage: options.stage, gap_codes: report.convergence.gap_codes }) === 1) process.exitCode = 1;
  // P7/T016: the step gate is the last exit assignment. Invalid input wins (2);
  // otherwise a non-empty blocking set or a missing projection fails (1). The
  // gate can only add a failure, never clear one set above it.
  const inputExit = report.errors.some(error => /不支持参数|参数缺值|未知阶段|--step 必须为正整数/.test(String(error))) ? 2 : 0;
  const gateExit = (!report.step_gate || report.step_gate.exit_code === 1) ? 1 : 0;
  if (inputExit === 2) process.exitCode = 2;
  else if (gateExit === 1) process.exitCode = 1;
  if (json) console.log(JSON.stringify(report, null, 2));
  else {
    if (report.reading_prerequisite) console.log(`读取主方法时附带 --current-read-receipt=${report.reading_prerequisite}`);
    if (report.reading_skill) console.log(`当前可读方法：${report.reading_skill.file}#${report.reading_skill.anchor}`);
    if (report.card) console.log(JSON.stringify(report.card, null, 2));
    console.log(`未清跳过缺口：${JSON.stringify(report.closeout)}`);
    const gate = report.step_gate ?? { blocking: [{ reason: 'missing-step-gate' }], exit_code: 1, scope: [], in_scope: [] };
    console.log(gate.blocking.length
      ? `步门：未通过：${gate.blocking.length} 项（scope=${gate.scope.join('、') || '无'}；通过集=${STEP_GATE_PASS_SET.join('／')}）；${gate.blocking.map(item => `${item.stage ?? '—'}${item.step_id ? ` 第${item.step_id}步` : ''}${item.step_slug ? ` ${item.step_slug}` : ''}：${item.judgment}${item.reason ? `（${item.reason}）` : ''}`).join('；')}`
      : `步门：留痕齐全（scope=${gate.scope.join('、') || '无'}；${gate.counts?.total ?? 0} 步全在通过集内；退出 0 只表示范围内没有未留痕，不表示阶段完成${gate.stage_level_judged ? '' : '；本跑只判部分步骤，stage_level_judged=false'}）`);
    if (report.skip_next) console.log(`下一步卡：${report.skip_next.step_id} ${report.skip_next.step_slug}（仅同次回复提示；跳过后当前步仍为 ${options.step}，不写进度）`);
    if (report.breakdown?.readout) console.log(report.breakdown.readout);
    console.log('判定：已完成＝既有 producer 判完成；已留痕＝声明原件可读但不判完成；待重做＝方向变更列出的失效步骤。');
    for (const row of report.stages) {
      if (row.definition === 'unavailable') console.log(`${row.stage} 读不到步骤定义（${row.source}）：${row.definition_error}；步骤是否完成未判定，不按「未留痕」报告`);
      else console.log(`${row.stage} 映射${row.mapping}`);
      for (const step of row.steps) {
        console.log(`  ${step.step_id} ${step.step_slug}：${step.judgment}；状态：${step.state}；证据位置：${step.evidence_location ?? '未配置'}；${step.gap}`);
        if (step.evidence?.length) console.log(`    声明原件：${step.evidence.map(item => `${item.ref}（${item.present === true ? '有' : item.present === null ? 'facts 补充' : '缺'}）`).join('；')}`);
      }
    }
    console.log(`失效步骤：${report.supersede.invalidated.length ? report.supersede.invalidated.join('、') : '无'}（${report.supersede.source}）`);
    // Same report source as --json: the default text keeps the responsibility
    // values visible so the first-card author does not need --json.
    for (const record of report.supersede.records) {
      const values = INVALIDATION_FIELDS.map(field => `${field}=${record.fields[field] ?? '缺'}`).join('；');
      console.log(`失效行 ${record.line}：${values}`);
    }
    if (report.supersede.gaps.length) console.log(`失效行缺口（只进报告，不改退出码）：${report.supersede.gaps.join('；')}`);
    for (const row of report.modules) {
      if (!row.fields.length) console.log(`${row.name}：${row.state ?? '未判'}；5列状态表（按状态列判定）；${row.source}`);
      else {
        console.log(`${row.name}：${row.state}；8项非空=${row.fields.filter(field => field.present).length}/8；${row.source}`);
        for (const field of row.fields) console.log(`  ${field.name}：${field.present ? field.reference : '缺项'}；present=${field.present}`);
      }
    }
    console.log(`收敛 complete=${report.convergence.complete}；gaps=${JSON.stringify(report.convergence.gaps)}`);
    console.log('退出码只读 gap_codes 与冻结表（PACKAGE_UNCONVERGED / EVIDENCE_MISSING / DIRECTION_MATERIAL）；UNCLASSIFIED 只记录、不拦；表外码报具名输入错误、不静默退 0；格式/命名缺口与十列字段缺口只进上面的 complete/gaps；「讨论原件缺质询」只报告、不改退出码。');
    console.log(`级别：${report.level}`);
    for (const error of report.errors) console.log(`缺口：${error}`);
    console.log(report.limits.join('\n'));
  }
  }
}
