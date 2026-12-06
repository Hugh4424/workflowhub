# Phase 索引 — 小改动边设计边开发

指向各 Phase 独立权威的纯指针。本文件由 Phase 标题重新生成，没有实现或完成权威。
每个 `phases/P<n>-*.md` 恰好一行；引用与字段从实际 Phase 契约头读取。
核对的是实际指针可读与职责，不以 hash 或认证回读判完成。

## 这份索引回答什么？

各步各交什么、谁先谁后。判据、命令与证据一律留在各自 Phase 正文，本文件不复制。

七个包对应七个 Phase，一个包一个 Phase，一个 Phase 一条交付与验收线：

- P1 是入口与轻档：四档全靠人手选、判级只认用户原话；小改动路线改成按 Phase 交接，spec-maker 接这条路线。
- P2 是并行：两个 Phase 的记录各归各行、读侧不按行位置猜，写集相交又没声明先后就开不了工。
- P3 是闸门：跳过拆包或只交空壳时，检查器退非零并点名缺哪一节。
- P4 是搬家：派发口径归入口，五支单元技能只剩自己的义务与三段式。
- P5 是正本：五类列名、逐格定义、问句合计数与八字段证据各只剩一处；四类、卡、贴卡与审查都按它走。
- P6 是质量对等：小改动按与普通同样的审查与证据收口，并真交出过一条完整证据。
- P7 是回放：一个没参与讨论的人只拿两份文件走完全程，卡点回填后重走为零。

## 每一步各是什么

编号连续，不跳号；写集与依赖的完整值在下面的 `Execution Index`，这里只给一句结果。

| 编号 | 名字 | 一句结果 | 依赖 | 材料状态 |
| --- | --- | --- | --- | --- |
| P1 | 入口与轻档路线一起交，一个问题一条验收 | 入口四档靠人手选、判级只认原话；小改动路线按 Phase 交接，spec-maker 接这条路线并自派两路审查 | 无 | written — 卡已落盘，未执行 |
| P2 | 两 Phase 并行的记录分键与开工准入 | 两个 Phase 各写一份步证据、各归各行；多 Phase 读侧要显式给 `--phase`；写集相交又没声明先后就开不了工 | 无 | written — 卡已落盘，未执行 |
| P3 | 跳过拆包会被抓住 | 拆包三节不成形、内容占位或只做一个方向时，检查器第 2 步退非零并点名缺哪一节 | P1、P2 | written — 卡已落盘，未执行 |
| P4 | 派发口径归入口，单元技能只留自己的义务 | 主会话只读入口就答得出六类派发口径；五支单元技能里委派判据正文 0 处且每条有搬去的去处 | P1、P2 | written — 卡已落盘，未执行 |
| P5 | 四类收敛只剩一套正本，卡与审查按同一套走 | 五类列名与逐格定义各只剩一处正本；四类按同一套走；卡写到可实现；贴卡有定时序；没派审查有具名缺口 | P1、P3、P4 | written — 卡已落盘，未执行 |
| P6 | 小改动按与普通同样的审查与证据收口 | 小改动没有一处免审、环 9 是 required 且计入分母、并真交出过一条带独立 verdict 与下游接受的证据 | P1、P2、P3、P4、P5 | written — 卡已落盘，未执行 |
| P7 | 没参与讨论的人只拿两份文件走完全程 | 正文补上三样，一个没读过这些文件的人只拿两份文件走完全程，卡点回填后重走为零 | P1、P6 | written — 卡已落盘，未执行 |

「材料状态」只记卡写没写完，不记执行进度。
跑没跑过、验没验过只读各自 Phase 正文与任务事实，本索引不载执行状态。

## Execution Index

> 校验器用，人可跳过：本表只放指针与字段，正文在各自 Phase 文件。

每 Phase 恰一行，`P1` 到 `P7` 连续。

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-入口与轻档路线.md` | `这一 Phase 交出什么？` | `runtime/task/final-chain-runner.mjs`、`runtime/task/final-chain.mjs`、`tests/contract/final-chain-runner.test.mjs`、`tests/contract/final-chain-declarations.test.mjs`、`tests/contract/final-chain-negatives.test.mjs`、`docs/architecture/move-map.json`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`skills/decision-log/templates/decision-log-template-v2.md`、`skills/decision-log/SKILL.md`、`tests/contract/make-decision-flow.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`workflows/make-decision/step-consumer-design.md`、`tests/contract/check-stage-steps.test.mjs`、`tests/fixtures/light-route-controlled/tasks.json`、`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/catalog.yaml`、`workflows/make-decision/skill-deps.yaml` | none | 入口路由的接手执行者、以后跑小改动任务的人、包 3 与包 7 的作者 |
| `P2` | `phases/P2-两Phase并行的记录与准入.md` | `这一 Phase 交出什么？` | `runtime/task/task-store.mjs`、`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、`tests/contract/p9-step-evidence-provenance.test.mjs`、`tests/contract/light-implementation-review.test.mjs`、`tests/contract/parallel-cursor-read.test.mjs`、`tests/contract/phase-write-set-overlap.test.mjs`、`skills/run-phase/SKILL.md` | none | 同时跑两个 Phase 的执行者、排多 Phase 计划的人、包 5 的并行场景读者 |
| `P3` | `phases/P3-跳过拆包会被抓住.md` | `这一 Phase 交出什么？` | `workflows/make-decision/steps.json`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/planning/steps.json`、`tools/cli/check-stage-steps.mjs`、`tests/contract/check-stage-steps.test.mjs` | P1、P2 | 跑 make-decision 的任务执行者、本任务收口者、包 5 的陌生人回放 |
| `P4` | `phases/P4-派发口径归入口单元只留义务.md` | `这一 Phase 交出什么？` | `workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/build-plan/SKILL.md`、`workflows/build-prd/SKILL.md`、`workflows/build-code/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/decision-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/run-phase/SKILL.md` | P1、P2 | 接包的主会话、五支单元技能的执行者、包 7 的内容改写者与本任务收口者 |
| `P5` | `phases/P5-四类收敛只剩一套正本.md` | `这一 Phase 交出什么？` | `skills/talk-with-zhipeng/SKILL.md`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`skills/decision-maker/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/make-decision.md`、`skills/wh-review/contracts/unit-card.md`、`skills/phase-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/decision-maker/templates/cold-read.md`、`skills/decision-maker/templates/adversarial.md`、`skills/decision-maker/templates/package-context.md`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/build-plan/SKILL.md`、`workflows/build-prd/SKILL.md`、`workflows/build-code/SKILL.md`、`docs/standard-workflow.md`、`tools/cli/run-checks.mjs` | P1、P3、P4 | 逐包收敛的执行者、五支单元技能的执行者、下一位包作者与本任务收口者 |
| `P6` | `phases/P6-小改动按同等质量收口.md` | `这一 Phase 交出什么？` | `workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/SKILL.md`、`skills/stage-close/SKILL.md`、`docs/standard-workflow.md`、`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/build-code.md`、`workflows/make-decision/step-consumer-design.md`、`tests/contract/make-decision-flows.test.mjs`、`runtime/task/final-chain.mjs`、`tools/cli/check-stage-steps.mjs`、`tests/contract/final-chain-declarations.test.mjs`、`tests/contract/final-chain-negatives.test.mjs`、`tests/contract/final-chain-runner.test.mjs` | P1、P2、P3、P4、P5 | 跑小改动任务的执行者、判完成的人、小改动路线的下一位作者与本任务收口者 |
| `P7` | `phases/P7-陌生人只读两份文件走完全程.md` | `这一 Phase 交出什么？` | `workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json` | P1、P6 | 判「完成」的人、下一位跑小改动的人与本任务收口者 |

pre cohort 的旧任务卡只读保留，在本文件中没有有效行。

## 并行与合并导航（人读指针）

同组 Phase 输入独立、写集互斥、验收独立才一起做；共享路径按依赖边定先后写主。

**「可并行组」必填行**：只由 `Execution Index` 的「依赖」列与「写入集」列算出，
不新增字段、不建第二份排期账本；它只排期，不判包界。
四条算法：① 候选集＝只按依赖列算出的静态拓扑层，不引入完成状态；
② 冲突判定＝两 Phase 的写入集有交集即冲突，同一路径的不同字段也算；
③ 分组＝层内两两判写入集是否相交，不相交即可同跑，求最大可同跑集合，
不取连通分量，并列最优时取 Phase 号序列字典序最小；
④ 排序＝组按组内最小 Phase 号升序，组内按 Phase 号升序。
判据：同一份索引用同一算法跑两次、或两人各跑一次，输出逐字节相同。
反例（证明不是连通分量）：无依赖时 `P1` 写 `a`、`P2` 写 `a,b`、`P3` 写 `b`，
唯一期望 `{可同跑:[P1,P3], 之后:[P2]}`；算成三张同组串行即判算法错。

### 七个 Phase 重算的写序与并行读数（2026-12-05，按四条算法重算）

本节取代此前所有读数。**同一份索引只留这一个答案。**

按 `Execution Index` 的「依赖」列与「写入集」列重算。
写集相交的有 16 对，远近多于同层可同跑的对数；交集只决定先后写主，不决定合并。

拓扑层（只看依赖列，`P1`–`P7` 七行）：

| 层 | 成员 | 说明 |
| --- | --- | --- |
| 层 0 | `P1`、`P2` | 都无前置；两卡写集不相交（`P1` 写入口与轻档路线，`P2` 写并行记录与准入） |
| 层 1 | `P3`、`P4` | 都等层 0 交回；两卡写集不相交（`P3` 写四张步骤表与检查器，`P4` 写五处入口与五支单元技能） |
| 层 2 | `P5` | 等 `P1`、`P3`、`P4`；它要读三张卡交回的正本与缺口通道 |
| 层 3 | `P6` | 等 `P1`、`P2`、`P3`、`P4`、`P5`；材料口径、矩阵与证据都要在前五张卡的字节上判 |
| 层 4 | `P7` | 等 `P1`、`P6`；回放要读前两张卡交回的两份文件当前字节 |

层内求最大可同跑集（写集有交集即冲突），并列取字典序最小：

#### 唯一期望输出（本索引只留这一处）

`[P1,P2] → [P3,P4] → [P5] → [P6] → [P7]`

读法：同组内的 Phase 写集两两不交，可同批开工；组间按箭头顺序。
这一行由 `P1`–`P7` 七行依赖列重算：
`P3`、`P4` 都依赖 `P1`、`P2`，所以排在层 1；`P5` 依赖 `P1`、`P3`、`P4`，排在层 2；
`P6` 依赖 `P1`、`P2`、`P3`、`P4`、`P5`，排在层 3；`P7` 依赖 `P1`、`P6`，排在层 4。
层 0 的 `P1` 与 `P2` 写集不交；层 1 的 `P3` 与 `P4` 写集不交。
组内某两卡若改同一文件，后写者开工前重读前写者当前字节。

#### 这三处写主写进依赖列，不靠文字约定

- `P1` 前写 `workflows/make-decision/SKILL.md`、`flows/small/SKILL.md`、`flows/small/steps.json`、
  `flows/normal/SKILL.md`、`flows/planning/SKILL.md` 与 `tests/contract/make-decision-flows.test.mjs`，
  `P4`、`P5`、`P6`、`P7` 后写并重读。
- `P1` 前写 `skills/spec-maker/SKILL.md` 与 `skills/task-maker/SKILL.md`，
  `P4`、`P5` 后写并重读。
- `P2` 前写 `skills/run-phase/SKILL.md`（后写者 `P4`、`P5`）与 `tools/cli/check-stage-steps.mjs`
  （后写者 `P3`、`P6`）；后写者开工前重读 `P1`、`P2` 交回的当前字节。

前写者未执行时，后写者**不得**先动该共享路径：停该路径、记 `blocked` 与等待条件，
不把「谁先开工谁当写主」当排序依据——那会让同一文件的两个写者随时对撞。

## 后面还有谁

本索引只有 P1 到 P7 七行，没有空号，七张卡各有自己一行；七行对应七个包，一个包一个 Phase。
编号由 2026-12-05 的重切统一分配：包 1 取 P1；包 2 取 P2；包 4 取 P3；包 6 取 P4；
包 7 取 P5；包 3 取 P6；包 5 取 P7。
重切前这七个包被切成 16 张卡（一包多 Phase），那版编号已废止；
本次按「Phase 数量不多于包数量、一个包一个 Phase」重排，原来的卡片内容与任务全部并入本表七张卡，无内容丢弃。

包 3 与包 5 的判据仍在 `spec.md` 的「包 3 增量」与「包 5 增量」两节，七张卡各写自己的增量与验收，
不复制那两节的判据。

七个包为什么各成一个 Phase、而不是再合并：见各卡「为什么现在做，依据是什么？」的「为什么这些内容在一个 Phase」段，
以及 `skills/spec-plan/templates/phase-template.md` 的 S1–S4；本索引不另写第二份判据。
