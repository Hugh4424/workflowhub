// P9/T031 — ORACLE-P9-COST-READING / legacy-ledger-migration.
// A seven-line human cost summary is preserved byte for byte in a notes file, a
// strict 27-column ledger is published with an atomic header only, and a real row
// can then be recorded and read back. Bad ledgers stay bad.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ENTRY = join(REPO, "tools/cli/measure-main-agent-cost.mjs");
const FIXTURE = join(REPO, "tests/fixtures/main-agent-cost/dsh-v4.jsonl");
const HEADER = "| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |";
const LEGACY = [
  "# 主会话成本（近似）",
  "",
  "任务三：build-code 阶段。",
  "- 活动分钟：约 95",
  "- 命令数：约 40",
  "- 外部等待：约 12 分钟",
  "",
].join("\n");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `fixture git ${args.join(" ")}: ${result.stderr}`);
}
function setup(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p9-cost-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const main = join(root, "target"), workspace = join(root, "task-workspace"), storage = join(root, "storage");
  const taskPath = join(storage, "Projects/p9-project/tasks/p9-cost-task");
  mkdirSync(main);
  git(main, ["init", "-q", "-b", "main"]);
  git(main, ["config", "user.email", "fixture@test.invalid"]);
  git(main, ["config", "user.name", "P9 cost fixture"]);
  git(main, ["commit", "--allow-empty", "-qm", "fixture"]);
  git(main, ["worktree", "add", "-qb", "task/p9-project/p9-cost-task", workspace]);
  mkdirSync(taskPath, { recursive: true });
  writeFileSync(join(taskPath, "task.json"), `${JSON.stringify({
    schema_version: "1.0.0", project_name: "p9-project", task_id: "p9-cost-task",
    created_at: "2026-11-27T00:00:00.000Z", target_repo_root: main, activation_cohort: "post",
    execution_mode: "per_invocation", record_model: "vnext-single-write", workspace_mode: "existing",
    workspace_root: workspace, issue_ids: [], inputs: {},
  })}\n`);
  writeFileSync(join(taskPath, "facts.jsonl"), "");
  const materials = join(workspace, "specs/p9-cost-task");
  mkdirSync(join(materials, "phases"), { recursive: true });
  writeFileSync(join(materials, "decision-log.md"), "decision\n");
  writeFileSync(join(materials, "spec.md"), "spec\n");
  writeFileSync(join(materials, "phases/index.md"), "## Execution Index\n| Phase | Authority ref |\n| --- | --- |\n| `P1` | `phases/P1.md` |\n");
  writeFileSync(join(materials, "phases/P1.md"), "phase\n");
  const records = readFileSync(FIXTURE, "utf8").trim().split("\n").map(JSON.parse);
  records[0].cwd = workspace;
  const session = join(root, "session.v4.jsonl");
  writeFileSync(session, `${records.map((record) => JSON.stringify(record)).join("\n")}\n`);
  const env = {
    ...process.env, HOME: join(root, "home"), XDG_CONFIG_HOME: join(root, "config"),
    WORKFLOWHUB_TASK_DIR: storage, DSH_HOME: join(root, "dsh"), DSH_SESSION_ID: "",
    CODEX_HOME: join(root, "codex"), CODEX_THREAD_ID: "", CODEX_SESSION_ID: "",
  };
  mkdirSync(env.HOME);
  mkdirSync(env.XDG_CONFIG_HOME);
  return { root, workspace, taskPath, session, env, ledger: join(taskPath, "main-agent-cost.md"), notes: join(taskPath, "main-agent-cost-notes.md") };
}
function run(f, argv) {
  assert.ok(existsSync(ENTRY), "TARGET_ENTRY: tools/cli/measure-main-agent-cost.mjs 必须存在");
  return spawnSync(process.execPath, [ENTRY, ...argv], { cwd: f.workspace, env: f.env, encoding: "utf8", timeout: 20000 });
}
const ARGS = ["--project=p9-project", "--task=p9-cost-task", "--stage=build-code"];
const record = (f) => run(f, [...ARGS, "--record", `--session=${f.session}`, `--start-ref=${f.session}#seq=9`]);
const migrate = (f) => run(f, [...ARGS, "--migrate"]);
const read = (f, extra = []) => run(f, [...ARGS, "--read", ...extra]);
function seedLegacy(f) {
  writeFileSync(f.ledger, LEGACY);
  return sha(readFileSync(f.ledger));
}
function rowCount(raw) {
  return raw.split("\n").filter((line) => line.startsWith("| 2")).length;
}

test("legacy-ledger-migration: 旧摘要第一次 --record 退 LEDGER_MIGRATION_REQUIRED 且字节不变", (t) => {
  const f = setup(t);
  const before = seedLegacy(f);
  const result = record(f);
  assert.equal(result.status, 1, `旧摘要必须被拒；stdout=${result.stdout}`);
  assert.match(result.stderr, /LEDGER_MIGRATION_REQUIRED/u);
  assert.match(result.stderr, /--migrate/u, "必须打印 --migrate 命令");
  assert.equal(sha(readFileSync(f.ledger)), before, "拒发不得写任何字节");
  assert.equal(existsSync(f.notes), false, "拒发不得先写 notes");
});

test("legacy-ledger-migration: --migrate 原样保全旧字节并只发固定表头", (t) => {
  const f = setup(t);
  const before = seedLegacy(f);
  const result = migrate(f);
  assert.equal(result.status, 0, `迁移失败：${result.stderr}`);
  assert.equal(sha(readFileSync(f.notes)), before, "notes 必须与旧摘要逐字节相同");
  const ledger = readFileSync(f.ledger, "utf8");
  assert.equal(ledger.split("\n")[0], HEADER, "账本首行必须是固定表头");
  assert.equal(ledger.split("\n")[1].split("|").slice(1, -1).length, 27, "第二行必须是 27 列分隔行");
  assert.equal(rowCount(ledger), 0, "迁移不得写数据行");
  assert.match(ledger.split("\n")[1], /^\|(?:\s*-{3,}\s*\|){27}$/u);
});

test("legacy-ledger-migration: 迁移后 --record 追加真实行并可 --read 读回六项", (t) => {
  const f = setup(t);
  seedLegacy(f);
  assert.equal(migrate(f).status, 0);
  const result = record(f);
  assert.equal(result.status, 0, `迁移后记录失败：${result.stderr}`);
  const ledger = readFileSync(f.ledger, "utf8");
  assert.equal(rowCount(ledger), 1, "必须追加恰好一行");
  const readback = read(f);
  assert.equal(readback.status, 0, `--read 失败：${readback.stderr}`);
  const value = JSON.parse(readback.stdout);
  assert.equal(value.stage, "build-code");
  assert.match(value.from, /^\d{4}-\d\d-\d\dT/u);
  assert.match(value.until, /^\d{4}-\d\d-\d\dT/u);
  assert.equal(typeof value.activity_minutes, "number");
  assert.equal(typeof value.command_calls, "number");
  assert.ok(Object.hasOwn(value, "external_wait_minutes"), "必须给外部等待");
  assert.equal(typeof value.input_tokens, "number");
  assert.equal(typeof value.output_tokens, "number");
  assert.equal(typeof value.steps, "number");
  assert.equal(typeof value.subagent_calls, "number");
  assert.match(value.row_ref, /^main-agent-cost\.md#L3$/u);
  assert.equal(value.budget, "not_reported", "缺来源的预算必须写 not_reported，不填 0");
  assert.match(String(value.budget_owner), /lead|owner/u);
});

test("legacy-ledger-migration: 缺账本退 COST_LEDGER_MISSING，只有表头退 COST_LEDGER_EMPTY", (t) => {
  const f = setup(t);
  const missing = read(f);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /COST_LEDGER_MISSING/u);
  writeFileSync(f.ledger, `${HEADER}\n| ${Array(27).fill("---").join(" | ")} |\n`);
  const empty = read(f);
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /COST_LEDGER_EMPTY/u);
});

test("legacy-ledger-migration: 坏账本不被迁移洗成好账本", (t) => {
  const f = setup(t);
  for (const body of [
    `\uFEFF${HEADER}\n| ${Array(27).fill("---").join(" | ")} |\n`,
    `${HEADER}\n| --- |\n`,
    `${HEADER}\n| ${Array(27).fill("---").join(" | ")} |\n| 2026-11-29T00:00:00.000Z | build-code | 短行 |\n`,
    "| 错的表头 | 阶段 |\n| --- | --- |\n",
  ]) {
    writeFileSync(f.ledger, body);
    const result = record(f);
    assert.equal(result.status, 1, `坏账本必须退非零：${JSON.stringify(body.slice(0, 20))}`);
    assert.match(result.stderr, /ledger_format_invalid/u, `坏账本必须退 ledger_format_invalid：${result.stderr}`);
    assert.equal(existsSync(f.notes), false, "坏账本不得生成 notes");
  }
});

test("legacy-ledger-migration: 中途失败后同一 --migrate 重试成功且 notes 不重写", (t) => {
  const f = setup(t);
  const before = seedLegacy(f);
  assert.equal(migrate(f).status, 0);
  const notesBytes = readFileSync(f.notes);
  const ledgerAfterFirst = readFileSync(f.ledger);
  const retry = migrate(f);
  assert.equal(retry.status, 0, `同一命令重试必须成功：${retry.stderr}`);
  assert.equal(sha(readFileSync(f.notes)), sha(notesBytes), "重试不得重写 notes");
  assert.equal(readFileSync(f.notes).equals(Buffer.from(LEGACY)), true);
  assert.equal(sha(readFileSync(f.notes)), before);
  assert.equal(readFileSync(f.ledger).equals(ledgerAfterFirst), true, "重试不得再改账本");
  assert.equal(rowCount(readFileSync(f.ledger, "utf8")), 0);
});

test("legacy-ledger-migration: notes 与旧摘要不同时停 LEDGER_MIGRATION_CONFLICT 并保留两份原件", (t) => {
  const f = setup(t);
  seedLegacy(f);
  writeFileSync(f.notes, "# 另一份旧摘要\n\n被改过的字节\n");
  const notesBefore = readFileSync(f.notes);
  const ledgerBefore = readFileSync(f.ledger);
  const result = migrate(f);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /LEDGER_MIGRATION_CONFLICT/u);
  assert.equal(readFileSync(f.notes).equals(notesBefore), true, "冲突时不得覆盖 notes");
  assert.equal(readFileSync(f.ledger).equals(ledgerBefore), true, "冲突时不得覆盖账本");
  assert.match(result.stderr, /保留|两份|both/u, "必须说明两份原件都保留");
});
