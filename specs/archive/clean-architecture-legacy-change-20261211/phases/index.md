# Phase 索引 — clean-architecture-legacy-change-20261211

> 指向各 Phase 独立权威的纯指针；本文件没有实现或完成权威。
> 每个 `phases/P<n>-*.md` 恰好一行；写入集是该 Phase 的唯一作者输入。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-shared-steps-gate.md` | `这一 Phase 交出什么？` | `workflows/make-decision/steps.json`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`tools/cli/check-stage-steps.mjs`、`tests/contract/make-decision-common-steps.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`tests/contract/requirements-discovery-gate.test.mjs` | `none` | `普通/小改动执行者、P2/P3/P6` |
| `P2` | `phases/P2-breakdown-display.md` | `这一 Phase 交出什么？` | `skills/task-breakdown/SKILL.md`、`skills/task-breakdown/references/拆包第0至9条正反例.md`、`workflows/make-decision/SKILL.md`、`tests/contract/p2-intent-display.test.mjs`、`tests/contract/p2-result-display.test.mjs`、`tests/contract/p2-handoff-fullset.test.mjs` | `P1`（挂载点，未落地时只写现有位置） | 下一位拆包执行者、用户、P6 |
| `P3` | `phases/P3-legacy-choice.md` | `这一 Phase 交出什么？` | `workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`tests/contract/legacy-choice-gate.test.mjs` | `[P1]` | 旧改用户、主会话、spec-maker、P5 |
| `P4` | `phases/P4-module-split.md` | 模块按独立运行、验收、回退边界拆并 | `skills/module-split/SKILL.md`、`skills/module-split/references/sample-t004.md`、`skills/module-split/scripts/check-split-card.mjs`、`skills/module-split/skill-bundle.json`、`tests/contract/module-split-contract.test.mjs`、`tests/fixtures/module-split/`、`skills/catalog.yaml`、`skills/reuse-registry.md`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`specs/modules/index.md`、`skills/spec-maker/SKILL.md`、`skills/spec-specify/templates/spec-template.md`、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/contracts/build-plan.md` | `none` | 模块作者、新功能作者、旧改执行者、P5 |
| `P5` | `phases/P5-legacy-demo.md` | `这一 Phase 交出什么？` | `src/decision-chain/domain/commitment-rule.mjs`、`src/decision-chain/ports/original-source-port.mjs`、`src/decision-chain/usecases/resolve-original-line.mjs`、`specs/modules/decision-chain.md`、`specs/modules/index.md`、`tests/contract/decision-chain-module.test.mjs`、`tools/cli/check-decision-log-chain.mjs`、`docs/architecture/move-map.json` | `[P3, P4, P-04]` | T009 整链验收、收工读方、模块作者、旧改实施者 |
| `P6` | `phases/P6-task-breakdown-simple.md` | 拆包自带 11 列逐需求表模板与可复跑完整性检查，第 9 条写死「先展示、后送审」 | `skills/task-breakdown/SKILL.md`、`skills/task-breakdown/references/逐需求表模板.md`、`skills/task-breakdown/references/问题陈述模板.md`、`skills/task-breakdown/references/逐需求五问审查表.md`、`skills/task-breakdown/references/根因影响验收清单.md`、`skills/task-breakdown/references/拆包第0至9条正反例.md`、`skills/task-breakdown/skill-bundle.json`、`tools/cli/check-requirements-table.mjs`、`tests/contract/p6-requirements-table.test.mjs`、`docs/architecture/move-map.json` | `P2` | 拆包执行者、方向审者、下一位改判据的拆包技能维护者 |

## 并行与合并导航（人读指针）

- 组一：P1（共用机制）→ P2（展示）→ P6（模板/检查器）。
- 组二：P1 → P3（旧改选择点）→ P5（真实示范）。
- 组三：P4（模块拆分方法）→ P5。
- P5 还需 P-04 的 T002/T003 供件边。
- 同文件 `skills/task-breakdown/SKILL.md` 的写主＝拆包技能维护者；P2 与 P6 按节拆开，后写者重读前写者当前字节。
- `workflows/make-decision/SKILL.md`：P1 → P2 → P3 串行；P2 先写交接包④，P3 重读 P2 字节后写旧改选择点；P5 不写。
- `docs/architecture/move-map.json`：P4 → P5 → P6 串行追加，后写者重读前写者当前字节；冲突回原写主。

> 本索引按各包契约头逐行补；P1–P6 已全部交回，逐行核对权威引用、写入集、依赖与消费者。
