// ORACLE-P7-GATE-EXIT — P7/T019 末道门禁读内容，不读字符串与计数。
//
// 目标断言（RED）：一张 AC 读回表里两行证据指向 0 字节输出、其余行只有编号与
// 链接，改前没有读取器（归档的 17 条字符串门对同一输入退 0）；改后
// `check-phase-acceptance.mjs --final --ac=<表>` 必须退非零，并逐行给
// `empty-output` / `no-receipt`。应验 AC 集合只从 `spec.md` Appendix A 取。
import { describe, it, expect } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { registeredAcIds, registeredAcModes } from "../../tools/cli/check-phase-acceptance.mjs";

const CLI = resolve("tools/cli/check-phase-acceptance.mjs");
const CARD = resolve("specs/delivery-quality-review-20261127/phases/P7-gate-semantics.md");
const SPEC = [
  "# Spec",
  "## Appendix A — 验收判据（唯一权威）",
  "- [ ] **AC-GATE-001 — gate exit**",
  "- [ ] **AC-GATE-002 — readiness output**",
  "- [ ] **AC-GATE-003 — coverage difference**",
  "",
].join("\n");

function workspace() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-final-gate-")));
  const put = (ref, body) => {
    const path = join(root, ref);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof body === "string" ? body : `${JSON.stringify(body, null, 2)}\n`);
    return path;
  };
  put("spec.md", SPEC);
  const receipt = (name, { exit = 0, output = "named output\n", at = "2026-11-29T01:00:00.000Z" } = {}) => {
    const outputPath = put(`out/${name}.output`, output);
    return put(`receipts/${name}.json`, {
      argv: ["node", "tools/cli/run-checks.mjs"], cwd: root, exit_code: exit,
      stdout_ref: outputPath, executed_at: at,
    });
  };
  const run = (...argv) => spawnSync(process.execPath, [CLI, ...argv], { cwd: root, encoding: "utf8" });
  const json = (result) => { try { return JSON.parse(result.stdout); } catch { return null; } };
  const table = (rows) => put("ac.json", { rows });
  return { root, put, receipt, run, json, table, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

describe("ORACLE-P7-GATE-EXIT final acceptance readback", () => {
  it("names empty-output and no-receipt per row instead of passing on labels (V4-2)", () => {
    const f = workspace();
    try {
      const zero = f.receipt("zero", { output: "" });
      const good = f.receipt("good");
      const ac = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: good },
        { id: "AC-GATE-002", verdict: "pass", evidence: zero },
        { id: "AC-GATE-003", verdict: "pass", evidence: "receipts/missing.json" },
      ]);
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--since=2026-11-29T00:00:00.000Z", "--json");
      expect(result.status).toBe(1);
      const report = f.json(result);
      expect(report).not.toBeNull();
      const reasons = Object.fromEntries(report.rows.map((row) => [row.id, row.reason]));
      expect(reasons["AC-GATE-002"]).toBe("empty-output");
      expect(reasons["AC-GATE-003"]).toBe("no-receipt");
      expect(reasons["AC-GATE-001"] ?? null).toBeNull();
      expect(report.rows.find((row) => row.id === "AC-GATE-001").evidence).toMatchObject({ argv: ["node", "tools/cli/run-checks.mjs"], exit_code: 0 });
    } finally { f.cleanup(); }
  });

  it("fails a verdict that contradicts its exit code (V4-3)", () => {
    const f = workspace();
    try {
      const ac = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("good") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("bad", { exit: 1 }) },
        { id: "AC-GATE-003", verdict: "pass", evidence: f.receipt("good-2") },
      ]);
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--json");
      expect(result.status).toBe(1);
      const report = f.json(result);
      expect(report.rows.find((row) => row.id === "AC-GATE-002").reason).toBe("verdict-mismatch");
      expect(report.rows.filter((row) => row.id !== "AC-GATE-002").every((row) => !row.reason)).toBe(true);
    } finally { f.cleanup(); }
  });

  it("passes a table where every row has a receipt in this window (V4-4)", () => {
    const f = workspace();
    try {
      const ac = f.table(["AC-GATE-001", "AC-GATE-002", "AC-GATE-003"].map((id) => ({ id, verdict: "pass", evidence: f.receipt(id) })));
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--since=2026-11-29T00:30:00.000Z", "--json");
      expect(result.status).toBe(0);
      const report = f.json(result);
      for (const row of report.rows) {
        expect(row.evidence.argv).toEqual(["node", "tools/cli/run-checks.mjs"]);
        expect(row.evidence.exit_code).toBe(0);
        expect(typeof row.evidence.output_ref).toBe("string");
        expect(typeof row.evidence.executed_at).toBe("string");
      }
    } finally { f.cleanup(); }
  });

  it("refuses a receipt executed before this stage began (V4-4 stale)", () => {
    const f = workspace();
    try {
      const ac = f.table(["AC-GATE-001", "AC-GATE-002", "AC-GATE-003"].map((id) => ({
        id, verdict: "pass", evidence: f.receipt(id, { at: "2026-11-01T00:00:00.000Z" }),
      })));
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--since=2026-11-29T00:00:00.000Z", "--json");
      expect(result.status).toBe(1);
      expect(f.json(result).rows.every((row) => row.reason === "stale-receipt")).toBe(true);
    } finally { f.cleanup(); }
  });

  it("takes the expected AC set from Appendix A, not from the table (V4-9)", () => {
    const f = workspace();
    try {
      const ac = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("a") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("b") },
      ]);
      const missing = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--json");
      expect(missing.status).toBe(1);
      expect(f.json(missing).rows.some((row) => row.reason === "ac-missing:AC-GATE-003")).toBe(true);

      const duplicated = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("c") },
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("d") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("e") },
        { id: "AC-GATE-003", verdict: "pass", evidence: f.receipt("f") },
        { id: "AC-UNKNOWN-009", verdict: "pass", evidence: f.receipt("g") },
      ]);
      const dup = f.run("--final", `--ac=${duplicated}`, `--material-root=${f.root}`, "--json");
      expect(dup.status).toBe(1);
      const reasons = f.json(dup).rows.map((row) => row.reason);
      expect(reasons).toContain("ac-duplicate");
      expect(reasons).toContain("ac-unknown");
    } finally { f.cleanup(); }
  });

  it("reads a human row by judge, readback and counterexample (V4-7, V4-8)", () => {
    const f = workspace();
    try {
      const readback = f.put("evidence/human-readback.md", "# 原始读回\n人工逐行核对第二条验收：第 3 行的回执退出码为 1，档位写 pass，判断档位与退出码不符；把该行删除后结论随之消失。\n");
      const good = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("h1") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("h2") },
        { id: "AC-GATE-003", mode: "human", verdict: "pass", judge: "p7-independent-reader", readback, counterexample: "把第七行删掉后该结论不成立" },
      ]);
      const ok = f.run("--final", `--ac=${good}`, `--material-root=${f.root}`, "--json");
      expect(ok.status).toBe(0);

      const bad = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("h3") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("h4") },
        { id: "AC-GATE-003", mode: "human", verdict: "pass", judge: "", readback, counterexample: "无" },
      ]);
      const rejected = f.run("--final", `--ac=${bad}`, `--material-root=${f.root}`, "--json");
      expect(rejected.status).toBe(1);
      expect(f.json(rejected).rows.some((row) => row.reason === "human-judge-missing")).toBe(true);
    } finally { f.cleanup(); }
  });

  it("refuses a human judge that is only a confirmation word (V4-7 vague)", () => {
    const f = workspace();
    try {
      const readback = f.put("evidence/human-readback-vague.md", "# 原始读回\n人工逐行核对第三条验收：第 3 行的回执退出码为 1，档位写 pass，判断档位与退出码不符；把该行删除后结论随之消失。\n");
      const ac = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("v1") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("v2") },
        { id: "AC-GATE-003", mode: "human", verdict: "pass", judge: "已确认", readback, counterexample: "把第七行删掉后该结论不成立" },
      ]);
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--json");
      expect(result.status).toBe(1);
      const report = f.json(result);
      expect(report.rows.find((row) => row.id === "AC-GATE-003").reason).toBe("human-judge-missing");
      expect(report.rows.filter((row) => row.id !== "AC-GATE-003").every((row) => !row.reason)).toBe(true);
    } finally { f.cleanup(); }
  });

  it("refuses an implementer id as the final human judge (V4-7 independent)", () => {
    const f = workspace();
    try {
      const readback = f.put("evidence/human-readback-dev.md", "# 原始读回\n人工逐行核对第三条验收：第 3 行的回执退出码为 1，档位写 pass，判断档位与退出码不符；把该行删除后结论随之消失。\n");
      const ac = f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("d1") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("d2") },
        { id: "AC-GATE-003", mode: "human", verdict: "pass", judge: "p7-gate-dev", readback, counterexample: "把第七行删掉后该结论不成立" },
      ]);
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--json");
      expect(result.status).toBe(1);
      expect(f.json(result).rows.find((row) => row.id === "AC-GATE-003").reason).toBe("human-judge-not-independent");
    } finally { f.cleanup(); }
  });

  it("shares the judge rule with the phase face on the final face (V4-7 independence)", () => {
    const f = workspace();
    try {
      const readback = f.put("evidence/human-readback-shared.md", "# 原始读回\n人工逐行核对第三条验收：第 3 行的回执退出码为 1，档位写 pass，判断档位与退出码不符；把该行删除后结论随之消失。\n");
      const run = (judge) => f.run("--final", `--ac=${f.table([
        { id: "AC-GATE-001", verdict: "pass", evidence: f.receipt("s1") },
        { id: "AC-GATE-002", verdict: "pass", evidence: f.receipt("s2") },
        { id: "AC-GATE-003", mode: "human", verdict: "pass", judge, readback, counterexample: "把第七行删掉后该结论不成立" },
      ])}`, `--material-root=${f.root}`, "--json");

      const reader = run("`p8-method-reader` 未参与实现，读 `quality/tests/run.output`。");
      expect(reader.status).toBe(0);

      const self = run("`p8-method-dev` 判。");
      expect(self.status).toBe(1);
      expect(f.json(self).rows.find((row) => row.id === "AC-GATE-003").reason).toBe("human-judge-not-independent");

      const paired = run("`p8-method-dev` 只写不判，`p8-method-reader` 判。");
      expect(paired.status).toBe(0);
    } finally { f.cleanup(); }
  });

  it("refuses an empty table as no verdict at all (V4 empty)", () => {
    const f = workspace();
    try {
      const ac = f.table([]);
      const result = f.run("--final", `--ac=${ac}`, `--material-root=${f.root}`, "--json");
      expect(result.status).toBe(1);
      expect(f.json(result).rows.some((row) => row.reason === "empty-table")).toBe(true);
    } finally { f.cleanup(); }
  });
});

describe("ORACLE-P7-GATE-EXIT six-piece phase card", () => {
  const copyCard = (root, transform) => {
    const body = transform(readFileSync(CARD, "utf8"));
    const path = join(root, "P7-copy.md");
    writeFileSync(path, body);
    return path;
  };

  it("passes the real P7 card's six pieces (V4-5)", () => {
    const result = spawnSync(process.execPath, [CLI, `--phase=${CARD}`], { encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("汇总：6 rows");
  });

  it("names a missing judge and a non-executable pointer (V4-5 negative)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-card-")));
    try {
      const noJudge = copyCard(root, (text) => text.replace(/- \*\*谁判\*\*：[^\n]*\n/g, ""));
      const judgeRun = spawnSync(process.execPath, [CLI, `--phase=${noJudge}`], { encoding: "utf8" });
      expect(judgeRun.status).toBe(1);
      expect(judgeRun.stdout).toContain("no-judge");

      const noPointer = copyCard(root, (text) => text.replace(/- \*\*怎样算通过\*\*：[^\n]*(\n(?!- \*\*)[^\n]*)*/g, "- **怎样算通过**：按经验确认没有问题。"));
      const pointerRun = spawnSync(process.execPath, [CLI, `--phase=${noPointer}`], { encoding: "utf8" });
      expect(pointerRun.status).toBe(1);
      expect(pointerRun.stdout).toContain("no-pointer:怎样算通过");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses a judge line that is only a confirmation word (V4-5 vague)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-card-")));
    try {
      const vague = copyCard(root, (text) => text.replace(
        /- \*\*谁判\*\*：[^\n]*(?:\n(?!- \*\*|#{1,6}\s)[^\n]*)*/g,
        "- **谁判**：已确认。",
      ));
      const result = spawnSync(process.execPath, [CLI, `--phase=${vague}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("human-judge-missing");
      expect(result.stdout).toContain("汇总：6 rows; 6 failed");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses a self-judging implementer id as the judge (V4-5 independent)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-card-")));
    try {
      const self = copyCard(root, (text) => text.replace(
        /- \*\*谁判\*\*：[^\n]*(?:\n(?!- \*\*|#{1,6}\s)[^\n]*)*/g,
        "- **谁判**：`p7-gate-dev`。",
      ));
      const result = spawnSync(process.execPath, [CLI, `--phase=${self}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("human-judge-not-independent");

      const negatedOnly = copyCard(root, (text) => text.replace(
        /- \*\*谁判\*\*：[^\n]*(?:\n(?!- \*\*|#{1,6}\s)[^\n]*)*/g,
        "- **谁判**：`p7-gate-dev` 只写，不判。",
      ));
      const negatedRun = spawnSync(process.execPath, [CLI, `--phase=${negatedOnly}`], { encoding: "utf8" });
      expect(negatedRun.status).toBe(1);
      expect(negatedRun.stdout).toContain("human-judge-not-independent");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("passes a judge line where the implementer is explicitly excluded (V4-5 independent positive)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-card-")));
    try {
      const paired = copyCard(root, (text) => text.replace(
        /- \*\*谁判\*\*：[^\n]*(?:\n(?!- \*\*|#{1,6}\s)[^\n]*)*/g,
        "- **谁判**：`p7-gate-dev` 只写，不判自己；`p7-gate-reader` 判。",
      ));
      const result = spawnSync(process.execPath, [CLI, `--phase=${paired}`], { encoding: "utf8" });
      expect(result.status).toBe(0);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses an unreadable evidence piece (V4-5 evidence)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-card-")));
    try {
      const noEvidence = copyCard(root, (text) => text.replace(
        /- \*\*证据是哪一份\*\*：[^\n]*(?:\n(?!- \*\*|#{1,6}\s)[^\n]*)*/g,
        "- **证据是哪一份**：无。",
      ));
      const result = spawnSync(process.execPath, [CLI, `--phase=${noEvidence}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("evidence-unreadable");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

describe("ORACLE-P7-GATE-EXIT receipt pointers are real, not arbitrary tokens", () => {
  const writeCard = (root, name, pieces) => {
    const body = [
      `# ${name}`,
      "",
      "### 验收一：指针受控卡",
      "",
      `- **怎么验**：${pieces.verify}`,
      "- **测试数据从哪来**：真实件。",
      `- **怎样算通过**：${pieces.pass}`,
      // P22/T007（N-054）之后证据只有一种写法：目录式。文件式指针找不到即判缺件，
      // 所以这张夹具的默认证据改成目录形状，断言本身不动。
      `- **证据是哪一份**：${pieces.evidence ?? "`quality/evidence/planned-readback/`"}`,
      "- **谁判**：`p7-independent-reader`",
      "- **什么条件停手**：任何一项读不出即停。",
      "",
    ].join("\n");
    const path = join(root, `${name}.md`);
    writeFileSync(path, body);
    return path;
  };

  it("refuses a command whose first script path does not exist (G-09 fake command)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-pointer-")));
    try {
      const card = writeCard(root, "fake-command", {
        verify: "`node tools/cli/definitely-not-a-real-command-xyz.mjs`",
        pass: "`node tools/cli/definitely-not-a-real-command-xyz.mjs` 退 0 才算过。",
      });
      const result = spawnSync(process.execPath, [CLI, `--phase=${card}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("pointer-not-found");
      expect(result.stdout).toContain("definitely-not-a-real-command-xyz.mjs");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses a repo-relative path that is not readable (G-09 fake path)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-pointer-")));
    try {
      const card = writeCard(root, "fake-path", {
        verify: "`tools/cli/definitely-not-a-real-path-xyz.md`",
        pass: "`specs/delivery-quality-review-20261127/phases/definitely-not-a-real-card.md`",
      });
      const result = spawnSync(process.execPath, [CLI, `--phase=${card}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("pointer-not-found");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses a piece whose only backticks are descriptive words", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-pointer-")));
    try {
      const card = writeCard(root, "descriptive-only", { verify: "`stage`", pass: "`unit`" });
      const result = spawnSync(process.execPath, [CLI, `--phase=${card}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("pointer-not-found");
      expect(result.stdout).toContain("说明性");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("keeps real commands, readable repo paths, role ids and flags as before", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-pointer-")));
    try {
      const real = writeCard(root, "real", {
        verify: "`node tools/cli/check-phase-acceptance.mjs`",
        pass: "`tools/cli/check-phase-acceptance.mjs` 退 0。",
      });
      const realRun = spawnSync(process.execPath, [CLI, `--phase=${real}`], { encoding: "utf8" });
      expect(realRun.status).toBe(0);

      const nonPath = writeCard(root, "role-and-flag", {
        verify: "`--check` 与 `p7-reader` 按原判。",
        pass: "`--check`。",
      });
      const nonPathRun = spawnSync(process.execPath, [CLI, `--phase=${nonPath}`], { encoding: "utf8" });
      expect(nonPathRun.status).toBe(0);

      // P22/T007（N-054）：尚未产出的证据也按目录形状写，文件式不再有第二种写法。
      const artifact = writeCard(root, "evidence-artifact", {
        verify: "`--unit` 由 `p7-reader` 读。",
        pass: "`quality/evidence/not-produced-yet/readback/`",
      });
      const artifactRun = spawnSync(process.execPath, [CLI, `--phase=${artifact}`], { encoding: "utf8" });
      expect(artifactRun.status).toBe(0);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

// P7/T019 (F4-2, F4-3): the readback table follows Appendix A — the registered
// AC set *and* each AC's registered judgement mode. A human-only criterion
// cannot be presented as a machine row, and a full table must cover all 18 ACs.
describe("ORACLE-P7-GATE-EXIT Appendix A registration", () => {
  const REAL_SPEC = resolve("specs/delivery-quality-review-20261127/spec.md");

  it("passes a full table built from the 18 registered ACs and their modes (V4-4 on the real spec)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-real-ac-")));
    try {
      const put = (ref, body) => { const path = join(root, ref); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, typeof body === "string" ? body : `${JSON.stringify(body, null, 2)}\n`); return path; };
      const readback = put("evidence/human-readback.md", "# 原始读回\n独立判者逐条核对本 AC 的原始输出与失败条件，并在反例上复算。\n");
      const spec = readFileSync(REAL_SPEC, "utf8");
      const modes = registeredAcModes(spec);
      const rows = registeredAcIds(spec).map((id, index) => {
        if (modes.get(id) === "human") {
          return { id, mode: "human", verdict: "pass", judge: "p7-independent-judge", readback, counterexample: "把该条证据删掉后结论不成立" };
        }
        const output = put(`out/${index}.output`, `named output for ${id}\n`);
        const receipt = put(`receipts/${index}.json`, { argv: ["node", "tools/cli/run-checks.mjs"], cwd: root, exit_code: 0, stdout_ref: output, executed_at: "2026-11-29T01:00:00.000Z" });
        return { id, verdict: "pass", evidence: receipt };
      });
      const ac = put("ac18.json", { rows });
      const result = spawnSync(process.execPath, [CLI, "--final", `--ac=${ac}`, `--spec=${REAL_SPEC}`, `--material-root=${root}`, "--since=2026-11-29T00:00:00.000Z", "--json"], { cwd: root, encoding: "utf8" });
      const report = JSON.parse(result.stdout);
      expect(report.rows.filter((row) => row.reason)).toEqual([]);
      expect(result.status).toBe(0);
      expect(report.rows).toHaveLength(18);
      // F4-1: every row names the judge it actually used — a machine receipt has
      // no human judge, and a human row names its independent judge plus the
      // readback and counterexample it was judged on.
      for (const row of report.rows) {
        expect(typeof row.judge, `${row.id} 必须回判者来源`).toBe("string");
        expect(row.judge.length).toBeGreaterThan(0);
        if (row.mode === "human") {
          expect(row.judge).toBe("p7-independent-judge");
          expect(row.readback).toBeTruthy();
          expect(row.counterexample).toBeTruthy();
        } else {
          expect(row.judge).toBe("机器回执（无人工判者）");
        }
      }
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("refuses a human-only AC presented as a machine row with a valid receipt (F4-2)", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-mode-")));
    try {
      const put = (ref, body) => { const path = join(root, ref); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, typeof body === "string" ? body : `${JSON.stringify(body, null, 2)}\n`); return path; };
      const output = put("out/one.output", "named output\n");
      const receipt = put("receipts/one.json", { argv: ["node", "x.mjs"], cwd: root, exit_code: 0, stdout_ref: output, executed_at: "2026-11-29T01:00:00.000Z" });
      const spec = readFileSync(REAL_SPEC, "utf8");
      const humanOnly = [...registeredAcModes(spec).entries()].find(([, mode]) => mode === "human")?.[0];
      expect(humanOnly, "real spec must register at least one human-only AC").toBeTruthy();
      const ac = put("ac-mode.json", { rows: [{ id: humanOnly, mode: "machine", verdict: "pass", evidence: receipt }] });
      const result = spawnSync(process.execPath, [CLI, "--final", `--ac=${ac}`, `--spec=${REAL_SPEC}`, "--json"], { cwd: root, encoding: "utf8" });
      expect(result.status).toBe(1);
      const report = JSON.parse(result.stdout);
      expect(report.rows.find((row) => row.id === humanOnly).reason).toBe("judge-mode-mismatch");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

// P22/T002（ORACLE-P22-READER-STRENGTH）：读器只说自己核过的那部分。
// 六件齐的卡 `形状合规` 是全部结论；措辞与汇总行必须同时说清「不代表功能通过」，
// 输出里不能再出现可以被当成功能结论的「通过」。
// 证据全空的卡也用同一张卡观察：读器看不到证据内容，它能说的只有形状。
describe("P22 形状合规只称形状", () => {
  const cardBody = (evidence = "`quality/evidence/p22/acceptance/AC-ROUTE-028/face-2/`") => [
    "# Phase fixture",
    "",
    "## 这一 Phase 怎么验收？",
    "",
    "### 验收 1：样例",
    "",
    "- **怎么验**：跑 `node tools/cli/check-phase-acceptance.mjs --phase=phases/fixture.md`，读真实退出码。",
    "- **测试数据从哪来**：真实件。",
    "- **怎样算通过**：读 `node tools/cli/check-phase-acceptance.mjs` 的退出码并点名。",
    `- **证据是哪一份**：${evidence}`,
    "- **谁判**：`p22-reader-user` 未参与实现，读 `quality/evidence/p22/reader/`。",
    "- **什么条件停手**：任何一项读不出即停。",
    "",
  ].join("\n");

  it("names shape compliance only, and the summary says it is not a functional pass", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p22-reader-")));
    try {
      const card = join(root, "fixture.md");
      writeFileSync(card, cardBody());
      const result = spawnSync(process.execPath, [CLI, `--phase=${card}`], { encoding: "utf8" });
      // 形状齐的卡仍退 0：exit 只承载形状，别的强度靠措辞说清。
      expect(result.status, result.stdout).toBe(0);
      // 「不代表功能通过」是免责句，允许出现；要禁的是把「通过」当结论用。
      expect(result.stdout).not.toMatch(/：(?:通过|未通过)(?:$|\s|\[)/u);
      expect(result.stdout).toContain("形状合规");
      expect(result.stdout).toContain("不代表功能通过");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });

  it("keeps the failing rows named, so shape violation is still readable", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "p22-reader-")));
    try {
      const card = join(root, "fixture.md");
      writeFileSync(card, cardBody().replace("- **谁判**：`p22-reader-user` 未参与实现，读 `quality/evidence/p22/reader/`。", "- **谁判**：已确认。"));
      const result = spawnSync(process.execPath, [CLI, `--phase=${card}`], { encoding: "utf8" });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("human-judge-missing");
      expect(result.stdout).toContain("形状不合规");
      expect(result.stdout).not.toMatch(/：(?:通过|未通过)(?:$|\s|\[)/u);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
