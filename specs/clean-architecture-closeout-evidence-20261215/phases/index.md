# Phase 索引 — T008 完成与审查证据

> 指向各 Phase 独立权威的纯指针。由 Phase 标题与契约头生成；本文件没有实现或完成权威。
> 每个 `phases/P<n>.md` 恰好一行；从实际 Phase 契约头读取引用与字段。
> 核对的是实际指针可读与职责，不以 hash/认证 readback 判完成；逐项状态、命令、oracle、证据与执行事实只在所指 Phase 正文与机器字段。

## Execution Index

本表「写入集」列是同仓路径的唯一作者输入：本任务的 `P1`、`P2`、`P3` 行只在此列声明完整相对路径集，其它列与正文不再另列执行写集。写入集列不抄命令、证据或其它列；命令、oracle、证据与执行状态只留所指 Phase 正文与机器字段。重生成导航时保留权威路径列，不覆盖写入集列。

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-completion-read-surface.md` | `这一 Phase 交出什么？` | `tools/cli/stage-runtime.mjs`; `runtime/task/delivery-claims.mjs`; `runtime/stage/current-close-projection.mjs`; `core/task-close.mjs`; `tests/contract/status-derivation.test.mjs`; `tests/contract/four-domain-close-status.test.mjs`; `tests/contract/route-completion-reader.test.mjs` | `none` | status/closeout 调用者、T009/T010、P3 |
| `P2` | `phases/P2-review-test-boundary.md` | `这一 Phase 交出什么？` | `runtime/review/stage-materials.json`; `skills/wh-review/SKILL.md`; `skills/wh-review/contracts/build-code-phase.md`; `skills/wh-review/contracts/build-code-terminal.md`; `skills/wh-review/contracts/provider-protocol.md`; `skills/wh-review/references/review-points.md`; `skills/wh-review/references/unit-routing.md`; `skills/wh-review/scripts/dispatch-review.mjs`; `skills/wh-review/scripts/simple-review-runner.mjs`; `skills/run-phase/SKILL.md`; `skills/run-phase/references/roles.md`; `skills/run-phase/references/parallel-and-cursor.md`; `workflows/build-code/SKILL.md`; `workflows/build-code/steps.json`; `workflows/build-code/references/same-source-axis.md`; `tests/contract/review-test-boundary.test.mjs`; `tests/contract/review-test-order.test.mjs`; `tests/contract/review-ab-replay.test.mjs`; `tests/contract/terminal-chain.test.mjs`; `tests/contract/acceptance-plan.test.mjs` | `none` | wh-review、run-phase、build-code、P3、T009 |
| `P3` | `phases/P3-page-routes-handoff.md` | `这一 Phase 交出什么？` | `skills/answer-as-page/scripts/build-page-data.mjs`; `skills/answer-as-page/templates/overview-template.html`; `skills/answer-as-page/SKILL.md`; `workflows/make-decision/flows/planning/SKILL.md`; `workflows/make-decision/flows/normal/SKILL.md`; `workflows/make-decision/flows/small/SKILL.md`; `skills/stage-handoff/SKILL.md`; `tests/contract/page-display-surface.test.mjs`; `tests/contract/route-display-surface.test.mjs`; `tests/contract/handoff-display-surface.test.mjs`; `tests/contract/answer-as-page-skill.test.mjs`; `tests/contract/cockpit-autogen.test.mjs` | `P1、P2` | 页面/路线/handoff 读者、用户、T009/T010 |

pre cohort 的旧任务卡只读保留，在本文件中没有有效行。

## 并行与合并导航（人读指针）

同组 Phase 输入独立、写集互斥、验收独立才一起做；共享路径按依赖边定先后写主，汇合点、首判与终末承接见下表。本组由 `Execution Index` 的「依赖」列与各 Phase 的「每个文件由谁改，先做什么？」责任段算出，只排期、不判包界，不新增状态列或第二份排期账本。

**「可并行组」**：由依赖与写入集列算出。P1 与 P2 无依赖边且写集无交集，可同跑；P3 有 P1、P2 两条依赖边，等两者交回后再做。P1 内 T001→T002→T003→T004 串行；P2 内 T001/T002 并行、T003 依赖；P3 内 T001/T002/T003 可并行，但整体等 P1/P2 当前代码与冻结接口可读。写集路径以 `Execution Index` 列为准，不从分组反推或覆盖。

| 组与 Phase | 前置与可并行条件 | 共享路径与先后写主 | 合并点 | 首判与终末 AC 指针 |
| --- | --- | --- | --- | --- |
| 组一：P1、P2 | 无前置；P1/P2 写集不相交、互不消费，可并行 | 无共享路径；P1 写主独占其写入集，P2 写主独占其写入集；写集外不授权 | P1 由 T004 最后合并重读当前字节并跑门禁；P2 由开发写主合并并由独立验收者判；两者交回后进组二 | `spec.md` Appendix A 的 `AC-STATUS-001`–`006`、`AC-RTB-001`–`004`；各 Phase 的「Done」 |
| 组二：P3 | 依赖 P1、P2 已实现并冻结接口；组一交回后开工 | 无共享写集；P3 独占其写入集；P1/P2 只读 | T001–T003 汇合后由 `p3-acceptance-verifier` 统一写共享 AC 原件；页面六项由 `p3-page-reviewer` 读 | `spec.md` Appendix A 的 `AC-DISP-001`–`005`；P3 的「Done」 |

真实并行组出现重叠路径时，回 `spec.md` 与原 Phase owner 改成有实际依赖的串行，再更新本导航；冲突回原 writer。命令、oracle、证据、Task 正文与执行状态只在各自 Phase/任务事实，不在本节另存。

## 读取规则

- 先读 `spec.md` 的「实现设计（全局权威）」与 Appendix A，再按 authority ref 打开对应 Phase；各 Phase 的本地写集、门禁、oracle 与 STOP 只在 Phase 正文。
- 索引与 Phase 契约头的写集、依赖、消费者不一致时停止声明完成；缺件、额外文件或不连续编号不得由旧 plan/tasks 代偿。
- 执行事实（测试回执、审查原件、Phase 进度）写在任务事实与 `quality/evidence/build-code/`，不回写本索引或 Phase 正文。

## 历史边界

- `specs/archive/**` 与旧任务卡只读保留，不成为本卡 writer 或事实源。
- 本文件由主会话在规格合并时更新；P1/P2/P3 的独立 Phase 仍是各包唯一正文，不改其内容。
