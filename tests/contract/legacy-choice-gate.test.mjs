// P3 / ORACLE-LEGACY-CHOICE — 旧改识别与选择点。
// 机器只判文本在场、位置与句式；行为由独立判者按受控回放判（真实旧链证据归 P5）。
// 文件内三个负例 helper 是「形状自查」：读本文件内嵌的受控样本，不证明产品行为；
// 产品字节上的负例行为由 `p3-tester` 的任务根回放判，交付说明写清这条覆盖限制。
// 形状判定写在本文件内，不新增生产检查器。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const readJson = (path) => JSON.parse(read(path));

const ROOT_SKILL = "workflows/make-decision/SKILL.md";
const FLOWS = ["normal", "small", "planning"];
const QUESTION = "本题是旧功能改造吗";
const ANCHOR = "legacy-choice-gate";

function section(text, id, endToken) {
  const marker = `<a id="${id}"></a>`;
  const at = text.indexOf(marker);
  expect(at, `读不到 ${marker}`).toBeGreaterThan(-1);
  const start = text.lastIndexOf("\n###", at);
  expect(start, `读不到 ${marker} 的节标题`).toBeGreaterThan(-1);
  const end = text.indexOf(endToken, start);
  expect(end, `读不到本节结束标记 ${endToken}`).toBeGreaterThan(-1);
  return text.slice(start, end);
}

function count(text, token) {
  return text.split(token).length - 1;
}

function blockBetween(text, startToken, endToken) {
  const start = text.indexOf(startToken);
  expect(start, `读不到 ${startToken}`).toBeGreaterThan(-1);
  const end = text.indexOf(endToken, start);
  expect(end, `读不到 ${endToken}`).toBeGreaterThan(-1);
  return text.slice(start, end);
}

// ---- 负例判定（形状自查：入参是内嵌受控样本，不读产品字节） ----

function sampleIds(markdown) {
  return [...new Set([...markdown.matchAll(/\bL-\d{2}\b/gu)].map((match) => match[0]))];
}

// 展示必须列全清单已证项；少一条即不得定稿。
export function displayProblems({ sectionText, listText, displayText }) {
  const problems = [];
  const shown = new Set(sampleIds(displayText));
  const missing = sampleIds(listText).filter((id) => !shown.has(id));
  if (missing.length > 0) problems.push(`缺已证项：${missing.join("、")}`);
  if (!/sha256/u.test(sectionText)) problems.push("题面缺清单 sha256");
  if (!/未决项/u.test(sectionText)) problems.push("题面缺待答写入位置");
  return problems;
}

// 题面语句全仓只许一处；第二处即第二道题。
export function questionSentenceProblems(texts) {
  const hits = texts.filter((text) => text.includes(QUESTION));
  if (hits.length > 1) return [`题面语句出现 ${hits.length} 处`];
  return hits.length === 0 ? ["题面语句缺失"] : [];
}

// 未答不许产生已选范围。
export function scopeProblems({ answerExists, scopeWritten }) {
  return !answerExists && scopeWritten ? ["未答仍写出受影响范围"] : [];
}

const FULL_LIST = "| L-01 |\n| L-02 |\n| L-03 |\n";
const FULL_DISPLAY = "| L-01 |\n| L-02 |\n| L-03 |\nsha256=abc\n";

describe("ORACLE-LEGACY-CHOICE T301 根一节八项，题面只写一次", () => {
  const skill = () => read(ROOT_SKILL);
  const gate = () => section(skill(), ANCHOR, "4. <a id=\"step-outline-revision-check\"></a>");

  test("根只定义一个锚，本节有明确结束边界且不超过 100 行", () => {
    expect(count(skill(), `<a id="${ANCHOR}"></a>`), "锚必须只定义一次").toBe(1);
    expect(count(skill(), ANCHOR), "根内引用数应为 3（本节＋第3步挂点＋第4步消费点）").toBe(3);
    expect(gate().split("\n").length, "本节被截得过大，断言会落到别节").toBeLessThanOrEqual(100);
  });

  test("八项逐条可指到", () => {
    for (const label of [
      "①影响清单",
      "②题面五件",
      "③待答写入边界",
      "④四档挂点与消费点",
      "⑤两路分支",
      "⑥授权四项",
      "⑦无旧对象与文档回写",
      "⑧三条不做",
    ]) {
      expect(gate(), `缺八项里的「${label}」`).toContain(label);
    }
  });

  test("清单九列顺序固定，第 5 列是违反规则", () => {
    const at = gate().indexOf("九列");
    expect(at).toBeGreaterThan(-1);
    const line = gate().slice(at, gate().indexOf("\n", at));
    const columns = line
      .replace(/^[^：]*：/u, "")
      .split(/[｜|]/u)
      .map((item) => item.replace(/[`。]/gu, "").trim())
      .filter(Boolean);
    expect(columns).toEqual([
      "编号",
      "功能与入口",
      "调用方五格",
      "读写边",
      "违反规则",
      "两路代价",
      "授权需求",
      "未知与 owner",
      "证据",
    ]);
  });

  test("题面五件按已接受规格，且绑定 sha256 与待答位置", () => {
    for (const label of ["已证条目", "两路代价", "未知与 owner", "推荐与理由", "不答后果"]) {
      expect(gate(), `题面缺「${label}」`).toContain(label);
    }
    expect(gate()).toContain("sha256");
    expect(gate()).toContain("decision-log.md");
    expect(gate()).toContain("未决项");
  });

  test("四档各自挂点与消费点可指到", () => {
    for (const slug of ["outline-revision-check", "module-convergence", "convergence", "outline-revision"]) {
      expect(gate(), `缺消费点 ${slug}`).toContain(slug);
    }
    for (const level of ["复杂", "普通", "小改动", "规划"]) {
      expect(gate(), `缺档位 ${level}`).toContain(level);
    }
  });

  test("两路分支、授权负例、文档回写四项与无旧对象三判据都在", () => {
    for (const item of ["旧入口同命令同输入", "目标正反例可观察", "相邻调用回归绿", "独立复跑能重现"]) {
      expect(gate(), `只改功能缺「${item}」`).toContain(item);
    }
    for (const item of ["旧入口空跑", "非预期改变", "额外迁移写入", "相邻调用回归红"]) {
      expect(gate(), `只改功能失败条件缺「${item}」`).toContain(item);
    }
    for (const item of ["冻结旧行为基线", "调用点五类分母", "逐批切换", "同输入新旧对照", "回退", "旧版身份"]) {
      expect(gate(), `改架构缺「${item}」`).toContain(item);
    }
    for (const item of ["授权来源", "范围", "身份", "环境", "authorize", "零当前调用", "观察窗"]) {
      expect(gate(), `授权核对缺「${item}」`).toContain(item);
    }
    for (const item of ["AGENTS.md", "GLOSSARY.md", "实际符号", "合同", "测试"]) {
      expect(gate(), `文档回写缺「${item}」`).toContain(item);
    }
    for (const item of ["对象是既有符号", "有当前调用方", "改动落在它上面"]) {
      expect(gate(), `无旧对象缺「${item}」`).toContain(item);
    }
  });

  test("三条不做各有停手词与证据路径，互不共用", () => {
    const stops = ["停：未答", "停：无 owner", "停：缺基线"];
    for (const stop of stops) expect(gate(), `缺停手词「${stop}」`).toContain(stop);
    expect(new Set(stops).size).toBe(3);
    for (const item of ["不默认改", "不全仓重写", "不边改边发现", "证据是"]) {
      expect(gate(), `三条不做缺「${item}」`).toContain(item);
    }
  });
});

describe("ORACLE-LEGACY-CHOICE T302 四档各两行，位置在调研出口与下一步入口", () => {
  test("三份 flow 的挂点在第 3 步块内、消费点在第 4 步块内", () => {
    for (const level of FLOWS) {
      const text = read(`workflows/make-decision/flows/${level}/SKILL.md`);
      expect(count(text, ANCHOR), `${level} 应恰好两处引用`).toBe(2);
      const step3 = blockBetween(text, "### 3. ", "### 4. ");
      const step4 = blockBetween(text, "### 4. ", "### 5. ");
      expect(step3, `${level} 挂点不在第 3 步块内`).toMatch(/\*\*旧改对象\*\*[：:]/u);
      expect(step3).toContain(ANCHOR);
      expect(step4, `${level} 消费点不在第 4 步块内`).toContain("旧改消费");
      expect(step4).toContain(ANCHOR);
    }
  });

  test("根挂点在第 3 步块内、消费点在第 4 步块内", () => {
    const text = read(ROOT_SKILL);
    const step3 = blockBetween(text, "3. <a id=\"step-research-and-diverge\"></a>", "### <a id=\"legacy-choice-gate\"></a>");
    expect(step3).toMatch(/进下一步前[\s\S]*旧改对象/u);
    expect(step3).toContain(ANCHOR);
    const step4 = blockBetween(text, "4. <a id=\"step-outline-revision-check\"></a>", "5. <a id=\"step-outline-talk\"></a>");
    expect(step4, "根消费点不在第 4 步块内").toContain("旧改消费");
  });

  test("四份步骤表第 3 步各一句，同句不同文件", () => {
    const tables = [
      "workflows/make-decision/steps.json",
      ...FLOWS.map((level) => `workflows/make-decision/flows/${level}/steps.json`),
    ];
    for (const path of tables) {
      const step = readJson(path).steps.find((item) => item.step_id === 3);
      expect(count(step.observable_result, ANCHOR), `${path} 第 3 步缺同句`).toBe(1);
    }
  });

  test("四档步骤数不变；completion_evidence 冻结由 make-decision-flows 回归守", () => {
    expect(readJson("workflows/make-decision/steps.json").steps).toHaveLength(15);
    expect(readJson("workflows/make-decision/flows/normal/steps.json").steps).toHaveLength(9);
    expect(readJson("workflows/make-decision/flows/small/steps.json").steps).toHaveLength(7);
    expect(readJson("workflows/make-decision/flows/planning/steps.json").steps).toHaveLength(11);
  });
});

describe("ORACLE-LEGACY-CHOICE T303 只有一处题面，负例形状自查", () => {
  test("题面语句在 workflows/ 的 Markdown 正文里只出现一次", () => {
    const texts = [
      read(ROOT_SKILL),
      ...FLOWS.map((level) => read(`workflows/make-decision/flows/${level}/SKILL.md`)),
    ];
    expect(questionSentenceProblems(texts)).toEqual([]);
  });

  test("形状自查：全展示判过、缺 L-03 判红、未答写范围判红", () => {
    const gate = section(read(ROOT_SKILL), ANCHOR, "4. <a id=\"step-outline-revision-check\"></a>");
    expect(displayProblems({ sectionText: gate, listText: FULL_LIST, displayText: FULL_DISPLAY })).toEqual([]);
    expect(
      displayProblems({ sectionText: gate, listText: FULL_LIST, displayText: "| L-01 |\n| L-02 |\n" }),
    ).toContain("缺已证项：L-03");
    expect(scopeProblems({ answerExists: false, scopeWritten: true })).toContain("未答仍写出受影响范围");
    expect(scopeProblems({ answerExists: true, scopeWritten: true })).toEqual([]);
  });

  test("形状自查：题面出现第二处即判红", () => {
    expect(questionSentenceProblems([`# 甲\n${QUESTION}\n`])).toEqual([]);
    expect(questionSentenceProblems([`# 甲\n${QUESTION}\n`, `# 乙\n${QUESTION}\n`])).toContain(
      "题面语句出现 2 处",
    );
  });
});
