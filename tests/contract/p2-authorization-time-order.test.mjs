// 包 2（P2）授权时间序合同（vitest）。本文件是新用例的唯一位置；
// 冻结的 tests/contract/narrow-tool-git-authorize.test.mjs 不改，作 23 条回归门。
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { consume, record } from "../../runtime/interface/git-authorize.mjs";
import { openTask } from "../../runtime/task/task-handle.mjs";

const ORIGINAL_CWD = process.cwd();
const roots = [];
const T0 = Date.parse("2026-12-07T00:00:00.000Z");

const git = (cwd, args) =>
  execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

function tempRoot(prefix) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  roots.push(root);
  return root;
}

const rejection = (promise) => promise.then(() => null, (error) => error);

/** 递归列出目录下全部文件（排除 .git 内部），用于发现新落盘的授权记录。 */
function walkFiles(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, acc);
    else acc.push(path);
  }
  return acc;
}

/** 建临时 git 仓库并 chdir 进去；记录落盘位置相对 cwd，与现有夹具同形。 */
function useGitRepo() {
  const root = tempRoot("wh-p2-time-order-");
  const repo = join(root, "repo");
  mkdirSync(repo);
  git(repo, ["init", "-q", "-b", "main"]);
  git(repo, ["config", "user.name", "WorkflowHub tests"]);
  git(repo, ["config", "user.email", "tests@workflowhub.local"]);
  writeFileSync(join(repo, "README.md"), "baseline\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-qm", "baseline"]);
  process.chdir(repo);
  return repo;
}

/** 临时 task 目录：build-code 阶段授权需要 task manifest 绑定。 */
function useTaskRepo() {
  const repo = useGitRepo();
  const task = join(dirname(repo), "Projects", "owned", "tasks", "current");
  mkdirSync(task, { recursive: true });
  writeFileSync(join(task, "task.json"), JSON.stringify({
    schema_version: "1.0.0", project_name: "owned", task_id: "current",
    target_repo_root: repo, workspace_mode: "existing", workspace_root: repo, activation_cohort: "post",
  }));
  return { repo, task, dir: join(task, "quality", "evidence", "git-authorizations") };
}

/** 只冻结 Date，保留 lock 重试用的 setTimeout 与 performance.now。 */
function freezeAt(ms) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(ms));
}

/** 每取一次当前时刻就前进 1ms 的时钟：用来区分「比较取一次、落盘又取一次」。 */
function stubTickingClock(startMs) {
  const RealDate = Date;
  let ticks = 0;
  class TickingDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) { super(startMs + ticks); ticks += 1; } else super(...args);
    }
    static now() { const value = startMs + ticks; ticks += 1; return value; }
  }
  vi.stubGlobal("Date", TickingDate);
  return () => ticks;
}

afterEach(() => {
  vi.useRealTimers();
  process.chdir(ORIGINAL_CWD);
  while (roots.length) rmSync(roots.pop(), { recursive: true, force: true });
});

const consumedFiles = (dir) => readdirSync(dir).filter((name) => name.includes("consumed-"));

describe("P2 T001 授权创建时间与消费时间（ORACLE-AUTH-TIME-ORDER）", () => {
  it("ORACLE-AUTH-TIME-ORDER AUTHORIZATION_CREATED_AFTER_CONSUMPTION 晚于消费创建的授权被拒，且不写消费件、grant 字节不变、performWrite 未调用", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "late-grant" });
    const grantBytes = readFileSync(grant);
    freezeAt(T0 - 60 * 60 * 1000); // grant 的 created_at 落在消费之后 1 小时
    const before = walkFiles(repo).sort();
    const requests = [];
    const error = await rejection(consume({
      operation: "commit", stepId: "late-step", performWrite: async (request, actual) => {
        requests.push(request.path); return actual();
      },
    }));
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("AUTHORIZATION_CREATED_AFTER_CONSUMPTION");
    expect(error.message).toContain(grant);
    expect(error.message).toContain("created_at");
    expect(error.message).toContain("consumed_at");
    expect(error.message).toContain("action not started");
    expect(walkFiles(repo).sort()).toEqual(before);
    expect(consumedFiles(dirname(grant))).toEqual([]);
    expect(readFileSync(grant)).toEqual(grantBytes);
    expect(requests).toEqual([]);
  });

  it("创建时刻与消费时刻相等时放行，且 consumed_at 与比较值同源（单次取时刻）", async () => {
    useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "equal-grant" });
    const grantBytes = readFileSync(grant);
    // 改用每次取时刻都前进 1ms 的时钟：锁 owner 先取一次（T0），比较与落盘必须共用
    // 下一次（T0+1）；若实现比较后再取一次写 consumed_at，读数会是 T0+2 而红。
    vi.useRealTimers();
    stubTickingClock(T0);
    try {
      const consumed = await consume({ operation: "commit", stepId: "equal-step" });
      expect(consumed.authorization_ref).toBe(grant);
      expect(consumed.consumed_at).toBe(new Date(T0 + 1).toISOString());
      expect(JSON.parse(readFileSync(consumed.path, "utf8")).consumed_at).toBe(consumed.consumed_at);
      expect(readFileSync(grant)).toEqual(grantBytes);
    } finally { vi.unstubAllGlobals(); }
  });

  it("AUTHORIZATION_CREATED_AFTER_CONSUMPTION 授权创建只比消费晚 1 毫秒即拒绝", async () => {
    const repo = useGitRepo();
    freezeAt(T0 + 1);
    await record({ operation: "commit", confirmationRef: "one-ms-grant" });
    freezeAt(T0);
    const before = consumedFiles(join(repo, "quality", "authorizations")).length;
    const error = await rejection(consume({ operation: "commit", stepId: "one-ms" }));
    expect(error?.code).toBe("AUTHORIZATION_CREATED_AFTER_CONSUMPTION");
    expect(consumedFiles(join(repo, "quality", "authorizations")).length).toBe(before);
  });

  it("非法 created_at 报 AUTHORIZATION_RECORD_INVALID 且不写消费件", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "bad-time" });
    const value = JSON.parse(readFileSync(grant, "utf8"));
    value.created_at = "not-a-date";
    writeFileSync(grant, JSON.stringify(value));
    const error = await rejection(consume({ operation: "commit", stepId: "bad-time" }));
    expect(error?.code).toBe("AUTHORIZATION_RECORD_INVALID");
    expect(consumedFiles(join(repo, "quality", "authorizations"))).toEqual([]);
  });

  it("同一步骤重放返回原回执、不新写、不改 grant（幂等保持）", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "retry-grant" });
    const grantBytes = readFileSync(grant);
    const first = await consume({ operation: "commit", stepId: "same-step" });
    const consumedBytes = readFileSync(first.path);
    freezeAt(T0 + 5_000);
    const before = walkFiles(repo).sort();
    const retry = await consume({ operation: "commit", stepId: "same-step" });
    expect(retry).toEqual(first);
    expect(readFileSync(first.path)).toEqual(consumedBytes);
    expect(readFileSync(grant)).toEqual(grantBytes);
    expect(walkFiles(repo).sort()).toEqual(before);
  });

  it("build-code 持续授权跨 HEAD 仍成功，consumed 记每次真实 HEAD", async () => {
    const { repo, dir } = useTaskRepo();
    freezeAt(T0);
    const authorizationRef = await record({ operation: "commit", confirmationRef: "owned-reply", phase: "build-code", dir });
    const first = await consume({ operation: "commit", stepId: "first", phase: "build-code", authorizationRef, dir });
    expect(first.head).toBe(git(repo, ["rev-parse", "HEAD"]));
    writeFileSync(join(repo, "README.md"), "next\n");
    git(repo, ["add", "README.md"]);
    git(repo, ["commit", "-qm", "next"]);
    freezeAt(T0 + 60_000);
    const second = await consume({ operation: "commit", stepId: "second", phase: "build-code", authorizationRef, dir });
    expect(second.head).toBe(git(repo, ["rev-parse", "HEAD"]));
    expect(second.head).not.toBe(first.head);
    expect(second.authorization_ref).toBe(authorizationRef);
  });

  it("无 phase 授权在 HEAD 变化后仍报 AUTHORIZATION_HEAD_MISMATCH（严格原提交匹配保持）", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    await record({ operation: "commit", confirmationRef: "head-locked" });
    writeFileSync(join(repo, "change.md"), "new head\n");
    git(repo, ["add", "."]);
    git(repo, ["commit", "-qm", "move head"]);
    freezeAt(T0 + 60_000);
    const error = await rejection(consume({ operation: "commit", stepId: "moved" }));
    expect(error?.code).toBe("AUTHORIZATION_HEAD_MISMATCH");
    expect(consumedFiles(join(repo, "quality", "authorizations"))).toEqual([]);
  });
});

describe("P2 T004 动作开始时间（ORACLE-AUTH-ACTION-START）", () => {
  const iso = (ms) => new Date(ms).toISOString();

  it("ORACLE-AUTH-ACTION-START AUTHORIZATION_CREATED_AFTER_ACTION_START 授权创建晚于动作开始时被拒，且不写消费件、grant 字节不变、performWrite 未调用", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "after-action" });
    const grantBytes = readFileSync(grant);
    const actionStartedAt = iso(T0 - 60 * 60 * 1000); // 动作早在授权创建前 1 小时已开始
    freezeAt(T0 + 60 * 60 * 1000); // 消费时刻晚于授权创建，T001 不触发，隔离 T004
    const before = walkFiles(repo).sort();
    const requests = [];
    const error = await rejection(consume({
      operation: "commit", stepId: "after-action", actionStartedAt,
      performWrite: async (request, actual) => { requests.push(request.path); return actual(); },
    }));
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("AUTHORIZATION_CREATED_AFTER_ACTION_START");
    expect(error.message).toContain(grant);
    expect(error.message).toContain("created_at");
    expect(error.message).toContain("action_started_at");
    expect(error.message).toContain("authorization created after action start");
    expect(walkFiles(repo).sort()).toEqual(before);
    expect(consumedFiles(join(repo, "quality", "authorizations"))).toEqual([]);
    expect(readFileSync(grant)).toEqual(grantBytes);
    expect(requests).toEqual([]);
  });

  it("动作开始晚于授权创建时成功，consumed 含 action_started_at 且只多这一个字段", async () => {
    useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "action-after-grant" });
    const actionStartedAt = iso(T0 + 60 * 60 * 1000);
    freezeAt(T0 + 2 * 60 * 60 * 1000);
    const consumed = await consume({ operation: "commit", stepId: "action-after-grant", actionStartedAt });
    expect(consumed.authorization_ref).toBe(grant);
    expect(consumed.action_started_at).toBe(actionStartedAt);
    const receipt = JSON.parse(readFileSync(consumed.path, "utf8"));
    expect(receipt.action_started_at).toBe(actionStartedAt);
    expect(Object.keys(receipt).sort()).toEqual(["action_started_at", "authorization_ref", "consumed_at", "operation", "step_id"]);
  });

  it("动作开始与授权创建相等时放行", async () => {
    useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "equal-start" });
    const consumed = await consume({ operation: "commit", stepId: "equal-start", actionStartedAt: iso(T0) });
    expect(consumed.authorization_ref).toBe(grant);
    expect(consumed.action_started_at).toBe(iso(T0));
  });

  it("不传 actionStartedAt 时行为与 T001 一致，且 consumed 不带 action_started_at", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    await record({ operation: "commit", confirmationRef: "no-action-time" });
    freezeAt(T0 - 60 * 60 * 1000); // 无动作开始时间时只由消费时刻判：晚授权仍拒
    const late = await rejection(consume({ operation: "commit", stepId: "late-only" }));
    expect(late?.code).toBe("AUTHORIZATION_CREATED_AFTER_CONSUMPTION");
    freezeAt(T0 + 60 * 60 * 1000);
    const consumed = await consume({ operation: "commit", stepId: "no-action-time" });
    expect(consumed).not.toHaveProperty("action_started_at");
    expect(consumedFiles(join(repo, "quality", "authorizations")).length).toBe(1);
  });

  it("把消费时刻当动作开始时间传入不触发 T004（两个检查不是一件事）", async () => {
    useGitRepo();
    freezeAt(T0);
    const grant = await record({ operation: "commit", confirmationRef: "consumed-as-start" });
    const consumedAtMs = T0 + 60 * 60 * 1000;
    freezeAt(consumedAtMs);
    const consumed = await consume({ operation: "commit", stepId: "consumed-as-start", actionStartedAt: iso(consumedAtMs) });
    expect(consumed.authorization_ref).toBe(grant);
    expect(consumed.action_started_at).toBe(iso(consumedAtMs));
  });

  it("非法 actionStartedAt 报 AUTHORIZATION_RECORD_INVALID 且不写消费件", async () => {
    const repo = useGitRepo();
    freezeAt(T0);
    await record({ operation: "commit", confirmationRef: "bad-action-time" });
    const error = await rejection(consume({ operation: "commit", stepId: "bad-action-time", actionStartedAt: "not-a-date" }));
    expect(error?.code).toBe("AUTHORIZATION_RECORD_INVALID");
    expect(consumedFiles(join(repo, "quality", "authorizations"))).toEqual([]);
  });

  it("AUTHORIZATION_CREATED_AFTER_ACTION_START TaskHandle.consumeGitAuthorization 原样透传 actionStartedAt", async () => {
    const { repo, task, dir } = useTaskRepo();
    const handle = openTask(task, { projectName: "owned", taskId: "current" });
    freezeAt(T0);
    const { path: grant } = await handle.recordGitAuthorization({ cwd: repo, operation: "commit", confirmationRef: "owned-reply", phase: "build-code" });
    freezeAt(T0 + 60 * 60 * 1000);
    const rejected = await rejection(handle.consumeGitAuthorization({
      cwd: repo, operation: "commit", stepId: "handle-late", phase: "build-code",
      authorizationRef: grant, actionStartedAt: iso(T0 - 60 * 60 * 1000),
    }));
    expect(rejected?.code).toBe("AUTHORIZATION_CREATED_AFTER_ACTION_START");
    expect(consumedFiles(dir)).toEqual([]);
    const legal = await handle.consumeGitAuthorization({
      cwd: repo, operation: "commit", stepId: "handle-legal", phase: "build-code",
      authorizationRef: grant, actionStartedAt: iso(T0 + 30 * 60 * 1000),
    });
    expect(legal.action_started_at).toBe(iso(T0 + 30 * 60 * 1000));
    expect(consumedFiles(dir)).toHaveLength(1);
  });
});

describe("P2 T004 动作入口文档（stage-close）", () => {
  const stageClose = readFileSync(new URL("../../skills/stage-close/SKILL.md", import.meta.url), "utf8");
  const section = (heading) => {
    const start = stageClose.indexOf(heading);
    if (start < 0) return "";
    const rest = stageClose.slice(start + heading.length);
    const end = rest.search(/\n## /);
    return end < 0 ? rest : rest.slice(0, end);
  };

  it("§2 写明动作已开始才补授权时传 capture 的 started_at，并留 unverified 出口", () => {
    const actionSection = section("## 2. 逐动作核授权，复用现有record/consume");
    expect(actionSection).toContain("actionStartedAt");
    expect(actionSection).toContain("captureCommand");
    expect(actionSection).toContain("`started_at`");
    expect(actionSection).toContain("AUTHORIZATION_CREATED_AFTER_ACTION_START");
    expect(actionSection).toContain("无法判定动作先做");
    expect(actionSection).toContain("`unverified`");
    expect(actionSection).toContain("不拿消费时刻冒充动作开始时间");
  });

  it("§6 与 §7 的破坏性动作引用同一动作开始时间规则", () => {
    const closeSection = section("## 6. 最终归档和清理前一次真实范围确认");
    const removalSection = section("## 7. 安全移除、分支删除与逐项读回");
    expect(closeSection).toContain("AUTHORIZATION_CREATED_AFTER_ACTION_START");
    expect(closeSection).toContain("actionStartedAt");
    expect(removalSection).toContain("AUTHORIZATION_CREATED_AFTER_ACTION_START");
    expect(removalSection).toContain("actionStartedAt");
    expect(removalSection).toContain("§2");
  });
});
