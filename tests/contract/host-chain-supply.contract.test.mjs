// ORACLE-HOST-003 — P4 两条路线分开验收、四类信号、整链与供件（唯一断言位置）。
//
// 本文件只判横向三件，不代替两条路线各自的验收结论：
//   A. 路线分开：P4 卡上三个 AC 的证据目录互不包含、三个 oracle 文件互不冒充；
//      用真实 receipt 的 argv 归路线，错路线 receipt 必须判不出；
//   B. 四类信号：从两条路线真实流程文档读拒绝记录、argv、brief 退出记录、首写前后 porcelain；
//   C. 最小新功能整链五段：同一临时任务根/身份/输入；删 spec 四样「调用入口」行 →
//      门按自己的具名 gap 点名计划材料段并点名模块块；执行时点 after(...) 同样红；
//      段 4 首写门失败时游标保持 0；段 5 只认 `grep -c '"phase_progress"' facts.jsonl` 的 0→1；
//   D. 前置供件：从 P4 卡「未决事实」逐项读 owner 与最晚点；started_at 晚于派工即红。
//
// 说明：删「模块文档唯一合同行」按 `03-converge.md` D8 明确不作门的负例（门路径没有读者读
// specs/modules），本文件不伪造该负例；模块文档锚面归 P3 的 CARRIER-UNRESOLVED。
// 证据形状样例：设 `P4_CHAIN_EVIDENCE_DIR` 时写分段输出（默认不写仓库）。
import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { validatePostPhaseContract } from "../../runtime/stage/stage-content-contracts.mjs";

const ORACLE = "ORACLE-HOST-003";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RUN_CHECKS = join(ROOT, "tools/cli/run-checks.mjs");
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
// 2026-12-13 P11：T004 收尾 fc6f0b9f 把该目录移进 specs/archive/；指针跟归档，不要再指回活路径。
const CARD = "specs/archive/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md";
const NORMAL_TEST = "tests/contract/host-normal-gate.contract.test.mjs";
const SMALL_TEST = "tests/contract/host-small-gate.contract.test.mjs";
const NORMAL_FLOW = "workflows/make-decision/flows/normal/SKILL.md";
const SMALL_FLOW = "workflows/make-decision/flows/small/SKILL.md";
const EVIDENCE_DIR = process.env.P4_CHAIN_EVIDENCE_DIR ?? null;

const owned = [];
afterEach(() => { while (owned.length) owned.pop().dispose(); });
function trackedDir(prefix) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  owned.push({ dispose: () => rmSync(dir, { recursive: true, force: true }) });
  return dir;
}
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const dump = (name, value) => {
  if (EVIDENCE_DIR === null) return;
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  writeFileSync(join(EVIDENCE_DIR, name), typeof value === "string" ? value : Buffer.from(value));
};
const summarise = (run) => `exit=${run.exit} stdout=${JSON.stringify(run.stdout.trim().slice(0, 500))} stderr=${JSON.stringify(run.stderr.trim().slice(0, 800))}`;
const shasum = (file) => execFileSync("shasum", ["-a", "256", file], { encoding: "utf8" }).trim();

// ── A. 路线分开 ─────────────────────────────────────────────────────────────
function cardEvidenceDirs(cardText) {
  return [...new Set(cardText.match(/quality\/evidence\/build-code\/P4\/acceptance\/AC-HOST-\d{3}/g) ?? [])].sort();
}
function attributeRoute({ argv, declared }) {
  const root = /--material-root\s+(\S+)/.exec(argv)?.[1];
  if (!root) return "unassigned";
  return Object.keys(declared).find((route) => declared[route] === root) ?? "unassigned";
}
describe(`${ORACLE} 两条路线分开验收`, () => {
  it("P4 卡声明三个互不包含的证据目录，三个 oracle 文件各判各的路线", () => {
    const card = read(CARD);
    const dirs = cardEvidenceDirs(card);
    expect(dirs, "P4 卡必须有 AC-HOST-001/002/003 三个证据目录").toEqual([
      "quality/evidence/build-code/P4/acceptance/AC-HOST-001",
      "quality/evidence/build-code/P4/acceptance/AC-HOST-002",
      "quality/evidence/build-code/P4/acceptance/AC-HOST-003",
    ]);
    for (const dir of dirs) for (const other of dirs) if (dir !== other) expect(dir.startsWith(`${other}/`), "证据目录不得互相包含").toBe(false);

    const normalText = read(NORMAL_TEST);
    const smallText = read(SMALL_TEST);
    expect(normalText).toContain("ORACLE-HOST-001");
    expect(normalText, "普通测试混入了小改动 oracle").not.toContain("ORACLE-HOST-002");
    expect(smallText).toContain("ORACLE-HOST-002");
    expect(smallText, "小改动测试混入了普通 oracle").not.toContain("ORACLE-HOST-001");
    expect(normalText, "普通测试未声明普通路线").toMatch(/普通路线/);
    expect(smallText, "小改动测试未声明小改动路线").toMatch(/小改动路线/);
    expect(card, "两路线必须分别判").toMatch(/两条路线分开|不共用一个总判据|各自/);
  });

  it("用真实 receipt 的 argv 归路线：把小改动 receipt 换成普通材料根 → 判不出小改动", () => {
    const mr = "/tmp/p4-mr-normal", mr2 = "/tmp/p4-mr-small";
    const declared = { normal: mr, small: mr2 };
    expect(attributeRoute({ argv: `node x --material-root ${mr2} --stage=make-decision`, declared })).toBe("small");
    expect(attributeRoute({ argv: `node x --material-root ${mr} --stage=make-decision`, declared })).toBe("normal");
    const swapped = attributeRoute({ argv: `node x --material-root ${mr} --stage=make-decision`, declared });
    expect(swapped, "跑错路线的 receipt 仍被认成小改动").not.toBe("small");
    expect(attributeRoute({ argv: `node x --material-root ${mr}2 --stage=make-decision`, declared }), "前缀相同不得命中").toBe("unassigned");
  });
});

// ── B. 四类信号：从两条真实流程文档读 ───────────────────────────────────────
const SIGNALS = {
  normal: ["host-gate-<P#>-display-rejected.output", "host-gate-<P#>-display.output", "host-gate-<P#>-confirm.output", "argv", "started_at", "git status --porcelain=v1", "facts.jsonl"],
  small: ["host-gate-<P#>-display-rejected.output", "host-gate-<P#>-display.output", "host-gate-<P#>-confirm.output", "host_gate_ref", "exit=0", "material_sha256", "git status --porcelain=v1"],
};
// 普通路线的首写前后 porcelain 在 run-phase（build-code 执行者）落；普通流程只负责交接。
const routeText = { normal: () => `${read(NORMAL_FLOW)}\n${read("skills/run-phase/SKILL.md")}`, small: () => read(SMALL_FLOW) };
const missingSignals = (text, route) => SIGNALS[route].filter((needle) => !text.includes(needle));
describe(`${ORACLE} 四类正向信号`, () => {
  it("两条路线各有一套：拒绝记录、argv、confirm/brief 退出记录、首写前后 porcelain", () => {
    expect(missingSignals(routeText.normal(), "normal"), "普通路线四类信号缺件").toEqual([]);
    expect(missingSignals(read(SMALL_FLOW), "small"), "小改动路线四类信号缺件").toEqual([]);
  });

  it("反例：删普通路线首写前后 porcelain → 四类信号断言必须红", () => {
    const stripped = routeText.normal().replace(/`git status --porcelain=v1(?: -uall)?`/g, "首写前后 diff");
    expect(missingSignals(stripped, "normal").length, "删掉后仍然齐全").toBeGreaterThan(0);
  });
});

// ── C. 最小新功能整链五段（同一临时任务根/身份/输入） ────────────────────────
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
const FIXTURE_MODULE_DOC = [
  "# 捕获输出复用（capture-settlement）模块文档", "", "### 业务规则 → domain 符号", "",
  "- `classifyCaptureOutput`：复用判定的唯一分类器。", "", "### 调用入口 → 真实入口", "",
  "- 入口命令：`verify --action=execute`。", "", "### 执行步骤 → 用例", "",
  "- 用例 `captureOutputSettlement`：取数 → 判断 → 写回（`settleOutputReference` 写回执）。", "",
  "### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT", "", "- 正本符号 `CAPTURE_SETTLEMENT_CONTRACT`。", "",
].join("\n");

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

function runChecks(materialRoot) {
  const argv = [RUN_CHECKS, "--material-root", materialRoot, "--stage=make-decision"];
  const result = spawnSync(process.execPath, argv, { cwd: ROOT, env: process.env, encoding: "utf8", timeout: 60_000 });
  return { command: [process.execPath, ...argv].join(" "), cwd: ROOT, exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}
function anchorReading(materialRoot) {
  const result = validatePostPhaseContract({
    spec: readFileSync(join(materialRoot, "spec.md"), "utf8"),
    index: readFileSync(join(materialRoot, "phases/index.md"), "utf8"),
    phases: { [PHASE_REF]: readFileSync(join(materialRoot, PHASE_REF), "utf8") },
    material_path: join(materialRoot, "specs", "owned"), require_new_feature: true,
    new_feature_context: { decision_log: DECISION_LOG, module_docs: { "specs/modules/capture-settlement.md": FIXTURE_MODULE_DOC }, agents_text: "" },
  });
  return result.facts?.new_feature ?? null;
}
// 门自己的具名 gap 即定位：计划材料段 = spec 四样/执行时点；首写门 = ORACLE-PHASE-READINESS。
// 本函数只在测试里给可读标签，断言仍直接落在门输出的具名 gap 上。
function namedSegment(output) {
  if (/ORACLE-PHASE-READINESS/.test(output)) return 4;
  if (/NEW-FEATURE-(FOUR-CARRIERS-MISSING|CARRIER-UNRESOLVED|EXECUTION-POINT|BASIS-INSUFFICIENT|MIXED)/.test(output)) return 2;
  if (/decision-log\.md 未取得|level\.unreadable/.test(output)) return 1;
  return null;
}
const cleanEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
};
const git = (cwd, ...argv) => execFileSync("git", argv, { cwd, env: cleanEnv(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
function countCursor(factsPath) {
  const result = spawnSync("grep", ["-c", '"phase_progress"', factsPath], { encoding: "utf8" });
  return result.status === 1 ? 0 : Number.parseInt(result.stdout.trim() || "0", 10);
}
function chainFixture({ sectionText = SECTION_TEXT } = {}) {
  const root = trackedDir("p4-chain-");
  const repo = join(root, "repo"), worktree = join(root, "worktree"), storage = join(root, "storage"), home = join(root, "home");
  const taskId = "p4-chain-owned";
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", taskId), hooks = join(root, "hooks");
  for (const dir of [repo, home, taskDir, hooks]) mkdirSync(dir, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P4 oracle"], ["user.email", "oracle@example.invalid"], ["commit.gpgsign", "false"], ["core.hooksPath", hooks]]) git(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "owned baseline");
  git(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, worktree, "main");
  const materialRoot = join(worktree, "specs", taskId);
  mkdirSync(join(materialRoot, "phases"), { recursive: true });
  mkdirSync(join(worktree, "specs", "modules"), { recursive: true });
  writeFileSync(join(worktree, "specs", "modules", "capture-settlement.md"), FIXTURE_MODULE_DOC);
  writeFileSync(join(materialRoot, "decision-log.md"), DECISION_LOG);
  writeFileSync(join(materialRoot, "spec.md"), specText(sectionText));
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
    const argv = [CLI, "run", "--action=execute", "--stage=build-code", "--project=workflowhub",
      `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${inputPath}`];
    const result = spawnSync(process.execPath, argv, { cwd: worktree, env, encoding: "utf8", timeout: 60_000 });
    return { command: [process.execPath, ...argv].join(" "), cwd: worktree, exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
  };
  return { worktree, materialRoot, factsPath, runEntry };
}

describe(`${ORACLE} 最小新功能整链五段（同一任务根/身份/输入）`, () => {
  it("段 1–3：同一夹具上 decision-log 可读、四样可解析、锚可解析、gaps=0", () => {
    const fixture = chainFixture();
    const run = runChecks(fixture.materialRoot);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `整链段 1–3 必须通过；实际 ${summarise(run)}`).toBe(0);
    expect(output).toContain("level basis:");
    expect(output, "新功能判定必须在场且 gaps=0").toMatch(/new-feature: applies=true gaps=0/);
    const reading = anchorReading(fixture.materialRoot);
    expect(reading, "段 3 读不到 facts.new_feature").toBeTruthy();
    expect(reading.anchor_resolution, "模块文档锚未解析").toBe("available");
    expect(reading.gaps, "合格材料不得有 gap").toEqual([]);
    expect(reading.blocks, "模块块未解析").toHaveLength(1);
    dump("chain-segment-1-3.output", `${run.command}\nexit=${run.exit}\n${output}`);
    dump("chain-segment-3.new-feature.json", JSON.stringify({ anchor_resolution: reading.anchor_resolution, gaps: reading.gaps, blocks: reading.blocks.map((block) => block.title) }, null, 2));
  });

  it("删 spec 四样「调用入口」行 → 门点名计划材料段、模块块与 spec.md 行", () => {
    const fixture = chainFixture({ sectionText: SECTION_TEXT.split("\n").filter((line) => !line.startsWith("- **调用入口**")).join("\n") });
    const run = runChecks(fixture.materialRoot);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit, `删上游供件后必须红；实际 ${summarise(run)}`).not.toBe(0);
    expect(output, "必须点名四样缺件").toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
    expect(output, "必须点名模块块").toMatch(/capture-settlement（P1）/);
    expect(output, "必须点名 spec.md 的行").toMatch(/spec\.md:\d+/);
    expect(output, "不得落到首写门段").not.toMatch(/ORACLE-PHASE-READINESS/);
    expect(namedSegment(output), "失败段定位必须是计划材料段").toBe(2);
    dump("negative-delete-carrier.output", `${run.command}\nsegment=${namedSegment(output)}\nexit=${run.exit}\n${output}`);
  });

  it("执行时点改成 after(...) → 计划材料段红并点名副作用之后", () => {
    const fixture = chainFixture({ sectionText: SECTION_TEXT.replace(/before\(`settleOutputReference`\)/, "after(`writeStageRow`)") });
    const run = runChecks(fixture.materialRoot);
    const output = `${run.stdout}${run.stderr}`;
    expect(run.exit).not.toBe(0);
    expect(output).toMatch(/EXECUTION-POINT-AFTER-SIDE-EFFECT/);
    expect(namedSegment(output)).toBe(2);
    dump("negative-delete-execution-point.output", `${run.command}\nsegment=${namedSegment(output)}\nexit=${run.exit}\n${output}`);
  });

  it("段 4–5：首写门通过后游标 0→1，且只认 facts.jsonl 的 phase_progress", () => {
    const fixture = chainFixture();
    expect(countCursor(fixture.factsPath), "开工前不得有游标").toBe(0);
    const run = fixture.runEntry();
    expect(run.exit, `段 4 首写门必须通过；实际 ${summarise(run)}`).toBe(0);
    expect(countCursor(fixture.factsPath), "开工后必须出现 1 个 phase_progress").toBe(1);
    const segment5 = (factsPath) => countCursor(factsPath) === 1;
    expect(segment5(fixture.factsPath), "段 5 必须读到游标").toBe(true);
    dump("chain-segment-4-5.output", `${run.command}\nexit=${run.exit}\ncursor_before=0\ncursor_after=${countCursor(fixture.factsPath)}\n${run.stdout}${run.stderr}`);
  });

  it("反例：首写门失败的任务游标保持 0，段 5 不能被无关测试冒充", () => {
    const bad = chainFixture({ sectionText: SECTION_TEXT.split("\n").filter((line) => !line.startsWith("- **唯一合同**")).join("\n") });
    const run = bad.runEntry();
    expect(run.exit, "坏材料首写门必须非零").not.toBe(0);
    expect(run.stderr).toMatch(/ORACLE-PHASE-READINESS/);
    expect(countCursor(bad.factsPath), "首写门失败不得出现游标").toBe(0);
    const segment5 = (factsPath) => countCursor(factsPath) === 1;
    expect(segment5(bad.factsPath), "无游标时段 5 必须判不通过").toBe(false);
    dump("negative-segment5-no-cursor.output", `${run.command}\nexit=${run.exit}\ncursor=${countCursor(bad.factsPath)}\n${run.stdout}${run.stderr}`);
  });
});

// ── D. 前置供件与补录反例 ──────────────────────────────────────────────────
function supplyReadback(cardText) {
  const line = cardText.split("\n").find((text) => text.includes("未决事实")) ?? "";
  // 供件（P1/P2/P3/小改动）必须有 owner 与最晚/收口点；共享骨架与基线红只要求 owner
  // （它们不是 P4 的供件，AC 只要求把它们如实记为不阻塞本包）。
  const items = [
    { item: "P3 判定", latest: true },
    { item: "P1/P2 供件", latest: true },
    { item: "小改动无程序首写门", latest: true },
    { item: "共享骨架", latest: false },
    { item: "基线红", latest: false },
  ];
  return items.map(({ item, latest }) => {
    const at = line.indexOf(item);
    const window = at < 0 ? "" : line.slice(at, at + 260);
    return { item, present: at >= 0, hasOwner: /owner/i.test(window), hasLatest: latest ? /最晚|收口/.test(window) : true };
  });
}
const receiptProblems = (text, { materialRoot, inputs, dispatchTime }) => {
  const problems = [];
  for (const field of ["argv", "cwd", "exit=0", "material_sha256", "started_at"]) if (!text.includes(field)) problems.push(`缺 ${field}`);
  const argv = /^argv:\s*(.+)$/m.exec(text)?.[1] ?? "";
  const argvRoot = /--material-root\s+(\S+)/.exec(argv)?.[1];
  if (argvRoot !== materialRoot) problems.push("argv 材料根不符");
  const shaBlock = text.split("material_sha256:\n")[1]?.split("\nstarted_at:")[0] ?? "";
  const shaLines = shaBlock.split("\n").filter(Boolean);
  inputs.forEach((rel, index) => {
    if (shaLines[index] !== `${shasum(join(materialRoot, rel))}  ${rel}`) problems.push(`sha 不覆盖/顺序错 ${rel}`);
  });
  const startedAt = /started_at:\s*(\S+)/.exec(text)?.[1] ?? "";
  if (!(Date.parse(startedAt) < Date.parse(dispatchTime))) problems.push("started_at 不早于派工时间（补录）");
  return problems;
};
describe(`${ORACLE} 前置供件与 receipt 补录反例`, () => {
  it("P4 卡「未决事实」逐项有 owner 与最晚/收口点；删 P3 项后读回必须红", () => {
    const rows = supplyReadback(read(CARD));
    for (const row of rows) {
      expect(row.present, `供件项缺失：${row.item}`).toBe(true);
      expect(row.hasOwner, `${row.item} 缺 owner`).toBe(true);
      expect(row.hasLatest, `${row.item} 缺最晚/收口点`).toBe(true);
    }
    const card = read(CARD);
    const line = card.split("\n").find((text) => text.includes("未决事实"));
    const at = line.indexOf("P3 判定");
    let end = at, depth = 0;
    for (; end < line.length; end += 1) { if (line[end] === "（") depth += 1; if (line[end] === "）") { depth -= 1; if (depth === 0) { end += 1; break; } } }
    const removed = card.replace(line, `${line.slice(0, at)}${line.slice(end)}`);
    expect(supplyReadback(removed).find((row) => row.item === "P3 判定").present, "删 P3 项后仍读得到").toBe(false);
  });

  it("补录反例：started_at 晚于派工时间必须红；正例早于派工时间绿", () => {
    const fixture = chainFixture();
    const inputs = ["spec.md", "phases/index.md", PHASE_REF, "decision-log.md"];
    const dispatchTime = "2026-12-10T12:00:00.000Z";
    const good = [
      `argv: node tools/cli/run-checks.mjs --material-root ${fixture.materialRoot} --stage=make-decision`,
      `cwd: ${fixture.materialRoot}`,
      "exit=0",
      "test -f spec.md: exit=0",
      "test -f phases/index.md: exit=0",
      `test -f ${PHASE_REF}: exit=0`,
      "material_sha256:",
      ...inputs.map((rel) => `${shasum(join(fixture.materialRoot, rel))}  ${rel}`),
      "started_at: 2026-12-10T11:59:00.000Z",
    ].join("\n") + "\n";
    expect(receiptProblems(good, { materialRoot: fixture.materialRoot, inputs, dispatchTime }), "正例不该被判补录").toEqual([]);
    const backfilled = good.replace("started_at: 2026-12-10T11:59:00.000Z", "started_at: 2026-12-10T12:30:00.000Z");
    expect(receiptProblems(backfilled, { materialRoot: fixture.materialRoot, inputs, dispatchTime })).toContain("started_at 不早于派工时间（补录）");
    dump("negative-backfilled-started-at.output", `problems=${JSON.stringify(receiptProblems(backfilled, { materialRoot: fixture.materialRoot, inputs, dispatchTime }))}\n`);
  });
});
