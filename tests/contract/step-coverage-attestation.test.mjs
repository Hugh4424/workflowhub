// ORACLE-P7-GATE-EXIT — P7/T017 声明步骤覆盖的留痕判定。
//
// 目标断言（RED）：十二行全 `state=unavailable` 且 `skill` 列被丢掉的阶段，
// 改前 `declaredStepCoverage` 退 0（`declared` 只收带 skill 的行，分母缩成零，
// `steps_unattested` 算了却不进 `blocked`）；改后必须退 1，`declared` 逐行列出
// 这十二步的身份与状态，分母不因 skill 列缺失而缩水。
//
// 判定只用一份模块实现；`not_applicable` 永不计入完成，空报告与读不到定义都
// 不是「没问题」。
import { describe, it, expect } from "vitest";
import { declaredStepCoverage } from "../../runtime/task/step-coverage.mjs";

const SOURCE = "workflows/build-code/steps.json";
const row = (index, state, extra = {}) => ({
  stage: "build-code", source: SOURCE, step_slug: `step-${index}`, state, ...extra,
});
const rows = (states, extra = {}) => states.map((state, index) => row(index + 1, state, extra));
const twelve = (state) => rows(Array.from({ length: 12 }, () => state));

describe("ORACLE-P7-GATE-EXIT declared step attestation", () => {
  it("fails the all-unavailable stage and names every row (V2-1, V2-2, V2-3)", () => {
    const coverage = declaredStepCoverage({ workflow_steps: twelve("unavailable") });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.declared).toHaveLength(12);
    expect(coverage.declared.map((entry) => `${entry.source}#${entry.step_slug}（${entry.state}）`))
      .toEqual(Array.from({ length: 12 }, (_, index) => `${SOURCE}#step-${index + 1}（unavailable）`));
    expect(coverage.steps_unattested).toEqual([{ stage: "build-code", declared_steps: 12 }]);
    expect(coverage.declared_steps).toBe(12);
  });

  it("keeps the denominator identical with and without the skill column (V2-4)", () => {
    const withSkill = declaredStepCoverage({ workflow_steps: twelve("unavailable").map((entry) => ({ ...entry, skill: "workflows/build-code/SKILL.md#方法" })) });
    const withoutSkill = declaredStepCoverage({ workflow_steps: twelve("unavailable") });
    const identity = (coverage) => coverage.declared.map((entry) => `${entry.stage}/${entry.step_slug}`).sort();
    expect(identity(withoutSkill)).toEqual(identity(withSkill));
    expect(withoutSkill.declared_steps).toBe(withSkill.declared_steps);
    expect(withSkill.exit_code).toBe(1);
  });

  it("passes a fully completed stage with an empty unattested set (V2-5)", () => {
    const coverage = declaredStepCoverage({ workflow_steps: twelve("completed").map((entry) => ({ ...entry, skill: "workflows/build-code/SKILL.md#方法" })) });
    expect(coverage.exit_code).toBe(0);
    expect(coverage.steps_unattested).toEqual([]);
    expect(coverage.declared).toEqual([]);
  });

  it("counts one completed step as unattested, never as a traced stage (V2-7)", () => {
    const coverage = declaredStepCoverage({ workflow_steps: rows(["completed", ...Array.from({ length: 11 }, () => "unavailable")]) });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.steps_unattested).toEqual([{ stage: "build-code", declared_steps: 12 }]);
    expect(coverage.declared.filter((entry) => entry.state !== "completed")).toHaveLength(11);
  });

  it("keeps not_applicable apart and never as completed (V2-8)", () => {
    const coverage = declaredStepCoverage({
      workflow_steps: rows([...Array.from({ length: 11 }, () => "completed"), "not_applicable"],
        { skill: "workflows/build-code/SKILL.md#方法" }),
    });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.not_applicable_steps).toEqual([{ stage: "build-code", step_slug: "step-12" }]);
    expect(coverage.steps_unattested).toEqual([{ stage: "build-code", declared_steps: 12 }]);
  });

  it("treats an empty report as NO_STEPS instead of a vacuous pass (V2 empty scope)", () => {
    const coverage = declaredStepCoverage({ workflow_steps: [] });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.no_steps).toEqual({ reason: "NO_STEPS", detail: "范围内没有任何声明步骤；空报告不是通过" });
  });

  it("blocks an unreadable definition instead of letting it pass (V2-9)", () => {
    const coverage = declaredStepCoverage({
      workflow_steps: [{ stage: "build-code", source: SOURCE, step_slug: "<definition-unavailable>", state: "unavailable", definition_status: "unreadable" }],
    }, { failClosed: true });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.definition_unavailable.stages).toEqual(["build-code"]);
    expect(coverage.evaluable).toBe(false);
  });
});
