<a id="phase-P2"></a>

# Phase P2 — 拆包先翻成具体意图，再按类型交能接手的切片

本文件写给这一 Phase 的实施者、独立审查者与下游接手者。
读完要能说清三处方法或步骤各改哪一段、改完谁在哪一刻真用一次、用不成停在哪一步。
本卡只改拆包方法正文与附件、make-decision 根方法与三份步骤表的调用，并窄扩现检查器。
不新建确认器、不新增 schema、不改轻档两文件、不改冻结评分本体。
全局唯一判据见[规格验收二](../spec.md#验收-2先翻译确认再分型拆包)，本文件只写自己的增量。
本卡是设计卡：读数都有真实取法，回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

拆包方法现在让读者照着走不完，也交不出按任务类型分的能接手切片。
第零条把翻译判据指向 `skills/decision-maker/templates/package-context.md` 的
「原始需求翻译契约」；该标题在模板里不存在（2026-12-02 实读整份字节，无此标题）。
模板真实标题是「原件指针与一句意图」，落在同文件 `:47`。
第零条又把意图落点写成「第 5 段该包条目」。
日志第 5 段是跨包共享，每包设计在第 4 段（2026-12-02 实读 `decision-log.md:109`、`:690`）。
读者按原指向读不到意图正本，只能靠模型归纳补，跳步也看不出来。
方法也没有按任务类型分的拆法表，没写「这一步做完长什么样、做错会看到什么」。
前置编排与包级判据在根方法与三份步骤表里各有一份正文，改一处另一处仍是旧义。

- **结果**：没写过拆包的人按第零至九条走完一型，交出有独立结果、实际消费者与验法的切片；
  三型各走一次，用途、供件与下游动作分得开。
  前置编排只有一处，make-decision 三型照它调用，读了方向审真实结果才派发。
  缺技能声明与缺本次读取回执分别具名，整段与取卡两种读法都看得到。
- **非目标**：不改轻档两文件字节与同输入内部结果；不改冻结评分本体、断言与 `22f` 脚本；
  不建确认器、不新增 kind 或字段、不改宿主配置；不给 build-plan/build-prd 新增整段回执门；
  不改 normal 与 planning 两份 SKILL.md，它们不在本卡写集，归 P10、P9 后续。
- **与其它 Phase 的区别**：P1 交入口人工选路与当前根入口字节；
  P3 交共用内核与四支消费者的规则接线；P9 交规划文件链；P10 交普通文件链。
  本卡只把拆包这件事的正文、附件与三型调用写清，并把缺读取出口窄扩到三来源翻译步。
- **依据**：当前日志工作包 1 最终决定 D-1 至 D-4
  （`decision-log.md#工作包-1拆包与意图标准`），工作包 2 最终决定 D-1 至 D-5
  （`decision-log.md#工作包-2一个入口人工选类型`）。
  原用户 seq592 第 3、4 条；模型 945 完整提案→真实 user952 指代接受，即 N-009。
  意图原句见任务根 `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 第 26、27、32、45、53 行。

### 三个候选，为什么只接第一个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 改现方法正文并窄扩现检查器（选中） | 修错指针与错段号，补三型表、子锚与失败信号，检查器只扩三来源翻译步 | 只加文字加一个窄分支，改动可逐 hunk 回退，复用现 `readDeclaredEvidence` 与现 capture |
| 只补检查器不改写法 | 让整段认声明与读取，正文不动 | 检查只拦格式与在场，拦不住空话；读者照旧走不完，N-011 仍无判据 |
| 另建确认器或三套拆包技能 | 新建脚本与一套类型分派 | 复制标准与状态，与「判据只一处」相反；现能力已能承接，无当前消费者 |

最小路径是改现能力：不新增公共命令、schema、字段或许可状态。

## 本 Phase 服务哪些需求与意图？

本表「需求原句」列逐字取 `decision-log.md` 的「原始需求」表第二列「一句意图」
（第 49、50、55、56、57 行）；该表自述只留编号、一句意图与落点，没有逐字原话列，
所以这一列按原表逐字取，不冒充用户原话；逐字原话在恢复 004、005 的原件里。
意图翻译取 `2026-11-30-requirement-translation-merged.md`：
N-003、N-004、N-009 取意图表同行「要达成什么」原文；N-010、N-011 取同件「一句意图」原文。
使用场景四槽按 `spec.md` 对应需求段摘取：角色名、时刻与输入路径逐字保留，
只省说明性同位语；槽间用 `｜` 分隔，第五槽写不做什么。
意图正本仍在决策日志与上述转译原件，本卡不复制意图正文；
下节只给「意图→卡内兑现→未兑现」的落点，不建第二份意图权威。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-003 | 三类任务各用一套拆法，判据只留 task-breakdown | `decision-log.md` 第 49 行；`2026-11-30-requirement-translation-merged.md:26` | 三类任务各按自己的标准，判据只一处 | `task-breakdown 拆包者`｜拿到真实用户类型、要切包或切 Phase 时｜`skills/task-breakdown/SKILL.md#breakdown-method` 与本次真实需求原件｜每个切片有独立结果、实际消费者与验法，没有按文件数或旧包号直接切 Phase｜不做什么：不写前置编排那一层，归 N-004 行 | T001/T002 |
| N-004 | 调研、翻译、拆包、派发、方向审查调度都收进 task-breakdown | `decision-log.md` 第 50 行；同转译件 `:27` | 前置只有一处，make-decision 正文变薄 | `make-decision 主持者`｜要组织翻译、调研、拆包、派发与方向审调度时｜`skills/task-breakdown/SKILL.md#breakdown-method` 与 `skills/decision-maker/SKILL.md` 的已切单包｜前置都在拆包方法里跑，decision-maker 只收敛已切单包，没有哪条 flow 另写第二套判据｜不做什么：不改各 flow 自己的产物，归 P4 与 P9 | T002 |
| N-009 | 拆包严格按第 0–9 条，第 0 条没被认过不许往下 | `decision-log.md` 第 55 行；同转译件 `:32` | 拆包步骤与技能逐条对应 | `task-breakdown 拆包者`｜拆包前逐条翻译、要消费真实确认那一步｜`skills/task-breakdown/SKILL.md#breakdown-method` 的第零至九条与真实答复原件｜逐条有具体翻译与已消费的确认，漏翻译、未确认或删掉必需读取回执都被点名｜不做什么：不重问已答，未答交 talk 与 lead | T001/T003 |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md` 第 56 行；同转译件 `:45` | 现在 14 份核心技能是按「机器能检查」写的，agent 把字段填满就交差，每次执行丢三落四，然后靠事后检查补；真问题是技能没告诉 agent「这一步做完长什么样、做错了会看到什么」；要把这 14 份按「读者读完能照着走完」重写，每一步有完成状态和失败信号，再用两个子代理分别跑旧版和新版对比，确认新版不再跳步、不再靠猜，然后直接替换旧文件，不并存。 | `独立方法读者`｜技能改写完成、要判它能不能照着做完时｜改前与改后两份 `SKILL.md` 全文，以及同一份真实输入｜两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上，行数与关键词只作读数｜不做什么：不替 P3 起的其余十三份技能 | T001/T002 |
| N-011 | 意图翻译写清什么算翻译，附正例反例 | `decision-log.md` 第 57 行；同转译件 `:53` | 现在翻译的人只要把原句换个说法、把字段填满就算交差，后面的调研、设计、开发和验收全建立在一句没信息量的话上；真问题是没有判据区分「翻到位」和「复述」；要写清什么才算翻到位——答出真实问题、为什么有这个需求、人和 AI 默认怎么分工、碰上哪条产品原则，再用一句大白话收口，并附三种反例。 | `task-breakdown 翻译者`｜把原需翻成意图那一步，写方案之前｜原话与原答原件，以及 `skills/task-breakdown/SKILL.md#breakdown-method` 的翻译判据｜翻译写清谁在什么场景受损、为什么有、默认约束与命中原则，假设落到具体输入与推翻条件｜不做什么：不改调研与拆包步骤，归本卡任务 1 | T001 |
| B-11 | 派发输入缺件（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 B-11 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |

### 每条意图落在本卡哪几行？

本表按 `skills/wh-review/contracts/unit-card.md` 第 1 问的强制造型写，一行一条意图；
「兑现」列给节锚或行号，「未兑现」列写没被本卡覆盖的部分和它的归属，或写 `无` 加理由。

| 意图 | 卡里哪一行兑现 | 哪一行没兑现 |
| --- | --- | --- |
| N-003 三类任务各按自己的标准，判据只一处 | 任务 1 的三型表与 `breakdown-phase`／`breakdown-package`／`breakdown-task` 三个子锚；「残余与未闭环」列的旧判据迁移名单 | `build-plan`、`build-prd`、`phase-template`、`spec-plan` 里残留的旧拆包判据本卡不删，归 P6、P7、P9、P10 写主，恢复条件写在残余 |
| N-004 前置只有一处，make-decision 正文变薄 | 任务 2 的根方法与三表调用；验收 2 的三型回放 | 轻档 `flows/small/steps.json:27` 仍留同一句旧节名，本卡禁止改该文件，归轻档 flow 与 `package-context.md` 写主 |
| N-009 拆包步骤与技能逐条对应 | 任务 1 的第零条三处修正与第 1 至 9 条三件式；任务 3 两处出口 | 第 1 至 9 条各自正文仍取现 `#breakdown-method`，本卡不逐条重写（FR-ROUTE-019 与 `source_status` 如此） |
| N-010 核心技能按读者能执行的标准重写，双版本对比后替换 | 验收 1 的 `task-breakdown` 改前/改后对照；验收 2 的根方法改前/改后对照；任务 1、2 的完成条件 | 其余十三份技能归 P3、P9、P10，本卡只交 `task-breakdown` 与 `make-decision` 两份 |
| N-011 翻译能被第三方判真假 | 任务 1 的第零条翻译判据、四行展示与新增反例附件；验收 1 的坏例判定 | `无`：本卡把判据、正例、三条反例都写全，判真假只能人读，已在验收 1 与「怎么验证？」写明 |

不承接的行也写明去向：N-013、N-014 归 P3 起的单元技能；
N-000、N-001、N-002 归 P1、P9、P10；N-016 分型核对归 P13。
普通与规划文件链的真实消费不在本卡写集，本卡只交它们的共用输入。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、节、指针都能指到 N-003、N-004、N-009、
   N-010、N-011 之一；指不到的记 `无源增量`，不设计。宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；「更稳」「更清楚」「以后可能需要」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用，缺一件记 `调研不足`。
   已有：锚与附件在 `skills/task-breakdown/SKILL.md`（117 行，三个锚在 `:24`、`:95`、`:110`）；
   声明解析在 `tools/cli/check-stage-steps.mjs`：
   `designatedSkillFor`、`skillDeclarationGaps`、`skillLoadFor` 三个函数。
   证据 kinds 在 `runtime/task/final-chain-runner.mjs:829`，
   已含 `decision_log_section` 与 `task_original_ref`。
   缺：三型拆法表与五个新子锚（`intent-translation`、`breakdown-package`、`breakdown-phase`、
   `breakdown-task`、`frontmatter-consumption`）；第零条的正确指针与段号；根方法与三表只留一份编排；
   整段与取卡两处缺本次读取的出口。
   不能复用：现检查器只在单步出口与既有 `enforceSkillBinding` 开关上认声明，
   整段与取卡都没有「声明在、本次读取不在」的具名出口，所以只能窄扩，不能靠配置打开。
4. **明令禁止的形态**：为跑通工具增设字段；为让检查器读到而新增 schema 与中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 三型拆法表（拆分单位、拆并判据、不可拆反例）与包、阶段、任务卡三个子锚 | N-003 | 删后三型仍按同一套无用途拆法，切片分不出用途，判据仍散在各写法技能里 | 保留 |
| 第零条正确指针、正确段号与翻译判据 | N-009、N-011 | 删后读者读不到意图正本，复述与换词仍算翻到位 | 保留 |
| 第 1 至 9 条每条写完状态与漏做信号 | N-009、N-010 | 删后读者仍靠猜，跳步看不出来 | 保留 |
| 四行用户展示与三例反例 | N-011 | 删后用户看到的是字段与推理，不是一句能懂的话 | 保留 |
| 前置编排子锚与根方法、三表的单一出处 | N-004 | 删后同一编排仍在两处，改一处另一处是旧义 | 保留 |
| 检查器整段与取卡的缺声明/缺本次读取出口 | N-004、N-009 | 删后声明在场就报完成，实际没读也看不出来 | 保留 |
| 新确认器、新 schema、新 kind、第二套评分脚本 | 无当前消费者，现 `readDeclaredEvidence` 与现 capture 已等价承接 | 只为工具方便，删掉不损原需 | 不建 |

F5 沿已发生遗漏补既有出口，不新增独立 gate；F8 复用现解析与采集，不造状态；
F10 由独立人读判自然语言，机器只判可观察缺项；F11 缺质量不作继续修复许可证。
本任务分母沿日志十二包、二十六原需；本卡只承接上表五行，反向逐条对回，无 `漏源`。

## 这一 Phase 交出什么？

一句话：拆包者按第零至九条能走完一型并交出能接手的切片；三型调用同一处前置编排；
缺声明与缺本次读取分别具名。

- **本 Phase 结果**：三份交付并成一条链。
  一是 `skills/task-breakdown/SKILL.md` 的第零至九条与新增五个子锚、四行展示，
  外加 `skills/task-breakdown/references/拆包第0至9条正反例.md` 与新登记。
  二是 `workflows/make-decision/SKILL.md` 与三份步骤表只留对共享子锚的调用，
  根表翻译步不再挂 `facts.jsonl#breakdown-method` 这个未取得型逻辑槽，
  改挂 `decision_log_section` 与 `decision-log.md#原始需求`（带真实节锚）；
  同一步 `observable_result` 里指向旧槽的那半句一并改指，不留指向已移除槽的说明。
  三是 `tools/cli/check-stage-steps.mjs` 的窄分支，让三来源翻译步的
  缺声明与缺本次读取分别具名。对应原问题 N-003、N-004、N-009、N-010、N-011。
- **非目标**：不把三型各拆一张卡，三层消费同一条真实输入，所以并成一张卡的任务 1；
  不重写 normal 与 planning 的 SKILL.md，不建新轨，不改受保护路径（见「每个文件由谁改」）。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `skills/task-breakdown/SKILL.md` 117 行，`#breakdown-method` 在 `:24`，
  三个既有锚是 `#breakdown-method`、`#package-cards`、`#stop-conditions`；
  文件里没有三型表，也没有 `intent-translation`、`breakdown-package`、`breakdown-phase`、
  `breakdown-task`、`frontmatter-consumption` 五个锚。
  三份流程表与三个根表的翻译步 `skill` 都是 `skills/task-breakdown/SKILL.md#breakdown-method`。
  根表第 2 步 `completion_evidence` 三项，第三项是 `task_original_ref` 指
  `facts.jsonl#breakdown-method`（`workflows/make-decision/steps.json` 实读）。
  带锚与不带锚差别很大：`readDeclaredEvidence` 在没有锚时把「文件非空」当 present，
  有锚时才要求该节存在且非空（`tools/cli/check-stage-steps.mjs:468` 起）。
  `#原始需求` 是决策日志 v2 模板的固定节名，
  见 `skills/decision-log/templates/decision-log-template-v2.md:54`。
  `tools/cli/check-stage-steps.mjs` 3622 行，`task_original_ref` 只返回未取得，不落任何声明面。
- **改动后**：读者按正文走完普通、复杂、规划各一型，能说出每步做完的状态与做错的信号；
  四行展示有来源、原句与一句白话；三型从同一处拿前置编排，
  根方法只留调用句；三来源翻译步在整段与取卡两种读法下都分别报缺声明与缺本次读取。
- **与相邻 Phase 的边界**：P1 交入口选路与当前根入口字节，本卡接其当前字节；
  P3 接本卡的锚与检查器投影；P9、P10 接普通与规划文件链；P13 取同一批真件做分型核对。
- **主要风险**：最大风险是把「入口整段有了新检查」写成「三型都真做过」。
  替代走法只改 task-breakdown 一处、不碰根方法与三表，不选它，
  因为前置编排会继续留两份、改一处另一处仍是旧义；
  选中三处一起改，代价是保住 P1 与后续前写者字节并逐处核锚。
- **下一步**：lead 在 build-code 派本卡前指定唯一实施者与独立判者，缺件只停受影响面。
- **动手前必读**：`skills/task-breakdown/SKILL.md:24`、`:31`
  （第零条当前正文）、`skills/decision-maker/templates/package-context.md:47`、
  `workflows/make-decision/steps.json`（第 2 步）、
  `tools/cli/check-stage-steps.mjs:377`。
- **未决事实**：R-006 的三型试料只回到两侧用户原话，中间被确认的实际译文未取得
  （任务根 `quality/evidence/build-plan/merged-review-preparation/` 下
  `2026-12-01-002-r006-held-source-limitation.md`）；该面记 `needs_human`，
  owner 是原 source 恢复者 `plan-input-audit`，恢复条件是交回完整原文与对应邻答。
  冻结评分源只以 009 索引与 579 传输件保管，尚未在 W 物化；物化归原独立测试 owner。

### 开工就绪表

本表只写本 Phase 的增量，机器行只用只读、argv 形式、可重复的命令。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次捕获原输出；`165b422` 只是 2026-11-30 的设计观察 | 机器 | lead 派发的唯一实施者 |
| `shasum -a 256 skills/task-breakdown/SKILL.md skills/task-breakdown/skill-bundle.json` | 0 | 当次捕获两文件改前摘要；只证读到当前字节 | 机器 | 实施者提供，独立读者核全文 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次捕获轻档两件摘要；同输入内部结果另由人核 | 机器 | 实施者，审查者核原语义 |
| `shasum -a 256 workflows/make-decision/SKILL.md skills/task-breakdown/references/存在性判据.md skills/task-breakdown/references/根因影响验收清单.md skills/task-breakdown/references/逐需求五问审查表.md` | 0 | 当次捕获根方法与三份既有拆包附件的改前摘要；验收 1、2 的改前对照按该摘要核输入。第四份 `拆包第0至9条正反例.md` 由本 Phase 新建，改前无字节，故不入本行 | 机器 | 实施者提供，独立读者核字节 |
| 人工读回 P1/T001 交回的根入口当前字节与两处可改路线 | 当前字节可打开且属同一轮 | 当次独立首卡回读原件 | 人 | P1/T001 同一实施者 |
| 人工核第零条当前指向与模板真实标题、日志段号 | 三处都能打开且指向一致 | 当次读回原件 | 人 | 实施者，独立读者复核 |
| 人工核本阶段 diff 只含本卡可写的十二处路径，轻档全字节未变 | 只撤本阶段增量可复原 | 当次捕获的 diff 与独立读回 | 人 | 实施者与独立审查者 |

机器行的非空输出不补方法消费或语义结论；人判行未核实只记缺口，不阻断派发。

## 这一 Phase 给谁用，什么时候用？

`task-breakdown 拆包者`，拿到真实用户类型、要切包的那个人。
触发：拿到真实用户类型、要切包或切 Phase 的那一刻。
真实输入：`skills/task-breakdown/SKILL.md#breakdown-method` 与本次真实需求原件。
看到的变化：三型各有一套可回读的拆法，每个切片带独立结果、消费者与验法；
他照第零至九条走完一型，能交出下一角色接得住的切片。
不做什么：不写前置编排那一层，不动普通与规划文件链。

两条限制：本卡写者不是这个时刻的使用者，他只负责本节指针可读回；
这一时刻只覆盖拆包正文，前置编排与缺读取两层的回放写在验收 2 与验收 3。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；下列行位只是 2026-12-02 的快照。

| 材料或锚 | 本卡用它决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收二](../spec.md#验收-2先翻译确认再分型拆包)与[实现设计](../spec.md#实现设计全局权威) | 本条的唯一判据、全局写集与追踪 | 开工与独立判读 |
| `decision-log.md#工作包-1拆包与意图标准`、`#工作包-2一个入口人工选类型` | 原决定 D-1 至 D-4、D-1 至 D-5 | 写卡与修复 |
| `2026-11-30-requirement-translation-merged.md` | 五条原需的意图逐字与真实确认记录 | 改第零条前 |
| `skills/task-breakdown/SKILL.md#breakdown-method` | 第零至九条当前正文与三个既有锚 | 首改前 |
| `skills/decision-maker/templates/package-context.md:47` | 模板真实标题，第零条指针的目标 | 改第零条前 |
| `workflows/make-decision/SKILL.md` 与三份 `steps.json` | 翻译步当前声明、`completion_evidence` 三项与 designated 映射 | 写任务 2 前 |
| `tools/cli/check-stage-steps.mjs:377`（`readDeclaredEvidence`）与 `:2138` | 现有声明与读取的判定路径、窄分支插入点 | 写任务 3 前 |
| 任务根 `quality/tests/` 的 087、096、097、135、578、579 原件 | 当前投影、读取基线与两条具名 RED | 验收与回修 |

已按 2026-12-02 当前字节读过 P1 卡全文：它交根入口与两处可改路线，不含检查器改动。
P1 的实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改。

## 每个文件由谁改，先做什么？

- **新增**：`skills/task-breakdown/references/拆包第0至9条正反例.md`。
- **修改**：下表十一处。
- **他人持笔**：冻结评分文件由原独立测试 owner 物化，不归本卡实施者。
  完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`workflows/make-decision/flows/small/SKILL.md` 与
  `workflows/make-decision/flows/small/steps.json` 两文件字节；
  `workflows/make-decision/flows/normal/SKILL.md` 与
  `workflows/make-decision/flows/planning/SKILL.md`（归 P10、P9）；
  `tests/contract/task-breakdown-wiring.test.mjs`、
  `tests/contract/make-decision-flows.test.mjs` 与
  `tests/contract/skill-usage-negative.test.mjs`；
  冻结评分本体 `tests/contract/intent-breakdown-consumption.test.mjs` 的断言与 `22f` 脚本；
  `skills/task-breakdown/references/问题陈述模板.md`（他人 dirty）；
  `spec.md`、`decision-log.md`、`phases/index.md` 与其它 Phase。

| 文件与锚 | 前写者 | 本卡修改 | 失败归属 |
| --- | --- | --- | --- |
| `skills/task-breakdown/SKILL.md`（117 行） | 无（本卡首写） | 第零至九条重写；加 `intent-translation`、`breakdown-package`、`breakdown-phase`、`breakdown-task`、`frontmatter-consumption` 五个子锚；加三型表（含拆分单位、拆并判据与不可拆反例）与四行展示；保三个既有锚字面 | 判据出第二份回本卡写主 |
| `skills/task-breakdown/references/逐需求五问审查表.md` | 无 | 包级拆并重复句改指 `breakdown-package`，五问与表形不动 | 同左 |
| `skills/task-breakdown/references/拆包第0至9条正反例.md`（新增） | 无 | 逐条给正例与反例，含跳步、源覆盖双向差集、无确认三例 | 同左 |
| `skills/task-breakdown/skill-bundle.json` | 无 | 文件集合加上新增附件，集合与目录实际 `.md` 一致 | 附件未登记回本卡写主 |
| `skills/catalog.yaml` 的 task-breakdown 条目 | 无 | 只同步本条真实职责与本地版本信息 | 改到别条回原 owner |
| `docs/architecture/move-map.json` | 无 | 登记新增附件的职责、consumer、owner 与删除条件 | 缺登记回本卡写主 |
| `repo-skills.manifest.json` | 原生成器 | 跑 `node tools/cli/build-skill-manifests.mjs` 重生成，再用 `--check` 只读核对，不手写第二权威 | 手写即停，回原生成器 owner |
| `workflows/make-decision/SKILL.md`（551 行） | P1 先写入口段 | 只把重复的包级判据与前置编排正文改成共享子锚的调用与返回原件 | 共享冲突回 P1 与 lead |
| `workflows/make-decision/steps.json`（430 行） | P1 先写 | 第 2 步 `completion_evidence` 第三项换成 `decision_log_section`／`decision-log.md#原始需求`，同一步 `observable_result` 里指向旧槽的半句同步改指，键集不变 | 键集变了回本卡写主 |
| `workflows/make-decision/flows/normal/steps.json` | P1 先写 | 只校正翻译步的标题类错字，声明路径与研究前顺序原样 | 动到顺序回 flow owner |
| `workflows/make-decision/flows/planning/steps.json` | P1 先写 | 同上一行 | 同上 |
| `tools/cli/check-stage-steps.mjs`（3622 行） | P1 未改 | 只在三来源翻译步加声明与本次读取的具名出口，保其它整段与原开关 | 误伤他步回本卡写主 |
| `tests/contract/intent-breakdown-consumption.test.mjs` | 原独立测试 owner | 由该 owner 按 009 索引物化同一 SHA；本卡只读消费，不创建、不改断言 | 改评分即停，回原 owner |

两处受保护的实际读数在本节末与「怎么验证？」各写一次，不凭上游摘要。
新增附件登记顺序：先登记再被正文引用，避免正文指到未登记文件。

### 定序、读集与合并责任

- **读集**：上表十二处被改文件、`spec.md`、`phases/index.md`、P1 卡、三份流程表与
  `runtime/task/final-chain-runner.mjs:829` 的 kinds 清单。
- **定序写主**：P1 先交根入口与三份步骤表当前字节；本卡接当前字节后只写拆包增量。
  同一路径同一时间只有一个写者：实际开发串行，独立只读可并行。
  任务 1 先落正文与附件及登记；任务 2 接任务 1 交回的锚写根方法与三表；
  任务 3 接任务 2 交回的翻译步身份再窄扩检查器。
- **接口符号清单**：无新增导出符号。被引用的既有符号是 `runStageStepsCheck`、
  `designatedSkillFor`、`skillDeclarationGaps`、`skillLoadFor`、
  `readDeclaredEvidence`，只读。
- **合并责任**：十二处可写路径与一处他人持笔的冻结件分开算；可写路径由唯一实施者按上表顺序落；
  索引写入集 13 条含那条冻结件，越界核以 12 条为准，索引更正由原索引 owner 做；
  冲突回最先写该路径的前写者，
  lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 八类影响各是什么？

| 面 | 本卡增量与实际边界 |
| --- | --- |
| 直接改动 | 拆包正文与附件、根方法与三表调用、检查器窄分支 |
| 调用者 | 新整段检查只 make-decision 三型；build-plan/build-prd 首步仍为原方法消费者，只核原声明、单步、取卡与整段报告兼容；轻档同输入保持 |
| 配置权限凭据 | 只用原 catalog、bundle 登记，没有新账号、权限或宿主配置 |
| 数据合同迁移 | 旧用户答复与报告只读；输出仍是原包四样，不建新状态 |
| 移除 | 删本卡范围内包级判据与前置编排的重复正文；其它写作方法保留 |
| 测试验收 | 目标新坏例与现冻结接线合同分开；当前没有已采集的产品 GREEN |
| 文档交接 | 本卡与索引导航；不写 spec 与日志，不把外置证据变第二进度 |
| 跨阶段 | 前序路线→本卡→共用内核与兼容；普通与规划文件链各自后续首判 |

### 受保护的现读数（2026-12-02 实读）

`workflows/make-decision/flows/small/steps.json`：`stage_slug=make-decision`、
`schema_version=2.0.0`、九步；第 2 步 `outline-hypothesis`，
`skill` 为 `skills/task-breakdown/SKILL.md#breakdown-method`；
`requires_user_reply` 为 `false`。
根表 15 步、normal 11 步、planning 11 步，三种 `schema_version` 都是 `2.0.0`；
normal 第 2 步 `outline-hypothesis`、planning 第 2 步 `direction-outline`。
`skills/task-breakdown/skill-bundle.json` 现列五项：`SKILL.md` 与四份 references。
`skills/catalog.yaml` 的 task-breakdown 条目：`local_version=0.1.0`、
`last_reviewed_at=2026-11-26`、`status=native`；
`metrics_enabled=true`、`dependency_closure=[]`。
`runtime/task/final-chain-runner.mjs:829` 的 kinds 已含 `decision_log_section` 与
`task_original_ref`。这些是读数，不以同版本或同 hash 推断执行效果。

## 怎么验证？

先给同一条命令、同一判定对象的改前基线，再给正反例矩阵与失败恢复。
`gate_cmd` 只是结构前置，不产出验收结论；语义只能由人读，命令退 0 不能替。

在本工作树根运行的两条只读命令：
```sh
node --test tests/contract/task-breakdown-wiring.test.mjs
```
```sh
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs
```
首卡公开入口在认证工作树根执行，完整 argv 是第三条；它只读投影，不产出验收结论。
检查器的 `validateSkipIdentity` 要求 `--commit` 等于当次真实 HEAD
（`tools/cli/check-stage-steps.mjs:2915`），所以 argv 写 `$(git rev-parse HEAD)`；
`165b422` 只是 2026-11-30 的设计观察，写死会当场 `提交身份 unavailable`。
整段读法去掉 `--step` 与 `--card`，其余参数同上；取卡读法保留两者：
```sh
node tools/cli/check-stage-steps.mjs --stage=make-decision --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=$(git rev-parse HEAD) --json
```
```sh
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=$(git rev-parse HEAD) --json
```
第一条 2026-12-02 实跑：8 pass、0 fail，退出 0。
它只核接线与登记，不核三型方法是否真能走完。
第二条 2026-12-02 实跑：`1 failed | 29 passed`，退出 1。
失败用例是 `ORACLE-FLOW-STEPS`，全名是
「root keeps N6 15 slugs and artifact identities, including closeout」。
逐项 diff 该测试的 `complexBaseline` 后有三处不同，都是改前既有红：
第 1 步 `load-context` 多一项 `task_original_ref`（`ui_source_reply`）；
第 2 步 `outline-hypothesis-talk` 多一项 `task_original_ref`，
  指向 `facts.jsonl#breakdown-method`；
第 9 步 `module-convergence` 把 `talk_original` 换成了 `task_original_ref`
（`facts.jsonl#package-convergence`）。
第 2 步由本卡改，改后仍是三项、仍不等于该测试的两项基线，所以这条红仍在；
差异内容会变，归因写成「本卡改了第 2 步的证据种类，条数仍多一项」。
第 1 步与第 9 步不在本卡写集，owner 是根步骤表与 `package-convergence` 的写主。
保基线、逐因披露，不为凑绿改 oracle。

本工作树的 `node_modules` 没有 `vitest`，只有 `.vite` 等缓存目录（2026-12-01 实读）。
所以第二条写相对路径 `../workflowhub/node_modules/vitest/vitest.mjs`：
从本工作树根指向兄弟主检出的 vitest，2026-12-02 在此实跑可执行。
换机或主检出改名时按同一相对位置改这一处，不改成写死绝对路径。

### 同输入正反例怎样判？

期望来自原需求、规格验收二与已确定义，不由实施者自报结论生成。
副本由测试者在同进程受控 scratch 建、用、`finally` 收，原业务与历史只读。
复用现 `createTrackedTempDir` 的前缀、身份、信号与残留回收规则，不新造清理器。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 同一真实需求，三种类型身份 | 三份切片的结果、消费者与验法各不相同 | 缺类型身份回测试者补受控条件 |
| 把翻译换成「优化流程、提升质量」 | 独立读者指出缺场景与具体困难 | 实施者改回逐条判据 |
| 只把原句换词 | 读者指出没解释为什么产生需求 | 同上 |
| 删掉「谁在什么环境等什么结果」 | 读者指出丢失假设与受损的下一动作 | 同上 |
| 移去原确认或换成仅选类型的答复 | 该条判未确认，不进入调研 | 回原提供者补真实答复 |
| 根方法或任一表保留一份旧包级判据 | 读者指出两处可分别改动的语义定义 | 原写主移回共享子锚 |
| 只删共享调用指针，保旧正文 | 读者指出回不到共享定义 | 同左 |
| 删翻译步 `skill` | 整段点名该步缺声明，不退 0 | 恢复声明后只恢复该面 |
| 保 `skill` 与锚不变、只删本次读取 | 整段点名该步缺本次读取 | 同左 |
| 用一条读取回执要求所有步骤匹配 | 真回执也被其它步骤判错 | 回本卡收窄到该翻译步 |
| 移去一条真实供件 | 只有该调用失败并点名首个失效步骤 | 原 owner 补供件 |

只收到接口声明清单时，结论写明「只能核声明，不能发现未声明冲突」；
没有所需全文，不能把该面写成已完成。

### 失败与回滚

文件缺失或空正文回 P1 原写主与原 task 作者；读口不符回其原 owner，相关面暂不判完成。
方法插入冲突回 P1 前写者与派发者，保当前全部字节，不另造新节回避。
回滚由唯一实施者只撤本阶段增量：最小可撤单元一是拆包正文与附件那一组 hunk，
二是根方法与三表那一组，三是检查器分支。三组按反序撤回，不用整文件 reset。
撤回后保持未完成，不能靠回滚后的旧合同绿称本条通过。
不可逆步骤 N/A：本卡只改仓库内文本，没有写库、发布、改权限或删版本控制之外内容的动作。
回滚估计十五分钟含相关重放，由独立测试者在实施交回前记实际耗时与结果；
当前仅档 A 设计走查，未真退。

预演一：独立读者按第零条仍读不到意图正本，退回本卡改指针与段号。
预演二：轻档独立读者在内部同输入对照时被要求三型新输出，退回正文分支。
预演三：后续 reader 作者接手前发现检查器分支误伤 normal 研究步，停止该写入并回本卡收窄。

## 下一消费者拿什么继续？

- **下游**：P3 接本卡的子锚集合、检查器投影与错误面，只改它自己的规则接线与指纹面；
  P6、P7 是阶段子锚与内容判据目标的后续写者：P6 改完 spec-plan、P7 改完阶段写法后，
  由该写主回核本卡 `breakdown-phase` 仍指到真实节锚，不再指向旧节名；
  P9、P10 接普通与规划文件链的类型子锚、输入用途与真实前置合同；
  P13 取同一批真件做分型核对；最终阶段只汇合本卡首判，不替它补第一次效果验证。
- **残余与未闭环**：R-006 中间被确认的实际译文未取得，该语义面记 `needs_human`，
  owner 是 `plan-input-audit`。
  冻结评分源只以 009 索引与 579 传输件保管，尚未在 W 物化，归原独立测试 owner。
  四次回放尚未执行，记 `incomplete`，时点在本阶段实施交回前。
  `ORACLE-FLOW-STEPS` 在改前基线上有 1 个既有失败用例，三处差异见「怎么验证？」；
  第 1 步与第 9 步不在本卡写集，owner 是根步骤表与 `package-convergence` 的写主。
  根方法 `workflows/make-decision/SKILL.md:205` 把每包设计写成「第 5 段」，
  实际是 `decision-log.md:109` 的第 4 段；它与第零条同类，owner 是该文件写主，
  本卡只在任务 2 的同一段改动里顺手改指，不改其它段。
  轻档 `workflows/make-decision/flows/small/steps.json:27` 仍写着指向不存在的
  「原始需求翻译契约」；本卡禁止改轻档字节，这条旧错留在这里，
  owner 是轻档 flow 与 `package-context.md` 的写主，恢复条件是把该句改成真实节名，
  并在同一输入下重跑轻档整段。
  三型拆包判据本卡只写进 `task-breakdown` 的 `breakdown-phase`、`breakdown-package`、
  `breakdown-task` 三个子锚；`build-plan`、`build-prd`、
  `phase-template` 与 `spec-plan` 里残留的旧拆包判据不归本卡删，owner 是 P6、P7、P9、P10 写主，
  恢复条件是这些写主各自把旧判据改成对子锚的调用或删去，再由 P13 的分型核对读回。
  三来源翻译步的取卡读法在本卡前只判声明，实施后这三步的取卡会各多一条缺本次读取错误；
  owner 是 P3 起的检查器接线与取卡调用方，恢复条件是 P3 复核这三步的取卡返回并确认无误伤。
  第 2 步的差异会随本卡变化（条数仍多一项），归因已写在验证节。
  旧一轮异源审查原件在任务根 `quality/evidence/build-plan/phase-design/P2/` 的 024、027、030，
  只覆盖旧正文，不冒本次修订已审。
  2026-12-02 对修订前 75,605 B 版本跑过一次真实异源审查：请求在 `quality/tests/` 的
  `2026-12-02-030-bp-p2-unit-heterologous-review-request.json`，
  记录在 `quality/reviews/2026-12-02-023-build-plan-document.json`，
  五路配置里 4 路 `completed`、`antigravity/sonnet` 一路 `PROVIDER_HEALTH_FAILED`，
  26 条 finding 的处置在 `quality/tests/2026-12-02-031-bp-p2-heterologous-findings-disposition.md`。
  本版正文由该次 26 条 finding 改出，改后**尚未再审**；改后定向复验交下一消费者
  （lead 或 P3 派发的独立判者）按同一请求材料重跑一次，结论以那次为准。
  该次审查只判那一版能判的层，不冒实施效果与用户未来效果已审。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成三个任务：任务之间只交接可读的锚、步骤表身份与正文增量，
不用「回放通过」当开工条件；四条回放统一在本阶段最后变更落盘后由独立判者做，
开发期自检跑同一程序但不作终判。
切法不按文件、不按步骤：任务 1 交「读者能照着走完的三型拆法」，
任务 2 交「前置编排只有一处并被三型调用」，任务 3 交「缺声明与缺读取分别具名」。
三个任务的验收范围都是 `AC-ROUTE-002` 那四次的子集，不凭空多出 AC；
审查与终末验收仍按 Phase 一次；
任务编号本 Phase 内从 `T001` 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：拆包第零至九条读得通、按类型交得出切片

为什么做：接手者拿到的拆包方法读不到意图正本，也分不出三型该怎么切。
第零条指向不存在的节名与错的日志段号；方法没有类型表，没有完成状态与失败信号。
不修的后果是读者继续靠猜，跳步与漏义都看不出来。
谁在什么时候用：`task-breakdown 拆包者`，拿到真实用户类型、要切包的那一刻。
真实输入：`skills/task-breakdown/SKILL.md#breakdown-method`
与本次真实需求原件、真实原答原件。
交付什么：正文可照着走完，三型各有可回读的拆法、拆分单位与拆并判据和五个子锚，
四行展示有来源、原句与一句白话（按恢复 004 seq799、863、887 的原话）；
附件逐条给正例与反例。
失败信号：判据仍指向不存在的标题或错的段号；三型仍用同一套拆法；
复述或抽象词被判通过；正文与附件互相复制同一判据。
三条既有接线合同不能为绿让步：A8 要求第零条同一段里同时留着
`package-context.md` 与旧名「原始需求翻译契约」（旧名只作兼容括注）；
A7 禁止 `skills/task-breakdown/` 下任何 `.md` 出现
「让谁看到什么变化」「谁读不到」「失败后果，再写触发条件」三个短语；
A6 要求 bundle 的文件集合等于目录内实际 `.md` 集合。
不做什么：不写前置编排（任务 2），不碰检查器（任务 3），不改轻档与 normal、planning 两份 SKILL.md。
前置：P1/T001 交回根入口当前字节；本任务不依赖本卡其它任务。
怎么做：先改第零条的三处——目标标题改指 `package-context.md` 的「原件指针与一句意图」，
把旧名留作兼容括注（A8 要求同一段里两者都在）；意图落点改指第 4 段该包条目；
补四问之外的「谁在什么场景受损、为什么有、默认约束、命中原则」与一句大白话；
每条假设写成具体输入，并写会推翻它的事——这一项 N-011 明写，不能省。
四行展示按恢复 004 seq799 的原话写死行名与顺序：需求、来源、原句、意图翻译。
再在 `#breakdown-method` 下加三型表，三行按序写类型名、拆分单位、拆并判据与不可拆反例，
并挂各自子锚：普通挂 `breakdown-phase`（切可独立实施与验收的阶段结果），
复杂挂 `breakdown-package`（切当前问题包），规划挂 `breakdown-task`（切任务结果）。
三型的拆并判据写在各自子锚正文里；`spec-plan`、`task-maker`、`spec-prd` 只作产物写法参考，
不再作为拆包判据的出处（N-003 原话「拆包逻辑统一到 task-breakdown，其他技能就不需要拆包相关逻辑」）。
旧拆包判据仍在 `build-plan`、`build-prd`、`phase-template` 与 `spec-plan`，
删除或改指归 P6、P7、P9、P10 写主，本卡不删，写进残余。
第 1 至 9 条每条补三件：实际输入与动作、做完长什么样、漏做或做错的信号，
以及结果怎么交下一条；原顺序与专业判据原家不变。
新增 `frontmatter-consumption` 子锚写前置编排的到达条件，供任务 2 引用。
新增附件逐条对应第零至九条写正例与反例，不复制内核卡定义。
最后登记：`skill-bundle.json` 集合与目录实际 `.md` 一致，`catalog.yaml` 只同步本条，
`move-map.json` 登记职责与删除条件，`repo-skills.manifest.json` 跑
`node tools/cli/build-skill-manifests.mjs` 重生成后再用 `--check` 核对。
怎么验收：验收范围是验收 1，本任务单独可判，回放见验收 1 全文。
证据：类型与落点见卡末「证据」字段，证明 N-003、N-009、N-010、N-011 与 AC-ROUTE-002。
下游（含何时停）：任务 2 取本任务的子锚写根方法和三表；
判据出现第二份即停并改成指针；附件未登记就停，不先引用。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-ROUTE-002；N-003、N-009、N-010、N-011；
  工作包 1 D-1 至 D-4；FR-ROUTE-013、FR-ROUTE-019、FR-ROUTE-020、FR-ROUTE-021；
  AC-ROUTE-002。N-004 那一半归任务 2。
- **输入**：本任务只改文字与登记，无新增运行行为。
  P1/T001 交回根入口当前字节；真实原需与真实原答由 lead 从恢复 004、005 提供，
  本任务实施前复读。consumer 是拆包者与独立方法读者；首改前交，缺件回原提供者。
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`、
  `skills/task-breakdown/references/逐需求五问审查表.md`、
  `skills/task-breakdown/references/拆包第0至9条正反例.md`、
  `skills/task-breakdown/skill-bundle.json`、`skills/catalog.yaml`、
  `docs/architecture/move-map.json`、`repo-skills.manifest.json`；
  符号是锚 `breakdown-method`、`intent-translation`、`breakdown-package`、
  `breakdown-phase`、`breakdown-task`、`frontmatter-consumption`；
  N/A — 非代码文字与登记；owner 是 P2 唯一方法写主。
- **动作**：先修第零条三处错（标题、段号、翻译判据与四行展示），
  再加三型表（含拆分单位、拆并判据与不可拆反例）与五个子锚、第 1 至 9 条三件式，
  再新增反例附件，最后同步四处登记；
  开发范围就是本字段这七条路径，改到能照着走完一型为止；
  三个既有锚字面与第零至九条顺序不动。
- **使用场景**：`task-breakdown 拆包者`｜拿到真实用户类型、要切包或切 Phase 的那一刻｜
  `skills/task-breakdown/SKILL.md#breakdown-method` 与本次真实需求原件｜
  看到三型各有可回读的拆法、每步有完成状态与失败信号、切片带消费者与验法｜
  不写前置编排那一层，也不改轻档与 normal、planning 两份 SKILL.md。
- **输出 / 失败**：正文可照着走完一型；失败信号是判据指向不存在的标题或错段号、
  三型同一套拆法、复述被判通过；附件未登记时登记集合与目录不一致。
- **边界 / 禁止改动**：`workflows/make-decision/flows/small/` 两文件字节与同输入内部结果；
  `skills/task-breakdown/references/问题陈述模板.md` 他人 dirty；
  normal 与 planning 两份 SKILL.md；现冻结测试与评分本体；`spec.md`、`decision-log.md`。
- **依赖**：P1/T001
- **测试层级 / 技能**：接线合同面与文档语义面；主测试方法 backend-testing 的
  「行为测试与证伪」；公开命令为下字段，语义面是同真输入的三型完整消费。
  页面、网络、数据库面不适用：本任务没有这些交付与副作用。
- **场景 / 夹具或服务**：本任务只改文字与登记，无新增运行行为；正例是同一份真实需求与原答。
  反向用例六类：换词、抽象词、丢假设、错确认、判据两处、附件未登记；
  副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由「附件先落、登记未同步」的单点状态产生，
  不是 setup 或收集失败；既有 8 项在改前本来通过，归因写在这里。
- **RED 目标失败**：ORACLE-FLOW-STEPS（INTENT 面）。
  断言 A6：「catalog／reuse／bundle 三处登记合规」里
  「bundle 文件集合＝目录内实际 .md 集合」一条在附件已落、bundle 未同步时不成立；
  改前状态本来通过，因此 RED 由该单点改动产生并如实记归因。
- **RED 证据**：理由是本任务只改文字与登记、无新增运行行为；RED 由单点负控产生：
  先落附件、不同步 bundle，跑同一命令即 A6 红，复放三步写在这里。
  风险为接手者误把只有标题的拆法表当成可照着走完的方法。
  客观替代为独立读者按第零至九条真走三型，并重放 A6 与 A8 的接线断言。
  判据看三型产物与登记集合是否各自对得上。
- **GREEN 判定器**：ORACLE-FLOW-STEPS（INTENT 面）。
  同命令 8 项全过，且独立读者按改后正文走完三型、各交出带消费者与验法的切片；
  反向行为分开算：删掉附件登记由 A6 当场红；删三型表任一行由独立读者按语义判失败，
  不拿 A6 冒充三型表的机器负控。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` 第一条 `doc` 行，落点 `AC-ROUTE-002/doc-1/`，含 `consumer-run/`。
- **覆盖上限**：只证拆包正文可照着走完三型与登记一致；
  不证前置编排单一出处、检查器行为、provider 可用与用户未来效果。
- **停止 / 恢复**：判据出第二份即停改指针；附件未登记即停，不先引用；
  缺真实原需或原答回原提供者 `plan-input-audit`；共享冲突回 P1 与 lead。
- **完成**：前置（不作完成条件）：七条路径正文与登记可回读，门禁命令有真实输出。
  完成条件（只写效果）：独立读者按第零至九条走完普通、复杂、规划三型，三型产物各带结果、消费者与验法，
  四行展示有来源、原句与白话，附件反例被判出；语义未判记 `incomplete`。

### 任务 2：前置编排只有一处，三型照它调用

为什么做：包级判据与前置编排在根方法与三份步骤表里各有一份正文。
改一处另一处仍是旧义，三型调用也没有共同的到达条件。
谁在什么时候用：`make-decision 主持者`，要组织翻译、调研、拆包与派发的那一刻。
真实输入：`skills/task-breakdown/SKILL.md` 的 `frontmatter-consumption` 子锚
与 `workflows/make-decision/SKILL.md`、三份 `steps.json` 的当前字节。
交付什么：根方法只留对共享子锚的调用与返回原件；三表按同一到达条件消费；
根表翻译步不再挂未取得型逻辑槽，改挂 `decision_log_section` 指 `decision-log.md#原始需求`。
失败信号：任一处仍留一份完整编排；只加指针而旧正文照留；
根表第 2 步键集变化，或把父级逻辑槽改名当作已完成；
两表仍留旧节名，或接线断言 A2、A5 被改绿。
A2 还要求入口文件里提到 task-breakdown 的行都必须带
`skills/task-breakdown/SKILL.md#breakdown-method` 整串锚与「必须按」，不许软措辞。
不做什么：不改步骤编号与步数、不改第五与第十四确认语义、不新增确认点或字段；
不改 normal 与 planning 两份 SKILL.md；不碰检查器（任务 3）。
前置：任务 1 交回五个子锚与三型表正文；P1 交回三份步骤表当前字节。
怎么做：先读 `frontmatter-consumption` 的到达条件。原需逐条翻译及真答→
本题调研原答及结果→分型大纲、覆盖与依赖→原方向审供件与真实结果消费。
再把根方法与三表中同一编排的正文改成对该子锚的调用与返回原件，
保留路线身份、真实确认点与实际审查角色。
要收的正文有具名落点：`workflows/make-decision/SKILL.md:19` 是唯一调用句，保留；
`:201` 那句「粒度直接用 phase-template 的拆／并判据」改指 `#breakdown-package`；
`:189-200` 的需求编号、工作包四样与覆盖表归它自己，不动；
其它重复只出现在「到达条件」这类句子上，实施者按「只留调用与返回原件」逐句改，
并在交付说明里列出实际改动的行区间，供验收 2 逐条核。
到达条件链补「派发」一段：按类型派 spec-maker、task-maker、decision-maker，
派错接收角色不算消费；派发判据也只指同一子锚。
同段顺手把 `:205` 的「第 5 段」改指第 4 段（`decision-log.md:109`），不改其它段。
根表第 2 步只把 `completion_evidence` 第三项的 kind 与路径换成
`decision_log_section` 与 `decision-log.md#原始需求`，键集不变；带锚才会要求该节非空，
`readDeclaredEvidence` 已注册该 kind。同一步 `observable_result` 里指向
`facts.jsonl#breakdown-method` 的那半句改成指向新证据，只改这一句，
不改该步的结果、回复要求与其它句子。
normal 与 planning 的翻译步 `observable_result` 里那半句
「翻译对照的列与判据只在 `skills/decision-maker/templates/package-context.md`
的「原始需求翻译契约」一节」改成真实标题「原件指针与一句意图」
（两份表都在 `:27`）；声明路径与研究前顺序原样保留。
轻档 `flows/small/steps.json:27` 是同一句，但轻档受保护，本卡不改，写进残留。执行者要实际读方向审终态与有效处置再派发；
准备好材料、空 finding 或启动成功都不是审查结果。
怎么验收：验收范围是验收 2，本任务单独可判，回放见验收 2 全文。
证据：类型与落点见卡末「证据」字段，证明 N-004、N-009 与 AC-ROUTE-002。
下游（含何时停）：任务 3 取本任务定下的三来源翻译步身份；
编排出现第二份即停并改成调用；结果未回就派发时停该前置。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-ROUTE-002；N-004、N-009、N-010；工作包 2 D-1 至 D-5、
  工作包 1 D-1；FR-ROUTE-014、FR-ROUTE-019、FR-ROUTE-020；AC-ROUTE-002。
  N-003 与四行展示归任务 1；N-010 在本卡只覆盖拆包正文与根方法两份。
- **输入**：任务 1 交回的 `frontmatter-consumption` 子锚与正文当前字节；
  P1/T001 交回的三份步骤表当前字节与方向审真实结果。
  consumer 是 make-decision 主持者、三型接收角色与任务 3；首改前交。
- **文件 / 符号**：`workflows/make-decision/SKILL.md`、
  `workflows/make-decision/steps.json`、
  `workflows/make-decision/flows/normal/steps.json`、
  `workflows/make-decision/flows/planning/steps.json`；
  符号是 `outline-hypothesis-talk`、`outline-hypothesis`、`direction-outline` 三个翻译步
  与 `completion_evidence`、`decision-log.md#原始需求`；N/A — 非代码文字与步骤声明；
  owner 是 P2 唯一方法写主。
- **动作**：只改这三处调用与一处证据槽。开发范围是这四条路径：
  根方法正文的重复编排改成子锚调用，三表按同一到达条件消费，
  根表第 2 步第三项换成 `decision_log_section`／`decision-log.md#原始需求`（键集不变），
  同一步 `observable_result` 里「本步 completion_evidence 的 facts.jsonl#breakdown-method
  只作缺件报告」那半句同步改指新证据，不留指向已移除槽的说明；
  不改步数、步骤号、确认语义与 normal、planning 两份 SKILL.md。
- **使用场景**：`make-decision 主持者`｜要组织翻译、调研、拆包与派发的那一刻｜
  `workflows/make-decision/SKILL.md` 与 `skills/task-breakdown/SKILL.md`
  的 `frontmatter-consumption` 子锚当前字节｜
  看到编排只在一处、三型照它调用并读了真实方向审结果才派发｜
  不改步数与确认语义，也不碰检查器。
- **输出 / 失败**：三型从同一子锚拿到达条件，根表翻译步挂真实可读证据；
  失败信号是任一处仍留完整编排、只加指针而旧正文照留、键集变化。
- **边界 / 禁止改动**：步数与步骤号；第五与第十四确认语义；
  normal 与 planning 两份 SKILL.md；轻档两文件；检查器与冻结评分。
- **依赖**：T001
- **测试层级 / 技能**：接线合同面与流程语义面；主测试方法 backend-testing 的
  「行为测试与证伪」；公开命令为下字段，语义面是执行者按改后方法走一次前置。
  页面、网络、数据库面不适用。
- **场景 / 夹具或服务**：正例是按到达条件走完一次前置。
  反向用例五类：保留旧编排、只加指针、键集变化、结果未回就派发、派错接收角色；
  副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；本任务的行为断言改前本来通过，
  归因写明「本来就通过」；RED 由上面那条单点负控产生，不是改前自有红。
- **RED 目标失败**：ORACLE-FLOW-STEPS（FRONTMATTER 面）。
  单点负控：删掉任一 `steps.json` 翻译步的 `skill` 字段后，
  `tests/contract/task-breakdown-wiring.test.mjs` 的 A5（三个根表）
  或 A3（三份流程）必红；这两条是唯一读步骤表接线的断言。
  `workflows/make-decision/SKILL.md` 的正文去重没有现成断言，
  由验收 2 的回放判，不由 A2 或 A4 代判，它们只核入口指针集合。
- **RED 证据**：理由是本任务只改方法文字与步骤声明、无新增运行行为；
  RED 由单点负控产生：删掉任一 `steps.json` 翻译步的 `skill` 后跑同一命令，
  A3 或 A5 红；复放顺序是先跑绿、删字段、再跑红。
  风险为主持者误把「只加了一个指针」当成编排已单家。
  客观替代为独立执行者按改后方法走一次前置，并重放 A3、A5、A2 的接线断言。
  判据看两处是否还各有一份可分别改动的定义。
- **GREEN 判定器**：ORACLE-FLOW-STEPS（FRONTMATTER 面）。
  同命令全过，执行者按改后方法走完前置：原需与真答先到、分型大纲与覆盖再出、
  方向审真实结果到手后才派发；反向行为：结果未回就派发或派错角色时该次判失败。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` `doc-2` 行，落点 `AC-ROUTE-002/doc-2/`，含 `consumer-run/`。
- **覆盖上限**：只证编排单家与三型调用可读；
  不证拆包正文可走完、检查器行为、专业研究规则与真实方向审质量。
- **停止 / 恢复**：编排出现第二份即停改调用；结果未回就派发时停该前置；
  步骤选择不符回原 flow owner；共享冲突回 P1 与 lead。
- **完成**：前置（不作完成条件）：四条路径正文与门禁命令有真实输出。
  完成条件（只写效果）：独立执行者按改后方法把普通、复杂、规划三型各走一次前置，
  从同一处解释成功、未确认与缺源后的下一动作，三型派给对应接收角色，旧正文不再可分别改动；
  语义未判记 `incomplete`。

### 任务 3：三来源翻译步的缺声明与缺本次读取分别具名

为什么做：检查器现在只在单步出口认声明，整段与取卡看不出「声明在、本次读取不在」。
声明坏例删掉翻译步 `skill` 后仍 `ok=true` 并回退到流程方法；
读取坏例整段没有 `skill_binding` 报错。两种情况都被报成完成。
谁在什么时候用：`make-decision 主持者`，要判翻译步是否真读了本次方法的那一刻。
真实输入：`tools/cli/check-stage-steps.mjs` 当前字节、
三份步骤表当前字节，与任务根 578 的两条具名 RED。
交付什么：显式 `stage=make-decision` 且来源是根表、normal 表或 planning 表时，
翻译步的缺声明与缺本次读取分别进既有 `errors` 与 `skill_binding` 投影；
其余阶段、轻档整段与非翻译步保持原报告语义；本卡只对这三来源的翻译步要求两种读法都具名，
取卡在这三步不再免本次读取回执，影响面写在残余。
失败信号：把 `enforceSkillBinding` 全阶段置真；把新检查扩到 build-plan、build-prd 或轻档；
一条回执要求所有步骤匹配；已有 producer 完成原件时把该步投影成 `completed`。
不做什么：不改冻结评分本体、断言与 `22f` 脚本；不新增回执参数、持久对象或第二套清理器。
前置：任务 2 交回三来源翻译步身份与三表当前字节。
怎么做：先读 `readDeclaredEvidence`（`:377`）与整段投影（`:2138`）两条路径。
只在 `skillDeclarationGaps` 之后、`steps.map` 语义提前返回之前插入三个来源的窄分支：
声明缺失时具名该步，回执缺失时具名该步，两者都进既有错误集合与同一返回投影。
复用同一次当前绑定结果，不用整段旧开关一关就跳过 `skillLoadFor`。
已有 producer 完成原件不豁免本次缺声明或缺读取，不投影 `completed`。
`--current-read-receipt` 只绑定该翻译步，不要求其它步骤同时匹配；
`small` 按其原输入与完整内部结果作同尺对照，不进入这张新增义务矩阵。
build-plan 与 build-prd 的原声明、取卡与指定单步校验原样保留。
怎么验收：验收范围是验收 3 与验收 4，本任务单独可判，回放见两条验收全文。
证据：类型与落点见卡末「证据」字段，证明 N-004、N-009 与 AC-ROUTE-002。
下游（含何时停）：P3 接本任务的投影与错误面；后续 reader 作者接材料识别。
整段总退非零时不以「恢复后必为零」作判据；误伤他步即停并收窄。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-ROUTE-002；N-004、N-009；工作包 1 D-3；
  FR-ROUTE-014、FR-ROUTE-019；AC-ROUTE-002。N-010 在本卡只由 T001（拆包正文）
  与 T002（根方法）两份承接，其余十二份归 P3 起的单元技能。
- **输入**：任务 2 交回的三来源翻译步身份与三表当前字节；
  原独立测试 owner 交只读冻结评分源与真实实施 `sourceRoot`；
  运行时须设 `WORKFLOWHUB_T002_SOURCE_ROOT` 指向实施 W，
  且该 W 是有 `main` 与可达基线提交的 git 仓，否则测试导入失败；
  物化、依赖与禁写隔离由测试提供者在首个产品 hunk 前交，不由实施者改评分。
  consumer 是整段与取卡两个读口及 P3。
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs`；
  符号是 `runStageStepsCheck`、`designatedSkillFor`、`skillDeclarationGaps`、
  `skillLoadFor`、`readDeclaredEvidence`、`skill_binding`；
  冻结消费件 `tests/contract/intent-breakdown-consumption.test.mjs` 只读，不创建、不改；
  owner 是 P2 唯一实施者。
- **动作**：只在整段与取卡两处加三来源窄分支：缺声明具名、缺本次读取具名，
  两者都进既有 `errors` 与 `skill_binding` 投影；
  开发范围是这一条路径的一段分支，保轻档、build-plan、build-prd 与非翻译步原行为；
  不改评分本体与断言。
- **使用场景**：`make-decision 主持者`｜要判翻译步有没有真读本次方法的那一刻｜
  `tools/cli/check-stage-steps.mjs` 与三份 `steps.json` 当前字节｜
  看到缺声明与缺本次读取分别具名、恢复后只消对应错误｜
  不把新检查扩到其它阶段或轻档。
- **输出 / 失败**：两处读口分别报缺声明与缺本次读取，投影不出现 `completed`；
  失败信号是全阶段置真、一条回执匹配所有步骤、或已有 producer 完成即投影完成。
- **边界 / 禁止改动**：冻结评分本体与断言；轻档两文件；build-plan 与 build-prd 原校验；
  其它阶段的整段报告语义；`runtime/` 全目录。
- **依赖**：T002
- **测试层级 / 技能**：公开 CLI 与供件拒绝面加语义消费面；
  主测试方法 backend-testing 的「行为测试与证伪」；公开命令为下字段。
  页面、网络、数据库面不适用。
- **场景 / 夹具或服务**：正例是从公开入口取整段、单步与取卡。
  反向用例六类：删 `skill`、保 `skill` 删本次回执、错任务、错步骤、错锚、旧回执；
  正控是其它必需供件齐备且真实读取有效时该步可 `completed`；
  副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test` 加冻结评分文件名：
  `tests/contract/intent-breakdown-consumption.test.mjs`
  （在物化目录、设 `WORKFLOWHUB_T002_SOURCE_ROOT` 后运行；
  由原独立测试提供者在首个产品 hunk 前物化；当前 W 内没有该文件）
- **预期退出码**：RED nonzero; GREEN 0；只有具名目标断言才算 RED；
  真实整段有其它旧缺项时仍保其非零，不把整段总退当本任务结果。
- **RED 目标失败**：ORACLE-FLOW-STEPS（READING 面）。
  578 的两条具名断言：「whole normal report names missing current translation read」
  与「normal Card rejects a missing translation declaration」；
  第二条在删掉翻译步 `skill` 后仍 `ok=true` 并回退，直接失败。
- **RED 证据**：任务根 `quality/tests/` 的
  `2026-11-30-578-test-preparation-t002-revised-binding-red.json` 与同名 `.output`，
  2026-11-30 由原独立双轴确认；`579` 是同一 219 行字节的传输件，
  不是第二 oracle。
  风险为实施者误把「声明在场」当成翻译步已完成，或把 producer 完成件当成读取已发生。
  客观替代为在物化目录重放 578 的两条具名断言，并由独立测试者核 579 的同一 SHA。
  判据是两条断言各自具名失败、恢复后只消对应错误。
  其余来源、轻档、恢复与完整语义仍 `incomplete`。
- **GREEN 判定器**：ORACLE-FLOW-STEPS（READING 面）。
  同一断言绿：缺声明与缺本次读取分别具名，恢复同一条件后只消对应错误；
  故意再删一条供件仍具名拒绝；机器通过不替语义。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` `behavior-3` 与 `behavior-4` 行，落点 `AC-ROUTE-002/behavior-3/`
  与 `AC-ROUTE-002/behavior-4/`。
- **覆盖上限**：只证三来源翻译步的两种缺失在整段与取卡两种读法下分别具名；
  取卡在这三步新增的本次读取义务是相对现契约的收窄，影响面写在残余；
  不证三型完整消费、方法是否真能走完、provider 可用与用户未来效果。
- **停止 / 恢复**：作用域误伤轻档或他步时原开发者撤受影响 hunk 并保旧失败；
  一个回执被要求匹配所有步即停并收窄到该步；
  原独立测试者按同输入定向复验；环境或收集失败另归因，不改 oracle 求绿。
- **完成**：前置（不作完成条件）：分支落盘、门禁命令在物化目录有真实输出。
  完成条件（只写效果）：两个坏例分别具名且不报完成，正控恢复后该面回读通过；
  语义与完整矩阵未执行的层记 `incomplete` 并写 owner。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，拿改完的方法或检查器与真实输入，
按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
四次回放各出各的原件：三型消费、前置编排、缺声明与缺读取、完成态各一次，互不代替。
每条 AC 只留一类证据、证明同一批需求、落一个目录。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交十条标题或最终切片、没有完整产物与下一首动作；
只写「已确认」而没有本次读取；拿上一轮原件顶这一轮。
即使命令退 0、字段都在，仍判对应面没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是 `.md` 与步骤表、检查器，仓库根无 `apps/` 目录（`ls -d apps` 退出 1，2026-12-01 实读）。

<a id="ac-route-002-replay"></a>

### 验收 1：AC-ROUTE-002 三型各被独立读者真消费一次，切片能接下一动作

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p2-breakdown-reader` 没写本卡、没参与任务 1 实施。
  两个隔离作者各跑同一份真实需求，普通、复杂、规划三型各走一次：
  `p2-reader-old` 只拿改前字节，改前字节按开工就绪表当次捕获的
  `shasum -a 256` 校验，来源是 `git show <改前基线>:skills/task-breakdown/SKILL.md`
  与改前的四份附件（`存在性判据.md`、`根因影响验收清单.md`、`问题陈述模板.md`、
  `逐需求五问审查表.md`）；回放发生在提交之后时改用开工就绪表捕获的改前副本，
  保证 `p2-reader-old` 读到的是真改前字节，不是改后的同一份字节。
  `p2-reader-new` 拿改完的 `skills/task-breakdown/SKILL.md` 与改后五份附件
  （上述四份加新增的 `拆包第0至9条正反例.md`）当前字节。
  两人互不看产物、不给现成包设计，各按第零至九条走三型。
  再由同一读者把 `p2-reader-new` 的三份切片分别交给下一角色。
- **测试数据从哪来**：任务根 `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 取其原需与原意；
  005 原件在同任务根 `quality/evidence/build-plan/source-recovery/` 的
  `2026-11-30-005-original-interaction-and-intent-confirmation.json`，取 seq2020；
  这一条按原定计划取，中间被确认的完整译文未取得，见「什么条件停手」；
  R-006 两侧消息在同一目录 004 的 `events[7]` 与 `events[8]`（seq911、920）。
  受控类型身份由测试者现场写明，不伪造三次用户选择。
- **怎样算通过**：`p2-reader-old` 的中断点与靠猜位置**必须真实存在并被逐条记下**
  （改前第零条指向不存在的标题、段号指错、没有三型表，正常结果就是中断或猜）；
  不要求旧版走通，要求旧版的中断/靠猜位置被如实记录。
  `p2-reader-new` 的三种型中断点均为空，且三型产物与旧版对照可逐条说明：
  新版在首动作、顺序、输出与恢复上不再跳步、不再靠猜（N-010 的原话）；
  只比行数、字数或关键词不判通过。
  新版的每型产物逐条指出第零至九条实际产出了什么、下一条怎么用；
  用户展示四行按任务 1 写死的行名与顺序（需求、来源、原句、意图翻译）逐行可核，
  独立读者不靠内部编号也能复述谁在什么场景受损。
  `consumer-run/` 里三份切片各被下一角色接下，并写清他据它做了什么、产物落在哪；
  只接一份或只写「已接手」不算三型都被消费。
  坏例：把翻译换成「优化流程、提升质量」，或用未解释的内部编号替换白话；
  只写假设不写会推翻它的事；未确认却仍往下走。
  三种坏例读者都必须判失败；被判通过即本条不通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` 第一条 `doc` 行，落点 `AC-ROUTE-002/doc-1/`，含 `consumer-run/`。
- **谁判**：`p2-outcome-judge`，未参与写卡与实施的独立判者；
  只读上述原件、三型完整产物与两版对照记录，判这份证据能否证明
  N-003、N-009、N-010、N-011 被实现；N-010 的改前/改后对照只由本条判，不推给其它条。
- **什么条件停手**：缺真实原需或原答只停该条语义面，回原提供者 `plan-input-audit`；
  R-006 中间被确认的实际译文未取得时，该面记 `incomplete`，恢复条件是原 owner
  交回完整原文与对应邻答，不重问已答、不扫私会话。
  两条反假绿线：命令退 0 但输出为空即停，拿旧一轮证据顶这一轮即停。
- **证明哪几条需求**：N-003、N-009、N-010、N-011、FR-ROUTE-013、FR-ROUTE-019、
  FR-ROUTE-020、FR-ROUTE-021、AC-ROUTE-002。

### 验收 2：AC-ROUTE-002 前置编排只在一处，三型照它调用并读了真实方向审结果

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p2-frontmatter-operator` 是 make-decision 主持者，没写本卡、没参与任务 2 实施。
  在本阶段最后变更落盘后，他只拿 `workflows/make-decision/SKILL.md`
  与三份 `steps.json` 的当前字节，按到达条件分别走普通、复杂、规划三型各一次：
  原需与真答→本题调研→分型大纲与覆盖→方向审供件与结果消费→按类型派发。
  每型各留一份记录：命中的共享子锚、方向审终态原件、派给的接收角色与产物落点。
  同一输入下再用开工就绪表捕获的改前根方法与改前三表跑一次同一前置（改前副本，
  不用提交后的 HEAD），逐条比较首动作、顺序、输出与恢复，判 N-010 说的
  「不再跳步、不再靠猜」在这份被重写的根方法上成立。
- **测试数据从哪来**：`workflows/make-decision/SKILL.md` 与
  `workflows/make-decision/steps.json`、`flows/normal/steps.json`、
  `flows/planning/steps.json` 的当前字节；
  真实方向审终态取任务根 `quality/reviews/` 下当次原件；
  形状对照用任务根 `quality/evidence/build-plan/phase-design/P2/` 的
  `2026-11-30-024-recovered-original-managed-terminal.json`。
  反向用例只在他自己的受控副本里删一行调用或改回旧正文。
- **怎样算通过**：`quality/evidence/build-code/P2/acceptance/AC-ROUTE-002/doc-2/`
  的本次使用记录中断点为空；三型各有一条记录，且三条记录的派发接收角色分别是
  spec-maker、task-maker、decision-maker 中与实际类型相符的那一个，派错即该型不通过；
  他能在同一处解释成功、未确认与缺源之后各自下一步做什么，
  并指出根方法与三表里不再有第二份可分别改动的编排定义；
  改前/改后的对照差异逐条写出（哪一步在前、哪一步不再靠猜），不写「已变薄」这类结论。
  方向审结果没到手就不派发，派错接收角色时能自己停下；
  派发判据能指回同一子锚，根方法与三表没有第二份。
  normal 与 planning 两份表 `:27` 的旧节名已改成「原件指针与一句意图」，
  由他当场打开两份表字节读回，不靠命令命中。
  同目录的下游接受记录要写清下一角色拿这次切片做了什么、产物落在哪；
  被下游接受才算通过，被退回算不通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` 第二条 `doc` 行，落点 `AC-ROUTE-002/doc-2/`，含 `consumer-run/`。
- **谁判**：`p2-outcome-judge`，同一判者，各次回放互不可见；
  只读原件、四条路径正文与改前/改后对照记录，判这份证据能否证明
  N-004 与 N-010 在根方法这一份上被实现。
- **什么条件停手**：编排仍有第二份时停该处改动回本卡写主；
  结果未回就派发或派错角色时只停该前置面；缺真实方向审结果回原 owner，
  不拿「材料准备好」或「空 finding」当审查结果。
- **证明哪几条需求**：N-004、N-009、N-010、FR-ROUTE-014、FR-ROUTE-019、
  FR-ROUTE-020、AC-ROUTE-002。

### 验收 3：AC-ROUTE-002 三来源翻译步的缺声明与缺本次读取分别具名

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p2-reading-replayer` 没写本卡、没参与任务 3 实施。
  在本阶段最后变更落盘后，他只拿 `tools/cli/check-stage-steps.mjs` 当前字节、
  三份步骤表与物化后的冻结评分源，按矩阵从公开入口逐格做：
  来源取根表、normal 表、planning 表三行；读法取整段（不带 `--step` 与 `--card`）
  与取卡（带 `--step=2 --card`）两列；每格三种条件各一次：
  删翻译步 `skill`、保 `skill` 只删本次读取回执、恢复两件。
  每格留一份原始输出，共 18 次运行；不得用 normal 的两条断言外推另外两来源。
  第十九次在物化目录跑冻结评分：`WORKFLOWHUB_T002_SOURCE_ROOT` 指向本次实施 W，
  该 W 须是有 `main` 与可达基线提交的 git 仓；不设该变量会回落到测试文件所在仓，
  用副 W 或 578 旧 main 冒 GREEN 一律不认。
- **测试数据从哪来**：公开入口是
  `node tools/cli/check-stage-steps.mjs --stage=make-decision`（整段）与
  `--step=2 --card`（取卡），三来源分别是根表 `workflows/make-decision/steps.json`、
  `flows/normal/steps.json`、`flows/planning/steps.json` 的第 2 步；
  冻结评分源按任务根 `quality/evidence/build-plan/worktree-consolidation/` 的
  `2026-12-01-009-s-preserved-source-and-reconstruction-index.json`
  与同任务根 `quality/tests/` 的 579 传输件物化；
  路线来自受控明确选择；错任务、错步骤、错锚与旧回执沿原校验拒绝；
  `small` 用同一原输入单列原行为对照。
- **怎样算通过**：18 次 `node tools/cli/check-stage-steps.mjs` 运行各留原始输出；
  每一格里缺声明与缺本次读取分别具名（整段与取卡在本卡后都要求两者各自点名），
  两者都不投影 `completed`；恢复同一条件后只消对应错误，其它旧缺项照报。
  第十九次运行里同一目标断言 RED 非零、GREEN 0；十八次公开入口运行只判具名错误。
  整段总退仍非零时不以「恢复后必为零」作判据；把非目标失败称 RED 即本条不通过。
  **18 份原始输出不是终点，必须被下游真用一次**：下游是 `p3-kernel-consumer`，
  P3 共用内核里把三来源翻译步的具名缺口接进错误面与状态投影的那位接线读者；
  他在「P3 第一次把这三来源的缺口接进内核错误集合」那一刻拿这 18 份输出做事，
  动作是三件真实产出，不是打开读一遍：
  ①按 18 格各自的具名错误写成三来源（根表／normal／planning）× 两读法（整段／取卡）的
  九格缺口矩阵，每格写「缺声明」与「缺本次读取」分别被点名的错误原文行；
  报不出具名缺口的格要写成具名阻断，不许留空、不许用「此格无需」代替；
  ②据该矩阵在 P3 的缺口投影里落**一处真实改动**（哪一格缺哪一种、由哪条规则产出），
  并把同一份输入在改动前后的输出各留一份作对照；
  ③把矩阵里任何一格报不出具名缺口的情形写成具名阻断，点名 owner 与恢复条件，交 P3 写主。
  三件产物落在 `AC-ROUTE-002/behavior-3/consumer-run/`：
  `gap-matrix.md`、`projection-change.diff` 与改前改后两份原始输出、`blockers.md`。
  失败条件（任一成立即本条不通过）：下游拿不到这 18 份（缺一份或目录不可读）；
  拿得到但矩阵有格填不出具名缺口；`projection-change.diff` 不存在、只改注释或未落实际规则；
  或下一段（P3 的错误面）实际没消费这份矩阵——P3 交回件里指不出它读了矩阵哪一格、
  据它改了哪行。只核「18 份都在」「每份都有错误名」不判通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` `behavior-3` 行，落点 `AC-ROUTE-002/behavior-3/`，含 `consumer-run/`。
- **谁判**：`p2-outcome-judge`，同一判者，各格回放互不可见；
  只读原始输出与 578、579 两条原件，判这份证据能否证明 N-004、N-009 的技术子条件。
- **什么条件停手**：误伤轻档或其它阶段时撤受影响 hunk，保旧失败与前写者字节；
  一个回执被要求匹配所有步骤即停；某一来源或某一读法整列报不出具名错误即停，
  不拿另一列的结果补；环境或导入失败另归因，不改 oracle 求绿。
  两条反假绿线同上。
- **证明哪几条需求**：N-004、N-009、FR-ROUTE-014、FR-ROUTE-019、AC-ROUTE-002。

### 验收 4：AC-ROUTE-002 翻译步的完成态不被 producer 完成原件冒名

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p2-reading-replayer` 在同一物化输入上做第四次回放，不回退前一版（本回放覆盖验收 3 与验收 4 两个面）。
  先从正控起步：该步 producer 声明已完成、供件齐备、本次读取回执有效，两种读法都应为 `completed`。
  再在正控上分别只改一处，各做一次：
  一是保留声明与 producer 完成件、只删本次读取回执；二是保留 producer 完成件与回执、只删声明。
  两种读法（整段与取卡）各跑这两次，共四次。
- **测试数据从哪来**：三份步骤表与物化评分源同验收 3；
  producer 完成原件用受控副本构造，原任务事实只读，不写生产目录。
- **怎样算通过**：五份原始返回（一次正控、两次负控 × 两种读法）都收在
  `quality/evidence/build-code/P2/acceptance/AC-ROUTE-002/behavior-4/`；
  正控那次该步为 `completed`；只删回执那两次只点名缺本次读取、不误报缺声明；
  只删声明那两次只点名缺声明、不误报缺读取；三个负控都不出现 `completed`，
  并保留原 `basis` 与历史原件。
  正控是其它必需供件齐备且当前读取有效时该步可为 `completed`；
  正控本来未完成或 producer 依据不可得时，该面记 `incomplete` 并写 owner，
  不拿 producer 缺件造成的未完成冒充「实际读取拒绝」的证明。
  **五份原始返回也不是终点，必须被下游真用一次**：下游是 `p3-completion-projection-reader`，
  P3 共用内核里把「缺声明」与「缺本次读取」两种缺口并进同一状态投影的那位接线读者；
  他在「P3 第一次定这两条缺口各投影成什么状态」那一刻拿这五次返回做事，
  动作是三件真实产出：
  ①据正控与四个负控，写出「缺声明 → 哪个状态」「缺本次读取 → 哪个状态」的判定表，
  每格引一条这次运行的原始输出行号作依据，不许只写结论；
  ②据该表在 P3 的投影实现里落**一处真实改动**并留 `projection-change.diff`，
  再用同一组五次输入各跑一次，改前改后各留一份原始输出；
  ③点名任何一格无法由这五次返回判定的情形（例如正控本身没到 `completed`），
  写 owner 与恢复条件，不许拿推断补。
  三件落在 `AC-ROUTE-002/behavior-4/consumer-run/`：
  `projection-table.md`、`projection-change.diff` 与改前改后两套原始输出、`residual.md`。
  失败条件（任一成立即本条不通过）：下游拿不到这五份；判定表有一格引不出具体输出行；
  `projection-change.diff` 不在、只改注释或没落实际判定；或下一段实际没消费——
  P3 交回件里指不出它读了判定表哪一格、据它改了哪行。
  只核「五份齐」「正控 completed、负控不出现 completed」不判通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/index.json` 的
  `AC-ROUTE-002` `behavior-4` 行，落点 `AC-ROUTE-002/behavior-4/`，含 `consumer-run/`。
- **谁判**：`p2-outcome-judge`，同一判者，各面回放互不可见；
  只读两种读法的原始返回与 578 原件，判完成态是否被冒名。
- **什么条件停手**：正控取不到时停该面并记 `incomplete`；
  投影出现 `completed` 即判本条不通过，保原输出；不改 `22f` 本体、断言或 Gate。
- **证明哪几条需求**：N-009、FR-ROUTE-019、AC-ROUTE-002。
  N-010 的改前改后对照只在验收 1，本条不代它判。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡，测试计划独立自派并已读回原件；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，
  原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行，共享入口要与 P1 实际字节对齐。
  P1 交回后，本卡实施可与 P3 的设计并行，只共用只读真件，写集不重叠。
  任务 1 与任务 2 同写拆包锚与根方法，串行；任务 3 可与只读复核并行。
- **未来两层怎么派**：方法消费与行为回放均由产物作者按
  `skills/wh-review/SKILL.md#author-review-dispatch` 同批发给独立同源角色与外源 bundle，
  互不读对方或其它 provider 的发现。预算只读
  `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不在本卡重抄人数或 provider 上限。
- **超过预算写理由**：若某条回放因真实变更需要重开一轮，由 lead 按内核 R1 判并写理由与
  原 owner；本卡不设全仓轮次上限。
- **审查轮次**：四次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；
  修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。

### 冻结评分与合法外源入口谁交？

冻结评分源是 13887 字节的 `tests/contract/intent-breakdown-consumption.test.mjs`，
sha256=`22f488079af0cddd40f49dce9fac280f2f7a7bf2b95b9fed1e7c1727f3468163`。
它现在只以 009 索引的 `source_items[1]` 与 579 的完整 diff（219 行）保管，
不是可直接交给 `node --test` 的执行件（2026-12-02 实读）。
物化归原独立测试提供者与 lead 接续指派的测试 owner：
在 W 的 `tests` 之外、现 `createTrackedTempDir` 管理的 owner scratch 按同一相对布局供名，
以 `flag:'wx'`、`mode:0o600` 独占创建，核字节数与上述 SHA，用完回收。
该层外源入口当前没有已注册的合法 unit；缺口保持未决，四件写在这里：
现在是 0 个已注册 unit；谁补是本卡规划审查接线 owner，须在派发前交回真实 caller、
注册 stage 与材料边界；补不上时停在该层外源，同源全文审继续；例外由 lead 书面授权。
未交回时同源全文审可继续，外源按「未派／接口未决」记，不写成「已尝试且不可用」。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P1
- **消费者**：P3共用内核作者、后续材料兼容与普通/规划文件链作者、未来build-code执行者
- **gate_cmd**：node tools/cli/check-stage-steps.mjs
  --stage=make-decision --step=2 --card
  其余参数原样取「怎么验证？」第三条命令；两个绝对路径过长，只在那里写全
- **oracle**：ORACLE-FLOW-STEPS
- **evidence_path**：planned:
  `quality/evidence/build-code/P2/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：真确认缺失只停依赖轴；共享冲突回 lead 与原 writer；轻档差异先撤相关 hunk；
  缺合法外源只保该次未派发，不改已恢复执行事实，不冒质量通过。
- **覆盖 AC**：AC-ROUTE-002
- **测试变更请求**：TCR-P2-001——`tests/contract/four-skill-wiring.test.mjs` 的「证据形态合法」期望由
  「必须有 `task_original_ref`＋`facts.jsonl#…` 逻辑槽」改为「逻辑槽或已登记 kind 的具名具体原件至少一条」；
  判据是先实读证明该槽按路径/锚打不开（`P2/tcr/2026-12-03-001-fake-slot-real-read.md`），
  改前 7 pass/1 fail、改后 8 pass/0 fail（`P2/tcr/tcr-before.*`、`tcr-after.*`），oracle 身份不变、生产实现零改动；
  独立 TCR 审查见 `P2/tcr/2026-12-03-002-tcr-independent-review.md` 与 `2026-12-03-004-tcr-recheck.md`（定向复审）。
- **Done**：前置（不作完成条件）：索引、卡与当前入口投影可读。
  完成条件（只写效果）：独立判者据完整原件确认真实意图、三型消费、共享定义单家与四行展示，
  缺声明与缺本次读取分开拒绝，各坏例与恢复成立，finding 已处置。
  本设计不填未来产品完成；异源审查本轮有真实记录，其中一路 provider 失败按原事实保真，
  旧一轮 wrapper 保存缺口按上述恢复原件保真。
- **AC-ROUTE-002**：`incomplete` `quality/evidence/build-code/P2/acceptance/AC-ROUTE-002/judge-summary.md`
  独立判者 p2-outcome-judge 四面判读：doc-1 `incomplete`、doc-2 `incomplete`、behavior-3 `deferred`、behavior-4 `incomplete`；
  四面 verdict 各在 `acceptance/AC-ROUTE-002/<面>/verdict.md`，索引 `acceptance/index.json`。
  四条子面档位见索引：doc-1/doc-2 `incomplete`（独立判者未派出、无下游接受）；
  behavior-3 `deferred`（18 格机械面成立，consumer-run 等 P3）；behavior-4 `incomplete`（受控正控成立，生产正控缺、consumer-run 等 P3）。
  已知红：`four-skill-wiring` 的「证据形态合法」因根表第 2 步换证据种类变红，owner 是该冻结契约用例写主。

## 附录：追踪与编号怎样对应？

每个当前来源都到同一完整任务与唯一验收，反向每项增量也有其原需。

| Source | FR | AC | Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-ROUTE-002；N-003；恢复 004 seq592 第 3 条 | FR-ROUTE-013 | AC-ROUTE-002 | T001 | ORACLE-FLOW-STEPS |
| CARD-ROUTE-001；N-004；恢复 004 seq592 第 4 条 | FR-ROUTE-014 | AC-ROUTE-002 | T002 | ORACLE-FLOW-STEPS |
| CARD-ROUTE-002；N-009；模型 945 完整提案→真实 user952 指代接受 | FR-ROUTE-019 | AC-ROUTE-002 | T001、T003 | ORACLE-FLOW-STEPS |
| CARD-ROUTE-002；N-010；恢复 004 seq753/863/879/1808 | FR-ROUTE-020 | AC-ROUTE-002 | T001、T002 | ORACLE-FLOW-STEPS |
| CARD-ROUTE-002；N-011；恢复 004 seq753/799/863/879/887/911/920 | FR-ROUTE-021 | AC-ROUTE-002 | T001 | ORACLE-FLOW-STEPS |

| 正文编号 | 机器编号 |
| --- | --- |
| 任务 1 | T001 |
| 任务 2 | T002 |
| 任务 3 | T003 |
| 验收 1 至 4 | AC-ROUTE-002 |
| 阶段二 | P2 |
