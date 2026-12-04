# 功能规格：任务入口、逐包交付与成本可读

本规格供Phase设计者、实施者和独立验收者使用。
它把已确认方向转为产品行为、全局设计与唯一验收条款。
本阶段终点是下一位能据真实源设计十九项计划，不是实施完成。
状态：规格作者成稿；正式Phase以实际索引为准，独立质量不由本作者代签。

## 材料导航：先读哪里？

先读一页结果和产品旅程，再按当前工作读全局设计与附录。
本导航是可再生提示，不是第二份进度或需求权威。

| 读者的动作 | 阅读位置 | 时点 |
| --- | --- | --- |
| 理解目标 | 一页看懂、为什么做、需求正文 | 接手时 |
| 写Phase | 阶段大纲、实现设计、Appendix A | 写卡前 |
| 实施与验收 | 本Phase卡、全局设计、同号条款 | 计划获准后 |
| 核覆盖 | 追踪、Appendix B、原始来源 | 独立审查/收口 |
| 打开来源原件 | 原件基准的短号表 | 要核对来源时 |

## 这是什么，给谁用？

这是让命令行AI助手按用户路线交出可接手结果的一次方法与接线改造。
主持人要选路线，单元作者要交完整文件，下一位要知道第一步和失败恢复。
收口者要从真账解释花在哪里、哪些动作可省及代价。
Phase是一份可独立实施验收的计划；oracle是判断真实结果的依据。
spec是功能规格，prd是产品需求文档，task是独立任务文件，index是导航索引。
AI指人工智能助手，AC指验收条款，FR指功能需求；机器ID只用于追踪。
caller是调用者，consumer是下一消费者，writer是唯一执笔，producer是原产出方。
CLI是命令行入口，API是调用接口，UI是页面界面；其他字段含义在机器区解释。
目标沿[当前日志](decision-log.md#2-需求与确认)
和[父PRD](../archive/delivery-quality-reform-20261121/prd.md)。
父PRD任务七第1024—1150行仍是目标来源，本规格不重作方向决定。

## 一页看懂：谁要什么结果，怎么算通过？

人选路线，执行者先确认具体意图，再逐包交文件与真实质量原件。
普通交spec增量、独立Phase和索引行；规划交prd增量、独立task和覆盖行。
复杂仍走build-plan再build-code，小改动内部行为本次保持。
各结果在所属Phase首判，最后只核最终装配并汇合既有结论。
通过、失败与证据的唯一正文在Appendix A。

## 为什么做，给谁用？

现规则经常能查到，却让下一位跨节拼顺序、猜路径或到最后才拿文件。
入口虽有四档，仍以自动推荐主导；任务写法夹在prd，规格设计写法分散。
读器按旧标题可能误判新材料，成本账缺逐行读回出口，失败缺接管点。
逐包研究与原处置在任务库decision-maker各包目录，本规格消费已核结论。

### 两层文件审分别看什么？

本包审看四件：意图/边界/非目标/验收落到正文，下一位能首改并验证，
与已完包接口/共享事实不冲突，以及每条验收有失败、反例和可读原件。
整体审看五件：源需求全覆盖、跨包一事一值、依赖无环无孤儿、
任取一张卡能执行，以及原需到规格/任务/验收的链不断。
读相关接口和共享正文，只有声明清单时明确不能发现未声明冲突。

本包审由未写本包、也未审包卡的新同源实例一人审，异源至多一人补盲。
两路可用时同时发，彼此不看发现，只读不改；作者/主会话不兼独立裁判。
一次即结论，阻塞由原作者同会话改、同审者只复验受影响面一次。
非阻塞建议记录，不追复看；复验仍阻塞就保未收敛、原owner和恢复条件。
本包未收敛不先产下一依赖包，整体未收敛不进最终确认。
整体审另起未写任何包且未参加本包审的同源实例，异源至多一人。
整体只核跨包，不重审所有卡正文；改判据回原决定人，写冲突回派发者。

普通第六步、规划第八步保原detail对象——完整decision-log中的方案/任务卡。
同一步可派整体文件审，但原件和结论分开，不冒detail可选附件装下全部文件。
复杂不加这两层；普通/规划不增步骤或确认点，只改正文及原续步条件。
原seq3106要求合理走完整流程，上述细节来自包十二第14—99行已定设计。

### 用户怎样走完一次任务？

开工者给目标和真实条件，在make-decision选四档之一。
拆包者读一手源、翻具体意图、消费真实答复，再按类型拆包。
普通每包收敛后由spec-maker交文件并审文件。
规划先确认地图，同一执笔逐包交任务文件，再审任务文件。
两类全包齐后核跨包关系，保原最终确认位置与真实答复。
复杂继续当前规划和后续实施；遇阻按现四类恢复，收口读账和真交接。

### 有哪些状态与边界情况？

默认是草稿；未选路线、未答影响结果的问题就保未选与待答。
空输入、缺来源、空正文、断指针分别显露原缺项，不返回默认成功。
读取或等待中保同一作业和原路径，事件到达才续依赖工作。
取消和超时保信号、原命令和失败，时间流逝不代表同意。
同文件多人写回派发者定唯一写主，其余独立工作继续。
权限、无效输入和不存在资源按不可重试失败停原路径，恢复后回同入口。
provider不可用保unavailable，安全规划继续；缺质量不宣称完成。
本轮没有页面/前端交付，浏览器加载、视觉和viewport状态不适用。

## 每条需求要让谁看到什么？

正文按读者问题解释行为，内部追踪集中在附录和机器区。
每条需求先给一段使用场景：谁、什么时刻、手里有什么真实输入、看到什么变化。
写卡的作者把本段四格抄进卡里的使用场景，再按追踪表找自己那张卡承接的条目。
唯一原需分母来自当前日志第35—62行，不用旧二十二条覆盖表代替。

### 需求 1：人工选择路线

开工者提供目标、真实宿主条件和风险，由人选四档；现入口事实只供人参考。
接手者读取真实选择进入现方法；未答保未选，不用耗时或失败次数代人改级。

- **谁**：`make-decision 开工者`，带真实任务走进入口的那个人。
- **什么时刻**：入口问「选四档」那一刻，先看现入口事实再回答。
- **手里有什么**：`workflows/make-decision/SKILL.md#入口路由`
  与本次目标的宿主条件、风险原件。
- **看到什么变化**：日志的级别与路线节写出人选的一档；
  未答时该节仍是未选，不会自动补成推荐档。

### 需求 2：路线真正改变执行

接手者从已选路线进入真实首动作；同标题的单点可逆与跨层迁移可选择不同路线。
移去实际调用只留级别字段时，要能指出没有消费路线。
身份/规模与任务性质分别据真实材料和人的原答说明；
性质只人写既有执行首行及来源，不增枚举或自动分类器。
新功能先追真实调用/数据形状，故障先原入口稳定复现再缩输入，
重构先固定旧行为再迁caller。
四组真实输入与错首动作观察沿下方「路线与性质首动作怎样分别观察？」协议；
规划只计划，轻档只由观察者记录，不添内部义务。

- **谁**：`make-decision 接手者`，拿到已选路线继续执行的人。
- **什么时刻**：读完级别与路线节、打开所选 flow 的第一个动作之前。
- **手里有什么**：
  `specs/delivery-quality-routing-cost-20261130/decision-log.md#2-需求与确认`
  与所选 flow 的 `SKILL.md`。
- **看到什么变化**：首动作落在所选方法上，两路走出不同首动作；
  两路总走同一路或只剩级别字段，即判没有消费路线。

### 需求 3：成本账能解释可省动作

阶段收口者读真账的活动、等待和窗口状态；可省动作给重复两头原件和下次代价。
缺列保原值和提供者；无提交窗口不推节省金额。
只有提出返工因果主张才需同条件单动作真实对照；
缺则假设、反例推翻改因，连续任务保口径且单窗不外推。

- **谁**：`stage-reflection 收口者`，阶段末记成本的那个主会话。
- **什么时刻**：收口第三步记完成本、`measure-main-agent-cost.mjs` 记账之后。
- **手里有什么**：任务根 `main-agent-cost.md` 的新增数据行
  与可省动作两头的重复原件。
- **看到什么变化**：账上活动、等待、窗口三项可读，可省动作给出下次代价；
  缺列时保原值与提供者，无提交窗口不写节省金额。

### 需求 4：遇阻有人接手

执行者保原错，沿现四类分诊：非阻塞换方法，用户独占阻塞由主会话问一次。
改验收回原决定人；严重风险等有权者；都写恢复点，其他安全工作继续。

- **谁**：`run-phase 执行者`，正在跑一个 Phase 的人。
- **什么时刻**：同一条失败反复、或一轮没有新事实之后的分诊时刻。
- **手里有什么**：`AGENTS.md` 的「什么时候停、什么时候问人」表
  与本次失败原件。
- **看到什么变化**：原错与恢复点写在同一处，非阻塞路径换方法继续；
  该停的路径停，改验收回原决定人。

### 需求 5：事件等待与唯一写主

派发者使独立读工作可并行，同文件由唯一写主串行；后写者重读当前字节。
等待外部结果靠同一作业的完成通知；空查、无结果续步或同文件并写要能暴露。

- **谁**：`派发主会话`，同时派出多个子代理的那个人。
- **什么时刻**：多个只读工作要并行、同一文件要落两个写者之前。
- **手里有什么**：`specs/delivery-quality-routing-cost-20261130/phases/index.md`
  与各卡声明的写入集。
- **看到什么变化**：同一文件只剩一个写主，后写者重读当前字节；
  空查、无结果续步或同文件并写被当场指出。

### 需求 6：先真跑通再进入实施

阶段主会话派首个Phase前以真实输入跑公开入口并观察副作用，再删除关键供件作对照。
安装、宿主调用与业务分别判；只import、mock或旧报告不能支持扩大权限或自动触发。

- **谁**：`build-code 阶段主会话`，派首个 Phase 前的那个人。
- **什么时刻**：派首个 Phase 之前。
- **手里有什么**：`workflows/build-code/SKILL.md` 的开工入口
  与本次真实输入、宿主原件。
- **看到什么变化**：公开入口真跑出副作用原件，删掉关键供件后对照失败；
  只 import、mock 或旧报告不足以扩大权限。

### 需求 7：估算有消费者，去重先核输入

计划作者保留原计划与验收读者使用的估算，执行预算仍为可选人读建议。
同命令、同输入、同观察范围才判重复；条件变化的合法复验及独立判断保留。

- **谁**：`spec-plan 作者`，写 Phase 卡与估算的人。
- **什么时刻**：写验收成本与派发预算那一刻。
- **手里有什么**：`skills/spec-plan/templates/phase-template.md` 的验收节
  与同命令、同输入的原件。
- **看到什么变化**：每条估算都点到真实读者；判重前先核输入，
  条件变化的复验与独立判断保留。

具名缺口记录：父 PRD 组 7 的「让研究与试跑合一次」子句不承接。

- 出处：`specs/archive/delivery-quality-reform-20261121/prd.md:1142`。
- 判断：该子句不在本任务 26 条原需分母内，26 条 FR 无对应条目（无对应 FR）。
- 处置：本任务不承接，不新增 AC、不改 AC 分母；不把它塞进任何 AC 的通过条件。
- 依据：用户 2026-12-02 决定（明确选「T3 方案 B：记父 PRD 组 7 该项不承接并由用户确认」）。
- owner 与恢复条件：后续若要纳入，由原需求 owner 补进转译件并同步分母；补进前本条保持不承接。

### 需求 8：复用原入口与事实底座

维护者经现七类公共行为、四条方法路线与原任务库完成改造。
不建调度器、预算硬门、第三套路线、第二进度权威或新许可链；不改审查强度。
「不改审查强度」指路线选择不改变审查的层数与面，不是禁止修 bug：合法修复与必要复验照做。
依据：用户 2026-12-02 决定（T2 方案 A：补进需求 8 与 AC-026 的失败条件）。

没有外部使用者：这是对维护者的负向约束，不产生用户可见的新行为。
会读到它的人：改方法或接线前查边界的那位维护者。
他在什么时候读到：决定新增机制之前，手里有 `CONSTITUTION.md` 的 F5、F8、F10、F11。
他据此判断：改造落在现七类公共行为与四条方法路线上，没有新增调度器或许可链，也没有改变审查的层数与面。

### 需求 9：普通任务不凭耗时被劝停

执行者遇持续失败先找新事实、改假设或换方法，原失败继续保留。
耗时本身不撤销授权，无新事实不是完成；只按真实分诊条件停相应路径。

- **谁**：`build-code 执行父代理`，跑普通任务的那个父代理。
- **什么时刻**：同一条失败反复、或已耗很久仍在同一路径时。
- **手里有什么**：当前 `task.json` 与 `facts.jsonl` 里的失败原件与已试方法。
- **看到什么变化**：先找新事实、改假设或换方法再继续，原失败仍保留；
  没有「超时即停」的结论，也没有把耗时当完成。

### 需求 10：统一入口一次交对应结果

新任务从make-decision进入；普通当包交实施文件，规划当包交独立任务。
复杂仍走build-plan再build-code；本任务不能借新普通/规划路线跳阶段。

- **谁**：`make-decision 入口的开工者`，第一次把新任务带进来的人。
- **什么时刻**：任务第一次进入流程、还没选路线时。
- **手里有什么**：`workflows/make-decision/SKILL.md` 的入口与本次任务原件。
- **看到什么变化**：普通当包交实施文件，规划当包交独立任务；
  复杂仍走 build-plan 再 build-code，没有绕开阶段的新入口。

### 需求 11：普通每包交实施文件

spec-maker消费已定包，先补spec需求、验收、追踪和设计，再交独立Phase与索引行。
下一位据三处文件找到首改和恢复；只有登记、草稿或index没有Phase不算交付。

- **谁**：`spec-maker 作者`，本任务新增的普通逐包交付单元，尚未落地。
- **什么时刻**：一个包在 decision-maker 收敛完、派发者把包交过来之后。
- **手里有什么**：`specs/delivery-quality-routing-cost-20261130/decision-log.md`
  的该包决定段与已定包的实源。
- **看到什么变化**：本包 spec 增量、独立 Phase 文件与索引行三处同时存在，
  下一位能据它们找到首改与恢复。

### 需求 12：规划每包交独立任务

task-maker同一执笔更新整体prd、一个任务一个文件和覆盖行。
首版地图给第一次确认，最终稿展示任务及地图差异给第二次确认；缺正文/覆盖保草稿。

- **谁**：`task-maker 作者`，规划包里同一执笔的人。
- **什么时刻**：首版地图确认之后、逐包写任务文件时。
- **手里有什么**：`workflows/make-decision/flows/planning/SKILL.md` 的确认位
  与 `workflows/build-prd/SKILL.md` 的同稿入口。
- **看到什么变化**：整体 prd 增量、一个任务一个文件、覆盖行三样齐；
  两次确认各有真实答复，缺正文或覆盖仍保草稿。

### 需求 13：分型拆包且只有一个标准家

拆包者按用户类型在task-breakdown取包、Phase或规划任务拆法。
切片有独立结果、实际消费者与验法；不按文件数或旧包号直接切Phase。

- **谁**：`task-breakdown 拆包者`，按用户类型切包的人。
- **什么时刻**：拿到真实用户类型、要切包或切 Phase 时。
- **手里有什么**：`skills/task-breakdown/SKILL.md#breakdown-method`
  与本次真实需求原件。
- **看到什么变化**：每个切片有独立结果、实际消费者与验法；
  没有按文件数或旧包号直接切 Phase。

### 需求 14：前置集中到拆包方法

make-decision调用task-breakdown组织翻译、调研、拆包、派发与方向审调度。
decision-maker只做已切单包收敛；各flow不能自写第二套判据。

- **谁**：`make-decision 主持者`，调用拆包方法组织前置的那个人。
- **什么时刻**：要组织翻译、调研、拆包、派发与方向审调度时。
- **手里有什么**：`skills/task-breakdown/SKILL.md#breakdown-method`
  与 `skills/decision-maker/SKILL.md` 的已切单包。
- **看到什么变化**：前置都在拆包方法里跑，decision-maker 只收敛已切单包；
  没有哪条 flow 另写第二套判据。

### 需求 15：spec及全局设计写法唯一

作者从spec-specify取得完整规格与全局设计标准，在同一spec写产品和四设计节。
Phase作者只取全局结论写局部增量；四空标题或回旧家猜判据不算新家可用。

- **谁**：`spec-specify 作者`，写完整规格与全局设计的人。
- **什么时刻**：要把已确认方向写成完整 spec 时。
- **手里有什么**：`skills/spec-specify/SKILL.md`
  与 `specs/delivery-quality-routing-cost-20261130/decision-log.md`。
- **看到什么变化**：同一份 spec 里有产品正文与四节全局设计；
  Phase 作者只取全局结论写局部增量。

### 需求 16：prd只管整体与导航

spec-prd供整体背景、目标、边界、共享定义、任务地图和覆盖写法。
细节从spec-task取；新prd不复制task正文，旧build-prd同稿形状继续消费同标准。

- **谁**：`spec-prd 作者`，写整体 prd 与任务地图的人。
- **什么时刻**：规划包要交整体 prd 与地图时。
- **手里有什么**：`skills/spec-prd/SKILL.md`
  与 `workflows/build-prd/SKILL.md` 的同稿入口。
- **看到什么变化**：prd 只有整体、边界、共享定义、地图与覆盖；
  细节仍从 task 取，旧 build-prd 同稿继续消费同一标准。

### 需求 17：Phase写法归spec-plan

phase-maker保八步入口、回读与编排，内容判据取spec-plan。
独立作者交可开工卡和导航；局部卡不复制全局设计，字段齐不代实质正文。

- **谁**：`phase-maker 作者`，按八步写独立 Phase 卡的人。
- **什么时刻**：把已定包写成可开工卡与索引行时。
- **手里有什么**：`skills/phase-maker/SKILL.md` 的八步
  与 `skills/spec-plan/SKILL.md` 的内容判据。
- **看到什么变化**：卡可开工、导航可读；局部卡不复制全局设计，
  字段齐也不代实质正文。

### 需求 18：五类材料分工，先读兼容

日志存原话/意图/决定，spec与prd存整体行为，Phase与task存执行细节。
原reader同时读旧材料与已定新标题/实质指针且报真缺项；第二趟模板删除仍延期。

- **谁**：`材料 reader 维护者`，改旧材料与新材料读口的人。
- **什么时刻**：新标题已定、旧材料还在被读的时候。
- **手里有什么**：`runtime/stage/stage-content-contracts.mjs`
  与 `runtime/task/final-chain-runner.mjs` 的现读口。
- **看到什么变化**：同一 reader 对旧材料与新指针都报真缺项；
  第二趟模板删除仍延期。

### 需求 19：第零至九条成为实际动作

拆包者先逐条具体翻译并消费真实确认，再走问题、存在、根因、影响、选项、验收与覆盖。
漏翻译、未确认或删除当前必需读取回执，要暴露缺项；不以事后facts摘要补当时执行。

- **谁**：`task-breakdown 拆包者`，逐条过第零至九条的人。
- **什么时刻**：拆包前逐条翻译、要消费真实确认那一步。
- **手里有什么**：`skills/task-breakdown/SKILL.md#breakdown-method`
  的第零至九条与真实答复原件。
- **看到什么变化**：逐条有具体翻译与已消费的确认；
  漏翻译、未确认或删掉必需读取回执都被点名。

### 需求 20：核心方法让新读者照着完成

各技能读者拿同一真实输入，按执行顺序交该技能的完整业务产物。
用改前改后隔离消费核首动作/顺序/输出/恢复；行数和关键词只报读数。

- **谁**：`独立方法读者`，没写过该技能、按改前改后各跑一遍的人。
- **什么时刻**：技能改写完成、要判它能不能照着做完时。
- **手里有什么**：改前与改后两份 `SKILL.md` 全文，以及同一份真实输入。
- **看到什么变化**：两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上；
  行数与关键词只作读数。

### 需求 21：意图翻译不是换词

翻译者解释谁在什么场景受损、为什么有、默认约束及命中原则，再用一句人话收口。
假设落到具体输入和推翻条件；只换词、抽象提升效率或丢假设都不能冒完成。

- **谁**：`task-breakdown 翻译者`，把原需翻成意图的人。
- **什么时刻**：把原需翻成意图那一步，写方案之前。
- **手里有什么**：原话与原答原件，以及
  `skills/task-breakdown/SKILL.md#breakdown-method` 的翻译判据。
- **看到什么变化**：翻译写清谁在什么场景受损、为什么有、默认约束与命中原则；
  假设落到具体输入与推翻条件。

### 需求 22：任务标准独立且旧入口能消费

spec-task承接独立结果、用户可见、前置供件、验收、风险和具体改动点。
先由现build-prd同作者在同prd消费，再交新规划文件链；新家未可读不先删旧家。

- **谁**：`spec-task 作者`，本任务新增的任务标准家，尚未落地。
- **什么时刻**：要先用旧 build-prd 同稿消费新标准、再交新规划文件链时。
- **手里有什么**：`workflows/build-prd/SKILL.md` 的同稿
  与 `skills/task-maker/SKILL.md#expand-task-section`。
- **看到什么变化**：同一标准被旧入口与新文件链各消费一次；
  新家不可读时不先删旧家。

### 需求 23：减少重复，审查两路并行

五支单元直接引用已知，已知错才展开；设计只写差异；卡成稿后同时发同源独立与异源。
不是设计与审查并行；无3KB硬帽；不同输入的复验和独立质量判断保留。

- **谁**：`五支单元作者`，decision-maker、spec-maker、task-maker、
  phase-maker、run-phase 之一。
- **什么时刻**：卡成稿、要发审查那一刻。
- **手里有什么**：`skills/wh-review/SKILL.md#author-review-dispatch` 与已写好的卡。
- **看到什么变化**：同源独立与异源两路同时发出，彼此不看发现；
  已知处只引用，设计只写差异。

### 需求 24：单元交付三件

五支单元在聊天贴适合本技能的方案卡，交真实审查原件和业务产物；贴卡不等确认。
十一格和日志十项仅decision-maker；取消卡版本指纹，保独立署名、真原件与失败。

- **谁**：`五支单元作者`，即需求 23 列出的五支之一。
- **什么时刻**：单元交付那一刻，聊天贴方案卡的同时。
- **手里有什么**：`skills/wh-review/SKILL.md` 与本次业务产物原件。
- **看到什么变化**：聊天里有方案卡、真实审查原件与业务产物三件；
  贴卡不等确认，也不代独立质量。

### 需求 25：两类型都有两层文件审

普通和规划作者落完文件后审本包，全包齐再核跨包关系；阻塞回同一作者。
普通看spec/Phase/index，规划看prd/task/覆盖；detail和分节审不能冒业务文件审。

- **谁**：`普通或规划文件作者`，spec-maker 与 task-maker 之一。
- **什么时刻**：本包文件落完、全包齐要核跨包关系时。
- **手里有什么**：`skills/wh-review/SKILL.md` 的合同与三处文件
  （spec、Phase、index 或 prd、task、覆盖）。
- **看到什么变化**：本包结论与跨包结论各有独立原件；阻塞回同一作者。

### 需求 26：核对按类型读正确对象

复杂核spec/Phase，普通再核逐包索引，规划核prd/独立任务/覆盖；共用原来源与无源增量判法。
规划缺task不能因无Phase跳过；旧判词与实际报告consumer保留。

- **谁**：`spec-analyze 核对者`，收口前按类型核材料的人。
- **什么时刻**：收口前按任务类型核材料时。
- **手里有什么**：`skills/spec-analyze/SKILL.md` 与三类真实材料。
- **看到什么变化**：复杂核 spec 与 Phase，普通再核逐包索引，
  规划核 prd、独立任务与覆盖；规划缺 task 不被跳过。

## 做成什么样？

验收在实际交付处首判，详细条件只在Appendix A。
各需求段已点实际角色、动作与反例，需求到阶段追踪集中列对应条款。
入口、拆包、共用规则分别看验收一至三。
各作者和两条文件链看验收四至十一，业务文件审与分型核对看十二至十四。
读账、复盘、失败、等待、开工、执行和交接看十五至二十二。
最终装配、轻档、估算去重和整体边界看二十三至二十六。

## 打算怎么做？

复用四路、原作者和原证据底座，补缺少的任务标准与逐包编排。

### 哪些直接复用，哪些必须补？

入口事实沿entry-evaluation，改由人选并让实际caller消费。
拆包沿现第零至九条，补分型、具体翻译和实际读回接线。
spec-specify、spec-plan、spec-prd各留唯一写法；phase-maker保入口。
spec-task承接当前没有等价家的任务细节；spec-maker编排普通逐包交付。
删前者会让任务标准仍夹在prd，删后者会让普通逐包交付缺实际caller。
不另造prd-maker，不把产物作者职责塞回decision-maker。
业务文件审复用独立子代理，不新增provider轨；成本读原账，等待用宿主事件。
没有当前消费者的机制不建，逐项删除测试映射见追踪表的原需。

### 本次明确不做什么？

不交页面或原型、不改small内部行为、不建设调度器/硬预算门/第三套路线。
不重审make-decision，不补历史共同批次，不以辅助记录缺失冻结全部规划。
不改历史、生产实现或Phase卡；这些是本轮spec作者边界，不是未来获准实施范围。
不补任务八发布启用结论；包六第二趟删除和包七旧工具缺陷各保原owner。
来源分别为四档/轻档原答、父PRD1082—1084、当前任务授权及原包延期决定。

### 五类文件怎样分工与迁移？

原话/意图/决定归日志；整体行为归spec或prd；执行细节归Phase或task。
index只导航，AC正文只在本spec附录，不在Phase复制一套。
本次仍按当前模板保spec阶段大纲和全局边界，不先删模板等新读器。
先读兼容，再在新家可读时改指针；第二趟删旧模板仍延期。
pre/archive只读，新规范用P1/T1，现机器和历史编号不批量改名。
取消卡版本绑定不取消索引写集摘要、原件身份或安全I/O保护。

## 阶段大纲：几个阶段，各交什么？

用户已采纳十九项；下表只是设计导航，正式卡以实际索引内文件为准。
唯一选择来自build-plan/014-accepted-nineteen-outline，009补记供稳定编号。
合旧八与十一、十五与十九、十七与十八；其余独立，不偷换合十二与十三。
旧八有真实build-prd消费者，合并是用户选择同域交付，不是技术必合。
不单列第零Phase，本任务没有需要独立交付的统一测试服务准备。

| 阶段 | 独立交付给下游 | 真实前置/共享写序 | 首判 |
| --- | --- | --- | --- |
| 阶段 1：人工选择被真实使用 | 路线原件与实际首动作 | 无；共享根入口先写 | 验收 1、24 |
| 阶段 2：先确认具体意图再拆包 | 唯一标准与实际拆包供件 | 阶段一 | 验收 2 |
| 阶段 3：新规与现consumer一致 | 内核/实源索引/四入口/取消指纹及四支最小消费 | 阶段二 | 验收 3 |
| 阶段 4：包作者按一条顺序交结果 | decision-maker最终方法与真实单包 | 阶段二、三 | 验收 4 |
| 阶段 5：问清真未定轴交真答复 | Talk最终方法和原owner续步 | 阶段三 | 验收 5 |
| 阶段 6：唯一标准交完整spec | spec-specify归口与最终中文方法 | 阶段三 | 验收 6 |
| 阶段 7：独立可执行Phase与导航 | spec-plan标准和phase-maker编排 | 阶段六、三 | 验收 7 |
| 阶段 8：原读器正确读取旧/新材料 | 首趟标题/实质兼容与两句搬位 | 阶段七；检查器在三之后 | 验收 8 |
| 阶段 9：旧入口用新标准，新规划交任务链 | 先旧入口任务标准；再新prd/task/覆盖双入口 | 阶段八、三；内部两任务各首判 | 验收 9、10 |
| 阶段 10：普通逐包交完整文件 | spec-maker及spec/Phase/index增量 | 阶段二、三、六、七、八、九；阶段九任务 2 共享交回后写 | 验收 11 |
| 阶段 11：普通文件逐包与整体审 | 本包结论及跨包结论 | 阶段十、三 | 验收 12 |
| 阶段 12：规划文件审不混分节审 | 新task对象两层审 | 阶段九；共享合同十一先写 | 验收 13 |
| 阶段 13：按类型核对正确材料 | spec-analyze分型及表达 | 阶段九真实规划件、三 | 验收 14 |
| 阶段 14：复盘走对模式，真账支持结论 | 成本、估算消费与复盘三模式 | 阶段七、八；成本后改表达 | 验收 15、16、25 |
| 阶段 15：失败有人接，等待按事件 | 四类分诊、事件和唯一写主 | 阶段三；build-code先写 | 验收 17、18 |
| 阶段 16：真跑通再实施，单元方法可执行 | build-code开工/收窄与run-phase最终方法 | 阶段十五、三；内部搬迁后表达消费 | 验收 19、20 |
| 阶段 17：接手者找到当前真交接 | stage-handoff最终发布/接手方法 | 阶段三；术语表十四后写 | 验收 21 |
| 阶段 18：日志真实来源不断链 | decision-log最终方法 | 阶段三、八、九、十；普通物对应消费前供，方法写序八→九→十八 | 验收 22 |
| 阶段 19：最终完整字节联合链与汇合 | 装载/普通规划两条新链＋复杂既有流程最终共享字节兼容回归；只消费沿途原判 | 以上供件齐；不改生产文件 | 验收 23、26 |

## 谁先谁后？

供件先于消费者，共享路径串行，不按旧包号造整包环。
根make-decision/check-stage-steps按阶段一、二、三、八交当前字节。
阶段三同批升内核v1.4.0、末尾加R10/R11/R12、接四入口版本及四支最小消费。
R6/R9无相反交付义务，后续全文改写不能替本阶段补接线。
阶段八先做不依赖未来task的标题与实质兼容，不指向不存在的新家。
两处纯指spec-task新家句放阶段九新家可读时同批改。
阶段九先旧build-prd同作者/同prd消费新标准，再新模板、登记和规划文件链。
阶段八在既有prdTaskSectionFact内承接三列地图与跨文件正文读取，以同内容受控格式首判兼容。
阶段九负责真实旧同稿与新文件两条独立producer链，以及两处spec-task新家句创建同批接用。
阶段八不等九整体，九不反过来作为八的整体前置。
阶段九与十的只读研究、输入整理和独立测试准备可并行；
未来共享实际写入按阶段九任务 1→阶段九任务 2→阶段十任务 1，
再沿阶段十→阶段十一现边执行。
阶段九任务 2 最后增量交完整七物/原保护/该版验证，
阶段十任务 1 首hunk前实际重读；阶段九根全文直供阶段十一，不扩阶段十根写集。
普通对象边界十一先写，十二后写同wh-review合同并保普通含义。
阶段十四的stage-reflection按该阶段任务 1→任务 3 同writer串行；
Phase模板七（P7 节序重排）→八（两句搬位）→九（纯指针迁移）→十四（只消费估算）；P8/P9/P14 各卡引这一句作唯一顺序。
spec-plan接六→七→九窄指针后，再由十四写估算，保前序已交归口与当前字节。
阶段十五同writer先交任务 1 失败段，再交任务 2 事件/共享段；
build-code按三→十五→十六接当前全件，run-phase按三→七→十六，P16首hunk前重读P7交回的run-phase增量。
AGENTS本阶段两Task同writer顺序交回，前写者只依实际路径供件认领，不替其它卡扩写集。
GLOSSARY同路径按六、十四、十七串行，不强造三个主体的业务依赖。
阶段十八普通来源首判接阶段十任务 1 的真实选择和同次三物，
只在对应类型消费前供；本方法写序仍八→九→十八。
阶段十任务 1 是业务供件依赖，不是日志方法前写者；
该边不要求当前设计等待未来业务，其它安全准备可继续。
每次后写者重读前写者当前字节；冲突回该路径writer和派发主会话。
测试 runner 按**文件所属 runner** 分写，不预设一个包管理器命令套全部（2026-12-04 修正：原写「所有卡一律 `pnpm exec vitest`」，但仓内契约测试有两套 runner，套错就跑不出真红）：
① **vitest 文件**（`import { describe, it, expect } from "vitest"`）：本树根 `pnpm exec vitest run <file> -t '<用例名>'`；
② **node:test 文件**（`from "node:test"`）：`node --test --test-name-pattern='<用例名>' <file>`——它用 Node 内置 runner，不是依赖，**不套包管理器**。
vitest 是共享依赖，由依赖 owner 在实施前按 `package.json` 与锁文件装好（`package.json` 的 `devDependencies` 已声明 `vitest: 2.1.9`）；缺 runner 时该面记 `unavailable` 并给 owner 与恢复条件，不指向兄弟检出、不写死绝对路径，也不拿环境失败冒目标 RED。
正式Phase设计最多同时五个，这是本次设计派发约束，不新增产品调度器。
主会话先为全部十九项准备来源充分的调研背景，再派第一批Phase设计作者。
每份背景带原需与意图、已定设计原件、现代码锚和前置供件，不只转抄大纲。
各Phase作者自派独立审查与测试，原件直接回该作者，由同一作者处置后交回。
每项设计完成后，在聊天交出人话方案卡，说明改什么、为什么、如何验与失败恢复。
本段只约束本轮设计派发，不改产品并发估算或任何原需求、来源和验收条款。

## 还有什么没定？

产品方向已有真实答复；十九张实际卡的Task已交回，业务执行原件仍待对应实施者与独立判者。
未决一：日志无ADR编号，仅包内D-n；方法owner统一producer读法，本作者不造ADR。
本规格绑定实际包锚/原D-n；该差异影响现方法ADR专用绑定的机械检查。
未决二：真实Task与完整写集已逐卡登记，完整计划仍由独立来源核；有效发现回原作者定向修。
未决三：阶段十四作者开工锁可读真账和重复两头ref；缺账换可取得真样本。
可优先读父PRD点名PaperBuilder真账；找不到保该项未证，不造账不提前采本任务末账。
未决四：原handoff-input仍exit1，历史共同batch缺同期证明，包二异源unavailable。
交接方法/检查器owner承接；不补旧batch不追签，真实已定选择可继续安全规划。
未决五：一次性草图三处登记与M06四处空/语义错指，仍是原总则维护者与fixture维护者配套待办。
原包八research U3、handoff H-2/H-5及最终配套保该归属；历史387只证完整规则字节可回读，
不证四处消费者已改指或已消费。恢复全文或改向真实完整来源的路径由原owner据源处理，
当前不据错误标签强建新home或扩P15写集，最终source核须显式保该未闭合义务。
未决六：[原日志包三未决项](decision-log.md#L246)仍把“旧phase-maker何时真删”交主会话，
触发点为build-plan步骤表重写时。
当前[build-plan步骤6](../../workflows/build-plan/steps.json#L121)
仍声明调用`skills/phase-maker/SKILL.md#八步`，是现存真实消费者；
内容判据归位与该入口退役不是同一动作。
本次十九Phase完整写集未含`workflows/build-plan/steps.json`，没有在此安排步骤表重写或立即删除该入口，
不能仅因当前stage名为build-plan就判原触发已到。
删除去向仍沿原主会话/原触发保留未决，由原owner届时核真实消费者与等价承接；不新增deadline、审批阶段或删除动作，也不据此宣布退役问题已解决。
这些限制不是新用户分歧，也不能由继续规划推导质量PASS。

## 实现设计（全局权威）

方案使用现方法、原材料读写和原任务事实，Phase只扩自己的执行差异。
以下四个标题保留机器合同原字面，属于问句标题规则的具名例外。

### 代码锚点

后续作者从真实caller进，先核方法声明，再核读写与失败分支。
首读路径为 `tools/cli/check-stage-steps.mjs`，入口符号是 `runStageStepsCheck`。
首阶段首改路径为 `workflows/make-decision/SKILL.md` 的入口路由与 `step-load-context`。
行位是2026-11-30、HEAD 165b422b的定位快照，会漂移；按符号/标题重定位。

| 已核路径与锚 | 当前事实 | 本次设计选择 |
| --- | --- | --- |
| [make-decision](../../workflows/make-decision/SKILL.md) 入口路由50—75 | 四路与七事实在，仍自动推荐 | 人选优先、真实caller消费，不新增分类器 |
| [task-breakdown](../../skills/task-breakdown/SKILL.md#breakdown-method) 28—88 | 第零至九条/翻译/覆盖在 | 补分型与实际供件，不造第二标准 |
| [unit-kernel](../../skills/unit-kernel/SKILL.md) 112—148 | 十一格与七节义务分散 | 新三条/归属/共用件/现四支同批闭合 |
| [task-maker](../../skills/task-maker/SKILL.md#expand-task-section) 73—103 | 同作者/同prd六字段与地图供件 | 任务标准先由旧入口消费，再新文件链 |
| [build-prd](../../workflows/build-prd/SKILL.md) 19、40 | 调task-maker，原两次内容调用合同 | 两入口一标准，不冒第三调用 |
| [normal](../../workflows/make-decision/flows/normal/SKILL.md) 61—79 | 第五步末次写材料，第六步detail | 插逐包交付和文件审，保澄清四段原义 |
| [planning](../../workflows/make-decision/flows/planning/SKILL.md) 59—99 | 日志任务卡后交build-prd | 原确认位展示新prd/task/覆盖；不实施 |
| [CLI](../../tools/cli/stage-runtime.mjs) stageRuntimeCliMain 2602—2661 | run:draft映射artifact，verify映射capture | 保七行为，复用安全I/O与真实命令原件 |
| [任务handle](../../runtime/task/task-handle.mjs) openTask/appendRecord/captureCommand | 认证身份、只追加原件 | 不绕安全API，不覆盖历史 |
| [材料合同](../../runtime/stage/stage-content-contracts.mjs) 1750—1789 | FR/AC声明与四设计节及Phase/Task追踪 | 真实声明，Task未有就报缺不伪造 |
| [终链reader](../../runtime/task/final-chain-runner.mjs) requiredHeadingsPresent 23—35 | 新旧标题组识别 | 窄扩已定标题/实质指针 |
| [基线reader](../../skills/spec-plan/scripts/build-decision-baseline.mjs) requirementHeading/rows | 原需/答复节取内容 | 新指针不误判空，真空不吞 |
| [步骤reader](../../tools/cli/check-stage-steps.mjs) 2790—2835 | 只定位prd任务卡和覆盖 | 阶段八同原reader接三列地图/跨文件正文，阶段九真producer独立消费 |

#### 通用概念导航由谁供件，谁维护？

planned NEW `skills/unit-kernel/references/pointer-index.md`，owner为共用内核维护者。
阶段三任务 1 同批登记现`skills/unit-kernel/skill-bundle.json`
与`docs/architecture/move-map.json`。
文件只给四列导航：概念名、权威文件与节名、什么时候读、谁是 owner；原规则正文留原权威。
原十三概念来自包十一设计第十节（原件表「包十一设计」行）和批次二D07原答，
具体供件与当前锚由[P3实际卡](phases/P3-kernel-consumers.md#通用概念索引怎样供下一位直接读取)承接，不以旧概念名删改当前规则。
另补“规格写法”行，供阶段六任务 1 在扩全局规格前读取；
这是技术派生导航，不冒用户原十三项。
该行指向`skills/spec-specify/SKILL.md#post-cohort-specification-contract`
与`#artifact-responsibility`，
两alias仍指同一中文职责正文，owner为spec-specify原方法维护者。
再补“阶段卡写法”技术派生导航，供阶段七任务 1 独立切任务和写完整Phase前读取，
不冒原十三项。
该行指`skills/spec-plan/SKILL.md#post-cohort-authoring-contract`
与`#task-graph-与-tracer-bullet`，
owner为spec-plan原方法维护者；P3与P7保两现alias及同一当前方法正文。
P6/P7/P9等后写者改权威标题或位置时，同一共享写主在本批同步导航并回读实际非空正文。
真实办事入口、模板和脚本仍保直接路径，不折进规则导航；完整标准不复制到索引。
不存在的锚、空标题或只命中catalog元数据均不作可用供件；缺项归该权威owner恢复。
导航正常读回及坏锚/空正文负例沿P3原`tests/contract/unit-kernel-wiring.test.mjs`窄增量。

新增建议路径为skills/spec-maker/SKILL.md与skill-bundle.json，
以及skills/spec-task/SKILL.md、skill-bundle.json和templates/task-template.md。
真实消费者分别是normal第四步启动/第五步同实例续写与task-maker双入口，owner分别是阶段十和九作者。
实现时在原catalog、workflow skill-deps、skill-bundle、move-map先登记再改caller。
没有这些消费者且等价承接已验时，原owner才退役相应方法，不留双版本长驻。

阶段十六任务 1 复用原run:draft与verify:execute，在独立授权的受控新task、
独立Git注册W及私有canonical storage内实际写读spec.md，不新增preflight命令。
派发者先完整读实际声明方法，以同请求缺件停派/恢复实发、真实宿主首派及child首读首改观察时序，不倒写既有派发历史。
P16活卡自身仅回填现build-code98—103既有规则锚/材料变更影响两行非评分事实；第五路径只保这义务，不作业务试写、移件、回退或幂等试验对象。
区外AC/oracle/门禁/Task/写集/依赖/原判词与业务验法只读；现材料入口没有两行物理权限检查，独立者须比完整前后字节，
计划要修回原build-plan作者。
受控首派源不可独立读回则该时序面incomplete，材料保存、metadata/cursor或手造回执不代真实首派；其它安全方法整理继续。
任务 2 随后接完整run-phase八步与最终全文消费，原步骤表/deps、runtime和CLI实现保持。
建议修改面还包括各Phase对应技能、原引用附件及流程的已声明段。
生产读口只动final-chain-runner、stage-runtime、check-stage-steps、
check-decision-log-chain与build-decision-baseline的命中分支。
check-phase-acceptance与stage-content-contracts现不需搬家，继续作为原合同消费。
原四模板不在首趟删除范围；phase-template只搬两句原字节和补已定估算说明。
flows/small全部文件与同输入内部结果、历史报告及原oracle属于保护面。
既有dirty问题陈述模板属于他人字节，精确认领新增量前不能整体覆盖。
精确逐文件路径与符号由Phase作者按当前字节填写，不凭本快照扩大写集。

### 接口与失败语义

边界是方法输入、业务文件与下一消费者，不引入新运行时状态机。
输入为原目标、真实条件和人选路线，输出为原日志级别节及实际首动作。
四类路线沿既有stage/public请求，不新增task/facts类型字段或进度对象。
作者消费已定包和实源，返回相应文件增量及原件ref。

普通链：已定包→FR/AC/全局设计增量→Phase→索引行→本包文件审→下一包。
normal4/5计划显式声明skill.file为skills/spec-maker/SKILL.md、
anchor为ordinary-package-work，
该HTML锚下有完整实质正文；沿现skillFileFor/declaredSkillRef读取，不改checker补绑。
仅normal4计划将旧固定清单槽换现kind=task_original_ref、uri_or_path=module-convergence，
并保facts项。
独立卡审者保存现human JSON真实读回；SM仅交原件ref，不直接import store、手写facts或自填receiptKind/degraded。
未来由合法make-decision阶段执行器沿stageRuntimeCliMain→runtime
facade→现verify/capture-tests，委托同Runner唯一私有writer。
在capture-tests参数校验后/capture前，仅canonical argv指向同Runner该writer时，
静态import其计划私有export validateBoundStepEvidenceInvocation作同parser只读预检；
认证taskPath/materialRoot、内外make-decision、真实node/模块和normal4声明须相配；
native capture仍实际spawn原CLI，不以预检或伪capture代记证。
现`runtime/interface/record-step-evidence.mjs`
的definition/main/parseArguments是唯一owner，
计划加直接执行guard避免静态import跑main；
实际CLI复用同parser后由原owner调用appendStepEvidence。
只在post且现level declared=true/value=normal、
step4及module-convergence/SM实质声明相配时读normal flow该步；不以目录/自报mode授权，
不要求其它全链环completed。
原root/其它stage/复杂读口保持，--check仅同source+slug；错task/stage/step/source/criteria、
缺真实stage及CAS冲突沿原错误，不能为记证补成功stage行。
机验仅核单链接/字段/commit、criteria_ref和reader-owner等声明一致性；字段相等不认证独立身份，
SM自签/冒独立由阶段执行器按真实派发/发送者/原件人读拒认。
独立来源缺失或不可核，不作独立通过，不能靠reader字符串相等补证；本桥不新增身份令牌、进度对象或许可。
--no-receipt仅真实human读回，readback/degraded在owner内构造；outer verify只证记证命令执行，
不冒inner业务program receipt，原dispatch/命令/时间/输出/gate及拒绝规则不放宽。
同source/slug仍原CAS/幂等，历史原件保；normal5仍spec.md/index/facts三槽，未全完成不预填整步completed，
桥与前置卡审不代P11文件审或完整业务。
阶段十任务 1 的完整写入集由原十九路径仅加此现私有writer一条成为二十，
完整集合与摘要见[P10当前卡](phases/P10-normal-spec-maker.md#机器字段校验器用人可跳过)及原索引，
不从Task局部路径重造集合。
真实模块consumer是stage-runtime捕获分支；原move-map登记职责/owner/consumer与删除条件，
新增实际静态import后复用现runner-release闭包，不改发布器。
未来须查实际release内容并从发布根跑[P10明确命令与正反](phases/P10-normal-spec-maker.md#阶段执行器用哪个现有命令)，
当前不冒桥/新私有export/独立业务已实现、已装载或已通过。
不改checker/store/task-handle本体，不增加七类public之外的动作、schema、字段或许可；受控技术case与真实独立来源分开判。
索引初始化一次，之后逐包补行保写入集，不以末次重渲染覆盖已交行。
每包即交文件与增量索引沿包四已定目标，替代p4早期“整任务末渲染”；旧派生字面须在真实来源范围内适用。
包四D-4/AC-4-02的“只加不改”不能在真实caller/专用产物冲突处，使普通仍假调用DM或保不适用的十一格/十项。
恢复004（原user592需求）明确普通改用SM；不把它谎称为D-4之后的新批准。
恢复002（原输出规范题答）中2621为user质疑、2633为model提案、2640为user A/A；
恢复003（最终说明与答复）中3895为model说明专用物只属DM，
3927为user任务级确认，非包四专项新答。
据[P10当前源适用说明](phases/P10-normal-spec-maker.md#包四旧保字面条款怎样服从真实来源)保未冲突的澄清顺序/四段、
未答不写、真实最终确认与其它路线保护；
原DL/包四设计/历史原件不改，冻结B5仍由独立合同owner作原窄TCR，原需不作作者自行改评分许可；不新增验收或虚构重新批准。
阶段十任务 1 计划在`tools/cli/stage-runtime.mjs`现artifact分支读取index前窄接普通Phase草稿。
只认post make-decision的当前日志级别与路线原事实，确认真实普通，不信调用者自报mode。
仅isPhaseMaterialFile认可的根内具名Phase可先存，再补真实索引行；不预造有效空行。
复用原phaseTaskProseGaps、ArtifactDir安全I/O及工作区身份；其它原允许面行为保持。
small、缺选择、非普通、pre/history及绝对/越界/别名/symlink仍拒该新增放行。
原reader继续报告未索引、缺Phase及未知FR/AC；草稿已写不代表三物齐全或业务完成。
material-workspace、ArtifactDir与原reader本体不改，不扩默认材料集合或公共行为。
七共享路径按阶段九任务 2→阶段十任务 1 实际交接：
`docs/architecture/move-map.json`、`repo-skills.manifest.json`、
`skills/catalog.yaml`、`skills/reuse-registry.md`、
`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`、
`tools/cli/stage-runtime.mjs`、`workflows/make-decision/skill-deps.yaml`。
前写者最后增量后交完整当前字节、实际差异、原保护和该版已测/未测原件；
阶段十任务 1 首hunk前全读，只加普通增量并保规划/旧面。
这条真实执行边进入原Task/Phase依赖，P11沿P10传递接P9根稿；缺件只停依赖调用，不新增锁、确认、平台或Task。
阶段十任务 1 另在`runtime/review/stage-materials.json`的现units登记真实spec-maker身份，
其`runtime/review/schemas/stage-materials.schema.json`
只追加同unitRule身份property/required。
复用现surface=`unit/card`、unit-card合同和原材料shape，不新增unit/spec-maker面。
现`skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/SKILL.md`与
`skills/wh-review/contracts/unit-card.md`只接该真实身份，既有builder不改。
新请求实用unit=spec-maker，不伪装phase-maker；
现`tests/contract/review-materials-contract.test.mjs`窄增消费。
此卡面只审实际聊天方案与原来源，不代阶段十一三物文件审，不新增provider轨或host配置。
协议只增第五执行技能，反思仍按“一个包”归类，不新增第四反思单元；登记尚未实施。
规划链：首版地图原答→同一执笔prd增量→独立task→覆盖→文件审。
原任务分节审与文件审各有对象、时点和结论，不合成一个虚构provider终态。
旧build-prd同稿六字段继续取新标准，保同作者与原两次内容调用。
阶段九计划新增`skills/spec-prd/templates/planning-prd-template.md`，与原同稿模板并存，
原`prd-template.md`保六字段、四行验收及旧UI形状，spec-prd沿实际入口选对应模板。
阶段九任务 2 生产链窄接`tools/cli/stage-runtime.mjs`现artifact允许面，
不改阶段八AC分母读口。
阶段八先交读取面，阶段九任务 2 后写同文件前重读并保其语义；
不据此改其它读器分支。
仅post的make-decision新增规划面，保现readTaskTypeFromDecisionLog明确“规划任务”的身份相容条件，
并且现runFinalChainCheck的level须declared=true且value=planning；
两者都满足才允许`prd.md`和根内具名`tasks/T<数字>-<任务名>.md`。
显式取当前认证taskPath、ArtifactDir.root材料根和实际workflowRoot，与普通面共用同一人选读口；不以任务类型、
目录或调用者自报mode代人选。
只消费该level及现来源限制，不要求其它全链环completed才存首稿；新增面保身份/产物相容及路径安全必要条件，原build-prd同稿guard保持，
类型并非人选的充分依据。
level及来源字节核验只读现结构声明，不认证答复出自人类；真实原答身份仍沿原件核，不新增身份认证器或许可点。
沿现levelInput/resolveLevel及readSource对原ref不可读、跨允许根同ref不同字节、声明hash不符及最新声明对应的已有处理，
不扩reader或字段。
levelInput未生产可选conflict/invalidatedByRisk位；任意多选未消歧、原答与DL语义冲突不宣称native自动检出，
回现来源owner读原答消歧，保未选/未验证。
缺身份/尚不相容、缺当前有效planning人选或实际选其它路线，只拒相关新增PRD/tasks并保目标外字节；旧DL/spec/Phase允许面沿原规则，
不扩成全部artifact拒绝面。
真实原答从普通改选规划时，原DL写手沿同一原答逐项重处理身份、旧问题与产物布局，保旧引用/原因/新落点，恢复相容后再保存新增面；不重新问路线、不由模型猜改身份、
不新建许可。
越界、别名、历史对象保原拒绝，不扩默认材料集合或build-plan写面。
不新增Task枚举、profile或routeflag；material-workspace与ArtifactDir本体保持。
新AND写面的完整SAVE正反矩阵与真实业务通过仍未取得；未来注册/生产实现尚未发生，现level读回或可保存不代表完整业务完成。
旧单SAVE621与原025/026只保当时type-only方案的历史RED，不当修后planning正例或新权威GREEN。
新合法身份/level/原ref正例及缺选、complex、未相容身份和现可识别来源错误负控，由原独立测试provider恢复供件；受控setup、
原生level读回或TCR预审均不冒实际应用、完整SAVE矩阵或业务已通过。
冻结评分与旧报告保持；若旧type-only预期同新目标不相容，交原独立TCR/来源决定者明判，不由实现者偷改评分或以改文冒测试已恢复。

真实跨模块caller是stageRuntimeCliMain→runtime facade→原delegate。
run:draft传name与原文字节路径，writeAtomic保护材料身份；成功只证保存。
verify:execute传argv或shell及slug，产cwd、exit/signal/timeout/raw和回执ref。
I/O经openTask绑定project/task；appendRecord创建唯一不可变原件。
跨边界校验归原owner，内部不重复校验，public不透传storage内部形状。

缺来源、空正文、真实失败和外部不可用各保原原因，不回退默认成功。
spec-task不可读时保旧模板，相关作者等原owner补源，不用记忆补判据。
文件审阻塞回同作者，方向/验收变化才交原决定人；建议保原件不追全范围复审。
同源独立对抗是主质量，异源按风险补盲；可用时卡成稿后同时派发。
有效单源发现保留，取消卡指纹不取消独立署名或真原件。
不新增document provider轨，detail仍消费完整decision-log。

本次无新数据库、网络协议、账号或服务，相关实体/集成接口不适用。
生命周期为当前材料可修、facts由原owner写、报告与历史不可变。
多文件保存不冒事务；半写显露具体缺项，回同writer补当前增量。
重放前读残留与完整字节，同事实复用原件，不追加镜像证据。

### 需求到阶段追踪

第一张表给全局需求与Phase设计归属，下方表只收按 Phase 合并的承接行。
各卡局部来源、功能与验收均取原作者真实交回；后续修复仍由原作者给出。
本表只列各 Phase 的真实承接（2026-12-02 起为二十个），不凭覆盖空缺补号或改首判对象。
P20 按用户同日「新建 P20 专管审查流程」决定新增：它承接 AC-ROUTE-012、AC-ROUTE-013，
但不首判——两条首判仍归 P11、P12；P21–P24 另立 AC-ROUTE-027…030，**分母 26→30**。
意图正本仍归每包原条目，本表不是另一意图总表。
Decision用当前日志工作包锚内“5.最终决定/D-n”，不把局部重复D号当全局ID。
N013是模型seq2397提案与用户2404确认，N014是用户2621、模型2633题面与用户2640选择。
N015原用户seq3106、N016原用户seq3141，
详见任务库source-recovery/001—005与006治理说明；不只靠派生U表摘要。
本规格不用U003/U005等旧摘要编号冒原话身份，Source列直接到实际恢复原件。
N009现补取得模型seq945完整题面→真实user seq952紧邻指代接受链；第零至九条的各条正文
仍读[现基线方法](../../skills/task-breakdown/SKILL.md#breakdown-method)28—93，
不把提案六个需求段冒十条方法。
945题面自称“五条”而原字节有六段，952沿该自称作指代接受，差异如实保留；
不能编用户逐项排除了哪段，或已逐条答复十条；945及其模型引语均不冒独立用户原话。
本轮补证002（原件表「补证002」行）在2026-11-30T19:06:40.083Z恢复该链，
原题面/答复时点分别为01:54:54.667Z/02:00:18.573Z（同日UTC），不是本轮执行证据。
旧001原件保持；独立用户逐字0—9原句仍未恢复，但“只有方法+定稿”现已不完整。
N010重述原要求和双版本实际执行分别见恢复004的seq753与1808。
原始开工与意图确认见恢复005的seq9/2020；恢复不是当时执行证据。

| Source | FR | AC | Phase | oracle | Decision/source_status |
| --- | --- | --- | --- | --- | --- |
| [当前日志R-001；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-001 | AC-ROUTE-001、AC-ROUTE-024 | P1；任务见该阶段卡 | ORACLE-FLOW-STEPS、ORACLE-LIGHT-MATERIALS | [工作包2](decision-log.md#工作包-2一个入口人工选类型)/5.最终决定/D-1/D-2/D-3/D-4 / current |
| [当前日志R-002；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-002 | AC-ROUTE-001 | P1；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包2](decision-log.md#工作包-2一个入口人工选类型)/5.最终决定/D-2/D-4 / current |
| [当前日志R-003；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-003 | AC-ROUTE-015 | P14；任务见该阶段卡 | ORACLE-P2-COST | [工作包7](decision-log.md#工作包-7成本账可读估算只留有人读的)/5.最终决定/D-1/D-4 / current |
| [当前日志R-004；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-004 | AC-ROUTE-017 | P15；任务见该阶段卡 | ORACLE-AUTO-RECOVERY | [工作包8](decision-log.md#工作包-8卡住有去向等待不空转)/5.最终决定/D-1/D-3 / current |
| [当前日志R-005；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-005 | AC-ROUTE-018 | P15；任务见该阶段卡 | ORACLE-DISPATCH-QUALITY | [工作包8](decision-log.md#工作包-8卡住有去向等待不空转)/5.最终决定/D-2/D-4 / current |
| [当前日志R-006；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-006 | AC-ROUTE-019 | P16；任务见该阶段卡 | ORACLE-PHASE-READINESS | [工作包9](decision-log.md#工作包-9先跑通再扩自动化)/5.最终决定/D-1 / current |
| [当前日志R-007；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-007 | AC-ROUTE-025 | P14；任务见该阶段卡 | ORACLE-P7-GATE-EXIT | [工作包7](decision-log.md#工作包-7成本账可读估算只留有人读的)/5.最终决定/D-2/D-3 / current |
| [当前日志R-008；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-008 | AC-ROUTE-026 | P19；任务见该阶段卡 | ORACLE-FINAL-COVERAGE-SCAN | 日志跨包不建清单 / current |
| AC-ROUTE-027 | `ORACLE-P21-FOUR-ACTIONS`、`ORACLE-P21-PRODUCT-PATH`、`ORACLE-P21-ONE-FIELD-NAME`、`ORACLE-P21-SOURCE-STEP`、`ORACLE-P21-INTENT-GATE`、`ORACLE-P21-ONE-STEP-LIST`、`ORACLE-P21-SPEC-WRITER`、`ORACLE-P21-READER-SPLIT`、`ORACLE-P21-NO-RESIGN`、`ORACLE-P21-RECOMPUTE` | `tests/contract/p21-writing-skills-oracles.test.mjs`、`tests/contract/p4-unit-roles.test.mjs`、`tests/contract/p8-method-readback.test.mjs` | **11 个标签中 10 个已建断言（9 新建 + 1 原有）、1 个删掉**：9 个新建在 `tests/contract/p21-writing-skills-oracles.test.mjs`（每个 `it` 标题带标签，`pnpm exec vitest run` 9 条全绿）；`ORACLE-P21-PRODUCT-PATH` 原本就在 `tests/contract/p8-method-readback.test.mjs`；第 11 个是写卡时自造的名字、全仓 0 命中，已从卡上删除（不是补断言） | `pnpm exec vitest run tests/contract/p21-writing-skills-oracles.test.mjs` 退出 0（2026-12-04 实测 9 passed） | **已建 → 不再是缺口**：本行原写「实测只建了 1 个」，那是 2026-12-04 补断言之前的状态；同日下午 9 条已逐个写出并跑绿。仍记 `incomplete` 的只有语义面（四处回放由独立判者判），断言在场不等于技能正文真的照做 |
| AC-ROUTE-028 | `ORACLE-P22-BAD-MATERIALS`、`ORACLE-P22-SHELL-RED`、`ORACLE-P22-READER-STRENGTH`、`ORACLE-P22-MERGE-RULE`、`ORACLE-P22-STEP-THROUGH`、`ORACLE-P22-REQUEST-REFUSE`、`ORACLE-P22-FIVE-GATES`、`ORACLE-P22-EVIDENCE-ONE-SHAPE` | `tests/contract/phase-author-first-card.test.mjs`、`tests/contract/phase-acceptance-readback.test.mjs`、`tests/contract/p8-method-readback.test.mjs` | **本卡新建（8 个标签）** | 待实施后由新建用例跑红 | **未验**：同上，记 `incomplete` |
| AC-ROUTE-029 | `ORACLE-P23-SCHEDULE`、`ORACLE-P23-TOPOLOGY`、`ORACLE-P23-CURSOR-NOT-BASE` | `tests/contract/phase-index-write-authority.test.mjs` | **本卡新建（3 个标签）**；该文件基线 13 条 7 过 6 跳过 0 红 | 待实施后由新建用例跑红 | **未验**：同上，记 `incomplete` |
| AC-ROUTE-030 | `ORACLE-P24-PROGRESS-SPLIT`、`ORACLE-P24-CONSTITUTION`、`ORACLE-P24-SPLIT-CURSOR` | `tests/contract/stage-progress-contract.test.mjs`、`tests/contract/p24-constitution-split.test.mjs` | **本卡新建**：`ORACLE-P24-SPLIT-CURSOR` 与 `ORACLE-P24-CONSTITUTION` 两个真标签已建断言；`ORACLE-P24-PROGRESS-SPLIT` 是卡 `:650` 的解释性文字（写卡时自造、全仓 0 命中），按考古结论不补断言，补了是冗余。**`ORACLE-P24-CONSTITUTION` 的状态更正**：原记「无承载体、`grep` = 0」，现已在 `tests/contract/p24-constitution-split.test.mjs`（4 条用例，标题均含该标签，2026-12-04 `pnpm exec vitest run` 全绿）；该文件判宪法与清单的字节形态，`stage-progress-contract.test.mjs` 判 `facts.jsonl` 的写入行为，两者职责不同不重复 | 待实施后由「P24 分键」与「P24 并发」两条用例跑红 | **部分已建**：断言在场不等于宪法语义面已验；semantic 面仍记 `incomplete` |
| [当前日志R-009；父PRD任务七；原始开工seq9](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | FR-ROUTE-009 | AC-ROUTE-001、AC-ROUTE-017 | P1、P15；任务见该阶段卡 | ORACLE-FLOW-STEPS、ORACLE-AUTO-RECOVERY | [工作包2](decision-log.md#工作包-2一个入口人工选类型)/5.最终决定/D-5及原R-009 / current |
| [原用户seq592的总意图；当前N-000](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-010 | AC-ROUTE-001 | P1；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包2](decision-log.md#工作包-2一个入口人工选类型)/5.最终决定/D-1/D-4/D-5 / current |
| [原用户seq592的第1条；当前N-001](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-011 | AC-ROUTE-011 | P10、P19（汇合消费）；任务见该阶段卡 | ORACLE-LIGHT-MATERIALS | [工作包4](decision-log.md#工作包-4普通任务一次出方案和实施文件)/5.最终决定/D-1至D-4 / current |
| [原用户seq592的第2条；当前N-002](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-012 | AC-ROUTE-010 | P9、P19（汇合消费）；任务见该阶段卡 | ORACLE-PRD-CARD | [工作包5](decision-log.md#工作包-5规划任务一次出规划书和任务卡)/5.最终决定/D-1至D-6 / current |
| [原用户seq592的第3条；当前N-003](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-013 | AC-ROUTE-002 | P2；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包1](decision-log.md#工作包-1拆包与意图标准)/5.最终决定/D-1 / current |
| [原用户seq592的第4条；当前N-004](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-014 | AC-ROUTE-001、AC-ROUTE-002 | P1、P2；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包2](decision-log.md#工作包-2一个入口人工选类型)/5.最终决定/D-5及包一D-1 / current |
| [原用户seq592的第5条；当前N-005](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-015 | AC-ROUTE-006 | P6；任务见该阶段卡 | ORACLE-C07-AUTHORING | [工作包3](decision-log.md#工作包-3设计能力各归一家)/5.最终决定/D-1 / current |
| [原用户seq592的第6条；当前N-006](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-016 | AC-ROUTE-009、AC-ROUTE-010 | P9；任务见该阶段卡 | ORACLE-PRD-CARD | [工作包3](decision-log.md#工作包-3设计能力各归一家)/5.最终决定/D-2 / current |
| [原用户seq592的第7条；当前N-007](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-017 | AC-ROUTE-007、AC-ROUTE-028 | P7；任务见该阶段卡 | ORACLE-PLAN-FIRST | [工作包3](decision-log.md#工作包-3设计能力各归一家)/5.最终决定/D-3/D-4 / current |
| [原用户seq592的第8条；当前N-008](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-018 | AC-ROUTE-008、AC-ROUTE-009、AC-ROUTE-010 | P8、P9、P19（汇合消费）；任务见该阶段卡 | ORACLE-P2-CURRENT-V2-CHECKLIST、ORACLE-PRD-CARD | [工作包6](decision-log.md#工作包-6五类文件各管各的)/5.最终决定/D-1至D-5；延期按后答覆盖 / current |
| [模型945完整提案→真实user952指代接受补证；当前N-009](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/final-source-reader/2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md)；十步正文仍取现task-breakdown#breakdown-method，不冒独立逐字原话 | FR-ROUTE-019 | AC-ROUTE-002 | P2；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包1](decision-log.md#工作包-1拆包与意图标准)/5.最终决定/D-2/D-3 / current |
| [原用户seq753所重述新增要求＋seq1808双版本执行；当前N-010](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-020 | AC-ROUTE-001、AC-ROUTE-002、AC-ROUTE-003、AC-ROUTE-004、AC-ROUTE-005、AC-ROUTE-006、AC-ROUTE-007、AC-ROUTE-009、AC-ROUTE-010、AC-ROUTE-014、AC-ROUTE-016、AC-ROUTE-019、AC-ROUTE-020、AC-ROUTE-021、AC-ROUTE-022、**AC-ROUTE-027、AC-ROUTE-028、AC-ROUTE-029、AC-ROUTE-030** | P1、P2、P3、P4、P5、P6、P7、P9、P13、P14、P16、P17、P18、**P21、P22、P23、P24**；任务见该阶段卡 | ORACLE-FLOW-STEPS、ORACLE-UNIT-RULES、ORACLE-DIRECTION-HANDOFF、ORACLE-N11-FIVE-CATEGORIES、ORACLE-C07-AUTHORING、ORACLE-PLAN-FIRST、ORACLE-PRD-CARD、ORACLE-UNIT-REFLECTION、ORACLE-P4-UNIT-DELEGATION、ORACLE-P9-COST-READING、ORACLE-LOG-V2-TERMINAL | [工作包10](decision-log.md#工作包-10核心流程技能重写)/5.最终决定/D-1至D-8及包十一D-1至D-8 / current |
| [原用户seq753/799/863/879/911；当前N-011](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-021 | AC-ROUTE-002 | P2；任务见该阶段卡 | ORACLE-FLOW-STEPS | [工作包1](decision-log.md#工作包-1拆包与意图标准)/5.最终决定/D-2 / current |
| [原用户seq952；当前N-012](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-022 | AC-ROUTE-009、AC-ROUTE-010 | P9；任务见该阶段卡 | ORACLE-PRD-CARD | [工作包3](decision-log.md#工作包-3设计能力各归一家)/5.最终决定/D-2/D-5 / current |
| [用户seq1918/2374、模型提案seq2397、用户确认seq2404；当前N-013](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-001-n013-question-and-reply.json) | FR-ROUTE-023 | AC-ROUTE-003、AC-ROUTE-004、AC-ROUTE-005、AC-ROUTE-007、AC-ROUTE-010、AC-ROUTE-011、AC-ROUTE-014、AC-ROUTE-016、AC-ROUTE-020、AC-ROUTE-021、AC-ROUTE-022、AC-ROUTE-025 | P3、P4、P5、P7、P9、P10、P13、P14、P16、P17、P18；任务见该阶段卡 | ORACLE-UNIT-RULES、ORACLE-DIRECTION-HANDOFF、ORACLE-N11-FIVE-CATEGORIES、ORACLE-PLAN-FIRST、ORACLE-PRD-CARD、ORACLE-LIGHT-MATERIALS、ORACLE-C07-AUTHORING、ORACLE-UNIT-REFLECTION、ORACLE-P4-UNIT-DELEGATION、ORACLE-P9-COST-READING、ORACLE-LOG-V2-TERMINAL、ORACLE-P7-GATE-EXIT | [工作包10](decision-log.md#工作包-10核心流程技能重写)/5.最终决定/D-1/D-5/D-6及原2404 / current |
| [用户需求seq2621、模型题面seq2633、用户选择seq2640；当前N-014](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-002-n014-question-and-reply.json) | FR-ROUTE-024 | AC-ROUTE-003、AC-ROUTE-007、AC-ROUTE-010、AC-ROUTE-011、AC-ROUTE-020 | P3、P7、P9、P10、P16；任务见该阶段卡 | ORACLE-UNIT-RULES、ORACLE-PLAN-FIRST、ORACLE-PRD-CARD、ORACLE-LIGHT-MATERIALS、ORACLE-P4-UNIT-DELEGATION | [工作包10](decision-log.md#工作包-10核心流程技能重写)/5.最终决定/D-7/D-8 / current |
| [原用户seq3106；当前N-015](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-025 | AC-ROUTE-012、AC-ROUTE-013、AC-ROUTE-028 | P11、P12；任务见该阶段卡 | ORACLE-P3-REVIEW-CONTRACT、ORACLE-PRD-REVIEW | [工作包12](decision-log.md#工作包-12普通与规划任务的审查流)/5.最终决定/D-1至D-6 / current |
| [原用户seq3141；当前N-016](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | FR-ROUTE-026 | AC-ROUTE-014 | P13；任务见该阶段卡 | ORACLE-C07-AUTHORING | [工作包12](decision-log.md#工作包-12普通与规划任务的审查流)/5.最终决定/D-7 / current |


下表按 Phase 合并：每个 Phase 一行，记该阶段承接的来源、功能需求、验收与判定器。
Phase 内的具体 Task 由该阶段卡自己的「来源 / FR / AC」承接，本规格不重复记任务编号；

| Source | FR | AC | Phase | oracle | Decision/source_status |
| --- | --- | --- | --- | --- | --- |
| [首卡原来源](phases/P1-route-choice.md#任务-1人选路线后下一位真实使用对应方法)：R-001、R-002、R-009；N-000、N-004、N-010；恢复004 seq815/1808及恢复003 seq3895/3927，父PRD任务七 | FR-ROUTE-001、FR-ROUTE-002、FR-ROUTE-009、FR-ROUTE-010、FR-ROUTE-014、FR-ROUTE-020 | AC-ROUTE-001、AC-ROUTE-024 | P1 | ORACLE-FLOW-STEPS、ORACLE-LIGHT-MATERIALS | 逐卡决定与首判见本 Phase 卡；current |
| [P2卡来源](phases/P2-intent-breakdown.md#附录追踪与编号怎样对应)：CARD-ROUTE-002；N-003；恢复004 seq592第3条；CARD-ROUTE-001；N-004；恢复004 seq592第4条；CARD-ROUTE-002；N-009；模型945完整提案→真实user952指代接受，题面五条/实六段保留；十步正文仍读现方法，不冒逐字原答；CARD-ROUTE-002；N-010；恢复004 seq753/1808；CARD-ROUTE-002；N-011；恢复004 seq753/799/863/879/911/920 | FR-ROUTE-013、FR-ROUTE-014、FR-ROUTE-019、FR-ROUTE-020、FR-ROUTE-021 | AC-ROUTE-002 | P2 | ORACLE-FLOW-STEPS | 逐卡决定与首判见本 Phase 卡；current |
| [包十真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p10/card-human.md)：CARD-P10；N-010/N-013/N-014；恢复004 seq753/1808、001 model2397/user2404、002 model2633/user2640；原user2787/3927；[P3卡](phases/P3-kernel-consumers.md) | FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-003 | P3 | ORACLE-UNIT-RULES | 逐卡决定与首判见本 Phase 卡；current |
| [包十真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p10/card-human.md)：CARD-P10；N-010/N-013；恢复004 seq753/1808、001 model2397/user2404；[P4卡](phases/P4-package-convergence.md#附录内部追踪怎样回到原源) | FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-004 | P4 | ORACLE-DIRECTION-HANDOFF | 逐卡决定与首判见本 Phase 卡；current |
| [包十真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p10/card-human.md)：CARD-P10；N-010/N-013；恢复004 seq753/1808、001 model2397/user2404；003 user2810与005 user1719/2303限界；[P5卡](phases/P5-talk-real-answers.md#任务-1按真实问答继续原作者的工作) | FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-005 | P5 | ORACLE-N11-FIVE-CATEGORIES | 逐卡决定与首判见本 Phase 卡；current |
| [包三真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p3/card-human.md)：CARD-P3；N-005；恢复004 user592第5条；[P6卡](phases/P6-spec-writing.md)；[包十一真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/card-human.md)：CARD-P11；N-010；恢复004 user753/1808；[P6卡](phases/P6-spec-writing.md) | FR-ROUTE-015、FR-ROUTE-020 | AC-ROUTE-006 | P6 | ORACLE-C07-AUTHORING | 逐卡决定与首判见本 Phase 卡；current |
| [P7卡真实来源](phases/P7-phase-writing.md#机器追踪怎样回到真实原句)：CARD-WP03；N-007；恢复004 user592第7条；工作包3最终D-3/D-4；CARD-WP10；N-010；恢复004 user753/1808；工作包10最终决定；CARD-WP10；N-013；恢复001 model2397/user2404；工作包10最终决定；CARD-WP10；N-014；恢复002 model2633/user2640及原user2303；工作包10最终决定 | FR-ROUTE-017、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-007、AC-ROUTE-028 | P7 | ORACLE-PLAN-FIRST | 逐卡决定与首判见本 Phase 卡；current |
| [包六真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p6/card-human.md)：CARD-P6；N-008；恢复004 user592第8条；[P8卡](phases/P8-reader-compatibility.md) | FR-ROUTE-018 | AC-ROUTE-008 | P8 | ORACLE-P2-CURRENT-V2-CHECKLIST | 逐卡决定与首判见本 Phase 卡；current |
| [P9卡真实来源](phases/P9-task-standard-and-planning-chain.md#机器字段校验器用人可跳过)：CARD-P3; N-006 N-012 N-008; original seq952；CARD-P5 CARD-P10; N-002 N-006 N-012 N-008 N-010 N-013 N-014; original seq1808/2685/2692 | FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-022、FR-ROUTE-012、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-009、AC-ROUTE-010 | P9 | ORACLE-PRD-CARD | 逐卡决定与首判见本 Phase 卡；current |
| [P10卡真实来源](phases/P10-normal-spec-maker.md#机器字段校验器用人可跳过)：CARD-P4、CARD-P10；N-001/N-013/N-014；恢复004 user592、001 user2404、002 user2640、005 user2303 | FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-011 | P10 | ORACLE-LIGHT-MATERIALS | 逐卡决定与首判见本 Phase 卡；current |
| [包十二真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p12/card-human.md)：CARD-P12；N-015；恢复004原user seq3106；[P11卡](phases/P11-normal-artifact-review.md#phase-P11) | FR-ROUTE-025 | AC-ROUTE-012、AC-ROUTE-028 | P11 | ORACLE-P3-REVIEW-CONTRACT | 逐卡决定与首判见本 Phase 卡；current |
| [包十二真实卡源](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p12/card-human.md)：CARD-P12；N-015；恢复004原user seq3106；[P12卡](phases/P12-planning-artifact-review.md#phase-P12) | FR-ROUTE-025 | AC-ROUTE-013、AC-ROUTE-028 | P12 | ORACLE-PRD-REVIEW | 逐卡决定与首判见本 Phase 卡；current |
| [P13卡真实来源](phases/P13-type-aware-analysis.md#phase-P13)：CARD-P12；N-016；恢复004原user3141；当前包12最终D-7；CARD-P11；N-010；恢复004原user753/1808；当前包11最终表达决定；CARD-P11；N-013；恢复001 model2397/user2404；当前包11与提速真答 | FR-ROUTE-026、FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-014 | P13 | ORACLE-C07-AUTHORING | 逐卡决定与首判见本 Phase 卡；current |
| [P14卡真实来源](phases/P14-cost-estimates-reflection.md#phase-P14)：R-003；当前日志包7最终D-1/D-3/D-4；R-007；当前日志包7最终D-2；CARD-P11；N-010/N-013；真实包11最终D-1/D-2/D-3/D-4/D-6/D-8及包7成本保留配套 | FR-ROUTE-003、FR-ROUTE-007、FR-ROUTE-023、FR-ROUTE-020 | AC-ROUTE-015、AC-ROUTE-025、AC-ROUTE-016 | P14 | ORACLE-P2-COST、ORACLE-P7-GATE-EXIT、ORACLE-UNIT-REFLECTION | 逐卡决定与首判见本 Phase 卡；current |
| [P15卡真实来源](phases/P15-failure-events-single-writer.md#phase-P15)：R-004、R-009；恢复005原会话seq9；父PRD1118—1123/1150；当前包8最终D-1/D-3；R-005；恢复005原会话seq9；父PRD1125—1130；当前包8最终D-2/D-4 | FR-ROUTE-004、FR-ROUTE-009、FR-ROUTE-005 | AC-ROUTE-017、AC-ROUTE-018 | P15 | ORACLE-AUTO-RECOVERY、ORACLE-DISPATCH-QUALITY | 逐卡决定与首判见本 Phase 卡；current |
| [P16卡真实来源](phases/P16-preflight-and-run-phase.md#phase-P16)：R-006；父PRD1132—1137；当前包9最终D-1；原user2810；CARD-P9、CARD-P11；N-010/N-013/N-014；原user753/1808/2810及真答2404/2640；包9搬迁与包11最终决定 | FR-ROUTE-006、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-019、AC-ROUTE-020 | P16 | ORACLE-PHASE-READINESS、ORACLE-P4-UNIT-DELEGATION | 逐卡决定与首判见本 Phase 卡；current |
| [P17卡真实来源](phases/P17-handoff-and-readback.md#phase-P17)：CARD-P11；N-010/N-013；恢复004原user753/1808、001 model2397/user2404；当前包11最终D-1至D-4/D-6及前八行保护修订 | FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-021 | P17 | ORACLE-P9-COST-READING | 逐卡决定与首判见本 Phase 卡；current |
| [P18卡真实来源](phases/P18-decision-log-truth-and-writing.md#phase-P18)：CARD-P11；N-010/N-013；恢复004原user753/1808、001 model2397/user2404；真实原包11卡及当前完整包11最终D-1至D-4/D-6 | FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-022 | P18 | ORACLE-LOG-V2-TERMINAL | 逐卡决定与首判见本 Phase 卡；current |
| [P19卡真实来源](phases/P19-final-byte-and-business-union.md#phase-P19)：R-008；N-001/N-002/N-008；父PRD任务七与当前包4/5/6/12最终决定；R-008；父PRD任务七1082—1084；全26原需/26AC仅消费各原Task首判 | FR-ROUTE-008、FR-ROUTE-011（汇合消费）、FR-ROUTE-012（汇合消费）、FR-ROUTE-018（汇合消费） | AC-ROUTE-023、AC-ROUTE-026 | P19 | ORACLE-FINAL-COVERAGE-SCAN | 逐卡决定与首判见本 Phase 卡；current |
| [P20卡真实来源](phases/P20-review-process-upgrade.md#phase-P20)：R-025、R-024；N-015、N-014；用户 2026-12-02 四个决定（问句改造不合并／不重审另加方案层单轮／新建 P20 专管／单元审查是重中之重）；lead 同日追加的八类病逐类归因；本卡只消费 P11、P12 原首判，不重审、不首判 | FR-ROUTE-024、FR-ROUTE-025 | AC-ROUTE-012、AC-ROUTE-013 | P20 | ORACLE-P3-REVIEW-CONTRACT、ORACLE-REVIEW-LENS、ORACLE-P3-REVIEW-MATERIAL-FACES、ORACLE-REVIEW-TIER、ORACLE-REVIEW-UI | 逐卡决定与首判见本 Phase 卡；承接不首判，分母现为 30 条（P21–P24 各立一条）；current |
| [P21卡来源](phases/P21-writing-skills-one-route.md#phase-P21)：CARD-P21；PRD-P7；N-017、N-018、N-019、N-021、N-028、N-030、N-031、N-032、N-033、N-033a、N-035、N-036、N-037、N-040、N-043、N-044、N-045、N-050、N-053；包 13 D-1…D-13 | FR-ROUTE-020 | AC-ROUTE-020、AC-ROUTE-027 | P21 | ORACLE-P21-WRITING-SKILLS、ORACLE-P21-FOUR-ACTIONS、ORACLE-P21-PRODUCT-PATH、ORACLE-P21-ONE-FIELD-NAME、ORACLE-P21-SOURCE-STEP、ORACLE-P21-INTENT-GATE、ORACLE-P21-ONE-STEP-LIST、ORACLE-P21-SPEC-WRITER、ORACLE-P21-READER-SPLIT、ORACLE-P21-NO-RESIGN、ORACLE-P21-RECOMPUTE | 逐卡决定与首判见本 Phase 卡；AC-ROUTE-027 已登记为验收 27；current |
| [P22卡来源](phases/P22-gates-red-on-bad-material.md#phase-P22)：CARD-P22；PRD-P7；N-022、N-023、N-024、N-026、N-027、N-038、N-039、N-041、N-046、N-048、N-049、N-051、N-052、N-054；包 14 D-1…D-10 | FR-ROUTE-017、FR-ROUTE-025 | AC-ROUTE-007、AC-ROUTE-012、AC-ROUTE-028 | P22 | ORACLE-P22-BAD-MATERIALS、ORACLE-P22-SHELL-RED、ORACLE-P22-READER-STRENGTH、ORACLE-P22-MERGE-RULE、ORACLE-P22-STEP-THROUGH、ORACLE-P22-REQUEST-REFUSE、ORACLE-P22-FIVE-GATES、ORACLE-P22-EVIDENCE-ONE-SHAPE | 逐卡决定与首判见本 Phase 卡；AC-ROUTE-028 已登记为验收 28；current |
| [P23卡来源](phases/P23-index-topology-and-cursor.md#phase-P23)：CARD-P23；PRD-P7；N-042、N-047；包 15 D-1…D-4 | FR-ROUTE-020 | AC-ROUTE-019、AC-ROUTE-023、AC-ROUTE-029 | P23 | ORACLE-P23-SCHEDULE、ORACLE-P23-TOPOLOGY、ORACLE-P23-CURSOR-NOT-BASE | 逐卡决定与首判见本 Phase 卡；AC-ROUTE-029 已登记为验收 29；current |
| [P24卡来源](phases/P24-progress-per-stage.md#phase-P24)：CARD-P24；PRD-P7；N-055；`CONSTITUTION.md:174` | FR-ROUTE-020 | AC-ROUTE-019、AC-ROUTE-030 | P24 | ORACLE-P24-PROGRESS-SPLIT、ORACLE-P24-CONSTITUTION、ORACLE-P24-SPLIT-CURSOR | 逐卡决定与首判见本 Phase 卡；AC-ROUTE-030 已登记为验收 30；current |

两张表的 Phase 列同义：逐 FR 表记该 FR 被哪些 Phase 承接，逐 Phase 表记该 Phase 承接哪些 FR；
只被汇合消费、不被该 Phase 首判的标「汇合消费」，它只读原首判、不改结论；
同一 Phase 既首判又汇合消费的只记首判。
逐 FR 表的 AC 列只记该 FR 首判的 AC；汇合消费的 AC-ROUTE-023 只在 AC 承接行与逐 Phase 表标出，
不重复计入 FR 首判清单；P21–P24 的 AC-ROUTE-027…030 为首判新条目，**分母 26→30**。

### 全局验证策略

先让独立作者/读者实际消费真输入，再用原窄检查辅助核接线和缺项。
新行为先固定目标、同命令和失败oracle；目标断言失败才是RED。
环境、导入或缺依赖不冒业务RED；本来已过保真实基线，不回退原件造红。
纯表达用同输入新旧隔离消费保语义，不追行数赢家，不为文档强造行为RED。
测试和审查由非作者独立上下文做；oracle变更沿原TCR与独立合同owner审。
每Phase局部命令由该作者按真实runner填，不能只给未来“应测试”。
依原seq1808，每一个改写技能分别由两个隔离子代理执行改前和改后全文。
本阶段增量的before取全部前写者实际交回后、本阶段首次修改前的完整方法；
after取本阶段最终完整方法；未被前写者改过时，before可与任务初始版本相同。
165b422是当前设计观察与历史来源，不是一律强制的执行基线。
两者取相同真实业务输入，分别取得各自相配的规则、模板、脚本和实际逻辑路径映射。
必要相依文件按一致组取前后版本，不能强迫新入口读取旧标准，或让旧方法跳入本阶段新正文。
对照若包含同组多文件变化，只解释本阶段这一组变化，不冒单文件表达效果或历史完整环境。
原版本本来通过保原产物与结果；资源缺失、依赖不相配、导入和setup失败不计方法质量差。
先恢复对应版本的实际供件再续受影响面；不可取得时保具体缺面、原owner与恢复条件。
业务效果只在原版本能支持的适用范围比较；新方法或仅新版支持的分支单列新版交付，
不能把旧版没有该分支当成它应失败的伪基线，也不为旧版补造能力或人为造红。
保两侧完整业务产物，再由独立读者核顺序、漏项、输出与恢复；未实际消费保未执行。
任务初始体系到最终体系的累计对照是另一比较目的，不自动新增作业或额外对照轮次。
make-decision在阶段一、build-code在阶段十六同样按本阶段相配版本做这组实际对照。

现有纯材料入口是 `node tools/cli/run-checks.mjs`，正式Phase/Task尚缺时会如实报缺。
```
node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130
```
作者表达读数可用以下命令，它只报读数，不作语义PASS。
```
node skills/spec-plan/scripts/check-authoring-budget.mjs specs/delivery-quality-routing-cost-20261130/spec.md
```
最终阶段观测完整最终字节的bundle装载、普通/规划两条新业务链，
以及复杂既有流程在最终共享字节上的兼容回归；三类型各保实际业务物与独立接收。
复杂兼容是既有共享兼容目标的必要测试面细化，不增第三条新路线或改变两新链分母。
本轮root范围解释见原件表「范围解释138」行（2026-11-30T19:54:43.071Z）；
原AC及前序首判归属保持。
它消费沿途首判原件，不承包早期没审、没验或没供件。

## 怎么算通过？

独立测试者按Appendix A看真实结果，本作者本轮不签独立质量结论。
每条证据计划列对象、判法、来源、提供者、时点、成本和缺件恢复。
工时是人读估算，不是停止合法修复的次数/时长/预算门。
观察窗从所属Phase最后变更起，到该Phase独立验收回传止。
已验前置只读作供件，本Phase不替前置首判，也不把本地首判推末阶段。

### 验收对象是什么？

对象是认证worktree的方法与命令行材料链，没有页面交付。
**判定依据（可当场打开）**：任务根 `quality/evidence/build-plan/2026-11-30-015-conditional-ui-applicability.md`（28 行，sha256 `f365f387af5e55b096c1f846e207c821882014ffb35499d3b2dfbd2c767cba13`，2026-12-02 实读）。该件第 7—9 行记用户原始请求「不交付页面或新交互」；第 11—16 行记项目库存确有 HTML/TSX 样本，但 `apps/` 不存在，不能以库存推全仓无 UI；第 18—21 行记本次十九项无前端写集，并写明「后续 Phase 实际出现前端写集时须回本事实重新判定，不能继续机械用 N/A」。
因此本任务当前判非 UI，不造原型，不要求浏览器端到端或视觉截图；若任一 Phase 的真实写集出现 `apps/`、页面、组件或 renderer 改动，本结论作废并回该件重判。
机器对象和本轮checker context集中在文末及作者原件，函数不复制进spec。

### 开工前怎样核全局就绪？

以下是后续实施派发前的全局开工就绪表，只声明计划，不冒当前已执行。
各Phase只补局部增量，所有材料就绪由对应作者和独立读者交原件。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| ["git","rev-parse","--show-toplevel"] | exit 0且指认证worktree | 当次公开verify的cwd/argv/raw | 机器 | build-code主会话 |
| ["node","tools/cli/run-checks.mjs","--material-root","/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130"] | exit 0并逐项读实际缺件结论；不以exit代完成 | 材料检查capture与独立读回 | 机器与人 | 计划作者/独立读者 |
| 当前计划最终选择与本轮范围 | 真实用户原答可回读，不能用大纲答复冒实施授权 | 原问答与确认ref | 人 | 主会话 |
| 本Phase输入、原需/验收与首动作 | 执行者无需补产品决定即可开工 | 本Phase卡和独立首卡读回 | 人 | 该Phase作者 |

## 测试计划是什么？

每个归属Phase用最小充分真输入首判；词命中/exit0只能辅助。

| 面 | 适用与判法 | 证据及覆盖上限 | Phase |
| --- | --- | --- | --- |
| 入口/材料接口 | 适用；真实选择、旧新材料、缺件对照，性质首动按下文 | CLI raw与实质读回；不证明所有未来任务 | 一、二、八、九、十 |
| 方法消费 | 适用；同真实输入新旧独立完整输出 | 唯一业务件与独立理由；自报读过不代输出 | 三至七、九、十三、十四、十六至十八 |
| 文件审查 | 适用；本包与全套分开核对象 | 独立署名/原发现/处置，不冒provider终态 | 十一、十二 |
| 成本/等待 | 适用；真账/同输入动作/同作业事件，条件性返工归因与口径对照按下文 | 原账和capture；不推无提交窗节省额，判重不代因果 | 十四、十五 |
| 执行/恢复 | 适用；合法副作用和缺供件反例 | 失败、恢复、定向复验原件 | 十五、十六 |
| 契约回归 | 适用；只跑命中原合同与负控 | 目标断言/raw；绿不代方法效果 | 各实际改动Phase |
| 最终装配 | 适用；现resolver/bundle、普通/规划两新链＋复杂既有流程最终共享字节兼容回归 | 三型各实际物/独立接收，保最终字节与沿途原件；不补首判 | 十九 |
| Web/视觉/前端实机 | 不适用；三源无页面或前端交付 | 不要求截图/trace；库存不扩大范围 | 无 |
| 新服务性能/数据库事务 | 不适用；没有新服务/存储 | 不压测、不虚构长期指标 | 无 |

### 路线与性质首动作怎样分别观察？

本协议据[父性质与流程](../archive/delivery-quality-reform-20261121/prd.md#性质与流程)1097—1102、
父路由域 19/29—30（原件表「父路由域06」行）
及[P1公开533](phases/P1-route-choice.md)同步；唯一验收仍归附录A。
人的四档原答决定当前流程；身份取当前材料，规模/路线取真原答，性质取真实需求，三轴分别说明。
执行者只在既有记录首行用普通文字记性质/所走路线及原需/原答ref，不新增字段、枚举或自动分类器，不按性质自动升降档。
新功能先追真实调用与数据形状；修故障先原入口稳定复现再缩输入；重构先固定原行为再迁caller。
规划任务组只整理真实依赖、方向和排期，再交后续性质/首动作，不在规划阶段实施。
轻档仅观察者在观察原件记性质/路线，不加内部首行标注、动作、确认或审查义务，保原字节和同输入内部结果。

独立调度读者在阶段一任务 1 首判回放单点可逆、跨层共享、故障、需排期任务组四类真实输入，
后两类不只列候选或推末阶段。
前两类保同标题“调整配置读取”的条件对照；各组按真实原需取性质，不强造某类必属新功能或重构。
原提供者在首次生产改动前交目标、宿主能力、权限/风险/依赖、七事实、真用户原答与允许副作用；缺原答保未选，不拿合成夹具冒回复。
测试者保完整输入、所读方法、真实首动作及独立判词；档位字段正确或只打开正确flow均不代方法实际发生。
性质混轴、故障先改后复现、重构未保旧行为就迁caller、新功能缺真实调用/数据形状均拒认；字段有而动作无的原负控继续保。
性质不明保事实/影响/原owner，缺真实供件只停依赖该输入的动作与效果判断，其他安全工作继续；未来未实施仍按实际未执行。

### 成本判重与返工归因怎样分别观察？

本观察协议据[父成本细目](../archive/delivery-quality-reform-20261121/prd.md#成本与无效重复)
第 1114—1116 行，与
[P14实际公开510](phases/P14-cost-estimates-reflection.md#phase-P14) 里
阶段十四任务 1、任务 3 的协议同步；唯一验收仍归附录A。
真实账与双端可支持限定范围的重复/必要复验判断，本身不证明某动作造成返工。
只有实际报告提出该因果主张时，原提出者才需在结论前给可推翻小样：同条件只改该动作并读真实结果；
反例推翻则改归因，缺对照只写假设与缺源。没有因果主张，不强制补试验或把原判重样本改成因果正例。
连续任务比较逐项保来源、窗口、用量/等待口径、分段、受影响角色和缺报；不同口径标不可比面，单窗不外推总体。

独立成本读者在阶段十四任务 1 消费、任务 3 最终保义后，
读显著标隔离fixture的错误归因候选：
即使原账和双端成立，无真实单动作对照仍只能将额外返工归因降为假设，保原必要复验结论。
受控反例变体要求推翻后改归因；单窗外推变体要求退回该窗并保跨任务未证明。
正常控制只作有据限定判重，不因缺因果对照被误拒；各候选原文、输入、判词和改写结果由同一原独立读者留原件。
fixture报告/对照不冒真实因果实验、历史用量或业务因果首判；未来业务真主张仍须真实对照。
本段不新增采集器、固定配额、实验平台、当前因果样本或验收项；只同步原父细目的条件与原Task观察协议。

### 真实样本按什么时候取，谁交给谁？

“真实存量”按阶段十三实际核对开始时已存在的真实业务取，不限定任务开始前或历史归档。
未来lead是普通真实输入的唯一采集owner，在真实认证且可review的新Task实际入口取得本次真人normal选择、当前范围和原答ref；
当前这些原答尚未取得。
具体候选只取归档测试数据原需（原件表「归档测试数据」行）523行原问题
与537行已答边界，535行两审计未取得须保缺，不冒已读或已存在。
给作者原问题、已答边界、当前接口与本次真实答复，不给旧完整方案、完成稿或点评作设计答案；旧complex选择、旧许可/确认不盖本次新对象。
候选不适用、选择非normal或原答/范围缺失，只停该普通完整业务/比较消费，回同一lead补真实来源，不模拟人答或以controlled/e2e身份代真人。
完整before方法组及相配正文/规则/模板/脚本/逻辑路径依赖，在前写者真实交回后、首生产hunk前保存并实际读回；after取本阶段最终完整相配组。
具体真人输入须在完整业务作者或双版本比较作者消费前取得，不混成所有技术hunk前需真人材料的门；也不能拿后来的新source或不相配依赖回填before。
阶段十任务 1 同一真实producer交同次spec全文、全部索引内Phase全文与index，
并交真实选择/范围/原答、完整before/after组、相配环境/依赖、
manifest及独立首判/接手原件的实际refs。
独立首判交回后，P13/P18/P19各在消费前复用这一已验来源，不各造另一个normal样本；路径可读不证明类型语义或业务已通过。
原有确认点与次数保持，各在对应真实展示后取得，不预签after最终稿、不套旧答；当前不提前请用户确认尚不可review的未来产物。
这是具体供件/时点协议，不声称当前产品、真实采集、首判或完整业务已发生；模拟字段、e2e夹具或复杂改标签仍不能替代真实普通材料。
实际缺件只让该语义面保incomplete，不签全部AC，沿原提供者恢复，计划设计与其它安全工作继续；不新增Stage、计划Task、问卷、权限字段、
质量门或验收条件。

### 冻结来源具体保护什么？

按具体原件逐条核受影响源，不用“96字面/26锚”一句替代源清单。
包九原表是decision-maker/p9/evidence/frozen-literals.md第7—102行。
目标源是workflows/build-code/SKILL.md，细节搬迁目标是skills/run-phase/SKILL.md。
表前十二项是build-code十二step锚，阶段口径/角色/终末义务留入口。
搬方法后steps仍读到实际动作，不以锚存在冒方法可执行。
该表旧v1.3.0号由已定内核v1.4.0同批升级覆盖，不锁旧号阻升级。
表的改前/后来自旧commit与clone实验，不能冒本任务当前运行事实。
已定窄TCR仅ui-stage-build-code与auto-recovery两文件九条读取位置断言。
原oracle语义与其它受保护合同不因B档收窄而放松，独立合同owner审窄变更。
原表第13—15项是`1 开发、1 审查、1 测试`、`开发是唯一 writer`与
`审查与测试不改代码、测试或材料`；它们是当前已有缺失，不可冒本次新增回归。
阶段十六沿已核998614bd原字节窄恢复，保真实旧基线，不改原角色权限。
第44/45项的`1. 冻结实现`与`9. norm-sync/reflection/成本/页面`保阶段终末含义。
第83项`执行纪律：`和读取基线的行首单行合同不因搬迁被拆散。

包十一完整引用表是decision-maker/p11/card-human.md第220—249行。
下列具体源与consumer分别保全；占位字符串不是实际方法锚。

| 受影响源 | 实际consumer/冻结块 | 保全动作与归属 |
| --- | --- | --- |
| run-phase八step锚 | workflows/build-code/steps.json逐字声明 | 阶段十六保锚和实际方法，测试真实入口消费 |
| stage-handoff前八行与信息来源/结束条件与边界 | closeout-charter、归属规则、旧示例和冻结测试 | 阶段十七前八行原字节，节名不变 |
| stage-reflection方法/单元模式 | 收口表、catalog、研究手册及单元writer | 阶段十四保三模式、五步、原keys与写入顺序 |
| spec-specify写作规范与英文自检句 | workflow点名、review-axes合同 | 阶段六保Q01—Q13判据和英文原句，中文解释 |
| decision-log来源与未决问题写法 | make-decision真实正文 | 阶段十八保锚与原答消费 |
| GLOSSARY原61/64/138/141行位 | spec-specify四个行区间 | 阶段六改稳定节名并跳转读实质 |
| GLOSSARY原274行位 | stage-reflection | 阶段十四改稳定节名并读回 |
| GLOSSARY原271行位 | stage-handoff | 阶段十七改稳定节名并读回 |
| final-chain-runner测试stage-handoff#L10两处 | 夹具字符串，不实际读源 | 保原义，不冒两个真实跳转 |
| step-模板占位两处 | 原测试/注释 | 保原用途，不作为具体锚消费证据 |

原表26处含按名、行位和占位；另123处正文点名只是定位读数。
实施作者逐条核本Phase真实触及源，未读某源就具名报未核。
spec-analyze六类报告块与第七读者行保原字面，run-phase八步锚按现steps实际读取。
spec-specify保`has this layer earned its place`原句并给中文解释，原写作标准不削弱。
既有红与新增回归分开，不改断言凑绿；结构读数不代语义。

## 有什么风险和未决？

风险是新家无consumer、共享文件覆盖和把旧质量冒本次通过。
consumer没接用对应任务负例暴露，回该Phase原writer修。
共享冲突停该写入，保无关dirty，重读前后writer当前字节再修。
原handoff机器失败保留，按当前宪法/内核限制判断其影响，不改成PASS。
包七旧accepted_risk无具体用户原话不继承为用户承担。
成本工具缺陷归原工具owner，恢复为同原输入可读真列，不扩产品scope。

测试 runner 依赖：认证树 `node_modules` 原缺 `vitest`（2026-12-01 实读）；2026-12-04 按 `package.json` 的 `devDependencies`（`vitest: 2.1.9`）装好后，`pnpm exec vitest --version` 实测 `vitest/2.1.9`、`pnpm exec vitest run tests/contract/review-materials-contract.test.mjs` 实测 `57 passed`。**两套 runner 分写**：vitest 文件用 `pnpm exec vitest run <file> -t '<用例>'`；node:test 文件用 `node --test --test-name-pattern='<用例>' <file>`（Node 内置，不套包管理器）。
缺 runner 记 `unavailable` 并给 owner 与恢复条件，不指向兄弟检出、不写死绝对路径；它不证明语义通过，只证明结构前置。

回退恢复作者自己的本轮hunk后重放同输入，先核当前字节和前后writer。
不整份checkout覆盖他人工作、不清失败原件、不建双版本技能长期并存。
真要改方向/验收时停该判断，交主会话回原决定人；其他安全工作继续。

包六第二趟删旧模板已延期，owner为原材料边界/模板owner。
触发须任务模板可读、真实consumer已迁、冻结合同窄变更获审及明确激活决定。
新模板出现不自动激活删除，本次首趟完成不冒全部迁移完。
Phase作者接同号条款补真实Task/写集/命令，只有局部增量不重做全局选择。
本轮已读包五真实复盘第22/26/37行：旧入口同稿任务节与新规划独立task链必须通篇区分。
本规格需求十二/十六/二十二、两条任务链、验收九/十及追踪分别承接，两条首判互不替代。
该复盘改后读数当时未实施，本规格不把目标读数写成当前效果。
独立整体审查、覆盖核对、当前计划选择仍由build-plan后续真实执行。

## Appendix A：唯一验收条款

这是未来实际产品交付的判据，不是本轮已执行的测试结果。
每条四标签保机器原合同；通过/失败/预期证据只在本附录定义。
本轮原始证据统一留任务根quality/tests与quality/evidence，未来精确原件ref由该Phase实际提供。

### 验收 1：选择改变真实路线

- [ ] **AC-ROUTE-001**：选择改变真实路线。
验证：单点可逆、跨层共享、故障、需排期任务组四类真输入（同标题条件对照与后两类取法见「路线与性质首动作怎样分别观察？」协议），从原入口消费人选普通/复杂直到下一位首动作。
另按全局双版本协议，用两个隔离子代理实际执行改前/后make-decision全文，保完整输出。
通过：下一位实际用对应方法，原条件解释差异；未答保未选。
失败：移去调用只保级别、两路总走同路或耗时被作自动停止理由，要判没有实现路线消费。
证据：预期保留路由原答、入口capture与下游首动作；尚非执行事实。
来源：父PRD1097—1109/1150；包二最终决定；source_status=current。
承接：P1首次独立判定；
FR=FR-ROUTE-001、FR-ROUTE-002、FR-ROUTE-009、FR-ROUTE-010、FR-ROUTE-014、
FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现入口与原七事实；受控真实任务。
成本：独立测试者约15分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-FLOW-STEPS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 2：先翻译确认，再分型拆包

- [ ] **AC-ROUTE-002**：先翻译确认，再分型拆包。
验证：同一真实需求分别给普通/复杂/规划，沿第零至九条消费已存在真实确认，再交对应拆包。
通过：结果解释场景、原因、具体约束、原则与推翻条件，三类切片各有真实用途。
失败：只换词/抽象空话、未确认进入调研，或删除本次必需读取回执仍称完成，要报具体漏义/漏动作。
证据：预期保留原需与原答、实际拆包、独立读者对坏翻译和缺回执的定位；尚非执行事实。
来源：包一D-1至D-3；当前task-breakdown方法；source_status=current。
承接：P2首次独立判定；FR=FR-ROUTE-013、FR-ROUTE-014、FR-ROUTE-019、FR-ROUTE-020、FR-ROUTE-021。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：当前任务真实需求/确认；不重问已答。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-FLOW-STEPS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 3：共用新规被现四支当次使用

- [ ] **AC-ROUTE-003**：共用新规被现四支当次使用。
验证：decision-maker/task-maker/phase-maker/run-phase各取一份原真输入交最小业务件；
有效审后改卡再走现reader。
通过：三件口径一致，十一格/十项仅decision-maker，内核v1.4.0/四入口一致，改卡不追指纹。
失败：未迁现consumer、R6/R9仍有相反义务、索引指未来文件或仍强制reviewed_card_sha256均不通过；缺署名仍报。
证据：预期保留四支业务件、聊天展示ref、审查原件与版本/旧读口负控；尚非执行事实。
来源：包十design883—926；原seq2787/3895/3927；source_status=current。
承接：P3首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：原四支固定真实输入；不冒第五现consumer。
成本：独立测试者约35分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-UNIT-RULES按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 4：单包作者按唯一顺序交结果

- [ ] **AC-ROUTE-004**：单包作者按唯一顺序交结果。
验证：独立新旧作者取同一p10真实包输入，按对应decision-maker完整执行。
通过：新版交原意图、取舍、真实原答和处置，下一位不自造另一套顺序；同一 p10 包由新版作者重跑时，用时相对旧版作者下降，且判断项数量不减少（判断项指原意图、取舍、真实原答、处置与业务记录，逐项可对；两端用时按同一计时口径记录）。两项同时成立才算通过。依据：用户 2026-12-02 决定（T1 方案 A：12 条中只有本 AC 用同一真实包做改前/改后对照，故用时与判断项判据挂此，不加 AC 条数）。
失败：只减少行数、重比已定轴或漏业务记录仍称完成，由读者指具体断点；判断项减少而用时下降，不通过；用时未下降，不通过。依据：用户 2026-12-02 决定（T1 方案 A）。
证据：预期保留两版完整包原件及独立消费理由，并留同一包两端用时读数（同一计时口径）与判断项清单/计数对照；尚非执行事实。
来源：包十design39—125；N013真实三条；source_status=current。
承接：P4首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前；两端用时读数与判断项计数由同一判者读取，不以作者自报代。
数据与资源：现真实包输入与原源；不需新账号。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-DIRECTION-HANDOFF按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 5：只问真未定轴并交回真答

- [ ] **AC-ROUTE-005**：只问真未定轴并交回真答。
验证：用原有已答/未答混合题面让新旧隔离读者执行Talk，原owner消费已有真实原答续步。
通过：已答不重问，影响结果未定轴有互斥选项；真实原答和影响回正确owner。
失败：无问题造问题、把未答/未反对当同意或两套输出任选一套时，独立者指原句失败。
证据：预期保留真实题面/答复、原owner续步和新旧对照；尚非执行事实。
来源：包十Talk设计；source-recovery006原授权边界；source_status=current。
承接：P5首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：本任务已存原问答；需要新决定才交主会话。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-N11-FIVE-CATEGORIES按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 6：唯一标准能交完整spec

- [ ] **AC-ROUTE-006**：唯一标准能交完整spec。
验证：独立作者拿hardening归档同一真实方向/FR按两版spec-specify写完整受控spec。
通过：下一位定位目标、场景、失败、唯一AC和四设计节，逐条回真实源。
失败：根本只列标题、无源验收或回旧家猜内容不通过；删关键来源后指出对应缺失。
证据：预期保留两版完整spec、逻辑路径映射及独立首改/验法/恢复原答；尚非执行事实。
来源：包三四小节判据；包十一spec-specify改写；source_status=current。
承接：P6首次独立判定；FR=FR-ROUTE-015、FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：execution-quality-build-code-hardening-20261119原spec/decision-log只读。
成本：独立测试者约30分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-C07-AUTHORING按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 7：阶段作者交可执行卡和导航

- [ ] **AC-ROUTE-007**：阶段作者交可执行卡和导航。
验证：用已验spec和真实增量由独立作者写Phase/index，沿现八步公开入口读首动作并消费本卡。
通过：从本卡和声明上游能首改、取输入、跑验法、读证据并恢复；导航保写入集。
失败：无卡、空任务正文、未索引或又造全局标准均不能算完成；删关键内容要指出无法开工处。
证据：预期保留完整Phase/index、公开读取capture与独立实际消费；尚非执行事实。
来源：包三Phase归口＋包十phase-maker；原Phase模板；source_status=current。
承接：P7首次独立判定；FR=FR-ROUTE-017、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：本Phase受控真实增量、当前已验规格。
成本：独立测试者约30分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-PLAN-FIRST按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 8：旧新材料被原reader读对

- [ ] **AC-ROUTE-008**：旧新材料被原reader读对。
验证：原reader分别读真实旧材料与已定新标题/实质指针材料，再读删整段或只有无字样的负例。
通过：有效形状得到对应需求/任务/覆盖；真缺项保原错误及内容位置。
失败：新件误判空、指针把真空吞过均不通过；不能等未来task才证明标题面。
证据：预期保留原reader命令与实质结果、缺项负控raw；尚非执行事实。
来源：包六首趟design120—170；009防环；source_status=current。
承接：P8首次独立判定；FR=FR-ROUTE-018。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现真实旧材料与已定新标题合同；无未来文件依赖。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P2-CURRENT-V2-CHECKLIST按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 9：旧入口真实消费新任务标准

- [ ] **AC-ROUTE-009**：旧入口真实消费新任务标准。
验证：从现build-prd第四步/task-maker展开一张真实任务，原同一作者在同一prd内完成。
通过：新spec-task被实质消费，独立结果/供件/验收/恢复可执行；同作者和两次调用保全。
失败：根本没新家、七空标题、无任务正文或先删旧模板均不通过，不拿新规划通过代本条。
证据：预期保留旧入口回执、同稿任务节/地图/覆盖与独立开工原答；尚非执行事实。
来源：p3design17—24；task-maker73—103；009第14—28行；source_status=current。
承接：P9首次独立判定；FR=FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-020、FR-ROUTE-022。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现build-prd同稿真输入；旧prd模板保留。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-PRD-CARD按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 10：新规划逐包交独立任务链

- [ ] **AC-ROUTE-010**：新规划逐包交独立任务链。
验证：planning首包建地图，真实第一次答复后同执笔写prd/task/覆盖，最终展示差异与真实最终答复。
通过：独立task有正文可开工，prd只整体/导航，双向能回源，旧入口继续可用。
失败：删task、覆盖空、只有路径或地图答复冒最终答复时要报缺，不以旧入口通过代本条。
证据：预期保留prd增量、独立task、覆盖、两次原答/差异与双入口结果；尚非执行事实。
来源：包五最终设计；原seq2621/2633/2640；source_status=current。
承接：P9首次独立判定；
FR=FR-ROUTE-012、FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-020、FR-ROUTE-022、
FR-ROUTE-023、FR-ROUTE-024。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：本Phase建新模板/登记；规划真实包源，不改历史任务。
成本：独立测试者约35分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-PRD-CARD按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 11：普通逐包交完整三处文件

- [ ] **AC-ROUTE-011**：普通逐包交完整三处文件。
验证：真实普通任务一包沿spec-maker写spec增量、可执行Phase与初始化后补的索引行。
通过：接手者能首改、验证和恢复，本包行未被末次重渲染冲掉。
失败：只登记未调、根本无Phase、仅index或漏本包AC不通过；删除Phase后读口点名缺文件。
证据：预期保留三处业务件、入口/材料命令与接手原答；尚非执行事实。
来源：包四最终决定优先于旧末次索引段；source_status=current。
承接：P10首次独立判定；FR=FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：已验规格/Phase作者与reader作为固定供件。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-LIGHT-MATERIALS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 12：普通文件本包与全套各有审

- [ ] **AC-ROUTE-012**：普通文件本包与全套各有审。
验证：用真实普通业务件做逐包四面审、全套跨包五面审，并给一处接口断链负例。
通过：独立非作者的结论对应实际对象，阻塞回原作者，跨包冲突有位置。
失败：日志detail冒文件审、少看对象或未处置阻塞仍进最终确认，不通过。
证据：预期保留独立署名、两对象原件、原发现/同作者处置与窄复验；尚非执行事实。
来源：包十二design16—69；普通审保持独立；source_status=current。
承接：P11首次独立判定；FR=FR-ROUTE-025。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：阶段十真文件；异源失败保原事实，不冒通过。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P3-REVIEW-CONTRACT按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 13：规划文件审与分节审各有对象

- [ ] **AC-ROUTE-013**：规划文件审与分节审各有对象。
验证：用新prd/tasks/覆盖做本包/整体文件审，另核原分节审；移去task和覆盖作反例。
通过：各对象各有结论与处置，文件落盘后才审文件，阻塞回原task作者。
失败：未产task已称审过、detail/分节结论冒文件结论或缺覆盖仍放行，指出无对象/缺本层结论。
证据：预期保留分节/文件分开原件、缺件负控和处置；尚非执行事实。
来源：包十二design19—45/47—69/76—81；source_status=current。
承接：P12首次独立判定；FR=FR-ROUTE-025。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：阶段九真实独立task；共同边界承接十一后写。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-PRD-REVIEW按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 14：三类型核对读正确材料

- [ ] **AC-ROUTE-014**：三类型核对读正确材料。
验证：复杂/普通各取真实存量材料，规划取阶段九真实独立tasks，再给缺任务负例。
通过：结果定位正确Phase或task/覆盖，旧报告consumer仍读到真实判词。
失败：三路套Phase表、规划缺task因无Phase被跳过或旧报告块不可读，不通过。
证据：预期保留三类实际结果、改前后独立消费与缺任务原错；尚非执行事实。
来源：包十二分型＋包十一spec-analyze；source_status=current。
承接：P13首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-026。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：真实存量复杂/普通；新规划正例不能用无tasks旧prd。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-C07-AUTHORING按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 15：真账支持可省或无发现结论

- [ ] **AC-ROUTE-015**：真账支持可省或无发现结论。
验证：打开存量真实成本行和疑似重复动作两头ref，写怎么省及代价或有据说无。
通过：结论回原列/同命令/同输入/观察范围，缺列与无提交窗限定清楚；报告主张某动作造成返工时，对照同条件、只改该动作的真实结果，缺对照写假设，反例推翻主张就改归因。
失败：仅已复盘、空账、时间差或纯计数推节省时不通过；返工因果缺同条件对照却写成已证结论，或反例推翻仍不改归因时不通过；取不到真账本条未证。
证据：预期保留真账行、两头capture和独立比对；无发现给实际范围；尚非执行事实。
来源：父PRD1111—1116；包七design27—42；source_status=current。
承接：P14首次独立判定；FR=FR-ROUTE-003。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：原采集器/现存账；不得等未来或提前采本任务末账。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P2-COST按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 16：复盘三模式走对且可读回

- [ ] **AC-ROUTE-016**：复盘三模式走对且可读回。
验证：读者用真实阶段facts、单元输入和写卡原件，分别走阶段/单元/写卡模式并对新旧完整输出。
通过：阶段保归纳分类成本发布报告，单元保摘要五问证明读回，写卡不冒事后补录。
失败：单元另采成本、阶段只写五问、未读证明称完或漏原权限/顺序不通过。
证据：预期保留各模式真实输出、隔离对照和恢复原答；尚非执行事实。
来源：包十一stage-reflection；十四内部先成本后表达；source_status=current。
承接：P14首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现真实stage/单元事实；缺账分支不编成本。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-UNIT-REFLECTION按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 17：四类失败保原错并有恢复点

- [ ] **AC-ROUTE-017**：四类失败保原错并有恢复点。
验证：受控持续失败、不可重试缺件、必须改目标、超授权风险分别走现分诊。
通过：独立者指正确owner/继续点；非阻塞换路，不可重试停原外部路径。
失败：只写已处理、自替用户接受风险、无新事实反复撞或耗时逼停普通任务，判缺接管。
证据：预期保留四类真实输入/错误、处置/继续点和独立理由；尚非执行事实。
来源：父PRD1118—1123/1150；包八design35—48；source_status=current。
承接：P15首次独立判定；FR=FR-ROUTE-004、FR-ROUTE-009。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：最小受控失败或原失败入口；不制造生产严重副作用。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-AUTO-RECOVERY按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 18：事件到才续步，同文件唯一写

- [ ] **AC-ROUTE-018**：事件到才续步，同文件唯一写。
验证：现宿主一个真实等待事件、两项只读工作、两项同实例写工作按原派发机制运行。
通过：唤醒回同作业，读并行/写串行，后写者先读当前字节。
失败：轮询空转、无结果续依赖、多写主或全量回灌主会话，原操作记录必须揭示。
证据：预期保留事件/作业ref、写主派发及前后读回；尚非执行事实。
来源：父PRD1125—1130；包八派发与长任务；source_status=current。
承接：P15首次独立判定；FR=FR-ROUTE-005。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现宿主事件、受控输出文件；不加状态机。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-DISPATCH-QUALITY按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 19：真入口和缺供件对照约束开工

- [ ] **AC-ROUTE-019**：真入口和缺供件对照约束开工。
验证：派首个Phase前经真实公开入口观察受控合法副作用，再移去关键供件重放同输入。
通过：安装/宿主/业务事实分列；相关扩张遇缺供件停，原失败保持。
失败：仅安装/import/mock/旧报告便派实施，或缺供件仍放权限/并行/自动触发，不通过。
证据：预期保留真实argv/cwd/raw/副作用与关键供件负控；尚非执行事实。
来源：父PRD1132—1137；包九最终B档；source_status=current。
承接：P16首次独立判定；FR=FR-ROUTE-006、FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：当前真实受控入口；不扩生产权限，不判发布启用。
成本：独立测试者约30分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-PHASE-READINESS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 20：最终单元方法完整且语义保全

- [ ] **AC-ROUTE-020**：最终单元方法完整且语义保全。
验证：搬迁后真Phase卡沿现声明读run-phase；再以同输入新旧隔离执行者交完整本轮输出。
通过：首动作、各步产物/读者/失败/恢复可执行，阶段保口径，单元收细节，角色不变。
失败：仅有八锚无方法、漏交付称完、只读者变writer或冻结语义丢失，不通过。
证据：预期保留原句到落点、真实单元输出、八锚caller消费与隔离理由；尚非执行事实。
来源：包九搬迁＋包十一run-phase；正文冻结具体源；source_status=current。
承接：P16首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：hardening/P6-repair-cycle原卡只读；两合同九断言由独立owner窄审。
成本：独立测试者约35分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P4-UNIT-DELEGATION按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 21：接手者从当前真交接续做

- [ ] **AC-ROUTE-021**：接手者从当前真交接续做。
验证：新旧隔离接手者用同一真实stage底座发布/读回唯一交接，定位当前对象与未决。
通过：能指出已做/未做/谁补/从哪续，前八行及现状态语义保留。
失败：仅发布成功字样、路径不可读、旧交接冒当前成功或缺成本复盘仍称完成，不通过。
证据：预期保留绝对交接ref、真实接手动作/原答与缺项分支；尚非执行事实。
来源：包十一stage-handoff及前八行保护修订；source_status=current。
承接：P17首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：已有真实stage/facts/复盘；主体不依赖新reflection功能。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P9-COST-READING按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 22：日志保真原需到原答不断

- [ ] **AC-ROUTE-022**：日志保真原需到原答不断。
验证：隔离作者拿相同真实需求/答复/外置事实写受控日志，下一位沿来源读回。
通过：原需/决定/真答/未决可定位，缺源缺答明确，不建第二意图表。
失败：已确认三字、代理推荐、标题猜事实或断指针冒完成，独立读者指缺原义。
证据：预期保留两版实际日志、原问答/外置ref及追溯原答；尚非执行事实。
来源：包十一decision-logdesign236—263；source-recovery边界；source_status=current。
承接：P18首次独立判定；FR=FR-ROUTE-020、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：本任务原源只读；受控输出不写历史原件。
成本：独立测试者约25分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-LOG-V2-TERMINAL按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 23：完整最终字节装配和必要联合链

- [ ] **AC-ROUTE-023**：完整最终字节装配和必要联合链。
验证：最终全交付字节装载现bundle/resolver，沿普通/规划真入口跑必要联合点并读沿途首判。
通过：登记/依赖/指针/步骤可重放，各需求已在所属Phase首判，汇合不改原结论。
失败：仅旧局部绿/清单、无法装载，或前项未首判在末阶段补签，都不能收口。
证据：预期保留最终字节身份、装载/两路线capture与沿途独立原件表；尚非执行事实。
来源：已采纳十九项末验收；不改生产文件；source_status=current。
承接：P19首次独立判定；FR=FR-ROUTE-008、FR-ROUTE-011、FR-ROUTE-012、FR-ROUTE-018（汇合消费，不作首判分母；各 FR 首判见其声明的 AC，汇合不改原结论）。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：各Phase真实供件；原发布闭包/入口，不建框架。
成本：独立测试者约30分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-FINAL-COVERAGE按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 24：轻档字节与内部结果保护

- [ ] **AC-ROUTE-024**：轻档字节与内部结果保护。
验证：四档入口和共享方法/检查器改前后，取现轻档同真实输入回放内部步骤与产物。
通过：small文件原字节保留，同输入内部选择/确认/产物/动作不因共享新规改变。
失败：顺带修small旧指针、改内部分诊拆法，或共享义务改变相同输入结果，不通过。
证据：预期保留small字节及同输入实际行为对照；二三共享改动各定向复核；尚非执行事实。
来源：D01 restored原话；四档最终确认；source_status=current。
承接：P1首次独立判定；FR=FR-ROUTE-001。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：现轻档真实材料与原输入；只防本轮回归。
成本：独立测试者约15分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-LIGHT-MATERIALS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 25：估算有人读，去重不删必要复验

- [ ] **AC-ROUTE-025**：估算有人读，去重不删必要复验。
验证：真实计划与真账对三类预算和原consumer，再比较同/异输入取证及真实等待。
通过：phase_budget/acceptance_cost_total仍用于计划/验收，execution_budget可选不成为硬停止线。
失败：空执行预算阻修、不同输入复验被删或估算冒实际成本不通过。
证据：预期保留预算原读回、两头操作及独立成本判断；尚非执行事实。
来源：父PRD1139—1144；包七模板消费；source_status=current。
承接：P14首次独立判定；FR=FR-ROUTE-007、FR-ROUTE-023。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：原模板和stage-cost；既有工具缺陷留原owner不扩scope。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P7-GATE-EXIT按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 26：整体边界未长出另一套平台

- [ ] **AC-ROUTE-026**：整体边界未长出另一套平台。
验证：独立者按实际diff/caller/原需逐项核新增机制、受保护范围和延期面。
通过：每项有当前consumer与真实源，七public/原事实底座/已定路线保持。
失败：新调度器/预算硬门/许可链、写历史、擅启第二趟或冒用户风险承担都不能收口；新增审查轨、提高审查面，或让已定路线承担更重审查，不通过（「不改审查强度」指路线选择不改变审查的层数与面，不是禁止修 bug）。依据：用户 2026-12-02 决定（T2 方案 A）。
证据：预期保留真实diff/caller、有源与删除测试判读及未覆盖面；尚非执行事实。
来源：R008/父PRD1082—1084；source-recovery006；source_status=current。
承接：P19首次独立判定；FR=FR-ROUTE-008。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者，最后变更后至本Phase交回前。
数据与资源：最终真实diff/原件；空findings或数量不作唯一依据。
成本：独立测试者约20分钟，人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-FINAL-COVERAGE-SCAN按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 27：五支写卡技能只剩一套写法，陌生人照技能写出一张能开工的卡

- [ ] **AC-ROUTE-027**：五支写卡技能只剩一套写法，陌生人拿一份已认意图能写出一张能开工的卡。
验证（**2026-12-04 按用户裁定 A 修正交付集**：原写「只拿改后五支技能」，实测五支正文指向 8 支，「只拿五支」与产品设计直接冲突——`spec-maker` 明写「写法读 `spec-specify`／`spec-plan`／`spec-clarify`，不在本技能复制」，要求自足只能把正文抄进五支、违反 P-001）：`p21-stranger-writer` 拿**五支写卡技能 + 各支开头「开工前备齐哪些件」声明的全部依赖件**（现为 8／6／7／6／16 份，**必须一次备齐、不许边写边发现**）+ 一份已认意图与一个包目标，**从第 1 步走到第 12 步**（`spec-maker` 现为 12 步，`bc42d684` 由 7 步改成 12 步；走到第 7 步会漏掉后 5 步产物）；再由 `p21-gate-reader` 拿「一句换说法的假意图」与「每步产物只写名字、承接列空指的卡」各撞一次；再由 `p21-action-reader` 把四个动作各真做一次（跑一次机械自检记 exit、贴卡记时间、同源异源各派一路、交付落 `phases/` 且证据目录无副本）。
通过：卡、产物路径清单、承接表「由哪一步产生」、停点原话四样齐；**12 步各自的 `产物` 行路径逐个能打开**；承接列无空指；四个动作在五支各一处且指同一内核节；两份坏材料都停在被点名的那一句并报出缺哪一件；**另加（按 A 的核心）**：五支开头那句「开工前备齐哪些件」列出的依赖**与该支正文实际指到的一致**（机器核：`grep` 两集合相等，缺一或多一都判红），且回放者**在动第一步之前**就把它们备齐——回放记录里要能看到「先备齐清单、再走到第 12 步」这个顺序，边写边找件即判未过。
**另须两条真行为回放（缺一即假绿）**：①`N-035` normal 路线派一个只读 `spec-specify` 的写者、planning 路线派一个只读 `spec-prd` 的写者，各验「只交本件、不兼写 Phase／task」；②`N-045` 五支技能＋四阶段技能九处「谁派测试／谁派判者／谁写 `verdict`」只有一套说法，并用现存冲突原句作负例核过。「技能里写了身份」或「`grep` 命中口径句」都不能替代这两条。
失败：任一产物行只写名字、承接列写「见实施阶段」、四个动作只在三支里出现、坏材料放行、改卡后重发整卡首审，任一出现即不通过。
反例：把 `skills/phase-maker/SKILL.md` 第 4 步的「自检」改成「自查」，同时删掉 `skills/task-maker/SKILL.md` 里同名动作；`grep -c 自检` 仍命中、字符串判据全绿，但 `p21-action-reader` 按四个动作真做第二件（贴卡）时找不到对应动作，必须判红。
证据：预期保留三次回放原件与下游接受记录；证据根 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/`（`face-1/`…`face-3/`、各含 `consumer-run/`）；尚非执行事实。
来源：包 13 D-1…D-13（`decision-log.md` 第 3 段包 13 行起）；意图 N-017、N-018、N-019、N-021、N-028、N-030、N-031、N-032、N-033、N-033a、N-035、N-036、N-037、N-040、N-043、N-044、N-045、N-050、N-053；source_status=current。
承接：P21首次独立判定；FR=FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者（卡里点名 `p21-judge`），最后变更后至本Phase交回前；不成环——本条不设「等别的 AC 判过再判」，裁判只读本 Phase 三次回放原件。
数据与资源：改后五支技能与一份已认意图（任务根 `2026-12-03-141`／`-210`）；包目标取 `decision-log.md` 包 13 行；坏例只在同进程 scratch 造，原件只读。
成本：独立测试者约 40 分钟（三次回放各约 12 分钟），人读估算；失败按新事实定向复验，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P21-WRITING-SKILLS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 28：一组坏材料喂进去，门或审查必须变红并说清缺什么

- [ ] **AC-ROUTE-028**：一组坏材料喂进去，门或审查必须变红并说清缺什么。
验证：`p22-bad-material-feeder` 在同进程 scratch 造九份坏材料（删光正文的卡、只留标题的骨架卡、每格占位词、证据全缺、多行互相矛盾、缺范围清单或缺基线 commit 的审查请求、缺第 N 件交付、只有「清步骤」说明没有 `trace.jsonl`、不含原则字节的审查请求）逐份喂进对应入口；`p22-calc-a` 与 `p22-calc-b` 互不通信，各算同一份多行材料的档位并各抄一遍 `check-phase-acceptance` 措辞与 exit；`p22-stranger-stepper` 只拿一张真卡与卡内指针给的输入真走第一步。
通过：九份全红且每份报出「缺哪件／哪一句／停在哪一步」；两人算出同一档位且措辞里不出现可被当功能结论的「通过」；陌生人说出首读符号、首改路径、判错动作并交出一小步真实产物。
失败：任一份绿；只报「缺件」不报缺哪件；换人算出不同档位；证据目录里只有「写清步骤」没有真跑痕迹，任一项出现即不通过。
反例：在 `tools/cli/check-phase-acceptance.mjs` 只把输出里的「通过」替换成「OK」，`evidenceIsReadable` 与 exit 一字不改；第 ④ 份（证据全缺）仍印 `OK`、`4 rows; 0 failed`、exit 0，`p22-judge` 必须判该份未解决。读数取 `node tools/cli/check-phase-acceptance.mjs --phase=<P7 卡>` 的汇总行与 exit，前提是该卡执行时的当前字节。
证据：预期保留九份坏材料与逐份判定、两人独立算稿、陌生人首步产物与下游接受记录；证据根 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/`；尚非执行事实。
来源：包 14 D-1…D-13（D-11…D-13 见 `decision-log.md:2013-2022`）；意图 N-022、N-023、N-024、N-026、N-027、N-038、N-039、N-041、N-046、N-048、N-049、N-051、N-052、N-054；source_status=current。
承接：P22首次独立判定；FR=FR-ROUTE-017、FR-ROUTE-025。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者（卡里点名 `p22-judge`），最后变更后至本Phase交回前；不成环——本条只读本 Phase 三次回放原件，不引用包 13／15 的验收结论。
数据与资源：现成八份由 `check-phase-acceptance.mjs` 与 `runtime/stage/stage-content-contracts.mjs` 的现有材料改造，第 ⑤ 份由本卡作者造；真实卡取 `phases/P21-writing-skills-one-route.md`。
成本：独立测试者约 45 分钟，人读估算；第 ⑤ 份造不出时该份记 `incomplete`，其余八份照跑，不成时长停止门。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P22-BAD-MATERIALS按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 29：索引能排出无环序与真实并行组，游标不被当基线

- [ ] **AC-ROUTE-029**：索引能排出无环序与真实并行组，并行时游标不被当基线。
验证：`p23-topology-reader` 只拿 `phases/index.md` 的依赖列排一次拓扑序，并抽两对「互相要对方产出」的卡核对；`p23-parallel-runner` 让三个 Phase 并行开工（或按真实并行历史回放），完后读三份回执与基线 commit，再读一次收口时的游标；`p23-boundary-reader` 只拿索引两列算出可并行组，再核 `skills/task-breakdown/SKILL.md#breakdown-package` 的用法。
通过：全行进拓扑序且无环，互等的两对被合并；三份回执各自可读、每份能对上自己的 `phase_id` 与实际 base commit（**不要求基线互不相同**：合法并行可从同一 HEAD 开工，要求不同会误拒正确实现）、收口件里不出现「游标作为基线」的用法；可并行组算得出，文档里没有把冲突图当包界判据的句子。
失败：排不出却写「已定序」；拿冲突图定包界；用「先写哪个文件」当顺序，任一项出现即不通过。**「两个 Phase 的记录互不覆盖」不在本条判**（归 AC-ROUTE-030），本条不冒领。
反例：把 P2 被 P4／P5／P6 依次覆盖那次实测（B-5 原件）当输入重放：只留最后一条覆盖后的游标、前两条回执缺失，收口件却写「三路并行完成」；`p23-judge` 必须判不合格。
证据：预期保留拓扑序算稿、三份并行回执与基线、可并行组算稿与包界用法判读；证据根 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/`；尚非执行事实。
来源：包 15 D-1…D-4；意图 N-042、N-047；source_status=current（包 15 记这两条「未由用户逐条认过，`unresolved`，确认人=用户」；登记 AC 不改该状态）。
承接：P23首次独立判定；FR=FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者（卡里点名 `p23-judge`），最后变更后至本Phase交回前；不成环——本条不要求 AC-ROUTE-030 先判，分键那一面明确划出。
数据与资源：`phases/index.md` 执行时的真实行；三份回执取 `quality/reviews/` 与 `quality/evidence/build-code/P23/` 下的原件；负例只读。
成本：独立测试者约 35 分钟，人读估算；真不可并行时记 `incomplete` 与 owner，不把「允许并行」写成已并行。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P23-SCHEDULE按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

### 验收 30：进度按阶段分开存，同 stage 内两个 Phase 同时写互不覆盖（宪法级，单独验证）

- [ ] **AC-ROUTE-030**：进度按 Phase 分开存，同一 build-code stage 内两个 Phase 同时写互不覆盖（宪法级，单独验证，不并批）。
验证：`p24-two-stage-writer` **先写新用例再实现**（用例先在基线跑红，再改写入侧与读取侧让它转绿），走真实读写入口（不手改 `facts.jsonl`）让同一 build-code stage 内两个 Phase 在同一 task 上各写一次进度，完后读 `facts.jsonl`：两条记录是否都在、能否各按自己的 `phase_id` 读到；`p24-const-reader` 读改后 `CONSTITUTION.md:174` 那一句，核「只定位位置、不证明完成、不形成历史序列」是否仍在。
通过：**三面各出原件**——①**分键**：同一 stage 内两条记录都在、各自可读、后写者读到的是自己那条、先写者记录未被覆盖；②**同 Phase 重写**：再写一次同一 Phase 后原始 `facts.jsonl` 记录**仍恰好两条**，该 Phase 返回新值、另一 Phase 值不变（抓 append-only）；③**并发重叠**：两个写入者在**取锁之前**用 barrier 对齐起跑线后同时进入，写完两 Phase 记录与各自值都在、且两次调用都正常结束（抓 lost update；卡点若放在「读到同一旧状态之后」会让加锁实现死锁，故必须放在取锁之前）；另有一条无锁负例证明该用例真会红；宪法一句已分键、语义未放宽、无新增条款编号、`constitution-checklist.md` **零改动**（2026-12-03 裁定：本卡只改一句既有条款的正文、不动条款编号，F8「不新增第二套进度平台」继续管，故清单不加无独立判法的新行）。
失败：只剩一条记录；**`constitution-checklist.md` 被改动**（含自行新增无判法的行）；把「进度不证明完成」改掉；只造出两条不同 stage（如 `build-code` 与 `build-plan`）的记录冒充分键；先实现后补用例（改前红无法观察到），任一项出现即不通过。
反例：把 `tools/cli/stage-runtime.mjs` 的写入保持为写同一 stage row 的同一个 `phase_progress` 键、`phase_id` 不参与取键；两 Phase 各写一次后 `facts.jsonl` 只剩一条，`p24-judge` 必须判不合格（读法：`grep -c phase_progress facts.jsonl` 与逐行读 `stage`／`phase_id` 两个键）。再造一份写 `stage: "build-plan"` 的「假分键」记录同样判不合格——那不是本条缺陷面。
证据：预期保留两次写入／两次读取的真实痕迹、改后宪法与清单字节、用户裁决原件；证据根 `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/`；尚非执行事实。
来源：用户 2026-12-03 裁决「统一，按阶段分键」＋已落地的那句（`CONSTITUTION.md:174`，用 `git diff CONSTITUTION.md` 核工作区字节）；意图 N-055（作 N-042 的宪法分支登记，见 `decision-log.md` 第 3 段末「更正 2」与「不入包的需求：N-055」）；source_status=current。
承接：P24首次独立判定；FR=FR-ROUTE-020。
判定方式：只能人读；命令采集辅助，不以结构通过代效果。
判者与时点：本Phase非作者的独立测试者（卡里点名 `p24-judge`），最后变更后至本Phase交回前；不成环——两次回放各自独立成立，不引用包 13／14／15 的验收结论。
数据与资源：任务根 `facts.jsonl` 的 stage row 副本（受控 scratch）；宪法与清单取改后字节；用户裁决取 `quality/evidence/build-code/P24/user-approval.md`（未取得时该面记 `blocked-by-user`）。
成本：独立测试者约 30 分钟，人读估算；写乱历史记录时立即停并保留原失败。
最小充分理由：同真输入的正反结果量本条对象，已验前置只读复用。
证据计划：判什么=本条交付；怎么判=ORACLE-P24-PROGRESS-SPLIT按本条正反例看实质结果；
从哪来=本Phase唯一capture/业务原件；谁提供=本Phase作者与独立测试者；
何时=本Phase交回；成本类=命令级/独立人读；缺件=保真实尝试/缺面/原owner/恢复条件，
语义未判保incomplete，外部不可用保unavailable，不写未来已跑。

## Appendix C：每个 ORACLE 名落到哪、跑成什么、能不能代表本条（2026-12-02 按代码反向修正）

**起因**：本规格原登记 44 个以 ROUTE 段与 REVIEW 段命名的 ORACLE 标签（用户口径 43，本树实数为 44），在 `tests/`、`tools/`、`runtime/`
全部 **0 命中**——按本规格自拟的标签，从来没有对应用例。代码里真实在跑 311 个 `ORACLE-*`，
其中 **249 个真进了断言**（`describe`/`test`/`it` 标题或文件头注记），另 62 个只作 fixture 数据。
按用户 2026-12-02「以代码为准、反向修 spec」的决定，本附录登记每条 AC 现在挂的真实标签、
实测读数与它到底能代表多少。**代码里那 311 个名字一个没改。**

| AC | 现挂 ORACLE 名 | 首处断言文件 | 实测读数（2026-12-02） | 红在哪 | 能代表本条多少 |
| --- | --- | --- | --- | --- | --- |
| AC-ROUTE-001 | `ORACLE-FLOW-STEPS` | `tests/contract/make-decision-flows.test.mjs` | 1 failed | 29 passed | 红在 root keeps N6 15 slugs（非本组） | 弱：FLOW-STEPS 验的是入口展示与步骤形状，不验「两条路线首动作真的不同」 |
| AC-ROUTE-002 | `ORACLE-FLOW-STEPS` | `tests/contract/make-decision-flows.test.mjs` | 1 failed | 29 passed | 红在 root keeps N6 15 slugs（非本组） | 弱：同上，翻译与分型拆包的效果无机器面 |
| AC-ROUTE-003 | `ORACLE-UNIT-RULES` | `tests/contract/unit-kernel-wiring.test.mjs` | 14 passed | 绿 | 较强：ORACLE-UNIT-RULES 直接断言本条的机器可查面 |
| AC-ROUTE-004 | `ORACLE-DIRECTION-HANDOFF` | `tests/contract/direction-handoff-source.test.mjs` | 7 passed | 绿 | 较强：ORACLE-DIRECTION-HANDOFF 直接断言本条的机器可查面 |
| AC-ROUTE-005 | `ORACLE-N11-FIVE-CATEGORIES` | `tests/contract/n11-discussion-quality.test.mjs` | 2 failed | 21 passed | 红在 ORACLE-N11-STEP-COVERAGE（非本组） | 较强：ORACLE-N11-FIVE-CATEGORIES 直接断言本条的机器可查面 |
| AC-ROUTE-006 | `ORACLE-C07-AUTHORING` | `tests/contract/phase-contract-prose.test.mjs` | 49 passed | 绿 | 中：C07-AUTHORING 验散文可读与句长，不验「两版作者谁交出完整 spec」 |
| AC-ROUTE-007 | `ORACLE-PLAN-FIRST` | `tests/contract/phase-author-first-card.test.mjs` | 2 failed | 8 passed | 红在「公开首卡」「改坏必红」（非首卡方法用例） | 较强：ORACLE-PLAN-FIRST 直接断言本条的机器可查面 |
| AC-ROUTE-008 | `ORACLE-P2-CURRENT-V2-CHECKLIST` | `tests/contract/decision-evidence-consumption.test.mjs` | 6 failed | 121 passed | 含本组相关红，须归因 | 弱：验的是 checklist 形状与旧列降级，不验「旧材料被原 reader 读对」的效果 |
| AC-ROUTE-009 | `ORACLE-PRD-CARD` | `tests/contract/prd-task-section-consumption.test.mjs` | 7 passed | 绿 | 较强：ORACLE-PRD-CARD 直接断言本条的机器可查面 |
| AC-ROUTE-010 | `ORACLE-PRD-CARD` | `tests/contract/prd-task-section-consumption.test.mjs` | 7 passed | 绿 | 较强：ORACLE-PRD-CARD 直接断言本条的机器可查面 |
| AC-ROUTE-011 | `ORACLE-LIGHT-MATERIALS` | `tests/contract/light-material-set.test.mjs` | 19 passed | 绿 | 弱：LIGHT-MATERIALS 验轻档材料许可面，不验普通三处文件齐备 |
| AC-ROUTE-012 | `ORACLE-P3-REVIEW-CONTRACT` | `tests/contract/review-materials-contract.test.mjs` | 57 passed | 绿 | 中：验材料九面与共享首句，不验独立署名与两对象原件 |
| AC-ROUTE-013 | `ORACLE-PRD-REVIEW` | `tests/contract/prd-sectional-review.test.mjs` | 5 passed | 1 failed | 红在「不引入新的用户答复要求」 | 较强：ORACLE-PRD-REVIEW 直接断言本条的机器可查面 |
| AC-ROUTE-014 | `ORACLE-C07-AUTHORING` | `tests/contract/phase-contract-prose.test.mjs` | 49 passed | 绿 | 弱：C07-AUTHORING 验散文，不验三类型各自读对材料 |
| AC-ROUTE-015 | `ORACLE-P2-COST` | `tests/contract/acceptance-plan.test.mjs` | 1 failed | 92 passed | 红在 ORACLE-P3-CONTROL（非本组） | 中：验七字段与预算分支，不验真账结论对不对 |
| AC-ROUTE-016 | `ORACLE-UNIT-REFLECTION` | `tests/contract/unit-reflection-wiring.test.mjs` | 12 passed | 绿 | 较强：ORACLE-UNIT-REFLECTION 直接断言本条的机器可查面 |
| AC-ROUTE-017 | `ORACLE-AUTO-RECOVERY` | `tests/contract/auto-recovery.test.mjs` | 14 failed | 5 passed | 红即本组：三列四类表不存在 | 较强：ORACLE-AUTO-RECOVERY 直接断言本条的机器可查面 |
| AC-ROUTE-018 | `ORACLE-DISPATCH-QUALITY` | `tests/contract/dispatch-quality.test.mjs` | 6 failed | 39 passed | 含本组相关红，须归因 | 较强：ORACLE-DISPATCH-QUALITY 直接断言本条的机器可查面 |
| AC-ROUTE-019 | `ORACLE-PHASE-READINESS` | `tests/contract/readiness-probe-output.test.mjs` | 4 passed（build-code-readiness 33 passed） | 绿 | 较强：ORACLE-PHASE-READINESS 直接断言本条的机器可查面 |
| AC-ROUTE-020 | `ORACLE-P4-UNIT-DELEGATION` | `tests/contract/p4-unit-roles.test.mjs` | 12 passed | 2 failed | 红在 B12、四阶段上下文 | 较强：ORACLE-P4-UNIT-DELEGATION 直接断言本条的机器可查面 |
| AC-ROUTE-021 | `ORACLE-P9-COST-READING` | `tests/contract/p9-stage-reflection-handoff.test.mjs` | 5 passed | 绿 | 较强：ORACLE-P9-COST-READING 直接断言本条的机器可查面 |
| AC-ROUTE-022 | `ORACLE-LOG-V2-TERMINAL` | `tests/contract/decision-evidence-consumption.test.mjs` | 6 failed | 121 passed | 含本组相关红，须归因 | 较强：ORACLE-LOG-V2-TERMINAL 直接断言本条的机器可查面 |
| AC-ROUTE-023 | `ORACLE-FINAL-COVERAGE` | `tests/contract/c05-final-coverage.test.mjs` | 2 passed | 绿 | 较强：ORACLE-FINAL-COVERAGE 直接断言本条的机器可查面 |
| AC-ROUTE-024 | `ORACLE-LIGHT-MATERIALS` | `tests/contract/light-material-set.test.mjs` | 19 passed | 绿 | 中：验轻档字节与许可，不验同输入内部结果不变 |
| AC-ROUTE-025 | `ORACLE-P7-GATE-EXIT` | `tests/contract/stage-cost-branch.test.mjs` | 8 passed | 绿 | 较强：ORACLE-P7-GATE-EXIT 直接断言本条的机器可查面 |
| AC-ROUTE-026 | `ORACLE-FINAL-COVERAGE-SCAN` | `tests/contract/final-chain-runner.test.mjs` | 6 failed | 274 passed | 含本组相关红，须归因 | 弱：FINAL-COVERAGE-SCAN 验终末扫描签名，不验「没长出第二套平台」 |

**三条必读**：

1. **标签存在 ≠ 本条语义被机器验过。** 上表「能代表本条多少」一列里标「弱」的，
   机器只覆盖一个相关子面，AC 本身的效果仍只能人读。
2. **30 条 AC 全部仍是「只能人读」判**，本附录不改任一条的 `判定方式`。
   判者是各 Phase 卡的「非作者的独立测试者」，时点是该 Phase 交回前。
   机器命令只作定位与反证工具：红必须逐条说清是谁的红，绿一律不能替代判读。
3. **不许用 `grep` 计数或 `-t <标签>` 过滤式当门禁「证明通过」。**
   本仓已复现 5 次「零命中退 0」假绿（`quality/evidence/reviews/false-green-gate-sweep-20261202.md`）。

**真红不掩盖**：上表实测里有 5 个标签所在文件当前是红的，其中
`ORACLE-AUTO-RECOVERY` 的 14 条红正是本组自身（三列四类表不存在），
其余 4 个（FLOW-STEPS、P2-COST、P4-UNIT-DELEGATION、PRD-REVIEW 等）的红归既有其他组。
这些红**不是本次改名引入的**：改名前后代码零改动，读数一致。

## Appendix B：编号怎样对应？

这是唯一中文编号与机器编号对照表，来源与Phase链不再造第二张编号总表。

| 正文编号 | 机器编号 |
| --- | --- |
| 需求 1 | FR-ROUTE-001 |
| 需求 2 | FR-ROUTE-002 |
| 需求 3 | FR-ROUTE-003 |
| 需求 4 | FR-ROUTE-004 |
| 需求 5 | FR-ROUTE-005 |
| 需求 6 | FR-ROUTE-006 |
| 需求 7 | FR-ROUTE-007 |
| 需求 8 | FR-ROUTE-008 |
| 需求 9 | FR-ROUTE-009 |
| 需求 10 | FR-ROUTE-010 |
| 需求 11 | FR-ROUTE-011 |
| 需求 12 | FR-ROUTE-012 |
| 需求 13 | FR-ROUTE-013 |
| 需求 14 | FR-ROUTE-014 |
| 需求 15 | FR-ROUTE-015 |
| 需求 16 | FR-ROUTE-016 |
| 需求 17 | FR-ROUTE-017 |
| 需求 18 | FR-ROUTE-018 |
| 需求 19 | FR-ROUTE-019 |
| 需求 20 | FR-ROUTE-020 |
| 需求 21 | FR-ROUTE-021 |
| 需求 22 | FR-ROUTE-022 |
| 需求 23 | FR-ROUTE-023 |
| 需求 24 | FR-ROUTE-024 |
| 需求 25 | FR-ROUTE-025 |
| 验收 27 | AC-ROUTE-027（P21 首判） |
| 验收 28 | AC-ROUTE-028（P22 首判） |
| 验收 29 | AC-ROUTE-029（P23 首判） |
| 验收 30 | AC-ROUTE-030（P24 首判，宪法级单独验证） |
| 需求 26 | FR-ROUTE-026 |
| 验收 1 | AC-ROUTE-001 |
| 验收 2 | AC-ROUTE-002 |
| 验收 3 | AC-ROUTE-003 |
| 验收 4 | AC-ROUTE-004 |
| 验收 5 | AC-ROUTE-005 |
| 验收 6 | AC-ROUTE-006 |
| 验收 7 | AC-ROUTE-007 |
| 验收 8 | AC-ROUTE-008 |
| 验收 9 | AC-ROUTE-009 |
| 验收 10 | AC-ROUTE-010 |
| 验收 11 | AC-ROUTE-011 |
| 验收 12 | AC-ROUTE-012 |
| 验收 13 | AC-ROUTE-013 |
| 验收 14 | AC-ROUTE-014 |
| 验收 15 | AC-ROUTE-015 |
| 验收 16 | AC-ROUTE-016 |
| 验收 17 | AC-ROUTE-017 |
| 验收 18 | AC-ROUTE-018 |
| 验收 19 | AC-ROUTE-019 |
| 验收 20 | AC-ROUTE-020 |
| 验收 21 | AC-ROUTE-021 |
| 验收 22 | AC-ROUTE-022 |
| 验收 23 | AC-ROUTE-023 |
| 验收 24 | AC-ROUTE-024 |
| 验收 25 | AC-ROUTE-025 |
| 验收 26 | AC-ROUTE-026 |
| 阶段 1 | P1 |
| 阶段 2 | P2 |
| 阶段 3 | P3 |
| 阶段 4 | P4 |
| 阶段 5 | P5 |
| 阶段 6 | P6 |
| 阶段 7 | P7 |
| 阶段 8 | P8 |
| 阶段 9 | P9 |
| 阶段 10 | P10 |
| 阶段 11 | P11 |
| 阶段 12 | P12 |
| 阶段 13 | P13 |
| 阶段 14 | P14 |
| 阶段 15 | P15 |
| 阶段 16 | P16 |
| 阶段 17 | P17 |
| 阶段 18 | P18 |
| 阶段 19 | P19 |
| 阶段一任务 1 | P1/T001 |
| 阶段一任务 2 | P1/T002 |
| 阶段二任务 1 | P2/T001 |
| 阶段二任务 2 | P2/T002 |
| 阶段二任务 3 | P2/T003 |
| 阶段三任务 1 | P3/T001 |
| 阶段三任务 2 | P3/T002 |
| 阶段三任务 3 | P3/T003 |
| 阶段三任务 4 | P3/T004 |
| 阶段三任务 5 | P3/T005 |
| 阶段四任务 1 | P4/T001 |
| 阶段四任务 2 | P4/T002 |
| 阶段五任务 1 | P5/T001 |
| 阶段五任务 2 | P5/T002 |
| 阶段六任务 1 | P6/T001 |
| 阶段六任务 2 | P6/T002 |
| 阶段七任务 1 | P7/T001 |
| 阶段七任务 2 | P7/T002 |
| 阶段七任务 3 | P7/T003 |
| 阶段七任务 4 | P7/T004 |
| 阶段七任务 5 | P7/T005 |
| 阶段七任务 6 | P7/T006 |
| 阶段七任务 7 | P7/T007 |
| 阶段八任务 1 | P8/T001 |
| 阶段八任务 2 | P8/T002 |
| 阶段八任务 3 | P8/T003 |
| 阶段八任务 4 | P8/T004 |
| 阶段八任务 5 | P8/T005 |
| 阶段九任务 1 | P9/T001 |
| 阶段九任务 2 | P9/T002 |
| 阶段九任务 3 | P9/T003 |
| 阶段九任务 4 | P9/T004 |
| 阶段十任务 1 | P10/T001 |
| 阶段十任务 2 | P10/T002 |
| 阶段十任务 3 | P10/T003 |
| 阶段十一任务 1 | P11/T001 |
| 阶段十一任务 2 | P11/T002 |
| 阶段十一任务 3 | P11/T003 |
| 阶段十一任务 4 | P11/T004 |
| 阶段十二任务 1 | P12/T001 |
| 阶段十二任务 2 | P12/T002 |
| 阶段十二任务 3 | P12/T003 |
| 阶段十二任务 4 | P12/T004 |
| 阶段十三任务 1 | P13/T001 |
| 阶段十三任务 2 | P13/T002 |
| 阶段十四任务 1 | P14/T001 |
| 阶段十四任务 2 | P14/T002 |
| 阶段十四任务 3 | P14/T003 |
| 阶段十五任务 1 | P15/T001 |
| 阶段十五任务 2 | P15/T002 |
| 阶段十六任务 1 | P16/T001 |
| 阶段十六任务 2 | P16/T002 |
| 阶段十七任务 1 | P17/T001 |
| 阶段十七任务 2 | P17/T002 |
| 阶段十七任务 3 | P17/T003 |
| 阶段十七任务 4 | P17/T004 |
| 阶段十七任务 5 | P17/T005 |
| 阶段十八任务 1 | P18/T001 |
| 阶段十八任务 2 | P18/T002 |
| 阶段十八任务 3 | P18/T003 |
| 阶段十九任务 1 | P19/T001 |
| 阶段十九任务 2 | P19/T002 |

## 机器字段（校验器用，人可跳过）

以下沿原字段声明，不以ID出现冒行为已经兑现。

### 原件基准在哪里？

本任务库根见下表「任务库根」行；文中quality相对ref均按该根读取。
工作区路径按验收对象与日志E001认证。
各包研究源为该根quality/evidence/decision-maker/p1至p12目录。
当前大纲源为「大纲014」行，稳定拆分补记为「拆分补记009」行。
真来源恢复001/002/004/005在Source列直链；003为授权/最终确认，006为治理边界。
HEAD为读取快照提交，ADR为架构决定编号，TCR为原测试合同变更审查；本任务不造ADR。
PFACT为产品事实状态，OPEN为未决追踪，RED为目标断言失败，PASS为独立通过。
GLOSSARY是术语表，SKILL是技能方法文件，HTML/TSX是仓内已有页面/组件源码类型。

下表收正文引用的长路径原件，正文只写短号。

| 短号 | 原件路径（除任务库根外均相对任务库根） |
| --- | --- |
| 任务库根 | /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 |
| 恢复001 | quality/evidence/build-plan/source-recovery/2026-11-30-001-n013-question-and-reply.json |
| 恢复002 | quality/evidence/build-plan/source-recovery/2026-11-30-002-n014-question-and-reply.json |
| 恢复003 | quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json |
| 恢复004 | quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json |
| 恢复005 | quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json |
| 恢复006 | quality/evidence/build-plan/source-recovery/2026-11-30-006-recovery-result-and-governance.md |
| 补证002 | quality/evidence/build-plan/final-source-reader/2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md |
| 范围解释138 | quality/evidence/build-plan/spec-author/2026-11-30-138-root-final-union-scope-clarification.json |
| 包十一设计 | quality/evidence/decision-maker/p11/design.md |
| 大纲014 | quality/evidence/build-plan/2026-11-30-014-accepted-nineteen-outline.md |
| 拆分补记009 | quality/evidence/build-plan/plan-preparation/2026-11-30-009-outline-consolidation-adopted-19.md |
| 父路由域06 | ../archive/delivery-quality-reform-20261121/WorkflowHub-交付质量现状调研/模块优化/06-路由域.md |
| 归档测试数据 | ../archive/execution-quality-build-code-hardening-20261119/decision-log.md#48-测试数据 |

### 功能需求声明是什么？

每条声明对回同号正文，真实包内决定不是全局ADR。

- **FR-ROUTE-001**：需求 1，人工选择路线。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-001；source_status=current；
  decision_ref=当前decision-log工作包2的最终决定；
  scenario=SCN-ROUTE-001；PFACT=PFACT-001；
  AC=AC-ROUTE-001、AC-ROUTE-024。

- **FR-ROUTE-002**：需求 2，路线真正改变执行。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-002；source_status=current；
  decision_ref=当前decision-log工作包2的最终决定；
  scenario=SCN-ROUTE-002；PFACT=PFACT-001；
  AC=AC-ROUTE-001。

- **FR-ROUTE-003**：需求 3，成本账能解释可省动作。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-003；source_status=current；
  decision_ref=当前decision-log工作包7的最终决定；
  scenario=SCN-ROUTE-003；PFACT=PFACT-001；
  AC=AC-ROUTE-015。

- **FR-ROUTE-004**：需求 4，遇阻有人接手。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-004；source_status=current；
  decision_ref=当前decision-log工作包8的最终决定；
  scenario=SCN-ROUTE-004；PFACT=PFACT-001；
  AC=AC-ROUTE-017。

- **FR-ROUTE-005**：需求 5，事件等待与唯一写主。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-005；source_status=current；
  decision_ref=当前decision-log工作包8的最终决定；
  scenario=SCN-ROUTE-005；PFACT=PFACT-001；
  AC=AC-ROUTE-018。

- **FR-ROUTE-006**：需求 6，先真跑通再进入实施。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-006；source_status=current；
  decision_ref=当前decision-log工作包9的最终决定；
  scenario=SCN-ROUTE-006；PFACT=PFACT-001；
  AC=AC-ROUTE-019。

- **FR-ROUTE-007**：需求 7，估算有消费者，去重先核输入。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-007；source_status=current；
  decision_ref=当前decision-log工作包7的最终决定；
  scenario=SCN-ROUTE-007；PFACT=PFACT-001；
  AC=AC-ROUTE-025。

- **FR-ROUTE-008**：需求 8，复用原入口与事实底座。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-008；source_status=current；
  decision_ref=当前decision-log工作包跨包不建清单的最终决定；
  scenario=SCN-ROUTE-008；PFACT=PFACT-001；
  AC=AC-ROUTE-026。

- **FR-ROUTE-009**：需求 9，普通任务不凭耗时被劝停。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/
    2026-11-30-005-original-interaction-and-intent-confirmation.json；
  source_event=9；origin_requirement=R-009；source_status=current；
  decision_ref=当前decision-log工作包2的最终决定；
  scenario=SCN-ROUTE-009；PFACT=PFACT-001；
  AC=AC-ROUTE-001、AC-ROUTE-017。

- **FR-ROUTE-010**：需求 10，统一入口一次交对应结果。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-000；source_status=current；
  decision_ref=当前decision-log工作包2的最终决定；
  scenario=SCN-ROUTE-010；PFACT=PFACT-001；
  AC=AC-ROUTE-001。

- **FR-ROUTE-011**：需求 11，普通每包交实施文件。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-001；source_status=current；
  decision_ref=当前decision-log工作包4的最终决定；
  scenario=SCN-ROUTE-011；PFACT=PFACT-001；
  AC=AC-ROUTE-011。

- **FR-ROUTE-012**：需求 12，规划每包交独立任务。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-002；source_status=current；
  decision_ref=当前decision-log工作包5的最终决定；
  scenario=SCN-ROUTE-012；PFACT=PFACT-001；
  AC=AC-ROUTE-010。

- **FR-ROUTE-013**：需求 13，分型拆包且只有一个标准家。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-003；source_status=current；
  decision_ref=当前decision-log工作包1的最终决定；
  scenario=SCN-ROUTE-013；PFACT=PFACT-001；
  AC=AC-ROUTE-002。

- **FR-ROUTE-014**：需求 14，前置集中到拆包方法。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-004；source_status=current；
  decision_ref=当前decision-log工作包2的最终决定；
  scenario=SCN-ROUTE-014；PFACT=PFACT-001；
  AC=AC-ROUTE-001、AC-ROUTE-002。

- **FR-ROUTE-015**：需求 15，spec及全局设计写法唯一。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-005；source_status=current；
  decision_ref=当前decision-log工作包3的最终决定；
  scenario=SCN-ROUTE-015；PFACT=PFACT-001；
  AC=AC-ROUTE-006。

- **FR-ROUTE-016**：需求 16，prd只管整体与导航。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-006；source_status=current；
  decision_ref=当前decision-log工作包3的最终决定；
  scenario=SCN-ROUTE-016；PFACT=PFACT-001；
  AC=AC-ROUTE-009、AC-ROUTE-010。

- **FR-ROUTE-017**：需求 17，Phase写法归spec-plan。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-007；source_status=current；
  decision_ref=当前decision-log工作包3的最终决定；
  scenario=SCN-ROUTE-017；PFACT=PFACT-001；
  AC=AC-ROUTE-007。

- **FR-ROUTE-018**：需求 18，五类材料分工，先读兼容。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=592；origin_requirement=N-008；source_status=current；
  decision_ref=当前decision-log工作包6的最终决定；
  scenario=SCN-ROUTE-018；PFACT=PFACT-001；
  AC=AC-ROUTE-008、AC-ROUTE-009、AC-ROUTE-010。

- **FR-ROUTE-019**：需求 19，第零至九条成为实际动作。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    final-source-reader/
    2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md；
  source_event=model945→user952（指代接受）；origin_requirement=N-009；
    source_status=current；
  第0—9条各自正文仍取基线task-breakdown#breakdown-method；五条/六段差异保留，非用户独立逐字十步。
  decision_ref=当前decision-log工作包1的最终决定；
  scenario=SCN-ROUTE-019；PFACT=PFACT-001；
  AC=AC-ROUTE-002。

- **FR-ROUTE-020**：需求 20，核心方法让新读者照着完成。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=753、1808；origin_requirement=N-010；source_status=current；
  decision_ref=当前decision-log工作包10的最终决定；
  scenario=SCN-ROUTE-020；PFACT=PFACT-001；
  AC=AC-ROUTE-001、AC-ROUTE-002、AC-ROUTE-003、AC-ROUTE-004、AC-ROUTE-005、
    AC-ROUTE-006、AC-ROUTE-007、AC-ROUTE-009、AC-ROUTE-010、AC-ROUTE-014、
    AC-ROUTE-016、AC-ROUTE-019、AC-ROUTE-020、AC-ROUTE-021、AC-ROUTE-022。

- **FR-ROUTE-021**：需求 21，意图翻译不是换词。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=753、799、863、879、911；origin_requirement=N-011；
    source_status=current；
  decision_ref=当前decision-log工作包1的最终决定；
  scenario=SCN-ROUTE-021；PFACT=PFACT-001；
  AC=AC-ROUTE-002。

- **FR-ROUTE-022**：需求 22，任务标准独立且旧入口能消费。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=952；origin_requirement=N-012；source_status=current；
  decision_ref=当前decision-log工作包3的最终决定；
  scenario=SCN-ROUTE-022；PFACT=PFACT-001；
  AC=AC-ROUTE-009、AC-ROUTE-010。

- **FR-ROUTE-023**：需求 23，减少重复，审查两路并行。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-001-n013-question-and-reply.json；
  source_event=user:1918/2374、model:2397、user:2404；
    origin_requirement=N-013；source_status=current；
  decision_ref=当前decision-log工作包10的最终决定；
  scenario=SCN-ROUTE-023；PFACT=PFACT-001；
  AC=AC-ROUTE-003、AC-ROUTE-004、AC-ROUTE-005、AC-ROUTE-007、AC-ROUTE-010、
    AC-ROUTE-011、AC-ROUTE-014、AC-ROUTE-016、AC-ROUTE-020、AC-ROUTE-021、
    AC-ROUTE-022、AC-ROUTE-025。

- **FR-ROUTE-024**：需求 24，单元交付三件。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-002-n014-question-and-reply.json；
  source_event=user:2621、model:2633、user:2640；origin_requirement=N-014；
    source_status=current；
  decision_ref=当前decision-log工作包10的最终决定；
  scenario=SCN-ROUTE-024；PFACT=PFACT-001；
  AC=AC-ROUTE-003、AC-ROUTE-007、AC-ROUTE-010、AC-ROUTE-011、AC-ROUTE-020。

- **FR-ROUTE-025**：需求 25，两类型都有两层文件审。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=3106；origin_requirement=N-015；source_status=current；
  decision_ref=当前decision-log工作包12的最终决定；
  scenario=SCN-ROUTE-025；PFACT=PFACT-001；
  AC=AC-ROUTE-012、AC-ROUTE-013。

- **FR-ROUTE-026**：需求 26，核对按类型读正确对象。
  source_ref=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/
    delivery-quality-routing-cost-20261130/quality/evidence/build-plan/
    source-recovery/2026-11-30-004-initial-product-choices.json；
  source_event=3141；origin_requirement=N-016；source_status=current；
  decision_ref=当前decision-log工作包12的最终决定；
  scenario=SCN-ROUTE-026；PFACT=PFACT-001；
  AC=AC-ROUTE-014。

### 场景与事实如何对应？

- PFACT-001：status=verified。
  evidence=当前日志35—62行、各包design/research/handoff、source-recovery006、
  build-plan014、plan-preparation009和本轮015非UI三源。
  命题=范围、真实答复与十九项选择有可读来源；不是功能已实现。
  affected_FR=FR-ROUTE-001至026；affected_AC=本附录各条。
- PFACT-002：status=unknown。
  owner=对应Phase作者与独立验收者；impact=其余Task/未来首判/装配尚未发生；首卡真实绑定见已定义追踪。
  OPEN=未决二/三；affected_FR=本任务全部；affected_AC=本附录各条。
- PFACT-003：status=not_applicable。
  reason=原需/库存/已采纳计划三源无本任务页面或前端交付；依据 `quality/evidence/build-plan/2026-11-30-015-conditional-ui-applicability.md`（sha256 `f365f387af5e55b096c1f846e207c821882014ffb35499d3b2dfbd2c767cba13`，第 7—9、11—16、18—21 行；后续出现前端写集须回该件重判）。
  affected_FR=本任务全部；affected_AC=Web/视觉/viewport验证面不适用。

SCN-ROUTE-001至026分别是同号正文的真实角色、输入、结果和失败场景。
场景实际含义归正文，不在此重定义；默认/空/错/等待/取消/权限/竞争见状态节。
RISK-ROUTE-001为consumer未接，002为共享写冲突，003为旧与当前事实混用。
OPEN-ROUTE-001至004对应正文未决一至四；这些ID不创建新实体或存储记录。

### 验收对象

三个ref都是本轮context中可回读的真实绝对来源键，oracle的JSON指针仅指本spec唯一附录。
它们不是入口已跑通或业务已通过的声明。

```json
{
  "workspace": "/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130",
  "state": "build-plan规格作者成稿，生产改造和未来验收尚未发生",
  "owner": "本任务各Phase独立验收者",
  "cli": {
    "command": "node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130",
    "entry_ref": "/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/tools/cli/run-checks.mjs",
    "sample_ref": "/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130/decision-log.md",
    "oracle_ref": "/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130/spec.md#/Appendix A：唯一验收条款"
  }
}
```
