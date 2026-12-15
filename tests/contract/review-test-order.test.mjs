// P2/T002 frozen oracle (ORACLE-RTB-ORDER). Reviewed: 2026-12-15.
// Reads the real method, step projection and contracts; no second step list,
// no machine ordering gate, no new role or review round is introduced.
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { projectReading } from "../../tools/cli/check-stage-steps.mjs";
import { requiredReviewMode } from "../../runtime/review/review-policy.mjs";
import { buildCodePackages } from "../support/workflow-methods.mjs";

const ROOT = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), "utf8");
const json = (path) => JSON.parse(read(path));
const pkg = buildCodePackages()[0];
const runPhase = read("skills/run-phase/SKILL.md");
const buildCode = read("workflows/build-code/SKILL.md");
const steps = json("workflows/build-code/steps.json");
const phaseForbidden = /同批自派独立审查者与独立测试者|同批发出独立审查和独立测试|不等一个角色结束再派另一个|两者可并行/;
const parallelForbidden = /同批派 review 与 test|可并行/;

describe("ORACLE-RTB-ORDER review follows independent tests", () => {
  it("run-phase names the ordered dispatch in roles, summary and step 8", () => {
    expect(runPhase).toContain("先自派独立测试者，测试回件明确回报后再派独立审查者");
    expect(runPhase).toContain("第 8 步先派独立测试，测试回报后派代码审");
    expect(runPhase).toContain("先派独立测试，测试回件明确回报后再派独立审查");
    expect(runPhase).not.toMatch(phaseForbidden);
    // Existing invariants that must survive the change.
    expect(runPhase).toContain("同源补充轴 Standards 与 Spec 各由不同上下文的执行者完成并各留原件");
    expect(runPhase).toContain("真实不可用记原原因与覆盖缺口并继续");
  });

  it("run-phase references and build-code method remove review/test parallelism", () => {
    const roles = read("skills/run-phase/references/roles.md");
    const parallel = read("skills/run-phase/references/parallel-and-cursor.md");
    expect(roles).toContain("独立测试明确回报后");
    expect(roles).toContain("第 8 步先于独立审查");
    expect(roles).not.toMatch(parallelForbidden);
    expect(parallel).toContain("先派 test；test 明确回报后再派 review");
    expect(parallel).not.toContain("同批派 review 与 test");
    expect(buildCode).toContain("先派独立测试，测试回件明确回报后再派独立审查");
    expect(buildCode).not.toContain("两者可并行");
    expect(buildCode).toContain("首次派发不等待审查或第9步完成");
  });

  it("steps.json step 5 and step 8 express test-then-review without adding a step", () => {
    const step5 = steps.steps.find((step) => step.step_id === 5).observable_result;
    const step8 = steps.steps.find((step) => step.step_id === 8).observable_result;
    expect(step5).toContain("先派独立测试子代理，测试回件明确回报后再派代码审");
    expect(step5).not.toMatch(/可并行|同批/);
    expect(step8).toContain("测试回件明确回报后，再派遣二级审查子代理");
    expect(step8).not.toContain("同批自派独立测试");
    expect(steps.steps).toHaveLength(12);
    expect(steps.steps.map((step) => step.step_slug)).toEqual([
      "read-current-task-documents", "write-red-tests", "implement-change",
      "inspect-and-route-actual-tests", "run-tests", "inspect-acceptance-and-ui",
      "scan-diff", "review-change", "analyze-review-findings",
      "run-final-aggregate-and-ac-trace", "stage-end-spec-analyze", "closeout",
    ]);
  });

  it("the Phase role sequence keeps convergence and test-before-review as one order", () => {
    const section = projectReading(Buffer.from(buildCode), "phase-三角色与七步顺序").body;
    expect(section).toContain("执行者自派审查与测试，不得早于实现就绪并明确通知；先派独立测试，测试回件明确回报后再派独立审查");
    expect(section).toContain("两方回报须在开发最后确认之前汇合");
    expect(section).toContain("开发在两方明确回报后，最后确认无待改项");
    // No new role or round: the role list still names exactly the three Phase roles.
    expect(section).toContain("每个 Phase 的基本分工为 1 开发、1 审查、1 测试");
    expect(pkg.steps.steps.find((step) => step.step_id === 8).method_anchor).toBe("step-review-change");
  });

  it("terminal keeps single_round and no test-first gate", () => {
    const terminal = read("skills/wh-review/contracts/build-code-terminal.md");
    expect(terminal).toContain("single_round");
    expect(terminal).toContain("不新增测试先行门");
    expect(requiredReviewMode({ stage: "build-code", review_scope: "terminal" })).toBe("single_round");
    expect(requiredReviewMode({ stage: "build-code", review_scope: "phase" })).toBe("full_only");
    for (const text of [runPhase, buildCode, JSON.stringify(steps)]) {
      expect(text).not.toContain("测试完成回执");
      expect(text).not.toContain("测试先行门需要");
    }
  });

  it("same-source Standards/Spec and OCR stay, code review only returns findings", () => {
    const phase = read("skills/wh-review/contracts/build-code-phase.md");
    const protocol = read("skills/wh-review/contracts/provider-protocol.md");
    const axis = read("workflows/build-code/references/same-source-axis.md");
    for (const text of [phase, terminalOf()]) {
      expect(text).toContain("OCR");
      expect(text).toContain("只交 findings");
      expect(text).not.toMatch(/审查(?:给出|签|写)验收通过/);
    }
    expect(runPhase).toContain("Standards 与 Spec 各由不同上下文的执行者完成并各留原件");
    expect(runPhase).toContain("每个实际单元同批发外部 OCR");
    expect(protocol).toContain("只交 findings");
    expect(axis).toContain("三字段声明/判据");
    expect(axis).toContain("`execution_files` 实际结果通道");
    // The code review contract keeps "test after independent test" ordering.
    expect(phase).toContain("代码审在测试回件交回后开始");
  });

  it("no new step, role, machine gate, command or provider family is added", () => {
    const roles = read("skills/run-phase/references/roles.md");
    const roleRows = roles.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| ---") && !line.startsWith("| 角色"));
    expect(roleRows.map((line) => line.split("|")[1].trim())).toEqual([
      "开发者（唯一写者）", "独立审查者", "独立测试者",
    ]);
    const dispatch = read("skills/wh-review/scripts/dispatch-review.mjs");
    expect(dispatch).not.toContain("test_completion_receipt");
    expect(dispatch).not.toContain("REVIEW_TEST_GATE");
    expect(phaseForbidden.test(runPhase + buildCode)).toBe(false);
    // The order is text + contract tests, not a new machine gate or round.
    expect(steps.steps.filter((step) => step.step_slug === "review-change")).toHaveLength(1);
  });

  it("ORACLE-RTB-ORDER fails when the order text returns to parallel dispatch", () => {
    const orderGaps = (method) => {
      const section = projectReading(Buffer.from(method), "phase-三角色与七步顺序").body;
      const gaps = [];
      if (!section.includes("先派独立测试，测试回件明确回报后再派独立审查")) gaps.push("missing ordered dispatch");
      if (section.includes("两者可并行") || section.includes("同批自派")) gaps.push("parallel review and test");
      return gaps;
    };
    expect(orderGaps(buildCode)).toEqual([]);
    const oldText = buildCode.replace("先派独立测试，测试回件明确回报后再派独立审查", "同批自派独立审查者与独立测试者");
    expect(oldText).not.toBe(buildCode);
    expect(orderGaps(oldText)).toContain("missing ordered dispatch");
    expect(orderGaps(oldText)).toContain("parallel review and test");
  });

  function terminalOf() {
    return read("skills/wh-review/contracts/build-code-terminal.md");
  }
});
