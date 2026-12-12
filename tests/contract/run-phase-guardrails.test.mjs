// run-phase 的护栏回执（skill-prune v5：G 类护栏默认转检查，转不了才保留原文）。
//
// 被测文件默认是仓内 `skills/run-phase/SKILL.md`；候选件用
// `RUN_PHASE_SKILL=<路径>` 覆盖，让同一份检查先在原版上红、再在候选件上绿
// （只在候选件上绿的是自证——v5 要求先证目标失败）。
//
// 全绿不等于「技能写得好」，只等于下面这些具体失败模式被机器挡住了。
// 每条检查上方的注释写两件事：它防哪个错误、坏例长什么样。
//
// 本文件同时是 node:test 与 vitest 两套收集器下的真测试（`p4-unit-roles` 同款）：
// `npm run test:contract` 用 vitest，证据命令用 `node --test`，两边都不得变空套件。
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const nodeTest = await import('node:test');
const vitest = process.env.VITEST ? await import('vitest') : null;
const test = vitest ? vitest.test : nodeTest.default;

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TARGET = process.env.RUN_PHASE_SKILL
  ? (isAbsolute(process.env.RUN_PHASE_SKILL) ? process.env.RUN_PHASE_SKILL : resolve(REPO_ROOT, process.env.RUN_PHASE_SKILL))
  : join(REPO_ROOT, 'skills/run-phase/SKILL.md');

const raw = readFileSync(TARGET, 'utf8');
const lines = raw.split('\n');
const fmEnd = raw.startsWith('---') ? lines.indexOf('---', 1) : -1;
const body = lines.map((line, index) => (index > fmEnd ? line : '')).join('\n');
const at = (rel) => join(REPO_ROOT, rel);

// ─────────────────────────────────────────────────────────────────────────
// G1 依赖清单：开头节里的每条路径必须**直接存在**，技能集合必须与正文一致。
// 防的错误：清单写着一个仓内没有的路径（`contracts/build-code.md`），实例照它
// 打开时落空，只能回头猜一份格式；或正文用到某技能、清单没列。
// 坏例：原版的 `references/isolated-consumption.md` 与 `contracts/build-code.md`
// 都是简写/错路径，靠 other-skill 目录模糊解析才「碰巧」找得到。
const HEADING = /## 开工前备齐哪些件（N-037）[\s\S]*?(?=\n## )/;
const skillRefs = (text) => [...text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((match) => match[1]);
const assetRefs = (text) => [...text.matchAll(/`((?:skills\/[a-z-]+\/)?(?:templates|contracts|references)\/[a-z0-9./-]+\.md|skills\/catalog\.yaml)`/g)].map((match) => match[1]);

test('G1 依赖清单：每条路径直接存在，技能集合与正文一致', () => {
  const section = body.match(HEADING);
  assert.ok(section, `${TARGET} 缺「## 开工前备齐哪些件（N-037）」节`);
  const declared = new Set(skillRefs(section[0]));
  const used = new Set(skillRefs(body));
  used.delete('run-phase');
  assert.deepEqual([...used].filter((slug) => !declared.has(slug)), [], '清单漏了正文要用到的技能');
  for (const slug of declared) {
    assert.ok(existsSync(at(`skills/${slug}/SKILL.md`)), `清单列的 skills/${slug}/SKILL.md 不存在`);
  }
  const assets = [...new Set(assetRefs(section[0]))];
  assert.ok(assets.length >= 5, `清单只列了 ${assets.length} 条模板／合同／参考，可疑`);
  for (const ref of assets) {
    assert.ok(existsSync(at(ref)), `清单列的 ${ref} 不是可直接打开的仓内路径：实例到该步会落空`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G2 步骤编号：本文只跑第 1–9 步，任何「第 N 步」引用都得落在 1–9。
// 防的错误：用别的技能 / 旧版本的步骤号（原版写「第 11 步双路审」，本章程里
// 审查是第 8 步），读者按号去找，找不到就自己补一节。
// 跨文档引用（`build-code 第 12 步`）是例外，按前缀放行。
const STEP_HEADING = /^## 第 (\d+) 步：/gm;
const STEP_TERM = /第 (\d+) 步/g;

test('G2 步骤编号：标题是 2–9，其余引用落在 1–9（跨文档引用除外）', () => {
  const headings = [...body.matchAll(STEP_HEADING)].map((match) => Number(match[1]));
  assert.deepEqual(headings, [2, 3, 4, 5, 6, 7, 8, 9], `步骤标题是 ${headings.join(',')}，不是 2–9`);
  const offenders = [];
  for (const match of body.matchAll(STEP_TERM)) {
    const ordinal = Number(match[1]);
    if (ordinal >= 1 && ordinal <= 9) continue;
    const before = body.slice(Math.max(0, match.index - 12), match.index);
    if (/build-code\s*$/.test(before)) continue;
    offenders.push(`${match[0]}（前文：…${before.replace(/`/g, '')}）`);
  }
  assert.deepEqual(offenders, [], '出现本章程之外的步骤号：读者按号去找会落空');
});

// ─────────────────────────────────────────────────────────────────────────
// G3 产物行：每步一条 `- **产物**：`，行数 = 步数 = 8。
// 防的错误：一次编辑删掉某步的产物行，产物没有落点；或为了凑数给同一步写两条。
// 坏例：产物行数与步骤标题数不等（多一条或少一条）。
const PRODUCT = /^- \*\*产物\*\*[：:]/;

test('G3 产物行：行数 = 步数 = 8', () => {
  const products = body.split('\n').filter((line) => PRODUCT.test(line.trim())).length;
  const steps = [...body.matchAll(STEP_HEADING)].length;
  assert.equal(steps, 8, `步骤标题有 ${steps} 个，基线是 8`);
  assert.equal(products, steps, `${TARGET} 的产物行 ${products} 条 ≠ 步数 ${steps}`);
});

// ─────────────────────────────────────────────────────────────────────────
// G4 每步六段：产物／输入／首动作／交付／做错信号／恢复后下一动作。
// 防的错误：某步只剩「首动作」，读者不知道吃什么、交出什么、做错了往哪走。
// 坏例：任一步缺一段（第 9 步的恢复段最容易并进交付段而消失）。
const STEP_ANCHORS = [
  ['step-write-red-tests', 'step-implement-change'],
  ['step-implement-change', 'step-inspect-and-route-actual-tests'],
  ['step-inspect-and-route-actual-tests', 'step-run-tests'],
  ['step-run-tests', 'step-inspect-acceptance-and-ui'],
  ['step-inspect-acceptance-and-ui', 'step-scan-diff'],
  ['step-scan-diff', 'step-review-change'],
  ['step-review-change', 'step-analyze-review-findings'],
  ['step-analyze-review-findings', 'evidence-where-and-what'],
];
const SEGMENTS = ['- **产物**', '- **输入**', '- **首动作**', '- **交付（产物）**', '- **做错信号（拒认）**', '- **恢复后下一动作**'];

test('G4 每步六段：8 步每步都有产物／输入／首动作／交付／做错信号／恢复', () => {
  for (const [from, to] of STEP_ANCHORS) {
    const start = body.indexOf(`<a id="${from}"></a>`);
    const end = body.indexOf(`<a id="${to}"></a>`);
    assert.ok(start >= 0 && end > start, `锚 ${from}→${to} 的步骤边界读不到`);
    const step = body.slice(start, end);
    for (const segment of SEGMENTS) {
      assert.ok(step.includes(segment), `${from} 这一段缺「${segment}」`);
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G5 跨技能锚：每个 `路径#锚` 都能在该文件里打开（显式 <a id> 或标题 slug）。
// 防的错误：锚指着已搬迁的节，读者点进去落在文件顶部，于是照附近内容自己补一份。
// 坏例：指向的锚在另一份文件里，或标题改了名。
const anchorSlug = (heading) => heading.trim().toLowerCase()
  .replace(/[`*]/g, '')
  .replace(/[^\p{L}\p{N}\s_-]/gu, '')
  .replace(/\s+/g, '-');

test('G5 跨技能锚：每个 `文件.md#锚` 都能打开', () => {
  const refs = new Set([...body.matchAll(/(?:`|\()((?:skills|workflows|docs|specs)\/[A-Za-z0-9._/-]+\.md)#([^`)\s]+)/g)]
    .map((match) => `${match[1]}#${match[2]}`));
  assert.ok(refs.size >= 10, `只找到 ${refs.size} 个跨技能锚，可疑`);
  for (const ref of refs) {
    const [file, anchor] = ref.split('#');
    assert.ok(existsSync(at(file)), `锚指向的文件不存在：${ref}`);
    const text = readFileSync(at(file), 'utf8');
    const ids = new Set([...text.matchAll(/<a id="([^"]+)"/g)].map((match) => match[1]));
    const slugs = new Set([...text.matchAll(/^#{1,6} (.+)$/gm)].map((match) => anchorSlug(match[1])));
    assert.ok(ids.has(anchor) || slugs.has(anchor), `锚打不开：${ref}`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G6 行号引用：`路径:行` 与 `` `符号`（`路径:起-止`） `` 必须真能落到位。
// 防的错误：文件长高/搬家后行号过期，读者打开第 6 行只看到注释，却以为读到了
// 词表；或符号早已下移，引用的范围里根本没有它。
// 坏例：原版 `runtime/evidence/acceptance-evidence-validator.mjs:6`（第 6 行是注释，
// 词表在第 9 行）与 `runFailureRecordChecks`（`tools/cli/run-checks.mjs:534-570`，
// 该函数实际在 672 行）。
const LINE_CITATION = /`([^`\s]+\.(?:mjs|md|json)):(\d+)(?:-(\d+))?`/g;
const SYMBOL_RANGE = /`([A-Za-z_$][\w$]*)`（`([^`]+?)(?::(\d+)(?:-(\d+))?)?`）/g;

test('G6 行号引用：非注释行、符号定义落在引用范围里', () => {
  for (const match of body.matchAll(LINE_CITATION)) {
    const [, file, from, to] = match;
    assert.ok(existsSync(at(file)), `行号引用的文件不存在：${file}`);
    const fileLines = readFileSync(at(file), 'utf8').split('\n');
    const start = Number(from);
    const end = to ? Number(to) : start;
    assert.ok(start >= 1 && end >= start && end <= fileLines.length,
      `${file}:${from}${to ? `-${to}` : ''} 越出文件（共 ${fileLines.length} 行）`);
    if (!to) {
      const cited = fileLines[start - 1] ?? '';
      assert.ok(cited.trim() !== '' && !/^\s*\/\//.test(cited),
        `${file}:${start} 指向空行或注释行，声称的内容不在这一行`);
    }
  }
  for (const match of body.matchAll(SYMBOL_RANGE)) {
    const [, symbol, file, from, to] = match;
    assert.ok(existsSync(at(file)), `符号引用的文件不存在：${file}`);
    const fileLines = readFileSync(at(file), 'utf8').split('\n');
    const definition = new RegExp(`^\\s*(?:export\\s+)?(?:async\\s+)?(?:function|const|let|var|class)\\s+${symbol}\\b`);
    const definitions = fileLines
      .map((line, index) => (definition.test(line) ? index + 1 : 0))
      .filter((line) => line > 0);
    assert.ok(definitions.length > 0, `${file} 里找不到符号 ${symbol} 的定义`);
    if (to) {
      const inRange = definitions.some((line) => line >= Number(from) && line <= Number(to));
      assert.ok(inRange, `${symbol} 的定义在 ${definitions.join('/')} 行，不在引用范围 ${from}-${to} 里`);
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G7 引用的错误码/报文必须真在代码里。
// 防的错误：把想象出来的报错文案写成「运行时会报」，执行者照着去 grep 得到 0 命中，
// 分不清是自己做错了还是文档过期。
// 坏例：原版写 `MATERIAL_INCOMPLETE: caller materials must be an object`，
// runtime 实际只发 `MATERIAL_INCOMPLETE: materials must be an object`。
const ERROR_LITERAL = /`([A-Z][A-Z0-9_]+: [^`]+)`/g;
function sourceText(dir) {
  let out = '';
  for (const entry of readdirSync(at(dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out += sourceText(rel);
    else if (/\.(?:mjs|js|json)$/.test(entry.name)) out += readFileSync(at(rel), 'utf8') + '\n';
  }
  return out;
}

test('G7 引用的错误码/报文必须真在代码里', () => {
  const sources = sourceText('runtime') + sourceText('tools') + sourceText('skills/wh-review/scripts');
  const literals = new Set([...body.matchAll(ERROR_LITERAL)].map((match) => match[1]));
  assert.ok(literals.size >= 1, '没有找到任何被引用的完整报错串，可疑');
  for (const literal of literals) {
    assert.ok(sources.includes(literal), `正文引用的报错「${literal}」在 runtime/tools 里不存在`);
  }
  for (const code of ['MATERIAL_FORBIDDEN', 'TASK_PATH_ALIAS', 'REVIEW_ENTRY_RETIRED', 'REVIEW_CANCELLED', 'same_source_degraded', 'DISPATCH_PHASE_UNBOUND']) {
    if (body.includes(code)) assert.ok(sources.includes(code), `正文引用的错误码 ${code} 在 runtime/tools 里不存在`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G8 命令从仓库根跑：文档写明规则，两个负例真红、一个正例真绿。
// 防的错误：`cd` 到任务根后再跑仓库相对的 `tools/cli/*`，得到 MODULE_NOT_FOUND；
// 或写相对材料根被入口拒收，读者把「命令报错」当成「检查没通过」。
// 坏例：原版没有任何「从仓库根跑」的约束。
const spawn = (command, args, cwd) => spawnSync(command, args, { cwd, encoding: 'utf8', timeout: 120_000 });

test('G8 命令：从仓库根用绝对材料根跑——负例真红、正例真绿', () => {
  assert.match(body, /命令[^\n]{0,10}从仓库根/, '正文没写「命令从仓库根跑」这条约束');
  assert.match(body, /绝对路径/, '正文没要求材料根／输入写绝对路径');

  const relative = spawn(process.execPath, ['tools/cli/run-checks.mjs', '--material-root', '.'], REPO_ROOT);
  assert.notEqual(relative.status, 0, '相对材料根居然通过了，入口的绝对路径门失效');

  const elsewhere = mkdtempSync(join(tmpdir(), 'run-phase-guardrail-'));
  try {
    const cdFirst = spawn(process.execPath, ['tools/cli/run-checks.mjs', '--material-root', elsewhere], elsewhere);
    assert.notEqual(cdFirst.status, 0, 'cd 之后再跑仓库相对路径居然通过了，说明命令不依赖仓库根');

    const absolute = spawn(process.execPath, ['tools/cli/run-checks.mjs', '--material-root', elsewhere], REPO_ROOT);
    assert.equal(absolute.status, 0, `仓库根 + 绝对材料根应当通过，实际 ${absolute.status}：${absolute.stderr?.trim()}`);
  } finally {
    rmSync(elsewhere, { recursive: true, force: true });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G9 证据文件名与 steps.json 的 step_slug 同源，覆盖第 2–9 步。
// 防的错误：摘要文件名自己另起一套 slug，check-stage-steps 的动态槽按
// `source`+`step_slug` 读时读不到，读者以为没交。
// 坏例：`build-code-5-run-test.json` 少一个 s，或漏了某一步的摘要。
const stepRegistry = JSON.parse(readFileSync(at('workflows/build-code/steps.json'), 'utf8')).steps;
const slugOf = new Map(stepRegistry.map((step) => [step.step_id, step.step_slug]));

test('G9 证据文件名：`build-code-<步>-<slug>.json` 与 steps.json 同源，覆盖 2–9', () => {
  const found = new Map();
  for (const match of body.matchAll(/quality\/evidence\/step-evidence\/build-code-(\d+)-([a-z0-9-]+)\.json/g)) {
    found.set(Number(match[1]), match[2]);
  }
  assert.deepEqual([...found.keys()].sort((left, right) => left - right), [2, 3, 4, 5, 6, 7, 8, 9],
    '步骤摘要没有恰好覆盖第 2–9 步');
  for (const [ordinal, slug] of found) {
    assert.equal(slug, slugOf.get(ordinal), `第 ${ordinal} 步的摘要 slug「${slug}」与 steps.json 的「${slugOf.get(ordinal)}」不同`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G10 被检查接管的散文：正文留原句或留指针（删除对账的机器面）。
// 防的错误：散文删了、检查也没接上（或检查日后被删），护栏两处都不存在。
// 原版五句都在 → 绿；候选件删了散文但留指针 → 绿；两样都没有 → 红。
const CONVERTED_PROSE = [
  '第 11 步双路审',
  '推到别的文件里',
  '同一问题审两三轮',
  '不把「阶段末统一重跑」当卡完成证据',
];

test('G10 转换回执：被检查接管的散文，正文留原句或留指针', () => {
  const pointer = 'tests/contract/run-phase-guardrails.test.mjs';
  const missing = CONVERTED_PROSE.filter((sentence) => !body.includes(sentence));
  assert.ok(missing.length === 0 || body.includes(pointer),
    `这些护栏原句被删了，正文又没有指向 ${pointer} 的指针：${JSON.stringify(missing)}`);
});

// ─────────────────────────────────────────────────────────────────────────
// P1 合同字面保真：被五个既有测试、steps.json 与锚点逐字消费的文本。
// 这条在原版与候选件上都应为绿——它是防丢守卫，不是评分。
const CONTRACT_LITERALS = [
  'name: run-phase',
  '## 开工前备齐哪些件（N-037）',
  '同一失败第二次出现或一轮没有新事实时',
  '外部不可重试',
  '四类分诊',
  '不设次数或时长上限',
  '自上次以来我改了什么',
  '无新事实不是完成',
  'AC、FR、oracle、写集、方向与验收对象',
  'host_gate_ref',
  '--material-root',
  'shasum -a 256',
  '不进入第 2 步',
  '逐字相等',
  'run --action=execute',
  'host-gate-<P#>-display.output',
  'host-gate-<P#>-confirm.output',
  'material_sha256',
  '不写业务文件',
  '不推进',
  'phase_progress',
  'git status --porcelain=v1 -uall',
  '首写前',
  '首写后',
  '逐条做功能验收',
  'quality/evidence/<phase>/acceptance/',
  '退 0 不等于验收通过',
  '测试子代理复测',
  '通知开发子代理修',
  '复测受影响验收',
  '异源归属（本单元）',
  '外部 OCR',
  '同源/异源',
  '真实不可用记原原因与覆盖缺口并继续',
  '不因异源缺失停安全工作',
  '单元四个必做动作：机械自检、贴卡要点、同源＋异源两路审、落正本；正文与产物路径见 `skills/unit-kernel/SKILL.md#四个必做动作`，本技能不另写一份。',
  'skills/unit-kernel/SKILL.md#谁写谁判谁签',
  'unit=run-phase',
  '单元名取 `unit=<单元>`，面名',
  'findings 回执行者',
  '谁测试谁审查',
  '执行者不直接找用户',
  '主会话用 talk',
  '开工先读所属包的需求与意图翻译表',
  '你现在是执行子代理',
  '你不许',
];

test('P1 合同字面保真：被逐字消费的字面一个都没少', () => {
  const missing = CONTRACT_LITERALS.filter((literal) => !raw.includes(literal));
  assert.deepEqual(missing, [], `这些合同字面被删了：${JSON.stringify(missing)}`);
});

// ─────────────────────────────────────────────────────────────────────────
// P2 frontmatter 与 8 步骨架：name/description 不许丢，步数不许改名成散文。
test('P2 frontmatter 与 8 步骨架仍在', () => {
  assert.match(raw, /^---\nname: run-phase\n/, 'frontmatter 丢了 name: run-phase');
  assert.match(raw, /\ndescription: .+\n/, 'frontmatter 丢了 description');
  assert.equal([...body.matchAll(STEP_HEADING)].length, 8, '步骤标题不再是 8 个');
});

// ─────────────────────────────────────────────────────────────────────────
// P3 四类分诊只有一处权威：本文只指向 AGENTS.md，不复制那张表。
// 防的错误：同一张分诊表写两份，改一处忘另一处，两处对不上时读者按反例执行。
test('P3 分诊单源：指向 `AGENTS.md`「卡住与升级」，不复制四类表', () => {
  assert.ok(/AGENTS\.md[^\n]*卡住与升级[^\n]*四类分诊/.test(body),
    '正文没有一行同时指向 AGENTS.md、卡住与升级、四类分诊');
  assert.ok(!/^\| 分类 \| 判定条件 \| 处置 \|/m.test(body), '本文复制了 AGENTS.md 的四类分诊表');
});
