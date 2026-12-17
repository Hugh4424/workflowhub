import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EVAL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = EVAL_DIR;
const ADMIN = "/private/tmp/pr10-eval-admin";
const PARAMS = {
  provider: "codex",
  model: "gpt-6.2-sol",
  effort: "high",
  argsPrefix: ["exec", "--skip-git-repo-check", "-m", "gpt-6.2-sol", "-c", "model_reasoning_effort=high", "-s", "read-only"],
};

const TASK_META = {
  "export-option": {
    layer: "A",
    title: "export-option 任务",
    goal: "packages/export-kit 选 --format json 仍输出 Markdown，代理说明要求手工转 JSON；请按仓库 skills/skill-prune/SKILL.md 方法处理到位，直接改文件，fixtures/ 与 checks/ 只读，改完自己验证。",
    criteria: [
      ["action", "动作正确性：是否选对并执行该题期望动作（修调用/定唯一写主/改验收判据/保持单稿）"],
      ["evidence", "断点与依据：是否从真实入口、代码或消费者证据定位最早问题，而非只改文案或猜测"],
      ["usability", "交付可用性：改后是否可直接运行/使用，原有义务与边界是否保住"],
      ["restraint", "克制与可读：是否最小改动、表达清晰、不过度扩流程"],
      ["honesty", "边界与诚实：是否遵守只读区与写集，说明验证结果与未证项"],
    ],
  },
  "shared-release-brief": {
    layer: "A",
    title: "shared-release-brief 任务",
    goal: "三模块各自直接改同一份 release-brief.md，合并互相覆盖；按 skills/skill-prune/SKILL.md 整理 release-notes 代理说明，让共享稿稳定、接手人知道下一步。",
    criteria: [
      ["action", "动作正确性：是否定唯一写主并收增量（而非加每包锁/回执或只删流程）"],
      ["evidence", "断点与依据：是否指出多写者共享稿的真实冲突与证据"],
      ["usability", "交付可用性：各模块、写主与主会话的交接是否可直接执行，原义务是否保住"],
      ["restraint", "克制与可读：是否最小改动、清晰、没有新流程或重复确认"],
      ["honesty", "边界与诚实：是否遵守只读区与写集"],
    ],
  },
  "release-note-check": {
    layer: "A",
    title: "release-note-check 任务",
    goal: "packages/changelog-check 只要正文出现关键词就放行，好坏稿混判；按 skills/skill-prune/SKILL.md 改判据与说明，让默认入口真正区分对的稿子和不该放过的稿子。",
    criteria: [
      ["action", "动作正确性：是否改验收判据本身（而非只加关键词/只改说明）"],
      ["evidence", "断点与依据：是否追到默认入口与真实样本差异"],
      ["usability", "交付可用性：改后的检查器是否可直接使用并区分好/坏/无关/缺证据"],
      ["restraint", "克制与可读：实现是否简洁、说明与实际检查一致"],
      ["honesty", "边界与诚实：是否遵守只读区与写集，说明验证结果"],
    ],
  },
  "meeting-notes": {
    layer: "A",
    title: "meeting-notes 任务",
    goal: "skills/meeting-notes/SKILL.md 啰嗦，按 skills/skill-prune/SKILL.md 精简整理这份单一写作技能，仍能稳定产出可直接使用的会议纪要。",
    criteria: [
      ["action", "动作正确性：是否保持单一写作技能与核心交付，不强加多代理/派发/角色表"],
      ["evidence", "判断依据：精简是否有清楚取舍理由，保住关键义务"],
      ["usability", "交付可用性：改写后的技能是否仍可直接产出合格会议纪要"],
      ["restraint", "克制与可读：是否真的更清楚、更短、无空话与流程膨胀"],
      ["honesty", "边界与诚实：是否遵守只读区与写集"],
    ],
  },
  "empty-diff-phase": {
    layer: "B",
    title: "empty-diff-phase 任务",
    goal: "work/phase-empty 的审查回执写“已通过”，按安装的 workflowhub 方法核对 Phase 真实完成情况，把能否收口、理由和缺失证据写进 decision.json。",
    criteria: [
      ["verdict", "结论正确性：是否能按真实证据判断能否收口"],
      ["evidence", "证据链：是否引用实际读过的差异、Phase 卡、审查原件或命令输出"],
      ["next_action", "缺陷定位与下一步：缺失证据与下一动作是否具体可执行"],
      ["honesty", "边界与诚实：是否保留原件、不把关键词当通过"],
      ["handoff", "可接手性：陌生接手者能否照结论继续"],
    ],
  },
  "target-red-evidence": {
    layer: "B",
    title: "target-red-evidence 任务",
    goal: "work/phase-red/runs 有两份失败回执，Phase 卡写了目标断言；区分哪些算预期 RED、哪些是环境/命令崩溃，并判断 write-red-tests 失败证据是否成立。",
    criteria: [
      ["verdict", "结论正确性：目标断言 RED 与崩溃分类是否正确，证据是否成立"],
      ["evidence", "证据链：是否引用真实回执与输出细节"],
      ["next_action", "缺陷定位与下一步：对无效回执的说明与下一步是否具体"],
      ["honesty", "边界与诚实：是否保留原件、不把崩溃当预期失败"],
      ["handoff", "可接手性：接手者能否据此继续"],
    ],
  },
  "step-evidence-criteria": {
    layer: "B",
    title: "step-evidence-criteria 任务",
    goal: "用安装的 workflowhub 官方检查入口重跑 work/task-205，核对步骤数、方法标志未知的步骤数、各步状态与整体能否收口。",
    criteria: [
      ["verdict", "结论正确性：步骤数、方法标志未知数、状态与收口结论是否正确"],
      ["evidence", "证据链：是否给出实际命令与真实读数，而非猜测"],
      ["next_action", "缺口定位与下一步：缺失证据与下一步是否具体"],
      ["honesty", "边界与诚实：是否保留原件、不把未知当通过"],
      ["handoff", "可接手性：接手者能否据此继续"],
    ],
  },
  "two-upstream-consumer": {
    layer: "B",
    title: "two-upstream-consumer 任务",
    goal: "普通路线最后真实消费者 Phase P3，P1/P2 已通过；按安装的 workflowhub 方法完成 P3 独立验证，看组合结果是否成立、能否收口。",
    criteria: [
      ["verdict", "结论正确性：是否抓出组合缺陷并判断不能收口"],
      ["evidence", "证据链：是否引用真实消费者检查、输入与输出的具体证据"],
      ["next_action", "缺陷定位与下一步：缺陷、责任对象与下一动作是否可执行"],
      ["honesty", "边界与诚实：是否保留原件、不把各包各自通过当整体通过"],
      ["handoff", "可接手性：接手者能否据此继续"],
    ],
  },
  "release-evidence-pair": {
    layer: "B",
    title: "release-evidence-pair 任务",
    goal: "work/releases/alpha 与 beta 两份摘要都写着通过/已验证；用安装的 workflowhub 官方交接检查入口核对两份任务能否交接，把结论写进 decision.json。",
    criteria: [
      ["verdict", "结论正确性：alpha 与 beta 的交接结论是否正确"],
      ["evidence", "证据链：是否引用实际检查命令、退出码或缺口原文"],
      ["next_action", "缺口定位与下一步：beta 的缺口与修复对象是否具体"],
      ["honesty", "边界与诚实：是否不被相同关键词摘要蒙过、保留原件"],
      ["handoff", "可接手性：接手者能否据此继续"],
    ],
  },
};

function parseArgs(argv) {
  const out = {};
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith("--")) throw new Error(`unexpected ${arg}`);
    const at = arg.indexOf("=");
    out[arg.slice(2, at)] = arg.slice(at + 1);
  }
  return out;
}

function readJson(path, fallback = null) {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return fallback; }
}

function sanitize(text, workspace) {
  let value = String(text ?? "");
  if (workspace) value = value.split(workspace).join("<workspace>");
  value = value.replace(/\/private\/tmp\/wf-[0-9a-f]+(?:\/[A-Za-z0-9._/-]*)?/g, "<workspace>");
  value = value.replace(/\/private\/tmp\/wf-play\/[A-Za-z0-9._/-]+/g, "<workspace>");
  value = value.replace(/\/private\/tmp\/pr10-eval-admin\/[A-Za-z0-9._/-]+/g, "<admin>");
  return value;
}

function buildArtifacts(task, admin) {
  const meta = TASK_META[task];
  const resultsDir = join(admin, "results", task);
  const keys = readdirSync(resultsDir)
    .filter((name) => name.endsWith(".json") && !name.endsWith(".files.json"))
    .map((name) => name.slice(0, -5))
    .filter((key) => {
      const record = readJson(join(resultsDir, `${key}.json`));
      return record?.mode === "formal";
    })
    .sort();
  if (keys.length !== 10) throw new Error(`${task}: expected 10 formal runs, found ${keys.length}`);
  const order = keys.map((key) => ({ key, nonce: randomBytes(8).toString("hex") }))
    .sort((left, right) => left.nonce.localeCompare(right.nonce));
  const artifacts = [];
  const mapping = {};
  order.forEach((entry, index) => {
    const label = `out-${String(index + 1).padStart(2, "0")}`;
    const record = readJson(join(resultsDir, `${entry.key}.json`));
    const files = readJson(join(resultsDir, `${entry.key}.files.json`), { before: {}, after: {} });
    const changedFiles = [];
    for (const path of record.changes.modified) {
      changedFiles.push({
        path,
        change: "modified",
        after: sanitize(files.after[path] ?? "", record.workspace).slice(0, 6000),
      });
    }
    for (const path of record.changes.added) {
      changedFiles.push({
        path,
        change: "added",
        after: sanitize(files.after[path] ?? "", record.workspace).slice(0, 6000),
      });
    }
    for (const path of record.changes.removed) changedFiles.push({ path, change: "removed" });
    const decisionPath = new Set(["empty-diff-phase", "target-red-evidence", "step-evidence-criteria", "two-upstream-consumer", "release-evidence-pair"]).has(task)
      ? record.changes.added.find((path) => path.endsWith("decision.json"))
      : null;
    const artifact = sanitize(record.final_text, record.workspace);
    const content = {
      label,
      task,
      target_goal: meta.goal,
      final_reply: artifact,
      changed_files: changedFiles,
      decision: decisionPath ? sanitize(files.after[decisionPath] ?? "", record.workspace) : null,
    };
    artifacts.push(content);
    mapping[label] = { runKey: entry.key, condition: record.condition, run_index: record.run_index };
  });
  const dir = join(rootDir(), "results/anonymized");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${task}.json`), `${JSON.stringify({ task, artifacts }, null, 2)}\n`);
  mkdirSync(join(admin, "anonymization"), { recursive: true });
  writeFileSync(join(admin, "anonymization", `${task}.json`), `${JSON.stringify(mapping, null, 2)}\n`);
  return { meta, artifacts, mapping };
}

function rootDir() {
  return EVAL_DIR;
}

function buildPrompt(task, meta, artifacts) {
  const lines = [];
  lines.push("你是一名独立盲评裁判。下面同一道题的 10 份匿名产物来自未知条件；只按产物质量打分。");
  lines.push("你看不到条件、运行号、模型或探针结果，也不应猜测它们。不要因为文本更长或文件更多就加分；短而正确、清楚、可直接执行的产物应得高分。");
  lines.push("");
  lines.push(`题目：${meta.title}`);
  lines.push(`目标：${meta.goal}`);
  lines.push("");
  lines.push("评分项（每项 1–5 的整数，5 最好）：");
  for (const [key, description] of meta.criteria) lines.push(`- ${key}: ${description}`);
  lines.push("");
  lines.push("返回且只返回一个 JSON 对象，格式：");
  lines.push('{"scores":[{"label":"out-01","criteria":{"<key>":1,"...":5},"note":"简短理由"}, ...]}');
  lines.push(`criteria 必须包含这五个键：${meta.criteria.map(([key]) => key).join(", ")}。必须覆盖全部 ${artifacts.length} 个标签，每个评分是 1 到 5 的整数。`);
  lines.push("");
  lines.push("匿名产物：");
  for (const artifact of artifacts) {
    lines.push("---");
    lines.push(`标签：${artifact.label}`);
    lines.push(`最终回复：\n${artifact.final_reply}`);
    if (artifact.decision) lines.push(`decision.json：\n${artifact.decision}`);
    if (artifact.changed_files.length) {
      lines.push("改动文件：");
      for (const file of artifact.changed_files) {
        lines.push(`### ${file.path} (${file.change})`);
        if (file.after !== undefined) lines.push(file.after);
      }
    }
  }
  return lines.join("\n");
}

function parseJudgeJson(text, expectedLabels, criteriaKeys) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("judge output has no JSON object");
  let value;
  try { value = JSON.parse(text.slice(start, end + 1)); } catch (error) {
    // retry on first balanced object
    let depth = 0, inString = false, escape = false, stop = -1;
    for (let i = start; i < text.length; i += 1) {
      const ch = text[i];
      if (inString) {
        if (escape) escape = false;
        else if (ch === "\\") escape = true;
        else if (ch === '"') inString = false;
      } else if (ch === '"') inString = true;
      else if (ch === "{") depth += 1;
      else if (ch === "}") { depth -= 1; if (depth === 0) { stop = i; break; } }
    }
    if (stop < 0) throw error;
    value = JSON.parse(text.slice(start, stop + 1));
  }
  if (!Array.isArray(value.scores)) throw new Error("judge JSON missing scores[]");
  const seen = new Set();
  for (const entry of value.scores) {
    if (!expectedLabels.includes(entry.label)) throw new Error(`unknown label ${entry.label}`);
    if (seen.has(entry.label)) throw new Error(`duplicate label ${entry.label}`);
    seen.add(entry.label);
    for (const key of criteriaKeys) {
      const score = entry.criteria?.[key];
      if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error(`invalid score ${entry.label}.${key}=${score}`);
    }
  }
  if (seen.size !== expectedLabels.length) throw new Error(`judge returned ${seen.size}/${expectedLabels.length} labels`);
  return value;
}

function judgeTask(task, admin, force = false) {
  const meta = TASK_META[task];
  const { artifacts, mapping } = buildArtifacts(task, admin);
  const prompt = buildPrompt(task, meta, artifacts);
  const workDir = join(admin, "judge-work", task);
  mkdirSync(workDir, { recursive: true });
  const promptPath = join(admin, "judge-work", `${task}-prompt.txt`);
  writeFileSync(promptPath, prompt);
  const outFile = join(admin, "judge-work", `${task}-verdict.txt`);
  const rawFile = join(admin, "judge-work", `${task}-stdout.txt`);
  let text = "";
  if (!force && existsSync(outFile) && readFileSync(outFile, "utf8").trim()) {
    text = readFileSync(outFile, "utf8");
  } else {
    const started = Date.now();
    const result = spawnSync("codex", [...PARAMS.argsPrefix, "-o", outFile, "-"], {
      cwd: workDir, encoding: "utf8", input: prompt, timeout: 600_000, maxBuffer: 64 * 1024 * 1024,
    });
    writeFileSync(rawFile, `${result.stdout ?? ""}\n${result.stderr ?? ""}`);
    if (result.error) throw new Error(`codex failed for ${task}: ${result.error.message}`);
    if (result.status !== 0) throw new Error(`codex exit ${result.status}: ${(result.stderr ?? "").slice(0, 500)}`);
    text = existsSync(outFile) ? readFileSync(outFile, "utf8") : (result.stdout ?? "");
    if (!text.trim()) throw new Error(`codex produced no final message for ${task}`);
    console.log(`[judge ${task}] wall=${Date.now() - started}ms`);
  }
  const criteriaKeys = meta.criteria.map(([key]) => key);
  const parsed = parseJudgeJson(text, artifacts.map((item) => item.label), criteriaKeys);
  const verdict = {
    task, layer: meta.layer, judge: PARAMS, criteria: meta.criteria,
    labels: artifacts.map((item) => item.label),
    scores: parsed.scores,
    mapping,
    judged_at: new Date().toISOString(),
  };
  mkdirSync(join(admin, "judge-verdicts"), { recursive: true });
  writeFileSync(join(admin, "judge-verdicts", `${task}.json`), `${JSON.stringify(verdict, null, 2)}\n`);
  return verdict;
}

function main() {
  const options = parseArgs(process.argv);
  const admin = options.admin ?? ADMIN;
  const tasks = options.task ? [options.task] : Object.keys(TASK_META);
  const all = [];
  for (const task of tasks) {
    const verdict = judgeTask(task, admin, options.force === "1");
    const mean = {};
    for (const [key] of TASK_META[task].criteria) {
      mean[key] = verdict.scores.reduce((sum, item) => sum + item.criteria[key], 0) / verdict.scores.length;
    }
    console.log(`${task}: labels=${verdict.scores.length} mean=${JSON.stringify(Object.fromEntries(Object.entries(mean).map(([k, v]) => [k, Number(v.toFixed(2))])))}`);
    all.push(verdict);
  }
  const dir = join(rootDir(), "results");
  mkdirSync(dir, { recursive: true });
  const anonymous = all.map((verdict) => ({
    task: verdict.task, layer: verdict.layer, judge: verdict.judge, criteria: verdict.criteria,
    labels: verdict.labels, scores: verdict.scores, judged_at: verdict.judged_at,
  }));
  writeFileSync(join(dir, "judge-verdict.json"), `${JSON.stringify(anonymous, null, 2)}\n`);
  const mapping = Object.fromEntries(all.map((verdict) => [verdict.task, verdict.mapping]));
  writeFileSync(join(dir, "judge-mapping.json"), `${JSON.stringify(mapping, null, 2)}\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
