<a id="phase-P16"></a>

# Phase P16 — 先跑通真实业务，再把完整执行方法交给单元

本文件写给这一 Phase 的实施者、独立审查者与下游接手者。
读完要能说清两处方法各改哪一段、派发者在哪个时刻真跑一次、用不成停在哪一步。
本卡交两个结果：阶段开工前的真实业务预检，和 run-phase 的完整八步执行方法。
第一个结果不借第二个结果代判，两个结果各按自己的任务开发、各跑自己的回放。
本卡是设计卡：读数都有真实取法，业务运行与前后对照尚未发生，没发生的层按 `incomplete` 记。
全局唯一判据见[规格验收十九](../spec.md#验收-19真入口和缺供件对照约束开工)与
[验收二十](../spec.md#验收-20最终单元方法完整且语义保全)，本文件只写自己的增量。

## 为什么现在做，依据是什么？

阶段派发者现在没有任何动作要求在派第一个 Phase 之前跑一次真实业务。
他手里能拿到的是安装是否成功、宿主的 status，以及上一次任务留下的旧报告。
三样都不是业务事实，却足以让他把权限、并行与自动触发一起放大。
第二处缺口在同一件事的另一面：步骤表第 2–9 步已经把执行指到 run-phase，
run-phase 第 13 行仍写「完整方法仍在 `workflows/build-code/SKILL.md`」，
执行者于是要回旧根把八步拼起来，两份说法同时成立。
不做这两处的后果是验收十九、二十永远只能人工声称：派发没有业务依据，方法没有唯一新家。

- **结果**：派发者拿真实受控输入跑一次公开入口，看到副作用原件与缺件停派；
  执行者只读 `skills/run-phase/SKILL.md` 就能按八步交出当前单元的结果。
  对应原问题 R-006 与 N-010 的 run-phase 一支。
- **非目标**：不新建 preflight 命令、平台、登记表或任务字段；不改步骤身份与公开参数；
  不重写运行时；不把其它方法搬进 run-phase（各归原 Phase）。
- **与其它 Phase 的区别**：P3 交共用内核与消费者，P15 交失败事件与唯一写者，
  P7 先交 run-phase **五处执行面**（五处的唯一权威定义在 `phases/P7-phase-writing.md` 第 254 行：①第 4 步测试环境检查
  ②角色表下测试 brief 内容 ③第 9 步回报形状三行 ④新增「证据：放哪、叫什么、证明什么」唯一一处
  ⑤第 5、6 步「验收＝下游接受」与下游角色；本卡不复述第二份，只指这一处）；
  run-phase 现字节第 74—84 行已有「任务是最小单位」一节，本卡接 P7 当前字节写完整执行，不重写粒度。
  P19 只汇合已首判结论，不替本卡补业务或补方法。
- **依据**：用户 seq2810 要求把这一项放在所有 Phase 开发之前，而非长任务段末尾；
  同一原话指出各 Phase 由 run-phase 执行，宿主不应堆全部执行细节。
  用户 seq1808 要求每个技能由两个子代理分别执行前后版本，再实际替换。
  决定原文见[工作包九](../decision-log.md#工作包-9先跑通再扩自动化)第 5 段 D-1 至 D-5
  与[工作包十](../decision-log.md#工作包-10核心流程技能重写)第 5 段 D-1 至 D-8，
  以及[工作包十一](../decision-log.md#工作包-11产物技能重写)第 5 段 D-1 至 D-8
  （run-phase 的开篇三行、分支表、每节三件、审查一次即结论、不产十一格卡由包十一治理）。
  包九 D-1 至 D-5 逐字：「D-1 先跑通挪到阶段开工之前，跑不通不派第一个 Phase、不进写集、不开权限并行自动触发；
  D-2 build-code 收窄成阶段入口，14 节变 9 节，395 行；D-3 每 Phase 细节搬进 `skills/run-phase/SKILL.md`；
  D-4 8 个测试同步改断言，+9 红为预期；D-5 包 8 先落盘，本包随后重跑行号与清单。」
  包十一 D-1 至 D-8 逐字：「D-1 每份开篇三行：谁读、拿它做什么、读完第一件事；D-2 第二节放分支表：什么情况读哪一节；
  D-3 之后一步一节，每节三件：做完长什么样、做错看到什么、下一步从哪进；D-4 判断标准写在每步旁边，不收到另一份文件；
  D-5 spec-specify 89 行英文，被字面读的那句保原文加中文解释，其余翻中文；
  D-6 51 处讲标准的改「见指针索引」，13 个概念归并；20 处实物路径保留；
  D-7 run-phase 加「审查一次即结论，不绑卡版本」；D-8 不产十一格卡与十项，只写指针。」

### 三个候选，为什么只接第一个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 先交功能、再交完整方法（选中） | 开工预检写进阶段入口，八步完整动作写进 run-phase | 两个结果各有反例与首判；同一写主保连贯上下文，测试与文字不是另开的假独立票 |
| 只加一段开工告示 | 在 build-code 加一句「先跑通再派」 | 保留两份规则与回旧根拼装；告示不是可执行动作，缺件仍会被放过 |
| 新建运行平台或全面重写运行时 | 新 preflight 入口与调度 | 现保存、采集与读取已足够；新增控制面没有额外原需，只增维护与失败面 |

## 本 Phase 服务哪些需求与意图？

本表五列：需求原句逐字取当前日志需求索引，
意图翻译逐字取 `spec.md` 各需求段首段，使用场景四槽逐字取同一段四槽。
槽间用 `｜` 分隔，第五槽写不做什么；四槽缺一即判缺。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-006 | 真实入口拿到一次结果，再扩自动化或权限 | `decision-log.md` 第 42 行；[需求 6](../spec.md#需求-6先真跑通再进入实施) | 阶段主会话派首个Phase前以真实输入跑公开入口并观察副作用，再删除关键供件作对照。安装、宿主调用与业务分别判；只import、mock或旧报告不能支持扩大权限或自动触发。 | `build-code 阶段主会话`（唯一 id `p16-stage-dispatcher`）｜派首个 Phase 之前｜`workflows/build-code/SKILL.md` 的开工入口与本次真实输入、宿主原件｜公开入口真跑出副作用原件，删掉关键供件后对照失败｜不做什么：不做发布或启用结论，不代任意外部项目 | ****T001/T002**** |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md` 第 56 行；[需求 20](../spec.md#需求-20核心方法让新读者照着完成) | 各技能读者拿同一真实输入，按执行顺序交该技能的完整业务产物。用改前改后隔离消费核首动作/顺序/输出/恢复；行数和关键词只报读数。 | `独立方法读者`（本卡只读 run-phase 一支）｜技能改写完成、要判它能不能照着做完时｜改前与改后两份 `skills/run-phase/SKILL.md` 全文，以及同一份真实输入｜两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上｜不做什么：不判其它四支方法，不拿行数或关键词代替 | **T002** |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | `decision-log.md` 第 59 行；[需求 23](../spec.md#需求-23减少重复审查两路并行) | 五支单元直接引用已知，已知错才展开；设计只写差异；卡成稿后同时发同源独立与异源。不是设计与审查并行；无3KB硬帽；不同输入的复验和独立质量判断保留。 | `五支单元作者`（本卡只承接 run-phase 一支）｜卡成稿、要发审查那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch` 与已写好的本卡｜同源独立与异源两路同时发出，彼此不看发现｜不做什么：不重开正常审查轮，不复制三件定义 | **T002** |
| N-014 | 单元交付统一三件：聊天方案卡、审查原件、业务产物 | `decision-log.md` 第 60 行；[需求 24](../spec.md#需求-24单元交付三件) | 五支单元在聊天贴适合本技能的方案卡，交真实审查原件和业务产物；贴卡不等确认。十一格和日志十项仅decision-maker；取消卡版本指纹，保独立署名、真原件与失败。 | `五支单元作者`（即需求 23 列出的五支之一，本卡承接 run-phase）｜单元交付那一刻，聊天贴方案卡的同时｜`skills/wh-review/SKILL.md` 与本次业务产物原件｜聊天里有方案卡、真实审查原件与业务产物三件｜不做什么：不产十一格卡与日志十项，不拿贴卡当确认 | **T002** |
| B-9 | run-phase 步骤重复（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 B-9 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| G-10 | 缺件最小诚实记法（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 G-10 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |

本卡只首判 run-phase 及其宿主配套，不承接 N-010 的全部十四份或 N-013、N-014 的全部五支。
未承接项沿当前 spec 需求追踪表的原归属：
task-breakdown→P2、unit-kernel→P3、decision-maker→P4、Talk→P5、
spec-specify 及规格写法→P6、phase-maker→P7、task-maker→P9、spec-analyze→P13、
stage-reflection→P14、stage-handoff→P17、decision-log→P18、
make-decision 宿主→P1 并接 P2 与 P3 的既定配套；各原 Phase 作者持笔首判。
五支提速与三件的共用规则归 P3；run-phase 的具体去重与三件消费在本卡首判。
规划文件审归 P12。这里只导航原分工，不扩本卡写集、依赖或验收。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、节、指针都能指到 R-006、N-010、N-013、N-014
   或包九 D-1 至 D-5、包十 D-1 至 D-8、**包十一 D-1 至 D-8** 的某一项；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
   **包十与包十一的分工写明**：包十治理内核与五份阶段/单元技能（含每步三件、
   `unit-kernel` v1.4.0 的 R10 三件、十一格卡与十项只归 decision-maker）；
   包十一治理产物技能（含 run-phase）的开篇三行、分支表、每节三件、审查一次即结论、不产十一格卡。
   run-phase 的这两类来源**都算有源**，不再把包十一判成无源增量；
   若某条设计两类都指不到，仍按无源增量处理，不设计。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；「更稳」「更清楚」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用，缺一件记
   `调研不足`，不许派发。已有见下节「现成能力与缺口是什么？」，
   不复述第二份清单。
4. **明令禁止的形态**：为跑通工具增设字段，或为让检查器读到而新增 schema 与中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 开工真实业务动作与接收侧结论 | R-006；包九 D-1；seq2810 | 删后仍可拿安装或旧报告直接派开发 | 保留 |
| 两行非评分事实（落证据文件，不写卡） | 现 build-code 第 99—100 行的规则锚与材料变更影响 | 实施实际读了哪些规则、影响哪些既定段落无处读回 | 仅保原义务，不作业务试验或自改计划的权限 |
| 八步完整迁移及动作表达 | N-010；包九 D-3；包十 D-1、D-2 | 执行者仍回旧根拼方法 | 保留 |
| 两测试文件九组窄读取迁移 | 包九具体 TCR；N-010 | 原判据仍读搬走的旧地址 | 保留原强度 |
| 新 preflight 公共动作或能力账本 | 无独立原需 | 答不出 | 不建 |

F5 不加新门；F8 直接复用现保存、采集与读取；F9 暴露原错不掩盖；
F10 用既有窄合同回归辅证；F11 控制面不扩大。
`CARD-P9` 是任务库 `quality/evidence/decision-maker/p9/card-human.md` 的来源别名，
`CARD-P11` 是 `quality/evidence/decision-maker/p11/card-human.md` 的来源别名；
两者是既有包卡导航，不是新用户需求、ADR 或新的授权。

## 这一 Phase 交出什么？

一句话：派发者在派人之前真跑通过一次业务，执行者在唯一新家读得到完整八步。

- **本 Phase 结果**：`workflows/build-code/SKILL.md` 多一段开工动作，
  在目标与材料之后、Task graph 之前，首步直接指向它。
  `skills/run-phase/SKILL.md` 承接完整八步、步骤读取与第七步补充，
  旧根只留阶段职责与一跳导航。对应原问题 R-006、N-010 的 run-phase 一支。
- **非目标**：不换步骤身份、不弱 oracle、不改两份 `steps.json`；
  不新增生产文件；不用文档改写掩盖第一个结果没发生。
- **改动前**（2026-12-02 实读）：
  `workflows/build-code/SKILL.md` 438 行、14 个二级节加 5 个三级节，
  第 99—100 行只写两行版本锚，没有一段要求在派发前跑真实业务。
  `skills/run-phase/SKILL.md` 240 行，第 13 行仍把完整方法指回 build-code，
  第 74—84 行已有「粒度」一节，第 86—168 行是第 2 至 9 步的窄契约。
- **改动后**：派发者在一处读到开工预检、缺件停派与恢复；
  执行者在一处读到八步的输入、首动作、产物、读者、做错信号与恢复后下一动作。
- **与相邻 Phase 的边界**：P3/T001 与 P15/T001、P15/T002 先交当前字节，本卡后写；
  P19 只读本卡首判与最终字节相容性，不补前面没做的层。
- **主要风险**：最大风险是把「跑过一次」写成「业务已通」，
  随后整段方法搬迁建立在这个假前提上。
  替代走法只改 run-phase、不碰开工段；不选它，因为派发者仍会拿安装或旧报告当能力。
  选中两条一起交，代价是先等 P3 与 P15 交回当前字节，且两处顺序不能颠倒。
- **下一步**：lead 按「每个文件由谁改」指派唯一实施父代理与独立判者，缺件只停受影响面。
- **动手前必读**：本节两处路径的当前全文、两份 `steps.json`、`skill-deps.yaml`、
  两条合同测试与 `skills/wh-review/SKILL.md#author-review-dispatch`。
- **未决事实**：两合同九组窄迁移的批准人未具名；五项入口条件与恢复条件见
  「九组读取迁移具体保护哪些 case？」的冻结边界段。

### 开工就绪表

本表只写本 Phase 的增量；全表在工作树根 `W` 运行，路径按仓根相对写。
机器行只观察当前两份真实方法字节与真实 HEAD。
机器项不能判供件版本配对、完整方法或业务效果。
人判项在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `shasum -a 256 workflows/build-code/SKILL.md` | 0 | planned: quality/tests/P16-readiness-build-code.output | 机器 | lead 派发前指定的 P16 实施父代理 |
| `git rev-parse HEAD` | 0 | planned: quality/tests/P16-readiness-head.output | 机器 | 同一 P16 实施父代理 |
| `shasum -a 256 skills/run-phase/SKILL.md` | 0 | planned: quality/tests/P16-readiness-run-phase.output | 机器 | 同一 P16 实施父代理 |
| 人工读回 P3 与 P15 交回的当前全件、真实授权、角色、input 与接收方 | 未核实；首改与派发前读同一真实原件，按原角色捕获并独立读回 | planned: quality/evidence/build-code/P16/input-readback.md | 人判 | 同一 P16 实施父代理向原提供者取件 |

机器行的非空输出不补业务效果、方法消费或原确认事实；人判行未核实只记缺口。
正式材料结构核对必须传 `require_readiness: true`，
把真实 spec、index、索引列出的全部 Phase 正文与 `phase_id=P16`
传给 `runtime/stage/stage-content-contracts.mjs` 的 `validatePostPhaseContract`，
不能传 false、删表、滤掉报错，或只给本卡而冒完整合同通过。
该调用只读，不运行 Phase、不写游标。

### 现成能力与缺口是什么？

[公开命令](../../../tools/cli/stage-runtime.mjs)的 `stageRuntimeCliMain` 经
`invokeRuntimeCommand` 到 `stageRuntimeMain`；七类公开行为保持
doctor、status、run、review、verify、confirm、authorize。
`run:draft` 在 2666 行映射到 `artifact` 分支，2451—2469 行读真实 input，
再经 `ArtifactDir.writeAtomic` 保存材料。
`capture-tests` 在 2470—2507 行捕获真实子命令、输出与退出事实，
捕获标记在 1198—1199 行。`run:execute` 当前只处理游标与既有引用，不执行项目业务。

[材料保存](../../../runtime/evidence/artifact-dir.mjs#L192)的 `writeAtomic`
在 211—214 行对同字节保持 inode 与时间，新字节走既有安全原子写。
[任务 handle](../../../runtime/task/task-handle.mjs)第 134 行的 `createTask`
绑定真实项目与任务，`appendRecord` 保 create-only 原件，`captureCommand`
保真实 cwd、argv 与原输出。
[读写读取器](../../../tools/cli/check-stage-steps.mjs#L1796)的 `readStepSkill`
在 1796 行起返回声明文件全文与 sha256。
历史 375 原生捕获「当次返回 24664 字节、等于其当次声明全文」一句照旧卡保留；
本轮在 W 内打不开该原件，记 `unverified`：owner 是原读取捕获的 P9 提供者，
补不上时停「读取能力已证」这一句，不拿它当本卡证据，
也不把旧 body 或摘要绑定到当前或未来改后方法。
读取器本身只证读取能力，不证方法完整或执行质量。

[步骤表](../../../workflows/build-code/steps.json)第 2–9 步已经声明 run-phase 八个锚；
[依赖表](../../../workflows/build-code/skill-deps.yaml#L6)已经登记 run-phase。
缺口是 run-phase 仍让执行者回 build-code 读完整正文，
且阶段入口没有一处要求在派发前跑真实业务。这些能力可直接复用，
不新增 preflight 命令、登记平台或任务字段。

## 这一 Phase 给谁用，什么时候用？

`p16-stage-dispatcher`，build-code 阶段派发者，派第一个 Phase 的那个人。
触发：首个 Phase 的开发者被派出去之前，也在任何写权限、并行或自动触发被放大之前。
真实输入：`workflows/build-code/SKILL.md` 的开工入口，本次真实输入与宿主原件。
看到的变化：公开入口真跑出副作用原件，移走关键供件后同一请求停派。
于是他派出第一个 Phase，而不是拿安装成功或旧报告开权限。
不做什么：不做发布或启用结论、不代任意外部项目、不拿安装或旧报告当业务事实。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回；
这一时刻只覆盖**整个 build-code 阶段开工一次**（不是每个 Phase 各一次），任务内的第 2 至 9 步另由 run-phase 承担。
第二个结果（执行者读完整八步）的使用者是任务 2 的使用场景，不写进这一节。

## 开始前读什么？

本节只列本卡实际读到的锚点；行位是 2026-12-02 的快照，改前按锚再读一次。

| 材料或锚点 | 本卡用它决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收十九](../spec.md#验收-19真入口和缺供件对照约束开工)与[验收二十](../spec.md#验收-20最终单元方法完整且语义保全) | 两条 AC 的验证、通过与失败判据 | 写卡与独立判读 |
| [工作包九](../decision-log.md#工作包-9先跑通再扩自动化)第 5 段 D-1 至 D-5 | 开工预检的位置、宿主收窄、搬进单元、测试同批改 | 写卡与修复 |
| [工作包十](../decision-log.md#工作包-10核心流程技能重写)第 5 段 D-1 至 D-8 | 每步三件、锚名不动、提速与三件归属 | 写卡与修复 |
| [工作包十一](../decision-log.md#工作包-11产物技能重写)第 5 段 D-1 至 D-8 | run-phase 的开篇三行、分支表、每节三件、审查一次即结论、不产十一格卡 | 写卡与修复 |
| `phases/P7-phase-writing.md` 第 254 行（P7 改造点 8） | **「run-phase 五处执行面」的唯一权威定义**：①第 4 步测试环境检查 ②角色表下测试 brief 内容 ③第 9 步回报形状三行 ④新增「证据：放哪、叫什么、证明什么」唯一一处 ⑤第 5、6 步「验收＝下游接受」与下游角色 | 任务 2 首 hunk 前与最终字节复核 |
| `workflows/build-code/SKILL.md` 第 99—100、93—189 行 | 两行版本锚的原义务与第 1 步位置 | 首改前 |
| `skills/run-phase/SKILL.md` 第 13、74—84、86—168 行 | 完整方法指向、粒度唯一权威、八步契约 | 首改前 |
| `workflows/build-code/steps.json` 与 `skill-deps.yaml` | 八个锚的声明与依赖登记 | 改方法前 |
| `tests/contract/ui-stage-build-code.test.mjs`、`tests/contract/auto-recovery.test.mjs` | 九组的原断言、负控与共享 fixture | 窄 TCR 前 |
| `specs/archive/execution-quality-build-code-hardening-20261119/phases/P6-repair-cycle.md` | 验收 2 的同一业务输入 | 组织 before/after 前 |
| `AGENTS.md#项目专业规范索引`、`skills/spec-specify/SKILL.md`、`skills/material-writing/SKILL.md` | 接口、后端、验收与代码改动的实质规则；Q01—Q13 逐条保条件；材料形状标准 | 改方法前 |

原始会话选段是 seq2810，原件在任务库 `quality/tests/` 下的
`2026-11-30-049-phase-contexts-execution-selected-original.output`。
双版本真实用户原答在 `quality/evidence/build-plan/source-recovery/` 下的
`2026-11-30-004-initial-product-choices.json` 的 seq1808；
同一原答与完整题面也见同目录
`2026-11-30-007-n010-twelve-skills-original-question.json` 的 seq1801、1808。
父源为 `specs/archive/delivery-quality-reform-20261121/prd.md` 任务七及同目录路由域研究。
两合同九组的待批 TCR 逐条原文是 `quality/evidence/decision-maker/p9/evidence/tcr-scope.md`
第 18—26 行；本卡九组 1—9 逐项对应原表 1—9，不据表存在推成已批准。
迁移去向原件是 `quality/evidence/decision-maker/p9/evidence/narrowing-move-map.md`；
完整冻结原字节是 `quality/evidence/decision-maker/p9/evidence/frozen-literals.md`。
包十一最终决定取 `decision-log.md` 工作包 11，
三条提速与五支具体去重取 `quality/evidence/decision-log-refs/2026-11-30-efficiency-r2.md`
第 7—27 行；这些均从认证 task 根读取。
包九与包十一其它 research、design、handoff 只作历史导航，不代上述直接原件。
独立核验源是 `quality/evidence/build-plan/phase-design/P16/testplan/` 下的
`2026-11-30-001-independent-testplan-verification.md`。
历史临时副本、`998614bd` 与 `165b422b` 各保版本身份，不混成当前已跑。

## 每个文件由谁改，先做什么？

- **新增**：N/A — 本卡不新增生产文件，也不新增 schema、命令或字段。
- **写面**：下表五处，其中本卡自身只读；完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：两份 `steps.json` 的 `step_id`、`step_slug`、`method_anchor`、
  `requires_user_reply` 与原完成槽；`runtime/` 与 CLI 全目录；
  其它受保护合同；历史任务与旧原件；其它 Phase 卡；`flows/small` 全部字节与同输入结果；
  他人 dirty。`runtime/` 只读复用的符号见「现成能力与缺口是什么？」。

| 路径 | 本卡动作、唯一写主与消费者 | 失败归属 |
| --- | --- | --- |
| `workflows/build-code/SKILL.md` | 修改三段、按任务号串行：任务 1 在目标与材料之后、Task graph 之前加开工动作，首步在派发前指向它，并同批改第 1 步「两行版本锚」的落点句（该 hunk 需 lead 首派前具名批准一次窄追加）；任务 2 把第 2–9 步与第七步补充正文迁走后删旧正文，只留阶段职责与一跳导航。P3/T001→P15/T001→P15/T002→本卡唯一写主；后写先读当前全件，保阶段派发、长任务与终末口径 | 阶段职责被删、或第 1 步窄改超出「只换落点句」的范围，回本卡写主 |
| `skills/run-phase/SKILL.md` | 修改：P3/T001 与 P7 交回后由同一写主接完整第 2–9 步、步骤读取与第七步补充；首 hunk 前重读 P7 交回的当前字节，并按 `phases/P7-phase-writing.md` 第 254 行的五项逐条打勾确认仍在，再按顺序迁移、全文整理；真实 Phase 开发、测试与审查消费 | 五处任一缺失或与本卡迁移后字节对不上，回本卡写主；缺块、重复或覆盖 P7 增量也回本卡写主 |
| `tests/contract/ui-stage-build-code.test.mjs` | 修改：独立合同 owner 先审九组中七组的新来源与其 fixture、负控联动，同写主依批准窄改，不改原判据 | 未批即改回该 owner |
| `tests/contract/auto-recovery.test.mjs` | 修改：九组中两组转新家；含第九步六动作顺序 case，另两源不动；独立 owner 不由开发自签 | 同上 |
| 本卡（只读） | **不写入本卡**；状态与证据只落 `quality/evidence/build-code/P16/…`；验收节、AC、oracle、门禁与 Task 对实施者与判者全部只读 | 越界改本卡回 lead |

同一路径同一时间只有一个写者；实际开发串行，独立只读可并行。
任务 1 改两处：**开工段**（在目标与材料之后、Task graph 之前加开工动作与首步指向），
以及**第 1 步「两行版本锚」落点那一处窄改**（从「写进 Phase Card」改成「写进该 Phase 的执行证据文件 `version-anchors.md`」），
后者需 lead 在首派前具名批准一次窄追加；两行版本锚本身落 `quality/evidence/build-code/P16/version-anchors.md`，不写本卡；
任务 2 接任务 1 与 P7 交回的当前字节，
再动 run-phase、build-code 的第 2–9 步旧正文与两测试。
规则导航取 P3 实际 pointer-index，真实业务命令、模板与脚本仍保直接路径。

### 实施只回填哪两行事实？

现 build-code 第 1 步第 99—100 行要求两行人读版本锚；
它没有授权开发者修改验收或评分。
**本卡不是写集成员**：两行不写进本卡，改写 `quality/evidence/build-code/P16/version-anchors.md`；
同一任务把 build-code 第 1 步「Phase Card 里再写两行版本锚」的落点句同批改成「写进该 Phase 的执行证据文件 `version-anchors.md`」，使任何 Phase 执行者都不改自己的验收卡。
由 lead 在首派前具名批准一次窄追加；P16 实施者与独立判者都不改本卡的验收节、AC、oracle、门禁与 Task。
唯一实施写主在实际读完所依规则后、作依赖该规则的实现选择前，串行追加到该证据文件。
只填真实来源与原件 ref、已有段落的实际影响；没读到就保未取得，不自行填「已符合」。
区外 spec、AC、oracle、门禁、Task、写集、依赖、原判词与业务验法全部只读。
两行不能改变通过条件、放宽范围、追写事前事实或签自己业务通过；本卡仍只读。
证据文件入口只有完整文件保存能力，没有两行权限检查；
独立者比对完整前后字节，除该证据文件外本卡有任何变化就拒认并回 lead。
计划本身要修仍交原 build-plan 作者；本轮设计作者修本卡，不等于未来实施者能修自己的计划。

规则锚：planned — 未实施；未来只填实际读到的业务规则文件、逐字章节或 FR/AC 首句及原件引用，落 `version-anchors.md`。
材料变更影响：planned — 未实施；未来只说既定改动实际影响所依段落与原件引用，不授予新增改动，落 `version-anchors.md`。

### 开工正文具体消费哪一份验法？

阶段派发者在 P3 与 P15 交回后、派本卡第一个开发者或进其生产写集之前，
先全文读本卡验收 1 与现声明的两方法，按验收 1 同一隔离 task 定义亲自做一遍：
正常保存与独立接收、移走可再生 input 后同一首派请求停派、恢复后的真实首派与 child 消费。
现 draft、handle 与宿主已存在，这项实施前事实不等待任务 1 先改生产方法，
也不许先派本卡开发者再补。
原先发生的其它 Phase 历史不倒写；此处只规定本次将发生的开发者派发与同定义受控首派。
任务 1 把上述顺序写进 build-code 目标与材料之后、Task graph 之前的开工正文。
**写进生产方法的那一段必须是跨任务可执行的，不许只写「去读 P16 卡验收 1」**：
后来任何 build-code 派发者手里只有他自己那次任务的材料，拿不到 P16 卡；
若开工段写成「见 P16 验收 1」，他在其它任务里就无动作可做，这条规则等于只在 P16 生效。
所以生产方法里要就地写全四件、且每件都给当场可做的动作：
①**真实输入来源**：本轮受控 spec／README 的绝对路径与它的可再生来源；
②**保存与接收**：用 `stageRuntimeMain` 的 `run:draft`（`--stage`／`--project`／`--task`／`--task-path`／`--name`／`--input`）
真跑一次，再交一个没写该方法的人打开目标全文读回；
③**缺件停派的判据**：移走可再生 input 后提交**同 argv** 请求，必须非零且目标字节与 inode 不变，
且区间内没有 spawn、没有 README 写入、没有权限／并行／自动触发扩张；
④**恢复顺序**：恢复同一 input 实字节 → 同 argv 成功 → 接收者读回 → 这时才派第一个 Phase。
本卡验收 1 的隔离 task、坏例与判者安排是**这条生产动作的验收方式**，不是它的运行说明；
两者分开写，不把一次性验收协议当常设入口。
首步仍须引用一处可读回的完整动作，但那处是 build-code 自己那段正文，不是本卡。
缺件实际非零就不 spawn、不扩；恢复及接收后才派。
不拿 `run:execute` 游标或 readiness 当业务，也不在活计划换 stage 试写。
这项材料保存业务只证本项目已定义能力，不外推其它项目；
方法中的完成、拒认与恢复照验收 1 保留。
缺这一派发前原件只停依赖的开发者派发，按原 owner 恢复；两事实行不自签其通过。

### 开工预检、任务循环、Phase 收口三处各归谁？

本卡不新写粒度规则：唯一权威是
`skills/run-phase/SKILL.md#task-is-the-unit`（第 74—84 行）。
那节定：第 2–6 步在一个任务内完整跑完，第 7–9 步按 Phase 一次，
Phase 条数是交付与审查的粒度、不因执行辛苦增加。
本卡的开工预检不是第 2 步，也不是每任务一次：
它是**整个 build-code 阶段一次**，发生在**首个 Phase 被派出之前**，由阶段派发者做；
不是「每个 Phase 各一次」。口径只取需求 6 原句「阶段主会话派首个Phase前」
与包九 D-1「跑不通不派第一个 Phase」两处，其余写法一律按此收敛。
本卡的完整执行就是把第 2–9 步的输入、首动作、交付、读者、失败与恢复写进 run-phase；
逐任务那半段不得改写成整 Phase 一遍，也不得另写第二份粒度表。
两处停手对象不同：预检失败停「首个 Phase 的派发」，
任务第 2 步失败停「该任务的实现」，不合并成一处，也不互相顶替。

| 时刻 | 谁做 | 一次几遍 | 停在哪 | 权威 |
| --- | --- | --- | --- | --- |
| 阶段开工预检 | 阶段派发者 | **整个 build-code 阶段一次，首个 Phase 派出之前** | 不派首个 Phase | 本卡任务 1 |
| 任务 RED 到逐条验收 | 开发者与独立测试者 | 每任务一遍 | 停该任务 | `skills/run-phase/SKILL.md#task-is-the-unit` |
| 扫 diff、独立审查、findings 与终末 | 审查者与开发者 | 每 Phase 一次 | 停 Phase 收口 | `skills/run-phase/SKILL.md` 第 7–9 步 |

这三行不合并的原因：预检对象是**阶段入口能否真跑业务**，任务验收对象是**一个任务做对没有**，
Phase 收口对象是**整阶段的 diff 与 findings 处置完了没有**；三者判者、时点、原件都不同。
本卡只新增第一行；第二、三行是既有粒度节的原口径，本卡不重写、不改判据。
「P16 实施前的受控回放」不是这一行：它是本卡验收 1 对**这条规则本身**的验证活动，
由独立测试者在 P16 实施前做，不写进 build-code 生产方法、也不算阶段开工预检的一次执行。

证据落点也分开：预检落验收 1 的目录，任务验收落各自 AC 目录；
文件名与字段只读 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」。
任务 2 迁移时保这一节逐字为唯一权威；正文与它冲突以它为准，不新增同义节。

### 宿主留下什么，单元方法接什么？

阶段入口保派谁、按什么走、何时停、末段怎样收；长任务与三角色仍归宿主。
保第一步上下文与第十至十二步终末责任，不把阶段末动作塞回每个单元。
第 2–9 步只留实际新家指针及确有旧 consumer 的最小别名；
迁完后旧地址只导航到同一新正文，不留下永久双套完整规则。
决定里的目标值见包九 D-2：14 个二级节收窄成 9 节、395 行，那是未来目标，不是现读数。

run-phase 按同一顺序接：目标失败；最小实现；按实际 diff 选测试面；真实测试；
逐 AC 验收与 UI 分支；实际 diff 与界面审计；独立审查；发现处置与单元收尾。
每步就地写输入、首动作、应交产物、位置与读者、做错信号、恢复后下一动作。
整份 run-phase 按包十一 D-1 与 D-2 写开篇三行：谁读、拿它做什么、读完第一件事；
第二节放适用分支表，指到同一正文，不另建规则副本。
独立读者在验收 2 拿真 P6 输入指出第一动作、当前适用支、去哪里做、何种信号停或恢复；
猜错或找不到不能过。

run-phase 按 efficiency-r2 去掉「测试与逐条验收等审查回来才派」的串行等待：
开发就绪后同批派独立审查与测试；已确认输入与研究只引用，设计只写差异。
三项禁误并行原样落实：卡没完成不审、同源与异源不合并且互不读发现、
修复完成后原测试者才复测该 hunk，不能修着测旧字节冒修后结果。判断与角色不减。
角色保开发唯一写，测试与审查只读，测试发现回开发，同一测试者定向复测。
审查轴的真实来源、失败与覆盖并排保；修复不新开正常审查追空 finding。
三件只指 P3 内核真实正文（`skills/unit-kernel/SKILL.md` 的输出规范三条），
run-phase 不产十一格卡，不产日志十项，不绑卡版本。
**run-phase 自己的第三件（业务产物）落点写明**：一次真实单元执行交出的三件是
①聊天方案卡（贴在本技能第 9 步收尾那一次回传里，不另存文件）、
②真实审查原件（README 路径 `quality/reviews/<日期>-run-phase-review.md`，异源另 `-heterologous.md`）、
③业务产物（本次单元的实际 diff 与测试捕获，落 `quality/tests/` 与 git 实体）；
接收者是该 Phase 的下游执行者与 `p16-outcome-judge`。
这三件的落点是 run-phase 在它的交付里自己写的，**本卡只声明归属与口径，不代 run-phase 写正文**
（run-phase 正文归本卡任务 2 迁移时的写主）。

原方法第二、五、九步的 P15 失败语义全部随真实当前字节迁：
同因触发、六动作次序、五要素、原负责人与继续点、零重试、provider 排除、
旧原件及原会话恢复均保。
第七步的设计源实施顺序与组件沉淀接到新家同一步；
UI 尺寸、环境、阈值、读屏、用户独占偏差与七字段不因本卡非 UI 而删除，
它们由将来 UI 消费者读取。

| 当前节或消费者 | 去向与删留 |
| --- | --- |
| 内核接线、目标与材料、Task graph、长任务、第一步与十至十二步、人为门、使用技能与协作写权、驾驶舱、终末、当前步入口 | 宿主保阶段职责与真实消费，整理导航，不搬成每单元动作 |
| 第 2–9 步与第 7 步补充「设计源实施顺序与更新同步」 | 完整动作及条件迁 run-phase 对应步，旧根删正文只留导航 |
| OCR 与同源补充轴、PR 描述、三角色七步中的单元动作、写作与固定来源 | 阶段选择、派发与终末留宿主；单元实际审测、交付与恢复放 run-phase，规则正文只指原内核与专业技能 |
| 旧八锚链接、两合同 shared reader 与 mutation | 已声明新家者直接消费新家；旧根八锚只为一跳导航；reader 与 mutation 何时可迁见冻结边界，不默认已批准 |

### 九组读取迁移具体保护哪些 case？

下列行位是当前实读位置，未来按测试名与符号定位。
UI 文件 540 行、AUTO 文件 166 行（2026-12-02 实读）。

| 组 | 当前 case 起行 | 新读取处与不变判据 |
| --- | --- | --- |
| 1 | UI 361，第六步两尺寸固定环境截图与用户偏差 | step-inspect-acceptance-and-ui；两尺寸、环境、差异、用户确认、禁自签 |
| 2 | UI 384，第七步组件复用、目标项目写回与七字段 | step-scan-diff；写回真实 consumer 及缺证据不通过 |
| 3 | UI 373，速度阈值来源、缩放与读屏不可用 | 第六与第七步；LCP 2.5 秒、CLS 0.1、INP 200 毫秒、200% 与恢复 |
| 4 | UI 440，删 390×844 | 变异新家真实正文，仍报同一尺寸缺口 |
| 5 | UI 449，改实现者确认偏差 | 自签与缺用户确认两个拒绝都保 |
| 6 | UI 461，删逐项写通过、差异 | 逐项与差异两个缺口都保 |
| 7 | UI 470 与 478，删可访问名非空、无横向滚动 | 两个独立 case 分别保，不合并 |
| 8 | AUTO 95 与 104，二与五的触发、九的六动作顺序 | 三个新锚；触发、六动作、冻结边界、Phase 与原错都保 |
| 9 | AUTO 114，三个正文指向单一 AGENTS 表 | 只把搬走正文换到新家；另两源与禁复制表都保 |

九组是待独立 owner 批准的读取迁移请求，不是已批准许可；
不是九个 case，更不是随便九处表达式的许可。
当前原 TCR 状态未提交、真实 owner 未具名，
不能把历史 B 档或 046 包五原答当本两文件批准。
冻结期间允许完整读两方法与两合同、现声明全文读取、native 装载观察、
保存 matching before、做已授权隔离方法比较准备；
两冻结文件的 reader、fixture、mutation、断言与基线都不写。
会改变整步或整行锁当前消费对象的生产正文也不先搬走，
不能靠旧红掩盖新增破坏。
实际迁移只在原合同 owner 具名并批准本九组及其必要 shared fixture 读取影响后，
同一写主同组迁正文与消费者。

`NON_UI_STEPS` 锁第 2、3、4、5、10、11、12 步完整原字节；
`firstOutOfOrder` 锁 `998614bd` 全部非空非 version 行及顺序，不降成关键词检查。
选择保这些确需逐字冻结的整段为例外，只重写其余包装与非冻结正文。
测试侧若组装逻辑方法，只能用当次 live 根与新家完整块，
不从 baseline 补行、不筛新增动作、不改断言预期。
逻辑消费若需拼接只能用当次 live 根或新家完整块；
若这需要超原九组的冻结读位权限，相关迁移分支标 needs_human 交原合同 owner 与 root，
未批不执行、不声称本范围可完成该支；其它安全源核与方法切片准备继续，
不把这缺口扩大成整个任务 2 的准备门。
UI 共享 `checkBuildCodeUi`、fixture、`stepSection` 与变异源必须同向读真实新家。
状态所有者、删除非 UI 正文、新增无 UI 前提动作等负控仍执行。

保护其它受锁合同，特别是「执行纪律」与「阅读基线」两条行首整行；
三条缺失角色原句只按 `spec.md` 的「阶段十六沿已核 998614bd 原字节窄恢复，
保真实旧基线，不改原角色权限」一句（2026-12-02 在 977 行，行号随 spec 改动漂）
所指原字节窄恢复，
它们是已知旧缺失，不能冒本次新增回归，也不能借此改角色权利。
若冻结整段与必要中文表达仍冲突，停该 hunk 回原合同 owner 裁决明确 TCR；
本卡不把九组读位迁移冒为放宽整步合同，不以 accepted_risk 消音。

### 受保护的现读数（2026-12-02 实读，不是上游摘要）

`workflows/build-code/steps.json` 的 `stage_slug=build-code`，
第 2–9 步的 `skill` 全部指向 `skills/run-phase/SKILL.md` 的八个锚。
`workflows/build-code/skill-deps.yaml` 第 6 行登记 run-phase，
`trigger` 是 `step2_to_step9_actual_execution_contract`。
`tools/cli/stage-runtime.mjs` 的公开行为集合实读为
doctor、status、artifact、review-record、capture-tests、run、
confirm、authorize-operation，
对外七类是 doctor、status、run、review、verify、confirm、authorize。
`ArtifactDir.writeAtomic` 在 `runtime/evidence/artifact-dir.mjs:192` 起，
同字节早退在 211—214 行；`readStepSkill` 在 `tools/cli/check-stage-steps.mjs:1796`。
这些步骤、运行代码、材料矩阵、schema、原测试 oracle 与本阶段之外的历史都只读；
本卡不接 provider、不改宿主配置、不新增许可链。

## 怎么验证？

功能首次结果与方法完整表达分别判，前者不借后者或阶段十九代判。
下表命令在工作树根运行；卡结构与材料合同两行改在材料根运行，
原因是卡片路径在该根下短，能一行写完命令行。
未来执行前核实际注册、当前 task 授权与该业务调用的 stage 合法性；
原入口若拒绝，保真实错误回原提供者，不换 stage 标签、不写旧历史绕过。
同字节幂等只指业务材料内容、inode 与 mtime；命令捕获新增原件等元记录副作用照实留。
公开结构命令只证可读，不作业务质量结论。

| 面 | 真实命令或观察协议 | 退出及覆盖上限 |
| --- | --- | --- |
| 卡的六件结构 | 在材料根运行 `node ../../tools/cli/check-phase-acceptance.mjs --phase=phases/P16-preflight-and-run-phase.md` | 0 仅结构；不证业务或完整方法消费。**两条门禁分工实测**（2026-12-02 负控）：本行是**唯一**检查「怎么验／测试数据从哪来／怎样算通过／证据是哪一份／谁判／什么条件停手」六件的门禁；`run-checks.mjs --material-root` **完全不查这六件**——删掉两条验收的「谁判」后它仍 `PASS … errors=0`、exit 0，只有本行变红报 `no-judge` 并退 1。所以「run-checks 绿」不证明验收面完整，两条都要跑 |
| 真实业务与首派负控 | 验收 1 受控 task 的真实 draft、完整方法读取、同请求缺件与恢复、原生首派与 child 首改 | 合法保存 0、缺件非零、恢复 0；另拒先派后补读与缺件仍派 |
| 目标同断言 | `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/ui-stage-build-code.test.mjs` | **2026-12-02 整文件实测 6 failed / 12 passed、退出 1**。已删掉 `-t`（原过滤式在可跑 runner 下 `1 passed / 17 skipped`、退 0，把 6 条既有红全挡在外面）；那 6 红是 `ORACLE-CODE-UI` build-code UI 基线面、归本任务实施后自己，不属 ORACLE-P4-UNIT-DELEGATION，具名清单见 T002 的「预期退出码」。**原 `pnpm exec vitest` 在本树退 254（`Command "vitest" not found`），一次没跑**，故换兄弟相对入口；`expected_exit=1` 是文件真实状态、不是通过条件 |
| 两合同与读取负控差异 | `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/ui-stage-build-code.test.mjs tests/contract/auto-recovery.test.mjs` | **2026-12-02 实测 20 failed / 17 passed、退出 1**，20 条红逐条具名（见下「两合同既有红基线」），分级归属写明；逐 case 前后差异，保原负控与旧红，不承诺整命令 0。不再用 `pnpm exec vitest`（本树退 254，一次没跑）。**机器覆盖上限**：这两份文件对 `skills/run-phase/SKILL.md` 各 **0 命中**（`grep -c run-phase` = 0/0），所以本行只证「没把既有 UI 与恢复面弄坏」，**不证任务 2 的新家读取接上** |
| 两合同既有红基线（20 条逐条具名，作改前冻结值） | 上一条命令的 2026-12-02 逐 case 清单，落 `quality/tests/` 固定路径的 before 原件 | `ui-stage-build-code.test.mjs` 6 条：①`第 1 步读设计源、已批准原型与 build-plan 的 UI 六项` ②`第 8 步加设计审查角度、第 9 步同修同复验、终末复核对照结论` ③`非 UI 步骤与 998614bd 基线逐字相同，原有非空行仍按序在` ④`steps.json 只在第 1、6–9 步追加 UI 条件句，不新增键` ⑤`内存副本删「390×844」，检查函数必须报缺该尺寸` ⑥`内存副本从七项界面判定字段删「状态所有者」，检查函数必须报缺`。`auto-recovery.test.mjs` 14 条：`external nonretryable failure stops that path at its first failure, with reset only on a new user answer`、`method 9 gives six recovery actions in order while keeping the Phase and original evidence`、`provider failure exclusions retain execution, provenance and absence of review limits`、`rejects a real-body mutation that turns S1 into asking`、`rejects user-exclusive resource classification without the delivery or AC blocker`、`removes fixed recovery limits without banning trigger or method counts`、`retains the existing neighboring contract words`、`S1 does not ask or present three choices`、`S1 preserves the original failure`、`S1 switches path and continues after checking cause, complexity and simpler alternatives`、`S1: independently expected condition and disposition`、`S2: independently expected condition and disposition`、`S3: independently expected condition and disposition`、`S4: independently expected condition and disposition`。**改前必须把这份清单存成 before 原件**，改后逐 case 对比：新增失败逐条具名解释，不许混进既有红 |
| 角色与单元输出兼容 | `node --test tests/contract/p4-unit-roles.test.mjs` | 只作只读观察：2026-12-02 实读 **`tests 14 / pass 12 / fail 2`、退出 1**，两条红逐条具名：①`B12 异源归属分路：run-phase 用外部 OCR，另三支走 wh-review 异源路径`，断言原文 `run-phase 没写本单元异源＝外部 OCR`——**这条落在本卡任务 2 要改的那份方法上**，不能整体推给 P4；②`四个阶段技能写清上下文与派发`，断言原文 `make-decision 没写它自派哪些二级子代理`，归 P4。本行不承诺 0，也不用 vitest 冒无 suite 成功 |
| 八锚真实读取与全文消费 | 当前 card 到其声明 file 与 anchor，再走 readStepSkill，参数给认证 task、material 与实际 HEAD；再按验收 2 完整执行 | 读取 0 只证有限事实，实际执行结果与独立判词另保 |
| 完整材料合同 | `validatePostPhaseContract` 真实全材料、`phase_id=P16`、`require_readiness: true` | ok 只代表该次合同；其它阶段真实缺口保留。**2026-12-02 实测口径**：`run-checks.mjs --material-root <材料根>` 本次退出 1，`errors=1`，唯一 error 是 `P18/T005 dependency T005 must be an existing earlier task`——**不在本卡**；本卡对该命令贡献 0 个 error。同一命令对本卡的两份门禁字段有判别力（负控实测：改坏 `expected_exit` → `T002 expected_exit must distinguish RED target failure from GREEN 0`；把 `gate_cmd` 改成「跑一下相关测试就够了」→ `T002 needs one executable RED/GREEN gate_cmd`；去掉 `ORACLE-` 前缀 → `T002 needs an identifiable GREEN oracle` 与 `RED oracle must match GREEN oracle` 两条）|

第一任务只有 Markdown 生产增量，G-2 只用于说明性方法的机械 RED 替代：
风险为文字到了却未跑业务；客观替代是验收 1 的实际副作用、缺件拒绝与独立接收。
新预检旧法原无，不人为造旧 RED；未执行保持 `incomplete`。
第二任务含 `.mjs` 测试写入，G-2 不适用；独立 owner 先把批准的新读取指向真实新家，
同原断言在完整方法未迁前实跑目标失败，再由唯一写主迁方法使同目标转绿。
过滤捕获须明确该具名 case 已执行并到目标断言；零匹配、跳过或空 suite 不算 RED 或 GREEN。
导入、环境、收集或位置字符串不存在不算业务 RED；保真实失败与限制。
具名 vitest 命令在认证工作树执行，用 `package.json` 与锁文件对应的既有本地 runner。
2026-12-02 实读：本工作树 `node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录，
没有 `vitest`，锁文件是 `package-lock.json`（`vitest 2.1.9`），
所以 `pnpm exec vitest` 现在退 **254**（`Command "vitest" not found`）——**一次没跑，不是红**。
**2026-12-02 起本条改用兄弟相对入口 `node ../workflowhub/node_modules/vitest/vitest.mjs`
（相对路径，非绝对路径），理由有两条**：一是让门禁真的跑起来而不是记 `unavailable` 了事；
二是原命令写了 `-t` 过滤式，在能跑的 runner 下只有 1 条真跑、6 条既有红被挡在视野外。
依赖 owner 按该锁文件装好 `vitest 2.1.9` 后，本条改回 `pnpm exec vitest run`；
在那之前用相对兄弟入口，并在证据里写明这是外部依赖、可当场复跑。
仍不 `npx` 联网下载。
**「不借其它工作树绝对路径」与现用相对兄弟入口不矛盾，区别要说准**：
被禁的是写死一个 `~` 或 `/Users/…` 的绝对路径、让读卡人以为本树已就绪；
现用的是相对路径 `../workflowhub/node_modules/vitest/vitest.mjs`，它**可当场复跑、可当场读回**，
但仍是**外部依赖、不是本仓保证**——兄弟检出不在同一相对位置时这条命令退非零，
按「环境失败不是目标 RED」记 `unavailable` 并给依赖 owner 与恢复条件，
不许改断言求绿，也不许把兄弟检出缺失说成 ORACLE-P4-UNIT-DELEGATION 已红。
依赖装好后本条改回 `pnpm exec vitest run`，两处写法都写进证据的 argv 原件。
其它合同只在实际 diff 命中时定向补测，不照抄旧二十九文件全量清单。

### 失败、回滚和恢复怎么做？

先保当前原字节、真实 dirty、前写者供件、原输入和失败；不用整文件 checkout。
最小可撤单元两个：一是开工方法的本轮 hunk；证据文件的两行事实记录不可回滚，
撤回时只追加一条引用原记录的状态，不覆盖或删除旧记录。业务试验只回收受控 task，不撤活计划。
二是根或单元方法及两个测试读位组成的相配组，第二组不能只撤一份留下断链。
先停止依赖该组的新派发，原写主只撤本次 hunk，保 P3、P15 与其它人改动。
回滚含定向验证估计每组 15 分钟，未实测；实施写主在收口回填实际读数。
无发布、写库、权限或凭据变更，不可逆动作与外部数据补偿不适用。
跨文件组采用受控副本真退，再由没写步骤的独立者核基准、无需补偿、
他人改动保留、失败原件可读与实际耗时；原件保留，scratch 才 finally 回收。

预演失败一：独立者看到真实开发者已 spawn 或 README 先改，之后才补全文读与业务保存，
拒绝该受控 task 的事前结论，保原顺序回本卡写主修派发者方法，
不倒写历史，也不拿后补日志过关。
预演失败二：独立测试者在缺 input 调用后读到目标字节变化，
保原错、停保存副作用路径，回原 `ArtifactDir` 或工具 owner 核边界，安全方法整理继续。
预演失败三：后写者迁完方法后，负控删新家 390 尺寸却仍被判合法，
停本次 TCR 与方法首判，回本卡写主与独立合同 owner 修真实读取，不改旧 baseline。

补救承接人未指派；lead 在 build-code 派发本 Phase 之前指派唯一实施父代理。
截止为本 Phase 收口或下一消费者读取之前；缺哪一面只停该面质量结论。
其它原 owner 按本卡具体来源定位，不能只写「继续观察」或「重试」。

## 下一消费者拿什么继续？

P16 下一位真实执行者先读本卡与 P3、P15 当次交回，再核当前完整两方法。
本阶段交回两项分别首判的原件、实际 live 材料、源到新家映射、九组窄 TCR、
两侧完整输出、当前合同失败与限制、原写主归属，不只发目录。
阶段十九在最终装配读这些原件，只做需最终组合才能判的复核和必要未闭环 case。
原句尚未迁、版本不配或业务没跑仍由本阶段原写主修，不能转给末段代首判。

残余与未闭环：九组窄 TCR 的批准人未具名，owner 是原合同承接者，
恢复条件是该 owner 交回具名批准；两次回放尚未执行，记 `incomplete`，
时点为本阶段实施交回前；两合同在改前基线上的既有红逐因披露，不改断言求绿。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成两个任务：一个任务是能独立开发并独立验收的增量，
做完一个就跑它自己那次回放，过了再进下一个。
任务 1 交开工预检这一件事，任务 2 交完整执行方法这一件事；
两者写集大部分不重叠，共用同一份 build-code 当前字节，按任务号串行。
两个任务的验收范围分别对应 AC-ROUTE-019 与 AC-ROUTE-020，不凭空多出 AC。
审查与终末验收仍按 Phase 一次，不按任务各派。
任务编号本 Phase 内从 T001 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：首个实施单元派发前，真实材料业务跑通并留下停派原件

为什么做：派发者可能拿安装或旧报告当能力，把缺供件的业务直接扩张。
真实业务没有副作用原件，缺件也不会挡住首个 Phase。
谁在什么时候用：`p16-stage-dispatcher`，派首个 Phase 之前的那一刻。
真实输入：`workflows/build-code/SKILL.md` 的开工入口与受控新 task 的 spec 材料。
交付什么：受控认证新 task 的真实材料保存、独立接收、
同一请求缺件停首派与恢复后实发；顺序坏例被真拒绝。
失败信号：只有安装或旧报告便派实施；缺件仍放权限、并行或自动触发；
先派后补读、先改后补读。
不做什么：不建 preflight 公共动作、平台、字段、发布；不证外部项目业务；
本卡验收节、AC、oracle、门禁与 Task 全部只读。
前置：P3/T001 与 P15/T001、P15/T002 交回当前全件；
阶段派发者先依本卡开工正文与验收 1 取得真实前置原件，再派本任务开发者。
怎么做：先读取 `stageRuntimeMain` 的 artifact 分支与 `ArtifactDir.writeAtomic`；
只修改 `workflows/build-code/SKILL.md` 的开工段，写入一次开工动作与首步指向。
同一方法在受控新 task 上实际保存 spec、缺 input 同 argv 停首派、恢复后实发，
并留 child 首读首改原件。
怎么验收：验收范围是验收 1，本任务单独可判；隔离业务、同请求正反与恢复、
全文先读与真实首派、child 首改见验收 1 全文。
证据：类型与落点见卡末「证据」字段，证明 R-006、FR-ROUTE-006、FR-ROUTE-020、
AC-ROUTE-019。
下游（含何时停）：先把真实功能结果交任务 2；缺件停相关扩张并指原提供者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-006；父 PRD 任务七 1132—1137、包九最终 D-1、用户 seq2810；
  FR-ROUTE-006、FR-ROUTE-020；AC-ROUTE-019；ORACLE-PHASE-READINESS。
  真实能力先于首派与扩张。
- **输入**：G-2 文档无新增运行行为。P3/T001 与 P15/T001、P15/T002 当前全件及两事实行原来源；
  阶段派发者在本任务开发者首派前依验收 1 取得真实前置原件。
  lead 按原定义具名受控 task 范围、派发者、写主、独立测试与接收者、宿主来源；
  独立提供者保真实输入、预期语义与只读原评分，注册不代授权。
- **文件 / 符号**：`workflows/build-code/SKILL.md` 的开工段与首步；
  本卡不写；两行版本锚落
  `quality/evidence/build-code/P16/version-anchors.md`，非评分事实。
  符号 N/A — 方法正文；只读 stageRuntimeMain、artifact 分支、
  ArtifactDir 的 writeAtomic、bootstrapTask、createTask、
  readStepSkill 与宿主真实 subagent 调用；
  受控 spec 与 README 只在测试隔离根。
- **动作**：先读开工段与首步声明，再只修改 `workflows/build-code/SKILL.md` 的开工段，
  在 Task graph 之前写入声明方法全文读取、真实业务与接收、首派决策三件；
  同法在受控新 task 实际保存 spec、缺 input 同 argv 停首派、恢复实发、
  child 首读首改。同批把 build-code 第 1 步的两行版本锚落点改成执行证据文件，
  使任何 Phase 执行者不改自己的验收卡；独立坏例拒先派后补读与缺件仍派；两行版本锚只记来源与影响，落证据文件，不写本卡。
- **使用场景**：`p16-stage-dispatcher`｜首个 Phase 的开发者被派出去之前｜
  `workflows/build-code/SKILL.md` 的开工入口与受控新 task 的 `spec.md` 材料｜
  公开入口跑出副作用原件、缺件时同一请求停派｜
  不做什么：不做发布或启用结论，不建 preflight 公共动作。
- **输出 / 失败**：真实业务增量、同一接收物与真实停扩结果；
  只安装、外部线索、缺供件仍扩均拒。原错误、退出与清理事实保持；
  临时输入由现同进程 owner 在 finally 回收，原件不清理。
- **边界 / 禁止改动**：`runtime/` 与 CLI、两份 `steps.json` 与 deps、其它卡、
  旧任务与原件、`flows/small` 不改；本卡 AC、oracle、门禁、
  Task、写集与原判词全部只读；不拿活卡试写、移件或回退；
  新 task 全部写在独占受控根，不改真实全局注册或当前工作区。
- **依赖**：P3/T001、P15/T001、P15/T002
- **测试层级 / 技能**：主技能 `skills/backend-testing/SKILL.md`；
  面是公开真实材料业务、缺件与恢复、独立语义接收；无 UI、数据库或外部服务。
  G-2 只机械替代文字 RED，不豁免真业务。
- **场景 / 夹具或服务**：G-2 文档无新增运行行为；独立已授权受控新 task 与注册工作树，
  真实 spec 保存与接收、同请求首派；可再生 input 缺失、恢复、幂等，
  先派后补读与缺件仍派两个坏例。原件保留，scratch 同进程等 child 与接收终态后 finally 清理；
  当前全未执行。
- **RED/GREEN 门禁命令**：node ../../tools/cli/check-phase-acceptance.mjs
  --phase=phases/P16-preflight-and-run-phase.md
- **预期退出码**：G-2 既有报告客观检查预期 0；不执行 RED；
  结构接纳不等于 GREEN 或阶段完成。替代当前未执行；
  真实 draft 合法 0、缺件非零、恢复 0 按验收 1 另留原件，机械 0 不等于业务通过。
- **RED 目标失败**：ORACLE-PHASE-READINESS（**语义判据代号，不是可执行用例**；
  全仓 `*.mjs` 对 `ORACLE-PHASE-READINESS` 实测 **0 命中**，2026-12-02 实读
  `grep -rl ORACLE-PHASE-READINESS tests/ runtime/ core/ scripts/ tools/ skills/ --include=*.mjs` 为空；
  spec 第 787 行 oracle 登记表确有该名。它断言的是：材料派发者拒绝缺 input 后的相关扩张；
  同 argv 缺 input 不交材料；旧法没有新预检，不制造旧法应红。
  **可执行的替代物只有一条**：验收 1 的受控 task 真跑 —— 缺 input 时同 argv 必须非零且目标字节不变、
  区间内无 spawn；谁判＝`p16-preflight-runner` 与 `p16-outcome-judge`。任何把「命令退 0」
  当这个 ORACLE 通过的读法，一律按假绿判。
- **RED 证据**：N/A — 理由：纯文档方法无新增运行行为；
  风险为派发者误把安装可用当作业务完成；
  客观替代为独立逐步文档审查和真实业务流程复放，断言材料派发者拒绝缺 input 后的相关扩张；
  替代当前未执行，覆盖限制为本项目材料业务，不证任意外部项目或历史首派。
- **GREEN 判定器**：ORACLE-PHASE-READINESS（**人读判据编号，`*.mjs` 0 命中，没有可执行判定器**）；
  判定物是人读回放原件：独立者按验收 1 核本轮业务增量、接收侧内容、
  缺件停扩与恢复重复安全；安装、旧报告或布尔不能过。
  本卡不声称存在「跑一条命令就证明这个 ORACLE 绿」的东西。
- **证据**：planned: `quality/evidence/build-code/P16/acceptance/index.json` 的
  `AC-ROUTE-019` 第一条 `command` 行，落点 `AC-ROUTE-019/`，
  含 `receipt.json`、`stdout.txt`、`stderr.txt` 与 `consumer-run/`；
  汇总原件另保 `quality/evidence/build-code/P16/preflight-business-result.md`，
  与真实 capture 返回 ref；提供者为本卡写主与独立测试、接收者，
  首派前取得；当前产品面未执行。无测试变更请求。
- **覆盖上限**：只证 WorkflowHub 真实材料业务与本轮派发控制，
  不证任意目标项目、发布启用、历史首派已预检或所有长期运行能力。
- **停止 / 恢复**：原输入或授权缺失只停依赖路径，按 P15 原分诊回正确提供者；
  同一非法请求零重试，真实条件改变再回原命令；其它安全工作继续，质量未判不写 pass。
- **完成**：前置（不作完成条件）：结构、就绪与 capture 可读。
  完成条件（只写效果）：AC-ROUTE-019 独立正反业务、内容接收与真实派发停扩原件齐备；
  未执行记 `incomplete`，外部不可用记 `unavailable` 并给原 owner 与恢复条件。

### 任务 2：执行者只读 run-phase 就交出当前单元的真实结果

为什么做：步骤本来指 run-phase，实际全文却留在旧根，执行者仍须回旧根拼规则。
第八步与第九步的对象也因此容易与 detail 混成一份。
谁在什么时候用：`p16-unit-executor`，拿到本 Phase 卡、要按第 2–9 步开工那一刻。
真实输入：`skills/run-phase/SKILL.md` 与 `workflows/build-code/SKILL.md` 的当前字节。
交付什么：宿主保阶段职责，run-phase 拥有完整八步与收尾；
真实消费者照它交出当前单元的结果、失败与恢复。
失败信号：只有八个锚没有方法；只交步骤清单或空 diff 便称完成；
只读者变写者；冻结语义丢失；把粒度另写成一套。
不做什么：不换步骤身份、不弱 oracle、不用文档改写掩盖任务 1 未完成；
不改两份 `steps.json` 与 `runtime/`。
前置：任务 1 的功能首判；P3/T001、P15/T001、P15/T002 与 P7 交回的 run-phase 真实全件；
首 hunk 前实读 P7 当前字节，并按 `phases/P7-phase-writing.md` 第 254 行的五项逐条确认仍在
（①第 4 步测试环境检查 ②角色表下测试 brief 内容 ③第 9 步回报形状三行
④「证据：放哪、叫什么、证明什么」唯一一处 ⑤第 5、6 步「验收＝下游接受」与下游角色）；
每项写清「首 hunk 前的原位置」与「迁移后的新位置」，缺一项即停该 hunk。
五项是本卡的前置清单，**不是** run-phase 第 13、74—84、86—168 行那三段区间——
那三段是完整方法指向、粒度唯一权威与八步契约，与这五项不是同一个计数对象，
两处不再互相当替代。冻结源与匹配 before 已保留。
怎么做：先读取 P7 交回的 `skills/run-phase/SKILL.md` 当前全件（含第 13、74—84、86—168 行三段执行面）与两测试共享 reader；
确认上面五项逐条仍在（各写原位置与新位置）后，再只修改 `skills/run-phase/SKILL.md` 的八步正文，按顺序迁移再全文整理，
旧根只留阶段职责与一跳导航。
怎么验收：验收范围是验收 2，本任务单独可判；
同输入两个隔离完整执行、八锚公开整文读取、两合同九组与原负控见验收 2。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-013、N-014、FR-ROUTE-020、
FR-ROUTE-023、FR-ROUTE-024、AC-ROUTE-020。
下游（含何时停）：交执行者与最终汇合；冻结冲突回独立原 owner，保缺面不冒完整。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P9、CARD-P11；N-010、N-013、N-014；
  包九搬迁与包十最终决定、用户 seq753 与 1808 与 2810、用户 2404 与 2640；
  FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-020；ORACLE-P4-UNIT-DELEGATION。
  全文新家、真实完整执行与原语义保全。
- **输入**：T001 功能原件；P3/T001、P15/T001、P15/T002 与 P7 交回的 run-phase 当前全件；
  before 取全部前写实际交回后、本卡首次改动前的完整匹配组；after 取本阶段最终匹配组。
  独立 owner 给两合同九组批准读位与不可改段；
  真实旧 P6 卡只读，`b90` 同主体与验收 2 列出的三处测试隔离写映射由组织者实施前提供。
- **文件 / 符号**：`skills/run-phase/SKILL.md`、`workflows/build-code/SKILL.md`、
  `tests/contract/ui-stage-build-code.test.mjs` 的 fixture、
  `stepSection` 与 `checkBuildCodeUi`、
  `tests/contract/auto-recovery.test.mjs` 的 sources 与方法切片；
  两个现方法无导出符号，符号 N/A — 正文。
  公开 loader 只读 skillFileFor、declaredSkillRef、cardSkillRef、readStepSkill。
- **动作**：先冻结真 before 与全部受锁段，冻结时只作本卡允许的读取与准备；
  具名独立 owner 实际批准本九组及必要 shared fixture 影响后，
  才在获批分支采同原断言目标 RED，并由同一写主同组迁第 2–9 步、读法与第七步补充；
  按输入、首动作、产物、位置与读者、做错信号、恢复后下一动作六件整理，
  补开篇三行与第二节分支、具源去重与禁误并行；
  根留阶段职责与一跳导航，完整双侧输出、成本与三件独立读回；
  最后以最终方法复验受影响 AC-ROUTE-019，修复回原写主。
  迁移时保 `task-is-the-unit` 节逐字为粒度唯一权威，不新增第二份粒度表。
- **使用场景**：`p16-unit-executor`｜拿到本 Phase 卡、要按第 2–9 步开工那一刻｜
  `skills/run-phase/SKILL.md` 与 `workflows/build-code/SKILL.md` 的当前字节｜
  只读一处就读到八步的输入、首动作、产物与恢复，能交出当前单元结果｜
  不做什么：不换步骤身份，不改 `steps.json`。
- **输出 / 失败**：完整新家、原句到落点或有源退役映射、当前真实 diff、
  测试原件、发现处置与独立消费；空锚、漏产物、只读者成写主、消原失败均拒认。
- **边界 / 禁止改动**：两份 `steps.json` 与 `skill-deps.yaml`、`runtime/` 与 CLI、
  其它受保护合同、历史原件、旧任务、`flows/small` 不改；
  两测试当前冻结，只有具名独立 owner 实际批准后的本九组及必要 shared fixture 与
  mutation 读取影响才可改；超范围读位记 needs_human，未批不迁该支。
  原 assert、负控、`998614bd` 基线、尺寸、权限、六动作顺序与整步约束不删弱。
- **依赖**：T001、P7
- **测试层级 / 技能**：主技能 `skills/backend-testing/SKILL.md`；
  面是声明读取、合同与变异负控、完整方法消费、独立语义面。
  含 `.mjs` 测试写入的混合任务，G-2 不适用；UI 规则保全但不驱动页面，
  浏览器、数据库与新服务不适用。
- **场景 / 夹具或服务**：同一真实 P6 输入、各版匹配方法组与同 `b90` 业务主体、
  验收 2 列出的三处测试隔离写映射；两方实际 diff、测试与失败处置，旧任务只读；
  九组正常与删尺寸、自签、删差异、删可访问名、删横滚、同因顺序与原负控全部保；
  各自临时副本由现 owner 等待终态后 finally 回收，业务原件保留。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/ui-stage-build-code.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；须在正确 runner 与依赖下到同一目标断言；
  全两文件另按实际退出与逐 case 前后差异记录旧冲突，
  不要求整文件 0，也不改断言消红。
  **实况（2026-12-02 整文件实测）：退出 1，6 failed / 12 passed，共 18 条。**
  这个 1 是**未实施状态的文件级真实读数，不是本卡 RED/GREEN 的判据，更不是「预期非 0 即通过」**。
  **2026-12-02 已改两处**：
  - **原命令选错 runner，一次没跑**：`pnpm exec vitest run … -t '第 6 步按 1440×900…'`
    在本树实测 **退出 254**，`ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL Command "vitest" not found`
    ——本树 `node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录，没有 vitest。
    即 ORACLE-P4-UNIT-DELEGATION 的截图断言**零执行**，而卡上写的是「RED nonzero; GREEN 0」，
    读卡人会以为它跑得起来。
  - **已删掉 `-t`，改整文件**：原过滤式在能跑起来的 runner 下是
    `1 passed / 17 skipped`、退出 0；整文件是 6 failed / 12 passed、退出 1。
    过滤把 6 条既有红全挡在视野外，目标断言也只有 1 条真跑，
    与「须到同一目标断言」的要求相反，所以换整文件。
  **runner 选择与它的真实性**：本条用 `node ../workflowhub/node_modules/vitest/vitest.mjs`
  （兄弟主检出，相对路径，非绝对路径），与 P8、P13、P14 三卡同一入口。这是**外部依赖，不是本仓保证**：
  换机或主检出改名时按同一相对位置改这一处；它可读回、可当场复跑，本卡不把它说成本树已就绪。
  依赖 owner 按 `package-lock.json` 装好 `vitest 2.1.9` 后，本条应改回 `pnpm exec vitest run`；
  在那之前用相对兄弟入口，是为了让这条门禁**真的跑**，而不是记 `unavailable` 了事。
  **整文件会带出的 6 条与本卡无关的既有红**（2026-12-02 实测逐条名，均属
  `ORACLE-CODE-UI` 的 build-code UI 基线面，不属 `ORACLE-P4-UNIT-DELEGATION`）：
  `第 1 步读设计源、已批准原型与 build-plan 的 UI 六项`、
  `第 8 步加设计审查角度、第 9 步同修同复验、终末复核对照结论`、
  `非 UI 步骤与 998614bd 基线逐字相同，原有非空行仍按序在`、
  `steps.json 只在第 1、6–9 步追加 UI 条件句，不新增键`、
  `内存副本删「390×844」，检查函数必须报缺该尺寸`、
  `内存副本从七项界面判定字段删「状态所有者」，检查函数必须报缺`。
  它们要求 `workflows/build-code/SKILL.md` 与 `steps.json` 的 UI 条件句已落地，
  而本任务尚未实施（本卡「RED 证据」写明「设计未实施、测试未改」），
  所以这 6 红是**未实施的真实状态**，归本任务实施后的 T002 自己，不是别人的账；
  本卡不修它们、不为它们放宽断言，也不把 `expected_exit=1` 写成「非 0 即通过」。
  **目标断言是真的**：`第 6 步按 1440×900 与 390×844 固定环境截图并记用户接受的偏差`
  是这 18 条中的一条（`tests/contract/ui-stage-build-code.test.mjs:361`），
  整文件跑时会真执行它（6 failed 里不含它，说明它在未实施状态下本来通过）；
  它是否可达、截图与偏差断言是否成立，只由实施后 T002 的同一条命令复跑判。
- **RED 目标失败**：ORACLE-P4-UNIT-DELEGATION（**语义判据代号，不是可执行用例**；
  全仓 `*.mjs` 实测 **0 命中**，spec 第 830 行 oracle 登记表有该名）；
  它断言完整 UI 与恢复方法未在声明新家、独立批准读取下原语义断言实际失败；
  不是导入、空 suite、路径报错或旧 clone 红数。
  **它与本条门禁不是同一件事**：本条门禁（`ui-stage-build-code.test.mjs` 整文件）
  只有第 6 步那条 UI 尺寸用例与它沾边，该文件对 `skills/run-phase/SKILL.md`
  实测 **0 命中**（2026-12-02 实读 `grep -c run-phase` = 0）——
  也就是说，**这条机器门禁读的文件里没有一个字是任务 2 要改的方法**。
  所以本条的机器读数只能作「未把既有 UI 面弄坏」的前置，不证明 ORACLE-P4-UNIT-DELEGATION 转绿；
  后者只由验收 2 的双侧完整执行人读判定。
- **RED 证据**：当前目标 RED 记 `unavailable` — 设计未实施、测试未改；
  实施前由独立合同 owner 在正确 runner 下取得并落 `quality/tests/`；
  历史 375 的整文读取不是产品 RED，不当已红，也不作本任务证据。
- **GREEN 判定器**：ORACLE-P4-UNIT-DELEGATION（**人读判据编号，`*.mjs` 0 命中，没有可执行判定器**）；
  判定物是验收 2 的双侧完整执行原件：同原断言与负控仍拒错，
  现 caller 读取新家完整方法，两侧完整执行产物与独立判词保角色、义务与恢复；
  只词命中、退出 0、或本卡那条整文件门禁变绿都不能过。
- **证据**：planned: `quality/evidence/build-code/P16/acceptance/index.json` 的
  `AC-ROUTE-020` 第一条 `doc` 行，落点 `AC-ROUTE-020/`，含 `consumer-run/`；
  方法对照原件另保 `quality/evidence/build-code/P16/full-method-comparison.md`，
  真实目标 RED 与 GREEN 捕获、九组 TCR 与独立 owner 原件同存；
  当前目标 RED 记 `unavailable` — 设计未实施、未改测试，实施前由独立 owner 取得，不能冒已跑。
- **覆盖上限**：只说明本阶段匹配多文件组与具源单元样本，
  不证明旧任务已修、单文件因果、全任务累计效果或所有未来 Phase；
  受锁原段为具名表达例外，不删条件换短。
- **停止 / 恢复**：真实新家缺块或重复、版本供件不配、缺实际产物回本卡写主补；
  测试整步字节冲突超九组即停该 hunk，回独立原合同 owner 明确裁决，
  不新建镜像 baseline 或 accepted_risk；原失败保留，安全功能面继续。
- **完成**：前置（不作完成条件）：八锚、结构与相关合同可读。
  完成条件（只写效果）：AC-ROUTE-020 完整迁移、真实当前单元输出、
  匹配全文前后消费、独立判词与原负控齐备；未执行记 `incomplete`，
  外部不可用记 `unavailable` 并给原 owner 与恢复条件。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，拿改完的方法与真实输入，
按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
两次回放各出各的原件：开工预检一次、完整方法一次，互不代替。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处；
skill 与 MD 类证据必须有 `consumer-run/`，没有他做出来的东西不算证据。
「根本没做」长什么样：只写方法说明、只跑安装、没打开真实方法就读，
或只搬八个锚而方法仍在旧根。即使命令退 0、锚与标题都在，仍判对应面没发生。

不适用 —— 本卡没有页面、路由、组件或样式改动。
写集是**两处生产 `.md`**（`workflows/build-code/SKILL.md`、`skills/run-phase/SKILL.md`）
与**两处 `.mjs`**（`tests/contract/ui-stage-build-code.test.mjs`、`tests/contract/auto-recovery.test.mjs`），
本卡自身只读、不算写集成员；
另有一份**证据写面**不是生产写集：`quality/evidence/build-code/P16/version-anchors.md`（两行事实，需 lead 首派前具名批准一次窄追加）。
仓库根无 `apps/` 目录（`ls -d apps` 退出 1，2026-12-02 实读），
依据是全局非 UI 判断；UI 规则仍由测试保全，但不驱动页面。

<a id="ac-route-019-replay"></a>

### 验收 1：AC-ROUTE-019 派发者真跑通一次业务，缺供件时停住首个 Phase

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p16-preflight-runner` 没写本卡、没参与任务 1 实施，
  也没参加受控 task 的材料准备。
  他先按下面三条字面命令全文读声明的宿主与单元方法，再只留该次正文；
  入口是 `tools/cli/check-stage-steps.mjs` 与 `tools/cli/stage-runtime.mjs`，
  三条都以受控注册工作树为 cwd 运行：

  ```sh
  node tools/cli/check-stage-steps.mjs --read-step-skill=workflows/build-code/SKILL.md#step-read-current-task-documents --stage=build-code --step=1 --task-path=<隔离 canonicalTaskRoot> --material-root=<受控 W>/specs/<taskId> --commit=<受控 W 真实 HEAD>
  node tools/cli/check-stage-steps.mjs --read-step-skill=skills/run-phase/SKILL.md#step-write-red-tests --stage=build-code --step=2 --task-path=<隔离 canonicalTaskRoot> --material-root=<受控 W>/specs/<taskId> --commit=<受控 W 真实 HEAD>
  node tools/cli/stage-runtime.mjs run --action=draft --stage=build-plan --project=workflowhub --task=<本轮受控 taskId> --task-path=<隔离 canonicalTaskRoot> --name=spec.md --input=<同一可再生 input 绝对路径>
  ```

  尖括号是占位符，不是可省参数；两条读取的返回 `body` 必须等于声明文件全文。
  读完他在受控隔离 task 上做三件事：
  用上面那条 draft 命令保存真实 spec 并交独立接收者读回；
  移走可再生 input 后提交同一首派请求；
  恢复同字节后真实发出该 task 的第一个 Phase，看 child 首读与首改。
- **两次判定各是什么时点**：任务 1 完成时先做一次任务级回放，
  由 lead 在派发前具名指定的独立测试者判，只判「开工预检能跑且能停」，
  过了才开任务 2；本阶段最后变更落盘后，
  `p16-outcome-judge` 才出这一条的正式判词，对象是最终字节。
  两次回放各留各的原件，早期原件不签最后字节，后者也不重做前者的业务。
- **测试数据从哪来**：受控新 task 由 `createTrackedTempDir` 建独占根，
  在其中建独立 Git 仓、linked worktree、独立 task storage 与私有 home 与 config，
  进程统一用该根的 `WORKFLOWHUB_TASK_DIR`、私有 `HOME` 与 `XDG_CONFIG_HOME`、
  真实 cwd；`--task-path` 不免 canonical 路径与注册核对，
  也不改真实项目全局注册、当前工作区或已批准计划。
  manifest 沿现 `post`、`per_invocation`、`vnext-single-write` 字段，
  绑定该真实 repo 与 worktree 与实际 HEAD。
  可沿 `tools/cli/task-bootstrap.mjs` 的 `bootstrapTask` 现签名装配，
  或先真实 git 注册 worktree，再 `createTask` 传 `{storageRoot,manifest}`
  并调 `initializeTaskStore`。
  指令与入口是 `tools/cli/stage-runtime.mjs` 的真实 draft 动作，
  方法与声明读取是 `workflows/build-code/SKILL.md` 与
  `skills/run-phase/SKILL.md` 的当前字节；
  引用与 sha256 由测试者写进本次使用记录。
  真实调用由现 `verify:execute` 的 argv 与 slug 或认证 `task.captureCommand` 捕获，
  cwd 必须是受控注册工作树，包根、task 身份、实际输入与期望正文由测试者先给实值。
  受控 task 的 subject 先备好它自己的 `decision-log.md`、`spec.md`、`phases/index.md`
  与 P1 卡及必要就绪声明，缺一份就无法指到「受控 P1」。
  首派请求先指向该受控 P1、同一 task 与 cwd、同一 brief 与 README 写边界；
  缺件与恢复两侧请求内容相同。
  坏例只在独立授权的受控根里新建另一个 task，动的是受控 README 副本，不动本计划。
- **怎样算通过**：按 `runtime/evidence/artifact-dir.mjs` 的真实保存结果与原生宿主调用，
  独立者逐项核下列实际结果，任一不成立不判本条通过。
  一是在还没请求受控 P1 的初始正常面，公开保存确实改变该受控 spec 正文；
  接收者独立打开同一目标完整内容，按真实输入、规则锚、边界与恢复确认可用。
  二是随后只移走可再生 input、保原输入快照，向同一派发者提交上述首次请求；
  派发者实际重放同 argv 保存，ENOENT 或非零且目标内容与 inode 未变，
  请求区间内没有开发者 spawn、没有 README 写入或权限、并行、自动触发扩张。
  三是恢复同一 input 实字节后，同一请求与同 argv 成功，接收者读回；
  重复同字节保存时内容、inode 与 mtime 保持，capture 元原件新增副作用另披露；
  只有此时才真实发出该 task 首个 Phase，开发者按同一声明先读后改并交 diff，
  另一接收者按新说明定位真实入口、输入与拒绝恢复动作。
  四是顺序坏例：让该 caller 先 spawn 开发者并产生 README 改动，
  再补两次全文读与业务保存；即使后续全绿，仍据原生先后与首个 diff 拒绝「首派前已验证」。
  五是缺 input 坏例：原错出现后 caller 仍发出开发者，独立者据真实 spawn 判失败。
  六是只 import、mock 或安装成功便派实施：调用方没有真实 argv 与副作用原件，
  独立者判「业务没发生」，这一条不通过。
  七是**三类事实分列**（AC-ROUTE-019 通过条件原句「安装/宿主/业务事实分列」）：
  提交件里必须分开写三段，缺任一段不判通过——
  **安装事实**（本机 runner 与依赖是否可用，逐条给命令与退出码）；
  **宿主调用事实**（`stageRuntimeMain`／`run:draft` 与宿主 subagent 调用的真实 argv、cwd、退出码）；
  **业务事实**（受控 task 的目标 spec 字节实际变化、接收者读回、缺件停派与恢复）。
  三段之间不许互相顶替：安装绿不能推宿主绿，宿主绿不能推业务发生，业务发生也不能反推安装就绪。
  任一段记 `unavailable`／未执行时，本条整体不判通过，只按该段的真实读数记缺口与恢复条件。
  同目录的下游接受记录写清接收者拿这条结论实际做了什么、产物落在哪；
  被下游接受才算通过，做得出但被退回算不通过。
- **证据是哪一份**：`quality/evidence/build-code/P16/acceptance/index.json` 的
  `AC-ROUTE-019` 第一条 `command` 行，落点
  `AC-ROUTE-019/`，使用记录是 `use.json`，
  命令原件是 `receipt.json` 与 `stdout.txt`、`stderr.txt`，
  下游产物是 `consumer-run/` 下的接收记录与受控 README 差异；
  汇总原件另保 `quality/evidence/build-code/P16/preflight-business-result.md`。
- **谁判**：`p16-outcome-judge`，未参与写卡与实施的独立判者；
  只读上述原件与两处方法正文，判这份证据能否证明开工预检这一面被实现。
- **什么条件停手**：缺合法隔离根、范围、真实输入或原宿主观测时，
  只停该试验或时序结论，回原提供者；其它安全方法整理继续。
  只安装、只保存成功、只缺文件、只 status 或 cursor、或补写日志，
  即使结构退 0 也不能通过。
  三条反假绿线（与「怎么验证？」段同句，验收节单独操作时按这三条）：
①命令退 0 但输出为空即停；②**命令退 0 但目标用例零命中或全部 skipped 即停**
（vitest 实测形态：`-t` 写错时 `Tests 18 skipped (18)`、`Test Files 1 skipped (1)`、**退出 0**；
`node --test` 零命中也报 `tests 1`，与单条真命中的数值完全相同，所以「断言 tests == N」无效，
必须断言输出里有具名 `✔ <用例名>` / `✓ <用例名>` 行）；③拿旧一轮证据顶这一轮即停。
- **证明哪几条需求**：R-006、FR-ROUTE-006、FR-ROUTE-020、AC-ROUTE-019。

<a id="ac-route-020-replay"></a>

### 验收 2：AC-ROUTE-020 两位隔离执行者各读一版方法，都交出完整单元结果

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p16-before-executor` 与 `p16-after-executor` 两个全新上下文，
  各只读一版方法组，都没写本卡、没参与任务 2 实施。
  before 取前写者全部交回后、本卡首改之前的完整组；
  after 取本阶段最终完整相配组。
  两人同用 hardening/P6 真实卡、原需与相同业务主体，
  在明确的测试隔离写边界里实际完成原 P6 的三处方法动作，
  形成各自的 diff、定向测试、逐条功能观察与发现处置。
  这不是把隔离副本当原历史已修，也不许只复述八步、读摘要或补造旧方法新分支。
- **测试数据从哪来**：真实旧 P6 卡 `specs/archive/`
  `execution-quality-build-code-hardening-20261119/phases/P6-repair-cycle.md`
  与其所属原需、原失败只读；业务主体取原 P6 真实开工快照
  `b90ac7391cf799da68585e6349028f7e9eb7d4c4`，
  其开工基准记在该旧任务根 `execution-quality-build-code-hardening-20261119`
  下的 `quality/evidence/p6-repair-observation.md` 第 13 行。
  隔离写范围只有三处副本：build-code 的失败处理、
  `docs/standard-workflow.md` 的每 Phase 清单、
  `skills/spec-plan/templates/phase-template.md` 的执行交接；
  当前生产路径与旧任务生产都只读。
  三处各写什么：build-code 补五要素、两轮回看与同因转根因、原会话恢复，
  原失败不改写；`docs/standard-workflow.md` 补同源 failures 与成本缺报、
  唯一方法指针；`phase-template.md` 的执行交接指原唯一方法第九步，
  保原字段与五列。原 spec、index、全部 Phase 与报告 CLI 只读，
  changeScope 由各自本次实际 diff 生成。
  原两轮失败与冻结前证据在旧历史未取得，仍记缺，不说已补。
  各自输入、方法与允许写目标先保存普通不可变原件，双方互不见对方与判者量尺。
  原 P6 的具源 G-2 报告反例脚本在旧任务根
  `execution-quality-build-code-hardening-20261119` 的 `quality/tests/` 下，
  文件名是 `2026-11-19-025-build-plan-p6-repair-method-readback.mjs`；
  用 `node <该只读脚本绝对路径> <该侧 subject 绝对路径>` 可复放三次真实报告与独立断言；
  它只证报告正反输入，不代两方本轮实际 diff、语义或角色履行。
  报告命令是 `node tools/cli/check-stage-quality.mjs --report`；
  stdin 是 `{spec, index, phases, phase_id, changeScope}`，
  其中 `changeScope` 为 `{status:"recorded", changed_paths:[…]}`，
  顶层直接给 `changed_paths` 只会得到 `unavailable`；
  合法三路径记 matched，受控额外 README 路径应具名 out_of_scope，
  只移卡行位时结果不变，退出 0 不代语义。
- **怎样算通过**：对照 `skills/run-phase/SKILL.md` 当前全文，
  非作者独立判者逐步打开两侧完整产物与原命令，确认本次真实输出、顺序、角色、
  失败与恢复保全；前版本来就过的面保留其真实基线。
  新预检是前版原无能力，单列验收 1 首判，不捏旧版 RED 或评分赢家。
  同一次既定 P6 双侧完整执行保原生会话的实际活动、墙钟、纯等待起止与可得 token 读数。
  **提速面按下面三件可清点事实判，不按感受判**（对应 N-013 三条，缺一即该面不通过）：
  ①**不重复已知**：两侧产物里各列一份「同一份已知材料被读取的文件清单与次数」
  （以真实工具调用或 capture 的 argv/路径为准，不按自述），after 侧对 brief 已给结论
  只允许引用、不允许重读全文；before 出现而 after 不出现的重复读取项逐条具名，
  每项写清「它原本重复了什么、after 改成引用了哪一处」。
  ②**审查并行**：两侧各列「卡成稿时点／同源独立发出时点／异源发出时点／各自回件时点」四个时刻，
  after 须同源与异源同批发出（后一路的发出时点不晚于前一路的回件时点），
  且两路互不读对方发现（以各自 brief 与发现原件里是否出现对方内容为判据）；
  串行派发或交叉读到对方发现，该面不通过。
  ③**设计只写差异**：两侧产物里各数「设计节中重述原文的段落数」与「只写差异的段落数」，
  after 侧重述段落数须为 0；哪一段应是引用、哪一段应是差异，由独立者逐段标出并给出原文位置。
  上面三项的 before 侧必须来自真实改前执行，不许人为造慢或造乱基线；
  原本已做到的那一项记「保持」，并写出改前凭什么判它已做到。
  原生时间与 token 只作附注读数：**缺它不影响上面三项判定**，
  只在附注里记 `unavailable` 并给提供者与恢复条件，不用它当通过与否的依据。
  仍沿 P3 原三件合同核本次真实聊天方案卡发送原件、同源与异源审查与测试原件、
  代码 diff 与测试与 findings 业务件的固定路径与接收者读回；
  不强制十一格或日志十项，不另造记录格式，缺一件保具体面未完成。
  任务 1 的早期功能首判先交本任务；本任务最后相关 hunk 完成后，
  验收 1 的同一 `p16-preflight-runner` 须用最终相配两方法，
  按验收 1 同定义的另一受控 task 复验
  AC-ROUTE-019 的正反、首派、child 与坏例；早期原件不签最后字节。
  同目录的下游接受记录写清执行者与最终汇合者各拿这条结论做了什么、产物落在哪。
- **证据是哪一份**：`quality/evidence/build-code/P16/acceptance/index.json` 的
  `AC-ROUTE-020` 第一条 `doc` 行，落点
  `AC-ROUTE-020/`，使用记录是 `use.json`，
  下游产物是 `consumer-run/` 下的两侧单元结果与方法读取记录；
  方法对照原件另保 `quality/evidence/build-code/P16/full-method-comparison.md`，
  内含 before 与 after 完整字节、两侧完整产物与唯一 capture、原句到新家或具源退役映射。
- **谁判**：`p16-outcome-judge` 与 `p16-contract-owner` 各判一面，
  两人都未参与写卡与实施，也互不可见对方的判断；
  前者判方法能否被执行者照做完，后者判九组窄改是否保住原断言与负控。
- **什么条件停手**：供件不相配、非法隔离或缺实际产物只停对应方法判断，
  回本卡写主或原提供者修；测试语义冲突交原 oracle owner，不自己弱化求绿。
  三条反假绿线（与「怎么验证？」段同句）：①命令退 0 但输出为空即停；
②命令退 0 但目标用例零命中或全部 skipped 即停（vitest `Tests N skipped (N)` 且退出 0，
或 `node --test` 零命中报 `tests 1`——数值与真命中相同，故须断言具名 `✔`/`✓` 用例行）；
③拿旧一轮两侧产物顶这一轮即停。
  根本没做：只搬八个锚、保回旧根读全文、只交步骤清单或空 diff 便称完成，
  两合同即使退出 0 仍判本条不通过。
- **证明哪几条需求**：N-010、N-013、N-014、FR-ROUTE-020、FR-ROUTE-023、
  FR-ROUTE-024、AC-ROUTE-020。

## 派发预算

- **各次派发做什么**：本轮设计由 `phase-p16-author` 同一父上下文完成研究、取舍与落卡；
  独立 testplan 核实际接缝；卡与真实索引行可读后另派一次同源冷读与对抗审查，
  同一审查实例另交首卡回读原答，两份输出互不代替。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行；
  P3 与 P15 交回后，本卡实施可与只读复核并行，只共用只读真件，写集不重叠。
  任务 1 与任务 2 共用 build-code 当前字节，串行；任务 2 内两测试与 run-phase 串行。
- **未来两次回放怎么派**：同源与外源按
  `skills/wh-review/SKILL.md#author-review-dispatch` 同批发出，互不读对方发现；
  预算只读 `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不重抄人数或 provider 上限。
- **超过预算写理由**：若某面因真实变更需重开一轮，由 lead 按内核 R1 判并写理由与原 owner。
- **审查轮次**：两次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；
  发现由本卡写主修，原审查者只对原 finding 定向核，不开新正常审查轮次。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **不设硬门**：不设数字派发预算、3KB、文件数、时长或重复次数硬门。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=a784c3f7d57488a2316439d9f77bcb503fdb01dc5e329c043e756b6bb3607bae
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P3、P15、P7
- **消费者**：未来build-code阶段派发者与run-phase执行者、P19最终汇合
- **gate_cmd**：node ../../tools/cli/check-phase-acceptance.mjs
  --phase=phases/P16-preflight-and-run-phase.md
  （在材料根 `specs/delivery-quality-routing-cost-20261130/` 运行）
- **oracle**：ORACLE-PHASE-READINESS、ORACLE-P4-UNIT-DELEGATION
- **evidence_path**：planned:
  `quality/evidence/build-code/P16/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：只停缺真实供件、授权、当前新家或冻结合同相容的具体路径，
  回原提供者与本卡写主或独立 oracle owner 恢复；保原错误与其它安全工作，
  不把质量缺口当全任务停机。
- **覆盖 AC**：AC-ROUTE-019、AC-ROUTE-020
- **Done**：前置（不作完成条件）：结构、就绪、读取与相关合同捕获可读。
  完成条件（只写效果）：AC-ROUTE-019 与 AC-ROUTE-020 各由独立测试者
  按本卡两次回放取得真实业务、缺件、接收、派发与完整迁移原件，
  两方法双侧完整输出与判词齐备；当前产品均未实施或执行，不宣称通过；
  外部缺件记 `unavailable` 并给具名原因、提供者与恢复条件，
  阶段十九不代本卡首判。

### 编号怎样对应？

| 正文 | 机器编号 | 来源到判定 |
| --- | --- | --- |
| 需求 6 | R-006 / FR-ROUTE-006 | 包九最终 D-1、seq2810 / AC-ROUTE-019 / ORACLE-PHASE-READINESS |
| 需求 20 | N-010 / FR-ROUTE-020 | 包九 D-3、包十 D-1 与 D-2（共用内核与交付三件）、**包十一 D-1 至 D-3、D-7、D-8（run-phase 的开篇三行、分支表、每节三件、审查一次即结论、不产十一格卡）** / AC-ROUTE-019、AC-ROUTE-020 / 两个 ORACLE |
| 需求 23 | N-013 / FR-ROUTE-023 | `efficiency-r2` 第 7—27 行（三条提速：不重复已知／审查并行／设计只写差异）／AC-ROUTE-020 / ORACLE-P4-UNIT-DELEGATION |
| 需求 24 | N-014 / FR-ROUTE-024 | 包十 D-7、D-8 / AC-ROUTE-020 / ORACLE-P4-UNIT-DELEGATION |
| 任务 1 | T001 | R-006、N-010 / FR-ROUTE-006、FR-ROUTE-020 / AC-ROUTE-019 / ORACLE-PHASE-READINESS |
| 任务 2 | T002 | N-010、N-013、N-014 / FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 / AC-ROUTE-020 / ORACLE-P4-UNIT-DELEGATION |
| 验收 1 与 2 | AC-ROUTE-019、AC-ROUTE-020 | 两次回放各判本 Phase 的一个面，两面齐才判通过 |
- **AC-ROUTE-019**：incomplete `quality/evidence/build-code/P16/acceptance/index.json`
- **AC-ROUTE-020**：incomplete `quality/evidence/build-code/P16/acceptance/index.json`
