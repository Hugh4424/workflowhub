// P38 contract test — the checker's runtime-facing list, its failure semantics
// and the planning step 5/7 material-root judgment.
//
// ORACLE-P38-LIST:   the contract's 13 runtime symbols and the production call
//                    set are equal in both directions; the other 23 exports have
//                    no production import.
// ORACLE-P38-HEADER: the checker header keeps one contract pointer only.
// ORACLE-P38-PREFIX: the research-exit prefix「方案调研出口：」 is unchanged.
// ORACLE-P38-ROOT:   planning steps 5/7 name the material root before the
//                    research exit; an archive-shaped planning root is refused
//                    with「第 N 步：材料根…」, never with「方案调研出口：材料根」.
//
// The positive control is an isolated fixture (temp storage + createTask +
// initializeTaskStore + temp worktree `specs/<task_id>`); the archive-shaped
// planning root is the negative control only.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createTask } from "../../runtime/task/task-handle.mjs";
import { initializeTaskStore } from "../../runtime/task/task-store.mjs";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";
import { solutionResearchGateGaps } from "../../tools/cli/check-stage-steps.mjs";

const SOURCE_ROOT = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));
const CHECKER = join(SOURCE_ROOT, "tools/cli/check-stage-steps.mjs");
const CONTRACT = join(SOURCE_ROOT, "specs/api/contract.md");
const CONTRACT_HEADING = "## checker 与 runtime 的共享事实";
const CONTRACT_ANCHOR = "contract.md#checker-与-runtime-的共享事实";
const PROJECT = "workflowhub";

function listMjs(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) listMjs(full, out);
    else if (entry.isFile() && entry.name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

function exportNames(source) {
  return [...source.matchAll(/^export (?:async )?(?:function|const) ([A-Za-z_$][\w$]*)/gm)].map(match => match[1]);
}

function memberNames(source) {
  const body = /export function directionMaterialApi\(\) \{\s*return \{([\s\S]*?)\};/.exec(source)?.[1] ?? "";
  return body.split(",").map(entry => entry.split(":")[0].trim()).filter(Boolean);
}

function braceTokens(line) {
  const body = /\{([^{}]*)\}/.exec(line)?.[1] ?? "";
  return body.split(",").map(entry => entry.trim()).filter(Boolean);
}

// Real production set: the import/dynamic-import lines that mention this file,
// plus the destructures taken from directionMaterialApi() in those consumers.
// Nothing here is a hand-copied symbol list.
function productionSymbols() {
  const files = ["tools", "runtime", "skills"].flatMap(dir => listMjs(join(SOURCE_ROOT, dir)));
  const importLines = [];
  for (const file of files) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (/^import\s.*check-stage-steps|await import\(.*check-stage-steps/.test(line)) {
        importLines.push({ file, line });
      }
    }
  }
  const consumerFiles = [...new Set(importLines.map(entry => entry.file))];
  const top = new Set();
  const members = new Set();
  for (const { line } of importLines) {
    const target = /\.directionMaterialApi\(\)/.test(line) ? members : top;
    for (const token of braceTokens(line)) target.add(token);
  }
  for (const file of consumerFiles) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (/=\s*[^;]*directionMaterialApi\(\)/.test(line)) {
        for (const token of braceTokens(line)) members.add(token);
      }
    }
  }
  return { importLines, consumerFiles, top, members };
}


function functionBody(source, name) {
  const lines = source.split("\n");
  const start = lines.findIndex(line => new RegExp(`^(?:export )?(?:async )?function ${name}\\b`).test(line));
  if (start < 0) return null;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^(?:export )?(?:async )?function |^export (?:const|let|class|default) /.test(lines[index])) { end = index; break; }
  }
  return lines.slice(start, end).join("\n");
}

// Every listed symbol must open at the call point the contract writes: `file:line`
// names the line that contains the symbol, `file#function` names a function whose
// body contains it. A drifted/anchorless row fails here instead of passing the
// symbol-set check.
function assertCallAnchors(name, cell) {
  const source = readFileSync(CHECKER, "utf8");
  const anchors = [];
  let lastFile = null;
  for (const match of cell.matchAll(/`([^`]+)`/g)) {
    const raw = match[1];
    const relative = /^:([0-9]+)$/.exec(raw);
    if (relative && lastFile) { anchors.push({ file: lastFile, line: Number(relative[1]) }); continue; }
    const hash = /^([^\s#]+)#([A-Za-z_$][\w$]*)$/.exec(raw);
    if (hash) { anchors.push({ file: hash[1], fn: hash[2] }); lastFile = hash[1]; continue; }
    const lineRef = /^([^\s:]+\.mjs):([0-9]+)$/.exec(raw);
    if (lineRef) { anchors.push({ file: lineRef[1], line: Number(lineRef[2]) }); lastFile = lineRef[1]; }
  }
  expect(anchors.length, `${name} needs at least one call anchor`).toBeGreaterThan(0);
  for (const anchor of anchors) {
    const path = join(SOURCE_ROOT, anchor.file);
    if (anchor.fn) {
      const body = anchor.file === "tools/cli/check-stage-steps.mjs"
        ? functionBody(source, anchor.fn)
        : functionBody(readFileSync(path, "utf8"), anchor.fn);
      expect(body, `${name}: function ${anchor.fn} not found in ${anchor.file}`).not.toBeNull();
      expect(body.includes(name), `${name} must be called inside ${anchor.file}#${anchor.fn}`).toBe(true);
    } else {
      const lines = readFileSync(path, "utf8").split("\n");
      expect(anchor.line, `${name}: ${anchor.file}:${anchor.line} is outside the file`).toBeLessThanOrEqual(lines.length);
      expect(lines[anchor.line - 1].includes(name), `${name}: ${anchor.file}:${anchor.line} must contain the symbol`).toBe(true);
    }
  }
  return anchors.length;
}

function contractSection() {
  const lines = readFileSync(CONTRACT, "utf8").split("\n");
  const start = lines.findIndex(line => line.trim() === CONTRACT_HEADING);
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex(line => /^## /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function planningDecisionLog(choiceRef) {
  return `# controlled planning fixture

## 任务身份

- **任务类型**：规划任务（controlled fixture, never a real user reply）

## 原始需求

- one controlled planning fixture request.

## 级别与路线

Controlled fixture selection, never a real user reply.
用户选择：规划
原 ref：${choiceRef}

## 工作包与决定

- fixture only.

## 未决项

- fixture only.
`;
}

async function planningFixture({ taskId, workspace }) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p38-contract-")));
  const repo = join(root, "repo");
  const storage = join(root, "storage");
  mkdirSync(repo);
  mkdirSync(storage);
  git(repo, ["init", "-q", "-b", "main"]);
  writeFileSync(join(repo, "README.md"), "# controlled fixture\n");
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=fixture@example.invalid", "-c", "user.name=fixture", "commit", "-q", "-m", "fixture baseline"]);
  const head = git(repo, ["rev-parse", "HEAD"]);
  const task = await createTask({
    storageRoot: storage,
    manifest: {
      schema_version: "1.0.0", project_name: PROJECT, task_id: taskId,
      created_at: new Date().toISOString(), target_repo_root: repo,
      ...(workspace ? { workspace_mode: "existing", workspace_root: repo } : {}),
      baseline_commit: head, activation_cohort: "post", execution_mode: "per_invocation",
      record_model: "vnext-single-write", write_resolution_source: "config", issue_ids: [], inputs: {},
    },
  });
  await initializeTaskStore(task.taskPath, { taskId });
  const choiceRef = "quality/evidence/controlled-fixture/choice.json";
  mkdirSync(join(task.taskPath, "quality/evidence/controlled-fixture"), { recursive: true });
  writeFileSync(join(task.taskPath, choiceRef), `${JSON.stringify({ kind: "controlled-fixture-not-user-reply", selected: "planning" })}\n`);
  const materialRoot = join(repo, "specs", taskId);
  mkdirSync(materialRoot, { recursive: true });
  writeFileSync(join(materialRoot, "decision-log.md"), planningDecisionLog(choiceRef));
  writeFileSync(join(materialRoot, "spec.md"), "# Controlled planning specification\n\n## 功能需求\n\n- FR-001 fixture only.\n\n## 验收流程\n\n- AC-001 fixture only.\n\n## 测试标准\n\n- fixture only.\n\n## 架构边界\n\n- fixture only.\n");
  // Same planning shape, but living under specs/archive/: negative control only.
  const archiveRoot = join(repo, "specs/archive", taskId);
  mkdirSync(archiveRoot, { recursive: true });
  writeFileSync(join(archiveRoot, "decision-log.md"), planningDecisionLog(choiceRef));
  return { root, repo, task, materialRoot, archiveRoot, head, taskId };
}

function runChecker(fixture, materialRoot, step) {
  const result = spawnSync(process.execPath, [
    CHECKER, "--stage=make-decision", `--step=${step}`, "--card",
    `--task-path=${fixture.task.taskPath}`, `--material-root=${materialRoot}`,
    `--commit=${fixture.head}`, "--json",
  ], { cwd: SOURCE_ROOT, encoding: "utf8", timeout: 60000 });
  // The checker prints report gaps to stdout; both streams are joined so a
  // regression that moves the refusal to stderr is still caught.
  return { status: result.status, output: `${result.stdout ?? ""}${result.stderr ?? ""}`, json: (() => {
    try { return JSON.parse(result.stdout); } catch { return null; }
  })() };
}

describe("P38 checker/runtime shared facts", () => {
  it("ORACLE-P38-LIST keeps the contract list equal to the production call set", () => {
    const source = readFileSync(CHECKER, "utf8");
    const section = contractSection();
    expect(section, `${CONTRACT_HEADING} must exist in specs/api/contract.md`).not.toBeNull();
    const listed = [...section.matchAll(/^\| `([^`]+)`/gm)].map(match => match[1]);
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.length).toBe(13);
    // Each row's second cell is its call-point cell: every one must open.
    const rows = section.split("\n").filter(line => /^\| `/.test(line))
      .map(line => line.split("|").slice(1, -1).map(cell => cell.trim()));
    expect(rows.length).toBe(13);
    let anchorCount = 0;
    for (const [rawName, callCell] of rows) anchorCount += assertCallAnchors(rawName.replace(/`/g, ""), callCell);
    expect(anchorCount).toBeGreaterThanOrEqual(13);
    const { importLines, consumerFiles, top, members } = productionSymbols();
    expect(consumerFiles.length).toBe(4);
    expect(importLines.length).toBe(7);
    const allExports = exportNames(source);
    const allMembers = memberNames(source);
    const productionTop = [...top].filter(name => allExports.includes(name)).sort();
    const productionMembers = [...members].filter(name => allMembers.includes(name)).sort();
    expect(productionTop.length).toBe(6);
    expect(productionMembers.length).toBe(7);
    expect([...listed].sort()).toEqual([...productionTop, ...productionMembers].sort());
    // No hand-copied or test-seam symbol: every other export has zero production
    // import/destructure mention.
    for (const name of allExports.filter(name => !listed.includes(name))) {
      const pattern = new RegExp(`\\b${name}\\b`);
      expect(importLines.filter(entry => pattern.test(entry.line)), `${name} must not be imported by production`).toEqual([]);
    }
    for (const name of allMembers.filter(name => !listed.includes(name))) {
      expect(members.has(name), `${name} must not be destructured by production`).toBe(false);
    }
    // The listed names are the only checker symbols backticked in the section.
    for (const name of [...allExports, ...allMembers].filter(name => !listed.includes(name))) {
      expect(section.includes(`\`${name}\``), `${name} must not be listed in the contract`).toBe(false);
    }
    expect(section).toMatch(/GAP_CODES_INVALID/);
    expect(section).toMatch(/GAP_CODE_UNREGISTERED/);
  });

  it("ORACLE-P38-HEADER keeps one pointer and no copied list", () => {
    const source = readFileSync(CHECKER, "utf8");
    const head = source.split("\n").slice(0, 40).join("\n");
    const pointers = head.match(new RegExp(CONTRACT_ANCHOR.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) ?? [];
    expect(pointers.length).toBe(1);
    const section = contractSection();
    const listed = [...section.matchAll(/^\| `([^`]+)`/gm)].map(match => match[1]);
    expect(listed.length).toBe(13);
    for (const name of listed) expect(head.includes(name), `${name} must not be copied into the header`).toBe(false);
    expect(head).toMatch(/Step-gate judgment plus report/);
    expect(readFileSync(CONTRACT, "utf8")).toContain(CONTRACT_HEADING);
  });


  it("ORACLE-P38-PREFIX keeps content gaps unprefixed", () => {
    // Early exits (root/ownership/decision-log unreadable) carry the research
    // prefix; content gaps do not. The contract must not teach callers to
    // classify by prefix.
    const gaps = solutionResearchGateGaps({
      taskPath: null, materialRoot: "/tmp",
      decisionText: "## 方案调研与确认\n\n- **结论**：认可当稿\n",
    });
    expect(gaps.length).toBeGreaterThan(0);
    expect(gaps.some(gap => gap.startsWith("方案调研出口"))).toBe(false);
    expect(gaps.join("\n")).toContain("「题面」空缺");
  });

  it("ORACLE-P38-ROOT names the planning material root and keeps the research prefix", async () => {
    const fixture = await planningFixture({ taskId: "p38-contract-workspace", workspace: true });
    try {
      const level = runFinalChainCheck({ taskPath: fixture.task.taskPath, materialRoot: fixture.materialRoot, workflowRoot: SOURCE_ROOT }).level;
      expect(level.value).toBe("planning");
      expect(level.declared).toBe(true);
      for (const step of [5, 7]) {
        const positive = runChecker(fixture, fixture.materialRoot, step);
        expect(positive.json, `step ${step} positive report must parse`).not.toBeNull();
        expect(positive.output).toContain("派包前置");
        expect(positive.output).not.toContain("材料根不属于当前任务");
        expect(positive.output).not.toContain("材料根不是 specs/");
        const negative = runChecker(fixture, fixture.archiveRoot, step);
        expect(negative.status, `step ${step} archive root must exit non-zero`).not.toBe(0);
        expect(negative.output).toContain(`第 ${step} 步：材料根`);
        expect(negative.output).not.toContain("方案调研出口：材料根");
        expect(negative.output).not.toContain("研究出口未过");
      }
      // The research exit keeps its old prefix for the same archive root.
      const ownership = solutionResearchGateGaps({ taskPath: fixture.task.taskPath, materialRoot: fixture.archiveRoot });
      expect(ownership[0].startsWith("方案调研出口：")).toBe(true);
      expect(ownership[0]).toContain("材料根不属于当前任务");
    } finally {
      rmSync(fixture.root, { recursive: true, force: true });
    }
  }, 120000);

  it("ORACLE-P38-PREFIX keeps the shape refusal under the research prefix for legacy tasks", async () => {
    const fixture = await planningFixture({ taskId: "p38-contract-legacy", workspace: false });
    try {
      const level = runFinalChainCheck({ taskPath: fixture.task.taskPath, materialRoot: fixture.materialRoot, workflowRoot: SOURCE_ROOT }).level;
      expect(level.value).toBe("planning");
      const shape = solutionResearchGateGaps({ taskPath: fixture.task.taskPath, materialRoot: fixture.archiveRoot });
      expect(shape[0].startsWith("方案调研出口：")).toBe(true);
      expect(shape[0]).toContain("材料根不是 specs/p38-contract-legacy 形状");
      // The legacy task's material root itself is accepted (shape + common dir).
      expect(solutionResearchGateGaps({ taskPath: fixture.task.taskPath, materialRoot: fixture.materialRoot }).join("\n")).not.toContain("材料根不属于当前任务");
    } finally {
      rmSync(fixture.root, { recursive: true, force: true });
    }
  }, 120000);
});
