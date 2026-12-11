// P6 / AC-BREAKDOWN-002 — ORACLE-BREAKDOWN-002.
// 逐需求表模板（11 列、骨架、四条反例）、可复跑完整性检查、先展示后送审、
// 五处重复判据收成指针、以及本任务 57 条真实演练的读数。
// 本文件分五组：1 模板与指针；2 检查器；3 第 9 条顺序；4 判据收拢；5 57 条演练。
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, describe, expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const CHECKER = resolve(ROOT, "tools/cli/check-requirements-table.mjs");

function section(text, heading, next = "\n## ") {
  const start = text.indexOf(heading);
  expect(start, `读不到「${heading}」`).toBeGreaterThan(-1);
  const tail = text.slice(start + heading.length);
  const end = tail.indexOf(next);
  return tail.slice(0, end < 0 ? undefined : end);
}

const COLUMNS = [
  "需求（节标题）",
  "包",
  "谁/场景",
  "现在怎么坏",
  "存在性",
  "成功判据",
  "失败/反例",
  "证据",
  "五问",
  "反证",
  "覆盖",
];

describe("第 1 组：逐需求表模板可整块复制，正文有两处指针", () => {
  const TEMPLATE = "skills/task-breakdown/references/逐需求表模板.md";

  test("模板存在，标题＋六节齐且顺序固定", () => {
    expect(existsSync(resolve(ROOT, TEMPLATE)), `模板不存在：${TEMPLATE}`).toBe(true);
    const text = read(TEMPLATE);
    expect(text.split(/\r?\n/)[0]).toBe("# 逐需求表模板");
    let inFence = false;
    const headings = [];
    for (const line of text.split(/\r?\n/)) {
      if (/^```/.test(line)) { inFence = !inFence; continue; }
      if (!inFence && /^##\s+/.test(line)) headings.push(line.replace(/^##\s+/, "").trim());
    }
    expect(headings).toEqual([
      "11 列怎么排",
      "可复制骨架",
      "一条示例（示例场景，不是本任务证据）",
      "四条反例（照抄任一条即判不合格）",
      "填完怎么自查（R-22.2 的完整性检查）",
      "本件不写什么",
    ]);
  });

  test("11 列逐字、列序固定，并写死「一条需求一条记录」的口径", () => {
    const text = read(TEMPLATE);
    const body = section(text, "## 11 列怎么排", "\n## 可复制骨架");
    const rows = body
      .split(/\r?\n/)
      .filter((line) => /^\|\s*\d+\s*\|/.test(line))
      .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
    expect(rows.map((row) => Number(row[0]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(rows.map((row) => row[1])).toEqual(COLUMNS);
    expect(body, "模板没写「一行一条需求」的读法").toContain("一行一条需求");
    expect(body, "模板没写「一条需求一条记录」").toContain("一条需求一条记录");
    expect(body, "模板没给密表被否决的理由").toMatch(/否决/u);
  });

  test("骨架逐列齐全，占位符用 <…>", () => {
    const text = read(TEMPLATE);
    const body = section(text, "## 可复制骨架", "\n## 一条示例");
    const code = body.match(/```text\r?\n([\s\S]*?)```/);
    expect(code, "骨架不是 ```text 代码块").not.toBeNull();
    expect(code[1]).toContain("## R-XX.N");
    for (const name of COLUMNS.slice(1)) {
      expect(code[1], `骨架缺列「${name}」`).toContain(`- **${name}**：`);
    }
    expect(code[1]).toContain("<");
    expect(code[1], "骨架的组级覆盖必须写 R-a.b..R-c.d 组 且可被 C5 判过").toContain("R-a.b..R-c.d 组");
    const selfCheck = section(text, "## 填完怎么自查", "\n## 本件不写什么");
    expect(selfCheck, "自查命令缺 --repo").toContain("--repo <仓库根>");
    expect(selfCheck, "自查命令缺 --task-root").toContain("--task-root <任务材料根>");
    expect(selfCheck, "没写清两个根").toContain("任务材料根");
  });

  test("四条反例各在场，且模板不含判据正文（无「判法：」）", () => {
    const text = read(TEMPLATE);
    const body = section(text, "## 四条反例", "\n## 填完怎么自查");
    for (const marker of ["空列", "五问写成 ✓ 串", "反证写成失败条件", "覆盖借别组"]) {
      expect(body, `四条反例缺「${marker}」`).toContain(marker);
    }
    expect(text, "模板里出现了判据正文「判法：」").not.toContain("判法：");
  });

  test("正文两处指针：先读这张表和第七条第 7 条都指向模板", () => {
    const skill = read("skills/task-breakdown/SKILL.md");
    expect(section(skill, "## 先读这张表", "\n<a id=\"breakdown-method\">")).toContain("references/逐需求表模板.md");
    const stepSeven = section(skill, "### 第 7 条 逐需求五问", "\n### 第 8 条");
    expect(stepSeven).toContain("references/逐需求表模板.md");
    expect(stepSeven).toContain("check-requirements-table.mjs");
  });

  test("bundle 含新模板路径（A6 的集合相等）", () => {
    const bundle = JSON.parse(read("skills/task-breakdown/skill-bundle.json"));
    expect(bundle.files).toContain("references/逐需求表模板.md");
  });
});

const TMP = mkdtempSync(join(tmpdir(), "p6-table-"));
afterAll(() => rmSync(TMP, { recursive: true, force: true }));

function writeTmp(name, text) {
  const path = join(TMP, name);
  writeFileSync(path, text, "utf8");
  return path;
}

function fieldLines(id, name, overrides = {}) {
  const values = {
    包: "P1",
    "谁/场景": "谁＝拆包执行者；场景＝写完表、交卡前。",
    现在怎么坏: "表里漏列也看不出来（读数 0）。",
    存在性: "真实。`node -e \"0\"` → `0`（exit 0）。",
    成功判据: "跑一次检查器就知道漏没漏，可复算。",
    "失败/反例": "漏列仍写齐；反例：删一节后仍判通过。",
    证据: "`skills/task-breakdown/SKILL.md#L1`（正文）。",
    五问: `问题：${name}的问题是什么，写法有依据（依据 \`skills/task-breakdown/SKILL.md#L1\`）；存在：${name}的复现有命令与读数（依据本节「存在性」）；根因：${name}有一条主因加排除（依据 \`skills/task-breakdown/SKILL.md#L2\`）；影响：${name}影响面四格填实（依据本节「谁/场景」）；消失：${name}验收四件齐（依据本节「成功判据」）。`,
    反证: `若「${name}的判断」被推翻，应能读到相反的 grep 读数；现在读到 0。`,
    覆盖: "直指 1（INT-X-001）；合计 1/1。",
    ...overrides,
  };
  return [`## ${id} ${name}`, ...Object.entries(values).map(([key, value]) => `- **${key}**：${value}`)];
}

function tableOf(sections) {
  return [
    "# 逐需求表（测试最小样本）",
    "",
    ...sections.flatMap(([id, name, overrides]) => [...fieldLines(id, name, overrides), ""]),
  ].join("\n");
}

function runChecker(args, cwd = ROOT) {
  return spawnSync(process.execPath, [CHECKER, ...args], { cwd, encoding: "utf8" });
}

describe("第 2 组：检查器可复跑，六组判据各有 FAIL 行", () => {
  test("--help exit 0 并打印用法", () => {
    const result = runChecker(["--help"]);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("check-requirements-table.mjs");
  });

  test("三节正例 exit 0 且结果 PASS", () => {
    const table = writeTmp("positive.md", tableOf([["R-99.1", "甲"], ["R-99.2", "乙"], ["R-99.3", "丙"]]));
    const ids = writeTmp("positive-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids, "--expect-count", "3"]);
    expect(result.status, result.stdout + result.stderr).toBe(0);
    expect(result.stdout).toContain("[table-check] 结果：PASS");
  });

  test("C1：表少一节、清单多一条 → exit 1 且点名 C1 缺节", () => {
    const table = writeTmp("c1.md", tableOf([["R-99.1", "甲"], ["R-99.2", "乙"]]));
    const ids = writeTmp("c1-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids, "--expect-count", "2"]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/C1 缺节/);
  });

  test("C2：删掉一节的一列 → exit 1 且点名 C2", () => {
    const section = fieldLines("R-99.1", "甲").filter((line) => !line.startsWith("- **反证**"));
    const table = writeTmp("c2.md", tableOf([["R-99.1", "甲"], ["R-99.2", "乙"], ["R-99.3", "丙"]]).replace(
      fieldLines("R-99.1", "甲").join("\n"),
      section.join("\n"),
    ));
    const ids = writeTmp("c2-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids]);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("C2");
  });

  test("C3：证据写成占位词 → exit 1 且点名 C3", () => {
    const table = writeTmp("c3.md", tableOf([
      ["R-99.1", "甲", { 证据: "后续补" }],
      ["R-99.2", "乙"],
      ["R-99.3", "丙"],
    ]));
    const ids = writeTmp("c3-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/C3/);
  });

  test("C4：反证写成失败条件 → exit 1 且点名 C4", () => {
    const table = writeTmp("c4.md", tableOf([
      ["R-99.1", "甲", { 反证: "如果没做到就失败" }],
      ["R-99.2", "乙"],
      ["R-99.3", "丙"],
    ]));
    const ids = writeTmp("c4-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/C4/);
    expect(result.stdout).toContain("失败条件");
  });

  test("C5：引用目标不含本节的 INT → exit 1 且点名 C5", () => {
    const table = writeTmp("c5.md", tableOf([
      ["R-99.1", "甲", { 覆盖: "直指 1（INT-X-001）；合计 1/1。" }],
      ["R-99.2", "乙"],
      ["R-99.3", "丙"],
    ]));
    const ids = writeTmp("c5-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const coverage = writeTmp("coverage.md", [
      "## 附录 A：唯一验收",
      "| INT | 名 | 目标 |",
      "| --- | --- | --- |",
      "| INT-X-001 | 例子 | R-98.1 |",
    ].join("\n"));
    const result = runChecker([table, "--ids-file", ids, "--coverage", coverage]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/C5/);
  });

  test("C6：五问写成 ✓ 串 → exit 1 且点名 C6", () => {
    const table = writeTmp("c6.md", tableOf([
      ["R-99.1", "甲", { 五问: "问题✓／存在✓／根因✓／影响✓／消失✓" }],
      ["R-99.2", "乙"],
      ["R-99.3", "丙"],
    ]));
    const ids = writeTmp("c6-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const result = runChecker([table, "--ids-file", ids]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/C6/);
  });

  test("用法错误 exit 2；源码不接 run-checks", () => {
    expect(runChecker(["--nope"]).status).toBe(2);
    expect(runChecker([]).status).toBe(2);
    const source = read("tools/cli/check-requirements-table.mjs");
    expect(source).not.toMatch(/run-checks/u);
  });

  test("负控：不给 --ids-file 必须 FAIL 且点名缺独立需求清单", () => {
    const table = writeTmp("no-ids.md", tableOf([["R-99.1", "甲"], ["R-99.2", "乙"], ["R-99.3", "丙"]]));
    const result = runChecker([table, "--expect-count", "3"]);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("缺独立需求清单");
  });

  test("负控：--gap-set 把有目标的节申报为缺口必须 FAIL", () => {
    const table = writeTmp("gap-conflict.md", tableOf([
      ["R-99.1", "甲", { 覆盖: "直指 1（INT-X-001）；合计 1/1。" }],
      ["R-99.2", "乙"],
      ["R-99.3", "丙"],
    ]));
    const ids = writeTmp("gap-conflict-ids.txt", "R-99.1\nR-99.2\nR-99.3\n");
    const coverage = writeTmp("gap-coverage.md", [
      "## 附录 A：唯一验收",
      "| INT | 名 | 目标 |",
      "| --- | --- | --- |",
      "| INT-X-001 | 例子 | R-99.1 |",
    ].join("\n"));
    const result = runChecker([table, "--ids-file", ids, "--coverage", coverage, "--gap-set", "R-99.1"]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/申报为 0 目标|仍引用/u);
  });

  test("模板骨架的组级写法喂给检查器 exit 0", () => {
    const table = writeTmp("group-level.md", tableOf([
      ["R-99.1", "甲", { 覆盖: "组级 1（R-99.1..R-99.3 组：INT-G-001）；合计 3/3 目标含本节。" }],
    ]));
    const ids = writeTmp("group-level-ids.txt", "R-99.1\n");
    const coverage = writeTmp("group-coverage.md", [
      "## 附录 A：唯一验收",
      "| INT | 名 | 目标 |",
      "| --- | --- | --- |",
      "| INT-G-001 | 组级例子 | R-99.1..R-99.3 |",
    ].join("\n"));
    const result = runChecker([table, "--ids-file", ids, "--expect-count", "1", "--coverage", coverage]);
    expect(result.status, result.stdout).toBe(0);
    expect(result.stdout).toContain("[table-check] 结果：PASS");
  });

  test("负控：标了「组级」但引用的 INT 目标不含本节必须 FAIL", () => {
    const table = writeTmp("group-bypass.md", tableOf([
      ["R-15.1", "甲", { 覆盖: "组级 1（R-15.1..R-15.1 组：INT-UAW-014）；合计 1/1 目标含本节。" }],
    ]));
    const ids = writeTmp("group-bypass-ids.txt", "R-15.1\n");
    const coverage = writeTmp("group-bypass-coverage.md", [
      "## 附录 A：唯一验收",
      "| INT | 名 | 目标 |",
      "| --- | --- | --- |",
      "| INT-UAW-014 | 别组 | R-14.1..R-14.4 |",
    ].join("\n"));
    const result = runChecker([table, "--ids-file", ids, "--coverage", coverage]);
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/FAIL C5 /);
    expect(result.stdout).toContain("INT-UAW-014");
  });

  test("跨组范围目标能覆盖后续组（不只看起始组）", () => {
    const table = writeTmp("cross-group.md", tableOf([
      ["R-15.2", "甲", { 覆盖: "直指 1（INT-CROSS-001）；合计 2/2 目标含本节。" }],
    ]));
    const ids = writeTmp("cross-group-ids.txt", "R-15.2\n");
    const coverage = writeTmp("cross-group-coverage.md", [
      "## 附录 A：唯一验收",
      "| INT | 名 | 目标 |",
      "| --- | --- | --- |",
      "| INT-CROSS-001 | 跨组 | R-14.1..R-15.2 |",
    ].join("\n"));
    const result = runChecker([table, "--ids-file", ids, "--expect-count", "1", "--coverage", coverage]);
    expect(result.status, result.stdout).toBe(0);
    expect(result.stdout).toContain("[table-check] 结果：PASS");
  });

  test("第 9 条 ④ 把 table-check.txt 列为交卡前停手项", () => {
    const skill = read("skills/task-breakdown/SKILL.md");
    const stepNine = section(skill, "### 第 9 条 停止条件与方向审", "\n<a id=\"scale-required\">");
    expect(stepNine).toContain("table-check.txt");
    expect(stepNine).toContain("check-requirements-table.mjs");
  });
});

describe("第 3 组：正文写死「先展示、后送审」，位置在 ① 之后 ② 之前", () => {
  const skill = read("skills/task-breakdown/SKILL.md");
  const stepNine = section(skill, "### 第 9 条 停止条件与方向审", "\n<a id=\"scale-required\">");

  test("硬约束三处字面在场", () => {
    expect(stepNine).toContain("展示先于送审");
    expect(stepNine).toContain("不得送审");
    expect(stepNine).toContain("展示记录");
    expect(stepNine).toContain("quality/evidence/breakdown/<task>-display.md");
  });

  test("硬约束段落在 ① 之后、② 之前，不并进 ①", () => {
    const one = stepNine.indexOf("① **一次完整展示拆包结果**");
    const hard = stepNine.indexOf("展示先于送审");
    const two = stepNine.indexOf("② **自派方向审并绑快照**");
    expect(one, "缺 ① 段").toBeGreaterThan(-1);
    expect(hard, "缺「展示先于送审」段").toBeGreaterThan(one);
    expect(two, "缺 ② 段").toBeGreaterThan(hard);
  });

  test("② 补「审查对象是用户已看到的那一版」", () => {
    expect(stepNine).toContain("审查对象是用户已看到的那一版");
  });

  test("④ 把展示记录缺节与 table-check 列为停手项", () => {
    const four = stepNine.slice(stepNine.indexOf("④ **停手项与交卡**"));
    expect(four).toContain("展示记录缺节");
    expect(four).toContain("table-check.txt");
  });
});

describe("第 4 组：五处重复判据收成指针，判据只留正文与内核", () => {
  const skill = read("skills/task-breakdown/SKILL.md");
  const refs = {
    问题: "skills/task-breakdown/references/问题陈述模板.md",
    五问: "skills/task-breakdown/references/逐需求五问审查表.md",
    根因: "skills/task-breakdown/references/根因影响验收清单.md",
    正反例: "skills/task-breakdown/references/拆包第0至9条正反例.md",
  };
  const allRefs = Object.values(refs).map((path) => read(path)).join("\n");

  test("四处旧判据字面归零", () => {
    for (const old of [
      "判法：八格齐",
      "判法：通过、失败、反例、证据",
      "两个方向各有一行差集结果，为空时才写「完整」",
      "问题消失验收写通过条件、失败条件",
    ]) {
      expect(allRefs, `旧判据字面仍在：${old}`).not.toContain(old);
    }
  });

  test("五问表的判法改成条号指针，表形指向新模板", () => {
    const text = read(refs.五问);
    for (const step of ["第 1 条", "第 2 条", "第 3 条", "第 4 条", "第 6 条"]) {
      expect(text, `五问表缺「判法见 ${step}」`).toContain(`判法见 \`SKILL.md\` ${step}`);
    }
    expect(text).toContain("references/逐需求表模板.md");
  });

  test("验收四件改成内核指针，根因清单不再复制四件", () => {
    const text = read(refs.根因);
    expect(text).toContain("验收四件");
    expect(text).toContain("skills/unit-kernel/SKILL.md");
    expect(text).toMatch(/不复制/u);
    expect(text, "反证登记位不能一起删").toContain("反证登记位");
  });

  test("第 8 条反例只留现象，判据指回正文", () => {
    const text = read(refs.正反例);
    const stepEight = section(text, "## 第 8 条 覆盖", "\n## 第 9 条");
    expect(stepEight).toContain("照第 8 条");
    expect(stepEight).toContain("判据见 `SKILL.md#breakdown-method` 第 8 条");
  });

  test("正文四处统一叫「八要素（八格）」，并补十格口径", () => {
    expect(skill.match(/八要素（八格）/gu)?.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(skill).toContain("合计十格");
  });

  test("问题陈述模板只剩格名、一份指针与五种失败形态名，判据不复制", () => {
    const text = read(refs.问题);
    expect(text).not.toContain("判法：");
    expect(text).toContain("decision-log-template-v2.md");
    expect(text).toContain("`SKILL.md` 第 1 条");
    expect(text).toContain("不算问题陈述");
    expect(text, "同一指针在三处重复").not.toContain("每格都要能回指一手载体");
    expect(text, "逐格判据正文仍在").not.toContain("意图翻译格不写实施方案");
    expect((text.match(/decision-log-template-v2\.md/gu) ?? []).length).toBeLessThanOrEqual(2);
  });

  test("前置编排第 4 段只加指针，不删原停句", () => {
    const orchestration = section(skill, "## 前置编排", "\n<a id=\"stop-conditions\">");
    expect(orchestration).toContain("第 9 条产出的方向审 ref");
    expect(orchestration).toContain("sha 不匹配即停");
    expect(orchestration).toContain("只在第 9 条②③④");
  });

  test("规模表那格仍含「八格」，不被顺手改名", () => {
    const scale = section(skill, "### 按规模的必做与简写", "\n### 三型拆法与子锚");
    expect(scale).toContain("八格");
  });

  test("第 6 条只留四件名并指回内核，不复制判据", () => {
    const six = section(skill, "### 第 6 条 问题消失验收", "\n### 第 7 条");
    expect(six).toContain("内核「验收四件」");
    expect(six).toMatch(/只留四件名[^。]*不复制判据/u);
  });
});
