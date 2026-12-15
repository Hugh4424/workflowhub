# 交接文档图回执（stage-handoff 搬运原文）

本文件是 `skills/stage-handoff/SKILL.md`「交接文档图回执」节正文（原 112–119 行）的逐字搬运，没有改写、缩写或摘要；主文件该节只留指针。

交接需要文档图更新时，由当前 stage owner 在发布 handoff 正文前执行一次文档图增量更新，并留下可回读的既有对象，不新增目录、schema 或账本：

1. **producer**：在认证 worktree 对本次真实改动文档执行 `graphify update . --no-cluster`（或 caller 给出的等价精确文档范围），记录 argv、cwd、退出、超时、原始 stdout/stderr 和 payload 变化；`updated` 只以 graph.json／manifest.json／.graphify_analysis.json／cache/semantic 的真实 blob 变化为证，stat-index 等 sidecar 单列，exit 0 也可能是 `unchanged`。工具不可用或失败记 `unavailable`／`failed` 与原始诊断，不阻断 handoff 发布，也不得用旧图、缓存或每工作树副本代读。
2. **回执**：调用一次现有 `runtime/interface/safe-write.mjs` 的 `appendRecord(handoffDir, "knowledge-graph-handoff", "json", bytes)`，`handoffDir` 为既有 `quality/evidence/handoff`；字节为 `{task_id, stage, status: updated|unchanged|failed|unavailable, command, cwd, exit_code, signal, timed_out, payload_paths, sidecar_paths, reason, recorded_at}`。返回的绝对路径就是回执 ref，不另造固定名；同内容不重复写。
3. **引用**：handoff 正文的「关键事实与数据状态」只写该绝对路径与回执字节的 sha256（可用 `shasum -a 256`），不复制回执正文、不把 sidecar 变化写成图更新。
4. **consumer/读回**：下游从 handoff 正文取该绝对路径，先核 task/stage，再按同一路径读同一字节并核对 sha256；路径缺失、不可读或字节不符时具名失败 `HANDOFF_GRAPH_RECEIPT_MISSING` 并交回原 stage owner，不以当前工作树字节、旧图或缓存顶替，不猜最新文件名。
5. 本回执只覆盖交接的文档图更新；代码图在 Phase 内更新并随该 Phase 提交，close 不跑图、不写图回执，两者不互相替代，本回执不证明图语义质量。

