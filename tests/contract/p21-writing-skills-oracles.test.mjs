// P21/T001–T010 — 卡上声明的 9 个 `ORACLE-P21-*` 标签的真断言（2026-12-04）。
//
// 背景：P21 卡声明 11 个 `ORACLE-P21-*` 标签，2026-12-04 实测只有
// `ORACLE-P21-PRODUCT-PATH`（`tests/contract/p8-method-readback.test.mjs`）真有断言，
// 其余 10 个全仓 `grep` 0 命中。用户裁定「逐个把断言真写出来」。
// 第 10 个 `ORACLE-P21-WRITING-SKILLS` 是写卡时自造的名字，已从卡上删掉，本文件不建断言。
//
// 本文件只判**可观察的结构事实**（清单套数、列名、行数、定义处数、编号起点），
// 不判「这句话在不在场」。P-004 明令禁止把 `body.includes('恰有一份')` 这类字符串在场当判据；
// 所以下面的断言都先把正文解析成结构（节、表头、行、编号序列），再比数量与形状。
//
// 与既有断言的关系（写之前已 `grep` `p4-unit-roles`／`p8-method-readback`，不重复写）：
// - `p4-unit-roles` 的 `B13` 已断五支各命中四个动作名并指到 R13 锚；
//   本条只补 B13 没断的那一面：四条**动作正文行**与指针的**唯一性**。
// - `p8-method-readback` 的「P21 字段名唯一家」已断四个文件里旧名归零；
//   本条不重断那四个文件，改断本条要的形态：名字在 `skills/` 里只有一处节标题定义。
// - `p8-method-readback` 的「P21 承接表由哪一步产生」已断模板承接表有该列；
//   本条改断 P21 卡自己的承接表（卡里那张表），并把「每一数据行都有该列格」一起断。
// - `p8-method-readback` 的「P21 意图门」「P21 一份步骤清单」「P21 专职写者」
//   「P21 不追签与节锚」「P21 可复算」都有正断言；本文件对应条改为断言**判据本身的结构**，
//   并在注释里逐条点名「已由 xxx 覆盖」。
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const exists = (path) => existsSync(resolve(ROOT, path));

// 2026-12-14 转正把原始技能整包归档到 `skills/legacy/2026-12-14-original/`（只读历史件，
// 见其 manifest.json 的 kind=workflowhub-legacy-archive）。它不是活动技能，扫描活动树时跳过。
const ARCHIVE_PREFIX = "skills/legacy/";

function markdownFiles(dir) {
  const out = [];
  for (const entry of readdirSync(resolve(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (rel.startsWith(ARCHIVE_PREFIX)) continue;
    if (entry.isDirectory()) out.push(...markdownFiles(rel));
    else if (entry.name.endsWith(".md")) out.push(rel);
  }
  return out;
}

// 把一份 Markdown 按指定标题级别切节；返回 [{ heading, body }]，body 不含标题行。
// 默认按 `## ` 切；就绪表是 `### ` 节，取 level=3。
function sectionsOf(text, level = 2) {
  const marker = level === 3 ? /^### / : /^## /;
  const stop = level === 3 ? /^#{2,3}\s/ : /^## /;
  const sections = [];
  let current = { heading: "__preamble__", body: [] };
  sections.push(current);
  for (const line of text.split("\n")) {
    if (marker.test(line)) {
      current = { heading: line.trim(), body: [] };
      sections.push(current);
      continue;
    }
    if (level === 3 && stop.test(line)) {
      current = { heading: "__between__", body: [] };
      continue;
    }
    current.body.push(line);
  }
  return sections.map((section) => ({ heading: section.heading, body: section.body.join("\n") }));
}

// 每节里的顶级编号项序号序列（`1. ` / `1. **…**`）。用来数「几份编号清单」：
// 一份步骤清单的结构特征是「从 1 起连续、长度达到步数量级」的序列。
// 按 `## ` 归组：`### ` 子节是同一份清单里的插话（phase-maker 的「每条验收要能抓住…」就插在
// 第 6 与第 7 步之间），不另起一份，所以不按 `###` 断。
function numberedSequences(text) {
  const bySection = new Map();
  let heading = "__preamble__";
  for (const line of text.split("\n")) {
    if (/^## /.test(line)) { heading = line.trim(); bySection.set(heading, bySection.get(heading) ?? []); continue; }
    const hit = /^([0-9]+)\.\s+\S/.exec(line);
    if (!hit) continue;
    bySection.set(heading, [...(bySection.get(heading) ?? []), Number(hit[1])]);
  }
  return bySection;
}

// 序列是否「从 1 起连续」；返回连续前缀长度。
function consecutivePrefixLength(ordinals) {
  let expected = 1;
  for (const ordinal of ordinals) {
    if (ordinal !== expected) return expected - 1;
    expected += 1;
  }
  return expected - 1;
}

// 解析第一个满足 predicate 的 Markdown 表格：返回 { header, rows }，格子已 trim。
function tableWith(lines, predicate) {
  const index = lines.findIndex((line) => line.startsWith("|") && predicate(line));
  if (index < 0) return null;
  const cells = (line) => line.split("|").slice(1, -1).map((cell) => cell.trim());
  const header = cells(lines[index]);
  const rows = [];
  for (let i = index + 2; i < lines.length && lines[i].startsWith("|"); i += 1) rows.push(cells(lines[i]));
  return { header, rows };
}

const FIVE_WRITING_SKILLS = [
  "skills/spec-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md",
  "skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md",
  "skills/run-phase/SKILL.md",
];
const FOUR_GATED_SKILLS = [
  "skills/spec-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md",
  "skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md",
];
const FOUR_ACTIONS = ["机械自检", "贴卡要点", "同源＋异源两路审", "落正本"];
const R13_ANCHOR = "skills/unit-kernel/SKILL.md#四个必做动作";
const INTENT_ANCHOR = "skills/task-breakdown/SKILL.md#intent-translation";

describe("P21 五支写卡技能与模板的正文形态（ORACLE-P21-* 九条）", () => {
  it("ORACLE-P21-FOUR-ACTIONS：四个动作各有自己的一行正文，五支各一条同措辞指针（动作名与 R13 锚已由 p4-unit-roles 的 B13 覆盖，本条只断结构与唯一性）", () => {
    // 已由 `tests/contract/p4-unit-roles.test.mjs` 的 B13 覆盖：五支各命中四个动作名 + 都含 R13 锚。
    // 本条不重断「名字在场」，改断 B13 没断的两件事：
    //   ① 内核里四个动作是**四条独立的表行**（不是一句话里罗列四个词）；
    //   ② 五支的指针**逐字相同且各只有一条**（第二份正文或第二种措辞都会让断言红）。
    const kernel = read("skills/unit-kernel/SKILL.md");
    const actionRows = kernel.split("\n").filter((line) => {
      const hit = /^\| ([^|]+?) \|/.exec(line);
      return hit && FOUR_ACTIONS.includes(hit[1].trim());
    });
    expect(actionRows.length, "unit-kernel 的四个动作正文不是四条独立表行").toBe(4);
    for (const name of FOUR_ACTIONS) {
      const own = actionRows.filter((line) => /^\| ([^|]+?) \|/.exec(line)[1].trim() === name);
      expect(own.length, `动作「${name}」在正文表里出现了 ${own.length} 行，不是恰一行`).toBe(1);
    }
    const pointers = [];
    for (const file of FIVE_WRITING_SKILLS) {
      const lines = read(file).split("\n").filter((line) => line.startsWith("单元四个必做动作："));
      expect(lines.length, `${file} 有 ${lines.length} 条「单元四个必做动作」指针，不是恰一条`).toBe(1);
      expect(lines[0].includes(R13_ANCHOR), `${file} 的指针没指到 ${R13_ANCHOR}`).toBe(true);
      const named = FOUR_ACTIONS.filter((name) => lines[0].includes(name));
      expect(named.length, `${file} 的指针只点了 ${named.length} 个动作名，不是四个`).toBe(4);
      pointers.push(lines[0]);
    }
    expect(new Set(pointers).size, "五支的指针不是同一句措辞：出现了第二套写法").toBe(1);
  });

  it("ORACLE-P21-ONE-FIELD-NAME：`前置／依赖` 在 skills/ 里只有一个节标题定义，六字段表各有一行（旧名归零已由 p8-method-readback 覆盖）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 字段名唯一家」覆盖：
    // spec-task／task-template／spec-plan／prd-template 四处的旧名 `前置依赖` 归零。
    // 本条不重断那四处，改断「唯一家」的正向结构：定义式节标题在 `skills/` 里只有一处，
    // 且两张六字段表里该字段各占一行（表格行缺席或重复都会红）。
    const files = markdownFiles("skills");
    const headings = [];
    for (const file of files) {
      for (const line of read(file).split("\n")) {
        if (/^#{1,6}\s+前置／依赖\s*$/.test(line)) headings.push(`${file} ${line.trim()}`);
      }
    }
    expect(headings, `「前置／依赖」的定义式节标题不是一处：${headings.join(" / ")}`).toEqual([
      "skills/spec-task/templates/task-template.md ## 前置／依赖",
    ]);

    const specTask = tableWith(read("skills/spec-task/SKILL.md").split("\n"), (line) => line.startsWith("| 字段 | 写什么"));
    const prdTemplate = tableWith(read("skills/spec-prd/templates/prd-template.md").split("\n"), (line) => line.startsWith("| 字段 | 写作预算"));
    expect(specTask, "spec-task 的六字段表读不到").not.toBeNull();
    expect(prdTemplate, "prd-template 的写作预算表读不到").not.toBeNull();
    for (const [name, table] of [["spec-task", specTask], ["prd-template", prdTemplate]]) {
      expect(table.header[0], `${name} 的字段表第一列不是「字段」`).toBe("字段");
      expect(table.rows.length, `${name} 的字段表不是六行`).toBe(6);
      const hits = table.rows.filter((row) => row[0] === "前置／依赖");
      expect(hits.length, `${name} 的字段表里「前置／依赖」出现 ${hits.length} 次，不是恰一次`).toBe(1);
      expect(hits[0].slice(1).join("").length, `${name} 的「前置／依赖」行只有字段名、没有形容`).toBeGreaterThan(4);
    }
  });

  it("ORACLE-P21-SOURCE-STEP：P21 卡承接表的表头与每一数据行都带「由哪一步产生」这一列（模板侧已由 p8-method-readback 覆盖）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 承接表由哪一步产生」覆盖模板侧。
    // 本条改断**卡自己那张承接表**：列在表头，且 36 行数据的第 6 格都有内容——
    // 「列名写了、整列空着」是本卡要防的那种假绿，只看表头抓不到。
    // 2026-12-06：P21 历史卡不在本 worktree 与 git 内（具名缺口，owner＝spec 归档作者）。
    // 历史卡存在时仍读历史卡；不存在时改读当前 P5 卡的同形承接表，保留「真卡片、真列、数据行非空」的断言。
    // 2026-12-14：旧任务材料已移入 `specs/archive/`，路径前缀随归档更新，断言不变。
    const historical = "specs/archive/delivery-quality-routing-cost-20261130/phases/P21-writing-skills-one-route.md";
    const current = "specs/archive/delivery-quality-closeout-20261206/phases/P5-spec-maker-fusion.md";
    const lines = read(exists(historical) ? historical : current).split("\n");
    const table = tableWith(lines, (line) => line.startsWith("| 需求编号 |"));
    expect(table, "P5 卡读不到承接表").not.toBeNull();
    const column = table.header.indexOf("由哪一步产生");
    expect(column, `卡承接表表头缺「由哪一步产生」列：${table.header.join(" / ")}`).toBe(table.header.length - 1);
    expect(table.rows.length, "卡承接表没有数据行").toBeGreaterThan(0);
    const empty = table.rows.filter((row) => (row[column] ?? "").trim() === "");
    expect(empty.length, `卡承接表有 ${empty.length} 行「由哪一步产生」是空的：指不出产生步骤`).toBe(0);

    const template = read("skills/spec-plan/templates/phase-template.md");
    expect(template.includes("由哪一步产生"), "phase-template 的承接表丢了该列").toBe(true);
  });

  it("ORACLE-P21-INTENT-GATE：四支技能第一步各有一条「不合格即停」条目，且逐字同措辞指同一锚（p8-method-readback 已断在场，本条断唯一性与位置）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 意图门」覆盖：
    // 四处各含「不合格即停」且指 `#intent-translation`。本条改断两件更细的结构事实：
    //   ① 那句是**清单条目**（`- **不合格即停**：` 起头的行），不是散文里顺带一提；
    //   ② 四处**逐字相同**——出现第二种说法就是「第二份正文」，本卡要防的就是它。
    const judgement = read("skills/task-breakdown/SKILL.md");
    expect(judgement.includes('<a id="intent-translation"></a>'), "意图判据的唯一家没有 #intent-translation 锚").toBe(true);
    const anchorCount = markdownFiles("skills").filter((file) => read(file).includes('<a id="intent-translation"></a>')).length;
    expect(anchorCount, "意图判据锚出现在不止一处文件里").toBe(1);

    const entries = [];
    for (const file of FOUR_GATED_SKILLS) {
      const hits = read(file).split("\n").filter((line) => /^- \*\*不合格即停\*\*[：:]/.test(line.trim()));
      expect(hits.length, `${file} 的「不合格即停」不是一条以「- **不合格即停**：」起头的清单条目（实为 ${hits.length} 条）`).toBe(1);
      expect(hits[0].includes(INTENT_ANCHOR), `${file} 的停手条目没指到 ${INTENT_ANCHOR}`).toBe(true);
      entries.push(hits[0].trim());
    }
    expect(new Set(entries).size, "四处的「不合格即停」不是同一句：出现了第二套判据措辞").toBe(1);

    // 位置：这句话必须挂在「第一步」那一节里，不能挂在别处的正文里。
    const firstStepOf = {
      "skills/spec-maker/SKILL.md": ["### 1. ", "### 2. "],
      "skills/task-maker/SKILL.md": ["### 第 1 步", "### 第 2 步"],
      "skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md": ["1. **接包", "2. **定向查未知"],
      "skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md": ["1. **读输入**", "2. **定全局设计**"],
    };
    for (const [file, [from, to]] of Object.entries(firstStepOf)) {
      const text = read(file);
      const start = text.indexOf(from);
      const end = text.indexOf(to, start);
      expect(start >= 0 && end > start, `${file} 的第一步边界读不到`).toBe(true);
      expect(text.slice(start, end).includes("不合格即停"), `${file} 的第一步里没有「不合格即停」`).toBe(true);
    }
  });

  it("ORACLE-P21-ONE-STEP-LIST：phase-maker 全文只有一份从 1 起连号 1..8 的编号清单（p8-method-readback 已断套数，本条断编号序列本身）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 一份步骤清单」覆盖：
    // 「带编号的步骤节」恰 1 份且是 `## 八步`、`#八步` 锚在、消费点 2 处。
    // 本条不重断套数，改断**编号序列结构**：全文顶级编号游程 ≥3 项的只有一份，
    // 且它的编号必须从 1 连续走到 8；另外一处也不许出现第二份 1..N 的七步导读。
    const text = read("skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md");
    // 一份「步骤清单」的结构特征：`## ` 标题里带「步」或「流程」的节，其顶级编号从 1 起连续，
    // 且长度到得了步数量级（≥5）。改前 phase-maker 同时有七步导读与八步正文两份，
    // 两份都满足这条——这就是 RED 的来源，不需要另造夹具。
    // 插在步骤之间的 `### ` 子节属于同一份清单，不另起一份，所以只按 `## ` 归组。
    const sequences = [...numberedSequences(text).entries()]
      .filter(([heading]) => /步|流程/.test(heading))
      .map(([heading, ordinals]) => ({ heading, ordinals, length: consecutivePrefixLength(ordinals) }))
      .filter((entry) => entry.length >= 5);
    expect(sequences.length, `phase-maker 有 ${sequences.length} 份 ≥5 项的连号步骤清单，不是一份：${JSON.stringify(sequences.map((s) => [s.heading, s.length]))}`).toBe(1);
    const [only] = sequences;
    expect(only.heading.startsWith("## 八步"), `唯一那份编号清单不在「## 八步」里，而在 ${only.heading}`).toBe(true);
    expect(only.ordinals.length, `「## 八步」的编号项是 ${only.ordinals.length} 项，不是八项`).toBe(8);
    expect(only.length, `「## 八步」的编号不是从 1 连号到 8（实为 ${only.ordinals.join(",")}）`).toBe(8);

    const anchor = '<a id="八步"></a>';
    expect(text.includes(anchor), "phase-maker 丢了 #八步 锚").toBe(true);
    expect(text.split(anchor).length - 1, "#八步 锚重复").toBe(1);

    const buildPlan = read("skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md");
    const pointerHits = buildPlan.split("\n").filter((line) => line.includes("skills/phase-maker/SKILL.md#八步"));
    expect(pointerHits.length, `build-plan 的 #八步 消费点是 ${pointerHits.length} 处，不是两处`).toBe(2);
  });

  it("ORACLE-P21-SPEC-WRITER：spec-maker 不再有专职写者，第 5 步由本实例写规格并留下自核记录（正向已在 p8-method-readback，本条断全文位置与负向）", () => {
    // R9：规格写作回到同一实例。本条断**全文结构**：
    //   ① 步骤编号 1..n 连号；
    //   ② 全文不再有「写者身份」「专职 spec 写者」；
    //   ③ 第 5 步产物行点名本实例的规格增量与核对记录；
    //   ④ 第 4 步（澄清）的产品行不背写作义务。
    const text = read("skills/spec-maker/SKILL.md");
    const steps = [];
    let current = null;
    for (const line of text.split("\n")) {
      const hit = /^### ([0-9]+)\.\s+(.*)$/.exec(line);
      if (hit) {
        current = { ordinal: Number(hit[1]), title: hit[2], body: [] };
        steps.push(current);
        continue;
      }
      if (/^#{2,3}\s/.test(line)) current = null;
      else if (current) current.body.push(line);
    }
    const ordinals = steps.map((step) => step.ordinal);
    expect(ordinals, `spec-maker 的步骤编号不是 1..${ordinals.length} 连号`).toEqual(Array.from({ length: ordinals.length }, (_, i) => i + 1));

    expect(text.includes("专职 spec 写者"), "spec-maker 全文仍有「专职 spec 写者」").toBe(false);
    expect(text.includes("写者身份"), "spec-maker 全文仍有「写者身份」").toBe(false);

    const stepFive = steps.find((step) => step.ordinal === 5);
    expect(stepFive, "spec-maker 没有第 5 步").toBeTruthy();
    expect(/写规格增量/.test(stepFive.title), `第 5 步标题不是写规格增量：${stepFive.title}`).toBe(true);
    const productLine = stepFive.body.join("\n").split("\n").find((line) => /^- \*\*产物\*\*[：:]/.test(line.trim()));
    expect(productLine, "spec-maker 第 5 步没有产物行").toBeTruthy();
    expect(/本实例/.test(productLine), "第 5 步的产物行没点名本实例").toBe(true);
    const stepFiveBody = stepFive.body.join("\n");
    expect(/spec-delta\.md/.test(stepFiveBody), "第 5 步没写规格增量路径").toBe(true);
    expect(/spec-check\.md/.test(stepFiveBody), "第 5 步没写核对记录路径").toBe(true);

    const stepFour = steps.find((step) => step.ordinal === 4);
    expect(stepFour, "spec-maker 没有第 4 步").toBeTruthy();
    expect(/澄清/.test(stepFour.title), `第 4 步不是澄清：${stepFour.title}`).toBe(true);
    const stepFourProduct = stepFour.body.join("\n").split("\n").find((line) => /^- \*\*产物\*\*[：:]/.test(line.trim()));
    expect(stepFourProduct, "第 4 步没有产物行").toBeTruthy();
    expect(/写者身份|spec-writer|交付件/.test(stepFourProduct), `第 4 步的产物行背上了写者交付义务：${stepFourProduct.trim()}`).toBe(false);
  });

  it("ORACLE-P21-READER-SPLIT：四条路线各有一句派发句点名本路线单元，被派单元的技能文件真实存在（p4-unit-roles 已断同措辞，本条断可达性）", () => {
    // 已由 `tests/contract/p4-unit-roles.test.mjs` 的「规则按读者归位」覆盖：
    // 四条路线各有一句派发句点名本路线单元、口径只在内核一处。
    // 2026-12-14 转正后：旧的「**本路线派谁**：」标记行取消，改成派发句/派发表里点名；
    // 本条仍断那句**能落地**：被点名的本路线技能文件在仓内真的存在。
    const routes = [
      ["workflows/make-decision/SKILL.md", "skills/spec-maker/SKILL.md"],
      ["workflows/make-decision/flows/normal/SKILL.md", "skills/spec-maker/SKILL.md"],
      ["workflows/make-decision/flows/planning/SKILL.md", "skills/task-maker/SKILL.md"],
      // P4/AC-P4-001 moves the small route author from decision-maker to the
      // same spec-maker instance; p4-unit-roles already locks that wording.
      ["workflows/make-decision/flows/small/SKILL.md", "skills/spec-maker/SKILL.md"],
    ];
    for (const [file, unitSkill] of routes) {
      const name = unitSkill.match(/skills\/([^/]+)\/SKILL\.md/)[1];
      const dispatch = read(file).split("\n").find((line) =>
        line.includes(name) && /每包一个|逐包派一个|每包派一个|派每包一个|派一个/.test(line));
      expect(dispatch, `${file} 没有一句点名本路线派 ${name} 的派发句`).toBeTruthy();
      expect(dispatch.includes(name), `${file} 的派发句没点名本路线单元 ${name}：${dispatch}`).toBe(true);
      expect(exists(unitSkill), `${file} 指的本路线单元技能 ${unitSkill} 在仓内不存在`).toBe(true);
    }
  });

  it("ORACLE-P21-NO-RESIGN：wh-review 与 unit-kernel 的审查入口节零「第 N 问」编号引用，全文引用只落在共用十二问定义的 1..12 内（定义已移到 references/questions-and-faces.md）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 不追签与节锚」覆盖：
    // wh-review 入口正文（现于 references/dispatch-and-records.md 的 `#author-review-dispatch`
    // 到 `#plan-conclusion` 之间）里 0 处。
    // 2026-12-14 wh-review 重设计把共用十二问从 SKILL.md 移到
    // `references/questions-and-faces.md#twelve-questions`；本条改指该文件：
    //   ① unit-kernel 全文 0 处；
    //   ② 新定义件里恰有 `#twelve-questions` 锚与 1..12 连号的十二问；
    //   ③ wh-review 全文的每一处引用都落在 1..12 内；入口节仍 0 处；
    //   ④ 若 SKILL.md 还保留内联定义（候选替换在用版前的旧版），引用仍须落在该定义之后。
    const NUMBERED = /第 ?([0-9]+) ?问/g;
    const kernel = read("skills/unit-kernel/SKILL.md");
    const kernelRefs = [...kernel.matchAll(NUMBERED)];
    expect(kernelRefs.length, `unit-kernel 里又出现 ${kernelRefs.length} 处「第 N 问」编号引用`).toBe(0);

    // 候选包先带着新定义件；替换在用版后同一把锁读在用版路径。
    const definitionRoot = exists("skills/wh-review/references/questions-and-faces.md")
      ? "skills/wh-review"
      : "skills/changed/wh-review";
    const definitionPath = `${definitionRoot}/references/questions-and-faces.md`;
    expect(exists(definitionPath), `读不到共用十二问定义件：${definitionPath}`).toBe(true);
    const definition = read(definitionPath);
    expect(definition, "共用十二问定义件缺 `#twelve-questions` 锚").toContain('<a id="twelve-questions"></a>');
    const definitionLines = definition.split("\n");
    const definitionIndex = definitionLines.findIndex((line) => /^## 共用十二问/.test(line));
    expect(definitionIndex, `${definitionPath} 读不到「共用十二问」定义节`).toBeGreaterThan(-1);
    let definitionEnd = definitionLines.length;
    for (let i = definitionIndex + 1; i < definitionLines.length; i += 1) {
      if (/^## /.test(definitionLines[i])) { definitionEnd = i; break; }
    }
    const defined = definitionLines.slice(definitionIndex + 1, definitionEnd)
      .map((line) => /^([0-9]+)\. /.exec(line))
      .filter(Boolean)
      .map((hit) => Number(hit[1]));
    expect(defined.length, `「共用十二问」节里只列出 ${defined.length} 问`).toBe(12);
    expect(defined, "「共用十二问」的编号不是 1..12 连号").toEqual(Array.from({ length: 12 }, (_, i) => i + 1));

    const review = read("skills/wh-review/SKILL.md");
    // 2026-12-14 转正后：审查入口正文在 references/dispatch-and-records.md 的
    // #author-review-dispatch 节（根文件留指针），按同一口径读该节。
    const reviewEntry = read("skills/wh-review/references/dispatch-and-records.md");
    expect(review, "wh-review 根文件没有指到入口正文的参考节").toContain("references/dispatch-and-records.md#author-review-dispatch");
    const lines = review.split("\n");
    const refs = [];
    lines.forEach((line, index) => {
      for (const hit of line.matchAll(NUMBERED)) refs.push({ line: index + 1, question: Number(hit[1]) });
    });
    const outOfRange = refs.filter((ref) => !defined.includes(ref.question));
    expect(outOfRange, `wh-review 引用了「共用十二问」里不存在的问号：${JSON.stringify(outOfRange)}`).toEqual([]);

    const inlineIndex = lines.findIndex((line) => /^## 共用十二问/.test(line));
    if (inlineIndex >= 0) {
      const beforeInline = refs.filter((ref) => ref.line < inlineIndex + 1);
      expect(beforeInline, `wh-review 在旧内联定义节之前就有编号引用：${JSON.stringify(beforeInline)}`).toEqual([]);
    }

    // 入口节本身再断一次（与 p8 那条同口径，此处保留一行以免本文件单独读时丢面）。
    const entryStart = reviewEntry.indexOf('<a id="author-review-dispatch"></a>');
    const entryEnd = reviewEntry.indexOf('<a id="plan-conclusion"></a>');
    expect(entryStart >= 0 && entryEnd > entryStart, "wh-review 的审查入口节边界读不到").toBe(true);
    expect([...reviewEntry.slice(entryStart, entryEnd).matchAll(NUMBERED)].length, "审查入口节里又出现编号引用").toBe(0);
  });

  it("ORACLE-P21-RECOMPUTE：就绪表节是五列表，命令列有真命令，并各自带「真跑一次」「纯文档 N/A」两句（p8-method-readback 已断在场，本条断表形状）", () => {
    // 已由 `tests/contract/p8-method-readback.test.mjs` 的「P21 可复算」覆盖：
    // 模板与技能两处都写了「写进来之前真跑一次」「N/A — <理由>」「前提」「现场来源」。
    // 本条改断**就绪表本身的结构**：五列固定、表里有数据行、每行命令格是反引号包住的
    // 真命令或明确的人工核对项，纯文档写法与真跑要求各只有一处定义（第二份正文会红）。
    const text = read("skills/spec-plan/templates/phase-template.md");
    const readiness = sectionsOf(text, 3).filter((section) => section.heading.startsWith("### 开工就绪表"));
    expect(readiness.length, `phase-template 的「开工就绪表」节不是一节（${readiness.length}）`).toBe(1);
    const body = readiness[0].body;

    expect((body.match(/写进来之前真跑一次/g) ?? []).length, "「写进来之前真跑一次」不是恰一处定义").toBe(1);
    expect((body.match(/N\/A — <理由>/g) ?? []).length, "「N/A — <理由>」不是恰一处定义").toBe(1);
    expect(/数字带命令与前提/.test(body), "就绪表节没写「数字带命令与前提」").toBe(true);

    const table = tableWith(body.split("\n"), (line) => line.startsWith("| 命令 |"));
    expect(table, "就绪表读不到").not.toBeNull();
    expect(table.header, `就绪表的五列不是固定五列：${table.header.join(" / ")}`).toEqual(["命令", "期望", "证据", "机器或人判", "负责人"]);
    expect(table.rows.length, "就绪表没有数据行").toBeGreaterThanOrEqual(4);
    for (const row of table.rows) {
      expect(row.length, `就绪表有一行不是五格：${row.join(" | ")}`).toBe(5);
      const command = row[0];
      const isCommand = /^`[^`]+`/.test(command) || /^(人工|首卡公开入口)/.test(command);
      expect(isCommand, `就绪表有一行的命令格既不是反引号命令也不是人工核对项：${command}`).toBe(true);
    }

    // 同节名在技能正文里只有一处（写法不复制第二份）。
    const specPlan = read("skills/spec-plan/SKILL.md");
    expect(specPlan.includes("写进来之前真跑"), "spec-plan 没写同一句真跑要求").toBe(true);
    expect(specPlan.includes("N/A — <理由>"), "spec-plan 没写纯文档的 N/A 写法").toBe(true);
    expect(specPlan.includes("现场来源"), "spec-plan 没写每条 AC 要写现场来源").toBe(true);
  });
});
