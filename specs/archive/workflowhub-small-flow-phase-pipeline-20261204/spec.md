# 功能规格：小改动边设计边开发、入口四档全靠人手选

本文件写给两条路线的执行者与读这份流程的审查者。
读完要能回答三件事：第一行代码什么时候可以开始；档位由谁定；哪一处写了这条规则。

本节只含包 1 的增量，覆盖需求 1、2、3、8；375 行以后是包 2／4／6 追加的节。
包 2 至包 7 与包 5 各追加自己的节，不重写本包的判据。

## 这是什么，给谁用？

给以后选「小改动」档任务的人，和以后读这份流程判它对不对的人。
它要解决的问题一句话：小改动任务的第一行代码，今天必须等全部设计做完才能写。

## 一页看懂：谁要什么结果，怎么算通过？

- 用户结果一：用户在入口选完档位就跑，机器不再自己算一档。
- 用户结果二：第一张 Phase 卡被确认后立刻开工，不等第二张卡设计完。
- 怎么算通过：一份只写一行档位选择的日志能读出该档；
  一次两 Phase 的小改动任务里，第一张卡的开工早于第二张卡的确认。

## 为什么做，给谁用？

### 需求 1：小改动流程改成和普通任务类似

- **原话**：「我现在希望优化改造一下迷你/简单任务的流程，改成和普通任务类似」。
- **原件**：`quality/evidence/decision-log-refs/talk/2026-12-04-001-raw-requirement.md` 第 11 行。
- **意图**：让轻档不再是一条断裂的捷径，复用普通路线已经验证过的分包、
  规格与 Phase 设计方法，而不是另写一套。

- **判解决的标志**：小改动任务从开工到第一行代码的时间，不再等于全部设计完成的时间。
  **不是**「流程里多了几个 Phase」，也**不是**「多了几个技能名字」。

### 需求 2：分包完成后用 spec-maker 做 spec 和 phase 设计

- **原话**：「分包完成后使用spec-maker进行spec和phase的设计」。
- **原件**：同上一份原件的第 1 段。
- **意图**：小改动也走 spec-maker 这一套，产出真 spec 与独立 Phase 文件。
- **现状障碍**：`skills/spec-maker/SKILL.md` 第 51 行逐字写着「本技能只服务普通路线；
  小改动、复杂、规划各按自己的 flow，不读本技能」。不放开这一行，
  写「派 spec-maker」就是一句空话。

### 需求 3：每确定一个 phase 设计就立刻派子代理用 run-phase 开工

- **原话**：「每确定一个phase的设计之后，就可以立刻派一个子代理执行run-phase技能
  立刻开始这个phase的开发、验收和审查」。

- **意图**：设计与开发流水化，第 N 个 Phase 设计完即可开挖，不等全部设计完。
- **确认点**：用户 2026-12-04 另答「按照spec-maker的标准，设计完成后方案卡给到主会话，
  主会话给我确认后，就可以开工了」（答复 U-006）。确认保留，
  从「一次确认全部」改成「逐个 Phase 确认」，未答不开工。

### 需求 8：小改动不用判断，四档全改手动选择

- **原话**：「小改动不用判断，只通过开始的任务类型选择来选择不同的类型，
  包括普通、复杂、规划也是一样，都通过手动选择！」。

- **原件**：`quality/evidence/decision-log-refs/talk/2026-12-04-002-design-decisions.md`。
- **意图**：入口不再先摆七项事实算推荐档位，只把四档列全问一次，用户选什么就跑什么。
- **不做什么**：不删四档本身，不改入口路由表那四行，也不改问法。

### 背景是什么？

小改动路线现在自认未验证：`workflows/make-decision/flows/small/SKILL.md` 第 23 行逐字
「本路线当前未验证真实轻档步骤证据」。
本次做完也不宣称「轻档已被验证可用」，那要真跑一次小改动任务。

## 已核实的事实与假设是什么？

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-001 | 入口函数 `evaluateEntryRoute` 已不被运行时调用，但它的产物仍被读 | verified | `grep -rn evaluateEntryRoute runtime/ tools/` 为空；`runtime/task/final-chain-runner.mjs` 第 236 行读入口原件 |
| PFACT-002 | 判级读取器要求入口原件七项布尔，与七条判级事实各带来源 | verified | `runtime/task/final-chain-runner.mjs` 第 239–249 行；`runtime/task/final-chain.mjs` 第 36–40 行；读于 2026-12-04，基线 `ebff3624` |
| PFACT-003 | 小改动路线写死「1 个 Phase」与「一次确认」 | verified | `workflows/make-decision/flows/small/SKILL.md` 第 65 行、第 79–81 行 |
| PFACT-004 | 小改动九步里实施在第 7 步，中间没有逐 Phase 交接点 | verified | 同文件第 37–99 行（九步正文）；`flows/small/steps.json` 九个 `step_slug` |
| PFACT-005 | spec-maker 正文声明只服务普通路线 | verified | `skills/spec-maker/SKILL.md` 第 51 行 |
| PFACT-006 | 一条两 Phase 的小改动任务现在要多久才写第一行代码 | unknown | 无读数；owner 主会话；影响 AC-FLOW-001 的基线；本包不拿它当通过条件 |

七条判级事实在入口不再必填后，仍可由作者按需写进日志，只是不再阻断判级。
这是本包的取舍，见「接口与失败语义」。

## 做成什么样？

功能的边界写在下面五条需求声明里，验收判据只在 Appendix A。

- **FR-ENTRY-001**：入口只问一次四档。入口把 `小改动`、`普通`、`复杂`、`规划`
  四个名字就地列全，问一次，用户原答写成一行 `- 用户选择：<档位>`。
  不再调用入口评估函数，不给推荐档位，不摆七项事实。

- **FR-ENTRY-002**：判级只认用户选择与原 ref。最小日志逐字两行：
  `- 用户选择：<档位>` 紧跟 `- 原 ref：<可回读 ref>`。
  判级读取器只在两件成立时判该档，即日志里有最新一行用户选择，
  且这一行自己的原 ref 指向可安全回读的原件。
  缺任一件就回落复杂，并写出具名原因。
  这一条比答复 U-008 的「只认一行」更窄：多要求原 ref 可回读，代价是作者多写一行；
  理由是删掉原 ref 就没有 provenance，`resolveLevel` 今天也读不到来源。

- **FR-FLOW-001**：小改动按 Phase 交接。这条路线不再写死 Phase 数量，
  也不再「一次确认全部」；Phase 数按拆包结果定，且不新增数量门。

- **FR-FLOW-002**：逐 Phase 确认后立刻派 run-phase。每写完一张 Phase 卡，
  主会话把它展示给用户；用户确认后，主会话立刻派一个子代理用 run-phase 开工；
  设计流不停，继续写下一张卡。未确认不开工。

- **FR-SPECMAKER-001**：spec-maker 服务小改动并逐卡交主会话。spec-maker 正文
  不再排除小改动路线；小改动路线下它每写完一张 Phase 卡就交主会话，不等整包写完。

- **FR-SPECMAKER-002**：执行阶段设计的子代理自派二级审查。派去设计 Phase 的
  spec-maker 实例，按技能第 11 步自己派同源独立与外源 bundle 两路审查；
  没派即该单元未完成，不等主会话代派。

- **FR-SPECMAKER-003**：核心单元技能有完整审查三段式。spec-maker 与 task-maker
  的技能正文各有一节专门写同源与异源两路审查，形状与 decision-maker、phase-maker 同构。

状态的八个面：默认态是用户已选档且材料为空；空态是还没有 Phase 卡，不算错；
错误态是日志有选择但原 ref 读不到，此时判级回落复杂并写原因；
无加载态；取消态是用户改档或改方向，按既有「中途重判」追加记录；
边界态是只有一张卡时逐 Phase 确认只发生一次；无权限面；
竞态态是两个 Phase 同时写，归包 2，本包只要求同一时刻派一个执行子代理。

## 打算怎么做？

### 方案 1：改现有小改动档，并收窄判级读取器（选定）

代价：要动两条运行时读取器与五个测试文件，改动面最大。
理由：只有让「正文要求」和「机器判据」同时改，跳过才会红。

### 方案 2：只改文档（被否）

在小改动正文里加一句「每 Phase 完就可以开工」。
否的理由：上一个任务就是这么做的，提交 `ec18233c` 自陈「四个根 steps.json 未动」，
加完之后拆包仍可完全不跑，没有任何东西会红。
唯一适用条件：只有一个人用且他每次读正文；本仓不是。

### 方案 3：另起第五档（被否）

保留小改动，另加一个「流水线档」。
否的理由：撞三处硬编码，即 `runtime/task/final-chain.mjs` 第 4 行的级别白名单、
检查器的级别词表、`tools/cli/run-checks.mjs` 第 848 行的级别词；用户也已定改现有档。

### 方案 4：保留七项判级事实，只删入口评估（被否）

否的理由：用户的诉求是「不用判断」。留着七项事实仍要作者先判一遍再写，
判断只是从函数搬进了人手，入口一样重。

## 阶段大纲：几个阶段，各交什么？

两步，各交一个能独立验收的结果。

- 第一步：入口四档全靠人手选，判级只认用户原话。交完，一份只写一行选择的日志
  就能读出该档，且任何档位的任务都不会被机器改判。

- 第二步：小改动路线按 Phase 交接，spec-maker 接这条路线并逐卡交卡。
  交完，第一张卡确认后就能开工，不必等第二张卡。

两步不并：它们的消费者不同（四档全部任务对只有小改动），
验收判据也不同（读一行日志对看两个时刻的先后）。
两步也不拆细：第一步的正文与读取器必须同批改，否则文档说一套、机器判一套。

## 谁先谁后？

第一步先做，第二步后做，两步串行。
理由：第二步要写「第 1 步的档位手动选择」，这句话得先把第一步的口径定下来；
两处共享 `flows/small/SKILL.md`、`flows/small/steps.json` 与
`tests/contract/make-decision-flows.test.mjs` 三个路径，后写者开工前重读前写者字节。
写集相交不制造环，只制造先后。

## 还有什么没定？

- 未决 1：`decision-log.md` 的「编号对照」表把需求 7 至 10 映射到已移出需求表的旧条目，
  与第 2 段需求表不一致。owner：主会话。影响：本包只用 U-007、U-008 记需求 8，
  不引用 R-008，避免把旧语义带进判据。关闭条件：编号对照表按现需求表重排。

- 未决 2：跨包共享登记不全。实际相交有两组：
  ① 包 3 的 P6 与本包相交六处，即 `workflows/make-decision/SKILL.md`、
  `flows/small/SKILL.md`、`flows/small/steps.json`、`flows/normal/SKILL.md`、
  `flows/planning/SKILL.md` 与 `tests/contract/make-decision-flows.test.mjs`；
  ② 包 7 与本包相交 `flows/small/SKILL.md` 与 `skills/task-maker/SKILL.md`。
  两包都排在本包之后（P6 的依赖已写 `P1、P2、P3、P4、P5`）。本包先写，它们后写并重读本包当前字节；
  本包不依赖它们，也不替它们改审查句。
  owner：主会话（跨包共享登记）。关闭条件：跨包风险表按上面两组补齐。

- 未决 3：入口脚本 `workflows/make-decision/scripts/entry-evaluation.mjs` 本次不删文件。
  PFACT-001 已核运行时不再调用它，所以正文的动作是「不再要求调用」，
  不是「停用调用」。owner：入口路由 owner。影响：它只剩测试与历史消费者；
  下一次碰入口时按 move-map 把 role 改成 history、named_data_readers 去掉 SKILL.md，
  或直接删除并改四个 import。

## 实现设计（全局权威）

本节只写全局决定；每张 Phase 卡只写自己的增量，不复制本节。

### 代码锚点

现状与目标的差异按符号写，行号是 2026-12-04、基线 `ebff3624` 的快照，会漂移，不作契约。

- `runtime/task/final-chain-runner.mjs` 的
  `levelInput(decisionLog, read, limits)`：
  现状读入口原件、解析七项布尔、扫七条判级事实（第 235–249 行）；
  目标只读最新一行用户选择与它自己的原 ref（第 232–234 行），删入口原件与事实两段。
  返回值形状 `{selected, confirmed, source}` 三键不动，只让 `confirmed` 只由原 ref 决定。

- `runtime/task/final-chain.mjs` 的 `resolveLevel(materials)`：现状除选择与原 ref 外
  还要求 `declaration.entrySource` 可安全回读、七条事实齐（第 36–40 行）；
  目标删这两段，保留第 20–34 行与第 41–42 行的冲突与失效判定。
  成功分支仍返回 `{value, declared:true, source:"level-declaration"}` 三键，不加字段。

- `workflows/make-decision/SKILL.md` 的「入口路由」第 1 至 7 条：现状第 1 条要求
  同批展示七项事实、第 2 条才问档；目标把第 1 条改成只列四档并问一次。
  该节末尾的四档路由表四行与 7 条编号项数量保持逐字不动。

- `workflows/make-decision/flows/small/SKILL.md` 的步骤区：现状九步、
  第 5 步写「1 个 Phase」、第 6 步一次确认、第 7 步才实施；
  目标七步，第 5 步换成逐 Phase 设计、确认、开工的流水步。

- `skills/spec-maker/SKILL.md` 的「这个技能管什么、不管什么」第 3 条（第 51 行）
  与第 6、10 步：加「小改动路线每写完一张卡就交主会话」一句。

### 接口与失败语义

- **接口**：判级读取器对外仍是 `{value, declared, source}`（成功）与
  `{value:"complex", declared:false, source:"fallback-complex", reasons, owner}`（失败）。
  两处消费方（`record-step-evidence.mjs` 的 `declaredNormalLevel`、十个环的适用性表）
  不改参数、不加字段。

- **数据流**：日志「级别与路线」一节 → 最新一行用户选择 → 该行原 ref 回读 →
  `declared` 真假 → 各环适用性。日志外无新状态、无新文件。

- **失败语义**：五种都回落复杂并写具名原因，具名是：缺用户选择、缺原 ref、
  原 ref 读不到、选择与原 ref 不对应、既有声明里 `conflict` 或 `invalidatedByRisk` 为真。
  后两个是 `resolveLevel` 今天已有的字段，本包不新增字段，也不重定义它们的含义；
  回落是既不静默也不冒充用户授权。

- **保留的旧行为**：多行历史选择取最新一行；旧日志缺「原 ref」就回落复杂并记缺口，
  不为旧日志补造值。

- **新增控制面**：`N/A — 不新增 stage、gate、字段或命令`。
- **全局写面边界**：只改 `workflows/make-decision/`、`skills/spec-maker/`、
  一份日志模板、两条运行时读取器、相关测试与登记表。

- **回滚**：撤回两条读取器即回到「要入口原件加七项事实」；撤回小改动两份文件即回到九步。
  两侧可分别回滚，互不牵动。

### 需求到阶段追踪

本表只到 Phase；Phase 内的任务由该卡自己的「来源 / FR / AC」承接，规格不重复记任务。

| Source | FR | AC | Phase | oracle |
| --- | --- | --- | --- | --- |
| U-007、U-008（需求 8） | FR-ENTRY-001 | AC-ENTRY-002 | P1/T002 | ORACLE-FLOW-STEPS |
| U-007、U-008（需求 8） | FR-ENTRY-001、FR-ENTRY-002 | AC-ENTRY-001 | P1/T001 | ORACLE-P1-DECLARATION |
| R-001（需求 1） | FR-FLOW-001 | AC-FLOW-001 | P1/T003 | ORACLE-FLOW-STEPS |
| R-003（需求 3）、U-006 | FR-FLOW-002 | AC-FLOW-002 | P1/T003 | ORACLE-FLOW-STEPS |
| R-002（需求 2）、U-004 | FR-SPECMAKER-001 | AC-SPECMAKER-001 | P1/T004 | ORACLE-FLOW-STEPS |
| 需求 18（U-018） | FR-SPECMAKER-002 | AC-SPECMAKER-002 | P1/T005 | ORACLE-FLOW-STEPS |
| 需求 19（U-019） | FR-SPECMAKER-003 | AC-SPECMAKER-003 | P1/T005 | ORACLE-FLOW-STEPS |
| R-004（需求 4）、U-005 | FR-PAR-001、FR-PAR-002 | AC-PAR-001 | P2/T006 | ORACLE-PAR-STEP-EVIDENCE |
| R-004（需求 4）、U-005 | FR-PAR-001 | AC-PAR-002 | P2/T007 | ORACLE-PAR-REVIEW-ROW |
| R-004（需求 4）、U-005 | FR-PAR-002 | AC-PAR-003 | P2/T008 | ORACLE-PAR-CURSOR-READ |
| R-004（需求 4） | FR-PAR-004 | AC-PAR-004 | P2/T008 | ORACLE-PAR-CURSOR-DOC |
| R-004（需求 4）、U-009 | FR-PAR-003 | AC-PAR-005 | P2/T009 | ORACLE-PAR-WRITE-SET-OVERLAP |
| R-011（需求 7）、U-011、U-014 | FR-BREAKDOWN-001 | AC-BREAKDOWN-001 | P3/T010 | ORACLE-BREAKDOWN-GATE |
| R-011（需求 7）、U-011、U-014 | FR-BREAKDOWN-001 | AC-BREAKDOWN-002、AC-BREAKDOWN-003 | P3/T011 | ORACLE-BREAKDOWN-CONTENT |
| R-021（需求 21）、U-023、U-024 | FR-BREAKDOWN-001 | AC-BREAKDOWN-002 | P3/T011 | ORACLE-BREAKDOWN-CONTENT |
| R-009（需求 9）、U-016、U-017 | FR-DELEG-001、FR-DELEG-004、FR-DELEG-006 | AC-DELEG-001、AC-DELEG-002、AC-DELEG-004 | P4/T012 | ORACLE-DELEG-SIX-ENTRY |
| R-009（需求 9）、U-016、U-017 | FR-DELEG-001、FR-DELEG-006 | AC-DELEG-003、AC-DELEG-004 | P4/T013 | ORACLE-DELEG-TWO-LAYER |
| R-018（需求 18）、U-021 | FR-DELEG-002、FR-DELEG-003、FR-DELEG-005 | AC-DELEG-005、AC-DELEG-006（007 已并入 AC-TRIPART-001） | P4/T014 | ORACLE-DELEG-THREE-PART-SPEC |
| R-009（需求 9）、R-018、U-021 | FR-DELEG-002、FR-DELEG-005 | AC-DELEG-005、AC-DELEG-006（007 已并入 AC-TRIPART-001） | P4/T015 | ORACLE-DELEG-THREE-PART-DM |
| R-018（需求 18、19、20）、U-021 | FR-DELEG-002、FR-DELEG-005、FR-DELEG-006 | AC-DELEG-006、AC-DELEG-008、AC-DELEG-009 | P4/T016 | ORACLE-DELEG-THREE-PART-EXEC |
| R-005（需求 5）、U-004、U-007 | FR-QUAL-001 | AC-QUAL-001 | P6/T024 | ORACLE-QUAL-NO-EXEMPTION |
| R-005（需求 5）、U-004 | FR-QUAL-002 | AC-QUAL-002 | P6/T025 | ORACLE-QUAL-SHARED-REVIEW |
| R-005（需求 5）、U-004 | FR-QUAL-003 | AC-QUAL-003 | P6/T026 | ORACLE-QUAL-EVIDENCE-POINTER |
| R-005（需求 5）、U-007 | FR-QUAL-004 | AC-QUAL-004 | P6/T027 | ORACLE-QUAL-RING9-REQUIRED |
| R-005（需求 5）、U-004 | FR-QUAL-004 | AC-QUAL-005 | P6/T028 | ORACLE-QUAL-TWO-FACE-PARITY |
| R-005（需求 5） | FR-QUAL-005 | AC-QUAL-006 | P6/T029 | ORACLE-QUAL-CONSUMER-EVIDENCE |
| R-010（需求 10）、U-016 | FR-ONE-001、FR-ONE-003 | AC-ONE-001、AC-ONE-003 | P5/T017 | ORACLE-ONE-FIVE |
| R-010（需求 10） | FR-ONE-002、FR-ONE-003 | AC-ONE-002、AC-ONE-003 | P5/T018 | ORACLE-ONE-GRID |
| R-010、R-011、R-012（需求 10、11、12、16）、U-005、U-006 | FR-CONC-001、FR-CTX-001 | AC-CONC-001、AC-CONC-002、AC-CONC-003、AC-CTX-001 | P5/T019 | ORACLE-CONC-PAIR |
| R-013（需求 13） | FR-DETAIL-001 | AC-DETAIL-001 | P5/T020 | ORACLE-DETAIL-FOUR |
| R-015、R-017（需求 15、17）、U-018 | FR-HUMANCARD-001、FR-PUBLISH-001 | AC-HUMANCARD-001、AC-PUBLISH-001 | P5/T021 | ORACLE-PUBLISH-ORDER |
| R-016（需求 16，已并入需求 11） | FR-CONC-001（只引用，不承接） | AC-CONC-003（与需求 11 同一条） | P5/T019 | ORACLE-CONC-PAIR |
| R-023（需求 23） | 不承接（owner = `tools/cli/` 检查器维护者） | 无 AC：本任务明确不做，见包 7 增量「需求 23、24 的归属」节 | — | — |
| R-024（需求 24） | 不新增 FR：动作已在设计阶段完成 | 无 AC：7 张卡的就绪表已全部过白名单实测 | P1–P7（设计期已落） | — |
| R-018、R-019、R-020（需求 18、19、20）、R-025（需求 25）、U-021 | FR-SELFDISPATCH-001、FR-TRIPART-001 | AC-TRIPART-001、AC-SELFDISPATCH-001、AC-DELEG-007（已并入本条，同判据同证据） | P5/T022 | ORACLE-TRIPART-PARITY |
| R-014、R-018（需求 14、18） | FR-REVIEWPT-001 | AC-REVIEWPT-001 | P5/T023 | ORACLE-REVIEW-LANDING |
| R-022（需求 22） | FR-DISPATCH-001（只引用 FR-SELFDISPATCH-001，不承接） | AC-DISPATCH-001 | P5/T019 | ORACLE-CONC-PAIR |
| R-006（需求 6） | FR-GUIDE-001 | AC-GUIDE-001 | P7/T030 | ORACLE-GUIDE-PARALLEL |
| R-006（需求 6） | FR-GUIDE-002 | AC-GUIDE-002 | P7/T031 | ORACLE-GUIDE-NOTES |
| R-006（需求 6） | FR-GUIDE-003 | AC-GUIDE-003 | P7/T032 | ORACLE-GUIDE-SHAPE |
| R-006（需求 6） | FR-GUIDE-004 | AC-GUIDE-004 | P7/T033 | ORACLE-GUIDE-REPLAY |

### 全局验证策略

- **基线红与门禁口径**：`tests/contract/make-decision-flows.test.mjs` 第 222 行复杂 15 步
  基线比对是既有红，本包不改它；因此这张文件的门禁一律带 `-t "<具名断言>"` 只跑本次改动
  那一条，不要求整份文件退出 0。整份文件退出 0 在修好那条既有红之前不可达，不作任何 AC 的
  通过条件。

- **测试面**：契约面三处，即 `tests/contract/final-chain-declarations.test.mjs`、
  `tests/contract/make-decision-flows.test.mjs`、
  `tests/contract/check-stage-steps.test.mjs`；方法面一处，
  即 `tests/contract/p8-method-readback.test.mjs`。

- **现在可跑的一条命令**：
  `npx vitest run tests/contract/final-chain-declarations.test.mjs`（cwd 为仓库根）。

- **这条命令证到哪**：证明判级读取器在受控输入下的真假分支；
  **证不到**一次真实任务跑起来快了多少，那要 AC-FLOW-002 的消费回放。

- **测试命令形态**：这几个文件是 vitest 格式，用 `node --test` 跑会抛装置错误，
  不是测试失败；正确命令是 `npx vitest run <文件>`。

- **基线红**：`tests/contract/make-decision-flows.test.mjs` 第 222 行复杂 15 步基线比对
  是既有红，任何门禁读数都要先区分它与本次造成。

- **汇合责任**：本包两步各自给自己的 AC 出结论；跨包的最终汇合归包 5。

## 怎么算通过？

### 验收判据在哪里？

判据只在 Appendix A，通过、失败、证据三件都写在那里。
正文与 decision-log 只给指针，例如「判据见 Appendix A 的 AC-ENTRY-001」。

### 判定对象怎么与需求对齐？

判定对象是这份流程与它的读取器，不是某个业务页面。
需求说的是「第一行代码更早」「档位由人选」，验收也在这两个行为上判；
降级到受控任务库副本时，副本证据不能冒充真实任务的行为，只算方法可用。

### 验收对象是什么？

`N/A — 本任务不是页面也不是服务`。
理由：仓库根无 `apps/` 目录，本包写集只有 `.md`、`.json` 与 `.mjs`。
未执行 `checkAcceptanceObject`；owner：计划作者；影响：无 Web 五项与 CLI 分支合同可填。
这条不是「已核非 UI」的机器结论，只是如实说明本节未适用。

## 测试计划是什么？

| 测试面 | 适用性 | oracle 与命令归属 | 覆盖上限 |
| --- | --- | --- | --- |
| 判级单元面 | 适用 | `ORACLE-P1-DECLARATION`，命令在 P1 卡 | 只证受控输入的真假分支 |
| 材料契约面 | 适用 | `ORACLE-FLOW-STEPS`，命令在 P1、P2 卡 | 只证材料形状与编号，不证真跑 |
| 方法回读面 | 适用 | `ORACLE-FLOW-STEPS` 的 `spec-maker` 那条断言，命令在 P2 卡 | 只证正文不再排除小改动、且两节两路审查在场 |
| 浏览器面 | 不适用 | 本包无页面、路由、组件或样式改动 | 不产生截图与视觉证据 |
| 端到端任务面 | 适用 | AC-FLOW-002 的消费回放，命令与落点在 P2 卡 | 只证一条两 Phase 任务，不外推 |

## 有什么风险和未决？

| 编号 | 风险 | 触发 | 后果 | 缓解 | 回退 |
| --- | --- | --- | --- | --- | --- |
| RISK-001 | 判级收窄后旧日志回落复杂 | 旧日志缺「原 ref」 | 普通任务被当复杂跑十五步 | 旧日志按既有语义读，缺项记缺口，不造值 | 撤回两条读取器改动 |
| RISK-002 | 七步重排后检查器对不上 | `steps.json` 与正文不同步 | 步骤证据全部不可用 | 改完立刻跑检查器与两份契约测试 | 恢复九步原样 |
| RISK-003 | 测试同批改漏 | 漏改某一处精确比对断言 | 契约测试红 | 按「会挂的测试」清单逐个跑并贴退出码 | 逐个恢复，不删断言求绿 |
| RISK-004 | 包 3 或包 7 后写覆盖本包改动 | 两包先后写同一批文件 | 小改动正文与入口正文回退 | 索引点明先后写主，后写者重读前写者字节 | 回原写主按当前字节重写 |

- 未决：见「还有什么没定？」三条；每条都有 owner 与关闭条件。
- 不在本包内：独立审查轴、逐条 AC 证据目录（包 3）；两 Phase 同时写代码（包 2）；
  上下文包规格（包 7）。

## Appendix A — 验收判据（唯一权威）

每条承诺如何验证、通过、失败并留下证据，只在本节写一份。

- [ ] **AC-ENTRY-001**：四份各只写一行选择与原 ref 的日志，判级各读出用户所选的那一档。
  关联 FR-ENTRY-002；判据也验 FR-ENTRY-001 的落点。
  判定方式：机器可判；判定时点：P1/T001 改完、独立判者接手时。
  验证：判者用受控日志跑 `npx vitest run tests/contract/final-chain-declarations.test.mjs`，
  并另跑一次只含选择与原 ref 的最小日志，读回 `value` 与 `declared`。
  通过：四档各一份最小日志，分别读出 `value=small|normal|complex|planning`
  与 `declared=true`；日志里没有任何入口原件、没有任何七条判级事实，仍然读出同一档。
  复杂档的入口段在根 SKILL「入口路由」里（P1/T002 的写集），不需要另建 flow 目录。
  失败：读出 `value=complex` 或 `declared=false`，即判不通过。
  反例一：把「原 ref：」这一行整行删掉，仍读出 `declared=true` ——
  说明判据没要求原 ref 字段，判不通过。
  反例二：把原 ref 挪到离选择行很远的地方（中间隔两行以上），仍读出 `declared=true` ——
  说明判据没把原 ref 绑在选择行上，判不通过。
  **2026-12-05 修正**：原反例二写「把原 ref 指向不存在的文件，仍读出 `declared=true` —— 同上」，
  **那条实现不了，已改成上面这条**。原因：`resolveLevel(materials)` 是**纯函数**，
  它只读传进来的文本，**不碰文件系统**（`runtime/task/final-chain.mjs:18`）。
  所以「文件不存在」这件事它根本看不见，写这条判据等于要求纯函数去 `stat` 文件。
  本条的实质判据是**文本契约**：最新一行用户选择 + 紧跟它的「原 ref：」字段，
  不是「那个路径真的存在」。文件是否可读由别的环节判（`readSource`），不在本条。
  反例三：把用户选择行改成「推荐级别：小改动」，仍读出 `declared=true` ——
  说明推荐被当成了用户选择，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-ENTRY-001/doc-1`。

- [ ] **AC-ENTRY-002**：入口正文与四个步骤表不再要求自动判档，四档路由表逐字不变。
  关联 FR-ENTRY-001。
  判定方式：机器可判加只能人读；判定时点：P1/T002 改完、独立判者接手时。
  验证：判者跑
  `npx vitest run tests/contract/make-decision-flows.test.mjs -t "entry order uses only entry facts"`
  （只跑本包改动的那一条，避开第 222 行既有红），
  再让一位没写过这张卡的读者只读入口一节，说出第一步做什么。
  通过：测试退出 0；读者说出「列全四档、问一次、把原答写成一行」，
  且指不到任何「调用入口评估」或「展示七项事实」的句子。
  失败：读者仍被要求先看推荐档位，或路由表四行有任何一字改动，判不通过。
  反例一：入口一节仍留着「同批展示七项入口事实」一句，而测试仍绿 ——
  说明测试被改成只认档位名，判不通过。
  反例二：路由表被顺手重排成三档 —— 读者数出的档位不是四个，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-ENTRY-002/doc-1`。

- [ ] **AC-FLOW-001**：小改动路线不再写死 Phase 数量，也不再一次确认全部。
  关联 FR-FLOW-001。
  判定方式：机器可判；判定时点：P1/T003 改完、独立判者接手时。
  验证：判者跑
  `npx vitest run tests/contract/make-decision-flows.test.mjs -t "small"`
  （只跑小改动那组断言，避开第 222 行既有红）。
  不再用 `check-stage-steps` 判步数：它读的是步骤证据，缺 `--task-path` 时全步不可用，
  数不出步数。步数只由上面那条 vitest 断言读。
  通过：正文与步骤表步数一致、末步仍是收尾；正文里读不到「1 个 Phase」的限制句；
  读者能指出哪一步产生「逐 Phase 确认」这件事。
  失败：正文仍写死一个 Phase，或步骤表与正文步数对不上，判不通过。
  反例一：在运行时或检查器里加一个按档位的 Phase 数上限 —— 这是禁止的运行时门，判不通过。
  （文档里写「1–2 个 Phase」不算此项：普通路线今天就这么写并被测试接受，本包不连坐。）
  反例二：正文删了限制句但步骤表还是九步 —— 两处不一致，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-FLOW-001/doc-1`。

- [ ] **AC-FLOW-002**：一次两 Phase 的小改动任务里，第一张卡的开工早于第二张卡的设计完成。
  关联 FR-FLOW-002；确认点答复 U-006。
  判定方式：需真实环境，可用自动化采集判；判定时点：P2 开发完成、执行者交回时。
  验证：一个没参与本包写作的执行者，只读改后的正文，在受控任务库里走一遍；
  第一张卡确认后派 run-phase 开工，设计流继续写第二张卡。
  他要在原件里记下三个时刻：第一张卡确认、第一张卡派发、第二张卡设计完成。
  通过：第一张卡的派发时刻早于第二张卡的设计完成时刻，也早于第二张卡的确认时刻；
  第二张卡在设计流里确实存在；派发原件里有子代理身份与 `run-phase` 技能名，
  以及该 Phase 的开发、验收、审查三件产物。
  失败：三个时刻分不出先后，或第一张卡派发晚于第二张卡设计完成，判不通过。
  反例一：两张卡都设计完才一起确认、一起派工 —— 第一张派发晚于第二张设计完成，判不通过。
  反例二：第一张卡没经用户确认就直接派工 —— 少一次确认原件，判不通过。
  反例三：第二张卡先设计完、再回头确认第一张 —— 派发仍晚于第二张设计完成，判不通过。
  反例四：派了子代理但没跑 run-phase（没有开发/验收/审查三件产物）—— 需求 3 未承接，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-FLOW-002/consumer-run/timeline.md`
  （同一目录下的两张卡与回执作附带件，不当唯一证据）。

- [ ] **AC-SPECMAKER-001**：spec-maker 接小改动路线，并逐张卡交主会话。
  关联 FR-SPECMAKER-001；答复 U-004。
  判定方式：机器可判加只能人读；判定时点：P1/T004 改完、独立判者接手时。
  验证：判者跑
  `npx vitest run tests/contract/make-decision-flows.test.mjs -t "spec-maker"`
  （本包在 T002 往这份文件新增一条路线断言，只跑这一条，不跑整份文件）；
  再让一位没写过这张卡的读者读 spec-maker 正文，说出它服务哪几条路线、何时交卡。
  通过：测试退出 0；读者答出「普通与小改动两条路线」与「小改动下每写完一张卡就交」，
  并指出第 6 步或第 10 步的落点；
  同一份证据里还要有该次回放的 spec-maker 实例标识，以及它产出的 spec 增量与两张卡，
  能证明卡是它写的，而不只是「正文这么说」。
  失败：读者仍读到「只服务普通路线」，或答不出逐卡交卡的时刻，判不通过。
  反例一：只删「只服务普通路线」半句，保留「不读本技能」—— 读者仍会拒绝，判不通过。
  反例二：正文写了逐卡交卡，但小改动正文仍写「一次确认全部」—— 两处相反，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-SPECMAKER-001/doc-1`。

- [ ] **AC-SPECMAKER-002**：小改动路线派出的 spec-maker 实例自己派了两路审查。
  关联 FR-SPECMAKER-002；需求 18 原话「所有执行phase设计的子代理需要自己派二级子代理执行审查」。
  判定方式：只能人读加机器可读的路径存在性；判定时点：P1/T005 改完、独立判者接手时。
  验证：判者让一个没参与写作的读者只读小改动正文与 spec-maker 正文，
  说出「谁派两路审查」；再核该实例交回的审查原件路径确实存在。
  通过：两份正文都写清由该实例自派，不等主会话；原件路径可打开；
  没派两路时该单元判未完成，不是「等主会话补」。
  失败：正文写「由主会话派审查」，或没派也判完成，判不通过。
  反例一：正文只写「按第 11 步」而不写「自派、不等主会话」—— 读者仍会等主会话，判不通过。
  反例二：派了同源、没派外源，仍判完成 —— 两路缺一，判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-SPECMAKER-002/doc-1`。

- [ ] **AC-SPECMAKER-003**：spec-maker 与 task-maker 正文各有一节两路审查。
  关联 FR-SPECMAKER-003；需求 19 原话「核心单元技能必须有一步是专门进行同源和异源审查」。
  判定方式：机器可判；判定时点：P1/T005 改完、独立判者接手时。
  验证：判者跑
  `npx vitest run tests/contract/make-decision-flows.test.mjs -t "spec-maker"`
  （同一批断言里加一条「两节都在场、节名同构」），再用 grep 数两份正文各有一节。
  通过：两份正文各有且只有一节写同源与外源两路审查，节名与 decision-maker、
  phase-maker 的同类节同构；步数编号仍连续。
  失败：只有一份有，或那一节只写「按 wh-review 走」而没有两路，判不通过。
  反例一：把两路审查写进第 11 步的普通段落、不单独成节 —— 读不到「专门一步」，判不通过。
  反例二：task-maker 抄了 decision-maker 的整节但没写自己的产物位置 —— 判不通过。
  证据：`quality/evidence/make-decision/P1/acceptance/AC-SPECMAKER-003/doc-1`。

## Appendix B — 需求与编号对照

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 1 | R-001 | 小改动改成和普通类似 |
| 需求 2 | R-002 | 用 spec-maker 做 spec 与 Phase |
| 需求 3 | R-003 | 每 Phase 设计完立刻开工 |
| 需求 8 | U-007、U-008 | 四档全靠手动选择（编号对照表此行为旧值，见未决 1） |
| 功能需求一 | FR-ENTRY-001 | 入口只问一次四档 |
| 功能需求二 | FR-ENTRY-002 | 判级只认用户选择与原 ref |
| 功能需求三 | FR-FLOW-001 | 小改动按 Phase 交接 |
| 功能需求四 | FR-FLOW-002 | 逐 Phase 确认后立刻开工 |
| 功能需求五 | FR-SPECMAKER-001 | spec-maker 服务小改动并逐卡交卡 |
| 验收一 | AC-ENTRY-001 | 一行日志读出所选档 |
| 验收二 | AC-ENTRY-002 | 入口不再自动判档 |
| 验收三 | AC-FLOW-001 | 不再写死 Phase 数量 |
| 验收四 | AC-FLOW-002 | 第一张卡开工早于第二张卡确认 |
| 验收五 | AC-SPECMAKER-001 | spec-maker 接路线并逐卡交卡 |
| 需求 18 | U-018 | 执行阶段设计的子代理自派二级审查 |
| 需求 19 | U-019 | 核心单元技能须有专门的两路审查一步 |
| 功能需求六 | FR-SPECMAKER-002 | spec-maker 实例自派两路审查 |
| 功能需求七 | FR-SPECMAKER-003 | 单元技能有完整审查三段式 |
| 验收六 | AC-SPECMAKER-002 | 没派两路审查即该单元未完成 |
| 验收七 | AC-SPECMAKER-003 | 两份正文各有一节两路审查 |
| 需求 4 | R-004 | 设计流与开发流重叠 |
| 功能需求八 | FR-PAR-001 | 步证据、审查记录按 Phase 分键写入 |
| 功能需求九 | FR-PAR-002 | 读侧按 Phase 读，多 Phase 拒绝猜 |
| 功能需求十 | FR-PAR-003 | 写集相交要先声明先后 |
| 功能需求十一 | FR-PAR-004 | run-phase 游标段与代码一致 |
| 验收八 | AC-PAR-001 | 两 Phase 各写一份步证据，各归各行 |
| 验收九 | AC-PAR-002 | 审查记录不落别行 |
| 验收十 | AC-PAR-003 | 游标读侧拒绝猜 |
| 验收十一 | AC-PAR-004 | 游标段陈述与代码一致 |
| 验收十二 | AC-PAR-005 | 写集相交且无先后即具名拒绝 |

## 包 2 增量：两 Phase 同时写代码

本节只写包 2 的增量，覆盖需求 4，不改包 1 已写的判据。
包 2 的验收判据写在本节末尾，形式与 Appendix A 相同（四行标签、反例、证据）。

### 这一节要拿到什么结果？

两个写集不相交的 Phase 能同时改代码，
各自的步骤证据、审查记录、进度游标各写自己那一行。
写集相交又没声明先后的两个 Phase，第二个开不了工。

三件可观察的事：

- 一次并行：两个 Phase 各写一份步证据，各落自己行，读侧各读到一份。
- 一次错行尝试：给还没有游标行的 Phase 提交审查，被具名拒绝，一行都不写。
- 一次相交尝试：写集相交且两侧都没声明先后，第二个开工被具名拒绝。

不做什么：不新增运行时 Phase 数量门；不推翻写集「只作推荐」的既有裁决；
不解决测试共享根（两个 Phase 同时跑测试仍可能互相干扰），它记在覆盖上限里。

### 需求 4 的原话与边界是什么？

- **原话**：「多个phase可以并行设计的同时，多个phase在条件允许的情况下并行开发，
  两者互不影响」（答复 U-005）。

- **原件**：
  `quality/evidence/decision-log-refs/talk/2026-12-04-002-design-decisions.md`。

- **补充答复**：「写集不重叠就可以同时写」（答复 U-009，同上一份原件）。
- **意图**：两条流同时存在且互不破坏；边界是写集是否相交，不是「能不能并行」。
  写集相交就按依赖顺序串行，后写者开工前重读前写者当前字节。

- **判解决的标志**：两个写集不相交的 Phase 同时写，各自证据各归各行。
  **不是**「两条流都能跑起来」，也**不是**「流程里多了几个阶段」。

### 已核实的事实与假设是什么？

基线提交 `ebff3624`；下面行号与读数是 2026-12-04 的实读快照，会漂移，不作契约。

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-007 | 步证据槽位跨全部行扫（`:431`），目标行却按「当前行」取（`:428`）；`:445` 用别行下标写本行数组 | verified | `runtime/task/task-store.mjs`；影响 AC-PAR-001 |
| PFACT-008 | 写审查记录时，要不到本 Phase 的行就回落到「当前行」（`:2505`）；只删回落而不加拒绝时，`old=null` 让写入落到当前行、覆盖该行的审查字段（不是新建一行） | verified | `tools/cli/stage-runtime.mjs:2505-2508`；影响 AC-PAR-002 |
| PFACT-009 | 读侧两处按行位置取 Phase（`:1934`、`:3692`），行序可与在跑的 Phase 不一致 | verified | `tools/cli/check-stage-steps.mjs`；影响 AC-PAR-003 |
| PFACT-010 | 开工准入点没有写集成对判定；`writeOwners`（`:1598`）与 `serializedPair`（`:1607`）声明后未被引用 | verified | `runtime/stage/stage-content-contracts.mjs`；`grep -c writeOwners` 得 1；影响 AC-PAR-005 |
| PFACT-011 | 材料校验里「单向依赖 + 共写同一路径」必须仍 `ok:true`；写集字段自 2026-11-25 起只作推荐 | verified | `tests/contract/post-build-plan-missing-index.test.mjs:437-447`、`tests/contract/phase-index-write-authority.test.mjs:507-528`；影响 AC-PAR-005 |
| PFACT-012 | `run-phase` 游标段仍写「代码侧只读写一个 phase_progress 对象」，与已分键的代码不符 | verified | `skills/run-phase/SKILL.md:368`、`:370`；对照 `runtime/task/task-store.mjs:126-138`；影响 AC-PAR-004 |
| PFACT-013 | 同一 stage 的读改写已由 stage 锁串行，分键不需要新锁 | verified | `runtime/task/task-store.mjs:423-424`；影响 FR-PAR-001 |
| PFACT-014 | 并行时旁路证据：3 条既有红卡在开工就绪表，走不到游标写入；成对拒绝要另起夹具 | verified | `tests/contract/stage-progress-contract.test.mjs:93` 注释自陈；`quality/evidence/baseline-2026-12-04.md` 第三节；影响 AC-PAR-005 |
| PFACT-015 | 并行时 `git diff` 会混进别 Phase 的改动；漏声明写集只报 `out_of_scope`，不改执行许可 | verified | `docs/architecture/move-map.json:2664`；影响覆盖上限 |
| PFACT-016 | 仓内写测试走 npm 独占批次，测试根不按 Phase 分 | verified | `vitest.config.mjs:4-10`；影响覆盖上限 |
| 假设 1 | 两个 Phase 的并发只落在 `facts.jsonl` 的整行改写上，不并发改同一份材料文件 | inferred | 依据 PFACT-013；推翻条件＝出现一次写同时改两行；owner 本包作者 |

### 做成什么样：四条功能需求

- **FR-PAR-001**：build-code 的步证据按 Phase 分键写入。写入方带 Phase 身份时只写该
  Phase 自己的行；要不到该行就具名拒绝，不写别行，也不新建无身份的行。

- **FR-PAR-002**：读侧按 Phase 读。多条 build-code 行并存时只有显式给 `--phase` 才判；
  没给就是具名缺口，不按行位置取最后一条。

- **FR-PAR-003**：写集相交要先声明先后。开工写游标时对另一 Phase 做成对比较；
  相交且两侧都没有先后（任一方向的依赖链）就具名拒绝；与 Phase 数量无关。

- **FR-PAR-004**：`run-phase` 的游标段与代码一致。现状句改成「已按 phase 分键、
  按 phase_id 读」；三句的标题与执行口径保留，只删第 1 句里
  「当前单游标实现下后写会覆盖前写」这段现状描述，`:374` 那句「分键归 P24、
  落地前按三句执行」同批改。

### 方案：选哪条，为什么否掉另外几条

选定：三处按 Phase 分键 + 读侧同批改 + 写集相交在开工准入点做成对拒绝。
理由：只改写入侧，读侧仍跨行取，两 Phase 各写一份就该判歧义；
只改文档，没有任何东西会红。

被否的与理由：

- 只删审查记录那一行回落。更坏：`old=null` 会让写入落到当前行、
  覆盖那一行的审查字段，错误从「挂错行」变成「挂错行且无声」（PFACT-008）。

- 加 Phase 数量上限。明文禁止新增运行时 Phase 数量门，
  见 `workflows/make-decision/flows/small/SKILL.md:12`
  与 `flows/normal/SKILL.md:12`。

- 把可并行组写进 facts。那是索引「可并行组」那一行的第二份排期账本，
  而 `skills/spec-plan/SKILL.md` 的算法一节写明「不新增字段、不建第二份排期账本」；
  删掉它没有哪条需求受损，按无源增量处理。

- 把成对判定放进 `validatePostPhaseContract`。那会让「单向依赖 + 共写同一路径」
  的材料校验变红，推翻 2026-11-25 裁决（PFACT-011）。

- 复活 `writeOwners` 与 `serializedPair`。它们服务于材料校验那一层；
  本包要的是开工准入点的判定，复活等于把判定放回被裁决禁掉的位置。

- 用「谁还在跑」判并发（按终态评估或时间戳）。没有按 Phase 的终态标记：
  `terminal_assessment_ref` 是 task 级事实（`tools/cli/stage-runtime.mjs:2343-2345`
  注释自陈），拿它判并发会永久误拒。

- 读侧改成「按 recorded_at 取最新」。真并行下两个 Phase 交替成为最新，读侧仍会抖。

### 代码锚点：改哪个符号，现状与目标差在哪

- `runtime/task/task-store.mjs` 的 `appendStepEvidence`：现状目标行取当前行、
  槽位跨行扫、按别行下标写本行数组。目标先按 `dispatch.phase_id` 定目标行，
  只在该行内扫槽位；新增 `STEP_EVIDENCE_PHASE_ROW_MISSING` 与
  `STEP_EVIDENCE_PHASE_AMBIGUOUS` 两个具名错误。

- 同文件新增导出 `buildCodeRowPositionForPhase(rows, phaseId)`：把
  「哪一行是哪个 Phase」写一处，写入侧与读侧共用；兼容分支也只在它里面判。

- `tools/cli/check-stage-steps.mjs` 的 `originalsFor`（`:1919`）：现状跨全部行取，
  目标只在本 Phase 的行里取，并用同一兼容口径。

- 同文件 `currentPhase`（`:1934`）与收口那段（`:3692`）：现状 `.at(-1)`；
  目标按去重后的 Phase 集合判：恰一个才用，多于一个且没给 `--phase` 就报具名缺口；
  收口那处并入既有 `DISPATCH_PHASE_UNBOUND`。

- `tools/cli/stage-runtime.mjs` 的 `buildCodeRow`（`:2505`）：现状回落当前行；
  目标去掉回落并加具名拒绝 `REVIEW_PHASE_ROW_MISSING`。

- 同文件 `writeBuildCodePhaseProgressCursor`（`:1651`）：现状只校验目标存在与
  开工就绪表；目标在写游标前加一道成对判定，两条具名拒绝：`PHASE_WRITE_SET_OVERLAP`（写集相交且两侧依赖链都无先后）与 `PHASE_WRITE_SET_UNCHECKED`（目标 Phase 的 `phase_rows` 读不到、判定无法比较时也不放行）。**2026-12-06 回写**：`UNCHECKED` 是 P2 实现时补的第三条退出路径（`stage-runtime.mjs:1729-1732`），原设计只写了两条；按「宁可拒绝也不放行未检查的开工」补回设计。

- `skills/run-phase/SKILL.md` 的游标段（`:366-371`）：只改现状句与第 1 句的现状分句，
  不改三句执行口径，也不改宪法原文引用。

### 接口与失败语义是什么？

- 新增四个具名错误：`STEP_EVIDENCE_PHASE_ROW_MISSING`、`STEP_EVIDENCE_PHASE_AMBIGUOUS`、
  `REVIEW_PHASE_ROW_MISSING`、`PHASE_WRITE_SET_OVERLAP`、`PHASE_WRITE_SET_UNCHECKED`。都带原因、两侧 Phase 与
  下一步动作，都在 facts 行写入之前返回；前三个在写 facts 之前，P2 那道在就绪表
  原件之后（就绪表是既有产物，不算本包新增写入）。

- 兼容分支：只有一条 build-code 行且该行没有 `phase_progress`（历史单行数据）时，
  写入与读取都沿用这一行；一旦有带 Phase 的行，就只认带 Phase 的行。
  两种情形都由 `buildCodeRowPositionForPhase` 一处判定。

- 既有错误码与 CAS 语义不动：`EVIDENCE_SLOT_AMBIGUOUS` 与 `EVIDENCE_SLOT_CONFLICT`
  在同一行内仍然有效。

- 并发：不改锁。写入已经是「stage 锁内读、改、写一行」，分键后两 Phase 各改自己的行。
- 数据流：`facts.jsonl` 的 build-code 行 → 按 `phase_progress.phase_id` 选行 →
  行内证据数组 → 读侧按同一 Phase 读。

- 不新增持久化字段、不新增 stage、不新增 schema、不新增控制面。

### 写面边界与写序是什么？

- 新增：`tests/contract/phase-write-set-overlap.test.mjs`（P2 用）、
  `tests/contract/parallel-cursor-read.test.mjs`（P2 的读侧用例，独立成件，
  不与包 1、包 4 共用同一份测试文件），其余全是修改。

- 修改：逐路径见 P2、P2 两张卡的「每个文件由谁改，先做什么？」。
- 禁止改动：`CONSTITUTION.md`；`runtime/stage/stage-content-contracts.mjs`
  （写集「只作推荐」的裁决在那里）；`workflows/make-decision/` 全部；
  `workflows/build-code/steps.json` 的 `observable_result` 首句。

- 与包 1：不依赖、不改包 1 的写集，也不再共享测试文件（读侧用例改用本包新建的文件）。
- 与包 4：登记的「包 2 × 包 4」共享路径是 `tools/cli/check-stage-steps.mjs`；
  本包（P2）先落盘，包 4 的 P3 后写并重读。**这条要给包 4 记住**：
  按 P2 的成对判定，P3 的依赖列里要加 `P2`，否则写集相交又没先后，P3 开不了工。

- 本包内部：P2 与 P2 都写 `tools/cli/stage-runtime.mjs`，所以 P2 的依赖列写 `P2`，
  与本包自己的成对判定一致。

- 回滚：四个具名错误各自独立，撤回任一处即回到该处现状行为；
  撤回审查记录那处要连夹具补的游标行一起撤。

### 怎么验证：命令、证明上限与既有红

- 测试面四处：步骤证据 `node --test tests/contract/p9-step-evidence-provenance.test.mjs`；
  审查记录 `npx vitest run tests/contract/light-implementation-review.test.mjs`；
  读侧 `npx vitest run tests/contract/parallel-cursor-read.test.mjs`（本包新建）；
  新面 `npx vitest run tests/contract/phase-write-set-overlap.test.mjs`（本包新建）。

- 命令形态：除 p9 是 `node:test` 外，其余三个是 vitest 格式。
  用 `node --test` 跑 vitest 文件会抛装置错误，不是测试失败（基线第一节）。

- 现在可跑的一条：`npx vitest run tests/contract/light-implementation-review.test.mjs`
  （cwd 为仓库根）。

- 这条证到哪：证明审查记录的对象身份与落行；证不到两个真实 Phase 并行跑完一整轮。
- 既有红 4 条与本包无关，读数里要单独标出：`make-decision-flows.test.mjs:222`、
  `stage-progress-contract` 3 条、`phase-index-write-authority` 1 条、
  `p4-unit-roles:191`。

- 计数口径：包上下文说 p9 有 26 条用例，实测
  `grep -c '^test(' tests/contract/p9-step-evidence-provenance.test.mjs` 得 12 条；
  按 12 记，26 那条是过期读数。

- 汇合责任：本包两张卡各给自己的 AC 出结论；跨包汇合归包 5。

### 影响：哪些既有测试会碰上

| 文件 | 断言什么 | 本包改后 |
| --- | --- | --- |
| `tests/contract/p9-step-evidence-provenance.test.mjs` | 单行无游标夹具上的写入与拒绝 | 兼容分支保留，不挂 |
| `tests/contract/light-implementation-review.test.mjs:199` | 有 phase_id、空 facts 时审查可记录 | 夹具补一条游标行后仍绿，断言不删 |
| `tests/contract/stage-progress-contract.test.mjs` | 同一 stage 两 Phase 各留一行 | 不动它；它的 3 条既有红与并行无关 |
| `tests/contract/check-stage-steps.test.mjs` | 显式给 `--phase` 的读法 | 不挂也不改；本包读侧用例写进新建的 `parallel-cursor-read.test.mjs` |
| `tests/contract/post-build-plan-missing-index.test.mjs:437` | 共写同文件仍 `ok:true` | 不挂，判定不在材料校验里 |
| `tests/contract/phase-index-write-authority.test.mjs:507` | 单向依赖 + 共写不判冲突 | 不挂，同上 |

### 代价、风险与未决是什么？

代价（用户 U-009 选的路，写实）：

- 放弃「一个 worktree 同一时刻只有一个写者」的保护。
- 并行时 `git diff` 会混进其它 Phase 的改动，记进 `out_of_scope`，只报事实、
  不改执行许可。审查证据会被污染，这是承认的代价。

- 目标测试共享状态：仓库根、`quality/tests/`、夹具根都没按 Phase 分根。

| 编号 | 风险 | 触发 | 后果 | 缓解 | 回退 |
| --- | --- | --- | --- | --- | --- |
| RISK-005 | 某张卡没声明写集时成对判定看不到交集 | 卡里没有写集路径 | 相交的两 Phase 也能开工 | 拒绝信息点名两侧写集来源；记未决 | 撤回成对判定 |
| RISK-006 | 审查证据混入别的 Phase 改动 | 两 Phase 同改代码 | 审查结论对准错的对象 | 记 `out_of_scope`，交包 3 处理 | 串行执行 |
| RISK-007 | 读侧改严后多 Phase 任务不给 `--phase` 会红 | 调用方漏给参数 | 检查器退非零 | 报错点名要补的参数 | 恢复按行位置取 |
| RISK-008 | 包 4 后写覆盖检查器改动 | 两包先后改同一文件 | 读侧修回行位置取 | 索引点明先后写主 | 回原写主按当前字节重写 |

- 未决 1：某张卡没声明写集时，成对判定不拦。owner 主会话。
  关闭条件：恢复「写集必填」或另定一条判定输入。

- 未决 2：`terminal_assessment_ref` 是 task 级事实，多 Phase 并行时收口评估只有
  一个落点。owner：收口设计者。

- 未决 3：并行时审查证据混入别 Phase 改动，谁负责剔除。owner：包 3。

### 包 2 的验收判据是什么？

五条，只在本节写一份；四行标签与 Appendix A 同形。

- [ ] **AC-PAR-001**：两 Phase 各写一份步证据，各落自己行，读侧各读到一份。
  关联 FR-PAR-001、FR-PAR-002。
  判定方式：机器可判；判定时点：P2/T006 交回后、P2 收口前。
  验证：判者用一份两 Phase 夹具（两条 build-code 行各带自己的 `phase_progress.phase_id`，
  两条派发回执各带自己的 `phase_id`），**用 `Promise.all` 同时发出两次
  `appendStepEvidence`**（先后调用证不了并发时不丢写），每次写本 Phase 的一步；再跑
  `node --test tests/contract/p9-step-evidence-provenance.test.mjs`。
  通过：两次都返回 `inserted`；**每一个 Phase 行只含它自己那份证据**——
  即 `P1` 行只有 `P1` 那份、`P2` 行只有 `P2` 那份，两份不串行、不互盖；
  `facts.jsonl` 读回恰两行，各自 `phase_id` 与写入时相同；
  再跑 `npx vitest run tests/contract/parallel-cursor-read.test.mjs`，
  检查器对该步读到的合格动态引用恰一份，不再出现「多个合格动态引用」
  （这条读侧断言由该文件承载，p9 不 import 检查器，抓不到它）。
  失败：任一条不成立即判不通过。
  反例一：P2 写完后 P2 行多出一条别人的证据，说明槽位仍在跨行扫，判不通过。
  反例二：两 Phase 各写一份后检查器报「多个合格动态引用（2）」，
  说明只改写入侧、没改读侧，判不通过。
  反例三：把历史单行无游标的夹具改成带游标才让它变绿，说明兼容分支被删，判不通过。
  反例四：要不到本 Phase 的行时默默写进别行，那正是本包要消灭的无声错行，判不通过。
  反例五：并发两次写入后只剩一行，或一行里出现两份——说明并发下丢了写，判不通过。
  证据：`quality/evidence/build-code/P2/acceptance/AC-PAR-001/doc-1`。

- [ ] **AC-PAR-002**：审查记录不落别行，要不到本 Phase 的行就具名拒绝。
  关联 FR-PAR-001。
  判定方式：机器可判；判定时点：P2/T007 交回后、P2 收口前。
  验证：判者用同一份两 Phase 夹具，给一个还没有自己 stage 行的 P4 提交 build-code
  审查，跑 `npx vitest run tests/contract/light-implementation-review.test.mjs`，
  再给 P2（有行）提交同一份审查。
  通过：P4 那次得到 `REVIEW_PHASE_ROW_MISSING` 且 `facts.jsonl` 字节未变；
  P2 那次 `review_result_ref` 出现在 P2 行、不出现在别的行。
  失败：P4 那次写出一行新记录，或写进 P2 行，即判不通过。
  反例一：只删回落、不加具名拒绝——写入落到当前行并覆盖该行审查字段，错误更隐蔽，判不通过。
  反例二：给 P2 提交审查却写进 P2 行，判不通过。
  反例三：改那条既有断言（`status === 'available'`）而不是给夹具补游标行，判不通过。
  证据：`quality/evidence/build-code/P2/acceptance/AC-PAR-002/doc-1`。

- [ ] **AC-PAR-003**：两条 build-code 行并存且没给 `--phase` 时，读侧报具名缺口。
  关联 FR-PAR-002。
  判定方式：机器可判；判定时点：P2/T008 交回后、P2 收口前。
  验证：判者用一份两条 build-code 行的受控任务库，跑
  `npx vitest run tests/contract/check-stage-steps.test.mjs`，
  再在同一夹具上跑两次检查器（参数给全：
  `--stage=build-code --task-path=<受控任务根> --material-root=<受控材料根>`），
  一次不带 `--phase`、一次带 `--phase=P2`；收口那处另跑 `--step=12`，
  因为 `DISPATCH_PHASE_UNBOUND` 只在收口分支产生。
  通过：不带 `--phase` 时输出具名缺口（当前 Phase unavailable 或
  `DISPATCH_PHASE_UNBOUND`）且退出非零；带 `--phase=P2` 时读到 P2。
  失败：不带 `--phase` 时读出 P2 或 P2 任一条并当成功，即判不通过。
  反例一：改成按 `recorded_at` 取最新——把两条行的写入时刻对调后重跑，
  结论必须相同；变了就判不通过。
  反例二：单 Phase 任务（只有一条行）不给 `--phase` 也要能读；变红说明兼容丢了。
  反例三：为了让它过而把 `--phase` 变成可选且默认取第一行，判不通过。
  证据：`quality/evidence/build-code/P2/acceptance/AC-PAR-003/doc-1`。

- [ ] **AC-PAR-004**：`run-phase` 游标段的陈述与代码一致。
  关联 FR-PAR-004。
  判定方式：只能人读；判定时点：P2/T008 交回后、P2 收口前。
  判定器：ORACLE-PAR-CURSOR-DOC 是人读协议，判者是 `p3-doc-reader`；没有机器断言。
  验证：一位没写过这张卡的读者只读 `skills/run-phase/SKILL.md` 的游标段，
  回答三件：一个 Phase 重写游标会不会覆盖另一个 Phase？并行时读侧按什么取？
  哪三句仍然有效？
  通过：读者答出「按 phase 分键、重写只覆盖自己那条」「读侧要 `--phase`」
  「只记最近一次／收口读回执／不当基线三句仍在」；把游标段去掉反引号与加粗后
  做文本检索，「仍只读写一个 phase_progress 对象」与「字段级分键归 P24 落地」
  两处必须 0 命中——两次计数都要贴进证据（改动前按原字节检索本来就不是 0，
  所以只贴改动后的 0 不算读数）。
  失败：读者仍答「后写会覆盖前写」，或三句被删，即判不通过。
  反例一：只删过期半句、把宪法原文引用一起删掉，判不通过。
  反例二：改完这段却与 `runtime/task/task-store.mjs:126-138` 的行为相反，判不通过。
  证据：`quality/evidence/build-code/P2/acceptance/AC-PAR-004/doc-1`。

- [ ] **AC-PAR-005**：写集相交且两侧都没声明先后时，第二个 Phase 开工被具名拒绝。
  关联 FR-PAR-003；答复 U-009。
  判定方式：机器可判加需真实环境；判定时点：P2/T009 交回后、P2 收口前。
  验证：判者跑 `npx vitest run tests/contract/phase-write-set-overlap.test.mjs`；
  再由没参与实现的执行者在受控任务库里走一遍：两 Phase 写集相交、依赖都没声明，
  第二次开工被拒；给第二个 Phase 补上依赖后重跑，写入成功。
  通过：第一种得到 `PHASE_WRITE_SET_OVERLAP` 且 `facts.jsonl` 字节未变；
  第二种两行各落在自己的 Phase；写集不相交的两 Phase 照旧各自写入；
  单 Phase 任务不触发，三 Phase 任务按同一判定。
  失败：相交未声明也写进去，或不相交却被拒，或因数量被拒，即判不通过。
  反例一：把判定放进 `validatePostPhaseContract`——共写同路径的材料校验会变红，
  用 `npx vitest run tests/contract/post-build-plan-missing-index.test.mjs`
  观察，判不通过。
  反例二：只看直接依赖、不看祖先链——P1 与 P2 传递共写同一文件时被误拒，判不通过。
  反例三：把写集比较做成数量上限——多个写集互不相交的 Phase 应照旧全部可开工，判不通过。
  证据：`quality/evidence/build-code/P2/acceptance/AC-PAR-005/doc-1`。

**包 2 增量结束**（本节末尾追加于 2026-12-04；包 1 正文与 Appendix A 原文未改）。

## 包 4 增量：跳过拆包会被抓住

本节只写包 4 的增量，覆盖需求 7，不改包 1 与包 2 已写的判据。
包 4 的验收判据写在本节末尾，形式与 Appendix A 相同（四行标签、反例、证据）。

### 这一节要拿到什么结果？

主会话跳过拆包，或只交一个空壳文件时，检查器对第 2 步退非零并点名缺哪一节；
拆包三节成形后，同一条命令退 0 并打印一行正向读数。

三件可观察的事：

- 一次跳过：把意图翻译那份产物移走，检查器退非零，输出点名缺哪一节。
- 一次空壳：三节标题都在、内容写成「待定」，检查器退非零并点名哪条需求哪一件。
- 一次恢复：产物放回原文，同一条命令退 0，输出列出三节各自读到的文件。

不做什么：不新增检查器、不新增公共命令、不新增 stage；
不改第 2 步的完成证据数组与步骤键集；不只加一句文档要求。

### 需求 7 的原话与边界是什么？

- **原话**：「有个问题！你完全没执行task-breakdown！上一个任务做的改动完全失败了！
  请检查为什么make-decision阶段没有强制执行task-breakdown？」

- **原件**：`quality/evidence/breakdown/2026-12-04-002-need-claim-fix.md`。
- **补充答复**：用户另选「产物落盘 + 步骤证据指向」，
  原件 `quality/evidence/decision-log-refs/talk/2026-12-04-006-verbatim-answers.md`。

- **意图**：跳过拆包时有东西会红，而不是文档里写了必须拆包。
- **判解决的标志**：移走拆包产物后检查器退非零并点名缺哪份。
  **不是**「文档里写了必须拆包」，也**不是**「多了一个检查器」。

### 需求 21 的七环，本包只接哪两环？

- **原话**：「所有需求必须经过意图翻译才能让spec-maker设计！请检查这一点有没有跟踪过？」
  「不能直接拿原始需求设计phase和task，也不能拿原始需求开发！必须拿翻译后的意图进行设计、
  开发和验收！」（U-023、U-024，
  原件 `quality/evidence/decision-log-refs/talk/2026-12-04-006-verbatim-answers.md`）。

- **归属裁定**：主会话 2026-12-04 定「并入包 4，不新建包 8」。本包不新增判据去接整条链，
  用既有的四件逐字判据接前两环。

- **本包只接前两环**：需求→意图。判据就是「判什么才算真做了拆包」里的第一样：
  每条需求四件逐字、缺一件或写成占位即具名缺口。

- **其余五环的 owner**：意图→设计归包 7（P-003 逐字进卡）；设计→开发、开发→审查、
  审查→验收归包 7 与包 3；验收→沉淀归收口阶段。

- **不假装全接的写法**：本包的验收只说「意图翻译不完整会红」，
  不说「整条意图链已可检查」。后五环缺环时本包不报红，那由各自 owner 的判据管。

### 已核实的事实与假设是什么？

基线提交 `ebff3624`；下面行号与读数是 2026-12-04 的实读快照，会漂移，不作契约。

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-017 | 技能依赖清单里没有拆包技能 | verified | `grep -c task-breakdown workflows/make-decision/skill-deps.yaml` 得 0 |
| PFACT-018 | 四张步骤表第 2 步的完成证据只有 talk 与 facts 两类，根表多一项决策日志节 | verified | 四份 `steps.json` 第 2 步逐份读；项数 2、2、2、3 |
| PFACT-019 | 运行时与工具里没有任何读拆包产物的判据 | verified | `grep -rn '覆盖分母\|intent-translation\|翻译对照\|拆包' runtime/ tools/ \| wc -l` 得 0；四件意图标签同样 0 |
| PFACT-020 | 检查器的翻译步清单只列根表、普通表、规划表，缺小改动表 | verified | `tools/cli/check-stage-steps.mjs:1591` |
| PFACT-021 | 该判定只读声明与读取回执，不读产物 | verified | 同文件 `:2095-2135`；`:1549` 注释自陈「读过不等于做过」 |
| PFACT-022 | 技能清单的条目无观察就不成行，全仓无观察生产者 | verified | `runtime/task/final-chain-runner.mjs:966`；`grep -rn skill_name runtime/ tools/` 只有读端一行 |
| PFACT-023 | 第 2 步的键集与完成证据数组被逐字冻结 | verified | `tests/contract/make-decision-flow.test.mjs:145`、`:154`、`:184` 的反例 |
| PFACT-024 | 检查器测试基线全绿，四条既有红在另四个文件 | verified | `quality/evidence/baseline-2026-12-04.md` 第一、二节 |
| PFACT-025 | 真实拆包产物四份，三节分散在不同文件；覆盖与人话卡各有两份成形 | verified | `quality/evidence/breakdown/` 下 001、003、004 的标题行 |
| 假设 1 | 步门本身可判红（缺口→未判定→blocking→退非零） | verified | `tools/cli/check-stage-steps.mjs:190-197`、`:232`；实跑退 1 |
| 假设 2 | 收口回执可当作本包的强制点 | **已推翻** | `:147` 要求回执 `exit_code===0`，而全阶段跑含 closeout 时必判未留痕（`:168-169`），首次跑拿不到退 0 回执；bootstrap 缺口记在「未决」 |
| 假设 3 | 四张表第 2 步 slug 在包 1 收口后不变 | inferred | 依据 `tests/contract/task-breakdown-wiring.test.mjs` 的 A3、A5；推翻条件＝包 1 改了第 2 步 slug |

### 做成什么样：一条功能需求

- **FR-BREAKDOWN-001**：拆包产物必须成形才判第 2 步完成。
  检查器把 make-decision 四张步骤表的第 2 步当同一个判定点，
  读任务根的 `quality/evidence/breakdown/`，按下面三节判成形；
  任一节不成形即该步「未判定」，进程退非零并点名缺哪一节。

### 判什么才算真做了拆包？

三节，判法与占位词只以 `skills/task-breakdown/SKILL.md` 为准，本节只写判什么。
**判据源按 P-001 正本取**：`decision-log.md` 各包条目第 1 项的「需求意图表」。
`quality/evidence/breakdown/` 下的文件只作历史线索与写法参照，不作判据源——
`2026-12-04-001-intent-translation.md` 首行已声明「本文件不再是意图正本」。

1. **逐条意图翻译**：每条需求四件逐字标签各一次，件后正文不是占位词。
   四件是根本问题、什么才算真被解决、理解错的样子、预期方案。
2. **覆盖双向差集**：源减覆盖、覆盖减源两个方向各成一节，各自给出结论；
   结论必须写明两个方向的差集是空还是具名非空，只做一个方向按未覆盖算。
   分母取 `decision-log.md` 当前的需求集合；卡内列出的需求必须都在覆盖表里，
   卡内出现、覆盖表没有的需求按漏覆盖算。
3. **每包人话卡**：每包四样齐（根本问题、为什么这么解决、包含哪些需求、为什么能放一个包），
   缺第四样按未成形算。节名两种写法都认（`每包人话卡`／`逐包人话卡`），
   四样按行首 ①②③④ 匹配，忽略标题井号与加粗标记——现存两份真件用的正是这两种写法。

同一节在多份文件里都成形时不判冲突，按成形报出：重切件与原件并存是允许的。
理由：判唯一会逼作者删史，与「不回改历史材料」相抵。

### 方案：选哪条，为什么否掉另外几条

选定：检查器在既有翻译步判定块里判三节 + 四张表第 2 步句末写清要交哪三节。
理由：需求 11 的原话是「被某一步的 `completion_evidence` 或检查器读到」，
检查器这一支不动冻结的键集与证据数组，落盘代价最小，且已有拦点。

被否的与理由：

- 登进技能依赖清单。`final-chain-runner.mjs:966` 无观察即 `continue`，
  全仓没有观察生产者（PFACT-022），登记不产生任何行，等于只加了一句声明。

- 把产物加进第 2 步的完成证据数组。`make-decision-flow.test.mjs:154` 逐字冻结该数组，
  `:184` 专门拿「多一项证据」当反例；改它要另开变更批准，本包不夹带。

- 给第 2 步加新键。`make-decision-flow.test.mjs:145` 冻结键集，`:184` 拿「多一个键」当反例。
- 新造一个检查器。没人跑照样不红，且多一个维护面。
- 只在正文里再加一句「必须拆包」。这就是上一个任务的改法，已证实无效。
- 用日期或档位做豁免开关。豁免开关是下一个跳包者可走的门，不新增。

### 代码锚点：改哪个符号，现状与目标差在哪

- `tools/cli/check-stage-steps.mjs` 的 `TRANSLATION_STEP_SOURCES`（`:1591`）：
  现状三源；目标补 `workflows/make-decision/flows/small/steps.json` 一行。

- 同文件翻译步判定块（`:2095-2135`）：现状只判声明与读取回执；
  目标在同一 `gaps` 数组里追加产物缺口，使该步走 `未判定` 分支。

- 四份 `steps.json` 第 2 步的 `observable_result`：现状只写「按拆包技能第 0 条做」；
  目标在句末追加一句，写明落点 `quality/evidence/breakdown/` 与三节名。
  首句、完成证据数组、键集一字不动。

### 接口与失败语义是什么？

- 缺口文本以「拆包产物」开头，逐节点名：缺整节目录、缺哪一节、
  哪条需求哪一件是占位、覆盖缺哪个方向、哪一包缺第四样。

- 该步判定走既有 `未判定`，进既有 `step_gate.blocking`，进程退出读它；
  不新增错误码表，不改通过集。

- 成形时打印一行正向读数，写明三节各自读到的文件；
  「没报缺口」不作唯一信号。

- 不新增持久化字段、不新增 stage、不新增 schema、不新增控制面。

### 写面边界与写序是什么？

- 新增：`N/A — 本包不新增文件`。
- 修改：`workflows/make-decision/steps.json`、三份 flow 的 `steps.json`、
  `tools/cli/check-stage-steps.mjs`、`tests/contract/check-stage-steps.test.mjs`。

- 禁止改动：`skills/`；`runtime/`；`CONSTITUTION.md`；第 2 步完成证据数组与键集；
  第 2 步首句；`workflows/make-decision/skill-deps.yaml`。

- 与包 1：P1 写四张步骤表与入口，它的 T003 写小改动表；本包后写，
  开工前逐份重读当前字节；若第 2 步 slug 变了就停手回包 1（假设 2）。
  `skill-deps.yaml` 由包 1 独占，本包只读。

- 与包 2：登记的「包 2 × 包 4」共享路径是 `tools/cli/check-stage-steps.mjs`；
  包 2 先落盘，本包后写并重读（包 2 本节已写明同一排序）。

- 回滚：撤检查器判据与四张表那一句两处，各自独立可撤；
  撤回后回到只判读取回执的现状。

### 怎么验证：命令、证明上限与既有红

- 测试面一处：`npx vitest run tests/contract/check-stage-steps.test.mjs`（cwd 为仓库根）。
- 这条证到哪：证明三节成形与否会改第 2 步判定与进程退出；
  证不到一条真实任务从第 2 步到收口多久看见红。

- 既有红 4 条与本包无关，读数里要单独标出：
  `make-decision-flows.test.mjs:222`、`stage-progress-contract` 3 条、
  `phase-index-write-authority` 1 条、`p4-unit-roles:191`。

- 归因口径：本包的红只可能出现在 `check-stage-steps.test.mjs` 与检查器判据里，
  基线该文件 239 passed（PFACT-024）。

- 计数口径：包上下文说「四张表都有第 2 步」属实；说「skill-deps 能判 executed 缺执行」
  与实测不符（PFACT-022），按实测记。

- 汇合责任：本包一张卡给自己的三条 AC 出结论；跨包汇合归包 5。

### 影响：哪些既有测试会碰上

| 文件 | 断言什么 | 本包改后 |
| --- | --- | --- |
| `tests/contract/make-decision-flow.test.mjs` | 第 2 步键集与证据数组逐字相等 | 不挂：本包不动这两处 |
| `tests/contract/make-decision-flows.test.mjs:222` | 根表 15 步的 slug 与证据基线 | 不挂，成因不变 |
| `tests/contract/task-breakdown-wiring.test.mjs` | 四张表第 2 步的 `skill` 值与指针次数 | 不挂：只追加句末一句 |
| `tests/contract/check-stage-steps.test.mjs` | 判定与 CLI 契约 | 不挂既有断言，新增一组用例 |
| `tests/contract/p4-unit-roles.test.mjs:191` | 结果首句 | 不挂：只追加不动首句 |

### 代价、风险与未决是什么？

代价：

- 小改动任务也要交三节产物，轻档不再最轻。
- 第 2 步的判定多一次目录读取，读不到时按缺件报，不猜。

| 编号 | 风险 | 触发 | 后果 | 缓解 | 回退 |
| --- | --- | --- | --- | --- | --- |
| RISK-009 | 包 1 后写覆盖四张表那一句 | 两包先后改同一批表 | 跳过仍不红 | 索引点明先后写主；本包后写并重读 | 回原写主按当前字节重写 |
| RISK-010 | 判据把真实产物判成不成形 | 成形判据写死标题字面 | 正常任务被拦 | 判据以四份真件全过为前置 | 放宽判据前先核真件 |
| RISK-011 | 历史任务的旧材料被判红 | 有人在旧任务上重跑检查器 | 旧任务无法收口 | 不回改旧材料；重跑时的红是事实 | 不新增豁免开关，按事实报 |
| RISK-012 | 技能清单那条通道仍是暗的 | 无人写执行观察 | 第二条通道不产生行 | 写成具名缺口，交主会话定 | 不改运行时代码 |

- 未决 1：技能清单那条通道要不要补一个观察生产者（等于新增控制面）。
  owner 主会话。关闭条件：决定加或不加，并写明理由。

- 未决 4：需求 21 在 P-001 正本（`decision-log.md` 的需求意图表）里还没有四件逐字，
  本包对「所有需求都有意图翻译」只能判已写的那条，判不全。owner 决策日志写主；
  关闭条件：正本补上需求 21 的四件，本包的判据才覆盖得到它。

- 未决 5：收口回执没有 bootstrap——首次全阶段跑必被判收口未留痕，拿不到退 0 回执。
  这是仓库既有问题，本包的强制点不建在它上面。owner 主会话；
  关闭条件：定一条首次放行并留痕的口径，或把强制点挪到别处。

- 未决 6：`tests/contract/make-decision-flow.test.mjs` 目前 23 failed（每步多了
  `required_evidence` 键，冻结键集断言已破），基线四条没列它。
  owner 基线维护者；关闭条件：把它补进既有红清单，或修回键集。

- 未决 2：一条真实任务从第 2 步到收口多久看见红。owner 主会话。
- 未决 3：三节成形判据的具体占位词边界由谁维护。owner 拆包技能维护者。

### 包 4 的编号对照

本节四行是包 4 的增量对照；Appendix B 的汇总行由包 5 收口时并入，本包不重写那张表。

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 7 | 包4-需求7 | 拆包必须被强制执行 |
| 需求 21 | 包4-需求21 | 意图翻译链可检查；本包只接前两环（需求→意图） |
| 功能需求一 | FR-BREAKDOWN-001 | 拆包三节成形才判第 2 步完成 |
| 验收一 | AC-BREAKDOWN-001 | 移走产物退非零并点名，恢复退 0 |
| 验收二 | AC-BREAKDOWN-002 | 四件里任一件是占位就红 |
| 验收三 | AC-BREAKDOWN-003 | 覆盖缺一个方向、人话卡缺一样都红 |
| 阶段 | P3 | 跳过拆包会被抓住 |

### 包 4 的验收判据是什么？

三条，只在本节写一份；四行标签与 Appendix A 同形。

- [ ] **AC-BREAKDOWN-001**：移走拆包产物，检查器退非零并点名缺哪一节；
  放回后退 0。
  关联 FR-BREAKDOWN-001。
  判定方式：机器可判；判定时点：P3/T010 交回后、P3/T011 开工之前。
  验证：判者把整个 `quality/evidence/breakdown/` 复制进一份独立受控任务根，只改一处，
  跑三次真命令，依次是产物齐备、把承载该节的几份**全部**移走、再放回；
  三次都用 `--step=2 --card --current-read-receipt` 这一形态（该形态才判拆包，全阶段因收口恒退 1）；
  再在本任务真实材料上另跑一次第 2 步的读法。
  成形单位是目录内所有份合并后的需求与节，不是某一份文件。
  通过：三次退出码依次 0、1、0；退 1 的输出含「拆包产物」与缺失那一节的节名；
  退 0 的输出含三节各自读到的文件名。
  失败：产物在却退 1、或移走却退 0、或输出只有码没有节名，判不通过；
  受控根缺读取回执、造不出退 0 的那一次记 `unavailable` 与恢复条件，不伪造。
  反例一：把承载该节的每一份都清空成空文件仍退 0，说明只判文件存在，判不通过。
  反例二：移走产物但输出只说「未留痕」不说缺哪节，判不通过。
  反例三：三节标题都在、正文全部清空仍退 0，说明判的是标题不是内容，判不通过。
  证据：`quality/evidence/build-code/P3/acceptance/AC-BREAKDOWN-001/`。

- [ ] **AC-BREAKDOWN-002**：四件里任一件写成占位词，检查器退非零并点名该需求。
  关联 FR-BREAKDOWN-001。
  判定方式：机器可判；判定时点：P3/T011 交回后、P3 收口之前。
  验证：判者复制真实意图翻译那份，把某条需求的「理解错的样子」改成「待定」，
  跑同一条命令；再把该件改回原句跑一次。
  通过：改后退 1，输出含该需求编号与那一件的四字名；改回后退 0。
  失败：改后仍退 0，或只报「某处占位」不报需求编号，判不通过。
  反例一：把「待定」换成词表里的另一个词「略」仍退 0，说明没按词表判，判不通过。
  反例二：只删掉四件里的一行标签仍退 0，说明按出现次数判而不是按件判，判不通过。
  证据：`quality/evidence/build-code/P3/acceptance/AC-BREAKDOWN-002/`。

- [ ] **AC-BREAKDOWN-003**：覆盖只做一个方向、人话卡缺第四样，都退非零并点名。
  关联 FR-BREAKDOWN-001。
  判定方式：机器可判；判定时点：AC-BREAKDOWN-002 通过之后、P3 收口之前。
  验证：判者复制真实覆盖那份，只留源减覆盖、删掉覆盖减源，跑一次；
  再复制人话卡那份，删掉某包的第四样，跑一次；各改回再跑一次。
  通过：两次改后各退 1，输出分别含「缺方向二」与该包编号加「第四样」；
  两次改回各退 0。
  失败：删一个方向后仍退 0，或删掉第四样后仍退 0，判不通过。
  反例一：把重复计数的方向一当两个方向，判不通过。
  反例二：人话卡只剩第一样仍退 0，说明只数标题不数样，判不通过。
  证据：`quality/evidence/build-code/P3/acceptance/AC-BREAKDOWN-003/`。

**包 4 增量结束**（本节末尾追加于 2026-12-04；包 1 与包 2 的正文、Appendix A 原文未改）。

## 包 6 增量：委派口径只在阶段入口

本节只写包 6 的增量，覆盖需求 9、18、19、20，不改包 1、包 2、包 4 已写的判据。
包 6 的验收判据写在本节末尾，形式与 Appendix A 相同（四行标签、反例、证据）。

### 这一节要拿到什么结果？

三件可观察的事：

- 一个只读阶段入口的人，不动单元技能，就答得出六类派发口径。
- 一个只读单元技能的执行者，答得出「结果交回给谁、自己不许做什么、必须派哪些审查」，
  但答不出「派几个、并行上限」。

- 五支核心单元技能各有一套可检查的审查三段式；搬完之后它仍在。
  被搬走的每一句，都能在入口找到承接它的那一行。

不做什么：不改六类的语义内容（归包 7）；不新增检查器、stage 或公共命令；
不改任何 `steps.json` 的首句；不改写留在原处的交接句与审查义务句。

### 需求原话与边界是什么？

- **需求 9 原话**：「为什么这个原句会写在单元执行技能里？这是主会话应该读的标准，
  应该放在make-decision中啊！有严重问题，这些单元执行技能不应该写这些主会话的委派流程和标准！」

- **范围扩大原话**：「还有build-plan、build-code也需要类似的优化！所有的单元执行自行都要优化！包括run-phase！」
- **需求 18 原话**：「所有执行phase设计的子代理需要自己派二级子代理执行审查！
  如果没有派，那就说明spec-maker有问题！」

- **需求 19、20 原话**：「spec-maker、task-maker等核心单元技能必须有一步是专门进行同源和异源审查的！
  类似decision-maker和phase-maker一样！而且wh-review里面应该设计了各个单元技能的审查入口才对！」

- **原件**：`quality/evidence/decision-log-refs/talk/2026-12-04-006-verbatim-answers.md`
  第 28、29 行；需求表 `decision-log.md` 第 73、79 行。

- **意图**：这六类归阶段入口；单元技能只留交接句、职责声明与自己的审查义务。
- **判解决的标志**：五支单元技能里六类判据正文 0 处，四个以上入口各有一处承接；
  且五支仍各有一套可检查的审查三段式。**不是**「改了几句措辞」，
  也**不是**「单元技能里再也看不到主会话三个字」。

需求 18 与包 7 双挂；需求 19、20 记在包 7，本包按主会话裁决承接其结构侧。
分工一句：本包承接「位置与结构」，包 7 承接「内容改写与机器落点」。

### 六类口径是哪六类？

1. 派几个
2. 什么时候派
3. 能不能并行、上限是多少
4. 上下文谁准备
5. 审查谁触发
6. 谁向用户提问

六类必须同名同序出现在每个入口，否则读者仍要拼三处才凑得出一句。
其中第 3 类与第 6 类已有内核权威（R2 的在途上限、R3 的问答门槛），
入口只写本阶段的条件与读数指针，不重抄数字。

### 四类怎么分（唯一判据）

这是本节唯一一份归类判据，Phase 卡只引用、不复述。

| 类 | 句子在说什么 | 判据 | 处置 |
| --- | --- | --- | --- |
| A 真越权 | 主会话派几个、何时派、能否并行、上限多少、上下文谁备、审查谁触发、谁问用户；以及主会话自己做什么、不做什么 | 主语是主会话，且这句在给数、给时点、给条件或给动作要求 | 搬到入口，单元技能留一句带落点的指针 |
| B 必要交接 | 我交回给谁、答不出退给谁、交几件、找谁问 | 主语是本单元执行者，动作是「交、退、问、报」 | 原句留，不改写 |
| C 职责声明 | 我不做什么 | 主语是本单元执行者，内容是「不做、不签、不改、不转移」 | 原句留，不改写 |
| D 单元审查义务 | 我自派同源与异源审查、我不许自己签、异源走哪条路 | 主语是本单元执行者，动作是「派审查」或「不许签」 | 原句留，并按三段式补齐加强 |
| E 测试锁定的口径句 | 内容是 A，但字面被契约测试锁住，而本包不改测试 | 按 A 的四条问法判为 A，且能在 `tests/contract/` 里 `grep` 到锁它的字面 | 实质搬入口；原句保留作测试锚，紧跟一句「本句口径已迁入口第 N 类，保留只为契约测试的字面锁定」 |

E 类是**有主权的例外**，不是第五类语义：它必须同时满足两件——按 A 四问判为 A，且能指出锁它的测试与行位。
指不出锁它的测试，就不许记 E，只能按 A 处置。E 的清单随包交回，本包只有一处（见 P4 卡的必留清单）。

**指针句不算判据正文，可以留**：像「主会话按 `workflows/build-code/SKILL.md` 的派发节派执行者」
这种只给落点、不给数、不给时点、不给条件的句子，按交接句处理，不在 A 的射程内。
不给这一条，B1 要求的那句「主会话…派」就活不下来。

三条都不中的句子与本包无关，不动，不进账。

两句可复核的替换测试，判 A 类时用：

- **换人测试**：把这句的主语换成本单元执行者，句子还成立吗？
  只对主会话成立，就是主会话的口径，属 A 类。

- **删句测试**：删掉这句，主会话还知道怎么派活吗？
  知道，说明它不是派活的依据，是可以搬走的句子；
  不知道，说明它是入口缺的那一块，更不能删。

口径与干法的分界，按内核 R11 的判法落成两句可执行的问法：
主语是谁；删掉之后谁不知道下一步动作。
只对执行者成立、删掉后执行者不知道下一步的，是干法，留；
只对派活的人成立、或对多个单元都成立的，是口径，搬。

**一句里混着两类时，按动作切开，不整句搬。**
典型是 `spec-maker` 的角色节：前半「主会话只派一个」是 A 类，
后半「它自派二级质量」是 D 类。整句搬走等于让所有单元都不派审查，
这正是需求 18 说的真实缺陷。

### 做成什么样？

- **FR-DELEG-001**：六类口径只在阶段入口有判据正文。
  五个入口各有一处六类节，六类同名同序；每类给数、时点、条件或指针之一。
  第 3 类与第 6 类只写本阶段条件与内核读数指针，不抄第二份数字。
  上限数字只在 `skills/unit-kernel/SKILL.md` 的 R2（在途三包），本处不复制；
  入口必须写明「上限数字读 R2」，让读者知道去哪找，而不是让他以为本阶段没上限。

- **FR-DELEG-002**：五支单元技能只留 B、C、D 三类正文。
  六类判据正文在五支里 0 处；被搬走的每一句都有一句带落点的指针顶上。

- **FR-DELEG-003**：四类逐条落账，账可复算。
  每条候选句记一行：原句、类别、去向或原位；类别判定只说主语与动作。

- **FR-DELEG-004**：先补入口，后删单元，顺序不可反。
  删之前入口必须已经能独立回答问题。

- **FR-DELEG-005**：留在原处的句子一个字不改写、不弱化。
  B、C 两类原句照留；D 类原句照留，并把五支的三段式补齐到同一最低形状。

- **FR-DELEG-006**：搬家不改契约读数。
  改前改后，四份相关契约测试的失败用例名单逐条相同；唯一允许的变化是 B12 如实转绿。

### 阶段大纲：两步各交什么？

- **P4 的入口半边**（T012、T013）：五个入口各补一条六类派发口径。交完，主会话只读入口就答得出六类。
- **P4 的单元半边**（T014、T015、T016）：五支单元技能收窄并补齐审查三段式。交完，执行者只读本单元技能
  只看到 B、C、D 三类，且三段式齐；被搬走的句子都能在入口找到去向。

两步不并成两个 Phase：消费者的判据不同，但它们必须同一批交，各是一组任务。
入口半边判「入口能不能独立回答问题」（AC-DELEG-001 至 004）；
单元半边判「单元技能里 0 处、留下的句句不变、三段式齐」（AC-DELEG-005 至 009）。
两步也不拆细：单元半边的验收必须在它删掉那批句子之前跑完入口半边，否则标准消失。

### 谁先谁后？

P4 内部先做入口半边（T012、T013），再做单元半边（T014、T015、T016）；P4 依赖 P1、P2。
理由：单元半边每删一句都要核「入口有没有接住」，入口半边不交回就没有比对基准。
共享路径三处，后写者开工前重读前写者当前字节：

- `workflows/make-decision/SKILL.md` 与 `flows/normal/SKILL.md`：P1 与 P4 共享。
- `skills/spec-maker/SKILL.md`：P1 与 P4 共享。

索引里 P1 记为前写者；若实际执行时 P1 还没跑，
则后开工的一方是后写者，开工前重读对方当前字节，并在交付说明里写明谁后写。

### 接口与失败语义

- **接口**：读者的读法。入口六类给出「数、时点、条件、指针」；
  单元技能留下「交回给谁、不许什么、必须派什么」。
  两侧不共用字段，不改任何 schema、CLI 参数或 runtime 函数。

- **失败语义**：读者答不出某一类，就是那一类丢了，不是表述不好。
  六类里有一类只剩空指针，按没写算；入口出现第二份内核数字，按第二套口径算。

- **保留的旧行为**：五支的步骤编号、产物路径、审查入口 argv、内核条号一律不动。
- **新增控制面**：`N/A — 不新增 stage、gate、字段、检查器或命令`。
- **全局写面边界**：只改 5 个阶段入口、5 支单元技能；不动 `tests/`、
  不动任何 `steps.json`、不动 `skills/unit-kernel/SKILL.md`。

- **回滚**：只撤本包的 hunk，保留其它包的改动；两侧可分别回滚：
  撤入口即回到「只有单元技能写着六类」；撤单元即回到「两处都写着」。

### 单元审查的三段式与 wh-review 入口（已核事实）

基线 `ebff3624`，读于 2026-12-04，行号会漂移，不作契约。

| 编号 | 事实 | 状态 | 来源与时点 |
| --- | --- | --- | --- |
| PFACT-026 | 三段式四个标记在五支的命中：`spec-maker` 0 个；`decision-maker` 缺「你必须派」与「异源归属」两个；另三支齐 | verified | 逐支 `grep -n` 六个标记；命令见 P4 卡 |
| PFACT-027 | 异源硬指标四件（`provider_results`、`provider_attempts`、`same_source_degraded`、`review --action=record`）只有 `phase-maker` 四件齐；`decision-maker` 1 件、`spec-maker` 2 件、`task-maker` 0 件、`run-phase` 0 件 | verified | 逐文件 `grep -c` 四个字面，读数 1/2/0/0 |
| PFACT-028 | `wh-review` 已登记 `spec-maker` 的接入身份与复用合同 | verified | `skills/wh-review/SKILL.md` 第 81、108–113 行：`unit=spec-maker`、`surface=unit/spec-maker`、复用 `contracts/build-plan.md` 的整体计划分支 |
| PFACT-029 | 四份相关契约测试的基线读数 | verified | `p4-unit-roles` 16 条 15 过 1 红（唯一红 B12，第 191 行）；`n045` 3 过 0 红；`four-skill-wiring` 8 过 0 红；`p8-method-readback` 16 过 0 红 |
| PFACT-030 | 30 处 A 类的分布（decision-maker 13、spec-maker 4、run-phase 4、phase-maker 4、task-maker 3） | inferred | 调研原件 `2026-12-04-004-authority-leak.md` 第 9–16 行；本包要求执行者用 `git show` 复算，差异记缺口 |
| PFACT-031 | 「自派」是否真发生，今天没有机器判据 | verified | `skills/unit-kernel/SKILL.md` 第 47 行 R13 自陈机器不判动作真做到；`quality/reviews` 在检查器里 0 命中 |

**三段式的最低形状**（五支同形，详略可不同，判据三条必须在场）：

1. 段一，强制定位句：`你现在是执行子代理`、`你必须派`、`你不许`三个字面都在。
2. 段二，异源归属：有一处可指认的正文含「异源归属」四字，且写明三件——
   走 `skills/wh-review` 的异源路径；同族子代理不算异源；异源不可用记
   `unavailable` 并继续。
3. 段三，专门审查处：有一处标题或步骤名含「审查」的正文，
   写清交哪几件（同源原件、异源原件）、走哪个入口、原件写什么、谁判。

硬指标细节（`provider_results` 的形状、`provider_attempts ≥ 2`、两个来源家族、唯一入口 argv）
允许只在一处详述、其余指过去；本包不要求五处各抄一遍，那会是第二套口径。

**wh-review 的 spec-maker 入口够不够用？**

够用，不新建独立单元合同。三条理由：

- 入口已登记（第 81、108–113 行），身份、surface 与复用合同都有，不是缺省借用。
- 形状与 `spec-plan` 相同，都是 `{spec, phase_authorities, phase_index}` 三件；
  另建一份合同的差异只在名字。

- 新增合同要同批改 `wh-review` 映射表、`catalog.yaml` 与契约测试，
  当前只有一个消费者，收益只是对齐名字，撞宪法 F5 与 F11。

缺的一件是场景：逐卡交付时手里没有「全部 Phase 全文」，
整体计划分支要求三件齐。处理写成一句，不改合同：
逐卡交付时只交已完成卡的全文与索引行，缺整包全文按 `incomplete` 记，
不拿空 map 冒完整。**另补一条**：同一次交付的卡，审查周期仍是内核 R1 的
「一个被审对象只进一个周期」，不因逐卡交付变成多次周期。
这条属审查内容，归包 7 落地，本包只在 D 段留指针。

### 验收判据（包 6 增量，接 Appendix A）

本节是包 6 的验收续节，与 Appendix A 同一权威；Appendix A 原文与编号未改。

- [ ] **AC-DELEG-001**：只读阶段入口就能答出六类。
  关联 FR-DELEG-001；判定方式：机器可判加只能人读；判定时点：P4 两任务交回后。
  验证：一位没读过五支单元技能的读者，只拿五个入口的当前字节，逐类作答。
  通过：六类各答出一句可执行答复，每句能指回入口行位；原答逐字落证据目录。
  失败：有一类答成「见单元技能」或「按需」，或有一类答不出。
  反例一：入口某一类只写「按单元技能执行」——读者答不出，判不通过。
  反例二：六类在五个入口不同名——读者要拼三处，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-001/doc-1`。

- [ ] **AC-DELEG-002**：入口对内核已有的两类只给条件与指针。
  关联 FR-DELEG-001；判定方式：机器可判；判定时点：P4/T012 交回后。
  验证：读五处入口的第 3、6 类，跑 `git grep -n -e "最多三个包" -e "一次一批" -e "三包" workflows/`，
  逐条看命中行：命中的必须是「上限读 R2」这类指针，不是第二个数字；
  `workflows/make-decision/SKILL.md` 与 `steps.json` 里的「在途旧任务」是无关词，不计入。
  通过：第 3 类给可并行条件加一句「上限读内核 R2」；第 6 类给「主会话问、
  执行者不直接找用户」加「门槛读内核 R3」；入口里读不到第二份数字。
  失败：入口出现第二个「三包」或「一次一批」。
  反例一：把 R2 的三包上限抄进入口当通用 Phase 上限——第二套口径，判不通过。
  反例二：第 6 类只写「按需询问」——没有条件也没有指针，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-002/doc-1`。

- [ ] **AC-DELEG-003**：普通路线的两层派发不被读成一层。
  关联 FR-DELEG-001；判定方式：只能人读；判定时点：P4/T013 交回后。
  验证：一位读者只读普通路线第 4 步，答「这一层派谁、下一层谁派」。
  通过：答出两层，并说出 spec 写者只交规格增量、不写 Phase。
  失败：答成「只派一个」，或把 spec 写者答成 spec-maker 本人。
  反例一（判读者结论，不绑字面）：正文写了两层，但读者读完后仍答成「只派一个」——
  判不通过；不接受「正文里有『不是一个人』四个字」当通过依据。
  反例二：把 spec 写者写成 spec-maker 的另一个名字——仍是同一个人，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-003/doc-1`。

- [ ] **AC-DELEG-004**：入口侧契约读数与基线相同。
  关联 FR-DELEG-006；判定方式：机器可判；判定时点：P4 两任务交回后。
  验证：改前改后各跑一次 `p4-unit-roles`、`n045`、`four-skill-wiring`、`p8-method-readback`。
  通过：四份文件的失败用例名单逐条相同；新增文字不新增 n045 禁用词命中。
  失败：出现 B12 之外的新红，或 n045 命中行数变多。
  反例一：把入口的一句话改成「主会话不代派」——n045 命中，判不通过。
  反例二：四入口的「主会话给执行子代理」等六句被顺手改掉——新红，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-004/doc-1`。

- [ ] **AC-DELEG-005**：A 类判据正文 0 处（E 除外），且每条被删句有去向。
  关联 FR-DELEG-002、FR-DELEG-003；判定方式：机器可判加只能人读；判定时点：P4 三任务交回后。
  验证分三步，缺一步不算写完：
  ① **位置账（机器）**：五支单元技能里，六个类别名逐支计数必须为 0。
  跑 `node --input-type=module -e "…"` 逐文件数六类名并打印命中；基线是
  `run-phase` 有 1 处「派几个」、其余四支 0 处，改后五支六类名全为 0。
  ② **分歧账（两位读者）**：两位没参与写作的读者，各自独立把迁移账里每一行判成
  A、B、C、D 之一（E 按 A 判），逐行结论必须相同；不一致的行进「待定」，
  交原决定人裁定，不由任一位读者单方定案。两位读者互不看对方结论。
  ③ **去向账（判者）**：每条 A 句的去向指到某个入口的某一类，且该行含原句的关键措辞。
  通过：六类名计数全为 0；两位读者逐行类别一致（或待定行已由原决定人裁定并落账）；
  每条 A 句去向可打开；E 类逐条在场且带「已迁入口」标注。
  **E 的读数**（可跑）：`git grep -c -e "主会话不替" skills/decision-maker/SKILL.md` 必须 ≥1，
  且紧随该句能找到「已迁入口」四字；同时 `node --test tests/contract/p4-unit-roles.test.mjs`
  的失败名单仍只有 B12——两件同时成立才算 E 在场。
  失败：任一文件六类名命中 > 0；两位读者类别不一致又没进待定；某条 A 句去向指不到具体行；
  或只改措辞（如把「只派一个」改成「通常派一个」）而位置未变。
  反例一：为让计数归零，把「真歧义交主会话用 talk 问一次」也删了——
  该句属 B 类，在场账会掉数，判不通过。
  反例二：把 A 句的去向写成「入口已覆盖」而不给行位——去向不成立，判不通过。
  反例三：把 E 句也删掉——`p4-unit-roles` 的 B6 变红，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-005/doc-1`（含迁移账、
  六类名计数输出、两位读者的逐行类别表）。
  - **AC-DELEG-005**：deferred — planned: `quality/evidence/build-code/P4/acceptance/AC-DELEG-005/doc-1`

- [ ] **AC-DELEG-006**：B、C、D 三类逐条在场，且一字未改写。
  关联 FR-DELEG-005；判定方式：机器可判加辅助读数；判定时点：P4 三任务交回后。
  验证分两件：
  ① **冻结基线**（不由执行者自产）：D 标记的改前条数只从 `git show ebff3624:<文件>` 现算，
  不接受执行者自己摘录的条数。命令：对五个文件逐支数 `你现在是执行子代理`、`你必须派`、
  `你不许`、`异源归属`、`它自派二级质量` 五个字面，改后每支每个字面的命中数必须 **≥** 改前。
  ② **逐句在场**：用同一份 `git show` 摘出全部 B、C、D 句逐条落表（`bcd-before.md`，D 与非 D 分开列），
  改后逐条 `grep` 核对。
  通过：每条改后仍命中；条数与改前相等；原句逐字相同；
  且 D 类条数不少于改前——D 只许增不许减，`spec-maker` 的 D 条数必须从 0 变成 ≥2。
  失败：任一条命中 0；条数变少；句子被改写（同义替换也算改写）；D 条数减少。
  反例一：把「回传固定六项」改成「按格式回传」——同义替换，判不通过。
  反例二：把「执行者不直接找用户」删掉，理由是「入口已写」——它是 B 类交接，判不通过。
  反例三：把「它自派二级质量」整句删掉、只留个数指针——D 掉数，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-006/doc-1`
  （含改前摘录、改后命中、D 条数对照表）。
  - **AC-DELEG-006**：deferred — planned: `quality/evidence/build-code/P4/acceptance/AC-DELEG-006/doc-1`

- [ ] **AC-DELEG-007**（2026-12-05 并入 AC-TRIPART-001，本行只留指针）：
  这一条原来判「五支各有一套完整三段式，`spec-maker` 已补齐」，
  与 `AC-TRIPART-001`（P5/T022）判的是**同一件事**——都是「四标记命中 + 异源三条判据齐」。
  按 S1（共享同一条验收判据）两者应合，用户 2026-12-05 裁定：**删本条的判据正文，归包 7 的 P5**。
  本包（P4）只保留入口侧那一面：`AC-DELEG-001/002/003` 判「入口六类答得出」，
  不再判五支正文长什么样。
  **判据正文见 `AC-TRIPART-001`；本行不复制第二份。**

- [ ] **AC-DELEG-008**：只读单元技能的回放能分清 B/C/D 与 A。
  关联 FR-DELEG-002、FR-DELEG-005；判定方式：只能人读；判定时点：P4 三任务交回后。
  验证：一位没读过本包的读者只看一支单元技能，先答三问，
  再被问「派几个、并行上限是多少」。
  通过：三问答得出（结果交回给谁、自己不许做什么、必须派哪两种审查），
  且这三答都出自本单元正文，不是「顺指针去入口读到」——顺指针读到的按「不在这里」计；
  两问的派发问题答不出，且他能指出「这类不在这里」。
  失败：三问有一问答不出（B/C/D 丢了）；或他照单元技能答出了「派几个」（A 没搬走）。
  反例一：他答「等主会话派审查」——D 类被搬走了，判不通过。
  反例二：他答「同时最多三个包」——A 类没搬走，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-008/doc-1`。

- [ ] **AC-DELEG-009**：单元侧契约读数与基线相同。
  关联 FR-DELEG-006；判定方式：机器可判；判定时点：P4 三任务交回后。
  验证：改前改后各跑 `p4-unit-roles`、`n045`、`four-skill-wiring`、`p8-method-readback`。
  通过：失败用例名单逐条相同；B1 与 B6 仍过；B12 的读数如实记录
  （允许因异源归属补齐而顺带转绿，但不得为转绿改措辞）。
  失败：出现 B12 之外的新红；或为了让 B12 转绿专门改措辞。
  反例一：把「主会话不替它定」与「主会话不替执行者定二级个数」**两处同删**——
  B6 变红，判不通过；只删其中一处 B6 仍绿（实测），所以负控必须两处同删才算触发。
  反例二：为了 B12 转绿，在角色节硬塞「外部 OCR」四字而不改内容——本末倒置，判不通过。
  证据：`quality/evidence/build-code/P4/acceptance/AC-DELEG-009/doc-1`。

### 编号对照（包 6）

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 9 | R-009 | 委派口径只在阶段入口 |
| 需求 18 | R-018 | 单元必须自派二级审查 |
| 需求 19 | R-019 | 核心单元技能必须有专门的同源与异源审查步骤 |
| 需求 20 | R-020，并入需求 19 | wh-review 要有各单元入口；用户裁定降为需求 19 的核对项 |
| 功能需求一 | FR-DELEG-001 | 六类只在阶段入口 |
| 功能需求二 | FR-DELEG-002 | 单元技能只留 B、C、D |
| 功能需求三 | FR-DELEG-003 | 四类逐条落账 |
| 功能需求四 | FR-DELEG-004 | 先补入口后删单元 |
| 功能需求五 | FR-DELEG-005 | 留下的一字不改，D 类补齐 |
| 功能需求六 | FR-DELEG-006 | 搬家不改契约读数 |
| 验收一 | AC-DELEG-001 | 只读入口答出六类 |
| 验收二 | AC-DELEG-002 | 内核已有的两类只给指针 |
| 验收三 | AC-DELEG-003 | 两层派发不被读成一层 |
| 验收四 | AC-DELEG-004 | 入口侧读数同基线 |
| 验收五 | AC-DELEG-005 | A 类 0 处且有去向 |
| 验收六 | AC-DELEG-006 | B、C 两类逐条在场 |
| 验收七 | AC-DELEG-007 | 五支三段式齐，spec-maker 已补 |
| 验收八 | AC-DELEG-008 | 只读单元技能能分清四类 |
| 验收九 | AC-DELEG-009 | 单元侧读数同基线 |

### 还有什么没定？

- 未决一（登记已关闭，归属仍有重叠）：需求 19、20 已登记进 `decision-log.md` 第 2 段需求表，
  但该表把两行都记在「包 7」；主会话 2026-12-04 的裁决是包 6 承接结构侧。
  本包的取舍：**结构侧归包 6**（三段式要素在场、D 类不被搬走、`spec-maker` 补齐到最低形状），
  **内容侧归包 7**（与 phase-maker 完全同构的措辞、硬指标详述、`wh-review` 入口的实际可用性）。
  用户裁定**需求 20 降为需求 19 的核对项，不单独占一条需求**，
  所以本包按合并后的口径设计：验收 7 溯源同时引需求 19 与需求 20 两行，
  但判据只按需求 19 写一份，不把 wh-review 入口拆成第二条独立验收。
  残留：编号对照表若未同步，由收口时并表；owner 主会话。

- 未决二：并行上限要不要给一个数字。`make-decision` 有内核 R2 的三包；
  另三个阶段没有数字，本包定为「给条件、不新增数字」。owner：计划作者与用户。
  影响：入口第 3 类给的是条件式答复，读者可能仍问「到底几个」。
  关闭条件：用户明确要不要数字；要数字则须先在内核 R2 定，再由入口指过去。

- 未决三：`build-prd` 是否纳入入口补齐。调研原文只列三个入口，
  但 `task-maker` 挂在 `build-prd`，不补则它的执行者读完收窄后的技能找不到标准。
  本包按纳入设计。owner：计划作者。关闭条件：确认写集从 11 个文件改为 11 个加 1。

- 未决四：`spec-maker` 逐卡交付与「一次审整包」的关系。
  `wh-review` 第 108 行写的是「一次审整包」，包 1 的答复 U-006 要求逐卡交。
  owner：计划作者与用户。影响：逐卡交付时审查原件的输入形状；
  本包只写「缺整包全文按 incomplete 记」，不改合同。关闭条件：定一个周期口径。

- 未决五：登记写集里有两个契约测试，本包定为「不改测试」。
  理由：搬完后 B1、B6 的断言仍成立（B1 由新写的「主会话按阶段入口派办法派执行者」满足，
  B6 由 `decision-maker:90` 那句 E 类锚满足），不需要改测试才成立。
  **B12 不作锁**：它在基线就是红的，改前改后读数相同即可，不能拿它当「锁住某类句」的依据。
  owner：计划作者。关闭条件：若实测必须改断言才成立，停手交原判者，不自行改断言。

- 未决六：E 类（测试锁定的口径句）本包只留一处，`decision-maker` 的「主会话不替它定」。
  它按四类表判为 A，但因 B6 锁字面而原句留。owner：契约测试 owner 与计划作者。
  影响：这一句在单元技能里仍是主会话口径的第二个落点。
  关闭条件：B6 改成断言语义或去掉这一句后，同批删掉该 E 句并把口径只留入口。

**包 6 增量结束**（本节末尾追加于 2026-12-04；包 1、包 2、包 4 的正文与 Appendix A 原文未改）。

## 包 3 增量：小改动的质量和普通任务一样高

本节只写包 3 的增量，覆盖需求 5，不改包 1、包 2、包 4、包 6 已写的判据。
包 3 的验收判据写在本节末尾，形式与 Appendix A 相同（四行标签、反例、证据）。

### 这一节要拿到什么结果？

小改动交出的每条验收，有独立判者写的结论、有下游接受记录、
有完整证据目录，形状与普通任务一致。
它因此够得到「完成」，也够得到「带欠账完成」的前提。

### 需求 5 的原话与边界是什么？

- **用户原话**：「如何保证开发质量和普通任务一样高？」，
  原件 `quality/evidence/decision-log-refs/talk/2026-12-04-001-raw-requirement.md:11`。

- **用户补充（最关键）**：「既然小改动也使用spec-maker和run-phase，
  那就应该使用这两个单元技能的规范和流程，不用单独问！」，
  原件 `…-006-verbatim-answers.md:12`，即 U-004。

- **授权删限制**：「彻底重做小改动，原来的限制和相关代码都可以删掉！」，
  原件 `…-006-verbatim-answers.md:17`，即 U-007。

- **意图**：不新造一套质量规则，直接用 spec-maker 与 run-phase 的既有产物
  就绪动作与证据形状。

- **判解决的标志**：小改动产出的每条验收有独立判者结论、有下游接受记录、
  有完整证据目录。**不是**「加了一句要注意质量」，也**不是**「多审了几次」。

- **边界**：不改复杂路线的每 Phase 审查；不新增运行时 Phase 数量门；
  不改包 1 已改好的步骤结构，只改审查与证据相关的句子。

### 已核实的事实与假设是什么？

- **结构性缺口是真的**：`docs/standard-workflow.md` 把完成声明的上限定在
  「独立来源的结论」；`GLOSSARY.md` 的「带欠账完成」要求「独立审查齐备」；
  而小改动材料今天明文写无独立审查。三条合起来，它既不算完成、也不算带欠账。

- **挡路的正文不是六处，是十四处，且有两个都对的计数口径**：
  基线 `ebff3624` 实测——
  口径一（五个关键词「无独立审查／不设独立审查／不做独立审查／不另开独立审查／
  禁止以默认代码审」）命中 **14**，改完须为 0；含归档目录的行数为 0，
  所以差异不在归档而在模式宽窄。
  口径二（按整句字面）命中 **9**，改完须为 0，作「整句是否真被整句改掉」的辅助读数。
  两者差 5 处，逐处点名在 P6 卡第三节：技能自述
  `flows/small/SKILL.md:3`、薄收敛步 `flows/small/steps.json:62`、
  步骤消费表 `workflows/make-decision/step-consumer-design.md:38`、
  技能表 `review` 行 `:130` 与 `architect-code-review` 行 `:133`。
  只改六处，完成判据自己就不成立；只按整句口径改九处，五处仍在。

- **审查方式不变三处**：`docs/standard-workflow.md:35`、
  `skills/wh-review/SKILL.md:10`、`skills/wh-review/contracts/build-code.md:66`。

- **机器侧一处**：`runtime/task/final-chain.mjs` 第 7 行把小改动第 9 环判
  `not_applicable`，于是它既不计入分母、也不要求任何审查原件。

- **假设（待验）**：小改动的实际返工率全仓无读数（PFACT-006），
  本包不假设它变低，只让它的产出可判。

### 做成什么样：五条功能需求

- **FR-QUAL-001**：小改动不再有任何一处材料说它不用独立审查。
  九处逐字句改成同一句要求：小改动按 run-phase 第 8 步自派独立审查与独立测试，
  不由改级取得。

- **FR-QUAL-002**：三处通用口径改成「小改动与普通任务共用同一套审查规范，
  细节读各自 flow」，不复制判据正文。

- **FR-QUAL-003**：小改动的实施步只留一句证据形状指针，
  指向 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一节，
  并写清到达条件与缺件后果；本路线不出现第二份形状正文。

- **FR-QUAL-004**：小改动的最终审查环由 `required` 判并计入分母；
  整份运行时与检查器里只有一处定义这件事（`LEVEL_APPLICABILITY` 那一格），
  第二处不再自称定义。

- **FR-QUAL-005**：小改动按改后路线能真交出一条 AC 的完整证据目录：
  一 AC 一目录、`use.json`、独立判者写的 `verdict.md`、
  `consumer-run/` 三件、每 Phase 一份 `acceptance/index.json`，
  并被真实下游接下。

### 方案：选哪条，为什么否掉另外几条

**选定：沿用既有两技能的规范 + 删掉挡路的九处三处一处 + 真交一次。**
三件改动指回 FR-QUAL-001 至 FR-QUAL-005，都不新造判据。

**否掉：多加几轮审查。** 补不出证据形状；只加审查、不补逐条验收目录与
下游接受记录，照样够不到「完成」。唯一适用条件是质量缺口只是「审查次数不够」，
实测缺口在证据形状上。

**否掉：给小改动新造一套轻量质量规则。** 违反单一正文（WR001），
也与 U-004 的「用这两个单元技能的规范和流程，不用单独问」相反。

**否掉：只改六处。** 九处是实测读数；改六处会让「`grep` 归零」这条完成判据
自己就不成立。

### 代码锚点：改哪个符号，现状与目标差在哪

- `runtime/task/final-chain.mjs:6-9` 的 `LEVEL_APPLICABILITY`：
  现状第 7 行表达式里 `level === "small" && ring === 9` 落在 `not_applicable` 分支；
  目标把它从该分支删掉，落到 `required`。

- `runtime/task/final-chain.mjs:218-232` 的第 9 环判据：**不改**。
  它已经写清要 `final`、`phase_reviews_verified`、真实 provider 与
  `material_coverage`；本包只让这一格适用性变成 `required`。

- `tools/cli/check-stage-steps.mjs:1327-1331` 的 `lightPackageGaps` 注释：
  现状自称「小改动例外的唯一机器定义……不要完整三角色」；
  目标收窄成「只管收敛清单，审查环的适用性与完成态只由 `runFinalChainCheck` 给」。
  **检查体不改**——它判的是收敛清单（一卡一次冷读），不是审查环。

- `tools/cli/check-stage-steps.mjs:1969-1972、2249-2300`：
  检查器调 `runFinalChainCheck` 并把状态投影成步骤判词；
  它不自己判第 9 环。这正是「两处不会判出两种完成态」的机制。

- 行位是生成时刻快照，会漂移，不作契约；按符号与字符串定位。

### 接口与失败语义是什么？

- **适用性唯一来源**：`LEVEL_APPLICABILITY`。任何第二处声称「小改动例外」的地方，
  必须指明它管的是收敛清单而不是审查环；指不出即判第二份定义。

- **完成态唯一来源**：`runFinalChainCheck` 的十环。检查器只投影，不另判。
- **失败语义**：小改动第 9 环无原件时读 `unavailable`，不是 `not_applicable`，
  也不是 `completed`；分母（`completion.applicable`）对小改动从 9 变 10。

- **不改**：环数、环名、`evaluateRing` 的第 9 环判据、`resolveLevel`、
  检查器的判词逻辑与 `buildStepGate`。

### 写面边界与写序是什么？

- **NEW**：无新文件。包 3 三张卡都不新增仓库文件。
- **MODIFY**：P6 的十一个路径（小改动与三处通用口径的材料，含步骤消费表那一格）、
  同卡的五个路径（一处矩阵生成式、一处检查器注释、三份契约测试）；
  两批都以 P6 卡的「机器字段 → 写入集」为唯一清单位。

- **DO NOT TOUCH**：`CONSTITUTION.md`；`docs/archive/` 与 `specs/archive/`；
  `evaluateRing` 的第 9 环判据段；`lightPackageGaps` 的检查体；
  包 1 已改好的步骤结构；`tests/contract/check-stage-steps.test.mjs`。

- **写序**：P6 是包 1 的 P1 与包 6 的 P4 的后写者；
  它同时是 P1、P2、P3 的后写者；卡内三张任务按 T024 → T027 → T029 串行，排最后。
  前写者未执行时后写者停该路径、记 `blocked` 与等待条件。

### 怎么验证：命令、证明上限与既有红

- **现在可跑的一条命令**：
  `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`（cwd 为仓库根），
  判的是卡面六件与指针可读。

- **机器侧主读数**：
  `npx vitest run tests/contract/final-chain-declarations.test.mjs tests/contract/final-chain-negatives.test.mjs`
  （cwd 为仓库根），判的是四十格适用性与两面同源。

- **这条命令证到哪**：证明矩阵一格改了、两条字面正本同步、没有第二处返回相反值。
  **证不到**真实小改动拿到环 9，也证不到质量对等；那要 P6/T029 的一次真实回放。

- **既有红**：`tests/contract/make-decision-flows.test.mjs:222` 的复杂 15 步基线、
  `stage-progress-contract.test.mjs` 三条、`phase-index-write-authority.test.mjs` 一条、
  `p4-unit-roles.test.mjs:191` 是既有红；任何门禁读数都要先区分它们与本次造成。
  `final-chain-runner.test.mjs` 在基线跑超 60 秒未取得读数，须单独留时间。

- **测试变更请求（两处，各带旧读数与新期望）**：这是契约变更，
  不是为了让测试转绿——它锁的是需求 5 与 U-007 明令要废掉的现状。
  **P6/T027 改三条**：两份四十格矩阵与小改动环 9 的期望，逐条写在
  `phases/P6-小改动按同等质量收口.md` 的「怎么验证？」一节；
  不改断言强度，仍逐格比对。
  **P6/T024 改一条、登记一条**：第 259 行要求小改动正文出现「无独立审查」字样，
  翻成「要求出现独立审查由谁派」；第 260 行要求小改动流程里没有任何带
  `review` 的步骤名，**本包不改它**——本包不引入带 `review` 的步骤名，
  独立审查发生在 run-phase 内部与本路线第 5 步的派发，不是新增步骤；
  它登记为触发项：将来要把审查做成具名步骤时，必须先改这条断言。
  两条的旧读数、新期望与「审者不得是本卡作者或实施者」写在
  `phases/P6-小改动按同等质量收口.md` 的「怎么验证？」一节。

### 影响：哪些既有测试会碰上

- `tests/contract/make-decision-flows.test.mjs` 的 `small` 组里
  `/无独立审查|不设独立审查|不做独立审查/` 这条断言编码旧免审契约，必红。

- `tests/contract/final-chain-declarations.test.mjs` 与
  `tests/contract/final-chain-negatives.test.mjs` 的两处字面矩阵、以及
  `final-chain-negatives.test.mjs:67` 的循环期望、`final-chain-runner.test.mjs:217`
  编码旧豁免，必红。

- 其余文件预期不变；与基线逐条比对失败用例名单，出现名单外新红即判本次造成。

### 代价、风险与未决是什么？

- **代价**：小改动要交的证据变多；判完成的人多读一层。
  代价换的是「完成」终于可判，不是「更严」。

- **风险一：审查成本超过改动本身。** 触发是小改动切了很多 Phase。
  本包的处置不是加一条新禁令——`skills/run-phase/SKILL.md:137-138`
  已禁止因审查成本切细 Phase——而是三件事：
  ① 把那条粒度正文指到小改动能读到的地方（P6/T026 的指针）；
  ② 本包自己按最小交付切三张卡，并在每卡写清为什么不切更细；
  ③ 一位独立读者读改后的小改动正文与粒度节，回答「一条一天的改动该切几个 Phase、
  能不能为省审查拆成两个」，答错即判不通过。
  **不设 Phase 数上限、不设比例或计数判据**——那会变成新的数量门。

- **风险二：十环与检查器判出两种完成态。** 触发是只改一处。
  处置：矩阵一格、两条字面正本、检查器那句自称定义同批改，
  并加一条行为钉；P6 验收 4 与验收 5 各读一面。

- **风险三：与包 1 撞写集。** 两者都改 `flows/small/SKILL.md` 与
  `runtime/task/final-chain.mjs`。处置：包 1 先落盘，包 3 后写并重读。

- **未决一**：改后小改动要拿环 9 通过，需要一份带 `material_coverage` 与真实
  provider 的终末审查原件；今天一次也没产出过。owner：P6/T029 的实施者；
  关闭条件：P6 的回放里如实记产出了或没产出。

- **未决二**：小改动实际返工率无读数（PFACT-006）。owner：包 5；
  关闭条件：取得一次真实轻档任务的耗时与返工读数。

- **回滚**：撤回九处三处一处文本改动、矩阵一格、检查器一句注释与三条断言，
  即回到现状；矩阵改回去时三条断言必须同批回退，不同批即两种结论。

### 包 3 的验收判据是什么？

- [ ] **AC-QUAL-001**：十四处免审逐字句全部改掉，且每处改成同一句可执行要求。
  关联 FR-QUAL-001；答复 U-004、U-007。
  判定方式：机器可判加人读；判定时点：P6/T024 交回后、P6 开工前。
  验证：判者跑 P6 卡第三节的两条重算命令；再逐文件只读十四处改后字节
  （六个文件），说出每一处现在要求谁在什么时候派审查；
  并对十一个写入路径逐文件比对基线 `ebff3624`，看有没有借机删段。
  通过：重算命令输出 `0`；六处每一处都能指到 run-phase 第 8 步；
  `npx vitest run tests/contract/make-decision-flows.test.mjs -t "small"` 退出 0。
  失败：任一命中残留；或改后句子只说「要注意质量」不指任何要求；或技能表仍写跳过。
  反例一：只改六处、三条复本不动——口径一仍命中 8、口径二仍命中 3，判不通过。
  反例二：为让 `grep` 归零删掉整段中途重判——判不通过。
  这一条需要可执行判据：对十一个写入路径逐文件比对基线 `ebff3624` 与交付后的
  `git diff`，出现「删除行且不是那十四处免审句」即判不通过；只比前后 sha 相等抓不到删段。
  反例三：把免审句换成同义说法（「通常不另开审」）——语义未变，判不通过。
  这一条不在五关键词射程内，靠人读：判者按改后逐处引文读回，
  凡出现「不另开／通常不／默认不」这类让步说法即判不通过。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-001/doc-1`。

- [ ] **AC-QUAL-002**：三处通用口径改成共用同一套规范，并给出可打开落点。
  关联 FR-QUAL-002；答复 U-004。
  判定方式：人读加辅助读数；判定时点：P6/T025 交回后、P6 开工前。
  验证：判者读三处改后字节；再全仓查旧句是否被别处引用。
  通过：三处都写「共用同一套」并指到具体 flow；
  三处旧句逐处读回都读不到「不变」（**注意第三处措辞不同**：
  `skills/wh-review/contracts/build-code.md:66` 写的是「小改动与普通任务不变」，
  用 `grep "审查方式不变"` 只命中两处、第三处不改也能读 0，所以必须三处逐一读回）。
  失败：只改一处；或引「见上文」而无文件路径；或顺手改了判据正文。
  反例一：改后引一个打不开的节名——空指针，判不通过。
  反例二：把三处判据正文压短——越界，判不通过。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-002/doc-1`。

- [ ] **AC-QUAL-003**：小改动只留证据形状指针，本路线不含第二份形状正文。
  关联 FR-QUAL-003；答复 U-004。
  判定方式：人读；判定时点：P6/T026 交回后、P6 开工前。
  验证：判者只读小改动实施步两句，照指针打开那一节，
  回答「证据交到哪个目录、谁写 verdict、缺了算什么」。
  通过：一次就打开那一节；本路线查不到 `use.json`、`verdict.md` 的字段清单；
  读者说出缺件后果是「本 Phase 不算做完」。
  失败：出现字段清单；或指针没有到达条件；或指针只指到文件不指到节。
  反例一：把 `use.json` 五个字段抄进小改动正文——第二份正文，判不通过。
  反例二：只写「按 run-phase 交」——读者不知道什么时候交，判不通过。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-003/doc-1`。

- [ ] **AC-QUAL-004**：小改动第 9 环是 `required` 且计入分母。
  关联 FR-QUAL-004；答复 U-007。
  判定方式：机器可判；判定时点：P6/T027 交回后、P6 开工前。
  验证：判者跑三份 `tests/contract/final-chain-*.test.mjs`；
  再用受控小改动材料跑一次十环，读回环 9 的适用性、状态与分母。
  通过：`final-chain-declarations.test.mjs` 退出 0；**`final-chain-negatives.test.mjs` 只要求本卡声明的环 9 用例退出 0**
  （`-t` 过滤到该用例，实测 `1 passed`）；小改动第 9 位是 `required`；`counted_in_denominator` 为真；
  `completion.applicable` 读 10；无审查原件时环 9 的 `state` 是 `unavailable`。
  失败：分母仍读 9；或普通、复杂档被顺手改；或环 9 无原件读 `completed`。
  反例一：只改标签不改分母——判不通过。
  反例二：把第 9 环判据段一起改松——越界，判不通过。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-004/doc-1`。

- [ ] **AC-QUAL-005**：运行时与检查器只剩一处定义小改动例外。
  关联 FR-QUAL-004；答复 U-004。
  判定方式：机器可判加人读；判定时点：P6/T028 交回后、P6 开工前。
  验证：判者跑负例测试；再让一位没读过源码的读者在 **`tools/` 与 `runtime/` 两个目录下**
  找「**收敛清单例外**」的定义，说出找到几处、各管什么。
  通过：**本条的负例用例退出 0**——`npx vitest run tests/contract/final-chain-negatives.test.mjs
  -t "<环 9 用例名>"`，实测 `1 passed | 45 skipped`；
  且**该用例在改前红、改后绿**（两份原件）。
  **读者在 `tools/` 与 `runtime/` 全范围内，确认「收敛清单例外」的判据体只有一处**
  （`check-stage-steps.mjs` 的 `lightPackageGaps`），**且 `runtime/` 下没有任何第二份拷贝**；
  **基线时存在的两处旧文案**（`the small exception`，不说管什么）现在都已改成指明了归属
  （`check-stage-steps.mjs` 的 `:1329` 与 `:1505` 都写成 `convergence-checklist exception only / above`）；
  读者若另报「有几处在判轻档」，那是档位分派不是例外定义，不构成本条失败；
  同一份材料跑两次读数逐字相同。
  **本条的可跑形态（防「空真」）**：`small exception` 零命中本身不足以证明改对了
  （把自称删掉也能零命中）。所以三条要同时成立：
  ①`grep -rn "small exception" tools/ runtime/` 退出 1（无无归属的旧文案）；
  ②`grep -rn "convergence-checklist exception" tools/ runtime/` 恰命中 2 处
     （`check-stage-steps.mjs` 的 `:1329` 与 `:1505`），**不是 0**——
     证明是「改成指明归属」而不是「删掉自称」；
  ③判据体**没被掏空**：`awk '/^function lightPackageGaps/,/^}/' tools/cli/check-stage-steps.mjs | wc -l` ≥ 20
  （实测 52 行），且该区间内 `grep -cE "gaps\.push|hasCard|hasCold|fiveMaterial"` ≥ 2（实测 2）；
  只查 `grep -c "function lightPackageGaps"` = 1 **不够**——把函数体掏成 `{gaps:[],errors:[]}`
  也能过那一查。
  **只有①②③同时成立才算本条通过**；任一条不成立即判「把自称删掉冒充通过」。
  失败：读者在 `tools/` 与 `runtime/` 下找到**任何一处自称「小改动例外」却不说清它管什么的注释**
  （注意：`convergence-checklist exception only / above` 是**改对了的形态，不是失败**；
  档位分派与缺口文案也不算，它们不自称例外）；
  或注释改成「已删除」而判据体仍在判审查；
  或用例把检查器判词当第二判者去比对。
  反例一：新造一条对齐检查器——第二判者，判不通过。
  反例二：正序倒序换出两个结论——顺序能改结论，判未解决。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-005/doc-1`。

- [ ] **AC-QUAL-006**：一条 AC 的证据六件齐，且被真实下游接受。
  关联 FR-QUAL-005；需求 5 的判解决标志。
  判定方式：人读加真实产物；判定时点：P6/T029 交回后、本任务收口前。
  验证：判者只拿 `acceptance/index.json` 按索引行打开本条 AC 的目录逐件读；
  再请一位没参与写的读者按内容做一件具体的事并留下产出。
  通过：索引行能一次定位；`use.json`、独立判者写的 `verdict.md`、
  `consumer-run/` 三件都在且各有具体内容；下游动作与产出可指认；
  档位取自八值之一，不是 `planned`。
  失败：`verdict.md` 由实施者写；或 `consumer-run/` 只有一句「已接受」；
  或索引行缺 `requirements`；或为走通回头改了技能正文。
  反例一：只交目录、目录里只有命令回执——退回「回执就算证据」，判不通过。
  反例二：拿旧一轮证据顶这一轮——判不通过。
  证据：`quality/evidence/build-code/P6/acceptance/AC-QUAL-006/doc-1`。

### 编号对照（包 3）

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 5 | R-005 | 开发质量与普通任务一样高 |
| 功能需求一 | FR-QUAL-001 | 九处免审逐字句改成同一要求 |
| 功能需求二 | FR-QUAL-002 | 三处通用口径共用同一套 |
| 功能需求三 | FR-QUAL-003 | 证据形状只留一处指针 |
| 功能需求四 | FR-QUAL-004 | 最终审查环 required 且只有一处定义 |
| 功能需求五 | FR-QUAL-005 | 能真交一条 AC 的完整证据 |
| 验收一 | AC-QUAL-001 | 九处免审句全部改掉 |
| 验收二 | AC-QUAL-002 | 三处口径共用同一套 |
| 验收三 | AC-QUAL-003 | 证据只有指针没有副本 |
| 验收四 | AC-QUAL-004 | 环 9 required 且计入分母 |
| 验收五 | AC-QUAL-005 | 只剩一处定义 |
| 验收六 | AC-QUAL-006 | 一条 AC 证据六件齐并被接受 |

**包 3 增量结束**（本节末尾追加于 2026-12-04；包 1、包 2、包 4、包 6 的正文
与 Appendix A 原文未改）。

## 包 7 增量：一套正本

### 需求 23、24 的归属（2026-12-05 终审后补）

**需求 23（检查器不许拿关键词在场当判据）——本任务不做，owner 明确。**

它指 `tools/cli/check-phase-acceptance.mjs:44-48` 的 `NEGATIVE_CONTROL` 是字符串匹配、
行尾加「（必红）」两字即消警。**这属 `tools/cli/` owner，不在任何 Phase 的写集里。**
本任务的处理：**如实记录、不改**，见
`$TASK/quality/evidence/research/2026-12-05-005-checker-can-be-gamed-by-two-words.md`。
7 张卡里不承接它，是**明确的不做**，不是漏了。

**需求 24（就绪表只用只读白名单命令）——P1、P2 承接，7 张卡都已同批改完。**

这条的实质动作（把 `git status --porcelain` 换成 `git rev-parse --verify HEAD`、
把 `npx`/`node <脚本>` 移出就绪表）**已经在设计阶段做完了**，7 张卡的就绪表
实测全部通过 `readinessProbeArgv` 白名单。所以它不需要 build-code 再承接一次；
每张卡的「就绪探针的语义变更」注即是它的落点记录。

**为什么不给 23/24 单独建 AC**：

- 23 是本任务明确不做的，建 AC 等于承诺一个交付；
- 24 的动作已在设计阶段完成并通过实测，再建 AC 会变成「验收一个已经做完的事」，
  按 `phase-template.md` 属空转。

### 需求 25 的承接（2026-12-05 终审补）

**需求 25**：Phase 数量由拆包结果决定——一个包对应一个 Phase，多个包可共用一个 Phase，
**一个包绝不许拆成多个 Phase**。

**为什么它必须有承接者**：这条需求是本次重切（16 卡 → 7 卡）的起因。
如果它在材料里没有归属，进 build-code 后就会丢，下一次还会犯同样的错。

**承接在 P5（包 7）的任务里**：`skills/spec-maker/SKILL.md` 第 6 步
「独立 Phase — 写具名卡，不写空任务」补一段规则，要求：

- Phase 数量由拆包结果决定，本步没有「切几个」的自由度
- 包内不够切就切任务，不拆 Phase
- 不因为执行辛苦而增加 Phase

**补丁已备好**：`$TASK/quality/evidence/rephase/2026-12-05-spec-maker-step6-fix.patch`，
`git apply --check` 实测可干净应用，**说明它尚未落地**。
`$TASK/quality/evidence/rephase/README.md` 记了这条规则的完整内容与落点理由。

**验收**：`grep -c "Phase 数量由拆包结果决定" skills/spec-maker/SKILL.md` ≥ 1；
且 `skills/spec-plan/SKILL.md` 与 `phase-template.md` 已有的判据**不被复制第二份**，
第 6 步只给一句指针。

**这不是新增交付项**，是把已经发生的事实（本次重切）固化成规则，防止再犯。

本节只写包 7 的增量，覆盖需求 10 至 20（需求 16 并入需求 11、需求 20 降为需求 19 的核对项）。
包 1、包 2、包 4、包 6、包 3 的正文与 Appendix A 原文不改；本节各项在
Appendix A 之外新增 FR 与 AC，编号接在既有编号之后。

### 这一节要拿到什么结果？

同一个词、同一套问句、同一张卡的理由，全仓各只剩一处判据正文，其余是能打开的指针；
四类路线读到的是同一套形状；用户看到的卡是审查与修改都做完之后由主会话贴的那一张；
没派两路审查时，材料检查打出具名缺口并点名期望目录。

达标的三件可观察的事：

- 拿「五类分析」「十一问」「可实现」去搜，命中处要么是正本，要么是能打开的指针。
- 一位没参加讨论的执行者只读上下文包，答得出为什么选这条路、否了哪条、坏了怎么退、与谁并行。
- 把 `quality/reviews/` 临时改名后跑一次材料检查，输出多一行 `review.missing-original`
  并点名该目录，而退出码逐位不变。

不做什么：不新增第五档、不新增运行时 Phase 数量门（用户裁决，并行上限保持 3）、
不改检查器的表头识别、不改任何冻结断言、不改历史任务材料、不改 `CONSTITUTION.md`。

### 需求原话与边界是什么？

- 需求 10 意图正本，`decision-log.md` 第 333–346 行；用户 2026-12-04 裁决
  「五类分析以检查器认的那套为准」，`quality/evidence/package-contexts/package-7.md` 第 76–81 行。

- 需求 11 原话「多个phase可以并行设计的同时，多个phase在条件允许的情况下并行开发，两者互不影响」
  （答复 U-005），同包上下文第 87–90 行；需求 16 并入其后半。

- 需求 12 原话「不要仅仅基于大纲内容来设计上下文」，同包上下文第 105–110 行。
- 需求 13 原话「不要设计抽象的方案，需要仔细设计怎么改？怎么验？影响范围和风险等细节」。
- 需求 14、18 原话，`decision-log.md` 第 398、423 行；需求 19、20 原话，第 463、480 行。
- 需求 15 原话（U-004）与需求 17 原话（U-018），`decision-log.md` 第 413、447 行与第 548 行。
- 边界：本节只动「标准正文与检查措辞」；合并上限、档位划分、退出码、冻结断言都在范围外。

### 已核实的事实与假设是什么？

基线提交 `ebff3624`；下面读数是 2026-12-04 的实读快照，会漂移，按命令重算，不作契约。

- `grep -rn "五类分析" skills/ workflows/ tools/ runtime/ docs/*.md` → 11 行、5 个文件。
- `grep -rn "十一问" skills/ workflows/ tests/ tools/ runtime/` → 21 行。拆开写死：
  `skills/wh-review/SKILL.md:167` 是必须保留的历史说明（解释这条上限为何被替换）；
  `tests/contract/review-materials-contract.test.mjs` 的 5 行是**防线**——
  第 305–313 行断言「生成指令里不许出现旧称『共用十一问』」，写主是 wh-review 编排层 owner，
  删它会放开旧称回流的门，本包不改；其余 15 行分布在 11 个文件，是本包要改的部分。

- `grep -rl "这一包最后让谁看到什么变化" skills/ workflows/ docs/` → 只有内核一处；
  说明十一格**逐格判据正文**已经只有一处，真正的副本是名单与一句格定义。

- `grep -rl "三到五句大白话" skills/ workflows/ docs/` → 三处，其中
  `workflows/make-decision/SKILL.md:401` 是唯一真正的判据副本。

- `grep -c "十一格" workflows/make-decision/flows/normal/SKILL.md` → 1（禁止句）；
  `grep -c "冷读"` 与 `grep -c "可实现"` 各自 → 0。

- `grep -c "主会话原样贴" skills/unit-kernel/SKILL.md` → 4；`grep -c "收口后"` → 0。
- `grep -c "你必须派"`：decision-maker 0、spec-maker 0、phase-maker／task-maker／run-phase 各 1。
- `grep -c "quality/reviews"`：`tools/cli/run-checks.mjs` 0、
  `runtime/stage/stage-content-contracts.mjs` 0。

- `grep -n "目录仅作导航" tools/cli/check-stage-steps.mjs` → 一处，逐字为
  「目录仅作导航；不满足完成声明（需具名文件或唯一动态 ref）」。

假设：把方案卡接进内核 R9 那套「随回传交出、主会话贴」是扩口径，不是新机制。
推翻条件：若实现时发现 R10 与 R9 在同一段里互相否定，则改为在 R10 只留一句指针、正文归 R9。

### 五类分析以哪一套为正本？

以检查器认的那套为正本，五个字面逐字写死为
`目标与成功意图`、`范围与旅程`、`数据与状态`、`成功失败验收`、`约束非目标与风险`。
依据：`tools/cli/check-stage-steps.mjs:2643` 按表头 `目标与成功意图` 识别十列，
换名字机器就认不出。

`skills/talk-with-zhipeng/SKILL.md` 第 230–253 行那节改成「五类范围判定视角」，
首句写明它不作台账列名；它的返回定义（`decision_updates` 十行）逐字保留。
不做「两套并成一套」的合并：那节的五类是提问视角，与台账列名不是同一件事，
合并会同时丢两边的判据。

### 十一格与「8 项证据」怎么只剩一处？

十一格：逐格判据正文只在内核
`skills/unit-kernel/SKILL.md` 第 170–182 行；另三处（卡模板表、v2 日志模板表、
第 9 步格名名单）只留格名与 R6 指针。
删的顺序上不做「四处全删」：`tests/contract/convergence-card-contract.test.mjs`
与 `module-convergence-card.test.mjs` 逐字锁着十一格名单与 `| 格 | 写什么 |` 表头，
删名单就是改验收。本包因此补一句判法——**逐格判据正文出现即算抄，只写格名与指针不算**——
下一棒不必再自己判「四处都是副本」。
这里的「判据正文」特指内核第 170–182 行那份完整逐格定义；第 9 步里
「验收格写通过失败反例」这类**逐格动作句**不算判据正文，也不进 AC-ONE-002 的搜索面。

8 项证据：正本事实是**八字段**，即十列台账里除「包」与「状态」之外的八格。
两个措辞分开写死：八列叫「八字段」；`8项证据指针` 是既有证据清单措辞，为不破
`tests/contract/make-decision-flow.test.mjs:280` 的 `toContain` 断言而保留，
读者答的是「八字段」，不是含混的「八项」。
逐字为 `目标｜边界｜方案与取舍｜验收｜风险｜依赖｜消费者｜未决/无`
（`tools/cli/check-stage-steps.mjs:2625`）。做法是在第 9 步
`observable_result` 句末保留既有字面 `8项证据指针` 并就地写出八项，
既有断言 `expect(body).toContain('8项证据指针')` 因此仍成立。

### 共用问句合计数与两套问句归属

合计数只有一个：十二问，正本在 `skills/wh-review/SKILL.md`。
其余文件只写称谓与指针；`skills/wh-review/SKILL.md:167` 那段历史说明逐字保留，
它解释的是「原先那条上限规则被整条替换掉」，删了等于删证据。

冷读六问与对抗九问各回自己的模板：冷读只指
`skills/decision-maker/templates/cold-read.md` 的六问，对抗只指
`skills/decision-maker/templates/adversarial.md` 的九问；
「冷读的六个短名」这一串不再当作两套问句的替代。

### 普通档要不要十一格与冷读？

要。依据：内核第 186–193 行三档表把普通档写成「完整十一格＋一次方案审」，
而 `flows/normal/SKILL.md:57` 写着「不再先由 decision-maker 出十一格卡」，两处相反。
本包选「按内核走」，改普通路线那一句，并在同段补一句冷读按内核三档表。
不选另一条的理由：另一条要改内核三档表，且要回答「普通档靠什么保证质量」——
那是需求 5 的范围，不是本包能拍的；改三档表还会撞包 3 已按档位写的判据。

### 上下文包要补哪六类？

在既有字段之后补六类，各一句：内外部调研结论摘要、可选方案清单与被否理由、
影响范围、风险与回退、与哪些包并行、当前在途包数。
第一行「只给任务库路径，不给整段会话」改成「允许摘录会话里已落盘的决定与原话，指针优先」——
允许摘录、仍不贴整段会话，两个要求同时成立。

### 方案写到可实现与卡谁来贴

可实现四问只在一处：`skills/wh-review/contracts/unit-card.md` 的单元面；
`workflows/make-decision/SKILL.md:341` 改成一句带锚点的指针。
四问内容逐字不改，只换位置与主语。

人话方案卡照内核管七节卡那套走：执行单元随回传交出，主会话在收到收口通知后原样贴到聊天；
单元不得自己在聊天里贴卡。`skills/spec-maker/SKILL.md` 第 10 步标题改「贴卡要点（收口后）」，
动作改成准备卡不发布，并写明本步产出在第 11、12 步完成后才成立——步号不动，
因为 P1 与包 3 都按步号引用它。

「收口后才交」不可机器判，所以只落两条可检查条件：卡上必须已有同源与异源两路审查原件的
ref，且单元不得自己贴。剩下的一句写成人判的禁止加义务，不写成机器判据。

### 派发任务书不得含反向指令（需求 22）

事故：主会话给包 4 的任务书末尾写了「不要自己派审查（下一棒由主会话派）」，
与需求 18 直接相反。技能正文缺审查节与检查器零覆盖两面已有人接，
第三面「任务书模板可能自带反向指令」无人接，落在本包。

落点：`skills/decision-maker/templates/package-context.md`（已在 P5 写集里，不新增文件）。
做法：在「边界与非目标」旁加一节「派发用语约束」——边界只写「这件事不做什么」，
不得写「不要自己派审查」「等主会话派」这类剥夺自派义务的话，
并指向内核的审查义务作为依据。

这是文档约束加读者测试：**不新增运行时门、不新增检查器、不改退出码**（F5）；
`package-context.md` 是模板不是数据。既有 phase gate 可以核模板里有没有该节名、
有没有带标记的反例与「任何一节」口径，但「任务书里是否真有反向指令」只能由读者判。
验收法见 AC-DISPATCH-001：模板在场加一份受控假任务书，读者能指出反向指令违规。

### 单元审查三段式与没派审查的落点

三段式：判据正文只在内核「单元四个必做动作」节写一份；五支单元技能各留同措辞指针
加本单元自己的差量（交哪两件、走哪个面、谁判）。
硬指标（`provider_results` 三键、`provider_attempts ≥ 2`、两个来源家族）只在
`skills/phase-maker/SKILL.md` 详述一处，其余四支写指针——五支各抄一遍就是第二套口径。

没派审查的落点分两层，都不新增门：

1. **具名缺口（机器读，不改退出码）**：`tools/cli/run-checks.mjs` 材料侧复用既有
   「缺件结论」通道（`gaps.push({kind, phase})` 加一行打印），新增
   kind `review.missing-original`：材料与任务根都在、而 `quality/reviews/` 下没有
   一份可读审查原件时，打印一行点名阶段与期望目录。它只记录，不进 `errors`、不改退出码。
2. **声明面（让缺口有对象）**：`flows/normal/steps.json` 的逐包收敛步
   `completion_evidence` 末尾追加一条 `{"kind":"review","uri_or_path":"quality/reviews/"}`，
   不改既有条目与键集。

不做三件事，理由写死在这里：

- 不改退出码——材料侧既有裁定是「缺件结论只记录、不改退出码」，新增门撞宪法 F5。
- 不新增检查器——`tools/cli/check-stage-steps.mjs` 已把目录声明判成「仅作导航」，
  再写一个数目录的检查器是重复控制面。

- 不改冻结的 `completion_evidence` 数组——`tests/contract/make-decision-flow.test.mjs`
  逐字冻结根步骤表，改它要另开变更批准。

「派了但 reviewer 不可用」与「没派」的机器区分不了：机器只判有没有可读原件。
区分写在单元回传里（不可用记 `unavailable` 加原因与恢复条件），这条记在本节未决。

### 验收判据（包 7 增量，接 Appendix A）

本节是包 7 的验收续节，与 Appendix A 同一权威；Appendix A 原文与编号未改。

- [ ] **AC-ONE-001**：只读一处就能说出台账列名与八项证据。
  关联 FR-ONE-001、FR-ONE-003；判定方式：只能人读；判定时点：P5/T017 交回后。
  验证：一位没读过本包的读者只拿 `workflows/make-decision/SKILL.md` 与
  `skills/talk-with-zhipeng/SKILL.md`，逐类作答。
  通过：五类列名与检查器那套五个字面逐字相同；能指出 talk 那节不作台账列名；八项逐个说得出。
  失败：有一类答成「见 talk」，或八项只答出「见检查器」。
  反例一：把列名改成第三套新名字——读者答不出与检查器一致的五个字面，判不通过。
  反例二：八字段写成「见检查器第 2625 行」而不列名——读者数不出八项，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-ONE-001/doc-1`。

- [ ] **AC-ONE-002**：逐格判据正文只剩内核一处，名单都指得回内核。
  关联 FR-ONE-002；判定方式：机器可判加只能人读；判定时点：P5/T018 交回后。
  **2026-12-05 二次修：判据改成改前为假的量。**
  实测三句唯一判据句（`这一包最后让谁看到什么变化`、`至少一个被否替代及理由`、
  `四项各一句结论`）改前**各只在 `skills/unit-kernel/SKILL.md` 命中 1 处**，
  三处名单的 `R6` 指针改前也都在。**所以「只剩一处」这个条件改前已经是真，照它判永远绿。**
  **本条的 RED 是这半句**：`grep -c "只写格名与指针不算" skills/unit-kernel/SKILL.md`
  实测 **0**。它今天不存在，所以本条改前必红；T018 补上这半句后转绿。
  **通过条件因此必须是两条同时成立**：①「只写格名与指针不算」这半句在内核出现 ≥1 次；
  ②三句判据句仍各只命中内核一处、三处名单仍带 R6 指针（防为了补半句把别处改坏）。
  验证：对三句唯一判据句逐句全仓搜；再对三处名单逐处核三行内有没有 R6 指针。
  通过：`这一包最后让谁看到什么变化`、`至少一个被否替代及理由`、`四项各一句结论`
  各只命中内核一处；三处名单三行内都能读到 `R6`；**内核第 167 行既有算抄句后多出
  「只写格名与指针不算」这半句**（改前不存在，这是本条的 RED），且全仓没有第二份逐格判据正文。
  失败：任一判据句在内核之外命中，或名单处读不到 R6。
  反例一：为让 grep 归零把卡模板的十一格表整张删掉——冻结断言变红，判不通过。
  反例二：把补的半句写成「按需判断」——下一棒仍会误删，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-ONE-002/doc-1`。

- [ ] **AC-ONE-003**：共用问句合计数只剩一处旧称谓，八字段定义可读。
  关联 FR-ONE-002、FR-ONE-003；判定方式：机器可判；判定时点：P5/T018 交回后。
  验证：在 `skills/`、`workflows/`、`docs/` 三处搜「十一问」，再搜八字段列名。
  通过：「十一问」只剩**三处**且各有归属——`skills/wh-review/SKILL.md:167` 一处历史说明（必须留），
  `workflows/make-decision/SKILL.md:309` 与 `:434` 两处，**这两处写进 P5 的 T018 写集**（2026-12-05 修：
  原判据写「只剩一处」而实测这两处不在任何任务写集里，判据不可达）；
  （`tests/` 里 5 行是防线，
  不许删，也不进本条的搜索面）；八字段在
  `steps.json` 第 9 步与内核各命中一次。
  失败：命中数不是 1，或历史说明被删。
  反例一：把第 167 行也改成「十二问」——命中数变 0，历史说明丢失，判不通过。
  反例二：把八字段只写进内核不写进 `steps.json`——检查器读不到，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-ONE-003/doc-1`。

- [ ] **AC-CONC-001**：普通档读得到卡与冷读，两处不再相反。
  关联 FR-CONC-001；判定方式：只能人读；判定时点：P5/T019 交回后。
  验证：一位没读过本包的读者只拿 `flows/normal/SKILL.md` 与内核三档表作答。
  通过：答出「要出完整十一格卡、要一次冷读」，且指不出「不再出卡」的句子。
  失败：答出「普通档不出卡」或「冷读可选」。
  反例一：正文写了冷读但没写几次——读者答不出，判不通过。
  反例二：只删冲突句、不补冷读——同上，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-CONC-001/doc-1`。

- [ ] **AC-CONC-002**：在途上限与提问排队各只有一处正本，入口只留指针。
  关联 FR-CONC-001；判定方式：机器可判；判定时点：P5/T019 交回后。
  验证：数「最多三包」与「问答串行」两类句子的处数，再核三处入口的指针。
  通过：数字型上限只在核心命中一处；三处入口各有能打开的 R2／R3 指针，读不到第二个数字。
  失败：入口出现第二个数字，或指针打不开。
  反例一：把「一次一批」抄进入口——第二套口径，判不通过。
  反例二：把并行上限改成 5——与用户裁决冲突，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-CONC-002/doc-1`。

- [ ] **AC-CONC-003**：逐包确认与补位写成一条可执行规则，不再是「一次性确认全部」。
  关联 FR-CONC-001（需求 16 合并进需求 11 后，此条是它唯一的验收对象）；判定方式：机器可判；判定时点：P4 交回后。
  验证：读 `skills/decision-maker/SKILL.md` 原「不逐包向用户确认」那一段与 P5 卡指定改的三处，
  再用一位没参与写作的读者只读改后正文，回答「确认一包之后我能不能立刻开工、什么时候补新包」。
  通过：原文里查不到「不逐包向用户确认」这类禁止句；改后正文写清两件——
  ①确认一包即开工该包，不等其它包确认；②在途腾出一个位置就补进一个新包，不用等整批。
  读者两问答得出原句，指得到行位。
  失败：还有「一次性确认全部方案」的句子，或读者答不出「什么时候补新包」。
  反例一：只把「不逐包确认」删掉、不写补位规则——读者答不出第二问，判不通过。
  反例二：写成「逐包确认」但不给在途数口径——与 `AC-CONC-002` 冲突，判不通过。
  反例三：把补位规则抄进三处入口——第二套口径，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-CONC-003/doc-1`。

- [ ] **AC-CTX-001**：只读上下文包答得出四件取舍。
  关联 FR-CTX-001；判定方式：只能人读；判定时点：P5/T019 交回后。
  验证：按改后模板补一份受控上下文包，交一位没参与写作的执行者只读它作答。
  通过：答出为什么选这条、否了哪条、坏了怎么退、与哪些包并行；每答指得到包里一处。
  失败：有一答成「要问主会话」。
  反例一：受控包是凭空编的——不算真实输入，判不通过。
  反例二：六类字段写成「见调研」——答不出，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-CTX-001/doc-1`。

- [ ] **AC-DISPATCH-001**：任务书里的反向指令被模板约束挡住。
  关联 FR-DISPATCH-001、FR-SELFDISPATCH-001；判定方式：机器可判加只能人读；
  判定时点：P5/T019 交回后、P5 开工前。
  验证：先核 `skills/decision-maker/templates/package-context.md` 的「边界与非目标」旁
  有没有「派发用语约束」（整份任务书口径、反例带标记）；再给一位没读过本包的读者
  三份受控任务书（甲在边界、乙在末尾各写反向指令，丙干净），让他逐份判并填逐节表。
  通过：模板里有该节、反例带「反例（照抄即违规）」标记、写明「任何一节」；
  读者对甲与乙都判违规、对丙判合规，并说出「自派审查是执行者义务、派发者不得取消」。
  失败：模板没有该节；或读者认为那句没问题。
  反例一：模板只写「不得写无关内容」——约束不到反向指令，读者判不出，判不通过。
  反例三：只给一份末尾违规的任务书——读者可用「末尾不在边界规则内」绕开，判不通过。
  反例二：把约束写进正文散文、不进派发包模板——派发时看不到，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-DISPATCH-001/doc-1`
  （含受控任务书副本与读者原答）。

- [ ] **AC-DETAIL-001**：可实现四问只在一处，四类都指得到。
  关联 FR-DETAIL-001；判定方式：机器可判；判定时点：P5/T020 交回后。
  验证：搜「改哪里」「怎么验」「影响谁」「怎么退」四串，再核第 341 行与普通路线的指针。
  通过：四串只在 `skills/wh-review/contracts/unit-card.md` 成段出现；`make-decision` 第 341 行
  保留「选哪条路、放弃哪条、接受什么代价」原三件并给出 `unit-card.md` 指针；
  四类路线（复杂、普通、小改动、规划）各有一行同一指针，逐处打开可读。
  失败：四句在合同外命中，或指针打不开。
  反例一：两处都留四问全文——第二套判据，判不通过。
  反例二：把四问压成一句「写详细」——「答不满也不算完成」这条失效，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-DETAIL-001/doc-1`。

- [ ] **AC-HUMANCARD-001**：只读聊天卡能复述四件。
  关联 FR-HUMANCARD-001；判定方式：只能人读；判定时点：P5/T021 交回后。
  验证：按改后判据写一张受控人话卡，交一位没参与写作的读者只读它作答。
  通过：答出改什么、为什么、代价是什么、哪些不做；卡上无未解释黑话与内部编号。
  失败：有一问答不出，或卡上出现未解释内部编号。
  反例一：卡上写「按 AC-PUBLISH-001 办」——内部编号，判不通过。
  反例二：卡写成文件清单——读者复述不出代价，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-HUMANCARD-001/doc-1`。

- [ ] **AC-PUBLISH-001**：卡在收口后随回传交出，由主会话贴。
  关联 FR-PUBLISH-001；判定方式：机器可判加只能人读；判定时点：P5/T021 交回后。
  验证：读五支与内核的新口径，再核 `spec-maker` 第 10 步的产出条件。
  通过：三问答出「单元随回传交出、主会话贴、收口后」；第 10 步产物是「卡草稿」、已删「贴完就继续」、
  且明写发布由主会话在第 12 步落正本之后做；另打开一张真实卡，`同源审查原件：` 与
  `异源审查原件：` 两行都在且各指到可打开的文件。
  失败：答出「单元自己贴」，或第 10 步仍写「在聊天里贴」。
  反例一：只写「由主会话贴」而不写单元不得自己贴——两处口径仍并存，判不通过。
  反例三：卡上两行只写「见 wh-review」而不给具名文件——两行等于没有，判不通过。
  反例二：把「收口后」写成机器判据——判不出来又退回自述，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-PUBLISH-001/doc-1`。

- [ ] **AC-TRIPART-001**：五支三段式同构，硬指标只在一处。
  关联 FR-TRIPART-001、FR-SELFDISPATCH-001；判定方式：机器可判；判定时点：P5/T022 交回后。
  验证：逐支核四个标记、三条异源判据与一处硬指标；再核 wh-review 的入口行。
  通过：五支四标记各命中；每支异源处三条判据齐；硬指标全文只在一支出现；
  wh-review 有 `unit=spec-maker` 与借用边界一行；
  **⑥ 需求 25 的出口（2026-12-05 终审后补）**：
  `grep -c "Phase 数量由拆包结果决定" skills/spec-maker/SKILL.md` ≥ 1，
  且第 6 步只给一句指针指向 `skills/spec-plan/SKILL.md` 的切分判据、**不复制第二份**。
  失败：任一标记缺，或硬指标出现两份。
  反例一：五支各抄一遍 `provider_attempts ≥ 2` 的完整硬指标——第二套口径，判不通过。
  反例二：段二只写一句「走 wh-review」——三条判据缺两条，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-TRIPART-001/doc-1`。

- [ ] **AC-SELFDISPATCH-001**：只读一支就说得出必须派、没派算未完成。
  关联 FR-SELFDISPATCH-001；判定方式：只能人读；判定时点：P5/T022 交回后。
  验证：一位没读过本包的读者抽一支（由判者定）只读角色节与审查处，答三问。
  通过：答出必须派同源与异源两路、不许自己签审查、没派即本单元未完成。
  失败：答出「等主会话派审查」，或答出「派几个」。
  反例一：他答「主会话会派」——义务被读成别人的事，判不通过。
  反例二：他答「同时最多三个包」——A 类没留在入口，判不通过。
  证据：`quality/evidence/build-code/P5/acceptance/AC-SELFDISPATCH-001/doc-1`。

- [ ] **AC-REVIEWPT-001**：临时改名后缺口出现，**同形态下**退出码逐位不变。
  关联 FR-REVIEWPT-001、FR-SELFDISPATCH-001；判定方式：机器可判；
  判定时点：P5/T023 交回后、本任务收口前。
  验证：在真实任务根上做**两组各三次**的可逆探针，**两组命令形态不同，不许跨组比**。
  - **甲组（不带 stage）**：跑 `node tools/cli/run-checks.mjs --material-root=<任务根>`
    记退出码；把 `quality/reviews/` 临时改名为 `quality/reviews.hidden`；再跑同一条；
    改名回原处后再跑。
  - **乙组（带 stage）**：同样三次，但命令换成
    `node tools/cli/run-checks.mjs --material-root=<任务根> --stage=build-code`。
  通过：
  ①**甲组三次退出码逐位相同**（实测基线今天都是 **0**），且第二次出现
  `review.missing-original` 并点名类别与 `quality/reviews/`，第三次该行消失；
  ②**乙组三次退出码逐位相同**（实测基线今天都是 **1**），第二次同样出现该缺口行；
  ③**甲组与乙组的退出码不要求相同**——工具自己的 usage 写明
  「显式 `--stage=build-code` 才把就绪缺口当失败」，两组**在设计上就该不同**。
  ④同源与异源分开核：只有别单元旧原件、或只有同源一件时，缺的那一类必须各自报出来；
  ⑤文件数与 sha256 清单逐项相等（改名前后对 `quality/reviews/` 逐件算）。
  失败：**同一组内**任一步退出码与同组第一次不同，或改名时少了字节。
  反例一：把缺口写进 `errors` 让退出码从 0 变 1——同组内变了，判不通过。
  反例二：缺口行不点名期望目录——读者不知道该补哪一处，判不通过。
  反例三：目录里只要有一份别单元的旧原件就不报缺口——漏派被旧件盖住，判不通过。
  反例四：拿乙组的 1 去比甲组的 0 说不一致——**跨形态比，本身就判错**，不通过。

### 功能需求（包 7）

- **FR-ONE-001**：五类分析只有一个名字一套列名，以检查器识别的表头为正本；
  其余位置只留指针。对应需求 10，AC-ONE-001。

- **FR-ONE-002**：逐格判据正文只在内核一处，三处名单各带 R6 指针；
  「什么算抄」有唯一判法。对应需求 10，AC-ONE-002、AC-ONE-003。

- **FR-ONE-003**：共用问句合计数只有一处正本（十二问），八字段证据有可打开的定义。
  对应需求 10，AC-ONE-001、AC-ONE-003。

- **FR-CONC-001**：四类路线的收敛形状与内核三档表一致；在途上限与提问排队各一处正本、
  其余是指针。对应需求 10、11，AC-CONC-001、AC-CONC-002。

- **FR-CTX-001**：上下文包允许摘录已落盘决定，并列出六类背景字段。对应需求 12，AC-CTX-001。
- **FR-DETAIL-001**：可实现四问只在一处，四类路线都指得到。对应需求 13，AC-DETAIL-001。
- **FR-HUMANCARD-001**：每个包产出一张人话方案卡，卡上四件齐、无未解释黑话。
  对应需求 15，AC-HUMANCARD-001。

- **FR-PUBLISH-001**：方案卡由执行单元随回传交出、主会话在收口后贴；单元不得自己贴。
  对应需求 17，AC-PUBLISH-001。

- **FR-SELFDISPATCH-001**：五支单元技能各写「你必须派」与「没派即本单元未完成」。
  对应需求 18，AC-SELFDISPATCH-001、AC-TRIPART-001、AC-REVIEWPT-001。

- **FR-TRIPART-001**：三段式结构同构，判据正文只在内核一处，硬指标只详述一处。
  对应需求 19、20，AC-TRIPART-001。

- **FR-REVIEWPT-001**：没派两路审查时材料检查打出具名缺口并点名期望目录，不改退出码。
  对应需求 14，AC-REVIEWPT-001。

- **FR-DISPATCH-001**：派发任务书模板在「边界与非目标」旁写明「派发用语约束」——
  **整份任务书任何一节**不得出现「不要自己派审查」「等主会话派」这类反向指令，
  示例必须标「反例（照抄即违规）」。对应需求 22，AC-DISPATCH-001。

### 编号对照（包 7）

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 10 | R-010 | 四类收敛标准统一、单一权威 |
| 需求 11 | R-011 | 每包一实例、包级可并行、提问串行（需求 16 并入） |
| 需求 12 | R-012 | 上下文包给齐背景 |
| 需求 13 | R-013 | 方案写到可实现 |
| 需求 14 | R-014 | 审查有可检查落点 |
| 需求 15 | R-015 | 每包产人话方案卡 |
| 需求 17 | R-017 | 收口后主会话贴卡 |
| 需求 18 | R-018 | 单元必须自派二级审查 |
| 需求 19 | R-019 | 单元审查三段式（需求 20 降为核对项） |
| 功能需求一 | FR-ONE-001 | 五类列名一处正本 |
| 功能需求二 | FR-ONE-002 | 逐格正文一处、名单有指针、算抄有判法 |
| 功能需求三 | FR-ONE-003 | 问句合计数与八字段证据 |
| 功能需求四 | FR-CONC-001 | 四类形状一致、在途与提问各一处 |
| 功能需求五 | FR-CTX-001 | 上下文包六类背景 |
| 功能需求六 | FR-DETAIL-001 | 可实现四问一处 |
| 功能需求七 | FR-HUMANCARD-001 | 人话方案卡四件齐 |
| 功能需求八 | FR-PUBLISH-001 | 随回传交出、主会话贴 |
| 功能需求九 | FR-SELFDISPATCH-001 | 必须派与没派即未完成 |
| 功能需求十 | FR-TRIPART-001 | 三段式同构、硬指标一处 |
| 功能需求十一 | FR-REVIEWPT-001 | 没派有具名缺口 |
| 验收一 | AC-ONE-001 | 只读一处说出列名与八项 |
| 验收二 | AC-ONE-002 | 逐格正文一处、名单有指针 |
| 验收三 | AC-ONE-003 | 只剩一处旧称谓、八字段可读 |
| 验收四 | AC-CONC-001 | 普通档读得到卡与冷读 |
| 验收五 | AC-CONC-002 | 在途与提问各一处正本 |
| 验收六 | AC-CTX-001 | 只读上下文包答四件 |
| 验收七 | AC-DETAIL-001 | 四问只在一处 |
| 验收八 | AC-HUMANCARD-001 | 只读聊天卡复述四件 |
| 验收九 | AC-PUBLISH-001 | 收口后随回传交出、主会话贴 |
| 验收十 | AC-TRIPART-001 | 五支同构、硬指标一处 |
| 验收十一 | AC-SELFDISPATCH-001 | 只读一支说得出必须派 |
| 验收十二 | AC-REVIEWPT-001 | 具名缺口出现、退出码不变 |
| 需求 22 | R-022 | 派发任务书不得含反向指令 |
| 功能需求十二 | FR-DISPATCH-001 | 任务书模板禁止反向指令 |
| 验收十三 | AC-DISPATCH-001 | 反向指令被约束挡住 |

### 还有什么没定？

- **未决一**：`skills/decision-log/templates/decision-log-template-v2.md` 第 233–248 行的
  十一格表按内核既有裁决归另一任务的 P5 删。本包只补 R6 指针，不删表。
  owner＝另一任务的 P5 方向作者；关闭条件＝那条裁决被兑现或被撤回。

- **未决二**：「派了但 reviewer 不可用」与「没派」机器分不开：机器只判有没有可读原件，
  两者都表现为缺件。owner＝本任务收口者；影响：缺口行同形，区分写在单元回传里；
  关闭条件＝定一个能读 `provider_results` 状态的落点（本包不做，因为那要新增读逻辑）。

- **未决三**：并行上限保持 3 是用户裁决，本包只写指针。若日后要改 5，
  须先改内核 R2 再改三处指针。owner＝用户。

- **未决五**：需求 22 只约束「派发包模板」这一处；**已写出的历史任务书与包上下文不追溯**
  （例如 `quality/evidence/package-contexts/package-4.md` 末尾那节「审查由下一棒派」按只读保留）。
  其它入口的派发段落本轮不逐个加约束。owner＝主会话；关闭条件＝下一次真实派发时核一遍
  书面任务书里没有反向指令，或出现第二处自带反向指令的模板。

- **未决四**：`flows/small/steps.json` 本轮不加 `review` 声明。理由：小改动第 4 步
  今天用 `quality_evidence` 指收敛清单，加 review 会与包 3 的 P6 判据交叉；
  本包只在普通路线落地，小改动要不要补归收口时定。owner＝本任务收口者。

**包 7 增量结束**（本节末尾追加于 2026-12-04；包 1、包 2、包 3、包 4、包 6 的正文
与 Appendix A 原文未改）。

## 包 5 增量：没参与讨论的人照着能走完

本节只写包 5 的增量，覆盖需求 6，不改包 1、包 2、包 3、包 4、包 6、包 7
已写的判据。包 5 的验收判据写在本节末尾，形式与 Appendix A 相同
（四行标签、反例、证据）。

### 这一节要拿到什么结果？

一个没参与本次讨论的人，只读改造后的小改动正文与步骤表，
就能从第一步走到最后一步，并知道哪一步会卡、卡住时找谁。
它因此够得到需求 6 的判解决标志，而不是「文档里写了完整流程」。

### 需求 6 的原话与边界是什么？

- **用户原话**：「需要你帮我调研一下这种迷你/简单任务改造应该如何进行？
  有哪些注意事项？如何保证开发质量和普通任务一样高？完整流程应该是怎样？
  phase设计的并行怎样进行？phase开发的并行怎样进行？」，
  原件 `quality/evidence/decision-log-refs/talk/2026-12-04-001-raw-requirement.md:11`。

- **意图**：交付物是方法正文与步骤表，不是口头结论。
- **判解决的标志**：陌生人只读两份文件走到自己角色的边界、记缺口与 owner，（****依据存疑，待原 owner 裁定**：用户原话里「陌生人」「走通」「全程」**一次都没出现**（`grep -c` = 0）；用户只问了「完整流程应该是怎样」「有哪些注意事项」「并行怎样进行」。**「陌生人能照着走通」是我们自己的意图转写，不是用户的话。** 原「走完全程」是转写下游的进一步加强，同样无用户依据。现在改成「走到自己角色边界」。
  **「边界在第 1 步」的依据已换（原引 `flows/small/SKILL.md:34` 属循环论证，已弃用）**：
  那句是 P7 在 `9fd40751` 回填时加的（`git show 06bc7ef5:… | grep -c` = 0），
  用被审方回填的话定义它的及格线不成立。改用**三条都不是被审方写的**原始事实：
  ①**用户原话**（`raw-requirements/2026-12-04-001`）：「小改动不用判断，只通过开始的任务类型选择来选择不同的类型」；
  ②**需求 8**（`decision-log.md`）：「四档全改手动选择；用户选什么就跑什么」；
  ③**机器表**（`flows/small/steps.json` step1，`06bc7ef5` 起、P7 开工前就有）：
  「入口把四档列全、问一次，用户实际选择小改动；未答保持未选」。
  **三者共同推出**：四档既然全靠手选，第 1 步的产物必然是一次「用户选哪个」的问答，
  只拿两份文件的人产不出。**边界来源是需求 8，不是 `SKILL.md:34` 那句转述。**
  详证：`quality/evidence/build-code/P7/acceptance/AC-GUIDE-004/2026-12-06-BOUNDARY-EVIDENCE.md`）
  卡点为零或每个卡点有具名 owner。

- **边界**：不重写包 1、包 2、包 6、包 7 已改好的句子；不写第二份说明文档；
  不自己回放自己；并行上限保持 3；
  不改 `skills/`、`runtime/`、`tools/`、`tests/`。

### 已核实的事实与假设是什么？

- **三样都缺**：基线 `ebff3624` 的当前字节，`flows/small/SKILL.md` 151 行、9 步；
  `并行`、`同时`、`重叠`、`注意事项` 四词各 0 命中；
  每步只有「产物」「进入下一步条件」两行。
  重算命令见 P7 卡的「怎么验证？」读数行。

- **九步还是七步未定**：包 1 的 P1 已设计把九步收成七步，但本工作树还没执行。
  所以补几行只能按执行时实读的步数写，不能照设计文档的 7 写。

- **分母归包 1**：`step-consumer-design.md` 的 76 步分母与
  `tests/contract/check-stage-steps.test.mjs` 的三处断言在 P1 的写集里；
  包 5 只核不改，不一致时停手交 P1 的写主。

- **假设（待验）**：找不到愿意当陌生人的读者。决策日志 OI-2 仍是 open；
  本包不假设一定找得到，找不到就记 `unavailable` 与 owner，不自行降格。

### 做成什么样：四条功能需求

- **FR-GUIDE-001**：小改动正文有并行做法一节，三条各一句动作加一个指针：
  设计并行去哪读上限与写主串行（内核 R2 一行）、开发并行靠什么挡
  （stage 入口的成对拒绝）、第 N 张卡确认后立即开工并同时设计第 N+1 张卡。
  上限数字不在正文复写，保持 3；对应需求 6，AC-GUIDE-001。

- **FR-GUIDE-002**：小改动正文有注意事项一节，按五个真实情形写
  「什么情况、怎么办、找谁」：缺件、写集相交、要提问、审查未回件、
  材料提交后重核身份。对应需求 6，AC-GUIDE-002。

- **FR-GUIDE-003**：小改动每一步写清四样（产物、进下一步条件、
  缺件停在哪、谁补），`steps.json` 每步同源，步数按实读。
  对应需求 6，AC-GUIDE-003。

- **FR-GUIDE-004**：一次陌生人回放：读者没读过这些文件、没参与前四包，
  只拿两份文件走到自己角色的边界、记缺口与 owner；正文卡点回填后换新读者重走为零，（****依据存疑，待原 owner 裁定**：用户原话里「陌生人」「走通」「全程」**一次都没出现**（`grep -c` = 0）；用户只问了「完整流程应该是怎样」「有哪些注意事项」「并行怎样进行」。**「陌生人能照着走通」是我们自己的意图转写，不是用户的话。** 原「走完全程」是转写下游的进一步加强，同样无用户依据。现在改成「走到自己角色边界」，其中「边界在第 1 步」这一条**引自 `flows/small/SKILL.md:34`，而那句是 P7 自己在 `9fd40751` 回填时加的**（`git show 06bc7ef5:… | grep -c` = 0）——**用被审方回填的话定义审它的及格线，是循环论证。界必须由原 owner 给一句可引的裁定，不由实施方自划。**）
  指针卡点各具名 owner。对应需求 6，AC-GUIDE-004。

### 方案：选哪条，为什么否掉另外几条

- **方案甲：只写一份改造说明文档，不动正文。** 否：两份材料说同一件事，
  下一个人不知道信哪份；说明文档没有消费者，正文才是唯一入口。

- **方案乙：只改正文，不写注意事项与并行做法。** 否：
  `skills/run-phase/SKILL.md` 第 13–16 行的教训就是
  「步骤列出来但没说产物形状，陌生人回放卡住 6 步」。

- **方案丙（选定）：正文补三样加陌生人回放验证。**
  代价是回放要真找人，不能自评；换来的是判解决标志有人验。

### 写面边界与写序是什么？

新增两个 Phase：P7 补三样，P7 做回放并在回填后重走。
产品写集只有 `workflows/make-decision/flows/small/SKILL.md` 与同目录
`steps.json`；证据在任务根，不占产品写集。

写序是与包 1、包 3 的真实依赖：P1 先写（九步改七步，含交接步），
P6 后写（九处免审句与证据指针），P6 改机器设定、不改这两份文件，
P7 是这两份文件的后写者，P7 是 P7 的后写者。
P7 开工前重读 P1、P6、P6 交回的当前字节；P7 回填前重读 P7 交回的字节。
本包不改 `skills/`，所以与包 6、包 7 只读关系：按依赖边取它们交回后的口径。

### 怎么验证：命令、证明上限与既有红

- 机器：`node tools/cli/run-checks.mjs --material-root <材料绝对路径>`
  读 `errors=0`；P7 的结构门禁读三样在场与两处步数相等；
  P7 的门禁读回放记录四件在场（在任务根执行）。

- 人读：三条读者回放（并行、注意事项、步骤四样）与一次全程回放；
  判者按各卡验收节复读。

- 证明上限：结构门禁只证在场与同源，不证读者能用；
  效果只由回放原答与判者复读证。

- 既有红：`tests/contract/make-decision-flows.test.mjs:222` 等见
  `quality/evidence/baseline-2026-12-04.md` 第二节；
  本包不依赖它们，也不顺手改。

### 代价、风险与未决是什么？

- **代价**：三样各要一次读者回放，全程回放要两位陌生读者；
  正文变长，读者要多读两节。

- **风险一：回放走过场。** 处置：brief 只给两份文件并留原文；
  三问与四格原答逐字；判者抽查两句与正文逐字；二次回放换新读者。

- **风险二：补三样时顺手重排步骤或改写免审句。** 处置：只增不删；
  改既有行前逐字比对上游当前字节。

- **风险三：与包 1、包 3 撞写集。** 处置：包 1、包 3 先落盘，
  包 5 后写并重读。

- **未决一**：执行时步数是 7 还是 9。owner＝P1 的写主；
  关闭条件＝P1 交回后按实读写。

- **未决二**：能否找到真实读者。owner＝主会话；
  关闭条件＝执行时派得出新上下文读者，派不出就记 `unavailable` 与恢复条件。

- **未决三**：76 步分母与三处断言归 P1。owner＝P1 的写主；
  关闭条件＝P7 开工前核两处一致。

- **回滚**：撤回正文新增的两节与每步两行、表内同两句，
  即回到 P6 交回的状态；原失败原件保留。

### 包 5 的验收判据是什么？

- [ ] **AC-GUIDE-001**：读者只读并行做法一节，就能说出并行到哪、怎么重叠。
  关联 FR-GUIDE-001；需求 6。
  判定方式：只能人读；判定时点：P7/T030 交回后、T008 开工前。
  验证：读者 `p15-parallel-reader` 只读
  `workflows/make-decision/flows/small/SKILL.md` 的并行做法一节，先答三问：
  设计并行去哪读上限、开发并行靠什么挡、设计与开发怎么重叠；
  再按该节指针各打开一次。判者 `p15-judge-1` 只读原答与指针读回。
  通过：三问都答出——上限来自内核 R2 那一行、开发并行由 stage 入口挡、
  重叠是「一次确认后立刻开工、同时写下一张卡」；三个指针都能打开并读到对应条目；
  答不出「等设计全完再开工」这类相反结论；
  下游 `p15-batch-planner` 拿这一节给本卡三个任务排一次并行，留下产出。
  失败：只写「按内核并行」而没有本路线的重叠动作；或指针打不开；
  或正文抄进了「最多三个包」这类数字；或读者答出「等全设计完再开工」。
  反例一：把第三条也写成「见 R2」，读者说不出本路线怎么重叠 —— 判不通过。
  反例二：正文写「最多三个包」—— 第二份正本，判不通过（该数字只在内核 R2）。
  反例三：指针指到不存在的节或行 —— 空指针，判不通过。
  证据：`quality/evidence/build-code/P7/acceptance/AC-GUIDE-001/doc-1`。

- [ ] **AC-GUIDE-002**：五个真实情形下，读者都答得出怎么办、找谁。
  关联 FR-GUIDE-002；需求 6。
  判定方式：只能人读；判定时点：P7/T031 交回后、T009 开工前。
  验证：判者 `p15-notes-judge` 只读注意事项一节，按五个情形逐个问读者
  `p15-light-runner`：缺件、写集相交、要提问、审查未回件、材料提交后重核身份。
  通过：五个情形每个都答出「怎么办」与「找谁」，接手人是具体角色、
  文件写主或入口节；读者不会把提问答成「随时可问」，
  也不会把审查未回件答成等下一棒；下游按这一节处置一次真实缺件并留记录。
  失败：缺「找谁」；或接手人是「下一作者」「相关人」这类通称；
  或与 R3 的问答串行相反。
  反例一：只写「注意缺件」而不写停在哪一步 —— 判不通过。
  反例二：把提问写成「有问题随时问」—— 与 R3 相反，判不通过。
  反例三：缺件记录只有一句「已处理」—— 没有具体动作，判不通过。
  证据：`quality/evidence/build-code/P7/acceptance/AC-GUIDE-002/doc-1`。

- [ ] **AC-GUIDE-003**：每一步四样齐，正文与步骤表同源。
  关联 FR-GUIDE-003；需求 6。
  判定方式：只能人读，辅以结构读数；判定时点：P7/T032 交回后、P7 开工前。
  验证：判者从 `steps.json` 的 `step_id` 里现场自选三步，选步结论先落盘封存，
  再让读者只为这三步各填一张四格交接单；最后对两处逐字比对。
  通过：三步四格都填得出，每格与它所在那一步的正文、与 `steps.json` 同一句
  逐字一致（不靠全文件累计）；步数两处相等；读者与判者对同一句的读法一致。
  失败：正文有、表里没有；或某格写「同上」「没说」；
  或按设计文档的七步写而实读是九步。
  反例一：只补正文不同步表 —— 两处不一致，判不通过。
  反例二：判者选步前作者已被告知是哪三步 —— 选择不独立，判不通过。
  反例三：某一步的「谁补」写「见上文」—— 读不到接手人，判不通过。
  证据：`quality/evidence/build-code/P7/acceptance/AC-GUIDE-003/doc-1`。

- [ ] **AC-GUIDE-004**：一个陌生人只读两份文件走到自己角色的边界、记缺口与 owner，正文卡点闭环。
  关联 FR-GUIDE-004；答复 U-006、U-014（需求 6 的判解决标志）。
  判定方式：只能人读；判定时点：P7/T033 交回后、本任务收口之前。
  验证：判者 `p16-replay-judge` 只拿
  `quality/evidence/build-code/P7/acceptance/AC-GUIDE-004/consumer-run/`
  下的记录逐件读；再从读者说「没卡住」的步里自选两步，
  打开正文核它填的四格与正文逐字是否对得上。
  通过：记录里有读者身份与「没读过这些文件、没参与包 1、2、6、7 与本包」的
  声明、派发 brief 原文、实际读过的文件清单（不含本卡、证据与前包材料）、
  三问原答逐字（由读者自写并带 sha 与时间）、逐步四格、卡点清单（每卡点带原句）；
  挡路卡点两轮合计为零——正文卡点与指针卡点凡挡住继续走的都要回填，
  回填后由另一位新读者只拿原两份文件重走；
  不挡路的观察项才只写 owner 与关闭条件；判者抽查两步逐字对得上，
  并独立复核一句原答；下一位跑小改动的人接受这份记录。
  失败：读者是写正文的人，或读过本卡／证据；或 brief 里给了摘要；
  或记录只有「能走通」没有原答；或卡点没有原句；或挡路卡点只留 owner 没回填；
  或二次回放仍用第一位读者；或判者自己就是回放者；
  或读者参与过包 1、2、6、7，或与实施者同一父会话。
  反例一：记录写「读者表示可以走通」而没有三问原答 —— 判不通过。
  反例二：卡点写「略有歧义」而不抄原句 —— 无法复查，判不通过。
  反例三：把 owner 写成「下一作者」—— 具名不成立，判不通过。
  反例四：同一读者先读正文再回放 —— 不是陌生人，判不通过。
  证据：`quality/evidence/build-code/P7/acceptance/AC-GUIDE-004/doc-1`。
