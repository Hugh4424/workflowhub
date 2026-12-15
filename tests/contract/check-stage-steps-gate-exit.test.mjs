// ORACLE-P7-GATE-EXIT — P7/T016 步骤声明门的退出码语义。
//
// 目标断言（RED）：同一份十二步全 unavailability 的夹具，改前退 0（退出只读
// gap_codes 与 skill_binding，步骤判断从不影响退出），改后必须退非零，并在
// `--json` 的 `step_gate.blocking` 里逐条点名这十二步。
//
// 通过集只认「已完成」与「已留痕」；`--step=N` 把范围收到该阶段第 1 至 N 步并置
// `stage_level_judged=false`；非法参数退 2 且优先于 1。测试只跑真实 CLI 与真实
// 受控任务根，不 mock 判定。
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const CLI = resolve("tools/cli/check-stage-steps.mjs");
const SOURCE = "workflows/build-code/steps.json";
const OTHER_STAGES = ["make-decision", "build-plan", "build-prd"];
const DESIGNATED = new Set([2, 3, 4, 5, 6, 7, 8, 9]);
const SLUGS = [
  "read-current-task-documents", "write-red-tests", "implement-change",
  "inspect-and-route-actual-tests", "run-tests", "inspect-acceptance-and-ui",
  "scan-diff", "review-change", "analyze-review-findings",
  "run-final-aggregate-and-ac-trace", "stage-end-spec-analyze", "closeout",
];

const put = (base, ref, value) => {
  const file = join(base, ref);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);
};
const git = (cwd, ...argv) => execFileSync("git", argv, {
  cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
});
const cleanEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
};

// One controlled task root: repo (workflow definitions + materials) and the real
// task storage layout `Projects/<project>/tasks/<task>` that openTask enforces.
function fixture({ traced = [], notes = "", stageGate = null } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-gate-exit-")));
  const repo = join(root, "repo");
  const task = join(root, "Projects", "controlled", "tasks", "controlled");
  const materials = join(repo, "specs/controlled");
  put(repo, "workflows/build-code/steps.json", {
    schema_version: "2.0.0",
    stage_slug: "build-code",
    steps: SLUGS.map((slug, index) => ({
      step_id: index + 1,
      step_slug: slug,
      method_anchor: "#方法",
      requires_user_reply: false,
      ...(DESIGNATED.has(index + 1) ? { skill: `skills/run-phase/SKILL.md#step-${slug}` } : {}),
      observable_result: `受控观测 ${slug}。判定消费：SKILL.md#方法；原件：quality/evidence/trace-${slug}.json`,
      completion_evidence: [{ kind: "quality_evidence", uri_or_path: `quality/evidence/trace-${slug}.json` }],
    })),
  });
  put(repo, "skills/run-phase/SKILL.md", readFileSync(resolve("skills/run-phase/SKILL.md"), "utf8"));
  for (const stage of OTHER_STAGES) {
    put(repo, `workflows/${stage}/steps.json`, readFileSync(resolve(`workflows/${stage}/steps.json`), "utf8"));
  }
  put(repo, "specs/controlled/decision-log.md", `# Controlled decision log\n\n${notes}`);
  put(task, "task.json", {
    schema_version: "1.0.0", project_name: "controlled", task_id: "controlled",
    baseline_commit: "HEAD", target_repo_root: repo, activation_cohort: "post",
  });
  put(task, "facts.jsonl", "");
  git(repo, "init", "-q");
  git(repo, "config", "user.email", "controlled@example.invalid");
  git(repo, "config", "user.name", "controlled");
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "controlled fixture");
  const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8" }).trim();
  for (const slug of traced) {
    put(task, `quality/evidence/trace-${slug}.json`, {
      task_id: "controlled", source: SOURCE, step_slug: slug, commit: head,
      conclusion: "controlled traced original", observed: `controlled observation for ${slug}`,
    });
  }
  if (stageGate !== null) {
    put(task, "quality/tests/stage-gate.json", {
      argv: ["node", "tools/cli/check-stage-steps.mjs", "--stage=build-code", `--task-path=${task}`, `--material-root=${materials}`, "--json"],
      cwd: repo, exit_code: 0, output_ref: "quality/tests/stage-gate.output",
      started_at: "2026-11-29T00:00:00.000Z", ended_at: "2026-11-29T00:00:01.000Z",
    });
    put(task, "quality/tests/stage-gate.output", {
      step_gate: { exit_code: stageGate.exit_code ?? 0, stage_level_judged: stageGate.stage_level_judged ?? true, head: stageGate.head ?? head },
    });
  }
  const run = (...argv) => spawnSync(process.execPath, [CLI, ...argv], {
    cwd: repo, encoding: "utf8", env: cleanEnv(),
  });
  return { root, repo, task, materials, head, run, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

const jsonOf = (result) => {
  try { return JSON.parse(result.stdout); } catch { return null; }
};

describe("ORACLE-P7-GATE-EXIT step declaration gate", () => {
  it("fails the all-unavailable stage with a named blocking set (V1-2)", () => {
    const f = fixture();
    try {
      const result = f.run(`--stage=build-code`, `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`, "--json");
      const report = jsonOf(result);
      expect(report).not.toBeNull();
      expect(result.status).not.toBe(0);
      expect(report.step_gate).toBeTruthy();
      expect(report.step_gate.exit_code).toBe(1);
      expect(report.step_gate.blocking).toHaveLength(12);
      expect(report.step_gate.blocking.map((row) => row.step_slug).sort()).toEqual([...SLUGS].sort());
      for (const row of report.step_gate.blocking) {
        expect(row.stage).toBe("build-code");
        expect(typeof row.step_id).toBe("number");
        expect(typeof row.judgment).toBe("string");
      }
      expect(report.step_gate.counts.total).toBe(12);
      expect(report.step_gate.counts.by_judgment["未留痕"]).toBe(12);
    } finally { f.cleanup(); }
  });

  it("passes a fully traced stage with an empty blocking set (V1-3)", () => {
    const f = fixture({ traced: SLUGS });
    try {
      const args = ["--stage=build-code", `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`, "--json"];
      const first = f.run(...args);
      expect(first.status, first.stderr).toBe(0);
      expect(jsonOf(first).step_gate.stage_gate_ref.verified).toBe(false);
      const missing = f.run(...args, "--step=12");
      expect(jsonOf(missing).step_gate.blocking.some(row => row.gate_ref_reason === "missing-stage-gate")).toBe(true);
      const output_ref = "quality/tests/stage-gate.output";
      const file = "quality/tests/stage-gate.json";
      put(f.task, output_ref, jsonOf(first));
      const captured = { argv:[process.execPath, CLI, ...args], cwd:f.repo, exit_code:first.status, output_ref };
      put(f.task, file, captured);
      const bound = [...args, "--stage-gate-ref=" + join(f.task,file)];
      const result = f.run(...bound);
      expect(jsonOf(f.run(...bound, "--step=12")).step_gate.stage_gate_ref.verified).toBe(true);
      for (const change of [{exit_code:1}, {argv:[...captured.argv, "--step=11"]},
        {argv:captured.argv.map(arg=>arg === "--stage=build-code" ? "--stage=build-plan" : arg)}]) {
        put(f.task, file, {...captured,...change});
        expect(f.run(...bound).status).not.toBe(0);
      }
      put(f.task, file, captured);
      put(f.materials, "decision-log.md", "# New materials");
      expect(f.run(...bound).status).not.toBe(0);
      const report = jsonOf(result);
      expect(report).not.toBeNull();
      expect(result.stderr).toBe("");
      expect(result.status).toBe(0);
      expect(report.step_gate.pass_set).toEqual(["已完成", "已留痕"]);
      expect(report.step_gate.blocking).toEqual([]);
      expect(report.step_gate.exit_code).toBe(0);
      expect(report.step_gate.stage_gate_ref.verified).toBe(true);
      expect(report.step_gate.stage_level_judged).toBe(true);
    } finally { f.cleanup(); }
  });

  it("scopes --step=N to the first N steps and never claims stage judgement (V1-4, V1-5)", () => {
    const f = fixture({ traced: SLUGS.slice(0, 3) });
    try {
      const three = f.run(`--stage=build-code`, "--step=3", "--card", `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`, `--commit=${f.head}`, "--json");
      const threeReport = jsonOf(three);
      expect(threeReport).not.toBeNull();
      expect(three.status).toBe(0);
      expect(threeReport.step_gate.in_scope).toEqual([1, 2, 3]);
      expect(threeReport.step_gate.stage_level_judged).toBe(false);

      const four = f.run(`--stage=build-code`, "--step=4", "--card", `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`, `--commit=${f.head}`, "--json");
      const fourReport = jsonOf(four);
      expect(fourReport).not.toBeNull();
      expect(four.status).not.toBe(0);
      expect(fourReport.step_gate.in_scope).toEqual([1, 2, 3, 4]);
      expect(fourReport.step_gate.stage_level_judged).toBe(false);
      expect(fourReport.step_gate.blocking.map((row) => row.step_id)).toEqual([4]);
    } finally { f.cleanup(); }
  });

  it("names invalid input and exits 2 ahead of the gate exit (V1-10)", () => {
    const f = fixture();
    try {
      const unknownStage = f.run("--stage=nope", `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`);
      expect(unknownStage.status).toBe(2);
      expect(unknownStage.stdout + unknownStage.stderr).toContain("未知阶段");

      const bogus = f.run("--stage=build-code", "--bogus-flag=1", `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`);
      expect(bogus.status).toBe(2);
      expect(bogus.stdout + bogus.stderr).toContain("不支持参数");
    } finally { f.cleanup(); }
  });

  it("never exits 0 on an empty scope and prints the gate line in text mode (V1-11)", () => {
    const f = fixture({ traced: SLUGS });
    try {
      const text = f.run(`--stage=build-code`, `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`);
      expect(text.stdout).toContain("步门：");
      const empty = f.run(`--stage=build-code`, `--task-path=${f.task}`, `--material-root=${f.materials}`, `--repo-root=${f.repo}`, "--json");
      const report = jsonOf(empty);
      expect(Array.isArray(report.step_gate.empty_scope)).toBe(true);
    } finally { f.cleanup(); }
  });
});
