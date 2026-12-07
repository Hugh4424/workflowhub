// P6 / AC-P6-007 — ORACLE-P6-CURRENT-DRAFT。
// 每节只判编号最大的当前稿；旧坏稿不再累积；同号歧义具名；人话卡包号与
// decision-log 包目录双向核；① 同行正文可读；删旧稿不改变判定。
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
import { breakdownArtifactCheck } from "../../tools/cli/check-stage-steps.mjs";

const roots = [];
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

const DIR = "quality/evidence/breakdown";

function write(root, path, body) {
  const target = join(root, path);
  mkdirSync(join(target, ".."), { recursive: true });
  writeFileSync(target, body);
}

function material(root, packages) {
  const lines = [
    "# 基础", "", "## 3. 包目录", "",
    "| 包 | 名字 |", "| --- | --- |",
    ...packages.map((number) => `| 包 ${number} | 包 ${number} 的名字 |`), "",
    "#### 需求意图表", "",
    ...packages.map((number) => [
      `##### 需求 ${number}：需求 ${number} 的名字`,
      "- **根本问题**：真实问题",
      "- **什么才算真被解决**：真实判据",
      "- **理解错的样子**：真实误解",
      "- **预期方案**：真实方向", "",
    ].join("\n")),
  ];
  write(root, "mat/decision-log.md", lines.join("\n"));
}

function goodFile() {
  const parts = ["## 意图翻译", ""];
  for (const number of [1, 2, 3]) {
    parts.push(`### 需求 ${number}：需求 ${number} 的名字`,
      "- **根本问题**：真实问题",
      "- **什么才算真被解决**：真实判据",
      "- **理解错的样子**：真实误解",
      "- **预期方案**：真实方向", "");
  }
  parts.push("## 覆盖", "", "### 覆盖表", "| 需求 | 覆盖 |", "| --- | --- |", "| 1 | 包 1 |", "",
    "### 方向一", "- 差集 = ∅", "", "### 方向二", "- 差集 = ∅", "", "## 每包人话卡", "");
  for (const number of [1, 2, 3]) {
    parts.push(
      `### 包 ${number}：包 ${number} 的名字`,
      "① 根本问题：同行正文可读。",
      "② 为什么这样解：真实理由与代价。",
      "③ 包含需求：需求原文一句。",
      "④ 合并理由：共享同一个问题。", "",
    );
  }
  return parts.join("\n");
}

function badFile({ packages = [1, 2, 3], marks = ["①"], coverageDirection = "方向一" } = {}) {
  const parts = ["## 意图翻译", "", "### 需求 1：需求 1 的名字", "- **根本问题**：只有一项", "",
    "## 覆盖", "", "### 覆盖表", "| 需求 | 覆盖 |", "| --- | --- |", "| 1 | 包 1 |", "",
    `### ${coverageDirection}`, "- 差集 = ∅", "", "## 每包人话卡", ""];
  for (const number of packages) {
    parts.push(`### 包 ${number}：包 ${number} 的名字`);
    for (const mark of marks) parts.push(`${mark} 旧稿正文`);
    parts.push("");
  }
  return parts.join("\n");
}

function fixture({ files, packages = [1, 2, 3] }) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p6-breakdown-")));
  roots.push(root);
  write(root, "task/task.json", JSON.stringify({
    schema_version: "1.0.0", project_name: "p6", task_id: "p6-breakdown", target_repo_root: root,
  }));
  material(root, packages);
  for (const [name, body] of Object.entries(files)) write(root, `task/${DIR}/${name}`, body);
  return { task: join(root, "task"), mat: join(root, "mat") };
}

const check = (f) => breakdownArtifactCheck({ taskPath: f.task, materialRoot: f.mat });

test("AC-P6-007 旧坏稿 001–003 + 当前好稿 004：旧稿重复缺口归零，同行正文可读", () => {
  const f = fixture({
    files: {
      "2026-12-06-001-intent-coverage-cards.md": badFile(),
      "2026-12-06-002-intent-coverage-cards.md": badFile(),
      "2026-12-06-003-intent-coverage-cards.md": badFile(),
      "2026-12-06-004-intent-coverage-cards.md": goodFile(),
    },
  });
  const result = check(f);
  expect(result.gaps, `旧稿仍累积缺口：${result.gaps.join(" | ")}`).toEqual([]);
  expect(result.readout, "当前稿没被识别为 004").toContain("2026-12-06-004-intent-coverage-cards.md");
});

test("AC-P6-007 当前坏稿具名失败，旧好稿不能遮蔽", () => {
  const f = fixture({
    files: {
      "2026-12-06-001-intent-coverage-cards.md": goodFile(),
      "2026-12-06-004-intent-coverage-cards.md": goodFile()
        .replace("④ 合并理由：共享同一个问题。", "")
        .replace("③ 包含需求：需求原文一句。", "③ 包含需求：待定"),
    },
  });
  const gaps = check(f).gaps;
  expect(gaps.join("\n"), "当前坏稿被旧好稿遮蔽").toMatch(/缺第四样|第四样.*空壳|包 1.*空壳|占位/);
  expect(gaps.join("\n"), "没有点名当前稿").toMatch(/包 1/);
});

test("AC-P6-007 同号两个文件都含人话卡 → AMBIGUOUS_CURRENT_DRAFT", () => {
  const f = fixture({
    files: {
      "2026-12-06-004-a-intent-coverage-cards.md": goodFile(),
      "2026-12-06-004-b-intent-coverage-cards.md": goodFile(),
    },
  });
  const message = check(f).gaps.join("\n");
  expect(message, "同号冲突静默选了一个").toContain("AMBIGUOUS_CURRENT_DRAFT");
  expect(message).toContain("004-a");
  expect(message).toContain("004-b");
});

test("AC-P6-007 7 包只有 4 卡 → 具名报 3 个缺包", () => {
  const f = fixture({ packages: [1, 2, 3, 4, 5, 6, 7], files: { "2026-12-06-004-intent-coverage-cards.md": goodFile() } });
  const gaps = check(f).gaps.join("\n");
  for (const number of [5, 6, 7]) expect(gaps, `缺包 ${number} 没有具名`).toContain(`缺包 ${number}`);
  expect(gaps).not.toContain("缺包 1");
});

test("AC-P6-007 删旧稿不改变当前稿判定", () => {
  const f = fixture({
    files: {
      "2026-12-06-001-intent-coverage-cards.md": badFile(),
      "2026-12-06-004-intent-coverage-cards.md": goodFile(),
    },
  });
  const before = check(f);
  expect(before.gaps).toEqual([]);
  rmSync(join(f.task, DIR, "2026-12-06-001-intent-coverage-cards.md"));
  const after = check(f);
  expect(after.gaps).toEqual(before.gaps);
  expect(after.sections).toEqual(before.sections);
});
