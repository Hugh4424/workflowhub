// P7 / AC-P7-002 —— ORACLE-P7-PHASE-SOURCE。
// 只证正文归属：phase-maker 三节方法正文恰一处；三个标识串只命中 phase-maker；
// spec-maker 只留两个指定锚的路径指针；其它单元不复制正文。
// 段落级扫描能抓「不带标题/标识串」的原文复制；整节改写漏检记覆盖限制，交独立读者。
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");

const PHASE = "skills/phase-maker/SKILL.md";
const MARKERS = ["P7-METHOD-SLICE", "P7-METHOD-READBACK", "P7-METHOD-RADIUS"];
const HEADINGS = [
  { heading: "## 首卡纵切", marker: "P7-METHOD-SLICE" },
  { heading: "### 首卡回读六项与三账", marker: "P7-METHOD-READBACK" },
  { heading: "## 未知半径与实现决策", marker: "P7-METHOD-RADIUS" },
];
const OTHERS = [
  "skills/decision-maker/SKILL.md",
  "skills/task-maker/SKILL.md",
  "skills/run-phase/SKILL.md",
];
const COPY_TARGETS = ["skills/spec-maker/SKILL.md", ...OTHERS];

function section(text, heading, nextHeadingPattern) {
  const start = text.indexOf(heading);
  expect(start, `读不到节「${heading}」`).toBeGreaterThan(-1);
  const rest = text.slice(start + heading.length);
  const next = rest.search(nextHeadingPattern);
  return next < 0 ? rest : rest.slice(0, next);
}

function paragraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 40)
    .filter((part) => !part.startsWith("P7-METHOD"))
    .filter((part) => !part.startsWith("#"));
}

function allMarkdown(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    // 2026-12-14 转正把原始技能整包归档到 `skills/legacy/2026-12-14-original/`
    // （manifest.json 的 kind=workflowhub-legacy-archive）。归档件不是活动技能，跳过。
    if (full.endsWith("/skills/legacy") || full.includes("/skills/legacy/")) continue;
    if (statSync(full).isDirectory()) out.push(...allMarkdown(full));
    else if (name.endsWith(".md")) out.push(full);
  }
  return out;
}

test("AC-P7-002 三节标题在 phase-maker 各恰一次，且各带稳定标识串", () => {
  const text = read(PHASE);
  for (const { heading, marker } of HEADINGS) {
    expect(text.split(heading).length - 1, `${heading} 不是恰一次`).toBe(1);
    const body = section(text, heading, /\n#{2,3} /);
    expect(body, `${heading} 缺标识串 ${marker}`).toContain(marker);
  }
  expect(text, "phase-maker 缺方法正文唯一一处的归属句").toContain("方法正文的唯一一处");
});

test("AC-P7-002 三个标识串全文只命中 phase-maker", () => {
  const files = [...allMarkdown(resolve(ROOT, "skills")), ...allMarkdown(resolve(ROOT, "workflows"))];
  for (const marker of MARKERS) {
    const hits = files.filter((file) => readFileSync(file, "utf8").includes(marker));
    const relative = hits.map((file) => file.replace(`${ROOT}/`, ""));
    expect(relative, `标识串 ${marker} 命中了其它文件`).toEqual([PHASE]);
  }
});

test("AC-P7-002 spec-maker 只两个指定锚的指针，其它单元零正文", () => {
  const spec = read("skills/spec-maker/SKILL.md");
  expect(spec, "spec-maker 缺 #首卡纵切 指针").toContain("skills/phase-maker/SKILL.md#首卡纵切");
  expect(spec, "spec-maker 缺 #首卡回读六项与三账 指针").toContain("skills/phase-maker/SKILL.md#首卡回读六项与三账");
  expect(spec, "spec-maker 出现了第三个方法指针").not.toContain("#未知半径与实现决策");
  for (const file of OTHERS) {
    const text = read(file);
    for (const marker of ["#首卡纵切", "#首卡回读六项与三账", "#未知半径与实现决策"]) {
      expect(text, `${file} 复制了 phase-maker 方法指针 ${marker}`).not.toContain(marker);
    }
  }
});

test("AC-P7-002 段落级扫描：不带标题/标识串的原文复制也能抓到", () => {
  const phase = read(PHASE);
  const bodies = HEADINGS.map(({ heading }) => section(phase, heading, /\n#{2,3} /));
  const copiedParagraphs = bodies.flatMap(paragraphs);
  expect(copiedParagraphs.length, "三节切不出 ≥40 字的段落，扫描没有覆盖").toBeGreaterThan(0);

  for (const file of COPY_TARGETS) {
    const text = read(file);
    for (const paragraph of copiedParagraphs) {
      expect(text.includes(paragraph), `${file} 复制了 phase-maker 的段落原文：${paragraph.slice(0, 40)}…`).toBe(false);
    }
  }

  // 负控：把一段原文塞进 spec-maker 文本，扫描必须命中；带标识串也一样。
  const spec = read("skills/spec-maker/SKILL.md");
  const sample = copiedParagraphs[0];
  expect(spec + `\n\n${sample}\n`).toContain(sample);
  const fake = spec + `\n\nP7-METHOD-SLICE\n\n${sample}\n`;
  expect(copiedParagraphs.some((paragraph) => fake.includes(paragraph)), "改写复制带标识串时段落扫描漏检").toBe(true);
});
