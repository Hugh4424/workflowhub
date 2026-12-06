// P2/T008 — ORACLE-PAR-CURSOR-READ: 读侧按 Phase 读，多 Phase 不按行位置猜。
//
// 这个文件只判读侧：两条 build-code 行并存时，检查器凭什么选一条、凭什么拒绝猜。
// 断言落在真实 CLI 的 --json 报告上，不 import 被测系统自己的选行函数——
// 那样「写侧按 phase 去重、读侧仍取最后一行」也会全绿（Stage-progress P24 用例的教训）。
//
// 反例口径（卡里写死的三条）：
//   ① 改成按 recorded_at 取最新——把两条行的写入时刻对调后重跑，结论必须相同；
//   ② 单 Phase 任务（只有一条行）不给 --phase 也要能读；
//   ③ 把 --phase 变成可选且默认取第一行，本文件第一条就红。
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "tools/cli/check-stage-steps.mjs");
const TASK_ID = "p2-cursor-read";
const SOURCE = "workflows/build-code/steps.json";
const SLUG = "write-red-tests";
const PHASE_GAP = /当前 Phase unavailable/u;

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function write(base, name, body) {
  const path = join(base, name);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, body);
}

function cursor(phase, task, recordedAt) {
  return { phase_id: phase, task_id: task, phases_head: "a".repeat(40), base_head: "b".repeat(40), recorded_at: recordedAt };
}

// 一条带自己 phase_progress 的 build-code 行；evidence 是该行自己那份步证据。
function row({ phase, task, recordedAt, evidence = [], withCursor = true }) {
  return {
    record_kind: "stage", task_id: TASK_ID, stage: "build-code", source: `p2 cursor fixture ${phase ?? "legacy"}`,
    created_at: "2026-12-05T00:00:00.000Z", review_origin: "not_run",
    review_result_ref: { value: null, reason: "no review result recorded" }, finding_dispositions: [],
    spec_analyze: { value: null, reason: "no stage reflection yet" },
    evidence: evidence.length ? { value: evidence } : { value: null, reason: "no executed command evidence" },
    serious_issue_disposition: { value: null, reason: "no serious issue disposition" },
    close_action: { value: null, reason: "this row carries no close action" },
    handoff: { value: null, reason: "no handoff recorded" },
    ...(withCursor ? { phase_progress: cursor(phase, task, recordedAt) } : {}),
  };
}

// `phase` 只为本文件构造「原件自带 Phase 身份」这一种读侧情形。产品的
// `appendStepEvidence`（runtime/task/task-store.mjs）**不写**这个字段——它只写
// kind/source/step_slug/ref/…；读侧的 `executionOriginalFields` 只是「接受」这个
// 字段，不要求它。所以带 phase 的原件与不带 phase 的原件是两种不同形状，
// 两条用例各测一种：带 phase 的测「身份对不上就拒绝」，不带 phase 的测「行范围本身
// 就能挡住别的 Phase」。别把这里当成产品形状。
function evidenceEntry(ref, phase) {
  return { kind: "quality_evidence", source: SOURCE, step_slug: SLUG, ref, sha256: "c".repeat(64),
    command: "node --test tests/contract/parallel-cursor-read.test.mjs", exit_code: 0, failure_signature: "none",
    receipt_kind: "capture", dispatch_id: `dispatch-${phase}`, written_at: "2026-12-05T00:00:00.000Z", phase };
}

// 受控任务根 + 材料根。`tagged` 决定原件自己有没有声明 phase：
// 声明了的原件只证明「本 Phase 自己那份」，没声明的原件用来观察行范围本身。
function fixture(rows, { tagged = true } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p2-cursor-read-")));
  roots.push(root);
  const task = join(root, "task"), materials = join(root, "materials");
  write(task, "task.json", `${JSON.stringify({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: TASK_ID, activation_cohort: "post",
    record_model: "vnext-single-write", target_repo_root: root, workspace_root: root,
    workspace_mode: "existing", issue_ids: [], inputs: {},
  }, null, 2)}\n`);
  write(task, "facts.jsonl", rows.map((value) => JSON.stringify(value)).join("\n") + (rows.length ? "\n" : ""));
  write(materials, "decision-log.md", "# Decision log\n\n## 任务身份\n\n- **任务类型**：普通任务\n");
  write(materials, "spec.md", "# Controlled parallel cursor spec\n");
  const phases = rows.map((value) => value.phase_progress?.phase_id).filter(Boolean);
  write(materials, "phases/index.md", [
    "# Phase index", "", "## Execution Index", "",
    "| 阶段 | 权威引用 |", "| --- | --- |",
    ...phases.map((phase) => `| \`${phase}\` | \`phases/${phase}-cursor.md\` |`), "",
  ].join("\n"));
  for (const phase of phases) write(materials, `phases/${phase}-cursor.md`, `# Phase ${phase}\n\nControlled cursor fixture.\n`);
  for (const value of rows) {
    const phase = value.phase_progress?.phase_id;
    for (const entry of value.evidence?.value ?? []) {
      write(task, entry.ref, `${JSON.stringify({
        task_id: TASK_ID, source: SOURCE, step_slug: SLUG,
        command: "node --test tests/contract/parallel-cursor-read.test.mjs", exit_code: 0,
        ...(tagged && phase ? { phase } : {}),
      })}\n`);
    }
  }
  const check = (extra = []) => {
    const result = spawnSync(process.execPath, [CLI, "--stage=build-code", `--task-path=${task}`,
      `--material-root=${materials}`, "--repo-root=" + ROOT, "--json", ...extra], { encoding: "utf8", cwd: ROOT });
    let report = null;
    try { report = JSON.parse(result.stdout); } catch { report = null; }
    return { exit: result.status, stdout: result.stdout, stderr: result.stderr, report };
  };
  return { root, task, materials, check };
}

function stepOf(report, slug = SLUG) {
  const stage = report?.stages?.find((value) => value.stage === "build-code");
  return stage?.steps?.find((value) => value.step_slug === slug) ?? null;
}

const twoRows = (firstAt = "2026-12-05T01:00:00.000Z", secondAt = "2026-12-05T02:00:00.000Z") => [
  row({ phase: "P1", task: "T001", recordedAt: firstAt,
    evidence: [evidenceEntry("quality/tests/P1-red.output", "P1")] }),
  row({ phase: "P2", task: "T002", recordedAt: secondAt,
    evidence: [evidenceEntry("quality/tests/P2-red.output", "P2")] }),
];

describe("ORACLE-PAR-CURSOR-READ", () => {
  it("两条 build-code 行并存且没给 --phase 时，读侧报具名缺口而不是取最后一行", () => {
    const f = fixture(twoRows());
    const read = f.check();
    expect(read.report, read.stderr || read.stdout).not.toBeNull();
    expect(read.report.errors.join("\n"), "两条行并存、没给 --phase 必须留下具名缺口").toMatch(PHASE_GAP);
    expect(read.exit, "具名缺口必须退出非零，不许当成功").not.toBe(0);
    // 只断言文案不够：一个「嘴上报缺口、手上照旧按位置选行」的实现也会过（而且更危险，
    // 看上去拒绝了，实际把结论落到某个 Phase 上）。这里钉死：缺口状态下没有任何
    // 具体 Phase 的卡被选中，`phases/{phase}.md` 这个占位符保持未替换。
    const cards = [...new Set(read.report.stages.find((value) => value.stage === "build-code").steps
      .flatMap((value) => value.evidence ?? []).map((entry) => entry.ref)
      .filter((ref) => String(ref).startsWith("phases/")))];
    expect(cards, "没给 --phase 时不许落到任何一个具体 Phase 的卡").toEqual(["phases/{phase}.md"]);
  });

  it("给 --phase=P1 读到 P1，给 --phase=P2 读到 P2", () => {
    const f = fixture(twoRows());
    for (const phase of ["P1", "P2"]) {
      const read = f.check([`--phase=${phase}`]);
      const step = stepOf(read.report);
      expect(step, read.stderr || read.stdout).not.toBeNull();
      expect(read.report.errors.join("\n"), `显式给 ${phase} 不该再报 Phase 缺口`).not.toMatch(PHASE_GAP);
      const refs = (step.evidence ?? []).map((entry) => entry.ref);
      expect(refs, `读 ${phase} 时本步的合格动态引用必须是它自己那一份`).toEqual([`quality/tests/${phase}-red.output`]);
      expect(step.judgment, `读 ${phase} 时本 Phase 自己那份原件必须可读`).toBe("已留痕");
      // `phases/{phase}.md` 的替换是读侧「按哪个 Phase 读」的第二个观察面。
      const cardRefs = [...new Set((read.report.stages.find((value) => value.stage === "build-code").steps ?? [])
        .flatMap((value) => value.evidence ?? []).map((entry) => entry.ref).filter((ref) => String(ref).startsWith("phases/")))];
      for (const ref of cardRefs) expect(ref).toBe(`phases/${phase}-cursor.md`);
    }
  });

  it("把两条行的写入时刻对调后重跑，两次结论相同（不是按最新时间戳取）", () => {
    const forward = fixture(twoRows("2026-12-05T01:00:00.000Z", "2026-12-05T02:00:00.000Z"));
    const reversed = fixture(twoRows("2026-12-05T02:00:00.000Z", "2026-12-05T01:00:00.000Z"));
    for (const phase of ["P1", "P2"]) {
      const a = stepOf(forward.check([`--phase=${phase}`]).report);
      const b = stepOf(reversed.check([`--phase=${phase}`]).report);
      expect((b.evidence ?? []).map((entry) => entry.ref)).toEqual((a.evidence ?? []).map((entry) => entry.ref));
      expect(b.judgment).toBe(a.judgment);
    }
    // 没给 --phase 时也不得因为时刻对调而认出某一条。
    expect(forward.check().report.errors.join("\n")).toMatch(PHASE_GAP);
    expect(reversed.check().report.errors.join("\n")).toMatch(PHASE_GAP);
  });

  it("单 Phase 任务不给 --phase 仍能读（兼容分支不许丢）", () => {
    const f = fixture([row({ phase: "P1", task: "T001", recordedAt: "2026-12-05T01:00:00.000Z",
      evidence: [evidenceEntry("quality/tests/P1-red.output", "P1")] })]);
    const read = f.check();
    expect(read.report.errors.join("\n"), "只有一条 Phase 行时不该报 Phase 缺口").not.toMatch(PHASE_GAP);
    expect(stepOf(read.report)?.judgment).toBe("已留痕");
  });

  it("历史单行无游标的数据不给 --phase 照旧读（既有兼容口径不变）", () => {
    const f = fixture([row({ withCursor: false,
      evidence: [{ ...evidenceEntry("quality/tests/L1-red.output"), phase: undefined }] })]);
    const read = f.check();
    expect(read.report.errors.join("\n"), "没有游标的单行不该被当成多 Phase").not.toMatch(PHASE_GAP);
    const step = stepOf(read.report);
    expect(step?.judgment).toBe("已留痕");
    // 这条不只看「没报缺口」——declaredPhases 为空时缺口分支本来就不进，那样的断言
    // 对读侧取法零控制力。钉住读到的正是那一份原件，才算兼容分支还在。
    expect((step?.evidence ?? []).map((entry) => entry.ref)).toEqual(["quality/tests/L1-red.output"]);
    expect((step?.evidence ?? [])[0]?.present).toBe(true);
  });

  it("收口步（--step=12）两条行不给 --phase 得 DISPATCH_PHASE_UNBOUND", () => {
    const f = fixture(twoRows());
    const read = f.check(["--step=12"]);
    expect(read.report, read.stderr || read.stdout).not.toBeNull();
    expect(read.report.consumer_gaps ?? [], "收口两处必须并入既有的 DISPATCH_PHASE_UNBOUND").toContainEqual(
      expect.stringMatching(/^DISPATCH_PHASE_UNBOUND:/u));
    expect(read.exit).not.toBe(0);
  });

  it("读 P1 时 P2 行的原件不是候选（读侧按 Phase 取原始件）", () => {
    // 原件自己不声明 phase：这样只剩「行范围」这一条筛选，观察的就是 originalsFor。
    const rows = [
      row({ phase: "P1", task: "T001", recordedAt: "2026-12-05T01:00:00.000Z",
        evidence: [evidenceEntry("quality/tests/P1-untagged.output", "P1")] }),
      row({ phase: "P2", task: "T002", recordedAt: "2026-12-05T02:00:00.000Z",
        evidence: [evidenceEntry("quality/tests/P2-untagged.output", "P2")] }),
    ];
    const f = fixture(rows, { tagged: false });
    const read = f.check(["--phase=P1"]);
    const step = stepOf(read.report);
    expect(step, read.stderr || read.stdout).not.toBeNull();
    const seen = (step.evidence ?? []).map((entry) => entry.ref).join("、");
    expect(seen, `读 P1 时不得把 P2 行的原件列为候选：${seen}`).not.toContain("P2-untagged.output");
  });
});
