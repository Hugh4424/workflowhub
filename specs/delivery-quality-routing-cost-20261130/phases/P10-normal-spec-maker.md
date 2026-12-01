<a id="phase-P10"></a>

# Phase P10 — 普通任务每谈完一包就交出可接手的规格和阶段文件

本卡供普通路线方法开发者、独立测试者和文件审查作者使用。
读完能创建实际被调用的新角色，并交回每包当次可用的完整文件。
全局目标及唯一判据见[规格验收十一](../spec.md#验收-11普通逐包交完整三处文件)。
本轮只设计；未来方法正文、业务作品和验收结果不能当作现在已产生。

## 哪些节必须写，哪些可以省？

本卡保留实际调用、逐包持笔、登记、保存、验证与恢复的全部适用节。

| 节 | 状态 | 理由 |
| --- | --- | --- |
| 交付、依据、读源、逐文件、验证、任务卡、派发预算、机器字段 | written | 一个纵切交付有真实调用与消费者 |
| 开工就绪、共享写序、下一消费者 | written | 唯一写主和上游实物必须能读 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡首判普通生产链，最终阶段只汇合 |
| 页面六项 | not-applicable | 不读或驱动页面，不改组件、样式或页面路由 |

spec是整体规格；Phase是一个独立可验收的阶段计划；Task是其中一个交付。
index是只保存权威文件指针的导航；oracle是独立判定依据。
caller是实际调用方，consumer是取得并使用产物的一方。
精确路径、机器标签和冻结合同保原字，是材料形状的具名例外。

## 这一 Phase 交出什么？

普通路线的新包作者在同一上下文完成收敛和设计，当包交回三处业务文件。
三处是规格增量、可执行的独立阶段文件、保留既有写入集的索引行。
只设一个任务，登记、调用、产物、测试与交接都是该结果的连续动作。

当前第四步仍派旧包作者，第五步才集中补文件，真实任务谈完不能当场接手。
新建目录或只写登记字符串，既不会改变实际作者，也不会交出实施文件。
为什么这条能解决：让包作者从真实入口走完整写作顺序，接手者直接消费当包三物。
对应原问题是普通任务仍要补跑计划阶段；功能需求及源链见卡末追踪。
残余与未闭环：普通文件专门审查由下一阶段接，其实现不能替本卡补生产功能。

本卡比较三种实际组织方式，而不重选已定的新角色和唯一写法。
候选一让一个普通任务的同一spec-maker实例串行处理包，并持笔三处共享材料。
本卡采用它，减少交接和覆盖风险；原实例可以自派独立只读研究、测试和审查。
候选二每包换作者但让多人直接改同一规格，适合写入完全分离的产物，现不适用。
候选三末次才集中生成索引，适合只做一次最终导航，不能满足逐包交三物，否决。
不增加排队器、第二进度表或材料事务平台；实际顺序由现派发者和唯一写主执行。

首读是[普通步骤声明](../../../workflows/make-decision/flows/normal/steps.json)的第四、五步。
再读[真实保存分支](../../../tools/cli/stage-runtime.mjs)的isDesignArtifact及artifact分支。
首改是先登记职责，再创建下文标NEW的spec-maker正文与bundle，随后接实际caller。
新角色目前不存在，不声称已读其正文；未来开发按本卡创建并验证。

## 为什么现在做，依据是什么？

普通路线要求当包就交可执行文件，当前真实入口尚未做到。
原包四调研和设计可复用；其中末次索引段已被当前规格明确覆盖。
原包四要求保第四步旧角色的字面也与原始请求冲突，不能靠保旧字符串求绿。

### 包四旧保字面条款怎样服从真实来源？

[原日志包四](../decision-log.md)的D-4/AC-4-02以及原p4/design保旧DM首句，
与[真实user592原需](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json)
明确“普通不要decision-maker、改新spec-maker逐包收敛设计”有冲突，不能隐藏。
后续[原题与原答](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-002-n014-question-and-reply.json)
中2621是真实user质疑SM十一格/十项，2633仅model提案，2640是真实user A/A接受三件规范；
[最终说明与确认](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json)
中3895是model说明十一格/十项只由DM产出，3927是user任务级最终确认，不冒包级专项新答。

本卡以这些真实来源及当前FR-ROUTE-011/AC-ROUTE-011解释旧派生条款的适用边界：
真正换普通caller及移除其不适用专用产物的冲突部分，不能用“旧句全保”否定；
未冲突的澄清四段/十维顺序、未答不写、真实最终确认及其它路线保护继续保留。
原DL、p4设计和旧失败只读保历史，本说明不伪造新的原决定人确认，也不扩产品目标。
B5冻结断言仍由独立合同owner批准原窄TCR，原需不是作者自行改测试的许可；
全局来源适用说明由唯一规格作者同步，不把本卡作者意见冒独立质量裁决。

### 本 Phase 服务哪些需求与意图？

原需总分母仍取日志二十六条，本卡承接下列三项及新角色必需的表达约束。
日志未含原包两列表，以下逐字取它明确引用的原翻译件，不伪造包内行位。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-001 | 普通任务用新建 spec-maker 逐包收敛和设计，每包直接产 phase 并更新 spec | requirement-translation-merged同号行；恢复004事件592第1条；日志工作包4 | 普通任务一次拿到 spec＋phase |
| N-013 | 单元执行技能统一提速 | 恢复001事件2397题面与2404用户原答；原翻译件同号节 | 现在五支单元执行技能各按自己的节奏走，同一件事在一个包里被做三遍——调研重查、方案重比、审查重读全文；真问题是这些技能把「补细节」做成了「重做决策」，一个包要一个小时；要让五支技能统一按三条提速，各自再去掉一处重复阅读，且不为了快而砍掉判断质量。 |
| N-014 | 单元技能输出规范统一三件 | 恢复002事件2633题面与2640原答、005事件2303；output-standard | 现在五支单元技能各写各的输出，有的只有一句「产出＝某几项」，有的连输出节都没有；真问题是下一位不知道去哪拿、拿到的是不是最终件；要把输出统一成三件——聊天方案卡、审查原件、业务产物，各技能只改第三件，并且不让 decision-log 专用的十一格卡和十项绑住所有技能。 |

命中意图正本、逐字进设计：只用这些真实原句和源，不另建意图总表。
命中执行时消费：第四步实际启动新作者，第五步用同一上下文和真实三物进入文件审。
命中不假绿与根本没做：目录、版本、词数和闭包在场不能代完整业务作品。
命中不补录、规则不是配额：没发生的调用和审查保持未执行，不补造用户答复。
命中分母唯一、混合判据拆开：本卡不替文件审或最终联合链判通过。
命中改一处通篇核、承认接不上：同步第四／五步同义句，缺实物保原owner和恢复条件。

## 开始前读什么？

先读当时真实供件，再从实际caller进入，当前设计不用等未来实施字节。
以下任务库根为本任务认证外置根，精确原件集中在证据导航中。

| 原件 | 用途及读取时点 |
| --- | --- |
| [共同brief](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/2026-11-30-005-execution-contract-five-designers.md) | 本次写范围及交卡方式；作者与QA首读 |
| [正式背景](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-029-p10-background-build-plan-inputs.md)、[正式context](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-030-p10-context-build-plan-inputs.json) | 当前调查入口与边界，不作已完成证明 |
| [包四研究](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p4/research.md)、[设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p4/design.md)、[交接](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p4/handoff.md) | 核登记静默漏载、首卡区别、静态证据槽和旧冲突；不复跑旧测量 |
| [父PRD任务七](../../archive/delivery-quality-reform-20261121/prd.md#任务七路由怎样少派无效工作又不漏掉必须做的验证) | 真实路线消费、共享写主、不同输入保合法复验 |
| [共用规则卡](P3-kernel-consumers.md)、[规格标准卡](P6-spec-writing.md)、[阶段标准卡](P7-phase-writing.md)、[兼容卡](P8-reader-compatibility.md) | 未来当前方法、实源导航与已验作者/reader供件；首改前实读交回 |
| [普通正文](../../../workflows/make-decision/flows/normal/SKILL.md)、[步骤表](../../../workflows/make-decision/flows/normal/steps.json) | 第四／五步caller、澄清四段与原确认顺序 |
| [规格写法](../../../skills/spec-specify/SKILL.md)、[阶段写法](../../../skills/spec-plan/SKILL.md)、[索引模板](../../../skills/spec-plan/templates/index-template.md) | 只消费唯一标准，不复制判据 |
| [bundle闭包](../../../runtime/distribution/skill-bundle-release.mjs)、[清单投影](../../../tools/cli/build-skill-manifests.mjs) | resolvePortableStageFiles、collectDeclaredClosure、addSkillClosure、projectRepoSkills真实消费者 |
| [材料保存](../../../tools/cli/stage-runtime.mjs)、[材料集合](../../../runtime/task/material-workspace.mjs)、[原材料合同](../../../runtime/stage/stage-content-contracts.mjs) | 当前先index约束、公开草稿顺序与后续原reader拒绝；后二者只读 |
| [能力指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md)、[异源限制](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/closeout-guide/2026-11-30-003-unit-review-route-budget.md) | 真实runner、独立完整消费、未派外部限制 |

原始事件在本任务quality/evidence/build-plan/source-recovery的001至005原件。
必读004事件592、1808；001事件2397/2404；002事件2633/2640；005事件2303。
另读003事件2787、2810、3895/3927及decision-log-refs的batch2/3/4、output-standard、d01-restored。
恢复件是原话恢复，不是当时新的执行证据；题面中的声称不当真实修改已发生。
精确原句见[需求翻译件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md)。
原话恢复及后答的完整物理路径见[正式背景的实读入口](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-029-p10-background-build-plan-inputs.md)。

### 实物供件怎样交，缺了谁补？

上游在本阶段首次修改前交回当时完整方法和独立验收原件，接收者读同一对象。
共用规则提供者是阶段三执行父代理：同版内核、实源索引及四现consumer最小消费。
本卡创建第五角色，接同一口径，不能把不存在的新角色反交前序首判。
规格提供者是阶段六执行父代理：唯一标准全文、稳定alias及真实作者作品/限制。
阶段提供者是阶段七执行父代理：完整Phase写法、增量index方法与真实首判原件。
兼容提供者是阶段八执行父代理：现reader对新旧实质的已验结果与当前字节。
共享前写提供者为P9/T002执行父代理，P9/T002最后增量交回后本卡T001才接手；
既有Task依赖增加P9/T002，Phase依赖增加P9，不能只靠临时排队代替实际派发边。

普通真实输入的唯一采集owner是未来lead，时点是完整业务作者或双版本比较作者实际消费前。
具体候选读[归档测试数据原需](../../archive/execution-quality-build-code-hardening-20261119/decision-log.md#48-测试数据)：
523行原问题是“测试默认用真实产品库；没有数据规划，磁盘/备份压力大”；
537行已答边界为选C、数据内容归测试标准owner、build-plan只写四件事、跨项目迁移记缺口。
535行两审计明确未取得，不能声称已读或当已存在输入；旧完整方案/完成稿/点评不作作者答案。
lead只将上述原问题、已答边界及缺源声明与本次真实答复供给作者，不把整份旧完成方案交作提示。
P6/P7已验作品只作标准能力供件，不能当本卡待创作答案。

未来lead在现真实、认证且可review的新Task入口就绪后，沿原入口取得
本次真人normal选择、当前范围与原答ref；取实际入口事实与来源，不能用普通type标签替四档选择。
归档原本complex，只供问题/边界来源；旧complex选择、旧许可或旧确认均不盖本次新对象。
新选择非normal、原答/范围/材料缺失或候选不适用，只停该普通完整业务/比较消费，
回同一lead补真实来源，不模拟人答，不以controlled身份或e2e夹具代真人。
这是原产品入口的真实选择，不另建Stage、计划Task、问卷、权限字段或当前预签。
当前尚未取得上述未来新Task原答，不把未来采集协议说成已取得。

首生产hunk前必须保全的另是前写者完整before方法组及相配依赖：
正文、规则、模板、脚本和实际逻辑路径成组保存并实际读回，缺组先回原writer恢复再改。
真实输入可在这些before原件保全后、完整业务/比较消费前取得，不能拿后来的新source冒before。
因此不把真人样本等待扩成登记、技术hunk或合法受控保存的开工门；这些仍守各自真实前置。

T001同一真实producer交同次spec全文、全部索引内Phase全文、index、真实选择/范围/原答，
并交完整before/after方法组、相配环境/依赖、输入manifest实际refs及独立首判/接手原件。
独立首判交回后，P13/P18/P19各在消费前复用这一已验来源，不各造另一个normal样本。
原路线两处真确认仍各在其真实展示后取得，after最终稿展示后的确认不提前签或套旧答。
缺件只停对应消费回同一provider，安全工作继续；不改原验收或用受控结果冒真实业务。

已有包行、写入集和当时规范方法由唯一材料持笔者在下一包前交回，原实例续做。
跨包共享定义由其原作者在依赖包开工前交全文，不用一行声明代替实质。
期限取对应下一消费时点，不设虚构时长；缺件保原错误和首个受损调用。
提供者补同一对象后由原接收者复读，不重做已验前置，也不新建恢复许可。

### 共享前写怎样进入现有依赖图？

真实执行顺序为P9→P10→P11；Task为P9/T001→P9/T002→T001，再沿P11现有P10前置续写。
P9/T002已承接P9/T001，不新增Task或反向依赖，不造互斥批次、锁、审批或第二进度对象。
只读研究、输入整理与独立测试准备可并行，T001实际共享写入受该结构性前置约束。

P9/T002原唯一写主在最后增量后交七共享文件的完整当前字节、实际增量、
原保护语义及该版本已测/未测原件：docs/architecture/move-map.json、repo-skills.manifest.json、
skills/catalog.yaml、skills/reuse-registry.md、tests/e2e/stage-runtime-five-stage-e2e.test.mjs、
tools/cli/stage-runtime.mjs、workflows/make-decision/skill-deps.yaml。
P10/T001唯一写主在首hunk前实际打开这七物及原件，以此取得完整before，
只加本卡普通增量并保P9/T002规划写入、登记、原测试和目标外字节；交回后P9不再并发回写这些对象。
缺物或版本不相配，只停该依赖调用回P9原提供者恢复，不冻结其它安全工作。

P9还把workflows/make-decision/SKILL.md当前根方法直接交P11原写主，
P10不新增该根写集；P11沿已有P10前置继承P9先写关系，再交P12后写同合同。
原十九路径全保，Root为077[30]明确授权追加唯一现私有writer路径，现完整写集二十；
新摘要与索引由唯一作者正式同步。新增路径不属P9共享七物，不造反向依赖；
T001目标/唯一oracle/AC/Source与冻结评分源保护保持。

### 开工就绪表

机器行只核同一真实对象的可读非空stdout与纯退出码，不执行语义判定。
普通字符串交原readinessProbeArgv解析，不写JSON数组、脚本包装或空输出探针。
完整方法版本、登记、真实三物、实际caller、真实答复和轻档同输入效果留人判及capture；
本次探针输出只留原始捕获，不生成runtime就绪PASS，未来人判仍unverified。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| git rev-parse HEAD | 0 | planned: quality/tests/p10-readiness-head.output；输出当前HEAD，认证分支/归属另由独立者读回 | 机器 | 未指派；lead在build-code派发前指定唯一开发者 |
| shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs | 0 | planned: quality/tests/p10-readiness-runner.output；输出同一本地runner字节摘要，版本/可执行行为另读原输出 | 机器 | 本地测试环境owner |
| shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json | 0 | planned: quality/tests/p10-small-bytes.output；只捕获原目录两件当前摘要，不据此判未变或同输入行为保持 | 机器 | 唯一开发者；独立测试者复读 |
| 前序标准、索引和reader交回全文与独立原件；本次before/after完整方法版本、登记与三物映射 | 未核实 | planned: quality/evidence/build-code/P10/input-manifest.json；逐物映射实源和appendref，原命令/读回保capture，摘要不代全文 | 人 | 阶段三／六／七／八提供，本开发者接收，独立测试者核 |
| 当前普通样本原话、范围、真实选择与原包输入；完整三物与接手原答 | 未核实 | planned: quality/evidence/build-code/P10/ordinary-input.md；历史复杂选择不能代此原答 | 人 | lead提供，独立测试者核；作者启动前 |
| 轻档保护原git diff与逐件完整字节对照，并核同输入内部结果 | 未核实 | planned: quality/tests/p10-small-bytes.output及quality/evidence/build-code/P10/method-comparison.md；保存实际diff/读回capture与独立原答，机器摘要/exit0不许可语义 | 人 | 唯一开发者供原件，独立测试者判 |
| 首卡公开读取及真实caller核对：node tools/cli/check-stage-steps.mjs --stage=make-decision --step=4 --card --task-path=<真实样本任务根> --material-root=<真实样本材料根> --commit=<首行探针实取HEAD> | 未核实 | planned: quality/tests/p10-normal-first-entry.output；normal由真实日志解析，commit取第一行实际HEAD；不传level参数、不以投影代作者 | 人 | 独立读者；先核真实CLI参数 |

本次设计方法实际回执为quality/tests/2026-11-30-256-p10-step6-method-read.json。
它只证明当次读取声明方法，不证明未来普通业务和质量通过。
本轮077外审输入未附完整权威P10索引行、冻结测试原文及549执行原文，相关覆盖不伪回填。
后续本周期定向peer须实际读[index本行](index.md#execution-index)、上文009所保556完整rawdiff
及549原回执/输出，核20路径/51c3和目标RED；不得以指针/hash当已投递，
不得重发正常全组或把rawdiff运行成mjs，原模型覆盖数组仍保历史。

## 每个文件由谁改，先做什么？

未来唯一开发者由lead在build-code派发前指定，测试与审查只读产品文件。
完整有效路径集合只在索引本行，本节逐文件解释动作和实际消费者。

| 文件 | 本卡增量和consumer | 先后写主 |
| --- | --- | --- |
| NEW `skills/spec-maker/SKILL.md` | 普通第四／五步实际使用的单元编排，七个动作段如下；同实例交三件 | 本开发者建，阶段十一随后只加文件审段 |
| NEW `skills/spec-maker/skill-bundle.json` | schema_version=1，skill=spec-maker，files只列SKILL.md；resolver实际读 | 与正文同一开发者；退役时同批退登记 |
| `skills/catalog.yaml`、`skills/reuse-registry.md` | native角色、make-decision consumer、依赖闭包和复用入口；不能只填元数据 | 共用作者先交P9；P9/T002交当前七物后，本T001依结构边后增本角色 |
| `workflows/make-decision/skill-deps.yaml` | 第四／五步触发spec-maker；显式spec-specify/spec-plan所需方法依赖；不让闭包漏载 | 前序与规划同一共享writer串行，本卡保其它依赖 |
| `docs/architecture/move-map.json` | 新正文、bundle、测试职责；原私有writer登记补normal4阶段consumer、stage-runtime实际module_consumer及flow步骤读源，owner/删除条件保 | 同一登记writer先交，再接caller |
| `repo-skills.manifest.json` | 只由原build-skill-manifests从catalog/reuse重投影，不手写 | 每次登记窗口收束后生成，保他人登记 |
| `workflows/make-decision/flows/normal/SKILL.md`、`steps.json` | 第四步派新作者，第五步同实例写三处；保澄清四段和原确认 | 阶段一／二先交，本卡后改第四／五步，阶段十一后接第五／六步 |
| `tools/cli/stage-runtime.mjs` | 原artifact分支普通Phase先存；现verify委托真实调用私有owner预检再native捕获原writer，不加public字段 | 阶段八先交P9/T002；P9/T002最后增量交回后，T001依真实边后写并重读保规划分支 |
| `runtime/interface/record-step-evidence.mjs` | 复用唯一私有writer；normal4真实level/source解析、同parser绑定预检私有export、直接执行guard；root/CAS/错误语义保 | 本卡同一开发写手；stage-runtime真实内部consumer，不赋SM直接store能力 |
| NEW `tests/contract/normal-spec-maker-consumption.test.mjs` | 登记真实装载、caller移除负例、三物/旧路径保全的目标断言；不自动裁定自然语言 | 独立测试owner先写冻结，开发修实现；独立审查核范围 |
| `tests/contract/p4-unit-roles.test.mjs` | B5中normal这一项改期望spec-maker；small、复杂和当前planning语义按前写者交回保 | 独立合同owner核旧断言、批准窄变更；不改其它身份断言求绿 |
| `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` | 在同文件显式新增或承接前写者已验认证装配，加普通Phase先存后索引与私有owner调用链/错误绑定/receipt负控及原保护正反 | P9/T002最后交回当前文件与原验证，T001依前置后读，仅加本卡具名case |
| `runtime/review/stage-materials.json`、`runtime/review/schemas/stage-materials.schema.json` | 现身份已由上游登记；只核当前完整三物合同与兼容边界，旧新增unit/card设计撤回；具体接线待原owner/P11 | 本卡原登记writer；不新增provider策略或面 |
| `skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/contracts/unit-card.md`、`skills/wh-review/SKILL.md` | 只按当前真实身份引用共用合同，保原卡面边界；不得把spec-maker整包降为聊天卡；未对齐消费关系不报已接线 | 阶段三先交协议，后段按当前字节核；具体整包与阶段消费由原owner/P11对齐，不另造冲突合同 |
| `tests/contract/review-materials-contract.test.mjs` | 原buildReviewMaterials按现身份/材料合同保回归；旧聊天卡正例与整spec拒例不适用于spec-maker；不放宽其它身份 | 独立测试owner增目标case，保原合同 |

登记项local_version按原生首次发布0.1.0，used_by_stages为make-decision。
依赖闭包实际包含unit-kernel、spec-specify、spec-plan、spec-clarify和wh-review。
复用登记给读取正文真实链接，move-map写normal第四／五步与独立文件消费者。
删除条件是普通caller迁到经独立验证的等价承接、所有现读者已迁后，原owner同批退正文/bundle/登记。
这里的发布指本仓技能投影和便携装载；远端发布和宿主启用未被本卡证明。

新角色单元义务读取前序内核统一合同及现已登记的真实spec-maker接口。
本卡不新建surface、provider路由、schema形状或host配置；现完整三物单元审与阶段消费的具体接线仍待原owner/P11对齐。

### 单元身份怎样被真正的原消费者识别？

现计划阶段的单元身份登记已改为spec-maker：materials.unit=spec-maker，
实际surface=unit/spec-maker，真实发生地仍为make-decision/detail；
合同引用现[wh-review身份与完整对象映射](../../../skills/wh-review/SKILL.md#unit-artifact-routing)
及[完整计划合同](../../../skills/wh-review/contracts/build-plan.md)。
unit_material承载完整{spec, phase_authorities, phase_index}，含当前spec全文、
当前index所列全部Phase全文map及index；不能降成聊天卡、摘要或裸指针。
单group不套阶段pair、不产生阶段行，也不能为normal4记证补造既有stage行。
身份已登记不证明NEW spec-maker正文、真实业务或下游消费已实现。

旧“units缺spec-maker→复制unit/card及unit-card合同→拒整spec/Phase”的方案撤回，
其旧聊天卡正例、整包全文反例及要求重复登记的句子不再是实施指令。
原unit/card仅对其真实卡作者适用，不能伪装phase-maker绕过整包合同。
20路径完整集合与51c3摘要不变；允许写集不是每条都必须制造hunk，
不能因已有上游登记就自行删路径、改原评分或放宽unknown/非法材料边界。

以上仅订正当前接口事实和禁止覆写的限制，不提供新的caller、请求配方或私producer。
整体单元审、normal4独立读回及P11阶段消费者之间的具体接口由原owner与P11对齐，
尚未交回就点名该消费面未完成，不把候选001/002/003当已采纳接线或质量通过。
不得为保旧槽另开聊天卡正常审、把保存后整体审倒塞成保存前已完成条件，
或用unit原件冒整个stage已审。此限制不代P11业务验收，也不增加normal6 producer。

### 新作者怎样从接包走到当包可用？

新方法按下列动作写完成形态和失败去向，不复制规格或阶段写法。
前序内核v1.4.0及R1—R12以实际供件为准：上下文在步骤1，调研／设计／Talk在步骤2，
产出在步骤4—6，冷读／对抗／异源与收敛在步骤7；步骤3只处理真实新歧义，不重开已定讨论。
角色段明确主会话只派spec-maker，spec-maker同上下文持笔并自派独立审查与测试，
findings直接回它，不由主会话代派或转述；审者不等作者，包卡审者不冒业务文件审者。
子代理不直接找用户，真歧义交原主会话Talk并等真实答复回同一作者。

步骤1接输入：普通第四步由主会话启动spec-maker，供当前路线原答、该包原需/意图、
已答与未答、已登记调研、现接口、允许写目标、当前规格和既有索引。
不是先派decision-maker产十一格卡或十项；新角色不产也不要求这两件作前提。
第一包没有规格和索引时，由两家标准初始化实际骨架，空索引不作有效业务交付。
每包按第四步收敛→同实例第五步产物→必要审查/消费再续下一依赖包；不是先收敛全部包再集中补文件。
第四步整步状态在所有请求包真正收敛前仍可incomplete，第五步保存本包草稿不以该聚合completed作许可；
未答仍立即返回，局部三物在场不代表整步完成。中间包只记实际已完成包与剩余，再沿下述CAS更新。
normal正文第四步已有“小改动按小改路线/路线：小改”支路保原条件、执行者、一次冷读与输出/错误，
不迁移或删除；新SM普通分支仅真实declared normal适用。实现后须以同一小改输入核这条嵌入支路
及独立flows/small行为未变，不能仅凭小改文件没改就宣称保护成立。

步骤2按内核当前决策流水线调研、发散、收敛、就地讨论、定验收。
已核事实直接引用，仅核真未知或已知被当前字节推翻处，不重比已定方向。
用原Talk处理真未定轴，答复回同一实例；技术事实自行核实，不让用户补环境事实。
本角色去掉的重复阅读是第五步另派规格作者从头重读第四步整包调研/讨论并重做已定判断；
同实例续写只取已核结论的原ref和真实变更处，仍读当次适用的规格/Phase实质标准。
设计只写相对已确认方案的新增/变化及双端影响，不以差异写法删必要来源、判据或失败恢复。
三件保持串行：真问题→真答复→依范围改稿；共享spec/index由同writer串写；
产物就绪→独立审查实际回件/有效发现处置→依赖者接手。审查角色彼此按现共用规则并行。
共用规则从阶段三实源索引读，写法从“规格写法”“阶段卡写法”读实质标准。
唯一标准仍直读前序实质正文，不借空索引标题造新标准。

### 公开步骤怎样读到同一位真实新作者？

normal第四／五步都写skill对象：file为skills/spec-maker/SKILL.md，
anchor为ordinary-package-work；NEW正文在实质“普通包怎样收敛并当次交三物？”前
放HTML锚ordinary-package-work，正文包含本卡动作、状态与失败，不能只空标题。
保两原step_slug及method_anchor原步骤语义，observable_result与判定消费同步指
skills/spec-maker/SKILL.md#ordinary-package-work，第四启动、第五续同实例。
原checker的skillFileFor/declaredSkillRef优先该字段，不靠根DESIGNATED_STEP_SKILLS
给flow补绑；不修改检查器。独立测试实际观察两步card中的skill.file/anchor，
再在同真实普通任务根、材料根、当次HEAD读取同一file#anchor整文并保capture。
未来命令为node tools/cli/check-stage-steps.mjs
--read-step-skill=skills/spec-maker/SKILL.md#ordinary-package-work --stage=make-decision
--step=<4或5> --task-path=<真根> --material-root=<真材料根> --commit=<实际HEAD>。
当前未执行；移掉skill使读取回到flow正文，目标断言必须拒认，不能只测observable词面。

### 第四步原证据口怎样接收真实收敛？

只对normal4，把旧固定convergence-checklist.md物理槽换成已有kind=task_original_ref、
uri_or_path=module-convergence逻辑槽，并保原facts项；不是新证据schema或进度对象。
normal5原spec.md、phases/index.md、facts.jsonl三项不变，不塞未来Phase静态名。
新槽复用checker.originalsFor的source+step_slug实ref能力，不强SM为旧固定名产
十一格卡、日志十项、旧DM五物或卡版本指纹。

仅在原owner/P11已交回合法独立读回的实际供件/时序后，由实际独立读者按现human读回形状；
未交回保持该消费面incomplete，不要求另开聊天卡正常审。获得实际原件后再
用openTask.appendRecord保存JSON，含task_id、source、step_slug、reader、inputs、
observation、criteria_ref、conclusion、limits和实际commit，不发明字段。
source逐字为workflows/make-decision/flows/normal/steps.json，step_slug为module-convergence，
criteria_ref为上述SM实质file#anchor；inputs列原需/已答/本包聊天卡/真实展示及真实独立读回原ref。
旧卡审原ref不得被理解为另派聊天卡正常周期的前置许可；独立读回与现完整三物单元审的
具体供件/时序仍由原owner与P11对齐。未交回保持该面incomplete，不预造审查或把后审当前审。
observation写实际收敛和缺面，未收敛记incomplete/unavailable，不由作者自签completed。
已有独立读回不代P11阶段判断，SM只交上述真实独立原件ref，
不直接import task-store、手写facts或自填receiptKind/degraded来宣称完成。
普通阶段执行器按真实派发/署名/来源核原件与独立性，消费现task-store owner私有能力。
当前旧CLI只读root，下面是本Task未来必须实现的窄桥，不冒现在已支持。

#### 哪条真实调用链接这份原件？

实际调用者是make-decision阶段执行器，不是SM业务作者。它沿现公开
stageRuntimeCliMain→runtime facade→verify/capture-tests委托，
由同Runner唯一record-step-evidence私有writer负责原件验证和原store写槽。

在stage-runtime现capture-tests参数校验后、capture前，仅对canonical argv形态
且指向同Runner现私有writer的调用，真实调用其私有validateBoundStepEvidenceInvocation预检。
该私有export未来在现writer内创建，复用同parser/来源校验；
task-path/material-root须对应已认证task/workspace，内外stage一致为make-decision，
只选本卡normal4既有声明，node/模块为同Runner真实路径；错task/stage/step/源报原错误。
预检只读；原captureCommand仍实际spawn此CLI，不用一条伪capture替代记证实现。
主机一般命令捕获保持原样；shell/别名不当这条受支持绑定协议或完成证据。

writer的CLI main加直接执行guard，使stage-runtime静态import预检时不跑main/污染stdout。
原CLI实际执行继续同parser与验证，再调用原appendStepEvidence，不另造writer。
该真实静态依赖也让现runner-release的entrypoint/import闭包带入此文件，
不改发布器或新建发布机制；未来必须查实际release内容并从发布根跑受控正例。
两次调用共用同parser却核不同边界：外层绑定认证task/workspace/stage，内层真执行唯一writer；
只留子进程自验看不到外层上下文，直接函数/store写又绕过本卡约定的真实CLI捕获，不采这两种替代。

#### 私有writer怎样只解析普通第四步？

现definition/main在读实际task与materialRoot后，复用runFinalChainCheck的level，
workflowRoot取同Runner；仅post、declared=true且value=normal、step4且现声明为
module-convergence/上述SM实质方法时，取flows/normal/steps.json该步。
不以任务类型/目录/自报mode授权，不要求wholechain完成才可登记实际human读回。
原root/其它stage/复杂读取保；不新增planning或其它normal步producer。
normal原件配缺选择/fallback/complex/planning、错step/source/criteria_ref必须拒。
修改符号还包括同一已声明文件内checkStep：把definition所得source传入，
以source+stage+step_slug精确匹配report.workflow_steps，不再仅stage+slug取同名root行；
--check仍只读，不充完成判据。原--check缺material-root的拒绝保持。
原非--check root/其它stage合法调用省略material-root时仍走旧root解析/原错误，不能据缺参数猜normal。
明确指向normal flow原件的调用则必须有认证material-root并真实核level；缺失或不可核要拒该flow，
不能fallback成root来满足normal。旧root原件即使可保存，也不能匹配normal source的完成记录。

claim安全单链接/字段/commit对应及criteria_ref沿原验证。新增normal读回声明一致性核：
--reader-owner须与实际原件reader相配，reader-action写实际读回动作；
伪criteria owner或错reader声明拒。字段相等不能认证隐藏身份，
SM自签/冒独立由合法阶段执行器按已知派发/发送者/原件人工拒认，不新身份令牌。
独立来源缺失或不可核，不作独立通过，不能用reader字符串相等补证。
已有make-decision stage行是前提，由真实既有stage/review owner发布；
缺stage保原错误回原owner恢复，不能为记证补虚构成功行。
同source/slug仅现CAS更新，重复幂等、冲突/错CAS/双槽报原错误，旧原件全保。
首次绑定沿下方argv不带replace；相同ref/字节重放保幂等。后包/修订换成新真实原件时，
阶段执行器先读现槽的真实旧sha256，再在同argv追加--replace和--expect-sha256=<实际旧槽摘要>，
其余source/slug不变；旧摘要不是HEAD或新原件hash。保存后读回新ref/slot/hash，旧原件仍保留，
过期摘要必须报原CAS冲突，不自动吞错或覆盖并发写者。

#### 阶段执行器用哪个现有命令？

未来由阶段执行器以当前实际project/task/taskPath调用，非本设计任务现在执行：

`node tools/cli/stage-runtime.mjs verify --action=execute --stage=make-decision --project=<实际project> --task=<实际普通task> --task-path=<认证taskPath> --input=<本task不可变owner调用原件>`

input只用现argv和slug；actualReader/action来自实际独立读回原件，不从SM自报拼值：

```js
{
 argv: [actualNode, actualRunnerRoot + '/runtime/interface/record-step-evidence.mjs',
  '--task-path=' + taskPath, '--stage=make-decision', '--step=4',
  '--ref=' + actualIndependentReaderRef, '--commit=' + actualHead,
  '--material-root=' + materialRoot, '--command=' + actualReadbackAction,
  '--exit-code=0', '--failure-signature=none', '--no-receipt',
  '--reader-action=' + actualReadbackAction, '--reader-owner=' + actualReader, '--json'],
 slug: 'normal4-owner-readback'
}
```

--no-receipt只指真实human读回；原writer内部组装readback/degraded，
SM不接触store形状。outer verify捕获只证明记证命令真执行，
不能将outer receipt冒inner业务program；没有真实dispatch/命令/时间/输出/gate者不满足program。
原program receipt与build-code合同不放宽，取消/超时/截断/历史/错任务/命令/出口码均保原拒。
登记输出仅action/ref/slot/hash，不给quality许可证；新原件实写已完成包与剩余，
未全完成不预填整步completed，writer/--check不代完整业务或P11首判。
接收读口是checker.originalsFor/readDeclaredEvidence和原final-chain human原件读取。
坏例删ref、错flow source/slug、缺真实展示/独立读回原件、用facts代原件均不得完成；不借此新增聊天卡正常审。
独立读者按card4与原producer所取实际ref核，补同源后窄核，不代第五步三物或P11签通过。


步骤3第五步在同一实例继续，不另派一个写规格的人重做已定判断。
先实际读spec-clarify，保“读取→分类→十维核对→分支与续步”的原顺序和失败语义。
已答决定、上游未决、新歧义分别处理；无实质歧义留trigger=false及具名原因。
发出真问题就归还控制；未获真实答复不改规格、不启动审查、不推断答案。
真实回复后只续已具前提轴，已答不复问；聊天卡免单元确认不取消最终一次方案确认。

步骤4同一writer调用spec-specify写该包的目标/需求/状态和唯一Appendix A增量。
只从真实源产生功能需求与验收，既有包内容保持；不机械新增重复FR/AC。
随后调用spec-plan，按唯一规格标准在同一spec补代码锚、接口失败、依赖与全局追踪。
原需→FR→唯一AC→当包Phase/Task→oracle在本次增量内真实对应，不能留假Task号。
规格主体不抄阶段执行细节；新Task号按已存在索引/卡的最后定义连续续排。

步骤5仍由同一writer消费阶段唯一标准，写出实际具名Phase、完整Task和开工五列表。
Phase命名用P1形式，按真实落盘顺序连续，不把包号或模板示例当真实阶段数。
单包默认一个独立交付，确有独立结果再按现标准拆；保原1–2表述为作者提示，非runtime数量门。
先完成Phase正文，再经原公开草稿入口保存；缺源、未知AC或空任务不能冒可接手。

步骤6由spec-plan初始化index一次，此后每包仅追加/回填当前真实行与导航字段。
先读已有全行和写入集列；保已有权威路径、有效路径集合及对应摘要，不从局部Task反推整集。
本包新行取实际Phase头、依赖、consumer与完整路径集，卡头仅指index与该集摘要。
再读三物，核本包FR/AC承接、全文、连续编号、依赖无环、缺文件和路径集未丢。
不得等所有包完成重渲染旧行；index不放命令、证据、正文或执行状态。

步骤7三物保存且原reader可消费后才交独立文件审，原作者处理有效发现并保原件。
统一三件为实际聊天方案卡、真实审查原件、当包三处业务物。
同源冷读／对抗同一回传；派审只引用现wh-review共用派发和真实配置全源，
同族只补充、不可达保真实失败，不取首源、不伪家族或换host；具体整包接线仍遵前述待对齐限制。
聊天方案真的贴出即交付，不等该卡确认；文件审未收敛不交下一依赖包，无关安全工作继续。
末次只核全套与交审，不重写当包三物，也不跳去build-plan或写build-code阶段行。
每包完成按现stage-reflection的“一个包”单元收尾，五问／原证读回沿唯一方法，
不增第四类反思单元；本Phase设计不另发设计侧反思记录。

### 公开保存怎样保住先后顺序？

现artifact分支先读index，再经materialFilesForCohort允许已索引Phase。
新包Phase尚未入index会被先拒，不能为了保存预造有效索引空行。
本卡只在原artifact分支、读取index之前识别post make-decision的当前真实普通路线。
使用现runFinalChainCheck返回的level，只有declared=true且value=normal才增量放行；
该值在final-chain-runner:1058沿现levelInput安全读取原ref、入口七事实与最新选择，
再经final-chain.resolveLevel核真实用户选择及冲突，不取任务类型“普通任务”代级别normal，
不另写正文含normal的分类器，也不信调用者自报mode；其余未齐环仅为覆盖限制不充授权。
只对isPhaseMaterialFile认可的根内具名Phase准许草稿写入；其余入口沿原允许判断。
runFinalChainCheck已是真实导出，新增调用只消费level，不把全链未完成当保存拒绝。
复用原phaseTaskProseGaps、ArtifactDir.path/writeAtomic和工作区身份保护。
small/非普通新增未索引Phase、缺选择、pre/history、绝对路径、越界、别名和symlink不得获新增放行。
其它路线原已索引合法Phase的保存行为照旧，不把small原合法行为改成拒绝。
不扩CURRENT_MATERIAL_FILES，不改material-workspace或ArtifactDir实现。
同一保存成功只证字节已写；原reader仍报告未索引、缺Phase和未知FR/AC。
三物中途失败保已写draft和原失败，由同writer从缺的那一处继续，未齐不交审。

### 八类影响各是什么？

| 面 | 本卡实际影响与恢复 |
| --- | --- |
| 接口 | 原normal第四／五步和原run:draft窄分支；参数和七公共行为不新增 |
| 数据 | 业务三处共享材料增量；不增加task facts类型或第二进度 |
| 权限 | 普通真实选择作为原输入；聊天卡不推导实施或远端发布授权 |
| 测试 | 真实装载和保存断言、完整作者与独立读者；不把结构当语义 |
| 文档 | 新角色七段中文动作；规格/Phase标准仍只在前序唯一家 |
| 迁移 | 先可读正文与登记再改caller；保原澄清、最终确认、旧失败 |
| 退役 | 只收普通第四步旧角色及末次补文件说法，不删历史或延期旧模板 |
| 协作 | 共享登记按P9/T002→T001真实依赖接手；三物同实例串写，P11沿P10前置后接 |

## 这一 Phase 怎么验收？

独立测试者按规格验收十一首判本阶段实际业务，判定方式为“只能人读”。
以下两节只把原完整两面协议接到现六件读口，不新立判据、评分源或替换原gate。
单卡六件reader只核导航可读，不执行所指行为；0不许可产品语义。

### 验收：新角色完整普通业务与当包三物

- **怎么验**：沿本节原完整业务协议，由独立作者从真输入走实际caller到当包三物；用现`node tools/cli/run-checks.mjs --material-root <真实普通材料根>`核实际保存材料，执行原目标门禁和独立人读；反例删除本包Phase或撤真实caller必须点名失败。
- **测试数据从哪来**：lead按“实物供件”具体协议在完整业务作者消费前供归档523原问题/537已答边界及本次真实认证入口normal选择、范围/原答；前序标准/原writer供现完整spec/index/已存在Phase，分别记入planned: quality/evidence/build-code/P10/input-manifest.json；受控夹具不冒真答。
- **怎样算通过**：唯一验收仍见`specs/delivery-quality-routing-cost-20261130/spec.md`的AC-ROUTE-011及本节原协议；实际完整三物可开工、接手原答与坏例成立、后增量保前包路径，目录/退出码/字段齐备均不单独构成通过。
- **证据是哪一份**：未来实际appendrefs映射到planned: `quality/evidence/build-code/P10/ordinary-three-artifacts.md`、`quality/evidence/build-code/P10/reader-original.md`、`quality/evidence/build-code/P10/semantic-verdict.md`及本卡原保存/门禁capture；当前设计原件另见本卡证据导航，不冒产品已执行。
- **谁判**：未参与本卡写作和实现的独立测试者首判，并另派空继承业务作者/接手读者；lead在未来开工前具名，作者不能自签。
- **什么条件停手**：缺真实选择/标准只停依赖面回原提供者；三物半写回同SM补同对象，坏索引回原writer保旧集；setup/import或只有索引的结果不冒目标RED或三物通过。

下列原完整业务协议保留：
原N-001意图短句仍逐字保留，原成功列“make-decision结束后phase可直接交build-code”不误并成新翻译。
独立接手者按真实build-code开工身份，直接取三物定位并执行Phase首动作；不得再跑build-plan补设计。
若仍须build-plan补输入、接口或实施细节才能首改，即使三物在场也不能判原AC-ROUTE-011的可开工成立。
怎么验：取真实普通输入，从第四步新角色一直到本包三物，独立接手者据此定位并执行相关断言。
数据来自上文真实原需和当次普通选择；标准/reader是已验固定供件。
通过观察是接手者能指出首改、取到输入、执行验法并恢复，前包路径未被后包覆盖。
证据是完整三物、实际入口与保存capture、接手原答和具名坏例；各保唯一原件。
谁判：未指派，lead在build-code派发前指定独立测试者；它再派非作者的业务作者/读者。
时点为最后变更后、本阶段交回前；缺真实选择回lead，不以当前复杂任务冒普通。

正常样本先交一个真实包，随后用同一持笔者追加一个源支持的后续增量。
后续增量只为观察旧行/旧路径保全，不要求新增独立Phase配额。
必要的第二包必须来自真实输入的独立结果；源不支持时改用已有真实前包行作为保全对象。
独立读者读取最终同一spec、实际Phase和index，核前包路径仍能解析且正文未被末渲染冲掉。
坏例一撤掉实际spec-maker调用而留目录/登记，作者链无该次三物，必须判未做。
坏例二只给index、删掉本包Phase；原run-checks必须点名实际Phase缺失，不得吞为合法空集。
坏例三删本包AC承接或改错索引路径集，原reader及独立读者指出失去的判据和范围。
坏例四第二增量覆盖旧写入集列，读者对当次原件指出前包范围丢失。
坏例五未答歧义却写新spec或以卡贴出冒最终确认，必须被独立接手者判越过真实答复。
根本没做：没有当次完整三物和真实下游消费，只有目录、登记或模板，判未完成。

### 验收：normal完整方法前后双作者消费

- **怎么验**：按下列原完整双作者协议，两个空继承作者各取同一真输入和一版完整方法，实际交完整业务物；原方法入口实源为`workflows/make-decision/flows/normal/SKILL.md`及`workflows/make-decision/flows/normal/steps.json`，before须在前写者交回后、本阶段首改前取得。
- **测试数据从哪来**：同一真实原需/已答与未答范围和两版均支持的普通输入，实际全文/规则/模板/脚本/逻辑路径成组供件；不同合法输入复验沿本卡完整业务计划，不用未来新角色不存在制造旧版失败。
- **怎样算通过**：依`specs/delivery-quality-routing-cost-20261130/spec.md`的唯一验收，由独立判者读双方完整产物及原需/原capture，确认可消费、已答不复问、未答不越写、路径保全；反例只比较摘要/缺全文/作者偷见另一版时不得记效果通过，原本通过保持原通过。
- **证据是哪一份**：planned: `quality/evidence/build-code/P10/method-comparison.md`记录双方真实原件与逐面判定，`quality/evidence/build-code/P10/input-manifest.json`映射输入及完整版本，实际append/capture返回后填写；当前设计QA不兼作未来消费原件。
- **谁判**：未参与设计或实现的独立读者判双方完整作品，另由独立测试者保测试原件；两业务作者互不见另一版方法/答案，未来由lead具名。
- **什么条件停手**：缺一版完整方法/真输入只停该比较回原提供者，不降成字符串比较；不以差异或耗时迫停任务；新SM完整功能与共同normal比较分别留未执行项，原目标断言和评分源不变。

新spec-maker无old版本，不伪造旧技能，也不把目录缺失当旧作者目标RED。
相关normal入口完整方法的before取所有前写者交回后、本阶段首次修改前全文。
after取本阶段最后全文；对应的规则、模板、脚本和实际逻辑路径及依赖成组配对。
before先于首生产hunk保全，真实同输入可在完整比较作者消费前取得；
不得拿新source或不相配依赖回填before，缺组回原writer恢复，不倒推虚构旧版。
两个空继承作者各只得同一真实输入和一版完整方法，实际创作其支持范围的完整业务物。
旧方法本来通过就保原通过；两版共同支持的已答/未答、阶段正文、路径保全业务才比较。
新角色与逐包新分支单列完整功能首判，不把旧版无新分支算质量差。
独立判者再读原需、双方完整产物和真实命令，不给作者现成P10卡、设计答案或另一版方法。
同一method-comparison原件还记录两版实际活动/墙钟、用户/模型/环境纯等待、读取项及真正重复判断，
点名本角色省掉的上述整包重读，保审查并行发生的实际时间/来源与原判断项逐项保全情况。
N-013的本角色增量由原独立判者据这些真观察判断，不能拿下方成本估算或三物齐备冒已提速；
未有读数/判断项证据就保该面未证明，不加时间阈值、超时停止门、AC编号或第二评分。
N-014沿同一真实作品核聊天卡确已贴出且不等该卡确认、审查原件可读、无十一格/十项前置；
未答不写与原最终确认仍保，三类原件不以字段在场冒真实交付。

预估准备约十活动分钟、两个入口方法作者各二十分钟、新角色完整业务约二十五分钟、
独立判断二十五分钟、定向修复预留十五分钟，总活动约一百一十五分钟。
两作者可并行，墙钟估算约九十五分钟；这不是实测或硬停止期限。
phase_budget保上述活动合计和并行解释，acceptance_cost_total为二十五活动分钟。
外部审查、用户和环境纯等待分列；不因用时或失败次数迫停普通任务。

## 怎么验证？

混合写集新增真实保存行为与新角色，不能用纯文档G-2免除目标断言。

| 面 | 具名命令或动作 | 独立事实与上限 |
| --- | --- | --- |
| 新链目标 | `node --test tests/contract/normal-spec-maker-consumption.test.mjs` | 原完整门禁路径不变；已预写只覆盖合法normal首Phase保存接缝，现独立冻结源及549见下节；装载/真实调用/原ref/路径保全等其余目标仍按原计划补，不由该单node:test替代 |
| 公开保存 | `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/e2e/stage-runtime-five-stage-e2e.test.mjs -t ORACLE-ROUTE-011` | 新增/承接认证worktree装配和safe选择原件；normal先Phase后index，普通任务type但level缺/complex不增放行，small已索引保持；实际到artifact断言。**现基线该标签零命中：13 tests 全 skipped、exit 0，不代表通过**；标签写进真实 case 后才是门禁 |
| 澄清与原顺序 | `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: step5 consumes clarify'` | 保读取、分类、十维、分支与续步；P11后改detail断言归它，不在本卡放宽 |
| 单元正式入库 | 见下方独立代码块的同文件窄回归命令 | 真schema/matrix正反、新身份组包、旧四身份/lens/非法全文/缺源case实际收集；不证provider或P11文件审 |
| 角色窄合同 | `node --test --test-name-pattern='B5 根步骤表' tests/contract/p4-unit-roles.test.mjs` | 独立TCR仅normal期望新角色；保前写者与其它路线当前断言 |
| 真实材料 | `node tools/cli/run-checks.mjs --material-root <本次普通样本实际材料根>` | 正常完整三物可读，删Phase点名缺文件；机械事实不代业务判定 |
| 登记投影 | `node tools/cli/check-skill-consistency.mjs --root <执行时认证工作树>`；`node tools/cli/build-skill-manifests.mjs --check` | 读取reports和实际projection，不以exit0或孤儿目录作装载通过 |
| 业务及表达 | 本卡完整新角色消费、相配normal前后全文与独立接手原答 | 判断三物可开工、坏例被指出；未执行不填通过 |

单元正式入库的未来窄回归命令如下；正则管道放代码块，避免破坏导航表。

```bash
node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/review-materials-contract.test.mjs -t 'ORACLE-ROUTE-011|unit card and unit section material contracts|sends each unit identity|accepts the four unit identities'
```

这条命令里的 `ORACLE-ROUTE-011` 现基线零命中；实际收集到的是后面三段具名 describe（现基线 8 passed / 46 skipped）。
所以它证明的是那三组单元合同成立，**不证明 ORACLE-ROUTE-011 目标已跑**；不要把 8 passed 读成新目标通过。

### 已预写目标测试的真实供件与保护边界

本卡原T001/ORACLE-ROUTE-011与DO NOT TOUCH仍是唯一评分来源。
[原独立测试源现保管索引（009 source_items[0]）](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json#L8-L25)
由原提供者plan-test-preparation持有，供T001独立测试owner与实施父消费，实现者只读。
它是原计划逻辑路径tests/contract/normal-spec-maker-consumption.test.mjs的同源具象化，
不新立oracle，不把副worktree路径加写入集或index，也不在本轮合并认证工作树。
原源236行、13340字节，sha256=a28620cd591ee2ce99f9e0ad0cffc57f4508b191ce4b5de71963e860c7b9206b。
[556原差异](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-556-test-preparation-t011-revised-proposal-diff.output)
仍是该同一源的不可变传输件，009保管/重建定位不新增评分权威；rawdiff不是可执行mjs。
未来原提供者仅从该单newfile hunk内逐行剥一个前导+、保LF及末LF恢复UTF8 buffer，
先核009所列字节/sha，再用现createTrackedTempDir在W tests之外owner scratch内以
normal-spec-maker-consumption.test.mjs同basename临时物化，脚本文件自身以flag:'wx'/mode:0o600独占创建，不以trackedtemp marker属性代替；供原tester同生命周期实读/hash与合法消费，
终态后回收该scratch；物化副本只作原评分输入。本次不恢复、不执行或新建工作树。

采用[012规格原判](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-012-t011-independent-spec-review.md)、
[013规范原判](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-013-t011-independent-standards-review.md)
及[014六项交回](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-014-t011-reviewed-red-six-item-handoff.md)
的实际范围：合法post普通真实七事实与已注册Git worktree可到具名保存断言，
[549原回执](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-549-test-preparation-t011-revised-target-red.json)
及[原输出](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-549-test-preparation-t011-revised-target-red.output)
在test:214因生产先读尚未创建index、child exit1而具名RED；不是导入/setup失败。
旧534同body build-plan控制仅既有setup/正文合法事实，不冒新稿control重跑或严格单变量因果。

549观察时cwd为support/build-plan-test-prep-20261130副W，
WORKFLOWHUB_T011_SOURCE_ROOT为/Users/Hugh/Hugh/Project/workflowhub，
source_head为165b422b44063fbefac469425277c7648dc28498；这是设计RED观察身份，不能固化未来GREEN。
测试13—21按实际sourceRoot导入runtime/入口reader并执行该根CLI，175—179保source_root/head/runtime摘要。
未来独立提供者须在实施首hunk前供实际实施W的currentSourceRoot、完整依赖、当前代码读回证明，
让原逻辑测试路径可在实际执行位置物化并保原门禁。运行环境WORKFLOWHUB_T011_SOURCE_ROOT
必须指当次实施W的currentSourceRoot；不偷指旧main、旧base或未改副本，不隐式安装/链接依赖。
独立测试者保真实cwd/argv、解析后的source_root、HEAD及当前代码摘要，再用原目标命令与成功路径核改后字节。
原提供者已核的旧隔离参数保在549历史回执；未来运行cwd只取当次实施W。
materializedTestPath由原提供者按009/556恢复核字节后，交原tester为同basename的实际scratch绝对路径，
不是rawdiff路径。仍完整执行两个top-level，不加-t或name-pattern过滤；以下只未来参数形状，
currentSourceRoot由提供者在实际运行前核成当时实施W绝对路径，不是旧观察根：

```javascript
{
  cwd: currentSourceRoot,
  argv: ["/usr/bin/env", "WORKFLOWHUB_T011_SOURCE_ROOT=" + currentSourceRoot,
    "/usr/local/bin/node", "--test",
    materializedTestPath]
}
```

这是同源评分供件的执行参数，不替换原formal gate或本卡其它命令/业务面。
旧supportW依赖诊断不是当前供件或默认sourceRoot；不得省略参数偷用临时测试文件上两级。
fixture取sourceRoot HEAD并clone其main ref再建baseline worktree，提供者须核main ref存在、
HEAD对象共享可达；实际source分支可非main，不要求先merge或产品commit。
W未提交定义/数据不自动进入fixture；当前CLI字节加HEAD受控身份不等于完整方法组匹配。
原provider须核代码/CLI/定义/模板/数据/依赖成组；错配回原owner最窄setup或必要TCR，
不自动overlay，不要求commit/merge凑GREEN，也不向用户索取内部参数。

现测试成功后的216—226核公开artifact_ref所指Phase/index真body，后写index再public status。
status只返回材料在场，不返回body或业务质量；549停在214，以上成功路径尚未执行。
该namedRED仅首Phase/index前置一缝，不证明新SM实际调用、完整三物、真实两确认、dispatch、
负例保护、normal前后全文或真实接手；其余未写测试、原完整门禁与本卡两面业务协议全部保留。

原S源mode600仍由owner可写是旧观察；源字节取回不证明当前物防或正式采用已具备。
分副W或注释不是物理禁写，原独立提供者在实施首hunk前
负责正式纳入所需登记交接、测试物化、依赖供齐与实际禁写隔离，并交独立读回证据；
实现者不得写冻结源及其物化评分副本，测试路径在本卡写集是独立测试owner职责，不是实现者许可。
保护未建立就保该首hunk前置未完成回原提供者，其它安全工作继续；本卡不声称已部署物防。
实际安装或宿主强制若超原提供者scope，回Root合法实施组织者完成，提供者核实物与原证据；
职责句不扩权限。缺物/当前代码不适用回原oracle owner最窄合法装配或必要setup TCR，不改评分求绿。
需改断言/方向/评分仍回原TCR和独立owner，不据本次指针对齐扩授权或另建评分账本。

### 保存与入库测试夹具如何真正到达目标？

当前stage-runtime-five-stage-e2e全文125行没有认证可写入夹具；缺任务路由和
retired review:risk均在artifact前返回，不能冒本卡现成装配。未来先读前写者当前文件，
已有等价已验装配则复用；否则在同一声明e2e文件内按light-material-set.test.mjs:19—37
现方法新增私有局部fixture，不建新平台：真实Git baseline、task/workflowhub/<受控task-id>
分支及existing worktree，createTask绑定post/workspace_root/target_repo_root，
initializeTaskStore提供真实facts，材料根为worktree/specs/<同task-id>，cwd取认证worktree。
隔离本地env，受控choice原件明确controlled非真实用户授权，不写本任务真实事实。
Phase正文有真实八问Task，先核认证身份和解析成功，不能用前置setup错误冒目标RED。

选择输入沿final-chain-runner.test.mjs:114—121现choice方法：安全原ref、入口JSON
七flags与scope/change_kind/independent_units/risk/credentials/dependencies/acceptance
七事实源，须与同材料根最新选择对应。该例原fixture并非公开认证worktree，不能单独冒用。
正例真实reader认declared normal后public run:draft先存Phase、读实际字节、补真实index，
再送原reader核三物；受控保存不代真实业务作者试写。
区分坏例一：任务类型普通任务但level缺失；坏例二：同type但真实level=complex，
两者不得新增未索引Phase放行。另保small未索引拒、small原已索引同输入合法保存，
及pre/history/越界/别名/symlink原拒绝。目标失败须到artifact保存/读回断言，
身份、导入、setup或ENOENT另记；不提前建NEW文件造红。

runFinalChainCheck还读整链并执行本地Git查询，不是零成本纯分类器。
显式传当前认证taskPath/materialRoot及安装workflowRoot，只消费level结果，
不据其它环未完成拒draft；读取异常保原错误，不回退normal，开销执行时实记。

同review-materials-contract技术回归先读当前已交回的matrix/schema与独立测试owner原case，
只按现真实identity及各自材料边界核适用性，不把旧spec-maker unit/card正例或整包全文拒例执行为新合同。
未知identity/未知键、错stage及缺来源限制保原约束，卡/节面的非法全文拒绝不错误套到整体作者。
当前具体接线与case增量仍待原owner/P11对齐；不据本卡修改冻结a286或其它角色断言，
不因原登记已存在删20路径，不以过滤exit0冒未收集回归或缺来源通过。

#### 私有owner桥的针对性正反怎样验？

均未来执行，同原e2e文件认证post/Git/task装配，不改a286评分源或唯一gate。
受控human原件只证接口读写，不冒真实独立业务；真实身份与完整作品仍按原协议人判。

- 正例沿上方同public→私有链登记，核仅normal source#module-convergence一槽及幂等，
  ref/hash/reader事实对应，root及其它task字节不动，readback不冒capture/业务completed。
  同例连续交两个不同真实原件：首次绑定、同ref幂等、现旧hash替换成功、旧ref留存；
  再用过期旧hash须报原CAS冲突且槽字节不变。--check只认所选source，
  原root无material-root合法读口与normal缺根拒例分别核，不让同slug旧root行满足flow。
- 内外wrong-stage/另一task、step5/未声明步、root源冒flow、缺level/冲突/fallback、
  错criteria owner和与原件不匹配reader-owner均由机验拒。
- 人读坏例另判：SM自签/与真实派发发送者不相配/独立来源不可核，
  合法阶段执行器保实际来源判断原件，不作独立通过；这不是e2e已认证真人身份。
- 无真实dispatch/伪receipt、改argv/command/cwd/task/exit/时间/output、取消超时截断、
  历史receipt及outer记证receipt冒inner业务捕获均不得通过原program验证。
- 无stage、ref越界/别名/symlink/多link、变更无CAS/错CAS/双槽沿原错误，
  每次拒绝比较facts及原件完整前后字节；不从字符串承诺侦测未声明身份冲突。
- 现help/七public列表不受import执行副作用；原root/build-code私有CLI及small原回归保。
  用现buildRunnerRelease/validateRunnerRelease查真实闭包并从同发布根跑受控正例；
  不据源码import或本计划称已装载，不部署或启用宿主。

这些case随本卡已声明e2e命令选中并保实际收集/失败原件；原全目标/业务验法不被替代。

首次目标断言由独立测试owner在改产品前预写并冻结，执行到具体目标失败才记RED。
同命令改后GREEN，原已绿和旧红分别留；setup、导入、收集错误不冒目标RED。
本卡作者仍只设计；原独立提供者已在隔离W预写上述单缝测试并保有效RED，认证W未纳入；其它未来测试仍标NEW，不由本作者实施或补造红绿。

本次B5窄TCR须保旧断言与原失败，理由是原请求替换普通角色，
新断言仍要求真实执行者、技能、同实例续做与独立自派；不能只改成宽松任意名字。
Approval由未参与开发的合同owner给，记录reason、impact、旧新断言和原ref；缺批准不改冻结测试。
不使用npx下载，不做全量回归；无需账号、生产数据或浏览器。

本卡不新增无人逐步调用的自动触发，也不新增对外发送。
真实diff为本卡方法/登记/本地保存接缝及针对性测试，独立测试者按capture复核。
本地材料落盘有持久副作用：应分别证普通分诊、实际三物处理、公开写入和接收者读回。
发送侧capture不能兼作接手者原答；外部provider派发如实沿独立失败事实留缺口。

## 失败了怎么办？

失败只回受损原对象，不覆盖前包和前序作者字节。
假设开发者接caller后resolver仍漏新技能，首个普通作者会读不到正文；
停止该装载面，由同开发者补原登记闭包，接收者重读同一正文再续。
假设同writer在第二包后重写index，前包范围摘要不符；
停止该包交接，按已保存输入恢复前包行和路径列，只补当前行，同reader定向复验。
假设规格写完但Phase公开保存失败，保已写draft和真实错误；
同writer修原artifact窄分支或具体非法输入，再存Phase和行，三物齐前不送审。

回退触发为旧包路径丢失、轻档行为变化或合法普通保存被错误拒绝。
先撤本卡normal新增caller，再撤本卡保存hunk、新角色及仅本角色登记增量。
使用前写者交回的实际before逐hunk恢复；保规划分支、他人dirty字节与所有原失败。
不整份checkout共享文件，不删历史原件；恢复后复放原正常／坏例和相同轻档输入。
具名承接尚未指派，由lead在build-code派发前定唯一开发和独立测试者。
截止取本阶段交回前；原始输入缺失回其提供者，不设新超时或默认成功。

## 下一消费者拿什么继续？

普通文件审作者在本卡真实三物保存后取得实际文件和读取入口，不负责代产。
已与当前阶段十一作者直接对齐：同一作者身份、本包原需/意图/已答refs、
spec当包FR/唯一AC/追踪锚与全文、实际Phase路径和Task/首动作/验法/写集摘要、
index完整路径与本包行、已完成包接口和共享定义全文、本包全部写者、实际已有独立审查原ref
及真实覆盖限制；未有者按前述待对齐披露，不虚构包卡审查者或强配未发生原件。
这些写在现brief内容，不增加schema、进度字段或运行许可。

缺任一业务物回同一spec-maker补同一对象；本包文件审四面和全套五面由阶段十一实现。
如果本卡第二件审查已真实覆盖该三物四面且身份符合，可复用唯一原件，不重派。
全套审另取未写任一包、未审第一层的独立上下文；本卡不假报该审查已发生。
文件审未收敛只不交下一依赖包，无关安全工作继续。
最终阶段取本卡首判、装载限制和实际三物，不补本卡漏做的生产或首判。

## 每张任务卡怎么写？

### 任务 1：普通每包由同一新作者交出完整三物

为什么做：普通任务谈完仍缺可接手文件，只有新目录或最后补计划不能解决。
交付什么：真实普通新作者完成收敛、规格增量、可执行阶段与保旧路径的索引行。
不做什么：不代P11阶段判断、不覆写现spec-maker完整三物身份/合同，不新增审查面/路由、不改轻档、不启动延期模板删除。
前置：上游标准与reader、P9/T002最后共享增量，以及完整before方法组/相配依赖在首生产hunk前供齐保存；真实普通输入/原答由lead按本卡协议在完整业务或比较作者消费前取得，不作为一切技术hunk的真人材料门。
怎么做：先读normal第四／五步和原保存分支，先建正文登记，再接caller和Phase先存接缝。
怎么验收：同一目标命令红绿、公开保存正反、完整新角色消费和独立接手按验收十一首判。
证据：隔离549仅首Phase保存断言RED有效，GREEN及完整业务仍无；未来capture保原输出，完整作品与接手原答经append保存。
下游（含何时停）：三物齐后交独立文件审；缺件回同作者，保前包和无关安全工作。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P4、CARD-P10；N-001、N-013、N-014；原seq592要求普通改用新spec-maker逐包收敛设计并产phase/spec，seq2640采纳三件，seq2404采纳减少重复。FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-011；来源回当前decision-log工作包4与原恢复件，不伪造ADR。
- **输入**：P2/T001真实分型供件，P3/T001内核与四现consumer，P6/T001规格标准、P7/T001阶段标准、P8/T001 reader及P9/T002最后交回的七共享文件完整当前字节/保护/该版本验证；lead作为唯一采集owner按本卡具体协议在完整业务/比较作者消费前供真实新Task的normal选择/范围/原答及原需/已答边界，同一spec-maker是producer，独立接手者是consumer；原writer在下一包前供当前spec/index/路径集，跨包定义提供者交全文；原独立测试提供者首hunk前交当前实施W的currentSourceRoot、真实测试/依赖物化、当前代码读回与实际禁写隔离证据，实源/549/012/013见目标供件节；缺件只停首个依赖调用。
- **文件 / 符号**：NEW `skills/spec-maker/SKILL.md`、`skills/spec-maker/skill-bundle.json`、`tests/contract/normal-spec-maker-consumption.test.mjs`；实际修改`workflows/make-decision/flows/normal/SKILL.md`第四／五步、`workflows/make-decision/flows/normal/steps.json`声明；`tools/cli/stage-runtime.mjs`的`isDesignArtifact`/artifact及capture-tests私有预检承接；现`runtime/interface/record-step-evidence.mjs`的definition/main/parseArguments/checkStep与计划私有export validateBoundStepEvidenceInvocation、直接执行guard；本行index所列catalog/reuse/skill-deps/move-map/manifest、`tests/contract/p4-unit-roles.test.mjs`、`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`；现unit身份登记、原schema属性、review-protocol、unit-card、wh-review及review-materials-contract六文件按本卡逐文件表；方法/数据项N/A，新正文及上述私有export未来创建，不新增public行为；只读真实符号`resolvePortableStageFiles`、`projectRepoSkills`、`validatePostPhaseContract`、`isPhaseMaterialFile`。
- **动作**：保存前写者交回后本阶段首生产hunk前完整before方法组及相配依赖；独立预写具名目标断言；登记职责/consumer/删除条件→建七段正文/bundle→normal4/5显式同SM file/实质anchor、第四步原证据窄接既有logical实际ref与human读回，由合法阶段执行器经现verify真实委托唯一私有writer、normal4真level解析与同parser预检，不给SM直接store能力→normal4启动新作者、normal5同实例续写→规格FR/AC及全局设计追踪→独立Phase→保旧写集逐包补index→原reader及独立接手；原artifact仅为post真实普通合法Phase先存窄接；现unit身份只按前述已有完整三物接口限制核对，旧unit/card覆写方案撤回；具体接线待原owner/P11交回，不重复登记或另开聊天卡正常审；保澄清与最终确认，最后核完整方法消费和共享字节。
- **输出 / 失败**：当包真实三物、聊天卡和审查原件可读；缺caller、只index、缺Phase/AC、索引旧路径丢失、未答先写均具名失败；公开草稿先存不证明三物齐，半写保draft和原错误，同writer补缺处，不覆盖其它包。
- **边界 / 禁止改动**：`runtime/task/material-workspace.mjs`、`runtime/evidence/artifact-dir.mjs`、`runtime/task/task-store.mjs`、`runtime/task/task-handle.mjs`、`runtime/distribution/runner-release.mjs`、host/provider配置、历史原件、`workflows/make-decision/flows/small/`字节及同输入内部结果不改；`runtime/stage/stage-content-contracts.mjs`由P7改，本卡只消费其当前字节，不回改；不加公共行为、进度对象或G-2新豁免；不改他人问题陈述模板；实现者不得改原独立冻结评分源tests/contract/normal-spec-maker-consumption.test.mjs及同源物化副本，测试增量仅由原独立owner持笔并按原TCR，不把传输件当新authority。
- **依赖**：P2/T001、P3/T001、P6/T001、P7/T001、P8/T001、P9/T002
- **测试层级 / 技能**：主技能backend-testing；方法/登记合同面、公开CLI保存面、真实作者与独立读者语义面；每面具名命令见本卡验证表；无UI/browser/真实服务改动，故排除；混合JSON/YAML/代码写集，G-2不适用。独立owner先写目标测试冻结并审窄TCR，不由开发自批。
- **场景 / 夹具或服务**：真实普通包完整三物、已有真实前包行后追加的路径保全；同e2e显式认证git/worktree/post及safe choice/入口七事实夹具；任务type普通但level缺/complex不获新增放行；反例无caller、只索引、删除本Phase、漏AC、旧路径覆盖、未答先写；公开受控认证post普通Phase先写再补index，反例small/未选/pre/history/越界/别名/symlink；私有owner桥按本卡同e2e正反，错task/stage/step/判据owner/读者声明/receipt及CAS不写槽，真实隐藏身份不冒机验。新测试沿现fixture与createTrackedTempDir，同进程建用finally清自有scratch；原件与交付保留，SIGKILL残留仅原temp-dir按任务精确前缀回收，活PID/未知权限/换inode保留。
- **RED/GREEN 门禁命令**：node --test tests/contract/normal-spec-maker-consumption.test.mjs
- **预期退出码**：RED nonzero; GREEN 0；预写测试真实到达目标断言才算RED，setup/import/collection失败另记；现549已取得首Phase保存单缝namedRED，其余目标未取得，不拿缺文件命令失败冒RED。
- **RED 目标失败**：ORACLE-ROUTE-011；新目标断言从真实portable resolver及normal4/5声明观察spec-maker未装载/未被调用，或公开普通Phase先存被原index前置错误拒绝；目标业务尚未接通，必须在合法fixture和已收集case中击中对应断言，旧方法无该分支不作质量失败。
- **GREEN 判定器**：ORACLE-ROUTE-011；同目标命令恢复，公开先Phase后index真字节与拒绝负例有原件；独立接手者按规格验收十一实际取三物完成首改定位、相关验法和恢复，后增量保前包路径；新版角色完整功能与normal共同业务全文对照分别判，不以exit、目录或登记代效果。
- **证据**：当前真实单缝RED为quality/tests/2026-11-30-549-test-preparation-t011-revised-target-red.json及.output，独立012/013绑定a28620cd实源；其余目标/完整业务RED及GREEN未取得；planned: quality/tests/p10-t011-red.json、quality/tests/p10-t011-green.json、quality/tests/p10-public-save.output；planned: quality/evidence/build-code/P10/input-manifest.json、ordinary-three-artifacts.md、reader-original.md、method-comparison.md、semantic-verdict.md；实际append/capture执行时给真实日期编号映射；B5旧新断言与独立TCR批准原件保留；owner桥和负控保实际native capture原ref，outer记证与inner业务来源分清。
- **覆盖上限**：只首判普通生产链与对应登记/保存/方法消费；不证明专门逐包四面和全套五面文件审、真实外部provider、远端发布/宿主启用或全任务完成。未取得真实普通选择保该语义面未执行，不把受控夹具冒真实用户。
- **停止 / 恢复**：标准缺正文回P6/P7提供者；普通真实选择缺件回lead；三物半写回同一spec-maker补同对象；index坏行回原writer恢复已批准路径集，不取并集/扩整仓；合法保存被拒回本开发修原分支；冻结合同变更回独立owner；轻档变化先撤本卡hunk并同输入复验，保全部原失败与他人字节。
- **完成**：前置（不作完成条件）：方法声明、登记闭包、原reader和命令有真实原件；完成条件（只写效果）：AC-ROUTE-011本阶段独立首判，当次三物、接手实际消费、坏例与路径保全、完整新角色及相配normal全文消费有原件；第二件审查按真实来源披露，当前不预填通过，缺语义保incomplete与本卡规定恢复时点。

## 派发预算

本执行父代理在同一上下文读源、取舍、设计和落卡，自派独立质量。
同源一次首审同时冷读与对抗，同实例另件首卡回读；必要独立测试者核验验法。
异源按R1及实际能力，不重复070非法请求，不伪同家族或改host。
卡与索引可读后才派审，发现回本作者修，原实例只定向核相关面，不开新整轮。
独立读任务可与规划／文件审设计并行；实际共享写入沿P9/T002→T001及P9→P10→P11依赖串行，后写先读真实当前字节。
不以数字预算、字数或时长作机器门；当前五父代理上限仅为本轮设计派发约束。

## 设计必须逐条有源（唯一判据）

本节执行原标准删除测试，不另定义产品判据。

| 产出物 | 对应原需 | 删除后的具体损失 | 结论 |
| --- | --- | --- | --- |
| 新角色七段正文、normal4/5真实caller | N-001；seq592 | 普通仍用旧包作者，谈完不能当包交文件 | 保留 |
| 三物顺序、同writer、保旧写集增量index、保存窄接缝 | N-001、N-014；包4最终决定 | 只有索引或Phase存不了，前包导航被覆盖 | 保留 |
| 正式catalog/reuse/dep/bundle/move-map/manifest | N-001、N-014；包4登记缺口 | 新技能被便携闭包静默漏载，无实际调用 | 保留 |
| 唯一私有writer承接普通第四步原件 | N-001；原normal实际收敛可读目标 | SM被迫直接写store或旧root CLI不能绑定flow；现owner/source真接线不可省 | 保留，仅现module单路径扩展 |
| 统一规则消费、真实审查与贴卡、整法消费 | N-013、N-014；seq2404/2640 | 重做已定判断或只有路径，没有可接手最终件 | 保留 |
| 目标断言、窄TCR、公开正反与独立业务读回 | N-001及父PRD路线真实消费 | 删除caller仍能伪绿，或旧轻档保护受损 | 保留 |
| 新provider面/route/schema/进度对象/独立写法手册 | 无必要源 | 无源增量，不建 | 删除候选 |

F5复用现读写入口不加门，F8只补真实caller和最窄保存分支，
F10用完整业务与最近断言、不造新自动评测平台，F11不让辅助质量成为继续修复许可。

## 机器字段（校验器用，人可跳过）

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P4、CARD-P10；N-001/N-013/N-014；seq592/2404/2640/2303 | FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-011 | P10/T001 | ORACLE-ROUTE-011 |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段十 | P10 |
| 任务1 | T001 |
| 规格验收十一 | AC-ROUTE-011 |

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=51c3a190c760a4ec447986b474929a0f6cb034a703f3209fbc7b1114c1cc2682
- **依赖**：P2、P3、P6、P7、P8、P9
- **消费者**：P11普通文件审、P19最终汇合及未来普通路线执行者与独立接手者
- **gate_cmd**：node --test tests/contract/normal-spec-maker-consumption.test.mjs
- **oracle**：ORACLE-ROUTE-011
- **evidence_path**：planned: quality/evidence/build-code/P10/semantic-verdict.md；真实appendref执行时返回
- **STOP**：缺源或三物未齐只停依赖面回原提供者和同作者；索引坏行保原错误与旧路径恢复；不把setup当RED、不放宽轻档/历史/安全写入保护。
- **覆盖 AC**：AC-ROUTE-011
- **Done**：前置（不作完成条件）：登记/入口/原reader与capture可读；完成条件（只写效果）：AC-ROUTE-011由非作者按本卡完整普通业务原件首判、独立接手和坏例均成立后记录实际档位与ref，当前语义未执行记incomplete；外部未派发独立披露，不冒全质量或产品已过。
