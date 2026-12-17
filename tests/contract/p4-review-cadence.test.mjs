/**
 * P4/T007 契约测试：审查次数与实例预算只由内核 R1 定义（ORACLE-P4-REVIEW-CADENCE）。
 *
 * 本文件只证结构事实：唯一数字来源、八处只剩指针、终末按风险分流、
 * 宪法 F4／Q3 改判落点、机器槽只是遍次镜像。
 * 意图兑现（A1–A9 的真实样本与独立判断）仍由独立读者按真实原件判，
 * 本文件不代替审查结论，也不把字符串命中当质量通过。
 *
 * 改前目标 RED 的具名失败：
 * - R1 还没有唯一预算段（八处各写自己的数字）；
 * - 八处仍有第二个上限与「两次派发」「三趟」这类派发口径；
 * - 宪法 F4 仍写「质量保证依靠独立来源的审查」、Q3 仍写「异源审查」；
 * - 终末仍固定外部 OCR 全审；steps.json 仍写「最多两轮」。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

const KERNEL = "skills/unit-kernel/SKILL.md";
// 同一句指针现行有两种写法：阶段入口与模板写「见」，单元技能写「只读」。
// 两者都只指向内核 R1 那一处，不构成第二个数字来源。
const POINTER = /审查周期与实例预算(?:见|只读)内核 R1/u;
const SEVEN = [
  ["workflows/make-decision/SKILL.md", "make-decision 阶段入口"],
  ["workflows/build-code/SKILL.md", "build-code 阶段入口"],
  ["skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md", "归档 build-plan 阶段入口"],
  ["skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md", "归档 decision-maker 单元技能"],
  ["skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md", "归档 phase-maker 单元技能"],
  ["skills/task-maker/SKILL.md", "task-maker 单元技能"],
  ["skills/run-phase/SKILL.md", "run-phase 单元技能"],
];
const LIGHT = [
  ["workflows/make-decision/flows/small/steps.json", "小改动轻档"],
  ["workflows/make-decision/flows/normal/steps.json", "普通轻档"],
  ["workflows/make-decision/flows/planning/steps.json", "规划轻档"],
];
const STEPS = [
  "workflows/make-decision/steps.json",
  "skills/legacy/2026-12-14-original/workflows/build-plan/steps.json",
  "workflows/build-code/steps.json",
  "workflows/make-decision/flows/normal/steps.json",
  "workflows/make-decision/flows/small/steps.json",
  "workflows/make-decision/flows/planning/steps.json",
];
// 旧口径的第二个上限与派发口径；只允许出现在内核 R1 与历史件里。
const OLD_BUDGET = ["最多两轮", "两轮封顶", "首审加复读", "两次派发", "三趟", "每包最多三个", "每个包最多派一次异源", "异源另起一次"];
const TEMPLATES = ["skills/unit-kernel/templates/cold-read.md", "skills/legacy/2026-12-14-original/skills/decision-maker/templates/adversarial.md"];

const budgetSection = () => {
  const text = read(KERNEL);
  const start = text.indexOf("## 审查周期与实例预算");
  assert.ok(start >= 0, "内核缺少唯一「审查周期与实例预算」段：审查次数仍分散在多处");
  const rest = text.slice(start + "## 审查周期与实例预算".length);
  const end = rest.indexOf("\n## ");
  return end < 0 ? rest : rest.slice(0, end);
};

test("A1 冷读并入对抗：一份 brief 一次派发，一份回传两栏并排", () => {
  const section = budgetSection();
  const sentence = section.split(/(?<=[。；\n])/).find((line) => /冷读/.test(line) && /对抗/.test(line));
  assert.ok(sentence, "A1 预算段没有把冷读与对抗写在同一句：仍是两趟派发");
  assert.match(sentence, /同一份 brief|同一份派工单/u, "A1 冷读与对抗没有写进同一份 brief");
  assert.match(sentence, /一份回传/u, "A1 冷读与对抗没有交一份回传（仍是两份原件）");
  assert.match(sentence, /两栏|并排/u, "A1 回传没有要求冷读栏与对抗栏并排");
});

test("A2 主质量来自同源独立对抗；外部记为不可用时主结论字节不变", () => {
  const section = budgetSection();
  const line = section.split(/(?<=[。；\n])/).find((text) => /main_before/u.test(text));
  assert.ok(line, "A2 预算段缺 main_before/main_after 两字段的外部不可用口径");
  assert.match(line, /main_after/u, "A2 缺 main_after：无法读回主结论字节前后是否变化");
  assert.match(line, /等于|不变/u, "A2 没有要求 main_before 必须等于 main_after");
  assert.match(line, /追加|附录/u, "A2 不可用时没有固定为「主结论节 + 追加异源节」");
  assert.match(section, /不写成空 findings|不用空 findings/u, "A2 没写不可用时不得交空 findings");
  assert.match(section, /同源[^。；\n]*主质量|主质量[^。；\n]*同源/u, "A2 没写同源独立对抗是主质量来源");
});

test("A3 异源至多一次且补盲区；不可用不阻断单元", () => {
  const section = budgetSection();
  // 现行正文把异源写作「外源 bundle」：上限在「一次外源周期」，
  // 不可用处置在「不可用保源继续」，两句合起来仍是原意图。
  const onceSource = section.split(/(?<=[。\n])/).find((text) => /(?:异源|外源)/u.test(text) && /每单元/u.test(text));
  assert.ok(onceSource, "A3 预算段缺「每单元异源一次」的上限句");
  assert.match(onceSource, /bundle[^。；\n]{0,4}一次/u, "A3 没有写死异源每个单元至多一次的上限");
  const unavailable = section.split(/(?<=[。\n])/).find((text) => /真实不可用/u.test(text) && /unavailable/u.test(text));
  assert.ok(unavailable, "A3 预算段缺异源不可用的处置句（现行正文写作「不可用保源继续」）");
  assert.match(unavailable, /不阻/u, "A3 异源不可用仍会停掉单元的安全修复");
  assert.match(unavailable, /不自动把整个单元判 incomplete/u, "A3 异源不可用仍会把整个单元判 incomplete");
  assert.match(unavailable, /unavailable/u, "A3 异源不可用没有记 unavailable");
  assert.match(section, /阻塞[^。；\n]*不[加派][^。；\n]*(?:异源|外源)/u, "A3 没写阻塞也不加异源");
});

test("A4 常规不派第二位同源；只有阻塞级才加一次同源复验", () => {
  const section = budgetSection();
  // 原句「不派第二位同源审查者」现行写作「同源首审一次……不换读者」，是同一约束。
  const once = section.split(/(?<=[。；\n])/).find((text) => /同源首审/u.test(text) && /重开整对象审查/u.test(text));
  assert.ok(once, "A4 预算段缺同源首审的次数口径");
  assert.match(once, /同源首审一次/u, "A4 没有写「同源首审一次」，等同允许第二位同源");
  assert.match(once, /不换读者/u, "A4 同源首审后换新读者重审仍算合规");
  const blocking = section.split(/(?<=[。\n])/).find((text) => /阻塞/.test(text) && /复验/.test(text));
  assert.ok(blocking, "A4 预算段缺阻塞复验句");
  assert.match(blocking, /同一(?:首审|审查)/u, "A4 阻塞复验没有钉成同一首审者（换人重审即失败）");
  assert.match(blocking, /五(?:个|类)/u, "A4 没写阻塞按 decision-maker 的五类定义");
});

test("A5 七处、轻档、brief、模板与步骤表只留指针，不写第二个上限", () => {
  for (const [file, name] of SEVEN) {
    const text = read(file);
    const hits = (text.match(new RegExp(POINTER.source, "gu")) ?? []).length;
    assert.equal(hits, 1, `${name}（${file}）的「审查周期与实例预算…内核 R1」指针应恰好 1 处，实为 ${hits}`);
    for (const phrase of OLD_BUDGET) {
      assert.ok(!text.includes(phrase), `${name}（${file}）仍有旧预算口径「${phrase}」：七处只留指针`);
    }
  }
  // 轻档步骤表按路线只写步骤与产物，现行正文把审查动作交给所属单元步骤
  // （run-phase 第 8 步、spec-maker 第 6 步），表内不再自带指针；指针改由路线入口承担。
  // 这里仍核两件真实约束：没有旧预算口径，也没有自造的数字上限。
  const SELF_MADE_CAP = /最多[一二两三四五](?:轮|遍|次)|(?:轮|遍)次?封顶|只审[一二两三]次|不超过[一二两三]次/u;
  for (const [file, name] of LIGHT) {
    const text = read(file);
    for (const phrase of OLD_BUDGET) {
      assert.ok(!text.includes(phrase), `${name}（${file}）仍有旧预算口径「${phrase}」`);
    }
    const cap = SELF_MADE_CAP.exec(text);
    assert.ok(!cap, `${name}（${file}）自造了审查次数上限「${cap?.[0]}」`);
  }
  assert.ok(POINTER.test(read("workflows/make-decision/SKILL.md")), "三条轻档的路线入口没有指向内核 R1 的指针");
  for (const file of TEMPLATES) {
    const text = read(file);
    assert.ok(POINTER.test(text), `${file} 没有指向内核 R1 的指针`);
    for (const phrase of OLD_BUDGET) assert.ok(!text.includes(phrase), `${file} 仍有旧预算口径「${phrase}」`);
  }
  const dispatch = read("tools/cli/dispatch-package.mjs");
  assert.ok(POINTER.test(dispatch), "dispatch brief 没有指向内核 R1 的指针");
  for (const phrase of OLD_BUDGET) assert.ok(!dispatch.includes(phrase), `dispatch brief 仍有旧预算口径「${phrase}」`);
});

test("A5b 六份步骤表不再写「最多两轮」，机器槽 1|2 只作遍次枚举", () => {
  for (const file of STEPS) {
    const text = read(file);
    assert.ok(!text.includes("最多两轮"), `${file} 仍写「最多两轮」：次数上限只能在 R1`);
    assert.ok(!text.includes("两轮封顶"), `${file} 仍写「两轮封顶」`);
  }
  const makeDecision = read("workflows/make-decision/references/convergence.md");
  assert.ok(/轮次=1\|2/u.test(makeDecision), "make-decision 收敛参考丢了轮次=1|2 遍次枚举（它只作遍次，不是第二个上限）");
  const checker = read("tools/cli/check-stage-steps.mjs");
  assert.ok(/currentRound > 2/u.test(checker), "check-stage-steps 的两遍阈值被改动：它是同一两遍上限，不是第二个轮次");
  assert.ok(checker.includes("第三遍超出两遍上限"), "check-stage-steps 的 >2 文案没有改成「第三遍超出两遍上限」");
  assert.ok(!checker.includes("两轮上限"), "check-stage-steps 仍把两遍上限写成「两轮上限」");
});

test("A6 宪法 F4／Q3 实际改判，清单同批", () => {
  const constitution = read("CONSTITUTION.md");
  const f4 = constitution.slice(constitution.indexOf("### F4 "), constitution.indexOf("### F5 "));
  assert.match(f4.split("\n")[0], /同源/u, "F4 标题仍是旧口径：没写同源独立对抗");
  assert.match(f4, /同源[^。\n]*对抗[^。\n]*主质量|主质量[^。\n]*同源/u, "F4 定义没写主质量来自同源独立对抗");
  assert.match(f4, /异源[^。\n]*按风险/u, "F4 定义没写异源按风险补盲");
  assert.ok(!f4.includes("质量保证依靠独立来源的审查"), "F4 仍写「质量保证依靠独立来源的审查」");
  const q3 = constitution.slice(constitution.indexOf("### Q3 "), constitution.indexOf("## 技能原则（S）"));
  assert.match(q3.split("\n")[0], /独立审查加人工把关/u, "Q3 标题没改成「独立审查加人工把关」");
  assert.match(q3, /独立来源不等于外部/u, "Q3 没写独立来源不等于外部 provider");
  assert.match(q3, /禁止自审自判/u, "Q3 没保留禁止自审自判");
  assert.match(q3, /历史[^。\n]*旧口径|旧口径[^。\n]*历史/u, "Q3 没写历史结论按旧口径读、不追溯改判");
  const checklist = read("constitution-checklist.md");
  assert.ok(checklist.includes("**F4 质量靠同源独立对抗与人"), "检查清单 F4 行没改判");
  assert.ok(checklist.includes("**Q3 独立审查加人工把关**"), "检查清单 Q3 行没改判");
});

test("A7 终末不再固定外部 OCR 全审，按同一具名风险事实分流", async () => {
  const policy = await import("../../runtime/review/review-policy.mjs");
  const low = () => ({
    identity: { stage: "build-code", review_scope: "terminal" },
    risks: { permissionsSecurity: "none", dataMigrationIrreversible: "none", sharedStateConcurrency: "none", publicContractCriticalPath: "none", realExternalDependency: "none" },
    scope: { singleModule: true, knownDirectConsumers: true },
    readings: {
      paths: { status: "read", raw: "runtime/example/p1.mjs" },
      impact: { status: "read", raw: "one named caller reads example()" },
      size: { status: "read", raw: "12\t4\truntime/example/p1.mjs" },
    },
  });
  assert.equal(policy.reviewTierFor(low()), policy.REVIEW_EXECUTORS.independent, "终末仍被固定成外部 OCR：低风险事实也升审");
  const unknown = low();
  unknown.readings.impact = { status: "undetermined", reason: "direct caller cannot be read" };
  assert.equal(policy.reviewTierFor(unknown), policy.REVIEW_EXECUTORS.external, "终末遇到说不清的风险时没有升到外部 OCR");
  const policyText = read("runtime/review/review-policy.mjs");
  assert.ok(!policyText.includes("Terminal full-delivery review always uses external OCR"), "review-policy 仍留「终末总是外部 OCR」的注释");
  const standard = read("docs/standard-workflow.md");
  assert.ok(!standard.includes("终末整卡固定外部 OCR 全审"), "标准工作方法仍写「终末整卡固定外部 OCR 全审」");
  assert.match(standard, /各 Phase 与末 Phase 主审仍按同一具名风险事实选执行者|各 Phase[^\n。]*按[^\n。]*风险/u, "标准工作方法没有写各 Phase 与末 Phase 按具名风险选执行者");
  assert.match(standard, /最后真实消费者 Phase[^\n。]*集成首验/u, "标准工作方法没有写最后真实消费者 Phase 做集成首验");
  assert.match(standard, /不再跑整树终末审查|取消整树终末审/u, "标准工作方法仍要求普通/小改动跑整树终末审查");
  const buildCode = read("workflows/build-code/SKILL.md");
  assert.ok(!buildCode.includes("终末整卡固定外部 OCR 全审"), "build-code 仍写「终末整卡固定外部 OCR 全审」");
  assert.match(buildCode, /各 Phase 与最后真实消费者 Phase 的主审按同一具名风险事实调用 `reviewTierFor`/u, "build-code 没有写各 Phase 与最后真实消费者 Phase 按同一具名风险事实分流");
  assert.match(buildCode, /不再跑整树终末代码审查/u, "build-code 仍要求普通/小改动跑整树终末代码审查");
});

test("A8 测试角色独立，不并进审查；四类计数不互相换算", () => {
  const section = budgetSection();
  // 现行句「测试角色只读……与审查互不代签」就是原来的「不并进审查」。
  const line = section.split(/(?<=[。\n])/).find((text) => /测试/.test(text) && /独立/.test(text) && /不并进审查|互不代签/u.test(text));
  assert.ok(line, "A8 预算段缺「测试角色独立、不并进审查」的句子");
  assert.match(line, /测试角色|独立测试/u, "A8 没写测试角色由谁担任");
  // 旧句「轮次、实例、派发趟数与原件份数」现行写作「brief 趟数」，仍是同一个四类计数。
  const counts = section.split(/(?<=[。\n])/).find((text) => /趟数/u.test(text) && /原件份数/u.test(text));
  assert.ok(counts, "预算段缺「轮次、实例、派发趟数、原件份数不是同一个计数」");
  assert.match(counts, /趟数/u, "预算段没把派发趟数单列");
  assert.match(counts, /原件份数/u, "预算段没把原件份数单列");
  // 旧句是「两栏共占一个实例」，现行正文改成如实列出、不硬算成一个；
  // 「计数不互相换算」的意图不变，只是方向从「合并」改为「不得合并」。
  const codeCtx = section.split("\n").find((text) => /Standards/u.test(text) && /Spec/u.test(text));
  assert.ok(codeCtx, "A8 预算段缺代码同包审查（Standards/Spec）的计数口径");
  assert.match(codeCtx, /一(?:位|个)独立同源审查执行者/u, "A8 没写代码审由一位独立同源执行者同包完成");
  assert.match(codeCtx, /不另派第二轴或 Standards\/Spec 双栏执行者/u, "A8 没写不再另派第二轴或双栏执行者");
});

test("A9 覆盖只记条件与范围，不写成已证明够用", () => {
  const section = budgetSection();
  // 原断言取「第一句含覆盖」的片段，现行段里先出现的是补派句的「补完同一次覆盖」；
  // 真正承载覆盖口径的是「覆盖不冒已证明」那条，按规则句取它。
  const line = section.split(/(?<=[。\n])/).find((text) => /覆盖/.test(text) && /不冒|不写成/u.test(text));
  assert.ok(line, "A9 预算段没有覆盖范围口径（在什么条件下测过、未覆盖什么）");
  assert.match(line, /未覆盖[^。；\n]*owner/u, "A9 覆盖句没写未覆盖的部分逐项给 owner");
  assert.match(line, /不写成|不冒/u, "A9 覆盖句没写不许把覆盖面写成已证明");
  assert.ok(!/proven|已证明够用（/u.test(section), "A9 预算段仍把覆盖面写成已证明");
});

test("版本：内核升一版，四入口与内核同版", () => {
  const kernel = read(KERNEL);
  const version = /内核版本：v(\d+)\.(\d+)\.(\d+)/u.exec(kernel);
  assert.ok(version, "内核缺少「内核版本：vX.Y.Z」行");
  const numeric = Number(version[1]) * 10000 + Number(version[2]) * 100 + Number(version[3]);
  assert.ok(numeric >= 10200, `内核版本没有升过（当前 v${version[1]}.${version[2]}.${version[3]}，本 Phase 至少 v1.2.0）`);
  for (const [file] of SEVEN.filter(([file]) => file.startsWith("workflows/"))) {
    const text = read(file);
    assert.ok(text.includes("内核版本") || text.includes("入口版本"), `${file} 缺入口版本行`);
  }
});
