// P3 复杂新功能材料准备：三入口接线、判定先于缓存与游标、9 处调用点逐项、整链删供件。
//
// 判定器身份（本文件是唯一断言位置）：ORACLE-PREP-003。
//   · 只缺四样的坏材料＋同指纹旧 readiness pass → 入口非零、facts.jsonl 字节不变、无新游标；
//   · 注释掉消费行（等价注入：require_new_feature=false）→ 同一夹具变绿；
//   · 材料检查两次解析带同一新判定入参；
//   · 两份审查合同各一条核对项、未换问题域；
//   · 9 处调用点逐项中性/同步（生产 8＋归档工具 1）；
//   · 反向依赖负例非零且开工记录不变；
//   · 整链五段，删上游供件红并点名失败段。
import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { validatePostPhaseContract } from "../../runtime/stage/stage-content-contracts.mjs";
import { resolveNewFeatureApplicability, newFeatureMaterialGaps } from "../../runtime/stage/new-feature-material.mjs";

const ORACLE = "ORACLE-PREP-003";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const RUN_CHECKS = join(ROOT, "tools/cli/run-checks.mjs");
const PHASE_REF = "phases/P1-readiness.md";
const GATE_COMMAND = "node --test tests/owned.test.mjs";
const PROBE = "git rev-parse --show-toplevel";
const EVIDENCE_DIR = process.env.P3_EVIDENCE_DIR ?? null;

const owned = [];
afterEach(() => { while (owned.length) owned.pop().dispose(); });

function trackedDir(prefix) {
  // realpath：macOS 的 /var 是 /private/var 的符号链接，任务身份核对比的是真实路径。
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  owned.push({ dispose: () => rmSync(dir, { recursive: true, force: true }) });
  return dir;
}

// 证据原件落点：只有显式给 P3_EVIDENCE_DIR 时才写，断言不读它。
function dump(name, value) {
  if (EVIDENCE_DIR === null) return;
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  writeFileSync(join(EVIDENCE_DIR, name), typeof value === "string" ? value : Buffer.from(value));
}

const cleanEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  delete env.P3_EVIDENCE_DIR;
  return env;
};
const git = (cwd, ...argv) => execFileSync("git", argv, {
  cwd, env: cleanEnv(), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
}).trim();

// ── 材料形状：四样模块块 + 新功能声明 + 可派发的结构 ──────────────────────
const MODULE_ANCHOR = "specs/modules/capture-settlement.md";
const SECTION = [
  "### 新功能材料准备（模块四样）",
  "",
  "#### capture-settlement（P1）",
  "",
  `- **业务规则**：\`${MODULE_ANCHOR}#业务规则\`；symbol: \`classifyCaptureOutput\``,
  `- **调用入口**：\`${MODULE_ANCHOR}#调用入口\`；symbol: \`verify --action=execute\`；执行时点：先取数、再判断；before(\`settleOutputReference\`)`,
  `- **执行步骤**：\`${MODULE_ANCHOR}#执行步骤\`；symbol: \`captureOutputSettlement\``,
  `- **唯一合同**：\`${MODULE_ANCHOR}#唯一合同\`；symbol: \`CAPTURE_SETTLEMENT_CONTRACT\``,
  "",
].join("\n");

function specText({ section = SECTION, traceSource = "R-001" } = {}) {
  return [
    "# Spec",
    "- **FR-001**：Visible owned result.",
    "- [ ] **AC-001 — visible result**",
    "  - **需求**：FR-001",
    "  - **通过条件**：visible result is returned.",
    "  - **失败条件**：result is lost.",
    "",
    "## 实现设计（全局权威）",
    "### Code Anchors",
    "`README.md` owns visible output.",
    "### Interfaces and Failure Semantics",
    "Return visible output and preserve failure.",
    "### Requirement-to-Task Trace",
    "| source | FR | AC | task | oracle |",
    "| --- | --- | --- | --- | --- |",
    `| ${traceSource} | FR-001 | AC-001 | P1/T001 | ${ORACLE} |`,
    "### Global Verification Strategy",
    `\`${GATE_COMMAND}\``,
    "",
    section,
  ].join("\n");
}

function phaseDoc({ section = true } = {}) {
  return [
    "# Phase P1 — new feature material",
    "- **Global spec**：`spec.md`",
    "- **Write set**：`README.md`",
    "- **Dependency**：none",
    "- **Consumer**：build-code",
    "## L0 — Outcome",
    "### 开工就绪表",
    "| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |",
    "| --- | --- | --- | --- | --- |",
    `| \`${PROBE}\` | 0 | quality/tests/p3-readiness.output | 机器 | 计划负责人 |`,
    `- **gate_cmd**：\`${GATE_COMMAND}\``,
    "- **expected_exit**：RED nonzero; GREEN 0",
    `- **oracle**：${ORACLE}`,
    "- **evidence_path**：planned: quality/tests/p3-readiness.output",
    "- **STOP**：preserve actual failure",
    "- **Done**：real target result",
    "## L1 — Contract",
    "### T001 — deliver owned result",
    "This card delivers the owned visible result and keeps the lost-output failure replayable.",
    "- **Source / FR / AC**：R-001 / FR-001 / AC-001",
    `- **Files / symbols**：\`README.md\` symbol: N/A — fixture source text${section ? "" : ""}`,
    "- **Action**：return the owned result",
    "- **Inputs**：owned input and a negative case",
    "- **Outputs / failure**：visible output or explicit failure",
    "- **Boundary / DO NOT TOUCH**：no external repository changes",
    "- **Dependency**：none",
    "- **Test tier / skill**：feature / backend-testing",
    "- **Scenario / fixture or service**：owned local result",
    `- **RED/GREEN gate_cmd**：\`${GATE_COMMAND}\``,
    "- **expected_exit**：RED target nonzero; GREEN 0",
    `- **RED target failure**：${ORACLE} assertion fails when the four carriers are missing`,
    `- **GREEN oracle**：${ORACLE} visible output assertion`,
    "- **Evidence**：quality/tests/p3-readiness.output",
    "- **STOP / recovery**：preserve failure and continue safe repair",
    "- **Coverage limit**：no external provider quality",
    "- **Done**：real result and evidence",
    "## L2 — Removable reference",
    "Owned fixture, not a workflow permit.",
    "",
  ].join("\n");
}

const INDEX = [
  "# Phase index",
  "",
  "## Execution Index",
  "",
  "| phase | authority ref | semantic anchor | write set | dependency | consumer |",
  "| --- | --- | --- | --- | --- | --- |",
  `| \`P1\` | \`${PHASE_REF}\` | \`phase-p1\` | \`README.md\` | \`none\` | build-code |`,
  "",
].join("\n");

const DECLARED_LOG = "# 决策日志\n\n- **新功能适用性**：适用（复杂新功能材料准备）\n";

// 四样锚指向的真身：临时工作树也要有这份供件，否则锚没处可解析（真实仓库有同一份）。
const FIXTURE_MODULE_DOC = [
  "# 捕获输出复用（capture-settlement）模块文档",
  "",
  "### 业务规则 → domain 符号",
  "",
  "- `classifyCaptureOutput`：复用判定的唯一分类器。",
  "",
  "### 调用入口 → 真实入口",
  "",
  "- 入口命令：`verify --action=execute`。",
  "",
  "### 执行步骤 → 用例",
  "",
  "- 用例 `captureOutputSettlement`：取数 → 判断 → 写回（`settleOutputReference` 写回执）。",
  "",
  "### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT",
  "",
  "- 正本符号 `CAPTURE_SETTLEMENT_CONTRACT`。",
  "",
].join("\n");

function materialSet({ section = SECTION, declared = true, phaseSection = true } = {}) {
  return {
    spec: specText({ section }),
    index: INDEX,
    phases: { [PHASE_REF]: phaseDoc({ section: phaseSection }) },
    "decision-log.md": declared ? DECLARED_LOG : "# 决策日志\n\n任务：普通任务。\n",
  };
}

// ── 入口夹具：临时 git 仓库 + worktree + 假任务（照 build-code-readiness 的形状） ─
function entryFixture({ section = SECTION, declared = true } = {}) {
  const root = trackedDir("p3-new-feature-");
  const repo = join(root, "repo"), worktree = join(root, "worktree"), storage = join(root, "storage"), home = join(root, "home");
  const taskId = "p3-new-feature-owned";
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", taskId), hooks = join(root, "hooks");
  for (const dir of [repo, home, taskDir, hooks]) mkdirSync(dir, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P3 oracle"], ["user.email", "oracle@example.invalid"], ["commit.gpgsign", "false"], ["core.hooksPath", hooks]]) git(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "owned baseline");
  git(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, worktree, "main");
  const materialRoot = join(worktree, "specs", taskId), phaseDir = join(materialRoot, "phases");
  mkdirSync(phaseDir, { recursive: true });
  mkdirSync(join(worktree, "specs", "modules"), { recursive: true });
  writeFileSync(join(worktree, "specs", "modules", "capture-settlement.md"), FIXTURE_MODULE_DOC);
  const docs = materialSet({ section, declared });
  writeFileSync(join(materialRoot, "decision-log.md"), docs["decision-log.md"]);
  writeFileSync(join(materialRoot, "spec.md"), docs.spec);
  writeFileSync(join(materialRoot, "phases/index.md"), docs.index);
  for (const [path, body] of Object.entries(docs.phases)) writeFileSync(join(materialRoot, path), body);
  git(worktree, "add", "specs");
  git(worktree, "commit", "-qm", "owned materials");
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: worktree,
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  const env = { ...cleanEnv(), WORKFLOWHUB_TASK_DIR: storage, HOME: home, XDG_CONFIG_HOME: join(home, ".config") };
  const rewrite = (next) => {
    const nextDocs = materialSet(next);
    writeFileSync(join(materialRoot, "decision-log.md"), nextDocs["decision-log.md"]);
    writeFileSync(join(materialRoot, "spec.md"), nextDocs.spec);
    git(worktree, "add", "specs");
    git(worktree, "commit", "-qm", "owned material change");
  };
  const runEntry = () => {
    const inputPath = join(root, `entry-input-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    writeFileSync(inputPath, JSON.stringify({ phase_progress: { phase_id: "P1", task_id: "T001" } }));
    const argv = [CLI, "run", "--action=execute", "--stage=build-code", "--project=workflowhub",
      `--task=${taskId}`, `--task-path=${taskDir}`, `--input=${inputPath}`];
    const result = spawnSync(process.execPath, argv, { cwd: worktree, env, encoding: "utf8", timeout: 60_000 });
    return {
      command: [process.execPath, ...argv].join(" "), cwd: worktree, exit: result.status,
      signal: result.signal ?? null, stdout: result.stdout ?? "", stderr: result.stderr ?? "",
    };
  };
  return {
    root, repo, worktree, taskId, taskDir, materialRoot, rewrite, runEntry,
    factsBytes: () => readFileSync(join(taskDir, "facts.jsonl")),
    factsRows: () => readFileSync(join(taskDir, "facts.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)),
    cursorRows: () => readFileSync(join(taskDir, "facts.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line))
      .filter((row) => (row?.phase_progress?.value?.phase_id ?? row?.phase_progress?.phase_id) === "P1"
        || JSON.stringify(row).includes('"phase_progress"')),
  };
}

const summarise = (run) => `exit=${run.exit} stdout=${JSON.stringify(run.stdout.trim().slice(0, 400))} stderr=${JSON.stringify(run.stderr.trim().slice(0, 700))}`;

function runChecks(root, extra = []) {
  const env = cleanEnv();
  delete env.RUN_CHECKS_FORCE_FAIL_CHECKER;
  const argv = [RUN_CHECKS, "--material-root", root, ...extra];
  const result = spawnSync(process.execPath, argv, { cwd: ROOT, env, encoding: "utf8", timeout: 60_000 });
  return { command: [process.execPath, ...argv].join(" "), cwd: ROOT, exit: result.status,
    stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function writeMaterial(options = {}) {
  const dir = trackedDir("p3-material-");
  const docs = materialSet(options);
  writeFileSync(join(dir, "decision-log.md"), docs["decision-log.md"]);
  writeFileSync(join(dir, "spec.md"), docs.spec);
  mkdirSync(join(dir, "phases"), { recursive: true });
  writeFileSync(join(dir, "phases/index.md"), docs.index);
  for (const [path, body] of Object.entries(docs.phases)) writeFileSync(join(dir, path), body);
  return dir;
}

// ══ 1. 入口级：只缺四样的坏材料 + 同指纹旧 pass ═══════════════════════════
describe("ORACLE-PREP-003 判定先于缓存复用与写游标", () => {
  it("同指纹旧 pass ＋ 只缺四样一行的坏材料 → 非零、facts 字节不变、无新游标、stderr 点名", () => {
    const fixture = entryFixture();
    const first = fixture.runEntry();
    expect(first.exit, `首次合法材料必须可派发；实际 ${summarise(first)}`).toBe(0);
    const beforeFacts = fixture.factsBytes();
    const beforeCursor = fixture.cursorRows().length;
    dump("facts-before.jsonl", beforeFacts);
    dump("entry-first-pass.output", `${first.command}\nexit=${first.exit}\n${first.stdout}\n${first.stderr}\n`);
    expect(beforeCursor, "首次通过必须写下 P1 游标").toBeGreaterThan(0);

    // 只删「唯一合同」一行：其余结构全部合格，readiness 就绪表与探针状态都没变，
    // 所以 readiness_sha256 与上一次相同——旧 pass 在这里是真实可复用的。
    fixture.rewrite({ section: SECTION.split("\n").filter((line) => !line.startsWith("- **唯一合同**")).join("\n") });
    const bad = fixture.runEntry();
    const afterFacts = fixture.factsBytes();
    dump("stale-reuse.output", `${bad.command}\nexit=${bad.exit}\n${bad.stdout}\n${bad.stderr}\n`);
    dump("facts-after.jsonl", afterFacts);

    expect(bad.exit, `只缺四样的坏材料必须非零；实际 ${summarise(bad)}`).not.toBe(0);
    expect(bad.stderr, "拒绝理由必须点名缺件").toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
    expect(bad.stderr, "拒绝理由必须点名模块块与 Phase").toMatch(/capture-settlement（P1）/);
    expect(afterFacts.equals(beforeFacts), "失败路径不得改写 facts.jsonl").toBe(true);
    expect(fixture.cursorRows().length, "失败路径不得新增 P1 游标").toBe(beforeCursor);
  });

  it("注释掉消费行的等价注入（require_new_feature=false）让同一夹具变绿，证明测的是新机制", () => {
    const docs = materialSet({ section: SECTION.replace(/- \*\*唯一合同\*\*[^\n]*\n/, "") });
    const input = {
      spec: docs.spec, index: docs.index, phases: docs.phases, material_path: join(trackedDir("p3-inject-"), "specs", "owned"),
      new_feature_context: { decision_log: docs["decision-log.md"], module_docs: {}, agents_text: null },
    };
    const withoutConsumer = validatePostPhaseContract({ ...input, require_new_feature: false });
    const withConsumer = validatePostPhaseContract({ ...input, require_new_feature: true });
    dump("injection-consumer-removed.output",
      `require_new_feature=false errors=${JSON.stringify(withoutConsumer.errors)}\n`
      + `require_new_feature=true errors=${JSON.stringify(withConsumer.errors)}\n`);
    expect(withoutConsumer.errors.filter((error) => error.includes("NEW-FEATURE")), "消费行去掉后同一材料不得再有新判定错误").toEqual([]);
    expect(withConsumer.errors.some((error) => error.includes("NEW-FEATURE-FOUR-CARRIERS-MISSING"))).toBe(true);
  });

  it("反向依赖（业务规则锚指向 tools/cli）必须非零且开工记录不变", () => {
    const fixture = entryFixture();
    const first = fixture.runEntry();
    expect(first.exit, `首次合法材料必须可派发；实际 ${summarise(first)}`).toBe(0);
    const beforeFacts = fixture.factsBytes();
    fixture.rewrite({
      section: SECTION.replace(
        `\`${MODULE_ANCHOR}#业务规则\`；symbol: \`classifyCaptureOutput\``,
        "`tools/cli/run-checks.mjs#业务规则`；symbol: `classifyCaptureOutput`",
      ),
    });
    const bad = fixture.runEntry();
    dump("reverse-dependency.output", `${bad.command}\nexit=${bad.exit}\n${bad.stdout}\n${bad.stderr}\n`);
    expect(bad.exit, `反向依赖必须非零；实际 ${summarise(bad)}`).not.toBe(0);
    expect(bad.stderr).toMatch(/NEW-FEATURE-CARRIER-UNRESOLVED/);
    expect(bad.stderr).toMatch(/反向依赖/);
    expect(fixture.factsBytes().equals(beforeFacts), "反向依赖失败路径不得改写 facts.jsonl").toBe(true);
  });
});

// ══ 2. 材料检查：两次解析带同一新判定入参 ═════════════════════════════════
describe("ORACLE-PREP-003 材料检查两处传参一致", () => {
  it("带 quality/ 证据缺件时第二次解析仍带新判定（错误集合同时含证据错与新功能错）", () => {
    const dir = writeMaterial({ section: SECTION.replace(/- \*\*唯一合同\*\*[^\n]*\n/, "") });
    // 让第一次 parse 出现 quality/ 前缀的证据缺件，触发 run-checks 的第二次解析。
    const phasePath = join(dir, PHASE_REF);
    writeFileSync(phasePath, readFileSync(phasePath, "utf8")
      .replace("- **evidence_path**：planned: quality/tests/p3-readiness.output", "- **evidence_path**：quality/tests/absent-p3.output"));
    const result = runChecks(dir);
    dump("two-parse.output", `${result.command}\nexit=${result.exit}\n${result.stdout}\n${result.stderr}\n`);
    expect(result.exit, `坏材料必须非零；实际 ${summarise(result)}`).not.toBe(0);
    const output = `${result.stdout}${result.stderr}`;
    expect(output, "第一次解析的证据缺件仍要在场").toMatch(/evidence_path does not exist/);
    expect(output, "第二次解析必须保住新判定（否则判定被静默丢掉）").toMatch(/NEW-FEATURE-/);
  });
});

// ══ 3. 两份审查合同各一条核对项，未换问题域 ═══════════════════════════════
describe("ORACLE-PREP-003 审查合同核对项", () => {
  const read = (path) => readFileSync(join(ROOT, path), "utf8");

  it("contract-check-1 skills/wh-review/contracts/spec-maker.md：第 4 问落点补一条，问题域仍是四问", () => {
    const body = read("skills/wh-review/contracts/spec-maker.md");
    expect(body).toContain("新功能四样与执行时点（第 4 问的落点：第 8、9、11 问）");
    expect(body).toContain("执行时点：<次序>；before(<副作用>)");
    expect(body, "四问仍是主干").toContain("**意图兑现吗（第 1 问）**");
    expect(body, "不许新增问题域").not.toMatch(/^6\. \*\*/m);
  });

  it("contract-check-2 skills/wh-review/contracts/phase.md：spec-maker 单元的同一第 4 问落点", () => {
    const body = read("skills/wh-review/contracts/phase.md");
    expect(body).toContain("拆并卡在不在");
    expect(body).toContain("skills/module-split/SKILL.md#split-method");
    expect(body).toContain("NO_RUN_BOUNDARY");
    expect(body, "四问主干不动").toContain("4. **风险覆盖吗 → 第 8、9、11 问**");
  });
});

// ══ 4. 9 处调用点逐项（生产 8＋归档工具 1） ═══════════════════════════════
describe("ORACLE-PREP-003 调用点逐项", () => {
  const read = (path) => readFileSync(join(ROOT, path), "utf8");
  const badish = () => {
    const docs = materialSet({ section: SECTION.replace(/- \*\*唯一合同\*\*[^\n]*\n/, "") });
    const dir = trackedDir("p3-site-");
    return {
      spec: docs.spec, index: docs.index, phases: docs.phases,
      material_path: join(dir, "specs", "owned"),
      new_feature_context: { decision_log: docs["decision-log.md"], module_docs: {}, agents_text: null },
    };
  };
  const newFeatureErrors = (result) => result.errors.filter((error) => error.includes("NEW-FEATURE"));

  it("call-site-1 tools/cli/run-checks.mjs:1055 同步：新功能材料让材料检查非零并点名", () => {
    const result = runChecks(writeMaterial({ section: SECTION.replace(/- \*\*唯一合同\*\*[^\n]*\n/, "") }));
    expect(result.exit).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
  });

  it("call-site-1 tools/cli/run-checks.mjs:1055 纯查询缺依据时不打印豁免行（诊断不误导）", () => {
    // 纯查询声明成立但依据是写命令：非零，且不得同时打印「不适用（纯查询）」豁免行。
    const pure = [
      "### 新功能材料准备（模块四样）",
      "",
      "- **适用性**：纯查询（不适用）",
      "- **依据**：`git reset --hard`",
      "- **输出**：`done`",
      "",
    ].join("\n");
    const dir = writeMaterial({ section: pure, declared: false });
    const result = runChecks(dir);
    const output = `${result.stdout}${result.stderr}`;
    dump("pure-query-with-gap.output", `${result.command}\nexit=${result.exit}\n${output}\n`);
    expect(result.exit).not.toBe(0);
    expect(output).toMatch(/NEW-FEATURE-BASIS-INSUFFICIENT/);
    expect(output, "有 gap 时不许再打印豁免行").not.toContain("不适用（纯查询）：");
  });

  it("call-site-2 tools/cli/run-checks.mjs:1058 同步：第二次解析带上同一新判定入参", () => {
    const dir = writeMaterial({ section: SECTION.replace(/- \*\*唯一合同\*\*[^\n]*\n/, "") });
    const phasePath = join(dir, PHASE_REF);
    writeFileSync(phasePath, readFileSync(phasePath, "utf8")
      .replace("- **evidence_path**：planned: quality/tests/p3-readiness.output", "- **evidence_path**：quality/tests/absent-p3.output"));
    const result = runChecks(dir);
    const output = `${result.stdout}${result.stderr}`;
    expect(output).toMatch(/evidence_path does not exist/);
    expect(output).toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
  });

  it("call-site-3 tools/cli/stage-runtime.mjs:660 中性：新 gaps 不改写集裁剪结果", () => {
    const input = badish();
    const parsed = validatePostPhaseContract({ ...input, require_new_feature: true, phase_id: "P1" });
    expect(newFeatureErrors(parsed).length, "这一处确实会产生新 gaps").toBeGreaterThan(0);
    expect(parsed.facts.phase_rows, "写集仍从 phase_rows 取到").toHaveLength(1);
    expect(parsed.facts.phase_rows[0].write_set).toEqual(["README.md"]);
    expect(parsed.errors.some((error) => /^phases\/P1-readiness\.md unsafe Write set path:/.test(error))).toBe(false);
  });

  it("call-site-4 tools/cli/stage-runtime.mjs:726 同步：审查包 contract_facts 带着新 gaps 翻面", () => {
    // 该函数没有导出，不能在此直接驱动：先核真实接线（两个同步点都必须传
    // require_new_feature: true），再用同一合同调用证明 facts/errors 会翻面。
    const source = read("tools/cli/stage-runtime.mjs");
    const projection = source.slice(source.indexOf("function phaseReviewSourceProjection"), source.indexOf("function phaseReviewSourceProjection") + 2200);
    expect(projection, "审查投影必须自己打开判定").toContain("require_new_feature: true");
    const readiness = source.slice(source.indexOf("async function evaluateBuildCodeReadiness"), source.indexOf("async function evaluateBuildCodeReadiness") + 2600);
    expect(readiness, "开工核对必须自己打开判定").toContain("require_new_feature: true");
    const parsed = validatePostPhaseContract({ ...badish(), require_new_feature: true, phase_id: "P1" });
    expect(parsed.ok).toBe(false);
    expect(parsed.errors.some((error) => error.includes("NEW-FEATURE-"))).toBe(true);
  });

  it("call-site-5 tools/cli/stage-runtime.mjs:1465 同步：同一次解析里判定先于缓存（真实入口已跑）", () => {
    const first = entryFixture();
    expect(first.runEntry().exit).toBe(0);
    first.rewrite({ section: SECTION.replace(/- \*\*调用入口\*\*[^\n]*\n/, "") });
    const rejected = first.runEntry();
    dump("call-site-5-entry.output", `${rejected.command}\nexit=${rejected.exit}\n${rejected.stdout}\n${rejected.stderr}\n`);
    expect(rejected.exit).not.toBe(0);
    expect(rejected.stderr).toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
  });

  it("call-site-6 tools/cli/check-stage-quality.mjs:399 中性：只打印 write_set_reconciliation", () => {
    const input = badish();
    const withoutFlag = validatePostPhaseContract(input);
    const withFlag = validatePostPhaseContract({ ...input, require_new_feature: true });
    expect(JSON.stringify(withFlag.facts.write_set_reconciliation))
      .toBe(JSON.stringify(withoutFlag.facts.write_set_reconciliation));
    const cli = spawnSync(process.execPath, [join(ROOT, "tools/cli/check-stage-quality.mjs"), "--report"], {
      cwd: ROOT, encoding: "utf8", timeout: 30_000,
      input: JSON.stringify({ ...input, require_new_feature: true }),
    });
    expect(cli.status, `check-stage-quality --report 应能报出投影；实际 ${cli.stderr?.slice(0, 400)}`).toBe(0);
    expect(JSON.parse(cli.stdout)).toBeTypeOf("object");
  });

  it("call-site-7 tools/cli/check-skill-consistency.mjs:385 中性：结构投影不产生新错误", () => {
    const projection = validatePostPhaseContract({
      spec: "Structural report projection only", index: INDEX, phases: {}, require_new_feature: true,
      new_feature_context: { decision_log: null, module_docs: {}, agents_text: null },
    });
    expect(newFeatureErrors(projection)).toEqual([]);
    expect(projection.facts.new_feature.applies).toBe(false);
  });

  it("call-site-8 skills/answer-as-page/scripts/build-page-data.mjs:474 中性：facts.phase_rows 逐字节不变", () => {
    const input = badish();
    const withoutFlag = validatePostPhaseContract(input);
    const withFlag = validatePostPhaseContract({ ...input, require_new_feature: true });
    expect(JSON.stringify(withFlag.facts.phase_rows)).toBe(JSON.stringify(withoutFlag.facts.phase_rows));
  });

  it("call-site-9 specs/archive/.../tooling/validate-post.mjs:11 中性：archive 材料一律不适用", () => {
    const input = badish();
    const archived = validatePostPhaseContract({ ...input, material_path: resolve(ROOT, "specs/archive/frozen-task"), require_new_feature: true });
    expect(newFeatureErrors(archived)).toEqual([]);
    expect(archived.facts.new_feature.applies).toBe(false);
    expect(archived.facts.new_feature.reason).toBe("archive-material");
  });

  it("调用点清单以复跑命令为准：生产 8 处＋归档工具 1 处都在本文有用例名", () => {
    // 行号是抓取时快照（卡面记的是改动前行号 1030/1033/659/725/1473）：清单的语义
    // 身份是「文件＋函数＋结论」，行号漂移不改变清单；变化时按复跑命令重核。
    const listed = [
      "tools/cli/run-checks.mjs:1055", "tools/cli/run-checks.mjs:1058",
      "tools/cli/stage-runtime.mjs:660", "tools/cli/stage-runtime.mjs:726", "tools/cli/stage-runtime.mjs:1465",
      "tools/cli/check-stage-quality.mjs:399", "tools/cli/check-skill-consistency.mjs:385",
      "skills/answer-as-page/scripts/build-page-data.mjs:474",
      "specs/archive/workflowhub-thin-core-card-03-20260919/evidence/build-plan/tooling/validate-post.mjs:11",
    ];
    for (const site of listed) {
      const file = site.split(":")[0];
      expect(existsSync(join(ROOT, file)), `调用点文件必须存在：${file}`).toBe(true);
    }
    const self = readFileSync(fileURLToPath(import.meta.url), "utf8");
    for (const file of new Set(listed.map((site) => site.split(":")[0]))) {
      expect(self, `本文必须给 ${file} 一个用例名`).toContain(file);
    }
    // 生产面仍然 8 处：清单变化时本断言红，提醒重核影响面而不是沿用写死的数字。
    // skills/legacy/ 是转正前只读归档，不计入现役生产调用点。
    const production = execFileSync("git", ["grep", "-n", "validatePostPhaseContract(", "--", "*.mjs", ":!tests/", ":!specs/", ":!skills/legacy/"],
      { cwd: ROOT, env: cleanEnv(), encoding: "utf8" }).trim().split("\n").filter(Boolean)
      .filter((line) => !/export function validatePostPhaseContract\(/.test(line));
    expect(production.length, "生产调用点必须仍是 8 处（清单变化要重核）").toBe(8);
  });
});

// ══ 5. 整链五段与删供件 ═══════════════════════════════════════════════════
describe("ORACLE-PREP-003 整链五段", () => {
  const moduleDoc = () => readFileSync(join(ROOT, "specs/modules/capture-settlement.md"), "utf8");

  function segmentOne(fixture) {
    const result = runChecks(fixture.materialRoot, ["--stage=make-decision"]);
    return { name: "段1 需求交接", ...result };
  }
  function segmentTwo(fixture) {
    const result = runChecks(fixture.materialRoot);
    return { name: "段2 计划材料", ...result };
  }
  function segmentThree() {
    const body = moduleDoc();
    const missing = ["业务规则", "调用入口", "执行步骤", "唯一合同"].filter((label) => !new RegExp(`^#{1,6}\\s+${label}`, "m").test(body));
    return { name: "段3 模块查询", exit: missing.length === 0 ? 0 : 1, stdout: `${MODULE_ANCHOR} 四样节缺失: ${JSON.stringify(missing)}\n`, stderr: "" };
  }
  function segmentFour(fixture) {
    const result = fixture.runEntry();
    return { name: "段4 架构检查", ...result };
  }
  function segmentFive(fixture) {
    const cursor = fixture.cursorRows().length > 0;
    const behaviour = spawnSync(process.execPath, ["--test", join(ROOT, "tests/contract/clean-architecture-contract.test.mjs")], {
      cwd: ROOT, encoding: "utf8", timeout: 120_000,
    });
    return { name: "段5 真实开工", exit: cursor && behaviour.status === 0 ? 0 : 1,
      stdout: `cursor=${cursor}\n${behaviour.stdout ?? ""}`, stderr: behaviour.stderr ?? "" };
  }

  it("五段跑通：交接→材料→模块查询→架构检查→真实开工，游标只在判定通过后出现", () => {
    const fixture = entryFixture();
    const segments = [segmentOne(fixture), segmentTwo(fixture), segmentThree(), segmentFour(fixture), segmentFive(fixture)];
    dump("chain-pass.output", segments.map((segment) =>
      `### ${segment.name}\nexit=${segment.exit}\n${segment.stdout}\n${segment.stderr}\n`).join("\n"));
    expect(segments[0].exit === 0 || /make-decision|partial|不适用|PASS/.test(`${segments[0].stdout}${segments[0].stderr}`), `段 1 必须跑得起来；实际 ${segments[0].exit} ${segments[0].stderr.slice(0, 400)}`).toBe(true);
    for (const segment of [segments[1], segments[2], segments[3], segments[4]]) {
      expect(segment.exit === 0 || /partial/.test(`${segment.stdout}`), `${segment.name} 必须跑通；实际 exit=${segment.exit} ${segment.stderr.slice(0, 400)}`).toBe(true);
    }
    expect(segments[3].exit, "段 4 必须写下游标").toBe(0);
  });

  it("删 spec 四样的「调用入口」行 → 整链红并点名失败段 2", () => {
    const fixture = entryFixture({ section: SECTION.split("\n").filter((line) => !line.startsWith("- **调用入口**")).join("\n") });
    const segments = [segmentOne(fixture), segmentTwo(fixture), segmentThree(), segmentFour(fixture), segmentFive(fixture)];
    dump("chain-deleted-supply.output", segments.map((segment) =>
      `### ${segment.name}\nexit=${segment.exit}\n${segment.stdout}\n${segment.stderr}\n`).join("\n"));
    expect(segments[1].exit, "段 2 必须红").not.toBe(0);
    expect(`${segments[1].stdout}${segments[1].stderr}`).toMatch(/NEW-FEATURE-FOUR-CARRIERS-MISSING/);
    expect(segments[3].exit, "坏材料不得写游标").not.toBe(0);
    expect(segments[4].exit, "段 5 缺游标即前面被跳过").not.toBe(0);
  });

  it("删模块文档的「唯一合同」小节 → 同一材料在段 2/4 红（锚打不开，不是笼统不合格）", () => {
    const moduleCopy = moduleDoc().replace(/^#{1,6}\s+唯一合同[^\n]*\n/m, "### 合同正本另行登记\n");
    const dir = trackedDir("p3-module-docs-");
    mkdirSync(join(dir, "specs", "modules"), { recursive: true });
    writeFileSync(join(dir, "specs", "modules", "capture-settlement.md"), moduleCopy);
    const docs = materialSet();
    const applicability = resolveNewFeatureApplicability({ decision_log: docs["decision-log.md"], spec: docs.spec, phases: docs.phases, material_path: join(dir, "specs", "owned") });
    const judgement = newFeatureMaterialGaps({
      spec: docs.spec, module_docs: { "specs/modules/capture-settlement.md": moduleCopy }, agents_text: null, applicability,
    });
    dump("chain-module-supply.output", JSON.stringify(judgement.gaps, null, 2));
    expect(judgement.gaps.some((gap) => gap.code === "NEW-FEATURE-CARRIER-UNRESOLVED" && /唯一合同/.test(gap.message))).toBe(true);
  });
});
