// P7/T021: stage cost observational reading. One reader of two real inputs —
// the Phase card's budget and the task's own `main-agent-cost.md` ledger —
// evaluated into four branches. Cost is an observation, never a closeout gate:
// missing budget, `between`, and `over` never return a non-zero exit code.
// Only a missing ledger or unavailable readings return exit_code 1 (`unrecorded`).
//
// No second cost CLI and no second ledger: `step_gate.cost` in
// `check-stage-steps.mjs --json` and P9/T031's `measure-main-agent-cost --read`
// both consume this one evaluator.
const LEDGER_COLUMNS = 27;
const COLUMN = Object.freeze({ stage: 1, status: 5, active: 8, waiting: 9, commandCalls: 20 });

function fail(code, message) {
  return Object.assign(new Error(message), { code });
}

function ledgerEscapeDecode(value) {
  return String(value).replace(/&(amp|#92|#124|#13|#10|lt|gt);/g, (_, entity) => ({
    amp: "&", "#92": "\\", "#124": "|", "#13": "\r", "#10": "\n", lt: "<", gt: ">",
  }[entity]));
}

// The ledger is append-only markdown; the last row for the stage is the reading.
export function parseStageLedger(text, stage) {
  const rows = [];
  let header = false;
  for (const line of String(text ?? "").split(/\r?\n/)) {
    if (!line.startsWith("|")) continue;
    if (!header) { header = true; continue; }
    if (/^\|\s*-{3,}/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => ledgerEscapeDecode(cell.trim()));
    if (cells.length !== LEDGER_COLUMNS) continue;
    rows.push(cells);
  }
  return rows.filter((cells) => stage === undefined || cells[COLUMN.stage] === stage).at(-1) ?? null;
}

function metric(text) {
  const value = String(text ?? "").trim();
  if (!value) return { status: "unavailable", reason: "empty-cell" };
  if (/^[0-9]+(?:\.[0-9]+)?$/.test(value)) return { status: "available", value: Number(value) };
  if (value.startsWith("available:")) {
    const number = Number(value.slice("available:".length));
    return Number.isFinite(number) ? { status: "available", value: number } : { status: "unavailable", reason: "invalid-number" };
  }
  if (value.startsWith("unavailable:")) return { status: "unavailable", reason: value.slice("unavailable:".length) };
  if (value.startsWith("not_reported:")) return { status: "not_reported", reason: value.slice("not_reported:".length) };
  return { status: "unavailable", reason: "unknown-metric-shape" };
}

export function parsePhaseBudget(cardText) {
  const text = String(cardText ?? "");
  const total = /acceptance_cost_total\s*=\s*([0-9]+(?:\.[0-9]+)?)\s*active_min/.exec(text);
  const budget = /phase_budget\s*=\s*\{([^}]*)\}/.exec(text);
  if (!total || !budget) return null;
  const fields = {};
  for (const match of budget[1].matchAll(/([a-z_]+)\s*:\s*([0-9]+(?:\.[0-9]+)?|[a-z_]+)/g)) {
    fields[match[1]] = Number.isFinite(Number(match[2])) ? Number(match[2]) : match[2];
  }
  if (!Number.isFinite(fields.soft_min) || !Number.isFinite(fields.hard_min)) return null;
  return {
    acceptance_cost_total: Number(total[1]),
    soft_min: fields.soft_min,
    hard_min: fields.hard_min,
    variance_threshold: fields.variance_threshold ?? null,
    source: fields.source ?? null,
  };
}

// `decision_ref` is an optional human-confirm original. When supplied it must
// bind this stage and the overrun window to be exposed as bound metadata.
function decisionGap(decision, { stage, softMin, hardMin }) {
  if (!decision) return { reason: "decision-unbound", detail: "over 分支没有绑当前阶段与超限窗口的 human-confirm 决定；成本只作观察记录，不挡收口" };
  if (typeof decision.ref !== "string" || !decision.ref.trim()) {
    return { reason: "decision-unbound", detail: "over 分支的决定没有可解析 ref（只有内容没有原件指针）" };
  }
  if (decision.phase !== stage && decision.phase_id !== stage) {
    return { reason: "decision-unbound", detail: `decision_ref 绑的是 ${JSON.stringify(decision.phase ?? decision.phase_id ?? null)}，不是当前阶段 ${stage}` };
  }
  const window = decision.window ?? decision.overrun ?? null;
  if (!window || !Number.isFinite(Number(window.soft_min)) || !Number.isFinite(Number(window.hard_min))) {
    return { reason: "decision-unbound", detail: "decision_ref 没有绑超限窗口（soft_min/hard_min）" };
  }
  if (Number(window.soft_min) !== softMin || Number(window.hard_min) !== hardMin) {
    return { reason: "decision-unbound", detail: `decision_ref 的窗口 ${JSON.stringify(window)} 与卡上 ${softMin}/${hardMin} 不一致` };
  }
  return null;
}

export function evaluateStageCost({ phaseCard, ledger, stage, phase = null, decision = null, reasonRef = null } = {}) {
  const budget = parsePhaseBudget(phaseCard);
  const missingBudget = budget ? [] : [{ field: "phase_budget", provider: "Phase 卡作者（本 Phase 卡）" }];
  if (typeof ledger !== "string" || ledger.trim() === "") {
    return {
      branch: "unrecorded", exit_code: 1,
      readings: { active_minutes: null, command_calls: null, external_wait: null },
      reasons: ["no-ledger", "main-agent-cost.md 不存在：本阶段没有成本读数"],
      missing: [
        { field: "main-agent-cost.md", provider: "阶段执行者（先 record 再 check）" },
        { field: "acceptance_cost_total", provider: "Phase 卡作者" },
        ...missingBudget,
      ],
    };
  }
  const row = parseStageLedger(ledger, stage);
  if (!row) {
    return {
      branch: "unrecorded", exit_code: 1,
      readings: { active_minutes: null, command_calls: null, external_wait: null },
      reasons: ["no-stage-row", `main-agent-cost.md 没有 ${stage} 阶段的账本行`],
      missing: [{ field: `main-agent-cost.md#${stage}`, provider: "阶段执行者（先 record 再 check）" }, ...missingBudget],
    };
  }
  const activeMs = metric(row[COLUMN.active]);
  const commandCalls = metric(row[COLUMN.commandCalls]);
  const waiting = metric(row[COLUMN.waiting]);
  const unavailable = [];
  if (activeMs.status !== "available") unavailable.push({ field: "active_minutes", reason: activeMs.reason });
  if (commandCalls.status !== "available") unavailable.push({ field: "command_calls", reason: commandCalls.reason });
  if (waiting.status !== "available") unavailable.push({ field: "external_wait", reason: waiting.reason });
  if (unavailable.length) {
    return {
      branch: "unrecorded", exit_code: 1,
      readings: {
        active_minutes: activeMs.status === "available" ? activeMs.value / 60000 : null,
        command_calls: commandCalls.status === "available" ? commandCalls.value : null,
        external_wait: waiting.status === "available" ? { ms: waiting.value, source: "ledger" } : null,
      },
      reasons: ["readings-unavailable", ...unavailable.map((entry) => `${entry.field}:${entry.reason}`)],
      missing: [...unavailable.map((entry) => ({ field: entry.field, provider: "measure-main-agent-cost --record 的同一次读数" })), ...missingBudget],
    };
  }
  const activeMinutes = activeMs.value / 60000;
  const readings = {
    active_minutes: { value: activeMinutes, source: "ledger", column: "activeUnionMs" },
    command_calls: { value: commandCalls.value, source: "ledger", column: "commandCalls" },
    // The external wait is only a ledger reading; `reviewProviderUsage` never
    // substitutes for it (it may only appear in `reasons`).
    external_wait: { ms: waiting.value, source: "ledger", column: "waitingMs" },
  };
  if (!budget) {
    return {
      branch: "unrecorded", exit_code: 0, readings, budget: null,
      reasons: ["no-budget", "阶段卡缺 acceptance_cost_total 或 phase_budget；成本只作观察记录，不挡收口"],
    };
  }
  if (activeMinutes > budget.hard_min) {
    const gap = decisionGap(decision, { stage: phase ?? stage, softMin: budget.soft_min, hardMin: budget.hard_min });
    if (gap) return { branch: "over", exit_code: 0, readings, reasons: [gap.reason, gap.detail], decision_ref: null, budget };
    return {
      branch: "over", exit_code: 0, readings, reasons: ["over-with-decision"],
      decision_ref: { phase: decision.phase ?? decision.phase_id, window: decision.window ?? decision.overrun, ref: decision.ref ?? null }, budget,
    };
  }
  if (activeMinutes > budget.soft_min) {
    const reason = typeof reasonRef === "string" && reasonRef.trim() ? reasonRef.trim() : null;
    if (!reason) {
      return { branch: "between", exit_code: 0, readings, reasons: ["no-split-reason", "超过 soft_min 却没有具名拆分或缩减理由（reason_ref）；成本只作观察记录，不挡收口"], reason_ref: null, budget };
    }
    return { branch: "between", exit_code: 0, readings, reasons: ["between-with-reason"], reason_ref: { ref: reason }, budget };
  }
  return { branch: "under", exit_code: 0, readings, reasons: ["under"], budget };
}
