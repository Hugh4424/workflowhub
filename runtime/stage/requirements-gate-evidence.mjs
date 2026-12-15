// P29 — 需求发现闸的证据读取器。
//
// 读者：`tools/cli/check-stage-steps.mjs` 的 `requirementsDiscoveryGateGaps`
// 与 `solutionResearchGateGaps`；P10 复用 `intentConfirmationGaps`。
// 只读任务根与材料根，不写、不改状态；文件缺失返回 null 或具名错误，不抛。
// 判定全部落在 `src/requirements-gate/domain/requirements-gate-rule.mjs`。

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, isAbsolute, resolve } from 'node:path';
import {
  declaredCounts, expandConstraintKeys, exclusionRowCount, formatGateGap,
  describeIntentConfirmationRoute, judgeIntentConfirmations, judgeRequirementsGateContent,
  requirementRowCount, sectionBody,
} from '../../src/requirements-gate/domain/requirements-gate-rule.mjs';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function readText(path) {
  try { return readFileSync(path, 'utf8'); } catch { return null; }
}

function readBytes(path) {
  try { return readFileSync(path); } catch { return null; }
}

function listFiles(root, predicate = () => true) {
  if (!root || !existsSync(root)) return [];
  let entries = [];
  try { entries = readdirSync(root, { recursive: true, withFileTypes: true }); } catch { return []; }
  return entries.filter(entry => entry.isFile() && predicate(String(entry.name))).map(entry => resolve(entry.parentPath ?? entry.path, entry.name));
}

function relTo(root, path) {
  if (!root || !path) return null;
  const relative = String(path).startsWith(String(root)) ? String(path).slice(String(root).length).replace(/^[/\\]/, '') : null;
  return relative;
}


function headFields(text) {
  const fields = new Map();
  // 头字段只读第一个二级标题（`## `）之前：文件标题 `#` 与头字段之间没有别的
  // 内容；正文里后写的 `status:`／`producer_id:` 不能伪造头身份。
  const all = String(text ?? '').split(/\r?\n/);
  const firstSection = all.findIndex(line => /^##\s/.test(line));
  const head = firstSection < 0 ? all : all.slice(0, firstSection);
  for (const line of head) {
    const match = /^\s*(?:[-*]\s*)?(?:```\w*\s*)?([a-z][a-z0-9_]*)\s*[:：]\s*(.+?)\s*$/.exec(line);
    if (!match) continue;
    const key = match[1].trim();
    if (fields.has(key)) continue;
    fields.set(key, match[2].trim().replace(/^`|`$/g, '').trim());
  }
  return fields;
}

// 正本：决定日志、交接包、独立分母、覆盖核对、调研、talk、display、约束源。
// `decisionText`（可选）是拟发布字节：P10 的正式意图写入门在落盘前判同一稿，
// 不给它就用磁盘上的 decision-log.md（默认行为不变）。
export function requirementsGateEvidence({ taskPath = null, materialRoot = null, repoRoot = null, decisionText = null } = {}) {
  const evidence = {
    decision: { gateSection: null, levelSection: null, solutionSection: null, raw: null },
    task: { createdAt: null, taskId: null },
    handoff: { present: false, name: null, text: '', head: {}, lineCount: null, requirementRows: null, exclusionRows: null, declared: {} },
    denominator: { present: false, name: null, text: '', head: {}, intCount: null },
    coverage: { present: false, name: null, text: '' },
    research: { present: false, files: [], empty: false },
    talk: { files: [], answered: false },
    confirmations: { present: false, file: null, data: null, error: null },
    display: { present: false, file: null, requirements: [] },
    constraintSource: { present: false, file: null, keys: [] },
    scopeAnswer: { readable: false, ref: null, sha256: null, path: null },
    budgetException: { readable: false, ref: null, path: null },
    questionFiles: [],
    answerFiles: [],
    tierQuestionFiles: [],
    readablePaths: [],
  };

  // decision-log.md（材料根）；拟发布字节优先。
  let decision = null;
  if (typeof decisionText === 'string') decision = decisionText;
  else if (materialRoot) decision = readText(resolve(materialRoot, 'decision-log.md'));
  evidence.decision.raw = decision;
  if (decision) {
    evidence.decision.gateSection = sectionBody(decision, title => title === '需求发现与交接');
    evidence.decision.levelSection = sectionBody(decision, title => title === '级别与路线');
    evidence.decision.solutionSection = sectionBody(decision, title => title === '方案调研与确认');
  }

  // task.json（任务根）
  if (taskPath) {
    const manifest = readText(resolve(taskPath, 'task.json'));
    if (manifest) {
      try {
        const parsed = JSON.parse(manifest);
        evidence.task.createdAt = typeof parsed.created_at === 'string' ? parsed.created_at : null;
        evidence.task.taskId = typeof parsed.task_id === 'string' ? parsed.task_id : null;
      } catch { /* 不可解析按缺处理，由调用方写具名缺口 */ }
    }
  }

  // quality/evidence/requirements/
  const requirementsDir = taskPath ? resolve(taskPath, 'quality/evidence/requirements') : null;
  const requirementFiles = listFiles(requirementsDir, name => name.endsWith('.md'));
  const bySuffix = suffix => requirementFiles.filter(path => path.endsWith(suffix));

  const handoffs = bySuffix('-requirements-handoff.md');
  const handoffStatus = path => headFields(readText(path)).get('status') ?? null;
  const activeHandoff = handoffs.find(path => handoffStatus(path) === 'active') ?? handoffs[0] ?? null;
  if (activeHandoff) {
    const text = readText(activeHandoff) ?? '';
    const head = headFields(text);
    evidence.handoff = {
      present: true,
      name: relTo(taskPath, activeHandoff) ?? basename(activeHandoff),
      text,
      head: Object.fromEntries(head),
      lineCount: text.split(/\r?\n/).length - (text.endsWith('\n') ? 1 : 0),
      requirementRows: requirementRowCount(text),
      exclusionRows: exclusionRowCount(text),
      declared: declaredCounts(text),
    };
  }

  const denominators = bySuffix('-denominator.md');
  const activeDenominator = denominators.find(path => headFields(readText(path)).get('status') === 'active') ?? denominators[0] ?? null;
  if (activeDenominator) {
    const text = readText(activeDenominator) ?? '';
    const head = headFields(text);
    const ids = new Set([...text.matchAll(/INT-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*-\d{3}/g)].map(match => match[0]));
    evidence.denominator = {
      present: true,
      name: relTo(taskPath, activeDenominator) ?? basename(activeDenominator),
      text,
      head: Object.fromEntries(head),
      intCount: ids.size,
    };
  }

  const coverages = bySuffix('-coverage-check.md');
  if (coverages.length) {
    const path = coverages[0];
    evidence.coverage = { present: true, name: relTo(taskPath, path) ?? basename(path), text: readText(path) ?? '' };
  }

  // research/*.md
  const researchFiles = listFiles(taskPath ? resolve(taskPath, 'quality/evidence/research') : null, name => name.endsWith('.md'));
  const researchText = researchFiles.map(path => readText(path) ?? '').join('\n');
  evidence.research = {
    present: researchFiles.length > 0,
    files: researchFiles.map(path => relTo(taskPath, path)),
    empty: researchFiles.length > 0 && !/(?:结论|排除|recommend)/.test(researchText),
  };

  // talk/：答复、逐条确认批次、档位问题。
  const talkDir = taskPath ? resolve(taskPath, 'quality/evidence/decision-log-refs/talk') : null;
  const talkFiles = listFiles(talkDir, name => /\.(?:json|md)$/.test(name));
  const talkEntries = [];
  for (const path of talkFiles) {
    const text = readText(path) ?? '';
    const ref = relTo(taskPath, path) ?? basename(path);
    let parsed = null;
    if (path.endsWith('.json')) { try { parsed = JSON.parse(text); } catch { parsed = null; } }
    const items = [];
    if (parsed && Array.isArray(parsed.items)) {
      for (const item of parsed.items) {
        if (!item || typeof item !== 'object') continue;
        const requirement = Number.isSafeInteger(item.requirement) ? item.requirement
          : Number(/需求\s*(\d+)/.exec(String(item.question ?? ''))?.[1] ?? NaN);
        items.push({ id: item.id ?? null, requirement: Number.isSafeInteger(requirement) ? requirement : null, question: String(item.question ?? '') });
      }
    }
    const answers = Array.isArray(parsed?.answers) ? parsed.answers : [];
    for (const answer of answers) {
      if (!answer || typeof answer !== 'object') continue;
      const requirement = Number.isSafeInteger(answer.requirement) ? answer.requirement
        : Number(/需求\s*(\d+)/.exec(String(answer.question ?? ''))?.[1] ?? NaN);
      if (!items.some(item => item.id === answer.id)) {
        items.push({ id: answer.id ?? null, requirement: Number.isSafeInteger(requirement) ? requirement : null, question: String(answer.question ?? '') });
      }
    }
    const rounds = Array.isArray(parsed?.rounds) ? parsed.rounds : [];
    const roundQuestions = rounds.flatMap(round => Array.isArray(round?.questions) ? round.questions : []);
    const answered = answers.some(answer => (Array.isArray(answer.selected) && answer.selected.length) || String(answer.custom ?? '').trim())
      || roundQuestions.some(question => (Array.isArray(question?.selected) && question.selected.length) || String(question?.custom ?? '').trim())
      || /^##\s*用户答复原文/m.test(text);
    talkEntries.push({ ref, path, text, parsed, items, answered, question: String(parsed?.question ?? '') });
    if (answered) evidence.talk.answered = true;
  }
  evidence.talk.files = talkEntries.map(entry => entry.ref);
  evidence.questionFiles = talkEntries.map(entry => ({ ref: entry.ref, path: entry.path, items: entry.items }));
  evidence.tierQuestionFiles = talkEntries.map(entry => ({ ref: entry.ref, path: entry.path, text: entry.text, question: entry.question }));

  // 确认批次的答复文件：talk/answers/*.json 或批次里 answer_ref 指到的文件。
  const confirmationFile = talkFiles.find(path => /-intent-confirmations\.json$/.test(path)) ?? null;
  if (confirmationFile) {
    const raw = readText(confirmationFile);
    evidence.confirmations.file = relTo(taskPath, confirmationFile) ?? basename(confirmationFile);
    if (raw === null) { evidence.confirmations.present = true; evidence.confirmations.error = '文件不可读'; }
    else {
      try {
        evidence.confirmations.present = true;
        evidence.confirmations.data = JSON.parse(raw);
      } catch (error) {
        evidence.confirmations.present = true;
        evidence.confirmations.error = error.message;
      }
    }
  }
  const answerFiles = [];
  const referencedAnswers = Array.isArray(evidence.confirmations.data?.requirements)
    ? evidence.confirmations.data.requirements.map(entry => String(entry?.answer_ref ?? '')).filter(Boolean) : [];
  for (const ref of new Set(referencedAnswers)) {
    const path = isAbsolute(ref) ? ref : resolve(taskPath, ref);
    const bytes = readBytes(path);
    if (bytes === null) continue;
    const text = bytes.toString('utf8');
    let requirement = null;
    try { const parsed = JSON.parse(text); requirement = Number.isSafeInteger(parsed?.requirement) ? parsed.requirement : null; } catch { /* md 答复没有结构 */ }
    if (requirement === null) requirement = Number(/需求\s*(\d+)/.exec(text)?.[1] ?? NaN);
    answerFiles.push({ ref, path, text, sha256: sha256(bytes), requirement: Number.isSafeInteger(requirement) ? requirement : null });
  }
  evidence.answerFiles = answerFiles;

  // display.md：`#### 需求 <n>` 与四件意图标签。
  const breakdownDir = taskPath ? resolve(taskPath, 'quality/evidence/breakdown') : null;
  const displayFiles = listFiles(breakdownDir, name => /-display\.md$/.test(name));
  if (displayFiles.length) {
    const path = displayFiles.map(candidate => ({ candidate, text: readText(candidate) ?? '' }))
      .sort((left, right) => (right.text.match(/^####\s*需求\s*\d+/gm) ?? []).length - (left.text.match(/^####\s*需求\s*\d+/gm) ?? []).length)[0];
    evidence.display = { present: true, file: relTo(taskPath, path.candidate), requirements: displayRequirements(path.text) };
  }

  // 约束权威源：交接包显式 constraint_source 优先；否则在归档决策日志里找 C 编号最多的一份。
  const constraintRef = String(evidence.handoff.head?.constraint_source ?? '').trim();
  const constraintCandidates = [];
  if (constraintRef) {
    for (const root of [taskPath, materialRoot]) {
      if (!root) continue;
      const path = isAbsolute(constraintRef) ? constraintRef : resolve(root, constraintRef);
      const text = readText(path);
      if (text !== null) constraintCandidates.push({ path, text });
    }
  } else {
    // 卡只授权 `constraint_source` 指向权威清单；缺失即具名红（S8），不跨任务
    // 扫归档替它选权威源，否则 S8 会随别的任务归档漂移。
  }
  let best = null;
  for (const candidate of constraintCandidates) {
    const keys = expandConstraintKeys(candidate.text);
    // 权威清单是 C-01–C-13 这 13 条：先把恰好是这 13 个键的来源排在最前，
    // 其余按命中键数降序，避免把别的任务里编号更大的 C 表当成权威源。
    const exactThirteen = keys.length === 13 && keys[0] === 'C-01' && keys[12] === 'C-13';
    const score = (exactThirteen ? 1000 : 0) + keys.length;
    if (!best || score > best.score) best = { ...candidate, keys, score };
  }
  if (best && best.keys.length) {
    evidence.constraintSource = { present: true, file: relTo(taskPath, best.path) ?? best.path, keys: best.keys };
  }

  // 范围答复与预算例外：相对任务根（也允许绝对路径）。
  const resolveRef = ref => {
    if (!ref) return { path: null, bytes: null };
    const path = isAbsolute(ref) ? ref : resolve(taskPath, ref);
    return { path, bytes: readBytes(path) };
  };
  const scope = resolveRef(String(evidence.handoff.head?.scope_answer_ref ?? '').trim());
  if (scope.bytes) {
    evidence.scopeAnswer = { readable: true, ref: String(evidence.handoff.head.scope_answer_ref), sha256: sha256(scope.bytes), path: scope.path };
  }
  const budgetRef = String(evidence.handoff.head?.budget_exception_ref ?? '').trim();
  const budget = resolveRef(budgetRef);
  evidence.budgetException = { readable: budget.bytes !== null, ref: budgetRef || null, path: budget.path };

  // 可读证据路径集合（S7 处置引用的可打开判断）。
  const evidenceRoot = taskPath ? resolve(taskPath, 'quality/evidence') : null;
  evidence.readablePaths = listFiles(evidenceRoot).map(path => relTo(taskPath, path)).filter(Boolean);

  // 测试路线标记：批次里出现 test_simulated/test_e2e 时在结果里留下只读记号，
  // 不产生缺口，也不把测试路线当真实交付。
  evidence.intentConfirmationRoute = describeIntentConfirmationRoute(evidence);
  return evidence;
}

function displayRequirements(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const requirements = [];
  for (let index = 0; index < lines.length; index += 1) {
    const match = /^####\s*需求\s*(\d+)/.exec(lines[index]);
    if (!match) continue;
    const block = [];
    for (let next = index + 1; next < lines.length; next += 1) {
      const level = /^(#{1,6})\s+/.exec(lines[next]);
      if (level && level[1].length <= 4) break;
      block.push(lines[next]);
    }
    const body = block.join('\n');
    const intents = {};
    for (const label of ['根本问题', '什么才算真被解决', '理解错的样子', '预期方案']) {
      const line = body.split(/\r?\n/).find(value => value.includes(label));
      const raw = line ? line.slice(line.indexOf(label) + label.length).replace(/^[\s*:：|]+/, '').trim() : '';
      intents[label] = Boolean(raw) && !/^(?:无|待定|同上|见上|略|暂无|待补|n\/a|-|—|tbd|todo)$/i.test(raw.replace(/[`*_「」"'（）()。；;，,：:]/g, '').trim());
    }
    requirements.push({ id: Number(match[1]), intents });
  }
  return requirements;
}

// 逐条确认的具名缺口：供 requirementsDiscoveryGateGaps 与 P10 复用。
export function intentConfirmationGaps({ taskPath = null, materialRoot = null, repoRoot = null } = {}) {
  return intentConfirmationGapsFromModel(requirementsGateEvidence({ taskPath, materialRoot, repoRoot }));
}

// 已构造 model 的调用方（solution gate）复用同一次扫描，不再重读一遍证据树。
export function intentConfirmationGapsFromModel(model) {
  return judgeIntentConfirmations(model).map(formatGateGap);
}

// 测试路线标记：不判红，只告诉调用方「这批逐条确认走的是 E2E 测试路线」。
export function intentConfirmationTestRoute({ taskPath = null, materialRoot = null, repoRoot = null } = {}) {
  return intentConfirmationTestRouteFromModel(requirementsGateEvidence({ taskPath, materialRoot, repoRoot }));
}

export function intentConfirmationTestRouteFromModel(model) {
  return model?.intentConfirmationRoute ?? describeIntentConfirmationRoute(model);
}

// 全部内容判据的具名缺口；旧四件由检查器自己保留。
export function requirementsGateContentGaps({ taskPath = null, materialRoot = null, repoRoot = null, decisionText = null } = {}) {
  const model = requirementsGateEvidence({ taskPath, materialRoot, repoRoot, decisionText });
  return judgeRequirementsGateContent(model).map(formatGateGap);
}
