# 代码审查入口、ref 解析与 Long-review 等待

本件是入口 `skills/wh-review/SKILL.md`「配置与入口」的按需加载件：代码审查唯一记录入口的实际形状、材料 ref 解析、旧裸入口的具名拒绝，以及代码异源守候的 Long-review 口径。文档异源走 third-review，其调用与失败归 `skills/third-review/SKILL.md`。

<a id="code-entry"></a>

## 代码审查唯一记录入口

正式审查入口：`node tools/cli/stage-runtime.mjs review --action=record`，带当前真实 `--stage`、`--project`、`--task`、`--task-path` 和 `--input`；在该任务的认证 worktree 执行，非认证 cwd 拒绝并报 `CURRENT_WORKTREE_MISMATCH`（外层 code 可能为 `WRITE_IDENTITY_PREFLIGHT_FAILED`）。`review-record` 是私有映射名，不作为公开命令调用。
input JSON 外壳是 `{request:{stage,review_track,surface,materials}}`；`review_track` 仅在当前阶段需要分轨时提供，`surface` 为实际 document 或 code 面；request 的 stage 与 CLI 一致，materials 按当前阶段合同给完整内容，caller 不导入自写 result。
入口只在认证 worktree 内调用 `resolveMaterialRefs`，解析 materials 顶层恰含 `ref`／`sha256` 的对象：ref 为真实相对路径，sha256 为原字节 64 位小写 hex；`quality/tests/`、`quality/evidence/` 从认证 task 根读，其余从认证 worktree 根读并验 hash。它拒绝绝对路径、空段、`.`/`..`、反斜杠、alias 与非普通文件；嵌套 ref 不递归读取。
**唯一入口之外的路径具名拒绝**：旧裸入口 `wh-review-cli.mjs run` 不解析 ref，只把 `{ref, sha256}` 当普通对象序列化进 packet，让「文件没读」看起来像「文件已读」；它已删除，调用报 `REVIEW_ENTRY_RETIRED`，不要调它或加回来。直接调 `runReviewRecovery`／`runReviewRound` 的裸路径也抛 `MATERIAL_MISSING`，不派发任何 provider。
`wh-review-cli.mjs` 仍存在，但只剩 `verify-final`（核验已保存结果的最终一致性）与 `doctor`（检查可信路由配置）两个不解析 ref、不调 provider 的辅助命令；`manifest.json` 的 `review_entry` 指向上面那条唯一入口。
正式审查原件由现有 `runtime/review/review-record-route.mjs` 单一 producer 保存；只读查询、parser/error、非阶段路由及 contracts、runner/provider/source/helper/schema 仍归现有实现 owner，不由本方法另建流程或 writer。

<a id="long-review-host-convention"></a>

## Long-review host convention

- 外源执行角色持续持有同一宿主活动／任务所有权，守到各适用来源实际终态，并收取、读回实际产生且已保存的逐路原件与整组结果；未产生 raw、保存失败或收件不可得时保原错误及具名缺口，不造 ref。后台 jobid、单来源完成或发送成功都不是结果；失败／取消按真实终态分别保留。
- 宿主返回 running 时沿同一原句柄使用宿主既有 managed wait，保持原 owner；不交「后台仍跑」的 final，不重启请求、不短轮询。若该宿主可能在 turn 结束时回收任务、且跨活动所有权未经验证，应保持活动直到收齐，不能假定后台持久。此为宿主适用条件，不断言任何具体宿主的回收因果，不新增 controller、tracker、账本、timeout、API 或进度对象。
- job 失联先记执行／收取 unknown，限定原 packet、Task、时窗与句柄有界只读查既有 operation、最后实际事件及原件。仍不可得则按 unknown/incomplete 交付已观察事实、已收原件与恢复条件，不冒全部终态、零尝试或全部失败；无 exit／signal／cancel 证据不推断死因。不自动重发、不换上下文重扣费；真实启动失败保原 unavailable，显式取消沿原信号回收并保 settled 事实，补派仍仅按原第 5 条条件。

| 实际结果 | 报告口径 |
| --- | --- |
| timeout | unavailable，保留原失败类别 |
| partial | `available-with-failures`，有效来源与失败分别保留 |
| `PUBLIC_RESULT_INVALID` 或宿主调用链失败 | unavailable，保留具体错误 |
| 零字节或无效 JSON | 内部标记 `contract_failure`，不得当空 findings |

终末逐路回读并按 `references/materials-and-failure.md` 的「输出和失败边界」报告；等待不授质量通过或操作权限。
