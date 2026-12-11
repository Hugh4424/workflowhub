// P3 复杂新功能材料准备：四样承载位＋规则执行时点＋适用性三源。
// 合同：runtime/stage/new-feature-material.mjs 的三个导出，经
// runtime/stage/stage-content-contracts.mjs 的 require_new_feature 消费。
//
// 判定器身份（本文件是唯一断言位置）：
//   ORACLE-PREP-001 —— 四样与执行时点：缺件／缺时点／时点置后各非零并点名；
//   ORACLE-PREP-002 —— 适用性三源：伪查询红、旧材料不假红、启用范围内无声明非零。
//
// RED 目标失败：改动前 runtime/stage/new-feature-material.mjs 不存在、合同不认
// require_new_feature，本文件第一条断言即失败（不是导入失败，是文件缺失断言）。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { validatePostPhaseContract } from "../../runtime/stage/stage-content-contracts.mjs";

const ORACLE_PREP_001 = "ORACLE-PREP-001";
const ORACLE_PREP_002 = "ORACLE-PREP-002";
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MODULE_PATH = "runtime/stage/new-feature-material.mjs";

// 动态导入：目标文件缺失时失败必须落在具名断言上（换断言说「判定模块必须先建出来」），
// 不是 module-not-found 的装置崩溃。
const MODULE = await import("../../runtime/stage/new-feature-material.mjs")
  .catch((error) => ({ __import_error: error }));
function api() {
  assert.equal(MODULE.__import_error, undefined,
    `${MODULE_PATH} 必须存在且可导入（当前：${MODULE.__import_error?.code ?? MODULE.__import_error?.message ?? "ok"}）`);
  return MODULE;
}
const codesOf = () => api().NEW_FEATURE_CODES;

// ── 夹具：一个按四样填好的最小材料形状（只有本判定看的那几段文本） ───────────
const MODULE_DOC_HEAD = [
  "# 捕获输出复用（capture-settlement）模块文档",
  "",
  "### 业务规则 → domain 符号",
  "",
  "- `classifyCaptureOutput`：复用判定的唯一分类器（`src/capture-settlement/domain/reuse-rule.mjs`）。",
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

const SECTION = [
  "### 新功能材料准备（模块四样）",
  "",
  "#### capture-settlement（P3）",
  "",
  "- **业务规则**：`specs/modules/capture-settlement.md#业务规则`；symbol: `classifyCaptureOutput`",
  "- **调用入口**：`specs/modules/capture-settlement.md#调用入口`；symbol: `verify --action=execute`；执行时点：先取数、再判断（`captureOutputSettlement`）；before(`settleOutputReference`)",
  "- **执行步骤**：`specs/modules/capture-settlement.md#执行步骤`；symbol: `captureOutputSettlement`",
  "- **唯一合同**：`specs/modules/capture-settlement.md#唯一合同`；symbol: `CAPTURE_SETTLEMENT_CONTRACT`",
  "",
].join("\n");

const SPEC = [
  "# Spec（夹具）",
  "- **FR-PREP-001**：四样承载位。",
  "- **AC-PREP-001**：缺件非零。",
  "",
  "## 实现设计（全局权威）",
  "### 需求到阶段追踪",
  "",
  "| 来源 | FR | AC | Phase | oracle |",
  "| --- | --- | --- | --- | --- |",
  "| R-13 | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |",
  "",
  "### 代码锚点",
  "",
  "`README.md`",
  "",
  "### 接口与失败语义",
  "",
  "缺件非零。",
  "",
  "### 全局验证策略",
  "",
  "`node --test tests/owned.test.mjs`",
  "",
  SECTION,
].join("\n");

const oldSpec = SPEC.replace(SECTION, "");
const phase = (sourceLine) => [
  "# Phase P3 — 夹具",
  "## L1 — Contract",
  "### T001 — 交付",
  "",
  `- **Source / FR / AC**：${sourceLine}`,
  "",
].join("\n");

const decisionLog = (line) => `# 决策日志（夹具）\n\n- **新功能适用性**：${line}\n`;

function material(overrides = {}) {
  return {
    spec: SPEC,
    phases: { "phases/P3-fixture.md": phase("R-13 / FR-PREP-001 / AC-PREP-001") },
    decision_log: decisionLog("适用（复杂新功能材料准备）"),
    material_path: "/tmp/t004-fixture-material",
    module_docs: { "specs/modules/capture-settlement.md": MODULE_DOC_HEAD },
    agents_text: "## 核心模块\n\n| 模块 | 业务用途 |\n| --- | --- |\n| capture-settlement | 捕获输出复用 |\n",
    ...overrides,
  };
}

function judge(overrides = {}) {
  const input = material(overrides);
  const applicability = api().resolveNewFeatureApplicability(input);
  const result = api().newFeatureMaterialGaps({ ...input, applicability });
  return { input, applicability, result };
}

const codes = (result) => result.gaps.map((gap) => gap.code);
const messages = (result) => result.gaps.map((gap) => gap.message).join("\n");

// ── 0. 判定器自身的形状 ──────────────────────────────────────────────────
test("ORACLE-PREP-001: 判定模块为零 import 纯判断，三个导出符号在场", () => {
  const path = join(ROOT, MODULE_PATH);
  assert.ok(existsSync(path), `目标文件必须先建出来：${MODULE_PATH}`);
  const body = readFileSync(path, "utf8");
  assert.equal((body.match(/^\s*import\b/gm) ?? []).length, 0, "纯判断模块不许 import");
  assert.equal((body.match(/^\s*export\s+default\b/gm) ?? []).length, 0, "不许默认导出");
  assert.equal(typeof api().resolveNewFeatureApplicability, "function");
  assert.equal(typeof api().newFeatureMaterialGaps, "function");
  assert.deepEqual(Object.keys(codesOf()).sort(), [
    "BASIS_INSUFFICIENT",
    "CARRIER_UNRESOLVED",
    "EXECUTION_POINT_AFTER_SIDE_EFFECT",
    "EXECUTION_POINT_MISSING",
    "FOUR_CARRIERS_MISSING",
    "MIXED",
  ].sort());
  assert.equal(codesOf().FOUR_CARRIERS_MISSING, "NEW-FEATURE-FOUR-CARRIERS-MISSING");
  assert.equal(codesOf().CARRIER_UNRESOLVED, "NEW-FEATURE-CARRIER-UNRESOLVED");
  assert.equal(codesOf().EXECUTION_POINT_MISSING, "NEW-FEATURE-EXECUTION-POINT-MISSING");
  assert.equal(codesOf().EXECUTION_POINT_AFTER_SIDE_EFFECT, "NEW-FEATURE-EXECUTION-POINT-AFTER-SIDE-EFFECT");
  assert.equal(codesOf().BASIS_INSUFFICIENT, "NEW-FEATURE-BASIS-INSUFFICIENT");
  assert.equal(codesOf().MIXED, "NEW-FEATURE-MIXED");
});

// ── 1. 正例：四样＋执行时点齐，零 gap ─────────────────────────────────────
test("ORACLE-PREP-001: 四样与执行时点齐的模块块产生零 gap，并点名块与 Phase", () => {
  const { applicability, result } = judge();
  assert.equal(applicability.applies, true, "声明成立必须判适用");
  assert.deepEqual(codes(result), [], messages(result));
  assert.equal(result.blocks.length, 1);
  assert.equal(result.blocks[0].module, "capture-settlement");
  assert.equal(result.blocks[0].phase, "P3");
  assert.deepEqual(result.blocks[0].missing, []);
});

// ── 2. 逐件删除：四样缺任一行各自非零并点名 ─────────────────────────────
for (const label of ["业务规则", "调用入口", "执行步骤", "唯一合同"]) {
  test(`ORACLE-PREP-001: 删「${label}」行必须红并点名该模块块、行与 Phase`, () => {
    const spec = SPEC.split("\n").filter((line) => !line.startsWith(`- **${label}**`)).join("\n");
    const { result } = judge({ spec });
    assert.ok(codes(result).includes(codesOf().FOUR_CARRIERS_MISSING), messages(result));
    const gap = result.gaps.find((item) => item.code === codesOf().FOUR_CARRIERS_MISSING);
    assert.equal(gap.field, label);
    assert.equal(gap.block, "capture-settlement（P3）");
    assert.equal(gap.phase, "P3");
    assert.ok(gap.owner && gap.owner.length > 0, "gap 必须给 owner");
    assert.match(gap.message, /capture-settlement（P3）/);
    assert.match(gap.message, /P3/);
    assert.match(gap.message, /计划作者|owner/);
  });
}

// ── 3. 缺执行时点 / 时点置后 ─────────────────────────────────────────────
test("ORACLE-PREP-001: 删掉「执行时点」半句必须红（EXECUTION-POINT-MISSING）", () => {
  const spec = SPEC.replace("；执行时点：先取数、再判断（`captureOutputSettlement`）；before(`settleOutputReference`)", "");
  const { result } = judge({ spec });
  assert.deepEqual(codes(result), [codesOf().EXECUTION_POINT_MISSING], messages(result));
  assert.match(messages(result), /调用入口/);
  assert.match(messages(result), /P3/);
});

test("ORACLE-PREP-001: 时点写成 after(...) 必须红（EXECUTION-POINT-AFTER-SIDE-EFFECT）", () => {
  const spec = SPEC.replace("before(`settleOutputReference`)", "after(`settleOutputReference`)");
  const { result } = judge({ spec });
  assert.deepEqual(codes(result), [codesOf().EXECUTION_POINT_AFTER_SIDE_EFFECT], messages(result));
  assert.match(messages(result), /after/);
});

test("ORACLE-PREP-001: before(...) 里的副作用符号解析不到也红（缺时点事实）", () => {
  const spec = SPEC.replace("before(`settleOutputReference`)", "before(`不存在的副作用符号`)");
  const { result } = judge({ spec });
  assert.ok(codes(result).includes(codesOf().EXECUTION_POINT_MISSING), messages(result));
});

test("ORACLE-PREP-001: 「开工后」这类通称不算执行时点", () => {
  const spec = SPEC.replace("执行时点：先取数、再判断（`captureOutputSettlement`）；before(`settleOutputReference`)", "执行时点：开工后");
  const { result } = judge({ spec });
  assert.deepEqual(codes(result), [codesOf().EXECUTION_POINT_MISSING], messages(result));
});

// ── 4. 锚不可解析 / 未标准化模块 / 反向依赖 ─────────────────────────────
test("ORACLE-PREP-001: 锚指向不存在的模块文档小节必须红（CARRIER-UNRESOLVED）", () => {
  const spec = SPEC.replace(
    "`specs/modules/capture-settlement.md#唯一合同`",
    "`specs/modules/不存在.md#四样`",
  );
  const { result } = judge({ spec });
  assert.ok(codes(result).includes(codesOf().CARRIER_UNRESOLVED), messages(result));
  assert.match(messages(result), /唯一合同/);
});

test("ORACLE-PREP-001: 模块文档小节被删后同一锚必须红", () => {
  const module_docs = {
    "specs/modules/capture-settlement.md": MODULE_DOC_HEAD.replace("### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT", "### 合同正本"),
  };
  const { result } = judge({ module_docs });
  assert.ok(codes(result).includes(codesOf().CARRIER_UNRESOLVED), messages(result));
});

test("ORACLE-PREP-001: 未标准化模块按 AGENTS.md#核心模块＋旧改入口 T005 合法，删 T005 必须红", () => {
  const block = [
    "#### legacy-module（P4）",
    "",
    "- **业务规则**：`AGENTS.md#核心模块`；symbol: `legacyRule`；旧改入口：T005",
    "- **调用入口**：`AGENTS.md#核心模块`；symbol: `legacyEntry`；旧改入口：T005；执行时点：判断后写回；before(`settleOutputReference`)",
    "- **执行步骤**：`AGENTS.md#核心模块`；symbol: `legacyUse`；旧改入口：T005",
    "- **唯一合同**：`AGENTS.md#核心模块`；symbol: `LEGACY_CONTRACT`；旧改入口：T005",
    "",
  ].join("\n");
  // 整块替换：只换标题会把原四行留在同一个模块块里，测不到未标准化分支。
  const spec = SPEC.replace(/#### capture-settlement（P3）\n[\s\S]*$/, block);
  const ok = judge({ spec });
  assert.deepEqual(codes(ok.result), [], messages(ok.result));

  const removed = spec.replace(/；旧改入口：T005/g, "");
  const bad = judge({ spec: removed });
  assert.ok(codes(bad.result).includes(codesOf().CARRIER_UNRESOLVED), messages(bad.result));
});

test("ORACLE-PREP-001: 业务规则指向 CLI/记录适配器属反向依赖，必须红", () => {
  const spec = SPEC.replace(
    "`specs/modules/capture-settlement.md#业务规则`；symbol: `classifyCaptureOutput`",
    "`tools/cli/run-checks.mjs#业务规则`；symbol: `classifyCaptureOutput`",
  );
  const { result } = judge({ spec });
  assert.ok(codes(result).includes(codesOf().CARRIER_UNRESOLVED), messages(result));
  assert.match(messages(result), /反向依赖|reverse/);
});

// ── 5. 适用性三源 ───────────────────────────────────────────────────────
test("ORACLE-PREP-002: 决策日志声明即适用", () => {
  const { applicability } = judge({ decision_log: decisionLog("适用（复杂新功能）") });
  assert.equal(applicability.applies, true);
  assert.equal(applicability.basis.decision_log, "new-feature");
});

test("ORACLE-PREP-002: spec 追踪行声明即适用", () => {
  const spec = SPEC.replace(
    "| R-13 | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |",
    "| R-13（新功能） | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |",
  );
  const { applicability } = judge({ spec, decision_log: "# 决策日志\n" });
  assert.equal(applicability.applies, true);
  assert.equal(applicability.basis.spec_trace, "new-feature");
});

test("ORACLE-PREP-002: Phase Task 来源行声明即适用", () => {
  const { applicability } = judge({
    decision_log: "# 决策日志\n",
    phases: { "phases/P3-fixture.md": phase("R-13（新功能／业务判断） / FR-PREP-001 / AC-PREP-001") },
  });
  assert.equal(applicability.applies, true);
  assert.equal(applicability.basis.phase_task, "new-feature");
});

test("ORACLE-PREP-002: 三源皆无声明的旧材料（非 archive）判不适用且零 gap", () => {
  const { applicability, result } = judge({ spec: oldSpec, decision_log: "# 决策日志（旧）\n\n任务：普通任务。\n" });
  assert.equal(applicability.applies, false);
  assert.equal(applicability.reason, "no-declaration");
  assert.deepEqual(codes(result), []);
});

test("ORACLE-PREP-002: 非 archive 路径上的旧材料副本仍判不适用（定值断言）", () => {
  const { applicability } = judge({
    spec: oldSpec,
    decision_log: "# 决策日志（旧）\n",
    material_path: "specs/plain-task-copy",
  });
  assert.equal(applicability.applies, false);
});

test("ORACLE-PREP-002: archive 材料一律不适用、零 gap", () => {
  const { applicability, result } = judge({ material_path: "/tmp/x/specs/archive/frozen-task" });
  assert.equal(applicability.applies, false);
  assert.equal(applicability.reason, "archive-material");
  assert.deepEqual(codes(result), []);
});

test("ORACLE-PREP-002: 启用范围内（有四样节）三源皆无声明必须红 BASIS-INSUFFICIENT", () => {
  const { applicability, result } = judge({ decision_log: "# 决策日志\n" });
  assert.equal(applicability.applies, true);
  assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), messages(result));
  assert.match(messages(result), /适用性依据|BASIS-INSUFFICIENT/);
});

test("ORACLE-PREP-002: 删掉声明不能绕过——四样节仍在就必须 BASIS-INSUFFICIENT 非零", () => {
  const declared = judge({ decision_log: decisionLog("适用") });
  assert.equal(declared.applicability.applies, true);
  const deleted = judge({ decision_log: "# 决策日志\n" });
  assert.equal(deleted.applicability.applies, true, "删声明后仍在启用范围内");
  assert.ok(codes(deleted.result).includes(codesOf().BASIS_INSUFFICIENT));
});

test("ORACLE-PREP-002: 声明模糊（待定／不确定）等同无声明，必须 BASIS-INSUFFICIENT", () => {
  const { result } = judge({ decision_log: decisionLog("待定") });
  assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), messages(result));
});

test("ORACLE-PREP-002: 伪查询（自报纯查询而追踪行要求业务判断）必须红 NEW-FEATURE-MIXED", () => {
  const pureSection = [
    "### 新功能材料准备（模块四样）",
    "",
    "- **适用性**：纯查询（不适用）",
    "- **依据**：`node tools/cli/rule-tables.mjs lookup --domain backend`",
    "- **输出**：`backend | 规则一 | 纯读取`",
    "",
  ].join("\n");
  const spec = SPEC.replace(SECTION, pureSection).replace(
    "| R-13 | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |",
    "| R-13（业务判断） | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |",
  );
  const { result } = judge({ spec });
  assert.ok(codes(result).includes(codesOf().MIXED), messages(result));
  assert.match(messages(result), /纯查询/);
});

test("ORACLE-PREP-002: 纯查询正例放行并读回真实依据行", () => {
  const pureSection = [
    "### 新功能材料准备（模块四样）",
    "",
    "- **适用性**：纯查询（不适用）",
    "- **依据**：`node tools/cli/rule-tables.mjs lookup --domain backend`",
    "- **输出**：`backend | 规则一 | 纯读取`",
    "",
  ].join("\n");
  const spec = SPEC.replace(SECTION, pureSection);
  const { applicability, result } = judge({ spec, decision_log: "# 决策日志\n" });
  assert.equal(applicability.pure_query.declared, true);
  assert.match(applicability.pure_query.evidence_line ?? "", /rule-tables\.mjs lookup/);
  assert.deepEqual(codes(result), [], messages(result));
});

test("ORACLE-PREP-002: 纯查询缺依据行必须红（依据不足）", () => {
  const pureSection = [
    "### 新功能材料准备（模块四样）",
    "",
    "- **适用性**：纯查询（不适用）",
    "- **输出**：`backend | 规则一`",
    "",
  ].join("\n");
  const { result } = judge({ spec: SPEC.replace(SECTION, pureSection), decision_log: "# 决策日志\n" });
  assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), messages(result));
});

test("ORACLE-PREP-002: 纯查询依据不是只读命令（写操作）必须红", () => {
  const pureSection = [
    "### 新功能材料准备（模块四样）",
    "",
    "- **适用性**：纯查询（不适用）",
    "- **依据**：`node tools/cli/stage-runtime.mjs run --action=execute`",
    "- **输出**：`written phase_progress`",
    "",
  ].join("\n");
  const { result } = judge({ spec: SPEC.replace(SECTION, pureSection), decision_log: "# 决策日志\n" });
  assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), messages(result));
});

test("ORACLE-PREP-002: 同 Phase 双任务里纯读任务不替含规则任务豁免", () => {
  const spec = SPEC.replace("#### capture-settlement（P3）", "");
  const pureOnly = judge({ spec: `${spec}\n- **适用性**：纯查询（不适用）\n- **依据**：\`git rev-parse HEAD\`\n- **输出**：\`abc123\`\n`, decision_log: "# 决策日志\n" });
  assert.deepEqual(codes(pureOnly.result), [], messages(pureOnly.result));

  const mixed = judge({
    spec: `${SPEC}\n- **适用性**：纯查询（不适用）\n- **依据**：\`git rev-parse HEAD\`\n- **输出**：\`abc123\`\n`,
    decision_log: decisionLog("适用"),
  });
  assert.ok(codes(mixed.result).includes(codesOf().MIXED), messages(mixed.result));
});

test("ORACLE-PREP-002: 有声明但另两源缺依据只记 basis.missing，不新增错误码", () => {
  const { applicability } = judge({ decision_log: decisionLog("适用") });
  assert.deepEqual([...applicability.basis.missing].sort(), ["phase_task", "spec_trace"].sort());
  const codesUsed = new Set(Object.values(codesOf()));
  assert.ok(!codesUsed.has("NEW-FEATURE-BASIS-MISSING"), "不许再有 BASIS-MISSING 错误码");
});

// ── 5b. 外部审查 finding 驱动的边界断言（补在 finding 之后，不是先 RED） ──
test("ORACLE-PREP-001: 一个模块块不能拿另一个模块的文档满足四样", () => {
  const spec = SPEC.replace("#### capture-settlement（P3）", "#### other-module（P3）");
  const { result } = judge({ spec });
  assert.ok(codes(result).includes(codesOf().CARRIER_UNRESOLVED), messages(result));
  assert.match(messages(result), /不是同一模块/);
});

test("ORACLE-PREP-002: 只有「待定」而没写四样节也必须 BASIS-INSUFFICIENT（不能靠不写节绕门）", () => {
  const { applicability, result } = judge({ spec: oldSpec, decision_log: decisionLog("待定") });
  assert.equal(applicability.applies, true, "模糊声明也算一份声明");
  assert.equal(applicability.reason, "ambiguous-declaration");
  assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), messages(result));
});

test("ORACLE-PREP-002: 纯查询依据是 git reset / node -e 这类写命令必须红", () => {
  for (const command of ["git reset --hard", "node -e 'require(\"fs\").writeFileSync(\"x\",\"y\")'", "git checkout -- ."]) {
    const pureSection = [
      "### 新功能材料准备（模块四样）",
      "",
      "- **适用性**：纯查询（不适用）",
      `- **依据**：\`${command}\``,
      "- **输出**：`done`",
      "",
    ].join("\n");
    const { result } = judge({ spec: SPEC.replace(SECTION, pureSection), decision_log: "# 决策日志\n" });
    assert.ok(codes(result).includes(codesOf().BASIS_INSUFFICIENT), `${command} 必须红：${messages(result)}`);
  }
});

test("ORACLE-PREP-001: 模块文档表不可读时只记 anchor_resolution=unavailable，不冒充已解析", () => {
  const { result } = judge({ module_docs: undefined });
  assert.equal(result.anchor_resolution, "unavailable");
  assert.deepEqual(codes(result), [], "unknown 不当成失败：锚形合法就不红");
  const resolved = judge({});
  assert.equal(resolved.result.anchor_resolution, "available");
  // 启用范围成立、只是三源都没声明的那条返回也必须带 anchor_resolution（漏过一版）。
  const noDeclaration = judge({ decision_log: "# 决策日志\n" });
  assert.equal(noDeclaration.result.anchor_resolution, "available", "每条返回都要带 anchor_resolution");
  for (const variant of [{ module_docs: undefined }, { module_docs: null }, {}]) {
    const out = judge(variant);
    assert.ok(["available", "unavailable", "not-needed"].includes(out.result.anchor_resolution), JSON.stringify(out.result.anchor_resolution));
  }
});

// ── 6. 合同消费：require_new_feature 与 facts.new_feature ────────────────
test("ORACLE-PREP-001/002: 合同只在 require_new_feature 时消费判定，且给 facts.new_feature", () => {
  const input = {
    spec: SPEC,
    index: "# Phase index\n\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| `P3` | `phases/P3-fixture.md` | `phase-p3` | `README.md` | `none` | build-code |\n",
    phases: { "phases/P3-fixture.md": phase("R-13 / FR-PREP-001 / AC-PREP-001") },
    material_path: "/tmp/t004-fixture-material",
    new_feature_context: {
      decision_log: "# 决策日志\n",
      module_docs: { "specs/modules/capture-settlement.md": MODULE_DOC_HEAD },
      agents_text: "",
    },
  };
  const without = validatePostPhaseContract(input);
  assert.equal(without.facts.new_feature ?? null, null, "未声明 require_new_feature 时不消费判定");
  const withFlag = validatePostPhaseContract({ ...input, require_new_feature: true });
  assert.ok(withFlag.facts.new_feature, "声明后必须给 facts.new_feature");
  assert.equal(withFlag.facts.new_feature.applies, true);
  assert.match(withFlag.facts.new_feature.new_feature_sha256, /^[0-9a-f]{64}$/);
  assert.ok(withFlag.errors.some((error) => error.includes("NEW-FEATURE-BASIS-INSUFFICIENT")), withFlag.errors.join("\n"));
});

test("ORACLE-PREP-001: 旧材料经合同仍零新错误（applies=false，退出码不变）", () => {
  const input = {
    spec: oldSpec,
    index: "# Phase index\n\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| `P3` | `phases/P3-fixture.md` | `phase-p3` | `README.md` | `none` | build-code |\n",
    phases: { "phases/P3-fixture.md": phase("R-13 / FR-PREP-001 / AC-PREP-001") },
    material_path: "/tmp/plain-copy",
    require_new_feature: true,
    new_feature_context: { decision_log: "# 决策日志（旧）\n", module_docs: {}, agents_text: "" },
  };
  const result = validatePostPhaseContract(input);
  assert.equal(result.facts.new_feature.applies, false);
  assert.equal(result.errors.filter((error) => error.includes("NEW-FEATURE")).length, 0, result.errors.join("\n"));
});
