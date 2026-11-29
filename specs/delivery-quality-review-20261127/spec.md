# 功能规格：以原始意图贯通拆包、审查与交付

> 来源：`decision-log.md`、十五包方案卡与用户原话。
> 状态：正式规格；实现未开始，执行证据与验收结论均未取得。
> 写作例外：实现设计与附录标题是机器逐字读取的合同。
> 精确命令、机器标签、路径与原始引用保留原合同，不为行宽改写。

本阶段目标：未参与设计的人能凭本规格与后续阶段卡（Phase 卡）开工，
并能按原始意图找到首读材料、真实入口、失败反例与恢复责任。

本文件承载产品行为与全局实现设计。
决策日志仍是产品目标与已确认选择的权威。
Phase 文件只写实施增量、精确命令、局部停止条件与执行事实。

## 材料导航：下一位读者该按什么顺序读？

先读本规格的问题、场景和阶段顺序，再按任务读方案卡与原始来源。

| 材料 | 读什么 | 何时读 |
| --- | --- | --- |
| `decision-log.md` | 原始需求、意图、包边界与审查处置 | 判断产品目标与来源时 |
| `phase-outline.md` | 已确认的十阶段交付与依赖 | 写 Phase 卡前 |
| 对应 `p1/card.md` 至 `p14/card.md` | 方案取舍、边界、风险与恢复 | 设计对应 Phase 时 |
| `utterances.md` | 按标题定位的用户原话 | 核意图与反例时 |
| Appendix A | 唯一验收判据 | 设计测试与判定时 |
| 实现设计 | 候选锚点、写主与全局追踪 | 核实代码与拆 Task 时 |

本导航可由当前材料重建，不是第二份计划或进度权威。

## 这是什么，给谁用？

这是面向工作流作者、单元执行者、独立审查者与验收者的方法和窄工具改造。

- **功能名**：以原始意图判兑现，并接通拆包、派发、审查和交付。
- **使用者**：提需求的人、主会话、执行子代理、审查者与接手者。
- **消费者**：后续 Phase 作者、实现者、独立测试者与最终收口者。
- **最大影响面**：三个设计阶段、build-code、四支单元技能及审查装配。
- **非 UI 理由**：原始要求只涉及工作流、技能、脚本、合同与测试。
  它不新增用户界面（UI）、路由、组件、样式或浏览器可见行为。
- **当前边界**：本规格不表示代码已修改、测试已运行或验收已通过。

## 一页看懂：谁要什么结果，怎么算通过？

用户要让每条工作都对着已确认意图交付，而不是对着代理转述自证。

- **需求 1**：翻译需求的人先读产品原则，并能指出意图违反了哪条原则。
- **需求 2**：拆包第零条生产完整意图，在调研前取得确认并落入需求行。
- **需求 3**：同一包条目同时保留原始要什么与最终怎么做。
- **需求 4**：四类单元派发带原件标题指针与一句意图，坏指针不能派出。
- **需求 5**：审查标准归到统一入口，字段压力不再压过意图兑现。
- **需求 6**：各审查面真正收到原话与意图，缺料如实写覆盖限制。
- **需求 7**：审查者回原始来源核事实，不读执行者推演代替判断。
- **需求 8**：同源对抗承担主质量判断，异源补盲区，测试保持独立。
- **需求 9**：主会话派执行子代理做单元工作，歧义与聊天出口留主会话。
- **需求 10**：四类单元都交七节总结卡，并由主会话原样发给用户。
- **需求 11**：复盘回答是否重犯既有原则，并能指回原则标题。
- **需求 12**：并行只看真实产出依赖，写集只安排共享文件的落盘顺序。
- **需求 13**：阶段交接回答目标是否达到，冻结断言只记漂移不修改。
- **需求 14**：旧账有接上、退回或驳回结论，最终效果由真实原件证明。

每条需求的可判定承诺只在 Appendix A。
编号、来源、Phase 与判定器的双向关系见实现设计和 Appendix B。

## 为什么做，给谁用？

现有链条会丢失用户意图，并把审查资源耗在格式与重复阅读上。

### 需求 1：翻译需求的人怎样先看到产品原则？

翻译者在逐条写意图前读取 `AGENTS.md` 与固定原则文件。
输入是原始需求、已沉淀原则和旧错原件。
结果是意图能指出命中的原则，或写明最接近原则为何不适用。
读不到原则文件时明确写「无原则可查」及负责人，不假装已经核对。
消费者是拆包执行者与复盘作者，证据是原则文件和真实翻译记录。

### 需求 2：完整意图怎样在拆包前被真正生产？

拆包执行者在取得全部原始需求后、调研前逐条翻译。
每条意图回答要达成什么、谁受益、怎么算达成、什么不算达成，
并写出人与 AI 的默认约束与假设。
用户确认后才进入后续拆包，未确认项保持未确认。
意图落在决策日志对应需求行，审查材料只引用这一行。
消费者是方案卡作者与审查者，证据是需求行、步骤投影和确认原件。

### 需求 3：一个包怎样保留完整决定历史？

决策日志作者在拆包确认后写入原始需求、意图和落包关系。
逐包收敛后，在同一包条目补方案、验收、风险、回退和未决。
读者不应被迫拼多份摘要才能知道该包要什么、为何这样做。
需求或意图变化时当场更新原条目，不另建包清单或进度账本。
消费者是后续 Phase 作者与接手者，证据是包条目和独立冷读记录。

### 需求 4：派发怎样避免只剩代理摘要？

派发者为每条需求提供可解析的 `文件.md#标题` 和一句意图。
执行者自己打开原件，不接收行号、哈希或整份正文搬运。
摘要、截断标题、行号指针和未知参数在派发前失败。
共用现有 `dispatch.mjs`，四支技能只指同一入口，不另写脚本。
消费者是四类执行子代理，证据是上下文包、命令输出和未生成派工单的反例。

### 需求 5：审查怎样不再被字段压力牵着走？

审查入口维护共同标准和各阶段、各单元的差异。
可选索引缺失只写覆盖限制，不再被判成未交审或格式发现。
真实审查先指出哪条意图没有兑现、谁受影响，再处理方案细节。
修复后用大白话说明关键缺陷与修法，不新增一份重复合同。
消费者是八处调用者与用户，证据是随包合同、真实审查件和修复卡。

### 需求 6：审查者怎样拿到原话与意图？

材料调用方为方向、细节、计划、产品需求文档（PRD）、代码阶段和代码终末提供意图。
代码两面还提供用户原话；计划的两种规则块必须同样处理。
材料送达时，指令要求先判原意；未送达时按各面既有边界写覆盖限制。
代码缺料不伪造成代码发现，也不进入阶段门。
消费者是六面审查者，证据是真实建包文件、指令和覆盖限制。

### 需求 7：核事实为何不该变成读执行者推演？

单元审查者读取方案卡、原始来源与必要上下文。
「原件」只指原始来源，不含执行者署名的调研、设计、自评和卡末指针。
需要核事实时，审查者沿六列表的原件列回原始来源。
派工单给出可打开的六列表路径，缺失时写未取得。
消费者是独立审查者，证据是派工单、六列表和审查原件。

### 需求 8：主质量通道怎样摆脱外部服务单点依赖？

同一独立上下文一次完成冷读与对抗判断并交一份结论。
只有阻塞级问题才增加同源二次验证，异源仅补盲区。
外部来源不可用时保留失败原件，同源结论不能因此空缺。
测试执行者保持独立，不能由实现者自跑自判。
本任务实际改判宪法 F4／Q3：同源独立对抗成为主质量来源，
异源按风险补盲而非固定必经门，finding 不锁修复，人工最终把关保留。
P4/T007 同批修改宪法正文与同级定义，未参与本包写作的独立审查者
按用户批准原件和真实 diff 复核，缺实施或独立审查不得通过。
历史结论仍按当时的旧口径读取，不追溯改判。

### 需求 9：单元工作怎样交给真正的执行者？

主会话负责上下文设计、调研落盘和派遣执行子代理。
四个阶段把现有 `dispatch.mjs` 接成单元执行的一号动作。
执行子代理只凭 dispatch 生成的 brief 开工，单元产物必须带该派发出处。
下游开工先核 brief、当前阶段或单元及原件指针；缺件或不符就停止接收。
主会话手写的同形产物不能绕过出处核验，步骤首句只辅助提示。
执行子代理决定自己的测试和二级审查，主会话负责问用户和发完成卡。
消费者是主会话与执行者，证据是 dispatch 包、brief、产物出处和回传原件。

### 需求 10：用户怎样收到同形状的单元总结？

四类单元完成后都交问题、原文、意图翻译、方案、审查与修复、验收、说人话七节。
每句有主语和宾语，方案与验收只留要点，细节回原件。
审查与修复用对照表，其它节不用表格承载步骤。
执行者随回传交卡，主会话原样贴出；未贴按该单元未完成处理。
消费者是用户与主会话，证据是四类回传卡和实际聊天交付记录。

### 需求 11：复盘怎样防止同类问题反复出现？

包收敛后，复盘作者立即回答是否又踩到已写下的原则。
踩中时引用原则标题；未踩中也要指出最接近的一条及不适用理由。
第二次出现同类问题必须指回上一次原则，不当新问题重写。
原则写可观察的违反情形，不写「重视」「加强」一类感想。
消费者是复盘作者和后续翻译者，证据是复盘记录与原则标题回读。

### 需求 12：并行怎样减少等待而不写坏共享文件？

派发顺序只看后一个包是否需要读前一个包的产出。
方案收敛后，边界格记录真实写集；共享文件按前后写者串行落盘。
派发记录写明派出时在途还有谁，完成一个后按依赖补位。
不根据猜测写集阻塞设计，也不新增调度脚本或状态字段。
消费者是主会话和共享文件写者，证据是派发记录、包条目与落盘回读。

### 需求 13：阶段结束怎样回答目标是否达到？

决策日志、规格和 PRD 的开头各写本阶段可观察目标。
阶段审查按现有审查发现（findings）合同指出目标缺口，
阶段交接正文首段给出答案。
build-code 不另写目标句，它直接对全部验收与真实入口行为负责。
冻结断言保持原字节，新增不符写入缺口与漂移记录。
消费者是阶段审查者与下一阶段接手者，证据是目标句、交接和漂移原件。

### 需求 14：旧账与整体效果怎样接受最终核对？

最终承接者读取历史审查记录、分级证据件、发现处置和本任务各 Phase 原件。
能接上的缺口用真实入口接上；不能接的退回原负责人并写恢复条件。
历史回放标明重建意图，不把重建文本当原始证据。
没有异源时仍要给出具体意图发现，但不外推为普遍质量证明。
消费者是最终验收者与用户，证据是结账表、回放、负控和交接路径。

### 背景与排除是什么？

上个任务的根因是计划把技能放在执行路径之外，验收又把缺席写成合格。
本任务优先恢复原始来源、真实入口和单一权威，不追求增加机器门。

不新增第十一个及以后的 Phase、检查器、指标、状态字段、公共命令或第二套计划权威。本任务是十个 Phase：P1–P6 由原设计确定，P7–P10 由审计出的一百八十余处遗漏增补；十个是上限，不再增加。
不补做已撤销的两位同源读者要求，也不恢复六节总结卡。
不回改历史材料，不迁移历史任务，不做全仓重构。
不替用户批准宪法改判，不通过修改冻结断言制造绿色结果。

## 做成什么样？

十八条验收各对应一个真实使用场景：前十四条是原判据，第十五至十八条是 P7–P10 的判据；判据只在 Appendix A。

### 验收 1：原则怎样参与一次真实意图翻译？

场景 1：翻译者收到一条会重犯旧错的新需求。
他沿开工入口读原则，指出命中标题，并调整意图中的约束。
另一次让原则文件不可读，结果必须暴露来源缺口。
落点是 Phase 1，判定器与证据见 Appendix A 的验收 1。

### 验收 2：意图怎样先于调研和拆包出现？

场景 2：执行者分别沿复杂路线与轻档路线走到翻译步。
一条完整需求取得确认并写入需求行，另一条未确认。
晚挂到研究步、只写字段不写正文、或意图缺少约束都属于反例。
落点是 Phase 1，冻结断言的既有冲突另记漂移。

### 验收 3：接手者怎样只读包条目即可理解决定？

场景 3：未参与写作的人从需求行跳到对应包条目。
他能复述原始要什么、最终怎么做、失败如何恢复和什么仍未定。
随后变更一条意图，当前条目与下游读取保持同步。
落点是 Phase 1，具体语义由独立读者判断。

### 验收 4：同一上下文包怎样经受正常与坏输入？

场景 4：派发者依次使用正常指针、裸摘要、截断标题、行号指针和拼错参数。
另一次省略输出目录，另一次使用只核模式。
只核模式不得写派工单，坏参数不得覆盖已有派工单。
落点是 Phase 2，真实原件是同一上下文包与各次命令输出。

### 验收 5：删除压迫句后怎样保留真实审查边界？

场景 5：建包者生成方向、细节、计划与代码审查材料。
可选索引缺失进入覆盖限制，独有保护句和完成边界仍可读。
独立审查者再对一份做偏方案给出意图后果，而非只报字段。
落点是 Phase 3，真实审查不可用时保持未取得。

### 验收 6：六个审查面怎样分别收到或报告缺少意图？

场景 6：同一份原话与意图被送入六个审查面。
随后移除可选材料，逐面观察覆盖限制和发现边界。
计划现役规则块、代码终末护栏与方向盲审顺序都是反例重点。
落点是 Phase 3，证据来自真实建包而非字段清单自述。

### 验收 7：审查者怎样沿六列表回原始来源？

场景 7：审查者收到一个需要核事实的方案卡。
派工单提供六列表路径，卡末调研和设计路径不被当作许可。
路径缺失时写未取得；代码审查原有输入不得被裁掉。
落点是 Phase 3，独立读者按派工单实际打开来源。

### 验收 8：常规、阻塞与外部不可用路径怎样区分？

场景 8：单元执行者先处理常规审查，再处理有阻塞依据的修订。
另一次将外部来源置为真实不可用，并保留原失败。
同源结论仍要指出意图问题，测试角色仍独立。
落点是 Phase 4，宪法冲突不因该场景被擅自关闭。

### 验收 9：步骤卡怎样引导主会话派出单元执行者？

场景 9：主会话查看四个根步骤表与三份轻档表的单元步骤。
结果首句写出执行技能，设计与代码阶段使用各自技能名称。
执行者遇到歧义交回主会话，完成卡交主会话发送。
落点是 Phase 4；提醒不是不可伪造身份门，该限制必须保留。

### 验收 10：四类单元怎样交出同一种七节卡？

场景 10：包、Phase、任务和代码 Phase 各自完成一个单元。
四份回传都能按七节找到内容，且不在技能正文各复制一份标准。
主会话原样发出；摘要、换词或只落文件都属于反例。
落点是 Phase 5，人读与发送事实分别取证。

### 验收 11：第二次踩坑怎样指回同一原则？

场景 11：复盘作者先处理首次原则命中，再处理同类问题复发。
第二次记录引用同一原则标题，并说明哪一步本应挡住。
写「无」却点不出最接近原则，或标题无法回读，都属于反例。
落点是 Phase 5，首次真实使用与交付当天结构事实分开记录。

### 验收 12：依赖包与独立包怎样采用不同派发顺序？

场景 12：一个后包需要读前包产出，另外两个包只共享最终落盘文件。
前者排先后，后者可并行设计，共享文件由明确写者串行写。
每次派出记录当时在途者，空位是否补位可由原记录复核。
落点是 Phase 6，不承诺脱离实际工作量的提速比例。

### 验收 13：三阶段目标与 build-code 例外怎样各自生效？

场景 13：独立读者查看三份设计材料开头和对应阶段交接。
目标必须指向能由原件证明的结果，不能是产物清单。
build-code 直接核全部验收；PRD 头部造成的冻结差异只记漂移。
落点是 Phase 6，目标语义由人读，机械检查只作辅助。

### 验收 14：历史旧账与本任务证据怎样一起结账？

场景 14：最终验收者读取旧分级证据、审查记录和发现处置。
职责与链接问题由新读法暴露，处置缺口不被冒充为新发现。
原代码和规格因旧工作树删除而不可取得时，保持明确覆盖限制。
落点是 Phase 6，最终交接列出未闭环项、负责人和恢复条件。

### 空、错、取消与竞态状态怎样覆盖？

默认、空输入、错误输入、边界与共享文件竞态已写入对应场景。
加载与取消不适用：本任务没有页面加载态或可取消的长事务界面。
权限变更不适用：本任务不改认证、凭据和授权模型，沿用现有工作区权限。
外部审查取消或失败适用需求 8，保留原失败，不换执行者冒成功。
历史数据迁移不适用：历史任务和审查件只读，新规则只约束新产物。

## 打算怎么做？

复用现有技能、模板、步骤表、审查装配与派发入口，只做必要窄改。
能删压迫句就不加新合同，能共用入口就不给四支技能各写脚本。
新增内容只服务明确消费者；人读能判的质量不另造机器控制面。

### Phase 1 怎样先建立意图与记录来源？

先落原则文件和开工入口，再落拆包第零条与需求行意图格。
拆包结果和收敛结果最后写回同一包条目。
共享模板由单一写者串行改，冻结测试缺口保留为漂移。

### Phase 2 怎样让派发入口先可用？

先核实并恢复方案卡所述现有指针实现，再修参数解析和精确标题匹配。
四支技能只增加同一入口指针，上下文包沿用既有字段。
载体不存在时停止该路径，交 `dispatch.mjs` 负责人恢复真实前提。

### Phase 3 怎样统一审查合同和材料？

先清理压迫句，再补六面可选意图材料和真实指令，最后收窄审查阅读边界。
`review-materials.mjs` 与共享合同每次只由一个写者修改。
包十一不写轮次口径，避免提前占用 Phase 4 的内核责任。

### Phase 4 怎样统一角色和次数？

内核只维护一套轮次口径，四支技能保留各自两路结构与独立测试。
包九只改步骤结果首句和沟通归属，不伪称已获得不可伪造身份门。
包四后写轮次条款时必须重读 Phase 3 的同段文本。

### Phase 5 怎样收束总结与复盘？

先落内核七节总结卡，再让四支技能只留同一指针。
原则文件先由 Phase 1 建立，复盘技能与三个真实记录入口随后接入。
同一内核的版本和清单由最后写者一次核对，不并行升版。

### Phase 6 怎样做最终承接？

并行规则、阶段目标和旧账结账分别读前五阶段真实原件。
共享文件先按包条目写集排序，再做最终覆盖核对。
最终交接只报告实际执行、覆盖限制和恢复条件，不汇总冒通过。

## 阶段大纲：几个阶段，各交什么？

十个 Phase 沿用已确认大纲：P1–P6 由原设计确定，P7–P10 由包十五（R-068）的审计遗漏增补；不重新切分方向。

- **Phase 1**：意图、原则与决策记录打通；包含包一、包六、包八。
- **Phase 2**：派发必须带原件指针；包含包十。
- **Phase 3**：审查标准、材料与输入对齐；包含包三、包五、包十一。
- **Phase 4**：审查次数与执行角色统一；包含包四、包九。
- **Phase 5**：单元总结卡与复盘沉淀；包含包十三、包十四。
- **Phase 6**：并行规则、阶段目标与旧账结清；包含包十二、包二、包七。
- **Phase 7**：门禁查到未留痕、未取得或 unavailable 时退出非零，判据只读真实读数与退出码；包含包七与包十五第 1、2、3 行。
- **Phase 8**：每类机制的产物成为下一个动作的必需输入，缺件时具名 consumer 拒绝；包含包十五第 4、5、6、7、8、12 行。
- **Phase 9**：阶段收口留成本读数，单元与阶段复盘成为派发与交接的必需输入，声明步证据只在执行时产生；包含包十五第 9、10、11 行。
- **Phase 10**：终末材料补风险接受字段，上下文包补消费记录，规格补单一事实源节，二十五条旧账逐行给补字段、记缺口或交叉归属；包含包十五第 13、14、15 行。

每阶段交付、依赖与可并行面以 `phase-outline.md` 为稳定来源。
Phase 卡必须承接本规格，不在本文件预写 Task 或精确门禁命令。

## 每张 Phase 卡怎样证明它兑现了意图？

每张 Phase 卡都要有「服务的意图」一节，引本 Phase 相关包条目的意图表行。
逐条抄需求自然语言与这条需求的意图，不改写、不缩写、不换成编号。
这一节是卡的必需内容，不塞进风险、背景或任务卡里，也不靠编号推断。

每条意图在卡上写三句：怎么算达成、什么不算达成、谁来判。
「怎么算达成」写本 Phase 完成后能观察到的结果，不写产物清单。
「什么不算达成」写具体反例：看到什么就判这条意图没兑现。
「谁来判」写具名判定者或独立读者，不写「由审查判断」。
三句针对本 Phase 的交付写，不替包条目补写或改写意图本身。

卡上的需求编号（R-xxx 一类）不能替代意图。
I-1..I-12 只是工作索引，同样不能替代意图或充当审查依据。
只有编号、没有意图兑现写法的卡判未完成。
兑现与否看卡上有没有引到包条目原文，并写出这三句兑现写法。
「服务的意图」为空、只引编号或只写「已覆盖」，都按未完成处理。

意图正本只在 `decision-log.md` 各包的「这个包包含哪些需求」表。
Phase 卡逐条抄本 Phase 相关的需求与意图两列，不复制整张表。
本规格不复制任何包条目正文，只写引用规则与审查边界。

### 审查输入边界是哪三样？

审查的核心上下文只有三样：相关包条目的四段、当前 Phase 卡、两句审查问题。
四段指这个包解决什么根本问题、为什么这么解决、包含哪些需求、为什么这些需求能放在一起。
需求表逐行给出需求自然语言与意图，不拿包名或摘要代替。
只取与本单元相关的包条目，不取无关包，也不取 I-1..I-12 工作索引。
方案设计取当前 Phase 卡，不取别的卡、摘要或执行者自评。
task（任务）审查、phase（阶段）审查与 build-code 审查都放所属包四段进上下文。
所属包意图表不得缺席，用模块指针而不是全文搬运。
指针形如 `decision-log.md#p1`，审查者按指针打开，不拿摘要代指。

审查问题只有两句。
第一句：这个方案能不能兑现这些意图？
第二句：这些变更能不能完全验证？

下列材料不得作为审查输入内联：整份 decision-log、整份 spec、六张卡全文。
也不内联 R-001–R-067 全量需求索引、六卡风险索引与 I-1..I-12。
需要时只给路径与标题指针，由审查者按需打开。

### 审查次数怎样按单元算？

每个单元单独审查，不把多个单元并成一场。
同一单元内，同源审查只走一遍；有阻塞依据时按需求 8 增加同源复核。
异源按配置作兜底，只补盲区，不代替同源结论。
异源不可用时记录不可用并保留原失败，不因此把该单元判成审查失败。
单元结论只对应本单元，不汇总成阶段结论。
Phase 卡按本节写本单元的同源与异源安排，不写跨单元合并审。

## 谁先谁后？

总体顺序是 Phase 1 至 Phase 10，生产者先于消费者。

Phase 1 提供意图行、原则和包记录。
Phase 2 提供可核原件指针。
Phase 3 消费意图与指针，产出审查材料和输入边界。
Phase 4 消费审查边界，统一角色和轮次。
Phase 5 消费内核与原则，补总结卡和复盘。
Phase 6 一次性读回前五阶段原件，完成必要未闭环案例与最终核对。
Phase 7 消费 Phase 6 的设计供件（T011–T013），把门禁退出码改到真实读数。
Phase 8 消费 Phase 7 的读取器，让产物成为下一个动作的必需输入。
Phase 9 消费 Phase 8 的派发与收口面，补成本读数、复盘输入与执行时证据。
Phase 10 消费 Phase 9 的成本与交接合同，补终末字段与二十五条旧账结清。
P6/T014 是整任务末验，排在 Phase 10 交付之后运行，只读 P7–P10 的交付；
它不构成 P7–P10 的依赖边，也不是「P6 完成」的前置。

设计最多同时推进三个包，完成一个按真实依赖补一个。
同一文件即使改不同字段也仍串行，口头「不撞」不替代写主安排。

## 还有什么没定？

四项未决不能用实现者猜测关闭。

- **未决 1**：宪法 F4／Q3 与同级定义怎样改判。
  影响需求 8；负责人是用户与未参与本包写作的独立审查者。
  用户已决定本轮实际改判；关闭条件是改判落地并经独立审查的原件。
- **未决 2**：当前决策日志没有登记承重架构决定记录（ADR）编号。
  影响全部来源绑定；负责人是 make-decision 主会话。
  关闭条件是补真实决定引用，规格不得虚构编号。
- **未决 3**：派发产物的出处核验能否覆盖全部绕行路径。
  影响需求 9；负责人是用户与未参与本包写作的独立审查者。
  关闭条件是下游出处核验在受控绕行下确实失败；未关闭前不宣称结构保证已成立。
- **未决 4**：轻档与未按步调用时缺少同等回执约束。
  影响需求 2；负责人是阶段流程负责人。
  关闭条件是明确保留限制，或由既有步骤负责人提供真实承接。

## 实现设计（全局权威）

全局方案只扩展现有意图材料、审查入口和派发入口。
P1–P10 的代码锚、消费者与写集已由各 Phase 作者实读并分批整合。
十个 Phase 均有真实卡与 Task 编号，但这不表示实施供件、独立审查或验收已经完成。

### 代码锚点

先读方法与模板，再读实际生成入口，最后读真实消费者。
以下 P1–P10 锚点来自当前源码与各卡研究原件，不再只是方案候选。

- **Phase 1 已核**：意图生产位于 `skills/task-breakdown/SKILL.md#breakdown-method`。
  公开读取链是 `cardSkillRef`、`declaredSkillRef`、`skillFileFor`。
  根表指定步骤由 `DESIGNATED_STEP_SKILLS`、`designatedSkillFor` 与 `skillLoadFor` 承接。
  原则入口是 `AGENTS.md#给 agent 的规则`，链接边界实读 `agentsDeclarations`。
  原则落点是 `specs/Principles/README.md`，复盘出口沿用 stage-reflection 的“晋升”行。
  意图格归 decision-log 新模板需求表，包记录由 `readDesignPackages` 等现有读者消费。
- **Phase 2 已核**：唯一派发入口是 `skills/decision-maker/scripts/dispatch.mjs` 的 `main`。
  输入形状由 `normaliseRequirements` 处理，标题由 `verifyRequirementOrigin` 核验。
  `renderRequirement` 写指针与意图，`usage` 与 `HANDOFF` 维护现有调用说明。
  共用规则只在 `package-context.md#原始需求翻译契约`，四支技能只指该入口。
- **Phase 3 已核**：`reviewRuleFor` 读取 `runtime/review/stage-materials.json`。
  `materialAllowlistForRule` 合并材料，`buildReviewMaterials` 生成真实审查包。
  `stageReviewFocus` 与 `renderReviewInstructionsFor` 生产指令，二者不能用登记变化替代。
  `semantic_fields` 的真实消费者是 `buildSemanticProjection`，不是建包白名单。
  单元来源路径由 dispatch 的 `main`、`reviewer` 和既有 `output_path` 承接。
  原始来源定义归 `skills/unit-kernel/references/review-protocol.md#上下文包`。
  `skills/wh-review/SKILL.md#输出和失败边界` 由 T005 定义结果卡与修复卡格式。
  结果卡由审查执行者生产，修复卡由原修复者生产，主会话原样发给用户。
  两卡不新增结果 schema 或第二套审查记录，后写者不得用其它改动覆盖该节。
  T015 在四个阶段根技能的现有审查动作接统一入口并声明真实身份；
  四个单元角色节也声明各自身份，不新增运行时面。
- **Phase 4 已核**：审查次数唯一权威是 `skills/unit-kernel/SKILL.md#规则条款表` 的 R1。
  实例定义归 decision-maker 的并行规则，并同步 dispatch 的执行者 brief。
  步骤提示只改七份步骤表的 `observable_result`，由当前卡 `result` 真实投影。
  T007 同批承担内核、四入口、catalog 与 manifest 的版本一致性。
  T008 不重复升版，R9 仍是 Phase 5 的未落依赖，不在本 Phase 定义总结卡。
- **Phase 5 已核**：R9 在 `skills/unit-kernel/SKILL.md#规则条款表` 唯一定义七节卡。
  R6 的十一格文件核对卡继续独立存在，不能替代用户可见聊天交付。
  四支技能的“收尾：单元复盘记录”只接同一 R9 指针，`card-human.md` 只留七节骨架。
  复盘答法归 `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录`。
  真正写记录的是 decision-maker、task-maker、run-phase，phase-maker 不另记复盘。
  判重复用“下次要改的那一步＋现象”，stage-handoff 只汇总，不写新记录。
  catalog 是唯一登记源，manifest 由既有生成器从当前登记重生成。
- **Phase 6 已核**：并行判据位于 `task-breakdown/references/逐需求五问审查表.md`
  与 decision-maker 的并行规则，卡模板只承接真实写集和前后写者。
  阶段目标分别进入 decision-log、spec、PRD 模板，`provider-protocol.md` 只加目标缺口 finding。
  `stage-handoff` 首段回答目标但不等同通过，build-code 保留只核全部验收的例外。
  历史回放只读 `reviewTierFor`、`assertReviewTierRecord` 和
  `validateReportableFindingDispositions`，档位只读 `ACCEPTANCE_RESULTS`。
  末验复用 build-code 终末承接、现有 appendRecord 与用户要求的 stage-handoff 入口。
- **Phase 7 已核**：门禁退出语义在 `tools/cli/check-stage-steps.mjs` 的收敛退出段
  与 `tools/cli/run-checks.mjs` 的两处同缝调用；`report.step_gate` 由
  `tools/cli/stage-runtime.mjs` 写进 gate-results 原件，读侧只读它、不重算命令。
  `runtime/task/step-coverage.mjs` 判覆盖差集，`runtime/task/delivery-claims.mjs`
  与 `tools/cli/check-delivery-claims.mjs` 给三个 delivery claim 的具名码。
  `tools/cli/check-phase-acceptance.mjs` 是新增的六件可读性与全 AC 回执读取器。
  预算读数若需要门侧分支，复用现有成本工具与读取逻辑，不另建第二个成本 CLI。
  六组读数各由 P7 卡的夹具与改前改后成对命令给出，不新增第二套 AC 权威。
- **Phase 8 已核**：派发入口是 `skills/decision-maker/scripts/dispatch.mjs` 的 `main`
  与 `reviewer`；产物成为必需输入的动作是派发前读步骤声明的 `required_inputs`、
  审查前读 `package-context.md` 的问答四列、收口前读外置写入清单与 `delivery-claims`。
  缺失时下游拒绝而不是只报文件不存在；现有 `runtime/interface/safe-write.mjs`
  的 `appendRecord` 是外置写入清单的唯一 producer，不新建第二份账本。
- **Phase 9 已核**：成本账本由既有 `tools/cli/measure-main-agent-cost.mjs` 承接，
  `runtime/task/task-store.mjs` 加 `readUnitReflection`、`readStageReflection`
  与 `verifyStepEvidence` 三个读函数；复盘合同在 `skills/stage-reflection/SKILL.md`，
  交接第五行与成本行在 `skills/stage-handoff/SKILL.md`；
  步骤声明落在 `workflows/*/steps.json` 的 `required_inputs` 与 `completion_evidence`。
  发布门（`tools/cli/stage-runtime.mjs` 的 `assertStageReflection`）本轮未闭环，记缺口。
- **Phase 10 已核**：终末三字段在 `runtime/review/stage-materials.json` 的
  `stages["build-code"].profiles.terminal.required`；上下文包六行消费记录与
  `unobtained` 三键在 `skills/decision-maker/templates/package-context.md`；
  单一事实源节与退役登记十槽写进 `spec.md` 自身，写序为 P6/T012（阶段目标）→ P8/T028（Appendix A／B 的 P8 登记）→ P10/T037（本节与 AC 槽）。
  二十五条旧账的结论落结账表，不新建成第二套账本。

#### 当前依赖图与共享写主是什么？

生产顺序是 P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 → P10；依赖来自真实供件，不因编号相邻制造阻塞。
P1 无上游；P2 消费 P1 意图；P3 消费 P1 意图和 P2 的 dispatch 当前状态。
P4 消费 P3 审查输入边界，并取得 P2 dispatch 与 P1 共享步骤的当前版本。
P5 消费 P1 原则与复盘技能、P4 内核与四支技能，以及 P4 明列的 R9 待闭合指针。
P6 消费前五 Phase 的真实首判和共享文件当前状态，末验不替上游补签。
P7 消费 P6 的设计供件 T011–T013，不消费 P6/T014；P8 消费 P7 的门侧读取器与退出语义；
P9 消费 P8 的派发与收口消费面；P10 消费 P9 的成本与交接合同。
P6/T014 排在 P10 交付之后运行，只读 P7–P10 的交付，是消费者关系、不是依赖边。
P1 内 T001 → T002 → T003，P2 为 T004，P3 为 T005/T006，T015 依赖 T006。
P4 为 T007 → T008。
P5 的 T009 依赖 T003/T008，T010 依赖 T009 的三支技能当前字节。
P6 的 T011 依赖 P1/P5，T012 依赖 P1/P3/P5，T013 依赖 P3/P4/P5。
T014 依赖 P1–P5 与 T011/T012/T013，是消费全部首判的唯一末验卡。
T005 与 T006 没有彼此交付依赖，但仍由同一 Phase 写主安排落盘。
T015 取得 T006 交回的四支技能当前原件后，才写各单元身份声明。
T008 必须等 T007 交回 decision-maker、复杂根 steps 与 normal steps 的当前字节。
P6 前三张交付卡可独立复核设计，实际落盘仍串行；T014 不得提前作最终结论。

P1 的唯一写主标识是 `phase1-dev`，由主会话在开发 brief 派发时绑定实际子代理。
P2 由主会话指定唯一开发子代理，不能覆盖当前未提交的 dispatch 载体。
P3、P4、P5 的共享段固定由同一 `delivery-review-shared-writer` 会话串行持笔。
P6 的唯一写主是 `phase6-dev`，由主会话绑定实际子代理，独立审查与测试只读。

总体任务顺序为 P3/T006 → P3/T015 → P4/T007 → P4/T008。
其中四个根技能只由 T015、T007 修改，T006 不改根技能，T008 只改步骤表首句。
共享 dispatch 与四支技能按 P2 → P3 → P4 交回，P5 再消费 P4 当前版本。
P3 内 `skills/decision-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、
`skills/task-maker/SKILL.md`、`skills/run-phase/SKILL.md` 由 T006 先交回，
T015 再写单元身份；其中 decision-maker 后续按 T007 → T008 重读再写。
`workflows/make-decision/SKILL.md`、`workflows/build-plan/SKILL.md`、
`workflows/build-prd/SKILL.md`、`workflows/build-code/SKILL.md`
由 T015 先写身份与调用接线并交回；P4/T007 必须先读这些交回件，
再写版本与轮次并交回当前原件；P4/T008 重读后写七份 steps.json 的结果首句，
不在根技能上补写 T015 的身份正文。
`skills/wh-review/SKILL.md` 由 T005 先写结果卡与修复卡格式；
后续同文件写者须重读并保留该节及其生产者分工。
P1 的根步骤、make-decision 正文、catalog 与 manifest 由 P4/P5 后写时保留当前增量。
P4 内 T007 先写轮次与版本，T008 重读后再写结果首句。
P5 内 T009 先落 R9 与总结卡指针，T010 重读三支技能后写复盘问句。
P5 后写原则与 stage-reflection 时须读取 P1 当前原件，P4 的 R9 指针由 P5 真实交回闭合。
P6 重读 P5 交回的 decision-maker、日志模板和 build-code，再写自己的增量。
P6 的 build-code 共享段先由 T012 后由 T013 修改，其它同文件也按唯一写主串行。

P7 的唯一写主是 `p7-gate-dev`，P8 是 `p8-dev`，P9 是 `phase9-dev`，P10 是 `phase10-dev`；
同样由主会话绑定实际子代理，独立审查与测试只读。
跨 Phase 共享文件的落盘写序按 Phase 号升序，后写者开工前重读前写者当前字节，缺上一位字节就不开工：
`tools/cli/check-stage-steps.mjs` 是 P1/T002–T003 → P4/T007 → P7/T016 → P7/T021 → P8/T022、T024、T025；
`tools/cli/stage-runtime.mjs` 是 P7/T018 → P8/T022、T025 → P9/T030，P10 只读；
`skills/stage-reflection/SKILL.md` 是 P1/T001 → P5/T010 → P7/T021 → P9/T029、T030、T034；
`skills/decision-maker/SKILL.md` 是 P2 → P3 → P4 → P5 → P6/T011；
`skills/decision-maker/scripts/dispatch.mjs` 是 P2 → P3 → P4 → P8/T023、T025；
`skills/decision-maker/templates/package-context.md` 是 P2/T004 → P8/T023 → P10/T036；
`skills/phase-maker/SKILL.md` 与 `skills/run-phase/SKILL.md` 是 P2 → P3 → P4 → P5 → P8/T027；
`skills/wh-review/SKILL.md` 是 P3/T005 → P6/T012 → P6/T013；
`skills/stage-handoff/SKILL.md` 是 P6/T012 → P9/T030，P8/T026 只读；
`skills/spec-plan/templates/phase-template.md` 是 P6/T012 → P8/T027；
`skills/catalog.yaml` 与 `repo-skills.manifest.json` 是 P1 → P4 → P5；
`runtime/task/delivery-claims.mjs` 与 `tools/cli/check-delivery-claims.mjs` 是 P7 → P8；
`workflows/build-code/SKILL.md` 是 P3 → P4 → P5 → P6/T012 → P6/T013 → P7/T021，P8 与 P9 只读；
`workflows/make-decision/SKILL.md` 与 `workflows/build-plan/SKILL.md` 是 P1/T002 → P3/T015 → P4/T007 → P5 → P8/T022，build-plan 另有 T023、T024 的失效行读点；
`workflows/build-prd/SKILL.md` 是 P1/T002 → P3/T015 → P4/T007 → P5；
`runtime/stage/stage-content-contracts.mjs` 是 P7 写、P8 只读；
`docs/standard-workflow.md` 是 P4/T007–T008 → P6/T013 → P7/T019；`AGENTS.md` 是 P1/T001 → P4/T008；
`runtime/review/review-policy.mjs` 只由 P4/T007 写；
`workflows/*/steps.json` 的派发与收口步骤是 P1 → P4 → P5 → P8/T022、T025 → P9，各自只改声明步骤的字段；`workflows/build-plan/steps.json` 另有 P9/T032 的收口声明与 T034 的写卡声明；
`spec.md` 是 P6/T012 → P8/T028 → P10/T037；`decision-log.md` 是 P1 → P6/T011、T012 → P8/T028；
`CONSTITUTION.md` 只由 P4/T007 写。
P8 的 consumer 要读 P9／P10 的产物定义，P9／P10 也要读 P8 的 consumer 定义，
这三张卡按阅读交回排先后，不把「读得到定义」写成依赖边。

所有同文件变化都串行，口头“不同字段”或“别撞”不替代这一顺序。

#### 当前全局写集是什么？

第一批新增只有 `specs/Principles/README.md` 与
`tests/contract/pointer-dispatch.test.mjs`，其它执行证据由既有任务采集入口保存。
P3 只新增两份审查合同（`unit-card.md`、`unit-section.md`）；P4 只新增两份测试件（`p4-review-cadence.test.mjs`、`p4-unit-roles.test.mjs`），不新增生产文件；P5–P6 不新增生产或测试文件；
P7–P10 的新增文件只限下面「新增文件清单」并各带写主。
十个 Phase 的修改集合均已按真实卡整合，逐路径清单在本节与 P1–P10 的索引行维护。
P6/T014 不直接写生产文件，原 owner 在各自授权内完成必要的原件回写。

- **P1 修改**：`AGENTS.md`；`skills/stage-reflection/SKILL.md`；
  `skills/task-breakdown/SKILL.md`；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；
  `workflows/build-prd/steps.json`；`workflows/make-decision/flows/small/steps.json`；
  `workflows/make-decision/flows/normal/steps.json`；
  `workflows/make-decision/flows/planning/steps.json`；
  `tools/cli/check-stage-steps.mjs`；`skills/catalog.yaml`；`repo-skills.manifest.json`；
  `workflows/make-decision/step-consumer-design.md`；
  `tests/contract/task-breakdown-wiring.test.mjs`；
  `tests/contract/four-skill-wiring.test.mjs`；
  `tests/contract/check-stage-steps.test.mjs`；`workflows/make-decision/SKILL.md`；
  `skills/decision-log/SKILL.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`。
- **P2 修改**：`skills/decision-maker/scripts/dispatch.mjs`；
  `skills/decision-maker/templates/package-context.md`；
  `skills/decision-maker/SKILL.md`；`skills/phase-maker/SKILL.md`；
  `skills/task-maker/SKILL.md`；`skills/run-phase/SKILL.md`。
- **P3 修改**：`skills/wh-review/contracts/make-decision.md`；
  `skills/wh-review/contracts/build-plan.md`；`skills/wh-review/contracts/build-code.md`；
  `skills/wh-review/contracts/unit-card.md`（新增）；
  `skills/wh-review/contracts/unit-section.md`（新增）；
  `runtime/review/stage-materials.json`；
  `skills/wh-review/scripts/review-materials.mjs`；
  `skills/wh-review/scripts/simple-review-runner.mjs`；
  `skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`；
  `tests/contract/review-materials-contract.test.mjs`；
  `tests/contract/ui-stage-review.test.mjs`；
  `tests/contract/review-axes-contract.test.mjs`；
  `skills/unit-kernel/references/review-protocol.md`；
  `skills/decision-maker/SKILL.md`；
  `skills/decision-maker/templates/cold-read.md`；
  `skills/decision-maker/templates/adversarial.md`；`skills/task-maker/SKILL.md`；
  `skills/phase-maker/SKILL.md`；`skills/run-phase/SKILL.md`；
  `skills/decision-maker/scripts/dispatch.mjs`；
  `tests/contract/dispatch-quality.test.mjs`；`skills/wh-review/SKILL.md`；
  `workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；`workflows/build-code/SKILL.md`。
- **P4 修改**：`skills/unit-kernel/SKILL.md`；
  `workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；`workflows/build-code/SKILL.md`；
  `skills/decision-maker/SKILL.md`；`skills/task-maker/SKILL.md`；
  `skills/phase-maker/SKILL.md`；`skills/run-phase/SKILL.md`；
  `skills/decision-maker/templates/cold-read.md`；
  `skills/decision-maker/templates/adversarial.md`；
  `workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；
  `workflows/build-prd/steps.json`；`workflows/build-code/steps.json`；
  `workflows/make-decision/flows/normal/steps.json`；
  `workflows/make-decision/flows/small/steps.json`；
  `workflows/make-decision/flows/planning/steps.json`；
  `skills/decision-maker/scripts/dispatch.mjs`；`skills/catalog.yaml`；
  `repo-skills.manifest.json`；`CONSTITUTION.md`；`constitution-checklist.md`；
  `AGENTS.md`；`docs/standard-workflow.md`；`runtime/review/review-policy.mjs`；
  `tools/cli/check-stage-steps.mjs`；`tests/contract/review-tier.test.mjs`；
  `tests/contract/ocr-delegation-route.test.mjs`；
  `tests/contract/p4-review-cadence.test.mjs`（新增）；
  `tests/contract/p4-unit-roles.test.mjs`（新增）。
- **P5 修改**：`skills/unit-kernel/SKILL.md`；`skills/decision-maker/SKILL.md`；
  `skills/phase-maker/SKILL.md`；`skills/task-maker/SKILL.md`；
  `skills/run-phase/SKILL.md`；`skills/decision-maker/templates/card-human.md`；
  `workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；`workflows/build-code/SKILL.md`；
  以下三份根步骤表只改 R9 半句：`workflows/make-decision/steps.json`；
  `workflows/build-plan/steps.json`；`workflows/build-prd/steps.json`；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `skills/catalog.yaml`；`repo-skills.manifest.json`；`specs/Principles/README.md`；
  `skills/stage-reflection/SKILL.md`。
- **P6 修改**：`skills/task-breakdown/references/逐需求五问审查表.md`；
  `skills/decision-maker/SKILL.md`；`skills/decision-maker/templates/card.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`；
  `specs/delivery-quality-review-20261127/spec.md`（T012 只加一行阶段目标）；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `skills/spec-specify/templates/spec-template.md`；
  `skills/spec-prd/templates/prd-template.md`；
  `skills/spec-plan/templates/phase-template.md`；
  `skills/wh-review/contracts/provider-protocol.md`；`skills/stage-handoff/SKILL.md`；
  `workflows/build-code/SKILL.md`；`docs/standard-workflow.md`；`skills/wh-review/SKILL.md`。
- **P7 修改**：`tools/cli/check-stage-steps.mjs`；`tools/cli/run-checks.mjs`；
  `tools/cli/stage-runtime.mjs`；`tools/cli/check-phase-acceptance.mjs`（新增）；
  `runtime/task/step-coverage.mjs`（新增）；`runtime/stage/stage-content-contracts.mjs`；
  `runtime/task/delivery-claims.mjs`；`tools/cli/check-delivery-claims.mjs`；
  `runtime/task/stage-cost.mjs`（新增）；
  `workflows/build-code/SKILL.md`；`skills/stage-reflection/SKILL.md`；
  `docs/standard-workflow.md`；
  `tests/contract/check-stage-steps.test.mjs`；
  `tests/contract/check-stage-steps-gate-exit.test.mjs`（新增）；
  `tests/contract/step-coverage-attestation.test.mjs`（新增）；
  `tests/contract/run-checks-zero-attestation.test.mjs`；
  `tests/contract/n11-discussion-quality.test.mjs`；
  `tests/contract/build-code-readiness.test.mjs`；
  `tests/contract/readiness-probe-output.test.mjs`（新增）；
  `tests/contract/phase-acceptance-readback.test.mjs`；
  `tests/contract/p5-gate-coverage.test.mjs`；
  `tests/contract/gate-coverage-difference.test.mjs`（新增）；
  `tests/contract/stage-cost-branch.test.mjs`（新增）；
  `tests/contract/terminal-risk-acceptance.test.mjs`（T019 补风险绑定正反例）；
  `quality/evidence/p7/final-gate/retired-17-gate.txt`；`quality/evidence/p7/final-gate/retired-17-gate.sha256`。
- **P8 修改**：`workflows/make-decision/SKILL.md`；
  `workflows/build-plan/SKILL.md`；`workflows/build-plan/steps.json`；
  `tools/cli/check-stage-steps.mjs`；`tools/cli/check-decision-log-chain.mjs`；
  `tools/cli/stage-runtime.mjs`（pre-dispatch 与三次派发只读调用）；
  `runtime/task/delivery-claims.mjs`；`tools/cli/check-delivery-claims.mjs`；
  `skills/decision-maker/scripts/dispatch.mjs`；
  `skills/decision-maker/templates/package-context.md`；
  `skills/talk-with-zhipeng/SKILL.md`；`skills/phase-maker/SKILL.md`；
  `skills/run-phase/SKILL.md`；`skills/backend-testing/SKILL.md`；
  `skills/simplicity-guard/SKILL.md`；`skills/spec-plan/templates/phase-template.md`；
  `tests/contract/p8-consumer-enforcement.test.mjs`（新增）；
  `tests/contract/p8-dispatch-inputs.test.mjs`（新增）；
  `tests/contract/p8-unit-reflection-dispatch.test.mjs`（新增）；
  `tests/contract/p8-invalidation-consumer.test.mjs`（新增）；
  `tests/contract/p8-phase-dispatch.test.mjs`（新增）；
  `tests/contract/p8-closeout-consumers.test.mjs`（新增）；
  `tests/contract/p8-method-readback.test.mjs`（新增）；
  `specs/delivery-quality-review-20261127/decision-log.md`；
  `specs/delivery-quality-review-20261127/spec.md`（T028 重写 Appendix A／B 的 P8 登记）。
- **P9 修改**：`tools/cli/measure-main-agent-cost.mjs`；
  `runtime/task/task-store.mjs`；`skills/stage-reflection/SKILL.md`；
  `skills/stage-handoff/SKILL.md`；`tools/cli/stage-runtime.mjs`（只写收口发布分支）；
  `runtime/interface/safe-write.mjs`；`runtime/interface/record-step-evidence.mjs`；
  `workflows/make-decision/steps.json`；
  `workflows/build-plan/steps.json`；`workflows/build-prd/steps.json`；
  `workflows/build-code/steps.json`；
  `tests/contract/p9-unit-reflection-dispatch.test.mjs`（新增）；
  `tests/contract/p9-stage-reflection-handoff.test.mjs`（新增）；
  `tests/integration/p9-cost-ledger-migration.node-test.mjs`（新增）；
  `tests/integration/p9-build-code-closeout-handoff.node-test.mjs`（新增）；
  `tests/contract/p9-step-evidence-provenance.test.mjs`（新增）；
  `tests/contract/p9-authoring-originals.test.mjs`（新增）。
  `tools/cli/stage-runtime.mjs` 的 pre-dispatch 段归 P8/T022，P9 只写收口发布分支；
  第 8 行发布门由 P9/T030 交付，其余未定项见「还有什么没定？」。
- **P10 修改**：`runtime/review/stage-materials.json`；
  `skills/decision-maker/templates/package-context.md`；
  `specs/delivery-quality-review-20261127/spec.md`。

新增文件清单（只限这些，各带写主；清单外新增必须先改本节与索引）：
P3 新增 `skills/wh-review/contracts/unit-card.md` 与 `skills/wh-review/contracts/unit-section.md`，写主 `delivery-review-shared-writer`（T006）；
P4 新增 `tests/contract/p4-review-cadence.test.mjs`（T007）与 `tests/contract/p4-unit-roles.test.mjs`（T008），写主 `delivery-review-shared-writer`；
P7 新增 `tools/cli/check-phase-acceptance.mjs`、`runtime/task/step-coverage.mjs`、
`runtime/task/stage-cost.mjs`，
以及六份测试件（`check-stage-steps-gate-exit`、`step-coverage-attestation`、`readiness-probe-output`、
`phase-acceptance-readback`、`gate-coverage-difference`、`stage-cost-branch`），写主 `p7-gate-dev`；
P8 新增七份 `tests/contract/p8-*.test.mjs`，各由 T022–T028 的独立测试作者建；
P9 新增六份测试件（四份 `tests/contract/p9-*.test.mjs`、两份 `tests/integration/p9-*.node-test.mjs`），写主 `phase9-dev`；
P10 不新增生产或材料文件。

`spec.md` 本身由三处按 Phase 号升序写：**P6/T012 先**加一行阶段目标；**P8/T028 中**重写 Appendix A／B 的 P8 登记；**P10/T037 后**新增「单一事实源」节并登记 AC 槽。
其余七张卡只读 `spec.md`，不写它；P1/P2/P3/P4/P5/P7/P9 的读点写进各自卡的读集。

`CONSTITUTION.md` **只由 P4/T007** 按 R-024 改判 F4／Q3 与同级定义，同批交独立审查。
**其它任何 Phase 不写它，只读。** 门禁语义一类规则若需落文，写进 `docs/standard-workflow.md`
或 `AGENTS.md` 的规则段，不往宪法里加条——宪法改动要用户单独授权，任务不能自行扩权。
除下文已有批准的 P1 断言外，冻结断言保持原字节并记录新增漂移。
历史归档、历史任务、既有审查报告和 facts 均只读。
本批不扩展公共 runtime 接口，不修改 UI、权限、凭据或数据迁移面。

### 接口与失败语义

意图正文归决策日志需求行，包正文归同一包条目。
审查标准归 `wh-review`，材料键归现有面登记，总结卡归单元内核。
派发只传标题指针与一句意图，机器只判断指针能否解析。

P2 命令保持 `dispatch.mjs <package-context.json> [--out <dir> | --check]`。
现有上下文键与 `requirements[].source/intent` 不变，不新增导出或环境变量。
参数或包读取错误沿用退出码 2，需求或指针错误沿用退出码 1。
所有非法输入在写派工单前失败；只核模式不写文件，已有派工单保持原字节。

P3 的意图与代码原话材料位均为可选，现有规则块与六面投影同步消费。
缺料按面写覆盖限制，不自动注入默认值，不把材料送达冒充审查者理解。
P4 不改公共接口或步骤身份，版本变化只沿既有内核升版与清单生成路径。
R9 由 P5/T009 落地；实际实施交回前仍是依赖，不因卡片整合而被读成已生效能力。
P5 除三份根 steps.json 的 R9 半句外，不改其它步骤表、测试或公共命令。
四类真实回传与对应聊天是效果输入，缺哪一类就保留该覆盖缺口。
本次三条原始要求的 AC 增补依据是
`quality/evidence/build-plan/coverage-ac-approval.md`，不新增验收编号。
对应决策日志需求行的登记 owner 是原决策作者，build-plan 不改写 decision-log。
它们已由 P5/T009 的 FR-SUMMARY-001／AC-SUMMARY-001
与 P6/T014 的 FR-ACCEPT-001／AC-ACCEPT-001 承接，不再是无主缺口。
本次审查 AC 增补依据是
`quality/evidence/build-plan/review-ac-supplement-approval.md`，
只并入 AC-REVIEW-001，不新增验收编号。
对应决策日志需求行的登记 owner 仍是原决策作者，build-plan 不改写 decision-log。
P3/T005 承接两类卡的真实生产与读回，P3/T015 承接身份到达真实审查动作。

- **意图缺失**：写明未确认或无原则可查，回拆包作者；不得自写自认。
- **指针失败**：派发前报具体文件与可用标题，不生成或覆盖派工单。
- **材料缺失**：按面写覆盖限制；代码缺料不写成代码审查发现。
- **真实供件缺失**：task-maker 真实完成记录当前无人提供，主会话是输入协调者。
  该类单元本任务未执行，规则已落，等它下次执行时产生记录，不算缺口；
  不得用 Phase 内 Task、旧卡改写或演示记录顶替。
- **外部不可用**：保存原始失败，同源判断继续，最终披露覆盖限制。
- **共享写入**：前写者交回当前原件，后写者重读再改；冲突回原写主。
- **冻结漂移**：保留测试与失败原文，记新增不符；恢复需测试变更请求。
- **历史缺失**：写未取得、提供者与恢复条件，不从摘要补造事实。
  历史方向原对象已丢失时记 `unavailable`，由原任务 owner 提供原件后才能恢复。
  重建文本不得充当原对象，也不能把缺回放写成新能力命中。

不新增持久状态、数据结构（schema）、公共流程节点、第二套证据系统或兼容分支。
`--check` 只是既有派发入口的只核模式，不是新检查器或推进门。

### 需求到任务追踪

每个有效来源均有功能需求（FR）、验收（AC）与 Phase。
反向也没有无来源 FR。
当前决定没有 ADR 编号，统一由未决 2 承接，以下不虚构。

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| R-031,R-032；current | FR-INTENT-001 | AC-INTENT-001 | P1/T001 | ORACLE-PRINCIPLE-USE |
| R-020,R-027,R-033,R-034,R-035,R-036,R-044,R-066；current | FR-INTENT-002 | AC-INTENT-002 | P1/T002 | ORACLE-INTENT-PRODUCTION |
| R-038,R-039,R-051；current | FR-RECORD-001 | AC-RECORD-001 | P1/T003 | ORACLE-PACKAGE-RECORD |
| R-049,R-050,R-058；current | FR-DISPATCH-001 | AC-DISPATCH-001 | P2/T004 | ORACLE-POINTER-DISPATCH |
| R-010,R-019,R-029,R-040,R-042,R-052；current | FR-REVIEW-001 | AC-REVIEW-001 | P3/T005 | ORACLE-P3-REVIEW-STANDARD-ONE-PLACE |
| R-048；current | FR-REVIEW-002 | AC-REVIEW-002 | P3/T006 | ORACLE-P3-REVIEW-MATERIAL-SIX-FACES |
| R-053；current | FR-REVIEW-003 | AC-REVIEW-003 | P3/T006 | ORACLE-P3-REVIEW-MATERIAL-SIX-FACES |
| R-014,R-021,R-043,R-045；current | FR-REVIEW-001 | AC-REVIEW-001 | P3/T015 | ORACLE-P3-REVIEW-IDENTITY-WIRING |
| R-015,R-016,R-017,R-022,R-023,R-024,R-025,R-026,R-037,R-053,R-055；current | FR-REVIEW-004 | AC-REVIEW-004 | P4/T007 | ORACLE-P4-REVIEW-CADENCE |
| R-046,R-047,R-048,R-054,R-056,R-057,R-058,R-060；current | FR-ROLE-001 | AC-ROLE-001 | P4/T008 | ORACLE-P4-UNIT-DELEGATION |
| R-069；current | FR-REVIEW-004 | AC-REVIEW-004 | P4/T007 | ORACLE-P4-REVIEW-CADENCE |
| R-069；current | FR-ROLE-001 | AC-ROLE-001 | P4/T008 | ORACLE-P4-UNIT-DELEGATION |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T016 | ORACLE-P7-GATE-EXIT |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T017 | ORACLE-P7-GATE-EXIT |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T018 | ORACLE-PHASE-READINESS |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T019 | ORACLE-P7-GATE-EXIT |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T020 | ORACLE-P7-GATE-EXIT |
| R-068；current | FR-GATE-001 | AC-GATE-001 | P7/T021 | ORACLE-P7-GATE-EXIT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T022 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T023 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T024 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T025 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T026 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T027 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-ENFORCE-001 | AC-ENFORCE-001 | P8/T028 | ORACLE-P8-CONSUMER-INPUT |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T029 | ORACLE-P9-COST-READING |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T030 | ORACLE-P9-COST-READING |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T031 | ORACLE-P9-COST-READING |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T032 | ORACLE-P9-COST-READING |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T033 | ORACLE-P9-COST-READING |
| R-068；current | FR-COST-001 | AC-COST-001 | P9/T034 | ORACLE-P9-COST-READING |
| R-068；current | FR-CLOSE-001 | AC-CLOSE-001 | P10/T035 | ORACLE-P10-TERMINAL-FIELDS |
| R-068；current | FR-CLOSE-001 | AC-CLOSE-001 | P10/T036 | ORACLE-P10-CONTEXT-CONSUMPTION |
| R-068；current | FR-CLOSE-001 | AC-CLOSE-001 | P10/T037 | ORACLE-P10-RETIREMENT-REGISTER |
| R-068；current | FR-CLOSE-001 | AC-CLOSE-001 | P10/T038 | ORACLE-P10-CLOSEOUT |
| R-062,R-063,U-010,U-018,U-034,U-035；current | FR-SUMMARY-001 | AC-SUMMARY-001 | P5/T009 | ORACLE-SEVEN-SECTION-CARD |
| R-064,R-065；current | FR-REFLECT-001 | AC-REFLECT-001 | P5/T010 | ORACLE-PRINCIPLE-RECURRENCE |
| R-059；current | FR-PARALLEL-001 | AC-PARALLEL-001 | P6/T011 | ORACLE-P6-PARALLEL |
| R-028,R-040,R-067；current | FR-STAGE-001 | AC-STAGE-001 | P6/T012 | ORACLE-P6-STAGE-GOAL |
| R-001,R-002,R-003,R-004,R-005,R-006,R-007,R-008,R-009,R-010,R-011,R-012,R-017,R-018,R-030,R-041；current | FR-ACCEPT-001 | AC-ACCEPT-001 | P6/T013 | ORACLE-P6-HISTORICAL-REPLAY |
| R-001,R-002,R-003,R-004,R-005,R-006,R-007,R-008,R-009,R-010,R-011,R-012,R-017,R-018,R-030,R-041,U-010,U-018,U-034,U-035；current | FR-ACCEPT-001 | AC-ACCEPT-001 | P6/T014 | ORACLE-P6-FINAL-COVERAGE |

R-069 不新增验收编号：它沿用既有 FR-ROLE-001／FR-REVIEW-004 与 AC-ROLE-001／AC-REVIEW-004，
B10–B12 的承接段在 P4 卡；落点与判法见 `decision-log.md:105`。

P3/T005 与 P3/T015 共用 AC-REVIEW-001：
前者判合同、材料与两类卡，后者判八处身份到达真实审查动作。
R-013 已撤销，R-061 已由七节卡要求取代，均不进入实现。
R-024 要求本轮实际改判宪法 F4／Q3 的异源裁决表述，走独立审查；历史结论按旧口径读取的边界保留。
F4／Q3 的实际改判由 P4/T007 承担，须经独立审查；未完成前相关验收不得判通过。
P1–P10 的 Task 编号均取自实际卡，T001–T038 连续且唯一。
P3 含 T005、T006、T015；P6 的 T014 仍是唯一末验卡，编号大小不代表执行先后。

### 全局验证策略

验证分为真实入口、负控、独立人读、历史回放和冻结漂移五类。
技术接线证明入口与失败行为，独立人读证明意图和材料是否可用。
二者不能互相替代，局部测试绿也不能代替最终用户效果。

- **RED 与 GREEN**：Phase 作者先为可执行行为固定可失败断言。
  改前失败称 RED，改后成功称 GREEN；两者必须使用同一判定器。
  收集、导入、装置与环境失败不算目标 RED，本来通过的防回归用例分开记录。
- **P1 测试变更边界**：用户已允许 A3、A5 与四技能第五条走审批后修改。
  批准原件是任务根 `quality/evidence/build-plan/phase-design/P1/test-change-approval.md`。
  实施者仍须先写测试变更请求并经独立审查，旧测试、旧失败与批准原件全保留。
  该答复不覆盖其它 AC 变化，也不是实施完成、测试通过或独立审查结论。
  其它冻结断言继续记漂移、不改断言，不能用上述批准扩大范围。
- **P1 当前落行与顺序**：T002 直接写当前日志每个既有需求编号的完整意图与确认状态。
  R-013/R-061 保留撤销或取代去向，T003 重读同一日志后写包条目。
  独立顺序读者对真实问答、调研原件与 capture 判实际先后，不以卡片位置代替。
  未确认先调研必须判失败，顺序无法证明时保持 incomplete。
  包记录的真实变更证据使用拆包口径纠正批次与本轮标准确认批次，不用泛更新规则替代。
- **P2 真实 CLI**：新增 `pointer-dispatch.test.mjs`，以公开 argv 覆盖正常与非法输入。
  对应命令是 `npx --no-install vitest run tests/contract/pointer-dispatch.test.mjs`，场景仍以 P2 卡为准。
  临时输入由同一 Node 进程创建、消费并在 `finally` 回收，原始证据不随临时目录删除。
- **P3 材料与真实审查**：目标测试只跑具名审查合同、建包和 dispatch 测试。
  真实审查另判是否指出意图差距与受影响者，机器 GREEN 不代替这一效果。
  provider 失败保原始终态与覆盖限制，不把缺意图伪造成代码 finding 或阶段门。
- **P4 角色与次数**：T007 改 `tests/contract/review-tier.test.mjs` 与 `tests/contract/ocr-delegation-route.test.mjs`、新增 `tests/contract/p4-review-cadence.test.mjs`；T008 新增 `tests/contract/p4-unit-roles.test.mjs`。四条都先写测试变更请求并经独立审查，不改断言求绿。
  旧冻结套件只记录能指向获准轮次或结果行的新增漂移，无法解释的失败仍按真实失败回修。
  外部不可用未真实发生时保持 incomplete，不制造 provider 故障。
- **P5 真实交付与复发**：T009 用卡内 inline 判定器取得同源 RED/GREEN。
  T010 全是 Markdown，使用既有复盘接线检查和独立真实消费，不制造目标 RED。
  四类真实回传、对应聊天和真实复发记录才证效果，结构与登记命令只作前置。
  task-maker 真实完成记录无人提供，缺件保持 incomplete，不用其它类型或演示卡补足。
  人读追责不被包装成不可伪造发送或自动判重能力。
- **P6 回放与末验**：T011–T013 是纯文档增量，使用真实改前坏例、既有检查和独立人读。
  不制造生产 RED；T014 用既有交付声明命令取得目标 RED/GREEN，装置失败另记。
  没有新规后的真实 PRD 或包调度时，对应消费效果保持 incomplete，不用历史或演示冒充。
  历史方向原对象丢失记 unavailable，由原任务 owner 提供原件后才能恢复。
  重建文本、旧卡改写或另一审查者的推测都不能顶替丢失的原始对象。
  末验逐条消费首判，只补必要未闭环案例，不把汇总或局部绿色改写成整任务通过。
- **真实入口**：派发走 `dispatch.mjs`，审查走真实建包与审查入口。
  步骤接线读实际卡片投影，总结与复盘读真实单元回传。
- **负控**：坏指针、晚挂步骤、缺意图、执行者推演、空话目标均须失败。
- **最终聚合**：Phase 6 逐条消费前五阶段原件，并执行必要未闭环案例。
- **不能证明**：本规格不证明实施、外部服务可用、独立审查或质量已通过。

## 怎么算通过？

由 Appendix A 的独立判定者按同一对象、判据和证据计划逐条判断。
任何未执行项保持 `incomplete`，外部不可用保持 `unavailable`。
每条验收的恢复都回原实施者，原失败和相反原件一并保留。

### 验收判据在哪里？

通过、失败和预期证据只在 Appendix A。
正文、Phase 卡和交接只能引用本附录，并把命令、夹具与读数展开；
不得另立第二份通过条件，同号文字与本附录冲突时以本附录为准。
精确命令由所属 Phase 给出，执行结果由 build-code 终末发布。

### 判定对象怎么与需求对齐？

技术对象是当前工作流、技能、脚本、合同和测试的真实入口。
语义对象是独立读者能否据原始意图判断兑现并继续工作。
历史对象只覆盖仍能取得的原件，不用重建文本冒充原始事实。
副本或受控反例只证明其声明的隔离边界，不冒真实用户旅程。

### 验收对象是什么？

本任务是纯命令行（CLI）与方法交付，真实三源均排除 UI。
原始需求见 `utterances.md`，项目范围见 `phase-outline.md`。
计划变更面见十五包方案卡，三者都没有页面或浏览器目标。

机器区供校验器读取，人可跳过。
以下对象只描述待验入口与来源，不表示环境健康或业务通过。

#### 验收对象

```json
{
  "workspace": "/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127",
  "state": "正式规格已写；生产实现、测试与验收尚待后续 Phase",
  "owner": "用户",
  "cli": {
    "command": "WORKFLOWHUB_TASK_ROOT=<任务根> WORKFLOWHUB_REPO_ROOT=<工作树> node skills/decision-maker/scripts/dispatch.mjs quality/evidence/<阶段>/<日期>-<单元>-context.json --check",
    "entry_ref": "source:dispatch-entry",
    "sample_ref": "source:dispatch-samples",
    "oracle_ref": "source:test-oracle"
  }
}
```

对象来源上下文沿用本次实际读取，不复制大材料。

| ref | 实际来源 | 覆盖与限制 |
| --- | --- | --- |
| `source:dispatch-entry` | `p10/card.md` 的命令与现有入口段 | 生产符号待 spec-plan 实读 |
| `source:dispatch-samples` | `p10/card.md` 的正常与坏输入 | 尚未执行，不能当结果 |
| `source:test-oracle` | 测试资产规则的「oracle 与实现分离」 | 只提供判定方法 |

本步未运行模板 checker。
唯一写集不允许另存其输入、返回与执行原件，故不声称结构检查已执行。
后续消费者可在原证据流程中补跑；缺失不阻塞其它安全写作。

### 证据计划怎么写？

每条 Appendix A 已写判定对象、执行者、资源、时点、成本和承接。
Phase 作者把精确命令与原始输出放所属 Task，不在这里预写结果。
证据不足时写真实尝试、卡点、提供者、恢复条件与影响验收。
相反原件同时保留，由不同上下文的复核者说明采信理由。

### 外部依赖与恢复是什么？

`dispatch.mjs` 的方案卡依赖一段既有指针实现，当前字节尚未由本步实读。
若实施时该实现不存在，Phase 2 停止该路径并交脚本负责人。
恢复条件是可回读的真实当前实现或原负责人明确给出的等价承接。

外部审查服务（provider）是可选补盲来源，不是本任务完成的前置资源。
其不可用不阻断同源审查与实现，但最终报告必须保留该覆盖限制。
历史回放依赖旧任务原件；已删除工作树中的代码与规格不可重建冒用。

## 测试计划是什么？

测试面按真实交付声明，浏览器、服务和数据迁移均明确排除。
每个适用面由所属 Phase 给出可执行命令、夹具、预期结果与失败条件。

| 测试面 | 适用性与判定器 | 证据与覆盖限制 |
| --- | --- | --- |
| 派发 CLI | 适用 Phase 2；指针解析与坏参数负控 | 同一上下文包和原始输出；不证明语义选对 |
| 步骤与技能合同 | 适用 Phase 1、4、5；实际卡片投影与既有合同测试 | 冻结断言不改；已有红与新增漂移分列 |
| 六面审查装配 | 适用 Phase 3；真实建包、原话意图送达与缺料 | 不证明审查者理解，需真实审查补证 |
| 审查业务旅程 | 适用 Phase 3、4、6；独立同源结论与外部不可用 | 只覆盖实际样本，不外推普遍质量 |
| 独立人读 | 适用全部 Phase；意图、包条目、七节卡、复盘与交接 | 未参与作者判读，命令不能替代语义 |
| 历史回放 | 适用 Phase 6；真实记录与负控 | 原工作树缺失部分保持未取得 |
| 浏览器端到端 | N/A — 无页面、路由、组件或视觉变化 | 不需截图、viewport 或浏览器服务 |
| 服务与网络 API | N/A — 不新增服务或网络接口 | 外部 provider 仅作既有可选审查来源 |
| 数据迁移 | N/A — 历史只读，新规则不迁旧数据 | 不伪造迁移或兼容性通过 |
| 性能 | N/A — 不设性能产品承诺 | 并行只观察在途与补位，不设提速阈值 |

针对性 RED 必须来自目标业务断言，不是环境错误或无关旧红。
没有真实 RED 时按既有豁免写原因、风险、替代负控与补做条件。
最终 Phase 不是只读汇总，它必须执行仍未闭环的必要案例。

### 测试数据统一准备

本任务的夹具只有三类，都由具名造件人在执行时产生，不预埋、不复制旧件。

**数据来源与每 Task 上限依据**

- 合成上下文包：派发测试用，`{name, goal, requirements, evidence, boundaries, acceptance, open_questions, output_path, upstream_evidence}` 九键对象，由 `p2-baseline-author` 写。
- 受控坏件：每类坏法一份，含做偏方案、坏审查输出、编号挂上正文没写的实现、同类不指回的复盘、只有编号的需求行、空意图格。
- 真实仓内件：`decision-log.md` 包表、六张 Phase 卡、技能正文、既有测试，只读引用。
- 上限依据：每个单元一组正例加一组反例；坏件按「需要抓的坏法」清单逐类各一份，不按固定配额。超出清单的坏法不造，写进覆盖限制。

**一条可重复跑的命令**

材料面：`node tools/cli/run-checks.mjs --material-root <材料绝对路径>`。
派发面：`node skills/decision-maker/scripts/dispatch.mjs <ctx.json> --out <目录>`。
两类夹具都是静态文件，同一份复跑得到同一字节；回执记命令、退出码与输出。

**版本／账本落后即失败**

N/A — 本任务无版本化数据集与数据账本，不设样本版本号。
坏件与合成件一经改动即视为新件，旧哈希的读回不再有效，须重取。

**清理四问**

- 谁拥有：坏件归造件人，落在任务证据目录，与其他原件同权保留。
- 何时清：证据目录不清理；只在 `/tmp` 下的模拟树用完即弃。
- 清什么：只清 `/tmp` 模拟目录，不删证据区任何文件。
- 完成信号：模拟目录不存在即完成；证据目录保留是预期状态，不是残留。


## 有什么风险和未决？

未决项只在「还有什么没定？」维护，以下风险不复制其决定。

- **风险 1**：意图仍可能由代理自写自认。
  触发是需求行没有用户确认却进入拆包；后果是后续全部自证。
  由 Phase 1 停下该条并回主会话确认，独立读者核真实答复。
- **风险 2**：共享文件被后写者覆盖。
  触发是同段出现互斥口径或前一版句子消失。
  由当段写主恢复当前原件，重读后再落；Phase 边界核前后写者。
- **风险 3**：冻结测试原本就红，对新增差异失敏。
  触发是缺口名不变而字节已经变化。
  每条漂移单独记事实，不能以失败名单不变宣称没有回归。
- **风险 4**：同源审查仍只给形式意见。
  触发是真实结论无法指出意图、差距与受影响者。
  回 Phase 3 查材料和压迫句，不用增加审查轮次掩盖根因。
- **风险 5**：可选意图材料长期缺失，覆盖限制变成噪音。
  触发是审查反复写原意未送达。
  回 Phase 1 修生产者，不在审查侧加必填门。
- **风险 6**：总结卡和复盘义务靠人执行，可能被跳过。
  触发是只落文件、聊天未发或复盘写空泛「无」。
  回该单元执行者补齐；是否新增机器门只能由用户另案决定。
- **风险 7**：派发现有实现与方案卡前提不一致。
  触发是指针函数缺失或当前入口语义不同。
  Phase 2 停下并交脚本负责人，不根据卡摘要重造载体。
- **风险 8**：历史回放样本不完整。
  触发是旧代码、规格、行为或断言无法取得。
  最终验收保留限制，只声明已读原件能支持的结论。
- **风险 9**：建包未随附 `requirement_index`、`phase_risk_index` 与 `decision_log` 三索引。
  触发是审查包只给决策基线摘要与各卡自述；后果是 R-001–R-068 的逐条落点、
  每个 Phase 的失败后果、回退、外部依赖、不可逆动作与未覆盖项都无法按声明核对。
  处置：这几项记覆盖限制，不按已核对处理；owner 是材料提供者（本轮 build-plan 投递与主会话），
  恢复条件是补三份可回读索引并与卡逐条对齐；补齐前不把摘要当原作。


### 补充材料与术语在哪里？

「同源对抗」指未参与写作、使用独立上下文的审查者。
「异源」指不同来源家族的审查者，只用于补盲区。
「六列」是 `package-context.md` 的原文句、技能节、角色、原件、读者、失败验收对照。
「写集」是一个包准备修改的文件清单，只安排落盘，不证明完成。
「冻结漂移」是实现变化与既有冻结断言的新增不符，断言本身保持不动。

完整原话、方案取舍和调研只读各自原件，本规格不复制长段原文。
最终交接由 Phase 6 提供 `stage-handoff` 真实路径和未闭环恢复动作。

## 单一事实源

本节是角色数、AC 条数、审查轮次、P10 任务数与包数的唯一登记与读取入口；
原始定义位置仍按下表「定义位置」列，卡与技能只引用本节，不复述第二个值。
本节同时给出退役登记行的十槽格式；二十五行结账正本只在
`phases/P10-contract-closeout.md#审计 25 行结账表`，本节只放指针，不复制表。

| 事实 | 唯一值 | 定义位置 | 消费者 | 取数命令（仓根执行） |
| --- | --- | --- | --- | --- |
| 角色数 | 5 个审查角色（调研、设计、同源审、异源审、主会话）；代码执行另用 4 职责，不并入本数 | `skills/unit-kernel/SKILL.md#审查角色、独立输入与终审分界` | 四支技能角色表、AC-ROLE-001、各 Phase 卡角色段 | `grep -n '设计流水线的审查角色固定五个' skills/unit-kernel/SKILL.md` |
| AC 条数 | 18 条（Appendix A 全表；含 AC-CLOSE-001） | `spec.md#Appendix A — 验收判据（唯一权威）` | 需求追踪表、各 Phase 卡「覆盖 AC」、`run-checks` 的 `ac_status` | `grep -cE '^- \[[ x]\] \*\*AC-' specs/delivery-quality-review-20261127/spec.md` |
| 审查轮次 | 常规一次、不复审；额外同源验证须有阻塞依据；上限归内核 R1 | `skills/unit-kernel/SKILL.md#规则条款表`（R1）与同文件「审查角色、独立输入与终审分界」 | 四阶段入口、AC-REVIEW-004、同源／异源审查记录 | `grep -n '整份审查只跨单元核对一次，不重审同一单元' skills/unit-kernel/SKILL.md` |
| P10 任务数 | 4 张（T035–T038） | `phases/P10-contract-closeout.md` 的「每张任务卡怎么写？」（`phases/index.md` 的 P10 行只是指针） | 需求追踪表 P10 四行、P10 卡机器字段、P6/T014 末验 | `grep -cE '^### T0[0-9]{2} ' specs/delivery-quality-review-20261127/phases/P10-contract-closeout.md` |
| 包数 | 15 个（包一–包十五） | `decision-log.md` 第 5 段包目录（`### 5.1` 至 `### 5.14`、`### 包十五`） | 覆盖账、各 Phase 卡需求表、AC-CLOSE-001 | `grep -cE '^### (5\.[0-9]+ )?包[一二三四五六七八九十]+：' specs/delivery-quality-review-20261127/decision-log.md` |

审计里的 97／137／40 三个数**不属于**上表五个事实：
它们在本工作树内没有同源表，也没有取数命令，是 R02 另记的缺口，
owner＝spec owner，档位与恢复条件留在 P10 结账表 R02 行；
不拿它们顶替五个事实的读数，也不把「三数无法核清」写成「五事实也没有」。

### 退役登记行格式（十个槽）

退役登记以一行一条登记，十个槽固定；缺槽按未写判，不用散文替代。
本节是这十槽在本任务的唯一可读格式定义，消费方是人读交接与下一任 owner。

| 槽 | 语义与约束 |
| --- | --- |
| 退役对象 | 精确路径或符号；不写目录名。 |
| 决定 | 退役／保留／推迟三态之一。 |
| 理由与替代关系 | 哪个实现承接了哪个真实消费者；不许只写「已退役」「已删除」。 |
| 未决项 | 缺什么、谁补、何时；没有写「无」加理由。 |
| 决定人 | 具名角色加日期；不写「团队」。 |
| 来源 | ADR 编号或原 ref；能点开。 |
| 承接状态 | `已承接`／`未承接`／`无消费者` 三态之一。 |
| 承接者 | 具名实现或人；角色名（「实施者」）不算。 |
| 删除条件 | 可观察条件，不写「以后处理」。 |
| 生效时点 | 日期或提交；推迟的写触发条件。 |

`AGENTS.md` 的退役口径现状：正文在 `:173-174`（引 KR-DONE-001），只要求保迁移定位、原问题与历史 ref，
没有「承接状态」与「承接者」两槽；卡上引的 `:135-139` 是旧行号，现为单元复盘表。
该段同步不在本 Phase 写集，记子缺口：owner＝该段当前维护者（P1/T001 作者），
恢复条件＝其下一次触碰该段时按十槽改；在此之前本节的十槽是本任务唯一可读格式。

## Appendix A — 验收判据（唯一权威）

每条承诺如何验证、通过、失败并留下证据。

判定方式只用「机器可判」「只能人读」「需真实环境，可用自动化采集判」。
判定者是实现上下文之外的独立执行单元，不要求用户本人到场。
下列证据均是预期类型或原件位置，不是已经取得的执行事实。
精确命令、工作目录、原始输出与实际档位由所属 Phase 发布。

- [ ] **AC-INTENT-001**：原则在真实意图翻译中被读取并能约束结果。
  关联 FR-INTENT-001、PFACT-001、SCN-INTENT-001。
判定方式：只能人读；判定时点：Phase 1 实现与独立审查修复后。
落点：P1；Task 与精确命令由 Phase 1 卡给出。
环境与数据：当前原则文件、开工入口、一条会重犯旧错的真实需求。
谁判：未参与原则与意图写作的独立翻译者。
承接：Phase 1 原则原件、意图记录与独立读回。
成本：executor=独立翻译者；estimate_min=20；hard_cap_min=40；
  resources=当前仓内原则与旧错原件；observation=意图如何因原则改变；
  retry_cap=1；evidence_tier=真实材料消费级。
资源来源：复用本任务旧错与原则，不新造外部样张。
为什么不能再简：只读文件存在证明不了原则改变了翻译。
恢复：入口或来源缺失回 Phase 1 实施者，恢复后重放同一翻译。
验证：独立翻译者从开工入口找到原则，完成一次命中和一次不可读场景。
通过：他能指出原则标题、违反情形与旧错来源，并说明意图怎样改；
  原则不可读时记录真实缺口和负责人，不冒称已核对。
失败：原则写成感想、来源无法回读、入口送不到翻译者，
  或不可读被写成「无原则」「已核对」。
证据：原则文件、`AGENTS.md` 对应节、真实意图记录与独立读回原件。

- [ ] **AC-INTENT-002**：拆包第零条在调研前生产意图并落入需求行。
  关联 FR-INTENT-002、PFACT-002、SCN-INTENT-002。
判定方式：只能人读；判定时点：Phase 1 修复后。
落点：P1；复杂路线、轻档路线和语义读回分别留件。
环境与数据：三个根步骤表、三份轻档表、真实需求与用户答复。
谁判：独立步骤执行者核路径，独立读者判意图完整性。
承接：Phase 1 步骤投影、决策日志需求行、确认与漂移原件。
成本：executor=独立步骤执行者与读者；estimate_min=35；hard_cap_min=70；
  resources=现有步骤入口和真实需求；observation=执行顺序与需求行内容；
  retry_cap=1；evidence_tier=真实入口加人读级。
资源来源：使用本任务原始需求，不构造无来源确认。
为什么不能再简：字段在场不能证明调研前读取或意图完整。
恢复：挂错位置、缺需求行或确认缺失均回拆包实施者。
验证：沿两类路线走到翻译步，再试晚挂、只挂字段和未确认反例。
通过：每条进入拆包的需求行都能读到完整意图、约束与确认；
  执行路径先于调研，build-code 不承接拆包规则；
  本轮至少一条真实进入拆包的需求在调研前完成翻译并取得确认，
  证据是需求行与首个调研原件的时间先后，不是步骤表顺序；
  本轮确实没有真实需求进入拆包时，该子项记覆盖限制与 owner，不以步骤投影判 pass；
  获批可改的冻结断言只有 `tests/contract/task-breakdown-wiring.test.mjs` 的 A3、A5、
  `tests/contract/four-skill-wiring.test.mjs` 的第五条与 `tests/contract/check-stage-steps.test.mjs`；
  这些必须走测试变更请求并经独立审查；其余冻结断言保持原字节，只记漂移。
失败：意图只是需求复述、未确认被写成已定、声明晚于调研，
  或只有步骤投影、没有本轮真实先后原件却写成已先翻译，
  或未写测试变更请求、未经独立审查就改冻结断言，或改动超出上述已批准范围。
证据：步骤卡片投影、需求行、本轮首个调研原件与两者时间戳读回、
  用户答复、反例输出与冻结漂移记录。
  **退役（2026-11-29 用户决定）**：本任务不判此条。理由：该条的通过条件需要「下一任务才自然发生的真实场景」或「用户本人现场动作」，在本任务内无法取得，不应当设计成本任务的验收标准。
  **转入下一任务首检项**：下一个任务开工时，第一条检查就是『意图是否在首次调研之前产出并获确认』；本任务因调研早于意图答复而不判。

- [ ] **AC-RECORD-001**：包条目自足记录原始意图与收敛结果。
  关联 FR-RECORD-001、PFACT-003、SCN-RECORD-001。
判定方式：只能人读；判定时点：Phase 1 包记录完成后。
落点：P1；由独立接手者只读当前决策日志。
环境与数据：一个已收敛包及一条随后变更的意图。
谁判：未参与该包写作与收敛的独立接手者。
承接：包条目、变更记录与独立复述原件。
成本：executor=独立接手者；estimate_min=20；hard_cap_min=40；
  resources=当前日志和对应包原件；observation=是否需拼第二份摘要；
  retry_cap=1；evidence_tier=真实材料消费级。
资源来源：选本任务真实包，不另写演示包代替。
为什么不能再简：标题和字段齐全不能证明接手者读懂决定。
恢复：复述缺项回原包作者，在同一包条目补齐。
验证：接手者从需求行跳包条目，再读一次意图变更后的当前版本。
通过：他能复述要什么、为何这样定、怎样验收、风险、回退和未决；
  当前意图变更已落到原需求行与包条目，没有第二份包清单。
失败：必须翻摘要才能补齐基本决定，或同一包出现相互冲突的正文。
证据：当前包条目、需求变更原件与独立接手者复述记录。

- [ ] **AC-DISPATCH-001**：四支技能共用可运行的原件指针派发入口。
  关联 FR-DISPATCH-001、PFACT-004、SCN-DISPATCH-001。
判定方式：机器可判；判定时点：Phase 2 实现与修复后。
落点：P2；精确命令由 Phase 2 卡给出。
环境与数据：同一真实上下文包及其受控坏输入副本。
谁判：未参与脚本实现的独立测试者。
承接：Phase 2 命令原件、上下文包和四支技能读回。
成本：executor=独立测试者；estimate_min=30；hard_cap_min=60；
  resources=本机 Node、真实 Markdown 标题与既有脚本；
  observation=各输入是否派发及派工单是否被写；retry_cap=1；
  evidence_tier=真实 CLI 级。
资源来源：复制真实包到受控测试位置，逐次只改一个输入。
为什么不能再简：正常样例无法暴露前缀误配、覆盖和参数解析缺陷。
恢复：既有指针载体缺失时停止并交脚本负责人，不硬造替代实现。
验证：依次重放正常、摘要、截断标题、行号、拼错参数、省略输出目录和只核模式。
通过：正常指针可由四支技能沿同一命令使用；
  坏输入在派发前给出具体错误，只核不写派工单，坏参数不覆盖旧件；
  输出明确机器只判指得到，内容仍以原件为准。
失败：摘要或截断标题被放行、未知参数静默成功、只核写文件，
  任一技能仍要求行号或哈希，或新增第二套校验脚本。
证据：各输入的命令与原始输出、派工单存在状态、四支技能指针原件。

- [ ] **AC-REVIEW-001**：审查合同不再用可选格式缺项压过意图判断。
  关联 FR-REVIEW-001、PFACT-005、SCN-REVIEW-001。
判定方式：只能人读；判定时点：Phase 3 修复后。
落点：P3；合同建包、真实审查、两类卡与身份读回分别留件。
环境与数据：相关面合同、缺可选索引的包和一份做偏方案。
  另含真实结果卡、修复卡、聊天交付和八处身份声明及其审查动作。
谁判：独立建包测试者、未参与写作的审查者与独立读者。
承接：Phase 3 合同原件、覆盖限制、真实发现、两类卡与身份读回。
成本：executor=独立测试者与审查者；estimate_min=40；hard_cap_min=80；
  resources=现有建包入口和真实方案；observation=审查发现的对象与后果；
  retry_cap=1；evidence_tier=真实审查消费级。
资源来源：复用本任务方案卡与原始意图，不用执行者推演作判断依据。
为什么不能再简：删除文字只能证明措辞变化，真实审查才能证明判断对象。
恢复：误删保护句回合同作者；真实审查仍偏题回 Phase 3 查材料。
  卡片或身份缺件只记覆盖限制，由原生产者或 T015 写主补齐后重读。
验证：读独有保护句与覆盖限制，再让审查者判一份意图未兑现的方案。
  审查执行者真实产出结果卡，原修复者真实产出修复卡；
  独立读者读回关键缺陷、实际修法、真实状态与原件位置，并核主会话原样发送。
  独立读者沿八处身份声明到达真实审查动作，复述当前阶段或单元身份。
通过：可选缺项只形成覆盖限制，独有完成边界和保护句仍可读；
  审查原件能指出未兑现意图、实际差距和谁受影响；
  结果卡与修复卡由实际生产者交付并经独立读回，主会话原样发送；
  修复卡用大白话说明关键缺陷与修法；
  八处身份声明都能到达真实审查动作，声明与当前阶段或单元一致。
失败：缺可选索引仍被写成未交审或格式发现、保护句被误删，
  或真实审查只有字段、编号和对齐意见；
  只有卡片格式却宣称真实产出，或实际卡片不能让独立读者复述关键内容；
  身份声明只写调用而未接真实审查动作，或声明错误、互相矛盾；
  缺件未如实记覆盖限制，或用计数、比例代替语义判定。
证据：建包合同、真实审查原件、覆盖限制、结果卡与大白话修复卡。
  另含主会话发送件、两类卡读回、八处身份读回与真实审查动作指针。

- [ ] **AC-REVIEW-002**：六面真实收到原话与意图并正确报告缺料。
  关联 FR-REVIEW-002、PFACT-006、SCN-REVIEW-002。
判定方式：机器可判；判定时点：Phase 3 六面建包后。
落点：P3；逐面使用现有建包入口。
环境与数据：同一原话、意图和六面输入，另备缺失变体。
谁判：未参与装配实现的独立测试者。
承接：Phase 3 六面包、指令、覆盖限制和字段投影。
成本：executor=独立测试者；estimate_min=45；hard_cap_min=90；
  resources=现有六面配置与真实意图；observation=包内容和指令要求；
  retry_cap=1；evidence_tier=真实建包级。
资源来源：复用 Phase 1 已确认意图，缺料变体只移除该材料。
为什么不能再简：登记表有键不能证明文件送达或指令要求先判原意。
恢复：漏现役规则块或误设必填回装配作者，保留旧投影不追认。
验证：逐面读送到与缺失变体，核计划两种规则块和代码终末护栏。
通过：六面按各自合同读到原意判法；代码两面收到原话与意图；
  缺料按面写覆盖限制，代码不伪造成代码问题，方向盲审顺序不变。
失败：只改部分面、漏现役计划规则、材料被静默丢弃、
  缺意图被设成新必填门或代码阶段门。
证据：六面真实包文件、生成指令、缺料输出与覆盖限制原件。

- [ ] **AC-REVIEW-003**：审查者能回原始来源而不读执行者推演。
  关联 FR-REVIEW-003、PFACT-007、SCN-REVIEW-003。
判定方式：只能人读；判定时点：Phase 3 派工单生成后。
落点：P3；实际打开派工单给出的六列表路径。
环境与数据：方案卡、六列表、原始来源和卡末调研设计指针。
谁判：未参与该包设计的独立审查者。
承接：Phase 3 派工单、六列表、来源读取与审查结论。
成本：executor=独立审查者；estimate_min=25；hard_cap_min=50；
  resources=真实卡、六列表和原始来源；observation=实际核事实路径；
  retry_cap=1；evidence_tier=真实审查消费级。
资源来源：使用本任务卡和原话，六列表缺失只记未取得。
为什么不能再简：写好边界不等于派工单给了可打开的核事实路径。
恢复：路径或边界缺失回派单作者，不附执行者调研来补洞。
验证：审查者沿派工单核一个事实，并尝试把卡末调研指针当许可的反例。
通过：正常变体的六列表路径可打开，受控缺失变体明确写未取得；
  原件定义排除执行者调研、设计、自评与卡末指针；
  回原始来源算答出，代码审查原有必要输入保持完整。
失败：派工单只有材料名称没有路径、卡末指针仍开后门，
  或核事实被绝对禁令判失败。
证据：实际派工单、六列表、原始来源读取记录与审查结论。

- [ ] **AC-REVIEW-004**：常规、阻塞和外部不可用路径遵循同一审查口径。
  关联 FR-REVIEW-004、PFACT-008、SCN-REVIEW-004。
判定方式：只能人读；判定时点：Phase 4 实现与独立复核后。
落点：P4；内核、四支技能和真实审查记录共同判定。
环境与数据：常规单元、具阻塞依据的修订和真实外部不可用原件。
谁判：未参与轮次条款修改的独立审查者，测试结论另由测试者给出。
承接：Phase 4 轮次原件、审查回传、外部失败和独立测试记录。
成本：executor=独立审查者与测试者；estimate_min=40；hard_cap_min=80；
  resources=现有内核与真实单元；observation=触发条件和角色边界；
  retry_cap=1；evidence_tier=真实单元消费级。
资源来源：外部失败只用真实发生件，不伪造 provider 故障。
为什么不能再简：只读一个上限数字不能证明常规与例外被正确区分。
恢复：口径冲突回内核写者；宪法 F4／Q3 由本包按 R-024 改判并交独立审查。
验证：逐类读实际派发与回传，区分派发、实例和审查轮次。
通过：常规路径只交一份同源结论，额外同源验证有阻塞依据；
  异源只补盲区且不可用不抹掉同源结论，测试仍由独立角色执行；
  宪法 F4／Q3 已按 R-024 实际改判并经独立审查；冻结断言只改获批范围并记漂移。
失败：普通修订自动重审、派发结构被误删、外部失败被写成空发现，
  或实现者兼任测试判定者。
证据：内核与技能原文、各类审查回传、外部失败和独立测试原件。
  **退役（2026-11-29 用户决定）**：本任务不判此条。理由：该条的通过条件需要「下一任务才自然发生的真实场景」或「用户本人现场动作」，在本任务内无法取得，不应当设计成本任务的验收标准。

- [ ] **AC-ROLE-001**：步骤与技能明确执行者及用户沟通归属。
  关联 FR-ROLE-001、PFACT-009、SCN-ROLE-001。
判定方式：只能人读；判定时点：Phase 4 修复后。
落点：P4；实际卡片投影和技能正文共同判定。
环境与数据：四个根步骤表、三份轻档表和一条真实歧义。
谁判：独立步骤读者与未参与执行的主会话复核者。
承接：Phase 4 步骤投影、派发记录、产物出处、歧义转交和聊天交付。
成本：executor=独立步骤读者；estimate_min=30；hard_cap_min=60；
  resources=现有步骤入口与单元技能；observation=产物出处和下游是否拒收；
  retry_cap=1；evidence_tier=真实步骤消费级。
资源来源：复用现有步骤身份，不改持久 slug 或历史 facts。
为什么不能再简：技能名存在不能证明当前步骤把活派给正确角色。
恢复：派发或出处核验缺失回对应步骤作者与派发负责人，不新增事后检查器。
验证：查看四个阶段的一号动作与单元产物出处，让主会话自己完成一次单元，核下游检查必须失败。
通过：四个阶段把 dispatch 作为单元执行的一号动作，规定的单元产物只能经派发产生；
  下游开工先核产物出处，出处不是当前派发即停止接收；
  主会话自己完成单元时，下游检查必须失败；
  执行者负责单元与二级审查，主会话负责问用户和发总结卡；
  持久步骤身份与历史记录保持原义。
失败：主会话自己完成单元而下游检查未失败，或手写的同形产物绕过派发被收下；
  执行者直接向用户猜答、只落文件不发送；
  或只用步骤首句提醒代替产物出处核验。
证据：实际卡片投影、技能正文、派发与歧义转交记录、聊天交付原件。

- [ ] **AC-SUMMARY-001**：四类单元使用同一七节卡并真实送达用户。
  关联 FR-SUMMARY-001、PFACT-010、SCN-SUMMARY-001。
判定方式：只能人读；判定时点：Phase 5 四类真实回传产生后。
落点：P5；内核标准和四类单元回传共同判定。
环境与数据：四类单元技能里各自含「本单元完成即发卡」这条规则；本次真实执行过的单元类型有对应完成记录；未执行的类型不要求补发，也不算缺口。
  另含本任务每包方案卡、真实聊天原件与具体坏卡。
谁判：未参与标准与卡写作的用户代理读者。
承接：Phase 5 内核、四类回传、每包方案卡和主会话聊天原件。
成本：executor=独立读者；estimate_min=35；hard_cap_min=70；
  resources=四类真实单元结果；observation=七节内容和发送原样性；
  retry_cap=1；evidence_tier=真实用户可见交付级。
资源来源：从本任务真实单元取卡，不编演示结果替代。
为什么不能再简：模板可读不代表四类执行者都交出并发送同一种卡。
恢复：缺节或复制正文回内核写者，未发送回该单元主会话。
验证：逐类按七节找内容，核技能只留指针，再对照回传和聊天文本。
  逐包核方案卡确已发到聊天，并用具体坏卡核黑话、内部编号与层号反例。
通过：包、Phase、任务与代码 Phase 的真实卡都包含问题、原文、
  意图翻译、方案、审查与修复、验收、说人话；
  方案与验收要点可懂，审查修复为对照，主会话未摘要或换词；
  每包方案卡真实发到聊天，不只落决策日志；
  卡片没有未解释黑话、内部编号或层号，七节正文只在单元内核维护。
失败：任一单元仍用旧卡形状、七节定义散落、细节淹没要点，
  或方案卡只落决策日志而未在聊天交付；
  具体坏卡出现未解释黑话、内部编号或层号即失败。
证据：内核标准、四类真实回传、每包方案卡、对应聊天交付、
  具体坏卡判定与独立读回原件。
  **退役（2026-11-29 用户决定）**：本任务不判此条。理由：该条的通过条件需要「下一任务才自然发生的真实场景」或「用户本人现场动作」，在本任务内无法取得，不应当设计成本任务的验收标准。
  **转入下一任务首检项**：下一个任务的每个单元交付时，检查卡是否真的贴进聊天并由用户看到；本任务已贴卡但无用户回执，不判。

- [ ] **AC-REFLECT-001**：复盘能识别并回指既有原则。
  关联 FR-REFLECT-001、PFACT-011、SCN-REFLECT-001。
判定方式：只能人读；判定时点：Phase 5 结构完成后及首次真实复发时。
落点：P5；交付结构事实与首次使用效果分开记录。
环境与数据：原则文件、真实记录入口和一次同类问题复发。
谁判：未参与原则与复盘写作的作者，再交独立读者复核。
承接：Phase 5 原则文件、复盘记录和标题回读。
成本：executor=复盘作者与独立读者；estimate_min=25；hard_cap_min=50；
  resources=本任务真实旧错与原则；observation=复发记录如何回指；
  retry_cap=1；evidence_tier=真实复盘消费级。
资源来源：优先用本任务已出现的重复问题，不等待未来人为造错。
为什么不能再简：技能有句子和原则文件存在都不能证明复发被判重。
恢复：标题断链回原则作者，空泛「无」回复盘作者重写。
验证：读首次命中与复发记录，按标题回读原则及判重依据。
通过：复发记录指到同一原则标题并说明本应挡住的步骤；
  未命中也能指出最接近原则及不适用理由；
  task-maker、run-phase、decision-maker 的记录入口都有同一问题；
  未写记录的 phase-maker 不被误加义务。
失败：同类问题被当首次、标题无法回读、原则只有感想，
  或用检查器命中替代人读判重。
证据：原则文件、三份入口原文、真实复盘记录与独立复核原件。

- [ ] **AC-GATE-001**：门禁查到未留痕、未取得或 unavailable 时退出非零，判据不含字符串与计数。
验证：跑改前改后成对命令。改前件（旧二进制、报告无 `step_gate`）退 0 且只作对照；
  同一旧件当当前门输入喂给 closeout 与消费端，必须退非零并点名 `missing-step-gate`。
  非法参数（`--stage=nope`、`--bogus-flag`）退 2；空报告（`workflow_steps: []`）退非零。
  终末风险接受面：同一审查另一条 finding 的答复被拒（`risk acceptance reply authorizes another risk`），
  两条 `accepted_risk` 共用答复被拒（`risk acceptance reply shared across risks`）。
通过：六组读数 V1-1 至 V1-14 全 pass；`step_gate` 十一个字段可读且 `exit_code` 与进程码一致；
  改后件在同一消费端通过。
失败：判据里仍有 `includes(`、`=== 数字`、中文字面正则；或截断前缀放行；
  或阶段读不到步骤定义仍退 0；或 `not_applicable` 被当留痕；或换一项风险的答复仍能顶这一项。
证据：`quality/evidence/p7/gate-exit/` 下十四份，与 V1-1 至 V1-14 一一对应。
关联 FR-GATE-001、PFACT-015、SCN-GATE-001。
判定方式：跑改前改后成对命令并读退出码；判定时点：Phase 7 实施后。
落点：P7；检查器退出段与判据正文共同判定。
环境与数据：任务一那次十二步全 unavailable 的输入、全留痕输入、含字符串判据的旧门、十一份夹具。
谁判：未参与 P7 写作的独立读者，按退出码与判据原文判。
承接：Phase 7 的十四份读数件与 `retired-17-gate.txt`。
恢复：夹具或旧件取不到回 P7 写主重取同一输入；改前读数缺失时该组记 incomplete，不判 pass。
成本：executor=独立读者；estimate_min=40；hard_cap_min=90；
  resources=现有 `check-stage-steps.mjs` 与 `run-checks.mjs`；observation=退出码与点名；
  retry_cap=1；evidence_tier=真实命令级。
- [ ] **AC-ENFORCE-001**：每类机制的产物都成为下一个动作的必需输入，读不到就走不下去。
验证：逐行核六类机制，每类给出「谁读该产物、读不到退什么码」。
消费端实测：缺清单、缺四列、缺失效标签、缺外置写入清单、缺契约字段各退具名码；
  好变体在同一下游通过。
通过：六类机制都有生产者与消费者；每类至少有一条真实拒绝被实测命中，
  不接受只用读回或「产物已交付」替代拒绝；验收 2 的九个坏变体各判不合格、好变体通过。
失败：任一类只写「必须有这个文件」而没写谁读、读不到怎么办；
  或消费端实测不拒绝；或拿旧产物顶本轮。
证据：`quality/evidence/p8/` 下每类一份消费端拒绝输出与好变体输出；`gate_cmd`＝`node --test tests/contract/p8-consumer-enforcement.test.mjs`，完整面另跑 `p8-dispatch-inputs`、`p8-unit-reflection-dispatch`、`p8-invalidation-consumer`、`p8-phase-dispatch`、`p8-closeout-consumers`、`p8-method-readback` 与 `node tools/cli/check-phase-acceptance.mjs --phase=phases/P8-execution-enforce.md`；P8 写集 25 项见 `phases/P8-execution-enforce.md#机器字段（校验器用，人可跳过）`。
关联 FR-ENFORCE-001、PFACT-016、SCN-ENFORCE-001。
判定方式：只能人读加真实拒绝记录；判定时点：Phase 8 实施后。
落点：P8；消费端拒绝记录与卡的机制对照表共同判定。
环境与数据：包十五第 4、5、6、7、8、12 行各一条真实拒绝或真实读回。
谁判：未参与 P8 写作的独立读者。
承接：Phase 8 的消费端拒绝原件与九变体记录。
恢复：拒绝输出取不到回 P8 写主补同一 consumer 的真实拒绝；缺件保持 incomplete。
成本：executor=独立读者；estimate_min=50；hard_cap_min=110；
  resources=`dispatch.mjs`、`check-stage-steps.mjs`、`check-decision-log-chain`；
  observation=拒绝码与是否生成产物；retry_cap=1；evidence_tier=真实命令级。
- [ ] **AC-COST-001**：每阶段收口留成本读数，复盘成为派发与交接的必需输入。
验证：三件分别实测。①成本账本：`--record` 在旧摘要上退 `LEDGER_MIGRATION_REQUIRED`，
  `--migrate` 后可追加；坏账本仍退 `ledger_format_invalid`；`--read` 返回活动分钟、命令数、外部等待。
  ②单元复盘：记录缺失时 `readUnitReflection` 抛 `UNIT_REFLECTION_MISSING`，下一单元派发被拒。
  ③阶段复盘：记录缺失时 `readStageReflection` 抛 `STAGE_REFLECTION_MISSING`。
通过：三条各自命中缺记录码；有记录时下游读到同一条；
  子面 1 的派发拒绝面若未交付，按卡上优先级记 blocked 并写 owner 与恢复条件；
  子面 2 的发布门已由 P9/T030 交付，按 pass／fail 判；
  其余卡上列为 blocked 的子面同样记 blocked，不判 fail 也不判 pass；
  任一子面 blocked 或 incomplete 时整条不判 pass。
失败：缺记录时读函数仍返回成功；或只改规范说法而无拒绝；
  或把 blocked 写成 pass。
证据：`quality/evidence/p9/` 下每子面一份拒绝输出与好变体输出。
关联 FR-COST-001、PFACT-017、SCN-COST-001。
判定方式：读真实成本原件与派发记录；判定时点：**末验 P6/T014，在 P10 交付之后**。
理由：这条 AC 跨 P7（声明步证据）、P8（派发拒绝面与写卡读取面）、P9（记录与读函数），
P9 一家交不完；P9 实施后只能判它自己那半，整条要等其余两个 Phase 都交付后由末验一次判。
落点：P9 交记录、读函数与成本账本；P8／P7 交各自的拒绝面；末验合并判。
环境与数据：一次真实阶段收口、一次真实单元复盘、一次真实派发。
谁判：未参与 P9 写作的独立读者。
承接：Phase 9 的账本原件、复盘记录与派发记录。
恢复：账本或记录取不到回 P9 写主；发布门写主未定时该子面记 blocked 并写 owner 与恢复条件，不判 fail 也不判 pass。
成本：executor=独立读者；estimate_min=40；hard_cap_min=90；
  resources=`measure-main-agent-cost.mjs`、`readUnitReflection`、`readStageReflection`；
  observation=退出码与读回字节；retry_cap=1；evidence_tier=真实命令级。
- [ ] **AC-CLOSE-001**：二十五处逐条给出补字段、记缺口或交叉归属三种结论之一，无空行。
验证：打开结账表逐行读，25 条各给出「补了哪个字段／记缺口给谁和恢复条件／归别的 Phase」三种结论之一；
  抽查 5 条缺口回原文核执行方是否真在执行位；R25 四件逐件回对应卡核是否有 Task。
通过：25 行无空行、无「以后处理」；抽查 5 条执行方都在位；
  行 13 承接方指向真读模板的那个任务；分母全文只有一个数。
失败：任一行只有归类没有执行方；或引了目标卡里不存在的话；
  或同一事实给出两个分母。
证据：`quality/evidence/p10/` 下结账表与 5 条抽查回读。
关联 FR-CLOSE-001、PFACT-018、SCN-CLOSE-001。
判定方式：只能人读；判定时点：Phase 10 实施后。
落点：P10；结账表与缺口 owner 共同判定。
环境与数据：五份审计原件与二十五条逐条结论。
谁判：未参与 P10 写作的第三人（既没写卡、也没产出回读件）。
承接：Phase 10 的结账表与缺口清单。
恢复：审计原件或卡正文取不到回 P10 写主补原件；缺口行保留 owner 与恢复时点，不写「以后处理」。
成本：executor=独立第三人；estimate_min=50；hard_cap_min=110；
  resources=五份审计原件与十张卡；observation=执行方与落点；
  retry_cap=1；evidence_tier=真实原读级。
  **退役（2026-11-29 用户决定）**：本任务不判此条。理由：该条的通过条件需要「下一任务才自然发生的真实场景」或「用户本人现场动作」，在本任务内无法取得，不应当设计成本任务的验收标准。
- [ ] **AC-PARALLEL-001**：依赖决定派发，真实写集决定落盘。
  关联 FR-PARALLEL-001、PFACT-012、SCN-PARALLEL-001。
判定方式：只能人读；判定时点：Phase 6 按新规则完成一次调度后。
落点：P6；派发记录、包边界和实际落盘共同判定。
环境与数据：一个有产出依赖的后包、可独立设计的包和共享文件。
谁判：未参与调度规则写作的主会话复核者。
承接：Phase 6 在途记录、包条目、前后写者与落盘回读。
成本：executor=主会话复核者；estimate_min=25；hard_cap_min=50；
  resources=真实卡头时刻、包条目和当前文件；observation=补位与写序；
  retry_cap=1；evidence_tier=真实调度记录级。
资源来源：使用本任务真实包，不用估算工作量制造提速结论。
为什么不能再简：写集列表不能证明派发依据和空位补位实际发生。
恢复：顺序只在汇总清单时回包条目补齐，再移除重复清单。
验证：复核一次依赖排序、一次独立并行和一次共享文件串行落盘。
通过：后包读前包产出时才排先后，独立包没有被猜测写集阻塞；
  收敛边界写真实前后写者，派发记录能读出在途者与补位理由；
  共享文件最终内容保留双方应有改动。
失败：只凭看似相关串行、写集进入新机器字段、在途记录缺席，
  或汇总清单与包条目给出冲突顺序。
证据：真实派发记录、包边界格、共享文件回读与独立复核原件。
  **退役（2026-11-29 用户决定）**：本任务不判此条。理由：该条的通过条件需要「下一任务才自然发生的真实场景」或「用户本人现场动作」，在本任务内无法取得，不应当设计成本任务的验收标准。

- [ ] **AC-STAGE-001**：阶段目标进入材料与交接，冻结漂移如实保留。
  关联 FR-STAGE-001、PFACT-013、SCN-STAGE-001。
判定方式：只能人读；判定时点：Phase 6 目标与交接修复后。
落点：P6；三份材料、审查合同和阶段交接共同判定。
环境与数据：本任务真实目标句、阶段结果和 PRD 冻结差异。
谁判：未参与目标句写作的阶段接手者。
承接：Phase 6 目标句、findings、交接首段和漂移记录。
成本：executor=独立阶段接手者；estimate_min=30；hard_cap_min=60；
  resources=当前材料与真实阶段原件；observation=目标能否被原件证到；
  retry_cap=1；evidence_tier=真实阶段消费级。
资源来源：使用本任务实际结果，不套用固定目标句模板。
为什么不能再简：材料开头有句子不能证明它可被判定或进入交接。
恢复：空话目标回原作者，非法审查输出格式回合同作者。
验证：按每句目标找结果原件，读交接首段，再核 build-code 和冻结断言。
通过：决策日志、规格与 PRD 的目标各指向可观察阶段结果；
  目标缺口能按 findings 合同表达，交接首段回答到了没有且不等同通过；
  build-code 只核全部验收与真实入口，冻结断言原文未动且漂移可定位。
失败：目标只是产物清单、审查者被要求输出非法段落、
  build-code 被强加目标句，或断言被改动以隐藏差异。
证据：三份目标句、审查合同、阶段交接首段、断言原文与漂移记录。

- [ ] **AC-ACCEPT-001**：旧账、整体效果与最终交接由真实原件支撑。
  关联 FR-ACCEPT-001、PFACT-014、SCN-ACCEPT-001。
判定方式：需真实环境，可用自动化采集判；判定时点：Phase 6 最终承接。
落点：P6；消费前五阶段原件并执行必要未闭环案例。
环境与数据：旧分级证据、历史审查记录、发现处置和当前交付原件。
  另含入口评估、内外调研、用户问答、各包验收和阶段交接。
  最终覆盖另读每包方案卡、真实聊天与三类具体反例。
谁判：未参与本任务实现的最终独立验收者。
承接：结账表、回放与负控、逐 AC 结论和 `stage-handoff` 路径。
成本：executor=最终独立验收者；estimate_min=60；hard_cap_min=120；
  resources=旧任务原件、当前 Node 与真实审查入口；
  observation=旧问题如何被识别及哪些仍不可取得；retry_cap=1；
  evidence_tier=真实历史回放加最终验收级。
资源来源：只读现有历史原件，重建意图明确标记且不冒充原稿。
为什么不能再简：新测试或汇总清单无法证明旧账被识别和正确处置。
恢复：缺历史件写未取得、提供者和恢复条件；其它安全验收继续。
验证：回放职责与链接问题，核处置覆盖缺口和负控；
  再读范围并集、调研链、用户问答、边做边验与最终交接。
  最终覆盖另核只落日志未发聊天、含未解释黑话／内部编号／层号、
  以及用指标类限制代替可读验收的反例。
通过：分级接上的真实证据可读，三职责、指纹和处置各有明确结账去向；
  回放区分真实命中与覆盖缺口，负控被独立验收者识别；
  两份范围来源与直接相关前置各有落点，仓内调研与指定外部材料可回读；
  复杂路线工作区、直白问答、各包边做边验和最终交接均有真实原件；
  目标与根因能回原话，两路方向审查发现都有处置；
  最终覆盖能从真实卡片、聊天和验收原件识别三类具体反例；
  无异源结论只声明样本覆盖，交接逐项列失败、限制、负责人和恢复条件。
失败：把覆盖缺口算新能力命中、把重建意图当历史原件、
  把无外部意见写成普遍质量证明，或用汇总隐藏未闭环项；
  范围、调研、用户问答、边做边验或交接只有宣称而没有原件；
  只落日志未发聊天、含未解释黑话／内部编号／层号、
  或用指标类限制代替可读验收的具体反例被漏判。
证据：历史记录与分级证据件、回放负控原件、逐 AC 判定和最终交接。
  另含每包方案卡、真实聊天、三类反例读回与最终覆盖记录。

> 产品判据只在本附录维护：验证、通过、失败与证据四项以本附录为唯一权威。
> Phase 卡只写精确命令、读数、夹具与证据落点，并引用同号验收；
> 卡上同号 AC 的阈值是这里的读数展开，不是第二份通过条件，冲突时以本附录为准。

## Appendix B — 需求与编号对照

正文中文编号与机器编号在这里一一对应。

| 正文编号 | 机器编号 | 说明 |
| --- | --- | --- |
| 需求 1 | FR-INTENT-001 | 原则参与意图翻译 |
| 需求 2 | FR-INTENT-002 | 拆包前生产并确认意图 |
| 需求 3 | FR-RECORD-001 | 包条目保存完整决定 |
| 需求 4 | FR-DISPATCH-001 | 原件指针派发 |
| 需求 5 | FR-REVIEW-001 | 审查合同解除字段压力 |
| 需求 6 | FR-REVIEW-002 | 六面原话与意图送达 |
| 需求 7 | FR-REVIEW-003 | 回原始来源核事实 |
| 需求 8 | FR-REVIEW-004 | 同源主审与异源兜底 |
| 需求 9 | FR-ROLE-001 | 单元执行角色分工 |
| 需求 10 | FR-SUMMARY-001 | 七节总结卡与发送 |
| 需求 11 | FR-REFLECT-001 | 复盘回指既有原则 |
| 需求 12 | FR-PARALLEL-001 | 依赖派发与写集落盘 |
| 需求 13 | FR-STAGE-001 | 阶段目标与冻结漂移 |
| 需求 14 | FR-ACCEPT-001 | 旧账与最终效果核对 |
| 需求 15 | FR-GATE-001 | 门禁查到就退非零，判据只读真实读数 |
| 需求 16 | FR-ENFORCE-001 | 产物成为下一个动作的必需输入 |
| 需求 17 | FR-COST-001 | 成本读数与复盘成为必需输入 |
| 需求 18 | FR-CLOSE-001 | 合同补字段与历史结账 |
| 场景 1 | SCN-INTENT-001 | 原则命中与不可读 |
| 场景 2 | SCN-INTENT-002 | 调研前意图产线 |
| 场景 3 | SCN-RECORD-001 | 包条目独立冷读 |
| 场景 4 | SCN-DISPATCH-001 | 正常与坏上下文包 |
| 场景 5 | SCN-REVIEW-001 | 合同与真实审查 |
| 场景 6 | SCN-REVIEW-002 | 六面送到与缺失 |
| 场景 7 | SCN-REVIEW-003 | 沿六列表核事实 |
| 场景 8 | SCN-REVIEW-004 | 常规、阻塞与外部失败 |
| 场景 9 | SCN-ROLE-001 | 步骤投影与沟通归属 |
| 场景 10 | SCN-SUMMARY-001 | 四类七节卡交付 |
| 场景 11 | SCN-REFLECT-001 | 同类问题复发 |
| 场景 12 | SCN-PARALLEL-001 | 依赖、并行与串行写 |
| 场景 13 | SCN-STAGE-001 | 三阶段目标与例外 |
| 场景 14 | SCN-ACCEPT-001 | 历史回放与最终交接 |
| 场景 15 | SCN-GATE-001 | 全留痕与全不可用输入 |
| 场景 16 | SCN-ENFORCE-001 | 缺件消费端拒绝 |
| 场景 17 | SCN-COST-001 | 缺复盘被拒与旧账本迁移 |
| 场景 18 | SCN-CLOSE-001 | 结账表二十五行 |
| 验收 1 | AC-INTENT-001 | 原则真实消费 |
| 验收 2 | AC-INTENT-002 | 意图生产与接线 |
| 验收 3 | AC-RECORD-001 | 包条目自足 |
| 验收 4 | AC-DISPATCH-001 | 指针派发行为 |
| 验收 5 | AC-REVIEW-001 | 审查合同与真实发现 |
| 验收 6 | AC-REVIEW-002 | 六面材料与缺料 |
| 验收 7 | AC-REVIEW-003 | 原始来源边界 |
| 验收 8 | AC-REVIEW-004 | 审查口径与独立测试 |
| 验收 9 | AC-ROLE-001 | 单元角色与发送 |
| 验收 10 | AC-SUMMARY-001 | 七节卡真实送达 |
| 验收 11 | AC-REFLECT-001 | 原则复发判重 |
| 验收 12 | AC-PARALLEL-001 | 真实调度与写序 |
| 验收 13 | AC-STAGE-001 | 阶段目标与漂移 |
| 验收 14 | AC-ACCEPT-001 | 旧账与最终交接 |
| 验收 15 | AC-GATE-001 | 门禁退出语义 |
| 验收 16 | AC-ENFORCE-001 | 生产侧强制 |
| 验收 17 | AC-COST-001 | 成本与复盘证据 |
| 验收 18 | AC-CLOSE-001 | 合同补字段与结账 |
| 事实 1 | PFACT-001 | 原则来源已确认 |
| 事实 2 | PFACT-002 | 意图生产路径已确认 |
| 事实 3 | PFACT-003 | 包记录位置已确认 |
| 事实 4 | PFACT-004 | 标题指针合同已确认 |
| 事实 5 | PFACT-005 | 字段压力来源已确认 |
| 事实 6 | PFACT-006 | 六面材料边界已确认 |
| 事实 7 | PFACT-007 | 原始来源边界已确认 |
| 事实 8 | PFACT-008 | 宪法改判仍未知 |
| 事实 9 | PFACT-009 | 派发硬保证仍未知 |
| 事实 10 | PFACT-010 | 七节卡标准已确认 |
| 事实 11 | PFACT-011 | 复盘回指要求已确认 |
| 事实 12 | PFACT-012 | 依赖与写集分工已确认 |
| 事实 13 | PFACT-013 | 阶段目标与漂移已确认 |
| 事实 14 | PFACT-014 | 历史覆盖缺口仍未知 |
| 事实 15 | PFACT-015 | 门禁退 0 的实际读数已确认 |
| 事实 16 | PFACT-016 | 生产侧无产出的审计读数已确认 |
| 事实 17 | PFACT-017 | 成本与复盘记录缺口的读数已确认 |
| 事实 18 | PFACT-018 | 终末合同缺字段的读数已确认 |
| 风险 1 | RISK-01 | 意图自写自认 |
| 风险 2 | RISK-02 | 共享文件覆盖 |
| 风险 3 | RISK-03 | 冻结测试失敏 |
| 风险 4 | RISK-04 | 同源仍报形式意见 |
| 风险 5 | RISK-05 | 可选材料长期缺失 |
| 风险 6 | RISK-06 | 人读义务被跳过 |
| 风险 7 | RISK-07 | 派发前提不一致 |
| 风险 8 | RISK-08 | 历史样本不完整 |
| 未决 1 | OPEN-01 | 宪法独立审查 |
| 未决 2 | OPEN-02 | ADR 引用未登记 |
| 未决 3 | OPEN-03 | 派发硬保证边界 |
| 未决 4 | OPEN-04 | 轻档回执覆盖限制 |

### PFACT 记录在哪里？

PFACT 是承载事实状态与来源的记录。
以下事实描述已确认需求与限制，不表示实现已经存在。

- **PFACT-001**：status=verified。
  事实：用户要求翻译前查 `AGENTS.md` 与产品原则，且原则来自真实复盘。
  正式证据：`p1/card.md`、`utterances.md#U-014`、`#U-038`。
  影响：FR-INTENT-001、AC-INTENT-001、SCN-INTENT-001。
- **PFACT-002**：status=verified。
  事实：意图由拆包第零条生产，包含完整四问与默认约束并落需求行。
  正式证据：`p6/card.md`、R-066、`utterances.md#U-015`。
  影响：FR-INTENT-002、AC-INTENT-002、SCN-INTENT-002。
- **PFACT-003**：status=verified。
  事实：拆包与收敛结果在同一包条目承接，不另建包清单。
  正式证据：`p8/card.md`、R-038、R-039、R-051。
  影响：FR-RECORD-001、AC-RECORD-001、SCN-RECORD-001。
- **PFACT-004**：status=verified。
  事实：标题指针与一句意图取代正文、行号和哈希，坏指针在派发前失败。
  正式证据：`p10/card.md`、`utterances.md#U-025` 至 `#U-029`。
  影响：FR-DISPATCH-001、AC-DISPATCH-001、SCN-DISPATCH-001。
- **PFACT-005**：status=verified。
  事实：现有合同已有不审格式的口径，但可选缺项硬话会压过它。
  正式证据：`p3/card.md` 的现状、方案和真实审查要求。
  影响：FR-REVIEW-001、AC-REVIEW-001、SCN-REVIEW-001。
- **PFACT-006**：status=verified。
  事实：六面需要可选意图位，代码两面另需原话，缺料分面记录。
  正式证据：`p5/card.md` 的逐面建包与护栏说明。
  影响：FR-REVIEW-002、AC-REVIEW-002、SCN-REVIEW-002。
- **PFACT-007**：status=verified。
  事实：单元审查需要可解析六列表路径，卡末调研设计不算原始来源。
  正式证据：`p11/card.md` 的原件定义和派工单方案。
  影响：FR-REVIEW-003、AC-REVIEW-003、SCN-REVIEW-003。
- **PFACT-008**：status=unknown。
  事实缺口：同源主审与现行宪法 F4／Q3 的最终文字仍待独立审查。
  owner：用户与独立审查者；影响：FR-REVIEW-004、AC-REVIEW-004。
  绑定：OPEN-01、RISK-04；场景：SCN-REVIEW-004。
- **PFACT-009**：status=unknown。
  事实缺口：步骤首句不能证明主会话必然派发，不可伪造身份尚不存在。
  owner：用户；影响：FR-ROLE-001、AC-ROLE-001。
  绑定：OPEN-03、RISK-06；场景：SCN-ROLE-001。
- **PFACT-010**：status=verified。
  事实：总结卡以七节为准，标准在内核一处，主会话原样发送。
  正式证据：`p13/card.md`、R-062、R-063、`utterances.md#U-038`。
  影响：FR-SUMMARY-001、AC-SUMMARY-001、SCN-SUMMARY-001。
- **PFACT-011**：status=verified。
  事实：每次包收敛复盘必须回答是否重犯，并在复发时指回原则标题。
  正式证据：`p14/card.md`、R-064、R-065。
  影响：FR-REFLECT-001、AC-REFLECT-001、SCN-REFLECT-001。
- **PFACT-012**：status=verified。
  事实：派发依赖看读产出，写集在收敛后记录并只安排落盘。
  正式证据：`p12/card.md`、R-059、`utterances.md#U-032`。
  影响：FR-PARALLEL-001、AC-PARALLEL-001、SCN-PARALLEL-001。
- **PFACT-013**：status=verified。
  事实：三份设计材料写阶段目标，build-code 例外，冻结断言只记漂移。
  正式证据：`p2/card.md`、R-028、R-067 与本次直接写作约束。
  影响：FR-STAGE-001、AC-STAGE-001、SCN-STAGE-001。
- **PFACT-014**：status=unknown。
  事实缺口：旧工作树已删除，部分被审代码、规格和行为断言不可取得。
  owner：原任务 owner；影响：FR-ACCEPT-001、AC-ACCEPT-001。
  绑定：RISK-08；场景：SCN-ACCEPT-001；恢复：提供原始件或保留限制。
- **PFACT-015**：status=verified。
  事实：任务一的步骤门跑过 145 次，十二步全 unavailable 仍退 0，判据落在字符串与计数上。
  正式证据：`decision-log.md` 包十五第 1、2 行（R-068）、`p7/card.md` 验收 1 至 4 的改前读数。
  影响：FR-GATE-001、AC-GATE-001、SCN-GATE-001。
- **PFACT-016**：status=verified。
  事实：十八处机制只写了文档、加了检查器与冻结测试，生产侧一次没产出；
  五类产物（清单、问答四列、失效实例、外置写入清单、机器派发计数）当时没有 consumer。
  正式证据：`decision-log.md` 包十五第 4、5、6、7、8、12 行（R-068）、`p8/card.md` 的十五处机制表。
  影响：FR-ENFORCE-001、AC-ENFORCE-001、SCN-ENFORCE-001。
- **PFACT-017**：status=verified。
  事实：任务三与任务五的成本计量都是 0 次、`main-agent-cost.md` 不存在；
  任务四阶段复盘全败、单元复盘 13 个 Phase 只 3 条，任务五应 9 实 1；
  任务四 27 份步骤证据全是收口补录读者。
  正式证据：`decision-log.md` 包十五第 9、10、11 行（R-068）、`p9/card.md` 的六个子面表。
  影响：FR-COST-001、AC-COST-001、SCN-COST-001。
- **PFACT-018**：status=verified。
  事实：`terminal_assessment.v1` 缺风险编号、用户答复、授权范围三字段，严重风险没有合法出口；
  旧任务的首卡与三链验收这类产物本任务回溯不了。
  正式证据：`decision-log.md` 包十五第 13、14、15 行（R-068）、`p10/card.md` 的二十五行表。
  影响：FR-CLOSE-001、AC-CLOSE-001、SCN-CLOSE-001。

### FR 记录在哪里？

FR 是功能需求的机器编号，每条都关联事实、场景和验收。

- **FR-INTENT-001**：关联 PFACT-001、SCN-INTENT-001、AC-INTENT-001。
- **FR-INTENT-002**：关联 PFACT-002、SCN-INTENT-002、AC-INTENT-002。
- **FR-RECORD-001**：关联 PFACT-003、SCN-RECORD-001、AC-RECORD-001。
- **FR-DISPATCH-001**：关联 PFACT-004、SCN-DISPATCH-001、AC-DISPATCH-001。
- **FR-REVIEW-001**：关联 PFACT-005、SCN-REVIEW-001、AC-REVIEW-001。
- **FR-REVIEW-002**：关联 PFACT-006、SCN-REVIEW-002、AC-REVIEW-002。
- **FR-REVIEW-003**：关联 PFACT-007、SCN-REVIEW-003、AC-REVIEW-003。
- **FR-REVIEW-004**：关联 PFACT-008、SCN-REVIEW-004、AC-REVIEW-004。
- **FR-ROLE-001**：关联 PFACT-009、SCN-ROLE-001、AC-ROLE-001。
- **FR-SUMMARY-001**：关联 PFACT-010、SCN-SUMMARY-001、AC-SUMMARY-001。
- **FR-REFLECT-001**：关联 PFACT-011、SCN-REFLECT-001、AC-REFLECT-001。
- **FR-GATE-001**：关联 PFACT-015、SCN-GATE-001、AC-GATE-001。
- **FR-ENFORCE-001**：关联 PFACT-016、SCN-ENFORCE-001、AC-ENFORCE-001。
- **FR-COST-001**：关联 PFACT-017、SCN-COST-001、AC-COST-001。
- **FR-CLOSE-001**：关联 PFACT-018、SCN-CLOSE-001、AC-CLOSE-001。
- **FR-PARALLEL-001**：关联 PFACT-012、SCN-PARALLEL-001、AC-PARALLEL-001。
- **FR-STAGE-001**：关联 PFACT-013、SCN-STAGE-001、AC-STAGE-001。
- **FR-ACCEPT-001**：关联 PFACT-014、SCN-ACCEPT-001、AC-ACCEPT-001。

### 来源覆盖怎样读回？

有效来源是 R-001 至 R-067 中除 R-013、R-061 外的当前需求。
R-013 已由一次同源对抗加异源兜底替代，R-061 已由七节卡替代。
实现追踪表覆盖全部有效来源；R-024 本轮实际改判，不延期；改判须经独立审查，未完成前相关验收不得判通过。
本读回只证明来源有承接，不证明方案已经实施或验收通过。

### 知识复用有什么限制？

本步只采用调用者指定的当前原件与仓内方法全文，未执行外部新调研。
指定原件均可读，因此没有以工具不可用替代全文，也没有伪造检索结果。
历史外部材料的版本、登录与访问限制仍由 `decision-log.md` 原节承接。
当前规格的产品选择来自用户确认，不由外部经验或检索分数代替。
