/**
 * Pure judgment for the planning route's step-2 reply batch (R12) and the
 * step-3 open gate (R13).
 *
 * Zero imports: no IO, no environment, no paths. Every byte is passed in by the
 * runtime adapter `runtime/stage/planning-evidence.mjs`, so the checker, the
 * record entry and the tests call the same judgment instead of keeping three
 * copies of the rule.
 *
 * What this rule decides (and nothing more):
 *   · the batch is a real `step2-replies.v1` batch;
 *   · the display receipt carries exactly the four row labels 来源｜原话｜意图｜判据;
 *   · the requirement index it points at is the current positive copy and its id
 *     set equals `source_set`;
 *   · every requirement id in `source_set` has exactly one reply, every reply is
 *     non-empty and not an "未确认" placeholder, and its display/version bytes
 *     equal the display receipt and `answered_version`;
 *   · reply originals are readable, hashed the same as recorded, live inside the
 *     talk batch directory and are not reused by two ids.
 * It does not judge whether a reply's content is right, nor who typed it: the
 * real user reply is the talk batch's own producer fact (see coverage limits).
 * A fabricated reply original inside the batch directory that copies the batch id
 * and its own sha is byte-indistinguishable from a real one; the gate proves the
 * shape and the binding, not the author. That limit is stated, not hidden.
 */

export const PLANNING_REPLY_SCHEMA = 'step2-replies.v1';
export const PLANNING_REPLY_LABELS = Object.freeze(['来源', '原话', '意图', '判据']);
export const PLANNING_REPLY_DIR = 'quality/evidence/decision-log-refs/talk/';
export const UNCONFIRMED_ANSWER = /^(?:未确认|未作答|未答|待答|待确认|待补|暂无|unknown|pending|unanswered)$/i;

const text = value => typeof value === 'string' && value.trim() !== '';
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

// One id spelling for the whole batch: `R-12`, `R12`, `r12` and `R012` all name
// R12; N ids keep their own prefix. The source index writes `R01` while the
// display件 writes `R-12`, so normalising is what makes the three-way set
// comparison possible at all.
export function normalizeRequirementId(value) {
  const raw = String(value ?? '').trim();
  const match = /^([A-Za-z])[-_]?0*(\d+)$/.exec(raw);
  return match ? `${match[1].toUpperCase()}${Number(match[2])}` : raw;
}

export function requirementIdsFromIndex(raw) {
  const ids = [];
  for (const line of String(raw ?? '').split(/\r?\n/)) {
    // The current positive copy is a 42-row list whose line starts with the id
    // and a ｜/| separator. Headings and prose lines never count.
    const match = /^\s*(?:[-*]\s*)?([A-Za-z]-?\d+)\s*[｜|]/.exec(line);
    if (match) ids.push(normalizeRequirementId(match[1]));
  }
  return [...new Set(ids)];
}

function displayGaps(display) {
  const gaps = [];
  if (!object(display)) {
    gaps.push('planning_step2_display_missing: 缺 display 展示回执（id／sha256／displayed_at／host／rows／version）；只回一句总话或只写目录不算展示');
    return gaps;
  }
  if (!text(display.id)) gaps.push('planning_step2_display_missing: display 缺批次 id');
  if (!digest(display.sha256)) gaps.push('planning_step2_display_missing: display.sha256 不是 64 位十六进制，展示字节无法绑定');
  if (!Number.isFinite(Date.parse(display.displayed_at ?? ''))) gaps.push('planning_step2_display_missing: display.displayed_at 不是可解析时间');
  if (!text(display.host)) gaps.push('planning_step2_display_missing: display 缺主持人（谁展示的）');
  if (!text(display.version)) gaps.push('planning_step2_display_missing: display 缺版本；展示版本与答复版本无法比对');
  const rows = Array.isArray(display.rows) ? display.rows : null;
  if (!rows || !rows.length) {
    gaps.push('planning_step2_display_missing: display.rows 为空；四行口径没有展示字节');
  } else {
    const cell = (row, index) => (Array.isArray(row) ? row[index] : String(row ?? '').split(/[｜|]/)[index]) ?? '';
    const header = PLANNING_REPLY_LABELS.map((_, index) => String(cell(rows[0], index)).trim());
    if (header.length !== PLANNING_REPLY_LABELS.length || header.some((label, index) => label !== PLANNING_REPLY_LABELS[index])) {
      gaps.push(`planning_step2_display_rows_invalid: 四行标签必须恰为「${PLANNING_REPLY_LABELS.join('｜')}」，实际首行是「${header.join('｜')}」`);
    }
  }
  return gaps;
}

/**
 * @param {object} input
 * @param {object|null} input.batch       parsed step2-replies batch bytes
 * @param {string|null} input.indexRaw    bytes of the declared requirement index
 * @param {string|null} input.indexSha    sha256 of those bytes
 * @param {(ref: string) => ({readable: boolean, sha256?: string, reason?: string}|null)} input.readReply
 * @returns {{ok: boolean, gaps: string[], answered_version: string|null, source_set: string[]}}
 */
export function judgeStep2Replies({ batch = null, indexRaw = null, indexSha = null, readReply = null } = {}) {
  const gaps = [];
  if (!object(batch)) {
    gaps.push('planning_step2_batch_missing: 第 2 步没有 step2-replies 批次；组级答复、talk/ 目录和一句总话都不算逐条答复');
    return { ok: false, gaps, answered_version: null, source_set: [] };
  }
  if (batch.schema_version !== PLANNING_REPLY_SCHEMA) {
    gaps.push(`planning_step2_batch_missing: 批次 schema_version 不是 ${PLANNING_REPLY_SCHEMA}（实际 ${batch.schema_version ?? '缺'}）`);
  }
  const display = batch.display;
  gaps.push(...displayGaps(display));
  const answered = text(batch.answered_version) ? batch.answered_version.trim() : null;
  if (!answered) gaps.push('planning_step2_version_missing: 缺 answered_version；记不住是哪一版被答');
  else if (object(display) && text(display.version) && display.version.trim() !== answered) {
    gaps.push(`planning_step2_version_mismatch: 展示版本 ${display.version} 与答复版本 ${answered} 不同版；展示字节与答复必须同版`);
  }
  const declared = Array.isArray(batch.source_set) ? [...new Set(batch.source_set.map(normalizeRequirementId).filter(text))] : [];
  if (!declared.length) gaps.push('planning_step2_source_set_missing: 批次缺 source_set；来源集合没有正本');
  if (!text(batch.source_index_ref)) {
    gaps.push('planning_step2_source_index_missing: 缺 source_index_ref；来源集合指不回需求正本');
  } else if (!digest(batch.source_index_sha256)) {
    gaps.push('planning_step2_source_index_missing: 缺 source_index_sha256；指不回当前那一版正本');
  } else if (digest(indexSha) && batch.source_index_sha256 !== indexSha) {
    gaps.push('planning_step2_source_index_stale: source_index_sha256 与当前需求正本字节不相等；来源集合对的是旧版正本');
  }
  if (indexRaw !== null) {
    const fromIndex = requirementIdsFromIndex(indexRaw);
    if (!fromIndex.length) gaps.push('planning_step2_source_index_unreadable: 需求正本里解析不出任何需求 id');
    const missingFromSet = fromIndex.filter(id => !declared.includes(id));
    const extraInSet = declared.filter(id => !fromIndex.includes(id));
    if (missingFromSet.length) gaps.push(`planning_step2_source_set_mismatch: 正本有、source_set 缺 ${missingFromSet.join('、')}`);
    if (extraInSet.length) gaps.push(`planning_step2_source_set_mismatch: source_set 有、正本缺 ${extraInSet.join('、')}`);
  }
  const replies = Array.isArray(batch.replies) ? batch.replies : null;
  if (!replies) {
    gaps.push('planning_step2_replies_missing: 批次缺 replies 数组；组级答复不是逐条答复');
    for (const id of declared.slice(0, 3)) gaps.push(`planning_step2_reply_missing: ${id}（来源集合有、replies 里没有逐条答复）`);
    return { ok: false, gaps, answered_version: answered, source_set: declared };
  }
  const byId = new Map();
  const usedRefs = new Map();
  for (const [position, reply] of replies.entries()) {
    const id = normalizeRequirementId(reply?.id);
    if (!text(id)) { gaps.push(`planning_step2_reply_invalid: 第 ${position + 1} 条答复缺 id`); continue; }
    if (byId.has(id)) { gaps.push(`planning_step2_reply_duplicate: ${id} 在 replies 里出现两次`); continue; }
    byId.set(id, reply);
    const answer = typeof reply.answer === 'string' ? reply.answer.trim() : '';
    if (!answer) gaps.push(`planning_step2_reply_missing: ${id} 的答复为空`);
    else if (UNCONFIRMED_ANSWER.test(answer)) gaps.push(`planning_step2_reply_missing: ${id} 仍是「${answer}」；未确认不能当已答`);
    if (!text(reply.version) || reply.version.trim() !== answered) {
      gaps.push(`planning_step2_version_mismatch: ${id} 的 version「${reply.version ?? '缺'}」与 answered_version「${answered ?? '缺'}」不相等`);
    }
    if (!object(display) || reply.display_sha256 !== display.sha256) {
      gaps.push(`planning_step2_display_mismatch: ${id} 的 display_sha256 与展示字节 sha256 不相等；答复对的不是这一版展示`);
    }
    const ref = typeof reply.reply_ref === 'string' ? reply.reply_ref.trim() : '';
    if (!ref) { gaps.push(`planning_step2_reply_ref_invalid: ${id} 缺 reply_ref`); continue; }
    if (!ref.startsWith(PLANNING_REPLY_DIR) || ref.split('/').some(part => !part || part === '.' || part === '..') || ref.includes('\\')) {
      gaps.push(`planning_step2_reply_ref_invalid: ${id} 的 reply_ref 不在 ${PLANNING_REPLY_DIR} 批次目录下：${ref}`);
      continue;
    }
    const batchId = object(display) && text(display.id) ? display.id.trim() : null;
    const name = ref.slice(ref.lastIndexOf('/') + 1);
    if (batchId && !name.includes(batchId)) {
      gaps.push(`planning_step2_reply_ref_invalid: ${id} 的 reply_ref 文件名「${name}」不含批次 id「${batchId}」；自造 42 份散件不算同一批答复`);
    }
    if (usedRefs.has(ref)) gaps.push(`planning_step2_reply_ref_reused: ${id} 与 ${usedRefs.get(ref)} 复用同一 reply_ref：${ref}`);
    else usedRefs.set(ref, id);
    if (!digest(reply.reply_sha256)) {
      gaps.push(`planning_step2_reply_ref_invalid: ${id} 缺 reply_sha256`);
      continue;
    }
    const read = typeof readReply === 'function' ? readReply(ref) : null;
    if (!read || read.readable !== true) {
      gaps.push(`planning_step2_reply_ref_invalid: ${id} 的 reply_ref 不可读（${read?.reason ?? '未取得读取结果'}）：${ref}`);
    } else if (digest(read.sha256) && read.sha256 !== reply.reply_sha256) {
      gaps.push(`planning_step2_reply_sha_mismatch: ${id} 的 reply_sha256 与原件字节不相等：${ref}`);
    }
  }
  for (const id of declared) {
    if (!byId.has(id)) gaps.push(`planning_step2_reply_missing: ${id}（来源集合有、replies 里没有逐条答复）`);
  }
  for (const id of byId.keys()) {
    if (!declared.includes(id)) gaps.push(`planning_step2_reply_unexpected: ${id} 不在 source_set 里`);
  }
  return { ok: gaps.length === 0, gaps, answered_version: answered, source_set: declared };
}

/**
 * The step-3 open gate (R13). It judges only whether the step-2 batch is the
 * same version as the display the planning run is about to research from. A
 * missing/mismatched batch is a refusal: no search and no fetch may run, and the
 * caller records external_calls=0 in its blocked receipt.
 */
export function judgeResearchOpen({ batch = null, currentVersion = null } = {}) {
  const gaps = [];
  const name = 'planning_step3_open_gate';
  if (!object(batch) || batch.schema_version !== PLANNING_REPLY_SCHEMA) {
    gaps.push(`${name}: 第 2 步没有 step2-replies 批次；开工前核不到同版答复，规划期缺门即 blocked`);
    return { ok: false, gaps, answered_version: null };
  }
  const answered = text(batch.answered_version) ? batch.answered_version.trim() : null;
  const displayVersion = object(batch.display) && text(batch.display.version) ? batch.display.version.trim() : null;
  if (!answered) gaps.push(`${name}: 批次缺 answered_version`);
  if (!text(currentVersion)) gaps.push(`${name}: 当前展示版本未取得；没有可比对的同版对象`);
  else if (answered && answered !== String(currentVersion).trim()) {
    gaps.push(`${name}: 第 2 步答复版本 ${answered} 与当前展示 ${String(currentVersion).trim()} 不同版；拒绝开工，外部调用为 0`);
  }
  if (answered && displayVersion && displayVersion !== answered) {
    gaps.push(`${name}: 批次自身展示版本 ${displayVersion} 与答复版本 ${answered} 不相等`);
  }
  const replies = Array.isArray(batch.replies) ? batch.replies : [];
  if (!replies.length) gaps.push(`${name}: 批次没有任何逐条答复；组级答复不能开工`);
  for (const reply of replies) {
    const id = normalizeRequirementId(reply?.id);
    const answer = typeof reply?.answer === 'string' ? reply.answer.trim() : '';
    if (!answer || UNCONFIRMED_ANSWER.test(answer)) gaps.push(`${name}: ${id || '（缺 id）'} 未确认，不能开工`);
    if (answered && reply?.version !== answered) gaps.push(`${name}: ${id || '（缺 id）'} 的答复版本与 answered_version 不同`);
  }
  return { ok: gaps.length === 0, gaps, answered_version: answered };
}
