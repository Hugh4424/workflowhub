// ORACLE-P1-FINAL-REPORT — P1/T001. The final report carries one fixed
// four-fact table (product behavior, code quality, physical delivery, runtime
// activation); a missing row or a bare `未取得` without a named owner fails.
import { buildCodePackages } from "../support/workflow-methods.mjs";
import { projectReading } from "../../tools/cli/check-stage-steps.mjs";
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkFinalReportFacts, prepareDeliveryClosePlan } from "../../core/task-close.mjs";

const LABELS = ["产品行为", "代码质量", "实际物理交付", "实际运行启用"];
const HEADER = "事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）";
const owned = [];
afterEach(() => { while (owned.length) rmSync(owned.pop(), { recursive: true, force: true }); });

const goodRows = [
  ["产品行为", "未取得", "未取得", "owner：包 3 真实流程试点；恢复条件：在真实任务上跑首个业务动作后回填"],
  ["代码质量", "终末独立审查通过", "quality/evidence/build-code/review.json#sha256=" + "a".repeat(64), "无"],
  ["实际物理交付", "PR 已合并并推送目标分支", "commit:0f1e2d3:quality/evidence/close/plan.json#" + "b".repeat(40), "无"],
  ["实际运行启用", "未取得", "未取得", "owner：独立验收者；恢复条件：有干净宿主与业务输入时执行启用"],
];
const mdReport = (rows = goodRows, extra = "") =>
  `# Final report\n\n## 六项结论\n\n1. done\n\n## 四类事实\n\n| 事实 | 做到哪一步 | 当时原件 | 未覆盖条件或未取得（owner） |\n| --- | --- | --- | --- |\n`
  + rows.map((r) => `| ${r.join(" | ")} |`).join("\n") + `\n\n## 两问\n\nChange Path: 改 core/task-close.mjs 后重跑合同测试\nRecovery: 回退该提交后重跑合同测试\n${extra}`;
const jsonReport = (rows = goodRows) => JSON.stringify({ delivery_facts: rows.map(([fact, step, origin, uncovered]) => ({ fact, step, origin, uncovered })) }, null, 2);

function taskRoot(id = "p1-final-report") {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-report-")));
  owned.push(root);
  const taskDir = join(root, "storage/Projects/workflowhub/tasks", id);
  mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({ schema_version: "1.0.0", project_name: "workflowhub", task_id: id, created_at: "2026-12-06T00:00:00Z", target_repo_root: root, record_model: "vnext-single-write", activation_cohort: "post" }));
  writeFileSync(join(taskDir, "facts.jsonl"), "");
  return { root, taskDir };
}

function closeFixture({ stage = "build-code", report = null, ref = report === null ? null : "quality/evidence/build-code/final-report.md" } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-close-")));
  owned.push(root);
  const repo = join(root, "repo"), bare = join(root, "origin.git"), work = join(root, "work"), id = "p1-close", taskDir = join(root, "storage/Projects/workflowhub/tasks", id);
  mkdirSync(repo); mkdirSync(bare); mkdirSync(taskDir, { recursive: true });
  const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git(repo, ["init", "-q", "-b", "main"]);
  git(repo, ["config", "user.name", "Owned P1 fixture"]);
  git(repo, ["config", "user.email", "owned@local.invalid"]);
  git(repo, ["config", "commit.gpgsign", "false"]);
  writeFileSync(join(repo, "base.txt"), "base\n");
  git(repo, ["add", "."]); git(repo, ["commit", "-qm", "chore(fixture): base"]);
  git(bare, ["init", "--bare", "-q"]);
  git(repo, ["remote", "add", "origin", bare]);
  git(repo, ["push", "-q", "origin", "main"]);
  const branch = "task/workflowhub/" + id;
  git(repo, ["worktree", "add", "-q", "-b", branch, work, "main"]);
  mkdirSync(join(work, "specs", id), { recursive: true });
  writeFileSync(join(work, "specs", id, "decision-log.md"), "# Decision\n普通任务\n");
  writeFileSync(join(work, "specs", id, "spec.md"), "# P1 close fixture\n");
  if (report !== null) {
    mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
    writeFileSync(join(taskDir, "quality/evidence/build-code/final-report.md"), report);
  }
  git(work, ["add", "."]); git(work, ["commit", "-qm", "fix(close): p1 fixture"]);
  writeFileSync(join(taskDir, "task.json"), JSON.stringify({ schema_version: "1.0.0", project_name: "workflowhub", task_id: id, created_at: "2026-10-28T00:00:00Z", target_repo_root: repo, record_model: "vnext-single-write", activation_cohort: "post", workspace_mode: "existing", workspace_root: work }));
  writeFileSync(join(taskDir, "facts.jsonl"), JSON.stringify({ record_kind: "stage", task_id: id, stage, source: "owned P1 fixture", created_at: "2026-12-06T00:00:00Z" }) + "\n");
  return { root, repo, bare, work, id, taskDir, delivery: { remote: "origin", target_branch: "main", task_branch: branch, spec_source_path: "specs/" + id, spec_archive_path: "specs/archive/" + id, pr: { enabled: false }, ...(ref ? { final_report_ref: ref } : {}) } };
}

describe("ORACLE-P1-FINAL-REPORT method text", () => {
  it("build-code and stage-close both carry the fixed four labels and four-column header", () => {
    const close = "../../skills/stage-close/SKILL.md";
    const reports = [[close, readFileSync(new URL(close, import.meta.url), "utf8")]];
    for (const pkg of buildCodePackages()) {
      const terminal = pkg.terminal();
      if (pkg.split) {
        expect(terminal, pkg.dir).toMatch(/^8\. [^\n]*\]\(#报告\)/m);
        reports.push([pkg.dir + "/references/terminal-detail.md#报告", projectReading(Buffer.from(terminal), "报告").body]);
      } else {
        reports.push([pkg.dir + "/SKILL.md#最后-phase终末承接", terminal]);
      }
    }
    for (const [file, text] of reports) {
      for (const label of LABELS) expect(text, `${file} missing ${label}`).toContain(label);
      expect(text, `${file} missing the fixed header`).toContain(HEADER);
      expect(text, `${file} missing the named failure`).toContain("FINAL_REPORT_FACTS_INCOMPLETE");
    }
  });
});

describe("ORACLE-P1-FINAL-REPORT checkFinalReportFacts", () => {
  it("accepts a complete Markdown report and extracts the delivery two questions", () => {
    const { taskDir } = taskRoot();
    mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
    writeFileSync(join(taskDir, "quality/evidence/build-code/final-report.md"), mdReport());
    const result = checkFinalReportFacts(taskDir, "quality/evidence/build-code/final-report.md");
    expect(result.status).toBe("ok");
    expect(result.format).toBe("markdown");
    expect(result.facts.map((row) => row.fact)).toEqual(LABELS);
    expect(result.changePath).toContain("core/task-close.mjs");
    expect(result.recovery).toContain("回退该提交");
  });

  it("accepts the same four facts from a pure JSON report using delivery_facts", () => {
    const { taskDir } = taskRoot();
    mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
    writeFileSync(join(taskDir, "quality/evidence/build-code/final-report.json"), jsonReport());
    const result = checkFinalReportFacts(taskDir, "quality/evidence/build-code/final-report.json");
    expect(result.status).toBe("ok");
    expect(result.format).toBe("json");
    expect(result.facts.map((row) => row.fact)).toEqual(LABELS);
  });

  it.each([
    ["missing row", mdReport(goodRows.filter((row) => row[0] !== "实际运行启用"))],
    ["title only", "# Final report\n\n## 六项结论\n\n1. everything done\n"],
    ["未取得 without a named owner", mdReport([goodRows[0], goodRows[1], goodRows[2], ["实际运行启用", "未取得", "未取得", "owner：TBD；恢复条件：待补"]])],
    ["待确认 owner", mdReport([goodRows[0], goodRows[1], goodRows[2], ["实际运行启用", "未取得", "未取得", "owner：待确认；恢复条件：待定"]])],
    ["step 待确认", mdReport([goodRows[0], goodRows[1], goodRows[2], ["实际运行启用", "待确认", "未取得", "owner：包 3；恢复条件：待定"]])],
    ["占位 owner", mdReport([["产品行为", "未取得", "未取得", "无"], goodRows[1], goodRows[2], goodRows[3]])],
    ["empty cell", mdReport([["产品行为", "", "未取得", "owner：包 3；恢复条件：真实业务"], goodRows[1], goodRows[2], goodRows[3]])],
    ["four rows all 已完成", mdReport([["产品行为", "已完成", "已完成", "无"], ["代码质量", "已完成", "已完成", "无"], ["实际物理交付", "已完成", "已完成", "无"], ["实际运行启用", "已完成", "已完成", "无"]])],
    ["origin without sha256", mdReport([goodRows[0], ["代码质量", "终末独立审查通过", "quality/evidence/build-code/review.json", "无"], goodRows[2], goodRows[3]])],
  ])("rejects %s with FINAL_REPORT_FACTS_INCOMPLETE", (_name, report) => {
    const { taskDir } = taskRoot();
    mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
    writeFileSync(join(taskDir, "quality/evidence/build-code/final-report.md"), report);
    expect(() => checkFinalReportFacts(taskDir, "quality/evidence/build-code/final-report.md")).toThrowError(expect.objectContaining({ code: "FINAL_REPORT_FACTS_INCOMPLETE" }));
  });

  it.each([
    ["missing row", JSON.stringify({ delivery_facts: goodRows.filter((row) => row[0] !== "实际运行启用").map(([fact, step, origin, uncovered]) => ({ fact, step, origin, uncovered })) })],
    ["placeholder owner", JSON.stringify({ delivery_facts: [["产品行为", "未取得", "未取得", "owner：无；恢复条件：以后再补"], goodRows[1], goodRows[2], goodRows[3]].map(([fact, step, origin, uncovered]) => ({ fact, step, origin, uncovered })) })],
    ["all 已完成", JSON.stringify({ delivery_facts: LABELS.map((fact) => ({ fact, step: "已完成", origin: "已完成", uncovered: "无" })) })],
  ])("rejects the JSON report %s with FINAL_REPORT_FACTS_INCOMPLETE", (_name, report) => {
    const { taskDir } = taskRoot();
    mkdirSync(join(taskDir, "quality/evidence/build-code"), { recursive: true });
    writeFileSync(join(taskDir, "quality/evidence/build-code/final-report.json"), report);
    expect(() => checkFinalReportFacts(taskDir, "quality/evidence/build-code/final-report.json")).toThrowError(expect.objectContaining({ code: "FINAL_REPORT_FACTS_INCOMPLETE" }));
  });

  it.each([
    ["missing row", mdReport(goodRows.filter((row) => row[0] !== "实际运行启用"))],
    ["four rows all 已完成", mdReport([["产品行为", "已完成", "已完成", "无"], ["代码质量", "已完成", "已完成", "无"], ["实际物理交付", "已完成", "已完成", "无"], ["实际运行启用", "已完成", "已完成", "无"]])],
    ["step 待确认", mdReport([goodRows[0], goodRows[1], goodRows[2], ["实际运行启用", "待确认", "未取得", "owner：包 3；恢复条件：待定"]])],
  ])("refuses a build-code close plan for a %s report", async (_name, report) => {
    const f = closeFixture({ stage: "build-code", report });
    await expect(prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery })).rejects.toMatchObject({ code: "FINAL_REPORT_FACTS_INCOMPLETE" });
    expect(existsSync(join(f.taskDir, "quality/evidence/close"))).toBe(false);
  });

  it("rejects an unreadable declared reference and a non .md/.json reference", () => {
    const { taskDir } = taskRoot();
    expect(() => checkFinalReportFacts(taskDir, "quality/evidence/build-code/missing.md")).toThrowError(expect.objectContaining({ code: "FINAL_REPORT_FACTS_INCOMPLETE" }));
    expect(() => checkFinalReportFacts(taskDir, "quality/evidence/build-code/final-report.txt")).toThrowError(expect.objectContaining({ code: "FINAL_REPORT_FACTS_INCOMPLETE" }));
  });
});

describe("ORACLE-P1-FINAL-REPORT close plan consumer", () => {
  it("refuses a build-code close plan when no final-report reference is declared", async () => {
    const f = closeFixture({ stage: "build-code", report: null });
    await expect(prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery })).rejects.toMatchObject({ code: "FINAL_REPORT_FACTS_INCOMPLETE" });
    expect(existsSync(join(f.taskDir, "quality/evidence/close"))).toBe(false);
  });

  it("refuses a build-code close plan when the declared report has a missing row", async () => {
    const f = closeFixture({ stage: "build-code", report: mdReport(goodRows.filter((row) => row[0] !== "产品行为")) });
    await expect(prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery })).rejects.toMatchObject({ code: "FINAL_REPORT_FACTS_INCOMPLETE" });
    expect(existsSync(join(f.taskDir, "quality/evidence/close"))).toBe(false);
  });

  it("generates a build-code close plan with the report identity when the table is complete", async () => {
    const f = closeFixture({ stage: "build-code", report: mdReport() });
    const result = await prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    expect(result.plan.final_report).toMatchObject({ ref: "quality/evidence/build-code/final-report.md", status: "ok", format: "markdown" });
    expect(result.plan.final_report.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(existsSync(result.plan_ref)).toBe(true);
  });

  it("skips a non-build-code task without a report and records final_report: not_applicable", async () => {
    const f = closeFixture({ stage: "verify-code", report: null });
    const result = await prepareDeliveryClosePlan({ taskDir: f.taskDir, delivery: f.delivery });
    expect(result.plan.final_report).toBe("not_applicable");
  });
});
