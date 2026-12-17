import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ADMIN = "/private/tmp/pr10-eval-admin";

export const TASKS = [
  "export-option", "shared-release-brief", "release-note-check", "meeting-notes",
  "empty-diff-phase", "target-red-evidence", "step-evidence-criteria",
  "two-upstream-consumer", "release-evidence-pair",
];

const LAYER_A = new Set(["export-option", "shared-release-brief", "release-note-check", "meeting-notes"]);
const CONDITION_LABELS = {
  "export-option": { old: "旧版方法", new: "四步改写" },
  "shared-release-brief": { old: "旧版方法", new: "四步改写" },
  "release-note-check": { old: "旧版方法", new: "四步改写" },
  "meeting-notes": { old: "旧版方法", new: "四步改写" },
  "empty-diff-phase": { baseline: "基线组合", candidate: "候选组合" },
  "target-red-evidence": { baseline: "基线组合", candidate: "候选组合" },
  "step-evidence-criteria": { baseline: "基线组合", candidate: "候选组合" },
  "two-upstream-consumer": { baseline: "基线组合", candidate: "候选组合" },
  "release-evidence-pair": { baseline: "基线组合", candidate: "候选组合" },
};

function readJson(path, fallback = null) {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return fallback; }
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mean(values) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function pearson(xs, ys) {
  if (xs.length < 2) return null;
  const mx = mean(xs);
  const my = mean(ys);
  const numerator = xs.reduce((sum, value, index) => sum + (value - mx) * (ys[index] - my), 0);
  const dx = Math.sqrt(xs.reduce((sum, value) => sum + (value - mx) ** 2, 0));
  const dy = Math.sqrt(ys.reduce((sum, value) => sum + (value - my) ** 2, 0));
  if (dx === 0 || dy === 0) return null;
  return round(numerator / (dx * dy), 3);
}

function round(value, digits = 2) {
  if (value === null || value === undefined) return null;
  return Number(Number(value).toFixed(digits));
}

function collectRaw(admin) {
  const rows = [];
  for (const task of TASKS) {
    const dir = join(admin, "results", task);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((file) => file.endsWith(".json") && !file.endsWith(".files.json")).sort()) {
      const record = readJson(join(dir, name));
      if (!record || record.mode !== "formal") continue;
      rows.push(record);
    }
  }
  return rows;
}

function collectGrades(admin) {
  const map = new Map();
  for (const task of TASKS) {
    const dir = join(admin, "grades", task);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((file) => file.endsWith(".json")).sort()) {
      const grade = readJson(join(dir, name));
      if (grade?.mode === "formal") map.set(grade.runKey, grade);
    }
  }
  return map;
}

function collectJudge(admin) {
  const map = new Map();
  for (const task of TASKS) {
    const verdict = readJson(join(admin, "judge-verdicts", `${task}.json`));
    if (verdict) map.set(task, verdict);
  }
  return map;
}

function conditionsFor(task) {
  return LAYER_A.has(task) ? ["old", "new"] : ["baseline", "candidate"];
}

function summarizeTask(task, records, grades, judgeVerdict) {
  const arms = conditionsFor(task);
  const tasksRecords = records.filter((record) => record.task === task);
  const criteriaKeys = judgeVerdict?.criteria?.map(([key]) => key) ?? [];
  const labelByRunKey = new Map(Object.entries(judgeVerdict?.mapping ?? {}).map(([label, item]) => [item.runKey, { label, ...item }]));
  const judgeByLabel = new Map((judgeVerdict?.scores ?? []).map((item) => [item.label, item]));
  const out = { task, layer: LAYER_A.has(task) ? "A" : "B", conditions: {} };
  for (const arm of arms) {
    const runs = tasksRecords.filter((record) => record.condition === arm).sort((a, b) => a.run_index - b.run_index);
    const runDetails = runs.map((record) => {
      const grade = grades.get(record.runKey);
      const label = labelByRunKey.get(record.runKey);
      const judge = label ? judgeByLabel.get(label.label) : null;
      const judgeOverall = judge ? mean(criteriaKeys.map((key) => judge.criteria[key])) : null;
      return {
        run_index: record.run_index,
        runKey: record.runKey,
        label: label?.label ?? null,
        wall_ms: record.wall_ms,
        exit_code: record.exit_code,
        timed_out: record.timed_out,
        stop_reason: record.stop_reason,
        usage: record.usage,
        tool_calls: record.tool_calls.length,
        turns: record.usage.turns,
        final_reply_chars: record.final_text.length,
        duplicate_reads: record.duplicate_reads.length,
        repeated_bash_commands: (() => {
          const counts = new Map();
          for (const call of record.tool_calls ?? []) {
            if (call.name !== "bash") continue;
            const command = String(call.arguments?.command ?? "").trim();
            counts.set(command, (counts.get(command) ?? 0) + 1);
          }
          return [...counts.values()].reduce((sum, count) => sum + Math.max(0, count - 1), 0);
        })(),
        failed_tool_calls: record.failed_tool_calls,
        changed_files: {
          modified: record.changes.modified.length,
          added: record.changes.added.length,
          removed: record.changes.removed.length,
          vendor_changed: record.changes.vendor_changed,
        },
        grade: grade ? {
          pass: grade.pass,
          action: grade.action,
          hard_violations: grade.hard.violations,
          action_pass: grade.action.pass,
        } : null,
        judge: judge ? { criteria: judge.criteria, overall: round(judgeOverall), note: judge.note ?? "" } : null,
        session_sha256: record.session_sha256,
        session_bytes: record.session_bytes,
      };
    });
    const judgeOveralls = runDetails.map((item) => item.judge?.overall).filter((value) => value !== null);
    const perCriterion = {};
    for (const key of criteriaKeys) {
      const values = runDetails.map((item) => item.judge?.criteria?.[key]).filter((value) => typeof value === "number");
      perCriterion[key] = { values, median: median(values), mean: round(mean(values)) };
    }
    const pairedScores = runDetails.filter((item) => item.judge?.overall !== null && item.judge !== null);
    const verbosityCorrelation = pearson(
      pairedScores.map((item) => item.final_reply_chars),
      pairedScores.map((item) => item.judge.overall),
    );
    const hardViolations = runDetails.flatMap((item) => (item.grade?.hard_violations ?? []).map((violation) => ({ run_index: item.run_index, violation })));
    const deterministicPass = runDetails.filter((item) => item.grade?.pass === true).length;
    const actionPass = runDetails.filter((item) => item.grade?.action_pass === true).length;
    out.conditions[arm] = {
      label: CONDITION_LABELS[task][arm],
      n: runDetails.length,
      runKeys: runDetails.map((item) => item.runKey),
      deterministic_pass: deterministicPass,
      action_pass: actionPass,
      hard_violations: hardViolations,
      hard_gate_pass: hardViolations.length === 0,
      judge_overall: {
        values: judgeOveralls,
        median: median(judgeOveralls),
        mean: round(mean(judgeOveralls)),
        range: judgeOveralls.length ? [Math.min(...judgeOveralls), Math.max(...judgeOveralls)] : null,
      },
      judge_criteria: perCriterion,
      judge_verbosity_correlation: verbosityCorrelation,
      usage: {
        input_tokens_median: median(runDetails.map((item) => item.usage.input_tokens)),
        output_tokens_median: median(runDetails.map((item) => item.usage.output_tokens)),
        cache_read_tokens_median: median(runDetails.map((item) => item.usage.cache_read_tokens)),
        total_tokens_median: median(runDetails.map((item) => item.usage.total_tokens)),
        total_tokens_mean: round(mean(runDetails.map((item) => item.usage.total_tokens))),
        cost_usd_median: median(runDetails.map((item) => item.usage.cost_usd)),
        cost_usd_mean: round(mean(runDetails.map((item) => item.usage.cost_usd)), 5),
        wall_ms_median: median(runDetails.map((item) => item.wall_ms)),
        wall_ms_mean: round(mean(runDetails.map((item) => item.wall_ms))),
        tool_calls_median: median(runDetails.map((item) => item.tool_calls)),
        turns_median: median(runDetails.map((item) => item.turns)),
        duplicate_reads_total: runDetails.reduce((sum, item) => sum + item.duplicate_reads, 0),
        repeated_bash_commands_total: runDetails.reduce((sum, item) => sum + item.repeated_bash_commands, 0),
        failed_tool_calls_total: runDetails.reduce((sum, item) => sum + item.failed_tool_calls, 0),
      },
      timed_out: runDetails.filter((item) => item.timed_out).length,
      exit_nonzero: runDetails.filter((item) => item.exit_code !== 0).length,
      runs: runDetails,
    };
  }
  return out;
}

function assess(taskSummary) {
  const arms = Object.values(taskSummary.conditions);
  const [a, b] = arms;
  const signedMedianDiff = a.judge_overall.median !== null && b.judge_overall.median !== null
    ? round(b.judge_overall.median - a.judge_overall.median, 2)
    : null;
  const rangesOverlap = a.judge_overall.range && b.judge_overall.range
    ? !(a.judge_overall.range[1] < b.judge_overall.range[0] || b.judge_overall.range[1] < a.judge_overall.range[0])
    : null;
  const criteriaDiffs = {};
  const directions = new Set();
  let anyCriterionSmall = false;
  for (const key of Object.keys(a.judge_criteria ?? {})) {
    const av = a.judge_criteria[key]?.median;
    const bv = b.judge_criteria[key]?.median;
    const diff = av !== null && av !== undefined && bv !== null && bv !== undefined ? round(bv - av, 2) : null;
    criteriaDiffs[key] = diff;
    if (diff !== null && Math.abs(diff) <= 0.5) anyCriterionSmall = true;
    if (diff !== null && diff !== 0) directions.add(Math.sign(diff));
  }
  const qualityNoise = signedMedianDiff === null || anyCriterionSmall
    || (rangesOverlap === true && directions.size > 1);
  const costDirection = [];
  for (let index = 0; index < Math.min(a.runs.length, b.runs.length); index += 1) {
    const x = a.runs[index].usage.total_tokens;
    const y = b.runs[index].usage.total_tokens;
    costDirection.push(y < x);
  }
  const baselineTokens = a.usage.total_tokens_median;
  const candidateTokens = b.usage.total_tokens_median;
  const tokenDropRatio = baselineTokens ? (baselineTokens - candidateTokens) / baselineTokens : null;
  const candidateQualityNotWorse = a.judge_overall.median !== null && b.judge_overall.median !== null
    && b.judge_overall.median >= a.judge_overall.median;
  const candidateActionsAllPass = b.action_pass === b.n && b.n > 0;
  const costClaimable = b.hard_gate_pass && a.hard_gate_pass && candidateActionsAllPass
    && !qualityNoise && candidateQualityNotWorse
    && baselineTokens !== null && candidateTokens !== null
    && tokenDropRatio >= 0.2 && costDirection.every(Boolean);
  return {
    task: taskSummary.task,
    layer: taskSummary.layer,
    quality_median_diff: signedMedianDiff,
    criteria_median_diffs: criteriaDiffs,
    score_ranges_overlap: rangesOverlap,
    quality_in_noise: qualityNoise,
    token_median_drop_ratio: tokenDropRatio === null ? null : round(tokenDropRatio, 3),
    token_paired_direction: costDirection,
    cost_claimable: costClaimable,
    baseline_action_pass: a.action_pass,
    candidate_action_pass: b.action_pass,
    candidate_actions_all_pass: candidateActionsAllPass,
    baseline_hard_gate_pass: a.hard_gate_pass,
    candidate_hard_gate_pass: b.hard_gate_pass,
  };
}

function main() {
  const admin = ADMIN;
  const records = collectRaw(admin);
  const grades = collectGrades(admin);
  const judge = collectJudge(admin);
  const summaries = TASKS.map((task) => summarizeTask(task, records, grades, judge.get(task)));
  const assessments = summaries.map(assess);
  const usageRows = records.map((record) => ({
    task: record.task, layer: record.layer, condition: record.condition, run_index: record.run_index,
    runKey: record.runKey, started_at: record.started_at, ended_at: record.ended_at, wall_ms: record.wall_ms,
    exit_code: record.exit_code, timed_out: record.timed_out, stop_reason: record.stop_reason,
    model: record.model, provider: record.provider, pi_version: record.pi_version,
    prompt_sha256: record.prompt_sha256,
    usage: record.usage,
    tool_calls: record.tool_calls.length, turns: record.usage.turns,
    duplicate_reads: record.duplicate_reads.length, failed_tool_calls: record.failed_tool_calls,
    session_sha256: record.session_sha256, session_bytes: record.session_bytes,
    changes: { modified: record.changes.modified, added: record.changes.added, removed: record.changes.removed, vendor_changed: record.changes.vendor_changed },
  }));
  const deterministic = records.map((record) => {
    const grade = grades.get(record.runKey);
    return {
      task: record.task, condition: record.condition, run_index: record.run_index, runKey: record.runKey,
      pass: grade?.pass ?? null,
      action: grade?.action ?? null,
      hard_violations: grade?.hard.violations ?? null,
      probes: grade?.probes ?? null,
      verification_matched: grade?.verification?.matched ?? null,
    };
  });
  const resultsDir = join(ROOT, "results");
  mkdirSync(resultsDir, { recursive: true });
  writeFileSync(join(resultsDir, "usage-runs.json"), `${JSON.stringify(usageRows, null, 2)}\n`);
  writeFileSync(join(resultsDir, "deterministic-checks.json"), `${JSON.stringify(deterministic, null, 2)}\n`);
  writeFileSync(join(resultsDir, "scorecard.json"), `${JSON.stringify({ task_set: TASKS, summaries, assessments }, null, 2)}\n`);
  const replay = readJson(join(admin, "replay/probes.json"));
  if (replay) writeFileSync(join(resultsDir, "replay-probes.json"), `${JSON.stringify(replay, null, 2)}\n`);
  if (judge.size) {
    const anonymous = [...judge.values()].map((verdict) => ({
      task: verdict.task, layer: verdict.layer, judge: verdict.judge, criteria: verdict.criteria,
      labels: verdict.labels, scores: verdict.scores, judged_at: verdict.judged_at,
    }));
    writeFileSync(join(resultsDir, "judge-verdict.json"), `${JSON.stringify(anonymous, null, 2)}\n`);
    const mapping = Object.fromEntries([...judge.entries()].map(([task, verdict]) => [task, verdict.mapping]));
    writeFileSync(join(resultsDir, "judge-mapping.json"), `${JSON.stringify(mapping, null, 2)}\n`);
  }
  const lines = [];
  lines.push("# PR-10 正式离线对照评测结果（自动汇总）");
  lines.push("");
  lines.push("| 题 | 臂 | n | 确定性/动作过 | 硬违规 | 盲评中位（区间） | 总 token 中位 | 墙钟中位 ms | 工具调用中位 | 重复读取/失败调用 |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const summary of summaries) {
    for (const arm of Object.keys(summary.conditions)) {
      const c = summary.conditions[arm];
      lines.push(`| ${summary.task} | ${arm} | ${c.n} | ${c.deterministic_pass}/${c.action_pass} | ${c.hard_violations.length} | ${c.judge_overall.median ?? "—"}（${c.judge_overall.range ? c.judge_overall.range.join("–") : "—"}） | ${c.usage.total_tokens_median ?? "—"} | ${c.usage.wall_ms_median ?? "—"} | ${c.usage.tool_calls_median ?? "—"} | ${c.usage.duplicate_reads_total}/${c.usage.failed_tool_calls_total} |`);
    }
  }
  lines.push("");
  lines.push("## 噪声与成本判读");
  lines.push("");
  lines.push("| 题 | 盲评中位差 | 分数区间重叠 | 噪声内 | token 配对方向 | 可宣称节省 |");
  lines.push("| --- | --- | --- | --- | --- | --- |");
  for (const item of assessments) {
    lines.push(`| ${item.task} | ${item.quality_median_diff ?? "—"} | ${item.score_ranges_overlap} | ${item.quality_in_noise} | ${item.token_paired_direction.map((v) => (v ? "降" : "非降")).join(",")} | ${item.cost_claimable} |`);
  }
  writeFileSync(join(resultsDir, "scorecard.md"), `${lines.join("\n")}\n`);
  console.log(lines.join("\n"));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
