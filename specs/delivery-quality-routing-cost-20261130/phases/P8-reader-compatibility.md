# Phase P8 — 旧新材料读得对，真实缺项仍能定位

本卡供材料读取程序的实施者、独立测试者与下一位任务作者使用。
读完能找到首改、同输入正反例、调用结果及失败恢复。
唯一判据见[规格验收八](../spec.md#验收-8旧新材料被原reader读对)。
本卡只设计未来变更；改后效果与生产测试尚未发生。

## 哪些节必须写，哪些可以省？

本卡保留首趟兼容的必要内容，整计划汇合由末阶段承担。

| 节 | 状态 | 理由 |
| --- | --- | --- |
| 交付、验收、依据、读源 | written | 既有读口、真实源与同输入失败 |
| 逐文件、验证、任务卡、派发预算、机器字段 | written | 单一增量、共享写序、输入及恢复 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡先判本地结果，末阶段只汇合 |
| 页面六项 | not-applicable | 不打开或驱动页面，不改路由、组件或样式 |

reader指读取材料的既有程序；oracle指独立预写的判定依据。
精确字段、代码符号和命令保留原文，是写作例外。

## 这一 Phase 交出什么？

合法旧材料与已定新标题、有效指针得到同义结果，真实缺项仍具名暴露。
现读取口对标题、正文与任务位置用不同规则，合法材料可能漏读。
把路径和“无”统统放过，会让缺来源、正文或配套变成成功。
为什么这条能解决：固定同一原输入及各读口输出，保旧形、补窄新形、拒绝坏形。
对应原问题与功能需求见卡末追踪；本卡只首判读取兼容。
残余/未闭环：真实新生产者业务链另判，模板整套删节仍延期。
延期范围及责任沿现规格257/780行与包六第〇/八节，由原材料边界/模板owner给后续激活依据，
lead协调；原件未交仍待激活，不把P9新家出现当授权，也不新增反向依赖。

只定义一个任务；五口及纯指针供件共享同一验收对象。
候选一选现函数内窄接受面，复用原返回与错误，不加模块。
候选二加通用别名/指针解释层，适用于多种独立格式真有复用者时。
本次标题和字段已定，新增层只增加第二套规则，故否决。
候选三保旧读器并让作者回旧写法，适用于新格式撤回时。
当前文件职责已定，退回会继续复制细节，故否决。
按读器或代码、测试、文档分票会失去消费者需要的完整同义结果。

首读[终链读器](../../../runtime/task/final-chain-runner.mjs)的
DECISION_LOG_REQUIRED_HEADINGS与requiredHeadingsPresent。
首改在原日志标题接缝补这是什么任务、每包设计、全局未决到原分组；
日志标题判定只读非围栏真实Markdown标题，保原编号/层级归一与旧别名，
正文、列表或围栏中的同名字样不能充标题；其他材料的原标题/来源支路保原契约。
原任务身份、工作包与决定及问句、未决项及问句全部保留。
标题检查只证标题面，正文和真实来源由原读取链及独立判者核。

### 开工就绪表

身份与实施授权沿全局规格，本表只补本阶段输入与保护。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 开工capture核当次提交/认证分支，不冒设计基线 | 机器 | 未指派；lead在build-code派发前指定唯一开发者 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 同一轻档目录现有两文件的当次字节摘要；不替全文及同输入行为比较 | 机器 | 开发者；独立读者核 |
| `shasum -a 256 skills/phase-maker/SKILL.md skills/spec-plan/SKILL.md tools/cli/check-stage-steps.mjs` | 0 | 原方法/声明读取涉及的同对象当次字节摘要；不替技能正文与声明的实际回读 | 机器 | 开发者；独立读者核 |
| 读轻档全文与同输入内部结果，capture原`git diff --name-only 165b422b44063fbefac469425277c7648dc28498 -- workflows/make-decision/flows/small`输出 | 独立者读出轻档全字节及相同输入内部结果保留 | 原diff/cwd/argv及前序真实轻档结果成对回读；空diff本身不证明语义 | 人 | 开发者提供，独立测试者判断；缺旧原件回阶段一提供者 |
| 依本步声明实际读当前方法全文，capture原`node tools/cli/check-stage-steps.mjs --read-step-skill=skills/phase-maker/SKILL.md#八步 --stage=build-plan --step=6 --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498` | 核当前声明、实际整文与首改可定位；实施时换当次commit | 195只证当次读取；未来捕获整文版本与declaredSkillRef，不拿摘要代内容 | 人 | 开发者提供原件，独立读者回读 |
| 前序共享字节与原件读回 | 接到原写主交回的同对象 | 阶段三、七真实交回；P3先交同文件与语法回执，接手后仍核Vitest实际收集 | 人 | 阶段三、七提供，本阶段接收 |

## 这一 Phase 怎么验收？

独立测试者在本阶段交回前首次判断规格验收八，判定方式为“只能人读”。
下面两面承接同一原验收，不新增Task或判据。
原逐口输入、预期、错误与受控变换仍在下文“同输入正反例怎样判？”。
六个标签供现读取器识别，折行只为阅读，不把声明通过当未来效果。

### 验收 1：旧新日志、实质指针和验收分母仍读对

- **怎么验**：同一原输入构造旧形、新形和单点负控，真实调用
  `runtime/task/final-chain-runner.mjs`、`tools/cli/check-decision-log-chain.mjs`、
  `skills/spec-plan/scripts/build-decision-baseline.mjs`与`tools/cli/stage-runtime.mjs`。
  按下文原表分别观察标题/身份、实质条目、来源/配套与AC分母。
  两日志reader吃完全相同每份正文；基线先到合法收敛支路再判throw。
- **测试数据从哪来**：`specs/archive/execution-quality-build-code-hardening-20261119/decision-log.md`、
  `skills/decision-log/templates/decision-log-template-v2.md`与
  `tests/contract/status-derivation.test.mjs`的terminalFixture。
  原件只读，变体仅在隔离根；清单保变化位置与逻辑到物理映射。
  终链按原三处精确变换造合法旧形，再由同内容造新形，原归档incomplete不改。
- **怎样算通过**：按`specs/delivery-quality-routing-cost-20261130/spec.md#验收-8旧新材料被原reader读对`，
  合法形状读到对应需求/身份/覆盖及同一AC分母。
  反例删真实身份节但在正文/列表/围栏保同名、删调研整段、留标签空正文、纯“无”、缺原需或必要配套，
  分别保false/incomplete、warning且exit0、合法收敛throw/CLI1或C表具名gaps。
  空指针、断链或任意文本不能替原需/验收正文，不用成功退出代效果。
  根本没做：只有说明/列表，无实质输出与负控raw，判未完成。
- **证据是哪一份**：planned: `quality/evidence/build-code/P8/input-manifest.json`、
  `quality/evidence/build-code/P8/reader-results.md`与
  `quality/evidence/build-code/P8/semantic-verdict.md`及quality/tests日期编号原输出。
  保当次input/hash/扫描绑定、正反结果及内容位置，appendRecord返回真路径再交。
  当前不造未来文件，不拿目录当原件。
- **谁判**：未参与实现的独立测试者，lead在build-code派发前具名；
  最后变更后至本阶段交回前首次判语义，实读同输入与原输出，不交末阶段补判。
- **什么条件停手**：坏例吞过回原作者修同一接缝，原判者定向复验。
  缺源或合法fixture只停该面回原提供者；setup错误不冒目标RED。
  P3共享测试先窄去重并交同字节语法回执；P8接手还须核Vitest正常收集，
  node --check只证语法前提，不冒收集、目标断言已到达或GREEN。

### 验收 2：旧新任务布局读到真实正文、提供者与覆盖

- **怎么验**：沿`tools/cli/check-stage-steps.mjs`的prdTaskSectionFact和
  runStageStepsCheck真实caller，以完整身份/commit参数走现build-prd第4步card投影。
  分别读旧任务卡同稿分节和新任务地图三列指向的真实task正文。
  旧同稿也核原六字段及每结果四行验收，不能仅凭标题报存在。
  观察currentCard.task_section及prd_task_section，不把路径识别当业务交回完整。
- **测试数据从哪来**：`skills/spec-prd/templates/prd-template.md`的CARD-001同一任务内容，
  旧同稿与受控新布局保持原语义/覆盖；隔离材料根指向
  `tasks/CARD-001-config-location.md`的七段正文与原四行验收。
  地图只三列语义、不加ID列，保真实prd写入者句；原件只读，变体清单具位置。
  受控布局不冒P9实际producer已产，不用未来生产文件作为本阶段前置。
- **怎样算通过**：按`specs/delivery-quality-routing-cost-20261130/phases/P8-reader-compatibility.md#新任务地图怎样在现读口读取`及下文原正反表，
  旧形保同稿任务身份/provider/覆盖；新形task_id保持CARD-001，
  path/line/heading指真实七段/四行正文，provider/ref只取prd真实写入者，
  coverage_ref只取附录B有效落点行，不能由prd写入者推断task作者。
  反例旧同稿仅空标题、删正文/交付或一条四行验收，须present=false、path=prd.md，
  reason点当前任务首缺字段/验收行，不从后继完整任务或空卡模板补齐。
  新形删文件、待建、空标题或缺交付/验收实质仍须present=false并点path/首缺节；
  删写入者为provider/provider_ref=null，删覆盖为coverage_ref=null。
  身份冲突/越界/符链拒绝，不用地图或偶然表格fallback，不冒业务完成。
- **证据是哪一份**：planned: `quality/evidence/build-code/P8/input-manifest.json`、
  `quality/evidence/build-code/P8/reader-results.md`与
  `quality/evidence/build-code/P8/semantic-verdict.md`。
  capture保旧新材料/物理映射/完整card输出及缺正文、提供者、覆盖负控raw。
  当前未生成，实跑后以appendRecord实际ref交回，不造文件或冒已判。
- **谁判**：未参与实现的独立测试者，lead在build-code派发前具名；
  最后变更后至本阶段交回前首次判，读到正文和供件缺口才下结论。
  真实P9新旧生产链仍各自独立首判，不能被本受控兼容测试替代。
- **什么条件停手**：坏例因路径/任意文字被吞过，回本阶段原作者窄修，原判者复验。
  缺正文/真实提供者/覆盖保未取得，只停该消费回提供者；
  不借下一阶段尚无生产件阻本阶段受控兼容，也不激活延期模板删除。

受控新格式只证明reader兼容，不冒下一阶段真实新生产链已完成。
不为纯文档强造行为RED，但decision-log写集取源的指针改动也必须走原双版本验法。
依据[现规格](../spec.md)608/611—622及[004原用户](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json#L277>)seq1808“每一个技能”，
这是回源补足已承接设计缺口，不以“纯指针/未完整改写”免验，也不另加验收。
before取所有前写者交回后、本阶段首改前的完整decision-log方法，after取本阶段最终全文；
两隔离作者各只得一版本全文和同一真实业务输入，并配该版规则/模板/脚本/路径映射，
不给另一版本或现成答案，不强迫旧方法读新家、不把165b统一当执行基线。
保两侧完整日志业务产物及实际取范围、写集指针、缺源恢复结果，独立测试者在本阶段交回前
另读两完整件，核漏项/输出/范围/恢复及原需语义；缺件具名回原owner，不将setup当旧法质量差。
不能以换路径、标题齐或样例骨架代完整业务效果。

数据准备约十活动分钟，命令与定向观察约二十，独立判读沿规格约二十，
轻档复放约十五，修复复验预留约十五，合计约八十活动分钟。
这是人读估算，不是时长、文件数、命令数或预算门。
独立只读面可并行，审查、用户与环境纯等待另记墙钟。
资源是现本地Node与依赖，不需账号/生产数据，不自动安装或出网。

## 为什么现在做，依据是什么？

先交读取兼容，后续作者才能按已定分工写材料，不制造缺项假象。
原需分母沿当前日志二十六条，本卡只接其中五类材料的首趟兼容。
命中“意图只有一个正本、逐字进设计”：卡末原句取原包来源，不造确认总表。
命中“真实消费者、不许假绿”：每处改动指到调用者和可反驳输出。
命中“分母唯一、混合判据拆开”：旧样本编号不充当前需求，新业务链另判。
命中“不补录、规则不是配额”：未跑保持计划，不补造历史调用或审查。
命中“改一处通篇核”：同标题及同路径的真实调用在交回前定向回核。

## 开始前读什么？

实施者按真实符号读源，不按旧行号盲改。

| 材料或符号 | 用途 | 时机 |
| --- | --- | --- |
| [规格](../spec.md#验收-8旧新材料被原reader读对)与[包六](../decision-log.md#工作包-6五类文件各管各的) | 唯一验收、首趟及延期 | 开工 |
| [阶段一](P1-route-choice.md)的真实轻档输入/返回原件 | 沿既有P1→P2→P3→P8供件链转交；缺件回阶段一原owner，不重造基线或加直接依赖 | 轻档复放前 |
| [阶段三](P3-kernel-consumers.md)与[阶段七](P7-phase-writing.md) | 当前共享checker、写法和模板形状 | 写共享路径前 |
| [终链读取器](../../../runtime/task/final-chain-runner.mjs) | 标题组、decisionOriginal、runFinalChainCheck | 首读 |
| [日志链检查器](../../../tools/cli/check-decision-log-chain.mjs) | readDesignBlocks/checkDecisionLogChain、warning | 条目修复前 |
| [基线读取器](../../../skills/spec-plan/scripts/build-decision-baseline.mjs) | readDesignPackages/checkInlineDesign/companionProblems/runCli | 成对核前 |
| [终末状态读器](../../../tools/cli/stage-runtime.mjs) | terminalAssessmentQuality的appendix/acIds | AC修复前 |
| [步骤读器](../../../tools/cli/check-stage-steps.mjs) | prdTaskSectionFact、readDeclaredEvidence及第4步card投影 | PRD修复前 |
| [能力原件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md) | 真实runner、失败归因及旧基线 | 运行前 |
| [旧日志](../../archive/execution-quality-build-code-hardening-20261119/decision-log.md) | 两日志reader同源基线，全文只读；旧编号仅样本 | 准备旧新变体前 |
| [当前决策模板](../../../skills/decision-log/templates/decision-log-template-v2.md)与[规划模板](../../../skills/spec-prd/templates/prd-template.md) | 核已定标题、CARD-001任务内容及四行，禁止抄空卡 | 准备新格式前 |
| [当前状态fixture](../../../tests/contract/status-derivation.test.mjs)的terminalFixture/status | 公共status原绑定与AC-ONE分母fixture | AC用例前 |
| [包六最终设计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-maker/p6/design.md)第六至九节 | 首趟五面、原错误、冻结字面，后答覆盖延期时点 | 开工 |
| [原用户题答](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json)的seq592第八条与[最终答复](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json)的seq3895/3927 | 读原需及真实用户接受，不把助手建议冒已确认 | 开工 |

包六research/design/handoff全文在任务根quality/evidence/decision-maker/p6。
正式背景025与context026在quality/evidence/build-plan/phase-contexts/artifacts。
原话取source-recovery004的seq592第八条，确认取003的seq3895/3927。
原件实读与原错误留本设计证据，root100源检验不冒质量结论。

## 每个文件由谁改，先做什么？

未来仅本阶段唯一开发者持笔，范围全集只在索引本行声明。
以下按职责解释改动，不从局部Task列表反推完整写集。
先保开工字节与同输入结果，核下文已知setup由P3供可收集字节，
再预写具名目标case，目标断言真失败后窄改。
已有接受面满足就复用并记“本来通过”，不造RED。

### 五个读口具体改什么？

每口保原输出边界，不加公共命令、schema或兼容框架。

| 读口与输入 | 动作与真实消费者 | 输出/失败 |
| --- | --- | --- |
| final-chain-runner；decision-log文本 | 原标题组补三项，日志调用接缝只匹配非围栏真实标题；requiredHeadingsPresent供decisionOriginal及runFinalChainCheck环二，其他组保原契约 | required_sections_present读标题组；删整段且无其他合法标题须false，环二incomplete；原来源缺失仍unavailable |
| check-decision-log-chain；同日志文本 | readDesignBlocks跟踪各项范围及去标签正文；在原missingItems处把空/纯占位算缺；保十项名与none()原规则 | design_packages[].missing_items点名调研等；package_design_incomplete仍warning，exit_code=0，不升级门 |
| build-decision-baseline；同日志及原收敛原件 | 现正文已能接普通有效指针，先复用；只有真实误拒才窄修；保原需/验收正文与companionProblems四项 | checkInlineDesign缺实质仍throw BASELINE_SOURCE_INVALID/CLI1；配套缺子项仍C表gaps，不冒必throw |
| stage-runtime；同spec及终末fixture | terminalAssessmentQuality的appendix仅补Appendix A或验收判据；切片在下一同级节结束，保AC匹配与来源约束 | 同acIds进入报告和acceptance分母核对；无声明保acceptance: current spec has no readable declared AC denominator，不可pass |
| check-stage-steps；同prd及受控task正文 | prdTaskSectionFact保旧同稿布局及有效结果，补其六字段/四行实质检查；新增已定任务地图三列branch，实际读正文后才present | 同task_section字段返回任务正文位置、同稿提供者与覆盖；缺正文/原提供者/覆盖保缺口，语义未完成 |

### 新任务地图怎样在现读口读取？

只在build-prd第4步的既有prdTaskSectionFact内支持两条已定布局。
真实caller在runStageStepsCheck的currentCard生成前调用该函数，
把结果置于currentCard.task_section，并放kind=prd_task_section证据。
调用仍为原`--stage=build-prd --step=4 --card --json`，不新增阶段或节点。
旧布局仍是H2任务卡下H3/H4真实任务分节，不读空卡模板或围栏例子。
该任务标题到下一同级/更高标题为正文范围，只读其非围栏内容，不借后继卡或附录补齐。
核原六字段：为什么做、交付什么、不做什么、前置／依赖、怎么验收、风险与没定。
每个原独立结果的目标、怎么操作、什么条件、怎样算通过四行须有实质，不以占位算齐。
缺正文、字段或验收行时present=false、path=prd.md，reason点当前任务首缺项；
合法旧形的身份/实际writer/覆盖原结果保留，不把“无；可独立开始”等合法前置误判空。
此处按旧六字段读，不强迫旧材料改成新七段；新增负控落原四文件gate的check-stage-steps，
不改既有冻结断言/期望/输入或独立9f0b供件，不拿新增计划冒已跑RED。
新布局是H2任务地图下三列表，语义依次为任务名、一句话目的、task文件路径。
不新增第四列TaskID；身份从真实任务名、路径及覆盖既有编号交叉定位。
只在这个节的非围栏表格取行，忽略表头/分隔，拒绝空目的、无路径或冲突身份。
本次既有单对象task_section只选首个实际任务行；该行不合法就报其缺口，不跳后继合法行。
多行合法时返回首行正文，后续未核行不冒整图通过；逐行测试将各目标行依次置于消费首位，
保后继完整行作防兜底；不加taskId参数、返回数组或新状态schema。
指向task文件必须为材料根内的实际`tasks/*.md`，复用readDeclaredEvidence
的安全读取和当前root，不放过越界、别名或不可读，不扩大整仓读取。
用文件原正文的真实任务标题和七段内容确认不是空标题/只有路径，
七段语义是为什么做、交付什么、不做什么、前置依赖、怎么验收、风险与没定、具体改动点。
其来源为包六design第二节tasks/T*.md行，不是凭未来空模板定格式；前置／依赖与前置依赖
按既有字段语义承接。P9建新家时交同接口实际原件对齐，不等它重新定义这七种语义。
“怎么验收”保该真实任务的四行内容，不能换成“按计划”。
返回path/line/heading取真实正文所在文件与行，不把地图行号冒正文位置。
provider/provider_ref仍只取这份prd的实际“> 写入者：”原句。
它证明该PRD提供者，不能推定task作者或新技能已运行；缺该句为null。
旧/新布局的coverage_ref都只取本prd已定附录B/决策覆盖表内对应任务的有效落点行，
按任务编号在真实表格单元的边界核对，T1不由T10、CARD-001不由CARD-0010冒对应；
不得用任务地图或别处偶然表格补覆盖；缺行返回null。
新branch不回旧同稿branch吞错；标“待建”可作为地图识别事实，
但正文缺失时present=false并给实际path及“待建/正文不可读”reason。
存在但正文无实质同样present=false、reason点名首个缺节，不能fallback成功。
现函数可返回这些既有字段，不新增状态schema。
上层card只是事实投影，不能把present=true冒本Task业务完成。
本阶段在受控同任务内容的新布局首判兼容；未来planning producer由下一阶段供
实际地图、task、覆盖及真确认原件，再独立判断生产链，二者不互等。

### 纯指针和模板怎样改？

[日志方法](../../../skills/decision-log/SKILL.md)仅统一工程写集取源为真实索引写入集，
同批核写作步骤6、内容边界/模板节承接、编号计数段等全部同义旧句，不留另一主文表权威。
原需、AC义务、必要接口、受影响文件/符号等其它决定与来源含义保原，不借此搬改别的正文。
索引尚未生成/不可读时，给具体缺口、原索引提供者与恢复条件，只停受影响取源，
不在DL复制工程写集表求过，也不以一条未来路径冒原件已可读。
[索引模板](../../../skills/spec-plan/templates/index-template.md)仅将并行分组来源
改取自身Execution Index依赖列及各Phase责任段，保原路径列。
这两项是非新家的纯指针，不动原模板结构，也不免上文的完整方法双侧消费。
独立者从最终全文逐同义句沿实际索引核写集/依赖/并行来源，故意留一条旧主文表取源、
缺索引或指错任务都须具名未完成；保两侧业务物与实际目标读回，不以换路径/字数作效果。
两条指向spec-task的新家句仍由下一阶段创建新家时同批接，不提前指空文件。
[阶段模板](../../../skills/spec-plan/templates/phase-template.md)仅搬两句原字节到
首个文件级“机器字段（校验器用，人可跳过）”节，其他正文不删不改。
冻结句：“这张表给出 18 个卡内字段的写作下限。”以及
“文件级另有 10 个机器字段：全局规格、写入集、依赖、消费者、gate_cmd、oracle、evidence_path、STOP、覆盖 AC、Done。”
不得因任务模板出现自动开启第二趟删除。

现stage-content-contracts全文frs扫描会把归档样本编号投影进phase_rows。
真实绑定取Task的Source / FR / AC字段，覆盖分母取acceptedFrs/taskCards。
已读run-checks、final-chain、stage-runtime的现消费者没拿该全文frs决定覆盖。
不把旧样本FR冒当前需求，不为这处无现消费者的统计新增控制机制。
若后来取得真实consumer新证据，再交原owner定向调查。

### 共享路径怎样定序？

同文件不同函数仍共享，必须接到前写者当前字节再动笔。

| 共享对象 | 前写者与真实供件 | 本阶段增量 | 后写者/冲突 |
| --- | --- | --- | --- |
| 步骤checker及其契约 | 阶段二先交拆包读取，阶段三再交取消指纹后的consumer/窄合同 | 仅prdTaskSectionFact与新增对应case，保其他字节 | 冲突回原writer与lead；写序为P2→P3→P8 |
| 阶段模板 | 当前形状只读，阶段七已确认不写模板 | 仅18/10两句搬位 | 阶段九同构句、阶段十四估算后写，均先读当前字节 |
| spec-plan | 阶段六归规格、阶段七归阶段写法 | 本阶段不写两条新家句 | 阶段九创建时同批改指，防环 |
| decision-log方法 | 本阶段先处理写集唯一来源 | 仅非新家指针 | 阶段十八后改表达，保此语义 |
| 两份共享测试 | 阶段三先交decision-evidence/check-stage-steps当前断言 | 只增加本兼容接缝，不删/改原oracle | 原writer及独立合同owner审新增影响 |
| 本卡与index/spec | 本阶段只public保存本卡 | 精确范围/追踪交整合作者 | build-plan-spec-author唯一落index/spec，回真ref后派QA |

当前不写production、index、spec、日志或其他Phase。
未来也不改small全目录、旧归档、spec/prd/DL模板或原冻结断言，不借兼容吞缺项求绿；
stage-content-contracts、check-phase-acceptance已由P7（阶段写法改造）改过，本卡只消费其当前字节，不回改、不为兼容而放宽其判据。
卡指纹取消归阶段三，不把索引路径集合摘要也删掉。

## 怎么验证？

独立预期取原材料语义，测试调用真实原函数/CLI，不复制正则当oracle。
原完整gate计划新增case仍包含ORACLE-READER-COMPAT，落现四份受影响契约文件。
另有下述已实际预写的单布局补充目标，供件只读，不替代完整gate或扩写集。
行为和混合写集不适用纯文档替代；本卡不能整卡走G-2。

### 同输入正反例怎样判？

旧日志用hardening归档全文；变体保来源/决定/其余项，每次只动指定位置。
两日志reader吃完全相同每份实质条目/指针正反输入，保原每包设计锚与input hash/路径。
下述三标题变体另列终链输入清单；不送两日志parser代替原样旧基线。
基线CLI的checkInlineDesign测试按[现合法收敛fixture](../../../tests/contract/review-decision-baseline.test.mjs)
“reads only the current declared, task-owned card section”内真实建worktree/task前置构造。
既有it内的私有fixture不能跨测试文件直接import；本卡新增case在所选测试内
复用其认证结构与同包原件形状，不执行旧it充新case，也不借缺来源替代目标。
保WORKFLOWHUB_TASK_DIR与canonical根、清单唯一指针、同包卡/五件声明/hash，
先断言合法输入CLI0且输出含本包实质，再送同输入单点坏形到checkInlineDesign。
仅readDesignPackages返回不证明throw路径已到达；配套负控走原export
reconcileDesignLanding的C表gaps，不把收敛CLI不调用的配套检查冒成throw。
legacy没有收敛指针时只证原解析，不要求本来不执行的checkInlineDesign抛错。

标题接缝单独使用“受控合法旧形”，不能把归档原字节冒成已合法旧标题。
在隔离副本只作三处逐字标题变换：
将`### 1.1 任务是什么`换成`### 1.1 任务身份`，
将`## 4. 每包设计`换成`## 4. 工作包与决定`，
将`### 5.3 全局未决`换成`### 5.3 未决项`；其余字节/内容不变。
这三处变化仅用于终链标题正反控，不改原日志，也不替代两日志reader的原样输入。
再从该合法旧形将任务身份、工作包与决定、未决项分别换为
这是什么任务、每包设计、全局未决，保对应标题层级/编号及全部正文。
两份受控日志各真实重采扫描/输入hash绑定；不拿旧capture回填新字节。
归档原形仍单独保现冻结incomplete，不改第1409条起原断言。

| 用例 | 固定输入及唯一变化 | 精确expected与上限 |
| --- | --- | --- |
| 终链标题旧新 | 上述三处变换生成的受控合法旧形；再替新三标题，保全部原正文及当次真实扫描绑定 | 两版required_sections_present=true；无原扫描不能冒环二completed；原归档仍incomplete |
| 终链标题真缺 | 删真实身份标题及该段，分别在普通正文、列表和围栏保同名词但不留真实同义标题 | required_sections_present=false，环二incomplete；不是来源unavailable冒目标RED |
| 有效指针 | 完整方案仅将可迁出细节换“写入集见`phases/index.md`的写入集列”，保原需/验收正文及目标实质 | 两reader同包，missing_items不含完整方案；baseline不因指针throw；独立者真读到目标 |
| 指针断链/错任务 | 从有效指针仅使目标不可读，或换到另一任务的同名节，日志其余字节相同 | 保两reader/合法收敛CLI实际raw与目标路径/任务身份；独立者具名未完成，不把非空或CLI0当实质；不凭此捏造两口同throw |
| 空指针/见上/任意字 | 同原输入仅将该指针换成“写入集见”、只写“见上”或无目标的“随便几字” | 独立者实际找不到应有目标/实质即未完成，保原缺项严重度及两reader实际返回；结构可读不代语义通过 |
| 原需/验收冒指针 | 保标题，去原需识别记录或验收实质，仅留裸/断链指针 | 原需记录真移除沿下行原需真缺的CLI1；其它非空结构保原输出，独立者按缺原需/验收必未完成，不放宽原义务 |
| 真空/纯无 | 依次删调研整段、保标签空正文、只写无 | 链missing_items含调研且package_design_incomplete点包号/owner；exit_code=0；收敛CLI1，BASELINE_SOURCE_INVALID含缺实质条目：调研 |
| 原需真缺 | 移除原始需求节可识别来源行，保标题/包正文 | baseline CLI1且BASELINE_SOURCE_INVALID: no recognized 需求 source records；链保其原warning不冒同一throw |
| 配套真缺 | 保配套与影响标题，删配套迁移子项；再单项换必要子项为空 | C表gaps点名实际缺/占位项；链不保证细查四子项，独立者须判未完成；不放松为任意文本 |
| AC旧新 | status-derivation的terminal fixture，spec只Appendix A换验收判据，AC-ONE及原报告绑定同样更新 | public status投影同组AC-ONE，typed result与分母核对相同，不冒本任务终末pass |
| AC真缺 | 删判据节AC-ONE声明，保附录外提及 | gaps含acceptance: current spec has no readable declared AC denominator；quality_status=incomplete，不能借节外编号 |
| PRD旧形 | 从prd-template的CARD-001取原六字段及四行同稿正文，保实际writer/附录B行 | present=true；task_id=CARD-001；path=prd.md；正文line/heading、provider及覆盖refs取当份原行 |
| PRD旧正文缺 | 同旧形依次只留任务标题、删交付正文或一个验收行，保后继完整CARD-002及writer/附录B | present=false，path=prd.md，reason点当前task首缺字段/验收行；不得由其它任务/空卡/附录补实质 |
| PRD旧逐字段/多段 | 在合法旧形逐次只删/留空一个六字段或一个验收四行标签/正文；多结果仅毁第二段，保第一段及后继卡完整；合法“无；可独立开始”另保正控 | present=false，path=prd.md，reason点当前任务/对应结果首缺字段或行；完整别卡/前一段四行不能补齐 |
| PRD新形 | 同CARD-001内容改三列任务地图，受控路径`tasks/CARD-001-config-location.md`七段保原语义及四行，coverage同号 | task_id=CARD-001，path为该task文件，line/heading为真实正文；provider_ref指prd原句，coverage_ref指prd附录B真实行 |
| PRD新T1形 | 保原CARD-001受控供件及9f0b不动；另在原四文件gate用同业务内容构造tasks/T1-config-location.md、T1正文身份/任务名及附录B的T1对应行 | task_id=T1，真实正文path/line/heading、prd原writer与T1覆盖可读；不添第四ID列，不把CARD拼写当唯一新形 |
| PRD地图与安全负控 | 首任务行逐次仅空目的、去路径、标题/路径/覆盖身份冲突、越根路径、别名路径或符链，保后继完整任务；再用首合法/后坏及移后坏到首位对照 | 首坏present=false且不跳后行/旧branch；有候选路径点该候选，无路径点prd.md与实际缺项；首合法只投影该任务不冒整图合法，保原安全诊断 |
| PRD新逐字段/多段 | 保实际task文件存在，逐次仅删/留空一项七段或一条四行；多结果仅毁后段，保其余正文 | present=false，path点选定task，reason点对应结果首缺项；不靠其它段落或其他task补齐 |
| PRD正文缺 | 同新形文件删除/标待建、只空标题或缺交付/验收实质；其他行不变 | present=false，path点该task，reason点正文不可读/首个缺节；不能因地图路径退present=true |
| PRD来源/覆盖缺 | 旧同稿/新地图分别删prd写入者句或附录B实际对应行，保附录标题与其它表格/地图同号；另留T10/CARD-0010近号作碰撞负控 | provider/provider_ref=null或coverage_ref=null；不从其它表格/子串补覆盖，合法旧覆盖正例保留；独立判者指来源/覆盖未取得 |

“有效指针”不是任意文字的通行证；原需、验收与必要配套义务不能靠裸路径替代。
指针须指当次可读实质目标，断链、错任务或只剩“见上”由独立者明确判未完成。
机器只报可验证结构，不宣称能理解任意自然语言。

### 独立预写的任务布局目标怎样取用？

原判据仍是本卡同输入正反表、ORACLE-ROUTE-008及全局验收八。
补充供件由独立测试准备者预写，现时沿
[整合取源索引009](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json)的source_items[2]取
[607完整源码diff](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-607-test-preparation-t008-exact-layout-diff.output)，
对应reader-task-layout-consumption.test.mjs，14798字节；
SHA256=9f0b1188f0fc0431253e4af5d99dd371bf8c91c1c28854c8a7f426d53305afc8。
rawdiff只承载源码，不能直接node --test；原provider未来借现createTrackedTempDir，
在W的tests外owner scratch按单一新文件hunk剥新增内容行，保LF及末LF；mjs文件自身以`flag: 'wx'`、`mode: 0o600`独占创建同basename并核字节/SHA，不以marker的属性替代。
原tester在同一生命周期实际读回/核hash后消费真实mjs路径，合法调用并消费终态后回收；
当前不物化或运行，导航迁移不改变评分采用状态或证明业务复现。
目标名为“ORACLE-ROUTE-008: valid three-column map resolves the full task body and original provenance”，
其父case带ORACLE-READER-COMPAT；使用node:test，不在原四份Vitest选择器内。

实际[606运行回执](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-606-test-preparation-t008-exact-layout-red.json)及
[原输出](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-606-test-preparation-t008-exact-layout-red.output)
是在支持工作区调用，显式sourceRoot为旧主仓，HEAD同165b设计基线。
所读check-stage-steps的SHA256为92be05f92bb4689ed2ca9851974cfdeef79eb2f749eab8f840d5bcebd3c5a65b，
与当时本卡源码采样相同；这是设计期同base观察，未在认证W物化或收集该测试。
旧模板全文控制通过；新三列地图及四个实际任务文件已写入隔离根，
原六字段/四行迁为七段，当前reader仍读prd同稿分节而present=false，
在test第202行命中false与true的具名目标断言。
父subtestsFailed不另计目标，CLI其它业务缺件导致的总exit1也不是该RED理由。
第202行后的正文path/line/heading、来源/覆盖/evidence成功断言，
及空正文、缺writer、缺附录B行三个负控均未到达；其余四reader、轻档、
双版本及完整人读仍按原计划，不能由这一单缝红宣称整条AC或完整gate已收集。

正式原件另有[607完整传输diff](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-607-test-preparation-t008-exact-layout-diff.output)、
[609实际版本核对](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-609-p8-consumed-t008-support-test-version.output)和
[测试准备者023双轴交回](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-023-t008-reviewed-red-six-item-handoff.md)，
其中021规范轴、022独立规格轴只判该提案/目标RED；不替本阶段完整语义首判。
603是导航统计setup失败，604是旧稿，不冒当前9f0b稿已执行原件。

Score（评分依据）只有本卡目标与DNT对应的该冻结test源；
607或以后传输副本只承载同一评分源，不是第二权威或新进度表。
DNT（实施者禁改）含该独立供件的断言、预期和固定输入含义，
T001实施者没有改分权；文件不并入认证W，不加本Task十二写集，原四契约的既有冻结断言不改。
原支持副本当时mode600仍可写；W接续尚无已核临时实物，逻辑只读仍不等实际禁写物防。
原测试owner须在首产品hunk前落实物化/依赖、实际禁写隔离并交独立核验，
同时证明未来运行确实读实施时当次源码；缺件只保未取得，不自称已强制。
若安装/宿主禁写隔离超测试角色权限，由原owner交root实施组织者在合法环境完成，
再核真实物件与证据，不以本责任句扩权限或冒已经落实。

未来入口由原provider交上述实际临时mjs路径、原测试owner核当前源码闭包后使用，不照搬606旧main值。
未来capture的cwd改在本认证W：
`/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130`，
不加-t或名称过滤，保旧控制、目标及后续三个负控。
若真正实施W仍为本认证根，未来argv固定前四项如下；这不是现时完整可执行命令：

    ["/usr/bin/env", "WORKFLOWHUB_T008_SOURCE_ROOT=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130", "/usr/local/bin/node", "--test"]

第五项只取原tester在同生命周期已实读/核字节的mjs实际绝对路径；未取得实物不拼完整命令，
不把607 rawdiff自身当作可执行mjs，也不虚填尚不存在的临时路径。

实施W或受保护副本实际位置改变，由原owner换成当次已认证绝对根/路径并capture，
不能留空后按脚本相对位置默认取根，也不能继续固定606旧main而冒改后GREEN。
该env由test第12—13行realpathSync读取；load从此根取temp-dir/task-handle/task-store，
cliPath为该根tools/cli/check-stage-steps.mjs，layouts从同根取现prd-template。
fixture取sourceRoot当次HEAD，要求源main ref及该baseline对象可达，
从baseline显式建自有临时Git/task/materialRoot，不要求实施分支为main。
clone不自动复制sourceRoot未提交defs；源码/native loader分别读取的根、相关字节
由原owner依实际capture核相配，不能仅HEAD和CLIhash冒整组一致。
SOURCE_ROOT=W只取W代码，不自动使dirty方法/defs/data/依赖与main/HEAD克隆相配；
代码、CLI、定义、模板、数据及依赖组不配，交原provider/owner窄setup/TCR处理，
不暗中overlay/commit或改断言，不拿Main165当W的GREEN。
card()从临时worktree cwd向源的绝对cliPath传
build-prd/step4/card/json及真实task-path/material-root/commit，不传--repo-root，
不改现节点；这些临时身份/路径/commit由fixture实际生成，不预造业务完成事实。
原owner交当次sourceRoot、HEAD、CLI/模板hash与完整argv/cwd/原输出，
公开card须实达已定分支，依赖/身份/setup失败不冒目标RED或GREEN。
此补充入口不选pattern跳过旧控制，也不替换下面原四文件完整RED/GREEN gate。

同一行为RED/GREEN命令：

    node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/final-chain-runner.test.mjs tests/contract/decision-evidence-consumption.test.mjs tests/contract/status-derivation.test.mjs tests/contract/check-stage-steps.test.mjs -t ORACLE-READER-COMPAT

**现基线该标签零命中：4 files / 853 tests 全 skipped、exit 0，不代表通过。**
ORACLE-READER-COMPAT 目前只存在于本卡的"计划新增 case"，还没写进任何测试名；
只有标签写进真实 case、收集到 >0 条并跑出结果，这条命令才是门禁，在此之前不接受以它为证据的 RED 或 GREEN。

开工先增加真实case，缺收集/导入/fixture属于setup失败，不是目标RED。
现已知setup缺口：decision-evidence-consumption第8/1366行重复导入realpathSync。
独立核验225的node --check实际exit1，SyntaxError点1366；未跑Vitest收集。
该旧事实保留，不把未来目标case添上就报RED，当前也不改tests。
提供者为P3/T001共享测试原writer，由lead在build-code派发时具名；
其前序供件交回前窄处理重复import，原冻结断言/期望不变。
恢复条件为同一文件语法可解析、正常收集后才运行具名目标断言。
若交回仍不满足，只停这份test接缝交P3原writer修，其余安全面继续。
当前204只观察链读器空正文/纯无未报缺，未执行未来预写目标测试。
最近模板只读命令（整文件跑，不按用例名过滤；名字怎么改都不会假绿）：

    node --test tests/contract/phase-author-first-card.test.mjs

读输出里的 tests/pass 计数判命中，不以退出码判通过：现基线 10 tests / 8 pass / 2 fail。
那 2 条（`公开首卡`、`改坏必红`）在本次改名前就已失败，与本模板读回无关，不并入本命令判读。
只读受控范围时用下面这条，现基线 8 tests / 8 pass / 0 fail：

    node --test --test-skip-pattern='ORACLE-PLAN-FIRST (公开首卡|改坏必红)' tests/contract/phase-author-first-card.test.mjs

不用 `--test-name-pattern` 的原因（实测）：名字匹配不到时它照样 exit 0 且只报 1 test passed，
改个用例名就变假绿；`--test-skip-pattern` 写错时排不掉的用例照跑，实测打错一处即 9 tests / 8 pass / 1 fail、exit 1，
错法只会变红，不会悄悄跳过成假绿。

包六旧五合同逐case失败原因复用，仅新变更命中的case定向复跑。
prd-task-section-consumption/phase-acceptance-readback只读，不改旧断言。
新增红逐条归因，红减少也须说明，不拿合计抵消缺项。
轻档字节与相同输入内部结果都保护；共享读器变更后复放阶段一真实轻档调用，
比较内部返回/错误，不只比路线名或空diff；缺原件保未判并回阶段一提供者。
该原件沿既有P1→P2→P3→P8链传递，是已声明轻档保护供件，不另加P1直接DAG边或改任务依赖。

自动作业两问：不会无人逐步调用就触发；不让字节出本机/本仓到外部服务。
未来diff只在本地读取和说明接缝；独立测试者依原diff/capture核边界。
因此不适用对外四段；本地不回网子进程不当对外发送。

### 风险与回退怎样处理？

最小回退是一口读器及新增对应case；两日志语义相依时一并回原一致版。
以开工当前字节为基准，仅撤本次hunk，保前序writer字节及失败原件。
标题吞空就撤新接受支，合法指针误拒回原正文判断窄修，不改oracle。
模板两句单独搬回原位，逐字核冻结句，其余模板不动。
无外部写库、发布或权限动作，不适用不可逆补偿。
回退含验证估计十五活动分钟，未来回填实测，不成停手时限。
本轮只有档A走查计划，未真退；独立读者以后核基准、无补偿、他人字节、
原失败与真实耗时，不能用“已走查”代恢复成功。
预演一：开发者补标题后独立者删身份整段仍true，说明吞了真空。
预演二：开发者只测readDesignPackages，实际收敛CLI在setup失败，不能报一致。
预演三：下游拿到task路径但正文空，reader必须点名缺节而非交付成功。
承接者未指派，lead在build-code派发前指定唯一开发者与独立测试者。
期限为本阶段交回前，缺源仅停受影响面；方向/验收变更回原决定人。

## 下一消费者拿什么继续？

下一任务作者取得五口实际输入/输出和未接面，再创建新task方法家。
本阶段承担新格式reader兼容，不把这项推给下一阶段。
下一阶段承担真实新旧producer业务链及两处新家指针，创建时同批接。
不等未来task真实生产才判本卡，也不因新家出现自动激活整套模板删除。
阶段十八接日志方法当前字节；末阶段只汇合本地首判，不代补漏验。
planned证据未生成前不冒存在，实际producer以后交真实ref。

## 派发预算

唯一开发者按[七步流程](../../../skills/run-phase/SKILL.md#流程调研与设计不适用)
执行本任务，独立测试与审查在实现就绪后可并行，原件直回开发者。
一次同源正常冷读/对抗，同实例另件首卡回读；finding原作者修、原审定向核。
原070→025保派发前失败；本轮一源真实单卡意见见
[008原件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-12-01-008-build-plan-document.json)。
只证该次意见已返，配置全池及未知读覆盖不冒已审；不据此签整卡通过。
当前设计不自判，不签生产通过；未来真实授权到build-code后才实施。

## 每张任务卡怎么写？

### 任务 1：旧新材料在原读取入口得到可追溯结果

为什么做：下一作者被旧标题误拒或假指针吞缺项，不能可靠接续材料。
交付什么：同输入旧新需求、任务、正文、覆盖同义，真实缺项可定位。
不做什么：不删全套模板，不造task新方法家，不改其他卡或轻档。
前置：阶段三交共享checker，阶段七交当前写法，旧样本与原件真实可读。
怎么做：先补终链标题，再按五口顺序固定同输入断言、窄修及纯指针供件。
怎么验收：具名四文件选择器及模板检查，独立者逐条核正反实质输出。
证据：未来capture/appendRecord保输入、输出及逐口判断，当前不造改后件。
下游（含何时停）：下一作者接真实ref建新家；吞缺项或缺源回原作者修。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P6；N-008；FR-ROUTE-018；AC-ROUTE-008；“同一内容只一处，能按层读”；当前日志包六/5.最终决定/D-1至D-5及原用户seq592第8条；先兼容，删节延期。
- **输入**：P3/T001供共用规则/checker当前字节，P7/T001供现阶段写法；本Task开发者提供hardening旧日志、现模板与现status/step fixture及同输入受控旧新/坏形，独立测试者在本阶段交回前消费；独立测试准备者另交本节只读预写目标/首产品hunk前物化、依赖、禁写隔离及当次源码证明；下一阶段新家不是前置。
- **文件 / 符号**：owner=本阶段唯一开发者；符号 DECISION_LOG_REQUIRED_HEADINGS、requiredHeadingsPresent、readDesignBlocks、checkInlineDesign、terminalAssessmentQuality、prdTaskSectionFact；首改`runtime/task/final-chain-runner.mjs`，条目锚`tools/cli/check-decision-log-chain.mjs`及`skills/spec-plan/scripts/build-decision-baseline.mjs`；其他责任见正文，完整集合只在index。
- **动作**：保同输入原结果，预写具名case；补三标题，链正文判断保warning，baseline保有效指针/throw/配套gap；AC补已定标题，PRD旧同稿核六字段/四行、新地图安全读真实task正文且保缺来源/覆盖；两项非新家指针和冻结两句搬位；保原case按共享写序交回。
- **输出 / 失败**：五口按固定expected给结果；缺正文/来源/覆盖/provider保错误、gap或null，不因路径存在报完成；warning/throw不混判；setup失败不冒目标RED；scratch同进程finally回收，原证据不清。
- **边界 / 禁止改动**：small全目录、旧归档、spec/prd/DL模板、原冻结断言与其他Phase不动；stage-content-contracts、check-phase-acceptance由P7改，本卡只消费其当前字节，不回改；独立预写9f0b布局test源仅只读供件、实施者无改分权且不纳十二写集，当前未物防；两条spec-task新家路径下一阶段创建同批，不激活延期删除。
- **依赖**：P3/T001、P7/T001
- **测试层级 / 技能**：feature / backend-testing；CLI材料读取、错误面与独立语义读回关联AC-ROUTE-008；无页面、数据库或外部服务；混合行为不适用G-2整卡豁免。
- **场景 / 夹具或服务**：同一归档日志/任务内容与已定标题/指针/三列地图；真空、纯无、删原需、缺配套、缺task/provider/coverage；createTrackedTempDir同进程创建消费finally清理，取消/SIGINT/TERM/KILL残留沿temp-dir原合同，活PID/换inode/符号链接保留，不清原证据。
- **RED/GREEN 门禁命令**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/final-chain-runner.test.mjs tests/contract/decision-evidence-consumption.test.mjs tests/contract/status-derivation.test.mjs tests/contract/check-stage-steps.test.mjs -t ORACLE-READER-COMPAT
- **假绿声明**：现基线 4 files / 853 tests 全 skipped、exit 0；该标签尚未写进任何测试名，**skip 全绿不等于通过**，标签落地并收集到 >0 条后才算门禁。
- **预期退出码**：RED nonzero; GREEN 0；只以具名目标断言失败为RED，setup/导入/收敛fixture错误不算，本来通过的用例保真。
- **RED 目标失败**：ORACLE-ROUTE-008；预期新模板标题被接受、链空正文报调研缺项、AC新标题有分母且地图读取真实task；目标断言失败才取RED，204只是parser观察，setup失败不冒RED。
- **GREEN 判定器**：ORACLE-ROUTE-008；独立测试者依同输入原输出读到真实需求/任务/正文/覆盖，真缺项以既有warning/throw/gap/null保真；受控格式不冒P9真实业务链。
- **证据**：planned: quality/evidence/build-code/P8/input-manifest.json、reader-results.md、semantic-verdict.md及quality/tests日期编号RED/GREEN原件；真实路径由appendRecord返回，未产生不造文件；现有606/607/609与test-preparation023只证上节单布局预写RED，source为设计期旧main同base，未来当次源码及完整业务结果仍待交。
- **覆盖上限**：只证五口兼容及必要配套，不证下一阶段两独立业务链、延期删节、整任务实施或发布；生产与双版本效果均未来执行计划。
- **停止 / 恢复**：缺源、无合法fixture只停该接缝回提供者；坏例吞过回本阶段原作者窄修/原审定向复验；不覆盖他人、不改oracle、不冒异源已审。
- **完成**：前置（不作完成条件）：方法、摘要、具名检查可读并保原输出；完成条件（只写效果）：独立者本阶段首次判旧新实质同义、真缺项保真，五口/模板/轻档保护具原件，finding处置齐；语义未判incomplete，当前不预填未来已跑。

## 附录：来源与编号怎样对应？

本表只追本任务真实来源，不把旧样本编号当当前需求。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| N-008 | 五类文件各放各的：DL 原始层、spec/prd 翻译层、phase/task 细节层；通过 DL 追溯原始需求 | 原意图翻译件31行；原用户seq592第8条；当前包六 | 同一内容只一处，能按层读 |

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P6；N-008；原用户seq592第8条 | FR-ROUTE-018 | AC-ROUTE-008 | P8/T001 | ORACLE-ROUTE-008 |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段八 | P8 |
| 任务1 | T001 |
| 规格验收八 | AC-ROUTE-008 |

## 设计必须逐条有源（唯一判据）

源和删除测试沿原方法，不另造产品判据。

| 产出物 | 对应原需 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 五口窄兼容/真缺项 | N-008；包六首趟design120—170 | 删后新形误拒或缺项吞过，不能按层接续 | 保留 |
| 两项非新家指针/两句搬位 | N-008；包六design129—132 | 删后写集双家或失去冻结字面 | 保留 |
| 同输入正反/独立首判 | N-008；父PRD任务七1104—1109 | 删后只有路径声明，无真实消费 | 保留 |
| 泛化别名层、旧FR投影新控制、新家提前指针 | 无本阶段必要消费者 | 无源/无收益或已定下一阶段同批 | 不建 |

F5不新增门，F8窄修原函数，F10现测试实跑，F11不造状态/许可。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=688e09cbedd1a579625f56e34ba2275556a6f07a1ec4ef212de4a09c8124fb1f
- **依赖**：P3、P7
- **消费者**：P9新任务作者、P18日志后写者、P19最终汇合与未来build-code执行者
- **gate_cmd**：node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/final-chain-runner.test.mjs tests/contract/decision-evidence-consumption.test.mjs tests/contract/status-derivation.test.mjs tests/contract/check-stage-steps.test.mjs -t ORACLE-READER-COMPAT
- **gate 现基线**：853 skipped / exit 0，标签未落地前这条命令不证明任何通过（见上节假绿声明）。
- **oracle**：ORACLE-ROUTE-008
- **evidence_path**：planned: quality/evidence/build-code/P8/semantic-verdict.md；真实appendref由未来执行交回
- **STOP**：坏例吞过/来源正文不可读回原writer，保原失败与他人字节；延期删节不自动激活。
- **覆盖 AC**：AC-ROUTE-008
- **Done**：前置（不作完成条件）：真实材料与方法可读；完成条件（只写效果）：独立首判同输入旧新结果/真缺项，模板/轻档保全有原件，finding处置齐；当前只计划，异源仅按当次原件范围保真实已判/未判面。
