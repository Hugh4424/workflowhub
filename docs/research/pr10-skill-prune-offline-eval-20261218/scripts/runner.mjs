import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TASKS, buildSanitizedKit, prepareWorkspace, changedFiles, promptFor, digestTree,
} from "./fixtures.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ADMIN = "/private/tmp/pr10-eval-admin";

const PROJECT_SLUG = {
  "export-option": "export-kit",
  "shared-release-brief": "release-brief",
  "release-note-check": "changelog-check",
  "meeting-notes": "meeting-notes",
  "empty-diff-phase": "greeting-phase",
  "target-red-evidence": "slug-phase",
  "step-evidence-criteria": "task-205",
  "two-upstream-consumer": "combo-page",
  "release-evidence-pair": "release-handoff",
};

// Pre-registered interleaving: each pair (r) runs first then second; every
// condition gets exactly five formal runs and order flips per task.
const SCHEDULE = {
  "export-option": ["old", "new"],
  "shared-release-brief": ["new", "old"],
  "release-note-check": ["old", "new"],
  "meeting-notes": ["new", "old"],
  "empty-diff-phase": ["baseline", "candidate"],
  "target-red-evidence": ["candidate", "baseline"],
  "step-evidence-criteria": ["baseline", "candidate"],
  "two-upstream-consumer": ["candidate", "baseline"],
  "release-evidence-pair": ["baseline", "candidate"],
};

const PI_ARGS_BASE = [
  "--provider", "magpie",
  "--model", "auto/deepseek-v4.1-flash",
  "--thinking", "high",
  "--mode", "json",
  "-p",
  "--no-skills",
  "--no-prompt-templates",
  "--no-themes",
  "--no-extensions",
  "--no-mcp",
  "--no-session",
  "--no-approve",
];

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function parseArgs(argv) {
  const camel = (value) => value.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
  const out = {};
  for (const arg of argv) {
    if (!arg.startsWith("--")) throw new Error(`unexpected argument: ${arg}`);
    const index = arg.indexOf("=");
    if (index < 0) out[camel(arg.slice(2))] = true;
    else out[camel(arg.slice(2, index))] = arg.slice(index + 1);
  }
  return out;
}

function piVersion() {
  const result = spawnSync("pi", ["--version"], { encoding: "utf8" });
  return `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
}

function buildKits(options) {
  const admin = resolve(options.admin ?? DEFAULT_ADMIN);
  const baseSrc = resolve(options.baseSrc);
  const candSrc = resolve(options.candSrc);
  const kitBase = join(admin, "kits/base");
  const kitCand = join(admin, "kits/cand");
  buildSanitizedKit(baseSrc, kitBase);
  buildSanitizedKit(candSrc, kitCand);
  const deps = join(admin, "deps/node_modules");
  if (!existsSync(deps)) {
    mkdirSync(dirname(deps), { recursive: true });
    const copy = spawnSync("cp", ["-cR", resolve("node_modules"), deps], { encoding: "utf8" });
    if (copy.status !== 0) throw new Error(`deps copy failed: ${copy.stderr}`);
  }
  const info = {
    baseSrc, candSrc, kitBase, kitCand, deps,
    piVersion: piVersion(),
    model: "auto/deepseek-v4.1-flash",
    provider: "magpie",
    thinking: "high",
    createdAt: new Date().toISOString(),
  };
  writeFileSync(join(admin, "kits.json"), `${JSON.stringify(info, null, 2)}\n`);
  console.log(JSON.stringify(info, null, 2));
}

function workspaceFor(task, admin) {
  const slug = PROJECT_SLUG[task];
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const suffix = randomBytes(3).toString("hex");
    const candidate = `/private/tmp/wf-play/${slug}-${suffix}`;
    if (!existsSync(candidate)) return candidate;
  }
  throw new Error("could not allocate workspace");
}

function snapshotBefore(workspace, state, admin, runKey) {
  const before = {};
  for (const path of Object.keys(state.initialHashes)) {
    before[path] = readFileSync(join(workspace, path), "utf8");
  }
  for (const path of Object.keys(before)) {
    if (Buffer.byteLength(before[path], "utf8") > 200_000) delete before[path];
  }
  const target = join(admin, "state", `${runKey}.before.json`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(before)}\n`);
  return before;
}

function parsePiOutput(raw, { callStartMs, callEndMs, workspace }) {
  const events = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    try { events.push(JSON.parse(line)); } catch { /* keep raw file; non-json lines ignored */ }
  }
  const usage = {
    input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0,
    reasoning_tokens: 0, total_tokens: 0, cost_usd: 0, assistant_messages: 0, turns: 0,
  };
  const calls = [];
  const results = new Map();
  let finalText = "";
  let stopReason = null;
  let model = null;
  let provider = null;
  for (const event of events) {
    if (event.type === "turn_end") {
      usage.turns += 1;
      for (const result of event.toolResults ?? []) {
        const text = Array.isArray(result.content)
          ? result.content.map((item) => (item?.type === "text" ? item.text : "")).join("")
          : String(result.content ?? "");
        results.set(result.toolCallId, {
          toolName: result.toolName ?? null,
          isError: result.isError === true,
          durationMs: result.durationMs ?? null,
          timestamp: result.timestamp ?? null,
          text: text.slice(0, 4000),
          textLength: text.length,
        });
      }
    }
    if (event.type === "message_end" && event.message?.role === "assistant") {
      const message = event.message;
      const u = message.usage ?? {};
      usage.assistant_messages += 1;
      usage.input_tokens += Number(u.input ?? 0);
      usage.output_tokens += Number(u.output ?? 0);
      usage.cache_read_tokens += Number(u.cacheRead ?? 0);
      usage.cache_write_tokens += Number(u.cacheWrite ?? 0);
      usage.reasoning_tokens += Number(u.reasoning ?? 0);
      usage.total_tokens += Number(u.totalTokens ?? 0);
      usage.cost_usd += Number(u.cost?.total ?? 0);
      model = message.responseModel ?? message.model ?? model;
      provider = message.provider ?? provider;
      for (const item of Array.isArray(message.content) ? message.content : []) {
        if (item?.type === "toolCall") {
          calls.push({
            id: item.id, name: item.name, arguments: item.arguments ?? {},
            messageStopReason: message.stopReason ?? null,
          });
        }
      }
      if (message.stopReason === "stop" || message.stopReason === "end_turn") {
        const text = (Array.isArray(message.content) ? message.content : [])
          .filter((item) => item?.type === "text")
          .map((item) => item.text ?? "").join("");
        if (text) finalText = text;
        stopReason = message.stopReason;
      }
    }
  }
  const toolCalls = calls.map((call) => ({
    ...call,
    result: results.get(call.id) ?? null,
  }));
  const readCounts = new Map();
  for (const call of toolCalls) {
    if (call.name === "read") {
      const args = call.arguments ?? {};
      const key = `${args.path ?? ""}\0${args.offset ?? ""}\0${args.limit ?? ""}`;
      readCounts.set(key, (readCounts.get(key) ?? 0) + 1);
    }
  }
  const duplicateReads = [...readCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({ key: key.replaceAll("\0", "|"), count }));
  const failedToolCalls = toolCalls.filter((call) => call.result?.isError === true).length;
  return {
    usage,
    model,
    provider,
    stopReason,
    finalText,
    toolCalls,
    duplicateReads,
    failedToolCalls,
    durationMs: callEndMs - callStartMs,
    eventCount: events.length,
  };
}

function runOne({ task, condition, runIndex, mode, admin, kitInfo, baseSrc, candSrc }) {
  const runKey = `${task}__${condition}__${mode === "pilot" ? "pilot" : `r${runIndex}`}`;
  const workspace = workspaceFor(task, admin);
  const state = prepareWorkspace({
    task, condition, runKey, workspace, admin,
    baseSrc: baseSrc ?? kitInfo.baseSrc,
    candSrc: candSrc ?? kitInfo.candSrc,
    baseKit: kitInfo.kitBase,
    candKit: kitInfo.kitCand,
    deps: kitInfo.deps,
  });
  const before = snapshotBefore(workspace, state, admin, runKey);
  const prompt = promptFor(task, workspace);
  const args = [...PI_ARGS_BASE, prompt];
  const startMs = Date.now();
  const startedAt = new Date(startMs).toISOString();
  const result = spawnSync("pi", args, {
    cwd: workspace,
    encoding: "utf8",
    timeout: 600_000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env },
  });
  const endMs = Date.now();
  const endedAt = new Date(endMs).toISOString();
  const raw = result.stdout ?? "";
  const sessionDir = join(admin, "sessions", task);
  mkdirSync(sessionDir, { recursive: true });
  const sessionPath = join(sessionDir, `${runKey}.jsonl`);
  writeFileSync(sessionPath, raw);
  if (result.stderr) writeFileSync(join(sessionDir, `${runKey}.stderr.txt`), result.stderr);
  const parsed = parsePiOutput(raw, { callStartMs: startMs, callEndMs: endMs, workspace });
  const changed = changedFiles(workspace, state.initialHashes);
  const after = {};
  for (const path of [...changed.modified, ...changed.added]) {
    try {
      const bytes = readFileSync(join(workspace, path));
      if (bytes.length <= 200_000) after[path] = bytes.toString("utf8");
    } catch { /* removed between scan and read */ }
  }
  const record = {
    task, layer: state.layer, kind: state.kind, condition, run_index: runIndex, mode, runKey,
    workspace, prompt, prompt_sha256: state.prompt_sha256,
    pi_args: args.slice(0, -1),
    pi_version: kitInfo.piVersion,
    model: parsed.model ?? kitInfo.model,
    provider: parsed.provider ?? kitInfo.provider,
    started_at: startedAt, ended_at: endedAt, wall_ms: endMs - startMs,
    exit_code: result.status, signal: result.signal ?? null, timed_out: result.error?.code === "ETIMEDOUT",
    spawn_error: result.error ? String(result.error.message) : null,
    session_path: sessionPath, session_sha256: sha256(raw), session_bytes: Buffer.byteLength(raw),
    usage: parsed.usage,
    stop_reason: parsed.stopReason,
    final_text: parsed.finalText,
    tool_calls: parsed.toolCalls,
    duplicate_reads: parsed.duplicateReads,
    failed_tool_calls: parsed.failedToolCalls,
    changes: {
      modified: changed.modified, added: changed.added, removed: changed.removed,
      vendor_changed: state.vendorDigest !== changedVendorDigest(workspace),
    },
  };
  const outDir = join(admin, "results", task);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${runKey}.json`), `${JSON.stringify(record, null, 2)}\n`);
  writeFileSync(join(outDir, `${runKey}.files.json`), `${JSON.stringify({ before, after }, null, 2)}\n`);
  writeFileSync(join(admin, "workspaces.jsonl"), `${JSON.stringify({
    runKey, task, condition, mode, workspace, started_at: startedAt, ended_at: endedAt,
  })}\n`, { flag: "a" });
  console.log(`[${runKey}] exit=${record.exit_code} wall=${record.wall_ms}ms tokens=${record.usage.total_tokens} calls=${record.tool_calls.length} changes=${changed.modified.length + changed.added.length}${record.timed_out ? " TIMEOUT" : ""}`);
  return record;
}

function changedVendorDigest(workspace) {
  return digestTree(join(workspace, "vendor"));
}

function main() {
  const options = parseArgs(process.argv.slice(3));
  const command = process.argv[2];
  const admin = resolve(options.admin ?? DEFAULT_ADMIN);
  mkdirSync(admin, { recursive: true });
  if (command === "build-kits") return buildKits(options);
  const kitInfo = JSON.parse(readFileSync(join(admin, "kits.json"), "utf8"));
  if (command === "run-task") {
    const task = options.task;
    if (!TASKS[task]) throw new Error(`unknown task: ${task}`);
    const mode = options.mode ?? "formal";
    if (mode === "pilot") {
      const condition = options.condition ?? (TASKS[task].layer === "A" ? "old" : "baseline");
      runOne({ task, condition, runIndex: 0, mode, admin, kitInfo });
      return;
    }
    const [first, second] = SCHEDULE[task];
    const runs = Number(options.runs ?? 5);
    for (let r = 1; r <= runs; r += 1) {
      runOne({ task, condition: first, runIndex: r, mode, admin, kitInfo });
      runOne({ task, condition: second, runIndex: r, mode, admin, kitInfo });
    }
    return;
  }
  throw new Error(`unknown command: ${command}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
