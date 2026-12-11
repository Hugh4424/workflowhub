# Phase 索引 — 新功能默认做法

本件只导航实际 Phase，正文与验收归各自 owner。旧三张 Phase 卡（P1-verdict-core、P2-normal-small、P3-review-docs-smoke）基于旧方向，已作废，未入索引。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-capture-settlement.md` | 关键模块「执行验证并保存回执」三层样板 | src/capture-settlement、runtime/interface、tools/cli capture 段 | none | 开发者、P2/P3/P4 |
| `P2` | `phases/P2-module-docs.md` | 模块文档、索引与六场景 | specs/modules、AGENTS/GLOSSARY 受影响行 | P1 | 新功能作者、审查者 |
| `P3` | `phases/P3-new-feature-prep.md` | 复杂新功能材料准备与检查 | spec 模板、build-plan、材料检查、readiness、审查合同 | P1、P2 | 复杂新功能作者、审查者 |
| `P4` | `phases/P4-normal-small-host.md` | 普通/小改动宿主接线 | 普通/小改动流程、spec-maker、run-phase | P1、P2、P3 | 普通/小改动作者、派发者 |
| `P5` | `phases/P5-requirements-discovery.md` | make-decision 需求发现与交接包 | make-decision 流程、task-breakdown 第 0/1 条 | none | 后续所有 make-decision 任务 |

可并行组：P1、P5 可先并行；P2 等 P1 的设计锚；P3 等 P1/P2；P4 等 P3。
