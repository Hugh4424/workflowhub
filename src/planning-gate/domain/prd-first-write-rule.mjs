/**
 * Pure judgment for the planning route's step-5 first write (R15).
 *
 * Zero imports: no IO, no environment, no paths. The adapter
 * `runtime/stage/planning-evidence.mjs` reads the evidence-area map, the display
 * receipt, the decision log, the confirmation original and the target bytes, and
 * passes them in. `stage-runtime` calls the same judgment from both `artifact`
 * branches before `writeAtomic`, so one decision guards both save entries.
 *
 * A first write is allowed only when all of these hold:
 *   · `decision-log.md#方案调研与确认` says 结论=认可当稿 and its material_refs carry
 *     the map, the display receipt, the step-2 batch and the breakdown recompute,
 *     all readable;
 *   · the map is exactly three columns (任务｜一句话目的｜task 文件) and its own
 *     sha256 matches the canonical bytes of those rows;
 *   · the display receipt hashes the same map bytes (display.sha256 === map.sha256)
 *     and was displayed by a named host with a parseable time and version;
 *   · the confirmation original is the newest `approve-outline` original, not
 *     older than the display, and its reply quotes the display id and the map
 *     version [and, when checking a real write, the target map table equals it
 *     row by row].
 */

export const PRD_MAP_SCHEMA = 'prd-map.v1';
export const PRD_MAP_COLUMNS = Object.freeze(['任务', '一句话目的', 'task 文件']);
export const PRD_MAP_DIR = 'quality/evidence/decision-log-refs/talk/';
export const DENIED = 'PLANNING-FIRST-WRITE-DENIED';

const text = value => typeof value === 'string' && value.trim() !== '';
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const REJECTION = /(?:否决|不(?:同意|接受|认可)|拒绝|不要(?:这|该)版|改用第|待答|未答)/;

export function canonicalMapText(rows) {
  const lines = [PRD_MAP_COLUMNS.join('｜')];
  for (const row of rows) lines.push([row.task, row.purpose, row.file].join('｜'));
  return `${lines.join('\n')}\n`;
}

// The map table is read back from a written PRD skeleton: the header must name
// the same three columns in the same order, and the data rows are compared cell by
// cell after trimming. A different table elsewhere in the file never counts.
export function mapRowsFromMarkdown(markdown) {
  const lines = String(markdown ?? '').split(/\r?\n/);
  for (let index = 0; index + 1 < lines.length; index += 1) {
    if (!/^\s*\|/.test(lines[index]) || !/^\s*\|?\s*:?-{2,}/.test(lines[index + 1].trim())) continue;
    const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
    const header = cells(lines[index]);
    if (header.length !== PRD_MAP_COLUMNS.length
        || header.some((cell, column) => cell !== PRD_MAP_COLUMNS[column])) continue;
    const rows = [];
    for (let cursor = index + 2; cursor < lines.length && /^\s*\|/.test(lines[cursor]); cursor += 1) {
      const row = cells(lines[cursor]);
      if (row.length !== PRD_MAP_COLUMNS.length) return { rows: null, reason: `地图表第 ${cursor + 1} 行不是三列` };
      rows.push({ task: row[0], purpose: row[1], file: row[2] });
    }
    return { rows, reason: null };
  }
  return { rows: null, reason: `目标字节里没有表头恰为「${PRD_MAP_COLUMNS.join('｜')}」的地图表` };
}

// `decision-log.md#方案调研与确认` is the same accepted current draft the research
// exit already owns; this rule only reads its conclusion and its four refs.
export function decisionApprovalGaps(decisionText) {
  const gaps = [];
  const lines = String(decisionText ?? '').split(/\r?\n/);
  let start = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (/^##\s+.*方案调研与确认/.test(lines[index])) { start = index; break; }
  }
  if (start < 0) {
    gaps.push('decision-log.md 没有「方案调研与确认」一节；没有同版认可就没有首写资格');
    return gaps;
  }
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) { end = index; break; }
  }
  const block = lines.slice(start + 1, end).join('\n');
  const conclusion = /结论\s*[：:]\s*([^\n]+)/.exec(block)?.[1]?.trim() ?? '';
  if (!/认可当稿/.test(conclusion)) gaps.push(`方案调研与确认的结论不是「认可当稿」（实际「${conclusion || '缺'}」）`);
  else if (REJECTION.test(conclusion)) gaps.push(`方案调研与确认的结论含否决／待答字样：「${conclusion}」`);
  return gaps;
}

function materialRefsOf(confirmation) {
  return Array.isArray(confirmation?.material_refs)
    ? confirmation.material_refs.filter(ref => typeof ref === 'string' && ref.trim())
    : [];
}

/**
 * @param {object} input
 * @param {object|null} input.map              parsed prd-map.v1 batch
 * @param {string|null} input.mapSha           sha256 of the map file bytes (adapter read)
 * @param {object|null} input.display          the display receipt the map binds
 * @param {string|null} input.decisionText     decision-log bytes
 * @param {object[]} input.confirmations       [{ref, value}] approve-outline originals, newest last
 * @param {{map,dipslay,step2,recompute}} input.refs  the four material refs the confirmation must carry
 * @param {string|null} input.targetText       bytes about to be written (or current skeleton)
 * @param {string|null} input.targetName       the artifact name being written
 */
export function judgePrdFirstWrite({ map = null, canonicalSha = null, display = null, decisionText = null,
  confirmations = [], refs = {}, targetText = null, targetName = 'prd.md' } = {}) {
  const gaps = [];
  if (!object(map)) {
    gaps.push(`${DENIED}: 证据区没有 prd-map.v1 批次；把三列地图直接写进工作树 ${targetName} 不算已展示`);
    return { ok: false, gaps };
  }
  if (map.schema_version !== PRD_MAP_SCHEMA) gaps.push(`${DENIED}: 地图 schema_version 不是 ${PRD_MAP_SCHEMA}`);
  const rows = Array.isArray(map.rows) ? map.rows : null;
  if (!rows || !rows.length) gaps.push(`${DENIED}: 地图 rows 为空`);
  else {
    for (const [index, row] of rows.entries()) {
      const keys = object(row) ? Object.keys(row).sort() : [];
      const expected = ['file', 'purpose', 'task'];
      if (!object(row) || keys.length !== expected.length || keys.some((key, at) => key !== expected[at]) || !text(row.task) || !text(row.purpose) || !text(row.file)) {
        gaps.push(`${DENIED}: 地图第 ${index + 1} 行不是恰三列（任务｜一句话目的｜task 文件）：${JSON.stringify(row)}`);
      }
    }
    // The adapter recomputes the canonical bytes of these rows and passes that sha
    // in `canonicalSha`; an edited map no longer matches what was displayed.
    if (!digest(map.map_sha256)) gaps.push(`${DENIED}: 地图缺 map_sha256（三列行的规范字节）`);
    else if (digest(canonicalSha) && map.map_sha256 !== canonicalSha) {
      gaps.push(`${DENIED}: 地图 map_sha256 与三列行规范字节不相等；地图被改过，展示与地图不再是同一版`);
    }
  }
  if (!object(display)) gaps.push(`${DENIED}: 地图没有 display 展示回执；未展示不得首写`);
  else {
    if (!text(display.id)) gaps.push(`${DENIED}: display 缺批次 id`);
    if (!digest(display.sha256)) gaps.push(`${DENIED}: display.sha256 不是 64 位十六进制`);
    if (!Number.isFinite(Date.parse(display.displayed_at ?? ''))) gaps.push(`${DENIED}: display.displayed_at 不是可解析时间`);
    if (!text(display.host)) gaps.push(`${DENIED}: display 缺主持人`);
    if (!text(display.version)) gaps.push(`${DENIED}: display 缺版本`);
    if (digest(display.sha256) && digest(map.sha256) && display.sha256 !== map.sha256) {
      gaps.push(`${DENIED}: display.sha256 与 map.sha256 不相等；确认指向的是另一版展示`);
    }
  }
  if (!digest(map.sha256)) gaps.push(`${DENIED}: 地图缺 sha256；展示与确认无法绑定同一版`);
  const required = [
    ['地图', refs.map], ['展示回执', refs.display], ['第 2 步批次', refs.step2], ['第 4 步复算', refs.recompute],
  ];
  for (const [label, entry] of required) {
    if (!entry || !text(entry.ref)) gaps.push(`${DENIED}: 确认缺${label} ref（material_refs 必须含地图／展示回执／第 2 步批次／第 4 步复算四件）`);
    else if (entry.readable !== true) gaps.push(`${DENIED}: ${label} ref 不可读：${entry.ref}（${entry.reason ?? '未取得读取结果'}）`);
  }
  if (decisionText === null || typeof decisionText !== 'string') gaps.push(`${DENIED}: 读不到 decision-log.md；没有同版认可`);
  else for (const gap of decisionApprovalGaps(decisionText)) gaps.push(`${DENIED}: ${gap}`);
  const approvalRefs = refs.approvalRefs instanceof Set ? refs.approvalRefs : null;
  for (const [label, entry] of required) {
    if (approvalRefs && entry?.ref && !approvalRefs.has(entry.ref)) {
      gaps.push(`${DENIED}: 确认原件的 material_refs 没有${label}：${entry.ref}`);
    }
  }
  const newest = [...(Array.isArray(confirmations) ? confirmations : [])]
    .filter(item => object(item?.value))
    .sort((left, right) => String(left.value.created_at ?? '').localeCompare(String(right.value.created_at ?? '')) || String(left.ref).localeCompare(String(right.ref)))
    .at(-1);
  if (!newest) gaps.push(`${DENIED}: 没有 approve-outline 确认原件；确认前不得首写 ${targetName}`);
  else {
    const created = Date.parse(newest.value.created_at ?? '');
    const displayed = object(display) ? Date.parse(display.displayed_at ?? '') : NaN;
    if (!Number.isFinite(created)) gaps.push(`${DENIED}: 确认原件缺可解析的 created_at：${newest.ref}`);
    else if (Number.isFinite(displayed) && created < displayed) {
      gaps.push(`${DENIED}: 最新确认 ${newest.value.created_at} 早于本次展示 ${display.displayed_at}；旧确认不能授权新地图`);
    }
    const reply = typeof newest.value.reply === 'string' ? newest.value.reply : '';
    if (object(display) && text(display.id) && !reply.includes(display.id)) {
      gaps.push(`${DENIED}: 确认答复没有引用本次展示 id「${display.id}」；答的是另一版`);
    }
    if (text(map.version) && !reply.includes(String(map.version))) {
      gaps.push(`${DENIED}: 确认答复没有引用地图版本「${map.version}」`);
    }
  }
  if (targetText !== null && typeof targetText === 'string' && rows) {
    if (targetName === 'prd.md') {
      // The PRD skeleton's own map table must be the displayed map, row by row.
      const readback = mapRowsFromMarkdown(targetText);
      if (!readback.rows) gaps.push(`${DENIED}: ${readback.reason}`);
      else if (JSON.stringify(readback.rows) !== JSON.stringify(rows)) {
        gaps.push(`${DENIED}: ${targetName} 的地图表与证据区地图不是逐行相等；先写骨架必须与已确认展品一致`);
      }
    } else if (!rows.some(row => row.file === targetName)) {
      // A named task file may only be created for a row the confirmed map already lists.
      gaps.push(`${DENIED}: ${targetName} 不在证据区地图的 task 文件列；先写只能落地图里已确认的命名任务文件`);
    }
  }
  return { ok: gaps.length === 0, gaps };
}
