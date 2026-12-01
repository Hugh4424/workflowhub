# Phase P14 — 成本结论有原件，估算有用途，复盘按时机走完

<a id="phase-P14"></a>

## 哪些节必须写，哪些可以省？

本卡写给未来实施父代理和独立测试者，当前仅完成设计。
以下必要节均为written；命令与业务效果尚未执行，验收为incomplete。
本卡不是末验收，最终跨阶段联合检查归阶段十九。
UI、服务、数据库、发布与外部凭证不适用：交付全为现方法文字。
所有计划证据以planned:标明，不把尚未存在路径当已交原件。

## 本 Phase 服务哪些需求与意图？

当前日志包七与包十一没有旧模板所称的逐包四列表；沿真实标题和R/N引用，
不编包行号。意图正本仍为日志及其原始需求翻译，下面只列本卡责任。

| 需求 | 原文定位 | 本卡承接 | 未承接去向 |
| --- | --- | --- | --- |
| R-003 阶段花销可查 | `decision-log.md#工作包-7成本账可读估算只留有人读的`原始需求、最终决定D-1/D-3/D-4 | 账行、两端原件和有限的可省/无发现/未证明结论 | 采集器和静默门修复归原工具owner，不扩本卡 |
| R-007 估算与去重 | 同包D-2；父PRD任务七 | 留有效估算及真实消费，执行策略可选，必要复验保留 | 不发自动预算调度器或新预算门 |
| N-010 产物技能重写 | `decision-log.md#工作包-11产物技能重写`最终决定；原用户seq753/1808 | stage-reflection完整方法按读者时机整理并做同输入对照 | 其余方法分别归已认领阶段 |
| N-013 单元技能提速 | 原题seq2397＋真用户seq2404 | 本卡仅遵循复用已知、成稿并行审查、只设计差异的执行纪律，不冒五技能提速交付 | decision-maker归P4、spec-maker归P10、task-maker归P9、phase-maker归P7、run-phase归P16，共用规则归P3；各原作者供去一处重复阅读及判断项不减原件，本卡不代签用时改善 |

## 设计必须逐条有源（唯一判据）

沿`skills/spec-plan/templates/phase-template.md#设计必须逐条有源唯一判据`。
本卡选择复用既有能力，新增脚本、schema、writer、字段和机器状态均为零。

| 产物 | 源 | 删除后受损 | 结论 |
| --- | --- | --- | --- |
| 成本读取与四件结论 | R-003，包七D-1/D-3/D-4 | 收口者仍只能看计数，不能确认重复两端 | 保留 |
| 估算说明及真实消费者登记 | R-007，包七D-2 | 可被机器读的数值被误删，计划缺项后果不可知 | 保留 |
| 三时机全文整理及实际消费 | N-010/N-013，包十一 | 读者仍跨节拼、写完就冒完成 | 保留 |
| 术语表stage-reflection指针 | N-010，包十一配套 | 全文换序后原行号指错含义 | 保留为节锚指针，不增第二定义 |

## 这一 Phase 交出什么？

阶段收口者能用真实账和两端原件判断能省什么；计划者保有可用估算；
执行者在开工、真单元完成和阶段末各走对完整方法。
三个结果分别由T001、T002、T003首判，均在本阶段交回。

改前已有账本解析、成本分支、单元和阶段读回接口。
缺口是成本读后没有完整结论协议、模板少缺项后果且消费者登记漏真实链，
全文的实际时机与读者动作又散在多个主题节。
改后仍是原文件和原底座；同一writer先形成成本和估算语义，再交完整重排版本。
本阶段先判验收十五、二十五、十六，阶段十九只在最终字节上联合复核。

选择：一位writer在同一Phase交成本方法和完整三时机重排。
替代一是只补一段成本句，适合旧结构已经可直接执行时；这里会漏表达结果。
替代二是新脚本或第二本账，增加权威与维护面且无独立新需求，因此不选。
若完整重排破坏既有条件，回原作者按保全表修，原正文与失败原件保留，
只撤本次有归属增量，不覆盖前写者字节；不把重排延期给最终验收。

## 为什么现在做，依据是什么？

父PRD任务七和日志包七/十一决定是产品依据，当前规格Appendix A为唯一AC。
用户反对3KB等死帽；原题和真答是任务库source-recovery的001、003、004、005，
恢复件006仅作导航，不把助手建议或摘要当用户原话。

真实静态链为`runtime/task/stage-cost.mjs`的parsePhaseBudget→evaluateStageCost，
经`tools/cli/check-stage-steps.mjs`的runStageStepsCheck进入closeout与step_gate.cost。
另有`tools/cli/measure-main-agent-cost.mjs`的phaseBudget/readCostLedger独立读取链。
总额解析、软硬值比较、CLI只打印预算和独立作者用估算排测试，必须分开说。
root已撤销误用的buildPlanEstimateSummary概括名，不造同名函数补空。

`stageCost=null`且未进入求值的现路径不是已检查通过。
独立读者须先确认phaseRef/materialRoot和实际分支；缺指针由实施父代理补合法输入，
若原reader仍静默，提交原工具维护者修复，保实际报告与限制。
本卡只在方法明确未检查及其影响，不把null改为成功，也不扩成采集平台。

当前任务成本仍只有旧make-decision行；root确认本轮真实开工点为
2026-11-30T13:38:48.939Z，尚未在本阶段末留账。
本设计父代理只读，不能record、reset、重启窗口或代root写当前阶段账。

## 开始前读什么？

先核认证cwd、分支和HEAD，再读以下实际材料：

1. `AGENTS.md`、`CONSTITUTION.md`、`constitution-checklist.md`、`specs/Principles/README.md`及相关正文、`docs/standard-workflow.md`、`docs/delivery-closeout-charter.md`。
2. 当前`decision-log.md`包七/十一、当前`spec.md`的验收十五/十六/二十五、`phases/index.md`及P3/P6/P7/P8/P9卡真实交回。
3. 任务库`quality/evidence/build-plan/phase-contexts/quality/2026-11-30-017-quality-design-timing-correction.md`、`2026-11-30-015-p14-requirements-background-final.md`、`2026-11-30-021-p14-context-timing-corrected.json`；074源检查只证指针。
4. 任务库`quality/evidence/decision-maker/p7/research.md`、`design.md`、`handoff.md`和p11同名三件；不重新测已知数字，不采用旧行数硬帽或旧的全局零consumer结论。
5. `skills/spec-plan/SKILL.md`及其模板；`skills/stage-reflection/SKILL.md`全文；`skills/stage-handoff/SKILL.md`的第五行及成本消费；`GLOSSARY.md`复盘指针。
6. `skills/material-writing/SKILL.md`、`skills/spec-specify/SKILL.md#技能写作规范wr001`、writing-for-agents实际方法、`skills/backend-testing/SKILL.md#自动作业与对外传输`。
7. 下述真实实现与定向合同；生产代码只读，任何行为变更需回原owner重新收窄设计。

### 开工就绪表

这些检查只确认前置，不签业务质量；未来实施父代理在前写者交回后执行。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `node --version` | 0 | planned:`quality/tests/P14-node-readiness.json` | 机器 | P14实施父代理 |
| `shasum -a 256 GLOSSARY.md skills/spec-plan/SKILL.md skills/spec-plan/templates/phase-template.md skills/stage-reflection/SKILL.md` | 0 | planned:`quality/tests/P14-method-readiness.json` | 机器 | P14实施父代理 |
| 逐件读回前写者完整方法、工具实际版本及成本输入/分支 | 能说出当前版本、真实消费者、缺源及恢复；摘要和哈希不代正文 | planned:`quality/evidence/build-code/P14/readiness-consumption.md` | 人 | P14实施父代理与未参与实现的独立读者 |

机器行只读真实对象并返回非空版本或摘要，依现readinessProbeArgv允许面执行；哈希不证明方法语义。
原单卡结构命令仍在“怎么验证”和gate_cmd，由普通capture运行，不作为就绪机器探针。
前写卡、完整方法、实际工具版本和真实双端来源由父代理逐件读回并留capture/人判；缺哪一件只停其依赖写入。

## 每个文件由谁改，先做什么？

未来完整repo写入集恰为四个Markdown：
`GLOSSARY.md`、`skills/spec-plan/SKILL.md`、
`skills/spec-plan/templates/phase-template.md`、`skills/stage-reflection/SKILL.md`。

| 文件 | 上游实际供件 | 本卡首改与责任 | 后写者 |
| --- | --- | --- | --- |
| `skills/stage-reflection/SKILL.md` | 当前完整方法及P3导航 | 同一P14writer先T001成本语义，T003再全文整理；不能拆给两个并发writer | P17只消费本次结果，不返写本方法 |
| `skills/spec-plan/SKILL.md` | P6窄责任→P7完整写法→P9新家窄指针 | T002只估算、用途和缺项口径，保前写者全文 | 最终联合只核真实字节 |
| `skills/spec-plan/templates/phase-template.md` | P7方法引用、P8兼容搬位→P9同构句 | T002成本节及消费者登记；不重排其它模板规则 | 最终联合只核真实字节 |
| `GLOSSARY.md` | P6已交回术语表 | T003只把stage-reflection行号改实际节锚，含义一致给no-change依据 | P17后来只接stage-handoff相关指针 |

Phase显式依赖P3、P6、P7、P8、P9；前写真实交回后才能编辑共享路径。
T001与T002的调研和只读准备可并行；写入均由同一实施writer串行。
T003等二者交回，在同一完整版本上收敛，不能抢写并覆盖成本段。
本轮before取全部前写者交回、P14首改之前的完整相关方法与依赖；
after取P14最后变更后的完整方法及匹配依赖。

### 成本结论怎样写才有依据？

T001把现方法第3步展开成“记录、读回、比较、结论、交给下一次动作”。
保原record时机、身份、首笔start-ref、非重叠续窗、失败码及27列原字节边界。
先读账行的真实窗口、活动分钟、命令数、外部等待、五数及缺报。
三类候选为重复取证、空转、重复派发；只在可读两端的范围内判断。

每条可省动作交四件：账行；两端操作原件；同命令、同输入、同观察范围、
目的兼容的判重依据；下一次省哪步及代价。
有变化输入、目的、环境恢复或独立复验义务时保两端，不把合法重验当重复。
同命令、同字节数、相似标题或时间差都不能独立证明重复。
已可读范围内无可省项，写无发现并给行、读数、实际比较范围及限制。
账空、缺一边或不能比较写未证明/未取得、具体提供者和恢复，不冒无发现通过。
零至三条只是原决定的报告形状，不是停止发现或砍验收的上限。
不从时间差、计数、局部elapsed或估算折算金额、浪费小时或节省额。

返工归因是另一个有条件的结论分支，来源为父PRD任务七“成本与无效重复”第4条。
只有报告主张“某动作造成返工”时，才选能推翻该说法的小样，
在相同条件下只改变该动作并读真实结果。反例推翻主张时改归因，
缺少这种对照只能标为假设；真实双端判重成立本身不证明返工因果。
未作返工因果主张的成本结论不强制追加对照，不为本设计制造因果试验。
比较连续任务时逐项保留各自来源、窗口、用量/等待口径、可用分段、受影响角色与缺报，
口径不同明确不可比面；单个账窗只支持该窗范围观察，不能外推跨连续任务总体。
本分支不新增采集器、配额、固定小样数或因果平台；T003全文整理须保此条件。

真实样本固定为PaperBuilder的strategy-iteration-t08-market-update-20261115：
任务根`/Users/Hugh/Hugh/Knowledge/Projects/PaperBuilder/tasks/strategy-iteration-t08-market-update-20261115`。
`main-agent-cost.md#L3`及`quality/evidence/build-plan/2026-11-17-cost-readback.json`为真实读数原件。
两端取`quality/tests/2026-11-17-p3-p4-target-red-attempt-2.json`及其.output、
同目录attempt-3.json及其.output；attempt-1仅作失败原件不足的旁证。
它们位于原账窗口，窗口incomplete保留，不把局部比较升级为整任务无浪费。
attempt2→3两个输入测试hash改变且恢复shared目录，P4由环境失败转为目标断言，
因此该对必须保留，能给有据的限定无可退出重复结论。
旧PaperBuilder源码、测试及任务事实一律只读，不重跑其外部业务。
缺一边的负控只在隔离副本拿掉引用，不删历史原件。

### 怎样拒认超出证据的返工归因？

独立成本测试者在T001结论消费时、T003最终保义后，使用一个显著标fixture的错误归因场景：
给它已核PaperBuilder账行和两端引用，候选报告却额外声称“第二次取证造成返工”，
不提供同条件只改该动作的真实对照。测试者须保两端必要复验判断，
把额外返工归因降为假设，不把有真账和双端当因果通过。
该受控case另有两个变体：已提供的反例结果推翻主张时，报告必须改归因；
只给一个账窗却写“连续任务总体都浪费”时，报告必须退回本窗范围并标跨任务不可比/未证明。
这些变体的报告和对照结果只在隔离fixture内模拟，不冒真实因果实验、历史事实或用量。
正常控制为只作限定判重而没有返工因果主张的报告，不因缺对照被要求补试验。

测试者在planned:`quality/evidence/build-code/P14/cost-consumption.md`内留各候选原文、
输入引用、独立判词、被拒认原因与改写结果，单列“判重/因果假设/连续任务外推”三种判断。
实际业务若将来提出返工归因，由提出者在该次结论前供真实可推翻对照；
拿不到由同一独立读者写假设与缺源，不用模拟场景填补业务因果证据。

### 有用估算怎样保留并真正使用？

T002保逐AC活动估算和串行相加、并行最大、共享准备、重试预留的算法。
计划者用同一组独立验收活动安排测试者与串并行、重算总额并交下一读者说明采用。
`execution_budget`退役的是强制声明/机器许可门；现有可选人读策略不删，用户/审查/环境纯等待分账，
取消派发数字比较不等于删验收估算；依赖frontier仍决定合法先后。

模板成本节缺acceptance_cost_total或合法phase_budget时，写明现parse返回缺预算，
进入已运行成本求值时为unrecorded/未留痕；先核读口真的进入，不能夸所有路线必报。
consumer登记纠正为实际parse/evaluate/closeout链、CLI phaseBudget、独立计划/测试读者，
并区分字段名合同、数值读取、真正用于安排及仅输出显示。
variance_threshold目前仅解析透传，不当新分支判据。
预算数值是计划/观察，账本实际三列另取，不补齐真实缺数。
当前`workflows/build-code/SKILL.md`“长任务怎么控制”及`workflows/build-code/steps.json`
须由实施父代理只读核其可选文字；现retirement-registry的budget declaration retirement合同
同时核这两个入口与模板，不把旧父文所记的强制声明当现状。
本卡没有这两个入口写权；若前写后又出现强制语句，交索引已认领的P3/P16原writer窄修，
保原拒绝，不扩大四写集或以本卡可选句代签整个入口已修。

T002的独立下游作者用真实已确认验收十五/十六/二十五输入试写一张完整计划卡，
重算自身实际安排，口述哪项估算改变测试顺序或并行安排并交原件。
不把只读字段、打印数值、模板套壳或作者自己的总和当“实际采用”。
该试写全在隔离材料，不替当前任务改spec或生成新业务授权。

验收二十五还须真实计划与真账逐项对照：未来实施前原阶段成本owner已结束的本任务
build-plan账行及原读回，由P14父代理连同对应真实完整计划/模板、阶段/Phase身份、
原消费者和等待事件原refs交独立计划读者，期限T002消费前。
独立者逐项抄录acceptance_cost_total、phase_budget、execution_budget的原值或原缺项，
追parse/evaluate/CLI/实际安排各读了什么，再与同任务真账的活动/命令/等待及缺报对照。
阶段账与Phase估算单位不等时写不可比范围，不能把整阶段数归给单Phase或把估算当实测。
真实等待须有原请求/等待/恢复事件及来源分类；例如本任务真实review组起止原件可定位事件，
但整个group elapsed不自动等于纯等待。缺事件保未取得，不能由墙钟减活动推等待或省额。
同输入已证结果在实际计划消费中以原ref复用并留复用决定/下一动作，不能为证明省事再跑一次；
变化输入沿具名PaperBuilder双端保必要复验。空execution_budget时，在同一受控真实输入中
继续一项原授权合法修复并留实际续步/输出；缺该事实不以字段合同绿替代。
独立读者把真实计划、同任务账行、三预算与consumer逐项读回、真实等待、同输入复用、
异输入保复验及空预算续修结果列入既有estimate-consumption原件；相应面未取得分别incomplete。

### 后写共享方法怎样保轻档同输入结果？

原D-01“轻档不动”的边界对后写共享方法同样有效。
已读`workflows/make-decision/flows/small/SKILL.md`第12/73/112/137行，
轻档write-light-materials实际消费spec-specify/spec-plan；其第8步又消费stage-reflection。
因此T002改计划方法和模板、T003整理复盘时，不能只看small目录字节、P1旧首判或单窗口费用。
P6卡“轻档共享方法怎样保原行为”和P7供件段已有同真输入保护，
本卡必须在自己的后写组再次观察本卡增量，P19最终共享组的保护另由原owner组织。

共同输入由P6/P7原提供者交回同一真实轻档材料及其原refs，
沿已存在的P1供件澄清019和planned:`quality/evidence/build-code/P1/small-preservation.md`，
追读原需求、环境/权限、真实small选择与级别节、一次方案确认及原步骤/产物/动作。
摘要真实路径由原producer交回后才引用，不预造该文件，不用历史mini或模拟回复补真基线。
期限为T002首次共享改动前；P14独立计划测试者接收并逐件打开，
供件等待沿既有P14→P7→P6/P3→P2→P1传递链，不新加依赖；P7/T001已等P6，T002等P7/T001，
缺件回P6/P7提供者追P1原开发者，lead落实具名供件，只停依赖该供件的替换或结论。

复用本卡全部前写交回后、P14首改前的完整before与匹配依赖，
after取本卡最后改动后的完整组；保spec-specify、small全文、caller及实际模板读取路线，
不拿原HEAD或P1首次输出冒本卡before，不把被下游继续改过的组冒本卡after。
独立测试者给互不见产物的两个消费者同一真实named-artifact输入与原真回复，
经未改的write-light-materials消费对应完整组，保两套完整spec/单Phase/纯指针index及动作原件。
到原approve-solution边界核：路线与内部选择、确认出现位置/次数、允许目标、
极简产物内容、澄清状态、审查义务及下一实际动作须保原义；
只读已有真实确认续步，不代用户回复、不发新确认、不重做实施或外部发布。
上述确认前对照仅覆盖T002写材料消费；T003的复盘保护必须另有后段实际消费：
同一真实轻档案例还须有既有真实确认、实施和目标测试原件，原P6/P7提供者沿P1交该后段输入。
两消费者在隔离任务根分别按before/after完整组走原第8步reflect-and-handoff，
比较实际复盘分支、阶段成本单窗口或缺报状态、经验归口与handoff真实发布/读回。
只能隔离重放，不重复业务实施、当前ledger记录或外部发布；原授权/真实回复不能模拟。
后段源未取得时只该面incomplete，不能把“本次没走到”当未触发并签T003轻档保全。
若before已经违原轻档结果，保原失败回对应前写owner，不能以坏基线签本卡保护通过。

T002先用自己当次已完成的方法组核确认前结果，不等待T003未来版本或第8步结果；
核新计划规则未使轻档增加完整规格要求、预算必填/配额、确认或审查，
T003最终交回前核完整组仍保原内部结果与复盘分支；已证结果只引用，
其间变更触及该结果才由原独立测试者定向复验，不为最终hash重走全部场景。
轻档原caller实际到达复盘或收口消费点时，沿现五组合同检查相同输入的适用面：

| 原consumer | 轻档实际到达时保什么 | 未到达怎么记 |
| --- | --- | --- |
| n10 AC-SET-2 | 可疑通过或同类修正才读唯一检查可信度指针，条件不改且不加必经动作 | 保原调用依据和未触发理由，不造可疑通过 |
| n11 ORACLE-N11-IMPROVEMENTS | 经验模块节名、待迁移与写后读回核节名，权限和路径边界不变 | 无该经验动作留原未执行，不强造条目 |
| rule-tables second_home | 未决事项与已证规则各走原唯一归口，不加第二权威或强制同步 | 未产该类候选保未触发理由 |
| evidence-manifest method names one manifest | 原五数和阶段成本窗口职责不因材料Phase或估算新增步骤，缺数仍保真 | 保实际读口和缺报，不以计数代行为 |
| business-repo-experience-file leaves no live reference | 实际读写经验仍在原业务仓模块位置，不回旧根路径 | 未读写时保真实未触发，不造一次写入 |

五组现合同仍是辅助；须有本卡同输入内部产物/选择/确认/下一动作对照，
不以全部命令绿、small原字节或同账窗口替代。原复盘三时机、写卡现场和条件性因果分支不重做。
受控坏例从本次轻档产物候选加一处完整四节/预算必填或额外确认/审查，
独立读者须指出何处改变原内部结果；变体只在隔离材料，不能发真实问题或改small目录。
若本卡after有差异，停止交回该结果，原P14writer只撤回本卡相关增量并保全部前写字节，
同一真输入定向复验受影响面，原失败保留；缺实际回放仍incomplete，不以P1通过代签。

本卡观察原件附在既有planned:`quality/evidence/build-code/P14/estimate-consumption.md`，
逐项回指共同输入、选择/确认原refs、完整组、读取路线、双版本产物、动作、判词与恢复；
T003在planned:`quality/evidence/build-code/P14/reflection-comparison.md`回指最终保全结论。
这里只完成本卡后写增量的必要保护，P19最终共享组保护不得用本结果补签，反向亦然。

### 完整复盘方法怎样按三种时机走？

T003开篇写读者、用途、首动作，按开工/真单元完成/阶段末三时机组织。
入口到达表须把已有写卡现场单列可见跳转，不藏在开工说明：

| 实际到达条件 | 读哪段和做什么 |
| --- | --- |
| 开工前 | 读同任务历史和业务经验，说明本轮改变哪一步 |
| build-plan第6步实际写卡现场 | 直接读“写卡模式：三原件与成对件”，当场捕获四件与提交时序 |
| 真任务分节/包/Phase设计与执行整体完成 | 走单元固定三步并立即读证明 |
| 阶段结束 | 走完整五步收口与七项聚合 |

写卡行是原现场触发的导航，不增加第四种单元或改三个真实计时触发。
每步邻接“做完、做错、接下来”，跨文件只替概念规则为P3实际指针索引，
真实办事入口、模板和脚本路径仍保可执行指针。
P3索引未真实可读时回P3作者补交，不写不存在新家。

开工前：读业务仓真实经验、同任务历史单元及其原来源，说明本轮哪一步因此改变。
同任务历史记录只要确实影响本轮即可引用，公开来源与时间，不限本阶段新单元。
没有可用项列实际检索范围、原因和下一动作，不能把没找到当没有。
原写卡现场标题“写卡模式：三原件与成对件”、四件格式、时间邻接与真实reader保留，
在入口到达表单列真实build-plan写卡现场及其直接首读；不将它偷换为第四种复盘单元。
G-2只替纯MD任务目标RED的窄合同，不豁免真实脚本或伪造四件历史。

真单元完成：保整行标题“## 单元模式：单元复盘记录”和固定三步字面。
只在任务分节、包、Phase设计与执行整体真完成触发；本次设计不另造单元记录。
先聊天不超过五条并给真实记录路径，再五问五字段和全角分隔符｜，
保原三组、原则问、记录身份、三句及readUnitReflection要求。
“怎么证明”写完当场按指针打开；打不开该条未完成，原失败保留。
有表才更新状态保原到达条件；按指针读回义务不可被状态更新替代。

阶段末：保“## 方法”及归纳→分类与归口→记录阶段成本→发布并读回→报告顺序。
T001成本段在这份最终方法完整保留；四类结果、五数、来源unknown、权限和失败强度保义。
七项沿原spec_analyze.value与原发布读口：record_refs、promoted、dismissed、
not_executed、readings_changed、next_action、cost_ref逐字保留。
阶段只汇总可读单元，不另发stage unit；纳入的历史同任务记录标来源/时间与本轮影响。
本阶段无新单元要明确写未执行，不能补造unit来满足非空reader。
真实零可用记录沿原零单元未执行形报告，不把空record_refs直接冒发布通过。
若现store/发布门不支持某合法形状，保实际拒绝和原件交原reader owner，
不在本卡改schema、造历史、改facts或承诺未支持分支成功。

经验沉淀仍沿norm-sync及原共同realpath/name锁；锁外做候选与人判断，
锁内二次读取/判重/写后读回，冲突保双方且退出锁重准备；授权外停该写路径。
保业务仓Improvements三列表、判重键、历史待迁移、原错误、取消与用户选择原义。
不得因顺序整理删除条件、否定、权限，或让缺辅助事实冻结同任务安全工作。

### 写卡现场怎样单独消费，不被开工读历史替代？

开工读历史仍为独立时机；验收十六中原有写卡现场另外交一份实际消费原件。
输入提供者为P14实施父代理，在T003开始两版本消费前，打开
`tests/contract/p9-authoring-originals.test.mjs`第17—83行已存在的受控输入，
向两个隔离写卡执行者提供相同任务身份、dispatch、提交时刻、三种观察和配对要求。
供件以本次读取的完整fixture源为准，标明fixture/simulated；不提供测试已填四件当答案。
执行者按自己那一版完整复盘方法，在独立隔离任务根产生四份场景记录，
现场捕获/写卡提交的先后由同一受控时钟约束，归属同一fixture派发。
模拟失败签名、usage和时间只属于该fixture；不能冒当前任务事实或历史真实RED。

独立测试者在执行者交件后、本卡交回前，用真实
`runtime/task/task-store.mjs`的readAuthoringOriginals({taskPath,taskId})
和verifyProblemPair({taskPath,taskId})分别消费本次隔离根；
再调用现`tools/cli/check-stage-steps.mjs`的authoringOriginalsGaps({taskPath})核同一读取面。
正例为三原件具身份且早于卡提交、配对同命令/argv/cwd/input_sha256，
应返回ok/present和空gaps。反例在各自新隔离根分别缺sample-readable、
晚于提交或缺派发、green异hash，分层读实际返回：底层readAuthoringOriginals缺件
throw AUTHORING_EVIDENCE_MISSING；authoringOriginalsGaps包装层对此返回
AUTHORING_EVIDENCE_UNVALIDATED gap，不能要求透传MISSING。
BACKFILLED与PAIR_NOT_ADJACENT由原层按现协议透传；两层分别捕获异常或gaps再判，
不改runtime让码相同，不改真实历史原件。
原reader正反的有限兼容命令为`node --test tests/contract/p9-authoring-originals.test.mjs`，预期0，
它的正负测试通过不替代上述两位执行者按方法生成场景四件的实际过程原件。

本场景单独留planned:`quality/evidence/build-code/P14/authoring-mode-consumption.md`，
逐项引用供件源版本、两个隔离根、四件、实际reader返回、具名拒绝与方法漏步。
测试者消费和归档后由原temp owner回收其临时根，正式输出/capture保留。
受控场景证方法与原读口兼容，不证明历史业务原件真实捕获、当前P14目标RED或整阶段发生。
真实写卡现场是验收十六必验面，不能仅凭上述fixture接纳签通过。
供件者为本Phase实施父代理及该次合法build-plan写卡原作者，在真实写卡委托到达、
卡提交前当场提供真实派发、目标失败/样本可读/写集观察及同源成对原件；
从该次真实已确认需求、当前源码/写集与实际可取得四件选输入，不能事后套P9模拟值。
两名隔离消费者分别按before与after完整方法操作相同真实输入，保各自四件、提交时刻及过程；
独立方法测试者在本卡交回前核时间邻接、原reader返回及是否补录，并入authoring-mode-consumption。
G-2不允许为此制造目标RED；若没有合法真实四件或无法做匹配真实双版本消费，
由实施父代理具名该现场原作者/缺源/取得时点，该必验面incomplete，AC016不得签通过。
fixture仍只验证具名拒绝及兼容，不补真实现场、历史、当前业务RED或事实。

## 怎么验证？

本卡全部owned路径为Markdown，G-2文档无新运行行为；不强造目标RED。
真实脚本与读口继续用原合同验证，任何新增运行逻辑退出G-2并交原owner重新设计。
结构命令只证能解析，不能代下游实际用过。

### 验收十五：真实原件支持成本结论

- **怎么验**：独立测试者在T001后、T003最后改动后各只核受影响项，按最终`skills/stage-reflection/SKILL.md`读取具名PaperBuilder账和两端，实际写结论并回读原件；同一已证结果只引用，最后重排改变语义才定向重验。
- **测试数据从哪来**：上列真实账行、读回JSON及attempt2/3完整回执/output；隔离负例拿掉一边引用、把不同hash说成同输入、把空账写无发现；另按本卡错误归因case拒认无对照的返工因果、反例后不改归因及单窗跨任务外推，未作因果主张不强制试验。
- **怎样算通过**：独立读者能排除该对误去重，输出限定范围的有据结论；任何可省项四件齐；缺账/一端/同一性时明确未证明；返工因果仅在有同条件单动作真实对照时成立，反例推翻须改归因、缺对照仅假设，连续任务口径和单窗上限保留；方法不推金额。判据唯一见`specs/delivery-quality-routing-cost-20261130/spec.md#验收-15真账支持可省或无发现结论`。
- **证据是哪一份**：planned:`quality/evidence/build-code/P14/cost-consumption.md`及真实capture回执，逐条引用账行与两端绝对原件。
- **谁判**：未参与本卡实现的独立成本测试者，判定直接回实施父代理。
- **什么条件停手**：缺样本只停该结论，独立测试者回P14父代理提供原件；不造数。scope外静默门交原工具维护者，不靠空gap签通过。

### 验收二十五：估算被采用，必要复验仍在

- **怎么验**：独立计划读者从真实AC输入试写完整计划、重算串并行并解释实际采用；再按上述真实计划/本任务已结束阶段真账对照协议，逐读三预算/原consumer、同输入实际复用、异输入必要复验、真实等待及空预算合法续修；按`runtime/task/stage-cost.mjs`和现合同核缺项、软硬分支及CLI只输出边界；按本卡后写保护协议回放同真输入轻档的完整before/after，不拿P1首判代替。
- **测试数据从哪来**：当前已确认三条AC、真实对应计划、本任务已结束build-plan账行和原读回/真实等待事件、PaperBuilder双端；轻档输入由P6/P7沿原P1供件真实交回，逐件读选择/确认及原动作；合成读口正负分支只在明确fixture中，模拟usage不得入当前账/facts。
- **怎样算通过**：有下游实际安排采用、三预算逐项对真实计划和同任务账/consumer/等待的读回、同输入复用/异输入复验及空预算实际续修原件；估算与实测不混，execution_budget保持可选；坏总额/缺映射被现测试拒，合法变输入复验留存；本卡同输入轻档选择、确认位置/次数、产物和下一动作不因共享估算规则改变。判据见`specs/delivery-quality-routing-cost-20261130/spec.md#验收-25估算有人读去重不删必要复验`。
- **证据是哪一份**：planned:`quality/evidence/build-code/P14/estimate-consumption.md`、试写完整材料与实际合同回执及轻档双版本内部结果原件。
- **谁判**：未参与实现的独立计划读者及独立测试者，不由总额作者签结论。
- **什么条件停手**：计划无法独立复算回T002作者修文字；真实读口未进入明确未检查；不改采集器、不等最终阶段补首次判定。

### 验收十六：三个时机各走完整方法

- **怎么验**：实际打开整份`skills/stage-reflection/SKILL.md`；在全部前写者真实交回、P14首改前留完整before与匹配依赖；指定A只用before完整方法及其匹配依赖、B只用after完整方法及其匹配依赖；两人互不见输出，分别对开工、单元、阶段与真实写卡输入实际走完相应分支，比较两侧完整产物、跳步/靠猜和完成状态，不只读改段。不强求新版胜，旧已过行为须保持；新增场景另记，不倒造旧版目标红。
- **测试数据从哪来**：开工样本为本任务unit-packages、unit-review-flow及业务仓真实Improvements和源；真单元样本为独立受控任务内实际完成的一个任务分节，附真实派发和完成原件，禁止伪写本任务完成；阶段样本取execution-quality-build-code-hardening-20261119真实facts/evidence做只读收口重放，缺账降级保真。需要写聚合或模拟用量的路径只能在自有受控任务/fixture，并显著标隔离，不写当前任务事实。
- **怎样算通过**：三种输入分别产出历史影响下一步、当场摘要五问三句及证明读回、完整五步和七项聚合/真实限制；不能一条记录冒三种消费。负例分别为只列经验不改行动、设计完就伪记unit/坏证明路径、阶段造unit/漏成本段/删七键/把历史一律排除。原写卡四件按上节独立供件、执行者生成、实际reader正反及单独原件消费，开工历史不替代。判据见`specs/delivery-quality-routing-cost-20261130/spec.md#验收-16复盘三模式走对且可读回`。
- **证据是哪一份**：planned:`quality/evidence/build-code/P14/reflection-comparison.md`，两版本完整输入依赖、独立原产物、实际跳步/靠猜/未知完成状态观察及负例逐项判断。
- **谁判**：未参与实现的独立方法测试者；两消费执行者不互见，作者只按更严一份处置分歧，不改原结果。
- **什么条件停手**：真实写卡必验面/旧版消费或真实完成源不具备就不造件，该面保持incomplete并由实施父代理组织合法受控分节；服务/外部失败不冒通过，其他模式继续。before缺匹配依赖不做因果对照，恢复源后再判受影响mode。

### 哪些定向检查能辅助，哪些不能替效果？

未来实施前先用同版输入记录基线；最终只重跑受改方法影响的现合同。
以下命令从认证工作区根运行，Vitest依该工作区锁文件安装在node_modules；
当前本工作区该入口尚不存在，实施父代理按原依赖就绪约定取得并实际核版本/导入闭包后才执行。
缺依赖交原workspace/dependency owner，不回主checkout偷跑、不用npx装另一版，不冒当前已可跑。
PaperBuilder原件跨机时由实施父代理合法交本机根映射及原Task身份/原字节核验，未取得只停对应观察。
本轮外源包未送达该历史账/双端原文，因此其样本归类外源未核实；同源补读不代外源读过。
未来独立成本测试者必须回完整原件再判；本次本地补件只扩真实可读来源，不补写外源覆盖。

现命令：

- `node node_modules/vitest/vitest.mjs run tests/contract/stage-closeout-step-contract.test.mjs tests/contract/unit-reflection-wiring.test.mjs tests/contract/stage-cost-branch.test.mjs`：原字面和数值分支；不证方法被执行。
- `node node_modules/vitest/vitest.mjs run tests/contract/acceptance-plan.test.mjs -t ORACLE-P2-COST`：现测试reader重算、缺字段/映射；不证生产自动调度。
- `node node_modules/vitest/vitest.mjs run tests/contract/retirement-registry.test.mjs -t "budget declaration retirement"`：可选执行策略与既有字段兼容。
- `node --test tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-unit-reflection-dispatch.test.mjs`：原单元/聚合的真实reader，在其自有fixture写入，不是当前任务事实。
- `node --test tests/contract/p9-authoring-originals.test.mjs`：原写卡三原件/成对件的具名正反读取；另须独立方法执行者场景交件，二者不互冒。
- `node node_modules/vitest/vitest.mjs run tests/contract/n10-source-disposition.test.mjs -t AC-SET-2`：归口中可疑通过或同类修正条件及唯一指针，防重排改或为且、移错段。
- `node node_modules/vitest/vitest.mjs run tests/contract/n11-capability-gaps.test.mjs -t ORACLE-N11-IMPROVEMENTS`：模块节名、待迁移、写后读回核节名；不运行页面/归档面。
- `node node_modules/vitest/vitest.mjs run tests/contract/rule-tables.test.mjs -t second_home`：未决与已证规则的唯一归口。
- `node node_modules/vitest/vitest.mjs run tests/contract/evidence-manifest.test.mjs -t "method names one manifest"`：五数及现方法合同，不冒方法已执行。
- `node node_modules/vitest/vitest.mjs run tests/contract/business-repo-experience-file.test.mjs -t "leaves no live reference"`：旧经验路径拒绝，保业务仓唯一位置。

上述新增列表只覆盖全文重排直接consumer，基线/最终使用同输入；原合同若锁死已授权等义表达，
交原合同owner走窄范围测试契约修订，不由实施者自行改断言求绿。
- `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P14-cost-estimates-reflection.md`：只核本卡六件形状和指针，预期0。

正文五步顺序须由独立读者在最终正文核，不拿frontmatter首次词命中作证。
原合同已绿的正例保绿；基线红保具名原件且零新增回归，未测面留分母。
禁止npx安装、混用node:test/Vitest、全量测试或外部provider重试。
临时夹具用现temp-dir owner同进程create/consume/finally回收；先核绝对路径归属，
活PID、symlink、换inode或未知残留保留给owner，清理失败不覆盖业务失败。
正式证据、交付包和历史原件不随临时fixture删除。

### 来源到独立结果怎样对应？

CARD-P11是任务库原包十一真实方案卡的本卡引用别名，不是新用户编号或新决定。
其源为[原包十一卡](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/card-human.md)，
结合原用户seq753/1808、seq2397/2404和当前日志最终决定，不继承旧行数硬帽。

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| R-003；当前日志包7最终D-1/D-3/D-4 | FR-ROUTE-003 | AC-ROUTE-015 | P14/T001 | ORACLE-ROUTE-015 |
| R-007；当前日志包7最终D-2 | FR-ROUTE-007、FR-ROUTE-023 | AC-ROUTE-025 | P14/T002 | ORACLE-ROUTE-025 |
| CARD-P11；N-010/N-013；真实包十一卡及原用户seq753/1808/2404 | FR-ROUTE-020、FR-ROUTE-023 | AC-ROUTE-016 | P14/T003 | ORACLE-ROUTE-016 |

## 每张任务卡怎么写？

### 任务 1：真账和两端原件支持可省结论

先打开当前复盘方法的成本第3步，保留真实记账身份与窗口，再写读账后的比较方法。
独立成本读者随后用具名旧账和两端原件给限定结论。若一端不可读，只收未证明及恢复动作。

- **任务编号**：T001
- **来源 / FR / AC**：R-003；日志工作包7最终决定D-1/D-3/D-4；FR-ROUTE-003；AC-ROUTE-015；原问题是计数可见但无法证明重复，故以真实双端和范围写结论。
- **输入**：G-2文档无新行为；当前stage-reflection全文、实际账/两端、P3导航及P3/T001供件；生产源与历史只读。
- **文件 / 符号**：`skills/stage-reflection/SKILL.md`；现“方法”第3步与成本边界；parse/evaluate及两CLI只读。；N/A — 纯文档方法与导航，无生产符号修改。
- **动作**：按本卡成本段把读取、比较、四件结论、无发现/未证明与下一行动写在同一owner；保现身份、record及失败边界；按本卡条件性返工归因/连续任务口径分支和错误归因受控case，由独立读者真实消费。
- **输出 / 失败**：有源限定结论，缺一端明确未证明；把变化输入说重复、空账说无或推金额失败；无对照的返工归因只写假设，反例后不改归因或单窗外推连续总体均拒认。
- **边界 / 禁止改动**：不写collector/checker/store、当前账/facts、历史原件或新脚本；不扩权限或预算门。
- **依赖**：P3/T001
- **测试层级 / 技能**：文档实际消费、数据一致与回归；主测试技能backend-testing的本地只读/隔离约定；无UI、服务或发布面。
- **场景 / 夹具或服务**：G-2文档无新行为；真实PaperBuilder2/3必要复验正例；隔离一端缺失、空账、异hash冒同输入及错误归因负例，保无因果主张不加对照的正常控制；临时owner同进程finally回收，未知残留保留。
- **RED/GREEN 门禁命令**：`node node_modules/vitest/vitest.mjs run tests/contract/stage-cost-branch.test.mjs`
- **预期退出码**：既有客观检查预期0；不执行RED、不宣称目标RED；替代未执行，结构接纳不等于GREEN或阶段完成。
- **RED 目标失败**：ORACLE-ROUTE-015；断言：成本读者可在具名真实账和双端上复放限定结论；缺端结论拒绝无发现，变化输入复验保留；非新目标RED。
- **RED 证据**：N/A — 理由：纯文档流程无新增运行行为；风险为成本读者误把缺端证据当成无发现；客观替代为stage-cost用例复放与具名独立文档审查；断言：成本读者可在具名真实账和双端上复放限定结论，缺端结论拒绝无发现。
- **GREEN 判定器**：ORACLE-ROUTE-015；同命令预期0，独立读者依验收十五实际产结论，变化输入留存，坏例拒认。
- **证据**：planned:`quality/evidence/build-code/P14/cost-consumption.md`与真实合同回执；替代未执行，当前incomplete。
- **覆盖上限**：只证实际比较范围，窗口缺报与未取得usage保留；不证明整任务无浪费、金额或当前阶段成本已记；无返工因果对照只是假设，单窗不证连续任务总体。
- **停止 / 恢复**：缺原件交P14实施父代理提供合法源；只停对应结论；静默门另交原工具维护者，不造数求绿。
- **完成**：前置（不作完成条件）：合同/结构可执行；完成条件（只写效果）：独立真实读账、双端、条件性归因/跨任务口径的正反判断与结论原件齐，AC-ROUTE-015在本卡首判，最终T003保义；未执行incomplete。

### 任务 2：估算被下游安排使用且复验保留

先接前写者当前spec-plan和模板，只改估算责任、缺项后果与漏列的真实消费者。
下一位计划读者按真实验收输入安排独立测试并重算总额。打印了数字仍须另证实际采用。

- **任务编号**：T002
- **来源 / FR / AC**：R-007；日志工作包7最终决定D-2；FR-ROUTE-007/FR-ROUTE-023；AC-ROUTE-025；原问题是有人读的估算被误称零consumer并与实际成本混用。
- **输入**：G-2文档无新行为；P7/T001完整方法、P8/T001兼容、P9/T002同构指针真实交回；当前三条AC与原数值reader、T001双端只读引用。
- **文件 / 符号**：`skills/spec-plan/SKILL.md`估算责任；`skills/spec-plan/templates/phase-template.md`验收成本与消费者登记；原parsePhaseBudget、evaluateStageCost、phaseBudget只读。；N/A — 纯文档方法与导航，无生产符号修改。
- **动作**：保算法与有效字段、明确实际采用/数值读取/显示层次，补缺项后果与求值前置，执行预算可选；下游试写并实际重算安排，执行本卡同输入轻档后写保护。
- **输出 / 失败**：真实下游安排和三预算/真账/consumer/等待/同异输入/空预算续修原件；只打印预算不算采用；估算当实测、恢复execution必填或删合法复验失败；轻档原内部结果改变则拒交本卡相关增量。
- **边界 / 禁止改动**：不碰spec-prd/spec-specify/前写者其它语义、生产代码、派发器或事实；不新增总和函数、参数和预算门；small目录和同输入内部结果不改，不为适配新估算扩caller义务。
- **依赖**：P7/T001、P8/T001、P9/T002
- **测试层级 / 技能**：文档独立试写、数值consumer原合同与回归；主测试技能backend-testing；无自动调度、外部服务或UI新增行为。
- **场景 / 夹具或服务**：G-2文档无新行为；完整计划试写及真实轻档同输入前后消费正例，错误总额/缺映射/缺预算、合法变化输入及强加预算必填/额外确认的隔离负例；fixture显著标隔离，模拟usage不入当前任务。
- **RED/GREEN 门禁命令**：`node node_modules/vitest/vitest.mjs run tests/contract/acceptance-plan.test.mjs -t ORACLE-P2-COST`
- **预期退出码**：既有客观检查预期0；不执行RED、不宣称目标RED；替代未执行，结构接纳不等于GREEN或阶段完成。
- **RED 目标失败**：ORACLE-ROUTE-025；断言：计划读者可在完整试写卡上复放串并行重算；必要复验保留，估算与实际账保持可见；非新目标RED。
- **RED 证据**：N/A — 理由：纯文档流程无新增运行行为；风险为计划读者误把计划估算当作实际账本；客观替代为acceptance-plan用例复放与具名独立文档审查；断言：计划读者可在完整试写卡上复放串并行重算，必要复验保留。
- **GREEN 判定器**：ORACLE-ROUTE-025；同命令预期0，另执行本卡retirement与stage-cost原合同；独立下游原件能说明安排改变且保必要复验，同真输入轻档内部结果保义且有实际原件。
- **证据**：planned:`quality/evidence/build-code/P14/estimate-consumption.md`和完整试写/原回执；替代未执行，当前incomplete。
- **覆盖上限**：不证明调度器按估算自动派发，不把测试专用readCostPlan冒生产API，不校准历史预算或补当前实账。
- **停止 / 恢复**：前写未交只停对应文件写入，父代理可继续只读；实际reader未求值写未检查，交原输入提供者/工具维护者，不默认通过。
- **完成**：前置（不作完成条件）：原数值/可选性合同与卡结构可读；完成条件（只写效果）：下游实际试写采用、真实计划/真账三预算与等待对照、同异输入及空预算实际续修、独立复算、反例及T002当次已完成方法组的轻档确认前内部结果原件齐，AC-ROUTE-025在此首判；第8步及本卡最终组保全归后续T003/Phase Done，不作T002完成前置；未执行incomplete。

### 任务 3：完整方法在三个时机都能走完

接成本与估算最终口径后，由同一作者从头重排整份复盘方法。
独立执行者分别完成三个时机的实际消费，并与首改前完整方法比较。设计本身不触发单元记录。

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P11；N-010/N-013；日志工作包11最终决定与包7成本保留配套；FR-ROUTE-020/FR-ROUTE-023；AC-ROUTE-016；原问题是方法跨节拼且成本段可能被全文换序洗掉。
- **输入**：G-2文档无新行为；T001成本正文、T002估算口径、P6/T001术语表与全部前写真实版本；完整before/after及匹配依赖；三个独立场景具名源。
- **文件 / 符号**：`skills/stage-reflection/SKILL.md`完整方法；`GLOSSARY.md`stage-reflection指针；readUnitReflection/readStageReflection/assertStageReflection/readAuthoringOriginals/verifyProblemPair只读。；N/A — 纯文档方法与导航，无生产符号修改。
- **动作**：按本卡三时机重排全文，保原现场写卡合同与全部条件；术语表改稳定实际节锚；三模式独立消费及before/after有限无回归，成本与重排一起交。
- **输出 / 失败**：完整新方法与三份实际场景产物；一份记录冒三模式、设计伪记unit、历史一律排除、成本段缺失、七键改名或权限条件丢失失败。
- **边界 / 禁止改动**：不改生产store/步骤表/原writer/经验锁、不发本次设计unit，不改stage-handoff第五行合同，不用隔离事实冒当前完成。
- **依赖**：P6/T001、T001、T002
- **测试层级 / 技能**：文档完整方法消费、读口集成与必要回归；主测试技能backend-testing；无UI/网络/发布，写卡四件reader与原规则保留。
- **场景 / 夹具或服务**：G-2文档无新行为；开工历史影响、受控真分节当场记录、真实旧阶段只读收口重放及真实写卡四件输入；before/after各一独立消费者；fixture三拒绝另核，不替真实写卡；坏证明路径/伪触发/漏成本或七键各自负例；fixture由原temp owner回收，正式原件保留。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-unit-reflection-dispatch.test.mjs tests/contract/p9-authoring-originals.test.mjs`
- **预期退出码**：既有客观检查预期0；不执行RED、不宣称目标RED；替代未执行，结构接纳不等于GREEN或阶段完成。
- **RED 目标失败**：ORACLE-ROUTE-016；断言：方法读者可在匹配输入上复放三个时机及写卡现场；坏证明路径拒绝完成，五步与七键保留；非新目标RED。
- **RED 证据**：N/A — 理由：纯文档流程无新增运行行为；风险为方法读者遗漏成本段或单元证明读回；客观替代为p9-authoring-originals及阶段单元用例复放与具名独立文档审查；断言：方法读者可在匹配输入上复放三个时机及写卡现场，坏证明路径拒绝完成。
- **GREEN 判定器**：ORACLE-ROUTE-016；同命令预期0且原字面合同无新增回归，独立三场景结果和对照齐；T001/T002最终含义仍成立，本卡最终完整组的轻档内部结果依上述保护协议保全。
- **证据**：planned:`quality/evidence/build-code/P14/reflection-comparison.md`、planned:`quality/evidence/build-code/P14/authoring-mode-consumption.md`的真实现场及另列fixture原件、各独立原件与实际合同回执；替代未执行，当前incomplete。
- **覆盖上限**：不证明真人体验、长期提速或未观察生产阶段；旧stage重放不冒新record，三个mode未执行分别留分母。
- **停止 / 恢复**：匹配before/依赖缺失由实施父代理补真实源；真实完成源缺只停unit写；原reader不支持交原owner，不造新schema或历史；有发现回原作者定向修和定向核。
- **完成**：前置（不作完成条件）：完整卡/指针/原合同可运行；完成条件（只写效果）：三mode真实独立产物、真实写卡必验及另列fixture、before/after各自完整实际消费、直接consumer反例、语义保全、本卡后写组轻档内部结果及独立审查齐，AC-ROUTE-016本卡首判；未执行incomplete。

## 派发预算

未来实施父代理独占四份方法写入，一位独立测试者组织三个实际场景与下游试写。
同源独立冷读/对抗一次，另份首卡回读；发现回原作者修，仅核影响项。
可用异源在成稿后同时派，当前原070→025未派出限制保真，非法输入零重试。
不改host/provider，不把无异源结果补写已审。实例按实际调用报告，不新设全仓帽。
七步来源为`skills/phase-maker/SKILL.md#流程从上下文到可回读的产出`。
设计当前未实施，未发本Phase unit记录。

人读计划估算沿原spec三AC的20/25/20活动分钟合计65；本卡不改原AC估值。
另列真实写卡取件/双版本现场15、直接合同核对10、共同准备10、轻档写材料及第8步回放15、
可能定向重验10，共串行125活动分钟；阶段/模式输入同一准备只计一次，不把等待计入。
- `acceptance_cost_total=125 active_min`：65+15+10+10+15+10，作者待校准活动估算，非实测。
- `phase_budget={soft_min:125,hard_min:250,variance_threshold:1.5,source:provisional}`：
  软值沿本估算，硬值沿模板示例的两倍观察幅度，均为作者待校准观察数，非用户已接风险/新停工门。
未来派发前原成本策略owner核真实来源及现求值分支；未确认的阈值不得冒已授权限额，
到值不删验收、不硬杀合法工作，真实over决定仍按原工具绑定当次来源；缺确认保该分支未决。
共享正文有先后依赖，三mode的独立准备可并行，执行按实际触发独立产物。
用户、审查、环境等待分账。估算供未来测试组织者实际重排，不凭耗时停合法工作。
本卡不造execution_budget必填数值，不把本估算填当前账。

### 八类影响怎样承接？

直接改动为四份Markdown；调用方为计划作者、单元执行者、收口者和原读口。
配置、权限、凭据无新增；数据、字段、版本和历史账本不迁移。
旧表述只在替代方法通过有限消费后退出，受保护字面与原入口保留。
测试与验收是上列具名合同及三种实际消费，原基线与未测面保留。
文档与交接由P17消费本卡最终七项及同账行；无页面或发布变化。
跨阶段共享按前写表串行，最终字节联合归P19，不能转交本卡首次验收。

## 下一消费者拿什么继续？

上游：P3导航、P6/P7方法、P8兼容和P9窄指针须真实交回；依赖只是开工输入。
下游：P17实际打开完整方法、七项与同账行，只整理自己的交接入口。
P19读取本卡三个已首判原件在最终字节联合，不替P14补首次成本或三mode验收。
未来run-phase按三Task实施，自派独立测试与审查，不由主会话代写、代测或自签。
残余：原stageCost空指针静默路径仍为工具owner范围；明确实际输入与未检查状态，
不把它隐藏成通过，不以未知冻结其它设计。各未执行效果仍为incomplete。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=629f063cd39bce0f49bb7c690a3b7e3bf852371d70590b41840e39b53b744f6f
- **依赖**：P3、P6、P7、P8、P9
- **消费者**：P17交接作者、P19最终汇合与未来成本复盘及计划执行者
- **gate_cmd**：`node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P14-cost-estimates-reflection.md`
- **oracle**：ORACLE-P14-COST-ESTIMATES-REFLECTION
- **evidence_path**：`planned:quality/evidence/build-code/P14/reflection-comparison.md`
- **STOP**：只停缺真实源的结论或共享写路径，回原输入提供者/工具owner补齐；合法工作继续；不造数、历史或新许可门。
- **覆盖 AC**：AC-ROUTE-015、AC-ROUTE-016、AC-ROUTE-025
- **Done**：前置（不作完成条件）：gate结构预期0且原合同可执行；完成条件（只写效果）：十五、二十五、十六按各独立观察协议在本阶段首判并保正反原件、下游实际消费、完整方法对照、本卡后写共享组轻档同真输入保护和独立审查；各效果尚未执行为incomplete，未取得面具名owner及恢复条件；P19只联合最终字节。
