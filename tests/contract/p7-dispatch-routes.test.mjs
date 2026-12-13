// P7 / AC-P7-004、005、006 —— ORACLE-P7-DISPATCH、ORACLE-P7-QUALITY、ORACLE-P7-COMPLEX。
// 只证正文与步骤表的结构事实：四单元一份派发节、四路线表、四项质量项、
// 复杂块不出现 spec-maker 作者位、方向审与异源审指到真实节并保持先后。
// 不证真实主会话按表派活；那一面归 T005 的 run-checks 与真实任务。
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => {
  let text = readFileSync(resolve(ROOT, path), "utf8");
  if (path.endsWith("/SKILL.md")) {
    const refs = resolve(ROOT, path, "..", "references");
    if (existsSync(refs)) {
      for (const f of readdirSync(refs)) {
        if (f.endsWith(".md")) text += "\n" + readFileSync(resolve(refs, f), "utf8");
      }
    }
  }
  return text;
};
const steps = (path) => JSON.parse(read(path)).steps;

const UNITS = ["decision-maker", "phase-maker", "task-maker", "spec-maker"];
const ROUTES = ["复杂", "普通", "小改动", "规划"];
const QUALITY = ["派发", "双路审", "完成信号", "陌生人回放"];
const SIX = ["派几个", "什么时候派", "能不能并行", "上下文谁准备", "审查谁触发", "谁向用户提问"];

function dispatchSection() {
  const text = read("workflows/make-decision/SKILL.md");
  const start = text.indexOf('<a id="six-class-dispatch"></a>');
  expect(start, "根 SKILL 读不到 #six-class-dispatch 锚").toBeGreaterThan(-1);
  const end = text.indexOf("\n## 使用技能与执行分工", start);
  expect(end, "派发节后读不到「使用技能与执行分工」边界").toBeGreaterThan(start);
  return text.slice(start, end);
}

function block(section, heading) {
  const start = section.indexOf(`#### ${heading}`);
  expect(start, `派发节读不到「${heading}」块`).toBeGreaterThan(-1);
  const rest = section.slice(start + 4);
  const next = rest.indexOf("\n#### ");
  return next < 0 ? rest : rest.slice(0, next);
}


function tableRows(section, heading) {
  const start = section.indexOf(heading);
  expect(start, `读不到表「${heading}」`).toBeGreaterThan(-1);
  const rest = section.slice(start);
  const end = rest.indexOf("\n\n", rest.indexOf("| ---"));
  const table = end < 0 ? rest : rest.slice(0, end);
  return table
    .split("\n")
    .filter((line) => line.startsWith("| ") && !line.startsWith("| ---"))
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()))
    .filter((cells) => cells.length > 1)
    .filter((cells) => !["单元", "路线", "质量项"].includes(cells[0]));
}

function headingCount(text, heading) {
  return text.split("\n").filter((line) => line.trim() === heading).length;
}

test("AC-P7-004 根派发节是四单元唯一一份，先按产物判定再按路线收窄", () => {
  const section = dispatchSection();
  expect(section, "派发节标题没有声明四单元唯一一份").toContain("六类派发口径（四单元唯一一份）");
  expect(section, "派发节没有写先按产物判单元").toContain("先看这一步要交的产物");
  expect(section, "派发节没有写按路线收窄").toContain("再按当前路线收窄");
  expect(section, "派发节没有写同一产物只派一个单元").toContain("同一产物在本路线只派一个单元");
  expect(section, "派发节没有写不按谁派活").toContain("不按当前是谁派活");
  const unitRows = tableRows(section, "### 四单元判定表");
  const unitNames = unitRows.map((row) => row[0]);
  expect(unitNames, "四单元表不是恰好四行、按四单元各一次").toEqual(UNITS);
  for (const column of ["要交的产物", "适用路线", "方法与正文归属", "完成信号"]) {
    expect(section, `四单元表缺列「${column}」`).toContain(column);
  }
  // 负控：删掉 decision-maker 行后，行级断言必须失败。
  const withoutDecision = unitRows.filter((row) => row[0] !== "decision-maker");
  expect(withoutDecision.map((row) => row[0]), "四单元表删一行后仍读成四个单元").not.toEqual(UNITS);
  for (const cls of SIX) expect(section, `六类问答缺「${cls}」`).toContain(cls);
  // 六类每类都要对四单元各答一次，不允许只答一个单元。
  const sixStart = section.indexOf("### 六类问答");
  const sixBlock = section.slice(sixStart);
  for (const cls of SIX) {
    const match = sixBlock.match(new RegExp(`\\d+\\. \\*\\*${cls}\\*\\*[^\\n]*(?:\\n(?!\\d+\\. \\*\\*)[^\\n]*)*`));
    expect(match, `六类问答读不到「${cls}」条目`).toBeTruthy();
    for (const unit of UNITS) expect(match[0], `六类「${cls}」没有回答 ${unit}`).toContain(unit);
  }
});

test("AC-P7-004 路线表四行、质量项表四行，每行有落点", () => {
  const section = dispatchSection();
  const routeRows = tableRows(section, "### 四路线表");
  expect(routeRows.map((row) => row[0]), "路线表不是恰好四行、按四路线各一次").toEqual(ROUTES);
  const withoutPlanning = routeRows.filter((row) => row[0] !== "规划");
  expect(withoutPlanning.map((row) => row[0]), "路线表删规划行后仍读成四条路线").not.toEqual(ROUTES);
  const qualityRows = tableRows(section, "### 四项质量项表");
  expect(qualityRows.map((row) => row[0]), "质量项表不是恰好四行").toEqual(QUALITY);
  for (const item of QUALITY) expect(section, `质量项表缺「${item}」行`).toContain(`| ${item} |`);
  // 方向审列逐路核：复杂/普通/小改动指 task-breakdown 第 9 条；规划按明写例外指 planning 第 6 步。
  for (const row of routeRows) {
    const [route, , direction] = row;
    if (route === "规划") {
      expect(direction, "规划方向审没有指 planning 第 6 步").toContain("flows/planning/SKILL.md");
      expect(direction, "规划方向审不是第 6 步").toContain("第 6 步");
    } else {
      expect(direction, `${route}方向审没有指 task-breakdown 第 9 条`).toContain("skills/task-breakdown/SKILL.md");
      expect(direction, `${route}方向审不是第 9 条`).toContain("第 9 条");
    }
  }
  expect(section, "路线表缺方向审列").toContain("方向审");
  expect(section, "路线表缺异源审列").toContain("异源审");
  // P4/T002：小改动行已是目标态，不再有 interim 或 owner＝包 4。
  const smallRow = routeRows.find((row) => row[0] === "小改动");
  expect(smallRow, "路线表没有小改动行").toBeTruthy();
  const smallRowText = smallRow.join(" | ");
  expect(smallRowText, "小改动行没写第 4 步拆包后派 spec-maker").toMatch(/spec-maker[^\n]{0,40}第 4 步|第 4 步[^\n]{0,40}spec-maker/);
  expect(smallRowText, "小改动行没写不派 decision-maker").toContain("不派 decision-maker");
  // 六类时机的第 2 类：P3 起小改动在第 4 步拆包与第 9 条方向审完成后派 spec-maker，第 5 步同一实例续写。
  const when = section.slice(section.indexOf("2. **什么时候派**"), section.indexOf("3. **能不能并行**"));
  expect(when, "六类时机没写小改动第 4 步拆包与第 9 条方向审完成后").toMatch(/小改动[^\n]{0,40}第 4 步[^\n]{0,20}拆包[^\n]{0,40}第 9 条[^\n]{0,20}方向审/);
  expect(when, "六类时机没写第 4 步派 spec-maker").toMatch(/第 4 步[^\n]{0,30}spec-maker/);
  // 内核小改动档与普通同形，旧轻档短语不再可召回。
  const kernel = read("skills/unit-kernel/SKILL.md");
  expect(kernel, "内核小改动档没写与普通档同形").toMatch(/小改动档[^\n]*与普通档同形/);
});

test("AC-P7-006 复杂块作者槽只有 decision-maker 与 phase-maker，排除句保留", () => {
  const complex = block(dispatchSection(), "复杂路线");
  expect(complex, "复杂块没有 decision-maker 收敛作者槽").toContain("**收敛作者**：decision-maker");
  expect(complex, "复杂块没有 phase-maker 规格与 Phase 作者槽").toContain("**规格与 Phase 作者**：phase-maker");
  expect(complex, "复杂块没有「本路线不派 spec-maker」排除句").toContain("本路线不派 spec-maker");
  // 只取作者槽行判：排除句允许出现 spec-maker，作者槽不允许。
  for (const line of complex.split("\n")) {
    if (!/作者/.test(line) || /不派 spec-maker/.test(line)) continue;
    expect(line, `复杂块作者槽出现了 spec-maker：${line}`).not.toContain("spec-maker");
  }
  expect(complex, "复杂块把 spec-maker 写成收敛/规格/Phase 作者").not.toMatch(/spec-maker[^。\n]{0,12}(收敛|规格|Phase)[^。\n]{0,4}作者/);
  for (const line of complex.split("\n")) {
    if (!line.includes("spec-maker") || line.includes("不派 spec-maker")) continue;
    expect(line, `复杂块出现 spec-maker 作者动作：${line}`).not.toMatch(/spec-maker[^。\n]{0,20}(做|写|负责)[^。\n]{0,10}(规格|收敛|Phase)/);
  }
});

test("AC-P7-004 普通路线只留差异与指针，本地无 six-class 锚，仍是 11 步", () => {
  const normal = read("workflows/make-decision/flows/normal/SKILL.md");
  expect(normal, "normal 本地仍有 six-class 锚").not.toContain('id="six-class-dispatch"');
  expect(normal, "normal 没有指回根派发节").toContain("workflows/make-decision/SKILL.md#six-class-dispatch");
  expect(headingCount(normal, "### 4. `module-convergence` — 逐模块收敛"), "normal 第 4 步标题变了").toBe(1);
  const numbered = (normal.match(/^### [0-9]+\. /gm) ?? []).length;
  expect(numbered, `normal 不是 11 步，实为 ${numbered}`).toBe(11);
  for (const cls of SIX) expect(normal, `normal 差异表缺「${cls}」`).toContain(cls);
  const step4 = steps("workflows/make-decision/flows/normal/steps.json").find((s) => s.step_slug === "module-convergence");
  expect(String(step4?.observable_result ?? ""), "normal 第 4 步实际作者槽不是 spec-maker").toMatch(/^派遣子代理执行 spec-maker 技能/);
  expect(String(step4?.observable_result ?? ""), "normal 第 4 步实际作者槽仍出现 decision-maker").not.toContain("decision-maker");
});

test("AC-P7-004 规划正文与步骤表同指 task-maker，三处产物说明仍在", () => {
  const planning = read("workflows/make-decision/flows/planning/SKILL.md");
  const routeLine = planning.split("\n").find((line) => line.startsWith("**本路线派谁**："));
  expect(routeLine, "planning 读不到「本路线派谁」").toBeTruthy();
  expect(routeLine, "planning 本路线派谁没点名 task-maker").toContain("task-maker");
  expect(planning, "planning 删掉了 prd.md 产物说明").toContain("`prd.md`");
  expect(planning, "planning 删掉了 tasks/ 产物说明").toContain("tasks/");
  expect(planning, "planning 删掉了附录 B 覆盖行产物说明").toMatch(/附录 ?B/);
  expect(planning, "planning 把专职 prd 写者写成了第五个单元").not.toMatch(/专职 prd 写者[^。\n]{0,20}单元（?!内部的写者）/);
  const step = steps("workflows/make-decision/flows/planning/steps.json").find((s) => s.step_slug === "task-convergence");
  expect(String(step?.observable_result ?? ""), "planning 步骤表首句不是 task-maker").toMatch(/^派遣子代理执行 task-maker 技能/);
});

test("AC-P7-004 小改动第 3 步调研不派包作者、第 4/5 步同一 spec-maker，第 4 步 slug convergence", () => {
  const small = read("workflows/make-decision/flows/small/steps.json");
  const step5 = steps("workflows/make-decision/flows/small/steps.json").find((s) => s.step_slug === "per-phase-pipeline");
  expect(String(step5?.skill ?? ""), "small 第 5 步没有指 spec-maker").toContain("skills/spec-maker/SKILL.md");
  expect(String(step5?.observable_result ?? ""), "small 第 5 步步骤表没写先规格与两路审再 Phase").toContain("先定稿规格增量并完成两路审，再写第一张 Phase 卡");
  expect(String(step5?.observable_result ?? ""), "small 第 5 步步骤表没写异源不可用不记 pass").toMatch(/unavailable[^。\n]{0,30}不记 pass/);
  expect(String(step5?.observable_result ?? ""), "small 第 5 步步骤表冷读指针缺失").toContain("cold-read.md");
  const step3 = steps("workflows/make-decision/flows/small/steps.json").find((s) => s.step_slug === "bounded-research");
  // P3/H2：第 3 步调研由主会话或授权调研角色做；包作者在第 4 步拆包后才派，不能在第 3 步点名包作者。
  expect(String(step3?.observable_result ?? ""), "small 第 3 步不应把 spec-maker 包作者放进调研步").not.toContain("spec-maker 实例");
  const step4 = steps("workflows/make-decision/flows/small/steps.json").find((s) => s.step_slug === "convergence");
  expect(step4, "small 第 4 步 slug 不是 convergence").toBeTruthy();
  expect(String(step4?.observable_result ?? ""), "small 第 4 步没有点名 spec-maker").toContain("spec-maker");
  expect(String(step4?.observable_result ?? ""), "small 第 4 步不产完整十一格卡").toContain("十一格");
  expect(String(step4?.observable_result ?? ""), "small 第 4 步不产 11 行映射").toContain("11 行");
});

test("AC-P7-005 方向审在拆包展示后、逐包收敛前，异源审在设计步骤后", () => {
  const tb = read("skills/task-breakdown/SKILL.md");
  const start = tb.indexOf("### 第 9 条 停止条件与方向审");
  const end = tb.indexOf("\n<a id=\"scale-required\">", start);
  expect(start, "task-breakdown 第 9 条读不到").toBeGreaterThan(-1);
  const section = tb.slice(start, end);
  const show = section.indexOf("一次完整展示拆包结果");
  const direction = section.indexOf("自派方向审并绑快照");
  expect(show, "第 9 条缺「一次完整展示拆包结果」").toBeGreaterThan(-1);
  expect(direction, "第 9 条缺「自派方向审」").toBeGreaterThan(-1);
  expect(show, "第 9 条方向审在拆包展示之前").toBeLessThan(direction);

  // 复杂路线：根方法先要求 task-breakdown 拆包，第 9 步才逐包收敛。
  const root = read("workflows/make-decision/SKILL.md");
  const moduleConvergence = root.indexOf("9. <a id=\"step-module-convergence\"");
  const breakdownRule = root.indexOf("任务拆包必须按 `skills/task-breakdown/SKILL.md#breakdown-method` 做");
  expect(breakdownRule, "根方法没有把 task-breakdown 拆包放在逐包收敛前").toBeGreaterThan(-1);
  expect(breakdownRule, "根方法把拆包规则放在逐包收敛之后").toBeLessThan(moduleConvergence);

  // 普通路线：第 4 步先拆包、再逐包派 spec-maker。
  const normal = read("workflows/make-decision/flows/normal/SKILL.md");
  expect(normal, "normal 第 4 步没写拆包完成后逐包派").toContain("拆包（task-breakdown）完成后逐包派");

  // 小改动：第 3 步研究在第 4 步完整收敛前，第 5 步才写 Phase。
  const smallSteps = steps("workflows/make-decision/flows/small/steps.json");
  const smallBySlug = (slug) => smallSteps.find((s) => s.step_slug === slug)?.step_id;
  expect(smallBySlug("bounded-research"), "small 缺研究步骤").toBeLessThan(smallBySlug("convergence"));
  expect(smallBySlug("convergence"), "small 完整收敛不在 Phase 前").toBeLessThan(smallBySlug("per-phase-pipeline"));

  // 普通/小改动：spec-maker 第 6 步异源审在规格增量后、Phase 前。
  const spec = read("skills/spec-maker/SKILL.md");
  const spec5 = spec.indexOf("### 5. 写规格增量并核交付");
  const spec6 = spec.indexOf("### 6. 同源 + 异源双路审查");
  const spec7 = spec.indexOf("### 7. 独立 Phase");
  expect(spec5, "spec-maker 第 5 步读不到").toBeGreaterThan(-1);
  expect(spec6, "spec-maker 第 6 步读不到").toBeGreaterThan(spec5);
  expect(spec7, "spec-maker 第 7 步读不到").toBeGreaterThan(spec6);
  expect(spec.slice(spec6, spec7), "spec-maker 第 6 步没写审查在规格后、Phase 前").toMatch(/规格增量定稿后、Phase 设计前/);

  // 复杂：decision-maker 第 6 步审查在卡后；phase-maker 审查节在首卡方法之后。
  const decision = read("skills/decision-maker/SKILL.md");
  const decision6 = decision.indexOf("6. **收对抗栏");
  expect(decision6, "decision-maker 读不到第 6 步").toBeGreaterThan(-1);
  const decisionReview = decision.slice(decision6, decision.indexOf("7. **落日志", decision6));
  expect(decisionReview, "decision-maker 第 6 步不是异源审").toMatch(/异源|外源/);
  const phase = read("skills/phase-maker/SKILL.md");
  const phaseReviewAnchor = phase.indexOf('<a id="phase-card-review"></a>');
  expect(phaseReviewAnchor, "phase-maker 缺 #phase-card-review 锚").toBeGreaterThan(-1);
  const phaseReviewStart = phase.indexOf("## 卡与索引就绪后作者做什么？", phaseReviewAnchor);
  expect(phaseReviewStart, "phase-maker 审查节标题读不到").toBeGreaterThan(phaseReviewAnchor);
  const phaseReview = phase.slice(phaseReviewStart, phase.indexOf("\n## ", phaseReviewStart + 5));
  expect(phaseReview, "phase-maker 审查节不是卡与索引就绪后的审查").toMatch(/卡与索引就绪后|author-review-dispatch|review --action=record/);
  const buildPlanSteps = steps("workflows/build-plan/steps.json");
  const specPlan = buildPlanSteps.find((s) => s.step_slug === "spec-plan")?.step_id;
  const mergedReview = buildPlanSteps.find((s) => s.step_slug === "merged-review")?.step_id;
  expect(specPlan, "build-plan 缺 spec-plan 步骤").toBeTruthy();
  expect(mergedReview, "build-plan 缺 merged-review 步骤").toBeTruthy();
  expect(specPlan, "phase-maker 审查不在 Phase 设计之后").toBeLessThan(mergedReview);

  // 规划：方向审第 6 步在方向骨架第 5 步后、逐任务卡收敛第 7 步前。
  const planningSteps = steps("workflows/make-decision/flows/planning/steps.json");
  const bySlug = (slug) => planningSteps.find((s) => s.step_slug === slug).step_id;
  expect(bySlug("approve-outline"), "规划缺第 5 步").toBe(5);
  expect(bySlug("direction-review"), "规划缺第 6 步").toBe(6);
  expect(bySlug("task-convergence"), "规划缺第 7 步").toBe(7);
});

test("AC-P7-005 四条路线共用四项质量项，逐路线有落点", () => {
  const section = dispatchSection();
  const tableStart = section.indexOf("### 四项质量项表");
  expect(tableStart, "派发节缺四项质量项表").toBeGreaterThan(-1);
  const table = section.slice(tableStart, section.indexOf("### 六类问答", tableStart));
  for (const item of QUALITY) expect(table, `质量项表缺「${item}」`).toContain(`| ${item} |`);
  // 每一行的路线格都不能是空的「—」或「无」。
  const rows = table.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| ---"));
  for (const row of rows) {
    const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 6) continue;
    for (const cell of cells.slice(2)) {
      expect(cell.length, `质量项表出现空落点：${row}`).toBeGreaterThan(0);
      expect(cell, `质量项表落点用占位符：${row}`).not.toMatch(/^(—|-|无|N\/A)$/u);
    }
  }
});

// R21（主会话新增，纳入包 7）：逐包收敛多包并行，按写集相交判；spec/index 改草案制。
test("R21 多包并行按写集相交，spec/index 草案制，记录起止与墙钟", () => {
  const small = read("workflows/make-decision/flows/small/SKILL.md");
  expect(small, "small 仍有「同一时刻只派一个执行子代理」").not.toContain("同一时刻只派一个执行子代理");
  expect(small, "small 仍有「上一张卡未回件前不派下一」").not.toContain("上一张卡未回件前不派下");
  expect(small, "small 没写写集不相交可并行").toContain("写集不相交");
  expect(small, "small 没写最多三包在途").toContain("最多三包在途");
  expect(small, "small 没写写集相交才串行").toContain("写集相交");

  const root = read("workflows/make-decision/SKILL.md");
  expect(root, "根派发节没写共享文件骨架与草案制").toContain("共享文件骨架与草案制");
  expect(root, "根派发节没写逐包 spec 草案").toContain("spec-delta-<包>.md");
  expect(root, "根派发节没写索引行草案").toContain("索引行草案");
  expect(root, "根派发节没写按包顺序串行合并").toContain("按包顺序串行合并");

  const spec = read("skills/spec-maker/SKILL.md");
  expect(spec, "spec-maker 没写逐包 spec 草案").toContain("spec-delta-<包>.md");
  expect(spec, "spec-maker 没写索引行草案").toContain("-index-row.md");

  const run = read("skills/run-phase/SKILL.md");
  expect(run, "run-phase 没写写集不相交可并行").toContain("写集不相交");
  expect(run, "run-phase 没写最多三包在途").toContain("最多三包在途");
  expect(run, "run-phase 没沿用现有写集成对检查").toContain("P2/T009 — the one pair check");
  expect(run, "run-phase 没写起止与墙钟读数").toContain("总墙钟");
  expect(run, "run-phase 没写不设硬门").toContain("不设硬门");
  expect(run, "run-phase 没写不砍审查与陌生人回放").toMatch(/不砍[^。\n]{0,30}审查[^。\n]{0,30}陌生人回放|陌生人回放[^。\n]{0,30}不砍/);
});

// R22（主会话新增，纳入包 7）：共享文件由主会话预写骨架并唯一维护，四支只交草案。
test("R22 共享文件写主是主会话，四支只交 Phase 卡与增量草案", () => {
  const kernel = read("skills/unit-kernel/SKILL.md");
  expect(kernel, "内核缺共享文件写主节").toContain("## 共享文件写主");
  expect(kernel, "内核缺 #共享文件写主 锚").toContain('<a id="共享文件写主"></a>');
  for (const phrase of ["派发第一个包子代理之前", "骨架", "按包顺序串行合并", "失败保旧件", "不加锁"]) {
    expect(kernel, `内核共享文件写主缺「${phrase}」`).toContain(phrase);
  }
  for (const file of ["skills/decision-maker/SKILL.md", "skills/spec-maker/SKILL.md", "skills/task-maker/SKILL.md", "skills/phase-maker/SKILL.md"]) {
    expect(read(file), `${file} 没指向 #共享文件写主`).toContain("skills/unit-kernel/SKILL.md#共享文件写主");
  }
  const root = read("workflows/make-decision/SKILL.md");
  expect(root, "根派发节没写派发前先写骨架").toContain("派发第一个包子代理之前");
  expect(root, "根派发节没写四支只交草案").toContain("四支单元只交自己的 Phase 卡与增量草案");
  const spec = read("skills/spec-maker/SKILL.md");
  const specStep10 = spec.slice(spec.indexOf("### 10. 索引行与交卡"), spec.indexOf("### 11. "));
  expect(specStep10, "spec-maker 第 10 步没有索引行草案").toContain("-index-row.md");
  expect(specStep10, "spec-maker 第 10 步仍把共享 index.md 当自己的产物").not.toMatch(/产物\*\*：`specs\/<task>\/phases\/index\.md`/);
  const phase = read("skills/phase-maker/SKILL.md");
  const phaseStep7 = phase.slice(phase.indexOf("7. **渲染索引草案**"), phase.indexOf("8. **"));
  expect(phaseStep7, "phase-maker 第 7 步没有索引行草案").toContain("-index-row.md");
  for (const file of ["workflows/make-decision/flows/normal/SKILL.md", "workflows/make-decision/flows/small/SKILL.md"]) {
    expect(read(file), `${file} 没写共享文件草案制`).toContain("共享文件是草案制");
  }
});

test("AC-P4-003 方向审归 task-breakdown 第 9 条、异源审归 spec-maker 第 6 步", () => {
  const small = read("workflows/make-decision/flows/small/SKILL.md");
  // P3 起小改动先在第 3 步调研、第 4 步拆包，拆包方法与第 9 条方向审都在第 4 步入口。
  const step4 = small.slice(small.indexOf("### 4. `convergence`"), small.indexOf("### 5. `per-phase-pipeline`"));
  expect(step4, "small 第 4 步没写 task-breakdown 第 0–9 条").toMatch(/第\s*0[–-]9\s*条/);
  expect(step4, "small 第 4 步没写第 9 条方向审").toContain("第 9 条");
  expect(step4, "small 第 4 步方向审没绑 ref").toContain("ref");
  expect(step4, "small 第 4 步方向审没绑 sha256").toContain("sha256");
  expect(step4, "small 第 4 步方向审没写在交每包人话卡前").toMatch(/人话卡[^\n]{0,10}前/);

  const step5 = small.slice(small.indexOf("### 5. `per-phase-pipeline`"), small.indexOf("### 6. `reflect-and-handoff`"));
  expect(step5, "small 第 5 步没写先定稿规格与两路审再写第一张 Phase 卡").toMatch(/先定稿规格增量并完成两路审，再写第一张 Phase 卡/);
  expect(step5, "small 第 5 步方向审没指 task-breakdown 第 9 条").toMatch(/方向审[^\n]{0,40}task-breakdown[^\n]{0,20}第 9 条|task-breakdown[^\n]{0,20}第 9 条[^\n]{0,40}方向审/);
  expect(step5, "small 第 5 步异源审没指 spec-maker 第 6 步").toMatch(/异源审[^\n]{0,40}spec-maker[^\n]{0,20}第 6 步|spec-maker[^\n]{0,20}第 6 步[^\n]{0,40}异源审/);
  expect(step5, "small 第 5 步没写不因任务类型增减").toMatch(/不因[^\n]{0,12}(小改动|任务类型)[^\n]{0,12}增减/);
  expect(step5, "small 第 5 步没写异源不可用记 unavailable、不记 pass").toMatch(/unavailable[^\n]{0,30}不记 pass/);
  expect(step5, "small 第 5 步冷读六问指针被删成空指针").toContain("cold-read.md");
  expect(step5, "small 第 5 步两路审落点没区分 review JSON 与证据根").toContain("quality/reviews/");
  expect(step5, "small 第 5 步两路审收齐原件没指证据根").toContain("<证据根><P#>/<inst>/review/");
  expect(step5, "small 第 5 步冷读 ref 没写整文件路径/不带节锚").toMatch(/整文件路径[^\n]{0,10}不带节锚/);
  expect(step5, "small 第 5 步没写六问按 1.–6. 答并写六问全答出").toMatch(/1\.–6\./);

  const step2Json = steps("workflows/make-decision/flows/small/steps.json").find((s) => s.step_slug === "outline-hypothesis");
  expect(step2Json?.completion_evidence?.map((e) => e.uri_or_path), "small 第 2 步证据没加 breakdown 目录")
    .toContain("quality/evidence/breakdown/");

  const root = read("workflows/make-decision/SKILL.md");
  const qualityIdx = root.indexOf("### 四项质量项表");
  const attributionIdx = root.lastIndexOf("方向审与异源审的归属按 R14", qualityIdx);
  expect(attributionIdx, "根质量项表前没有两处审查归属句").toBeGreaterThan(-1);
  const sentence = root.slice(attributionIdx, root.indexOf("\n", attributionIdx));
  expect(sentence, "根归属句没写方向审归 task-breakdown 第 9 条").toMatch(/task-breakdown[^\n]{0,20}第 9 条/);
  expect(sentence, "根归属句没写异源审归 spec-maker 第 6 步").toMatch(/spec-maker[^\n]{0,20}第 6 步/);
  expect(sentence, "根归属句没写复杂/规划各按自己的审查节").toContain("复杂/规划各按自己的审查节");
  expect(sentence, "根归属句没写不因小改动减件").toContain("不因小改动减件");
  expect(sentence, "根归属句没写路线只决定步骤多少").toContain("路线只决定步骤多少，不决定质量项有无");
});
