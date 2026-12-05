// P2/T009 — ORACLE-PAR-WRITE-SET-OVERLAP: 写集相交且两侧依赖链都没有先后时，
// 第二个 Phase 的开工被具名拒绝；声明了先后、写集不相交、单 Phase 三条路径照旧放行。
//
// 这个文件独立成件（卡里「新测试文件独立成文件」的删除测试答案：混进有既有红的
// 文件，绿与红分不清）。夹具走真实 `run --action=execute` 入口，断言落在
// `facts.jsonl` 的原始字节与真实退出码上，不直接 import 被测系统的判定函数。
//
// 反例口径（卡里写死的三条）：
//   ① 判定放进 `validatePostPhaseContract`——材料校验会红（本文件不这么写）；
//   ② 只看直接依赖、不看祖先链——`P1 → P2 → P3` 隔一层共写会被误拒（第五条用例）；
//   ③ 把写集比较做成数量上限——多个互不相交的 Phase 应照旧全部可开工（第二条）。
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "tools/cli/stage-runtime.mjs");
const TASK_ID = "p2-write-set-overlap";
const PROBE = "git rev-parse --show-toplevel";
const GATE = "node --test tests/owned.test.mjs";
const ORACLE = "ORACLE-PAR-WRITE-SET-OVERLAP";
const OVERLAP = "PHASE_WRITE_SET_OVERLAP";

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function phaseCard(phase, { dependency, writeSet }) {
  return [
    `# Phase ${phase} — overlap fixture`,
    "- **Global spec**：`spec.md`",
    `- **Write set**：\`${writeSet}\``,
    `- **Dependency**：${dependency}`,
    "- **Consumer**：build-code",
    "## L0 — Outcome",
    "### 开工就绪表",
    "| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |",
    "| --- | --- | --- | --- | --- |",
    `| \`${PROBE}\` | 0 | quality/tests/p2-readiness.output | 机器 | 计划负责人 |`,
    "| 人工核对样本 | 样本与当前版本一致 | quality/tests/human-sample.md | 人 | 数据负责人 |",
    `- **gate_cmd**：\`${GATE}\``,
    "- **expected_exit**：RED nonzero; GREEN 0",
    `- **oracle**：${ORACLE}`,
    "- **evidence_path**：planned: quality/tests/p2-overlap.output",
    "- **STOP**：preserve actual failure",
    "- **Done**：real target result",
    "## L1 — Contract",
    "### T001 — deliver owned result",
    "This card delivers the owned visible result and keeps the lost-output failure replayable.",
    "- **Source / FR / AC**：R-001 / FR-001 / AC-001",
    "- **Files / symbols**：`README.md` symbol: N/A — fixture source text",
    "- **Action**：return the owned result",
    "- **Inputs**：owned input and a negative case",
    "- **Outputs / failure**：visible output or explicit failure",
    "- **Boundary / DO NOT TOUCH**：no external repository changes",
    `- **Dependency**：${dependency}`,
    "- **Test tier / skill**：feature / backend-testing",
    "- **Scenario / fixture or service**：owned local result",
    `- **RED/GREEN gate_cmd**：\`${GATE}\``,
    "- **expected_exit**：RED target nonzero; GREEN 0",
    `- **RED target failure**：${ORACLE} assertion fails when result lost`,
    `- **GREEN oracle**：${ORACLE} visible output assertion`,
    "- **Evidence**：quality/tests/p2-overlap.output",
    "- **STOP / recovery**：preserve failure and continue safe repair",
    "- **Coverage limit**：no external provider quality",
    "- **Done**：real result and evidence",
    "## L2 — Removable reference",
    "Owned fixture, not a workflow permit.",
    "",
  ].join("\n");
}

// `spec` 是一串 { dependency, writeSet }，第 n 项是 P{n}。
function fixture(spec) {
  const ownedRoot = realpathSync(mkdtempSync(join(tmpdir(), "p2-overlap-")));
  roots.push(ownedRoot);
  const repo = join(ownedRoot, "repo"), worktree = join(ownedRoot, "worktree");
  const storage = join(ownedRoot, "storage"), home = join(ownedRoot, "home"), hooks = join(ownedRoot, "hooks");
  const taskDir = join(storage, "Projects", "workflowhub", "tasks", TASK_ID);
  for (const dir of [repo, home, taskDir, hooks]) mkdirSync(dir, { recursive: true });
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  env.WORKFLOWHUB_TASK_DIR = storage; env.HOME = home; env.XDG_CONFIG_HOME = join(home, ".config");
  const gitAt = (cwd, ...argv) => execFileSync("git", argv, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  gitAt(repo, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "P2 overlap oracle"], ["user.email", "oracle@example.invalid"],
    ["commit.gpgsign", "false"], ["core.hooksPath", hooks]]) gitAt(repo, "config", key, value);
  writeFileSync(join(repo, "README.md"), "owned baseline\n");
  gitAt(repo, "add", ".");
  gitAt(repo, "commit", "-qm", "owned baseline");
  gitAt(repo, "worktree", "add", "-q", "-b", `task/workflowhub/${TASK_ID}`, worktree, "main");
  const materialRoot = join(worktree, "specs", TASK_ID);
  mkdirSync(join(materialRoot, "phases"), { recursive: true });
  writeFileSync(join(materialRoot, "decision-log.md"), "# Decision\n");
  const indexRows = [], traceRows = [];
  spec.forEach((entry, position) => {
    const phase = `P${position + 1}`;
    writeFileSync(join(materialRoot, "phases", `${phase}-overlap.md`), phaseCard(phase, entry));
    indexRows.push(`| \`${phase}\` | \`phases/${phase}-overlap.md\` | \`phase-${phase.toLowerCase()}\` | \`${entry.writeSet}\` | \`${entry.dependency}\` | build-code |`);
    traceRows.push(`| R-001 | FR-001 | AC-001 | ${phase}/T001 | ${ORACLE} |`);
  });
  writeFileSync(join(materialRoot, "spec.md"), [
    "# Spec", "- **FR-001**：Visible owned result.", "- [ ] **AC-001 — visible result**",
    "  - **需求**：FR-001", "  - **通过条件**：visible result is returned.", "  - **失败条件**：result is lost.",
    "", "## 实现设计（全局权威）", "### Code Anchors", "`README.md` owns visible output.",
    "### Interfaces and Failure Semantics", "Return visible output and preserve failure.",
    "### Requirement-to-Task Trace", "| source | FR | AC | task | oracle |", "| --- | --- | --- | --- | --- |",
    ...traceRows, "### Global Verification Strategy", `\`${GATE}\``, "",
  ].join("\n"));
  writeFileSync(join(materialRoot, "phases/index.md"), [
    "# Phase index", "", "## Execution Index", "",
    "| phase | authority ref | semantic anchor | write set | dependency | consumer |",
    "| --- | --- | --- | --- | --- | --- |", ...indexRows, "",
  ].join("\n"));
  gitAt(worktree, "add", "specs");
  gitAt(worktree, "commit", "-qm", "owned materials");
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: TASK_ID, target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: worktree,
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  const run = (phase, task = "T001") => {
    const input = join(ownedRoot, `cursor-${phase}.json`);
    writeFileSync(input, JSON.stringify({ phase_progress: { phase_id: phase, task_id: task } }));
    const result = spawnSync(process.execPath, [CLI, "run", "--action=execute", "--stage=build-code",
      "--project=workflowhub", `--task=${TASK_ID}`, `--task-path=${taskDir}`, `--input=${input}`],
      { cwd: worktree, env, encoding: "utf8", timeout: 30_000 });
    return {
      exit: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "",
      get json() { return this.exit === 0 ? JSON.parse(this.stdout) : null; },
      get text() { return `${this.stdout}${this.stderr}`; },
    };
  };
  return {
    ownedRoot, worktree, taskDir, materialRoot, run,
    facts: () => readFileSync(join(taskDir, "facts.jsonl"), "utf8"),
    rows: () => readFileSync(join(taskDir, "facts.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)),
    cleanup() {
      if (!ownedRoot.startsWith(realpathSync(tmpdir()) + "/p2-overlap-")) throw new Error(`owned fixture root changed: ${ownedRoot}`);
      rmSync(ownedRoot, { recursive: true, force: true });
    },
  };
}

describe("ORACLE-PAR-WRITE-SET-OVERLAP", () => {
  it("写集相交且两侧都没声明先后：第二个 Phase 被具名拒绝，facts 字节不变", () => {
    const f = fixture([{ dependency: "none", writeSet: "a/shared.mjs" }, { dependency: "none", writeSet: "a/shared.mjs" }]);
    try {
      const first = f.run("P1");
      expect(first.exit, first.text).toBe(0);
      const before = f.facts();
      const second = f.run("P2");
      expect(second.exit, `相交又没声明先后必须退出非零：${second.text}`).not.toBe(0);
      expect(second.text, "拒绝必须具名").toContain(OVERLAP);
      expect(second.text, "拒绝文案要点名交集路径").toContain("a/shared.mjs");
      expect(second.text, "拒绝文案要点名两处要改的位置").toContain("phases/index.md");
      expect(f.facts(), "被拒的开工不得改动 facts.jsonl 一个字节").toBe(before);
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(1);
    } finally { f.cleanup(); }
  });

  it("写集相交但声明了先后（P2 依赖 P1）：两条都放行，各落自己行", () => {
    const f = fixture([{ dependency: "none", writeSet: "a/shared.mjs" }, { dependency: "P1", writeSet: "a/shared.mjs" }]);
    try {
      const first = f.run("P1");
      expect(first.exit, first.text).toBe(0);
      const second = f.run("P2");
      expect(second.exit, `声明了先后就该放行：${second.text}`).toBe(0);
      expect(second.text).not.toContain(OVERLAP);
      const rows = f.rows().filter((row) => row.stage === "build-code");
      expect(rows).toHaveLength(2);
      expect(rows.map((row) => row.phase_progress.phase_id).sort()).toEqual(["P1", "P2"]);
    } finally { f.cleanup(); }
  });

  it("写集不相交：多个 Phase 照旧各自开工（不是数量上限）", () => {
    const f = fixture([
      { dependency: "none", writeSet: "a/one.mjs" },
      { dependency: "none", writeSet: "b/two.mjs" },
      { dependency: "none", writeSet: "c/three.mjs" },
    ]);
    try {
      for (const phase of ["P1", "P2", "P3"]) {
        const result = f.run(phase);
        expect(result.exit, `${phase} 写集不相交必须放行：${result.text}`).toBe(0);
        expect(result.text).not.toContain(OVERLAP);
      }
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(3);
    } finally { f.cleanup(); }
  });

  it("单 Phase 任务不触发判定，续跑同一 Phase 也不误拒", () => {
    const f = fixture([{ dependency: "none", writeSet: "a/single.mjs" }]);
    try {
      const only = f.run("P1");
      expect(only.exit, only.text).toBe(0);
      expect(only.text).not.toContain(OVERLAP);
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(1);
      // 续跑同一个 Phase 是正常重开。判定若不自排除目标 Phase，会报「P1 与 P1 共写」，
      // 而只跑一次开工的用例给不出这个信号。
      const rerun = f.run("P1");
      expect(rerun.exit, `同一 Phase 续跑必须放行：${rerun.text}`).toBe(0);
      expect(rerun.text).not.toContain(OVERLAP);
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(1);
    } finally { f.cleanup(); }
  });

  // F2（异源审查）：「第二个开工被拒」是「已有一个开工」的性质，不是 Phase 号的顺序。
  // 本文件其余用例都按 P1→P2 来问，所以按编号比较的实现在它们下面全绿；这一条反过来先问 P2。
  it("后开工者被拒，与 Phase 编号无关", () => {
    const f = fixture([{ dependency: "none", writeSet: "a/shared.mjs" }, { dependency: "none", writeSet: "a/shared.mjs" }]);
    try {
      const first = f.run("P2");
      expect(first.exit, `先开工的 P2 必须放行：${first.text}`).toBe(0);
      const second = f.run("P1");
      expect(second.exit, `后开工的 P1 必须被拒：${second.text}`).not.toBe(0);
      expect(second.text).toContain(OVERLAP);
      expect(second.text, "拒词要点名已经开工的那一侧").toContain("P2");
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(1);
    } finally { f.cleanup(); }
  });

  it("隔一层共写（P1 → P2 → P3，P1 与 P3 共写同一路径）不误拒", () => {
    const f = fixture([
      { dependency: "none", writeSet: "a/shared.mjs" },
      { dependency: "P1", writeSet: "b/middle.mjs" },
      { dependency: "P2", writeSet: "a/shared.mjs" },
    ]);
    try {
      for (const phase of ["P1", "P2"]) {
        const result = f.run(phase);
        expect(result.exit, `${phase} 必须先能开工：${result.text}`).toBe(0);
      }
      const third = f.run("P3");
      expect(third.exit, `传递祖先已定先后，不该被拒：${third.text}`).toBe(0);
      expect(third.text).not.toContain(OVERLAP);
      expect(f.rows().filter((row) => row.stage === "build-code")).toHaveLength(3);
    } finally { f.cleanup(); }
  });
});
