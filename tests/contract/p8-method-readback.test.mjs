// P8/T027 — ORACLE-P8-CONSUMER-INPUT / method section, seven steps and budget.
// A build-code dispatch must carry the method-section pointer, the four-skill
// seven-step flow and the Phase card's dispatch budget; the review brief must be
// able to answer "证到哪段 / 拒了什么 / 接收侧有没有收到". A Phase card whose
// acceptance sections lack one of the six pieces fails its reader.
const nodeTest = await import("node:test");
const vitest = process.env.VITEST ? await import("vitest") : null;
const test = vitest ? vitest.test : nodeTest.default;
const after = vitest ? vitest.afterAll : nodeTest.after;
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const DISPATCH = join(ROOT, "tools/cli/dispatch-package.mjs");
const ACCEPTANCE = join(ROOT, "tools/cli/check-phase-acceptance.mjs");
const roots = [];
after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function write(root, ref, body) {
  const abs = join(root, ref);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body.endsWith("\n") ? body : `${body}\n`);
}

function fixture({ sevenSteps = true } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-method-"));
  roots.push(root);
  mkdirSync(join(root, "out"), { recursive: true });
  write(root, "upstream.md", `dispatch_id: method-prev\nobserved_at: ${new Date().toISOString()}\nbody`);
  write(root, "unit.md", "# 单元复盘\n\n问题／以前有没有／实际改了什么／怎么证明，各一句。");
  write(root, "reflection.md", "# 复盘\n上一批只问了一题。");
  write(root, "consumption.md", "# 六列\n六列都读到。");
  write(root, "phase.md", [
    "# Phase fixture",
    "",
    "## 派发预算",
    "\n本卡派三次：调研与落卡、同源审查、异源；并行面写卡内。\n",
    sevenSteps ? "## 七步\n\n1. 派研究\n2. 落卡\n3. 自检\n4. 独立审查\n5. 独立测试\n6. 修\n7. 复验\n" : "## 七步\n\n1. 只有一步\n",
  ].join("\n"));
  return root;
}

function context(root, overrides = {}) {
  write(root, "context.json", JSON.stringify({
    schema_version: "2",
    name: "method fixture", goal: "方法节与预算进入派发", requirements: [{ source: "skills/backend-testing/SKILL.md#自动作业与对外传输", intent: "派发前读到方法节" }],
    evidence: [`${root}/upstream.md`], boundaries: ["只读"], acceptance: ["缺预算不派发"], open_questions: ["无"],
    output_path: `${root}/out`, upstream_evidence: `${root}/upstream.md`,
    ...baseInputs(root),
    ...overrides,
  }, null, 2));
  return join(root, "context.json");
}

function baseInputs(root) {
  return {
    prior_qa: { batch_ref: "phase.md", no_questions: true, triage: [
      { question: "跑哪条命令", disposition: "能定向运行", basis_ref: "reflection.md" },
      { question: "字段叫什么", disposition: "仓库能答", basis_ref: "reflection.md" },
    ] },
    triage: [],
    reflection: { ref: "reflection.md" },
    unit_reflection: { ref: "unit.md" },
    context_consumption: ["原文句", "技能节", "角色", "原件", "读者", "失败验收"].map((column) => ({ column, read_by: "p8-method-reader", ref: "consumption.md", verdict: "接住" })),
    method_refs: [{ ref: "skills/backend-testing/SKILL.md#自动作业与对外传输" }],
    dispatch_budget: { phase_card_ref: "phase.md#派发预算", seven_steps_ref: "phase.md#七步" },
  };
}

function dispatch(root, ctx = context(root)) {
  const result = spawnSync(process.execPath, [DISPATCH, ctx, "--out", join(root, "out")], {
    cwd: root, encoding: "utf8", env: { ...process.env, WORKFLOWHUB_REPO_ROOT: ROOT, WORKFLOWHUB_TASK_ROOT: root },
  });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

const SIX = ["怎么验", "测试数据从哪来", "怎样算通过", "证据是哪一份", "谁判", "什么条件停手"];

function phaseCard({ omit = null } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "p8-card-"));
  roots.push(root);
  const body = [
    "# Phase fixture",
    "",
    "## 这一 Phase 怎么验收？",
    "",
    "### 验收 1：样例",
    "",
    ...SIX.map((piece, index) => `- **${piece}**：${piece === omit ? "" : piece === "怎么验" ? "跑 `quality/tests/run.output`，读真实退出码。" : piece === "怎样算通过" ? "读 `quality/tests/run.output` 的退出码为 0 且点名。" : piece === "谁判" ? "`p8-method-reader` 未参与实现，读 `quality/tests/run.output`。" : piece === "证据是哪一份" ? "`quality/evidence/build-code/P8/method/run/`。" : "真实内容，能打开原件。"}`),
  ].join("\n");
  write(root, "phase.md", body);
  return join(root, "phase.md");
}

function acceptance(path) {
  const result = spawnSync(process.execPath, [ACCEPTANCE, `--phase=${path}`], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

test("method and budget readback: the good dispatch carries the method section and seven steps, no budget numbers", () => {
  const root = fixture();
  const run = dispatch(root);
  assert.equal(run.code, 0, `好变体必须放行；${run.out}`);
  const brief = readFileSync(join(root, "out", "executor-brief.md"), "utf8");
  assert.match(brief, /自动作业与对外传输/);
  assert.match(brief, /## 七步流程/);
  assert.doesNotMatch(brief, /soft_min|hard_min|## 派发预算/, "brief 不得再带预算数字或派发预算节");
  const review = readFileSync(join(root, "out", "reviewer-brief.md"), "utf8");
  for (const question of ["证到哪一段", "拒了什么", "接收侧有没有收到"]) assert.match(review, new RegExp(question), `review brief 必须能答「${question}」`);
});

test("method and budget readback: a phase-card pointer that does not open stops the brief", () => {
  const root = fixture();
  const run = dispatch(root, context(root, { dispatch_budget: { phase_card_ref: "phase.md#没有这一节", seven_steps_ref: "phase.md#七步" } }));
  assert.notEqual(run.code, 0, "卡上派发说明节打不开仍派发即失败");
  assert.match(run.out, /INPUT_UNREADABLE/);
});

test("method and budget readback: a brief without the method pointer is refused", () => {
  const root = fixture();
  const run = dispatch(root, context(root, { method_refs: [{ ref: "reflection.md#复盘" }] }));
  assert.notEqual(run.code, 0);
  assert.match(run.out, /METHOD_REF_MISSING/);
});

test("method and budget readback: a card whose seven-step pointer is not seven steps is refused", () => {
  const root = fixture({ sevenSteps: false });
  const run = dispatch(root);
  assert.notEqual(run.code, 0);
  assert.match(run.out, /SEVEN_STEPS_MISSING/);
});

test("method and budget readback: a six-piece acceptance section passes the phase reader", () => {
  const run = acceptance(phaseCard());
  assert.equal(run.code, 0, `六件齐的卡必须通过；${run.out}`);
});

test("method and budget readback: a card missing one of the six pieces fails the reader", () => {
  const run = acceptance(phaseCard({ omit: "谁判" }));
  assert.notEqual(run.code, 0, "六件不齐仍通过即失败");
  assert.match(run.out, /谁判|six|验收/u);
});

// P21/T002 — ORACLE-P21-PRODUCT-PATH：每步产物行带一个能打开的仓内路径，自核正文只在一处。
const P21_STEP_PRODUCTS = {
  "skills/spec-maker/SKILL.md": 11,
  "skills/task-maker/SKILL.md": 7,
  "skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md": 8,
  "skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md": 10,
  "skills/run-phase/SKILL.md": 8,
};
const P21_PATH = /(?:specs\/|quality\/|<证据根>|<任务根>|tasks\/|prd\.md)/;

test("P21 可复算：就绪表写清真跑与纯文档写法，数字带前提，每条 AC 有现场来源", () => {
  // N-040：命令不能只是看着能跑；N-050：数字要能复算；N-053：验收现场要有来源。
  const template = skill("skills/spec-plan/templates/phase-template.md");
  const specPlan = skill("skills/spec-plan/SKILL.md");
  for (const [name, text] of [["phase-template", template], ["spec-plan", specPlan]]) {
    assert.match(text, /写进来之前真跑|之前真跑一次/, `${name} 没写「命令写进来之前真跑一次」`);
    assert.match(text, /N\/A — <理由>/, `${name} 没写纯文档用「N/A — <理由>」`);
    assert.match(text, /前提/, `${name} 没写数字要带成立前提`);
    assert.match(text, /现场来源/, `${name} 没写每条 AC 要写「现场来源」`);
  }
  for (const [kind, needle] of [
    ["含 shell 元字符", /shell 元字符|元字符/],
    ["本身就是红的", /本身就是红|本身是红|原样跑下来是红的/],
    ["没有任何输出", /没有(任何)?输出|无输出/],
    ["不在白名单", /白名单/],
  ]) {
    assert.match(template, needle, `phase-template 没写要按类拒绝「${kind}」的命令`);
  }
});

test("P21 不追签与节锚：审查入口写清不追签与 target_commit，入口不出现编号引用", () => {
  // N-043：有效审后改解释字不追签；N-044：引用要能当场重算，不靠易漂的编号。
  const whReview = skill("skills/wh-review/SKILL.md");
  const kernel = skill("skills/unit-kernel/SKILL.md");
  for (const [name, text] of [["wh-review", whReview], ["unit-kernel", kernel]]) {
    assert.match(text, /不追签/, `${name} 没写「不追签」`);
    assert.match(text, /target_commit/, `${name} 没写 target_commit 口径`);
  }
  // 2026-12-14 转正后：审查入口正文迁到 references/dispatch-and-records.md 的
  // #author-review-dispatch 节，根文件只留「派审与回收」一段并指该锚。
  // 入口仍必须唯一可达，故根文件先断指针在，正文再从参考节的锚读到下一锚之前。
  const whDispatch = skill("skills/wh-review/references/dispatch-and-records.md");
  assert.match(whReview, /references\/dispatch-and-records\.md#author-review-dispatch/,
    "wh-review 根文件的派审入口没有指到 references/dispatch-and-records.md#author-review-dispatch");
  const start = whDispatch.indexOf('<a id="author-review-dispatch"></a>');
  const end = whDispatch.indexOf('<a id="plan-conclusion"></a>');
  assert.ok(start >= 0 && end > start, "wh-review 的审查入口节读不到");
  const entry = whDispatch.slice(start, end);
  assert.doesNotMatch(entry, /第 ?[0-9]+ ?[问条]/, "审查入口里又出现了「第 N 问／第 N 条」这类编号引用");
  assert.match(entry, /不追签/, "审查入口本身没写「不追签」，只写在别处的句子不算接进入口");
  assert.match(entry, /target_commit/, "审查入口本身没写 target_commit 口径");
});

test("P21 无专职写者：spec-maker 第 5 步由本实例写规格并自核，普通路线不再有下一层写者", () => {
  // R9：规格写作回到同一实例；「写者身份」不再出现在 spec-maker，任务分节的专职写者不受影响。
  const spec = skill("skills/spec-maker/SKILL.md");
  const specStep5 = spec.slice(spec.indexOf("### 5. 写规格增量并核交付"), spec.indexOf("### 6. "));
  assert.ok(specStep5.length > 0, "spec-maker 第 5 步读不到");
  assert.match(specStep5, /本实例自己写/, "spec-maker 第 5 步没写本实例自己写规格");
  assert.match(specStep5, /spec-delta\.md/, "spec-maker 第 5 步没写规格增量路径");
  assert.match(specStep5, /spec-check\.md/, "spec-maker 第 5 步没写本实例核对记录路径");
  const specStep4 = spec.slice(spec.indexOf("### 4. 澄清"), spec.indexOf("### 5. 写规格增量"));
  assert.doesNotMatch(specStep4, /写者身份|写者交付件/, "spec-maker 第 4 步（澄清）不该担写者交付义务");
  assert.doesNotMatch(spec, /专职 spec 写者/, "spec-maker 全文仍有专职 spec 写者");

  const task = skill("skills/task-maker/SKILL.md");
  const taskStep5 = task.slice(task.indexOf("### 第 5 步"), task.indexOf("### 第 6 步"));
  assert.match(taskStep5, /写者身份/, "task-maker 第 5 步产物没写「写者身份」");
  assert.match(taskStep5, /专职[^\n]{0,12}(任务分节|prd) ?写者/, "task-maker 第 5 步没写专职写者身份");
  assert.match(taskStep5, /prd\.md#任务卡|tasks\/T/, "task-maker 第 5 步没写交付件路径");
  const taskStep4 = task.slice(task.indexOf("### 第 4 步"), task.indexOf("### 第 5 步"));
  assert.doesNotMatch(taskStep4, /写者身份|写者交付件/, "task-maker 第 4 步（澄清）不该担写者交付义务");

  const normal = skill("workflows/make-decision/flows/normal/SKILL.md");
  assert.doesNotMatch(normal, /专职 spec 写者/, "normal 路线仍有专职 spec 写者");
  assert.match(normal, /同一实例[^\n]{0,30}自己写规格增量|它自己读 `skills\/spec-specify\/SKILL\.md` 写规格增量/, "normal 路线没写同一实例自己写规格增量");
  assert.doesNotMatch(normal, /两层不是一个人/, "normal 路线仍把规格与 Phase 写成两层两个人");
  assert.match(normal, /受托共享稿编写者[^\n]{0,80}spec\.md/, "normal 路线没把共享 spec.md 交给受托共享稿编写者");
  assert.doesNotMatch(normal, /主会话独写共享/, "normal 路线仍让主会话独写共享稿");
  const planning = skill("workflows/make-decision/flows/planning/SKILL.md");
  assert.match(planning, /专职 prd 写者/, "planning 路线没写本路线派专职 prd 写者");
  assert.match(planning, /之前派|派[^\n]{0,20}之前/, "planning 路线没写清何时派 prd 写者");
});

test("P21 一份步骤清单：phase-maker 只剩一份带编号的步骤清单，两处消费点仍可打开", () => {
  // N-017：读者不该被迫在两套带编号的步骤之间自己裁决。
  const text = skill("skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md");
  const stepSections = text.split(/\n(?=## )/).filter((section) =>
    /^## .*(步|流程)/.test(section.split("\n")[0])
    && (section.match(/^[0-9]+\. \*\*/gm) ?? []).length >= 3);
  assert.equal(stepSections.length, 1,
    `phase-maker 有 ${stepSections.length} 份带编号的步骤清单：${stepSections.map((s) => s.split("\n")[0]).join(" / ")}`);
  assert.ok(stepSections[0].startsWith("## 八步"), "唯一那份带编号的步骤清单不是「## 八步」");
  assert.ok(text.includes('<a id="八步"></a>'), "phase-maker 丢了 #八步 锚");
  const buildPlan = skill("skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md");
  assert.equal((buildPlan.match(/skills\/phase-maker\/SKILL\.md#八步/g) ?? []).length, 2,
    "build-plan 的两处 #八步 消费点不是两处");
});

const INTENT_ANCHOR = "skills/task-breakdown/SKILL.md#intent-translation";
const P21_FIRST_STEPS = [
  ["skills/spec-maker/SKILL.md", "\n### 1. ", "\n### 2. "],
  ["skills/task-maker/SKILL.md", "\n### 第 1 步", "\n### 第 2 步"],
  ["skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md", "\n1. **接包", "\n2. **定向查未知"],
  ["skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md", "\n1. **读输入**", "\n2. **定全局设计**"],
];

test("P21 意图门：四个技能第一步都写「不合格即停」并指同一锚，dispatch 会退非零", () => {
  // N-030：门必须能拒绝。四处入口各一句，判据正文只在 task-breakdown#intent-translation。
  const judgement = skill("skills/task-breakdown/SKILL.md");
  const start = judgement.indexOf('<a id="intent-translation"></a>');
  assert.ok(start >= 0, "task-breakdown 没有 #intent-translation 锚");
  const body = judgement.slice(start);
  for (const piece of ["根本问题", "什么才算真被解决", "理解错的样子", "预期方案"]) {
    assert.ok(body.includes(piece), `意图判据缺固定件「${piece}」`);
  }
  assert.ok(body.includes("信息不对称"), "意图判据没写第 3 条判据改义为「信息不对称」");
  assert.match(body, /不合格[^\n]{0,10}停|停[^\n]{0,10}不合格/, "意图判据没写「不合格即停」");
  for (const [file, from, to] of P21_FIRST_STEPS) {
    const text = skill(file);
    const i = text.indexOf(from);
    assert.ok(i >= 0, `${file} 找不到第一步起点 ${JSON.stringify(from)}`);
    const j = text.indexOf(to, i);
    assert.ok(j > i, `${file} 找不到第二步起点 ${JSON.stringify(to)}`);
    const first = text.slice(i, j);
    assert.ok(first.includes("不合格即停"), `${file} 的第一步没写「不合格即停」`);
    assert.ok(first.includes(INTENT_ANCHOR), `${file} 的第一步没指到 ${INTENT_ANCHOR}`);
  }
  assert.ok(skill("tools/cli/dispatch-package.mjs").includes("INTENT_GATE_UNQUALIFIED"),
    "dispatch.mjs 没有意图门的拒绝码");
});

function intentContext(root, source) {
  write(root, "quality/intent.md", source);
  return context(root, { requirements: [{ source: "quality/intent.md#N-018", intent: "写文档的人交件前缺一道躲不掉的核对" }] });
}

const GOOD_INTENT = [
  "## N-018",
  "",
  "**根本问题**：写文档的人在交件前没有一道他躲不掉的核对。",
  "**什么才算真被解决**：作者交件时被挡住，没核过就交不出去。",
  "**理解错的样子**：以为这是提醒作者要自核，或给三条路线各加一节核对。",
  "**预期方案**：复用已有的材料发布路由，在覆盖发布时拒绝，不新增检查器。",
  "",
].join("\n");

test("P21 意图门：缺第 3 件或只换说法的假意图喂给 dispatch 必须退非零", () => {
  const good = fixture();
  const okRun = dispatch(good, intentContext(good, GOOD_INTENT));
  assert.equal(okRun.code, 0, `四件齐的意图必须放行：${okRun.out}`);

  const missingThird = fixture();
  const missingRun = dispatch(missingThird, intentContext(missingThird,
    GOOD_INTENT.replace("**理解错的样子**：以为这是提醒作者要自核，或给三条路线各加一节核对。\n", "")));
  assert.notEqual(missingRun.code, 0, "缺第 3 件的意图仍派发即失败");
  assert.match(missingRun.out, /INTENT_GATE_UNQUALIFIED/);
  assert.match(missingRun.out, /理解错的样子/);

  const fake = fixture();
  const fakeRun = dispatch(fake, intentContext(fake,
    "## N-018\n\n三条写卡路线交件前有同一套自核。\n"));
  assert.notEqual(fakeRun.code, 0, "一句换说法的假意图仍派发即失败");
  assert.match(fakeRun.out, /INTENT_GATE_UNQUALIFIED/);
});

test("P21 承接表由哪一步产生：模板有该列与两条判法，spec-plan 写同一判法", () => {
  // N-028：承接是承诺、产生是事实。承接表必须有「由哪一步产生」列，
  // 并且空指不能过关：列在但填「见实施阶段」按不通过。
  const template = skill("skills/spec-plan/templates/phase-template.md");
  const header = template.split("\n").find((line) => line.startsWith("| 需求编号 |"));
  assert.ok(header, "phase-template 找不到需求承接表表头");
  assert.ok(header.includes("由哪一步产生"), `承接表表头缺「由哪一步产生」列：${header}`);
  assert.match(template, /效果型需求[^\n]{0,60}(一组步骤|那几步)[^\n]{0,30}读数/,
    "phase-template 没写「效果型需求指到一组步骤加读数」这条判法");
  assert.match(template, /空指|见实施阶段[^\n]{0,20}不通过/,
    "phase-template 没写「空指判不通过」这条判法");
  const specPlan = skill("skills/spec-plan/SKILL.md");
  assert.ok(specPlan.includes("由哪一步产生"), "spec-plan 没写「由哪一步产生」的同一判法");
  assert.ok(specPlan.includes("skills/spec-plan/templates/phase-template.md"),
    "spec-plan 没把承接表判法指回模板一处");
});

test("P21 字段名唯一家：前置／依赖只剩一个名字，prd 样例带证据落点", () => {
  // N-021：同一个字段只能有一个名字。唯一家在 skills/spec-task/SKILL.md；
  // 不带斜杠的旧名在技能与两份模板里都必须归零，样例才抄得出同一套判据。
  for (const file of ["skills/spec-task/SKILL.md", "skills/spec-task/templates/task-template.md",
    "skills/spec-plan/SKILL.md", "skills/spec-prd/templates/prd-template.md"]) {
    assert.equal((skill(file).match(/前置依赖/g) ?? []).length, 0, `${file} 仍有旧名「前置依赖」`);
  }
  assert.ok(skill("skills/spec-task/SKILL.md").includes("前置／依赖"), "spec-task 没写唯一名「前置／依赖」");
  assert.ok(skill("skills/spec-task/templates/task-template.md").includes("前置／依赖"),
    "task-template 没跟唯一名「前置／依赖」");
  const prd = skill("skills/spec-prd/templates/prd-template.md");
  const landing = (prd.match(/证据落点/g) ?? []).length;
  assert.ok(landing >= 5, `prd-template 只有 ${landing} 处证据落点，照抄出来的样例过不了 spec-task 判据`);
});
const skill = (path) => readFileSync(resolve(ROOT, path), "utf8");

test("P21 产物行带路径：五支每步都有产物行且写清仓内路径，自核正文只在 material-writing", () => {
  for (const [file, steps] of Object.entries(P21_STEP_PRODUCTS)) {
    // 2026-12-14 转正后：产物行分隔符有两种写法（「：」与全角空格），都算产物行；
    // 条数仍须等于该技能的步数，且每条都要带仓内路径。
    const rows = skill(file).split("\n").filter((line) => /^- \*\*产物\*\*[：　]/.test(line));
    assert.equal(rows.length, steps, `${file} 的产物行 ${rows.length} 条 ≠ 步数 ${steps}`);
    for (const row of rows) {
      assert.match(row, P21_PATH, `${file} 有产物行没写仓内路径：${row}`);
    }
  }
  const materialWriting = skill("skills/material-writing/SKILL.md");
  assert.match(materialWriting, /^## 产物行与落点/m, "material-writing 没有「产物行与落点」节");
  assert.match(materialWriting, /^## 交付前自核/m, "material-writing 没有「交付前自核」正文");
  for (const file of Object.keys(P21_STEP_PRODUCTS)) {
    const mentions = skill(file).split("\n").filter((line) => line.includes("交付前自核") && !line.startsWith("#"));
    for (const line of mentions) {
      // 2026-12-14 转正后：指到 material-writing 的两种写法都算指针（带锚或带文件名）。
      assert.ok(/skills\/material-writing\/SKILL\.md(#交付前自核)?/.test(line),
        `${file} 出现了第二份自核正文而不是指针：${line}`);
    }
  }
});

// P22/T003（ORACLE-P22-MERGE-RULE）：多行验收的合成规则与判据时点各写一处。
// 缺口在标准不在代码：`ACCEPTANCE_STATUS_RANK` 与 worst 合成代码里已有，但
// `skills/spec-plan/SKILL.md` 与模板里 0 次，所以两个人各自发明的合并规则都算对。
test("P22 多行合成：按面取最新／多面 worst／冲突记 inconsistent 写死在标准里", () => {
  const skill = readFileSync(join(ROOT, "skills/spec-plan/SKILL.md"), "utf8");
  const template = readFileSync(join(ROOT, "skills/spec-plan/templates/phase-template.md"), "utf8");
  for (const required of ["按面取最新", "多面取 worst", "冲突记 inconsistent", "recorded_at", "升序取最后一行"]) {
    assert.ok(skill.includes(required), `spec-plan 缺合成规则的一句「${required}」：规则只在代码里，标准 0 次`);
  }
  // 「最新」怎么定必须写死，否则两人各自挑一条都算对。
  for (const required of ["并列", "不许「随便挑一条」", "顺序能改变结论"]) {
    assert.ok(skill.includes(required), `spec-plan 缺「最新」的定义句「${required}」`);
  }
  // 判据时点：每条 AC 写一行，且不得晚于它喂养的门；环负例要具名两端。
  assert.ok(skill.includes("判据时点"), "spec-plan 缺「判据时点」正文：N-027 的缺口在标准");
  assert.ok(skill.includes("不得晚于它喂养的那个门"), "spec-plan 没写「判据时点不得晚于它喂养的门」");
  for (const required of ["验收 3", "G1", "环的两端", "只发现卡内环"]) {
    assert.ok(skill.includes(required), `spec-plan 缺成环负例的一句「${required}」：点名不了两端就等于没检出`);
  }
  // 模板侧只要落点，不复写第二份规则。
  assert.ok(template.includes("判据时点"), "phase-template 缺「判据时点」字段：写卡人没有落点");
  assert.ok(!template.includes("多面取 worst"), "phase-template 复写了合成规则：同一事实两处正本");
});

test("P21 无专职写者之后：spec-maker 的 Phase 步骤只引 phase-maker 的两节，卡面六项逐字在场", () => {
  const spec = skill("skills/spec-maker/SKILL.md");
  // 2026-12-14 转正后：独立 Phase 是第 6 步，其后是第 7 步双路审查。
  const phase = spec.slice(spec.indexOf("### 6. 独立 Phase"), spec.indexOf("### 7. 同源 + 异源双路审查"));
  assert.ok(phase.length > 0, "spec-maker 第 6 步（独立 Phase）读不到");
  assert.match(phase, /skills\/spec-plan\/SKILL\.md#首卡纵切/, "Phase 步骤没指 spec-plan 的首卡纵切");
  assert.match(phase, /skills\/spec-plan\/SKILL\.md#首卡回读六项与三账/, "Phase 步骤没指 spec-plan 的首卡回读六项与三账");
  for (const item of ["目标", "操作", "成立条件", "成败信号", "真跑或替代边界", "执行者与原件"]) {
    assert.ok(phase.includes(item), `Phase 步骤的卡面缺六项之一「${item}」`);
  }
  assert.match(phase, /必须失败的坏例/, "Phase 步骤没写成败信号要含一条必须失败的坏例");
  assert.doesNotMatch(phase, /写集账|测试面账|决策账|三账逐条落到同一张卡/, "spec-maker 复制了 phase-maker 的方法正文");
});
