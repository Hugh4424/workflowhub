// ORACLE-P3-WIRING：授权/确认两道门的「真实调用者」接线契约（R10 / P-002）。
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

// import / export-from / new URL / 子进程把模块路径当 argv 送出，都算接线。
const WIRING_SHAPE = /(?:^|\s)(?:import|export)\b|new URL\(|execFileSync\(|spawnSync\(|spawn\(|fileURLToPath\(/;
const CONSTANT_SHAPE = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*fileURLToPath\(\s*new URL\(/;

// 掩码：注释、模板字符串、普通字符串的内容都不算接线。
// 只保留「模块路径字面量」本身（以 ./ 或 ../ 开头、以 .mjs 结尾的字符串），
// 这样既能认出真实 import specifier，也不会被
//   模板里写一行假 import、或字符串里写一段假 spawn
// 骗成接线。逐字符扫描，保留换行以便按行判定。
const SPECIFIER_LITERAL = /^\.{1,2}\/[A-Za-z0-9._/-]+\.mjs$/;
function maskedSource(source) {
  let out = "", index = 0, state = "code", buffer = "";
  const flushLiteral = () => (state !== "`" && SPECIFIER_LITERAL.test(buffer) ? buffer : "");
  while (index < source.length) {
    const ch = source[index], next = source[index + 1];
    if (state === "code") {
      if (ch === "/" && next === "/") { state = "line"; index += 2; continue; }
      if (ch === "/" && next === "*") { state = "block"; index += 2; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { state = ch; buffer = ""; out += ch; index += 1; continue; }
      out += ch; index += 1; continue;
    }
    if (state === "line") { if (ch === "\n") { state = "code"; out += "\n"; } index += 1; continue; }
    if (state === "block") { if (ch === "*" && next === "/") { state = "code"; index += 2; continue; } if (ch === "\n") out += "\n"; index += 1; continue; }
    if (state === "`" && ch === "\n") { out += "\n"; index += 1; continue; }
    if (ch === "\\") { buffer += next ?? ""; index += 2; continue; }
    if (ch === state) { out += flushLiteral() + ch; state = "code"; index += 1; continue; }
    buffer += ch; index += 1;
  }
  return out;
}

// 只剥注释、保留字符串内容：给「符号是否存在」这类结构断言用
// （`if (command === "confirm")` 的字符串本身是断言对象，不能被掩掉）。
function uncommentedSource(source) {
  let out = "", index = 0, state = "code";
  while (index < source.length) {
    const ch = source[index], next = source[index + 1];
    if (state === "code") {
      if (ch === "/" && next === "/") { state = "line"; index += 2; continue; }
      if (ch === "/" && next === "*") { state = "block"; index += 2; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { state = ch; out += ch; index += 1; continue; }
      out += ch; index += 1; continue;
    }
    if (state === "line") { if (ch === "\n") { state = "code"; out += "\n"; } index += 1; continue; }
    if (state === "block") { if (ch === "*" && next === "/") { state = "code"; index += 2; continue; } if (ch === "\n") out += "\n"; index += 1; continue; }
    if (ch === "\\") { out += ch + (next ?? ""); index += 2; continue; }
    if (ch === state) state = "code";
    out += ch; index += 1;
  }
  return out;
}

// 纯文本判据：消费者字节里有这行**活**引用，且那行是接线形状。
function wiringIn(text, consumerRef, moduleRef) {
  const specifier = resolvedSpecifier(consumerRef, moduleRef);
  const quoted = [`"${specifier}"`, `'${specifier}'`, `\`${specifier}\``];
  const hit = maskedSource(text).split("\n").find(line => quoted.some(token => line.includes(token)) && WIRING_SHAPE.test(line));
  if (hit === undefined) return { state: "unwired", specifier };
  // 只有行首的 import/export 才是模块接线；`new URL(..., import.meta.url)` 不是。
  const kind = /^\s*(?:import|export)\b/.test(hit) ? "module" : "cli-constant";
  return { state: "wired", specifier, kind, line: hit.trim() };
}
// 真实接线的唯一判据：读磁盘上的真实字节。
function referenceLine(consumerRef, moduleRef) {
  if (!existsSync(join(ROOT, consumerRef))) return { state: "missing" };
  return wiringIn(read(consumerRef), consumerRef, moduleRef);
}
// 只把模块路径解析成常量、却没有任何子进程把它送进 argv 的，是「登记了但没接线」。
// 这半条专门挡住「删掉 spawn 仍然绿」的假接线（core/task-close.mjs 的 AUTH 常量就是这种形状）。
function constantName(line) {
  const matched = line.match(CONSTANT_SHAPE);
  return matched ? matched[1] : null;
}
// 常量必须真的被送进一条子进程 argv：先找到持有它的 argv 变量，再要求同一文件里
// 有 `execFileSync(process.execPath, <那个变量>, …)`。只要求「文件里有某个 spawn」
// 会被同文件里别的子进程调用蒙过去（core/task-close.mjs 就另有一处 spawn）。
function constantSpawned(text, name) {
  if (!name) return false;
  const stripped = maskedSource(text);
  const argvLine = stripped.split("\n").find(line => new RegExp(`\\b(?:const|let|var)\\s+[A-Za-z_$][\\w$]*\\s*=\\s*\\[[^\\]]*\\b${name}\\b`).test(line));
  if (!argvLine) return false;
  const argvVar = argvLine.match(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\[/)[1];
  return new RegExp(`(?:execFileSync|spawnSync|spawn)\\(\\s*process\\.execPath\\s*,\\s*${argvVar}\\b`).test(stripped);
}

// 对「一行登记」判真假。真实两行与两个合成坏条目都走这一个函数，不许两套判据。
// `sourceOf` 只为合成反例提供一段受控文本，默认真读磁盘字节。
function judgeRegistration(entry, moduleRef, sourceOf = ref => (existsSync(join(ROOT, ref)) ? read(ref) : null)) {
  const consumers = Array.isArray(entry.module_consumers) ? entry.module_consumers : [];
  const production = consumers.filter(ref => typeof ref === "string" && ref && !ref.startsWith("tests/"));
  const problems = [];
  if (!production.length) problems.push("module_consumers 里没有生产消费者；只在测试里读源码不算调用者");
  const wired = [];
  for (const ref of production) {
    if (isAbsolute(ref)) problems.push(`${ref}: 登记必须是仓内相对路径`);
    // 归一化：登记值要和读者按它打开的路径逐字一致，不写 `./`、`..` 或反斜杠。
    if (posix(ref) !== ref || ref.startsWith("./") || ref.split("/").includes("..")) problems.push(`${ref}: 登记必须是归一化的仓内 POSIX 相对路径（不写 ./、.. 或反斜杠）`);
    if (!resolve(ROOT, ref).startsWith(`${ROOT}${sep}`)) problems.push(`${ref}: 登记路径解析后逃出了仓库根`);
    const text = sourceOf(ref);
    if (text === null) { problems.push(`${ref}: 路径不存在，读者按登记打不开真实入口`); continue; }
    const observed = wiringIn(text, ref, moduleRef);
    if (observed.state === "unwired") problems.push(`${ref}: 文件里没有从它到 ${observed.specifier} 的 import/export/spawn，登记与字节不符`);
    // CLI 消费者：模块路径只被解析成常量还不够，必须真的进子进程 argv。
    if (observed.state === "wired" && observed.kind === "cli-constant" && !constantSpawned(text, constantName(observed.line))) {
      problems.push(`${ref}: 模块路径只被 new URL/fileURLToPath 解析成常量，没有子进程把它送进 argv；删掉 spawn 后这条登记仍会绿`);
    }
    if (observed.state === "wired") wired.push({ ref, ...observed });
  }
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
    // CLI 消费者这半条要能独立证伪：常量必须进 argv，且同文件真有子进程调用。
    const closeSource = read("core/task-close.mjs");
    expect(closeSource).toContain('const AUTH = fileURLToPath(new URL("../runtime/interface/git-authorize.mjs", import.meta.url))');
    expect(closeSource).toContain("const args = [AUTH, action,");
    expect(closeSource).toMatch(/execFileSync\(process\.execPath, args,/);
    expect(constantSpawned(closeSource, "AUTH")).toBe(true);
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
    // 同样剥注释：注释掉的导出/分支不算触发点。
    const humanConfirm = uncommentedSource(read(HUMAN_CONFIRM));
    const gitAuthorize = uncommentedSource(read(GIT_AUTHORIZE));
    const taskHandle = uncommentedSource(read("runtime/task/task-handle.mjs"));
    const stageRuntime = uncommentedSource(read("tools/cli/stage-runtime.mjs"));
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

  it("合成坏条目「./tests 前缀」与「逃出仓库根」被拒", () => {
    const dotted = judgeRegistration({ module_consumers: ["./tests/contract/narrow-tool-git-authorize.test.mjs"] }, GIT_AUTHORIZE);
    expect(dotted.ok).toBe(false);
    expect(dotted.problems.join("\n")).toContain("归一化");
    const escaping = judgeRegistration({ module_consumers: ["../outside/runtime/interface/git-authorize.mjs"] }, GIT_AUTHORIZE);
    expect(escaping.ok).toBe(false);
    expect(escaping.problems.join("\n")).toMatch(/归一化|逃出了仓库根|路径不存在/);
  });

  it("合成坏形状「specifier 形状字符串里嵌完整假行」被判据拒", () => {
    // 掩码只保留「纯模块路径字面量」；一旦字符串里除了路径还塞了别的代码，整段作废。
    const nested = [
      'import { fileURLToPath } from "node:url";',
      'const p23Note = \'./x"; import { record as recordGitGrant, consume as consumeGitGrant } from "../interface/git-authorize.mjs"\';',
    ].join("\n");
    expect(wiringIn(nested, "runtime/task/task-handle.mjs", GIT_AUTHORIZE).state).toBe("unwired");
    const nestedSpawn = [
      'import { fileURLToPath } from "node:url";',
      'const AUTH = fileURLToPath(new URL("../runtime/interface/git-authorize.mjs", import.meta.url));',
      'const args = [AUTH, action, "--operation"];',
      'const p23Note = \'../x"; execFileSync(process.execPath, args, { cwd }); \';',
    ].join("\n");
    expect(constantSpawned(nestedSpawn, "AUTH")).toBe(false);
  });

  it("合成坏形状「模板里的假 import」与「字符串里的假 spawn」被判据拒", () => {
    const fakeImport = [
      'import { fileURLToPath } from "node:url";',
      "const fake = `",
      'import { record as recordGitGrant } from "../interface/git-authorize.mjs";',
      "`;",
    ].join("\n");
    expect(wiringIn(fakeImport, "runtime/task/task-handle.mjs", GIT_AUTHORIZE).state).toBe("unwired");
    const fakeSpawn = [
      'import { fileURLToPath } from "node:url";',
      'const AUTH = fileURLToPath(new URL("../runtime/interface/git-authorize.mjs", import.meta.url));',
      'const args = [AUTH, action, "--operation"];',
      'const snippet = "execFileSync(process.execPath, args, { cwd })";',
    ].join("\n");
    // 常量与 argv 列表是真的，但 spawn 只写在字符串里 —— 不算接线。
    expect(constantSpawned(fakeSpawn, "AUTH")).toBe(false);
    const observed = judgeRegistration({ module_consumers: ["core/task-close.mjs"] }, GIT_AUTHORIZE, () => fakeSpawn);
    expect(observed.ok).toBe(false);
    expect(observed.problems.join("\n")).toContain("没有子进程把它送进 argv");
  });

  it("合成坏形状「import 被注释掉」被判据拒（注释不算接线）", () => {
    const commented = [
      'import { withLock } from "../interface/record-lock.mjs";',
      '// import { record as recordGitGrant, consume as consumeGitGrant } from "../interface/git-authorize.mjs";',
      "/* import { record as recordGitGrant, consume as consumeGitGrant } from \"../interface/git-authorize.mjs\"; */",
    ].join("\n");
    expect(wiringIn(commented, "runtime/task/task-handle.mjs", GIT_AUTHORIZE).state).toBe("unwired");
    const observed = judgeRegistration({ module_consumers: ["runtime/task/task-handle.mjs"] }, GIT_AUTHORIZE, () => commented);
    expect(observed.ok).toBe(false);
    expect(observed.problems.join("\n")).toContain("import/export/spawn");
  });

  it("合成坏形状「常量解析了模块路径但没有 spawn」被判据拒（删掉 spawn 会红）", () => {
    const withoutSpawn = [
      'import { fileURLToPath } from "node:url";',
      'const AUTH = fileURLToPath(new URL("../runtime/interface/git-authorize.mjs", import.meta.url));',
      '// 只解析、不调用：删掉 spawn 之后剩下的就是这一种',
    ].join("\n");
    expect(wiringIn(withoutSpawn, "core/task-close.mjs", GIT_AUTHORIZE)).toMatchObject({ state: "wired", kind: "cli-constant" });
    expect(constantSpawned(withoutSpawn, "AUTH")).toBe(false);
    const observed = judgeRegistration({ module_consumers: ["core/task-close.mjs"] }, GIT_AUTHORIZE, () => withoutSpawn);
    expect(observed.ok).toBe(false);
    expect(observed.problems.join("\n")).toContain("没有子进程把它送进 argv");
    expect(judgeRegistration({ module_consumers: ["core/task-close.mjs"] }, GIT_AUTHORIZE).ok).toBe(true);
  });

  it("scripts.check 的值包含这条接线测试命令（静态接线；整链是否跑到另记 incomplete）", () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    const check = pkg.scripts?.check ?? "";
    expect(check).toContain(CHECK_COMMAND);
    expect(existsSync(join(ROOT, "tests/contract/p3-gate-wiring.test.mjs"))).toBe(true);
  });
});
