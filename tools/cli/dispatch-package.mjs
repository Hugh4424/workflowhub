#!/usr/bin/env node
// 由上下文包生成 brief 供主持人派发：省略 --role 时生成复杂路线的三份 brief（执行者、同源审查、异源），
// 指定 --role 时只生成该角色的一份 brief。这里只产出文字；真实派发、真实回传和真实用户答复都在主持人那边发生，脚本不代跑。
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { breakdownArtifactCheck, solutionResearchGateGaps } from './check-stage-steps.mjs';
import { judgeResearchOpen } from '../../src/planning-gate/domain/planning-reply-rule.mjs';
import { latestPlanningBatch } from '../../runtime/stage/planning-evidence.mjs';
import { readTaskTypeFromDecisionLog } from '../../runtime/stage/stage-content-contracts.mjs';
import { validateReportableFindingDispositions } from '../../runtime/review/stage-review-disposition.mjs';
import { resolveMaterialRefPath } from '../../runtime/interface/human-confirm.mjs';

const REQUIRED = [
  'name',
  'goal',
  'requirements',
  'evidence',
  'boundaries',
  'acceptance',
  'open_questions',
  'output_path',
  'upstream_evidence',
];


// 派发不许只给摘要：每条需求必须带「原件标题指针 + 一句意图」。
// 没有指针、指针用了行号、标题找不到，直接退出，不生成 brief。
// 不算哈希也不比对正文：这些文件一直在更新，写死任何一版都会立刻过期。
function normaliseRequirements(value) {
  if (!Array.isArray(value) || value.length === 0) {
    console.error('requirements 为空：派发至少需要一条带原件指针的需求');
    process.exit(1);
  }
  return value.map((item, index) => {
    if (typeof item === 'string') {
      console.error(`requirements[${index}] 只是摘要或裸字符串：必须给 {source, intent}；`
        + '没有原件指针就说不清执行者该去哪读原文，摘要不得派发');
      process.exit(1);
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      console.error(`requirements[${index}] 不是对象`);
      process.exit(1);
    }
    const missing = ['source', 'intent']
      .filter((key) => typeof item[key] !== 'string' || !item[key].trim());
    if (missing.length) {
      console.error(`requirements[${index}] 缺 ${missing.join('、')}：需求必须同时带原件标题指针与意图一句`);
      process.exit(1);
    }
    // 指针只认标题：md 的标题就是用来定位的。行号会随任何一次编辑漂移；
    // 哈希也一并去掉——这些文件一直在更新，写死的哈希永远过期，白花计算。
    const source = item.source.trim();
    const linePointer = /^[^#]+:\d+(?:-\d+)?$/.test(source)
      || /^[^#]+#L\d+(?:[-–]L?\d+)?$/i.test(source);
    if (linePointer) {
      console.error(`requirements[${index}] 用了行号指针：${source}；行号会漂，请改用标题指针（文件.md#标题）`);
      process.exit(1);
    }
    if (!/^[^#]+#[^\s].*$/.test(source)) {
      console.error(`requirements[${index}] 的 source 不是「文件.md#标题」形式的标题指针：${source}`);
      process.exit(1);
    }
    return { ...item, source };
  });
}

// 逐条核对：指针能读到文件，且那个标题真的存在。
// 只核「指得到」，不核「内容是什么」——内容是执行者自己去读的。

// 上游证据必须真的产生于上一步执行时，不是收口补录。
// 判法只认三件：文件能读、有 dispatch_id、有执行时的 observed_at。
// 补录件要么没有 dispatch_id，要么 observed_at 晚于它自称的派发时刻，两者都拒。
function verifyUpstreamEvidence(ref, repoRoot) {
  if (!ref || typeof ref !== 'string' || !ref.trim()) {
    console.error('upstream_evidence 为空：派发必须接上一步的真实证据');
    process.exit(1);
  }
  const abs = path.isAbsolute(ref) ? ref : path.resolve(repoRoot, ref);
  if (!fs.existsSync(abs)) {
    console.error(`upstream_evidence 读不到：${ref}；没有上一步证据就不派发，避免在断链上继续`);
    process.exit(1);
  }
  let body;
  try {
    body = fs.readFileSync(abs, 'utf8');
  } catch (error) {
    console.error(`upstream_evidence 不可读：${ref}：${error.message}`);
    process.exit(1);
  }
  if (!body.trim()) {
    console.error(`upstream_evidence 是空文件：${ref}；空文件不等于执行过`);
    process.exit(1);
  }
  // 回执可能是纯文本，也可能是 JSON。JSON 里是 "dispatch_id": "x" ——
  // 原来只写 `dispatch_id\s*[:：]` 会卡在 id 与冒号之间的那个引号上，
  // 于是合法 JSON 回执被判成「没有派发标识」并退非零（P21 陌生人回放实测到）。
  // 这里允许两侧各有一个可选引号，并让捕获止于引号/逗号/空白。
  const idMatch = /"?dispatch_id"?\s*[:：]\s*"?([^"\s,}]+)/.exec(body);
  // A real review run is the other dispatch channel: it records a runtime_id and
  // started_at in its own original (wh-review-result.v1). Accept that identifier
  // as an equivalent upstream source instead of pretending only dispatch.mjs
  // produces provenance. Shape-and-mtime only; see the note below.
  let reviewRun = null;
  if (!idMatch) {
    try { reviewRun = JSON.parse(body); } catch { reviewRun = null; }
    const STATUSES = ['available', 'available-with-failures', 'unavailable', 'incomplete'];
    // Location is part of the shape: the single review-record producer writes
    // originals under the task's quality/reviews/. A review-shaped JSON dropped
    // anywhere else is not that producer's original.
    const underReviewDir = abs.split(path.sep).join('/').includes('/quality/reviews/');
    if (!underReviewDir || !reviewRun || reviewRun.version !== 'wh-review-result.v1'
        || !STATUSES.includes(reviewRun.status) || !Array.isArray(reviewRun.findings)
        || typeof reviewRun.runtime_id !== 'string' || !reviewRun.runtime_id.trim()) reviewRun = null;
  }
  if (!idMatch && !reviewRun) {
    console.error(`upstream_evidence 没有派发标识（dispatch_id）或审查运行标识（review runtime_id）：${ref}；两样都没有多半是收口补录，不收`);
    process.exit(1);
  }
  const observedMatch = /observed_at\s*[:：]\s*(\S+)/.exec(body);
  const observedText = observedMatch?.[1] ?? reviewRun?.started_at ?? null;
  if (!reviewRun && !observedMatch) {
    console.error(`upstream_evidence 没有 observed_at：${ref}；没有执行时刻就分不清是执行还是补录`);
    process.exit(1);
  }
  if (reviewRun && typeof observedText !== 'string') {
    console.error(`upstream_evidence 的审查原件没有 started_at：${ref}`);
    process.exit(1);
  }
  const observed = Date.parse(observedText);
  if (Number.isNaN(observed)) {
    console.error(`upstream_evidence 的 observed_at 不是时间：${observedMatch[1]}；${ref}`);
    process.exit(1);
  }
  const stat = fs.statSync(abs);
  if (observed < stat.mtimeMs - 24 * 60 * 60 * 1000) {
    console.error(`upstream_evidence 自称 ${observedText} 却明显晚于写入：${ref}；补录件不收`);
    process.exit(1);
  }
  return { ref, dispatchId: idMatch?.[1] ?? reviewRun.runtime_id, observedAt: observedText, abs };
}

function verifyRequirementOrigin(row, repoRoot) {
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT;
  const cut = row.source.indexOf('#');
  const rel = row.source.slice(0, cut);
  const wanted = row.source.slice(cut + 1).trim();
  // 材料根分工沿既有规则：quality/ 从认证任务根读，其余从工作树根读。
  const base = rel.startsWith('quality/') && taskRoot ? taskRoot : repoRoot;
  const abs = path.resolve(base, rel);
  let bytes;
  try { bytes = fs.readFileSync(abs); } catch (error) {
    console.error(`原件指针不可解析：${rel}（${error.message}）；给不出能读到的指针不得派发`);
    process.exit(1);
  }
  // 只核「这个标题在不在」。不算哈希、不比对正文、不看行数：
  // 这些文件一直在更新，写死任何一版都会立刻过期。
  const text = bytes.toString('utf8');
  const headings = text.split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/<[^>]+>/g, '').replace(/\s*#*\s*$/, '').trim());
  // 只认完整标题或具名锚。前缀匹配会把截断标题放过去（#U-03 命中 #U-030）。
  const hit = headings.some((heading) => heading === wanted)
    || text.includes(`<a id="${wanted}"`)
    || text.includes(`{#${wanted}}`);
  if (!hit) {
    console.error(`原件指针的标题不存在：${rel} 里找不到标题「${wanted}」；`
      + `现有标题：${headings.slice(0, 12).join(' / ')}${headings.length > 12 ? ' …' : ''}`);
    process.exit(1);
  }
  return { ...row, ref: row.source };
}

// P21/T005（N-030／N-031／N-032）：意图门。派发前必须能读到真正的意图，
// 不是一句换说法的复述。判据正文只在 skills/task-breakdown/SKILL.md#intent-translation。
// 机器只核形状：四件在不在、是不是空的、是不是只有占位词；内容是别人读的。
const INTENT_PIECES = ['根本问题', '什么才算真被解决', '理解错的样子', '预期方案'];
const INTENT_PLACEHOLDERS = new Set(['无', '待定', 'tbd', 'todo', 'na', 'n/a', '同上', '见上', '暂无', '待补', '略', '']);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function intentPieceBody(text, piece) {
  const lines = text.split(/\r?\n/);
  const label = new RegExp(`^(?:#{1,6}\\s*|[-*]\\s+|\\*\\*)?${escapeRegExp(piece)}(?:\\*\\*)?\\s*[：:]?\\s*(.*)$`);
  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index].replace(/^\s*>\s?/, '').trim();
    const hit = label.exec(raw);
    if (!hit) continue;
    const parts = [hit[1]];
    for (let next = index + 1; next < lines.length; next += 1) {
      const line = lines[next].replace(/^\s*>\s?/, '').trim();
      if (!line || /^#{1,6}\s/.test(line) || INTENT_PIECES.some((name) => line.startsWith(name) || line.startsWith(`**${name}**`))) break;
      parts.push(line);
    }
    return parts.join(' ').trim();
  }
  return null;
}

// 被门按声明跳过的方法节指针：派发末尾打印一次，让「跳过」可见而不是静默。
const INTENT_GATE_SKIPPED = [];

function verifyIntentPieces(row) {
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT;
  const cut = row.source.indexOf('#');
  const rel = row.source.slice(0, cut);
  // 本门判的是「意图原件」。指到 skills/ 或 workflows/ 的是**方法节指针**，不是意图原件。
  // 2026-12-04 P21 同源审查 F2：原实现对这类指针 `return null`（静默放行），等于「指到方法节就免检」——
  // 那让门可以被一句话绕过。改法：**显式分类，不静默**。
  //   · 行里若直接带意图四件正文（`intent` 字段非空），本门不看指针，直接按四件判；
  //   · 只给方法节指针、又不带正文 → 记「未声明意图原件」，**由调用方决定**（`enforceIntentGate` 里报 exit 1），
  //     不在这里静默返回 null。
  if (rel.startsWith('skills/') || rel.startsWith('workflows/')) {
    // 方法节指针是**导航**，不是需求意图原件：本门按声明跳过它，并**留一条可读的跳过原因**，
    // 不静默（原实现直接 return null 且不说明，读的人不知道它被跳过）。
    // 判据正文见 skills/task-breakdown/SKILL.md#intent-translation「适用范围」。
    if (typeof INTENT_GATE_SKIPPED === 'object') INTENT_GATE_SKIPPED.push(rel);
    return null;
  }
  const base = rel.startsWith('quality/') && taskRoot ? taskRoot : repoRootOf();
  let text;
  try { text = fs.readFileSync(path.resolve(base, rel), 'utf8'); }
  catch {
    // 读不到原件的指针不能算合格：原实现 `return null` 会让「指向一个不存在的文件」直接过门。
    // 2026-12-04 P21 同源审查 F2 的另一半。缺件按四件全缺报，与「文件存在但四件不齐」同样处理。
    return [`意图原件读不到（${rel}）：指向的文件不存在或不可读，四件无从核对`];
  }
  return intentGapsFor(text);
}

// 四件判据只此一处：给定一段正文（意图原件或行内 intent），返回缺件/空件/占位词清单。
function intentGapsFor(text) {
  const gaps = [];
  for (const piece of INTENT_PIECES) {
    const body = intentPieceBody(text, piece);
    if (body === null) gaps.push(`${piece}（缺件）`);
    else if (!body) gaps.push(`${piece}（空件）`);
    else if (INTENT_PLACEHOLDERS.has(body.replace(/[\s`*_>#\-—:：。，,、]/g, '').toLowerCase())) gaps.push(`${piece}（只有占位词）`);
  }
  return gaps;
}

function repoRootOf() {
  return process.env.WORKFLOWHUB_REPO_ROOT ? path.resolve(process.env.WORKFLOWHUB_REPO_ROOT) : process.cwd();
}

function enforceIntentGate(rows, repoRoot) {
  for (const row of rows) {
    const gaps = verifyIntentPieces(row, repoRoot);
    if (gaps === null) continue;
    if (gaps.length) {
      console.error(`INTENT_GATE_UNQUALIFIED: ${row.source} 的意图不合格，缺 ${gaps.join('、')}；`
        + '按 skills/task-breakdown/SKILL.md#intent-translation 的四件补齐后重派，不拿不合格意图开工');
      process.exit(1);
    }
  }
  if (INTENT_GATE_SKIPPED.length) {
    console.error(`INTENT_GATE_SKIPPED: ${INTENT_GATE_SKIPPED.length} 条来源是方法节指针（不是意图原件），本门按声明跳过：${INTENT_GATE_SKIPPED.join('、')}`);
  }
}

function renderRequirement(row) {
  // 只印编号、指针与意图。旧包的 raw 是另一种摘要，保留字段但不渲染。
  const out = [`### ${row.requirement_id ?? '需求'}`, ''];
  out.push(`- **去这里读原件**：\`${row.source}\``);
  out.push(`- **意图（是翻译，不是原文）**：${row.intent}`);
  out.push('');
  return out.join('\n');
}

const HANDOFF = `回传固定六项：任务；结论与状态；已做与未做；产物或原件引用（路径，或原件标题指针）；
失败与限制；下一消费者动作。不整份继承父会话，只拿本角色摘要与原件指针。`;

const ROLE_BRIEFS = {
  'decision-maker': { complex: true },
  'spec-maker': {
    unit: 'spec-maker',
    methods: ['skills/spec-maker/SKILL.md#ordinary-package-work', 'skills/spec-specify/SKILL.md', 'skills/wh-review/SKILL.md#author-review-dispatch'],
    duties: [
      '读本包上下文、共享 `spec.md` 与 `skills/spec-maker/SKILL.md#ordinary-package-work`，续写本包规格增量草稿（spec-delta）；共享 `spec.md` 骨架与 `phases/index.md` 由主会话独写，本实例不代改。',
      '按 `skills/spec-plan/SKILL.md` 与 `skills/unit-kernel/SKILL.md#三段式判据` 写独立 Phase 卡：纵切结果、声明写集、三段式判据与首卡回读指针，只声明本包可独立验收与回退的范围。',
      '产物就绪后按 `skills/wh-review/SKILL.md#author-review-dispatch` 自派同源与异源两路审查（规格审与细节审），在本实例内修订并保留审查原件；真歧义交主会话用 talk 问一次。',
    ],
    outputs: [
      '规格增量草稿：`${output}/spec-delta.md`',
      '独立 Phase 卡：`${output}/phase-card.md`',
      '自派同源与异源审查原件：按 `skills/wh-review/SKILL.md#author-review-dispatch` 落 `quality/reviews/`',
    ],
  },
  'task-maker': {
    unit: 'task-maker',
    methods: ['skills/task-maker/SKILL.md#expand-task-section', 'skills/task-maker/SKILL.md#per-package-landing', 'skills/spec-task/SKILL.md', 'skills/wh-review/SKILL.md#author-review-dispatch'],
    duties: [
      '读已确认 PRD 地图行、共享规格与本包上下文，按 `skills/task-maker/SKILL.md#expand-task-section` 展开本包任务细节。',
      '按 `skills/task-maker/SKILL.md#per-package-landing` 只写本包任务文件：六字段、四行验收、前置供件指针，不另建第二份索引。',
      '产物就绪后按 `skills/wh-review/SKILL.md#author-review-dispatch` 自派同源与异源两路审查，在本实例内修订并保留审查原件。',
    ],
    outputs: [
      '本包任务文件：按上下文包声明路径落盘',
      '自派同源与异源审查原件：按 `skills/wh-review/SKILL.md#author-review-dispatch` 落 `quality/reviews/`',
    ],
  },
  'phase-maker': {
    unit: 'phase-maker',
    methods: ['skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md#three-part', 'skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md#八步', 'skills/wh-review/SKILL.md#author-review-dispatch'],
    duties: [
      '读已确认方向、共享规格与本包上下文，按 `skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md#three-part` 写独立 Phase 卡：纵切结果、写集与接口边界、三段式判据。',
      '把首卡交未参与写卡的独立读者按公开入口回读，记录读到的首个指针与真实步骤名称。',
      '产物就绪后按 `skills/wh-review/SKILL.md#author-review-dispatch` 自派同源与异源两路审查，在本实例内修订并保留审查原件。',
    ],
    outputs: [
      '独立 Phase 卡：按上下文包声明路径落盘',
      '首卡回读与自派审查原件：按 `skills/wh-review/SKILL.md#author-review-dispatch` 落盘',
    ],
  },
  dev: {
    unit: 'dev',
    methods: ['workflows/build-code/references/phase-roles.md#开发上下文', 'skills/run-phase/SKILL.md'],
    duties: [
      '读当前 Phase 卡、共享规格与上下文包列出的原件，只在声明写集内做最小纵切实现；写集外文件不动，缺前置供件即停并回报主会话。',
      '先写能复现目标失败的测试再实现，跑本步声明的测试命令，保留真实退出码与原输出；不吞异常、不伪造通过。',
      '实现与自测就绪后明确通知实现就绪（写清改动文件、测试原件与未清缺口），随即由本开发执行者自派独立测试；测试明确回报后再由本执行者自派独立审查，普通 finding 回同一开发上下文查因修复，受影响面复测交同一测试上下文。',
    ],
    outputs: [
      '声明写集内的代码与测试改动',
      '就绪回报：改动清单、测试捕获回执与未清缺口',
    ],
  },
  test: {
    unit: 'test',
    readOnly: true,
    methods: ['workflows/build-code/references/phase-roles.md', 'skills/backend-testing/SKILL.md#自动作业与对外传输'],
    duties: [
      '只读当前 Phase 卡、真实差异（`git diff`）与受影响文件，核对测试范围；不改实现、不写修复、不读开发者未落盘的判断。',
      '按 Phase 卡声明的测试命令，经认证 `node tools/cli/stage-runtime.mjs verify --action=execute` 捕获执行，保留真实退出码、`receipt_ref` 与原输出；命令退 0 也要逐条对照验收判真假。',
      '把通过、失败、未测与限制直接回开发（附命令、receipt_ref 与失败原件）；开发修复后，受影响面的复测由开发派回同一测试上下文，复测后重新明确回报。',
    ],
    outputs: [
      '独立测试回传：逐条验收结论、认证捕获 receipt_ref、失败与限制（直接回开发）',
    ],
  },
  review: {
    unit: 'review',
    readOnly: true,
    methods: ['workflows/build-code/references/phase-roles.md', 'skills/review/SKILL.md', 'skills/simplicity-guard/SKILL.md'],
    duties: [
      '只读当前 Phase 卡、真实差异（`git diff`）、涉及模块与消费者及项目规范（目标仓 `AGENTS.md` 与 `specs/` 适用域规则），不改任何文件。',
      '独立审正确性、写集边界、真实消费者、兼容与测试强度，按阻塞与建议分级给 findings，每条带文件位置、证据与后果；不拿字段齐备当审过。',
      '把 findings 与审查范围直接回开发；不改卡、不代修、不冒称异源结论。',
    ],
    outputs: [
      '独立代码审查回传：findings（阻塞/建议、位置、证据）与覆盖范围（直接回开发）',
    ],
  },
};

function usage(reason) {
  if (reason) console.error(reason);
  console.error('usage: node tools/cli/dispatch-package.mjs <package-context.json> [--out <dir>] [--check] [--role=<role>] [--target-commit=<sha>]');
  process.exit(2);
}

function list(value) {
  const items = Array.isArray(value) ? value : [value];
  return items.map((item) => `- ${item}`).join('\n');
}

function parseArgs(argv) {
  const positional = [];
  let outDir = null;
  let check = false;
  let role = null;
  let targetCommit = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out') {
      const next = argv[index + 1];
      if (next === undefined || next.startsWith('--')) {
        usage('--out 缺值：后面必须是输出目录，不能是另一个开关');
      }
      outDir = next;
      index += 1;
      continue;
    }
    if (arg === '--check') {
      check = true;
      continue;
    }
    if (arg === '--role' || arg.startsWith('--role=') || arg === '--target-commit' || arg.startsWith('--target-commit=')) {
      const key = arg.startsWith('--role') ? 'role' : 'target-commit';
      let value;
      if (arg.includes('=')) value = arg.slice(arg.indexOf('=') + 1);
      else {
        value = argv[index + 1];
        if (value === undefined || value.startsWith('--')) usage(`--${key} 缺值`);
        index += 1;
      }
      if (key === 'role') role = value; else targetCommit = value;
      continue;
    }
    if (arg.startsWith('--')) usage(`未知参数 ${arg}`);
    positional.push(arg);
  }
  if (positional.length === 0) usage('缺上下文包路径');
  if (positional.length > 1) usage(`多余位置参数：${positional.slice(1).join(' ')}；一次只读一个包`);
  if (check && outDir !== null) usage('--check 只核不写，不得与 --out 同用');
  if (check && (role !== null || targetCommit !== null)) usage('--check 只核不写，不得带 --role／--target-commit');
  if (role === null && targetCommit !== null) usage('未指定 --role 时不接受 --target-commit');
  if (role !== null && !Object.hasOwn(ROLE_BRIEFS, role)) usage(`--role 只能是 ${Object.keys(ROLE_BRIEFS).join('／')}，收到 ${role}`);
  if (role !== null && ['dev', 'review', 'test'].includes(role) && targetCommit === null) usage(`--role=${role} 必须同时给 --target-commit`);
  if (targetCommit !== null && !/^[a-f0-9]{7,64}$/.test(targetCommit)) usage(`--target-commit 不是真实提交：${targetCommit}`);
  return { ctxArg: positional[0], outDirArg: outDir, check, role, targetCommit };
}

function resolvePackagePath(arg) {
  const fromCwd = path.resolve(arg);
  if (fs.existsSync(fromCwd)) return fromCwd;
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT;
  if (taskRoot) {
    const fromTask = path.resolve(taskRoot, arg);
    if (fs.existsSync(fromTask)) return fromTask;
  }
  console.error(`读不到上下文包：${arg}；先按 cwd 找，再按 WORKFLOWHUB_TASK_ROOT 找，都没有`);
  process.exit(2);
}

// 任务根：从输出目录向上找到同时有 task.json 与 facts.jsonl 的那一层。回执里的
// brief 出处写成任务根相对路径，任务目录被整体复制或搬走后仍可核。
function taskRootOf(dir) {
  let current = path.resolve(dir);
  for (;;) {
    if (fs.existsSync(path.join(current, 'task.json')) && fs.existsSync(path.join(current, 'facts.jsonl'))) return current;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

function briefRefsOf(files, taskRoot) {
  const values = Object.values(files);
  if (!taskRoot) return values;
  return values.map((file) => {
    const rel = path.relative(taskRoot, file);
    return rel && !rel.startsWith('..') ? rel.split(path.sep).join('/') : file;
  });
}

// 整批 brief 先在 outDir 之外的暂存目录写全，再整批发布；任一份失败不碰旧 brief，
// 单角色批次同时把旧复杂批次的审查 brief 移入备份，成功后清除、回滚时恢复。
const BRIEF_NAMES = ['executor-brief.md', 'reviewer-brief.md', 'heterologous-brief.md'];

function publishBriefs(outDir, batch) {
  const parent = path.dirname(outDir);
  fs.mkdirSync(parent, { recursive: true });
  const stage = fs.mkdtempSync(path.join(parent, '.dispatch-'));
  const backup = path.join(stage, '.previous');
  const outDirExisted = fs.existsSync(outDir);
  let keepStage = false;
  try {
    for (const [name, body] of Object.entries(batch)) {
      fs.writeFileSync(path.join(stage, name), body);
    }
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(backup);
    const moved = [];
    const placed = [];
    try {
      for (const name of [...new Set([...BRIEF_NAMES, ...Object.keys(batch)])]) {
        const target = path.join(outDir, name);
        if (fs.existsSync(target)) {
          fs.renameSync(target, path.join(backup, name));
          moved.push(name);
        }
      }
      for (const name of Object.keys(batch)) {
        fs.renameSync(path.join(stage, name), path.join(outDir, name));
        placed.push(name);
      }
    } catch (error) {
      const rollbackErrors = [];
      for (const name of placed.reverse()) {
        try { fs.rmSync(path.join(outDir, name), { force: true }); }
        catch (rollbackError) { rollbackErrors.push(`删除新 ${name} 失败：${rollbackError.message}`); }
      }
      for (const name of moved) {
        try { fs.renameSync(path.join(backup, name), path.join(outDir, name)); }
        catch (rollbackError) { rollbackErrors.push(`恢复旧 ${name} 失败：${rollbackError.message}`); }
      }
      if (rollbackErrors.length) {
        keepStage = true;
        error.message = `${error.message}；回滚未完全成功（${rollbackErrors.join('；')}）；旧件备份保留在 ${stage}`;
      }
      throw error;
    }
  } catch (error) {
    if (!outDirExisted) {
      try { fs.rmdirSync(outDir); }
      catch { /* 目录可能已非空或回滚保留了备份；不掩盖原失败 */ }
    }
    throw error;
  } finally {
    // 回滚未完成时保留 stage 里的 .previous，不能删掉唯一的旧件备份。
    if (!keepStage) fs.rmSync(stage, { recursive: true, force: true });
  }
}


// P8/T023 — new-shape contexts are the ones that declare any of the dispatch
// input fields (or schema_version 2). Old-shape contexts keep the historical
// three-item upstream check; a new-shape context must carry every input, and a
// missing one refuses before any directory or brief is created.
const NEW_SHAPE_KEYS = ['prior_qa', 'first_unit', 'no_questions', 'triage', 'reflection', 'unit_reflection', 'context_consumption', 'method_refs', 'dispatch_budget'];
const TRIAGE_DISPOSITIONS = ['仓库能答', '能定向运行', '要外部供件', '只有用户能答'];
const CONSUMPTION_COLUMNS = ['原文句', '技能节', '角色', '原件', '读者', '失败验收'];
const CONSUMPTION_VERDICTS = ['接住', '降级'];
const PLACEHOLDER = /(?:\{[^}]*\}|<[^<>]*待[^<>]*>|\bTBD\b|\bTODO\b|待填|占位)/u;
const METHOD_REFS = 'skills/backend-testing/SKILL.md#自动作业与对外传输';

function refuse(code, message) {
  console.error(`${code}: ${message}`);
  process.exit(1);
}

function isNewShape(ctx) {
  if (Number(ctx.schema_version) >= 2) return true;
  return NEW_SHAPE_KEYS.some((key) => Object.prototype.hasOwnProperty.call(ctx, key));
}

function resolveInputRef(ref, roots) {
  if (typeof ref !== 'string' || !ref.trim()) return null;
  const candidates = path.isAbsolute(ref) ? [ref] : roots.map((root) => path.resolve(root, ref));
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function readInputRef(ref, roots, label) {
  const abs = resolveInputRef(ref, roots);
  if (!abs) refuse('INPUT_UNREADABLE', `${label} 读不到：${ref}`);
  let body;
  try { body = fs.readFileSync(abs, 'utf8'); } catch (error) { refuse('INPUT_UNREADABLE', `${label} 不可读：${ref}：${error.message}`); }
  if (!body.trim()) refuse('INPUT_EMPTY', `${label} 是空文件：${ref}；空文件不等于执行过`);
  return body;
}

function pointerParts(ref) {
  const cut = String(ref ?? '').indexOf('#');
  return cut < 0 ? { file: String(ref ?? ''), heading: null } : { file: String(ref).slice(0, cut), heading: String(ref).slice(cut + 1) };
}

function headingExists(body, wanted) {
  const headings = String(body).split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/<[^>]+>/g, '').trim());
  return headings.some((heading) => heading === wanted) || String(body).includes(`<a id="${wanted}"`) || String(body).includes(`{#${wanted}}`);
}

// A pointer with a heading must resolve to that heading, not just to the file.
function readSection(ref, roots, label) {
  const { file, heading } = pointerParts(ref);
  const body = readInputRef(file, roots, label);
  if (heading && !headingExists(body, heading)) refuse('INPUT_UNREADABLE', `${label} 的标题不存在：${ref}`);
  return body;
}

function sectionBody(body, heading) {
  if (!heading) return body;
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const lines = String(body).split(/\r?\n/);
  const start = lines.findIndex((line) => new RegExp(`^#{1,6}\\s+${escaped}\\s*$`, 'u').test(line.trim()));
  if (start < 0) return '';
  const out = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^#{1,6}\s+/.test(lines[index])) break;
    out.push(lines[index]);
  }
  return out.join('\n');
}

function verifyPriorQa(priorQa, roots) {
  if (!priorQa || typeof priorQa !== 'object') refuse('PRIOR_QA_MISSING', '有前序单元却缺上一批问答四列；四列由 make-decision 问答批次产出，不能空');
  if (priorQa.no_questions === true) {
    const triage = Array.isArray(priorQa.triage) ? priorQa.triage : [];
    if (!triage.length) refuse('TRIAGE_MISSING', 'no_questions 批必须给出四类去向的分诊依据');
    for (const row of triage) {
      if (!TRIAGE_DISPOSITIONS.includes(row?.disposition)) refuse('TRIAGE_MISSING', `分诊去向不是四类之一：${row?.disposition ?? '缺'}`);
      if (row.disposition === '只有用户能答') refuse('TRIAGE_USER_ONLY_IN_NO_QUESTIONS', '分诊说只有用户能答，就不能写 no_questions');
      if (!resolveInputRef(row.basis_ref, roots)) refuse('TRIAGE_BASIS_UNREADABLE', `分诊依据读不到：${row.basis_ref ?? '缺'}`);
    }
    return { noQuestions: true, rows: [], triage };
  }
  const original = readInputRef(priorQa.batch_ref, roots, 'prior_qa.batch_ref');
  let batch;
  try { batch = JSON.parse(original); } catch (error) { refuse('PRIOR_QA_WRONG_BATCH', `prior_qa.batch_ref 不是 JSON：${error.message}`); }
  if (!priorQa.batch_id || priorQa.batch_id !== batch?.batch_id) refuse('PRIOR_QA_WRONG_BATCH', `上下文批号 ${priorQa.batch_id ?? '缺'} 与原批 ${batch?.batch_id ?? '缺'} 不一致`);
  const rows = Array.isArray(priorQa.rows) ? priorQa.rows : [];
  if (!rows.length) refuse('PRIOR_QA_EMPTY', '有提问却整批问答 0 行；空批次不等于没问过');
  const originalRows = Array.isArray(batch?.rows) ? batch.rows : [];
  if (originalRows.length && (originalRows.length !== rows.length || originalRows.some((row, index) => row?.question !== rows[index]?.question))) {
    refuse('PRIOR_QA_WRONG_BATCH', '上下文里的问答行与原批不是同一批');
  }
  const COLUMN_NAMES = { question: '原问题', type: '类型', status: '答或未答', landing: '落点' };
  for (const [index, row] of rows.entries()) {
    for (const [key, name] of Object.entries(COLUMN_NAMES)) {
      if (typeof row?.[key] !== 'string' || !row[key].trim()) refuse('PRIOR_QA_MISSING_COLUMN', `第 ${index + 1} 题缺「${name}」列（${key}）`);
    }
    if (!['答', '未答'].includes(row.status)) refuse('PRIOR_QA_MISSING_COLUMN', `第 ${index + 1} 题的「答或未答」不是 答／未答`);
    if (row.status === '答' && (typeof row.answer !== 'string' || !row.answer.trim())) refuse('PRIOR_QA_MISSING_COLUMN', `第 ${index + 1} 题标了答却没有答复原文`);
    for (const field of ['question', 'type', 'answer', 'landing']) {
      if (typeof row[field] === 'string' && PLACEHOLDER.test(row[field])) refuse('PRIOR_QA_PLACEHOLDER', `第 ${index + 1} 题的「${field}」含占位符；答复原文或落点取不到就写未取得与提供者`);
    }
    if (!/^索引行[：:]/u.test(row.landing.trim())) {
      const landingFile = pointerParts(row.landing).file;
      if (!resolveInputRef(landingFile, roots)) refuse('PRIOR_QA_LANDING_UNREADABLE', `第 ${index + 1} 题的落点不可读：${row.landing}`);
    }
  }
  return { noQuestions: false, rows, triage: Array.isArray(priorQa.triage) ? priorQa.triage : [] };
}

function verifyTriage(triage, prior, roots) {
  const rows = Array.isArray(triage) ? triage : [];
  if (prior.noQuestions) return prior.triage;
  for (const [index, row] of prior.rows.entries()) {
    const hit = rows.find((item) => item?.question === row.question);
    if (!hit) refuse('TRIAGE_MISSING', `第 ${index + 1} 题没有四类去向分诊：${row.question}`);
    if (!TRIAGE_DISPOSITIONS.includes(hit.disposition)) refuse('TRIAGE_MISSING', `分诊去向不是四类之一：${hit.disposition ?? '缺'}`);
    if (hit.disposition === '仓库能答') refuse('TRIAGE_REPO_ANSWERABLE_ASKED', `第 ${index + 1} 题分诊为仓库能答，却仍进了问题卡：${row.question}`);
    if (!resolveInputRef(hit.basis_ref, roots)) refuse('TRIAGE_BASIS_UNREADABLE', `第 ${index + 1} 题的分诊依据读不到：${hit.basis_ref ?? '缺'}`);
  }
  return rows;
}

function verifyContextConsumption(value, roots) {
  const rows = Array.isArray(value) ? value : [];
  if (rows.length !== CONSUMPTION_COLUMNS.length) refuse('CONTEXT_CONSUMPTION_INVALID', `context_consumption 必须正好六列，实际 ${rows.length} 行`);
  const seen = new Set();
  for (const row of rows) {
    if (!CONSUMPTION_COLUMNS.includes(row?.column)) refuse('CONTEXT_CONSUMPTION_INVALID', `列名不是六列之一：${row?.column ?? '缺'}`);
    if (seen.has(row.column)) refuse('CONTEXT_CONSUMPTION_INVALID', `列名重复：${row.column}`);
    seen.add(row.column);
    for (const key of ['read_by', 'ref']) {
      if (typeof row?.[key] !== 'string' || !row[key].trim()) refuse('CONTEXT_CONSUMPTION_INVALID', `${row.column} 列缺 ${key}`);
    }
    if (['已读', '相关人', '团队', '实施者'].includes(row.read_by.trim())) refuse('CONTEXT_CONSUMPTION_INVALID', `${row.column} 列的 read_by 是角色名或空话：${row.read_by}`);
    if (!CONSUMPTION_VERDICTS.includes(row.verdict)) refuse('CONTEXT_CONSUMPTION_INVALID', `${row.column} 列的 verdict 是 ${row.verdict}；答不出即退 1，不能带着无法消费的列派发`);
    if (!resolveInputRef(pointerParts(row.ref).file, roots)) refuse('CONTEXT_CONSUMPTION_INVALID', `${row.column} 列的 ref 读不到：${row.ref}`);
  }
  return rows;
}

// 2026-11-29 退役：派发预算的 soft_min／hard_min／source 三个数字不再要求，
// brief 与 Phase 卡之间也不再逐字比对（`DISPATCH_BUDGET_MISSING`／`DISPATCH_BUDGET_UNBOUND` 同时删除）。
// 理由与来源见任务库 `quality/evidence/closeout/budget-retire/retirement.md`：
// 数字那半是卡上第二份拷贝、没有需求来源（`skills/spec-analyze/SKILL.md:180` 的无源增量判例）。
// 留下两件仍有源的东西：卡上派发与并行说明节的指针能打开、七步流程指针至少七步。
function verifyDispatchRefs(budget, roots) {
  const value = budget && typeof budget === 'object' ? budget : {};
  if (value.phase_card_ref) readSection(value.phase_card_ref, roots, 'dispatch_budget.phase_card_ref');
  if (!value.seven_steps_ref) refuse('SEVEN_STEPS_MISSING', 'brief 必须附七步流程指针');
  const sevenBody = readSection(value.seven_steps_ref, roots, 'dispatch_budget.seven_steps_ref');
  const seven = sectionBody(sevenBody, pointerParts(value.seven_steps_ref).heading);
  const steps = seven.split(/\r?\n/).filter((line) => /^\s*(?:\d+[.)、]|[-*])\s+\S/u.test(line));
  if (steps.length < 7) refuse('SEVEN_STEPS_MISSING', `七步流程指针只读到 ${steps.length} 步：${value.seven_steps_ref}`);
  return { steps, phaseCardRef: value.phase_card_ref ?? null, sevenStepsRef: value.seven_steps_ref };
}

function verifyMethodRefs(refs, roots) {
  const rows = Array.isArray(refs) ? refs : [];
  if (!rows.length) refuse('METHOD_REF_MISSING', 'brief 必须带方法节指针（至少「自动作业与对外传输」）；只写「已调用」不算');
  const resolved = [];
  for (const row of rows) {
    const ref = typeof row === 'string' ? row : row?.ref;
    if (!ref) refuse('METHOD_REF_MISSING', 'method_refs 的条目缺 ref');
    readSection(ref, roots, 'method_refs');
    resolved.push(ref);
  }
  if (!resolved.includes(METHOD_REFS)) refuse('METHOD_REF_MISSING', `method_refs 缺「自动作业与对外传输」方法节指针：${METHOD_REFS}`);
  return resolved;
}

function verifyUnitReflection(unitReflection, roots) {
  if (!unitReflection || typeof unitReflection !== 'object') refuse('UNIT_REFLECTION_MISSING', '有前序单元却缺上一单元复盘记录；下一单元派发被拒');
  const body = readInputRef(unitReflection.ref, roots, 'unit_reflection.ref');
  if (!/复盘/u.test(body)) refuse('UNIT_REFLECTION_MISSING', `单元复盘原件没有复盘内容：${unitReflection.ref}`);
  if (!/(?:问题|以前有没有|实际改了什么|怎么证明)/u.test(body)) refuse('UNIT_REFLECTION_MISSING', `单元复盘没有五问内容（问题／以前有没有／实际改了什么／怎么证明）：${unitReflection.ref}`);
  return { ref: unitReflection.ref, body };
}

function verifyReflection(reflection, roots) {
  if (!reflection || typeof reflection !== 'object') refuse('REFLECTION_MISSING', '有前序单元却缺上一批复盘；派发必须有复盘输入');
  const body = readInputRef(reflection.ref, roots, 'reflection.ref');
  return { ref: reflection.ref, body };
}

function verifyFirstUnit(firstUnit, roots) {
  if (!firstUnit || typeof firstUnit !== 'object') return null;
  const steps = readInputRef(firstUnit.steps_ref, roots, 'first_unit.steps_ref');
  let declared;
  try { declared = JSON.parse(steps); } catch (error) { refuse('FIRST_UNIT_CONTRADICTED', `steps_ref 不是 JSON：${error.message}`); }
  if (!Array.isArray(declared?.steps) || !declared.steps.length) refuse('FIRST_UNIT_CONTRADICTED', `steps_ref 没有步骤声明：${firstUnit.steps_ref}`);
  const historyBody = readInputRef(firstUnit.dispatch_history_ref, roots, 'first_unit.dispatch_history_ref');
  let history;
  try { history = JSON.parse(historyBody); } catch (error) { refuse('FIRST_UNIT_CONTRADICTED', `dispatch_history_ref 不是 JSON：${error.message}`); }
  const prior = Array.isArray(history?.prior_dispatches) ? history.prior_dispatches : null;
  if (prior === null) refuse('FIRST_UNIT_CONTRADICTED', `dispatch_history_ref 没有 prior_dispatches 事实：${firstUnit.dispatch_history_ref}`);
  if (prior.length > 0) refuse('FIRST_UNIT_CONTRADICTED', `真实派发记录已有 ${prior.length} 次前序派发，不能写成首次单元`);
  return { stepsRef: firstUnit.steps_ref, historyRef: firstUnit.dispatch_history_ref, steps: declared.steps };
}

function renderPriorSections({ prior, triage, reflection, unitReflection, firstUnit, consumption, dispatch, methods }) {
  const out = [];
  if (firstUnit) {
    out.push('## 首次单元，无上一单元复盘\n', `- 步骤声明：\`${firstUnit.stepsRef}\`（${firstUnit.steps.length} 步）`, `- 真实派发记录：\`${firstUnit.historyRef}\`（prior_dispatches: []）`, '');
    out.push('## 七步流程\n', dispatch.steps.map((line, index) => `${index + 1}. ${line.replace(/^\s*(?:\d+[.)、]|[-*])\s+/, '')}`).join('\n'), '');
    out.push('## 方法节\n', methods.map((ref) => `- \`${ref}\``).join('\n'), '');
    return out.join('\n');
  }
  if (prior.noQuestions) {
    out.push('## 本批无提问\n', '- 四类分诊依据（没有一题要用户答，故不建空问答批次）：', ...prior.triage.map((row) => `  - ${row.question} → ${row.disposition}（\`${row.basis_ref}\`）`), '');
  } else {
    out.push('## 上一批问答（四列：原问题／类型／答或未答／落点）\n');
    out.push('| 原问题 | 类型 | 答或未答 | 落点 |', '| --- | --- | --- | --- |');
    for (const row of prior.rows) out.push(`| ${row.question} | ${row.type} | ${row.status === '答' ? `答：${row.answer}` : '未答'} | ${row.landing} |`);
    out.push('', '## 真取舍分诊\n', ...triage.map((row) => `- ${row.question} → ${row.disposition}（依据：\`${row.basis_ref}\`）`), '');
  }
  out.push('## 上一批复盘\n', `原件：\`${reflection.ref}\``, '', reflection.body.trim(), '');
  out.push('## 上一单元复盘\n', `原件：\`${unitReflection.ref}\``, '', unitReflection.body.trim(), '');
  out.push('## 上下文消费（六列）\n', '| 列 | 谁读 | 原件 | 判词 |', '| --- | --- | --- | --- |',
    ...consumption.map((row) => `| ${row.column} | ${row.read_by} | \`${row.ref}\` | ${row.verdict} |`), '');
  out.push('', '## 七步流程\n', dispatch.steps.map((line, index) => `${index + 1}. ${line.replace(/^\s*(?:\d+[.)、]|[-*])\s+/, '')}`).join('\n'), '');
  out.push('## 方法节\n', methods.map((ref) => `- \`${ref}\``).join('\n'), '');
  return out.join('\n');
}

function verifyNewShape(ctx, roots) {
  const firstUnit = verifyFirstUnit(ctx.first_unit, roots);
  const prior = firstUnit ? { noQuestions: false, rows: [], triage: [] } : verifyPriorQa(ctx.prior_qa, roots);
  const triage = firstUnit ? [] : verifyTriage(ctx.triage, prior, roots);
  const reflection = firstUnit ? null : verifyReflection(ctx.reflection, roots);
  const unitReflection = firstUnit ? null : verifyUnitReflection(ctx.unit_reflection, roots);
  const consumption = verifyContextConsumption(ctx.context_consumption, roots);
  const methods = verifyMethodRefs(ctx.method_refs, roots);
  const dispatch = verifyDispatchRefs(ctx.dispatch_budget, roots);
  return { firstUnit, prior, triage, reflection, unitReflection, consumption, methods, dispatch };
}

// P3/FR-RULES-009 — 复杂路线新包派发前的同一前件核对。只对显式声明
// stage: "make-decision" 的上下文生效：方案调研出口同版认可、第 4 步拆包三节成形、
// 第 9 条展示与审查对象、本次派发授权。四件缺一即退出，不写 brief、不建目录。
// 其余路线与未声明阶段的上下文保持原行为（宿主没有统一派发拦截 API，由主会话
// 在自己的派发语句前读同一张卡）。
// A context that omits `stage` is not automatically exempt: when its requirement
// sources point at the task's decision-log (the make-decision package origin) or
// it already carries the P3 dispatch fields, treat it as a make-decision package
// and check the same preconditions. Explicit other stages stay untouched.
function isMakeDecisionDispatchContext(ctx) {
  if (ctx.stage === 'make-decision') return true;
  if (typeof ctx.stage === 'string' && ctx.stage.trim()) return false;
  const requirements = Array.isArray(ctx.requirements) ? ctx.requirements : [];
  if (requirements.some(row => typeof row?.source === 'string' && row.source.startsWith('decision-log.md'))) return true;
  return ctx.section9_review !== undefined || ctx.dispatch_authorization !== undefined;
}

const sha256 = value => createHash('sha256').update(value).digest('hex');

// R17/P25 — the planning route supplies four things to a package dispatch: the
// step-5 confirmation, the step-6 direction-review original, the two digests
// that bind them, and one disposition per finding. The route is decided first:
//   · task type reads 「规划任务」, or
//   · the pack explicitly declares `flow: "planning"` (or `planning: true`).
// The two P3 make-decision fields (`section9_review` +
// `dispatch_authorization`) are shared with the complex/ordinary research gate,
// so their presence alone is not a planning declaration: P3 fixtures without a
// task identity would otherwise be refused by the planning supply gate. A
// known other task type plus an explicit planning declaration is still a
// conflict, not a silent pass; when none of the above holds the old behaviour
// stays. Residual risk (owner=P25, confirmed 2026-12-14): a real planning package
// that omits both the task identity and `flow` will skip the supply gate; the
// recovery condition is making 任务身份 mandatory again.
function planningRoute(ctx, { repoRoot, taskRoot }) {
  const declaresPlanning = ctx.flow === 'planning' || ctx.planning === true;
  let taskType = 'unknown', manifest = null, materialRoot = null;
  if (taskRoot) {
    try {
      manifest = JSON.parse(fs.readFileSync(path.join(taskRoot, 'task.json'), 'utf8'));
      materialRoot = typeof manifest.workspace_root === 'string' && manifest.workspace_root
        ? path.join(manifest.workspace_root, 'specs', manifest.task_id)
        : path.join(repoRoot, 'specs', manifest.task_id);
      taskType = readTaskTypeFromDecisionLog(fs.readFileSync(path.join(materialRoot, 'decision-log.md'), 'utf8'));
    } catch { taskType = 'unknown'; manifest = null; materialRoot = null; }
  }
  const knownOther = taskType !== 'unknown' && taskType !== '规划任务';
  return {
    declaresPlanning, taskType, manifest, materialRoot,
    conflict: declaresPlanning && knownOther,
    planning: taskType === '规划任务' || declaresPlanning,
  };
}

function planningWorktreeRoot(manifest, repoRoot) {
  if (typeof manifest.workspace_root === 'string' && manifest.workspace_root) return manifest.workspace_root;
  if (typeof manifest.target_repo_root !== 'string' || !manifest.target_repo_root) return repoRoot;
  return path.resolve(path.dirname(manifest.target_repo_root), `${path.basename(manifest.target_repo_root)}-${manifest.task_id}`);
}

function reviewSupplyCandidates(taskRoot, taskId) {
  const dir = path.join(taskRoot, 'quality', 'reviews');
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter(name => name.endsWith('.json')).sort() : [];
  const records = [];
  for (const name of names) {
    let record;
    try { record = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')); }
    catch { continue; }
    if (!record || record.version !== 'wh-review-result.v1' || record.task_id !== taskId
        || record.review_track !== 'direction') continue;
    const binding = record.request?.subject?.planning_binding;
    if (!binding || typeof binding !== 'object' || Array.isArray(binding)) continue;
    records.push({ ref: `quality/reviews/${name}`, record, binding });
  }
  return records;
}

// Returns either { supply } (the two brief lines + the review status) or
// { refusal: {code, message} }. No directory is created on a refusal: the gate
// runs before `publishBriefs`.
function planningSupplyGaps(ctx, { repoRoot, route, taskRoot }) {
  if (!taskRoot || !route.manifest) {
    return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: '规划派发需要真实任务根与可读 task.json；没有它读不到第 5/6 步供件' } };
  }
  const manifest = route.manifest;
  const worktreeRoot = planningWorktreeRoot(manifest, repoRoot);
  const records = reviewSupplyCandidates(taskRoot, manifest.task_id);
  if (records.length === 0) {
    return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: '第 6 步方向审回件缺失：quality/reviews/ 没有带 request.subject.planning_binding 的 wh-review-result.v1 方向审记录' } };
  }
  if (records.length > 1) {
    return { refusal: { code: 'PLANNING_SUPPLY_REVIEW_AMBIGUOUS', message: `第 6 步方向审回件不唯一：${records.map(item => item.ref).join('、')}；不取最新也不取第一份` } };
  }
  const [{ ref: reviewRef, record, binding }] = records;
  let confirmationPath, outlinePath;
  try {
    confirmationPath = resolveMaterialRefPath({ ref: binding.confirmation_ref, taskRoot, worktreeRoot });
    outlinePath = resolveMaterialRefPath({ ref: binding.outline_ref, taskRoot, worktreeRoot });
  } catch (error) {
    return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `第 5 步确认 ref 无法按材料根归一：${error.message}` } };
  }
  let confirmationBytes, confirmation;
  try {
    confirmationBytes = fs.readFileSync(confirmationPath);
    confirmation = JSON.parse(confirmationBytes.toString('utf8'));
  } catch (error) {
    return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `第 5 步确认原件读不到：${binding.confirmation_ref}（${error.message}）` } };
  }
  if (typeof binding.confirmation_sha256 !== 'string' || binding.confirmation_sha256 !== sha256(confirmationBytes)) {
    return { refusal: { code: 'PLANNING_SUPPLY_CONFIRM_DRIFT', message: `第 5 步确认文件当前字节与方向审记录里的 confirmation_sha256 不相等：${binding.confirmation_ref}` } };
  }
  if (!confirmation || typeof confirmation !== 'object' || Array.isArray(confirmation)
      || confirmation.stage !== 'make-decision' || confirmation.decision !== 'approve-outline'
      || typeof confirmation.reply !== 'string' || !confirmation.reply.trim()) {
    return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `第 5 步确认必须是 make-decision / approve-outline（骨架确认）且有真实答复：${binding.confirmation_ref}` } };
  }
  const bound = (Array.isArray(confirmation.material_bindings) ? confirmation.material_bindings : [])
    .find(item => item && typeof item.ref === 'string' && path.resolve(item.ref) === outlinePath);
  if (!bound || typeof bound.sha256 !== 'string' || bound.sha256 !== binding.outline_sha256) {
    return { refusal: { code: 'PLANNING_SUPPLY_CONFIRM_DRIFT', message: `确认记录没有绑定本次方向审的大纲，或绑定摘要与记录里的 outline_sha256 不相等：${binding.outline_ref}` } };
  }
  // A review that could not run stays honest: it may pass the supply gate but the
  // brief must carry the status and the coverage limit instead of "通过".
  const status = typeof record.status === 'string' ? record.status : 'unknown';
  const statusCode = typeof record.error?.code === 'string' ? record.error.code : null;
  const findings = Array.isArray(record.findings) ? record.findings : [];
  // A review that could not run is allowed through with its coverage limit; its
  // partial findings are not a trusted terminal result, so the disposition
  // denominator (`validateReportableFindingDispositions`) does not apply.
  if (findings.length && !['unavailable', 'incomplete'].includes(status)) {
    const findingIds = findings.map((finding, index) => finding?.id ?? `finding-${index + 1}`);
    const dispositionRef = ctx.review_dispositions;
    if (typeof dispositionRef !== 'string' || !dispositionRef.trim()) {
      return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `第 6 步方向审有 ${findings.length} 条 finding（${findingIds.join('、')}），但上下文包没有给 review_dispositions（全部 finding 的逐项处置）` } };
    }
    const dispositionPath = path.isAbsolute(dispositionRef) ? dispositionRef : path.resolve(taskRoot, dispositionRef);
    let file;
    try { file = JSON.parse(fs.readFileSync(dispositionPath, 'utf8')); }
    catch (error) { return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `review_dispositions 读不到：${dispositionRef}（${error.message}）` } }; }
    if (!file || typeof file !== 'object' || typeof file.review_ref !== 'string' || !file.review_ref.trim() || !Array.isArray(file.items)) {
      return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `review_dispositions 形状不对：需要 {review_ref, items:[…五字段…]}（${dispositionRef}）` } };
    }
    if (file.review_ref !== reviewRef) {
      return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `review_dispositions 的 review_ref（${file.review_ref}）与本次方向审记录（${reviewRef}）不符` } };
    }
    let verdict;
    try {
      verdict = validateReportableFindingDispositions({ result: record, dispositions: file.items,
        authorizedRiskFindingIds: file.authorized_risk_finding_ids ?? [], userReply: file.user_reply });
    } catch (error) {
      return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `review_dispositions 校验失败：${error.message}` } };
    }
    if (verdict.missing_items.length) {
      return { refusal: { code: 'PLANNING_SUPPLY_UNMET', message: `第 6 步方向审的 finding 处置不齐：${verdict.missing_items.join('；')}` } };
    }
  }
  return { supply: {
    confirmation_ref: binding.confirmation_ref,
    confirmation_sha256: binding.confirmation_sha256,
    review_ref: reviewRef,
    status,
    ...(status === 'unavailable' || status === 'incomplete' ? { status_code: statusCode, coverage_ref: reviewRef } : {}),
  } };
}

function enforceMakeDecisionDispatchGate(ctx, { repoRoot, taskRootConn }) {
  const route = planningRoute(ctx, { repoRoot, taskRoot: taskRootConn });
  if (route.conflict) {
    refuse('PLANNING_ROUTE_CONFLICT', `任务类型「${route.taskType}」是已知的其它类型，却又声明了规划路线（flow/planning）；先改正路线声明再派发，未生成任何 brief`);
  }
  if (!isMakeDecisionDispatchContext(ctx) && !route.planning) return null;
  if (!route.planning && !taskRootConn) {
    console.error('DISPATCH_PRECONDITION_UNMET: make-decision 新包派发需要 WORKFLOWHUB_TASK_ROOT 指向当前任务根；未生成任何 brief');
    process.exit(1);
  }
  if (!taskRootConn) {
    const missing = planningSupplyGaps(ctx, { repoRoot, route, taskRoot: null });
    if (missing.refusal) refuse(missing.refusal.code, missing.refusal.message);
  }
  let supply = null;
  if (route.planning) {
    const outcome = planningSupplyGaps(ctx, { repoRoot, route, taskRoot: taskRootConn });
    if (outcome.refusal) refuse(outcome.refusal.code, `${outcome.refusal.message}；未生成任何 brief，也不建输出目录`);
    supply = outcome.supply;
  }
  if (isMakeDecisionDispatchContext(ctx)) {
    let manifest;
    try { manifest = JSON.parse(fs.readFileSync(path.join(taskRootConn, 'task.json'), 'utf8')); }
    catch (error) {
      console.error(`DISPATCH_PRECONDITION_UNMET: 读不到当前任务 task.json（${error.message}）；未生成任何 brief`);
      process.exit(1);
    }
    // The task's own workspace_root is authoritative; repoRoot is only a fallback
    // for a task that declares no workspace. Using repoRoot unconditionally breaks
    // when dispatch runs from the main repo while the task worktree is elsewhere.
    const materialRoot = typeof manifest.workspace_root === 'string' && manifest.workspace_root
      ? path.join(manifest.workspace_root, 'specs', manifest.task_id)
      : path.join(repoRoot, 'specs', manifest.task_id);
    const gaps = [
      // 启用日配置属于 workflowhub 安装包，不随目标仓走；这里用默认安装仓（与写入门一致），
      // 目标仓只提供材料根与拆包产物。
      ...solutionResearchGateGaps({ taskPath: taskRootConn, materialRoot }),
      ...breakdownArtifactCheck({ taskPath: taskRootConn, materialRoot }).gaps,
    ];
    const labelled = [
      ['section9_review', '第9条展示与审查对象原件'],
      ['dispatch_authorization', '本次派发授权原件'],
    ];
    for (const [key, label] of labelled) {
      if (typeof ctx[key] !== 'string' || !ctx[key].trim()) { gaps.push(`${label}未给（${key}）`); continue; }
      const abs = path.isAbsolute(ctx[key]) ? ctx[key] : path.resolve(taskRootConn, ctx[key]);
      if (!fs.existsSync(abs)) gaps.push(`${label}读不到：${ctx[key]}`);
    }
    if (gaps.length) {
      console.error(`DISPATCH_PRECONDITION_UNMET: make-decision 新包派发前未过共用方案调研出口或第 4 步完成卡：${gaps.join('；')}；未生成任何 brief，也不建输出目录`);
      process.exit(1);
    }
  }
  return supply;
}

// R13 — the internal research brief is the planning route's other "research
// start". A context pack that declares `input_gate` opts into the same same-version
// judgment as the external runner: the step-2 batch must be the version the pack
// was built from. A refusal exits 1 before any output directory exists.
function enforcePlanningOpenGate(ctx, { taskRoot }) {
  const declared = ctx.input_gate;
  if (declared === undefined) {
    // A planning context pack that declares itself planning must carry the gate:
    // silence is only legal for contexts that never claimed the planning route.
    if (ctx.planning === true || ctx.route === 'planning') {
      refuse('PLANNING_OPEN_GATE_MISSING', '规划派发声明了 planning 却缺 input_gate；缺门即拒绝，不生成内部 brief，也不建输出目录');
    }
    return;
  }
  if (!declared || typeof declared !== 'object' || Array.isArray(declared)
      || typeof declared.answered_version !== 'string' || !declared.answered_version.trim()) {
    refuse('PLANNING_OPEN_GATE_MISSING', 'input_gate 必须带 answered_version（第 2 步被答的那一版）');
  }
  if (!taskRoot) refuse('PLANNING_OPEN_GATE_MISSING', '规划派发需要真实任务根（WORKFLOWHUB_TASK_ROOT）；没有任务根读不到第 2 步批次');
  const batch = latestPlanningBatch({ taskPath: taskRoot, kind: 'step2' });
  if (!batch.ok) refuse('PLANNING_OPEN_GATE_BLOCKED', `第 2 步没有可读的同版批次：${batch.reason}；不生成内部 brief，也不建输出目录`);
  const currentVersion = typeof declared.display_version === 'string' && declared.display_version.trim()
    ? declared.display_version.trim() : declared.answered_version.trim();
  const verdict = judgeResearchOpen({ batch: batch.batch.value, currentVersion });
  const gaps = [...verdict.gaps];
  if (verdict.ok && batch.batch.value.answered_version !== declared.answered_version.trim()) {
    gaps.push(`planning_step3_open_gate: 上下文包声明 answered_version「${declared.answered_version}」与任务根最新批次「${batch.batch.value.answered_version}」不同版`);
  }
  if (gaps.length) refuse('PLANNING_OPEN_GATE_BLOCKED', `${gaps.join('；')}；不生成内部 brief，也不建输出目录`);
}

function main() {
  const { ctxArg, outDirArg, check, role, targetCommit } = parseArgs(process.argv.slice(2));
  const contextRef = resolvePackagePath(ctxArg);
  let ctx;
  try {
    ctx = JSON.parse(fs.readFileSync(contextRef, 'utf8'));
  } catch (error) {
    console.error(`读不到上下文包：${contextRef}：${error.message}`);
    process.exit(2);
  }
  if (!ctx || typeof ctx !== 'object') {
    console.error(`上下文包不是对象：${contextRef}`);
    process.exit(2);
  }
  const repoRoot = process.env.WORKFLOWHUB_REPO_ROOT || process.cwd();
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT || null;
  const missing = REQUIRED.filter((key) => !ctx[key] || (Array.isArray(ctx[key]) && ctx[key].length === 0));
  if (missing.length) {
    console.error(`missing context fields: ${missing.join(', ')}`);
    process.exit(1);
  }
  // P3: the make-decision research exit and the step-4 completion card are the
  // earliest preconditions of a new package dispatch. They are checked once the
  // context shape is readable, before the textual intent gate, so a route that
  // has not accepted its current draft cannot even reach brief generation.
  // R13 comes first: the same-version open gate is the planning route's earliest
  // precondition, before any other brief input is even read.
  enforcePlanningOpenGate(ctx, { taskRoot });
  const planningSupply = enforceMakeDecisionDispatchGate(ctx, { repoRoot, taskRootConn: taskRoot });
  const roots = [...new Set([repoRoot, taskRoot, process.cwd()].filter(Boolean))];
  const newShape = isNewShape(ctx);
  const inputs = newShape ? verifyNewShape(ctx, roots) : null;
  const header = `# ${ctx.name}\n\n- 上下文包：${contextRef}\n- 本包输出目录：${ctx.output_path}\n- 上下文模式：只读上面这一页加下列指针；不继承父会话，不读别的包材料。\n`;
  // R17/P25 — the executor brief opens with the two supplies the gate read, so
  // the package author can reopen them instead of trusting this summary. A
  // review that could not run keeps its status and coverage limit here.
  const planningSupplyLines = planningSupply === null ? '' : `
第 5 步确认：${planningSupply.confirmation_ref}（sha256 ${planningSupply.confirmation_sha256}）
第 6 步方向审：${planningSupply.review_ref}（${planningSupply.status}${planningSupply.status_code ? `（${planningSupply.status_code}）` : ''}）${planningSupply.coverage_ref ? `；覆盖限制见 ${planningSupply.coverage_ref}` : ''}
`;
  // 校验先于建目录：坏指针与坏上游证据不得留下空目录。
  const upstream = verifyUpstreamEvidence(ctx.upstream_evidence, repoRoot);
  const requirementRows = normaliseRequirements(ctx.requirements).map((row) => verifyRequirementOrigin(row, repoRoot));
  enforceIntentGate(requirementRows, repoRoot);
  if (check) {
    console.log(JSON.stringify({
      ok: true,
      check: true,
      package: contextRef,
      upstream: { ref: upstream.ref, dispatch_id: upstream.dispatchId, observed_at: upstream.observedAt },
      ...(newShape ? { dispatch_inputs: {
        prior_qa: inputs.prior.noQuestions ? 'no_questions' : `${inputs.prior.rows.length} 行`,
        triage: inputs.triage.length,
        reflection: inputs.reflection?.ref ?? 'first_unit',
        unit_reflection: inputs.unitReflection?.ref ?? 'first_unit',
        context_consumption: inputs.consumption.map((row) => row.column),
        method_refs: inputs.methods,
        dispatch_budget: { phase_card_ref: inputs.dispatch.phaseCardRef, seven_steps_ref: inputs.dispatch.sevenStepsRef },
      } } : {}),
      requirements: requirementRows.map((row) => ({
        requirement_id: row.requirement_id ?? null,
        source: row.source,
        intent: row.intent,
        resolved: true,
      })),
      note: '只判文件读得到、标题在、指针里没有行号；内容以原件为准。',
    }, null, 2));
    return;
  }
  const outDir = outDirArg !== null ? path.resolve(outDirArg) : path.dirname(contextRef);
  const requirements = `## 本包要接的需求（原件标题指针 + 一句意图，逐条）\n\n${requirementRows.map(renderRequirement).join("\n")}\n\n按标题指针打开原件那一节读全文，再动手。意图是派发者的翻译，和原件冲突时以原件为准。\n`;
  const priorSections = newShape ? renderPriorSections(inputs) : '';
  const open = `## 开放问题与定的人\n\n${list(ctx.open_questions)}\n`;
  const acceptance = `## 验收四件（通过条件、失败条件、至少一个反例、证据）\n\n${list(ctx.acceptance)}\n`;
  const roleConfig = role === null ? ROLE_BRIEFS['decision-maker'] : ROLE_BRIEFS[role];
  const originLine = '- 产物开头写 `agent: <你的子代理名>`、`dispatched_at: <收到派发的时间>`、`role: <本角色>`、`origin: <本轮 executor-brief.md 的路径>`；下游开工先按 origin 打开本轮 brief 原件，核派发目录、单元与执行者；缺件或不属于本轮派发即停收。';

  const executor = roleConfig.complex ? `${header}${planningSupplyLines}
${priorSections}
## 目标

${ctx.goal}

${requirements}
## 读什么

- 上一步证据：\`${upstream.ref}\`（dispatch_id ${upstream.dispatchId}，observed_at ${upstream.observedAt}）
  开工前先打开它；上一步判了未做或未取得的部分，本步不得假设已完成。

${list(ctx.evidence)}

## 边界

${list(ctx.boundaries)}

## 做什么

1. 做调研并给候选：内部看仓库与现有材料，外部看检索结果与正式文档；每条事实写「原件标题指针 + 结论」；确实要读位置时写括号里并标明会漂；至少 3 个方向不同的候选，至少 1 个结构性方案（改技能/加脚本/并行/复用现有机制），至少 1 个被否并写代价与适用条件。
2. 写影响面清单八类：见 \`skills/unit-kernel/SKILL.md#八类影响面\`（八项名单：直接改动、调用方与消费者、配置权限与凭据、数据合同与版本迁移、旧物移除、测试验收与监控、文档页面与交接、跨包与跨阶段依赖）；每类写改什么、迁什么、删什么、影响谁、证据、owner，不知道写 unknown 和谁补；判据与定义以该节为准，本节只给名单。
3. 收敛：选能解决问题的最小那条，写清适用预算与来源（审查周期与实例预算见内核 R1，本 brief 不另写数字）。调研阶段不给方案，收敛与写卡在同一份上下文内接着做。
4. 按 \`skills/legacy/2026-12-14-original/skills/decision-maker/templates/card.md\` 写十一格卡；每格第一句就是结论。
5. 配套与影响四项各写一句结论：配套调整、配套迁移、配套移除、影响范围；没有的写「无」和依据。
6. 验收写四件并带标签：「通过条件：」「失败条件：」「反例：」「证据：」；四项都要有真内容，失败条件要单独成条（不能只写在反例句里），不要把通过和失败塞进同一句。

${open}
${acceptance}
## 产物

- 研究原件：\`${ctx.output_path}/research.md\`；结尾列「读过的原件清单」。
- 卡：\`${ctx.output_path}/card.md\`。
- 两份原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <收到派发的时间>\`、\`designer: <你的角色名>\`、\`origin: <生成这张卡的本轮 brief 路径>\`；卡末机器段留空占位给主持人回填。下游开工先按 origin 打开本轮 brief 原件，核派发目录、单元与执行者；缺件或不属于本轮派发即停收。

## 回什么

${HANDOFF}
` : `${header}${planningSupplyLines}
${priorSections}
## 目标

unit=${roleConfig.unit}${ctx.phase_id ? `（Phase ${ctx.phase_id}）` : ''}：${ctx.goal}

${requirements}
## 读什么

- 上一步证据：\`${upstream.ref}\`（dispatch_id ${upstream.dispatchId}，observed_at ${upstream.observedAt}）
  开工前先打开它；上一步判了未做或未取得的部分，本步不得假设已完成。
- 方法节（先读原文再动手）：
${list(roleConfig.methods)}
${roleConfig.readOnly ? '- 本角色只读：不改实现、不写修复，只交本角色的独立结论。\n' : ''}
${list(ctx.evidence)}

## 边界

${list(ctx.boundaries)}

## 做什么

${roleConfig.duties.map((duty, index) => `${index + 1}. ${duty}`).join('\n')}

${open}
${acceptance}
## 产物

${list(roleConfig.outputs.map((line) => line.replaceAll('${output}', ctx.output_path)))}
${originLine}

## 回什么

${HANDOFF}
`;

  const reviewer = `${header}
${priorSections}
## 目标

unit=decision-maker：独立读这张卡，按 \`skills/wh-review/SKILL.md\` 的共用十二问与五项通用标准审一次，不改卡、不改任何文件。
共用问句与标准只在那份技能里；本派工单不复制第二套问句。
第一句只判所属包意图兑现了没有：差在哪、谁吃亏；只列字段、编号、齐备不算审过。

## 读什么

- 卡：\`${ctx.output_path}/card.md\`
- 意图翻译：上下文包每条需求的 \`intent\`（由派发者填写）；卡面差异读 \`skills/wh-review/contracts/unit-card.md\`
- 上下文包：${contextRef}
- 不给执行者的调研与设计原件：执行者派的调研、设计、自评与卡末指针都不是审查材料，也不作为核事实许可；要核事实就沿原文指针打开原始来源。
- 只读这一页、意图翻译、指针指向的原件与卡面合同；需要翻卡外材料才答得出，按答不出算。

${requirements}
## 边界

${list(ctx.boundaries)}

## 做什么

1. 冷读与对抗按共用十二问逐条作答：每条写原话答复；答不出写清缺哪份材料、谁补。
2. 本单元四件重点：这张卡服务哪条意图、边界与验法是否说清、有没有一条被否替代与代价、验收四件能否判真假。
3. findings 分阻塞与建议，阻塞项写清回给谁；结果卡六项随原件交付。
   本 Phase 的审查三问必须逐问作答，答不出即审查无效：① 证到哪一段（不是「已调用」）；② 拒了什么（坏变体与拒绝码）；③ 接收侧有没有收到（下游动作是否真的读到产物）。
4. 原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <时间>\`、\`reviewer: <你的角色名>\`、\`designer: <卡末的设计者>\`、\`origin: <本轮 reviewer-brief.md 的路径>\`。
5. 冷读与对抗写在**同一份回传**的两栏里：冷读栏、对抗栏并排，不另开第二份文件，也不要求第二次派发。审查周期与实例预算见内核 R1。

${open}
${acceptance}
## 产物

- \`${ctx.output_path}/review.md\`：一份回传，冷读栏（十二问里偏冷读的那几条原答）与对抗栏（偏对抗的那几条原答、阻塞项）并排 + 上面机器行。拆成两份文件即不合规。

机器只判形状（问号齐不齐、身份是否不同人），审查质量是否够、方案是否成立，归人读。
审查一次即结论（内核 R12）：审查原件不绑被审版本，改卡解释字不重审、不更新指纹。

## 回什么

${HANDOFF}
`;

  const heterologous = `${header}
## 目标

独立判同一卡节有没有被同源漏掉，只给独立结论与两来源异同；不改卡、不改任何文件。

## 读什么

- 卡：\`${ctx.output_path}/card.md\`
- 上下文包：${contextRef}
- 只读同一卡节与原文；不读同源发现（\`review.md\`），不继承同源或写作上下文。

${requirements}
## 边界

${list(ctx.boundaries)}

## 做什么

1. 独立结论：卡里的角色、原件、读者与失败验收和原文逐项对得上吗，哪一项被降级成流程、字段或口号。
2. 两来源异同：写清你用的来源家族（不同来源家族，不是同家族换 provider 键），并写出若与同源结论不同会不同在哪；同源原件由派发者收齐后对照，你不读。
3. 原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <时间>\`、\`reviewer: <你的角色名>\`、\`designer: <卡末的设计者>\`、\`origin: <本轮 heterologous-brief.md 的路径>\`。

## 产物

- \`${ctx.output_path}/heterologous.md\`：独立结论、两来源异同 + 上面五行机器行。

## 回什么

${HANDOFF}
`;

  const files = {
    executor: path.join(outDir, 'executor-brief.md'),
    ...(roleConfig.complex ? {
      reviewer: path.join(outDir, 'reviewer-brief.md'),
      heterologous: path.join(outDir, 'heterologous-brief.md'),
    } : {}),
  };
  const outTaskRoot = taskRootOf(outDir);
  if (role !== null) {
    const receiptPath = path.join(outDir, 'dispatch-receipt.json');
    if (fs.existsSync(receiptPath)) {
      let prior = null;
      try { prior = JSON.parse(fs.readFileSync(receiptPath, 'utf8')); } catch { prior = null; }
      if (prior && prior.role && prior.role !== role) {
        console.error(`DISPATCH_RECEIPT_COLLISION: ${outDir} 已有一份 ${prior.role} 回执；三角色各用独立派发目录，不能共用同一个 out`);
        process.exit(1);
      }
    }
  }
  try {
    publishBriefs(outDir, roleConfig.complex ? {
      'executor-brief.md': executor,
      'reviewer-brief.md': reviewer,
      'heterologous-brief.md': heterologous,
    } : { 'executor-brief.md': executor });
  } catch (error) {
    console.error(`写 brief 失败：${error.message}`);
    process.exit(1);
  }
  const payload = { ok: true, files };
  if (role !== null) {
    const observedAt = new Date().toISOString();
    const dispatchId = `dispatch-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 10)}`;
    let taskId = null;
    if (outTaskRoot) {
      try { taskId = JSON.parse(fs.readFileSync(path.join(outTaskRoot, 'task.json'), 'utf8')).task_id ?? null; } catch { taskId = null; }
    }
    const briefRefs = briefRefsOf(files, outTaskRoot);
    const receipt = {
      role,
      target_commit: targetCommit,
      dispatch_id: dispatchId,
      observed_at: observedAt,
      brief_ref: 'executor-brief.md',
      // 本轮 brief 的真实路径：产物出处核验（product-origin consumer）按它们
      // 判断「这份产物是不是本次派发生成的」；brief_ref 是角色内的本地名，保留。
      brief_refs: briefRefs,
      task_id: taskId,
      stage: ctx.stage ?? null,
      step: ctx.step ?? null,
      package: ctx.package_id ?? ctx.phase_id ?? null,
      phase_id: ctx.phase_id ?? null,
      context_ref: contextRef,
    };
    const receiptPath = path.join(outDir, 'dispatch-receipt.json');
    try {
      fs.writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);
    } catch (error) {
      console.error(`写 dispatch-receipt.json 失败：${error.message}；回执随 brief 落，不另建账本`);
      process.exit(1);
    }
    payload.receipt = receipt;
  }
  console.log(JSON.stringify(payload, null, 2));
}

main();
