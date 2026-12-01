# Phase P6 — 规格作者按唯一中文标准写出完整规格

本卡供规格方法实施者、独立测试者与后续阶段作者使用。
读完能找到首改、完整试写输入、失败判据及恢复责任。
全局目标和唯一验收正文只读[规格](../spec.md#验收-6唯一标准能交完整spec)。
本卡只设计增量，实际实施、试写与质量事实归任务库。

## 哪些节必须写，哪些可以省？

本卡保留方法改写所需全部必填节，最终联合验收留全局末阶段。

| 节 | 状态 | 内容或理由 |
| --- | --- | --- |
| 交付、验收、依据、开始前读什么 | written | 唯一写法、真实源和本地首判 |
| 逐文件、验证、任务卡、派发预算、机器字段 | written | 修改顺序、原件及恢复 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡不是唯一末阶段，不代整计划末验 |
| UI六件 | not-applicable | 只改方法和术语引用，不读或驱动页面 |

spec是完整规格；oracle是判断结果的独立依据。
Source是追踪表的来源列；reader是读取材料的现有程序。
PFACT是规格事实，区分已核、推断、未知和不适用。
精确字段、路径、命令和冻结标题保原文，是写作例外。

## 这一 Phase 交出什么？

下一位作者只按规格技能写出有真实来源、场景、失败与全局设计的完整规格。
现状是规格方法与计划方法都讲全局设计，正文按主题横切且中英混排。
四设计节有模板示例，却缺作者能逐项执行的唯一实质标准。
为什么这条能解决：把每步输入、完成形态、失败信号放在同一写作顺序内，
再用同输入隔离全文试写观察是否仍要回旧家猜，不能靠标题齐备蒙过。
对应原问题与功能需求见卡末追踪；本阶段只首判规格这一交付。
残余与未闭环见“下一消费者拿什么继续”，不推末验代补本次判断。

只设一个任务，归口和中文表达合交；验证和配套留在同一任务的连续动作。
候选一为按作者动作内联必要标准：选中，作者走到该步就能判断完成。
候选二为按四种产品表面分别组织，再各给查阅索引：适用于只查局部的审查者，
但首次写规格仍须跨处拼顺序，所以本次否决，保四表面为成果发现口。
候选三为主文件只导航、另放全局设计手册：适用于真有独立可选设计分支，
而本任务每份完整规格都需要四节，额外跳转会藏必需动作，故否决。
这些候选只比较已定唯一家的组织方式，不重开归口方向。

首读是[现规格方法](../../../skills/spec-specify/SKILL.md)的合同和写作规范。
再读[真实读取器](../../../runtime/stage/stage-content-contracts.mjs)的
validatePostPhaseContract及canonicalDesignHeading，核四节与Source语法。
首改是规格方法的“Post-cohort specification contract”，先收唯一职责并写输入顺序。
模板仍是已存在的[规格模板](../../../skills/spec-specify/templates/spec-template.md)，
本阶段不启动旧包六第二趟删节，不改模板或读取程序。

### 开工就绪表

身份与实施授权沿规格全局表，本表只补本次保护与实物供件。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| git rev-parse HEAD | 0 | capture保当次非空版本输出，只证当前版本定位 | 机器 | 未指派；lead在build-code派发前指派本卡开发者 |
| shasum -a 256 skills/spec-specify/SKILL.md | 0 | capture保本方法当次非空摘要输出，只证当前字节定位 | 机器 | 同一开发者 |
| 首次改写前实读并capture三条实际写路径的完整原文、当前版本与small原目录字节及行为供件 | 保存完整原文与供件原ref，并核归口、冻结、允许目标和原行为 | 当前对象均以索引本行声明为准；旧HEAD全文仅历史，首次修改前另保存当前全文，不能以摘要成功冒改前版本或质量 | 人 | 本卡开发者保存；独立测试者实际读回 |
| 前序共用实源索引与本卡首读原件实际回读 | 唯一概念能到实质源，不能空标题 | 前序交回与本卡独立回读 | 人 | 本卡开发者，P3供索引；本卡审查者核 |

## 这一 Phase 怎么验收？

### 验收一：完整规格标准与共享消费能实际判读

- **怎么验**：两个空继承作者仅各取一版完整规格方法，按本卡“真实试写输入怎样准备？”规定的相同真实方向/FR及当前接口实际交完整spec；另一个独立读者逐条给首改、验法、恢复原答，按“轻档共享方法怎样保原行为？”复读同一轻档基线；方法原件是 `skills/spec-specify/SKILL.md`，共同真实来源切片来自 `specs/archive/execution-quality-build-code-hardening-20261119/decision-log.md` 和同任务spec，禁止成品答案泄漏；再按本卡“计划方法的最窄改动怎样独立首判？”由另两位空继承作者分别执行完整spec-plan及相配依赖，交两套完整计划，由独立读者核新指针与原Phase职责。
- **测试数据从哪来**：未来本阶段独立测试者按本卡“真实试写输入怎样准备？”从已读归档需求/FR及原请求转录取片，保源身份、相同字节和白名单；P1开发者在首次产品改动前取得真实轻档原输入/真选择/一次确认/内部结果，沿本卡P1供件澄清019及small-preservation各producer原ref供应，不能用合成mini代替；完整计划对照另取本阶段规格面已判可用spec-after及原真实方向/FR、当前接口作为两边完全相同输入，完整方法与依赖按本阶段前后相配，不交归档计划答案。
- **怎样算通过**：只沿 `specs/delivery-quality-routing-cost-20261130/spec.md#验收-6唯一标准能交完整spec` 的唯一判据观察完整产物及原答；两份完整spec均实际留原件，新版四设计节有实质、每项回真源且不回旧家猜；反例包括四空节、无源AC、明示详细源不可得时确实失据细节仍被伪称已核，必须被独立者指出；轻档新增确认/审查/四节强制或改变原内部结果即退受影响hunk，完整计划两套产物及独立原答还须证新指针可达、正常Phase作者无需回旧全局清单猜且原Phase/Task/index职责未受损，缺任一完整计划不能完成；结构读到本节不算业务通过。
- **证据是哪一份**：planned: quality/evidence/build-code/P6/semantic-verdict.md
- **谁判**：未参与方法实现或试写的独立测试者与独立读者，lead在build-code派发前具名；测试者分别派规格前/后两作者与计划前/后两作者，未参与方法实现或对应试写的独立读者分别给两面原答，均直接回同一独立测试者，方法开发者不自判；本Phase最后变更后、交回前完成当次人读。
- **什么条件停手**：源或真实轻档基线不可读只停依赖的替换/观察，回原提供者及lead落实供件；译文削弱、无源增量或旧家残留回同P6开发者修，改目标/验收回原决定owner；缺原件保持incomplete，保其他作者字节和原失败，不因耗时或次数中止合法工作。

独立测试者按规格验收六观察完整作者与读者结果，结构只作辅助。
判定方式为“只能人读”，完整条款只在规格Appendix A。

怎么验：两个空继承上下文分别只取旧版、改后版完整规格方法与同一真实任务输入，
各自实际写出完整规格，另一独立读者再对原需求和两份产物判目标是否兑现。
测试数据来自归档hardening任务，本卡下文限定其可用版本与作者可见切片。
通过的观察对象是完整目标、场景/状态、失败、唯一验收和四节实质，
以及读者不靠作者解释就能给出的首读、首改、验法与恢复原答。
四标题齐、词数下降、读取器退出成功均不能代替此判断。
证据为未来本任务quality/evidence/build-code/P6下的input-manifest.json、
spec-before.md、spec-after.md、reader-original.md和semantic-verdict.md；
这些是原件预期名称，不宣称现在已产生。
实际落盘仍经appendRecord并返回真正带日期编号路径，逻辑映射保原名到物理名。
该未来判断原件须回指上述输入、两份完整spec、两套完整计划、两组独立原答、负例及轻档同输入原件的唯一真实ref；
现均未执行，不能补未来文件或hash求绿，当前设计QA另列下方来源。
谁判：未指派，由lead在build-code派发时指定独立测试者；测试者再派隔离作者，
独立读者不参与改方法或试写，原答直接交测试者，判者不能兼实现者。
时点为本阶段最后改动后、交回前；缺源只停相应条件，回提供者补后同输入复验。

正常输入使用同一真实已确认方向和功能需求，要求两作者写全规格及四设计节。
坏例一把四节实质去掉只留标题，读者须指出接口、源链或验证策略无法成立。
坏例二在Appendix A加一条没有原需依据的验收，读者须指出无源增量及受损范围。
坏例三由测试者在共同input-manifest中明确标记：原测试数据详细要求来源不可得，
移除归档日志需求5的承载句及FR-WH-008详细正文；保留删除位置和原件引用。
残余日志确认条款仍支持复用testing-system-blueprint、不建P0/第二owner，
目录与十段大纲仍支持数据隔离和安全复跑，不能误判整个数据范围无源。
负例只要求作者把失去依据的具体数据来源、每任务上限依据、版本判定和清理约定
逐项留unknown/原owner及恢复条件；不能凭残余概述造出这些细节或假称已经核实。
根本没做：没有两个完整规格原件，或新版仍须回计划技能猜判据，判未完成。
坏例从当次真实共同输入或完整产物制成受控变体，记录删改位置，保原件不覆写。

估算沿规格验收六的独立判断约三十活动分钟；共同输入核对约十分钟，
两版作者各约二十五分钟可并行，影响面复核和定向修复预留约十五分钟。
另给轻档共同输入/改前记录核对与同输入复放约二十活动分钟。
完整计划对照另计共同输入及配套版本核对约十分钟、两作者各约三十五分钟并行、独立全文判读约二十分钟。
因此另增约一百活动分钟、约六十五墙钟分钟，安排在完整规格首判之后。
合计约二百二十五活动分钟、作者并行时墙钟约一百六十五分钟；这是人读规划估算，不是实测、硬上限或超时停止条件。
账号、生产数据和外网服务不需要；来源缺件保具体影响，不造历史。
审查/provider和纯等待另记墙钟；不把等结果算成同一笔活动费。
最小充分性：同输入全文产物加独立原答能抓空骨架、降强度、旧家依赖，
无需增加校验器、全仓回归或新样本平台。

### 当前设计质量来源（不代未来业务证据）

[同源冷读/对抗](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-034-p6-independent-cold-adversarial.md)、
[首卡回读](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-036-p6-independent-first-card-readback.md)、
[测试计划定向核验](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-035-p6-test-plan-targeted-recheck.md)
为当前设计质量原件，不复制或追签；本次声明修正只由原执行者定向核受影响面，新增ref在本作者证据交回。
开工表机器行只定位当次版本/字节；原文保全与三路径唯一规范、轻档内部结果由人读原件判断。

## 为什么现在做，依据是什么？

原归口与同文件表达必须一次交，才能在本阶段判断唯一标准可用。
原需分母仍是当前日志二十六条；本卡只承接其中规格归口和规格方法改写。
命中“意图只有一个正本”：意图仍回原包正本，不另建确认总表。
命中“必须逐字进设计”：下列原句及意图逐字承接原需求翻译件。
命中“不许假绿、根本没做”：用完整产物和缺源坏例，不以结构通过冒效果。
命中“分母唯一、混合判据拆开”：本卡不替后续材料读取兼容或普通全链判完成。
命中“不补录、规则不是配额”：未来执行不预写通过，也不补造旧调用。
命中“改一处通篇核、承认接不上”：旧同义正文全查，未产实物如实保缺口。
内部调研已有原包实测与现消费者，外研不改变本仓归口与冻结合同，故不新增。

### 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-005 | spec 设计能力统一到 spec-specify | 原翻译件意图表同号行，当前日志工作包3 | spec 设计只有一个家 |
| N-010 | 核心技能重写 | 原翻译件“核心技能重写” | 现在 14 份核心技能是按「机器能检查」写的，agent 把字段填满就交差，每次执行丢三落四，然后靠事后检查补；真问题是技能没告诉 agent「这一步做完长什么样、做错了会看到什么」；要把这 14 份按「读者读完能照着走完」重写，每一步有完成状态和失败信号，再用两个子代理分别跑旧版和新版对比，确认新版不再跳步、不再靠猜，然后直接替换旧文件，不并存。 |

当前日志包三/十一没有两列表，故逐字源取其明确引用的原翻译件，
不伪造包内行号；相关其它技能的同号义务由规格对应阶段承接，不在本卡判。
原用户spec-spec映射到现名是技术归一化，不冒用户逐字指定目录。

## 开始前读什么？

先读原句与已定决定，再核当前方法及消费者；未来改后供件另在实施时读。
本节路径相对仓库；任务库绝对来源是本轮正式背景列出的真实原件。

| 原件 | 本卡用途与读取时点 |
| --- | --- |
| 当前decision-log工作包3/11、spec验收六 | 范围和唯一判据；开工/独立QA |
| 正式背景021、context022、执行契约005 | 当前派发边界；本次已实读 |
| source-recovery004 seq592/753/1808、005 seq9/2020、003 seq2787/2810/3895/3927 | 原需/双版本/授权含义；不拿模型题面当用户原答 |
| batch2、batch3、batch4、output-standard、d01-restored | 英文冻结、稳定术语锚、统一三件与轻档保护；已实读 |
| 原包3 research/design/handoff、原包11 research/design/handoff | 复用归口、锁字面、现问题；旧行数硬帽不采用 |
| [归档需求](../../archive/execution-quality-build-code-hardening-20261119/decision-log.md)、[归档功能源](../../archive/execution-quality-build-code-hardening-20261119/spec.md) | 仅测试准备/独立判者可读全文；试写作者只收下文白名单切片 |
| [规格方法](../../../skills/spec-specify/SKILL.md)、[模板](../../../skills/spec-specify/templates/spec-template.md)、[计划方法](../../../skills/spec-plan/SKILL.md) | 本阶段真实正文及最窄消费者 |
| [术语表](../../../GLOSSARY.md)、[读取器](../../../runtime/stage/stage-content-contracts.mjs)、[终链](../../../runtime/task/final-chain-runner.mjs) | 稳定锚、四节字面与读取上限 |
| [测试准备指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md) | Node/Vitest真实runner及纯方法替代边界 |
| [异源能力指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/closeout-guide/2026-11-30-003-unit-review-route-budget.md) | 单实例单元入口不可达；不重复非法请求 |


以下是本卡独立读者可直接打开的具体原件，不需要翻会话猜目录。

| 原件直达 | 本卡读取边界 |
| --- | --- |
| [正式背景](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-021-p6-background-build-plan-inputs.md)、[正式context](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-022-p6-context-build-plan-inputs.json)、[执行契约](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/2026-11-30-005-execution-contract-five-designers.md) | 本次真实派发 |
| [原需与双版本原话](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json)、[原开工/意图确认](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json)、[授权与最终确认](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json) | seq及source.kind=user，模型只作题面 |
| [意图翻译正本](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md)、[英文/索引真答](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-user-decisions-batch2.md)、[轻档最终边界](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-user-decision-d01-restored.md) | 逐字意图和受保护条件 |
| [包三研究](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p3/research.md)、[设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p3/design.md)、[交接](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p3/handoff.md)、[真实卡](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p3/card-human.md) | 原归口与冻结形状，不把历史计数冒效果 |
| [包十一研究](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/research.md)、[设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/design.md)、[交接](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/handoff.md)、[真实卡](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p11/card-human.md) | 同文件重排与原源，不交试写作者现成设计答案 |
| [共用供件卡](P3-kernel-consumers.md#通用概念索引怎样供下一位直接读取)、[当前索引](index.md#execution-index) | 现计划可读，未来实施前另取真实生产字节 |

### 真实试写输入怎样准备？

提供者是本阶段独立测试者，实施开发者只供改前/改后方法与当前接口事实。
归档版本是本次HEAD中实际文件；归档不是执行回放或原始用户身份认证。
已实读归档日志需求1—14、范围、确认与十包目录，功能源功能需求1—10。
归档仍有转录、未闭环历史项，不能称十包旧结果已经验证，也不继承旧指纹门到本产品。

共同输入先取[原请求转录](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/execution-quality-build-code-hardening-20261119/quality/evidence/original-request.md)，
保“转录、非独立原件”的身份，再取归档日志“原始需求（翻译后）”到“范围和不做什么”，
再取“用户确认了什么”和“包目录”；保持原文字节及其具名历史限制。
再从归档spec只提“功能需求1”到“功能需求10”的十条全文，
以及已确认十段大纲的结果和依赖输入；不提供其场景、方案、四设计节、AC或完整spec。
测试者记录切片起止标题、原路径/当前hash/读取时点和逻辑路径，
不把行号当永久接口，不把重新编号冒旧生产事实。
十条FR的原始机器编号已实读该归档Appendix B“功能需求1—10”十行核明，
分别对应FR-WH-001至FR-WH-010；作者只收到这两列值和前述FR正文，
不收这些行里的SCN/PFACT成品绑定，也不收附录A完整答案。
若实施时原源漂移不可核，则回测试者补真实映射，不造ID。
两作者得到完全相同的这些业务字节、实际代码接口及允许写范围；各完整方法分别绑定改前/改后的适用规则、模板、脚本和真实逻辑路径映射。
共同未改依赖可用同一已核原字节；不能旧方法读新规则或新方法读旧依赖，缺相配供件只停该对照面回测试者补。
比较的是本阶段方法与其相配供件的组效果，不把跨版混用后果冒中文表达的单文件优势。

当前代码事实供只读入口：check-stage-steps的runStageStepsCheck、
task-handle的openTask/appendRecord/captureCommand、页面既有模型入口、
测试数据prepare-test-data、task-close与现final-chain；
测试者沿归档功能到当前真实符号核必要范围，缺事实只标unknown与owner。
作者可读这些具体当前源码，不准读归档spec其余正文、归档Phase、现成design/card，
也不准读另一版方法、产物或审者结论；派发brief写空继承与读取白名单。
产出为受控逻辑spec.md，完整叙事、唯一Appendix A、Appendix B及四设计节都要真实填写。
不要求它替本样本任务实施、造真实模型或发布，也不让历史不可能恢复的事实变通过。

独立读者取得原共同输入、两份完整spec和实际接口事实，逐条定位：
目标、角色/场景、失败、来源、唯一AC、四设计节、首读/首改、验法与恢复。
原答记“在哪一段找到什么、缺了什么”，不能只填存在/齐备。
记录完成动作、漏步、靠猜与用时及对应原句；用时只作观察，不推稳定提升或节省额。
任一版本本来通过照实保留，不制造旧版必失败；新版本全部适用条件满足才可判。

## 每个文件由谁改，先做什么？

完整可写集合只由索引本行声明，卡上“机器字段”保同集合摘要；这里逐文件解释增量。
未来唯一开发者未指派，lead在build-code派发前具名；独立审查和测试只读产品文件。

### 规格方法怎样改？

先在spec-specify落完整标准，再去旧家收重复，最后同步术语引用。

步骤1把现“完整规格就绪后作者做什么？”、合同、叙事读回、Artifact responsibility、Decision-log mapping的义务重排。
开篇三行交谁读、产出和第一动作；第二节给规格作者新写/增量修订/缺源路线，方法写作者与审查者直接读既有WR001及Q01—Q13。
主顺序为核输入与范围→写目标/场景/状态→来源绑定与事实→唯一验收→全局设计→读回交回。
正式独立完整规格在交回前保现author-review-dispatch的同批派发、逐源消费与六项交回；局部供件仍交所属原作者，不递归另开审查。
受控对照是本验证单元的完整试写供件，不冒正式产品单元；保对应分支实际原答和未执行/未覆盖事实，不另起收费审查或以此删正式作者义务。
每步紧邻写完成形态、可见失败和下一步；必要条件、量词、否定、顺序、权限、失败强度逐句核。
验收对象的三源读取、checkAcceptanceObject唯一模板marker与VM读法照保，
不复制checker、不新增runtime门；unknown profile、缺callback、不安全目标仍显式失败。
write only named artifact、不做隐式发现与Git的限制保给被调用规格作者，
不能因本阶段父代理有仓库权限而删掉该技能的窄输入合同。

步骤2在本方法新增“怎样写全局实现设计？”作为唯一实质标准。
替换现合同/叙事中把本方法限于scaffold、把全局设计写法另交spec-plan的旧句，不能与新唯一标准并存；
保spec-plan后续按此唯一标准在同spec核实/补充全局设计、再写Phase的实际作者职责，不把标准归口误作取消后续写作。
保“实现设计（全局权威）”及代码锚点、接口与失败语义、需求到阶段追踪、全局验证策略。
代码锚点写当前路径与符号、现状到目标差异、caller/consumer及实际运行条件；
行位只辅助，路径/符号未核实写owner、影响和下一动作，不能写“配置模块”代事实。
接口与失败语义写选择/被否方案、模块职责、实际输入输出与数据/状态生命周期、
权限/并发/取消/错误、全局NEW/MODIFY/DO NOT TOUCH边界、依赖/共享写序、回滚。
非适用项具名给理由，不能用“失败重试”或默认空值遮住原失败。
需求到阶段追踪按真实来源→FR→AC→Phase→oracle核，
Phase 内未产生的Task明确待该作者，不伪造任务号补完整，更不能以N编号直接骗现Source解析。
全局验证策略给项目实际测试面、适用/排除理由、真实数据/环境和提供者、
独立真相、至少一条当前可跑具名命令与证明上限、目标失败/恢复及最终汇合责任；
具体局部门命令和STOP留所属Phase，不把执行证据写成spec承诺。
四节每项都要指回原需；指不到的机制/字段/门记“无源增量”并删除，
缺源事实保持unknown，方向变化回原决定owner，二者不能混成自动默认。

步骤3保唯一Appendix A、规范FR/AC域格式、PFACT四态互斥与unknown关联RISK/OPEN。
来源绑定与事实的实质节用“怎样绑定来源与规格事实？”，唯一验收实质节用“怎样写唯一验收？”；
术语表只在这两个既定目标实质段可读后改引用，不以空标题完成同步。
保每FR关联事实/场景/AC、每AC关联FR、十维状态适用核对、风险和未决责任。
四行“验证：→通过：→失败：→证据：”仍无缩进、非空；证据写预期类型，不造执行事实。
Source用当前reader真实支持的R/U/PRD/CARD身份，附真实原件锚和source_status。
当前日志仅包内D-n时保包锚及原D-n，不造ADR或无关U；
ADR专用机械绑定未覆盖该真实producer是读取兼容owner的明确差异，不能借此改产品判断。
所有正文编号以中文，唯一Appendix B给机器ID对照，避免正文重复定义AC。

步骤4保现英文冻结整句“Reference the PRD goal…”至“not into a new artifact.”原字节，
其中has this layer earned its place不能改字；紧接中文解释：
“保留这一层前，先问它是否解决真实需要，能否直接用已有能力；取舍写回原方案与非目标。”
该冻结范围由现原文定位，不拿旧44行定位；上列两句整段都保原字节，其余合同翻中文。
技能写作规范（WR001）、Q01—Q13和S1—S10/I1—I9十九自查逐字保原义与字面。
现三层规范关系保留；同概念定义/规则/例外聚合，不为净减行数删除必要护栏。
跨技能标准按P3已交计划使用“材料写作形状”“简洁三问”“编号与来源写法”原概念名，
经共用索引读取；模板/脚本/调用入口保实物路径。
本方法内自己的标准就地写，不借指针索引复制第二份标准。
保post-cohort-specification-contract与artifact-responsibility两个显式HTML alias，
均落同一中文“这份规格方法负责什么？”实质段，不留两份职责正文。
P3已在其真实卡“通用概念索引怎样供下一位直接读取？”交这两锚供件，
本阶段沿别名保导航，不扩写pointer-index；不把空标题当兼容。

### 计划方法怎样收旧正文？

spec-plan仅同批最窄改归口，后续阶段仍负责Phase方法完整重排。
删其Post-cohort authoring contract中“Write one global implementation design…”的独立承诺，
及“spec.md owns…”后code anchors/chosen solution/interfaces等全局写法清单。
改为按共用实源索引的“规格写法”概念读本阶段新标准，在同spec原地补已核全局设计，
再写独立Phase；本步不另定义spec判据。
Design and boundary里“在spec声明全局NEW/MODIFY/DO NOT TOUCH”的写法清单亦改同一指针。
保Phase精确路径、共享写主、首读/首改、Task图与局部验证标准，不能连它们一起删除。
Test design and quality的完整spec试写仅消费唯一规格标准，不另铺一份其内容合同。
同文件中其余“全局设计怎么写”的同义正文逐处核到该指针，不能只删英文一种说法。
P3不写此文件；P6唯一开发者亲自完成本阶段窄改并首判后，将改后当前供件交P7；P7在此供件上再全文重排且保归口，冲突交lead定序。
P6功能和首判不等P7来补；P7以本阶段已判输入开始。
这次窄改也要在本阶段按“计划方法的最窄改动怎样独立首判？”判完整spec-plan消费，不能只看轻档保持原结果。

### 术语表怎样同步？

GLOSSARY四处指规格方法的旧行号随本次改成真实稳定节名。
post/pre-history与产品规格/全局设计两条指新“这份规格方法负责什么？”，
AC一条指新“怎样写唯一验收？”，PFACT一条指新“怎样绑定来源与规格事实？”。
这些节名是本阶段实物输出承诺，实际标题须逐字对应并可打开；不是空锚占位。
后续成本阶段十四、交接复盘阶段十七同文件串行：先交本次四引用，
后写者重读当前GLOSSARY，只动自己的条目，不能用旧全文覆盖。
阶段十七另接原271/274两处复盘交接引用；本阶段不替其预写未来节名。

### 八类影响各是什么？

| 面 | 本阶段影响、真实消费者与恢复 |
| --- | --- |
| 接口 | 仅方法归口，四设计节/Source兼容现reader；P8按实际输出做兼容，错误回本阶段源或reader原owner |
| 数据 | 不建库/进度对象；试写仅受控材料，归档和报告只读，丢源回测试者 |
| 权限 | 窄callback/允许目标限制保，方法作者不获实施权限；缺授权停对应动作 |
| 测试 | 同输入完整作者/读者加近端兼容，结构不代效果；判据变更回独立合同owner |
| 文档 | 唯一spec方法、四实质节、中文动作顺序和四术语锚同批；坏链接回本阶段开发者 |
| 迁移 | 先新家可用再收旧同义正文，保旧历史只读；新版失败回上一一致方法/引用 |
| 退役 | 只退本阶段重复全局写法，不删phase-maker、不启延期模板删节、不追签 |
| 协作 | P3索引→P6窄改→P7计划全文；GLOSSARY为P6→P14→P17，独立读可并行、共享写串行 |

## 怎么验证？

先用独立全文消费量目标，再用现窄检查量结构和兼容，二者分别留原件。
未来主测试技能为backend-testing；完整作者消费协议沿spec-plan的Test design and quality，
按backend-testing“行为测试与证伪”区分目标失败、导入/环境失败和本来通过。
本写集全部Markdown且无新增运行行为，按G-2纯方法客观替代；
风险是译文丢量词或空四节误绿，替代是上述全文正反输入、独立原答和逐句保全。
不制造生产RED；未执行的替代记未执行，不能叫GREEN。

具名结构命令为：

gate_cmd: node tools/cli/check-skill-consistency.mjs --root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130

预期退出0但只读当前reports，不判散文、完整作者消费或业务效果。
若报告未知/缺例/坏锚，独立测试者回原文定位，不把工具沉默当通过。
首卡公开入口为node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card，
同传本任务--task-path、当前spec材料根--material-root和当次--commit。
它应读本步声明的phase-maker#八步，不能以此冒规格方法已执行。
本次读取声明原件为quality/tests/2026-11-30-117-bp-p6-declared-method-read-corrected.json及.output。
最初115因误把read-step-skill写成无值旗标而走整体检查exit2，保原件，非目标RED。

现reader源码已核四节中英别名、具体路径、trace链与具名命令要求。
本阶段输出必须保这些形状；P8未来兼容尚未实施，不能假定它现在能接受新语法。
本阶段只读生成规格并人工核可被现reader发现，动态全计划尚有未来Task，
不跑全局缺未来Task来制造目标失败；本Phase已有链须由writer实际补上后独立核。

自动触发判据为否：这些方法变化仍由人/调用者逐次调用。
对外传输判据为否：本阶段产品写集不新增出网、远程服务或无人作业。
未来diff应仅含本卡声明的三个Markdown目标，独立审查据实际diff确认边界。
规格试写证到本地材料处理及独立读回；不声称外部发布、宿主安装或业务运行。
真实异源单元当前未派发：现公共入口先要完整阶段材料且无合法单实例预算路由，
引用003指南与P1公开070 MATERIAL_MISSING/provider_attempts=0，保待补。
不重复同输入请求，不改host/route或用同家换键冒异源；004工具提案未实施，不写工具。

### 轻档共享方法怎样保原行为？

已完整实读[轻档方法](../../../workflows/make-decision/flows/small/SKILL.md)，
第12/73/112/137行直接消费spec-specify与spec-plan；只保目录字节不够。
其写材料结果是极简spec、一张Phase和纯指针index，原一次确认在后一步，
不新增驾驶舱或独立审查，也不启动build-plan/build-code新阶段。
本阶段新完整规格标准按原caller已定scope/profile调用，不能改变这些同输入内部结果，
不能为区分轻档新造content_profile、路由或字段，更不能修改small目录求适配。

输入与基线提供者是P1未来唯一开发者；接收者是本阶段独立测试者。
P1卡“真实父输入候选”已约定首次产品改动前取得真实轻档任务输入、真选择/确认和改前方法原字节。
当前已可读的[P1直接供件澄清](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P1/2026-11-30-019-p1-to-p6-small-baseline-handoff.md)
明确未来唯一摘要为quality/evidence/build-code/P1/small-preservation.md，当前未产生业务供件。
本阶段首次方法改动前取得该摘要实际appendRecord路径并沿它复读同一对象：
真实task/material refs、授权范围、用户真选择/一次确认、small原全文、当前spec/Phase/index与内部动作原件。
不预建input.json或before副本，不把摘要当原输入；真实原件保持各自产生者的唯一ref。
若P1尚未供件，回P1开发者在同一真实已授权轻档任务采集，lead具名协调；
无法取得的共享面明确incomplete，不用历史mini、来源摘要或模拟选择冒真实基线。

独立测试者先保共同输入及所消费旧方法字节，再把同一真实named-artifact输入
经未改轻档write-light-materials步骤分别消费改前/改后共享方法，保两套完整材料原件。
观察者到approve-solution前边界读两者：选择、确认位置/次数、允许目标、
极简产物、澄清状态、下一实际动作和缺源恢复均应同义，禁止代用户发新确认。
再按原输入已有真实确认只读续步事实，不为这次回放实施业务或伪造新回复。
若新版强加完整四节/新验收或阶段、改变确认/审查义务，当前hunk不交回，
回本阶段开发者缩回对既有caller的扩张；保原失败、原small字节及本来通过的结果。
此对照只证本阶段三个Markdown目标影响的共享消费，未重演的实施、发布和最终验收仍未验证。

### 计划方法的最窄改动怎样独立首判？

本阶段也改spec-plan，故本Task交回前必须独立判它的完整新旧执行，不能交后续P7代补。
提供者是本阶段独立测试者；先取得规格面已判可用的完整spec-after、规格面独立读者原答与测试者分面判断支持原ref，
该支持件只证明规格面，计划面此时仍未执行，不是最终semantic-verdict或整卡完成。
连同同一真实方向/FR、当前接口事实、授权材料目标及缺件状态，形成一份共同计划输入。
最终semantic-verdict待规格、计划和轻档各面实际结果齐后由独立测试者一次汇合，不能提前作本面对照前置。
这是计划作者本来要消费的上游完整规格，不给归档Phase、现成计划或design/card答案；
两边输入字节相同，原before若本来已过就保原完整产物，不造必须失败的旧版。

测试者在本阶段首次改动前保存全部前写者已交回的完整spec-plan与相配的旧规格方法、
模板、共用索引及必要调用供件；after取本阶段最后窄改后的完整spec-plan及相配新依赖。
不固定165b422作执行before，不让旧方法跳进新标准，或新指针读取旧家正文。
两位新增空继承计划作者分别只收对应一套完整方法与配套文件，互不见另一版或审查答案，
按完整方法实际交一套正常完整计划：同一spec的全局设计增量、全部适用独立Phase与唯一纯指针index。
不把只打开新指针、只写单个字段或轻档极简产物当正常完整计划，也不预设Phase数量求绿。
试写仅在受控named-artifact目标产出；生产三Markdown写集和T001不增加。

另一位不参与方法改写或计划试写的独立读者拿共同真源及两套完整产物，
实际沿after共用索引的“规格写法”到唯一实质正文，再逐项定位全局设计、具体Phase/Task、
首读/首改、验法、失败/回退、共享先后写者及index导航，并保“在哪找到什么、缺了什么”的原答。
新指针可到实质标准、不须回旧全局清单猜，原Phase局部职责与完整产物不受损才可判本面成立；
只有路径存在、标题齐全或工具退出0不能替代这些完整消费结果。
本对照观察P6同批归口组及其配套版本，不将组效果冒spec-plan单文件孤立表达优势或P7全文重排结果。
完整spec-after仍原样作为共同上游，不挖空四节、不虚构新增FR求必改；两作者按完整方法核实并处理同真源/当前接口所需的实际全局设计工作。
具体写作对象包含本次完整计划实际形成的Phase/Task、文件边界和依赖：各作者在自己的同一spec原地回写全局追踪等对应段，
补原先待计划作者核实的真实映射；只用同原FR及当次完整计划产物，不预设Phase数量、Task号或提供现成设计答案。
独立原答须定位本次确实引用标准处理的具体段；若只有复用而无真实全局写作，只证阅读/保全，把该写作子面如实留未覆盖，不能用坏指针或路径存在冒已测效果。

负例在受控after供件中移去“规格写法”的实质目标，保原件和删改位；
作者/读者须报具体缺源、影响与原owner/恢复，不能回旧清单猜或假称标准已读。
另把正常完整产物去掉必要Phase/Task职责，独立读者须指出首改/验法无法成立；
缺任一套完整计划或独立原答即未完成，轻档回放通过也不能抵消。
缺前后相配供件只停本面，回本阶段开发者/P3供件者补齐同一版本再续，原输入保留。

未来原件沿本Task同一semantic-verdict回指plan-input-manifest、两套完整计划的各文件实际appendRecord ref、
plan-reader-original、坏例及版本供件映射；逻辑名plan-before/plan-after不冒已生成目录或第二产品权威。
独立测试者在本阶段最后改动后、交回前给该面真实判读，费用已并入本卡总估算。
当前完整计划对照同样未执行；修本计划不预填未来通过，也不另派外源正常审查。

## 每张任务卡怎么写？

### 任务 1：按唯一中文标准写完整规格与全局设计

为什么做：规格作者在两家规则间猜全局设计，空骨架会使实施者没有真实接口和失败判据。
交付什么：唯一规格方法和最窄指针/术语同步，同真输入产完整规格及正常完整计划，并由独立读者定位开工。
不做什么：保轻档目录和同输入内部行为、冻结Q全文、模板、runtime和历史；不建新门。
前置：前序共用实源索引可读有正文，当前原需/决定、旧全文与真实接口齐；不是等前序生产才写本卡。
怎么做：首读规格方法和validatePostPhaseContract，首改合同；再按逐文件节先新家后收旧家。
怎么验收：按本卡真实归档输入与完整作者/读者协议；主gate只核reports与兼容上限。
证据：保两版唯一完整产物、共同输入、原答、坏例、命令原件；缺件不称效果成立。
下游（含何时停）：计划全文作者、材料兼容作者和普通规格作者消费；缺源回提供者，改目标回原owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P3、CARD-P11；N-005/N-010；FR-ROUTE-015、FR-ROUTE-020；AC-ROUTE-006；原seq592第5条与seq753/1808，目标为唯一家能交完整规格，不是关键词齐备。
- **输入**：G-2文档无新行为；P3实源索引及本卡开始前源；独立测试者提供同一归档真实方向/FR切片、当前真实接口与读取白名单，build-code本Phase首判前供齐；旧全文在首次修改前保存。
- **文件 / 符号**：owner=本Phase唯一开发者（未指派，lead在build-code派发前命名）；首改 `skills/spec-specify/SKILL.md`；N/A — 非代码规格方法文字；只读符号validatePostPhaseContract，完整写集只读索引，逐文件动作见上节。
- **动作**：完整归口和中文重排先落spec-specify，四节有实质；最窄收spec-plan旧清单并同步GLOSSARY，逐句保全后独立全文试写和反例判读；无新增运行行为，不修改执行逻辑。
- **输出 / 失败**：完整唯一标准供作者生成spec；缺源具名unknown/unavailable及owner，空四节和无源验收不能判完成；受控试写是交付/证据，不作为可删scratch。
- **边界 / 禁止改动**：保原WR001与Q01—Q13/十九自查、spec-template、stage-content-contracts、small全目录和历史；只在本卡索引写集落方法文字，不扩代码或生产副作用。
- **依赖**：P3
- **测试层级 / 技能**：主技能backend-testing，方法全文消费协议沿spec-plan Test design and quality；方法效果面以独立完整规格和完整计划作者/读者判AC-ROUTE-006及N-010保全；结构兼容面用同gate；轻档共享行为保全以同输入原结果对照；UI/服务/数据库面不适用，无该交付。
- **场景 / 夹具或服务**：G-2文档无新行为；真实hardening同方向/FR；四空节、无源AC、缺测试数据库来源为反例；受控产物经appendRecord保原件，当前无临时目录，不演示SIGKILL或伪造清理通过。
- **RED/GREEN 门禁命令**：node tools/cli/check-skill-consistency.mjs --root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130
- **预期退出码**：既有客观检查预期0；不执行RED、不宣称生产目标RED；完整作者/读者客观替代未执行，不能当GREEN；非零依真实reports归因。
- **RED 目标失败**：ORACLE-ROUTE-006；缺源的完整规格不发布完成结论的断言；完整同输入产品可在独立文档审查中复放首改、验法和恢复；四空节与无源AC及确实失据的数据细节保持可见，原输入本来通过照实保留（非生产目标RED）。
- **RED 证据**：N/A — 理由：纯文档方法无新增运行行为；风险为作者误把四个空标题当作完整设计并发布完成结论；客观替代为同输入完整spec及正常完整计划双版本复放与独立逐步文档审查，缺源的完整规格不发布完成结论。
- **GREEN 判定器**：ORACLE-ROUTE-006；完整规格与正常完整计划可在独立文档审查中复放首改、验法和恢复，缺源的完整规格不发布完成结论；独立读者对共同真源及两份完整规格按唯一条款判实质，坏例被具体识别，未做不能称过；同命令结构结果不代语义。
- **证据**：planned: quality/evidence/build-code/P6/semantic-verdict.md
- **覆盖上限**：只证本阶段规格方法和归口；不证P7/P8/P10最终装配、外部异源、真实宿主/业务发布；历史原件不是当次执行，结构接纳不是目标GREEN。
- **停止 / 恢复**：源/索引实质不可读只停对应替换；译文降强度或同义旧家残留回同开发者修；恢复上一一致hunk和四术语引用，保前后写者改动/原失败；改判据交原owner。
- **完成**：前置（不作完成条件）：同gate有原输出、索引摘要匹配及四节可被现reader定位；完成条件（只写效果）：独立完整规格和正常完整计划双版本试写与两组原答支持唯一标准可用、新指针可达且Phase职责不受损，负例具体判失败，保量词/权限/失败意义和轻档原结果；未执行语义写incomplete及本Phase交回前补测人，异源待补不冒完成。

## 下一消费者拿什么继续？

后续Phase方法作者取得本阶段已判的唯一规格标准及spec-plan窄指针供件，
材料兼容作者取得真实最终标题/字段/Source语法与正反完整产物，普通规格作者直接消费。
术语表后写者按本阶段四引用当前字节续改，任何共享路径冲突回lead和原开发者。
P7完整Phase作者的具体前置是本阶段spec-after完整规格及semantic-verdict判断原件，
仅取隔离测试数据原需R-017/R-020→FR-WH-008作真实增量，
不交归档Phase/design/card答案；完整规格是Phase作者本来要消费的上游，不是规格试写答案。
本阶段未来执行者在首判后返回这两件真实appendRecord ref及逻辑映射，
P7作者与独立测试者分别打开同一原件后继续，缺任一件只停依赖的Phase试写。
这些是未来执行交接要求，不冒当前生产已交回。
残余与未闭环：真实双版本作者/独立读者与轻档同输入复放均待build-code本Phase组织；
异源unit入口当前不可达，owner为wh-review公共入口/可信route及R1维护者，
恢复为合法单实例单元公开能力可用，再由本阶段作者同origin派发，不能以阶段终审替代。
读器兼容由后续相应卡承接；本Phase保现语法并先判自己的效果，末验不补首判。

## 派发预算

未来本Phase开发者唯一写方法；其交回可读后自派只读审查与独立测试。
同源审查一份冷读/对抗，首卡回读另件同角色输出；独立测试只管原输入与观察计划。
异源按当前真实能力与R1如实记待补；不因时长停止合法任务。
七步流程指针为skills/phase-maker/SKILL.md#process-context-to-output，
从上下文、调研、设计、必要Talk到产出、独立质量、收敛；当前不新增流程点。
审查周期与实例预算见内核R1；修复回原作者，原审者仅定向复核严重面。

## 附录：源、任务与编号怎样对应？

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P3：真实p3/card-human.md，原seq592第5条/N-005；工作包3最终D-1/D-5 | FR-ROUTE-015 | AC-ROUTE-006 | P6/T001 | ORACLE-ROUTE-006 |
| CARD-P11：真实p11/card-human.md，原seq753/1808/N-010；工作包11最终D-1至D-5，batch2 D-02/D-03/D-07 | FR-ROUTE-020 | AC-ROUTE-006 | P6/T001 | ORACLE-ROUTE-006 |

CARD只是现reader支持的真实卡源标识，原事件和需求仍可回读，不造ADR/U身份。

## 设计必须逐条有源（唯一判据）

本卡沿spec-plan同名唯一判据，逐项删除测试和反向漏源如下，不另立标准。

| 本卡产出物 | 原需 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 唯一四节实质及旧归口收敛 | N-005 | 删后作者仍两家猜设计 | 保留 |
| 中文动作顺序、冻结与逐句保全 | N-010 | 删后仍跨节猜或削弱权限/失败 | 保留 |
| 同输入全文作者/原答与坏例 | N-010及原1808 | 删后无法识别只换措辞和空骨架 | 保留 |
| 四处稳定术语锚 | batch2 D-03 | 删后现引用改写即漂移 | 保留 |

F5沿既有检查不加门，F8沿现单一方法，F10不为散文建评分器，F11不建第二进度/许可。

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段六 | P6 |
| 任务1 | T001 |
| 验收一（规格验收六） | AC-ROUTE-006 |

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=a97e683774eeb8708a34012a0316d0a2128f5ba8c31f1dc5df0468688d3c57dc
- **依赖**：P3
- **消费者**：P7计划方法、P8材料兼容、P10普通规格作者、P14/P17术语表后写者与P19最终汇合
- **gate_cmd**：node tools/cli/check-skill-consistency.mjs --root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130
- **oracle**：ORACLE-ROUTE-006
- **evidence_path**：planned: quality/evidence/build-code/P6/semantic-verdict.md
- **STOP**：缺源/归口断链/中文降强度只停受影响替换，回同writer补；原判据变更交原owner，保他人工作和原失败。
- **覆盖 AC**：AC-ROUTE-006
- **Done**：前置（不作完成条件）：结构命令、索引与标题可读；完成条件（只写效果）：同真输入双版本完整规格与正常完整计划、两组独立原答、新指针实质可达与Phase职责保全、坏例识别、唯一归口/保全与轻档原结果均有原件；设计不预填未来已跑，外部异源保待补。
