// ORACLE-WH-REVIEW-MATRIX — wh-review 重设计（2026-12-14）的入口矩阵与两条异源路径锁。
//
// 对象是 `skills/wh-review/SKILL.md` 的真实字节（可用
// `WH_REVIEW_SKILL_UNDER_TEST` 指向另一份，便于对旧版做对照）。本文件只判三件事：
//  1. 入口是路由页：行数有上限，五问与审查点矩阵在场；
//  2. 合同表只收六个审查点，合同名与异源路径逐行对得上，不出现 spec-specify／
//     spec-plan／spec-prd 的单元审；
//  3. 每个审查点引到的合同与 references 文件真实存在，phase.md／task.md 的核心
//     三节（十二问、原则三槽、结果处置）没被精简掉。
// 每个断言都配一个内存坏例，证明它不是恒真。
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SKILL_REL = process.env.WH_REVIEW_SKILL_UNDER_TEST ?? "skills/wh-review/SKILL.md";
const SKILL_PATH = resolve(ROOT, SKILL_REL);
const SKILL_DIR = dirname(SKILL_PATH);
const TEXT = readFileSync(SKILL_PATH, "utf8");

const countLines = (text) => (text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

const sectionOf = (text, heading) => {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s/.test(lines[i])) { end = i; break; }
  }
  return lines.slice(start + 1, end).join("\n");
};

const tableRows = (section) =>
  (section ?? "")
    .split("\n")
    .filter((line) => /^\|/.test(line.trim()))
    .map((line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()))
    .filter((cells) => !cells.every((cell) => /^-{2,}$/.test(cell) || cell === ""));

const LINK = /`((?:contracts|references)\/[a-z0-9./-]+\.md)`/g;
const linkedPaths = (text) => [...text.matchAll(LINK)].map((hit) => hit[1]);

const MATRIX = {
  "小改动（make-decision small）": ["有", "有", "spec-maker 规格审", "run-phase 每 Phase", "无"],
  "普通（make-decision normal）": ["有", "有", "spec-maker 规格审", "run-phase 每 Phase", "无"],
  "规划（make-decision planning）": ["有", "有", "task-maker 任务审", "不进 build-code", "无"],
};

const CONTRACTS = {
  方向审: ["contracts/make-decision-direction.md", "third-review"],
  细节审: ["contracts/make-decision-detail.md", "third-review"],
  "spec-maker 规格审": ["contracts/phase.md", "third-review"],
  "task-maker 任务审": ["contracts/task.md", "third-review"],
  "run-phase 代码审": ["contracts/build-code-phase.md", "OCR"],
  终末审: ["contracts/build-code-terminal.md", "OCR"],
};

const FORBIDDEN_UNITS = ["spec-specify", "spec-plan", "spec-prd"];

const REGISTRY_PATH = resolve(ROOT, "runtime/review/stage-materials.json");
const NEW_CONTRACT_TARGETS = {
  surfaces: {
    "build-plan": "contracts/phase.md",
    "build-prd": "contracts/task.md",
  },
  units: {
    section: "contracts/task.md",
    "task-maker": "contracts/task.md",
    "spec-specify": "contracts/phase.md",
    "spec-plan": "contracts/phase.md",
    "spec-prd": "contracts/task.md",
    "spec-maker": "contracts/phase.md",
  },
};
const LEGACY_CONTRACTS = [
  "contracts/build-plan.md",
  "contracts/build-prd.md",
  "contracts/spec-maker.md",
  "contracts/unit-section.md",
];
const NEW_CONTRACTS = [...new Set([...Object.values(NEW_CONTRACT_TARGETS.surfaces), ...Object.values(NEW_CONTRACT_TARGETS.units)])];
const REVIEW_POINTER_CONTRACTS = [
  "contracts/make-decision-direction.md",
  "contracts/make-decision-detail.md",
  "contracts/phase.md",
  "contracts/task.md",
  "contracts/build-code-phase.md",
  "contracts/build-code-terminal.md",
];

function checkRegistration(matrix) {
  const errors = [];
  for (const [surface, expected] of Object.entries(NEW_CONTRACT_TARGETS.surfaces)) {
    const actual = matrix.surfaces?.[surface]?.contract;
    if (actual !== expected) errors.push(`surface ${surface} 合同应为 ${expected}，实际 ${actual}`);
  }
  for (const [unit, expected] of Object.entries(NEW_CONTRACT_TARGETS.units)) {
    const actual = matrix.units?.[unit]?.contract;
    if (actual !== expected) errors.push(`unit ${unit} 合同应为 ${expected}，实际 ${actual}`);
  }
  return errors;
}

function checkScriptText(text) {
  const errors = [];
  if (!text.includes("contracts/phase.md 的四问")) errors.push("提示文本没有指 contracts/phase.md 的四问");
  if (/contracts\/build-plan\.md 的四问/.test(text)) errors.push("提示文本仍指旧 build-plan.md 的四问");
  if (!text.includes("Apply contracts/phase.md")) errors.push("build-code 文档面提示没有指 contracts/phase.md");
  if (/Apply contracts\/build-plan\.md/.test(text)) errors.push("build-code 文档面提示仍指旧 build-plan.md");
  if (!/unitRule\?\.contract==="contracts\/phase\.md"/.test(text)) errors.push("单元合同判定没有收 phase.md");
  return errors;
}

function checkReviewPointers(text) {
  const errors = [];
  for (const rel of REVIEW_POINTER_CONTRACTS) {
    if (!text.includes(rel)) errors.push(`review-points 缺 ${rel}`);
  }
  for (const legacy of ["contracts/spec-maker.md", "contracts/unit-section.md"]) {
    if (text.includes(legacy)) errors.push(`review-points 仍指旧合同 ${legacy}`);
  }
  return errors;
}

function checkEntry(text) {
  const errors = [];
  if (countLines(text) > 120) errors.push(`入口 ${countLines(text)} 行，超过 120 行上限`);
  const five = sectionOf(text, "## 五问一屏");
  if (!five) errors.push("缺「## 五问一屏」");
  else {
    const questions = tableRows(five).slice(1).map((cells) => cells[0] ?? "");
    for (let n = 1; n <= 5; n += 1) {
      if (!questions.some((question) => question.startsWith(n.toString() + " "))) errors.push(`五问缺第 ${n} 问`);
    }
  }

  const matrix = sectionOf(text, "## 审查点矩阵（唯一权威）");
  if (!matrix) errors.push("缺「## 审查点矩阵（唯一权威）」");
  else {
    const rows = tableRows(matrix).slice(1);
    for (const [type, expected] of Object.entries(MATRIX)) {
      const row = rows.find((cells) => cells[0] === type);
      if (!row) { errors.push(`矩阵缺路线：${type}`); continue; }
      const actual = row.slice(1, 6);
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        errors.push(`矩阵值不符：${type} → ${JSON.stringify(actual)}`);
      }
    }
    if (rows.length !== Object.keys(MATRIX).length) errors.push(`矩阵多出 ${rows.length - 3} 行路线`);
  }

  const contracts = sectionOf(text, "## 合同选择表");
  if (!contracts) errors.push("缺「## 合同选择表」");
  else {
    const rows = tableRows(contracts).slice(1);
    for (const [review, [file, hetero]] of Object.entries(CONTRACTS)) {
      const row = rows.find((cells) => cells[0] === review);
      if (!row) { errors.push(`合同表缺审查点：${review}`); continue; }
      if (!row[1].includes(file)) errors.push(`合同名不符：${review} → ${row[1]}`);
      if (!row[3].includes(hetero)) errors.push(`异源路径不符：${review} → ${row[3]}`);
    }
    if (rows.length !== Object.keys(CONTRACTS).length) errors.push(`合同表有 ${rows.length} 行，应为 6 行`);
    for (const cells of rows) {
      for (const unit of FORBIDDEN_UNITS) {
        if (cells.join(" ").includes(unit)) errors.push(`合同表出现被排除的单元审：${unit}`);
      }
    }
  }

  if (!/不得用 OCR 冒充文档审/ .test(text)) errors.push("缺「不得用 OCR 冒充文档审」");
  if (!/不得用 third-review 冒充代码审/.test(text)) errors.push("缺「不得用 third-review 冒充代码审」");
  if (!text.includes("node tools/cli/stage-runtime.mjs review --action=record")) errors.push("缺 OCR 代码入口命令");
  if (!/third-review/.test(text) || !/--attachment-delivery=file_only/.test(text)) errors.push("缺 third-review 附件口径");

  for (const rel of linkedPaths(text)) {
    if (!existsSync(resolve(SKILL_DIR, rel))) errors.push(`指针指向不存在的文件：${rel}`);
  }
  return errors;
}

describe("wh-review 入口矩阵与两条异源路径", () => {
  it("入口是路由页：不超过 120 行，五问、矩阵、合同表、两条路径与完成判据都在", () => {
    const errors = checkEntry(TEXT);
    expect(errors).toEqual([]);
    expect(countLines(TEXT)).toBeLessThanOrEqual(120);
  });

  it("负向控制：删一行矩阵或对调异源路径，同一检查必须报错", () => {
    const withoutPlanning = TEXT.replace(/^\| 规划（make-decision planning）.*$/m, "");
    expect(checkEntry(withoutPlanning).some((error) => error.includes("矩阵"))).toBe(true);

    const swapped = TEXT.replace("| 方向审 | `contracts/make-decision-direction.md` |", "| 方向审 | `contracts/make-decision-direction.md` |")
      .replace(/(\| 方向审 \|[^\n]*\| )third-review( \|)/, "$1OCR$2");
    expect(checkEntry(swapped).some((error) => error.includes("异源路径不符"))).toBe(true);

    const withSpecPlan = TEXT.replace(
      "| 终末审 | `contracts/build-code-terminal.md` | 整卡、逐条承接 | OCR |",
      "| 终末审 | `contracts/build-code-terminal.md` | spec-plan 单元 | OCR |",
    );
    expect(checkEntry(withSpecPlan).some((error) => error.includes("spec-plan"))).toBe(true);
  });

  it("每个审查点引到的合同与 references 真实存在", () => {
    const paths = new Set([...linkedPaths(TEXT), ...Object.values(CONTRACTS).map(([file]) => file)]);
    for (const rel of paths) {
      expect(existsSync(resolve(SKILL_DIR, rel)), `缺文件：${rel}`).toBe(true);
    }
  });

  it("phase.md／task.md 保留核心三节：共用十二问、原则材料三槽、结果与处置", () => {
    for (const [rel, heading] of [
      ["contracts/phase.md", "spec-maker"],
      ["contracts/task.md", "task-maker"],
    ]) {
      const body = readFileSync(resolve(SKILL_DIR, rel), "utf8");
      expect(body, `${rel} 缺「共用十二问」`).toContain("## 共用十二问");
      expect(body, `${rel} 缺「原则材料三槽」`).toContain("原则材料三槽");
      expect(body, `${rel} 缺三槽键`).toContain("principle_source");
      expect(body, `${rel} 缺「结果与处置」`).toContain("## 结果与处置");
      expect(body, `${rel} 缺本单元身份`).toContain(heading);
      expect(body, `${rel} 缺判断目标`).toContain("判断目标");
    }
  });

  it("注册表主合同改指新名 phase.md／task.md，旧名只留兼容，新合同在候选包与在用版都在", () => {
    const matrix = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
    expect(checkRegistration(matrix)).toEqual([]);

    for (const rel of LEGACY_CONTRACTS) {
      expect(existsSync(resolve(SKILL_DIR, rel)), `候选包缺旧名兼容件 ${rel}`).toBe(true);
    }
    for (const rel of NEW_CONTRACTS) {
      expect(existsSync(resolve(SKILL_DIR, rel)), `候选包缺新合同 ${rel}`).toBe(true);
      expect(existsSync(resolve(ROOT, "skills/wh-review", rel)), `在用版缺新合同 ${rel}`).toBe(true);
    }
    const inUseBundle = JSON.parse(readFileSync(resolve(ROOT, "skills/wh-review/skill-bundle.json"), "utf8"));
    for (const rel of NEW_CONTRACTS) {
      expect(inUseBundle.files, `在用版 bundle 未登记新合同 ${rel}`).toContain(rel);
    }

    // 负向控制：任一单元或 surface 改回旧名，同一检查必须报错。
    const unitMutant = structuredClone(matrix);
    unitMutant.units["spec-maker"].contract = "contracts/spec-maker.md";
    expect(checkRegistration(unitMutant).some((error) => error.includes("unit spec-maker"))).toBe(true);
    const surfaceMutant = structuredClone(matrix);
    surfaceMutant.surfaces["build-prd"].contract = "contracts/build-prd.md";
    expect(checkRegistration(surfaceMutant).some((error) => error.includes("surface build-prd"))).toBe(true);
  });

  it("组包脚本的提示文本与合同判定改指新名，两份包副本使用同一把锁", () => {
    for (const rel of ["skills/wh-review/scripts/review-materials.mjs"]) {
      expect(checkScriptText(readFileSync(resolve(ROOT, rel), "utf8")), rel).toEqual([]);
    }
    const mutant = readFileSync(resolve(ROOT, "skills/wh-review/scripts/review-materials.mjs"), "utf8")
      .replace("contracts/phase.md 的四问", "contracts/build-plan.md 的四问");
    expect(checkScriptText(mutant).some((error) => error.includes("仍指旧"))).toBe(true);
  });

  it("changed 包的合同指针一致：review-points 与 spec-specify／spec-plan／spec-prd 用新名", () => {
    const reviewPoints = readFileSync(resolve(SKILL_DIR, "references/review-points.md"), "utf8");
    expect(checkReviewPointers(reviewPoints)).toEqual([]);
    const mutant = reviewPoints.replace("`contracts/task.md`", "`contracts/unit-section.md`");
    expect(checkReviewPointers(mutant).some((error) => error.includes("unit-section"))).toBe(true);

    for (const [rel, expected] of [
      ["skills/spec-specify/SKILL.md", "contracts/phase.md"],
      ["skills/spec-plan/SKILL.md", "contracts/phase.md"],
      ["skills/spec-prd/SKILL.md", "contracts/task.md"],
    ]) {
      const body = readFileSync(resolve(ROOT, rel), "utf8");
      expect(body, `${rel} 缺 ${expected}`).toContain(expected);
      expect(body, `${rel} 仍指旧 build-plan/build-prd`).not.toMatch(/contracts\/(?:build-plan|build-prd)\.md/);
    }
  });
});
