// ORACLE-PRUNE-SIZE / ORACLE-PRUNE-COLUMNS / ORACLE-PRUNE-COORD — skill-prune contract.
//
// The subject is the real repository: `skills/skill-prune/SKILL.md`, its two
// `references/*.md` templates, and every `path:line` / `path#anchor` coordinate
// those files carry. Every positive assertion reads production bytes. Each
// negative control rebuilds the same check against a mutated copy under
// mkdtempSync, so a check that silently stops checking turns its control green
// and fails the suite (the same shape `module-docs-contract.test.mjs` uses).
//
// Scan objects are exactly two kinds: the skill body under `skills/skill-prune`
// and candidate deliverable cards (a card is any text handed to this checker,
// e.g. `out/inventory.md` from an eval run). An empty coordinate set is red,
// not green: a scan that finds nothing has not checked anything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SKILL_DIR = "skills/skill-prune";
const SKILL = `${SKILL_DIR}/SKILL.md`;
const INVENTORY = `${SKILL_DIR}/references/inventory.md`;
const SCORECARD = `${SKILL_DIR}/references/scorecard.md`;
const SIZE_LIMIT = { lines: 80, bytes: 5120 };
const INVENTORY_COLUMNS = 5;
const SCORECARD_COLUMNS = 8;

// Anchor name -> same-role symbol. A coordinate is only green when the target
// line still carries the symbol that made the anchor true; a missing entry is
// "uncovered" and fails, never passes by default.
const ANCHOR_MAP = [
  { path: "skills/unit-kernel/SKILL.md", anchor: "唯一写主", symbol: "唯一写主" },
  { path: "skills/run-phase/SKILL.md", anchor: "先证目标失败", symbol: "先证目标失败" },
  { path: "AGENTS.md", anchor: "干活的规矩", symbol: "干活的规矩" },
  { path: "AGENTS.md", anchor: "卡住与升级", symbol: "卡住与升级" },
  { path: "AGENTS.md", anchor: "现在守什么边界", symbol: "现在守什么边界" },
];

function readText(path, root = ROOT) {
  try {
    return readFileSync(join(root, path), "utf8");
  } catch (error) {
    // Candidate cards can point at their own workspace files; the repository
    // root stays the fallback so repo-level pointers keep resolving.
    if (root !== ROOT) return readFileSync(join(ROOT, path), "utf8");
    throw error;
  }
}

function countLines(text) {
  if (text.length === 0) return 0;
  const breaks = text.split("\n").length - 1;
  return text.endsWith("\n") ? breaks : breaks + 1;
}

// Fields between pipes, i.e. what a reader counts as columns. `awk -F'|'` on
// `| a | b |` reports 4; the human column count is 2.
function tableColumns(row) {
  const cells = row.split("|");
  return cells.slice(1, cells.length - 1).map((cell) => cell.trim()).filter((cell) => cell.length > 0);
}

function isSeparatorRow(row) {
  return /^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(row.trim());
}

function tables(text) {
  const rows = text.split("\n");
  const found = [];
  rows.forEach((row, index) => {
    if (!isSeparatorRow(row)) return;
    const header = rows[index - 1] ?? "";
    if (!header.trim().startsWith("|")) return;
    found.push({ headerIndex: index - 1, header, columns: tableColumns(header) });
  });
  return found;
}

function assertSize(text, label = SKILL) {
  const lines = countLines(text);
  const bytes = Buffer.byteLength(text, "utf8");
  assert.ok(
    lines <= SIZE_LIMIT.lines,
    `ORACLE-PRUNE-SIZE ${label} 正文 ${lines} 行，超过上限 ${SIZE_LIMIT.lines} 行`,
  );
  assert.ok(
    bytes <= SIZE_LIMIT.bytes,
    `ORACLE-PRUNE-SIZE ${label} 正文 ${bytes} 字节，超过上限 ${SIZE_LIMIT.bytes} 字节`,
  );
}

function assertMainTable(text, { label, columns }) {
  const found = tables(text);
  assert.equal(found.length, 1, `ORACLE-PRUNE-COLUMNS ${label} 必须恰有一张主表，实得 ${found.length} 张`);
  const [table] = found;
  assert.equal(
    table.columns.length,
    columns,
    `ORACLE-PRUNE-COLUMNS ${label} 主表应为 ${columns} 列，实得 ${table.columns.length}：${table.columns.join(" / ")}`,
  );
  return table;
}

// --- coordinate scan -------------------------------------------------------

const LINE_COORD = /`?((?:[\w.-]+\/)*[\w.-]+\.(?:md|json|mjs|ya?ml)):(\d+(?:-\d+)?)`?/g;
const FRAGMENT_COORD = /`?((?:[\w.-]+\/)*[\w.-]+\.(?:md|json|mjs|ya?ml))#([\w\u4e00-\u9fff-]+)`?/g;
const QUOTED_ANCHOR = /「([^」]+)」/g;

function anchorEntry(path, anchor) {
  return ANCHOR_MAP.find((entry) => entry.path === path && (entry.anchor === anchor || entry.symbol === anchor));
}

function resolveFragment(path, anchor, root) {
  const entry = anchorEntry(path, anchor);
  if (!entry) return { ok: false, reason: `锚名「${anchor}」在 ${path} 的映射表里未覆盖` };
  const text = readText(path, root);
  const heading = new RegExp(`^#{1,6}\\s+.*${entry.symbol}`, "m");
  const resolved = heading.test(text);
  return resolved
    ? { ok: true, role: entry.symbol }
    : { ok: false, reason: `${path} 里找不到「${entry.symbol}」这一节，${path}#${anchor} 是悬空指针` };
}

function resolveLine(path, line, anchorsInText, root) {
  const anchorText = anchorsInText.join("\u0000");
  const entry = ANCHOR_MAP.find((candidate) => candidate.path === path && anchorText.includes(candidate.anchor))
    ?? ANCHOR_MAP.find((candidate) => candidate.path === path && anchorText.includes(candidate.symbol));
  if (!entry) return { ok: false, reason: `坐标 ${path}:${line} 的锚名未覆盖（同段锚名：${anchorsInText.join("、") || "无"}）` };
  const lines = readText(path, root).split("\n");
  const target = lines[Number(line) - 1];
  if (target === undefined) return { ok: false, reason: `坐标 ${path}:${line} 指向不存在的行（文件共 ${lines.length} 行）` };
  const resolved = target.includes(entry.symbol);
  return resolved
    ? { ok: true, role: entry.symbol }
    : { ok: false, reason: `坐标 ${path}:${line} 应指向「${entry.symbol}」，该行实为：${target.trim().slice(0, 80)}` };
}

// Anchors are collected per paragraph, not per line: the spec allows a
// `path` plus an anchor name anywhere in the same paragraph.
function paragraphAnchors(text) {
  const anchorsByLine = [];
  let current = [];
  for (const row of text.split("\n")) {
    if (row.trim() === "") {
      current = [];
      anchorsByLine.push([]);
      continue;
    }
    const own = [...row.matchAll(QUOTED_ANCHOR)].map((match) => match[1]);
    current = [...new Set([...current, ...own])];
    anchorsByLine.push(current);
  }
  return anchorsByLine;
}

function scanText(text, { root = ROOT, source = "<inline>" } = {}) {
  const coordinates = [];
  const anchorsByLine = paragraphAnchors(text);
  text.split("\n").forEach((row, index) => {
    const anchors = anchorsByLine[index];
    for (const match of row.matchAll(FRAGMENT_COORD)) {
      coordinates.push({ source, line: index + 1, raw: `${match[1]}#${match[2]}`, kind: "fragment", path: match[1], anchor: match[2], anchors });
    }
    for (const match of row.matchAll(LINE_COORD)) {
      const line = Number(match[2].split("-")[0]);
      coordinates.push({ source, line: index + 1, raw: `${match[1]}:${match[2]}`, kind: "line", path: match[1], targetLine: line, anchors });
    }
  });
  return coordinates.map((coordinate) => {
    const resolved = coordinate.kind === "fragment"
      ? resolveFragment(coordinate.path, coordinate.anchor, root)
      : resolveLine(coordinate.path, coordinate.targetLine, coordinate.anchors, root);
    return { ...coordinate, ...resolved };
  });
}

function assertCoordinates(scanned, label) {
  assert.ok(scanned.length > 0, `ORACLE-PRUNE-COORD ${label} 扫到 0 个坐标：空集按红处理，不按绿`);
  const stale = scanned.filter((coordinate) => !coordinate.ok);
  assert.deepEqual(
    stale.map((coordinate) => `${coordinate.source}:${coordinate.line} ${coordinate.raw} → ${coordinate.reason}`),
    [],
    `ORACLE-PRUNE-COORD ${label} 有 ${stale.length} 处坐标不指向当前角色`,
  );
}

function listMarkdown(dir, root = ROOT) {
  const absolute = join(root, dir);
  const out = [];
  for (const name of readdirSync(absolute)) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) out.push(...listMarkdown(rel, root));
    else if (name.endsWith(".md")) out.push(rel);
  }
  return out;
}

function scanSkillBody(root = ROOT) {
  const files = listMarkdown(SKILL_DIR, root);
  const counts = {};
  const scanned = files.flatMap((file) => {
    const found = scanText(readText(file, root), { root, source: file });
    counts[file] = found.length;
    return found;
  });
  return { files, scanned, counts };
}

// --- positive checks -------------------------------------------------------

test("ORACLE-PRUNE-SIZE: SKILL.md 行数与字节不超上限", () => {
  assertSize(readText(SKILL));
});

test("ORACLE-PRUNE-COLUMNS: 两张模板各一张主表，列数为 5 与 8", () => {
  const inventory = assertMainTable(readText(INVENTORY), { label: INVENTORY, columns: INVENTORY_COLUMNS });
  const scorecard = assertMainTable(readText(SCORECARD), { label: SCORECARD, columns: SCORECARD_COLUMNS });
  assert.deepEqual(inventory.columns, ["文件", "字节", "声明", "R/E/J/C/G", "处置与证据"]);
  assert.deepEqual(scorecard.columns, ["条件", "第1次", "第2次", "第3次", "中位", "必过项", "实际打开", "结论"]);
});

test("ORACLE-PRUNE-COORD: 技能正文与两张模板的坐标都指当前角色", () => {
  const { files, scanned, counts } = scanSkillBody();
  files.forEach((file) => {
    assert.ok(
      counts[file] > 0,
      `ORACLE-PRUNE-COORD ${file} 扫到 0 个坐标：分类空集按红处理，不按绿`,
    );
  });
  assertCoordinates(scanned, SKILL_DIR);
});

// Second scan object, per AC-PRUNE-007: candidate deliverable cards. The
// directory is supplied by the caller (`SKILL_PRUNE_CANDIDATE_DIR`, resolved
// against `SKILL_PRUNE_CANDIDATE_ROOT`); when it is supplied but yields no
// coordinate the run is red, so a candidate card set that stops carrying
// coordinates cannot pass silently.
//
// The candidate-card scan is caller-supplied: `SKILL_PRUNE_CANDIDATE_DIR`
// (relative to `SKILL_PRUNE_CANDIDATE_ROOT`) names a card set produced by a
// prune run. When the variable is unset the case is reported as skipped, not
// silently green; the real-file negative control above still exercises the
// scanner on a card on disk.
test("ORACLE-PRUNE-COORD: 候选成品卡目录（若给出）坐标同法核", (t) => {
  const dir = process.env.SKILL_PRUNE_CANDIDATE_DIR;
  if (!dir) return t.skip("未提供 SKILL_PRUNE_CANDIDATE_DIR：候选卡扫描由调用方提供目录");
  const cardRoot = resolve(process.env.SKILL_PRUNE_CANDIDATE_ROOT ?? process.cwd());
  const absolute = resolve(cardRoot, dir);
  const files = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".md")) files.push(path);
    }
  };
  walk(absolute);
  assert.ok(files.length > 0, `ORACLE-PRUNE-COORD 候选成品卡目录 ${absolute} 里没有 Markdown`);
  const scanned = files.flatMap((file) =>
    scanText(readFileSync(file, "utf8"), { root: cardRoot, source: file.slice(cardRoot.length + 1) }));
  assertCoordinates(scanned, "candidate-cards");
});

// --- negative controls -----------------------------------------------------

function copySkillDir() {
  const root = mkdtempSync(join(tmpdir(), "skill-prune-contract-"));
  // Coordinates point outside the skill directory, so the negative controls
  // need the whole scanned read surface, not just the skill body.
  const targets = [SKILL_DIR, ...new Set(ANCHOR_MAP.map((entry) => entry.path))];
  for (const target of targets) {
    const absolute = join(root, target);
    mkdirSync(dirname(absolute), { recursive: true });
    cpSync(join(ROOT, target), absolute, { recursive: true });
  }
  return root;
}

test("负向控制：正文加 3 行越限必须点名 ORACLE-PRUNE-SIZE", () => {
  const root = copySkillDir();
  try {
    const file = join(root, SKILL);
    const current = readFileSync(file, "utf8");
    const currentLines = current.split("\n").length;
    const filler = "filler\n".repeat(Math.max(4, 82 - currentLines));
    writeFileSync(file, `${current}${filler}`);
    const text = readFileSync(file, "utf8");
    assert.throws(
      () => assertSize(text),
      (error) => /ORACLE-PRUNE-SIZE/.test(error.message),
      "加到越限后 ORACLE-PRUNE-SIZE 必须失败并点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：正文超 5,120 字节必须点名 ORACLE-PRUNE-SIZE", () => {
  const root = copySkillDir();
  try {
    const file = join(root, SKILL);
    writeFileSync(file, `${readFileSync(file, "utf8")}\n${"x".repeat(6000)}`);
    assert.throws(
      () => assertSize(readFileSync(file, "utf8")),
      (error) => /ORACLE-PRUNE-SIZE/.test(error.message),
      "超过 5,120 字节后 ORACLE-PRUNE-SIZE 必须失败并点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：主表多一列必须点名 ORACLE-PRUNE-COLUMNS", () => {
  const root = copySkillDir();
  try {
    const file = join(root, INVENTORY);
    const text = readFileSync(file, "utf8").replace(
      /^\| 文件 \| 字节 \| 声明 \| R\/E\/J\/C\/G \| 处置与证据 \|$/m,
      "| 文件 | 字节 | 声明 | R/E/J/C/G | owner | 处置与证据 |",
    );
    assert.throws(
      () => assertMainTable(text, { label: INVENTORY, columns: INVENTORY_COLUMNS }),
      (error) => /ORACLE-PRUNE-COLUMNS/.test(error.message),
      "表头变成 6 列后 ORACLE-PRUNE-COLUMNS 必须失败并点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：模板里第二张主表必须点名 ORACLE-PRUNE-COLUMNS", () => {
  const text = readFileSync(join(ROOT, SCORECARD), "utf8") + "\n\n| 角色 | 恢复条件 |\n| --- | --- |\n| owner | 下次评审 |\n";
  assert.throws(
    () => assertMainTable(text, { label: SCORECARD, columns: SCORECARD_COLUMNS }),
    (error) => /ORACLE-PRUNE-COLUMNS/.test(error.message),
    "出现第二张表后 ORACLE-PRUNE-COLUMNS 必须失败并点名",
  );
});

test("负向控制：成品卡同一坐标只改主段落、漏改表格行必须点名该坐标", () => {
  // A candidate deliverable card is a real file on disk, scanned through the
  // same listing entry the routine check uses (`listMarkdown` + `scanText`); the
  // card fixes the prose coordinate and leaves the table row stale.
  const root = copySkillDir();
  try {
    mkdirSync(join(root, "out"), { recursive: true });
    writeFileSync(join(root, "out", "candidate-card.md"), dedent(`
      # 盘点成品卡

      主段落：写主规则见 \`skills/unit-kernel/SKILL.md:36\`「唯一写主」。

      | 文件 | 字节 | 声明 | R/E/J | 处置与证据 |
      | --- | --- | --- | --- | --- |
      | 方法正文 | 4,900 | 写主规则 | J | 见 \`skills/unit-kernel/SKILL.md:120\`「唯一写主」 |
    `));
    const cards = listMarkdown("out", root);
    assert.deepEqual(cards, ["out/candidate-card.md"], "成品卡必须作为一个真实 Markdown 文件被枚举到");
    const scanned = cards.flatMap((file) => scanText(readText(file, root), { root, source: file }));
    assert.throws(
      () => assertCoordinates(scanned, "out/candidate-card.md"),
      (error) => /ORACLE-PRUNE-COORD/.test(error.message) && /skills\/unit-kernel\/SKILL\.md:120/.test(error.message),
      "漏改的表格行坐标必须被点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：模板行号改成缺行必须点名 ORACLE-PRUNE-COORD", () => {
  const root = copySkillDir();
  try {
    const text = readFileSync(join(root, INVENTORY), "utf8").replace(
      /(skills\/unit-kernel\/SKILL\.md):(\d+)/,
      "$1:9999",
    );
    assert.throws(
      () => assertCoordinates(scanText(text, { root, source: INVENTORY }), INVENTORY),
      (error) => /ORACLE-PRUNE-COORD/.test(error.message) && /9999/.test(error.message),
      "缺行坐标必须被点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：悬空锚名必须点名 ORACLE-PRUNE-COORD", () => {
  const root = copySkillDir();
  try {
    const text = "指针：`AGENTS.md#已删除的节`。";
    assert.throws(
      () => assertCoordinates(scanText(text, { root, source: "card.md" }), "card.md"),
      (error) => /ORACLE-PRUNE-COORD/.test(error.message) && /已删除的节/.test(error.message),
      "悬空锚名必须被点名",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("负向控制：扫到 0 个坐标按红处理", () => {
  assert.throws(
    () => assertCoordinates([], "empty.md"),
    (error) => /ORACLE-PRUNE-COORD/.test(error.message) && /空集/.test(error.message),
    "空集必须失败，不按绿",
  );
});

function dedent(text) {
  const rows = text.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const indent = Math.min(...rows.filter((row) => row.trim()).map((row) => row.match(/^ */)[0].length));
  return `${rows.map((row) => row.slice(indent)).join("\n")}\n`;
}
