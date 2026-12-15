// ORACLE-P26-SAVE-ONE-GATE / ORACLE-P26-FIRST-WRITE / ORACLE-P26-REWRITE-DRIFT /
// ORACLE-P26-CONFIRM-SUPPLIES / ORACLE-P26-CONFIRM-VERSION /
// ORACLE-P26-PORTABLE-NOT-AUTHORITY.
//
// Phase card: specs/clean-architecture-planning-verify-20261212/phases/P26-planning-save-and-confirm.md
//
// Every assertion drives the real public entry (`stage-runtime run --action=draft`
// and `stage-runtime confirm --action=decision`) against an isolated task root;
// no judgment is mocked. Fixtures carry the same evidence-area map (`prd-map.v1`)
// and confirmation originals P24 writes, so what is measured is the save /
// confirm decision, never a fixture shortcut.
//
// Coverage limits (same as the card): this file proves the named bad examples are
// refused and the same-version good examples are written. It does not prove the
// host really displayed that map version, that the minimal-chain receipt's command
// really ran the minimal chain, or that the map itself is a good plan.
import { afterAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stageRuntimeCliMain } from "../../tools/cli/stage-runtime.mjs";

const ROOT = resolve(".");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const roots = [];
const savedTaskDir = process.env.WORKFLOWHUB_TASK_DIR;

afterAll(() => {
  if (savedTaskDir === undefined) delete process.env.WORKFLOWHUB_TASK_DIR;
  else process.env.WORKFLOWHUB_TASK_DIR = savedTaskDir;
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const MAP_ROWS = Object.freeze([
  { task: "包 1", purpose: "把保存判定收成一处。", file: "待建" },
  { task: "包 2", purpose: "确认前先核同一批供件。", file: "tasks/T002-second.md" },
]);

// The decision log carries exactly what the three judgments read: the planning
// task identity and level, the breakdown's package directory / intent table (the
// P24 step-4 recompute reads this table as the authoritative four items), and the
// same-version approval section the first-write judgment reads.
const DECISION_LOG = [
  "# Decision（P26 受控夹具）", "",
  "## 任务身份", "| 任务类型 | 规划任务 |", "",
  "## 级别与路线", "- 用户选择：规划", "- 原 ref：quality/evidence/planning-choice.md", "",
  "## 3. 包目录", "",
  "| 包 | 名字 |", "| --- | --- |",
  "| 包 1 | 包 1 的名字 |", "| 包 2 | 包 2 的名字 |", "",
  "#### 需求意图表", "",
  "##### 需求 1：需求 1 的名字",
  "- **根本问题**：真实问题", "- **什么才算真被解决**：真实判据",
  "- **理解错的样子**：真实误解", "- **预期方案**：真实方向", "",
  "##### 需求 2：需求 2 的名字",
  "- **根本问题**：真实问题", "- **什么才算真被解决**：真实判据",
  "- **理解错的样子**：真实误解", "- **预期方案**：真实方向", "",
  "## 方案调研与确认", "- 结论：认可当稿", "",
].join("\n");

// The current breakdown draft: three sections, only the highest-ordinal file is
// judged, and it must be formed or the step-4 recompute gap refuses the save.
function breakdownDraft() {
  const parts = ["## 意图翻译", ""];
  for (const number of [1, 2]) {
    parts.push(`### 需求 ${number}：需求 ${number} 的名字`,
      "- **根本问题**：真实问题", "- **什么才算真被解决**：真实判据",
      "- **理解错的样子**：真实误解", "- **预期方案**：真实方向", "");
  }
  parts.push("## 覆盖", "", "### 覆盖表", "| 需求 | 覆盖 |", "| --- | --- |",
    "| 1 | 包 1 |", "| 2 | 包 2 |", "", "### 方向一", "- 差集 = ∅", "", "### 方向二", "- 差集 = ∅", "",
    "## 每包人话卡", "");
  for (const number of [1, 2]) {
    parts.push(`### 包 ${number}：包 ${number} 的名字`,
      "① 根本问题：同行正文可读。",
      "② 为什么这样解：真实理由与代价。",
      "③ 包含需求：需求原文一句。",
      "④ 合并理由：共享同一个问题。", "");
  }
  return parts.join("\n");
}

function makeCase() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p26-save-gate-")));
  roots.push(root);
  const repo = join(root, "repo"), bare = join(root, "origin.git");
  const id = "planning-save-gate";
  const worktree = join(root, `repo-${id}`);
  const taskDir = join(root, "storage/Projects/workflowhub/tasks", id);
  const branch = `task/workflowhub/${id}`;
  const git = (cwd, ...args) => execFileSync("git", args, {
    cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_"))),
  }).trim();
  mkdirSync(repo); mkdirSync(bare); mkdirSync(taskDir, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "P26 fixture");
  git(repo, "config", "user.email", "p26@example.invalid");
  writeFileSync(join(repo, "README.md"), "base\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "base");
  git(bare, "init", "--bare", "-q");
  git(repo, "remote", "add", "origin", bare);
  git(repo, "push", "-q", "origin", "main");
  git(repo, "worktree", "add", "-q", "-b", branch, worktree, "main");
  const specs = join(worktree, "specs", id);
  mkdirSync(specs, { recursive: true });
  writeFileSync(join(specs, "decision-log.md"), DECISION_LOG);
  writeFileSync(join(specs, "spec.md"), "# 受控 spec\n");
  git(worktree, "add", ".");
  git(worktree, "commit", "-qm", "materials");
  const put = (base, rel, value) => {
    const file = join(base, rel);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, typeof value === "string" ? value : json(value));
  };
  writeFileSync(join(taskDir, "task.json"), json({
    schema_version: "1.0.0", project_name: "workflowhub", task_id: id,
    created_at: "2026-12-14T00:00:00+08:00", target_repo_root: repo,
    record_model: "vnext-single-write", activation_cohort: "post",
  }));
  writeFileSync(join(taskDir, "facts.jsonl"), [
    { record_kind: "stage", task_id: id, stage: "make-decision", source: "controlled" },
    { record_kind: "stage", task_id: id, stage: "build-prd", source: "controlled" },
  ].map((row) => JSON.stringify(row)).join("\n") + "\n");
  put(taskDir, "quality/evidence/planning-choice.md", "受控夹具：用户选择规划。\n");
  put(taskDir, "quality/evidence/decision-log-refs/requirement-index.md",
    "# 受控索引\n\nR01｜来源=controlled#1\nR02｜来源=controlled#2\n");
  put(taskDir, "quality/evidence/breakdown/2026-12-14-001-intent-coverage-cards.md", breakdownDraft());
  process.env.WORKFLOWHUB_TASK_DIR = join(root, "storage");
  return { root, repo, worktree, task: taskDir, specs, id, put, git };
}

// The five supplies a step-5 confirmation must cite: the `prd-map.v1` map, its
// display receipt, the step-2 batch, the step-4 recompute receipt and a
// minimal-chain receipt under the task root's `quality/tests/`.
function writeSupplies(c, { rows = MAP_ROWS, displayAt = "2026-12-01T00:00:00+08:00", mapExtra = {}, displayExtra = {} } = {}) {
  const canonical = ["任务｜一句话目的｜task 文件", ...rows.map((row) => [row.task, row.purpose, row.file].join("｜")), ""].join("\n");
  const mapSha = sha256(Buffer.from(canonical, "utf8"));
  const display = {
    id: "display-001", version: "v1", displayed_at: displayAt, host: "p26-controlled-host",
    map_sha256: mapSha, rows: [["任务", "一句话目的", "task 文件"]], ...displayExtra,
  };
  const map = {
    schema_version: "prd-map.v1", task_id: c.id, version: "v1", rows,
    map_sha256: mapSha, sha256: mapSha, display, answered_version: "v1", ...mapExtra,
  };
  const mapRef = "quality/evidence/decision-log-refs/talk/2026-12-14-001-prd-map.json";
  const displayRef = "quality/evidence/decision-log-refs/talk/display-001.json";
  const step2Ref = "quality/evidence/decision-log-refs/talk/2026-12-14-001-step2-replies.json";
  const recomputeRef = "quality/evidence/breakdown/2026-12-14-001-breakdown-recompute.json";
  const chainRef = "quality/tests/2026-12-14-001-minimal-chain.json";
  c.put(c.task, mapRef, map);
  c.put(c.task, displayRef, display);
  // The step-2 batch is the same-version real answers P24's judgment reads: the
  // index ref and its digest, one answer per requirement, each answer's original
  // byte-hashed and never reused, and every reply bound to this display version.
  const indexRef = "quality/evidence/decision-log-refs/requirement-index.md";
  const indexBytes = readFileSync(join(c.task, indexRef));
  const step2Display = { id: "batch-001", version: "v1", displayed_at: displayAt, host: "p26-controlled-host", sha256: mapSha, rows: [["来源", "原话", "意图", "判据"]] };
  c.put(c.task, step2Ref, {
    schema_version: "step2-replies.v1", task_id: c.id, answered_version: "v1",
    source_index_ref: indexRef, source_index_sha256: sha256(indexBytes),
    source_set: ["R01", "R02"], display: step2Display,
    replies: ["R01", "R02"].map((id) => {
      const answer = `受控夹具答复：${id} 已逐条确认。\n`;
      const replyRef = `quality/evidence/decision-log-refs/talk/reply-batch-001-${id}.md`;
      c.put(c.task, replyRef, answer);
      return { id, answer: `受控答复 ${id}`, version: "v1", display_sha256: mapSha, reply_ref: replyRef, reply_sha256: sha256(Buffer.from(answer, "utf8")) };
    }),
  });
  c.put(c.task, recomputeRef, {
    schema_version: "breakdown-recompute.v1", reader_id: "independent-reader",
    source_sha256: "a".repeat(64), mapping: { 1: { packages: ["1"] }, 2: { packages: ["2"] } },
    dependencies: {}, one_person: {},
  });
  c.put(c.task, chainRef, { argv: ["node", "--version"], cwd: c.worktree, exit_code: 0, signal: null, timed_out: false });
  c.put(c.task, "quality/tests/2026-12-14-001-minimal-chain.output", "v24.14.0\n");
  return { refs: [mapRef, displayRef, step2Ref, recomputeRef, chainRef], map, display, mapSha, canonical, refsByName: { mapRef, displayRef, step2Ref, recomputeRef, chainRef } };
}

function confirmationInput(c, { refs, reply = "确认 display-001 版 v1 方向骨架", decision = "approve-outline" }) {
  const path = join(c.root, `confirmation-${Math.random().toString(16).slice(2)}.json`);
  writeFileSync(path, json({ stage: "make-decision", decision, reply, materialRefs: refs }));
  return path;
}

async function confirm(c, options) {
  const input = confirmationInput(c, options);
  return stageRuntimeCliMain(["confirm", "--action=decision", "--stage=make-decision",
    "--project=workflowhub", `--task=${c.id}`, `--task-path=${c.task}`, `--input=${input}`], { cwd: c.worktree });
}

function prdBytes(rows, extra = []) {
  return [
    "# 受控 PRD 骨架", "", "## 任务地图", "",
    "| 任务 | 一句话目的 | task 文件 |", "| --- | --- | --- |",
    ...rows.map((row) => `| ${row.task} | ${row.purpose} | ${row.file} |`),
    "", ...extra,
  ].join("\n");
}

async function draft(c, stage, bytes) {
  const input = join(c.root, `artifact-${Math.random().toString(16).slice(2)}.md`);
  writeFileSync(input, bytes);
  return stageRuntimeCliMain(["run", "--action=draft", `--stage=${stage}`,
    "--project=workflowhub", `--task=${c.id}`, `--task-path=${c.task}`, "--name=prd.md", `--input=${input}`], { cwd: c.worktree });
}

async function draftNamed(c, stage, name, bytes) {
  const input = join(c.root, `artifact-${Math.random().toString(16).slice(2)}.md`);
  writeFileSync(input, bytes);
  return stageRuntimeCliMain(["run", "--action=draft", `--stage=${stage}`,
    "--project=workflowhub", `--task=${c.id}`, `--task-path=${c.task}`, `--name=${name}`, `--input=${input}`], { cwd: c.worktree });
}

const targetOf = (c) => join(c.specs, "prd.md");
const targetSha = (c) => (existsSync(targetOf(c)) ? sha256(readFileSync(targetOf(c))) : null);

// A rewrite must pass the existing self-check gate first: the self-check original
// is the P3 contract for overwriting published bytes, so the fixture supplies one
// for the exact bytes about to be written.
function writeSelfcheck(c, stage, bytes) {
  c.put(c.task, `quality/evidence/${stage}/selfcheck/prd.md.selfcheck.json`, {
    material_sha256: sha256(bytes), checked_at: "2026-12-14T00:00:01+08:00", owner: "p26-fixture",
  });
}

// A confirmation original recorded before the P26 confirm gate: written directly
// so the save judgment still sees a recorded but insufficient answer.
function writeRecordedConfirmation(c, { refs, reply = "确认 display-001 版 v1 方向骨架", decision = "approve-outline", name = "2026-12-01-001-make-decision-approve-outline.json", createdAt = "2026-12-02T00:00:00+08:00" } = {}) {
  c.put(c.task, `quality/evidence/human-confirmations/${name}`, {
    stage: "make-decision", decision, reply, material_refs: refs,
    head: "0".repeat(40), created_at: createdAt,
  });
}

function confirmationFiles(c) {
  const dir = join(c.task, "quality/evidence/human-confirmations");
  return existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(".json")).sort() : [];
}

const RUNTIME_SOURCE = readFileSync(join(ROOT, "tools/cli/stage-runtime.mjs"), "utf8");
const countOf = (needle) => RUNTIME_SOURCE.split(needle).length - 1;

describe("ORACLE-P26-SAVE-ONE-GATE 保存判定只有一处，两路阶段名同一判据", () => {
  it("the old wide authorization is gone and the unique judgment is called exactly once", () => {
    // Literal-free needle: a name search must not pass by finding the assertion itself.
    expect(RUNTIME_SOURCE.includes("isPlanning" + "SaveName")).toBe(false);
    // Count call lines only: comments, imports and the definition are not calls.
    const callLines = (name) => RUNTIME_SOURCE.split(/\r?\n/).filter((line) =>
      new RegExp(`(^|[^\\w.])${name}\\(`).test(line)
      && !/^\s*(?:\/\/|\*|\/\*)/.test(line) && !/^\s*import\b/.test(line)
      && !/^\s*(?:export\s+)?(?:async\s+)?function\b/.test(line));
    expect(callLines("planningSaveGaps"), "保存判定必须只有一处调用").toHaveLength(1);
    // One P24 judgment call, used by both the prd pieces and the preserved
    // task-file first-write rule (P24 landed it behind this adapter, not as the
    // card's direct `judgePrdFirstWrite` import).
    expect(callLines("judgePlanningFirstWrite"), "P24 判定必须只有一处调用").toHaveLength(1);
    expect(countOf("judgePrdFirstWrite(")).toBe(0);
  });

  it("both stage names refuse the same bad input with the same named code", async () => {
    const c = makeCase();
    writeSupplies(c); // supplies and map exist, but no confirmation was ever recorded
    const bytes = prdBytes(MAP_ROWS);
    const makeDecision = await draft(c, "make-decision", bytes).then(() => null, (error) => error.message);
    const buildPrd = await draft(c, "build-prd", bytes).then(() => null, (error) => error.message);
    expect(makeDecision, "make-decision 一路没有走到保存判定").toContain("PLANNING_SAVE_CONFIRMATION_MISSING");
    expect(buildPrd, "build-prd 一路没有走到保存判定").toContain("PLANNING_SAVE_CONFIRMATION_MISSING");
    expect(existsSync(targetOf(c)), "无确认仍写出了 prd.md").toBe(false);
  });
});

describe("ORACLE-P26-FIRST-WRITE 没有同版确认，第一版也写不出去", () => {
  it("refuses the first write when only the research exit and a portable terminal record exist", async () => {
    const c = makeCase();
    writeSupplies(c);
    // Nothing but the research exit's own decision-log section and a portable
    // terminal record: neither may stand in for the planning confirmation.
    writeFileSync(join(c.task, "facts.jsonl"), `${JSON.stringify({
      record_kind: "stage", task_id: c.id, stage: "build-prd", source: "portable",
      workflow_state: "succeeded", result_ref: "quality/evidence/decision-log-refs/talk/2026-12-14-001-prd-map.json",
    })}\n`);
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_MISSING/);
    await expect(draft(c, "build-prd", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_MISSING/);
    expect(targetSha(c)).toBeNull();
  });

  it("writes the first prd.md on both stage names once the five supplies are confirmed", async () => {
    const makeDecisionCase = makeCase();
    const makeDecisionSupply = writeSupplies(makeDecisionCase);
    await confirm(makeDecisionCase, { refs: makeDecisionSupply.refs });
    const makeDecisionBytes = prdBytes(MAP_ROWS);
    const written = await draft(makeDecisionCase, "make-decision", makeDecisionBytes);
    expect(written.artifact_ref).toBeTruthy();
    expect(readFileSync(targetOf(makeDecisionCase), "utf8")).toBe(makeDecisionBytes);

    const buildPrdCase = makeCase();
    const buildPrdSupply = writeSupplies(buildPrdCase);
    await confirm(buildPrdCase, { refs: buildPrdSupply.refs });
    const buildPrdBytes = prdBytes(MAP_ROWS);
    const buildPrdWritten = await draft(buildPrdCase, "build-prd", buildPrdBytes);
    expect(buildPrdWritten.artifact_ref).toBeTruthy();
    expect(readFileSync(targetOf(buildPrdCase), "utf8")).toBe(buildPrdBytes);
  });
});

describe("ORACLE-P26-REWRITE-DRIFT 换版重写：键一漂移就拒，加详情不拒", () => {
  async function rewriteCase({ stage = "make-decision", withSelfcheck = true, rows = MAP_ROWS, targetRows = MAP_ROWS } = {}) {
    const c = makeCase();
    const supply = writeSupplies(c, { rows });
    await confirm(c, { refs: supply.refs });
    const first = prdBytes(rows);
    await draft(c, stage, first);
    const next = prdBytes(targetRows, ["## 详情", "", "第 7 步的合法续写只加正文。", ""]);
    if (withSelfcheck) writeSelfcheck(c, stage, next);
    return { c, supply, next, stage, firstSha: targetSha(c) };
  }

  it("accepts a rewrite that only adds detail and fills a placeholder task file", async () => {
    const filled = [
      { ...MAP_ROWS[0], file: "tasks/T001-first.md" },
      { ...MAP_ROWS[1] },
    ];
    const { c, next, stage } = await rewriteCase({ targetRows: filled });
    await draft(c, stage, next);
    expect(readFileSync(targetOf(c), "utf8")).toBe(next);
  });

  it("refuses a deleted task key and keeps the old bytes", async () => {
    const { c, next, stage, firstSha } = await rewriteCase({ targetRows: [MAP_ROWS[0]] });
    await expect(draft(c, stage, next)).rejects.toThrow(/PLANNING_SAVE_MAP_DRIFT/);
    expect(targetSha(c)).toBe(firstSha);
  });

  it("refuses a renamed purpose and keeps the old bytes", async () => {
    const renamed = [{ ...MAP_ROWS[0], purpose: "换了一句话目的。" }, { ...MAP_ROWS[1] }];
    const { c, next, stage, firstSha } = await rewriteCase({ targetRows: renamed });
    await expect(draft(c, stage, next)).rejects.toThrow(/PLANNING_SAVE_MAP_DRIFT/);
    expect(targetSha(c)).toBe(firstSha);
  });

  it("refuses a task key the confirmation never covered", async () => {
    const added = [...MAP_ROWS, { task: "包 3", purpose: "确认外新任务。", file: "tasks/T003-extra.md" }];
    const { c, next, stage, firstSha } = await rewriteCase({ targetRows: added });
    await expect(draft(c, stage, next)).rejects.toThrow(/PLANNING_SAVE_MAP_DRIFT/);
    expect(targetSha(c)).toBe(firstSha);
  });

  it("refuses swapping the concrete task file the exhibit named", async () => {
    const swapped = [{ ...MAP_ROWS[0] }, { ...MAP_ROWS[1], file: "tasks/T009-swapped.md" }];
    const { c, next, stage, firstSha } = await rewriteCase({ targetRows: swapped });
    await expect(draft(c, stage, next)).rejects.toThrow(/PLANNING_SAVE_MAP_DRIFT/);
    expect(targetSha(c)).toBe(firstSha);
  });

  it("the existing self-check gate still refuses a rewrite that has no self-check original", async () => {
    const { c, next, stage, firstSha } = await rewriteCase({ withSelfcheck: false });
    await expect(draft(c, stage, next)).rejects.toThrow(/SELFCHECK_MISSING/);
    expect(targetSha(c)).toBe(firstSha);
  });
});

describe("ORACLE-P26-SAVE-ONE-GATE 具名任务文件的首写仍走原首写门（P24，不在四件判定内）", () => {
  it("refuses an unconfirmed named task file that the confirmed map never listed", async () => {
    const c = makeCase();
    writeSupplies(c);
    await expect(draftNamed(c, "make-decision", "tasks/T009-unlisted.md", "## 受控任务卡\n"))
      .rejects.toThrow(/PLANNING_SAVE_PREREQUISITE/);
    expect(existsSync(join(c.specs, "tasks/T009-unlisted.md"))).toBe(false);
  });

  it("lets the confirmed map's own named task file land", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    await confirm(c, { refs: supply.refs });
    const written = await draftNamed(c, "make-decision", "tasks/T002-second.md", "## 受控任务卡\n");
    expect(written.artifact_ref).toBeTruthy();
    expect(readFileSync(join(c.specs, "tasks/T002-second.md"), "utf8")).toBe("## 受控任务卡\n");
  });
});

describe("ORACLE-P26-FIRST-WRITE 四件与地图的每一类缺件都具名拒绝", () => {
  it("refuses a save whose step-4 breakdown current draft is not formed", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    await confirm(c, { refs: supply.refs });
    rmSync(join(c.task, "quality/evidence/breakdown/2026-12-14-001-intent-coverage-cards.md"));
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_BREAKDOWN_GAP/);
  });

  it("refuses a save whose exhibit no longer hashes the current map rows", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    await confirm(c, { refs: supply.refs });
    const mapPath = join(c.task, supply.refsByName.mapRef);
    const map = JSON.parse(readFileSync(mapPath, "utf8"));
    map.map_sha256 = sha256("another map version");
    writeFileSync(mapPath, json(map));
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_EXHIBIT_DRIFT/);
  });

  it("refuses a save whose minimal-chain receipt is absent, unreadable or failed", async () => {
    const missing = makeCase();
    const missingSupply = writeSupplies(missing);
    writeRecordedConfirmation(missing, { refs: missingSupply.refs.filter((ref) => ref !== missingSupply.refsByName.chainRef) });
    await expect(draft(missing, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_MINIMAL_CHAIN_MISSING/);

    const unreadable = makeCase();
    const unreadableSupply = writeSupplies(unreadable);
    writeRecordedConfirmation(unreadable, { refs: unreadableSupply.refs });
    writeFileSync(join(unreadable.task, unreadableSupply.refsByName.chainRef), "{not json\n");
    await expect(draft(unreadable, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_MINIMAL_CHAIN_UNREADABLE/);

    const failed = makeCase();
    const failedSupply = writeSupplies(failed);
    writeRecordedConfirmation(failed, { refs: failedSupply.refs });
    failed.put(failed.task, failedSupply.refsByName.chainRef, { argv: ["node", "does-not-exist.mjs"], exit_code: 1, signal: null });
    await expect(draft(failed, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_MINIMAL_CHAIN_FAILED/);
  });

  it("refuses a skeleton with no task map and a map with a duplicated task key", async () => {
    const noMap = makeCase();
    const noMapSupply = writeSupplies(noMap);
    await confirm(noMap, { refs: noMapSupply.refs });
    await expect(draft(noMap, "make-decision", "# 受控 PRD 骨架\n\n## 详情\n\n没有地图。\n"))
      .rejects.toThrow(/PLANNING_SAVE_MAP_MISSING/);

    const duplicated = makeCase();
    const duplicatedSupply = writeSupplies(duplicated);
    await confirm(duplicated, { refs: duplicatedSupply.refs });
    const twice = [MAP_ROWS[0], MAP_ROWS[0], MAP_ROWS[1]];
    await expect(draft(duplicated, "make-decision", prdBytes(twice))).rejects.toThrow(/PLANNING_SAVE_MAP_DRIFT/);
  });

  it("parses the real archived skeleton's anchored, linked task map and accepts the placeholder fill", async () => {
    // The archived real PRD's `## 任务地图` carries `<a id>` anchors in the task
    // column and `[打开任务卡](tasks/…)` links in the file column; the exhibit left
    // the file column as 待建. Normalisation must read both and the fill must be legal.
    const archived = readFileSync(join(ROOT, "specs/archive/clean-architecture-quality-plan-20261208/prd.md"), "utf8");
    const section = archived.split(/\r?\n/);
    const start = section.findIndex((line) => /^##\s+任务地图\s*$/.test(line));
    const rows = [];
    for (let index = start + 2; index < section.length && /^\s*\|/.test(section[index]); index += 1) {
      const cells = section[index].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
      if (/^:?-{2,}$/.test(cells[0])) continue; // separator row
      if (cells[0] === "任务") continue; // header row
      const task = cells[0].replace(/<a\b[^>]*>/gi, "").replace(/<\/a>/gi, "").trim();
      const link = /\[([^\]]*)\]\(([^)]*)\)/.exec(cells[2]);
      rows.push({ task, purpose: cells[1], file: link ? "待建" : cells[2] });
    }
    expect(rows.length, "归档地图没有解析出数据行").toBeGreaterThan(5);
    const c = makeCase();
    const supply = writeSupplies(c, { rows });
    await confirm(c, { refs: supply.refs });
    const bytes = `${"# 受控 PRD 骨架"}\n\n${section.slice(start).join("\n")}`;
    await draft(c, "make-decision", bytes);
    expect(readFileSync(targetOf(c), "utf8")).toBe(bytes);
  });

  it("refuses a second standalone task-map section instead of silently ignoring it", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    await confirm(c, { refs: supply.refs });
    const bytes = `${prdBytes(MAP_ROWS)}\n## 任务地图\n\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n`;
    await expect(draft(c, "make-decision", bytes)).rejects.toThrow(/PLANNING_SAVE_MAP_MISSING/);
    expect(targetSha(c)).toBeNull();
  });

  it("refuses every shape of a second task map, not just a second level-2 heading", async () => {
    const cases = [
      ["a level-3 heading", `### 任务地图\n\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n`],
      ["a map table under another heading", `## 附录\n\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n`],
      ["a same-header table before the section", `## 草稿\n\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n\n${prdBytes(MAP_ROWS)}`],
      // A fenced table is still read by P24's row reader (it does not track
      // fences), so a fenced second map must be refused here as well.
      ["a fenced second map after the section", `${prdBytes(MAP_ROWS)}\n\`\`\`md\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n\`\`\`\n`],
      // A fenced table between the section heading and the real table: the real
      // table is the judged one, so the fenced table must be counted separately.
      ["a fenced map before the real table", prdBytes(MAP_ROWS).replace("## 任务地图\n\n",
        "## 任务地图\n\n\`\`\`md\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n\`\`\`\n\n")],
      ["a tilde-fenced map before the real table", prdBytes(MAP_ROWS).replace("## 任务地图\n\n",
        "## 任务地图\n\n~~~md\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包 9 | 确认外任务。 | tasks/T009.md |\n~~~\n\n")],
    ];
    for (const [label, bytes] of cases) {
      const c = makeCase();
      const supply = writeSupplies(c);
      await confirm(c, { refs: supply.refs });
      await expect(draft(c, "make-decision", bytes), label).rejects.toThrow(/PLANNING_SAVE_MAP_(MISSING|DRIFT)/);
      expect(targetSha(c), `${label} 仍写出了 prd.md`).toBeNull();
    }
  });

  it("refuses a save authorized by a confirmation that is not the skeleton answer", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    // A real answer in the generic git-grant vocabulary (`approved`) is recorded,
    // but it is not the step-5 skeleton answer and cannot authorize the skeleton.
    writeRecordedConfirmation(c, { refs: supply.refs, decision: "approved" });
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS)))
      .rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL/);
    expect(targetSha(c)).toBeNull();
  });

  it("refuses a save whose newest skeleton answer lacks a supply a sibling answer has", async () => {
    const c = makeCase();
    const older = writeSupplies(c);
    writeRecordedConfirmation(c, { refs: older.refs, name: "2026-12-01-001-make-decision-approve-outline.json", createdAt: "2026-12-02T00:00:00+08:00" });
    // Newer skeleton answer citing only the map and the chain: its own display /
    // step-2 / recompute refs are missing, so it cannot borrow the older answer's.
    writeRecordedConfirmation(c, {
      refs: [older.refsByName.mapRef, older.refsByName.chainRef],
      name: "2026-12-03-001-make-decision-approve-outline.json", createdAt: "2026-12-03T00:00:00+08:00",
    });
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS)))
      .rejects.toThrow(/PLANNING_SAVE_PREREQUISITE: 授权本次保存的确认缺 展示回执、第 2 步批次、第 4 步复算 ref/);
    expect(targetSha(c)).toBeNull();
  });

  it("refuses two same-instant confirmations instead of guessing which one authorizes", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    writeRecordedConfirmation(c, { refs: supply.refs, name: "2026-12-01-001-a-make-decision-approve-outline.json" });
    const second = writeSupplies(c, {
      rows: [{ task: "包 1", purpose: "另一版的一句话目的。", file: "待建" }],
    });
    writeRecordedConfirmation(c, { refs: second.refs, name: "2026-12-01-001-b-make-decision-approve-outline.json" });
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_AMBIGUOUS/);
  });
});

describe("ORACLE-P26-CONFIRM-SUPPLIES 确认之前先核同一批供件（记录字段不变）", () => {
  it("a missing minimal-chain receipt refuses the confirmation and writes no original", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    const before = confirmationFiles(c);
    await expect(confirm(c, { refs: supply.refs.filter((ref) => ref !== supply.refsByName.chainRef) }))
      .rejects.toThrow(/PLANNING_CONFIRM_SUPPLIES_REQUIRED/);
    expect(confirmationFiles(c)).toEqual(before);
  });

  it("an unreadable supply ref is refused by name, not silently ignored", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    // A dangling link carries the display-receipt name but no readable bytes: the
    // branch must refuse it by name instead of treating the class as present.
    const dangling = join(c.task, "quality/evidence/decision-log-refs/talk/display-002.json");
    execFileSync("ln", ["-s", join(c.root, "no-such-evidence.json"), dangling]);
    await expect(confirm(c, { refs: [...supply.refs, "quality/evidence/decision-log-refs/talk/display-002.json"] }))
      .rejects.toThrow(/PLANNING_CONFIRM_SUPPLY_UNREADABLE/);
    expect(confirmationFiles(c)).toEqual([]);
  });

  it("records the confirmation with the unchanged field set when all supplies agree", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    const recorded = await confirm(c, { refs: supply.refs });
    expect(recorded.status).toBe("recorded");
    const record = JSON.parse(readFileSync(recorded.path, "utf8"));
    expect(Object.keys(record).sort()).toEqual(
      ["created_at", "decision", "head", "material_bindings", "material_refs", "reply", "stage"]);
    expect(Object.keys(record).some((key) => /planning_?suppl/i.test(key))).toBe(false);
    expect(record.material_refs).toEqual(supply.refs);
  });

  it("refuses each missing supply class on the confirm side by name", async () => {
    for (const kind of ["display", "step2", "recompute"]) {
      const c = makeCase();
      const supply = writeSupplies(c);
      const before = confirmationFiles(c);
      const ref = supply.refsByName[`${kind}Ref`];
      await expect(confirm(c, { refs: supply.refs.filter((item) => item !== ref) }))
        .rejects.toThrow(/PLANNING_CONFIRM_SUPPLIES_REQUIRED/);
      expect(confirmationFiles(c), `${kind} 缺件仍写了记录`).toEqual(before);
    }
  });

  it("records a non-approval answer too, and the save judgment is what refuses to authorize", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    const recorded = await confirm(c, { refs: supply.refs, decision: "revision-requested", reply: "这版先不改，要求修改 display-001 版 v1" });
    expect(recorded.status).toBe("recorded");
    await expect(draft(c, "make-decision", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL/);
    expect(targetSha(c)).toBeNull();
  });

  it("refuses the skeleton confirmation when the step-4 breakdown is not formed", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    rmSync(join(c.task, "quality/evidence/breakdown/2026-12-14-001-intent-coverage-cards.md"));
    await expect(confirm(c, { refs: supply.refs })).rejects.toThrow(/PLANNING_CONFIRM_BREAKDOWN_GAP/);
    expect(confirmationFiles(c)).toEqual([]);
  });

  it("leaves the step-9 detail confirmation and non-planning confirmations on their old path", async () => {
    const c = makeCase();
    // Step 9's detail confirmation carries no prd-map.v1, so this branch must not
    // intercept it; the ordinary stage confirmation keeps the old field set.
    c.put(c.task, "quality/evidence/detail-answer.md", "细节确认原件\n");
    const detail = await confirm(c, { refs: ["quality/evidence/detail-answer.md"], decision: "approve-details", reply: "细节确认完毕" });
    expect(detail.status).toBe("recorded");
    const plain = await stageRuntimeCliMain(["confirm", "--action=decision", "--stage=build-code",
      "--project=workflowhub", `--task=${c.id}`, `--task-path=${c.task}`, `--input=${(() => {
        const path = join(c.root, "plain-confirm.json");
        writeFileSync(path, json({ stage: "build-code", decision: "approved", reply: "普通阶段确认", materialRefs: [] }));
        return path;
      })()}`], { cwd: c.worktree });
    const record = JSON.parse(readFileSync(plain.path, "utf8"));
    expect(Object.keys(record).sort()).toEqual(["created_at", "decision", "head", "material_refs", "reply", "stage"]);
  });
});

describe("ORACLE-P26-CONFIRM-VERSION 同一版的展示、地图与答复才对得上", () => {
  it("refuses a confirmation whose reply does not quote the displayed id", async () => {
    const c = makeCase();
    const supply = writeSupplies(c);
    await expect(confirm(c, { refs: supply.refs, reply: "确认这版方向骨架" }))
      .rejects.toThrow(/PLANNING_CONFIRM_VERSION_MISMATCH/);
    expect(confirmationFiles(c)).toEqual([]);
  });

  it("refuses a display receipt that hashes another map", async () => {
    const c = makeCase();
    const supply = writeSupplies(c, { displayExtra: { map_sha256: "b".repeat(64) } });
    await expect(confirm(c, { refs: supply.refs })).rejects.toThrow(/PLANNING_CONFIRM_VERSION_MISMATCH/);
  });

  it("refuses a display time that has not happened yet", async () => {
    const c = makeCase();
    const supply = writeSupplies(c, { displayAt: "2099-01-01T00:00:00+08:00" });
    await expect(confirm(c, { refs: supply.refs })).rejects.toThrow(/PLANNING_CONFIRM_DISPLAY_TIME_INVALID/);
  });
});

describe("ORACLE-P26-PORTABLE-NOT-AUTHORITY 便携 terminal 记录不是保存授权", () => {
  it("a portable terminal succeeded record alone never writes the worktree prd.md", async () => {
    const c = makeCase();
    writeSupplies(c);
    writeFileSync(join(c.task, "facts.jsonl"), `${JSON.stringify({
      record_kind: "stage", task_id: c.id, stage: "build-prd", source: "portable-workflow",
      workflow_state: "succeeded", result_ref: "quality/evidence/decision-log-refs/talk/2026-12-14-001-prd-map.json",
    })}\n`);
    await expect(draft(c, "build-prd", prdBytes(MAP_ROWS))).rejects.toThrow(/PLANNING_SAVE_CONFIRMATION_MISSING/);
    expect(existsSync(targetOf(c)), "便携 terminal 记录被当成保存授权").toBe(false);
  });
});
