# 阶段索引

本文件只存指针；命令、判据、证据与执行状态都在各 Phase 正文与其机器字段块。

「写入集」只列仓库内路径；任务根下的证据路径（`quality/evidence/…`、`quality/tests/…`）见各 Phase 正文与机器字段，不在此列另算。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-基准与基线.md` | `这一 Phase 交出什么？` | `tests/contract/stage-evidence-contract.test.mjs` | `none` | `p2-phase-author` |
| `P2` | `phases/P2-切缝与交接.md` | `这一 Phase 交出什么？` | `runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs`、`runtime/interface/run-command.mjs`、`tests/contract/clean-architecture-sample.node-test.mjs`、`tests/contract/stage-evidence-contract.test.mjs`、`docs/architecture/move-map.json` | `P1` | 规划包 2 的标准作者、P2 独立测试与终末读者 |

## 并行与合并导航（人读指针）

两阶段串行：P2 读 P1 的基线与夹具，且两阶段都改同一个契约测试文件。

| 组与 Phase | 前置与可并行条件 | 共享路径与先后写主 | 合并点 | 首判与终末 AC 指针 |
| --- | --- | --- | --- | --- |
| 组一：P1 | 无前置 | `tests/contract/stage-evidence-contract.test.mjs` 先由 P1 写夹具改动 | P1 交回后进组二 | 规格 Appendix A 的 AC-CAPTURE-001；P1「完成」 |
| 组二：P2 | P1 的基线与夹具已交回 | 同一测试文件由 P2 在其后写；回退先 P2 后 P1 | P2「验收」与「下一消费者拿什么继续？」 | 规格 Appendix A 的 AC-CAPTURE-002、003、004；P2「完成」 |
