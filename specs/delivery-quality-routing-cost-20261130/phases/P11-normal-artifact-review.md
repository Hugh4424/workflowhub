<a id="phase-P11"></a>

# Phase P11 — 普通任务的实际文件逐包审、全套另审

本卡给普通文件作者、独立审查者与下游接手者使用。
它让每包真实文件有自己的结论，全套文件另有跨包结论。
全局产品契约与唯一判据只读[规格](../spec.md#验收-12普通文件本包与全套各有审)。
本卡是未来实施设计；保存计划不表示业务文件已审或效果已验证。

## 哪些节必须写，哪些可以省？

本卡保留本包与全套两个可观察增量，各有独立首判与原件。

| 节 | 状态 | 内容或理由 |
| --- | --- | --- |
| 交付、验收、依据、来源与删除测试 | written | 真实文件对象、现有接缝和两次首判 |
| 首读、就绪、逐文件责任、验证与任务卡 | written | 保存后才审、同作者修、同审者窄复验 |
| 派发预算、下一消费者与机器字段 | written | 只改方法正文，指针索引声明完整写集 |
| 验收 Phase 才能做的检查 | not-applicable | 本阶段首判本地验收，末阶段只汇合 |
| 页面六项 | not-applicable | 不改页面、路由、组件或样式，不驱动浏览器 |

业务文件指实际保存的规格增量、独立实施计划与索引。
四面审指意图、下游可用、接口一致、证据可判四个观察角度。
五面审指覆盖、一致、依赖、可开工与追溯五个观察角度。
detail是现有日志方案审查轨，provider是外部模型执行来源。
精确路径、原引文、命令与机器字段保原字，是写作例外。

## 这一 Phase 交出什么？

普通作者每包交文件后得到实际文件结论，全包齐后另得跨包结论。
现在普通第五步产材料，第六步只声明日志方案审。
仅凭方案包卡或日志审过，接手者仍可能拿到缺件、错接口的实施计划。

任务一让下一依赖包收到本包实际三物与四面审查原件。
任务二让原最终确认收到全套文件五面原件和分别保存的日志审原件。
两项有不同对象、审者和首次判定；后一项不能用前一报告改名充数。
它们同属本阶段，不按实现、测试、文档横拆。

为什么这条能解决：审者实际打开要交付的文件，发现回原作者，
本包未收敛不交下一依赖包，全套未收敛不进原最终确认。
对应原问题与功能需求见附录追踪；本卡不改唯一验收正文。
残余/未闭环：当前尚未实施新普通生产链，业务正反例留未来执行。
异源不可用保原失败；后续规划文件审重读本阶段共享合同再写。

### 哪个候选最小，为什么不用另外两个？

复用当前真实单元入口及独立读者、保存不可变原件，是最小方案。
根流程定义唯一判断，普通流程在保存后的原消费点读取同一次审查原文。
本包同对象已被合规审查就直接复用，不再发第二正常周期。
每层同源独立角色与外源bundle执行角色同批派发，配置来源全部并行，
缺合法载体或来源不可用保真实错误/未覆盖，不以同源冒外源。
它不新造控制面，必要代价是完整读取、独立判断与各来源真实运行。

另一个候选把所有文件装进detail可选草案，仍沿一次日志方案审。
同一逻辑草案可以来自多个物理文件，当前合同没有单物理文件限制。
但能序列化不证明全套实施计划、索引和上游都属于该草案槽，
也不证明同一结论具备两个对象及整体审者的独立性；本次不采用。

第三个候选新增document轨或统一调度器。
现有read与append已经能承接，新增运行时与信任策略越出本轮范围。
只有未来明确获派现有能力不能承接的缺口才交原合同维护者处理。
本阶段不等该未来扩面，其他设计与同源质量照常继续。

## 为什么现在做，依据是什么？

用户要求普通任务合理走完全部流程，实际交出可用业务文档。
[原用户恢复件](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json>)事件3106是直接新增源。
该事件问怎样审本包、全套怎样完整审，并明确现细节审不能替代。
四面、五面、身份与窄复验细化来自[原包设计](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p12/design.md>)第16—69行。
[最终题面与真答](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json>)事件3895/3927批准十二包定稿，
不能把每项技术细化逐字归给用户。

[父需求任务七](../../archive/delivery-quality-reform-20261121/prd.md#task-7-reading)
要求真实下游消费与可证伪结果，形式检查不能代替效果。
[时间修正](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/quality/2026-11-30-017-quality-design-timing-correction.md>)明确当前可按原需、现码、已定规格设计，
未来新方法和业务样本在真正实施时才须实读。

[独立材料接缝调研](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P11/2026-11-30-002-p11-material-seam-independent.md>)已核当前草案槽、顶层引用解析与普通报告保存。
[作者调研](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P11/2026-11-30-003-p11-design-research.md>)保三候选、源层级、真实读取回执和计划观察时点。
[验证与恢复细目](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P11/2026-11-30-004-p11-verification-recovery-design.md>)保同输入比较、坏例来源与回退设计，
它们不是目标验收报告。

### 本 Phase 服务哪些需求与意图？

当前日志没有旧模板所指的包内两列表，以下取实际原件，不造包行号。
本阶段只承接普通文件审；规划同一需求由后一阶段明确接同一共享边界。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-015 | 普通与规划任务补两层审查：每包审产物、全部完成后整体审一次 | decision-log第61行、工作包12；004恢复seq3106 | 现在 spec-maker 和 task-maker 每包产出业务文档，却没定义谁来审这些文档；全部包做完也没有一次整体审查，所以「产出了文件」不等于「文件能用」；要补两层——每包产出后审这份产物本身，全部包完成后再整体审一次，让普通任务与规划任务能从开工一路走到产出可用文件。 |

意图原句来自任务库requirement-translation-merged第93行。
原则约束是执行时被下一位真实消费、不假绿、源只有一处、共享文件唯一写主。
本卡据此把两层对象分开，保当前原失败，不新增审查配额或证据许可。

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

每项都对应同一新增原需；删除任一项的具体损失如下。

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 根流程唯一两层业务审正文 | N-015、工作包12最终D-1/D-2/D-3 | 本包和全套没有独立对象、身份和结论，仍以日志审冒文件审 | 保留 |
| spec-maker保存后送审与normal第五步消费 | N-015、工作包12最终D-1/D-5 | 实际三物从未受审便交下一依赖包 | 保留 |
| normal第六步全套审与原最终确认续步 | N-015、工作包12最终D-2/D-4/D-5 | 本包报告无法抓跨包接口断链，确认拿不到全套判断 | 保留 |
| wh-review合同边界指针 | N-015、工作包12最终D-4 | detail草案或日志结果会被误当两层业务审，原对象丢失 | 保留 |

没有新增gate、schema或记录字段。
宪法要求谨慎加门，本卡只在原步骤续步处真实读结果。
简单优先要求复用现能力，本卡直接用read/append，不造调度器。
自动化须有收益，本卡不为人读判断新增执行器或计数门。
控制面受限要求质量事实不冻修复，本卡只停依赖缺件或未收敛的消费面。

## 开始前读什么？

当前设计先读已定来源和现实现，真正实施才读前写者交回的完整字节。
先读[共用规则卡](P3-kernel-consumers.md)及[当前全局设计](../spec.md#实现设计全局权威)。
已读[普通生产卡](P10-normal-spec-maker.md#phase-P10)；P10/T001交生产链与所属单元审的真实供件，本阶段接同一次原件的文件判断与普通续步。
其「下一消费者拿什么继续？」已给本阶段最窄brief，实际业务文件仍为未来供件。
其已定接口是普通第四步启动spec-maker，第五步同一实例先补规格再写计划与索引。
本阶段只接三物保存后，不要求旧十一格卡、日志十项或另换作者。
P10旧卡的unit/card聊天卡登记预期与当前已供接口不一致，回P10原owner交一致全文；
当前wh-review已声明spec-maker的真实整包身份，不能退回聊天卡字符串。
登记和通用producer仍由原owner维护，本阶段不补写矩阵或注册，也不造反向依赖。

首读[普通流程](../../../workflows/make-decision/flows/normal/SKILL.md)第四、五、六步，
再读[审查合同](../../../skills/wh-review/contracts/make-decision.md#detail核对完整方案与真实回答)。
沿[材料矩阵](../../../runtime/review/stage-materials.json)与
[材料构建器](../../../skills/wh-review/scripts/review-materials.mjs)的
materialAllowlistForRule、validateMaterialAllowlist、materialBytes核现槽。
[入口](../../../tools/cli/stage-runtime.mjs)的resolveMaterialRefs只解顶层引用。
[任务句柄](../../../runtime/task/task-handle.mjs)的openTask与appendRecord
提供认证只追加原件，不将其报告伪装正式provider终态。

### 开工就绪表

机器期望写整数退出码，人判尚未发生保未核实。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | planned: quality/tests/p11-readiness-root.output | 机器 | 本阶段执行父代理 |
| `shasum -a 256 skills/wh-review/contracts/make-decision.md` | 0 | planned: quality/tests/p11-readiness-review-contract.output | 机器 | 本阶段执行父代理 |
| 首读第四至六步声明、P3与P10交回全文及其匹配依赖 | 未核实 | planned: quality/evidence/build-code/P11/before-method-map.json | 人 | 本阶段唯一开发写手；独立测试者复读 |
| 核真实普通三物、原需/意图/已答决定与相关上游全文 | 未核实 | planned: quality/evidence/build-code/P11/business-input-map.json | 人 | P10原作者提供；本阶段独立测试者接收 |
| 首卡公开投影：`node tools/cli/check-stage-steps.mjs --stage=make-decision --step=5 --card --json --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498` | 未核实 | planned: quality/tests/p11-first-entry.output | 人 | 独立回读者；未来执行换当时HEAD及真实普通任务根 |

机器两行只观察仓根归属及实际审查合同的可读版本，不判方法语义或业务效果。
原runner能力沿已实跑的quality/tests/2026-11-30-312-p11-test-plan-local-readonly-probe.json读取；
未来真正运行兼容检查前由独立测试者核当时runner并capture，不拿摘要代测试。
前写版本、完整方法对照、真实三物/全套文件审及真实回答仍按人判原件核。

本次实际方法读取为任务库quality/tests/2026-11-30-258-p11-phase-maker-declared-read.json。
它退0只证build-plan第六步声明的原方法读取，不是上述未来就绪通过。
本任务本身是复杂路线，现任务根第五步投影只作定位观察，不冒普通业务正例。

## 每个文件由谁改，先做什么？

完整路径集合只由本行索引声明；以下说明局部改法，不另立写集权威。
未来同一开发写手串行改共享文档，后写者重读当时当前全文。
本轮作者只写本计划及本人原件，不实施下面四处生产方法。

### 根方法在哪一处定义两层业务审？

首改[根方法](../../../workflows/make-decision/SKILL.md)的
「升级到复杂流程与材料接管」之后、「方法」之前。
新增`business-document-review`显式锚，标题为「业务文档两段审（普通与规划）」。
只对普通与规划生效，复杂与轻档不加这两层。
前写者为P3共用规则、P9根规划与接管作者；本阶段后写，P12随后补规划对象。
共享冲突交lead定唯一写手，审者不裁作者权限。

「本包文件怎样交给下一位？」小节写当前普通对象：
实际spec本包需求/唯一验收/追踪/全局设计增量、独立Phase全文与index本包行。
给出实际路径与锚，不把文件名或声明清单当正文。
相关已完包接口与共享定义须读全文，或沿可读原指针实际打开全文。
只有声明清单时披露「只能核声明，不能发现未声明冲突」。

审查者按共用十一问落四面，不另造必答问题库。
先判意图：承接需求、边界、非目标、验收在真实产物中有内容。
再判下游：接手者从产物和所指上游能定位首改、命令与成败。
再判一致：双端接口、唯一写主与一事一值对上真实已完包全文。
最后判证据：通过、失败、反例与原件可定位，文件在或跑过不代效果。

本包同源审者未写本包；若确有独立的前置聊天方案卡审，不复用该上下文。
业务Phase不因叫「卡」就被误当前置方案卡；实际整包审也不是聊天卡审。
当前合法身份是unit=spec-maker、make-decision/detail、surface=unit/spec-maker，
沿wh-review现整体计划合同一次提交完整spec、Phase全文map与index。
本层同源与一个外源bundle执行角色同批、同版、互不看发现；bundle按当时
可信配置派全部启用来源，不把旧「异源至多一人」误作只取一个provider。
所称可复用件就是本包的真实单元审查原件：同源原件及外源group/逐源raw。
已有合规身份和四面实读覆盖时直接读同一原ref，不再发同对象正常周期。
对照原件实际所读正文及此后真实改动核当前对象；有影响变化或缺面，
回原作者和原审只核受影响面，不以旧报告顶新内容，也不追hash求许可。

原作者同一上下文改阻塞，原审者只定向复验受影响面一次。
非阻塞建议保原件，不追复看；仍阻塞保未收敛、owner及恢复条件。
未收敛不启动任何下一包、不先落下一包文件；本包修复及不属于下一包生产的安全工作继续，范围或验收变化回原决定人。
原作者不可用则由lead重新指派明确承接者并保原身份与未闭环，
不能把新作者默认为原作者，也不能报「同作者处置」已发生。

两层同源审者各用认证openTask.appendRecord保存普通报告，dir为quality/reviews。
外源沿既有review producer保同次group和逐源raw，不由普通报告伪造provider终态。
两层外源另起上下文、互不读同源发现；原初始结果保留，不因阻塞换源或新增派发。
无法沿合法完整材料载体派发时保具体错误、未覆盖面与原合同owner，不伪stage/unit身份，
不把缺少该路结论写成该路通过，也不冻结同任务合法修复。
头写agent、dispatched_at、origin；正文给实际已读/未读/不确定对象及路径锚、
意图首判、逐面结论、finding双端位置、严重性、原作者处置和未闭环恢复。
原作者另append处置与原审者窄复验原ref，不覆盖旧报告，也不写provider终态。
下一消费者read同一真实ref；自己的保存读回不冒下一消费者实际接收。

### 普通第五步怎样真正消费这份审查？

在planned: skills/spec-maker/SKILL.md的逐包三件保存及回读段之后，
加「本包产物谁审、审完谁接？」节，指根`business-document-review`。
若P10已在该保存点完成现单元审调用，只接其同一次原ref，不再加另一派审。
该节传本包身份、同一作者实例、源需求/意图/已答决定指针，
spec局部锚、完整Phase路径、index路径及行、相关上游全文入口、
写者与前置方案卡/聊天方案卡审者身份和原件，作为现brief正文，不新增字段或schema。
缺任一实际物保原读取错误，原作者补同一物后重新读取，不能空结果成功。
本节保P10原编排与唯一写法，不复制四面判据。

在[普通第五步](../../../workflows/make-decision/flows/normal/SKILL.md)三物保存之后，
加对该节和根本包审的真实调用；同一spec-maker实例接回原发现。
保原spec-clarify读取、三类歧义、十维核对及真实回复续步语义。
保P10的第四步启动、第五步续同一实例，不再另调decision-maker收敛。
第五步「进入下一步条件」明确消费本包真实结果，未收敛不得启动任何下一包或先落其文件；最后一包同样先审再进第六步。
不得新增step、确认点、阶段事实行或完成证据槽。

### 全套文件怎样交最终确认？

在根同一`business-document-review`内写第二小节同名标题。
输入是实际spec全文、index全文、本次作者实际保存/交回的全部Phase全文，
原始需求/真实决定及共享定义全文。用原作者现有保存/交回原件里的实际Phase路径
与index双向核对，不只从index自举集合；文件已保存而索引漏行、索引有行而无全文、
孤儿、重复、断锚各点实物位置。沿原供件取得这个独立对照，不另建清单或进度账。

整体审者未写任何包，且没参加第一层文件审。
本层同源及外源执行角色也同批、独立读同版完整对象；配置来源与失败规则沿前述唯一规则。
它实读本包同次原件，核最终全任务原需总分母、跨包关系及真实未覆盖/变动面，
不逐卡重做已判内容；若同次原件已经覆盖当前全套及五面，实际核对复用依据后
交整体独立读回，不因改成stage名称再开相同范围正常周期，不把单元报告改名顶整体。
按共用十一问落五面：原需每条有承接、双端接口/共享事实一致、
依赖无环无孤儿且前置是真产物、非挑易卡可首改验收、来源链不断。
按跨包关系选择有真实供收接口的卡读其首动作，不用最简单卡充数。
缺任何全文只判实际已读范围，披露不能查未声明冲突，不报全套已审。

单包缺陷回该包原作者，跨包断点回两端原写主，追溯断链回材料作者。
修后原整体审者只定向复验影响面一次，仍阻塞保原未收敛及恢复。
最后判结论的是该独立整体审者，主会话只读回并转原件，不自签。

在普通第六步产物段补全套关联核的真实消费，与现detail可并行。
第五/六步旧「不增加逐模块审」只保不新增聊天方案卡重审，不得解释为取消每包真实产物审。
第六步正文及「进入下一步条件」显式区分：detail读完整decision-log，不以业务文件冒日志对象；
整体核读真实全套，两者原结论与处置都消费、无未处置阻塞才进原第七步。
detail保可选草案原语义；
本包或全套文件审不能代该对象，detail原件也不能代两个文件对象。
第六步结束时分别读取detail与整体文件审的原结论和处置。
未处置阻塞不得进入第七步原最终确认，不移动、重建或取消确认。
provider不可用保原失败与覆盖，不假通过；不为此冻结合法修复。

### wh-review合同怎样避免混成同一审查？

在[make-decision合同](../../../skills/wh-review/contracts/make-decision.md)的
「detail：核对完整方案与真实回答」既有草案/完整日志段后，
加`business-document-boundary`锚和「业务文件审与detail怎样分开？」小节。
边界句明确：普通的实际规格增量/实施计划/索引和全套文件分别审，
对象、身份与处置取根`business-document-review`，两路同批及同次原件复用沿同一方法。
带真实unit=spec-maker的detail是现整包合同；普通stage日志detail是另一对象，不能只看同名枚举互相顶替。
不新增wh-review面、provider轨、可信route、宿主策略或运行时字段。

保direction揭示顺序、detail完整日志、可选规格/验收草案、现lens和失败语义。
`draft_spec_or_acceptance`是逻辑草案槽，不按物理文件数判合法性。
`draft_variant`不是现字段；顶层未知key不能借缺key随意造。
顶层ref只解析一个完整原值；嵌套ref不递归，不能冒正文已送达。
可选映射仅辅助片段定位，不暗改成上游全文包。
当前spec-maker整包已有合法载体，本阶段只消费它，不重复登记或重发同scope。
其他整体对象若没有合法完整载体，交原合同维护者补producer/consumer与投递，
保该面未覆盖；不从局部已注册推所有整体入口或未来业务已经实现。

### 哪些相邻改动必须保护？

P10先交普通三物及方法，P11只加审查消费，P12后补规划对象。
本阶段不改任何steps JSON、provider枚举、材料矩阵、合同测试或登记表。
P10按当前已供真实spec-maker身份接自己的consumer，旧卡面预期冲突由P10原owner修；
不作本卡当前设计许可、不制造循环前置，本卡不扩unit或provider面。
不改当前任务spec、index、日志与其他Phase；唯一整合作者另写实际指针。
不改轻档全部字节，根新增节明确限定适用路线并保同输入内部结果。
不把原审查/失败/取消/未知改成成功，不要求原审者回填卡摘要。

### 八类影响与代价是什么？

| 面 | 本阶段具体影响与回读 |
| --- | --- |
| 接口 | 三物和原需/上游通过现brief交真实路径；下一消费者实际read原件 |
| 数据 | 业务输入只读，审查/处置保原不可变记录，不建第二进度 |
| 权限 | 审者只读业务物与追加自己的报告，改业务物仍归原作者 |
| 运行时 | 复用现七公共行为与直接子代理，direction/detail枚举保持 |
| 测试 | 纯MD用G-2，兼容读数与真实语义判断分开，不改冻结oracle |
| 文档 | 根唯一判据，普通流程/spec-maker/合同只指针，P12后写保普通 |
| 迁移 | detail与包卡报告保原对象；取消指纹不取消来源/索引摘要 |
| 成本与恢复 | 复用合规本包原件，整体只查跨包；回修只复验受影响面 |

目标独立判断约25分钟，沿规格原估算，不作为停止门或节省承诺。
可按本包约12、全套约13分钟安排；来源收集与兼容核对另估15分钟。
独立质量、完整上游与真正变化后的窄复验不能按重复操作删除。
完整方法作者执行与两侧接收工时另记实际，不包含在上述文件审判断估算内。

## 这一 Phase 怎么验收？

本阶段非作者的独立测试者按规格验收十二首次判断两个真实对象。
本卡只把本地可观察子结果分开，不另写通过标准。

### 验收 1：本包真实三物被独立四面审

验收一从P10真实普通包开始，审者实读三物与相关上游全文，
交四面结论、实际首动作及可定位原件；观察原作者接回真实阻塞并窄修。
数据是同一真实包及其缺Phase、缺本包AC、缺index行的受控变体。
身份按真实作者/审者原件核；需测试错误声明时只在显式受控副本引用实际作者作错误审者，
观察拒绝自审，不冒一次真实业务自审已发生。
独立判者依据原需和实际材料核错对象被点名，根本没做不能冒通过。
两份独立判定原件的inputs须指实际同源/group逐源原文、原作者处置、原审窄复验及
下一消费者打开同ref的实际读回原答；只是定位原始件，不另造证据槽或完成标准。
计划原件为planned: quality/reviews/p11-package-artifact-review.md及
planned: quality/evidence/build-code/P11/package-independent-assessment.md。
身份冲突、缺源或目标无法判时只停该验收面，回相应原供件者恢复。

- **怎么验**：只能人读；按`specs/delivery-quality-routing-cost-20261130/phases/P11-normal-artifact-review.md#怎么验证`的完整方法协议，独立执行单元实际read本包三物与上游，对缺件/身份冲突保具名未收敛；不以指针存在判业务完成。
- **测试数据从哪来**：按`specs/delivery-quality-routing-cost-20261130/phases/P10-normal-spec-maker.md#实物供件怎样交缺了谁补`由P10/T001提供未来真实普通样本与本包实际三物；供件者为其同一spec-maker，另给原需与已答决定；缺物变体只改受控副本。
- **怎样算通过**：按`specs/delivery-quality-routing-cost-20261130/spec.md#验收-12普通文件本包与全套各有审`唯一判据；本包四面结论分别落实际正文，真实原作者处置及原审一次窄复验可读，根本没做/缺件不能交下一依赖包；唯一标准见spec AC-ROUTE-012，不以命令数判。
- **证据是哪一份**：planned: quality/reviews/p11-package-artifact-review.md；planned: quality/evidence/build-code/P11/package-independent-assessment.md；当前语义未执行，incomplete。
- **谁判**：未指派，由`lead`在本Phase实施派发前指定非作者、且不是本层被验收业务审者的独立测试者；其实际agent与上下文差异写入planned: quality/evidence/build-code/P11/package-independent-assessment.md，Phase交回前判断。
- **什么条件停手**：缺任一物、原需/上游不全或身份冲突只停本包消费，回原提供者/派发者补同一对象；方向或AC要改交原决定人，其他安全工作继续。

### 验收 2：全套文件跨包独立审后交原确认

验收二由另一位未写任包、未参加第一层的人读完整真实套件，
独立交五面结论与跨包接口断链两端位置，原作者修后原审窄复验。
数据取同一全套及只改一端真实接口的受控副本；另保Phase文件而仅删其index行，
仍沿作者实际保存/交回路径核出漏行，不能由被破坏的index自己定义全部集合。
原值/坏值/供收两端锚在派发前由独立测试者记录，不预造业务字段。
日志detail仍保原结论，整体未收敛不得进入原最终确认。
计划原件为planned: quality/reviews/p11-overall-artifact-review.md及
planned: quality/evidence/build-code/P11/overall-independent-assessment.md。
源不全、断链未处置或审者复用时，保未收敛与具名恢复，不假全套通过。

- **怎么验**：只能人读；按`specs/delivery-quality-routing-cost-20261130/phases/P11-normal-artifact-review.md#怎么验证`的完整方法协议，另一独立执行单元实读全套spec/index/Phase及源，观察真实接口一端破坏和原作者恢复，核第六步分别读取detail与整体结论。
- **测试数据从哪来**：按`specs/delivery-quality-routing-cost-20261130/phases/P10-normal-spec-maker.md#下一消费者拿什么继续`接T001同一未来真实普通任务全套及相关共享全文；从实际供收接口只改一端形成副本负例，独立测试者先记原值/坏值/两端位置，不由方法自算预期。
- **怎样算通过**：按`specs/delivery-quality-routing-cost-20261130/spec.md#验收-12普通文件本包与全套各有审`唯一判据；整体五面结论独立可复读，断链两端被定位并回原写主修、原审只窄复验一次，detail对象/原件另保，未收敛不进原最终确认；第一报告改名不成立。
- **证据是哪一份**：planned: quality/reviews/p11-overall-artifact-review.md；planned: quality/evidence/build-code/P11/overall-independent-assessment.md；当前语义未执行，incomplete。
- **谁判**：未指派，由`lead`实施派发前指定未写任包、未参加第一层且不是被验收整体审者的独立判者；实际agent与隔离来源写入planned: quality/evidence/build-code/P11/overall-independent-assessment.md，Phase交回前判断。
- **什么条件停手**：任一真实全文缺失、身份复用、接口断链未处置或source trace断裂，只停全套与原最终确认的依赖面；回相应原写主补同一对象，不重做已验安全工作。

根本没做：只有detail或方向方案包卡审，没打开真实文件，
两层文件审都判未取得；同一报告改名也不能成为另一对象的结论。

## 怎么验证？

真实方法消费是主证，当前兼容命令只证相邻合同没有被方法插句破坏。
纯MD且无新增运行时代码行为，按G-2；不制造产品红绿或修改测试求绿。

### 哪些完整方法由谁实际执行，不能由文件审替代？

按[全局双版本协议](../spec.md#全局验证策略)落实
[原题1801与用户1808](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-007-n010-twelve-skills-original-question.json>)。
用户要求每个改写技能各由两个子代理执行改前/改后版本；
这不是把四个写入路径数成四个独立技能，也不是只读四处文件。
本阶段实际方法是spec-maker普通包完整方法，以及make-decision普通档完整链。
根流程与normal是后者同一入口及适用分支；wh-review合同是其配套边界依赖，
不虚造一套可独立执行的合同技能，不要求非适用的复杂十五步跑一遍。

每一方法分别由未写本阶段的改前作者、改后作者在隔离上下文实际执行全文。
各侧另有未参与该侧写作的接收者，只拿该侧完整产物实际消费并交原答；
两侧作者与接收者不互看对方方法、产物或预写答案，不拿同一对照作品喂另一方法。
本阶段独立测试者最后读取两侧完整作品和接收原答，核顺序、漏项、输出、恢复。
它不是用自己的一句判断代替两位接收者，也不由生产作者自签可用。

| 实际方法与执行边界 | 每侧作者必须真的交出的完整输出 | 每侧接收者实际做什么 |
| --- | --- | --- |
| spec-maker普通包完整方法；从本次真实普通原需/已答决定启动，沿P10实质ordinary-package-work全文走收敛、澄清续步、规格/全局设计、独立Phase和保旧index，再到本包审查及原作者处置、下一依赖包或全包交回 | 当次完整聊天方案与真答/待答原件、实际spec和全部本次Phase与index全文、本包身份/写集/上下游、实际审查与处置原ref、实际终点和续步动作；不能只交三物清单、已有P10作品或新增审查段 | 下一个包的独立接手者打开这次作者产出的三物全文及相关上游，定位本包FR/AC、首动作/验法/缺件恢复，实际消费完整输出并记录能续哪一步；无真实下一包时由原最终收件者核全包交回，不假造包数 |
| make-decision普通档；完整根方法及normal全文与匹配依赖，从真实入口/普通选择走调研与问答、同实例逐包生产、适用文件审与detail、原最终确认、授权内实施/测试/整次代码审、反思交接和原收口 | 当次完整decision-log、真实问答/选择/确认原件、各包实际spec/Phase/index、两层文件审与detail各自原件、作者处置、实施diff/测试/代码审/交接及适用交付原件，或按原方法具名未触发/待答/不可用的真实终点；不能只给P10已成三物或只执行第五/六步 | 原流程的独立验收/交接接收者从这次完整业务与原件逐步核可续条件，实际读交接定位真实下一动作、确认/阻塞与恢复；核第五步收敛后接下一包、第六步两对象分离和第七步未答不能实施，不以方法全文已读代执行 |

before由独立测试者在全部前写者实际交回后、本Phase首次修改前，保存完整方法组、
规则/模板/脚本与实际逻辑路径映射；包括P9根全文和经P10交回的当前普通方法。
after取T002最后改动后的本Phase最终全文及匹配依赖；不能用初始HEAD代前写交回。
相依文件按一致组取版本，各方法仍分别有自己的完整执行与接收原件。
组内多文件变化只解释本阶段组效果，不声称某一个文件或某个词单独改善质量。

同一合法真实普通输入由P10原作者与原任务主持在派发执行前交给两侧：
普通选择原ref、原需、已答决定及相关上游全文；不把本任务复杂身份改标普通，
不拿受控fixture或历史C08冒真实普通正例。P10既成三物可供文件审正例，
但整法作者须各自产完整作品，既成三物和旧审查结论不能充当新执行输出。
原主持给两侧合法隔离工作副本/材料映射，保真实任务身份与各自原始作品；
不并写同一权威，也不把证据另存成功冒公开发布成功。
普通样本的实施/交付只在该样本原授权和写集内，不扩大本P11四MD写集。
需要本次新答复/确认时由原主持按原确认点展示实际对象并取得适用真实答复，
各侧原作者据真实来源续步；不能拿历史选择或推荐冒本次新稿确认。

独立测试者在实施派发前具名方法作者与两侧接收者，原主持负责合法输入、
真实答复及映射；前写者负责匹配版本。缺任一物只停该执行面，保缺件/owner/
恢复条件，回原提供者补同一物后续原上下文，不把setup或待答判方法质量差。
旧方法能做的如实执行，本来通过保原产物；旧无两层文件审明确no-old，
新分支单列新版结果，不伪造旧红，也不减弱改后两个真实文件审对象要求。

每方法两侧各保完整方法/依赖、真实输入ref、执行动作与完整原始产物、
实际终点、接收者实际动作和原答，以及测试者的对应结论；经现appendRecord/
capture留日期编号原ref。逻辑位置为planned: quality/evidence/build-code/P11/
method-comparison/，按实际方法名和before/after分别定位，不造新schema或第二账。
这套对照在T002最后改动后、本Phase交回前安排；T001本包首判先交T002，
完整方法结果回填对应原引用，不倒置依赖，不重派已完成的本包文件审。
缺完整执行/接收原件时整法效果记incomplete，不能因文件审有效称整法已验证。

整法必失败反例：只列文件名却没产完整三物、只审既成P10文件就称方法执行、
跳过未答确认、用第一层报告改名顶全套、从未消费交接却说接收完成。
独立接收者须指出缺失动作/正文与受影响续步，不能因兼容命令0判成功。
文件审负例仍保原业务件只读，在显式受控副本中依同一逻辑路径映射变更；
原作者同一上下文修坏端，保坏件、修法及原审一次窄复验原件。
相关上游/共享定义缺全文披露只能核已读范围，未来未取得不冒当前已通过。

兼容命令一为：
`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'`。
命令二为：
`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: every numbered step'`。
合同边界需要核时，追加具名相关集合：
`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/wh-review-detail-incomplete.test.mjs tests/contract/ui-stage-review.test.mjs`。
只在本阶段改动实际影响这些面时执行；引用已验前置原件，不机械重跑。
保P10已定窄TCR/新旧语义，新增不符回本阶段原作者，不改冻结断言消音。

### 哪些失败必须看见，谁恢复？

缺任一物时指出实际路径、索引行或spec锚，原spec-maker补同一物。
接口冲突时保两端位置和实际写主，不让读者裁新产品值。
审者身份冲突回派发者重派合规独立实例，不换键伪异源。
方向/验收变化交原决定人，主会话只问真实未定轴。
历史失败只按其当时原件解释，不能用过去派发前受阻推当前机制仍不可用。
每次来源实际终态/读取/覆盖沿当次group与逐源原件；不重试非法输入、改host或伪provider键。
不以同源替异源，也不从本地未调用推接收侧没收到。

本阶段未新增无人逐步调用也会跑的触发器，未新增外发入口。
实际diff只有四MD，由独立审者核边界；当前源读和本地报告保存可证，
未来provider处理、发布及接收侧独立读回未发生，保持未验证。
已有宿主派代理的发送与接收读回仍按原件记录，不能只写「调用了」。

### 出错时怎样退回？

按首次本Phase改前的前写者交回版本，撤回本阶段受影响hunk，
保P10产物、共用内核、其他根修改、全部旧失败及原始输入。
最小可撤单元是根业务审节与spec-maker/normal调用的成组接缝；
合同指针可单独撤，但不能因此声称provider已承接文件审。
跨文件互依须档B受控真退，由没写回退步骤、没做本卡改动的独立读者判。
恢复五问为回到基准、补偿做到、他人改动未动、失败原件保留、耗时符合约定。
估计回退10分钟含验证，执行时回填实际；不是产品执行停止时长。
无数据库/权限/外部发布，仓内MD可逆，不可逆数据补偿不适用。

若无法安全撤hunk，保当前输入，交本阶段唯一开发写手局部修，
lead在实施派发时指名该写手及独立复验者；最晚本Phase审查前补齐身份。
当前设计不把泛称「owner」冒成已指派的未来实例。

预演一：保存前误派审查，审者看到Phase不存在；回原作者修保存→审顺序。
预演二：P12后写盖掉普通对象，diff读回普通语义丢失；回共享写手恢复该段。
预演三：全套审拿第一层报告或缺共享全文；原派发者补独立身份与完整读取。
以上是未来预演计划，当前未真退，不宣称恢复演练已过。

## 下一消费者拿什么继续？

下一依赖包拿本包真实三物、四面原件与未闭环；最终确认拿全套五面及日志原结论。
P12拿本阶段交回根`business-document-review`和合同`business-document-boundary`，
在同节补规划对象并保普通语义，不另开产品轴。
P19只读本地首判原件并核最终装配，不替本阶段补首判。
未收敛的具体对象、提供者、恢复条件随原件交，不以future路径代当前产物。
当前所有未来业务原件均未产生，路径带planned前缀；设计质量另有独立原件。

## 派发预算

本Phase一个执行父上下文研究、选最小、写卡和处置，不把研究与设计横拆。
[七步流程](../../../skills/phase-maker/SKILL.md#流程从上下文到可回读的产出)
决定当前设计读取与产出次序，未来实施仍沿run-phase三角色七步。
本卡自派一份同源冷读/对抗，另一次同实例首卡回读，原件各自保存。
首卡回读不读前份结论，只沿卡内指针答六项与三句。
异源另起独立上下文补盲；现入口不可用保原失败，不由同源冒补。
实质发现同作者改，原审者只定向核受影响面一次，不另开正常整轮。
未来每包与全套是不同业务对象，整体审者与全部第一层身份分离。
质量与可并行读材料可并行，同一MD按前写者交回和单写主串行。
不设数字派发预算、3KB、文件数、时长或重复次数硬门。

## 每张任务卡怎么写？

任务一首判每包实际文件，任务二首判全套跨包，连续实现与验证留在各任务内。

### 任务 1：本包真实文件审后交下一依赖包

为什么做：只审方案卡会漏真实Phase/规格/index的缺件和错接口，下一位无法开工。
交付什么：下一依赖包收到实际三物、独立四面结论及原作者窄修原件。
不做什么：不新建review面、provider轨、运行时代码或第二套写法。
前置：共用规则与P10普通生产者真实交回，实施时读当前三物及上游全文。
怎么做：先读normal第五步和材料矩阵，首改根business-document-review本包节，再接保存后消费。
怎么验收：按规格验收十二本包半观察同真实输入，缺物与身份错配必须点名。
证据：本包审查和独立判定各保唯一原件，当前均planned，不冒目标已测。
下游（含何时停）：未收敛不交下一依赖包，回原作者同会话修，其他安全工作继续。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P12为当前decision-log工作包12真实原卡别名；N-015原用户004 seq3106及工作包12 D-1/D-3/D-5；FR-ROUTE-025；AC-ROUTE-012本包真实三物四面独立结论，沿ORACLE-ROUTE-012首次判本包子结果。
- **输入**：G-2文档无新增运行行为，无新增runtime，不修改执行逻辑；P3/T001及P10/T001交回当前全文、真实普通三物与上游/共享全文；P10作者在本Task首改前提供，独立测试者读回；当前只设计不等待未来实现。
- **文件 / 符号**：owner=documentation；`workflows/make-decision/SKILL.md`、`skills/spec-maker/SKILL.md`（P10先创建）、`workflows/make-decision/flows/normal/SKILL.md`、`skills/wh-review/contracts/make-decision.md`；N/A — 非代码方法文档；具体business-document-review、business-document-boundary与normal第五步增量见逐文件责任；只读符号openTask/appendRecord/resolveMaterialRefs。
- **动作**：先保首次本Phase改前交回全文及依赖；根定义实际对象/四面/身份/窄复验；同一spec-maker保存后沿现单元调用/brief交真实三物；同源和配置全源同批，已有合规同次四面原件直接复用；normal第五步读原文与处置，未收敛不启动任何下一包或先落其文件。
- **输出 / 失败**：真实三物与四面原件；缺Phase/spec验收/index行点名断点，身份复用点名冲突，只给声明披露未声明冲突不可查；阻塞由同一作者修，原审只窄复验一次，仍未收敛不交依赖包。
- **边界 / 禁止改动**：只限本Task所列四MD局部；不改steps JSON/runtime/矩阵/tests/catalog/其他Phase/本任务spec/index/DL；不覆盖P10或P9/P3先交字节，不改flows/small全部字节与同输入结果。
- **依赖**：P3、P10
- **测试层级 / 技能**：G-2按“哪些完整方法由谁实际执行，不能由文件审替代？”唯一协议，在Phase末分别保完整方法的两侧输出/独立接收，不以本Task文件审代替；主技能testing-system-blueprint；静态合同只辅助；非UI无浏览器，未新增网络/DB/服务；关联AC-ROUTE-012本包半与本Task具名兼容命令。
- **场景 / 夹具或服务**：P10真实普通包及只缺Phase/只缺本包AC/只缺index行的受控副本；只给包卡/detail无实际文件读取为根本没做；作者自审/包卡审者复用必报身份；原数据只读，受控副本原坏件保留作证，不当临时垃圾删除。
- **RED/GREEN 门禁命令**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'
- **预期退出码**：既有客观检查预期0；不执行RED，不宣称目标RED；替代未执行，结构接纳不等于GREEN或阶段完成；旧本来过保过，旧无本层业务文件审记no-old，setup失败不冒目标RED。
- **RED 目标失败**：ORACLE-ROUTE-012-PACKAGE；只审方案或detail从未读三物、任一物缺失、身份冲突仍称四面已审，独立判者必须判本包未成立；未运行不写已红。；断言：本包缺件审查拒绝将未齐三物交下一依赖包。
- **RED 证据**：N/A — 理由：G-2纯文档无新增运行行为，不修改执行逻辑；风险为普通接手者误把包卡或日志结论当真实三物文件审而漏掉缺件；客观替代为make-decision-flows用例重放与独立完整方法文档审查，逐件复读真实spec增量/Phase/index与缺件、身份负例；断言本包缺件审查拒绝将未齐三物交下一依赖包；替代未执行。
- **GREEN 判定器**：ORACLE-ROUTE-012-PACKAGE；非作者且未审前置方案卡/聊天方案卡的审者实读真实三物和相关上游，四面结论逐处落正文，原作者处置/原审窄复验可读，缺件/身份坏例得到具名未收敛并不交下一依赖包。
- **证据**：planned: quality/reviews/p11-package-artifact-review.md；planned: quality/evidence/build-code/P11/package-independent-assessment.md；planned: quality/tests/p11-package-compat.output；实际处置/窄复验/消费者读回原ref由package-independent-assessment.md的inputs定位；before/after全文与匹配依赖见planned: quality/evidence/build-code/P11/before-method-map.json及after-method-map.json；各方法完整作品/接收原答见planned: quality/evidence/build-code/P11/method-comparison/。
- **覆盖上限**：只证本包对象、真实读取/独立性/回修与下一依赖消费；不证全套跨包、provider真实处理或接收侧，亦不证本Phase设计已实施。
- **停止 / 恢复**：缺任一物回P10原作者补，同一作者续写；身份冲突回lead重派合规读者；方向/验收要变回原决定人；不可重试外部失败保unavailable且不重发，修复本任务的合法工作继续。
- **完成**：前置（不作完成条件）=兼容命令/结构读取及退出码；完成条件（只写效果）=独立执行单元据同一原需与实际三物判断本包审、坏例与回修，下一消费者读回同一原件；尚未执行记incomplete，判者由lead实施派发时具名，时点为本Phase交回前。

### 任务 2：全套文件另审后交原最终确认

为什么做：各包单独可用仍可能接口相互矛盾，原日志审不能发现未读的文件断链。
交付什么：独立全套五面原件、双端冲突定位与原作者处置，detail对象和结论另保。
不做什么：不逐卡再审内容，不将第一层报告改名，不新增确认或改变原日志审。
前置：任务一各实际包已交回，真实全套spec/index/全部Phase与相关原需/共享全文齐。
怎么做：先读normal第六步与合同detail段，再写根全套节、接第六步两对象并行读取。
怎么验收：从真实跨包接口挑供收两端改坏一端，独立审者指出两端并核最终确认续步。
证据：全套五面、日志detail、原作者修法及同审者定向复验原件分开。
下游（含何时停）：未收敛不进原第七步确认，回两端原写主修，P12读共享边界继续。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P12为当前decision-log工作包12真实原卡别名；N-015原用户004 seq3106及工作包12 D-2/D-3/D-4/D-5；FR-ROUTE-025；AC-ROUTE-012全套五面独立结论与接口断链，沿ORACLE-ROUTE-012首次判全套子结果。
- **输入**：G-2文档无新增运行行为，无新增runtime，不修改执行逻辑；T001原包审原件、全部实际spec/index及作者实际保存/交回Phase全文（与index双向核）、原需决定与共享定义；同一业务作者在本Task派审前提供；独立测试者回读，不用未来空件或本包报告改名。
- **文件 / 符号**：owner=documentation；`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`skills/wh-review/contracts/make-decision.md`；N/A — 非代码方法文档；具体business-document-review、business-document-boundary与normal第六步增量见逐文件责任；只读符号openTask/appendRecord/resolveMaterialRefs。
- **动作**：以作者实际保存/交回Phase与index双向核全套及第一层同次原件；另派未写任包/未参加第一层的整体审者；同源与配置全源同批，复用已验只核真实新增全套关联；normal第六步与detail可并行但原件/结论分开；原整体审者只定向复验，未收敛不给原最终确认。
- **输出 / 失败**：全套独立五面与detail各自原结论；接口坏例指明供/收两端实际文件锚、写者和恢复；缺全文披露覆盖，不把第一报告改名或detail空发现当全套通过；原作者回修与同审者窄复验保原件。
- **边界 / 禁止改动**：只改根/normal/合同本任务局部，spec-maker仅消费任务一现段不重写；保十一slug/原确认/复杂路线/轻档字节，禁止steps JSON/runtime/tests/provider/现历史报告和其他Phase/本任务spec/index/DL写入。
- **依赖**：T001
- **测试层级 / 技能**：G-2完整方法按前述唯一协议于本Task最后改动后交回前执行；跨包文件首判仍独立，主技能testing-system-blueprint；静态步骤/合同兼容辅助；非UI无浏览器，无新外部服务或持久数据消费者。
- **场景 / 夹具或服务**：同一真实全套正常件及只改一端真实接口值的受控副本，原值/坏值/两端锚由独立测试者从实际文件记录；缺共享全文/依赖孤儿/trace断锚/第一层审者复用/同报告改名各须具名不足；保原坏件不改真实业务史。
- **RED/GREEN 门禁命令**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: every numbered step'
- **预期退出码**：既有客观检查预期0；不执行RED，不宣称目标RED；替代未执行，结构接纳不等于GREEN或阶段完成；旧本来过保过，旧无本层业务文件审记no-old，setup失败不冒目标RED。
- **RED 目标失败**：ORACLE-ROUTE-012-OVERALL；只拿detail或第一层原件改名、漏全文、双端接口冲突未处置仍进入最终确认，独立判者必须判全套未成立；未执行不伪红。；断言：全套断链审查拒绝将未收敛接口交原最终确认。
- **RED 证据**：N/A — 理由：G-2纯文档无新增运行行为，不修改执行逻辑；风险为最终确认组织者误把第一层报告改名当全套审而遗漏跨包接口断链；客观替代为make-decision-flows用例重放与独立全套方法文档审查，实读全套spec/index/Phase与相关共享全文；断言全套断链审查拒绝将未收敛接口交原最终确认；替代未执行。
- **GREEN 判定器**：ORACLE-ROUTE-012-OVERALL；独立整体审者实读完整对象与源，五面跨包可复读，接口负例点两端并回原作者同上下文修/原审窄复验；与detail原件分开且未收敛不进原确认，不能按报告数量或退出码判。
- **证据**：planned: quality/reviews/p11-overall-artifact-review.md；planned: quality/evidence/build-code/P11/overall-independent-assessment.md；planned: quality/reviews/p11-detail-original-ref.md仅指真实detail原件不复制；planned: quality/tests/p11-overall-compat.output；处置/窄复验/确认组织者读回原ref由overall-independent-assessment.md的inputs定位；各方法双侧完整执行与独立接收原件见planned: quality/evidence/build-code/P11/method-comparison/，未取得记incomplete。
- **覆盖上限**：证本套业务文件跨包判断及原确认续步，不替代第一层内容审/真实provider接收/产品实现效果，P12规划对象不在本卡代判。
- **停止 / 恢复**：单包问题回该包原作者，跨包问题回两端写主；方向/验收变化回原决定人，写主冲突交lead；原整体审者只定向核一次，仍阻塞保未收敛/具名owner/恢复，不开始原最终确认。
- **完成**：前置（不作完成条件）=步骤与合同可读/兼容命令退出；完成条件（只写效果）=未写任包且未审第一层的执行单元核真实五面对象、断链负例/原作者处置/窄复验、日志detail分离与最终确认续步；未执行记incomplete，具名判者由lead实施派发时安排，本Phase交回前判断。

## 机器字段（校验器用，人可跳过）

- **阶段编号**：P11
- **全局规格**：`spec.md#实现设计全局权威`
- **范围**：普通任务实际三物本包审及全套跨包审的四MD方法增量；规划对象由P12后写，生产代码不在本Phase设计写集。
- **写入集**：phases/index.md#execution-index；sha256=303383dce6e746ba74113996ad272881bbdfa36f2274361ceb7f8f8ad36686fc
- **依赖**：P3、P10
- **消费者**：P12规划文件审、普通下一依赖包作者、原最终确认组织者与P19最终汇合
- **gate_cmd**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'
- **oracle**：ORACLE-ROUTE-012
- **evidence_path**：planned: quality/evidence/build-code/P11/independent-acceptance.md
- **STOP**：缺源/缺物/身份冲突或断链未处置只停该依赖消费；原作者同上下文修，原审仅窄复验；范围/验收回原决定人，不以provider失败冻合法修复。
- **覆盖 AC**：AC-ROUTE-012
- **Done**：前置（不作完成条件）=本卡结构与兼容命令；完成条件（只写效果）=AC-ROUTE-012由独立非作者按真实三物四面/全套五面、断链负例/同作者处置/原审窄复验与消费者读回判断，当前档位incomplete，原件planned: quality/evidence/build-code/P11/independent-acceptance.md；本轮设计质量不代产品效果；完整方法执行与独立接收另按本卡唯一协议保原件，未取得不能称整法效果已验证。

### 编号怎样对应？

| 正文 | 机器编号 | 来源到判定 |
| --- | --- | --- |
| 任务 1 | T001 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-ROUTE-012-PACKAGE |
| 任务 2 | T002 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-ROUTE-012-OVERALL |
