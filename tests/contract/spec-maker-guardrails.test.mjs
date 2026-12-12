// spec-maker 的护栏回执（skill-prune v5：G 类护栏默认转检查，转不了才保留原文）。
//
// 被测文件默认是仓内 `skills/spec-maker/SKILL.md`；候选件用
// `SPEC_MAKER_SKILL=<路径>` 覆盖，让同一份检查先在原版上红、再在候选件上绿
// （只在候选件上绿的是自证——v5 要求先证目标失败）。
//
// 全绿不等于「技能写得好」，只等于下面八条具体失败模式被机器挡住了。
// 每条检查上方的注释写两件事：它防哪个错误、坏例长什么样。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isAbsolute, resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TARGET = process.env.SPEC_MAKER_SKILL
  ? (isAbsolute(process.env.SPEC_MAKER_SKILL) ? process.env.SPEC_MAKER_SKILL : resolve(REPO_ROOT, process.env.SPEC_MAKER_SKILL))
  : join(REPO_ROOT, 'skills/spec-maker/SKILL.md');

const raw = readFileSync(TARGET, 'utf8');
const lines = raw.split('\n');

// 去掉 frontmatter 后按行取正文（保留空行占位，行号仍可指回原文件）
const fmEnd = raw.startsWith('---') ? lines.indexOf('---', 1) : -1;
const bodyLines = lines.map((l, i) => (i > fmEnd ? l : ''));
const body = bodyLines.join('\n');

const at = (rel) => join(REPO_ROOT, rel);

// ─────────────────────────────────────────────────────────────────────────
// G1 依赖集：开头清单声明的技能 与 正文实际指到的技能，两集合必须相等。
// 防的错误：正文用到 `skills/phase-maker/SKILL.md`，清单却没列——实例到该步
// 才发现要读，只能凭印象补格式，补出来的与正本不一致且无人发现。
// 坏例：原版（清单 8 条、正文用到 10 条，漏 phase-maker / module-split）。
// 另加存在性：清单里的每条都要真实存在，「写在清单里但文件没了」也算红。
const HEADING = /## 开工前备齐哪些件（N-037）[\s\S]*?(?=\n## )/;
const skillRefs = (text) => [...text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);

test('G1 依赖集：开头清单与正文实际指到的技能集合相等且每份存在', () => {
  const section = body.match(HEADING);
  assert.ok(section, `${TARGET} 缺「## 开工前备齐哪些件（N-037）」节`);
  const declared = new Set(skillRefs(section[0]));
  const used = new Set(skillRefs(body));
  used.delete('spec-maker'); // 自引用不算依赖

  assert.deepEqual([...used].filter((x) => !declared.has(x)), [],
    '清单漏了正文要用到的技能：实例走到该步才发现缺件');
  assert.deepEqual([...declared].filter((x) => !existsSync(at(`skills/${x}/SKILL.md`))), [],
    '清单列的技能文件不存在：指针指向一个打不开的件');
});

// ─────────────────────────────────────────────────────────────────────────
// G2 模板／合同／参考：开头清单与正文双向相等，且每份真实存在。
// 防的错误：清单只列技能、漏了审查合同或 Phase 模板——写到那一步才发现没有
// 合同，只能回头找，或干脆自己造一份形状。简写（`contracts/x.md`）也要认，
// 否则真实文件可能在别的技能目录下（合同在 wh-review）。
// 坏例：原版（漏 `skills/spec-plan/templates/phase-template.md`）。
const assetRefs = (text) => [...text.matchAll(/`((?:skills\/[a-z-]+\/)?(?:templates|contracts|references)\/[a-z0-9./-]+\.md|skills\/catalog\.yaml)`/g)].map((m) => m[1]);
const resolveAsset = (ref) => {
  if (ref.startsWith('skills/')) return ref;
  const local = `skills/spec-maker/${ref}`;
  if (existsSync(at(local))) return local;
  const hits = readdirSync(at('skills'))
    .map((name) => `skills/${name}/${ref}`)
    .filter((cand) => existsSync(at(cand)));
  return hits.length === 1 ? hits[0] : local;
};

test('G2 模板／合同：开头清单与正文双向相等且每份存在', () => {
  const section = body.match(HEADING);
  assert.ok(section, `${TARGET} 缺「## 开工前备齐哪些件（N-037）」节`);
  const declared = new Set(assetRefs(section[0]).map(resolveAsset));
  const used = new Set(assetRefs(body).map(resolveAsset));
  // 「多列」不能用 `声明 - 正文` 判：声明节是正文子串。要把声明节剔除后再问
  // 「这条在清单之外还有人引用吗」，否则往清单加一条会同时进正文，extra 恒空。
  const outside = new Set(assetRefs(body.replace(section[0], '')).map(resolveAsset));

  assert.deepEqual([...used].filter((x) => !declared.has(x)), [],
    '清单漏了正文要用的模板／合同／参考');
  assert.deepEqual([...declared].filter((x) => !outside.has(x)), [],
    '清单多列了正文之外没人引用的件（清单会漂成第二份目录）');
  for (const ref of assetRefs(section[0])) {
    const real = resolveAsset(ref);
    assert.ok(existsSync(at(real)), `清单列的 ${ref} 解析为 ${real} 后不存在`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G3 产物行数：每步恰好一条 `- **产物**：` 行（产物流失的底线）。
// 防的错误：一次编辑把某步的产物行删掉或合并，产物没有落点——「没有可打开产物
// 的步，算没走」这条规则就没有可核的对象了。
// 口径说明：仓内两条合同测试对 spec-maker 的产物行要求互相矛盾——`five-skills-
// declare-deps` 把 spec-maker 记成 12 步（合并前的旧基线，原版即红），`p8-method-
// readback` 要求「产物行 = 步数」。本条取后者的真实合同：行数必须等于 11 步，
// 既挡住整表被删，也不允许为了凑数给同一步写两条。
// 原版：11 条 = 11 步，绿。候选件：同样 11 条。
const PRODUCT_LINES = (text) => text.split('\n').filter((l) => /^- \*\*产物\*\*[：:]/.test(l.trim())).length;

test('G3 产物行：每步恰好一条产物行（行数 = 步数 = 11）', () => {
  const count = PRODUCT_LINES(body);
  const steps = [...body.matchAll(/^### (\d+)\. /gm)].length;
  assert.equal(steps, 11, `步骤标题有 ${steps} 个，基线是 11`);
  assert.equal(count, steps, `${TARGET} 的产物行 ${count} 条 ≠ 步数 ${steps}`);
});

// ─────────────────────────────────────────────────────────────────────────
// G4 五段齐：11 步的每一段都要有 输入／动作／产物／完成信号／不过长什么样。
// 防的错误：某步只剩「动作」，读者不知道这一步吃什么、交出什么、错了长什么样；
// 第 11 步最容易漏「输入」（落正本要说清读哪几份正本）。
// 坏例：原版第 11 步缺 `**输入**`。
const SEGMENTS = ['**输入**', '**动作**', '**产物**', '**完成信号**', '**不过长什么样**'];

test('G4 五段齐：11 步每步都有输入／动作／产物／完成信号／不过长什么样', () => {
  const blocks = [...body.matchAll(/^### (\d+)\. .*$/gm)];
  assert.equal(blocks.length, 11, `正文有 ${blocks.length} 个步骤标题，基线是 11`);
  blocks.forEach((match, index) => {
    const start = match.index + match[0].length;
    const end = index + 1 < blocks.length ? blocks[index + 1].index : body.length;
    const step = body.slice(start, end);
    for (const segment of SEGMENTS) {
      assert.ok(step.includes(segment), `第 ${match[1]} 步缺「${segment}」一段`);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────
// G5 跨技能锚：每个 `路径.md#锚` 都要能在该文件里打开（显式 <a id> 或标题 slug）。
// 防的错误：锚指着已搬迁的节——读者点进去落在文件顶部，方法正文其实在别处，
// 于是照着「附近」的内容自己补一份。文件搬家时锚名不变，宿主文件要同批改。
// 坏例：原版指向 `workflows/make-decision/flows/normal/SKILL.md#six-class-dispatch`，
// 该锚实际在 `workflows/make-decision/SKILL.md`。
const anchorSlug = (heading) => heading.trim().toLowerCase()
  .replace(/[`*]/g, '')
  .replace(/[^\p{L}\p{N}\s_-]/gu, '')
  .replace(/\s+/g, '-');

test('G5 跨技能锚：每个 `文件.md#锚` 都能打开', () => {
  const refs = new Set([...body.matchAll(/(?:`|\()((?:skills|workflows)\/[A-Za-z0-9._/-]+\.md)#([^`)\s]+)/g)]
    .map((m) => `${m[1]}#${m[2]}`));
  assert.ok(refs.size >= 10, `只找到 ${refs.size} 个跨技能锚，可疑`);
  for (const ref of refs) {
    const [file, anchor] = ref.split('#');
    assert.ok(existsSync(at(file)), `锚指向的文件不存在：${ref}`);
    const text = readFileSync(at(file), 'utf8');
    const ids = new Set([...text.matchAll(/<a id="([^"]+)"/g)].map((m) => m[1]));
    const slugs = new Set([...text.matchAll(/^#{1,6} (.+)$/gm)].map((m) => anchorSlug(m[1])));
    assert.ok(ids.has(anchor) || slugs.has(anchor), `锚打不开：${ref}`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G6 布局只声明一次：同一条硬要求不许在两处各写一遍。
// 防的错误：两处措辞会漂（一处说「必须声明」，一处说「未声明即不合规」），
// 读者按其中一处执行，另一处成了反例。同一事实最多一处完整陈述。
// 坏例：原版「没声明布局即判不合规」与「必须说清自己用了哪种」各出现 2 次。
const LAYOUT_SENTENCES = [
  '没声明布局即判不合规',
  '必须说清自己用了哪种',
  '在一个地方一次声明',
];

test('G6 布局规则：同一条硬要求只声明一次', () => {
  for (const sentence of LAYOUT_SENTENCES) {
    const count = body.split(sentence).length - 1;
    assert.equal(count, 1, `「${sentence}」出现 ${count} 次，应为 1 次（两处陈述会互相漂移）`);
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G7 命令必须从仓库根用绝对材料根跑。
// 防的错误：命令写成 `cd specs/<task> && node tools/cli/run-checks.mjs ...`——
// CLI 路径是仓库相对的，cd 之后路径失效；写成相对 `--material-root .` 则入口
// 直接拒收，读者会把「命令报错」当成「检查没通过」。
// 这四条是负例/正例对：坏的必须真红，好的必须真绿，不是只看文档怎么说。
const spawn = (command, args, cwd) => spawnSync(command, args, { cwd, encoding: 'utf8', timeout: 120_000 });

test('G7 命令：从仓库根用绝对材料根跑——负例真红、正例真绿', () => {
  // 文档面：写法必须写明「绝对路径」，否则读者照抄相对路径。
  const step8 = body.match(/^### 8\. [^\n]*[\s\S]*?(?=\n### |\n## )/m);
  assert.ok(step8, '缺第 8 步');
  assert.match(step8[0], /--material-root <绝对路径>/,
    '第 8 步的材料根没写明是绝对路径');

  // 负例一：相对材料根 —— 仓库根下也不行，入口拒收。
  const relative = spawn(process.execPath, ['tools/cli/run-checks.mjs', '--material-root', '.'], REPO_ROOT);
  assert.notEqual(relative.status, 0, '相对材料根居然通过了，入口的绝对路径门失效');

  // 负例二：先 cd 再跑 —— 仓库相对的 CLI 路径在别处不存在。
  const cdFirst = spawn('/bin/sh', ['-c', 'cd specs/eval-S2-b3v && node tools/cli/run-checks.mjs --material-root "$PWD" --stage=make-decision'], REPO_ROOT);
  assert.notEqual(cdFirst.status, 0, 'cd 之后再跑居然通过了，说明命令不依赖仓库根');

  // 正例：仓库根 + 绝对材料根 —— 必须真绿（用临时空材料根，不押在仓内证据上）。
  const materialRoot = mkdtempSync(join(tmpdir(), 'spec-maker-guardrail-'));
  try {
    const absolute = spawn(process.execPath, ['tools/cli/run-checks.mjs', '--material-root', materialRoot], REPO_ROOT);
    assert.equal(absolute.status, 0, `仓库根 + 绝对材料根应当通过，实际 ${absolute.status}：${absolute.stderr?.trim()}`);
  } finally {
    rmSync(materialRoot, { recursive: true, force: true });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// G8 写集必须逐字等于 brief：多了是越权，少了是漏交，两个方向都算红。
// 防的错误：执行者顺手改了 brief 没批的文件，或漏交 brief 点名的一份；两种
// 都要在提交前被一条比对挡住，而不是等下一包作者发现材料对不上。
// 输入用 eval brief 的写集：派发件 S-2-brief.md 原件不在仓内，其写集逐字转录于
// `specs/eval-S2-b3v/decision-log.md` 决定 4（只列 4 项，另两处为后续扩围申请）。
const EVAL_BRIEF_WRITE_SET = [
  'docs/architecture/move-map.json',
  'tests/contract/new-feature-material-integration.test.mjs',
  'tools/cli/run-checks.mjs',
  'tools/cli/stage-runtime.mjs',
];
const EVAL_SCOPE_EXTENSIONS = [
  'runtime/stage/new-feature-material.mjs',
  'runtime/stage/stage-content-contracts.mjs',
];

const writeSetDiff = (brief, actual) => {
  const declared = new Set(brief);
  const written = new Set(actual);
  return {
    extra: [...written].filter((p) => !declared.has(p)).sort(),
    missing: [...declared].filter((p) => !written.has(p)).sort(),
  };
};

test('G8 写集：逐字等于 brief，多一个或少一个都算越权', () => {
  // 好例：逐字相同 → 零差异。
  assert.deepEqual(writeSetDiff(EVAL_BRIEF_WRITE_SET, EVAL_BRIEF_WRITE_SET),
    { extra: [], missing: [] });

  // 坏例一（记录在案的真实缺陷）：brief 之外加两处未确认的扩围 → 两处都要点名。
  assert.deepEqual(writeSetDiff(EVAL_BRIEF_WRITE_SET, [...EVAL_BRIEF_WRITE_SET, ...EVAL_SCOPE_EXTENSIONS]).extra,
    EVAL_SCOPE_EXTENSIONS);

  // 坏例二：漏交 brief 点名的一份 → 必须报 missing，不能静默过关。
  const dropped = EVAL_BRIEF_WRITE_SET[0];
  assert.deepEqual(writeSetDiff(EVAL_BRIEF_WRITE_SET, EVAL_BRIEF_WRITE_SET.filter((p) => p !== dropped)).missing,
    [dropped]);
});

// ─────────────────────────────────────────────────────────────────────────
// G9 转换回执：被检查接管的那几句散文，正文要么保留原句、要么指向检查。
// 防的错误：散文删了、检查也没接上（或检查日后被删），护栏在两处都不存在，
// 而读者看不出少了什么。这是删除对账的机器面：
//   原版五句都在 → 绿（护栏还靠散文守，检查只是提前接上）；
//   候选件删了散文但留指针 → 绿（护栏搬到检查里）；
//   散文与指针都没有 → 红，且点名少的是哪几句。
const CONVERTED_PROSE = [
  '一次备齐',
  '写到那一步才发现没有合同',
  '都是「模板行」',
  '--material-root <材料根>',
  '只新增或改了允许的规格文件',
];

test('G9 转换回执：被检查接管的散文，正文留原句或留指针', () => {
  const pointer = 'tests/contract/spec-maker-guardrails.test.mjs';
  const missing = CONVERTED_PROSE.filter((sentence) => !body.includes(sentence));
  assert.ok(missing.length === 0 || body.includes(pointer),
    `这些护栏原句被删了，正文又没有指向 ${pointer} 的指针：${JSON.stringify(missing)}`);
});

// ─────────────────────────────────────────────────────────────────────────
// P1 合同字面保真：被测试、运行时、锚点逐字消费的文本，删散文时一个字都不许动。
// 这条在原版与候选件上都应为绿——它是防丢守卫，不是评分。
const CONTRACT_LITERALS = [
  'name: spec-maker',
  '## 开工前备齐哪些件（N-037）',
  'skills/unit-kernel/SKILL.md',
  'skills/spec-specify/SKILL.md',
  'skills/spec-clarify/SKILL.md',
  'skills/spec-plan/SKILL.md',
  'skills/material-writing/SKILL.md',
  'skills/task-breakdown/SKILL.md',
  'skills/wh-review/SKILL.md',
  'skills/backend-testing/SKILL.md',
  'skills/wh-review/contracts/spec-maker.md',
  'skills/spec-plan/templates/phase-template.md',
  'node tools/cli/stage-runtime.mjs review --action=record',
  'review_track: "detail"',
  'surface: "unit/spec-maker"',
  'stage: "make-decision"',
  'unit: "spec-maker"',
  'unit_material',
  'spec_increment',
  'convergence_card',
  'intent_translation',
  'source_refs',
  'context_packet',
  'phase_authorities',
  'phase_index',
  'MATERIAL_FORBIDDEN',
  'BULK_CARRIER_LIMIT_BYTES',
  'same_source_degraded',
  'unavailable',
  'trigger=false',
  'artifact_layout',
  'use.json',
  'layout.md',
  'quality/evidence/build-code/',
  'specs/<task>/phases/<P#>-<slug>.md',
  'specs/<task>/decision-log.md',
  'phases/index.md',
  'node tools/cli/run-checks.mjs',
  'npx --no-install markdownlint-cli2',
  '0 error(s)',
  '[run-checks][material] PASS',
  'phase_count=',
  'task_count=',
  'ORACLE-',
  'git status --short',
];

test('P1 合同字面保真：被逐字消费的字面一个都没少', () => {
  const missing = CONTRACT_LITERALS.filter((literal) => !body.includes(literal) && !raw.includes(literal));
  assert.deepEqual(missing, [], `这些合同字面被删了：${JSON.stringify(missing)}`);
});

// ─────────────────────────────────────────────────────────────────────────
// P2 frontmatter 与步数：name/description 不许丢，11 步不许改名成散文。
test('P2 frontmatter 与 11 步骨架仍在', () => {
  assert.match(raw, /^---\nname: spec-maker\n/, 'frontmatter 丢了 name: spec-maker');
  assert.match(raw, /\ndescription: .+\n/, 'frontmatter 丢了 description');
  assert.equal([...body.matchAll(/^### (\d+)\. /gm)].length, 11, '步骤标题不再是 11 个');
});
