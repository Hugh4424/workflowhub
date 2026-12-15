// P29 — 需求发现闸的内容判据（纯判断，零 import）。
//
// 读者：`runtime/stage/requirements-gate-evidence.mjs`（唯一读取器）与
// `tools/cli/check-stage-steps.mjs` 的 `requirementsDiscoveryGateGaps`。
// 本文件只接已解析的字符串／对象，输出具名缺口；不做 IO、不读环境、不发异常。
//
// 八个动作各自的机器判据（动作 1–6 在 judgeGateActions；动作 7 在
// judgeDenominatorIdentity；动作 8 在 judgeCoverageReport）；S1–S8 的结论词
// 与命中停点同文件。缺口形状固定 `{ action, code, detail }`，格式化由调用方做。

export const SOURCE_CLASSES = Object.freeze([
  '全部用户原话', '两份复盘报告', 'PRD', '任务卡', '旧决策与确认件',
  '前置任务交付', '代码与规范', '知识图', '外部调研', '上一轮根因账',
]);

export const COVERAGE_KEYS = Object.freeze([
  '规划缺口 1', '规划缺口 2', '规划缺口 3', '规划缺口 4', '规划缺口 5', '规划缺口 6', '规划缺口 7', '规划缺口 8',
  '交付质量 A', '交付质量 B', '交付质量 C', '交付质量 D', '交付质量 E', '交付质量 F', '交付质量 G', '交付质量 H',
  'L28',
]);



export const PLACEHOLDERS = Object.freeze(['无', '待定', '同上', '见上', '略', '暂无', '待补', 'n/a', '-', '—', 'tbd', 'todo']);
const EMPTY = new Set(PLACEHOLDERS.map(item => item.toLowerCase()));

const gap = (action, code, detail) => ({ action, code, detail });
const actionGap = (action, detail) => gap(action, null, detail);
const codeGap = (code, detail) => gap(null, code, detail);

const text = value => String(value ?? '');
const lines = value => text(value).split(/\r?\n/);
const trimmed = value => text(value).trim();
const isPlaceholder = value => {
  const clean = trimmed(value).replace(/[`*_「」"'（）()。；;，,：:]/g, '').toLowerCase();
  return !clean || EMPTY.has(clean);
};
// 证据格里的可打开路径：反引号 token 或带扩展名的路径；有路径形状时至少一条
// 必须存在于当次任务根（model.readablePaths），否则「可打开证据」只是字符。
function evidencePathTokens(value) {
  const text = String(value ?? '');
  const tokens = [...text.matchAll(/`([^`]+)`/g)].map(match => match[1].trim())
    .concat([...text.matchAll(/(?:^|[\s（(])([\w./-]+\.(?:md|json|jsonl|txt|yaml|yml))(?:[\s，,；;）)]|$)/g)].map(match => match[1].trim()));
  return [...new Set(tokens.filter(token => token && !token.includes(' ')))];
}
function evidenceOpenable(value, model) {
  const tokens = evidencePathTokens(value);
  if (!tokens.length) return true; // 非路径形状的引用（如报告行号）不在此层判
  const paths = Array.isArray(model?.readablePaths) ? model.readablePaths : [];
  if (!paths.length) return true; // 读取器没给路径集合时只判形状，不冒充已打开
  return tokens.some(token => paths.some(path => path === token || path.endsWith(token.replace(/^\.\//, ''))));
}
const headingLevel = line => {
  const match = /^(#{1,6})\s+/.exec(line);
  return match ? match[1].length : 0;
};
const headingTitle = line => line.replace(/^#{1,6}\s*/, '').trim();
const stripBold = value => trimmed(value).replace(/\*\*/g, '').trim();
const cells = line => line.split('|').slice(1, -1).map(cell => cell.trim());

// 按标题找到节正文：匹配标题文字，止于同级或更高级标题。
export function sectionBody(source, matcher) {
  const all = lines(source);
  for (let index = 0; index < all.length; index += 1) {
    const level = headingLevel(all[index]);
    if (!level) continue;
    const title = headingTitle(all[index]);
    if (!matcher(title)) continue;
    const body = [];
    for (let next = index + 1; next < all.length; next += 1) {
      const nextLevel = headingLevel(all[next]);
      if (nextLevel && nextLevel <= level) break;
      body.push(all[next]);
    }
    return body.join('\n').trim();
  }
  return null;
}

const normalizeNo = value => /^(?:no|false|否)$/i.test(trimmed(value).replace(/[`*。；;]/g, ''));
const normalizeVersion = value => trimmed(value).replace(/[`*_\s]/g, '');

// 档位只认「用户选择」行；读不到就按复杂档判（不因缺节放宽）。
// 小改动档只裁掉固定 17 行表与 13 条 C 约束双向账，其余动作照旧。
export function levelFromSection(section) {
  const match = /^\s*-?\s*(?:\*\*)?(?:用户选择|真实用户选择|用户已确认级别|确认级别)(?:\*\*)?\s*[:：]\s*(轻档|小改动|单点小改动|普通|复杂|规划|small|normal|complex|planning)/m.exec(text(section));
  const word = match?.[1] ?? '';
  if (/^(?:轻档|小改动|单点小改动|small)$/.test(word)) return 'small';
  if (/^(?:普通|normal)$/.test(word)) return 'normal';
  if (/^(?:规划|planning)$/.test(word)) return 'planning';
  if (/^(?:复杂|complex)$/.test(word)) return 'complex';
  return null;
}

// 三数：全局分母 N、本包切片 M、引用或不承接 K。先读显式标签，再读当前正文的
// 「<N> 条源意图（<M> 主承接 / <K> 引用前置 / …）」句式。
export function declaredCounts(source) {
  const find = labels => {
    for (const label of labels) {
      const pattern = new RegExp(`^\\s*[-*]?\\s*(?:\\*\\*)?${label}(?:\\*\\*)?\\s*[:：]\\s*(?:\\*\\*)?(\\d+)`);
      for (const line of lines(source)) {
        const match = pattern.exec(line);
        if (match) return Number(match[1]);
      }
    }
    return null;
  };
  let denominator = find(['全局分母', '独立分母条数', '分母条数']);
  let slice = find(['本包切片', '本包需求', '本包承接']);
  let cited = find(['引用或不承接', '引用前置', '不承接']);
  const sentence = /(\d+)\s*条源意图/.exec(text(source));
  if (denominator === null && sentence) denominator = Number(sentence[1]);
  const primary = /(\d+)\s*主承接/.exec(text(source));
  if (slice === null && primary) slice = Number(primary[1]);
  const reference = /(\d+)\s*引用前置/.exec(text(source));
  if (cited === null && reference) cited = Number(reference[1]);
  return { denominator, slice, cited };
}

// C-01–C-13 这类范围必须展开成 13 个键；单个 C-07 也归一化成 C-07。
export function expandConstraintKeys(source) {
  const found = new Set();
  for (const match of text(source).matchAll(/(?<![A-Za-z0-9])C[-‐]?(\d{1,2})(?!\d)(?:\s*[–—~-]\s*C?[-]?(\d{1,2})(?!\d))?/g)) {
    const start = Number(match[1]);
    const end = match[2] === undefined ? start : Number(match[2]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start || end - start > 99) continue;
    for (let value = start; value <= end; value += 1) found.add(`C-${String(value).padStart(2, '0')}`);
  }
  return [...found].sort();
}

// 17 行表：每行第一个单元格是 17 个键之一；表头固定「承接/排除｜证据路径」。
export function coverageRows(source) {
  const rows = new Map();
  for (const line of lines(source)) {
    if (!/^\s*\|/.test(line)) continue;
    const parts = cells(line);
    const key = stripBold(parts[0] ?? '');
    if (!COVERAGE_KEYS.includes(key)) continue;
    rows.set(key, parts);
  }
  return rows;
}

export function parseSCountRows(source) {
  const rows = new Map();
  for (const line of lines(source)) {
    if (!/^\s*\|/.test(line)) continue;
    const parts = cells(line);
    const match = /^S([1-8])\b/.exec(stripBold(parts[0] ?? ''));
    if (!match) continue;
    rows.set(`S${match[1]}`, parts);
  }
  return rows;
}

// 差异清单的条目数：读「三、差异清单」一节；写 ∅ / 无差异 / 空 即 0。
export function coverageDifferenceCount(source) {
  const body = sectionBody(source, title => /差异清单|双向差集|差集/.test(title));
  if (body === null) return 0;
  if (/(?:^|\n)\s*[-*]?\s*(?:∅|无差异|差集为空|空集)/.test(body) || /差集\s*[:：]\s*(?:∅|空|无)/.test(body)) return 0;
  let count = 0;
  for (const line of lines(body)) {
    // 只数条目行：编号项，或加粗条目；导语 bullet（「以下三类…」）不算差异。
    if (/^\s*\d+[.、]\s+\S/.test(line)) count += 1;
    else if (/^\s*[-*]\s+\*\*/.test(line)) count += 1;
  }
  return count;
}

// §4 的需求行数（M）：表格首列是纯数字或「字母＋两位数字」的条目行。
export function requirementRowCount(source) {
  const body = sectionBody(source, title => /需求全集/.test(title));
  if (body === null) return null;
  let count = 0;
  for (const line of lines(body)) {
    if (!/^\s*\|/.test(line)) continue;
    const first = stripBold(cells(line)[0] ?? '');
    if (/^(?:[A-Z]\d{1,3}|\d{1,3})$/.test(first)) count += 1;
  }
  return count;
}

// §7 的排除/引用行数（K）：不把「无」这类占位行算成一条。
export function exclusionRowCount(source) {
  const body = sectionBody(source, title => /排除/.test(title));
  if (body === null) return null;
  return lines(body).filter(line => /^\s*[-*]\s+\S/.test(line) && !isPlaceholder(line.replace(/^\s*[-*]\s+/, ''))).length;
}

// 动作 1–6。
export function judgeGateActions(model) {
  const gaps = [];
  const decision = model?.decision ?? {};
  const handoff = model?.handoff ?? {};
  const research = model?.research ?? {};
  const talk = model?.talk ?? {};

  // 动作 1：来源清单十类，每类写适用/不适用＋理由＋一条可打开证据。
  const sources = sectionBody(handoff.text, title => /来源表|来源清单/.test(title));
  if (!sources) {
    gaps.push(actionGap(1, '交接包没有来源清单（§1 来源表）；缺来源清单不得进入调研'));
  } else {
    const missing = [];
    for (const klass of SOURCE_CLASSES) {
      const row = lines(sources).filter(line => /^\s*\|/.test(line)).map(cells)
        .find(part => text(part[1]).includes(klass));
      if (!row) { missing.push(`${klass}（缺整类）`); continue; }
      const applicability = trimmed(row[2] ?? '');
      const evidence = trimmed(row[3] ?? '');
      if (!/(?:适用|不适用)/.test(applicability) || applicability.length <= 2) {
        missing.push(`${klass}（缺适用/不适用与理由）`);
      } else if (isPlaceholder(evidence) || !(evidence.includes('`') || /[/.§]|[A-Za-z]+\d/.test(evidence) || evidence.includes('文件'))
        || !evidenceOpenable(evidence, model)) {
        missing.push(`${klass}（缺一条可打开的证据）`);
      }
    }
    if (missing.length) gaps.push(actionGap(1, `来源清单不完整：${missing.join('、')}；缺一类适用来源即停在本动作`));
  }

  // 动作 2：内外部调研产物。
  if (!research.present) {
    gaps.push(actionGap(2, '没有读到调研报告（quality/evidence/research/ 下没有 *-research.md 或同类结论件）；调研结论不能空白，也不得降级成一句假设'));
  } else if (research.empty) {
    gaps.push(actionGap(2, `调研报告 ${research.file} 没有逐条结论或被排除结论；空白调研不算完成`));
  }

  // 动作 3：歧义表 Q 行，谁能答与状态必填。
  const ambiguity = sectionBody(handoff.text, title => /歧义/.test(title));
  if (!ambiguity) {
    gaps.push(actionGap(3, '交接包没有歧义表（§5）；能查未查与只有用户能答的项都没有落点'));
  } else {
    const rows = lines(ambiguity).filter(line => /^\s*\|\s*Q\d+/.test(line)).map(cells);
    if (!rows.length) gaps.push(actionGap(3, '歧义表没有 Q 行；只写标题不算登记'));
    const bad = rows.filter(row => isPlaceholder(row[2]) || isPlaceholder(row[4]));
    if (bad.length) gaps.push(actionGap(3, `歧义表 ${bad.length} 行缺「谁能答」或「状态」；不能自答的项必须写清 owner`));
  }

  // 动作 4：只问用户能答的，talk 里要有真答复（JSON answers/rounds 或正文答复原文）。
  if (!talk.answered) {
    gaps.push(actionGap(4, 'talk 目录没有读到用户答复（JSON 的 answers/rounds 或「## 用户答复原文」）；未答只能保持待答，不得补假设'));
  }

  // 动作 5：范围答复引用与 sha 必须对得上当前字节。
  const scopeRef = trimmed(handoff.head?.scope_answer_ref ?? '');
  if (!scopeRef) {
    gaps.push(actionGap(5, '交接包头缺 scope_answer_ref；用户确认真实范围没有可核原件'));
  } else if (!model?.scopeAnswer?.readable) {
    gaps.push(actionGap(5, `scope_answer_ref 不可读（${scopeRef}）；范围答复不能只写一个路径`));
  } else if (!handoff.head?.scope_answer_sha256) {
    gaps.push(actionGap(5, '交接包头缺 scope_answer_sha256；范围答复不能只凭路径当已确认'));
  } else if (normalizeVersion(handoff.head.scope_answer_sha256) !== normalizeVersion(model.scopeAnswer.sha256)) {
    gaps.push(actionGap(5, `scope_answer_sha256 与当前字节不一致（声明 ${handoff.head.scope_answer_sha256}，实读 ${model.scopeAnswer.sha256}）；答复过期不能当范围已确认`));
  }

  // 动作 6：交接包草案八类内容＋status active。
  if (!handoff.present) {
    gaps.push(actionGap(6, '没有读到交接包（*-requirements-handoff.md）'));
  } else {
    if (trimmed(handoff.head?.status) !== 'active') {
      gaps.push(actionGap(6, `交接包 status 是「${handoff.head?.status ?? '缺'}」，不是 active；草案不得交拆包`));
    }
    const exclusionBody = sectionBody(handoff.text, title => /排除/.test(title));
    const exclusionLines = exclusionBody === null ? [] : lines(exclusionBody)
      .filter(line => /^\s*[-*]\s+\S/.test(line) && !isPlaceholder(line.replace(/^\s*[-*]\s+/, '')));
    const exclusionHasOwner = exclusionBody !== null
      && exclusionLines.every(line => /(?:owner|负责人|由|承接|恢复)/.test(line));
    const hasSection = pattern => sectionBody(handoff.text, title => pattern.test(title)) !== null;
    const classes = [
      ['①全部用户原话', hasSection(/来源表|来源清单/) && /全部用户原话/.test(sources ?? '')],
      ['②全部有用调研结论', hasSection(/调研结论|调研/)],
      ['③全部已确认决定与答复', hasSection(/范围答复|已确认|决定/) || /用户选择/.test(text(handoff.text))],
      ['④需求全集与每条意图四件', hasSection(/需求全集/)],
      ['⑤范围与影响', hasSection(/范围与影响/)],
      ['⑥明确排除项与 owner', exclusionHasOwner],
      ['⑦歧义清单', hasSection(/歧义/)],
      ['⑧覆盖双向差集', hasSection(/覆盖双向差集|双向差集|差集/)],
    ];
    const missing = classes.filter(([, present]) => !present).map(([label]) => label);
    if (missing.length) gaps.push(actionGap(6, `交接包八类内容缺：${missing.join('、')}；缺任一类不转 active`));
  }

  return gaps;
}

// 动作 7、S5–S8：分母身份、版本、预算、约束双向账、切片三数。
export function judgeDenominatorIdentity(model, { small = false } = {}) {
  const gaps = [];
  const handoff = model?.handoff ?? {};
  const denominator = model?.denominator ?? {};
  const coverage = model?.coverage ?? {};
  const head = handoff.head ?? {};
  const denomHead = denominator.head ?? {};

  if (!denominator.present) {
    gaps.push(actionGap(7, '没有读到独立分母（*-denominator.md）；拆包第 0 条不开工，登记不是放行'));
    return gaps;
  }

  // S5 包与分母同源
  if (normalizeVersion(head.producer_id) && normalizeVersion(head.producer_id) === normalizeVersion(denomHead.producer_id)) {
    gaps.push(codeGap('S5', `交接包与分母 producer_id 相同（${head.producer_id}）；包与分母必须不同源，同源即停`));
  }
  if (!normalizeNo(head.read_denominator)) {
    gaps.push(codeGap('S5', `交接包 read_denominator 是「${head.read_denominator ?? '缺'}」，不是 no；包不能读分母结论`));
  }
  if (!normalizeNo(denomHead.read_packet_conclusions)) {
    gaps.push(codeGap('S5', `分母 read_packet_conclusions 是「${denomHead.read_packet_conclusions ?? '缺'}」，不是 no；分母不能读包结论`));
  }

  // S6 版本过期
  const handoffVersion = normalizeVersion(head.intent_scheme_version);
  const denominatorVersion = normalizeVersion(denomHead.intent_scheme_version);
  if (!handoffVersion || !denominatorVersion) {
    gaps.push(codeGap('S6', `intent_scheme_version 缺（交接包 ${handoffVersion || '缺'} / 分母 ${denominatorVersion || '缺'}）；版本不可比即停`));
  } else if (handoffVersion !== denominatorVersion) {
    gaps.push(codeGap('S6', `intent_scheme_version 不一致（交接包 ${handoffVersion} / 分母 ${denominatorVersion}）；版本过期即停`));
  }

  // S7 预算：正文 >200 行且没有可读 budget_exception_ref。
  if (Number.isFinite(handoff.lineCount) && handoff.lineCount > 200) {
    const exception = trimmed(head.budget_exception_ref ?? '');
    if (!exception) {
      gaps.push(codeGap('S7', `交接包正文 ${handoff.lineCount} 行，超 200 行预算且没有 budget_exception_ref；超预算必须停下报告用户，不静默通过`));
    } else if (!model?.budgetException?.readable) {
      gaps.push(codeGap('S7', `budget_exception_ref 不可读（${exception}）；不可读的例外不能当用户已批准`));
    }
  }

  // S8 约束双向账：小改动档不强制固定 13 条 C 集合；只有交接包显式声明
  // `constraint_source` 时才判（见 judgeRequirementsGateContent）。
  if (!small) gaps.push(...constraintSetGaps(model));

  // 动作 7 切片账：三数与实际条目相等。
  const declared = declaredCounts(handoff.text);
  const denominatorCount = Number.isFinite(denominator.intCount) ? denominator.intCount : null;
  const sliceRows = Number.isFinite(handoff.requirementRows) ? handoff.requirementRows : null;
  const citedRows = Number.isFinite(handoff.exclusionRows) ? handoff.exclusionRows : null;
  if (declared.denominator === null || declared.slice === null || declared.cited === null) {
    gaps.push(actionGap(7, `交接包没有写全「全局分母 / 本包切片 / 引用或不承接」三数（读到 ${JSON.stringify(declared)}）；三数缺一即停`));
  } else {
    if (denominatorCount !== null && declared.denominator !== denominatorCount) {
      gaps.push(actionGap(7, `声明的全局分母 ${declared.denominator} 与分母实际 INT 条数 ${denominatorCount} 不等；分母身份没有真算过`));
    }
    if (sliceRows !== null && declared.slice !== sliceRows) {
      gaps.push(actionGap(7, `声明的本包切片 ${declared.slice} 与 §4 实际需求行 ${sliceRows} 不等；切片数必须等于实际条目数`));
    }
    if (citedRows !== null && declared.cited !== citedRows) {
      gaps.push(actionGap(7, `声明的引用或不承接 ${declared.cited} 与 §7 实际排除行 ${citedRows} 不等；引用账必须绑定实际条目`));
    }
    if (declared.denominator !== declared.slice + declared.cited) {
      gaps.push(actionGap(7, `全局分母 ${declared.denominator} ≠ 本包切片 ${declared.slice} + 引用或不承接 ${declared.cited}；N=M+K 不成立`));
    }
  }
  if (sliceRows !== null && declared.slice !== null && sliceRows === 0) {
    gaps.push(actionGap(7, '交接包 §4 没有逐条需求行；把一组写成「共 N 条」不算需求全集'));
  }
  if (!small && coverage.present === false) {
    gaps.push(actionGap(7, '没有读到覆盖核对（*-coverage-check.md）；动作 8 没有比对落点'));
  }
  return gaps;
}

// S8 的唯一一份判据：交接包与分母的 C 集合都必须等于权威清单展开后的集合。
// 小改动档只在 `constraint_source` 显式存在时调用，复杂/规划档始终调用。
export function constraintSetGaps(model) {
  const gaps = [];
  const handoff = model?.handoff ?? {};
  const denominator = model?.denominator ?? {};
  const authority = model?.constraintSource ?? {};
  const keys = Array.isArray(authority.keys) ? [...new Set(authority.keys)] : [];
  if (!authority.present || !keys.length) {
    gaps.push(codeGap('S8', 'constraint_source 不可读或展开不出 C 编号；13 条执行约束没有权威源，双向账无法判'));
    return gaps;
  }
  const expected = new Set(keys);
  const packet = new Set(expandConstraintKeys(handoff.text));
  const denominatorKeys = new Set(expandConstraintKeys(denominator.text));
  const missingInPacket = [...expected].filter(key => !packet.has(key));
  const missingInDenominator = [...expected].filter(key => !denominatorKeys.has(key));
  const extraInPacket = [...packet].filter(key => !expected.has(key));
  const extraInDenominator = [...denominatorKeys].filter(key => !expected.has(key));
  if (missingInPacket.length || extraInPacket.length) {
    gaps.push(codeGap('S8', `交接包的 C 集合与 constraint_source 不相等（缺 ${missingInPacket.join('、') || '无'}；多 ${extraInPacket.join('、') || '无'}）；只查交接包出现过的编号是单向的，两份同时漏一条仍会过`));
  }
  if (missingInDenominator.length || extraInDenominator.length) {
    gaps.push(codeGap('S8', `分母的 C 集合与 constraint_source 不相等（缺 ${missingInDenominator.join('、') || '无'}；多 ${extraInDenominator.join('、') || '无'}）；约束必须双向进分母`));
  }
  return gaps;
}

// 动作 8、S1–S4、S7 结论词：17 行逐行核、S1–S8 可解析、双输入 sha 与差集交叉核对。
export function judgeCoverageReport(model) {
  const gaps = [];
  const coverage = model?.coverage ?? {};
  const handoff = model?.handoff ?? {};
  if (!coverage.present) {
    gaps.push(actionGap(8, '没有读到 coverage-check.md；17 行与 S1–S8 都没有落点'));
    return gaps;
  }
  const body = text(coverage.text);

  // 17 行：缺一行即停，缺 L28 就点名 L28。
  const rows = coverageRows(body);
  const missingRows = COVERAGE_KEYS.filter(key => !rows.has(key));
  if (!rows.size) {
    gaps.push(actionGap(8, `coverage-check 没有 17 行表（应有 17 行：${COVERAGE_KEYS.join('、')}）；数行数不等于逐行承接`));
  } else {
    const emptyEvidence = [];
    for (const key of COVERAGE_KEYS) {
      const row = rows.get(key);
      if (!row) continue;
      const conclusion = row.slice(1).map(stripBold).find(cell => /^(?:承接|排除)(?:[:：].*)?$/.test(cell));
      const evidence = row.slice(1).filter(cell => !/^(?:承接|排除)(?:[:：].*)?$/.test(stripBold(cell)))
        .find(cell => /`[^`]+`|[/.]\w+|\.md|\.json/.test(cell));
      if (!conclusion) emptyEvidence.push(`${key}（缺承接/排除）`);
      else if (!evidence || isPlaceholder(stripBold(evidence))) emptyEvidence.push(`${key}（证据是空路径）`);
      else if (!evidenceOpenable(evidence, model)) emptyEvidence.push(`${key}（证据路径打不开）`);
    }
    if (emptyEvidence.length) {
      gaps.push(actionGap(8, `17 行表有行没有承接/排除或证据为空：${emptyEvidence.join('、')}；空路径或占位按 S8 停`));
    }
    if (missingRows.length && missingRows.length !== COVERAGE_KEYS.length) {
      gaps.push(actionGap(8, `17 行缺：${missingRows.join('、')}；缺任一行即停并点名该行`));
    }
  }

  // S1–S8 结论词表。
  const sRows = parseSCountRows(body);
  const allowedMiss = '未命中';
  for (let index = 1; index <= 8; index += 1) {
    const id = `S${index}`;
    const row = sRows.get(id);
    if (!row) { gaps.push(codeGap(id, `${id} 没有结论行；S1–S8 必须逐项有可解析结论`)); continue; }
    const conclusion = stripBold(row[1] ?? '');
    if (index === 7) {
      if (conclusion === allowedMiss) continue;
      const handled = /^命中[，,]?\s*已处置\s*[:：]\s*(.+)$/.exec(conclusion);
      if (handled) {
        const ref = trimmed(handled[1]).replace(/[`。；;]/g, '');
        if (!ref || !(ref.includes('/') || /\.(?:md|json|txt)$/.test(ref)) || isPlaceholder(ref)) {
          gaps.push(codeGap('S7', `S7 命中但处置引用不可读（${ref || '空'}）；只有 budget_exception_ref 可读才可继续`));
        } else if (Array.isArray(model?.readablePaths) && model.readablePaths.length && !model.readablePaths.some(path => path.endsWith(ref) || ref.endsWith(path))) {
          gaps.push(codeGap('S7', `S7 命中但处置引用不可读（${ref}）；例外必须是一条可打开的原件`));
        }
        continue;
      }
      gaps.push(codeGap('S7', `S7 结论是「${conclusion}」，不是「未命中」或「命中，已处置：<budget_exception_ref>」；「部分命中/已报告」都不是可解析结论`));
      continue;
    }
    if (conclusion === allowedMiss) continue;
    const stopped = /^命中[，,]?\s*已停\s*[:：]\s*(.+)$/.exec(conclusion);
    if (!stopped) {
      gaps.push(codeGap(id, `${id} 结论是「${conclusion}」，不是「未命中」或「命中，已停」；形容词或差集说明都不是结论词`));
      continue;
    }
    if (trimmed(handoff.head?.status) === 'active') {
      gaps.push(codeGap(id, `${id} 写「命中，已停」但交接包仍是 status: active；命中必须真停，随口补一个 ref 不算处置`));
    }
  }

  // 双输入 sha：交接包与分母两件都要有路径与 sha256。
  const shaCount = [...body.matchAll(/sha256\s*[`:]?\s*([0-9a-f]{8,64})/gi)].length;
  if (shaCount < 2) {
    gaps.push(actionGap(8, 'coverage-check 没有记双输入路径与 sha256（至少两条 sha 读数）；比对没有绑定当次字节'));
  }

  // 动作 8 与切片的交叉核对：4 条卡即使 N/M/K 自洽，差集也不会是空。
  const diffCount = coverageDifferenceCount(body);
  const declared = declaredCounts(handoff.text);
  if (diffCount > 0) {
    // 只有两种签名判“假全集”：① 覆盖表明说差集为空/∅；② 4 条卡签名
    // （分母 >4 而本包切片 ≤4）。N=M+K 本身是健康算式，单独不作为“声称空”。
    const emptyClaim = /(?:差集|差异)[^\n]{0,12}(?:[:：]\s*)?(?:∅|为空|空集|无差异)/.test(body)
      || /(?:差集|差异)[^\n]{0,12}(?:[:：]\s*)?(?:∅|为空|空集|无差异)/.test(text(handoff.text));
    const fourCards = declared.denominator !== null && declared.slice !== null
      && declared.denominator > 4 && declared.slice <= 4;
    if (emptyClaim || fourCards) {
      gaps.push(actionGap(8, `覆盖差集有 ${diffCount} 条，但${emptyClaim ? '覆盖表声称差集为空' : `交接包只列 ${declared.slice} 条需求`}；差集非空时不得当需求全集，4 条卡即使 N/M/K 自洽也不得当全集`));
    }
  }

  return gaps;
}

// 逐条确认的来源：真实用户提问是交付来源；`test_simulated`/`test_e2e` 是
// 显式的 E2E 测试路线，只用于夹具，不得当真实交付。
export const INTENT_CONFIRMATION_SOURCE = 'ask_user_question';
export const INTENT_CONFIRMATION_TEST_SOURCES = Object.freeze(['test_simulated', 'test_e2e']);
export const isTestRouteSource = value => INTENT_CONFIRMATION_TEST_SOURCES.includes(value);

// 测试路线的只读标记：不产生缺口，只把「这是测试路线」与命中的需求号带出去。
export function describeIntentConfirmationRoute(model) {
  const entries = Array.isArray(model?.confirmations?.data?.requirements)
    ? model.confirmations.data.requirements : [];
  const testEntries = entries.filter(entry => isTestRouteSource(entry?.source));
  const testSources = [...new Set(testEntries.map(entry => entry.source))];
  return {
    testRoute: testEntries.length > 0,
    testSources,
    requirements: testEntries.map(entry => entry.requirement).filter(value => Number.isSafeInteger(value)),
    limit: testEntries.length ? '测试路线只用于 E2E，不作为真实交付；交付必须逐条使用 ask_user_question' : null,
  };
}

// 逐条确认、四件意图、档位四档与“调研→确认→拆包”顺序。
export function judgeIntentConfirmations(model) {
  const gaps = [];
  const confirmations = model?.confirmations ?? {};
  const display = model?.display ?? { requirements: [] };
  const requirements = Array.isArray(display.requirements) ? display.requirements : [];

  if (!confirmations.present) {
    gaps.push(codeGap('intent_confirmation', '没有逐条确认批次（quality/evidence/decision-log-refs/talk/<task>-intent-confirmations.json）；组级答复不能替代一条需求一条答'));
  } else if (confirmations.error) {
    gaps.push(codeGap('intent_confirmation', `逐条确认批次不可解析（${confirmations.error}）；坏批次不能当已确认`));
  } else {
    if (!display.present || !requirements.length) {
      gaps.push(codeGap('intent_confirmation', '没有可读的展示记录（quality/evidence/breakdown/<task>-display.md）或其中没有「#### 需求 <n>」小节；四件意图没有逐条核对的对象'));
    }
    const data = confirmations.data ?? {};
    const entries = Array.isArray(data.requirements) ? data.requirements : null;
    if (data.schema !== 'intent-confirmations.v1') {
      gaps.push(codeGap('intent_confirmation', `批次 schema 是「${data.schema ?? '缺'}」，不是 intent-confirmations.v1`));
    }
    if (!entries) {
      gaps.push(codeGap('intent_confirmation', '批次没有 requirements 数组；一条需求一条答没有落点'));
    } else {
      const seen = new Map();
      const badGroup = [];
      const badSource = [];
      const badQuestion = [];
      const badAnswer = [];
      const badBinding = [];
      for (const entry of entries) {
        const requirement = entry?.requirement;
        if (!Number.isSafeInteger(requirement) || requirement < 1) {
          badGroup.push(JSON.stringify(requirement ?? entry?.requirements ?? null));
          continue;
        }
        if (seen.has(requirement)) badGroup.push(`需求 ${requirement} 出现两次`);
        seen.set(requirement, entry);
        if (entry.source !== INTENT_CONFIRMATION_SOURCE && !isTestRouteSource(entry.source)) {
          badSource.push(`需求 ${requirement} 的 source 是「${entry.source ?? '缺'}」`);
        }
        if (!trimmed(entry.questionItemId)) badQuestion.push(`需求 ${requirement} 缺 questionItemId`);
        if (!trimmed(entry.question_ref)) badQuestion.push(`需求 ${requirement} 缺 question_ref`);
        if (!trimmed(entry.answer_ref)) badAnswer.push(`需求 ${requirement} 缺 answer_ref`);
        if (!trimmed(entry.answered_at)) badBinding.push(`需求 ${requirement} 缺 answered_at`);
      }
      // 组级答复：一条 requirements:[1,2,3,4] 或一条答覆盖多条。
      for (const entry of entries) {
        if (Array.isArray(entry?.requirements)) badGroup.push(`一条答复覆盖需求 ${entry.requirements.join('、')}`);
      }
      if (badGroup.length) {
        gaps.push(codeGap('intent_confirmation', `组级答复不能推进：${[...new Set(badGroup)].join('；')}；必须一条需求一个问答`));
      }
      if (badSource.length) {
        gaps.push(codeGap('intent_confirmation', `逐条确认来源不可用（source 只接受 ask_user_question 或测试路线 test_simulated/test_e2e）：${badSource.join('；')}`));
      }
      if (badQuestion.length) gaps.push(codeGap('intent_confirmation', `提问绑定不完整：${badQuestion.join('；')}`));
      if (badBinding.length) gaps.push(codeGap('intent_confirmation', `答复缺时点：${badBinding.join('；')}`));

      // 一条需求一个答案引用：复用同一个 answer_ref 即红。
      const answerUsers = new Map();
      for (const [requirement, entry] of seen) {
        const ref = trimmed(entry.answer_ref);
        if (!ref) continue;
        if (!answerUsers.has(ref)) answerUsers.set(ref, []);
        answerUsers.get(ref).push(requirement);
      }
      const reused = [...answerUsers].filter(([, list]) => list.length > 1);
      if (reused.length) {
        gaps.push(codeGap('intent_confirmation', `answer_ref 被多条需求复用：${reused.map(([ref, list]) => `${ref}（需求 ${list.join('、')}）`).join('；')}；一条需求一个问答`));
      }

      // 每条需求的问答必须可读、问题项匹配、答复 sha 匹配、答复指向本条需求。
      const questionFiles = new Map((model?.questionFiles ?? []).map(file => [file.ref, file]));
      const answerFiles = new Map((model?.answerFiles ?? []).map(file => [file.ref, file]));
      for (const [requirement, entry] of seen) {
        const questionRef = trimmed(entry.question_ref);
        if (questionRef) {
          const file = questionFiles.get(questionRef);
          if (!file) {
            gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 question_ref 不存在或不可读（${questionRef}）`));
          } else {
            const item = Array.isArray(file.items) ? file.items.find(candidate => candidate.id === entry.questionItemId) : null;
            if (!item) {
              gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 questionItemId「${entry.questionItemId}」在 ${questionRef} 里找不到；答复可能对不上问题`));
            } else if (Number.isSafeInteger(item.requirement) && item.requirement !== requirement) {
              gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 绑定的问题项指向需求 ${item.requirement}；问题目标需求不匹配`));
            } else if (!Number.isSafeInteger(item.requirement) && item.question && !new RegExp(`需求\\s*${requirement}\\b`).test(item.question)) {
              gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的问题项没有点名该需求；答复可能指向另一条`));
            }
          }
        }
        const answerRef = trimmed(entry.answer_ref);
        if (!answerRef) continue;
        const file = answerFiles.get(answerRef);
        if (!file) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 answer_ref 不存在或不可读（${answerRef}）`));
          continue;
        }
        if (!trimmed(entry.answer_sha256)) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 缺 answer_sha256；答复没有绑定当前字节，不能当已确认`));
        } else if (normalizeVersion(entry.answer_sha256) !== normalizeVersion(file.sha256)) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 answer_sha256 与当前字节不一致（${answerRef}）`));
        }
        if (Number.isSafeInteger(file.requirement) && file.requirement !== requirement) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 answer_ref 指向需求 ${file.requirement}；答复被挪用到另一条`));
        } else if (!Number.isSafeInteger(file.requirement) && file.text && !new RegExp(`需求\\s*${requirement}\\b`).test(file.text)) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement} 的 answer_ref 没有点名该需求；答复与需求对不上`));
        }
      }

      // 需求全集：display 的每条都要有一条答；只答 4 条即点名缺的 1–4。
      if (requirements.length) {
        const missing = requirements.map(item => item.id).filter(id => !seen.has(id));
        if (missing.length) {
          gaps.push(codeGap('intent_confirmation', `逐条确认缺需求 ${missing.join('、')}（display 有 ${requirements.length} 条，批次答了 ${seen.size} 条）；组级答复不能代替逐条确认`));
        }
      }

      // 四件意图逐条核：缺哪件点名需求号与件名。
      for (const requirement of requirements) {
        const intents = requirement.intents ?? {};
        const missingPieces = ['根本问题', '什么才算真被解决', '理解错的样子', '预期方案']
          .filter(label => !intents[label]);
        if (missingPieces.length) {
          gaps.push(codeGap('intent_confirmation', `需求 ${requirement.id} 缺意图件：${missingPieces.join('、')}；四件没逐条认过不得进入草图`));
        }
      }
    }
  }

  // 档位：用户选择行 + 下一行原 ref；问题里四档必须列全。
  const level = model?.level ?? {};
  const levelSection = text(level.section ?? model?.decision?.levelSection);
  if (!levelSection) {
    gaps.push(codeGap('intent_confirmation', 'decision-log.md 没有「级别与路线」节；没问档位不得默认 complex'));
  } else {
    const levelLines = lines(levelSection);
    const choiceIndex = levelLines.findIndex(line => /^\s*-?\s*(?:\*\*)?(?:用户选择|真实用户选择|用户已确认级别|确认级别)(?:\*\*)?\s*[:：]/.test(line));
    if (choiceIndex < 0) {
      gaps.push(codeGap('intent_confirmation', '「级别与路线」没有「用户选择」行；没问档位不得默认 complex'));
    } else {
      const next = levelLines.slice(choiceIndex + 1).map(line => line.trim()).find(line => line && !/^>/.test(line)) ?? '';
      if (!/^[-*]?\s*(?:\*\*)?原\s*ref(?:\*\*)?\s*[:：]/.test(next)) {
        gaps.push(codeGap('intent_confirmation', '「用户选择」下一行不是「原 ref：」；档位没有绑定真实提问'));
      } else {
        const ref = next.replace(/^[-*]?\s*(?:\*\*)?原\s*ref(?:\*\*)?\s*[:：]\s*/, '').trim().replace(/^`|`$/g, '').split(/\s/)[0];
        const file = (model?.tierQuestionFiles ?? []).find(candidate => candidate.ref === ref || candidate.path === ref || ref.endsWith(candidate.ref));
        if (!file) {
          gaps.push(codeGap('intent_confirmation', `档位原 ref 不可读（${ref}）；没问档位或问题没有落盘`));
        } else {
          const questionText = `${file.question ?? ''} ${file.text ?? ''}`;
          const missingTiers = ['复杂', '普通', '小改动', '规划'].filter(tier => !questionText.includes(tier));
          if (missingTiers.length) {
            gaps.push(codeGap('intent_confirmation', `档位问题没有列全四档：缺 ${missingTiers.join('、')}；四档缺档不得默认 complex`));
          }
        }
      }
    }
  }

  // 顺序：调研→确认→拆包。没有调研报告却已有确认批次即“未调研先确认”。
  if (confirmations.present && model?.research?.present === false) {
    gaps.push(codeGap('intent_confirmation', '未调研先确认：没有任何 research 报告却已有逐条确认批次；顺序必须是调研→确认→拆包'));
  }

  return gaps;
}

// 闸的全部内容判据；调用方负责去重与格式化。
// 小改动档裁掉固定 17 行表与 13 条 C 集合双向账；C 集合仅在交接包显式
// 声明 `constraint_source` 时仍判。档位读不到按复杂档判，不放宽。
export function judgeRequirementsGateContent(model) {
  const small = levelFromSection(model?.decision?.levelSection) === 'small';
  const declaredConstraint = Boolean(trimmed(model?.handoff?.head?.constraint_source));
  return [
    ...judgeGateActions(model),
    ...judgeDenominatorIdentity(model, { small }),
    ...judgeIntentConfirmations(model),
    ...(small
      ? (declaredConstraint ? constraintSetGaps(model) : [])
      : judgeCoverageReport(model)),
  ];
}

// 纯格式化：一个缺口 → 人可读的一行；动作号写成「闸动作 N」，S 编号与
// intent_confirmation 原样点名。
export function formatGateGap(item) {
  if (item && item.action !== null && item.action !== undefined) return `闸动作 ${item.action}：${item.detail}`;
  return `${item?.code ?? 'unknown'}：${item?.detail ?? ''}`;
}
