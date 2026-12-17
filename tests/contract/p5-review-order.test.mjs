// P5 / AC-P5-006 —— ORACLE-P5-REVIEW-ORDER。
// 审查前移到规格之后、Phase 之前，并换成 spec-maker 自己的合同；
// 入口的 plan 形状校验必须同时放行新形状与历史完整计划形状。
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import { validateBuildPlanRequest } from "../../skills/wh-review/scripts/review-materials.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

function steps() {
  return [...read("skills/spec-maker/SKILL.md").matchAll(/^### (\d+)\. (.+)$/gm)].map((hit) => ({
    ordinal: Number(hit[1]),
    title: hit[2],
  }));
}

function request(unitMaterial) {
  return {
    stage: "make-decision",
    review_track: "detail",
    materials: {
      unit: "spec-maker",
      unit_material: unitMaterial,
      intent_translation: "R9/R10 意图翻译",
      source_refs: ["specs/delivery-quality-closeout-20261206/spec.md"],
      context_packet: { ref: "quality/evidence/make-decision/P5/spec-maker-p5/review/context-packet.md" },
      principle_check: "命中 P-001：同一事实只有一个正本。",
      principle_source: "specs/Principles/README.md#p-001 sha256=5485fd3a0b94139c13f23e40c3c7f162e3c43e9b9c19e79442e02e5b61e194eb",
    },
  };
}

test("AC-P5-006 步骤顺序 5 核规格输入 → 6 独立 Phase → 7 两路审，旧第 11 步整卡审已删", () => {
  const list = steps();
  expect(list.map((step) => step.ordinal), "spec-maker 的步骤编号不是 1..11 连号").toEqual(
    Array.from({ length: 11 }, (_, index) => index + 1),
  );
  // 正本回 AC-P5-002：同一实例第 5 步自己写规格增量；独立 Phase 在第 6 步，
  // 双路审查（本包设计与 Phase 全文就绪后）在第 7 步。
  expect(list[4].title, "第 5 步不是写规格增量并核交付").toMatch(/写规格增量并核交付/);
  expect(list[5].title, "第 6 步不是独立 Phase").toMatch(/独立 Phase/);
  expect(list[6].title, "第 7 步不是两路审").toMatch(/同源 \+ 异源双路审/);
  const review = read("skills/spec-maker/SKILL.md").slice(
    read("skills/spec-maker/SKILL.md").indexOf("### 7. 同源 + 异源双路审查"),
    read("skills/spec-maker/SKILL.md").indexOf("### 8. 机械自检"),
  );
  expect(review, "第 7 步没有写审查在本包设计与 Phase 全文就绪后").toMatch(/本包设计与 Phase 全文就绪后/);
  expect(review, "第 7 步没有指向自己的合同").toContain("contracts/phase.md");
  expect(read("skills/spec-maker/SKILL.md"), "旧的整卡审仍是第 11 步").not.toMatch(/^### 11\. 同源 \+ 异源双路审/m);
});

test("AC-P5-006 合同文件存在，映射与 stage-materials 都改指它", () => {
  const contract = resolve(ROOT, "skills/wh-review/contracts/spec-maker.md");
  expect(existsSync(contract), "缺少 skills/wh-review/contracts/spec-maker.md").toBe(true);
  const body = readFileSync(contract, "utf8");
  for (const phrase of ["spec_increment", "convergence_card", "intent_translation", "route", "共用十二问"]) {
    expect(body, `合同缺「${phrase}」`).toContain(phrase);
  }
  const review = read("skills/wh-review/SKILL.md");
  // 2026-12-14 转正后：合同选择表按审查点列行，spec-maker 规格审的主合同是
  // `contracts/phase.md`（spec-maker 单元分支）；`contracts/spec-maker.md` 只作历史兼容。
  const row = review.split("\n").find((line) => line.startsWith("| spec-maker 规格审"));
  expect(row, "wh-review 读不到 spec-maker 规格审的映射行").toBeTruthy();
  expect(row, "wh-review 的 spec-maker 映射没指主合同 contracts/phase.md").toContain("contracts/phase.md");
  expect(row, "wh-review 的 spec-maker 映射行没点名 spec-maker").toContain("spec-maker");
  expect(review, "wh-review 没写 contracts/spec-maker.md 只作历史兼容")
    .toMatch(/contracts\/spec-maker\.md[^\n]{0,40}只作历史兼容/);
  const materials = JSON.parse(read("runtime/review/stage-materials.json"));
  expect(materials.units["spec-maker"].contract, "stage-materials 的 spec-maker 合同没改").toBe("contracts/phase.md");
  expect(materials.units["spec-maker"].artifact_shape, "artifact_shape 不应改").toBe("plan");
  expect(materials.contracts["spec-maker"], "spec-maker 合同身份必须绑 make-decision 的 spec-maker 单元").toEqual({ stage: "make-decision", unit: "spec-maker" });
});

test("AC-P5-006 review-materials 放行新形状并保留旧完整计划形状兼容", () => {
  const script = read("skills/wh-review/scripts/review-materials.mjs");
  for (const key of ["spec_increment", "convergence_card", "intent_translation", "route"]) {
    expect(script, `review-materials 的 plan 分支没有放行 ${key}`).toContain(key);
  }
  const fresh = request({
    spec_increment: "本包规格增量",
    convergence_card: "完整十一格卡",
    intent_translation: "R9/R10 意图翻译",
    route: "normal",
  });
  expect(() => validateBuildPlanRequest(fresh), "新形状请求被入口拒收").not.toThrow();
  const shapeRefused = request({ spec_increment: "只有增量" });
  expect(() => validateBuildPlanRequest(shapeRefused), "缺键的新形状仍被放行").toThrow(/MATERIAL_INCOMPLETE/);
  const emptyCard = request({
    spec_increment: "本包规格增量",
    convergence_card: {},
    intent_translation: "意图",
    route: "normal",
  });
  expect(() => validateBuildPlanRequest(emptyCard), "空对象卡仍被放行").toThrow(/MATERIAL_INCOMPLETE/);
  const history = request({ spec: "旧 spec", phase_authorities: {}, phase_index: "旧索引" });
  let historyError = null;
  try {
    validateBuildPlanRequest(history);
  } catch (error) {
    historyError = error;
  }
  expect(historyError, "旧完整计划形状不再被接受").toBeTruthy();
  expect(historyError.message, "旧形状被当成新契约的形状错误，而不是走到物理索引核对").not.toMatch(
    /requires either the spec-maker increment package/,
  );
});
