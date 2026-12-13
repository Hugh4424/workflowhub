// 授权/确认两道门的「真实调用者」接线契约（R10 / P-002）。
//
// 这份测试只回答一个问题：`docs/architecture/move-map.json` 里 `git-authorize` 与
// `human-confirm` 两行登记的消费者，是不是**真在自身字节里 import 或 spawn 这个模块**
// 的生产文件，而不是「只在测试里读源码」或「路径存在但不接线」。
//
// 判据只有一条，且对真实条目与两个合成坏条目用同一个函数：
//  1. `module_consumers` 里必须至少有一个非 `tests/` 的路径；
//  2. 每个生产消费者路径必须在磁盘上存在；
//  3. 每个生产消费者文件必须在自身字节里出现从它所在目录到模块的解析路径，
//     并且那一行是 import/export-from、`new URL(...)` 或子进程 argv 形状。
//
// 观察面全部来自仓库真实字节（move-map、三份生产文件、package.json），不 import
// 任何内部函数、不写仓、不读真实任务库。红线：把两行登记的消费者改回「只有测试」
// 或改成一个不 import 的路径，本文件必须红。
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."));
const MOVE_MAP = join(ROOT, "docs", "architecture", "move-map.json");
const GIT_AUTHORIZE = "runtime/interface/git-authorize.mjs";
const HUMAN_CONFIRM = "runtime/interface/human-confirm.mjs";
// 接线测试自己也是唯一一处「接线被谁跑」的声明面。
const CHECK_COMMAND = "npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs";

const posix = value => value.split(sep).join("/");
const read = ref => readFileSync(join(ROOT, ref), "utf8");
const entries = () => {
  const map = JSON.parse(readFileSync(MOVE_MAP, "utf8"));
  if (!Array.isArray(map.entries)) throw new Error("move-map.json 没有 entries 数组");
  return map.entries;
};
const entryFor = source => entries().filter(entry => entry.source === source);

// 从消费者所在目录解析到模块的相对路径：import specifier 与 `new URL(...)` 都用它。
function resolvedSpecifier(consumerRef, moduleRef) {
  return posix(relative(dirname(join(ROOT, consumerRef)), join(ROOT, moduleRef)));
}

// 真实接线的唯一判据：消费者文件字节里有这行引用，且那行是接线形状而不是注释。
function referenceLine(consumerRef, moduleRef) {
  if (!existsSync(join(ROOT, consumerRef))) return { state: "missing" };
  const specifier = resolvedSpecifier(consumerRef, moduleRef);
  const quoted = [`"${specifier}"`, `'${specifier}'`, `\`${specifier}\``];
  const hit = read(consumerRef).split("\n").find(line => quoted.some(token => line.includes(token)) && WIRING_SHAPE.test(line));
  return hit === undefined ? { state: "unwired", specifier } : { state: "wired", specifier, line: hit.trim() };
}
// import / export-from / new URL / 子进程把模块路径当 argv 送出，都算接线。
const WIRING_SHAPE = /(?:^|\s)(?:import|export)\b|new URL\(|execFileSync\(|spawnSync\(|spawn\(|fileURLToPath\(/;

// 对「一行登记」判真假。真实两行与两个合成坏条目都走这一个函数，不许两套判据。
function judgeRegistration(entry, moduleRef) {
  const consumers = Array.isArray(entry.module_consumers) ? entry.module_consumers : [];
  const production = consumers.filter(ref => typeof ref === "string" && ref && !ref.startsWith("tests/"));
  const problems = [];
  if (!production.length) problems.push("module_consumers 里没有生产消费者；只在测试里读源码不算调用者");
  for (const ref of production) {
    if (isAbsolute(ref)) problems.push(`${ref}: 登记必须是仓内相对路径`);
    const observed = referenceLine(ref, moduleRef);
    if (observed.state === "missing") problems.push(`${ref}: 路径不存在，读者按登记打不开真实入口`);
    if (observed.state === "unwired") problems.push(`${ref}: 文件里没有从它到 ${observed.specifier} 的 import/export/spawn，登记与字节不符`);
  }
  const wired = production.map(ref => ({ ref, ...referenceLine(ref, moduleRef) })).filter(row => row.state === "wired");
  return { ok: problems.length === 0, problems, production, wired };
}

function registeredEntry(source) {
  const found = entryFor(source);
  expect(found, `move-map.json 必须有一行登记 ${source}`).toHaveLength(1);
  return found[0];
}

describe("授权与确认两道门的消费者登记点名真实调用者", () => {
  it("git-authorize 登记点名直接 importer 与 CLI 消费者，且两者真的接线", () => {
    const entry = registeredEntry(GIT_AUTHORIZE);
    const observed = judgeRegistration(entry, GIT_AUTHORIZE);
    expect(observed.problems, JSON.stringify(observed.problems, null, 2)).toEqual([]);
    expect(entry.module_consumers).toContain("runtime/task/task-handle.mjs");
    expect(entry.module_consumers).toContain("core/task-close.mjs");
    expect(entry.consumer).toContain("runtime/task/task-handle.mjs");
    expect(entry.consumer).toContain("core/task-close.mjs");
    // 下一位读者要能从登记直接找到触发点，不是自己猜。
    expect(entry.responsibility).toContain("tools/cli/stage-runtime.mjs");
    expect(entry.responsibility).toContain("core/task-close.mjs");
    expect(entry.responsibility).toContain("runtime/task/task-handle.mjs");
    const wired = Object.fromEntries(observed.wired.map(row => [row.ref, row.line]));
    expect(wired["runtime/task/task-handle.mjs"]).toContain("import");
    expect(wired["core/task-close.mjs"]).toMatch(/new URL\(|fileURLToPath\(/);
  });

  it("human-confirm 登记补上 task-handle 与两条用户面触发点", () => {
    const entry = registeredEntry(HUMAN_CONFIRM);
    const observed = judgeRegistration(entry, HUMAN_CONFIRM);
    expect(observed.problems, JSON.stringify(observed.problems, null, 2)).toEqual([]);
    expect(entry.module_consumers).toContain("runtime/task/task-handle.mjs");
    expect(entry.module_consumers).toContain("tools/cli/stage-runtime.mjs");
    expect(entry.module_consumers).toContain("core/task-close.mjs");
    expect(entry.consumer).toContain("runtime/task/task-handle.mjs");
    expect(entry.responsibility).toContain("tools/cli/stage-runtime.mjs");
    expect(entry.responsibility).toContain("core/task-close.mjs");
    expect(entry.responsibility).toContain("runtime/task/task-handle.mjs");
  });

  it("两道门的五处触发点符号在真实文件里存在", () => {
    const humanConfirm = read(HUMAN_CONFIRM);
    const gitAuthorize = read(GIT_AUTHORIZE);
    const taskHandle = read("runtime/task/task-handle.mjs");
    const stageRuntime = read("tools/cli/stage-runtime.mjs");
    // 五个符号来自本 Phase 的接口清单：recordConfirmation、record、consume、
    // recordGitAuthorization、consumeGitAuthorization。
    expect(humanConfirm).toMatch(/export async function recordConfirmation\b/);
    expect(gitAuthorize).toMatch(/export async function record\b/);
    expect(gitAuthorize).toMatch(/export async function consume\b/);
    expect(taskHandle).toMatch(/recordGitAuthorization\s*\(/);
    expect(taskHandle).toMatch(/consumeGitAuthorization\s*\(/);
    // task-handle 是直接 importer：它把两个模块的符号改名后托进任务句柄。
    expect(taskHandle).toMatch(/import\s*\{[^}]*\brecord as recordGitGrant\b[^}]*\}\s*from\s*"\.\.\/interface\/git-authorize\.mjs"/);
    expect(taskHandle).toMatch(/import\s*\{[^}]*\bconsume as consumeGitGrant\b[^}]*\}\s*from\s*"\.\.\/interface\/git-authorize\.mjs"/);
    expect(taskHandle).toMatch(/import\s*\{[^}]*\brecordConfirmation as recordHumanConfirmation\b[^}]*\}\s*from\s*"\.\.\/interface\/human-confirm\.mjs"/);
    // 用户面触发点：confirm 分支与 authorize-operation 分支都在 stage-runtime。
    expect(stageRuntime).toMatch(/if \(command === "confirm"\)/);
    expect(stageRuntime).toMatch(/if \(command === "authorize-operation"\)/);
  });

  it("合成坏条目「只登记测试」被拒", () => {
    const bad = {
      source: GIT_AUTHORIZE,
      consumer: "当前直接模块消费者：tests/contract/narrow-tool-git-authorize.test.mjs",
      module_consumers: ["tests/contract/narrow-tool-git-authorize.test.mjs"],
    };
    // 这个测试文件确实 import 了模块，所以拒绝必须来自「没有生产消费者」，
    // 不能是因为测试文件没接线。
    expect(referenceLine(bad.module_consumers[0], GIT_AUTHORIZE).state).toBe("wired");
    const observed = judgeRegistration(bad, GIT_AUTHORIZE);
    expect(observed.ok).toBe(false);
    expect(observed.problems.join("\n")).toContain("没有生产消费者");
  });

  it("合成坏条目「路径存在但不 import」被拒", () => {
    const bad = {
      source: GIT_AUTHORIZE,
      consumer: "当前直接模块消费者：runtime/interface/record-lock.mjs",
      module_consumers: ["runtime/interface/record-lock.mjs"],
    };
    expect(existsSync(join(ROOT, bad.module_consumers[0]))).toBe(true);
    expect(referenceLine(bad.module_consumers[0], GIT_AUTHORIZE).state).toBe("unwired");
    const observed = judgeRegistration(bad, GIT_AUTHORIZE);
    expect(observed.ok).toBe(false);
    expect(observed.problems.join("\n")).toContain("import/export/spawn");
  });

  it("npm run check 会执行这份接线测试", () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    const check = pkg.scripts?.check ?? "";
    expect(check).toContain(CHECK_COMMAND);
    expect(existsSync(join(ROOT, "tests/contract/p3-gate-wiring.test.mjs"))).toBe(true);
  });
});
