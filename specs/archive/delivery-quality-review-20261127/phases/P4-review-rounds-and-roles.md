agent: p4-redesign
dispatched_at: 2026-11-28T12:17:05+08:00
designer: p4-redesign
revision: 5（整份重写；前版 P4 卡作废）

# Phase P4 — 审查次数与执行角色

本文件写给 Phase 4 共享写主、独立审查者、独立测试者与 Phase 5 接手者。
读完应能找到唯一预算来源、八处引用、宪法改判落点和产物出处核验。
本卡只写 Phase 4 增量；全局目标与验收判据仍归 `spec.md`。
本卡整份重写，前版作废；前版的固定二分法不再保留。
RED 是改前目标断言失败，GREEN 是同一断言改后通过。
FR 是功能需求编号，AC 是验收判据编号。
R1 是内核审查周期条款，R2 是内核唯一写主条款，R4 是升版核读者条款。
R9 是 Phase 5 将落地的内核单元总结卡条款，目前尚不存在。
brief 是派工单，dispatch 是生成该派工单的既有脚本。
实例是一个独立派发上下文，一份回传算一个。
派发趟数是向同一实例发 brief 的次数，不新增实例。
二级实例是执行者自己派出的审查或测试上下文。
审查轮次只数同源首审；机器槽 1|2 是遍次，不是轮次。
TCR 是测试变更请求，OCR 是既有外部代码审查工具。
`quality/` 路径相对任务根；代码、测试与材料路径相对工作树根。

## 哪些节必须写，哪些可以省？

本卡保留实施与独立验收所需正文，删除写作脚手架和末验收专节。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 结果、边界、风险与未决 |
| 本 Phase 服务哪些需求与意图？ | written | 三张包表四列、24 行包条目需求与意图（R-069／U-039 不在包表内，落点见 decision-log §2 第 105 行 → P4/T008＋T007） |
| 这一 Phase 怎么验收？ | written | 两条验收，每条六件；A1–A9、B1–B9、B1b、B3b，另含 2026-11-28 补的 B10–B12（R-069／U-039 承接） |
| 为什么现在做，依据是什么？ | written | 原话、规格、上游与方案卡 |
| 开始前读什么？ | written | 真实原件与读取时机 |
| 每个文件由谁改，先做什么？ | written | 写集、唯一写主与顺序 |
| 怎么验证？ | written | RED/GREEN、真实样本与负例 |
| 下一消费者拿什么继续？ | written | P5 与 P6 的原件和残余 |
| 每张任务卡怎么写？ | written | T007 与 T008 完整卡 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同 |
| 派发预算 | written | 写卡与实施的角色边界 |
| 验收 Phase 才能做的检查 | not-applicable | 末验收归 Phase 6 |

## 这一 Phase 交出什么？

主质量压在同源独立对抗上；外部只补盲；次数与实例只由内核 R1 定义。
主会话只做上下文与派发；执行者做单元并自派二级审查。
步骤首句写出执行者；单元产物带 brief 出处，下游开工先核。
宪法 F4 与 Q3 在本 Phase 实际改判，并同批交独立审查。

- **本 Phase 结果**：上述四件事共同构成一个可独立验收的结果。
- **对应 FR/AC**：FR-REVIEW-004 与 AC-REVIEW-004；FR-ROLE-001 与 AC-ROLE-001。
- **为什么能解决**：把质量放在可控通道，把活从主会话拿走，把出处放进入口。
- **非目标**：人话卡形状归 P5/R9；P4 不写节数；调研落盘归 P2。
- **非目标**：不新增公共命令、第二检查器、不可伪造身份或第二套证据系统。
- **改动前**：次数散在多处；外部不可用被写成审查失败；主会话仍亲手做单元。
- **改动前**：宪法仍写异源审查；终末仍固定外部全审；步骤首句没有执行者。
- **改动后**：R1 是唯一数字来源；八处只留指针；外部不可用记明后继续。
- **改动后**：主会话只派执行者；执行者自派审查与测试；产物头带 brief 出处。
- **与相邻 Phase 的边界**：P3 交审查输入与八处身份；P4 交次数与角色。
- **与相邻 Phase 的边界**：P5 交总结卡形状；P6 交并行、阶段目标与末验。
- **主要风险**：正文改了，旧句和冻结断言仍把执行者推回主会话。
- **选中路径**：同批改正文、宪法、标准方法、执行器和受影响断言。
- **替代路径**：只改正文不改行为；成本低但会把老问题留在原地，本 Phase 不选。
- **下一步**：T007 交规则与宪法；T008 交步骤与角色；P5 接 R9。
- **动手前必读**：`spec.md#Appendix A — 验收判据（唯一权威）`。
- **动手前必读**：`quality/evidence/build-plan/phase-design/P4/research.md`。
- **动手前必读**：`skills/unit-kernel/SKILL.md#规则条款表` 的 R1 与 R2。
- **未决事实**：P1/P2/P3 的实施供件尚未交回；见「下一消费者」。
- **未决事实**：真实外部不可用与真实歧义尚未发生；发生时再补读回。
- **未决事实**：R9 未落，总结卡形状与实际发送不能在本 Phase 冒充闭环。

### 开工就绪表

开发只在 P3 原件交回、共享写主明确且目标判定器可执行后开工。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/p4-git.log` | 机器 | 写主 |
| `node --version` | 0 | `quality/tests/p4-readiness-node.output` | 机器 | 写主 |
| `git rev-parse HEAD` | 0 | `quality/evidence/p4/base-sha.txt` | 机器 | 写主 |
| 人读 P3 交接与 T015 身份读回 | 可回读 | `quality/evidence/p4/upstream.md` | 人 | 主会话 |
| 人读共享写主绑定 | 同一会话 | `quality/evidence/p4/shared-writer.md` | 人 | 主会话 |
| 首卡公开入口 | 可读 | `quality/tests/p4-first-card-readback.md` | 人 | 计划负责人 |

首卡只证明公开投影可读，不证明实现或验收完成。
缺 P3 实施原件时只停依赖部分，目标判定器与只读设计核对继续。

```bash
node tools/cli/check-stage-steps.mjs \
  --stage=build-plan --step=6 --card \
  --task-path=<任务根> --material-root=<材料根> \
  --commit=<真实 HEAD>
```

## 本 Phase 服务哪些需求与意图？

原句与意图逐字抄包表两列，来源写包锚点；编号按包表行序。
不承接的行也列，最后一列写明归哪张卡。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包4-1 | 冷读并入对抗，一次派发一份结论 | `decision-log.md#p4` | 现在派两趟、问十一问，复杂到没人完整执行；降复杂度是提高执行质量最便宜的一招 |
| 包4-2 | 同源独立上下文对抗审查是主质量来源 | `decision-log.md#p4` | 主质量必须握在自己手里，否则外部一挂就等于没审 |
| 包4-3 | 异源只作兜底，挂了记明并继续，不算失败 | `decision-log.md#p4` | 它是补盲区的第二意见，不是必须通过的关；当成关就等于把质量外包给一个常挂的服务 |
| 包4-4 | 对抗审查只做一次，不再派第二位同源审查者 | `decision-log.md#p4` | 同源两遍是同一个模型，意见大概率一致——两次一样的意见不等于更可信，只等于多花一倍时间 |
| 包4-5 | 基准里「质量靠异源」「裁决必须异源」两条改判 | `decision-log.md#p4` | 不改基准，正文和基准会长期矛盾；矛盾之下谁都会挑对自己方便的那条 |
| 包4-6 | 终末审查不再固定外部全审，改成按风险补 | `decision-log.md#p4` | 固定全审等于每次终末都过一个常挂的通道；按风险补才把资源用在真需要第二意见的地方 |
| 包4-7 | 测试角色保持独立，不并进审查 | `decision-log.md#p4` | 审查管判断、测试管执行；并起来就是自己跑自己判，跑没跑过外面核不到 |
| 包4-8 | 「没有异源也够用」这条不能靠声明，也不能拿两三份可对照的历史件冒充证明 | `decision-log.md#p4` | 实测可对照的外部审查原件只剩约两份，n≈2 分不出「够用」和「漏了没测出」。所以这条只能记成「在什么条件下测过、覆盖到什么程度」，不许写成「已经证明够用」。 |
| 包9-1 | 主会话不再直接调用单元执行技能，只做上下文设计、调研落盘、派执行子代理 | `decision-log.md#p9` | 它同时当设计者和执行者，两件都打折；而且十个包挤一个上下文，到最后连改过什么都记不清。 |
| 包9-2 | 单元技能变成执行子代理的核心执行流程 | `decision-log.md#p9` | 技能是给「执行那个单元的人」写的，不是给总控写的。放错位置，写得再好也没人按它走。 |
| 包9-3 | 审查子代理由执行子代理自己派，意见直接回它手里，不经过主会话 | `decision-log.md#p9` | 经主会话转一手，它要摘要、要转发、还要被搅乱上下文，执行者拿到的是二手话。 |
| 包9-4 | 一个包一个执行子代理，每个自己委派一到三个二级子代理 | `decision-log.md#p9` | 主会话的负担不随包数增长。十个包就是十个入口，不是一个接一个排队。（「并行派」「写集与依赖排序」归包十二） |
| 包9-5 | 主会话的调研结果落盘成文件，把路径和模块定位交给执行子代理 | `decision-log.md#p9` | 执行子代理不该重做一遍调研，但也不该只吃一份摘要——给指针，它自己决定要不要更细。（不承接：归 P2/T004） |
| 包9-6 | 步骤名写成「并行派遣子代理执行 decision-maker 技能进行逐包收敛」 | `decision-log.md#p9` | 「逐包收敛」是件事，谁做都行；名字里带上主语，执行者读第一眼就知道该派谁。 |
| 包9-7 | 谁负责测试、谁负责审查，由执行子代理按单元技能自己决定 | `decision-log.md#p9` | 主会话不该替每个包决定派几个、派什么。那需要知道这个包具体长什么样，只有干这活的子代理知道。 |
| 包9-8 | 三个设计阶段做单元执行时，有真歧义由**主会话**用 talk 技能去问，执行子代理不直接找用户 | `decision-log.md#p9` | 子代理没有跟用户说话的通道。让它去问，问出来的东西要么落文件没人看，要么它自己编一个答案继续。 |
| 包9-9 | 没歧义就直接做完，设计完成后**在聊天里出人话版方案卡**，不只落文件 | `decision-log.md#p9` | 这一轮三个包的卡全落在任务目录里，你一张都没在聊天里看到。卡写得再好，没送到你眼前等于没写。 |
| 包9-10 | 人话卡固定六节：原始需求、意图、方案、审查意见修复、验收、大白话复述；标题加内容、简单句子、列表排布 | `decision-log.md#p9` | 我这一轮把内部表格直接贴进聊天，你读不下去。卡的形状本身决定它会不会被读——表格是给核对用的，标题加列表才是给人读的。（原文六节；R-062 已改七节；归 P5/T009） |
| 包9-11 | 卡上不许出现没解释的黑话和内部编号 | `decision-log.md#p9` | 「包三」「R-060」「六列」这些词在我嘴里是本行话，在你眼里是噪音。你没读过我们的内部约定，看到编号只能跳过。（不承接：归 P5/T009） |
| 包9-12 | phase 执行与 task 设计的执行子代理，开工先读所属包的需求＋意图翻译表 | `decision-log.md#p9` | 执行者不看意图就会照动作做完，做出偏的东西还不知道 |
| 包11-2 | 一个单元的审查只做一次 | `decision-log.md#p11` | 重复看同一批东西不产生新意见，只产生等待。这一次要的是「换个角度判一次」，不是「再多看一遍」。 |
| 包11-3 | 只有出现阻塞级问题，才加一次同源对抗性二次验证 | `decision-log.md#p11` | 严重问题值得第二眼，一般问题不值得。不加这个限制，重做一轮就再派一对，最后变成四五趟。 |
| 包11-4 | 异源审查每个单元最多一次，写死上限 | `decision-log.md#p11` | 现在只写「可另起一次」，没说上限。不写死，每次重做都会再派一次。 |
| 包11-5 | 次数上限写进共用规则一处，不写在每个单元技能里各一份 | `decision-log.md#p11` | 现在每个技能各写一遍「两轮封顶」。改一处其余不变，八处会越走越远。 |

包9-10 的六节是包表原文；当前七节见 R-062 与 P5。
P4 不写节数；P5 的人话卡按七节执行。

### 任务归属

24 行逐行给 Task 与验收；未承接行写归处。

| 行 | Task | 验收 |
| --- | --- | --- |
| 包4-1 | T007 | A1 |
| 包4-2 | T007 | A2 |
| 包4-3 | T007 | A3 |
| 包4-4 | T007 | A4 |
| 包4-5 | T007 | A6 |
| 包4-6 | T007 | A7 |
| 包4-7 | T007 | A8 |
| 包4-8 | T007 | A9 |
| 包9-1 | T008 | B1 |
| 包9-2 | T008 | B1 |
| 包9-3 | T008 | B4 |
| 包9-4 | T008 | B6 |
| 包9-5 | P2/T004 | 未覆盖 |
| 包9-6 | T008 | B5 |
| 包9-7 | T008 | B6 |
| 包9-8 | T008 | B7 |
| 包9-9 | T008；P5/P6 | B7；聊天成交 P5/P6 |
| 包9-10 | P5/T009 | 未覆盖 |
| 包9-11 | P5/T009 | 未覆盖 |
| 包9-12 | T008 | B9 |
| 包11-2 | T007 | A1、A4 |
| 包11-3 | T007 | A4 |
| 包11-4 | T007 | A3、A4 |
| 包11-5 | T007 | A5 |

## 这一 Phase 怎么验收？

两条验收，每条写六件：怎么验、数据从哪来、怎样算通过、
证据是哪一份、谁判、什么条件停手。
只判「文件里有这句话」「数到几个标题」或「产物存在」都不算通过；
命令退出 0 但零输出同样不算；退出码只作辅助读数。
未发生的真实条件记 incomplete，写覆盖条件与 owner。
两条 AC 分判，审查口径与执行角色不互相代签。
非 UI 不适用：写集只有方法、步骤表、Node 脚本与登记文件。

### 验收 1：审查次数与主质量来源

对应 AC-REVIEW-004；判的是改前改后能读出差异。

- **怎么验**：真实命令加真实 diff，不是读规则文字。
  先跑 `node --test tests/contract/p4-review-cadence.test.mjs`，留完整输出；
  再用 `node skills/decision-maker/scripts/dispatch.mjs` 带
  `<context.json> --out <dir>` 真派一次单元，读 brief 与回传；
  最后读 `git diff <base>..HEAD` 里八处与宪法两侧的真实差异。
- **测试数据从哪来**：base 取 `quality/evidence/p4/base-sha.txt` 里的 sha，
  它是 T007 首改前的真实 HEAD，diff 由它算到当前 HEAD。
  单元材料取本任务现成包：`decision-log.md#p4` 原话与当前 R1 字节。
  阻塞样本从真实回传里挑一个阻塞级 finding，由 `p4-cadence-tester` 挑。
  挑不到就不造，那一条记 incomplete。
- **怎样算通过**：
  A1 同一单元只有一份同源 brief，一份回传同时答冷读与对抗。
  根本没做：冷读、对抗各派一次，交两份回传；不通过。
  A2 外部记为不可用时，主结论节存在且字节不变；异源节标 unavailable。
  external-unavailable.md 六字段齐；main_before 必须等于 main_after。
  受控 unavailable 样本只测管道；真实外部未发生记 incomplete。
  根本没做：外部失败后只交空 findings；不通过。
  A3 异源可用时补第二意见；不可用时单元仍产出主结论，每单元最多一次。
  若单元因异源不可用而停或记 incomplete，A3 不通过。
  根本没做：异源失败即停单元；不通过。
  A4 常规不派第二位同源审查者；只有带阻塞依据的修订复验一次。
  根本没做：普通修订又派第二位同源；不通过。
  A5 八处、轻档、dispatch brief、两份模板与七份 steps.json 逐处读。
  steps.json 的 轮次=1|2 只作首审/复验遍次；同串不得再有「最多两轮」。
  还读 `tools/cli/check-stage-steps.mjs:1115`；阈值 2 是两遍上限。
  它不是第二个审查轮次；文案仍写「轮次」即不通过。
  根本没做：只改 R1，steps.json 仍写最多两轮；不通过。
  A6 p4-constitution-reader 按改前改后条文与下游引用读回。
  全仓搜残余强制异源句；读者不是 T007 写主。
  根本没做：只改标题，正文仍写异源必须；不通过。
  A7 review-policy 不再强制终末外部；终末记录有风险事实清单。
  高风险样本取真实终末原件；未发生记 incomplete，owner 是 P4 写主。
  仍强制外部或终末无清单，即不通过。
  根本没做：终末仍固定外部全审；不通过。
  A8 测试由没参与实现的人执行；证据在本验收列，不只列在验收 2。
  根本没做：实现者自跑测试并自判；不通过。
  A9 证据落 external-coverage.md，字段条件/覆盖/未覆盖/owner。
  文件不得写 proven/已证明；出现即不通过。
  根本没做：拿两份历史件写成已证明；不通过。
  改动前后要读得出来：旧次数句在 diff 里消失，新口径出现在 R1。
  只报「已改」不给 diff，或 diff 里只有措辞变化，都不算通过。
- **证据是哪一份**：
  `quality/evidence/p4/cadence/rule-readback.md`；
  `quality/evidence/p4/cadence/regular-review.md`；
  `quality/evidence/p4/cadence/blocking-review.md`；
  `quality/evidence/p4/cadence/external-unavailable.md`；
  宪法两件 `quality/evidence/p4/constitution/independent-review.md`
  与 `constitution/behavior-readback.md`；
  改前改后原件 `quality/evidence/p4/cadence/before-after.diff`；
  A2 管道 `quality/evidence/p4/cadence/hetero-unavailable-pipeline.md`；
  A6 读回 `quality/evidence/p4/constitution/reader-readback.md`；
  A7 终末低风险 `quality/evidence/p4/cadence/terminal-risk.md`；
  A7 高风险 `quality/evidence/p4/cadence/terminal-risk-high.md`；
  A9 覆盖 `quality/evidence/p4/cadence/external-coverage.md`；
  三负例 `quality/evidence/p4/cadence/negative/` 下三份；
  既有门禁 GREEN `quality/tests/p4-existing-gates-green.output`；
  TCR 批准 `quality/evidence/p4/constitution/tcr-approval.md`。
- **谁判**：`p4-cadence-reviewer` 没参与 T007，按原件逐条判；
  `p4-cadence-tester` 跑同一测试并留输出。
  测试结论不并进审查结论，两人都不是 T007 写主。
- **什么条件停手**：某一条不成立，或 diff 读不到改前改后差异时停。
  回 T007 改规则与宪法，用同一 base 重取 diff 重验该条。
  外部不可用没真实发生就记 incomplete，不制造故障补一条。
  宪法只改正文不改行为时停，不拿正文自述当改判证据。

### 验收 2：执行角色与产物出处

对应 AC-ROLE-001；判的是步骤与派发真改过。

- **怎么验**：真实任务加真实 diff，不读步骤表里有没有那句话。
  主会话按改后步骤真派一个执行者做一个小单元；
  该执行者按新角色段自派一次单元审查，这次审查必须走 `skills/wh-review` 的真实入口，
  原件里能读到本次单元身份（单元名与面名；字段名以 P3/T015 交回的声明为准，本卡不新造字段名）；
  本次派发的单元类型决定它覆盖 `unit/card` 还是 `unit/section`，
  另一面记 incomplete（owner＝下一次同类单元审查；P3 交接表已按处登记）；
  `p4-step-projection-reader` 从根步骤卡首句读回派了谁、做哪个技能；
  再读 `git diff <base>..HEAD` 里七份步骤表与四支角色段的差异；
  另真做两个负例看下游是否拒收：①手写同形产物且不带出处；
  ②手写同形产物、**照抄一份真实但属于别次派发的 brief 出处**（origin 文本齐、路径可读）。
  下游按 origin 打开**本轮派发实际产出的 brief 文件**（`dispatch.mjs` 写进 `--out` 的三份），
  核三件：该 brief 属于本轮派发目录、brief 里的单元与产物头一致、执行者与产物头一致。
- **测试数据从哪来**：真实小单元取本任务现成的一个设计包，不新造包。
  base 与验收 1 同一 sha，diff 由它算到当前 HEAD。
  负例①由 `p4-role-tester` 按同形手写，落
  `quality/evidence/p4/roles/negative/manual-unit.md`，不带 brief 出处。
  负例②由同一人用**另一轮真实派发的 brief 路径**填满产物头 origin，落
  `quality/evidence/p4/roles/negative/forged-origin-unit.md`；
  该 brief 必须真实存在且可读，才测得出「出处可读但不属于本轮」。
  真实歧义没发生就不造问答，那一条记 incomplete。
- **怎样算通过**：
  B1 主会话只派活；单元技能是执行者流程。
  无 brief、无 origin、无派发产物三者任一缺失即不通过。
  B1b 本次单元审查经 `skills/wh-review` 真实入口，原件里能读出本次单元身份；
  只有调用没有身份、或根本没走到该入口，均不通过。
  这一条同时兑现 AC-REVIEW-001 的单元面之一；另一面记 incomplete，不写成已兑现。
  派发时间无独立生产面；该条件记 incomplete，owner 是用户/平台。
  根本没做：主会话自己写卡且没有 brief；不通过。
  B2 产物头写执行者、派发时间与 brief 出处；下游开工先按 origin 打开本轮 brief 原件，
  核它的派发目录、单元与执行者三件与产物头一致。
  根本没做：产物头没有 origin，下游照收；不通过。
  B3 独立测试者手写无 origin 产物，下游必须拒收；照收即不通过。
  B3b 手写同形产物但照抄别次派发的真实 brief 出处（origin 文本齐、路径可读），
  下游必须按「不属于本轮派发」拒收，不得只看 origin 有没有字；照收即不通过。
  负例由写主自己做或下游同一人，记 incomplete，不算通过。
  根本没做：下游是写主自己且照收手写产物；不通过。
  B4 审查意见直接回执行者；证据落 executor-review-direct.md。
  主会话不代派、不转述。
  根本没做：主会话代派审查并把意见转给执行者；不通过。
  B5 按步骤卡真走一遍：新首句产生 brief 与派发产物。
  必须同时有新/旧两跑；只有新跑或只改字符串即不通过。
  不靠首句字符串匹配；字符串只作定位。
  根本没做：只改首句字符串，步骤仍由主会话执行；不通过。
  B6 一包一执行子代理；证据落 secondary-budget.md。
  预算记录由执行者写；主会话写或代定即不通过。
  根本没做：主会话替每个包定二级个数；不通过。
  B7 有真歧义由主会话用 talk 问；P4 只判归属，不判发送。
  角色段仍写执行者可直接找用户，即不通过。
  根本没做：角色段仍写执行者可直接找用户；不通过。
  B8 brief 路径、产物头与输出目录三者对得上，对不上即停收。
  根本没做：brief 路径、产物头、输出目录不一致仍收；不通过。
  B9 执行者开工先读包需求与意图；复述引用原句，不只概述。
  B10（2026-11-28 补）测试子代理按 Phase 卡验收标准逐条做功能验收并落盘：
  读出 `quality/evidence/<phase>/acceptance/` 下的逐条观察与判据；
  只有「跑了声明命令」没有逐条验收观察，不通过。
  B11（2026-11-28 补）测试发现问题后回开发、修完由同一测试子代理复测：
  读出「问题→根因→修复→复测」的同一会话证据链；换人或跳过复测，不通过。
  B12（2026-11-28 补）异源归属分路：
  run-phase 的异源是外部 OCR，另三支走 wh-review 异源路径；四支各写「同源对抗 + 异源」两件，
  异源不可用记 unavailable 并继续。四支里有任一支没写异源或把异源写成可选，不通过。
  根本没做：执行者只读步骤动作就开工；不通过。
  聊天交付只由 P6 终验按 P5 原件重判；P4 只判 B1–B9、B1b、B3b，另判 B10–B12（R-069／U-039：逐条功能验收、同一测试者复测、异源归属分路）。
  P5 完成后，P6 最终验收者重判 AC-ROLE-001 的聊天交付部分。
  改动前后要读得出来：旧首句在 diff 里消失，新首句写出执行者。
- **证据是哪一份**：
  `quality/evidence/p4/roles/projection-readback.md`；
  `quality/evidence/p4/roles/provenance-readback.md`；
  `quality/evidence/p4/roles/manual-unit-negative.md`；
  B3b 伪造出处 `quality/evidence/p4/roles/negative/forged-origin-unit.md`；
  B4 直接回传 `quality/evidence/p4/roles/executor-review-direct.md`；
  B5 行为差 `quality/evidence/p4/roles/step-behavior-diff.md`；
  B6 二级预算 `quality/evidence/p4/roles/secondary-budget.md`；
  `quality/evidence/p4/roles/ambiguity-handoff.md`；
  聊天交付不落 P4；证据在 P5 的聊天原件（截图或逐字副本）。
  P4 只留指针，不收聊天卡。
  `quality/evidence/p4/roles/package-intent-readback.md`；
  B10 逐条功能验收 `quality/evidence/p4/roles/tester-acceptance-readback.md`；
  B11 同一测试者复测链 `quality/evidence/p4/roles/tester-reverify-chain.md`；
  B12 四支异源归属 `quality/evidence/p4/roles/heterologous-routing.md`；
  本次单元审查原件 `quality/evidence/p4/roles/unit-review.readback.md`（含单元身份与入口）；
  改前改后原件 `quality/evidence/p4/roles/before-after.diff`；
  独立测试 `quality/evidence/p4/acceptance/independent-test.md`。
- **谁判**：`p4-step-projection-reader` 读步骤与回传；
  `p4-role-reviewer` 没参与 T008，按原件与负例判。
  两人都不是 T008 写主。
  P6 最终验收者重判聊天交付；P4 的两人不判发送。
- **什么条件停手**：某一条不成立，或 diff 读不到旧句消失时停。
  回 T008 改步骤首句、角色段与出处核验。
  手写产物被收下、执行者直接找用户时立即停，先改回收口路径。
  R9 没落只核指针与依赖；聊天交付格记 incomplete。
  等 P5 出证、P6 重判；P4 不判 pass。

## 为什么现在做，依据是什么？

P3 已划定审查输入与八处身份；下一步必须统一谁审、审几次和谁执行。
旧卡把 R-025 推给终末，又把 F4/Q3 留作 deferred，关键意图没有落地。
用户已决定按原定改判，不延期；本 Phase 同批交独立审查。
若不改，正文说同源为主、宪法说异源必须，两边会长期打架。
依据：`decision-log.md:409` 起包四；`:552` 起包九。
依据：`spec.md:125` 需求 8；`:137` 需求 9。
依据：`spec.md:1039` 与 `:1060` 两条 AC。
依据：`CONSTITUTION.md:33` F4；`:105` Q3。
依据：`quality/evidence/build-plan/phase-design/P4/research.md` 的对照表。

## 开始前读什么？

只读下列原件及其当前交回状态，不用执行者调研替代原始来源。

| 材料或锚点 | 用途 | 时机 |
| --- | --- | --- |
| P3 交接与 T015 身份读回 | 取得共享文件与身份 | T007 首改前 |
| `spec.md#需求 8` | 核常规、阻塞、异源与测试 | 写 RED 前 |
| `spec.md#需求 9` | 核派发、出处与沟通 | 写 RED 前 |
| `decision-log.md` 包四 | 核四段与逐行意图 | 写卡前 |
| `decision-log.md` 包九 | 核四段与逐行意图 | 写卡前 |
| `skills/unit-kernel/SKILL.md#规则条款表` | 首读 R1、R2、R4 | T007 首读 |
| `skills/decision-maker/SKILL.md#并行规则` | 核旧预算与角色 | T007 首读 |
| `dispatch.mjs` 的 `main` 与 brief | 核唯一入口与产物头 | T007 首读 |
| `review-policy.mjs` 的 `reviewTierFor` | 核终末分流 | T007 首读 |
| `docs/standard-workflow.md` 三审查点 | 核终末与风险 | T007 首读 |
| `build-code/SKILL.md#phase-三角色与七步顺序` | 核角色改写 | T008 首读 |
| `tests/contract/review-tier.test.mjs` | 核受影响断言 | T007 写 TCR 前 |

## 每个文件由谁改，先做什么？

整个 Phase 只有 `delivery-review-shared-writer` 一个开发写主。
独立审查与测试只读；首改前先取得目标 RED。
T007 先写，T008 重读后写；同一行不并行改。

### 写集（T007）

```text
skills/unit-kernel/SKILL.md
workflows/make-decision/SKILL.md
workflows/build-plan/SKILL.md
workflows/build-prd/SKILL.md
workflows/build-code/SKILL.md
skills/decision-maker/SKILL.md
skills/task-maker/SKILL.md
skills/phase-maker/SKILL.md
skills/run-phase/SKILL.md
skills/decision-maker/templates/cold-read.md
skills/decision-maker/templates/adversarial.md
workflows/make-decision/steps.json
workflows/build-plan/steps.json
workflows/build-prd/steps.json
workflows/build-code/steps.json
workflows/make-decision/flows/normal/steps.json
workflows/make-decision/flows/small/steps.json
workflows/make-decision/flows/planning/steps.json
skills/decision-maker/scripts/dispatch.mjs
skills/catalog.yaml
repo-skills.manifest.json
CONSTITUTION.md
constitution-checklist.md
docs/standard-workflow.md
runtime/review/review-policy.mjs
tools/cli/check-stage-steps.mjs
tests/contract/review-tier.test.mjs
tests/contract/ocr-delegation-route.test.mjs
tests/contract/p4-review-cadence.test.mjs
```

### 写集（T008）

```text
workflows/make-decision/steps.json
workflows/build-plan/steps.json
workflows/build-prd/steps.json
workflows/build-code/steps.json
workflows/make-decision/flows/normal/steps.json
workflows/make-decision/flows/small/steps.json
workflows/make-decision/flows/planning/steps.json
skills/decision-maker/SKILL.md
skills/phase-maker/SKILL.md
skills/task-maker/SKILL.md
skills/run-phase/SKILL.md
workflows/build-code/SKILL.md
docs/standard-workflow.md
AGENTS.md
tests/contract/p4-unit-roles.test.mjs
```

- **禁止改动**：`spec.md`、`decision-log.md`、`phase-outline.md`。
- **禁止改动**：`phases/index.md`、其它 Phase 卡、`card-human.md`。
- **禁止改动**：schema、facts、历史审查、历史任务与未列入上表的测试。
- **读集**：上游 Phase、两份包卡、内核、四支技能、七份步骤表。
- **读集**：四阶段入口、两份审查模板、dispatch、catalog、manifest。
- **读集**：`review-policy.mjs`、受影响的冻结断言与真实公开投影。

### 定序写主

- P2 先交回 dispatch；P3 再交回审查输入与八处身份。
- 任务序：P3/T006 → P3/T015 → P4/T007 → P4/T008。
- 四个根技能的身份声明与审查次数只由 T015、T007 修改。
- T007 只写次数、实例、宪法、终末分流、brief 出处与版本。
- T008 只写步骤首句、角色段、出处核验与沟通归属。
- T008 遇到残留数字记缺口回 T007，不顺手清。
- `docs/standard-workflow.md` 与 `AGENTS.md` 是共享文件。
- P6/T013 是后写者；T007/T008 只改指定段，不改其它。
- P5 落 R9 前重读内核与 decision-maker 当前字节。
- T007 开工前必须取得 P3/T015 的四个根技能与身份读回。
- 缺任一件只停根技能路径，不先写覆盖。
- T008 还必须取得 T007 交回的 R1 当前字节与八处指针。

### 八处引用点

八处是四个阶段入口与四支单元技能，各留一句指针。
轻档与 dispatch brief 也只指 R1，不另立数字。

- `workflows/make-decision/SKILL.md`
- `workflows/build-plan/SKILL.md`
- `workflows/build-prd/SKILL.md`
- `workflows/build-code/SKILL.md`
- `skills/decision-maker/SKILL.md`
- `skills/phase-maker/SKILL.md`
- `skills/task-maker/SKILL.md`
- `skills/run-phase/SKILL.md`

### 接口符号

`declarationRound`、`declaredSkillRef`、`observable_result`。
`dispatch.mjs` 的 `main`、`normaliseRequirements`、`verifyRequirementOrigin`。
`reviewTierFor`、`assertReviewTierRecord`、`REVIEW_EXECUTORS`。
`step_slug`、`method_anchor`、`completion_evidence`、轻档 `skill` 保持原义。

## 怎么验证？

两张卡各配一条新增契约测试，先 RED 后 GREEN。

```bash
node --test tests/contract/p4-review-cadence.test.mjs
node --test tests/contract/p4-unit-roles.test.mjs
```

T007 首跑第一条，停在首个具名规则断言失败。
T008 首跑第二条，停在首个具名步骤或出处断言失败。
RED 之后用同一命令取得 GREEN；装置失败另记，不冒充目标 RED。
真实验收记录写实际 argv；模板占位符不能当通过。
新增测试只证结构事实，意图兑现仍由独立人读判。

### 既有门禁

```bash
node --test tests/contract/unit-kernel-wiring.test.mjs
node --test tests/contract/review-tier.test.mjs
node --test tests/contract/ocr-delegation-route.test.mjs
node --test tests/contract/four-skill-wiring.test.mjs
node --test tests/contract/phase-author-first-card.test.mjs
node tools/cli/check-skill-consistency.mjs --root=<工作树>
node tools/cli/build-skill-manifests.mjs --check --root=<工作树>
```

`unit-kernel-wiring` 要求 R1 保留「一个被审对象只进一个周期」锚。
`review-tier` 与 `ocr-delegation-route` 的终末断言按 TCR 同批改。
`phase-author-first-card` 要求 build-plan 第 6 步仍含「试跑」与「首卡」。
manifest 只由既有生成器重生成，不手改。
版本与本地变更按 R4 同批核四个真实读者。

### 真实样本与负例

- 常规单元：同一审查者一份 brief，回传同时答冷读与对抗。
- 阻塞卡：同一首审者一次同源复验；换人或普通修订重审即失败。
- 外部不可用：保留原失败，同源结论继续，不写成空 findings。
- 终末：按具名风险事实选独立子代理或外部，不固定外部全审。
- 主会话手写单元：无 brief 出处，下游必须拒收。
- 真实歧义：主会话用 talk 问，执行者不直接找用户，未答不代答。
- 开工读包意图：phase 执行与 task 设计执行者能复述所属包需求与意图。
- 八个引用点：逐处只读到一个指针，读不到第二个数字。

三处负例各留一件：复验换人、建议冒充阻塞、异源拆两次。
三件都由真实审查者产出或按真实材料判定。
外部不可用与真实歧义未发生时，对应条件记 incomplete。

### 冻结漂移与回滚

`review-tier` 与 `ocr-delegation-route` 的终末强制外部断言是获批改动。
改这些断言必须走 TCR，并由未参与写作者复核。
其它既有断言不改；出现的漂移按 R-067 记录，不混进真实失败。

- **风险**：旧句仍强制复读、共享文件覆盖或把 R9 指针写成已生效。
- **影响**：常规审查膨胀、主会话继续自己开工或 Phase 5 接到假依赖。
- **缓解**：新增契约测试、真实负例、同一写主串行与独立人读。
- **回滚**：最小单元是先撤 T008，再撤 T007 各自 hunk。
- **回滚**：只撤本卡改动，保留 P2/P3、无关工作和原始失败。
- **回滚**：基准是 base sha 指向的改前字节与各 Task 首改前实读。
- **回滚**：估计耗时不写数字；由执行者实测后回填。
- **不可逆步骤**：不适用；本卡不写库、不发布、不改权限或外部系统。
- **预演**：档 A 走查，由 `p4-rollback-reader` 在提交前核五问。
- **预演证据**：`quality/evidence/p4/rollback/rollback-rehearsal.md`。
- **预演限制**：未实际回退，不宣称恢复已成功。
- **补救**：无法安全撤回时回 `delivery-review-shared-writer` 修对应文件。

## 下一消费者拿什么继续？

Phase 5 取得 R9 依赖与共享文件当前原件，Phase 6 取得逐条验收证据。

- **下游**：P5 读取 `quality/evidence/p4/roles/r9-dependency.md`。
- **下游**：P5 读取当前内核、decision-maker 与四支单元技能当前字节。
- **下游**：P5 落 R9 后按 R4 复核版本与真实发送。
- **下游**：P6 读取 `quality/evidence/p4/acceptance-readback.md`。
- **下游**：P6 读取常规、阻塞、外部、终末、投影、出处与歧义原件。
- **残余**：P1/P2/P3 的实施供件尚未交回；owner 是主会话与前序写主。
- **残余**：恢复条件是三份交回件与 index 指针就绪。
- **残余**：F4/Q3 独立审查尚未发生；owner 是 P4 写主与独立审查者。
- **残余**：恢复条件是 `quality/evidence/p4/constitution/` 留下真实读回。
- **残余**：真实外部不可用未发生；owner 是 P4 写主；记 incomplete。
- **残余**：真实歧义未取得；owner 是主会话；记 incomplete。
- **残余**：R9 未落；owner 是 Phase 5 写主；P4 不冒充闭环。
- **残余**：产物出处是文本核验，不是不可伪造身份；owner 是用户。
- **残余**：恢复条件是用户另案批准结构身份；本 Phase 不新增。
- **已解**：`phases/index.md` 的 P4 行与 `spec.md` 的 P4 写集已按本卡 T007／T008 两段重算为 31 项（含 `CONSTITUTION.md`、`constitution-checklist.md`、`AGENTS.md`、`docs/standard-workflow.md`、`review-policy.mjs`、`check-stage-steps.mjs` 与四份测试）。
- **残余**：写集重算只证清单同源，不证落盘已发生；落盘证据仍按各 Task 的真实 diff 取。
- **残余**：`docs/standard-workflow.md` 由 P6/T013 后写、P7/T019 再写；`AGENTS.md` 的写序是 P1/T001 → T008。
- **残余**：P6/T013 必须重读本 Phase 改动，不覆盖角色与终末段。
- **真实消费者读回**：`p4-step-projection-reader` 按公开入口读根步骤卡。
- **真实消费者读回**：记录到 `quality/evidence/p4/roles/projection-readback.md`。
- **真实消费者读回**：该读者与记录者不得是 T007 或 T008 写主。
- **执行建议**：T007 先交回规则与宪法，T008 再写步骤与角色。
- **执行建议**：两卡不并行；P5 的 R9 只能在其真实输入就绪后落笔。

## 每张任务卡怎么写？

### T007 — 让审查次数与实例预算只由一处定义

为什么做：旧口径把轮次、实例与派发混在多处，外部不可用又被写成审查失败。
为什么做：宪法 F4/Q3 仍写异源必须，R-025 被推给终末，关键意图没有落地。
兑现包表哪几行：四-1 到四-8；包11-2、11-3、11-4、11-5。
包4-1 与 4-7 的动作也归 T007；T008 只落角色段。
交付什么：R1 定义唯一预算；八处只留指针；宪法与标准方法同批改判。
交付什么：终末按风险补异源；受影响断言走 TCR；dispatch brief 只指 R1。
不做什么：不改问句集合（P3）；不改人话卡（P5）；不改调研落盘（P2）。
不做什么：不新增公共命令、第二检查器、不可伪造身份或第二套证据系统。
不做什么：不改历史、facts、其它 Phase 卡或未获批的冻结断言。
前置：P2 交回 dispatch；P3/T015 交回四个根技能与身份读回。
前置：`quality/evidence/p4/base-sha.txt` 可读；共享写主一致。
前置：TCR 批准原件 `quality/evidence/p4/constitution/tcr-approval.md` 可读。
怎么做：先读 R1、R2、四支技能与 dispatch，再跑目标 RED。
怎么做：首改 R1，写常规三个二级、阻塞加一个；八处清数字留指针。
怎么做：改 F4/Q3 与清单；改标准方法与 build-code 终末分流。
怎么做：改 review-policy 的终末强制外部；按 TCR 改受影响断言。
怎么做：改 dispatch brief 与模板，只指 R1；内核升版并核四入口。
怎么验收：A1 到 A9 逐条读真实规则、真实样本、真实回传与独立审查。
证据：`quality/evidence/p4/cadence/` 下的规则读回、常规、阻塞与外部件。
证据：`quality/evidence/p4/constitution/` 下的独立审查与 diff 读回。
证据：`quality/tests/p4-review-cadence-red.output` 与 `-green.output`。
下游（含何时停）：交 T008 R1 当前字节、八处指针与 base sha。
下游（含何时停）：若八处仍读出数字，停完成结论并回 T007 原写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**：U-004、U-031；R-015、R-016、R-017、R-022、
  R-023、R-024、R-025、R-026、R-037、R-053、R-055；
  FR-REVIEW-004；AC-REVIEW-004。
- **输入**：P2 当前 dispatch、P3 审查输入与共享写主交回；
  P3/T015 交回的四个根技能当前字节与身份读回；
  当前内核、四支技能、真实常规单元、受控阻塞卡与 base sha；
  真实外部不可用件、两份冻结断言与用户批准原件。
- **文件 / 符号**：`skills/unit-kernel/SKILL.md`；
  `runtime/review/review-policy.mjs`；`CONSTITUTION.md`；
  `constitution-checklist.md`；`docs/standard-workflow.md`；
  符号：R1、R2、F4、Q3、reviewTierFor、REVIEW_EXECUTORS。
- **动作**：R1 保留「一个被审对象只进一个周期、周期不重开」的语义锚。
  R1 写冷读并入对抗：同一 brief 同时答冷读与对抗，交一份回传。
  R1 写同源首审一次、异源至多一次、阻塞加一次同源复验。
  R1 写测试角色独立，不并进审查。
  R1 写常规三个二级：同源首审 1、异源至多 1、独立测试至多 1。
  连执行者共四个上下文；三个二级的身份写清，异源不占同源名额。
  R1 写阻塞另加一个二级复验；连执行者共五个上下文。
  R1 写派发趟数常规 1；只有阻塞复验可加 1。
  机器槽 1|2 只是 R1 的遍次镜像，不是第二个上限。
  清掉 steps.json 同串的「最多两轮」；机器槽只作遍次枚举。
  A5 读 steps.json 与 check-stage-steps.mjs；副本仍在即不通过。
  1115 的 >2 是同一两遍上限；文案改成「第三遍超出两遍上限」。
  阈值仍 2 遍；不另立轮次，也不新增检查器。
  R1 写代码同源补充的 Standards 与 Spec 两栏共占一个实例。
  R1 写实例、派发趟数、原件份数与轮次不是同一个计数。
  阻塞级按 decision-maker 的「什么算阻塞」五类判；建议不算阻塞。
  异源不可用时产物固定两节：主结论节 + 异源 unavailable 节。
  主结论字节前后不变；failed 或 unavailable 只写追加节。
  R1 之后写唯一「审查周期与实例预算」段，八处不再复述数字。
  八处各留一句「审查周期与实例预算见内核 R1」。
  八处是四个阶段入口与四支单元技能；轻档只留指针。
  R2 删「派发固定一开发一审查一测试」，改引 R1。
  清旧句：两轮封顶、最多两轮、首审加复读、两次派发。
  清「两次派发」只删固定句式；同源一趟与异源至多一次仍保留。
  清旧句：每包最多三个实例、固定三角色、第三轮。
  保留机器槽 `轮次=1|2` 与 `round:`；只改说明文字。
  F4 标题改为「质量靠同源独立对抗与人，finding 不锁死修复」。
  F4 定义写主质量来自同源独立对抗；异源按风险补盲；人工把关保留。
  Q3 标题改为「独立审查加人工把关」。
  Q3 定义写独立来源不等于外部 provider；禁止自审自判。
  F4/Q3 写明历史结论按旧口径读，不追溯改判。
  独立读者按改前改后条文与下游引用读回；全仓搜残余强制异源句。
  只读核 spec 需求 8/AC 是否仍写异源必须；仍写就记跨卡缺口与 owner。
  TCR 批准原件落 `quality/evidence/p4/constitution/tcr-approval.md`；缺件停。
  同源结论先落原件；异源只追加一节，失败不改写主结论。
  异源不可用时单元仍按同源结论处置；失败只记 unavailable。
  dispatch 的 executor brief 要求产物固定两节；不可用只写追加节。
  external-unavailable.md 固定字段：status、main_before、main_after。
  字段还有 hetero_section、failure_ref、owner；before 必须等于 after。
  用受控 unavailable 记录调产物写入口；只测管道。
  真实 provider 不可用未发生记 incomplete；owner 是 P4 写主。
  同步 `constitution-checklist.md` 的两行标题与说明。
  `docs/standard-workflow.md` 改终末固定外部全审与每 Phase 审一次句。
  `build-code/SKILL.md` 改方法第 8 步与终末承接的外部分流。
  `build-code/steps.json` 第 8 步改按风险选择执行者，不写固定 OCR。
  `review-policy.mjs` 删终末强制外部；终末按同一具名风险事实。
  受影响终末断言按 TCR 改；不做无关断言改写。
  dispatch brief 与两份模板只指 R1，不复述数字。
  dispatch brief 要求产物头写 origin；审查 brief 同样。
  内核升一版；四入口同版；catalog 与 manifest 记本轮本地变更。
- **输出 / 失败**：规则能区分轮次、实例、派发趟数与终末分流。
  普通修订自动复读、实例超预算、复验换人即失败。
  建议冒充阻塞、异源拆两次、只改正文不改行为即失败。
- **边界 / 禁止改动**：不改 T008 的步骤首句、角色段与出处核验。
  不改 P3 的问句集合、材料清单与八处身份声明。
  不改 P5 的总结卡、历史材料与未获批断言。
- **依赖**：P1、P2、P3；P3/T006 与 P3/T015 先交回。
- **测试层级 / 技能**：规则合同、真实审查样本、终末分流、独立人读；
  主技能 backend-testing。
- **场景 / 夹具或服务**：真实常规单元一次；受控阻塞卡一次；
  真实外部不可用件；终末低风险与高风险各一次；主会话手写负例归 T008。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p4-review-cadence.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0；仅具名规则断言失败算 RED。
- **RED 目标失败**：ORACLE-P4-REVIEW-CADENCE；
  R1 还没有唯一预算；八处仍有旧上限；宪法未改判；
  终末仍强制外部；这些目标断言失败。
- **GREEN 判定器**：ORACLE-P4-REVIEW-CADENCE；同命令通过；
  八处只留指针；终末按风险分流；真实样本另按 A1–A9 判。
- **证据**：`quality/evidence/p4/cadence/`；
  `quality/evidence/p4/constitution/`；
  `quality/tests/p4-review-cadence-red.output` 与 `-green.output`；
  `quality/evidence/p4/cadence/frozen-drift.md`。
- **停止 / 恢复**：P3 未交回、身份读回缺失、共享写主不一致时停该路径。
  八处仍有第二个上限、宪法只改正文、TCR 未批时停。
  回 T007 原写主或主会话，保原输出，不用第二入口绕行。
- **覆盖上限**：只证当前规则、真实样本与获批断言；不证普遍质量提升。
  不证 R9 形状、不可伪造身份或所有未来单元都合规。
- **完成**：A1 到 A9 由独立审查者与测试者按真实样本判兑现。
  核心 A1–A8 未验证不得 Done；incomplete 只用于 A9/外部未发生。
  宪法改判有独立审查原件；只改正文不算完成。

### T008 — 让执行者出现在步骤里，让产物出处可核

为什么做：主会话仍被写成派审查和测试的人，执行者没拿到自派权。
为什么做：步骤首句没有执行者，主会话手写的同形产物能绕过派发。
兑现包表哪几行：九-1、九-2、九-3、九-4、九-6、九-7、九-8、九-12。
九-9 只交发送归属；聊天交付证据在 P5，P6 重判。
兑现包表哪几行：九-5 由 P2/T004 承接；九-10 与九-11 由 P5/T009 承接。
交付什么：四个阶段一号动作改为派发执行者；执行者自派审查与测试。
交付什么：相关步骤首句写出执行者；产物头写 brief 出处，下游先核。
交付什么：AGENTS、标准方法、build-code 角色段与四支单元技能同批改。
不做什么：不改 R1 的数字（T007）；不改总结卡七节（P5）；不改指针规则（P2）。
不做什么：不改 machine slug、method_anchor、completion_evidence 或轻档 skill。
不做什么：不新增不可伪造身份；文本出处核验的残余如实写。
不做什么：不改 dispatch brief 的 origin 指令；该指令由 T007 写。
前置：T007 交回 R1、build-code 终末段与 base sha；P3/T015 身份读回可读。
前置：`quality/evidence/p4/base-sha.txt` 可读；共享写主一致。
前置：TCR 批准原件 `quality/evidence/p4/constitution/tcr-approval.md` 可读。
怎么做：先跑目标 RED；先改 make-decision 第 9 步首句，再改其它根表与轻档。
怎么做：build-code 第 8 步写执行者自派审查；第 9 步写执行者直接处置回传。
怎么做：四支单元技能的角色段改执行者自派；删主会话派审查与测试的旧句。
怎么做：AGENTS 与 docs 只改派发段；build-code 只改三角色段。
怎么做：产物头按 T007 的 brief 写 `origin`；下游步骤写先核出处。
怎么验收：B1 到 B9（另加 B1b、B3b、B10–B12）逐条读真实步骤、真实回传、真实负例与独立读者。
证据：`quality/evidence/p4/roles/` 下的投影、出处、负例与歧义件。
证据：`quality/tests/p4-unit-roles-red.output` 与 `-green.output`。
下游（含何时停）：交 P5 R9 依赖与 P6 验收读回。
下游（含何时停）：若主会话手写产物仍被下游收下，停完成结论并回 T008。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T008
- **来源 / FR / AC**：U-021、U-024、U-031、U-033；R-046、R-047、
  R-048、R-054、R-056、R-057、R-058、R-060；
  FR-ROLE-001；AC-ROLE-001。
- **输入**：T007 交回的 R1 当前字节、八处指针与 base sha；
  四个根步骤表、三份轻档表、四支单元技能与真实公开入口；
  P3/T015 身份读回、R9 未落事实与一条真实歧义转交输入。
- **文件 / 符号**：`workflows/build-code/steps.json`；
  `skills/decision-maker/scripts/dispatch.mjs`；`AGENTS.md`；
  `docs/standard-workflow.md`；
  符号：observable_result、origin、declaredSkillRef。
- **动作**：复杂根第 9 步首句写「并行派遣子代理执行 decision-maker 技能进行逐包收敛」。
  并行条件与在途上限归 P6/T011；本 Phase 只写步骤名。
  build-plan 第 6 步首句写「派遣子代理执行 phase-maker 技能进行 Phase 设计」。
  build-prd 第 4 步首句写「派遣子代理执行 task-maker 技能进行任务设计」。
  build-code 第 2 到 7 步首句写「派遣子代理执行 run-phase 技能进行 Phase 执行」。
  build-code 第 8 步首句写「执行者派遣二级审查子代理审查当前改动」。
  build-code 第 9 步首句写「执行者直接处置审查与测试回传」。
  三份轻档收敛步写派遣 decision-maker，不加并行承诺。
  三个根设计步写执行子代理不直接找用户。
  真歧义交主会话用 talk 问；主会话不代答；未答保持待答。
  执行者用回传开放问题段把歧义交主会话；答复回同一执行上下文。
  九-9 只写发送归属；聊天交付证据 P5/P6，P4 不判发送。
  派发时间无独立生产面；B1 记 incomplete，owner 是用户/平台。
  总结卡由主会话发送；形状指 R9；R9 未落时注明依赖 P5。
  谁测试谁审查由执行者按 R1 预算自己定；主会话不替它定。
  run-phase 角色段写执行者开工先读所属包需求与意图翻译表。
  build-prd 第 4 步执行者开工先读所属包需求与意图翻译表。
  AGENTS 派发段改主会话只给执行者 brief；审查与测试 brief 由执行者发。
  标准方法三角色段改执行者自派审查与测试。
  四支技能角色段把「主会话派审查者」改为「执行者自派」。
  decision-maker 写同源一趟；冷读与对抗在同一回传内完成。
  phase-maker 把三趟改为同源一趟内审查加首卡回读；异源按 R1，不写数字。
  phase-maker 写首卡回读是可执行性检查，不计轮次也不另起实例。
  task-maker 写同源一趟；异源按 R1；执行者自派。
  run-phase 写主会话派开发者；开发者自派独立审查与独立测试。
  run-phase 写外部 OCR 按 R1 补；不写次数。
  **异源归属按单元分路（2026-11-28 补）**：`run-phase` 的异源是外部 OCR；
  `decision-maker`／`phase-maker`／`task-maker` 三支的异源走 `skills/wh-review` 的异源路径。
  四支都写「同源对抗 + 异源」两件，异源不可用记 unavailable 并继续，不因异源缺失停单元。
  **测试者的职能不止跑声明面（2026-11-28 补）**：run-phase 第 5／6 步改写为
  「测试子代理按本 Phase 卡『这一 Phase 怎么验收？』逐条做功能验收，观察与判据落
  `quality/evidence/<phase>/acceptance/`；发现问题写清根因并通知开发子代理修，
  改完由同一测试子代理复测受影响验收；命令退 0 不等于验收通过」。
  **四个阶段技能写清上下文与派发（2026-11-28 补）**：`make-decision`／`build-plan`／
  `build-prd`／`build-code` 四支 SKILL.md 各写一段可执行正文：主会话给什么
  （spec／包意图表／写集／声明测试面／上下文指针）、执行子代理开工先读什么、
  它派哪些二级子代理（开发、测试、审查各几个、边界与独立性）、产物落哪、回传给谁。
  **执行子代理自述（2026-11-28 补）**：四支单元技能各写一段「你现在是执行子代理」：
  你负责什么、你必须派谁做什么、你不许做什么（不许自己签测试、不许直接找用户、
  不许把命令退 0 当通过）。
  产物头写 `origin`；六项回传照旧。
  下游步骤首句后写「开工先按 origin 打开本轮 brief 原件，核派发目录、单元与执行者；
  缺件或不属于本轮派发即停收」。
- **输出 / 失败**：公开 `card.result` 与步骤表当前结果逐字一致。
  首句缺执行者、误写并行、主会话代派或代答即失败。
  产物无出处、出处打不开、出处可读但不属于本轮派发、主会话手写被收下即失败。

  **执行时的拒绝点未接（如实记缺口）**：本卡只写指令与产物头 `origin`；
  真正「主会话手写被收下即失败」需要一道运行时检查，把产物头 `origin`
  解析到**本轮真实派发记录**，解析不到就拒收。**这道检查现在没有**：
  P7 的 `check-stage-steps` 十五项里没有它（P7 卡的 14–17 是别的对象），
  本卡也不改运行时——那是 P7 的写集。
  owner＝P7 写主；恢复条件＝在 `check-stage-steps` 加一条「按 `origin` 读派发记录，
  读不到或不属于本轮即具名拒收」，并配一条「主会话手写同形产物被拒」的负控。
  **未接前 AC-ROLE-001 这一面记 incomplete，不判 pass。**
- **边界 / 禁止改动**：不改 R1 的数字、宪法、终末分流与受影响断言。
  不改 P3 身份声明、P5 卡形状与 P2 指针规则。
  不改 `step_slug`、`method_anchor`、`completion_evidence`。
  不改轻档 `skill` 字段、schema、facts 与历史件。
- **依赖**：T007
- **测试层级 / 技能**：步骤与技能合同、真实 CLI 投影、真实负例、独立人读；
  主技能 backend-testing。
- **场景 / 夹具或服务**：复杂根与轻档逐行读首句；
  四个根表经真实 `--card --json` 读回；
  主会话手写单元负例（无出处／照抄别次 brief 出处两种）；一条真实歧义；一份真实产物出处。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p4-unit-roles.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0；仅首句、角色或出处断言失败算 RED。
- **RED 目标失败**：ORACLE-P4-UNIT-DELEGATION；
  步骤首句没有执行者；执行者没有自派权；
  产物没有出处；这些目标断言失败。
- **GREEN 判定器**：ORACLE-P4-UNIT-DELEGATION；同命令通过；
  首句、自派、出处与沟通归属均可读；真实投影另按 B1–B9、B1b、B3b 判。
- **证据**：`quality/evidence/p4/roles/`；
  `quality/tests/p4-unit-roles-red.output` 与 `-green.output`；
  `quality/evidence/p4/roles/r9-dependency.md`。
- **停止 / 恢复**：T007 未交回、base sha 未取得、公开投影不可读时停。
  主会话手写产物被收下、执行者直接找用户时停。
  回 T008 原写主；R9 缺口交 P5；保原输出与依赖。
- **覆盖上限**：只证当前结果行、角色文字与「origin 能解析到本轮 brief 并与单元、执行者一致」；
  本卡那一次真实单元审查只为 AC-REVIEW-001 的单元面之一提供证据，
  该 AC 的判定仍归 P3 与后续承接 Phase，P4 不判该 AC；另一单元面记 incomplete；
  不证地位不可伪造：brief 文件可被复制进本轮目录，文本出处仍是核验不是签名；
  该残余记 incomplete，owner＝平台（不可伪造身份的写侧不在本任务授权内）。
  另不证 R9 形状或聊天已发送。
- **完成**：B1 到 B9（含 B1b、B3b）由独立读者按真实步骤、回传与负例判兑现。
  核心 B1–B9、B1b、B3b 未验证不得 Done；聊天交付归 P5/P6，P4 记 incomplete。
  R9 形状与实际发送由 P5 补证；P6 终验按 P5 聊天原件重判。

## 派发预算

本次写卡由 p4-redesign 一份新上下文完成调研、候选、收敛与落卡。
主会话另派未参与写作者的判卡、首卡回读、宪法独立审查与投影读回。
宪法审查同源优先；异源只追加，不因外部挂掉阻断。
执行者不自审冒独立结论；回读与判卡各留原件。
本节只算写卡派发，不算产品单元的实例预算。
产品预算归 R1；本卡不另立数字。
实施阶段 T007 与 T008 串行，不并写。
确需新增派发时，由原派发者写原因、代价与批准来源。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`。
- **写入集**：`skills/unit-kernel/SKILL.md`；`workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；`workflows/build-code/SKILL.md`；`skills/decision-maker/SKILL.md`；`skills/task-maker/SKILL.md`；`skills/phase-maker/SKILL.md`；`skills/run-phase/SKILL.md`；`skills/decision-maker/templates/cold-read.md`；`skills/decision-maker/templates/adversarial.md`；`workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；`workflows/build-prd/steps.json`；`workflows/build-code/steps.json`；`workflows/make-decision/flows/normal/steps.json`；`workflows/make-decision/flows/small/steps.json`；`workflows/make-decision/flows/planning/steps.json`；`skills/decision-maker/scripts/dispatch.mjs`；`skills/catalog.yaml`；`repo-skills.manifest.json`；`CONSTITUTION.md`；`constitution-checklist.md`；`docs/standard-workflow.md`；`runtime/review/review-policy.mjs`；`tools/cli/check-stage-steps.mjs`；`tests/contract/review-tier.test.mjs`；`tests/contract/ocr-delegation-route.test.mjs`；`tests/contract/p4-review-cadence.test.mjs`；`tests/contract/p4-unit-roles.test.mjs`；`AGENTS.md`。
  （T007 二十九项并 T008 十五项去重共三十一项；2026-11-28 由主会话内联，原为散文指针，解析为空。）
- **依赖**：P1、P2、P3；P2 交回 dispatch，P3 交回审查输入。
- **依赖**：P3/T015 交回四个根技能与身份读回；写序见「定序写主」。
- **消费者**：Phase 5 内核总结卡作者、Phase 6 最终验收者。
- **gate_cmd**：`node --test tests/contract/p4-review-cadence.test.mjs tests/contract/p4-unit-roles.test.mjs`。
- **oracle**：ORACLE-P4-REVIEW-CADENCE、ORACLE-P4-UNIT-DELEGATION。
- **evidence_path**：planned: `quality/evidence/p4/acceptance-readback.md`。
- **STOP**：P3 未交回、身份读回缺失、共享写主不一致时停受影响路径。
- **STOP**：八处仍有第二个上限、宪法只改正文、TCR 未批时停。
- **STOP**：主会话手写产物被收下、执行者直接找用户时停。
- **覆盖 AC**：AC-REVIEW-004、AC-ROLE-001。
  AC-ROLE-001 的聊天交付部分由 P6 终验按 P5 原件重判；P4 不判发送。
- **Done**：A1–A9 与 B1–B9（含 B1b、B3b）由独立读者按真实原件判兑现。
- **Done**：F4/Q3 有独立审查原件；终末按风险分流且外部失败不抹结论。
- **Done**：主会话只派执行者；执行者自派；产物出处可核；负例被拒。
- **Done**：外部不可用、真实歧义或 R9 未发生时对应条件记 incomplete。
