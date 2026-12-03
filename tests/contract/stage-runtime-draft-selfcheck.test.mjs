// P21/T002 — ORACLE-P21-PRODUCT-PATH 的拒绝面：N-018「没核过就交不出去」。
// 公共材料发布路由 `run --action=draft` 在被发布草稿已经存在、且本次字节与旧字节不同时，
// 必须有对应的自核原件：没有就拒 SELFCHECK_MISSING，有但对不上字节就拒 SELFCHECK_STALE。
// 首发布不触发此门：那时还没有可核的正文。本文件只证「覆盖发布会被自核门拦住」。
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createTask } from "../../runtime/task/task-handle.mjs";
import { initializeTaskStore } from "../../runtime/task/task-store.mjs";

const taskId = "draft-selfcheck";
const cliPath = fileURLToPath(new URL("../../tools/cli/stage-runtime.mjs", import.meta.url));
const roots = [];
test.after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });

const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

async function fixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "workflowhub-draft-selfcheck-")));
  roots.push(root);
  const repo = join(root, "repo");
  const worktree = join(root, "worktree");
  const storage = join(root, "storage");
  const home = join(root, "home");
  for (const path of [repo, storage, home]) mkdirSync(path);
  git(repo, ["init", "-q", "-b", "main"]);
  git(repo, ["config", "user.name", "WorkflowHub Tests"]);
  git(repo, ["config", "user.email", "tests@workflowhub.local"]);
  git(repo, ["commit", "--allow-empty", "-qm", "baseline"]);
  git(repo, ["worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, worktree, "main"]);
  const task = await createTask({
    storageRoot: storage,
    manifest: {
      schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId,
      created_at: "2026-09-27T00:00:00.000Z", target_repo_root: repo,
      workspace_mode: "existing", workspace_root: worktree, activation_cohort: "post",
      execution_mode: "per_invocation", record_model: "vnext-single-write", issue_ids: [], inputs: {},
    },
  });
  await initializeTaskStore(task.taskPath, { taskId });
  const materialRoot = join(worktree, "specs", taskId);
  mkdirSync(join(materialRoot, "phases"), { recursive: true });
  writeFileSync(join(materialRoot, "decision-log.md"), "## 任务身份\n\n- **任务类型**：普通任务\n");
  writeFileSync(join(materialRoot, "spec.md"), "# Current post specification\r\n");
  writeFileSync(join(materialRoot, "phases", "index.md"),
    "## Execution Index\n\n| phase | authority ref |\n| --- | --- |\n| `P1` | `phases/P1.md` |\n");
  // 自核门按任务启用：这个目录一存在，本阶段的覆盖发布就必须带自核原件。
  // 首发布仍放行（写卡技能第 6 步先发布、第 7 步才自核）。
  mkdirSync(join(task.taskPath, "quality", "evidence", "build-plan", "selfcheck"), { recursive: true });
  return { root, worktree, storage, home, task, materialRoot };
}

function draft(f, source, name = "phases/P1.md") {
  return spawnSync(process.execPath, [
    cliPath, "run", "--action=draft", "--stage=build-plan", "--project=workflowhub",
    `--task=${taskId}`, `--task-path=${f.task.taskPath}`, `--name=${name}`, `--input=${source}`,
  ], {
    cwd: f.worktree,
    env: { ...process.env, HOME: f.home, XDG_CONFIG_HOME: join(f.home, ".config"), WORKFLOWHUB_TASK_DIR: f.storage },
    encoding: "utf8", timeout: 30000,
  });
}

function sourceFile(f, name, body) {
  const path = join(f.worktree, name);
  writeFileSync(path, body);
  return path;
}

function selfcheckPath(f, name = "phases/P1.md") {
  return join(f.task.taskPath, "quality", "evidence", "build-plan", "selfcheck",
    `${name.replace(/[^A-Za-z0-9._-]+/g, "-")}.selfcheck.json`);
}

function writeSelfcheck(f, bytes, name = "phases/P1.md") {
  const path = selfcheckPath(f, name);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, JSON.stringify({
    material: name,
    material_sha256: createHash("sha256").update(bytes).digest("hex"),
    checked_at: "2026-12-04T00:00:00.000Z",
    owner: "p21-writer",
  }, null, 2) + "\n");
  return path;
}

test("P21 自核门：覆盖发布草稿没有自核原件必须拒 SELFCHECK_MISSING", async () => {
  const f = await fixture();
  const first = sourceFile(f, "p1-v1.md", "# Phase P1\n\n第一版正文。\n");
  const created = draft(f, first);
  assert.equal(created.status, 0, `首发布必须放行（那时还没有可核的正文）：${created.stderr}`);

  const second = sourceFile(f, "p1-v2.md", "# Phase P1\n\n第二版正文，已改写。\n");
  const rejected = draft(f, second);
  assert.notEqual(rejected.status, 0, "没有自核原件仍覆盖发布即失败");
  assert.match(rejected.stderr, /SELFCHECK_MISSING/);
  assert.ok(rejected.stderr.includes(selfcheckPath(f)), "拒绝必须给出自核原件的期望路径");
  assert.equal(readFileSync(join(f.materialRoot, "phases", "P1.md"), "utf8"), "# Phase P1\n\n第一版正文。\n",
    "被拒的发布不得改写已发布正文");
});

test("P21 自核门：自核之后又改正文再发布必须拒 SELFCHECK_STALE", async () => {
  const f = await fixture();
  const v1 = "# Phase P1\n\n第一版正文。\n";
  const first = sourceFile(f, "p1-v1.md", v1);
  assert.equal(draft(f, first).status, 0, "首发布必须放行");
  writeSelfcheck(f, Buffer.from(v1));

  const v2 = "# Phase P1\n\n第一版正文但换了一个字。\n";
  const second = sourceFile(f, "p1-v2.md", v2);
  const rejected = draft(f, second);
  assert.notEqual(rejected.status, 0, "自核原件与待发布字节不一致仍发布即失败");
  assert.match(rejected.stderr, /SELFCHECK_STALE/);
  assert.ok(rejected.stderr.includes(selfcheckPath(f)), "拒绝必须给出自核原件的期望路径");
  assert.equal(readFileSync(join(f.materialRoot, "phases", "P1.md"), "utf8"), v1, "被拒的发布不得改写已发布正文");

  writeSelfcheck(f, Buffer.from(v2));
  const accepted = draft(f, second);
  assert.equal(accepted.status, 0, `自核字节与待发布字节一致时必须放行：${accepted.stderr}`);
});
