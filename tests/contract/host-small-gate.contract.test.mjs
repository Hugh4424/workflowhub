// ORACLE-HOST-002 — P4 小改动路线三接点与 run-phase 首写门（唯一断言位置）。
//
// 本文件只判结构事实与真实命令信号，不代替独立测试者的路线回放：
//   A. `flows/small/SKILL.md` 第 5 步：交卡前门（cwd 绑定、前置三件＋索引行、
//      facts.new_feature、拒绝记录）、确认前 sha、brief 的 display+confirm receipt、首写前后 diff；
//   B. `skills/spec-maker/SKILL.md` 第 8 步「自检不是门」与第 10 步「卡与索引行同批交」；
//   C. `skills/run-phase/SKILL.md` 开工重核四件、第 3 步首写前后 diff 与首写前的程序门；
//   D. 真实 CLI：合格夹具退出 0 且 gaps=0；缺「调用入口」行退出 1 并落拒绝记录；
//      只有 decision-log 时 partial 的 0 不算通过；索引行不在时门不成立；
//   E. 回执规则的单元测试：删 receipt、exit=1、材料根不符（含前缀相同）、派工后改输入都停；
//      真实 run-phase 停点由 p4-host-tester 回放，本文件不自称停点原件。
//   F. 真实 CLI 首写门：小改动复用的 `run --action=execute` 在写游标前校验
//      display/confirm 两份 receipt（存在、exit=0、argv 材料根逐字、四行 sha 与当前材料一致）；
//      任一不符非零、facts.jsonl 字节不变、无新游标；补齐后游标 0→1。
//   G. `git status --porcelain=v1 -uall` 首写前后对得上写集（含未跟踪与已暂存改动）。
//
// 证据形状样例：设 `P4_SMALL_EVIDENCE_DIR` 时写形状样例（默认不写仓库）。
import { decisionPackages } from "../support/workflow-methods.mjs";
import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ORACLE = "ORACLE-HOST-002";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RUN_CHECKS = join(ROOT, "tools/cli/run-checks.mjs");
const SMALL = "workflows/make-decision/flows/small/SKILL.md";
const SPEC_MAKER = "skills/spec-maker/SKILL.md";
const RUN_PHASE = "skills/run-phase/SKILL.md";
const EVIDENCE = process.env.P4_SMALL_EVIDENCE_DIR ?? null;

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

const SMALL_DISPLAY = [
  "交卡前的材料门",
  "<工作树根>/tools/cli/run-checks.mjs --material-root",
  "--stage=make-decision",
  "MODULE_NOT_FOUND",
  "test -f spec.md",
  "test -f phases/index.md",
  "test -f <本张 Phase 卡>",
  "grep -F '<本张 Phase 卡相对路径>' phases/index.md",
  "new-feature: applies=true gaps=0",
  "一律为本次声明的材料根",
  "host-gate-<P#>-display-rejected.output",
  "host-gate-<P#>-display.output",
  "该 0 不算通过",
  "不交卡",
  "确认前",
  "host-gate-<P#>-confirm.output",
  "shasum -a 256",
];
const SMALL_BRIEF = ["host_gate_ref", "display", "confirm", "exit=0", "material_sha256", "不派工"];
const SMALL_GATE = [
  "run --action=execute",
  "host-gate-<P#>-display.output",
  "host-gate-<P#>-confirm.output",
  "exit=0",
  "material_sha256",
  "phase_progress",
  "不写业务文件",
  "不推进",
  "首写门",
];
const SMALL_DIFF = ["git status --porcelain=v1 -uall", "首写前", "首写后", "声明写集"];

const packages = decisionPackages();
if (!packages[0].split) describe(`${ORACLE} 小改动流程停点与 brief`, () => {
  it("第 5 步「怎么流水」：交卡前门、确认前 sha、拒绝记录、display/confirm receipt", () => {
    const step5 = section(read(SMALL), "5. `per-phase-pipeline`");
    expect(missing(step5, SMALL_DISPLAY), "第 5 步交卡前门缺件").toEqual([]);
    expect(step5, "未过门不得派工").toMatch(/不展示|不派工/);
  });

  it("派工 brief 必带 `host_gate_ref`（display+confirm、exit=0、四行 sha），缺它不派工", () => {
    const step5 = section(read(SMALL), "5. `per-phase-pipeline`");
    expect(missing(step5, SMALL_BRIEF), "brief 必交件缺件").toEqual([]);
    expect(step5, "brief 必须点名两份回执").toMatch(/display 与 confirm/);
  });

  it("首写门在首写前复用 `run --action=execute`，首写前后 `-uall` diff 对得上声明写集", () => {
    const step5 = section(read(SMALL), "5. `per-phase-pipeline`");
    expect(missing(step5, SMALL_GATE), "首写门缺件").toEqual([]);
    expect(missing(step5, SMALL_DIFF), "首写 diff 缺件").toEqual([]);
    expect(step5, "不得把流程停点写成程序强制").toMatch(/流程停点|不把流程|程序强制/);
    expect(step5, "首写门必须写明复用既有入口").toMatch(/复用|既有首写门|同一 gate/i);
  });

  it("spec-maker 第 8 步正名「自检不是门」、第 10 步「卡与索引行同批交」", () => {
    const eights = section(read(SPEC_MAKER), "8. 机械自检");
    const ten = section(read(SPEC_MAKER), "10. 索引行与交卡");
    expect(eights, "第 8 步没写自检不是门").toContain("自检不是门");
    expect(ten, "第 10 步没写卡与索引行同批交").toContain("卡与索引行同批交");
  });

  it("负控：只删第 5 步交卡门段（保留节内其它文字）后文档断言必须红", () => {
    const small = read(SMALL);
    const start = small.indexOf("**交卡前的材料门");
    expect(start).toBeGreaterThan(-1);
    const end = small.indexOf("\n\n**", start + 1);
    const stripped = `${small.slice(0, start)}${small.slice(end + 2)}`;
    expect(stripped, "节内其它文字被误删").toContain("先定稿规格增量");
    expect(missing(stripped, SMALL_DISPLAY).length, "只删门段后断言仍是绿的").toBeGreaterThan(0);
    dump("negative-delete-gate-paragraph.output", `missing=${JSON.stringify(missing(stripped, SMALL_DISPLAY))}\n`);
  });
});

describe(`${ORACLE} run-phase 开工重核四件与首写 diff`, () => {
  it("「边界」段有 receipt 重核：路径、exit=0、材料根逐字、sha 四行；不符不进第 2 步", () => {
    const boundary = section(read(RUN_PHASE), "边界");
    expect(missing(boundary, ["host_gate_ref", "--material-root", "shasum -a 256", "不进入第 2 步", "incomplete"]),
      "run-phase 边界段缺四件拒认句").toEqual([]);
    expect(boundary, "重算必须在 brief 声明的材料根下").toMatch(/材料根下|brief 声明的材料根/);
    expect(boundary, "材料根必须逐字相等").toContain("逐字相等");
  });

  it("「拿到 Phase 卡」分支行指到同一重核（开工第 1 步）", () => {
    const row = read(RUN_PHASE).split("\n").find((line) => line.includes("拿到 Phase 卡，要开工第一个任务"));
    expect(row, "读不到「拿到 Phase 卡」分支行").toBeTruthy();
    // 2026-12-14 转正后：分支行只指到开工第 1 步（#边界），四件重核正文在「边界」节里。
    // 分支仍须落到同一重核，故先断指针，再断所指节里有 host_gate_ref。
    expect(row, "分支行没指到开工第 1 步（#边界）").toMatch(/#边界|第 1 步/);
    expect(section(read(RUN_PHASE), "边界"), "分支行指向的边界段没写先核 host_gate_ref").toContain("host_gate_ref");
  });

  it("第 3 步首写门：先跑 `run --action=execute` 校验 receipt，再以 `-uall` 做首写前后 diff", () => {
    const step3 = section(read(RUN_PHASE), "第 3 步：最小实现");
    expect(missing(step3, [
      "run --action=execute", "host-gate-<P#>-display.output", "host-gate-<P#>-confirm.output",
      "exit=0", "material_sha256", "不写业务文件", "不推进", "phase_progress",
      "git status --porcelain=v1 -uall", "首写前", "首写后", "写集",
    ]), "第 3 步首写门或首写 diff 缺件").toEqual([]);
  });
});

// ── 材料夹具 ────────────────────────────────────────────────────────────────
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
  const dir = trackedDir("p4-small-material-");
  writeFileSync(join(dir, "decision-log.md"), DECISION_LOG);
  if (withSpec) writeFileSync(join(dir, "spec.md"), specText(sectionText));
  if (withIndex || withIndexRow || withPhase) mkdirSync(join(dir, "phases"), { recursive: true });
  if (withIndex) writeFileSync(join(dir, "phases/index.md"), withIndexRow ? INDEX_TEXT : INDEX_TEXT.split("\n").filter((line) => !line.includes(PHASE_REF)).join("\n"));
  if (withPhase) writeFileSync(join(dir, PHASE_REF), phaseDoc());
  return dir;
}
function runChecks(materialRoot) {
  const argv = [RUN_CHECKS, "--material-root", materialRoot, "--stage=make-decision"];
  const result = spawnSync(process.execPath, argv, { cwd: ROOT, env: process.env, encoding: "utf8", timeout: 60_000 });
  return { command: [process.execPath, ...argv].join(" "), cwd: ROOT, exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}
const testFOk = (dir, rel) => spawnSync("test", ["-f", rel], { cwd: dir }).status === 0;
const indexRowOk = (dir) => spawnSync("grep", ["-F", PHASE_REF, "phases/index.md"], { cwd: dir }).status === 0;
const gateStands = (dir, run) => testFOk(dir, "spec.md") && testFOk(dir, "phases/index.md") && testFOk(dir, PHASE_REF)
  && indexRowOk(dir) && run.exit === 0 && !/阶段完成未判/.test(`${run.stdout}${run.stderr}`);

// ── 回执固定格式（与 flows/small 第 5 步一致；真实停点由 tester 回放） ─────────
const RECEIPT_FIELDS = ["argv", "cwd", "exit=0", "material_sha256", "started_at"];
function buildReceipt({ argv, cwd, inputs, startedAt, preconditions = ["spec.md", "phases/index.md", PHASE_REF] }) {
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
function recheckReceipt(receiptText, { materialRoot, inputs }) {
  const problems = [];
  if (receiptText === null) return ["receipt 不存在"];
  for (const field of RECEIPT_FIELDS) if (!receiptText.includes(field)) problems.push(`缺 ${field}`);
  if (!/^exit=0$/m.test(receiptText)) problems.push("缺独立 exit=0 行（exit=1 或前置行不算）");
  const argv = /^argv:\s*(.+)$/m.exec(receiptText)?.[1] ?? "";
  const argvRoot = /--material-root\s+(\S+)/.exec(argv)?.[1];
  if (argvRoot !== materialRoot) problems.push("argv 的材料根与声明不等");
  const cwd = /^cwd:\s*(.+)$/m.exec(receiptText)?.[1];
  if (cwd !== materialRoot) problems.push("cwd 不是材料根");
  const preconditionLines = receiptText.split("\n").filter((line) => /^test -f .+: exit=0$/.test(line));
  if (preconditionLines.length !== 3) problems.push("前置输出不是三条");
  const shaBlock = receiptText.split("material_sha256:\n")[1]?.split("\nstarted_at:")[0] ?? "";
  const shaLines = shaBlock.split("\n").filter(Boolean);
  if (shaLines.length !== inputs.length) problems.push("sha 行数不对");
  inputs.forEach((rel, index) => {
    if (shaLines[index] !== `${shasum(join(materialRoot, rel))}  ${rel}`) problems.push(`sha 与当前输入不一致 (${rel})`);
  });
  return problems;
}
const runPhaseStarts = (problems) => problems.length === 0;

describe(`${ORACLE} 展示前真实门与 run-phase 回执规则`, () => {
  it("合格夹具 MR2：退出 0、errors=0、gaps=0；receipt 五件+前置三条+四行 sha 齐", () => {
    const dir = writeMaterial();
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `合格材料必须退出 0；实际 ${summarise(run)}`).toBe(0);
    expect(output).toMatch(/errors=0/);
    expect(output, "新功能判定必须在场且 gaps=0").toMatch(/new-feature: applies=true gaps=0/);
    expect(gateStands(dir, run), "四条前置＋门必须同时成立").toBe(true);
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const receipt = buildReceipt({ argv: run.command, cwd: dir, inputs, startedAt: new Date().toISOString() });
    expect(recheckReceipt(receipt, { materialRoot: dir, inputs }), "授权 receipt 不合格").toEqual([]);
    dump("precondition-pass.output", `${run.command}\nexit=${run.exit}\n${output}`);
    dump("receipt-dispatch.ref.md", `# dev 形状样例，不是真实回执；真实原件由 p4-host-tester 回放产生\n\n${receipt}`);
  });

  it("缺「调用入口」行：退出 1 并点名 gap 与模块块；落拒绝记录、不落授权 receipt", () => {
    const dir = writeMaterial({ sectionText: SECTION_TEXT.split("\n").filter((line) => !line.startsWith("- **调用入口**")).join("\n") });
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `缺件材料必须非零；实际 ${summarise(run)}`).not.toBe(0);
    expect(output).toMatch(/NEW-FEATURE-/);
    expect(output).toMatch(/capture-settlement（P1）/);
    expect(output, "有 gap 时不得打印 gaps=0").not.toMatch(/applies=true gaps=0/);
    const evidence = trackedDir("p4-small-evidence-");
    writeFileSync(join(evidence, "host-gate-P4-display-rejected.output"), `${run.command}\nexit=${run.exit}\n${output}\n`);
    expect(existsSync(join(evidence, "host-gate-P4-display-rejected.output")), "拒绝记录必须存在").toBe(true);
    expect(readFileSync(join(evidence, "host-gate-P4-display-rejected.output"), "utf8")).toMatch(/exit=1/);
    expect(existsSync(join(evidence, "host-gate-P4-display.output")), "拒绝时不得落授权 receipt").toBe(false);
    dump("host-gate-P4-display-rejected.output", `${run.command}\nexit=${run.exit}\n${output}`);
  });

  it("门跑在并入之前（只有 decision-log）：partial 的 0 不算通过", () => {
    const dir = writeMaterial({ withSpec: false, withIndex: false, withPhase: false });
    const run = runChecks(dir);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `只有 decision-log 时走 partial 绿路径；实际 ${summarise(run)}`).toBe(0);
    expect(output).toMatch(/未要求 spec\.md\/phases|阶段完成未判/);
    expect(gateStands(dir, run), "前置缺失时不得把 partial 的 0 当通过").toBe(false);
    dump("precondition-partial.output", `${run.command}\nexit=${run.exit}\n${output}`);
  });

  it("索引行不在：门命令可能 0，但前置索引检查必须拦下", () => {
    const dir = writeMaterial({ withIndexRow: false });
    const run = runChecks(dir);
    expect(indexRowOk(dir), "索引行缺失时 grep 必须非零").toBe(false);
    expect(gateStands(dir, run), "索引行缺失时门不得成立").toBe(false);
    dump("precondition-index-row-missing.output", `${run.command}\nexit=${run.exit}\n${run.stdout}${run.stderr}\nindex_row_ok=${indexRowOk(dir)}\n`);
  });

  it("回执规则单元测试：删 receipt、exit=1、材料根不符（含前缀相同）、派工后改输入都停", () => {
    const dir = writeMaterial();
    const other = trackedDir("p4-small-other-");
    const samePrefix = `${dir}-other`;
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const good = buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${dir} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date().toISOString() });
    expect(runPhaseStarts(recheckReceipt(good, { materialRoot: dir, inputs })), "正例必须能开工").toBe(true);

    const cases = {
      "no-receipt": recheckReceipt(null, { materialRoot: dir, inputs }),
      "exit-1": recheckReceipt(buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${dir} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date().toISOString() }).replace("exit=0", "exit=1"), { materialRoot: dir, inputs }),
      "wrong-root": recheckReceipt(buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${other} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date().toISOString() }), { materialRoot: dir, inputs }),
      "prefix-root": recheckReceipt(buildReceipt({ argv: `node tools/cli/run-checks.mjs --material-root ${samePrefix} --stage=make-decision`, cwd: dir, inputs, startedAt: new Date().toISOString() }), { materialRoot: dir, inputs }),
      "input-changed": (() => { writeFileSync(join(dir, "decision-log.md"), `${readFileSync(join(dir, "decision-log.md"), "utf8")} `); return recheckReceipt(good, { materialRoot: dir, inputs }); })(),
    };
    for (const [name, problems] of Object.entries(cases)) {
      expect(runPhaseStarts(problems), `${name} 仍能开工`).toBe(false);
      dump(`run-phase-stop-${name}.output`, `problems=${JSON.stringify(problems)}\nstarts=${runPhaseStarts(problems)}\n`);
    }
  });
});

// ── 首写前后 `git status --porcelain=v1` ────────────────────────────────────
const cleanEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
};
const git = (cwd, ...argv) => execFileSync("git", argv, { cwd, env: cleanEnv(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
function statusPaths(cwd) {
  return git(cwd, "status", "--porcelain=v1").split("\n").filter(Boolean).map((line) => line.slice(3).replace(/^"|"$/g, ""));
}
function outsideWriteSet(paths, writeSet) {
  return paths.filter((path) => !writeSet.some((entry) => path === entry || path.startsWith(`${entry}/`)));
}
function initRepo() {
  const repo = trackedDir("p4-small-repo-");
  git(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P4 oracle"], ["user.email", "oracle@example.invalid"], ["commit.gpgsign", "false"]]) git(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "owned baseline");
  return repo;
}
describe(`${ORACLE} 首写前后 diff 对得上写集`, () => {
  it("首写前无写集新增、首写后 ⊆ 写集；未跟踪与已暂存改动都算进集合", () => {
    const repo = initRepo();
    const writeSet = ["README.md", "added.txt"];
    expect(statusPaths(repo), "首写前不得有写集新增").toEqual([]);
    dump("porcelain-before.txt", git(repo, "status", "--porcelain=v1"));

    writeFileSync(join(repo, "README.md"), "owned changed\n");
    writeFileSync(join(repo, "added.txt"), "new tracked later\n");
    expect(outsideWriteSet(statusPaths(repo), writeSet), "首写后新增必须都在写集内").toEqual([]);
    dump("porcelain-after.txt", git(repo, "status", "--porcelain=v1"));
    git(repo, "add", "added.txt");
    expect(statusPaths(repo), "已暂存改动也要被读到").toContain("added.txt");
    expect(outsideWriteSet(statusPaths(repo), writeSet), "已暂存的新增仍在写集内").toEqual([]);

    writeFileSync(join(repo, "outside.txt"), "out of scope\n");
    expect(outsideWriteSet(statusPaths(repo), writeSet), "写集外新建未跟踪文件必须被发现").toEqual(["outside.txt"]);
    dump("negative-outside-write-set.output", `${git(repo, "status", "--porcelain=v1")}\noutside=${JSON.stringify(outsideWriteSet(statusPaths(repo), writeSet))}\n`);
  });

  it("反例：首写前先改一个写集内文件 → 首写前集合非空，必须停", () => {
    const repo = initRepo();
    writeFileSync(join(repo, "README.md"), "premature write\n");
    expect(statusPaths(repo).length, "首写前已有改动必须被看见").toBeGreaterThan(0);
  });

});

// ── F-S1：默认 porcelain 折叠未跟踪目录，`-uall` 展开到文件 ─────────────────
describe(`${ORACLE} 未跟踪目录展开`, () => {
  it("默认 `git status --porcelain=v1` 折叠新目录，`-uall` 才看到目录里的文件", () => {
    const repo = initRepo();
    mkdirSync(join(repo, "src"), { recursive: true });
    writeFileSync(join(repo, "src", "feature.mjs"), "owned new file\n");
    expect(git(repo, "status", "--porcelain=v1").trim(), "默认 porcelain 应折叠为 ?? src/").toBe("?? src/");
    expect(git(repo, "status", "--porcelain=v1", "-uall").trim(), "-uall 必须展开到文件").toBe("?? src/feature.mjs");
    dump("diff-after-uall.output", `${git(repo, "status", "--porcelain=v1", "-uall")}\n`);
  });
});

// ── 小改动首写门：复用 build-code `run --action=execute`，写游标前校验 receipt ──
const SMALL_MODULE_DOC = [
  "# 捕获输出复用（capture-settlement）模块文档", "", "### 业务规则 → domain 符号", "",
  "- `classifyCaptureOutput`：复用判定的唯一分类器。", "", "### 调用入口 → 真实入口", "",
  "- 入口命令：`verify --action=execute`。", "", "### 执行步骤 → 用例", "",
  "- 用例 `captureOutputSettlement`：取数 → 判断 → 写回（`settleOutputReference` 写回执）。", "",
  "### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT", "", "- 正本符号 `CAPTURE_SETTLEMENT_CONTRACT`。", "",
].join("\n");
const SMALL_DECISION_LOG = [
  "# 决策日志", "", "- **新功能适用性**：适用（复杂新功能材料准备）", "",
  "## 级别与路线", "", "- 用户选择：小改动", "- 原 ref：quality/evidence/choice.md", "",
].join("\n");

function smallEntryFixture() {
  const root = trackedDir("p4-small-entry-");
  const repo = join(root, "repo"), worktree = join(root, "worktree"), storage = join(root, "storage"), home = join(root, "home");
  const taskId = "p4-small-owned";
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", taskId), hooks = join(root, "hooks");
  for (const dir of [repo, worktree, home, taskDir, hooks, join(taskDir, "quality", "tests"), join(taskDir, "quality", "evidence")]) {
    mkdirSync(dir, { recursive: true });
  }
  git(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P4 small oracle"], ["user.email", "oracle@example.invalid"], ["commit.gpgsign", "false"], ["core.hooksPath", hooks]]) git(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "owned baseline");
  rmSync(worktree, { recursive: true, force: true });
  git(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, worktree, "main");
  const materialRoot = join(worktree, "specs", taskId);
  mkdirSync(join(materialRoot, "phases"), { recursive: true });
  mkdirSync(join(worktree, "specs", "modules"), { recursive: true });
  writeFileSync(join(worktree, "specs", "modules", "capture-settlement.md"), SMALL_MODULE_DOC);
  writeFileSync(join(taskDir, "quality", "evidence", "choice.md"), "用户选择小改动\n");
  writeFileSync(join(materialRoot, "decision-log.md"), SMALL_DECISION_LOG);
  writeFileSync(join(materialRoot, "spec.md"), specText());
  writeFileSync(join(materialRoot, "phases/index.md"), INDEX_TEXT);
  writeFileSync(join(materialRoot, PHASE_REF), phaseDoc());
  git(worktree, "add", "specs");
  git(worktree, "commit", "-qm", "owned materials");
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: worktree,
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  const factsPath = join(taskDir, "facts.jsonl");
  const env = { ...cleanEnv(), WORKFLOWHUB_TASK_DIR: storage, HOME: home, XDG_CONFIG_HOME: join(home, ".config") };
  const runEntry = () => {
    const inputPath = join(root, `entry-input-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    writeFileSync(inputPath, JSON.stringify({ phase_progress: { phase_id: "P1", task_id: "T001" } }));
    const argv = [join(ROOT, "tools/cli/stage-runtime.mjs"), "run", "--action=execute", "--stage=build-code",
      "--project=workflowhub", `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${inputPath}`];
    const result = spawnSync(process.execPath, argv, { cwd: worktree, env, encoding: "utf8", timeout: 60_000 });
    return { command: [process.execPath, ...argv].join(" "), cwd: worktree, exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
  };
  const receiptPath = (point) => join(taskDir, "quality", "tests", `host-gate-P1-${point}.output`);
  const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
  const receipt = ({ point, rootArg = materialRoot, exitLine = "exit=0", inputs: rows = inputs }) => {
    const argv = point === "display"
      ? `node ${join(ROOT, "tools/cli/run-checks.mjs")} --material-root ${rootArg} --stage=make-decision`
      : `shasum -a 256 ${rows.join(" ")}`;
    return [
      `argv: ${argv}`,
      `cwd: ${materialRoot}`,
      exitLine,
      "test -f spec.md: exit=0",
      "test -f phases/index.md: exit=0",
      `test -f ${PHASE_REF}: exit=0`,
      "material_sha256:",
      ...rows.map((rel) => `${shasum(join(materialRoot, rel)).split(/\s+/)[0]}  ${rel}`),
      `started_at: ${new Date().toISOString()}`,
    ].join("\n") + "\n";
  };
  return {
    root, worktree, taskDir, materialRoot, inputs, runEntry, receipt, receiptPath,
    factsBytes: () => readFileSync(factsPath),
    cursorCount: () => readFileSync(factsPath, "utf8").split("\n").filter(Boolean)
      .filter((line) => JSON.parse(line)?.phase_progress !== undefined).length,
    writeReceipt: (point, text) => writeFileSync(receiptPath(point), text),
    removeReceipt: (point) => rmSync(receiptPath(point), { force: true }),
  };
}

describe(`${ORACLE} 小改动首写门（复用 build-code run --action=execute）`, () => {
  it("receipt 任一不符非零、facts 字节不变、无游标、不写业务文件；补齐后游标 0→1", () => {
    const fixture = smallEntryFixture();
    const baseline = fixture.factsBytes();
    const runFail = (label, pattern, { expectClean = true } = {}) => {
      const run = fixture.runEntry();
      expect(run.exit, `${label} 必须非零；实际 ${summarise(run)}`).not.toBe(0);
      expect(`${run.stdout}${run.stderr}`, `${label} 必须具名`).toMatch(pattern);
      expect(fixture.factsBytes().equals(baseline), `${label} 失败不得改写 facts.jsonl`).toBe(true);
      expect(fixture.cursorCount(), `${label} 失败不得写游标`).toBe(0);
      if (expectClean) expect(statusPaths(fixture.worktree), `${label} 失败不得写业务文件`).toEqual([]);
    };

    runFail("缺 display receipt", /HOST-GATE-RECEIPT[\s\S]*display/i);
    fixture.writeReceipt("display", fixture.receipt({ point: "display" }).replace(/^exit=0$/m, "exit=1"));
    fixture.writeReceipt("confirm", fixture.receipt({ point: "confirm" }));
    runFail("display exit=1", /HOST-GATE-RECEIPT[\s\S]*exit=0/i);

    fixture.writeReceipt("display", fixture.receipt({ point: "display" }).replace(" --stage=make-decision", ""));
    runFail("display argv 缺 --stage=make-decision（诊断态 0 不算通过）", /HOST-GATE-RECEIPT[\s\S]*--stage=make-decision/i);

    fixture.writeReceipt("display", fixture.receipt({ point: "display" }).replace(/^exit=0\n/m, ""));
    runFail("display 缺独立 exit=0 行（只剩前置行）", /HOST-GATE-RECEIPT[\s\S]*独立 exit=0/i);

    fixture.writeReceipt("display", fixture.receipt({ point: "display", rootArg: `${fixture.materialRoot}-other` }));
    runFail("argv 材料根不符（前缀相同）", /HOST-GATE-RECEIPT[\s\S]*--material-root/i);

    fixture.writeReceipt("display", fixture.receipt({ point: "display" }));
    fixture.removeReceipt("confirm");
    runFail("缺 confirm receipt", /HOST-GATE-RECEIPT[\s\S]*confirm/i);

    fixture.writeReceipt("confirm", fixture.receipt({ point: "confirm" }));
    const decisionLog = join(fixture.materialRoot, "decision-log.md");
    const original = readFileSync(decisionLog, "utf8");
    writeFileSync(decisionLog, `${original} `);
    runFail("四行 sha 与当前 decision-log 不一致", /HOST-GATE-RECEIPT[\s\S]*material_sha256|HOST-GATE-RECEIPT[\s\S]*sha/i, { expectClean: false });
    expect(statusPaths(fixture.worktree), "被改的输入应只在测试自己改的 decision-log 上").toEqual(["specs/p4-small-owned/decision-log.md"]);
    writeFileSync(decisionLog, original);
    expect(statusPaths(fixture.worktree), "恢复输入后工作树必须干净").toEqual([]);

    const pass = fixture.runEntry();
    expect(pass.exit, `补齐后必须放行；实际 ${summarise(pass)}`).toBe(0);
    expect(fixture.cursorCount(), "通过后必须写 1 个 phase_progress").toBe(1);
    dump("receipt-dispatch.ref.md", `# dev 形状样例：小改动首写门 receipt\n\n${fixture.receipt({ point: "display" })}`);
  });

  it("level 声明被删但 receipt 仍在：首写门仍拦截，不静默跳过", () => {
    const fixture = smallEntryFixture();
    const decisionLog = join(fixture.materialRoot, "decision-log.md");
    const original = readFileSync(decisionLog, "utf8");
    writeFileSync(decisionLog, `${original.replace(/## 级别与路线[\s\S]*?(?=\n## |$)/, "").trimEnd()}\n`);
    fixture.writeReceipt("display", fixture.receipt({ point: "display" }));
    const baseline = fixture.factsBytes();
    const run = fixture.runEntry();
    expect(run.exit, `level 缺失但 receipt 在场时必须继续拦截；实际 ${summarise(run)}`).not.toBe(0);
    expect(`${run.stdout}${run.stderr}`, "必须点名缺 confirm").toMatch(/HOST-GATE-RECEIPT[\s\S]*confirm/i);
    expect(fixture.factsBytes().equals(baseline), "拦截时 facts 不得改写").toBe(true);
    expect(fixture.cursorCount(), "拦截时不得写游标").toBe(0);
    writeFileSync(decisionLog, original);
  });
 });

for (const pkg of packages.filter(pkg => pkg.split)) describe(`${ORACLE} ${pkg.dir} 小改动逐卡交接`, () => {
  it("同一步依次调用展示、确认、派发与首写方法，撤掉任一指针即失效", () => {
    const card = pkg.step("small",5);
    expect(card).toMatch(/materials\.md#display[\s\S]*materials\.md#confirm[\s\S]*host_gate_ref[\s\S]*materials\.md#small-write/);
    const display = pkg.materials(card,"display");
    const confirm = pkg.materials(card,"confirm");
    const write = pkg.materials(card,"small-write");
    expect(display).toContain("host-gate-<P#>-display-rejected.output");
    expect(display).toContain("host-gate-<P#>-display.output");
    expect(display).toContain("new-feature: applies=true gaps=0");
    expect(confirm).toContain("host-gate-<P#>-confirm.output");
    for (const term of ["exit=0","material_sha256","host_gate_ref","不取确认"]) expect(confirm).toContain(term);
    for (const term of ["run --action=execute","phase_progress","不写业务文件","不推进游标",...SMALL_DIFF]) expect(write).toContain(term);
    for (const anchor of ["display","confirm","small-write"]) {
      expect(() => pkg.materials(card.replace("materials.md#"+anchor,"missing"),anchor)).toThrow();
    }
    expect(section(read(SPEC_MAKER), "8. 机械自检")).toContain("自检不是门");
    expect(section(read(SPEC_MAKER), "10. 索引行与交卡")).toContain("卡与索引行同批交");
  });
});
