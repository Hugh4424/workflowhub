#!/usr/bin/env node
// Read-only delivery-claims entry. It calls the single claim reader and exits
// 1 when either of the two claims (implemented / verified) lacks its bound
// original. It never signs, writes, or re-runs a gate.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { resolveCanonicalTaskPath } from "../../runtime/task/load-config.mjs";
import { readDeliveryClaims, recordExternalWrite } from "../../runtime/task/delivery-claims.mjs";

export function checkDeliveryClaims({ taskDir } = {}) {
  if (typeof taskDir !== "string" || !taskDir) throw new TypeError("--task-path is required");
  return readDeliveryClaims({ taskPath: resolve(taskDir) });
}

function parse(argv) {
  const values = {};
  for (const arg of argv) {
    const index = arg.indexOf("=");
    if (!arg.startsWith("--") || index < 3) throw new TypeError(`invalid argument: ${arg}`);
    const key = arg.slice(2, index);
    if (key in values) throw new TypeError(`duplicate --${key}`);
    values[key] = arg.slice(index + 1);
  }
  return values;
}

export async function checkDeliveryClaimsMain(argv = process.argv.slice(2), { env = process.env, home = process.env.HOME } = {}) {
  const values = parse(argv);
  const allowed = new Set(["project", "task", "task-path", "record-external-write"]);
  if (Object.keys(values).some((key) => !allowed.has(key))) throw new TypeError("unknown delivery-claims option");
  if (values["record-external-write"]) {
    const taskPath = values["task-path"];
    if (!taskPath) throw new TypeError("--record-external-write requires --task-path");
    const arg = values["record-external-write"];
    if (arg === "none") return recordExternalWrite({ taskPath: resolve(taskPath), none: true });
    const read = (value) => {
      try { return JSON.parse(readFileSync(value, "utf8")); }
      catch (error) {
        if (error.code !== "ENOENT") throw error;
        return JSON.parse(value);
      }
    };
    return recordExternalWrite({ taskPath: resolve(taskPath), record: read(arg) });
  }
  if (values["task-path"]) return checkDeliveryClaims({ taskDir: values["task-path"] });
  if (!values.project || !values.task) throw new TypeError("provide --task-path, or --project with --task, to identify the task");
  const path = resolveCanonicalTaskPath({ project: values.project, task: values.task, env, home });
  return checkDeliveryClaims({ taskDir: path.taskPath });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  checkDeliveryClaimsMain(process.argv.slice(2)).then((result) => {
    if (result && typeof result === "object" && "record" in result && "ref" in result) {
      process.stdout.write(`${JSON.stringify({ ok: true, external_write: result.ref, record: result.record }, null, 2)}\n`);
      process.exitCode = 0;
      return;
    }
    const coverage = result.gate_coverage ?? {};
    const difference = coverage.difference ?? {};
    // P7/T020: the gate-coverage difference is a gate. Every non-empty set is
    // named with the card line or capture ref it came from; a light task root
    // with no Phase card produces no difference and is reported not-applicable.
    if (coverage.not_applicable) {
      process.stdout.write("gate_coverage: not-applicable（任务根没有 Phase 卡，也没有 gate 声明；不产差集、不失败）\n");
    } else {
      const lines = [];
      for (const item of difference.uncovered ?? []) lines.push(`uncovered: ${item}`);
      for (const item of difference.unreadable ?? []) lines.push(`unreadable: ${item.phase_ref}:${item.line}（${item.reason}）`);
      for (const item of difference.unexecutable ?? []) lines.push(`unexecutable: ${item.phase_id ?? "?"}:${item.line}（${item.reason}）${JSON.stringify(item.gate_cmd)}`);
      for (const item of difference.orphan ?? []) lines.push(`orphan: ${String(item.ref)}（${item.phase_id}）`);
      for (const item of difference.undeclared ?? []) lines.push(`undeclared: ${item.phase_ref}（${item.detail}）`);
      process.stdout.write(lines.length ? `gate_coverage: 差集非空，退出非零：\n${lines.join("\n")}\n` : "gate_coverage: 差集为空\n");
    }
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    const coverageExit = Number.isInteger(coverage.exit_code) ? coverage.exit_code : 0;
    const closeout = result.closeout ?? { status: "not_started", gaps: [] };
    if (closeout.status === "fail") {
      process.stderr.write(`closeout: 拒绝：${closeout.gaps.join("；")}\n`);
      // 2026-12-04（实战教训）：报告写到 `close/final-report.md` 会让这里报「缺 envelope／缺成本」等八项，
      // 而 stage-close 并不要求那些。多数人看到八项缺口只会去补字段，不会想到是报告放错位置。
      // 所以这里直接点破：那个路径只是「收口仪式已开始」的标记，不是报告原件的家。
      const taskPath = result.task_path ?? values["task-path"] ?? "";
      const misplacedReport = taskPath !== "" && existsSync(resolve(taskPath, "quality/evidence/close/final-report.md"));
      if (misplacedReport) {
        process.stderr.write(
          "提示：报告原件的正确路径是 quality/evidence/build-code/final-report.md；"
          + "quality/evidence/close/final-report.md 只是「收口仪式已开始」的意图标记。"
          + "把普通报告放在那里会触发上面这些字段要求，而 stage-close 并不要求它们。\n");
      }
    } else {
      process.stdout.write(`closeout: ${closeout.status}（${closeout.envelope_ref ?? ""}）\n`);
    }
    process.exitCode = closeout.status === "fail" ? 1
      : coverageExit !== 0 ? 1 : (result.status === "pass" || result.status === "not_required" ? 0 : 1);
  }).catch((error) => {
    process.stderr.write(`${JSON.stringify({ code: error.code ?? null, message: error.message })}\n`);
    process.exitCode = 2;
  });
}
