import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  PRINCIPLE_MATERIAL_KEY,
  PRINCIPLE_TEXT_LIMIT_BYTES,
  UNIT_INLINE_LIMIT_BYTES,
  buildReviewMaterials,
  principleEntrySlice,
  readPrincipleSlice,
  unitMaterialRule,
} from "../../skills/wh-review/scripts/review-materials.mjs";

// The defect this file locks down: 第 12 问第①件 ("违反哪条产品原则") could only
// ever answer `unavailable`. The pointer slot is legal, but providers are
// packet-bound — they cannot open specs/Principles/ outside the bundle — and the
// fifteen bodies live in five group files the packet never carried. So the entry
// now cuts exactly the one principle the pointer names and delivers it.
//
// These assertions are about the delivered bytes, not about the code reading its
// own constant: every case opens the real packet directory and reads the file.

const ROOTS = [];
afterEach(() => { for (const root of ROOTS.splice(0)) rmSync(root, { recursive: true, force: true }); });
function root() { const value = realpathSync(mkdtempSync(join(tmpdir(), "principle-slice-"))); ROOTS.push(value); return value; }

const REPO = new URL("../../", import.meta.url);
const README_BYTES = readFileSync(new URL("specs/Principles/README.md", REPO));
const README_SHA = createHash("sha256").update(README_BYTES).digest("hex");
const GROUP_FILES = ["intent.md", "enforcement.md", "acceptance.md", "judgment.md", "upkeep.md"];
const groupBytes = name => readFileSync(new URL(`specs/Principles/${name}`, REPO));

function pointer(anchor, sha = README_SHA) { return `specs/Principles/README.md#${anchor} sha256=${sha}`; }

function card() {
  return {
    unit_material: `# Phase P20\n\nwrite set: skills/wh-review/\n${"card body line\n".repeat(200)}`,
    intent_translation: "R-025 -> delivered by T003",
    source_refs: "specs/Principles/README.md#p-004",
    context_packet: "owner: P20/T003",
    principle_check: "P-004 → 验收以命令退出码为唯一判据 → 改成弄坏必红",
  };
}

function packet(unit, materials) {
  const attachment = root();
  return { attachment, built: buildReviewMaterials({ attachmentRoot: attachment, unit, materials }) };
}

function readMaterial(built, suffix) {
  const entry = built.deliveryManifest.find(item => item.path.includes(suffix));
  expect(entry, `packet is missing a material named ${suffix}`).toBeDefined();
  return { path: entry.path, text: readFileSync(join(built.bundleRoot, entry.path), "utf8"), bytes: entry.bytes };
}

describe("P20 principle slice: one delivered principle, cut from its own group file", () => {
  it("delivers exactly the named principle's text (normal path, #p-004)", () => {
    const { built } = packet("card", { ...card(), principle_source: pointer("p-004") });
    try {
      // The provider can now read P-004's rule without leaving the packet.
      const slice = readMaterial(built, PRINCIPLE_MATERIAL_KEY);
      expect(slice.text).toContain("P-004 不许假绿");
      expect(slice.text).toContain("退出 0、字符串匹配、计数、空输出，都不能当通过。");
      expect(slice.text).toContain("违反：拿命令退出 0 或空输出当通过");
      // Provenance is in the instruction, which costs the material budget nothing.
      const instructions = readFileSync(join(built.bundleRoot, "review-instructions.md"), "utf8");
      expect(instructions).toContain(PRINCIPLE_MATERIAL_KEY);
      expect(instructions).toContain("acceptance.md");
      expect(instructions).toContain(README_SHA);
      expect(instructions).toContain("read-only dispatch slice, not a second authority");
      console.log(`[principle-slice] #p-004 material ${slice.path}: ${slice.bytes} bytes`);
    } finally { built.dispose(); }
  });

  it("sends one principle, never the fifteen-row table or a whole group file", () => {
    const { built } = packet("card", { ...card(), principle_source: pointer("p-004") });
    try {
      const slice = readMaterial(built, PRINCIPLE_MATERIAL_KEY);
      // No second principle id rides along; the other fourteen stay out.
      const ids = [...slice.text.matchAll(/P-(\d{3})/gu)].map(match => match[1]);
      expect(new Set(ids)).toEqual(new Set(["004"]));
      // Neither the README table nor a complete group file is in the packet.
      for (const entry of built.deliveryManifest) {
        const text = readFileSync(join(built.bundleRoot, entry.path), "utf8");
        expect(text, `${entry.path} carries the README table`).not.toContain("| 原则 | 正文锚点 |");
        for (const group of GROUP_FILES) {
          expect(text, `${entry.path} carries the whole ${group}`).not.toBe(groupBytes(group).toString("utf8"));
        }
      }
      // The slice is a small citation, not a document.
      expect(slice.bytes).toBeLessThan(1024);
    } finally { built.dispose(); }
  });

  it("refuses an anchor that is no row of the README (PRINCIPLE_ANCHOR_NOT_FOUND)", () => {
    // The exact defect observed on 2026-12-02: #workflowhub-产品原则表 names the
    // document heading, not a principle, and still passed the shape check.
    for (const anchor of ["no-such-anchor", "p-016", "workflowhub-产品原则表"]) {
      expect(() => readPrincipleSlice(pointer(anchor), { surface: "unit/card" }))
        .toThrow(/PRINCIPLE_ANCHOR_NOT_FOUND/u);
      expect(() => packet("card", { ...card(), principle_source: pointer(anchor) }).built)
        .toThrow(/PRINCIPLE_ANCHOR_NOT_FOUND/u);
    }
  });

  it("refuses a row whose group file has no body at the declared slug (PRINCIPLE_BODY_NOT_FOUND)", () => {
    // A slug drift: the README row exists and links a heading that the group
    // file no longer has. Constructed against a scratch authority tree so the
    // real specs/Principles/ is never edited.
    const scratch = root();
    mkdirSync(join(scratch, "specs", "Principles"), { recursive: true });
    for (const group of GROUP_FILES) writeFileSync(join(scratch, "specs", "Principles", group), groupBytes(group));
    const readme = README_BYTES.toString("utf8");
    // Both the link text and its target name the anchor; drift both so the row
    // still exists but its target heading does.
    writeFileSync(join(scratch, "specs", "Principles", "README.md"),
      readme.replaceAll("acceptance.md#1-p-004-不许假绿", "acceptance.md#1-p-004-改过标题"));
    const driftedSha = createHash("sha256").update(readFileSync(join(scratch, "specs", "Principles", "README.md"))).digest("hex");
    expect(() => readPrincipleSlice(pointer("p-004", driftedSha), { surface: "unit/card", repositoryRoot: scratch }))
      .toThrow(/PRINCIPLE_BODY_NOT_FOUND/u);
    // Restoration is exact: with the real link back, the same scratch tree resolves.
    writeFileSync(join(scratch, "specs", "Principles", "README.md"), readme);
    expect(readPrincipleSlice(pointer("p-004", README_SHA), { surface: "unit/card", repositoryRoot: scratch }).principle).toBe("P-004");
    // And a group file that is simply absent refuses the same way.
    rmSync(join(scratch, "specs", "Principles", "acceptance.md"));
    expect(() => readPrincipleSlice(pointer("p-004", README_SHA), { surface: "unit/card", repositoryRoot: scratch }))
      .toThrow(/PRINCIPLE_BODY_NOT_FOUND/u);
    // Slicing is per-heading: a wrong slug yields null instead of a neighbouring body.
    expect(principleEntrySlice(groupBytes("acceptance.md").toString("utf8"), "1-p-005-不许假绿")).toBeNull();
  });

  it("refuses a pointer whose sha256 does not match the README (PRINCIPLE_SOURCE_DIGEST_MISMATCH)", () => {
    const flipped = `${README_SHA.slice(0, 63)}${README_SHA.endsWith("0") ? "1" : "0"}`;
    expect(() => readPrincipleSlice(pointer("p-004", flipped), { surface: "unit/card" }))
      .toThrow(/PRINCIPLE_SOURCE_DIGEST_MISMATCH/u);
    expect(() => packet("card", { ...card(), principle_source: pointer("p-004", flipped) }).built)
      .toThrow(/PRINCIPLE_SOURCE_DIGEST_MISMATCH/u);
  });

  it("admits the delivered set at the 307200-byte inline threshold and builds past the aggregate threshold", () => {
    // The largest Phase card in this task is 149937 bytes and one short pointer
    // is 104 bytes; that real set already sits at 163639. Its 201 remaining
    // bytes must still admit a slice.
    const slice = readPrincipleSlice(pointer("p-004"));
    const measured = 163639; // quality/tests/2026-12-02-061-p7-newstd-review-request.json six keys
    const total = measured + slice.bytes;
    expect(UNIT_INLINE_LIMIT_BYTES).toBe(307200);
    console.log(`[principle-slice] P7 measured six keys ${measured} + slice ${slice.bytes} = ${total} (cap ${UNIT_INLINE_LIMIT_BYTES}, headroom ${UNIT_INLINE_LIMIT_BYTES - total})`);
    expect(total, `delivered set ${total} exceeds the ${UNIT_INLINE_LIMIT_BYTES}-byte cap`).toBeLessThanOrEqual(UNIT_INLINE_LIMIT_BYTES);
    // The entry enforces the same total: one byte past the cap refuses.
    const attachment = root();
    const fixed = { intent_translation: "R", source_refs: "x", context_packet: "y", principle_check: "z" };
    const fixedBytes = Object.values(fixed).reduce((sum, value) => sum + Buffer.byteLength(value), 0);
    const pointerBytes = Buffer.byteLength(pointer("p-004"));
    const fill = UNIT_INLINE_LIMIT_BYTES - fixedBytes - pointerBytes - slice.bytes;
    const atCap = buildReviewMaterials({ attachmentRoot: attachment, unit: "card",
      materials: { ...fixed, principle_source: pointer("p-004"), unit_material: "x".repeat(fill) } });
    try {
      const delivered = atCap.deliveryManifest.filter(entry => entry.path.startsWith("materials/"))
        .reduce((sum, entry) => sum + entry.bytes, 0);
      expect(delivered, "the accepted packet should land exactly on the cap").toBe(UNIT_INLINE_LIMIT_BYTES);
    } finally { atCap.dispose(); }
    const overCap = buildReviewMaterials({ attachmentRoot: attachment, unit: "card",
      materials: { ...fixed, principle_source: pointer("p-004"), unit_material: "x".repeat(fill + 1) } });
    try {
      expect(overCap.deliveryManifest.some(entry => entry.path.startsWith("materials/") && entry.path.includes("unit_material"))).toBe(true);
    } finally { overCap.dispose(); }
  });

  it("keeps the pointer slot a pointer and refuses a caller-supplied slice", () => {
    // The shape check (no second authority) must stay exactly as strict.
    expect(() => packet("card", { ...card(), principle_source: "P-004 不许假绿：验收必须能被弄坏" }).built)
      .toThrow(/MATERIAL_INCOMPLETE.*principle_source/u);
    // And the slice cannot be smuggled in: only the entry cuts it.
    expect(() => packet("card", { ...card(), principle_source: pointer("p-004"), [PRINCIPLE_MATERIAL_KEY]: "P-004 不许假绿\n正文由调用方提供\n" }).built)
      .toThrow(/MATERIAL_FORBIDDEN.*principle_text/u);
  });

  it("declares principle_text in both required and generated for exactly the core units and retires the legacy ones", () => {
    const matrix = JSON.parse(readFileSync(new URL("runtime/review/stage-materials.json", REPO), "utf8"));
    for (const retired of ["decision-maker", "phase-maker", "spec-specify", "spec-plan"]) expect(matrix.units).not.toHaveProperty(retired);
    const core = ["card", "section", "task-maker", "run-phase", "spec-prd", "spec-maker"];
    for (const unit of core) {
      expect(matrix.units[unit].required, `${unit} must require the slice`).toContain(PRINCIPLE_MATERIAL_KEY);
      expect(matrix.units[unit].generated, `${unit} must generate the slice`).toContain(PRINCIPLE_MATERIAL_KEY);
      expect(matrix.units[unit].required, `${unit} must still require the pointer`).toContain("principle_source");
      // principle_text is generated, so it is not a caller-fillable blank.
      expect(unitMaterialRule(unit).generated).toContain(PRINCIPLE_MATERIAL_KEY);
      // Opening the slice does not open spec/research/design.
      for (const key of ["spec", "research", "design"]) expect(matrix.units[unit].forbidden).toContain(key);
    }
    // P22/T005（N-049）翻面：`card`／`section` 原来留可选，结果是代码审查面拿不到
    // 原则切片（37 条 finding 带锚 0 条）。两个面现在与八支核心单元同口径必填。
    // 本文件不在 P22 卡声明的写集里；这一处是为同一事实的第二处正本同步改动，
    // 见 P22 的 `reconcile.md`「写集外的一行」。
    for (const unit of ["card", "section"]) {
      expect(matrix.units[unit].required, `${unit} 现在与核心单元同口径必填`).toContain(PRINCIPLE_MATERIAL_KEY);
      expect(matrix.units[unit].generated, `${unit} must generate the slice`).toContain(PRINCIPLE_MATERIAL_KEY);
      expect(matrix.units[unit].required, `${unit} must still require the pointer`).toContain("principle_source");
    }
  });

  it("carries every one of the fifteen principles when its own row is named", () => {
    // The resolver is general, not a P-004 special case: all fifteen names
    // resolve, and each returns only its own body.
    for (let index = 1; index <= 15; index++) {
      const id = String(index).padStart(3, "0");
      const slice = readPrincipleSlice(pointer(`p-${id}`));
      expect(slice.principle).toBe(`P-${id}`);
      expect(slice.text, `P-${id} does not start with its own label`).toMatch(new RegExp(`^P-${id}\\s`, "u"));
      const ids = [...slice.text.matchAll(/P-(\d{3})/gu)].map(match => match[1]);
      expect(new Set(ids), `P-${id} slice leaks another principle`).toEqual(new Set([id]));
      expect(slice.bytes).toBeLessThan(PRINCIPLE_TEXT_LIMIT_BYTES);
    }
  });
});
