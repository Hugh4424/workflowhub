# Phase 索引 — 模块边界与共同规则

> 指向各 Phase 独立权威的纯指针。由 Phase 标题重新生成；本文件没有实现或完成权威。
> 每个 `phases/P<n>.md` 恰好一行；从实际 Phase 契约头读取引用与字段，替换示例编号与路径。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-规则与反例.md` | `这一 Phase 交出什么？` | `specs/backend/architecture.md`、`tests/contract/clean-architecture-rules.test.mjs`、`quality/tests/dependency-edges.json`、`quality/tests/d5-reader-readback.md` | `none` | t003-module-selector（选模块与旧调用）、T007（规划强制点）、T011（回归引用） |
| `P2` | `phases/P2-合同与同源.md` | `这一 Phase 交出什么？` | `runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs`、`tests/contract/clean-architecture-sample.node-test.mjs`、`tests/contract/stage-evidence-contract.test.mjs`、`tests/contract/clean-architecture-contract.test.mjs`、`specs/api/contract.md`、`docs/architecture/move-map.json`、`quality/tests/d6-executable-example.md`、`quality/tests/old-copy-retirement.md` | `P1` | t003-module-selector（合同入口与例子）、T006（术语与指针）、T008/T009（语义与状态判据） |

上一批（pre 批次，即本任务开工前的那一批）的旧任务卡只读保留，在本文件中没有有效行。

写入集口径：仓内写集以本列为准；任务根证据（`quality/tests/*`）仅记录于此，不算仓内写集，也不参与并行写集的相交判定。P2 行末的 `quality/tests/d6-executable-example.md`、`quality/tests/old-copy-retirement.md` 即此类记录（按 P2 卡「写入集」照录）。

## 并行与合并导航（人读指针）

| 组与 Phase | 前置与可并行条件 | 共享路径与先后写主 | 合并点 | 首判与终末 AC 指针 |
| --- | --- | --- | --- | --- |
| 组一：P1 | 无前置；可先写规则与反例 | 无；P1 独占 `specs/backend/architecture.md` 与规则测试 | P1 交回后进组二 | spec Appendix A 的 AC-ARCH-001；P1「Done」 |
| 组二：P2 | P1 的规则锚已交回；串行 | `runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs` 由 P2 独占；两个既有契约测试由 P2 独占 | P2「验收 Phase 才能做的检查」 | spec Appendix A 的全部 AC；P2「Done」 |

真实并行组出现重叠路径时，回 spec 与原 Phase owner 改成有实际依赖的串行，再更新本导航。
命令、oracle、证据、Task 正文与执行状态只在各自 Phase/任务事实，不在本节另存。
