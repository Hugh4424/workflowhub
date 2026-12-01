# Phase P9 — 旧入口用唯一任务标准，新规划交完整文件链

本卡给未来唯一开发写手、独立测试者和接任务的作者使用。
先让旧规划入口实际使用唯一标准，再让新规划当次交出能接手的文件。
唯一判据在[规格验收九](../spec.md#验收-9旧入口真实消费新任务标准)与
[规格验收十](../spec.md#验收-10新规划逐包交独立任务链)。
当前只设计未来变更，不把保存成功、旧测量或受控读器样本当业务完成。

## 哪些节必须写，哪些可以省？

本卡保留两个独立交付各自的开工、动作、失败、首判与恢复。

| 节 | 状态 | 理由 |
| --- | --- | --- |
| 交付、依据、读源、逐文件、验证、任务卡、机器字段、派发预算 | written | 本卡给真实接缝及两次本地首判 |
| 开工就绪表、下一消费者 | written | 前写者字节、独立原件及新链供件必须可读 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡先判本地结果，最终阶段只汇合 |
| 页面六项 | not-applicable | 不改页面、路由、组件、样式，不开浏览器 |

oracle是独立判定依据；producer是实际产出方；reader是读文件的程序。
TCR指对冻结测试的窄变更申请，不能由实现者自批。
精确路径、命令、机器字段及冻结句保原字，是写作例外。

## 这一 Phase 交出什么？

交付两条分别可观察的链，不能把新任务文件存在当旧入口已经迁好。

任务一让旧入口在原来的同一份规划书内写任务节、地图与覆盖表。
它先读取新任务标准，保同作者、原入口、旧模板形状及两次内容调用限制。
任务二让规划路线在当前阶段逐包交整体规划书、具名任务文件与覆盖行。
首版地图与最终完整稿分别展示，各有真实答复，最终展示带差异清单。

为什么这条能解决：标准先有真实消费者，再串起实际产物和下游读取。
对应原问题是任务写法多家、规划谈完还要补跑旧阶段、接手只有路径。
残余/未闭环：规划文件的专门逐包与整体审查由下一对应阶段承接，
分型一致性核对、日志最终表达和最终汇合各有原阶段，不在本卡代签。

本节唯一要取舍的是新旧模板怎样放置（取舍就在下一段，不留未定项）；上游已定的双入口和内容家不重选。
候选一在同一模板并列两套条件全文，少一文件但容易错抄旧卡。
候选二保旧模板，加专用规划模板，由真实caller明确选择，本卡采用。
候选三只换新模板再让读器猜，会破坏旧入口同稿交付，否决。
接受一个模板的登记成本；不增加模式字段、第三路线或第二份任务索引。
两份模板正文由同一 spec-prd 作者持有：规划模板只在真与旧模板不同的节写正文（三列地图、任务卡节只导航），
相同节保与旧模板同义；改结构时先改旧模板，再改规划模板的差异。同步判据是逐节比对两份是否同义，不是数文件数。
旧模板内容本卡不退役：等旧入口不再真实消费时，由 spec-prd 方法 owner 按删除测试把两份收成一份；
本卡不先删旧节，也不让规划模板自称第二正文家。

## 为什么现在做，依据是什么？

旧[步骤四](../../../workflows/build-prd/steps.json)仍指
[展开方法](../../../skills/task-maker/SKILL.md#expand-task-section)。
该方法第98行（`#task-section-checks` 节）实际以`prd-template.md#task-section-fields`为字段正文；新任务标准尚不存在。
[规划流程](../../../workflows/make-decision/flows/planning/SKILL.md)第七步
尚未产出独立任务，第十一步仍转交旧阶段。
只加指针会让下一位读空文件，只换模板会把仍需保留的旧入口拆断。

[材料保存](../../../tools/cli/stage-runtime.mjs)的artifact分支先检查允许名。
[原材料目录](../../../runtime/evidence/artifact-dir.mjs)已有安全原子写能力，
但make-decision现允许名不含规划书和独立任务，需在原分支窄接通。
不需要新store、第二公共行为，也不扩默认spec/Phase材料枚举。

规则锚：后端真实consumer/接缝与代码归属要求先后写主，本卡据此保同一执笔和前写者交回；
接口专业边界要求沿七公共行为，本卡据此只窄扩既有artifact；验收专业规则要求独立原件，
本卡据此拆技术与语义首判；接线规范要求三处登记与删除条件，本卡据此设计实际bundle闭包。
材料变更影响：仅本Phase设计与原件；未来按上述源改方法、模板、登记和原允许分支，
不另立字段/状态，不把保存、计数或现读器受控样本冒业务通过。

完整现源、原用户题答、三候选和历史失败归因见本任务证据
`quality/evidence/build-plan/phase-design/P9/2026-11-30-003-p9-research.md`。
正式背景为同任务`phase-contexts/artifacts/2026-11-30-027-p9-background-build-plan-inputs.md`，
正式上下文为同目录`2026-11-30-028-p9-context-build-plan-inputs.json`。
这三件供查来源，不作为未来执行已完成的证明。

### 本 Phase 服务哪些需求与意图？

当前日志没有旧模板要求的包内两列表，以下逐字取实际原件，不补假包行号。
完整分母仍为当前日志26条（9条R＋17条N）；本表列本包直接承接的七项，各自按对应AC与证据判。
其余十九条只作约束，各有原承接Phase与Task（对应关系见[规格的需求到阶段追踪](../spec.md#需求到阶段追踪)），本包不逐条另立验收，也不把七项当整份日志的分母。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-006 | prd 设计能力统一到 spec-prd | decision-log工作包3；requirement-translation-merged.md:29 | prd 设计只有一个家 |
| N-012 | spec-prd只写需求文档，不写任务细节，新增spec-task技能，类似spec-plan一样，专门写子任务细节 | source-recovery/004 seq952；decision-log工作包3 | 规划书只写需求、任务细节归 spec-task |
| N-002 | 规划任务用改造后的 task-maker 逐包收敛和设计，每包直接产 task 并更新 prd | requirement-translation-merged.md:25；decision-log工作包5 | 规划任务一次拿到 prd＋task |
| N-008 | 五类文件各放各的：DL 原始层、spec/prd 翻译层、phase/task 细节层；通过 DL 追溯原始需求 | requirement-translation-merged.md:31；decision-log工作包6 | 同一内容只一处，能按层读 |
| N-010 | 核心技能按 writing-for-agents 重写 | decision-log工作包10；source-recovery/004 seq1808 | 新人只读技能能完整走完，不靠猜、不跳步 |
| N-013 | 单元执行技能统一提速 | source-recovery/001；requirement-translation-merged.md:72—78 | 同样的判断只做一遍 |
| N-014 | 单元技能输出规范统一三件 | source-recovery/002；output-standard.md | 下一位按固定路径就能拿到最终件 |

以上任务一承接标准与旧消费，任务二承接新规划、最后整法表达与输出。
五类边界的其它读器首判由已读的[兼容卡](P8-reader-compatibility.md)承接。
产品原则的独立判定、不假绿、唯一来源、共享写主、根本没做均约束本卡。

## 开始前读什么？

未来实施从前写者真实交回字节开始，不拿本次观察HEAD当固定执行基线。

先读[共用规则卡](P3-kernel-consumers.md)及[兼容卡](P8-reader-compatibility.md)。
前者交取消审查指纹、同版内核和四支实际最小消费；后者交新旧正文读取。
它们是未来输入与写序，不是当前设计必须等待生产实施的理由。

首读旧步骤四的skill声明，再读task-maker的三个现锚，
沿spec-prd和旧模板核当前字段、地图、四行及UI三段。
新规划读实际十一阶段声明，核第五、第七、第九、第十一步。
原题真答读本任务`quality/tests/2026-11-30-046-test-preparation-fixed-contract-source.output`，
它恢复题seq2685与用户seq2692「一：B 二：A 三：B」，不冒四文件名的逐字授权。

真实业务输入由执行父代理提供旧改革任务的
`quality/evidence/build-prd/presented-task-map.md`任务七，
`quality/evidence/build-prd/map-questions-and-replies.json`及其决定原话。
根是`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-reform-20261121`。
父PRD观察对照为[归档任务七](../../archive/delivery-quality-reform-20261121/prd.md)。
现成任务七详情只给独立判者，不给待创作作者作答案。
历史地图答复证明历史范围，不伪称用户确认了本次新稿。

[登记闭包](../../../runtime/distribution/skill-bundle-release.mjs)首读
resolvePortableStageFiles、collectDeclaredClosure、addSkillClosure，只用于make-decision。
旧build-prd用[现阶段技能解析器](../../../runtime/stage/stage-skill-runtime.mjs)的
resolveStageSkillPackages({packageRoot,stage})，读dependencies与payloads，
再逐项打开payload.resolved_bundle_paths，不能向前一函数传build-prd。
[清单投影](../../../tools/cli/build-skill-manifests.mjs)首读projectRepoSkills。
依赖来源是catalog/reuse，不手写投影；一致性报告不能证明技能被实际装载。

### 开工就绪表

先核可读条件，再走真实入口；机器期望列是退出码，人判记录保未核实。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | planned: quality/tests/p9-readiness-root.output | 机器 | 执行父代理 |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs` | 0 | planned: quality/tests/p9-readiness-runner.output | 机器 | 本地测试环境owner |
| 核前写者交回内核、兼容读器及共享方法当时字节，创建整法before交付件 | 未核实 | planned: quality/evidence/build-code/P9/before-method-map.json | 人 | 唯一开发写手；独立测试者复读 |
| 首卡公开读取：`node tools/cli/check-stage-steps.mjs --stage=build-prd --step=4 --card --json --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498` | skill指针、step_slug与缺材料原因可读；不当业务件 | planned: quality/tests/p9-first-entry.output | 人 | 独立回读者；未来执行按当时HEAD和业务材料根调用 |

本次设计方法读取回执为`quality/tests/2026-11-30-239-p9-step6-method-read.json`。
它不是上述未来业务就绪或首判的替代。
机器两行只观察真实仓根与现测试runner字节，必须输出非空；
前写方法版本、实际diff与语义仍由人判并经capture保存，不用hash替代质量。
原test -r虽可解析，成功却无stdout，无法满足现runtime空输出保护，故仅换该行。
人判行继续保未核实，不把本轮设计探测写成runtime就绪pass。

## 每个文件由谁改，先做什么？

完整有效路径集合只由索引本行声明；下面说明局部增量，不另立写集权威。
同一开发写手串行改共享路径，独立合同owner只在四冻结测试的受让时段写。

### 任务一先把唯一内容家接给谁？

新建`skills/spec-task/SKILL.md`，内容按原包三已定范围写实：
管一个用户可见结果的任务细节，不管PRD整体结构、Phase工程契约或新调度。
先回答管什么、独立结果四要素、六字段内容、四行验收、前置供件读法。
六字段保为什么做、交付什么、不做什么、前置／依赖、怎么验收、风险与没定。
四行按目标、怎么操作、什么条件、怎样算通过，保对照物、独立复算和故意弄坏。
第四行保原证据落点整句，条件、否定、默认值与失败强度不缩短。

同批创建任务模板：一个具名文件，七段为为什么做、交付什么、不做什么、
前置依赖、怎么验收、风险与没定、具体改动点。
前六段承接原六字段语义，第七段写该任务的具体改点，不造第四种卡。
每个独立结果实际写四行；UI条件命中仍写接线、视觉、组件三段。
不另建证据清单、工程RED/GREEN字段或假进度对象。

原task-maker#expand-task-section第98行（`#task-section-checks` 节）换读新标准的实质节，
spec-prd的任务内容判据和故事落卡细则换纯指针，整体旅程与结构仍归spec-prd。
旧模板保头部、七节、附录B/C、五列图、同稿任务节、空卡/样例与UI结构；
内容标准表换指针，保`task-section-fields`锚及反向展开入口。
不能把旧模板直接替成三列新模板，也不能先删除全部旧任务节。

新家创建当批，在spec-plan说明Phase工程任务与规划任务文件的分工并指向新家；
在decision-log内容边界说明规划任务细节去新家，不复制内容判据。
P8已明确将这两句留本卡；不声称本来已有待替换的精确句。

catalog登记spec-task的native来源、版本和两真实consumer阶段；
其bundle列`SKILL.md`与`templates/task-template.md`。
原task-maker、spec-prd与加新家指针的spec-plan、decision-log的dependency_closure都能到spec-task，
spec-task只依赖通用写作规则，不反向依赖两编排/整体作者，避免环。
两阶段skill-deps显式登记真实读用；reuse加可读入口；move-map列职责、
owner、consumer、原合同测试、等价替代已验且消费者全迁后才退役的删除条件。
先登记再改caller，同一批用现generator生成repo-skills.manifest.json。
新标准目录与模板不是已退役spec-tasks复活，禁止改复数历史条目。

### 任务二怎样从地图走到真实交接？

spec-prd增规划专用模板`templates/planning-prd-template.md`并入原bundle。
新模板仍头部、七节和附录B/C，保`> 写入者：`与整体旅程/风险。
阶段模板只补同构一句：任务文件与阶段文件都使下游按输入、交付、验法和失败恢复接手；
任务细节标准见spec-task，Phase工程契约仍归阶段模板，不复制对方正文。
任务地图仅三列`任务 | 一句话目的 | task 文件`。
原任务卡节只导航，不抄任务详细版；附录B保持四列并逐包回填真实落点。
第一次图从已定包来，路径可标待建；最终必须双向无孤儿且覆盖有落点。

task-maker保旧三锚及展开六步，只写一条顺序，按真实caller选落点。
旧入口同作者同稿，新规划同一执笔串行写PRD/task/覆盖行。
包执行者可并行研究，交该包草稿与两行增量；共享文件只由该执笔串写。
第五步开始、实际展示之前，由现主会话向指定的唯一内容作者发第一次实际内容调用。
该作者执行task-maker规划分支并读spec-prd的整体方法与规划专用模板；
输入是第四步已有方向骨架、全任务原需、已切包和共享定义，不能等待第七步产首图。
它交同一PRD的整体骨架与首版三列地图，各包路径可待建，不提前写task详情；
主会话拿这份实际稿件在原第五步同时展示方向骨架与地图，并取得真实答复。
未获真实答复，只保草稿，不进依赖确认的方向审和任务详情。
答复只有明确同意当次展示稿才算通过：拒绝、要求修改、取消、未答，或确认的是另一稿，都仍是草稿；
先在原确认点处置范围变化并重新展示受影响稿，才进方向审与任务详情。
两次确认都按这条核对应稿件，不只核“有过两份答复”。

第五步真答和第六步方向审及其处置交回后，主会话在第七步入口向同一内容作者
发起第二次实际内容调用，输入为首稿、原答、审查处置及已确认范围。
这一次持续调用覆盖全部包到详情交回；该作者沿原decision-maker方法自派各包
收敛/研究/审查执行者，包执行者只回本包草稿与两行增量，不写共享PRD/tasks。
每包依原收敛与原审查义务完成后，由该持续调用中的同一执笔重读当前PRD，
同批写具名task、地图行、覆盖行，随后按下游读法回读同一对象。
发现中途失败保已写草稿和原错误，点名缺哪一件，不声称多文件事务成功。
恢复时重读真实三处，只补受影响增量，不重写前包字节。
原两次内容作者调用保持：第一次建整体/地图，第二次在同一作者会话持续到
全部包详情结束；各包结果直接回该持续调用的内容作者消费，不新增每包内容请求。
若作者已经返回，再发内容请求按真实次数算，不得改名“补增量”规避。
第七步的持续调用不阻断主会话：包级歧义的真实问答与逐包聊天方案卡由主会话在该调用进行中发出并收回，
答复回同一执笔消费，不另算一次内容调用。
第八步细节审与第九步展示后的处置，沿原seq2685“二：A”由同一执笔在其会话内改同一文件的增量写成，
不算第三次内容调用；处置要同批回写PRD、具名task与覆盖行三处并回读，再交第九步展示，避免展示过期稿。
若执笔已返回而处置仍需改稿，按真实次数重新发起并如实记；不让处置停在审查记录里，也不把增量改名规避。

第五步答复后的变化写同稿变更说明，最终第九步展示全PRD、全部task、
覆盖表以及“与第五步的差异”；即使无差异也给来源理由。
第九步必须有本次展示后的真实答复；旧地图答复不能替代。
第十一步把这些完整材料和两答原件交后续任务执行者，不再要求补跑build-prd。
第八步既有决策细节审保对象是决策层的调研、方向、方案、决策与顺序及其指向；
第七步不再把范围与不做什么、依赖与顺序、验收标准、风险与未知写成任务正文的副本，
只留决策层的决定、理由，以及指回具名task的指针；
任务正文只在具名task里，第八步不改写成第二份任务细节，两处不一致时以具名task为准；
新业务文件审仍留原专门阶段，不混成它已审。

planning的三处“不产 spec/Phase”保原句并加PRD/task例外，仍不实施。
steps同步第五步展示前首调用及地图交回、第七步第二持续调用和逐包三处结果，
并同步第九、十一步实际结果及必要读取指针，
stage、step_id、step_slug、requires_user_reply和completion_evidence形状不变。
根SKILL路由表行逐字保留，在表下补新交付句；跨级接管第105行读已有PRD/tasks、
两真答与未完成项，保仅规划不授权实施，复杂十五步身份不动。

公开保存只在stage-runtime现artifact分支加入窄允许面：
只对post且stage为make-decision的新增规划PRD/tasks面，
原planning身份相容与安全目录条件保留；现readTaskTypeFromDecisionLog明确“规划任务”，
并且现runFinalChainCheck返回level.declared=true且value=planning，
两者都满足才新增放行`prd.md`及根内`tasks/T<数字>-<任务名>.md`。
前者是身份/产物相容的必要安全条件，后者是人选流程的必要条件；
类型、目录或模型推断都不是人选权限的充分依据。
显式传当前认证Task的taskPath、ArtifactDir.root材料根及实际方法workflowRoot，
与P10普通写面消费同一level读口；只读level及来源限制，不要求其它全链环completed。
现final-chain-runner.levelInput读取“## 级别与路线”的最新选择、原ref、
入口原件和七项事实来源；final-chain.resolveLevel核declared及现原ref/最新声明对应。
原ref拒绝只按现readSource已生产的不可读、跨允许根同ref不同字节或声明hash不符等范围，
缺选择、原ref不可核、声明不对应或fallback-complex时不获此新增面，
不得把解析错误回退成planning，也不另造entry_*/fork字段、路线分类器或许可对象。
levelInput没有生产resolveLevel可接的conflict/invalidatedByRisk位；
任意多选未消歧、原答内容与DL语义相悖，不宣称现native会自动检出。
这类未消歧材料回当前make-decision来源owner读原答处置，保未选/未验证，
不得由模型把某个旧选择或诊断fallback冒作当前原答；不增第二字段或许可点。
原readTaskTypeFromDecisionLog只说明身份类型，保旧build-prd同稿guard的原行为；
新planning面复用它核必要身份相容，但仅能解析规划类型仍不能充分放行，不读调用者自报mode。
保持ArtifactDir安全I/O、根内路径、单链接、别名拒绝、历史只读及原错误；
公开负例除symlink还覆盖硬链接/多链接文件，沿现nlink===1保护核原错误与目标外字节，
只复用现ArtifactDir及其合同，不改安全owner实现。
缺当前有效人选或实际为其它路线，只拒新增PRD/tasks，旧DL/spec/Phase允许面保持原行为；
不以正文偶然含planning、类型声明或现目录冒人选，不扩默认材料集合或build-plan写面。
来源：恢复004中user seq815明确“人工选择”，用户批次2原A保四档；
当前日志包二D-1/D-2及P1“任务性质怎样与人的档位选择分开”规定原答决定流程。
新增正例必须有planning身份、现读口认可的planning选择及可回读原ref，
现必要identity/type/path安全条件保原。普通身份或缺身份即使有planning级别，
也不在该次尚未相容的身份/产物布局下新增保存；不能只按级别替它改类型。
若真实原答确为从普通改选规划，由原DL写手沿同一原答重处理身份、旧问题及产物布局，
保旧引用/原因/新落点，恢复相容后再走此新增面；不另问一次选路，不由模型猜身份。
身份依据沿decision-log-template“任务身份”82—96及decision-log方法24；
现根方法142、144行已规定类型冲突只停相关问题、真实变更须重处理旧问与产物。
用户815与四档原A决定人选，未逐字开放所有身份×level组合；
保身份planning且有效levelplanning为分别必要条件；
原独立规格043已按上述真实源判这种AND与同原答重处理相容，
不因Root选择、本文或旧冻结负控倒推用户；有精确相反原源再回原决定者。
不从旧冻结负控或本卡倒推用户，不把受控choice当真人原答。
负例保持任务类型为规划，分别去掉人选、改为complex，
或令原ref不可读、允许根同ref字节有歧义、声明hash不符，
同一公开新增保存均拒绝且目标外字节不变；旧合法面仍按原规则。
此窄producer分支已由lead实际回信确认归T002；此前无别Phase认领，
P8先交同文件读取分支，本卡后接写允许面，ArtifactDir/material-workspace安全实现只读。
这只证明实际能存业务文件；status未投影这些文件不作业务完成依据。

功能双链和上述窄接缝接好后，才对最终task-maker全文按N-010重写，不是只做中文表达整理：
每一步写清动作、做完长什么样（完成状态）和做错会看到什么（失败信号）三件，全篇一条顺序到底；
保角色和独立性、三现锚、同稿旧义、两调用、四行顺序、所有否定与恢复。
共用工作顺序、八类影响、三件交付只指当前内核，不复制或互指另一个技能。
审查指纹已取消；保原署名/发现，不要求改稿追签，不弱化同源独立主质量。
达成判据不是字数或字段填满：只改措辞、只减字数、只把字段填满都算未达成，不算这次重写。
同批核跨技能互指为空：原包十D-6的冻结句是不带 `-E` 的 `grep "见 phase-maker|见 decision-maker|见 task-maker" skills/`，该句原字在 D-6 里不动。
这句原字不能直接当判据跑，两处缺陷都要说明：它没有 `-r`，对目录直接报错（`grep: skills/: Is a directory`，退出码2），那个0是一条都没扫的空读；
它也没有 `-E`，基本正则把竖线当字面，读到0不等于三句都不在。
所以本卡判据是更严的同义命令 `grep -rEn "见 phase-maker|见 decision-maker|见 task-maker" skills/` 计数须为0，
这是对 D-6 判据的可执行化，不改 D-6 冻结句本身，也不声称原命令字面可跑。
本次设计实跑：`-rEn` 那条为0；不带 `-r` 的原句实跑 exit 2 且 stderr 报目录错误，读数作废。
两数都只作当前读数，不代改写后的判定。

### 共享路径由谁先交，谁再接？

| 对象 | 前写者交回 | 本卡接手与后写者 |
| --- | --- | --- |
| 内核、task-maker、两阶段登记与根入口 | 阶段三同版规则与实际最小消费 | 本卡顺序接手；根复杂十五步和轻档仍保。P9根规划/接管当前全文交P11后写，再由P12只加原认领面 |
| spec-plan及阶段模板 | 阶段七最终方法，阶段八两句搬位 | 本卡只加新家分工及同构一句；阶段十四后来按当前字节加估算 |
| decision-log方法 | 阶段八非新家纯指针 | 本卡加新家句；阶段十八最后中文表达，保真实来源 |
| stage-runtime | 阶段八terminalAssessmentQuality窄读取 | P9只接规划artifact允许面；T002交当前全件与规划/旧允许面语义，P10后写普通允许面前重读，保P8的AC分母读取 |
| catalog/reuse/move-map/manifest | 前写者当前登记 | P9同writer串行先交实际登记及生成manifest当前字节；P10后增普通角色前重读，保P9已登记新家/闭包 |
| make-decision skill-deps与五阶段e2e | 前写者当前依赖/认证装配 | P9先交规划依赖与e2e当前完整文件及已测/未测原件；P10后加普通依赖/case，保前写者原断言和保护 |
| 四冻结合同 | 独立原合同owner保存旧断言与当前失败 | 同批TCR窄迁断言对象；开发不自批，不借已有红删有效断言 |

这七条共享路径实际先P9/T002交回，再由P10/T001后写；
P10的Task/Phase前置及索引由原作者/唯一全局写手同步补这条执行边，
继而通过P10→P11保证根方法后写前能取得P9交回全文，不靠临时“排队”代替依赖。
交回包含当时真实路径/版本、完整字节与对应原保护、实际验证和未验面原件；
后写者首次hunk前实际重读，不从初始165b、目录声明或旧摘要构造同版基线。
这是共享写序，不把设计期独立读源/研究/测试准备改成等待未来生产件，
也不新增锁、许可、业务验收、Task或互等机制。
冲突只停共享该路径，回lead及原写手协调；保前写者与他人dirty字节。
不动五reader、small全目录、历史报告、原授权/事实schema、宿主配置或包六延期的
第二趟模板删除；stage-content-contracts、check-phase-acceptance由P7改，本卡只消费其当前字节，不回改。

## 这一 Phase 怎么验收？

本卡只首判规格验收九、十，判定方式沿原文“只能人读”。
可重放合同和公开保存是技术子条件；完整实际业务消费另由独立读者判。
仅新文件存在、路径可读、退出码成功都不能替代这两项首判。

### 验收九：旧入口怎样证明真的用了新标准？

- **怎么验**：独立测试者在任务一交回后、任务二改新模板之前首判验收九；该首判只作过程证据。
  同一作者在真实旧步骤四的第二次内容调用读取新标准，交完整同稿任务节、地图、覆盖。
  技术辅助沿原门禁 `node --test tests/contract/prd-task-section-consumption.test.mjs`，
  不把合同绿替完整业务消费。
- **测试数据从哪来**：执行父代理提供上述真实任务七完整原需、地图和历史真答，
  同一作者在受控业务材料根创作本次新稿；历史真答仅证历史范围，不替本次新确认。
- **怎样算通过**：独立读者按
  `specs/delivery-quality-routing-cost-20261130/spec.md#验收-9旧入口真实消费新任务标准`
  取原需、当前标准、本次实际完整PRD及读取/调用原件，定位独立结果、
  前置提供者与下游读法、四行、故意弄坏和失败恢复。
  反例移走新标准、只交标题任务节时必须点名缺件；根本未有作者产本次任务节则不通过。
- **证据是哪一份**：AC9 的判定原件是 planned: `quality/evidence/build-code/P9/old-entry-verdict.md`，
  由同一独立判者在任务二最终字节落定后、本 Phase 交回前补齐末段：该段绑定最终字节、append ref 与复验命令输出，
  末段不到即 AC9 未判定。任务一交回后的首判记在同一原件的首段，只作过程证据，不被末段替换也不替换末段。
  两段都用真实append ref交回完整同稿、读取/调用与独立开工原答；当前尚未产出。
- **谁判**：未参与写作与实现的独立测试者/独立读者按唯一验收正文首判，
  记录真实身份与本次原件，不由本卡作者自判；最终字节后的旧链复核沿原判者，末态判词也由该判者出，不换新读者。
- **什么条件停手**：缺正文回同一作者修；新标准不可读回新标准owner，只停依赖面。
  根本没做时不以登记目录、步骤或现读器可读冒完成，保草稿、原错误与恢复条件。

### 验收十：新规划怎样证明当次就能接手？

- **怎么验**：独立测试者在任务二最终表达与原稿审查处置后首判验收十。
  原主会话沿第五步展示首版地图、第九步展示最终完整稿并各取真答；
  同一执笔交整体PRD、全部具名tasks、覆盖、差异及两答原件。
  独立下游仅按地图打开真实任务，复述并执行可用的首动作、依赖、验法与缺件恢复。
  公开保存辅助沿 `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 对应原T002目标命令，
  在受控认证任务真走相同run:draft并重读落盘原字节，不用内部helper替代。
- **测试数据从哪来**：执行父代理将同一真实任务七完整输入映射到已定规划包，
  唯一执笔交本次PRD/task/覆盖，原主会话交本次第五/九步展示后的真实答复。
  不额外编造用户选择，不把旧地图批准移作新首版或新最终稿批准。
- **怎样算通过**：独立读者按
  `specs/delivery-quality-routing-cost-20261130/spec.md#验收-10新规划逐包交独立任务链`
  对照原需判实际三处可接手，不按标题、计数、退出0或文件存在判。
  两次答复都要核“明确同意当次展示稿”，不只核两份答复存在；拒绝、要求修改、取消、未答或确认的是另一稿，都不算过。
  反例移去一个task、清空对应覆盖、改成只有路径、用首答代最终答，或第一次、第二次任一答复是拒绝／确认的是另一稿，
  各须具名判未完成，不能由present=true、同稿fallback或旧绿吞掉。
  根本没做：只谈完方向而没有本次PRD/task/覆盖，交付链不通过。
- **证据是哪一份**：planned: `quality/evidence/build-code/P9/new-planning-verdict.md`；
  未来交真实三处产物、独立接手原答、本次两确认/差异、公开保存及拒绝面原件。
  计划名不是已取得文件，真实append/capture refs由执行时交回。
- **谁判**：未参与写作与实现的独立测试者/独立下游读者分别判本项，
  以本次实际材料与操作保身份及原答，不由执笔或主会话代签业务完成。
- **什么条件停手**：答复未到保相关路径草稿，其它授权安全准备继续；
  答复是拒绝、要求修改、取消或对的是另一稿时，按同一处置：保草稿、在原确认点处理范围变化、重新展示受影响稿后再取答复；
  三处缺件回原执笔补受影响增量，两真答缺失回原主会话，不由代理代答。
  任务类型为规划但缺人选、选complex，或原ref不可读/跨根字节歧义/声明hash不符，
  以及越界路径、链接别名和pre/history，
  均保新增写面拒绝且目标外字节不变，旧合法面行为不变；
  公开分支失败回原开发按原保护修，不放宽安全实现，不把未做产物写成完成。

### 整法前后怎样比较，多久能判？

按[全局同尺协议](../spec.md#全局验证策略)第603—635行，
before在全部前写者交回后、P9首改前作为任务一交付件保存，
after取任务二最终完整方法；规则/模板/脚本按各自相配版本成组供给。
不强制165b版本，不让旧法读新家，不让新法误读旧模板。
对改写的task-maker与spec-prd分别派两个空继承作者，只取各自一版完整方法，
同一真实原需输入，保存完整业务产物、作者身份、逻辑路径映射和实际读取/调用原件。
新旧均支持的旧入口比较顺序、漏项、靠猜、输出与恢复；
旧版无新规划分支不算目标RED，新规划只在新版单列真实交付。
planning 与根现有相关完整方法按同一口径入各自相配供件：旧版只判其原支持面（本卡任务一交的是同稿任务节、五列地图与决策覆盖表，不含新规划文件链），
新版新增文件链的完整交付由验收十整链单列判；不把旧版没有该分支当伪RED。
本卡对 planning 只做局部功能接入（展示前首调用、第七步持续调用、第九/十一步结果交回），
不另立 planning 的完整前后对照 pair；完整对照归 P1 原有承接。
若 P1 实际未承接该完整对照，则这一项是未来范围缺口，owner 记 P1 原父，本卡不代签也不把它压成已闭。
本卡只在验收十按新版完整链单列真交付，不能把这条当成完整对照已发生。
独立判者读原需和完整产物，不拿作者摘要或脚本字数读数作质量结论。

成本沿规格两条估算：旧链20活动分钟，新链35活动分钟，非历史实测。
两独立测试面在各任务产物就绪后可分别准备；共享业务执笔与真确认串行。
另估共享准备10分钟、技术反例10分钟、受影响重验预留10分钟，
整法四个隔离作者（两技能各前后）各估20分钟，可在分离材料根并行，取并行最大20。
按串并行调度的活动关键路径为20＋35＋max(20,20,20,20)＋10＋10＋10＝105分钟。
四作者活动投入合计80分钟，所有执行者投入总额为20＋35＋80＋10＋10＋10＝165分钟。
两者均为计划估算，前者不是所有执行者成本总和，不作为预算硬帽。
整法对照读者的原需/作品比对与最终旧链复核计入旧链20、新链35的独立判读份额；
四个作者各20只估创作操作，不重复加同一笔判读投入，实际费用另按原窗口采集。
真实任务输入属M档真实子集，坏例属S档受控变体；不代末阶段L档联合链。
实际工作和可控等待随本次原件记录，不拿估算当真实成本。
用户答复等待、审查等待、环境纯等待分别记，不当硬停手时限。
本卡无账号、服务或浏览器；外部异源能力沿已知限制，不伪报实际外派。

## 怎么验证？

先保当前字节及真实失败，再预写目标断言，最后实施与同命令复验。
两个Task含JSON/YAML或公开入口，是混合写集，不用纯文档G-2豁免。
完整目标组与业务GREEN尚未取得；T002单SAVE技术目标已有下述真实RED，
不能冒全部组已收集；setup、导入、环境与收集失败仍不算目标RED。
任务一的独立首判保原件；任务二最终改task-maker/spec-prd后，
还须用最终字节重验旧链和上述完整旧合同，避免中途通过冒最终仍可用。
该重验沿同输入与原判者，只复验受影响旧面，不替换任务一原件或补一个新正常整轮。
两个Task各自的原门禁都必须走：任务一沿 `node --test tests/contract/prd-task-section-consumption.test.mjs`，
任务二沿本卡那条Vitest/e2e；只跑其中一条不代表另一条的目标组验过。
机器字段只列一条，不改变“两条都要走”这条义务，也不代替任何一个完整目标组。
重验结论落验收九的末态判词，任务一原件保持不动，两者不互相替换。

#### T002单SAVE预写目标读哪一份？

先读三处，其余数字编号都是历史追溯：保全索引 009 的 source_items[5] 是定位入口；
当前唯一源是 793 差异及其 a746 摘要；它的使用边界与交回人是 `quality/evidence/build-plan/test-preparation/2026-11-30-048-t010-declared-input-reviewed-handoff.md`。
实际调用参数是本节末的 argv 模板，本节其余编号记的是预应用批准、旧版本与未达面，逐条按需回查，不是执行入口。
原测试作者的当前候选源码沿[保全索引009](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json#L103)的source_items[5]定位，
完整原源为[793原始差异](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-793-test-preparation-t010-declared-plan-source-diff.output)。
登记13652字节、218内容行，sha256=a746178242a31a8fe4b955b812d1b1689d46529219b6f11807a58ddc2529f193；
源可恢复，不要求旧S目录继续作为当前可执行文件位置。
沿原051，a746只是授权隔离预写候选，正式用户采用答复待完整计划最终确认；
技术审查、保全及导航迁移不代该答复，也不授产品实施。
它是T002单SAVE技术子目标的独立入口，沿原ORACLE-ROUTE-010；原业务门禁、
旧e2e/Vitest及四合同保留，新test不入26实施写集，索引/摘要不变。
793完整当前源diff只作同稿传输，不产生第二评分权威；旧622保前版本历史，
实现者不得改当前冻结评分源或传输副本。

当前版本与实际审查沿本任务`quality/evidence/build-plan/test-preparation/`：
`2026-11-30-045-t010-approved-input-current-version.json`登记current a746/prior beaae；
`2026-11-30-046-t010-actual-standards-review.md`为实际工程bounded pass，
`2026-11-30-047-t010-declared-input-actual-spec-review.md`接受当前稿加792一个最小SAVE RED，
`2026-11-30-048-t010-declared-input-reviewed-handoff.md`交当前唯一源与未达范围。
043原独立Spec与044原独立Standards只保预应用批准；随后原唯一test owner精确应用041的B，
不以预应用批准或773仅constructor替代实际稿/新run审查。
B只增真实受控entry/choice原件、七facts、native level读回与诊断，不手填verified类布尔。
原loop/名字/给定表达式/expectedType/拒写bytes和旧评分尾段保字节；
ordinary继承planning后给定全集确变，043按身份真源允许保拒写评分，
不能以assert同字自证整个输入未变；039/040候选A未准、未应用。
旧beaae/621/622及025/026/027均保旧type-only时点，旧稿无level不作修后正例，
不追改历史判词；当前候选版本由045及009登记的a746/793绑定，不是用户已正式采用的冻结评分或第二权威。

当前实际原件为`quality/tests/2026-11-30-792-test-preparation-t010-declared-plan-target-red.json`及.output，
同目录793-test-preparation-t010-declared-plan-source-diff为完整当前源传输。
792实际planning身份、native levelplanning/declaredtrue、受控ref与七facts可读；
认证status与旧build-prd完整PRD控制通过，仍不冒真人选路或业务producer。
具名SAVE192行expected0/actual1，原CLI2449 unsupported make-decision artifact；
3个Node节点中的另一个fail为父聚合，仅一个目标失败。
194—214的Task成功ref/精确bytes/不造index、同阶段PRD及ordinary/no-type拒写全未达；
ordinary虽继承有效planning选择，尚未实际执行拒写，不宣AND拒绝已实证。
planning身份缺choice/选complex/坏ref、语义歧义、路径/链接/history/旧面完整矩阵仍未验，
不泛称native自动检测冲突，不报077全面闭合、安全GREEN或业务AC通过。
792的历史observedSourceRoot是`/Users/Hugh/Hugh/Project/workflowhub`同base165b干净源码，
历史执行cwd是`/Users/Hugh/Hugh/Project/workflowhub-build-plan-test-prep-20261130`，仅原792观察，
其原cwd/argv不追改、不作为未来实际cwd；165b只保历史基线，不冒验当前W或未来GREEN。
当前受控输入的最小SAVE适用性已由原owner恢复并获实际双轴有限回收；
未来仍须原provider核当时实际实施SourceRoot、依赖与fixture HEAD数据/当前代码方法配套，
只读原件与首hunk前实际禁写保护仍按原供件责任物化，不以本次输入审查冒已完成。
未参与实现的独立测试者执行并读回实际argv、cwd、source_root/head/runtime字节与原输出。
显式currentSourceRoot必须是当时合法实际实施W的绝对路径，
不能沿621或792设计Main求未来GREEN，也不能省略SOURCE_ROOT误读临时源默认仓根。
未来先由原provider从009[5]所指793的new-file单hunk取N条新增行，各剥首个+，
按LF且保末LF还原Buffer，核13652字节和上述sha；原始diff本身不能作为mjs运行。
用现createTrackedTempDir在W/tests外scratch临时物化同basename planning-artifact-consumption.test.mjs，
实际mjs脚本文件自身以flag: 'wx'、mode: 0o600独占创建，helper的marker不能替代脚本自身的该创建；
同生命周期交原独立tester读/hash并在合法消费终态由原owner回收，不落W tests、
不新归档六稿，也不为源码恢复另建worktree或branch；此导航修改不实际物化或运行。
原provider须核显式SOURCE_ROOT对应真实实施W的SDK/CLI/defs/template/data/依赖完整组，
不以一个CLIhash或保全可恢复冒组匹配/物防已验；原生fixture的clone main/HEAD语义不改。
W未提交定义不自动进入该clone；错配回原owner最窄setup/TCR，不overlay或凑commit。
原tester在实际核过的W工作目录capture并记真实cwd，参数用以下模板，填实际绝对路径；
用argv调用而非交shell解释，不加-t或其它过滤：

```text
/usr/bin/env
WORKFLOWHUB_T010_SOURCE_ROOT=<当时已核完整组的真实实施W绝对路径>
/usr/local/bin/node
--test
<原provider同scratch生命周期已核字节的planning-artifact-consumption.test.mjs绝对路径>
```

当前源码12—20行从currentSourceRoot导入现SDK/type parser/evaluator/level reader并取CLI，
33—50行从真实旧PRD模板构造Task，83—105行保存受控entry/choice来源并native读回level；
这不是未来真实规划作者作品或两真答，受控原件不认证真人身份。
fixture取该根HEAD，由其main ref起共享clone，再以实际baseline建工作树；
可测非main分支或当前未提交CLI/parser/模板，不要求先merge或提交产品。
供件须有main ref且HEAD对象可达；fixture只带HEAD树和受控输入，
其它未提交defs/config不自动进入临时仓库，不能凭HEAD加CLIhash冒整组适用。
若行为依赖这些字节，由原供件者比对并向原owner/root恢复最窄装配或必要setup TCR；
不自动overlay，不改评分求绿，不先提交产品求绿；缺依赖保具名未取得，不造新许可门。

首个产品hunk前，原测试作者负责物化并核实只读供件、依赖、实际SourceRoot/数据适用性，
交实际测试禁写保护的证据；实现者不获评分改写权。
045明确mode600非强制、readonly copy尚未物化；实施W禁写采集未取得，
不能以DNT文字或本次实际输入审查冒物理保护已建。
超出原测试作者权限的实际环境安排由root实施组织者承接，原作者核实证据，不自行扩权。
若供另处同稿，由原owner先核实际路径/hash和唯一评分归口；缺件回原owner恢复。
完整T001旧标准消费与T002新PRD/task/覆盖、两调用/两真答及下游实用仍分别按原判据首判。

| 面 | 命令或动作 | 能证什么，不能证什么 |
| --- | --- | --- |
| 旧任务内容/独立新家 | `node --test tests/contract/prd-task-section-consumption.test.mjs` | TCR后原六字段/四行/供件/UI及新标准读取坏例；不证作者实际执行 |
| 规划形状与旧UI保真 | `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/prd-card-shape.test.mjs tests/contract/ui-stage-build-prd.test.mjs -t ORACLE-ROUTE-010` | 新规划三列、独立模板、旧模板与UI语义保；目标组须实际收集，不准空组绿。**现基线该标签零命中：30 tests 全 skipped、exit 0，不代表通过**；标签写进真实 case 后才是门禁 |
| 根与planning身份 | `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flow.test.mjs tests/contract/make-decision-flows.test.mjs` | 十五/十一原身份与既有确认；单复数合同失败分别归因 |
| 真公开保存 | `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/e2e/stage-runtime-five-stage-e2e.test.mjs -t ORACLE-ROUTE-010` | 认证受控规划任务run:draft的PRD/task原字节及拒绝面，不证明内容质量。**现基线该标签零命中：13 tests 全 skipped、exit 0，不代表通过**；标签写进真实 case 后才是门禁 |
| 登记与实际闭包 | `node tools/cli/check-skill-consistency.mjs`；`node tools/cli/build-skill-manifests.mjs --check`；make-decision用resolvePortableStageFiles；build-prd用resolveStageSkillPackages，逐路径读回spec-task正文与模板 | 前两条只结构/投影；旧入口核dependencies/payloads及resolved_bundle_paths，新入口核实际files；不是发布结论 |
| 最终旧入口保真 | `node --test tests/contract/prd-task-section-consumption.test.mjs`；`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/prd-card-shape.test.mjs tests/contract/ui-stage-build-prd.test.mjs` | T002最终字节不带-t跑完整旧合同，保ORACLE-PRD-MODEL/ORACLE-PRD-UI未被新目标过滤；旧红按基线逐因读，不冒全绿 |
| 业务与表达 | 上述两份完整实际链、两版整法独立作者和下游读回 | 按原验收判真实结果；技术绿不替此面 |

四合同TCR保存旧断言、新落点、原因、影响、改前失败原件和独立原owner审查。
旧模板形状断言继续；新规划断言读专用模板，不能把原五列一刀改三列。
原prd-task-section-consumption第217—219行“模板目录恰一文件”会被专用模板触发，
由独立原合同owner在同批TCR窄迁为允许已登记的专用规划模板，
同时仍拒第二份地图或独立索引，保两次实际内容调用，不能直接删掉唯一索引保护。
ui-stage保998614bd历史对照原件，新表述的当前窄比较基线须独立审，不能只重钉求绿。
保每个已有有效阈值、默认非封顶、否定、UI条件和两次内容调用；原已红独立列原因。
make-decision-flow单数保根十五身份/路由表/同步动作；复数只回归，不借机改冻结义。

反例仅在同进程拥有的受控fixture，不删真实业务原件。
创建前经capture，scratch由原temp-dir owner按认证task加用途前缀建、用、finally回收；
真实原件与交付包不清理，清理失败不覆盖业务码；信号及残留沿原owner，不新造清理器。

## 下一消费者拿什么继续？

后续规划文件审作者拿最终真实PRD、tasks、覆盖及各包回读原件，
独立设置它自己的逐包/整体审，不能拿本卡producer结果冒专门文件审已发生。
分型核对作者拿同一真实规划件；日志作者保两句指针后最后整理来源表达。
末阶段拿本卡两份独立首判和最终字节，不代补旧入口或新链首判。
本处只列直接读本卡结论的消费者；原共享表的七条共享路径仍按那张表后写，
P10/T001、P11 与 P14 是这些路径的真实后写者，不因本处未展开而失效。

P8交的readDeclaredEvidence安全读取、七段四行、PRD实际写入者和附录B对应覆盖
只证明原读口事实；P9不改它的实现或自签它的验收。
真实新产物交给该现入口再读；读口不符回原owner，产物不符回本卡作者。
供件期限是对应下游开工当场，未到不拿目录、历史绿或摘要代；只停受影响调用。

## 派发预算

设计作者合并调研与具体落卡，同源冷读/对抗同一独立实例产两栏，
再由该实例独立交首卡回读，两份不合并；测试计划核验可并行独立做。
本卡设计不新发单元完成复盘，选择两个增量与被否模板切法并入未来Phase同一记录。
未来执行按[七步顺序](../../../workflows/build-code/SKILL.md#phase-三角色与七步顺序)：
读卡与依赖、读当前规范、先预写/跑目标测试、最小实现、独立测试、独立审查、修复交回。
任务一首判后才写任务二；功能后表达，不横切成实现/测试/文档三张孤票。
正常审一次；真实finding回原开发，原审者仅复验受影响面，不换新读者追整轮。
异源当前依003路线指南及070→025，派发前blocked且provider_attempts=0。
无合法单路不重试、不改host，保真实unavailable，不称外部已审或全面PASS。

## 每张任务卡怎么写？

以下两张卡分别有实际输入、交付、首判与失败，不借用另一张的正文。

### 任务 1：旧规划入口真实消费唯一任务标准

为什么做：旧入口作者需要直接找到唯一任务标准，避免读空新家或多份判据分叉。
交付什么：同一作者在旧PRD交真实任务节、五列地图与覆盖，独立下游能接手。
不做什么：不接新规划文件链，不把旧模板换成新三列，不改五reader。
前置：共用规则与兼容读器已交回，真实任务七原题、地图及历史真答可读。
怎么做：首读旧步骤四与task-maker第98行（`#task-section-checks`），先建新家/模板及登记，再改真实读点。
怎么验收：执行下列同一目标命令与完整旧作者消费；独立者按验收九首判。
证据：目标红未取得，未来capture与append留原件；现读取回执不替目标红。
下游（含何时停）：交唯一标准和旧链给任务二；标准缺失或旧分节断开只停依赖面。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P3；N-006、N-012、N-008；原seq952要求spec-task专写子任务细节；旧build-prd仍同作者同prd且实际读新家，不以目录或指针存在代消费。FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-022；AC-ROUTE-009。
- **输入**：P3/T001当前内核与四支最小消费；P8/T001兼容现读器；真实任务七原需和已展示地图及历史答复由执行父代理提供，详情答案仅独立判者读。producer为同一旧PRD作者，consumer为独立下游；在T001首判前交真实完整PRD、标准读取与内容调用原件，缺件回各原owner。
- **文件 / 符号**：`skills/spec-task/SKILL.md`、`skills/spec-task/skill-bundle.json`、`skills/spec-task/templates/task-template.md`新建；`skills/task-maker/SKILL.md#expand-task-section`第98行（`#task-section-checks`节），`skills/spec-prd/SKILL.md#任务卡与子任务`、`skills/spec-prd/templates/prd-template.md#task-section-fields`、`skills/spec-plan/SKILL.md`、`skills/decision-log/SKILL.md`内容分工与指针；catalog/reuse/两stage-deps/move-map/manifest登记属索引本行路径。N/A—方法与数据；只读实际符号`resolvePortableStageFiles`、`projectRepoSkills`；原合同`tests/contract/prd-task-section-consumption.test.mjs`由独立owner窄TCR。
- **动作**：保存P9首改前相配完整方法作为后续整法before；保当前合同基线。先预写新家实质正文/旧展开消费的目标断言，再建新家与模板、登记闭包、替换实际字段读点与内容判据指针，保旧模板六字段/四行/UI和五列同稿结构；同批spec-plan/decision-log两句新家指针；同一旧作者从真输入交完整同稿件，独立读者首判后再交T002。
- **输出 / 失败**：新家实际装载，旧入口作者实际依它写同稿任务节/地图/覆盖；新家缺失、空标题、任务节只有路径都点名失败，保草稿及原错误。原作者同次内容调用修受影响部分；不能再发第三次内容请求冒原调用。
- **边界 / 禁止改动**：不动`tools/cli/check-stage-steps.mjs`及其它P8五reader、`workflows/make-decision/flows/small/`、历史报告、复数spec-tasks、宿主与事实schema；`runtime/stage/stage-content-contracts.mjs`、`tools/cli/check-phase-acceptance.mjs`由P7改，本卡只消费其当前字节，不回改；不做包六第二趟模板删除。
- **依赖**：P3/T001、P8/T001
- **测试层级 / 技能**：主技能backend-testing；合同面用下条node:test，真实装载面make-decision导入resolvePortableStageFiles，build-prd导入resolveStageSkillPackages，核spec-task已显式声明且payload.resolved_bundle_paths真实可读；业务语义由独立读者消费完整同稿；无页面/服务/浏览器面，理由是无该改动。JSON/YAML混合，不适用G-2；测试计划与语义判定均由非作者给原件。
- **场景 / 夹具或服务**：正例为真实任务七按旧入口的新完整同稿；坏例移走新标准、只留新家空标题、任务节只有标题、地图孤儿、结果写实现。受控fixture由测试owner同进程建用finally收，真实作者交付与原始失败保留；信号/残留沿temp-dir原owner。
- **RED/GREEN 门禁命令**：`node --test tests/contract/prd-task-section-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；仅新目标断言真失败算RED；当前未采集；已知旧7pass非本目标RED，不人为破坏旧行为。
- **RED 目标失败**：ORACLE-ROUTE-009；独立预写断言在实际新家未建或真实展开读点仍指旧内容标准时，点名新家缺实质/旧入口未消费；断言必须真实执行到达，导入或setup失败另记。
- **GREEN 判定器**：ORACLE-ROUTE-009；同命令实际收集目标断言，旧有效字段/供件/四行/UI与新家坏例有原输出；独立读者按验收九用本次真实同稿说清结果、前置供件、四行与恢复，不能只列文件和退出码。
- **证据**：RED unavailable—当前仅设计；planned: quality/tests/p9-t009-red.json、quality/tests/p9-t009-green.json；planned: quality/evidence/build-code/P9/old-entry-verdict.md；真实append/capture编号由执行时交回；四合同TCR旧新断言与独立原owner原件同批保。
- **覆盖上限**：只证旧入口用唯一标准及对应登记/内容，不证新规划链、真实外部审查、文件审或全任务完成。
- **停止 / 恢复**：新家不可读回spec-task作者修；旧模板/同作者/两调用损坏回本开发修同一对象；合同setup失败回测试owner，不改目标求绿；缺真新稿答复回原主会话，不代答；保原失败、前写者与dirty字节。
- **完成**：前置（不作完成条件）：方法、模板与入口原件可读；完成条件（只写效果）：AC-ROUTE-009在本Task实际独立首判，完整同稿/独立读回/缺件反例均有本次原件，旧入口保持；T002未实施不妨本项独立交付，当前不预填完成。

### 任务 2：新规划逐包交付独立任务与完整确认链

为什么做：规划用户希望同次拿到可接手任务，不能谈完仍补跑旧阶段或只有路径。
交付什么：整体PRD、具名task、覆盖及首末两真答、差异和真实下游读取。
不做什么：不把规划当实施授权，不代规划文件审和分型核对，不改复杂十五步。
前置：任务一已独立交付，首改前整法before已保存；新模板与保存接缝按实际源接通。
怎么做：先接planning第五/七/九/十一步和新模板及公开保存，最后重写task-maker全文。
怎么验收：同一目标合同/公开e2e实际跑目标断言，并由独立读者按验收十首判。
证据：真实三处产物、两确认原件、差异、完整整法前后作品及独立对照，各保唯一原件。
下游（含何时停）：交文件审、分型核对、日志与末验；真答缺失只停依赖的完成路径。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P5、CARD-P10；N-002、N-006、N-012、N-008、N-010、N-013、N-014；原seq1808整法双作者、2685题/2692真答保两调用且模板/根同批。FR-ROUTE-012、FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-020、FR-ROUTE-022、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-010。
- **输入**：T001唯一标准/任务模板/实际旧链首判及before完整方法组；同一真实任务七原题来源由执行父代理供；第5/9步真实当前展示与答复由原主会话取得。producer同一规划执笔，consumer独立后续任务执行者；T002首判前交真实PRD、全部tasks、覆盖、差异、两答与实际公开保存原件；另由原测试作者按“单SAVE预写目标”节交隔离只读canonical、依赖/实际SourceRoot适用性与首产品hunk前禁写证据，独立测试者消费；供件不是实现写集，缺件回原provider，不用历史答复代。
- **文件 / 符号**：`skills/spec-prd/templates/planning-prd-template.md`新建，`skills/spec-prd/skill-bundle.json`；`skills/task-maker/SKILL.md`双入口及最终全文、`skills/spec-prd/SKILL.md`模板选择、`skills/spec-plan/templates/phase-template.md`同构一句；`workflows/make-decision/flows/planning/SKILL.md`及`steps.json`的5/7/9/11、`workflows/make-decision/SKILL.md`路由表下与接管第105行；`tools/cli/stage-runtime.mjs`实际`isDesignArtifact`/artifact分支；只读复用`runtime/task/final-chain-runner.mjs`导出`runFinalChainCheck`的level及其原`levelInput`/`runtime/task/final-chain.mjs`的`resolveLevel`，不改两读器；`readTaskTypeFromDecisionLog`沿原身份语义供新面必要相容核与旧build-prd guard，不改类型读器。四原冻结合同和`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`按本文TCR/独立测试规则；登记沿本行完整索引；N/A—方法/数据外的实际代码符号已列。
- **动作**：保T001旧模板并加规划专用模板/bundle；主会话在第五步展示前首调用指定同一内容作者按spec-prd交整体首图；五步真答/六步方向审后在七步入口发第二持续内容调用，该作者自派各包只读研究/收敛/审查并串行写三处与回读；原规划步骤同步对象并保身份；九步展示全部与差异取真答，十一步交真实下游。先窄接post make-decision且planning身份相容、现level declared=true/valueplanning两者都满足的新增PRD/具名tasks写面，复用ArtifactDir保护；独立正反执行后最终中文改写整法；按相配before/after各技能两个独立作者实际消费，保完整作品再独立判；决策记录只留调研、决定与指向，任务正文只落具名task（同一内容只一处）；
N-013 三条提速在本卡按归属落：不重复已知与设计只写差异落到 task-maker 本技能，改稿时须写明去掉的是哪一处重读、复用哪条已定结论、什么条件下才允许重读（判定由改动后的稿承担，本卡现在不指名行位）；
同源与异源审查可用时并行只沿内核条款，task-maker 只写一句指针不复制定义；
三件不该并行的仍写进技能防误改，保共享文件不并行写。
同一真实包同输入的新旧活动用时与判断项清单同批留原件，不设时限。
要去掉的那处重读不是未知项，本卡按已登记的两处指名，改稿时二选一或都做并写明：
一是 task-maker 分节审查里两个审查者各答全套同一组问题（现 P3 卡与效率登记已指定分工：一个只判与地图对不对得上，一个只判自己能不能执行）；
二是展开动作重读当前决定、来源、地图与真实答复时，重复取出同稿里已经读过的同一段（现方法第108行那一步）。
两处都写明原位置、复用的是哪条已定结论、什么条件下才允许重读；写不出就按未达成记，不由本卡另猜一处凑判据；
最终字节重验T001旧链与完整旧合同，保中途首判原件。
- **输出 / 失败**：新规划当次交整体PRD/具名task/覆盖，两真答与差异可读；空覆盖、缺task、只有路径或首答冒最终答复都保draft并具名拒交；半写只补缺增量；公开新增保存缺当前人选/选complex/现ref不可核、别名/越界/历史仍拒绝且目标外字节不变；任意原答语义未消歧回原source owner保未验证，不冒native自动拒绝，旧合法面保原。
- **边界 / 禁止改动**：旧build-prd入口与同稿模板保持；复杂15与planning11身份/确认布尔、原两次调用、全部small字节与同输入结果保护；不改`runtime/task/material-workspace.mjs`、`runtime/evidence/artifact-dir.mjs`、P8五reader其它分支、事实schema、宿主或历史；不接文件审/分型核对实现，不激活延期删节；禁止改隔离canonical评分源或传输副本，不把新test路径加本Phase26实施集，原测试owner独立受让的四合同TCR权限不扩大。
- **依赖**：T001
- **测试层级 / 技能**：主技能backend-testing；方法合同/注册面用本文四合同和既有manifest/resolver；公开行为面用现e2e认证受控任务；真实业务与表达面独立作者/读者；无UI/browser/service，原因无此改动。混合写集不用G-2，纯表达不制造新行为RED。
- **场景 / 夹具或服务**：正例真实任务七规划三处及首末真答；反例删task、清覆盖、路径代正文、地图答冒最终答；公开正例post且planning身份相容、现level有效planning的根内PRD/task原字节及原ref；类型非planning/缺身份即使级别planning也拒此次新增，真改选回原writer沿同原答重处理；任务类型不代人选；负例保任务类型规划但去人选、选complex、原ref不可读/跨根同ref不同bytes/声明hash不符，以及越界、symlink、硬链接/多链接与pre/history。隔离认证task/worktree由测试owner使用原createTask/prepare能力同进程管理，finally只收自有scratch，交付/原件保留。
- **RED/GREEN 门禁命令**：`node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/prd-card-shape.test.mjs tests/contract/ui-stage-build-prd.test.mjs tests/e2e/stage-runtime-five-stage-e2e.test.mjs -t ORACLE-ROUTE-010`
- **假绿声明**：上面这条现基线 **43 tests 全 skipped、exit 0**——该标签目前不存在于任何测试名里，是给未来 case 预留的。**skip 全绿不等于通过**；只有标签写进真实 case、收集到 >0 条并跑出结果，这条命令才算门禁。在标签落地前，本卡不接受任何以它为证据的 RED 或 GREEN。
- **预期退出码**：RED nonzero; GREEN 0；本行原Vitest目标组仍须实际收集执行，当前未采集；当前单SAVE的792独立node:test不冒本行组已执行，旧无此分支不作旧作者质量失败；import/setup/collection失败与业务断言分开。
- **RED 目标失败**：ORACLE-ROUTE-010；独立预写新规划模板目标断言与认证规划run:draft原字节断言：当前只旧模板且公开保存报unsupported make-decision artifact，目标业务尚未接通；测试setup先合法，必须断言到达，空组或导入失败不算RED。当前单SAVE已取得：045绑定a746，792在合法受控planning身份/native declaredplanning后192行expected0/actual1，实际046/047有限回收；仅一目标，194—214未达，不冒完整权威矩阵或真实业务；旧621及025/026保旧type-only历史，不将父聚合或未达负例计入目标分母。
- **GREEN 判定器**：ORACLE-ROUTE-010；同命令真实新规划模板/旧UI保形与公开PRD/task原字节及拒绝负例有输出；独立读者按验收十从本次地图进task和覆盖、核两次真实展示答复与差异并实际接手，四业务坏例均指出对应缺件；完整方法对照另核旧支持面不回退，新分支单独判。
- **证据**：完整组RED unavailable—当前仅设计；当前最小单SAVE RED：quality/tests/2026-11-30-792-test-preparation-t010-declared-plan-target-red.json及.output，当前源a746/793、版本045、实际独立046/047与048交回；完整正反矩阵未验。旧621/622及025/026/027保前版本历史；planned: quality/tests/p9-t010-red.json、quality/tests/p9-t010-green.json；planned: quality/evidence/build-code/P9/new-planning-verdict.md、quality/evidence/build-code/P9/method-comparison.md；两真答引用执行时原human-confirm消息及原路径；N-013同输入前后对照各一份：新旧活动用时读数与判断项清单，外加被去掉的那处重复读的原位置与复用结论；
该对照由原独立判者按验收十同批判：判断项一个不少、重复阅读确实少一处才算过，缺任一项记未达成；
四合同TCR由独立owner保存，不手编审过事实。
- **覆盖上限**：本项不证明专门规划文件审、分型核对、日志最终表达、外部异源或全任务终态；状态投影只可作事实，不把present=true或run:draft成功冒业务通过。
- **停止 / 恢复**：中途三处不同步回唯一执笔补相应增量；合同差异回原owner核旧断言；真实答复未到回原主会话沿5/9原确认点取答，不新加确认；公开路径拒绝回本开发修原分支，安全保护不放宽；对照依赖不相配先恢复对应版本，不判方法差；保真实失败不跨任务删字节。
- **完成**：前置（不作完成条件）：两调用/原材料/目标测试真实可读；完成条件（只写效果）：AC-ROUTE-010在本Task独立首判，三处完整产物、两真答/差异、下游实际接手、具名坏例、最终整法独立前后消费均留本次原件；两次答复均核到明确同意当次展示稿，拒绝/改稿/另一稿不冒通过；先旧后新再表达的证据可追，当前不预填通过。

## 设计必须逐条有源（唯一判据）

本卡沿spec-plan唯一标准做删除测试，不另造产品判据或新强制字段。

| 产出物 | 对应原需 | 删掉哪项会受损 | 结论 |
| --- | --- | --- | --- |
| spec-task正文/任务模板/登记与旧读点 | N-006、N-012；seq952 | 旧作者无法实际只读一处写任务 | 保留 |
| 旧模板保形与新规划模板/bundle | N-002、N-008；AC009兼容边界 | 新需求与旧入口互相破坏；两份主体不同步时改一处漏一处 | 保留 |
| planning四步/根两句/公开保存窄允许面 | N-002、N-014；用户批次3 | 谈完仍没有可保存可交下游的文件 | 保留 |
| 两真答/差异/串写回读 | N-002；包5已定 | 把旧图批准冒最终稿或覆盖前包 | 保留 |
| 最终中文整法/同尺消费 | N-010、N-013；seq1808 | 只改字无法证明读者能走完 | 保留 |
| 各去掉一处重复读与同输入前后效果 | N-013；原题2397/真答2404；日志包十、包十一 | 重复阅读仍可冒提速，用时与判断项都无对照 | 保留 |
| 四合同窄TCR及真实正反首判 | 用户批次3；N-008、N-012 | 新模板能绿但旧UI/同稿真实能力损坏 | 保留 |
| 新mode/状态机/通用新reader/第二清理器 | 无本卡必要consumer | 无源增量，不建 | 删除候选 |

F5复用现检查器不加门，F8只补原artifact允许分支，
F10复用最近接缝并保业务语义首判，F11不加字段、调度或预算许可。

## 机器字段（校验器用，人可跳过）

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P3；N-006/N-012/N-008；原seq952 | FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-022 | AC-ROUTE-009 | P9/T001 | ORACLE-ROUTE-009 |
| CARD-P5、CARD-P10；N-002/N-006/N-012/N-008/N-010/N-013/N-014；seq1808/2685/2692 | FR-ROUTE-012、FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-020、FR-ROUTE-022、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-010 | P9/T002 | ORACLE-ROUTE-010 |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段九 | P9 |
| 任务1 | T001 |
| 任务2 | T002 |
| 规格验收九 | AC-ROUTE-009 |
| 规格验收十 | AC-ROUTE-010 |

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=baedb8ccd78f42aa4dfae81cd45141f7dafd0181f015cb8adf3674d1594a5c83
- **依赖**：P3、P8
- **消费者**：P12规划文件审、P13分型核对、P18日志后写者、P19最终汇合及未来build-code执行与独立下游读者
- **gate_cmd**：node --test tests/contract/prd-task-section-consumption.test.mjs
- **oracle**：ORACLE-ROUTE-009、ORACLE-ROUTE-010
- **evidence_path**：planned: quality/evidence/build-code/P9/old-entry-verdict.md；planned: quality/evidence/build-code/P9/new-planning-verdict.md；真实appendref执行时交回
- **STOP**：缺标准/正文/覆盖/真答只停依赖路径回原owner；旧入口受损回同一开发修；setup失败不作RED；不越界改读器、历史、宿主或延期删节。
- **覆盖 AC**：AC-ROUTE-009、AC-ROUTE-010
- **Done**：前置（不作完成条件）：前写者供件与当前输入可读；完成条件（只写效果）：两Task分别独立首判，两真实链/完整方法前后消费/坏例/下游回读齐，两次答复均核到明确同意当次展示稿而非仅两份答复存在，四合同由独立原owner审；现仅设计，生产RED/GREEN与异源均未产生，不能报全面PASS。
