// P24 — ORACLE-P24-CONSTITUTION：宪法句分键的四条结构断言。
//
// 判据来源：`specs/delivery-quality-routing-cost-20261130/phases/P24-progress-per-stage.md`
// 任务 1 的「GREEN 判定器」一句：宪法句分键、`后写者不覆盖先写者` 在场、
// `不证明完成` 仍在、清单零改动；反例是删掉「不证明完成」，`grep -c` 断言必须变红。
//
// 与 `tests/contract/stage-progress-contract.test.mjs` 的分工：
// 那个文件判的是 facts.jsonl 的**行为**（写入行数、并发覆盖、游标新鲜度），
// 本文件判的是 `CONSTITUTION.md` 正文与 `constitution-checklist.md` 的**字节形态**。
// 两者不重叠：行为对了也不能证明宪法那一句没被改回单键写法。
//
// 写法纪律：
// - 每条用例标题带 `ORACLE-P24-CONSTITUTION`，`grep -r` 可检。
// - **行号不写死**（不写 `:174`）：先用 `grep -n` 找到承载行，再断那一行的内容。
// - 断**结构事实**而非「字符串在场」：用 `grep -c` 数出精确条数再断言等值。
//   有人删掉一处「不证明完成」，计数就从 2 变 1，第三条用例立即变红 ——
//   这就是卡里「删掉必须变红」的承载方式，不需要真去改文件。

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CONSTITUTION = join(root, "CONSTITUTION.md");
const CHECKLIST = join(root, "constitution-checklist.md");

const grep = (args) => {
  const result = spawnSync("grep", args, { encoding: "utf8" });
  if (result.error) throw result.error;
  // grep：0 = 有命中，1 = 无命中，2 及以上 = 真错误（读不到文件等）。
  if (result.status !== 0 && result.status !== 1) {
    throw new Error(`grep ${args.join(" ")} 退出 ${result.status}：${result.stderr.trim()}`);
  }
  return { matched: result.status === 0, stdout: result.stdout };
};

/** `grep -c` 的命中**行数**；0 命中时 grep 退 1，这里换算成 0 而不是抛错。 */
const grepCount = (pattern, file, { extended = false } = {}) => {
  const { stdout } = grep(["-c", extended ? "-E" : "-F", pattern, file]);
  const value = Number.parseInt(stdout.trim(), 10);
  expect(Number.isInteger(value), `grep -c 没给出整数计数：${JSON.stringify(stdout)}`).toBe(true);
  return value;
};

/** `grep -n` 拆成 [{ line, text }]：行号来自实际文件，不是写死的常量。 */
const grepLines = (pattern, file) => {
  const { matched, stdout } = grep(["-n", "-F", pattern, file]);
  if (!matched) return [];
  return stdout
    .replace(/\n$/, "")
    .split("\n")
    .map((raw) => {
      const separator = raw.indexOf(":");
      const line = Number.parseInt(raw.slice(0, separator), 10);
      expect(Number.isInteger(line), `grep -n 行号解析失败：${JSON.stringify(raw)}`).toBe(true);
      return { line, text: raw.slice(separator + 1) };
    });
};

describe("ORACLE-P24-CONSTITUTION 宪法句分键（字节形态）", () => {
  it("ORACLE-P24-CONSTITUTION：宪法句分键 —— grep -n 找到承载行，该行含「分键」（行号不写死）", () => {
    const hits = grepLines("进度位置按阶段分键", CONSTITUTION);

    // 恰有一行承载分键，不是零行（没写）也不是两行（写了两遍。
    expect(hits).toHaveLength(1);
    const [hit] = hits;

    // 行号来自 grep -n，只断「是个真实行号」，不钉死 174。
    expect(hit.line).toBeGreaterThan(0);
    expect(hit.text).toContain("分键");

    // 同一句同时承载后写者那条约束：四条判据落在同一条宪法句上，
    // 有人把它拆成两句（各留一半）时这里变红。
    expect(hit.text).toContain("后写者不覆盖先写者");
    expect(hit.text).toContain("不证明完成");

    // 计数方式的鉴别力：同一条 grep 对不存在的探针串必须给 0，
    // 否则上面「恰为 1」可能只是计数函数恒返回 1。
    expect(grepCount("进度位置按阶段分键但这一串并不存在", CONSTITUTION)).toBe(0);
  });

  it("ORACLE-P24-CONSTITUTION：`后写者不覆盖先写者` 在场 —— grep -c 恰为 1", () => {
    // 精确值 1：删掉该约束 = 0，重复写入 = 2，两种改动都会变红。
    expect(grepCount("后写者不覆盖先写者", CONSTITUTION)).toBe(1);
  });

  it("ORACLE-P24-CONSTITUTION：`不证明完成` 仍在 —— grep -c 恰为 2，删一处即变 1 变红", () => {
    // 卡里的反例载体：删掉任意一处「不证明完成」，计数从 2 变 1，本条即红。
    expect(grepCount("不证明完成", CONSTITUTION)).toBe(2);

    // 2 次命中来自两条不同的行（正文与正例各一处），不是同一行重复两次。
    const lines = grepLines("不证明完成", CONSTITUTION);
    expect(lines).toHaveLength(2);
    expect(new Set(lines.map((entry) => entry.line)).size).toBe(2);
    for (const entry of lines) expect(entry.text).toContain("不证明完成");
  });

  it("ORACLE-P24-CONSTITUTION：清单零改动 —— constitution-checklist.md 没有渗进「分键」这类新增行", () => {
    const checklist = readFileSync(CHECKLIST, "utf8");

    // 宪法那句的三个关键词一个都不许出现在清单里：清单若被顺手加行，
    // 至少会带上其中一个，计数即从 0 变正数，本条变红。
    expect(grepCount("分键", CHECKLIST)).toBe(0);
    expect(grepCount("后写者不覆盖先写者", CHECKLIST)).toBe(0);
    expect(grepCount("phase_progress", CHECKLIST)).toBe(0);

    // 清单条款行数不变（当前 22 条）：新增一条「分键」行会让计数变 23。
    expect(grepCount("^- \\[ \\] \\*\\*", CHECKLIST, { extended: true })).toBe(22);
    // 清单仍是逐条带条款链接的检查表，不是被清空或被改成散文。
    expect(grepCount("\\[条款\\]\\(CONSTITUTION.md#", CHECKLIST, { extended: true })).toBe(22);
    expect(checklist.trim().length).toBeGreaterThan(0);
  });
});
