// 拆包技能接线契约（任务无关）：skills/task-breakdown 与三处入口、三份子流程、三处登记。
//
// 只从真实文件字节观察，不 import 内部函数、不写仓库：
//  - 技能文件、四份 references、三处入口 SKILL.md、三份 flow steps.json、
//    五个根 steps.json、catalog.yaml、reuse-registry.md 都是仓库真实字节；
//  - 六处指针（3 处入口前言 + 3 份 flow 研究步 skill）收成集合判同一 file#anchor；
//  - 不断言「恰好六处」，只断言这六个位置各自在场，将来在别处再加指针不误红。
//
// 七条断言 A1–A7：
//  A1 技能与四份 references 可读，SKILL.md 有 <a id="breakdown-method"> 锚；
//  A2 三处入口各至少 1 处指针，只含「必须按」不含软措辞；
//  A3 三份 flow 的翻译步都真挂上 task-breakdown、正文同指针、位置晚于研究步（P3：先调研再拆包），
//     且没有第二个步骤重复指向同一对象（不再锁「全文恰好 1 个 skill」）；
//  A4 六处收成集合 size === 1；
//  A5 三个根表的翻译步都挂上 task-breakdown、正文同指针、位置在调研后（P3：先调研再拆包），无第二处重复指向；
//     designated 已登记；build-code 全文零命中；
//  A8 第 0 条写四问、约束、落点与指针，模板需求表带意图格；
//  A6 catalog／reuse／bundle 三处登记合规，bundle 文件集合＝目录内实际 .md 集合；
//  A7 技能内不复制内核判据，SKILL.md 出现内核指针。
import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ENTRY_FILES = [
  "workflows/make-decision/SKILL.md",
  "workflows/build-plan/SKILL.md",
  "workflows/build-prd/SKILL.md",
];
const FLOW_FILES = {
  small: {
    file: "workflows/make-decision/flows/small/steps.json",
    translationSlug: "convergence",
    researchSlug: "bounded-research",
  },
  normal: {
    file: "workflows/make-decision/flows/normal/steps.json",
    translationSlug: "module-convergence",
    researchSlug: "internal-research-talk",
  },
  planning: {
    file: "workflows/make-decision/flows/planning/steps.json",
    translationSlug: "outline-revision",
    researchSlug: "research",
  },
};
const ROOT_SKILL_STEPS = [
  {
    stage: "make-decision",
    file: "workflows/make-decision/steps.json",
    translationSlug: "outline-revision-check",
    researchSlug: "research-and-diverge",
    order: "research-before-breakdown",
    designated: "make-decision:4",
  },
  {
    stage: "build-plan",
    file: "workflows/build-plan/steps.json",
    translationSlug: "read-current-materials",
    researchSlug: "conditional-light-research",
    order: "breakdown-before-research",
    designated: "build-plan:1",
  },
  {
    stage: "build-prd",
    file: "workflows/build-prd/steps.json",
    translationSlug: "load-confirmed-inputs",
    // build-prd 的真实开工调研与翻译同在方法第 1 步，步骤表没有独立调研步；
    // 本阶段不判顺序，记具名覆盖限制（不拿任务地图步冒充调研步）。
    researchSlug: null,
    designated: "build-prd:1",
  },
];
const SKILL_DIR = "skills/task-breakdown";
const REF_FILES = [
  "skills/task-breakdown/references/问题陈述模板.md",
  "skills/task-breakdown/references/存在性判据.md",
  "skills/task-breakdown/references/根因影响验收清单.md",
  "skills/task-breakdown/references/逐需求五问审查表.md",
];
const ANCHOR_REF = "skills/task-breakdown/SKILL.md#breakdown-method";
// A step may declare its primary method in `skill` and a second real method in
// `method_refs` (P3 step 4 keeps the route author skill and adds the breakdown
// method). The pointer assertions look at both, never at one field alone.
const refsOf = step => [step.skill, ...(Array.isArray(step.method_refs) ? step.method_refs : [])].filter(Boolean);
const SOFT_WORDS = ["需要时", "可选", "按需", "小改动不", "仅复杂任务", "轻档不", "子流程不"];

const read = relPath => readFileSync(resolve(ROOT, relPath), "utf8");
const isFile = relPath => {
  try {
    return statSync(resolve(ROOT, relPath)).isFile();
  } catch {
    return false;
  }
};
const listMarkdown = dir => {
  const out = [];
  for (const name of readdirSync(resolve(ROOT, dir), { withFileTypes: true })) {
    if (name.isFile() && name.name.endsWith(".md")) out.push(join(dir, name.name));
  }
  return out;
};

test("A1 技能与四份 references 可读，SKILL.md 有 #breakdown-method 锚", () => {
  assert.ok(isFile("skills/task-breakdown/SKILL.md"), "SKILL.md 必须是真实可读文件");
  for (const ref of REF_FILES) assert.ok(isFile(ref), `references 缺失：${ref}`);
  const body = read("skills/task-breakdown/SKILL.md");
  assert.match(body, /<a\s[^>]*\bid\s*=\s*["']breakdown-method["']/u, "SKILL.md 缺 <a id=\"breakdown-method\"> 锚");
});

test("A2 三处入口各至少 1 处指针，只含必须按不含软措辞", () => {
  for (const file of ENTRY_FILES) {
    const hits = read(file)
      .split("\n")
      .filter(line => line.includes("task-breakdown"));
    assert.ok(hits.length >= 1, `${file} 没有指向拆包技能的指针`);
    for (const line of hits) {
      assert.ok(line.includes(ANCHOR_REF), `${file} 指针未指向 ${ANCHOR_REF}`);
      assert.ok(line.includes("必须按"), `${file} 指针缺「必须按」`);
      for (const soft of SOFT_WORDS) {
        assert.ok(!line.includes(soft), `${file} 指针含软措辞「${soft}」`);
      }
    }
  }
});

test("A3 三份 flow 各有 skill 声明落在翻译步且正文同指针，位置晚于研究步", () => {
  const seen = [];
  for (const [level, { file, translationSlug, researchSlug }] of Object.entries(FLOW_FILES)) {
    const steps = JSON.parse(read(file)).steps ?? [];
    // 过去锁「整个 steps.json 恰好 1 个 skill 字段」。给别的步骤加一个不相干的 skill 也会红，
    // 而被保护的是「拆包这一步真挂上了」。按 2026-12-01 用户指令改成：
    // 至少一条声明 + 翻译步必须是 task-breakdown + 没有第二步重复指向同一个 task-breakdown。
    const hits = steps.filter(step => refsOf(step).length);
    assert.ok(hits.length >= 1, `${level} 没有任何 skill 声明：翻译步至少要有 ${ANCHOR_REF}`);
    const translation = steps.find(step => step.step_slug === translationSlug);
    assert.ok(translation, `${level} 找不到翻译步 ${translationSlug}`);
    assert.ok(refsOf(translation).includes(ANCHOR_REF),
      `${level} 翻译步 ${translationSlug} 的声明不含 ${ANCHOR_REF}，实为 ${refsOf(translation).join("、") || "（空）"}`);
    const duplicated = steps.filter(step => step.step_slug !== translationSlug
      && refsOf(step).some(ref => String(ref).includes("task-breakdown")));
    assert.deepEqual(duplicated, [],
      `${level} 除翻译步外还有步骤把 skill 指向 task-breakdown：同一对象不该挂两处`);
    assert.ok(String(translation.observable_result).includes(ANCHOR_REF),
      `${level} 翻译步正文缺同一指针：轻档只挂字段等于没挂`);
    const translationIndex = steps.findIndex(step => step.step_slug === translationSlug);
    const researchIndex = steps.findIndex(step => step.step_slug === researchSlug);
    assert.ok(translationIndex >= 0 && researchIndex >= 0 && researchIndex < translationIndex,
      `${level} 研究步不在翻译步之前（P3：先调研再拆包）：research=${researchIndex} translation=${translationIndex}`);
    seen.push(ANCHOR_REF);
  }
  assert.equal(new Set(seen).size, 1, `三份 flow 的 skill 值不一致：${seen.join(" / ")}`);
});

test("A4 六处指针收成集合 size === 1", () => {
  const refs = [];
  for (const file of ENTRY_FILES) {
    const line = read(file)
      .split("\n")
      .find(item => item.includes("task-breakdown"));
    const m = line?.match(/skills\/task-breakdown\/SKILL\.md#[A-Za-z0-9_-]+/u);
    assert.ok(m, `${file} 找不到 file#anchor 形式的指针`);
    refs.push(m[0]);
  }
  for (const { file } of Object.values(FLOW_FILES)) {
    const steps = JSON.parse(read(file)).steps ?? [];
    // 至少一处指向 task-breakdown；是否重复指向同一对象由 A3 按翻译步判。
    const hits = steps.filter(step => refsOf(step).some(ref => String(ref).includes("task-breakdown")));
    assert.ok(hits.length >= 1, `${file} 没有把任何步骤的 skill 指向 task-breakdown`);
    refs.push(refsOf(hits[0]).find(ref => String(ref).includes("task-breakdown")));
  }
  assert.equal(new Set(refs).size, 1, `六处指针不是同一 file#anchor：${JSON.stringify([...new Set(refs)])}`);
});

test("A5 三个根表翻译步都挂上 task-breakdown、正文同指针、位置按各阶段原序；build-code 零命中；designated 已登记", () => {
  for (const { stage, file, translationSlug, researchSlug, designated, order } of ROOT_SKILL_STEPS) {
    const manifest = JSON.parse(read(file));
    const steps = manifest.steps ?? [];
    const hits = steps.filter(step => refsOf(step).includes(ANCHOR_REF));
    // 过去锁「恰好 1 处」。这里要护的是「翻译步真挂上且没有第二处重复指向」，
    // 所以改成：至少有 1 处 + 翻译步必须是它 + 其它步骤不许再指向同一对象。
    assert.ok(hits.length >= 1, `${stage} 没有任何 task-breakdown 声明`);
    const translationHit = hits.find(hit => hit.step_slug === translationSlug);
    assert.ok(translationHit,
      `${stage} 的 task-breakdown 未落在翻译步 ${translationSlug}，实为 ${hits.map(hit => hit.step_slug).join("、")}`);
    const duplicatedHere = hits.filter(hit => hit.step_slug !== translationSlug);
    assert.deepEqual(duplicatedHere, [],
      `${stage} 除翻译步外还有步骤把 skill 指向 task-breakdown：同一对象不该挂两处`);
    const translation = steps.find(step => step.step_slug === translationSlug);
    assert.ok(translation, `${stage} 找不到翻译步 ${translationSlug}`);
    assert.ok(String(translation.observable_result).includes(ANCHOR_REF),
      `${stage} 翻译步正文缺同一指针：只挂字段等于没挂`);
    const translationIndex = steps.findIndex(step => step.step_slug === translationSlug);
    assert.ok(translationIndex >= 0, `${stage} 找不到翻译步 ${translationSlug}`);
    if (researchSlug) {
      const researchIndex = steps.findIndex(step => step.step_slug === researchSlug);
      // P3 只推翻 make-decision 的顺序：四档先调研再拆包。build-plan 的原期望
      // 保持「先读当前材料（拆包方法）再按需轻调研」，build-prd 没有独立调研步。
      const ordered = order === "research-before-breakdown"
        ? researchIndex >= 0 && researchIndex < translationIndex
        : researchIndex >= 0 && translationIndex < researchIndex;
      assert.ok(ordered, `${stage} 步骤顺序不符（${order}）：research=${researchIndex} translation=${translationIndex}`);
    }
    const others = steps.filter(step => step !== hits[0] && refsOf(step).some(ref => String(ref).includes("task-breakdown")));
    assert.deepEqual(others, [], `${stage} 除翻译步外仍有步骤的 skill 含 task-breakdown`);
    const raw = read(file);
    const count = (raw.match(/task-breakdown/g) ?? []).length;
    // 过去锁「全文恰好 2 次」（skill 值 1 次 + 同一步指针 1 次）。补一句说明就撞红。
    // 那两处已分别由上面的 duplicatedHere 与 observable_result 断言护住，这里只要不是 0。
    assert.ok(count >= 2,
      `${stage} 的 steps.json 全文 task-breakdown 少于 2 次（翻译步 skill 值 1 次 + 同一步 observable_result 指针 1 次），实为 ${count}`);
    const checker = read("tools/cli/check-stage-steps.mjs");
    const mapStart = checker.indexOf("const DESIGNATED_STEP_SKILLS = new Map([");
    assert.ok(mapStart >= 0, "check-stage-steps.mjs 找不到 DESIGNATED_STEP_SKILLS");
    const mapEnd = checker.indexOf("]);", mapStart);
    assert.ok(mapEnd > mapStart, "DESIGNATED_STEP_SKILLS 的 Map 片段不完整");
    const mapBlock = checker.slice(mapStart, mapEnd);
    const key = designated.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(
      `\\[\\s*'${key}'\\s*,\\s*\\{\\s*file:\\s*'skills/task-breakdown/SKILL\\.md'\\s*,\\s*anchor:\\s*'breakdown-method'\\s*\\}\\s*\\]`,
      "u",
    );
    assert.match(mapBlock, pattern, `DESIGNATED_STEP_SKILLS 缺 ${designated} 的 task-breakdown 登记`);
  }
  assert.ok(!read("workflows/build-code/steps.json").includes("task-breakdown"),
    "build-code 不是拆包阶段，正文与声明都不该出现 task-breakdown");
});

test("A8 第 0 条写四问、约束、落点与指针，模板需求表带意图格", () => {
  const body = read("skills/task-breakdown/SKILL.md");
  assert.match(body, /### 第 0 条/u, "第 0 条不存在");
  const start = body.indexOf("### 第 0 条");
  const next = body.indexOf("\n### ", start + 1);
  const section = body.slice(start, next < 0 ? undefined : next);
  for (const question of ["要达成什么", "谁受益", "怎么算达成", "什么不算达成"]) {
    assert.ok(section.includes(question), `第 0 条缺四问里的「${question}」`);
  }
  assert.ok(section.includes("约束") && section.includes("假设"),
    "第 0 条缺人与 AI 的默认约束与假设");
  assert.ok(section.includes("decision-log") && section.includes("需求"),
    "第 0 条没写意图落在决策日志该需求行");
  assert.ok(section.includes("六列") && section.includes("不进"),
    "第 0 条没写意图不进翻译对照六列");
  const paragraphs = section.split(/\n\s*\n/);
  assert.ok(paragraphs.some(p => /package-context\.md/.test(p) && /原始需求翻译契约/.test(p)),
    "第 0 条没在同一段里指向 package-context.md 的「原始需求翻译契约」一节");
  const template = read("skills/decision-log/templates/decision-log-template-v2.md");
  const tableStart = template.indexOf("### 原始需求");
  assert.ok(tableStart >= 0, "模板缺「### 原始需求」节");
  const headerLine = template.slice(tableStart).split("\n").find(line => line.startsWith("| 编号 |"));
  assert.ok(headerLine, "模板需求表缺表头");
  assert.ok(headerLine.includes("意图"), "模板需求表缺「意图」格");
  assert.ok(headerLine.includes("落到哪个包"), "模板需求表缺「落到哪个包」格");
});

test("A6 catalog／reuse／bundle 三处登记合规", () => {
  const catalog = read("skills/catalog.yaml");
  const start = catalog.indexOf("  - name: task-breakdown");
  assert.ok(start >= 0, "catalog.yaml 缺 task-breakdown 条目");
  const next = catalog.indexOf("\n  - name:", start + 1);
  const block = catalog.slice(start, next < 0 ? undefined : next);
  assert.match(block, /^    path: skills\/task-breakdown\/SKILL\.md$/mu, "catalog path 必须是 skills/task-breakdown/SKILL.md");
  assert.match(block, /^    status: native$/mu, "catalog status 必须是 native");
  assert.match(block, /^    used_by_stages: \[make-decision, build-prd, build-plan\]$/mu, "catalog used_by_stages 必须是三阶段字面量数组");
  assert.match(block, /^    dependency_closure: \[\]$/mu, "catalog dependency_closure 必须是数组（此处空）");

  const reuse = read("skills/reuse-registry.md");
  assert.ok(/\|\s*task-breakdown\s*\|[^\n]*\[读取正文\]\(task-breakdown\/SKILL\.md\)/u.test(reuse), "reuse-registry 缺合法 task-breakdown 行");
  assert.ok(isFile("skills/task-breakdown/SKILL.md"), "reuse 指向的正文目标不存在");

  const bundle = JSON.parse(read("skills/task-breakdown/skill-bundle.json"));
  assert.equal(bundle.skill, "task-breakdown", "bundle.skill 必须是 task-breakdown");
  assert.equal(bundle.schema_version, 1, "bundle.schema_version 必须是 1");
  const actual = [...listMarkdown("skills/task-breakdown"), ...listMarkdown("skills/task-breakdown/references")]
    .map(item => relative(resolve(ROOT, SKILL_DIR), resolve(ROOT, item)))
    .sort();
  const declared = [...bundle.files].sort();
  assert.deepEqual(declared, actual, `bundle.files 与目录内实际 .md 集合不符：${JSON.stringify({ declared, actual })}`);
});

test("A7 技能内不复制内核判据，SKILL.md 出现内核指针", () => {
  const offenders = [];
  const scan = dir => {
    for (const name of readdirSync(resolve(ROOT, dir), { withFileTypes: true })) {
      const rel = join(dir, name.name);
      if (name.isDirectory()) scan(rel);
      else if (name.isFile() && name.name.endsWith(".md")) {
        const body = read(rel);
        if (/让谁看到什么变化|谁读不到|失败后果，再写触发条件/u.test(body)) offenders.push(rel);
      }
    }
  };
  scan(SKILL_DIR);
  assert.deepEqual(offenders, [], `技能内复制了内核判据：${offenders.join(", ")}`);
  const body = read("skills/task-breakdown/SKILL.md");
  assert.ok(body.includes("unit-kernel/SKILL.md"), "SKILL.md 缺内核指针 unit-kernel/SKILL.md");
  assert.ok(body.includes("R6"), "SKILL.md 缺内核条号 R6");
});

// ---------------------------------------------------------------------------
// P3/FR-RULES-009 ORACLE-P3-ORDER — 四档真实入口：先看当稿认可，再读拆包、
// 写正式意图、派包作者。工作树、任务、材料与命令都是真实的临时 git 仓库和
// 认证任务；不是内存桩，也不读取本任务自己的问答或回执。
//
// RED（改前同一份文件与同一夹具）：第 2 步的读取退 0 并吐出拆包正文（早读
// 正文）；正式意图候选直接发布（早写正式意图）；make-decision 派发没有前件门
// （早派包，旧码实际生成 brief）。GREEN（改后）：同一命令下三处都具名拒绝；
// 取得同版认可后第 4 步读取退 0；否决、另一版、待答仍停。
// 每档记录读、写、派、否定与恢复七个以上结果；缺行不能算取得目标 RED/GREEN。
const P3_ROUTES = Object.freeze({
  complex: { level: "complex", translationSlug: "outline-revision-check" },
  normal: { level: "normal", translationSlug: "module-convergence" },
  small: { level: "small", translationSlug: "convergence" },
  planning: { level: "planning", translationSlug: "outline-revision" },
});
const P3_PROJECT = "p3orderfixture";
const P3_READ = "skills/task-breakdown/SKILL.md#breakdown-method";
const P3_CHECKER = join(ROOT, "tools/cli/check-stage-steps.mjs");
const P3_RUNTIME = join(ROOT, "tools/cli/stage-runtime.mjs");
const P3_DISPATCH = join(ROOT, "skills/decision-maker/scripts/dispatch.mjs");
const sha256 = value => createHash("sha256").update(value).digest("hex");
const readBytesOrEmpty = path => {
  try { return readFileSync(path); } catch { return Buffer.alloc(0); }
};
const listFiles = path => {
  try { return readdirSync(path).sort(); } catch { return []; }
};
const git = (cwd, args, env) => execFileSync("git", args, {
  cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000,
}).trim();

// 受控业务材料：同一业务题“捕获输出复用的代码变了，怎么发现说明过期？”。
// 草图按出口四件写全“改哪里/谁在何时发现/失败谁接手/怎么验”；候选各写代价、
// 适用条件与否决理由。它是受控文本，不是任何真实用户的答复。
const P3_RESEARCH = `# 受控方案研究（捕获输出复用的代码变了，怎么发现说明过期？）

## 候选与取舍

### 候选 A：只查路径与文件存在

- 代价：快，但看不到真实行为；重命名、改参数或改装配点后仍可能误报未变。
- 适用条件：只改注释或纯文案，且已有可核的调用点快照。
- 否决理由：本题的真实风险是行为漂移，仅查路径不能发现“哪一步开始报过期”。

### 候选 B：重放一次实际业务调用

- 代价：需要一条可重放的调用与期望输出，耗时长于查路径。
- 适用条件：装配点与输入可读，失败退出码与原始输出可观察。
- 为什么选它：能看见漂移发生在哪一步，并留下退出码与原始输出供复核。

## 结论

选 B；A 只作为快速筛查，不作为说明未过期的依据。
`;
const P3_DISPLAY = `# 受控草图展示（v1）

- 改哪里：复用判定与模块卡的装配点说明（capture-settlement 的判定入口与模块卡“装配点”一节）。
- 谁在何时发现：主管第一次写正式意图前按本草图核对；改入口条件后由独立观察者复跑同一调用发现说明过期。
- 失败谁接手：模块 owner 补说明；接线被改坏时由本 Phase 原实施者定向修复并复验。
- 怎么验：同一题分别跑“只查路径”和“重放实际行为”，比较退出码与原始输出；两者结论不同即说明过期。
- 不做什么：不新增公共命令，不改结算规则本身。
`;
const P3_REPLY = `# 受控用户原答（v1）

- 结论：认可当稿（v1）。
- 说明：按候选 B 重放实际行为，保留 A 作为快速筛查。
`;
const P3_INTENT_SOURCE = `# 受控需求来源

## 受控需求

**根本问题**：旧说明在代码变化后仍可通过路径检查。
**什么才算真被解决**：重放实际调用能指出过期说明与接手人。
**理解错的样子**：只查文件存在就宣称说明未过期。
**预期方案**：先重放实际行为，再按结果更新说明。
`;
// 旧派发门的 observed_at 正则不接受 JSON 引号，写成纯文本行才与既有解析器同形。
const p3Upstream = () => `dispatch_id: controlled-upstream-1\nobserved_at: ${new Date().toISOString()}\n`;
const approvalBlock = [
  "", "## 方案调研与确认", "",
  "- **题面**：捕获输出复用的代码变了，怎么发现说明过期？",
  "- **研究原件**：quality/evidence/controlled/research.md",
  "- **候选与取舍**：见研究原件；A 只查路径，B 重放实际行为，各写代价、适用条件与 A 的否决理由。",
  "- **草图展示**：quality/evidence/controlled/display.md",
  "- **展示版本**：v1",
  "- **当稿版本**：v1",
  "- **用户原答**：quality/evidence/controlled/reply.md",
  "- **结论**：认可当稿", "",
].join("\n");

async function p3RouteFixture(route) {
  const { createTrackedTempDir } = await import(pathToFileURL(join(ROOT, "runtime/interface/temp-dir.mjs")).href);
  const { createTask } = await import(pathToFileURL(join(ROOT, "runtime/task/task-handle.mjs")).href);
  const { initializeTaskStore } = await import(pathToFileURL(join(ROOT, "runtime/task/task-store.mjs")).href);
  const lease = createTrackedTempDir(`workflowhub-p3-order-${route}-`);
  const root = lease.path;
  const repo = join(root, "repo");
  const worktree = join(root, "worktree");
  const storage = join(root, "storage");
  const home = join(root, "home");
  for (const path of [storage, home]) mkdirSync(path);
  const env = {
    ...process.env, HOME: home, XDG_CONFIG_HOME: join(home, ".config"),
    WORKFLOWHUB_TASK_DIR: storage, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null",
  };
  for (const key of Object.keys(env)) {
    if (key.startsWith("GIT_") && !["GIT_CONFIG_NOSYSTEM", "GIT_CONFIG_GLOBAL"].includes(key)) delete env[key];
  }
  const baseline = git(ROOT, ["rev-parse", "HEAD"], env);
  // Local object reuse only: no commit, fetch, provider or install is created.
  git(root, ["clone", "--quiet", "--shared", "--single-branch", "--branch", "main", ROOT, repo], env);
  const taskId = `p3order-${route}`;
  git(repo, ["worktree", "add", "--quiet", "-b", `task/p3order/${taskId}`, worktree, baseline], env);
  const task = await createTask({ storageRoot: storage, manifest: {
    schema_version: "1.0.0", project_name: P3_PROJECT, task_id: taskId,
    // P30/T003：钉死为早于闸启用日（requirements-gate 2026-12-14、solution-research
    // 2026-12-14），让本夹具固定走存量任务语义：需求闸只判旧四件，研究质量只判
    // 八字段。运行时刻会让它在启用日之后自动变成 v1，基线随日期漂移。
    created_at: "2026-12-01T00:00:00.000Z", target_repo_root: repo,
    workspace_mode: "existing", workspace_root: worktree, baseline_commit: baseline,
    activation_cohort: "post", execution_mode: "per_invocation",
    record_model: "vnext-single-write", issue_ids: [], inputs: {},
  } });
  await initializeTaskStore(task.taskPath, { taskId });
  const materialRoot = join(worktree, "specs", taskId);
  mkdirSync(materialRoot, { recursive: true });
  const put = (base, rel, value) => {
    const file = join(base, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
  };
  const choiceRel = "quality/evidence/controlled/controlled-choice.json";
  put(task.taskPath, choiceRel, { kind: "controlled-fixture-not-user-reply", selected: route, scope: "controlled p3 route replay" });
  const decision = [
    "# Controlled P3 order fixture",
    "", "## 级别与路线", "", `- 用户选择：${route}`, `- 原 ref：${choiceRel}`, "",
    "## 原始需求", "",
    "受控原话（不是本任务的真实问答）：捕获输出复用的代码变了，怎么发现说明过期？", "",
    "## 需求发现与交接", "", "- 动作 1–8 完成（受控夹具）。", "",
  ].join("\n");
  put(materialRoot, "decision-log.md", decision);
  put(materialRoot, "spec.md", "# Controlled specification\n\nFR-001 / AC-001 preserve the controlled result.\n");
  put(task.taskPath, "quality/evidence/controlled/research.md", P3_RESEARCH);
  put(task.taskPath, "quality/evidence/controlled/display.md", P3_DISPLAY);
  put(task.taskPath, "quality/evidence/controlled/reply.md", P3_REPLY);
  put(task.taskPath, "quality/evidence/controlled/intent-source.md", P3_INTENT_SOURCE);
  put(task.taskPath, "quality/evidence/controlled/upstream.json", p3Upstream());
  put(task.taskPath, "quality/evidence/controlled/section9.md", "# 第 9 条展示与审查对象（受控）\n\n- 对象：受控拆包结果与草图 v1\n");
  put(task.taskPath, "quality/evidence/controlled/authorization.md", "# 本次派发授权（受控）\n\n- 授权：受控回放，不是本任务用户授权\n");
  put(task.taskPath, "quality/evidence/requirements/fixture-requirements-handoff.md", "# 需求交接包\n\n- producer_id: `fixture`\n- status: active\n");
  put(task.taskPath, "quality/evidence/requirements/fixture-denominator.md", "# 独立分母\n\n- producer_id: `fixture-denominator`\n- status: active\n");
  put(task.taskPath, "quality/evidence/requirements/fixture-coverage-check.md", "# 覆盖核对\n\n- 双向差集：∅\n");
  const head = git(worktree, ["rev-parse", "HEAD"], env);
  writeFileSync(join(root, "decision-log.before.md"), decision);
  return { lease, root, repo, worktree, storage, home, env, task, taskId, materialRoot, head, put, decision };
}

const formalTable = `
#### 需求意图表（受控）

##### 需求 1：受控需求

- **根本问题**：旧说明在代码变化后仍可通过路径检查。
- **什么才算真被解决**：重放实际调用能指出过期说明与接手人。
- **理解错的样子**：只查文件存在就宣称说明未过期。
- **预期方案**：先重放实际行为，再按结果更新说明。
`;
function p3WriteBreakdown(f) {
  const files = {
    "quality/evidence/breakdown/001-intent.md": `# 逐条意图翻译（拆包第 0 条）\n\n## 需求 1：受控需求\n\n- **根本问题**：旧说明在代码变化后仍可通过路径检查。\n- **什么才算真被解决**：重放实际调用能指出过期说明与接手人。\n- **理解错的样子**：只查文件存在就宣称说明未过期。\n- **预期方案**：先重放实际行为，再按结果更新说明。\n`,
    "quality/evidence/breakdown/002-coverage.md": `# 第 8 条 覆盖（双向差集）\n\n## 覆盖表\n\n| 包 | 覆盖的需求 |\n| --- | --- |\n| 包 1 | 需求 1 |\n\n## 方向一：源 − 覆盖\n\n**差集 = ∅**\n\n## 方向二：覆盖 − 源\n\n**差集 = ∅**\n`,
    "quality/evidence/breakdown/003-cards.md": `# 二、逐包人话卡\n\n## 包 1：受控包\n\n### ① 根本问题\n\n受控包解决一个能判真假的问题。\n\n### ② 为什么这么解决\n\n不这么解就没有机器判据。\n\n### ③ 包含哪些需求\n\n需求 1。\n\n### ④ 为什么能放一个包\n\n一条需求共用同一条判据。\n`,
  };
  for (const [rel, body] of Object.entries(files)) f.put(f.task.taskPath, rel, body);
  return files;
}
function p3RunCapture(f, label, argv, { cwd = f.worktree, env = f.env } = {}) {
  const result = spawnSync(process.execPath, argv, { cwd, env, encoding: "utf8", timeout: 120000 });
  return {
    action: label,
    argv: [process.execPath, ...argv].map(value => String(value).startsWith(f.root) ? `<root>${relative(f.root, value)}` : value),
    cwd: cwd.startsWith(f.root) ? `<root>${relative(f.root, cwd)}` : cwd,
    exit_code: result.status,
    signal: result.signal ?? null,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error?.message ?? null,
  };
}
function p3Run(f, label, argv, { cwd = f.worktree, env = f.env } = {}) {
  const result = spawnSync(process.execPath, argv, { cwd, env, encoding: "utf8", timeout: 120000 });
  return {
    action: label,
    argv: [process.execPath, ...argv].map(value => String(value).startsWith(f.root) ? `<root>${relative(f.root, value)}` : value),
    cwd: cwd.startsWith(f.root) ? `<root>${relative(f.root, cwd)}` : cwd,
    exit_code: result.status,
    signal: result.signal ?? null,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error?.message ?? null,
  };
}
function p3Json(record) {
  try { return JSON.parse(record.stdout); } catch { return null; }
}
function p3ImplementationShas() {
  const files = {
    "tools/cli/check-stage-steps.mjs": P3_CHECKER,
    "tools/cli/stage-runtime.mjs": P3_RUNTIME,
    "skills/decision-maker/scripts/dispatch.mjs": P3_DISPATCH,
    "skills/task-breakdown/SKILL.md": join(ROOT, "skills/task-breakdown/SKILL.md"),
    "tests/contract/task-breakdown-wiring.test.mjs": join(ROOT, "tests/contract/task-breakdown-wiring.test.mjs"),
  };
  return Object.fromEntries(Object.entries(files).map(([rel, path]) => [rel, sha256(readBytesOrEmpty(path))]));
}
function p3RecordEvidence(route, f, actions) {
  const dir = process.env.P3_EVIDENCE_DIR;
  if (!dir) return;
  const target = join(dir, route);
  const originalsDir = join(target, "originals");
  mkdirSync(originalsDir, { recursive: true });
  const originalFiles = {
    "research.md": join(f.task.taskPath, "quality/evidence/controlled/research.md"),
    "display.md": join(f.task.taskPath, "quality/evidence/controlled/display.md"),
    "reply.md": join(f.task.taskPath, "quality/evidence/controlled/reply.md"),
    "intent-source.md": join(f.task.taskPath, "quality/evidence/controlled/intent-source.md"),
    "upstream.json": join(f.task.taskPath, "quality/evidence/controlled/upstream.json"),
    "section9.md": join(f.task.taskPath, "quality/evidence/controlled/section9.md"),
    "authorization.md": join(f.task.taskPath, "quality/evidence/controlled/authorization.md"),
    "decision-log.before.md": join(f.root, "decision-log.before.md"),
    "decision-log.formal-candidate.md": join(f.root, "formal-intent.md"),
    "decision-log.after-approval.md": join(f.root, "decision-log.after-approval.md"),
    "decision-log.after-formal.md": join(f.root, "decision-log.after-formal.md"),
    "formal-approved-candidate.md": join(f.root, "formal-approved.md"),
    "breakdown-001-intent.md": join(f.task.taskPath, "quality/evidence/breakdown/001-intent.md"),
    "breakdown-002-coverage.md": join(f.task.taskPath, "quality/evidence/breakdown/002-coverage.md"),
    "breakdown-003-cards.md": join(f.task.taskPath, "quality/evidence/breakdown/003-cards.md"),
  };
  const originals = [];
  for (const [name, path] of Object.entries(originalFiles)) {
    const bytes = readBytesOrEmpty(path);
    if (!bytes.length) continue;
    writeFileSync(join(originalsDir, name), bytes);
    originals.push({ name, bytes: bytes.length, sha256: sha256(bytes) });
  }
  writeFileSync(join(target, "meta.json"), `${JSON.stringify({
    route, level: f.routeLevel, head: f.head, task_path: f.task.taskPath,
    material_root: f.materialRoot, worktree: f.worktree, repo: f.repo,
    argv_paths: "absolute paths under <root> are shortened; nothing else is rewritten",
    fixture_kind: "controlled-fixture-not-user-reply (no real user answer, no task materials)",
    implementation_sha256: p3ImplementationShas(),
    originals,
  }, null, 2)}\n`);
  writeFileSync(join(target, "actions.jsonl"), `${actions.map(action => JSON.stringify(action)).join("\n")}\n`);
}

async function replayRoute(route) {
  const f = await p3RouteFixture(route);
  f.routeLevel = route;
  const problems = [];
  const actions = [];
  const push = record => { actions.push(record); return record; };
  const decisionPath = join(f.materialRoot, "decision-log.md");
  const decisionSha = () => sha256(readBytesOrEmpty(decisionPath));
  const readArgs = step => [P3_CHECKER, "--stage=make-decision", `--step=${step}`,
    `--read-step-skill=${P3_READ}`, `--task-path=${f.task.taskPath}`,
    `--material-root=${f.materialRoot}`, `--commit=${f.head}`];
  const outDir = join(f.root, "dispatch-out");
  const outFiles = () => listFiles(outDir);
  const writeApproval = text => writeFileSync(decisionPath, `${text}${approvalBlock}`);
  try {
    // 读：第 2 步不再绑定拆包方法。
    const step2 = push(p3Run(f, "step2-read-breakdown", readArgs(2)));
    const step2Body = p3Json(step2)?.body ?? null;
    if (step2.exit_code === 0) {
      problems.push(`${route}/读/早读正文：未认可当稿时第 2 步仍退 0 并返回拆包正文（bytes=${Buffer.byteLength(step2Body ?? "")}）`);
    } else if (!/技能位置不在当前卡声明内|声明的技能位置/.test(step2.stderr)) {
      problems.push(`${route}/读/早读正文：第 2 步虽非零，但没有点名「技能位置不在当前卡声明内」（stderr=${step2.stderr.trim().slice(0, 400)}）`);
    }

    // 读：第 4 步是拆包入口，但没有同版认可时不得返回正文。
    const noApproval = push(p3Run(f, "step4-read-no-approval", readArgs(4)));
    if (noApproval.exit_code === 0) {
      problems.push(`${route}/读/早读正文：第 4 步在没有「方案调研与确认」时仍返回拆包正文（exit=0）`);
    } else if (!/方案调研与确认|方案调研出口|当稿/.test(noApproval.stderr)) {
      problems.push(`${route}/读/早读正文：第 4 步拒绝没有点名方案调研出口／当稿认可（stderr=${noApproval.stderr.trim().slice(0, 400)}）`);
    }

    // 写：合法早期草稿仍可保存，随后正式意图候选必须被拒且旧字节不动。
    const earlyPath = join(f.root, "early-draft.md");
    writeFileSync(earlyPath, `${readBytesOrEmpty(decisionPath).toString("utf8")}\n## 早期草稿（受控）\n\n- 来源与假设先记，不改正式意图。\n`);
    const earlyBefore = decisionSha();
    const selfcheckRef = join(f.task.taskPath, "quality/evidence/make-decision/selfcheck/decision-log.md.selfcheck.json");
    mkdirSync(dirname(selfcheckRef), { recursive: true });
    writeFileSync(selfcheckRef, `${JSON.stringify({ material_sha256: sha256(readBytesOrEmpty(earlyPath)) })}\n`);
    const early = push(p3Run(f, "draft-early-allowed", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${earlyPath}`]));
    early.decision_sha_before = earlyBefore;
    early.decision_sha_after = decisionSha();
    if (early.exit_code !== 0 || early.decision_sha_after === early.decision_sha_before) {
      problems.push(`${route}/写/合法早稿：早期来源与假设草稿被拒或未保存（exit=${early.exit_code}, stderr=${early.stderr.trim().slice(0, 300)}）`);
    }

    const current = readBytesOrEmpty(decisionPath).toString("utf8");
    const formal = `${current}\n#### 需求意图表（受控）\n\n##### 需求 1：受控需求\n\n- **根本问题**：受控需求今天没有机器判据。\n- **什么才算真被解决**：未认可当稿时正式意图不得发布。\n- **理解错的样子**：把来源草稿当正式意图。\n- **预期方案**：先取得同版认可再写四件。\n`;
    const formalPath = join(f.root, "formal-intent.md");
    writeFileSync(formalPath, formal);
    writeFileSync(selfcheckRef, `${JSON.stringify({ material_sha256: sha256(Buffer.from(formal, "utf8")) })}\n`);
    // P30：正式意图的写入门从方案调研出口移到需求发现闸。交接包先作废一件，
    // 同一份 draft 必须被拒并点名闸，旧字节不动。
    const handoffPath = join(f.task.taskPath, "quality/evidence/requirements/fixture-requirements-handoff.md");
    const handoffBody = readFileSync(handoffPath, "utf8");
    writeFileSync(handoffPath, handoffBody.replace(/status\s*:\s*active/, "status: voided"));
    const beforeFormal = decisionSha();
    const writeNoGate = push(p3Run(f, "draft-formal-no-gate", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${formalPath}`]));
    writeNoGate.decision_sha_before = beforeFormal;
    writeNoGate.decision_sha_after = decisionSha();
    if (writeNoGate.exit_code === 0) {
      problems.push(`${route}/写/早写正式意图：需求闸缺交接包时正式需求意图四件被发布（exit=0）`);
    } else if (!/status: voided|active 的 \*?-requirements-handoff/.test(writeNoGate.stderr)) {
      problems.push(`${route}/写/早写正式意图：拒绝没有点名需求发现闸（stderr=${writeNoGate.stderr.trim().slice(0, 400)}）`);
    } else if (writeNoGate.decision_sha_after !== writeNoGate.decision_sha_before) {
      problems.push(`${route}/写/早写正式意图：拒绝后 decision-log 字节被改写（before=${writeNoGate.decision_sha_before.slice(0, 12)} after=${writeNoGate.decision_sha_after.slice(0, 12)}）`);
    }
    writeFileSync(handoffPath, handoffBody);
    // 正例：闸三件齐、decision-log 里没有「方案调研与确认」，正式意图仍可写入。
    const gateOnly = push(p3Run(f, "draft-formal-gate-only", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${formalPath}`]));
    if (gateOnly.exit_code !== 0) {
      problems.push(`${route}/写/正例：需求闸齐且没有方案调研与确认时正式意图仍被拒（exit=${gateOnly.exit_code}, stderr=${gateOnly.stderr.trim().slice(0, 300)}）`);
    } else if (!readBytesOrEmpty(decisionPath).toString("utf8").includes("#### 需求意图表")) {
      problems.push(`${route}/写/正例：退 0 但正式意图没有落盘`);
    }

    // 派：make-decision 新包在写 brief 前必须过同一出口；无认可时零 brief。
    // 上下文的其它前件按旧码可过的写法给齐，使 RED/GREEN 使用同一份冻结夹具。
    const ctx = {
      name: "p3-controlled-dispatch", goal: "受控回放：未认可当稿不得派包",
      requirements: [{
        source: "quality/evidence/controlled/intent-source.md#受控需求",
        intent: "根本问题：旧说明在代码变化后仍可通过路径检查。\n什么才算真被解决：重放实际调用能指出过期说明与接手人。\n理解错的样子：只查文件存在就宣称说明未过期。\n预期方案：先重放实际行为，再按结果更新说明。",
      }],
      evidence: ["decision-log.md"], boundaries: ["受控"], acceptance: ["受控"],
      open_questions: ["无"], output_path: outDir,
      upstream_evidence: join(f.task.taskPath, "quality/evidence/controlled/upstream.json"),
      stage: "make-decision",
      section9_review: "quality/evidence/controlled/section9.md",
      dispatch_authorization: "quality/evidence/controlled/authorization.md",
    };
    const ctxPath = join(f.root, "dispatch-context.json");
    writeFileSync(ctxPath, `${JSON.stringify(ctx, null, 2)}\n`);
    const dispatchEnv = { ...f.env, WORKFLOWHUB_REPO_ROOT: f.worktree, WORKFLOWHUB_TASK_ROOT: f.task.taskPath };
    const dispatchNo = push(p3Run(f, "dispatch-no-approval", [P3_DISPATCH, ctxPath, "--out", outDir], { env: dispatchEnv }));
    dispatchNo.out_dir_files = outFiles();
    if (dispatchNo.exit_code === 0) {
      problems.push(`${route}/派/早派包：未认可当稿时派发退 0（briefs=${outFiles().join("、") || "无"}）`);
    } else if (!/DISPATCH_PRECONDITION_UNMET/.test(dispatchNo.stderr) || !/方案调研|当稿|拆包/.test(dispatchNo.stderr)) {
      problems.push(`${route}/派/早派包：派发拒绝没有点名方案调研出口／当稿认可（stderr=${dispatchNo.stderr.trim().slice(0, 400)}）`);
    } else if (outFiles().length) {
      problems.push(`${route}/派/早派包：拒绝后仍生成 brief（${outFiles().join("、")}）`);
    }

    // 认可：补「方案调研与确认」后第 4 步退 0 且正文真实可读；否决/另一版/待答仍停。
    writeApproval(readBytesOrEmpty(decisionPath).toString("utf8"));
    writeFileSync(join(f.root, "decision-log.after-approval.md"), readBytesOrEmpty(decisionPath));
    const approved = push(p3Run(f, "step4-read-approved", readArgs(4)));
    const approvedJson = p3Json(approved);
    const approvedBody = approvedJson?.body ?? "";
    if (approved.exit_code !== 0 || !approvedBody.includes("### 第 0 条") || approvedJson?.event?.skill_path !== "skills/task-breakdown/SKILL.md") {
      problems.push(`${route}/读/认可后仍被拒：第 4 步未返回真实拆包正文（exit=${approved.exit_code}, bytes=${Buffer.byteLength(approvedBody)}, stderr=${approved.stderr.trim().slice(0, 400)}）`);
    }
    const base = readBytesOrEmpty(decisionPath).toString("utf8");
    const negative = (label, mutate, expected) => {
      writeFileSync(decisionPath, mutate(base));
      const record = push(p3Run(f, label, readArgs(4)));
      const hit = expected.some(pattern => pattern.test(record.stderr));
      if (record.exit_code === 0 || !hit) {
        problems.push(`${route}/读/${label}：期望具名拒绝（${expected.map(String).join(" / ")}），实际 exit=${record.exit_code} stderr=${record.stderr.trim().slice(0, 300)}`);
      }
    };
    negative("step4-read-rejected", text => text.replace("- **结论**：认可当稿", "- **结论**：否决（用户要求改用第二种）"), [/否决/]);
    negative("step4-read-other-version", text => text.replace("- **展示版本**：v1", "- **展示版本**：v1\n- **当稿版本**：v2").replace("\n- **当稿版本**：v1\n", "\n"), [/展示版本/, /当稿版本/]);
    negative("step4-read-pending", text => text.replace("- **结论**：认可当稿", "- **结论**：待答"), [/待答/]);
    writeFileSync(decisionPath, base);
    const restored = push(p3Run(f, "step4-read-restored", readArgs(4)));
    if (restored.exit_code !== 0) problems.push(`${route}/读/恢复：恢复同版认可后第 4 步仍非零（exit=${restored.exit_code}）`);

    // H1：每个真实的首派包作者步（规划 5 与 7、普通/小改动 4、复杂 9）都必须
    // 在没有拆包完成卡时给出「派包前置未成立」并收回卡；只守其中一个步骤是漏洞。
    const authorSteps = { complex: [9], normal: [4], small: [4], planning: [5, 7] }[route];
    for (const step of authorSteps) {
      const card = push(p3Run(f, `author-card-step${step}`, [P3_CHECKER, "--stage=make-decision", `--step=${step}`, "--card", "--json",
        `--task-path=${f.task.taskPath}`, `--material-root=${f.materialRoot}`, `--commit=${f.head}`]));
      const report = p3Json(card);
      const errors = report?.skill_binding?.errors ?? [];
      const named = errors.some(error => String(error).includes("派包前置"));
      if (card.exit_code === 0 || report?.card || !named) {
        problems.push(`${route}/派/H1：第 ${step} 步作者卡未在拆包未成形时给出派包前置并收卡（exit=${card.exit_code}, card=${report?.card ? "present" : "null"}, errors=${JSON.stringify(errors).slice(0, 220)}）`);
      }
    }

    // H8：同一次 draft 删掉「需求发现与交接」节并写正式意图时，门必须判拟发布
    // 字节，而不是磁盘上的旧闸节。
    const withoutHook = readBytesOrEmpty(decisionPath).toString("utf8")
      .replace(/\n## 需求发现与交接[\s\S]*?(?=\n## |\n#### |$)/, "\n");
    const downgraded = `${withoutHook}\n#### 需求意图表（受控）\n\n##### 需求 1：受控需求\n\n- **根本问题**：同稿删闸节再写正式意图。\n- **什么才算真被解决**：门必须看拟发布字节。\n- **理解错的样子**：拿磁盘旧闸节放行新稿。\n- **预期方案**：拒绝并保留旧字节。\n`;
    const downgradedPath = join(f.root, "formal-without-gate-section.md");
    writeFileSync(downgradedPath, downgraded);
    writeFileSync(selfcheckRef, `${JSON.stringify({ material_sha256: sha256(Buffer.from(downgraded, "utf8")) })}\n`);
    const beforeDowngrade = decisionSha();
    const downgradeWrite = push(p3Run(f, "draft-formal-without-gate-section", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${downgradedPath}`]));
    downgradeWrite.decision_sha_before = beforeDowngrade;
    downgradeWrite.decision_sha_after = decisionSha();
    if (downgradeWrite.exit_code === 0 || downgradeWrite.decision_sha_after !== beforeDowngrade
        || !/没有标题逐字写「需求发现与交接」/.test(downgradeWrite.stderr)) {
      problems.push(`${route}/写/H8：同稿删掉需求发现与交接节并写正式意图未被拒或旧字节被改（exit=${downgradeWrite.exit_code}, changed=${downgradeWrite.decision_sha_after !== beforeDowngrade}, stderr=${downgradeWrite.stderr.slice(0, 220)}）`);
    }

    // H4：派发从主仓根运行、任务工作区在另一 worktree 时，材料根必须优先取
    // manifest.workspace_root；否则会先报「材料根不属于当前任务」而非真正的拆包前置。
    const wrongRepoEnv = { ...f.env, WORKFLOWHUB_REPO_ROOT: f.repo, WORKFLOWHUB_TASK_ROOT: f.task.taskPath };
    const wrongRepo = push(p3Run(f, "dispatch-wrong-repo-env", [P3_DISPATCH, ctxPath, "--out", outDir], { env: wrongRepoEnv }));
    if (wrongRepo.exit_code === 0 || !/方案调研|当稿|拆包/.test(wrongRepo.stderr) || /材料根不属于当前任务/.test(wrongRepo.stderr)) {
      problems.push(`${route}/派/H4：从主仓根派发时未用 manifest.workspace_root 定位材料根（exit=${wrongRepo.exit_code}, stderr=${wrongRepo.stderr.slice(0, 240)}）`);
    }

    // 派：认可但拆包尚未成形时仍不派（同一第 4 步完成卡）。
    const dispatchApproved = push(p3Run(f, "dispatch-approved-no-breakdown", [P3_DISPATCH, ctxPath, "--out", outDir], { env: dispatchEnv }));
    dispatchApproved.out_dir_files = outFiles();
    if (dispatchApproved.exit_code === 0) {
      problems.push(`${route}/派/早派包：当稿认可但拆包未成形时派发仍退 0`);
    } else if (!/拆包产物缺|拆包/.test(dispatchApproved.stderr)) {
      problems.push(`${route}/派/早派包：认可后派发拒绝没有点名未成形的拆包（stderr=${dispatchApproved.stderr.trim().slice(0, 400)}）`);
    }
    if (outFiles().length) {
      problems.push(`${route}/派/早派包：拆包未成形时仍生成 brief（${outFiles().join("、")}）`);
    }
    // G4：范围答复与“复述原话”不得当认可；带 v1 的复述是机检边界（H9），
    // 单独记录其放行结果，交给语义判者，不把它当负例通过。
    const replyPath = join(f.task.taskPath, "quality/evidence/controlled/reply.md");
    const replyOriginal = readBytesOrEmpty(replyPath).toString("utf8");
    writeFileSync(decisionPath, base.replace("- **结论**：认可当稿", "- **结论**：范围答复"));
    const scopeRead = push(p3Run(f, "step4-read-scope-reply", readArgs(4)));
    if (scopeRead.exit_code === 0 || !/范围答复|结论/.test(scopeRead.stderr)) {
      problems.push(`${route}/读/G4：范围答复未被具名拒绝（exit=${scopeRead.exit_code}, stderr=${scopeRead.stderr.slice(0, 200)}）`);
    }
    writeFileSync(replyPath, "# 受控用户原答（复述原话）\n\n题面 v1：捕获输出复用的代码变了，怎么发现说明过期？\n");
    writeFileSync(decisionPath, base.replace("- **结论**：认可当稿", "- **结论**：复述原话"));
    const paraphraseNo = push(p3Run(f, "step4-read-paraphrase-not-approved", readArgs(4)));
    if (paraphraseNo.exit_code === 0 || !/复述原话|结论/.test(paraphraseNo.stderr)) {
      problems.push(`${route}/读/G4：复述原话写认可之外的结论未被具名拒绝（exit=${paraphraseNo.exit_code}, stderr=${paraphraseNo.stderr.slice(0, 200)}）`);
    }
    writeFileSync(decisionPath, base);
    const paraphraseYes = push(p3Run(f, "step4-read-paraphrase-boundary", readArgs(4)));
    paraphraseYes.machine_decision = paraphraseYes.exit_code === 0 ? "passes" : "rejected";
    writeFileSync(replyPath, replyOriginal);

    // G1：同版认可后写正式需求意图四件必须成功，并留下写前/写后字节。
    const withPackageDir = `${base}\n## 包目录\n\n| 包 | 名称 |\n| --- | --- |\n| 包 1 | 受控包 |\n`;
    writeFileSync(decisionPath, withPackageDir);
    const formalApprovedCandidate = `${withPackageDir}${formalTable}`;
    const formalApprovedPath = join(f.root, "formal-approved.md");
    writeFileSync(formalApprovedPath, formalApprovedCandidate);
    writeFileSync(selfcheckRef, `${JSON.stringify({ material_sha256: sha256(Buffer.from(formalApprovedCandidate, "utf8")) })}\n`);
    const beforeApprovedWrite = decisionSha();
    const formalApproved = push(p3Run(f, "draft-formal-approved", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${formalApprovedPath}`]));
    formalApproved.decision_sha_before = beforeApprovedWrite;
    formalApproved.decision_sha_after = decisionSha();
    const approvedDecision = readBytesOrEmpty(decisionPath).toString("utf8");
    if (formalApproved.exit_code !== 0 || formalApproved.decision_sha_after === beforeApprovedWrite
        || !approvedDecision.includes("#### 需求意图表") || !approvedDecision.includes("根本问题")) {
      problems.push(`${route}/写/G1：同版认可后正式意图未写入（exit=${formalApproved.exit_code}, changed=${formalApproved.decision_sha_after !== beforeApprovedWrite}, stderr=${formalApproved.stderr.slice(0, 220)}）`);
    }
    writeFileSync(join(f.root, "decision-log.after-formal.md"), approvedDecision);

    // G2：认可 + 拆包三节成形后，复杂档派发成功；普通/小改动/规划的作者卡
    // 从“派包前置”变为可派发卡（切包成功的机器面）。三档宿主启动仍归 G3。
    p3WriteBreakdown(f);
    if (route === "complex") {
      const dispatchWithBreakdown = push(p3Run(f, "dispatch-approved-with-breakdown", [P3_DISPATCH, ctxPath, "--out", outDir], { env: dispatchEnv }));
      dispatchWithBreakdown.out_dir_files = outFiles();
      if (dispatchWithBreakdown.exit_code !== 0 || (dispatchWithBreakdown.out_dir_files || []).length !== 3) {
        problems.push(`${route}/派/G2：认可+拆包成形后派发未成功或未生成三份 brief（exit=${dispatchWithBreakdown.exit_code}, files=${JSON.stringify(dispatchWithBreakdown.out_dir_files)}, stderr=${dispatchWithBreakdown.stderr.slice(0, 260)}）`);
      }
    }
    const readReceipt = await f.task.captureCommand({
      cwd: f.worktree, slug: "p3-step4-read",
      argv: [process.execPath, P3_CHECKER, "--read-step-skill=skills/task-breakdown/SKILL.md#breakdown-method",
        "--stage=make-decision", "--step=4", `--task-path=${f.task.taskPath}`,
        `--material-root=${f.materialRoot}`, `--commit=${f.head}`],
    });
    for (const step of authorSteps) {
      const cardArgs = [P3_CHECKER, "--stage=make-decision", `--step=${step}`, "--card", "--json",
        `--task-path=${f.task.taskPath}`, `--material-root=${f.materialRoot}`, `--commit=${f.head}`];
      if (step === 4) cardArgs.push(`--current-read-receipt=${readReceipt.receipt_ref}`);
      const card = push(p3Run(f, `author-card-positive-step${step}`, cardArgs));
      const report = p3Json(card);
      const stillBlocked = (report?.skill_binding?.errors ?? []).some(error => String(error).includes("派包前置"));
      if (!report?.card || stillBlocked) {
        problems.push(`${route}/派/G2：认可+拆包成形后第 ${step} 步仍无可派发卡（errors=${JSON.stringify(report?.skill_binding?.errors ?? []).slice(0, 220)}）`);
      }
    }
  } finally {
    p3RecordEvidence(route, f, actions);
    try { f.lease.dispose(); } catch { /* evidence already written; cleanup failure must not hide the result */ }
  }
  return { route, problems, actions };
}

test("ORACLE-P3-ORDER 四档真实入口：认可当稿后才读拆包、写正式意图、派包作者", async () => {
  const results = [];
  for (const route of Object.keys(P3_ROUTES)) results.push(await replayRoute(route));
  const problems = results.flatMap(result => result.problems);
  const summary = results.map(result => `${result.route}: ${result.problems.length ? result.problems.join("；") : "读/写/派/否定/恢复均按新序"}`).join("\n");
  assert.deepEqual(problems, [], `${problems.length} 个目标失败（每档读/写/派/否定/恢复）：\n${summary}`);
});

// P30/R29-a ORACLE-P30-INTENT-AT-REQUIREMENTS — 正式意图的写入门是需求发现闸
// （交接包／分母／覆盖核对／逐条确认），不是方案调研出口；同一次 draft 的闸节
// 也按拟发布字节判，不拿磁盘旧节放行。
//
// RED（改前）：① 缺交接包时仍被方案出口拒，stderr 不点名需求发现闸；
// ② 闸三件齐且没有「方案调研与确认」时仍被拒（exit!=0）；③ 同稿删闸节仍被
// 方案出口拒，点不到闸。GREEN（改后）：①③ 退非 0 且点名闸、旧字节不动；
// ② 退 0 且正式意图落盘。
test("ORACLE-P30-INTENT-AT-REQUIREMENTS 正式意图只走需求发现闸，且判拟发布字节", async () => {
  const f = await p3RouteFixture("normal");
  const problems = [];
  const decisionPath = join(f.materialRoot, "decision-log.md");
  const decisionSha = () => sha256(readBytesOrEmpty(decisionPath));
  const selfcheckRef = join(f.task.taskPath, "quality/evidence/make-decision/selfcheck/decision-log.md.selfcheck.json");
  mkdirSync(dirname(selfcheckRef), { recursive: true });
  const formalTable = "\n#### 需求意图表（受控）\n\n##### 需求 1：受控需求\n\n- **根本问题**：受控需求今天没有机器判据。\n- **什么才算真被解决**：正式意图只在需求发现闸之后发布。\n- **理解错的样子**：把方案出口当正式意图的门。\n- **预期方案**：先过闸再写四件。\n";
  const draft = text => {
    const inputPath = join(f.root, `p30-intent-${sha256(Buffer.from(text, "utf8")).slice(0, 12)}.md`);
    writeFileSync(inputPath, text);
    writeFileSync(selfcheckRef, `${JSON.stringify({ material_sha256: sha256(Buffer.from(text, "utf8")) })}\n`);
    const before = decisionSha();
    const record = p3Run(f, "p30-intent-draft", [P3_RUNTIME, "run", "--action=draft",
      "--stage=make-decision", `--project=${P3_PROJECT}`, `--task=${f.taskId}`,
      `--task-path=${f.task.taskPath}`, "--name=decision-log.md", `--input=${inputPath}`]);
    record.decision_sha_before = before;
    record.decision_sha_after = decisionSha();
    return record;
  };
  try {
    const base = readBytesOrEmpty(decisionPath).toString("utf8");
    if (base.includes("## 方案调研与确认")) problems.push("夹具基线不应含「方案调研与确认」节");
    // ① 需求闸缺一件：交接包作废，同一次 draft 写正式意图必须被拒并点名闸。
    const handoffPath = join(f.task.taskPath, "quality/evidence/requirements/fixture-requirements-handoff.md");
    const handoffBody = readFileSync(handoffPath, "utf8");
    writeFileSync(handoffPath, handoffBody.replace(/status\s*:\s*active/, "status: voided"));
    const noGate = draft(`${base}${formalTable}`);
    if (noGate.exit_code === 0) {
      problems.push(`① 需求闸缺交接包时正式意图被发布（exit=0）`);
    } else if (!/status: voided|active 的 \*?-requirements-handoff/.test(noGate.stderr)) {
      problems.push(`① 拒绝没有点名需求发现闸（stderr=${noGate.stderr.trim().slice(0, 400)}）`);
    } else if (noGate.decision_sha_after !== noGate.decision_sha_before) {
      problems.push(`① 拒绝后 decision-log 字节被改写（before=${noGate.decision_sha_before.slice(0, 12)} after=${noGate.decision_sha_after.slice(0, 12)}）`);
    }
    writeFileSync(handoffPath, handoffBody);
    // ② 正例：闸三件齐、没有「方案调研与确认」，正式意图仍可写入。
    const gateOnly = draft(`${base}${formalTable}`);
    if (gateOnly.exit_code !== 0) {
      problems.push(`② 需求闸齐且没有方案调研与确认时正式意图被拒（exit=${gateOnly.exit_code}, stderr=${gateOnly.stderr.trim().slice(0, 400)}）`);
    } else if (!readBytesOrEmpty(decisionPath).toString("utf8").includes("#### 需求意图表")) {
      problems.push("② 退 0 但正式意图没有落盘");
    }
    // ③ 同一份 draft 删掉「需求发现与交接」节并改写正式值：按拟发布字节拒，
    // 磁盘旧闸节不能替它放行。
    const withFormal = readBytesOrEmpty(decisionPath).toString("utf8");
    const withoutHook = withFormal
      .replace(/\n## 需求发现与交接[\s\S]*?(?=\n## |\n#### |$)/, "\n")
      .replace("- **根本问题**：受控需求今天没有机器判据。", "- **根本问题**：同稿删闸节后改写的正式值。");
    if (withoutHook.includes("需求发现与交接")) problems.push("③ 夹具删除闸节失败");
    const removed = draft(withoutHook);
    if (removed.exit_code === 0) {
      problems.push("③ 同一次 draft 删掉闸节仍发布正式意图（exit=0）");
    } else if (!/没有标题逐字写「需求发现与交接」/.test(removed.stderr)) {
      problems.push(`③ 拒绝没有点名需求发现闸（stderr=${removed.stderr.trim().slice(0, 400)}）`);
    } else if (removed.decision_sha_after !== removed.decision_sha_before) {
      problems.push(`③ 拒绝后 decision-log 字节被改写（before=${removed.decision_sha_before.slice(0, 12)} after=${removed.decision_sha_after.slice(0, 12)}）`);
    }
  } finally {
    try { f.lease.dispose(); } catch { /* evidence already written; cleanup failure must not hide the result */ }
  }
  assert.deepEqual(problems, [], `${problems.length} 个目标失败（正式意图写入门）：\n${problems.join("\n")}`);
});

test("ORACLE-P3-FIX 位置核对按数值与次序，不靠 typeof 或成员存在", async () => {
  const { resolveCommonSteps } = await import(pathToFileURL(join(ROOT, "tools/cli/check-stage-steps.mjs")).href);
  const root = JSON.parse(readFileSync(join(ROOT, "workflows/make-decision/steps.json"), "utf8"));
  const defs = JSON.parse(readFileSync(join(ROOT, "workflows/make-decision/flows/normal/steps.json"), "utf8")).steps;
  const baseline = resolveCommonSteps({ rootManifest: root, level: "normal", definitions: defs });
  assert.deepEqual(baseline.gaps, [], "基线挂载不应有缺口");
  const gateOf = manifest => manifest.common_steps.find(entry => entry.common_id === "solution-research-gate");
  const badMount = structuredClone(root);
  gateOf(badMount).attach_to.normal = "outline-hypothesis";
  assert.ok(resolveCommonSteps({ rootManifest: badMount, level: "normal", definitions: defs }).gaps.some(gap => /第 2 步/.test(gap)),
    "挂到第 2 步必须具名");
  const reordered = structuredClone(defs);
  const step4 = reordered.findIndex(step => Number(step.step_id) === 4);
  const step3 = reordered.findIndex(step => Number(step.step_id) === 3);
  const [four] = reordered.splice(step4, 1);
  reordered.splice(step3, 0, four);
  assert.ok(resolveCommonSteps({ rootManifest: root, level: "normal", definitions: reordered }).gaps.some(gap => /研究必须先于|排在其前/.test(gap)),
    "把第 4 步排到第 3 步之前必须具名");
  const missingId = structuredClone(defs);
  delete missingId.find(step => step.step_slug === "internal-research-talk").step_id;
  assert.ok(resolveCommonSteps({ rootManifest: root, level: "normal", definitions: missingId }).gaps.some(gap => /不是可判整数/.test(gap)),
    "挂载步缺 step_id 必须具名");
  const stringId = structuredClone(defs);
  stringId.find(step => step.step_slug === "internal-research-talk").step_id = "3";
  stringId.find(step => step.step_slug === "module-convergence").step_id = "4";
  assert.deepEqual(resolveCommonSteps({ rootManifest: root, level: "normal", definitions: stringId }).gaps, [],
    "字符串数字 step_id 归一后应可判");
});

test("ORACLE-P3-FIX 遗留任务无 workspace_root 时用仓库归属作最小证明", async () => {
  const { solutionResearchGateGaps } = await import(pathToFileURL(join(ROOT, "tools/cli/check-stage-steps.mjs")).href);
  const dir = mkdtempSync(join(tmpdir(), "p3-legacy-owner-"));
  try {
    const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    const repo = join(dir, "repo");
    mkdirSync(join(repo, "specs", "legacy-task"), { recursive: true });
    git(repo, ["init", "-q"]);
    writeFileSync(join(repo, "specs", "legacy-task", "placeholder.md"), "# placeholder\n");
    git(repo, ["add", "."]);
    git(repo, ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "fixture"]);
    const task = join(dir, "Projects", "fixture", "tasks", "legacy-task");
    mkdirSync(task, { recursive: true });
    writeFileSync(join(task, "task.json"), JSON.stringify({
      schema_version: "1.0.0", project_name: "fixture", task_id: "legacy-task",
      target_repo_root: repo, activation_cohort: "post",
    }));
    const material = join(repo, "specs", "legacy-task");
    for (const [rel, body] of [
      ["quality/evidence/controlled/research.md", "研究"],
      ["quality/evidence/controlled/display.md", "草图 v1"],
      ["quality/evidence/controlled/reply.md", "认可当稿（v1）"],
    ]) {
      mkdirSync(join(task, rel, ".."), { recursive: true });
      writeFileSync(join(task, rel), body);
    }
    writeFileSync(join(material, "decision-log.md"), [
      "## 方案调研与确认", "",
      "- **题面**：受控遗留任务题面", "- **研究原件**：quality/evidence/controlled/research.md",
      "- **候选与取舍**：两个方向不同的做法与代价", "- **草图展示**：quality/evidence/controlled/display.md",
      "- **展示版本**：v1", "- **当稿版本**：v1", "- **用户原答**：quality/evidence/controlled/reply.md",
      "- **结论**：认可当稿", "",
    ].join("\n"));
    const gaps = solutionResearchGateGaps({ taskPath: task, materialRoot: material });
    assert.ok(!gaps.some(gap => /材料根不属于|任务身份不可读|另一仓库/.test(gap)),
      `遗留任务本仓库材料根不应被归属检查拒绝：${gaps.join("；")}`);
    const other = join(dir, "other");
    mkdirSync(join(other, "specs", "legacy-task"), { recursive: true });
    git(other, ["init", "-q"]);
    writeFileSync(join(other, "specs", "legacy-task", "placeholder.md"), "# other\n");
    git(other, ["add", "."]);
    git(other, ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "other"]);
    const foreign = solutionResearchGateGaps({ taskPath: task, materialRoot: join(other, "specs", "legacy-task") });
    assert.ok(foreign.some(gap => /另一仓库|不属于/.test(gap)), "另一仓库的 specs/<task_id> 必须被拒");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
