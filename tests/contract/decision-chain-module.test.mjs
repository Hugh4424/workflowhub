// ORACLE-DEMO-002 — decision-chain module contract.
//
// The subject is the three real layers under `src/decision-chain/**` and the
// real CLI's commitment-original read edge. Every assertion reads production
// bytes: the domain zero-import rule, the port shape, the nine usecase routes,
// and an old-vs-new comparison on the two controlled samples that actually
// read an original line (S5 success, S6 missing). The four in-repo samples
// never reach a commitment read (their 承诺 lines have no resolvable pointer),
// so there both sides do zero reads; the frozen baseline in the Phase evidence
// records their exit codes.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DECISION_CHAIN_CONTRACT,
  judgeCommitmentSegments,
  judgeQuoteMatch,
  judgeTone,
} from "../../src/decision-chain/domain/commitment-rule.mjs";
import { assertOriginalSourcePort } from "../../src/decision-chain/ports/original-source-port.mjs";
import { resolveOriginalLine } from "../../src/decision-chain/usecases/resolve-original-line.mjs";
import { checkDecisionLogChain } from "../../tools/cli/check-decision-log-chain.mjs";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const DOMAIN = "src/decision-chain/domain/commitment-rule.mjs";
const CLI = "tools/cli/check-decision-log-chain.mjs";
const read = (relative) => readFileSync(join(ROOT, relative), "utf8");

const IN_REPO_SAMPLES = [
  "specs/archive/n10-finite-check-wiring-20261020/decision-log.md",
  "specs/clean-architecture-legacy-change-20261211/decision-log.md",
  "specs/archive/clean-architecture-new-feature-default-20261210/decision-log.md",
  "specs/archive/delivery-quality-code-20261124/decision-log.md",
];
function runCli(file) {
  const result = spawnSync(process.execPath, [CLI, "--file", file], { cwd: ROOT, encoding: "utf8", timeout: 60_000 });
  return { status: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function makeFixture() {
  const parent = mkdtempSync(join(tmpdir(), "p5-decision-chain-"));
  const base = join(parent, "p5-fixture");
  const refs = join(base, "quality/evidence/decision-log-refs");
  const spec = join(base, "specs/p5-fixture");
  mkdirSync(refs, { recursive: true });
  mkdirSync(spec, { recursive: true });
  const quote = "先冻结基线再切批次";
  writeFileSync(join(base, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "fixture", task_id: "p5-fixture",
    created_at: "2026-11-17T00:00:00.000Z", activation_cohort: "post",
    record_model: "vnext-single-write", execution_mode: "per_invocation",
  }));
  writeFileSync(join(refs, "requirement-index.md"), [
    "# controlled index",
    "| 编号 | 来源分级 | 答复原文 | 语气 | 原件ref与行位 | 时点 | 所属包 |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    `| U-901 | 保存转录 | ${quote} | require | ${join(refs, "talk/batch.md")}#L7-L7 | 2026-11-12（原件） | 1 |`,
    "",
  ].join("\n"));
  mkdirSync(join(refs, "talk"), { recursive: true });
  writeFileSync(join(refs, "talk/batch.md"), ["# batch", "", "line3", "line4", "line5", "line6", quote, "", ""].join("\n"));
  const log = join(spec, "decision-log.md");
  writeFileSync(log, [
    "# p5 controlled sample",
    `- 基准目录：${base}`,
    "- 需求索引：quality/evidence/decision-log-refs/requirement-index.md",
    "",
    "## 旧编号对照",
    "| 正文编号 | 旧编号 | 说明 |",
    "| --- | --- | --- |",
    "| 决定 1 | D-901 | controlled |",
    "",
    "### 决定 1 — 迁移前先冻结基线",
    "- 做什么：冻结旧行为。",
    "- 不做什么：不边改边发现。",
    "- 风险：回退不可判。",
    "- 改动：只加读取边。",
    "- source_id: U-901",
    "- modality: require",
    "- 来源身份: 用户答复",
    `- 承诺：必须｜${quote}｜U-901`,
    "",
  ].join("\n"));
  return { parent, base, log, indexPath: join(refs, "requirement-index.md"), batch: join(refs, "talk/batch.md"), quote };
}

// A real filesystem port shaped exactly like the CLI adapter: resolve returns
// the real path of the cited original, read returns its bytes.
const fsPort = {
  resolve: (ref) => realpathSync(ref),
  read: (ref) => readFileSync(realpathSync(ref), "utf8"),
};

const fakePort = (overrides = {}) => ({
  resolve: (ref) => `/original/${ref}`,
  read: () => "alpha\nbeta\ngamma",
  ...overrides,
});

describe("ORACLE-DEMO-002 domain: pure judgment, zero imports", () => {
  it("keeps the domain layer free of imports and exports the one contract", () => {
    const source = read(DOMAIN);
    // Catch re-exports, dynamic import() and require too, not only `import x`.
    expect(source.split("\n").filter((line) => /^\s*(?:import|export\s+.*\bfrom)\b/.test(line))).toEqual([]);
    expect(source).not.toMatch(/\bimport\s*\(/);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(DECISION_CHAIN_CONTRACT.identity.subject).toBe("decision-log-commitment-original-line");
    expect(DECISION_CHAIN_CONTRACT.identity.caller).toContain("check-decision-log-chain.mjs#commitmentWarnings");
    expect(DECISION_CHAIN_CONTRACT.semantics.states).toEqual({ 必须: "require", 允许: "permit", 本次不做: "reject" });
    expect(DECISION_CHAIN_CONTRACT.shape.line).toContain("self_reference");
    expect(DECISION_CHAIN_CONTRACT.shape.line).toContain("derived");
    expect(DECISION_CHAIN_CONTRACT.exceptions).toContain("ASYNC_SOURCE_READ");
  });

  it("judges the state word, the three 待定 parts and the single pointer", () => {
    expect(judgeCommitmentSegments(["必须", "先冻结基线", "U-901"])).toMatchObject({
      kind: "commitment", state: "必须", quote: "先冻结基线", pointer: "U-901", expectedTone: "require",
    });
    expect(judgeCommitmentSegments(["待定", "先冻结还是先切", "未答：没定；负责人：主会话；恢复条件：答复后"]))
      .toMatchObject({ kind: "pending", problems: [] });
    const incomplete = judgeCommitmentSegments(["待定", "", "未答：没定"]);
    expect(incomplete.kind).toBe("pending");
    expect(incomplete.problems.join("; ")).toContain("names no unanswered question");
    expect(incomplete.problems.join("; ")).toContain("负责人、恢复条件");
    expect(judgeCommitmentSegments(["随便", "话", "U-901"])).toMatchObject({ kind: "state_undeclared", state: "随便" });
    expect(judgeCommitmentSegments(["必须", "话"])).toMatchObject({ kind: "unsourced" });
    expect(judgeCommitmentSegments(["必须", "话", "U-901", "多一段"])).toMatchObject({ kind: "unsourced" });
  });

  it("judges a quote as the whole original line, one marker, or one backticked span", () => {
    expect(judgeQuoteMatch("先冻结基线再切批次", "先冻结基线再切批次")).toBe(true);
    expect(judgeQuoteMatch("3. 先冻结基线再切批次", "先冻结基线再切批次")).toBe(true);
    expect(judgeQuoteMatch("见 `先冻结基线再切批次` 一句", "先冻结基线再切批次")).toBe(true);
    expect(judgeQuoteMatch("先冻结基线再切批次，后续再说", "先冻结基线再切批次")).toBe(false);
    expect(judgeQuoteMatch("先冻结基线再切批次", "")).toBe(false);
    expect(judgeQuoteMatch("", "先冻结基线再切批次")).toBe(false);
  });

  it("judges tone in both directions, never raise or weaken", () => {
    expect(judgeTone("必须", "require")).toMatchObject({ ok: true, tone: "require", expected: "require" });
    expect(judgeTone("必须", "要求")).toMatchObject({ ok: true, tone: "require" });
    expect(judgeTone("必须", "permit")).toMatchObject({ ok: false, reason: "tone_mismatch", expected: "require", tone: "permit" });
    expect(judgeTone("允许", "要求")).toMatchObject({ ok: false, reason: "tone_mismatch" });
    expect(judgeTone("必须", "没写")).toMatchObject({ ok: false, reason: "undeclared_tone", tone: null });
    expect(judgeTone("没写", "require")).toMatchObject({ ok: false, reason: "unknown_state" });
    // Inherited Object keys are not declared tones; the legacy Map.get returned
    // undeclared, so the pure judgment must too.
    expect(judgeTone("必须", "toString")).toMatchObject({ ok: false, reason: "undeclared_tone" });
    expect(judgeTone("必须", "constructor")).toMatchObject({ ok: false, reason: "undeclared_tone" });
  });
});

describe("ORACLE-DEMO-002 port: four named negatives, zero IO", () => {
  const good = () => ({ resolve: () => "/a", read: () => "b" });

  it("accepts a synchronous two-capability port", () => {
    const port = good();
    expect(assertOriginalSourcePort(port)).toBe(port);
  });

  it("rejects a missing resolve or a missing read", () => {
    expect(() => assertOriginalSourcePort({ read: () => "b" })).toThrow(/PORT_INVALID: port\.resolve/);
    expect(() => assertOriginalSourcePort({ resolve: () => "/a" })).toThrow(/PORT_INVALID: port\.read/);
  });

  it("rejects an async implementation instead of letting it look synchronous", () => {
    expect(() => assertOriginalSourcePort({ resolve: async () => "/a", read: () => "b" })).toThrow(/must be synchronous/);
    expect(() => assertOriginalSourcePort({ resolve: () => "/a", read: async () => "b" })).toThrow(/must be synchronous/);
  });

  it("rejects a non-function and a non-object", () => {
    expect(() => assertOriginalSourcePort({ resolve: "/a", read: () => "b" })).toThrow(/port\.resolve/);
    expect(() => assertOriginalSourcePort([])).toThrow(/plain object/);
    expect(() => assertOriginalSourcePort(null)).toThrow(/plain object/);
  });

  it("keeps the port declaration free of IO imports", () => {
    const source = read("src/decision-chain/ports/original-source-port.mjs");
    expect(source).not.toMatch(/node:fs|from\s+["']fs["']|readFile|writeFile|process\./);
    expect(source.split("\n").filter((line) => /^\s*import\b/.test(line))).toEqual([]);
  });
});

describe("ORACLE-DEMO-002 usecase: nine routes with fake ports", () => {
  const identity = { log_path: "/log/decision-log.md", index_path: "/log/requirement-index.md" };

  it("observed: slices the cited line range from the port text", () => {
    const line = resolveOriginalLine({ port: fakePort(), ref: "/orig.md#L2-L2", identity });
    expect(line).toEqual({ status: "observed", text: "beta" });
  });

  it("self-reference: the cited original resolves back to the decision log", () => {
    const line = resolveOriginalLine({ port: fakePort({ resolve: () => "/log/decision-log.md" }), ref: "/log/decision-log.md#L1-L1", identity });
    expect(line).toEqual({ status: "self_reference" });
  });

  it("derived: the cited original resolves to the derived requirement index", () => {
    const line = resolveOriginalLine({ port: fakePort({ resolve: () => "/log/requirement-index.md" }), ref: "/log/requirement-index.md#L1-L1", identity });
    expect(line).toEqual({ status: "derived" });
  });

  it("read failure: keeps the real code and message", () => {
    const failure = Object.assign(new Error("no such file"), { code: "ENOENT" });
    const line = resolveOriginalLine({ port: fakePort({ read: () => { throw failure; } }), ref: "/orig.md#L1-L1", identity });
    expect(line).toEqual({ status: "unreadable", code: "ENOENT", message: "no such file" });
  });

  it("async resolve: a thenable is rejected before the self/derived guard and before read", () => {
    let reads = 0;
    const line = resolveOriginalLine({
      port: fakePort({ resolve: () => Promise.resolve("/log/decision-log.md"), read: () => { reads += 1; return "x"; } }),
      ref: "/orig.md#L1-L1",
      identity,
    });
    expect(line).toMatchObject({ status: "unreadable", code: "ASYNC_SOURCE_RESOLVE" });
    expect(reads).toBe(0);
  });

  it("async read: a thenable is rejected, not awaited", () => {
    const line = resolveOriginalLine({ port: fakePort({ read: () => Promise.resolve("alpha") }), ref: "/orig.md#L1-L1", identity });
    expect(line).toMatchObject({ status: "unreadable", code: "ASYNC_SOURCE_READ" });
  });

  it("empty text: a string with no bytes still slices to an empty observation, which the quote judgment rejects", () => {
    const line = resolveOriginalLine({ port: fakePort({ read: () => "" }), ref: "/orig.md#L1-L1", identity });
    expect(line).toEqual({ status: "observed", text: "" });
    expect(judgeQuoteMatch(line.text, "alpha")).toBe(false);
  });

  it("resolve failure follows the old order: the read still decides", () => {
    const resolveThrows = () => { throw Object.assign(new Error("no path"), { code: "ENOENT" }); };
    const line = resolveOriginalLine({ port: fakePort({ resolve: resolveThrows }), ref: "/orig.md#L2-L2", identity });
    expect(line).toEqual({ status: "observed", text: "beta" });
    const bothThrow = resolveOriginalLine({
      port: fakePort({ resolve: resolveThrows, read: () => { throw Object.assign(new Error("no bytes"), { code: "EACCES" }); } }),
      ref: "/orig.md#L2-L2",
      identity,
    });
    expect(bothThrow).toEqual({ status: "unreadable", code: "EACCES", message: "no bytes" });
  });

  it("keeps a bad or out-of-bounds reference named, not thrown", () => {
    expect(resolveOriginalLine({ port: fakePort(), ref: "no-line", identity })).toMatchObject({ status: "unreadable", code: "INVALID_SOURCE_REFERENCE" });
    expect(resolveOriginalLine({ port: fakePort(), ref: "/orig.md#L0-L1", identity })).toMatchObject({ status: "unreadable", code: "INVALID_SOURCE_REFERENCE" });
    expect(resolveOriginalLine({ port: fakePort(), ref: "/orig.md#L3-L2", identity })).toMatchObject({ status: "unreadable", code: "INVALID_SOURCE_REFERENCE" });
  });
});

describe("ORACLE-DEMO-002 six samples: old CLI and new usecase read the same thing", () => {
  it("four in-repo samples never reach the read branch on either side", () => {
    for (const sample of IN_REPO_SAMPLES) {
      const markdown = read(sample);
      // New side: every parsed 承诺 line is pending/unsourced/undeclared, so no
      // pointer is ever handed to the usecase.
      const kinds = [...markdown.matchAll(/^[\t ]*(?:[-*+][\t ]+|\d+[.)、][\t ]+)?(?:\*\*)?承诺(?:\*\*)?[\t ]*[:：][\t ]*(.*)$/gm)]
        .map(([, body]) => judgeCommitmentSegments(body.split("｜").map((part) => part.trim())).kind);
      expect(kinds.includes("commitment"), `${sample} must not carry a resolvable commitment`).toBe(false);
      // Old side: the real in-process function is given a counting reader and
      // must not call it once.
      let reads = 0;
      const counted = () => { reads += 1; return "unused"; };
      counted.resolve = () => null;
      const result = checkDecisionLogChain({ markdown, source_ref: sample, read_source: counted });
      expect(reads, `${sample} must not read an original`).toBe(0);
      // The sample may still carry other commitment warnings (S4 has 65
      // unsourced/pending lines); what must not appear is a read outcome.
      expect(result.warnings.filter((item) => /cannot be read|requires a synchronous|returned no text|resolves to the decision log|resolves to the requirement index/.test(item.message))).toEqual([]);
      const old = runCli(sample);
      expect(Number.isInteger(old.status), `${sample} must run the real CLI`).toBe(true);
    }
  });

  it("S5 success: old CLI exits 0, the usecase observes the cited line and the quote matches", () => {
    const fixture = makeFixture();
    try {
      const old = runCli(fixture.log);
      expect(old.status, old.stdout + old.stderr).toBe(0);
      expect(old.stdout).toContain("advisory complete: 0 warning(s)");
      const line = resolveOriginalLine({
        port: fsPort,
        ref: `${fixture.batch}#L7-L7`,
        identity: { log_path: realpathSync(fixture.log), index_path: realpathSync(fixture.indexPath) },
      });
      expect(line.status).toBe("observed");
      expect(judgeQuoteMatch(line.text, fixture.quote)).toBe(true);
      expect(judgeTone("必须", "require").ok).toBe(true);
    } finally {
      rmSync(fixture.parent, { recursive: true, force: true });
    }
  });

  it("domain judgment names the same tone/state defects the old CLI reports", () => {
    const cases = [
      {
        name: "tone mismatch",
        mutate: (fixture) => {
          const index = readFileSync(fixture.indexPath, "utf8").replace("| require |", "| permit |");
          writeFileSync(fixture.indexPath, index);
        },
        cli: /does not match the original reply's strength/,
        domain: () => judgeTone("必须", "permit"),
        reason: "tone_mismatch",
      },
      {
        name: "undeclared tone",
        mutate: (fixture) => {
          const index = readFileSync(fixture.indexPath, "utf8").replace("| require |", "| 没写 |");
          writeFileSync(fixture.indexPath, index);
        },
        cli: /undeclared tone/,
        domain: () => judgeTone("必须", "没写"),
        reason: "undeclared_tone",
      },
      {
        name: "undeclared state",
        mutate: (fixture) => {
          const log = readFileSync(fixture.log, "utf8").replace("承诺：必须", "承诺：随便");
          writeFileSync(fixture.log, log);
        },
        cli: /is not one of/,
        domain: () => judgeCommitmentSegments(["随便", "先冻结基线再切批次", "U-901"]),
        reason: "state_undeclared",
      },
    ];
    for (const item of cases) {
      const fixture = makeFixture();
      try {
        item.mutate(fixture);
        const old = runCli(fixture.log);
        expect(old.status, `${item.name}: ${old.stdout}${old.stderr}`).toBe(1);
        expect(old.stdout + old.stderr).toMatch(item.cli);
        expect(item.domain().reason ?? item.domain().kind).toBe(item.reason);
      } finally {
        rmSync(fixture.parent, { recursive: true, force: true });
      }
    }
  });

  it("S6 missing original: old CLI exits 1 with the named code, the usecase returns unreadable", () => {
    const fixture = makeFixture();
    try {
      unlinkSync(fixture.batch);
      expect(existsSync(fixture.batch)).toBe(false);
      const old = runCli(fixture.log);
      expect(old.status).toBe(1);
      expect(old.stdout).toContain("ANSWER_COMMITMENT_ANCHOR_MISMATCH");
      const line = resolveOriginalLine({
        port: fsPort,
        ref: `${fixture.batch}#L7-L7`,
        identity: { log_path: realpathSync(fixture.log), index_path: realpathSync(fixture.indexPath) },
      });
      expect(line).toMatchObject({ status: "unreadable", code: "ENOENT" });
    } finally {
      rmSync(fixture.parent, { recursive: true, force: true });
    }
  });
});
