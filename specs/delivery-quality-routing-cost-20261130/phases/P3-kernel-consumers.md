# Phase P3 — 现四类单元按新规交付，改卡不再追签

本卡供内核维护者、当前四类单元作者和独立验收者使用。
读完先定位真实读写口，再用原始输入完成业务交付和错误对照。
全局目标与产品判据只读[当前规格](../spec.md#实现设计全局权威)。
本卡描述未来实施；本轮只完成计划，未实施或取得业务通过。

## 哪些节必须写，哪些可以省？

本卡保留全部必填节；唯一末验由规格阶段十九承接。

| 节 | 状态 | 内容或理由 |
| --- | --- | --- |
| 交付、验收、依据、源与删除测试 | written | 四支当次消费、旧指纹退役与唯一来源 |
| 前置、逐文件责任、验证与任务卡 | written | 已核符号、真实输入、串行写主与正反用例 |
| 派发预算与机器字段 | written | 一张连续任务及独立判断边界 |
| 验收Phase才能做的检查 | not-applicable | 本卡只首判规格验收三，末段另聚合 |
| UI六项 | not-applicable | 不读或驱动页面，不改组件、路由或样式 |

精确路径、原始引文、命令、机器标题与字段保原字，是写作例外。
卡指纹指把审查结论绑到被审卡字节的摘要。
原件完整性摘要和索引写入集摘要用途不同，仍保留。

## 这一 Phase 交出什么？

当前四类单元按同一版规则实际交付，改卡后无需审查者补指纹。
现在R6/R9、角色协议、四入口和四技能各有相反要求。
只加新条款，旧的十一格通用义务、延迟贴卡和追签仍会被执行。
本阶段一并改权威、最小消费者和真实摘要读写口。

为什么这条能解决：新规则必须走到实际业务产物与下游读回，
并把当前卡摘要的直接比较和间接比较一起退役。
对应原问题与FR见文末追踪；通过和失败仍只由规格验收三定义。

一张任务承担同一结果的连续步骤，不按内核、脚本和测试横切。
这些中间层都不能单独证明四类单元已按新规交付。
选中复用现有技能、模板、校验器和登记表，同批替换相反义务。
被否方案是只加R10、只换版本，等待后续阶段迁消费者。
它省眼前改动，却会让本阶段无法证明四支当次交付。
另一方案是加通用交付对象和校验平台；现入口足够，维护代价无源。

### 先读哪个符号，第一处改哪里？

先读[validate-card](../../../skills/decision-maker/scripts/validate-card.mjs)的
validateCard({cardPath, bind, packageDir})，沿status的bind调用回读。
再读[阶段检查器](../../../tools/cli/check-stage-steps.mjs)的coldReadGaps、
fiveMaterialDeclarationGaps、reviewIdentity和versionedReviewGaps。
首改是[内核](../../../skills/unit-kernel/SKILL.md)条款表与版本行。
先留当前基线和目标失败原件，再动生产规则；不能先改后取基线。

### 共用规则在哪里定义？

规则仍只在现内核定义；当前真实头已是v1.4.0，与AC003/Gate的既定目标同版。
本卡动作是补齐此版既定规则与四入口真实消费，不再把“升到v1.4.0”冒新动作，
也不把已同号冒迁移完成。当前仍只有R1–R9；R6/R9相反义务与缺R10–R12
是本阶段原待实现项，非另改AC/Gate的理由；不自改v1.5或增升版例外。
按现R4核实际正文、四处同版与条号消费，保同号但仍走旧义务的不通过反例。
R1至R9条号不重排，R10/R11/R12追加，不改成第二套规则表。
R6明确十一格与十项是decision-maker的包级业务格式。
原字段字典的三卡字段精度仍保留，任务卡不被扩成十一格。

R9保留七节总结的人读目的、写法与发送责任。
七节内容并入R10的聊天交付，不要求另交第四份总结卡。
首贴早于派审，七节中“审查与修复”据实写待回件，不能先填未发生的发现。
本单元作者收齐实际意见后，在同一交付上下文补真实发现、四态处置与修法原ref；
若结果为空或不可用也保原事实。首贴与审后更新均可读，均不新增逐卡用户确认。
Phase设计当场展示方案并交审查、Phase与索引，不等代码执行才贴。
设计与执行合起来的单元复盘仍由run-phase收尾记同一条。
即时交方案与晚些时候合并复盘是两个动作，不能互相替代。

R10的唯一正文锚为「单元交付三件」。
三件是实际聊天方案卡、独立审查原件、本单元完整业务产物。
先完成必要自检和真实聊天展示，再同批派独立审查。
作者保原发现，修有效阻塞，交业务件和真实消费者读回。
贴卡无需逐卡确认；方向、地图、最终阶段及物理授权的真确认仍保。

N-013确认的三条提速同批落实：已知不重做、同源异源可用时并行、
设计只写新增差异。已定方向/原研究/原答直接有源复用，不再重查重比；
真正新增未定才补相应调研与选择。差异写作不减完整业务件、必需判断，
也不把未来整法对照缩成只读diff。两审都在自检/聊天后拿同版完整材料，
父作者同批派发，不等同源结论才开异源；角色独立与原十一问不减。
任一路不可用保其真实尝试/覆盖和恢复，不用另一方代签或假造并行。

R11的唯一正文锚为「收窄阶段正文」。
阶段入口保四项：派谁、按什么走、何时停、阶段末如何收。
共用正文归内核；本地业务步骤、阶段职责及旧锚正文仍有内容。
本阶段只做必要接线，build-code全文搬迁由后续原owner负责。

R12的唯一正文锚为「审查结论与卡修订」。
有效审查成立后，普通改卡不让原审查者更新摘要或重答整套问题。
取消reviewed_card_sha256必填、同卡节摘要比对和据此自动追签。
严重发现按R1既有定向复验，不借取消指纹免除修复证据。
签名、独立性、来源和原件不足仍保具名缺口，不冒通过。

内核集中现三处复制的共用上下文与四项角色动作、八类影响面。
设计类单元由一个执行父上下文继续研究、取舍、设计与落卡。
原先分开的调研、设计角色描述改为职责，不再强制两位作者。
审查独立，代码开发/审查/测试的三职责和八执行锚仍保留。
同步清理内核决策流水线第2步的硬三候选：复用已定事实，仅对真正未定轴取舍，
有意义的被否替代与理由仍保；第4步认真实可读聊天展示，不以用户逐卡回话作前提，
真用户输入、方向/地图/最终确认仍只认原答。R8和复杂档“三角色”同步写成职责，
同一设计父上下文依次履行调研/设计，不能以职责不同强拆两位作者；独立审不兼写。

新增通用pointer-index只作概念导航，原规则正文仍归现有唯一作者。
批次二D07原答与包十一design第十节已定四列与概念，不能漏供件。
它不同于catalog/bundle/manifest的真实登记，不替代这些源。
共用规则指内核；真实业务入口、模板与脚本仍留可执行路径。
把这些实际办事依赖一律改成概念索引，会让作者找不到下一动作。
索引只收“按什么标准做”的导航，不收真实调用入口和模板脚本。

### 四位当前作者交出的第三件各是什么？

决策作者交本包决定记录十项，交包级真实原答和可读原件。
任务作者沿当前build-prd在同一稿PRD展开任务节。
该节含六字段、四行验收、五列地图与决定覆盖表。
地图真实确认与同一作者限制保留；这里只首判旧入口三件统一，
不承接N-014独立task最终文件链，不能以本任务节声称该形状兑现。
P9/T001建立spec-task/任务模板，P9/T002交新planning的整体PRD、
每task具名文件和覆盖，并负责相关模板/PRD边界迁移；P12承接文件审。
本P3不扩新planning链，也不擅删必须兼容的旧入口任务节。

计划作者交完整独立Phase卡和纯指针索引。
独立首卡回读另留原件，不能用普通审查报告代替。
代码作者交当前Phase真实diff、捕获测试、findings逐项处置。
代码执行不重做调研或设计，不把代码结果套成决策包十项。
以上就是现四支；未来spec-maker由规格阶段十建立。

### 哪些指纹读写口一起退役？

直接校验只撤卡版本约束，原件自身完整性仍逐件核。
validateCard保卡形、验收内容、原件可读、agent/dispatched_at、
origin来源、调用身份、审查者不等作者及真实原答匹配。
冷读和对抗允许同一报告的两栏，研究和设计仍有真实原件。
不把四个角色标签当成四位执行者或四个不同文件。
status继续用bind做原件核查；无卡、缺署名、假原答仍失败。
--bind、--version、现有返回结构与公共参数不新增、不改名。
cardVersion可作信息，不再据它使有效审查失效。

阶段检查器的读口按现有level/source边界窄改，保轻档同输入行为。
coldReadGaps取消「卡摘要缺失、当前不等、改字必须再读」义务。
它仍读实际本包卡节、独立读者、有效回答及冷读原件完整性。
fiveMaterialDeclarationGaps取消五类都必须写卡节摘要及一致要求。
任务、包、批次、正确卡原件锚、真实答复和每类原件仍须核。
versionedReviewGaps不再读指纹决定现卡有效性或触发下一轮。
保独立身份、真实轮次来源、回答、阻塞与R1允许的定向复验。

chatReceiptOk的聊天原件自身摘要与展示事实保留。
不得因后来卡变字，就把已真实发生的展示或有效审查改成未取得。
只解开非轻档对当前卡节字节相等的间接要求。
清单来源摘要、命令回执、文件完整性与索引写集摘要都保留。

cold-read/adversarial/card模板删必填指纹和改卡追签说明。
旧材料有该字段可照常只读，不靠保关键词换语义欺骗冻结测试。
dispatch生成的brief也不再说机器判断卡版本。
其执行者brief取消硬三个候选，已知事实复用、只对未定轴取舍。
先研究事实再设计，不能一句要求研究给方案、下一句又禁止。
真实生成仍是执行者、同源审查、异源三份brief，不等于三位作者。

### 通用概念索引怎样供下一位直接读取？

未来新增skills/unit-kernel/references/pointer-index.md，仅四列导航。
列名逐字为「概念名」「权威文件与节名」「什么时候读」「谁是 owner」。
来源为批次二D07原答及包十一design第十节，不新增规则正文权威。
原十三概念保名，旧名称只作导航名，内容按当前真实标准定位。
例如“简洁三问”现正文已有四阶梯及其它问题，不据旧名删现规则。
P6已提出真实“规格写法”读者，补该导航行，不以历史十三作数量门。
该导航增量来源为N-005/FR-ROUTE-015、原seq592第5条与CARD-P3，
仅供P6/T001/验收六读取现标准，不在本阶段代签该验收。
P6已明确保post-cohort-specification-contract与artifact-responsibility
两个现alias，指同一中文职责正文，不另复制英文旧规则。
P7实际读取的“阶段卡写法”也是技术派生行，不冒原十三项。
其源为N-007/FR-ROUTE-017、原seq592第7条及包三D-3/D-4，
仅给P7/T001/验收七供现标准，不在本阶段代签该验收。
P7已确认保post-cohort-authoring-contract与task-graph-与-tracer-bullet
两个现alias，直达spec-plan唯一中文实质正文，不扩其两MD写集。
以下是已读现源的输入，未来落盘须按当时当前正文复核，不能指未来空节。

| 概念名 | 权威文件与节名 | 什么时候读 | 谁是 owner |
| --- | --- | --- | --- |
| 材料写作形状 | skills/material-writing/SKILL.md#材料写作标准唯一 | 写材料与自检前 | material-writing原方法维护者 |
| 技能写作规范 | skills/spec-specify/SKILL.md#技能写作规范wr001 | 写技能动作与判断前 | spec-specify原方法维护者 |
| 交接方法 | skills/stage-handoff/SKILL.md#信息来源、#回读结果、#结束条件与边界 | 发布或读取真实交接时 | stage-handoff原方法维护者 |
| 简洁三问 | skills/simplicity-guard/SKILL.md#四阶梯决策树、#packet-lens-contract | 新增机制、改共享路径前 | simplicity-guard原方法维护者 |
| 收尾与执行步骤 | skills/run-phase/SKILL.md#流程调研与设计不适用、#收尾单元复盘记录 | 执行Phase和收尾时 | run-phase原方法维护者 |
| 编号与来源写法 | skills/decision-log/SKILL.md#编号写作规则、#来源与未决问题写法 | 写决定编号和来源时 | decision-log原方法维护者 |
| 自动作业与对外传输 | skills/backend-testing/SKILL.md#自动作业与对外传输 | 自动执行或传出数据前 | backend-testing原方法维护者 |
| 复盘与单元记录 | skills/stage-reflection/SKILL.md#单元模式单元复盘记录 | 单元完成时 | stage-reflection原方法维护者 |
| 经验归口与同步 | skills/norm-sync/SKILL.md#触发与路由、#交回与验证 | 变化独立验证后同步时 | norm-sync原方法维护者 |
| 领域术语与 ADR | skills/grill-with-docs/SKILL.md#domain-awareness、#offer-adrs-sparingly | 遇领域词或不可逆决定时 | grill-with-docs原方法维护者 |
| 缺陷诊断 | skills/diagnosing-bugs/SKILL.md#1-建立反馈回路 | 故障复现与定位前 | diagnosing-bugs原方法维护者 |
| 代码波及面 | skills/knowledge-graph/SKILL.md#查询先找知识再定向读源 | 查当前调用及影响面时 | knowledge-graph原方法维护者 |
| 测试路线选择 | skills/test-routing-advisor/SKILL.md#判类 | 为当前变更声明测试路线时 | test-routing-advisor原方法维护者 |
| 规格写法 | skills/spec-specify/SKILL.md#post-cohort-specification-contract、#artifact-responsibility | 计划作者扩展全局规格前 | spec-specify原方法维护者 |
| 阶段卡写法 | skills/spec-plan/SKILL.md#post-cohort-authoring-contract、#task-graph-与-tracer-bullet | 阶段作者按独立结果切任务并写完整Phase前 | spec-plan原方法维护者 |

索引读取者沿概念名直达现原节，不能只命中catalog元数据算可用。
独立读者用“技能写作规范/规格写法/阶段卡写法”定位原标准，
指出首个实际动作；原十三概念和新增两行均按现消费者核用途。
把任一目标改成不存在的锚，或只留空标题，必须判这条导航不可用。
结果纳入同一次四支消费者观察，预计导航读回另留appendRecord原件。
目标路径/锚未取得记unknown与原owner，不用将来文件或复制正文补洞。

现unit-kernel bundle加该文件，move-map登记职责/consumer/owner/删除条件。
删除条件为全部现标准引用已由经验证的另一单一导航承接且读者迁完，
由内核维护者同批退bundle/登记；历史原件只读保，不自动删旧引用。
不把索引标准全文注入所有步骤，不改runtime解析或新建validator。
现unit-kernel-wiring契约只增导航正常读回与无效锚/空正文坏例。
机器定位不能替独立读者判断“这条概念是否真指所需标准”。

## 开工就绪表

本表只列本阶段增量，按现模板五列供build-code第一步读取。
机器项均为单个argv只读命令，期望为整数0；不经shell或解释器执行串。
原356—359的test -r退出0但空stdout，现runtime拒其作为成功就绪观察。
旧原件与028当时结论不回写；本轮543—546改为同四目标的shasum实际输出。
当前仅证读取到目标内容并输出身份，不证语义、runner收集或未来开工就绪。
这些sha不用于审查卡版本有效性、改卡追签或业务推进许可。
未来开工时由T001原writer用同一入口复跑并保真实capture返回ref。
全局通用环境项仍归规格，不在此复制；人判项维持未核实，不冒完成。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| shasum -a 256 /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json | 0 | quality/tests/2026-11-30-543-bp-p3-sha-ready-source-d22.json及.output；当前仅证可读，未来复跑ref由capture返回 | 机器 | T001原writer；缺源回原恢复owner，lead派发前指定人 |
| shasum -a 256 skills/unit-kernel/SKILL.md | 0 | quality/tests/2026-11-30-544-bp-p3-sha-ready-current-kernel.json及.output；不证明新版内核已实施 | 机器 | T001原writer；缺方法回内核维护者 |
| shasum -a 256 skills/unit-kernel/references/review-protocol.md | 0 | quality/tests/2026-11-30-545-bp-p3-sha-ready-review-protocol.json及.output；不证明规则冲突已消除 | 机器 | T001原writer；缺原协议回内核维护者 |
| shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs | 0 | quality/tests/2026-11-30-546-bp-p3-sha-ready-local-vitest.json及.output；只证runner文件可读，不证明依赖/语法/收集或目标通过 | 机器 | T001原writer；路径变化回现测试环境owner，不自动安装 |
| 人工核P2/T001实际交回的一致组、当前入口/checker与本卡共享先后 | 未核实；取得P2/T001真实当前字节作before后再动本阶段依赖面 | 现P2设计交回quality/evidence/build-plan/phase-design/P2/2026-11-30-010-p2-design-handback.md只证设计；planned: 未来真实生产交回ref由P2/T001原writer提供，尚未取得 | 人判 | lead在build-code派发前指定P2/T001/T001原writer，缺哪件回该原提供者 |
| 人工核本卡四支业务输入及真答适用范围、作者与下游安排 | 未核实；旧地图只按原同输入重放，或实际新地图有对应真答，不能借旧确认冒新确认 | 本卡四支输入协议所指原问答/旧地图真答/归档验收输入；planned: 未来本次实际消费ref由执行父代理给出，不预造业务产物 | 人判 | T001执行父代理及独立测试者；lead派发前指定 |
| 人工核225原语法失败、导入窄修保留面及T001先交P8后写顺序 | 未核实；目前重复导入仍在，按任务内setup窄修，不把修后成功件当开工前已有 | 现quality/tests/2026-11-30-225-p8-test-plan-syntax-probe.json及.output、P3原审025定向原件；未来修后语法/实际收集ref未产生 | 人判 | T001原writer先修导入保原断言，独立测试者核范围，P8再接当前字节 |

矩阵不要求开工前已有pointer-index、新版内核、四支新业务或consumer-results。
这些是本任务要创建与验证的结果，当前evidence_path仍为planned。
四支完整业务、目标RED/GREEN、坏来源拒绝与轻档同输入验收仍在下节执行。
225的语法失败仍保setup原错，不能冒目标RED；node --check只证语法前提。
若机器只读项失败，保原错并只停依赖该物的面，回表内原owner恢复。
未核实的人判、异源缺口与尚未生成的产物，不伪装为就绪或产品通过。

## 这一 Phase 怎么验收？

独立测试者按[规格验收三](../spec.md#验收-3共用新规被现四支当次使用)首判。
本卡只安排观察协议，不复制第二份产品判据。
其中四支本阶段被改方法各有相配完整旧/新结果，按后文同组协议消费，
不把只有新版四件或只有内核代码pair当全部方法均已对照。
当前是可直接安排的命令级与独立人读工作，没有服务和UI资源。
规格约35活动分钟的人读估算用于四支结果判断，不是停手期限。
另计目标基线与反例约15分钟、并行准备约10分钟、重验预留10分钟。
计划串并行总额约70活动分钟；非实测，不冒历史预算或实际成本。
审查、用户答复和环境纯等待各自记录，不按轮次或时长终止授权。
四类业务生产时间另记实际执行，不把估算冒真成本。
下述补齐旧侧的成本另算：决策/任务/计划旧法完整业务各估20/20/25
活动分钟，共65；独立者成对消费另估15，匹配方法组冻结/核实际路径
与输入另估25。若现完整after可依下述条件复用，新增约105活动分钟；
若after不匹配最终P3，重做受影响支的新侧另按20/20/25估，不默认全重跑。
代码两主体仍各完整做同一真实T001，成本是两次实际T001完整执行耗时，
当前T001未实施故该数unknown，由未来执行父与两侧ctx按实际动作留证；
它不包含在上述105或原70里，不用估算冒已有实测、也不隐藏成一次主W生产。
这些是资源安排而非次数/时长停止门；并发仅影响墙钟，活动账不虚减。

### 验收1：四类单元当次完整交付的读取入口

以下六件只定位原验法；业务正文仍在后面的四支输入与独立消费协议。

- **怎么验**：按本卡现节指针执行四支真实业务、旧新完整内核同主体消费与独立下游读回：`specs/delivery-quality-routing-cost-20261130/phases/P3-kernel-consumers.md#怎样证明当前四支确实交付`；不拿版本/清单代实际产物。
- **测试数据从哪来**：同一原输入协议给恢复原题/真答、旧地图真实答复、归档首卡输入与本T001实际diff；历史完成答案不交给新作者，旧确认不冒新确认。
- **怎样算通过**：仍由`specs/delivery-quality-routing-cost-20261130/spec.md#验收-3共用新规被现四支当次使用`及前述协议首判；四支完整业务、真实三件和下一位能继续均有独立原答，且各方法旧新两侧在同真实输入/起点与相配完整版本下真实执行，由非两侧作者的独立判者消费完整动作/产物；缺一侧、只有after/主W结果或未实际执行均不通过，完整配对仍沿本卡原同组协议。
- **证据是哪一份**：planned: `quality/evidence/build-code/P3/consumer-results.md`对应未来appendRecord实际ref，附各输入/业务件/聊天/审查/下游读回，以及各方法两侧完整版本/起点/实际动作/产物与独立比较判词；当前尚未执行或生成，不当现证据。
- **谁判**：未参与本次实现的独立测试者与真实下游读者；lead在未来派发前指定实际人，作者不自签。
- **什么条件停手**：反例为只改版本、只交清单、没有业务件或真实下游、缺完整before/after/独立比较或只见主W结果；记相应面incomplete并回原提供者补，缺输入只停依赖面，保原失败。

### 验收2：改卡不追签与坏来源拒绝的读取入口

以下六件指向本卡原目标case与同判定器；没有新增测试或放宽拒绝面。

- **怎么验**：按`specs/delivery-quality-routing-cost-20261130/phases/P3-kernel-consumers.md#怎样证明改卡不追签坏来源仍被拒`先取合法独立审查，改变卡解释字/去指纹/同报告两栏，再走validate/status/阶段reader/aggregate；原Vitest配对命令与窄TCR保原节。
- **测试数据从哪来**：原受控真包与现夹具；原225重复导入先在任务内窄修保绑定和原断言，convergence scratch先隔离；setup失败不冒目标RED。
- **怎样算通过**：同`specs/delivery-quality-routing-cost-20261130/phases/P3-kernel-consumers.md#怎样证明改卡不追签坏来源仍被拒`判定器，合法审后普通改字可用；缺身份、假原答、错包、坏原件仍具名拒绝，轻档同输入保持；命令0不能替四支语义首判。
- **证据是哪一份**：未来目标RED/GREEN的`quality/tests/`真实日期编号capture及planned `quality/evidence/build-code/P3/consumer-results.md`；当前均未取得，原225只证setup失败。
- **谁判**：未参与本次实现的独立测试者核原case与原输出，真实下游读者核业务；原作者只修不判自己。
- **什么条件停手**：反例去署名/假真答反而绿、间接reader仍追签或轻档变义；停受影响hunk回T001原writer，保P2/T001与他人字节和全部失败，按原恢复协议修复。

现六件声明的只读读取入口如下，不执行被指的业务或目标测试：

~~~sh
node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P3-kernel-consumers.md --spec=specs/delivery-quality-routing-cost-20261130/spec.md --json
~~~

该reader应读到上面两项而非0 rows；声明可读不是AC业务或目标GREEN。
Phase原结构gate仍为unit-kernel-wiring，Task原行为gate仍为既有Vitest命令。

### 怎样证明当前四支确实交付？

用仓内原真输入执行真实业务，不能只返回产物清单。
数据来源和规模固定为下面四件；历史已完答案不交给新执行者。
输入提供者是本阶段执行父代理，生产者各自按当前技能工作。
单元名、材料引用、真实派发和展示ref沿现claim/capture/appendRecord保存。

决策输入取本任务恢复原题文件004的seq592及原答文件002，
并读文件001的seq2404、文件003的seq2787/3927。
仅给原题、真答、当前已定范围和方法，不给包十design/card/handoff。
新作者从已定范围完成一个最小真实包，交十项与真实聊天方案。
下游计划读者实际打开这次十项和原答，写出可开始的首动作。

本例只首判旧build-prd适用支的三件消费，不首判N-014新增独立任务文件链。
任务输入取旧改革任务真实presented-task-map中任务七，
map-questions-and-replies的原题与真答，以及同任务决定原话。
完整原地图和任务背景保留；归档PRD任务七只供观察者核来源，
不能把现成任务节给新作者作答案。
同一作者按当前task-maker/spec-prd交新PRD任务节、地图和覆盖表。
下游计划读者依真实任务节说出输入、独立结果、四行验法和依赖。
真实地图答复仅证明历史选择，不伪称用户确认这次新稿。

计划输入取归档delivery-quality-plan-20261123/spec.md，
目标取原验收四的公开首卡与缺供件结果，不给其已完成Phase答案。
作者交新完整Phase、索引和独立回读。
执行读者依新卡找首读、首改、目标失败与恢复，实跑一条声明命令。
不得只套四块模板、用本P3答案或只交大纲来代业务件。

代码输入取本阶段真实T001卡、当前规格和前序交回状态。
真实run-phase执行本阶段获授权改动，交自己的实际diff、测试和处置。
独立测试者和审查者消费该次真实代码与原件，不让作者自签通过。
它按原八执行锚走；这条消费不另开研究或设计，不造演示代码。

上述样本均在本阶段最后变更后、交回前完成。
独立判断写入预计原件quality/evidence/build-code/P3/consumer-results.md，
每支附输入、业务件、聊天ref、审查原件、下游实际读取和未验证面。
该文件由现appendRecord生成日期编号原件，实际ref回填执行事实。
现在尚未生成，不能把预计路径当已有证据。
缺真实下游或业务件记incomplete并写谁补，不能由版本一致代通过。
根本没做：只改四条版本、贴了规则却没产业务件——判不通过。

#### 同一真实T001怎样取得旧新完整内核的消费结果？

以下元对照只由外层独立方法测试组织者安排一次：原两主体各自执行真实T001的
业务目标与行为验收，完整动作/29边界/冻结评分/审查测试不削减。侧停点不再递归
派发本元组，也不在侧内重开另外三case的元对照；各侧交完整业务结果或真实停点后，
由外层判者一次消费本组和原四case比较，才判主T001整阶段完成条件。不是换小样本、
删pair或拿主W结果替独立after；侧未拿到外层比较判词时不得冒整阶段已完成。

原007的model1801只是十二技能题面，真user1808要求每技能两子代理
分别执行改前/改后版本；METHOD-01只缺本内核这组具体实操，不是其它
十三方法全缺。本节补本T001首判，后段在新内核交回后取before不能倒补。

比较主体固定用上面已列的真实T001执行输入。lead在未来派发前具名
原独立方法测试组织者、旧侧执行ctx、新侧执行ctx及未参与两侧写作的判者。
两执行ctx都未参与本方法写作、不继承实施作者上下文，互不看对方产物；
各只得到本侧完整方法组、同一份真实输入与相同允许写边界。
同Task标题或同卡还不够：产品起点必须是全部前写者实际交回后、
本T001首改前同一代码内容的两份相同副本，包含实际未提交的相关字节。
两侧用同版已批准T001卡/真答、目标、原29写集、冻结评分及相同资源约束，
不给主W已完成diff、修后业务件或对方答案作现成结果。

方法与产品分两个实际根，组织者在原生证据逐路径说明，不新建映射机制：

| 实物 | 旧侧取得什么 | 新侧取得什么 |
| --- | --- | --- |
| 方法全文 | 前写真实交回后、本T001首改前的skills/unit-kernel/SKILL.md全文 | 本T001最终skills/unit-kernel/SKILL.md全文，非只读新增条款或diff |
| 必要方法组 | 同期review-protocol、unit-fields等实际被读依赖，四现技能与make-decision/build-prd/build-plan/build-code真实caller，所用模板和validate/status/dispatch/check-stage等程序 | 本T001最终相配的同逻辑路径全文；新增导航仅在新侧，不能假造旧侧已有 |
| 业务副本 | 同一前写交回的真实代码起点，可写其私有副本中原T001允许的29集 | 从完全相同代码内容另起私有副本，目标与约束相同；不是复制主W完成结果 |

原提供者把每侧实际方法根、依赖、调用链与逻辑路径逐一对应，原件保全文
与实际读取/执行路径；不以165b422或单一HEAD替当前前写交回的整组字节。
四现caller作为实际适用点核所读根，不要求四文件各复制一遍整个项目。
读方法/模板/审查消费程序必须落本侧方法组；产品演示与目标测试落本侧
业务副本。若同名路径兼任两者，分别标明这次调用读哪一根，不能静默混组、
让旧方法跳新正文，或用覆盖产品/元数据来凑相配；现入口若无法合法装配，
回原提供者核实际支持与恢复条件，只停该面，不发明接口/包装器绕过。
fa679只读测试的WORKFLOWHUB_T003_SOURCE_ROOT须指本侧实际业务副本，
不能误指方法根、旧main或另一侧；该评分及依赖禁写协议沿原节落实。

两个ctx各自实际读完本侧内核全文及必读依赖，按真实T001已定任务判断
适用流水线，记录所读路径和到达动作。完整是适用动作真实完成：代码侧
从真实目标失败、最薄公开演示到独立审查/测试、发现处置、交付与恢复，
逐项实际做，不只说照章、不只返回清单或对照条文。原已定设计作真输入，
run-phase不重开调研设计；全文中的决策流水线及四caller未触发分支写具体
适用理由，由独立判者核，不能用笼统不适用跳过已触发规则。
各侧按本侧内核要求安排真实角色与消费，保完整业务产物、自己实际diff、
原测试全输出、聊天交付、审查/测试原件、发现处置及真实下游使用结果。
每侧只有该ctx/其原职责执行者写自己的允许副本；主生产W仍由T001原
开发者唯一写。不得直接用主W生产执行或一份after产物冒两侧执行。

before本来失败照录，不为其变绿修改metadata、Scope、评分或虚补能力。
225导入/setup、缺依赖、路径组不相配分别留原错，恢复相应版本供件后续
受影响面；不当内核质量差或目标RED。旧版不支持的新版能力单列新侧，
不要求旧版做不到的新事来造输；原来可用与轻档同输入边界继续原验法。

两侧独立完成/明确停点后，原consumer-results的独立判者再实际消费两侧：
打开完整产物和所有实际动作原件，在各自业务副本按原公开验法核结果，
并依各自交付实际找到下一步与失败恢复；核是否漏步、靠猜、代签、丢原件，
及原署名/真答/原件完整性/轻档回归边界。不能只核字数、版本或两张表。
原验收/原冻结评分不变，逐侧写实际完成与失败/缺面，比较仅覆盖两版
共同支持的真实范围；同组多文件变化只解释组效果，不称单文件因果。

两侧方法全文与相配路径、相同初始内容的实物引用、各侧完整产物/命令/
独立消费及比较判词，均由现capture/appendRecord留日期编号原件，汇入
原quality/evidence/build-code/P3/consumer-results.md对应实际ref，不建账本。
当前均未执行；缺哪份就记缺面、原提供者与恢复条件，不能用新侧已交的
四业务或P19汇总倒填旧侧。原四支新版交付仍做，不代替本内核配对；
本配对也不冒后续四caller各自全文改写的首判；本P3最小改动的各完整
caller方法仍按下一节取得其旧/新结果。未取得两侧真实消费，
相应方法质量比较维持incomplete，不由结构命令绿替代。

#### 本P3改过的四caller怎样各有完整旧新结果？

源为真user1808和规格全局验证策略；只用上文已定四真实case，
不新增业务、四套完整项目、单文件因果试验或评分。
T001执行父在各文件本阶段首hunk前取前写者交回的完整方法/依赖一致组，
after取T001全部hunk结束后的本P3最终完整方法组；两侧都含各自全内核、
真实caller全文、规则/模板/脚本和实际调用路径，不只给被改句或footer。
冻结引用/实际hash及每条命令的MethodRoot/业务SourceRoot随原件保存。
不能将P4/P7/P9/P16后写版本混入after，不借“都是新版”放过版本漂移。

| 被改方法 | 相同真实输入与业务起点 | before怎样执行 | after怎样取得 |
| --- | --- | --- | --- |
| decision-maker | 上述seq592及原题/真答、已定范围；相同未完成业务起稿 | 未写本方法的隔离执行ctx按旧完整方法交本包完整十项/聊天/原件；无已完成答案 | 上述新作者按本P3最终完整方法实际交完整同一业务；仅满足下述复用条件才复用 |
| task-maker（配套本侧spec-prd） | 上述任务七原地图/真答及相同起稿；不提供归档完成任务节 | 独立旧ctx从相同真实原输入完成本侧同稿PRD任务节/地图/覆盖，保同一作者、地图来源及原角色限制 | 上述新作者完成同样旧build-prd适用支业务；不以P9新task链代旧支持面 |
| phase-maker | 上述归档spec与原验收四目标，相同未完成计划起稿 | 独立旧ctx按本侧完整方法交完整Phase、索引、实际首卡/缺供件动作及独立回读原件 | 上述新作者交本P3最终方法同输入的完整产物；不能给任何一侧现成Phase答案 |
| run-phase（连同unit-kernel） | 同一真实T001卡及上节相同初始代码实物双副本 | 直接复用上节旧完整内核/真实run-phase方法的独立执行侧及全部业务，不另造项目 | 直接复用上节新完整内核/真实run-phase方法的独立执行侧；不能用主W作者的生产结果冒独立after |

每支的旧/新执行者均未写该支本次方法、上下文隔离且互不见对侧产物；
除run-phase已由上节双主体覆盖外，不把一人填四行当四种完整执行。
文档业务也取相同初始内容的各自副本，各侧执笔在本侧保持同一作者；
原身份、源答和审批字节不为旧侧过关改写。若输入含已有writer绑定，
由原提供者供该版本真实合法起点/持续writer执行，不能改metadata冒合法；
暂取不到就保该支缺面、原提供者和恢复条件，其它安全面继续。

复用after仅限独立者确已完整执行上文同一真实业务：原始输入与业务起点
可核同源、方法/配套全部恰本P3最终版本、有完整业务物/实际动作/聊天/
原审查与真实下游消费，且没有看before答案。只“有文件”、主生产结果、
未完成的新侧或后段方法均不可复用。当前上述业务与旧新消费仍均未执行；
此为复用条件，不把未来计划冒当前已有after。缺一项只重做该支新侧，
不因普通改卡触发新正常审，也不改既有评分/真答/Scope来造before成功。

旧方法真实失败保其结果；缺依赖/导入/setup不当方法差或目标RED，
原输入若超旧支持面则只在新增侧判该能力，不能为旧侧补造新链。
原consumer-results独立判者实际打开每支两侧完整业务物与动作原件，
按其职责核漏步、靠猜、顺序、输出、恢复与真实下游，再给各支具体比较。
只见十项/任务节/Phase/diff的数量不够；看不出方法实际执行则该支未执行。
同组多文件变化只解释组效果，不冒某单caller净因果；不冒后段全文改写首判。
每支before、after及独立结果缺任一项即其方法比较incomplete，
四支均到位才把本P3方法消费完整计入完成；不是只凭kernel一组放过其它三支。

资源沿原四输入提供者、T001执行父、原独立测试/判者与隔离执行ctx；
原Node/node:test/Vitest、真实已恢复原问答、合法同稿起点、前序方法组、
ReadonlyInputDNT相配只读供件与授权副本缺哪份，点名原提供者补对应面。
缺真实输入/writer/最终配套或独立after只停该支；不启服务/浏览器/宿主，
不回写历史metadata、不等P19倒填，不加台账、门或用户确认。
所有输入/完整方法版本、实际业务动作与两侧产物仍归原consumer-results，
现capture/appendRecord保实际日期编号ref，沿原独立判断闭合。

#### 两路可用时怎样验提速而不减判断？

除下述共同三条，还沿原efficiency-r2第2/3节核逐支去重与禁止误并行；
该原件在任务库quality/evidence/decision-log-refs/2026-11-30-efficiency-r2.md，
包十brief87–93亦有同文承接。此处不把历史包编号当本计划Phase编号。

| 技能 | 本P3原四case核的具体去重/等待 | 后续全文归属 |
| --- | --- | --- |
| decision-maker | 核brief已有清单，不重复make-decision前序已完成的同包调研；只查未覆盖或有新反证部分 | P4 |
| phase-maker | 同源角色一次读取本卡后另交首卡回读，不再另派一个人重读同卡；按当前R1保另件，不能拿普通审报告代回读 | P7 |
| task-maker | 地图对齐和可执行性两焦点各判各的；同源一份并排原件覆盖原完整问题，不再叠两份同义全套；各外源provider仍独立拿完整四材，不能拆半套或合并来源 | P9/P12 |
| run-phase | 开发就绪后按现build-code专业合同同批派独立审查与测试，不把逐条验收等待串在审查返回后；职责/原件仍独立 | P16 |
| spec-maker | 新增支没有旧重复读可删；P10从设计即按确认已知、补细节、写产物，不重新调研已确认范围；本P3不建第五case或冒该支已交 | P10创建、P11普通文件审 |

三项不可混作并行：卡未完成不审，先自检/聊天再派；同源与外源可同时发但
不能合并判断或读对方发现，各配置独立ctx保原；同一受影响hunk先修完后由
原独立测试者复测，run-phase不能修着又把旧字节测试冒修后结果。四支在现
适用动作处同批写明，后写者沿原分工保留，不恢复第二套数字预算。
在同一业务的既有旧新完整结果中逐支核读了什么、重复读/等待在哪里减少、
实际活动与等待起止/原ref及判断项是否完整；不另开对照或新计分器。当前基线
若本已做到，保“已成立/保持”与原事实，不人为造before重复读；缺实际读时或
不能证明提速就记该面未测，不倒推明显下降。只有真实减少浪费且判断项一个
不少才记该提速效果；来源缺失或资源差异造成的变快不冒去重收益，覆盖照实保。
只并行启动或估算105/70分钟均不算效果证明。

独立测试者在原四支真实消费中核三条N-013：作者引用了哪份已知原件、
真正新增差异是什么；同源/异源拿到相同版与相同完整四材料、各自独立判断。
两路实际可调用时，父作者在同批派两路，不以同源返回作异源前置。
保两路真实派发/开始/终止原件及全部判断，独立者看是否实际并发且没有
少问、少业务件、少独立视角；不拿字数或总时长当赢家，不新增计分器。
若一侧资源未到、不可用或起止不能证明并发，照实留该面未测/原因/owner，
不能补录时间、把排队冒并行、为凑并行再开第二次正常审或削减质量项。
这不改变原R1至多一次异源和失败零重试边界。
原设计对象的首次异源是后补，晚于原同源，该历史不能冒本新对象验法已跑。
真实判断和覆盖只认各自原件；本Phase未来交回前将本次消费事实及未测面
归同consumer-results，保缺口可继续修复，不把辅助回执当开工许可证。

### 怎样证明改卡不追签，坏来源仍被拒？

在受控临时真包先完成独立有效审查和原件保存，再只改卡的解释字。
不改审查报告、不更新reviewed_card_sha256，不伪造新派发。
同一对象分别走validate-card --bind、status --require-complete，
以及现阶段检查CLI与aggregate路径，读真实退出与报告。
去掉指纹字段、留过期字段都不得独自使有效审查失败。
冷读与对抗同份报告两栏应可读，审查者和设计者仍不同人。

对同一正常夹具分别去掉agent/dispatch身份、伪造答复来源、
改包号、使原件不可读或破坏原件自身摘要，必须保原具名拒绝。
另留严重finding未修样本，取消指纹不能变成审查质量通过。
轻档源文件逐字不改，现相同输入复跑原步骤与产物。
共享coldReadGaps/chatReceiptOk路径若改变轻档结果，停该hunk回修。

测试数据复用现decision-evidence、check-stage-steps、
convergence-defaults的夹具，目标变化通过窄测试变更请求修改。
decision-evidence-consumption现第8/1366行重复导入realpathSync，
P8独立225语法探针实际exit1，报Identifier已声明；这只是setup失败。
本T001未来原writer先在已申报测试文件内窄去重该导入，
保existsSync及realpathSync绑定，不改原断言、目标预期或业务夹具。
这项setup窄TCR沿225原错和当前两导入行，由原独立者核修复范围。
先运行`node --check tests/contract/decision-evidence-consumption.test.mjs`，
语法可收集后才运行原Vitest目标命令；setup成功不算目标GREEN。
交P8时附可收集字节与真实语法回执；P8再在其范围内加目标case。
语法仍坏就停该测试路径，回T001原writer修；其它安全设计继续。
convergence-defaults现TASK_ROOT硬指旧foundation任务，不能照跑写历史。
先在该已申报测试文件内把可再生scratch改用本次受控临时根，
沿现createTrackedTempDir与finally清理；保历史原件路径只读。
这只是夹具隔离修正，单列setup结果，不能当目标RED或行为修复。
测试者读本次原输出与各坏例，结论仍交上述独立效果记录。
命令capture下真实日期编号ref回填，未跑维持unavailable。
根本没做：只删readIdentity里的digest字段，其他读口仍强制——判失败。

## 为什么现在做，依据是什么？

现四支共同依赖同一内核，后续全文改写必须先拿到一致可用规则。
包十旧design把run-phase和工具退役留给后包，当前规格已明确前移。
旧handoff、旧指纹和行数字数目标只作历史，不能覆盖真答与当前验收。

原题/真答已实际读回，不把模型提案当用户回答。
恢复001区分seq2397题面和seq2404三项确认。
恢复002区分seq2633题面和seq2640的「一：A；二：A」。
恢复003区分seq3895提案和seq3927最终确认，seq2787取消指纹。
恢复005中seq2303说明要在聊天发卡，不要求逐卡确认。
真实D22取消版本绑定和回作者补摘要，保原审查结论。
包十research/design/handoff已读，现源码已逐链核，不沿旧缺口推迟。

## 开始前读什么？

先读真实前序交回，然后读原题、规则和源读写口。
本任务根为/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130。
下述task根均指此认证原件根，不能按归档任务或checkout路径替换。
旧改革输入根为/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-reform-20261121。
其quality/evidence/build-prd/presented-task-map.md、map-questions-and-replies.json
和human-confirmations/2026-11-22-001-build-prd-task-map-confirmed.json已实读。
旧决定见仓内specs/archive/delivery-quality-reform-20261121/decision-log.md。
前序[真实P2卡](P2-intent-breakdown.md#共享文件怎样交回)已保存，
其唯一任务为P2/T001；开工再读实际交回原件，读不到记具体缺口。
研究可并行，重叠写入须等P2/T001交回当前字节后继续。

- [当前规格](../spec.md#验收-3共用新规被现四支当次使用)与[包十决定](../decision-log.md#工作包-10核心流程技能重写)。
- task根quality/evidence/build-plan/source-recovery下001—005原问答JSON。
- task根quality/evidence/decision-log-refs/2026-11-30-user-decisions-batch4.md的「D-22 的含义」。
- task根quality/evidence/decision-maker/p10/research.md、design.md、handoff.md。
- [内核](../../../skills/unit-kernel/SKILL.md)、[角色协议](../../../skills/unit-kernel/references/review-protocol.md)和[字段字典](../../../skills/unit-kernel/references/unit-fields.json)。
- [决策](../../../skills/decision-maker/SKILL.md)、[任务](../../../skills/task-maker/SKILL.md)、[计划](../../../skills/phase-maker/SKILL.md)、[执行](../../../skills/run-phase/SKILL.md)当前正文。
- 四workflow当前五行接线与build-prd同节审查调用；spec-prd的分节审查指针。
- 本卡前述真实读写口和下述冻结测试锚，不从grep命中代替周围正文。
- task根quality/evidence/build-plan/phase-design/P3/2026-11-30-002-p3-source-findings-and-index-input.json。

## 每个文件由谁改，先做什么？

未来本阶段只有一个开发写主，独立审查和测试只读。
开发者未指派；lead在build-code派发T001时给唯一姓名。
新增路径只有前述通用概念导航；复用现目录、现函数、现脚本和现注册。
完整建议写集只由索引行持有，本卡不以局部列表重建整集。

内核正文按既定v1.4目标补条款、R6/R9分界、共用角色/影响面；其N-010全文
人读重写由本P3当次承担，不只改footer或条号。两流水线及适用步骤各写完成
状态、失败信号、下一步/恢复，保现条号/锚/必需判断及各字段人读用途，原文
直接替换不并存；新人只读本侧完整方法与合法业务输入，不收作者口头补课，
沿原四case及T003pair实做，独立者记首次靠猜/漏步/走不通处并判断旧新效果。
特别同步决策流水线2/4、R8与复杂档角色句，不留与三条提速/先贴卡相反正文。
现review-protocol同步独立输入、单父作者、无卡指纹与定向复验。
unit-fields.json现字段够用，保留不改；skill-bundle只加新导航文件。
原字段已有真实读者，不能把旧注释里的P号当本任务缺口重修。

四技能逐支在现交付和收尾锚接R10/R12，清掉相反义务和公共副本。
decision-maker保package-convergence/process-context-to-output及实际原答读法。
task-maker保expand-task-section/sectional-review/plan-threshold、同作者和真地图答复。
phase-maker保八步和独立回读、索引单源摘要；该摘要不属于审查指纹。
run-phase保process-not-applicable及step2至step9八锚、三职责与测试捕获。
这些修改只让本阶段四支可用，全文表达分别归原后续作者。

先在move-map登记新导航及bundle，再给内核与真实标准引用接导航。
P3建立导航并让现四支读取现标准，后续表达作者只重排本地引用。
四入口只改必要五行消费与阶段输出，保阶段四职责。
build-prd和spec-prd另外删除“同一卡节摘要才有效”的调用约束。
新kernel消费版本和摘要退役不能留给后续PRD/task拆分。

validate-card在角色原件复用判定及375—376附近撤卡版本门。
status保现bind链与无卡错误，更新错误说明并由回归证其消费。
dispatch改641—646的角色/候选漂移及697卡版本措辞。
card/cold-read/adversarial三模板改实际署名、两栏与指纹字段说明。
模板保包身份、原件路径、问答、结论、阻塞与下游试读。
package-context现生成三brief接口不改，不另改steps/schema。

check-stage-steps按前述四函数与chatReceiptOk窄改卡指纹相关分支。
保skill读取/缺件错误、真实问答、任务包批次和原件完整性。
P2刚交的意图翻译供件及normal/planning技能绑定语义保留。

catalog只更新unit-kernel的版本、规则数和实际依赖说明，
以及四consumer/spec-prd相关当次变更、旧绑定与同父角色描述。
当前task-maker/phase-maker直接消费内核后，catalog依赖闭包同批补实路径；
task-maker/phase-maker的bundle仍只含现SKILL.md；
内核bundle按前节加入pointer-index.md，原正文/协议/字典路径保留。
用既有build-skill-manifests的projector生成repo-skills.manifest.json。
投影不手填，不新造权威；reuse-registry已有同路径链接故不动。

direction-package-review-scope的窄TCR含两项已失效假设：
一是卡节摘要必须一致；二是198—213独立要求冷读/对抗两份原件。
后者原判词为“冷读与对抗必须是两份可核的原件”，
它不是摘要断言，本次明确替换，不能靠“两路”词让旧断言假绿。
改为同一报告有真实冷读/对抗两栏、同一独立审查者与有效内容。
保实际署名/会话或来源、独立异源不互冒、先展示后审，
也保下游试读、包间接口及缺内容/坏来源必须拒的负例。
源为原seq2640、现内核R1同报告两栏及验收三，
由未来独立冻结者仅核该源驱动替换；本轮只修设计，不改测试。
prd-sectional-review只改摘要算法/同版必需断言，
保两路、一次处置、两条原发现、有效单源发现与两路不全未过。
decision-evidence-consumption改卡变字拒绝及冷/对抗独立文件假设。
check-stage-steps改五件/当前收敛版中摘要与自动复读断言。
convergence-defaults的改字无二读反例改为有效审后不追签正常例。
仍保缺原件、错身份、少有效问答、第三常规审查和轻档坏例。
旧归档九包证据、真实历史指纹和失败报告均不重写。

### 共享路径如何串行？

P2/T001先交根make-decision入口与阶段检查器的当前原件。
P3先交decision-evidence-consumption可语法收集字节，P8后写其新case；
该共享测试导入去重只为恢复现能力，不改原assertions或冒目标RED。
T001接手后只动五行内核接线和本卡指纹链，后续兼容作者再接。
decision-maker先T001最小迁移，再P4/T001完整顺序表达。
Talk由P5/T001消费新内核，不由本阶段代写。
phase-maker、task-maker、run-phase后续作者消费本阶段功能供件。
build-prd/spec-prd后续作者保本阶段取消绑定与真实确认语义。
catalog与生成manifest由lead指定同一writer串行提交各队列增量。
同文件不同字段也不并行写，不以root索引作者代写生产文件。

禁止改四处flows/small/SKILL.md与steps.json、runtime生产代码、
历史报告、别的Phase卡、当前spec与decision-log产品承诺。
不改七public行为，不增schema、stage、gate或成本控制面。
实际progress_cursor只指facts.jsonl的phase_progress，不在卡保存进度。
接口caller是validate/status和阶段reader；现边界单次判定足够。
无新增跨模块输入表示，保原CLI参数/输出，不暴露内部存储。
合并冲突回唯一开发writer，lead协调共享顺序；不覆盖无关dirty。

## 怎么验证？

结构前置不等于消费者效果，测试只跑相关面。
主测试技能为[backend-testing](../../../skills/backend-testing/SKILL.md)。
本增量为混合交付，不能套纯文档G-2豁免行为目标失败。

公开首卡入口沿build-plan第6步的真实声明：

~~~sh
/usr/local/bin/node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498
~~~

装配符号为skillFileFor/declaredSkillRef/cardSkillRef，
输出应给phase-maker#八步；实际读取走--read-step-skill并由verify捕获。
本轮方法读取已取得088-bp-p3-method-read.json和同名.output，退出0。
直接--card因前置步骤trace未取得而退出1，保原失败；不是目标RED。
独立回读者要实跑公开读取并读capture，不把步骤投影当业务通过。
移去一份真实供件的负控仅在受控副本做，原件不删除。

结构接线命令使用现node:test契约：

~~~sh
/usr/local/bin/node --test tests/contract/unit-kernel-wiring.test.mjs
~~~

### 已审最低目标的只读输入怎样接手？

本节只接原ORACLE-ROUTE-003的解释句接缝，不另立评分或缩完整验收。
真实交回是本任务库quality/evidence/build-plan/test-preparation/2026-11-30-034-t003-reviewed-red-six-item-handoff.md；
同目录031-t003-independent-standards-review.md与032-t003-independent-spec-review.md
分别给原Standards/Spec独立结论，不把本作者读回当第二次审查。
665保存同一旧十一格正文与真实before/after版本，666保存控制与命名失败，
667保存完整200内容行传输diff。原件路径在任务库quality/tests/。
“已审最低目标”只指034/031/032当时的独立供件审查及666历史失败，
不指本批外源已复核RED。本轮四材未内嵌009/665/666/667原字节，host路径
经transport脱敏，故本批外源对这组历史RED/恢复的覆盖未确认；不能拿本卡
叙述、hash或外源已返回当已读证明，也不把真实历史666改记成当前unavailable。
恢复核验由原测试provider沿下述009条目/667完整源与666实际输出供原件，
独立读者核真实断言到达和字节恢复；未核前该覆盖面保持未确认，不新开外源轮。

ReadonlyInputDNT：本节预写评分源、冻结正文/旧reviewedsha、五件输入与
预期/断言属于只读输入；实施者不得修改、重生成或另造相似稿评分。
当前完整源已保存在任务库，见[既有恢复索引009](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json#L65)的source_items[3]，
其唯一完整源定位为[原667新文件diff](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-667-test-preparation-t003-fingerprint-target-diff.output)。
原相对名是tests/contract/kernel-fingerprint-consumption.test.mjs，精确12242字节。
该diff不是可执行mjs；当前尚未物化为本实施W的实际禁写供件，不依赖旧supportW取回源码。

该原稿sha256=fa679f5aceca9265e8ede778ccfb1c296af83ce6323fa99e575feab1f3451a36。
新路径不是本阶段29写入集成员，不合并当前主W，不授权原writer写它。
普通mode0600仍可写，副W/hash/注释都不构成实际禁写证明。
原提供者为plan-test-preparation，或lead接续指定的原独立测试owner。
首产品hunk前由其交实际同源只读供件、相配评分依赖及禁写边界，
lead组织有权owner落实对实际实施者有效的限制，再由独立者读回证明。
原提供者负责核交事实；超其固定scope的安装/宿主强制由lead合法组织者
执行，不能因本卡职责句扩其权限。
未取得该事实只停依赖这份评分的面，不伪造已冻结/已物化。
如传输副本，提供者核与原fa679f5a…逐字同源并交真实路径；
copy只是传输，667 diff不是另一oracle，不能让实现者修改评分。

独立node:test的源定位是上述009/667；不是原Vitest门替换。
未来原提供者按009所指newfile单hunk的N个新增行剥首个+，保LF及末LF，
恢复原buffer并核12242字节/原sha，再用既有createTrackedTempDir的owner
scratch临时物化同basename的kernel-fingerprint-consumption.test.mjs，
脚本文件自身按{flag:'wx',mode:0o600}独占创建，不以marker的设置替代；
不写W tests，不建worktree/branch恢复，不另存一份评分源。
原独立tester在同生命周期实读/hash该真实mjs，以/usr/local/bin/node --test
消费其实际路径，等合法执行终态后再dispose；实际argv/cwd和原输出随capture保留。
当前仅说明供件导航，尚未恢复/执行，不把667.output当mjs，不预填新执行回执。
未来cwd与实际脚本路径由原提供者随真实供件交付，不沿旧supportW静态路径。
不加-t或名字过滤，须运行原合法控制、自hash坏例及解释句目标全三节点。
执行环境必须显式给WORKFLOWHUB_T003_SOURCE_ROOT，值为当时真正实施根。
沿666用env传该变量时也必须由原提供者换成当时真实值，不能照抄旧main。
666旧值/安装main只用于该次设计RED，不是未来GREEN或通用before。
本case不以Git clone/HEAD重建源，而直接读实际sourceRoot中的
runtime/interface/temp-dir.mjs、两个实际CLI及实际unit-fields字典。
原提供者首hunk前核这些真实源、依赖与冻结输入相配；不能只拿HEAD或两脚本hash
冒整组真实字节。评分源/DNT与被测产品字节分清，后者按原29集合法实施。
不匹配回原提供者与lead，独立核最窄装配或既有TCR，禁止改预期求绿。

此输入是机器可接受的受控五件，不冒实际角色、真答、审查质量或四业务。
既有顺序保真：合法五件先使validate--bind和status--require-complete
均退出0且evaluated1；原件自身sha损坏控制两CLI拒绝并精确恢复。
再只在卡末前插普通解释句，十一格/五原件/call/旧reviewedsha/机器段
逐字不动，两CLI先保存完整raw再断言。666到达命名expected0/actual1，
两原生结果只含冷读/对抗卡版本gap；四节点2pass/2fail含父聚合，仅一目标。
后续成功断言未到，不冒status未调用，也不冒未来GREEN或全卡通过。
固定fixture不调用live模板/--version再生旧reviewsha；665仅真实对照，
不授删除--version/--bind/返回结构；五原件自身sha和机器段保留。

原225重复导入仍未去重且属setup错误，本新源不import该坏test，不拿它当RED。
原三Vitest文件/六describe及四支完整业务Gate全部保留。
最低解释句RED已取得，其余无字段/同报告两栏/间接reader/坏身份/轻档与
四业务独立效果及完整Gate的RED/GREEN仍未执行；本源不能替这些义务。

行为目标配对RED/GREEN使用同一范围命令：

~~~sh
/usr/local/bin/node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/decision-evidence-consumption.test.mjs tests/contract/check-stage-steps.test.mjs tests/contract/convergence-defaults.test.mjs -t "ORACLE-P3-ROLE-SOURCES|P5 stage-steps evidence gaps|P1 five same-package original declaration|P1 same-package five originals through the real CLI|P3 current convergence version|ORACLE-CONVERGENCE-VERSION"
~~~

计划作者本轮只读消费上节预写源，不在当前主W写测试或改生产。
666已取得最低解释句目标RED；原完整行为Gate的其余目标仍unavailable。
未来先按上述窄TCR改目标用例，独立冻结者核新预期来自seq2787和规格。
实现前运行同命令：卡审有效但改字/无指纹/同报告两栏被旧链拒，
对应目标断言必须真失败；依赖缺失或临时目录失败属于夹具错误。
本来就通过的用例保本来通过，不回退原件造红。
之后同判定器核目标通过，坏署名/假原答/错包/破原件仍具名失败。
本轮不安装依赖、不跑全量、不开新服务，不把旧包十十例红当目标RED。

direction-package-review-scope与prd-sectional-review均实读import=node:test，
同轮窄TCR后用node原runner单独执行，不交Vitest：

~~~sh
/usr/local/bin/node --test tests/contract/direction-package-review-scope.test.mjs tests/contract/prd-sectional-review.test.mjs
/usr/local/bin/node tools/cli/build-skill-manifests.mjs --check
~~~

已实读该脚本parseArguments：无参数生成，--check只读核对，
--root仅收绝对仓根；沿现命令不猜新接口。
node:test/Vitest不混用；现本地node24.14.0、Vitest2.1.9已核。
机读字段用node可执行名；本轮command -v node实回/usr/local/bin/node，
与正文绝对路径是同一解释器，不改变命令参数、目标断言或测试范围。
Vitest选择上述实际describe组，只重跑卡来源、聊天、五原件、修订与轻档边界。
其它已知历史失败不在本次目标GREEN内；跳过保持unverified及原影响说明。
四支业务与下游语义仅由独立观察协议判，不以这些命令绿代替。
现相关十四合同历史已有失败，保原ref/原因，不为追全绿改无关断言。
受本阶段改变的冻结断言必须有窄TCR、原断言/替换理由/旧证据和独立审查。
不改审查scope、独立输入和真实confirm来迎合工具。

### 失败时回哪修，怎样退回？

若只删直接字段，status或收敛摘要仍拒有效审，回T001原开发writer补漏链。
若少署名反而变绿，立即停止该解绑hunk，恢复合法来源拒绝。
若相同轻档输入改变，回原writer按level/source分界缩窄共享修改。
只有验收/方向真的要变才回原决定人，方法错误在同任务修。

最小回退单元为本任务跨文件整组一致hunk：内核/四入口/四技能/读写口/登记投影。
只撤一处会留下相反义务，故不按单文件回退。
回退基准是P2/T001真实交回后、T001首改前capture的当前字节。
保P1/P2增量、他人dirty、原输入、审查发现和失败原件。
估计15活动分钟内撤回与定向验证；无实测，独立测试者于实施时回填。
本T001开发写集的不可逆步骤N/A：只改仓内可逆字节，不发布或改外部权限。
评分供件的实际禁写装配是阶段外具名前置：lead作为组织者先指定有权owner，
由其在既有合法权限内交可回收的供件/限制及恢复说明，原独立tester实核有效；
若需要安装或宿主强制且超现授权，停该供件面交有权组织者，不由T001越权做。
这不新增本阶段宿主动作或许可；原供件owner负责自身装配清理，T001回退只撤
上述仓内组hunk，不能因此撤他人的保护。物防当前仍未取得，不冒已就绪。
预演当前为unavailable：计划只做源走查，未真退。
未来独立测试者核基准恢复、无补偿遗漏、他人不动、失败保留和耗时。
无法回滚由T001唯一开发者修；未指派，由lead在build-code派发前指定。
截止为本阶段交回前；缺人只停依赖该动作，不向用户转普通工作。

假设失败一：独立测试者改卡后跑status，仍见“卡版本不匹配”。
此时交回前停指纹链，读status→validate-card，回原开发者修漏读口。
假设失败二：后写作者复跑轻档，首动作或原产物变了。
此时停共享checker hunk，保当前差异，回原开发者补现分支对照。
假设失败三：消费者只拿到模板标题，没有任务节或真实diff。
此时测试者记incomplete，回本阶段执行父代理补业务生产和真实读回。

## 下一消费者拿什么继续？

当前四位单元作者先拿同版内核、最小技能接线及退役读口。
后续P4/P5/P7/P9/P16只负责各自表达重写，不补本阶段缺的功能。
P6消费已可读导航“规格写法”，先最窄归口spec-plan，再由P7全文重排。
本阶段不写spec-plan；后续若改目标标题，保现alias或同批改导航原行，
重读现导航由单writer定序，不能让P3指尚不存在的未来新节。
未来spec-maker另由规格阶段十负责，不冒当前第五支已接。
下一测试者打开四支业务原件、聊天ref、独立审查和下游读回，
能辨有效审后改字可用与缺真实来源仍拒绝，才签本阶段验收三。

残余与未闭环：目前只有计划，四支新业务件、目标RED/GREEN及新规语义未执行。
原设计时点post+unit路由不可达/provider_attempts=0，只属closeout-guide/
2026-11-30-003-unit-review-route-budget.md的历史失败，不代表当前无可用路由。
旧对象后来实际Kimi单源及三major修复/原peer定向原件照保，不能冒全配置覆盖。
本轮导航修后6f4c对象由Root另开窗口，真实组087一次selected/attempts=5，
四路completed/ok、一条sonnet为PROVIDER_HEALTH_FAILED且无raw，整组partial/
available-with-failures；同族codex只补充，未确认的材料仍依原coverage写未确认。
同批同源017/首卡018与本组各原件直接回作者；作者保15条原发现逐项四态，
有效新hunk修后只回本轮原peer定向核，不另开外源。失败不补发/换源，
未覆盖保原原因/owner与恢复条件，不用旧0尝试或成功路洗掉真实缺面。

## 每张任务卡怎么写？

### 任务 1：现有四类单元按新规则当次交付，并取消改卡追签

为什么做：四类作者看到相反规则会交错业务件，改卡又被旧reader追签。
交付什么：同版三件落实到真实业务与下游，有效审查不因卡字变化失效。
不做什么：不重写后段完整表达、不新建spec-maker、不改轻档或生产runtime。
前置：真实P2/T001交回共享入口与checker当前字节，原题/真答和四支源码在场。
怎么做：先取改前基线和目标失败，再改内核权威、四现consumer及完整指纹读写链。
怎么验收：同一行为命令配对红绿，四支实际交业务，独立人按规格验收三判断。
证据：现capture留唯一原输出，预计业务与效果原件在build-code/P3下，未跑明写。
下游（含何时停）：四支作者先消费，后续表达作者接交回；缺署名仍绿或轻档变义则回修。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P10（本地追踪别名，指quality/evidence/decision-maker/p10/card-human.md；非用户原编号）；原题N-010/N-013/N-014；包十D-3/D-5/D-7/D-8；恢复seq2404/2640/2787/3927；FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-003；规则当次落实到四支完整业务而非只声明版本，改卡不追指纹；为什么这条能解决见本卡交付节。
- **输入**：本卡“已审最低目标的只读输入怎样接手？”中的ReadonlyInputDNT预写评分源及034/031/032原交回，本卡同一真实T001的旧新完整内核/依赖方法组和相同产品起点两副本协议、其余三支原真实case相配完整旧新方法与最终after复用条件，首hunk前由原独立提供者落实真实同源只读供件/依赖/SourceRoot/禁写证明；P2/T001当前入口与checker原件；原问答、D22、包十research/design/handoff和四支当前源码；结果producer为本阶段执行父代理及各业务作者，consumer为四支真实下游；实施前取基线、最后改动后至交回前交业务和独立判断；唯一码路径见本卡源与输入协议。
- **文件 / 符号**：完整建议写集由`phases/index.md#execution-index`本P3行持有；首改`skills/unit-kernel/SKILL.md`；关联`skills/decision-maker/scripts/validate-card.mjs`、`skills/decision-maker/scripts/status.mjs`、`tools/cli/check-stage-steps.mjs`；符号为`validateCard({cardPath, bind, packageDir})`、`coldReadGaps`、`fiveMaterialDeclarationGaps`、`reviewIdentity`、`versionedReviewGaps`、`chatReceiptOk`及`projectRepoSkills`；四技能既有锚与逐文件责任见前节。
- **动作**：取P2/T001交回基线；按独立原答窄TCR冻结新预期并采目标RED；内核v1.4.0协调R6/R9并加R10/R11/R12；同批四入口和四技能落最小三件与完整业务，真实消费处与同异可用并行冲突的窄顺序句同步；撤全部卡指纹producer/reader与相反模板/登记；保原件完整性和真实身份；运行同判定器及轻档对照；独立消费四支产物并留聊天、审查、下游原ref。
- **输出 / 失败**：四类业务产物、真实三件和下游读回；卡修订不失效，缺署名/原件/原答/正确包身份仍具名错误；新规未迁任一当前支、R6/R9相反或指针指未来文件均不交完成；scratch用现夹具finally回收，可再生临时件与原证据分开，不新造清理器。
- **边界 / 禁止改动**：ReadonlyInputDNT原预写源/冻结输入/预期与评分依赖由原独立测试owner供件，实施者禁止改评分，copy不建第二oracle，新test路径不入29写集；四workflows的flows/small/SKILL.md和steps.json及相同输入内部行为、runtime/生产模块、历史质量原件、别的Phase、spec产品承诺与decision-log真答；保phase-maker八步、task-maker三锚、decision-maker原锚、run-phase八锚；G-2不适用，混合写集。
- **依赖**：P2/T001
- **测试层级 / 技能**：命令/模块回归覆盖指纹及摘要间接reader；node:test结构覆盖四入口/内核/真实注册；真实方法业务与独立人读覆盖AC-ROUTE-003，机器不能替语义；轻档同输入对照保护原行为；主技能backend-testing；UI/浏览器不适用，本阶段不读驱动页面，未测全任务端到端且不声称覆盖。
- **场景 / 夹具或服务**：四支原真输入及同一真实T001两相同业务起点/旧新完整内核与相配caller程序组见验收协议；两个互不可见执行ctx各交完整实际产物，原独立判者消费两侧，其余三caller完整旧/新业务及最终after复用按本卡同组协议；受控真包有效审后只改解释字、无指纹/旧指纹、cold/adversarial同报告两栏；负例去署名/假原答/错包/不可读/破原件自身摘要/严重finding未修；保轻档原字节同输入结果；现fixture finally清scratch，未改清理helper；SIGINT/TERM/SIGKILL清理不在本增量语义，沿现helper规则保活PID/未知/符号链接与换inode，不加机制。
- **RED/GREEN 门禁命令**：`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/decision-evidence-consumption.test.mjs tests/contract/check-stage-steps.test.mjs tests/contract/convergence-defaults.test.mjs -t "ORACLE-P3-ROLE-SOURCES|P5 stage-steps evidence gaps|P1 five same-package original declaration|P1 same-package five originals through the real CLI|P3 current convergence version|ORACLE-CONVERGENCE-VERSION"`
- **预期退出码**：RED nonzero; GREEN 0；目标断言必须来自有效审后卡变化/无指纹被旧读口拒；setup或夹具失败不算RED；本来通过原样记。
- **RED 目标失败**：ORACLE-ROUTE-003；有效审后仅卡解释字变化、无指纹或两栏同原件仍被当前完整摘要链判未过；实现前在窄TCR后的同命令产生真实断言失败，不能用旧无关红替。
- **GREEN 判定器**：ORACLE-ROUTE-003；同命令证完整读口不因卡指纹失效，同时缺真实身份/原答/原件/正确包仍拒；独立判者按规格验收三消费四支完整业务件、实际聊天卡及审查原件，命令0只是前置。
- **证据**：内核两侧完整方法组/实际路径、相同真实初始内容、完整产物和独立比较原件归同consumer-results实际ref，当前未执行，不能以当前主W一次生产冒双侧；预计quality/tests/当日编号-p3-target-red.json及.output、同判定器green、quality/evidence/build-code/P3/consumer-results.md对应appendRecord实际日期编号ref；当前完整Gate的RED/GREEN仍unavailable；本卡只读源的最低解释句目标已在666取得具名RED，665/667及034、031Std/032Spec保合法控制与限制，不冒其它目标/业务/GREEN完成；现225-p8-test-plan-syntax-probe为重复realpathSync导入setup exit1，未来T001先窄去重保全部原断言，node --check可收集后交P8，不能冒目标RED；已有方法读取quality/tests/2026-11-30-088-bp-p3-method-read.json及.output不替业务；窄TCR明确变更direction-package-review-scope的指纹及198—213两份文件旧假设、prd-sectional-review的指纹断言与decision-evidence/check-stage/convergence-defaults等价旧指纹例，原绑定期望违seq2787，独立审查后只替这些语义，保其余负例及原失败。
- **覆盖上限**：不证明后续表达重写、未来spec-maker、全部任务端到端或用户最终确认；当前仅可证明设计与真实方法读取，尚无产品GREEN；历史14合同中10例旧失败只读保，不冒本轮。
- **停止 / 恢复**：卡变字仍被间接reader追签回T001原开发者补全链；缺署名变绿或轻档同输入改变先撤相应hunk，保P2/T001及他人字节和失败原件；前序或原真输入不可读只停依赖面，lead指定真实提供者；回滚按本卡整组一致hunk与改前capture，严重finding回原作者定向修复与独立复验，方向变更回原决定人。
- **完成**：前置（不作完成条件）为现入口可跑、真实结构与配对命令有原输出；完成条件（只写效果）为AC-ROUTE-003独立观察四类真实业务与下游、三件一致、改卡不追签及坏来源保拒，且按原seq1808取得本内核/四caller各自相配完整旧新方法实际消费与独立质量比较（run-phase复用同T001双主体，另外三支仅对既有真实case补旧侧、合格最终after可复用）；当前incomplete，待build-code独立测试者按本卡协议于P3交回前写consumer-results实际ref；缺任一件不报pass，异源缺口保unavailable及原原因，不拿同源冒通过。

## 派发预算

本次调研与设计由phase-p3-author同一上下文完成，不另设研究作者。
已允许的五作者并行仅写各自Phase；共享spec/index由专门作者持笔。
public draft和真实index在场后，本作者自派一个独立同源上下文。
当同源与可信不同family异源均实际可用时，同批自派两路，不等先一路意见；
原对象同源与后补首次异源的实际先后保原记录，不据此补写并行成功。
它先输出冷读/对抗两栏的一份审查，再另交首卡回读原件。
审查与回读分工分原件，不把同一报告算两种质量事实。
同源只首审一次，严重发现原作者修后该上下文只定向复验。
原设计时点的异源不可用观察保原件；旧对象首次实际异源及覆盖/发现另留
原生记录，不将迟补冒并行或旧失败冒成功，不新增第二正常来源。
未来实施沿build-code「Phase三角色与七步顺序」与内核R1/R2，
一开发者自派独立审查、测试，报告直接回开发者，主会话不代判。
设计阶段不另写单元完成复盘，切法信号留给未来run-phase同一条记录。

## 机器字段（校验器用，人可跳过）

- **全局规格**：spec.md#实现设计全局权威
- **写入集**：`phases/index.md#execution-index`；sha256=ec46c8a5427c53c0fd1219c145f81c3956fb62987ac97accddebb6d45001561b
- **依赖**：P2
- **消费者**：当前四类单元作者与P4/P5/P6/P7/P9/P16后续作者
- **gate_cmd**：`node --test tests/contract/unit-kernel-wiring.test.mjs`
- **oracle**：ORACLE-ROUTE-003
- **evidence_path**：planned: quality/evidence/build-code/P3/consumer-results.md
- **STOP**：缺署名冒通过、仍有指纹强制或轻档同输入改变，停受影响hunk回T001原作者；保失败与前序/他人字节，定向修复后独立复验。
- **覆盖 AC**：AC-ROUTE-003
- **Done**：前置（不作完成条件）：结构与命令捕获可读；完成条件（只写效果）：AC-ROUTE-003当前incomplete，未有四支新业务件及独立判定；未来独立测试者按本卡协议在交回前判，实际原ref写执行事实，异源不可用保原原因与恢复条件。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-010 | 核心技能按 writing-for-agents 重写 | decision-log工作包10第1项、恢复007题1801/真答1808 | 原14方法每步完成状态/失败信号可读，新人只读技能与真输入能走完、不靠猜不跳步；两侧完整比较后直接替换不并存。本P3承接内核全文及四caller最小消费，余项依下表归原Phase |
| N-013 | 单元执行技能统一提速 | decision-log工作包10第1项、恢复001题2397/真答2404 | 已知不重做、两审可用并行、设计只写差异，判断质量不减 |
| N-014 | 输出规范统一三件及独立任务文件 | decision-log工作包10第1项、恢复002题2633/真答2640 | 本P3只首判现四支三件同次可消费；独立task/整体PRD边界及模板不承接，归P9/T001—P9/T002，文件审归P12 |

上表意图是本卡承接读法；原意图权威仍是原答和当前规格，不另造源表编号。
现决策日志包十没有新模板的逐行双列表，因此不伪称包10-行M存在。
N-013上表三条不是全部意图：五支各一处去重/等待与三项不得误并行，以及
同真业务用时下降且判断不减，按前述逐支观察承接；spec-maker归P10/P11。
原14方法的归属沿已定索引：unit-kernel本P3；decision-maker P4；talk P5；
phase-maker P7；task-maker P9/P12；task-breakdown P2；spec-specify P6；
spec-analyze P13；run-phase P16；stage-reflection P14；stage-handoff P17；
decision-log P18。make-decision/build-code的共用步骤写法本P3按R11收窄，
本地流程仍由P1/P2及P9–P12、P15/P16各既定writer串行承接，不在此新增DAG。
本卡不替另外13份全文质量签通过，也不让P19倒补早期首判；现四caller的
完整旧新消费仍在本P3，不因后段表达重写而延后。

## 设计必须逐条有源（唯一判据）

本节是设计有源与删除测试的唯一判据，来自用户 2026-11-29 指令「发现的所有问题和设计的所有方案必须以原始需求和意图为核心」。
三份文件同文，任何一处改动必须三处同批改，不一致按缺陷处理；其它材料与本判据不一致时以本节为准，差异记缺口交原 owner。本节随卡保留，不放进可选节。

### 一、每条设计必须有源

方案里的每个机制、字段、gate、脚本、模板节，都必须能指到一条原始需求或意图：写需求编号（`R-…`、`包N-行M`）或意图行位（`decision-log.md#pN-行M`）。
指不到的记 `无源增量`；`无源增量` 不设计。已经写下的删掉，不改成「预留」或「以后可能用得上」。
宪法条与产品原则是约束，不是源：只有宪法条支撑、指不到需求编号的设计仍记 `无源增量`。

### 二、删除测试（必答问句）

对每个准备保留的机制、字段、gate、脚本、模板节，逐条回答：

> 把它删掉，哪条原始需求会受损？

- 答得出带需求编号的具体损失：保留，并把编号写进这条设计。
- 答不出：删。不用「更稳」「更清楚」「以后可能需要」「业界都这么做」回答——这些不是损失。
- 只说明工具更好跑、检查器更省事、结构更整齐：按答不出处理。

### 三、派发前先做内部调研

出方案、派发执行者之前，先调研并交出三件：

- **已有什么**：仓内现有技能、脚本、gate、模板里能承接这件事的等价能力，给 `路径:行位`。
- **缺什么**：对原始需求的差距，逐条给需求编号。
- **为什么不能复用**：对「已有什么」逐项说明为什么不够用；够用就直接复用，不新增。

三件缺一件即 `调研不足`，不许派发。
调研对象是原始需求与意图，以及 `specs/Principles/` 和 `CONSTITUTION.md` 的相关条，不是业界做法。
新增 gate、字段或脚本前，逐条对照 `CONSTITUTION.md` 的 F5（gate 谨慎添加）、F8（简单优先）、F10（自动化按真实收益）、F11（控制面受限），每条写一句结论。

### 四、明令禁止的形态

- 为跑通工具而增设的字段：派发预算数字、回执引用、环境变量开关。
- 为了让检查器能读到而新增的 schema、bridge、中间件。
- 与任何原始需求都对不上的「质量基础设施」。
- 同义的第二套判据：两处各写一套同一件事。

前三条禁的是本文档工具链给自己增设的控制面：不论动机怎么写、写不写得出编号，都不新增；需求确需该能力时，用第一节的既有能力复用（见第三节）承接，不新造形态。
产品交付给用户的环境变量开关不属于本类，它要写产品需求编号并过第二节删除测试。

### 五、本 Phase 的无源增量自查

本 Phase 的每个产出物逐行填下表；指不到需求编号的产出物不进写集，已经写下的删掉，由写这张卡的人删。`无源增量` 与 `漏源` 是否成立由写卡人自填、独立审查者复核，不新增检查器。

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 内核/协议/四入口与四支迁移 | N-010/N-013/N-014；包十D-3/D-5/D-7 | 删除会让AC-ROUTE-003缺共同规则或当前业务consumer | 保留 |
| 指纹退役及窄回归 | 原seq2787/3927；包十D-8 | 删除会让改卡仍须追签 | 保留 |
| catalog及现manifest投影 | 包十第10项配套；N-014 | 删除会让真实发布源继续宣称旧规则 | 保留 |
| 概念导航及bundle/move-map/现接线回归 | 批次二D07、包十一design第十节；N-010 | 删除会让当前P6与后续标准读者无通用直达原节 | 保留 |
| 三条提速的共同规则/适用消费者与真实并行消费观察 | N-013；题2397/真答2404 | 删除会使已知重查、两审串行或重复写设计仍能冒覆盖提速 | 保留 |
| 四支完整方法旧新业务与独立原件/下游读回 | N-010真答1808；N-014（仅本P3三件部分）；AC-ROUTE-003 | 删除会把静态接线误报成当次交付 | 保留 |

「答不出」的产出物必须删；删后仍缺的，回原需求 owner 补需求，不自己造一项设计顶上。

反向同样必答：本 Phase 承接的每条原始需求逐条对回上表，对不上任何产出物的记 `漏源`，补产出物，或在「本 Phase 服务哪些需求与意图？」写「不承接：归 Px 或理由」。`漏源` 没写去向的，本 Phase 不算完成。

既有节与本节冲突时，按本节判据记 `无源增量` 或 `漏源` 缺口，写 owner 与恢复条件，交原 owner 处理；本节不改写既有节，缺口未清前该既有节不得作为新设计的依据。



### 本卡实际保留哪些有源产物？

内核及协议对应N-010/N-014与包十D-3/D-5/D-7；删除会失去共同规则与角色边界。
四入口/四支最小迁移对应N-013/N-014；删除会让新规没有当前消费者。
三条提速对应N-013真答2404；删去会保留重复调研/串行审查/重复设计。
N-014独立task/整体PRD及模板归P9，不用旧入口同稿消费冒最终形状。
全部指纹退役及窄测试对应seq2787/3927；删除会让改卡仍追签。
真实catalog/投影对应包十配套决定；删除会让发布读者看到旧版。
四支业务及下游原件对应AC-ROUTE-003；删除会把接线冒效果。
每项均保留；没有新的gate/字段/脚本/schema，不产生无源控制面。
F5复用原判定入口；F8去掉重复绑定；F10沿现自动化取证；F11不扩公共面。
