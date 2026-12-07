# Phase P4 — 小改动审查与收敛质量（R6、R7、R11、R14）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 本卡只覆盖包 4；包 5 的 spec-maker 正文、包 6 的 task-breakdown 与内核最低线、包 7 的其它三单元不在本卡写集。

本文件写给本 Phase 的实施者、独立审查者与下一位读流程的人。

**路径基准**：本卡与 `spec.md` 里的 `quality/...` 都是任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206` 下的路径；仓库根下没有这些文件。`skills/`、`workflows/`、`tests/`、`specs/` 才是仓库根相对路径。
读完要能指出：先改哪一处、按什么命令判、哪里会红、红后回哪里、谁先写谁接手。

## 为什么现在做，依据是什么？

小改动路线现在第 3 步就派 decision-maker 做薄收敛，第 4 步只保留「一张十一格卡＋一次冷读」，第 5 步才派 spec-maker。同一包因此有两套设计、两套未决和两次交接：R6 说「小改动由 spec-maker 从收敛做到 Phase」，R7 说「不固定派 decision-maker」，R14 说「异源审不因轻档豁免」，但 small 第 3/4 步与内核旧小改动档仍把旧形状留在正文里；根路线表三处写 interim，读者不知道哪句是当前。包 4 要做的是删掉这条旧链、把同一 spec-maker 从收敛接到 Phase，并把方向审/异源审归属写死；只做减法，不加负例、不加检查器。

- **结果**：small 第 3/4 步零 decision-maker、无薄收敛；第 3/4/5 步同一 spec-maker；根/内核去 interim 与旧轻档；方向审归 task-breakdown 第 9 条、异源审归 spec-maker 第 6 步；删减有前后对照；写集相交与最多三包在途保留。
- **非目标**：不改 P5 的 `skills/spec-maker/SKILL.md`（第 50-51 行 stale pointer 只交定向修复清单）；不改 P6 的 `skills/task-breakdown/SKILL.md` 第 9 条与内核「单元最低流程件」；不改 P7 的四单元正文与根派发节的其它行；不改 `spec.md`、`phases/index.md`、`decision-log.md` 正文；不改历史原件；不新增检查器、负例、阶段或第二套账。
- **与其它 Phase 的区别**：P5 改 spec-maker 与路线归属；P6 改 task-breakdown、内核最低线与索引；P7 改其它三单元与根派发节；P4 收小改动整链的旧薄收敛、审查归属与减法。
- **依据**：`decision-log.md:159-162,166-188`（R6/R7/R11/R14 原话与意图）；`:314,317`（三路线分工与写主）；`020-outline-skeleton.md:13,23-24,31,40`（包 4 边界、顺序、整链验收、provider 风险）；`research 003` E1–E5、S1–S9（代码事实，P6/P7 已承接部分）；`research 005` F01、F02、F05、F06（方法事实）；`spec.md#appendix-c`（P6 已交付的索引与方向审）。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-006 | 完整审查小改动流程所有问题并防止复发 | `decision-log.md:159,166-170` | 确认问题各有实施归属；正常入口能走通；不靠删审查/验证省事 | 小改动执行者｜选档与逐包派工时｜small 第 3/4 步与整链｜能按一条作者链走完｜不只修当前报错 | T001、T005 的验收 |
| R-007 | 四单元派发按任务判定，口径与质量最低线统一 | `decision-log.md:160,172-176` | 派发不再固定 decision-maker；同类任务同类质量 | 主会话/执行者｜派 spec-maker 时｜根四路线表与 small 第 3 步｜能说出按任务派谁｜不按谁派活 | T001、T002 的验收 |
| R-011 | 不靠负例或事后检查，正常流程能走通 | `decision-log.md:161,178-182` | 一条主路径；例外收一处；矛盾旧规则删掉；不加负例/检查器 | 流程维护者｜读 small/根/内核时｜删减前后对照｜能读懂唯一主路径｜不再现场裁决 | T004 的验收 |
| R-014 | 方向审属 task-breakdown，异源审属 spec-maker，不受任务类型影响 | `decision-log.md:162,184-188` | 两处审查写进各自必做项；不按路线/类型增减 | 小改动执行者/审查者｜拆包后与设计后｜small 第 5 步与根质量项表｜能指出两处归属｜不因小改动省异源 | T003 的验收 |

## 本 Phase 交出什么？

- **本 Phase 结果**：small 第 3/4 步由同一 spec-maker 承接、无薄收敛与 decision-maker；根/内核去 interim 与旧轻档；两处审查归属写死；删减前后对照；写集相交与并行上限回归；本卡、规格增量、双路审原件、陌生人原答、机械自检、人话卡与复盘。
- **改动前**：small 第 3 步派 decision-maker、第 4 步 `thin-convergence` 只保留一张卡＋一次冷读；根三处 interim；内核小改动档写「不强制完整三角色」；small 术语表仍写「decision-maker 包卡」。
- **改动后**：small 第 3 步派 spec-maker、第 4 步 `convergence` 产完整十一格＋11 行映射、第 5 步同一实例；根四路线表/小改动块/质量项表/六类时机去 interim；内核小改动档与普通同形、质量项不减；small 第 5 步写明方向审归 task-breakdown 第 9 条、异源审归 spec-maker 第 6 步、不可用记 unavailable。
- **与相邻 Phase 的边界**：P5/P6/P7 已交付的正文只读；P1–P3 的真实运行是整链验收输入（P1/P3 只有设计卡、P2 仍是停止旧稿，均未实施），未交付前 AC-P4-006 记 `incomplete`；`skills/spec-maker/SKILL.md:50-51` 的 stale pointer 交 P5 写主定向修复。
- **主要风险**：只改 small 不改根/内核；删减过度删掉两路审/写集/并行；改测试求绿；把 P1–P3 未运行写成整链通过。
- **下一步**：用户确认本卡后，由 run-phase 按 T001→T002→T003→T004→T005→T006 实施；T005 的整链部分等 P1–P3 真实运行后补跑，未补跑前记 incomplete。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `workflows/make-decision/flows/small/SKILL.md` | MODIFY | T001（第 3/4/5 步、术语表） | T003（第 5 步两路审段）、T004（删重复） | FR-P4-001/003/004 |
| `workflows/make-decision/flows/small/steps.json` | MODIFY | T001 | 无 | FR-P4-001 |
| `workflows/make-decision/SKILL.md` | MODIFY | T002（四路线表、小改动块、质量项表、六类时机） | T003（质量项表前一句） | FR-P4-002/003 |
| `skills/unit-kernel/SKILL.md` | MODIFY | T002（小改动档） | T004（删旧形状残留） | FR-P4-002/004 |
| `tests/contract/p4-unit-roles.test.mjs` | MODIFY | T001（small 断言与 `P21_ROUTES`） | 无 | AC-P4-001 |
| `tests/contract/p7-dispatch-routes.test.mjs` | MODIFY | T001（第 4 步断言） | T002（interim 断言）、T003（第 5 步归属断言） | AC-P4-001/002/003 |
| `tests/contract/make-decision-flows.test.mjs` | MODIFY | T001（small 7 步与第 3/4 步断言） | T004（术语表删除断言） | AC-P4-001/004 |
| `workflows/make-decision/step-consumer-design.md` | MODIFY | T001（small 第 4 行 slug 与描述） | 无 | FR-P4-001 |
| `tests/contract/p6-small-method-flags.test.mjs` | MODIFY | T001（七步 slug 数组） | 无 | FR-P4-001 |
| `tests/fixtures/light-route-controlled/tasks.json` | MODIFY | T001（路线步骤 slug） | 无 | FR-P4-001 |
| `skills/spec-maker/SKILL.md` | **DO NOT TOUCH** | P5 写主 | 只交定向修复清单 | `decision-log.md:317`；`020:24` |
| `skills/task-breakdown/SKILL.md`、`skills/wh-review/**` | **DO NOT TOUCH** | P6/P5 已交付 | 只读引用 | 本卡不改已交付正文 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 主会话单写主 | 主会话串行并入本增量 | R22；本卡只交 `spec-delta.md` |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **DO NOT TOUCH** | 主会话 | 主会话并入索引行草案 | R22；P4 行已在索引，写集列由主会话按本卡更新 |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读，不改正文 |
| `phases/P1-*.md`、`phases/P2-*.md` | **DO NOT TOUCH** | 旧方向草稿 | 无 | 只读保留，不进本包验收 |

共享路径：`workflows/make-decision/flows/small/SKILL.md` 由 T001→T003→T004 串行；`workflows/make-decision/SKILL.md` 由 T002→T003 串行；`tests/contract/p7-dispatch-routes.test.mjs` 由 T001→T002→T003 串行；`tests/contract/make-decision-flows.test.mjs` 由 T001→T004 串行。后写者开工前重读前写者当前字节，不拿旧字节覆盖。

## 任务卡

### T001 — small 第 3/4 步交给 spec-maker，删薄收敛与 decision-maker

本卡先把小改动第 3/4 步的作者从 decision-maker 换成 spec-maker，并把第 4 步从「一张卡＋一次冷读」改成完整十一格＋11 行映射；第 5 步只写「同一实例续写」，不再说「分包完成后才派」。先做这一步，因为 T002 的根/内核与 T003 的审查归属都以新的作者链为参照。

- **Source / FR / AC**：`R-006`、`R-007`；`FR-P4-001`；`AC-P4-001`
- **Files / symbols**：`workflows/make-decision/flows/small/SKILL.md` 的 `### 3. bounded-research`（`:116-126`）、`### 4. thin-convergence`（`:128-136`）、`### 5. per-phase-pipeline`（`:142`）；`workflows/make-decision/flows/small/steps.json` 的第 3 步（`:45`）与第 4 步（`:59-62`）；`tests/contract/p4-unit-roles.test.mjs`（`:54`、`:289`）；`tests/contract/p7-dispatch-routes.test.mjs`（`:150-157`）；`tests/contract/make-decision-flows.test.mjs` 的 small 块；`workflows/make-decision/step-consumer-design.md:35`；`tests/contract/p6-small-method-flags.test.mjs:53`；`tests/fixtures/light-route-controlled/tasks.json:16`；符号：`### 3. bounded-research`、`### 4. thin-convergence`、`step_slug`、`P21_ROUTES`
- **Action**：第 3 步「本路线派谁」「谁补」改为 spec-maker 实例（`skills/spec-maker/SKILL.md` 第 3 步调研收敛）；第 4 步 `thin-convergence` 改名 `convergence`，产物改为「本包完整十一格卡（含配套与影响）＋11 行『格→FR→AC』映射」，删「一张卡＋一次冷读」「不做完整三角色、不强制对抗九问」「缺口四件」旧例外，只留「未定轴交第 5 步澄清」；第 5 步「分包完成后派 spec-maker」改为「第 3、4 步的同一 spec-maker 实例接着写 spec 增量与逐张 Phase 卡」；拆包仍在第 2 步（task-breakdown 第 0、9 条），第 3 步只在拆包与方向审完成后才派。`steps.json` 第 3 步「谁补」、第 4 步 `step_slug`/`method_anchor`/`observable_result`/`completion_evidence` 同批改；第 4 步完成证据只放十一格卡与 11 行映射（加 facts），不放两路审；两路审对象是第 5 步的规格增量，按 spec-maker 第 6 步在第 5 步声明。收敛清单该包块保留「当前方案卡」「当前冷读」两行，当前冷读指向 spec-maker 第 6 步同源审查原件的冷读栏（六问＋「六问全答出」），不另做一次独立冷读；`tools/cli/check-stage-steps.mjs` 的 light-route 判据不改。slug 改名同批改 3 个消费者：`workflows/make-decision/step-consumer-design.md:35`、`tests/contract/p6-small-method-flags.test.mjs:53`、`tests/fixtures/light-route-controlled/tasks.json:16`。测试同批对齐，不删测试；`p4-unit-roles` 的 normal `write-light-materials` 分支不套到 small（small 没有该步骤），small 单独断言第 3/4 步作者与 slug。
- **Inputs**：R6/R7 意图；small 当前 7 步与 `thin-convergence` 原文；`skills/spec-maker/SKILL.md` 第 3/4/5 步；`p4-unit-roles`、`p7-dispatch-routes`、`make-decision-flows` 当前断言；`020-outline-skeleton.md:13`。
- **Outputs / failure**：输出新 small 正文/步骤表与三处测试；失败是仍出现 decision-maker、仍保留薄收敛或一次冷读、`steps.json` 与正文不一致、删测试求绿。
- **Boundary / DO NOT TOUCH**：不改根/内核（T002）、不改 small 第 5 步两路审段（T003）、不改 `skills/spec-maker/SKILL.md`、`skills/task-breakdown/SKILL.md`、`spec.md`、`phases/index.md`、`decision-log.md`；不新增测试文件、检查器或负例。
- **Dependency**：`none`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读 small SKILL 与 steps.json；跑三处合同测试；`grep -c 'decision-maker'` 与 `grep -c '薄收敛'` 判零。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs`
- **expected_exit**：`RED 1（新断言在旧正文上失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-SMALL-AUTHOR` 断言 small 第 3/4 步作者是 spec-maker、第 4 步 slug 是 `convergence` 且产物含 11 行映射；先按新契约改测试断言，在旧正文上跑，断言失败，退出非零。零 decision-maker 由 `08-selfcheck.txt` 的 `grep -c` 计数判，不写成新的否定测试断言。
- **GREEN oracle**：ORACLE-P4-SMALL-AUTHOR
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`（实施后由 run-phase 追加）；当前设计证据 `03-converge.md`、`spec-delta.md`
- **STOP / recovery**：仍出现 decision-maker、仍保留薄收敛/一次冷读、steps.json 与正文不一致、删测试求绿，停 T001，回本卡作者改判据；不跳过直接做 T002。
- **Coverage limit**：只证 small 正文/步骤表与三处测试；不证根/内核、整链与 P1–P3。
- **Done**：第 3/4 步作者 spec-maker；第 4 步 slug `convergence`；第 3/4 步作者槽 `grep -c 'decision-maker'` = 0（整文件允许一句显式「不派 decision-maker」）；`grep -c '薄收敛'` = 0；第 5 步写同一实例；四组测试绿；slug 消费者同步；`git diff --name-only` 只含本任务写集。

### T002 — 根入口与内核去 interim、去旧轻档

本卡把根四路线表、小改动块、质量项表、六类派发时机与内核小改动档改到目标态；不删其它行，不改 P7 已交付的四单元派发节。T001 交付后开工，因为两者共享 `p7-dispatch-routes.test.mjs`。

- **Source / FR / AC**：`R-007`、`R-006`；`FR-P4-002`；`AC-P4-002`
- **Files / symbols**：`workflows/make-decision/SKILL.md` 的四路线表小改动行（`:557`）、小改动块（`:575-576`）、四项质量项表（`:589`）、六类时机（`:597`）；`skills/unit-kernel/SKILL.md` 的三档写作规模小改动档（`:191`）；`tests/contract/p7-dispatch-routes.test.mjs` 的 interim 断言（`:103-104`）；符号：四路线表小改动行、小改动块、四项质量项表、六类时机、`interim`
- **Action**：小改动行删「目标态/interim/owner＝包 4」，改为「7 步；第 3 步起同一 spec-maker 从调研收敛做到 Phase（作者链与产物只读 `workflows/make-decision/flows/small/SKILL.md` 第 3/4/5 步）；不派 decision-maker」；小改动块删 `:576` interim 行，改为同一作者槽；质量项表小改动列写「spec-maker 同一实例（第 3 步起）」；六类时机写「普通第 4 步；小改动第 2 步拆包与第 9 条方向审完成后，第 3 步派 spec-maker」——第四处也删「第 4 步拆包完成后」；内核小改动档删「一张十一格卡＋一次冷读」「不强制完整三角色」，改为「与普通档同形；两路审与方案卡人话标准只读 `skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；质量项不因路线减件」——只留指针，不重述完整规则（P-001）；`p7-dispatch-routes` 的 interim 断言改为目标态断言。
- **Inputs**：当前根四路线表与小改动块；内核三档写作规模；R6/R7/R14；下游读者提出的「拆包在哪」缺口与已补的 FR-P4-001/002。
- **Outputs / failure**：输出根/内核目标态与测试；失败是仍有一处 interim、内核仍写旧轻档、六类时机仍写「第 4 步」、只改路线表不改内核、删测试求绿。
- **Boundary / DO NOT TOUCH**：不改 small 正文（T001）、不改 spec-maker/task-breakdown/wh-review、不改四单元派发节的其它行、不改 `spec.md`/`index.md`/`decision-log.md`；不新增检查器或负例。
- **Dependency**：`T001`（同写 `p7-dispatch-routes.test.mjs`；T001 先写第 4 步断言）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：`grep -c interim` 根 = 0；`grep -c '一张十一格卡＋一次冷读'` 内核 = 0；跑 `p7-dispatch-routes` 与 `make-decision-flows`。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs`
- **expected_exit**：`RED 1（新断言在旧正文上失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-ROOT-KERNEL` 断言根小改动行含「spec-maker 第 3 步起」、内核小改动档含「与普通档同形」；先改测试断言，在旧正文上跑，断言失败，退出非零。零 interim 由 `08-selfcheck.txt` 的 `grep -c` 计数判，不写成新的否定测试断言。
- **GREEN oracle**：ORACLE-P4-ROOT-KERNEL
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`
- **STOP / recovery**：任一处 interim 仍在、内核仍写旧轻档、六类时机仍写第 4 步，停 T002，回本卡作者补；不为绿删其它行。
- **Coverage limit**：只证根四处与内核一行；不证整张路线表的每条细节，不证真实派发。
- **Done**：根 `grep -c interim` = 0；内核 `grep -c '一张十一格卡＋一次冷读'` = 0；根小改动行/块/质量项表/六类时机同指 spec-maker 第 3 步起；测试绿；diff 只含本任务写集。

### T003 — 方向审/异源审归属写进 small 与根，不随任务类型变

本卡把 R14 的两处归属写进 small 第 5 步与根质量项表；task-breakdown 第 9 条与 spec-maker 第 6 步是 P6/P5 已交付正文，只引用不改写。

- **Source / FR / AC**：`R-014`；`FR-P4-003`；`AC-P4-003`
- **Files / symbols**：`workflows/make-decision/flows/small/SKILL.md` 的第 2 步（`:106-114`）与第 5 步设计侧两路审段（`:146-152`）；`workflows/make-decision/flows/small/steps.json` 第 2 步 `completion_evidence`；`workflows/make-decision/SKILL.md` 的四项质量项表前（`:585`）；`tests/contract/p7-dispatch-routes.test.mjs` 的 small 方向审/异源审断言；符号：第 2 步、第 5 步设计侧两路审段、四项质量项表、`direction`/`异源审` 单元格
- **Action**：small 第 2 步写「按 `skills/task-breakdown/SKILL.md` 第 0–9 条做，含第 9 条方向审的 `ref`＋`sha256` 原件；方向审在拆包结果展示后、交每包人话卡前完成」；`steps.json` 第 2 步 `completion_evidence` 加 `quality/evidence/breakdown/`。small 第 5 步写「先定稿规格增量并完成两路审，再写第一张 Phase 卡」，并补三句——①方向审不在本路线另设，按 task-breakdown 第 9 条在拆包后执行；②异源审按 `skills/spec-maker/SKILL.md` 第 6 步；③两条都不因小改动或任务类型增减；异源不可用记 `unavailable`，不记 pass，不省成同源。根质量项表前补一句「在 spec-maker 服务的普通/小改动路线上，方向审与异源审的归属按 R14；复杂/规划各按自己的审查节，不因小改动减件；路线只决定步骤多少，不决定质量项有无」。测试补 small 第 2 步与第 5 步两句、根表断言。
- **Inputs**：R14 原话；P6 第 9 条；P5 第 6 步；small 当前第 5 步；根质量项表。
- **Outputs / failure**：输出归属句与测试；失败是只在表里写、正文没有、方向审在 small 另设一步、异源审可用同源替代、按任务类型删减质量项。
- **Boundary / DO NOT TOUCH**：不改 task-breakdown 第 9 条、spec-maker 第 6 步、wh-review 合同；不改 small 第 3/4 步（T001）；不改其它路线行；不新增审查步或检查器。
- **Dependency**：`T001`（同写 small 文件；T001 先写第 3/4 步）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：`grep -n 'task-breakdown' small` 命中第 5 步；`grep -n 'spec-maker' small` 命中第 5 步；跑 `p7-dispatch-routes` 与 `p5-review-order`。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p5-review-order.test.mjs`
- **expected_exit**：`RED 1（新断言在旧正文上失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-REVIEW-OWNER` 断言 small 第 2 步含第 9 条方向审、第 5 步同时指明 task-breakdown 第 9 条与 spec-maker 第 6 步、且先规格与两路审再 Phase；旧正文缺这些，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P4-REVIEW-OWNER
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`
- **STOP / recovery**：方向审被写成 small 另设一步、异源审可用同源替代、按任务类型删质量项，停 T003；不改已交付正文求绿。
- **Coverage limit**：只证 small/根的落点句与两处测试；不证真实审查已执行（由 T006 与整链验收另证）。
- **Done**：small 第 2 步含第 9 条方向审与 ref＋sha；第 5 步先规格/两路审再 Phase，三句归属齐；根质量项表前一句齐；两处测试绿；没有新增审查步；diff 只含本任务写集。

### T004 — 做减法并留删减前后对照

本卡删 small 术语表三条旧定义与 T001/T002 留下的重复/矛盾句，留删前删后读数；只删，不加规则、负例或检查器。

- **Source / FR / AC**：`R-011`；`FR-P4-004`；`AC-P4-004`
- **Files / symbols**：`workflows/make-decision/flows/small/SKILL.md` 的术语表（`:39-41`）与重复薄收敛句；`workflows/make-decision/SKILL.md` 的残留 interim（若 T002 未删净）；`skills/unit-kernel/SKILL.md` 的旧轻档残留（若 T002 未删净）；`tests/contract/make-decision-flows.test.mjs` 的 small 术语断言；符号：small 术语表、`decision-maker`、`冷读六问`、`缺口四件`
- **Action**：删 `small:39-41` 三条旧术语定义，改为一句「十一格卡、两路审与方案卡人话标准只读 `skills/unit-kernel/SKILL.md` R6、`skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；本文件不复述」；删残留的薄收敛/冷读/缺口四件事；在 `tests/contract/make-decision-flows.test.mjs` 的 small 块补一句**正向**断言——small 术语表出现「十一格卡、两路审与方案卡人话标准只读 `skills/unit-kernel/SKILL.md` R6、`skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`」这句指针；零旧定义由 `08-selfcheck.txt` 的 `grep -c` 计数判，不写成新的否定测试断言；每条删前在它声称的步骤 `grep` 到同一规则，grep 不到就停删并记缺口，不造空指针；留 `wc -l` 与 `grep -c` 的删前/删后读数；不新增文件/规则/检查器/负例。
- **Inputs**：T001/T002 的改后正文；删前读数 `small` 240 行、`decision-maker` 7 处、`薄收敛` 2 处、根 `interim` 3 处、内核 `一张十一格卡＋一次冷读` 1 处；被删规则在对应步骤的当前正文。
- **Outputs / failure**：输出删后正文与前后对照；失败是只删字不改矛盾、删掉两路审/写集/并行、删后锚断、新增检查器/负例、拿「已删」当读数。
- **Boundary / DO NOT TOUCH**：不删真实判据（两路审、写集相交、最多三包在途、AC 四件、方案卡人话标准）；不删带 owner/恢复条件的未完成行；不改 decision-maker/phase-maker/task-maker；不改 `spec.md`/`index.md`/`decision-log.md`。
- **Dependency**：`T001`、`T002`（先有改后正文才能测删减）
- **Test tier / skill**：`text`＋人工核锚
- **Scenario / fixture or service**：逐文件删后 `grep` 被删节声称的规则仍在对应步骤；跑 `make-decision-flows` 与 `p4-unit-roles`；`markdownlint` 0。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-flows.test.mjs tests/contract/p4-unit-roles.test.mjs`
- **expected_exit**：`RED 1（新断言在旧正文上失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-SUBTRACT` 断言 small 术语表出现新的指针句；删除前术语表没有这句，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P4-SUBTRACT
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`（删前/删后读数）＋`03-converge.md` 的删减清单
- **STOP / recovery**：任一被删规则在对应步骤 grep 不到、删掉两路审/写集/并行、新增检查器/负例，停 T004；改写成一句指针或保留原句，不硬删。
- **Coverage limit**：只证本卡写集内的删减与锚；不证六份技能的总噪音（P6/P7 已各自交付）。
- **Done**：small 术语表三条旧定义删除并换一句指针；被删规则在对应步骤仍可读；删前/删后 `wc`/`grep` 读数落 selfcheck；无新增文件/规则/检查器；`markdownlint` 0；diff 只含本任务写集。

### T005 — 写集相交与并行上限回归、小改动整链验收

本卡先证明删减没有把写集相交拒绝或最多三包在途删掉，再在 P1–P3 交付后跑一次真实小改动整链；P1–P3 未交付时只记 incomplete，不冒充通过。

- **Source / FR / AC**：`R-007`、`R-006`；`FR-P4-005`、`FR-P4-006`；`AC-P4-005`、`AC-P4-006`
- **Files / symbols**：`tests/contract/phase-write-set-overlap.test.mjs`（只读回归，不改）；`tests/contract/p7-dispatch-routes.test.mjs` 的 R21 断言（只读回归，不改）；`workflows/make-decision/flows/small/SKILL.md` 的并发段（只读核对，不改）；`skills/unit-kernel/SKILL.md` 的 R2（只读核对，不改）；任务根 `quality/evidence/make-decision/P4/spec-maker-p4/chain/`（整链回执，新增）；符号：`写集不相交`、`最多三包在途`、`写集相交才串行`、`ORACLE-PAR-WRITE-SET-OVERLAP`
- **Action**：跑 `phase-write-set-overlap` 与 `p7-dispatch-routes`；核 small 并发段仍写「写集不相交」「最多三包在途」「写集相交才串行」，R2 仍写「最多三包同时进行」；P1–P3 交付后，用一次真实小改动任务走入口→意图翻译/确认拆包→第 9 条方向审→spec-maker 第 3/4/5 步→第 6 步两路审→逐卡确认→run-phase 实施（第 8 步独立审测）→逐 AC verdict/disposition/index→收口，回执落 `chain/`；P1–P3 未交付时写 `incomplete`＋owner＋恢复条件。
- **Inputs**：T001–T004 的改后正文；P1–P3 状态；`research 003` E1–E5/S1–S9（只作背景，本任务不修代码）；`020:31` 的整链验收标准。
- **Outputs / failure**：输出两组测试与整链回执或 incomplete 记录；失败是写集相交被放宽、并行上限被删、P1–P3 未交付却写整链通过、只跑设计侧不跑实施侧。
- **Boundary / DO NOT TOUCH**：不改 R2、不改写集相交检查、不改 small 并发段、不新增检查器/门、不把 P5/P6/P7 的既有改动算成本轮写入。
- **Dependency**：`T001`、`T002`、`T003`、`T004`（整链需要最终正文）
- **Test tier / skill**：`contract`＋真实整链
- **Scenario / fixture or service**：两组测试；grep 并发段/R2；P1–P3 交付后跑一次真实小改动任务。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/phase-write-set-overlap.test.mjs tests/contract/p7-dispatch-routes.test.mjs`
- **expected_exit**：`RED 1（若删减把并发段或 R2 删掉，R21/写集断言失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-WRITESET` 断言写集相交且无先后的第二 Phase 仍被具名拒绝、small/run-phase 仍写最多三包在途；若删减把这两处删掉，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P4-WRITESET
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`＋`chain/`（整链回执或 incomplete 记录）
- **STOP / recovery**：写集相交检查被改/删、并行上限被删、P1–P3 未交付却写整链通过，停 T005；整链部分记 `incomplete`，owner＝主会话/包 1–3 作者。
- **Coverage limit**：只证写集/并行回归与一次整链尝试；不证用户效果（返工、卡点、成本）已改善。
- **Done**：两组测试绿；small/R2 并发句仍在；整链回执齐或 `incomplete` 有 owner/恢复条件；diff 只含本任务写集。

### T006 — 收口：全量回归、交付物与原件核对

本卡把前五张的改动收成一次可复验的交付：全量测试、材料检查、文本检查、设计侧双路审原件、陌生人原答、人话卡与复盘的核对。任何一项红都按具名缺口记，不冒充完成。

- **Source / FR / AC**：`R-006`、`R-014`；`FR-P4-007`；`AC-P4-007`
- **Files / symbols**：`quality/evidence/make-decision/P4/spec-maker-p4/`（selfcheck、review、stranger-replay、chat-card、reflection）；不改生产文件；符号：`provider_results`、`逐路状态`、`AC-P4-`、`复盘`
- **Action**：跑七组合同测试、`run-checks`、`markdownlint`；核对同源原件、异源 `review --action=record` 原件（含 `provider_results` 与逐路状态）、每条 finding 四态处置、陌生人原答、人话卡四件＋3–5 句白话、复盘、`change-request-spec-maker.md` 已交 P5 写主；核 `git diff --name-only` 只含写集；`spec.md` 未并入的 FR/AC 覆盖红按具名缺口记 owner＝主会话。
- **Inputs**：T001–T005 的产物；本卡；`spec-delta.md`；索引行草案；设计侧双路审原件。
- **Outputs / failure**：输出全量读数与原件核对表；失败是任一测试红、`run-checks` 有未归因红、异源 unavailable 却记 pass、缺复盘、写了共享正本。
- **Boundary / DO NOT TOUCH**：不改 decision-log、不改 `spec.md`/`index.md`、不改 P1/P2 旧卡、不改包 5/6/7 正文、不为绿改验收。
- **Dependency**：`T001`、`T002`、`T003`、`T004`、`T005`
- **Test tier / skill**：`contract`＋`material`＋人读回放
- **Scenario / fixture or service**：全量命令；真实审查入口；陌生人只给卡与输入；核对原件路径。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/phase-write-set-overlap.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs`
- **expected_exit**：`RED 1（任一 AC 原件缺失时核对失败）；GREEN 0`
- **RED target failure**：`ORACLE-P4-DELIVERY` 断言七条 AC 各有可打开原件、异源逐路状态在场、陌生人原答与复盘在场；缺任一件时核对失败，退出非零。
- **GREEN oracle**：ORACLE-P4-DELIVERY
- **Evidence**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`、`review/`、`stranger-replay/`、`10-chat-card.md`、`quality/evidence/reflection/2026-12-06-spec-maker-p4-unit.md`
- **STOP / recovery**：任一红未归因、原件缺、异源 unavailable 记 pass，停 T006；按具名缺口写 owner 与恢复条件；不改验收。
- **Coverage limit**：只证本包写集与读数；不证整链已真实走通（归 T005 的 P1–P3 条件）、不证 clean-host 安装与业务启用。
- **Done**：七组测试绿；`run-checks` 有真实读数并归因；`markdownlint` 0；双路审原件；陌生人原答；人话卡；复盘；diff 只含写集。

## 开工就绪表（五列，开工前真跑）

本表命令于 2026-12-07T00:01+08:00 在仓库根实际运行；读数为当前字节。实施后按同名命令复跑。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `grep -c '^### [0-9]\.' workflows/make-decision/flows/small/SKILL.md` | `0` | 本表下方原输出；当前命中 7，实施后仍 7 | 机器 | T001 实施者 |
| `grep -c 'decision-maker' workflows/make-decision/flows/small/SKILL.md; grep -c 'decision-maker' workflows/make-decision/flows/small/steps.json` | `0` | 本表下方原输出；当前 7、3，实施后 0、0（零命中时 grep 退出 1，按读数判） | 机器 | T001 实施者；独立审查者复读 |
| `grep -c '薄收敛' workflows/make-decision/flows/small/SKILL.md; grep -c '薄收敛' workflows/make-decision/flows/small/steps.json` | `0` | 本表下方原输出；当前 2、2，实施后 0、0 | 机器 | T001 实施者 |
| `grep -c 'interim' workflows/make-decision/SKILL.md; grep -c '一张十一格卡＋一次冷读' skills/unit-kernel/SKILL.md` | `0` | 本表下方原输出；当前 3、1，实施后 0、0 | 机器 | T002 实施者 |
| `npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/phase-write-set-overlap.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs` | `0` | 本表下方原输出；当前 7 文件 77 测试全绿，实施后仍全绿（断言按本卡同批改） | 机器 | T001/T002/T004/T005/T006 实施者 |
| `node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206/specs/delivery-quality-closeout-20261206 --stage=make-decision` | `1` | 本表下方原输出；当前 `errors=186`，主要是 `spec.md` 未并入 P5/P6/P7 增量、P1/P2 旧卡与索引结构红；实施后不新增 P4 结构红，已知红按具名缺口记 owner＝主会话 | 机器 | T006 实施者 |
| `npx --no-install markdownlint-cli2 "specs/delivery-quality-closeout-20261206/phases/P4-smallflow-quality.md" "quality/evidence/make-decision/P4/spec-maker-p4/spec-delta.md"` | `0` | 本表下方原输出；写卡后 0 error(s) | 机器 | T006 实施者 |

### 原输出（2026-12-07T00:01–00:05）

```text
$ grep -c '^### [0-9]\.' workflows/make-decision/flows/small/SKILL.md
7
$ grep -c 'decision-maker' workflows/make-decision/flows/small/SKILL.md
7
$ grep -c 'decision-maker' workflows/make-decision/flows/small/steps.json
3
$ grep -c '薄收敛' workflows/make-decision/flows/small/SKILL.md
2
$ grep -c '薄收敛' workflows/make-decision/flows/small/steps.json
2
$ grep -c 'interim' workflows/make-decision/SKILL.md
3
$ grep -c '一张十一格卡＋一次冷读' skills/unit-kernel/SKILL.md
1

$ node -e "console.log(require('./workflows/make-decision/flows/small/steps.json').steps.map(x=>x.step_slug).join(','))"
entry-route,outline-hypothesis,bounded-research,thin-convergence,per-phase-pipeline,reflect-and-handoff,closeout

$ npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/phase-write-set-overlap.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs
 Test Files  7 passed (7)
      Tests  77 passed (77)
EXIT:0
```

- `run-checks` 当前 `errors=186`（见 `08-selfcheck.txt` 的完整尾部）；其中大部分是 `spec.md` 尚未并入 P5/P6/P7 增量的 FR/AC 覆盖红与 P1/P2 旧卡/索引结构红，不是本卡正文。实施后若仍红，按具名缺口记 owner，不冒充全绿。
- `markdownlint` 在卡写完后同批跑；当前读数见 `08-selfcheck.txt`。

## 首卡纵切

**公开入口**：`specs/delivery-quality-closeout-20261206/phases/P4-smallflow-quality.md` 与它引的 `spec.md#appendix-c`。
**装配点**：`workflows/make-decision/flows/small/SKILL.md` 第 3/4/5 步与术语表；`workflows/make-decision/SKILL.md` 四路线表/质量项表/六类时机；`skills/unit-kernel/SKILL.md` 小改动档。
**调用者**：小改动路线的主会话与执行者；spec-maker 实例；审查者；流程维护者。
**可见结果**：small 第 3/4 步零 decision-maker、无薄收敛；同一 spec-maker 从收敛做到 Phase；根/内核去 interim；两处审查归属写死；删减有前后对照；写集相交与并行上限保留。
**失败信号**：仍派 decision-maker；仍保留「一张卡＋一次冷读」；根/内核仍写 interim 或旧轻档；异源不可用记 pass；方向审/异源审按任务类型增减；删掉两路审/写集/并行；新增检查器/负例。

首卡六项：

1. **目标**：见「本 Phase 交出什么」。
2. **操作**：T001 改 small 第 3/4/5 步与测试 → T002 根/内核去 interim → T003 两处审查归属 → T004 减法与前后对照 → T005 写集/并行回归＋整链 → T006 收口。
3. **成立条件**：P5/P6/P7 已交付（共享 small/根/内核与测试的当前字节）；基线 `af4dd907`；R6/R7/R11/R14 意图可读；测试可跑；P1–P3 未交付不影响设计，只影响整链 AC。
4. **成败信号**：见「开工就绪表」六行；含一条必须失败的坏例——只把 `thin-convergence` 改名、正文首句仍派 decision-maker，`p4-unit-roles` 必须红；只改 small 不改根，`p7-dispatch-routes` 的 interim 断言必须红。
5. **真跑或替代边界**：本卡的真跑是 grep/四组合同测试/`run-checks`/`markdownlint`；真实整链另交 `chain/` 回执或 incomplete；未跑真实实施，不宣称实施通过；clean-host 与业务启用本任务未验证。
6. **执行者与原件**：T001–T006 实施者；原件落 `quality/evidence/make-decision/P4/spec-maker-p4/` 与本卡。

## 回读契约

回读者只沿卡内指针读，不翻会话、不猜符号。最小输出六项：

1. **这一 Phase 独立交付什么结果**：small 第 3/4 步由 spec-maker 承接、删薄收敛/decision-maker；根/内核去 interim；方向审/异源审归属；减法与前后对照；写集/并行保留。
2. **第一处要读的文件与符号**：`workflows/make-decision/flows/small/SKILL.md` 的 `### 3. bounded-research` 与 `### 4. thin-convergence`；第一处要改的路径：第 3 步作者槽与第 4 步整段。
3. **目标测试在实现前为什么必须失败**：`p4-unit-roles` 现在锁 small 第 4 步派 decision-maker；按本卡改成 spec-maker 后，旧正文必红，失败信号是断言「small 第 4 步作者是 spec-maker」不成立。
4. **写集边界**：见「写集与文件归属」；共享路径按 T001→T003→T004、T001→T002→T003、T001→T004 串行；越界停在 `git diff --name-only` 多出的路径。
5. **缺什么输入、谁补、恢复条件**：P1–P3 真实运行归主会话/包 1–3 作者；`skills/spec-maker/SKILL.md:50-51` stale pointer 归 P5 写主；provider 不可用归审查执行者；`spec.md` 并入归主会话。
6. **回退时保留哪些无关工作和原始失败**：旧正文在 git 历史；旧审查原件不覆盖；只 revert 本次写集，不碰 P5/P6/P7 既有改动与 P1/P2 旧卡。

三句：

- **为什么这条能解决**：把「先薄收敛再 spec-maker」合成一条作者链；把根/内核里会召回旧形状的三处 interim 与一行旧轻档删掉；把两处审查归属写到小改动能读到的地方；删减只删重复/矛盾，保留质量项与并行判据。
- **对应原问题/FR**：R6/R7/R11/R14；FR-P4-001 至 007。
- **残余/未闭环**：P1–P3 真实运行；`skills/spec-maker/SKILL.md:50-51` 定向修复；provider 可用性；整链用户效果未观察。

## 审查分工

- **规格增量＋十一格卡＋意图**：第 6 步同批派同源一份与异源一份，读同一版完整材料（`spec-delta.md`、`03-converge.md`、意图翻译）；合同用 `skills/wh-review/contracts/spec-maker.md`；身份 `stage=make-decision`、`review_track=detail`、`surface=unit/spec-maker`、`unit=spec-maker`；`unit_material` 四键 `{spec_increment, convergence_card, intent_translation, route}`，顶层不放 `spec`/`phase_authorities`/`phase_index`。
- **Phase 卡**：本轮由同源对抗与陌生人首步回放各审一次；T006 不再开第二轮整卡审。若用户要求第二轮属改方向，交用户。
- **实现改动**：run-phase 实施后按 `skills/run-phase/SKILL.md` 第 8 步自派独立审查与独立测试；本卡不新增审查轴。
- **写集相交/并行**：既有 `phase-write-set-overlap` 与 `p7-dispatch-routes` 的断言就是审查证据，不另开第二轴。

## 验收：每条 AC 四件

| AC | 状态 | 通过 | 失败 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P4-001 | pass | small 作者与薄收敛：`small` 第 3 步「本路线派谁」「谁补」点名 spec-maker；第 4 步 slug `convergence`，产物含完整十一格＋11 行映射；收敛清单保留「当前方案卡」「当前冷读」两行，当前冷读指 spec-maker 第 6 步同源审查原件；第 5 步写「第 3、4 步同一 spec-maker 实例」；steps.json 与 3 个 slug 消费者同步；四组测试绿 | 第 3/4 步仍出现 decision-maker；仍保留薄收敛/一次冷读；第 5 步仍写「分包完成后派 spec-maker」；步骤表与正文不一致；slug 消费者漏改；测试未同批改 | 只把 `thin-convergence` 改名、首句仍派 decision-maker → `p4-unit-roles` 红；只改正文不改 steps.json → `p7-dispatch-routes` 红；漏改 p6-small-method-flags → 该测试红 | small 第 3/4 步作者槽 `grep -c 'decision-maker'` = 0（整文件允许一句「不派 decision-maker」）；`grep -c '薄收敛'` = 0；`grep -c '一张卡＋一次冷读'` = 0；四组测试输出；diff `quality/evidence/make-decision/P4/spec-maker-p4/spec-delta.md` |
| AC-P4-002 | pass | 根/内核去 interim：根四路线表小改动行、小改动块、质量项表、六类时机四处不再写「目标态/interim/owner＝包 4」，并写 spec-maker 第 3 步起；六类时机不再写「第 4 步拆包完成后」；内核小改动档改为「与普通档同形」并只指 spec-maker 第 6 步，不重述完整规则；`p7-dispatch-routes` 绿 | 仍有一处 interim；只改路线表不改内核；内核仍写旧轻档；六类时机仍写第 4 步 | 三处改两处、留 `:576` interim → `p7-dispatch-routes` 的 interim 断言红；六类时机漏改 → 测试红 | `grep -c interim root` = 0；`grep -c '一张十一格卡＋一次冷读' kernel` = 0；六类时机 `grep -n`；测试 `quality/evidence/make-decision/P4/spec-maker-p4/spec-delta.md` |
| AC-P4-003 | pass | 两处审查归属：small 第 2 步写「按 task-breakdown 第 0–9 条，含第 9 条方向审 ref＋sha256」，steps.json 第 2 步 evidence 加 `quality/evidence/breakdown/`；第 5 步写「先定稿规格增量并完成两路审，再写第一张 Phase 卡」，并写「方向审按 task-breakdown 第 9 条；异源审按 spec-maker 第 6 步；不因小改动/任务类型增减；异源不可用记 unavailable、不记 pass、不省成同源」；根质量项表前有同义句并写明复杂/规划各按自己的审查节；`p7-dispatch-routes` 断 small 两处归属 | 只在表里写、正文没有；方向审在 small 另设一步；审时晚于第一张 Phase 卡；异源审可用同源替代；按任务类型删减质量项 | 把「方向审」写成 small 第 5 步自派、不指第 9 条 → 测试红；先写 Phase 卡再送审 → `p5-review-order`/测试红 | small 第 2/5 步原文；steps.json 第 2 步 evidence；根质量项表；测试 |
| AC-P4-004 | pass | 做减法：删前删后 `wc -l` 与关键 `grep -c` 可读；`small` 删 3 条旧术语、薄收敛/冷读/缺口四件重复；根删 3 处 interim；内核删旧轻档；被删规则在对应步骤仍 `grep` 到；没有新增负例/检查器/阶段/第二套账；`markdownlint` 0 | 只删字不改矛盾；删掉两路审/写集/并行；删后锚断；新增检查器/负例；拿「已删」当读数 | 删掉 small 第 5 步两路审段 → 「两路审」grep 不到 → 停删记缺口，判该条未完成 | 删前删后读数；`git diff`；`markdownlint`；被删规则 grep `quality/evidence/make-decision/P4/spec-maker-p4/spec-delta.md` |
| AC-P4-005 | pass | 写集/并行保留：`phase-write-set-overlap.test.mjs` 的「写集相交且无先后」仍被具名拒绝；`p7-dispatch-routes.test.mjs:243-270` 的「最多三包在途」「写集相交才串行」「P2/T009 — the one pair check」仍在且绿；本包未改这两处检查 | 相交被放宽；并行上限被删；改成「只要不相交就无限并行」；删测试求绿 | 把 `phase-write-set-overlap` 的相交拒绝改成放行 → 该测试红 | 测试输出；两段正文 `grep`；diff `quality/evidence/make-decision/P4/spec-maker-p4/spec-delta.md` |
| AC-P4-006 | incomplete（整链尚未以一次真实小改动任务走通；方向审原件 available-with-failures；owner＝主会话，恢复条件＝真实整链回执） | 整链走通：P1–P3 真实交付后，一次真实小改动任务从入口走到收口；外部审查不同来源家族、材料齐、真实终态 `completed` 且 `parse_outcome=ok`、每条发现四态处置；逐 AC verdict/disposition/index；用户确认与返工/卡点/成本原件齐 | P1–P3 未交付却写整链通过；同源冒异源；失败回件/未处置发现算通过；只跑设计侧不跑实施侧 | 只跑 spec-maker 设计侧、不跑 run-phase 实施侧 → 整链 AC 未完成 | 逐步骤回执；review JSON；verdict/disposition/index；用户原答 |
| AC-P4-007 | incomplete | 交付与双路审：`spec-delta.md`、P4 卡、索引行草案可读；同源＋异源原件含 `provider_results`、逐路状态与覆盖；异源整体 `status=completed` 且 `parse_outcome=ok` 时才算双路审通过，`incomplete`/`unavailable` 记 incomplete、不记 pass；每条 finding 四态处置；陌生人原答；`08-selfcheck.txt`；人话卡四件＋3–5 句白话；复盘；写集差集只含允许文件 | 任一件缺；异源 unavailable 记 pass；同源冒异源；卡面无四件；复盘缺；写了 `spec.md`/`index.md`/`decision-log.md` 正文；本轮改了生产代码 | 只写「审查通过」不给原件 → 判失败；把 P5/P6/P7 既有改动算成本轮写入 → 判失败 | 路径；review JSON；disposition；原答；selfcheck；reflection；diff |

## 风险与回退

- **风险 1**：只改 small 不改根/内核。恢复＝AC-P4-002 的 grep 逐处核；回退点＝T001/T002 各自独立提交。
- **风险 2**：删减过度，把两路审/写集/并行删掉。恢复＝AC-P4-003/005 的断言与既有测试；被删规则在对应步骤 grep 不到就停删。
- **风险 3**：改 small 步数/步骤表后旧测试仍锁旧形状。恢复＝同批改三处测试，不删测试求绿。
- **风险 4**：把 P1–P3 未运行写成整链通过。恢复＝AC-P4-006 记 `incomplete`，owner 与恢复条件写清。
- **回退点**：T001–T006 各自独立提交；旧正文在 git 历史；旧审查原件不覆盖；不碰 P5/P6/P7 既有改动。

## 下一消费者

- **run-phase（本 Phase 实施者）**：按 T001→T006 执行；T005 的整链部分等 P1–P3。
- **P5 写主/主会话**：`skills/spec-maker/SKILL.md:50-51` 的 stale pointer 定向修复清单在 `11-reconcile.md`；不在本卡写集。
- **主会话**：把 `spec-delta.md` 与索引行草案串行并入 `spec.md` 与 `phases/index.md`；P1–P3 交付后补跑整链并判 AC-P4-006。
- **用户**：确认本卡后才派工；未确认不派。

## 机器字段（校验器用，人可跳过）

- **Global spec**：`spec.md#appendix-c`
- **Write set**：`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/SKILL.md`、`skills/unit-kernel/SKILL.md`、`workflows/make-decision/step-consumer-design.md`、`tests/contract/p4-unit-roles.test.mjs`、`tests/contract/p7-dispatch-routes.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`tests/contract/p6-small-method-flags.test.mjs`、`tests/fixtures/light-route-controlled/tasks.json`
- **Dependency**：`P1–P3`
- **Consumer**：小改动执行者、流程维护者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/phase-write-set-overlap.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs`
- **oracle**：ORACLE-P4-DELIVERY
- **evidence_path**：`quality/evidence/make-decision/P4/spec-maker-p4/08-selfcheck.txt`
- **STOP**：仍派 decision-maker、仍保留薄收敛/一次冷读、根/内核仍写 interim/旧轻档、异源不可用记 pass、方向审/异源审按任务类型增减、删掉两路审/写集/并行、新增检查器/负例、P1–P3 未交付却写整链通过时停对应任务；不改判据求绿。
- **Done**：small 第 3/4 步作者槽零 decision-maker（允许一句显式「不派 decision-maker」）、无薄收敛；同一 spec-maker 第 3/4/5 步；根/内核去 interim/旧轻档；两处审查归属可 grep；删减前后对照可读；写集相交与并行上限绿；六组测试绿；双路审、陌生人原答、selfcheck、人话卡、复盘齐；未取得项按 STOP 记 owner。
- **覆盖 AC**：AC-P4-001、AC-P4-002、AC-P4-003、AC-P4-004、AC-P4-005、AC-P4-006、AC-P4-007
