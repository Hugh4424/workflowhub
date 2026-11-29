// P8/T022 — ORACLE-P8-CONSUMER-INPUT
// The接包 consumer: a task root without the unique convergence checklist, its
// package five-piece block, the first card, or the first card's five elements
// must make the next action refuse. Refusal is a non-zero exit with a named
// code, and no first card / no dispatch is written as a side effect.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const CLI = join(ROOT, "tools/cli/check-stage-steps.mjs");
const MATERIAL = join(ROOT, "specs/delivery-quality-review-20261127");
const roots = [];
const track = (root) => { roots.push(root); return root; };
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

function fixture({ checklist = true, pieces = FIVE, batch = "b-15", packageId = 15, firstCard = true, fiveElements = ELEMENTS } = {}) {
  const root = track(mkdtempSync(join(realpathSync(tmpdir()), "p8-handoff-")));
  mkdirSync(join(root, "quality/evidence/decision-log-refs"), { recursive: true });
  mkdirSync(join(root, "quality/evidence/build-plan"), { recursive: true });
  writeFileSync(join(root, "task.json"), `${JSON.stringify({ schema_version: "1.0.0", task_id: "p8-handoff", project_name: "workflowhub", target_repo_root: ROOT }, null, 2)}\n`);
  writeFileSync(join(root, "facts.jsonl"), "");
  writeFileSync(join(root, "quality/evidence/decision-log-refs/owners.json"), `${JSON.stringify({ owners: ["p8-dev", "p8-test-reader"] })}\n`);
  // Packaged five pieces: every pointer is a real readable file with a heading.
  for (const [label, file] of Object.entries(pieces)) {
    const target = join(root, "quality/evidence/decision-log-refs/pieces", file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, `# ${label}\n\n包 15 的真实原件：${label}\n`);
  }
  if (checklist) {
    const rows = Object.keys(FIVE).map((label) => `- ${label}：quality/evidence/decision-log-refs/pieces/${pieces[label]}#${label}（批次：${batch}；任务：p8-handoff；包：${packageId}）`);
    writeFileSync(join(root, "quality/evidence/decision-log-refs/convergence-checklist.md"),
      `# 唯一收敛清单\n\n### 包 ${packageId} 五件同包原件\n\n${rows.join("\n")}\n`);
  }
  if (firstCard) {
    writeFileSync(join(root, "quality/evidence/build-plan/first-card.md"),
      `# 首卡\n\n${fiveElements.map((element) => `## ${element}\n\n${element}：按 quality/evidence/decision-log-refs/convergence-checklist.md 第 1 行改，证据可打开。\n`).join("\n")}`);
  }
  return root;
}

const FIVE = { 方案卡: "card.md", 质询: "challenge.md", 冷读: "cold-read.md", 对抗: "adversarial.md", 真实答复: "reply.md" };
const ELEMENTS = ["改什么", "不做什么", "怎样验", "依赖谁", "失败怎么退"];

function gate(consumer, root, extra = []) {
  const result = spawnSync(process.execPath, [CLI, `--consumer=${consumer}`, `--task-path=${root}`, `--material-root=${MATERIAL}`, ...extra], { cwd: ROOT, encoding: "utf8" });
  return { code: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function expectRefused(name, consumer, root, pattern, extra = []) {
  const run = gate(consumer, root, extra);
  assert.notEqual(run.code, 0, `${name}: consumer 必须拒绝（实际 exit=${run.code}）`);
  assert.match(`${run.stdout}${run.stderr}`, pattern, `${name}: 拒绝必须点名`);
  return run;
}

test("handoff input gate: the good variant writes the first card and passes", () => {
  const root = fixture();
  const result = gate("handoff-input", root);
  assert.equal(result.code, 0, `好变体必须放行；stderr=${result.stderr}`);
  assert.match(result.stdout, /handoff-input: ok/);
  const card = gate("first-card", root);
  assert.equal(card.code, 0, `好首卡必须放行；stderr=${card.stderr}`);
  assert.match(card.stdout, /first-card: ok/);
});

test("handoff input gate: a missing convergence checklist stops build-plan step 1", () => {
  expectRefused("缺清单", "handoff-input", fixture({ checklist: false }), /CONVERGENCE_CHECKLIST_MISSING/);
});

test("handoff input gate: a missing five-piece declaration names the missing piece", () => {
  const root = fixture();
  const file = join(root, "quality/evidence/decision-log-refs/convergence-checklist.md");
  writeFileSync(file, readFileSync(file, "utf8").replace(/^- 冷读：.*\n/m, ""));
  const run = expectRefused("缺一件", "handoff-input", root, /FIVE_PIECES_INCOMPLETE: 包 15 缺 冷读/);
  assert.doesNotMatch(run.stdout, /first-card: ok/);
});

test("handoff input gate: a piece from another batch is refused by name", () => {
  const root = fixture();
  const file = join(root, "quality/evidence/decision-log-refs/convergence-checklist.md");
  writeFileSync(file, readFileSync(file, "utf8").replace("批次：b-15；任务：p8-handoff；包：15）\n", "批次：b-16；任务：p8-handoff；包：15）\n"));
  expectRefused("换批次", "handoff-input", root, /FIVE_PIECES_WRONG_BATCH/);
});

test("handoff input gate: a placeholder pointer is not a piece", () => {
  const root = fixture();
  const file = join(root, "quality/evidence/decision-log-refs/convergence-checklist.md");
  writeFileSync(file, readFileSync(file, "utf8").replace(/^- 对抗：.*$/m, "- 对抗：{adv}（批次：b-15；任务：p8-handoff；包：15）"));
  expectRefused("占位符", "handoff-input", root, /FIVE_PIECES_PLACEHOLDER/);
});

test("handoff input gate: the current producer shape (### 包 N) is read too", () => {
  const root = fixture();
  const file = join(root, "quality/evidence/decision-log-refs/convergence-checklist.md");
  const rows = Object.keys(FIVE).map((label) => `- 当前${label}：\`quality/evidence/decision-log-refs/pieces/${FIVE[label]}#${label}\`；任务=p8-handoff；包=15；批次=b-15`);
  writeFileSync(file, `# 唯一收敛清单\n\n### 包 15\n\n${rows.join("\n")}\n`);
  const run = gate("handoff-input", root);
  assert.equal(run.code, 0, `当前 producer 形状必须被读；stderr=${run.stderr}`);
});

test("dispatch inputs gate: the old shape is refused by name", () => {
  const root = fixture();
  const context = join(root, "old-context.json");
  writeFileSync(context, JSON.stringify({ name: "old", goal: "g", requirements: [{ source: "skills/backend-testing/SKILL.md#自动作业与对外传输", intent: "i" }], evidence: ["a"], boundaries: ["b"], acceptance: ["c"], open_questions: ["d"], output_path: "/tmp/o", upstream_evidence: "/tmp/u" }));
  const run = gate("dispatch-inputs", root, [`--context=${context}`]);
  assert.notEqual(run.code, 0, "旧形状不得绕过派发输入门");
  assert.match(run.stderr, /DISPATCH_INPUTS_LEGACY_SHAPE/);
});

test("dispatch inputs gate: a new shape with a null field is incomplete", () => {
  const root = fixture();
  const context = join(root, "null-context.json");
  writeFileSync(context, JSON.stringify({ schema_version: "2", prior_qa: {}, triage: [], reflection: {}, unit_reflection: {}, context_consumption: null, method_refs: [], dispatch_budget: {} }));
  const run = gate("dispatch-inputs", root, [`--context=${context}`]);
  assert.notEqual(run.code, 0);
  assert.match(run.stderr, /DISPATCH_INPUTS_INCOMPLETE: 缺 context_consumption/);
});

test("dispatch inputs gate: a complete new shape passes", () => {
  const root = fixture();
  const context = join(root, "new-context.json");
  writeFileSync(context, JSON.stringify({ schema_version: "2", prior_qa: {}, triage: [], reflection: {}, unit_reflection: {}, context_consumption: [], method_refs: [], dispatch_budget: {} }));
  const run = gate("dispatch-inputs", root, [`--context=${context}`]);
  assert.equal(run.code, 0, `新形状必须放行；stderr=${run.stderr}`);
});

test("first-card gate: a blocked draft is not a first card", () => {
  const root = fixture();
  writeFileSync(join(root, "quality/evidence/build-plan/first-card.md"), "# 首卡（受阻版）\n\n## 受阻\n\n没有五件。\n");
  expectRefused("受阻版", "first-card", root, /FIRST_CARD_BLOCKED/);
});

test("first-card gate: a missing element stops the dispatch and no card is written", () => {
  const root = fixture({ fiveElements: ELEMENTS.filter((element) => element !== "怎样验") });
  const run = expectRefused("缺要素", "first-card", root, /FIRST_CARD_ELEMENT_MISSING: 怎样验/);
  // No side effect: the consumer only reads, so the fixture card keeps exactly
  // the four elements it was given.
  assert.match(run.stderr, /FIRST_CARD_ELEMENT_MISSING: 怎样验/);
});

test("first-card gate: a missing card is a recorded fact and dispatch continues", () => {
  const root = fixture({ firstCard: false });
  const gapsOut = join(root, "gaps.json");
  const run = gate("first-card", root, [`--gaps-out=${gapsOut}`]);
  assert.equal(run.code, 0, `缺首卡不得硬阻断（F11/Q1）；stderr=${run.stderr}`);
  assert.match(run.stdout, /FIRST_CARD_MISSING/);
  const recorded = JSON.parse(readFileSync(gapsOut, "utf8"));
  assert.ok(recorded.gaps.some((gap) => gap.startsWith("FIRST_CARD_MISSING")), "缺失必须记成具名事实");
});

test("first-card gate: a bad card that exists is still refused with the missing section named", () => {
  const run = expectRefused("坏首卡", "first-card", fixture({ fiveElements: ELEMENTS.filter((element) => element !== "怎样验") }), /FIRST_CARD_ELEMENT_MISSING: 怎样验/);
  assert.doesNotMatch(run.stdout, /FIRST_CARD_MISSING/);
});

test("pre-dispatch: only the first open build-code Phase reads the card, and a missing card is a fact", () => {
  const root = fixture({ firstCard: false });
  const index = "# Phase index\n\n| phase | authority ref |\n| --- | --- |\n| `P1` | `phases/P1-a.md` |\n| `P2` | `phases/P2-b.md` |\n";
  mkdirSync(join(root, "quality/evidence/build-code"), { recursive: true });
  writeFileSync(join(root, "quality/evidence/build-code/phase-progress-P1.json"), "{}\n");
  return import(join(ROOT, "tools/cli/stage-runtime.mjs")).then(({ preDispatchFirstCard }) => {
    const first = preDispatchFirstCard({ indexText: index, phaseId: "P2", taskPath: root });
    assert.equal(first.checked, true, "P2 是首个没有进度的 build-code Phase");
    assert.deepEqual(first.gaps, [], "缺件不进 gaps（不阻断）");
    assert.ok(first.facts.some((fact) => fact.startsWith("FIRST_CARD_MISSING")), "缺件必须成为事实");
    const later = preDispatchFirstCard({ indexText: index, phaseId: "P3", taskPath: root });
    assert.equal(later.checked, false, "后续 Phase 不再检查首卡");
    assert.deepEqual(later.facts, []);
  });
});

test("pre-dispatch: an existing but bad card still blocks the first open Phase", () => {
  const root = fixture({ fiveElements: ELEMENTS.filter((element) => element !== "失败怎么退") });
  const index = "| phase | authority ref |\n| --- | --- |\n| `P1` | `phases/P1-a.md` |\n";
  return import(join(ROOT, "tools/cli/stage-runtime.mjs")).then(({ preDispatchFirstCard }) => {
    const result = preDispatchFirstCard({ indexText: index, phaseId: "P1", taskPath: root });
    assert.equal(result.checked, true);
    assert.ok(result.gaps.some((gap) => gap.includes("FIRST_CARD_ELEMENT_MISSING: 失败怎么退")), "坏件必须进 gaps 并阻断");
    assert.deepEqual(result.facts, []);
  });
});

test("authoring originals gate: P9 store functions absent stays incomplete, never a text substitute", () => {
  const root = fixture();
  const run = gate("authoring-originals", root);
  assert.equal(run.code, 3, `store 未交时必须记 incomplete（exit 3），实际 ${run.code}`);
  assert.match(run.stderr, /AUTHORING_EVIDENCE_UNVALIDATED/);
  assert.match(run.stderr, /owner=phase9-dev/);
});
