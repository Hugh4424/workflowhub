<a id="phase-P8"></a>

# Phase P8 — 旧新材料被原读口读对，真实缺项仍能定位

本文件写给这一 Phase 的实施者、独立读者与下游接手者。
读完要能说清五处读口各改哪一段、改完谁在哪一刻真用一次、用不成停在哪。
本卡只改现读口与三条纯指针，不建新方法家、不删旧模板。
改完以后，同一读口对旧材料与已定新标题都给同义结果，真缺项仍具名。
全局唯一判据见[规格验收八](../spec.md#验收-8旧新材料被原reader读对)。
本卡是设计卡：读数都有真实取法，回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

五类材料已经分工，读材料的程序却仍按旧标题与旧形状写。
新标题已定、旧材料还在被读：标题组只认旧名，新日志两组标题被误判。
另一头把「无」与裸路径都放过，缺来源、缺正文、缺配套变成成功。
本卡把五处读口各补一段窄接受面，再把三条纯指针收回唯一来源。

- **结果**：同一读口对归档旧材料与已定新标题都给同义结果；
  真缺项保原错误、点名内容位置与 owner；第二趟模板删除仍延期。
- **非目标**：不改任务生产标准，归阶段九；不改日志正文与模板结构。
  不建新方法家、不加公共命令、schema 或兼容框架，不删旧模板。
- **与其它 Phase 的区别**：P3 交共用规则与现 checker 的当前字节，
  P7 交阶段写法与模板重排当前字节；本卡只接五处读口与三条纯指针。
  P9 建新任务家与真实新旧生产链，P18 改日志表达，P19 只做汇合。
- **依据**：[工作包六](../decision-log.md#工作包-6五类文件各管各的)
  第 5 段 D-1 至 D-5 分别定：五类边界、九类重复各给唯一家、
  第一趟改九份文件、七处原写集外文件也归本包、第二趟等包五落任务模板目录。
  原用户 seq592 第 8 条，需求 N-008；意图原句见任务根
  `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 第 31 行。

### 三个候选，为什么只接第一个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 在现函数内补窄接受面（选中） | 五处读口各补已定标题、实质指针与缺项判断，复用原返回与错误 | 只加分支、改动最小、可逐 hunk 回滚，不新增模块或控制面 |
| 加通用别名与指针解释层 | 让读口按多种独立格式统一解释 | 当前只有旧形与一种已定新形，没有第二个独立格式的真复用者；新层等于第二套规则 |
| 保旧读器让作者回旧写法 | 新格式撤回，作者继续按旧标题写 | 新标题与新家已定，退回会继续复制细节，五类边界不能成立 |

### 命中哪些产品原则？

- 意图只有一个正本：卡末原句取原包来源，不造确认总表。
- 真实消费者、不许假绿：每处改动指到调用者和可反驳输出。
- 分母唯一、混合判据拆开：旧样本编号不充当前需求，新业务链另判。
- 不补录、规则不是配额：未跑保持计划，不补造历史调用或审查。
- 改一处通篇核：同标题及同路径的真实调用在交回前定向回核。

## 本 Phase 服务哪些需求与意图？

本表用真实 N 号与需求段四槽，不造包行身份。
需求原句逐字取 `decision-log.md` 第 54 行左列。
四槽逐字取 `spec.md` 需求 18 段，不改写、不缩写。
意图翻译取转译件第 31 行「要达成什么」原句。
本卡不建第二张意图总表：意图正本仍在决策日志与转译原件。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-008 | 五类文件各放各的，能沿决策记录单向追溯 | `decision-log.md#工作包-6五类文件各管各的`（第 54 行）；需求 18 | 同一内容只一处，能按层读 | `材料 reader 维护者`｜新标题已定、旧材料还在被读的时候｜`runtime/stage/stage-content-contracts.mjs` 与 `runtime/task/final-chain-runner.mjs` 的现读口｜同一 reader 对旧材料与新指针都报真缺项，第二趟模板删除仍延期｜不删旧模板、不改需求正文；延期删节归第二趟 | T001/T002/T003/T004/T005 |

第二趟模板删除不在本卡：延期归原模板 owner。
触发条件是包五落任务模板目录；恢复条件与 owner 写在「下一消费者」。
不承接的去向写明：需求 25、26 归 P12、P13。
日志正文真实性归 P18；新任务家与真实生产链归 P9。
本卡只交它们的共用读口当前字节，不替它们判结果。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、节与指针，都能指到 N-008
   或工作包六 D-1 至 D-5 的某一项；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；「更稳」「更清楚」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用。
   已有五处读口在 `runtime/task/final-chain-runner.mjs`、
   `tools/cli/check-decision-log-chain.mjs`、
   `skills/spec-plan/scripts/build-decision-baseline.mjs`、
   `tools/cli/stage-runtime.mjs` 与 `tools/cli/check-stage-steps.mjs`；
   对应契约在 `tests/contract/` 的四份测试里。
   缺：新三标题、空正文与纯占位判缺、三列任务地图与正文实读、
   附录 A 之外的验收判据分母、三条纯指针的唯一来源。
   不能复用：现读口各按一种旧形状写，缺项分支只认结构在场，
   路径与标题在就报成功，真实缺项被吞；只加配置或改名不能补出缺项出口。
4. **明令禁止的形态**：为跑通工具增设字段；为让检查器读到而新增 schema。
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 五处读口窄兼容与真缺项 | N-008；包六 design 120—170 | 删后新形误拒或缺项吞过，材料不能按层接续 | 保留 |
| 三条纯指针与三行原字节搬位 | N-008；包六 design 129—132 | 删后写集双家，或失去冻结字面 | 保留 |
| 同输入正反与独立首判 | N-008；父 PRD 任务七 1104—1109 | 删后只有路径声明，无真实消费 | 保留 |
| 泛化别名层、旧 FR 投影新控制、新家提前指针 | 无本阶段必要消费者 | 无源、无收益或已定下一阶段同批 | 不建 |

F5 不新增门；F8 窄修原函数；F10 现测试实跑；F11 不造状态或许可。
本阶段分母沿日志十二包、二十六原需；本卡只承接上表三行。
反向逐条对回，二十六原需里只有 N-008 落在本卡，无 `漏源`。

## 这一 Phase 交出什么？

一句话：五处读口对旧材料与已定新标题给同义结果，真缺项仍具名；
三条纯指针各只有一处主文，第二趟模板删除不动。
每口保原输出边界，不加公共命令、schema 或兼容框架。

| 读口 | 本卡增量与动作 | 输出 / 失败 | 真实消费者 |
| --- | --- | --- | --- |
| 终链读器；decision-log 文本 | 标题组补 `这是什么任务`、`每包设计`、`全局未决`；判定只在 `requiredHeadingsPresent` 的标题接受集加项，`includes()` 匹配语义不动、不改函数；`requiredHeadingsPresent` 供 `decisionOriginal` 与环二，同一函数还在喂 spec 四组（`SPEC_REQUIRED_HEADINGS`），本次不动那一面的语义 | 删整段且无其他合法标题须 false、环二 incomplete；原来源缺失仍 unavailable；`SPEC_REQUIRED_HEADINGS` 四组与归档读数逐条不变，见任务 1 的不变 case | 独立读者 |
| 日志链检查器；同日志文本 | `readDesignBlocks` 的包设计节入口同时接受 `每包设计` 与 `工作包与决定` 两个标题；跟踪各项范围与去标签正文；空正文与纯占位算缺；保十项名与 `none()` | `missing_items` 点名调研等；`package_design_incomplete` 仍 warning、exit 0，不升级门；两标题各出一份同包 `missing_items`，包身份与条目不得因标题不同而变 | 日志作者 |
| 基线读器；同日志及原收敛原件 | 现正文已能接普通有效指针，先复用；只有真实误拒才窄修；`readDesignPackages` 的包设计节入口同样同时接受 `每包设计` 与 `工作包与决定`；保原需、验收正文与配套四项 | `checkInlineDesign` 缺实质仍 throw `BASELINE_SOURCE_INVALID`/CLI 1；配套缺子项仍 C 表 gaps；两标题各出一份同包清单，`checkInlineDesign` 不因标题不同而 throw 或放行 | 收敛 CLI 与下一包作者 |
| 终末状态读器；同 spec 及终末 fixture | `terminalAssessmentQuality` 的 appendix 仅补 Appendix A 或验收判据，切片在下一同级节结束；保 AC 匹配与来源约束 | 同 `acIds` 进报告和分母核对；无声明保 `acceptance: current spec has no readable declared AC denominator` | 收口读者 |
| 步骤读器；同 prd 及受控 task 正文 | `prdTaskSectionFact` 保旧同稿并补其余五项与四行实质；新增已定任务地图三列 branch | 返回任务正文位置、同稿提供者与覆盖；缺正文或原提供者或覆盖保缺口 | build-prd 第 4 步 card 投影、下一任务作者 |

| 纯指针 | 本卡增量 | 真实消费者 |
| --- | --- | --- |
| 日志方法 | 工程写集取源只指索引写入集，不留第二主文表 | 写日志的工程作者 |
| 索引模板 | 并行分组取自身依赖列与各 Phase 责任段，保路径列 | 重渲染导航的计划作者 |
| 阶段模板 | P7/T002 重排后只搬第 642、643、644 三行；已搬记本来通过 | 读阶段模板的写卡作者 |

- **非目标**：不把五口拆成五个各自独立的 Phase，五口共享同一 AC 与验收对象；
  不重写日志正文、不删旧模板、不改规格与索引；不建新轨或新状态。
- **归 P7、本卡只消费**：`skills/spec-plan/SKILL.md` 的 `:26`、`:133` 两处
  「每张任务卡怎么写？」必读指针由 P7 改指新家（索引 P7 行 2026-12-02 已并入该路径，
  见 `P7-phase-writing.md` 的写集表与授权原文）。本卡不改该文件、不列进下表十二处，
  只在本卡交回时作为只读消费字节；该两处未改完时记 `incomplete` 并回 P7 与 lead，
  不在本卡内另写一份同义指针。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `runtime/task/final-chain-runner.mjs` 1169 行，标题组在 `:23`，判定在 `:35`；
  四组标题对现日志实测：任务身份 false、原始需求 true、工作包与决定 false、未决项 false。
  前两组是标题名误判，原始需求本来通过；未决项是真缺节，owner 是日志作者 P18。
  `tools/cli/check-decision-log-chain.mjs` 1698 行，`readDesignBlocks` 在 `:720`，
  `checkDecisionLogChain` 在 `:1042`。
  `skills/spec-plan/scripts/build-decision-baseline.mjs` 1097 行，
  `readDesignPackages` 在 `:612`，`checkInlineDesign` 在 `:597`。
  `tools/cli/stage-runtime.mjs` 2724 行，`terminalAssessmentQuality` 在 `:1728`，
  只切 `## Appendix A`（`:1932`）。
  `tools/cli/check-stage-steps.mjs` 3622 行，`prdTaskSectionFact` 在 `:2787`，
  只认 `## 任务卡`，标题在就报 present。
- **改动后**：五口各保住原输出边界，合法旧形与已定新形都读到对应需求、身份、
  正文与覆盖；真实缺项保 false、incomplete、gap 或 null。
- **与相邻 Phase 的边界**：P2 先写检查器窄分支，P9 用本卡当前字节建新任务家，
  P14 后写模板，P19 只汇合首判；P3、P7 的分工见「为什么现在做」。
- **主要风险**：把「路径存在、标题在场」写成「读对了」，日志链、基线、AC 分母
  与任务布局仍会吞缺项。替代走法只改终链读器一处，不选；五处一起改的代价是
  保住 P2、P3、P7 前写者字节并逐处核锚。
- **下一步**：lead 按「每个文件由谁改」指派唯一实施者与独立判者，
  缺件只停受影响面，其余安全面继续。
- **未决事实**：冻结评分源尚未在认证 W 物化；物化、依赖、禁写隔离归原独立
  测试 owner，四项状态见「冻结评分与外源入口谁交？」。

### 开工就绪表

本表只写本 Phase 的增量，机器行只用只读、argv 形式、可重复的命令。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次捕获原输出；`165b422` 只是 2026-11-30 的设计观察 | 机器 | lead 派发的唯一实施者 |
| `shasum -a 256 runtime/task/final-chain-runner.mjs tools/cli/check-decision-log-chain.mjs skills/spec-plan/scripts/build-decision-baseline.mjs tools/cli/stage-runtime.mjs tools/cli/check-stage-steps.mjs` | 0 | 当次捕获五处读口改前摘要；只证读到当前字节 | 机器 | 实施者提供，独立读者核全文 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次捕获轻档两件摘要；同输入内部结果另由人核 | 机器 | 实施者，审查者核原语义 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次捕获轻档两件当前摘要；与设计期记录比对才证字节未变，单次摘要本身不证明语义 | 机器 | 实施者；独立读者核原语义 |
| `shasum -a 256 skills/phase-maker/SKILL.md skills/spec-plan/SKILL.md tools/cli/check-stage-steps.mjs` | 0 | 当次捕获原方法与声明对象摘要；不替技能正文回读 | 机器 | 实施者；独立读者核全文 |
| `node tools/cli/check-stage-steps.mjs --read-step-skill=skills/phase-maker/SKILL.md#八步 --stage=build-plan --step=6 --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=$(git rev-parse HEAD)` | 0 | 核当前声明、实际整文与首改可定位；复跑得 skill sha256 与字节 | 人 | 实施者提供原件，独立读者回读 |
| 人工读回 P3/T004 交回的 checker 与三份共享测试当前字节 | 当前字节可打开且属同一轮 | 当次独立首卡回读原件 | 人 | P3/T004 同一实施者 |
| 人工核门禁标签零命中与 853 skipped 基线 | 4 files / 853 tests 全 skipped、exit 0 | 当次捕获的原输出 | 人 | 实施者，独立读者复核 |
| `shasum -a 256 specs/delivery-quality-routing-cost-20261130/spec.md specs/delivery-quality-routing-cost-20261130/decision-log.md specs/delivery-quality-routing-cost-20261130/phases/index.md` | 0 | 当次捕获三件当前摘要；与设计期记录比对才知是否变动，单次摘要不证明行数 | 机器 | 实施者 |
| 人工读回三件的行数与「受保护的现读数」逐条对齐 | 三个行数与设计期记录一致或差异具名 | 当次读回原件 | 人 | 实施者 |
| 人工核本阶段 diff 只含十二处路径，轻档全字节未变 | 只撤本阶段增量可复原 | 当次捕获的 diff 与独立读回 | 人 | 实施者与独立审查者 |

机器行的非空输出不补方法消费或语义结论；人判行未核实只记缺口，不阻断派发。

## 这一 Phase 给谁用，什么时候用？

`材料 reader 维护者`，改旧材料与新材料读口的人。
触发：新标题已定、旧材料还在被读的那一刻。
真实输入：`runtime/stage/stage-content-contracts.mjs` 与
  `runtime/task/final-chain-runner.mjs` 的现读口。
另三处读口的当前字节同样在手，名单与逐口增量见「这一 Phase 交出什么？」的读口表。
需求原句点名的 `stage-content-contracts` 本卡不改，owner 与停点见「数据面为什么不改」。
看到的变化：同一 reader 对旧材料与新指针都报真缺项；
  第二趟模板删除仍延期。
不做什么：不删旧模板、不改需求正文；延期删节归第二趟。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回；
这一时刻只覆盖读口兼容，三条纯指针与模板那面写在验收 5 的回放里。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；下列行位只是 2026-12-02 的快照。

| 材料或锚 | 本卡用来决定什么 | 读取时机 |
| --- | --- | --- |
| 任务根 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130` | 本卡所有 `quality/...` 原件按它解析 |
| [规格验收八](../spec.md#验收-8旧新材料被原reader读对)与[实现设计（全局权威）](../spec.md#实现设计全局权威) | 唯一判据、全局写集、追踪与失败语义 | 开工与独立判读 |
| [需求 18](../spec.md#需求-18五类材料分工先读兼容) | 四槽原文与延期边界 | 写使用场景前 |
| [工作包六](../decision-log.md#工作包-6五类文件各管各的)第 5 段 D-1 至 D-5 | 原决定、九类重复、两趟边界 | 写卡与修复 |
| 任务根 `quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md` 第 31 行 | N-008 的意图翻译逐字 | 写需求承接表前 |
| `specs/archive/execution-quality-build-code-hardening-20261119/decision-log.md` | 合法旧形全文，只读；旧编号仅样本 | 准备旧新变体前 |
| 任务根 `quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md` | 真实 runner、失败归因与旧基线 | 运行前 |
| [阶段一](P1-route-choice.md) 的真实轻档输入与返回原件 | 轻档复放的已声明保护供件 | 轻档复放前 |
| `runtime/task/final-chain-runner.mjs` 的 `DECISION_LOG_REQUIRED_HEADINGS`、`requiredHeadingsPresent` | 标题组现状与目标 | 首改前 |
| `tools/cli/check-decision-log-chain.mjs` 的 `readDesignBlocks`、`missingItems` | 十项缺失与 warning 现状 | 条目修复前 |
| `skills/spec-plan/scripts/build-decision-baseline.mjs` 的 `readDesignPackages`、`checkInlineDesign` | 有效指针、真空与原需缺的现行为 | 成对核前 |
| `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` | 附录切片与 AC 分母现状 | AC 修复前 |
| `tools/cli/check-stage-steps.mjs` 的 `prdTaskSectionFact`、`readDeclaredEvidence` | 旧同稿布局与安全读现状 | 布局修复前 |
| `tests/contract/review-decision-baseline.test.mjs` 的合法收敛 fixture | `checkInlineDesign` 的真实前置构造 | 基线用例前 |
| 任务根 `quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-005-p8-requirements-background.md` | 阶段八正式需求背景 | 开工 |
| 任务根 `quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-006-p8-context.json` | 阶段八上下文包与原源指针 | 开工 |
| `tests/contract/status-derivation.test.mjs` 的 `terminalFixture` | 公共 status 原绑定与 AC-ONE 分母 | AC 用例前 |
| `skills/spec-prd/templates/prd-template.md` 的 CARD-001 | 旧同稿六字段与每结果四行原文 | 准备布局用例前 |
| `skills/decision-log/templates/decision-log-template-v2.md` | 已定标题与十项原名，禁止抄空卡 | 准备新格式前 |
| 任务根 `quality/evidence/decision-maker/p6/design.md` 第六至九节 | 首趟五面、原错误、冻结字面与延期时点 | 开工 |
| 任务根 `quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json` 的 seq592 第 8 条 | 原用户题答，不把助手建议冒已确认 | 开工 |
| 任务根 `quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json` 的 seq3895/3927 | 真实用户接受与最终确认 | 开工 |
| 任务根 `quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json` 的 `source_items[2]` | 冻结评分源与 607 diff 的索引 | 取预写测试前 |

旧卡写的背景 025 与 context 026 与现目录编号不符，按现名 005 与 006 取。
这两件的真实题名与 goal 已按当前字节读回，不另造编号。
已按当前字节读过 P3 与 P7 两卡全文：P3 交共用规则与现 checker，P7 交阶段写法。
两卡实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改。
锚或对象不符，回该路径原写主补真实接口，不另建同义标题兜底。

## 每个文件由谁改，先做什么？

- **新增**：N/A，本卡只改既有读口、契约测试与三份方法或模板正文。
- **修改**：下表十二处；完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`workflows/make-decision/flows/small/` 全目录、
  旧归档日志、`skills/spec-prd/templates/prd-template.md`、
  `skills/decision-log/templates/decision-log-template-v2.md`、
  `runtime/stage/stage-content-contracts.mjs`、
  `tools/cli/check-phase-acceptance.mjs`。
  现有 `tests/` 的冻结断言与 oracle、`spec.md`、`phases/index.md`、
  `decision-log.md`、其它十八张 Phase 卡、`runtime/` 五处读口之外的全目录。
  原冻结断言只可加兼容 case，不可改期望、输入或独立供件含义。

| 文件与锚 | 前写者 | 本卡修改（只加文字或窄分支，不删既有对象） | 失败归属 |
| --- | --- | --- | --- |
| `runtime/task/final-chain-runner.mjs`（1169 行） | 无；本卡首改 | 标题组补 `这是什么任务`、`每包设计`、`全局未决`；只在标题接受集加项，`includes()` 匹配语义不动，不把 `SPEC_REQUIRED_HEADINGS` 那面一起改 | 缺合法旧形回本卡写主；spec 四组读数被翻转同样回本卡写主 |
| `tools/cli/check-decision-log-chain.mjs`（1698 行） | 无；本卡首改 | 空正文与纯占位算缺；保十项名与 `none()` 原规则 | 同上 |
| `skills/spec-plan/scripts/build-decision-baseline.mjs`（1097 行） | 无；本卡首改 | 有效指针先复用；只有真实误拒才窄修 | 误拒回本卡写主 |
| `tools/cli/stage-runtime.mjs`（2724 行） | 无；本卡首改 | 附录补验收判据；保 AC 匹配与来源约束 | 分母不符回本卡写主 |
| `tools/cli/check-stage-steps.mjs`（3622 行） | P2/T003 先交窄分支，P3/T004 交 consumer | 旧同稿核六字段与四行；加三列地图 branch | 共享冲突回前写者与 lead |
| `tests/contract/final-chain-runner.test.mjs`（1905 行） | 无；本卡首改 | 任务 1：只加兼容 case，不改原冻结断言 | 原断言被改回原 owner |
| `tests/contract/decision-evidence-consumption.test.mjs`（2112 行） | P3/T004 交当前断言 | 任务 1 与任务 2 串行：只加兼容 case；第 8 与 1366 行重复导入由前写者先窄去重 | 语法不可收集回 P3/T004 |
| `tests/contract/status-derivation.test.mjs`（407 行） | 无；本卡首改 | 任务 3：只加 AC 分母 case | 原 oracle 被改回原 owner |
| `tests/contract/check-stage-steps.test.mjs`（2661 行） | P2/T003、P3/T004 交当前断言 | 任务 4：只加布局 case | 同上 |
| `skills/decision-log/SKILL.md`（115 行） | 无；P18 后写 | 写集取源只指索引写入集，不留第二主文表 | 语义变化回本卡写主 |
| `skills/spec-plan/templates/index-template.md`（51 行） | 无；本卡首改 | 并行分组取自身依赖列与责任段，保路径列 | 模板冲突回本卡写主 |
| `skills/spec-plan/templates/phase-template.md`（1637 行） | P7/T002 按八块重排（lead 2026-12-01 授权）；索引 P7 行已列模板（15 个路径之一），模板顺序为七→八→九→十四，本卡只做八的兼容搬位；冲突 owner 是 P7 与 lead | P7 重排后只搬第 642、643、644 三行现行原字节；若 P7 已搬，记本来通过 | 共享冲突回 P7 与 lead |

### 新任务地图怎样在现读口读取？

只在 build-prd 第 4 步的既有 `prdTaskSectionFact` 内支持两条已定布局。
真实 caller 在 `runStageStepsCheck` 的 `currentCard` 生成前调用该函数，
把结果置于 `currentCard.task_section`，并放 `kind=prd_task_section` 证据。
调用仍为原 `--stage=build-prd --step=4 --card --json`，不新增阶段或节点。

| 布局 | 读取位置与判据 | 缺项时 |
| --- | --- | --- |
| 旧同稿 | `## 任务卡` 下 H3/H4 真实任务分节；核六字段与每结果四行 | `present=false`、`path=prd.md`，reason 点当前任务首缺字段或验收行 |
| 新地图 | `## 任务地图` 下三列：任务名、一句话目的、task 文件路径；无第四 ID 列 | 首行不合法就报该行，不跳后继；多行合法只投影首行 |

旧布局不读空卡模板或围栏例子，标题到下一同级或更高标题为正文范围。
六字段：为什么做、交付什么、不做什么、前置／依赖、怎么验收、风险与没定（字段名逐字取 `prd-template.md`，全角斜杠不可省）；
每结果四行：目标、怎么操作、什么条件、怎样算通过，占位不算齐。
新布局只在该节非围栏表格取行，忽略表头与分隔，拒绝空目的、无路径或冲突身份；
指向的 task 文件必须是材料根内实际 `tasks/*.md`，复用 `readDeclaredEvidence` 安全读。
七段语义是上述六项加具体改动点，来源是包六 design 第二节 `tasks/T*.md` 行。
`path`、`line`、`heading` 取真实正文位置，不把地图行号冒正文位置。
`provider` 与 `provider_ref` 只取这份 prd 的实际「> 写入者：」原句，缺该句为 null；
它证明 PRD 提供者，不能推定 task 作者或新技能已运行。
`coverage_ref` 取本 prd 附录 B 或决策覆盖表内对应任务的有效落点行；
按任务编号在真实表格单元边界核对，T1 不由 T10 冒，CARD-001 不由 CARD-0010 冒，
不得用任务地图或别处偶然表格补覆盖，缺行返回 null。
不存在或待建的 task 文件也可作地图识别事实；正文缺失或存在但无实质同样
`present=false`，给实际 path 并点名首个缺节，不能 fallback 成功。
现函数可返回这些既有字段，不新增状态 schema、不加 taskId 参数、不返回数组；
上层 card 只是事实投影，不能把 `present=true` 冒本任务业务完成。
P9 建新家时交同接口实际原件对齐；受控兼容与 P9 真实新旧生产链各自独立首判。

### 三条纯指针与三行原字节搬位怎样改？

| 文件 | 本卡只改哪一句 | 保什么 |
| --- | --- | --- |
| `skills/decision-log/SKILL.md` | 工程写集取源改为真实索引写入集，同批核写作步骤 6、内容边界与编号计数段 | 原需、AC 义务、必要接口与来源含义保原 |
| `skills/spec-plan/templates/index-template.md` | 并行分组来源改取自身 Execution Index 依赖列与各 Phase 责任段 | 原路径列与纯指针形状保原 |
| `skills/spec-plan/templates/phase-template.md` | 第 642、643、644 三行现行原字节搬进机器字段节；644 依赖 643 | 其他正文不删不改 |

三行现行原字节按 2026-12-02 实读逐字搬，不按旧卡的 18 字面搬。
旧卡写 18 是当时读数；现行第 614 行是 19 字段表的引言，搬走会断「这张表」。
字段归口句在第 642 行，随 643、644 一起搬；614 留在表前。
642 的「上面」搬后指上方任务卡，仍成立；643 的「另有」指 642 的 19 字段。
索引尚未生成或不可读时，给具体缺口、原索引提供者与恢复条件。
**首次写日志时索引还不存在，这是正常态、不是缺口**：此时日志的写集取源
取 build-plan 已声明的范围与约束（本阶段及上游 Phase 卡的任务/验收范围），
不复制工程写集表；等 build-plan 落出 `Execution Index` 后，日志才改指写入集列。
这一步的 owner 是日志作者；触发点是索引首行落盘。谁在索引不存在时要求日志
先交完整写集表，谁就在造第二份主文——按失败信号处理，不在日志里补表求过。
只停受影响取源，不在日志里复制工程写集表求过，不以未来路径冒原件可读。
两条指向 spec-task 的新家句现在 0 条：新家还没建，本卡不提前指空文件。
谁补是 P9 新任务家作者；补不上时停在 P9 新家创建前，旧指针保持原样。
例外由 lead 书面授权；P9 建新家时同批接这两句。
不得因任务模板出现自动开启第二趟删除。

### 数据面为什么不改？

现 `stage-content-contracts` 全文 frs 扫描会把归档样本编号投影进 `phase_rows`。
真实绑定取 Task 的 Source / FR / AC 字段，覆盖分母取 `acceptedFrs` 与 `taskCards`。
已读 `run-checks`、`final-chain`、`stage-runtime` 的现消费者没拿该全文 frs 决定覆盖。
不把旧样本 FR 冒当前需求，不为这处无现消费者的统计新增控制机制。
若后来取得真实 consumer 新证据，再交原 owner 定向调查。
该面 owner 是 `stage-content-contracts` 原维护者；停点是出现真实 consumer 读全文 frs 决定覆盖。

### 八类影响各是什么？

| 面 | 本卡增量与实际边界 |
| --- | --- |
| 接口 | 五口原返回字段与错误码保持；只补标题组、缺项判断与布局分支 |
| 数据 | 旧日志、prd、task 与 fixture 只读；受控变体只在隔离副本，原件不可变 |
| 权限 | 读口只读材料、只回事实；正文修正仍归原材料作者 |
| 运行时 | 无新入口、新状态、新字段或执行器；方法文字与读口由现消费者使用 |
| 测试 | 四份既有契约测试只加兼容 case；原冻结断言与 oracle 不改 |
| 文档 | 三条纯指针各只写一处；三行搬位只搬不改字 |
| 迁移 | 旧归档与旧同稿只读兼容；第二趟模板删除不迁移、不提前激活 |
| 成本与恢复 | 合格旧读数可复用；坏例回原作者窄修，原判者定向复验 |

### 受保护的现读数（2026-12-02 实读，不是上游摘要）

`workflows/make-decision/flows/small/SKILL.md` 149 行、`steps.json` 172 行，
两份轻档全字节与相同输入内部结果保原，本卡只做保护与复放对照。
归档日志 914 行，全文只读；其标题组原样实测仍为 false，冻结的 incomplete 不变，
不改归档用例的断言与输入。`decision-log-template-v2.md` 395 行，只读。
`runtime/stage/stage-content-contracts.mjs` 2015 行、`check-phase-acceptance.mjs`
599 行由 P7 改过，本卡只消费其当前字节，不回改、不为兼容放宽判据。
规格 2016 行、决策日志 749 行、索引 56 行（2026-12-02 本卡交回前复跑；
1968 与 1962 是同一轮跨卡修复前后的旧读数，只作沿革）均只读，本卡不回写；不接 provider、
不改宿主配置、不新增许可链；不可逆步骤 N/A。

### 定序、读集与合并责任

- **读集**：上表十二处、`spec.md`、`phases/index.md`、P2、P3、P7 三卡与 P9 卡。
- **定序写主**：P2 先交检查器窄分支，P3 再交 consumer 与共享断言；本卡接当前字节后
  只写兼容增量，不回退到任务初始文件盖掉前写者。同一路径同时只有一个写者：
  实际开发串行，独立只读可并行。
  这里 P2 是**文件级前写者**（`tools/cli/check-stage-steps.mjs` 与
  `check-stage-steps.test.mjs` 的窄分支），不是本 Phase 的阶段级依赖；
  机器字段「依赖」只写 P3、P7，必须与 `phases/index.md` P8 行的「依赖」列逐字一致
  （`stage-content-contracts` 按两处标识符集合相等校验，多写一个 P2 会让该行红）。
  实施者按本节与任务 4 的前置读 P2，不看机器字段。
- **任务写序**：任务 1 与任务 2 同写 `decision-evidence-consumption.test.mjs`，串行，
  任务 2 接任务 1 交回的字节；任务 3 写 `status-derivation.test.mjs`，可并行；
  任务 4 接 P2/T003 与 P3/T004 的字节；任务 5 接 P7 字节，其三分文件可按文件序写。
- **接口符号清单**：无新增导出符号。
  被引用的既有符号是 `DECISION_LOG_REQUIRED_HEADINGS`、
  `requiredHeadingsPresent`、`readDesignBlocks`、`readDesignPackages`、
  `checkInlineDesign`、`companionProblems`、`terminalAssessmentQuality`、
  `prdTaskSectionFact`、`readDeclaredEvidence`，只读。
- **合并责任**：十二处由唯一实施者按任务号落；冲突回最先写该路径的前写者，
  lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

四条客观检查，只证结构与被冻结的行为未变，不产出验收结论。
真实效果由独立读者与独立判者按「这一 Phase 怎么验收？」的五次回放判。
RED 只由具名目标断言失败产生，setup、导入或 fixture 错误不算，本来通过的用例保真。

1. 四份契约测试，T001 至 T004 共用；T005 另有客观检查：

```sh
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/final-chain-runner.test.mjs tests/contract/decision-evidence-consumption.test.mjs tests/contract/status-derivation.test.mjs tests/contract/check-stage-steps.test.mjs
```

改前基线（2026-12-02 整文件实跑）**退出 1，12 failed / 839 passed / 2 skipped（共 853 条）**。
**2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签在 `tests/`、`runtime/`、
`core/`、`scripts/` **全仓 0 命中**（实读复现），原命令输出 `853 skipped / 0 passed`、
**exit 0**——四条任务卡的核心目标断言（ORACLE-P2-CURRENT-V2-CHECKLIST）从未运行过一次，
而门禁全部报绿。这是 19 卡里唯一「整张卡的门禁面全部失效」的情况，所以五处
（四个任务门禁 + 一个 Phase 级 `gate_cmd`）全部改整文件。
按文件拆的真实读数：`final-chain-runner` 6 failed / 274 passed、
`decision-evidence-consumption` 6 failed / 121 passed / 2 skipped、
`status-derivation` 216 passed、`check-stage-steps` 228 passed。
那 12 条既有红全部改前既有、均不属 `ORACLE-P2-CURRENT-V2-CHECKLIST`，具名清单与归属见 T001、T002 的「预期退出码」；
**本卡不修它们，也不在此命令上加 `-t` 退缩**。
`ORACLE-P2-CURRENT-V2-CHECKLIST` 至今 0 命中，所以这条命令今天只报文件真实状态，
**不证明任何目标断言通过**，`expected_exit=1` 不是通过条件。
本工作树 `node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache`，没有 vitest，
故用相对路径 `../workflowhub/node_modules/vitest/vitest.mjs`（兄弟主检出
`workflowhub`）；换机或主检出改名按同一相对位置改这一处，不写死绝对路径。

2. 模板首卡读回，整文件跑，不按用例名过滤，名字怎么改都不会假绿：

```sh
node --test tests/contract/phase-author-first-card.test.mjs
```

现基线 10 tests / 8 pass / 2 fail，那 2 条（`公开首卡`、`改坏必红`）改名前已失败，
不并入判读；只读受控范围用下面这条，现基线 8 tests / 8 pass / 0 fail：

```sh
node --test --test-skip-pattern='ORACLE-PLAN-FIRST (公开首卡|改坏必红)' tests/contract/phase-author-first-card.test.mjs
```

不用 `--test-name-pattern`（实测）：名字匹配不到照样 exit 0 且只报 1 test passed，
改个用例名就变假绿；`--test-skip-pattern` 写错时排不掉的用例照跑，实测打错一处即
9 tests / 8 pass / 1 fail、exit 1，错法只会变红。

3. 已知 setup 缺口：`decision-evidence-consumption.test.mjs` 第 8 与 1366 行重复导入
`realpathSync`，`node --check` 实测 exit 1、SyntaxError 点 1366，而 Vitest 下仍收集
到该文件 129 tests（两读数不一致）。该旧事实保留，当前不改 tests，也不把未来 case
添上就报 RED；由 P3/T004 在首产品 hunk 前窄去重、交可语法收集的字节。本卡接可收集
字节后才跑具名目标断言；交回仍不满足时只停这份 test 接缝，其余安全面继续。

4. 语义面：`gate_cmd` 只是结构前置，不产出验收结论；标题检查只证标题面，正文与来源
由原读取链与独立判者核，命令退 0 不能替。包六旧五合同逐 case 失败原因复用，仅新变更
命中的 case 定向复跑；`prd-task-section-consumption` 与 `phase-acceptance-readback`
只读，不改旧断言；新增红逐条归因，红减少也须说明，不拿合计抵消缺项。

### 同输入正反例怎样判？

旧日志用 hardening 归档全文；变体保来源、决定与其余项，每次只动指定位置。
两日志读器吃完全相同的实质条目与指针正反输入，保原每包设计锚与输入 hash 或路径；
三标题变体另列终链输入清单，不送两日志 parser 代替原样旧基线。
基线 CLI 的 `checkInlineDesign` 测试按现合法收敛 fixture 的真实建 worktree 与 task
前置构造；it 内私有 fixture 不能跨文件 import，新增 case 在所选中复用认证结构。
不执行旧 it 充新 case；保 `WORKFLOWHUB_TASK_DIR` 与 canonical 根、清单唯一指针、
同包卡与五件声明及 hash。先断言合法输入 CLI 0 且输出含本包实质，再送同输入单点坏形
到 `checkInlineDesign`；仅 `readDesignPackages` 返回不证明 throw 路径已到达。
配套负控走原 export `reconcileDesignLanding` 的 C 表 gaps；legacy 无收敛指针时只证
原解析，不要求本来不执行的 `checkInlineDesign` 抛错。

标题接缝用受控合法旧形，不能把归档原字节冒成已合法旧标题。
**基线件是 hardening 归档全文**（`specs/archive/execution-quality-build-code-hardening-20261119/decision-log.md`，
2026-12-02 实测 914 行、sha256 `2f97e11d6df3f5b034f3aa308e5c28a0df784d355d6d1246a3d8420402225936`），
不是 20261026 归档（那份无 `## 4. 每包设计`，两读器都是 0 包）。
隔离副本只作三处逐字变换，三处源字面在该基线里逐条实测存在（各 1 次）：
`### 1.1 任务是什么`（`:14`）换 `### 1.1 任务身份`、
`## 4. 每包设计`（`:219`）换 `## 4. 工作包与决定`、
`### 5.3 全局未决`（`:821`）换 `### 5.3 未决项`；
其余字节与内容不变，也不替代两日志读器的原样输入。
再把这三点分别换回新标题，保标题层级、编号及全部正文。

**两件事必须分开报，不许合成一个布尔**：

- 这份受控旧形是**构造件，不等于真实旧材料**。它的关键读数不是「包数」而是**入口标题**：
  三处变换把 `## 4. 每包设计` 换成 `## 4. 工作包与决定` 之后，两个包 parser
  （`readDesignBlocks`、`readDesignPackages`）的包设计节入口都只认 `每包设计`，
  于是**同一份正文从 10 个包掉到 0 个包**（2026-12-02 本卡实测）；而 0 包时
  `package_design_incomplete` 一条都不发，读数静默降级成「没包、没意见」。
  这正是本卡要给两 parser 补 `工作包与决定` 入口的原因：补之前，
  「旧形 `required_sections_present=true`」能过而一个包都读不出，正控是假的。
- 真实 hardening 归档原形四组实测为 任务身份 false／原始需求 true／工作包与决定 false／
  未决项 false，但两读器都能读到 **10 个包**（它用的是 `## 4. 每包设计` + `### 4.N 名字`）。
  **标题组的 false 是真缺项，不是要修的正控**：它在验收 1 里以 false 与环二 incomplete 保真。
  `未决项` 那一组在 hardening 里对应的真实节是 `### 5.3 全局未决`，补 `全局未决`
  进接受集后转 true——这是「已定新标题被认」，不是「归档缺节被补上」。
- **现日志是 0 包的那个，但根因不是节标题缺**：它有 `## 4. 每包设计`，包标题却写成
  `### 工作包 N：…`，两个 parser 的包标题正则只认 `包 N：`／`4.N 名字`，
  于是 12 个包一个都没认出来（2026-12-02 实测：只把 `工作包 N：` 换成 `包 N：`，
  两读器立刻读到 12 个包）。这条属**包标题**面，不属本卡五处读口的任何一处：
  现日志的包标题由 P18 的日志写法负责，本卡不认这个形状、也不替它补 parser。
  本条只如实记读数：现日志标题组 false／true／false／false、包数 0，不据此判本卡失败。
- 本任务把上面三件事分开断言，不许用一个布尔盖住，也不许拿包数反推标题组。
   所以「旧形 `required_sections_present=true`」只对受控构造件成立，不得写进真实归档的期望。
两份受控日志各真实重采扫描与输入 hash 绑定，不拿旧 capture 回填；
归档原形标题组读数与 10 包读数冻结，incomplete 不变。0 包的另有两份、根因各不同：现日志是包标题写成 `### 工作包 N：`（归 P18），20261026 归档是没有 `## 4. 每包设计` 这一节；两者的 0 包都不是本卡五处读口要修的形状。

| 用例 | 输入与单点变化 | 精确 expected 与上限 |
| --- | --- | --- |
| 终链标题旧新 | hardening 基线三处变换后的旧形，再替新三标题；**同一形同时送 `readDesignBlocks` 与 `readDesignPackages`** | 两版 `required_sections_present=true`；两 parser 在 `工作包与决定` 与 `每包设计` 两种入口下都读到同一 10 个包与同组 `missing_items`（补入口前该形是 0 包，是本用例的 RED）；无原扫描不冒环二 completed；真实归档原形标题组 false、包数 10 不变 |
| 终链标题真缺 | 删身份标题及该段，正文、列表、围栏留同名词 | `required_sections_present=false`、环二 incomplete；不是来源 unavailable 冒目标 RED |
| 两 parser 只认一个入口 | 只保留 `## 4. 每包设计`，同一形再换成只有 `## 4. 工作包与决定` | 两形都要读到包身份与正文；只认其一时该用例红、并点名哪个 parser 漏了哪种入口 |
| 有效指针 | 可迁出细节换「写入集见 `phases/index.md` 写入集列」，保原需与验收正文 | 两读器同包 `missing_items` 不含它；baseline 不 throw；独立者真读到目标 |
| 指针断链或错任务 | 只让目标不可读，或换另一任务同名节 | 保两读器与收敛 CLI 实际 raw、目标路径与身份；独立者具名未完成 |
| 空指针、见上、任意字 | 只换成「写入集见」、只写「见上」或「随便几字」 | 独立者找不到应有目标即未完成，保原缺项严重度；结构可读不代语义通过 |
| 原需或验收冒指针 | 保标题，去原需识别记录或验收实质，只留裸或断链指针 | 原需记录真移除沿下行原需真缺的 CLI 1；其它非空结构保原输出，独立者仍判未完成 |
| 真空或纯无 | 依次删调研整段、保标签空正文、只写无 | 链 `missing_items` 含调研、`package_design_incomplete` 点包号与 owner、exit 0；收敛 CLI 1 且 `BASELINE_SOURCE_INVALID` 含缺实质条目：调研 |
| 原需真缺 | 移除原始需求节可识别来源行，保标题与包正文 | baseline CLI 1 且 `BASELINE_SOURCE_INVALID: no recognized 需求 source records`；链保原 warning，不冒同一 throw |
| 配套真缺 | 保配套与影响标题，删配套迁移子项；再单项换必要子项为空 | C 表 gaps 点名实际缺或占位项；链不细查四子项，独立者判未完成 |
| AC 旧新 | `status-derivation` 的 terminal fixture，Appendix A 换验收判据，AC-ONE 与原报告绑定同更 | public status 投影同组 AC-ONE，typed result 与分母核对相同，不冒本任务终末 pass |
| AC 真缺 | 删判据节 AC-ONE 声明，保附录外提及 | gaps 含 `acceptance: current spec has no readable declared AC denominator`；`quality_status=incomplete`，不借节外编号 |
| PRD 旧形 | 从 prd-template 的 CARD-001 取原六字段与四行正文，保实际 writer 与附录 B 行 | `present=true`、`task_id=CARD-001`、`path=prd.md`；line 与 heading、provider、覆盖 refs 取当份原行 |
| PRD 旧正文缺 | 只留任务标题、删交付正文或一个验收行，保后继 CARD-002、writer 与附录 B | `present=false`、`path=prd.md`，reason 点首缺字段或验收行；不得由别卡、空卡或附录补齐 |
| PRD 旧逐字段或多段 | 逐次只删或留空一个六字段或一条验收四行；多结果只毁第二段；「无；可独立开始」另保正控 | `present=false`、`path=prd.md`，reason 点当前任务或结果首缺项；完整别卡与前一段四行不能补齐 |
| PRD 新形 | 同 CARD-001 内容改三列地图，受控 `tasks/CARD-001-config-location.md` 七段保原语义与四行 | `task_id=CARD-001`，path 为该 task 文件，line 与 heading 为真实正文；`provider_ref` 指原句、`coverage_ref` 指附录 B 行 |
| PRD 新 T1 形 | 保原 CARD-001 供件与 9f0b 不动；另在原四文件 gate 用同业务内容造 `tasks/T1-config-location.md` 与附录 B 行 | `task_id=T1`，path、line、heading、prd 原 writer 与 T1 覆盖可读；不添第四 ID 列，不把 CARD 拼写当唯一新形 |
| PRD 地图与安全负控 | 首行逐次仅空目的、去路径、标题或路径或覆盖冲突、越根、别名、符链，保后继任务；再用首合法后坏、移后坏到首位 | 首坏 `present=false` 且不跳后行或旧 branch；点该候选或 `prd.md` 与实际缺项；首合法只投影该任务 |
| PRD 新逐字段或多段 | 保 task 文件存在，逐次只删或留空一项七段或一条四行；多结果只毁后段 | `present=false`，path 点选定 task，reason 点结果首缺项；不靠其它段落或 task 补齐 |
| PRD 正文缺 | 删除或标待建、只空标题或缺交付或验收实质 | `present=false`，path 点该 task，reason 点不可读或首缺节；不因地图路径退 `present=true` |
| PRD 来源或覆盖缺 | 旧同稿与新地图分别删 prd 写入者句或附录 B 对应行；另留 T10 与 CARD-0010 近号碰撞负控 | `provider`/`provider_ref=null` 或 `coverage_ref=null`；不从其它表格或子串补；独立判者指未取得 |

「有效指针」不是任意文字的通行证；原需、验收与配套义务不能靠裸路径替代。
指针须指当次可读实质目标，断链、错任务或只剩「见上」由独立者判未完成；
机器只报可验证结构，不宣称能理解任意自然语言。

### 独立预写的任务布局目标怎样取用？

原判据仍是上表、`ORACLE-P2-CURRENT-V2-CHECKLIST` 与全局验收八。补充供件由独立测试准备者预写，
沿 009 索引的 `source_items[2]` 取 607 完整源码 diff，重建后对应
`reader-task-layout-consumption.test.mjs`，14798 字节。

| 件 | 路径（任务根下） | 读数或摘要 | 证明什么 |
| --- | --- | --- | --- |
| 009 索引 | `quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json` | `source_items[2]` | 指向 607 完整 diff 与重建关系 |
| 607 diff | `quality/tests/2026-11-30-607-test-preparation-t008-exact-layout-diff.output` | 15300 字节；SHA256=`aee3b27e63aad2ab8bbbe5592be0b22c7c84594728039444932a51dc1fa7dfc3`；剥新增行重建得 mjs 14798 字节、`9f0b1188f0fc0431253e4af5d99dd371bf8c91c1c28854c8a7f426d53305afc8` | 承载预写测试源码，只作传输件 |
| 606 RED 回执 | `quality/tests/2026-11-30-606-test-preparation-t008-exact-layout-red.json` | 支持工作区实跑 | 第 202 行目标断言 false |
| 606 原输出 | `quality/tests/2026-11-30-606-test-preparation-t008-exact-layout-red.output` | 同次 raw | 失败与其它业务缺件 |
| 609 版本核对 | `quality/tests/2026-11-30-609-p8-consumed-t008-support-test-version.output` | 当时源码与 CLI hash | 同 base 观察，不是本轮执行 |
| 023 交回 | `quality/evidence/build-plan/test-preparation/2026-11-30-023-t008-reviewed-red-six-item-handoff.md` | 六项回传 | 021、022 只判提案与目标 RED |

raw diff 只承载源码，不能直接 `node --test`；原 provider 借现 `createTrackedTempDir`，
在 W 的 `tests` 外 owner scratch 按单一新文件 hunk 剥新增内容行，保 LF 及末 LF；mjs
以 `flag: 'wx'`、`mode: 0o600` 独占创建同 basename 并核字节与 SHA；原 tester 同一生命
周期读回与核 hash 后消费真实 mjs 路径，合法调用并消费终态后回收。当前不物化或运行。
预写目标名与父 case 见下表；用 `node:test`，不在四份 Vitest 选择器内，只作独立证据，
不作 T004 门禁；完整 argv 待物化后由原 provider 交回。

| 预写目标 | 名字与归属 |
| --- | --- |
| 目标断言名 | `ORACLE-P2-CURRENT-V2-CHECKLIST: valid three-column map resolves the full task body and original provenance` |
| 父 case | `ORACLE-READER-COMPAT` |

606 与 609 在支持工作区调用，sourceRoot 为旧主仓，HEAD 同 165b 设计基线；所读
`check-stage-steps` 的 SHA256 为
`92be05f92bb4689ed2ca9851974cfdeef79eb2f749eab8f840d5bcebd3c5a65b`，
与当时本卡源码采样相同；这是设计期同 base 观察，未在认证 W 物化或收集。
旧模板全文控制通过，新三列地图及四个实际任务文件已写入隔离根；原六字段与四行迁为
七段，当前读器仍读 prd 同稿分节而 `present=false`，在 test 第 202 行命中 false 与
true 的具名目标断言；父 `subtestsFailed` 不另计目标，CLI 其它业务缺件导致的总 exit 1
也不是该 RED 理由。另有 204 只观察链读器空正文与纯无未报缺；第 202 行后的正文
path、line、heading、来源、覆盖与 evidence 成功断言，及空正文、缺 writer、缺附录 B
行三个负控均未到达。其余四读器、轻档、双版本及完整人读仍按原计划，不能由这一单缝红
宣称整条 AC 已收集。

Score 只有本卡目标与 DNT 对应的该冻结 test 源，607 或以后传输副本只承载同一评分源；
DNT 含该供件的断言、预期与固定输入含义，任务 4 实施者没有改分权。文件不并入认证 W，
不加本阶段十二写集，原四契约的既有冻结断言不改；原副本当时 mode 600 仍可写，W 接续
尚无已核临时实物。物化、依赖与禁写隔离四件见「冻结评分与外源入口谁交？」。

未来入口由原 provider 交上述实际临时 mjs 路径，原测试 owner 核当前源码闭包后使用；
不照搬 606 旧 main 值，capture 的 cwd 改在本认证 W：
`/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130`，
不加 `-t` 或名称过滤，保旧控制、目标及后续三个负控。argv 固定前四项，第五项只取原
tester 已核字节的 mjs 绝对路径：

| 位 | 值 |
| --- | --- |
| 1 | `/usr/bin/env` |
| 2 | `WORKFLOWHUB_T008_SOURCE_ROOT=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130` |
| 3 | `/usr/local/bin/node` |
| 4 | `--test` |

这不是现时完整可执行命令；未取得实物不拼完整命令，不把 607 raw diff 当可执行 mjs。
实施 W 或受保护副本位置改变，由原 owner 换成当次已认证绝对根与路径并 capture；不能
留空后按脚本相对位置默认取根，也不能固定 606 旧 main 而冒改后 GREEN。该 env 由 test
第 12 至 13 行 `realpathSync` 读取，load 从此根取 temp-dir、task-handle、task-store；
`cliPath` 为该根 `tools/cli/check-stage-steps.mjs`，layouts 从同根取现 prd-template；
fixture 取 sourceRoot 当次 HEAD，要求源 main ref 及 baseline 对象可达。从 baseline
显式建自有临时 Git、task 与 materialRoot，不要求实施分支为 main；clone 不自动复制
未提交 defs；源码与 native loader 读取的根由原 owner 依实际 capture 核相配，不能仅
HEAD 和 CLI hash 冒整组一致。`SOURCE_ROOT=W` 只取 W 代码，不自动使 dirty 方法、defs、
data、依赖与 main 或 HEAD 克隆相配；不配时交原 provider 或 owner 窄 setup 与 TCR
处理，不暗中 overlay 或 commit，不改断言，不拿 Main165 当 W 的 GREEN。
`card()` 从临时 worktree cwd 向源的绝对 `cliPath` 传 `build-prd/step4/card/json`
及真实 task-path、material-root、commit，不传 `--repo-root`；临时身份、路径与 commit
由 fixture 实际生成。原 owner 交当次 sourceRoot、HEAD、CLI 与模板 hash 及完整 argv、
cwd、原输出；公开 card 须实达已定分支，依赖、身份或 setup 失败不冒目标 RED 或 GREEN。
此补充入口不选 pattern 跳过旧控制，也不替换原四文件完整 RED/GREEN gate。

### 完整方法改前改后怎样消费？

before 取所有前写者交回后、本阶段首改前的完整 decision-log 方法，after 取本阶段最终
全文。两隔离作者各只得一版本全文和同一真实业务输入，配该版规则、模板、脚本与路径
映射；不给另一版本或现成答案，不强迫旧方法读新家，不把 165b 统一当执行基线。保两侧
完整日志业务产物及实际取范围、写集指针、缺源恢复结果。独立测试者在本阶段交回前另读
两完整件，核漏项、输出、范围、恢复及原需语义；缺件具名回原 owner，不将 setup 当旧法
质量差，也不能以换路径、标题齐或样例骨架代完整业务效果。

### 轻档保护怎样复放？

共享读器变更后复放阶段一的真实轻档调用，比较内部返回与错误。不只比路线名或空 diff；
缺原件保未判并回阶段一提供者。该原件沿既有 P1→P2→P3→P8 链传递，是已声明轻档保护
供件；不另加 P1 直接 DAG 边，也不改任务依赖。轻档两文件全字节与相同输入内部结果都
保护，见「受保护的现读数」。

#### 验收活动预算怎么算？

数据准备约十活动分钟，命令与定向观察约二十，独立判读沿规格约二十；轻档复放约十五，
修复复验预留约十五，合计约八十活动分钟。这是人读估算，不是时长、文件数、命令数或
预算门；独立只读面可并行，审查、用户与环境纯等待另记墙钟。资源是现本地 Node 与依赖，
不需账号或生产数据，不自动安装或出网。

### 自动作业与对外传输怎样判？

本卡不新增无人逐步调用就触发的入口，也不让字节出本机或本仓到外部服务；未来 diff 只在
本地读取和说明接缝，独立测试者依原 diff 与 capture 核边界。因此不适用对外四段，本地
不回网子进程不当对外发送。「拒了什么」要点名具体坏输入和在哪一层不能继续。

### 风险与回退怎样处理？

最小回退是一口读器及新增对应 case；两日志语义相依时一并回原一致版。以开工当前字节为
基准，仅撤本次 hunk，保前序 writer 字节及失败原件。标题吞空就撤新接受支；合法指针误拒
回原正文判断窄修，不改 oracle。模板三行单独搬回原位，逐字核冻结句，其余模板不动。
无外部写库、发布或权限动作，不适用不可逆补偿。回退含验证估计十五活动分钟，未来回填
实测，不成停手时限。本轮只有档 A 走查计划，未真退；独立读者以后核基准、无补偿、
他人字节、原失败与真实耗时，不能用「已走查」代恢复成功。
预演一：开发者补标题后独立者删身份整段仍 true，说明吞了真空。
预演二：开发者只测 `readDesignPackages`，实际收敛 CLI 在 setup 失败，不能报一致。
预演三：下游拿到 task 路径但正文空，读器必须点名缺节而非交付成功。
承接者未指派，lead 在 build-code 派发前指定唯一开发者与独立测试者；期限为本阶段交回
前，缺源仅停受影响面；方向或验收变更回原决定人。

## 下一消费者拿什么继续？

- **下游**：P9 拿五口实际输入输出与未接面，再创建新 task 方法家。
  本阶段承担新格式读口兼容，不把这项推给下一阶段。
  P9 承担真实新旧 producer 业务链及两处新家指针，创建时同批接。
  P18 接日志方法当前字节；P10、P14 接阶段模板当前字节。
  P19 只汇合本地首判，不代补漏验。
- **残余与未闭环**：第二趟模板删除仍延期，owner 是原模板 owner。
  触发条件是包五落任务模板目录；触发前不给激活依据，不新增反向依赖。
  真实新生产链归 P9 独立首判，本卡不拿受控布局冒它已完成。
  五次回放尚未执行，记 `incomplete`，时点是本阶段实施交回前。
  门禁标签仍零命中；606、607、609 是设计期同 base 观察，不在认证 W。
  `decision-evidence-consumption.test.mjs` 第 8 与 1366 行重复导入是 setup 缺口。
  冻结评分源未在 W 物化，物化归原独立测试 owner。
  计划证据未生成前不冒存在，实际 producer 以后交真实 ref。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成五个任务：一个任务是能独立开发并独立验收的增量，
做完一个就跑它自己那次回放，过了再进下一个。
不按文件或步骤切：任务 1 与 2 改两份读口、同写一份日志测试，因为标题面与实质指针面
各有一次回放；任务 3、4、5 各改一件事。
五任务的验收范围都是 `AC-ROUTE-008` 那五次的子集；审查与终末验收仍按 Phase 一次，
编号本 Phase 内从 `T001` 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。
五卡共用四件事，卡内不再重复：owner 是本阶段唯一开发者；测试无页面、数据库或
外部服务；RED 只由具名目标断言失败产生，setup、导入或 fixture 错误不算；
未判语义记 `incomplete`。

### 任务 1：日志两读口认旧新标题组，真缺节仍具名

为什么做：标题组只认旧名，两组新标题被误判；删整段也报标题齐。
谁在什么时候用：`材料 reader 维护者`，旧日志还在被读、判标题与缺节时。
交付什么：旧新标题组都读到需求与身份，删整段报 false，空正文进 `missing_items`。
失败信号：新标题仍判缺；真缺的未决项被补成接受标题；删整段仍 true。
不做什么：不改日志正文、基线、AC 分母、任务布局与三条纯指针。
前置：P3/T004 交三份共享测试当前字节，P7/T001 交阶段写法。
怎么做：先预写具名 case，目标断言真失败后窄改两处读口；
共享读器改完后复放阶段一的真实轻档调用（P1 交来的原件），比内部返回与错误，
不只比路线名或空 diff，记录落 `command-1/` 同目录；缺原件记未判并回 P1 提供者。
怎么验收：验收 1 全文，本任务单独可判。
证据：见下「证据」字段；证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
下游（含何时停）：任务 2 接日志正文；标题仍在就吞缺时停，回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P6；N-008；包六 D-1、D-2、D-3；FR-ROUTE-018；
  AC-ROUTE-008。
- **输入**：P3/T004 供三份共享测试字节，P7/T001 供阶段写法；旧日志、现模板与
  status 或 step fixture 由开发者提供；下阶段新家不是前置。
- **文件 / 符号**：`runtime/task/final-chain-runner.mjs`、
  `tools/cli/check-decision-log-chain.mjs`、
  `tests/contract/final-chain-runner.test.mjs`、
  `tests/contract/decision-evidence-consumption.test.mjs`；符号
  `DECISION_LOG_REQUIRED_HEADINGS`、`requiredHeadingsPresent`、
  `readDesignBlocks`、`checkDecisionLogChain`。
- **动作**：两读口的标题组与缺项判断。补 `这是什么任务`、`每包设计`、`全局未决`，
  只在接受集加项、不改 `includes()` 匹配语义；`SPEC_REQUIRED_HEADINGS` 四组与归档四组
  读数须逐条不变（任务 1 的不变 case 断言这一点）；空正文与纯占位算缺，
  保十项名与 `none()`；`readDesignBlocks` 的包设计节入口同时接受
  `每包设计` 与 `工作包与决定`；其他字节不动。
- **使用场景**：`材料 reader 维护者`｜新标题已定、旧日志还在被读时｜
  `runtime/task/final-chain-runner.mjs` 与
  `tools/cli/check-decision-log-chain.mjs` 现字节｜
  旧新标题组都读到需求与身份，删整段仍报缺项｜不改日志正文、不删旧模板。
- **输出 / 失败**：`required_sections_present` 读标题组；删整段且无其他合法标题须
  false、环二 incomplete；`missing_items` 点名调研等；`package_design_incomplete`
  仍 warning、`exit_code=0`；原来源缺失仍 unavailable。
- **边界 / 禁止改动**：small 全目录、旧归档、spec 与 prd 与 DL 模板、原冻结断言与
  其他 Phase 不动；`stage-content-contracts`、`check-phase-acceptance` 只消费字节。
- **依赖**：P3/T004、P7/T001
- **测试层级 / 技能**：feature 与 backend-testing；CLI 读取、错误面与独立语义读回。
- **场景 / 夹具或服务**：同一归档日志与已定新标题；空正文、纯无、删原需、缺配套；
  副本用 `createTrackedTempDir` 同进程建用收，活 PID 或换 inode 保留。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/final-chain-runner.test.mjs
  tests/contract/decision-evidence-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；口径见「怎么验证？」首段。
  **实况（2026-12-02 整文件实测）：退出 1，12 failed / 395 passed / 2 skipped，共 409 条。**
  这个 1 是**文件级真实状态，不是本卡 RED/GREEN 的判据，更不是「预期非 0 即通过」**。
  本任务是 T001：文件取 `tests/contract/final-chain-runner.test.mjs` 与
  `tests/contract/decision-evidence-consumption.test.mjs`。四文件汇总命令只作
  Phase 级 `gate_cmd`，不作任务门禁：`decision-evidence-consumption.test.mjs` 的
  第 8 与 1366 行重复导入未由 P3/T004 修好前，把它塞进别人的门禁会让
  T003、T004 因别人的接缝变红；任务 3、4 各自只跑自己那份。
  **2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签在 `tests/`、`runtime/`、
  `core/`、`scripts/` 全仓 0 命中（2026-12-02 实读复现），原命令输出
  `409 skipped / 0 passed` 且**退出 0**，一次都没跑过目标断言；过滤式在这里
  连「跑没跑」都区分不出来，所以只能换整文件。
  **整文件会带出的 12 条与本卡无关的既有红**（2026-12-02 实测逐条名，全部改前既有、
  均不属 ORACLE-P2-CURRENT-V2-CHECKLIST）：
  - `final-chain-runner.test.mjs` 6 条：`run-checks task path > prints exactly one JSON report and exits 0 for a task with missing rings`、
    `… > preserves the no-argument aggregate output and exit in an owned exact import fixture`、
    `final-chain report canonical main historical diff visibility > explains genuine baseline-to-current main scope with identical canonical roots while preserving outside conflict`、
    `… > does not infer a historical merge from root equality alone and restores explicit physical facts`、
    `final-chain repeated real skill dependency declarations > one actual sourced condition observation does not duplicate the same source and slug across stages`、
    `final-chain method-only real skill dependency declaration > … same source and slug across stages`；
  - `decision-evidence-consumption.test.mjs` 6 条：`keeps a complete controlled package at exit 0`、
    `rejects role originals that reviewed different card bytes`、
    `reports ring 2 incomplete with the missing title groups, ring 8 completed and ring 9 unavailable`、
    `names the missing 质询 on an otherwise legal package without changing exit 0`、
    `keeps a five-part legal package free of the 质询 gap and at exit 0`、
    `points out a reversed ask-then-design order instead of accepting it`。
  这 6 条 `decision-evidence-consumption` 的红归 P3/T004 的接缝与 P18 的日志节，不归本卡；
  本卡不修它们、不为它们放宽断言。
  **为什么仍然整文件跑**：过滤式在这里是纯粹的空转（零命中恒退 0），整文件至少把
  这 12 条既有红摆在视野里，不再让读卡人以为文件是绿的。
  **这条命令不是本卡的 RED/GREEN 判据**：本卡的目标断言是 `ORACLE-P2-CURRENT-V2-CHECKLIST`，
  它在该文件里至今 0 命中（目标 case 尚未写入），所以今天这条命令既不能证明
  「目标 RED 成立」、也不能证明「目标 GREEN 成立」；`expected_exit=1` 是
  **文件级真实状态**，不是通过条件，更不许写成「非 0 即通过」。
  本卡的红绿只由目标 case 写入后的具名断言与独立读者回放判。
- **RED 目标失败**：`ORACLE-P2-CURRENT-V2-CHECKLIST`。断言：三标题须被接受，删身份整段且无其他合法
  标题须 false，空正文与纯占位须进 `missing_items`。
- **RED 证据**：计划 RED — 标题组 case 未写进测试名，当前零命中；风险是把
  `853 skipped` 当通过；客观替代为独立读者复放旧新日志并审两读口原输出。
- **GREEN 判定器**：ORACLE-P2-CURRENT-V2-CHECKLIST；独立读者依同输入原输出读到需求与身份，
  真缺项以 false、incomplete 保真。
- **证据**：planned:
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-1/`。
- **覆盖上限**：只证两读口的标题与缺项面，不证基线、验收分母、任务布局与纯指针。
- **停止 / 恢复**：缺源或无合法 fixture 只停该接缝回提供者；坏例吞过回原作者窄修、
  原审定向复验；未决项真缺回日志作者 P18 补节。
- **完成**：前置（不作完成条件）：方法、摘要与具名检查可读并保原输出；
  轻档原件由 P1 提供者交回。
  完成条件（只写效果）：独立读者首次判旧新实质同义、真缺项保真；轻档复放
  两侧内部返回与错误逐项可比且无未解释差异；finding 处置齐。

### 任务 2：基线读器不误拒有效指针，真空与原需缺仍报错

为什么做：有效指针有可能被当成缺实质；真空与纯无要靠原判据挡住。
2026-12-02 实测现正文已能接普通有效指针、空正文与纯无仍判缺，故本任务先复用。
谁在什么时候用：`材料 reader 维护者`，成对核有效指针与真空的那一刻。
交付什么：有效指针复用原正文判断并记本来通过；真空、纯无与原需缺仍 CLI 1；
配套缺子项仍落 C 表 gaps。语义级判读（断链、错任务、只剩「见上」）不在机器读口内，
由独立读者按验收 2 判未完成。
失败信号：有效指针被真误拒（真误拒才改代码）；配套缺被写成必 throw；
把 `readDesignPackages` 有返回当实质已读。
不做什么：不改终链标题、AC 分母、任务布局与纯指针；不改验收正文。
前置：P3/T004 交三份共享测试当前字节；T001 交回同一份
`decision-evidence-consumption.test.mjs` 的当前字节（任务 1 先写、本任务接它的字节）。
怎么做：先预写具名 case，再送单点坏形到 `checkInlineDesign`，真误拒才窄修。
怎么验收：验收 2 全文，本任务单独可判。
证据：见下「证据」字段；证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
下游（含何时停）：下一包作者用基线结果继续；仍误拒时停并回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P6；N-008；包六 D-1、D-3；FR-ROUTE-018；AC-ROUTE-008。
- **输入**：P3/T004 供三份共享测试字节；同日志、合法收敛 fixture 与配套原件由
  开发者提供。
- **文件 / 符号**：`skills/spec-plan/scripts/build-decision-baseline.mjs`、
  `tests/contract/decision-evidence-consumption.test.mjs`；符号
  `readDesignPackages`、`checkInlineDesign`、`companionProblems`、`runCli`。
- **动作**：基线读器的有效指针与缺实质判断。先复用现正文已能接的有效指针，
  只有真实误拒才窄修；现正文已满足的记本来通过，只保负控，不造 RED；
  保原需与验收正文、`companionProblems` 四项。
- **使用场景**：`材料 reader 维护者`｜成对核有效指针与真空时｜
  `skills/spec-plan/scripts/build-decision-baseline.mjs` 与同日志、原收敛原件｜
  有效指针不误拒，真空与原需缺仍 CLI 1｜不改验收正文。
- **输出 / 失败**：`checkInlineDesign` 缺实质仍 throw `BASELINE_SOURCE_INVALID`
  与 CLI 1；配套缺子项仍 C 表 gaps，不冒必 throw；合法输入 CLI 0 且含分文实质。
- **边界 / 禁止改动**：不改终链标题、AC 分母、任务布局与纯指针；不改 `spec.md`、
  `phases/index.md`、日志正文与其它 Phase 卡。
- **依赖**：T001、P3/T004（T001 先写同一份日志测试，本任务串行接回它的字节）
- **测试层级 / 技能**：feature 与 backend-testing；CLI 读取、throw 面与独立语义读回。
- **场景 / 夹具或服务**：同一日志、原收敛原件与 CARD 五件声明；坏形是有效指针
  断开、纯无、删原需来源行、配套迁移子项为空；副本同进程建用收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/decision-evidence-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；口径见「怎么验证？」首段。
  **实况（2026-12-02 整文件实测）：退出 1，6 failed / 121 passed / 2 skipped，共 129 条。**
  这个 1 是**文件级真实状态，不是本卡 RED/GREEN 的判据，更不是「预期非 0 即通过」**。
  本任务是 T002：只跑自己那两份接缝（本任务写的是
  `decision-evidence-consumption.test.mjs`）；不跑四文件汇总，四文件汇总只作 Phase 级 `gate_cmd`。
  **2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签全仓 0 命中，原命令输出
  `129 skipped / 0 passed` 且**退出 0**，目标断言一次都没跑。换整文件后
  **6 failed / 121 passed / 2 skipped、退出 1**。
  **整文件会带出的 6 条与本卡无关的既有红**（2026-12-02 实测逐条名，改前既有，
  均不属 `ORACLE-P2-CURRENT-V2-CHECKLIST`；归 P3/T004 的重复导入接缝与 P18 的日志节）：
  `keeps a complete controlled package at exit 0`、
  `rejects role originals that reviewed different card bytes`、
  `reports ring 2 incomplete with the missing title groups, ring 8 completed and ring 9 unavailable`、
  `names the missing 质询 on an otherwise legal package without changing exit 0`、
  `keeps a five-part legal package free of the 质询 gap and at exit 0`、
  `points out a reversed ask-then-design order instead of accepting it`。
  本卡不修它们、不为它们放宽断言。
  **为什么仍然整文件跑**：过滤式零命中恒退 0，等于没跑；整文件把这 6 条既有红
  摆在视野里，读卡人至少知道这份文件现在是红的。
  **这条命令不是本卡的红绿判据**：目标断言 `ORACLE-P2-CURRENT-V2-CHECKLIST` 在该文件里至今 0 命中，
  `expected_exit=1` 是**文件级真实状态**，不是通过条件，不许写成「非 0 即通过」。
- **RED 目标失败**：`ORACLE-P2-CURRENT-V2-CHECKLIST`。断言：有效指针须被接住且不进 `missing_items`；
  真空与原需缺须 throw 并点名缺实质条目；配套缺落 C 表 gaps。
- **RED 证据**：计划 RED — 基线 case 未写进测试名，当前零命中；若现正文已满足有效
  指针，记本来通过并保负控，不伪造 RED；风险是把裸路径或 `readDesignPackages` 有返回
  当成实质已读；客观替代为独立读者复放合法收敛 fixture 与单点坏形并审 raw。
- **GREEN 判定器**：ORACLE-P2-CURRENT-V2-CHECKLIST；独立读者依同输入原输出读到原需与验收实质，
  真缺项以 throw 与 gaps 保真。
- **证据**：planned:
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-2/`。
- **覆盖上限**：只证基线读器的有效指针与缺实质面，不证标题、AC 分母、任务布局与
  纯指针。
- **停止 / 恢复**：缺源或无合法 fixture 只停该接缝回提供者；误拒回原作者窄修、
  原审定向复验。
- **完成**：前置（不作完成条件）：方法、fixture 与具名检查可读并保原输出。
  完成条件（只写效果）：独立读者首次判合法进、坏形出且点名缺项。

### 任务 3：终末状态读器认验收判据节，真缺分母不冒充通过

为什么做：附录切片只认 `## Appendix A`，改成「验收判据」就报无分母。
谁在什么时候用：`材料 reader 维护者`，核终末 AC 分母与 typed result 时。
交付什么：附录接受 Appendix A 或验收判据，同 `acIds` 进报告与分母核对。
失败信号：新标题被拒；空分母被当通过；AC 匹配与来源约束被放宽。
不做什么：不改终链标题、基线、任务布局与纯指针；不改 spec 正文。
前置：P3/T004 交三份共享测试当前字节。
怎么做：先预写具名 case，用 terminal fixture 断言同组 AC-ONE，再送删判据节坏形。
怎么验收：验收 3 全文，本任务单独可判。
证据：见下「证据」字段；证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
下游（含何时停）：收口读者用分母继续；仍无分母时停并回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P6；N-008；包六 D-1、D-2；FR-ROUTE-018；AC-ROUTE-008。
- **输入**：P3/T004 供三份共享测试字节；`status-derivation` 的 terminal fixture
  由开发者提供。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs`、
  `tests/contract/status-derivation.test.mjs`；符号 `terminalAssessmentQuality`、
  `appendix`、`acIds`。
- **动作**：附录切片与分母核对。appendix 仅补 Appendix A 或验收判据，切片在下一
  同级节结束；保 AC 匹配与来源约束；无声明保原错误且不可 pass；预写 case 先失败。
- **使用场景**：`材料 reader 维护者`｜核终末 AC 分母与 typed result 时｜
  `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 与
  `tests/contract/status-derivation.test.mjs` 的 terminal fixture｜同一 AC-ONE
  在报告与分母一致，真缺分母记 incomplete｜不改 spec 正文。
- **输出 / 失败**：同 `acIds` 进报告和 acceptance 分母核对；无声明保
  `acceptance: current spec has no readable declared AC denominator`；
  `quality_status=incomplete`，不借节外编号。
- **边界 / 禁止改动**：不改终链标题、基线、任务布局与纯指针；不改 `spec.md`、
  `phases/index.md`、日志与其它 Phase 卡。
- **依赖**：P3/T004
- **测试层级 / 技能**：feature 与 backend-testing；status 投影与分母核对。
- **场景 / 夹具或服务**：`status-derivation` 的 terminal fixture；spec 只把
  Appendix A 换验收判据，AC-ONE 及原报告绑定同更；坏形是删判据节 AC-ONE 声明但保
  附录外提及；副本同进程建用收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/status-derivation.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；口径见「怎么验证？」首段。
  本任务是 T003：只跑 `status-derivation.test.mjs`；本任务与 T004 可并行，
  故不许把别人的文件塞进这条命令，也不许跑会因 `decision-evidence-consumption`
  重复导入接缝变红的汇总命令。
  **2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签在 `tests/`、`runtime/`、
  `core/`、`scripts/` 全仓 0 命中（2026-12-02 实读复现），原命令输出
  `216 skipped / 0 passed` 且**退出 0**，一次都没跑过目标断言。
  换成整文件后实测 **216 passed、退出 0**，过滤没有任何收益，零代价换真。
  整文件会带出的与本卡无关的既有红：**无**（216 条全绿）。
- **RED 目标失败**：`ORACLE-P2-CURRENT-V2-CHECKLIST`。断言：验收判据节须给出同组 AC-ONE；删判据节须报
  无分母且不可 pass。
- **RED 证据**：计划 RED — AC 分母 case 未写进测试名，当前零命中；风险是收口读者
  把空分母或缺分母当成已通过；客观替代为独立读者重放 terminal fixture 与删判据节
  坏形并审 gaps。
- **GREEN 判定器**：ORACLE-P2-CURRENT-V2-CHECKLIST；独立读者依 fixture 原输出读到同一 AC 集，
  真缺分母以 gaps 与 incomplete 保真。
- **证据**：planned:
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-3/`。
- **覆盖上限**：只证 AC 分母与 typed result 面，不证标题、基线、任务布局与纯指针。
- **停止 / 恢复**：缺 fixture 只停该接缝回提供者；分母不符时停并回本卡写主。
- **完成**：前置（不作完成条件）：fixture 与命令原输出可回读。
  完成条件（只写效果）：独立读者首次判同组 AC-ONE 一致、真缺分母 incomplete。

### 任务 4：任务地图读真实正文、提供者与覆盖，缺项不跳行

为什么做：现读器只认 prd 同稿分节，标题在就报 present，正文与来源可以空。
谁在什么时候用：`材料 reader 维护者`，build-prd 第 4 步取任务正文时。
交付什么：旧同稿核六字段与四行，新三列地图读真实正文、提供者与覆盖。
失败信号：地图路径在就报 present；正文空仍成功；首行坏却跳到后继行。
不做什么：不改其它四口与纯指针；不改 build-prd 步骤号与节点。
前置：P2/T003 交检查器窄分支、P3/T004 交 consumer。
怎么做：先预写具名 case，用 CARD-001 同内容造旧形与新形，再窄改读器。
怎么验收：验收 4 全文，本任务单独可判。
证据：见下「证据」字段；证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
下游（含何时停）：P9 新任务作者接真实正文继续；仍只报路径时停并回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P6；N-008；包六 D-1、D-2、D-3；FR-ROUTE-018；
  AC-ROUTE-008。
- **输入**：P2/T003 交检查器窄分支，P3/T004 交步骤读器 consumer 与对应测试断言；
  prd-template 的 CARD-001 与受控材料根由开发者提供。
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs`、
  `tests/contract/check-stage-steps.test.mjs`；符号 `prdTaskSectionFact`、
  `runStageStepsCheck`、`readDeclaredEvidence`。
- **动作**：旧同稿与三列地图两条布局。旧同稿核六字段与每结果四行；新形只在该节
  非围栏表格取行，实际读正文后才 `present=true`；缺项给 path 与 reason，不跳后继行。
- **使用场景**：`材料 reader 维护者`｜build-prd 第 4 步取任务正文时｜
  `tools/cli/check-stage-steps.mjs` 的 `prdTaskSectionFact` 与受控
  `tasks/CARD-001-config-location.md`｜card 投影拿到真实正文位置与原来源｜
  不改步骤号与节点。
- **输出 / 失败**：同 `task_section` 字段返回正文位置、同稿提供者与覆盖；缺正文或
  原提供者或覆盖保缺口；首坏 `present=false` 且不跳后行。
- **边界 / 禁止改动**：不改其它四口与纯指针；不改 build-prd 步骤号、节点与
  `workflows/` 下步骤表；安全读取不扩整仓。
- **依赖**：P2/T003、P3/T004
- **测试层级 / 技能**：feature 与 backend-testing；CLI card 投影、安全读取与负控。
- **场景 / 夹具或服务**：同一 CARD-001 内容与受控三列地图；坏形是首行空目的、
  无路径、冲突身份、越根、别名、符链；预写目标
  `reader-task-layout-consumption.test.mjs` 只读供件；副本同进程建用收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/check-stage-steps.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；口径见「怎么验证？」首段。
  本任务是 T004：只跑 `check-stage-steps.test.mjs`；与 T003 并行时互不把对方
  的接缝算进自己的门禁。
  **2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签全仓 0 命中，
  原命令输出 `228 skipped / 0 passed`、**退出 0**。换成整文件后实测
  **228 passed、退出 0**，过滤没有任何收益，零代价换真。
  整文件会带出的与本卡无关的既有红：**无**（228 条全绿）。
- **RED 目标失败**：`ORACLE-P2-CURRENT-V2-CHECKLIST`。断言：三列地图经 `--stage=build-prd --step=4
  --card` 投影后正文、提供者与覆盖须可读，缺正文须 `present=false` 并点名首缺节；
  该断言先写进 `tests/contract/check-stage-steps.test.mjs` 并打
  `ORACLE-READER-COMPAT`，当前读器只读同稿而 `present=false`，目标断言真失败。
- **RED 证据**：计划 RED — 该 Vitest case 与标签未写入，当前零命中；预写 node:test
  目标只作独立证据，不替这条门禁，也不在四份选择器内；风险是把 607 raw diff 或 606
  旧 main 输出当成改后 GREEN；客观替代为独立测试者复放门禁 case 与物化目标，审第
  202 行及三个负控。
- **GREEN 判定器**：ORACLE-P2-CURRENT-V2-CHECKLIST；独立读者依物化目标与真实供件读到正文、
  提供者与覆盖，缺项保 false 并点名。
- **证据**：planned:
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-4/`。
- **覆盖上限**：只证两条布局与安全读取面，不证其它四读口、第二趟删除与完整业务链。
- **停止 / 恢复**：缺正文或真实提供者只停该消费回提供者；首行坏却跳过后继时停并
  回本卡写主；不改 oracle 与冻结断言。
- **完成**：前置（不作完成条件）：受控供件、目标源与命令原输出可回读。
  完成条件（只写效果）：独立读者首次判旧新布局都读到真实正文与来源、缺项不跳行。

### 任务 5：三条纯指针只留一处主文，三行原字节搬进机器字段节

为什么做：工程写集、并行分组与字段计数各在别处还有一份主文表达。
谁在什么时候用：`材料 reader 维护者`，写日志、重渲染索引或读阶段模板时。
交付什么：三处各只剩一份主文，三行只在机器字段节。
失败信号：旧主文表仍写成源；搬位改字；644 指空；模板出现第二趟删除。
不做什么：不改日志正文、索引结构、模板其它正文与任何读口代码。
前置：P7/T002 交回模板当前字节。
怎么做：三份文件逐个只改那一句或搬那三行，先核当前字节再落笔。
怎么验收：验收 5 全文，本任务单独可判。
证据：见下「证据」字段；证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
下游（含何时停）：P9 建新家时接两条新家句，P14 写模板时接当前字节；
仍在第二处写成源时停并回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：CARD-P6；N-008；包六 D-2、D-3；FR-ROUTE-018；AC-ROUTE-008。
- **输入**：P7/T002 交模板当前字节；索引 P7 行已列模板（模板顺序七→八→九→十四），冲突交 P7 与 lead；
  当前索引与日志由任务库提供。
- **文件 / 符号**：`skills/decision-log/SKILL.md`、
  `skills/spec-plan/templates/index-template.md`、
  `skills/spec-plan/templates/phase-template.md`；符号 N/A — 非代码方法文字。
- **动作**：日志写集取源改指索引写入集；改动前后各取一份完整 `decision-log/SKILL.md`
  全文，交两名隔离作者用同一真实业务输入各跑一遍，比完整日志业务产物、
  取范围、写集指针与缺源恢复，记录落 `doc-5/` 同目录（不改前后两版不并存）；
  索引并行分组取自身依赖列与责任段；
  阶段模板只把第 642、643、644 三行现行原字节搬进机器字段节，614 留在表前，其他
  正文不删不改。P7/T002 交回后先重读：已搬记本来通过，未搬按现行原字节逐字搬，
  不按旧卡 18 字面搬。
- **使用场景**：`日志方法作者、索引重渲染作者与阶段写卡作者`｜写日志、重渲染索引
  或读阶段模板时｜`skills/decision-log/SKILL.md`、
  `skills/spec-plan/templates/index-template.md` 与
  `skills/spec-plan/templates/phase-template.md` 当前字节｜
  三处各只有一份主文，三行只在机器字段节｜
  不改日志正文与模板其它正文。
- **输出 / 失败**：三处各一处唯一来源，搬位后三行逐字一致；失败信号是旧主文表仍
  写成源、搬位改字、644 指空或模板出现第二趟删除。
- **边界 / 禁止改动**：不改日志正文、索引结构、阶段模板其它正文；不改任何读口
  代码与测试；不提前接两条新家句。
- **依赖**：P7/T002
- **测试层级 / 技能**：文档完整消费主测；公开读取为兼容层；无页面、无网络、无真实库，
  理由是本任务只改 `.md`。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是当前日志、索引与模板；反向三类：
  旧主文表仍写成源、搬位时改字、模板出现第二趟删除；副本由测试者用
  `createTrackedTempDir` 同进程创建、消费、`finally` 回收。
- **RED/GREEN 门禁命令**：`node --test --test-skip-pattern='公开首卡|改坏必红'
  tests/contract/phase-author-first-card.test.mjs`
- **预期退出码**：客观检查预期 0；不执行 RED；替代未执行不能当 GREEN，结构接纳不等
  于通过。本命令 2026-12-02 实测 **8 tests / 8 pass / 0 fail、exit 0**，输出里 8 条
  具名 `✔` 用例行（逐条可核）。
  **整文件基线（改前既有红，2026-12-02 实测）**：`10 tests / 8 pass / 2 fail、exit 1`，
  那 2 条是 `ORACLE-PLAN-FIRST 公开首卡：真实 CLI 输出首个读取指针与真实步骤名称` 与
  `ORACLE-PLAN-FIRST 改坏必红：删 phases/index.md 后公开首卡读回不完整并点名缺件`，
  **改名前就已失败**，归 P7 的公开首卡接线（`57` 与 `60` 两处原件），不归本卡。
  本卡保留 `--test-skip-pattern` 而不是整文件，是为了只读受控这 8 条、不把 P7 那 2 条
  别人的红算进本卡门禁。
  **为什么 skip 式方向安全**：`--test-skip-pattern` 写错时排不掉的用例照跑，
  错法只会让更多用例跑→更容易变红，不会凭空变绿；这与 `--test-name-pattern`
  零命中恒退 0 的方向相反。
  **必须核具名行**：`node --test` 零命中也报 `tests 1 / pass 1`，所以「8 pass」这个数
  本身不作证据；判者必须数到输出里 8 条具名 `✔` 行（本卡 2026-12-02 实测逐条列出，
  例如 `✔ ORACLE-PLAN-FIRST 首卡方法：phase-maker 有首卡纵切、真供件、未知半径与实现决策五项`），
  只剩文件级一行即判「没跑」。
- **RED 目标失败**：`ORACLE-P2-CURRENT-V2-CHECKLIST`。断言：三处均只留一处主文时，独立作者必须能在
  同一处取到唯一来源；旧主文表仍写成源时，读者必须拒绝宣称已唯一。
- **RED 证据**：N/A — 理由：纯文档无新增运行行为；风险为下一位作者误把旧主文表当成
  写入集来源，或把三行当成两份。客观替代为独立文档审查：独立作者复放写一张卡并
  审查三处主文。判定对象是路径集只来自索引写入集、三行只在机器字段节。
- **GREEN 判定器**：ORACLE-P2-CURRENT-V2-CHECKLIST；独立作者只照改后三处写出完整卡，三处各只有
  一份主文。
- **证据**：planned:
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/doc-5/`。
- **覆盖上限**：只证三处唯一来源与三行搬位，不证读口兼容、真实生产链与第二趟删除。
- **停止 / 恢复**：旧主文表仍在时停并改指针；搬位改字时回原字面；模板归属或位置
  冲突回 P7 与 lead。
- **完成**：前置（不作完成条件）：三份文件与命令原输出可回读。
  完成条件（只写效果）：独立作者只照三处写出完整卡且三处各一份主文。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，
拿改完的读口或方法、真实输入，按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐、命令退 0 或字段在场；口径同「怎么验证？」首段。
五次回放各出各的原件：日志两读口、基线、AC 分母、任务布局、三条纯指针；
每次只留一类证据、证明同一批需求、落一个目录。
另有两项保护验证不另开第六、第七个目录，各挂回它所属的那次回放：
轻档复放随 `command-1/`（共享读器变更的保护），日志方法改前改后对比随 `doc-5/`
（日志方法那一处改动的保护）；两项都缺时对应回放判不通过，不许只在正文声明。
五条都证明 N-008、FR-ROUTE-018、AC-ROUTE-008。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处，本卡不另造命名。
每条 AC 的每类证据一行，落在同一份索引
`quality/evidence/build-code/P8/acceptance/index.json`。
每个目录按该处规则留共同件：结论写 `verdict.md`，本次输入写 `use.json`
（验收 5 为 doc 类，另含 `diff.md`）。
每条都要有下游接受：写清谁拿这条结论实际做了什么、产物落在哪，
被下游接受才算通过。判者同一个 `p8-outcome-judge`，未参与写卡与实施，
各次回放互不可见；每条回放的 `use.json` 都必须落在
`"无未解释的阻塞"` 一句上（有阻塞就逐条写阻塞、影响与 owner，不许写「基本顺利」）。
这句是**证据文件里的字段**，不是卡内每条「怎样算通过」的句首格式：
验收条目不再重复这一句，只在字段里判。
两条反假绿线：命令退 0 但输出为空即停，拿旧一轮证据顶这一轮即停。
「根本没做」长什么样：只交路径、标题或命令退 0，没有真实正文与负控 raw；
只读声明清单就判冲突不存在；拿旧一轮原件顶这一轮。
即使命令退 0、地图与覆盖标题都在，仍判对应面没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是读口、契约测试与三份 `.md`，仓库根无 `apps/` 目录
（`ls -d apps` 退出 1，2026-12-02 实读），依据是全局非 UI 判断。

<a id="ac-route-008-log-replay"></a>

### 验收 1：AC-ROUTE-008 日志两读口被独立读者真读一次，真缺节仍具名

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p8-log-replayer` 没写本卡、没参与任务 1 实施。
  在本阶段最后变更落盘后，他只拿改完的
  `runtime/task/final-chain-runner.mjs` 与
  `tools/cli/check-decision-log-chain.mjs` 当前字节，
  加归档旧日志、现日志与受控旧新变体，实际各读一次并写下结论。
- **测试数据从哪来**：归档旧日志在
  `specs/archive/execution-quality-build-code-hardening-20261119/`
  的 `decision-log.md`；现日志在
  `specs/delivery-quality-routing-cost-20261130/decision-log.md`。
  两份都取原字节；三处标题变换与旧新替换只在 `createTrackedTempDir`
  的受控副本做。引用与 sha256 由测试者写进
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-1/`
  的本次使用记录；旧三类证据输入清单、读器结果与语义判词并入
  本次使用记录与命令类共同件。坏例是删身份整段、保标签空正文、
  只写无、删原需来源行。
- **怎样算通过**：两读口结论互相一致，且**三个对象各报各的，不许合成一个布尔**：
  ① 受控构造件（hardening 基线三处变换）与新标题版两版 `required_sections_present=true`；
  ② 真实 hardening 归档原形：四组为 false／true／false／false，两读器各读到 10 个包；
     读者须把「标题组缺」与「包正文可读」分成两条报，不得把标题 false 当缺陷修掉，
     也不得拿 10 个包反推标题齐；现日志是 0 包那一个，根因是包标题写成 `### 工作包 N：`，
     不是节标题缺，归 P18；
  ③ 现日志：任务身份与工作包两组转 true，未决项仍 false 并由读者点名该真缺节；
     现日志包数 0 的根因是包标题写成 `### 工作包 N：`（两 parser 只认 `包 N：`），
     属 P18 日志写法面，不是标题组缺节，也不由本卡修——读者须照这个根因写结论，
     不得把 0 包记成「本卡漏了入口」。
  删整段且无其他合法标题为 false；空正文进 `missing_items` 且点包号与 owner。
  两读器对受控旧形与新形须各出同包身份与同组 `missing_items`（`工作包与决定` 与
  `每包设计` 两种入口下都读到包正文），只断言 `required_sections_present` 不算过。
  下游是 `p8-next-material-writer`：他拿这份结论去写下一份材料的需求/决定节，
  实际动作与产出落在同目录 `consumer-run/`（写出的材料节正文与它据以取用的读器结论），
  接受记同时写进 `verdict.md` 与 `use.json`；只签名不收件不算接受。
  指定 gate 命令退 0 只作前置。
- **证据是哪一份**：
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-1/`。
- **谁判**：`p8-outcome-judge`，只读上述原件与两读口当前字节，
  判这份证据能否证明日志兼容面被实现。
- **什么条件停手**：做不完或指不到具体正文时停该处读口改动，回本卡写主补对象。
  缺真实日志回原提供者；下游退回则该条记不通过。

### 验收 2：AC-ROUTE-008 基线读器被独立读者成对核一次，坏形仍点名

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p8-baseline-replayer` 没写本卡、没参与任务 2 实施。
  在本阶段最后变更落盘后，他只拿改完的
  `skills/spec-plan/scripts/build-decision-baseline.mjs` 当前字节，
  加同日志、原收敛原件与合法收敛 fixture，先走合法输入再送单点坏形。
- **测试数据从哪来**：同日志、原收敛原件与 CARD 五件声明。
  收敛卡结构复用 `tests/contract/decision-evidence-consumption.test.mjs`
  的受控构造；`checkInlineDesign` 行为对照
  `tests/contract/review-decision-baseline.test.mjs` 的
  「reads only the current declared, task-owned card section」，
  不跨文件 import。坏形是有效指针断开、纯无、删原需来源行、配套迁移子项为空。
- **怎样算通过**：合法输入 CLI 0 且输出含本包实质；
  真空与原需缺 CLI 1 且 `BASELINE_SOURCE_INVALID` 点名缺实质条目；
  配套缺落 C 表 gaps。**有效指针要真打开一次**：读者记录该指针实际指到的
  目标路径、任务身份与正文位置，写进 `use.json`；只报 CLI 0 或非空输出不算过。
  断链、指到另一任务、原需或验收正文只剩裸路径或只剩「见上」三形，
  即使机器仍返回非空结果，也由读者判**本次未完成**并保留机器原始输出与缺口位置。
  **下游必须真拿这条基线结论产出一份可用件，不是签个收条**：
  下游是 `p8-baseline-next-writer`，在本包基线结论落盘之后、下一包收敛卡
  第一次要写「原需与验收」两节的那一刻动手，动作是三件真产出：
  ①按本次基线结论的实质条目与本包原始指针，**真写出下一包收敛卡的那两节**
  （原需来源行与验收正文，不是空标题、不是「见上」、不是裸路径），
  写进 `consumer-run/next-card-section.md`；
  ②逐条记下这两节分别取自基线结论的哪一条实质条目、落在哪一行，
  写进 `consumer-run/` 的取用记录；取不到的条目写成具名缺口，不许留白顶上；
  ③把「基线结论有、但下一包用不上」与「下一包需要、但基线结论没给」两种情形
  各写一节，前者写为什么用不上，后者写回谁补（owner＋恢复条件）。
  三件齐、且 `verdict.md` 与 `use.json` 同时记下这次接受才算接受；
  只签名不收件、只贴基线输出的原文、或下一包卡节里出现「见上」这类回指，都不算接受。
  失败条件（任一成立即本条不通过）：下游拿不到基线结论；
  写出的两节是空标题、裸路径或只剩回指；取用记录指不出具体条目；
  或下一包收敛卡实际没有采用这份 `consumer-run/` 的产物（后续卡节与它对不上）。
  只核「CLI 0」「输出含本包实质」不判通过。
- **证据是哪一份**：
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-2/`，含 `consumer-run/`。
- **谁判**：`p8-outcome-judge`，只读原件与基线读器正文，
  判这份证据能否证明有效指针与缺项面被实现。
- **什么条件停手**：合法输入仍误拒时停该接缝回本卡写主；
  坏形被吞回原作者窄修；缺 fixture 回原提供者。

### 验收 3：AC-ROUTE-008 终末状态投影被独立读者重放一次，缺分母不通过

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p8-ac-denominator-replayer` 没写本卡、没参与任务 3 实施。
  在本阶段最后变更落盘后，他只拿改完的 `tools/cli/stage-runtime.mjs`
  当前字节，加 `status-derivation` 的 terminal fixture，先读同一 AC 集，
  再送删判据节 AC-ONE 声明的坏形。
- **测试数据从哪来**：`tests/contract/status-derivation.test.mjs` 的
  `terminalFixture` 与原 status 绑定；spec 只把 Appendix A 换验收判据，
  AC-ONE 及原报告绑定同样更新；坏形保附录外提及，只删判据节声明。
- **怎样算通过**：合法输入 public status 投影同组 AC-ONE，
  typed result 与分母核对相同；坏形 gaps 含
  `acceptance: current spec has no readable declared AC denominator`，
  `quality_status=incomplete`，不能借节外编号。下游是
  `p8-phase-closeout-reader`：他拿这次分母核对去写阶段收口的验收面那一段，
  写出的收口段与取用记录落在同目录 `consumer-run/`，接受记同时写进
  `verdict.md` 与 `use.json`；只签名不收件不算接受。
- **证据是哪一份**：
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-3/`。
- **谁判**：`p8-outcome-judge`，只读原件与读器正文，
  判这份证据能否证明 AC 分母面被实现。
- **什么条件停手**：同组 AC 不一致或空分母被当通过时停该面回本卡写主；
  缺 fixture 回原提供者。

### 验收 4：AC-ROUTE-008 任务布局被下一作者真读一次，正文与来源可指

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p8-task-map-reader` 没写本卡、没参与任务 4 实施。
  在本阶段最后变更落盘后，他只拿改完的
  `tools/cli/check-stage-steps.mjs` 当前字节、prd-template 的 CARD-001 内容、
  受控材料根与 `tasks/CARD-001-config-location.md`，
  走一次 `--stage=build-prd --step=4 --card` 的真实投影。
- **测试数据从哪来**：CARD-001 同内容造旧同稿与新三列地图；
  新布局的 task 文件七段与四行保原语义；provider 取 prd 真实写入者句，
  coverage 取附录 B 真实落点行。坏例只对副本做单点变体：
  空目的、无路径、冲突身份、越根、别名、符链。
- **怎样算通过**：旧同稿 `present=true` 且六字段与四行有实质；
  新形 `task_id=CARD-001`，path、line、heading 指真实正文，
  provider_ref 与 coverage_ref 取当份原行；首坏 `present=false` 且不跳后继行。
  **正文、来源与覆盖三类缺项各按卡内正反例表判**：删交付或验收行的才 `present=false`
  并点名首缺节；删写入者句或附录 B 对应行的是 `provider`／`provider_ref` 或
  `coverage_ref=null`，不混入 `present=false`；把 `present=true` 当正文可读不算过。
  同目录 `consumer-run/` 放 `p8-task-map-consumer`（本阶段独立读者，不是 P9 作者）
  据这份投影实际写出的下一张任务卡草稿、取用的正文位置与来源/覆盖指针，
  并写清他据它做了什么、产物落在哪；P9 真实任务链产物归 P9 自己首判，不作本卡通过条件。
- **证据是哪一份**：
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/command-4/`。
- **谁判**：`p8-outcome-judge`，只读原件与读器正文，
  判这份证据能否证明任务布局面被实现。
- **什么条件停手**：只报路径或正文空仍成功时停该接缝回本卡写主；
  缺真实正文或提供者回原提供者；下游退回则该条不通过。
  P9 新家尚未建立时本条仍可判：消费记录由本阶段独立读者出，
  不把「P9 还没开工」写成本条阻塞。

### 验收 5：AC-ROUTE-008 三条纯指针被独立作者真写一张卡，各只一处

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p8-pointer-reader` 没写本卡、没参与任务 5 实施。
  在本阶段最后变更落盘后，他只拿改完的
  `skills/decision-log/SKILL.md`、
  `skills/spec-plan/templates/index-template.md` 与
  `skills/spec-plan/templates/phase-template.md` 当前字节，
  加当前 `phases/index.md`，照三处实际写一张完整 Phase 卡。
  **受测变量只有那三处**：写卡所需的其余标准输入照常给，
  否则「写不出完整卡」判不出是指针断还是材料本来就不够。
  除三处外另给 `skills/phase-maker/SKILL.md`（八步与回读契约）、
  `skills/material-writing/SKILL.md`、本阶段 `spec.md` 与 `decision-log.md` 的
  相关节、以及他要写的那一 Phase 的真实上下文；
  这些只作写卡素材、不参与「哪一处是唯一来源」的判读。
- **测试数据从哪来**：上述三份方法与模板，加当前
  `specs/delivery-quality-routing-cost-20261130/phases/index.md` 的原字节，
  加同一行的 `phases/P<n>.md` 真实正文与 `spec.md` 的对应需求/验收节。
  反向用例只在他自己的受控副本里把旧主文表恢复成第二份、改一字，
  或让模板出现第二趟删除；不改原文件。
  另加一个**首次生成对照**：给他一份还没 `Execution Index` 的空索引，
  他必须仍能按日志方法与模板写出卡的写集取源（取 build-plan 已声明范围），
  不复制写集表、不凭空造路径；写不出即在 `verdict.md` 点名卡在哪一步。
- **怎样算通过**：他写出的卡能读出：路径集只来自索引写入集；
  并行分组只来自依赖列与责任段；三行只在机器字段节且逐字一致，
  644 的自指不指空即成立。三处任一出现第二份即不通过。
  同目录 `consumer-run/` 放他写出的完整卡，并写清哪一位下游接住、
  拿它做了什么、产物落在哪。
- **证据是哪一份**：
  `quality/evidence/build-code/P8/acceptance/AC-ROUTE-008/doc-5/`。
- **谁判**：`p8-outcome-judge`，只读原件与三份方法或模板正文，
  判这份证据能否证明唯一来源面被实现。
- **什么条件停手**：旧主文表仍在时停并改指针；搬位改字时回原字面；
  模板出现第二趟删除时撤回该句并回原 owner。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡，测试计划独立自派并已读回原件；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，
  原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行，
  共享 checker 与阶段模板要与 P2、P3、P7 实际字节对齐。
  P2、P3、P7 交回后，本卡实施可与 P13 的设计并行，只共用只读真件，写集不重叠。
  任务 1 与任务 2 同写一份日志测试，串行；任务 3、4 各写一份测试，可并行。
- **未来两次怎么派**：五处读口与方法消费均由产物作者按
  `skills/wh-review/SKILL.md#author-review-dispatch` 同批发给独立同源角色
  与外源 bundle，互不读对方或其它 provider 的发现。
  预算只读 `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不在本卡重抄人数或上限。
- **超过预算写理由**：若某条回放因真实变更需要重开一轮，由 lead 按内核 R1 判
  并写理由与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：五次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；
  修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **下游供件四要素**：五个下游（`p8-next-material-writer`、`p8-baseline-next-writer`、
  `p8-phase-closeout-reader`、`p8-task-map-consumer`、`p8-pointer-reader`）与
  `p8-outcome-judge` 由 lead 在 build-code 具名；`p8-task-map-consumer` 是本阶段独立读者，
  不是 P9 作者。用途是接受记录与独立判定；期限是本阶段交回前。
  超时记 `incomplete` 回 lead；来源是本卡与验收原件。
- **本轮真实意见**：原 070 到 025 保派发前失败；本轮一源真实单卡意见见
  `quality/reviews/2026-12-01-008-build-plan-document.json`。
  只证该次意见已返，配置全池及未知读覆盖不冒已审；不据此签整卡通过。
  当前设计不自判，不签生产通过；未来真实授权到 build-code 后才实施。

### 冻结评分与外源入口谁交？

当前没有对冻结评分源的已注册合法 unit；本卡只有设计期同 base 观察。
该项缺口保持未决，owner 是本卡原独立测试 owner，四件写在下面。
现在是 0 个已注册 unit；谁补是原测试 owner，须在首产品 hunk 前交回真实 caller、
注册 stage、材料边界与合法入口。
补不上时停在该层外源，同源全文审继续；例外由 lead 书面授权，未授权不建新轨。
未交回时外源按「未派／接口未决」记，不写成「已尝试且不可用」或覆盖完成。
真实尝试失败才保实际错误与恢复条件；未决随原最终确认与下游交接。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P3、P7
- **消费者**：P9新任务作者、P18日志后写者、P19最终汇合与未来build-code执行者
- **gate_cmd**：node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/final-chain-runner.test.mjs
  tests/contract/decision-evidence-consumption.test.mjs
  tests/contract/status-derivation.test.mjs
  tests/contract/check-stage-steps.test.mjs
- **gate 现基线**：**退出 1；12 failed / 839 passed / 2 skipped（共 853 条）**，2026-12-02 整文件四文件实测。
  **2026-12-02 已删掉 `-t ORACLE-READER-COMPAT`**：该标签全仓 0 命中，原命令
  `853 skipped / 0 passed`、**退出 0**，Phase 级门禁恒过、一次没跑过目标断言。
  换成整文件后按文件拆分读数（三份与一份的差正是这两份文件）：
  `final-chain-runner` 6 failed / 274 passed、`decision-evidence-consumption`
  6 failed / 121 passed / 2 skipped、`status-derivation` 216 passed、
  `check-stage-steps` 228 passed（这两份真绿、零既有红）。
  **12 条既有红的具名清单与归属**见 T001、T002 的「预期退出码」两处，本处不复述。
  **这条 gate 也不例外**：`ORACLE-P2-CURRENT-V2-CHECKLIST` 在四份文件里至今 0 命中，
  所以 `expected_exit=1` 只是四文件真实状态，**不证明任何目标断言通过**。
  在目标 case 落地前，`gate_cmd` 不具备门禁效力；本卡「Done」的判据仍只由
  五次独立回放给出，不由这条命令给出。
- **oracle**：ORACLE-P2-CURRENT-V2-CHECKLIST
- **evidence_path**：planned:
  `quality/evidence/build-code/P8/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：坏例吞过或来源正文不可读回原 writer，保原失败与他人字节；
  延期删节不自动激活；共享冲突先保当前字节。
- **覆盖 AC**：AC-ROUTE-008
- **Done**：前置（不作完成条件）：真实材料、方法、fixture 与命令原输出可读回。
  完成条件（只写效果）：五处读口与三条纯指针各由独立读者回放一次，
  旧新同义、真缺项保真，各坏例与恢复成立，finding 已处置；
  当前只计划，异源仅按当次原件范围保真实已判或未判面。
- **AC-ROUTE-008**：incomplete `quality/evidence/build-code/P8/acceptance/index.json#AC-ROUTE-008`

## 附录：追踪与编号怎样对应？

每个当前来源都到同一完整任务与唯一验收，反向每项增量也有其原需。

| Source | FR | AC | Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P6；N-008；原用户 seq592 第 8 条 | FR-ROUTE-018 | AC-ROUTE-008 | T001 | ORACLE-P2-CURRENT-V2-CHECKLIST |
| CARD-P6；N-008；包六 design 120—170 | FR-ROUTE-018 | AC-ROUTE-008 | T002 | ORACLE-P2-CURRENT-V2-CHECKLIST |
| CARD-P6；N-008；包六 design 120—170 | FR-ROUTE-018 | AC-ROUTE-008 | T003 | ORACLE-P2-CURRENT-V2-CHECKLIST |
| CARD-P6；N-008；包六 design 120—170 | FR-ROUTE-018 | AC-ROUTE-008 | T004 | ORACLE-P2-CURRENT-V2-CHECKLIST |
| CARD-P6；N-008；包六 design 129—132 | FR-ROUTE-018 | AC-ROUTE-008 | T005 | ORACLE-P2-CURRENT-V2-CHECKLIST |

FR-ROUTE-018 另绑两条 AC，本卡只作汇合消费、不代判：

| Source | FR | AC | 首判在 | oracle |
| --- | --- | --- | --- | --- |
| CARD-P6；N-008；工作包六 D-1—D-5 | FR-ROUTE-018 | AC-ROUTE-009（汇合消费） | P9 首次独立判定 | ORACLE-PRD-CARD |
| CARD-P6；N-008；工作包六 D-1—D-5 | FR-ROUTE-018 | AC-ROUTE-010（汇合消费） | P9 首次独立判定 | ORACLE-PRD-CARD |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段八 | P8 |
| 任务 1 至任务 5 | T001 至 T005 |
| 验收 1 至验收 5 | AC-ROUTE-008 的五次回放 |
| 规格验收八 | AC-ROUTE-008 |
