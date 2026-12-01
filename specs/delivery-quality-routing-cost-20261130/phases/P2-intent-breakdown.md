# Phase P2 — 先确认具体意图，再交对应类型的可接手切片

这张卡供拆包方法实施者、独立测试者与下一阶段作者使用。
读完可以找到第一次读取、第一次修改，以及漏动作时怎样定位和恢复。
全局目标与验收只引用[当前规格](../spec.md#实现设计全局权威)。
本卡写未来实施增量；设计侧保存草稿不表示产品已经改好或验收通过。

## 哪些节必须写，哪些可以省？

本卡保留局部交付所需各节，最终联合验收由规格所指最后阶段负责。

| 节 | 状态 | 内容或理由 |
| --- | --- | --- |
| 交付、依据、来源与设计删除测试 | written | 真实翻译、确认与分型消费；每项增量有来源 |
| 开始前、逐文件责任、任务卡 | written | 当前代码入口、供件与前后写主 |
| 验收、验证、派发、机器字段 | written | 人读协议、公开入口、负例与恢复 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡首判局部结果，最终阶段只汇合原件 |
| 页面设计六项 | not-applicable | 交付是方法与命令结果，没有页面、组件、样式或浏览器动作 |

精确路径、命令、机器标签和引用原句保原字面，是写作例外。
“切片”是一份有结果、消费者和验法的工作，不是一个文件或一道步骤。
“读取回执”是本次真实命令保存的读到字节，不是步骤表里的技能声明。
“判定器”是判断成功或失败的依据，机器区沿现名称写为 oracle。

## 这一 Phase 交出什么？

拆包者先解释真实困难并消费已有确认，再按所选类型交出能接手的切片。
当前第零条只有四问，指向不存在的标题，且把意图放错日志段号。
整段输出也未暴露技能声明与本次读取的独立缺口。
为什么这条能解决：把含义判法、真实答复和下一动作连在原入口里，
独立读者既能指出翻译漏掉什么，也能指出声明还在但实际没有读取。
对应原问题与功能需求见文末追踪；产品判据只引用规格验收二。

本阶段只有一个完整交付，前后测试、正文与检查器留在同一任务。
按文件拆会让每张卡缺少“真实输入到下一消费者”的完整结果。
前序交人工选路及当前根入口；本卡接其当前字节，不假定它改过检查器。
共用内核、普通实施文件链与规划任务文件链由相应后续阶段负责。
本卡在现有输入上判切片与消费，不等待那些未来产物，也不冒其已交付。

### 为什么选这条，另两条何时才合适？

选择原技能补判法、原步骤给真实供件、原检查器窄扩整段错误输出。
只改正文适合没有机器消费的场合；这里会留下跳过仍无法定位的旧错。
只锁字符串适合判法早已清楚的兼容测试；这里无法辨别换词与丢假设。
另建确认器或三套拆包技能会复制标准与状态，现能力已能承接，因此舍弃。
最小路径是改造现能力，不新增公共命令、schema、字段或许可状态。

### 开工就绪表

全局身份、计划授权与工作区检查沿规格“开工前怎样核全局就绪”。
下表只增加本卡需要的保护与交回事实。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| shasum -a 256 workflows/make-decision/flows/small/SKILL.md | 0 | 当次capture的非空摘要及真实路径；只识别受保护对象，不判行为 | 机器 | 未指派；lead在build-code派本卡前指定唯一开发者 |
| shasum -a 256 workflows/make-decision/flows/small/steps.json | 0 | 当次capture的非空摘要及真实路径；字节比较另由下行读回 | 机器 | 同一开发者 |
| 独立读回原capture保存的small两文件基线、当前字节及同输入完整内部结果 | 逐项指出有无本卡引入差异；仅命令exit0或空diff不能判行为通过 | 前述实际capture和本卡实施期同输入对照原件；当前人判未核实 | 人 | 独立测试者；差异回原开发者 |
| 以capture保存git diff -- skills/task-breakdown/references/问题陈述模板.md，再对原已有dirty逐项读回 | 识别原作者字节、本卡未覆盖的依据；空输出不单作就绪pass | 原dirty及本次capture；当前人判未核实，不混入机器allowlist | 人 | 同一开发者；冲突由lead协调 |
| 按下节公开首卡命令回读，并核前序当前交回字节 | 能读到声明技能、实际首读和首改；前序质量缺口独列 | 独立首卡回读及前序原件 | 人 | 未参与写卡的独立读者；实施身份由lead派发时指定 |

## 这一 Phase 怎么验收？

本阶段独立测试者按[规格验收二](../spec.md#验收-2先翻译确认再分型拆包)首判。
判定方式是“只能人读”；命令只帮助核声明、读取与失败定位。
规格约二十五活动分钟是人读估算，另预留十分钟准备与十分钟定向复验。
合计约四十五活动分钟，不含用户、提供者或环境纯等待，不作停止门。
资源是仓内真实需求、已存原答、本地Node与独立执行上下文，可直接安排。
无新账号、网络服务或生产发布；整体任务成本只在阶段末由原owner记录。

### 当前已确认意图从哪里实际回读？

当前日志开头已把意图明细留在第六段原件，不在包内另造意图表。
实施前沿当前日志的“6. 证据索引”中 E-004“意图翻译”行，
回读任务根的`quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md#意图表`。
该节有 N-003、N-004、N-009 与消费试验 R-006 的逐条意图和状态；
按现日志原需索引，N-003/N-009/N-010/N-011 属包1，N-004 属包2；
R-006 属包9，只取作受控同输入消费例，不把它增列成本卡原需。
N-010、N-011 则读同一原件的“N-010 核心技能重写”“N-011 意图翻译标准”完整节。
确认沿同件“用户确认记录”，并回读恢复005的`events[].seq=2020`真实用户原话：
只补 N-010/N-011 两行、其余十九条沿前序确认，不据此扩大为全部二十六条已认。
原件头部旧“待用户逐条认”不能覆盖逐行状态和后续真实确认，历史字面仍保留。
原日志顶层“4. 每包设计”确实存在，但其包1正文没有需求意图表；
不得把它内部的“4. 调研”、原需摘要或附录引用充当已确认意图正本。
这条现成导航链就是本卡输入，不等日志作者迁移，不改日志、模板或历史原件。
开发者交原件路径及真实答复给独立测试者；后者要能指出所验条目的意图与原确认，
缺原件或该条真确认时只停受影响消费，交原提供者/lead恢复，不重问已有原答。

### 怎样确认读者理解并用上三种切片？

R-006仍是三型共用的原定真实试料，不能把目标列当成被确认的实际译文。
现004的events[7]/seq911有要求重译的用户原话，events[8]/seq920有“这条对了”的邻答，
但两侧之间的assistant完整译文未在已保管源中取得；中间具体seq未知，不猜填。
[原源限制事实](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/merged-review-preparation/2026-12-01-002-r006-held-source-limitation.md)仅证此缺口，050/063只重复两侧user，未扫描私会话。
该语义试料面为needs_human，owner=原source恢复者plan-input-audit，归lead接续，
不问用户重答、不扫私会话、不以2020批量状态、merged目标列或作者补译冒原确认译文。
恢复条件是原owner交可回读的原始完整译文及其对应真实邻答；未交前只保该面未覆盖。
提供者仍是本卡开发者；交付前须给同一最小原需、被确认的实际译文、邻答、现实约束与允许副作用。
三型与新旧作者复用同一份输入，不各自补语境；其它安全设计和技术接缝工作继续。
同一真实需求分别明确给普通、复杂、规划身份，身份是受控测试条件，
不能伪称原用户曾对同一需求分别选择三次路线。
读者消费第零至九条，输出每条需求的真实问题、原因、约束、原则与推翻条件，
再交拆包阶段四样人话卡、覆盖去向和下一消费者的首动作。
普通按可独立实施验收的阶段结果，复杂按当前问题包，规划按任务结果切。
包、阶段、任务卡是标准的三个层次；普通、复杂、规划是选用层次的任务类型。
三种结果可以数目相同，按用途、供件与下游动作判差异，不按数目判分型。

同输入改前与改后执行各用一个空继承上下文，完整读一版技能及其必需附件。
两作者不看对方产物、不拿现成包设计作答案；后续独立测试者统一判完整产物。
每版真实输出要能逐条指出第0至9条实际产生了什么、下一条如何使用，
以及做完状态和漏做/做错信号；只交最终切片或十条标题不能证明没跳步。
对照故意保最终切片却漏中间存在性、反证或覆盖动作之一，独立读者须指出漏项与受损下一动作。
恢复同一中间动作再消费，保逐面判词；新旧对比须据真实过程确认新版不再跳步、不再靠猜，
不因新版文字更长或最终切片恰好一样就判通过。
预期业务原件为 planned: quality/evidence/build-code/P2/intent-breakdown-consumption.md。
原件记录作者身份、实际来源、完整输出逻辑路径和读者判词，不只交步骤摘要。
这只是本卡真实消费试验，不生成普通或规划正式新业务文件链。
同一产物中给用户看的该条意图按恢复004 seq799/863/887 展示四行：
“需求、来源、原句、意图翻译”，末行为一句大白话，说明具体问题、原因和怎么做。
来源与原句须足以回查有影响的语境与约束，不用固定条数、字数或引用长度冒充充分。
读者拿原文能认出“谁、什么场景、为什么、怎么做”，无需先懂本仓内部编号和术语。
四行只管此处的用户意图展示，不把推理过程再展开成额外行，
也不套到拆包四样卡、技术报告或所有后续产物；已有真确认不因重放而重新提问。

故意把翻译改成“优化流程、提升质量”，读者应指出缺场景与具体困难。
只将原句换词，读者应指出没有解释为什么产生需求。
删掉“谁在什么环境等什么结果”，读者应指出丢失的假设及受损下一动作。
移去原确认或换成仅选类型的答复，仍可只读找源，但不能把该条记已认或开始依赖调研。
已答原需只消费原答；新增未答轴交lead，不重问恢复件已回答的内容。
另各次只改一项：删来源、删关键原句、用未解释的内部黑话替换白话，
或把用户展示混成大段/加入推理栏而不保上述四行，独立读者必须判该次展示失败。
保留足够原句但只复述、丢具体约束仍按原语义坏例失败，不能靠四行外形过关。
恢复同一来源、原句与白话四行后重放，只恢复该面判词，不把其它未证面判通过。
根本没做：没有完整拆包与下一消费者使用原件，按原条款判未完成。
缺源只停受影响语义判断，保原输入、原答与失败，交原提供者恢复后定向复验。

### 包级判据与前置编排怎样只留一个出处？

同一次完整新旧消费还读本卡写集中的 task-breakdown 全文/必需附件、
make-decision 根方法及根/normal/planning 三份步骤表，不只搜关键词或数引用。
成功条件：根方法与三表只保各路线身份、调用、原件去向和原确认点，
包级拆并判据及翻译→真确认→调研→分型大纲/覆盖→方向审供件与结果消费的前置编排
只在 task-breakdown 的包级与前置子锚定义；专业研究和真正方向审合同仍在原家。
make-decision执行者须实际读取原方向审的终态、原意见与处置，再沿原合同判何时继续；
准备好材料、空finding或启动成功都不是审查结果，不得据此派发依赖该结果的后写者。
缺结果只保依赖面待交回，真实失败/覆盖不足如实处置，方向或验收分歧仍回原owner/lead，
不新增审轮、确认点或许可字段，也不拿本卡设计审充业务方向审。
原结果允许继续后，普通交spec-maker、复杂交decision-maker、规划交task-maker，
交同一真实方向结果、原需意图和当前切片；角色首动作按现专业方法试消费，不代正式新文件链。
原路线缺必要结果接线时交该路线原写主恢复，不造审过；独立验法须保无结果不派、
结果就绪交对角色的实际调用/接收原件，不能只验切片本身。
独立测试者沿三型实际完整输出指出每个前置动作所消费的共享定义与交回原件，
能从同一处解释成功/未确认/缺源后的下一动作，不靠入口里另一段旧正文补跑。

必失败对照一：在可改的根方法或任一步骤表保留一份旧包级判据或完整前置编排，
即使再加共享指针、当次切片恰好相同，也须指出两处可分别改动的语义定义而判失败。
必失败对照二：只删当前路线的共享调用指针，保其它输入与旧正文不变；
若仍凭入口旧正文走完，或不能回到共享定义，均不得把“唯一出处”判通过。
恢复唯一共享调用、移去该重复定义后，用同一输入再消费并保恢复判词。
另保方向结果消费对照：结果未回就派发，或结果回后派错类型的接收角色，均判该前置消费失败；
恢复原结果与对应接收角色只恢复此面，不冒其它语义/实现已通过。
前后全文、对照只改哪处、三型实际输出和独立判词进入同一未来业务原件，
不改冻结技术评分，不把字符串命中、文件存在或只说“由谁看”当这个面的证明。
本卡只首判上述声明写集；decision-maker/build-plan/build-prd 正文的后续去重归 P3，
不把它们尚未实施的全仓单家结论提前算成本卡成功。
normal/planning各自SKILL不在本卡13路径中：前写主P1交当前路线身份，
现两文档第2步只有各自大纲产物与续步条件，不能据此冒全文件已去重。
其后普通文件链P10、规划文件链P9沿各自原写集接这两文档，实读后仅保身份/调用/去向/确认点；
若仍有完整专业前置/包级副本，由该原写主移回共享子锚，本卡不越界改，也不新增依赖等待它们写完。

### 怎样分别抓住没声明与没有实际读取？

未来目标测试在受控材料根从真实公开CLI取整段与单步结果，分别保两种坏例。
先冻结同一输入、命令、断言与读取供件；真实当前读取由原capture生成。
声明坏例只删除翻译步的skill，回执仍保留，必须点名步骤与缺声明。
读取坏例保skill、文件与锚全部不变，只不传或移去本次读取回执，
必须点名同一步的实际读取缺失，不能称本步完成。
恢复同一声明及本次真回执后，相关技能绑定错误消失；整段其它旧缺项仍照报。
整段总exit仍非零时，不能以“恢复后整段必为零”作不可能的判据。
受控齐备夹具上的目标测试则以相同断言的RED nonzero/GREEN 0判断。
假回执、错任务/步骤/锚与更晚读取前的旧件沿既有校验拒绝，不另造身份机制。
保留工具“无更晚件时单份旧回执与当前物理不可区分”的真实能力上限。

未来目标case逐行覆盖下列来源，每行分别保有效读取正控、缺声明、保声明缺实际回执。
实际路线来自受控决策原选择，不能只换内部stage名或绕过真实flow选择。

| 实际来源 | 翻译步 | 同一判据的额外正控 |
| --- | --- | --- |
| make-decision根表/复杂 | 第2步outline-hypothesis-talk | 同段另有非翻译步，一份翻译回执不因其它步身份而被判错 |
| normal步骤表/普通 | 第2步outline-hypothesis | 同上；报告source为normal真实路径 |
| planning步骤表/规划 | 第2步direction-outline | 同上；报告source为planning真实路径 |

另保指定非翻译步与取卡正控，新增义务不能让它们必须先交翻译回执。
small按其原输入/完整内部结果作同尺对照，不进入这张新增义务矩阵。
build-plan/build-prd 的第1步真实声明并消费 task-breakdown，仍须按各自原方法读源，
其卡与指定单步的现有声明/读取拒绝也保留；不因为本卡改共享方法就给两阶段新增整段回执门。
独立测试者在相同任务材料、方法/步骤定义及读取条件下，只替换检查器做兼容对照：
分别保存两阶段整段、指定第1步与取卡的改前/改后真实输出，核原声明/读取判法没有被放大或删掉。
缺声明/缺回执时，整段维持原报告语义，指定单步仍沿原条件拒绝、取卡沿原规则；
恢复相应条件后只恢复原目标判词，不要求有其它旧错的整段总exit为零。
若把这两阶段纳入本次新增整段门、或删其原方法声明/指定步校验，兼容对照均须判失败。
这些只是已有调用者的兼容保护，不扩成所有阶段开工的全局readSkill门。
上述只换checker的对照不覆盖方法正文变化，另须真实读取改前/改后的共享方法和必需附件：
small用同一原输入消费，核完整内部步骤与输出没有本卡引入差异；不能只比small两文件字节。
build-plan/build-prd各用其真实既有输入，核仍按原任务用途读源、消费原确认并交原阶段产物，
不因缺本任务E004专名或新三型供件而平白多停一步，也不能删其原本真实确认要求。
两阶段保护的是原入口/声明/取卡/指定步/整段报告规则，不能承诺专业正文改后语义产物逐字不变；
新版方法的理解改善须据实际消费判，不能拿未改方法的checker对照冒此面。
目录、日志标题、技能字节读取或结构通过均不证明用户确认与翻译语义正确。

### 验收 1：独立读者完整消费三型切片

以下六件只把上文完整消费协议交给现reader，不新增产品判据。

- **怎么验**：按上文“怎样确认读者理解并用上三种切片？”完整协议，使用现`skills/task-breakdown/SKILL.md`及必需附件，让隔离新旧作者各完成三型实际拆包，再由独立测试者读完整产物与下一首动作，并完成上文唯一出处及用户四行展示的成功/坏例/恢复对照；反例含换词、抽象、丢假设、错确认、保重复定义、删共享调用、缺来源/原句及内部黑话。
- **测试数据从哪来**：原定R-006两侧用户消息在004 events[7]/[8]（seq911/920），中间被确认的实际译文未取得，按上文needs_human交plan-input-audit；005 seq2020不补该译文。原owner恢复后，三型及新旧作者共用同一最小原需/实际译文/真实邻答，身份是受控条件，不伪造三次用户选择。
- **怎样算通过**：只依`specs/delivery-quality-routing-cost-20261130/spec.md#验收-2先翻译确认再分型拆包`，独立读者能沿现成原件与真确认复述具体困难、原因、假设、原则与推翻条件，并从各用途切片接下一动作；在本卡写集内证明共享定义单家及三型实际消费，用户意图四行有足够来源/原句和一句白话；上文重复定义、断共享调用、坏展示、坏翻译、无确认或未交完整产物各按对应失败判，不以命令/字段在场替语义。
- **证据是哪一份**：未来planned: `quality/evidence/build-code/P2/intent-breakdown-consumption.md`，写独立身份、实际输入、两版完整产物引用、用户四行展示、共享定义及两种受控坏例/恢复、下一消费者原答和逐面判词；当前未执行，不由设计QA补成业务事实。
- **谁判**：未参与本卡实现的独立测试者；lead在本卡build-code派发前指定，实施者不判自己的效果。
- 原通过条件还须由同一完整过程说明第0至9条的实际结果/下步消费，新旧对比确认新版不跳步、不靠猜；
  保最终切片却漏中间动作、未读方向结果先派或派错角色，分别按上述原需求失败，恢复只判对应面。
  这不是新AC、字段或评分：R-006试料未恢复时该语义面仍未覆盖，不能靠技术GREEN补成通过。
- **什么条件停手**：缺真来源、确认或完整产物只停相应判断，交原提供者/lead恢复；有效发现回原开发者修，独立测试者定向复验，不把未答写成默认同意。

### 验收 2：声明与实际读取分开拒绝

本项沿上文make-decision三来源矩阵及两阶段原行为兼容对照与同一目标判定器，只说明技术子条件的执行读法。
“无效读取不能报完成”是原产品判词，不等于宣称22f冻结局部脚本已断言全部状态。
该脚本两负例只验binding/errors、声明Card为空，未对两负例断言翻译步state；
其中有效回执基线的state非completed不能代替缺声明/缺回执的完成态验法。
原独立测试者须从同一坏例的完整真实返回核翻译步状态及其producer依据，
完成态对照先以其它必需供件齐备、原producer真实完成及当前有效读取作正控，实跑须返回该步completed；
同一输入仅删声明或当前回执，须分别具名且该步非completed，恢复同一条件只恢复该面。
正控本来未完成或producer依据不可得，就保此完成态面未覆盖，
不能拿producer缺件本来造成的未完成冒实际读取拒绝的证明，
即使冻结脚本绿，只要当前无效读取仍投影completed，就按原验收判此面失败并保原输出。
恢复只恢复对应判词，缺其它producer证据不冒完成；不改22f本体、断言或Gate，
也不删原“不能报完成”要求，更不能把技术局部绿当完整AC通过。

- **怎么验**：从现`node tools/cli/check-stage-steps.mjs`公开入口按上文make-decision三来源矩阵取整段/单步/取卡，并单独做build-plan/build-prd原行为兼容对照；分别只删skill及保skill文件锚不变只删本次真回执，再恢复，保其它非翻译步不被同一翻译回执误约束的正控。normal第二步的独立预写局部供件已在下文给真实路径/冻结SHA与双轴原件；其它目标case仍由独立测试提供者在行为修改前补齐并冻结，不授实施者写评分。
- **测试数据从哪来**：独立测试提供者交只读冻结评分及当前受控normal供件，开发者另交被验真实源码与读取capture；路线来自受控明确选择，small同输入单列原行为对照；错任务/步骤/锚与旧回执沿原校验拒绝。
- **怎样算通过**：仍依`specs/delivery-quality-routing-cost-20261130/spec.md#验收-2先翻译确认再分型拆包`，缺声明与保声明缺读取分别具名且不能报完成，恢复消掉对应绑定错误，完整齐备目标夹具的同断言RED nonzero/GREEN 0；真实整段其它旧缺项照报，不能要求其总exit必0或把非目标失败称RED。
- **证据是哪一份**：未来planned: `quality/evidence/build-code/P2/intent-breakdown-consumption.md`关联原capture红/绿/负控与恢复唯一ref；当前135只为设计首卡开动exit1、087只为方法读取；独立578另有normal两个目标RED，完整GREEN/语义仍未完成，沿下文原件不混作产品效果。
- **谁判**：未参与本卡实现的独立测试者，检查目标断言的独立来源与真实输出；语义整体仍须上一项完整消费，技术exit不替它。
- **什么条件停手**：作用域误伤small或一个回执被要求同时匹配所有步，原开发者撤受影响hunk并保旧失败及前写者字节；原独立测试者按同输入复验，环境/导入/收集失败另归因，不改oracle求绿。

## 为什么现在做，依据是什么？

本卡修已经发生的换词、漏假设和整段缺动作不显露，不另开方向讨论。

| 当前原件 | 实际事实与推翻条件 |
| --- | --- |
| [原用户纠偏与新增要求](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json) | 分型与前置集中、翻译非复述、四行展示、具体假设；若原句不支持增量就删该设计 |
| [真实确认](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json) | 指定原需已由前序确认；不能扩成未来新增需求都已答 |
| [恢复上限与治理](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-006-recovery-result-and-governance.md)、[N009邻接接受新补证](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/final-source-reader/2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md#n-009的邻接提案与真实答复找到了什么) | assistant945题面末段要求严格第0—9条，紧邻真实user952以“这五条对的”指代接受；模型实际六需求段/题面自称五条的差异保留，不冒用户逐字十条；十步正文取基线task-breakdown28—93 |
| [原包调研](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p1/research.md)、[原包设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p1/design.md)、[原包交接](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p1/handoff.md) | 复用旧实验；旧“未认”结论已被恢复真答修正，旧测试不冒当前效果 |
| [父PRD任务七](../../archive/delivery-quality-reform-20261121/prd.md#任务七路由怎样少派无效工作又不漏掉必须做的验证) | 身份、性质与真实首动作；提交时间差不是浪费归因 |
| [当前决定](../decision-log.md#工作包-1拆包与意图标准) | 类型表、正反例、整段缺回执显露；若当前决定改变回原owner |

内部调研已足够决定本卡改法，外部研究不改变本仓已确认接口，故不新增外研。
现已有声明解析、读取动作、回执校验与capture，直接复用，不重建确认器。
当前探针整段exit1且skill_binding缺席；它因其它旧材料缺项失败，不是目标RED。
单步取卡exit1仍给真实skill，亦不冒该步完成或独立质量通过。
原件见本卡“怎么验证”；历史合成批次缺失不被当前探针补录。

## 开始前读什么？

先读真实用户与原答，再读当前决定、前序卡和本轮代码，不以大纲代正文。

| 来源 | 用途与读取时点 |
| --- | --- |
| 上节恢复原件、新补证002的945/952完整提案与真答、基线task-breakdown第0—9条、父PRD、原包三件 | 写卡/实施前确定真实需求与旧实验边界 |
| [正式背景](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/entry/2026-11-30-013-p2-design-source-background.md)、[正式上下文](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/entry/2026-11-30-014-p2-design-context-final.json) | 当前派发源与边界，设计和独立审查先读 |
| [前序卡](P1-route-choice.md)、[索引](index.md#execution-index) | 计划可读；实施前另取得前序真实交回，当前不冒其QA已过 |
| [拆包方法](../../../skills/task-breakdown/SKILL.md#breakdown-method)、[五问附件](../../../skills/task-breakdown/references/逐需求五问审查表.md)、[bundle](../../../skills/task-breakdown/skill-bundle.json) | 首读第零条、拆并依赖和实际附件登记 |
| [检查器](../../../tools/cli/check-stage-steps.mjs) | 首读runStageStepsCheck，沿designatedSkillFor/skillDeclarationGaps/skillLoadFor到返回投影 |
| [根步骤表](../../../workflows/make-decision/steps.json)、[根方法](../../../workflows/make-decision/SKILL.md) | 定位outline-hypothesis-talk/outline-revision-check与意图落点 |
| [测试能力指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md) | 用现Node与正确runner；版本probe不代目标测试 |
| [异源入口能力](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/closeout-guide/2026-11-30-003-unit-review-route-budget.md) | 旧指南当时证明无法合法单路unit调用；本次原一次真实结果已恢复，见下文024/027/030，不重发或改host配置 |

## 每个文件由谁改，先做什么？

完整路径集仅在索引本行，机器头用同一集合摘要；下列按文件解释职责。
原13路径是本Task多角色的边界，不是每条path必须写，也不是实施者的逐项写入任务。
其中冻结评分路径只标原独立测试提供者负责的只读输入，不算实施者产品写入；
不因列在集合内就授权创建、修改或合并评分。索引、集合摘要与原目录登记归属均不变。
评分相对argv的cwd/物化/来源规则只沿验证节；在未供件的W裸跑所得ENOENT仍是setup缺件，
不能为消ENOENT把评分写进W，也不能拿13路径或派生manifest倒逼其成为产品产物。
未来唯一开发者未指派，由lead在build-code派发前命名；本设计作者只写本卡。

第一处修改是拆包方法的第零条。
把第零条的旧引用名改为模板现已存在的“原件指针与一句意图”，旧名只作兼容括注。
这是修方法内的错指针，不是给模板新造标题；模板本体不由本卡改写。
第零条改为沿当次日志已声明的唯一意图原件回读其真实标题与该条真确认，
不写死段号，也不把一个不存在的包内表当正本；本任务的完整现成链见上节。
产品方法按其当前任务的包号/原需编号找到对应真实意图行和原确认；
本任务E004只为本次具体现证，不把其文件名或五条意图硬编码给其它任务。
没有正确映射、原件冲突或该条尚未真确认，只保该条未核，不能用模型归纳补认。
新任务保持其已声明原件及原包写主，历史原件只读；缺件回原提供者，不另建确认总表。
补“为什么、谁在什么场景受损、具体假设、命中原则”的判法；向用户仍展示四行人话。
推翻条件和未确认处置接现第零至九条，不把思考过程变成新增必填字段。
第1至9条正文也在本次重写，不止补第0条和附件指针：每条说明实际输入/动作、
做完长什么样、漏做/做错的失败信号，以及结果如何交下一条；原0至9顺序与专业判据原家不变。
正文在唯一方法内先明确调用范围，不另留新旧两套文件或三处标准：
普通/复杂/规划消费新增三型完整协议；small只沿其既有消费语义与步骤输出，
不因同锚而继承新三型切片、四行展示、专有意图声明或新增失败门，不能仅保护small文件而改其行为。
small原有读源、翻译与确认要求仍保留，不能把“不新增”写成免读或免执行原方法。
build-plan/build-prd仍是真消费者，读更新后的第0至9专业判法，但按各自原任务供件和原确认消费，
不交新三型产物/方向审派发链，不强加本任务E004命名或新声明字段；已有真实原需/确认沿其原合法ref，
缺其原本必需原答仍按原规则处置，不把不存在的新专名当新增停点。
各范围的实际方法消费按上文兼容对照判，不能拿共享正文一律适用来暗改small或两阶段入口义务。
三类类型表下挂breakdown-package、breakdown-phase、breakdown-task三个语义子锚。
intent-translation子锚归第零条具体翻译；包级拆并判据只在breakdown-package权威。
阶段子锚指现spec-plan写法，任务子锚先指现task-maker/spec-prd任务方法；
未来新任务标准的作者自己切换指针，本卡不以未来文件可读作开工条件。
五问附件保五问和表形；将包级拆并重复句改指向该子锚，阶段/任务卡写作方法仍在原家。
新增正反例附件逐条对应原十步，包括跳步、源覆盖双向差集与无确认案例。
正反例不是新独立流程，不复制内核卡定义，也不编辑已有dirty问题陈述模板。

根方法翻译步执行同一方法；大纲四查的包级粒度由拆包子锚承接。
只有包级判据收一家，阶段与任务卡写作和后续文件链仍归原作者。
根步骤翻译步原completion_evidence中那个facts.jsonl#breakdown-method逻辑槽，
替换为既有结构{ "kind": "decision_log_section", "uri_or_path": "decision-log.md" }，不新增kind/字段。
它从当次material-root回读真实日志，再按该日志当前声明找相应原需/意图及真实答复ref；
不硬编码本任务E004路径或固定段号，日志可读仅作输入导航，不能让本步完成。
其它既有producer/事实供件规则不借此改写；完成仍要其真实依据和本次有效方法读取。
现readDeclaredEvidence对注册kind解析真实路径，task_original_ref无论uri内容仍只作动态逻辑槽，
所以不能只换uri却沿用task_original_ref。现冻结接线断言不改；若真实兼容失败先保原失败回原owner，
不能改断言、放宽判词或把“有文件”当确认/完成。
普通/规划步骤翻译步修旧错标题，声明路径和研究前顺序原样保留。
小改动流程文件不变，新三型输出和读取义务不施加到该分支同输入上。
前置编排在task-breakdown新增frontmatter-consumption子锚：
原需逐条翻译及真答→本题调研原答及结果→分型大纲/覆盖/依赖→原方向审供件与真实结果消费。
执行者沿原合同读终态及有效处置，再把同一结果/切片交普通spec-maker、复杂decision-maker或规划task-maker；
缺结果不提前派、错角色不算消费，按上文原验法留真实交回，不新增审轮或确认点。
每步写提供者、当前对象ref、何时实读、无件后果及交回谁；不新增字段。
调研方法仍调用knowledge-graph/deep-research，方向审仍调用wh-review原owner，
派发仍按现package-context四要素与其公开dispatch --check，不重建专业正文。
根step-outline-hypothesis-talk、step-research-and-diverge、step-outline-revision-check
改成按到达条件消费同一子锚的返回原件；包级粒度不再引用Phase模板。
根方向审步骤只引该子锚的供件准备，真正审查合同与被冻结判据原字节保留。
同时将根方法与根/normal/planning 三表中同一前置编排和包级判据的重复正文
改为上述共享子锚的调用/返回原件；不能旧正文照留、只新增一个指针，
专业研究规则不搬入本体，路线原身份、真实确认点与实际审查角色仍沿原入口。
阶段身份/确认点/实际方向审角色不搬走；small调用这份共享方法时保既有步骤与输出。

检查器先沿已有levelValue/source识别小改动，保其整个原返回与错误行为。
新增整段声明/本次读取检查仅用于显式stage=make-decision且实际source是根表、
normal表或planning表的第2步翻译；它们是原包删除第2步回执验收的三型实际调用者。
不把所有stage的enforceSkillBinding统一置真；新增分支只取当前三来源的翻译步，
其错误计算与skill_binding投影同步加在相同范围，其它阶段整段保原报告语义。
build-plan/build-prd 的原canonical映射、声明方法、取卡和指定步校验原样保留，
真实调用者仍读更新后的共享方法；有方法消费不自动授权扩大本次整段门。
指定单步仍只判该步，取卡仍免读取回执，不能让读方法动作要求自己先有读取回执。
normal/planning仅把各自实际翻译步纳入designatedSkillFor的窄映射，
不能靠step数字使small继承canonical映射，也不把其它后续技能全变新必经点。
仅上述make-decision非取卡整段对当前真实来源翻译步复用skillLoadFor，错误进既有errors与skill_binding。
同一--current-read-receipt只绑定该翻译步；不能用它要求所有步骤同时匹配，
否则真回执也会因其它步骤身份不同而永远无法通过。
没有显式stage的跨阶段总览保持现有报表语义，不新增一次验跨阶段回执义务。
新检查在skillDeclarationGaps处理后、steps.map语义提前返回之前执行，
因此已有原件缺失或producer未完成不会吞掉本次缺读取的独立错误。
原producer事实与回执校验算法不重写，不新增多回执参数或持久对象。
本次三来源翻译步的完成投影须复用同一次当前绑定结果，不能整段global旧开关一关就跳过skillLoadFor。
即使已有producer完成原件，本次缺声明/有效读取仍沿现有未判定态返回，不投影completed，
原basis与历史原件保留；非目标步和两阶段旧completed规则不扩大，未取得producer也不自造完成。

目标行为测试由独立测试提供者预写并冻结，实施者只读消费评分；当前normal局部供件及其它未覆盖面见验证节。
判观察仍只从公开CLI，分声明与回执单变量坏例，原13路径申报不授实施者改冻结测试。
不修改冻结的task-breakdown-wiring或skill-usage-negative断言求绿。
附件先在move-map登记用途、consumer、owner与删除条件，再同步bundle与catalog本条。
catalog只同步本技能真实职责/本地版本信息，不改宿主路由与其它技能登记。
派生repo manifest由原生成器更新后只读核对，不手写另一权威。

### 共享文件怎样交回？

前序阶段先写根方法/步骤及normal/planning路由选择句，再由本卡重读当前字节。
前序当前计划没有改checker；本卡不要求其提供不存在的checker改动。
本卡交回根方法的拆包指针与reader错误/投影；后续共用内核作者只接其接线和旧指纹面。
之后材料兼容作者接reader材料识别；各自接手前重新读当前版本，冲突交lead协调。
catalog、move-map与派生manifest同样由本卡窗口独占；后写阶段重读并保已有条目。
审查与测试只读各自原件，可以并行读，不能同时写这些共享文件。

### 八类影响面是什么？

| 面 | 本卡增量与限度 |
| --- | --- |
| 直接改动 | 原拆包正文、必要附件、入口供件、现检查器与行为测试 |
| 调用者 | 新整段检查只make-decision三型；build-plan/build-prd首步仍为原方法消费者，仅核原声明/单步/取卡及整段报告兼容；轻档同输入保持 |
| 配置权限凭据 | 原catalog/bundle登记，没有新账号、权限或host配置 |
| 数据合同迁移 | 旧用户答复/报告只读；输出仍原包四样，不建新状态 |
| 移除 | 删本卡范围内包级判据副本与自我否定证据句；其它写作方法保留 |
| 测试验收 | 目标新坏例与现冻结接线合同分开，当前没有产品RED/GREEN |
| 文档交接 | 本卡与索引导航；不写spec/DL，不把外置证据变第二进度 |
| 跨阶段 | 前序路线→本卡→共用内核/兼容，普通规划文件链各自后续首判 |

### 保护的字面和接口实际读到了什么？

2026-11-30以read实读small两文件，头分别name=make-decision-small与stage_slug=make-decision。
其第二步step_slug=outline-hypothesis，skill=skills/task-breakdown/SKILL.md#breakdown-method。
保持其原“原始需求翻译契约”句及其它全部文件字节，本卡不顺手修这个旧错。
catalog现task-breakdown local_version=0.1.0、dependency_closure=[]、metrics_enabled=true。
bundle现files为SKILL.md及问题陈述、存在性、根因影响验收、逐需求五问四附件。
这些是当前读数，不以同版本或同hash推断执行效果。
新附件登记不能借机把本技能挂上所有stage的skill-deps扩大闭包。

## 怎么验证？

首卡命令从认证工作树根执行，读取输出的skill及source，不用绝对/tmp入口。

```sh
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498 --json
```

当前真实首卡与整段只读原件为quality/tests/2026-11-30-097-bp-p2-step2-current-card.json/.output，
以及quality/tests/2026-11-30-096-bp-p2-whole-report-current.json/.output。
它们分别是当前投影探针与其它旧材料缺项，未称目标RED或当前产品验收。
当前方法原生读取是quality/tests/2026-11-30-087-bp-p2-current-step6-method-read.json/.output，
只证明按build-plan第六步声明读到真实phase-maker文件。
独立首卡135输出的reading_baseline将breakdown-method记为30bytes，
scope为“本步节原文”，只截到锚行；complete=true只说这份投影列项可读。
不能据它声称方法全篇已读、理解或业务已做；这些当前读数不是质量阈值。
完整字节读取沿原readStepSkill动作与其真实回执，语义消费仍需读完整方法及附件。

当前独立预写供件只具象化normal翻译第2步的局部技术接缝；原完整验收、make-decision三来源矩阵及两阶段原行为兼容、人读与gate_cmd不被它替换。

[019六项交回](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-019-t002-reviewed-red-six-item-handoff.md)、
[018独立规格审查](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-018-t002-independent-spec-review.md)、
[017独立规范审查](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-017-t002-independent-standards-review.md)均保原判词及边界。
唯一冻结评分源仍属ORACLE-ROUTE-002：现行供件导航为[009源保管与重建索引](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json)的`source_items[1]`（13887B），
sha256=22f488079af0cddd40f49dce9fac280f2f7a7bf2b95b9fed1e7c1727f3468163；
[579完整传输diff](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-579-test-preparation-t002-revised-proposal-diff.output)是同一219行字节的传输，不是第二oracle或另一评分稿。
009/579是保管与完整新文件diff，不是可执行mjs，不能直接交给node --test；当前未在W物化或运行。
未来由原提供者按009从完整单hunk去掉新增前缀、恢复LF及末尾LF，
在W的tests目录之外、现createTrackedTempDir管理的owner scratch按同一相对布局供同名mjs；
该mjs文件自身须以`flag:'wx'`、`mode:0o600`独占创建，不能用helper marker的属性替代；
核13887B及上述SHA，原tester在同生命周期实际读/hash，经现合法入口消费至终态后回收。

当前原运行[578回执](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-578-test-preparation-t002-revised-binding-red.json)及[578完整raw](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-578-test-preparation-t002-revised-binding-red.output)由原独立双轴确认：
具名setup控制通过；“ORACLE-ROUTE-002 READ: whole normal report names missing current translation read”在188行因whole无skill_binding而红；
“ORACLE-ROUTE-002 DECLARATION: normal Card rejects a missing translation declaration”在207行因删skill后仍ok=true并fallback而红。
父聚合失败不是第三目标。原native读取6311bytes/body/hash真实；normal未完成selected-step的ok=true仅说明声明接受，不能冒传入receipt已被consumer验证。
whole恢复正控192—195及详细后续断言未走到；其它四来源、small、whole缺声明/坏身份/producer完成场景、完整三型新旧消费与未来GREEN仍未执行。

578当次source是/Users/Hugh/Hugh/Project/workflowhub，HEAD=165b422b44063fbefac469425277c7648dc28498，
check-stage-steps sha256=92be05f92bb4689ed2ca9851974cfdeef79eb2f749eab8f840d5bcebd3c5a65b；这只是当次旧源码身份。
复验在独立供件的物化目录运行同一`node --test tests/contract/intent-breakdown-consumption.test.mjs`，
显式将WORKFLOWHUB_T002_SOURCE_ROOT设为届时实际实施W；不设时代码按import.meta.url上两级取测试所在仓库，不能默认副W或继续用578旧main环境冒GREEN。
测试从sourceRoot直接导入runtime/CLI/方法；Card/whole则用--repo-root=临时worktree及--commit=其baseline，normal步骤定义来自sourceRoot HEAD，不自动带入未提交JSON/defs。
固定clone main只作起点，最终worktree显式从该HEAD建，须有main ref及本地共享可达baseline，不要求先merge main或为绿先提交产品。
测试提供者须实际比对normal defs/相关输入及native skill当前字节，单source_head加CLI hash不足证明整组匹配；不一致先交Root/原oracle owner，由独立者核最窄合法装配或必要setup TCR，禁止自动overlay/改assert或假造读取。

测试提供者plan-test-preparation（或lead接续指派的原独立测试owner）负责在首个产品hunk之前物化同SHA只读供件、依赖与实际禁写隔离，并由独立者读回证明；实施者只交产品字节、不得改评分。
旧供件mode600只说明当时可写，DNT注释/副W/hash不等于物理保护；未来临时供件未建立禁写隔离就保未完成，不声称现在已强制。
DO NOT TOUCH含该冻结本体/断言/评分与原旧冻结合同；改断言/方向仍走原TCR和独立审。正式纳入的原目录登记义务归原owner沿015处理，不由本卡实现者借13路径编辑评分。
本次不合并测试到认证W、不新增13写集路径或Index，不造新账/机制。完整矩阵尚未覆盖面仍由独立测试提供者在实施前补，不能以这两个RED抵完整验收。
本Task产品增量涉及checker与JSON步骤的真实行为，是混合行为变更，不适用G-2纯文档程序RED豁免；冻结行为测试只作独立只读评分输入，不算实施者写入。
收集、导入、ENOENT与环境失败另记，不算目标RED，也不为路径存在造关键词测试。
现最近可复用检查是`node --test tests/contract/task-breakdown-wiring.test.mjs`，
以及`node --test --test-name-pattern="ORACLE-SKILL-USE (正向|破坏 [123]|读取标记)" tests/contract/skill-usage-negative.test.mjs`。
这些现存case只看共同接口回归；局部冻结供件和未来补齐case都不替代三型完整人读。
实施后只跑命中面；既有失败与本轮新增失败分列，原输入本来通过如实保留。
新旧隔离消费由独立测试者按前述完整观察协议判，不从目标脚本自签自然语言效果。

临时夹具由同一Node进程经createTrackedTempDir创建、消费，finally在settle后dispose。
业务失败保原信号；清理失败另记，不覆盖原失败。
原证据、交付包与有独立保留期的provider材料不进入临时回收。
取消保SIGINT/TERM；强杀残留只沿原owner以任务精确prefix回收，不扫未知目录。
行为测试未新增真实外传或自动作业；两问都为否，路径仅本卡方法/CLI与本地夹具。
独立测试者按backend-testing“自动作业与对外传输”据真实diff回读，
若实际新增跨界动作则另保处理/发布/接收侧事实，当前不预填已收。

### 失败怎样回退并保住他人工作？

最危险的失败是整段要求一个回执匹配所有步骤，或共享技能让small多出新义务。
出现这两类信号，原开发者先停本卡错误出口扩展，保原探针与失败。
最小回退单元一是checker的映射、检查条件、错误与返回投影整组hunk。
单元二是方法正文、附件指针与bundle/catalog/派生manifest这一组接缝，按反序撤回。
保前序已交当前字节和他人dirty，不用整文件reset或checkout。
回到本卡实施开工基线；该基线须由实施者在首次修改前capture，不拿当前HEAD替代未来基线。
回滚估计十五分钟含相关重放，由独立测试者在实施交回前记实际耗时与结果。
没有写外部库、发布、改权限等不可逆动作，数据补偿不适用。
当前仅档A设计走查，未真退；实施时跨文件接缝需独立测试者实测回退并核五问。
五问为回到基线、无补偿遗漏、他人改动保留、失败原件仍在和实际耗时。
若不能回退，lead在下一消费前指派本卡原开发者修共享冲突，同输入定向复验后交回。

预演一：独立测试者在整段正控时见正确翻译回执被其它步骤判错，退回本卡错误作用域。
预演二：small独立读者在内部同输入对照时被要求三型新输出，退回共享方法分支。
预演三：后续reader作者接手前发现P2投影被整文件覆盖，停止该处写入，回原writer合hunk。

## 每张任务卡怎么写？

### 任务 1：确认具体意图后交可接手切片并暴露漏读

为什么做：拆包者把原话换词，漏掉具体假设，后续沿误解继续且看不出实际未读。
交付什么：三型各有用途的切片和真实消费动作，声明与实际读取缺失可区别定位。
不做什么：新内核、普通/规划业务文件链与生产发布分别由自己的后续单元处理。
前置：前序人工选路交回当前根方法；意图沿现日志E004的唯一原件及其真确认回读，不等包表迁移。
怎么做：先读runStageStepsCheck到回执和投影，再修拆包第零条及三层子锚，接原入口供件。
怎么验收：独立测试者做三型完整新旧消费，判唯一出处与四行用户展示及其坏例/恢复，再从公开CLI区别缺声明与缺本次读取。
证据：当前只读探针及578两个normal目标RED/独立双轴原件；未来GREEN、完整产物与独立判词各留唯一原件。
下游（含何时停）：后写者取当前字节和本卡首判；无真确认只停依赖轴，原答不重问。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：原问题为复述/抽象与丢假设导致后链走错；CARD-ROUTE-002指当前日志工作包1最终D-1/D-2/D-3及原包卡，另CARD-ROUTE-001指工作包2前置集中；原需N-003/N-004/N-009/N-010/N-011、恢复004 seq592/753/799/863/879/911/920/1808和005 seq2020；FR-ROUTE-013、FR-ROUTE-014、FR-ROUTE-019、FR-ROUTE-020、FR-ROUTE-021；AC-ROUTE-002。N009新增补证为assistant945模型题面→真实user952指代接受；模型自称五条、实际六个需求段，非用户逐条编号或逐字十步；十步正文沿基线task-breakdown28—93，原CARD/FR/AC/Task/oracle范围不变。
- **输入**：P1/T001当前交回根入口/两可改route，producer为前序开发者，consumer为本卡开发者；本卡真实原需与原确认由lead提供于恢复004/005及原日志包1，本卡实施前复读；未来独立测试者按上文现日志E004导航取得同输入、两版完整方法与可回读原答，并按验证节接独立预写冻结供件及真实实施source；物化/依赖/禁写隔离由测试提供者在首个产品hunk前交，不由实施者改评分。缺件期限为依赖动作开始前，真未答归lead，技术不可读归原提供者，其他安全工作继续。
- **文件 / 符号**：本行完整写集见索引；任务首改路径`skills/task-breakdown/SKILL.md`，符号/锚为breakdown-method、intent-translation、breakdown-package、frontmatter-consumption；共享路径`tools/cli/check-stage-steps.mjs`，符号runStageStepsCheck、designatedSkillFor、skillDeclarationGaps、skillLoadFor及skill_binding投影；`workflows/make-decision/steps.json`中outline-hypothesis-talk。其它逐文件改法与写主见上节，不以任务局部路径反推整集。
- **动作**：按本卡顺序固定当前基线、独立目标断言，改第零条/三层子锚与正反例、登记附件；根和normal/planning翻译步真消费；窄扩整段声明/读取错误与同返回投影，保取卡和small；同命令恢复与完整内容消费后交后写者。
- **输出 / 失败**：真实意图与确认可追、三型切片可用；缺声明和缺回执分别具名失败；未确认不冒已认，旧目录不冒原答。临时工作同进程finally回收，原失败/证据保留。
- **边界 / 禁止改动**：workflows/make-decision/flows/small/SKILL.md与steps.json字节及同输入内部结果；skills/task-breakdown/references/问题陈述模板.md他人dirty；skills/unit-kernel/SKILL.md与现四支新义务；spec.md、decision-log.md、其它Phase；既有冻结测试、验证节SHA22f488079…同一预写评分本体/断言及原用户/历史原件；实施者不得改评分，当前600未建立物防。本卡实施前实读保护值见上节，不以声明冒物理隔离。
- **依赖**：P1/T001
- **测试层级 / 技能**：公开CLI/供件读取拒绝与语义消费两面；主测试方法backend-testing#行为测试与证伪，独立内容判按规格验收二；公开面命令为下字段，语义面是同真输入完整新旧消费。页面/网络/数据库面不适用：没有这些交付与副作用。
- **场景 / 夹具或服务**：原恢复需求/真确认三型分别用；坏翻译、丢假设、错确认、删skill、保skill删本次回执、错身份/锚；正控恢复只消目标绑定错误。small同输入保原内部输出；目标测试在受控夹具用同进程scratch，finally清理；取消/残留沿原temp owner，不新建清理器。
- **RED/GREEN 门禁命令**：`node --test tests/contract/intent-breakdown-consumption.test.mjs`；当前只读冻结供件、精确SHA、578真实RED和WORKFLOWHUB_T002_SOURCE_ROOT消费规则沿验证节；未来由独立提供者在首个产品hunk前物化/供依赖/证明禁写，GREEN指实际实施源码，实施者不创建或改原评分。此命令是局部技术子条件，不替完整gate_cmd/矩阵/人读。
- **预期退出码**：RED nonzero; GREEN 0；只有具名目标断言才算RED；真实整段有其它旧缺项时仍保其非零，不把整段总exit当局部恢复结果。
- **RED 目标失败**：ORACLE-ROUTE-002；断言整段必须给出翻译步缺声明与保声明缺回执的不同错误、无效读取不能为完成；当前normal READ whole缺binding、DECL Card删声明后fallback两个具名RED见578；其它矩阵/完整语义未执行，096仍为其它缺件，非目标RED。
- **RED 证据**：quality/tests/2026-11-30-578-test-preparation-t002-revised-binding-red.json/.output，normal局部两具名RED经017/018独立双轴确认；579为同SHA传输，非新oracle。其余来源、small、恢复及完整语义仍incomplete，未来开工前由原独立测试owner补真实供件/隔离和目标原件。
- **GREEN 判定器**：ORACLE-ROUTE-002；同断言绿且故意删供件仍具名拒绝；独立读者从完整三型产物指出用途/具体意图、原答和下一首动作，并判重复定义/断共享调用、缺来源或原句/黑话展示、坏翻译/假设丢失失败，恢复逐面回读。机器通过不替人读。
- **证据**：当前087方法读取、096整段与097取卡capture在quality/tests；新增578原局部RED、579同稿传输、017/018独立审查及019职责交回见验证节，不重命名为全任务通过；未来planned: quality/evidence/build-code/P2/intent-breakdown-consumption.md，目标红绿命令由原capture保存唯一ref；未执行面不填pass。
- **覆盖上限**：只首判本卡拆包与读取增量；不证明P3新内核、P9/P10正式文件链、最终联合链、原用户未来效果或异源完成；结构原件与同源结论各按真实范围。
- **停止 / 恢复**：真源/确认缺失只停依赖轴交lead补；错误出口误伤small或一个回执匹配所有步由原开发者回退相关hunk；原错误不删，独立测试者按同输入定向复验。未来开发者未指派，lead须在build-code派本卡前命名。
- **完成**：前置（不作完成条件）为卡/索引、目标命令与结构读回；完成条件是规格验收二在本卡得到独立效果判定，完整三型实际消费、共享定义单家与四行用户展示各有成功/坏例/恢复原件可读，原问题漏义/漏动作可定位且有效finding已处置。未执行的语义判定保incomplete，外部不可用保unavailable，不以当前草稿宣布实施完成。

## 下一消费者拿什么继续？

后续共用内核作者接本卡实际交回的根方法与reader当前字节，只改其规则接线/指纹面。
普通/规划文件链作者接类型子锚、输入用途与真实前置合同，仍在各自阶段首判完整文件。
最终阶段只汇合本卡首判与最终装配，不替本卡补第一次效果验证。
当前新增事实：原018单卡异源请求已由原broker持久数据恢复，原件见本任务
`quality/evidence/build-plan/phase-design/P2/2026-11-30-024-recovered-original-managed-terminal.json`、
同目录027原finding与030 provenance：一次已记录Kimi初始attempt/session，process/parse成功、recovery0。
三条原意见指正本定位、唯一出处验法与用户四行展示验法；有效性由原冷QA对实际修订定向首判，
不以本段自判，不另起异源；它们的定位及处置只沿原意见，不混同指针literal修复。
本次外源只审018旧正文；748后两反引号、晚到050及本次修订不冒其覆盖。
730原CLI输出仍空、原native receipt与正式unit保存未取得，不用恢复结果补造成功收据。
070历史blocked_before_dispatch/provider_attempts=0保原时态，不覆盖已恢复的真实外源意见。
模型为broker声明，native未独立报告远端model；已见Read返回不证明语义全读，未报告面仍unknown。

## 派发预算

七步流程只引[phase-maker流程](../../../skills/phase-maker/SKILL.md#process-context-to-output)。
设计作者同一上下文从读源到写卡；卡和索引可读后自派一次同源独立冷读/对抗。
同一角色分别交审查结论与首卡回读，回读只沿卡内指针，不合并两份输出。
旧对象的单源轮及恢复/修订史保原件，不把未派四来源记作已审。
本次lead另授权对修后537行对象开全配置同批窗口，真实结果为quality/reviews/2026-12-01-094-build-plan-document.json，
五路初始attempt均终态：四路语义返回、一源真实失败；部分覆盖仍unknown，不冒五源质量通过。
只由同作者处理本批意见，改后原同源peer定向核实际hunk，不重放旧轮、不补发失败来源或新正常组。
未来开发、独立审查、独立测试沿现build-code角色，不拿本次设计审冒产品测试。

## 附录：本卡服务哪些需求与意图？

本表仅追溯，不另造正本；现日志已以E004声明意图翻译唯一原件，按上文现成链回读。
包1无两列意图表不是留待后续迁移的前置缺口：本卡使用现有原件及原确认，
不修改日志/模板/历史表，不靠未来P18供件，不把本附录当另一确认表。

前三行只摘现意图表“要达成什么”列作导航，不是该行完整译文，也不冒N-011规定的一句意图。
完整原义、受益、达成/不达成、假设及真实确认仍回声明原件读；追溯摘录不另翻译或另确认。

| 需求编号 | 需求原句或原需文本 | 来源 | 声明原件的追溯摘录 |
| --- | --- | --- | --- |
| N-003 | 拆包标准按任务类型分，统一到 task-breakdown | 当前日志包1；恢复004 seq592第3条 | 三类任务各按自己的标准，判据只一处（原意图表“要达成什么”列逐字，仅追溯） |
| N-004 | make-decision 前置（调研、翻译、派发、方向审查）集中到 task-breakdown；make-decision 变执行器；方向审查后按类型派 spec-maker/task-maker/decision-maker | 当前日志包2；恢复004 seq592第4条 | 前置只有一处，make-decision 正文变薄（原意图表“要达成什么”列逐字，仅追溯） |
| N-009 | 拆包流程必须严格按 task-breakdown 第 0–9 条，第一步是第 0 条逐条翻译与用户确认；不得自创流程或跳步 | 新补证002：assistant945题面→真实user952指代接受；五条/六段差异保留，非用户独立逐字十步；具体十步沿现基线方法28—93 | 拆包步骤与技能逐条对应（原意图表“要达成什么”列逐字，仅追溯） |
| N-010 | 核心技能按读者能执行的标准重写（本格为当前索引摘要，逐字原句沿恢复004） | 当前日志需求索引；恢复004 seq753/1808 | 现在 14 份核心技能是按「机器能检查」写的，agent 把字段填满就交差，每次执行丢三落四，然后靠事后检查补；真问题是技能没告诉 agent「这一步做完长什么样、做错了会看到什么」；要把这 14 份按「读者读完能照着走完」重写，每一步有完成状态和失败信号，再用两个子代理分别跑旧版和新版对比，确认新版不再跳步、不再靠猜，然后直接替换旧文件，不并存。（原已确认翻译逐字；本卡只承接task-breakdown部分） |
| N-011 | 意图翻译写清什么算翻译，附正例反例（本格为当前索引摘要，逐字原句沿恢复004） | 当前日志需求索引；恢复004 seq753至920 | 现在翻译的人只要把原句换个说法、把字段填满就算交差，后面的调研、设计、开发和验收全建立在一句没信息量的话上；真问题是没有判据区分「翻到位」和「复述」；要写清什么才算翻到位——答出真实问题、为什么有这个需求、人和 AI 默认怎么分工、碰上哪条产品原则，再用一句大白话收口，并附三种反例。（原已确认翻译逐字） |

## 设计必须逐条有源（唯一判据）

本卡每项保留增量都能回原需；宪法和原则只作约束，不代需求来源。

| 产出或机制 | 来源 | 删掉损失 | 决定 |
| --- | --- | --- | --- |
| 三型到三层子锚、包级唯一判据 | N-003 | 三型仍按同一无用途拆法 | 复用并窄改原方法 |
| 具体意图、四行展示、原确认、正反例 | N-009/N-011 | 复述/假设丢失及未答冒认继续 | 改现第零条，不加确认器 |
| 入口前置实际供件与缺声明/缺回执分开 | N-004/N-009 | 声明存在仍可漏实际读取 | 复用现capture/reader，窄扩整段 |
| 完整方法重写与新旧独立消费 | N-010 | 只改行数却仍靠猜跳步 | 正文完整消费，结构只是辅助 |
| 附件登记、行为测试与原失败 | N-003/N-009/N-010/N-011 | 发布附件不可读或目标假绿 | 现登记/测试owner，未新增平台 |

F5沿已发生遗漏补原出口，不新增gate；F8复用旧解析与采集，不造状态。
F10由独立人读判自然语言，机器只判可观察缺项；F11缺质量不作继续修复许可证。
命中意图正本、真实强制、假绿、唯一分母和不补录原则，故原答与执行事实分开。
本任务分母沿日志十二包/二十六原需，本卡只承接上表，旧十九行只供来源定位。

## 附录：追踪与编号怎样对应？

每个当前来源都到同一完整任务和唯一验收，反向每项增量也有其原需。

| Source | FR | AC | Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-ROUTE-002；N-003；恢复004 seq592第3条 | FR-ROUTE-013 | AC-ROUTE-002 | T001 | ORACLE-ROUTE-002 |
| CARD-ROUTE-001；N-004；恢复004 seq592第4条 | FR-ROUTE-014 | AC-ROUTE-002 | T001 | ORACLE-ROUTE-002 |
| CARD-ROUTE-002；N-009；新补证002 assistant945→user952引用接受，十步正文沿基线方法 | FR-ROUTE-019 | AC-ROUTE-002 | T001 | ORACLE-ROUTE-002 |
| CARD-ROUTE-002；N-010；恢复004 seq753/1808 | FR-ROUTE-020 | AC-ROUTE-002 | T001 | ORACLE-ROUTE-002 |
| CARD-ROUTE-002；N-011；恢复004 seq753/799/863/879/911/920 | FR-ROUTE-021 | AC-ROUTE-002 | T001 | ORACLE-ROUTE-002 |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段二 | P2 |
| 任务 1 | T001 |
| 验收二 | AC-ROUTE-002 |

## 机器字段（校验器用，人可跳过）

- **全局规格**：spec.md#实现设计全局权威
- **写入集**：`phases/index.md#execution-index`；sha256=8c96d85d754023522d1bcc585c0fe0ea53bbf4741f44e738fee9ad5b74328233
- **依赖**：P1
- **消费者**：P3共用内核作者、后续材料兼容与普通/规划文件链作者、未来build-code执行者
- **gate_cmd**：node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498 --json
- **oracle**：ORACLE-ROUTE-002
- **evidence_path**：planned: quality/evidence/build-code/P2/intent-breakdown-consumption.md
- **STOP**：真确认缺失只停依赖轴；共享冲突回lead与原writer；small差异先撤相关hunk；后续若无合法异源能力只保该次未派发，不改本次已恢复执行事实，不冒质量通过。
- **覆盖 AC**：AC-ROUTE-002
- **Done**：前置不作完成条件：索引/卡与当前入口投影可读；完成条件仅为独立判者据完整原件确认真实意图、三型消费、共享定义单家与四行用户展示，缺声明和缺回执分开拒绝，各坏例及恢复成立与finding已处置。本设计不填未来产品完成；原一次异源及wrapper保存缺口按上述恢复原件保真。
