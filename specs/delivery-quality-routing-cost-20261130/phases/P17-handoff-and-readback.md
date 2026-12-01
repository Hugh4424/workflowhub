# Phase P17 — 下一位从当前真交接拿到材料并继续工作

<a id="phase-P17"></a>

## 哪些节必须写，哪些可以省？

本卡写给未来实施父代理、独立测试者和接收交接的新会话。
本卡仅设计，正文必要节均为written；业务消费与实施未执行，保持incomplete。
所有未来证据以planned:标明，不把计划路径当已交原件。
本卡不是末验收；最终字节装配归阶段十九，本卡自己首次判真实交接。
页面、路由、样式、数据库迁移、在线模型与发布启用不适用：仅改两份Markdown。
精确路径、命令、表格与冻结整行不按80字拆断，机器标签保原词。

## 本 Phase 服务哪些需求与意图？

真实日志包十一没有旧模板所称的包行四列表，按其真实标题和原句读源。
不编包行号，不造ADR或用户编号；机器追踪集中在卡末。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md#工作包-11产物技能重写`及恢复004原用户seq753/1808 | 现在 14 份核心技能是按「机器能检查」写的，agent 把字段填满就交差，每次执行丢三落四，然后靠事后检查补；真问题是技能没告诉 agent「这一步做完长什么样、做错了会看到什么」；要把这 14 份按「读者读完能照着走完」重写，每一步有完成状态和失败信号，再用两个子代理分别跑旧版和新版对比，确认新版不再跳步、不再靠猜，然后直接替换旧文件，不并存。 |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | `decision-log.md#工作包-10核心流程技能重写`及恢复001原题2397/真答2404 | 现在五支单元执行技能各按自己的节奏走，同一件事在一个包里被做三遍——调研重查、方案重比、审查重读全文；真问题是这些技能把「补细节」做成了「重做决策」，一个包要一个小时；要让五支技能统一按三条提速，各自再去掉一处重复阅读，且不为了快而砍掉判断质量。 |

原句逐字取当前日志需求索引；两意图逐字引用任务根quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md第44/75行。
它们是保原义引用，历史14份不成为新范围帽；本卡只承接stage-handoff，意图正本仍在原件。
前者在本卡只承接交接全文；其他产物方法由已采纳各Phase承接。
N-013在本卡仅承接包十一同输入完整对照中猜测/跳步的原观察口径，及作者减少重复、同异源并行的执行方式。
stage-handoff是产物技能，不承担五支单元执行技能的提速改造，不把本卡首判冒整条N-013完成。
五支方法改造仍归各原Phase，本卡不增加该需求的另一套AC或评分。
输出统一三件的规则仍由共用内核承载；stage-handoff是产物技能，不新加单元卡格式。

## 设计必须逐条有源（唯一判据）

本卡沿模板同名节，逐项答删除测试；宪法和原则只约束，不冒需求来源。

| 本卡产出 | 对应原需与决定 | 删后损失 | 结论 |
| --- | --- | --- | --- |
| 同一方法内完整发布与接手顺序 | N-010；包十一最终D-1至D-4；原用户753/1808 | 接手者仍跨节拼，找不到第一步/失败恢复 | 保留 |
| 全文语义保全与同输入完整消费 | N-010；原用户1808；包十一前八行保护修订 | 只有短句，原权限/否定和读回效果可能丢失 | 保留 |
| 术语表本条旧行号改实际节锚 | N-010；原包设计436—444仅登记；本轮context023边界45及索引P17行分配未来writer | 重排后人读交接指向错误段 | 保留 |
| 新发布器/固定current副本/新schema | 无 | 原链已能create-only发布，没有原需损失 | 删除，不进写集 |

P001/P003使意图回原件；P004/P010使“只声明路径”必不通过。
P007保本次原件；P008使第五行真有接手者消费；P009不为配额造单元。
P011沿唯一验收二十一；P012已读阶段十四契约；P013分开新增和旧不支持。
P014逐处保全；P015把接口不足和缺源如实交回，不冒通过。
F5不加门；F8复用原安全链；F10不用生成器代实际消费；F11只停缺源判断。

## 这一 Phase 交出什么？

新会话能从本次实际交接路径打开完整字节，定位当前对象、缺件和授权内下一步。
同一writer在本卡交原方法全文中文整序与真实发布、返回读回、独立接手消费。
为什么这条能解决：原问题是步骤与判断分散，合在同一动作旁才能防漏读和抢报完成。
对应原问题与功能需求：包十一产物技能重写，功能需求二十、二十三。
残余与未闭环：现发布链不能发布前原子绑定分配路径，保真实上限与原owner。

改前已有七步、十三块、七状态、复盘七项与唯一create-only工具。
首改在冻结前八行之后补读者/用途/首动作和发布、接手分支表。
随后重排完整正文，每步就地给“做完、做错、接下来”。
改后仍在原路径，输入、权限、失败与副作用不改；旧方法只留历史对照，不并存方法。

选一张完整任务，因为发布、读回与全文写法共享验收二十一和同一接手者。
只交写法或路径不能独立展示结果，不按实现/测试横拆。

三个候选的取舍：

| 候选 | 何时适用 | 本次不选或选择的原因 |
| --- | --- | --- |
| 只拆长句 | 原文顺序已可执行 | 本文仍需跨节拼源、发布、读回，因此被否 |
| 拆写法和发布两张任务 | 两个结果有独立消费者与判据 | 本文共享同一真实交接对象，拆后各不完整，因此合并 |
| 同作者原地重排全文并验实际传输 | 当前源与原发布能力可重用 | 选中；两份MD增量、一个结果、原链和错误保留 |

具体并删：原步骤3/4/6/7中旧件不冒本次成功的同义重述，在发布/回读下留一处原义，相关分支仍就地指回。
原结束节指四workflow的旧提交行号删掉，改用下表当前真实入口和保存句定位；caller文件不写。
这些是保存该方法实际返回值的caller，不是都直接写appendRecord；不能用筛到空字符串断言caller不存在。

| 原caller | 当前可定位原文与实际职责 |
| --- | --- |
| workflows/make-decision/SKILL.md | 安全写入与收口：句首“改动前用工作区/范围核对工具确认目标”；同段“交接使用”stage-handoff并报告实际不可变绝对路径，当前461行 |
| workflows/build-plan/SKILL.md | 收口与安全：句首“当前材料决定工作内容”；同段“主会话执行”stage-handoff保存交接并报告实际返回路径，当前357行 |
| workflows/build-prd/SKILL.md | 安全写入与收口：句首“对目标材料先核工作区和写集”；同段“主会话按”stage-handoff保存并报告返回路径，当前82行 |
| workflows/build-code/SKILL.md | 先读“最后-phase终末承接”：当前342/344行由final-report承担默认关闭记录，仅另有用户请求时用人读handoff；旧步骤12的265行报告实际不可变路径，不能恢复默认handoff |

上述行位只帮助本次读源，未来按实际标题和句首重定位；不继承8abae809旧行号。
保留全部节标题与实质，不把保标题变成空壳；零副作用/no-op删除须逐句说明保义去向。

主要风险是把现普通appendRecord写证据误当stage交接发布，或重排删掉权限边界。
替代走法是保原方法，局部恢复本次坏hunk再重排；代价是仍须跨节拼且要重做受影响消费。
另建发布器、预留序号或整文件checkout会扩面或覆前写者，不采用。

## 为什么现在做，依据是什么？

唯一标准在当前spec的验收二十一；本卡不复制或改写其通过/失败正文。
真实来源是包十一research/design/handoff及完整原会话恢复原句。
旧行数帽、计数门和卡指纹已退出，不继承其1560等目标作为验收。

已有什么：`skills/stage-handoff/SKILL.md`已有完整内容合同，直接复用。
缺什么：真实动作顺序与接手者使用在长句内，不能靠路径或exit0判断交付。
为何不新建：原safe-write已有create-only分配、断言与磁盘预算，改方法即可。
推翻条件：若开工当前字节已按本卡走通，不伪旧红；保本来通过并缩减无效改动。

原件目录为任务根`quality/evidence/decision-maker/p11/`的research/design/handoff/card-human。
完整原需恢复为`quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json`。
提速原题与真答为同目录`2026-11-30-001-n013-question-and-reply.json`。
父PRD读`specs/archive/delivery-quality-reform-20261121/prd.md`任务七及其路由域原案。
正式背景018、context023只导航，不替原话、独立质量或业务产物。
调研原件为`quality/evidence/build-plan/phase-design/P17/2026-11-30-002-p17-source-research.md`。

## 开始前读什么？

先读当前源，再读前写者交回的完整字节，不以设计卡冒未来已实施。

1. `AGENTS.md`、`CONSTITUTION.md`、`constitution-checklist.md`、全部原则及命中正文。
2. `docs/standard-workflow.md`、`docs/delivery-closeout-charter.md`与验收、接口、后端规则。
3. 当前日志包十一、当前spec验收二十一、真实`phases/index.md`和阶段三、六、十四卡。
4. `skills/stage-handoff/SKILL.md`全文、`skills/stage-reflection/SKILL.md`全文、`GLOSSARY.md`当前全文。
5. `runtime/interface/safe-write.mjs`的controlledPublish/assertHandoffPublish/appendRecord；`runtime/task/task-handle.mjs`的openTask/appendRecord/readRecordBytes；`runtime/task/task-store.mjs`的readStageReflection/assertStageHandoffPublish。
6. `skills/backend-testing/SKILL.md#自动作业与对外传输`、material-writing、WR001及原作者方法。
7. 两份closeout-guide与后续016-historical-reflection-consumption，后者收窄旧指南绝对排除历史说法。
8. 本卡独立输入清单及相关具名测试全文；没有读取不能凭上游摘要称签名不变。

### 开工就绪表

未来实施父代理只在前写者交回后执行；当前本卡必须由官方require_readiness检查。
planned证据未产生，不能当已跑；人判未知只停相关写/验收面，不冻结当前设计。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `node --version` | 0 | planned:quality/tests/P17-node-readiness.json | 机器 | P17实施父代理 |
| `git rev-parse --show-toplevel` | 0 | planned:quality/tests/P17-worktree-readiness.json | 机器 | P17实施父代理 |
| 人工核对前写者交回完整方法、术语与真实试跑输入 | 未核实 | planned:quality/evidence/build-code/P17/input-readback.md | 人 | P17实施父代理；缺P3导航回P3，缺P6术语回P6，缺P14供件回P14 |

## 每个文件由谁改，先做什么？

未来P17实施父代理是本卡唯一生产文档writer，测试和审查只读。
完整写集只在索引本行，卡头用同集摘要；这里逐文件说明职责，不重列写集表。

`skills/stage-handoff/SKILL.md`由本writer原地重排完整正文。
保“方法”“信息来源”“回读结果”“结束条件与边界”等现锚及各自范围可发现。
首读符号是safe-write的appendRecord/controlledPublish和store的assertStageHandoffPublish。
先核其真实返回和错误，再在原方法前八行后补分支，禁止在冻结块前插字。

`GLOSSARY.md`仅改人读交接条目中stage-handoff的旧行号指针为实际“方法”节锚。
同文件串行顺序为P6→P14→P17；P14先交其反思条目当前字节，P17再接本条。
原make-decision包十一当时只登记、不改GLOSSARY；不改写该历史决定。
本轮build-plan的context023边界45与当前索引P17行，将未来该条修正分配给P17 writer。
这是本计划职责分配，不冒已获最终计划确认或当前生产实施授权。
P17改前重读全件并保P6/P14其它条目；冲突回原writer和实施派发者定序。

P3先供通用`pointer-index.md`真实交接方法概念及规则入口。
讲规则的引用改为其实际概念，办事入口、模板、脚本保原路径；索引未交只停替换。

| 改前外部引用位置/用途 | 改后去向；不改其原义 |
| --- | --- |
| material-writing方法前置、写完自检两处标准导航 | 见指针索引：材料写作形状；P3现表指其唯一标准，实际打开并找到自检动作 |
| spec-specify的Q01–Q13/WR001两处标准导航 | 见指针索引：技能写作规范；逐字核P3概念名并直达原规范，不抄第二份 |
| docs/standard-workflow默认安全收口两处 | 保真实办事入口路径及用途，须到该文件执行默认收口/确认；不伪映射到不涵盖此规则的概念 |
| workflows/build-code终末final-report、三角色来源、往返读取 | 保实际流程入口和当前合同用途，不恢复默认handoff、不复制三角色规则 |
| safe-write appendRecord、图命令、Git对象命令、真实材料/原件 | 保要执行或读取的实物路径与签名，不用概念替掉可执行入口 |
| 同仓方法依赖末节两份文件 | 保搬运所需实物文件依赖；讲标准的正文只用上列概念导航，不在末节重复规则正文 |

实施writer按首改前完整before逐项列全真实外部引用；上表是分类与现命中，不以例子代全量。
在同一语义保全原件记录每项原引用→保路径/实际概念→原权威原节→独立consumer实际读到的首动作。
独立测试者逐项打开P3当时真实概念落点；仍直链重复讲规则、概念缺失/不可读或误改办事入口均未完成。
这是原D-6与完整方法保全的具体读法，不新增AC、计数器、评分或机器门。
P14已定义P14/T003供完整反思方法、七项及同账行读法，本卡接其契约不代首次反思验收。
未来改后方法/产物是实施开始条件，不是现在写设计的前置许可。

只读保护为safe-write、TaskHandle、task-store、原workflow/caller、原测试及历史事实。
2026-12-01实际read已核：TaskHandle appendRecord({dir,slug,ext,bytes})无assertion；
safe-write appendRecord(dir,slug,ext,bytes,options)读options.assertion与performWrite。
store七项和pointer字段本卡逐字消费，声明不等于行为通过。
`flows/small`字节与同输入内部结果保持；本卡不改共享运行逻辑或轻档内部规则。
本卡不改spec/DL/index、代码、测试、账本、事实或新的公共CLI。
当前设计唯一repo写范围只是本卡，正式生产文档改动仍要等全计划真实确认与实施授权。

### 完整正文怎样按动作重排？

步骤一，冻结前八行原位保留，块后说明谁读、用途、第一动作。
紧接两分支入口：阶段末发布进步骤一至六；接手从方法步骤七读实际路径。
“方法”保现七步编号，用子段拆每步而非增第八public流程。

步骤二，确定当前task、stage和范围，读取post当前材料与事实。
源缺则披露具体错误；下游未产生记not_applicable，应有却不可读不冒不适用。
阶段状态仍七值，保build-code成功前置、真实确认及质量缺口不能变第八状态。

步骤三，把发布前核读放在写正文之前，保存当前task唯一原检查输出并实际打开。
已有命令只引原件，失败观察也保留；检查保存失败不能说原件已产生。
原13内容块和四类source就在本步附近，完成后才能组织实际正文。

步骤四，由stage owner在获准范围做文档图增量步骤，再读真实回执。
命令仍为graphify update . --no-cluster；图只帮助检索，不证明Doc完整。
updated以真实payload字节变化判，sidecar/exit0可为unchanged；无权限/服务保真实失败。
回执仍用knowledge-graph-handoff的原对象、原appendRecord及返回路径。
保payload_paths、sidecar_paths、HANDOFF_GRAPH_RECEIPT_MISSING与“不重跑代码图”。
只在有许可时真更新，不把当前只读query或旧图冒新图成功。

步骤五，按原stage-reflection顺序在真实stage末取七项和同笔成本，不在Phase提前record。
历史同任务unit确影响本轮可具源引用；写明来源时点/实际影响，不造新stage单元。
完整成本来自已发布同stage账行；活动分钟、命令数、外部等待同列同值。
五个会话读数和缺报原样引原owner，缺数不补零、不从materialBytes猜token。
在无记录形旁就地披露现runtime边界：record_refs为空会使assertStageHandoffPublish以STAGE_REFLECTION_MISSING拒发。
保无记录形原文，不补造单元或放宽断言；保原错/未发布，交原stage owner恢复真实来源，仅停该发布。

步骤六，沿下述现安全链实际发布，再只读确认返回的完整字节和task/stage。
不可变正文不回填写后结果；实际路径/读回失败进下一普通记录，保旧件和原错。
冻结最终bytes之前，正文只引已经发生且合格的使用者动作；没有就如实incomplete/待执行并写原owner与恢复条件，不预填本次reader将来的动作。
发布后独立reader才实际续做；由不同于该reader的记录者在既有readback原件引用其真实动作证据，不回改handoff或为补这一行再发布。
独立测试者分开读发布时正文的真实当时状态、发布后reader原答和另一记录者的引用；后者不倒填为发布前已发生。

步骤七，接手者依明确绝对ref只读；只有task入口则从当前facts定位stage再选同stage原件。
最新名字不证明新鲜；读到当前对象才继续，旧固定名只读，不拿旧聊天补答案。
带Git对象时先cat-file再show同对象及相对行位，不用当前worktree顶替。
最后给当前已做/未做/谁补/从哪续，独立执行一个授权内无生产副作用动作。

### 十三块与原义怎样保全？

原句逐条映射原段→新落点，保条件、量词、否定、权限、副作用和次序。
下表是本卡编辑责任，不是新检查器；所有原句都要进保全记录，不能只留例子。
实施父代理唯一产出planned:quality/evidence/build-code/P17/semantic-preservation.md，普通appendRecord保存并报实际返回ref。
该原件含每条before原句→after实际落点、条件/量词/否定/权限/副作用保全及上列规则引用映射；不造新格式或计数门。
实现就绪、两作者派发之前交独立方法测试者；后者逐句打开前后全文与权威原源读回，观察件只引用本原件，不复制或代writer补填。
漏句、弱化条件、误改规则/办事引用或原件不可读，只能保该面incomplete，修受影响hunk后原独立者定向核。

| 原内容与约束 | 本卡落点与不可弱化条件 |
| --- | --- |
| 任务身份、背景与目标 | 发布步骤一；不猜task/stage，旧任务只读 |
| 当前阶段与进度 | 发布步骤二；not-started/in-progress/succeeded/failed/blocked/unverified/abandoned；非法原值保错，不反写状态 |
| 重要决策、核心方案 | 正文来源；只引原决定，写实改/故意不改及理由/风险，diff差异保处置 |
| 踩过的坑、重要参考调研 | 原来源；未知或截断unknown，不复制历史整报告 |
| 关键事实与数据状态 | 四类：真实验过/只是缺件/没有做/下一步；确无写无，缺件不冒无 |
| 成功与失败边界 | user case原件及覆盖；独立真实使用者动作放本块末，被具名使用者不在写者集合，记录者不得同时是该使用者；不额外禁止记录者属于写者集合 |
| 未决项与风险 | 原owner、影响、恢复；风险承接人署名只取真实原答，不造accepted_risk |
| 下一步动作 | 用户独占四类给推荐/理由/不答后果；代理授权内动作自己继续，不推用户 |
| 待读文件清单 | 只列已存在可读实物；冻结对象用commit:path、对象id和相对行位及原确认ref |
| 可自行判断与必须问用户的边界 | 接手不重问持续授权；方向/计划按上游合同，最终close一次范围确认；读取本身不授权删除 |
| 四类外独立第五行 | 阶段复盘｜晋升：…｜驳回：…｜未执行：…｜记录…；全角分隔符及有/无记录、部分形保留 |
| 七项与成本 | record_refs/cost_ref/promoted/dismissed/not_executed/readings_changed/next_action；缺项不发布，下一步引同晋升落点，成本同账行 |
| 图回执与回读结果 | 原绝对ref与sha消费图回执；正文验收不用hash冒质量；缺四类incomplete，非法状态/不存在不可读路径为真实failed |

原“方法”“交接文档图回执”“信息来源”“回读结果”“结束条件与边界”标题保字面。
“交接必须写明什么”“交接首段、复盘消费与成本读数”保持可发现，不删其条件。
前八行整块不移，特别第八行“收口内部”“单独读取”“必需消费者”原位原字节。
第五行的无记录形和部分形、每类超五条转原明细的原规则保留，不转成人工质量配额。
十三块是内容合同，缺标题不自动判缺陷；四类义务仍逐类独立，不增校验器。
复杂build-code终末默认final-report；另有明确人读续接请求才发布，不因本卡自动发。
缺交接不冻结同task修复；机器GREEN不冒人接受、发布启用或物理交付。

### 实际安全写入与返回路径怎样消费？

普通证据用认证openTask的appendRecord/captureCommand；交接复用原低层发布链。
当前task.appendRecord没有assertion参数，不发明新参数。
每版隔离作者在该root兼任原隔离stage owner与唯一pointer写主；父代理在派发表明确其同一上下文及该root原p9授权。
先在该同一进程内定最终全文bytes并计算SHA，再由该写主准备同一原p9 JSON，不另派拿不到内存字节的写者。
两位隔离作者均不是生产MD实施writer；真实当前taskRoot的pointer权限不随此派发授予。
用原writeRecordAtomic写handoff_sha256=本位最终bytes的SHA，真实fifth_line_ref、
cost_line_ref=原账行、spec_analyze_ref=本位隔离源的同stage行；写后原五字段读回。
本位原逻辑handoff_path沿原源已知值，明确尚非allocated文件名；不创造占位名或猜序号。
仅核到此前五字段与正文/真实来源对应后，实际stage owner才取得assertStageHandoffPublish。
原pointer准备失败保原错误，不能跳到“返回后再改”或让测试者口头补步骤。
旧方法未要求/不能完成该准备就另记真实不支持，不伪旧版目标RED。
正向发布只取原stage owner已核实可满足当前断言的源：真实七项/27列账/可执行晋升落点，且原逻辑path未占用或与本位字节一致。
若原pointer已绑定已发布旧件，再发不同bytes会HANDOFF_POINTER_MISMATCH；同bytes则HANDOFF_ALREADY_PUBLISHED。
该再次发布分支按当前接口真实不支持/拒发记录，不猜新名、不改为虚构缺失path、不删旧件或另造placeholder解锁。
缺可用正向源只停成功分支，回原stage owner供真实合法输入；不把断言可过等同完整人读消费可过。
再调用safe-write appendRecord(handoffDir,stage+'-handoff','md',bytes,{assertion,performWrite})。
performWrite复用createTaskDiskWriteExecutor({taskRoot})，不绕磁盘预算和目录保护。
handoffDir为本task既有真实quality/evidence/handoff，create-only，不再次write返回路径。
实际allocated filename只从返回的绝对string取，不猜UTC日/序号，不建固定current副本。

现store在发布前只核pointer.handoff_path前缀/既有字节，没有与allocator返回路径绑定。
原测试预填固定逻辑路径并不证明真正绑定；token只绑七项，不是分配文件身份。
发布返回后，由该隔离任务或真实stage的原pointer owner更新同一原p9 pointer为实际返回相对路径。
它用原writeRecordAtomic写原JSON，再读回五字段及返回文件同字节，不新建pointer或发布器。
这是发布后纠正与只读核对，不是原子绑定或发布前绑定，空窗与失败必须披露。
P17生产MD writer不获得代当前root改真实pointer/facts的权力。
若原owner没有合法写范围/原pointer缺件，本次绑定保持incomplete并交原owner恢复。
禁止为解决它预留序号、猜文件名、先写固定handoff副本或改代码绕断言。
已发布同字节不要再调用assertStageHandoffPublish，它会真实抛HANDOFF_ALREADY_PUBLISHED。
后检用实际返回路径和pointer只读核对，不能把二次断言拒绝误判首次未发布。

### 三个传输问题由谁实际回答？

独立reader从完整原始输入、原capture、真实返回件与自己收到的字节回答。
一，当前交付什么：完整本次交接、task/stage、已做未做和真实首判，而不是作者宣称。
二，接收方怎样拿到：报告实际绝对ref、完整读取动作、收到的字节和实际续做原件。
三，哪里权限/副作用/未执行：定位原授权、写入目标、失败/待答/未做与恢复owner。

同时按backend-testing原三问逐段答分诊、实际处理、发布、原使用方读回的证到/未证到。
拒绝的坏输入给准确身份及哪段前拒绝；接收侧自己记收到/未收到或unknown。
发送侧exit0/calls0/blocked_before_dispatch不作接收证明。
文档编辑本身无无人触发、无外网发送；演练有持久写入，须实际发布和不同producer读回。
图更新若会出网须读原授权，未授权记unavailable；不伪接收侧证据。

### 真实供件由谁在何时交？

下表是未来实施的供件合同；当前探针只证明原件可读和已知缺口，不签业务通过。

| 实物与当前已核范围 | 提供者、接收者及最晚消费点 | 缺件影响与恢复 |
| --- | --- | --- |
| 本任务已结束make-decision的facts.jsonl第1行、main-agent-cost.md第3行、reflection/unit-packages.md、unit-review-flow.md、p9/make-decision-handoff.json、human-confirmations/2026-11-30-final-decision-confirm.md、当时当前材料与实际handoff | 原stage owner lead供只读原件；P17未来独立方法测试者在首改前实际打开并核来源；不要求owner事后补历史 | 434/435只读原件已证七项/账可读，但成本窗口incomplete、预算未报、unit晚于until、promoted无可执行落点；全部保缺口，不能称完整stage质量/成本通过 |
| 同task make-decision实际返回handoff | 原stage owner供已存在2026-11-30-001-make-decision-handoff.md；reader按原件而非固定名读 | 原pointer仍指缺失固定名，旧正文与真实最终确认不一致；作陈旧陈述/错pointer对照，不当这次新发布或最新事实 |
| hardening历史facts与归档材料 | P17实施父代理供源路径，测试者在隔离负控前读 | 两stage反思null、根成本/reflection/p9缺件；仅作真实拒绝输入，不补造可发布历史 |
| P3完整通用索引、P6→P14术语全件、P14最终反思方法 | 对应原Phase唯一writer交回，P17实施父代理首改前重读；期限=本卡首次替换前 | 只停依赖缺物的替换；回原writer交实际可读当前字节，其他安全设计继续 |
| 完整before/after与同真源逻辑映射、原接口及caller全文 | P17实施父代理供，独立测试者派两隔离作者前消费；期限=首次对照派发前 | 不可比就写该面未证明，不以当前HEAD旧blob补前写后基线 |
| 同stage完整成功源：可执行晋升落点、真实七项/unit、完整27列同stage账与原pointer满足现断言、当前材料/原确认 | 原stage owner供，P17实施父代理组织；独立测试者在正向双作者派发前逐项实读，期限=该派发前且Phase交回前 | 当前未交齐完整成功源；现make-decision promoted无落点只降级，不当全正例。缺件只停完整成功分支并列原owner/恢复，不合成历史或当前末账 |
| 每版发布前检查、真实返回业务件、写后只读与接手动作 | 每版隔离作者产检查/发布；原隔离pointer owner纠正；独立reader实际取件；期限=本Phase交回前 | 发布/绑定/读取任一失败只报告真实到达段，保原错误和已发布字节，回具名原owner恢复 |

本次实际探针为任务根quality/tests/2026-11-30-434-p17-ended-stage-unit-readiness.output，
及同目录435-p17-ended-stage-cost-read.output；均需同名json回执一起消费。
账第3行是历史make-decision读数，不是当前build-plan或未来演练成本。
原unit里的实施完成声称只作原文，不能把它升级为本Task生产已实施。
该底座只作降级来源核读/有缺口发布尝试；保非succeeded陈述及实际原错，不能作完整方法发布/续做成功正例。
完整成功源按上表由原stage owner在未来原权限中供件；当前仍未取得，不令新unit成为当前设计前置。

隔离只复制本条必要输入字节及逻辑映射，绝不复制整树或改历史对象。
每版独立taskRoot按现Projects/project/tasks/task身份路径建立，根名清楚标演练。
精确根及创建授权由未来实施派发者在首派前逐个给，不借此卡现在预建；root身份校验不能成立时该面unavailable回派发者。
这些根仅承载有原来源映射的演练投影，不登记为真实业务任务/完成/成本，不向真任务树自动注册新事实。
保原task/stage来源、原ref、未做范围及全部成本/反思缺口；隔离目录不是新的真业务完成。
未来派发表逐个写出两版执行及必要负控的精确绝对隔离root、独占writer和允许写表。
每个root只物化现reader确需的task.json、原facts行、账行、真实unit与来源映射；
这些是原输入的演练投影，不登记为新发生事实，不向真任务提交成本/完成。
普通检查与readback原件在该root的quality/tests及原quality/evidence相应路径。
原pointer写主只改该root的quality/evidence/p9原同件JSON，先准备SHA再返回后纠path。
本位publish作者在quality/evidence/handoff只create-only一次正文及必要knowledge-graph-handoff回执。
真实低层拒发可自动append到该root的quality/evidence/closeout/external-writes，须预先列入允许表。
该内部bypass未走调用者performWrite是现能力上限，不借本卡改runtime；原码锁/临时件同root窄列。
直接只读store拒绝不经过低层时不期待bypass，更不能另造一条假旁路记录。
每个坏源/拒发切片用独立且显式授权的负控root，不破坏正例已发正文或原历史源；
没有负控范围/原owner权限只记该面unavailable，不能跑后补授权或改代码吞副作用。
图实际更新仅原stage owner已有获准文档范围；P17不因此扩写生产图，未更新保真实未执行及原因。
真实当前taskRoot的facts、账、pointer、最终handoff与生产repo全部禁止试跑写入。
未来实施父代理在派发时给上述精确root与允许写表，授权只到本Phase交回。
无此具体范围记unavailable回实施派发者补，不能拿“受控”二字当无限写权。
接手者的安全下一步固定为读取原源声明的待执行当前材料并运行只读身份/材料检查，
再在自己的接手原件写实际结果，不实施业务、不触发Git/close或新的stage结束。

## 这一 Phase 怎么验收？

验收二十一由本Phase非作者的独立方法测试者首次判，不交阶段十九补签。
唯一通过/失败标准仍在`specs/delivery-quality-routing-cost-20261130/spec.md#验收-21接手者从当前真交接续做`。
本卡采用只能人读的完整消费，机器命令只辅助兼容；当前全部业务未执行。

### 验收二十一：从完整交接实际定位并续做

- **怎么验**：独立方法测试者在全部前写者交回、P17首改前保存全文before及配套依赖，在本卡最后变更后保存最终全文after。两个空继承隔离作者各只拿同真源与一版完整方法，按所属全文实际走到可达结果，保十三块实际产物、原件和错误；只有真实发布者才取返回全文与接手动作，旧方法不支持时明示未发布及未执行，不补造旧能力。after必须真实发布，另一个未写方法/交接的reader独立实际拿after返回件并执行卡内无生产副作用下一步。沿`skills/stage-handoff/SKILL.md`及真实`runtime/interface/safe-write.mjs`，不只读改段或答步骤清单。
- **测试数据从哪来**：真实历史stage facts、当前材料、原命令/独立审查、真实单元和同stage账行；hardening根`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/execution-quality-build-code-hardening-20261119`缺七项/成本，固定作真实降级输入。已核本任务结束make-decision源只作降级：缺可执行晋升落点不冒完整正例；完整成功分支用供件表原stage owner另交、独立者已实读且满足发布和下一步原义的真实完整源，未取得前该分支incomplete。先现场读原facts、原unit、main-agent-cost和原pointer，缺一项不冒齐。源全部只读，P17实施父代理组织显式隔离重放，逻辑路径逐项映射并标原task/stage与演练身份；模拟usage/七项只能用于具名fixture接口负控，不能冒业务成功。数据规模是本条真实stage完整必要材料，不是任意文件数帽。
- **怎样算通过**：reader从收到的完整字节定位真实首读、首改、输入、成败与恢复，指出已做/未做/谁补/从哪续，并实际完成授权内下一动作；原状态、权限、全部语义和现冻结consumer保全；独立测试者按semantic-preservation原件逐句核原义与实际P3概念落点。after若必须靠无来源猜测或静默跳过必需动作才可达，即使最终取到件也不满足原完整消费；具名门拒/合法停点如实另列，不作静默跳步。指针仅存在、append外层exit0、旧handoff或作者自述都不能支持效果。原输入本来通过如实保留；新增能力旧方法不支持另验，不伪旧RED。对照的有限结论只覆盖实际两版/输入，判据唯一归`specs/delivery-quality-routing-cost-20261130/spec.md`验收二十一。
- **证据是哪一份**：planned:`quality/evidence/build-code/P17/handoff-comparison.md`为独立测试者的原观察件，引用两版全文与依赖映射、两版完整实际结果及真实存在的交接返回ref（旧不支持分支保未发布原错）、各capture原输出、实施writer的semantic-preservation实际返回ref、发布前已发生或待执行的使用者事实、发布后reader原答/动作及另一记录者的既有readback引用与下列负例；业务件仍各存唯一原件，不把它们复制进观察件。所有失败保原件。
- **谁判**：未来未参与实现的独立方法测试者；两隔离作者不互见版本/对方产物，独立reader不看作者意见后再补答案。未指派，指派人=P17未来实施父代理，时点=实现就绪后、该Phase交回前。判定直接回同一实施父代理。
- **什么条件停手**：缺真实成功源只停完整成功分支，回原stage owner补真实记录/账/指针或另一个合法完整源；缺权限零重试，保unavailable。无法取得可比before/配套依赖保基线未取得；错误绑定/读回回原pointer owner或原作者定向修，同判据只重验受影响面；不降标、不猜序号、不写当前任务stage-end事实。

根本没做：只写正文未发布，或发布后没人从返回ref读全文并续做——不通过。
原因是实际字节与接收方动作原件读不到，不用文件存在或口头已通知补。

### 哪些真实负例和恢复必须演示？

同真源作对照，一次只改变一个边界；旧源与旧失败只读，不删历史原件。

| 场景 | 独立观察与接收侧结果 | 原owner与恢复条件 |
| --- | --- | --- |
| 延迟送达 | 作者获返回而接手者尚未收到路径事件；独立reader先记自己的未收/unknown，不猜路径或伪ENOENT；原发布者用既有消息把实际返回ref送达后，reader再实际读回同件 | 原发布owner发真实完成事件；接手者以收到的同ref续接；若物理延迟可见无现能力则该面未观测，不新造消息平台 |
| 路径不存在/不可读 | reader实际打开失败，保绝对ref和原错；原记录检查为failed，不能取旧handoff顶 | 源提供者修权限/传输路径，权限拒绝零重试；条件恢复才同ref核 |
| 缺四类、成本或七项 | 缺四类incomplete；缺聚合/记录/cost_ref保STAGE_REFLECTION_MISSING/COST_LEDGER_MISSING或EMPTY，不发布 | 原stage owner在真stage末提供实际七项与真实账；不为试跑记当前真账 |
| 已存在/重复 | 同字节已发布触HANDOFF_ALREADY_PUBLISHED；原pointer已绑旧件时不同字节触HANDOFF_POINTER_MISMATCH，不分配新ref；分配碰撞才按EEXIST内部换号，序耗尽保RECORD_SEQUENCE_EXHAUSTED | 原owner保旧件/原pointer及原错；现接口不支持的再次发布incomplete，不删旧path/猜新名/改逻辑path绕过，完整正向源由原owner另供 |
| 无权/越界 | 受控接收边界记录有没有收到；无grant记unavailable，路径逃逸/symlink由原I/O拒绝；发送自述不能证没收到 | 授权者或原路径owner提供合法范围；不扩真实taskRoot/生产权限 |
| 混发错task/stage/旧交接 | 接手核真实身份、源时点和实际字节，拒当前续做；旧件保历史，状态不反写 | 原发布者给当前真正ref与来源，reader重做该面，不猜最新 |
| 发布前pointer准备失败 | 原owner按新全文准备SHA/真实字段失败，断言未开始或以原HANDOFF_POINTER_MISMATCH拒发；保原JSON和实际到达段，不靠返回后改倒补 | 同一隔离pointer owner在原范围修同件并读回，随后才正常断言；若无权限该面unavailable |
| 发布后pointer更新失败 | 保已发布字节和返回ref，pointer未绑记incomplete，不能二次assert/重发吞原结果 | 原pointer owner恢复其原JSON写权限后更新同一件并只读核对 |
| 图缺权限/服务或回执损坏 | 保unavailable/failed及原stderr；HANDOFF_GRAPH_RECEIPT_MISSING由接手者实际读取发现，不用旧图/sidecar冒更新 | 图stage owner恢复原许可/服务，真实更新回执可读后定向核，不重跑代码图 |

## 怎么验证？

本卡仅Markdown方法与指针，无新增runtime行为，采用G-2的具名文档替代。
风险是语义换序漏权限、误绑定返回路径或缺账冒完成；客观替代为真实完整发布/读回消费、
逐句原义保全、独立文档审查及最近既有接口合同，不能以G-2免目标断言。
若未来要改生产执行逻辑，退出本卡G-2，回原owner以真实代码目标断言另行设计。

定向合同按真实import选择runner，不自动安装、不全量测试：

1. `node --test tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-stage-publish-gate.test.mjs`保第八行、第五行、七项和现publish错误分支。
2. `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/knowledge-graph-stage-wiring.test.mjs -t "bounded graph handoff and close writes and reads"`保原图回执真实读取与缺件，不能证明已更新图。
3. `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/stage-closeout-step-contract.test.mjs tests/contract/unit-reflection-wiring.test.mjs`保上游词面/阶段收口调用；只在本次实际触及含义时跑。
4. `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P17-handoff-and-readback.md`只核本卡六件及指针，预期0，不签业务。

实际测试按原task.captureCommand保存argv/cwd/exit/signal/timeout/raw，再打开唯一原输出。
首次目标断言失败才称RED；导入/配置/缺环境失败另记；旧已绿保本来通过。
本卡不需要造目标RED，不能把其他未来Phase尚未覆盖的全计划缺项冒本卡产品RED。

before为全部前写真实交回之后、P17首次改动之前的完整方法与GLOSSARY字节。
after为本卡最终全部改动后的完整方法与匹配依赖；两侧给同真输入及其实际版本。
配套依赖包括P3通用索引、P14最终反思/成本读法、真实接口/当前workflow与必要材料。
不拿HEAD旧blob替代已发生前写的当前字节，不只保存改段。
两隔离作者各按所属完整方法走到真实结果；合法失败依该方法披露后续未执行，不补旧能力。
before若缺assertion/pointer准备而实拒，保完整实际正文（若已准备）、原错和未发布结果，不造返回ref。
同一真实输入的after必须实际发布并由独立reader用返回件续做；新增准备分支另判新版能力。
只有双方原有都支持的范围才比较方法效果；不能用旧接口不支持包装成表达更好的目标RED。
独立reader先直接读真正返回件及未发布原观察，再按实际可读卡内指针继续。
记录实际读到节、产物、猜测、跳步、无法自判处及范围；计数只观察、不设新数值门，但after有无源猜测/必需动作静默遗漏即未满足原完整消费，不能只看最终拿到文件。
不能取得可比条件时只报有限可用性，不称因果改善或长期提速。

再生scratch仅用现createTrackedTempDir，同一Node进程创建、消费、finally回收。
先核绝对根、task专属prefix和owner；活PID/换inode/symlink/未知残留不清。
真实返回handoff及原命令/失败是交付或原件，不随scratch清理；隔离数据保来源/身份标注。
失败不覆盖原件，清理失败另报且不洗掉业务失败。

## 每张任务卡怎么写？

### 任务 1：完整交接方法交出真实返回字节与接手动作

先读当前stage-handoff前八行及原safe-write/TaskHandle接缝，再接前写者真实版本。
第一处改动是冻结块后的分支入口；同一writer重排全文并只改术语表对应指针。
独立测试者随后在显式隔离边界让两作者各按所属完整方法走到实际结果；保旧版真实不支持/未发布原错，after必须留下真实交接与独立接手动作。

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P11；N-010/N-013；包十一最终D-1至D-4/D-6及前八行保护修订；FR-ROUTE-020、FR-ROUTE-023；AC-ROUTE-021。为什么这条能解决：原问题是发布与接手跨节拼、只有路径自述，故把完整方法和实际传输一并交付；CARD-P11只是真实原包卡别名，不造用户ID。
- **输入**：G-2文档无新行为；P3/T001通用索引、P6/T001术语当前字节、P14/T003完整反思与同账读法交回；完整before/after与匹配依赖、真实stage完整源或明确缺件、原发布/回读接口。未来供件不当当前设计缺项。
- **文件 / 符号**：`skills/stage-handoff/SKILL.md`全文与`GLOSSARY.md`人读交接指针；只读符号：appendRecord/controlledPublish/assertStageHandoffPublish/readStageReflection及TaskHandle现签名。
- **动作**：原地按本卡七步重排完整中文方法，冻结前八行、原锚、十三块与量词/否定/权限/副作用；接原断言及预算performWrite链，真实allocated路径由返回取得并只读全文；每版隔离作者兼该root原stage/pointer唯一owner，同进程准备/返回后更新原pointer；按本卡逐项收敛规则引用并交semantic-preservation原件，独立读者实际消费，不宣称原子绑定。
- **输出 / 失败**：完整最终方法与指针、可读原句/规则引用保全原件、两版完整执行的真实结果、实际发布者返回ref/原错误/独立接手动作（旧不支持时明示未发布，不造旧ref）；缺发布或接收、错task、旧件冒当前、漏成本七项、路径绑定未闭环均不能冒完成。
- **边界 / 禁止改动**：不改代码、原测试、schema、公共七类以外入口、历史、真实当前账/facts/pointer，不发设计unit，不发布本Task真正最终handoff，不提前确认计划或授权code。
- **依赖**：P3/T001、P6/T001、P14/T003；blocked_by来自真实导航/完整反思和同文件前写，不因编号相邻；P14后GLOSSARY才归本writer。
- **测试层级 / 技能**：主测试方法backend-testing的行为/事实/传输合同；文档完整消费、数据一致、原接口错误、必要回归及回滚；无页面/数据库/新网络服务，性能长期指标本卡未观测。
- **场景 / 夹具或服务**：G-2文档无新行为；同一真实stage完整供件，hardening真实缺成本/七项降级；隔离延迟可见/权限/已存在/混发/越界及图缺回执负例。纯fixture用量不冒业务；具体供件与期限见本卡验收节。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-stage-publish-gate.test.mjs`
- **预期退出码**：客观检查预期0；不执行RED，不宣称目标RED；替代未执行，结构接纳不等于GREEN、业务消费或本阶段完成。
- **RED 目标失败**：ORACLE-ROUTE-021；断言：独立接手者保留真实返回的完整交接字节和失败来源；坏ref不会发布成功或被旧件吞掉；这是独立完整文档审查/交接流程复放判定对象，不制造新代码RED。
- **RED 证据**：N/A — 理由：本卡纯文档无新增运行行为，仅原Markdown全文与指针；风险：接手者误把路径存在当作完整交付，或重排遗漏原权限与成本；客观替代：handoff流程复放与独立逐步文档审查，预期独立接手者保留实际字节和原错误，坏ref拒绝当前续做。
- **GREEN 判定器**：ORACLE-ROUTE-021；同命令预期0，另由独立reader按完整方法实拿返回件并定位首读/首改/输入/成败/恢复和授权边界，执行一个无生产副作用下一步，负例保真；不以原接口测试绿代完整效果。
- **证据**：planned:`quality/evidence/build-code/P17/handoff-comparison.md`、两版实际结果和真实存在的append返回业务ref（不支持时无ref）、原capture/readback与独立使用原答；替代未执行，当前incomplete。
- **覆盖上限**：仅实际版本/输入/隔离身份；不证真实当前build-code结束、用户接受、Git交付、图语义或发布前原子绑定；结构接纳不等于GREEN，异源未实际派出仍待补。
- **停止 / 恢复**：缺源回具名原stage owner，pointer返回后失败回原pointer owner；权限拒绝零重试，其余安全工作继续；原作者修本hunk，原reader定向复验；成本只真实stage末原主会话记一次。
- **完成**：前置（不作完成条件）：本卡结构/readiness与原合同可读；完成条件（只写效果）：本Phase首次独立判验收二十一，完整最终方法、逐句语义与规则索引保全原件、同输入两版完整执行实际结果、after真实交接及接手（旧不支持另列）、正反与恢复原件齐；缺件incomplete/外部不可用unavailable，不以目录/退出码/旧报告当交付。

## 派发预算

未来一位实施父代理独占文档写入，独立方法测试者组织两空继承作者和接手reader。
两个作者互不见对照，具源完整输入共用；接手reader取实际返回件，不能由作者代答。
当前设计卡成稿且索引行真实可读后，自派一同源冷读/对抗及同实例另一件首卡回读。
同源首次一次，实质finding回同作者修，原审者仅定向复验，不开第二正常全轮。
异源沿原070→025派发前0次原件保持待补，不换同家族名称或provider键伪造外部。
辅助补丁隔离33回归不证明当前host可用；不改host，不操作已handOff用户页面。
七步来源：`skills/phase-maker/SKILL.md#流程从上下文到可回读的产出`。

预计实施父代理备源15、正文整序40活动分钟；两个完整隔离作者各30，共60活动分钟。
独立测试者原接口及负例20、独立reader按spec验收二十一25、定向修复预留10。
全Phase合计170活动分钟；两作者可并行，理论墙钟约140分钟，外部/纯等待另列。
这是首次规划估算，未用真实stage成本校准，不是实测、承诺或停止帽；不重复加spec的25分钟。
同源/异源质量若发生另外计实际来源和等待，未报告用量不估金额；不能为守估算砍源或跳步。
同写路径串行，两隔离作者拿到各自完整依赖后可并行；原pointer更新与读回顺序执行。
用户等待、外部审查、环境纯等待另列来源与恢复，不用时间差估节省或金额。
不在本Phase触发stage --record或成本五数伪读数。

### 八类影响怎样承接？

用户能看懂当前交了什么、谁补缺件和哪些必须本人决定；不推回可自动完成的授权工作。
流程保七步与阶段口径，发布/接手两分支并列导航，不增公共命令或阶段。
数据保唯一create-only业务件、真实返回与旧原件，只在隔离演练使用映射。
接口保前八行、原标题、七项、十三块、七值和原pointer/安全写链，不发明参数。
权限与副作用只在派发时逐个明确获准的隔离root中发生，不落真实当前或历史taskRoot；真实stage动作另归原owner/原授权，读取不授Git/close，缺许可停该面。
并发为GLOSSARY六→十四→十七，同文件唯一writer，接手者只读不同原件。
质量靠独立实际消费/正反/恢复与原contract，未测面不冒绿；阶段十九只最终联合。
文档/迁移/成本为稳定节锚替旧行号、不迁历史、不发第二账/图完整证明。

## 下一消费者拿什么继续？

未来实施父代理从本卡、原包源、真实index与阶段十四当前方法开工。
下游新会话拿实际不可变绝对ref、原检查、七项/账行和具名缺项继续授权内工作。
阶段十九拿本卡已首判的完整字节和独立原件，在最终装配联合，不替本卡补首次验收。
当前root仅收设计和质量原件，待十九卡及全质量/完整计划真实确认后才决定实施。
已采纳十九大纲不等最终全稿确认，本卡不发布Task真正最终handoff。
残余：当前原pointer前后绑定非原子、合法零记录形与reader硬拒冲突、历史源缺成本，
各留原工具/stage owner及恢复，不靠本卡MD表述假装修复产品能力。

## 机器字段（校验器用，人可跳过）

| 中文编号 | 机器编号 |
| --- | --- |
| 任务 1 | T001 |

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=c59183a870ca90bc46a44089b15e8c3998253465feb5480a9b64f24393718744
- **依赖**：P3、P6、P14
- **消费者**：接手交接的新会话、P19最终联合与未来stage收口者
- **gate_cmd**：`node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P17-handoff-and-readback.md`
- **oracle**：ORACLE-ROUTE-021
- **evidence_path**：`planned:quality/evidence/build-code/P17/handoff-comparison.md`
- **STOP**：缺源或无权限只停相应发布/判断，交原stage/pointer/图owner恢复；不造账/单元/最终确认、不猜分配名、不放宽原oracle。
- **覆盖 AC**：AC-ROUTE-021
- **Done**：前置（不作完成条件）：原接口和本卡readiness可读；完成条件（只写效果）：完整方法与可读逐句/规则索引保全原件、同真输入旧新完整执行实际结果、after真实发布读回与独立接手动作（旧不支持另列）及正反恢复和语义保全原件齐，本Phase首判AC-ROUTE-021；当前实施未执行incomplete，异源待补不冒全质量通过。
