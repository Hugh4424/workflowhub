/**
 * P4/T008 契约测试：执行者出现在步骤里，产物出处可核（ORACLE-P4-UNIT-DELEGATION）。
 *
 * 只证结构事实：七份步骤表的结果首句写出执行者与技能、四支单元技能的角色段改成执行者自派、
 * 产物头带 origin 且下游先核、歧义归主会话、开工先读所属包需求与意图。
 * B1–B9（含 B1b、B3b）的兑现仍由独立读者按真实步骤、真实回传与真实负例判；
 * 本文件不代替审查结论，也不把首句字符串命中当行为已改。
 *
 * 改前目标 RED 的具名失败：
 * - 步骤首句只有动作、没有执行者；主会话仍是派审查与测试的人；
 * - 执行者没有自派权；产物头没有 origin；下游开工不核出处。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const nodeTest = await import("node:test");
const vitest = process.env.VITEST ? await import("vitest") : null;
const test = vitest ? vitest.test : nodeTest.default;

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const exists = (path) => { try { readFileSync(resolve(ROOT, path)); return true; } catch { return false; } };
const unitSkillFor = (unit) => `skills/${unit}/SKILL.md`;
const stepsOf = (path) => JSON.parse(read(path)).steps;
const step = (path, slug) => {
  const hit = stepsOf(path).find((item) => item.step_slug === slug);
  assert.ok(hit, `${path} 找不到步骤 ${slug}`);
  return hit;
};

const UNITS = [
  ["skills/decision-maker/SKILL.md", "decision-maker"],
  ["skills/phase-maker/SKILL.md", "phase-maker"],
  ["skills/task-maker/SKILL.md", "task-maker"],
  ["skills/run-phase/SKILL.md", "run-phase"],
];
const UNIT_BRIEF = "派遣子代理执行 decision-maker 技能进行逐包收敛";

test("B5 根步骤表的结果首句写出执行者与技能", () => {
  // 2026-12-14 转正后：make-decision 的根表与三条 flows 改写首句，执行者改成「每包一个 <单元>」
  // 的写法；build-plan/build-prd/build-code 仍用「派遣子代理执行 <单元> 技能」。两套都写出
  // 执行者与技能，按各自当前首句断言。
  const cases = [
    ["workflows/make-decision/steps.json", "module-convergence", "每包一个 decision-maker"],
    ["workflows/build-plan/steps.json", "spec-plan", "派遣子代理执行 phase-maker 技能进行 Phase 设计"],
    ["workflows/build-prd/steps.json", "expand-single-prd", "派遣子代理执行 task-maker 技能进行任务设计"],
    ["workflows/build-code/steps.json", "write-red-tests", "派遣子代理执行 run-phase 技能进行 Phase 执行"],
    ["workflows/build-code/steps.json", "implement-change", "派遣子代理执行 run-phase 技能进行 Phase 执行"],
    ["workflows/build-code/steps.json", "run-tests", "派遣子代理执行 run-phase 技能进行 Phase 执行"],
    ["workflows/build-code/steps.json", "scan-diff", "派遣子代理执行 run-phase 技能进行 Phase 执行"],
    ["workflows/build-code/steps.json", "review-change", "执行者派遣二级审查子代理审查当前改动"],
    ["workflows/build-code/steps.json", "analyze-review-findings", "执行者直接处置审查与测试回传"],
  ];
  for (const [file, slug, opener] of cases) {
    const observed = String(step(file, slug).observable_result ?? "");
    assert.ok(observed.startsWith(opener), `${file} 的 ${slug} 结果首句缺「${opener}」，实为：${observed.slice(0, 40)}`);
  }
  // P3/H2：small 第 3 步调研不派包作者，第 4 步拆包与方向审后首次派 spec-maker，
  // 第 4/5 步同一实例续写；small 没有 write-light-materials，不套 normal 的同实例分支。
  const smallStep3 = step("workflows/make-decision/flows/small/steps.json", "bounded-research");
  const smallStep4 = step("workflows/make-decision/flows/small/steps.json", "convergence");
  assert.ok(!String(smallStep3.observable_result ?? "").includes("spec-maker"),
    `small 第 3 步不应把 spec-maker 包作者放进调研步：${String(smallStep3.observable_result ?? "").slice(0, 60)}`);
  assert.ok(String(smallStep4.observable_result ?? "").includes("spec-maker"),
    `small 第 4 步作者槽没有点名 spec-maker：${String(smallStep4.observable_result ?? "").slice(0, 60)}`);
  assert.match(String(smallStep4.observable_result ?? ""), /同版认可后[\s\S]{0,120}每包一个 spec-maker 收敛/,
    "small 第 4 步首句不是拆包后首次派同一实例");
  assert.equal(smallStep4.step_slug, "convergence", "small 第 4 步 slug 不是 convergence");
  for (const [file, slug, opener] of [
    ["workflows/make-decision/flows/normal/steps.json", "module-convergence", "消费 decision-log.md#方案调研与确认"],
    ["workflows/make-decision/flows/planning/steps.json", "task-convergence", "方向审处置后主会话先备齐所有包上下文"],
  ]) {
    const ownStep = step(file, slug);
    const observed = String(ownStep.observable_result ?? "");
    assert.ok(observed.startsWith(opener), `${file} 的 ${slug} 结果首句没写出派遣 ${opener} 的执行者`);
    assert.ok(!observed.includes("并行"), `${file} 的 ${slug} 首句误加了并行承诺：并行条件归 P6/T011`);
    if (observed.includes("spec-maker")) {
      assert.equal(String(ownStep.skill?.file ?? ""), "skills/spec-maker/SKILL.md",
        `${file} 的 ${slug} 没有把 skill.file 指到新角色正文`);
      assert.equal(String(ownStep.skill?.anchor ?? ""), "ordinary-package-work",
        `${file} 的 ${slug} 的 skill.anchor 没指到 ordinary-package-work`);
      const sameInstance = step(file, "write-light-materials");
      assert.equal(String(sameInstance.skill?.file ?? ""), "skills/spec-maker/SKILL.md",
        `${file} 的 write-light-materials 没有声明同一实例续写的技能位置`);
    }
  }
});

test("B1 主会话只派活：四支单元技能的角色段改成执行者自派", () => {
  const banned = [
    "主会话派执行者与审查者",
    "主会话每 Phase 派开发者（唯一写者）、独立审查者与独立测试者",
    "主会话派；两位独立审查者",
    "主会话派两个角色：执行者是第 4 步内容作者本人",
    "审查子代理由主会话派",
  ];
  for (const [file, unit] of UNITS) {
    const text = read(file);
    assert.ok(text.includes(`${unit}`), `${file} 丢了单元名 ${unit}`);
    const role = text.slice(text.indexOf("## 角色"), text.indexOf("\n## ", text.indexOf("## 角色") + 3));
    assert.ok(role.length > 200, `${file} 的角色节读不到`);
    // 2026-12-14 转正后：同一件事有三种当前措辞——「执行者…自派」「自派…二级」
    // 「你必须派二级子代理…同批自派独立审查者与独立测试者」，任一种都算写明自派。
    assert.match(role, /执行者[^。\n]{0,40}自派|自派[^。\n]{0,20}二级|你[^。\n]{0,10}必须派[^。\n]{0,30}(二级子代理|同源审查|独立审查)/u, `${file} 的角色段没写执行者自派二级审查与测试`);
    assert.match(role, /主会话[^。\n]{0,30}派|派[^。\n]{0,10}执行者/u, `${file} 的角色段没写主会话只派执行者`);
    for (const phrase of banned) assert.ok(!role.includes(phrase), `${file} 的角色段仍有旧口径「${phrase}」`);
  }
});

test("B1b 单元审查走 wh-review 真实入口，原件能读出本次单元身份", () => {
  for (const [file, unit] of UNITS) {
    const text = read(file);
    const role = text.slice(text.indexOf("## 角色"), text.indexOf("\n## ", text.indexOf("## 角色") + 3));
    assert.ok(role.includes("skills/wh-review/SKILL.md"), `${file} 的角色段没把审查接到 wh-review 真实入口`);
    assert.ok(text.includes(`unit=${unit}`), `${file} 没有声明 unit=${unit} 身份`);
    assert.match(text, /(单元名|unit=)[^\n]{0,40}(面名|card|section|阶段面)/u, `${file} 没写原件要读出的单元名与面名`);
  }
});

test("B2/B8 产物头写 origin，下游开工先核出处再收", () => {
  const dispatch = read("skills/decision-maker/scripts/dispatch.mjs");
  assert.ok(dispatch.includes("origin: <本轮 reviewer-brief.md 的路径>") || dispatch.includes("origin: <生成这张卡的本轮 brief 路径>"), "dispatch brief 没有要求产物头写 origin");
  assert.match(dispatch, /按 origin 打开本轮 brief 原件/u, "dispatch brief 没写下游按 origin 打开本轮 brief");
  assert.match(dispatch, /不属于本轮派发即停收/u, "dispatch brief 没写「不属于本轮派发即停收」");
  for (const [file] of UNITS) {
    const text = read(file);
    assert.match(text, /origin/u, `${file} 没把产物头 origin 写进原件口径`);
    assert.match(text, /不属于本轮派发[^。\n]{0,10}停收|停收/u, `${file} 没写缺件或不属于本轮派发即停收`);
  }
  const buildCode = read("workflows/build-code/steps.json");
  assert.match(buildCode, /按 origin 打开本轮 brief/u, "build-code 步骤表没写下游开工先按 origin 核本轮 brief");
});

test("B4 审查与测试回传直接回执行者；主会话口径只留指针不复述", () => {
  // 2026-12-04 改：本用例原来要求四支**各自写出**「主会话不代派、不转述」。
  // 但 N-045 判「同一句口径只在一处说了算」，内核 :390 明写「不在单元技能里再写一份」——
  // 两条要求直接冲突：照 B4 写就违反 N-045，照 N-045 收成指针就过不了 B4。
  // 现在改成：**回传直接回执行者**这条实质要求照旧断言；
  // 「主会话口径」改为核**指向内核权威节的指针在**（这才是 N-045 要的形状）。
  // 判者 r12 指出旧的 B4 会让四支被迫复述；action-reader2 实测：照 N-045 收干净后 B4 变红 4 条。
  for (const [file, unit] of UNITS) {
    const text = read(file);
    assert.match(text, /findings 回执行者/u, `${file} 没写 findings 回执行者`);
    assert.match(text, /skills\/unit-kernel\/SKILL\.md#谁写谁判谁签/u,
      `${file} 没指向内核「谁写、谁判、谁签」权威节——按 N-045 同一句口径只在一处说了算，本支应留指针而不是复述`);
  }
});

test("B6 一包一个执行子代理，二级预算由执行者自己定", () => {
  const text = read("skills/run-phase/SKILL.md");
  assert.match(text, /谁测试谁审查[^。\n]{0,40}执行者|执行者[^。\n]{0,40}(自己定|自行决定)[^。\n]{0,20}(测试|审查)/u, "run-phase 没写谁测试谁审查由执行者自己定");
  const decision = read("skills/decision-maker/SKILL.md");
  assert.match(decision, /主会话不替[^。\n]{0,20}定|不替执行者定应派几个/u, "decision-maker 没写主会话不替执行者定二级个数");
});

test("B7 真歧义由主会话用 talk 问，执行者不直接找用户", () => {
  for (const [file, unit] of UNITS) {
    const text = read(file);
    assert.match(text, /执行者[^。\n]{0,40}不(直接)?(找|问)用户|子代理[^。\n]{0,20}没有[^。\n]{0,10}通道/u, `${file} 没写执行者不直接找用户`);
    // 2026-12-14 转正后：run-phase 写「真歧义…由主会话按 skills/talk-with-zhipeng/SKILL.md
    // 汇总后用提问工具问一次」，句内距离更长；同一句内仍要求 talk 与「问」同时在场。
    assert.match(text, /(真歧义|歧义)[^。]{0,120}(talk-with-zhipeng|talk)[^。]{0,60}(问|提问)|主会话用 talk/u, `${file} 没写真歧义由主会话用 talk 问`);
  }
});

test("B9 开工先读所属包需求与意图翻译表", () => {
  const runPhase = read("skills/run-phase/SKILL.md");
  assert.match(runPhase, /开工[^。\n]{0,20}先读[^。\n]{0,30}(包需求|需求与意图)/u, "run-phase 没写执行者开工先读所属包需求与意图");
  const taskMaker = read("skills/task-maker/SKILL.md");
  assert.match(taskMaker, /开工[^。\n]{0,20}先读[^。\n]{0,30}(包需求|需求与意图)/u, "task-maker 没写开工先读所属包需求与意图");
  const buildPrd = read("workflows/build-prd/steps.json");
  assert.match(buildPrd, /需求与意图翻译表/u, "build-prd 第 4 步没写执行者开工先读所属包需求与意图翻译表");
});

test("关联归属：主会话仍问用户与发总结卡，卡形状指 R9 并注明依赖 P5", () => {
  const buildCode = read("workflows/build-code/SKILL.md");
  assert.match(buildCode, /总结卡[^。\n]{0,40}(主会话|R9)/u, "build-code 没写总结卡由主会话发送、形状指 R9");
  assert.match(buildCode, /R9[^。\n]{0,40}P5|P5[^。\n]{0,40}R9/u, "build-code 没写 R9 未落时依赖 P5");
  const agents = read("AGENTS.md");
  assert.match(agents, /执行者[^。\n]{0,30}(派|发)[^。\n]{0,20}(审查|测试)/u, "AGENTS 派发段没写执行者自派审查与测试");
  assert.match(agents, /主会话[^。\n]{0,30}brief/u, "AGENTS 派发段没写主会话只给执行者 brief");
  const standard = read("docs/standard-workflow.md");
  assert.match(standard, /执行者[^。\n]{0,30}(自派|自己派)/u, "标准工作方法三角色段没写执行者自派审查与测试");
});

test("B10 测试子代理按 Phase 卡逐条做功能验收，命令退 0 不等于通过", () => {
  const runPhase = read("skills/run-phase/SKILL.md");
  for (const heading of ["## 第 5 步", "## 第 6 步"]) {
    const start = runPhase.indexOf(heading);
    assert.ok(start >= 0, `run-phase 缺 ${heading}`);
    const rest = runPhase.slice(start);
    const next = rest.indexOf("\n## ", 1);
    const section = next < 0 ? rest : rest.slice(0, next);
    assert.match(section, /逐条做功能验收/u, `${heading} 没写测试子代理按 Phase 卡逐条做功能验收`);
    assert.ok(section.includes("quality/evidence/<phase>/acceptance/"), `${heading} 没写验收观察落 quality/evidence/<phase>/acceptance/`);
    assert.match(section, /退 0 不等于验收通过|exit 0 不等于/u, `${heading} 没写「命令退 0 不等于验收通过」`);
  }
});

test("B11 发现问题回开发，改完由同一测试子代理复测受影响验收", () => {
  const runPhase = read("skills/run-phase/SKILL.md");
  const start = runPhase.indexOf("## 第 6 步");
  const rest = runPhase.slice(start);
  const section = rest.slice(0, rest.indexOf("\n## ", 1));
  assert.match(section, /同一个[^\n。]{0,20}测试子代理复测/u, "第 6 步没写「同一个测试子代理复测」");
  assert.match(section, /根因/u, "第 6 步没写先写清根因");
  assert.match(section, /通知开发子代理修/u, "第 6 步没写通知开发子代理修");
  assert.match(section, /不换人|跳过复测/u, "第 6 步没写换人或跳过复测不通过");
  assert.match(runPhase, /复测受影响验收/u, "run-phase 全文没写复测受影响验收");
});

test("B12 异源归属分路：run-phase 用外部 OCR，另三支走 wh-review 异源路径", () => {
  const runPhase = read("skills/run-phase/SKILL.md");
  assert.match(runPhase, /异源[^\n。]{0,60}外部 OCR/u, "run-phase 没写本单元异源＝外部 OCR");
  for (const [file, unit] of UNITS) {
    const text = read(file);
    assert.match(text, /同源[^\n。]{0,20}异源/u, `${file} 没写要交「同源 + 异源」两件`);
    assert.match(text, /异源不可用记 `unavailable` 并继续|真实不可用记原原因与覆盖缺口并继续/u, `${file} 没写异源不可用记 unavailable 并继续`);
    assert.match(text, /不因异源缺失停(单元|安全工作)/u, `${file} 没写不因异源缺失停单元`);
    if (unit !== "run-phase") assert.match(text, /`skills\/wh-review` 的异源路径/u, `${file} 没写异源走 wh-review 的异源路径`);
    assert.ok(!/异源[^\n。]{0,10}（可选）/u.test(text), `${file} 把异源写成了可选`);
  }
});

test("四个阶段技能写清上下文与派发：给什么、先读什么、派谁、落哪、回给谁", () => {
  for (const [file, name] of [
    ["workflows/make-decision/SKILL.md", "make-decision"],
    ["workflows/build-plan/SKILL.md", "build-plan"],
    ["workflows/build-prd/SKILL.md", "build-prd"],
    ["workflows/build-code/SKILL.md", "build-code"],
  ]) {
    const text = read(file);
    assert.match(text, /主会话给执行子代理/u, `${name} 没写主会话给执行子代理什么`);
    assert.match(text, /执行子代理开工先读/u, `${name} 没写执行子代理开工先读什么`);
    assert.match(text, /它自派二级/u, `${name} 没写它自派哪些二级子代理`);
    assert.match(text, /产物落/u, `${name} 没写产物落哪`);
    assert.match(text, /回传固定六项直接回执行者/u, `${name} 没写回传给谁`);
    assert.match(text, /开发不兼审/u, `${name} 没写独立性边界`);
  }
});

// P4/T012–T013：六类派发口径只在阶段入口有判据正文（ORACLE-DELEG-SIX-ENTRY、
// ORACLE-DELEG-TWO-LAYER）。这条按「缺失即红」写：入口没补六类时它是红的，
// 补完才转绿；负控保证判据不是空的。
const ENTRY_SIX = [
  "workflows/make-decision/SKILL.md",
  "workflows/make-decision/flows/normal/SKILL.md",
  "workflows/build-plan/SKILL.md",
  "workflows/build-prd/SKILL.md",
  "workflows/build-code/SKILL.md",
];
const SIX_CLASSES = ["派几个", "什么时候派", "能不能并行", "上下文谁准备", "审查谁触发", "谁向用户提问"];

test("入口六类口径缺失即红：五处入口逐类答得出", () => {
  const hasAll = (text) => SIX_CLASSES.every((word) => text.includes(word));
  // 负控：同一判定在删掉一个被查词后必须报缺失，否则判据是空的。
  assert.ok(!hasAll(read(ENTRY_SIX[0]).replaceAll("派几个", "")),
    "负控失效：删掉「派几个」后判定仍为齐，说明这条判据不检查字面");
  for (const file of ENTRY_SIX) {
    const text = read(file);
    for (const word of SIX_CLASSES) {
      assert.ok(text.includes(word), `${file} 缺六类口径「${word}」——入口没补，主会话仍读不到`);
    }
  }
  // T013：身份易读错的入口，第 1 类必须写清谁写，不许被读成两层。
  assert.ok(read("workflows/build-prd/SKILL.md").includes("同一 PRD 作者"),
    "build-prd 第 1 类没写「执行者即本阶段同一 PRD 作者，不另加第二作者」");
  const normalSix = read("workflows/make-decision/flows/normal/SKILL.md");
  assert.ok(normalSix.includes("同一实例写"),
    "普通路线第 1 类没写规格、Phase 与索引由同一实例写");
  assert.ok(!normalSix.includes("专职 spec 写者"),
    "普通路线第 1 类仍写专职 spec 写者");
  assert.ok(!normalSix.includes("两层不是一个人"),
    "普通路线第 1 类仍把规格与 Phase 写成两层两个人");
});

const P21_FIVE = [
  "skills/decision-maker/SKILL.md",
  "skills/phase-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/spec-maker/SKILL.md",
  "skills/run-phase/SKILL.md",
];
const P21_ACTIONS = ["机械自检", "贴卡要点", "同源＋异源两路审", "落正本"];
const P21_R13 = "skills/unit-kernel/SKILL.md#四个必做动作";

test("B13 五支写卡技能各命中四个必做动作名并指向内核 R13", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  assert.match(kernel, /^\| R13 \|/m, "unit-kernel 的条款表没有 R13 行");
  assert.match(kernel, /## 单元四个必做动作/, "unit-kernel 没有「单元四个必做动作」正文节");
  assert.ok(kernel.includes('<a id="四个必做动作"></a>'), "unit-kernel 的四个必做动作节缺 id 锚");
  for (const name of P21_ACTIONS) {
    assert.ok(kernel.includes(name), `unit-kernel 的四个动作正文缺动作名「${name}」`);
  }
  for (const file of P21_FIVE) {
    const text = read(file);
    for (const name of P21_ACTIONS) {
      assert.ok(text.includes(name), `${file} 缺单元必做动作名「${name}」：不是同一套动作名`);
    }
    assert.ok(text.includes(P21_R13), `${file} 没把四个必做动作指向 ${P21_R13}`);
  }
});

const P21_ROUTES = [
  ["workflows/make-decision/SKILL.md", "decision-maker"],
  ["workflows/make-decision/flows/normal/SKILL.md", "spec-maker"],
  ["workflows/make-decision/flows/planning/SKILL.md", "task-maker"],
  ["workflows/make-decision/flows/small/SKILL.md", "spec-maker"],
];

test("规则按读者归位：四条路线同一位置各一句本路线派谁，谁写谁判口径只在内核一处", () => {
  // N-033a：一处就能看到本路线派谁；N-045：谁写谁判只说一套。
  // 2026-12-14 转正后：取消「**本路线派谁**：」标记行，四条路线改在派发句/派发表里点名本路线单元；
  // 仍要求每份路线正文有一句可见的派发句，且被派单元的技能文件真实存在。
  const kernel = read("skills/unit-kernel/SKILL.md");
  assert.match(kernel, /^## 谁写、谁判、谁签/m, "unit-kernel 没有「谁写、谁判、谁签」口径节");
  assert.ok(kernel.includes('<a id="谁写谁判谁签"></a>'), "unit-kernel 的口径节缺 id 锚");
  assert.match(kernel, /verdict/, "内核口径没写 verdict 由谁写");
  for (const [file, unit] of P21_ROUTES) {
    const text = read(file);
    const dispatch = text.split("\n").find((line) =>
      line.includes(unit) && /每包一个|逐包派一个|每包派一个|派每包一个|派一个|每包一个独立/.test(line));
    assert.ok(dispatch, `${file} 没有一句点名本路线派 ${unit} 的派发句`);
    assert.ok(dispatch.includes(unit), `${file} 的派发句没点名本路线单元 ${unit}：${dispatch}`);
    assert.ok(exists(unitSkillFor(unit)), `${file} 点名的本路线单元技能 ${unitSkillFor(unit)} 不存在`);
  }
  for (const file of ["skills/decision-maker/SKILL.md", "skills/phase-maker/SKILL.md",
    "skills/task-maker/SKILL.md", "skills/spec-maker/SKILL.md", "skills/run-phase/SKILL.md",
    "workflows/make-decision/SKILL.md", "workflows/build-plan/SKILL.md"]) {
    assert.ok(read(file).includes("skills/unit-kernel/SKILL.md#谁写谁判谁签"),
      `${file} 没把谁写谁判口径指到内核一处`);
  }
});

test("执行子代理自述：负责什么、必须派谁、不许什么", () => {
  for (const [file] of UNITS) {
    const text = read(file);
    assert.match(text, /你现在是执行子代理/u, `${file} 没写「你现在是执行子代理」自述`);
    assert.match(text, /你不许/u, `${file} 没写不许做什么`);
    assert.match(text, /自己签/u, `${file} 没写不许自己签测试或审查`);
    assert.match(text, /直接找用户/u, `${file} 没写不许直接找用户`);
  }
});
