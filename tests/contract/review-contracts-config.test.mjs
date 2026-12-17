import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createTrackedTempDir } from "../../runtime/interface/temp-dir.mjs";
import { inspectHostConfig } from "../../runtime/distribution/config-bootstrap.mjs";
import {
  REVIEW_CONTRACTS,
  reviewContractFor,
  reviewModeForContract,
  reviewUnitFromMaterials,
} from "../../runtime/review/review-policy.mjs";

const dirs = [];
afterEach(() => { for (const dir of dirs.splice(0).reverse()) dir.dispose(); });

const CONTRACTS = ["direction", "detail", "spec-maker", "task-maker", "code-phase", "terminal"];

function configPath() {
  const dir = createTrackedTempDir("wh-review-contracts-");
  dirs.push(dir);
  const directory = join(dir.path, "workflowhub");
  mkdirSync(directory);
  return join(directory, "config.json");
}

function hostConfig(whReview) {
  return {
    task_dir: "/tmp/tasks",
    third_review: { command: [process.execPath], config: "/tmp/providers.json", attachment_root: "/tmp/packets" },
    ...(whReview === undefined ? {} : { wh_review: whReview }),
  };
}

function inspect(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
  return inspectHostConfig({ path });
}

function stageRoutes(names, route = { initial: ["codex/medium"] }) {
  return { version: 2, stages: Object.fromEntries(names.map((name) => [name, route])) };
}

describe("review contract names own provider routes", () => {
  it("exposes exactly the six contract names consumed by configuration", () => {
    expect(REVIEW_CONTRACTS).toEqual(CONTRACTS);
    const matrix = JSON.parse(readFileSync(new URL("../../runtime/review/stage-materials.json", import.meta.url), "utf8"));
    expect(Object.keys(matrix.contracts)).toEqual(CONTRACTS);
  });

  it("maps each review identity to exactly one contract", () => {
    expect(reviewContractFor({ stage: "make-decision", review_track: "direction" })).toBe("direction");
    expect(reviewContractFor({ stage: "make-decision", review_track: "detail" })).toBe("detail");
    expect(reviewContractFor({ stage: "make-decision", unit: "spec-maker" })).toBe("spec-maker");
    expect(() => reviewContractFor({ stage: "build-plan" })).toThrow(/unknown review stage/);
    expect(reviewContractFor({ stage: "build-prd", review_kind: "build_prd" })).toBe("task-maker");
    expect(reviewContractFor({ stage: "build-code", review_scope: "phase" })).toBe("code-phase");
    expect(reviewContractFor({ stage: "build-code" })).toBe("code-phase");
    expect(reviewContractFor({ stage: "build-code", review_scope: "terminal" })).toBe("terminal");
    expect(() => reviewContractFor({ stage: "verify-code" })).toThrow(/unknown review stage/);
  });

  it("derives the recorded round policy from the contract, not configuration", () => {
    expect(reviewModeForContract("code-phase")).toBe("full_only");
    for (const contract of CONTRACTS.filter((name) => name !== "code-phase")) {
      expect(reviewModeForContract(contract)).toBe("single_round");
    }
    expect(() => reviewModeForContract("build-code")).toThrow(/unknown review contract/);
  });

  it("keeps the unit to contract mapping in stage materials", () => {
    expect(reviewUnitFromMaterials({ unit: "spec-maker" }).contract).toBe("spec-maker");
    expect(reviewUnitFromMaterials({ unit: "task-maker" }).contract).toBe("task-maker");
    expect(reviewUnitFromMaterials({ unit: "run-phase" }).contract).toBe("code-phase");
    expect(reviewUnitFromMaterials({ unit: "spec-prd" }).contract).toBe("task-maker");
    expect(reviewUnitFromMaterials({ unit: "section" }).contract).toBe("task-maker");
  });
});

describe("host configuration accepts only contract names", () => {
  it("accepts the six contract routes with or without the inert mode field", () => {
    const path = configPath();
    const withMode = inspect(path, hostConfig(stageRoutes(CONTRACTS, { initial: ["codex/medium"], mode: "full_only" })));
    expect(withMode.state).toBe("present");
    expect(withMode.route_problems).toEqual([]);
    const withoutMode = inspect(path, hostConfig(stageRoutes(CONTRACTS)));
    expect(withoutMode.state).toBe("present");
    expect(withoutMode.route_problems).toEqual([]);
  });

  it.each([
    ["make-decision", "make-decision"],
    ["build-plan", "build-plan"],
    ["build-code", "build-code"],
    ["verify-code", "verify-code"],
    ["retired build-spec", "build-spec"],
  ])("rejects the old stage key %s", (_label, stage) => {
    const path = configPath();
    const inspection = inspect(path, hostConfig({ version: 2, stages: { [stage]: { initial: ["codex/medium"] } } }));
    expect(inspection.state).toBe("unsupported");
    expect(inspection.problems.map((problem) => problem.code)).toContain("CONFIG_WH_REVIEW_ROUTE_INVALID");
  });

  it("rejects the retired non_stage key instead of silently reading it", () => {
    const path = configPath();
    const inspection = inspect(path, hostConfig({ version: 2, stages: {}, non_stage: { build_prd: { initial: ["codex/medium"] } } }));
    expect(inspection.state).toBe("unsupported");
    expect(inspection.problems.map((problem) => problem.code)).toContain("CONFIG_WH_REVIEW_RETIRED_FIELD");
  });

  it("rejects a route that still declares a round strategy key other than initial", () => {
    const path = configPath();
    const inspection = inspect(path, hostConfig({ version: 2, stages: { terminal: { initial: ["codex/medium"], closure: ["codex/medium"] } } }));
    expect(inspection.state).toBe("present");
    expect(inspection.route_problems.map((problem) => problem.code)).toContain("CONFIG_WH_REVIEW_ROUTE_INVALID");
  });
});
