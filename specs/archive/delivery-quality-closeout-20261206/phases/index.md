# Phase 索引 — 交付质量收口

> 指向各 Phase 独立权威的纯指针。本文件没有实现或完成权威。
> 本任务按七包顺序先做包 5；P1、P2 是 2026-12-06T18:40 停止的旧方向草稿，卡头自写「未完成；输入未完成，不作为设计依据」，只读保留，不作为本包设计依据，也不进本包验收。
> P3、P4 尚未设计，本索引不为它们造行；`phaseFilesFromIndex` 要求 P1..Pn 连号，因此本索引在只含 P1、P2、P5、P6 时仍会被当前解析器判「非连号」。包 6 已把该冲突列入本包修（AC-P6-009：改为按实际已设计的 Phase 判，仍拒绝漏写与错配）；修复前该红按具名缺口记 owner，修复后不再要求连号。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-facts-and-handoff.md` | `这一 Phase 交出什么？` | `workflows/build-code/SKILL.md`、`skills/stage-close/SKILL.md`、`core/task-close.mjs`、`skills/stage-handoff/SKILL.md`、`tools/cli/check-decision-log-chain.mjs`、`tests/contract/p1-final-report-facts.test.mjs`、`tests/contract/stage-close-pr-contract.test.mjs`、`tests/contract/p1-handoff-reference.test.mjs`、`phases/index.md` | `none` | 用户、陌生接续者、独立验收者与 P2 实施者 |
| `P2` | `phases/P2-authorization-recovery.md` | `这一 Phase 交出什么？` | `runtime/interface/git-authorize.mjs`、`tests/contract/narrow-tool-git-authorize.test.mjs`、`skills/stage-close/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`tests/contract/phase-author-first-card.test.mjs` | `P1` | 动作执行者与独立测试者 |
| `P3` | `phases/P3-verify-prerequisites.md` | `这一 Phase 交出什么？` | `phases/index.md`（增量行由主会话合并） | `P1、P2` | 每卡执行者、前置复验者 |
| `P4` | `phases/P4-smallflow-quality.md` | `这一 Phase 交出什么？` | `phases/index.md`（增量行由主会话合并） | `P1–P3` | 小改动执行者、流程维护者 |
| `P5` | `phases/P5-spec-maker-fusion.md` | `本 Phase 交出什么？` | `skills/unit-kernel/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/spec-task/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/SKILL.md`、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/SKILL.md`、`runtime/review/stage-materials.json`、`skills/wh-review/scripts/review-materials.mjs`、`tests/contract/p5-route-attribution.test.mjs`、`tests/contract/p5-review-order.test.mjs`、`tests/contract/p5-phase-card.test.mjs`、`tests/contract/p5-step-merge.test.mjs`、`tests/contract/p8-method-readback.test.mjs`、`tests/contract/p21-writing-skills-oracles.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`tests/contract/p4-unit-roles.test.mjs`、`phases/index.md` | `none` | 包 4 作者、包 7 作者、普通/小改动路线执行者 |
| `P6` | `phases/P6-task-breakdown-unit-quality.md` | `本 Phase 交出什么？` | `skills/task-breakdown/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/spec-maker/SKILL.md`、`runtime/distribution/runner-release.mjs`、`runtime/distribution/skill-bundle-release.mjs`、`runtime/interface/record-step-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`runtime/task/material-workspace.mjs`、`runtime/stage/stage-content-contracts.mjs`、`runtime/review/provider-material-projection.mjs`、`tests/contract/p6-task-breakdown-mandatory.test.mjs`、`tests/contract/p6-unit-minimum-line.test.mjs`、`tests/contract/p6-release-closure.test.mjs`、`tests/contract/p6-small-step-evidence.test.mjs`、`tests/contract/p6-breakdown-current-draft.test.mjs`、`tests/contract/p6-small-method-flags.test.mjs`、`tests/contract/p6-index-designed-set.test.mjs`、`tests/contract/card05-provider-named-phase.test.mjs` | `P5` | 包 4 作者、包 7 作者、所有类型任务的执行者 |
| `P7` | `phases/P7-other-units-and-make-decision.md` | `本 Phase 交出什么？` | `workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`skills/decision-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`tests/contract/p7-dispatch-routes.test.mjs`、`tests/contract/p7-unit-minimum-line.test.mjs`、`tests/contract/p7-phase-method-single-source.test.mjs`、`tests/contract/p4-unit-roles.test.mjs` | `P5、P6` | 包 1–4 作者、四单元执行者、流程维护者 |

## 并行与合并导航（人读指针）

P5 与 P1、P2 写集不重叠，但包 5 是七包顺序的第一包；本任务按「先修流程自身」先做 P5，P1、P2 旧草稿不派工。
P5 内部按 T001→T006 串行：同文件不同字段按内核 R2 由前写者交回后后写者接手。
P3、P4 未设计，不在本表造行；补行条件见上。
P6 在 P5 之后实施；P6 内部按 T001→T009 串行，共享 `skills/task-breakdown/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/spec-maker/SKILL.md` 的字段由前写者交回后后写者按内核 R2 重读当前字节。
