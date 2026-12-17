// ORACLE-P7-GATE-EXIT — P7/T021 成本观察读数真的走过。
//
// 目标断言：同一份真实形状的账本行与 Phase 卡预算，求值出
// under／between／over／unrecorded 四支并投影到 step_gate.cost。
//
// 成本只作观察记录，永不挡收口：under／between／over 与缺预算但有读数都退 0；
// 只有缺账本、缺阶段行或读数不可得才退 1 并点名缺项与提供者。缺读数不猜、不拿派生值冒真实。
import { describe, it, expect } from "vitest";
import { evaluateStageCost } from "../../runtime/task/stage-cost.mjs";

const CARD = [
  "- `acceptance_cost_total=175 active_min`",
  "- `phase_budget={soft_min:175,hard_min:350,variance_threshold:1.5,source:provisional}`",
  "",
].join("\n");

// The real ledger header plus one row, shaped exactly like measure-main-agent-cost.
const HEADER = [
  "| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |",
  `| ${Array(27).fill("---").join(" | ")} |`,
];
const row = ({ activeMs = 8_400_000, commandCalls = 42, waitingMs = 600_000 } = {}) => {
  const cells = [
    "2026-11-29T05:00:00.000Z", "build-code", "2026-11-29T01:00:00.000Z", "2026-11-29T05:00:00.000Z",
    "start.json", "available",
    "available:14400000", "available:14400000", `available:${activeMs}`, `available:${waitingMs}`,
    "available:10", "available:20", "available:0", "available:0", "available:0",
    "available:3", "available:10", "available:5", "available:6", "available:2", `available:${commandCalls}`,
    "not_reported:no_authoritative_host_injection_source", "not_reported:task_not_supplied", "available:1024",
    "[]", "[]", "[]",
  ];
  return `| ${cells.join(" | ")} |`;
};
const ledgerOf = (options) => `${HEADER.join("\n")}\n${row(options)}\n`;

describe("ORACLE-P7-GATE-EXIT stage cost branches", () => {
  it("walks the real under reading with ledger-sourced external wait (V6-1)", () => {
    const cost = evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf(), stage: "build-code" });
    expect(cost.branch).toBe("under");
    expect(cost.exit_code).toBe(0);
    expect(cost.readings.active_minutes.value).toBe(140);
    expect(cost.readings.command_calls.value).toBe(42);
    expect(cost.readings.external_wait.source).toBe("ledger");
    expect(cost.readings.external_wait.ms).toBe(600_000);
    expect(cost.budget).toMatchObject({ acceptance_cost_total: 175, soft_min: 175, hard_min: 350 });
  });

  it("records between as exit 0 with or without a named split reason (V6-2)", () => {
    const bare = evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf({ activeMs: 12_000_000 }), stage: "build-code" });
    expect(bare.branch).toBe("between");
    expect(bare.exit_code).toBe(0);
    expect(bare.reasons[0]).toBe("no-split-reason");
    expect(bare.reason_ref).toBeNull();

    const named = evaluateStageCost({
      phaseCard: CARD, ledger: ledgerOf({ activeMs: 12_000_000 }), stage: "build-code",
      reasonRef: "quality/reviews/2026-11-29-P7-split.md",
    });
    expect(named.branch).toBe("between");
    expect(named.exit_code).toBe(0);
    expect(named.reason_ref.ref).toBe("quality/reviews/2026-11-29-P7-split.md");
  });

  it("records over as exit 0 and keeps a bound decision as metadata (V6-3)", () => {
    const unbound = evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf({ activeMs: 24_000_000 }), stage: "build-code" });
    expect(unbound.branch).toBe("over");
    expect(unbound.exit_code).toBe(0);
    expect(unbound.reasons[0]).toBe("decision-unbound");
    expect(unbound.decision_ref).toBeNull();

    const wrongWindow = evaluateStageCost({
      phaseCard: CARD, ledger: ledgerOf({ activeMs: 24_000_000 }), stage: "build-code",
      decision: { phase: "build-code", window: { soft_min: 100, hard_min: 200 } },
    });
    expect(wrongWindow.exit_code).toBe(0);
    expect(wrongWindow.reasons[0]).toBe("decision-unbound");

    const bound = evaluateStageCost({
      phaseCard: CARD, ledger: ledgerOf({ activeMs: 24_000_000 }), stage: "build-code",
      decision: { ref: "quality/evidence/human-confirmations/p7-over.json", phase: "build-code", window: { soft_min: 175, hard_min: 350 } },
    });
    expect(bound.branch).toBe("over");
    expect(bound.exit_code).toBe(0);
    expect(bound.decision_ref.ref).toBe("quality/evidence/human-confirmations/p7-over.json");
    expect(bound.decision_ref.window).toEqual({ soft_min: 175, hard_min: 350 });
  });

  it("names a missing ledger with its provider instead of passing silently (V6-4)", () => {
    const cost = evaluateStageCost({ phaseCard: CARD, ledger: "", stage: "build-code" });
    expect(cost.branch).toBe("unrecorded");
    expect(cost.exit_code).toBe(1);
    expect(cost.missing.map((entry) => entry.field)).toContain("main-agent-cost.md");
    expect(cost.missing.every((entry) => typeof entry.provider === "string" && entry.provider)).toBe(true);
    expect(cost.readings.active_minutes).toBeNull();
  });

  it("keeps the four branches distinguishable by their own field (V6-5)", () => {
    const branches = new Set([
      evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf(), stage: "build-code" }).branch,
      evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf({ activeMs: 12_000_000 }), stage: "build-code" }).branch,
      evaluateStageCost({ phaseCard: CARD, ledger: ledgerOf({ activeMs: 24_000_000 }), stage: "build-code" }).branch,
      evaluateStageCost({ phaseCard: CARD, ledger: "", stage: "build-code" }).branch,
    ]);
    expect([...branches].sort()).toEqual(["between", "over", "under", "unrecorded"]);
  });

  it("returns real readings with exit 0 when the Phase card has no budget", () => {
    const cost = evaluateStageCost({ phaseCard: "# no budget", ledger: ledgerOf(), stage: "build-code" });
    expect(cost.branch).toBe("unrecorded");
    expect(cost.exit_code).toBe(0);
    expect(cost.budget).toBeNull();
    expect(cost.reasons).toEqual(["no-budget", "阶段卡缺 acceptance_cost_total 或 phase_budget；成本只作观察记录，不挡收口"]);
    expect(cost.readings.active_minutes.value).toBe(140);
    expect(cost.readings.command_calls.value).toBe(42);
    expect(cost.readings.external_wait.ms).toBe(600_000);
  });

  it("still fails with exit 1 when both ledger and budget are missing", () => {
    const cost = evaluateStageCost({ phaseCard: "# no budget", ledger: "", stage: "build-code" });
    expect(cost.branch).toBe("unrecorded");
    expect(cost.exit_code).toBe(1);
    expect(cost.missing.map((entry) => entry.field)).toEqual(expect.arrayContaining(["main-agent-cost.md", "phase_budget"]));
  });
});

// The step judgment is the real consumer: cost readings stay visible in
// `step_gate.cost`, and never flip the closeout step to 未留痕.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runStageStepsCheck } from "../../tools/cli/check-stage-steps.mjs";

function costFixture(ledger, card = CARD) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-cost-")));
  const repo = join(root, "repo");
  const task = join(root, "Projects", "controlled", "tasks", "controlled");
  const materials = join(repo, "specs/controlled");
  const put = (base, ref, value) => {
    const path = join(base, ref);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);
  };
  for (const stage of ["make-decision", "build-plan", "build-code"]) {
    put(repo, `workflows/${stage}/steps.json`, readFileSync(`workflows/${stage}/steps.json`, "utf8"));
  }
  put(materials, "decision-log.md", "# Controlled\n");
  put(materials, "phases/index.md", "# Index\n| P7 | `phases/P7-gate.md` | `p7` | `x` | `P6` | build-code |\n");
  put(materials, "phases/P7-gate.md", `# P7\n\n${card}`);
  put(task, "task.json", {
    schema_version: "1.0.0", project_name: "controlled", task_id: "controlled",
    baseline_commit: "HEAD", target_repo_root: repo, activation_cohort: "post",
  });
  put(task, "facts.jsonl", `${JSON.stringify({ record_kind: "stage", task_id: "controlled", stage: "build-code", phase_progress: { phase_id: "P7", task_id: "T016" } })}\n`);
  if (ledger !== null) put(task, "main-agent-cost.md", ledger);
  return {
    root, repo, task, materials,
    run: () => runStageStepsCheck({ taskPath: task, materialRoot: materials, repoRoot: repo, stage: "build-code" }),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

describe("ORACLE-P7-GATE-EXIT cost wiring at the closeout step", () => {
  it("exposes unrecorded cost as an observation when the ledger is missing without failing closeout (V6-4)", () => {
    const fixture = costFixture(null);
    try {
      const report = fixture.run();
      expect(report.step_gate).toBeTruthy();
      expect(report.step_gate.cost.branch).toBe("unrecorded");
      expect(report.step_gate.cost.exit_code).toBe(1);
      expect(report.step_gate.cost.missing.map((entry) => entry.field)).toContain("main-agent-cost.md");
      const closeout = report.stages.find((stage) => stage.stage === "build-code").steps.find((step) => step.step_slug === "closeout");
      expect(closeout.gap).toContain("facts.jsonl#handoff");
      expect(closeout.gap).not.toContain("阶段成本门未通过");
      expect(closeout.gap).not.toContain("main-agent-cost.md 不存在");
    } finally { fixture.cleanup(); }
  });

  it("keeps closeout free of cost gaps with a real ledger row and a Phase card without budget fields", () => {
    const fixture = costFixture(ledgerOf(), "# P7 without budget\n");
    try {
      const report = fixture.run();
      expect(report.step_gate.cost.branch).toBe("unrecorded");
      expect(report.step_gate.cost.exit_code).toBe(0);
      expect(report.step_gate.cost.budget).toBeNull();
      expect(report.step_gate.cost.readings.active_minutes.value).toBe(140);
      expect(report.step_gate.cost.readings.command_calls.value).toBe(42);
      const closeout = report.stages.find((stage) => stage.stage === "build-code").steps.find((step) => step.step_slug === "closeout");
      expect(closeout.gap).toContain("facts.jsonl#handoff");
      expect(closeout.gap).not.toContain("阶段成本门未通过");
      expect(closeout.gap).not.toContain("no-budget");
    } finally { fixture.cleanup(); }
  });

  it("reports the under branch from a real ledger row (V6-1 wiring)", () => {
    const fixture = costFixture(ledgerOf());
    try {
      const report = fixture.run();
      expect(report.step_gate.cost.branch).toBe("under");
      expect(report.step_gate.cost.exit_code).toBe(0);
      expect(report.step_gate.cost.readings.external_wait.source).toBe("ledger");
      const closeout = report.stages.find((stage) => stage.stage === "build-code").steps.find((step) => step.step_slug === "closeout");
      expect(closeout.gap ?? "").not.toContain("阶段成本门未通过");
    } finally { fixture.cleanup(); }
  });
});
