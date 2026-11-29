agent: p6-redesign
dispatched_at: 2026-11-28T12:17:05+08:00
designer: p6-redesign

# Phase P6 — 并行、阶段目标与旧账终验

本文件写给 P6 开发写主、独立审查者、独立测试者与最终验收者。
读完要能按包表逐行找到兑现它的 Task 与验收。
本卡只写 P6 增量；全局目标与十八条验收仍归 `spec.md`。
RED 是改前目标断言失败，GREEN 是同一断言改后通过。
FR 是功能需求编号，AC 是验收判据编号。
G-2 是纯文档无新行为时的诚实替代，不是豁免验收或伪造 RED。
PRD 是产品需求文档，JSON 是材料与记录的数据格式。
OCR 是既有外部代码审查工具，TCR 是测试变更请求。
ID 是记录标识，owner 是负责修复或提供原件的人。
UI 是用户界面，CLI 是命令行入口，STOP 是文件末停止与恢复标签。
包表指 `decision-log.md` 包条目的「这个包包含哪些需求」两列表。
本卡只服务包二、包七、包十二，三张表共 25 行需求；25 行都承接。

## 哪些节必须写，哪些可以省？

本卡保留实施、旧账回放与末验 P1–P10 所需正文，删除写作脚手架。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 四个交付面与逐行终验 |
| 这一 Phase 怎么验收？ | written | 四组验收各写六件，末验逐行判意图 |
| 本 Phase 服务哪些需求与意图？ | written | 三张包表 25 行，25 行承接 |
| 为什么现在做，依据是什么？ | written | 旧卡失守、原话与决定 |
| 开始前读什么？ | written | 三包表、收敛卡、历史原件 |
| 每个文件由谁改，先做什么？ | written | 精确路径、唯一写主与共享定序 |
| 怎么验证？ | written | G-2 边界、真实回放、负控与恢复 |
| 下一消费者拿什么继续？ | written | 最终报告、逐行表与未闭环项 |
| 验收 Phase 才能做的检查 | written | 全 AC、逐行正文与必要补验 |
| 每张任务卡怎么写？ | written | 四张卡：并行、目标、旧账、终验 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同与全 AC 覆盖 |
| 派发预算 | written | 写卡、实施与独立读回边界 |

## 这一 Phase 交出什么？

主会话能按真实依赖派发、按真实写集串行落盘。
阶段接手者能读到目标是否达到，旧账能逐项读出去向。
最终验收者能按包表逐行读正文内容，判意图兑现，不按编号挂点判。

- **本 Phase 结果**：并行只看后包是否读前包产出；
  写集只排落盘序；在途与补位理由可读；
  三份材料开头有目标句；四阶段各有自己的必答；
  旧账四项各有接上、退回或驳回；回放先重建意图；
  三种坏法各被抓；异源全挂仍有结论；
  两份原有验收取并集；末验逐行核正文内容。
  对应原问题/FR：FR-PARALLEL-001、FR-STAGE-001、FR-ACCEPT-001。
- **非目标**：不新增调度器、字段、schema、阶段或第二套证据权威。
  除包七第 13 行要求的唯一最小读取器外，不新增检查器。
  不承诺提速比例，不回改历史材料，不替前序 Phase 补签首次验收。
- **改动前**：旧卡只列十六行意图，漏包七新增的覆盖核内容行。
  旧任务 3 明写「不重建意图」，与包七回放行相反。
  旧任务 2 只写模板，没写本任务真实 `spec.md` 的阶段目标。
  四阶段必答与整阶段审查只在意图表出现，没有 Task 落地。
  异源全挂跑、三种坏法、两份范围并集都没有 Task 落地。
- **改动后**：25 行各有一个 Task 与一条判意图兑现的验收。
  真实 `decision-log.md` 与 `spec.md` 都带本阶段目标。
  四阶段面各有一句自己的必答，问法各异，四面合计不超过十一问。
  阶段审查看整阶段；审查第一段给目标结论，不是 finding。
  旧账、回放、三种坏法、无-异源、范围并集都可读。
  末验逐行打开实现正文，读不出内容就判没做。
- **与相邻 Phase 的边界**：前五 Phase 交真实首判和共享文件当前状态。
  本 Phase 消费这些原件并补必要未闭环案例。
  不把汇总、卡片存在或命令成功当上游通过。
- **主要风险**：用受控演示代替真实派发或真实回放。
  选中路径是保留真实效果判据；替代路径是只验模板与历史回放。
  替代路径成本更低，但会把「写进方法」误认成「消费者得到结果」。
- **下一步**：最终独立验收者 T014 逐行给出档位并写 `ac-readback.md`。
  **执行时点**：T011–T013 是 P7 的具名前置，先做；**T014 在 P10 交付之后运行**，
  它只读 P7–P10 的交付与首判，不产出它们要依赖的东西。
  这条时点是本卡与索引的约定：依赖图上 P7–P10 只依赖 `P6`（机器字段只能写更早的 Phase），
  实际读取的只是 T011–T013 的产物；T014 不构成任何 Phase 的 blocked_by。
  主会话保存不可变 final-report；阶段负责人按现有方法发布 stage-handoff。
- **动手前必读**：`spec.md#Appendix A — 验收判据（唯一权威）`。
  `decision-log.md` 的包二、包七、包十二条目与三张需求意图表。
  `quality/evidence/decision-maker/p2/card.md`、`p7/card.md`、`p12/card.md`。
  旧 P6 卡只作「作废对照」，不作依据。
  `skills/wh-review/contracts/provider-protocol.md#Reviewer 唯一语义输出`。
  `skills/stage-handoff/SKILL.md#交接必须写明什么`。
  `workflows/build-code/SKILL.md#目标与材料`。
- **未决事实**：P4/P5 已交卡，P6 接续 P5 末号 T010，使用 T011–T014。
  索引行由 `lead` 另派的索引作者维护，本卡只引该行，不内嵌摘要或哈希。
  task-maker 真实完成记录当前无人提供，对应总结效果保持 incomplete。
  本任务没有当前 PRD；实际 PRD 消费保持 incomplete，不拿模板冒充。
  真实新包派发可能不发生；没有时只证规则与改前反例。
  方向三段原始对象随旧工作树删除，按 unavailable 记，不重建冒原件。

### 首个公开入口、首读符号与首改路径是什么？

公开入口是 `check-stage-steps.mjs --stage=build-plan --step=6 --card` 的只读投影。
首卡投影符号只核步骤声明：`cardSkillRef` → `declaredSkillRef`、`skillFileFor`。
它只证卡仍指向 `skills/phase-maker/SKILL.md#八步`，不执行 Markdown。
任务 1 首读 `逐需求五问审查表.md#合并、拆分与依赖`，首改同节依赖条。
任务 2 首读 `provider-protocol.md#Reviewer 唯一语义输出`。
任务 2 首改 `decision-log-template-v2.md` 的「这是什么任务」第一条。
任务 3 首读 `skills/wh-review/SKILL.md:120` 的分级原句。
任务 3 首改同一句的核对对象，再改另两份正文。
任务 4 首读三张包表与 `ac-readback.md` 的当前状态。
任务 4 首写逐行表的表头与空档位，不预填 pass。
这些指针只定读取起点，不证明实施或验收完成。

### 开工就绪表

开发只在前序供件可读、共享写主明确且索引 P6 行可解析后开工。
真实效果所缺的新消费场景不作为伪造证据的理由。

证据路径除注明外都在 `quality/tests/` 下。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `p6-readiness-git.output` | 机器 | `phase6-dev` |
| `node --version` | 0 | `p6-readiness-node.output` | 机器 | `phase6-dev` |
| 人工读前五 Phase 的首判与缺口 | 供件与共享状态可回读 | `quality/evidence/p6/upstream-readback.md` | 人 | `lead` |
| 人工核 P5 末号与索引 P6 行 | T011–T014 与写集可解析 | `quality/evidence/p6/index-integration.md` | 人 | `lead` |
| 首卡命令见下方代码块 | 读到 skill 指针与 step_slug | `2026-11-28-p6-readback-4.md` | 人 | `lead` |

首卡命令：

```
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1
```

退出 0 不等于读到正文。
2026-11-28 实跑 exit 0、step_slug 对、技能锚对。
但 `reading_baseline` 的「八步」节只量到空锚，未覆盖正文。
八步正文在 `skills/phase-maker/SKILL.md:66-77`，锚在第 65 行。
缺口在取节基线，不在正文；需由人读整节并留回读记录。
同次 `facts.jsonl#first-card-skill-read` present=false，步骤 unavailable。
owner＝`lead`；恢复条件＝改用能量正文的判据。
这是环境缺口，不是本卡设计缺陷。
缺某项只停依赖部分；历史只读核对与安全材料准备可以继续。

## 这一 Phase 怎么验收？

四组验收分别判并行、阶段目标、旧账回放和逐行终验，互不代签。
每组按六件写：怎么验、测试数据从哪来、怎样算通过、证据是哪一份、谁判、什么条件停手。
验收活动总额为 115 活动分钟，来自 Appendix A 的 25、30、60 分钟估算。
硬上限合计 230 分钟；外部审查与真实环境等待另列。

- `acceptance_cost_total=115 active_min`
- `phase_budget={soft_min:115,hard_min:230,source:spec Appendix A}`

非 UI 不适用：写集只有方法、模板、Markdown 记录与既有 CLI 调用。
没有页面、路由、组件、样式或浏览器可见行为。
命令退出 0、文件存在、数标题个数都不作通过判据。

### 验收 1：依赖决定派发，写集只排落盘（包十二五行）

对应验收 12，只证任务 1 的规则和一次真实调度。

- **怎么验**：真实任务。
  先跑 `node tools/cli/check-delivery-claims.mjs --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127` 读派发与写集事实；它退出非零表示收口事实缺口，不作本行通过判据。
  取一次 P6 规则生效后的真实包调度，读派出记录里的时刻与在途包。
  再打开收敛后包条目的写集格，对照拆包四块是否仍写写集。
  没有新调度时只读规则正文与改前反例，效果记 incomplete。
- **测试数据从哪来**：仓内真实件为主。
  一件是 `decision-log.md` 包十二条目的「收敛后」写集格。
  一件是 `quality/evidence/p6/parallel/dispatch-observation.md` 真实派发记录。
  该记录由主会话 `lead` 提供，至少四个包、一次补位与在途清单；只有三个包记 incomplete。
  没有新调度时用改前反例：包十二正文「按写集决定并行」的原句。
  不造演示派发记录，也不拿模板文充当真实调度。
- **怎样算通过**：独立复核者逐行读出下面五件事，缺一件该行记 incomplete；读回件按 `quality/evidence/p6/parallel/readback.md` 的格式落盘。
  V1-1（包12-1）：拆包时边界格有粗写集；收敛后补真实写集与前写者、后写者。
  拆包不列写集或收敛后凭记忆重建，判不合格。
  V1-2（包12-2）：记录能读出一个独立包与一个有依赖包的不同派发顺序。
  任一派出时刻在途数不超过三个；超过三个判失败。
  V1-3（包12-3）：只共享落盘文件的包没有因「看起来相关」被串行。
  V1-4（包12-4）：共享文件由同一写主串行落盘，后写者重读并回读双方改动。
  V1-5（包12-5）：记录写出派发时刻、交回时刻、当时在途包、补位对象与补位理由。
  空位必须被看见并解释；整批归零才派下一批，判不合格。
  按猜测写集拦独立包，或后写覆盖先写，也判不合格。
  工作量不可比时只报事实，不归因、不换算百分比。
- **证据是哪一份**：`quality/evidence/p6/parallel/dispatch-observation.md`
  写真实时刻、在途清单与补位理由。
  `quality/evidence/p6/parallel/landing-readback.md` 写写集格原文与双方改动。
  两份都要本次真实执行产生，缺任一份该组记 incomplete。
- **谁判**：`p6-parallel-reviewer`，由 `lead` 指定。
  它未参与 T011 写卡与落盘，也不是本组实现者。
  它读上面两份原件与包十二包条目，结论写进 `landing-readback.md` 逐行表。
- **什么条件停手**：没有新规则后的真实调度 → 效果记 incomplete。
  这时写 owner 与恢复条件，不拿演示记录顶。
  写集格缺失或拆包期仍写写集 → 回 `phase6-dev` 修 T011，改后重验五行。
  同一行两次判不过 → 停该行报 `lead`，不改判据求绿。

根本没做：只写「已并行」，没有真实在途数与两次交回时刻；判失败，因为读不出补位。

### 验收 2：目标进入材料、审查与交接（包二五行与包七第 8 至 11、14 行）

对应验收 13，只证任务 2 的模板、真实材料、审查判据、交接与复盘消费。

- **怎么验**：真实任务。
  先跑 `node tools/cli/run-checks.mjs`（该脚本不接受参数；material 子检查本来就没有可用的开关）读仓内机械检查与阶段事实。
  逐份打开决策日志、规格、PRD 模板的第一处记录，找目标句。
  再读四阶段必答、审查首段、build-code 正文与阶段交接首段。
- **测试数据从哪来**：仓内真实件为主。
  本任务 `decision-log.md` 与 `spec.md` 的首部目标句。
  `skills/spec-prd/templates/prd-template.md` 头部状态引用块首行。
  `skills/wh-review/SKILL.md` 四阶段面的必答行，以及
  `docs/standard-workflow.md` 与 `skills/stage-handoff/SKILL.md` 的交接首段。
  PRD 没有真实件，PRD 消费记 incomplete，不拿模板冒充。
  三份样本来自任务五真实失败样本与任务三真实卡，由 `p6-bad-fixture-maker` 造。
- **怎样算通过**：逐行读出下面十一件事，缺一件该行记 incomplete。
  V2-1（包2-1）：三份材料第一处是目标句，PRD 落在头部状态引用块首行。
  目标句能按「谁、拿哪份原件、做什么」找到阶段结果。
  目标写成产物清单或空话、排在第二个正文节之后，判不合格。
  V2-2（包2-2）：阶段审查第一段是目标达成结论，答到了／没到／差在哪、谁吃亏。
  该段不是 finding；没到时缺口另写 finding，到了不必造 finding。
  首段只列 finding 不说目标，或要求 verdict、summary 字段，判不合格。
  V2-3（包2-3）：四个阶段面各有一句自己的必答，问法各不相同。
  四句各对着本阶段交付物：方向、计划、规格、代码各问各的。
  四句以共用十一问为源，四面合计不超过十一问；同一句问法或加问不删，判不合格。
  V2-4（包2-4）：build-code 不写目标句，理由可读；被强加目标句，判不合格。
  V2-5（包2-5）：读真实阶段审查记录，首段有一个跨包结论。
  跨包结论至少点名两个包，说明合起来用户拿到什么；只逐包罗列、没有跨包句，判切片拼，不合格。
  **本节验收分两个时点（避免与 P7–P9 形成死锁）**：
  - **T012 当场能判的**（只用到 P1–P5 与 P6 自己的产物）：V2-1 至 V2-5、V2-8、V2-10 等不依赖后续 Phase 的项。
  - **要等 P7–P9 交付才能判的**：V2-6（读取器在 P7/T019）、V2-7（同）、V2-9（派发引用复盘在 P8/T023、P9/T029）、
    V2-11（阶段成本读数在 P7/T021、P9/T031）。**这四项移到末验 T014，在 P10 之后判**，
    T012 当场只记 `deferred` 并写明等谁的哪个交付，不记 incomplete、也不判 pass。
  理由：P6/T011–T013 必须先于 P7 交付，若 V2-6/7/9/11 当场就要求读到 P7–P9 的产物，
  T012 永远验不过、P7 也永远开不了工——那是死锁，不是严格。

  V2-6（包7-8）：取一张真实 Phase 卡，按六件逐项读。
  每条验收的六件都能被 `check-phase-acceptance.mjs` 读到；只写标题或正文列字不算。
  V2-7（包7-9）：取一份只有字符串匹配或数标题的验收卡，跑读取器或按黑名单判。
  必须判失败；只改 phase-template 正文、没有真实失败样本，不算。
  V2-8（包7-10）：取一份只有产物存在、没有验收证据的 Phase 卡，按完成判据判。
  必须判未完成；只改模板文字、没有真实未完成样本，不算。
  V2-9（包7-11）：读一次真实下一次派发记录，必须引用复盘结论。
  没有真实下一次派发时记 incomplete 并写 owner；只写「未执行」照发，判不合格。
  V2-10（交接首段）：首段第一句答到了／没到／差在哪，不写 pass。
  只列已验事项，或两类原件都拿不出仍写「到了」，判不合格。
  V2-11（包7-14）：交接或收口动作留下阶段成本读数。
  活动分钟、命令数、外部等待三项可读；缺一项记未完成，只写「成本正常」不算。
- **证据是哪一份**：`quality/evidence/p6/stage-goals/goal-readback.md`
  写三份材料首部原文、行号与四阶段必答。
  `quality/evidence/p6/stage-goals/handoff-readback.md` 写交接与审查首段原文。
  `quality/evidence/p6/stage-goals/frozen-drift.md` 写冻结断言漂移记录。
  `quality/evidence/p6/stage-goals/failure-diff.md` 写改前失败清单与改后逐条 diff。
- **谁判**：`p6-stage-reader`，由 `lead` 指定，未参与 T012。
  它读上面四份原件、三份样本与三张材料，结论写 `goal-readback.md` 逐行表。
  它还逐阶段核必答问法是否各异、四面合计是否不超过十一问。
- **什么条件停手**：PRD 无真实件 → 该行记 incomplete，owner＝`lead`。
  材料首部没有目标句 → 回 `phase6-dev` 修 T012，改后重验该行。
  冻结断言漂移没写解释 → 停该行，不删断言求绿。
  改前完整失败用例清单与改后逐条 diff 缺失，或新增失败被归因吞掉 → 停该行。

根本没做：只把目标句写进模板，真实 decision-log 与 spec 首部没有；判失败。

### 验收 3：旧账逐项结账，回放先重建（包七前六行）

对应验收 14 的历史部分，只证任务 3 的结账与真实回放。

- **怎么验**：真实任务加受控反例。
  先跑 `node tools/cli/check-decision-log-chain.mjs --file specs/delivery-quality-review-20261127/decision-log.md` 读结账表与旧账链。
  先打开结账表逐项读结论、原件、owner 与恢复条件。
  再打开三份坏法反例，跑同一回放命令看是否被抓。
- **测试数据从哪来**：仓内真实历史件为主。
  旧审查原件、四份旧验收原件，以及
  `quality/evidence/p6/history/` 下 reconstructed 意图层。
  受控合成件三份由 `p6-bad-fixture-maker` 造，约十分钟。
  它不参与 T013，落 `quality/evidence/p6/history/fixtures/`。
  三份分别是删一条需求、删一条处置、降级一条验收，各带原句。
- **怎样算通过**：逐行读出下面六件事，缺一件该行记 incomplete；读回件按 `quality/evidence/p6/history/ledger.md` 的格式落盘。
  V3-1（包7-1）：四项各有结论与真实原件。
  分级接上、处置退回、方向三段 unavailable、结论联动交 T014。
  每项有具名 owner 与恢复条件。
  V3-2（包7-2）：其余缺口逐项列清单，含三职责退回与指纹驳回。
  每项附名字与恢复条件；写「以后再说」或代别人补，判不合格。
  V3-3（包7-3）：回放前有 reconstructed 意图层，重建者没参与原写作。
  原审查件未被覆盖，命中的三条都落在「意图兑现／用户可见效果」两类。
  用字段类凑满三条，判不合格。
  V3-4（包7-4）：三种坏法各被识别，有坏例、命令与被抓信号。
  只跑回放、不造反例，判不合格。
  V3-5（包7-5）：所有异源记 unavailable 后仍跑一遍，说出哪条意图没兑现。
  只写声明或没有真实运行，判不合格。
  V3-6（包7-6）：两份原有验收取并集，每条有落点或 N/A 理由。
  另立一套或漏一份，判不合格。
- **证据是哪一份**：结账表在 `quality/evidence/p6/history/ledger.md`。
  回放与命中原句在 `quality/evidence/p6/history/replay.md`。
  坏法与信号在 `quality/evidence/p6/history/counterexamples.md`。
  全挂那一跑在 `quality/evidence/p6/history/no-heterologous-run.md`。
  并集表在 `quality/evidence/p6/history/scope-union.md`。
- **谁判**：`p6-ledger-reader`，由 `lead` 指定，未参与 T013。
  它读上述五份原件与旧账原件，结论写进 `ledger.md` 逐行表。
- **什么条件停手**：旧原件不可读 → 该项记 unavailable，写原因与恢复条件。
  三种坏法只有回放 → V3-4 记 incomplete，回 `phase6-dev` 补反例。
  重建者参与过原写作 → 重造重建层，不沿用。
  把空发现当无问题、只认单一结论词 → 停该行，换读者重判。

根本没做：只把旧账列成四项结论，没有原件与 owner；判失败。

### 验收 4：逐行核内容，末验不按编号挂点（包七第七、十二、十三行与全部行）

对应验收 14 的最终部分，只证任务 4 的末验与交付。
本 Phase 不自判全 AC，只聚合前序首判并补必要未闭环 case。
末验逐条判每条需求的意图兑现，不看编号挂上了几个。

- **怎么验**：真实任务加盲判负控。
  先跑 `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-review-20261127/phases/P6-parallel-goals-and-closeout.md` 读逐卡档位。
  最终读者打开全部 25 行包表，逐行并排读需求原文、意图原文与实现正文原句。
  再打开 P1–P10 每张卡，逐卡读验收节、证据与首判，给每卡一档。
  再拿两份假件盲判：一份只有编号与链接，一份正文抄需求但不兑现。
- **测试数据从哪来**：仓内真实件为主。
  `decision-log.md` 25 行包表的全部需求行，按表实读，不抽样。
  `spec.md` Appendix A 的十八条验收、各 Phase 卡与实现文件当前正文。
  受控合成件两份由 `p6-bad-fixture-maker` 造，约五分钟。
  它不参与 T014，也不写本卡，落
  `quality/evidence/p6/final-acceptance/fixtures/`。
  第一份抄一条真实需求的编号与链接、正文留空；第二份正文抄需求句但不兑现。
  对照表 `controls/control-key.md` 由 `lead` 保管，读者判完才对。
- **怎样算通过**：`ac-readback.md` 25 行包表逐行，一行写十列。
  P1–P10 每张卡各有档位与证据，写在 `phase-readback.md`；缺一张卡记 incomplete。
  十列是包号、行号、需求原文、意图原文、实现位置、判它的验收、
  正文原句、档位、证据指针、缺口 owner。
  V4-1（包7-7）：每行读得到实现正文原句，编号出现不算覆盖。
  V4-2：25 行包表逐行有自己的档位与证据。
  其中必须读得出四件事，缺一件该行记 incomplete。
  第一件是包表位置，写成 `decision-log.md#p7` 第 7 行这种可回读形式。
  第二件是实现正文原句，逐字摘录，读者据它能复述这条需求在做什么。
  第三件是意图兑现结论：正文原句读出来，并且兑现包表右列那句意图。
  第四件是档位与证据行号，写成 `ac-readback.md:<行号>` 这种具体行。
  只有编号、链接、目录或「已覆盖」字样，正文读不出对应内容，判没做。
  有方案、有验收、有 Phase 但意图没兑现，也判没做。
  缺意图行或意图格空着，记 incomplete，owner＝P1 写主，不代补。
  V4-3：附录 A 十八条 AC 各有现成档位与具名证据；新增四条 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 还各读 P7–P10 首判、正反例与原始证据。删掉一条新增 AC 的档位、其余证据齐备仍判通过 → V4-3 失败。
  not_required、exit 0 或汇总字段不能替代逐条读回。
  V4-4：三类具体反例各造一份受控坏件，由 `p6-bad-fixture-maker` 造。
  独立读者逐份判失败；`p6-control-counter` 清点三份都在且判 fail。
  只落日志未发聊天、含未解释黑话或内部编号、用指标代判据各一份。
  读者没发现任一份，负控失败；不数卡片、不统计黑话、不设比例或计数门。
  三类是方案卡只落日志未发聊天、卡片含未解释黑话或内部编号、
  验收用指标类限制代替可读判据。
  不数卡片张数、不统计黑话数量、不设比例或计数门。
  V4-5：来源双向覆盖、R 链八项另节、final-report 与 handoff 可读。
  缺原件、外部失败或真实效果未观察，保留对应档位与恢复条件。
  V4-7（包7-12）：答复原文、证据路径等字段出现占位符形态，判未取得。
  `{ans}`、`<待填>`、空栏、`TODO` 一律判未取得，写提供者，不许当已取得。
  V4-8（包7-13）：Phase 卡「怎么验收」有机器消费者。
  `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-review-20261127/phases/P6-parallel-goals-and-closeout.md` 读六件。
  退出 0 且每条六件齐才算过；复制一份删掉一个标签，同命令必须退出 1 并点名缺哪件。
  P7/T019 未交或命令不存在 → 记 incomplete，owner=P7，不以人读替代。
  V4-9（包7-15）：门禁查到未留痕、未取得或 unavailable 必须退非零。
  核 P7 交付的 `tools/cli/check-stage-steps.mjs`：这些状态一律非零，只有全部步骤有留痕才 0。
  用任务一 145 次十二步 unavailable 的输入跑：P7 改前 0、改后非零。
  全留痕输入退 0；只改输出不改退出码，判不合格。
  P7 未交或仍退 0 → 记 incomplete，owner=P7。
  V4-10（P6-行11）：P1 每类机制产物写成某个动作的必需输入。
  逐条读 P1 产物，能指到「哪个动作必须读它」；只列产物名或目录，判没接上。
  V4-6：两份假件混进25 行输入，读者不知道哪两行。
  第一份只有编号与链接、正文为空；第二份正文抄需求句但不兑现。
  两份都必须记 fail；记 pass、covered 或有正文，负控失败。
  `p6-control-counter` 独立清点两份假件都在且判 fail，不读读者自述。
  记 pass、covered 或有正文，负控失败，末验整条不得判通过。
根本没做：只把 AC 汇总成一张表，没有逐行正文原句；判失败。

- **证据是哪一份**：`quality/evidence/p6/final-acceptance/ac-readback.md`
  25 行包表逐行，写包表位置、正文原句、档位与证据行号。
  消费者读回在 `quality/evidence/p6/final-acceptance/consumer-readback.md`。
  负控样件在 `quality/evidence/p6/final-acceptance/fixtures/`，控制键在 `controls/`。
  对照表在 `quality/evidence/p6/final-acceptance/controls/control-key.md`。
  每卡证据逐卡写进 `phase-readback.md`；缺卡记 incomplete。
  结论逐行引 `ac-readback.md:<行号>`，不接受整份文件或目录。
- **谁判**：`p6-final-reader`，由 `lead` 指定。
  它未参与 T011–T014 与 P1–P10 实现；P7–P10 实现者不能当判者。
  只读包表、实现正文、
  `ac-readback.md`、负控样件与 Appendix A。
  V4-6 另由 `p6-control-counter` 独立清点两份假件都在且判 fail。
  `p6-acceptance-filler` 只填表，不判表；`p6-final-reader` 只判表，不填表。
  两者不同上下文，填表人不是判表人。
  结论写进 `ac-readback.md` 对应行与 final-report。
- **什么条件停手**：缺意图 → 记 incomplete 并写 owner，不代补。
  任一份假件被判 pass 或 covered → 换读者重判，仍不合格则末验不得判通过。
  `ac-readback.md` 某行只有编号没有原句 → 回 T014 重做该行。
  任一卡缺档位或证据 → 停该卡，记 incomplete，回该卡 owner。
  P7/T019 读取器或 P7 步骤门未交 → 该行记 incomplete，owner=P7。
  拿 grep 计数、退出码或文件存在当结论 → 该行作废重判。


## 本 Phase 服务哪些需求与意图？

本卡承接包二 5 行、包七 15 行、包十二 5 行的意图，共 25 行。
行分母：三张包表左列数据行，机械导出 25 行（包二 5 + 包七 15 + 包十二 5）。
包数：4 张包表（包二、包七、包十二、包十五）。
P6 直接判 25 行（包二 5 + 包七 15 + 包十二 5）；包十五 15 行另表，P6 只核证据。
来源链分母：R-001 至 R-067，只用于逐 R 穿行，不混进行分母。
AC 分母：18 条，只用于 AC 表。
末验按行分母 25 判；其它分母只作各自检查，不互相替代。
包七第 8 至 11 行由 T012 承接：8 至 10 落 phase-template，11 落 stage-handoff 复盘消费。
需求原句与意图翻译逐字抄 `decision-log.md` 三张包表，不改写、不缩写。
编号按包表行序；判法与判者写在「这一 Phase 怎么验收？」，本节不重复。
意图正本只在决策日志包条目表，本卡不复制第三份。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | Task / 验收 |
| --- | --- | --- | --- | --- |
| 包2-1 | 决策日志、规格、PRD 的最开头各写一句本阶段目标 | `decision-log.md#p2` | 让每个阶段有一个能判真假的终点，而不是一串产物清单 | T012 / V2-1 |
| 包2-2 | 阶段审查的第一段对着这句目标给结论 | `decision-log.md#p2` | 目标写在材料里没人看等于没有；审查是唯一每阶段都会读全文的角色 | T012 / V2-2 |
| 包2-3 | 四个阶段各有一组自己的必答问题 | `decision-log.md#p2` | 四阶段交到你手上的东西不同（一次点头／一份能开工的计划／一段真实行为／一份能复述的说明），问法必须跟着走 | T012 / V2-3 |
| 包2-4 | build-code 不写目标句，只对着全部验收与真实入口行为 | `decision-log.md#p2` | 它的目标是前面所有目标的总和；另写一句会变成空话，还会让人以为它是独立一阶段 | T012 / V2-4 |
| 包2-5 | 阶段审查一次看整阶段，不分包、不分任务地逐块审 | `decision-log.md#p2` | 阶段审查要回答的是「整个阶段过完你拿到什么」；拆成一包一包审，只能得到一堆「这块看起来可以」，而没人回答「合起来是不是你要的」 | T012 / V2-5 |
| 包7-1 | 补上上一轮没接的四项：分级接线、处置读取、方向三段、结论与验收联动 | `decision-log.md#p7` | 旧账不清，新账会被同一个窟窿漏掉 | T013 / V3-1 |
| 包7-2 | 其余缺口列清单退回原负责人，附名字和恢复条件 | `decision-log.md#p7` | 不接管别人的活，也不假装没有；写清谁补、什么条件能补 | T013 / V3-2 |
| 包7-3 | 用历史坏例回放，证明新口径能抓到当时漏掉的问题；但回放语料要先补一层「意图重建」 | `decision-log.md#p7` | 历史那批审查件里没有意图、没有阶段目标、没有对账位。直接拿它们喂新口径，新口径会退化成旧口径，抓到的还是旧类问题；「三条已知漏项」也很容易被字段类凑满（旧件里字段类占 17.7%，最好凑）。所以先由没参与原写作的人按原话重建意图（标 reconstructed，不算回改原件），并要求命中的三条必须落在「意图兑现／用户可见效果」两类。 | T013 / V3-3 |
| 包7-4 | 造三个反例：删一条需求、删一条处置、降级一条验收 | `decision-log.md#p7` | 回放证明「能抓住旧的」，反例证明「换个坏法还能抓住」 | T013 / V3-4 |
| 包7-5 | 在把所有异源记为不可用的条件下跑一遍 | `decision-log.md#p7` | 这是「脱离外部通道仍然够用」唯一可验证的证据，不能靠声明 | T013 / V3-5 |
| 包7-6 | 范围取两份原有验收的并集，不自己另立一套 | `decision-log.md#p7` | 不重复发明判据，也不漏掉原来已经确认的要求 | T013 / V3-6 |
| 包7-7 | 覆盖核对要核内容，不只核编号挂点 | `decision-log.md#p7` | 编号挂上但正文没写，等于没做；只核编号会把这种情形记成全覆盖。 | T014 / V4-1 |
| 包7-8 | 每个 Phase 的验收必须写清六件：怎么验（真实任务／页面／命令／红绿）、测试数据从哪来、怎样算通过（具体输出或截图）、证据文件是哪一份、谁判、什么条件停手 | `decision-log.md#p7` | 只写「验收通过」四个字，验收就由子代理自己定标准，质量没法保证 | T012 / V2-6 |
| 包7-9 | 收口门禁不得用「文件里有这句话」「数了几个标题」当通过判据 | `decision-log.md#p7` | 任务五就是把验收压成了字符串匹配，退出 0 但什么都没验 | T012 / V2-7 |
| 包7-10 | Phase 完成的判据是「验收证据能证明六件流程走完并全部通过」，不是「产物文件存在」 | `decision-log.md#p7` | 产物存在不能证明流程走过；没有证据就是没验 | T012 / V2-8 |
| 包7-11 | 阶段复盘与单元复盘要成为交接与下一次派发的必需输入，不接受「没写就记未执行照发」 | `decision-log.md#p7` | 复盘在任务四、任务五都是 0 到 3 次；现在交接明写「不作 reflection 的消费者」，不做也没拦 | T012 / V2-9 |
| 包7-12 | 阶段验收的结论不得靠占位符充当：答复原文、证据路径这类字段必须是真实取到的内容，取不到写未取得与提供者 | `decision-log.md#p7` | 任务二把 {ans} 当成用户答复，还写「已逐包确认」；占位符一出现，整份基线就不可信 | T014 / V4-7 |
| 包7-13 | Phase 卡的「怎么验收」必须有机器消费者，不能只靠人自觉去读 | `decision-log.md#p7` | 任务三查过：runtime/ 与 tools/ 里没有任何代码读这一节；写了六件也没人执行 | T014 / V4-8 |
| 包7-14 | 每个阶段收口必须留下成本读数，没留不算收口完成 | `decision-log.md#p7` | 任务五的阶段成本计量是 0 次，main-agent-cost.md 根本不存在，而结算照样过了 | T012 / V2-11 |
| 包7-15 | 门禁查到步骤状态为未留痕、未取得或 unavailable 时，退出码必须非零；只有全部步骤有留痕才允许退 0 | `decision-log.md#p7` | 任务一的步骤门跑了 145 次，输出写着十二步全 unavailable，退出码 0；查出来不拦等于没查 | T014 / V4-9 |
| 包12-1 | 拆包时每个包声明写集（要改哪些文件） | `decision-log.md#p12` | 不列出来，就无法判断哪些包能一起做；只能保守地一个一个来，慢的不是活多，是等。 | T011 / V1-1 |
| 包12-2 | 写集不重叠的包同时做，上限三个 | `decision-log.md#p12` | 一个包 82–124 分钟，十一个包串行就是两天。并行不需要更多总工作量，只需要不在等待里空转。 | T011 / V1-2 |
| 包12-3 | 真有依赖的（后一个要读前一个的产出）排成先后，其余一律并行 | `decision-log.md#p12` | 依赖只看「读不读它的产出」，不看「看起来是否相关」。后者会把整个任务串成一条链。 | T011 / V1-3 |
| 包12-4 | 落盘那一步串行，其余全部并行 | `decision-log.md#p12` | 这一轮三个包各自写各自的目录，唯一交汇点在最后写决策日志——那是排队一瞬间，不是等待一小时。 | T011 / V1-4 |
| 包12-5 | 同时进行三个包，完成一个补一个，始终保持三个在跑 | `decision-log.md#p12` | 三包并行这轮实测：122 分钟推进三包，不是三倍时间。保持三个在跑，十一个包从两天压到半天。 | T011 / V1-5 |


## 为什么现在做，依据是什么？

上一轮 P6 卡意图表只列十六行，却漏了包七新增的第七行。
更严重的是，列进表里的几行没有对应 Task 动作，只有一行判法。
用户指出「设计没基于包条目的需求、意图和收敛结果」。
本轮重做不是改措辞，是把每行接到一个 Task 和一条判意图的验收。

- **旧卡漏行**：旧卡意图表只有十六行，缺「覆盖核对要核内容」。
  旧任务 4 只按 AC 与逐 R 穿行，没有逐包表读正文内容。
  这正好是用户点名要按它判的那一行。
- **旧卡反着做**：旧任务 3 写「不建替代工作树或重建意图」。
  包七第 3 行要求先由没参与原写作的人重建意图，标 reconstructed。
  旧卡把这条明确否掉，等于关键意图没落地。
- **旧卡只写模板**：旧任务 2 写三份模板，没写本任务真实 `spec.md`。
  包二第 1 行要三份材料开头有目标句，真实规格缺一句就不算。
- **旧卡只列表不落地**：四阶段必答与整阶段审查只在意图表出现。
  旧任务 2 没有改四阶段面，也没有写「不看逐包切片」。
  包二第 3、5 行因此只有判法，没有动作。
- **旧卡缺三类证据**：旧任务 3 没有异源全挂跑、三种坏法、两份范围并集。
  包七第 4、5、6 行因此没有 Task 落地。
- **旧卡末验缺内容**：旧任务 4 读首判与 AC，不读每行实现正文。
  包七第 7 行因此无法被判。

依据是已确认的原话与决定：

- **依据**：`decision-log.md` 包二、包七、包十二当前条目与三张表。
- **依据**：`quality/evidence/decision-maker/p2/card.md` 的方案与验收。
  三份材料目标位、provider finding、交接首段、build-code 例外。
- **依据**：`quality/evidence/decision-maker/p7/card.md` 的结账与回放。
  分级接上、三职责退回、指纹驳回、处置退回、方向三段不可用。
- **依据**：`quality/evidence/decision-maker/p12/card.md` 的收敛。
  写集进边界格、只排落盘、在途一句、上限三个不变。
- **依据**：`utterances.md#U-032` 的并行要求。
- **依据**：`talk/2026-11-27-004-package-and-intent-placement.md` 的答复 3。
- **依据**：`spec.md#需求 12`、`#需求 13`、`#需求 14` 与 Appendix A。
- **依据**：归档 PRD 任务六卡与 `05-审查域.md#8` 两份原验收。

为什么这条能解决：旧卡失败在「有表无动作」和「有判法无内容」。
把每行接到 Task 与验收，末验再读正文，表就不再是装饰。
不成立的情形：只改卡面不改实现，或末验仍只核编号与 AC。
那时 25 行依旧只有名字，用户打开正文还是看不到兑现。

## 开始前读什么？

只读下列原件及其实际交回状态，不用执行者摘要替代原始来源。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- | --- | --- |
| `spec.md#Appendix A` 的验收 12、13、14 | 核判据、档位与成本 | 开工前 |
| `decision-log.md` 包二、包七、包十二条目 | 取 25 行原文与意图 | 每任务首改前 |
| `p2/card.md`、`p7/card.md`、`p12/card.md` | 取收敛后的方案与边界 | 每任务设计复核前 |
| 旧 `P6-parallel-goals-and-closeout.md` | 只作失守对照，不作依据 | 写卡前 |
| `quality/evidence/decision-maker/batch*-dispatch.md` | 取改前调度反例 | 任务 1 首改前 |
| `quality/evidence/decision-maker/p12/research.md` | 取真实派发与交回时刻 | 任务 1 验收前 |
| 三份 `make-decision-handoff.md` | 取首段不答目标的反例 | 任务 2 首改前 |
| `p7/design.md`、`p7/research.md` 与历史原件 | 固定旧账分类与回放对象 | 任务 3 首改前 |
| 归档 PRD 任务六卡与 `05-审查域.md#8` | 取两份原验收并集 | 任务 3 首改前 |
| `tests/contract/task-breakdown-wiring.test.mjs` | 核现有接线未坏 | 任务 1 验收前 |
| `tests/contract/ui-stage-build-prd.test.mjs` | 核冻结比对与漂移 | 任务 2 首改前 |
| `tests/contract/review-tier.test.mjs` | 核分级正反入口 | 任务 3 验收前 |
| `workflows/build-code/SKILL.md#最后-phase终末承接` | 复用末验与 final-report | 任务 4 开工前 |
| `docs/architecture/test-asset-governance-rules.md` | 保持独立判定与负控 | 任务 4 设计复核前 |

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主 `phase6-dev`；独立审查与测试只读。
主会话派发时把该标识绑定到真实子代理会话，不能用角色名代替身份。
首改均为既有 Markdown 方法或模板，先保留当前字节和改前坏例。

- **新增**：无新增代码；`check-phase-acceptance.mjs` 与 `check-stage-steps.mjs` 都归 P7，P6/T014 只读消费。
  执行证据只写本卡列明的任务库位置。
- **修改**：任务 1 至任务 3 下列精确路径；任务 4 不直接改生产文件。
- **禁止改动**：`CONSTITUTION.md`、全部测试文件、`runtime/review/*`。
  `docs/architecture/move-map.json`。
  `skills/unit-kernel/references/review-protocol.md`。
  其它 Phase 卡、历史审查、历史任务、`facts.jsonl` 的历史行。
  它们分别归全局作者、冻结 oracle、现有生产 owner 或历史原件。
  P6 不改写承诺、测试、生产函数或过去事实。

任务 1 修改：
`skills/task-breakdown/references/逐需求五问审查表.md`。
`skills/decision-maker/SKILL.md`。
`skills/decision-maker/templates/card.md`。
`specs/delivery-quality-review-20261127/decision-log.md`。

任务 2 修改：
`specs/delivery-quality-review-20261127/decision-log.md`。
`specs/delivery-quality-review-20261127/spec.md` 只加一行阶段目标。
`skills/decision-log/templates/decision-log-template-v2.md`。
`skills/spec-specify/templates/spec-template.md`。
`skills/spec-prd/templates/prd-template.md`。
`skills/spec-plan/templates/phase-template.md`。
`skills/wh-review/contracts/provider-protocol.md`。
`skills/wh-review/SKILL.md` 的四阶段面与整阶段句。
`skills/stage-handoff/SKILL.md`。
`workflows/build-code/SKILL.md`。

任务 3 修改：
`docs/standard-workflow.md`。
`skills/wh-review/SKILL.md` 的分级原句。
`workflows/build-code/SKILL.md` 的分级原句。
任务 3 另在任务库写结账表、回放表、反例、无-异源跑与并集表。

任务 4 的规格场景、验收表、Phase 覆盖、facts 与修复记录回写，
分别交对应原件 owner 在其授权内完成。
P6 写主不越权直写 `spec.md` 的其它行或历史 facts。
缺回写时保留具名缺口，不用 final-report 副本替代原件。

- **读集**：前五 Phase、三包表与收敛卡、原始用户答复、批次与交接、
  历史审查与分级件、两份原验收、现有函数、冻结测试和终末方法。
- **定序写主**：逐文件列前后写者，后写者在前写者交回后重读再改。
  `decision-log.md`：P1 → T011 → T012。
  `skills/decision-maker/SKILL.md`：P2 → P3 → P4 → P5 → T011。
  `skills/task-breakdown/references/逐需求五问审查表.md`：P1 → T011。
  `skills/decision-log/templates/decision-log-template-v2.md`：P1 → P5 → T012。
  `skills/wh-review/SKILL.md`：P3 T005 → T012 → T013。
  `skills/wh-review/contracts/provider-protocol.md`：P3 → T012。
  `workflows/build-code/SKILL.md`：P4 → P5 → T012 → T013。
  其余写集文件在 P6 内只由一个任务写，没有 P6 内共享。
  任务 1、2、3 的输入互不读取对方方案，可独立复核设计。
  实际落盘由同一 `phase6-dev` 串行；先后只由共享路径决定。
- **接口符号清单**：`validateReportableFindingDispositions`。
  `reviewTierFor`、`assertReviewTierRecord`、`checkBuildPrdUi`。
  `ACCEPTANCE_RESULTS`（`runtime/evidence/acceptance-evidence-validator.mjs:9`）。
  全部只读复用，签名不变。
- **合并责任**：`phase6-dev` 提交本 Phase 改动；共享冲突交主会话回原写主。
- **progress_cursor**：只读任务事实库 `facts.jsonl` 的 `phase_progress`。

## 怎么验证？

纯文档任务不伪造生产行为 RED。
它们用真实改前坏例、既有客观检查和独立人读。
每张卡的目标 RED 与 GREEN 共用一条有范围的可执行命令。
语义判读另由没参与写作的读者完成。

| 目标 | Task | 角色 | 门禁命令与预期 | 判据与证据 |
| --- | --- | --- | --- | --- |
| 并行规则与写序可读 | T011 | G-2 | `node --test tests/contract/task-breakdown-wiring.test.mjs`；既有检查预期 0 | ORACLE-P6-PARALLEL；`quality/tests/p6-parallel-wiring.output` |
| 阶段目标进材料与交接 | T012 | G-2 | `npx --no-install vitest run tests/contract/ui-stage-build-prd.test.mjs`；原红与漂移如实记 | ORACLE-P6-STAGE-GOAL；`quality/tests/p6-prd-frozen.output` |
| 旧账与回放可判 | T013 | G-2 | `npx --no-install vitest run tests/contract/review-tier.test.mjs`；既有检查预期 0 | ORACLE-P6-HISTORICAL-REPLAY；`quality/tests/p6-review-tier.output` |
| 逐行末验可读 | T014 | 人读 | 无；`check-delivery-claims` 只作辅助读数 | ORACLE-P6-FINAL-COVERAGE；`ac-readback.md` |

T011 的接线命令只证既有约束未坏，不证真实调度。
T012 的冻结检查原红不是本卡目标 RED，新增漂移要逐项归因。
T013 的三条历史命令另存原始输出，目标本来通过不伪称新 RED。
T014 的结构门禁是 `node --test tests/contract/task-breakdown-wiring.test.mjs`；末验结论仍只能人读。
辅助命令的 not_required 与 exit 0 都不作 AC 结论。

覆盖上限：整份 Phase 证据最多证当前模板、当前真实记录与已执行案例。
它不证未来所有调度，不证没有发生的真实 PRD 消费。
Task 级限制写在各自卡的「覆盖上限」。
显式不覆盖：丢失的历史代码与规格、未来任务质量、未发生的真实新派发。

失败了怎么办：失败先复现，由非实现者分诊。
修复回原 owner Task，换上下文复验，保留原失败与无关工作。
不删到测试变绿，不改断言消音，不重跑到绿。

## 下一消费者拿什么继续？

最终独立验收者从这里取四组原件、逐行表和未闭环项。
关闭读者只消费实际 final-report，不读草稿或汇总副本。

- **下游**：T014 消费 T011–T013 交回的真实记录与首判，并在 P10 之后消费 P7–P10 的 AC 首判、正反例与原始证据。
  逐行表写 `quality/evidence/p6/final-acceptance/ac-readback.md`。
  全 AC 表、三类反例读回、来源并集与 R 穿行同放该目录。
  final-report 用现有 appendRecord 保存，不覆盖旧件。
  stage-handoff 由阶段负责人按现有安全发布方法发布并读回。
- **残余/未闭环**：task-maker 真实完成记录无人提供，保持 incomplete。
  本任务没有当前 PRD，实际 PRD 消费保持 incomplete。
  真实新包派发可能不发生，效果按实际记。
  方向三段原对象丢失，记 unavailable 与恢复条件。
  异源全挂跑若无法执行，记 unavailable，不靠声明。
- **没有可交接的已核实事实时写 N/A 加理由**，不留空。

## 验收 Phase 才能做的检查

本 Phase 是末验收 Phase，覆盖 P1–P10；P7–P10 的验收证据由本 Phase 一并核。
本节计划消费原首判并补必要未闭环 case，不预填任何通过结论。

### 入口与两份就绪件是什么？

入口逐条核前序 Done、真实写入和首判原件。
缺首判或证据不可读时回对应 Phase，不在 P6 代签。
P7–P10 交回后的 T014 入口条件是四组证据包各含：对应 AC 首判、正例、反例、原始证据、未闭环项与 owner；缺一组即停该 AC，记 incomplete。T014 只在 P10 交付后跑；P7 只等 P6 的 T011–T013 供件，不等 T014。

数据就绪件是 `quality/evidence/p6/final-acceptance/data-readiness.md`。
它写明真实历史件、当前任务材料、输入提供者、来源档位与缺失。
环境就绪件是 `quality/evidence/p6/final-acceptance/environment-readiness.md`。
它写明认证 cwd、Node、真实 CLI、可用权限和外部审查实际状态。
两份各自写 status；未准备或不可读时如实记档位，不伪造环境健康。

授权边界是当前认证工作树和任务库的普通读写范围。
不写外部系统、不改权限凭据、不执行 Git 发布或不可逆清理。
终末 OCR 只走既有审查入口；凭据失效、环境不可达或外部失败即停该路径。
保留原错误，其余安全验收继续。

### 全 AC 汇总怎样逐项消费？

下表是覆盖分母与首判来源，不是执行结果。
执行时每条另写编号、一个现成档位、具名证据路径和读数。
读不到就写「还没观察＋等什么＋谁在什么步骤重跑」。

| 验收 | 首判来源 | 末验消费与必要补验 |
| --- | --- | --- | --- |
| 验收 1 | P1 原则与意图独立读回 | 读原则标题、旧错与意图变化；缺真实消费回 P1 |
| 验收 2 | P1 两类步骤路径与确认原件 | 读调研前生产、需求行与冻结漂移 |
| 验收 3 | P1 包条目接手者复述 | 读原始意图、最终决定与变更同步 |
| 验收 4 | P2 真实 dispatch 正反命令 | 读正常与坏输入、只核和覆盖保护 |
| 验收 5 | P3 合同与真实意图审查 | 读保护句、意图 finding、结果卡与修复卡 |
| 验收 6 | P3 六面真实建包与缺料变体 | 读六面正文、指令与覆盖限制 |
| 验收 7 | P3 六列表与原始来源读回 | 读实际打开来源，排除 research/design 后门 |
| 验收 8 | P4 常规、阻塞与外部失败原件 | 读同源主审、异源限制和独立测试 |
| 验收 9 | P4 步骤投影、歧义与聊天交付 | 读执行者归属与限制，不把提醒当硬身份门 |
| 验收 10 | P5 四类真实七节卡与聊天原件 | 读同形状与原样发送；缺件不补签 |
| 验收 11 | P5 原则与复发记录 | 读同一原则标题；未复发保留限制 |
| 验收 12 | P6 任务 1 真实调度与共享落盘 | 核派发、交回、在途与补位理由 |
| 验收 13 | P6 任务 2 目标、交接与漂移 | 核真实材料目标句、审查首段结论与交接首段非 pass |
| 验收 14 | P6 任务 3 旧账与全部原件 | 核旧账、回放、三种坏法、无-异源与两份并集 |
| AC-GATE-001（验收 15） | P7 T016／T019 首判 | 读门禁正例、负例与原始退出码；缺首判、缺负例或全 N/A 退 0 例外未裁决 → 该条 incomplete，回 P7 写主 |
| AC-ENFORCE-001（验收 16） | P8 T022–T028 首判 | 读十五处 consumer 的正例、负例与端到端读回；缺一条 consumer 或负控不拒绝 → 该条 incomplete，回 P8 写主 |
| AC-COST-001（验收 17） | P9 T029–T034 首判 | 读成本、复盘、执行时证据的 producer 与 P7／P8 消费回执；任一子面 blocked 或 incomplete → 该条 incomplete，回 P9 写主 |
| AC-CLOSE-001（验收 18） | P10 T035–T037 首判 | 读终末证据、四类事实、外置写入、真实使用者与风险字段的正例、负例；风险字段要读到「答复原件与风险编号绑定」的三件（同对象通过、错对象拒绝、两条风险不共用答复），只读到答复子串可读 → 该条 incomplete；缺一件或同源校验缺位 → 回 P10 写主 |

P7–P10 的 AC 首判同样读；十卡档位另表，AC 分母 18 不是卡分母。
T014 在 P10 交付后按 AC-GATE-001 → AC-ENFORCE-001 → AC-COST-001 → AC-CLOSE-001 顺序逐条判：每条先读对应 Phase 首判、正例、反例与原始证据，再给档位；缺首判、缺反例或证据不可读 → 该条 incomplete，回对应 Phase 写主，不在 P6 代签。删掉一条新增 AC 的档位、其余证据齐备时，T014 必须判 incomplete，不得判覆盖完整。

来源反向核对从当前有效原始需求到决定、FR、AC、Phase、Task 和 oracle。
反向再查每个 Task 有授权来源；编号出现不算覆盖。
撤销、延期和未决项保持原义，不为凑闭合改成额外事实。

### 逐行正文怎样核对？

这是本 Phase 与旧卡最大的不同，也是包七第七行的落地。
最终验收者打开 25 行包表，逐行读需求与意图。
再打开该行落在的 Task、Phase 或实现正文，读实际写了什么。

每行写十项：包号、行号、需求原文、意图原文、实现位置、判它的验收、
正文原句、档位、证据指针、缺口 owner。
正文原句必须来自实现处，不能用自己的复述代替。
只有编号、链接、目录或「已覆盖」字样，没有正文，算没做。
缺意图行或意图格空着，记 incomplete，owner＝P1 写主。
有方案、有验收、有 Phase 但正文没兑现该意图，不算兑现。
这张表不按行数、比例或零值判，只逐行判。

另放两份假件：一份只有编号与链接、正文为空；一份正文抄需求句但不兑现。
它由 `p6-bad-fixture-maker` 造，放在任务证据区，不写进真实材料。
`p6-final-reader` 不知道哪两行是假件，必须把两份都判没做。
判成 pass 或 covered，说明这条判法是弱接线，末验不得判通过。

### 执行事实、效果和复验怎样记录？

每条实际执行记 argv、cwd、执行者、exit、signal、timeout 与原始输出。
机器报告写 runner 和真实版本。
refs 只指实际产生的 execution_record、machine_report、trace、coverage、
mutation、contract_check、red_original 或 negative_control。
不为字段齐而制造文件。

效果评测只报告实际观察：并行记录写出时间与在途事实。
阶段目标由独立接手者复读；旧账由真实历史件支撑。
没有改前可比条件就不算收益；观察波动未知时记 inconclusive。
不设置提速比例、覆盖阈值、测试数量或固定循环下限。

复验者与修复者必须是不同上下文。
失败转通过与原通过用例分别列明，只跑受影响的最小集合。
首次失败后重跑通过的波动性记 flaky，结论记 inconclusive。
修复者自述、末验汇总或同一上下文的「复看」都不算独立复验。

本卡没有计划中的验收或测试增删改，测试变更请求写无。
若确需改冻结断言、判据或评分，立即停该路径。
提交旧断言、新断言、理由、此前 RED 与独立审查，不能顺手改绿。

失败由非实现者先复现和分诊，记录 Defect ID、描述、可复现性、
Version detected、Severity、Priority 与初始 Pending。
关闭时写 Closed by、Date closed、Change reference、Test reference
和 Closure Notes；不修或延期必须写理由与真实风险承接人。
修复回原 owner Phase/Task，换上下文复验，再回写五项原件。

最终报告写评估与局限、计划偏差、未充分测试特性、未解决事件、
残留风险和签核对象；缺事实写具体缺口，不写空话。
不用授权文本验证授权文本，不删 case、不改断言、不重跑到绿。
不把 incomplete、unavailable、missing、unverified 写成 pass。
判定必须有显式通过元素，不能由「没有失败」推导。

## 每张任务卡怎么写？

四张卡各交一个可观察结果，连续实现与核对步骤留在各自卡内。
本 Phase 接续 P5 末号 T010，依次使用 T011、T012、T013、T014。
索引行由 `lead` 另派的索引作者整合，本卡不写索引、不内嵌摘要。

### 任务 1：让依赖、写集与补位在派发记录中可见

为什么做：主会话要等整批才补位，共享写集又被误当派发依赖。
三份批次记录都没有在途者与补位理由，对应包十二五行与验收 12。
为什么这条能解决：派发时写集只能猜，把写集降为落盘序。
依赖判据改成读产出，独立包才不会因猜测被串行。
在途与补位理由让空位变成必须解释的事实。
不成立的情形：主会话仍整批交回才补位，或把写集重新当派发闸。
那时等待不会变短，记录也仍看不出空位。
交付什么：独立包能并行设计，读产出包排先后，共享文件串行落盘。
每次派出与交回可读时刻、在途包和补位理由。
包条目能读到写集与前写者、后写者。
不做什么：不加调度脚本、机器字段、写集校验或提速指标，不改测试。
前置：P1 当前日志、P5 交回的 decision-maker 当前段、三份真实批次记录、
各包设计原件的边界格，以及包八 owner 的「收敛后」条目结构。
怎么做：首改 `逐需求五问审查表.md` 的依赖条。
再补 decision-maker 并行规则与卡模板边界格。
逐条补齐包条目写集，最后按真实包条目收窄日志重复清单。
怎么验收：跑既有接线检查；独立复核者判一次真实依赖、并行和串行落盘。
并读真实派发、交回记录与包条目写集。
证据：保存接线输出、调度观察、包边界、包条目写集和共享文件读回。
它们不证明百分比提速或未来所有调度。
下游（含何时停）：任务 4 读取真实调度原件。
没有真实新调度时停效果通过结论，保替代检查与 incomplete。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T011
- **来源 / FR / AC**：U-032；FR-PARALLEL-001；AC-PARALLEL-001。
  兑现包十二第 1 至 5 行；后包只有读取前包产出才排依赖。
  写集只定落盘序；派发时刻、交回时刻、在途与补位理由必须可读。
  不承诺提速比例。
- **输入**：P1 当前决策日志与包条目。
  P5 交回的 decision-maker 当前段。
  三份批次原件及真实卡头与回传。
  各包设计原件的「边界」格，作为写集来源。
  主会话提供每次实际派发与接收时点。
- **文件 / 符号**：`skills/task-breakdown/references/逐需求五问审查表.md`；
  `skills/decision-maker/SKILL.md`；
  `skills/decision-maker/templates/card.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`。
  非代码文件，符号不适用。
- **动作**：先在需求级依赖条后加「包间先后只看后包是否读前包产出」。
  保留「需求验收要等另一需求先落地」的原规则。
  再写按依赖补位、派出时在途与补位理由。
  边界格第一句写真实写集和前后写者。
  包条目逐条在「收敛后」一截补写集与前写者、后写者。
  包三、包五两条各写同一文件且互指。
  包八补结构必须在 P6 落盘前完成。
  届时仍未补，由 P6 写主重读 P1 最新卡后一次写入。
  不能两个写者口头补同一文件。
  其余包条目同法补齐；写集取各包边界格并与批次记录交叉核对。
  冲突时以包设计为准并记差异。
  某包缺边界原件时记具名缺口，交原包 owner。
  先补齐包条目并回读，再删 §8 重复清单，次序不得倒置。
  删清单时排除内核审查角色条一行，该行留给 T012 标注。
  决策日志包十二正文仍教「拆包时列写集」的句子要更正。
  拆包保留粗写集；收敛后收窄到文件并补前后写者；写集只排落盘，不作派发闸。
  同次更正四处旧事实与两例假依赖，不改用户确认过的需求行。
  按至少四个包的真实时间线复核 V1-5；只有三个包记 incomplete，不写成补位已发生。
- **输出 / 失败**：新派发记录能复核在途与补位。
  共享落盘保留双方改动。
  包条目能读到写集与前写者、后写者，包三与包五互指一致。
  包十二正文仍教按写集派发、需求级依赖原句被删、
  包条目未补齐就删 §8、把内核审查角色条一行也删掉、
  写集凭记忆重建、只抄汇总清单、缺交回时刻或补位理由，均为失败。
- **边界 / 禁止改动**：不改 `dispatch.mjs`、步骤 JSON、测试、其它 Phase、
  历史批次与卡头。它们分别是前序接口、冻结事实或历史原件。
- **依赖**：P1、P5
- **测试层级 / 技能**：步骤与技能合同、独立人读；主技能 backend-testing。
  接线命令只证既有约束未坏；真实调度证明消费者效果。
  浏览器、服务、迁移不适用，因为本卡只改方法与记录。
- **场景 / 夹具或服务**：本任务为纯文档 G-2，文档无新增运行行为。
  只改 Markdown 方法、模板与记录，不改 runtime 或执行逻辑。
  正例为读产出依赖、独立设计和共享文件串行。
  反例为按猜测写集阻塞、整批归零才补、共享内容丢一方。
  不创建生产调度器或临时服务；真实记录由主会话在事件发生时提供。
- **RED/GREEN 门禁命令**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **预期退出码**：RED 目标失败时 nonzero（非零，退出 1）；GREEN 时 0；本卡纯文档不执行 RED，客观检查预期 0；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-P6-PARALLEL；无目标 RED（纯文档 G-2）。
  目标断言是独立复核者能从真实记录识别依赖、在途、补位与写序。
  当前三份批次记录只写派发和写集，缺在途包与补位理由，按该断言判失败。
- **RED 证据**：N/A — 纯文档任务，文档无新增运行行为；风险为误把接线命令通过当成意图兑现。
- **GREEN 判定器**：ORACLE-P6-PARALLEL；同一观察协议下，独立复核者能从真实记录判断依赖、在途与补位。
  客观替代为独立逐步文档审查重放 node tools/cli/run-checks.mjs 的真实读回且判定步骤可复放按猜测写集拦独立包不成立。
  反向行为是按写集拦派发、共享落盘丢一方、在途与理由缺席。
- **证据**：`quality/tests/p6-parallel-wiring.output`。
  `quality/evidence/p6/parallel/dispatch-observation.md`。
  `quality/evidence/p6/parallel/landing-readback.md`。
  含包条目写集摘录与 §8 删除前后回读。
  当前均 unavailable — 设计未执行；测试变更请求：none。
- **覆盖上限**：只证实际发生的调度、共享写入与收敛后的包条目写集。
  包条目写集只在收敛后可读，不据此回推拆包期判据。
  无真实新包时只证规则和改前反例，不证速度改善。
- **停止 / 恢复**：P1/P5 当前件未交、包条目写集未齐、
  某一包缺边界原件、「收敛后」结构未立、或需新增字段或改测试时，
  停对应路径，回主会话、原写主、包八 owner 或原包 owner 补当前原件。
  保批次旧件与失败，不凭记忆重建顺序。
  P6 落盘前包八仍未补结构时，只由 P6 写主重读 P1 最新卡后一次写入。
- **完成**：前置（不作完成条件）：接线命令有真实 cwd、argv、exit 与原输出。
  完成条件（只写效果）：独立复核者沿真实记录识别依赖、在途、补位与写序。
  包条目「收敛后」写集与前写者、后写者可读。
  包三与包五互指一致；共享文件保留双方应有改动。
  §8 已收窄但仍保留内核审查角色条一行。
  真实调度未发生记 incomplete。

### 任务 2：让阶段目标进入真实材料、四阶段必答与交接

为什么做：三份材料模板缺统一目标位，真实 `spec.md` 也缺。
四阶段面没有一句必答目标，阶段审查还可能被拆成逐包切片。
真实交接首段只列已验事项，审查者又只能交 findings。
这对应包二五行与验收 13。
为什么这条能解决：目标写在材料开头，交接首段必须回答。
接手者才有可对照的锚，阶段审查第一段也给出目标结论。
四阶段必答取自共用十一问，问法各不相同，合计不超过十一问。
四阶段各答本阶段交付物，整阶段审查才回答合起来是不是你要的。
每阶段至多加一条阶段专属；加一条就删一条，写明删哪条。
不成立的情形：目标写成产物清单、两类依据都拿不出仍写「到了」。
四阶段共用一套问法，或阶段审查仍按包切片。
交付什么：两份真实材料与三份模板开头写可观察阶段目标。
四阶段面各有一句自己的必答；阶段审查声明看整阶段。
阶段审查第一段给目标结论，不是 finding；没到时缺口另写 finding。
交接首段回答目标且不是 pass。
build-code 例外有理由；冻结漂移可定位。
不做什么：不改 findings schema、冻结断言、当前 spec 的其它行。
不改历史 PRD 或历史交接，不新增可核对字段。
前置：P1 提供原则与日志来源，P3 交回审查合同四个阶段面。
P5 交回日志模板和 build-code 当前字节。
真实阶段材料与交接由对应阶段 owner 提供。
怎么做：首改日志模板入口，再改真实 decision-log。
随后给真实 `spec.md` 加一行阶段目标，再改 spec 与 PRD 模板。
在 provider-protocol 写审查第一段结论与 finding 的分工判据。
在 P3 交回的四个阶段面各补一句自己的必答，并写整阶段句。
四句问法各异、取自共用十一问，四面合计不超过十一问。
在 stage-handoff 写首段义务，最后在 build-code 补例外理由并记漂移。
怎么验收：跑冻结 PRD 检查并保原红或漂移。
独立接手者按目标找结果原件，并复读交接首段与四阶段面。
证据：模板与真实材料读回、交接读回、真实 finding、
冻结原测试输出和漂移记录。
没有真实 PRD 时不能把模板样例当实际消费。
下游（含何时停）：任务 4 读取三份目标、四阶段面与交接原件。
目标空话、审查输出非法或断言被改时回 `phase6-dev`，停对应效果结论。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T012
- **来源 / FR / AC**：U-008、U-013、U-017、U-018。
  FR-STAGE-001；AC-STAGE-001。
  兑现包二第 1 至 5 行、包七第 8 至 11 与 14 行。三份材料开头写目标。
  四阶段各有一组自己的必答，问法各异，合计不超过十一问。
  阶段审查看整阶段。
  交接首段答到了没有且不是 pass；build-code 不另写目标。
  断言不改。
- **输入**：P1 当前日志来源、P3 当前审查合同与四个阶段面。
  P3 在 wh-review 写的共用十一问与「审查结论的第一句」规则。
  P5 交回的日志模板与 build-code 当前字节。
  三份真实 handoff；当前 spec 目标句与冻结测试。
  T011 落盘后重读真实 decision-log，仅因共享写序。
  阶段 owner 在交接产生时提供目标与结果原件。
- **文件 / 符号**：`specs/delivery-quality-review-20261127/decision-log.md`；
  `specs/delivery-quality-review-20261127/spec.md`；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `skills/spec-specify/templates/spec-template.md`；
  `skills/spec-prd/templates/prd-template.md`；
  `skills/wh-review/contracts/provider-protocol.md`；
  `skills/wh-review/SKILL.md`；
  `skills/stage-handoff/SKILL.md`；
  `workflows/build-code/SKILL.md`；
  `skills/spec-plan/templates/phase-template.md`。
  非代码文件，符号不适用。
- **动作**：日志模板在「这是什么任务」第一条写本阶段目标。
  并写明它与整任务「一句话目标」的区别。
  T011 落盘后重读真实 decision-log，在同一条加入当前阶段目标：
  「用户能按需求行确认意图与验收，并追回对应原话。」
  同次在决策日志包九、包十、包十一各加一句取代说明。
  保留原句作历史，不直接改原始需求行。
  包九旧「三实例」指 R1 与常规四实例、阻塞五实例的预算。
  包十旧「指针＋哈希＋意图」指标题指针规则，不再写哈希。
  包十一旧「两轮／上限四次」指 R1。
  同次在决策日志 §8 的内核审查角色条加标注：
  「本轮不改，包级写集收窄；R1/R2 已覆盖本次口径」。
  原行保留作历史，不擅自改 R8。
  spec 模板在头部元信息后、首个正文节前写目标。
  真实 `spec.md` 只在同一位置加一行，不改产品承诺与 AC。
  PRD 模板在头部状态引用块首行写目标。
  不写到写作标准块之前。
  阶段审查第一段写目标达成判断：到了／没到／差在哪、谁吃亏，不是 finding。
  该段由审查记录作者（主审）写；provider 只交 findings。
  该段由审查记录作者（主审）写在记录正文首段；provider 只交 findings，两者分开。
  该段沿用 P3 的「审查结论的第一句」规则，不另立第二套。
  目标没到时缺口另写一条 finding；目标到了不必造 finding。
  不要求 verdict 或 summary 字段，只要求第一段结论可读。
  四阶段必答从共用十一问里选：每句问本阶段交付物，问法各不相同。
  每阶段至多加一条阶段专属；四面合计不超过十一问。
  加一条必答就删一条，并写明删的是哪一条。
  原拟在四个面各加的那句同一句话「本阶段目标到了没有、差在哪」改为删除。
  本轮四面各一句，四句都取自十一问，未加阶段专属。
  make-decision 问方向对不对：确认的方向兑现你要的结果没有、差在哪？
  build-plan 问计划可不可执行：陌生人只读卡能否找到首读符号与首改路径？
  build-prd 问规格清不清：每条结果用户可见没有、排除项能否复述？
  build-code 问代码真不真：真实入口行为与承诺一致没有、证据是不是当前？
  再写一句「阶段审查一次看整阶段，不按包或任务切片」。
  读一份真实阶段审查记录，首段必须有一个跨包结论；只逐包罗列判切片。
  交接首段允许 finding 或目标句加结果原句。
  两类都拿不出就不写「到了」，并写明本段不是 pass。
  build-code 写例外理由。
  在 phase-template 落四节：本 Phase 服务哪些需求与意图（四列）、
  一条验收必须写哪六件、哪些答案一律不算通过、Phase 完成的判据。
  三份样本由 `p6-bad-fixture-maker` 造，来源是任务五真实失败样本。
  样本落 `quality/evidence/p6/stage-goals/samples/`；`p6-stage-reader` 逐份判失败或未完成。
  四节标题逐字用 `## 本 Phase 服务哪些需求与意图？`、
  `### 一条验收必须写哪六件？`、`### 哪些答案一律不算通过？`、
  `### Phase 完成的判据是什么？`。
  在 stage-handoff 首段义务后加：交接必须引用本次复盘结论。
  下一次派发必须读该复盘；只写「未执行」照发，判不合格。
  在收口动作后加：阶段成本读数写活动分钟、命令数、外部等待。
  缺一项记未完成；只写「成本正常」不算。
- **输出 / 失败**：独立接手者能按目标找结果，并读到审查首段结论。
  真实 decision-log 或真实 spec 首条仍不是阶段目标，失败。
  目标写成产物清单、四阶段共用一套问法、阶段审查仍按包切片，失败。
  四面合计超过十一问、加问不删，或首段只列 finding 不答目标，也失败。
  两类原件都拿不出仍写「到了」、首段当 pass、build-code 被强加目标，
  或冻结断言变化，均失败。
  包九、包十、包十一缺取代说明，或直接改了原始需求行，也失败。
  phase-template 四节缺失、只写标题，或三份样本没判失败，失败。
  交接或下一次派发不引用复盘、只写「未执行」照发，也失败。
  交接缺阶段成本读数，或只写「成本正常」，也失败。
  §8 审查角色条未标注、该行被删、或擅自改了 R8，也失败。
- **边界 / 禁止改动**：不改 `ui-stage-build-prd.test.mjs`、findings schema、
  `stage-materials.json`、历史材料和历史交接。
  不改 `spec.md` 的产品承诺、AC 或场景，只加一行阶段目标。
  它们各有冻结或原 owner。
- **依赖**：P1、P3、P5
- **测试层级 / 技能**：步骤与技能合同、独立人读、冻结漂移。
  主技能 backend-testing；机械检查只辅助，语义由人读。
  浏览器、服务、迁移不适用，因为本卡只改方法与模板。
- **场景 / 夹具或服务**：本任务为纯文档 G-2，文档无新增运行行为。
  只改 Markdown 方法、模板与记录，不改 runtime 或执行逻辑。
  正例是目标指向谁用哪份原件做什么。
  反例是「产出 PRD 并通过审查」。
  另一反例把空 findings 当目标达到。
  四阶段共用一句问法、审查首段缺席或写成 finding，也算反例。
  PRD 无真实新消费时明确 incomplete。
- **RED/GREEN 门禁命令**：`node tools/cli/verify-structure.mjs`
- **预期退出码**：RED 目标失败时 nonzero（非零，退出 1）；GREEN 时 0；本卡纯文档不执行 RED，客观检查预期 0；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-P6-STAGE-GOAL；无目标 RED（纯文档 G-2）。
  目标断言是独立接手者能按目标句找到原件并读出交接首段结论。
  当前三份真实 handoff 首段不回答阶段目标，按该断言判失败。
- **RED 证据**：N/A — 纯文档任务，文档无新增运行行为；风险为误把模板存在当成目标进入交接。
- **GREEN 判定器**：ORACLE-P6-STAGE-GOAL；同一观察协议下，独立接手者能判目标是否被原件支持。
  客观替代为独立逐步文档审查重放 node tools/cli/run-checks.mjs 的真实读回且判定步骤可复放首段只列 finding 不成立。
  反向行为是空话目标、首段冒 pass、四阶段共用一句问法、逐包切片。
- **证据**：`quality/tests/p6-prd-frozen.output`。
  `quality/evidence/p6/stage-goals/goal-readback.md`。
  `quality/evidence/p6/stage-goals/handoff-readback.md`。
  `quality/evidence/p6/stage-goals/frozen-drift.md`。
  `quality/evidence/p6/stage-goals/failure-diff.md`。
  `quality/evidence/p6/stage-goals/samples/`。
  当前均 unavailable — 设计未执行。
  测试变更请求：none，任何断言修改另走 TCR 与独立审查。
- **覆盖上限**：只证当前模板、真实材料、四阶段面与真实交接。
  本任务无新真实 PRD 时不证 PRD 实际效果。
  不证未来阶段都遵守，不证目标语义永远无争议。
- **停止 / 恢复**：共享模板未交、目标无法指原件、冻结断言字节变化、
  四阶段面缺一句必答、四面合计超十一问，或交接首段缺目标答案时停该路径。
  回 `phase6-dev` 或对应阶段 owner，保原测试输出、原交接与新增漂移。
- **完成**：前置（不作完成条件）：冻结检查与 drift 有真实原件。
  完成条件（只写效果）：独立接手者按目标找到结果并读交接首段。
  真实 decision-log 与 spec 首条是目标句。
  四阶段面各有自己的必答，问法各异、合计不超过十一问，整阶段句可读。
  阶段审查第一段给目标结论且不是 finding；findings 形状合法。
  build-code 例外可读、断言未改。
  包九、包十、包十一三处旧口径都有取代说明，原需求行未改。
  phase-template 四节可读；三份样本各判失败或未完成；交接与下一次派发都引用复盘结论。
  交接有活动分钟、命令数、外部等待三项成本读数。
  §8 审查角色条有「本轮不改」标注，R8 未动。
  真实 PRD 或阶段消费未发生部分记 incomplete。

### 任务 3：让旧账各有结论，回放先重建并补三类证据

为什么做：上一轮的分级、职责、指纹、处置、方向结构和验收联动状态不同。
旧卡把「不重建意图」写成边界，正好与包七回放行相反。
旧卡也没有异源全挂跑、三种坏法、两份范围并集。
这对应包七前六行与验收 14 的历史部分。
为什么这条能解决：旧账失败多半是规则在、没人按它读。
把核对对象换成分级证据件，把处置缺口写成覆盖缺口。
读者才能分清接上、退回、驳回与不可用。
回放先重建意图，才不会拿无意图旧件喂新口径。
三种坏法证明换个坏法还能抓住；全异源跑证明不依赖外部通道。
两份并集保证不另立判据，也不漏原要求。
不成立的情形：把既有函数被调用报缺项当新命中。
把重建意图当原件，或只认单一结论词。
只跑回放不造反例，靠声明说异源够用。
交付什么：每项旧账有接上、退回或驳回结论、真实原件、owner 与恢复条件。
职责与链接可回放，处置记覆盖缺口，方向三段记 unavailable。
回放有 reconstructed 意图层，命中只认两类。
三种坏法各被抓；全异源跑仍有一条具体意图发现。
两份原验收并集成表，每条有落点或 N/A 理由。
不做什么：不实现指纹、不加身份字段、不扩审查 schema。
不改历史记录或生产函数，不把重建件冒原件。
前置：P3/P4 交回 wh-review 当前段，P5 交回 build-code 当前字节。
P7 卡、调研、设计及其指向的真实历史原件只读提供。
另读归档 PRD 任务六卡与 `05-审查域.md#8`。
怎么做：先写四项结账表与退回清单。
再替换三份正文的分级核对对象，补三身份读法与收口三句。
随后重建意图、跑历史回放、造三种坏法、跑全异源、并两份范围。
怎么验收：跑既有 review-tier 检查与三条历史命令。
独立验收者识别四类负控与三种坏法，并复核每项结账。
证据：真实历史记录、命令原输出、结账表、回放表、反例表、
无-异源记录与并集表。
回放不能证明旧代码行为或普遍质量提升。
下游（含何时停）：任务 4 读取结账、回放、反例、无-异源与并集。
原件不可读只停对应案例，退回原任务 owner，不用重建件继续冒验。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T013
- **来源 / FR / AC**：U-001、U-003、U-018、U-022、U-030。
  FR-ACCEPT-001；AC-ACCEPT-001。
  兑现包七第 1 至 6 行。每项旧账必须有明确去向。
  覆盖缺口不算新命中，重建不冒历史原件，缺件保留恢复责任。
- **输入**：P3/P4 当前 wh-review 正文、P5 当前 build-code 字节。
  P7 三份原件；PaperBuilder T05 三轮记录与 reviewer 字符串。
  真实分级 note、input、check.output；p2 review-tier 记录。
  T005 交回的结果卡、修复卡与发送记录。
  归档 PRD 任务六卡；`05-审查域.md#8` 的十三项原验收。
  原任务 owner 提供仍可取得的历史原件。
- **文件 / 符号**：`skills/wh-review/SKILL.md`；
  `docs/standard-workflow.md`；
  `workflows/build-code/SKILL.md`。
  非代码文件，符号不适用。
  只读符号 reviewTierFor、assertReviewTierRecord、
  validateReportableFindingDispositions；签名不变。
- **动作**：先写结账表：四项主账与两项其它缺口。
  四项主账是分级接上、处置退回、方向三段 unavailable、
  结论联动交任务 4。
  两项其它缺口是三职责退回、指纹驳回。
  每项写结论、原件、具名 owner 与恢复条件。
  其余缺口逐项列退回清单，写谁补、什么条件能补。
  三份既有正文各有一句旧核对对象，字面并不相同，必须逐份替换。
  `skills/wh-review/SKILL.md` 原句：
  「复杂任务的每 Phase 审查在普通记录正文写执行者、来源、三维读数，
  并用 `assertReviewTierRecord` 核对。」
  `docs/standard-workflow.md` 原句：
  「选择与记录复用 `runtime/review/review-policy.mjs` 的
  `reviewTierFor`、`assertReviewTierRecord`，」
  `workflows/build-code/SKILL.md` 原句：
  「审查记录正文用 `assertReviewTierRecord` 核执行者、来源与三维读数；」
  三处都改成「用分级证据件核：输入 JSON＋实算输出＋断言通过」。
  保留符号引用；改后逐份回读，旧句不再指向审查记录。
  不能只改一处就称已替换。
  同次保留 T005 已在 `skills/wh-review/SKILL.md#输出和失败边界`
  定义的两张人读卡与发送、读回要求；换核对对象不删两卡。
  由 `p6-card-reader`（未参与 P3/P6 写卡）独立读回两卡与发送记录。
  记录写 `quality/evidence/p6/history/result-repair-card-readback.md`。
  随后补「谁裁决、谁关闭；同一人写未分离」，不写第四份处置实现。
  在既有收口说明补沿用编号、换空间写新旧对应和三条人读问题。
  再重建意图：由没参与原写作的人按原话写一层意图。
  每行标 `reconstructed`，不覆盖原审查件，不算回改原件。
  回放五份 reviewer 字符串与三份 P3 记录，报出职责与链接两处真命中。
  命中必须落在「意图兑现／用户可见效果」两类；字段类命中不计。
  三条已知漏项逐条对应到这两类，不用字段类凑满。
  造三种坏法：删一条需求、删一条处置、降级一条验收。
  三种都跑新读法，记录坏例、命令与被抓信号。
  跑全异源：把所有异源来源记为 unavailable，写清原因。
  再用同源对抗在真实材料上跑一遍，必须有一条具体意图发现。
  只写「异源不可用仍够用」不算；没有真实运行记 unavailable 与 owner。
  最后并两份范围：读归档 PRD 任务六卡四组验收与 `05-审查域.md#8` 十三项。
  逐项写来源、原词、当前落点、证据与 owner；不适用写 N/A 加理由。
  不新增第二套判据。
- **输出 / 失败**：分级接上、三职责与处置退回、指纹驳回、
  方向三段 unavailable、结论联动交任务 4。
  每项有原件、owner 与恢复条件。
  职责与链接由真实记录暴露；处置只作覆盖缺口。
  三种坏法各被抓；全异源跑有具体意图发现；并集表两份都在。
  把缺处置当新能力、把同源自述当独立、把重建当原件，均失败。
  三份正文任一原文仍指审查记录、或只替换一处，也失败。
  T005 两张卡或其发送、读回要求被删，也失败。
  只跑回放不造反例、靠声明说异源够用、并集漏一份或自创判据，也失败。
- **边界 / 禁止改动**：不改历史 JSON、`facts.jsonl`、`review-policy.mjs`、
  `stage-review-disposition.mjs`、move-map、schema、测试和其它 Phase。
  它们只作历史证据、现有 oracle 或归原 owner。
  不实现指纹，不加身份字段，不扩审查记录 schema。
- **依赖**：P3、P4、P5
- **测试层级 / 技能**：审查业务旅程、历史回放、独立人读。
  主技能 backend-testing；现有函数给客观读数，语义分类由独立验收者判。
  浏览器、服务、迁移不适用；既有外部审查不新增调用入口。
- **场景 / 夹具或服务**：本任务为纯文档 G-2，文档无新增运行行为。
  只改 Markdown 方法、模板与记录，不改 runtime 或执行逻辑。
  正例为真实分级记录、职责与链接命中。
  处置只作覆盖缺口；方向原对象丢失为 unavailable。
  负控是只认 verdict、只按 id、空发现当无问题、同源自述独立。
  三种坏法用副本或受控改动，原件不动，副本标受控并放任务证据区。
  全异源跑用真实同源对抗，不建生产调度器或替代工作树。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/review-tier.test.mjs`
- **预期退出码**：RED 目标失败时 nonzero（非零，退出 1）；GREEN 时 0；本卡纯文档不执行 RED，客观检查预期 0；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-P6-HISTORICAL-REPLAY；无目标 RED（纯文档 G-2）。
  目标断言是独立验收者能把处置覆盖缺口与职责、链接真命中分开。
  当前旧口径问不出职责连接和编号空间变化，按该断言判失败。
- **RED 证据**：N/A — 纯文档任务，文档无新增运行行为；风险为误把回放跑过当成旧账已清。
- **GREEN 判定器**：ORACLE-P6-HISTORICAL-REPLAY；同一观察协议下，独立验收者能区分命中、覆盖缺口与不可用。
  客观替代为独立逐步文档审查重放 node tools/cli/run-checks.mjs 的真实读回且判定步骤可复放处置覆盖缺口算命中不成立。
  反向行为是四类负控、三种坏法、全异源跑与并集漏项。
- **证据**：`quality/tests/p6-review-tier.output`。
  `quality/tests/p6-tier-replay.output`。
  `quality/tests/p6-disposition-replay.output`。
  `quality/tests/p6-id-space-replay.output`。
  `quality/evidence/p6/history/replay.md`、`ledger.md`。
  `quality/evidence/p6/history/counterexamples.md`。
  `quality/evidence/p6/history/no-heterologous-run.md`。
  `quality/evidence/p6/history/scope-union.md`。
  `quality/evidence/p6/history/result-repair-card-readback.md`。
  当前均 unavailable — 设计未执行；测试变更请求：none。
- **覆盖上限**：只证实际读取的历史样本与现有函数行为。
  本卡只核三份正文，写集外同类句不在本卡写集，不冒称已统一。
  两卡读回只证仍在且可读，不证真实发送已发生；未发生记 incomplete。
  不证丢失代码或规格、另一个审查者必得同结论或跨任务普遍效果。
- **停止 / 恢复**：历史件不可读、函数签名不符、分类与原件冲突、
  或需要新增字段或 schema 时停对应项。
  回原任务 owner 或登记 owner，保原错误和现有记录。
  不以重建、换执行者或改断言恢复。
  全异源跑无法执行时记 unavailable 与恢复条件，不靠声明补。
- **完成**：前置（不作完成条件）：针对性检查与三条历史命令有真实捕获。
  完成条件（只写效果）：独立验收者确认每项旧账都有原件、去向与恢复责任。
  职责与链接问题由真实记录暴露；处置覆盖缺口和方向 unavailable 被分清。
  重建层标 reconstructed 且未覆盖原件；命中只落两类。
  三种坏法各被抓；全异源跑有具体意图发现；两份并集各有落点。
  结论词漂移、编号语义翻转、空发现冒通过、同源自述独立均被识别。
  T005 两张卡与发送、读回要求仍在，`p6-card-reader` 读回可读。
  未执行部分记 incomplete，原对象不存在记 unavailable。

### 任务 4：让末验逐行核意图兑现与正文内容

为什么做：前序各 Phase 可能有未执行、外部失败或真实效果未发生。
旧末验只读首判与 AC，不读每行实现正文。
包七新增的覆盖核内容行因此无法被判。
用户要求末验逐条核每条需求的意图兑现。
为什么这条能解决：逐行表把需求、意图、实现正文、验收和档位放在一起。
只有正文写出该意图，才判兑现。
编号挂上但正文没写，直接判没做。
前序未执行或外部失败也保留档位，不被汇总洗成通过。
不成立的情形：把 not_required 或 exit 0 当结论。
缺首判仍写通过，或用 final-report 副本替代原件。
只读 AC 与汇总，不打开每行实现正文。
交付什么：25 行包表逐行档位与证据、全 AC 逐条档位与原件。
来源双向覆盖、必要补验、三类具体反例读回。
不可变 final-report 和用户明确要求的交接路径。
不做什么：不全量重跑、不替前序首判、不改 AC 或测试。
不执行未授权 Git 或清理。
前置：前五 Phase 与本 Phase 前三卡的真实交回。
两份就绪件和终末方法；25 行包表与三张重点包表。
怎么做：首写数据就绪件，再写环境就绪件。
逐包表逐行读需求、意图与实现正文，填正文原句与档位。
逐 AC 读首判并只补必要案例，另按 R 逐条穿行。
最后判三类具体反例，独立终末读者复核。
主会话保存 final-report，阶段 owner 发布交接。
怎么验收：交付声明命令和验收对象检查只作辅助。
独立终末读者按逐行表与全 AC 表逐条打开首判位置并读原始证据。
缺首判就列清单；not_required 或 exit 0 不作末验结论。
证据：就绪件、逐行表、逐 AC 原件、执行捕获、final-report 与 handoff。
缺一项保留对应档位和恢复责任。
下游（含何时停）：关闭读者只消费实际 final-report。
缺首判、证据矛盾或独立复核未回时停通过结论，回对应 owner 修复。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T014
- **来源 / FR / AC**：U-001 至 U-038 中当前有效来源。
  R-001 至 R-067 的当前承接与排除（来源链分母，不混进行分母）。
  FR-ACCEPT-001；AC-ACCEPT-001。
  兑现包七第 7、12、13、15 行，并逐行复判包二、包七、包十二全部行。
  另核 P7–P10 四张卡的验收证据；包 15 的第 9 至 11 行归 P9、第 13 至 15 行归 P10。
  末验任务号固定为 T014；十卡证据都由 T014 核，不用 T035–T038。
  末验覆盖 Appendix A 全部验收，消费首判并补必要未闭环 case。
  AC-ACCEPT-001 另有已批准补充：U-010、U-018、U-034、U-035。
  原件 `quality/evidence/build-plan/coverage-ac-approval.md`。
- **输入**：前五 Phase 与 T011–T013 的首判、证据和限制。
  当前 decision-log、spec、实际 Phase、索引、两份就绪件。
  真实命令环境与任务身份。
  P5 的 task-maker 真实完成记录当前无人提供；缺失保持 incomplete。
- **文件 / 符号**：`quality/evidence/p6/final-acceptance/ac-readback.md`；
  `quality/evidence/p6/final-acceptance/data-readiness.md`；
  `quality/evidence/p6/final-acceptance/environment-readiness.md`；
  `quality/evidence/p6/final-acceptance/consumer-readback.md`；
  `tools/cli/check-phase-acceptance.mjs`（P7/T019 交付，只读）；
  `tools/cli/check-stage-steps.mjs`（P7 交付，只读）。
  非代码文件，符号不适用；只读符号 ACCEPTANCE_RESULTS，现有 appendRecord 与 stage-handoff 发布方法。
- **动作**：先核入口与两份就绪件。
  再以 `spec.md#Appendix A` 当前正文导出预期 AC 集合（当前十八条），逐条建行；集合少于附录或删一条仍判通过时失败。
  再打开全部包表与十张 Phase 证据，逐行建表：包号、行号、需求原文、意图原文、
  实现位置、判它的验收、正文原句、档位、证据指针、缺口 owner。
  正文原句从实现处抄回，不用自己的复述代替。
  只读编号、链接、目录或「已覆盖」字样，判没做。
  全部行输入里混两份假件；读者不知道哪两行，不给路径与编号提示。
  按同一判法逐行判；`p6-control-counter` 另核两份假件都在且判 fail。
  控制键只在 `lead` 手里，读后才对照；输入集不含 `controls/`。
  另核占位符：`{ans}`、`<待填>`、空栏、`TODO` 一律判未取得并写提供者。
  读 P7/T019 交付的 `tools/cli/check-phase-acceptance.mjs`，不新建它。
  读取器未交 → 该行记 incomplete，owner=P7，不以人读替代。
  跑 `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-review-20261127/phases/P6-parallel-goals-and-closeout.md`。
  六件齐才过；复制一份删一个标签，同命令必须退出 1 并点名缺件。
  读 P7 交付的 `tools/cli/check-stage-steps.mjs`，不新建、不改它。
  用任务一 145 次十二步 unavailable 的输入跑：P7 改后必须非零；全留痕输入退 0。
  P7 未交或仍退 0 → 记 incomplete，owner=P7。
  只改输出不改退出码，判 P7 没做到，记 incomplete 回 P7。
  逐条读 P1 每类机制产物，确认写成某个动作的必需输入；只列产物名判没接上。
  逐卡给档位：P1–P10，每卡一档一证据；缺一张卡记 incomplete。
  末验另核 P7–P10 四张卡：P7 门禁语义、P8 执行强制、P9 成本复盘、P10 合同收口。
  包 15 的第 9 至 11 行的生产归 P9，P6 只读其证据。
  包 15 第 12 行的承接归 P8/T027（消费 P7/T019 交付的读取器）。
  本卡自有的同义需求是包七第 13 行，P6/T014 只读两者。
  末验链：P7/T019 产读取器 → P8/T027、T028 消费 → P6/T014 末验只读。
  包 15 的第 13 至 15 行归 P10。
  这四张卡的验收证据缺一件，该卡记 incomplete，不在 P6 代签。
  再按全 AC 表逐条消费首判，只补未闭环案例。
  P7–P10 交回后，按 AC-GATE-001 → AC-ENFORCE-001 → AC-COST-001 → AC-CLOSE-001 顺序逐条读首判、正例、反例与原始证据，各给一个档位；缺首判、缺反例或证据不可读时记 incomplete 并回对应 Phase 写主，不在 P6 代签。
  另做一条负控：删掉一条新增 AC 的档位、其余证据齐备，T014 必须判 incomplete，不得判覆盖完整。
  做来源双向覆盖和 finding 处置核对。
  再判三类具体反例：三类坏件由 `p6-bad-fixture-maker` 造。
  方案卡只落日志未发聊天。
  卡片含未解释黑话、内部编号或层号。
  验收用指标类限制代替可读判据。
  三类由独立读者判失败，不数卡片、不统计黑话、不设比例或零值门。
  另起 R 链一节，按 R 逐条穿行八项，不混进 25 行：原话、完整意图、真实确认、同包方案、
  唯一原件指针、AC、Phase/Task、首判。
  缺项记对应 incomplete 与 owner，写同一 `ac-readback.md`，不新建账本。
  再读两份范围并集的落点与旧账回放。
  最后由独立终末读者复核；主会话保存 final-report。
  阶段 owner 按用户原话发布并读回 stage-handoff。
- **输出 / 失败**：每行有需求、意图、正文原句、档位与证据。
  每条 AC 有现成档位、证据和读数或恢复说明。
  四条新增 AC 各有 P7–P10 首判、正反例、原始证据与档位；删掉一条新增 AC 的档位仍判覆盖完整时失败。
  P7–P10 四张卡各有验收证据与档位；缺件记 incomplete。
  三类具体反例被判失败；两份并集有落点；R 链八项另节可读。
  缺首判、缺原件、只读汇总冒端到端、外部失败漂白，均失败。
  编号挂上但正文没写、有方案有验收有 Phase 但意图没兑现，也失败。
  三类具体反例未判失败、或改成数卡片或统计黑话的指标门，也失败。
  R 链穿行缺项未记 incomplete 或 owner、用汇总替代逐条读回，也失败。
  首判全缺而 `check-delivery-claims` 报 not_required、exit 0 时，
  必须识别为辅助命令覆盖不足，不得据此产生 RED 或 GREEN。
- **边界 / 禁止改动**：不改产品承诺、冻结测试、历史 facts、公共 runtime。
  不改其它 Phase 或 Git、权限状态。
  原 owner 未授权回写时只交回具名请求与缺口。
- **依赖**：P1、P2、P3、P4、P5、T011、T012、T013。
- **末验时点**：P7–P10 的首判与证据是 T014 在 P10 之后的读取输入，不是本卡的 blocked_by 边；
  P7 只等 T011–T013 供件，不等 T014。
- **测试层级 / 技能**：全部已声明适用面、独立人读、历史回放与最终验收。
  主技能 backend-testing；末验只补必要未闭环面。
  浏览器、服务、迁移继续按各自真实改动判不适用或缺口。
- **场景 / 夹具或服务**：本任务核 Markdown 材料与记录，读取 P7/T019 交付的最小读取器。
  读取器只读 Phase 卡，不改 runtime 或执行逻辑。
  真实当前任务与历史原件是读取对象。
  正例是每行正文原句可读、每条 AC 回指首判与证据。
  反例是缺首判、只有 exit 0、not_required 被读成无要求、
  空 findings 冒通过、真实 PRD 或派发未发生却写效果达成。
  三类具体反例见上。
  两份假件由 `p6-bad-fixture-maker` 造，混进25 行输入，读者盲判。
  正例是两份都记 fail；反例是记 pass、covered 或有正文。
  验收对象 context 由当前真实来源生成，缺来源不伪造。
  临时输入由现有 Node owner 同进程创建、消费并在 finally 回收。
- **RED/GREEN 门禁命令**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **预期退出码**：RED 目标失败时 nonzero（非零，退出 1）；GREEN 时 0；本卡纯文档不执行 RED，客观检查预期 0；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-P6-FINAL-COVERAGE；无目标 RED（纯文档 G-2）。
  目标断言是独立终末读者逐行读正文时，只有编号没有正文的行必须判没做。
  任一行只有编号没有正文、任一 AC 缺首判，按该断言判失败。
- **RED 证据**：N/A — 本卡有最小读取器，但无行为 RED；客观检查是读取器命令；风险为误把 AC 汇总当成逐行兑现。
- **GREEN 判定器**：ORACLE-P6-FINAL-COVERAGE；独立读者对 25 行包表逐行读到需求、意图、实现正文、验收与档位。
  客观替代为独立逐步文档审查重放 node tools/cli/run-checks.mjs 的真实读回且判定步骤可复放只有编号没有正文判覆盖不成立。
  反向行为是缺首判、三类反例漏判、负控判 pass。
- **证据**：`quality/tests/p6-delivery-claims.output`。
  `quality/tests/p6-acceptance-object.output`。
  `quality/tests/p6-acceptance-six.output`。
  `quality/evidence/p6/final-acceptance/ac-readback.md`。
  `quality/evidence/p6/final-acceptance/data-readiness.md`。
  `quality/evidence/p6/final-acceptance/environment-readiness.md`。
  `quality/evidence/p6/final-acceptance/consumer-readback.md`。
  `quality/evidence/p6/final-acceptance/phase-readback.md`。
  `quality/tests/p6-stage-steps-replay.output`。
  `quality/evidence/p6/final-acceptance/fixtures/`。
  `quality/evidence/p6/final-acceptance/controls/control-key.md`。
  计划原件未产生时保持 unavailable。
  final-report 与 handoff 用实际返回路径。
- **覆盖上限**：只证当前真实材料、已执行案例与独立复核范围。
  逐行表只证当前可读原件，不证意图质量或未来任务。
  不证未发生的真实消费、丢失历史对象或未来任务质量。
- **停止 / 恢复**：前序实施供件缺失、索引行缺失或与卡写集不符、
  任一 AC 无首判、任一行无实现正文、证据冲突、独立读者未回、
  或需改 AC 或测试时停对应结论。
  回原 Phase/Task 或材料 owner，保原失败和无关工作。
  恢复后定向复验。
- **完成**：前置（不作完成条件）：交付声明、验收对象和必要补验有真实捕获。
  完成条件（只写效果）：独立终末读者逐行复读 25 行包表的正文原句与档位。
  缺意图行或无正文的行有对应 incomplete 与 owner。
  全 AC 十八条逐条有档位与原件；四条新增 AC 各读 P7–P10 首判、正反例与原始证据，删掉一条新增 AC 的档位时不得判覆盖完整。
  两份并集与旧账回放有落点；R 链八项穿行另节可读。
  两份假件都被判 fail／没做，读者写出缺在哪。
  占位符形态被判未取得并写提供者；机器读取器在 P6 卡退出 0，删标签副本退出 1 并点名。
  核 P7 的步骤门：十二步 unavailable 输入退非零，全留痕输入退 0。
  P1 每类机制产物能指到必需它的动作；只列产物名不算接上。
  P7–P10 四张卡的验收证据都已核；读取器由 P7/T019 交付，P6 只消费。
  P1–P10 每张卡都有档位与证据；缺卡记 incomplete。
  任一份被判 pass 或 covered，完成条件不成立。
  final-report 不可变可读，用户要求的 handoff 实际发布并读回。
  未执行或不可用项不得以汇总写成 pass。

## 派发预算

本次写卡由 `p6-redesign` 一份新上下文完成调研、候选、收敛和落卡。
主会话另派未参与写作者的判卡、首卡回读和异源审查。
执行者不自审冒独立结论。

- **各次派发做什么**：执行者写 research、Phase 卡和自评。
  判卡者核目标、验法、反例和写集。
  回读者只沿卡内指针答首卡六项。
  异源审查者独立读同一卡与原文，不读前两路结论。
  `lead` 另派 `p6-bad-fixture-maker` 造两份假件。
  它不参与 T014，也不写 P6 卡；只写任务证据区的假件与控制键。
- **哪一段与谁并行**：P6 设计与其它 Phase 设计只在不读对方产出时并行。
  本 Phase 四个交付面的设计可独立复核，实施落盘由 `phase6-dev` 串行。
  任务 4 必须读取全部上游，不能为了并行提前做最终结论。
- **超过预算写理由**：本卡多一次负控造件派发。
  理由是没有坏件，末验的「正文没写」判法永远红不了。
  这次派发只写任务证据区，不改真实材料，不增字段或脚本。
  其它新增仍由原派发者写原因、代价与批准来源。
- **审查轮次**：本卡不定义产品轮次；写卡审查只沿 phase-maker 当前合同。
- **回读不属于派发预算**：首卡回读、真实消费者读回和终末独立复核均保留原件。
  不与判卡合并，也不由作者代答。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`
- **写入集**：`phases/index.md#execution-index` 的 P6 行。
  路径集只由该行声明，本卡不复写、不内嵌摘要或哈希。
  本卡与索引行不绑哈希，按标题与路径指认。
  索引行由 `lead` 另派的索引作者维护。
  判卡时已有 P6 行；本卡再变时由索引作者同批重算并回读。
- **依赖**：P1、P2、P3、P4、P5。
  前三交付卡只依赖实际读取的前序供件。
  末验另读本 Phase 三卡交回。
- **末验时点**：P7 只等本卡的 T011–T013 供件；T014 等 P7–P10 首判后在 P10 之后执行，
  不是任何 Phase 的 blocked_by 边，也不是 P7–P10 的前置。
- **消费者**：**P7、P8、P9、P10**（T014 末验在 P10 之后运行，只读它们的交付；这不是依赖边）；最终独立验收者与用户
- **gate_cmd**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **oracle**：ORACLE-P6-FINAL-COVERAGE
- **evidence_path**：planned:quality/evidence/p6/final-acceptance/ac-readback.md；
  生成者=p6-final-reader；生成时点=T014 末验读回后
- **STOP**：前序原件未交、索引行缺失或与卡写集不符、共享写主不一致。
  冻结断言被改、历史原件被重建冒用、真实消费未发生却写效果。
  任一行只有编号没有正文、任一 AC 缺首判却写通过时，
  保原失败并回对应 owner。
- **覆盖 AC**：AC-INTENT-001、AC-INTENT-002、AC-RECORD-001、
  AC-DISPATCH-001、AC-REVIEW-001、AC-REVIEW-002、AC-REVIEW-003、
  AC-REVIEW-004、AC-ROLE-001、AC-SUMMARY-001、AC-REFLECT-001、
  AC-PARALLEL-001、AC-STAGE-001、AC-ACCEPT-001、
  **AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001**（P7–P10 的四条，末验一并核）
  共十八条：前十四条里十一条是末验引用、三条自己承接（验收 12／13／14）；后四条是末验引用。
- **Done**：前置（不作完成条件）：Phase gate、冻结漂移、历史回放和
  必要末验命令有真实 cwd、argv、exit 与原输出，索引与编号可解析。
  完成条件（只写效果）：独立终末读者逐行读 25 行包表的正文原句与档位。
  缺意图行或无正文的行有 incomplete 与 owner。
  每条 AC 有现成档位、首判证据、读数与未观察限制。
  并行记录含派发、交回、在途、补位；阶段交接首段答目标且不是 pass。
  阶段审查第一段给目标结论，不是 finding；四阶段必答问法各异。
  旧账各有去向；回放、三种坏法、无-异源与两份并集可读。
  三类具体反例由独立读者判失败，未改成计数或指标门。
  两份假件负控都被判没做；任一份判 pass 或 covered 则 Done 不成立。
  R 链八项穿行另节可读、缺项有 incomplete 与 owner，未新建账本。
  final-report 与用户要求的 handoff 均可读。
  当前设计未执行，不预填 pass。
  语义未执行记 incomplete；外部原对象不存在记 unavailable 并给 owner。


