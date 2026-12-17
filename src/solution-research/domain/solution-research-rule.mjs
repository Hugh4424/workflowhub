// P30 / R30 — 方案调研出口的质量判据（v1）。
//
// 零 import、纯判断：只吃已解析的研究原件文本、两份 JSON 文本、已读字节的 sha256
// 与「这个 ref 能不能打开」的回调；不读文件、不读环境、不写状态。文件读取、哈希与
// 启用日在 `runtime/stage/solution-research-evidence.mjs`，接线在
// `tools/cli/check-stage-steps.mjs` 的 `solutionResearchGateGaps`。
//
// 证明上限（与 Phase 卡一致）：只证明「四节在且每条候选写代价与取舍理由、现状条目
// 带可打开 ref、草图与答复 schema 齐且绑定同一版」，不证明四节内容为真、取舍成立、
// 答复是用户本人所答，也不要求任何检索件（本技能不是搜索技能）。

export const SOLUTION_RESEARCH_SECTIONS = Object.freeze(['现状与依据', '候选与取舍', '具体草图', '用户原答']);
export const SKETCH_DISPLAY_KEYS = Object.freeze(['version', 'question_id', 'question', 'displayed_at', 'items', 'user_visible_summary']);
export const SKETCH_ITEM_KEYS = Object.freeze(['改哪里', '谁发现', '失败接手', '如何验证']);
export const SKETCH_REPLY_KEYS = Object.freeze(['sketch_ref', 'sketch_sha256', 'question_id', 'version', 'reply_text', 'session_or_turn']);
export const READER_HEAD_FIELDS = Object.freeze(['reader_id', 'target_sha256', 'verdict']);
// complex 令牌仅为历史复杂任务研究原件保留只读兼容，新任务只用 normal/small/planning。
export const QUESTION_TEMPLATE_PATTERN = /^题面[：:]\s*(.+?)｜本档[：:]\s*(complex|normal|small|planning)｜第 3 步研究出口$/;
const TRADE_OFF_LIKE = /(?:否决|不选|不采用|放弃|为什么选)/;

const isBlank = value => !String(value ?? '').trim();
const normalizeToken = value => String(value ?? '').replace(/[`*_\s]/g, '').trim();

// decision-log「方案调研与确认」的 `- **标签**：值` 行：读取器与检查器共用同一份
// 解析，别在两处各写一条正则（simplicity-guard：复制到新文件只是搬家）。
export function parseSolutionResearchFields(block) {
  const fields = {};
  for (const line of String(block ?? '').split(/\r?\n/)) {
    const match = /^\s*[-*]\s*\*\*([^*]+)\*\*\s*[：:]\s*(.*)$/.exec(line);
    if (match) fields[match[1].trim()] = match[2].trim();
  }
  return fields;
}

// 字段值里的 ref：优先取反引号内路径，去掉值尾的句读。
export function solutionResearchRefValue(value) {
  const raw = String(value ?? '').trim();
  const fenced = /`([^`]+)`/.exec(raw);
  return (fenced ? fenced[1] : raw).replace(/[；;。].*$/, '').trim();
}

function sectionBodies(text) {
  const out = new Map();
  let current = null;
  let buffer = [];
  const flush = () => { if (current !== null) out.set(current, buffer.join('\n').trim()); };
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) { flush(); current = match[1].trim(); buffer = []; continue; }
    if (current !== null) buffer.push(line);
  }
  flush();
  return out;
}

function bulletItems(body) {
  return String(body ?? '').split(/\r?\n/).map(line => /^\s*[-*]\s+(.*)$/.exec(line)?.[1]?.trim()).filter(Boolean);
}

function candidateItems(body) {
  const lines = String(body ?? '').split(/\r?\n/);
  if (lines.some(line => /^###\s+/.test(line))) {
    const items = [];
    let current = null;
    for (const line of lines) {
      if (/^###\s+/.test(line)) { if (current) items.push(current.join('\n')); current = [line]; }
      else if (current) current.push(line);
    }
    if (current) items.push(current.join('\n'));
    return items.map(item => item.trim()).filter(Boolean);
  }
  return bulletItems(body);
}

const refsIn = text => [...String(text ?? '').matchAll(/`([^`]+)`/g)].map(match => match[1].trim()).filter(Boolean);

// 研究原件四节 + 候选条目的最低检查。
function researchGaps(researchText, refReadable) {
  const gaps = [];
  const sections = sectionBodies(researchText);
  for (const name of SOLUTION_RESEARCH_SECTIONS) {
    if (!sections.has(name) || isBlank(sections.get(name))) gaps.push(`研究原件缺「${name}」节或该节为空`);
  }
  if (sections.has('现状与依据') && !isBlank(sections.get('现状与依据'))) {
    const items = bulletItems(sections.get('现状与依据'));
    if (!items.length) gaps.push('研究原件「现状与依据」没有条目，每条依据要带可打开的 ref');
    for (const item of items) {
      const refs = refsIn(item);
      if (!refs.length) gaps.push(`研究原件「现状与依据」的条目没有可打开的 ref：${item.slice(0, 80)}`);
      else if (!refs.some(ref => refReadable(ref))) gaps.push(`研究原件「现状与依据」的 ref 打不开：${refs.join('、')}`);
    }
  }
  if (sections.has('候选与取舍') && !isBlank(sections.get('候选与取舍'))) {
    const items = candidateItems(sections.get('候选与取舍'));
    if (items.length < 2) gaps.push(`研究原件「候选与取舍」只有 ${items.length} 条候选；至少两条方向不同的做法，各写代价与取舍理由`);
    for (const item of items) {
      if (!item.includes('代价')) gaps.push(`研究原件「候选与取舍」的条目没有写代价：${item.replace(/\s+/g, ' ').slice(0, 80)}`);
      if (!TRADE_OFF_LIKE.test(item)) gaps.push(`研究原件「候选与取舍」的条目没有写取舍理由（否决或不选的理由）：${item.replace(/\s+/g, ' ').slice(0, 80)}`);
    }
  }
  return gaps;
}

function objectGaps(value, keys, label) {
  const gaps = [];
  for (const key of keys) {
    if (isBlank(value?.[key])) gaps.push(`${label}缺「${key}」`);
  }
  return gaps;
}

function sketchGaps(display) {
  if (!display || typeof display !== 'object' || Array.isArray(display)) return ['「草图展示」不是可解析的 JSON 对象'];
  const gaps = objectGaps(display, SKETCH_DISPLAY_KEYS, '草图展示');
  if (display.items !== undefined && (typeof display.items !== 'object' || display.items === null || Array.isArray(display.items))) {
    gaps.push('草图展示 items 不是对象；四项键为改哪里／谁发现／失败接手／如何验证');
  } else if (display.items && typeof display.items === 'object') {
    gaps.push(...objectGaps(display.items, SKETCH_ITEM_KEYS, '草图展示 items'));
  }
  return gaps;
}

function replyGaps(reply, { display, fields, displaySha256 }) {
  if (!reply || typeof reply !== 'object' || Array.isArray(reply)) return ['「用户原答」不是可解析的 JSON 对象'];
  const gaps = objectGaps(reply, SKETCH_REPLY_KEYS, '答复');
  if (!isBlank(reply.sketch_sha256) && normalizeToken(reply.sketch_sha256) !== normalizeToken(displaySha256)) {
    gaps.push('答复 sketch_sha256 与展示文件字节不符');
  }
  // 与读取器提取的原路径比较。路径内的下划线和空格属于文件名。
  if (!isBlank(reply.sketch_ref) && reply.sketch_ref !== solutionResearchRefValue(fields?.['草图展示'])) {
    gaps.push(`答复 sketch_ref（${reply.sketch_ref}）与「草图展示」（${fields?.['草图展示'] ?? '缺'}）不是同一路径`);
  }
  if (!isBlank(reply.version) && normalizeToken(reply.version) !== normalizeToken(fields?.['当稿版本'])) {
    gaps.push(`答复 version（${reply.version}）与当稿版本（${fields?.['当稿版本'] ?? '缺'}）不符`);
  }
  if (!isBlank(display?.version) && !isBlank(reply.version)
      && String(display.version).trim() !== String(reply.version).trim()) {
    gaps.push(`草图展示 version（${display.version}）与答复 version（${reply.version}）不符`);
  }
  if (!isBlank(reply.question_id) && display && typeof display === 'object' && !isBlank(display.question_id)
      && String(reply.question_id).trim() !== String(display.question_id).trim()) {
    gaps.push(`答复 question_id（${reply.question_id}）与展示文件（${display.question_id}）不等`);
  }
  return gaps;
}

function readerHeadFields(text) {
  const fields = {};
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (/^##\s+/.test(line)) break;
    const match = /^\s*(?:[-*]\s*)?([a-z][a-z0-9_]*)\s*[:：]\s*(.+?)\s*$/.exec(line);
    if (match && !(match[1] in fields)) fields[match[1]] = match[2].trim();
  }
  return fields;
}

function readerGaps(fields, readerText, researchSha256) {
  if (isBlank(fields?.['独立读者'])) {
    return ['方案调研出口缺「独立读者」字段：读者结论要落盘，并绑定它判过的那份字节'];
  }
  if (typeof readerText !== 'string') return ['独立读者结论不可读：读不到「独立读者」指向的文件'];
  const head = readerHeadFields(readerText);
  const gaps = [];
  for (const key of READER_HEAD_FIELDS) {
    if (isBlank(head[key])) gaps.push(`独立读者结论缺头字段「${key}」`);
  }
  if (!isBlank(head.target_sha256) && researchSha256
      && normalizeToken(head.target_sha256) !== normalizeToken(researchSha256)) {
    gaps.push(`独立读者结论的 target_sha256（${head.target_sha256}）与研究原件字节不符`);
  }
  if (!isBlank(head.verdict) && normalizeToken(head.verdict) !== 'pass') {
    gaps.push(`独立读者的 verdict 是「${head.verdict}」，不是 pass；needs_revision 或 reject 都不得当认可`);
  }
  return gaps;
}

function questionGaps(value, level) {
  if (isBlank(value)) return ['「题面」空缺：题面要用统一模板写，不能只复述原话'];
  const match = QUESTION_TEMPLATE_PATTERN.exec(String(value).trim());
  if (!match) return ['题面不合模板：题面：<业务题>｜本档：<normal|small|planning>｜第 3 步研究出口（complex 仅限历史原件）'];
  if (!level) return ['题面档位无法判定：decision-log.md#级别与路线没有唯一的用户选择'];
  if (match[2] !== level) {
    return [`题面模板的档位令牌「${match[2]}」与级别与路线的真实选择「${level}」不符；三条路线不能各写一句题面`];
  }
  return [];
}

// 主出口。input 形状：
//   researchText / displayText / replyText  已读字节的 UTF-8 文本（读不到传 null）
//   fields                                   decision-log「方案调研与确认」的标签值
//   displaySha256                            草图展示文件的真实 sha256
//   refReadable(ref) => boolean              该 ref 能否在任务根／材料根内打开
// T003 只判四节、候选条目、草图 schema、答复 schema 与绑定；T004 在同一函数末尾
// 追加独立读者与题面模板。
export function evaluateSolutionResearchQuality({
  researchText = null, displayText = null, replyText = null,
  readerText = null, fields = {}, displaySha256 = null, researchSha256 = null,
  level = null, refReadable = () => false,
} = {}) {
  const gaps = [];
  if (typeof researchText === 'string') {
    gaps.push(...researchGaps(researchText, refReadable));
  } else {
    gaps.push('研究原件不可读：判不了四节与候选条目');
  }
  const parse = text => {
    if (typeof text !== 'string') return null;
    try { return JSON.parse(text); } catch { return undefined; }
  };
  const display = parse(displayText);
  const reply = parse(replyText);
  gaps.push(...sketchGaps(display === undefined ? null : display));
  gaps.push(...replyGaps(reply === undefined ? null : reply, { display: display === undefined ? null : display, fields, displaySha256 }));
  // 答复原文要逐字出现在研究原件的「用户原答」节：三份文件彼此对上，才算同一稿。
  if (typeof researchText === 'string' && reply && typeof reply === 'object' && !isBlank(reply.reply_text)) {
    const answerSection = sectionBodies(researchText).get('用户原答') ?? '';
    if (!answerSection.includes(String(reply.reply_text))) {
      gaps.push('研究原件「用户原答」节没有逐字出现答复的 reply_text：研究原件、答复与草图不是同一稿');
    }
  }
  gaps.push(...readerGaps(fields, readerText, researchSha256));
  gaps.push(...questionGaps(fields?.['题面'], level));
  return gaps;
}
