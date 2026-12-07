# Phase P5 — spec-maker 融合重构（R9、R10）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 本卡只覆盖包 5；包 4 的 small 路线步骤 3/4 去留、包 7 的其它单元定位不在本卡写集。

本文件写给本 Phase 的实施者、独立审查者与下一位读流程的人。
读完要能指出：先改哪一处、按什么命令判、哪里会红、红后回哪里、谁先写谁接手。

## 为什么现在做，依据是什么？

普通路线第 4 步说 spec-maker 出完整十一格卡，内核 R6/R10 说十一格只归 decision-maker，
spec-maker 第 80 行照抄「本技能不写」，phase-maker 第 280 行再重复一次。
同一件事四个说法，读者只能现场裁决。spec-maker 还把规格写作外包给专职写者，只核文件形状；
Phase 设计没有 phase-maker 的首卡纵切与回读六项；两路审在 Phase 与索引之后才发生。
用户 R9 要的是：spec-maker 成为融合 decision-maker 与 phase-maker 的单元，自己收敛、自己写、
按首卡纵切设计 Phase、审查前移且合同归自己；R10 要把两条路线的上下游与派发时机写清。

- **结果**：读者按路线只读到一条「谁产出十一格卡」的判据；普通路线 spec-maker 自收敛、自写规格；
  小改动路线也由 spec-maker 从收敛做到 Phase；Phase 按首卡纵切与回读六项写；两路审在规格后、Phase 前；
  第 9、10 步合并，12 步变 11 步。
- **非目标**：不改小改动路线第 3/4 步的 decision-maker 去留（包 4）；不改 decision-log 正文；
  不改历史原件；不整段抄 decision-maker/phase-maker 正文；不新增阶段、第二套派发器或第二套审查轴。
- **与其它 Phase 的区别**：本卡只改 spec-maker 融合相关的正文、合同与测试；包 6 改 task-breakdown，
  包 7 改其它三单元与 make-decision 本体，包 4 做小改动整链验收。
- **依据**：`decision-log.md:190-211`（包 5 R9/R10 表）、`:340-355`（R-009/R-010、WP-5）；`013-demand-full.md:69-81`（R9/R10 原话）；`020-outline-skeleton.md:14,20,32,46-48`（包 5 边界与顺序）；
  `research/2026-12-06-003-small-flow-facts-code.md` S5、S9；`research/2026-12-06-005-small-flow-facts-method.md` F02、F03、F06、F13。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R9 | spec-maker 应该是一个融合了 decision-maker 和 phase-maker 的单元……质量最高、流程最完美 | `013:69` | 普通路线自收敛出十一格并逐格转 FR/AC；自己写规格；Phase 按 phase-maker 方法；审查前移；9 个站点归属统一 | spec-maker 实例｜接手普通包时｜`skills/spec-maker/SKILL.md`｜能自己走完并交出三物｜不把规格外包 | T001–T008 的验收 |
| R10 | 做完 task-breakdown 之后就应该逐个包派子代理进行 spec-maker 了，此时有上游十一格卡吗？ | `013:77` | 派发时机与上下游写清：普通自产、小改动直做、复杂归 decision-maker | make-decision 主会话｜拆包完成后派包｜`normal`/`small` 第 4/5 步｜按路线找到上游产物｜不假定一定有卡 | T001、T002、T006 的验收 |

## 本 Phase 交出什么？

- **本 Phase 结果**：一份 11 步的 spec-maker 正文、一条按路线的十一格归属判据、普通路线第 4/5 步新句、
  一份 spec-maker 审查合同、同批测试与索引行。
- **改动前**：9 个站点归属冲突；规格外包；Phase 无首卡六项；审查在 Phase 后；12 步。
- **改动后**：一条判据 + 9 个站点的指针；spec-maker 自写规格；Phase 六项齐且方法只在 phase-maker；
  审查在规格后、Phase 前且合同归自己；11 步。
- **与相邻 Phase 的边界**：本卡不改 small 路线第 3/4 步；包 4 消费本卡的小改动直做规则做整链验收；
  包 6/7 不在本卡写集。
- **主要风险**：只改一处导致冲突复发；删写者后规格质量下降；换合同导致审查入口拒收；测试锁旧 12 步。
- **下一步**：用户确认本卡后，由 run-phase 按依赖序 T001→T002/T003→T004→T005→T006 实施；T001 先改内核判据，T002 再改 spec-maker 正文。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `skills/unit-kernel/SKILL.md` | MODIFY | T001 | T002 只读；包 7 后续按本判据对齐 | R6/R10/归属段 |
| `skills/spec-maker/SKILL.md` | MODIFY | T001（仅第 80 行） | T002（当前步骤 3/5）、T003（当前步骤 3 后段与路线声明）、T004（当前步骤 11，目标步骤 6）、T005（当前步骤 6，目标步骤 7）、T006（当前步骤 9/10/12 编号，目标 10/11）、T007（第 10 步人话卡内容） | 同文件不同字段，按 R2 串行；后写者开工前重读前写者当前字节 |
| `skills/phase-maker/SKILL.md` | MODIFY | T001（仅第 280 行） | 无 | 只改一句指针 |
| `workflows/make-decision/flows/normal/SKILL.md` | MODIFY | T001（第 4 步） | T002（第 5 步与六类派发） | 同文件不同字段，串行 |
| `workflows/make-decision/SKILL.md` | MODIFY | T008（复杂路线派发句） | 包 7 后续按三路线分工对齐 | 只加复杂路线不派 spec-maker 的边界句 |
| `skills/task-maker/SKILL.md` | MODIFY | T001（仅归属句） | 无 | 只改 `:477` 的载体句；包 7 后续按 R6 对齐其它定位 |
| `skills/run-phase/SKILL.md` | MODIFY | T001（仅归属句） | 无 | 只改 `:392` 的载体句；包 7 后续对齐 |
| `skills/spec-task/SKILL.md` | MODIFY | T001（仅归属句） | 无 | 只改 `:172` 的载体句；包 7 后续对齐 |
| `workflows/make-decision/flows/small/SKILL.md` | **DO NOT TOUCH** | — | 包 4 | 第 3/4 步 decision-maker 去留归包 4 |
| `skills/wh-review/contracts/spec-maker.md` | **NEW** | T004 | 无 | 本单元合同 |
| `skills/wh-review/SKILL.md` | MODIFY | T004 | 无 | spec-maker 映射 |
| `runtime/review/stage-materials.json` | MODIFY | T004 | 无 | 合同指针 |
| `skills/wh-review/scripts/review-materials.mjs` | MODIFY | T004 | 无 | plan 形状校验放行 spec-maker 新合同 |
| `tests/contract/p5-route-attribution.test.mjs` | **NEW** | T001 | T002/T003 补断言 | AC-001/003/004 |
| `tests/contract/p5-review-order.test.mjs` | **NEW** | T004 | 无 | AC-006 |
| `tests/contract/p5-step-merge.test.mjs` | **NEW** | T006 | 无 | AC-007 |
| `tests/contract/p5-phase-card.test.mjs` | **NEW** | T005 | 无 | AC-005 |
| `tests/contract/p8-method-readback.test.mjs` | MODIFY | T002（写者/12 步） | T004（顺序）、T005（六项）、T006（11 步） | 同文件不同断言，串行 |
| `tests/contract/p21-writing-skills-oracles.test.mjs` | MODIFY | T002 | T005 | 写者位置/步数 |
| `tests/contract/make-decision-flows.test.mjs` | MODIFY | T005 | 无 | 12→11 |
| `tests/contract/p4-unit-roles.test.mjs` | MODIFY | T005 | 无 | 归属/派发句 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **NEW** | T006 | 无 | P5 一行；写入集含本文件 |
| 任务根 `quality/evidence/make-decision/P5/spec-maker-p5/07-readback.md` | **NEW** | T005 | 无 | 独立读者六项回读原答 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 已由本卡作者写包 5 增量 | 后续包追加各自节 | 本卡不改规格正文 |

共享路径：`skills/spec-maker/SKILL.md` 由 T001→T002→T003→T004→T005→T006→T007→T008 串行；`normal` 由 T001→T002 串行；
`p8` 由 T002→T004→T005→T006 串行。后写者开工前重读前写者当前字节，不拿旧字节覆盖。

## 任务卡

### T001 — 一条按路线的归属判据

本卡先把「谁产出十一格卡」从 9 个站点收到内核 R6 一处；其余站点只留指针。先做这一步，因为 T002 的自收敛句要引用同一条判据，判据不先定，后写者会再写出第二套。

- **Source / FR / AC**：`R-009`；`FR-P5-001`；`AC-P5-001`
- **Files / symbols**：`skills/unit-kernel/SKILL.md` 的 R6（`:40`）、R10（`:44`）、归属段（`:355,359`）；`skills/spec-maker/SKILL.md:80`；`skills/phase-maker/SKILL.md:280`；`workflows/make-decision/flows/normal/SKILL.md:57`；`skills/task-maker/SKILL.md:477`；`skills/run-phase/SKILL.md:392`；`skills/spec-task/SKILL.md:172`；新增 `tests/contract/p5-route-attribution.test.mjs`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：把 R6 改成按路线判据，R10 改成「日志十项只由 decision-maker；十一格按 R6」，并修 R10「四支/三支」名单与 spec-maker 缺位；归属段改按路线三式；9 个站点全部只留指针或按判据改写；normal 第 4 步写 spec-maker 自收敛完整十一格。
- **Inputs**：R9/R10 意图（`013:69-81`）；9 个站点现场字节；`020:14` 包 5 边界。
- **Outputs / failure**：输出一条判据与各站点指针；失败是任一旧无条件句仍命中，或 R6 没有四条路线行。
- **Boundary / DO NOT TOUCH**：只改站点表内 6 文件；不改 small 路线、不改 decision-log、不改历史原件；不复制 decision-maker 的十一格正文。
- **Dependency**：`none`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读四份正文与 R6；用 `grep` 与 `p5-route-attribution` 对照「复杂/普通/小改动/其它单元」四种读法。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先创建测试文件，再跑；测试读到 kernel R6 旧句，断言「R6 必须有四条路线行」失败，退出非零。创建文件前的「no test files found」不算 RED，只是尚无测试。GREEN 跑按 `expected_exit` 的「GREEN 时退出 0」判（对应 ORACLE-P5-ROUTE 失败）。
- **GREEN oracle**：ORACLE-P5-ROUTE
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt`
- **STOP / recovery**：任一旧句仍命中或测试红，停 T001，回本卡作者改判据；不跳过直接写 T002。
- **Coverage limit**：只证归属句与路线表，不证真实包派发；派发证据在 T006 的索引与审查原件。
- **Done**：6 个文件的 9 个站点与 R6 一致；`grep` 无旧无条件句；测试绿；`git diff --name-only` 只含本卡写集。

### T002 — 普通路线自收敛、自写规格

本卡删掉外层专职写者，让规格增量与 Phase 卡的作者回到同一实例。这样 R9 的「自己写」才在作者身份上成立，而不是把「核文件」改个名字。

- **Source / FR / AC**：`R-009`；`FR-P5-002`、`FR-P5-004`；`AC-P5-002`、`AC-P5-004`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 第 44/56/177–195 行、步骤 3/5；`workflows/make-decision/flows/normal/SKILL.md:65,71,72`；`tests/contract/p5-route-attribution.test.mjs` 加自写断言；`tests/contract/p8-method-readback.test.mjs` 的写者断言；`tests/contract/p21-writing-skills-oracles.test.mjs` 的写者位置断言；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：删除专职 spec 写者步骤；第 5 步改为本实例读 `spec-specify` 写规格增量并核交付，产物行点名本实例规格增量与核对记录、完成信号引用增量；步骤 3 增加「格→FR→AC」映射表；normal 第 4/5 步写自收敛与自写，六类派发删「专职写者」。
- **Inputs**：T001 的 R6 判据；`skills/spec-specify/SKILL.md` 写法；当前 spec 与四张 Phase 卡。
- **Outputs / failure**：输出无写者的第 5 步与 11 行映射表；失败是仍派子代理写规格，或映射缺格。
- **Boundary / DO NOT TOUCH**：不改 small 路线；不改 `spec-specify` 正文；不改 Phase 卡模板；不把「写者」改名为「助手」继续外包。
- **Dependency**：`T001`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读 spec-maker 第 3/5 步、normal 第 4/5 步、11 格卡与映射表；用 `grep -c '专职 spec 写者'` 与 `p8`/`p21` 对照。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先在 `p5-route-attribution` 加自写断言，在未改正文上跑，读 `专职 spec 写者` 命中并断言「第 5 步由本实例写」，失败退出非零；改正文后同一测试转绿。旧 `p8` 断言只作同批更新，不作为新判据的唯一 RED（对应 ORACLE-P5-SELF-WRITE 失败）。
- **GREEN oracle**：ORACLE-P5-SELF-WRITE
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/05-spec.md`
- **STOP / recovery**：仍出现写者或映射不足 11 行，停 T002；不恢复外包，改本实例写。
- **Coverage limit**：只证作者身份与映射行数，不证规格质量；规格质量由 T005 的两路审与真实读者判。
- **Done**：`grep` 写者为 0；第 5 步产物是本实例规格增量与核对记录；映射 11 行；两组测试绿；diff 只含本卡写集。

### T003 — 小改动路线直做（无上游卡）

本卡只写 spec-maker 的小改动直做规则，不改 small 路线第 3/4 步。小改动与普通一样，由 spec-maker 从收敛做到规格与 Phase；不再有 decision-maker 薄收敛，也没有上游卡这一输入。包 4 删除旧薄收敛之前，small 正文仍有一段旧步骤，这是 interim。

- **Source / FR / AC**：`R-009`、`R-010`；`FR-P5-003`；`AC-P5-003`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 的收敛步骤（步骤 3 后段）与路线声明；`tests/contract/p5-route-attribution.test.mjs` 的小改动断言；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：写明「小改动由 spec-maker 从收敛做到规格与 Phase；spec-maker 不派 decision-maker；不写上游卡分支；small 路线旧薄收敛由包 4 删除，是 interim」；不写 small 路线步骤。
- **Inputs**：R10 上下游；`small:120-134` 的旧薄收敛事实；包 4 边界。
- **Outputs / failure**：输出小改动直做规则与「无上游卡」断言；失败是 spec-maker 写成「有上游卡就消费」「必须等 decision-maker 卡」或 spec-maker 自己派 decision-maker。small 路线旧薄收敛是包 4 的 interim，不在本任务失败列。
- **Boundary / DO NOT TOUCH**：`workflows/make-decision/flows/small/SKILL.md` 整份不改；包 4 的步骤 3/4 不改；不新增第三套路线。
- **Dependency**：`T001`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读 spec-maker 的 small 规则与 small 路线现状；断言有「小改动直做」、无「上游卡」分支，不互相要求。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试断言 spec-maker 文本有「小改动直做」且无「上游卡」，旧文写「有上游卡就消费」时失败，退出非零（对应 ORACLE-P5-SMALL-DIRECT 失败）。
- **GREEN oracle**：ORACLE-P5-SMALL-DIRECT
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/03-converge.md`
- **STOP / recovery**：写成必须等卡或 small 路线派 decision-maker，停 T003，回本卡作者改规则；不改 small 路线求绿。
- **Coverage limit**：只证 spec-maker 侧规则，不证 small 路线真实派发；整链归包 4。
- **Done**：小改动直做可读出下一步；无「上游卡」字样；small 路线未被本卡修改；测试绿；diff 只含本卡写集。

### T004 — 审查前移与自己的合同

本卡把两路审从 Phase 之后移到规格之后，并把合同从 build-plan 借用的整体计划分支换成 spec-maker 自己的合同。这样审查抓的是 FR/AC，而不是等 Phase 写完才发现规格不可实现。

- **Source / FR / AC**：`R-009`；`FR-P5-006`；`AC-P5-006`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 当前步骤 11（`:289–329`；目标步骤 6）；新增 `skills/wh-review/contracts/spec-maker.md`；`skills/wh-review/SKILL.md:88,91`；`runtime/review/stage-materials.json`；`skills/wh-review/scripts/review-materials.mjs`（plan 形状校验）；新增 `tests/contract/p5-review-order.test.mjs`；符号：review-materials.mjs 的 spec-maker 形状分支（`spec_increment`、`convergence_card`、`intent_translation`、`route`）；其余为 Markdown/JSON。
- **Action**：步骤顺序改为 5 写规格、6 两路审、7 Phase；删除旧第 11 步整卡审；新建合同；映射与 stage-materials 改指新合同；在 `review-materials.mjs` 的 plan 分支为 spec-maker 新合同形状放行（保留旧完整计划形状兼容）；审查材料改为规格增量包。
- **Inputs**：wh-review 入口身份；`contracts/build-plan.md` 的整体计划分支；`provider-material-projection.mjs:209`；R9 审查前移。
- **Outputs / failure**：输出 5→6→7 顺序、新合同与真实审查原件；失败是审查仍在 Phase 后、合同仍 build-plan、无异源记录。
- **Boundary / DO NOT TOUCH**：不改 wh-review 的共用十二问；不新增第二套审查轴；不改 provider 配置；不改 decision-log。
- **Dependency**：`T003`
- **Test tier / skill**：`contract` + 真实入口
- **Scenario / fixture or service**：读 spec-maker 步骤顺序；跑一次真实入口：`node tools/cli/stage-runtime.mjs review --action=record --stage=make-decision --project=workflowhub --task=delivery-quality-closeout-20261206 --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206 --input=quality/evidence/make-decision/P5/spec-maker-p5/review/external-request.json`。实施 T004 前，当前运行时要求 `unit_material` 为 `{spec, phase_authorities, phase_index}` 完整计划形状；T005 落地后，新合同允许 `{spec_increment, convergence_card, intent_translation}`。身份固定 `unit=spec-maker`、`stage=make-decision`、`review_track=detail`；原件落 `quality/reviews/`。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-review-order.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试断言第 6 步是审查、第 7 步是 Phase；旧顺序下失败，退出非零（对应 ORACLE-P5-REVIEW-ORDER 失败）。
- **GREEN oracle**：ORACLE-P5-REVIEW-ORDER
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/review/`
- **STOP / recovery**：顺序仍旧或合同仍 build-plan，停 T004；入口拒收记真实错误，不伪造通过；异源不可用记 unavailable。
- **Coverage limit**：只证顺序、合同指向与一次真实审查，不证所有 provider 覆盖；覆盖缺口逐路写。
- **Done**：顺序测试绿；合同与映射可读；`review-materials` 接受新形状；真实审查有非空 `provider_results`、逐路状态与覆盖；若外部 unavailable，记 incomplete＋owner，不记 pass；diff 只含本卡写集。

### T005 — Phase 按首卡纵切与回读六项

本卡把 phase-maker 的方法接进 spec-maker，但正文只留一处。spec-maker 只写指针与卡面六项，不复制方法；这样 phase-maker 改方法时不会出现第二份。

- **Source / FR / AC**：`R-009`；`FR-P5-005`；`AC-P5-005`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 当前步骤 6（`:197–231`；目标步骤 7）；新增 `tests/contract/p5-phase-card.test.mjs`；`tests/contract/p8-method-readback.test.mjs` 的六项断言；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：spec-maker 当前步骤 6（目标步骤 7）只留 `skills/phase-maker/SKILL.md#首卡纵切` 与 `#首卡回读六项与三账` 指针；要求 Phase 卡含六项与首卡五段；测试对样例卡断六项；Phase 卡写完后交一个没参与写卡的独立读者按六项回读，答不出补卡。
- **Inputs**：phase-maker `:205–225,248–262`；spec-plan 的 Phase 卡格式；当前 P5 卡。
- **Outputs / failure**：输出指针句与六项卡面；失败是出现第二份方法正文或六项缺一。
- **Boundary / DO NOT TOUCH**：不复制 phase-maker 正文；不改 phase-maker 的方法；不改 spec-plan 模板。
- **Dependency**：`T004`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：样例 Phase 卡 + 一个没参与写卡的独立读者按首卡六项回读；用 `p5-phase-card` 与 `p8` 对照六项。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-phase-card.test.mjs tests/contract/p8-method-readback.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试断言卡含「真跑或替代边界」，删该项后失败，退出非零（对应 ORACLE-P5-PHASE-SIX 失败）。
- **GREEN oracle**：ORACLE-P5-PHASE-SIX
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/07-phase.md`；回读原答 `quality/evidence/make-decision/P5/spec-maker-p5/07-readback.md`
- **STOP / recovery**：六项缺一、回读原答缺失或出现第二份正文，停 T005；回本卡作者补指针或卡面，不复制方法。
- **Coverage limit**：只证卡面六项与指针，不证真实 Phase 执行；执行归 run-phase。
- **Done**：指针可打开；样例卡六项齐；无第二份方法正文；独立读者六项回读有原答；测试绿；diff 只含本卡写集。不做第二轮整卡审，理由见卡内「审查分工」：整卡审已前移到规格，Phase 卡用首卡六项回读作为可执行性检查。

### T006 — 合并第 9、10 步、索引与回归

本卡把两道形式步骤合成一道，并补索引与全量回归。步数变化会碰所有引用 12 步的测试，所以测试与正文必须同批；只改正文会红。

- **Source / FR / AC**：`R-009`、`R-010`；`FR-P5-007`、`FR-P5-008`；`AC-P5-007`、`AC-P5-008`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 当前步骤 9/10 与第 12 步编号（`:263–287`、`:331–343`；目标 10/11）及全文 `12 步` 引用；`tests/contract/p8-method-readback.test.mjs`、`p21-writing-skills-oracles.test.mjs`、`make-decision-flows.test.mjs`、`p4-unit-roles.test.mjs`；新增 `tests/contract/p5-step-merge.test.mjs`；新增 `phases/index.md`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：第 9、10 步合并为第 10 步「索引行与交卡」；第 10 步正文同时含索引行与卡草稿（`-chat-card.md`）；全文 11 步；把 `12 步`、`第 11、12 步`、`第 12 步`、节标题「普通包怎样走完 12 步」及旧步号交叉引用一次替换；把原「两路审查的派发归属」节并入新第 6 步；同批改测试；写 P5 索引行；跑 run-checks 与 markdownlint。
- **Inputs**：T001–T005 的正文；当前 12 步测试；`phases/index.md` 模板。
- **Outputs / failure**：输出 11 步、索引一行与回归读数；失败是仍 12 步、第 10 步缺一件、测试仍按 12 断。`run-checks` 的索引结构红单独记具名缺口，不算本任务失败条件。
- **Boundary / DO NOT TOUCH**：不改 P1/P2 旧卡；不改 decision-log；不改 spec 正文；索引不列 P3/P4 未造行。
- **Dependency**：`T005`
- **Test tier / skill**：`contract` + material
- **Scenario / fixture or service**：读 spec-maker 步骤与索引；跑八组合同测试、`markdownlint` 与 `run-checks`；核对索引恰一行 P5、任务卡 6 张、`run-checks` 有真实读数（结构红记 owner，不记为通过）。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p4-unit-roles.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：改正文不改测试时，`p8`/`p21` 仍按 12 步断言，退出非零（对应 ORACLE-P5-MERGE-STEPS 失败）。
- **另有诊断（不是 gate）**：`node tools/cli/run-checks.mjs --material-root specs/delivery-quality-closeout-20261206 --stage=make-decision` 因索引只列 P1/P2/P5、解析器要求 P1..Pn 连号而红；本卡边界禁止造 P3/P4，故把该红记具名缺口与 owner，不作为 T006 的通过条件。
- **GREEN oracle**：ORACLE-P5-MERGE-STEPS
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt`
- **STOP / recovery**：仍 12 步或第 10 步缺一件，停 T006；索引非连号记具名缺口与 owner，不伪造 PASS。
- **Coverage limit**：只证步数、索引形状与八组测试；不证 P3/P4 卡的真实内容；P3/P4 未设计是已知缺口，run-checks 的连号红不洗成通过。
- **Done**：11 步；第 10 步含索引与卡草稿；八组合同测试绿；`run-checks` 有真实读数（当前因索引非连号红，owner 与恢复条件见 `08-selfcheck.txt`，不记通过）；索引一行 P5；diff 只含本卡写集。

### T007 — 第 10 步改按 R10 写人话卡

本卡修一个遗漏：spec-maker 第 10 步现在只要求「5–8 条要点（交了什么、没做、读数）」，与内核 R10 的「方案与取舍、代价、不做什么、验收」四件冲突。第 10 步要改成写人话方案卡，不再写成交付回执。

- **Source / FR / AC**：`R-009`、`R-010`；`FR-P5-007`；`AC-P5-007`
- **Files / symbols**：`skills/spec-maker/SKILL.md` 当前第 10 步（合并后的「索引行与交卡」；目标第 10 步）；`tests/contract/p5-step-merge.test.mjs` 增加人话卡断言；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：把第 10 步的「5–8 条要点（交了什么、没做、读数）」改成按内核 R10 写：卡面必须有「方案与取舍、代价、不做什么、验收」四件，加 3–5 句白话复述（改什么、为什么、怎么算成、什么算失败、还有什么没定）；不出现未解释的内部编号；不拿材料检查读数当方案本身；审查原件路径放卡末两行。
- **Inputs**：当前第 10 步原文；内核 R10 的四件定义；本包 `chat-card.md` 作为样张。
- **Outputs / failure**：输出按 R10 写人话卡的第 10 步；失败是仍只写 5–8 条要点、四件缺一、白话复述不在 3–5 句、或卡面出现未解释编号。
- **Boundary / DO NOT TOUCH**：不改第 6 步审查、第 7 步 Phase、第 11 步落正本；不改 decision-log；不把 run-checks 读数写进方案或验收；不把 `T00n`、`AC-P5-00n` 等内部编号写进卡。
- **Dependency**：`T006`
- **Test tier / skill**：`contract` + 人读回放
- **Scenario / fixture or service**：`p5-step-merge` 读第 10 步，断言四件与 3–5 句白话复述；另找一个没参与的人只读 `chat-card.md`，说出方案与验收；原答落 `10-chat-card-readback.md`。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-step-merge.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试断言第 10 步含「方案与取舍、代价、不做什么、验收」四件；旧文只有 5–8 条要点，失败退出非零（对应 ORACLE-P5-MERGE-STEPS 失败）。
- **GREEN oracle**：ORACLE-P5-MERGE-STEPS
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/10-chat-card-readback.md`
- **STOP / recovery**：四件缺一、白话复述不在 3–5 句、或陌生人复述不出方案与验收，停 T007；回本卡作者补卡面，不拿读数凑。
- **Coverage limit**：只证卡面四件、白话复述与一次陌生人复述；不证方案语义对错；语义由 T004 两路审判。
- **Done**：第 10 步按 R10 写；四件齐；白话复述 3–5 句；卡末两行审查原件；陌生人能复述方案与验收；测试绿；diff 只含本卡写集。

### T008 — 复杂路线不派 spec-maker

本卡锁三路线分工的第三条：普通与小改动由 spec-maker 做收敛、设计、规格与 Phase；复杂由 decision-maker 收敛、phase-maker 在 build-plan 做规格与 Phase，spec-maker 不参与。复杂路线派发时不得出现 spec-maker。

- **Source / FR / AC**：`R-009`；`FR-P5-009`；`AC-P5-009`
- **Files / symbols**：`workflows/make-decision/SKILL.md` 的复杂路线派发节；`skills/spec-maker/SKILL.md:51` 路线声明；`tests/contract/p5-route-attribution.test.mjs` 复杂分支；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：在复杂路线派发节写清「收敛归 decision-maker、规格与 Phase 归 build-plan 的 phase-maker、不派 spec-maker」；确认 spec-maker 路线声明只服务普通/小改动；测试读复杂派发句，断言 spec-maker 不作为收敛、规格或 Phase 作者。
- **Inputs**：新正本 R9 与一句话大纲；`skills/spec-maker/SKILL.md:51`；`workflows/make-decision/SKILL.md` 复杂路线；`workflows/build-plan/SKILL.md` 的 phase-maker 派发。
- **Outputs / failure**：输出复杂路线不派 spec-maker 的显式句；失败是复杂路线仍把 spec-maker 列为作者，或 spec-maker 声明服务复杂。
- **Boundary / DO NOT TOUCH**：不改 build-plan 的 phase-maker 方法；不改 decision-maker 的复杂收敛；不改普通/小改动路线；不把 spec-maker 塞进复杂路线。
- **Dependency**：`T007`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读复杂路线派发句、build-plan 作者句、spec-maker 路线声明；用 `p5-route-attribution` 对照「普通/小改动/复杂」三路线。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试断言复杂派发句不含 spec-maker 作者；当前缺显式句或写成 spec-maker 时失败，退出非零（对应 ORACLE-P5-COMPLEX 失败）。
- **GREEN oracle**：ORACLE-P5-COMPLEX
- **Evidence**：`quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt`
- **STOP / recovery**：复杂路线仍出现 spec-maker 作者，或 spec-maker 声明服务复杂，停 T008；回本卡作者改边界，不把复杂塞回 spec-maker。
- **Coverage limit**：只证复杂路线作者边界与一次 grep/测试；不证 build-plan 真实执行；执行归包 7/run-phase。
- **Done**：复杂派发节只写 decision-maker 与 phase-maker；spec-maker 声明只普通/小改动；测试绿；diff 只含本卡写集。

## 开工就绪表（五列，开工前真跑）

本表命令于 2026-12-06T19:58+08:00 在仓库根实际运行；读数为当前字节，实施后按同名命令复跑。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `grep -n -e '十一格卡只归 decision-maker' -e '十一格卡与十项只由 decision-maker' -e '本技能不写' skills/unit-kernel/SKILL.md skills/spec-maker/SKILL.md skills/phase-maker/SKILL.md` | 1 | 本表下方原输出 | 机器 | T001 实施者；独立审查者复读 |
| `grep -c '^### [0-9]\+\. ' skills/spec-maker/SKILL.md` | 0 | 本表下方读数 | 机器 | T005 实施者 |
| `grep -c '专职 spec 写者' skills/spec-maker/SKILL.md` | 1 | 本表下方读数 | 机器 | T002 实施者 |
| `grep -c '专职 spec 写者' workflows/make-decision/flows/normal/SKILL.md` | 1 | 本表下方读数 | 机器 | T002 实施者 |
| `grep -c -e '首卡纵切' -e '首卡回读六项' skills/spec-maker/SKILL.md` | 0 | 本表下方读数 | 机器 | T003 实施者 |
| `grep -c -e '首卡纵切' -e '首卡回读六项' skills/phase-maker/SKILL.md` | 0 | 本表下方读数 | 机器 | T003 实施者 |
| `npx --no-install markdownlint-cli2 "specs/delivery-quality-closeout-20261206/spec.md"` | 1 | 退出码与原输出 | 机器 | T006 实施者 |
| `node tools/cli/run-checks.mjs --material-root <材料根> --stage=make-decision` | 1 | 原输出摘录 | 机器 | T006 实施者；独立审查者复读 |

### 原输出（2026-12-06T19:58）

```text
$ grep -n '十一格卡只归 decision-maker\|十一格卡与十项只由 decision-maker\|本技能不写' skills/unit-kernel/SKILL.md skills/spec-maker/SKILL.md skills/phase-maker/SKILL.md
skills/unit-kernel/SKILL.md:40:...**十一格卡只归 decision-maker 的包卡**...
skills/unit-kernel/SKILL.md:44:...十一格卡与日志十项只由 decision-maker 产出。...
skills/unit-kernel/SKILL.md:359:...十一格卡与十项只由 decision-maker 产出，本技能不写。...
skills/spec-maker/SKILL.md:80:...十一格卡与十项只由 decision-maker 产出，本技能不写。
skills/phase-maker/SKILL.md:280:...十一格卡与十项只由 decision-maker 产出，本技能不写。
（合计 5 行）

$ grep -c '^### [0-9]\+\. ' skills/spec-maker/SKILL.md
12
$ grep -c '专职 spec 写者' skills/spec-maker/SKILL.md
1
$ grep -c '专职 spec 写者' workflows/make-decision/flows/normal/SKILL.md
1
$ grep -c '首卡纵切\|首卡回读六项' skills/spec-maker/SKILL.md
0
$ grep -c '首卡纵切\|首卡回读六项' skills/phase-maker/SKILL.md
4
```

`markdownlint` 对 spec.md：`Summary: 0 error(s)`，退出码 0。
`run-checks` 当前：`[run-checks][material] errors=20`，退出码 1；根因是索引只列 P1/P2/P5、解析器要求连号。这是**已知结构红**，owner＝任务拆包/索引解析器作者，恢复条件＝P3、P4 真有独立卡后补成连号；不记通过，也不为绿造 P3/P4。

## 首卡纵切

**公开入口**：`specs/delivery-quality-closeout-20261206/phases/P5-spec-maker-fusion.md` 本身与它所引的 `spec.md` Appendix A。
**装配点**：`skills/unit-kernel/SKILL.md` R6 的路线判据；`skills/spec-maker/SKILL.md` 的 11 步。
**调用者**：普通路线主会话在第 4 步派 spec-maker；小改动路线主会话在第 5 步派 spec-maker。
**可见结果**：读者按路线读到一条归属判据；spec-maker 自写规格；Phase 六项齐；审查在规格后。
**失败信号**：任一旧归属句仍命中；`grep` 步数仍 12；`p8`/`p21` 仍按 12 步断言；`run-checks` 有真实读数（结构红记 owner，不记为通过）。

首卡六项：

1. **目标**：见「本 Phase 交出什么」。
2. **操作**：T001 改内核判据 → T002 改 spec-maker 正文 → T003 小改动直做 → T004 审查前移/合同 → T005 Phase 指针 → T006 合并步与索引回归 → T007 第 10 步人话卡 → T008 复杂路线边界。
3. **成立条件**：基线 `af4dd907`；`R9/R10` 意图可读；`spec.md` 与 P5 卡可读；测试可跑。
4. **成败信号**：见「开工就绪表」六行；含一条必须失败的坏例——故意保留 kernel R6 旧句，`p5-route-attribution` 必须红。
5. **真跑或替代边界**：本卡的真跑是六条 grep/markdownlint/run-checks；真实审查与陌生人回放另由本单元第 11、8 步交原件；未跑真实实施，不宣称实施通过。
6. **执行者与原件**：T001–T008 实施者；原件落 `quality/evidence/make-decision/P5/spec-maker-p5/` 与本卡。

## 回读契约

回读者只沿卡内指针读，不翻会话、不猜符号。最小输出六项：

1. 这一 Phase 独立交付什么结果：一条路线归属判据 + 11 步 spec-maker + 审查合同 + Phase 六项 + 索引行。
2. 第一处要读的文件与符号：`skills/unit-kernel/SKILL.md` 的 R6；第一处要改的路径：同文件 R6 的归属句。
3. 目标测试在实现前为什么必须失败：`p5-route-attribution` 现在读不到路线判据，必须先红；失败信号是旧句仍命中。
4. 写集边界：见「写集与文件归属」；共享路径按 T001→T002→T003→T004→T005→T006→T007→T008 串行；越界停在 `git diff --name-only` 多出的路径。
5. 缺什么输入、谁补、恢复条件：小改动路线第 3/4 步归包 4；decision-log 第 6 段重复与证据索引追加归写主；provider 不可用归审查执行者。
6. 回退时保留哪些无关工作和原始失败：旧正文在 git 历史；旧审查原件不覆盖；只 revert 本次写集。

三句：

- **为什么这条能解决**：把 9 个站点收到 R6 一条判据，其余只留指针；spec-maker 的作者身份与交付件同一。
- **对应原问题/FR**：R9 9 个站点、规格外包、Phase 缺方法、审查位置、形式步骤；R10 上下游；FR-P5-001 至 FR-P5-008。
- **残余/未闭环**：包 4 的小改动路线步骤 3/4；decision-log 第 6 段重复；provider 可用性。

**真实消费者读回**：下一消费者＝包 4 作者（读 spec-maker 小改动直做规则做整链验收）；用的动作＝`grep -n '小改动' skills/spec-maker/SKILL.md` 与 `sed -n` 读第 6 步；读回的原件＝`skills/spec-maker/SKILL.md` 的小改动直做规则节与 `specs/.../phases/P5-spec-maker-fusion.md#写集与文件归属`；消费者与记录者都不在本包写者集合（包 4 作者不是本包 T001–T008 实施者；记录者＝本卡作者）。若包 4 作者未实际读回，记 incomplete 与恢复条件，不写「已说明」。

## 审查分工

- **规格增量 + 十一格卡 + 意图**：T004 同批派同源一份与异源一份，读同一版完整材料；这是本单元的两路审，合同是 `skills/wh-review/contracts/spec-maker.md`。
- **Phase 卡**：T005 不在同一对象上再开第二轮整卡审；Phase 卡由没参与写卡的独立读者按首卡六项回读，原答落 `quality/evidence/make-decision/P5/spec-maker-p5/07-readback.md`，答不出即卡不成立。理由：R9 要求审查前移，整卡审已在 T004 覆盖规格；同一对象开两轮会违反「一个对象一个周期」（内核 R1）。残余风险：Phase 之间的依赖/写集连接问题由首卡回读与 T006 测试发现；若用户要求第二轮整卡审，属改方向，交用户。
- **索引行**：T006 只做指针与一致性检查，不新增审查轮次。

## 验收：每条 AC 四件

| AC | 状态 | 通过 | 失败 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P5-001 | pass | R6 四条路线行；9 个站点（见「归属站点唯一表」）全部只留指针或按判据改写；`grep -rn` 无无条件旧句；`p5-route-attribution` 绿 | 任一载体仍写「只归 decision-maker」或「本技能不写」而无路线限定；R6 无路线行；测试红 | 只改 spec-maker:80，R6/task-maker 不动 → grep 仍命中 | `grep -rn` 原输出；测试回执；文件行位 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-002 | pass | 写者 0 命中；normal 第 4/5 步自收敛自写；spec-maker 第 5 步产物行点名本实例规格增量与核对记录、完成信号引用增量；`p8`/`p21` 绿 | 仍派写者；第 5 步写「写者身份」或没有写作义务；normal 第 4 步等上游 | 保留 normal:65 → grep 命中；删写者但第 5 步不写增量 → 正断言红 | grep 读数；测试输出；正文 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-003 | pass | 小改动直做规则：由 spec-maker 从收敛做到 Phase；不派 decision-maker；不出现上游卡分支；当前 small 旧薄收敛由包 4 删除 | 小改动仍派 decision-maker；写成「有上游卡就消费」或「等卡」；普通/小改动出现 decision-maker 派发 | 保留「有上游卡就消费」→ 测试红 | `p5-route-attribution` 小改动断言；`grep` 无「上游卡」 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-004 | pass | 映射 11 行；每格有 FR/AC；规格含映射表 | 少于 11 行；某格无 FR/AC | 删「风险与回退」映射 → 10 行 | 映射表；测试输出 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-005 | pass | spec-maker 只留指针；卡含六项；独立读者按首卡六项回读有原答且能说首读符号/首改路径；`p5-phase-card`/`p8` 绿 | 第二份方法正文；六项缺一；回读答不出 | 删「真跑或替代边界」→ 测试红；回读缺一项 → 原答不成立 | 指针 grep；卡六项；回读原答 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-006 | pass（2026-12-07 复查 `2026-12-06-071`：2 路 completed 带 P-001 锚、2 路 failed 记 unavailable；逐条处置见 `review/disposition-anchor-20261207.md`） | 步骤 5→6→7；旧第 11 步无整卡审；合同文件存在；映射、stage-materials、review-materials 支持新形状；review 有非空 provider_results、逐路状态与 `material_coverage` 且至少一路语义结果；异源 unavailable 记 incomplete，不记 pass；`p5-review-order` 绿 | 审查仍在 Phase 后；合同仍 build-plan；只改合同不改校验；无 provider_results/覆盖；异源 unavailable 却记 pass | 把审查放回第 10 步后 → 顺序红；或只改合同不改 `review-materials` → 新形状被拒 | 步骤 grep；合同；review JSON；测试 |
| AC-P5-007 | pass | 11 步；第 10 步「索引行与交卡」同时含索引与 `-chat-card.md` 卡草稿；卡草稿按 R10 含四件 + 3–5 句白话复述，不出现未解释编号，不拿读数当方案；审查原件两行在卡末；没参与的人只读卡能复述方案与验收；`grep -c '12 步'` 为 0；`p5-step-merge` 绿 | 仍 12 步；第 10 步缺一件；四件缺一；白话复述不在 3–5 句；陌生人复述不出 | 只删贴卡步 → 第 10 步缺卡草稿；只改标题不改引用 → `grep 12 步` 非 0；仍写 5–8 条要点 → 四件断言红 | 步数/12 步读数；测试输出；第 10 步正文；陌生人复述原答 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |
| AC-P5-008 | pass（材料检查全绿） | 八组合同测试全绿；markdownlint 0；spec/card/index 可读且计数一致；`run-checks` 有真实读数；若因索引只列 P1/P2/P5 报非连号，记具名缺口与 owner，不记为通过 | 任一合同测试红；markdownlint error；缺 spec/card/index；把索引结构红写成 PASS | 改正文不改 `p8` → `p8` 仍按 12 步红 | 命令原文、退出码、输出；`08-selfcheck.txt` 的已知红 |
| AC-P5-009 | pass | 复杂路线派发节与 build-plan 的作者只有 decision-maker（收敛）与 phase-maker（规格/Phase）；spec-maker 路线声明只服务普通/小改动；`p5-route-attribution` 复杂分支读派发句，断言 spec-maker 不作为收敛/规格/Phase 作者 | 复杂路线仍派 spec-maker，或 spec-maker 声明服务复杂；测试红 | 在复杂路线加「派 spec-maker 做规格」→ 测试红 | 复杂派发句 grep；`p5-route-attribution` 复杂分支；`spec-maker:51` 原文 `quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt` |

## 风险与回退

- **风险 1**：只改一处，9 个站点冲突复发。恢复：AC-001 grep 逐处核；回退：每文件独立提交。
- **风险 2**：删写者后规格质量下降。恢复：保留 spec-specify 原方法与 AC 四件；真实审查发现不可实现时回 T002 补，不恢复外包。
- **风险 3**：换合同导致入口拒收。恢复：先跑一次 `review --action=record` 验证 `unit_material` 形状；失败记真实错误，不伪造通过。
- **风险 4**：测试锁旧 12 步。恢复：同批改测试；不改测试就 revert 正文。
- **回退点**：T001–T008 各自独立提交；旧正文在 git 历史；旧审查原件不覆盖。

## 下一消费者

包 4 作者：读本卡「写集与文件归属」与 spec-maker 的小改动直做规则，做小改动整链验收；若发现 spec-maker 问题，只交变更清单给本卡作者，不改同一文件。
包 7 作者：按 R6 判据对齐 phase-maker/task-maker 的归属句，不另写第二套。
主会话：用户确认本卡后再派 run-phase；未确认不派工。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`skills/unit-kernel/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/spec-task/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/SKILL.md`、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/SKILL.md`、`runtime/review/stage-materials.json`、`skills/wh-review/scripts/review-materials.mjs`、`tests/contract/p5-route-attribution.test.mjs`、`tests/contract/p5-review-order.test.mjs`、`tests/contract/p5-phase-card.test.mjs`、`tests/contract/p5-step-merge.test.mjs`、`tests/contract/p8-method-readback.test.mjs`、`tests/contract/p21-writing-skills-oracles.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`tests/contract/p4-unit-roles.test.mjs`、`specs/delivery-quality-closeout-20261206/phases/index.md`
- **依赖**：none
- **消费者**：包 4 作者、包 7 作者、普通/小改动路线执行者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs`
- **oracle**：ORACLE-P5-ROUTE
- **evidence_path**：`quality/evidence/make-decision/P5/spec-maker-p5/08-selfcheck.txt`
- **STOP**：任一旧归属句仍命中、规格仍外包、Phase 缺六项、审查仍在 Phase 后、步数仍 12、第 10 步仍只写 5–8 条要点、复杂路线仍出现 spec-maker、测试未同批更新时停对应任务；不改判据求绿。
- **覆盖 AC**：AC-P5-001、AC-P5-002、AC-P5-003、AC-P5-004、AC-P5-005、AC-P5-006、AC-P5-007、AC-P5-008、AC-P5-009
- **Done**：11 步、一条路线判据、普通/小改动自写、复杂路线不派 spec-maker、Phase 六项、审查前移、第 10 步人话卡四件 + 3–5 句白话、同批测试绿；未取得项按 STOP 记 owner。
