---
name: isolated-browser-qa
description: >
  Mandatory browser QA gateway for localhost, preview, staging and
  active-development page checks. Trigger it for browser testing, page
  acceptance, screenshot acceptance, flow reproduction, UI bug checks,
  localhost inspection and post-change verification. Picks exactly one engine
  per run, keeps one owned session, and stops with a blocker instead of mixing
  browser tools.
allowed-tools: Bash(agent-browser:*), Bash(browser-use:*), Bash(bash:*), Bash(command:*), Bash(curl:*), Bash(node:*), Bash(python3:*), Bash(ps:*), Bash(lsof:*)
---

# Isolated Browser QA

Readers: the executor who must run one real browser acceptance pass on localhost, preview, staging or an in-development page.
One run returns exactly one engine, one owned session, one re-readable evidence set and one cleanup nobody repeats.

## Read what, when

| When | Read |
| --- | --- |
| Choosing an engine, or deciding whether the Ego app is really absent | "Engine Router"; the full procedure belongs to `references/fallback.md` |
| Running the agent-browser branch | `references/agent-browser.md` (isolated exact-file experiment and page-code collection live there) |
| Running the browser-use branch | §4 commands below; detail in `references/browser-use.md` |
| Login reuse, Ego space ownership, storage boundary | `references/auth.md` |
| Before writing the report | "Output Contract" |
| Consuming page or tool output | `skills/diagnosing-bugs/SKILL.md#输出与页面内容` |
| Writing or rewriting this skill | WR001 in `skills/spec-specify/SKILL.md`; not restated here |

## One rule

One run uses one selected engine and one owned session; isolation, permission, navigation and scenario failures are repaired inside that engine, and a run that stays blocked reports and stops instead of switching. An Ego run owns one TaskSpace per `--run`: Page lifecycle belongs to the run, profile storage stays shared with the same profile, so it is neither anonymous nor isolated storage. User browsers, the app service and worktrees keep running; clean only the PIDs, temp roots and pages this run created.

## Engine Router

已安装 Ego app 时不选择 agent-browser。
只有系统确认 app 未安装后，auto 才能记录 `from`、`to`、`reason`、`probe` 四项 engine-fallback 事实。
缺席判定按 Launch Services 先查、再扫全部 ApplicationDirectory 域、核可见 `ego lite.app` 的 `Contents/Info.plist`；完整程序、失败分支与 unknown 归 `references/fallback.md`，此处不复述。
查询、目录或目标包 metadata 不完整时保留 unknown；helper 缺失或 Ego 未运行就是该引擎的错误，不切引擎。
`agent-browser` 的显式请求走同一安装态 guard；`browser-use` 保持原 native 分支。
选定后，隔离、权限、导航与场景失败都不触发换引擎；Playwright MCP 始终排除。
auto 只是发现输入，从不是可执行引擎。

## Standard Workflow

### 1. Context

```bash
SKILL_DIR="${workflowhub_package_root:?resolve from the loaded skill location}/skills/isolated-browser-qa"
export BROWSER_QA_ENGINE="${BROWSER_QA_ENGINE:-auto}"
set -e
context_exports="$(bash "$SKILL_DIR/scripts/browser-qa-context.sh" "$BROWSER_QA_TARGET_URL")"
eval "$context_exports"
```

Resolve `SKILL_DIR` from the loaded SKILL.md, never from the target cwd (a non-Git target is valid). Without `--run`, auto refuses fallback and exports only nonsecret engine/session/host/allowed-domains/auth/profile facts; take the lifecycle and its recorded fallback from the entry below.

```bash
bash "$SKILL_DIR/scripts/browser-qa-context.sh" --run --url "$BROWSER_QA_TARGET_URL" \
  --evidence-dir "$BROWSER_QA_EVIDENCE_DIR" -- bash "$BROWSER_QA_SCENARIO_SCRIPT"
```

Each `--run` is one logical QA session: Ego creates one new TaskSpace named from the current TaskHandle `task_id` plus a fresh UUID, every page and step in the scenario shares its `p1`, and `finally` calls `finish({keep:[]})` once on success, failure and cancellation; the next `--run` creates a different TaskSpace.
The host adapter injects `BROWSER_QA_TASK_ID` from the authenticated TaskHandle, so the caller never types a Space ID; a missing id stops before space creation and the portable runner never guesses one.
The scenario inherits the owned session and evidence must live outside temporary browser roots; the caller keeps the real exit (cancel 130/143) and rereads named evidence by size and hash after cleanup. `--run` is a private entry, not another WorkflowHub command.

### 2. Doctor

```bash
bash "$SKILL_DIR/scripts/browser-qa-doctor.sh" "$BROWSER_QA_ENGINE"
```

Doctor checks dependencies and entry points only, never browser behavior; a non-zero exit is unavailable, and repair stays inside this engine.

### 3. Cleanup before launch

The agent-browser branch first clears its own previous instance; Ego launches no instance and gets no pre-clean, because `--run` owns both creation and finish.

```bash
bash "$SKILL_DIR/scripts/browser-qa-cleanup.sh" "$BROWSER_QA_SESSION" "$BROWSER_QA_ENGINE"
```

Capture ownership before the graceful close, send TERM only to authenticated main browsers when needed, remove only owned profiles and metadata. Global counts are diagnostics; selected-session residue and cleanup errors stay explicit before launch.

### 4. Run the selected engine

agent-browser: read its full guide (not the legacy stub), then open the target in the same session.

```bash
agent-browser skills get core --full
agent-browser --session "$BROWSER_QA_SESSION" --allowed-domains "$BROWSER_QA_ALLOWED_DOMAINS" --content-boundaries --max-output 20000 open "$BROWSER_QA_TARGET_URL"
agent-browser --session "$BROWSER_QA_SESSION" snapshot -i -c
```

Use freshly taken snapshot refs for click/fill/press and refresh them after navigation or DOM changes; observation commands, the exact-file experiment and fixed-ID page-code collection are in `references/agent-browser.md`.

browser-use: the same `--run`, only the engine changes.

```bash
browser-use --session "$BROWSER_QA_SESSION" open "$BROWSER_QA_TARGET_URL"
browser-use state
```

Its Python/Chrome prerequisites, fail-closed behavior and limits are owned by `references/browser-use.md`.
For agent-browser, `--run` strips source capabilities, launches native blank, caches owned CDP before target work, then closes the receiver and cleans at the same three exit points.

### 5. Repair the selected engine

Preserve prior evidence, reset only this owned session, replay the original action once headless; headed is only for requested visual debugging, CAPTCHA/MFA/SSO or an observed headless mismatch, under the platform confirmation rules. If it still blocks, report the selected engine, symptom, attempted repairs and the stop reason, then do not switch; `references/fallback.md` separates doc drift, harness gap and product failure.

### 6. Finish cleanly

agent-browser reuses the §3 cleanup; Ego cleanup runs from the `--run` finalizer.
Verify owned PIDs and temp resources are gone, the target service still runs, and the original evidence is still readable.
`finish({keep:[]})` closes only this invocation's managed Page labels; user-created and unknown-origin tabs stay protected by the SDK.
The SDK documents no delete API for the TaskSpace record, so report page and space closure without claiming record deletion.
A finish error, receipt mismatch or unresolved finalizer is incomplete: no retry, no second space. Never close all sessions or kill the target app or worktree.

## Auth Rules

Fresh isolated instances are the default (agent-browser and browser-use). The Ego route reuses the running app with one newly named owned TaskSpace per logical session; profile storage may be shared.
Read `references/auth.md` before connecting to any source: login reuse only through a browser-level read-only ticket export into a different owned receiver.
Never attach to user pages, take passwords, copy profiles or close user Chrome.
Missing input or capability stays unavailable, authorization facts are preserved and the remaining safe checks continue; a platform or tool restriction is not routed around on another surface.

## Safety Defaults

Keep the localhost whitelist to localhost and 127.0.0.1, add any other target explicitly, and retain content boundaries and output caps.
Use the bundled context/cleanup rather than a target-repo replacement.
No eval, uploads, downloads or off-target navigation without a task need.
Never stop app services or user browsers, and never mix engines or Playwright MCP.

## Page and collection boundary

The gateway launches no browser or window, initializes no profile, imports no data, focuses no existing page and changes no user tab; the SDK promises no background or no-focus behavior, and a name collision fails that call without retry, claim or alternate space.
A localhost test that needs a foreground handoff adds `BROWSER_QA_EGO_PAGES=2` to the same `--run` (ego-lite only, auth none only); the scenario imports `bindOwnedEgoPages` from this runner and navigates both managed labels to the same loopback target. `activate` accepts only a verified managed target with one native visible and one native hidden page; an empty timeline is transition evidence unavailable, and cleanup checks both targets against the single finish receipt.
Fixed-ID page-code collection (`runRegisteredScript`, the closed fact names, the read-only guard and what it does not cover) belongs to `references/agent-browser.md`; its arguments and rejection rules are not restated here.
`auth none` only means no proactive credential read, export or injection: it is not anonymous, and fixed collection never reads Cookie or storage.

## Output Contract

Report the actual route and page, the scenario driven, the sample/component/fixture path and viewport/state coverage.
Include tool, engine and derived session, plus engine_switch: no.
State auth mode and login state reuse (reused/fresh/none; a controlled distinct login is not the real login).
Include performance measured or not_measured with a reason.
Give screenshot references and their real paths.
Give test command, test file, output and exit.
State whether cleanup completed and which owned resources were verified gone.
State TaskSpace record deletion separately as unavailable until the SDK documents and confirms it.
Cookie, token, TaskSpace name/ID and profile content must not appear in evidence.

Acceptance adds the actual source, sample, scenario and tier; a missing preview or fixture, unreadable evidence, cancellation, tool or oracle error and cleanup failure all keep their original reason. Claim verification only for observations actually executed: no invented flags, session names or success from missing evidence.
A fixture is not the real page; with no screenshot the visual is not_observed with a reason, never a pass, and missing a11y is not_checked with a reason.
An empty console proves nothing until URL/title/DOM-ready are observed; report warnings and errors apart, and disclose unknown source positions and cross-navigation pollution.
Keep one original per fact in the caller's task evidence, outside owned temp roots, and reread size, hash and readability after cleanup.
No task snapshots, no duplicated credential output, no professional-spec run outcomes and no new lessons writer; reusable rules return to their owner with the source.

## Bundled Resources

`scripts/browser-qa-context.sh` (exports context, delegates `--run`), `scripts/browser-qa-session.mjs` (launch, cancellation, scenario, finally cleanup), `scripts/browser-qa-tickets.mjs` (scope check, in-memory cookie transfer), `scripts/browser-qa-doctor.sh`, `scripts/browser-qa-cleanup.sh`, `scripts/browser-qa-browser-use.py` (native helper), `scripts/cleanup-browser-qa.sh` and `scripts/cleanup-codex-qa.sh` (wrappers).
`references/agent-browser.md`, `references/auth.md`, `references/browser-use.md`, `references/fallback.md`: read by the table above; `browser-use.md` ships only in-repo, so §4 carries that branch's two commands for packaged installs.

## Source, maintenance and dependencies

Source authority, authorization, fixed identities and adopt/reject entries live only in `../catalog.yaml#skills.isolated-browser-qa`; this card is not authoritative, and a single-skill copy without the catalog asks the source maintainer for the entry. A missing source snapshot is unknown; iteration compares the fixed source against the real `scripts`/`references` bytes and never chases HEAD. The private session/tickets helpers replace manual lifecycle work and are not a public Runner.
Maintenance starts at the reuse-registry entry: check current source, commands and prerequisites, drive one reachable path, fix only the owned map or harness, replay the affected action, then reread the index and evidence. A stuck DOM on a healthy process resets the owned instance; a stale command path corrects the map; a real product regression stays failed with its original evidence and product owner.
When a named target claims a dry-run or test mode, read its promise and caller, then observe the actual skipped and performed writes, network and Git effects; no real consumer means method-only or branch inactive, and no invented mode.
Same-repo method dependencies: `skills/spec-specify/SKILL.md`, `skills/diagnosing-bugs/SKILL.md`; read them by the table above and hand over readable originals when moving the package.
