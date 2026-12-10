// 复杂新功能材料准备：适用性三源 + 四样承载位 + 规则执行时点。
//
// 为什么住这里：判定必须只有一个判据、只吃文本、不读环境、不发 IO，才能被材料检查
// 与开工核对两个真实入口共用（CARD-06）。任何 IO、路径或 frameworks import 都会让
// 判定变成第二个执行面，因此本文件零 import、只做纯判断。
//
// 两种消费者：`stage-content-contracts.mjs` 的 `validatePostPhaseContract`（唯一接入点，
// 由 `require_new_feature` 打开），以及两个测试文件。判定语义只在本文一处：
//   - 适用性：决策日志声明 / spec 需求到阶段追踪行 / 目标 Phase 的 Task 来源三源；
//   - 承载位：`### 新功能材料准备（模块四样）` 下按模块分块的四行固定标签；
//   - 时点：「调用入口」行的 `执行时点：<次序>；before(<副作用>)`；
//   - 纯查询：`适用性：纯查询（不适用）` + 可跑只读命令的依据行 + 真实输出行。
//
// 反例边界（不判）：四样锚指向的符号在代码里是否还存在（P2 锚指纹 oracle 判）、
// 时点次序在真实调用里是否成立（P1 落地后的行号 oracle 判，未落地记 unavailable）。

export const NEW_FEATURE_CODES = Object.freeze({
  FOUR_CARRIERS_MISSING: "NEW-FEATURE-FOUR-CARRIERS-MISSING",
  CARRIER_UNRESOLVED: "NEW-FEATURE-CARRIER-UNRESOLVED",
  EXECUTION_POINT_MISSING: "NEW-FEATURE-EXECUTION-POINT-MISSING",
  EXECUTION_POINT_AFTER_SIDE_EFFECT: "NEW-FEATURE-EXECUTION-POINT-AFTER-SIDE-EFFECT",
  BASIS_INSUFFICIENT: "NEW-FEATURE-BASIS-INSUFFICIENT",
  MIXED: "NEW-FEATURE-MIXED",
});

const CARRIER_LABELS = Object.freeze(["业务规则", "调用入口", "执行步骤", "唯一合同"]);
const SECTION_HEADING = /^###\s+新功能材料准备\s*[（(]\s*模块四样\s*[）)]\s*$/;
const BLOCK_HEADING = /^####\s+(.+?)\s*[（(]\s*(P\d+)\s*[）)]\s*$/;
const CARRIER_LINE = /^\s*[-*]\s*\*\*(业务规则|调用入口|执行步骤|唯一合同)\*\*\s*[:：]\s*(.*)$/;
const SYMBOL = /symbol\s*[:：]\s*`?([^`；;\n]+?)`?(?=\s*(?:[；;]|$))/;
const ANCHOR = /`([^`\n]*[/#][^`\n]*)`/;
const EXECUTION_POINT = /执行时点\s*[:：]\s*([^\n]*)/;
const SIDE_EFFECT = /\b(after|before)\s*[（(]\s*`?([^`）)]+?)`?\s*[）)]/;
const LEGACY_ENTRY = /旧改入口\s*[:：]\s*T005/;
const MODULE_ANCHOR = /^specs\/modules\/([a-z0-9][a-z0-9._-]*)\.md#([^\s`]+)$/;
const AGENTS_ANCHOR = /^AGENTS\.md#核心模块$/;
// 反向依赖：业务规则的锚指到外层适配器，正是「业务在内、技术在外」被破坏的
// 可观察形态（规则的知识住进 CLI 或记录适配器）。
const OUTER_LAYER = /^(?:tools\/cli|runtime\/interface)\//;
// 纯查询的依据必须是只读命令；写操作、执行入口与重定向一律不算依据。
const READ_ONLY_COMMAND = /^\s*(?:node|npx|git|grep|rg|ls|cat|find|head|tail|wc|awk|jq|shasum|sha256sum|stat|test)\b/;
const WRITE_COMMAND = /(?:^|\s)(?:rm|mv|cp|mkdir|touch|tee|chmod|chown|ln|install)\s|--action\s*=\s*(?:execute|record)|--write\b|--fix\b|\s-i\b|[>]{1,2}`?|\bset -[a-z]*i|\bgit\s+(?:reset|checkout|clean|commit|push|apply|add|rm|stash|merge|rebase)\b|(?:^|\s)-{1,2}(?:e|eval|exec|p|print)\b/;

function text(value) {
  return typeof value === "string" ? value : "";
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function lines(value) {
  return text(value).split(/\r?\n/);
}

// 一条「声明行」：必须是具名标签，不把散文里的「新功能」三个字当声明——否则任何
// 提到新功能的旧材料都会被误判适用（用户明确否掉全局检查的那种红）。
const NEW_FEATURE_DECLARED = [
  /新功能(?:适用性|架构边界|性质)\*{0,2}\s*[:：]\s*(?:适用|是|新功能|需要)/,
  /(?:适用性|架构边界)\*{0,2}\s*[:：]\s*新功能/,
  /(?:目标|性质)\*{0,2}\s*[:：]\s*新功能/,
  /业务判断\*{0,2}\s*[:：]\s*(?:有|需要|是|适用)/,
];
const PURE_QUERY_DECLARED = [
  /(?:适用性|新功能适用性|新功能架构边界)\*{0,2}\s*[:：]\s*(?:纯查询|不适用)/,
  /适用性\*{0,2}\s*[:：]\s*纯查询/,
];
const AMBIGUOUS_DECLARED = /(?:新功能(?:适用性|架构边界|性质)?|适用性)\*{0,2}\s*[:：][^\n]{0,12}(?:待定|不确定|可能|未知|TBD|TODO|待补|待确认)/i;
// 追踪行与 Task 来源行是结构化字段：出现这两个词就是声明；散文里才要求具名标签。
const STRUCTURED_DECLARED = /新功能|业务判断/;
// 「纯查询」出现在结构化字段里是反声明，用于抓伪查询。
const STRUCTURED_PURE = /纯查询/;

function classifyLine(line) {
  if (AMBIGUOUS_DECLARED.test(line)) return "ambiguous";
  if (NEW_FEATURE_DECLARED.some((pattern) => pattern.test(line))) return "new-feature";
  if (PURE_QUERY_DECLARED.some((pattern) => pattern.test(line))) return "pure-query";
  return "none";
}

// 按标题文字取一个节的行（到下一个同级或更高级标题为止）。零 import 的最小实现，
// 只服务本文件的两处切片：四样节与需求到阶段追踪节。
function findHeadingSection(documentText, titlePattern) {
  const all = lines(documentText);
  for (let index = 0; index < all.length; index += 1) {
    const heading = /^(#{1,4})\s+(.*)$/.exec(all[index].trim());
    if (!heading || !titlePattern.test(heading[2].trim())) continue;
    const level = heading[1].length;
    const body = [];
    for (let cursor = index + 1; cursor < all.length; cursor += 1) {
      const next = /^(#{1,6})\s+/.exec(all[cursor].trim());
      if (next && next[1].length <= level) break;
      body.push({ text: all[cursor], line: cursor + 1 });
    }
    return { line: index + 1, level, lines: body };
  }
  return null;
}

function findSection(specText) {
  const all = lines(specText);
  for (let index = 0; index < all.length; index += 1) {
    if (!SECTION_HEADING.test(all[index].trim())) continue;
    const body = [];
    for (let cursor = index + 1; cursor < all.length; cursor += 1) {
      if (/^#{1,3}\s+/.test(all[cursor])) break;
      body.push({ text: all[cursor], line: cursor + 1 });
    }
    return { line: index + 1, body };
  }
  return null;
}

function findBlocks(section) {
  const blocks = [];
  let current = null;
  for (const entry of section.body) {
    const heading = BLOCK_HEADING.exec(entry.text.trim());
    if (heading) {
      current = { title: `${heading[1]}（${heading[2]}）`, module: heading[1].trim(), phase: heading[2], line: entry.line, rows: [] };
      blocks.push(current);
      continue;
    }
    if (current) current.rows.push(entry);
  }
  return blocks;
}

function carrierRows(block) {
  const rows = new Map();
  for (const entry of block.rows) {
    const match = CARRIER_LINE.exec(entry.text);
    if (!match) continue;
    rows.set(match[1], { label: match[1], value: match[2].trim(), line: entry.line, raw: entry.text.trim() });
  }
  return rows;
}

function planOwner(block) {
  return `计划作者（${block.title} 模块块）`;
}

function headingTitles(documentText) {
  return lines(documentText).flatMap((line) => {
    const heading = /^\s*#{1,6}\s+(.*)$/.exec(line);
    if (!heading) return [];
    return [heading[1].trim(), heading[1].split(/[→:：（(]/)[0].trim()];
  });
}

function resolveAnchor({ anchor, block, moduleDocs, agentsText }) {
  if (AGENTS_ANCHOR.test(anchor)) {
    if (!LEGACY_ENTRY.test(block.rows.map((entry) => entry.text).join("\n"))) {
      return { ok: false, reason: `未标准化模块块必须写「旧改入口：T005」（锚 ${anchor}）` };
    }
    if (agentsText === null || agentsText === undefined) return { ok: true, resolution: "unavailable" };
    if (!headingTitles(agentsText).includes("核心模块")) return { ok: false, reason: "AGENTS.md#核心模块 在 AGENTS.md 里打不开" };
    return { ok: true, resolution: "resolved" };
  }
  const module = MODULE_ANCHOR.exec(anchor);
  if (!module) return { ok: false, reason: `锚不在白名单内：${anchor}` };
  // 一个模块块不能拿另一个模块的文档满足四样：块名与锚文件名必须是同一个模块。
  if (block.module.trim().toLowerCase() !== module[1]) {
    return { ok: false, reason: `锚与模块块不是同一模块（块=${block.module}，锚=specs/modules/${module[1]}.md）` };
  }
  if (moduleDocs === null || moduleDocs === undefined) return { ok: true, resolution: "unavailable" };
  const body = isObject(moduleDocs) ? moduleDocs[`specs/modules/${module[1]}.md`] : undefined;
  if (typeof body !== "string") return { ok: false, reason: `模块文档打不开：specs/modules/${module[1]}.md` };
  const wanted = module[2];
  const found = headingTitles(body).some((title) => title === wanted || title.startsWith(wanted));
  if (!found) return { ok: false, reason: `模块文档小节打不开：specs/modules/${module[1]}.md#${wanted}` };
  return { ok: true, resolution: "resolved" };
}

// 副作用的可解析处：模块文档锚或同一模块块里的其它符号。判的是「这个名字在材料里
// 有出处」，不是「真实调用次序正确」——后者归 P1 落地后的行号 oracle。
function resolvableSymbol({ symbol, block, moduleDocs }) {
  const name = text(symbol).trim();
  if (name === "") return false;
  // 执行时点那半句自己不算「出处」：否则 before(任意名字) 永远能自证可解析。
  const blockText = block.rows.map((entry) => entry.text).join("\n").replace(EXECUTION_POINT, "");
  if (blockText.includes(name)) return true;
  // 模块文档表根本没提供是环境缺口，不是材料缺陷：unknown 不当成失败（由调用方
  // 把 anchor_resolution=unavailable 打出来，不冒充已解析）。
  if (!isObject(moduleDocs)) return "unknown";
  return Object.values(moduleDocs).some((body) => typeof body === "string" && body.includes(name));
}

function gapsForBlock({ block, moduleDocs, agentsText }) {
  const gaps = [];
  const owner = planOwner(block);
  const rows = carrierRows(block);
  for (const label of CARRIER_LABELS) {
    if (rows.has(label)) continue;
    gaps.push({
      code: NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING,
      phase: block.phase,
      block: block.title,
      field: label,
      line: block.line,
      owner,
      message: `${NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING}: spec.md:${block.line} 「${block.title}」缺「${label}」行；Phase=${block.phase}；owner=${owner}`,
    });
  }
  for (const [label, row] of rows) {
    const anchor = ANCHOR.exec(row.value)?.[1] ?? null;
    const symbol = SYMBOL.exec(row.value)?.[1]?.trim() ?? null;
    if (anchor === null || symbol === null) {
      gaps.push({
        code: NEW_FEATURE_CODES.CARRIER_UNRESOLVED,
        phase: block.phase,
        block: block.title,
        field: label,
        line: row.line,
        owner,
        message: `${NEW_FEATURE_CODES.CARRIER_UNRESOLVED}: spec.md:${row.line} 「${block.title}」的「${label}」行缺锚或符号（锚＝模块文档锚或 AGENTS.md#核心模块，符号＝可打开的名字）；Phase=${block.phase}；owner=${owner}`,
      });
      continue;
    }
    if (label === "业务规则" && OUTER_LAYER.test(anchor)) {
      gaps.push({
        code: NEW_FEATURE_CODES.CARRIER_UNRESOLVED,
        phase: block.phase,
        block: block.title,
        field: label,
        line: row.line,
        owner,
        message: `${NEW_FEATURE_CODES.CARRIER_UNRESOLVED}: spec.md:${row.line} 「${block.title}」的业务规则锚指向外层适配器 ${anchor}（反向依赖：规则不许依赖 CLI/记录适配器）；Phase=${block.phase}；owner=${owner}`,
      });
      continue;
    }
    const resolved = resolveAnchor({ anchor, block, moduleDocs, agentsText });
    if (!resolved.ok) {
      gaps.push({
        code: NEW_FEATURE_CODES.CARRIER_UNRESOLVED,
        phase: block.phase,
        block: block.title,
        field: label,
        line: row.line,
        owner,
        message: `${NEW_FEATURE_CODES.CARRIER_UNRESOLVED}: spec.md:${row.line} 「${block.title}」的「${label}」行${resolved.reason}；Phase=${block.phase}；owner=${owner}`,
      });
    }
  }

  const entry = rows.get("调用入口");
  if (entry) {
    const point = EXECUTION_POINT.exec(entry.value)?.[1] ?? null;
    const sideEffect = point === null ? null : SIDE_EFFECT.exec(point);
    if (sideEffect !== null && sideEffect[1] === "after") {
      gaps.push({
        code: NEW_FEATURE_CODES.EXECUTION_POINT_AFTER_SIDE_EFFECT,
        phase: block.phase,
        block: block.title,
        field: "调用入口",
        line: entry.line,
        owner,
        message: `${NEW_FEATURE_CODES.EXECUTION_POINT_AFTER_SIDE_EFFECT}: spec.md:${entry.line} 「${block.title}」的执行时点写成 after(${sideEffect[2]})：规则必须在副作用之前生效；Phase=${block.phase}；owner=${owner}`,
      });
    } else if (point === null) {
      gaps.push({
        code: NEW_FEATURE_CODES.EXECUTION_POINT_MISSING,
        phase: block.phase,
        block: block.title,
        field: "调用入口",
        line: entry.line,
        owner,
        message: `${NEW_FEATURE_CODES.EXECUTION_POINT_MISSING}: spec.md:${entry.line} 「${block.title}」的「调用入口」行缺「执行时点：<用例次序>；before(<副作用符号>)」；Phase=${block.phase}；owner=${owner}`,
      });
    } else if (sideEffect === null || sideEffect[1] !== "before") {
      gaps.push({
        code: NEW_FEATURE_CODES.EXECUTION_POINT_MISSING,
        phase: block.phase,
        block: block.title,
        field: "调用入口",
        line: entry.line,
        owner,
        message: `${NEW_FEATURE_CODES.EXECUTION_POINT_MISSING}: spec.md:${entry.line} 「${block.title}」的执行时点「${point.trim()}」不是可判的「before(<副作用符号>)」；Phase=${block.phase}；owner=${owner}`,
      });
    } else if (resolvableSymbol({ symbol: sideEffect[2], block, moduleDocs }) === false) {
      gaps.push({
        code: NEW_FEATURE_CODES.EXECUTION_POINT_MISSING,
        phase: block.phase,
        block: block.title,
        field: "调用入口",
        line: entry.line,
        owner,
        message: `${NEW_FEATURE_CODES.EXECUTION_POINT_MISSING}: spec.md:${entry.line} 「${block.title}」的 before(${sideEffect[2]}) 在模块文档与同一模块块里都解析不到副作用符号；Phase=${block.phase}；owner=${owner}`,
      });
    }
  }
  return gaps;
}

function pureQueryReading(section) {
  const body = section === null ? [] : section.body;
  const find = (pattern) => body.find((entry) => pattern.test(entry.text)) ?? null;
  const declared = find(/^\s*[-*]\s*\*\*适用性\*\*\s*[:：]\s*纯查询/) ?? find(/适用性\*{0,2}\s*[:：]\s*纯查询/);
  const basis = find(/^\s*[-*]\s*\*\*(?:依据|命令)\*\*\s*[:：]/);
  const output = find(/^\s*[-*]\s*\*\*(?:输出|结果)\*\*\s*[:：]/);
  const strip = (entry) => (entry === null ? null : entry.text.replace(/^\s*[-*]\s*\*\*[^*]+\*\*\s*[:：]\s*/, "").replace(/`/g, "").trim());
  return {
    declared: declared !== null,
    evidence_line: strip(basis),
    output_line: strip(output),
    basis_line: basis?.line ?? null,
  };
}

function pureQueryGaps(reading, owner) {
  if (!reading.declared) return [];
  const gaps = [];
  const command = reading.evidence_line;
  if (command === null || command === "" || !READ_ONLY_COMMAND.test(command) || WRITE_COMMAND.test(command)) {
    gaps.push({
      code: NEW_FEATURE_CODES.BASIS_INSUFFICIENT,
      phase: null,
      block: null,
      field: "适用性",
      line: reading.basis_line,
      owner,
      message: `${NEW_FEATURE_CODES.BASIS_INSUFFICIENT}: spec.md 的四样节声明「纯查询（不适用）」，但依据行不是可跑的只读命令（依据=${JSON.stringify(command)}）；owner=${owner}`,
    });
  }
  if (reading.output_line === null || reading.output_line === "") {
    gaps.push({
      code: NEW_FEATURE_CODES.BASIS_INSUFFICIENT,
      phase: null,
      block: null,
      field: "适用性",
      line: reading.basis_line,
      owner,
      message: `${NEW_FEATURE_CODES.BASIS_INSUFFICIENT}: spec.md 的四样节声明「纯查询（不适用）」，但没有可读回的输出行（纯查询必须给出真实输出的那一行）；owner=${owner}`,
    });
  } else if (WRITE_COMMAND.test(reading.output_line)) {
    gaps.push({
      code: NEW_FEATURE_CODES.BASIS_INSUFFICIENT,
      phase: null,
      block: null,
      field: "适用性",
      line: reading.basis_line,
      owner,
      message: `${NEW_FEATURE_CODES.BASIS_INSUFFICIENT}: spec.md 的四样节的纯查询输出含写操作（输出=${JSON.stringify(reading.output_line)}）；owner=${owner}`,
    });
  }
  return gaps;
}

export function resolveNewFeatureApplicability({ decision_log: decisionLog, spec, phases, material_path: materialPath } = {}) {
  const archived = /(?:^|[/\\])archive(?:[/\\]|$)/.test(text(materialPath));
  const emptyBasis = Object.freeze({ decision_log: "unavailable", spec_trace: "unavailable", phase_task: "unavailable", missing: Object.freeze([]), ambiguous: Object.freeze([]) });
  if (archived) {
    return Object.freeze({
      applies: false,
      reason: "archive-material",
      basis: emptyBasis,
      conflicts: Object.freeze([]),
      pure_query: Object.freeze({ declared: false, evidence_line: null, output_line: null, basis_line: null }),
      section: null,
    });
  }
  const section = findSection(spec);
  const declarations = { decision_log: "none", spec_trace: "none", phase_task: "none" };
  const ambiguous = [];
  const pureQuerySources = [];

  // 源①：决策日志的具名性质/目标声明。没给日志就是 unavailable，不当成「无声明」。
  if (decisionLog === null || decisionLog === undefined) {
    declarations.decision_log = "unavailable";
  } else {
    for (const [offset, line] of lines(decisionLog).entries()) {
      const kind = classifyLine(line);
      if (kind === "ambiguous") { ambiguous.push(`decision-log.md:${offset + 1}`); continue; }
      if (kind === "pure-query") { pureQuerySources.push(`decision-log.md:${offset + 1}`); continue; }
      if (kind !== "new-feature") continue;
      declarations.decision_log = "new-feature";
      break;
    }
  }

  // 源②：spec 的「需求到阶段追踪」表行（只看这一节，不扫整份 spec 的别的表——否则
  // 阶段大纲里一句「复杂新功能材料准备」就会被当成新功能声明）。结构化字段里出现
  // 「新功能／业务判断」即声明；同一行出现「纯查询」是伪查询信号。
  const traceSection = findHeadingSection(spec, /^(?:需求到阶段追踪|Requirement-to-Task Trace)\s*$/);
  const traceDeclared = [];
  for (const entry of traceSection?.lines ?? []) {
    if (!/^\s*\|/.test(entry.text)) continue;
    const cells = entry.text.split("|").map((cell) => cell.trim());
    if (cells.some((cell) => /^:?-{3,}/.test(cell))) continue;
    const head = `${cells[1] ?? ""} ${cells[2] ?? ""}`;
    if (STRUCTURED_PURE.test(head)) pureQuerySources.push(`spec.md:${entry.line}`);
    if (!STRUCTURED_DECLARED.test(head)) continue;
    declarations.spec_trace = "new-feature";
    traceDeclared.push({ line: entry.line, text: entry.text.trim(),
      phase: entry.text.match(/(?:^|[^A-Za-z0-9_])(P\d+)(?![0-9])/)?.[1] ?? null });
  }
  if (traceSection === null) declarations.spec_trace = "unavailable";

  // 源③：目标 Phase 的 Task 卡「来源 / FR / AC」行。
  const taskDeclared = [];
  const phaseEntries = isObject(phases) ? Object.entries(phases) : [];
  for (const [path, body] of phaseEntries) {
    const all = lines(body);
    for (const [offset, line] of all.entries()) {
      const field = /^\s*[-*]\s*\*\*(?:Source \/ FR \/ AC|来源 \/ FR \/ AC|来源\/FR\/AC)\*\*\s*[:：]\s*(.*)$/.exec(line);
      if (!field) continue;
      if (!STRUCTURED_DECLARED.test(field[1])) continue;
      declarations.phase_task = "new-feature";
      taskDeclared.push({ path, line: offset + 1, text: line.trim(),
        phase: /(?:^|[/\\])(P\d+)(?:[-./]|$)/.exec(path)?.[1] ?? null });
    }
  }
  if (phaseEntries.length === 0) declarations.phase_task = "unavailable";

  const reading = pureQueryReading(section);
  if (reading.declared) pureQuerySources.push("spec.md 四样节");
  const newFeatureDeclared = Object.values(declarations).includes("new-feature");
  const missing = [];
  if (newFeatureDeclared) {
    for (const source of ["decision_log", "spec_trace", "phase_task"]) {
      if (declarations[source] !== "new-feature") missing.push(source);
    }
  }
  const conflicts = [];
  if (newFeatureDeclared && pureQuerySources.length > 0) {
    conflicts.push(Object.freeze({
      code: NEW_FEATURE_CODES.MIXED,
      phase: null,
      sources: Object.freeze([...pureQuerySources]),
      message: `${NEW_FEATURE_CODES.MIXED}: 材料一边声明纯查询（${pureQuerySources.join("、")}），一边在 ${Object.entries(declarations).filter(([, value]) => value === "new-feature").map(([key]) => key).join("、")} 声明新功能／业务判断；自报纯查询不能豁免`,
    }));
  }
  // 「待定／不确定」不是「不适用」：声明本身存在但没定，就按依据不足判，且不能靠
  // 不写四样节绕过（否则作者写一句「待定」就跳过整道门）。
  const ambiguousOnly = ambiguous.length > 0;
  const applies = newFeatureDeclared || section !== null || ambiguousOnly;
  const reason = newFeatureDeclared ? "declared"
    : section !== null ? "enabled-scope-no-declaration"
    : ambiguousOnly ? "ambiguous-declaration" : "no-declaration";
  return Object.freeze({
    applies,
    reason,
    basis: Object.freeze({
      ...declarations,
      missing: Object.freeze(missing),
      ambiguous: Object.freeze(ambiguous),
      phase_scope: Object.freeze([...new Set([
        ...traceDeclared.map((item) => item.phase),
        ...taskDeclared.map((item) => item.phase),
      ].filter(Boolean))]),
    }),
    conflicts: Object.freeze(conflicts),
    pure_query: Object.freeze(reading),
    section: section === null ? null : Object.freeze({ line: section.line, text: section.body.map((entry) => entry.text).join("\n") }),
  });
}

export function newFeatureMaterialGaps({ spec, module_docs: moduleDocs, agents_text: agentsText, applicability } = {}) {
  const reading = applicability ?? resolveNewFeatureApplicability({ spec });
  const blocks = [];
  const gaps = [];
  // 锚能不能真解析：模块文档表缺失时只能记 unavailable（unknown 不冒充 pass），
  // 由调用方把这一事实打出来，而不是让锚静默通过。
  const anchorResolution = moduleDocs === null || moduleDocs === undefined ? "unavailable" : "available";
  if (reading.applies !== true) {
    return Object.freeze({ gaps: Object.freeze([]), blocks: Object.freeze([]), anchor_resolution: "not-needed" });
  }
  const section = findSection(spec);

  // 伪查询先判：自报纯查询不得豁免。
  for (const conflict of reading.conflicts ?? []) gaps.push({ ...conflict, block: null, field: "适用性", line: null, owner: "计划作者（spec.md 四样节）" });

  const newFeatureDeclared = ["decision_log", "spec_trace", "phase_task"]
    .some((source) => reading.basis?.[source] === "new-feature");
  const owner = "计划作者（spec.md 四样节）";

  const ambiguousOnly = reading.reason === "ambiguous-declaration";
  if (!newFeatureDeclared && !ambiguousOnly) {
    // 启用范围内三源皆无声明：不能当「不适用」放行——删声明不能绕过。
    if (reading.pure_query?.declared === true) {
      gaps.push(...pureQueryGaps(reading.pure_query, owner));
      return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze([]), anchor_resolution: anchorResolution });
    }
    gaps.push({
      code: NEW_FEATURE_CODES.BASIS_INSUFFICIENT,
      phase: null,
      block: null,
      field: "适用性",
      line: section?.line ?? null,
      owner,
      message: `${NEW_FEATURE_CODES.BASIS_INSUFFICIENT}: spec.md 有四样节，但决策日志／需求到阶段追踪／Phase Task 三源都没有新功能声明${(reading.basis?.ambiguous ?? []).length ? `（另有模糊声明：${reading.basis.ambiguous.join("、")}）` : ""}；适用性依据不足，删声明不能绕过；owner=${owner}`,
    });
    return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze([]), anchor_resolution: anchorResolution });
  }

  if (ambiguousOnly) {
    gaps.push({
      code: NEW_FEATURE_CODES.BASIS_INSUFFICIENT,
      phase: null,
      block: null,
      field: "适用性",
      line: section?.line ?? null,
      owner,
      message: `${NEW_FEATURE_CODES.BASIS_INSUFFICIENT}: 决策日志里有新功能适用性的模糊声明（${(reading.basis?.ambiguous ?? []).join("、")}），既没写四样节也没写纯查询依据；「待定」不是不适用，先定适用性再开工；owner=${owner}`,
    });
    return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze([]), anchor_resolution: anchorResolution });
  }

  if (section === null) {
    gaps.push({
      code: NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING,
      phase: null,
      block: null,
      field: "新功能材料准备（模块四样）",
      line: null,
      owner,
      message: `${NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING}: spec.md 声明了新功能，但缺「### 新功能材料准备（模块四样）」承载节与按模块分块的四行；owner=${owner}`,
    });
    return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze([]), anchor_resolution: anchorResolution });
  }

  const parsed = findBlocks(section);
  if (parsed.length === 0) {
    gaps.push({
      code: NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING,
      phase: null,
      block: null,
      field: "新功能材料准备（模块四样）",
      line: section.line,
      owner,
      message: `${NEW_FEATURE_CODES.FOUR_CARRIERS_MISSING}: spec.md:${section.line} 的四样节没有 ` + "`#### <模块>（<Phase>）`" + ` 模块块；owner=${owner}`,
    });
    return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze([]), anchor_resolution: anchorResolution });
  }
  for (const block of parsed) {
    blocks.push(Object.freeze({
      module: block.module,
      phase: block.phase,
      title: block.title,
      line: block.line,
      missing: Object.freeze(CARRIER_LABELS.filter((label) => !carrierRows(block).has(label))),
    }));
    gaps.push(...gapsForBlock({ block, moduleDocs, agentsText }));
  }
  return Object.freeze({ gaps: Object.freeze(gaps), blocks: Object.freeze(blocks), anchor_resolution: anchorResolution });
}
