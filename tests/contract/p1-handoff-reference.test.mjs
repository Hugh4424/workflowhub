// ORACLE-P1-HANDOFF-REFERENCE / ORACLE-P1-FROZEN-BINDING / ORACLE-P1-HANDOFF-THREE
// P1/T003+T004. A handoff cites the final report and originals instead of
// writing a second conclusion; frozen `commit:path#blob` objects are read back
// from the object database, never from current working-tree bytes.
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGitBlobReader } from "../../tools/cli/check-decision-log-chain.mjs";

const ROOT = new URL("../../", import.meta.url);
const handoff = () => readFileSync(new URL("skills/stage-handoff/SKILL.md", ROOT), "utf8");
const owned = [];
afterEach(() => { while (owned.length) rmSync(owned.pop(), { recursive: true, force: true }); });

const FOUR = ["产品行为", "代码质量", "实际物理交付", "实际运行启用"];
function judgeHandoff(text) {
  const section = text.split("## 关键事实与数据状态")[1]?.split(/^## /m)[0] ?? "";
  const secondTable = section.split("\n").filter((line) => {
    if (!line.trim().startsWith("|")) return false;
    const first = line.trim().replace(/^\|/, "").trim();
    return FOUR.some((label) => first.startsWith(label));
  });
  if (secondTable.length) return { ok: false, code: "HANDOFF_SECOND_FACTS" };
  if (/无 final-report；本阶段交付事实见/u.test(section)) return { ok: true, code: "OK_NO_FINAL_REPORT" };
  if (/final-report/u.test(section)) return { ok: true, code: "OK" };
  return { ok: false, code: "HANDOFF_NO_FINAL_REPORT" };
}
const goodHandoff = `# Handoff\n\n## 关键事实与数据状态\n\n交付事实只引 final-report 与原件：\n- 四类事实行：quality/evidence/build-code/final-report.md\n- 两问落点：同一报告 Change Path:／Recovery: 两行\n\n## 未决项与风险\n- 真实运行启用未取得（owner：独立验收者）\n`;
const badHandoff = goodHandoff.replace(
  "交付事实只引 final-report 与原件：",
  "| 产品行为 | 已完成 | quality/evidence/build-code/final-report.md | 无 |\n| 代码质量 | 已完成 | quality/evidence/build-code/final-report.md | 无 |\n| 实际物理交付 | 已完成 | quality/evidence/build-code/final-report.md | 无 |\n| 实际运行启用 | 已完成 | quality/evidence/build-code/final-report.md | 无 |\n交付事实只引 final-report 与原件：",
);

describe("ORACLE-P1-HANDOFF-REFERENCE method text", () => {
  it("step 4 makes the final report the only delivery-facts body and keeps the two-question landing", () => {
    const text = handoff();
    expect(text).toContain("交付事实只引用");
    expect(text).toContain("不另写结论");
    expect(text).toContain("两问落点");
    expect(text).toContain("无 final-report；本阶段交付事实见");
  });
  it("removes the old 'content change is not stale' sentence and states the three frozen states", () => {
    const text = handoff();
    expect(text).not.toContain("路径仍可读而内容变化不判陈旧");
    expect(text).not.toContain("不用内容 hash、revision、Git 提交号或 phases_head 判断");
    expect(text).toContain("只判引用路径存在/可读");
    expect(text).toContain("内容身份按步骤 7");
    expect(text).toContain("只对交接记录过的 sha256 或 `commit:path#blob` 比较");
    expect(text).toContain("不得用工作树当前字节");
    expect(text).toContain("`incomplete`");
  });
});

describe("ORACLE-P1-HANDOFF-REFERENCE controlled samples", () => {
  it("accepts a handoff that only points at the final report and originals", () => {
    expect(judgeHandoff(goodHandoff)).toEqual({ ok: true, code: "OK" });
  });
  it("rejects a handoff that pastes a second four-fact table", () => {
    expect(judgeHandoff(badHandoff)).toEqual({ ok: false, code: "HANDOFF_SECOND_FACTS" });
  });
  it("accepts the named no-final-report form only when it names the original", () => {
    expect(judgeHandoff("## 关键事实与数据状态\n\n无 final-report；本阶段交付事实见 quality/evidence/build-plan/report.md\n")).toEqual({ ok: true, code: "OK_NO_FINAL_REPORT" });
    expect(judgeHandoff("## 关键事实与数据状态\n\n所有工作已完成\n").ok).toBe(false);
  });
});

describe("ORACLE-P1-FROZEN-BINDING real Git object database", () => {
  function repoFixture() {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-blob-")));
    owned.push(dir);
    const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git(dir, ["init", "-q", "-b", "main"]);
    git(dir, ["config", "user.name", "Owned P1 blob"]);
    git(dir, ["config", "user.email", "owned@local.invalid"]);
    git(dir, ["config", "commit.gpgsign", "false"]);
    writeFileSync(join(dir, "base.txt"), "base\n");
    git(dir, ["add", "."]); git(dir, ["commit", "-qm", "base"]);
    return { dir, git };
  }
  function frozen(root, rel, bytes) {
    writeFileSync(join(root, rel), bytes);
    git(root, ["add", rel]); git(root, ["commit", "-qm", "freeze " + rel]);
    return { commit: git(root, ["rev-parse", "HEAD"]), blob: git(root, ["rev-parse", `HEAD:${rel}`]), path: rel };
  }
  const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

  it("reads the frozen blob even after the working tree bytes change", () => {
    const { dir, git: localGit } = repoFixture();
    const binding = frozen(dir, "seed.txt", "frozen line\n");
    const reader = createGitBlobReader({ worktree: dir });
    writeFileSync(join(dir, "seed.txt"), "current working-tree bytes\n");
    expect(localGit(dir, ["show", binding.blob])).toBe("frozen line");
    expect(reader(binding).text).toBe("frozen line\n");
    expect(readFileSync(join(dir, "seed.txt"), "utf8")).toBe("current working-tree bytes\n");
  });

  it("rejects a declared blob that the same commit:path does not carry", () => {
    const { dir, git: localGit } = repoFixture();
    const binding = frozen(dir, "seed.txt", "frozen line\n");
    const other = frozen(dir, "other.txt", "other bytes\n").blob;
    expect(localGit(dir, ["rev-parse", "HEAD:seed.txt"])).toBe(binding.blob);
    expect(() => createGitBlobReader({ worktree: dir })({ ...binding, blob: other })).toThrowError(expect.objectContaining({ code: "BLOB_MISMATCH" }));
  });

  it("reads the same blob from the main repository after the linked worktree is removed", () => {
    const { dir } = repoFixture();
    const abs = realpathSync(dir) + "-linked";
    git(dir, ["worktree", "add", "-q", "-b", "frozen-branch", abs]);
    writeFileSync(join(abs, "frozen.txt"), "frozen in linked worktree\n");
    git(abs, ["add", "frozen.txt"]); git(abs, ["commit", "-qm", "freeze in linked"]);
    const binding = { commit: git(abs, ["rev-parse", "HEAD"]), blob: git(abs, ["rev-parse", "HEAD:frozen.txt"]), path: "frozen.txt" };
    git(dir, ["worktree", "remove", abs]);
    const result = createGitBlobReader({ worktree: dir })(binding);
    expect(result.text).toBe("frozen in linked worktree\n");
  });
});

describe("ORACLE-P1-HANDOFF-REFERENCE content identity three states", () => {
  // The documented states are judged against real bytes: a recorded sha256 is
  // compared with the current file, a frozen object is read through the real
  // Git reader, and a bare path without either identity is incomplete.
  function judgeIdentity(record, dir) {
    if (record.commit && record.blob) return { state: "frozen", text: createGitBlobReader({ worktree: dir })(record).text };
    if (record.sha256) {
      const current = createHash("sha256").update(readFileSync(join(dir, record.path))).digest("hex");
      return { state: current === record.sha256 ? "current" : "stale" };
    }
    return { state: "incomplete" };
  }
  it("marks a recorded sha256 that differs from the same path's current bytes as stale", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-sha-")));
    owned.push(dir);
    writeFileSync(join(dir, "note.md"), "old bytes\n");
    const sha256 = createHash("sha256").update(readFileSync(join(dir, "note.md"))).digest("hex");
    writeFileSync(join(dir, "note.md"), "new bytes\n");
    expect(judgeIdentity({ path: "note.md", sha256 }, dir)).toEqual({ state: "stale" });
    writeFileSync(join(dir, "note.md"), "old bytes\n");
    expect(judgeIdentity({ path: "note.md", sha256 }, dir)).toEqual({ state: "current" });
  });
  it("marks a bare path without an object id or sha256 as incomplete", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-path-")));
    owned.push(dir);
    writeFileSync(join(dir, "note.md"), "bytes\n");
    expect(judgeIdentity({ path: "note.md" }, dir)).toEqual({ state: "incomplete" });
  });
  it("keeps a frozen object ahead of changed working-tree bytes", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "wh-p1-frozen-")));
    owned.push(dir);
    const git = (args) => execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git(["init", "-q", "-b", "main"]);
    git(["config", "user.name", "Owned P1 identity"]);
    git(["config", "user.email", "owned@local.invalid"]);
    git(["config", "commit.gpgsign", "false"]);
    writeFileSync(join(dir, "note.md"), "frozen bytes\n");
    git(["add", "."]); git(["commit", "-qm", "freeze note"]);
    const record = { commit: git(["rev-parse", "HEAD"]), path: "note.md", blob: git(["rev-parse", "HEAD:note.md"]) };
    writeFileSync(join(dir, "note.md"), "current bytes\n");
    expect(judgeIdentity(record, dir)).toEqual({ state: "frozen", text: "frozen bytes\n" });
  });
});

describe("ORACLE-P1-HANDOFF-THREE reader protocol", () => {
  it("step 7 requires three named answers, both delivery questions and one opened pointer", () => {
    const text = handoff();
    const step7 = text.split("### 步骤 7")[1]?.split("## 交接文档图回执")[0] ?? "";
    for (const token of ["只拿交接", "不翻旧会话", "做到哪", "还差什么", "下一步等谁", "每句指到", "以后改哪里", "坏了怎么退", "至少打开一个"]) {
      expect(step7, `step 7 missing ${token}`).toContain(token);
    }
  });
});
