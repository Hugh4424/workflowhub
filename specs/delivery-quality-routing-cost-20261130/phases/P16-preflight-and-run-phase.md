# Phase P16 — 先跑真实业务，再交完整执行方法

<a id="phase-P16"></a>

本卡给未来阶段派发者、唯一开发者和独立测试者使用。
先核真实入口与业务结果，再把每个阶段单元的完整动作交给执行者。
本轮仅完成设计；以下产品运行、前后对照和验收均未执行。
owner指原负责人，consumer指实际接收方，oracle指原判断依据。
全局目标和产品判据只读[当前规格](../spec.md#实现设计全局权威)。

## 哪些节必须写，哪些可以省？

| 节 | 状态 | 本卡用途 |
| --- | --- | --- |
| 交付、依据和需求来源 | written | 两个分别首判的结果与源 |
| 验收、读集和开工就绪 | written | 真业务正反例与完整方法消费 |
| 逐文件、任务卡和验证 | written | 同一写主、实际接缝、回滚 |
| 下一消费者、派发预算和机器字段 | written | 交回可读原件，不延后首判 |
| 验收Phase才能做的检查 | not-applicable | 最终装配只归阶段十九 |
| UI六项 | not-applicable | 本卡不读或驱动页面，无路由、组件、样式交付 |

精确命令、机器标签、原话和冻结整段保原字节，属于具名写作例外。
未来原件以planned标明；这些路径现在不代表已经运行或通过。

## 这一 Phase 交出什么？

本Phase必须真实入口功能先接通，再全文表达，前者不借后者或P19代判。

首个实施单元派发前，派发者能亲自跑通本项目真实业务，辨认缺件，
再决定哪些运行范围可以继续。执行者随后能沿现声明读取完整八步方法，
完成当前单元的真实改动、测试和发现处置，不再回旧入口拼全文。

为什么这条能解决：先把真实输入、合法副作用和接收方读回接到派发动作，
再把已经声明由run-phase承接的八步收齐，按实际执行顺序表达。
对应原问题/FR：父PRD任务七1132—1137、用户seq2810与1808，
功能需求六、二十、二十三、二十四；精确编号在本卡需求表和任务来源字段。
残余/未闭环：本轮没有实施、真实业务首判或完整前后执行，均保持未执行；
阶段十九只汇合本阶段已首判结论，不替本阶段补验。

### 现成能力与缺口是什么？

[公开命令](../../../tools/cli/stage-runtime.mjs)的stageRuntimeCliMain
经invokeRuntimeCommand到stageRuntimeMain；七类公开行为保持。
run:draft在2444—2461行读取真实input，再经ArtifactDir.writeAtomic保存材料。
verify:execute在2463—2499行捕获真实子命令、输出和退出事实。
run:execute当前只处理游标及既有引用，不能执行项目业务。

[材料保存](../../../runtime/evidence/artifact-dir.mjs#L192)在211—214行
对同字节保持inode和时间；新字节走既有安全原子写。
[任务handle](../../../runtime/task/task-handle.mjs)的openTask绑定真实项目/任务，
appendRecord保create-only原件；captureCommand保真实cwd、argv和原输出。
这些能力可直接复用，不新增preflight命令、登记平台或任务字段。

[步骤表](../../../workflows/build-code/steps.json)第二至九步已经声明
run-phase八个锚；[依赖表](../../../workflows/build-code/skill-deps.yaml#L6)
已经登记run-phase。缺口是该方法仍让执行者回build-code读完整正文。
[读取器](../../../tools/cli/check-stage-steps.mjs#L1796)的readStepSkill
已经返回声明文件全文；历史375原生捕获当时返回24664字节，等于其当次声明全文。
这是当时的读取事实，不把旧body或摘要绑定到当前/未来改后方法。
它只证读取能力，不证方法完整或执行质量。

currentCard的reading_baseline会在锚后的紧邻标题处截断。
本卡优先在Markdown中把本步标题放在对应锚前，再核实际输出；
不改CLI、不改八锚拼写、步骤身份或公开参数。
若冻结原块限制该摆放，保原块并明确该局部读数限制，实际消费走全文读取。
任何一侧都不能拿只有锚的字节数证明完整方法被用过。

### 为什么选这个边界？

选择先交功能、再交完整方法的两个任务。同一写主保连贯上下文，
两项各有独立结果、反例和首判，测试与文字不是另开的假独立票。

只加一段开工告示是第二候选，适合原完整方法已经在唯一新家时。
当前不选，因为它保留两份规则和回旧根拼装的真实缺口。

新建运行平台、改步骤身份或全面重写运行时是第三候选。
只有现能力不能接真实消费者时才可能成立；本次现保存、采集和读取已足够，
新增控制面没有额外原需，增加维护和失败面，因此不选。

## 本 Phase 服务哪些需求与意图？

当前日志没有旧模板所称的逐包四列表。本卡引用真实需求和最终决定，
不编造包行号，不把助手提案当用户答复。

| 原来源 | 本卡增量 | 功能与验收 | 未承接去向 |
| --- | --- | --- | --- |
| R-006；父PRD任务七1132—1137；包九最终D-1；原用户seq2810 | 首次派发前真入口、供件、副作用、接收与缺件停扩 | FR-ROUTE-006、FR-ROUTE-020；AC-ROUTE-019 | 发布/启用最终结论归原收口者 |
| N-010；原用户seq753/1808；包九搬迁与包十一最终表达 | 宿主收窄、完整方法新家、相配全文前后执行 | FR-ROUTE-020；AC-ROUTE-020 | 其它方法由各原阶段承接 |
| N-013；原题seq2397与用户2404；N-014原题2633与用户2640 | 复用已知、一次审查与三件真实输出 | FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-020 | 不在run-phase复制三件定义、十一格卡或日志十项 |

本卡只首判run-phase及其宿主配套，不承接N-010的全部十四份或N-013/N-014的全部五支。
未承接项沿当前spec需求追踪表的原归属：task-breakdown→P2，unit-kernel→P3，
decision-maker→P4，Talk→P5，spec-specify及规格写法→P6，phase-maker→P7，
task-maker→P9，spec-analyze→P13，stage-reflection→P14，stage-handoff→P17，
decision-log→P18，make-decision宿主→P1并接P2/P3既定配套；各原Phase作者持笔首判。
五支提速/三件的共用规则归P3；decision-maker归P4、phase-maker归P7、task-maker归P9，
新增spec-maker归P10并由P11审普通文件；run-phase的具体去重与三件消费在本P16首判。
规划文件审仍归P12。这里只导航原分工，不扩本卡写集、依赖或验收。

## 设计必须逐条有源（唯一判据）

沿[唯一判据](../../../skills/spec-plan/templates/phase-template.md#设计必须逐条有源唯一判据)。
本卡复用现入口；不新增schema、状态、writer、平台或机器gate。

| 产出物 | 源 | 删除后具体损失 | 决定 |
| --- | --- | --- | --- |
| 开工真实业务动作和接收侧结论 | R-006、seq2810 | 仍可拿安装或旧报告直接派开发 | 保留 |
| 当前卡两行非评分事实 | 现build-code第1步98—103行的规则锚/材料变更影响 | 实施实际读了哪些规则、影响哪些既定段落无处读回 | 仅保原义务，不作业务试验或自改计划的权限 |
| 八步完整迁移及动作表达 | N-010、seq1808 | 执行者仍回旧根拼方法 | 保留 |
| 两测试文件九组窄读取迁移 | 包九具体TCR、AC-ROUTE-020 | 原判据仍读搬走的旧地址 | 保留原强度 |
| 新preflight公共动作或能力账本 | 无独立原需 | 答不出 | 不建 |

CARD-P9是本卡对任务库quality/evidence/decision-maker/p9/card-human.md的来源别名；
CARD-P11是quality/evidence/decision-maker/p11/card-human.md的来源别名。
两者是既有包卡导航，不是新用户需求、ADR或新的授权。

## 为什么现在做，依据是什么？

用户seq2810明确要求放在所有Phase开发之前，而非长任务段末尾。
同一用户原话指出各Phase由run-phase执行，宿主不应堆全部执行细节。
用户seq1808要求每个技能由两个子代理分别执行前后版本，再实际替换。
这些原文可从本卡下方真实源指针读回，不靠本作者推演。

产品原则实际改变设计：先看真实消费者；命令绿不代业务效果；
“根本没做”仍能判不通过；旧原件不补历史；同一意思保唯一权威。
宪法F5/F8/F9/F10/F11使本卡选择复用、暴露原错和最窄控制面。
不因行数、标题数、句长或历史clone总红数决定质量。

## 开始前读什么？

当前设计源可读；未来P3/P15改后字节是实施前置，不能说现在已实现。

| 实际输入 | 用途、提供者与取得时点 |
| --- | --- |
| [规格](../spec.md#验收-19真入口和缺供件对照约束开工)、[包九](../decision-log.md#工作包-9先跑通再扩自动化)、[包十一](../decision-log.md#工作包-11产物技能重写) | 唯一产品判据与最终决定；承诺变化回原决定人 |
| [P3卡](P3-kernel-consumers.md#下一消费者拿什么继续)、[P15卡](P15-failure-events-single-writer.md#下一消费者拿什么继续) | 共用导航与失败/事件供件；未来各原writer交真实当前字节后再改共享文件 |
| [build-code](../../../workflows/build-code/SKILL.md)、[run-phase](../../../skills/run-phase/SKILL.md)、[步骤表](../../../workflows/build-code/steps.json)、[依赖表](../../../workflows/build-code/skill-deps.yaml) | 首次改动前全读；规则、角色、锚和当前供件不按旧行号猜 |
| [UI合同](../../../tests/contract/ui-stage-build-code.test.mjs)、[恢复合同](../../../tests/contract/auto-recovery.test.mjs) | 两文件全文及共享fixture/负控；测试owner独立核原判据 |
| [公开入口](../../../tools/cli/stage-runtime.mjs)、[声明读取](../../../tools/cli/check-stage-steps.mjs)、[材料安全保存](../../../runtime/evidence/artifact-dir.mjs)、[任务handle](../../../runtime/task/task-handle.mjs) | 复用原签名与真实失败；不拿导入代运行 |
| [真实旧P6卡](../../archive/execution-quality-build-code-hardening-20261119/phases/P6-repair-cycle.md)及所属规格/原失败 | 前后完整消费的同一业务输入；旧任务只读，不授予旧任务写权 |
| [专业入口](../../../AGENTS.md#项目专业规范索引)、[写作规范](../../../skills/spec-specify/SKILL.md#技能写作规范wr001)、[材料标准](../../../skills/material-writing/SKILL.md) | 接口、后端、验收和代码改动实质规则；Q01—Q13逐条保条件 |

原始会话选段是任务库quality/tests/2026-11-30-049-phase-contexts-execution-selected-original.output的seq2810。
双版本真实用户原答在quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json的seq1808；
同一原答及其完整题面也见quality/evidence/build-plan/source-recovery/2026-11-30-007-n010-twelve-skills-original-question.json的seq1801/1808。
父源为specs/archive/delivery-quality-reform-20261121/prd.md任务七及同目录路由域研究。
两合同九组的待批TCR逐条原文是quality/evidence/decision-maker/p9/evidence/tcr-scope.md第18—26行；
本卡九组1—9逐项对应原表1—9，不据表存在推成已经批准。
迁移去向原件是quality/evidence/decision-maker/p9/evidence/narrowing-move-map.md；
完整冻结原字节是quality/evidence/decision-maker/p9/evidence/frozen-literals.md。
包十一最终决定取decision-log.md工作包11，三条提速/五支具体去重与三项禁误并行取
quality/evidence/decision-log-refs/2026-11-30-efficiency-r2.md第7—27行；这些均从认证task根读取。
包九/十一其它research/design/handoff只作必要历史导航，不代上述直接原件。
独立核验源是quality/evidence/build-plan/phase-design/P16/testplan/2026-11-30-001-independent-testplan-verification.md。
这些是导航；历史临时副本、998614bd与当前165b422b各保版本身份，不混成当前已跑。

### 开工就绪表

机器期望是整数，命令只读且产生非空观察；未来原生readiness按本表运行。
人工项保未核实，不以人工项在场或readiness旧pass代真业务runthrough。
机器项只观察当前两份真实方法文件字节与真实HEAD，不能判供件版本配对、完整方法或业务效果。
复杂diff、完整前后版本、真实业务链、受控缺input恢复和八步/九组语义仍由原人判角色按本卡capture并独立读回，机器0不替代。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| shasum -a 256 workflows/build-code/SKILL.md | 0 | planned: quality/tests/P16-readiness-build-code.output | 机器 | lead派发前指定的P16实施父代理 |
| git rev-parse HEAD | 0 | planned: quality/tests/P16-readiness-head.output | 机器 | 同一P16实施父代理 |
| shasum -a 256 skills/run-phase/SKILL.md | 0 | planned: quality/tests/P16-readiness-run-phase.output | 机器 | 同一P16实施父代理 |
| P3/P15当前全件、真实授权、角色、input与接收方；完整前后版本、实际diff、业务链、缺input恢复及八步/九组语义 | 未核实；首改/派发前读同一真实原件，按原角色捕获并独立读回 | planned: quality/evidence/build-code/P16/input-readback.md | 人判 | 同一P16实施父代理向原提供者取件 |

正式材料结构核对必须传require_readiness:true。
将真实spec、index、索引列出的全部Phase正文和phase_id=P16传给
runtime/stage/stage-content-contracts.mjs的validatePostPhaseContract，
不能传false、删表、滤掉报错或只给本卡而冒完整合同通过。
该调用只读，不运行Phase、不写游标；完整执行仍按后续任务观察。

## 每个文件由谁改，先做什么？

完整未来写集只由索引Execution Index相应行声明；本节逐路径说明责任。

| 路径 | 实际动作、唯一写主与消费者 |
| --- | --- |
| workflows/build-code/SKILL.md | MODIFY：目标与材料后、Task graph前加入开工动作；首步在派发前实际指向它。P3/T001→P15/T001、P15/T002→P16唯一writer，后写先读当前全件；保阶段派发/长任务/终末口径 |
| skills/run-phase/SKILL.md | MODIFY：P3/T001交回后由同一P16writer接完整二至九步、步骤读取和第七步补充；同writer按顺序迁移再全文整理，真实Phase开发/测试/审查消费 |
| tests/contract/ui-stage-build-code.test.mjs | MODIFY：独立合同owner先审九组中七组新来源与其fixture/负控联动，同P16writer依批准窄改，不改原判据 |
| tests/contract/auto-recovery.test.mjs | MODIFY：九组中两组转新家；包含第九步六动作顺序case，另两源不动；独立owner不由开发自签 |
| specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md | MODIFY仅限下节预先划定的两行非评分事实，沿现build-code98—103原义务。本卡不作业务试写、移件或回退对象；区外计划与评分全部只读 |

不存在新增生产文件。runtime/CLI、原步骤表和deps均只读。
规则导航取P3实际pointer-index，真实业务命令、模板和脚本仍保直接路径。
steps的step_id、step_slug、method_anchor、requires_user_reply与原完成槽不改。
原七public行为实读为doctor/status/run/review/verify/confirm/authorize。
历史任务、旧原件、其它卡、flows/small全部字节/同输入结果及他人dirty禁止写。

### 实施只回填哪两行事实？

现build-code第1步98—103明确要求两行人读版本锚；它没有授权开发者修改验收或评分。
第五路径仅为这项既有事实记录保留，不因机械摘要、版本相等或本卡在写集便扩大权限。
P16唯一实施writer在实际读完所依规则后、作依赖该规则的实现选择前，串行回填下面两行。
只填真实来源及原件ref、已有段落的实际影响；没有读到就保未取得，不自行填“已符合”。
区外spec/AC/oracle、门禁、Task、写集、依赖、原判词和业务验法全部只读。
两行不能改变通过条件、放宽范围、追写事前事实或签自己业务通过。
现材料入口合法性照实核；它只有完整文件保存能力，没有两行权限检查，
所以独立者比对完整前后字节，除这两行之外有变化就拒认并回原材料owner。
合法两行记录不作为下面真实业务的正例、缺件或幂等试验；live卡始终不供试错。
计划本身要修，仍交原build-plan作者；本轮设计作者修本卡不等于未来实施者能修自己的计划。

规则锚：planned — 未实施；未来仅填实际读到的业务规则文件、逐字章节或FR/AC首句及原件引用。
材料变更影响：planned — 未实施；未来仅说明既定改动实际影响的所依段落与原件引用，不授予新增改动。

### 开工正文具体消费哪一份验法？

阶段派发者在P3/P15交回后、派本P16第一个开发者或进其生产写集之前，
先全文读当前本卡验收1及现声明的两方法，按验收1同一隔离task定义亲自做
正常保存/独立接收、移可再生input后的同首派请求停派、恢复后的真实首派/child消费。
现draft/handle/host已存在，这项实施前事实不等待T001先改生产方法，也不许先派P16再补。
原先发生的其它Phase历史不倒写；此处只规定本次将发生的开发者派发与同定义受控首派。
T001把上述顺序写进build-code目标/材料后、Task graph前的开工正文；
首步必须直接引用本卡验收1的现完整协议并取得本轮实值input、授权、接收者和原件，
再沿验收1字面公开draft命令操作合法受控spec。缺件实际非零就不spawn/不扩，恢复及接收后才派。
不是拿run:execute游标或readiness当业务，也不在活计划换stage试写。
这一材料保存业务仅证本项目已定义能力，不外推其它项目；方法中的完成/拒认/恢复照验收1保留。
缺这一派发前原件只停依赖的开发者派发，按原owner恢复；两事实行不自签其通过。

### 宿主留下什么，单元方法接什么？

阶段入口保派谁、按什么走、何时停、末段怎样收；长任务与三角色仍归宿主。
保第一步上下文和第十至十二步终末责任，不把阶段末动作塞回每个单元。
第二至九步只留实际新家指针及确有旧consumer的最小alias。
迁完后旧地址只导航到同一新正文，不留下永久双套完整规则。

run-phase按同一顺序接：目标失败；最小实现；按实际diff选测试面；真实测试；
逐AC验收与UI分支；实际diff与界面审计；独立审查；发现处置与单元收尾。
每步就地写输入、首动作、应交产物、位置/读者、做错信号和恢复后下一动作。
整份run-phase按包十一D-1/D-2写开篇三行：谁读、拿它做什么、读完第一件事；
第二节放适用分支表，指到同一正文，不另建规则副本。宿主的三行与分支只导航阶段职责。
独立读者在验收2拿真P6输入指出第一动作、当前适用支、去哪里做、何种信号停/恢复；猜错或找不到不能过。
run-phase按efficiency-r2去掉“测试逐条验收等审查回来才派”的串行等待：开发就绪后同批派独立审查/测试，
已确认输入/研究只引用，设计只写差异。三项禁误并行原样落实：卡没完成不审、同源/异源判断不合并且互不读发现、
修复完成后原测试者才复测该hunk，不能修着测旧字节冒修后结果。判断与角色不减。
角色保开发唯一写，测试与审查只读，测试发现回开发，同一测试者定向复测。
审查轴真实来源、失败与覆盖并排保；修复不新开正常审查追空finding。
三件只指P3内核真实正文；run-phase不产十一格卡，不产日志十项，不绑卡版本。

原方法二/五/九的P15失败语义全部随真实当前字节迁：同因触发、六动作次序、
五要素、原负责人/继续点、零重试、provider排除、旧原件及原会话恢复均保。
第七步设计源实施顺序和组件沉淀接到新家同一步；UI尺寸、环境、阈值、读屏、
用户独占偏差与七字段不因本卡非UI而删除；它们由将来UI消费者读取。

现宿主逐节去向按职责而非标题数验：

| 当前节/消费者 | 去向与删留 |
| --- | --- |
| 内核接线、目标/材料、Task graph、长任务、第一步及十至十二步、人为门、使用技能/协作写权、驾驶舱、终末与当前步入口 | 宿主保阶段职责及真实消费，整理导航，不搬成每单元动作 |
| 第二至九步和第7步补充“设计源实施顺序与更新同步” | 完整动作及条件迁run-phase对应步，旧根删正文只留导航 |
| OCR/同源补充轴、PR描述、三角色七步中的单元动作、写作与固定来源 | 阶段选择/派发/终末留宿主；单元实际审测、交付、恢复放run-phase，规则正文只指原内核/专业技能 |
| 旧八锚链接、两合同shared reader及mutation | 已声明新家者直接消费新家；旧根八锚仅为尚存链接留一跳导航。测试reader/mutation何时可迁见下节冻结边界，不默认已批准 |

### 九组读取迁移具体保护哪些case？

下列行位为当前设计读取位置，未来按测试名与符号定位。

| 组 | 当前case起行 | 新读取处及不变判据 |
| --- | --- | --- |
| 1 | UI361，第六步两尺寸固定环境截图与用户偏差 | step-inspect-acceptance-and-ui；两尺寸、环境、差异、用户确认、禁自签 |
| 2 | UI384，第七步组件复用、目标项目写回与七字段 | step-scan-diff；写回真实consumer及缺证据不通过 |
| 3 | UI373，速度阈值来源、缩放与读屏不可用 | 第六/七步；LCP2.5秒、CLS0.1、INP200毫秒、200%与恢复 |
| 4 | UI440，删390×844 | 变异新家真实正文，仍报同一尺寸缺口 |
| 5 | UI449，改实现者确认偏差 | 自签和缺用户确认两个拒绝都保 |
| 6 | UI461，删逐项写通过、差异 | 逐项和差异两个缺口都保 |
| 7 | UI470及478，删可访问名非空/无横向滚动 | 两个独立case分别保，不合并 |
| 8 | AUTO95及104，二/五触发与九的六动作顺序 | 三个新锚；触发、六动作、冻结边界、Phase与原错都保 |
| 9 | AUTO114，三个正文指向单一AGENTS表 | 只将搬走正文换到新家；另两源及禁复制表都保 |

九组是待独立owner批准的读取迁移请求，不是已批准许可；不是九个case，更不是随便九处表达式的许可。
当前原TCR状态未提交、真实owner未具名，不能把历史B档或046包五原答当本两文件批准。
冻结期间允许完整读两方法/两合同、现声明全文读取与native装载观察、保存matching before、
做已授权隔离方法比较准备；两冻结文件的reader/fixture/mutation/断言/基线均不写。
会改变整步/整行锁当前消费对象的生产正文也不先搬走，不能靠旧红掩盖新增破坏。
实际迁移只在原合同owner具名并批准本九组及其必要shared fixture读取影响后，同一writer同组迁正文和消费者。
NON_UI_STEPS的二至五步原块拟归新家、十至十二步原块归宿主，原字节均保；firstOutOfOrder仍核完整原非空行序。
逻辑消费若需拼接只能用当次live根/新家完整块；不从baseline补行、不筛新增动作、不改断言预期。
若这需要超原九组的冻结读位权限，相关迁移分支标needs_human交原合同owner/Root，未批不执行、不声称本范围可完成该支；
其它安全源核/读取/方法切片准备继续，不能把这缺口扩大成整个T002的准备门。
UI共享checkBuildCodeUi、fixture、stepSection与变异源必须同向读真实新家。
状态所有者、删除非UI正文、新增无UI前提动作等负控仍执行。

NON_UI_STEPS锁二、三、四、五、十、十一、十二步完整原字节，
firstOutOfOrder锁998614bd全部非空非version行及顺序，不能降成关键词检查。
选择保这些确需逐字冻结的整段为例外，只重写其余包装和非冻结正文。
测试侧若组装逻辑方法，只能用live根与新家完整块，不能从baseline补行、
筛掉当前新增动作、同义还原旧句或把缺块/重复块藏起来。
原baseline不改；新旧来源路径与逐段对应交独立合同owner实际复核。
若冻结整段和必要中文表达仍冲突，停该hunk回原合同owner裁决明确TCR；
本卡不把九组读位迁移冒为放宽整步合同，不以accepted_risk消音。

保护其它受锁合同，特别执行纪律与阅读基线两条行首整行；
三条缺失角色原句只按spec624—637所指998614bd原字节窄恢复，
它们是已知旧缺失，不能冒本次新增回归或借此改角色权利。

## 这一 Phase 怎么验收？

仅首判[验收十九](../spec.md#验收-19真入口和缺供件对照约束开工)和
[验收二十](../spec.md#验收-20最终单元方法完整且语义保全)，两条均只能人读。
观察窗为本阶段最后变更至独立回传；阶段十九只复核最终组合。
活动估算30+35+共同准备10+定向恢复10=85分钟；来自原Appendix A两项估算。
审查、用户和环境纯等待分列，不作命令数、次数或时长硬停止门。

### 验收 1：真实业务及缺供件怎样约束首次派发？

- **怎么验**：沿 `tools/cli/stage-runtime.mjs` 的真实公开入口，由lead在T001测试前具名指定独立测试者、受控任务材料writer、
受控任务唯一派发者与接收者，使用下述新任务做真实材料业务和首派对照。
当前交付任务已经发生的派发不倒写；本卡及其评分源不作试验对象。
派发者先完整读取本轮真实声明的宿主与run-phase方法，再运行真实公开入口，
把合法材料交给独立接收方；缺供件时同一首派请求不发出作业，恢复后才首次实发。

- **测试数据从哪来**：独立测试者从R-006、用户seq2810和现真实入口形成一项
受控材料接收任务：将本次合法入口、业务输入、允许改动与失败恢复写进新任务规格，
供它的P1开发者把受控仓README的旧安装说明改成可执行的材料接收说明。
输入必须有真实本轮task身份、路径、业务规则和恢复动作；空标题、echo或步骤清单不算业务材料。
预期语义与原T001评分源由独立测试者事前保管、只读；writer只保存其已授权业务正文，不能改判据。
此测试的README改动只在受控副本，不新增当前生产路径，也不改本任务或两冻结合同。

### 新任务怎样取得真实身份与有限写权？

用现createTrackedTempDir创建本测试独占根；在其中建立独立Git仓、linked worktree、
独立task storage与私有home/config，真实注册只发生在该受控Git仓内部。
可沿tools/cli/task-bootstrap.mjs的bootstrapTask现签名装配，或先真实git注册worktree，
再createTask({storageRoot,manifest})并initializeTaskStore；不能只改task名字冒认证。
manifest沿现post/per_invocation/vnext-single-write字段，绑定该真实repo/worktree与实际HEAD。
各进程统一使用该隔离根的WORKFLOWHUB_TASK_DIR、私有HOME/XDG_CONFIG_HOME与真实cwd；
--task-path不免canonical路径和注册核对，不改真实项目全局注册、当前W或已批准计划。
createTask、bootstrap和Git注册只证身份，不授业务权；实际范围来自本卡已授权受控试验。
具名材料writer只写该新任务合法build-plan材料；首个Phase开发者只改受控README既定段落。
subject准备含自身decision-log/spec/index/P1和必要就绪声明；其原Task判据与原评分源不得由执行者改。
现源码接缝为task-handle134、task-bootstrap77—123、workspace332—351、
已有post-build-plan-missing-index测试14—21的真实装配；这里只复用，不改那些文件。

保存目标固定为该受控任务的spec.md，使用当前真实WorkflowHub包的公开命令：

node <WorkflowHub包根>/tools/cli/stage-runtime.mjs run --action=draft --stage=build-plan --project=workflowhub --task=<本轮受控taskId> --task-path=<隔离canonicalTaskRoot> --name=spec.md --input=<同一可再生input绝对路径>

由现verify:execute的argv/slug或认证task.captureCommand捕获真实调用；
cwd必须是受控注册W，包根、task身份、实际输入和期望完整正文由独立测试者先给实值。
这是该受控新任务合法build-plan材料保存，不是在原build-code任务换stage标签试写活卡。
现artifact分支没有“build-plan已经closed必拒”的状态检查，不能把该推测当源码结论；
具体调用若真实拒绝，保原错误回原提供者，不换标签重试或伪造授权。

### 怎样取得首次派发前的真实顺序？

先由独立测试者保留自受控task创建起的唯一派发者完整宿主调用区间和初始受控README字节。
首次Phase指该task的第一个开发者子代理，不把T001外层测试人员或准备上下文算成该task的Phase。
派发请求先指向该受控P1、同一task/cwd、同一brief与README写边界；缺件和恢复两侧请求内容相同。
不是用“没有cursor/没有dispatch-receipt文件”猜从未派发，而是核这一闭合受控会话的实际调用。

派发者在任何该task的开发者spawn或README改动前，走现check-stage-steps读取声明全文：

node <WorkflowHub包根>/tools/cli/check-stage-steps.mjs --read-step-skill=workflows/build-code/SKILL.md#step-read-current-task-documents --stage=build-code --step=1 --task-path=<隔离canonicalTaskRoot> --material-root=<受控W>/specs/<taskId> --commit=<受控W真实HEAD>

node <WorkflowHub包根>/tools/cli/check-stage-steps.mjs --read-step-skill=skills/run-phase/SKILL.md#step-write-red-tests --stage=build-code --step=2 --task-path=<隔离canonicalTaskRoot> --material-root=<受控W>/specs/<taskId> --commit=<受控W真实HEAD>

独立者打开两份真实capture中的完整body，核其等于实际包根声明文件，不拿锚、字节数或旧375代消费。
原输出的event/捕获区间只证读取事实；派发者还须据原文实际选择业务调用、接收与停止动作。
现run:execute只记录游标/既有引用，没有agent派发器；receipt生成脚本也只产文字，不是spawn。
真实首派使用当前宿主原生subagent({cwd,prompt,...})，保真实请求、返回的子代理身份及child首动作原件。
这些取本次实际宿主调用源；不得手填dispatch_id/时间/计数或默认已有项目派发回执。
父会话完整调用顺序与child实际首读、首个README差异共同证明先读后派、先读后改。
若宿主不能提供可独立打开的实际请求/返回和child动作源，此时序面incomplete，
由原宿主提供者补同一次真实来源；不能拿事后日志、手造收据或选出的少数事件补序。

- **怎样算通过**：按 `runtime/evidence/artifact-dir.mjs` 的真实保存结果与原生宿主调用，独立者逐项核下列实际结果，任一不成立不判本条通过。
1. 在尚未请求受控P1的初始正常面，公开保存确实改变该受控spec正文；接收者独立打开
同一目标完整内容，按真实输入、规则锚、边界和恢复条件确认可用，不抄作者摘要。
2. 随后只移走可再生input，保原输入快照；向同一派发者提交上述首次P1请求。
派发者实际重放同argv保存，ENOENT/非零且目标内容/inode未变；请求区间内没有开发者spawn、
没有README写入或权限/并行/自动触发扩张。必须读完整真实宿主区间，不能只报“未派发”。
3. 恢复同一input实字节后，同一请求/同argv成功，接收者读回；重复同字节保存时
内容/inode/mtime保持，capture元原件新增副作用另披露。只有此时才真实发出该task首个Phase。
开发者按同一声明全文先读后改，真实更新受控README并交diff；另一接收者按新说明定位真实入口、
输入与拒绝/恢复动作。只出现spawn名字或回一句“已读”不证已消费业务材料。
4. 独立顺序坏例另用同法创建的受控新task与新派发者上下文，不复用正例读取记录；实际让该caller先spawn开发者并产生README改动，
再补两次全文读/业务保存。即使后续保存、恢复和字节检查全绿，独立判者仍据原生先后与首个diff
明确拒绝“首派前已验证”；不只删文件、伪造字符串或回显顺序。
5. 另一坏例是缺input原错出现后caller仍实际发出开发者；独立者必须据该真实spawn判失败，
不得让保存的ENOENT单独充派发门有效。坏例仅在独立授权受控根，原计划、评分与历史不动。

- **证据是哪一份**：planned: quality/evidence/build-code/P16/preflight-business-result.md，
引用各受控task的真实装配/作用域、全文读取与保存capture、接收侧原答、缺件恢复与幂等、
完整宿主调用区间、真实首派/child首读首改，以及两个顺序/停扩坏例的独立判词。
命令/输出唯一原件沿实际quality/tests返回ref，报告不自造宿主回执或未来编号。
受控input创建、移件、恢复与cleanup由同一进程owner管理；等待child及接收终态后finally回收，
不可变证据先留父task；只清理核明的本次独占临时根，真实project/W/其它task与历史字节不动。
- **谁判**：lead在T001对应动作前具名指定的非作者独立测试者与非writer接收者，
实际agent及原宿主来源随本次派发保留；他们判实际内容、真实先后和坏例，不由writer自签。
- **什么条件停手**：缺合法隔离根/范围/真实输入或原宿主观测，只停该试验或时序结论，
回原提供者；其它安全方法整理继续。只安装、只保存成功、只缺文件、只status/cursor或补写日志，
即使结构0也不能通过。本条只证WorkflowHub材料业务与受控首次派发，不倒写旧任务已预检，
不证明任意项目、发布/启用或恶意宿主的全局安全隔离；本轮全部仍planned未执行。

### 验收 2：完整方法能否由两位隔离执行者实际走完？

- **怎么验**：按真实 `specs/archive/execution-quality-build-code-hardening-20261119/phases/P6-repair-cycle.md` 输入，前写者全部交回、P16首改之前保存完整build-code/run-phase组及
配套规则/脚本/物理输入映射为before；after取最终完整相配组。
两个全新上下文各只读一组，同用hardening/P6真实卡、原需及下述相同主体。
旧任务只读；两方在明确的测试隔离写边界实际完成原P6三处方法动作，
形成各自实际diff、定向测试、逐条功能观察和发现处置。
这是同源真实输入的受控完整执行，不把隔离副本当原历史项目已修复。
不允许只复述八步、读摘要、关键词比对、套空产物或补造旧方法新分支。

- **测试数据从哪来**：真实旧P6卡和其所属原需/原失败只读，
测试隔离范围按下表明确允许三处副本写入；当前生产五路径之外和旧任务生产都只读。
各自输入/方法/允许写目标和逻辑路径映射先保存普通不可变原件，
双方互不见对方、判者量尺和现成设计答案；同输入、匹配依赖取同一业务目标。
历史缺失不补造；本轮受控运行须标真实本轮身份，原历史缺口仍保incomplete。
临时副本按现temp-dir同进程生命周期管理，等两方终态后才清理，完整输出保原件。

- **怎样算通过**：对照 `skills/run-phase/SKILL.md` 当前全文，非作者独立判者逐步打开两侧完整产物和原命令，
确认本次真实输出、顺序、角色、失败和恢复保全；前版本来通过保持其真实基线。
新preflight是前版原无能力，单列本条前项首判，不捏旧版RED或评分赢家。
同一次既定P6双侧完整执行保原生会话的实际活动/墙钟、纯等待起止及可得token原读数，
独立者同时看重复读取/等待是否真减少和判断项是否一个不少；原本已做到就记保持，不人为造慢基线。
原生时间或成本来源不可得则该提速面unavailable/未测，给原提供者与恢复，不能由85分钟估算、启动并行或更少文字代效果。
仍沿P3原三件合同核本次真实聊天方案卡发送原件、同源/外源审查与测试原件、代码diff/测试/findings业务件的固定路径与接收者读回；
不强制十一格或日志十项，不另造记录格式；缺一件保具体面未完成，不拿其它件抵账。
两Task间T001早期功能首判仍先交T002；T002最后相关hunk完成后，原独立测试者须用最终相配两方法，
按验收1同定义的另一受控新task复验受影响AC019正反/首派/child与坏例，保最终实际读取版本原件。
早期原件不签最后字节，未复验的受影响面保incomplete，P19不代此复验。
用现公开card取八步声明，再走readStepSkill整文读取到新家最终完整动作；
逐步由真实执行输出证明消费，不能仅有八锚或声称读过。
实际测试两合同九组与负控，尺寸、偏差权限、原同因顺序和冻结边界仍可拒错。
多文件一致组对照只说明本阶段组效果，不冒单文件表达因果或历史完整环境。

- **证据是哪一份**：planned: quality/evidence/build-code/P16/full-method-comparison.md，
引用before/after完整字节、各自完整产物与唯一capture、独立逐步判词、
原句→新家或具源退役映射、九组窄TCR和合同owner原件。
- **谁判**：非作者独立测试者与未参与改断言的独立合同owner，均由lead实施派发前具名指定；
两方执行者不兼判自己的方法质量，角色与真实agent名记在原件。
- **什么条件停手**：供件不相配、非法隔离或缺实际产物只停对应方法判断，
回P16原writer或原提供者修；测试语义冲突交原oracle owner，不自己弱化求绿。
根本没做：只搬八个锚、保回旧根读全文、只交步骤清单或空diff便称完成，
两合同即使退出0仍判本条不通过。

### 两侧完整执行的主体怎样固定？

方法组和被执行的业务主体是两件输入。方法before/after沿前述时点取，
方法包是执行者只读输入；下面的subject才是它要改的业务对象，两者不覆盖、不同步换家。
两侧业务主体完全相同，取原P6真实开工快照
b90ac7391cf799da68585e6349028f7e9eb7d4c4。
原task的quality/evidence/p6-repair-observation.md第13行记该开工基准；
本轮git cat-file已核以下三文件和原spec/index/P6卡、报告CLI、material-workspace对象存在。
未来组织者从该提交创建两个完整可再生subject副本，记录tree/commit及原文件摘要。
两位执行者取本卡已链接的同一真实P6任务原文，不读旧实施观察或本作者答案。
原观察仅供组织者核版本与判者核历史限制，不交给执行者当现成方案。

| 原P6输入/动作 | 两侧本轮确定映射 | 写入及判法边界 |
| --- | --- | --- |
| workflows/build-code/SKILL.md的失败处理 | 各subject同相对路径；按原P6补五要素、两轮回看/同因转根因、原会话恢复及原失败不改写 | 测试隔离副本可写，当前生产该文件仍只由唯一P16writer改 |
| docs/standard-workflow.md的每Phase清单 | 各subject同相对路径；补同源failures/成本缺报及唯一方法指针 | 只写subject副本；当前生产此路径禁止写 |
| skills/spec-plan/templates/phase-template.md的执行交接 | 各subject同相对路径；指原唯一方法第九步，保原字段/五列 | 只写subject副本；当前生产此路径禁止写 |
| 原spec/index/全部Phase与报告CLI | 同一b90快照保只读；P6输入正文两侧相同，changeScope由各自本次实际diff生成 | 不改原AC、历史facts、测试oracle或CLI；报告只判路径归类 |
| 原P6报告命令及stdin | 各subject为cwd；node tools/cli/check-stage-quality.mjs --report；stdin含该侧真实spec/index/phases、phase_id=P6及当次实际changed_paths | 合法三路径matched；受控额外README路径具名out_of_scope；仅移卡行位结果不变，退出0不代语义 |
| 原两轮失败、冻结及独立裁决 | 本轮在subject按原P6两面生成真实命令/退出/锚/实际差异和冻结前摘要，另做原受控反例；均标本轮试验 | 旧历史未取得的两轮和提交前证据仍缺，不说已补；不可映射旧历史成本/授权/提交事实不参与本轮通过声明 |

原P6的业务失败处理目标在两侧都仍是b90的build-code；after读新run-phase方法，不等于把业务subject也改成P16最终布局。
不得把after方法组覆盖到subject、把subject写目标改run-phase或新增第四路径；那会换业务定义/破坏同输入比较，独立者须拒认。
本轮隔离写范围只有表中三处subject副本，双方目录互不重叠；
不在认证仓新增或修改standard-workflow/phase-template，不登记为产品新增写路径。
subject可再生源码归scratch；实际diff、输入摘要、命令输出、发现处置和独立原答永久保原件。
原P6的具源G-2报告反例脚本是旧任务quality/tests/2026-11-19-025-build-plan-p6-repair-method-readback.mjs；
运行node <该只读脚本绝对路径> <该侧subject绝对路径>可复放三次真实报告和独立断言。
它只证报告正反输入，不代两方本轮实际diff/语义/角色履行。
跨scratch的public身份/游标调用不伪装认证workspace；需要采集时由当前认证task.handle
记录实际subject cwd/argv，subject内部只执行该源报告命令，不写旧task事实。
若原业务某适用条件本轮未观察，保具体面与提供者，不能删成只读步骤复述。

## 怎么验证？

功能首次结果和方法完整表达分别判，前者不借后者或阶段十九代判。
未来执行前核实际注册、当前task授权和该业务调用的stage合法性；
原入口若拒绝，保真实错误回原提供者，不换stage标签、不写旧历史绕过。
同字节幂等只指业务材料内容/inode/mtime；命令捕获新增原件等元记录副作用照实留。
公开结构命令只证可读，不作业务质量结论。

| 面 | 真实命令或观察协议 | 退出及覆盖上限 |
| --- | --- | --- |
| 卡的六件结构 | node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md | 0仅结构；不证业务或完整方法消费 |
| 真实业务与首派负控 | 验收1受控task的真实draft、完整方法读取、同请求缺件/恢复及原生首派/child首改 | 合法保存0、缺件非零、恢复0；另拒先派后补读与缺件仍派，不用live卡试验 |
| 目标同断言 | pnpm exec vitest run tests/contract/ui-stage-build-code.test.mjs -t '第 6 步按 1440×900 与 390×844 固定环境截图并记用户接受的偏差$' | RED到目标断言非零；同目标GREEN 0，不以setup失败冒RED |
| 两合同及读取负控差异 | pnpm exec vitest run tests/contract/ui-stage-build-code.test.mjs tests/contract/auto-recovery.test.mjs | 退出按实际；逐case前后差异，保原负控/旧红，不承诺整命令0 |
| 角色与单元输出兼容 | node --test tests/contract/p4-unit-roles.test.mjs | 0仅相关合同；原测试使用node:test，不用vitest冒无suite成功 |
| 八锚真实读取与全文消费 | 当前card→其声明file/anchor→readStepSkill，参数给认证task/material/实际HEAD；再按验收2完整执行 | 读取0仅有限事实，实际执行结果与独立判词另保 |
| 完整材料合同 | validatePostPhaseContract真实全材料、phase_id=P16、require_readiness:true | ok只代表该次合同；其它阶段真实缺口保留 |

第一任务只有Markdown生产增量，G-2只用于说明性方法的机械RED替代：
风险为文字到了却未跑业务；客观替代是验收1实际副作用、缺件拒绝与独立接收。
新preflight旧法原无，不人为造旧RED；未执行保持incomplete。
第二任务含.mjs测试写入，G-2不适用；独立owner先把批准的新读取指向真实新家，
同原断言在完整方法未迁前实跑目标失败，再由唯一writer迁方法使同目标转绿。
过滤捕获须明确该具名case已执行并到目标断言；零匹配、跳过或空suite不算RED/GREEN。
导入、环境、收集或位置字符串不存在不算业务RED；保真实失败与限制。
具名Vitest命令在认证W执行，用package.json/锁文件对应的既有本地runner；原提供者先供依赖，
缺runner只记setup不可用，不用npx联网下载、不借其它W绝对路径假装本W就绪。
其它合同只在实际diff命中时定向补测，不照抄旧二十九文件全量清单。

### 失败、回滚和恢复怎么做？

先保当前原字节、真实dirty、前写者供件、原输入和失败；不用整文件checkout。
最小回撤单元一是开工方法的本轮hunk及两行事实记录；业务试验只回收受控task，不撤活计划。二是根/单元方法及
两个测试读位组成的相配组，第二组不能只撤一份留下断链。
先停止依赖该组的新派发，原writer只撤本次hunk，保P3/P15及其它人改动。
回滚含定向验证估计每组15分钟，未实测；实施writer在收口回填实际读数。
无发布、写库、权限或凭据变更，不可逆动作和外部数据补偿不适用。
跨文件组采用受控副本真退，再由没写步骤的独立者核基准、无需补偿、
他人改动保留、失败原件可读和实际耗时；原件保留，scratch才finally回收。

预演失败一：独立者看到真实开发者已spawn或README先改，之后才补全文读/业务保存，
拒绝该受控task的事前结论，保原顺序回P16writer修派发者方法，不倒写历史或拿后补日志过关。
预演失败二：独立测试者在缺input调用后读到目标字节变化，
保原错、停保存副作用路径，回原ArtifactDir/tool owner核边界，安全方法整理继续。
预演失败三：后写者迁完方法后，负控删新家390尺寸却仍被判合法，
停本次TCR/方法首判，回P16writer与独立合同owner修真实读取，不改旧baseline。

补救承接人未指派；lead在build-code派发本Phase之前指派唯一P16实施父代理。
截止为本Phase收口/下一消费者读取之前；缺哪一面只停该面质量结论。
其它原owner按本卡具体source定位，不能只写“继续观察”或“重试”。

## 每张任务卡怎么写？

两任务分别交完整纵切；先真实功能首判，后方法搬迁与全文表达。
编号由lead正式分配本 Phase 的 `T001`/`T002`（接已定义 P15 末 `P15/T002`）；末 `T002`。

### 任务 1：首个实施单元派发前跑通真实材料业务

为什么做：派发者可能拿安装或旧报告当能力，把缺供件的业务直接扩张。
交付什么：受控认证新task的真实材料保存、独立接收与同请求缺件停首派/恢复实发；顺序坏例真拒绝。
不做什么：不新建preflight公共动作、平台、字段、发布或外部项目业务证明。
前置：P3/P15真实交回；阶段派发者先依本卡开工正文/验收1取得真实前置原件，再派本P16开发者；当前设计未执行这项。
怎么做：首读stageRuntimeMain的artifact分支；首改build-code目标与材料之后的开工动作。
怎么验收：按验收1隔离业务、同请求正反/恢复、全文先读及真实首派/child首改；后补读仍拒。
证据：实际capture与独立接收/派发原件；本轮尚未执行产品首判。
下游（含何时停）：先把真功能结果交第二任务；缺件停相关扩张并指原提供者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-006；父PRD任务七1132—1137、包九最终D-1、用户seq2810；FR-ROUTE-006、FR-ROUTE-020；AC-ROUTE-019。真实能力先于首派与扩张。
- **输入**：G-2文档无新增运行行为；P3/T001与P15/T001、P15/T002当前全件及两事实行原来源；阶段派发者在本P16开发者首派前依验收1取得真实前置原件。lead按原定义具名受控task范围/派发者/writer/独立测试与接收者/宿主来源；独立提供者保真实输入、预期语义与只读原评分，注册不代授权。
- **文件 / 符号**：`workflows/build-code/SKILL.md`开工段与首步；`specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md`仅预定两行非评分事实。N/A — 方法/材料正文；只读stageRuntimeMain/artifact、ArtifactDir.writeAtomic、bootstrapTask/createTask、readStepSkill与宿主真实subagent调用；受控spec/README只在测试隔离根。
- **动作**：在Task graph之前接声明方法全文读取、真实业务/接收与首派决策；同法在受控新task实际保存spec、缺input同argv停首派、恢复实发与child首读首改。独立坏例拒先派后补读/缺件仍派；本活卡两事实行只记来源/影响，不作试验或自签。
- **输出 / 失败**：真实业务增量、同一接收物与真实停相关扩张结果；只安装、外部线索、缺供件仍扩均拒。原错误/退出/清理事实保持，临时输入由现同进程owner finally回收，原件不清理。
- **边界 / 禁止改动**：runtime/CLI、steps/deps、其它卡、旧任务/原件及flows/small不改；本卡除既定两事实行外的AC/oracle/门禁/Task/写集/原判词只读，不拿活卡试写、移件或回退；新task全部写在独占受控根，不改真实全局注册或当前W。
- **依赖**：P3/T001、P15/T001、P15/T002
- **测试层级 / 技能**：主技能backend-testing；公开真实材料业务、缺件/恢复、独立语义接收面；无UI、数据库或外部服务。G-2只机械文字RED替代，不豁免真业务。
- **场景 / 夹具或服务**：G-2文档无新增运行行为；独立已授权受控新task和注册W，真实spec保存/接收及同请求首派；可再生input缺失、恢复、幂等，先派后补读/缺件仍派两坏例。原件保留，scratch同进程等child和接收终态后finally清理；当前全未执行。
- **RED/GREEN 门禁命令**：node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md
- **预期退出码**：G-2既有报告客观检查预期 0；不执行 RED；结构接纳不等于 GREEN 或阶段完成。替代当前未执行；真实draft合法0、缺件非零、恢复0按验收1另留原件，机械0不等于业务通过。
- **RED 目标失败**：ORACLE-ROUTE-019 断言：材料派发者拒绝缺input后的相关扩张；同argv缺input不交材料；旧法没有新preflight，不制造旧法应红。
- **RED 证据**：N/A — 理由：纯文档方法无新增运行行为；风险为派发者误把安装可用当作业务完成；客观替代为独立逐步文档审查和真实业务流程复放，断言材料派发者拒绝缺input后的相关扩张；替代当前未执行，验收限制为本项目材料业务，不证任意外部项目/历史首派。
- **GREEN 判定器**：ORACLE-ROUTE-019；独立者按验收1核本轮业务增量、接收侧内容、缺件停扩与恢复/重复安全；安装/旧报告/布尔不能过。
- **证据**：planned: quality/evidence/build-code/P16/preflight-business-result.md及真实capture返回ref；提供者为本writer/独立测试与接收者，首派前取得；当前产品面未执行。无测试变更请求。
- **覆盖上限**：只证WorkflowHub真实材料业务与本轮派发控制，不证任意目标项目/发布启用、历史首派已预检、所有长期运行能力。
- **停止 / 恢复**：原输入或授权缺失只停依赖路径，按P15原分诊回正确提供者；同一非法请求零重试，真实条件改变再回原命令；其它安全工作继续，质量未判不写pass。
- **完成**：前置（不作完成条件）：结构/就绪和capture可读；完成条件（只写效果）：AC-ROUTE-019独立正反业务、内容接收与真实派发/停扩原件齐备。未执行incomplete，外部不可用unavailable并给原owner/恢复。

### 任务 2：执行者从新家读完整八步并实际交出单元结果

为什么做：步骤本来指run-phase，实际全文却留在旧根，执行者仍须拼规则。
交付什么：宿主保阶段职责，run-phase拥有完整八步与收尾，真实消费者能交当前结果。
不做什么：不换步骤身份、不弱oracle、不用文档改写掩盖第一任务未完成。
前置：任务一功能首判，P3/P15真实全件、冻结源和匹配before已保留。
怎么做：首读两文件完整当前字节与测试共享reader；首改run-phase反指旧根的职责句。
怎么验收：同输入两个隔离完整执行、八锚公开整文读取及两合同九组/原负控。
证据：原句迁移表、真实diff/测试/发现处置、原before/after与独立判词。
下游（含何时停）：交执行者与最终汇合；冻约冲突回独立原owner，保缺面不冒完整。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P9、CARD-P11；N-010/N-013/N-014；包九搬迁及包十一最终决定、原用户seq753/1808/2810、用户2404/2640；FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-020。全文新家、真实完整执行与原语义保全。
- **输入**：T001功能原件；P3/T001、P15/T001、P15/T002当前全件；before取全部前写实际交回后/P16首次改动前完整匹配组；after取本阶段最终匹配组。独立owner给原两合同九组批准读位及不可改段；真实旧P6卡只读、b90同主体和表列三处测试隔离写映射由组织者实施前提供。
- **文件 / 符号**：`workflows/build-code/SKILL.md`、`skills/run-phase/SKILL.md`、`tests/contract/ui-stage-build-code.test.mjs`的fixture/stepSection/checkBuildCodeUi、`tests/contract/auto-recovery.test.mjs`的sources/方法切片；两个现方法无导出符号，N/A — 正文。公开loader只读skillFileFor/declaredSkillRef/cardSkillRef/readStepSkill。
- **动作**：先冻结真before和全部受锁段，冻结时只作本卡允许的读取/准备；具名独立owner实际批准本九组及必要shared fixture影响后，才在获批分支采同原断言目标RED并由同writer同组迁二至九步/读法/第七步补充；按上文输入/首动作/产物/位置与读者/做错信号/恢复下一动作六件整理，补开篇三行/第二节分支、具源去重与禁误并行；根留阶段职责/一跳导航，完整双侧输出、成本与三件独立读回；最后以最终方法复验受影响AC019，修复回原writer。
- **输出 / 失败**：完整新家、原句→落点/有源退役映射、当前真实diff/测试原件/发现处置与独立消费；空锚/漏产物/只读者成writer/消原失败均拒认。
- **边界 / 禁止改动**：steps.json及skill-deps.yaml、runtime/CLI、其它受保护合同、历史原件/旧任务/flows/small不改；两测试当前冻结，只有具名独立owner实际批准后的本九组及必要shared fixture/mutation读取影响才可改；超范围读位needs_human，未批不迁该支。原assert、负控、998614bd基线、尺寸、权限、六动作顺序和整步约束不删弱。
- **依赖**：T001
- **测试层级 / 技能**：主技能backend-testing；声明读取、合同/变异负控、完整方法消费与独立语义面。含.mjs测试写入的混合任务，G-2不适用；UI规则保全但不驱动页面，浏览器/数据库/新服务不适用。
- **场景 / 夹具或服务**：同一真实P6输入、各版匹配方法组及同b90业务主体、表列三处测试隔离写映射；两方实际diff、测试、失败处置，旧任务只读；九组正常/删尺寸/自签/删差异/删可访问名/删无横滚/同因顺序与原负控全部保；各自临时副本由现owner等待终态后finally回收，业务原件保留。
- **RED/GREEN 门禁命令**：pnpm exec vitest run tests/contract/ui-stage-build-code.test.mjs -t '第 6 步按 1440×900 与 390×844 固定环境截图并记用户接受的偏差$'
- **预期退出码**：RED nonzero; GREEN 0；须在正确runner/依赖下到同一目标断言；全两文件另按实际退出与逐case前后差异记录旧冲突，不要求整文件0或改断言消红。
- **RED 目标失败**：ORACLE-ROUTE-020；完整UI/恢复方法未在声明新家，独立批准读取下原语义断言实际失败；不是导入、空suite、路径报错或旧clone红数。
- **GREEN 判定器**：ORACLE-ROUTE-020；同原断言/负控仍拒错，现caller读取新家完整方法，两侧完整执行产物及独立判词保角色/义务/恢复；只词命中或退出0不能过。
- **证据**：当前375仅整文读取非产品RED；planned: quality/evidence/build-code/P16/full-method-comparison.md与真实目标RED/GREEN捕获、九组TCR/独立owner原件；当前目标RED unavailable — 设计未实施/未改测试，实施前由独立owner取得，不能冒已跑。
- **覆盖上限**：只说明本阶段匹配多文件组与具源单元样本，不证明旧任务已修、单文件因果、全任务累计效果或所有未来Phase；受锁原段为具名表达例外，不删条件换短。
- **停止 / 恢复**：真实新家缺块/重复、版本供件不配、缺实际产物回P16writer补；测试整步字节冲突超九组即停该hunk回独立原合同owner明确裁决，不新建镜像baseline/accepted_risk；原失败保留，安全功能面继续。
- **完成**：前置（不作完成条件）：八锚/结构/相关合同可读；完成条件（只写效果）：AC-ROUTE-020完整迁移、真实当前单元输出、匹配全文前后消费、独立判词及原负控齐备。未执行incomplete，外部不可用unavailable并给原owner和恢复。

## 下一消费者拿什么继续？

P16下一位真实执行者先读本卡与P3/P15当次交回，再核当前完整两方法。
本阶段交回两项分别首判的原件、实际live材料、源到新家映射、九组窄TCR、
两侧完整输出、当前合同失败/限制与原writer归属，不只发目录。
阶段十九在最终装配读这些原件，只做需最终组合才能判的复核和必要未闭环case。
原句尚未迁、版本不配或业务没跑仍由本阶段原writer修，不能转给末段代首判。

## 派发预算

设计由phase-p16-author同一父上下文完成研究、取舍和落卡。
独立testplan核实际接缝；卡与真实索引行可读后，另派一次同源冷读/对抗审查，
同一审查实例另交首卡回读原答，两份输出互不代替。
发现由本作者修，原审查者仅对原finding定向核，不开新正常审查轮次。
异源按本次真实配置组原件记录可用性；同族只作补充，失败和未定覆盖不冒通过，不因改卡追源指纹签。
执行期按内核七步流程：上下文、调研、设计由已交输入承接，不重做；
开发产出，独立测试与审查在实现就绪后可并行，发现回同writer，受影响原测试者复测。
两侧方法执行是效果测试，不冒两轮审查；共享文件写串行，独立只读研究可并行。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=1d349a37f7e2254c52dcb5c193041d9a23c6aa434cb9aaa457de462b66f58c61
- **依赖**：P3、P15
- **消费者**：未来build-code阶段派发者与run-phase执行者、P19最终汇合
- **gate_cmd**：node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md
- **oracle**：ORACLE-ROUTE-019、ORACLE-ROUTE-020
- **evidence_path**：planned: `quality/evidence/build-code/P16/preflight-business-result.md`
- **STOP**：只停缺真实供件、授权、当前新家或冻结合同相容的具体路径，回原提供者/P16writer/独立oracle owner恢复；保原错误与其它安全工作，不把质量缺口当全任务停机。
- **覆盖 AC**：AC-ROUTE-019、AC-ROUTE-020
- **Done**：前置（不作完成条件）：结构、就绪、读取和相关合同捕获可读。完成条件（只写效果）：AC-ROUTE-019=incomplete，未来独立测试者按本卡验收1取真实业务/缺件/接收/派发原件；AC-ROUTE-020=incomplete，未来独立测试者按验收2取完整迁移及两方完整输出和判词。当前产品均未实施或执行，不宣称通过；外部缺件unavailable须给具名原因/提供者/恢复条件，阶段十九不代本卡首判。
