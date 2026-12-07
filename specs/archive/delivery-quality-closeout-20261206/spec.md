# 功能规格：spec-maker 融合重构（包 5 增量）

本文件是任务「交付质量收口」的规格正本中的**包 5 增量**，只覆盖 R9、R10。
包 1–4、6–7 的增量由各自作者后续追加，不重写本包判据；本包也不替它们写路线步骤。
**导航**：包 6 增量（R8、R12、R13、R15）见文末 [Appendix C](#appendix-c)；本行只作导航，不改包 5 判据。

读者：本包实施者、独立审查者、包 4 与包 7 的下一位作者。
读完要能回答：普通和小改动路线各由谁产出十一格卡；spec-maker 自己写什么；Phase 按哪份方法写；
两路审在哪个时点、用哪份合同；为什么 12 步变 11 步。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：普通路线不再出现「spec-maker 出完整十一格卡」与「十一格卡只归 decision-maker」两句并存；读者按路线只读到一条归属判据。
- **用户结果二**：spec-maker 自己收敛、自己写规格增量，不再把规格外包给只核文件的专职写者；Phase 按 phase-maker 的首卡纵切与回读六项写，但方法正文仍只在 phase-maker 一处。
- **用户结果三**：两路审在规格增量定稿后、Phase 设计前发生，合同是 spec-maker 自己的；第 9、10 步合并，spec-maker 从 12 步变 11 步。

怎么算通过：Appendix A 的 AC-P5-001 至 AC-P5-007、AC-P5-009 全绿；AC-P5-008 的合同测试与交付物齐，`run-checks` 若有索引结构红按具名缺口记，不冒充通过；每条都有通过、失败、反例、证据四件。

## 为什么做，依据是什么？

### R9 原话与意图

- **原话**（`quality/evidence/breakdown/2026-12-06-013-demand-full.md:69-74`）：「spec-maker 应该是一个融合了 decision-maker 和 phase-maker 的单元……应该是质量最高、流程最完美的一个单元技能！」
- **根本问题**：普通路线第 4 步由主会话逐包派 spec-maker，它自己收敛出完整十一格卡；但内核 R6 说十一格卡只归 decision-maker，spec-maker 第 80 行照抄「本技能不写」，站点表里的多处正文互相矛盾。它还把规格写作外包、只核文件形状，Phase 设计缺首卡纵切与回读六项。
- **真被解决**：普通路线自己收敛出十一格卡并逐格转成 FR/AC；小改动路线也由 spec-maker 从收敛做到 Phase；自己写规格增量；按首卡纵切与回读六项设计 Phase；审查前移；审查合同归自己；9 个站点的归属句统一。
- **理解错的样子**：以为 spec-maker 的上游一定有十一格卡；以为允许小改动读本技能、补一句 Phase 数量就算融合。

### R10 原话与意图

- **原话**（`013-demand-full.md:76-81`）：「做完 task-breakdown 之后就应该逐个包派子代理进行 spec-maker 了，此时有上游十一格卡吗？仔细调研检查一下！」
- **根本问题**：派发时机与上游产物没写清，不同路线下 spec-maker 到底是生产者还是消费者，正文没说。
- **真被解决**：task-breakdown 完成后按包逐个派；普通路线自己收敛出十一格卡；小改动路线也由 spec-maker 直做；两种路线都写清。
- **理解错的样子**：以为 spec-maker 一定消费上游十一格卡；或 task-breakdown 没做完就派。

### 当前坏在哪

| 缺口 | 现场字节（读于 2026-12-06T19:40，基线 `af4dd9079eec744761012f10ece7e041bfd09e7b`） | 后果 |
| --- | --- | --- |
| 9 个归属站点 | 内核 `:40`（R6）「只归 decision-maker」、`:44`（R10）「只由 decision-maker」、`:355`「归属写死」、`:359` 三支句；`spec-maker:80`、`phase-maker:280`、`task-maker:477`、`run-phase:392`、`spec-task:172` 都写「本技能不写」 | 读者按不同文件得到相反结论，只能现场裁决；逐站点见下表 |
| 规格外包 | `skills/spec-maker/SKILL.md:44`「规格增量由第 5 步的专职写者交，本实例不兼写」；`:56`、`:177-195` 派专职写者；`normal:65,71,72` 同样要求派专职写者 | 本实例只核文件，用户 R9 要的「自己写」没有发生 |
| Phase 缺方法 | `skills/spec-maker/SKILL.md:197-231`（当前第 6 步，目标第 7 步）只写 Phase 卡内容，没有首卡纵切与回读六项；方法在 `skills/phase-maker/SKILL.md:205-225`、回读契约在 `:248-262` | Phase 卡可执行性没有统一判据 |
| 审查位置与合同 | `skills/spec-maker/SKILL.md:289-329` 第 11 步在 Phase 与索引之后；`skills/wh-review/SKILL.md:88,91` 说 spec-maker 复用 `contracts/build-plan.md` 整体计划分支 | 设计问题在 Phase 之后才暴露；合同不是自己的 |
| 形式步骤 | `skills/spec-maker/SKILL.md:263-287` 第 9 步索引、第 10 步贴卡两段；全文 12 个编号步 | 形式步骤占两步，读者要多走一段 |
| 测试锁死 | `tests/contract/p8-method-readback.test.mjs:146` 锁 12 步；`:193-210` 锁专职写者；`tests/contract/p21-writing-skills-oracles.test.mjs:282-289` 锁写者位置；`tests/contract/make-decision-flows.test.mjs:379-381` 锁十二步 | 只改正文不改测试必红；改测试也必须同批 |

### 归属站点唯一表

下表是「谁产出十一格卡」的唯一站点清单；正本仍写「三处」，指主线三处冲突；本包按实际字节展开为 9 个站点/6 个文件，判据仍是同一条，不是另立数法。正文其它处一律指向本表。

| # | 文件:行 | 原句（要点） | 改后形态 | 任务 |
| --- | --- | --- | --- | --- |
| 1 | `skills/unit-kernel/SKILL.md:40` | R6「十一格卡只归 decision-maker 的包卡」 | 按路线判据（复杂 decision-maker 收敛、phase-maker 做规格/Phase、不派 spec-maker；普通 spec-maker；小改动直做；其它不产） | T001 |
| 2 | `skills/unit-kernel/SKILL.md:44` | R10「十一格卡与日志十项只由 decision-maker」 | 日志十项只 decision-maker；十一格按 R6；修四支/三支名单 | T001 |
| 3 | `skills/unit-kernel/SKILL.md:355` | 「归属写死两条：十一格卡只由 decision-maker 产出」 | 按 R6 的按路线归属 | T001 |
| 4 | `skills/unit-kernel/SKILL.md:359` | 三支写「只由 decision-maker 产出，本技能不写」 | 按 R6 分路线写：spec-maker 普通/小改动产；其它不产 | T001 |
| 5 | `skills/spec-maker/SKILL.md:80` | 「十一格卡与十项只由 decision-maker 产出，本技能不写」 | 十一格按 R6 产；日志十项不写 | T001 |
| 6 | `skills/phase-maker/SKILL.md:280` | 同一句「本技能不写」 | 十一格按 R6；日志十项不写 | T001 |
| 7 | `skills/task-maker/SKILL.md:477` | 同一句「本技能不写」 | 十一格按 R6；日志十项不写 | T001 |
| 8 | `skills/run-phase/SKILL.md:392` | 同一句「本技能不写」 | 十一格按 R6；日志十项不写 | T001 |
| 9 | `skills/spec-task/SKILL.md:172` | 同一句「本技能不写」 | 十一格按 R6；日志十项不写 | T001 |

`normal:57` 不是站点：它已经写「卡形状与归属按内核 R6」，保留并按 R6 改写为「自收敛」实体句；`normal:65` 的专职写者句归 T002，不在本表。

### 输入缺口（如实记，不冒充）

**2026-12-06 21:15 正本更新**：`decision-log.md` 现有 19 条需求、7 个包（需求表第 30–48 行、包目录第 79–87 行）；包 5 需求意图表在第 190–211 行，R-009/R-010 与 WP-5 在第 340–355 行。本规格按新正本引用 `R-009`、`R-010`。
仍有一处正本缺口：第 6 段重复两份（第 307、359 行两个 `## 6. 证据索引`，第 340、392 行两份编号对照；后一份仍是旧的 9 条/4 包）。owner＝decision-log 写主；本包不改正文，只记录。

## 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P5-001 | 9 个归属站点真实存在（6 文件）：kernel R6/R10/355/359、spec-maker:80、phase-maker:280、task-maker:477、run-phase:392、spec-task:172 | verified | `grep -n` 于 2026-12-06T19:40；基线 `af4dd907`；站点表见「归属站点唯一表」 |
| PFACT-P5-002 | 普通路线第 4 步与第 5 步自相矛盾：第 4 步说出完整十一格，第 5 步派专职写者 | verified | `normal:55-78` |
| PFACT-P5-003 | spec-maker 第 5 步的产物是专职写者身份与 `spec-writer/spec-delta.md` | verified | `spec-maker:177-195` |
| PFACT-P5-004 | phase-maker 的首卡纵切与回读六项在 `:205-225`，回读契约在 `:248-262` | verified | 原文 |
| PFACT-P5-005 | spec-maker 第 11 步在 Phase 与索引之后；合同借 build-plan 整体计划分支 | verified | `spec-maker:289-329`；`wh-review:88,91` |
| PFACT-P5-006 | spec-maker 共 12 个编号步，第 9、10 步分别是索引与贴卡 | verified | `grep -c '^### [0-9]\+\. ' skills/spec-maker/SKILL.md` = 12 |
| PFACT-P5-007 | `make-decision` 阶段的 spec-maker 审查不触发 post 的 `phase_authorities` 检查；原因是 `reviewUnitFromMaterials` 的早返回，不是 stage 本身 | verified | `runtime/review/provider-material-projection.mjs:207-214` |
| PFACT-P5-008 | 合同测试锁 12 步与专职写者，改正文必须同批改测试 | verified | `p8:146,193-210`；`p21:282-289`；`make-decision-flows:379-381` |
| PFACT-P5-009 | 当前小改动路线第 3/4 步仍有 decision-maker 旧薄收敛；目标态由 spec-maker 直做、无上游卡；旧薄收敛由包 4 删除，本包不改它 | verified | `small:120-134`；`020:14,20`；新正本 R9 |
| PFACT-P5-010 | 2026-12-06 21:15 正本有 19 条需求、7 包、包 5 R9/R10 表与 R-009/R-010；19:40 读到的 9 条/4 包是旧正本，已被取代；第 6 段仍有重复 | verified | `decision-log.md:30-48,79-87,190-211,340-355`；重复段 `:307,359` |
| PFACT-P5-011 | 当前 `spec.md` 与 `phases/index.md` 不存在；P1/P2 卡是旧方向草稿 | verified | `ls specs/...`；P1 卡头自写「不作为设计依据」 |
| PFACT-P5-012 | `run-checks` 当前因缺 spec/index 报 `errors=2` | verified | 2026-12-06T19:36 运行，退出 1 |
| PFACT-P5-013 | 复杂路线当前不派 spec-maker：`spec-maker:51` 只服务普通/小改动；make-decision 复杂收敛归 decision-maker；build-plan 的 Phase 归 phase-maker | verified | `skills/spec-maker/SKILL.md:51`；`workflows/make-decision/SKILL.md:23,385`；`workflows/build-plan/SKILL.md:157` |

假设：H-P5-001「按路线的归属判据可以只在 kernel R6 定义一次，其余站点只留指针」——若某处消费者必须逐字读旧句才能工作，则改为在该处留一句指针并保留机器可读短句；推翻条件＝合同测试或真实消费者读不到指针。

## 做成什么样（FR）

- **FR-P5-001**：一条按路线的归属判据。`skills/unit-kernel/SKILL.md` 的 R6 定义唯一判据：复杂路线由 decision-maker 收敛产出十一格卡，规格与 Phase 在 build-plan 由 phase-maker 做，**不派 spec-maker**；普通路线由 spec-maker 自己收敛、写规格并设计 Phase；小改动路线同样由 spec-maker 从收敛做到规格与 Phase，不再有 decision-maker 薄收敛这一步，也没有上游卡这一输入；phase-maker、task-maker、run-phase 不产出十一格卡。R10、`skills/spec-maker/SKILL.md:80`、`skills/phase-maker/SKILL.md:280`、`normal:57,65` 只留指针或按判据改写，不再出现「只归 decision-maker」与「本技能不写」的无条件句。
- **FR-P5-002**：普通路线自己收敛并自己写规格。`normal` 第 4 步写 spec-maker 自己收敛出完整十一格卡、不派 decision-maker；第 5 步写同一实例自己写规格增量（读 `skills/spec-specify/SKILL.md` 原方法），不再派专职 spec 写者；`skills/spec-maker/SKILL.md` 删除专职写者步骤，第 5 步改为「自己写规格增量并核交付」。
- **FR-P5-003**：小改动路线由 spec-maker 直做。`skills/spec-maker/SKILL.md` 写清：小改动与普通一样，由 spec-maker 自己从收敛做到规格与 Phase；不再有 decision-maker 薄收敛这一步，也不存在上游卡这一输入；spec-maker 不派 decision-maker。当前 `small:120-134` 的旧薄收敛仍在，由包 4 删除，这是 interim；本包不写上游卡分支，也不把旧薄收敛当成输入。`workflows/make-decision/flows/small/SKILL.md` 第 5 步只保留 spec-maker 直做的指针，第 3/4 步仍归包 4。
- **FR-P5-004**：十一格逐格转 FR/AC。`skills/spec-maker/SKILL.md` 的收敛步骤要求产出「格→FR→AC」映射表，11 格每格至少一行；规格增量含该映射表；没有映射的格按未收敛算，不进第 5 步。
- **FR-P5-005**：Phase 按首卡纵切与回读六项。`skills/spec-maker/SKILL.md` 的 Phase 步骤只留指针到 `skills/phase-maker/SKILL.md#首卡纵切` 与 `#首卡回读六项与三账`，不复制方法正文；Phase 卡必须含六项：目标、操作、成立条件、成败信号（含一条必须失败的坏例）、真跑或替代边界、执行者与原件；首卡按「公开入口→装配点→调用者→可见结果→失败信号」写，读者能说出首读符号、首改路径与判错动作；卡写完后交一个没参与写卡的独立读者按六项回读，答不出补卡。
- **FR-P5-006**：审查前移且合同归自己。`skills/spec-maker/SKILL.md` 的步骤顺序改为「写规格增量 → 两路审 → 写 Phase」；**目标第 6 步**在规格增量定稿后同批派同源一份与异源一份，读同一版完整材料，互不看发现；新建 `skills/wh-review/contracts/spec-maker.md` 作为本单元合同；`skills/wh-review/SKILL.md` 的 spec-maker 映射改指该合同；`runtime/review/stage-materials.json` 的 `spec-maker.contract` 改指该合同；旧的第 11 步整卡审删除；审查原件必须有 `provider_results`、逐路状态与覆盖，异源不可用记 `unavailable`，不记通过。
- **FR-P5-007**：合并第 9、10 步并改人话卡。`skills/spec-maker/SKILL.md` 的第 9 步（索引行）与第 10 步（贴卡要点）合并为一步「索引行与交卡」；全文变 11 个编号步；第 10 步同时交索引行与卡草稿，卡草稿按内核 R10 写「方案与取舍、代价、不做什么、验收」四件 + 3–5 句白话复述，不写成交付回执，不出现未解释的内部编号，不拿材料检查读数当方案；审查原件路径放卡末两行；第 11 步落正本与对账保留。
- **FR-P5-008**：测试与交付物同批更新。`tests/contract/p8-method-readback.test.mjs`、`p21-writing-skills-oracles.test.mjs`、`make-decision-flows.test.mjs`、`p4-unit-roles.test.mjs` 中锁 12 步、锁专职写者、锁旧归属的断言；新增 `tests/contract/p5-route-attribution.test.mjs`、`p5-review-order.test.mjs`、`p5-phase-card.test.mjs` 与 `p5-step-merge.test.mjs`；`specs/delivery-quality-closeout-20261206/spec.md` 的包 5 增量与 `phases/index.md` 的 P5 行可解析；`run-checks` 有真实读数，若因索引只列 P1/P2/P5 报非连号，记具名缺口与 owner，不记为通过。

### 十一格到 FR/AC 映射（逐格）

完整十一格收敛卡见任务根 `quality/evidence/make-decision/P6/spec-maker-p6/03b-convergence-card.md`；下表只做「格→FR→AC」的转换索引。

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P5-001、002、005、006、007 | AC-P5-001、002、005、006、007 | 结果句拆成归属、自写、Phase、审查、步数五条 |
| 对应需求 | FR-P5-001 至 008 | AC-P5-001 至 008 | 每条回指 R-009/R-010 |
| 现状缺口 | FR-P5-001、002、005、006、007 | AC-P5-001、002、005、006、007 | 每个缺口一条可 grep 判据 |
| 方案与取舍 | FR-P5-001 至 007 | AC-P5-001 至 007 | 选定方案逐条落 FR |
| 边界 | FR-P5-008 | AC-P5-008 | 写集与不做项由 diff/测试范围判 |
| 数据与状态 | FR-P5-002、003、006 | AC-P5-002、003、006 | 普通自产、小改动直做、审查时点 |
| 验收 | 全部 AC | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-P5-008 | AC-P5-008 | 回退点写进卡的风险节 |
| 未决 | FR-P5-003、008 | AC-P5-003、008 | 包 4 下游、provider、decision-log |
| 白话复述 | FR-P5-001 至 008 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-P5-008 | AC-P5-008 | 测试、映射、合同指针同批 |

- **FR-P5-003 的正本边界**：新正本 R9 已写「小改动不再有薄收敛、没有上游卡这一输入」，但包 5 的 R10 表仍保留旧句「小改动消费 decision-maker 卡」；以 R9 为准，R10 表旧句 owner＝decision-log 写主，本包不据此写消费分支。
- **FR-P5-009**：复杂路线完全不派 spec-maker。`skills/spec-maker/SKILL.md` 的路线声明保留「只服务普通与小改动，复杂/规划不读本技能」；`workflows/make-decision/SKILL.md` 的复杂路线派发节写清「收敛由 decision-maker，规格与 Phase 在 build-plan 由 phase-maker，不派 spec-maker」；`workflows/build-plan/SKILL.md` 的 Phase 作者仍是 phase-maker。复杂路线的派发句不得把 spec-maker 列为收敛、规格或 Phase 的作者。

## 打算怎么做（方案与取舍）

### 方案 A：一条判据 + 自写规格 + 方法指针 + 审查前移 + 合并形式步（选定）

- 内核 R6 写一次路线归属判据；R10、spec-maker、phase-maker、normal 只留指针或按判据改写。
- spec-maker 自收敛、自写规格；Phase 只引 phase-maker 的方法；审查前移并新建自己的合同；第 9、10 步合并。
- 代价：要同批改 6 个文件、一个合同、一个运行时配置与四组测试；收益是读者只读一条判据，不再现场裁决。

### 方案 B：保留专职 spec 写者，只把「核文件」改成「核内容」（被否）

- 做法：第 5 步仍派写者，本实例增加内容核对。
- 为什么不用：R9 明确要求「自己写规格增量」；换核法仍是外包，且写者与 Phase 作者仍是两个人。
- 代价：多一个上下文、多一次交接；质量问题仍在写者而不是本实例。

### 方案 C：把 phase-maker 的首卡纵切与回读六项整段抄进 spec-maker（被否）

- 做法：spec-maker 新增一节完整方法。
- 为什么不用：会形成第二份权威，违反 P-001；phase-maker 一改就漂。
- 代价：本包要多维护一份同义正文；读者仍要判断哪份新。

### 方案 D：只改 spec-maker 第 80 行，不动内核与普通路线（被否）

- 做法：把「本技能不写」改成「普通路线本技能写」。
- 为什么不用：内核 R6/R10 与 phase-maker 第 280 行仍说只归 decision-maker；读者按内核仍会否掉 spec-maker。
- 代价：9 个站点只消一处，下一轮还会复发。

## 实现设计（全局权威）

### 代码锚点

#### Code Anchors

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `skills/unit-kernel/SKILL.md` | R6 `:40`；R10 `:44`；归属段 `:355,359` | R6 改为按路线判据；R10 改为「日志十项只由 decision-maker；十一格按 R6」，并修「四支/三支」名单与 spec-maker 缺位；归属段改按路线三式 | spec-maker、phase-maker、task-maker、run-phase、审查者 |
| `skills/task-maker/SKILL.md` | `:477` | 只把载体句改为按 R6 的指针 | task-maker 读者 |
| `skills/run-phase/SKILL.md` | `:392` | 只把载体句改为按 R6 的指针 | run-phase 读者 |
| `skills/spec-task/SKILL.md` | `:172` | 只把载体句改为按 R6 的指针 | spec-task 读者 |
| `skills/spec-maker/SKILL.md` | 当前第 5 步 `:177-195`（目标第 5 步）；当前第 6 步 `:197-231`（目标第 7 步）；当前第 9/10 步 `:263-287`（目标第 10 步）；当前第 11 步 `:289-329`（目标第 6 步）；归属句 `:80` | 删除专职写者；第 5 步改为自写规格；当前第 6 步改为目标第 7 步 Phase 并加首卡六项与指针；当前第 11 步前移为目标第 6 步两路审（新合同）；第 9/10 合并为目标第 10 步；目标第 11 步落正本；全文 11 步；第 80 行按 R6 改写 | 普通/小改动路线执行者、审查者、下一包作者 |
| `workflows/make-decision/flows/normal/SKILL.md` | 第 4 步 `:57`；第 5 步 `:65,71,72` | 第 4 步写 spec-maker 自收敛完整十一格；第 5 步写同一实例自写规格、不派专职写者；六类派发同步删「专职写者」 | 普通路线主会话与执行者 |
| `workflows/make-decision/SKILL.md` | 复杂路线派发节 | 写清复杂路线收敛归 decision-maker、规格与 Phase 归 build-plan 的 phase-maker、不派 spec-maker | 复杂路线主会话、包 7 作者 |
| `skills/phase-maker/SKILL.md` | `:280` | 只把「十一格卡与十项只由 decision-maker」改为按 R6 的指针句 | phase-maker 读者 |
| `skills/wh-review/contracts/spec-maker.md` | 新建 | 定义审查对象为「规格增量 + 十一格卡 + 意图」；材料、问题重点、结果形状；复用共用十二问，不复制 | spec-maker 第 6 步审查者 |
| `skills/wh-review/SKILL.md` | `:88,91` | spec-maker 映射从 `contracts/build-plan.md` 改到 `contracts/spec-maker.md`；材料改为规格增量包 | 审查派发者 |
| `runtime/review/stage-materials.json` | `spec-maker.contract` | 改为 `contracts/spec-maker.md`；`artifact_shape` 保持 `plan`；不改 stage | 审查入口 |
| `skills/wh-review/scripts/review-materials.mjs` | plan 形状校验 | 为 spec-maker 新合同放行 `{spec_increment, convergence_card, intent_translation, route}`，保留旧完整计划形状兼容 | 审查入口 |
| `tests/contract/*` | `p8:146,193-210`；`p21:282-289`；`make-decision-flows:379-381`；`p4-unit-roles:53-66,257,282,301` | 同批改为 11 步、无专职写者、按路线归属、审查在 Phase 前；新增两个 P5 合同测试 | CI/实施者 |

### 接口与失败语义

#### Interfaces and Failure Semantics

- **审查身份**：`stage=make-decision`、`review_track=detail`、`surface=unit/spec-maker`、`materials.unit=spec-maker`；T004 落地后 `unit_material` 内嵌 `{spec_increment, convergence_card, intent_translation, route}`；顶层不放 `spec`、`phase_authorities`、`phase_index`。T004 必须同批改 `skills/wh-review/scripts/review-materials.mjs` 的 plan 形状校验，允许 spec-maker 新合同形状，同时保留旧完整计划形状兼容；只改合同文字不改校验，请求仍会被 `MATERIAL_INCOMPLETE` 拒。
- **审查入口**：只走 `node tools/cli/stage-runtime.mjs review --action=record`；结果必须有 `provider_results`（每条含 `provider`、`status`、`identity` 或等价身份）、逐路状态与 `coverage`；异源不可用记 `unavailable` 与 owner/恢复条件，不写「跳过」、不拿同源冒异源。
- **步数**：spec-maker 11 个编号步；第 6 步审查、第 7 步 Phase；测试按 11 断。
- **失败语义**：任一冲突句残留、规格仍外包、Phase 六项缺一、审查仍在 Phase 后、步数 12、测试未同批更新，均判本包未完成；缺 provider 只判该路 unavailable，不阻断其它安全工作。

### 需求到任务追踪

#### Requirement-to-Task Trace

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R-009 | FR-P5-001 | AC-P5-001 | P5 | ORACLE-P5-ROUTE | 9 个站点收成 R6 一条按路线判据 |
| R-009 | FR-P5-002 | AC-P5-002 | P5 | ORACLE-P5-SELF-WRITE | 普通路线自收敛、自写规格 |
| R-009、R-010 | FR-P5-003 | AC-P5-003 | P5 | ORACLE-P5-SMALL-DIRECT | 小改动直做与 decision-maker 边界 |
| R-009 | FR-P5-004 | AC-P5-004 | P5 | ORACLE-P5-GRID-MAP | 十一格逐格转 FR/AC |
| R-009 | FR-P5-005 | AC-P5-005 | P5 | ORACLE-P5-PHASE-SIX | Phase 首卡纵切与回读六项 |
| R-009 | FR-P5-006 | AC-P5-006 | P5 | ORACLE-P5-REVIEW-ORDER | 审查前移与自己的合同 |
| R-009 | FR-P5-007 | AC-P5-007 | P5 | ORACLE-P5-MERGE-STEPS | 合并第 9、10 步 |
| R-009、R-010 | FR-P5-008 | AC-P5-008 | P5 | ORACLE-P5-DELIVERY | 测试与交付物同批 |
| R-009 | FR-P5-009 | AC-P5-009 | P5 | ORACLE-P5-COMPLEX | 复杂路线不派 spec-maker |
| R-013 | FR-P6-001 | AC-P6-001 | P6 | ORACLE-P6-MANDATORY | 十步必做与简写 |
| R-012 | FR-P6-002 | AC-P6-002 | P6 | ORACLE-P6-INTENT-DISPLAY | 意图一次展示、逐条确认 |
| R-012 | FR-P6-003 | AC-P6-003 | P6 | ORACLE-P6-BREAKDOWN-DISPLAY | 拆包一次展示、方向审必做 |
| R-008 | FR-P6-004 | AC-P6-004 | P6 | ORACLE-P6-MINIMUM-LINE | 单元最低流程件、派发准备 |
| R-013 | FR-P6-005 | AC-P6-005 | P6 | ORACLE-P6-RELEASE | 发布闭包 |
| R-013 | FR-P6-006 | AC-P6-006 | P6 | ORACLE-P6-SMALL-EVIDENCE | small 步骤证据 |
| R-013 | FR-P6-007 | AC-P6-007 | P6 | ORACLE-P6-CURRENT-DRAFT | 当前稿与同行正文 |
| R-013 | FR-P6-008 | AC-P6-008 | P6 | ORACLE-P6-METHOD-FLAGS | 七步方法标志 |
| R-015 | FR-P6-010 | AC-P6-010 | P6 | ORACLE-P6-NOISE | 噪音测量与删减 |
| R-008/R-012/R-013/R-015 | FR-P6-011 | AC-P6-011 | P6 | ORACLE-P6-DELIVERY | 交付物与双路审 |
| R-001 | FR-P1-001 | AC-P1-001 | P1 | ORACLE-P1-FINAL-REPORT | 四类事实四行与未取得 |
| R-001 | FR-P1-002 | AC-P1-002 | P1 | ORACLE-P1-PR-TWO-QUESTIONS | 交付说明两问 |
| R-002 | FR-P1-003 | AC-P1-003 | P1 | ORACLE-P1-HANDOFF-REFERENCE | 交接只引用 final-report 与原件 |
| R-002 | FR-P1-004 | AC-P1-004 | P1 | ORACLE-P1-FROZEN-BINDING | 冻结对象按内容核身份 |
| R-002 | FR-P1-005 | AC-P1-005 | P1 | ORACLE-P1-HANDOFF-THREE | 三句可读、指针可开；真实续做未验证 |
| R-016 | FR-P7-001 | AC-P7-001 | P7 | ORACLE-P7-DECISION-ONLY | decision-maker 只在复杂 |
| R-017 | FR-P7-002 | AC-P7-002 | P7 | ORACLE-P7-PHASE-SOURCE | 首卡方法与回读六项一处 |
| R-018 | FR-P7-003 | AC-P7-003 | P7 | ORACLE-P7-TASK-MIN | task-maker 分节审查有落点 |
| R-019 | FR-P7-004 | AC-P7-004 | P7 | ORACLE-P7-DISPATCH | 派发节覆盖四单元 |
| R-019 | FR-P7-005 | AC-P7-005 | P7 | ORACLE-P7-QUALITY | 四路线、四质量项、逐路线落点 |
| R-019 | FR-P7-006 | AC-P7-006 | P7 | ORACLE-P7-COMPLEX | 复杂路线不出现 spec-maker 作者位 |
| R-015（P6 交办） | FR-P7-007 | AC-P7-007 | P7 | ORACLE-P7-NOISE | 三份单元删噪音 |
| R-016–R-019 | FR-P7-008 | AC-P7-008 | P7 | ORACLE-P7-DELIVERY | 交付物与双路审 |
| 判据 4 | FR-P6-009 | AC-P6-009 | P6 | ORACLE-P6-INDEX-SET | 索引按已设计 Phase 判（行取自 Appendix C 追踪表） |
| R-003 | FR-AUTH-001 | AC-AUTH-001 | P2 | ORACLE-AUTH-TIME-ORDER | 晚授权被拒、无消费件、动作未开始、回归不变 |
| R-003 | FR-AUTH-002 | AC-AUTH-002 | P2 | ORACLE-RECOVERY-FIVE | 五问进卡、触发判法、可试填、不适用出口 |
| R-003 | FR-AUTH-003 | AC-AUTH-003 | P2 | ORACLE-RECOVERY-CLOSE | 关闭方法读同一张卡、缺则停该动作、单一权威、人工读者门 |
| R-003 | FR-AUTH-004 | AC-AUTH-004 | P2 | ORACLE-AUTH-ACTION-START | 动作入口记开始时间；动作先做后补授权被拒并留拒绝事实 |
| R-004 | FR-P3-001 | AC-P3-001 | P3 | ORACLE-P3-CARD-EVIDENCE | 每卡当场测试四件 |
| R-004 | FR-P3-002 | AC-P3-002 | P3 | ORACLE-P3-PREREQ | 前置 5/6/7 逐项复验与阻断 |
| R-004 | FR-P3-003 | AC-P3-003 | P3 | ORACLE-P3-LANDING | 经验六落点不另建台账 |
| R-005 | FR-P3-004 | AC-P3-004 | P3 | ORACLE-P3-PILOT | 本任务试点证据包与未验证项 |
| R-004、R-005 | FR-P3-005 | AC-P3-005 | P3 | ORACLE-P3-DELIVERY | 交付物、写集与双路审 |
| R-006 | FR-P4-001 | AC-P4-001 | P4 | ORACLE-P4-SMALL-AUTHOR | small 第 3/4 步 spec-maker，无薄收敛/decision-maker |
| R-007 | FR-P4-002 | AC-P4-002 | P4 | ORACLE-P4-ROOT-KERNEL | 根/内核去 interim 与旧轻档 |
| R-014 | FR-P4-003 | AC-P4-003 | P4 | ORACLE-P4-REVIEW-OWNER | 方向审归 task-breakdown、异源审归 spec-maker |
| R-011 | FR-P4-004 | AC-P4-004 | P4 | ORACLE-P4-SUBTRACT | 删矛盾/重复句，不加负例/检查器 |
| R-007、R-011 | FR-P4-005 | AC-P4-005 | P4 | ORACLE-P4-WRITESET | 写集相交拒绝与并行上限保留 |
| R-006 | FR-P4-006 | AC-P4-006 | P4 | ORACLE-P4-WRITESET | 小改动整链走通；P1–P3 未取得记 incomplete（与 P4/T005 同绑） |
| R-006、R-014 | FR-P4-007 | AC-P4-007 | P4 | ORACLE-P4-DELIVERY | 本单元交付与双路审 |
| R-020 | FR-P7-009 | AC-P7-008 | P7 | ORACLE-P7-DELIVERY | R20 方案卡人话标准；断言在 `p7-unit-minimum-line` |
| R-021 | FR-P7-010 | AC-P7-008 | P7 | ORACLE-P7-DISPATCH | R21 逐包多包并行；断言在 `p7-dispatch-routes` |
| R-022 | FR-P7-011 | AC-P7-008 | P7 | ORACLE-P7-DISPATCH | R22 共享文件写主；断言在 `p7-dispatch-routes` |
| R-013 | FR-P6-009 | AC-P6-009 | P6 | ORACLE-P6-INDEX-SET | 索引按已设计 Phase 集合判 |

来源编号说明：本包需求在 `013-demand-full.md` 中写作 R9、R10；2026-12-06 21:15 正本已把它们登记为 `R-009`、`R-010`，并归包 5（WP-5）。本表直接使用新正本的机器编号；早先的 `R-P5-010` 本地编号已退役，不再使用。

### 全局验证策略

#### Global Verification Strategy

1. 合同测试：`npx vitest run tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p4-unit-roles.test.mjs`
2. 材料检查：`node tools/cli/run-checks.mjs --material-root <任务材料根> --stage=make-decision`，期望有真实读数；若索引只列 P1/P2/P5 报非连号，记具名缺口与 owner，不记为通过。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：本单元第 11 步（本任务当前口径）或第 6 步（目标口径）跑一次 `review --action=record`，原件落 `quality/reviews/`；异源不可用如实记。
5. 陌生人回放：只给 P5 卡与真实输入，要求答出首读符号、首改路径、首条命令、卡住原句、够不够开工、读了哪些文件。

## 验收标准

<a id="appendix-a"></a>

**Appendix A（唯一验收权威）**：每条 AC 四件：通过条件、失败条件、反例、证据。

- **AC-P5-001** 按路线归属判据
- **AC-P5-002** 普通路线自收敛自写规格
- **AC-P5-003** 小改动直做与 decision-maker 边界
- **AC-P5-004** 十一格逐格转 FR/AC
- **AC-P5-005** Phase 首卡纵切与回读六项
- **AC-P5-006** 审查前移与自己的合同
- **AC-P5-007** 合并第 9、10 步
- **AC-P5-008** 测试与交付物同批
- **AC-P5-009** 复杂路线不派 spec-maker

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P5-001 归属判据 | 内核 R6 含按路线判据：复杂 decision-maker 收敛、phase-maker 做规格/Phase、不派 spec-maker；普通 spec-maker；小改动直做；其它单元不产。9 个站点（见「归属站点唯一表」）全部只留指针或按判据改写；`grep -rn '只归 decision-maker\|只由 decision-maker\|本技能不写' skills workflows` 无无条件命中；`p5-route-attribution.test.mjs` 绿 | 任一载体仍写「只归 decision-maker」或「本技能不写」而无路线限定；R6 没有四条路线行；测试红 | 只改 spec-maker 第 80 行，内核 R6/task-maker 不动：`grep` 仍命中，测试按 R6 断言失败 | `grep -rn` 原输出；`p5-route-attribution` 测试输出；文件行位 |
| AC-P5-002 普通自收敛自写 | `normal` 第 4 步写 spec-maker 自己收敛完整十一格；第 5 步写同一实例自写规格、不派专职写者；`grep -c '专职 spec 写者'` 在 spec-maker 与 normal 为 0；spec-maker 第 5 步产物行点名本实例规格增量与核对记录、完成信号引用增量；`p8`/`p21` 绿 | 任一处仍派专职写者；第 5 步仍写「写者身份」或没有写作义务；普通第 4 步仍等上游卡 | 保留 normal:65 的专职写者句：`grep` 命中；删写者但第 5 步不写增量：正断言红 | `grep -c` 读数；`p8` 测试输出；spec-maker 第 5 步正文 |
| AC-P5-003 小改动直做 | spec-maker 写明小改动由自己从收敛做到规格与 Phase；不派 decision-maker；不出现「上游完整卡」或「等上游卡」分支；当前 small 旧薄收敛由包 4 删除（interim，owner＝包 4，不在本 AC 失败列）。测试读 spec-maker 文本，断言有「小改动直做」且无「上游卡」字样 | spec-maker 写「有上游卡就消费」「没有卡就停工」或「等 decision-maker 卡」；spec-maker 自己派 decision-maker | 保留一句「小改动有上游卡就消费」→ 测试读不到「直做」且命中「上游卡」，红 | `npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs` 退出 0；`grep` 无「上游卡」；`PFACT-P5-009` 的 interim 行 |
| AC-P5-004 逐格转 FR/AC | spec-maker 收敛步骤要求 11 格每格至少一行「格→FR→AC」；规格增量含映射表；测试数出 11 行且无空格 | 映射少于 11 行；有格没有 FR/AC；映射只写格名 | 删掉「风险与回退」格映射：测试数出 10 行，红 | `npx --no-install vitest run tests/contract/p5-route-attribution.test.mjs` 退出 0；映射表 11 行 |
| AC-P5-005 Phase 首卡六项 | spec-maker 只留 `skills/phase-maker/SKILL.md#首卡纵切` 与 `#首卡回读六项与三账` 指针，不复制方法正文；Phase 卡含目标、操作、成立条件、成败信号（含必须失败坏例）、真跑或替代边界、执行者与原件六项；独立读者按六项回读有原答；`check-phase-acceptance` 或 P5 测试绿 | spec-maker 出现第二份首卡方法正文；卡缺六项之一；独立读者答不出首读符号或六项 | 把六项中的「真跑或替代边界」删掉：`check-phase-acceptance` 或 P5 测试红；回读缺一项 → 原答不成立 | `npx --no-install vitest run tests/contract/p5-phase-card.test.mjs tests/contract/p8-method-readback.test.mjs` 退出 0；Phase 卡六项行；`07-readback.md` 原答 |
| AC-P5-006 审查前移/合同 | spec-maker 步骤顺序为 5 写规格、6 两路审、7 Phase；旧第 11 步整卡审删除；`skills/wh-review/contracts/spec-maker.md` 存在；`wh-review` 映射、`stage-materials.json` 与 `review-materials.mjs` 支持新合同形状；真实 `review --action=record` 原件含非空 `provider_results`、逐路状态与 `material_coverage`（或等价覆盖字段）；至少一路返回语义结果；异源不可用记 unavailable＋owner，**AC 记 incomplete 不记 pass**；`p5-review-order` 绿 | 审查仍在 Phase 后；合同仍 build-plan；只改合同文字不改校验；无 provider_results/覆盖；异源 unavailable 却记 pass；异源写「跳过」 | 把审查放回第 10 步之后：`p5-review-order` 的顺序断言红；或只改合同不改 `review-materials.mjs`：新形状请求被 `MATERIAL_INCOMPLETE` 拒 | 步骤顺序 grep；合同文件；review JSON 原件；`review-materials` 测试；`p5-review-order` 输出 |
| AC-P5-007 合并形式步与人话卡 | spec-maker 恰 11 个编号步；第 10 步是「索引行与交卡」，同时含索引与 `-chat-card.md` 卡草稿；卡草稿按 R10 含「方案与取舍、代价、不做什么、验收」四件 + 3–5 句白话复述，不出现未解释内部编号，不拿材料检查读数当方案；审查原件两行在卡末；没参与的人只读卡能复述方案与验收；`grep -c '12 步' skills/spec-maker/SKILL.md` = 0；`p5-step-merge`/`p8`/`p21`/`make-decision-flows` 绿 | 仍 12 步；第 10 步缺一件；四件缺一；白话复述不在 3–5 句；卡面出现未解释编号或把读数当方案；陌生人复述不出 | 只删贴卡步：第 10 步缺卡草稿；只改标题不改引用：`grep 12 步` 非 0；仍写 5–8 条要点：四件断言红 | 步数/12 步读数；测试输出；第 10 步正文；陌生人复述原答 |
| AC-P5-008 测试与交付物 | 八组合同测试全绿；`markdownlint` 0 error；`spec.md` 有包 5 增量、`P5-*.md` 存在、`index.md` 恰一行 P5 且无 P1/P2 有效行；索引行与卡头写集一致；`run-checks` 有真实读数，若因索引只列 P1/P2/P5 报非连号，记具名缺口与 owner，不记为通过 | 任一合同测试红；markdownlint 有 error；缺 spec/card/index；索引列出旧 P1/P2；把索引结构红写成 PASS | 改正文不改 `p8`：`p8` 仍按 12 步断言，红 | 命令原文、退出码、输出摘录；`08-selfcheck.txt` 的已知红；`ls`/`grep -c` 读数 |
| AC-P5-009 复杂路线边界 | 复杂路线派发节与 build-plan 的作者只有 decision-maker（收敛）与 phase-maker（规格/Phase）；spec-maker 路线声明只服务普通/小改动；测试 `p5-route-attribution` 读复杂派发句，断言不出现 spec-maker 作为收敛/规格/Phase 作者 | 复杂路线仍派 spec-maker，或 spec-maker 声明服务复杂；测试红 | 在复杂路线加一句「派 spec-maker 做规格」→ 测试红 | `p5-route-attribution` 复杂分支断言；复杂派发句 grep；spec-maker:51 原文 |

小改动路线第 3/4 步仍派 decision-maker 是**已知 interim**：owner＝包 4 作者，失效条件＝包 4 删除 `small:120-134`。本包不判该路线，也不把「路线已停止派发」写成 AC-P5-003 的通过条件。

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p5-route-attribution.test.mjs` | AC-001、003、004、009 | 新建，读四份正文 + 映射表 + 复杂路线派发句 |
| `p5-review-order.test.mjs` | AC-006 | 新建，读 spec-maker 步骤顺序 + 合同路径 + stage-materials + review-materials |
| `p5-phase-card.test.mjs` | AC-005 | 新建，读 Phase 卡六项与首卡五段 |
| `p5-step-merge.test.mjs` | AC-007 | 新建，读第 10 步同时含索引与 `-chat-card.md`、R10 四件与 3–5 句白话复述，并数 11 步/无 `12 步` |
| `p8-method-readback.test.mjs` | AC-002、005、007 | 改 12→11、删写者断言、加首卡六项 |
| `p21-writing-skills-oracles.test.mjs` | AC-002、007 | 改写者位置断言为「无专职写者」 |
| `make-decision-flows.test.mjs` | AC-002、007 | 改十二步为十一步、normal 自写 |
| `p4-unit-roles.test.mjs` | AC-001、002 | 改归属句与派发句 |
| `run-checks`/`markdownlint` | AC-008 | 材料与文本 |

## 风险与未决

- **风险 1**：只改一处，9 个站点的冲突复发。恢复＝按 AC-001 的 grep 逐处核；回退点＝每文件独立提交。
- **风险 2**：删专职写者后规格质量下降。恢复＝保留 spec-specify 原方法与 AC 四件；若真实审查发现规格不可实现，回第 5 步补，不恢复外包。
- **风险 3**：审查合同换文件导致入口拒收。恢复＝先跑一次 `review --action=record` 验证 `unit_material` 形状；失败记真实错误，不伪造通过。
- **风险 4**：测试锁死旧 12 步，实施时红。恢复＝同批改测试；不改测试就 revert 正文。
- **未决 1**：小改动路线第 3/4 步 decision-maker 去留归包 4，owner＝包 4 作者；本包只写小改动直做规则。
- **未决 2**：decision-log 第 6 段有两份重复（307/359、340/392），后一份仍是旧 9 条/4 包；owner＝decision-log 写主；本包不改其正文。
- **未决 3**：外部 provider 可用性未知，owner＝本单元审查执行者；不可用记 unavailable，不记通过。

## Appendix B — 编号对照

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P5-001 | R9 | 按路线归属判据 |
| FR-P5-002 | R9 | 普通自收敛、自写规格 |
| FR-P5-003 | R9、R10 | 小改动直做与 decision-maker 边界 |
| FR-P5-004 | R9 | 十一格逐格转 FR/AC |
| FR-P5-005 | R9 | Phase 首卡纵切与回读六项 |
| FR-P5-006 | R9 | 审查前移与自己的合同 |
| FR-P5-007 | R9 | 合并第 9、10 步 |
| FR-P5-008 | R9、R10 | 测试与交付物同批 |

---

<a id="appendix-c"></a>

### Appendix C — 包 6 增量：task-breakdown 与单元质量（R8、R12、R13、R15）

本附录是包 6 的规格增量，只覆盖 R8、R12、R13、R15。包 5 判据不改；包 4 的小改动整链、包 7 的其它三单元不在本附录写集。
读者：本包实施者、独立审查者、包 4 与包 7 的下一位作者。

### 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：task-breakdown 的十步每步都有「必做」或「简写：写什么」，不再默认只走两步；方向审成为第 9 条里的必做门，不是可有可无的供件。
- **用户结果二**：意图翻译一次把全部需求四行展示完再逐条确认；拆包结果一次完整展示，不按包碎片化。
- **用户结果三**：已复现的四个缺陷各有真实修复读数：发布包含 small 正文与完成义务声明；small 步骤证据落 small 表；只留当前拆包稿时 24 个人话卡缺口归零；七步方法标志可识别。
- **用户结果四**：索引只列部分 Phase 时，解析器按「实际已设计的集合」判，不再让每个包都红；漏写与错配仍被拒。
- **用户结果五**：六份技能的噪音比例量出来（8.3%），按可删清单删历史、重复指针与元讨论，正常路径更短。

怎么算通过：AC-P6-001 至 AC-P6-011 四件齐；`run-checks` 有真实读数——索引连号红必须消失，P1/P2 旧卡内容若有红按具名缺口记 owner 与恢复条件，不冒充全绿；每条 AC 有通过、失败、反例、证据四件。

### 为什么做，依据是什么？

#### R8 原话与意图

- **原话**（`decision-log.md:216`；`013-demand-full.md` 同义）：「派发准备契约与四单元最低流程件统一，专项修 spec-maker。」
- **根本问题**：四个单元的派发前准备和流程标准各写各的；spec-maker 是唯一自己不写、只核文件的单元，完成信号只到文件能打开。
- **真被解决**：一份覆盖四单元的派发准备契约；四单元走同一套最低流程件，各自只加专业判据；spec-maker 的核交付升级为下游能开工的实证。
- **理解错的样子**：以为统一就是合并四个技能或删专业判据；以为派发准备统一只是把六类抄四份。

#### R12 原话与意图

- **原话**（`decision-log.md:217`）：「task-breakdown 必须完整执行：意图翻译给用户看、拆包结果一次完整展示、方向审查。」
- **根本问题**：本任务十步只做了两步；意图翻译没完整展示；拆包结果碎片化；方向审查没做。
- **真被解决**：十步逐条有产出；意图翻译一次完整展示并逐条确认；拆包结果一次完整展示；方向审查作为 task-breakdown 的一部分真实执行。
- **理解错的样子**：只做意图和覆盖就往下走；把确认做成一两句笼统答复。

#### R13 原话与意图

- **原话**（`decision-log.md:218`）：「task-breakdown 本身要修，它是所有类型任务的必经步骤。」
- **根本问题**：task-breakdown 十步在真实任务里只走两步，其余默认不做；没有按规模说明哪些必做、简写时写什么。
- **真被解决**：按任务规模定必做步骤；简写有明确写法；十步产物齐；所有类型任务执行时质量一致。
- **理解错的样子**：把按规模简写读成可以不做；或再加一轮检查器。

#### R15 原话与意图

- **原话**（`decision-log.md:219`）：「调研单元技能质量差的原因，用减法删废话。」
- **根本问题**：技能正文里历史留痕、元讨论、重复指针、自相矛盾的修补越积越多，执行者要在噪音里找指令。
- **真被解决**：量出每个技能里执行指令、历史留痕、重复、元讨论各占多少；给出一份可删清单；删完后正常路径更短、更清楚。
- **理解错的样子**：把删废话做成再加一层规则；或只删字不改矛盾。

#### 当前坏在哪

| 缺口 | 现场字节（读于 2026-12-06T21:10，基线 `af4dd907`） | 后果 |
| --- | --- | --- |
| 十步无规模规则 | `skills/task-breakdown/SKILL.md` 254 行；`grep -c '按规模\|规模档\|必做步骤\|简写'` = 0；第 0–9 条只有「输入/动作/产物/信号」，没有「哪档必做、简写写什么」 | 真实任务只走两步，其余默认不做；执行者按心情砍步 |
| 意图展示不成批 | `:36-47` 要求「逐条翻译、用户认过」，没有「一次完整展示」；`:77-79` 只给四行行名 | 意图一条一条挤，用户看不到全貌；确认易被一句「可以」覆盖多条 |
| 拆包结果碎片化 | `:139-145` 第 8 条只要求双向差集；没有「一次完整展示」 | 包清单、覆盖、依赖、人话卡分批出现，用户无法整批判真假 |
| 方向审是供件 | `:238` 第 4 段只要求「方向审终件可读、finding 已处置」；方向审不在十步内 | 本任务方向审没做也能往下走；R12 的「真实执行」没有落点 |
| 无人话卡当前稿规则 | `tools/cli/check-stage-steps.mjs:1881-1911` 遍历 breakdown 目录每份稿、逐包累积 gap；`:1891-1907` 只从 mark 下一行收正文 | 旧稿永久成为分母：001–003 旧稿让本任务出现 24 个缺口；同行 `① 正文` 被记为空壳 |
| 索引强制连号 | `runtime/task/material-workspace.mjs:38` 与 `runtime/stage/stage-content-contracts.mjs:498-501` 都要求 `P{position}` 严格连号 | 索引只列 P1/P2/P5 时每个包都红；`run-checks` 在 P5 自检里 `errors=20` |
| 发布包缺 small 件 | `runner-release.mjs:132-165` 只取 `flow.steps`；`skill-bundle-release.mjs:390-415` public release 只取 `SKILL.md`/`skill-deps.yaml` | 联合发布包缺 `workflows/make-decision/flows/small/SKILL.md` 与 `step-consumer-design.md`；安装位置打不开 small 正文与义务声明 |
| small 证据被拒/回落根表 | `record-step-evidence.mjs:190-207` 只对 `flow === "normal"` 走 flowStep | 合法 small claim 被 writer 与根表比较后拒绝；无 claimSource 的 `--check` 回落根表 |
| 七步标志未知 | `final-chain-runner.mjs:834-865` 只从材料根 `step-consumer-design.md` 读 flags；small 没有开工复制动作 | 本任务七步全部 `method_flags_unknown=true`，`completed` 不可达 |
| 六技能噪音 | 实测 153/1849 行（8.3%），逐文件 2/60/18/61/5/7；decision-maker 20 个纯指针节 113 行含标题与空行，unit-kernel 迁移/差异对照 60 行 | 执行者要在「本节只留这一行指针」与历史争论里找指令 |

### 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P6-001 | task-breakdown 恰 10 步（第 0–9 条），无按规模的必做/简写规则 | verified | `grep -c '^### 第 [0-9] 条'` = 10；`grep -c '按规模\|规模档\|必做步骤\|简写'` = 0（2026-12-06T21:10） |
| PFACT-P6-002 | 方向审在 task-breakdown 只作前置供件，不在十步内 | verified | `skills/task-breakdown/SKILL.md:238,243` |
| PFACT-P6-003 | 意图翻译要求逐条认过，但没有「一次完整展示」与「逐条确认」两句 | verified | `:36-47`、`:77-79` |
| PFACT-P6-004 | `breakdownArtifactCheck` 对人话卡逐份累积 gap，且只读 mark 下一行 | verified | `tools/cli/check-stage-steps.mjs:1881-1911,1891-1907` |
| PFACT-P6-005 | 24 缺口有真实 A/B 复现：001–003 旧稿在则该红，只留当前 004 则三节成形 | verified | `research/2026-12-06-003-small-flow-facts-code.md#E2` |
| PFACT-P6-006 | 发布包真实构建缺 small `SKILL.md` 与 `step-consumer-design.md` | verified | 同上 `#E5`；两处 collector 行位 |
| PFACT-P6-007 | small 真实 claim 被 writer 与根表比较后拒绝（退出 2）；无 claimSource 的 `--check` 才回落根表；`ownerRefFor` 与 producer 的 `criterionRef` 不同源 | verified | 同上 `#E1`、`#S1`；`record-step-evidence.mjs:127-137,190-207,292,322-326,342-343` |
| PFACT-P6-008 | 当前任务七步 producer 全为 `method_flags_unknown=true`，材料根无 `step-consumer-design.md` | verified | 同上 `#E4`；`ls specs/delivery-quality-closeout-20261206/ \| grep step-consumer` 退出 1 |
| PFACT-P6-009 | 索引连号要求有**三处**：解析器、验证器、审查材料投影；三处都拒绝 P1,P2,P5 | verified | `material-workspace.mjs:38`；`stage-content-contracts.mjs:498-501`；`provider-material-projection.mjs:250`；P5 `08-selfcheck.txt` 的 `errors=20` |
| PFACT-P6-010 | 改连号规则会碰 `card05-provider-named-phase.test.mjs` 的 `nonconsecutive IDs` 基线 | verified | `tests/contract/card05-provider-named-phase.test.mjs:45,48` |
| PFACT-P6-011 | 六份技能噪音 153/1849 行（8.3%）；集中在 decision-maker 与 unit-kernel | verified | `09-noise.md`；2026-12-06T21:28 初测、21:38 复核 |
| PFACT-P6-012 | 需求 8 的包归属两处相反：需求表 `:37` 写包 4，包目录 `:86` 写包 6 | verified | `awk -F'\|' '{print $6}'` 与包目录行 |
| PFACT-P6-013 | task-breakdown `:39-42` 说四件判据只在 package-context，`:51` 又说本节是唯一一处 | verified | 两处原文；同一文件内自相矛盾 |
| PFACT-P6-014 | 四个单元技能的开头「开工前备齐」框句逐字重复（reason/警告/模板表头各一份） | verified | 5 份技能同段 diff；见 `09-noise.md` |
| PFACT-P6-015 | P5 已交付的 spec-maker 第 5 步完成信号只到「增量可粘贴、11 格有 FR/AC、AC 四件、git status」，没有 R8 要求的「下游可开工实证」 | verified | `skills/spec-maker/SKILL.md` 第 5 步完成信号（2026-12-06T21:35 读）；P5 卡 T002 Done |
| PFACT-P6-016 | 包 6 外部审查 `2026-12-06-032` 有 4 路 provider（2 完成、2 failed），9 条 findings；因 findings 缺 P-0xx 原则锚，状态 `incomplete`，不记 pass | verified | `quality/reviews/2026-12-06-032-make-decision-detail.json`；逐条处置见 `review/disposition.md` |

假设 H-P6-001：「单元最低流程件只在 unit-kernel 写一次、四单元只留指针」——若某单元专业判据必须与最低线同址才能执行，则在该单元留一句指针＋机器可读短句，不复制判据正文。推翻条件＝合同测试或真实消费者读不到指针。
假设 H-P6-002：「某节的当前稿 = breakdown 目录内含该节的全部 .md 中编号最大的那个文件」——不按 slug 分组；若同一最大编号有两个文件都含该节，报具名歧义 `AMBIGUOUS_CURRENT_DRAFT`，不猜。推翻条件＝出现一个真实任务，其当前稿不是含该节的最大编号。

### 做成什么样（FR）

- **FR-P6-001**（R13）十步必做与简写：`skills/task-breakdown/SKILL.md` 新增「按规模的必做与简写」表，10 行（第 0–9 条）× 4 档（轻档/小改动、普通、复杂、规划）；每格写「必做」或「简写：<最小产物内容>」。五类质量项——意图四件、存在性最小复现、消失验收四件、覆盖双向差集、方向审——在任何档都不减件、不写「可跳过」；简写只减篇幅与举例。
- **FR-P6-002**（R12）意图一次展示、逐条确认：第 0 条加两句与两个完成信号：一次展示全部需求的四行（需求/来源/原句/意图翻译），再逐条确认；展示记录里全部行齐，每条有确认原答或「未确认」，未确认不进第 1 条。
- **FR-P6-003**（R12，接口 R14）拆包结果一次展示 + 方向审必做：第 9 条改名「停止条件与方向审」，含四段：①一次完整展示「包清单＋覆盖双向差集＋依赖＋每包人话卡」；②方向审由本技能自派独立上下文、读同一版完整拆包包，原件必须绑定本次拆包快照（`ref`＋`sha256`）；③findings 四态处置；④停手项与交卡。未回件、`sha256` 不匹配或未处置不得交人话卡；`#frontmatter-consumption` 第 4 段改为「读第 9 条产出的方向审 ref，缺件即停」。包 4 的整链与异源归属不在本条。
- **FR-P6-004**（R8）单元最低流程件与派发准备：`skills/unit-kernel/SKILL.md` 新增一节「单元最低流程件」，五项：派发前准备、流程、完成信号、双路审、陌生人首步回放；每项给最低线并指向已有正文（派发前准备 → `skills/task-breakdown/SKILL.md#frontmatter-consumption` 四段到达条件；双路审 → 内核「单元四个必做动作」与「三段式判据」；陌生人回放 → 本节新写五问与原件；流程/完成信号 → 各单元步骤与 R9）。「完成信号」项必须引用 spec-maker 第 5 步的四件：规格增量可打开、11 格都有 FR/AC、AC 四件齐、**下游可开工实证**（一个没参与写规格的读者只读增量与意图，能说出首个实现动作、首条验法与一处未定；答不出补规格）。这一句由 T002 写进 `skills/spec-maker/SKILL.md` 第 5 步完成信号，补 R8 的「专项修 spec-maker」；不改 P5 的路线判据与 11 步结构。task-breakdown 的四段到达条件标为唯一「派发准备契约」并指向该节。P6 交付面只有三处：内核五项、task-breakdown 契约、spec-maker 第 5 步完成信号；其余三支的指针是包 7 的接口，不作为 P6 的通过条件。
- **FR-P6-005**（R13，缺陷 E5）发布闭包含 small 正文与完成义务声明：`runtime/distribution/runner-release.mjs` 的 `collectRunnerReleaseFiles` 纳入每个 flow 声明的 `skill`（与 steps 同源、同越界校验），并纳入 `workflows/make-decision/step-consumer-design.md`（安装位执行 small 第 1 步时复制它）；`runtime/distribution/skill-bundle-release.mjs` 的 make-decision public release 纳入 `workflows/make-decision/flows/small/SKILL.md` 与 `workflows/make-decision/step-consumer-design.md`。两处都不靠源码 checkout 补件；真实构建后联合清单必须含两文件，且 runner 安装位与 bundle 安装位都能读到；字节与源一致。
- **FR-P6-006**（R13，缺陷 E1/S1）small 步骤证据落 small 表：`runtime/interface/record-step-evidence.mjs` 的 `definition` 对 `small` 按该 flow 的 `steps.json` 解析，不再只认 `normal`；`ownerRefFor` 接收当前 source，按 source 相对解析 `#步骤`，与 producer 的 `criterionRef` 同值。保留 normal 第 4 步无 claimSource 的既有限制；不回落根表。**planning 不在本包**：没有真实失败原件，不扩大行为变更；若 planning 有同样缺陷，记 owner＝后续 flow 作者，恢复条件＝拿到 planning 的真实失败原件。
- **FR-P6-007**（R13，缺陷 E2）当前拆包稿与同行正文：`breakdownArtifactCheck` 对每一节（意图/覆盖/每包人话卡）分别取「breakdown 目录内含该节的全部 .md 中编号最大的文件」为当前稿，只判当前稿；同节三节仍可来自不同文件；若同一最大编号有两个文件都含该节，报具名歧义 `AMBIGUOUS_CURRENT_DRAFT`，不猜；人话卡包号必须与 `decision-log.md` 包目录的包号双向一致，缺包/多包报具名缺口（本任务当前卡只到包 4、计划 7 包，会报包 5–7 缺卡；这不是旧稿重复的 24 缺口）；`① 根本问题：正文` 的同行正文与下一行正文都读；旧稿字节不改，删旧稿不改变判定。
- **FR-P6-008**（R13，缺陷 E4）七步方法标志可识别：small 第 1 步加真实供件动作——开工把 `workflows/make-decision/step-consumer-design.md` 原字节复制到当前任务材料根 `specs/<task-id>/step-consumer-design.md`（只复制、不改内容），供最终链解析器按材料根读取；发布包按 FR-P6-005 纳入该文件；不为 small 另造 flags 副本。
- **FR-P6-009**（判据 4）索引按实际已设计 Phase 判：三处同判据（`phaseFilesFromIndex`、`executionIndexRows`、`providerMaterialEntries`）改为「行按 Phase 号严格升序、无重复、label 与 authority ref 的 P 号一致、每个索引 ref 真实存在、未入索引的 Phase 文件仍拒绝」；不再要求 `P{position}` 严格连号。`runtime/task/material-workspace.mjs:38`、`runtime/stage/stage-content-contracts.mjs:498-501`、`runtime/review/provider-material-projection.mjs:250` 同批改；`card05-provider-named-phase` 的 `nonconsecutive IDs` 期望从拒绝改为接受。漏一行且其 FR/AC 无索引落点时，由 `run-checks` 既有的 FR/AC coverage 判红，不新增机制。
- **FR-P6-010**（R15）噪音测量与删减：对 6 份技能做行级四类测量（指令/历史留痕/重复指针/元讨论），交测量表与可删清单（`09-noise.md`）；按「一条主路径 + 一处例外」删历史、重复指针、元讨论，矛盾句改写成一句；不新增检查器、不加负例、不新增文件。P6 直接删三份并逐文件验收：task-breakdown、unit-kernel、spec-maker（P5 后）；可删三类删尽、带 owner/恢复条件的行保留，删后 task-breakdown 0、spec-maker ≤1.5%、unit-kernel ≤3%，三份合计 ≤2%；decision-maker/phase-maker/task-maker 的清单交包 7，六份合计 ≤1% 是包 7 的联收条件（owner＝包 7 作者），不作为 P6 的通过条件。
- **FR-P6-011**（R8/R12/R13/R15 收口）交付物与双路审：`spec.md` 包 6 增量、`phases/P6-task-breakdown-unit-quality.md`、十一格收敛卡 `03b-convergence-card.md`、`phases/index.md` 的 P6 行可解析；同源原件（独立上下文）一份 + 异源 `review --action=record` 原件一份（含 `provider_results` 与逐路状态）；陌生人首步回放原答；机械自检；人话卡四件 + 3–5 句白话；单元复盘记录。写集外文件不改。

#### 十一格到 FR/AC 映射（逐格）

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P6-001 至 011 | AC-P6-001 至 011 | 结果句拆成十步、展示、方向审、最低线、四缺陷、索引、噪音、收口 |
| 对应需求 | FR-P6-001 至 011 | AC-P6-001 至 011 | 每条回指 R-008/R-012/R-013/R-015 |
| 现状缺口 | FR-P6-001/002/003/005/006/007/008/009/010 | AC-P6-001/002/003/005/006/007/008/009/010 | 每个缺口一条可 grep/可跑判据 |
| 方案与取舍 | FR-P6-001 至 010 | AC-P6-001 至 010 | 选定方案逐条落 FR |
| 边界 | FR-P6-011 | AC-P6-011 | 写集与不做项由 diff／测试范围判 |
| 数据与状态 | FR-P6-005/006/007/008/009 | AC-P6-005 至 009 | 发布清单、证据绑定、当前稿、flags、索引集合 |
| 验收 | 全部 AC | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-P6-010/011 | AC-P6-010/011 | 回退点写进卡的风险节 |
| 未决 | FR-P6-003/004/011 | AC-P6-003/004/011 | 包 4 接口、P7 指针、provider |
| 白话复述 | FR-P6-001 至 011 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-P6-005/009/010/011 | AC-P6-005/009/010/011 | 测试、索引、删减、交付同批 |

### 打算怎么做（方案与取舍）

#### 方案 A：十步内并方向审 + 规模表 + 内核最低线 + 四缺陷按根因修 + 索引改集合判 + 先量后删（选定）

- **做法**：第 9 条并方向审；新增 10×4 规模表；内核写一次最低流程件；四缺陷各改一处根因并同批加断言；索引三处解析器改成已设计集合；噪音先量再按清单删。
- **代价**：同批改 3 份技能、4 个运行时/工具文件、2 处索引判据与 6 组测试；P5 先实施，P6 要重读共享文件；索引规则改动会翻转一条既有测试基线。
- **收益**：十步有唯一规模口径；方向审不再漏；四缺陷有真实读数；索引不再每包红；P6 三份技能删后逐文件 ≤1%（六份合计交包 7 联收）。

#### 方案 B：把方向审做成第 10 条（被否）

- **做法**：十步扩成十一步，方向审独立成步。
- **为什么不用**：R13 的「十步」是真实分母，扩步会让所有读十步的消费者与验收同批改；R12 要的是「接在拆包之后」，第 9 条已是交卡前最后一道。
- **代价**：多改一轮步数与引用；收益只是形式上的独立。

#### 方案 C：保留历史稿分母，靠「当前稿优先」覆盖（被否）

- **做法**：仍遍历所有稿，但当前稿成形时忽略旧稿 gap。
- **为什么不用**：这会让「任一历史好稿永久遮蔽后来坏稿」——正是 E2 要消灭的错；无法证伪当前稿坏。
- **代价**：旧稿继续成为额外分母，缺口数不稳定。

#### 方案 D：索引只改解析器，不改验证器（被否）

- **做法**：只改 `phaseFilesFromIndex`，让 `run-checks` 不抛错。
- **为什么不用**：`executionIndexRows` 还有同一句连号判据；只改一处，`run-checks` 会在验证器再红一次。
- **代价**：同一判据两份，下一轮复发。

### 实现设计（全局权威）

#### 代码锚点

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `skills/task-breakdown/SKILL.md` | 第 0 条 `:36-80`；第 7–9 条 `:130-153`；前置编排 `:228-243`；停止条件 `:245-254`；四件判据归属 `:39-42` 与 `:51` 矛盾 | 加规模表（10×4）；第 0 条加一次展示与逐条确认；第 9 条并方向审四段；`:39` 改为「派发包两件与六列读该模板；四件判据读本节」；删 `:13`、`:40` | 所有类型任务的执行者与审查者 |
| `skills/unit-kernel/SKILL.md` | 四个必做动作 `:362-395`；三段式 `:384-395`；无「最低流程件/陌生人回放」节 | 新增「单元最低流程件」五项链；不复制四单元专业判据；删迁移/差异对照 60 行（T008） | 四单元、P5/P7 作者 |
| `tools/cli/check-stage-steps.mjs` | `breakdownArtifactCheck` `:1715-1919`；人话卡 `:1881-1911`；同行读取 `:1891-1907` | 每节取含该节的最大编号文件；人话卡包号与 decision-log 包目录双向核；同行与下一行正文都读；旧稿不改 | 拆包步骤判定与 run-checks |
| `runtime/task/material-workspace.mjs` | `phaseFilesFromIndex` `:12-40`；连号 `:38` | 已设计集合：升序/唯一/label-ref 一致/ref 存在/拒绝未索引 | 材料工作区、run-checks、delivery-claims |
| `runtime/stage/stage-content-contracts.mjs` | `executionIndexRows` `:478-501`；连号 `:498-501` | 同 FR-P6-009 的集合判据；`position` 仍作序数 | run-checks |
| `runtime/review/provider-material-projection.mjs` | `providerMaterialEntries` `:250` 的 `id !== P{position+1}` | 同 FR-P6-009 的集合判据（第三处）；`review-packet-identity` 与 `card05` 同批核 | 审查材料投影、`review-packet-identity`、`card05` |
| `runtime/distribution/runner-release.mjs` | `collectRunnerReleaseFiles` `:132-165`；只取 `flow.steps` | 同时取 `flow.skill`，同源同越界校验 | 安装包与联合发布 |
| `runtime/distribution/skill-bundle-release.mjs` | public release `:390-415`；只取 `SKILL.md`/`skill-deps.yaml` | make-decision public release 纳入 small `SKILL.md` 与 `step-consumer-design.md` | 安装包与联合发布 |
| `runtime/interface/record-step-evidence.mjs` | `flowOf` `:148-157`；`definition` `:190-207`；`ownerRefFor` `:127-137`；`:292`、`:322-326`、`:342-343` | `definition` 对 `small` 走 flowStep；`--check` 无 claimSource 时的根表回落保留；`ownerRefFor` 收 source 按相对解析；normal 第 4 步限制保留 | 步骤证据写入与 `--check` |
| `workflows/make-decision/flows/small/SKILL.md` | 第 1 步；无 step-consumer 复制动作 | 加开工复制句（原字节到材料根） | small 主会话 |
| `workflows/make-decision/flows/small/steps.json` | 第 1 步 `observable_result` | 同句进第 1 步可观察结果，producer 可读 | 步骤投影/检查器 |
| `tests/contract/p6-task-breakdown-mandatory.test.mjs` | 新建 | 断 10 行规模表、五类质量项、第 0/9 条四句 | CI |
| `tests/contract/p6-unit-minimum-line.test.mjs` | 新建 | 断五项与指针 | CI |
| `tests/contract/p6-release-closure.test.mjs` | 新建 | 真实构建 + 两文件 + 字节 + 负向 | CI |
| `tests/contract/p6-small-step-evidence.test.mjs` | 新建 | 写入→producer→read→check 一圈 + 破坏对照 | CI |
| `tests/contract/p6-breakdown-current-draft.test.mjs` | 新建 | 旧坏稿+当前好稿/当前坏稿/同行写法 A/B | CI |
| `tests/contract/p6-small-method-flags.test.mjs` | 新建 | 七步 flags + 缺件/冲突/非法形状 | CI |
| `tests/contract/p6-index-designed-set.test.mjs` | 新建 | 接受 P1,P2,P5,P6；拒重复/错配/未索引/降序 | CI |
| `tests/contract/card05-provider-named-phase.test.mjs` | `:45,48` 的 `nonconsecutive IDs` 期望 | 从拒绝改为接受，并断言仍拒重复/错配/未索引 | CI |

#### 接口与失败语义

- **方向审身份**：独立上下文；材料为同一版完整拆包包（需求意图表、包清单、覆盖双向差集、依赖、每包人话卡）；原件绑定本次拆包快照 `ref`＋`sha256`；findings 四态处置（改/不改加理由/交 owner/只复验受影响面）；原件落任务根 `quality/reviews/` 或 `quality/evidence/breakdown/`，按现有约定。前置编排读该 ref，缺件或 sha 不匹配即停。
- **发布闭包**：联合清单按「runner 清单 ∪ bundle 清单」读；两文件必须在联合清单内且 sha256 与源一致，且 runner 安装位能读到 `step-consumer-design.md`。负向用产品级校验：从 runner 包删 `step-consumer-design.md` 后 `validateRunnerRelease` 或安装位 small 第 1 步读取必须非零并报具名缺件；若现有校验不覆盖，测试直接断言安装目录缺文件，并写明这是清单级而非运行级。
- **步骤证据**：small 合法 claim 的 `source` 必须是 `workflows/make-decision/flows/small/steps.json`，`step_slug` 必须在该表；root source + small stage、small source + 错 slug、normal 冒 small 均非零且 facts 不变。
- **当前稿**：每节取「含该节的全部 .md 中编号最大」；三节可跨文件；同一最大编号两文件都含该节报 `AMBIGUOUS_CURRENT_DRAFT`；人话卡包号与 decision-log 包目录双向核，缺包/多包具名报出；不按 slug 分组。
- **索引**：已设计集合 = 索引行；升序、唯一、label/ref 一致、ref 存在；未入索引的 `phases/P*.md` 仍拒绝；不要求从 P1 起连续；漏一行且其 FR/AC 无落点时由 `run-checks` 的 FR/AC coverage 判红。
- **失败语义**：任一步骤缺「必做」、任一次展示缺行、方向审未回件仍交卡、发布包缺件、small 证据回落、当前稿判旧、七步 flags unknown、索引仍按连号、噪音删后锚断——均判对应 AC 未完成；provider 不可用只判该路 `unavailable`，不阻断其它安全工作。

#### 需求到任务追踪

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R-013 | FR-P6-001 | AC-P6-001 | P6 | ORACLE-P6-MANDATORY | 十步必做与简写 |
| R-012 | FR-P6-002 | AC-P6-002 | P6 | ORACLE-P6-INTENT-DISPLAY | 意图一次展示、逐条确认 |
| R-012 | FR-P6-003 | AC-P6-003 | P6 | ORACLE-P6-BREAKDOWN-DISPLAY | 拆包一次展示、方向审必做 |
| R-008 | FR-P6-004 | AC-P6-004 | P6 | ORACLE-P6-MINIMUM-LINE | 单元最低流程件、派发准备 |
| R-013 | FR-P6-005 | AC-P6-005 | P6 | ORACLE-P6-RELEASE | 发布闭包 |
| R-013 | FR-P6-006 | AC-P6-006 | P6 | ORACLE-P6-SMALL-EVIDENCE | small 步骤证据 |
| R-013 | FR-P6-007 | AC-P6-007 | P6 | ORACLE-P6-CURRENT-DRAFT | 当前稿与同行正文 |
| R-013 | FR-P6-008 | AC-P6-008 | P6 | ORACLE-P6-METHOD-FLAGS | 七步方法标志 |
| 判据 4 | FR-P6-009 | AC-P6-009 | P6 | ORACLE-P6-INDEX-SET | 索引按已设计 Phase 判 |
| R-015 | FR-P6-010 | AC-P6-010 | P6 | ORACLE-P6-NOISE | 噪音测量与删减 |
| R-008/R-012/R-013/R-015 | FR-P6-011 | AC-P6-011 | P6 | ORACLE-P6-DELIVERY | 交付物与双路审 |

#### 全局验证策略

1. 合同测试：`npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/p6-unit-minimum-line.test.mjs tests/contract/p6-release-closure.test.mjs tests/contract/p6-small-step-evidence.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/p6-index-designed-set.test.mjs tests/contract/card05-provider-named-phase.test.mjs`
2. 材料检查：`node tools/cli/run-checks.mjs --material-root specs/delivery-quality-closeout-20261206 --stage=make-decision`；期望不再出现 `contiguous P1..Pn`；P1/P2 旧卡内容若有红，按具名缺口记 owner 与恢复条件。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：同源一份 + 异源一份走 `node tools/cli/stage-runtime.mjs review --action=record`；原件落 `quality/reviews/`；异源不可用记 `unavailable`。
5. 陌生人回放：只给 P6 卡与真实输入，要求答出首读文件与符号、首条命令与期望、卡住原句、够不够开工、读了哪些文件。
6. 真实构建：临时目录调用 runner 与 bundle 构建，读联合清单与 sha；不靠源码 checkout。

### 验收标准

<a id="appendix-c-1"></a>

**Appendix C-1（包 6 唯一验收权威）**：每条 AC 四件：通过条件、失败条件、反例、证据。

- **AC-P6-001** 十步必做与简写
- **AC-P6-002** 意图一次展示、逐条确认
- **AC-P6-003** 拆包一次展示、方向审必做
- **AC-P6-004** 单元最低流程件
- **AC-P6-005** 发布闭包
- **AC-P6-006** small 步骤证据
- **AC-P6-007** 当前稿与同行正文
- **AC-P6-008** 七步方法标志
- **AC-P6-009** 索引按已设计 Phase
- **AC-P6-010** 噪音测量与删减
- **AC-P6-011** 交付物与双路审

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P6-001 十步必做与简写 | 规模表 10 行 × 4 档；每格是「必做」或「简写：<最小产物>」，且简写格按该步的字段断言（第 0 条四行、第 1 条八格、第 2 条三态、第 6 条四件、第 8 条双向差集、第 9 条四段）；五类质量项在任何档都不减件；表内单元格不含「可跳过」，正文允许出现禁止句；全表填同一句「简写：一句」必须红；`p6-task-breakdown-mandatory` 绿 | 某步某档写「不做/可跳过/按需」；简写格只有「简写」二字；质量项在某档消失；表少于 10 行；全表同一句仍绿 | 把第 2 条轻档写成「可跳过」→ 测试红；全表填「简写：一句」→ 字段断言红 | `grep` 输出；表行数；字段断言；测试输出 |
| AC-P6-002 意图一次展示、逐条确认 | 第 0 条含「一次展示全部需求四行」与「逐条确认」两句；完成信号要求展示记录全部行齐 + 每条确认原答或「未确认」；`p6-task-breakdown-mandatory` 断两句 | 只写「逐条展示」；确认只有一句总答复的合法分支；未确认仍进第 1 条 | 删「一次完整展示」→ 测试红 | `grep`；测试输出；本任务 `01-intent-gate.md` 四条一次核样张 |
| AC-P6-003 拆包一次展示、方向审必做 | 第 9 条四段齐；方向审自派独立上下文、读同一版完整拆包包，原件有 `ref`＋`sha256`；未回件/sha 不匹配/未处置不得交卡；前置编排第 4 段改指「读该 ref」；`p6-task-breakdown-mandatory` 断四段与两字段 | 方向审仍在供件段；第 9 条无完整展示；findings 未处置仍交卡；原件无 ref/sha | 删「四态处置」→ 测试红；方向审留在 `:238` → 测试红；原件 sha 改了但未拒 → 测试红 | `grep`；测试；合成一次展示样张（008 的人话卡 + 020 的包清单，注明合成）；旧方向审 `014/019` 只作反例说明 |
| AC-P6-004 单元最低流程件 | 内核新节五项齐且各指已有正文；task-breakdown 四段到达条件标为唯一派发准备契约；spec-maker 第 5 步完成信号含「下游可开工实证」；P6 交付面仅这三处；`p6-unit-minimum-line` 绿 | 五项缺一；内核复制专业判据；派发准备出现第二份；spec-maker 第 5 步仍只到文件能打开；把包 7 的三支指针当本包通过条件 | 删「陌生人首步回放」项 → 测试红；删「下游可开工实证」→ 测试红 | 内核新节；spec-maker 第 5 步；`grep` 指针；测试 |
| AC-P6-005 发布闭包 | 真实构建联合清单含 `flows/small/SKILL.md` 与 `step-consumer-design.md`，sha 与源一致；runner 安装位能读到 `step-consumer-design.md`；从 runner 包删该文件后 `validateRunnerRelease` 或安装位 small 第 1 步读取非零且报具名缺件；`p6-release-closure` 绿 | 只在源码 checkout 可读；联合包缺一；runner 安装位读不到；无负向断言 | 只改 bundle 不改 runner → runner 位仍缺 → 测试红；负向只删 bundle 文件 → 不覆盖 runner → 测试红 | 构建命令与清单；sha256；负向命令与错误码；测试 |
| AC-P6-006 small 步骤证据 | small 真实选择下 definition 解析到 small `steps.json`；claim source/slug 与 producer 一致；写入→producer→read→checker 一圈通过；三类破坏对照非零且 facts 不变；planning 行为未被改动；`p6-small-step-evidence` 绿 | writer 仍拒绝 small claim 或 `--check` 仍回落根表；`ownerRefFor` 仍用根 `#步骤`；破坏对照被接受；顺手改坏 planning | 只改 definition 不改 ownerRefFor → 一圈仍不同 → 测试红；把 planning 一起改而没测 → 判超范围 | 命令回执；测试；facts 前后；planning 未改的 diff |
| AC-P6-007 当前稿与同行正文 | 每节取「含该节的 .md 中最大编号」为当前稿；旧坏稿 001–003 + 当前好稿 004 → 旧稿重复的 24 缺口归零；当前坏稿具名失败；同号两文件报 `AMBIGUOUS_CURRENT_DRAFT`；人话卡包号与 decision-log 包目录双向核，缺包/多包具名报出（本任务当前 4 卡 vs 7 包会报包 5–7 缺卡，不并入 24）；同行与分行都读；删旧稿不改判定；`p6-breakdown-current-draft` 绿 | 仍遍历全稿累积；同行正文仍丢；当前坏稿被旧好稿遮蔽；删旧稿才绿；同号冲突静默选一个；缺包不报 | 只留 001–004 → 仍 24 gap → 测试红；004 用同行写法 → 空壳 → 测试红；004-a/004-b 都含卡 → 必须报歧义；7 包只有 4 卡 → 必须报 3 个缺包 | A/B 命令输出；测试；包号双向核输出 |
| AC-P6-008 七步方法标志 | 材料根有 `step-consumer-design.md` 且 sha 与根一致；producer 七步 `method_flags_unknown=false`；缺文件/重复冲突/非法形状仍 unavailable；`p6-small-method-flags` 绿 | 仍 unknown；只有文档没有 producer 可读原件；另造 flags 副本 | 删供件动作 → 七步 unknown → 测试红 | producer 原始输出；sha；测试 |
| AC-P6-009 索引按已设计 Phase | 三处同判据（`phaseFilesFromIndex`、`executionIndexRows`、`providerMaterialEntries`）；接受 P1,P2,P5,P6；拒重复/错配/未入索引/降序；`run-checks` 不再报 contiguous；漏一行且 FR/AC 无落点时 FR/AC coverage 红；`card05` 的 nonconsecutive 改为接受；`p6-index-designed-set` 绿 | 仍要求连号；只改一处或两处；漏写卡文件不再被拒；FR/AC 无落点仍绿 | 保留 `phase === P{position}` → P6 行报错 → 测试红；漏 P6 行且 FR-P6 无落点 → coverage 红 | 三处单测；`run-checks` 原输出；测试 |
| AC-P6-010 噪音测量与删减 | `09-noise.md` 有 6 文件四类比例与可删清单；P6 三份的可删三类（历史/重复指针/元讨论）删尽，带 owner/恢复条件的记录行保留；删后 task-breakdown 0、spec-maker ≤1.5%、unit-kernel ≤3%，三份合计 ≤2%；被删历史块 `grep` = 0；未新增检查器/负例/文件；`markdownlint` 0；被删节规则在第 N 步仍 `grep` 到；六份合计 ≤1% 记为包 7 联收条件 | 只有比例没有清单；删后锚断；新增检查器；删掉真实判据或 owner 行；用包 7 的三份未删文件把本包判红或判绿 | 删 decision-maker「角色」强制定位句 → 第 N 步 grep 不到 → 判失败；用六份总比例当本包通过条件 → 判超范围 | 测量表；逐文件删前后 `wc`；`grep`；`markdownlint`；`check-skill-consistency` |
| AC-P6-011 交付物与双路审 | spec 包 6 增量、P6 卡、十一格收敛卡、index P6 行可解析；同源原件（独立上下文）+ 异源 `review --action=record` 原件含 `provider_results` 与逐路状态；每条 finding 有四态处置；陌生人原答；机械自检；人话卡四件 + 3–5 句白话；单元复盘；`git diff --name-only` 只含本卡写集 | 任一件缺；异源 unavailable 却记 pass；同源冒异源；findings 未处置；卡面无四件；复盘缺 | 只写「审查通过」不给原件 → 判失败 | 文件路径；review JSON；disposition；原答；selfcheck；reflection |

### 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p6-task-breakdown-mandatory.test.mjs` | AC-001、002、003 | 新建，读 task-breakdown 的规模表、第 0 条两句、第 9 条四段 |
| `p6-unit-minimum-line.test.mjs` | AC-004 | 新建，读内核五项、task-breakdown 四段、spec-maker 第 5 步；三支接口只作存在性说明 |
| `p6-release-closure.test.mjs` | AC-005 | 新建，真实构建 + 联合清单 + sha + 负向 |
| `p6-small-step-evidence.test.mjs` | AC-006 | 新建，真实写入—producer—read—check + 破坏对照 |
| `p6-breakdown-current-draft.test.mjs` | AC-007 | 新建，旧稿/当前稿/同行正文 A/B |
| `p6-small-method-flags.test.mjs` | AC-008 | 新建，七步 flags + 缺件/冲突/非法形状 |
| `p6-index-designed-set.test.mjs` | AC-009 | 新建，已设计集合解析与拒绝面 |
| `card05-provider-named-phase.test.mjs` | AC-009 | 改 `:45,48` 的 nonconsecutive 期望 |
| `run-checks` / `markdownlint` | AC-009、010、011 | 材料与文本 |

### 风险与未决

- **风险 1**：索引放宽后，漏写一张已存在的卡不再被连号抓住。恢复＝保留「未入索引的 Phase 文件拒绝」并加 `p6-index-designed-set` 的 unindexed 断言；回退点＝三处解析器各自独立提交。
- **风险 1b**：P6 三份删后达标但六份合计仍高于 1%。恢复＝交包 7 的联收条件与 owner；不在 P6 越界删另三份。
- **风险 2**：发布闭包改动重复登记或漏登记。恢复＝先跑真实构建读联合清单；只补缺口，不重复登记；回退＝两 collector 各自提交。
- **风险 3**：删除噪音删掉真实判据。恢复＝每条删前在第 N 步 grep 到同一规则；grep 不到改写为一句指针；回退＝按 git diff 恢复被删段落。
- **风险 4**：P1/P2 旧卡内容在索引修好后暴露新红。恢复＝按具名缺口记 owner（P1/P2 作者）与恢复条件，不改旧卡求绿。
- **未决 1**：R8 的包归属两处相反（需求表包 4、包目录包 6）；owner＝decision-log 写主；本包按包目录执行。
- **未决 2**：包 4 的小改动整链与 R14 的异源归属未到；owner＝包 4 作者；本包只留 task-breakdown 侧必做位与接口。
- **未决 3**：decision-maker/phase-maker/task-maker 的噪音删减归包 7；owner＝包 7 作者；本包只交清单。
- **未决 4**：外部 provider 可用性未知；owner＝本单元审查执行者；不可用记 `unavailable`，不记通过。本次 4 路中 2 路 `PROVIDER_HEALTH_FAILED`，按逐路状态记 incomplete。
- **未决 5**：R8 的「spec-maker 第 5 步内容加可开工验证」在 P5 已交付正文里缺「可开工」半句；本包 T002 补，owner＝T002 实施者；恢复条件＝第 5 步完成信号含下游可开工实证并有原答。
- **未决 6**：planning flow 是否有 E1 同缺陷未证；owner＝后续 flow 作者；本包不改 planning。

### Appendix C-2 — 编号对照

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P6-001 | R-013 | 十步必做与简写 |
| FR-P6-002 | R-012 | 意图一次展示、逐条确认 |
| FR-P6-003 | R-012 | 拆包一次展示、方向审必做 |
| FR-P6-004 | R-008 | 单元最低流程件、派发准备 |
| FR-P6-005 | R-013 | 发布闭包 |
| FR-P6-006 | R-013 | small 步骤证据 |
| FR-P6-007 | R-013 | 当前稿与同行正文 |
| FR-P6-008 | R-013 | 七步方法标志 |
| FR-P6-009 | 判据 4 | 索引按已设计 Phase 判 |
| FR-P6-010 | R-015 | 噪音测量与删减 |
| FR-P6-011 | R-008/R-012/R-013/R-015 | 交付物与双路审 |

## Appendix D — 包 1 增量：四类事实与可接续交接（R1、R2）

# 包 1 规格增量草案（待并入 spec.md）

- 实例：`spec-maker-p1`
- 时点：2026-12-06T21:55+08:00
- 基线：`af4dd9079eec744761012f10ece7e041bfd09e7b`
- 状态：**草案，未写入 `spec.md`**。`spec.md` 当前由包 6 实例持笔；本件交主会话，按「包 5 → 包 6 → 包 1」串行并入，并入时作为 `Appendix D`（锚点 `appendix-d`）；包 5、包 6 判据不改。
- 覆盖：R-001、R-002（包 1）；不覆盖包 2 的授权、包 3 的真实试点、包 4 的派发、包 5 的 spec-maker、包 6 的 task-breakdown、包 7 的其它三单元。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：最终报告固定四类事实行——产品行为、代码质量、实际物理交付、实际运行启用；每行写做到哪一步与当时原件，缺的写「未取得」，安装成功不能替业务或启用作证。
- **用户结果二**：交付说明固定回答两个问题——以后改哪里（Change Path）、坏了怎么退（Recovery）；默认稿与显式稿缺任一即拒。
- **用户结果三**：交接只引用 `final-report` 与原件，不再另写结论；冻结对象按对象读回，工作树字节变化不判该冻结对象陈旧，但不得拿工作树当前字节顶替；只写路径且记录了 sha256 而当前字节不符才判陈旧，无对象 id/sha 判 `incomplete`。
- **用户结果四**：只拿交接的读者能说出做到哪、还差什么、下一步等谁，并打开一个指针；真实陌生人续做本任务不真做，记未验证，不写成通过。

怎么算通过：AC-P1-001 至 005 四件齐（通过、失败、反例、证据）；每条有可跑的合同测试或具名独立读者协议；`run-checks` 的结构红按具名缺口记 owner，不冒充全绿。

## 为什么做，依据是什么？

### R1 原话与意图

- **原话**（`decision-log.md:99`）：「产品行为、代码质量、实际交付和运行启用分别交代。」意图：每项绑定当时原件，缺哪项只限制哪项。
- **根本问题**：交付时把行为有效、代码可靠、已经交付、已经启用揉成一个完成结论，会掩盖安装后没跑业务、交付后未启用等缺口。
- **真被解决**：用户和接续者能从最终报告分别打开四类事实的原件，知道实际对象、版本、范围和未覆盖条件；安装成功不能替业务或启用作证。
- **理解错的样子**：只把报告改成四个标题；或为了凑交付，未经批准去发布、合并或操作真实宿主。

### R2 原话与意图

- **原话**（`decision-log.md:105`）：「新人从原件继续，关闭工作树后仍能核内容身份。」意图：接续者不翻旧聊天即可行动，同名异内容必须失败。
- **根本问题**：交接只写摘要或可变工作树路径，下一位仍要翻旧会话；工作树关闭或同名文件变化后，证据身份也无法核对。
- **真被解决**：未参与者只拿交接就能说出下一步、以后改哪里、坏了怎么退，并运行首个获准动作；旧提交或外置原件能读回同一字节，用最新文件顶替会被拒绝。
- **理解错的样子**：只增加交接字段、再写一份总结，或给所有任务强制生成交接。

### 当前坏在哪

| 缺口 | 现场字节（读于 2026-12-06T21:35，基线 `af4dd907`） | 后果 |
| --- | --- | --- |
| final-report 无四行 | `workflows/build-code/SKILL.md:321` 只要求「含人读六项结论」；`skills/stage-close/SKILL.md:12` 的关闭 reader 只逐项读任务/材料/HEAD、AC 档位与未完成项；`grep -n '产品行为\|代码质量\|实际物理交付\|实际运行启用'` 在两文件无固定四行 | 安装成功、PR 合并与业务未跑可以揉进一句「已完成」 |
| PR 无两问 | `skills/stage-close/SKILL.md:67-90` 只有 Summary／Evidence／Merge Danger 与 Before／After；`core/task-close.mjs:449` 的默认稿不生成 Change Path／Recovery，`:483` 的校验不要求 | 下一位不知道以后改哪里、坏了怎么退 |
| 交接可另写结论 | `skills/stage-handoff/SKILL.md:53` 要求 13 区块，但没有「交付事实只引 final-report」；`grep -n 'final-report' skills/stage-handoff/SKILL.md` 命中 `:120` 与 `:204` 的默认消费句 | 交接复制一份结论，第二处正文与 final-report 漂移 |
| 两处相反 | `stage-handoff:96` 要求引用带对象 id 时 `git cat-file -e` 后 `git show`，不拿工作树当前字节顶替；`:196` 却写「路径仍可读而内容变化不判陈旧，不用内容 hash、revision、Git 提交号或 phases_head 判断」 | 同一文件两种判据，读者只能现场裁决；同路径换字节仍被当旧原件 |
| 无真实续做证据 | 本任务无真实接续者与隔离宿主；brief 明确不真做 | 只能验到三句可读、指针可开、同字节拒绝；真实续做记 `unverified` |

## 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P1-001 | final-report 当前只有六项结论，没有固定四行 | verified | `build-code:321`；两文件 `grep` 四标题 0 命中（2026-12-06T21:35） |
| PFACT-P1-002 | `delivery-claims.mjs` 有同名 `FOUR_FACTS`，四类是 `checked/missing/not_done/next`，不是产品／代码／交付／启用 | verified | `runtime/task/delivery-claims.mjs:816-817` |
| PFACT-P1-003 | PR 默认稿与校验当前没有 Change Path／Recovery | verified | `core/task-close.mjs:449-495`；`stage-close:67-90` |
| PFACT-P1-004 | `stage-handoff:196` 与 `:96` 对「内容变化是否判陈旧」相反 | verified | 两处原文；`02-intake.md` |
| PFACT-P1-005 | 既有 `createGitBlobReader` 能在同路径换 blob 时报 `BLOB_MISMATCH` | verified | `tools/cli/check-decision-log-chain.mjs:1505-1526`；ORACLE-P2-BLOB-BINDING `decision-evidence-consumption.test.mjs:931-991` |
| PFACT-P1-006 | `stage-handoff` 步骤 4 已要求冻结原件写 `commit:path`、对象 id 与相对行位；步骤 7 已要求读冻结对象 | verified | `:53`、`:96` |
| PFACT-P1-007 | 报告唯一位置是 `quality/evidence/build-code/final-report.md`，不是 `close/final-report.md` | verified | `stage-close:12`；`p5-report-reconciliation.test.mjs:59` |
| PFACT-P1-008 | `.md` 报告允许「Markdown 内唯一机验 JSON 数据段」 | verified | `build-code:321`；`stage-runtime.mjs:2013-2021` |
| PFACT-P1-009 | 本任务 `decision-log.md` 为 357 行、19 条需求、7 包；包 1 表在第 91–109 行 | verified | `shasum` 与 `grep`，见 `01-intent-gate.md` |
| PFACT-P1-010 | `spec.md` 当前 535 行，只有包 5、包 6 增量，没有 P1 增量；本件按草案交主会话并入 | verified | `grep -c 'FR-P1-\|AC-P1-'` = 0 |
| PFACT-P1-011 | `phases/index.md` 当前 22 行、5 行（P1/P2/P5/P6/P7）；`phaseFilesFromIndex` 要求 P1..Pn 连号，故当前 `run-checks` 报非连号 | verified | `material-workspace.mjs:38`；`run-checks` 输出见 `07-selfcheck.txt` |
| PFACT-P1-012 | 旧 P1 卡（238 行）是 18:40 停止的方向草稿，卡头自写「未完成；输入未完成，不作为设计依据」 | verified | `phases/P1-facts-and-handoff.md:1-3` |

假设 H-P1-001：「四类事实用 final-report 内一张固定表承载，正文人读、机验从同一段文本解析」——若真实报告同时要纯 JSON 与 Markdown 双格式，则只在 Markdown 正文放表、JSON 报告放同义 `four_facts` 四对象；两种形状不混用。推翻条件＝实施时真实报告只有 JSON 正文、无法插入表格。

## 做成什么样（FR）

- **FR-P1-001**（R-001）四类事实固定四行：`workflows/build-code/SKILL.md:321` 的 final-report 段固定「四类事实」表（JSON 报告用 `delivery_facts`，不用既有 `four_facts` 名）：表头逐字为 `事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）`，四行标签逐字为 `产品行为`、`代码质量`、`实际物理交付`、`实际运行启用`。每行「做到哪一步」写实际阶段或步骤；「当时原件」写路径＋sha256，或 `commit:path#blob`；该项未发生或原件不可得时写 `未取得`，并在末列写 owner 与恢复条件。安装成功只进「实际物理交付」，不替「产品行为」或「实际运行启用」作证。`skills/stage-close/SKILL.md:12` 的关闭 reader 逐行核同表；缺行或某行只有结论没有原件时，报 `FINAL_REPORT_FACTS_INCOMPLETE` 并交报告作者补，不以安装成功或上游通过顶替。纯 JSON 报告用同义 `delivery_facts` 四个对象，id 固定为上表四标签；不与 `delivery-claims.mjs` 的 `four_facts`（checked/missing/not_done/next）互转。报告身份按 caller 声明的 `final_report_ref` 读取（`.md` 或 `.json`），不由目录推断。
- **FR-P1-002**（R-001）交付说明固定两问：final-report 固定两行 `Change Path:` 与 `Recovery:`（两问的唯一正文）；`skills/stage-close/SKILL.md:67-90` 的 PR 正文合同在 `## Summary` 内复用同一对答案：`Change Path: <以后改这里：改动入口与命令>`、`Recovery: <坏了怎么退：回退动作与验证>`。两行非空，缺任一或只有占位词报 `PR_DESCRIPTION_INCOMPLETE`，Default 与 Explicit 同合同；PR 不另造第二份答案。`core/task-close.mjs:449` 的 `buildDefaultPrDescription` 从 final-report 的两行读取并写入 Summary；取不到时以具名 `PR_DESCRIPTION_INCOMPLETE: no change-path source` 失败，不写模板。新增 `validatePrTwoQuestions(body)` 只在 close plan 生成时（`preparePr`）调用，`validatePrDescription` 保持原三段断言，不在执行期对旧 plan 重跑新断言。
- **FR-P1-003**（R-002）交接只引用 final-report 与原件：`skills/stage-handoff/SKILL.md:53`（步骤 4）增加两句：①本 stage 已有 final-report 时，交接的交付事实只引用 `quality/evidence/build-code/final-report.md` 的四类事实行与各原件指针，不另写结论、摘要判词或第二份四行；final-report 是四类事实的唯一正文。②交接必须给出「以后改哪里／坏了怎么退」的落点：指向 final-report 的 `Change Path:`／`Recovery:` 两行（这两行在交接发布前已存在，是两问的唯一正文）；两问不复制全文。PR 交付说明从同一对答案取，不另造第二份。尚未产生 final-report 的 stage 写 `无 final-report；本阶段交付事实见 <原件>` 并给原件，不自造结论。信息来源节只留一句指针，不复制判据正文。
- **FR-P1-004**（R-002）冻结对象按内容核身份：`skills/stage-handoff/SKILL.md:196` 是「本次记录检查」段，只判引用路径是否存在/可读；内容身份按步骤 7（`:96`）与下列三态判，不整段替换记录检查：①交接写了 `commit:path#blob` 或外置原件 sha256 时，按该对象读回并核字节；工作树当前字节与冻结对象不同不判该冻结对象陈旧，但不得拿工作树当前字节充当该冻结对象。②只写路径且记录了 sha256 时，当前字节与该 sha256 不同判陈旧。③只写路径且没有对象 id 或 sha256 时，内容身份判 `incomplete`，记录检查仍按「路径可读即通过」。原文「不用内容 hash、revision、Git 提交号或 phases_head 判断」改为「只对交接记录过的 sha256 或 `commit:path#blob` 比较；不得用工作树当前字节、裸提交号或 `phases_head` 代替」。对象不存在、不可读或字节不符都称陈旧。步骤 7 的 `git cat-file -e` ＋ `git show` 读法保留，不新增读器、账本或哈希表。
- **FR-P1-005**（R-002）三句可读、指针可开：`skills/stage-handoff/SKILL.md:96-104` 的接手者读回保留三句要求（做到哪、还差什么、下一步等谁），并明确每句指到交接正文具体段；三句必须覆盖「以后改哪里、坏了怎么退」（可引 PR 交付说明或 final-report 的对应行，不要求交接复制两问全文）；至少打开一个两问或原件指针读到同一字节；只拿交接、不翻旧会话即可作答。真实首个获准动作不在本 FR 内：本任务不真做，验收只到三句与一个指针，真实续做记 `unverified`，owner＝包 3 真实流程试点。

### 十一格到 FR/AC 映射（逐格）

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P1-001 至 005 | AC-P1-001 至 005 | 结果句拆成四行、两问、只引用、冻结身份、三句五条 |
| 对应需求 | FR-P1-001 至 005 | AC-P1-001 至 005 | 每条回指 R-001／R-002 |
| 现状缺口 | FR-P1-001 至 004 | AC-P1-001 至 004 | 每个缺口一条可 grep／可跑判据；无真实续做落 AC-005 的 unverified |
| 方案与取舍 | FR-P1-001 至 004 | AC-P1-001 至 004 | 选定方案逐条落 FR |
| 边界 | FR-P1-003、FR-P1-004、FR-P1-005 | AC-P1-003、AC-P1-004、AC-P1-005 | 写集与不做项由样例测试、读器测试与 `git diff --name-only` 判 |
| 数据与状态 | FR-P1-001、002、004 | AC-P1-001、002、004 | 四行状态、两问非空、冻结／陈旧三态 |
| 验收 | 全部 AC | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-P1-001 至 005 | AC-P1-001 至 005 | 回退点写进卡的风险节 |
| 未决 | FR-P1-005 | AC-P1-005 | 真实续做、真实宿主、spec 并入、provider |
| 白话复述 | FR-P1-001 至 005 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-P1-002、003、004 | AC-P1-002、003、004 | 测试、合同、引用句同批 |

## 打算怎么做（方案与取舍）

### 方案 A：复用现有入口，只加固定字段与一句统一口径（选定）

- final-report 加固定四行表；PR 说明在 Summary 内加两问；stage-handoff 加一句引用规则、重写一句矛盾口径；复用 `createGitBlobReader` 与 ORACLE-P2-BLOB-BINDING。
- 代价：改 4 份正文、1 个运行时模块、1 个测试文件、新增 2 个合同测试；收益是四类事实与交接身份各只有一处正文。

### 方案 B：新建第二份报告或 `four_facts` envelope（被否）

- 做法：在 `delivery-claims` 另建四类对象，或把四行做成独立报告。
- 为什么不用：`FOUR_FACTS` 已是另一组 `checked/missing/not_done/next`，再建一套会形成第二权威；用户要的是同一份 final-report 分开说四件事。
- 代价：两处正文漂移，收口时还要对账。

### 方案 C：给交接强制生成摘要结论（被否）

- 做法：交接正文把四类事实再写一遍，作为读者摘要。
- 为什么不用：与本包「只引用、不另写结论」相反；摘要一旦与 final-report 不同，读者无法判哪份新。
- 代价：每份交接多一段重复正文，且工作树字节仍可能被拿来顶替。

### 方案 D：为两问新增 PR 第四段（被否）

- 做法：在 `## Merge Danger` 之后新增 `## Delivery` 段放两问。
- 为什么不用：`validatePrDescription` 的标题序列是既有合同，新增一段会翻转既有测试与所有在途 PR 模板；两问放 Summary 已能在首屏看到并机器校验。
- 代价：改标题序列、改测试、改默认稿三处，收益只是形式独立。

## 实现设计（全局权威）

### 代码锚点

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `workflows/build-code/SKILL.md` | `:321` final-report 段 | 固定四类事实表头、四行标签、每行字段与 `未取得` 规则；JSON 报告同义 `delivery_facts`；另固定 `Change Path:`／`Recovery:` 两行 | final-report 写者、关闭 reader、独立验收者 |
| `skills/stage-close/SKILL.md` | `:12` 关闭 reader 核项；`:67-90` PR 正文合同 | `:12` 加逐行核四类事实与 `FINAL_REPORT_FACTS_INCOMPLETE`；`:67-90` 在 Summary 内加 Change Path／Recovery 与占位词拒绝 | 关闭 reader、PR 写者 |
| `core/task-close.mjs` | `buildDefaultPrDescription:449`；`validatePrDescription:483`；`prepareDeliveryClosePlan:596` | 默认稿从 final-report 两行生成；新增 `validatePrTwoQuestions` 只在 prepare 调用；`checkFinalReportFacts(ref)` 按 caller 声明的 `delivery.final_report_ref`（`.md`/`.json`）读取，不做目录推断；缺行、声明 ref 读不到、build-code task 未声明 ref → `FINAL_REPORT_FACTS_INCOMPLETE`；非 build-code 未声明 → `final_report: not_applicable` | close plan、PR 创建 |
| `skills/stage-handoff/SKILL.md` | 步骤 4 `:53`；步骤 7 `:96`；回读结果 `:196` | `:53` 加「交付事实只引 final-report 与原件」；`:196` 重写为按内容核身份、同路径不同字节判陈旧；`:96` 保留 | 交接发布者与读者 |
| `tests/contract/p1-final-report-facts.test.mjs` | 新建 | 读 `build-code` 与 `stage-close` 四行；正例四行齐，反例缺一行／只有标题／`未取得` 无 owner 时 `checkFinalReportFacts` 报错 | CI |
| `tests/contract/stage-close-pr-contract.test.mjs` | ORACLE-CLOSE-PR | 加默认稿与显式稿的 Change Path／Recovery；分别删一行或写占位词 → `PR_DESCRIPTION_INCOMPLETE` | CI |
| `tests/contract/p1-handoff-reference.test.mjs` | 新建 | 读 `stage-handoff:53` 的引用句与 `:196` 的统一口径；断言旧句「路径仍可读而内容变化不判陈旧」0 命中、新句在场 | CI |
| `tests/contract/decision-evidence-consumption.test.mjs` | ORACLE-P2-BLOB-BINDING `:931` | 不改断言；作为本包的冻结对象回归门 | CI |

### 接口与失败语义

- **四类事实**：表头与四个标签逐字固定；数据行恰四条、顺序固定；每行四列非空；`当时原件` 是路径＋sha256 或 `commit:path#blob`，或 `未取得`；写 `未取得` 时末列必须给 **具名 owner** 与恢复条件，owner/恢复条件用同一占位词表（trim、去尾标点后整行等于 `无`、`N/A`、`unknown`、`TBD`、`TODO`、`待补`、`待填`、`{…}`、`<…待…>` 才算占位），不得只写「无」。缺行、重复、标签不符、空列、`未取得` 无具名 owner → `FINAL_REPORT_FACTS_INCOMPLETE`。安装成功只进「实际物理交付」；任何行不得写「已完成」总括。
- **两问**：final-report 固定 `Change Path:` 与 `Recovery:` 两行；PR Summary 复用同一对答案，各出现一次且非空；占位词用与四类事实同一 matcher（trim、去尾标点后整行相等才算）；缺任一或重复 → `PR_DESCRIPTION_INCOMPLETE`；Default 与 Explicit 走同一校验；`validatePrTwoQuestions` 只在 prepare 调用，旧 plan 执行期不重跑。
- **交接引用**：已有 final-report 时，交接的「关键事实与数据状态」四类只放 final-report 四行与原件指针，不复制结论；无 final-report 的 stage 写 `无 final-report；本阶段交付事实见 <原件>`；违反按交接不合格记 owner。
- **冻结身份**：`commit:path#blob` 或外置 sha256 按对象读回；对象不存在、不可读、`actual !== blob` 或当前路径字节与记录 sha256 不同，均判陈旧；工作树当前字节不是判据。读器已有的 `BLOB_MISMATCH` 原样使用，不新增码。
- **失败语义**：四行缺一、两问可空、交接另写结论、同路径换字节被接受、真实续做写成已验——各判对应 AC 未完成；provider 不可用只判该路 `unavailable`，不阻断其它安全工作。

### 需求到任务追踪

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R-001 | FR-P1-001 | AC-P1-001 | P1 | ORACLE-P1-FINAL-REPORT | 四类事实四行与未取得 |
| R-001 | FR-P1-002 | AC-P1-002 | P1 | ORACLE-P1-PR-TWO-QUESTIONS | 交付说明两问 |
| R-002 | FR-P1-003 | AC-P1-003 | P1 | ORACLE-P1-HANDOFF-REFERENCE | 交接只引用 final-report 与原件 |
| R-002 | FR-P1-004 | AC-P1-004 | P1 | ORACLE-P1-FROZEN-BINDING | 冻结对象按内容核身份 |
| R-002 | FR-P1-005 | AC-P1-005 | P1 | ORACLE-P1-HANDOFF-THREE | 三句可读、指针可开；真实续做未验证 |

### 全局验证策略

1. 合同测试分两条跑，不用 `-t` 过滤掉新用例：`npx --no-install vitest run tests/contract/p1-final-report-facts.test.mjs tests/contract/stage-close-pr-contract.test.mjs tests/contract/p1-handoff-reference.test.mjs`；再跑既有回归 `npx --no-install vitest run tests/contract/decision-evidence-consumption.test.mjs -t "ORACLE-P2-BLOB-BINDING"`。
2. 材料检查：`node tools/cli/run-checks.mjs --material-root <任务材料根绝对路径> --stage=make-decision`；当前因 `phases/index.md` 非连号与 P1/P2 旧卡报红，按具名缺口记 owner（包 6／索引解析器），不冒充全绿。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：第 11 步同源一份＋异源一份走 `node tools/cli/stage-runtime.mjs review --action=record`；原件落 `quality/reviews/`；异源不可用记 `unavailable`。
5. 陌生人回放：只给本卡与真实输入，要求答出首读文件与符号、首条命令与期望、卡住原句、够不够开工、读了哪些文件。
6. 真实陌生人续做：本任务不真做；只在受控交接样例上验三句与一个指针，真实续做记 `unverified`。

## 验收标准

<a id="appendix-p1-1"></a>

**Appendix P1-1（包 1 唯一验收权威）**：每条 AC 四件：通过条件、失败条件、反例、证据。

- **AC-P1-001** 四类事实四行与 `未取得`
- **AC-P1-002** 交付说明两问
- **AC-P1-003** 交接只引用 final-report 与原件
- **AC-P1-004** 冻结对象按内容核身份、同路径换字节拒绝
- **AC-P1-005** 三句可读、指针可开、真实续做未验证

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P1-001 四类事实四行 | `build-code:321` 与 `stage-close:12` 都含固定四标签与四列表头；每行要求做到哪一步、当时原件、未覆盖条件；缺的写 `未取得` 并给 owner；`checkFinalReportFacts` 对四行齐的样例返回 ok，缺一行／只有标题／`未取得` 无 owner 报 `FINAL_REPORT_FACTS_INCOMPLETE`；`p1-final-report-facts` 绿；独立读者在受控完整样例上能逐行打开原件、在缺行样例上判 `未取得` | 只有标题没有字段；四行写成同一句「已完成」；安装成功替业务或启用；任一文件缺一行；测试红 | 删「实际运行启用」行 → 测试四标签断言红；把一行的 `未取得` 改成「待确认」→ `checkFinalReportFacts` 不认 | 测试输出；两文件 `grep -n` 四标签；独立读者原答（受控样例） |
| AC-P1-002 交付说明两问 | `stage-close:67-90` 与 `task-close.mjs:449/483` 都含 `Change Path:`／`Recovery:`；默认稿生成两行、显式稿同合同；缺一行、空值或占位词 → `PR_DESCRIPTION_INCOMPLETE`；`stage-close-pr-contract` 的正例与反例绿／红符合 | 两问可空；只在显式稿要求；占位词算答案；默认稿不生成；测试红 | 删 `Recovery:` → 同一 `prepareDeliveryClosePlan` 非零；默认稿只写 `Change Path:` → 非零 | 测试输出；`grep` 两行；默认稿实际字节 |
| AC-P1-003 交接只引用 | `stage-handoff:53` 含「交付事实只引 final-report 与原件，不另写结论」与「两问落点」两句；无 final-report 的 stage 写 `无 final-report；本阶段交付事实见 <原件>`；`p1-handoff-reference` 的受控好样例只含 final-report 指针与原件、坏样例贴第二份四行时必须分别通过／拒绝；独立读者在好样例上找不到第二份结论 | 交接另写四行或摘要判词；复制 final-report 正文；无 final-report 时自造结论；坏样例仍通过；测试红 | 在好样例里贴一份四行摘要 → 样例测试必须判坏，若仍绿则红 | `grep` 原文；样例与测试输出 |
| AC-P1-004 冻结身份 | `stage-handoff:196` 不再写「路径仍可读而内容变化不判陈旧」；三条判据在场；`p1-handoff-reference` 在临时 Git 仓库上：`commit:path#blob` 工作树改字节后仍读旧对象、换 blob 报 `BLOB_MISMATCH`、路径＋记录 sha 不符判陈旧、只写路径无对象判 `incomplete`；ORACLE-P2-BLOB-BINDING 五用例绿 | 仍写内容变化不判陈旧；同路径换字节被接受；拿工作树当前字节顶替冻结对象；测试红 | 保留旧句 → 旧句 0 命中断言红；换 blob 测试非零 | `grep` 两处原文；样例与读器测试输出 |
| AC-P1-005 三句与未验证 | 独立读者只拿受控交接样例说出做到哪、还差什么、下一步等谁，三句覆盖以后改哪里与坏了怎么退，每句指到正文具体段；至少打开一个两问或原件指针读到同一字节；坏样例（删「下一步等谁」）答不出；真实首个动作不执行，记录 `unverified` 与 reason／owner／恢复条件 | 三句写成「按交接继续」；指不出具体段；答不出两问；一个指针都打不开；把真实续做写成已验；没有 `unverified` 记录 | 删「下一步等谁」段 → 读者答不出第三句，判失败；把 `unverified` 改成 pass → 记录与证据不符 | 独立读者原答；打开指针的输出；`unverified` 记录 |

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p1-final-report-facts.test.mjs` | AC-P1-001 | 新建，读两文件四标签，调用 `checkFinalReportFacts` 正反例 |
| `stage-close-pr-contract.test.mjs` | AC-P1-002 | 扩 ORACLE-CLOSE-PR，默认稿与显式稿两问正反例 |
| `p1-handoff-reference.test.mjs` | AC-P1-003、004、005 | 新建，三组：①读 `stage-handoff:53/196/96` 的规则文字，旧句 0 命中；②受控好／坏交接样例（好样例只引 final-report 与原件，坏样例贴第二份四行）必须分别通过／拒绝；③临时 Git 仓库上用 `createGitBlobReader` 读 `commit:path#blob`，工作树改字节后仍读旧对象，换 blob 报 `BLOB_MISMATCH`，路径＋sha 不符判陈旧 |
| `decision-evidence-consumption.test.mjs` | AC-P1-004 | 既有 ORACLE-P2-BLOB-BINDING 五用例，不改断言 |
| `run-checks`／`markdownlint` | 材料与文本 | 当前结构红按具名缺口记 owner |

## 风险与未决

- **风险 1**：四行表格式过严，真实报告写不进去。恢复＝保留四标签与每行三字段，列宽与措辞可放宽；`checkFinalReportFacts` 只核标签、非空与 `未取得` owner，不核字数；回退点＝`build-code` 与 `task-close` 各自独立提交。
- **风险 2**：两问放 Summary 后与既有 Summary 内容挤占。恢复＝保持三段标题不变，把两问放在 Summary 末尾；若真实 PR 不可读，改放 Merge Danger 内两行，同批改测试；回退点＝`task-close` 与测试同批 revert。
- **风险 3**：重写 `:196` 后与其它交接消费者（`stage-close`、P11 文件审）冲突。恢复＝先跑一次真实交接读回；只改 `:196`，不碰 `:96` 的读法；回退点＝单文件 revert。
- **风险 4**：`checkFinalReportFacts` 在 `prepareDeliveryClosePlan` 读到旧报告时拒绝，阻塞在途任务。恢复＝只对本次任务新报告生效；旧任务按当时字节只读，不改写；在途任务报告补四行后重跑，不删旧原件。
- **未决 1**：真实陌生人续做未做，记 `unverified`，owner＝包 3 真实流程试点；恢复条件＝包 3 在真实任务上做首步续做并留回执。
- **未决 2**：真实宿主启用未取得，四行中的「实际运行启用」只能写 `未取得`，owner＝独立验收者；恢复条件＝有干净宿主与业务输入时补。
- **未决 3**：`spec.md` 当前由包 6 实例持笔；本件交主会话串行并入，owner＝主会话；包 5、包 6 判据不改。
- **未决 4**：外部 provider 可用性未知；owner＝本单元第 11 步审查执行者；不可用记 `unavailable`，不记通过。

## Appendix P1-2 — 编号对照

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P1-001 | R-001 | 四类事实固定四行与 `未取得` |
| FR-P1-002 | R-001 | 交付说明固定两问 |
| FR-P1-003 | R-002 | 交接只引用 final-report 与原件 |
| FR-P1-004 | R-002 | 冻结对象按内容核身份 |
| FR-P1-005 | R-002 | 三句可读、指针可开、真实续做未验证 |
| AC-P1-001 | R-001 | 四类事实四行 |
| AC-P1-002 | R-001 | 交付说明两问 |
| AC-P1-003 | R-002 | 交接只引用 |
| AC-P1-004 | R-002 | 冻结身份与换字节拒绝 |
| AC-P1-005 | R-002 | 三句与未验证 |


## Appendix E — 包 7 增量：其它三单元与 make-decision 本体（R16–R22）

# 包 7 规格增量草案：其它三单元与 make-decision 本体（R16、R17、R18、R19）

> 本件是包 7 的规格增量**草案**，暂放任务证据区，**不直接写 `spec.md`**：包 6 实例当前持笔 `spec.md`，本件交主会话在包 6 增量之后串行并入。
> 并入前读者按本件判包 7；并入后本件只作原件，不再另立第二份判据。
> 读者：包 7 实施者、独立审查者、包 1–4 的下一位作者、流程维护者。

行号读于 2026-12-06T22:16 的 P5 工作树字节；实施前按节名 `grep -n` 重定位。

本增量只覆盖 R16、R17、R18、R19；不改包 5 的 R9/R10 判据，不改包 6 的 R8/R12/R13/R15 判据，不改包 4 的小改动整链与 R14 归属。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：decision-maker 不再出现在普通和小改动的派发里；普通与小改动由 spec-maker 从收敛做到 Phase；复杂由 decision-maker 收敛、phase-maker 在 build-plan 做规格与 Phase，不派 spec-maker。
- **用户结果二**：phase-maker 的首卡纵切、回读六项、未知半径正文只留一处；spec-maker 只留指针；其它单元不复制第二份。
- **用户结果三**：task-maker 的分节审查有明确落点，完成信号与其它三单元同一最低线，陌生人首步回放不再缺席。
- **用户结果四**：make-decision 的派发节只有一份，覆盖四个单元，按任务与产物判定；四条路线（复杂、普通、小改动、规划）共用四项统一质量项（派发、双路审、完成信号、陌生人回放），逐路线写清落点。
- **用户结果五**：三份单元的旧指针与历史留痕按 P6 交办的清单删掉，正常路径更短；不新增检查器、负例或第二套账。

怎么算通过：AC-P7-001 至 AC-P7-008 四件齐；本轮真实测试、`run-checks`、`markdownlint`、双路审与陌生人回放各有原件；`run-checks` 的已知结构红按具名缺口记，不冒充全绿。

## 为什么做，依据是什么？

### R16 原话与意图

- **原话**（`decision-log.md:253`）：「decision-maker 改造：只在复杂任务使用。意图：普通和小改动由 spec-maker 做方案设计与收敛。」
- **根本问题**：decision-maker 的薄收敛与 spec-maker 的完整收敛重叠；薄收敛取消后它是否保留、保留什么都没写。它自己的第 1 步还写「普通任务和复杂任务都用」（`skills/decision-maker/SKILL.md:168`），与 R16 直接相反。
- **真被解决**：它只在复杂任务使用；普通和小改动路线由 spec-maker 做方案设计与收敛；它的产物与完成信号与其它三单元同一最低线。
- **理解错的样子**：取消薄收敛后让它直接消失，或让它继续做半套。

### R17 原话与意图

- **原话**（`decision-log.md:254`）：「phase-maker 改造：首卡纵切与回读六项的归属写清。意图：方法正文留一处，spec-maker 与 phase-maker 共用一份指针。」
- **根本问题**：首卡纵切、回读六项、未知半径只在 phase-maker 里，spec-maker 没有；两边标准不一。P5 已让 spec-maker 只留指针，但「谁持有正文、谁只读指针、谁不得复制」没有在 phase-maker 一侧写成一句可判的归属句。
- **真被解决**：方法归属写清；phase-maker 保留专业判据与正文；spec-maker 只留指针；两者完成信号同一最低线。
- **理解错的样子**：把 phase-maker 的方法整段抄进 spec-maker，形成第二份权威。

### R18 原话与意图

- **原话**（`decision-log.md:255`）：「task-maker 改造：分节审查与完成信号与其它三单元同一最低线。意图：专业判据保留，共用内核写最低线。」
- **根本问题**：task-maker 的分节审查、任务卡标准与其它三单元不同；完成信号是否达到同一最低线没核过。它目前没有「单元最低流程件」指针，也没有「陌生人首步回放」这一件。
- **真被解决**：派发、双路审、完成信号、陌生人回放与其它三单元同一最低线；专业判据保留。
- **理解错的样子**：为统一把任务卡改成 Phase 卡或十一格卡。

### R19 原话与意图

- **原话**（`decision-log.md:256`）：「make-decision 本体改造：派发节覆盖四单元并按任务判定。意图：四条路线共用同一质量最低线，方向审在 task-breakdown 后、异源审在设计后。」
- **根本问题**：派发节只覆盖 decision-maker（`workflows/make-decision/SKILL.md:398`）；四条路线的步骤、方向审、异源审位置不一致；按任务判定单元的判据没有。
- **真被解决**：派发节覆盖四单元并按任务与产物判定；四条路线共用同一质量最低线；方向审在 task-breakdown 后、异源审在设计后，不按路线增减。
- **理解错的样子**：把四条路线合成一条，或只改派发节不改路线（「不改单元正文」是补充，不是原红线）。

## 当前坏在哪

| 缺口 | 现场字节（读于 2026-12-06T21:30，基线 `af4dd907`，工作树含 P5 未提交改动） | 后果 |
| --- | --- | --- |
| decision-maker 自称通用 | `skills/decision-maker/SKILL.md:168`「普通任务和复杂任务都用」；`:606`「十一格卡与十项只由本技能产出」无限定 | 读者按单元正文仍会把普通/小改动派给它，与 R16 相反 |
| 派发节只写一个单元 | `workflows/make-decision/SKILL.md:398-427` 六类只答 decision-maker；`:23` 只写本路线派 decision-maker | 另外三个单元各引不同阶段入口或没有口径，派活看人而不看任务 |
| 四条路线口径散 | normal 自有一份六类（`flows/normal/SKILL.md:67-86`）；P5 已把它交付为 11 步（`:73`），但本地六类仍是第二份；small 第 3/4 步仍派 decision-maker（`flows/small/SKILL.md:120-134`）；planning 正文说 task-maker＋专职 prd 写者（`flows/planning/SKILL.md:85`），步骤表却说 decision-maker（`flows/planning/steps.json:118`） | 同一条路线两处相反；四条路线质量项不一致 |
| phase-maker 方法归属未写死 | 正文在 `skills/phase-maker/SKILL.md:205-225`、未知半径在 `:241-247`；spec-maker 只留指针（`skills/spec-maker/SKILL.md:231-232`），但 phase-maker 一侧没有「正文只在这里、其它处只读指针、不得复制」的归属句 | 下一轮仍可能被抄成第二份；读者不知道哪份是正本 |
| task-maker 缺最低线落点 | 分节审查在 `skills/task-maker/SKILL.md:333-349`、两路在 `:419-460`；全文无「单元最低流程件」与「陌生人首步回放」 | 完成信号只到「两路审过」，没有内核同一最低线的落点 |
| 三份单元噪音 | P6 测量 decision-maker 61 行、phase-maker 5 行、task-maker 7 行；decision-maker 有 25 处「本节只留这一行指针」 | 执行者要在纯导航句与历史留痕里找指令 |

## 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P7-001 | decision-maker 第 1 步写「普通任务和复杂任务都用」，与 R16「只在复杂任务使用」直接相反 | verified | `skills/decision-maker/SKILL.md:168`；2026-12-06T21:30 读 |
| PFACT-P7-002 | decision-maker 有 25 处「本节只留这一行指针」；P6 测量其噪音 61 行、其中 20 个纯指针节 113 行含标题与空行 | verified | `grep -c '本节只留这一行指针'` = 25；`09-noise.md` 表 |
| PFACT-P7-003 | phase-maker 的首卡纵切在 `:208-220`、回读六项与三账在 `:221-229`、未知半径在 `:244-250`；spec-maker 只在 `:231-232` 留两节指针；decision-maker 与 task-maker 全文无这两节正文 | verified | `grep -n` 于三份文件；`p5-phase-card.test.mjs` 绿 |
| PFACT-P7-004 | task-maker 已有分节审查（`:333-349`）与同源/异源两路（`:419-460`），但全文没有「单元最低流程件」与「陌生人首步回放」 | verified | `grep -n '单元最低流程件\|陌生人首步回放' skills/task-maker/SKILL.md` = 0 |
| PFACT-P7-005 | make-decision 根派发节 `:398-427` 六类只答 decision-maker；`:23` 只写本路线派 decision-maker；复杂路线 `:209` 已写「不派 spec-maker」 | verified | 2026-12-06T21:55 在 P5 工作树字节上重读；`p5-route-attribution.test.mjs` 绿 |
| PFACT-P7-006 | normal 自有一份六类（`:67-86`），只写 spec-maker；P5 已把它交付为 11 步（`:73`），`grep -c '12 步'` = 0；P7 只需删本地六类并保留 11 步 | verified | 2026-12-06T21:53 重读；`grep -c '12 步'` = 0 |
| PFACT-P7-007 | small 第 3/4 步仍派 decision-maker（`flows/small/SKILL.md:120-134`；`steps.json` 的 `thin-convergence`），第 5 步派 spec-maker；该旧薄收敛由包 4 删除，P5/P6 均记为 interim | verified | 原文；`020-outline-skeleton.md:13,16`；P5/P6 卡边界 |
| PFACT-P7-008 | planning 正文 `:85` 说派 task-maker 并另派「专职 prd 写者」；`steps.json:118` 的 `task-convergence` 结果首句说派 decision-maker；同一路线两处相反 | verified | 原文两处；`p4-unit-roles.test.mjs:56` 锁 decision-maker |
| PFACT-P7-009 | 四条路线的步骤数为复杂 15、普通 11、小改动 7、规划 11 | verified | 四份 `steps.json` 实测 |
| PFACT-P7-010 | `p4-unit-roles.test.mjs:54-56` 锁 small 的 thin-convergence 派 decision-maker、planning 的 task-convergence 派 decision-maker；改 planning 必须同批改这条测试，且该测试是 P4/P5 名下冻结断言，需先取得 owner 交回 | verified | 原文；2026-12-06T21:53 八组测试 91 通过 |
| PFACT-P7-011 | P5 的 `p5-route-attribution` 已断复杂路线「不派 spec-maker」；`p5-phase-card` 已断 spec-maker 只留两节指针；P7 不能把这些断言改回去 | verified | 两测试绿；P7 只扩不缩 |
| PFACT-P7-012 | P6 的 `09-noise.md` 把 decision-maker（61 行）、phase-maker（5 行）、task-maker（7 行）的删减明确交包 7 | verified | `09-noise.md` §3.4–3.6、§5 |
| PFACT-P7-013 | 当前工作树含 P5 未提交改动；八组相关合同测试 91 通过；`run-checks` 在 P6 新检查器落地后为 `errors=183`（P6 落地前 24；含 P7 结构红 29 条，owner＝P6 检查器作者），属已知结构红 | verified | 2026-12-06T21:53 真跑；输出见 `07-selfcheck.txt`；21:29 的 90/23 是 P7 行加入前读数 |
| PFACT-P7-014 | decision-maker `:606` 的「十一格卡与十项只由本技能产出」缺少「复杂路线」限定；P5 的 R6 已改为按路线判 | verified | 原文；`skills/unit-kernel/SKILL.md:40` |
| PFACT-P7-015 | decision-maker `:25` 仍写「第 11 步双路审」，而它自己的双路审在第 5、6 步；这是 P5 改 spec-maker 步数后留下的相邻陈旧引用 | verified | 原文；decision-maker 八步流程 |
| PFACT-P7-016 | 四个单元技能都已有「单元四个必做动作」指针与「谁写谁判谁签」指针；P7 只加最低流程件落点，不重写这两节 | verified | 四份 `grep` |

假设 H-P7-001：「六类派发只在 make-decision 根 `#six-class-dispatch` 写一份；normal/small/planning 只留路线差异与指针」——若某条路线的读者必须读完整六类才能开工，则在该路线留「指针＋本路线差异」两句，不复制六类全文。推翻条件＝合同测试或真实消费者读不到指针。
假设 H-P7-002：「四单元同一最低线」的五项内核件与八件落点的映射是：派发前准备→意图门；流程→收敛；完成信号→产物/完成信号；双路审→双路审；陌生人首步回放→陌生人回放；P7 另加机械自检、落正本、单元复盘三件，合八件。四项质量项（派发、双路审、完成信号、陌生人回放）是八件中的四项，不是另加。若 P6 交付的内核节把五项并成更少或更多，P7 按 P6 的实际节名写落点；推翻条件＝P6 交付节的项名与映射表对不上。

## 做成什么样（FR）

- **FR-P7-001**（R16）decision-maker 只在复杂路线使用：`skills/decision-maker/SKILL.md` 的前台说明与第 1 步把「普通任务和复杂任务都用」改为「只在复杂路线使用；普通与小改动由 spec-maker 做方案设计与收敛」；`:606` 改为「复杂路线十一格卡与十项只由本技能产出」；`:25` 的「第 11 步」改为它真实的第 5、6 步；补一张**八件落点表**（意图门、收敛、产物、双路审、陌生人回放、机械自检、落正本、单元复盘），每件给本单元落点，陌生人回放写内核五问与原答落点。**适用条件（`:167-172`）一并改写**：只在复杂路线使用；轻档是复杂路线内的轻量模式，不是普通/小改动的替代。普通与小改动路线不再把 decision-maker 列为收敛作者；小改动第 3/4 步的旧薄收敛是包 4 的 interim，本 AC 记 `incomplete`，不记 pass，也不把它写成 P7 的失败。
- **FR-P7-002**（R17）phase-maker 方法正文留一处：`skills/phase-maker/SKILL.md` 在「首卡纵切」节头写一句归属：首卡纵切、首卡回读六项、未知半径的正文只在本技能这一处；spec-maker 第 7 步只留指针；decision-maker、task-maker 不复制。spec-maker 侧只保留 `#首卡纵切` 与 `#首卡回读六项与三账` 两处指针；phase-maker 补同一张**八件落点表**，其中陌生人回放＝首卡回读六项之外再答内核五问（先改哪个文件与符号、先跑哪条命令与期望、卡在哪一句、够不够开工、读了哪些卡外文件）；机械自检＝交付前自核与 `check-phase-acceptance`；落正本＝索引行；单元复盘由 run-phase 收尾记录。
- **FR-P7-003**（R18）task-maker 分节审查有落点、完成信号同一最低线：`skills/task-maker/SKILL.md` 的「分节审查」节补一张八件落点表：意图门→第 1 步接手三件；收敛→第 3–5 步；产物→任务节＋地图行＋覆盖行；双路审→本节同源与外源；陌生人回放→分节审查后、交下一包前，独立读者只读任务节与输入，答内核五问；机械自检→交付前自核；落正本→地图行与覆盖行同批落盘；单元复盘→收尾。补一句「五问原文读内核 `#单元最低流程件`，本节不复制」。
- **FR-P7-004**（R19）派发节覆盖四单元并按任务与产物判定：`workflows/make-decision/SKILL.md` 的 `#six-class-dispatch` 改为唯一一份：先按「要交的产物」判单元（十一格卡＋日志十项→decision-maker；规格增量＋Phase＋索引→spec-maker；Phase 卡＋索引→phase-maker；任务节＋地图＋覆盖→task-maker），再按路线收窄（复杂只许 decision-maker＋phase-maker；普通/小改动只许 spec-maker；规划只许 task-maker）；六类同名同序对四单元各答一次；四单元表加「方法与正文归属」列：decision-maker 持十一格卡与日志十项；spec-maker 持规格增量与 Phase 方法；phase-maker 持首卡纵切、回读六项、未知半径正文；task-maker 持任务节判据；其它单元只读指针。明确「同一产物在本路线只派一个单元，不按当前是谁派活」。规划路线先核「专职 prd 写者」是否有真实消费者：有则保留为 task-maker 内部的写者（不是第五单元），没有则改为 task-maker 同一执笔；两种情况下 `prd.md`、`tasks/`、附录 B 覆盖行三处产物验收不变，不能只改作者名而丢产物。
- **FR-P7-005**（R19）四条路线、四项统一质量项、逐路线落点：同一派发节加两张表。路线表四行：复杂（收敛 decision-maker、规格/Phase 在 build-plan 的 phase-maker、不派 spec-maker）、普通（spec-maker 从收敛做到 Phase）、小改动（目标态 spec-maker 从收敛做到 Phase；第 3/4 步旧薄收敛由包 4 删除，标 interim＋owner）、规划（task-maker 做 prd/tasks，不产 spec/Phase）。质量项表四行：派发、双路审、完成信号、陌生人回放，每行给最低线并逐路线写落点。方向审固定在 task-breakdown 第 9 条的最后一段：拆包结果已完整展示之后、逐包收敛之前（P6 交付）；异源审逐路线写清：普通/小改动在规格增量定稿后、Phase 设计前（spec-maker 第 6 步）；复杂在 decision-maker 卡后（第 6 步）与 phase-maker 的 `skills/phase-maker/SKILL.md#phase-card-review`（Phase 卡设计后）；规划在 task-maker 任务节写成后。列里指向这些真实节；测试读 task-breakdown 第 9 条的展示段与方向审段、以及四条路线的实际步骤顺序，逐路断言方向审在拆包展示之后且位于逐包收敛之前、异源审在对应设计步骤之后，不只核表里有字。
- **FR-P7-006**（R19）复杂路线派发不出现 spec-maker 作者位：复杂路线块只列 decision-maker（收敛）与 phase-maker（build-plan 的规格与 Phase）；保留一句「本路线不派 spec-maker」作排除，不把 spec-maker 写进任何作者槽。`p7-dispatch-routes` 测试只取「复杂路线」块判，不拿全文命中当违反。
- **FR-P7-007**（P6 交办，R15 的包 7 部分）三份单元删噪音：按 `09-noise.md` §3.4–3.6 以 `09-noise.md` §3.4–3.6 原文为唯一清单（本卡只给定位提示；开工前逐条重读原文并用内容标识定位，不只靠行号）：decision-maker 20 个纯指针节、5 句散指针与三处重复框句、phase-maker 5 行、task-maker 的 7 个噪音位置（其中 catalog 行保留，实际删除行数按清单重算）；73 行是噪音测量行数，不是删除行数；删前逐条在它声称的第 N 步 `grep` 到同一规则；grep 不到就**停删**，记具名缺口与 owner，先把规则补到权威步骤或保留原句，不造空指针；**噪音删除这项**不新增运行时检查器、负例或文件（P7 的三组合同测试是验收脚本，不属于运行时机制）。删后三份文件 `grep -c '本节只留这一行指针'` = 0，被删规则在对应步骤仍可读。
- **FR-P7-008**（收口）交付物与双路审：`spec-delta.md`（本件）、`phases/P7-other-units-and-make-decision.md`、`phases/index.md` 的 P7 行三者可解析；同源与异源 `review --action=record` 原件各一份，含 `provider_results` 与逐路状态；**审查对象是规格增量＋十一格卡＋意图**，P7 卡与 index 由机械自检与陌生人回读另证，不塞进 `unit_material`（合同四键不允许）；陌生人首步回放原答；机械自检；人话卡四件＋3–5 句白话；单元复盘记录。审查包只交规格增量＋十一格卡＋意图与只读切片；完整路线/单元原文未随包交付，provider 未读面记 `unavailable`，不声称全材料覆盖。写集外文件不改；`spec.md` 不写。写集核对用 T001 开工前 `p7-baseline.txt`（`git status --short`）与**所有已在改动/未跟踪文件**的 `p7-baseline.sha256` 做差集：收尾时重算全部基线路径的哈希；写集外文件只要哈希变了就是越界，写集内文件的变化才算 P7 写入。不用裸 `git diff`。

## 十一格到 FR/AC 映射（逐格）

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P7-001、002、003、004、005、007 | AC-P7-001、002、003、004、005、007 | 结果句拆成三单元定位、派发节、路线质量与噪音清零六条 |
| 对应需求 | FR-P7-001 至 008 | AC-P7-001 至 008 | 每条回指 R16–R19；FR-007 回指 P6 交办 |
| 现状缺口 | FR-P7-001、002、003、004、005、007 | AC-P7-001、002、003、004、005、007 | 每个缺口一条可 grep 判据 |
| 方案与取舍 | FR-P7-001 至 007 | AC-P7-001 至 007 | 选定方案逐条落 FR |
| 边界 | FR-P7-008 | AC-P7-008 | 写集与不做项由 diff／测试范围判 |
| 数据与状态 | FR-P7-001、004、005 | AC-P7-001、004、005 | 路线表、单元表、质量项表的状态 |
| 验收 | 全部 AC | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-P7-006、007、008 | AC-P7-006、007、008 | 回退点写进卡的风险节 |
| 未决 | FR-P7-005、007、008 | AC-P7-005、007、008 | 包 4 interim、P6 依赖、provider |
| 白话复述 | FR-P7-001 至 008 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-P7-004、007、008 | AC-P7-004、007、008 | 测试、路线表、删减同批 |

## 打算怎么做（方案与取舍）

### 方案 A：一份派发节＋三单元只留落点＋方法一处＋同批测试（选定）

- 根 `#six-class-dispatch` 写唯一一份四单元判据与四条路线表；normal/small/planning 只留本路线差异与指针。
- decision-maker 改路线声明并补最低线落点；phase-maker 写方法归属并补最低线落点；task-maker 补八件落点与陌生人回放；三份按 P6 清单删噪音。
- 同批加三组 P7 合同测试、改 `p4-unit-roles` 的 planning 期望。
- 代价：同批改 7 个正文/步骤文件与 4 组测试；收益是派活只读一处、四单元同一最低线、方法不再复制。

### 方案 B：只改派发节，不动三个单元（被否）

- 做法：把六类扩成四单元，单元正文不改。
- 为什么不用：decision-maker 仍写「普通和复杂都用」，task-maker 仍缺最低线，phase-maker 仍没归属句；派发节与单元正文相反，读者仍要现场裁决。
- 代价：少改三份文件，但下一轮复发。

### 方案 C：把六类全文抄进四个单元技能（被否）

- 做法：每个单元各存一份六类与质量项。
- 为什么不用：四份会漂，违反 P-001「同一事实只有一个正本」与 N-045 的收指针方向。
- 代价：维护四份；出现冲突时仍要裁决。

### 方案 D：合并四个单元成一个技能或删专业判据（被否）

- 做法：用一份「单元技能」统一四支，删掉分节审查、首卡回读等专业判据。
- 为什么不用：R17/R18 明确要求保留专业判据；四单元的产物与消费者不同，合并会把专业判断降成通用清单。
- 代价：表面统一，实际丢失可执行性。

## 实现设计（全局权威）

### 代码锚点

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `workflows/make-decision/SKILL.md` | `:23` 本路线只派 decision-maker；`:209` 复杂不派 spec-maker；`:398-427` 六类只答 decision-maker；`:429` 起方案卡/冷读追加要求不动 | 派发节扩成四单元唯一一份；加路线表、质量项表、方向审/异源审位置；复杂块只留 decision-maker/phase-maker 作者槽 | 四条路线主会话、四单元执行者、审查者 |
| `workflows/make-decision/flows/normal/SKILL.md` | `:67-86` 自有一份六类；P5 已交付 11 步 | 删本地 `<a id="six-class-dispatch">`，六类改为「只读 `workflows/make-decision/SKILL.md#six-class-dispatch`；本路线差异：第 4/5 步同一 spec-maker 实例」；保留 11 步 | 普通路线主会话 |
| `workflows/make-decision/flows/planning/SKILL.md` | `:85` task-maker＋专职 prd 写者 | 先核专职写者是否有真实消费者：有则保留为 task-maker 内部写者（不是第五单元），无则改 task-maker 同一执笔；两种情况下 PRD/tasks/覆盖行三处产物说明保留 | 规划路线主会话、task-maker |
| `workflows/make-decision/flows/planning/steps.json` | `:118` `task-convergence` 首句派 decision-maker | 首句改派 task-maker；不改 skill 字段，避免新增阶段声明 | 步骤投影与 `p4-unit-roles` |
| `skills/decision-maker/SKILL.md` | `:25` 第 11 步；`:167-172` 适用条件与轻档；`:606` 无限定；25 处纯指针；61 行噪音 | 改路线声明与限定句；补最低线落点；按 `09-noise.md` §3.4 删噪音 | 复杂路线执行者、审查者 |
| `skills/phase-maker/SKILL.md` | `:208-225` 方法正文；`:244-250` 未知半径；5 行噪音 | 加方法归属句；补最低线落点；按 §3.5 删 5 行 | build-plan 执行者、spec-maker |
| `skills/task-maker/SKILL.md` | `:333-349` 分节审查；`:419-460` 两路；无最低线；7 行噪音 | 加八件落点表与陌生人回放五问指针；按 §3.6 删 7 行 | 任务节作者、审查者 |
| `tests/contract/p7-dispatch-routes.test.mjs` | 不存在 | 新建：四单元、四路线、四质量项、复杂块不出现 spec-maker 作者位、方向审/异源审位置 | CI |
| `tests/contract/p7-unit-minimum-line.test.mjs` | 不存在 | 新建：三单元各指内核最低流程件，八件落点齐；decision-maker 只在复杂；task-maker 五问 | CI |
| `tests/contract/p7-phase-method-single-source.test.mjs` | 不存在 | 新建：phase-maker 三节正文恰一处；spec-maker 只两处指针；其它单元无正文 | CI |
| `tests/contract/p4-unit-roles.test.mjs` | `:54-56` 锁 small/planning 派 decision-maker | 只改 planning 期望为 task-maker；small 的 interim 保留到包 4 | CI |

### 接口与失败语义

- **派发身份**：唯一正本 `workflows/make-decision/SKILL.md#six-class-dispatch`；其它路线节的标题不得再叫「六类派发口径（本路线唯一一份）」，只写「本路线差异＋指回根节」。
- **复杂路线判据**：测试只取「复杂路线」块；块内作者槽只允许 decision-maker 与 phase-maker；「不派 spec-maker」是排除句，不算作者位。
- **最低流程件**：`skills/unit-kernel/SKILL.md#单元最低流程件`（P6 交付）是正文；三个单元各有一句指针与一张八件落点表。P6 工作树在 2026-12-06T22:2x 已出现该节；开工前核 P6 自己的交付回执，未确认时仍记 `blocked-by-P6`，不自行造第二份。
- **方法归属**：`#首卡纵切`、`#首卡回读六项与三账`、`#未知半径与实现决策` 三个标题在 phase-maker 各恰一次；spec-maker 只出现路径指针；decision-maker/task-maker 零正文。
- **task-maker 陌生人回放**：分节审查后、交下一包前，独立读者只读任务节与输入，答五问（先改哪个文件与符号、先跑哪条命令与期望、卡在哪一句、够不够开工、读了哪些卡外文件），原答落 `quality/evidence/...`；答不出补卡，不代答。
- **失败语义**：任一单元仍写「普通和复杂都用」；派发节仍只答一个单元；复杂块出现 spec-maker 作者位；phase-maker 方法被复制；task-maker 缺最低线或五问；planning 两处仍相反；测试未同批更新——均判对应 AC 未完成；provider 不可用只判该路 `unavailable`，不阻断其它安全工作。

### 需求到任务追踪

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R-016 | FR-P7-001 | AC-P7-001 | P7 | ORACLE-P7-DECISION-ONLY | decision-maker 只在复杂 |
| R-017 | FR-P7-002 | AC-P7-002 | P7 | ORACLE-P7-PHASE-SOURCE | 首卡方法与回读六项一处 |
| R-018 | FR-P7-003 | AC-P7-003 | P7 | ORACLE-P7-TASK-MIN | task-maker 分节审查有落点 |
| R-019 | FR-P7-004 | AC-P7-004 | P7 | ORACLE-P7-DISPATCH | 派发节覆盖四单元 |
| R-019 | FR-P7-005 | AC-P7-005 | P7 | ORACLE-P7-QUALITY | 四路线、四质量项、逐路线落点 |
| R-019 | FR-P7-006 | AC-P7-006 | P7 | ORACLE-P7-COMPLEX | 复杂路线不出现 spec-maker 作者位 |
| R-015（P6 交办） | FR-P7-007 | AC-P7-007 | P7 | ORACLE-P7-NOISE | 三份单元删噪音 |
| R-016–R-019 | FR-P7-008 | AC-P7-008 | P7 | ORACLE-P7-DELIVERY | 交付物与双路审 |

### 全局验证策略

1. 合同测试：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p7-unit-minimum-line.test.mjs tests/contract/p7-phase-method-single-source.test.mjs tests/contract/p4-unit-roles.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs`。
2. 材料检查：`node tools/cli/run-checks.mjs --material-root <任务材料根> --stage=make-decision`；期望不再出现 `contiguous`（依赖 P6 的索引修复）；P1/P2 旧卡内容红按具名缺口记 owner。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：`node tools/cli/stage-runtime.mjs review --action=record`，身份 `unit=spec-maker`、`surface=unit/spec-maker`、`stage=make-decision`、`review_track=detail`；材料 `{spec_increment, convergence_card, intent_translation, route}`；原件落 `quality/reviews/`，逐路状态与 `provider_results` 可读。
5. 陌生人回放：只给 P7 卡与真实输入，答五问；原答不改写。
6. 删减读数：三份文件删前删后 `grep -c '本节只留这一行指针'` 与 `wc -l`；被删规则在对应步骤仍可读。

## 验收标准

**Appendix D（包 7 唯一验收权威，草案）**：每条 AC 四件：通过条件、失败条件、反例、证据。AC-001 至 007 的机器读数统一落 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` 的 `AC-P7-00x` 节；AC-008 另列路径。

- **AC-P7-001** decision-maker 只在复杂路线
- **AC-P7-002** phase-maker 方法正文一处
- **AC-P7-003** task-maker 分节审查最低线
- **AC-P7-004** 派发节覆盖四单元
- **AC-P7-005** 四路线、四质量项、逐路线落点
- **AC-P7-006** 复杂路线不出现 spec-maker 作者位
- **AC-P7-007** 三份单元删噪音
- **AC-P7-008** 交付物与双路审

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P7-001 decision-maker 只在复杂 | decision-maker 正文写「只在复杂路线使用；普通与小改动由 spec-maker 做方案设计与收敛」；`:606` 有「复杂路线」限定；普通路线派发句不把 decision-maker 列为收敛作者；八件落点齐；`p7-unit-minimum-line` 断路线、八件与五问。小改动第 3/4 步旧薄收敛是包 4 的 interim：本 AC 记 `incomplete`（owner＝包 4），不记 pass，也不作为 P7 失败 | 仍写「普通任务和复杂任务都用」；普通路线仍派 decision-maker；派发节把小改动目标态写成 decision-maker；八件缺一；`:606` 仍无限定 | 只删「普通任务和复杂任务都用」但普通路线第 4 步仍写派 decision-maker → 测试红 | `grep -n` 三处；八件表；`p7-dispatch-routes` 解析 normal 第 4 步实际作者槽并断言 decision-maker 不在其中；small interim 行 |
| AC-P7-002 phase-maker 方法一处 | phase-maker 三节标题各恰一次；三节各带稳定标识串（`P7-METHOD-SLICE`/`P7-METHOD-READBACK`/`P7-METHOD-RADIUS`），全文只命中 phase-maker；三节各切成 ≥40 字的段落，其它单元不得出现任一段落原文（不带标题/标识串也能抓）；spec-maker 只出现两个指定锚的路径指针（`#three-part` 是另一条，不计入）、无正文；decision-maker/task-maker 零正文；phase-maker 八件落点齐且首卡回读含五问；`p7-phase-method-single-source` 绿 | 任一节被复制；spec-maker 出现正文；标题重复；只复制正文不带标题；改写复制带标识串；段落级复制；八件缺一 | 把「三账」一段（不带标题/标识串）抄进 spec-maker → 段落扫描必须红；把整节改写 → 标识串/段落扫描漏，记覆盖限制并交独立读者 | 三个标识串 `grep`；段落级扫描；八件表；测试；独立读者结论 |
| AC-P7-003 task-maker 最低线 | task-maker 有「单元最低流程件」指针与八件落点表；分节审查后写陌生人回放五问与原答落点；完成信号引用内核；`p7-unit-minimum-line` 绿 | 只有两路审没有最低线；五问缺失；原答由作者代写 | 删「陌生人首步回放」行 → 测试红 | `grep`；测试；原答 |
| AC-P7-004 派发四单元 | 根 `#six-class-dispatch` 含四单元表、按产物判定句、方法与正文归属列、六类对四单元各答一次；normal 只留路线差异与指针；小改动第 5 步指 spec-maker；规划 `task-convergence` 派 task-maker 且 `prd.md`/`tasks/`/覆盖行三处产物仍在（或保留专职写者并写明其为 task-maker 内部写者）；`p7-dispatch-routes` 绿 | 仍只答 decision-maker；normal 仍自存完整六类；按人派活；只改作者名而 PRD/tasks 产物缺失 | 只把 planning 首句改 task-maker、删掉三处产物说明 → 测试按产物断言红 | 派发节原文；planning 正文与 steps；测试 |
| AC-P7-005 四路线四质量项 | 路线表四行（复杂/普通/小改动/规划）；质量项表四行（派发/双路审/完成信号/陌生人回放）；每行有落点；方向审列：复杂/普通/小改动指 `skills/task-breakdown/SKILL.md` 第 9 条真实节，规划指 `flows/planning/SKILL.md` 第 6 步（规划不跑 task-breakdown）；异源审列指到 spec-maker 第 6 步、decision-maker 第 5/6 步、phase-maker 审查节、task-maker 分节审查节；测试读四条路线的实际步骤顺序，逐路断言方向审在 task-breakdown 后、异源审在设计后；small 旧薄收敛标 interim＋owner P4；`p7-dispatch-routes` 断表 | 少于四路线；质量项缺一；方向审/异源审只写表不指真实节；实际步骤反序；位置按路线变（规划按本行明写的例外指 planning 第 6 步，不算位置按路线变）；interim 被写成已删 | 只改派发节不改路线（用户 R19 的原红线）→ normal/planning 实际步骤仍反向 → 顺序断言红；删「规划」行 → 表三行 → 测试红 | 两张表；指针解析；步骤顺序断言；测试；`020` 骨架 |
| AC-P7-006 复杂不出现 spec-maker | 复杂块作者槽只有 decision-maker 与 phase-maker；保留「不派 spec-maker」排除句；测试只取该块；`p7-dispatch-routes` 绿 | 复杂块把 spec-maker 写成收敛/规格/Phase 作者；测试拿全文命中误判 | 复杂块加「spec-maker 做规格」→ 测试红 | 复杂块原文；测试 |
| AC-P7-007 三份删噪音 | 三份 `grep -c '本节只留这一行指针'` = 0；被删规则在对应步骤仍 `grep` 到；grep 不到时**停删**并记缺口，不造空指针；三份与六份合计按 `09-noise.md` §一的口径计算（分子＝历史留痕＋重复指针＋元讨论行，分母＝去 frontmatter 后的非空非标题行）；三份 ≤1%、六份合计 ≤1%；命令与读数落 `07-selfcheck.txt`；未新增运行时检查器/负例/门禁；markdownlint 0 | 只删字不改矛盾；锚断；grep 不到仍删并造空指针；新增检查器 | 删 decision-maker 第 1 步强制定位句 → 第 1 步规则 grep 不到 → 停删记缺口，判该条未完成 | 删前后 `wc`／`grep`；缺口行；markdownlint |
| AC-P7-008 交付与双路审 | spec 增量草案可原文并入；P7 卡与 index 行可解析；同源＋异源 `review --action=record` 原件含 `provider_results` 与逐路状态，审查对象是规格增量＋十一格卡＋意图；陌生人原答；机械自检；人话卡四件＋3–5 句白话；单元复盘；写集核对用 T001 开工前 `p7-baseline.txt`＋所有改动/未跟踪文件的 `p7-baseline.sha256` 与 T005 的 `git status --short`＋重算哈希做差集；写集外文件哈希变化即越界（P5 既有改动以基线哈希为准） | 任一件缺；异源 unavailable 记 pass；同源冒异源；把 Phase 卡/index 塞进 `unit_material`；卡面无四件；复盘缺；写了 `spec.md`；拿裸 `git diff` 把 P5 改动当 P7 写集 | 只写「审查通过」不给原件 → 判失败；用裸 `git diff` 判写集 → 混入 P5 文件 → 判失败 | 路径；review JSON；原答；selfcheck；reflection；baseline/close 差集 |

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p7-dispatch-routes.test.mjs` | AC-004、005、006 | 新建，读根派发节、normal 指针与第 4 步作者槽、复杂块、四路线/质量项表、planning 产物说明；读 task-breakdown 第 9 条展示段/方向审段与四条路线实际步骤，逐路断言方向审在拆包展示后且逐包收敛前、异源审在设计后 |
| `p7-unit-minimum-line.test.mjs` | AC-001、002、003 | 新建，读 decision-maker/phase-maker/task-maker 三份的八件落点、路线声明与五问 |
| `p7-dispatch-routes.test.mjs`（normal/small 分支） | AC-001、004 | 解析 normal 第 4 步实际作者槽，断言 decision-maker 不在其中；读 small 目标态与 interim 标注 |
| `p7-phase-method-single-source.test.mjs` | AC-002 | 新建，读三节标题计数、三个稳定标识串的跨文件命中数、每节 ≥40 字段落的跨单元复制扫描（无标题/无标识串也能抓）与 spec-maker 指针 |
| `p4-unit-roles.test.mjs` | AC-004 | P4/P5 冻结断言；P7 同批改 planning 期望为 task-maker 前，须取得 P4/P5 owner（主会话）书面交回；未交回则 planning 记 `incomplete`，不硬改 |
| `p5-route-attribution.test.mjs` | AC-001、006 | 不改；作回归，确保复杂不派 spec-maker 仍成立 |
| `p5-phase-card.test.mjs` | AC-002 | 不改；作回归，确保 spec-maker 只留指针 |
| `p8-method-readback.test.mjs`、`p21-writing-skills-oracles.test.mjs` | AC-001、003、007 | 回归，确保意图门、角色段与收尾指针仍在 |
| `run-checks`／`markdownlint` | AC-007、008 | 材料与文本 |

## 风险与未决

- **风险 1**：只改派发节，三个单元仍与派发节相反。恢复＝按 AC-001/002/003 的 grep 逐处核；回退点＝每个单元独立提交。
- **风险 2**：把六类抄成四份。恢复＝normal 只留「本路线差异＋指针」；新增测试断标题与全文副本。
- **风险 3**：删噪音删掉真实判据。恢复＝每条删前在对应步骤 `grep`；grep 不到就停删、记具名缺口与 owner，不造空指针；回退＝按 git diff 恢复。
- **风险 4**：planning 改 `steps.json` 首句会碰 `p4-unit-roles` 的旧断言。恢复＝同批改该测试；不改 `four-skill-wiring` 的阶段声明（不加 `skill` 字段）。
- **风险 5**：P6 的内核最低流程件虽在工作树出现，但 P6 自身交付回执未确认；P7 的指针可能悬空。恢复＝核 P6 交付回执后开工；未确认记 `blocked-by-P6`，不造第二份。
- **未决 1**：小改动第 3/4 步旧薄收敛归包 4 删除；owner＝包 4 作者；恢复条件＝包 4 删除后复跑 `p4-unit-roles` 与 `small` 两处。P7 只标 interim，不把「路线已删」写成 AC 通过条件。
- **未决 2**：`spec.md` 当前由包 6 持笔；本增量只落 `quality/evidence/make-decision/P7/spec-maker-p7/spec-delta.md`；owner＝主会话串行并入；并入前 `run-checks` 对 P7 FR/AC 覆盖记具名缺口。
- **未决 3**：外部 provider 可用性未知；owner＝本单元审查执行者；不可用记 `unavailable`，不记通过。
- **未决 4**：planning 的「专职 prd 写者」是否还有独立消费者。T001 开工先核：有消费者则保留为 task-maker 内部写者（不是第五单元），没有则改 task-maker 同一执笔；两种情况下 PRD/tasks/覆盖行三处产物验收不变。owner＝规划路线作者；核不出时记 `incomplete`，不先删。

## Appendix F — 旧编号对照（合并保留）

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P7-001 | R-016 | decision-maker 只在复杂 |
| FR-P7-002 | R-017 | phase-maker 方法一处 |
| FR-P7-003 | R-018 | task-maker 分节审查最低线 |
| FR-P7-004 | R-019 | 派发节覆盖四单元 |
| FR-P7-005 | R-019 | 四路线、四质量项、逐路线落点 |
| FR-P7-006 | R-019 | 复杂路线不出现 spec-maker 作者位 |
| FR-P7-007 | R-015（P6 交办） | 三份单元删噪音 |
| FR-P7-008 | R-016–R-019 | 交付物与双路审 |

## Appendix E-dup1 — R20 方案卡人话标准（run-phase 实施追加，2026-12-06T23:2x）

> 本附录是主会话在包 7 实施时新增需求 20 的增量；不新增 AC 编号，并入 AC-P7-008 的交付面与 `p7-unit-minimum-line` 的 R20 断言。

- **R20 原话与意图**：所有单元最终方案卡统一人话标准——四件加白话、无未解释内部编号、不拿读数当方案；主会话发出前做一次人话检查，不合格退回。原问题是 spec-maker 第 10 步「完成信号」要求「读数带命令」，与同节「人话卡、不拿读数当方案」自相矛盾。
- **FR-P7-009**（R20）：`skills/unit-kernel/SKILL.md` 新增 `## 方案卡人话标准` 节（锚 `#方案卡人话标准`），写死四件、3–5 句白话、无未解释内部编号、不拿读数当方案、主会话发出前检查与不合格退回，并给一正一反例；五支（decision-maker、phase-maker、task-maker、spec-maker、run-phase）各留一句指针，不复制正文；`skills/spec-maker/SKILL.md` 第 10 步删「读数带命令」，改为「读数只进证据指针或未验行」。
- **验收落点**：`tests/contract/p7-unit-minimum-line.test.mjs` 的 R20 两条断言；`07-selfcheck.txt` 的 R20 节。R20 不新增运行时检查器、负例、阶段或第二套账。

## Appendix F-dup2 — R21 逐包收敛多包并行（run-phase 实施追加）

- **R21 原话与意图**：逐包收敛多包并行。原问题是 small 路线与 run-phase 仍写「同一时刻只派一个执行子代理、上一张卡未回件前不派下一个」，把多包并行挡在单包串行后面。
- **FR-P7-010**（R21）：small 第 78/144 行与 `small/steps.json` 第 5 步删除单包串行限制，改为内核 R2：写集不相交可并行、最多三包在途、相交才串行；`skills/run-phase/SKILL.md` 新增「多 Phase 并行：按写集相交判」，沿用现有 `P2/T009 — the one pair check`，不新增机器门、不放宽写集检查、不砍审查与陌生人回放；每包记起止与总墙钟，只观察不设硬门。
- **验收落点**：`tests/contract/p7-dispatch-routes.test.mjs` 的 R21 断言；small 与 run-phase 的独立测试回归。

## Appendix G — R22 共享文件由主会话预写并唯一维护（run-phase 实施追加）

- **R22 原话与意图**：共享文件由主会话预写骨架并唯一维护；四支不再直接写 `spec.md`/`phases/index.md`，只交自己的 Phase 卡与增量草案；所有包收敛后主会话按包顺序串行合并，失败保旧件。
- **FR-P7-011**（R22）：内核新增 `## 共享文件写主`（锚 `#共享文件写主`）：派发第一个包子代理之前，主会话先写 `spec.md` 包节标题占位与 `phases/index.md` 索引行占位；decision-maker、spec-maker、task-maker、phase-maker 只交自己的 Phase 卡与 `spec-delta`/索引行草案，不改共享文件；收敛后主会话按包顺序串行合并，有顺序、可读回、失败保旧件；不用加锁让子代理继续写共享文件，主会话不替子代理写 Phase 卡内容。四支各留一句指针。
- **验收落点**：`tests/contract/p7-dispatch-routes.test.mjs` 的 R22 断言；spec-maker 第 10 步与 phase-maker 第 7 步的产物改为索引行草案。

## Appendix H — 包 4 增量：小改动审查与收敛质量（R6、R7、R11、R14、R23）

# 包 4 规格增量草案：小改动审查与收敛质量（R6、R7、R11、R14）

> 本件是包 4 的规格增量**草案**，暂放任务证据区，**不直接写 `spec.md`**：按 R22，`spec.md` 由主会话单写主串行并入。
> 并入前读者按本件判包 4；并入后本件只作原件，不再另立第二份判据。
> 读者：包 4 实施者、独立审查者、包 1–3 的下一位作者、流程维护者。

本增量只覆盖 R6、R7、R11、R14；不改包 5 的 R9/R10 判据、包 6 的 R8/R12/R13/R15 判据、包 7 的 R16–R22 判据，不改 `skills/spec-maker/SKILL.md`（P5 写主）。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：小改动第 3/4 步不再出现旧薄收敛与 decision-maker 派发；从调研收敛、写规格到设计 Phase，由同一个 spec-maker 实例做完。
- **用户结果二**：小改动每个单元都必须有真实外部独立审查；不可用只记 `unavailable`，不记通过，不能省成同源；设计侧与实施侧各按自己的既有步骤，不新增审查轴。
- **用户结果三**：方向审归 task-breakdown 第 9 条，异源审归 spec-maker 第 6 步；换任务类型不增不减。
- **用户结果四**：删矛盾句与重复句，不加负例、不加检查器；写集相交检查与最多三包在途保留。

怎么算通过：AC-P4-001 至 AC-P4-007 四件齐；`small` 第 3/4 步零 decision-maker；根/内核去 interim 与旧轻档；两处审查归属可 grep；删减前后对照可读；写集相交拒绝与并行上限仍绿；本单元双路审、陌生人回放、机械自检、人话卡与复盘各有原件。P1–P3 真实运行未取得，整链 AC 记 `incomplete`，不冒充通过。

## 为什么做，依据是什么？

### R6 原话与意图

- **原话**（`decision-log.md:159,166-170`）：「完整审查小改动流程所有问题并防止复发。意图：所有确认问题进入实施计划，正常入口能走通。」
- **根本问题**：只修本次暴露的错误，会让其它入口、步骤和测试里的同类缺陷留到下一次任务。
- **真被解决**：入口、分工、证据、审查、交接、成本和发布都被系统核对；确认的问题各有实施归属，正常路径能走通。
- **理解错的样子**：只修当前报错、只补一份经验总结，或为了少做工作删除审查和验证。

### R7 原话与意图

- **原话**（`decision-log.md:160,172-176`）：「四单元派发按任务判定，口径与质量最低线统一。意图：派发不再固定给 decision-maker，四个单元同类任务得到同类质量。」
- **根本问题**：六类派发只写给 decision-maker，另外三个单元各引不同阶段入口或根本没有口径；结果按当前是谁派活，而不是按任务要什么派活。P7 已修根派发节；包 4 的剩余现场是小改动第 3/4 步仍固定派 decision-maker。
- **真被解决**：小改动按任务派 spec-maker，不再固定 decision-maker；设计侧与实施侧的质量项不因小改动减件。
- **理解错的样子**：用户以为六类派发已覆盖所有单元，实际只覆盖 decision-maker；执行者以为引用了某节就等于接上口径。

### R11 原话与意图

- **原话**（`decision-log.md:161,178-182`）：「不靠负例或事后检查，正常流程能正常走通。意图：一条主路径，例外收一处，矛盾旧规则删掉。」
- **根本问题**：每次出问题就加规则、加负例、加检查，没人负责删；规则越多，正常路径越模糊、越自相矛盾。
- **真被解决**：每个环节有一条能照着走的主路径；例外收进一处；矛盾的旧规则被删掉；正常任务不需要现场裁决该信哪句。
- **理解错的样子**：继续用新负例、新检查器补洞；或把删减做成又一份清单。

### R14 原话与意图

- **原话**（`decision-log.md:162,184-188`）：「方向审查属 task-breakdown，异源审查属 spec-maker，不受任务类型影响。意图：方向审查写进 task-breakdown 必做步骤，异源审查写进 spec-maker 必做步骤，两条都不按任务类型增减。」
- **根本问题**：方向审查只在复杂路线有；异源审查被轻档豁免；质量项按类型分档，等于轻档降质。
- **真被解决**：方向审查写进 task-breakdown 的必做步骤；异源审查写进 spec-maker 的必做步骤；两条都不按任务类型增减。
- **理解错的样子**：把方向审查当复杂路线专属；把异源审查当按风险补盲可以省。

## 当前坏在哪

| 缺口 | 现场字节（2026-12-06T23:50 读，基线 `af4dd907`，工作树含 P5/P6/P7 未提交改动） | 后果 |
| --- | --- | --- |
| small 第 3 步派 decision-maker | `workflows/make-decision/flows/small/SKILL.md:122`「本路线派 decision-maker 单元做薄收敛」；`:126`「谁补：decision-maker 单元」；`steps.json:45` 同句 | 小改动从第 3 步起就把收敛交给只在复杂路线使用的单元，与 R6/R7 相反 |
| small 第 4 步是薄收敛 | `small:128-136`；`steps.json:59-62` | 只保留「一张十一格卡＋一次冷读」，不做完整收敛；与本包要的「spec-maker 从收敛做到 Phase」相反 |
| 根路线表仍写 interim | `workflows/make-decision/SKILL.md:557`「目标态第 5 步派 spec-maker；第 3/4 步旧薄收敛是 interim，owner＝包 4」；`:575-576` 重复；`:589` 质量项表写「spec-maker（目标态）；第 3/4 步 interim 归包 4」；`:597` 六类派发时机写「small 第 4 步拆包完成后」 | 读者从根入口仍看到两套状态；新读者不知道哪句是当前 |
| 内核仍有旧小改动档 | `skills/unit-kernel/SKILL.md:191`「一张十一格卡＋一次冷读六问；不强制完整三角色或对抗九问」 | 只读内核的维护者仍会召回「小改动可少一轮独立视角」，与 R14 相反 |
| small 两路审缺「不可用不记 pass」与归属句 | `small:146-152` 有设计侧两路审，但只写「异源不可用记 unavailable 与 owner 与恢复条件」，没有写「不记 pass、不省成同源、不因小改动减质量项」，也没有写方向审归 task-breakdown 第 9 条 | 小改动仍可能把同源当两路、把不可用写成结论，或把方向审当本路线自选动作 |
| small 术语表旧定义 | `small:39-41`「十一格卡：decision-maker 包卡」「冷读六问」「缺口四件」 | 术语表本身把旧薄收敛的形状留在正文里，读者会按旧定义找 decision-maker |
| 测试仍锁旧形状 | `tests/contract/p4-unit-roles.test.mjs:54` 锁 small `thin-convergence` 派 decision-maker、`:289` 的 `P21_ROUTES` 小改动作 decision-maker；`p7-dispatch-routes.test.mjs:103-104` 锁 interim、`:150-157` 锁 small 第 4 步 decision-maker | 只改正文不改测试必红；改测试也必须同批 |

## 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P4-001 | small 第 3/4 步当前派 decision-maker，第 5 步派 spec-maker；第 4 步是 `thin-convergence` | verified | `small:122,126,128-136,142`；`steps.json:45,59-62`；2026-12-06T23:50 读 |
| PFACT-P4-002 | 根路线表/小改动块/质量项表/六类时机共 4 处仍写 small interim 或「第 4 步拆包完成后」 | verified | `root:557,575-576,589,597`；`grep -c interim root` = 3 |
| PFACT-P4-003 | 内核三档写作规模的小改动档仍写「一张十一格卡＋一次冷读六问；不强制完整三角色或对抗九问」 | verified | `kernel:191`；`grep -c '一张十一格卡＋一次冷读' skills/unit-kernel/SKILL.md` = 1 |
| PFACT-P4-004 | 方向审已在 task-breakdown 第 9 条（P6 交付），异源审已在 spec-maker 第 6 步（P5 交付）；small 第 5 步只引用设计侧两路审 | verified | `skills/task-breakdown/SKILL.md` 第 9 条；`skills/spec-maker/SKILL.md` 第 6 步；`small:146-152` |
| PFACT-P4-005 | 三处测试锁旧 small 形状：`p4-unit-roles:54,289`、`p7-dispatch-routes:103-104,150-157` | verified | 原文；2026-12-06T23:50 读 |
| PFACT-P4-006 | 写集相交拒绝与最多三包在途已有真实测试：`phase-write-set-overlap.test.mjs`、`p7-dispatch-routes.test.mjs:243-270` | verified | 原文；测试文件存在 |
| PFACT-P4-007 | P1/P3 已有设计卡但未实施，P2 仍是停止的旧稿；三者都没有真实运行回执，整链验收输入未取得 | verified | `phases/P1-*`、`P2-*` 卡头；`phases/index.md` 头部；`phases/P3-*` 不存在 |
| PFACT-P4-008 | `skills/spec-maker/SKILL.md:50-51` 仍写「小改动第 5 步派本实例」和「第 3/4 步旧薄收敛仍在，由包 4 删除」 | verified | 原文；P5 写主 |
| 假设 H-P4-001 | 小改动保留 7 步，只换第 3/4 步作者与内容，不删步骤号；判据是「删旧薄收敛与 decision-maker 派发」，不是「删路线步骤」 | 假设 | 用户原话与 R6；推翻条件＝用户明确要求删步骤号或改步数 |

## 做成什么样（FR）

- **FR-P4-001**（R6/R7）小改动第 3/4 步由 spec-maker 承接，删薄收敛与 decision-maker：`workflows/make-decision/flows/small/SKILL.md` 第 3 步的「本路线派谁」「谁补」改为 spec-maker 实例（`skills/spec-maker/SKILL.md` 第 3 步调研收敛）；第 4 步 `thin-convergence` 改名 `convergence`，产物改为「本包完整十一格卡（含配套与影响）＋11 行『格→FR→AC』映射」，删「一张卡＋一次冷读」「不做完整三角色、不强制对抗九问」「缺口四件」旧例外；第 4 步只留「未定轴交第 5 步澄清」；第 5 步「分包完成后派 spec-maker」改为「第 3、4 步的同一 spec-maker 实例接着写 spec 增量与逐张 Phase 卡」。**拆包位置不另立**：仍在第 2 步按 `skills/task-breakdown/SKILL.md` 做完（含第 0 条意图翻译与第 9 条方向审），第 3 步只在第 2 步拆包与方向审完成后才派 spec-maker；第 3/4/5 步是同一实例，不说「第 5 步才派」。`workflows/make-decision/flows/small/steps.json` 第 3 步「谁补」、第 4 步 `step_slug`/`method_anchor`/`observable_result`/`completion_evidence` 同批改；**第 4 步 `completion_evidence` 只放十一格卡与 11 行映射（加 facts），不放两路审原件**——两路审的对象是第 5 步写出的规格增量，按 spec-maker 第 6 步在第 5 步声明，避免第 4 步要求一个还不存在的规格。**收敛清单该包块保留两行**「当前方案卡」与「当前冷读」：当前冷读指向 spec-maker 第 6 步同源审查原件的冷读栏，原件须有六问与「六问全答出」，不另做一次独立冷读；`tools/cli/check-stage-steps.mjs` 的 light-route 判据不改。slug 改名会牵动三个真实消费者：`workflows/make-decision/step-consumer-design.md` 的 small 第 4 行、`tests/contract/p6-small-method-flags.test.mjs` 的七步 slug 数组、`tests/fixtures/light-route-controlled/tasks.json` 的路线步骤；三者同批改并加入写集。测试 `p4-unit-roles`、`p7-dispatch-routes`、`make-decision-flows`、`p6-small-method-flags` 同批对齐；p4-unit-roles 的 normal `write-light-materials` 分支不套到 small（small 没有该步骤），small 单独断言第 3/4 步作者与 slug。**不删步骤号、不改 7 步**；不新增检查器或负例。
- **FR-P4-002**（R7/R6）根入口与内核去 interim、去旧轻档：`workflows/make-decision/SKILL.md` 四路线表小改动行删「目标态」「interim」与「owner＝包 4」，改为「7 步；第 3 步起同一 spec-maker 从调研收敛做到 Phase（作者链与产物只读 `workflows/make-decision/flows/small/SKILL.md` 第 3/4/5 步）；不派 decision-maker」；小改动块删 `:576` 的 interim 行，改为同一作者槽；四项质量项表小改动列写「spec-maker 同一实例（第 3 步起）」；六类派发时机写「普通第 4 步；小改动第 2 步拆包与第 9 条方向审完成后，第 3 步派 spec-maker」——第四处也要删掉「第 4 步拆包完成后」。`skills/unit-kernel/SKILL.md:191` 的小改动档删「一张十一格卡＋一次冷读」「不强制完整三角色」，改为「与普通档同形；两路审与方案卡人话标准只读 `skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；质量项不因路线减件」——只留指针，不重述 small 或 spec-maker 的完整规则（P-001）。
- **FR-P4-003**（R14）两处审查归属写进必做项，不随任务类型变：`small` 第 2 步补「按 `skills/task-breakdown/SKILL.md` 第 0–9 条做，含第 9 条方向审的 `ref`＋`sha256` 原件；方向审在拆包结果展示后、交每包人话卡前完成」，`steps.json` 第 2 步 `completion_evidence` 加 `quality/evidence/breakdown/`；`small` 第 5 步补「先定稿规格增量并完成两路审，再写第一张 Phase 卡」，并补三句：①方向审不在本路线另设，按 task-breakdown 第 9 条在拆包后执行；②异源审按 `skills/spec-maker/SKILL.md` 第 6 步；③两条都不因小改动或任务类型增减；异源不可用记 `unavailable`，不记 pass，不省成同源。`workflows/make-decision/SKILL.md` 四项质量项表前补一句「在 spec-maker 服务的普通/小改动路线上，方向审与异源审的归属按 R14；复杂/规划各按自己的审查节，不因小改动减件；路线只决定步骤多少，不决定质量项有无」。不改 task-breakdown 第 9 条与 spec-maker 第 6 步正文（P6/P5 已交付），只加 small/根的落点句。
- **FR-P4-004**（R11）做减法，不加负例/检查器：删 `small:39-41` 三条旧术语定义，改为一句「十一格卡、两路审与方案卡人话标准只读 `skills/unit-kernel/SKILL.md` R6、`skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；本文件不复述」；删 `small` 第 3/4 步重复的薄收敛/冷读/缺口四件事；删根三处 interim；删内核小改动档旧形状；删后逐条在它声称的步骤 `grep` 到同一规则，grep 不到就停删并记缺口，不造空指针。不新增规则、负例、检查器、阶段或第二套账。删前删后 `wc -l` 与 `grep -c` 读数落 `08-selfcheck.txt`。
- **FR-P4-005**（R7/R11）保留写集相交检查与并行上限：`skills/unit-kernel/SKILL.md` R2 与 `tests/contract/phase-write-set-overlap.test.mjs` 不改；`small` 并发段与 `run-phase` 的「最多三包在途」不改；本包只回归 `phase-write-set-overlap` 与 `p7-dispatch-routes` 的 R21 断言，证明删减没有把相交拒绝或并行上限删掉。不加新门、不放宽写集判据。
- **FR-P4-006**（R6）小改动整链走通一次：在 P1–P3 真实交付后，用一次真实小改动任务走：入口选择 → 意图翻译与用户确认拆包 → task-breakdown 第 9 条方向审 → spec-maker 逐包从收敛做到 Phase（第 3/4/5 步同一实例）→ spec-maker 第 6 步同源＋异源两路审 → 用户逐卡确认 → run-phase 实施（第 8 步独立审查与独立测试）→ 逐 AC verdict/disposition/index → 收口。外部审查必须：不同来源家族、必填材料齐、真实终态 `completed` 且 `parse_outcome=ok`、每条发现四态处置；同源、失败回件、未处置发现都不算。P1–P3 未交付前本 AC 记 `incomplete`，owner＝主会话/包 1–3 作者，恢复条件＝P1–P3 真实交付并留回执；不把「设计卡完成」写成「整链通过」。
- **FR-P4-007**（R6/R14）本单元交付与双路审：`spec-delta.md`（本件）、`phases/P4-smallflow-quality.md`、索引行草案三者可读；同源原件（独立上下文）一份＋异源 `review --action=record` 原件一份，含 `provider_results`、逐路状态与覆盖；每条 finding 四态处置；陌生人首步回放原答；机械自检；人话卡四件＋3–5 句白话；单元复盘。写集外文件不改；`spec.md`、`phases/index.md`、`decision-log.md` 正文不写；生产代码本轮不改（Phase 卡列实施写集，由后续 run-phase 做）。**spec-maker 第 50–51 行的定向修复清单必须可读并交 P5 写主**（`change-request-spec-maker.md`）；P5 未改前 AC-P4-007 记 `incomplete`，不拿「small 已删」当「spec-maker 已对齐」。

## 十一格到 FR/AC 映射（逐格）

| 格 | FR | AC | 转换说明 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P4-001、002、003、004、005 | AC-P4-001、002、003、004、005 | 结果句拆成小改动作者、根/内核、审查归属、减法、写集/并行五条 |
| 对应需求 | FR-P4-001 至 007 | AC-P4-001 至 007 | 每条回指 R6/R7/R11/R14 |
| 现状缺口 | FR-P4-001、002、003、004 | AC-P4-001、002、003、004 | 七处缺口各一条可 grep/可跑判据 |
| 方案与取舍 | FR-P4-001 至 005 | AC-P4-001 至 005 | 选定方案逐条落 FR；被否替代见方案节 |
| 边界 | FR-P4-006、007 | AC-P4-006、007 | 整链边界与交付边界各一条 |
| 数据与状态 | FR-P4-001、003、006 | AC-P4-001、003、006 | 作者槽、审查归属、整链前置状态 |
| 验收 | FR-P4-001 至 007 | AC-P4-001 至 007 | 验收格即 AC 表，11 格每格至少一条 FR/AC |
| 风险与回退 | FR-P4-004、005、006 | AC-P4-004、005、006 | 回退点写进 Phase 卡的风险节 |
| 未决 | FR-P4-003、006、007 | AC-P4-003、006、007 | 第 2 步方向审/第 5 步审时、P1–P3、spec-maker 定向修复、provider |
| 白话复述 | FR-P4-001 至 007 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-P4-001、002、004、007 | AC-P4-001、002、004、007 | 测试、路线表、删减、交付同批 |

## 方案与取舍

### 方案 A：删旧薄收敛、同一 spec-maker 从收敛做到 Phase、根/内核同批去 interim（选定）

- 做法：small 第 3/4 步换作者与内容；第 5 步同一实例续写；根四路线表/质量项表/六类时机与内核小改动档同批改；三处测试同批对齐；只删重复/矛盾句，不加负例或检查器。
- 代价：同批改 4 个正文/步骤文件与 3 处测试；small 第 4 步的旧冷读形状被删，读者要改按完整十一格与两路审准备；P5 的 spec-maker 第 50-51 行需另交定向修复。
- 收益：小改动只有一条作者链；外部审查不再被轻档豁免；根/内核不再召回旧形状；删减可读数。

### 方案 B：只删「薄收敛」字样、保留 decision-maker 派发（被否）

- 做法：把 `thin-convergence` 改名为 `convergence`，正文仍派 decision-maker。
- 为什么不用：同一段仍是旧作者，R6/R7 未解决；`p4-unit-roles` 仍会锁 decision-maker，等于只改标题。
- 代价：少改两处，但下一轮仍要重做。

### 方案 C：只改 small 正文，不改根路线表与内核（被否）

- 做法：small 第 3/4 步改为 spec-maker，根/内核保持 interim 与旧轻档。
- 为什么不用：只读根或内核的读者仍会召回旧形状；下一轮复发，正是 R11 说的「规则只加不删」。
- 代价：少改两份正文，但留下两个权威。

### 方案 D：新增检查器或负例保证零 decision-maker（被否）

- 做法：加一个脚本/测试专门扫 small 里的 decision-maker，或加一条「不许」规则。
- 为什么不用：违反 R11 的「不新增负例、不新增机器门」；`grep` 与既有测试已能判，不需要第二套控制面。
- 代价：看似更硬，实际上多一个要维护的检查器。

### 方案 E：合并四单元技能（被否）

- 做法：用一份单元技能统一 decision-maker、phase-maker、task-maker、spec-maker。
- 为什么不用：R7 要的是派发按任务判定与质量最低线一致，不是合并；合并会丢四单元的专业判据。
- 代价：表面统一，实际降低可执行性。

## 实现设计（全局权威）

### 任务顺序（实施者先看这一张）

| 顺序 | 任务 | 先改什么 | 验法 | 停手条件 |
| --- | --- | --- | --- | --- |
| 1 | T001 | small SKILL 第 3/4/5 步＋steps.json＋三处测试；slug 改名的 3 个消费者（step-consumer-design、p6-small-method-flags、light-route fixture）同批 | `vitest p4-unit-roles p7-dispatch-routes make-decision-flows p6-small-method-flags` | 仍派 decision-maker、仍保留薄收敛、steps.json 与正文不一致、删测试求绿 |
| 2 | T002 | 根四路线表/小改动块/质量项表/六类时机＋内核小改动档 | `vitest p7-dispatch-routes make-decision-flows` | 仍有一处 interim、内核仍写旧轻档、六类时机仍写第 4 步 |
| 3 | T003 | small 第 2 步（第 0–9 条含方向审）＋第 5 步（先规格与两路审、再 Phase）＋根质量项表一句 | `vitest p7-dispatch-routes p5-review-order` | 方向审仍在 small 另设、审时晚于第一张 Phase 卡、异源审按类型增减 |
| 4 | T004 | small 术语表旧定义、残留重复句；`make-decision-flows` 正向指针断言 | `vitest make-decision-flows p4-unit-roles` | 删掉两路审/写集/并行、锚断、新增检查器/负例 |
| 5 | T005 | 只读回归写集相交/并行上限；P1–P3 交付后跑整链 | `vitest phase-write-set-overlap p7-dispatch-routes` | 相交被放宽、并行上限被删、P1–P3 未交付却写整链通过 |
| 6 | T006 | 收口核对，不改生产文件 | 六组合同测试＋`run-checks`＋`markdownlint` | 任一红未归因、原件缺、异源 unavailable 记 pass |

### 代码锚点

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `workflows/make-decision/flows/small/SKILL.md` | `:39-41` 旧术语；`:116-126` 第 3 步派 decision-maker；`:128-136` 薄收敛；`:142` 第 5 步派 spec-maker | 第 3 步作者改 spec-maker；第 4 步改 `convergence` 完整十一格＋映射；第 5 步同一实例；术语表改一句指针；第 5 步两路审补归属与 unavailable | 小改动执行者、主会话、审查者 |
| `workflows/make-decision/flows/small/steps.json` | 第 3 步 `:45` 谁补 decision-maker；第 4 步 `:59-62` `thin-convergence` | 第 3 步改 spec-maker；第 4 步 slug/锚/结果/证据改为 `convergence`＋十一格＋11 行映射（不放两路审；两路审在第 5 步） | 步骤投影、`p4-unit-roles`、`p7-dispatch-routes` |
| `workflows/make-decision/SKILL.md` | `:557` 小改动行 interim；`:575-576` 小改动块 interim；`:589` 质量项表 interim；`:597` 六类时机「第 4 步」 | 四行改目标态；删 interim；质量项表写 spec-maker 第 3 步起；两处审查归属一句 | 四条路线主会话、四单元执行者 |
| `skills/unit-kernel/SKILL.md` | `:191` 旧小改动档「一张十一格卡＋一次冷读」 | 改为「与普通档同形」并只指 spec-maker 第 6 步与内核 `#方案卡人话标准`；来源与代价去旧轻档，不重述完整规则 | 卡作者、审查者、流程维护者 |
| `tests/contract/p4-unit-roles.test.mjs` | `:54` small `thin-convergence` 派 decision-maker；`:289` `P21_ROUTES` small→decision-maker | 改为 `convergence`＋spec-maker；`P21_ROUTES` small→spec-maker | CI |
| `tests/contract/p7-dispatch-routes.test.mjs` | `:103-104` interim；`:150-157` small 第 4 步 decision-maker | 小改动行改为目标态、small 第 4 步 author 改 spec-maker；保留方向审/异源审断言；零 interim 由 selfcheck grep 判 | CI |
| `tests/contract/make-decision-flows.test.mjs` | small 块锁 7 步与第 4 步「方案/替代/验收/后果」 | 保留 7 步与四词；补第 3/4 步作者是 spec-maker、第 4 步 slug 是 `convergence` 的正向断言；零 decision-maker/零旧术语由 selfcheck grep 判，不写成新的否定断言 | CI |
| `workflows/make-decision/step-consumer-design.md` | `:35` small 第 4 行的 slug 键 `thin-convergence` | 改为 `convergence`，描述改为「完整十一格＋映射；两路审在第 5 步」 | 步骤消费设计读者、P4/P6 作者 |
| `tests/contract/p6-small-method-flags.test.mjs` | `:53` 七步 slug 数组含 `thin-convergence` | 改为 `convergence` | CI |
| `tests/fixtures/light-route-controlled/tasks.json` | `:16` 路线步骤含 `thin-convergence` | 改为 `convergence` | 受控路线 fixture 与测试 |

### 接口与失败语义

- **小改动作者槽**：拆包与方向审仍在第 2 步（task-breakdown 第 0、9 条）；第 3 步起同一 spec-maker 实例，第 3 步调研收敛，第 4 步完整十一格＋映射，第 5 步规格与 Phase；不再有上游十一格卡，也不派 decision-maker。
- **外部审查**：设计侧按 spec-maker 第 6 步（同源＋异源，同批、互不看发现）；实施侧按 run-phase 第 8 步（独立审查与独立测试）。异源不可用记 `unavailable`＋owner＋恢复条件，不写「跳过」、不记 pass；同源冒异源判失败。
- **方向审**：只在 task-breakdown 第 9 条，拆包结果一次完整展示之后、交每包人话卡之前；small 不另设。
- **减法边界**：删重复/矛盾句不删真实判据；每条被删规则在它声称的步骤仍能 `grep` 到；grep 不到就停删记缺口。
- **失败语义**：small 第 3/4 步仍有 decision-maker；仍保留「一张卡＋一次冷读」；根/内核仍写 interim 或旧轻档；异源不可用记 pass 或省成同源；方向审/异源审按任务类型增减；写集相交被放宽；新增检查器/负例——均判对应 AC 未完成。

### 需求到任务追踪

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R6 | FR-P4-001 | AC-P4-001 | P4 | ORACLE-P4-SMALL-AUTHOR | small 第 3/4 步 spec-maker，无薄收敛/decision-maker |
| R7 | FR-P4-002 | AC-P4-002 | P4 | ORACLE-P4-ROOT-KERNEL | 根/内核去 interim 与旧轻档 |
| R14 | FR-P4-003 | AC-P4-003 | P4 | ORACLE-P4-REVIEW-OWNER | 方向审归 task-breakdown、异源审归 spec-maker |
| R11 | FR-P4-004 | AC-P4-004 | P4 | ORACLE-P4-SUBTRACT | 删矛盾/重复句，不加负例/检查器 |
| R7、R11 | FR-P4-005 | AC-P4-005 | P4 | ORACLE-P4-WRITESET | 写集相交拒绝与并行上限保留 |
| R6 | FR-P4-006 | AC-P4-006 | P4 | ORACLE-P4-WRITESET（与卡 T005 同绑；本任务无 ORACLE-P4-CHAIN 定义） | 小改动整链走通；P1–P3 未取得记 incomplete |
| R6、R14 | FR-P4-007 | AC-P4-007 | P4 | ORACLE-P4-DELIVERY | 本单元交付与双路审 |

### 全局验证策略

1. 合同测试：`npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/phase-write-set-overlap.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-review-order.test.mjs`。
2. 材料检查：`node tools/cli/run-checks.mjs --material-root <任务材料根> --stage=make-decision`；期望不再因本卡新增结构错；`spec.md` 未并入本增量与 P6/P7 增量前的 FR/AC 覆盖红按具名缺口记 owner（主会话串行并入）。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：`node tools/cli/stage-runtime.mjs review --action=record`，身份 `unit=spec-maker`、`surface=unit/spec-maker`、`stage=make-decision`、`review_track=detail`；材料 `{spec_increment, convergence_card, intent_translation, route}`；原件落任务根 `quality/reviews/`，逐路状态与 `provider_results` 可读。
5. 陌生人回放：只给 P4 卡与真实输入，答内核五问；原答不改写。
6. 删减读数：`small SKILL`、`small steps.json`、`root`、`kernel` 的改前/改后 `wc -l` 与关键 `grep -c`。

## Appendix A — 包 4 唯一验收权威（草案）

每条 AC 四件：通过条件、失败条件、反例、证据。

- **AC-P4-001** small 第 3/4 步零 decision-maker、无薄收敛
- **AC-P4-002** 根入口与内核去 interim、去旧轻档
- **AC-P4-003** 方向审归 task-breakdown、异源审归 spec-maker，不随任务类型变
- **AC-P4-004** 做减法：删矛盾/重复句，不加负例/检查器
- **AC-P4-005** 写集相交仍拒绝、并行上限保留
- **AC-P4-006** 小改动整链走通一次（P1–P3 未取得记 incomplete）
- **AC-P4-007** 本单元交付与双路审

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P4-001 small 作者与薄收敛 | `small` 第 3 步「本路线派谁」与「谁补」点名 spec-maker；第 4 步 slug 为 `convergence`，产物含完整十一格卡＋11 行映射；收敛清单保留「当前方案卡」「当前冷读」两行，当前冷读指向 spec-maker 第 6 步同源审查原件；第 5 步写「第 3、4 步同一 spec-maker 实例」；`steps.json` 与 3 个 slug 消费者（step-consumer-design、p6-small-method-flags、light-route fixture）同步；`p4-unit-roles`、`p7-dispatch-routes`、`make-decision-flows`、`p6-small-method-flags` 绿 | 第 3/4 步仍出现 decision-maker；仍保留薄收敛/一次冷读；第 5 步仍写「分包完成后派 spec-maker」；步骤表与正文不一致；测试未同批改 | 只把 `thin-convergence` 改名、首句仍派 decision-maker → `p4-unit-roles` 红；只改正文不改 steps.json → `p7-dispatch-routes` 红 | small 第 3/4 步作者槽 `grep -c 'decision-maker'` = 0（整文件允许一句「不派 decision-maker」）；`grep -c '薄收敛'` = 0、`grep -c '一张卡＋一次冷读'` = 0；测试输出；diff |
| AC-P4-002 根/内核去 interim | 根四路线表小改动行、 小改动块、质量项表、六类时机四处不再写「目标态/interim/owner＝包 4」，并写 spec-maker 第 3 步起；内核小改动档改为完整十一格＋同源/异源两路审，不再写「一次冷读」「不强制完整三角色」；`p7-dispatch-routes` 绿 | 仍有一处 interim；只改路线表不改内核；内核仍写旧轻档；六类时机仍写第 4 步 | 三处改两处、留 `:576` interim → `p7-dispatch-routes` 的 interim 断言红 | `grep -c interim root` = 0；`grep -c '一张十一格卡＋一次冷读' kernel` = 0；测试 |
| AC-P4-003 两处审查归属 | small 第 2 步写「按 task-breakdown 第 0–9 条，含第 9 条方向审 ref＋sha256」，steps.json 第 2 步 completion_evidence 加 `quality/evidence/breakdown/`；small 第 5 步写「先定稿规格增量并完成两路审，再写第一张 Phase 卡」，并写「方向审按 task-breakdown 第 9 条；异源审按 spec-maker 第 6 步；不因小改动/任务类型增减；异源不可用记 unavailable、不记 pass、不省成同源」；根质量项表前有一句同义句，并写明复杂/规划各按自己的审查节；`p7-dispatch-routes` 断 small 方向审指 `skills/task-breakdown/SKILL.md` 第 9 条、异源审指 `skills/spec-maker/SKILL.md` 第 6 步 | 只在表里写、正文没有；方向审在 small 另设一步；异源审可用同源替代；按任务类型删减质量项 | 把「方向审」写成 small 第 5 步自派、不指第 9 条 → 测试红 | `grep -n` small 第 5 步；根质量项表；测试 |
| AC-P4-004 做减法 | 删前删后 `wc -l` 与关键 `grep -c` 可读；`small` 删 3 条旧术语、薄收敛/冷读/缺口四件重复；根删 3 处 interim；内核删旧轻档；测试只补「新指针句在场」的正向断言，零旧术语由 selfcheck grep 判；被删规则在对应步骤仍 `grep` 到；没有新增负例/检查器/阶段/第二套账；`markdownlint` 0 | 只删字不改矛盾；删掉两路审/写集/并行；删后锚断；新增检查器/负例；拿「已删」当读数 | 删掉 small 第 5 步两路审段 → 「两路审」grep 不到 → 停删记缺口，判该条未完成 | 删前删后读数；`git diff`；`markdownlint`；被删规则 grep |
| AC-P4-005 写集/并行保留 | `phase-write-set-overlap.test.mjs` 的「写集相交且无先后」仍被具名拒绝；`p7-dispatch-routes.test.mjs:243-270` 的「最多三包在途」「写集相交才串行」「P2/T009 — the one pair check」仍在且绿；本包未改这两处检查 | 相交被放宽；并行上限被删；改成「只要不相交就无限并行」；删测试求绿 | 把 `phase-write-set-overlap` 的相交拒绝改成放行 → 该测试红 | 测试输出；两段正文 `grep`；diff |
| AC-P4-006 整链走通 | P1–P3 真实交付后，一次真实小改动任务从入口走到收口；外部审查不同来源家族、材料齐、真实终态 `completed` 且 `parse_outcome=ok`、每条发现四态处置；逐 AC verdict/disposition/index；用户确认与返工/卡点/成本原件齐 | P1–P3 未交付却写整链通过；同源冒异源；失败回件/未处置发现算通过；只跑设计侧不跑实施侧 | 只跑 spec-maker 设计侧、不跑 run-phase 实施侧 → 整链 AC 未完成 | 逐步骤回执；review JSON；verdict/disposition/index；用户原答 |
| AC-P4-007 交付与双路审 | `spec-delta.md`、P4 卡、索引行草案可读；同源＋异源原件含 `provider_results`、逐路状态与覆盖；异源整体 `status=completed` 且 `parse_outcome=ok` 时才算双路审通过，`incomplete`/`unavailable` 记 incomplete、不记 pass；每条 finding 四态处置；陌生人原答；`08-selfcheck.txt`；人话卡四件＋3–5 句白话；复盘；写集差集只含允许文件 | 任一件缺；异源 unavailable 记 pass；同源冒异源；卡面无四件；复盘缺；写了 `spec.md`/`index.md`/`decision-log.md` 正文；本轮改了生产代码 | 只写「审查通过」不给原件 → 判失败；把 P5/P6/P7 既有改动算成本轮写入 → 判失败 | 路径；review JSON；disposition；原答；selfcheck；reflection；diff |

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p4-unit-roles.test.mjs` | AC-001 | 改第 54 行 small 断言为 `convergence`＋spec-maker；`P21_ROUTES` small→spec-maker |
| `p7-dispatch-routes.test.mjs` | AC-001、002、003 | 删 interim 断言；第 4 步改 spec-maker；保留 direction/hetero 断言并补 small 第 5 步两句 |
| `make-decision-flows.test.mjs` | AC-001、AC-004 | 保留 small 7 步与第 4 步四词；补第 3/4 步作者是 spec-maker、第 4 步 slug 是 `convergence` 的正向断言；零 decision-maker/零旧术语由 `08-selfcheck.txt` 的 `grep -c` 计数判，不写成新的否定测试断言 |
| `phase-write-set-overlap.test.mjs` | AC-005 | 不改；回归写集相交拒绝 |
| `p5-route-attribution.test.mjs`、`p5-review-order.test.mjs` | AC-002、003 | 不改；回归复杂路线不派 spec-maker、审查顺序 |
| `run-checks` / `markdownlint` | AC-004、007 | 材料与文本 |

## 风险与未决

- **风险 1**：只改 small 不改根/内核，读者仍召回旧形状。恢复＝按 AC-P4-002 的 grep 逐处核；回退点＝T001/T002 各自独立提交。
- **风险 2**：删减过度，把两路审/写集/并行删掉。恢复＝AC-P4-003/005 的断言与既有测试；被删规则在对应步骤 grep 不到就停删。
- **风险 3**：改 small 步数/步骤表后旧测试仍锁旧形状。恢复＝同批改三处测试，不删测试求绿。
- **风险 4**：把 P1–P3 未运行写成整链通过。恢复＝AC-P4-006 记 `incomplete`，owner 与恢复条件写清。
- **未决 1**：P1–P3 真实运行未取得；owner＝主会话/包 1–3 作者；恢复条件＝P1–P3 真实交付并留回执。
- **未决 2**：`skills/spec-maker/SKILL.md:50-51` 仍写「小改动第 5 步派本实例」与「第 3/4 步旧薄收敛仍在」；owner＝P5 写主；恢复条件＝本包交定向修复清单，P5 在当前任务内重开一次定向修复与复验。
- **未决 3**：外部 provider 可用性未知；owner＝本单元审查执行者；不可用记 `unavailable`，不记 pass。
- **未决 4**：小改动整链的用户效果（返工、卡点、成本）未观察；owner＝用户/主会话；恢复条件＝P1–P3 后真实跑一次。
- **未决 5**：第 2 步方向审与第 5 步审时已写进 FR-P4-003；实施时若 `skills/task-breakdown/SKILL.md` 第 9 条无法在第 2 步落地（例如第 0 条与第 9 条被拆到不同步骤），停 T003，回本卡作者改落点；owner＝本卡作者；不把「正文写了」当「真实执行」。

## Appendix F-dup3 — 旧编号对照（合并保留）

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P4-001 | R6、R7 | small 第 3/4 步 spec-maker，删薄收敛/decision-maker |
| FR-P4-002 | R7、R6 | 根/内核去 interim、去旧轻档 |
| FR-P4-003 | R14 | 方向审归 task-breakdown、异源审归 spec-maker |
| FR-P4-004 | R11 | 做减法，不加负例/检查器 |
| FR-P4-005 | R7、R11 | 写集相交与并行上限保留 |
| FR-P4-006 | R6 | 小改动整链走通 |
| FR-P4-007 | R6、R14 | 本单元交付与双路审 |

## Appendix C — 配套与影响

- **配套调整**：small 正文与步骤表、根四路线表/质量项表/六类时机、内核小改动档、三处测试同批改。
- **配套迁移**：无。
- **配套移除**：small 第 4 步薄收敛形状、small 术语表三条旧定义、根三处 interim、内核旧小改动档。
- **影响范围**：小改动路线执行者与主会话、spec-maker 实例、所有引用 small 7 步与 `thin-convergence` 的测试与文档、审查者、任务证据链。

## 需求 23 补充（2026-12-07 用户新增，纳入包 4 实施）

- **原话与意图**：并行前除写集相交外，还要检查「测试与生成物依赖的共享文件」；被依赖文件改动时，后写者等前者落定后重读再跑测试；记录哪次是假红、原因与重跑时点；不新建检查器，也不为避红把所有包串行。
- **落地**：内核 R2 增加一句作为唯一正文（写集相交之外看依赖文件，后写者等前者落定后重读再跑，记录假红/原因/重跑时点，不全部串行）；`workflows/make-decision/flows/small/SKILL.md` 第 2 条与 `workflows/make-decision/SKILL.md` 多包并行段各留一句指针，不重述。不新增脚本、字段、测试文件或第二套账。
- **真实假红**：T001 首跑 `p6-small-method-flags` 红（`convergence 方法标志仍未知`），根因是 `workflows/make-decision/step-consumer-design.md` 仍声明 `thin-convergence`，而该测试读声明文件；先落定消费者再重跑，2026-12-07T00:40:03 绿。原件见 `08-selfcheck.txt` 的「假红记录」。
- **边界**：P4 卡 AC 仍为 001–007，不新增 AC；本条作为 R2 的并行前置说明与证据记录，由主会话并入 `spec.md` 时决定 FR/AC 编号。

## Appendix I — 包 2 增量：授权与恢复（R3）

- **AC-AUTH-001** 晚授权被拒、无消费件、动作未开始
- **AC-AUTH-002** 恢复五问在卡上且可被独立读者试填
- **AC-AUTH-003** 关闭读回缺项只停该动作
- **AC-AUTH-004** 动作先做后补授权被拒且留拒绝事实

# 包 2 规格增量草案（R-003：授权与恢复）

- 实例：`spec-maker-p2`
- 时点：2026-12-07T00:15+08:00
- 基线：`af4dd9079eec744761012f10ece7e041bfd09e7b`
- 状态：**草案，未写入 `spec.md`**。按 R22，`spec.md` 写主是主会话；本件交主会话串行并入，并入时作为 `Appendix P2-1`（锚点 `appendix-p2-1`）。包 1、5、6、7 判据不改。
- 覆盖：R-003（包 2，含 T004「动作先做、事后补授权」）；不覆盖包 1 的四类事实与交接、包 3 的真实试点、包 4 的派发、包 5 的 spec-maker、包 6 的 task-breakdown、包 7 的其它三单元。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：把授权时间调到消费之后，再走真实消费入口，会被明确拒绝；不产生新的消费记录，动作没有开始。不改授权记录本身，也不追溯改历史授权。**T004 进一步在动作入口记下动作开始时间，再比一次：授权创建晚于动作开始也拒绝；没有动作开始记录的动作只能记 `unverified`，不猜时间。**
- **用户结果二**：持续授权照旧可用——同一任务、同一分支、同阶段的 commit 授权跨提交复用；同一步骤重放返回原回执；没有阶段的普通授权仍严格匹配原提交。
- **用户结果三**：会创建、修改或删除持久状态的 Phase 卡必须答出恢复五问：谁拥有写入、旧数据与引用怎样保持完整、失败信号是什么、如何恢复、怎样证实回到可用。没有持久状态变更时写「不适用」加具体理由。**五问必答与演练是两个条件**：五问对所有持久状态变更必答；只有第 5 层最高风险动作（删除持久数据、外部通知、真实迁移）才另要隔离演练，没获准或没做就写「未演练」加负责人，不伪称做过。
- **用户结果四**：真正执行删除、归档、清理或改持久数据的人，在动作前读同一张卡的五问；缺一项只停那一个动作，不新写第二份五问，也不因此停掉其它安全工作。第 5 层动作另读演练原件。

怎么算通过：AC-AUTH-001 至 004 四件齐（通过、失败、反例、证据）；晚授权反例在真实临时 Git 仓库上跑出拒绝码、无消费件、动作未开始；动作先做、事后补授权的反例在动作开始时间早于 grant 创建时报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 并留拒绝事实；坏时间戳另报 `AUTHORIZATION_RECORD_INVALID` 且不写消费件；现有 23 条授权用例保持全绿；五问可被没参与写卡的人按一张样例卡试填，非第 5 层的持久写入也必须答五问。真实第 5 层演练本任务不发生，记不适用／未验，不写成通过。

## 为什么做，依据是什么？

### R-003 原话与意图

- **原话**（`decision-log.md:120`）：「授权先于动作，持久变更有恢复答案。」意图：错目标、错版本和晚授权被真实入口拒绝。
- **根本问题**（`:125`）：动作先做、授权后补，或只写可以恢复，会让错误版本、错误目标和破坏性数据变更失去最后保护。
- **真被解决**（`:126`）：正常授权入口在动作前核对范围、动作和当前提交；新建授权晚于消费会被拒且动作未开始；涉及持久状态时五问有据，最高风险只在获准隔离环境演练。
- **理解错的样子**（`:127`）：把持续授权变成每次重问，或反过来拿旧授权扩大目标；没有真实迁移却伪称做过恢复演练。
- **预期方案**（`:128`）：扩展现有授权记录与消费比较，复用现有恢复说明和真实入口做验证；没有最高风险动作就明确不适用。

### 当前坏在哪

| 缺口 | 现场字节（基线 `af4dd907`，读于 2026-12-07T00:00） | 后果 |
| --- | --- | --- |
| `consume` 无时间序比较 | `runtime/interface/git-authorize.mjs:670-765` 全程不比较 `grant.created_at` 与本次 `consumed_at`；`created_at` 只在 `record`（`:664`）写入、`records()`（`:610`）读入 | 授权可以事后补：动作做完再签一张时间更晚的授权，入口照样放行 |
| 真实反例可复现 | 本实例临时仓：grant 建后把 `created_at` 调到 +1 小时，`consume` 返回成功并写出 1 个 consumed 件（`06-time-order-repro.json`） | 错误版本、错误目标失去最后保护 |
| 动作入口不传开始时间 | `skills/stage-close/SKILL.md` §2／§6／§7 的动作入口与 `captureCommand`（`run-command.mjs:272-312`）已有 `started_at`，但 `consumeGitAuthorization`（`task-handle.mjs:118-119`）与 `consume` 都不接收它；「动作先做、随后补授权并消费」时时间序检查看不到动作开始 | 动作已经发生，T001 仍会放行；用户 2026-12-07 决定新增 T004 补这一条 |
| 无晚授权负例 | `tests/contract/narrow-tool-git-authorize.test.mjs` 324 行 23 条用例，`grep 'created_at\|consumed_at'` 0 命中 | 现有 23 条全绿不能证明时间序，只证明其它面 |
| 恢复五问未接 | `skills/spec-plan/templates/phase-template.md:936-942` 只有风险／回滚等字段；`grep '恢复五问'` 0 命中。现有「回滚五问」是回到基准、补偿做到、他人改动没动、失败原件还在、耗时不超时限，**不是**恢复五问 | 「可以恢复」仍是一句空话；旧数据完整性、失败信号与可用读回没有落点 |
| 关闭入口不读五问 | `skills/stage-close/SKILL.md:123-170` 的归档、删除与清理前确认只看交付／PR／图／待归档范围，不读 Phase 卡的五问 | 真正执行破坏性动作的人拿不到恢复答案 |
| 无第 5 层演练入口 | 本仓 `grep '恢复五问'` 在 skills 与 runtime 均 0 命中；research 002 `4.4` 记录 T05 删父表后外键悬空、服务拒启，只能用停服前快照整库恢复 | 恢复靠临场；演练与「怎样证实可用」没有判据 |

## 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P2-001 | `consume` 在选定 grant、核完身份后直接写 consumed 件，中间没有 `created_at` 比较 | verified | `git-authorize.mjs:670-765`；2026-12-07T00:00 读 |
| PFACT-P2-002 | 晚授权当前被真实入口接受：+1 小时创建的 grant 消费成功并写 1 个 consumed 件 | verified | `06-time-order-repro.json`；临时 Git 仓库 |
| PFACT-P2-003 | 现有授权合同测试 23 条全绿，且无晚授权用例 | verified | `npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs`；23 passed；`grep` 0 命中 |
| PFACT-P2-004 | 持续授权、同一步骤幂等、严格 HEAD 三条语义已有实现与用例 | verified | `git-authorize.mjs:722-757`；持续授权 `:143-160`；同一步骤幂等 `:77-96`；严格 HEAD `:97-106`；provenance `:225-236` |
| PFACT-P2-005 | Phase 模板没有恢复五问；现有回滚五问与恢复五问不是同一组 | verified | `phase-template.md:936-942`；`grep '恢复五问'`＝0 |
| PFACT-P2-006 | `stage-close` §6／§7 不读 Phase 卡五问，也不读演练原件 | verified | `stage-close/SKILL.md:123-170` |
| PFACT-P2-007 | 原案五问逐字为：谁拥有写入、旧数据与引用怎样保持完整、失败信号是什么、如何恢复服务、怎样证实回到可用状态；第 5 层要演练 | verified | `00-原则总纲.md:310-315`；`07-收口域.md:80` |
| PFACT-P2-008 | 本任务无真实持久数据删除／外部通知／真实迁移，第 5 层演练不发生 | verified | brief 边界；`decision-log.md:75`；`020-outline-skeleton.md:53` |
| PFACT-P2-009 | `spec.md` 当前 1029 行，无 P2 增量（`grep -c 'FR-AUTH\|AC-AUTH'`＝0） | verified | 2026-12-07T00:00 |
| PFACT-P2-010 | 旧 P2 卡 205 行，18:40 停止，卡头自写「未完成；输入未完成，不作为设计依据」 | verified | `phases/P2-authorization-recovery.md:1-3`；快照 `00-old-draft-snapshot.md` |
| PFACT-P2-011 | `decision-log.md` 实数 22 条需求、7 包；`:54`、`:75` 与 `spec.md:66,82,602` 仍写 19 条 | verified | `grep -c '^##### 需求'`＝22；`shasum`＝`fe6f45f2…` |
| PFACT-P2-012 | `skills/stage-close/SKILL.md` 当前未被 P1 实施修改，本包是设计期后写者 | verified | `git status --short` 无该文件；P1 卡自写 T001/T002 写 §1、§4 |

| PFACT-P2-013 | `captureCommand` 的 capture 回执已写 `started_at`／`ended_at`，可直接复用为动作开始时间，不必新增字段或账本 | verified | `runtime/interface/run-command.mjs:272,312`；2026-12-07T02:10 读 |
| PFACT-P2-014 | 用户 2026-12-07 决定：包 2 开工并新增「动作先做、事后补授权」检查（T004） | verified | lead 转达的用户决定；`decision-log` 包 2 未改正文 |

假设 **H-P2-001**：「时间比较可放在 `consume` 的新消费分支，不误伤 retry」——依据是 retry 分支在写新件之前直接返回原回执，不经过新消费路径。推翻条件＝实施时出现「同一 `step_id` 的合法重放仍被新比较拦住」的真实失败；届时把比较限制在 `appendRecord` 之前的新件分支并补用例，不放宽成「不比较」。

## 做成什么样（FR）

- **FR-AUTH-001**（R-003）新消费分支的时间序拒绝：`runtime/interface/git-authorize.mjs` 的 `consume` 在选定 grant、核完任务／分支／HEAD／外部 scope、`:755` `verifySelected();` 之后，在 `:756` `const publishWrite` 之前取一次 `consumedAt = new Date().toISOString()`（不要放在 `:758`，那是回调闭合；`:760` 构造 JSON 时复用同一值）。两个时刻都必须先解析成有限毫秒：`createdAtMs = Date.parse(grant.value.created_at)`、`consumedAtMs = Date.parse(consumedAt)`；任一不是有限数按 `AUTHORIZATION_RECORD_INVALID` 拒绝（grant 的非法 `created_at` 当前已由 `records()` 在 `:610-613` 以同一码拒绝，新分支不得绕过这道既有校验）。`createdAtMs > consumedAtMs` 时抛 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`，带 grant 路径、`created_at`、`consumed_at` 与一句「授权创建晚于本次消费，动作未开始」。被拒时**不写** consumed 件、不改 grant、不调用 `performWrite`。合法消费把同一个 `consumedAt` 写入 `consumed_at`，保证比较值与落盘值是同一时刻。`created_at` 与 `consumed_at` 相等按「不晚于」放行。**保证边界**：本检查证明「消费时授权已存在」，不证明「动作开始前授权已存在」；调用方必须按 `stage-close` §2 的次序先 consume 成功再执行动作。「动作先做、再补授权、最后 consume」的比较归 T004（FR-AUTH-004）：动作入口把已记录的 `started_at` 交给 consume；T001 不替代它。
- **FR-AUTH-002**（R-003）恢复五问进现有 Phase 卡：`skills/spec-plan/templates/phase-template.md` 的「怎么验证？」风险段（`:936-942`）追加一条「持久状态恢复五问」字段，五问逐字为（照原案 P32）：`谁拥有写入`、`旧数据与引用怎样保持完整`、`失败信号是什么`、`如何恢复服务`、`怎样证实回到可用状态`。每问写做法与当时原件。**必答范围**：本 Phase 会创建、修改或删除任何持久状态（数据库、外部存储、持久配置、仓库外文件等）时，五问必答，不能写「不适用」。**触发判法**：在本卡列出本 Phase 会写、删或迁移的持久对象；列出任一项即五问必答；列不出且确实没有持久状态变更，才写「不适用」＋具体理由。**演练是另一个条件**：第 5 层最高风险动作（删除持久数据、外部通知、真实迁移；原案 P30/P32）另要隔离演练，记录获准范围、失败注入与恢复后从原入口读回的已知结果；未获准或未做写「未演练」＋具名 owner＋恢复条件，不写「已演练」；未演练不等于该动作可执行。**与回滚五问的分界**：模板同段已有回滚五问（回到基准、补偿做到、他人改动没动、失败原件还在、耗时不超时限），它判「撤回是否成功」；恢复五问判「破坏性动作前有没有恢复答案」。两组不得互相替代，也不得拿回滚答案填恢复五问。不新建恢复对象、恢复账本或每任务固定演练。
- **FR-AUTH-003**（R-003）关闭方法读同一张卡的五问：`skills/stage-close/SKILL.md` §6（`:123-146`）在取得删除确认前增加一段人工读回：close plan 含任何持久状态变更动作（删除仓库外或非 Git 跟踪的数据、外部通知、真实迁移，以及 §7 清理未知/私有/非 Git 字节）时，先按动作找到声明该持久对象的 Phase 卡（`phases/index.md` 各卡的「持久状态恢复五问」块；命中多张就读全部；一张都不命中写 `unavailable`），读该卡五问与当时原件；五问齐且第五问有真实读回才继续。第 5 层动作另读演练原件（获准隔离范围、失败注入、恢复后从原入口读回已知结果）。缺任一项只停该动作及其下游依赖（依赖步骤记 `blocked_by`），已完成的 commit／PR／push 事实不改写，回执写实际停止项与理由；不新写第二份五问、不伪造演练。close plan 完全没有持久状态变更时，在关闭证据写「不适用」＋理由（如「只归档与删除仓库内已合入内容」）。§7（`:147-170`）删除未知/私有/非 Git 字节时引用 §6 的同一读回。**这是技能读者门，不是新机器门**：不改 `core/task-close.mjs`／`tools/cli/task-close.mjs`，不声称 close-action JSON 会因缺五问而拒绝；机器只判「指针在场、五问正文不在关闭文件重复」，行为由独立读者按受控样例判。五问正文只在活技能正文一处（模板）；关闭入口只留指针；`spec.md` 与归档原案是设计来源，不冒充运行时权威。

- **FR-AUTH-004**（R-003）动作开始时间比较：`runtime/interface/git-authorize.mjs` 的 `consume` 增加可选 `actionStartedAt`。传入时，把 `grant.value.created_at` 与 `actionStartedAt` 都解析为有限毫秒；`createdAtMs > actionStartedMs` 时抛 `AUTHORIZATION_CREATED_AFTER_ACTION_START`，带 grant 路径、`created_at`、`action_started_at` 与「授权创建晚于动作开始」，**不写** consumed 件、不改 grant、不调用 `performWrite`。合法时把 `action_started_at` 写进 consumed JSON（只多一个字段，不新建授权对象或账本）。`runtime/task/task-handle.mjs` 的 `consumeGitAuthorization` 透传该参数。`skills/stage-close/SKILL.md` §2（动作入口）与 §6／§7（破坏性动作）在动作真正开始前，把开始时间写进**现有** capture 回执（`captureCommand` 已写 `started_at`，不新增字段）；消费发生在动作开始之后时，把该 `started_at` 作为 `actionStartedAt` 传入；正常「先 consume 再动作」不传。被拒时把 code、grant 路径、`created_at`、`action_started_at` 写进现有关闭证据，不新建账本。没有动作开始记录时写「无法判定动作先做」并记 `unverified`，不猜时间、不把 T001 当 T004；不改 `core/task-close.mjs`。

### 十一格到 FR/AC 映射（逐格）

完整十一格卡见 `03-converge.md`；下表只做「格→FR→AC」的转换索引。T004 从同一十一格的「风险与回退」格新增动作入口检查，不新增格。

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-AUTH-001 至 004 | AC-AUTH-001 至 004 | 结果句拆成消费时间序、动作开始时间序、五问进卡、关闭读回四条 |
| 对应需求 | FR-AUTH-001 至 003 | AC-AUTH-001 至 003 | 每条回指 R-003 |
| 现状缺口 | FR-AUTH-001、002、003 | AC-AUTH-001、002、003 | 每个缺口一条可跑／可读判据；无真实演练落 AC-AUTH-002 的不适用出口 |
| 方案与取舍 | FR-AUTH-001 至 003 | AC-AUTH-001 至 003 | 选定方案逐条落 FR；被否方案进下节 |
| 边界 | 全部 FR | 全部 AC | 写集与不做项由 `git diff --name-only` 与卡内写集判 |
| 数据与状态 | FR-AUTH-001、002、003 | AC-AUTH-001、002、003 | 时间值、五问三态、演练三态 |
| 验收 | 全部 AC | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-AUTH-001 至 003 | AC-AUTH-001 至 003 | 回退点写进卡的风险节 |
| 未决 | FR-AUTH-002、003 | AC-AUTH-002、003 | 真实演练、spec 并入、provider、过期计数各有 owner |
| 白话复述 | FR-AUTH-001 至 003 | 全部 AC | 白话句逐条对应 FR |
| 配套与影响 | FR-AUTH-001 至 004 | AC-AUTH-001 至 004 | 测试、模板、关闭入口、动作入口同批 |

## 打算怎么做（方案与取舍）

### 方案 A：复用现有入口，只加一次比较、一条五问字段、一段关闭读回（选定）

- 在 `consume` 新消费分支加比较；模板风险段加五问；关闭 §6/§7 加读回与指针。
- 代价：改 1 个运行时函数、2 个正文文件、1 个测试文件并新建 1 个合同测试；收益是时间序与恢复答案各只有一个落点，且都在真实动作入口。关闭读回是技能读者门，不改 task-close 执行器。

### 方案 B：新建授权对象或恢复账本（被否）

- 做法：另建一张「恢复记录」或「晚授权账本」，由新入口读写。
- 为什么不用：用户与 `decision-log.md:323` 明确不建第二套账本；grant／consumed 已是现有权威，新对象只会让消费者分裂。
- 代价：每任务多一份要维护的正文，收口时还要对账。

### 方案 C：把持续授权改成逐动作重问（被否）

- 做法：每次动作前都要求新授权，不允许跨 HEAD 复用。
- 为什么不用：`decision-log.md:127` 把「持续授权变成每次重问」列为理解错的样子；现有 build-code 跨提交复用的真实用例也会红。
- 代价：用户被打断，合法长任务无法连续执行。

### 方案 D：把五问做成独立恢复文档（被否）

- 做法：新建 `recovery.md`，Phase 与关闭都引用它。
- 为什么不用：五问的答案因 Phase 而异，独立文档只能放问题不能放答案；再复制一份问题就是第二权威。
- 代价：两处正文漂移，动作前仍可能拿不到该 Phase 的答案。

### 方案 E：每个任务固定做一次恢复演练（被否）

- 做法：所有任务都要求在隔离环境演练一次。
- 为什么不用：没有第 5 层动作时演练是仪式；本任务也没有获准隔离环境与真实持久数据对象。
- 代价：大量无法执行的「演练」会变成伪造或空话，反而破坏可信度。

## 实现设计（全局权威）

### 代码与正文锚点

| 文件 | 现状锚（基线 `af4dd907`） | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `runtime/interface/git-authorize.mjs` | `consume:670-765`；写 consumed 在 `:758-762` | T001：新消费分支取一次 `consumedAt`，比较 `created_at > consumed_at` 则 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`；同一 `consumedAt` 落盘；retry 不改。T004：可选 `actionStartedAt`，比较 `created_at > action_started_at` 则 `AUTHORIZATION_CREATED_AFTER_ACTION_START`；合法时 consumed 多一个 `action_started_at` | `core/task-close.mjs:547-571` 包装、CLI、合同测试、所有授权消费方 |
| `runtime/task/task-handle.mjs` | `consumeGitAuthorization:118-119` | T004：透传 `actionStartedAt`，不改其它字段 | stage-close 动作入口、独立宿主 |
| `tests/contract/p2-authorization-time-order.test.mjs` | **新建**（vitest） | T001 用例：晚消费、相等/+1ms、非法时间；T004 用例：动作开始早于 grant 创建、动作开始晚于 grant 创建、相等；三条回归另跑冻结文件作回归门 | CI、独立测试者 |
| `skills/spec-plan/templates/phase-template.md` | 风险段 `:936-942` | 追加「持久状态恢复五问」字段与不适用／未演练出口 | Phase 作者、关闭者、独立验收者 |
| `skills/stage-close/SKILL.md` | §2 `:29-46`、§6 `:123-146`、§7 `:147-170` | T003：§6 加五问读回与演练原件读回；§7 引用同一读回；只留指针。T004：§2 动作入口与 §6／§7 破坏性动作复用 capture `started_at`，被拒时写关闭证据 | 关闭者、独立验收者、后续授权动作 |
| `tests/contract/p2-recovery-five.test.mjs` | **新建**（vitest） | `ORACLE-RECOVERY-FIVE`（模板五标签、触发判法、不适用与演练三态、回滚/恢复分界）与 `ORACLE-RECOVERY-CLOSE`（关闭指针在场、五问正文不在关闭文件重复、`blocked_by` 与卡映射句在场）；不改冻结的 `phase-author-first-card.test.mjs`（文件头要求断言变更走变更请求） | CI、独立测试者 |

### 共享文件与写序

- `skills/stage-close/SKILL.md` 由 P1 与 P2 同写：P1 写 §1（`:10-28`）与 §4（`:57-114`）；P2 只写 §2（`:29-46`）与 §6／§7（`:123-170`）。P1 先、P2 后；P2 开工前重读 P1 当前字节，完工后跑 `git diff -U0 -- skills/stage-close/SKILL.md` 核对 §1／§4 无 hunk。文件级 `git diff --name-only` 抓不到节级覆盖，不作唯一判据。
- `tests/contract/narrow-tool-git-authorize.test.mjs` 只由 T001 写；`tests/contract/p2-recovery-five.test.mjs` 只由 T002 新建、T003 追加（同文件串行）。
- `tests/contract/phase-author-first-card.test.mjs` 是冻结文件（文件头要求断言变更走变更请求），本包**不改**；五问与关闭的断言放新文件。

### 接口与失败语义

- **时间序**：`created_at <= consumed_at` 放行；`created_at > consumed_at` → `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`，错误含 grant 路径、两个时刻与「动作未开始」。没有 consumed 新件；`performWrite` 不调用；grant 原字节不变。比较在现有授权锁内、用 `records()` 同次读入的 grant 值；隐式选择 grant 不另读字节，锁外并发改文件属既有信任边界。**效果边界**：「动作未开始」由调用序保证（`stage-close` §2 先 consume 成功再动作），不由本比较证明；本包不执行真实 Git 动作，「动作未发生」在实施期以调用序与受控样例验，真实动作记 `unverified`。
- **动作开始时间**：`actionStartedAt` 只在动作已经开始且现有 capture 有 `started_at` 时传；`created_at <= action_started_at` 放行，`>` 报 `AUTHORIZATION_CREATED_AFTER_ACTION_START`，无 consumed、grant 不变；合法时 consumed 含 `action_started_at`。没有动作开始记录时写 `unverified`，不猜时间；正常「先 consume 再动作」不传，T001 仍是那一面的检查。被拒事实写进现有关闭证据，不新增账本。
- **持续授权**：`phase: "build-code"` 的 scoped grant 仍按同 task／同分支／同阶段跨 HEAD 复用；每次消费写自己的 `head`。不得因为新比较而要求重签。
- **幂等**：同一 `step_id` 重放返回原 consumed 件，不新写、不重比时间；这是已发生动作的不可变回执。**信任边界**：retry 信任授权目录中的既有 consumed 原件，不验签名；能写该目录的人可伪造回执绕过包括本检查在内的全部校验。这是既有边界，本包不扩权、不改 retry。
- **严格原提交**：无 `phase` 的普通授权仍要求 `current.head === grant.head`；不符仍报 `AUTHORIZATION_HEAD_MISMATCH`。
- **五问**：模板中五问齐才算答完；只要本 Phase 创建、修改或删除持久状态（含数据库记录、持久配置、外部存储、仓库外文件），五问必答，不能写「不适用」。完全没有持久状态变更才写「不适用」＋具体理由，不能空着或只写「无」。触发判法＝先列出本 Phase 会写/删/迁移的持久对象。第 5 层演练另算，只有三种状态：有原件（获准范围、失败注入、原入口读回）、未演练＋owner＋恢复条件、不适用＋理由；「未演练」是诚实状态，不是执行许可。写「已演练」但拿不出原件按失败记。回滚五问与恢复五问不得互相替代。
- **关闭读回**：close plan 含任何持久状态变更动作且对应卡的五问缺任一项 → 只停该动作及其下游依赖（记 `blocked_by`），不产出该动作的归档／删除／通知结果；已完成的 commit/PR/push 事实不改写，无依赖步骤按原样保留。第 5 层动作另读演练原件。关闭证据写实际停止项、`blocked_by` 与理由，并写读了哪张卡。完全不涉及持久状态变更时写「不适用＋理由」。这是技能读者门，不改 task-close 执行器，不新写第二份五问。
- **失败语义**：晚授权被接受、consumed 件新增、动作已开始、持续授权或幂等变红、五问只有「可以恢复」、关闭入口复制第二份五问、无原件却写「已演练」——各判对应 AC 未完成。

### 需求到任务追踪

| 来源 | FR | AC | Phase | Task | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| R-003 | FR-AUTH-001 | AC-AUTH-001 | P2 | T001 | ORACLE-AUTH-TIME-ORDER | 晚授权被拒、无消费件、动作未开始、回归不变 |
| R-003 | FR-AUTH-002 | AC-AUTH-002 | P2 | T002 | ORACLE-RECOVERY-FIVE（`tests/contract/p2-recovery-five.test.mjs`） | 五问进卡、触发判法、可试填、不适用出口 |
| R-003 | FR-AUTH-003 | AC-AUTH-003 | P2 | T003 | ORACLE-RECOVERY-CLOSE（同一文件） | 关闭方法读同一张卡、缺则停该动作、单一权威、人工读者门 |
| R-003 | FR-AUTH-004 | AC-AUTH-004 | P2 | T004 | ORACLE-AUTH-ACTION-START（`p2-authorization-time-order.test.mjs`） | 动作入口记开始时间；动作先做后补授权被拒并留拒绝事实 |

### 全局验证策略

1. 合同测试（授权）：新增 `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs`（T001 晚消费、T004 动作开始两组的 RED 实现前非零、GREEN 实现后 0）；定向 `-t "AUTHORIZATION_CREATED_AFTER_ACTION_START"`；回归门 `npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs`（23 passed，不改冻结文件）。
2. 合同测试（五问与关闭）：新建 `tests/contract/p2-recovery-five.test.mjs`（vitest），RED 命令 `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs`（新增断言失败，退出非零），GREEN 同一命令退出 0；定向 `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-FIVE"`（或 `-t "ORACLE-RECOVERY-CLOSE"`）。不改被 vitest 排除且已有既有红的 `phase-author-first-card.test.mjs`。
3. 材料检查：`node tools/cli/run-checks.mjs --material-root <任务材料根绝对路径> --stage=make-decision`；当前因 `spec.md` 未并入 P2 增量、索引非连号等报红，按具名缺口记 owner，不冒充全绿。
4. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
5. 独立读者：一个没参与写卡的人按五张样例 Phase 卡试填五问，并判：A（删数据，第 5 层，五问齐＋演练原件）合格；B（只写「可以恢复」）不合格；C（写「已演练」但无原件）不合格；D（改持久配置，非第 5 层，却写不适用）不合格；E（确无持久状态变更，不适用＋理由）合格；D2（用回滚五问答案填恢复五问）不合格。原答落证据根。真实第 5 层演练不执行，记录不适用／未验。
6. 真实审查：本单元第 6 步同源一份＋异源一份走 `node tools/cli/stage-runtime.mjs review --action=record`；异源不可用记 `unavailable`。

## 验收标准

<a id="appendix-p2-1"></a>

**Appendix P2-1（包 2 唯一验收权威）**：每条 AC 四件：通过条件、失败条件、反例、证据。

| AC | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-AUTH-001 晚授权被拒、无消费件、调用序下动作未开始 | 在真实临时 Git 仓库（现有夹具）上：① grant 的 `created_at` 早于或等于消费时刻 → `consume` 成功并写 consumed 件；② 把同一 grant 的 `created_at` 调到消费之后 → `consume` 抛 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`，consumed 件数不变、grant 原字节不变，且 `performWrite` 未被调用（拒绝发生在任何落盘之前）；③ 用可控时钟（`vi.setSystemTime` 或等价 `Date` stub）把消费时刻钉在 `created_at` 相等与 `created_at + 1ms` 两态：相等放行、+1ms 拒绝；④ 把 grant 的 `created_at` 改成非法值 → 报 `AUTHORIZATION_RECORD_INVALID`，consumed 件数不变；⑤ 同一 `step_id` 重放仍返回原回执且不新写；⑥ build-code scoped 授权跨 HEAD 复用仍成功；⑦ 无 phase 授权 HEAD 不符仍报 `AUTHORIZATION_HEAD_MISMATCH`；⑧ 原 23 条用例全绿。**「动作未开始」的证据**：拒绝在任何 consumed 件与 `performWrite` 之前发生，且调用方按 `stage-close` §2 只在 consume 成功后执行动作；本包不执行真实 Git 动作，真实动作未发生记 `unverified`（owner＝P2 实施者） | grant 创建晚于消费仍成功；写出新的 consumed 件；拒绝发生在落盘之后；非法时间戳被放行；相等被拒或 +1ms 放行；持续授权被要求重签；同步骤重放变红；严格 HEAD 匹配被放宽；任一门禁命令红 | 把 `created_at` 调到 +1 小时 → 仍返回成功且新增 1 个 consumed 件（当前真实结果，`06-time-order-repro.json`）；实现后同一反例必须报拒绝码且 consumed 件数不变；把 `created_at` 改成 `not-a-date` → 必须报 `AUTHORIZATION_RECORD_INVALID`，不得进入比较；把相等态写成 `>=` → 相等用例必须红 | `narrow-tool-git-authorize.test.mjs` 的 RED/GREEN 输出；临时仓 consumed 目录前后计数；`06-time-order-repro.json` 基线反例；mock timers 两态输出 |
| AC-AUTH-002 五问在卡上且可被独立读者试填 | 模板风险段含五标签逐字（照原案 P32）、每问做法与原件、触发判法（先列持久对象）、回滚/恢复分界句；有持久状态变更（含非第 5 层的持久写入）必须答五问，不能写不适用；完全没有持久状态变更才写「不适用＋理由」；第 5 层另写演练三态（有原件／未演练＋owner／不适用＋理由），且写明「未演练不等于可执行」。一个没参与写卡的读者只读模板与五张样例卡，逐条说出五问答案、指到原件，并对 A／E 判合格、B／C／D／D2 判不合格；`ORACLE-RECOVERY-FIVE` 绿 | 五问缺一或改名；读者填不出；非第 5 层持久写入写不适用；不适用为空；把「可以恢复」当答案；无原件却写已演练；用回滚答案填恢复五问仍判合格；测试红 | A（删数据，第 5 层）五问齐＋演练原件 → 合格；B 只写「可以恢复」→ 不合格；C 写「已演练」但无获准范围与读回原件 → 不合格；D 改持久配置（非第 5 层）却写「不适用」→ 不合格；E 确无持久状态变更写不适用＋理由 → 合格；D2 用回滚五问答案填恢复五问 → 不合格 | 模板 `grep` 五标签与分界句；独立读者原答（`acceptance/AC-AUTH-002/`）；合同测试输出 |
| AC-AUTH-003 关闭方法读同一张卡、缺则停该动作（人工读者门） | `stage-close` §6 含读回句：按动作找声明该持久对象的 Phase 卡（多张全读；零张写 unavailable）、五问齐且有原件才继续、第 5 层读演练原件、缺项停该动作及下游依赖并记 `blocked_by`、已完成 commit/PR/push 事实不改写、关闭证据写停止项与理由与所读卡；§7 引用同一读回；五问正文只在活技能模板一处，关闭文件不重复五标签；`ORACLE-RECOVERY-CLOSE` 绿。**行为面由独立读者按受控 close 样例判**（技能读者门，不是机器门） | 关闭方法不读五问；缺问仍归档／删除／通知；非第 5 层持久写入被当不适用放行；停掉全部收口或改写已完成事实；复制第二份五问；只有「已读」没有实际结果；测试红 | 受控样例：卡缺「失败信号」→ 删库动作停、其下游 cleanup 记 `blocked_by`、已完成 commit 事实不变；卡 D（改持久配置）缺「旧数据完整」→ 同样停；零张卡命中 → `unavailable` 并停；把 §6 读回句删除 → 测试红；关闭文件复制五标签 → 单一权威断言红 | `vitest` 输出；受控 close 样例读者原答（`acceptance/AC-AUTH-003/`）；两文件 `grep` 五标签计数（活技能模板 1、关闭 0；spec/归档不计） |

| AC-AUTH-004 动作先做、事后补授权被拒且留拒绝事实 | 真实临时仓＋临时 task：① 动作开始 T0、grant 创建 T2 > T0，`consume` 传 `actionStartedAt=T0` → `AUTHORIZATION_CREATED_AFTER_ACTION_START`，consumed 件数不变、grant 字节不变、`performWrite` 未调用；② 动作开始 T1 晚于 grant 创建 T0 → 成功且 consumed 含 `action_started_at`；③ 两者相等放行；④ 不传该参数时与 T001 行为一致；⑤ 关闭证据样例含拒绝码、grant 路径、`created_at`、`action_started_at`；⑥ T001 八例与原 23 条仍绿；`ORACLE-AUTH-ACTION-START` 绿 | 授权晚于动作开始仍成功；写新 consumed；合法消费缺 `action_started_at`；关闭证据不写；无动作记录却写已判定；T001 或 23 条回归红；测试红 | 动作开始 T0、grant 创建 +1 小时、consume 传 T0 → 实现前被接受（参数被忽略）；实现后必须报码且无消费件；把 T001 的 `consumedAt` 当动作开始时间传 → 必须判 T004 不成立（两组不是同一检查） | `p2-authorization-time-order.test.mjs` 的 RED/GREEN；临时仓前后计数；`acceptance/AC-AUTH-004/rejection-receipt.md` |
**覆盖上限（本包明确不证）**：AC-AUTH-001 只证「消费时授权已存在」；AC-AUTH-004 只在动作入口已用现有 capture 记下 `started_at` 时补上「动作开始前授权已存在」；没有动作开始记录的动作仍发现不了，记 `unverified`，owner＝动作执行者（见 FR-AUTH-004）。AC-AUTH-002／003 只证卡上五问与关闭读回，不证真实持久数据演练；真实第 5 层演练记 `unverified`／`not_applicable`，owner＝实际动作所有者。

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p2-authorization-time-order.test.mjs` 新增晚授权/相等/非法时间用例 | AC-AUTH-001 | 新建 vitest 文件；复制最小临时仓夹具，不改冻结文件 |
| `narrow-tool-git-authorize.test.mjs` 原 23 条 | AC-AUTH-001 回归（持续授权、幂等、严格 HEAD） | 冻结文件，不改断言，只作回归门 |
| `p2-authorization-time-order.test.mjs` `ORACLE-AUTH-ACTION-START`（T004） | AC-AUTH-004 | 同一新文件追加；动作开始早于/晚于/等于 grant 创建；合法消费含 `action_started_at` |
| `p2-recovery-five.test.mjs` `ORACLE-RECOVERY-FIVE` | AC-AUTH-002 | 新建 vitest 文件；断言模板五标签（照 P32）、触发判法、不适用与演练三态、回滚/恢复分界句 |
| `p2-recovery-five.test.mjs` `ORACLE-RECOVERY-CLOSE` | AC-AUTH-003 | 同一新文件；断言关闭读回句、`blocked_by`、卡映射、五问正文不重复 |
| 独立读者试填（A/B/C/D/D2/E 六样例） | AC-AUTH-002 | 人读协议，原答落 `acceptance/AC-AUTH-002/` |
| 独立读者受控 close 样例读回 | AC-AUTH-003 | 人读协议，原答落 `acceptance/AC-AUTH-003/` |
| `run-checks`／`markdownlint` | 材料与文本 | 结构红按具名缺口记 owner；不改冻结的 `phase-author-first-card.test.mjs`（vitest 排除，`node --test` 实测 10 pass/3 既有红） |

## 风险与未决

- **风险 1**：时间比较误伤合法持续授权。恢复＝比较只放新消费分支，retry 不动；先跑现有跨 HEAD 用例；回退点＝单函数 hunk。
- **风险 1b（覆盖上限）**：比较用消费时刻，不能发现 consume 之前已做的动作。恢复＝调用方按 `stage-close` §2 先 consume 再动作；若用户要求检测动作先做，需动作入口记开始时刻，属另一决定，owner＝lead。
- **风险 2**：系统时钟回拨导致合法消费被拒。恢复＝先取真实回拨读数，再决定是否改比较窗；不预先放宽。
- **风险 3**：五问变成每卡空话。恢复＝只有完全无持久状态变更才可写不适用；触发判法要求先列持久对象；独立读者对 B／D／D2 三张坏样例必须判不合格。
- **风险 4**：关闭方法误拦只做仓库内清理的任务。恢复＝仓库内归档／已合入分支／task-owned worktree 清理写不适用＋理由；只有仓库外或非 Git 跟踪数据、外部通知、真实迁移才读五问。
- **风险 5**：模板新增字段与解析器冲突。恢复＝若字段解析器把 bullet 当 Task 字段报错，改挂在「回滚」行同段，判据不变。
- **风险 6（读者门）**：关闭读回是技能读者门，不是机器门；真实 `task-close execute` 不会因缺五问拒绝。恢复＝AC-AUTH-003 明确由独立读者按受控 close 样例判；若用户要求机器门，需把 `core/task-close.mjs`／`tools/cli/task-close.mjs` 纳入写集并另立 AC，owner＝lead。
- **风险 7（同文件写序）**：P2 与 P1 同写 `skills/stage-close/SKILL.md`。恢复＝P1 先写 §1／§4；P2 只写 §2／§6／§7；开工前重读 P1 当前字节；完工后 `git diff -U0 -- skills/stage-close/SKILL.md` 核对 §1／§4 无 hunk；`020-outline-skeleton.md:21` 说两包写集不重叠，属过期字面，owner＝拆包写主。
- **风险 7（动作开始时间）**：动作入口没有记录 `started_at` 时 T004 无法判定；把 consume 时刻误当动作开始时间会变成 T001 的重复检查；动作已开始但 consume 在动作前调用时没有可传值。恢复＝只在 capture 已有 `started_at` 时传；无记录写 `unverified`；T004 与 T001 的用例分开断言，禁止互替。
- **风险 8（T004 误拦）**：把「动作开始」取在 record 之前，会让合法 grant 的创建时间晚于它而被拒。恢复＝动作开始只在动作真正开始处取；正常「先 consume 再动作」不传；用相等与先后两态用例锁住。
- **未决 1**：真实第 5 层演练未做，记 `unverified`／`not_applicable`，owner＝实际动作所有者；恢复条件＝有获准隔离环境与真实持久数据动作。
- **未决 2**：`spec.md` 无 P2 增量，owner＝主会话串行并入；并入前 run-checks 的 FR／AC 未登记按具名缺口记。
- **未决 3**：异源 provider 可用性未知，owner＝本实例第 6 步；不可用记 `unavailable`。
- **未决 4**：`decision-log.md:54,75` 与 `spec.md:66,82,602` 的「19 条需求」过期（实数 22），owner＝两位写主；本包不改正文。
- **未决 5**：关闭读回无机器强制（见风险 6），owner＝lead；恢复条件＝用户要求机器门且同意把 task-close 纳入写集。
- **未决 6**：`020-outline-skeleton.md:21` 的「包 1、包 2 写集不重叠」与同文件 `stage-close` 实际同写冲突；owner＝拆包写主；本包卡按「同文件不同节串行」处理。

## Appendix P2-2 — 编号对照

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-AUTH-001 | R-003 | 新消费分支时间序拒绝 |
| FR-AUTH-002 | R-003 | 恢复五问进现有 Phase 卡 |
| FR-AUTH-003 | R-003 | 关闭入口读同一张卡的五问 |
| FR-AUTH-004 | R-003 | 动作开始时间比较 |
| AC-AUTH-001 | R-003 | 晚授权被拒、无消费件、动作未开始、回归不变 |
| AC-AUTH-002 | R-003 | 五问在场、可试填、不适用出口 |
| AC-AUTH-003 | R-003 | 关闭读回、缺则停该动作、单一权威 |
| AC-AUTH-004 | R-003 | 动作先做后补授权被拒、留拒绝事实 |


## Appendix J — 包 3 增量：每卡验证与前置复验（R4、R5）

- **AC-P3-001** 每卡完成当场留四件
- **AC-P3-002** 任务5/6/7逐项复验与阻断
- **AC-P3-003** 经验落六个既有入口
- **AC-P3-004** 试点证据包与未验证项
- **AC-P3-005** 独立审查与测试原件

# Appendix P3 — 包 3 增量：每卡验证与前置复验（R4、R5）

> 本件是 `specmaker-p3` 的规格增量**草案**，只覆盖包 3（R4、R5）。按 R22 与内核「共享文件写主」，本实例不直接写 `spec.md`；由主会话按包顺序串行并入。
> 读者：本包实施者、独立审查者、下一位读流程的人。
> 路径口径：`quality/` 相对任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206`；`skills/`、`tests/`、`phases/` 相对认证工作树。

## 一页看懂：谁要什么结果，怎么算通过？

- **用户结果一**：每张实施卡完成时，执行者当场跑该卡的目标测试，留下命令、cwd、退出码和原输出；阶段 Done 前逐任务核这四件，只有“已完成”自述的卡不算完成。
- **用户结果二**：任务 5、6、7 的最终报告与独立判词从真实入口逐项复验；任一项未过，停该项相关结论，写清下游失效范围和修复责任人，不拿其它项通过顶替。
- **用户结果三**：本任务发现的经验落到原有的导航、工具、检查、标准、信息访问或验证入口，有下一读者和真实动作；不新建台账、清单、技能、阶段或第二份进度对象。
- **用户结果四**：本任务作为真实试点，留下每卡测试原件、任务 5/6/7 逐项复验表、经验落点表和未验证项表；干净宿主、真实接续、恢复演练与真实宿主启用不真做，明确记未验证。
- **用户结果五**：P3 只交一张 Phase 卡、一份规格增量、索引行草案、双路审原件、陌生人回放、机械自检、单元复盘与人话方案卡；不改 `spec.md`、`phases/index.md`、`decision-log.md` 正文。

怎么算通过：AC-P3-001 至 AC-P3-005 四件齐；每条有通过、失败、至少一个反例与证据路径；未取得写 `incomplete`/`unverified`，不写成通过。

## 为什么做，依据是什么？

### R4 原话与意图

- **原话**（`decision-log.md:33`）：「每卡当场验证，联合复验前置，经验由后人使用。」
- **意图翻译**（`decision-log.md:136`）：「真实入口与独立证据判质量，不靠完成自述。」
- **根本问题**（`:142`）：经验只留在复盘文件、前置任务只写完成、一次性脚本没有后用者，都会让同样问题重复发生。
- **真被解决**（`:143`）：任务 5、6、7 及其他必要前置从真实入口接受联合复验；发现的经验进入原导航、工具、检查、标准、信息访问或验证入口；确有接续者时才沉淀复跑驱动。
- **理解错的样子**（`:144`）：只信完成自述、补几张表；或者新建一套台账、技能、阶段和通用脚手架代替真实使用。
- **预期方案**（`:145`）：先读前置最终报告和独立结论，再选任务八实际依赖的入口做验证；缺陷回原责任入口修复，历史原件不改写。

### R5 原话与意图

- **原话**（`decision-log.md:34`）：「用本任务实测小改动流程的效果。」
- **意图翻译**（`:137`）：「走完七步并保留卡点、返工、成本和质量原件；每包必须有真实外部独立审查。」
- **根本问题**（`:148`）：小改动流程经过彻底改造，但文档存在不代表真实会话能走通，也不代表它比旧路线更少返工。
- **真被解决**（`:149`）：本任务从用户选档到交接真实走完七步；实际卡点、返工、未覆盖和成本都有原件；效果结论不超出观察范围。
- **理解错的样子**（`:150`）：只跑脚本或只读文档就宣布流程有效；为了省事跳过用户确认、独立冷读、外部审查或测试。
- **预期方案**（`:151`）：把本任务作为真实试点，主会话控制阅读与派发，执行者自派同源、外部独立审查和测试；保留每一步实际回执。

### 当前坏在哪

| 缺口 | 现场字节（读于 2026-12-06T23:5x，基线 `af4dd907`） | 后果 |
| --- | --- | --- |
| 每卡完成无当场测试判据 | `skills/run-phase/SKILL.md:334` 的“契约头承接”只要求 Done 逐条写 AC 编号、档位与证据指针，没有“任务卡完成时当场跑 `gate_cmd`、留四件、Done 只核件、退出 0/通过判据”；`skills/spec-plan/templates/phase-template.md:1173` 的 `Done` 没有“当场跑”，只要求“能重放” | 执行者可在第 5 步跑一次、第 9 步只写“已完成”；卡完成时没有四件原件，自述可以顶替 |
| 前置复验无名单位置 | `skills/stage-close/SKILL.md:25` 只要求“把本次材料与执行时引用过的旧判据逐条判一次”，没有任务 5、6、7 的最终报告与独立判词段，也没有“未过停相关结论并写下游失效范围与 owner”的落点 | 任务 5 的“18 pass”与逐项 17 pass、任务 6 的 `not_passed`、任务 7 的 P19 4/2/1/19 只留在研究件里，收口可以不看 |
| 经验无六入口判据 | `skills/stage-reflection/SKILL.md:110-151` 有单元五问与三组只读行，没有“导航、工具、检查、标准、信息访问、验证”六个入口的判据 | 经验可以只写成“已记录”，下一读者不知道去哪个原入口找 |
| 任务 5 报告算术冲突 | `delivery-quality-acceptance-20261126/quality/evidence/build-code/final-report.md` §二写“合计 18 条 pass（含 AC-18）＋AC-12 incomplete＋AC-19 partial”，逐项表实际 17 条 pass＋AC-12＋AC-19 | 复制“18 pass”会多算一条；下游结论不能建立在报告汇总句上 |
| 任务 6 独立判词 `not_passed` | `delivery-quality-review-20261127/quality/evidence/closeout/2026-11-29-001-final-report.md`：25 行 16 pass/8 incomplete/1 fail；18 AC 2 pass/15 incomplete/1 fail；`AC-GATE-001=fail` | 后续 22 项门测试通过只证明该门，不能替代整任务验收；不拿它治愈 `not_passed` |
| 任务 7 成本三字段红 | `delivery-quality-routing-cost-20261130/quality/evidence/build-code/2026-12-04-730-stage-close-final-report.md` §3.2：`CLOSEOUT_COST_MISSING: active_minutes`、`commands`、`external_wait_minutes` | 成本结论不能填 0 或拿单会话读数冒全阶段；只能记 `incomplete` 与 owner |
| P3/P4 尚未设计 | `phases/index.md:5` 自写“P3、P4 尚未设计”；`:13-14` 只有占位行 | 索引连号红与 P3 规格缺口互相掩盖；本包只补 P3，不改索引正文 |

### 已核实的事实与假设

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-P3-001 | 任务 5 最终报告写 18 pass，逐项表实际 17 pass＋AC-12 incomplete＋AC-19 partial | verified | 任务 5 `final-report.md` §二；本轮 2026-12-06T23:5x 实读 |
| PFACT-P3-002 | 任务 5 独立判词：AC-18 pass 附 D1–D4、AC-19 partial | verified | 任务 5 `quality/reviews/2026-11-27-002-p9-ac18-ac19-judgment.md` |
| PFACT-P3-003 | 任务 6 T014 终判 `not_passed`；25 行 16/8/1、18 AC 2/15/1、AC-GATE-001 fail | verified | 任务 6 `2026-11-29-001-final-report.md` |
| PFACT-P3-004 | 任务 7 P19 独立重算 26 条 4 pass/2 fail/1 missing/19 incomplete；成本 3 字段红 | verified | 任务 7 `P19/acceptance/verdict.md`、`2026-12-04-730-stage-close-final-report.md` §3.2 |
| PFACT-P3-005 | 当前 run-phase 第 9 步与 Phase 模板 Done 都没有“完成时当场跑 gate_cmd 四件”的判据 | verified | `skills/run-phase/SKILL.md:334`；`skills/spec-plan/templates/phase-template.md:1173` |
| PFACT-P3-006 | 当前 stage-close 第 1 节没有任务 5/6/7 的最终报告与独立判词段 | verified | `skills/stage-close/SKILL.md:25` |
| PFACT-P3-007 | 当前 stage-reflection 单元模式没有六个经验入口 | verified | `skills/stage-reflection/SKILL.md:110-151` |
| PFACT-P3-008 | P3 行在索引中只有占位写入集，P3 卡不存在 | verified | `phases/index.md:13`；`ls phases/P3-*.md` 无输出 |
| PFACT-P3-009 | 用户已定前置只验任务 5/6/7，任务 1–4 只抽核；干净宿主、真实接续、恢复演练记未验证 | verified | `decision-log.md:75`；`020-outline-skeleton.md:22,53` |

假设 H-P3-001：「每卡当场测试”用现有 run-phase 第 2/5 步的 capture 入口即可，不新增检查器」——若真实执行者仍可在没有四件时记 Done，且 `check-stage-steps` 读不回，则改现有检查器加一条读回，不另建入口。推翻条件＝真实卡在无四件时仍被判 Done。

假设 H-P3-002：「任务 5/6/7 的最终报告与独立判词在报告原路径可打开」——若任一原路径打不开，只记 `unavailable` 与恢复条件，不换路径、不拿摘要顶替。推翻条件＝原路径不可读且 owner 未给出替代原件。

## 做成什么样（FR）

- **FR-P3-001**（R4）每卡完成当场测试四件：`skills/run-phase/SKILL.md` 第 9 步“契约头承接”段与 `skills/spec-plan/templates/phase-template.md` 的 `Done` 字段各加一句：每个 Task 卡**完成时**当场跑该卡 `gate_cmd`，把 `argv`、`cwd`、退出码、原始输出写到该卡 `evidence_path`；Phase Done 前只**逐任务核这四件**，不把“阶段末统一重跑”当卡完成证据；补跑件必须标补跑时点与原因，不能冒“当场”。四件齐不等于通过：退出码须为 0 且原输出满足该卡通过判据；非零、失败签名、空输出或缺件都不得记 Done。规则只写在这两处，不新增检查器、账本或第二套字段。
- **FR-P3-002**（R4）前置任务 5/6/7 联合复验与阻断：`skills/stage-close/SKILL.md` 第 1 节新增**通用**“前置任务联合复验”段：按当前任务收口材料声明的实际依赖逐项复验最终报告与独立判词；逐项记录“报告值／独立判词值／结论（pass/incomplete/fail/unavailable）／原件指针／真实入口读数”，并为每个前置任务写一行总结论（pass/incomplete/fail/unavailable）；任一项未过，停该项相关结论，写清下游失效范围与修复 owner；不重做前置、不改历史原件。**任务 5/6/7 的具体名单只写在本任务收口材料**（`quality/evidence/P3/prerequisite-reverify.md`），不写进通用技能当所有任务的固定名单；通用段只要求“按当前任务声明的依赖”。真实入口：任务 5 用报告＋`quality/reviews/2026-11-27-002...`＋`run-checks --task-path` 的只读读数；任务 6 用 T014 报告＋`final-reader-verdict.md`＋`terminal-chain.test.mjs` 的只读读数；任务 7 用终末报告＋P19 判词＋缺口账＋`main-agent-cost.md`；入口不可用时记 `unavailable`，不拿摘要顶替。
- **FR-P3-003**（R4）经验落六入口，不另建台账：`skills/stage-reflection/SKILL.md` 的“单元模式：单元复盘记录”加一段：每条经验必须落到六个既有入口之一；`p3-experience-landing.test.mjs` 同时读本任务 `experience-landing.md`，断每条有入口、下一读者、真实动作——导航、工具、检查、标准、信息访问、验证；写清入口、下一读者与真实动作；六类都落不下写具名原因与 owner；不新建台账、清单、技能、阶段或第二份进度对象。
- **FR-P3-004**（R5）本任务试点证据包与未验证项：P3 的 T004 产出任务根 `quality/evidence/P3/` 试点包：①已实施卡的四件原件（含退出 0 与通过判据，不用摘要）；②任务 5/6/7 逐项复验表；③经验落点表；④未验证项表（干净宿主、真实接续/陌生人续做、第 5 层恢复演练、真实宿主启用（R1 面））；⑤**七步真实回执表**：逐步记录实际命令/动作、卡点、返工、成本读数（缺字段写 `unavailable` 与 owner）和质量原件指针；某步未发生记 `unavailable`＋owner，不补造。每项指真实路径；未实施或不可用的卡记 `unavailable` 与 owner。效果结论不得超出观察范围。
- **FR-P3-005**（R4/R5）交付物、写集与双路审：P3 卡、`spec-delta.md`、索引行草案、同源与异源审查原件、陌生人首步回放原答、机械自检、单元复盘、人话方案卡；写集只含本卡列出的四个技能、四个测试与任务根 `quality/evidence/P3/`；索引行草案由主会话合并，不算实施写集；复跑驱动以“确有接续者”为前提，本任务无真实接续者，不新建驱动；实施前 `git status --porcelain`＋内容哈希落 `p3-baseline.txt`，AC-005 的 diff 以该基线为起点；不改 `spec.md`、`phases/index.md`、`decision-log.md` 正文。**异源 `unavailable`/failed/空结果只使该 AC 保持 `incomplete`，不满足 AC-P3-005**；只有取得真实外部独立审查原件（至少一路异族 `completed` 语义结果）并逐条处置 findings，才可记该 AC 通过。

### 十一格到 FR/AC 映射（逐格）

| 格 | FR | AC | 转换 |
| --- | --- | --- | --- |
| 一句话结果 | FR-P3-001 至 FR-P3-004 | AC-P3-001 至 AC-P3-004 | 每卡测试、前置复验、经验落点、试点证据四个可判结果 |
| 对应需求 | FR-P3-001 至 FR-P3-004 | AC-P3-001 至 AC-P3-004 | 每条回指 R4/R5 |
| 现状缺口 | FR-P3-001、FR-P3-002、FR-P3-003 | AC-P3-001、AC-P3-002、AC-P3-003 | 每个缺口一条可 grep/可跑的判据 |
| 方案与取舍 | FR-P3-001 至 FR-P3-004 | AC-P3-001 至 AC-P3-004 | 选定方案逐条落 FR |
| 边界 | FR-P3-005 | AC-P3-005 | 写集与不做项由 diff／grep 判 |
| 数据与状态 | FR-P3-002、FR-P3-004 | AC-P3-002、AC-P3-004 | 任务 5/6/7 状态与未验证项进证据包 |
| 验收 | 全部 FR | 全部 AC | 验收格即 AC 表 |
| 风险与回退 | FR-P3-001、FR-P3-002、FR-P3-005 | AC-P3-001、AC-P3-002、AC-P3-005 | 回退点写进卡的风险节 |
| 未决 | FR-P3-002、FR-P3-004、FR-P3-005 | AC-P3-002、AC-P3-004、AC-P3-005 | 未决项各带 owner 与恢复条件 |
| 白话复述 | FR-P3-001 至 FR-P3-004 | AC-P3-001 至 AC-P3-004 | 白话句逐条对应 |
| 配套与影响 | FR-P3-001 至 FR-P3-005 | AC-P3-001 至 AC-P3-005 | 技能、测试、证据包同批核 |

## 打算怎么做（方案与取舍）

### 方案 A：只改现有四个入口 + 一个试点证据包（选定）

- **做法**：T001 改 run-phase 第 9 步与 Phase 模板 Done；T002 改 stage-close 第 1 节；T003 改 stage-reflection 单元模式；T004 用本任务真实卡与任务 5/6/7 原件做试点，产出证据包。
- **代价**：同批改四个技能、加四个合同测试；stage-close 是 P1/P2 之后的第三写者，开工前要重读；任务 5/6/7 的原件必须逐项读，慢但可回退。
- **收益**：每条要求都有现有入口承接；不新增检查器、台账或阶段；真实试点能给出可回读的四件与复验表。

### 方案 B：新增“每卡验证”检查器与前置复验账本（被否）

- **做法**：新建一个 CLI 读每卡证据，再建一份“前置复验台账”。
- **为什么不用**：R4 的理解错的样子明确“新建一套台账、技能、阶段和通用脚手架”；现有 `check-stage-steps`、`run-checks` 与证据目录已能承接，新增会成第二套判据。
- **代价**：多一个控制面、迁移与长期维护；收益只是把已能读的事实再登记一遍。

### 方案 C：重做任务 5/6/7，把旧报告改到全绿（被否）

- **做法**：重跑旧任务验收，改写旧报告与判词。
- **为什么不用**：用户已定“前置只验任务 5、6、7 的最终报告与独立判词”，不是重做；改历史原件违反原件保留。
- **代价**：范围膨胀、历史失真；收益只是表面全绿。

### 方案 D：把前置复验写成收口时“再看一眼”（被否）

- **做法**：不写具体任务与逐项表，只在收口提醒“注意前置”。
- **为什么不用**：没有可判的项、没有 owner 与下游失效范围；等于把 R4 退回“只信完成自述”。
- **代价**：下一读者仍不知道哪条结论不能用。

## 实现设计（全局权威）

### 代码锚点

| 文件 | 现状锚 | 目标改法 | 消费者 |
| --- | --- | --- | --- |
| `skills/run-phase/SKILL.md` | 第 9 步“契约头承接”`:334`；第 2 步 `:210`、第 5 步 `:251` 已有 capture | 在 `:334` 段加“任务卡完成时当场跑 `gate_cmd`，四件落 `evidence_path`；Phase Done 前只逐任务核件，不把阶段末统一重跑当完成证据；补跑标时点；退出 0 且过判据才算完成”；不改第 2/5 步既有 capture | 每卡执行者、独立测试者、阶段收口者 |
| `skills/spec-plan/templates/phase-template.md` | `Done` 字段 `:1173`；`完成` 字段 `:608` | 在 `Done` 字段加“卡完成当场跑本卡 `gate_cmd`，`argv`/`cwd`/退出码/原始输出落 `evidence_path`；Phase Done 只核件不重跑；缺一件、非零或不过判据按未完成” | 写卡者、执行者、审查者 |
| `skills/stage-close/SKILL.md` | 第 1 节 `:25` | 在 `:25` 后新增**通用**“前置任务联合复验”段：按当前任务声明的实际依赖、逐项读法、真实入口读数、未过阻断、下游失效范围、owner；任务 5/6/7 名单只在本任务收口材料 | 阶段收口者、独立验收者 |
| `skills/stage-reflection/SKILL.md` | 单元模式 `:110-151` | 在五问模板之后加“经验落六入口”段：六个入口、下一读者、真实动作、不另建台账、落不下写 owner | 单元作者、下一读者、阶段收口者 |
| `tests/contract/p3-card-completion-evidence.test.mjs` | 新建 | 断 run-phase 与模板的“当场跑 + 四件 + 不得记 Done” | CI |
| `tests/contract/p3-prerequisite-reverify.test.mjs` | 新建 | 断 stage-close 通用段（最终报告/独立判词/逐项/真实入口/未过阻断/owner）且不含任务 5/6/7 固定名单；另读本任务表断三组与未过 owner | CI |
| `tests/contract/p3-experience-landing.test.mjs` | 新建 | 断六个入口与“不另建台账”；读 `experience-landing.md` 断每条有入口/下一读者/真实动作 | CI |
| `tests/contract/p3-pilot-evidence.test.mjs` | 新建 | 读任务根 `quality/evidence/P3/` 证据包形状：每卡四件且退出 0、5/6/7 表（含任务级总结论）、经验表、七步回执、未验证四项（含 owner）、`p3-baseline.txt` 差集 | CI |

### 接口与失败语义

- **每卡四件**：`argv`（逐字）、`cwd`（绝对路径）、退出码（整数）、原始输出（`stdout.txt`/`stderr.txt` 或等价 capture）。缺任一件，该 Task 的 `Done` 记 `incomplete`，不写 `pass`。
- **前置复验结论**：每条只能是 `pass`／`incomplete`／`fail`／`unavailable` 四值之一；`fail` 或 `incomplete` 必须写“下游失效范围”（哪条交付结论、哪条 AC、哪条成本结论不得再用）与“修复 owner”；没有 owner 的未过项按未处置算。
- **经验落点**：六入口名逐字固定；每条经验写“入口／下一读者／真实动作”，缺一项按未落算；出现新建台账、清单、技能、阶段或第二份进度对象即失败。
- **未验证项**：干净宿主、真实接续、恢复演练、真实宿主启用各一行，结论 `unverified`，写 owner 与恢复条件；写成 `pass` 即失败。
- **写集**：只改本卡列出的四个技能、四个测试与任务根 `quality/evidence/P3/`；越界即失败，不改历史原件。

### 需求到任务追踪

| 来源 | FR | AC | Phase | ORACLE | 说明 |
| --- | --- | --- | --- | --- | --- |
| R4 | FR-P3-001 | AC-P3-001 | P3 | ORACLE-P3-CARD-EVIDENCE | 每卡当场测试四件 |
| R4 | FR-P3-002 | AC-P3-002 | P3 | ORACLE-P3-PREREQ | 前置 5/6/7 逐项复验与阻断 |
| R4 | FR-P3-003 | AC-P3-003 | P3 | ORACLE-P3-LANDING | 经验六落点不另建台账 |
| R5 | FR-P3-004 | AC-P3-004 | P3 | ORACLE-P3-PILOT | 本任务试点证据包与未验证项 |
| R4/R5 | FR-P3-005 | AC-P3-005 | P3 | ORACLE-P3-DELIVERY | 交付物、写集与双路审 |

### 全局验证策略

1. 合同测试：`npx --no-install vitest run tests/contract/p3-card-completion-evidence.test.mjs tests/contract/p3-prerequisite-reverify.test.mjs tests/contract/p3-experience-landing.test.mjs tests/contract/p3-pilot-evidence.test.mjs`。
2. 材料检查：`node tools/cli/run-checks.mjs --material-root specs/delivery-quality-closeout-20261206 --stage=make-decision`；期望本包新增不引入新红；索引/P1/P2 既有红按具名缺口记 owner。
3. 文本检查：`npx --no-install markdownlint-cli2` 对本次改的 `.md`，期望 `0 error(s)`。
4. 真实审查：同源一份 + 异源一份走 `node tools/cli/stage-runtime.mjs review --action=record`；原件落任务根；异源不可用记 `unavailable`。
5. 陌生人回放：只给 P3 卡与真实输入，要求答出首改文件与符号、首条命令与期望、卡住原句、够不够开工、读了哪些文件。
6. 真实试点：T004 跑已实施卡的 `gate_cmd`，读任务 5/6/7 最终报告与独立判词，产出证据包。

## 验收标准

<a id="appendix-p3-1"></a>

**Appendix P3-1（包 3 唯一验收权威）**：每条 AC 四件：通过条件、失败条件、反例、证据。

| AC | 需求 | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- | --- |
| AC-P3-001 每卡当场测试四件 | R4 | run-phase 第 9 步与 Phase 模板 `Done` 各含“卡完成时当场跑 `gate_cmd`”“Phase Done 前只逐任务核件”“`argv`/`cwd`/退出码/原始输出落 `evidence_path`”“退出 0 且原输出满足通过判据”；`p3-card-completion-evidence` 绿；T004 的每张已实施卡都有四件且退出为 0 | 只写“已跑”或“已完成”；只给阶段末汇总；把阶段末统一重跑当卡完成证据；四件缺一仍记 Done；四件齐但退出非零/失败签名/空输出仍记 Done；改了第 2/5 步既有 capture | 把“第 5 步跑过一次”当“卡完成时跑过”→ 测试红；只留一张阶段末重跑件 → 测试红；四件齐但 exit=1 → 不得 Done | 两个技能正文；测试输出；T004 每卡四件原件 |
| AC-P3-002 前置 5/6/7 逐项复验与阻断 | R4 | stage-close 第 1 节有通用“前置任务联合复验”段，按当前任务声明的实际依赖读最终报告与独立判词；本任务 5/6/7 名单在 `quality/evidence/P3/prerequisite-reverify.md`；逐项表每条有报告值／判词值／结论／原件指针／真实入口读数；任务 5/6/7 各有一行总结论（任务 6 必须为 `not_passed`）；未过项有下游失效范围与修复 owner；`p3-prerequisite-reverify` 绿 | 把任务 1–4 也列为必验；只写“看过”；未过项无 owner；拿别的 pass 顶替；重做前置；把 5/6/7 名单写进通用技能当所有任务的固定名单；入口不可用仍记 pass | 任务 5 只抄“18 pass”不做逐项 → 表缺项 → 测试红；任务 6 写“后续门测试通过所以 pass” → 失败；通用技能出现“任务 5、6、7”固定名单 → 失败 | stage-close 通用段；T002 复验表；任务 5/6/7 原件与入口读数 |
| AC-P3-003 经验六落点不另建台账 | R4 | stage-reflection 单元模式含“导航、工具、检查、标准、信息访问、验证”六入口、下一读者、真实动作、不另建台账；`p3-experience-landing` 绿；测试读 `experience-landing.md` 断每条有入口/下一读者/真实动作 | 只写“已记录”；新建台账/清单/技能/阶段；六入口名缺一；没有下一读者 | 写“经验已记录在复盘文件” → 无入口无读者 → 测试红 | stage-reflection 段；经验表；测试 |
| AC-P3-004 本任务试点证据包与未验证项 | R5 | `quality/evidence/P3/` 有每卡四件（含退出 0 与通过判据）、任务 5/6/7 逐项复验表、经验表、未验证四项（干净宿主、真实接续、恢复演练、真实宿主启用）、七步真实回执表；`p3-pilot-evidence` 绿；每项写 `unverified`、owner、恢复条件 | 用摘要代替原件；未验证写成 pass；缺任务 5/6/7 任一项；缺经验表；缺七步回执/卡点/返工/成本；未验证缺一项或没有 owner；把未观察写成效果已达成 | 只写“陌生人续做未做”不写 owner → 测试红；把宿主启用写成 pass → 失败；七步表只写“已走完”无逐步回执 → 失败 | 证据包；测试；未验证表；七步回执表 |
| AC-P3-005 交付物、写集与双路审 | R4/R5 | P3 卡、`spec-delta.md`、索引行草案、同源与异源审查原件、陌生人原答、机械自检、单元复盘、人话卡齐；`git status --porcelain`＋内容哈希相对 `p3-baseline.txt` 的差集只含本卡写集（设计侧已写文件在基线内）；异源有真实外部独立审查原件（至少一路异族 `completed` 语义结果）并逐条处置 findings | 任一件缺；异源记“跳过”；同源冒异源；异源 `unavailable`/failed/空结果却记 pass；diff 越出基线写集；改了 `spec.md`/`index.md`/`decision-log.md` 正文 | 只给审查结论不给原件 → 失败；异源 unavailable 仍写 AC pass → 失败；改了 `phases/index.md` → diff 越界 | 文件路径；审查 JSON；原答；selfcheck；reflection |

## 测试计划

| 测试 | 覆盖 | 位置 |
| --- | --- | --- |
| `p3-card-completion-evidence.test.mjs` | AC-001 | 新建；读 run-phase 与模板字段，断四件与“不得记 Done” |
| `p3-prerequisite-reverify.test.mjs` | AC-002 | 新建；读 stage-close 段，断通用段不含固定 5/6/7 名单；读本任务表断三组、任务级总结论、未过阻断与 owner |
| `p3-experience-landing.test.mjs` | AC-003 | 新建；读 stage-reflection 段，断六入口与“不另建台账” |
| `p3-pilot-evidence.test.mjs` | AC-004/AC-005 | 新建；读任务根 `quality/evidence/P3/` 证据包形状；断言 `ORACLE-P3-DELIVERY`；`断言位置：tests/contract/p3-pilot-evidence.test.mjs:1` |
| `run-checks`／`markdownlint` | AC-005 | 材料与文本 |

## 风险与未决

- **风险 1**：只改文字不落地，执行者仍可自述 Done。恢复＝T001 合同测试断“卡完成时跑 + 只逐任务核 + 退出 0/通过判据 + 不得记 Done”，T004 用真实卡原件证；回退点＝两个技能各一次提交。
- **风险 2**：`run-phase` 由 P5→T001 串行、`phase-template` 由 P2→T001 串行、`stage-close` 由 P1→P2→T002 串行；当前工作树已有 P5/P2 未提交改动。恢复＝T001/T002 开工前重读当前字节；冲突回原写主，不覆盖。
- **风险 3**：任务 5/6/7 的原件打不开或版本漂移。恢复＝记 `unavailable` 与 owner，不换路径、不拿摘要顶替。
- **风险 4**：外部审查 provider 不可用。恢复＝记 `unavailable` 与恢复条件；该 AC 保持 `incomplete`，不记 pass，不拿同源冒异源。
- **未决 1**：P1/P2 实际交付未发生。owner＝P1/P2 执行者；最晚决定时点＝P3/T004 开工前；恢复条件＝P1/P2 交付后 T004 读其当前报告/交接/授权；未解决时状态＝P3 对应证据 `unavailable`，不补造。
- **未决 2**：任务 5“18 pass”与逐项 17 pass 的冲突。owner＝任务 5 报告作者/独立判者；最晚决定时点＝T002 复验表成稿前；恢复条件＝报告作者或判者给出唯一汇总口径并留原件；未解决时状态＝任务 5 相关下游结论停用，AC-P3-002 保持 `incomplete`。
- **未决 3**：任务 6 没有替代 T014 的新全量独立终判。owner＝任务 6 独立判者；最晚决定时点＝T002 复验表成稿前；恢复条件＝新全量独立判词落盘；未解决时状态＝按 `not_passed` 记，任务 6 相关质量结论停用。
- **未决 4**：任务 7 成本三字段缺失。owner＝任务 7 收口执行者；最晚决定时点＝T002 复验表成稿前；恢复条件＝补 `active_minutes`、`commands`、`external_wait_minutes` 的真实读数；未解决时状态＝成本结论 `incomplete`，不填 0。
- **未决 5**：干净宿主、真实接续、恢复演练、真实宿主启用未发生。owner＝包 3 执行者/独立验收者；最晚决定时点＝本任务收口前；恢复条件＝有干净宿主时按真实安装/启用判／真实接续任务完成首步并留回执／有第 5 层持久状态动作时按隔离演练判／有业务输入时按 P1 四类事实判；未解决时状态＝`unverified`，不得写成通过。

## Appendix P3-2 — 编号对照

| 本文编号 | 需求 | 说明 |
| --- | --- | --- |
| FR-P3-001 | R4 | 每卡完成当场测试四件 |
| FR-P3-002 | R4 | 前置任务 5/6/7 联合复验与阻断 |
| FR-P3-003 | R4 | 经验落六入口，不另建台账 |
| FR-P3-004 | R5 | 本任务试点证据包与未验证项 |
| FR-P3-005 | R4/R5 | 交付物、写集与双路审 |

