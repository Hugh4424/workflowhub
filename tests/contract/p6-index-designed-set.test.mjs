// P6 / AC-P6-009 — ORACLE-P6-INDEX-SET。
// 三处同判据：接受实际已设计的 P1/P2/P5/P6；拒重复、错配、未索引、降序。
import { expect, test } from "vitest";
import { materialFilesForCohort, phaseFilesFromIndex } from "../../runtime/task/material-workspace.mjs";
import { executionIndexRows } from "../../runtime/stage/stage-content-contracts.mjs";
import { providerMaterialEntries } from "../../runtime/review/provider-material-projection.mjs";

const ROWS = [
  ["P1", "phases/P1-a.md"],
  ["P2", "phases/P2-b.md"],
  ["P5", "phases/P5-c.md"],
  ["P6", "phases/P6-d.md"],
];

function index(rows = ROWS) {
  return [
    "## Execution Index",
    "| phase | authority ref | semantic anchor | write set | dependency → consumer |",
    "| --- | --- | --- | --- | --- |",
    ...rows.map(([id, path]) => `| \`${id}\` | \`${path}\` | anchor | \`src/${id.toLowerCase()}.mjs\` | none → build-code |`),
    "",
  ].join("\n");
}

function stageRows(rows = ROWS) {
  const errors = [];
  const parsed = executionIndexRows(index(rows), errors, {});
  return { parsed, errors };
}

function provider(rows = ROWS, authorities = {}) {
  const supplied = authorities ?? {};
  for (const [, path] of rows) {
    supplied[path] ??= `# Phase ${path.match(/P[0-9]+/)[0]}\nbody\n`;
  }
  return providerMaterialEntries({
    stage: "build-plan", activation_cohort: "post",
    materials: { phase_authorities: supplied, phase_index: index(rows) },
  });
}

test("AC-P6-009 material workspace 接受已设计集合，仍拒重复/错配/降序/未索引", () => {
  expect(phaseFilesFromIndex(index())).toEqual(["phases/P1-a.md", "phases/P2-b.md", "phases/P5-c.md", "phases/P6-d.md"]);
  expect(() => phaseFilesFromIndex(index([["P1", "phases/P1-a.md"], ["P1", "phases/P1-a.md"]]))).toThrow(/duplicate|ascending/);
  expect(() => phaseFilesFromIndex(index([["P1", "phases/P2-b.md"]]))).toThrow(/mismatched/);
  expect(() => phaseFilesFromIndex(index([["P5", "phases/P5-c.md"], ["P1", "phases/P1-a.md"]]))).toThrow(/ascending/);
  const materials = { "phases/index.md": index([["P1", "phases/P1-a.md"]]), "phases/P5-c.md": "# Phase P5" };
  expect(() => materialFilesForCohort("post", materials)).toThrow(/unindexed Phase/);
});

test("AC-P6-009 stage execution index 接受 P1,P2,P5,P6，仍拒重复/错配/降序", () => {
  const accepted = stageRows();
  expect(accepted.errors, `接受集合时报错：${accepted.errors.join(" | ")}`).toEqual([]);
  expect(accepted.parsed.map((row) => row.phase)).toEqual(["P1", "P2", "P5", "P6"]);
  expect(accepted.parsed.map((row) => row.position)).toEqual([1, 2, 3, 4]);
  expect(stageRows([["P1", "phases/P1-a.md"], ["P1", "phases/P1-a.md"]]).errors.join("\n")).toMatch(/ascending|duplicate/);
  expect(stageRows([["P1", "phases/P2-b.md"]]).errors.join("\n")).toMatch(/authority ref/);
  expect(stageRows([["P5", "phases/P5-c.md"], ["P1", "phases/P1-a.md"]]).errors.join("\n")).toMatch(/ascending/);
});

test("AC-P6-009 provider projection 接受 P1,P2,P5,P6，仍拒重复/错配/未索引/降序", () => {
  const entries = provider();
  const paths = entries.filter(([key]) => key.startsWith("phase_authority:")).map(([key]) => key.slice("phase_authority:".length));
  expect(paths).toEqual(["phases/P1-a.md", "phases/P2-b.md", "phases/P5-c.md", "phases/P6-d.md"]);
  expect(() => provider([["P1", "phases/P1-a.md"], ["P1", "phases/P1-a.md"]])).toThrow(/MATERIAL_INCOMPLETE/);
  expect(() => provider([["P5", "phases/P5-c.md"], ["P1", "phases/P1-a.md"]])).toThrow(/MATERIAL_INCOMPLETE/);
  expect(() => provider([["P1", "phases/P1-a.md"]], {
    "phases/P1-a.md": "# Phase P1\nx", "phases/P5-c.md": "# Phase P5\nx",
  })).toThrow(/MATERIAL_INCOMPLETE/);
});
