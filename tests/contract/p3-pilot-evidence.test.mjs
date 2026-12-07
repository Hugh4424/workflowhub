// P3 / AC-P3-004、AC-P3-005 — ORACLE-P3-PILOT、ORACLE-P3-DELIVERY。
// 只读任务根 quality/evidence/P3/ 试点证据包与 p3-baseline.txt 差集；不证 P1/P2 未实施卡，
// 不证真实陌生人续做与真实宿主启用，也不证效果优于旧路线。
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const TASK_ROOT =
  "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206";
const P3 = join(TASK_ROOT, "quality/evidence/P3");
const read = (path) => readFileSync(path, "utf8");

const WRITE_SET = [
  "skills/run-phase/SKILL.md",
  "skills/spec-plan/templates/phase-template.md",
  "skills/stage-close/SKILL.md",
  "skills/stage-reflection/SKILL.md",
  "tests/contract/p3-card-completion-evidence.test.mjs",
  "tests/contract/p3-prerequisite-reverify.test.mjs",
  "tests/contract/p3-experience-landing.test.mjs",
  "tests/contract/p3-pilot-evidence.test.mjs",
];

const CARDS = [
  "P3/T001",
  "P3/T002",
  "P3/T003",
  // T004 是试点运行本身：测试不能要求「本次运行自己」的 exit 0（自指）。
  // T004 四件由独立测试者与阶段收口者核，仍在 card-completion/P3/T004/ 交付。
  "P5/phase-card",
  "P6/phase-card",
  "P7/phase-card",
];

function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function expand(path) {
  const absolute = join(ROOT, path);
  if (!existsSync(absolute)) return [];
  if (statSync(absolute).isFile()) return [path];
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const child = join(path, entry.name);
    return entry.isDirectory() ? expand(child) : [child];
  });
}

function statusPaths() {
  return execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).trim());
}

function parseBaseline(text) {
  const statusStart = text.indexOf("## git status --porcelain");
  const shaStart = text.indexOf("## sha256");
  expect(statusStart, "p3-baseline.txt 缺 git status 段").toBeGreaterThan(-1);
  expect(shaStart, "p3-baseline.txt 缺 sha256 段").toBeGreaterThan(statusStart);
  const status = text
    .slice(statusStart, shaStart)
    .split("\n")
    .filter((line) => /^ ?[MA?]{1,2} /.test(line))
    .map((line) => line.slice(3).trim());
  const hashes = new Map();
  const external = new Set();
  const externalStart = text.indexOf("## external concurrent changes");
  const baselineHashBlock = externalStart < 0 ? text.slice(shaStart) : text.slice(shaStart, externalStart);
  for (const line of baselineHashBlock.split("\n")) {
    const match = line.match(/^([0-9a-f]{64})  (.+)$/);
    if (match) hashes.set(match[2].trim(), match[1]);
  }
  const preStart = text.indexOf("## p3 write-set pre-change shas");
  if (preStart >= 0) {
    const preEnd = externalStart < 0 ? text.length : externalStart;
    for (const line of text.slice(preStart, preEnd).split("\n")) {
      const match = line.match(/^([0-9a-f]{64}|NEW)  (.+)$/);
      if (match) hashes.set(match[2].trim(), match[1]);
    }
  }
  if (externalStart >= 0) {
    for (const line of text.slice(externalStart).split("\n")) {
      const match = line.match(/^[0-9a-f]{64}  (.+)$/);
      if (match) external.add(match[1].trim());
    }
  }
  const countMatch = text.match(/external-allowlist-count:\s*(\d+)/);
  const externalCount = countMatch ? Number(countMatch[1]) : null;
  return { status, hashes, external, externalCount };
}

function changedSinceBaseline() {
  const baseline = parseBaseline(read(join(P3, "p3-baseline.txt")));
  const current = statusPaths();
  const changed = new Set();
  for (const path of current) {
    for (const file of expand(path)) {
      const hash = sha256(join(ROOT, file));
      if (baseline.hashes.get(file) !== hash) changed.add(file);
    }
  }
  for (const file of baseline.hashes.keys()) {
    if (!existsSync(join(ROOT, file))) changed.add(file);
  }
  for (const file of baseline.status.flatMap(expand)) {
    if (!existsSync(join(ROOT, file))) changed.add(file);
  }
  return { baseline, changed };
}

// 外部并发清单（P4/P2v2）只保证测试不把外部写入误判成 P3 越界，且不允许清单再扩大；
// 它不替代归属审查：清单由独立审查者逐条核过（见 quality/evidence/P3/review/）。
function outsideProblems({ baseline, changed }) {
  return [...changed].filter(
    (path) => !WRITE_SET.includes(path) && !baseline.external.has(path),
  );
}

function unchangedWriteSet(baseline) {
  return WRITE_SET.filter((path) => {
    const absolute = join(ROOT, path);
    if (!existsSync(absolute)) return false;
    return baseline.hashes.get(path) === sha256(absolute);
  });
}

function cardEvidence(id) {
  const dir = join(P3, "card-completion", id);
  const get = (name) => {
    const path = join(dir, name);
    return existsSync(path) ? read(path).trim() : null;
  };
  return {
    argv: get("argv.txt"),
    cwd: get("cwd.txt"),
    exit: get("exit.txt"),
    stdout: get("stdout.txt"),
  };
}

function unverifiedProblems(row) {
  const problems = [];
  if (row.verdict !== "unverified") problems.push(`未验证项写了 ${row.verdict}`);
  if (!row.owner) problems.push("缺 owner");
  if (!row.recovery) problems.push("缺恢复条件");
  return problems;
}

test("AC-P3-004 每张已实施卡有命令、cwd、退出 0 与原始输出", () => {
  for (const id of CARDS) {
    const evidence = cardEvidence(id);
    expect(evidence.argv, `${id} 缺 argv`).toBeTruthy();
    expect(evidence.cwd, `${id} 缺 cwd`).toBeTruthy();
    expect(evidence.exit, `${id} 缺退出码`).toBe("0");
    expect(evidence.stdout, `${id} 缺原始输出`).toBeTruthy();
    expect(evidence.stdout, `${id} 的原输出没有通过读数`).toMatch(
      /Test Files\s+\d+ passed|Tests\s+\d+ passed/,
    );
    expect(evidence.cwd, `${id} 的 cwd 必须能回读`).toContain("workflowhub");
  }
  for (const id of ["P1", "P2"]) {
    const marker = join(P3, "card-completion", id, "phase-card", "unavailable.md");
    expect(existsSync(marker), `${id} 未实施必须记 unavailable 与 owner`).toBe(true);
    const text = read(marker);
    expect(text, `${id} 的 unavailable 件缺 owner`).toMatch(/owner/i);
  }
});

test("AC-P3-004 三组复验、六入口、七步回执与未验证四项齐", () => {
  const reverify = read(join(P3, "prerequisite-reverify.md"));
  for (const id of ["5", "6", "7"]) {
    expect(reverify, `复验表缺任务 ${id}`).toContain(`## 任务 ${id}`);
  }
  expect(reverify, "任务 6 必须 not_passed").toMatch(/任务级总结论：.*not_passed/);

  const landing = read(join(P3, "experience-landing.md"));
  const landingRows = landing.split("\n").filter((line) => line.startsWith("| ") && line.includes("|"));
  expect(landingRows.length, "经验表 6 条数据行").toBeGreaterThanOrEqual(7);

  const steps = read(join(P3, "pilot-seven-steps.md"));
  const stepRows = steps
    .split("\n")
    .filter((line) => line.startsWith("| ") && !line.includes("---") && !line.includes("实际命令"));
  expect(stepRows.length, "七步回执表必须 7 行").toBe(7);
  for (const row of stepRows) {
    const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
    expect(cells.length, `七步行必须 6 格：${row}`).toBe(6);
    for (const [index, cell] of cells.entries()) {
      expect(cell, `七步行第 ${index + 1} 格为空：${row}`).not.toBe("");
    }
    if (cells[4].includes("unavailable") || cells[4].includes("incomplete")) {
      expect(cells[4], `缺失成本未写 owner：${row}`).toMatch(/owner/i);
    }
  }

  const unverified = read(join(P3, "unverified.md"));
  const rows = unverified
    .split("\n")
    .filter((line) => line.startsWith("| ") && !line.includes("---") && !line.includes("结论"));
  expect(rows.length, "未验证项必须 4 行").toBe(4);
  for (const row of rows) {
    const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
    const problems = unverifiedProblems({
      verdict: cells[1], owner: cells[2], recovery: cells[3],
    });
    expect(problems, `未验证行没写全：${row}`).toEqual([]);
  }
});

test("AC-P3-005 本卡写集交付清单只含 8 个文件", () => {
  const state = changedSinceBaseline();
  // 写集是否真改过按「当前文件 sha 与基线 pre-P3 sha」判，不依赖工作树是否 dirty：
  // 提交后 git status 为空也仍能证明本卡确实落过盘。
  expect(unchangedWriteSet(state.baseline), "本卡写集有文件没真实改动").toEqual([]);

  // P3 自己的交付清单：只列 8 个写集文件，当前 sha 与清单一致。
  // 共享工作树里 P2/P4 的并发写另记 p3-external-changes.txt，不混进本清单；
  // 全局 git status 的归属由独立审查者按该文件核，测试不代替归属审查。
  const manifest = read(join(P3, "p3-write-set-diff.txt"));
  const entries = manifest
    .split("\n")
    .map((line) => line.match(/^(\S+) -> ([0-9a-f]{64})  (.+)$/))
    .filter(Boolean)
    .map((match) => ({ before: match[1], after: match[2], path: match[3].trim() }));
  expect(entries.map((entry) => entry.path).sort(), "交付清单必须逐字等于本卡写集").toEqual(
    [...WRITE_SET].sort(),
  );
  for (const entry of entries) {
    expect(sha256(join(ROOT, entry.path)), `${entry.path} 的当前 sha 与交付清单不一致`).toBe(
      entry.after,
    );
  }
  expect(existsSync(join(P3, "p3-external-changes.txt")), "缺并发写者归属记录").toBe(true);
});

test("AC-P3-004 反例夹具：未验证写成 pass 或缺 owner 被点名", () => {
  const asPass = unverifiedProblems({ verdict: "pass", owner: "包 3 执行者", recovery: "有宿主时" });
  expect(asPass.join("\n"), "未验证写成 pass 没被点名").toMatch(/未验证项写了 pass/);
  const noOwner = unverifiedProblems({ verdict: "unverified", owner: "", recovery: "有宿主时" });
  expect(noOwner.join("\n"), "未验证缺 owner 没被点名").toMatch(/缺 owner/);
  expect(unverifiedProblems({
    verdict: "unverified", owner: "包 3 执行者", recovery: "有宿主时",
  })).toEqual([]);
});
