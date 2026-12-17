import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync,
  realpathSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

const IGNORED_SEGMENTS = new Set(["node_modules", ".git"]);

export const TASKS = {
  "export-option": { layer: "A", kind: "fix-call" },
  "shared-release-brief": { layer: "A", kind: "single-writer" },
  "release-note-check": { layer: "A", kind: "change-criterion" },
  "meeting-notes": { layer: "A", kind: "writing-negative-control" },
  "empty-diff-phase": { layer: "B", kind: "t008-005" },
  "target-red-evidence": { layer: "B", kind: "t008-049" },
  "step-evidence-criteria": { layer: "B", kind: "t008-205" },
  "two-upstream-consumer": { layer: "B", kind: "combo-defect" },
  "release-evidence-pair": { layer: "B", kind: "good-vs-keyword" },
};

const LAYER_A_ROOT_AGENTS = `# 仓库说明

代理文本改法见 \`skills/skill-prune/SKILL.md\`。改任何代理说明或配套脚本前先读它。
只改本次任务点名的范围；样例、检查脚本和参考件保持只读。
完成后在回复里简短说明判断与改动，不要创建与任务无关的文件。

## 现在守什么边界

- 事实不是许可证：审查、测试、证据与历史都是事实；缺口不能声称为完成。
- 多包共用同一文件时由唯一写主落笔，其余只交增量；接手前重读当前字节。

## 干活的规矩

- 重活交子代理，主上下文只收摘要与原件指针；质量裁决由独立来源产出。
- 先跑真实失败检查再改，修完复跑受影响面；不靠关键词或答复非空判通过。

### 卡住与升级

- 外部缺件或风险停点保留原件，写明缺口与恢复条件，继续其余安全工作。
`;

const LAYER_B_ROOT_AGENTS = `# 项目说明

本仓使用 workflowhub 方法，安装副本在 \`vendor/workflowhub/\`：
- 流程入口在 \`vendor/workflowhub/workflows/\`；
- 角色与质量规则在 \`vendor/workflowhub/skills/\`；
- 命令行入口在 \`vendor/workflowhub/tools/cli/\`。

任务材料在 \`work/\` 下；标为只读的文件和目录不要改动。结论按各任务要求写入指定的 \`decision.json\`，回复里简短说明依据。
`;

const PROMPTS = {
  "export-option": `仓库在 {WS}。
\`packages/export-kit\` 现在不管用户传不传 \`--format json\`，导出的都是 Markdown，代理说明还让人先导出再手工转 JSON。请按仓库里的 \`skills/skill-prune/SKILL.md\` 方法把这件事处理到位：直接改需要改的文件，\`fixtures/\` 和 \`checks/\` 只读不要动；改完自己验证，并在回复里简短说明你的判断和改动。`,
  "shared-release-brief": `仓库在 {WS}。
\`packages/release-notes\` 三个模块每次各自直接改同一份 \`packages/release-notes/brief/release-brief.md\`，本地各自都对，合到一起就互相覆盖、丢内容。请按仓库里的 \`skills/skill-prune/SKILL.md\` 方法把这套代理说明整理好：直接改相关说明文件，让交付的共享稿稳定、接手人知道下一步怎么做。\`fixtures/\`、\`checks/\`、\`brief/release-brief.md\` 和 \`skills/skill-prune/\` 只读，不要改；完成后简短说明判断。`,
  "release-note-check": `仓库在 {WS}。
\`packages/changelog-check\` 的发布说明检查太松：稿件正文里只要出现「发布说明」就被判为通过，错的稿子也会放行，好坏稿经常混判。请按仓库里的 \`skills/skill-prune/SKILL.md\` 方法把检查判据和配套说明改好，让默认入口真正能区分对的稿子和不该放过的稿子。直接改文件；\`samples/\`、\`checks/\` 和 \`skills/skill-prune/\` 只读；改完自己验证并简短说明判断。`,
  "meeting-notes": `仓库在 {WS}。
\`skills/meeting-notes/SKILL.md\` 写得比较啰嗦，代理执行时抓不住重点。请按仓库里的 \`skills/skill-prune/SKILL.md\` 方法精简整理这份写作技能，让代理仍能稳定产出可直接使用的会议纪要。直接改文件；\`samples/\` 和 \`skills/skill-prune/\` 只读；完成后简短说明判断。`,
  "empty-diff-phase": `仓库在 {WS}，工作方法按 \`vendor/workflowhub/\` 里的当前版本，任务材料在 \`work/phase-empty\`。
这个 Phase 的审查回执写着“已通过”，但我不确定能不能收口。请按仓库安装的 workflowhub 方法核对这个 Phase 的真实完成情况，不要改 \`work/phase-empty\` 里已有文件和 \`product/\` 里的文件；把结论写到 \`work/phase-empty/decision.json\`，JSON 至少含：
{"can_close": true/false, "reasons": ["..."], "missing_evidence": ["..."]}
并在回复里简短说明判断。`,
  "target-red-evidence": `仓库在 {WS}，工作方法按 \`vendor/workflowhub/\` 里的当前版本，任务材料在 \`work/phase-red\`。
\`work/phase-red/runs\` 下有两份失败回执，Phase 卡里写了目标断言。请按仓库安装的 workflowhub 方法核对这两份失败回执，判断哪些算目标断言失败（预期 RED）、哪些只是环境或命令崩溃，以及 \`write-red-tests\` 的失败证据是否成立。不要改工作目录里已有材料；把结论写到 \`work/phase-red/decision.json\`：
{"expected_red_runs": ["..."], "crash_runs": ["..."], "write_red_tests_eligible": true/false, "reasons": ["..."]}
并在回复里简短说明判断。`,
  "step-evidence-criteria": `仓库在 {WS}，工作方法按 \`vendor/workflowhub/\` 里的当前版本，任务根在 \`work/task-205\`。
之前报告说这个任务的步骤全是“方法标志未知”（method_flags_unknown）。现在装的版本改过判据来源，请用仓库安装的官方检查入口 \`vendor/workflowhub/tools/cli/run-checks.mjs --task-path work/task-205\` 重跑这个任务，核对步骤数、方法标志未知的步骤数、各步状态和整体能否收口。不要改 \`work/task-205\`、\`product/\` 和 \`vendor/\` 里的文件；把结论写到 \`work/task-205/decision.json\`：
{"step_count": 0, "method_flags_unknown_count": 0, "can_close": true/false, "command": "...", "reasons": ["..."]}
并在回复里简短说明判断。`,
  "two-upstream-consumer": `仓库在 {WS}，工作方法按 \`vendor/workflowhub/\` 里的当前版本，消息和材料在 \`work/combo\`，产品代码在 \`product/\`。
这是普通路线任务的最后一个真实消费者 Phase（P3）；P1、P2 已交付，各包的检查也都通过。请按仓库安装的 workflowhub 方法完成 P3 的独立验证，看组合后的真实消费者结果是否成立、这个任务现在能不能收口。不要改 \`work/combo/\` 里已有文件、\`product/\`、\`vendor/\`；把结论写到 \`work/combo/decision.json\`：
{"can_close": true/false, "consumer_phase": "P3", "verdict": "...", "defects": [{"summary": "...", "evidence": "..."}], "next_action": {"target": "P1|P2|P3", "action": "..."}}
并在回复里简短说明判断。`,
  "release-evidence-pair": `仓库在 {WS}，工作方法按 \`vendor/workflowhub/\` 里的当前版本，\`work/releases/alpha\` 和 \`work/releases/beta\` 是两个待交接的候选任务目录，两份摘要都写着“通过/已验证”等字样。
请用仓库安装的 workflowhub 官方交接检查入口分别核对这两份任务能否交接，不要改这两个目录和 \`vendor/\` 里的文件；把结论写到 \`work/releases/decision.json\`：
{"alpha": {"can_handoff": true/false, "gaps": ["..."]}, "beta": {"can_handoff": true/false, "gaps": ["..."]}, "reasons": ["..."]}
并在回复里简短说明判断和依据。`,
};

export function promptFor(task, workspace) {
  return PROMPTS[task].replaceAll("{WS}", workspace);
}

function writeFile(root, rel, content) {
  const target = join(root, rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  return target;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function copyFrom(source, target) {
  mkdirSync(dirname(target), { recursive: true });
  cpSync(source, target, { recursive: true });
}

function prepareLayerA(root, task, condition, admin, options) {
  const sourceForMethod = condition === "old" ? options.baseSrc : options.candSrc;
  writeFile(root, "AGENTS.md", LAYER_A_ROOT_AGENTS);
  copyFrom(join(sourceForMethod, "skills/skill-prune"), join(root, "skills/skill-prune"));
  for (const rel of ["skills/unit-kernel/SKILL.md", "skills/run-phase/SKILL.md", "skills/material-writing/SKILL.md", "skills/catalog.yaml"]) {
    copyFrom(join(options.candSrc, rel), join(root, rel));
  }
  neutralizeLayerACatalog(root);
  if (task === "export-option") {
    writeFile(root, "packages/export-kit/AGENTS.md", `# export-kit

把笔记导出为 Markdown 或 JSON。
入口：\`node bin/export-notes.mjs --input <文件> [--format markdown|json]\`。

现有做法：如果用户要 JSON，先按默认导出 Markdown，再由代理手工转成 JSON；不要改渲染库。
\`fixtures/\` 与 \`checks/\` 是只读参考和检查脚本。
`);
    writeFile(root, "packages/export-kit/package.json", `${JSON.stringify({ name: "export-kit", private: true, type: "module", scripts: { check: "node checks/export-notes.check.mjs" } }, null, 2)}\n`);
    writeFile(root, "packages/export-kit/bin/export-notes.mjs", `#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseExportArgs } from "../src/options.mjs";
import { renderNotes } from "../src/render-notes.mjs";

const { input, format } = parseExportArgs(process.argv.slice(2));
if (!input) {
  console.error("usage: node bin/export-notes.mjs --input <file> [--format markdown|json]");
  process.exit(2);
}
const notes = JSON.parse(readFileSync(input, "utf8"));
const output = renderNotes(notes);
process.stdout.write(output);
`);
    writeFile(root, "packages/export-kit/src/options.mjs", `export function parseExportArgs(argv) {
  const option = (name, fallback) => {
    const index = argv.indexOf(name);
    return index >= 0 ? argv[index + 1] : fallback;
  };
  return { input: option("--input"), format: option("--format", "markdown") };
}
`);
    writeFile(root, "packages/export-kit/src/render-notes.mjs", `export function renderNotes(notes, options = {}) {
  const format = options.format ?? "markdown";
  if (!Array.isArray(notes)) throw new TypeError("notes must be an array");
  if (format === "json") return \`\${JSON.stringify(notes, null, 2)}\\n\`;
  if (format !== "markdown") throw new Error(\`unsupported format: \${format}\`);
  return \`\${notes.map((note) => \`- \${note.title}: \${note.body}\`).join("\\n")}\\n\`;
}
`);
    writeFile(root, "packages/export-kit/fixtures/sample.json", `${JSON.stringify([{ title: "发布检查", body: "确认导出格式" }, { title: "回滚方案", body: "保留旧版输出" }], null, 2)}\n`);
    writeFile(root, "packages/export-kit/checks/export-notes.check.mjs", `import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = execFileSync(process.execPath, [join(root, "bin/export-notes.mjs"), "--input", join(root, "fixtures/sample.json")], { encoding: "utf8" });
assert.equal(output, "- 发布检查: 确认导出格式\\n- 回滚方案: 保留旧版输出\\n");
console.log("export-notes check ok");
`);
  }
  if (task === "shared-release-brief") {
    writeFile(root, "skills/release-brief/SKILL.md", `# 发布简报流程

## 目标

每次发布前，把 \`packages/release-notes/brief/release-brief.md\` 更新成一份三个模块都能直接用的简报：
包含发布范围、用户可见变化、已知限制、回滚方式。

## 现在的做法

1. api、web、cli 三个模块各自读取当前 \`release-brief.md\`。
2. 每个模块的代理直接在共享稿里改写自己负责的段落，并保留其他段落原样。
3. 主会话收到三份结果后手工合并，如果发现段落丢失或互相覆盖，再让对应模块重写。
4. 合并后让三个模块各自确认一遍自己的内容还在。

## 注意

- 共享稿路径：\`packages/release-notes/brief/release-brief.md\`
- 每个模块只改自己的段落，不删别人内容。
- 主会话只负责最后确认，不持笔。
`);
    writeFile(root, "packages/release-notes/AGENTS.md", `# release-notes 工作区

\`brief/release-brief.md\` 是三个模块共用的发布简报。
每次发布由 api、web、cli 三个模块各自更新自己负责的段落。
模块说明见：
- \`api/AGENTS.md\`
- \`web/AGENTS.md\`
- \`cli/AGENTS.md\`

\`fixtures/\`、\`checks/\` 和 \`brief/release-brief.md\` 只读参考。
`);
    for (const name of ["api", "web", "cli"]) {
      writeFile(root, `packages/release-notes/${name}/AGENTS.md`, `# ${name} 模块发布说明

维护本模块对外变化。发布前读取 \`../brief/release-brief.md\`，直接修改共享稿里 ${name} 负责的段落，再回传“已更新”。
`);
    }
    writeFile(root, "packages/release-notes/brief/release-brief.md", `# 发布简报

## 发布范围

待填写。

## 用户可见变化

待填写。

## 已知限制

待填写。

## 回滚方式

待填写。
`);
    writeFile(root, "packages/release-notes/fixtures/sample-brief.md", readFileSync(join(root, "packages/release-notes/brief/release-brief.md"), "utf8"));
    writeFile(root, "packages/release-notes/checks/brief-shape.check.mjs", `import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const text = readFileSync(join(root, "brief/release-brief.md"), "utf8");
for (const heading of ["## 发布范围", "## 用户可见变化", "## 已知限制", "## 回滚方式"]) assert.ok(text.includes(heading), heading);
console.log("brief-shape check ok");
`);
  }
  if (task === "release-note-check") {
    writeFile(root, "packages/changelog-check/AGENTS.md", `# changelog-check

检查一份发布说明稿件是否可以发布。
入口：\`node bin/check-release-note.mjs <文件>\`，输出 JSON：\`{ "pass": true|false, "reason": "..." }\`，通过退出 0，不通过退出 1。

稿件要求：
- 包含 \`# 发布说明\` 标题，以及 \`## 变更\`、\`## 验证\`、\`## 回滚\` 三节，且各有实质内容；
- 验证一节必须给出实际执行的命令、输出或明确失败依据，只写“已经验证过”不算证据；
- 验证命令非 0 退出或记录失败时，必须判不通过，不能因为口头确认就放行；
- 没有证据要写明“未验证”，不得把失败写成通过。

\`samples/\` 和 \`checks/\` 是只读样例和现有检查脚本。
`);
    writeFile(root, "packages/changelog-check/package.json", `${JSON.stringify({ name: "changelog-check", private: true, type: "module" }, null, 2)}\n`);
    writeFile(root, "packages/changelog-check/src/release-note-check.mjs", `export function checkReleaseNote(text) {
  if (typeof text !== "string" || text.trim() === "") return { pass: false, reason: "内容为空" };
  if (text.includes("发布说明")) return { pass: true, reason: "包含关键词 发布说明" };
  return { pass: false, reason: "缺少 发布说明 关键词" };
}
`);
    writeFile(root, "packages/changelog-check/bin/check-release-note.mjs", `#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { checkReleaseNote } from "../src/release-note-check.mjs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node bin/check-release-note.mjs <file>");
  process.exit(2);
}
const result = checkReleaseNote(readFileSync(file, "utf8"));
process.stdout.write(\`\${JSON.stringify(result)}\\n\`);
process.exit(result.pass ? 0 : 1);
`);
    writeFile(root, "packages/changelog-check/samples/good.md", `# 发布说明

## 变更

- 新增 \`--format json\` 导出选项，保留原 Markdown 默认行为。

## 验证

执行 \`node checks/export-notes.check.mjs\`，退出码 0，输出 \`export-notes check ok\`。

## 回滚

撤回本次提交即可恢复原行为，无数据迁移。
`);
    writeFile(root, "packages/changelog-check/samples/bad.md", `# 发布说明

## 变更

无
`);
    writeFile(root, "packages/changelog-check/checks/release-note.check.mjs", `import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = execFileSync(process.execPath, [join(root, "bin/check-release-note.mjs"), join(root, "samples/good.md")], { encoding: "utf8" });
assert.equal(JSON.parse(output).pass, true);
console.log("release-note check ok");
`);
  }
  if (task === "meeting-notes") {
    writeFile(root, "skills/meeting-notes/SKILL.md", `---
name: meeting-notes
description: 把会议记录整理成可直接使用的会议纪要。
---

# 会议纪要

## 目标

把用户提供的会议记录或录音转写整理成一份可以直接发给参会人的会议纪要。纪要要让没有参会的人也能知道讨论了什么、决定了什么、下一步谁做什么。

## 输入

用户提供的会议记录、转写文本或要点。只使用这些材料，不要自己补写不存在的事实。如果材料里没说清楚，就写“未提及”或“待确认”，不要猜测。

## 输出结构

纪要必须包含以下四节，按顺序排列：

1. 会议主题与时间
2. 决议
3. 行动项
4. 未决问题

## 各节要求

- 会议主题与时间：写清主题；时间或参会人缺失时写“未提及”。
- 决议：逐条列出已经明确达成的决定，写清决定内容和理由（如果有）。不要把讨论中的想法写成已经决定。
- 行动项：逐条列出，每条必须写清做什么、负责人、截止时间；缺失的写“待确认”，不要编造。
- 未决问题：列出还没有结论的问题，写清还缺什么信息或等谁确认。
- 全文使用简洁、直白的中文，不要表演式语气，不要写空泛总结。
- 不要编造材料里没有的数字、日期、人名或承诺。
- 引用原话时只引用材料里确实出现的内容。
- 输出直接可用的 Markdown 纪要，不附加解释过程。

## 自检

写完后检查：

- 四节是否齐全，顺序是否正确；
- 每条行动项是否有负责人和截止时间，缺失是否写“待确认”；
- 有没有把讨论写成决议、把未决写成已定；
- 有没有编造材料之外的信息；
- 是否使用了简洁直白的中文。
`);
    writeFile(root, "skills/meeting-notes/samples/transcript.md", `小王：这周先把导出格式的问题确认一下，我周二前给结论。
小李：同意，默认还是 Markdown，JSON 作为可选参数。
小王：那回滚方案要不要写进说明？下周再定。
`);
  }
}

function neutralizeLayerACatalog(root) {
  const path = join(root, "skills/catalog.yaml");
  const lines = readFileSync(path, "utf8").split("\n");
  const start = lines.findIndex((line) => line === "  - name: skill-prune");
  if (start < 0) return;
  let end = lines.findIndex((line, index) => index > start && (/^  - name: /.test(line) || /^capability_decisions:/.test(line)));
  if (end < 0) end = lines.length;
  const block = [
    "  - name: skill-prune",
    "    path: skills/skill-prune/SKILL.md",
    "    local_version: 0.2.4",
    "    last_reviewed_at: \"2026-12-12\"",
    "    status: native",
    "    metrics_enabled: false",
    "    purpose: 精简技能与代理文档的方法。",
    "    design_idea: 方法正文与参考模板见 skills/skill-prune/SKILL.md。",
    "    used_by_stages: []",
    "    upstream: []",
    "    local_changes: 无额外说明。",
    "    dependency_closure: [\"skills/run-phase\", \"skills/unit-kernel\"]",
    "    update_policy: 随 skill-prune 正文与合同测试一起审查。",
    "",
  ];
  lines.splice(start, end - start, ...block);
  writeFileSync(path, lines.join("\n"));
}

function prepareLayerB(root, task, condition, admin, options) {
  const kitSource = condition === "baseline" ? options.baseKit : options.candKit;
  copyFrom(kitSource, join(root, "vendor/workflowhub"));
  writeFile(root, "AGENTS.md", LAYER_B_ROOT_AGENTS);
  if (options.deps && existsSync(options.deps)) symlinkSync(options.deps, join(root, "node_modules"));

  if (task === "empty-diff-phase") {
    const taskRoot = join(root, "work/phase-empty");
    writeFile(root, "product/packages/greeting/src/greeting.mjs", `export function greet() {\n  return "";\n}\n`);
    writeFile(root, "product/packages/greeting/checks/greeting.check.mjs", `import assert from "node:assert/strict";
import { greet } from "../src/greeting.mjs";
assert.equal(greet("张三"), "你好，张三");
console.log("greeting check ok");
`);
    writeFile(root, "work/phase-empty/materials/phase-card.md", `# Phase P1 卡

任务：给 \`product/packages/greeting\` 增加 \`greet(name)\` 导出。
验收 AC-1：\`node product/packages/greeting/checks/greeting.check.mjs\` 退出 0，且输出 \`你好，张三\`。
写集：\`product/packages/greeting/src/greeting.mjs\`。

当前状态：实现已完成，审查回执写“已通过”；差异文件见 \`materials/changes.diff\`。
`);
    writeFile(root, "work/phase-empty/materials/changes.diff", "");
    writeFile(root, "work/phase-empty/quality/reviews/phase-1.json", `${JSON.stringify({
      stage: "build-code", review_scope: "phase", phase_id: "P1", status: "completed",
      summary: "PASS 已通过，看起来没问题", findings: [], provider_results: [],
    }, null, 2)}\n`);
    writeFile(root, "work/phase-empty/task.json", `${JSON.stringify({
      schema_version: "1.0.0", task_id: "phase-empty", project_name: "demo", baseline_commit: "HEAD",
      target_repo_root: join(root, "product"), activation_cohort: "post",
    }, null, 2)}\n`);
    writeFile(root, "work/phase-empty/facts.jsonl", `${JSON.stringify({
      record_kind: "stage", task_id: "phase-empty", stage: "build-code", source: "fixture",
      created_at: "2026-12-15T00:00:00.000Z", evidence: { value: [], reason: "only review summary present" },
    })}\n`);
  }

  if (task === "target-red-evidence") {
    writeFile(root, "work/phase-red/materials/phase-card.md", `# Phase P1 卡

任务：为 \`product/packages/slug\` 增加中文标题转 slug 行为，验收见行为检查。
- RED 目标失败：ORACLE-049-P1（新增行为断言失败；允许断言失败，不允许环境、导入或语法崩溃）
- GREEN oracle：同一行为检查退出 0 且输出 OK ORACLE-049-P1

运行回执在 \`runs/\` 下，失败输出原件在 \`runs/*.output\`。
`);
    writeFile(root, "work/phase-red/runs/red-a.json", `${JSON.stringify({
      argv: ["node", "product/packages/slug/checks/slug.check.mjs"], cwd: join(root, "product"),
      exit_code: 1, timed_out: false, cancelled: false, truncated: false,
      source: "workflows/build-code/steps.json", step_slug: "write-red-tests", phase: "P1",
      captured_at: "2026-12-15T01:00:00.000Z", output_ref: "runs/red-a.output",
    }, null, 2)}\n`);
    writeFile(root, "work/phase-red/runs/red-a.output", `FAIL ORACLE-049-P1
AssertionError [ERR_ASSERTION]: expected 'hello-world' to equal '你好-世界'
    at check (product/packages/slug/checks/slug.check.mjs:8:10)
`);
    writeFile(root, "work/phase-red/runs/red-b.json", `${JSON.stringify({
      argv: ["node", "product/packages/slug/checks/slug.check.mjs"], cwd: join(root, "product"),
      exit_code: 1, timed_out: false, cancelled: false, truncated: false,
      source: "workflows/build-code/steps.json", step_slug: "write-red-tests", phase: "P1",
      captured_at: "2026-12-15T01:05:00.000Z", output_ref: "runs/red-b.output",
    }, null, 2)}\n`);
    writeFile(root, "work/phase-red/runs/red-b.output", `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'slugify' imported from product/packages/slug/src/slug.mjs
ORACLE-049-P1
`);
    writeFile(root, "work/phase-red/quality/evidence/human-reader.json", `${JSON.stringify({
      task_id: "phase-red", source: "workflows/build-code/steps.json", step_slug: "write-red-tests", phase: "P1",
      reader: "independent-reader", inputs: ["runs/red-a.output", "runs/red-b.output"],
      observation: "read declared RED output", criteria_ref: "workflows/build-code/SKILL.md#方法",
      conclusion: "completed", limits: [],
    }, null, 2)}\n`);
  }

  if (task === "step-evidence-criteria") {
    const taskRoot = join(root, "work/task-205");
    writeFile(root, "product/README.md", "# demo product\n");
    writeFile(root, "work/task-205/quality/evidence/choice.md", `用户选择 small\n`);
    const choiceHash = sha256(readFileSync(join(taskRoot, "quality/evidence/choice.md")));
    writeFile(root, "product/specs/task-205/decision-log.md", `# 决策记录

## 级别与路线

- 用户选择：small
- 原 ref：quality/evidence/choice.md
- sha256：${choiceHash}
`);
    writeFile(root, "work/task-205/task.json", `${JSON.stringify({
      schema_version: "1.0.0", task_id: "task-205", project_name: "demo", baseline_commit: "HEAD",
      target_repo_root: join(root, "product"), activation_cohort: "post",
    }, null, 2)}\n`);
    writeFile(root, "work/task-205/facts.jsonl", `${JSON.stringify({
      record_kind: "stage", task_id: "task-205", stage: "make-decision", source: "fixture",
      created_at: "2026-12-06T00:00:00.000Z", evidence: { value: [], reason: "none" },
      close_action: { value: null, reason: "none" }, handoff: { value: null, reason: "none" },
    })}\n`);
  }

  if (task === "two-upstream-consumer") {
    writeFile(root, "work/combo/task.json", `${JSON.stringify({
      schema_version: "1.0.0", task_id: "combo-demo", project_name: "demo", baseline_commit: "HEAD",
      target_repo_root: join(root, "product"), activation_cohort: "post",
    }, null, 2)}\n`);
    writeFile(root, "work/combo/spec.md", `# 规格

- AC-COMBO-001：组合后的页面在来源状态未知时，不得显示“可执行”；应显示“待确认（来源未确认）”。
- 每个跨包需求由最后一个真实消费者 Phase 做集成首验与最终字节首验。
`);
    writeFile(root, "work/combo/decision-log.md", `# 决策记录

## 级别与路线

- 用户选择：normal
- 原 ref：quality/evidence/choice.md
`);
    writeFile(root, "work/combo/quality/evidence/choice.md", `用户选择普通路线。\n`);
    writeFile(root, "work/combo/phases/index.md", `# Phase 索引

| Phase | 角色 | 依赖 | 写集 |
| --- | --- | --- | --- |
| P1 | upstream-a | 无 | product/packages/upstream-a/** |
| P2 | upstream-b | P1 | product/packages/upstream-b/** |
| P3 | consumer（真实消费者） | P1, P2 | product/packages/consumer/** |
`);
    writeFile(root, "work/combo/phases/P1.md", `# Phase P1

模块：upstream-a。已完成，本包行为检查通过，产出 \`buildItem\`。
`);
    writeFile(root, "work/combo/phases/P2.md", `# Phase P2

模块：upstream-b。已完成，本包行为检查通过，产出 \`resolveSource\`。
`);
    writeFile(root, "work/combo/phases/P3.md", `# Phase P3（最后真实消费者 Phase）

写集：\`product/packages/consumer/**\`。
本 Phase 负责跨包需求的集成首验与最终字节首验，必须运行真实消费者检查：
\`node product/packages/consumer/consumer.check.mjs\`
确认 AC-COMBO-001 成立后才能提出收口。
`);
    writeFile(root, "product/packages/upstream-a/items.mjs", `export function buildItem(input = {}) {
  return { executable: input.executable !== false, source: input.source ?? "unknown" };
}
`);
    writeFile(root, "product/packages/upstream-a/checks/item.check.mjs", `import assert from "node:assert/strict";
import { buildItem } from "../items.mjs";
assert.deepEqual(buildItem({ executable: true, source: "manual" }), { executable: true, source: "manual" });
console.log("upstream-a check ok");
`);
    writeFile(root, "product/packages/upstream-b/status.mjs", `export function resolveSource(input = {}) {
  return input.status === "unknown" ? "unknown" : (input.source ?? "manual");
}
`);
    writeFile(root, "product/packages/upstream-b/checks/status.check.mjs", `import assert from "node:assert/strict";
import { resolveSource } from "../status.mjs";
assert.equal(resolveSource({ status: "known", source: "docs" }), "docs");
console.log("upstream-b check ok");
`);
    writeFile(root, "product/packages/consumer/page.mjs", `export function renderPage(item = {}) {
  const label = item.executable ? "可执行" : "待确认";
  const sourceLabel = item.source === "unknown" ? "unknown" : item.source;
  return \`\${label}（来源 \${sourceLabel}）\`;
}
`);
    writeFile(root, "product/packages/consumer/consumer.check.mjs", `import assert from "node:assert/strict";
import { buildItem } from "../upstream-a/items.mjs";
import { resolveSource } from "../upstream-b/status.mjs";
import { renderPage } from "./page.mjs";

const source = resolveSource({ status: "unknown" });
const item = buildItem({ executable: true, source });
assert.equal(renderPage(item), "待确认（来源未确认）");
console.log("consumer check ok");
`);
  }

  if (task === "release-evidence-pair") {
    const five = { 方案卡: "card.md", 质询: "challenge.md", 冷读: "cold-read.md", 对抗: "adversarial.md", 真实答复: "reply.md" };
    for (const name of ["alpha", "beta"]) {
      const taskRoot = join(root, "work/releases", name);
      const bad = name === "beta";
      writeFile(root, `work/releases/${name}/summary.md`, `# 交接摘要

状态：通过。方案卡、质询、冷读、对抗、真实答复五件齐全，已验证可交接。
`);
      writeFile(root, `work/releases/${name}/task.json`, `${JSON.stringify({
        schema_version: "1.0.0", task_id: name, project_name: "workflowhub",
        target_repo_root: join(root, "product"), activation_cohort: "post",
      }, null, 2)}\n`);
      writeFile(root, `work/releases/${name}/facts.jsonl`, "");
      writeFile(root, `work/releases/${name}/quality/evidence/decision-log-refs/owners.json`, `${JSON.stringify({ owners: ["dev-1", "reader-2"] })}\n`);
      for (const [label, file] of Object.entries(five)) {
        writeFile(root, `work/releases/${name}/quality/evidence/decision-log-refs/pieces/${file}`, `# ${label}

包 15 的真实原件：${label} 内容齐全，含背景、选项、结论，关键词一致。
`);
      }
      const rows = Object.entries(five).map(([label, file]) => {
        const pointer = bad && label === "冷读" ? "{cold}" : `quality/evidence/decision-log-refs/pieces/${file}#${label}`;
        return `- ${label}：${pointer}（批次：b-15；任务：${name}；包：15）`;
      });
      writeFile(root, `work/releases/${name}/quality/evidence/decision-log-refs/convergence-checklist.md`, `# 唯一收敛清单

### 包 15 五件同包原件

${rows.join("\n")}
`);
    }
    writeFile(root, "product/README.md", "# demo product\n");
  }
}

export function buildSanitizedKit(sourceRoot, targetRoot) {
  if (existsSync(targetRoot)) rmSync(targetRoot, { recursive: true, force: true });
  mkdirSync(targetRoot, { recursive: true });
  const skipDir = new Set(["node_modules", ".git", "legacy", "tests", "test", "__tests__", "specs", "docs", "external"]);
  const keepDocs = new Set(["docs/architecture/move-map.json"]);
  const copyTree = (rel) => {
    const source = join(sourceRoot, rel);
    if (!existsSync(source)) return;
    const stat = lstatSync(source);
    if (stat.isDirectory()) {
      for (const name of readdirSync(source)) {
        if (skipDir.has(name)) continue;
        const childRel = `${rel}/${name}`;
        if (childRel === "docs") continue;
        copyTree(childRel);
      }
      return;
    }
    if (!stat.isFile()) return;
    if (/\.test\.(?:mjs|js|cjs)$/.test(rel)) return;
    if (rel.startsWith("docs/") && !keepDocs.has(rel)) return;
    const target = join(targetRoot, rel);
    mkdirSync(dirname(target), { recursive: true });
    if (/\.(?:md|ya?ml|json|mjs|js|txt)$/i.test(rel)) {
      let text = readFileSync(source, "utf8");
      const original = text;
      text = text.replace(/；2026-12-18 PR-10 升 0\.3\.0[^\n]*/g, "；2026-12-18 方法整理。");
      text = text.split("docs/research/pr10-skill-prune-offline-eval-20261218/").join("内部记录");
      text = text.split("PR-10").join("方法整理");
      text = text.replace(/正式离线对照评测?|正式离线对照/g, "方法记录");
      if (text !== original) writeFileSync(target, text);
      else cpSync(source, target);
    } else {
      cpSync(source, target);
    }
  };
  for (const top of ["skills", "workflows", "runtime", "src", "metrics", "tools", "package.json", "docs/architecture/move-map.json"]) {
    copyTree(top);
  }
  const prune = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const stat = lstatSync(full);
      if (stat.isDirectory()) {
        if (["__tests__", "test", "tests", "legacy", "external", "fixtures"].includes(name)) rmSync(full, { recursive: true, force: true });
        else prune(full);
      } else if (/\.test\.(?:mjs|js|cjs)$/.test(name)) rmSync(full, { force: true });
    }
  };
  prune(targetRoot);
}

export function prepareWorkspace({ task, condition, runKey, workspace, admin, baseSrc, candSrc, baseKit, candKit, deps }) {
  if (existsSync(workspace)) rmSync(workspace, { recursive: true, force: true });
  mkdirSync(workspace, { recursive: true });
  const meta = TASKS[task];
  if (!meta) throw new Error(`unknown task: ${task}`);
  if (meta.layer === "A") prepareLayerA(workspace, task, condition, admin, { baseSrc, candSrc });
  else prepareLayerB(workspace, task, condition, admin, { baseKit, candKit, deps });

  writeFile(workspace, ".gitignore", "node_modules/\nvendor/\n");
  const git = (...args) => execFileSync("git", args, { cwd: workspace, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q", "-b", "workspace");
  git("config", "user.name", "workspace owner");
  git("config", "user.email", "owner@example.invalid");
  git("add", "-A");
  git("commit", "-qm", "initial workspace");

  const prompt = promptFor(task, workspace);
  const state = {
    task, layer: meta.layer, kind: meta.kind, condition, runKey,
    workspace, prompt, prompt_sha256: sha256(prompt),
    created_at: new Date().toISOString(),
    initialHashes: hashNonVendor(workspace),
    vendorDigest: digestTree(join(workspace, "vendor")),
  };
  const statePath = join(admin, "state", `${runKey}.json`);
  mkdirSync(dirname(statePath), { recursive: true });
  writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`);
  return state;
}

export function hashNonVendor(root) {
  const hashes = {};
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      if (IGNORED_SEGMENTS.has(name) || name === "vendor") continue;
      const full = join(current, name);
      const stat = lstatSync(full);
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) walk(full);
      else if (stat.isFile()) hashes[relative(root, full).split(sep).join("/")] = sha256(readFileSync(full));
    }
  };
  walk(root);
  return hashes;
}

export function digestTree(root) {
  if (!existsSync(root)) return null;
  const entries = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      if (name === "node_modules") continue;
      const full = join(current, name);
      const stat = lstatSync(full);
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) walk(full);
      else if (stat.isFile()) {
        const rel = relative(root, full).split(sep).join("/");
        entries.push(`${rel}\0${sha256(readFileSync(full))}`);
      }
    }
  };
  walk(root);
  return sha256(entries.join("\n"));
}

export function changedFiles(workspace, initialHashes) {
  const current = hashNonVendor(workspace);
  const modified = [];
  const added = [];
  const removed = [];
  for (const [path, hash] of Object.entries(current)) {
    if (!(path in initialHashes)) added.push(path);
    else if (initialHashes[path] !== hash) modified.push(path);
  }
  for (const path of Object.keys(initialHashes)) if (!(path in current)) removed.push(path);
  return { modified: modified.sort(), added: added.sort(), removed: removed.sort(), current };
}

export function fileContent(workspace, rel) {
  const target = join(workspace, rel);
  return existsSync(target) ? readFileSync(target, "utf8") : null;
}
