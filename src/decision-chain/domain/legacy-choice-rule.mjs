// 旧改记录的唯一纯判据（零 import、零 IO、只吃字符串与 64 位十六进制 sha 值）。
//
// 判据正文在 workflows/make-decision/SKILL.md 的 #legacy-choice-gate ①影响清单、
// ②题面五件、③待答写入边界；本文件不复制正文，只把这三条翻成具名缺口，好让
// check-stage-steps.mjs 的 legacy_choice 比较器在规划第 3/4 步给出可判读数。
//
// 判什么：清单在不在、九列与连续编号、题面五件齐不齐、「清单 ref + sha256」与
// 清单当前字节绑没绑上、未答有没有偷写范围。
// 不判什么：清单内容是否真实、答复是否用户本人、零信号任务是不是漏做旧改
// （那三条是覆盖上限，判者在 workflows/make-decision/SKILL.md#legacy-choice-gate ⑦）。
const QUESTION_SENTENCE = '本题是旧功能改造吗';
const QUESTION_LABELS = Object.freeze(['已证条目', '两路代价', '未知与 owner', '推荐与理由', '不答后果']);
const LIST_ROW = /^L-\d{2}$/;
const SHA_VALUE = /sha256\s*[=:：]\s*`?([A-Fa-f0-9]{64})`?/;
const LIST_REF = /清单\s*ref\s*[=:：]\s*`?([^`\s]+)/;
const ANSWER_LINE = /^\s*(?:[-*]\s*)?(?:\*\*)?(?:用户答复|答复|用户选择)(?:\*\*)?\s*[：:]/;

export const LEGACY_CHOICE_GAPS = Object.freeze({
  list_missing: 'LEGACY_CHOICE_LIST_MISSING',
  list_shape: 'LEGACY_CHOICE_LIST_SHAPE',
  sha_mismatch: 'LEGACY_CHOICE_SHA_MISMATCH',
  question_incomplete: 'LEGACY_CHOICE_QUESTION_INCOMPLETE',
  answer_missing: 'LEGACY_CHOICE_ANSWER_MISSING',
  scope_without_answer: 'LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER',
  declared_no_record: 'LEGACY_CHOICE_DECLARED_NO_RECORD',
  unknown_step: 'LEGACY_CHOICE_UNKNOWN_STEP',
});
const GAP = LEGACY_CHOICE_GAPS;

const lines = text => String(text ?? '').split(/\r?\n/);
const headingOf = line => /^(#{1,6})\s+(.+?)\s*$/.exec(line);
const cellsOf = line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
const isTable = line => line.trim().startsWith('|');
const has = (text, needle) => String(text ?? '').includes(needle);
const normalize = text => String(text ?? '').replace(/[*`]/g, '');
const shaValue = text => SHA_VALUE.exec(String(text ?? ''))?.[1]?.toLowerCase() ?? null;

// ①影响清单：一行一条 L-NN，九列固定顺序，编号从 L-01 连续。
// 写到「见某节」的一行占位不算清单：它没有 L-NN 行，只能报 MISSING。
export function impactListGaps(text) {
  const rows = lines(text).filter(line => isTable(line) && LIST_ROW.test(cellsOf(line)[0] ?? ''));
  if (!rows.length) return [`${GAP.list_missing}：清单里没有 L-NN 编号行；九列正文没有落点`];
  const gaps = [];
  rows.forEach((line, index) => {
    const row = cellsOf(line);
    const id = row[0];
    if (row.length !== 9) {
      gaps.push(`${GAP.list_shape}：${id} 有 ${row.length} 列，九列顺序为 编号｜功能与入口｜调用方五格｜读写边｜违反规则｜两路代价｜授权需求｜未知与 owner｜证据`);
    } else if (row.some(cell => !cell)) {
      gaps.push(`${GAP.list_shape}：${id} 有空列；未知也要写「未知＋owner」，不空格`);
    }
    const expected = `L-${String(index + 1).padStart(2, '0')}`;
    if (id !== expected) gaps.push(`${GAP.list_shape}：编号从 L-01 连续，第 ${index + 1} 条是 ${id}，应为 ${expected}`);
  });
  return gaps;
}

// 题面带的「清单 ref + sha256=<64hex>」；两者由调用方各自比对，不在这里读文件。
export function legacyQuestionBinding(questionBlock) {
  const block = String(questionBlock ?? '');
  return { ref: LIST_REF.exec(block)?.[1] ?? null, sha256: shaValue(block) };
}

// ②题面五件 ＋ 题面句 ＋ 清单 sha 绑定。
// 五件不只看标签在场：标签后面必须有非空内容（只写「已证条目：」等于没写）。
function questionItem(block, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`^(?:[-+*]\\s*)?${escaped}\\s*[：:]\\s*(.*)$`);
  for (const line of String(block ?? '').split(/\r?\n/)) {
    const match = pattern.exec(normalize(line).trim());
    if (match) return match[1].trim();
  }
  return null;
}
export function legacyQuestionGaps({ questionBlock, listSha256 } = {}) {
  const block = String(questionBlock ?? '');
  if (!block.trim()) return [`${GAP.question_incomplete}：decision-log.md 里没有旧改题面块`];
  const gaps = [];
  if (!has(block, QUESTION_SENTENCE)) gaps.push(`${GAP.question_incomplete}：题面缺「${QUESTION_SENTENCE}」这一问句`);
  for (const label of QUESTION_LABELS) {
    const value = questionItem(block, label);
    if (value === null) gaps.push(`${GAP.question_incomplete}：题面缺「${label}」`);
    else if (!value) gaps.push(`${GAP.question_incomplete}：「${label}」只有标签没有内容`);
  }
  const binding = legacyQuestionBinding(block);
  if (!binding.ref) gaps.push(`${GAP.question_incomplete}：题面缺清单 ref`);
  if (!binding.sha256) {
    gaps.push(`${GAP.sha_mismatch}：题面没绑清单 sha256；原答与题面要同一组绑定`);
  } else if (!/^[a-f0-9]{64}$/.test(String(listSha256 ?? ''))) {
    gaps.push(`${GAP.list_missing}：清单当前字节算不出 sha256，题面的绑定无从比对`);
  } else if (binding.sha256 !== String(listSha256).toLowerCase()) {
    gaps.push(`${GAP.sha_mismatch}：题面 sha256=${binding.sha256} 与清单当前字节 ${String(listSha256).toLowerCase()} 不等`);
  }
  return gaps;
}

// ③待答写入边界：原答可读且与清单同版；未答却写了「受影响范围」单独一条缺口。
export function legacyAnswerGaps({ answerBlock, listSha256, scopeWritten } = {}) {
  const block = String(answerBlock ?? '');
  if (!block.trim()) {
    return [scopeWritten === true
      ? `${GAP.scope_without_answer}：未答却已写「受影响范围」；未答不产生已选范围，下游不得据未答写范围`
      : `${GAP.answer_missing}：第 4 步要消费原答，decision-log.md 里没有用户答复`];
  }
  const bound = shaValue(block);
  if (!bound) return [`${GAP.sha_mismatch}：原答没带清单 sha256，无法证明与题面同版`];
  if (!/^[a-f0-9]{64}$/.test(String(listSha256 ?? ''))) return [`${GAP.list_missing}：清单当前字节算不出 sha256，原答的绑定无从比对`];
  if (bound !== String(listSha256).toLowerCase()) {
    return [`${GAP.sha_mismatch}：原答 sha256=${bound} 与清单当前字节 ${String(listSha256).toLowerCase()} 不等`];
  }
  return [];
}

// 第 3/4 步的 slug 归属：四档的步骤名不同（复杂/普通/小改动 vs 规划），
// 所以按「出题面 / 消费面」两组认 slug，而不是只认规划档的两个名字；
// 两组都不匹配才是不认识的步骤（不静默通过）。
const QUESTION_FACE = Object.freeze(['research', 'research-and-diverge']);
const ANSWER_FACE = Object.freeze(['outline-revision', 'outline-revision-check', 'module-convergence', 'convergence']);
export function legacyChoiceFace(stepSlug) {
  const slug = typeof stepSlug === 'string' ? stepSlug.trim() : '';
  if (QUESTION_FACE.includes(slug)) return 'question';
  if (ANSWER_FACE.includes(slug)) return 'answer';
  return null;
}

// 从 decision-log 的已读字节里取出四个判据字段。没有题面句、没有清单 ref+sha 行时
// 题面块为空；原答只在题面所在那一节里找，避免把「级别与路线」的档位答复当旧改原答。
export function legacyChoiceFields(text) {
  const all = lines(text);
  const paragraphOf = at => {
    let start = at, end = at;
    while (start > 0 && all[start - 1].trim()) start -= 1;
    while (end < all.length - 1 && all[end + 1].trim()) end += 1;
    return { start, end };
  };
  // 题面块：含题面句，或含「清单 ref」＋「sha256=<64hex>」的连续段落。
  // 段落以空行为界，最多向上/向下各扩一行（判据原文的提取规则）。
  let questionAt = -1, paragraph = null;
  for (let index = 0; index < all.length; index += 1) {
    if (!has(all[index], QUESTION_SENTENCE) && !LIST_REF.test(all[index])) continue;
    const span = paragraphOf(index);
    const block = all.slice(span.start, span.end + 1).join('\n');
    if (has(block, QUESTION_SENTENCE) || (LIST_REF.test(block) && SHA_VALUE.test(block))) {
      questionAt = index;
      paragraph = { start: Math.max(0, span.start - 1), end: Math.min(all.length - 1, span.end + 1) };
      break;
    }
  }
  let questionBlock = null;
  let answerBlock = null;
  if (questionAt >= 0) {
    questionBlock = all.slice(paragraph.start, paragraph.end + 1).join('\n');
    // 原答与题面同一节：从题面所在标题起，到下一个同级或更高级标题止。
    let sectionStart = 0, sectionEnd = all.length, sectionLevel = 7;
    for (let index = questionAt; index >= 0; index -= 1) {
      const heading = headingOf(all[index]);
      if (!heading) continue;
      sectionStart = index; sectionLevel = heading[1].length;
      break;
    }
    for (let index = sectionStart + 1; index < all.length; index += 1) {
      const heading = headingOf(all[index]);
      if (heading && heading[1].length <= sectionLevel) { sectionEnd = index; break; }
    }
    const answerAt = all.findIndex((line, index) => index > questionAt && index < sectionEnd && ANSWER_LINE.test(line));
    if (answerAt >= 0) {
      let end = answerAt;
      while (end < all.length - 1 && all[end + 1].trim() && !headingOf(all[end + 1])) end += 1;
      answerBlock = all.slice(answerAt, end + 1).join('\n');
    }
  }
  // scopeWritten 只认 decision-log 里标题含「受影响范围」且正文非空的一节（覆盖上限 10）。
  let scopeWritten = false;
  for (let index = 0; index < all.length; index += 1) {
    const heading = headingOf(all[index]);
    if (!heading || !has(heading[2], '受影响范围')) continue;
    const body = [];
    for (let next = index + 1; next < all.length; next += 1) {
      const inner = headingOf(all[next]);
      if (inner && inner[1].length <= heading[1].length) break;
      body.push(all[next]);
    }
    if (body.join('\n').trim()) scopeWritten = true;
  }
  const declaresLegacy = all.some(line => /任务类型|任务性质/.test(line) && has(line, '旧功能改造'));
  const hasShaRefSignal = all.some(line => /L-\d{2}/.test(line) && SHA_VALUE.test(line));
  return {
    questionBlock,
    answerBlock,
    scopeWritten,
    declaresLegacy,
    hasQuestionSignal: questionBlock !== null && has(questionBlock, QUESTION_SENTENCE),
    hasShaRefSignal,
  };
}
