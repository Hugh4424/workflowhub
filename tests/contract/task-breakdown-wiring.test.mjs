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
//  A3 三份 flow 的翻译步都真挂上 task-breakdown、正文同指针、位置早于研究步，
//     且没有第二个步骤重复指向同一对象（不再锁「全文恰好 1 个 skill」）；
//  A4 六处收成集合 size === 1；
//  A5 三个根表的翻译步都挂上 task-breakdown、正文同指针、位置在调研前，无第二处重复指向；
//     designated 已登记；build-code 全文零命中；
//  A8 第 0 条写四问、约束、落点与指针，模板需求表带意图格；
//  A6 catalog／reuse／bundle 三处登记合规，bundle 文件集合＝目录内实际 .md 集合；
//  A7 技能内不复制内核判据，SKILL.md 出现内核指针。
import assert from "node:assert/strict";
import test from "node:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ENTRY_FILES = [
  "workflows/make-decision/SKILL.md",
  "workflows/build-plan/SKILL.md",
  "workflows/build-prd/SKILL.md",
];
const FLOW_FILES = {
  small: {
    file: "workflows/make-decision/flows/small/steps.json",
    translationSlug: "outline-hypothesis",
    researchSlug: "bounded-research",
  },
  normal: {
    file: "workflows/make-decision/flows/normal/steps.json",
    translationSlug: "outline-hypothesis",
    researchSlug: "internal-research-talk",
  },
  planning: {
    file: "workflows/make-decision/flows/planning/steps.json",
    translationSlug: "direction-outline",
    researchSlug: "research",
  },
};
const ROOT_SKILL_STEPS = [
  {
    stage: "make-decision",
    file: "workflows/make-decision/steps.json",
    translationSlug: "outline-hypothesis-talk",
    researchSlug: "research-and-diverge",
    designated: "make-decision:2",
  },
  {
    stage: "build-plan",
    file: "workflows/build-plan/steps.json",
    translationSlug: "read-current-materials",
    researchSlug: "conditional-light-research",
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

test("A3 三份 flow 各有 skill 声明落在翻译步且正文同指针，位置早于研究步", () => {
  const seen = [];
  for (const [level, { file, translationSlug, researchSlug }] of Object.entries(FLOW_FILES)) {
    const steps = JSON.parse(read(file)).steps ?? [];
    // 过去锁「整个 steps.json 恰好 1 个 skill 字段」。给别的步骤加一个不相干的 skill 也会红，
    // 而被保护的是「拆包这一步真挂上了」。按 2026-12-01 用户指令改成：
    // 至少一条声明 + 翻译步必须是 task-breakdown + 没有第二步重复指向同一个 task-breakdown。
    const hits = steps.filter(step => step.skill);
    assert.ok(hits.length >= 1, `${level} 没有任何 skill 声明：翻译步至少要有 ${ANCHOR_REF}`);
    const translation = steps.find(step => step.step_slug === translationSlug);
    assert.ok(translation, `${level} 找不到翻译步 ${translationSlug}`);
    assert.equal(translation.skill, ANCHOR_REF,
      `${level} 翻译步 ${translationSlug} 的 skill 不是 ${ANCHOR_REF}，实为 ${translation.skill || "（空）"}`);
    const duplicated = steps.filter(step => step.step_slug !== translationSlug
      && String(step.skill ?? "").includes("task-breakdown"));
    assert.deepEqual(duplicated, [],
      `${level} 除翻译步外还有步骤把 skill 指向 task-breakdown：同一对象不该挂两处`);
    assert.ok(String(translation.observable_result).includes(ANCHOR_REF),
      `${level} 翻译步正文缺同一指针：轻档只挂字段等于没挂`);
    const translationIndex = steps.findIndex(step => step.step_slug === translationSlug);
    const researchIndex = steps.findIndex(step => step.step_slug === researchSlug);
    assert.ok(translationIndex >= 0 && researchIndex >= 0 && translationIndex < researchIndex,
      `${level} 翻译步不在研究步之前：${translationIndex} vs ${researchIndex}`);
    seen.push(translation.skill);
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
    const hits = steps.filter(step => String(step.skill ?? "").includes("task-breakdown"));
    assert.ok(hits.length >= 1, `${file} 没有把任何步骤的 skill 指向 task-breakdown`);
    refs.push(hits[0].skill);
  }
  assert.equal(new Set(refs).size, 1, `六处指针不是同一 file#anchor：${JSON.stringify([...new Set(refs)])}`);
});

test("A5 三个根表翻译步都挂上 task-breakdown、正文同指针、位置在调研前；build-code 零命中；designated 已登记", () => {
  for (const { stage, file, translationSlug, researchSlug, designated } of ROOT_SKILL_STEPS) {
    const manifest = JSON.parse(read(file));
    const steps = manifest.steps ?? [];
    const hits = steps.filter(step => step.skill === ANCHOR_REF);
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
      assert.ok(researchIndex >= 0 && translationIndex < researchIndex,
        `${stage} 翻译步不在调研步之前：${translationIndex} vs ${researchIndex}`);
    }
    const others = steps.filter(step => step !== hits[0] && String(step.skill ?? "").includes("task-breakdown"));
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
