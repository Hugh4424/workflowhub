// ORACLE-DOC-001/002/003 — module documentation contract.
//
// The subject is the real repository: `specs/modules/index.md`,
// `specs/modules/capture-settlement.md`, the module pointers in
// `AGENTS.md`/`GLOSSARY.md`, and the code anchors the module document names.
// Every assertion reads production bytes; nothing here re-implements the
// capture-settlement rules. The negative controls rebuild each check against a
// mutated copy of the whole read surface under mkdtempSync, so a check that
// silently stops checking turns the negative control green and fails the suite.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const MODULE_DOC = "specs/modules/capture-settlement.md";
const INDEX_DOC = "specs/modules/index.md";
const FINGERPRINT = /^\| ([^|]+?) \| `([^`]+)` \| `([^`]+)` \| `([^`]+)` \| `?([0-9a-f]{64})`? \|$/;
// The four things must name their post-P1 residence. `legacyFile`/`legacySymbol`
// keep the migrating state honest only until the backfill lands; the
// standardized state has no way back to the old names.
const HARD_ANCHORS = [
  {
    symbol: "CAPTURE_SETTLEMENT_CONTRACT",
    label: "唯一合同",
    file: "src/capture-settlement/domain/reuse-rule.mjs",
    legacyFile: "runtime/interface/output-reuse.mjs",
    legacySymbol: "CAPTURE_SETTLEMENT_CONTRACT",
  },
  {
    symbol: "classifyCaptureOutput",
    label: "业务规则",
    file: "src/capture-settlement/domain/reuse-rule.mjs",
    legacyFile: "runtime/interface/output-reuse.mjs",
    legacySymbol: "classifyCaptureOutput",
  },
  {
    symbol: "createSettleCaptureOutput",
    label: "执行步骤",
    file: "src/capture-settlement/usecases/settle-capture-output.mjs",
    legacyFile: "tools/cli/stage-runtime.mjs",
    legacySymbol: "captureOutputSettlement",
  },
];
const ENTRY_ASSEMBLY = { symbol: "captureOutputSettlement", file: "tools/cli/stage-runtime.mjs" };
const CONTRACT_COPY = ["semantics.reasons", "exceptions.invalidInput", "state.replay", "shape.input", "identity:", "shape:", "semantics:", "exceptions:", "state:"];
// Set in the child process the negative controls spawn: the copy runs the real
// assertions but must not spawn a second generation of copies.
const NEGATIVE_CONTROL = "MODULE_DOCS_NEGATIVE_CONTROL";

const read = (relative, root = ROOT) => readFileSync(join(root, relative), "utf8");
const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
// Existence is a line-anchored declaration, never a substring: a comment or a
// fixture that merely contains the name must not satisfy the anchor. The
// migrating state may name the compatibility bucket, which only re-exports.
const defines = (source, symbol) => new RegExp(`^(?:export )?(?:async )?(?:const|let|var|function) ${symbol}\\b`, "m").test(source)
  || new RegExp(`^export \\{[^}]*\\b${symbol}\\b`, "m").test(source);

function sliceByMarkers(text, startMarker, endMarker) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => new RegExp(startMarker).test(line));
  if (start < 0) return null;
  const end = endMarker === "EOF" ? lines.length : lines.findIndex((line, index) => index > start && new RegExp(endMarker).test(line));
  if (end < 0 || end <= start) return null;
  return lines.slice(start, end).join("\n");
}

function fingerprintRows(docText) {
  return docText
    .split("\n")
    .map((line) => FINGERPRINT.exec(line))
    .filter(Boolean)
    .map(([, name, file, start, end, digest]) => ({ name: name.trim(), file, start, end, digest }));
}

function checkFingerprints(docText, root = ROOT) {
  const rows = fingerprintRows(docText);
  // A bare count hides which anchor was lost. The declared set is the contract.
  assert.deepEqual(
    rows.map((row) => row.name),
    ["顶层常量", "合同对象", "合同校验助手", "入参校验", "分类器", "谓词与候选", "端口声明", "读适配器", "用例", "写保护"],
    "锚指纹表 must declare exactly the ten declared anchors, in order",
  );
  const drift = [];
  for (const row of rows) {
    const slice = sliceByMarkers(read(row.file, root), row.start, row.end);
    if (slice === null) {
      drift.push(`${row.name}: 起止正则匹配不到 (${row.file})`);
      continue;
    }
    if (sha256(slice) !== row.digest) drift.push(`${row.name}: ${row.file} 切片已变`);
  }
  return drift;
}

function repoTargets(text) {
  const linked = [...text.matchAll(/\]\((<?)(specs\/[^)\s>]+)>?\)/g)].map(([, , target]) => target);
  const quoted = [...text.matchAll(/`(specs\/[^`\s]+\.md)`/g)].map(([, target]) => target);
  return [...linked, ...quoted].map((target) => target.split("#")[0]);
}

function walk(dir, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, found);
    else if (entry.name.endsWith(".mjs")) found.push(path);
  }
  return found;
}

// Copy every byte the three oracles read into a throwaway root. `specs/archive`
// is the 77 MB read-only archive; it is linked instead of copied because no
// mutation ever targets it and only its existence is checked through pointers.
function copyReadSurface(scratch) {
  for (const file of ["AGENTS.md", "GLOSSARY.md"]) cpSync(join(ROOT, file), join(scratch, file));
  cpSync(join(ROOT, "tests", "contract"), join(scratch, "tests", "contract"), { recursive: true });
  for (const dir of ["runtime", "src", "tools"]) cpSync(join(ROOT, dir), join(scratch, dir), { recursive: true });
  cpSync(join(ROOT, "specs"), join(scratch, "specs"), {
    recursive: true,
    filter: (source) => !(dirname(source) === join(ROOT, "specs") && basename(source) === "archive"),
  });
  symlinkSync(join(ROOT, "specs", "archive"), join(scratch, "specs", "archive"), "dir");
}

function runOnCopy(mutate) {
  const scratch = mkdtempSync(join(tmpdir(), "module-docs-negative-"));
  try {
    copyReadSurface(scratch);
    mutate(scratch);
    // Plain `node <test file>` runs the same assertions but Node refuses a
    // nested `node --test` ("run() is being called recursively"). Clearing
    // NODE_TEST_CONTEXT keeps the child output readable TAP instead of the
    // parent's serialized channel.
    const env = { ...process.env, [NEGATIVE_CONTROL]: "1" };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(process.execPath, [join(scratch, "tests", "contract", "module-docs-contract.test.mjs")], {
      cwd: scratch,
      encoding: "utf8",
      timeout: 120_000,
      env,
    });
    return { status: result.status, output: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function sectionBody(text, heading) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`### ${heading} `));
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("### "));
  return rest.slice(0, end < 0 ? rest.length : end).join("\n");
}

function removeSection(text, heading) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`### ${heading}`));
  if (start < 0) return text;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("### "));
  const next = end < 0 ? lines.length : start + 1 + end;
  return [...lines.slice(0, start), ...lines.slice(next)].join("\n");
}

test("ORACLE-DOC-001 the module document names the four things as post-P1 code symbols, not as rule copies", () => {
  const doc = read(MODULE_DOC);
  for (const label of ["业务规则", "调用入口", "执行步骤", "唯一合同"]) {
    assert.match(doc, new RegExp(`^### ${label} `, "m"), `四样小节「${label}」 must exist in ${MODULE_DOC}`);
  }
  const stateLine = /^- \*\*状态\*\*：(.+)$/m.exec(doc)?.[1]?.trim() ?? "";
  const standardized = stateLine.startsWith("已标准化");
  const migrating = stateLine.startsWith("迁移中") || doc.includes("状态：计划");
  assert.ok(standardized || migrating, `状态 must be 迁移中 or 已标准化, got「${stateLine}」`);
  for (const key of ["owner", "最近核对", "更新触发"]) {
    assert.match(doc, new RegExp(`^- \\*\\*${key}\\*\\*[^：]*：`, "m"), `${MODULE_DOC} must keep the「${key}」metadata`);
  }
  if (migrating) {
    assert.match(doc, /owner P1/, "planned anchors must name the owner");
    assert.match(doc, /回填点/, "planned anchors must name when they get backfilled");
  } else {
    assert.ok(!/计划住所/.test(doc), "after backfill no planned residence may remain");
  }

  for (const anchor of HARD_ANCHORS) {
    // The anchor lives in its own four-things section: a contract pointer in
    // another section must never satisfy the business-rule row.
    const body = sectionBody(doc, anchor.label);
    assert.ok(body, `${MODULE_DOC} must carry the「${anchor.label}」section`);
    assert.ok(body.includes(`\`${anchor.symbol}\``), `${MODULE_DOC}「${anchor.label}」must name ${anchor.symbol}`);
    const usesRealHome = body.includes(`\`${anchor.file}:`);
    const targetFile = standardized || usesRealHome ? anchor.file : anchor.legacyFile;
    const targetSymbol = targetFile === anchor.file ? anchor.symbol : anchor.legacySymbol;
    assert.ok(defines(read(targetFile), targetSymbol), `${targetFile} must still define ${targetSymbol} (${anchor.label} anchor)`);
    assert.ok(body.includes(`\`${targetFile}:`), `${MODULE_DOC} must point「${anchor.label}」at ${targetFile} with a line`);
    // Symbol and pointer must share one line, so a neighbouring row cannot
    // satisfy this anchor.
    assert.ok(
      body.split("\n").some((line) => line.includes(`\`${anchor.symbol}\``) && line.includes(`\`${targetFile}:`)),
      `${MODULE_DOC}「${anchor.label}」must name ${anchor.symbol} and ${targetFile} on the same line`,
    );
  }
  const entryBody = sectionBody(doc, "调用入口");
  assert.match(entryBody, /verify --action=execute/, "the entry anchor must be a real command line, not a general phrase");
  assert.ok(entryBody.includes(`\`${ENTRY_ASSEMBLY.file}:`), `the entry anchor must open ${ENTRY_ASSEMBLY.file} with a line`);
  assert.ok(
    entryBody.split("\n").some((line) => line.includes(`\`${ENTRY_ASSEMBLY.symbol}\``) && line.includes(`\`${ENTRY_ASSEMBLY.file}:`)),
    `the entry section must name ${ENTRY_ASSEMBLY.symbol} and ${ENTRY_ASSEMBLY.file} on the same line`,
  );
  assert.ok(defines(read(ENTRY_ASSEMBLY.file), ENTRY_ASSEMBLY.symbol), `${ENTRY_ASSEMBLY.file} must still define ${ENTRY_ASSEMBLY.symbol}`);
  for (const forbidden of CONTRACT_COPY) {
    assert.ok(!doc.includes(forbidden), `${MODULE_DOC} must not copy contract internals (${forbidden})`);
  }

  if (process.env[NEGATIVE_CONTROL] === "1") return;
  const broken = runOnCopy((scratch) => {
    const path = join(scratch, MODULE_DOC);
    writeFileSync(path, removeSection(readFileSync(path, "utf8"), "业务规则"));
  });
  assert.notEqual(broken.status, 0, `deleting the「业务规则」四样小节 must turn the check red, got exit ${broken.status}`);
  assert.match(broken.output, /四样小节/, `the rejection must name the missing 四样小节, got: ${broken.output.slice(-2000)}`);

  const crossSection = runOnCopy((scratch) => {
    const path = join(scratch, MODULE_DOC);
    const text = readFileSync(path, "utf8");
    const body = sectionBody(text, "业务规则");
    const rehomed = body.replace("`src/capture-settlement/domain/reuse-rule.mjs:143`", "`runtime/interface/output-reuse.mjs:143`");
    assert.notEqual(rehomed, body, "the business-rule section must carry the real classifier pointer");
    writeFileSync(path, text.replace(body, rehomed));
  });
  assert.notEqual(crossSection.status, 0, `a business-rule section pointing back at the compat bucket must be rejected, got exit ${crossSection.status}`);
  assert.match(crossSection.output, /业务规则/, `the rejection must name the 业务规则 anchor, got: ${crossSection.output.slice(-2000)}`);
});

test("ORACLE-DOC-002 the index resolves every pointer and stays a pointer-only index", () => {
  const index = read(INDEX_DOC);
  const header = index.split("\n").find((line) => line.startsWith("| 模块 |"));
  assert.equal(header, "| 模块 | 业务词 | 文档指针 | 状态 |", "索引列数 must stay exactly four (模块/业务词/文档指针/状态)");
  assert.ok(!/node tools\//.test(index), "the index must not carry commands");
  assert.ok(!/ORACLE-/.test(index), "the index must not carry acceptance oracles");

  const rows = index.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| 模块 |") && !line.startsWith("| --- "));
  assert.ok(rows.length >= 7, "the index must list the sample module and every legacy module row");
  const states = rows.map((row) => row.split("|")[4].trim());
  assert.ok(states.every((state) => /迁移中|已标准化|未标准化/.test(state)), "every index row must declare one of the three states");
  assert.ok(states.some((state) => state.startsWith("未标准化")), "at least one legacy row must stay unstandardized");
  const sample = rows.find((row) => row.includes("捕获输出复用"));
  assert.ok(sample && /迁移中|已标准化/.test(sample.split("|")[4]), "the sample module row must be migrating or standardized");
  assert.ok(!/`[^`]*node [^`]*`/.test(index), "the index must not carry command lines in backticks");
  assert.match(read("AGENTS.md"), /^## 从业务问题查模块$/m, "the AGENTS module lookup section must exist");
  assert.match(read("AGENTS.md"), /### 核心模块$/m, "the AGENTS core module table must exist");
  const missing = [];
  for (const row of rows) {
    assert.ok(row.split("|").length === 6, `every index row must fill four columns: ${row}`);
    for (const target of repoTargets(row)) {
      if (!existsSync(join(ROOT, target))) missing.push(target);
    }
  }
  assert.deepEqual(missing, [], `index pointers must open: ${missing.join(", ")}`);
  assert.match(index, /捕获输出复用/, "the index must carry the business word「捕获输出复用」");
  assert.match(index, /T005/, "the index must keep the T005 entry for unstandardized modules");

  const doc = read(MODULE_DOC);
  for (const section of ["状态、owner 与更新触发", "模块边界", "四样指到代码", "依赖与为什么", "测试", "六场景怎么用", "锚指纹", "未标准化边界与旧改入口"]) {
    assert.match(doc, new RegExp(`^## ${section}`, "m"), `${MODULE_DOC} must keep the「${section}」section`);
  }

  for (const file of ["AGENTS.md", "GLOSSARY.md"]) {
    const targets = repoTargets(read(file));
    assert.ok(targets.length > 0, `${file} must keep at least one specs/ pointer`);
    for (const target of targets) {
      assert.ok(existsSync(join(ROOT, target)), `${file} link must open: ${target}`);
    }
  }
  assert.ok(read("AGENTS.md").includes("specs/modules/index.md"), "AGENTS.md must point at the module index");
  for (const term of ["模块文档（specs/modules）", "锚指纹"]) {
    assert.ok(read("GLOSSARY.md").includes(term), `GLOSSARY.md must keep the「${term}」term`);
  }

  if (process.env[NEGATIVE_CONTROL] === "1") return;
  const fiveColumns = runOnCopy((scratch) => {
    const path = join(scratch, INDEX_DOC);
    writeFileSync(path, readFileSync(path, "utf8").replace("| 模块 | 业务词 | 文档指针 | 状态 |", "| 模块 | 业务词 | 文档指针 | 状态 | 命令 |"));
  });
  assert.notEqual(fiveColumns.status, 0, `a five-column index must be rejected, got exit ${fiveColumns.status}`);
  assert.match(fiveColumns.output, /索引列数/, `the rejection must name the 索引列数, got: ${fiveColumns.output.slice(-2000)}`);
});

test("ORACLE-DOC-003 a code change without a document update fails, and the check is not a no-op", (t) => {
  const doc = read(MODULE_DOC);
  assert.deepEqual(checkFingerprints(doc), [], "declared anchors must match the current slices");

  const scratch = mkdtempSync(join(tmpdir(), "module-docs-contract-"));
  try {
    for (const relative of ["src/capture-settlement/domain/reuse-rule.mjs", "src/capture-settlement/ports/capture-settlement-port.mjs", "src/capture-settlement/usecases/settle-capture-output.mjs", "runtime/interface/capture-settlement-receipts.mjs", "runtime/interface/run-command.mjs"]) {
      mkdirSync(dirname(join(scratch, relative)), { recursive: true });
      writeFileSync(join(scratch, relative), read(relative));
    }

    const driftedFile = join(scratch, "src/capture-settlement/domain/reuse-rule.mjs");
    writeFileSync(
      driftedFile,
      readFileSync(driftedFile, "utf8").replace(
        "  if (!isSameBytes(input.previousBytes, input.freshBytes))",
        "  if (!isSameBytes(input.previousBytes, input.freshBytes)) // drifted",
      ),
    );
    const drift = checkFingerprints(doc, scratch);
    assert.ok(drift.some((item) => item.startsWith("分类器")), `classifier slice change must be reported, got: ${drift.join("; ")}`);
    t.diagnostic(`RED ${scratch} 分类器切片改动被点名：${drift.join("; ")}`);

    // Check the tampered value against the untouched repository, so the
    // classifier line above cannot mask this control.
    const tampered = doc.replace(/([0-9a-f]{64})/, (hex) => `${hex.slice(0, 63)}${hex.endsWith("0") ? "1" : "0"}`);
    const fake = checkFingerprints(tampered);
    assert.ok(fake.length > 0, "a tampered fingerprint value must be rejected on its own");

    const missingMarker = doc.replace(/\| `\^export function classifyCaptureOutput\\\(` \|/, "| `^export function renamedCaptureOutput\\(` |");
    const unanchored = checkFingerprints(missingMarker, scratch);
    assert.ok(unanchored.some((item) => item.includes("起止正则匹配不到")), "a slice marker that no longer matches must be reported, not skipped");
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  const contractSlice = sliceByMarkers(read("src/capture-settlement/domain/reuse-rule.mjs"), "^export const CAPTURE_SETTLEMENT_CONTRACT", "^function assertClassifierInput\\(");
  for (const element of ["identity", "shape", "semantics", "exceptions", "state"]) {
    assert.ok(new RegExp(`^  ${element}:`, "m").test(contractSlice ?? ""), `the only contract must declare the ${element} element`);
  }

  const declarations = ["runtime", "src", "tools", "core", "scripts"]
    .filter((dir) => existsSync(join(ROOT, dir)))
    .flatMap((dir) => walk(join(ROOT, dir)))
    .filter((path) => readFileSync(path, "utf8").includes("export const CAPTURE_SETTLEMENT_CONTRACT"));
  assert.equal(declarations.length, 1, `CAPTURE_SETTLEMENT_CONTRACT must have exactly one declaration, got: ${declarations.join(", ")}`);
  for (const file of ["specs/api/contract.md", "tests/contract/clean-architecture-contract.test.mjs", MODULE_DOC]) {
    assert.ok(read(file).includes("CAPTURE_SETTLEMENT_CONTRACT"), `${file} must reference the same contract anchor`);
  }
});
