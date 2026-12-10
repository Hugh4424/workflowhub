# Phase 索引 — 核心模块与使用路径

> 指向各 Phase 独立权威的纯指针。本文件没有实现或完成权威。
> 每个 `phases/P<n>.md` 恰好一行；从实际 Phase 契约头读取引用与字段。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-查询协议与模块知识卡.md` | `这一 Phase 交出什么？` | `skills/knowledge-graph/SKILL.md`、`workflows/build-code/SKILL.md`、`workflows/make-decision/SKILL.md` | `none` | build-code、make-decision、包 D、包 E |
| `P2` | `phases/P2-AGENTS架构入口与模板.md` | `这一 Phase 交出什么？` | `AGENTS.md`、`CLAUDE.md`、`tools/cli/verify-structure.mjs`、`skills/stage-close/templates/AGENTS.md`、`docs/architecture/move-map.json` | `P1` | 所有 agent、CLAUDE.md、B1（stage-close 检查点）、E（模块条目）、后续项目作者 |
| `P3` | `phases/P3-收尾维护检查点.md` | `这一 Phase 交出什么？` | `skills/stage-close/SKILL.md` | `P2` | stage-close 执行者、主会话收口读者 |
| `P4` | `phases/P4-流程规则修正.md` | `这一 Phase 交出什么？` | `workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`skills/task-breakdown/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`docs/adr/0051-light-tasks-complete-inside-make-decision.md`、`tests/contract/make-decision-flows.test.mjs` | `none` | 主会话（合并索引与 spec）、下一包 spec-maker、普通路线执行者 |
| `P5` | `phases/P5-六条使用路径.md` | `这一 Phase 交出什么？` | `tests/contract/stage-evidence-contract.test.mjs`、`quality/tests/` | `P1`、`P2` | P6（组冒烟与 T002 读回）、T003 验收 |
| `P6` | `phases/P6-示范卡组冒烟与条目.md` | `这一 Phase 交出什么？` | `specs/clean-architecture-core-usage-20261210/modules/`、`AGENTS.md`、`GLOSSARY.md` | `P1`、`P2`、`P5` | 任务末验收者、包 4/6/11、T002 owner |

## 并行与合并导航（人读指针）

| 组与 Phase | 前置与可并行条件 | 共享路径与先后写主 | 合并点 |
| --- | --- | --- | --- |
| P1 | 无前置；可先写协议节 | 独占 `skills/knowledge-graph/SKILL.md` | P1 交回后进 P2/P5 |
| P2 | 依赖 P1 的 `#模块知识卡` 节；串行 | 独占 `AGENTS.md`、`CLAUDE.md`、`verify-structure.mjs`、模板 | P2 交回后进 P3/P6 |
| P3 | 依赖 P2 的检查器；可与 P4 并行 | 独占 `skills/stage-close/SKILL.md` | P3 交回后收尾 |
| P4 | 无前置；可与 P3 并行 | 独占五个流程文件与一条测试断言 | P4 交回后普通档生效 |
| P5 | 依赖 P1 协议与 T002 合同；串行 | 独占 `stage-evidence-contract.test.mjs` | P5 交回后进 P6 |
| P6 | 依赖 P5 回执、P1 协议、P2 正文；最后 | `AGENTS.md`/`GLOSSARY.md` 只在 P2 之后串行补 | P6 交回后组冒烟与 T002 读回 |

真实并行组出现重叠路径时，回 spec 与原 Phase owner 改成有实际依赖的串行，再更新本导航。命令、oracle、证据与执行状态只在各自 Phase/任务事实，不在本节另存。
