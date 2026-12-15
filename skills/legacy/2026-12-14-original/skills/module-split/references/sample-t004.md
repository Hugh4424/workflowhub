# T004 模块底座样例判定

本件用 `specs/modules/index.md` 的七个模块行做一次拆并判定，日期 2026-12-11。
每节 12 字段与 `skills/module-split/SKILL.md#split-card` 同一份；判定只按三条边界，不按文件数。
复跑形状：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`。
样例不是迁移方案；要动代码时回模块 owner 与 P5 的旧改入口。

## 七个模块各判一次

### capture-settlement — 并

- 业务句：判断一次新执行能否复用上一次捕获的输出；失败信号是判成可复用却回执不一致。
- 候选模块：捕获输出复用（一个业务能力：输出复用判定）。
- 运行边界：`node tools/cli/stage-runtime.mjs verify --action=execute` 一条触发；失败信号是 `OUTPUT_SETTLEMENT_FAILED` 或 `deduplication: unknown`。
- 验收边界：`tests/contract/clean-architecture-capture-usecase.test.mjs` 的 `ORACLE-MOD-001`；改判定不改入口装配，两处各有断言。
- 回退边界：回退入口装配后旧兼容桶 `runtime/interface/output-reuse.mjs` 仍可跑；回退后 verify 入口照常。
- 状态 owner：回执与字节的写保护归 `runtime/interface/run-command.mjs` 的 `createReceiptPublisher`；判定结果只读不写。
- 依赖方向：domain 零 import；usecase 只依赖端口；读适配器在外侧；入口唯一装配，无反向边。
- 消费者：`tools/cli/stage-runtime.mjs:1181` 的 `captureOutputSettlement`；`runtime/interface/run-command.mjs:10` 复用 `isSameBytes`。
- 判定：并
- 依据：运行边界、验收边界、回退边界同属一个 capture-settlement owner；domain/ports/usecases 是结构，不是三个模块。
- 合并或例外的四件：共享状态：判定结果与候选字节由同一 owner 管；调用方向：入口 → 用例 → domain 单向；拆开条件：当出现第二个独立状态 owner 时触发重判；owner：capture-settlement 模块 owner。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### status begin — 例外

- 业务句：开工时读取当前任务的真实状态；失败信号是缺件却显示可开工。
- 候选模块：状态读取（CLI 子命令与归档示范卡）。
- 运行边界：`node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根>`；失败信号是 `work_status: not_ready` 与 `missing_materials`（退出码仍 0，见 `tools/cli/stage-runtime.mjs:92`）。
- 验收边界：`tests/contract/status-derivation.test.mjs` 的 `ORACLE-READER-COMPAT`；只读投影，不写任务状态。
- 回退边界：回退本模块改动就恢复旧读取路径；入口命令不变。
- 状态 owner：任务事实由 `runtime/task/task-store.mjs` 唯一写；状态读取只投影。
- 依赖方向：入口 → 状态投影，单向只读；无反向边。
- 消费者：`tools/cli/stage-runtime.mjs` 的 status 处理段；归档示范卡不是消费者。
- 判定：例外
- 依据：运行边界与验收边界只能回到 T005 入口，回退边界由归档卡承担，三条边界当前都不独立。
- 合并或例外的四件：原因：只剩归档示范卡与 CLI 子命令，没有现行模块文档；影响：旧改调查停在 T005 入口，不改行为；owner：T005 旧改 owner；恢复条件：T005 建现行模块文档并回填索引行。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### runtime-facade — 例外

- 业务句：把七类公共行为转交给真实实现；失败信号是非七类行为被放行。
- 候选模块：七类公共行为（`runtime/interface/runtime-facade.mjs`）。
- 运行边界：`node tools/cli/stage-runtime.mjs --help` 与公共行为命令；失败信号是未知行为未在委托前被拒。
- 验收边界：`tests/contract/runtime-facade.test.mjs` 的 `createRuntimeFacade` 断言；改七类名单必须同改测试。
- 回退边界：回退本模块就恢复旧委托路径；回退后 CLI 仍走同一装配点。
- 状态 owner：facade 只转交不写状态；状态在任务与存储根 owner。
- 依赖方向：CLI → facade → 真实实现；facade 不反向 import 入口。
- 消费者：`tools/cli/stage-runtime.mjs` 的 `invokeRuntimeCommand`。
- 判定：例外
- 依据：运行边界与验收边界都是七类名单，回退边界与装配根同一 owner，三条边界拆不成独立模块。
- 合并或例外的四件：原因：它是七类公共行为的转交壳，没有独立业务状态；影响：拆开就造第二套公共面；owner：runtime 公共面 owner；恢复条件：出现独立业务状态与独立 oracle 时重判。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### stage-runtime — 例外

- 业务句：解析阶段、行为与动作并装配任务上下文；失败信号是同一行为带两个动作仍被接受。
- 候选模块：CLI 入口（`tools/cli/stage-runtime.mjs`）。
- 运行边界：`node tools/cli/stage-runtime.mjs --help`；失败信号是未声明的行为或动作组合被拒。
- 验收边界：`tests/contract/stage-runtime-preflight.test.mjs` 的 `stageRuntimeCliMain` 与 `tests/contract/stage-evidence-contract.test.mjs`；改装配必须同改这两处断言。
- 回退边界：回退本文件就恢复旧装配；回退后公共入口仍只有一个。
- 状态 owner：入口只装配，不写业务状态；任务事实与存储根各有 owner。
- 依赖方向：入口 import 用例与适配器；内层不 import 入口，无反向边。
- 消费者：真实用户与 CI 都从这一入口进；`runtime/interface/runtime-facade.mjs` 是公共路由。
- 判定：例外
- 依据：运行边界与验收边界都是整条 CLI，回退边界与装配根同一 owner；行数只是规模观察，不作拆的理由。
- 合并或例外的四件：原因：唯一装配根，拆开会出现第二装配点；影响：违反规则四且回退要动两处；owner：CLI 入口 owner；恢复条件：出现两个可独立回退的装配职责并各自有 oracle。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### task-handle＋task-store — 拆

- 业务句：认证打开任务并读写受保护记录；失败信号是未认证路径被接受或历史任务被改写。
- 候选模块：任务读写（认证打开与单写面两个职责）。
- 运行边界：`openTask` 认证打开 `runtime/task/task-handle.mjs:82`；`writeStageRow` 单写面 `runtime/task/task-store.mjs:195`；失败信号各是普通 `Error`（`task storage path does not match project/task identity`／`task manifest identity mismatch`）与持锁写入失败。
- 验收边界：`node --test tests/contract/task-handle.test.mjs` 验打开；`writeStageRow` 同键替换另有 `tests/integration/minimal-task-storage.test.mjs:26` 的 `inserted`/`replaced` 断言；改打开不必改写面。
- 回退边界：回退 task-handle 改动只影响认证打开；回退 task-store 改动只影响事实写面；回退后 `openTask` 与 `readTaskFacts` 仍能跑旧路径。
- 状态 owner：`task.json` 归 task-handle；`facts.jsonl` 归 task-store；两个写面两个 owner。
- 依赖方向：task-handle → 能力校验；task-store → 记录锁；都向外层，无反向边。
- 消费者：`tools/cli/stage-runtime.mjs:374` 用 `openTask`；`:1321` 用 `writeStageRow`。
- 判定：拆
- 依据：运行边界、验收边界、回退边界各自独立，两个状态 owner 分属两个文件。
- 合并或例外的四件：不适用：本卡判定为拆，并/例外四件不填。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### run-command — 拆

- 业务句：采集真实命令输出并保护回执写入；失败信号是失败被写成退出 0 或回执被改写。
- 候选模块：命令采集与写保护（`runtime/interface/run-command.mjs`）。
- 运行边界：`captureCommand` 的公开入口保留真实退出码；`createReceiptPublisher` 是私有写保护缝，发布拒绝报 `TASK_DISK_BUDGET_EXCEEDED` 与 `receipt_saved:false`；结算失败是另一条 `OUTPUT_SETTLEMENT_FAILED`（`resolveOutputRef` 解析失败）。
- 验收边界：`tests/contract/narrow-tool-run-command.test.mjs:33-67` 验采集与回执写入，`:147` 验发布拒绝；改采集不必改写保护。
- 回退边界：回退写保护就回旧发布路径；回退采集就回旧退出码处理；回退后 verify 入口仍用 `captureCommand` 旧路径。
- 状态 owner：采集写输出文件与回执；写保护拥有发布前校验；两个 owner 都在本文件但缝已分开。
- 依赖方向：run-command → `output-reuse.mjs` 公开接口；被 task-handle 与入口调用，无反向边。
- 消费者：`runtime/task/task-handle.mjs:8` 与 `tools/cli/stage-runtime.mjs:25` 都 import `captureCommand`。
- 判定：拆
- 依据：运行边界、验收边界、回退边界各自独立，两个失败信号与两个 oracle 不共用。
- 合并或例外的四件：不适用：本卡判定为拆，并/例外四件不填。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。

### storage-root — 并

- 业务句：解析全局存储根与配置路径；失败信号是同一配置被两条链解析出两个值。
- 候选模块：存储根（配置路径唯一 owner）。
- 运行边界：公开符号 `runtime/evidence/storage-root.mjs:114` 的 `resolveStorageRootDetails`；失败信号是旧「项目 tasks 根」语义被 `validateStorageRoot`（`:98-105`）拒绝。
- 验收边界：`tests/contract/onboard-release.test.mjs` 与 `tests/contract/release-tree.test.mjs` 的存储根断言；改解析必须同改这两个消费者。
- 回退边界：回退本文件就恢复旧解析；回退后入口仍显式传入同一路径。
- 状态 owner：配置路径只有 `runtime/evidence/storage-root.mjs:14` 的 `workflowHubConfigPath` 一个 owner。
- 依赖方向：入口与发行模块显式传入路径；storage-root 不反向 import 入口。
- 消费者：`tools/cli/stage-runtime.mjs:33`、`runtime/distribution/config-bootstrap.mjs`、`runtime/distribution/precheck.mjs`。
- 判定：并
- 依据：运行边界、验收边界、回退边界同属一个配置路径 owner；文件小不是拆的理由。
- 合并或例外的四件：共享状态：配置路径解析结果只有一个 owner；调用方向：入口 → storage-root 单向；拆开条件：当出现第二个独立配置语义 owner 时触发重判；owner：storage-root 模块 owner。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`；证据落任务证据根，日期 2026-12-11。
