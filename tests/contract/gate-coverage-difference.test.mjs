// ORACLE-P7-GATE-EXIT — P7/T020 门覆盖差集非空即拦。
//
// 目标断言（RED）：一份任务材料里 1 张 Phase 卡把 gate_cmd 写成 `<任务根>` 占位、
// 1 张删掉 gate_cmd、其余保留真实命令，捕获为空。改前差集只打印、
// `exit_code` 从不因差集改变（退 0）；改后 `declaredGateCoverage` 必须给
// `exit_code=1`、逐项点名 uncovered／unexecutable／unreadable，且每项能指到卡行。
// 无 Phase 卡的轻档不产差集、不失败。
import { describe, it, expect } from "vitest";
import { declaredGateCoverage } from "../../runtime/task/delivery-claims.mjs";

const card = (body) => `# Phase\n\n${body}\n`;
const capture = (phaseId, ref) => ({ ref, gate_identity: { phase_id: phaseId } });

describe("ORACLE-P7-GATE-EXIT gate coverage difference", () => {
  it("fails on a placeholder command and a missing declaration, naming the card line (V5-1, V5-2, V5-4)", () => {
    const coverage = declaredGateCoverage({
      phases: {
        "phases/P1-one.md": card("## 机器字段\n- **gate_cmd**：`node tools/cli/run-checks.mjs --task-path=<任务根>`"),
        "phases/P2-two.md": card("## 机器字段\n- **gate_cmd**：`npx vitest run tests/contract/two.test.mjs`"),
        "phases/P3-three.md": card("## 机器字段\n- **gate_cmd**：`node tools/cli/verify-structure.mjs`"),
        "phases/P4-four.md": card("## 机器字段\n- **gate_cmd**："),
      },
      captures: [capture("P1", "quality/evidence/gate-results/one.json")],
    });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.difference.unexecutable).toHaveLength(1);
    expect(coverage.difference.unexecutable[0]).toMatchObject({
      phase_id: "P1", phase_ref: "phases/P1-one.md", line: 4, reason: "unsubstituted-placeholder",
    });
    expect(coverage.difference.unexecutable[0].gate_cmd).toContain("<任务根>");
    expect(coverage.difference.uncovered).toEqual(["P2", "P3", "P4"]);
    expect(coverage.difference.unreadable).toEqual([{ phase_ref: "phases/P4-four.md", line: 4, reason: "not-backticked" }]);
  });

  it("fails a card whose declaration is not a backticked command (V5-2 unreadable)", () => {
    const coverage = declaredGateCoverage({
      phases: { "phases/P1-one.md": card("## 机器字段\n- **gate_cmd**：node tools/cli/run-checks.mjs") },
      captures: [capture("P1", "quality/evidence/gate-results/one.json")],
    });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.difference.unreadable).toEqual([{ phase_ref: "phases/P1-one.md", line: 4, reason: "not-backticked" }]);
  });

  it("passes when every declared Phase is captured and executable (V5-3)", () => {
    const coverage = declaredGateCoverage({
      phases: {
        "phases/P1-one.md": card("## 机器字段\n- **gate_cmd**：`node tools/cli/run-checks.mjs`"),
        "phases/P2-two.md": card("## 机器字段\n- **gate_cmd**：`npx vitest run tests/contract/two.test.mjs`"),
      },
      captures: [capture("P1", "quality/evidence/gate-results/one.json"), capture("P2", "quality/evidence/gate-results/two.json")],
    });
    expect(coverage.exit_code).toBe(0);
    expect(coverage.difference).toMatchObject({ uncovered: [], unreadable: [], unexecutable: [], orphan: [], undeclared: [] });
  });

  it("fails a card set with no gate declaration at all, but never a light task root (V5-6)", () => {
    const undeclared = declaredGateCoverage({
      phases: { "phases/P1-one.md": card("## 机器字段\n- **依赖**：无") },
      captures: [],
    });
    expect(undeclared.exit_code).toBe(1);
    expect(undeclared.difference.undeclared).toHaveLength(1);
    expect(undeclared.difference.undeclared[0]).toMatchObject({ phase_ref: "phases/P1-one.md", reason: "no-gate-declaration" });

    const light = declaredGateCoverage({ phases: {}, captures: [] });
    expect(light.exit_code).toBe(0);
    expect(light.not_applicable).toBe(true);
    expect(light.difference).toMatchObject({ uncovered: [], unreadable: [], unexecutable: [], orphan: [], undeclared: [] });
  });

  it("keeps orphan captures disjoint from declared phases and names them (V5-4)", () => {
    const coverage = declaredGateCoverage({
      phases: { "phases/P1-one.md": card("## 机器字段\n- **gate_cmd**：`node tools/cli/run-checks.mjs`") },
      captures: [capture("P1", "a.json"), capture("P9", "b.json")],
    });
    expect(coverage.exit_code).toBe(1);
    expect(coverage.difference.orphan).toEqual([{ ref: "b.json", phase_id: "P9" }]);
    expect(coverage.difference.uncovered).toEqual([]);
  });
});
