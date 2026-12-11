// ORACLE-DOC-001/002/003 — module documentation contract.
//
// The subject is the real repository: `specs/modules/index.md`,
// `specs/modules/capture-settlement.md`, the module pointers in
// `AGENTS.md`/`GLOSSARY.md`, the responsibility registration in
// `docs/architecture/move-map.json`, and the code anchors the module document
// names. Every assertion reads production bytes; nothing here re-implements the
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
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const MODULE_DOC = "specs/modules/capture-settlement.md";
const INDEX_DOC = "specs/modules/index.md";
const MOVE_MAP = "docs/architecture/move-map.json";
const CAPTURE_DOMAIN = "src/capture-settlement/domain/reuse-rule.mjs";
const DECISION_DOMAIN = "src/decision-chain/domain/commitment-rule.mjs";
const CAPTURE_CARD = "specs/modules/capture-settlement.md";
const DECISION_CARD = "specs/modules/decision-chain.md";
const RUN_COMMAND = "runtime/interface/run-command.mjs";
const TASK_HANDLE = "runtime/task/task-handle.mjs";
const USE_CASE = "src/capture-settlement/usecases/settle-capture-output.mjs";
const STAGE_RUNTIME = "tools/cli/stage-runtime.mjs";
const N1_FILE = "tests/contract/card05-runtime-target-behavior.test.mjs";
const N1_TITLE = "N1 target: public verify preserves real nonzero receipt and summarizes it in stage evidence";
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
const declares = (source, symbol) => new RegExp(`^(?:export )?(?:async )?(?:const|let|var|function) ${symbol}\\b`, "m").test(source);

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
    ["顶层常量", "合同对象", "合同校验助手", "入参校验", "分类器", "谓词与候选", "端口声明", "读适配器", "用例", "写保护", "入口构造"],
    "锚指纹表 must declare exactly the eleven declared anchors, in order",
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
  mkdirSync(join(scratch, "docs", "architecture"), { recursive: true });
  cpSync(join(ROOT, MOVE_MAP), join(scratch, MOVE_MAP));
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
  const end = rest.findIndex((line) => line.startsWith("### ") || line.startsWith("## "));
  return rest.slice(0, end < 0 ? rest.length : end).join("\n");
}

function sectionBodyByHeading(text, heading) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line === `## ${heading}`);
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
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

// Inline code spans are the only place a four-things coordinate may live. Fenced
// blocks also use backticks, so they are removed before pairing spans.
const stripFences = (text) => text.replace(/```[\s\S]*?```/g, "");

// Every backticked `path:line`, plus the same-file `:line` shorthand that follows
// a full path. A shorthand without a preceding path is named, not guessed.
function inlineRefs(text) {
  const refs = [];
  let lastFile = null;
  for (const match of stripFences(text).matchAll(/`([^`\n]+?)`/g)) {
    const raw = match[1].trim();
    const full = /^([^\s:]+\.(?:mjs|md|json)):(\d+)$/.exec(raw);
    if (full) {
      lastFile = full[1];
      refs.push({ file: full[1], line: Number(full[2]), raw });
      continue;
    }
    const short = /^:(\d+)$/.exec(raw);
    if (short) {
      assert.ok(lastFile, `同文件简写 ${raw} 前没有可解析的文件路径`);
      refs.push({ file: lastFile, line: Number(short[1]), raw });
    }
  }
  return refs;
}

// The four things are judged by the role the opened line actually plays. A
// parameter check, a same-named private function or a comment cannot satisfy the
// assembly/call role even though the symbol name appears on that line.
const FOUR_THINGS = [
  {
    section: "业务规则",
    refs: [
      { file: CAPTURE_DOMAIN, role: "分类器 classifyCaptureOutput 的声明", ok: (line) => /^export function classifyCaptureOutput\(input\) \{/.test(line) },
      { file: CAPTURE_DOMAIN, role: "同一调用判定 isSameInvocation 的声明", ok: (line) => /^export function isSameInvocation\(previous, observed\) \{/.test(line) },
      { file: CAPTURE_DOMAIN, role: "字节比较 isSameBytes 的声明", ok: (line) => /^export function isSameBytes\(left, right\) \{/.test(line) },
      { file: CAPTURE_DOMAIN, role: "候选选择 selectCandidateRef 的声明", ok: (line) => /^export function selectCandidateRef\(/.test(line) },
      { file: "runtime/interface/output-reuse.mjs", role: "兼容桶 re-export（不是第二份判断）", ok: (line) => /^export \{ CAPTURE_SETTLEMENT_CONTRACT, classifyCaptureOutput, isSameInvocation, isSameBytes \} from "\.\.\/\.\.\/src\/capture-settlement\/domain\/reuse-rule\.mjs";$/.test(line) },
    ],
  },
  {
    section: "调用入口",
    refs: [
      {
        file: STAGE_RUNTIME,
        role: "任一引用存在即进入结算的真实入口构造",
        ok: (line) => /^\s{4}const settlement = input\.output_ref !== undefined \|\| input\.receipt_ref !== undefined \? captureOutputSettlement\(input, recordDir\) : null;\s*$/.test(line),
      },
      { file: STAGE_RUNTIME, role: "唯一装配 captureOutputSettlement 的定义", ok: (line) => /^function captureOutputSettlement\(input, recordDir\) \{/.test(line) },
      { file: STAGE_RUNTIME, role: "引入读适配器 createReceiptFilePort", ok: (line) => line === 'import { createReceiptFilePort } from "../../runtime/interface/capture-settlement-receipts.mjs";' },
      { file: STAGE_RUNTIME, role: "引入用例 createSettleCaptureOutput", ok: (line) => line === 'import { createSettleCaptureOutput } from "../../src/capture-settlement/usecases/settle-capture-output.mjs";' },
      { file: "runtime/interface/runtime-facade.mjs", role: "公开行为 verify 在七类清单", ok: (line) => /^\s*"verify",\s*$/.test(line) },
      { file: STAGE_RUNTIME, role: "公开分派 verify:execute → capture-tests", ok: (line) => /^\s*"verify:execute": "capture-tests",\s*$/.test(line) },
    ],
  },
  {
    section: "执行步骤",
    refs: [
      { file: USE_CASE, role: "用例 createSettleCaptureOutput 的声明", ok: (line) => /^export function createSettleCaptureOutput\(/.test(line) },
      { file: "src/capture-settlement/ports/capture-settlement-port.mjs", role: "端口 CAPTURE_SETTLEMENT_PORT 的声明", ok: (line) => /^export const CAPTURE_SETTLEMENT_PORT = Object\.freeze\(\{/.test(line) },
      { file: "runtime/interface/capture-settlement-receipts.mjs", role: "读适配器 createReceiptFilePort 的声明", ok: (line) => /^export function createReceiptFilePort\(/.test(line) },
      { file: RUN_COMMAND, role: "写端口 createReceiptPublisher 的声明", ok: (line) => /^function createReceiptPublisher\(/.test(line) },
      { file: RUN_COMMAND, role: "写端口 publishReceipt 的方法", ok: (line) => /^\s+async publishReceipt\(\{ output_ref, disposition, error \} = \{\}\) \{/.test(line) },
      { file: "src/capture-settlement/ports/capture-settlement-port.mjs", role: "端口校验 assertCaptureSettlementPort 的声明", ok: (line) => /^export function assertCaptureSettlementPort\(/.test(line) },
      { file: RUN_COMMAND, role: "写保护 settleOutputReference 的声明", ok: (line) => /^function settleOutputReference\(/.test(line) },
    ],
  },
  {
    section: "唯一合同",
    refs: [
      { file: CAPTURE_DOMAIN, role: "合同 CAPTURE_SETTLEMENT_CONTRACT 的声明", ok: (line) => /^export const CAPTURE_SETTLEMENT_CONTRACT = Object\.freeze\(\{/.test(line) },
      { file: "runtime/interface/output-reuse.mjs", role: "旧路径仅 re-export 同一合同", ok: (line) => /^export \{ CAPTURE_SETTLEMENT_CONTRACT,/.test(line) && line.includes('from "../../src/capture-settlement/domain/reuse-rule.mjs"') },
      { file: RUN_COMMAND, role: "写保护从旧路径 import isSameBytes", ok: (line) => line === 'import { isSameBytes } from "./output-reuse.mjs";' },
      { file: "tests/contract/clean-architecture-contract.test.mjs", role: "合同测试读取同一符号", ok: (line) => /^\s*const contract = subject\.CAPTURE_SETTLEMENT_CONTRACT;\s*$/.test(line) },
      { file: "tests/contract/clean-architecture-capture-compat.test.mjs", role: "兼容测试读取同一符号", ok: (line) => /^const ORIGINAL_SYMBOLS = \["CAPTURE_SETTLEMENT_CONTRACT",/.test(line) },
      { file: "tests/contract/stage-evidence-contract.test.mjs", role: "公开入口 oracle 的具名用例", ok: (line) => /^test\('ORACLE-CAPTURE-CONTRACT-PUBLIC /.test(line) },
    ],
  },
];

// Read the line number from the card, then judge the line's actual role. No
// expected line numbers are frozen here: moving a symbol only requires updating
// the card, and a stale card is named with its section, file, actual line and
// expected role.
function assertFourThings(docText, root = ROOT) {
  for (const { section, refs: expected } of FOUR_THINGS) {
    const body = sectionBody(docText, section);
    assert.ok(body, `${MODULE_DOC} 缺少「${section}」四样小节`);
    const actual = inlineRefs(body);
    // Judge the coordinates the card actually gives before requiring the full
    // set: a stale pointer must name its wrong line even while a newly required
    // coordinate is still missing from the card.
    actual.forEach((ref, index) => {
      const role = expected[index];
      assert.ok(role, `${MODULE_DOC}「${section}」第 ${index + 1} 个坐标 ${ref.raw} 未分配角色，四样坐标必须是白名单`);
      assert.equal(ref.file, role.file, `${MODULE_DOC}「${section}」第 ${index + 1} 个坐标应指向 ${role.file}，实得 ${ref.file}`);
      let source;
      try {
        source = read(ref.file, root);
      } catch (error) {
        assert.fail(`${section} ${ref.file}:${ref.line} 打不开：${error.code ?? error.message}`);
      }
      const view = source.split("\n")[ref.line - 1];
      assert.notEqual(view, undefined, `${section} ${ref.file}:${ref.line} 超出文件行数`);
      assert.ok(role.ok(view), `${section} 的 ${ref.file}:${ref.line} 应指向「${role.role}」，实得第 ${ref.line} 行：${view.trim()}`);
    });
    assert.equal(
      actual.length,
      expected.length,
      `${MODULE_DOC}「${section}」应含 ${expected.length} 个源码坐标，实得 ${actual.length}：${actual.map((ref) => ref.raw).join("、") || "无"}`,
    );
  }
}

// The dependency table repeats two entry coordinates. DOC-001's four-things
// whitelist stops at the four sections, so a stale row here would survive the
// suite; role-check this row too (the row says"入口装配" but one coordinate is
// the settlement construction).
function assertDependencyEntry(docText, root = ROOT) {
  const row = docText.split("\n").find((line) => line.startsWith("| 入口装配 |"));
  assert.ok(row, `${MODULE_DOC} 的「依赖与为什么」必须保留入口装配行`);
  const refs = inlineRefs(row);
  assert.equal(refs.length, 2, `入口装配行必须给装配与入口构造两个坐标，实得 ${refs.length}`);
  refs.forEach((ref) => assert.equal(ref.file, STAGE_RUNTIME, `入口装配行坐标必须指向 ${STAGE_RUNTIME}`));
  const views = refs.map((ref) => read(ref.file, root).split("\n")[ref.line - 1] ?? "");
  assert.match(views[0], /^function captureOutputSettlement\(input, recordDir\) \{/, `入口装配行第一个坐标应指向唯一装配，实得：${views[0].trim()}`);
  assert.match(views[1], /^\s{4}const settlement = input\.output_ref !== undefined \|\| input\.receipt_ref !== undefined \?/, `入口装配行第二个坐标应指向入口构造，实得：${views[1].trim()}`);
}

// A comment or block comment carrying the same text must not satisfy a role.
function assertCommentsDoNotSatisfy(docText, root = ROOT) {
  for (const { section, refs: expected } of FOUR_THINGS) {
    const actual = inlineRefs(sectionBody(docText, section));
    expected.forEach((role, index) => {
      const line = read(actual[index].file, root).split("\n")[actual[index].line - 1];
      assert.ok(!role.ok(`// ${line}`), `${section} 的「${role.role}」不能让注释行满足`);
      assert.ok(!role.ok(`/* ${line} */`), `${section} 的「${role.role}」不能让块注释行满足`);
    });
  }
}

// The command-failure association lives under one stable anchor. All five
// starting points must open the same business action; deleting only the action
// while the N1 name survives is still a missing relation, not a pass.
function scenarioSixBlock(docText) {
  const lines = docText.split("\n");
  const start = lines.findIndex((line) => line.includes('<a id="verify-command-evidence"></a>'));
  assert.ok(start >= 0, `${MODULE_DOC} 的「六场景怎么用」必须带稳定锚 verify-command-evidence`);
  const rest = lines.slice(start);
  const end = rest.findIndex((line, index) => index > 0 && (line.startsWith("### ") || line.startsWith("## ")));
  return rest.slice(0, end < 0 ? rest.length : end).join("\n");
}

function assertScenarioSix(docText, root = ROOT) {
  const block = scenarioSixBlock(docText);
  assert.match(block, /- \*\*业务动作\*\*：[^\n]*capture-tests/, "场景六关联必须保留 capture-tests 的命令业务动作，只留 N1 测试名不算同一关联");

  const expected = [
    {
      file: TASK_HANDLE,
      role: "认证 handle 的 openTask().captureCommand",
      ok: (line) => /^\s+async captureCommand\(\{/.test(line),
    },
    {
      file: STAGE_RUNTIME,
      role: "capture-tests 分支起点（取参与校验）",
      ok: (line) => /^  if \(command === "capture-tests"\) \{$/.test(line),
    },
    {
      file: STAGE_RUNTIME,
      role: "capture-tests 分支 return captured",
      ok: (line) => /^\s{4}return captured;$/.test(line),
    },
    {
      file: N1_FILE,
      role: "N1 目标用例的完整标题",
      ok: (line) => line.includes(N1_TITLE),
    },
  ];
  const refs = inlineRefs(block);
  for (const role of expected) {
    const found = refs.find((ref) => ref.file === role.file && role.ok(read(ref.file, root).split("\n")[ref.line - 1] ?? ""));
    assert.ok(found, `场景六关联必须给「${role.role}」一个能打开的真实坐标（${role.file}），不能拿同名私有函数或导入行顶替`);
  }

  for (const target of [
    "../backend/architecture.md#专业规则与失败边界",
    "../api/contract.md#专业规则与失败边界",
  ]) {
    assert.ok(block.includes(target), `场景六关联必须指向 ${target}`);
    const [file, anchor] = target.split("#");
    const resolved = resolve(root, dirname(MODULE_DOC), file);
    assert.ok(existsSync(resolved), `场景六链接必须按模块卡目录解析，实得打不开：${target} → ${resolved}`);
    assert.match(readFileSync(resolved, "utf8"), new RegExp(`^## ${anchor}`, "m"), `场景六链接锚点不存在：${target}`);
  }
  assert.ok(block.includes("GLOSSARY.md#quality-facts-and-originals"), "场景六关联必须指向 GLOSSARY.md#quality-facts-and-originals");
  assert.ok(block.includes("verify-command-evidence"), "场景六关联必须保留稳定锚名 verify-command-evidence");

  const captureSlice = sliceByMarkers(
    read(STAGE_RUNTIME, root),
    '^  if \\(command === "capture-tests"\\) \\{',
    '^  if \\(command === "confirm"\\) \\{',
  );
  assert.ok(captureSlice, "the capture-tests branch must resolve from its guard to the confirm branch");
  for (const needle of ["context.task.captureCommand(", "recordBuildCodeCommandEvidence(", "return captured;"]) {
    assert.ok(captureSlice.includes(needle), `capture-tests 分支必须真实包含 ${needle}，不能只在卡面散文里写`);
  }

  const backend = sectionBodyByHeading(read("specs/backend/architecture.md", root), "专业规则与失败边界");
  assert.ok(/失败边界与恢复责任人|错误沿原owner明确暴露/.test(backend), "后端规则表该节必须是失败边界与恢复责任人的现行规则");
  const api = sectionBodyByHeading(read("specs/api/contract.md", root), "专业规则与失败边界");
  assert.ok(/失败语义|exit\/signal\/timeout\/cancel原样留存/.test(api), "接口规则表该节必须是失败语义与原始退出留存的现行规则");
  assert.ok(read(N1_FILE, root).includes(N1_TITLE), `N1 目标用例必须存在于 ${N1_FILE}`);
  assert.ok(read("GLOSSARY.md", root).includes('<a id="quality-facts-and-originals"></a>'), "场景六指向的 GLOSSARY 稳定锚必须真实存在，不能只写字符串");
}

// ---- Responsibility registration (reverse lookup) -------------------------

function registrationEntries(root = ROOT) {
  const path = join(root, MOVE_MAP);
  assert.ok(existsSync(path), `unknown: 职责登记 ${MOVE_MAP} 不存在或不可读，反查只能记 unknown`);
  let map;
  try {
    map = JSON.parse(read(MOVE_MAP, root));
  } catch (error) {
    assert.fail(`unknown: 职责登记 ${MOVE_MAP} 无法解析（${error.message}），反查只能记 unknown`);
  }
  assert.ok(Array.isArray(map?.entries), `unknown: 职责登记 ${MOVE_MAP} 的 entries 不可读`);
  return map.entries;
}

function uniqueSource(entries, source) {
  const matched = entries.filter((entry) => entry.source === source);
  assert.ok(matched.length > 0, `missing: 职责登记没有 source=${source} 的条目`);
  assert.equal(matched.length, 1, `ambiguous: source=${source} 出现 ${matched.length} 条登记，必须在定义所在 source 上唯一`);
  return matched[0];
}

function definingEntry(entries, symbol, root = ROOT) {
  const named = entries.filter((entry) => new RegExp(`\\b${symbol}\\b`).test(entry.responsibility ?? ""));
  assert.ok(named.length > 0, `missing: responsibility 里没有完整代码词 ${symbol}`);
  const defining = named.filter((entry) => {
    try {
      return declares(read(entry.source, root), symbol);
    } catch {
      return false;
    }
  });
  assert.equal(defining.length, 1, `ambiguous: ${symbol} 的定义行必须唯一，实得 ${defining.map((entry) => entry.source).join("、") || "无（只有 re-export 或散文）"}`);
  return defining[0];
}

function assertModuleRegistration(root = ROOT) {
  const entries = registrationEntries(root);
  for (const item of [
    { source: CAPTURE_DOMAIN, doc: CAPTURE_CARD, term: "捕获输出复用" },
    { source: DECISION_DOMAIN, doc: DECISION_CARD, term: "决策链承诺来源" },
  ]) {
    const entry = uniqueSource(entries, item.source);
    assert.ok(
      typeof entry.module_doc === "string" && entry.module_doc.trim() === item.doc,
      `missing: 登记 ${item.source} 的 module_doc 必须是 ${item.doc}；实得 ${entry.module_doc === undefined ? "缺字段" : entry.module_doc}`,
    );
    assert.ok(existsSync(join(root, item.doc)), `module_doc 指针打不开：${item.doc}`);
    assert.match(read(item.doc, root).split("\n")[0], new RegExp(item.term), `module_doc 标题必须写出业务词「${item.term}」：${item.doc}`);
  }

  const bySymbol = definingEntry(entries, "classifyCaptureOutput", root);
  assert.equal(bySymbol.module_doc, CAPTURE_CARD, `裸名 classifyCaptureOutput 的定义行应取出 ${CAPTURE_CARD}，实得 ${bySymbol.module_doc}`);
  const byPath = uniqueSource(entries, DECISION_DOMAIN);
  assert.equal(byPath.module_doc, DECISION_CARD, `路径 ${DECISION_DOMAIN} 应取出 ${DECISION_CARD}，实得 ${byPath.module_doc}`);

  const card = uniqueSource(entries, CAPTURE_CARD);
  for (const key of ["source", "destination", "owner", "consumer", "delete_condition"]) {
    assert.ok(typeof card[key] === "string" && card[key].trim(), `捕获卡自有记录缺 ${key}`);
  }
  assert.equal(card.destination, CAPTURE_CARD, "捕获卡自有记录的 destination 必须是卡自身");

  const runCommand = uniqueSource(entries, RUN_COMMAND);
  const direct = runCommand.module_consumers ?? [];
  assert.ok(direct.includes(TASK_HANDLE), `run-command 的 module_consumers 必须列出真实直接导入者 ${TASK_HANDLE}`);
  assert.ok((runCommand.consumer ?? "").includes(TASK_HANDLE), `run-command 的 consumer 正文必须写出 ${TASK_HANDLE}`);
  const importsRunCommand = (source) => source.split("\n").some((line) => /^import\b[^\n]*from "[^"]*run-command\.mjs";/.test(line));
  assert.ok(importsRunCommand(read(TASK_HANDLE, root)), `${TASK_HANDLE} 必须真实 import run-command`);
  assert.match(read(TASK_HANDLE, root), /^import \{ captureCommand as captureNativeCommand \} from "\.\.\/interface\/run-command\.mjs";$/m, `${TASK_HANDLE} 的 import 行必须直接指向 run-command`);
  assert.ok(!direct.includes(USE_CASE), `run-command 的 module_consumers 不得把经注入写端口的用例 ${USE_CASE} 当直接导入者`);
  assert.match(runCommand.consumer ?? "", /settle-capture-output\.mjs[^\n]*经注入/, "run-command 的 consumer 正文必须把用例的注入调用写成间接");
  assert.ok(!importsRunCommand(read(USE_CASE, root)), `用例 ${USE_CASE} 不得直接 import run-command`);
  for (const consumer of direct) {
    assert.ok(existsSync(join(root, consumer)), `module_consumers 指针打不开：${consumer}`);
    assert.ok(importsRunCommand(read(consumer, root)), `module_consumers 列出的 ${consumer} 必须直接 import run-command`);
  }
}

// ---- Entry slice and contract field (drift) -------------------------------

function evalEntrySlice(slice, input) {
  const calls = [];
  const factory = new Function("input", "recordDir", "captureOutputSettlement", `${slice}\nreturn settlement;`);
  const settlement = factory(input, join(tmpdir(), "p2-record"), (given) => {
    calls.push(given);
    return { constructed: true, given };
  });
  return { settlement, calls };
}

function assertEntryBehavior(slice) {
  const cases = [
    ["无引用", {}, false],
    ["仅 output_ref", { output_ref: "prior.output" }, true],
    ["仅 receipt_ref", { receipt_ref: "prior.receipt.json" }, true],
    ["两个引用都给", { output_ref: "prior.output", receipt_ref: "prior.receipt.json" }, true],
  ];
  for (const [name, input, constructed] of cases) {
    const { settlement, calls } = evalEntrySlice(slice, input);
    assert.equal(calls.length, constructed ? 1 : 0, `入口构造在「${name}」时必须${constructed ? "进入" : "跳过"}结算；单引用被忽略即“仅给一个引用”失败，实得调用 ${calls.length} 次`);
    assert.equal(Boolean(settlement), constructed, `入口构造在「${name}」时必须${constructed ? "构造" : "跳过"}结算；单引用被忽略即“仅给一个引用”失败`);
  }
}

async function assertContractField(docText, root = ROOT) {
  const moduleUrl = pathToFileURL(join(root, CAPTURE_DOMAIN)).href;
  const { CAPTURE_SETTLEMENT_CONTRACT } = await import(`${moduleUrl}?contract=${Date.now()}-${Math.random()}`);
  const reused = CAPTURE_SETTLEMENT_CONTRACT?.semantics?.reused;
  assert.equal(typeof reused, "string", "CAPTURE_SETTLEMENT_CONTRACT.semantics.reused 必须是字符串");
  const field = /priorReceipt\.([A-Za-z_][A-Za-z0-9_]*)/.exec(reused)?.[1];
  assert.ok(field, `semantics.reused 必须写明 priorReceipt.<字段>，实得：${reused}`);
  assert.equal(field, "output_ref", `semantics.reused 指向 priorReceipt.${field}；合同实际字段角色是 priorReceipt.output_ref`);
  const classifier = sliceByMarkers(read(CAPTURE_DOMAIN, root), "^export function classifyCaptureOutput\\(", "^export function isSameInvocation\\(");
  assert.ok(classifier?.includes(`input.priorReceipt.${field}`), `分类器必须按 input.priorReceipt.${field} 取回执字段，不能换成同名返回值、注释或兼容文字`);
  const manager = docText.split("\n").filter((line) => line.includes("**管什么**")).join("\n");
  assert.ok(manager.includes(`上一次回执的 \`${field}\``), `模块卡「管什么」必须把合同实际字段 priorReceipt.${field} 写成“上一次回执的 ...”；旧词留在兼容文字或注释不算同步`);
}

function recomputeFingerprintRow(docText, name, root) {
  const lines = docText.split("\n");
  const index = lines.findIndex((line) => {
    const parsed = FINGERPRINT.exec(line);
    return parsed && parsed[1].trim() === name;
  });
  assert.ok(index >= 0, `锚指纹表 must carry the「${name}」row`);
  const [, label, file, start, end] = FINGERPRINT.exec(lines[index]);
  const slice = sliceByMarkers(read(file, root), start, end);
  assert.ok(slice, `锚指纹表「${name}」的起止正则匹配不到 (${file})`);
  lines[index] = `| ${label} | \`${file}\` | \`${start}\` | \`${end}\` | \`${sha256(slice)}\` |`;
  return lines.join("\n");
}

function copyRegistrationSurface(scratch) {
  for (const file of [
    MOVE_MAP, CAPTURE_DOMAIN, DECISION_DOMAIN, TASK_HANDLE, USE_CASE, RUN_COMMAND, CAPTURE_CARD, DECISION_CARD,
    "tests/contract/acceptance-execution-medium.test.mjs",
    "tests/contract/narrow-tool-run-command.test.mjs",
    "tests/contract/ocr-review-contract-bundle.test.mjs",
    STAGE_RUNTIME,
  ]) {
    mkdirSync(dirname(join(scratch, file)), { recursive: true });
    cpSync(join(ROOT, file), join(scratch, file));
  }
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

  assertFourThings(doc);
  assertDependencyEntry(doc);
  assertCommentsDoNotSatisfy(doc);
  assertScenarioSix(doc);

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
    const pointer = inlineRefs(body).find((ref) => ref.file === CAPTURE_DOMAIN);
    assert.ok(pointer, "the business-rule section must carry the real classifier pointer");
    const rehomed = body.replace(`\`${pointer.file}:${pointer.line}\``, `\`runtime/interface/output-reuse.mjs:${pointer.line}\``);
    assert.notEqual(rehomed, body, "the business-rule section must carry the real classifier pointer");
    writeFileSync(path, text.replace(body, rehomed));
  });
  assert.notEqual(crossSection.status, 0, `a business-rule section pointing back at the compat bucket must be rejected, got exit ${crossSection.status}`);
  assert.match(crossSection.output, /业务规则/, `the rejection must name the 业务规则 anchor, got: ${crossSection.output.slice(-2000)}`);

  // A stale line is named with its section, file, actual line and expected role.
  // The parameter check is the adjacent wrong role, not the settlement entry.
  const wrongEntry = runOnCopy((scratch) => {
    const docPath = join(scratch, MODULE_DOC);
    const text = readFileSync(docPath, "utf8");
    const tool = readFileSync(join(scratch, STAGE_RUNTIME), "utf8").split("\n");
    const line = tool.findIndex((value) => value.includes("requireOptions(values, options[command]")) + 1;
    assert.ok(line > 0, "the parameter-check line must exist");
    const pointer = text.match(/`tools\/cli\/stage-runtime\.mjs:(\d+)` 仅在输入带/);
    assert.ok(pointer, "the entry section must carry the settlement-construction pointer");
    writeFileSync(docPath, text.replace(pointer[0], pointer[0].replace(`:${pointer[1]}`, `:${line}`)));
  });
  assert.notEqual(wrongEntry.status, 0, `an entry pointer at the parameter check must turn the check red, got exit ${wrongEntry.status}`);
  assert.match(wrongEntry.output, /调用入口[\s\S]*应指向[\s\S]*requireOptions/, `the rejection must name the section, the actual line and the expected role, got: ${wrongEntry.output.slice(-2000)}`);

  // Off by one line: the fingerprint is unchanged (line numbers are not part of
  // it), so only the line-role check can catch the shifted pointer.
  const offByOne = runOnCopy((scratch) => {
    const docPath = join(scratch, MODULE_DOC);
    const text = readFileSync(docPath, "utf8");
    const pointer = text.match(/`tools\/cli\/stage-runtime\.mjs:(\d+)` 仅在输入带/);
    assert.ok(pointer, "the entry section must carry the settlement-construction pointer");
    writeFileSync(docPath, text.replace(pointer[0], pointer[0].replace(`:${pointer[1]}`, `:${Number(pointer[1]) + 1}`)));
  });
  assert.notEqual(offByOne.status, 0, `shifting the entry pointer by one line must turn the check red, got exit ${offByOne.status}`);
  assert.match(offByOne.output, /调用入口[\s\S]*应指向[\s\S]*let captured;/, `the rejection must name the shifted actual line, got: ${offByOne.output.slice(-2000)}`);

  const wrongDispatch = runOnCopy((scratch) => {
    const docPath = join(scratch, MODULE_DOC);
    const text = readFileSync(docPath, "utf8");
    const tool = readFileSync(join(scratch, STAGE_RUNTIME), "utf8").split("\n");
    const line = tool.findIndex((value) => value.includes('"confirm:decision": "confirm"')) + 1;
    assert.ok(line > 0, "the adjacent dispatch line must exist");
    const pointer = text.match(/`tools\/cli\/stage-runtime\.mjs:\d+` 的 `"verify:execute": "capture-tests"`/);
    assert.ok(pointer, "the entry section must carry the public dispatch pointer");
    writeFileSync(docPath, text.replace(pointer[0], pointer[0].replace(/:(\d+)`/, `:${line}\``)));
  });
  assert.notEqual(wrongDispatch.status, 0, `an adjacent dispatch action must turn the check red, got exit ${wrongDispatch.status}`);
  assert.match(wrongDispatch.output, /调用入口[\s\S]*应指向[\s\S]*公开分派[\s\S]*confirm:decision/, `the rejection must name the dispatch role and the actual action, got: ${wrongDispatch.output.slice(-2000)}`);

  // Deleting only the command business action leaves the N1 name readable, so a
  // check that keys on the test name alone would stay falsely green.
  const actionOnly = runOnCopy((scratch) => {
    const docPath = join(scratch, MODULE_DOC);
    const text = readFileSync(docPath, "utf8");
    const lines = text.split("\n").filter((line) => !line.startsWith("- **业务动作**："));
    assert.notEqual(lines.length, text.split("\n").length, "the association must carry a command business-action line");
    writeFileSync(docPath, lines.join("\n"));
  });
  assert.notEqual(actionOnly.status, 0, `removing only the command business action must turn the check red, got exit ${actionOnly.status}`);
  assert.match(actionOnly.output, /场景六关联必须保留 capture-tests 的命令业务动作/, `the rejection must name the missing command action, got: ${actionOnly.output.slice(-2000)}`);

  // Swapping the authenticated handle for the private capture function keeps a
  // real file and a real symbol but loses the role.
  const privateHandle = runOnCopy((scratch) => {
    const docPath = join(scratch, MODULE_DOC);
    const text = readFileSync(docPath, "utf8");
    const tool = readFileSync(join(scratch, RUN_COMMAND), "utf8").split("\n");
    const line = tool.findIndex((value) => value.startsWith("export async function captureCommand(")) + 1;
    assert.ok(line > 0, "the private captureCommand declaration must exist");
    const pointer = inlineRefs(scenarioSixBlock(text)).find((ref) => ref.file === TASK_HANDLE);
    assert.ok(pointer, "the scenario-six association must carry the authenticated handle pointer");
    writeFileSync(docPath, text.replace(`\`${pointer.file}:${pointer.line}\``, `\`${RUN_COMMAND}:${line}\``));
  });
  assert.notEqual(privateHandle.status, 0, `the private capture function must not satisfy the authenticated handle role, got exit ${privateHandle.status}`);
  assert.match(privateHandle.output, /认证 handle 的 openTask\(\)\.captureCommand/, `the rejection must name the handle role, got: ${privateHandle.output.slice(-2000)}`);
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

  // Reverse lookup is answered by the same-registration path the forward reader
  // uses: exact path or a complete bare symbol, then the card named by that row.
  assertModuleRegistration();

  if (process.env[NEGATIVE_CONTROL] === "1") return;
  const fiveColumns = runOnCopy((scratch) => {
    const path = join(scratch, INDEX_DOC);
    writeFileSync(path, readFileSync(path, "utf8").replace("| 模块 | 业务词 | 文档指针 | 状态 |", "| 模块 | 业务词 | 文档指针 | 状态 | 命令 |"));
  });
  assert.notEqual(fiveColumns.status, 0, `a five-column index must be rejected, got exit ${fiveColumns.status}`);
  assert.match(fiveColumns.output, /索引列数/, `the rejection must name the 索引列数, got: ${fiveColumns.output.slice(-2000)}`);

  // Isolated registration controls: a missing field is `missing`, a swapped pair
  // is a named mismatch, and an unreadable map is `unknown` — they never pass.
  const scratch = mkdtempSync(join(tmpdir(), "module-docs-registration-"));
  try {
    copyRegistrationSurface(scratch);
    const mapPath = join(scratch, MOVE_MAP);
    const original = JSON.parse(readFileSync(mapPath, "utf8"));
    const withoutField = structuredClone(original);
    delete withoutField.entries.find((entry) => entry.source === CAPTURE_DOMAIN).module_doc;
    writeFileSync(mapPath, JSON.stringify(withoutField, null, 2));
    assert.throws(() => assertModuleRegistration(scratch), /module_doc 必须是 specs\/modules\/capture-settlement\.md/, "a missing module_doc must be named, not skipped");

    writeFileSync(mapPath, JSON.stringify(original, null, 2));
    const swapped = structuredClone(original);
    swapped.entries.find((entry) => entry.source === CAPTURE_DOMAIN).module_doc = DECISION_CARD;
    swapped.entries.find((entry) => entry.source === DECISION_DOMAIN).module_doc = CAPTURE_CARD;
    writeFileSync(mapPath, JSON.stringify(swapped, null, 2));
    assert.throws(() => assertModuleRegistration(scratch), /module_doc 必须是 specs\/modules\/capture-settlement\.md/, "swapping two real cards must name the mismatch");

    // Two same-name definitions with different roles and different cards must be
    // reported as ambiguous, not silently resolved to the first or the domain
    // one. This is the AC-RULES-006 negative case the positive lookup cannot
    // prove.
    writeFileSync(mapPath, JSON.stringify(original, null, 2));
    const duplicate = structuredClone(original);
    const duplicateSource = "src/capture-settlement/domain/duplicate-classifier.mjs";
    mkdirSync(dirname(join(scratch, duplicateSource)), { recursive: true });
    writeFileSync(join(scratch, duplicateSource), 'export function classifyCaptureOutput(input) {\n  return { kind: "unknown", reason: "duplicate" };\n}\n');
    duplicate.entries.push({
      source: duplicateSource,
      destination: duplicateSource,
      status: "add",
      role: "production",
      responsibility: "第二个同名分类器定义 classifyCaptureOutput（decision-chain 角色，另一张卡）",
      owner: "negative-control",
      consumer: "negative-control",
      module_doc: DECISION_CARD,
      module_consumers: [],
      named_data_readers: [],
      delete_condition: "negative-control only",
      retention_basis: "AC-RULES-006 ambiguous control",
    });
    writeFileSync(mapPath, JSON.stringify(duplicate, null, 2));
    assert.throws(
      () => assertModuleRegistration(scratch),
      (error) => /ambiguous: classifyCaptureOutput/.test(error.message)
        && error.message.includes(duplicateSource)
        && error.message.includes(CAPTURE_DOMAIN),
      "two same-name definitions must be reported as ambiguous, naming both sources; it must not pick one",
    );

    writeFileSync(mapPath, JSON.stringify(original, null, 2));
    rmSync(mapPath);
    assert.throws(() => assertModuleRegistration(scratch), /unknown: 职责登记/, "an unreadable registration must stay unknown, not pass");
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("ORACLE-DOC-003 a code change without a document update fails, and the check is not a no-op", async (t) => {
  const doc = read(MODULE_DOC);
  assert.deepEqual(checkFingerprints(doc), [], "declared anchors must match the current slices");

  const scratch = mkdtempSync(join(tmpdir(), "module-docs-contract-"));
  try {
    for (const relative of ["src/capture-settlement/domain/reuse-rule.mjs", "src/capture-settlement/ports/capture-settlement-port.mjs", "src/capture-settlement/usecases/settle-capture-output.mjs", "runtime/interface/capture-settlement-receipts.mjs", "runtime/interface/run-command.mjs", "tools/cli/stage-runtime.mjs"]) {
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

  // The documented entry slice is executed with the four real public inputs:
  // any one reference enters settlement; requiring both is the single-reference
  // skip that the contract forbids.
  const entrySlice = sliceByMarkers(read(STAGE_RUNTIME), "^    const settlement = input", "^    let captured;");
  assert.ok(entrySlice, "the documented entry slice must resolve from `const settlement = input` to before `let captured;`");
  assertEntryBehavior(entrySlice);

  // The field role is read from the exported contract, not from prose or a
  // same-named return value. The card's「管什么」must name the same field.
  await assertContractField(doc);

  if (process.env[NEGATIVE_CONTROL] === "1") return;

  const entryRoot = mkdtempSync(join(tmpdir(), "module-docs-entry-"));
  try {
    for (const dir of ["src", "runtime", "tools"]) cpSync(join(ROOT, dir), join(entryRoot, dir), { recursive: true });
    const entryFile = join(entryRoot, STAGE_RUNTIME);
    const brokenEntry = readFileSync(entryFile, "utf8").replace(
      "input.output_ref !== undefined || input.receipt_ref !== undefined",
      "input.output_ref !== undefined && input.receipt_ref !== undefined",
    );
    writeFileSync(entryFile, brokenEntry);
    const brokenSlice = sliceByMarkers(brokenEntry, "^    const settlement = input", "^    let captured;");
    assert.ok(brokenSlice, "the mutated entry slice must still resolve");
    // Recomputing the fingerprint hides the change from the drift table; the
    // behavior assertion must still name the single-reference skip.
    const rewrittenDoc = recomputeFingerprintRow(doc, "入口构造", entryRoot);
    assert.deepEqual(checkFingerprints(rewrittenDoc, entryRoot), [], "recomputing the entry fingerprint alone must leave no drift (isolates the behavior check)");
    assert.throws(() => assertEntryBehavior(brokenSlice), /仅给一个引用/, "both-reference guard must be rejected even after the fingerprint is recomputed");
  } finally {
    rmSync(entryRoot, { recursive: true, force: true });
  }

  const fieldRoot = mkdtempSync(join(tmpdir(), "module-docs-field-"));
  try {
    for (const dir of ["src", "runtime", "tools"]) cpSync(join(ROOT, dir), join(fieldRoot, dir), { recursive: true });
    const fieldFile = join(fieldRoot, CAPTURE_DOMAIN);
    writeFileSync(fieldFile, readFileSync(fieldFile, "utf8").replace("priorReceipt.output_ref", "priorReceipt.command_output_ref"));
    const renamedDoc = recomputeFingerprintRow(doc, "合同对象", fieldRoot);
    assert.deepEqual(checkFingerprints(renamedDoc, fieldRoot), [], "recomputing the contract fingerprint alone must leave no drift (isolates the field check)");
    await assert.rejects(
      assertContractField(renamedDoc, fieldRoot),
      /command_output_ref/,
      "a renamed contract field with a recomputed fingerprint must still be rejected by the field-role check",
    );
    // Keep the contract unchanged, drift only the card's named field, and leave
    // the old word in a compatibility comment: the card role must still fail.
    const compatibilityText = doc
      .replace("- **管什么**：", "- **管什么**：旧词 output_ref 只留在本兼容说明；")
      .replace("上一次回执的 `output_ref`", "上一次回执的 `command_output_ref`");
    await assert.rejects(
      assertContractField(compatibilityText),
      /上一次回执的/,
      "keeping the old word only in compatibility text must not satisfy the field role",
    );
  } finally {
    rmSync(fieldRoot, { recursive: true, force: true });
  }
});
