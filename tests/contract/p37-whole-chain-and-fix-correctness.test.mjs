// P37 contract test (node:test, no third-party dependency).
//
// Two oracles live here:
//   ORACLE-P37-CHAIN — the four stage exits must each carry a whole-chain
//     reading, the shape is defined in exactly one file, and a reading that
//     claims `成立` while a ring is `未到` is refused.
//   ORACLE-P37-FIX — a fix is only `改对` when bad-case original, rerun receipt
//     and disposition share one bad-case identity, the receipt is bound to
//     post-fix bytes, and the rerun no longer triggers the original failure.
//
// The two judge functions below are pure: they read their argument only and
// never touch the filesystem. The document assertions around them read the
// repository bytes; they are the structural half of the same oracles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SPEC_ANALYZE = `${ROOT}skills/spec-analyze/SKILL.md`;
const ACCEPTANCE = `${ROOT}specs/acceptance/acceptance.md`;
const ACCEPTANCE_README = `${ROOT}specs/acceptance/README.md`;
const MOVE_MAP = `${ROOT}docs/architecture/move-map.json`;
const VITEST_CONFIG = `${ROOT}vitest.config.mjs`;
const TEST_PATH = "tests/contract/p37-whole-chain-and-fix-correctness.test.mjs";

const RINGS = [1, 2, 3, 4, 5, 6, 7];
const CONNECTED = "接上";
const DISCONNECTED = "未接";
const NOT_REACHED = "未到";
const MATERIAL_MISSING = "材料未取得";
const ACCEPTED_RING_WORDS = new Set([CONNECTED, DISCONNECTED, MATERIAL_MISSING]);

// 坏例甲：声称 `成立`，但环2–7 都是 `未到`。判定函数必须只回 `未验证`，
// 不许跟随 `claimed` 字段。输入是对象，不是一句自由文本。
const BAD_CHAIN_CLAIM = Object.freeze({
  claimed: "成立",
  rings: Object.freeze({ 1: "接上", 2: "未到", 3: "未到", 4: "未到", 5: "未到", 6: "未到", 7: "未到" }),
});

// 坏例乙：坏例身份不一致（C1 原坏例、C2 复跑）、复跑用的是改前字节、
// 处置是论证（「设计上不会发生」）。必须判 `不可判`。
const BAD_FIX_RECORD = Object.freeze({
  caseId: "C1",
  badCase: Object.freeze({ caseId: "C1", before: Object.freeze({ command: "grep -c X f", exit: 1, bytes: "v1" }) }),
  rerun: Object.freeze({ caseId: "C2", command: "npm test", exit: 0, bytes: "pre-fix" }),
  disposition: "设计上不会发生",
});

// 正例：七环全部 `接上` → `成立`。
const GOOD_CHAIN = Object.freeze({
  rings: Object.freeze({ 1: "接上", 2: "接上", 3: "接上", 4: "接上", 5: "接上", 6: "接上", 7: "接上" }),
});

// 正例：三件齐、同一坏例身份、改后字节、复跑不再触发原失败 → `改对`。
const GOOD_FIX_RECORD = Object.freeze({
  badCase: Object.freeze({ caseId: "C1", before: Object.freeze({ command: "grep -c X f", exit: 1, bytes: "v1" }) }),
  rerun: Object.freeze({ caseId: "C1", command: "grep -c X f", exit: 0, bytes: "post-fix" }),
  disposition: "已修：把 X 的空实现换成真实取值",
});

function read(absolutePath) {
  return readFileSync(absolutePath, "utf8");
}

function count(source, needle) {
  return source.split(needle).length - 1;
}

function ringValue(rings, number) {
  if (Object.hasOwn(rings, number)) return rings[number];
  if (Object.hasOwn(rings, String(number))) return rings[String(number)];
  return undefined;
}

function normalizeRings(input) {
  if (input && typeof input === "object" && input.rings && typeof input.rings === "object") return input.rings;
  if (input && typeof input === "object") return input;
  return {};
}

function emptyReading(reading, extra) {
  return {
    reading,
    notReached: [],
    materialMissing: [],
    unjudged: [],
    judged: [],
    ...extra,
  };
}

// 互斥决策表，按顺序判，条件不重叠：
//   R0 一个环都没读（空输入）            → 未验证（正本只有四取值；「本阶段无已到环」按正本写 未验证）
//   R1 任一环未到                        → 未验证（回传未到环）
//   R2 七环没有全判（缺读数或判词不合规）→ 未验证（回传未判环）
//   R3 材料未取得的环按 :131 记未接并注原因，不进未验证
//   R4 全接上 → 成立；全未接 → 不成立；混合 → 部分成立
function judgeChainReading(input) {
  const rings = normalizeRings(input);
  const known = RINGS.map((number) => [number, ringValue(rings, number)]).filter(([, value]) => value !== undefined);

  if (known.length === 0) return emptyReading("未验证", { unjudged: [...RINGS] });

  const notReached = known.filter(([, value]) => value === NOT_REACHED).map(([number]) => number);
  if (notReached.length > 0) {
    const unjudged = RINGS.filter((number) => !known.some(([knownNumber]) => knownNumber === number));
    return emptyReading("未验证", { notReached, unjudged });
  }

  const unjudged = RINGS.filter((number) => !known.some(([knownNumber]) => knownNumber === number));
  const invalid = known.filter(([, value]) => !ACCEPTED_RING_WORDS.has(value)).map(([number]) => number);
  if (unjudged.length > 0 || invalid.length > 0) {
    return emptyReading("未验证", { unjudged: [...new Set([...unjudged, ...invalid])] });
  }

  const materialMissing = known.filter(([, value]) => value === MATERIAL_MISSING).map(([number]) => number);
  const judged = RINGS.map((number) => {
    const value = ringValue(rings, number);
    return value === MATERIAL_MISSING
      ? { ring: number, verdict: DISCONNECTED, note: "材料未取得" }
      : { ring: number, verdict: value };
  });
  const connected = judged.filter((entry) => entry.verdict === CONNECTED).length;
  const reading = connected === RINGS.length ? "成立" : connected === 0 ? "不成立" : "部分成立";
  return { reading, notReached: [], materialMissing, unjudged: [], judged };
}

// 四类不算（设计论证／方案写全／别的绿测试／旧绿签新字节）在处置栏的常见字面。
const ARGUMENT_DISPOSITIONS = ["设计上不会发生", "设计上不会", "方案写全", "别的测试绿了", "别的绿测试", "旧绿签新字节"];
// 只写「已修」不算处置：把标点与空白去掉后只剩这些词，就按缺处置记。
const BARE_DISPOSITIONS = new Set(["已修", "已修复", "已改好", "已解决", "修复了"]);

// 互斥决策表，按顺序判，条件不重叠：
//   R0 缺件（坏例原件／复跑回执／处置任一不完整）→ 不可判
//   R0b 处置只写「已修」这类空话                  → 不可判
//   R1 复跑换了坏例身份                          → 不可判
//   R2 回执不是改后字节（pre-fix）               → 不可判
//   R3 复跑跑的不是同一判据（命令不同）          → 不可判
//   R4 处置是论证（设计上不会发生／方案写全／别的绿测试）→ 不可判
//   R5 复跑结果与改前读数相比是否仍触发原失败：
//      · 退出码相同                        → 仍触发 → 未改对
//      · 退出码在 0 与 1 之间互换          → 不再触发 → 改对
//        （两种极性都覆盖：非 0 型门 1→0，计数型门 `grep -c` 0→1）
//      · 其它不同的退出码对（0→2、1→2、2→0 …）→ `不可判`：
//        证明不了是「同一个失败不再触发」还是「命令自己出错」，不许当 `改对`。
//      记录显式给 `rerun.triggersOriginal`（布尔）时以它为准（优先级最高）。
function judgeFixRecord(record) {
  const { badCase, rerun, disposition } = record ?? {};
  const missing = [];

  if (!badCase || typeof badCase !== "object") {
    missing.push("坏例原件");
  } else {
    if (!badCase.caseId) missing.push("坏例身份");
    const before = badCase.before;
    if (!before || typeof before !== "object") {
      missing.push("坏例原件改前读数");
    } else {
      if (!before.command) missing.push("坏例原件命令");
      if (typeof before.exit !== "number") missing.push("坏例原件退出码");
      if (!before.bytes) missing.push("坏例原件字节标记");
    }
  }

  if (!rerun || typeof rerun !== "object") {
    missing.push("复跑回执");
  } else {
    if (!rerun.caseId) missing.push("复跑坏例身份");
    if (!rerun.command) missing.push("复跑命令");
    if (typeof rerun.exit !== "number") missing.push("复跑退出码");
    if (!rerun.bytes) missing.push("复跑字节标记");
  }

  if (typeof disposition !== "string" || disposition.trim() === "") missing.push("处置");
  if (missing.length > 0) return { verdict: "不可判", reason: "missing", missing };

  const bare = disposition.replace(/[\s。.！!，,、；;：:]+/gu, "");
  if (BARE_DISPOSITIONS.has(bare)) return { verdict: "不可判", reason: "disposition-bare", missing: [] };

  if (rerun.caseId !== badCase.caseId) return { verdict: "不可判", reason: "identity-mismatch", missing: [] };
  if (rerun.bytes !== "post-fix") return { verdict: "不可判", reason: "pre-fix-bytes", missing: [] };
  if (rerun.command !== badCase.before.command) return { verdict: "不可判", reason: "other-oracle", missing: [] };
  if (ARGUMENT_DISPOSITIONS.some((phrase) => disposition.includes(phrase))) {
    return { verdict: "不可判", reason: "disposition-argument", missing: [] };
  }
  if (typeof rerun.triggersOriginal === "boolean") {
    return rerun.triggersOriginal
      ? { verdict: "未改对", missing: [] }
      : { verdict: "改对", missing: [] };
  }
  const beforeExit = badCase.before.exit;
  const afterExit = rerun.exit;
  if (beforeExit === afterExit) return { verdict: "未改对", missing: [] };
  const canonicalSwap = (beforeExit === 0 && afterExit === 1) || (beforeExit === 1 && afterExit === 0);
  if (!canonicalSwap) {
    // 0↔1 之外的不同码对：可能是命令自己出错（如 2=用法错误），证明不了「同一失败不再触发」。
    return { verdict: "不可判", reason: "ambiguous-failure-code", missing: [] };
  }
  return { verdict: "改对", missing: [] };
}

test("ORACLE-P37-CHAIN 旧句退役且整链读数在 spec-analyze 定义一处", () => {
  const source = read(SPEC_ANALYZE);
  assert.equal(count(source, "只在收口阶段报"), 0, "spec-analyze 仍写着「只在收口阶段报」");
  assert.ok(count(source, "整链读数") >= 1, "spec-analyze 没有「整链读数」的定义");
  assert.ok(count(source, "阶段出口的整链读数") >= 1, "缺 `### 阶段出口的整链读数` 节");
  for (const label of ["已判环=", "未到环=", "未接环="]) {
    assert.ok(source.includes(label), `四段式读数缺标签 ${label}`);
  }
});

test("ORACLE-P37-CHAIN 四阶段表四行都在", () => {
  const lines = read(SPEC_ANALYZE).split("\n");
  for (const stage of ["make-decision", "build-plan", "build-prd", "build-code"]) {
    const row = lines.find((line) => new RegExp(`^\\|\\s*${stage}\\s*\\|`).test(line));
    assert.ok(row, `四阶段表缺 ${stage} 行`);
    assert.ok(row.split("|").length >= 6, `四阶段表 ${stage} 行列数不足`);
  }
});

test("ORACLE-P37-CHAIN 五环节到七环的映射五行都在", () => {
  const lines = read(SPEC_ANALYZE).split("\n");
  const mapping = [
    ["调研", "环2"],
    ["需求", "环1"],
    ["计划", "环3"],
    ["实现", "环4"],
    ["验收", "环5"],
  ];
  for (const [stage, ring] of mapping) {
    const row = lines.find((line) => new RegExp(`^\\|\\s*${stage}\\s*\\|\\s*${ring}`).test(line));
    assert.ok(row, `映射表缺「${stage}＝${ring}」一行`);
  }
  const acceptanceRow = lines.find((line) => /^\|\s*验收\s*\|/.test(line));
  for (const ring of ["环5", "环6", "环7"]) {
    assert.ok(acceptanceRow.includes(ring), `映射表「验收」行缺 ${ring}`);
  }
});

test("ORACLE-P37-FIX 验收域两条规则在场且不复制整链形状", () => {
  const source = read(ACCEPTANCE);
  assert.ok(count(source, "KR-CHAIN-001") >= 1, "acceptance.md 缺 KR-CHAIN-001");
  assert.ok(count(source, "KR-FIX-001") >= 1, "acceptance.md 缺 KR-FIX-001");
  assert.equal(count(source, "已判环="), 0, "acceptance.md 复制了四段式形状");
  assert.ok(source.includes("未验证"), "acceptance.md 缺 `未验证` 的交接口径");
});

test("ORACLE-P37-FIX 三件表与四类不算在场", () => {
  const source = read(ACCEPTANCE);
  for (const piece of ["坏例原件", "复跑回执", "处置"]) {
    assert.ok(source.includes(piece), `三件表缺「${piece}」`);
  }
  for (const verdict of ["改对", "未改对", "不可判"]) {
    assert.ok(source.includes(verdict), `三值结论缺「${verdict}」`);
  }
  for (const refused of ["设计论证", "方案写全", "别的绿测试", "旧绿签新字节"]) {
    assert.ok(source.includes(refused), `四类不算缺「${refused}」`);
  }
});

function headingAnchor(source, title) {
  const line = source.split("\n").find((row) => /^#{1,6} /.test(row) && row.includes(title));
  assert.ok(line, `找不到标题 ${title}`);
  // GitHub 风格 slug：小写；去掉非字母数字/空格/下划线/连字符的字符（不加连字符）；
  // 空格逐个变连字符，所以 `—` 两侧会留下两个连字符。
  return line.replace(/^#+ /, "").toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/ /g, "-");
}

test("ORACLE-P37-CHAIN 域入口两行与锚点在场", () => {
  const source = read(ACCEPTANCE_README);
  const acceptance = read(ACCEPTANCE);
  assert.ok(count(source, "KR-CHAIN-001") >= 1, "README 缺 KR-CHAIN-001 行");
  assert.ok(count(source, "KR-FIX-001") >= 1, "README 缺 KR-FIX-001 行");
  // 从 README 里把链接目标抽出来，与标题算出的 slug 做全等比较；
  // 只查 `includes(锚)` 会让 `…读数-extra` 这种已被改断的锚照样通过。
  const targets = [...source.matchAll(/\]\((acceptance\.md#[^)\s]+)\)/g)].map((match) => match[1]);
  const chainAnchor = `acceptance.md#${headingAnchor(acceptance, "KR-CHAIN-001")}`;
  const fixAnchor = `acceptance.md#${headingAnchor(acceptance, "KR-FIX-001")}`;
  assert.ok(chainAnchor.includes("kr-chain-001--"), `整链规则的锚算不出预期形状：${chainAnchor}`);
  assert.equal(
    targets.filter((target) => target.startsWith("acceptance.md#kr-chain-001--")).length,
    1,
    `README 里整链规则的目标锚应恰有一个：${JSON.stringify(targets)}`,
  );
  assert.ok(targets.includes(chainAnchor), `README 的整链锚与正文标题不逐字相等：缺 ${chainAnchor}`);
  assert.ok(targets.includes(fixAnchor), `README 的改对锚与正文标题不逐字相等：缺 ${fixAnchor}`);
});

test("ORACLE-P37-FIX 两处配套登记在场且 move-map 可解析", () => {
  const moveMap = JSON.parse(read(MOVE_MAP));
  const entry = moveMap.entries.find((item) => item.source === TEST_PATH);
  assert.ok(entry, "move-map.json 没有本测试的登记");
  assert.equal(entry.role, "test", "move-map 登记的 role 不是 test");
  assert.equal(entry.status, "add", "move-map 登记的 status 不是 add");
  assert.ok(entry.responsibility && entry.consumer && entry.delete_condition, "move-map 登记缺必填说明");
  assert.ok(read(VITEST_CONFIG).includes(TEST_PATH), "vitest.config.mjs 的 exclude 缺本测试");
});

test("ORACLE-P37-CHAIN ORACLE-P37-FIX 坏例被拒且正例被接受", () => {
  // 坏例甲：声称成立，环2–7 未到 → 未验证（不跟随 claimed）。
  const badChain = judgeChainReading(BAD_CHAIN_CLAIM);
  assert.equal(badChain.reading, "未验证", "坏例甲被放过：未到环没有压过 claimed");
  assert.deepEqual(badChain.notReached, [2, 3, 4, 5, 6, 7], "坏例甲没有回传未到环");

  // 坏例乙：身份不一致＋改前字节＋处置是论证 → 不可判。
  assert.equal(judgeFixRecord(BAD_FIX_RECORD).verdict, "不可判", "坏例乙被放过");

  // 正例被接受：七环全接上 → 成立；三件齐且复跑不再触发 → 改对。
  assert.equal(judgeChainReading(GOOD_CHAIN).reading, "成立");
  assert.equal(judgeFixRecord(GOOD_FIX_RECORD).verdict, "改对");

  // 混合与全未接的换算。
  assert.equal(
    judgeChainReading({ rings: { 1: "接上", 2: "接上", 3: "未接", 4: "接上", 5: "接上", 6: "接上", 7: "接上" } }).reading,
    "部分成立",
  );
  assert.equal(
    judgeChainReading({ rings: { 1: "未接", 2: "未接", 3: "未接", 4: "未接", 5: "未接", 6: "未接", 7: "未接" } }).reading,
    "不成立",
  );

  // 零覆盖：一个环都没读（空输入）→ 未验证（正本只有四取值，不冒充 成立／无法判）。
  const empty = judgeChainReading({});
  assert.equal(empty.reading, "未验证");
  assert.deepEqual(empty.unjudged, [1, 2, 3, 4, 5, 6, 7]);

  // 材料未取得的已到环按 :131 记未接并注原因，不进未验证。
  const materialMissing = judgeChainReading({
    rings: { 1: "接上", 2: "材料未取得", 3: "接上", 4: "接上", 5: "接上", 6: "接上", 7: "接上" },
  });
  assert.equal(materialMissing.reading, "部分成立");
  assert.deepEqual(materialMissing.materialMissing, [2]);
  assert.equal(materialMissing.judged.find((entry) => entry.ring === 2).note, "材料未取得");

  // 四类回执各判 不可判。
  const receipts = [
    ["缺 badCase", { rerun: GOOD_FIX_RECORD.rerun, disposition: GOOD_FIX_RECORD.disposition }],
    [
      "不同 badCase",
      {
        badCase: GOOD_FIX_RECORD.badCase,
        rerun: { caseId: "C2", command: GOOD_FIX_RECORD.badCase.before.command, exit: 0, bytes: "post-fix" },
        disposition: GOOD_FIX_RECORD.disposition,
      },
    ],
    [
      "无关绿测试",
      {
        badCase: GOOD_FIX_RECORD.badCase,
        rerun: { caseId: "C1", command: "npm test", exit: 0, bytes: "post-fix" },
        disposition: GOOD_FIX_RECORD.disposition,
      },
    ],
    [
      "旧字节回执",
      {
        badCase: GOOD_FIX_RECORD.badCase,
        rerun: { caseId: "C1", command: GOOD_FIX_RECORD.badCase.before.command, exit: 0, bytes: "pre-fix" },
        disposition: GOOD_FIX_RECORD.disposition,
      },
    ],
  ];
  for (const [name, receipt] of receipts) {
    assert.equal(judgeFixRecord(receipt).verdict, "不可判", `${name} 回执被放过`);
  }

  // 三件齐但复跑仍挂 → 未改对（不是改对）。
  assert.equal(
    judgeFixRecord({
      badCase: GOOD_FIX_RECORD.badCase,
      rerun: { caseId: "C1", command: GOOD_FIX_RECORD.badCase.before.command, exit: 1, bytes: "post-fix" },
      disposition: "已修：重跑同一命令",
    }).verdict,
    "未改对",
  );

  // 处置是论证 → 不可判（四类不算的第三类）。
  assert.equal(judgeFixRecord({ ...GOOD_FIX_RECORD, disposition: "别的测试绿了" }).verdict, "不可判");
  // 处置只写「已修」→ 不可判（AC-P37-002 的必红例）。
  assert.equal(judgeFixRecord({ ...GOOD_FIX_RECORD, disposition: "已修" }).verdict, "不可判");
  // 计数型门正例：`grep -c` 命中=失败=退 0，改好后 0 命中=退 1；退出码极性与非 0 型门相反，
  // 复跑结果与改前不同才算不再触发 → 改对（不许因为「改前退 0」就判不可判）。
  assert.equal(
    judgeFixRecord({
      badCase: { caseId: "G1", before: { command: "grep -c '旧串' f", exit: 0, bytes: "v1" } },
      rerun: { caseId: "G1", command: "grep -c '旧串' f", exit: 1, bytes: "post-fix" },
      disposition: "已修：旧串命中归零",
    }).verdict,
    "改对",
  );
  // 0↔1 之外的不同退出码对不能证明是同一个失败 → 不可判，不许当「不再触发」。
  for (const [beforeExit, afterExit] of [[1, 2], [0, 2], [2, 0]]) {
    assert.equal(
      judgeFixRecord({
        badCase: { caseId: "A1", before: { command: "check.sh", exit: beforeExit, bytes: "v1" } },
        rerun: { caseId: "A1", command: "check.sh", exit: afterExit, bytes: "post-fix" },
        disposition: "已修：重跑同一命令",
      }).verdict,
      "不可判",
      `${beforeExit}→${afterExit} 被当成了可判`,
    );
  }
  // 记录显式给 triggersOriginal=true 时以它为准（同一退出码也能判仍触发）。
  assert.equal(
    judgeFixRecord({
      ...GOOD_FIX_RECORD,
      rerun: { ...GOOD_FIX_RECORD.rerun, exit: 0, triggersOriginal: true },
    }).verdict,
    "未改对",
  );
});
