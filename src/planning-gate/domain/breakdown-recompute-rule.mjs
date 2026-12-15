/**
 * Pure judgment for the planning route's step-4 breakdown recomputation (R14).
 *
 * Zero imports: no IO, no environment, no paths. The adapter
 * `runtime/stage/planning-evidence.mjs` reads the breakdown markdown and the
 * independent recompute receipt, then passes bytes in.
 *
 * The rule parses the two tables the breakdown already has — the task table
 * （任务｜一句目的｜包｜需求｜写集｜验收一句｜依赖）and the requirement→AC table
 * （R｜…｜包｜任务｜AC）— and never introduces a second table. It then decides:
 *   · every dependency points at a task that appears earlier (order is real);
 *   · one AC lands on exactly one task (no double landing);
 *   · the task-table requirement set, the AC-table requirement set and the
 *     step-2 source set are three-way equal (no missing, no duplicate);
 *   · the independent recompute receipt maps R→package→task→AC and task→dependency
 *     the same way, names a reader that is not the checker itself, hashes the same
 *     breakdown bytes, and gives every task a one-person judgment (`two` must name
 *     a reason and a reviewer).
 */

export const BREAKDOWN_RECOMPUTE_SCHEMA = 'breakdown-recompute.v1';
export const BREAKDOWN_RECOMPUTE_DIR = 'quality/evidence/breakdown/';
export const ONE_PERSON_VALUES = Object.freeze(['one', 'two']);

const text = value => typeof value === 'string' && value.trim() !== '';
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const EMPTY_CELL = /^(?:无|没有|—|–|-|n\/a|na|none|空)$/i;

function normalizeId(value) {
  const raw = String(value ?? '').trim().replace(/`/g, '');
  const match = /^([A-Za-z])[-_]?0*(\d+)$/.exec(raw);
  return match ? `${match[1].toUpperCase()}${Number(match[2])}` : raw;
}

function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
}

function isSeparator(line) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line.trim());
}

// Every markdown table with its header labels and data rows. Header labels are
// compared by name, never by position, because the two tables have different
// column orders.
export function markdownTables(markdown) {
  const tables = [];
  const lines = String(markdown ?? '').split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    if (!/^\s*\|/.test(lines[index])) continue;
    if (index + 1 >= lines.length || !isSeparator(lines[index + 1])) continue;
    const header = cells(lines[index]);
    const rows = [];
    let cursor = index + 2;
    for (; cursor < lines.length; cursor += 1) {
      if (!/^\s*\|/.test(lines[cursor])) break;
      rows.push(cells(lines[cursor]));
    }
    tables.push({ header, rows, line: index + 1 });
    index = cursor - 1;
  }
  return tables;
}

const LABELS = Object.freeze({
  task: ['任务', '任务号', '任务 id', 'task'],
  purpose: ['一句目的', '目的', '一句话目的'],
  package: ['包', '包号', 'package'],
  requirementId: ['R', '需求号', '需求编号'],
  requirements: ['需求', '需求一句'],
  writeSet: ['写集'],
  acceptance: ['验收一句', '验收', '验收说明'],
  dependencies: ['依赖', '依赖与顺序', '前置'],
  ac: ['AC', '验收编号'],
});

function columnIndex(header, names) {
  for (const name of names) {
    const index = header.findIndex(cell => cell.replace(/\s/g, '').toLowerCase() === name.replace(/\s/g, '').toLowerCase());
    if (index >= 0) return index;
  }
  return -1;
}

// Cells carry three forms the real breakdown file uses: a plain id list, a range
// (`T10–T20`), and an id with a parenthetical (`T36（同一写主串行）`, `无（串行落盘）`).
// Ranges are expanded because the order judgment needs each real edge; a
// parenthetical is an annotation, not part of the id.
function acIds(value) {
  const raw = String(value ?? '').replace(/[`*\s]/g, '');
  if (!raw) return [];
  const found = [...raw.matchAll(/AC[-_]?(\d+)([a-z])?/gi)].map(match => `AC-${String(Number(match[1])).padStart(2, '0')}${match[2] ? match[2].toLowerCase() : ''}`);
  return found.length ? [...new Set(found)] : [raw];
}

function listOf(value) {
  let raw = String(value ?? '').replace(/<br\s*\/?>/gi, '、').trim();
  raw = raw.replace(/[（(][^）)]*[）)]/g, ' ').trim();
  if (!raw || EMPTY_CELL.test(raw.replace(/[`*_\s]/g, ''))) return [];
  const ids = [];
  for (const token of raw.replace(/[`*_]/g, '').split(/[、,，;；/\s]+/).filter(Boolean)) {
    const range = /^([A-Za-z])[-_]?0*(\d+)\s*[-–—~～至]\s*([A-Za-z])?[-_]?0*(\d+)$/.exec(token);
    if (range) {
      const letter = (range[3] ?? range[1]).toUpperCase();
      const from = Number(range[2]), to = Number(range[4]);
      if (from <= to && to - from <= 200) {
        for (let n = from; n <= to; n += 1) ids.push(`${letter}${n}`);
        continue;
      }
    }
    ids.push(normalizeId(token));
  }
  return [...new Set(ids)];
}

/**
 * Parse the breakdown's two existing tables.
 * @returns {{tasks: object[], acs: object[], gaps: string[], taskTableLine: number|null, acTableLine: number|null}}
 */
export function parseBreakdownTables(markdown) {
  const gaps = [];
  const tables = markdownTables(markdown);
  const taskTable = tables.find(table => columnIndex(table.header, LABELS.dependencies) >= 0
    && columnIndex(table.header, LABELS.task) >= 0
    && columnIndex(table.header, LABELS.requirements) >= 0);
  const acTable = tables.find(table => table !== taskTable
    && columnIndex(table.header, LABELS.ac) >= 0
    && columnIndex(table.header, LABELS.task) >= 0
    && columnIndex(table.header, LABELS.package) >= 0);
  const tasks = [];
  if (!taskTable) {
    gaps.push('planning_breakdown_table_missing: 拆包件没有任务表（需「任务｜一句目的｜包｜需求｜写集｜验收一句｜依赖」列）；没有表就无法复算承接与顺序');
  } else {
    const idAt = columnIndex(taskTable.header, LABELS.task);
    const purposeAt = columnIndex(taskTable.header, LABELS.purpose);
    const packageAt = columnIndex(taskTable.header, LABELS.package);
    const requirementsAt = columnIndex(taskTable.header, LABELS.requirements);
    const writeSetAt = columnIndex(taskTable.header, LABELS.writeSet);
    const acceptanceAt = columnIndex(taskTable.header, LABELS.acceptance);
    const dependenciesAt = columnIndex(taskTable.header, LABELS.dependencies);
    for (const row of taskTable.rows) {
      const id = normalizeId(row[idAt]);
      if (!text(id)) continue;
      tasks.push({
        id,
        purpose: purposeAt >= 0 ? (row[purposeAt] ?? '') : '',
        package: packageAt >= 0 ? (row[packageAt] ?? '') : '',
        requirements: listOf(row[requirementsAt]),
        writeSet: writeSetAt >= 0 ? (row[writeSetAt] ?? '') : '',
        acceptance: acceptanceAt >= 0 ? (row[acceptanceAt] ?? '') : '',
        dependencies: dependenciesAt >= 0 ? listOf(row[dependenciesAt]) : [],
      });
    }
    if (!tasks.length) gaps.push('planning_breakdown_table_missing: 任务表没有任何任务行');
  }
  const acs = [];
  if (!acTable) {
    gaps.push('planning_breakdown_table_missing: 拆包件没有需求→AC 表（需「R｜…｜包｜任务｜AC」列）；一条验收落几个任务无法复算');
  } else {
    // The AC table's first column is the requirement id (`R` in the current
    // breakdown file); `需求一句` is its description, never the id.
    const requirementAt = columnIndex(acTable.header, LABELS.requirementId) >= 0
      ? columnIndex(acTable.header, LABELS.requirementId)
      : (columnIndex(acTable.header, LABELS.requirements) >= 0 ? columnIndex(acTable.header, LABELS.requirements) : 0);
    const packageAt = columnIndex(acTable.header, LABELS.package);
    const taskAt = columnIndex(acTable.header, LABELS.task);
    const acAt = columnIndex(acTable.header, LABELS.ac);
    for (const row of acTable.rows) {
      // One cell may name more than one AC (`AC-14a排序／AC-14b一人做完`); each id
      // keeps the same requirement/package/task so the one-AC-one-task check sees
      // them separately. The numeric part keeps its two-digit form (`AC-01`).
      for (const ac of acIds(row[acAt])) {
        acs.push({
          requirement: normalizeId(row[requirementAt]),
          package: packageAt >= 0 ? (row[packageAt] ?? '') : '',
          task: normalizeId(row[taskAt]),
          ac,
        });
      }
    }
    if (!acs.length) gaps.push('planning_breakdown_table_missing: 需求→AC 表没有任何行');
  }
  return { tasks, acs, gaps, taskTableLine: taskTable?.line ?? null, acTableLine: acTable?.line ?? null };
}

function mappingOf(tasks, acs) {
  const mapping = {};
  for (const task of tasks) {
    for (const requirement of task.requirements) {
      const entry = mapping[requirement] ?? (mapping[requirement] = { packages: [], tasks: [], acs: [] });
      if (text(task.package) && !entry.packages.includes(task.package)) entry.packages.push(task.package);
      if (!entry.tasks.includes(task.id)) entry.tasks.push(task.id);
    }
  }
  for (const ac of acs) {
    const entry = mapping[ac.requirement] ?? (mapping[ac.requirement] = { packages: [], tasks: [], acs: [] });
    if (!entry.acs.includes(ac.ac)) entry.acs.push(ac.ac);
  }
  for (const entry of Object.values(mapping)) {
    entry.packages.sort();
    entry.tasks.sort();
    entry.acs.sort();
  }
  return mapping;
}

function dependencyMap(tasks) {
  return Object.fromEntries(tasks.map(task => [task.id, [...task.dependencies].sort()]));
}

function sameJson(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function normalizeReceiptMapping(raw) {
  if (!object(raw)) return null;
  const normalized = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!object(value)) return null;
    const entry = {
      packages: Array.isArray(value.packages) ? value.packages.map(String).sort() : [],
      tasks: Array.isArray(value.tasks) ? value.tasks.map(normalizeId).sort() : [],
      acs: Array.isArray(value.acs) ? value.acs.map(String).sort() : [],
    };
    if (!Array.isArray(value.packages) || !Array.isArray(value.tasks) || !Array.isArray(value.acs)) return null;
    normalized[normalizeId(key)] = entry;
  }
  return normalized;
}

/**
 * @param {object} input
 * @param {string} input.markdown            current breakdown markdown (the file holding the task table)
 * @param {string[]} input.sourceSet         step-2 same-version requirement ids
 * @param {object|null} input.recompute      independent recompute receipt (breakdown-recompute.v1)
 * @param {string|null} input.breakdownSha   sha256 of the breakdown bytes the reader recomputed from
 * @param {string|null} input.executorId     the checker's own executor identity, when known
 */
export function judgeBreakdownRecompute({ markdown = '', sourceSet = [], recompute = null, breakdownSha = null, executorId = null } = {}) {
  const gaps = [];
  const parsed = parseBreakdownTables(markdown);
  gaps.push(...parsed.gaps);
  const { tasks, acs } = parsed;
  const order = new Map(tasks.map((task, index) => [task.id, index]));
  for (const task of tasks) {
    for (const dependency of task.dependencies) {
      if (!order.has(dependency)) {
        gaps.push(`planning_breakdown_dependency_unknown: ${task.id} 依赖 ${dependency}，但任务表里没有这个任务`);
      } else if (order.get(dependency) >= order.get(task.id)) {
        gaps.push(`planning_breakdown_dependency_reversed: ${task.id} 依赖 ${dependency}，而 ${dependency} 出现在它后面；顺序颠倒`);
      }
    }
  }
  const acOwner = new Map();
  for (const ac of acs) {
    if (acOwner.has(ac.ac)) {
      gaps.push(`planning_breakdown_ac_double: ${ac.ac} 同时落 ${acOwner.get(ac.ac)} 与 ${ac.task}；一条验收只能落一个任务`);
    } else acOwner.set(ac.ac, ac.task);
    if (ac.task && !order.has(ac.task)) {
      gaps.push(`planning_breakdown_ac_unknown_task: ${ac.ac} 落在 ${ac.task}，但任务表里没有这个任务`);
    }
  }
  const taskRequirements = [];
  const seen = new Set();
  for (const task of tasks) {
    for (const requirement of task.requirements) {
      if (seen.has(requirement)) gaps.push(`planning_breakdown_source_duplicate: ${requirement} 在任务表出现两次（${task.id} 再次承接）`);
      seen.add(requirement);
      taskRequirements.push(requirement);
    }
  }
  const acRequirements = [...new Set(acs.map(ac => ac.requirement))];
  const normalizedSource = [...new Set((sourceSet ?? []).map(normalizeId).filter(text))];
  const taskSet = new Set(taskRequirements);
  const acSet = new Set(acRequirements);
  const missingFromTasks = normalizedSource.filter(id => !taskSet.has(id));
  if (missingFromTasks.length) gaps.push(`planning_breakdown_source_missing: 第 2 步同版来源有、任务表缺 ${missingFromTasks.join('、')}；完整需求必须各有落点`);
  const extraInTasks = [...taskSet].filter(id => !normalizedSource.includes(id));
  if (normalizedSource.length && extraInTasks.length) gaps.push(`planning_breakdown_source_extra: 任务表有、第 2 步同版来源没有 ${extraInTasks.join('、')}`);
  const missingFromAcs = normalizedSource.filter(id => !acSet.has(id));
  if (missingFromAcs.length) gaps.push(`planning_breakdown_source_missing: 第 2 步同版来源有、需求→AC 表缺 ${missingFromAcs.join('、')}`);
  const extraInAcs = [...acSet].filter(id => !normalizedSource.includes(id));
  if (normalizedSource.length && extraInAcs.length) gaps.push(`planning_breakdown_source_extra: 需求→AC 表有、第 2 步同版来源没有 ${extraInAcs.join('、')}`);
  if (!object(recompute)) {
    gaps.push('planning_breakdown_recompute_missing: 没有独立复算回执（breakdown-recompute.v1）；检查器自己的输出不能当独立复算');
    return { ok: false, gaps, tasks, acs };
  }
  if (recompute.schema_version !== BREAKDOWN_RECOMPUTE_SCHEMA) {
    gaps.push(`planning_breakdown_recompute_missing: 复算回执 schema_version 不是 ${BREAKDOWN_RECOMPUTE_SCHEMA}`);
  }
  if (!text(recompute.reader_id)) {
    gaps.push('planning_breakdown_recompute_missing: 复算回执缺 reader_id；不知道谁复算的就不是独立复算');
  } else if (executorId && normalizeId(recompute.reader_id) === normalizeId(executorId)) {
    gaps.push('planning_breakdown_recompute_self: 复算回执的 reader_id 与检查器执行者相同；自己的输出不能当独立复算');
  }
  if (!digest(recompute.source_sha256)) {
    gaps.push('planning_breakdown_recompute_missing: 复算回执缺 source_sha256');
  } else if (breakdownSha && recompute.source_sha256 !== breakdownSha) {
    gaps.push('planning_breakdown_recompute_stale: 复算回执的 source_sha256 与当前拆包件字节不相等；复算对的是旧版');
  }
  const expectedMapping = mappingOf(tasks, acs);
  const actualMapping = normalizeReceiptMapping(recompute.mapping);
  if (actualMapping === null) gaps.push('planning_breakdown_recompute_missing: 复算回执缺可解析的 mapping（R→包→任务→AC）');
  else if (!sameJson(actualMapping, expectedMapping)) {
    const differing = [...new Set([...Object.keys(expectedMapping), ...Object.keys(actualMapping)])]
      .filter(key => !sameJson(expectedMapping[key], actualMapping[key]));
    gaps.push(`planning_breakdown_recompute_mismatch: 复算 mapping 与检查器重算不一致（${differing.slice(0, 5).join('、')}）`);
  }
  const expectedDependencies = dependencyMap(tasks);
  if (!object(recompute.dependencies)) gaps.push('planning_breakdown_recompute_missing: 复算回执缺 dependencies（任务→依赖）');
  else {
    const actualDependencies = Object.fromEntries(Object.entries(recompute.dependencies)
      .map(([key, value]) => [normalizeId(key), Array.isArray(value) ? value.map(normalizeId).sort() : null]));
    if (Object.values(actualDependencies).some(value => value === null)) {
      gaps.push('planning_breakdown_recompute_missing: 复算回执的 dependencies 值不是数组');
    } else if (!sameJson(actualDependencies, expectedDependencies)) {
      gaps.push('planning_breakdown_recompute_mismatch: 复算 dependencies 与检查器重算不一致');
    }
  }
  const rawOnePerson = object(recompute.one_person) ? recompute.one_person : null;
  // Task ids are compared in one spelling: the tables write T01/T1 interchangeably.
  const onePerson = rawOnePerson === null ? null
    : Object.fromEntries(Object.entries(rawOnePerson).map(([key, value]) => [normalizeId(key), value]));
  if (!onePerson) gaps.push('planning_breakdown_one_person_missing: 复算回执缺 one_person；每个任务是否一人能做完没有判断');
  else {
    for (const task of tasks) {
      const entry = onePerson[task.id];
      if (!object(entry)) { gaps.push(`planning_breakdown_one_person_missing: ${task.id} 缺 one_person 判断（one 或 two）`); continue; }
      const judgment = typeof entry.judgment === 'string' ? entry.judgment.trim() : '';
      if (!ONE_PERSON_VALUES.includes(judgment)) {
        gaps.push(`planning_breakdown_one_person_missing: ${task.id} 的 one_person 判断不是 one／two（实际「${judgment || '缺'}」）`);
      } else if (judgment === 'two' && (!text(entry.reason) || !text(entry.reviewer))) {
        gaps.push(`planning_breakdown_two_person_no_reason: ${task.id} 判 two（两人才能做完）但缺理由或复核人`);
      }
    }
    for (const id of Object.keys(onePerson)) {
      if (!order.has(normalizeId(id))) gaps.push(`planning_breakdown_one_person_unknown: one_person 里有任务表没有的 ${id}`);
    }
  }
  return { ok: gaps.length === 0, gaps, tasks, acs, mapping: expectedMapping };
}
