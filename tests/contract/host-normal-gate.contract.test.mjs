// ORACLE-HOST-001 — P4 普通路线四个接点与 receipt（唯一断言位置）。
//
// 本文件只判结构事实与真实命令信号，不代替独立测试者的路线回放：
//   A. `flows/normal/SKILL.md` 第 5/6/7/9 步的停点、前置三件＋索引行、cwd 绑定、
//      拒绝记录、授权 display/confirm receipt 的固定格式；
//   B. 真实 CLI：合格夹具退出 0 且 `new-feature: applies=true gaps=0`；
//      缺「唯一合同」行退出 1 并点名 gap；只有 decision-log 时返回 0/partial，该 0 不算通过；
//      工作树根执行相对 `test -f` 必非零（证明文档必须绑定材料根 cwd）；
//   C. 展示后改 Phase 卡或 decision-log 任一字节，四行 sha 必变（确认前必须重跑）；
//   D. build-code 首写门：缺件非零、facts.jsonl 字节不变、无新游标；首写前后 porcelain 对得上写集。
//
// 证据形状样例：设 `P4_NORMAL_EVIDENCE_DIR` 时把形状样例写到该目录（默认不写仓库）。
// 真实 receipt/拒绝记录/首写 diff 由 p4-host-tester 按 AC-HOST-001 回放产生，本文件不自称原件。
//
// 反例（注入式）：只删第 6 步门段后本文件文档断言必须红；把 --material-root 指向
// 前缀相同的另一个目录后 receipt 校验必须红；缺前置输出、多一行 sha、行序错都必须红。
import { decisionPackages } from "../support/workflow-methods.mjs";
import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ORACLE = "ORACLE-HOST-001";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RUN_CHECKS = join(ROOT, "tools/cli/run-checks.mjs");
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const NORMAL = "workflows/make-decision/flows/normal/SKILL.md";
const EVIDENCE = process.env.P4_NORMAL_EVIDENCE_DIR ?? null;

const owned = [];
afterEach(() => { while (owned.length) owned.pop().dispose(); });
function trackedDir(prefix) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  owned.push({ dispose: () => rmSync(dir, { recursive: true, force: true }) });
  return dir;
}
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const dump = (name, value) => {
  if (EVIDENCE === null) return;
  mkdirSync(EVIDENCE, { recursive: true });
  writeFileSync(join(EVIDENCE, name), typeof value === "string" ? value : Buffer.from(value));
};
function section(text, title) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.startsWith("#") && line.includes(title));
  expect(start, `读不到节「${title}」`).toBeGreaterThanOrEqual(0);
  const rank = lines[start].match(/^#+/)[0].length;
  let end = start + 1;
  while (end < lines.length && !new RegExp(`^#{1,${rank}} `).test(lines[end])) end += 1;
  return lines.slice(start, end).join("\n");
}
const missing = (text, needles) => needles.filter((needle) => !text.includes(needle));
const shasum = (file) => execFileSync("shasum", ["-a", "256", file], { encoding: "utf8" }).trim();
const summarise = (run) => `exit=${run.exit} stdout=${JSON.stringify(run.stdout.trim().slice(0, 500))} stderr=${JSON.stringify(run.stderr.trim().slice(0, 800))}`;

// ── receipt 固定格式（与 flows/normal 第 6 步的模板逐项一致） ─────────────────
const RECEIPT_FIELDS = ["argv", "cwd", "exit=0", "material_sha256", "started_at"];
function buildReceipt({ argv, cwd, inputs, startedAt, preconditions = ["spec.md", "phases/index.md", "phases/P1-host-gate.md"] }) {
  return [
    `argv: ${argv}`,
    `cwd: ${cwd}`,
    "exit=0",
    ...preconditions.map((rel) => `test -f ${rel}: exit=0`),
    "material_sha256:",
    ...inputs.map((rel) => `${shasum(join(cwd, rel))}  ${rel}`),
    `started_at: ${startedAt}`,
  ].join("\n") + "\n";
}
function receiptProblems(text, { materialRoot, inputs = [], earlierThan = null } = {}) {
  const problems = [];
  for (const field of RECEIPT_FIELDS) if (!text.includes(field)) problems.push(`缺 ${field}`);
  const argv = /^argv:\s*(.+)$/m.exec(text)?.[1] ?? "";
  const argvRoot = /--material-root\s+(\S+)/.exec(argv)?.[1];
  if (argvRoot !== materialRoot) problems.push(`argv 的材料根不是 ${materialRoot}（实为 ${argvRoot ?? "无"}）`);
  const cwd = /^cwd:\s*(.+)$/m.exec(text)?.[1];
  if (cwd !== materialRoot) problems.push(`cwd 不是材料根 ${materialRoot}（实为 ${cwd ?? "无"}）`);
  if (!/^exit=0$/m.test(text)) problems.push("缺 exit=0");
  const preconditionLines = text.split("\n").filter((line) => /^test -f .+: exit=0$/.test(line));
  for (const rel of ["spec.md", "phases/index.md", "phases/P1-host-gate.md"]) {
    if (!preconditionLines.some((line) => line.includes(`test -f ${rel}: exit=0`))) problems.push(`缺前置输出 ${rel}`);
  }
  if (preconditionLines.length !== 3) problems.push(`前置输出不是三条（实为 ${preconditionLines.length}）`);
  const shaBlock = text.split("material_sha256:\n")[1]?.split("\nstarted_at:")[0] ?? "";
  const shaLines = shaBlock.split("\n").filter(Boolean);
  if (shaLines.length !== inputs.length) problems.push(`material_sha256 行数不是 ${inputs.length}（实为 ${shaLines.length}）`);
  inputs.forEach((rel, index) => {
    const line = shaLines[index] ?? "";
    const expected = `${shasum(join(materialRoot, rel))}  ${rel}`;
    if (line !== expected) problems.push(`第 ${index + 1} 行与当前 ${rel} 的 sha 不一致或顺序错`);
  });
  if (!/started_at:\s*\S+/.test(text)) problems.push("缺可解析 started_at");
  if (earlierThan) {
    const stamp = /started_at:\s*(\S+)/.exec(text)?.[1] ?? "";
    if (!(Date.parse(stamp) < Date.parse(earlierThan))) problems.push("started_at 不早于展示/派工时间（补录）");
  }
  return problems;
}

const DISPLAY_GATE = [
  "展示前材料门",
  "<工作树根>/tools/cli/run-checks.mjs --material-root",
  "--stage=make-decision",
  "MODULE_NOT_FOUND",
  "test -f spec.md",
  "test -f phases/index.md",
  "test -f <本包 Phase 卡>",
  "grep -F '<本包 Phase 卡相对路径>' phases/index.md",
  "new-feature: applies=true gaps=0",
  "facts.new_feature",
  "一律为本次声明的材料根",
  "host-gate-<P#>-display-rejected.output",
  "host-gate-<P#>-display.output",
  "该 0 不算通过",
];
const CONFIRM_GATE = [
  "确认前",
  "shasum -a 256 spec.md phases/index.md <本包 Phase 卡> decision-log.md",
  "host-gate-<P#>-confirm.output",
  "sha unchanged",
  "material_sha256",
  "重跑",
];
const HANDOFF = ["host-gate-<P#>-display.output", "host-gate-<P#>-confirm.output", "host_gate_ref", "首写前"];

const packages = decisionPackages();
if (!packages[0].split) describe(`${ORACLE} 普通流程停点与 receipt 规格`, () => {
  it("第 5 步写了「并入先于展示」：共享材料并入必须早于第 7 步展示", () => {
    const step5 = section(read(NORMAL), "5. `write-light-materials`");
    expect(missing(step5, ["并入先于展示"])).toEqual([]);
  });

  it("第 6 步展示前门：cwd 绑定、前置三件＋索引行、门命令、facts.new_feature、拒绝记录", () => {
    const step6 = section(read(NORMAL), "6. `detail-review`");
    expect(missing(step6, DISPLAY_GATE), "第 6 步展示前门缺件").toEqual([]);
    expect(step6, "门句必须写「不展示」").toContain("不展示");
    expect(step6, "门句不得新增审批门").toMatch(/不新增步骤|不新增审批门/);
  });

  it("第 7 步确认前比对四行 sha，并产出 confirm receipt（happy path 也有）", () => {
    const step7 = section(read(NORMAL), "7. `approve-solution`");
    expect(missing(step7, CONFIRM_GATE), "第 7 步确认前核对缺件").toEqual([]);
    expect(step7, "必须要求 confirm receipt 才取确认").toMatch(/没有 confirm receipt 不取确认/);
  });

  it("第 9 步交接附 display/confirm 两次授权 receipt 与首写前重核", () => {
    const step9 = section(read(NORMAL), "9. `reflect-and-handoff`");
    expect(missing(step9, HANDOFF), "第 9 步交接缺件").toEqual([]);
    expect(step9, "首写前必须指 build-code readiness").toMatch(/readiness/);
  });

  it("负控：只删第 6 步门段（保留节内其它文字）后文档断言必须红", () => {
    const normal = read(NORMAL);
    const start = normal.indexOf("**展示前材料门");
    expect(start).toBeGreaterThan(-1);
    const end = normal.indexOf("\n\n**", start + 1);
    const withoutGate = `${normal.slice(0, start)}${normal.slice(end + 2)}`;
    expect(withoutGate, "节内其它文字被误删").toContain("一次方案审");
    expect(missing(withoutGate, DISPLAY_GATE).length, "只删门段后断言仍是绿的").toBeGreaterThan(0);
    dump("negative-delete-gate-paragraph.output", `missing=${JSON.stringify(missing(withoutGate, DISPLAY_GATE))}\n`);
  });
});

// ── 材料夹具：四样模块块 + 新功能声明 + 可派发的结构 ─────────────────────────
const MODULE_ANCHOR = "specs/modules/capture-settlement.md";
const CARRIERS = [
  `- **业务规则**：\`${MODULE_ANCHOR}#业务规则\`；symbol: \`classifyCaptureOutput\``,
  `- **调用入口**：\`${MODULE_ANCHOR}#调用入口\`；symbol: \`verify --action=execute\`；执行时点：先取数、再判断；before(\`settleOutputReference\`)`,
  `- **执行步骤**：\`${MODULE_ANCHOR}#执行步骤\`；symbol: \`captureOutputSettlement\``,
  `- **唯一合同**：\`${MODULE_ANCHOR}#唯一合同\`；symbol: \`CAPTURE_SETTLEMENT_CONTRACT\``,
];
const SECTION_TEXT = ["### 新功能材料准备（模块四样）", "", "#### capture-settlement（P1）", "", ...CARRIERS, ""].join("\n");
const PHASE_REF = "phases/P1-host-gate.md";
const GATE_COMMAND = "node --test tests/owned.test.mjs";
const PROBE = "git rev-parse --show-toplevel";

function specText(sectionText = SECTION_TEXT) {
  return [
    "# Spec", "- **FR-001**：Visible owned result.", "- [ ] **AC-001 — visible result**",
    "  - **需求**：FR-001", "  - **通过条件**：visible result is returned.", "  - **失败条件**：result is lost.", "",
    "## 实现设计（全局权威）", "### Code Anchors", "`README.md` owns visible output.",
    "### Interfaces and Failure Semantics", "Return visible output and preserve failure.",
    "### Requirement-to-Task Trace", "| source | FR | AC | task | oracle |", "| --- | --- | --- | --- | --- |",
    `| R-001 | FR-001 | AC-001 | P1/T001 | ${ORACLE} |`, "### Global Verification Strategy",
    `\`${GATE_COMMAND}\``, "", sectionText,
  ].join("\n");
}
function phaseDoc() {
  return [
    "# Phase P1 — host gate", "- **Global spec**：`spec.md`", "- **Write set**：`README.md`",
    "- **Dependency**：none", "- **Consumer**：build-code", "## L0 — Outcome", "### 开工就绪表",
    "| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |", "| --- | --- | --- | --- | --- |",
    `| \`${PROBE}\` | 0 | quality/tests/p4-readiness.output | 机器 | 计划负责人 |`,
    `- **gate_cmd**：\`${GATE_COMMAND}\``, "- **expected_exit**：RED nonzero; GREEN 0",
    `- **oracle**：${ORACLE}`, "- **evidence_path**：planned: quality/tests/p4-readiness.output",
    "- **STOP**：preserve actual failure", "- **Done**：real target result", "## L1 — Contract",
    "### T001 — deliver owned result",
    "This card delivers the owned visible result and keeps the lost-output failure replayable.",
    "- **Source / FR / AC**：R-001 / FR-001 / AC-001",
    "- **Files / symbols**：`README.md` symbol: N/A — fixture source text", "- **Action**：return the owned result",
    "- **Inputs**：owned input and a negative case", "- **Outputs / failure**：visible output or explicit failure",
    "- **Boundary / DO NOT TOUCH**：no external repository changes", "- **Dependency**：none",
    "- **Test tier / skill**：feature / backend-testing", "- **Scenario / fixture or service**：owned local result",
    `- **RED/GREEN gate_cmd**：\`${GATE_COMMAND}\``, "- **expected_exit**：RED target nonzero; GREEN 0",
    `- **RED target failure**：${ORACLE} assertion fails when the four carriers are missing`,
    `- **GREEN oracle**：${ORACLE} visible output assertion`, "- **Evidence**：quality/tests/p4-readiness.output",
    "- **STOP / recovery**：preserve failure and continue safe repair", "- **Coverage limit**：no external provider quality",
    "- **Done**：real result and evidence", "## L2 — Removable reference", "Owned fixture, not a workflow permit.", "",
  ].join("\n");
}
const INDEX_TEXT = [
  "# Phase index", "", "## Execution Index", "",
  "| phase | authority ref | semantic anchor | write set | dependency | consumer |",
  "| --- | --- | --- | --- | --- | --- |",
  `| \`P1\` | \`${PHASE_REF}\` | \`phase-p1\` | \`README.md\` | \`none\` | build-code |`, "",
].join("\n");
const DECISION_LOG = "# 决策日志\n\n- **新功能适用性**：适用（复杂新功能材料准备）\n";

function writeMaterial({ sectionText = SECTION_TEXT, withSpec = true, withIndex = true, withPhase = true, withIndexRow = true } = {}) {
  const dir = trackedDir("p4-normal-material-");
  writeFileSync(join(dir, "decision-log.md"), DECISION_LOG);
  if (withSpec) writeFileSync(join(dir, "spec.md"), specText(sectionText));
  if (withIndex || withIndexRow || withPhase) mkdirSync(join(dir, "phases"), { recursive: true });
  if (withIndex) writeFileSync(join(dir, "phases/index.md"), withIndexRow ? INDEX_TEXT : INDEX_TEXT.split("\n").filter((line) => !line.includes(PHASE_REF)).join("\n"));
  if (withPhase) writeFileSync(join(dir, PHASE_REF), phaseDoc());
  return dir;
}
function runChecks(materialRoot, extra = ["--stage=make-decision"]) {
  const argv = [RUN_CHECKS, "--material-root", materialRoot, ...extra];
  const result = spawnSync(process.execPath, argv, { cwd: ROOT, env: process.env, encoding: "utf8", timeout: 60_000 });
  return { command: [process.execPath, ...argv].join(" "), cwd: ROOT, exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}
const testFOk = (dir, rel) => spawnSync("test", ["-f", rel], { cwd: dir }).status === 0;
const indexRowOk = (dir) => spawnSync("grep", ["-F", PHASE_REF, "phases/index.md"], { cwd: dir }).status === 0;
const gateStands = (dir, run) => testFOk(dir, "spec.md") && testFOk(dir, "phases/index.md") && testFOk(dir, PHASE_REF)
  && indexRowOk(dir) && run.exit === 0 && !/阶段完成未判/.test(`${run.stdout}${run.stderr}`);

describe(`${ORACLE} 展示前门真实退出码与前置`, () => {
  it("合格夹具：退出 0、errors=0、facts.new_feature gaps=0；可写授权 receipt", () => {
    const dir = writeMaterial();
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `合格材料必须退出 0；实际 ${summarise(run)}`).toBe(0);
    expect(output).toMatch(/errors=0/);
    expect(output, "新功能判定必须在场且 gaps=0").toMatch(/new-feature: applies=true gaps=0/);
    expect(gateStands(dir, run), "四条前置＋门必须同时成立").toBe(true);
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const receipt = buildReceipt({ argv: run.command, cwd: dir, inputs, startedAt: new Date().toISOString() });
    expect(receiptProblems(receipt, { materialRoot: dir, inputs }), "授权 receipt 固定格式不合格").toEqual([]);
    dump("precondition-pass.output", `${run.command}\nexit=${run.exit}\n${output}`);
    dump("receipt-display.ref.md", `# dev 形状样例，不是真实回执；真实原件由 p4-host-tester 回放产生\n\n${receipt}`);
  });

  it("缺「唯一合同」行：退出 1 并点名 gap 与模块块，授权 receipt 不得产生", () => {
    const dir = writeMaterial({ sectionText: SECTION_TEXT.split("\n").filter((line) => !line.startsWith("- **唯一合同**")).join("\n") });
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `缺件材料必须非零；实际 ${summarise(run)}`).not.toBe(0);
    expect(output, "拒绝原因必须点名四样缺件").toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
    expect(output, "拒绝原因必须点名模块块与 Phase").toMatch(/capture-settlement（P1）/);
    expect(output, "有 gap 时不得打印 gaps=0").not.toMatch(/applies=true gaps=0/);
    const evidence = trackedDir("p4-normal-evidence-");
    writeFileSync(join(evidence, "host-gate-P4-display-rejected.output"), `${run.command}\nexit=${run.exit}\n${output}\n`);
    expect(existsSync(join(evidence, "host-gate-P4-display.output")), "拒绝时不得落授权 receipt").toBe(false);
    expect(existsSync(join(evidence, "host-gate-P4-display-rejected.output")), "拒绝记录必须存在").toBe(true);
    dump("host-gate-P4-display-rejected.output", `${run.command}\nexit=${run.exit}\n${output}`);
  });

  it("门跑在并入之前（只有 decision-log）：退出 0 但是 partial，该 0 不算通过", () => {
    const dir = writeMaterial({ withSpec: false, withIndex: false, withPhase: false });
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `只有 decision-log 时 CLI 走 partial 绿路径；实际 ${summarise(run)}`).toBe(0);
    expect(output, "必须自述未要求 spec/phases、阶段完成未判").toMatch(/未要求 spec\.md\/phases|阶段完成未判/);
    expect(gateStands(dir, run), "前置缺失时不得把 partial 的 0 当通过").toBe(false);
    dump("precondition-partial.output", `${run.command}\nexit=${run.exit}\n${output}`);
  });

  it("文档命令在材料根外执行必停：工作树根 `test -f spec.md` 非零", () => {
    const fromRoot = spawnSync("test", ["-f", "spec.md"], { cwd: ROOT }).status;
    expect(fromRoot, "工作树根竟然有 spec.md，无法证明 cwd 绑定必要").not.toBe(0);
    const dir = writeMaterial();
    expect(spawnSync("test", ["-f", "spec.md"], { cwd: dir }).status, "材料根内三条前置必须可成立").toBe(0);
  });

  it("卡在但索引行不在：门命令仍可能 0，前置索引检查必须拦下", () => {
    const dir = writeMaterial({ withIndexRow: false });
    const run = runChecks(dir);
    const stands = gateStands(dir, run);
    expect(indexRowOk(dir), "索引行缺失时 grep 必须非零").toBe(false);
    expect(stands, "索引行缺失时门不得成立").toBe(false);
    dump("precondition-index-row-missing.output", `${run.command}\nexit=${run.exit}\n${run.stdout}${run.stderr}\nindex_row_ok=${indexRowOk(dir)}\n`);
  });
});

describe(`${ORACLE} 展示后改一字节：确认前 sha 必须变`, () => {
  it("改 Phase 卡或 decision-log 任一字节，四行 sha 与 receipt 不一致", () => {
    const dir = writeMaterial();
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const before = buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${dir} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date(Date.now() - 60_000).toISOString() });
    expect(receiptProblems(before, { materialRoot: dir, inputs }), "改前 receipt 必须自洽").toEqual([]);

    writeFileSync(join(dir, PHASE_REF), `${readFileSync(join(dir, PHASE_REF), "utf8")} `);
    expect(receiptProblems(before, { materialRoot: dir, inputs }), "改 Phase 卡后确认前必须不一致").not.toEqual([]);

    writeFileSync(join(dir, "decision-log.md"), `${readFileSync(join(dir, "decision-log.md"), "utf8")} `);
    expect(receiptProblems(before, { materialRoot: dir, inputs }), "只改 decision-log 后确认前必须不一致").not.toEqual([]);
    dump("receipt-confirm.ref.md", [
      "# 确认前四行 sha 比对（dev 形状样例，不是真实回执）",
      `phase-card/decision-log changed problems=${JSON.stringify(receiptProblems(before, { materialRoot: dir, inputs }))}`,
      "结论：任一字节变化 → 先重跑同一门命令、落新的授权 receipt，再取确认",
      "",
    ].join("\n"));
  });

  it("receipt 固定格式负例：前缀相同目录、缺前置输出、多一行 sha、行序错都必须红", () => {
    const dir = writeMaterial();
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const good = buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${dir} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date().toISOString() });
    expect(receiptProblems(good, { materialRoot: dir, inputs })).toEqual([]);

    const samePrefix = `${dir}-other`;
    expect(receiptProblems(good.replace(`--material-root ${dir}`, `--material-root ${samePrefix}`), { materialRoot: dir, inputs }),
      "前缀相同的错目录必须红").toContain(`argv 的材料根不是 ${dir}（实为 ${samePrefix}）`);
    expect(receiptProblems(good.replace("test -f spec.md: exit=0\n", ""), { materialRoot: dir, inputs }), "缺前置输出必须红").not.toEqual([]);
    const extraSha = good.replace("started_at:", `${shasum(join(dir, "decision-log.md"))}  extra.md\nstarted_at:`);
    expect(receiptProblems(extraSha, { materialRoot: dir, inputs }), "多一行 sha 必须红").not.toEqual([]);
    const reordered = good.split("\n");
    const firstSha = reordered.findIndex((line) => line.includes("  spec.md"));
    [reordered[firstSha], reordered[firstSha + 1]] = [reordered[firstSha + 1], reordered[firstSha]];
    expect(receiptProblems(reordered.join("\n"), { materialRoot: dir, inputs }), "行序错必须红").not.toEqual([]);
    dump("negative-receipt-shape.output", [
      `prefix_root=${JSON.stringify(receiptProblems(good.replace(`--material-root ${dir}`, `--material-root ${samePrefix}`), { materialRoot: dir, inputs }))}`,
      `missing_precondition=${JSON.stringify(receiptProblems(good.replace("test -f spec.md: exit=0\n", ""), { materialRoot: dir, inputs }))}`,
      `extra_sha=${JSON.stringify(receiptProblems(extraSha, { materialRoot: dir, inputs }))}`,
      `reordered=${JSON.stringify(receiptProblems(reordered.join("\n"), { materialRoot: dir, inputs }))}`,
      "",
    ].join("\n"));
  });
});

// ── build-code 首写门：临时任务根 + 真实入口 ────────────────────────────────
const FIXTURE_MODULE_DOC = [
  "# 捕获输出复用（capture-settlement）模块文档", "", "### 业务规则 → domain 符号", "",
  "- `classifyCaptureOutput`：复用判定的唯一分类器。", "", "### 调用入口 → 真实入口", "",
  "- 入口命令：`verify --action=execute`。", "", "### 执行步骤 → 用例", "",
  "- 用例 `captureOutputSettlement`：取数 → 判断 → 写回（`settleOutputReference` 写回执）。", "",
  "### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT", "", "- 正本符号 `CAPTURE_SETTLEMENT_CONTRACT`。", "",
].join("\n");
const cleanEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
};
const git = (cwd, ...argv) => execFileSync("git", argv, { cwd, env: cleanEnv(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

function entryFixture({ normal = false, feature = true } = {}) {
  const root = trackedDir("p4-normal-entry-");
  const repo = join(root, "repo"), worktree = join(root, "worktree"), storage = join(root, "storage"), home = join(root, "home");
  const taskId = "p4-normal-owned";
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", taskId), hooks = join(root, "hooks");
  for (const dir of [repo, home, taskDir, hooks]) mkdirSync(dir, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P4 oracle"], ["user.email", "oracle@example.invalid"], ["commit.gpgsign", "false"], ["core.hooksPath", hooks]]) git(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "owned baseline");
  git(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, worktree, "main");
  const materialRoot = join(worktree, "specs", taskId), phaseDir = join(materialRoot, "phases");
  mkdirSync(phaseDir, { recursive: true });
  mkdirSync(join(worktree, "specs", "modules"), { recursive: true });
  writeFileSync(join(worktree, "specs", "modules", "capture-settlement.md"), FIXTURE_MODULE_DOC);
  const choice = "quality/evidence/choice.md";
  if (normal) {
    mkdirSync(join(taskDir, "quality/evidence"), { recursive: true });
    mkdirSync(join(taskDir, "quality/tests"), { recursive: true });
    writeFileSync(join(taskDir, choice), "受控夹具，选择普通。\n");
  }
  const route = normal ? `\n## 级别与路线\n- 用户选择：普通\n- 原 ref：${choice}\n` : "";
  writeFileSync(join(materialRoot, "decision-log.md"), (feature ? DECISION_LOG : "# 决策日志\n") + route);
  writeFileSync(join(materialRoot, "spec.md"), specText(feature ? SECTION_TEXT : ""));
  writeFileSync(join(materialRoot, "phases/index.md"), INDEX_TEXT);
  writeFileSync(join(materialRoot, PHASE_REF), phaseDoc());
  git(worktree, "add", "specs");
  git(worktree, "commit", "-qm", "owned materials");
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: worktree,
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  const env = { ...cleanEnv(), WORKFLOWHUB_TASK_DIR: storage, HOME: home, XDG_CONFIG_HOME: join(home, ".config") };
  const runEntry = () => {
    const inputPath = join(root, `entry-input-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    writeFileSync(inputPath, JSON.stringify({ phase_progress: { phase_id: "P1", task_id: "T001" } }));
    const argv = [CLI, "run", "--action=execute", "--stage=build-code", "--project=workflowhub",
      `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${inputPath}`];
    const result = spawnSync(process.execPath, argv, { cwd: worktree, env, encoding: "utf8", timeout: 60_000 });
    return { command: [process.execPath, ...argv].join(" "), cwd: worktree, exit: result.status, signal: result.signal ?? null, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
  };
  return {
    worktree, taskDir, materialRoot, runEntry,
    factsBytes: () => readFileSync(join(taskDir, "facts.jsonl")),
    cursorCount: () => readFileSync(join(taskDir, "facts.jsonl"), "utf8").split("\n").filter(Boolean)
      .filter((line) => JSON.parse(line)?.phase_progress !== undefined).length,
  };
}

describe(`${ORACLE} 首写前 build-code readiness 程序门`, () => {
  it("普通新功能只消费当前 Phase 的同版展示与确认，缺件或版本漂移不写游标", () => {
    const fixture = entryFixture({ normal: true });
    const { materialRoot, taskDir } = fixture;
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const receipt = (point, argv) => writeFileSync(join(taskDir, "quality/tests", `host-gate-P1-${point}.output`),
      buildReceipt({ argv, cwd: materialRoot, inputs, startedAt: new Date().toISOString() }));
    const original = fixture.factsBytes();
    const refused = (reason) => {
      const result = fixture.runEntry();
      expect(result.exit).not.toBe(0);
      expect(result.stderr).toMatch(reason);
      expect(fixture.factsBytes()).toEqual(original);
    };
    refused(/HOST-GATE-RECEIPT-INVALID.*display/);
    receipt("display", `node ${RUN_CHECKS} --material-root ${materialRoot} --stage=make-decision`);
    refused(/HOST-GATE-RECEIPT-INVALID.*confirm/);
    receipt("confirm", `shasum -a 256 ${inputs.join(" ")}`);
    const log = join(materialRoot, "decision-log.md"), before = readFileSync(log);
    writeFileSync(log, before.toString() + "\n变更\n");
    refused(/HOST-GATE-RECEIPT-INVALID.*decision-log.md/);
    writeFileSync(log, before);
    const result = fixture.runEntry();
    expect(result.exit, summarise(result)).toBe(0);
    expect(fixture.cursorCount()).toBe(1);
  });

  it("普通旧改沿原 readiness 开工，无需新功能展示回执", () => {
    const result = entryFixture({ normal: true, feature: false }).runEntry();
    expect(result.exit, summarise(result)).toBe(0);
  });

  it("首写门失败：非零、facts.jsonl 字节不变、无新游标；首写前后 porcelain 对得上写集", () => {
    const fixture = entryFixture();
    const first = fixture.runEntry();
    expect(first.exit, `合格材料必须可开工；实际 ${summarise(first)}`).toBe(0);
    const beforeFacts = fixture.factsBytes();
    const beforeCursor = fixture.cursorCount();
    expect(beforeCursor, "首次通过必须写 P1 游标").toBeGreaterThan(0);
    dump("facts-before.jsonl", beforeFacts);

    writeFileSync(join(fixture.materialRoot, "spec.md"), specText(SECTION_TEXT.split("\n").filter((line) => !line.startsWith("- **唯一合同**")).join("\n")));
    git(fixture.worktree, "add", "specs");
    git(fixture.worktree, "commit", "-qm", "owned bad material");
    const bad = fixture.runEntry();
    const afterFacts = fixture.factsBytes();
    expect(bad.exit, `缺四样的材料必须非零；实际 ${summarise(bad)}`).not.toBe(0);
    expect(bad.stderr, "拒绝理由必须点名缺件").toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
    expect(afterFacts.equals(beforeFacts), "首写门失败不得改写 facts.jsonl").toBe(true);
    expect(fixture.cursorCount(), "首写门失败不得新增游标").toBe(beforeCursor);
    dump("facts-after.jsonl", afterFacts);
    dump("negative-readiness.output", `${bad.command}\nexit=${bad.exit}\n${bad.stdout}${bad.stderr}`);

    const writeSet = ["README.md"];
    const porcelain = () => execFileSync("git", ["status", "--porcelain=v1"], { cwd: fixture.worktree, encoding: "utf8" });
    const statusPaths = (text) => text.split("\n").filter(Boolean).map((line) => line.slice(3).replace(/^"|"$/g, ""));
    const outside = (paths) => paths.filter((path) => !writeSet.some((entry) => path === entry || path.startsWith(`${entry}/`)));
    expect(statusPaths(porcelain()), "首写前不得有写集新增").toEqual([]);
    dump("porcelain-before.txt", porcelain());
    writeFileSync(join(fixture.worktree, "README.md"), "owned changed\n");
    dump("porcelain-after.txt", porcelain());
    expect(outside(statusPaths(porcelain())), "首写后新增必须都在写集内").toEqual([]);
    writeFileSync(join(fixture.worktree, "outside.txt"), "out of scope\n");
    expect(outside(statusPaths(porcelain())).length, "写集外新增必须被发现").toBeGreaterThan(0);
  });
});

for (const pkg of packages.filter(pkg => pkg.split)) describe(`${ORACLE} ${pkg.dir} 普通交接`, () => {
  it("按实际步骤先并入、再展示、再确认，最后带同版交接", () => {
    const write = pkg.step("normal",5), review = pkg.step("normal",6);
    const confirm = pkg.step("normal",7), handoff = pkg.step("normal",9);
    expect(write).toMatch(/并入.*spec.*phases\/index/);
    expect(review).toMatch(/不展示.*不取确认/);
    const display = pkg.materials(review, "display");
    for (const signal of ["test -f spec.md", "test -f phases/index.md", "test -f phases/", "grep -F",
      "run-checks.mjs --material-root", "--stage=make-decision", "材料根", "partial", "facts.new_feature",
      "new-feature: applies=true gaps=0", "host-gate-<P#>-display-rejected.output", "host-gate-<P#>-display.output",
      "shasum -a 256 spec.md phases/index.md phases/<本卡> decision-log.md"]) expect(display).toContain(signal);
    const compare = pkg.materials(confirm, "confirm");
    for (const signal of ["重跑","sha unchanged","material_sha256","host-gate-<P#>-confirm.output","不取确认"]) expect(compare).toContain(signal);
    for (const signal of ["host_gate_ref","display","confirm","首写","build-code","phase_progress"]) expect(handoff).toContain(signal);
    expect(() => pkg.materials(review.replace("materials.md#display","materials.md#confirm"), "display")).toThrow();
    expect(() => pkg.materials(confirm.replace("materials.md#confirm","materials.md#display"), "confirm")).toThrow();
  });
});
