### 状态读取 — 例外

- 业务句：开工时读取当前任务的真实状态；失败信号是缺件却显示可开工。
- 候选模块：状态读取（CLI 子命令与归档示范卡）。
- 运行边界：`node tools/cli/stage-runtime.mjs status --action=begin` 一条触发；失败信号是 `work_status: not_ready` 与 `missing_materials`，退出码仍 0。
- 验收边界：`tests/contract/status-derivation.test.mjs` 的 `ORACLE-STATUS-DERIVATION`，只读投影不写状态。
- 回退边界：回退本模块改动就恢复旧读取路径，入口命令不变。
- 状态 owner：状态由任务事实唯一 owner 写，状态读取只投影不写。
- 依赖方向：入口 → 状态投影；单向只读，无反向边。
- 消费者：`tools/cli/stage-runtime.mjs` 的 status 处理段是生产调用点。
- 判定：例外
- 依据：当前只有归档示范卡与 CLI 子命令，没有现行模块文档；没有独立业务状态。
- 合并或例外的四件：原因：只剩归档示范卡与 CLI 子命令；影响：旧改调查停在 T005 入口，不改行为；恢复条件：T005 建现行模块文档并回填索引行。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs tests/fixtures/module-split/bad-exception-no-owner.md`，期望退出 1；证据落任务证据根，日期 2026-12-11。
