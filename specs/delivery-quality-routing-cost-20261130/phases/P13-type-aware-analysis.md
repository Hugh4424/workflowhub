<a id="phase-P13"></a>

# Phase P13 — 按真实类型读材料，交完整且能接手的分析

本卡给未来方法修改者、独立分析执行者和收口接手者使用。
先接通普通、复杂、规划的实际材料，再在同一文件排清中文动作。
唯一判据在[规格验收十四](../spec.md#验收-14三类型核对读正确材料)。
本卡只设计；生产方法、真实业务分析和前后全文消费尚未执行。

## 哪些节必须写，哪些可以省？

本卡交一个完整结果，材料选择与中文表达一起交给同一个核对者。

| 节 | 状态 | 理由 |
| --- | --- | --- |
| 交付、依据、开始前读源、逐文件、验证、任务、机器字段、派发预算 | written | 三类完整取材、分析、报告与恢复连成一个任务 |
| 开工就绪表与下一消费者 | written | 类型、前写者和真实业务件决定能判什么 |
| 验收Phase专节、页面六项 | not-applicable | 本卡非末阶段，无页面/浏览器交付；末阶段只汇合本地原件 |

分析原件是只读差异报告，文件审是独立审查，两者目的和身份分开。
判定依据称oracle，实际调用者称caller，下一实际使用者称consumer。
精确路径、机器标签及消费者逐字读取的原文保字面，是写作例外。

## 这一 Phase 交出什么？

核对者按真实人选类型拿对文件，完成六类分析并交能定位、能修复的结论。
六类是遗漏、矛盾、孤儿任务、越界、消费者和测试充分性。
读者可用的附加观察保留，结构读数不能代这六类实质判断。

为什么这条能解决：先选材料对象，再逐条把来源、正文和实际结果对起来。
当前方法在决策阶段无Phase时能合法跳过，但新规划应有独立任务。
只添分型表而不改核对、覆盖和收口出口，仍会漏掉缺任务。
对应原问题与功能需求见末尾真实来源表，本卡不另定义验收。
残余/未闭环：前置作者产文件、两层文件审和整任务交付各归原阶段。

任务只设一张，因为分型与同文件表达共享唯一验收及同一完整方法消费者。
按实现、测试或表达切票，会留下不能独立判真的半个结果。

| 候选 | 决定与代价 | 适用条件 |
| --- | --- | --- |
| 原两份方法内窄分型，最后全文中文重排 | 采用；需逐块保全和完整业务消费 | 原caller及bundle已能承接 |
| 只添顶部类型表 | 否决；实际块仍跳过规划缺件 | 正文已具三类分支时才足够，当前不成立 |
| 新schema、分析器、公共节点 | 否决；重复权威与控制面无源 | 以后另有真实需求再交原owner |

## 为什么现在做，依据是什么？

用户要求不同类型核不同对象，既有报告又依赖原块与判词。
[包十二设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p12/design.md)
第155—209行已定三类，[包十一设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/design.md)
第67—104行已定按动作重排，历史行数目标不升级为当前质量门。

### 本 Phase 服务哪些需求与意图？

当前日志没有旧模板的包内两列表，以下保真实原句身份，不造包行号。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-016 | spec-analyze 按任务类型分叉：复杂核阶段、普通核阶段与索引、规划核任务与覆盖表 | 当前日志需求表62与包十二D-7；恢复004原user3141 | 核对者按真实人选路线读对应对象，指出具体缺件与来源，下一位读到原义完整的结论 |
| N-010 | 核心技能按读者能执行的标准重写 | 包十一；恢复004原user753/1808 | 新人只读技能能完整走完，不靠猜、不跳步 |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | 恢复001 model2397/user2404；包十一采用 | 同样的判断只做一遍 |

命中意图正本与逐字来源：类型取真实选择，拒绝按文件形状或标题猜类型。
命中不假绿和根本没做：六类各给实质两端位置，不靠标题数或空发现判完成。
命中单一分母与诚实边界：复杂归档不改普通，新规划不借旧同稿冒正例。
命中简单优先：现caller/bundle直接用，不再造平台。

## 开始前读什么？

先核人选类型和当时材料，再接前写者交回的方法全文。
实源以本节各原文件为准，历史候选记录在[本人调研](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P13/2026-11-30-001-p13-research-and-five-questions.md)。
[正式上下文](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/quality/2026-11-30-020-p13-context-timing-corrected.json)
首证据更正当前设计输入与未来执行供件，不把未来件冒已存在。

| 实读入口 | 用途与真实读点 | 时点 |
| --- | --- | --- |
| [现分析方法](../../../skills/spec-analyze/SKILL.md)、[材料导航](../../../skills/spec-analyze/packet-lens.md) | 材料与责任、方法、块A/B/C/F/E、覆盖、总结、六披露全文 | 首改前 |
| [写作规范](../../../skills/spec-specify/SKILL.md#技能写作规范wr001) | WR001全文；独立决策基线三表及写作依赖也在保全范围 | 重排前与最终全文回读 |
| [六类合同](../../../tests/contract/spec-analyze-classes.test.mjs) | originalSix及前三个case；原串与读者观察名 | 改前/改后 |
| [类型读点](../../../runtime/task/final-chain.mjs)、[来源读取](../../../runtime/task/final-chain-runner.mjs) | resolveLevel、levelInput；declared=false/fallback-complex不是人选 | 定材料前，只读 |
| [依赖](../../../workflows/make-decision/skill-deps.yaml)、[普通](../../../workflows/make-decision/flows/normal/SKILL.md)、[规划](../../../workflows/make-decision/flows/planning/SKILL.md) | stage_end_consistency、原第十步与技能清单；类型和stage是两轴 | 首改/末读 |
| [bundle](../../../skills/spec-analyze/skill-bundle.json)、[file_only入口](../../../skills/spec-analyze/review-bundle.json) | files已含两MD；入口packet-lens.md须同步导航 | 首改前 |
| [共用规则](P3-kernel-consumers.md)、[材料兼容](P8-reader-compatibility.md)、[双入口](P9-task-standard-and-planning-chain.md) | 真实概念索引、七段/四行reader、旧同稿与新独立任务职责 | P3/P9前置交回；P8只读现契约，非新增依赖 |
| [普通作者](P10-normal-spec-maker.md)、[普通文件审](P11-normal-artifact-review.md)、[规划文件审](P12-planning-artifact-review.md) | 真实供件、接口全文与分析/文件审身份边界 | 业务核对前 |
| [事实槽](../../../runtime/task/task-store.mjs)、[交接](../../../skills/stage-handoff/SKILL.md) | STAGE_REFLECTION_KEYS、readStageReflection和第五行七项 | 保护旧consumer |
| [父任务七](../../archive/delivery-quality-reform-20261121/prd.md#任务七路由怎样少派无效工作又不漏掉必须做的验证) | 真实下游消费、失败和原件边界 | 开工 |

### 谁在什么时候交真实材料？

供件只决定相应业务核对何时开始，本次设计不用等未来实施。
共用规则作者在本卡首改前交真实概念索引；只替“标准”指针，不搬实际办事入口。

规划由阶段九第二任务的原执笔在其最终交回后、本卡规划消费前提供。
供件是同次prd、全部tasks、三列地图、附录B逐源覆盖，及原需、两次真答、
相关接口全文、原保存/读取ref与逻辑路径映射，供件缺失回同一执笔/原主会话。
地图列任务、一句话目的、task文件；任务七段、每独立结果四行验收须真实可读。
旧build-prd同稿任务节六字段/五列地图仍归旧入口，不能冒新规划正例。

复杂可取[代码域真实归档](../../archive/delivery-quality-code-20261124/decision-log.md)。
其27行真选复杂，执行者另取完整spec、全部Phase/index、原需与适用原件。
[C08归档](../../archive/workflowhub-ui-frontend-c08-controlled-upgrade-20261102/decision-log.md)
17—27行也真选复杂，普通只是入口建议；不能用它冒普通正例。
错标签源是包十二research93/96及准备背景013第83行，旧件不改。
[来源纠正022](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/quality/2026-11-30-022-p13-c08-case-type-source-correction.md)
已独立窄读原日志，不把旧sourcecheck当类型语义；历史调研与纠正件不代原日志。

[规格现资源口径](../spec.md#真实样本按什么时候取谁交给谁)已明确，
真实存量按本卡实际核对开始时已存在的业务取，不限任务开始前或历史归档。
lead已同意阶段十已交回/独立首判真实三物作为具名供件，不改旧type或原AC。
lead在其完整作者启动前供真实normal选择原答、原需和已答范围。
阶段十同实例作者在其独立首判交回后、本卡normal消费者启动前交同次真实
spec全文、全部索引内Phase全文、index、输入映射和接手原答。
本卡首次改前先核此供件承诺及取得条件；共同旧新消费选双方真支持完整输入。
其实际已存在普通材料作为本卡业务输入，不能伪称来自旧复杂归档。
当前尚未取得普通真答/该业务件，缺哪件只停普通语义面，按原条款保incomplete，
提供者lead/阶段十原作者，恢复条件是上述真实选择与全套原件到齐。

两层文件审各有本人原件和原作者处置，只作为已有发现定位。
本卡分析者仍读同一业务全文及必要共享接口，独立做六类分析。
不能把文件审换标题当分析，也不把分析自签为文件审、真确认或生产完成。

### 开工就绪表

机器行期望是整数，人判未实读保未核实，不预填未来通过。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| git rev-parse HEAD | 0 | 当次capture读回实际HEAD；不据此证明效果 | 机器 | lead指定本卡唯一开发者 |
| shasum -a 256 skills/spec-analyze/SKILL.md | 0 | 当次capture读回方法，不能证明语义 | 机器 | 开发者 |
| shasum -a 256 skills/spec-analyze/packet-lens.md | 0 | 当次capture读回导航 | 机器 | 开发者 |
| 独立者核轻档字节与同输入结果 | 未核实 | 由capture保原比较，不能只看空输出 | 人 | 独立审查者 |
| 原提供者交索引、类型原答和三类全套材料 | 未核实 | 上节原件、时点及映射，缺哪项回哪位 | 人 | 本卡独立测试者接收 |

## 每个文件由谁改，先做什么？

未来唯一开发者写两份现方法，全集只在索引本行，当前只有本卡与本人证据。

| 路径 | 具体改法 | 写主与消费者 |
| --- | --- | --- |
| MODIFY skills/spec-analyze/SKILL.md | 材料选择接真实类型，块A/覆盖/总结按对象，最后全文中文重排 | 本卡唯一开发；分析执行者、收口主会话、原材料修复者 |
| MODIFY skills/spec-analyze/packet-lens.md | 导航先类型再stage，指同一方法，保缺料与只读语义 | 同一开发；review-bundle file_only及便携读者 |
| NEW | N/A — 两现文件及现登记足够 | 不建新文件或工具 |

### 八类影响各在哪里？

| 影响类 | 已核范围、风险与处理 |
| --- | --- |
| 行为 | 三类型取材与六类语义是唯一新增效果，真报告与缺task负控首判 |
| 接口 | 原caller、只读身份、原块/判词和六披露保全，不改公共API |
| 数据 | 不改facts/schema/store，七项聚合仍原producer，材料缺件不造事实 |
| 兼容 | 旧build-prd同稿、复杂原表、small内部同输入结果保，版本配套不混 |
| 依赖/分发 | 两MD已在bundle，file_only导航同改，标准索引由前置交真实落点 |
| 权限/安全 | 分析者只读，不调provider、不写业务材料、不把质量事实当许可 |
| 测试/证据 | 既有三case只证字面，全文/三路/坏例/旧读者各记真实原件和上限 |
| 维护/回滚 | 同一作者先分型后表达，失败只撤本卡hunk，两MD同读法，他人/历史保 |

### 第一处怎样改，怎样一路走到报告？

首读SKILL材料与责任、块A无Phase分支，首改同文件材料选择段。
先加读者、用途和第一动作，然后按以下顺序，核心方法不藏导航。

步骤一，读日志“级别与路线”的用户真实选择及原ref、当前caller/stage。
报告首页写真实类型/来源、实际材料范围与缺对象。
缺类型、未答、相反原件或declared=false时交选择原owner，不能默认complex。
材料形状不符时保真实type，报告应有对象缺失，现有可读件仅作有限差异事实。
不采包十二旧设计171“按形态取支”的歧义句，按正式背景74与真实原答取支。
四档中small沿既有阶段语义和内部结果，本卡三路新增义务不扩到轻档。

步骤二，类型定对象，stage定当时应有材料与证据。
复杂读spec、Phase、AC；普通读spec、全部Phase/index和逐包增量追踪；
规划读prd、全部tasks、地图、附录B及每任务具体验收，不要求伪spec Appendix A。
当前两flow的真实caller是各自`reflect-and-handoff`（现第10步）的spec-analyze声明；
首改前读其最终版本的SKILL/steps及skill-deps，不把复杂第13步编号套给它们。
新普通草稿/核对入口已到产出时点，应读同次spec、全部Phase/index及原需/真答；
新规划相应入口应读P9所产prd、全部tasks、地图/附录B及真答/接口。
地图或覆盖已引用而打不开的task，必须进缺口分诊，不能称“待后续时点”。
早于产物时点的未产不冒失败；旧规划仅决策后交build-prd的实际caller保旧身份，
新规划已有独立task与旧同稿不得混判。
缺料按现material_incomplete含义写具体对象/原错/影响/原owner恢复，不造新状态。

步骤三，在同一完整分析原件逐类实读双方正文，给判断、影响和原owner动作。
不适用须给具体对象与源依据，标题齐不等于语义分析。

| 六类 | 复杂 | 普通 | 规划 |
| --- | --- | --- | --- |
| 遗漏 | 原需/真答→决定→FR/AC→Phase/Task | 同链并核每包增量和索引承接 | 原需/决定→prd→附录B→task具体结果/验收，逐源对号 |
| 矛盾 | 范围、量词、否定、顺序、权限、失败与spec/Phase | 增量前后spec、全部Phase/index及唯一权威 | 地图/task/覆盖/共享接口的含义、次序、边界两端 |
| 孤儿任务 | 每卡反查来源、FR/AC和实际consumer | 每Phase/index双向，不漏只挂spec的AC | 每task反查决定、地图、覆盖与下游，不只数文件 |
| 越界 | 声明写集、真实授权与实际diff | 前后包路径/用户授权/实际变更 | task范围、排除项、prd边界/授权，不编实施事实 |
| 消费者 | 输入→产物→实际调用/读回，保五时点 | 当包三物怎样被下一位和收口实读 | 地图/覆盖怎样指真task、谁交前置、接手者实际首步 |
| 测试充分性 | 逐AC oracle/反例/真实输入/证据上限 | 每Phase可开工和逐条件验法，实施后核原件 | 每独立结果四行、真实前置/失败/证据上限，不编代码已测 |

步骤四，块A按对象出表，保原块名或同处窄alias，不复制第二正文。
复杂保原四判词及表列“Phase、AC、判定、证据路径:行位、证明力”。
普通四查为需求到阶段追踪、可开工五样、AC唯一权威、索引双向。
五样是目标、写集、首步、验法、证据位置，必须有实质内容。
普通表列保“需求/FR、承接阶段、可开工五样、权威冲突、索引对应、判定”。
规划四查为地图/任务双向、逐源覆盖、七段可开工、依赖无环无孤儿。
规划表列保“需求/决定、任务地图行、task 文件、覆盖表落点、七段齐、依赖、判定”。
普通/规划材料表只判“齐/缺”，不以齐冒实施完成；缺行点名原文和对象。
普通材料齐缺表用于设计已产时点；实施后另在块A保原逐AC四态表，
列仍为Phase、AC、判定、证据路径:行位、证明力，判词为已实现/部分/未实现/未发生。
这也适用于normal仍在make-decision但实际已实施的caller，不靠stage名略过。
收口总结卡与stage-handoff沿块A四态及块B证明力读取，不从齐缺表推实施完成。

步骤五，块B按真实阶段/证据判“能证明意图、只证明形式、不能证明”。
无实施证据写具体适用理由与未证面；规划仍判验法能否证明目标，不整类跳过。
规划意图绑定从task具体结果/四行验收，经附录B逐源行，回读原需求/真答和采用决定；
不再强制从不存在的spec Source或Phase取意图。断链报task/覆盖行/原需断点，
交P9/T002原执笔补可读映射或原答，块B保原三级判词，不从编号齐推出能证明。
块F在块C编号前做无源/删除测试，块C共用成因、处置、权限和真实收口条件。
普通/规划“缺”也进入分诊，不因无Phase或AC行丢缺口。
块E只在build-code触发，普通/规划材料修复回原写者，分析者不自己改文件。

步骤六，原始覆盖核对扩到普通/规划，保需求、方案、验收、承接四段原义。
规划末段取真实task及具体验收；旧build-prd仍取同稿任务节/五列地图/覆盖。
七环接上/未接、阶段三态、AC四态、材料齐缺各有对象，互不换成一个总判词。
复杂保原四阶段分版；普通/规划保五节职责及固定缺口列，按真实type/caller补分版，
不逐字保留不适用的“可以进入build-plan吗”及仅拦需求翻译的取值。
新普通/新规划在make-decision已产设计时，意图链加判环3；旧方向caller仅环1/2。
普通若已实施，另按真实实现/质量/验收原件核对应环，不能以仍属make-decision略过。
五时点的“日志定稿”对新普通读spec/allPhase/index，对新规划读prd/alltasks/地图/附录B；
已到产出时点缺正文记缺口，不沿旧复杂规则写“待后续时点”。
总结第1/2节除意图确认还报上述设计覆盖/缺件；第3节加入缺Phase/index、缺task/覆盖、
验法不可判及绑定断裂的具体对象，沿块C同一G编号；不新造处置值/机器状态。
第4节新普通尚未实施问“可以进入build-code吗”，已实施的原normal caller问是否进入
其实际closeout；新规划问“可以交付规划件吗”，旧规划方向caller仍问是否交build-prd。
缺应有Phase/index、task/覆盖或不可判验法且未收口时，第4节必须“不可以”并回原写者；
保原权限和外部条件语义，不以资源标签豁免上述点名缺件。缺口归因/免阻塞条件与
第4节问句同版修改并用缺task坏例读回，规划不输出所有Phase完成或已实施。

步骤七，报告给来源/判断/失败/恢复/未执行面及下一位实际动作。
结束披露六英文名原义保留，七项复盘聚合属于原producer，不混新schema。
报告不写当前业务材料、不调provider、不授继续/发布/Git许可。
有效缺口回原作者同会话，原报告和原错误保留，仅复核受影响对象。

### 同文件表达最后怎样整理？

先功能分型，再在本任务最终全文中文重排，不留未来表达票。
开篇三行后，第二节给真实type/stage分支表：本次读哪些节、哪些有源不适用。
再按读者顺序：类型/stage→取材→意图链与六类→对象/证据→
无源核查/分诊→适用修复路由→覆盖/效果回读→独立决策基线三表→总结/披露。
每步就地写完成产物、失败信号和下一入口；F先于C、E触发、五时点都不弱化。
受保护长句保字面并注明消费者例外，正文一句一行，术语首现解释。
标准指针读阶段三真实概念索引；实际脚本、模板和办事入口保直达路径。
重排前实读WR001，末尾同仓写作依赖继续直达原规范；独立全文回读核Q01—Q13
实际适用语义与保全例外，规范仍不产生字数评分或新增gate。

### 哪些字面与消费者必须保住？

现originalSix逐字段落、第七类名和四子判据保持，原测试不改断言求绿。
块A/B/C/E/F原名、交叉引用和语义保或同处窄alias；原来没有块D，不造块补数。
结束披露stage_work、requirement_coverage、upstream_alignment、current_stage_repairs、
remaining_risks、next_stage_boundary保名/原义；它们不是复盘七项。
七项原字段为record_refs、cost_ref、promoted、dismissed、not_executed、
readings_changed、next_action，实际producer是task-store，stage-handoff第五行读取。
本卡不改上述runtime/交接结构，也不把本分析写成复盘producer。
当前owned正文没有Freeze；[施工终末](../../../workflows/build-code/SKILL.md)的
“冻结实现”及[计划方法](../../../skills/spec-plan/SKILL.md)Freeze护栏只读保。
独立的“## A/B/C 三表的真实回读”不是块A/B/C：保该节及build-decision-baseline.mjs
现有调用、A表需求对号、B粗查、C细查/处置回读、--reply-index声明/七列/哈希绑定、
BASELINE_SOURCE_INVALID与fixed证据外读边界。A表按现make-decision caller，B/C按
现build-plan第6/10步；新类型无这些输入时写具体不适用/缺面，不伪造spec或任务根。
完整前后消费在双方真支持输入上实际调用上述脚本，保存三表与坏索引/未闭fixed原错；
不得因窄兼容命令不选B/C历史case就略掉原能力。脚本/断言仅只读不改。
首改前若有前写者增加真实consumer字面，按实际consumer保或窄alias，不删旧报告。

### 共享路径和边界怎样守？

本两方法没有其它Phase生产写者；阶段三先交索引，阶段九先交新规划材料。
普通样本的原选择由lead供、阶段十同作者产三物后交回，均是未来开始条件。
阶段十一/十二只交文件审接口/原件，当前设计无需等它实施，也不代本卡分析。
未来同路径仅本卡开发者；最终汇合者只读本卡最终字节及首判原件。
当前卡由phase-p13-author公开保存，spec/index由build-plan-spec-author唯一整合。

DO NOT TOUCH：原spec-analyze-classes断言、全部runtime/、small/、其它workflow/
steps/skill-deps、其它技能/Phase/spec/DL/index和历史归档。
上述字段/签名本次用read/grep实读，调用及consumer详见读源表，不以版本号代行为。
现依赖已登记且两MD在bundle，不改JSON/YAML/公共工具以凑接线。
若真实新caller缺口出现，给lead明确source/consumer再定最窄承接，不私扩范围。

## 这一 Phase 怎么验收？

独立测试者在本阶段最后变更后、交回前首次判断规格验收十四。
判定方式只能人读，命令辅助保字面，不能独立判三类内容正确。

### 验收 1：真实三类报告与原消费者同时可用

- **怎么验**：真实任务；实际方法为`skills/spec-analyze/SKILL.md`与`skills/spec-analyze/packet-lens.md`，独立分析执行者分别用三类完整业务材料执行当前完整方法，另一非作者判者按原需/真答、报告和实际读取位置逐项复读原oracle。
- **测试数据从哪来**：复杂真实归档全套；lead真实选择→阶段十当次普通三物；阶段九第二任务prd/alltasks/地图/附录B/真答/接口全文；受控坏例只改真实业务副本，不造prd-only正例。
- **怎样算通过**：按`specs/delivery-quality-routing-cost-20261130/spec.md#验收-14三类型核对读正确材料`复读完整报告，六类各有实质双端位置、判断/影响/原owner动作；普通落Phase/index，规划落task/覆盖；缺task点原path/地图行/覆盖行不以无Phase免查；旧块/判词仍供原consumer实读；相配全文对照在共同支持范围保顺序/漏项/输出/恢复，small同输入内部选材/判词/首动作/缺口不退化，独立三表脚本及WR001依赖不丢。
- **证据是哪一份**：planned: `quality/evidence/build-code/P13/semantic-verdict.md`；各执行者append本人完整分析报告、真实逻辑路径映射，缺件/原错/consumer原答保原件，未来实际appendref才是证据。
- **谁判**：p13-independent-test由lead在build-code派发前指定，独立于开发者与报告执笔；它自己派两个隔离完整方法执行者和必要三类消费，汇合后据原oracle判，不由开发者自签。
- **什么条件停手**：类型/材料缺回原提供者，普通源范围不明回lead；方法错回本卡同一开发；原判者仅定向核受影响面；改验收/方向交原决定人。

根本没做：三路只出同一Phase表，或只有六标题而未开实际任务/覆盖，判未完成。
成本：原条款独立判者约25活动分钟，资料核对15，前后全文各20，
三类/坏例/consumer观察30，兼容5，定向修复10，合计活动估算125分钟。
全文消费可并行，等待另列墙钟；估算不作时长、字数、文件数或轮数硬门。
数据是完整真实业务及具源副本，只有方法语义与原合同两个面，不需账号/浏览器。

## 怎么验证？

两MD方法增量走纯文档窄替代，但新增类型功能仍须真实业务首判。

### 前后全文与新增类型怎样分开判？

before取全部前写者真实交回后、本卡首次修改前的完整一致方法组。
after取本卡最终全文；两侧规则、模板、脚本、逻辑路径映射各自相配。
165初始方法不能混新版配套后冒本卡表达对照，任一侧不能只给空目录/缺新文件。
两个空继承上下文各得同一真实完整输入和一版全文，不见另一版/对照结论，
在双方真支持的复杂或旧阶段业务完整执行，保两份完整报告和真读件。
原本通过保真基线；新版独有normal/planning对象另做真实首判，不拿旧缺分支造红。
同一相配版本观察还要包含真实small输入的原阶段材料、现报告与原失败，
独立接手者比较相同输入下内部选材/判词/首动作/缺口结果，轻档全路径字节不改。
small没有本卡新增材料义务；该保护不编新业务选择，不借只读git目录空diff代内部语义。
另一独立读者按原输入、完整报告、读源/命令原件核顺序、漏项、输出和恢复。

规划主负控从阶段九真实三件的副本只移去地图引用的一个真实task，
保原地图和覆盖行，报告必须点task实际path、地图行和覆盖行，不能编路径。
恢复同一对象后同法定向复核；旧prd-only只作旧同稿自身正向保护或形状限制。
其它坏例逐个改真实副本：覆盖缺行、task仅标题、索引孤儿、接口两值、形式证据冒完成。
缺/冲突type不默认complex，错形不换type，未知不能返回空表consistent。

### 哪个命令可用，最多证明什么？

命令以node开头，PATH同已测/usr/local/bin/node；不安装、不全目录跑。
只选[现六类合同](../../../tests/contract/spec-analyze-classes.test.mjs)最前三个case，
此命令不选择B/C三表case，兼容退出不能代独立三表保护和完整业务分析。

    node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/spec-analyze-classes.test.mjs -t 'analyze and step eleven|all six original|step eleven selects'

预期0且三个具名case真收集；只证六类原文、读者观察、旧caller声明未受损。
[独立验法原件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P13/2026-11-30-002-p13-independent-testplan-verifier-original.md)
只作为历史验法定位，不作本轮外源已读证据；执行者沿现runner/选择器与正文重核，
独立三表按上文真实脚本/原输入另留读回，不能用这个三case退出代替。
当前只设计未运行该目标合同，版本probe与314方法读取回执不冒它的结果。
此处绝对路径是本认证环境真实runner与任务原件位置，不是跨宿主通用入口；
其它环境由原环境owner提供同版本可读runner/Task映射后记实际argv，不装新依赖
或把不存在的仓内node_modules路径冒可运行。包内脱敏导致的未覆盖如实保留。
导入/收集失败保原错交环境owner，不作目标RED、不改断言求绿。

### G-2为什么适用，怎样才失效？

理由：owned写集全为两MD方法文字，无新增运行行为。
风险：缺task被无Phase吞掉，或中文重排削弱证据、权限、失败强度。
客观替代：具名既有兼容命令加独立完整方法前后消费、真实新版三路与坏例。
本卡不执行RED、不宣称目标RED；目标真假由原oracle下完整业务报告判断。
实际diff若增加/改变运行逻辑、JSON/YAML或代码，G-2失效，回lead补正常目标
断言与冻结保护，不能用纯文档声明免新增运行行为验证。

### 失败怎样回退和恢复？

分型正确但重排令原块失读，只撤本卡重排hunk；分型错只撤受损分支hunk。
两MD保持同一读法，保前写者/他人字节、业务材料、原报告和失败，不整文件checkout。
预演一：规划核对只读路径，删task仍写齐，回同一开发修取材/块A/覆盖，原判者窄核。
预演二：重排令块C失读或将复盘七项当六分析，恢复原块/窄alias及用途分隔再原路径读回。
预演三：复杂归档冒普通、旧同稿冒新规划，停该语义面回lead/原提供者，不造选择或样本。

## 每张任务卡怎么写？

### 任务 1：三类真实材料得到完整核对与可接手结论

为什么做：规划交独立任务时原Phase假设会漏缺件，下一位拿不到可修缺口。
交付什么：真实类型取材、六类完整分析、原判词和明确恢复路径一起交。
不做什么：运行时/provider/公共节点/文件审/历史和轻档内部规则各归原owner。
前置：共用索引及真实三类材料按供件节交，当前设计不等未来实物。
怎么做：首读材料与责任和块A99，首改SKILL材料选择，再接对象/覆盖/总结，最后中文重排。
怎么验收：真实三类/坏例与相配前后全文消费，原兼容命令预期0但不代语义。
证据：完整报告、缺task原错、consumer原答和append/capture真ref；未来件均planned。
下游（含何时停）：收口主会话交原作者修，来源不符停该面交lead，末阶段只汇合首判。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P12、CARD-P11；N-016/N-010/N-013；恢复004原user3141/753/1808、001 model2397/user2404；包十二D-7与包十一最终表达决定；FR-ROUTE-026、FR-ROUTE-020、FR-ROUTE-023；AC-ROUTE-014；ORACLE-ROUTE-014，真实来源表在末尾。
- **输入**：G-2文档无新增运行行为；P3/T001索引/真实标准落点，P9/T002实际新prd/alltasks/地图/附录B/原需/两真答/接口全文，复杂归档全套，lead真normal选择→P10/T001同作者当次spec/allPhase/index与接手原答；按上述提供者/期限/恢复交给本卡独立消费者；各版本相配方法全文与实际逻辑路径映射。
- **文件 / 符号**：`skills/spec-analyze/SKILL.md`、`skills/spec-analyze/packet-lens.md`；N/A — 非代码方法无导出；只读resolveLevel、levelInput、STAGE_REFLECTION_KEYS、readStageReflection、prdTaskSectionFact、originalSix与真实stage_end_consistency caller。
- **动作**：保相配before→type/stage真来源→三类全读→六类实质→块A/B→F早于C→适用E/四段覆盖→旧总结/六披露→同文件中文重排/窄alias→完整业务/坏例/旧consumer读回；packet-lens只同步导航。
- **输出 / 失败**：三类各产完整报告及读过/未读范围；缺task/覆盖、错支、缺type、孤儿index、形式证据冒完成都点名对象/原文/owner动作；material_incomplete沿原语义，不造runtime状态，present=false/null不冒成功。
- **边界 / 禁止改动**：两MD全集由index唯一声明；DO NOT TOUCH原spec-analyze-classes断言、全部runtime/、small/、其它workflow/steps/skill-deps、其它技能/卡/spec/DL/index/历史；不扩schema/节点/Task类型。
- **依赖**：blocked_by: P3/T001、P9/T002、P10/T001；索引、新规划业务件、真实普通三物是实际供件；缺一只停依赖该供件的业务面，其余安全工作继续。
- **测试层级 / 技能**：主技能backend-testing；方法完整消费与既有MD合同；G-2由独立diff/内容核，三类功能首判不能免；无代码/API字段/UI/浏览器/外部服务面。
- **场景 / 夹具或服务**：G-2纯文档无新增运行行为；三类真实全套及旧build-prd同稿；删task/覆盖、仅标题正文、缺/冲突type、孤儿索引、接口两值、形式证据冒已实现；具源副本不回写历史；需临时目录时同进程createTrackedTempDir/finally只收本任务可再生件，证据保留。
- **RED/GREEN 门禁命令**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/spec-analyze-classes.test.mjs -t 'analyze and step eleven|all six original|step eleven selects'
- **预期退出码**：既有兼容客观检查预期0；不执行RED、不宣称目标RED；披露替代未执行，结构接纳不等于GREEN或阶段完成；三类和前后全文语义判定由独立原件给结论。
- **RED 目标失败**：ORACLE-ROUTE-014；规划缺task与覆盖差异保持可见；未读地图引用task的分析报告不会发布完整一致结论的断言（非新目标RED）；真实type错支、旧块/判词失读必须判未成立，既有命令只作兼容。
- **RED 证据**：N/A — 理由：两MD纯文档方法无新增运行行为；风险为分析者遗漏地图已引用的真实task而错误发布完整一致结论；客观替代为既有spec-analyze-classes三case复放与独立逐步文档审查；判定规划缺task与覆盖差异保持可见，未读地图引用task的分析报告不会发布完整一致结论；完整前后分析、真实三路/缺task坏例及consumer读回仍未执行，不能声称RED或GREEN。
- **GREEN 判定器**：ORACLE-ROUTE-014；三报告按真type定位Phase/index或task/覆盖，六类实质有双端依据；缺task点真实path/地图行/覆盖行，原块/判词可读；共同支持范围前后保原语义，新类型另首判，合同exit0不代语义。
- **证据**：planned: quality/evidence/build-code/P13/input-manifest.json；planned: quality/evidence/build-code/P13/complex-analysis.md；planned: quality/evidence/build-code/P13/normal-analysis.md；planned: quality/evidence/build-code/P13/planning-analysis.md；planned: quality/evidence/build-code/P13/method-before-report.md；planned: quality/evidence/build-code/P13/method-after-report.md；planned: quality/evidence/build-code/P13/consumer-readback.md；planned: quality/evidence/build-code/P13/semantic-verdict.md；planned: quality/tests/p13-analyze-compat.output；planned: quality/tests/p13-missing-task.original；实际append/capture届时交唯一ref与映射。
- **覆盖上限**：命令只证原串/观察/旧声明；报告只证实读范围；客观替代未执行，不能当GREEN；复盘聚合/文件审/provider/宿主/发布/Git和整任务完成不代判；当前普通真件、新规划尚待原提供者，未来全文/坏例/回滚未执行。
- **停止 / 恢复**：缺type回选择原owner；规划缺件回P9/T002原执笔，普通缺件回lead/P10/T001原作者；方法错回本卡同一开发；索引全集错回build-plan-spec-author；环境红不改断言，恢复后原判者只窄核同对象及受影响consumer；改方向/验收交原决定人。
- **完成**：前置（不作完成条件）：方法/供件可读及兼容命令原件；完成条件（只写效果）：本Phase非作者独立首判三类型六类完整分析、缺task原错、相配前后全文及旧consumer保全，有效finding闭环；当前只设计，生产语义未判保incomplete，生产执行异源未派不冒通过。

## 派发预算

未来唯一开发者按[施工七步](../../../workflows/build-code/SKILL.md#phase-三角色与七步顺序)
改两MD；方法全流程沿[阶段作者七步](../../../skills/phase-maker/SKILL.md#流程从上下文到可回读的产出)。
就绪后自己派独立测试/审查，只读并行，finding回同一开发；完整方法两版隔离执行。
一次正常审查，有效finding由原审者只定向复验，不开新正常整轮。
历史设计初轮070→025是派发前失败/provider_attempts=0；该旧事实保留。
本轮设计全配置外源组及逐源原文已由真实public producer存于任务quality/reviews，
只按实际终态/覆盖/处置读回；本设计补盲不冒未来生产执行审查。
不重复非法请求，不换host/不伪同家族异源，保unavailable及原ref/恢复条件。

[自动作业与外发](../../../skills/backend-testing/SKILL.md#自动作业与对外传输)两问均否：
没有无人逐步调用的新触发，也没有新让字节出本进程/本机/本仓的运行入口。
真实diff仅两MD，由独立审查者据原件读回边界；若实际越出则补原行为验证。
当前仅证设计读取/公开草稿保存，未证生产实际处理/外发/接收侧业务读回。
未来拒绝什么/接收者拿到什么由独立业务执行者原件证明，不从发送侧/exit0推断。

## 下一消费者拿什么继续？

阶段主会话/原材料作者拿类型、实读集、双端差异、影响与恢复点继续同任务修复。
两层文件审与分析各保身份，接口缺全文只报已核声明范围。
P19只消费最终两MD、首判/坏例/完整前后和旧consumer原件及缺口，不补首判。
当前卡交真index行、独立设计质量和首卡回读，未来生产证据仍planned。
设计侧不另发单元复盘，切法/被否候选随六项交执行侧并入同一Phase单元记录。

## 设计必须逐条有源（唯一判据）

保留增量须回本卡真实需求，产品原则只作约束，无源增量不设计。

| 本卡产出 | 原需 | 删除损失 | 结论 |
| --- | --- | --- | --- |
| type/stage取材、块A/覆盖/总结适配 | N-016；seq3141；包十二D-7 | 普通/规划仍被Phase模板漏查 | 保留 |
| 原六类/判词/块/consumer保全 | N-010/N-016 | 表达减掉原义或报告失读 | 保留 |
| 同文件中文顺序与全文隔离消费 | N-010；seq753/1808 | 下一位仍拼顺序且无保全依据 | 保留 |
| packet-lens同步 | N-016 | file_only仍给错材料 | 保留 |
| 三类/缺task/consumer独立首判 | N-016；父任务七 | 只改文字仍可假称有效 | 保留 |
| 复用已知、只核差异与定向修复 | N-013；seq2404 | 重做判断、误省必要完整阅读 | 保留 |
| 新schema/分析器/公共节点/第二覆盖 | 无对应增量 | 删后不损本次原需 | 不建 |

F5不加门，F8复用入口，F10真实方法执行判语义，F11不建控制面。
反向三项本卡原需均在上表，文件审已由前卡承接，不代本卡分析。

## 机器字段（校验器用，人可跳过）

| 真实来源 | FR | 唯一AC | 本Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P12；N-016；恢复004原user3141；包十二D-7 | FR-ROUTE-026 | AC-ROUTE-014 | P13/T001 | ORACLE-ROUTE-014 |
| CARD-P11；N-010；恢复004原user753/1808；包十一最终决定 | FR-ROUTE-020 | AC-ROUTE-014 | P13/T001 | ORACLE-ROUTE-014 |
| CARD-P11；N-013；恢复001 model2397/user2404 | FR-ROUTE-023 | AC-ROUTE-014 | P13/T001 | ORACLE-ROUTE-014 |

CARD-P12/P11实际原件在本任务quality/evidence/decision-maker/p12和p11/card-human.md，
原需恢复在quality/evidence/build-plan/source-recovery/004、001具名事件，不造U或ADR。

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段十三 | P13 |
| 任务1 | T001 |
| 规格验收十四 | AC-ROUTE-014 |

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=62b836e01a38ca894d69afe9fa4b3ae781841ee4ba565bc1840174f046f25334
- **依赖**：P3、P9、P10
- **消费者**：阶段主会话与原材料作者、P19最终汇合及未来三类型分析执行者和独立接手者
- **gate_cmd**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/spec-analyze-classes.test.mjs -t 'analyze and step eleven|all six original|step eleven selects'
- **oracle**：ORACLE-ROUTE-014
- **evidence_path**：planned: quality/evidence/build-code/P13/semantic-verdict.md；实际appendref未来执行时交回
- **STOP**：缺源/正文仅停对应语义面回原提供者；type/来源不符交lead；方法错回同一开发，consumer失读撤本卡受损hunk保原错，不改冻结断言或历史。
- **覆盖 AC**：AC-ROUTE-014
- **Done**：前置（不作完成条件）：真实供件/方法可读；完成条件（只写效果）：本Phase独立首判三类型完整分析、坏例、相配前后全文/旧consumer，有效finding处置；当前仅设计，生产未执行和生产执行异源未派真实披露。
