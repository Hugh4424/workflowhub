<a id="phase-P6"></a>

# Phase P6 — 规格作者按一处标准交完整 spec，四设计小节都有实质

本文件写给这一 Phase 的实施者、独立审查者与下游接手者。
读完要能说清三处正文各改哪一段、改完谁在哪一刻真用一次、用不成停在哪一步。
本卡只改两份方法正文与术语表四条引用，不新增文件、不改模板与读取器。
改完以后，规格作者只读一处标准；同一份 spec 里有产品正文与四设计小节。
Phase 作者只取全局结论；术语表四行各跳到一个能打开的节。
全局唯一判据见[规格验收六](../spec.md#验收-6唯一标准能交完整spec)，本文件只写自己的增量。
本卡是设计卡：读数都有真实取法，回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

规格方法与计划方法现在都讲全局设计，作者得在两家正文之间猜。
spec-specify 的合同按主题横切，中英混排；四设计小节只有模板示例，没有唯一实质标准。
spec-plan 又独立承诺「写全局实现设计」，同一件事因此有两份正文。
不修的后果：作者把四个标题填满就当交完，实施者拿不到真实接口与失败判据；
下游读者要回旧家猜内容，或把空骨架当成实质。

- **结果**：`spec-specify 作者` 照一处标准交出完整 spec，四设计小节有实质且逐条回真实源；
  `spec-plan 作者` 在同一 spec 上补已核全局设计，再写独立 Phase，不另立第二套判据；
  术语表四行各指到真实、可打开的节。
- **非目标**：不改模板、读取器、终链与阶段材料 schema；不改轻档两文件与同输入内部结果；
  不启动旧包六第二趟删节；不替 P7 重排 Phase 写法、不替 P8 做材料兼容。
- **与其它 Phase 的区别**：P3 交共用内核与四支最小消费；P7 交阶段卡写法与全文重排；
  P8 交旧新读器兼容；P10 交普通规格链。本卡只把规格这一侧的唯一写法与四条术语引用写清。
- **依据**：[工作包三](../decision-log.md#工作包-3设计能力各归一家)的最终决定 D-1 与 D-5
  （用户 seq592 第 5 条，N-005）；[工作包十一](../decision-log.md#工作包-11产物技能重写)
  的最终决定 D-1 至 D-8（用户 seq753、seq1808，N-010）。
  意图原句见任务根 `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 第 28、44 行。

命中六条产品原则，逐条说理由：「意图只有一个正本」——意图回原包正本，不另建确认
总表；「必须逐字进设计」——需求原句与意图逐字承接转译件；「不许假绿、根本没做」——
用完整产物与缺源坏例，不以结构通过冒效果；「分母唯一、混合判据拆开」——不替材料
读取兼容或普通全链判完成；「不补录、规则不是配额」——不预写通过、不补造旧调用；
「改一处通篇核、承认接不上」——旧同义正文全查，未产实物如实留缺口。

### 三个候选，为什么只接第一个？

候选二（主文件只导航、另放全局设计手册）与候选三（按四种产品表面各写一套）都否决：
前者新增附件承接四设计小节写法，额外跳转会藏必需动作、无独立消费者，代价是多一份要
同步的附件正文，改一处要核两处；后者首次写规格仍要跨处拼顺序、同一标准被拆成四份，
代价是四条表面各留一份判据，漂移时四份都要重读。
选中在现方法内补唯一实质标准：只改两份方法正文与四条引用，保模板、reader 与阶段职责，
可逐 hunk 回滚并复用现 author-review-dispatch；选中这条的代价是保住 P3 与后续前写者
字节、逐处核两锚，并多出四次回放与四个独立判者的组织成本。

## 本 Phase 服务哪些需求与意图？

本表逐字取 `decision-log.md` 第 51、56 行需求原句列（第二列），并逐字抄 `spec.md`
需求 15、20 两节四槽。
意图翻译逐字取转译件同号行（第 28、44 行）；四槽只省同位语，事实不省。不建第二张
意图总表：意图正本仍在决策日志与转译原件。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-005 | spec 怎么写只在 spec-specify 一处 | `decision-log.md#工作包-3设计能力各归一家`（第 51 行）；需求 15；转译件第 28 行 | spec 设计只有一个家 | `spec-specify 作者`｜要把已确认方向写成完整 spec 时｜`skills/spec-specify/SKILL.md` 与 `specs/delivery-quality-routing-cost-20261130/decision-log.md`｜同一份 spec 里有产品正文与四设计小节，Phase 作者只取全局结论写局部增量｜不写 Phase 增量、不改模板与 reader | T001 |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md#工作包-11产物技能重写`（第 56 行）；需求 20；转译件第 44 行 | 现在 14 份核心技能是按「机器能检查」写的，agent 把字段填满就交差，每次执行丢三落四，然后靠事后检查补；真问题是技能没告诉 agent「这一步做完长什么样、做错了会看到什么」；要把这 14 份按「读者读完能照着走完」重写，每一步有完成状态和失败信号，再用两个子代理分别跑旧版和新版对比，确认新版不再跳步、不再靠猜，然后直接替换旧文件，不并存。 | `独立方法读者`｜技能改写完成、要判它能不能照着做完时｜改前与改后两份 `SKILL.md` 全文，以及同一份真实输入｜两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上；行数与关键词只作读数｜不判产品方向、不改需求；方向变化归原决定人 | T001/T002 |

不承接：N-006、N-007、N-012 归 P3 与后续规格家；N-013 统一提速归各单元卡；
N-014 输出三件归后续卡。N-010 原句 14 份核心技能，本卡按读者可执行标准重写的只有
`skills/spec-specify/SKILL.md` 一份；`skills/spec-plan/SKILL.md` 本卡只做 N-005 的归口窄改
（删它自带的全局设计承诺与写法清单、改指同一标准），该文件的 N-010 全文读者可执行重写
归 P7，见「下一消费者拿什么继续？」。其余归 P1—P5、P8、P9、P13、P14、P16—P18。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：每个机制、节与指针都能指到 N-005、N-010 或工作包三
   D-1、D-5 与工作包十一 D-1 至 D-8 的某一项；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」答得出带编号的具体
   损失才保留，答不出就删；「更稳」「更清楚」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用。
   四设计小节字面在 `skills/spec-specify/templates/spec-template.md`；唯一 Appendix A
   与 FR/AC 域格式在 `skills/spec-specify/SKILL.md`；阶段产物合同在
   `runtime/stage/stage-content-contracts.mjs` 的 `validatePostPhaseContract` 与
   `canonicalDesignHeading`。缺四个实质节、中文动作顺序、四条术语真实引用与
   spec-plan 收旧承诺。不能复用：模板只给四设计小节标题与形状，不给完成判据；
   spec-plan 承诺与 spec-specify 合同是两份正文，改一处另一处仍是旧义。
4. **明令禁止的形态**：为跑通工具增设字段；为让检查器读到而新增 schema 与中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 四个实质节与旧归口收敛 | N-005（工作包三 D-1、D-5） | 删后作者仍要在两家正文之间猜全局设计 | 保留 |
| 中文动作顺序、冻结句与逐句保全 | N-010（工作包十一 D-5、D-6） | 删后读者跨节猜，英文冻结句与条件被削弱 | 保留 |
| 术语表四条改真实节名 | N-010（工作包十一配套；六处行号引用中本卡四条） | 删后术语表指向旧行号，读者跳不到真实节 | 保留 |
| spec-plan 收旧承诺、只指同一标准 | N-005（D-1）、N-010（D-6 指针收敛） | 删后同一标准留两份正文，改一处另一处仍是旧义 | 保留 |
| 同输入完整试写、两版作者与独立原答 | N-010 原 seq1808；AC-ROUTE-006 | 删后只能看标题与退出码，空骨架也能过 | 保留 |
| 新模板、新读取器、新 schema、新门、第二套判据 | 无当前消费者；现模板、reader 与 author-review-dispatch 已等价承接 | 只为工具方便，删掉不损原需 | 不建 |

F5 不加新门；F8 复用现单一方法；F10 不为散文建评分器；F11 不建第二进度或许可。

## 这一 Phase 交出什么？

一句话：规格作者只读一处标准就能交完整 spec，四设计小节有实质、四个实质节有判据；
术语表四行与计划方法都指同一处，不再有第二份全局写法。
为什么能解决：同一写作顺序内给完成形态与失败信号，再用同输入试写观察是否仍回旧家猜。

- **本 Phase 结果**：三处正文。`skills/spec-specify/SKILL.md` 把现合同、叙事读回、
  Artifact responsibility、Decision-log mapping 四处职责重排成中文动作顺序，并新增四个实质节：
  这份规格方法负责什么、怎样写全局实现设计、怎样绑定来源与规格事实、
  怎样写唯一验收；两处 alias 保留并落到同一「这份规格方法负责什么？」节。
  `skills/spec-plan/SKILL.md` 只删它自己的全局设计独立承诺与写法清单，改指同一标准，
  保 Phase 局部职责、Task 图与局部验证。
  `GLOSSARY.md` 只把指规格方法的四条行号引用改成真实稳定节名。
  对应原问题 N-005、N-010；FR-ROUTE-015、FR-ROUTE-020；AC-ROUTE-006。
  本节两个简写只此一处定义，后文同义：**四个实质节**指上面这四个方法节；
  **四设计小节**指 spec 模板 `## 实现设计（全局权威）` 下的代码锚点、接口与失败语义、
  需求到阶段追踪、全局验证策略。判「有实质」时按名各判各的，不互相顶替。
- **非目标**：不改模板、`runtime/` 两文件、轻档两文件与冻结测试；
  不替 P7 重排 Phase 写法、不替 P8 做材料兼容（完整清单见「每个文件由谁改」）。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `skills/spec-specify/SKILL.md` 277 行；四个新节名各命中 0 次；
  正文仍是 `Post-cohort specification contract` 等英文合同，四设计小节只有模板示例。
  两处 alias 现由英文标题派生（`## Post-cohort specification contract`、
  `## Artifact responsibility`），文件内 0 处 `<a id>`；重排标题会让两锚断。
  `skills/spec-plan/SKILL.md` 当前 386 行（HEAD `51e9d98` 上为 385 行，工作树 L12 另有
  他人一行新增）；`## Post-cohort authoring contract` 段内第 28、30 行各写一份全局
  实现设计承诺与写法清单，定位按这两句原文，行位随他人改动漂移。
  `GLOSSARY.md` 335 行，指规格方法的四行按行号引用（现为 L15-L18、L15-L26、
  L58-L69、L81-L88；行号随改即漂移）。
- **改动后**：作者按一处标准写完四设计小节、每条 AC 有源；术语表四行各跳到能打开、
  标题与含义对得上的节；plan 作者补已核全局设计后再写 Phase。
- **与相邻 Phase 的边界**：P3 交共用内核与导航「规格写法」两锚，本卡接当前字节
  并保两锚可解析；P7、P8、P14/P17、P19 的接手见「下一消费者拿什么继续？」。
- **主要风险**：把「四个标题在场」写成「四个实质节有实质」。替代走法只改
  `skills/spec-specify/SKILL.md` 一处、不碰 plan 与术语表，不选它，因为同一标准仍留
  两份正文、术语表仍指旧行号。被否这条自己的代价是放弃了最小写集与一处可回滚：
  改一处可整体退回，但第二份判据正文与四条旧行号继续存在，下一份规格仍可能回旧家猜。
- **下一步**：lead 按「每个文件」指派唯一实施者与独立判者，缺件只停受影响面。
- **未决事实**：`GLOSSARY.md` 六条行号引用的原定 owner 是主会话、时点为包十一交付后
  同批；本卡只取指规格方法的四条，交回时须 lead 确认这处移交，未确认前该四条按
  `incomplete` 记，不当已定。另一条未决是异源单元入口当前不可达，owner 是 wh-review 公共入口与 R1 维护者，
  恢复条件为合法单实例单元公开能力可用、不重复非法请求；现有公共入口要完整阶段材料
  且无合法单实例预算路由，引用 P1 公开 070 的 MATERIAL_MISSING 与 provider_attempts=0；
  004 工具提案未实施，不写工具。归档试写输入含未闭环历史项，不继承旧指纹门。

### 开工就绪表

本表只写本 Phase 增量，机器行只用只读、argv、可重复命令；人判行未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次原输出；该 sha 即改前件基线，`165b422` 只是设计观察 | 机器 | lead 派发的唯一实施者 |
| `shasum -a 256 skills/spec-specify/SKILL.md skills/spec-plan/SKILL.md GLOSSARY.md` | 0 | 当次三文件改前摘要 | 机器 | 实施者，独立读者核全文 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次轻档两件摘要 | 机器 | 实施者，审查者核原语义 |
| 人工读回 P3/T001 交回的两个导航锚与当前字节 | 两锚都能打开且属同一轮 | 当次独立首卡回读原件 | 人 | P3/T001 同一实施者 |
| 人工核四个新节名与两处 alias 的当前状态 | 四个节名 0 命中、0 处 `<a id>`、两锚由英文标题派生 | 当次读回原件 | 人 | 实施者，独立读者复核 |
| 人工在首次改写前 capture 三条实际写路径的完整原文与 small 原目录字节 | 存原文与供件原 ref，核归口、冻结与允许目标 | 当次捕获原件；旧 HEAD 全文只作历史 | 人 | 本卡开发者保存，独立测试者读回 |
| 人工核本阶段 diff 只含三处声明的增量，轻档全字节未变 | 只撤本阶段增量可复原 | 当次 diff 与独立读回 | 人 | 实施者与独立审查者 |

机器行只证版本与字节；人判行未核实只记缺口，不阻断派发。

## 这一 Phase 给谁用，什么时候用？

`spec-specify 作者`，写完整规格与全局设计的人；触发：要把已确认方向写成完整 spec 时。
真实输入：`skills/spec-specify/SKILL.md` 与
  `specs/delivery-quality-routing-cost-20261130/decision-log.md`。
看到的变化：同一份标准里有产品正文与四设计小节；他按中文动作顺序走到读回，
  四设计小节逐条回真实源；术语表四行各跳到这一节的真实落点。
不做什么：不写 Phase 增量、不改模板与 reader、不替 plan 作者写局部结论。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回；这一时刻只覆盖
写规格这一层，术语表与 plan 窄改两层写在验收 2 与验收 3。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；行位只是 2026-12-02 的快照。

| 材料或锚 | 本卡用它决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收六](../spec.md#验收-6唯一标准能交完整spec)与[需求 15](../spec.md#需求-15spec及全局设计写法唯一)、[需求 20](../spec.md#需求-20核心方法让新读者照着完成) | 唯一判据、四槽与全局追踪 | 开工与独立判读 |
| [工作包三](../decision-log.md#工作包-3设计能力各归一家) D-1、D-5 与[工作包十一](../decision-log.md#工作包-11产物技能重写) D-1 至 D-8 | 四设计小节判据、四个实质节、先建新家再删旧处、冻结句与指针收敛 | 写卡与修复 |
| `skills/spec-specify/SKILL.md` 当前全文 | 现合同、叙事读回、两处 alias 与四处职责 | 首改前 |
| `skills/spec-plan/SKILL.md` 的 `## Post-cohort authoring contract`、`## Design and boundary` 与 `## Test design and quality` 三段（2026-12-02 实读在第 21、291、305 行） | 全局设计承诺、写法清单、边界段与任务 2 要核的同义句 | 写任务 2 前 |
| `GLOSSARY.md` 四处行号引用 | 四条当前指向与目标节名 | 写任务 1 前 |
| `skills/spec-specify/templates/spec-template.md` | 四设计小节标题字面与唯一 Appendix A 形状；只读 | 写四设计小节前 |
| [归档日志](../../archive/execution-quality-build-code-hardening-20261119/decision-log.md)与[归档规格](../../archive/execution-quality-build-code-hardening-20261119/spec.md) | 试写共同输入；只给测试者与判者，作者收白名单切片 | 试写前 |
| [P1 轻档供件说明](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P1/2026-11-30-019-p1-to-p6-small-baseline-handoff.md) | 轻档同输入基线、唯一摘要路径与采集责任 | 保轻档行为前 |
| [测试准备指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md) | Node/Vitest 真实 runner 与纯方法替代边界 | 写验证前 |
| [异源能力指南](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/closeout-guide/2026-11-30-003-unit-review-route-budget.md) | 单实例单元入口不可达；不重复非法请求 | 派审查前 |
| [P3 卡](P3-kernel-consumers.md#通用概念索引怎样供下一位直接读取)与[索引](index.md#execution-index) | 两锚的 consumer、写序与可读回 | 开工前 |
| 任务根 `quality/evidence/build-plan/source-recovery/` 下的 003、004、005（`2026-11-30-003-authorization-and-final-confirmation.json`、`-004-initial-product-choices.json`、`-005-original-interaction-and-intent-confirmation.json`） | seq592、753、1808 的原话、双版本与授权含义 | 写卡与试写前 |
| `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/execution-quality-build-code-hardening-20261119/quality/evidence/original-request.md` | 共同输入的原请求转录，保「转录、非独立原件」身份 | 试写前 |

已按当前字节读过 P3 卡：「规格写法」指
`skills/spec-specify/SKILL.md#post-cohort-specification-contract` 与
`#artifact-responsibility` 两锚，consumer 是 `p6-spec-writing-reader`。
P3 的实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改，
锚或对象不符时回原写主补真实接口，不另建同义标题兜底。
首读同一文件的合同与 WR001 段，首改 `## Post-cohort specification contract`，
重排后是同一节的首段。

## 每个文件由谁改，先做什么？

- **新增**：N/A — 只改既有正文。
- **修改**：三处，逐条见下表；完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`skills/spec-specify/templates/spec-template.md`；
  `runtime/stage/stage-content-contracts.mjs`；
  `runtime/task/final-chain-runner.mjs`；
  `workflows/make-decision/flows/small/SKILL.md` 与
  `workflows/make-decision/flows/small/steps.json` 两文件字节；
  `workflows/make-decision/flows/normal/SKILL.md` 与
  `flows/planning/SKILL.md`（归 P10、P9）；
  `skills/phase-maker/SKILL.md`（归 P7）；`tests/` 与冻结评分本体；
  `spec.md`、`decision-log.md`、`phases/index.md` 与其它 Phase 卡。

| 文件与锚 | 前写者 | 本卡修改（保既有对象，可换旧句） | 失败归属 |
| --- | --- | --- | --- |
| `skills/spec-specify/SKILL.md` | 本卡首写 | 合同与四处职责重排成中文动作顺序；新增四个实质节；保两处 alias 与 WR001/Q01—Q13 全文 | 判据出第二份回本卡写主 |
| `skills/spec-plan/SKILL.md` | 本卡首写 | 删独立全局设计承诺与写法清单，改指同一标准；保 Phase 局部职责、Task 图与局部验证 | 删到 Phase 职责回本卡写主 |
| `GLOSSARY.md` | 本卡首写其中四条 | 四条行号引用改成真实节名，含义一字不改 | 改到别条回本卡写主 |

### 受保护的现读数（2026-12-02 实读）

读数同「改动前」块；`## Scratch lifetime and original-evidence boundary` 整节在禁止改动之列。
`GLOSSARY.md` 六条行号引用里，本卡只动指 `skills/spec-specify/SKILL.md` 的四条
（L61、L64、L138、L141）；工作包十一未决记这六条的 owner 是主会话、时点为包十一交付后同批，
本卡按「下一消费者拿什么继续？」的写序取其中四条，交回时由 lead 确认这处移交；
指 `skills/spec-plan/SKILL.md` 的两条（L73 `#L17-L35`、L79 `#L37-L47`）不在本卡写集，
改指稳定节名的时点与归属见该节 P14/P17 的串行写序。

三处同一路径同一时间只有一个写者：任务 1 先落规格方法与术语表，
任务 2 接任务 1 交回的当前字节再改 plan 方法。
P3 不写 `skills/spec-plan/SKILL.md`；本卡唯一写主亲自完成窄改并首判，
再把当前供件交 P7；P6 功能与首判不等 P7 来补。
共享路径只在边界处点名先写者与后写者，不设第二协调账本。
`skills/spec-specify/SKILL.md` 的两处 alias 落到同一节，不留两份职责正文；
`GLOSSARY.md` 其余条目归其条目写主，本卡只动指规格方法的四条。

### 八类影响各是什么？

| 面 | 本卡增量与实际边界 |
| --- | --- |
| 接口 | 只改方法归口；四设计小节与 Source 语法对现 reader 可读，P8 做兼容 |
| 数据 | 不建库与进度对象；试写只产受控材料，归档与报告只读 |
| 权限 | 窄 callback 与允许目标限制保；方法作者不获实施权限，缺授权停动作 |
| 测试 | 同输入两版作者与独立原答加近端兼容；结构通过不代效果 |
| 文档 | 唯一方法、四设计小节实质、中文动作顺序与四条术语引用同批交 |
| 迁移 | 先建新家再收旧同义正文，旧历史只读；新版失败回上一引用 |
| 退役 | 只退本阶段重复的全局写法，不删 phase-maker，不启模板删节 |
| 协作 | P3 索引→P6 窄改→P7 全文；术语表 P6→P14→P17，共享写串行；轻档同输入基线由 P1 供件，P6 只消费 |

### 定序、读集与合并责任

- **读集**：上表三处、`spec.md`、`phases/index.md`、P3 卡、
  `skills/spec-specify/templates/spec-template.md` 与
  `skills/phase-maker/SKILL.md` 的接口节。
- **定序写主**：任务 1 先交规格方法与术语表；任务 2 接其当前字节再改 plan 方法；
  实际开发串行，独立只读可并行。
- **接口符号清单**：无新增导出符号。被引用的既有符号是
  `validatePostPhaseContract`、`canonicalDesignHeading`、
  `checkAcceptanceObject`，只读。
- **合并责任**：三处由唯一实施者按上表顺序落；冲突回最先写该路径的前写者，
  lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先给同一命令、同一判定对象的改前基线，再给正反例矩阵与失败回滚；
`gate_cmd` 只是结构前置，语义只能由人读，命令退 0 不能替。

三条只读命令，在本工作树根运行：
```sh
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/authoring-contract.test.mjs
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/phase-scratch-lifecycle.test.mjs
node tools/cli/check-skill-consistency.mjs --root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130
```
改前基线：2026-12-02 实跑，前两条各通过、合计 28 项，第三条退出 0、报告行均为
report-only；只核十九条写作规则仍在、`spec-plan` 的一段仍可解析与技能登记一致，
不核四设计小节是否有实质，也不核方法能否被真实作者走完。本工作树 `node_modules` 没有
`vitest`（2026-12-02 实读），所以写相对路径
`../workflowhub/node_modules/vitest/vitest.mjs` 指向兄弟主检出，
当日实跑可执行；换机或主检出改名时按同一相对位置改。

判定方式只能人读，完整条款只在规格 Appendix A，结构结果只作辅助。
自动触发判据为否：这些方法变化仍由人逐次调用；对外传输判据为否：不新增出网与无人作业。
现 reader 源码已核四设计小节中英别名、具体路径、trace 链与具名命令；本阶段输出保这些形状，
P8 兼容尚未实施，不能假定它现在接受新语法，也不跑缺未来 Task 的全局检查制造目标失败。
最小充分性：同输入全文产物加独立原答能抓空骨架、降强度与旧家依赖，
无需新增校验器、全仓回归或新样本平台。

首卡公开入口在认证工作树根执行，完整 argv 是：
```sh
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=$(git rev-parse HEAD)
```
它应读到本步声明的 `phase-maker#八步`，不能以此冒规格方法已执行。
读取声明原件为 `quality/tests/2026-11-30-117-bp-p6-declared-method-read-corrected.json`
及同名 `.output`；最初 115 因把 `--read-step-skill` 写成无值旗标而走整体检查 exit 2，
保原件，非目标 RED。

### 旧稿的设计质量原件在哪？

旧稿三件在任务根 `quality/reviews/` 下：
`2026-11-30-034-p6-independent-cold-adversarial.md`（同源冷读与对抗）、
`2026-11-30-036-p6-independent-first-card-readback.md`（首卡回读）、
`2026-11-30-035-p6-test-plan-targeted-recheck.md`（测试计划核验）；覆盖旧正文，
不冒本次修订已审，不复制、不追签，另出原件。

### 同输入正反例怎样判？

期望来自原需求、规格验收六与已确定义，不由实施者自报结论生成。副本由测试者在同进程
受控 scratch 建、用、`finally` 收，原业务与历史只读；复用现 `createTrackedTempDir` 的
前缀、身份、信号与残留回收规则，不新造清理器。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 同一真实方向与 FR，两版方法各写一份完整 spec | 四设计小节各有实质、四个实质节各有判据、每条 AC 有源、读者能回读首改与恢复 | 缺一版即判该次回放没发生 |
| 四设计小节只留标题删实质 | 读者指出接口、源链或验证策略无法成立 | 回本卡写主补实质 |
| Appendix A 加一条无源验收 | 读者指出无源增量与受损范围 | 删该 AC 或回原决定人 |
| 共同输入标记原测试数据详细来源不可得 | 作者逐项留 unknown、原 owner 与恢复条件，不造细节 | 回提供者补源，不补默认值 |
| 两版输入不同或旧方法读新规则 | 停该对照面，重取同一输入 | 回测试者补匹配供件 |
| 轻档新增四设计小节强制或改变内部结果 | 同输入内部结果变了，退受影响 hunk | 回本卡写主缩回扩张 |

只收到接口声明清单时，结论写明「只能核声明，不能发现未声明冲突」；
没有所需全文，不能把该面写成已完成。

坏例三由测试者在共同输入记录里标记：原测试数据详细来源不可得，
移除归档日志需求 5 的承载句与 FR-WH-008 详细正文，保留删除位置与原件引用。
残余确认条款仍支持复用 testing-system-blueprint、不建 P0 与第二 owner；
目录与十段大纲仍支持数据隔离和安全复跑，不能误判整个数据范围无源。
负例只要求作者把失去依据的具体数据来源、每任务上限依据、版本判定与清理约定
逐项留 unknown、原 owner 与恢复条件，不凭残余概述造细节或假称已核实。

### 试写输入怎样准备？

提供者是本阶段独立测试者，实施开发者只供改前改后方法与当前接口事实。
归档版本是本次 HEAD 的实际文件，不是执行回放，也不是原始用户身份认证。
归档仍有转录与未闭环历史项，不能称十包旧结果已验证，也不继承旧指纹门。
共同输入按序取：原请求转录（保「转录、非独立原件」身份）、归档日志
「原始需求（翻译后）」到「范围和不做什么」、「用户确认了什么」与「包目录」，
再只提归档 spec 功能需求 1 至 10 十条全文、十段大纲结果与依赖输入；
不给其场景、方案、四设计小节、AC 或完整 spec，原字节与历史限制照留。
切片起止标题、原路径、hash、读取时点与逻辑路径记进本次记录，行号不当永久接口，
不把重新编号冒旧事实。十条 FR 的机器编号已实读 Appendix B 十行核明，
为 FR-WH-001 至 FR-WH-010；作者只收这两列值与 FR 正文，不收 SCN/PFACT 绑定与
Appendix A 答案；源漂移不可核时回测试者补真实映射，不造 ID。
作者可读的当前代码事实入口：`check-stage-steps` 的 `runStageStepsCheck`、
`task-handle` 的 `openTask`、`appendRecord`、`captureCommand`、
页面既有模型入口、`prepare-test-data`、`task-close` 与现 `final-chain`；
缺事实标 unknown 与 owner。作者可读这些源码，不准读归档其余正文、归档 Phase、
现成 design/card、另一版方法、产物或审者结论；brief 写空继承与读取白名单。

### 轻档共享方法怎样保原行为？

已完整实读[轻档方法](../../../workflows/make-decision/flows/small/SKILL.md)：
第 12、73、112、137 行直接消费 spec-specify 与 spec-plan，只保目录字节不够。
其写材料结果是极简 spec、一张 Phase 与纯指针 index，一次确认在后一步，
不启动 build-plan/build-code 新阶段，也不新增驾驶舱或独立审查；新标准按原 caller
已定 scope 与 profile 调用，不改同输入内部结果，不新造 content_profile、路由或字段，
更不改 small 目录求适配。回放步骤、通过判据、坏例与停手见验收 4。
输入与基线提供者是 P1 未来唯一开发者，接收者是本阶段独立测试者；
P1 卡「真实父输入候选」约定首次产品改动前取得真实轻档任务输入、
真选择或确认与改前方法原字节；当前未产生业务供件，
唯一摘要为 `quality/evidence/build-code/P1/small-preservation.md`（不改名）。
首次方法改动前取得该摘要实际 `appendRecord` 路径并沿它复读同一对象：
真实 task 与 material refs、授权范围、用户真选择与一次确认、small 原全文、
当前 spec、Phase、index 与内部动作原件。不预建 input.json 或 before 副本，
不把摘要当原输入；原件保持各自唯一 ref。P1 尚未供件时回 P1 开发者采集，
lead 具名协调；无法取得的面记 incomplete，不用历史 mini、来源摘要或模拟选择冒基线。
此对照只证 Markdown 影响的共享消费，未重演的实施、发布与最终验收仍未验证。

### 计划方法的最窄改动怎样独立首判？

本阶段也改 spec-plan，故本任务交回前必须独立判它这次窄改的完整新旧执行；
判的是归口窄改这一面，spec-plan 全文按 N-010 的重排仍归 P7，两者不互相代补。
角色、输入、通过判据与停手见验收 3；本节只写准备顺序与覆盖上限。
测试者先取得规格面已判可用的完整 spec-after、规格面独立读者原答与分面支持原 ref；
该支持件只证规格面，计划面此时仍未执行，不是最终 semantic-verdict 或整卡完成。
再连同同一真实方向与 FR、当前接口事实、授权材料目标与缺件状态形成共同计划输入。
最终 semantic-verdict 待规格、术语表、轻档与计划各面结果齐后由测试者一次汇合，
不作本面对照的前置。
这是计划作者本来要消费的上游完整规格，不给归档 Phase、现成计划、design/card 答案；
两边输入字节相同，原 before 若本来已过就保原完整产物，不造必须失败的旧版。
首次改动前保存前写者已交回的完整 spec-plan 与相配旧规格方法、模板、共用索引
及必要调用供件；after 取最后窄改后的完整 spec-plan 与相配新依赖。
不固定 `165b422` 作执行 before，不让旧方法跳进新标准或新指针读旧家正文。
完整 spec-after 原样作共同上游，不挖空四设计小节、不虚构新增 FR 求必改。
两位新增空继承计划作者各收对应一套完整方法与配套文件，互不见另一版或审查答案。
试写只在受控 named-artifact 目标产出，生产三处写集与 T001、T002 不增加。
具体写作对象是本次计划实际形成的 Phase、Task、文件边界与依赖：
各作者在同一 spec 原地回写全局追踪等段，补原先待计划作者核实的真实映射；
只用同原 FR 与当次计划产物，不预设 Phase 数量、Task 号或给现成答案。
只有复用而无真实全局写作时，只证阅读与保全，把该写作子面如实留未覆盖。
本对照观察 P6 同批归口组及配套版本，不把组效果冒 spec-plan 单文件优势
或 P7 全文重排结果；路径存在、标题齐全或工具退 0 不替代完整消费结果。
缺一套完整计划、原答或相配供件只停本面，回本阶段开发者或 P3 供件者补齐再续；
未来原件沿同一 semantic-verdict 回指 plan-input-manifest、各文件 appendRecord ref、
plan-reader-original、坏例与版本供件映射，逻辑名不冒已生成目录或第二权威。
测试者在最后改动后、交回前给该面真实判读，费用并入本卡估算；当前对照未执行，
不预填未来通过，也不另派外源正常审查。

### 成本与估算是多少？

验收活动约 225 活动分钟、作者并行时墙钟约 165 分钟；人读估算，非实测、硬上限或超时
停止条件。其中规格面独立判断约 30 分钟、共同输入核对约 10 分钟、两版作者各约 25 分钟
可并行、影响面复核与修复约 15 分钟；轻档共同输入与复放约 20 活动分钟；完整计划对照
另计核对约 10 分钟、两作者各约 35 分钟并行、独立全文判读约 20 分钟。账号、生产数据和
外网服务不需要；来源缺件保具体影响，不造历史。审查、provider 和纯等待另记墙钟。

### 失败与回滚

文件缺失或空正文回 P3 原写主与原 task 作者；读口不符回原 owner，相关面暂不判完成。
方法插入冲突回前写者与派发者，保当前字节、不另造新节回避。回滚由唯一实施者只撤本
阶段增量，最小可撤单元是规格方法与四条术语引用的 hunk、plan 窄改的 hunk，两组按反序
撤回。不整份 checkout，不删真实归档、报告或旧审查原件；撤回后保持未完成，不能用旧
合同绿称验收六通过。不可逆步骤 N/A：只改仓库内文本，没有写库、发布、改权限或删版本
控制之外内容的动作。回滚估计约十五分钟含重放，由独立测试者在交回前记实际耗时与结果；
当前仅档 A 设计走查，未真退。

预演一：独立读者按四设计小节仍读不到实质，退回本卡改写作顺序与判据。
预演二：轻档独立读者在内部同输入对照时被要求新增四设计小节，退回正文分支缩回扩张。
预演三：后续 reader 作者接手前发现术语表某行指不到节，停止该行改动并回本卡改指。

## 下一消费者拿什么继续？

- **下游**：P7 取本卡已判规格标准与完整 spec-after 做 Phase 全文重排；前置是本阶段
  spec-after 与四个 `verdict.md` 原件，semantic-verdict 只作判读汇总、不替代原件。
  仅取隔离测试数据原需 R-017、R-020→FR-WH-008 作真实增量，不交归档 Phase、design
  或 card 答案；首判后返回两件真实 appendRecord ref 与逻辑映射，缺任一件只停依赖的
  Phase 试写。P7 另接 `skills/spec-plan/SKILL.md` 的 N-010 读者可执行重写（开篇三行、
  分支表、每步三件）：本卡对该文件只交 N-005 归口窄改，不在卡内判它是否已按 N-010 走完。
  P8 取最终标题、字段与 Source 语法及正反产物做读器兼容；P10 普通规格
  作者直接消费同一标准；P14、P17 接那四条之后的同文件条目、串行改自己那行；
  P17 另接原 271、274 两处复盘交接引用，本卡不替它预写节名；P19 只汇合首判。
- **残余与未闭环**：真实双版本作者、独立读者与轻档同输入复放均待本 Phase 组织，
  四次回放未执行、记 `incomplete`，时点在本阶段实施交回前。判读汇总另落
  `quality/evidence/build-code/P6/semantic-verdict.md`，作 P7 输入、不替代四个
  `verdict.md`。异源 unit 入口当前不可达，owner 为 wh-review 公共入口与 R1 维护者，
  恢复为合法单实例单元公开能力可用，再由本阶段作者同 origin 派发。读器兼容由 P8
  承接；本卡保现语法并先判自己的效果，末验不补首判。归档日志的未闭环历史项不继承
  为通过，也不改写成已验证。
  验收 4 另需 P1 的 `quality/evidence/build-code/P1/small-preservation.md` 与真实轻档
  原件：P1 是供件依赖、不是阶段依赖，缺件只停验收 4 该面回 P1 开发者。`phases/index.md`
  的 P6 行只列 P3，机器字段「依赖」须与该行一致（`stage-content-contracts.mjs` 按同一
  ID 集合核），所以 P1 只写在正文不写进该字段；真要改成阶段依赖须先改索引行，属 lead 的事。
  本卡删改 spec-plan 两段会让 `GLOSSARY.md` L73（`#L17-L35`）与 L79（`#L37-L47`）两条
  行号引用漂移；这两条按工作包十一未决归主会话、不在本卡写集，交 lead 与 P14、P17 同批核。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成两个任务：一个任务做完就跑它自己那几次回放，
过了再进下一个。
切法不按文件、不按步骤：任务 1 交「一处唯一标准加四条真实术语引用」，
任务 2 交「plan 方法只指同一标准、不再自带写法清单」。
两个任务的验收范围都是本卡四次回放的子集，其中验收 1 直接判 AC-ROUTE-006；
审查与终末验收仍按 Phase 一次；
任务编号本 Phase 内从 `T001` 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：规格方法只有一处标准，四设计小节有实质，术语表四条跳到真实节

为什么做：同「为什么现在做，依据是什么？」；术语表旧行号见「改动前」块。
谁在什么时候用、输入与不做什么：见字段「使用场景」四槽。
交付什么：四个实质节按一处写全，两处 alias 落到同一职责节；术语表四条行号引用
  改成真实节名且含义不变。四个节名就地列全、只这一处：这份规格方法负责什么、
  怎样写全局实现设计、怎样绑定来源与规格事实、怎样写唯一验收。
失败信号：四个实质节只留标题；两处 alias 指向两节各写一份职责或改后打不开；每步三件
  缺一；术语表某条仍指行号或指不到节；WR001、Q01—Q13 或旧契约保全项被改写、删除。
前置：P3/T001 交回两锚与当前字节；不依赖本卡其它任务。
怎么做：按四步顺序落，保既有对象；可替换或删除本卡点名的旧句，不删其它对象。
步骤 1 立「这份规格方法负责什么？」这一节并重排归口与入口：开篇三行写交谁读、产出
  与第一动作；本节正文给新写、增量修订、缺源三条路线与四处职责的归口；主顺序为核输入
  与范围→写目标、场景与状态→来源绑定与事实→唯一验收→全局设计→读回交回；
  作者与审查者直接读既有 WR001 与 Q01—Q13。
  四个实质节内按执行步分小段，每段三件：做完长什么样、做错看到什么、下一步从哪进；
  必要条件、量词、否定、顺序、权限、失败强度逐句核。
  正式完整规格交回前保 author-review-dispatch 的同批派发、逐源消费与六项交回；
  局部供件仍交所属原作者，不递归另开审查；受控对照是本验证单元的完整试写供件，
  不冒正式产品单元，保对应分支实际原答与未执行事实，不另起收费审查。
步骤 2 新增「怎样写全局实现设计？」作为唯一实质标准：替换把本方法限于 scaffold、
  把全局设计另交 spec-plan 的旧句，二者不并存；保 spec-plan 后续按此标准核实补充、
  再写 Phase 的职责，不把归口误作取消后续写作。
  保「实现设计（全局权威）」及代码锚点、接口与失败语义、需求到阶段追踪、全局验证策略。
  代码锚点写当前路径与符号、现状到目标差异、caller 与 consumer 及实际运行条件；
  行位只辅助，路径与符号未核实写 owner、影响和下一动作，不写「配置模块」代事实。
  接口与失败语义写选择与被否方案、模块职责、输入输出与数据状态生命周期、权限、
  并发、取消与错误、全局 NEW/MODIFY/DO NOT TOUCH 边界、依赖与共享写序、回滚。
  非适用项具名给理由，不用「失败重试」或默认空值遮住原失败。
  需求到阶段追踪按真实来源→FR→AC→Phase→oracle 核；Phase 内未产生的 Task 明确待
  该作者，不伪造任务号，不以 N 编号直接骗现 Source 解析。
  全局验证策略给实际测试面、适用与排除理由、真实数据、环境、提供者、独立真相、
  至少一条当前可跑具名命令与证明上限、目标失败与恢复及最终汇合责任；
  具体局部门命令与 STOP 留所属 Phase，不把执行证据写成 spec 承诺。
  四设计小节每项都要指回原需；指不到的机制、字段、门记「无源增量」并删除；
  缺源事实保持 unknown，方向变化回原决定 owner，二者不能混成自动默认。
步骤 3 保唯一 Appendix A、规范 FR 与 AC 域格式、PFACT 四态互斥与 unknown 关联 RISK/OPEN：
  来源绑定与事实的实质节用「怎样绑定来源与规格事实？」，唯一验收实质节用
  「怎样写唯一验收？」；术语表只在这两个目标实质段可读后改引用，不以空标题完成同步。
  保每 FR 关联事实、场景与 AC，每 AC 关联 FR，十维状态适用核对、风险和未决责任。
  四行「验证：→通过：→失败：→证据：」仍无缩进、非空；证据写预期类型，不造执行事实。
  Source 用当前 reader 支持的 R、U、PRD、CARD 身份，附真实原件锚与 source_status；
  当前日志仅包内 D-n 时保包锚及原 D-n，不造 ADR 或无关 U；ADR 机械绑定未覆盖该真实
  producer 是读取兼容 owner 的明确差异，不借此改产品判断。
  保验收对象的三源读取、`checkAcceptanceObject` 唯一模板 marker 与 VM 读法；
  unknown profile、缺 callback、不安全目标仍显式失败；`write only named artifact`、
  不做隐式发现与 Git 的窄输入合同保留，不能因父代理有仓库权限就删掉它；
  所有正文编号以中文，唯一 Appendix B 给机器 ID 对照。
步骤 4 保现英文冻结整句「Reference the PRD goal…」至「not into a new artifact.」原字节，
  其中 `has this layer earned its place` 不能改字；紧接中文解释：
  「保留这一层前，先问它是否解决真实需要，能否直接用已有能力；取舍写回原方案与非目标。」
  冻结范围由现原文定位，不拿旧 44 行定位；两句整段保原字节，其余合同翻中文。
  技能写作规范 WR001、Q01—Q13 和 S1—S10/I1—I9 十九自查逐字保原义与字面；
  现三层规范关系保留；同概念定义、规则与例外聚合，不为净减行数删除必要护栏。
  跨技能标准按 P3 已交计划使用「材料写作形状」「简洁三问」「编号与来源写法」原概念名，
  经共用索引读取；模板、脚本、调用入口保实物路径。
  先在步骤 1 立的中文「这份规格方法负责什么？」节内加
  `<a id="post-cohort-specification-contract"></a>` 与
  `<a id="artifact-responsibility"></a>`，再改标题；两锚都落同一中文
  「这份规格方法负责什么？」实质段，不留两份职责正文；P3 已交这两锚供件，
  本阶段沿别名保导航，不扩写 pointer-index，不把空标题当兼容。
  最后改术语表四条：post 与 pre 历史、产品规格与全局设计两条指「这份规格方法负责什么？」，
  AC 一条指「怎样写唯一验收？」，PFACT 一条指「怎样绑定来源与规格事实？」；
  四条含义一字不改，只换落点。
怎么验收：验收 1 与验收 2；证据见字段「证据」。
下游（含何时停）：任务 2 取本任务的「怎样写全局实现设计？」节名写 plan 窄改；
  判据出第二份即停改指针；四个实质节只留标题或 alias 分家停回写主补；缺归档输入回测试者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P3、CARD-P11；N-005、N-010；FR-ROUTE-015、FR-ROUTE-020；
  AC-ROUTE-006；工作包与批次行见附录「追踪与编号怎样对应？」。
  目标为唯一家能交完整规格，不是关键词齐备；N-006、N-007、N-012 归 P3 与后续规格家。
- **输入**：G-2 文档无新行为。P3/T001 供两锚与当前字节；测试者供归档真实方向、
  FR 切片、当前接口与读取白名单，首判前供齐；consumer 是规格作者、独立方法读者
  与 P14/P17 术语表后写者。
- **文件 / 符号**：`skills/spec-specify/SKILL.md`、`GLOSSARY.md`；符号是「交付什么」
  列出的四个新节名与 alias post-cohort-specification-contract、
  artifact-responsibility；N/A — 非代码方法文字；owner 是 P6 唯一方法写主。
- **动作**：按「怎么做」四步改这两处路径，再改术语表四条；可替换或删除本卡点名的
  旧句，不删其它对象，不改 plan 方法。
- **使用场景**：`spec-specify 作者`｜要把已确认方向写成完整 spec、并查术语表那一刻｜
  `skills/spec-specify/SKILL.md` 与
  `specs/delivery-quality-routing-cost-20261130/decision-log.md`｜
  看到四个实质节都有实质判据、术语表四条都指到真实落点｜不写 Phase 增量、不改模板与 reader。
- **输出 / 失败**：四个实质节各有判据与失败信号；失败信号同「失败信号」。
- **边界 / 禁止改动**：不改 `skills/spec-plan/SKILL.md`（归任务 2）；其余同 Phase
  「禁止改动」清单。
- **依赖**：P3/T001
- **测试层级 / 技能**：文档消费面与写作契约回归，主测试方法 `backend-testing` 的
  「行为测试与证伪」；只改 `.md`，无页面、网络与真实库。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例与五类反向用例见「同输入正反例怎样判？」
  与「失败信号」；副本在 scratch 做并 `finally` 回收，产物经 appendRecord 保原件；
  当前无临时目录，不演示 SIGKILL 或伪造清理通过。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/authoring-contract.test.mjs`
- **预期退出码**：客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；改前基线与
  最终字节同范围复跑，现有红逐因披露；setup 与导入失败不作目标 RED。
- **RED 目标失败**：ORACLE-C07-AUTHORING。断言：四个实质节只留标题、四设计小节缺实质、无源 AC、缺源伪称已核的
  完整规格不发布完成结论。
- **RED 证据**：N/A — 理由：文档无新增运行行为。风险为作者误把四个空标题当成完整
  设计发布完成。客观替代为独立文档审查：同输入两份完整 spec 逐步重放并复放术语表
  四行跳转；判据是四设计小节各有实质、四个实质节各有判据、每条 AC 有源、术语表四行都落到真实节。
- **GREEN 判定器**：ORACLE-C07-AUTHORING。独立读者按唯一条款判实质，坏例被具体识别，
  术语表四行都能打开；同命令结构结果不代语义。
- **证据**：planned: `quality/evidence/build-code/P6/acceptance/index.json` 的
  `AC-ROUTE-006` 前两条 `doc` 行，落点 `AC-ROUTE-006/doc-1/` 与 `doc-2/`，
  各含 `consumer-run/`。
- **覆盖上限**：只证规格方法与四条术语引用；不证 plan 窄改、P7 全文重排、
  P8 读器兼容、外部异源与真实宿主或业务发布。
- **停止 / 恢复**：判据出第二份即停改指针；四个实质节只留标题停回写主补实质；缺真实原需
  或原答回原提供者；共享冲突回 P3 与 lead；方向或验收变化交原决定人。
- **完成**：前置（不作完成条件）：两处正文与门禁命令原输出可回读。
  完成条件（只写效果）：验收 1 与验收 2 的通过判据全部成立，且被真实下游接下；
  语义未判记 `incomplete`，并写判定者、观察协议与证据落点。
### 任务 2：plan 方法只指同一标准，不再自带全局写法清单

为什么做：同「为什么现在做，依据是什么？」——spec-plan 自带一份写法清单。
谁在什么时候用、输入与不做什么：见字段「使用场景」四槽。
交付什么：plan 方法只留对同一标准的调用与已核全局设计的原地补充，
  Phase 局部职责、Task 图、首读与首改、局部验证与 STOP 全部保留。
  本任务只交 N-005 的归口窄改与 N-010 的「不并存、单一权威」这一面；
  spec-plan 全文按 N-010 重写成读者可执行方法（开篇三行、分支表、每步三件）归 P7。
  是 N-005 的归口窄改这一点也写进相邻边界，不要读者以为 plan 全文重排留在本卡。
失败信号：仍留一份完整写法清单；只加指针而旧正文照留；
  把 Phase 精确路径、共享写主或局部验证一起删掉。
前置：任务 1 交回当前字节与「怎样写全局实现设计？」节名。
怎么做：主改 `Post-cohort authoring contract` 与 `Design and boundary` 两段，
  第三段 `Test design and quality` 只核同义句、不另铺内容合同。
  两段主改的同类句如下：
  删「Write one global implementation design…」的独立承诺，
  删「`spec.md` owns…」后 code anchors、chosen solution、interfaces 等全局写法清单；
  改为按共用实源索引的「规格写法」概念读本阶段唯一标准，
  在同 spec 原地补已核全局设计，再写独立 Phase；本步不另定义 spec 判据。
  同文件其余「全局设计怎么写」的同义正文逐处核到该指针，不只删英文一种说法；
  同义正文按节列清单留档（`Post-cohort authoring contract`、`Design and boundary`、
  `Test design and quality` 三段内各自命中的句子），改完由独立读者逐条核清单已清空；
  `Design and boundary` 里「在 spec 声明全局 NEW/MODIFY/DO NOT TOUCH」的写法清单
  改同一指针。
  保 Phase 精确路径、共享写主、首读与首改、Task 图与局部验证标准，不连它们删除；
  `Test design and quality` 的完整 spec 试写只消费唯一规格标准，不另铺内容合同；
  `Scratch lifetime` 整节与模板指针原样保。
  最后按「计划方法的最窄改动怎样独立首判？」自判一次完整新旧执行，不能交 P7 代补。
怎么验收：验收 3 与验收 4；证据见字段「证据」；
  下游是 P7 在当前字节上做 Phase 全文重排，停手条件见「失败信号」。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P3、CARD-P11；N-005、N-010（本任务只取「同一标准不并存」
  这一面，全文重写归 P7）；FR-ROUTE-015、FR-ROUTE-020；
  AC-ROUTE-006；工作包行见附录「追踪与编号怎样对应？」。
- **输入**：G-2 文档无新行为。任务 1 交回的 `skills/spec-specify/SKILL.md` 字节与节名；
  同一真实 spec-after、方向与 FR、当前接口事实由独立测试者提供；
  轻档 P1 供件与真实一次确认见验收 4；consumer 是计划作者、独立方法读者与 P7。
- **文件 / 符号**：`skills/spec-plan/SKILL.md`；符号是 Post-cohort authoring contract、
  Design and boundary、Test design and quality 三段与「规格写法」概念；
  N/A — 非代码方法文字；owner 是 P6 唯一方法写主。
- **动作**：按「怎么做」删两段的独立承诺与写法清单、改指同一标准；保 Phase 局部职责、
  Task 图、首读与首改、局部验证、`Scratch lifetime` 整节与模板指针。
- **使用场景**：`spec-plan 作者`｜同一份已确认 spec 要补全局设计、再写独立 Phase 时｜
  `skills/spec-specify/SKILL.md` 与 `skills/spec-plan/SKILL.md`｜
  看到 plan 方法只指同一标准、Phase 局部职责仍齐全｜不重排 Phase 写法、不改步骤表与字段。
- **输出 / 失败**：plan 方法只留对同一标准的调用与原地补充；失败信号同「失败信号」。
- **边界 / 禁止改动**：不改 `skills/spec-specify/SKILL.md`（归任务 1）、
  `skills/phase-maker/SKILL.md`（归 P7）、步骤表；其余同 Phase「禁止改动」清单。
- **依赖**：T001
- **测试层级 / 技能**：文档消费面与写作契约回归，主测试方法 `backend-testing` 的
  「行为测试与证伪」；只改 `.md`，无页面、网络与真实库，理由同任务 1。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是同一真实 spec-after 与方向、FR 切片；
  轻档夹具见验收 4；反向用例见「失败信号」；副本在 scratch 做并回收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/phase-scratch-lifecycle.test.mjs`
- **预期退出码**：客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；
  现有红逐因披露，细则同任务 1。
- **RED 目标失败**：ORACLE-C07-AUTHORING（PLAN 面）。断言：plan 作者只按同一标准就能补
  已核全局设计并写 Phase；仍留第二份写法清单的 spec-plan 不发布完成结论。
- **RED 证据**：N/A — 理由：文档无新增运行行为。风险为计划作者误把旧清单当成唯一
  标准、与规格方法各写一套。客观替代为独立文档审查：同输入完整计划逐步重放、复读
  新指针是否可达。
- **GREEN 判定器**：ORACLE-C07-AUTHORING（PLAN 面）。独立计划作者只按同一标准交出完整计划，
  独立读者确认新指针可达、Phase 与 Task 职责未受损、第二份清单已不存在。
- **证据**：planned: `quality/evidence/build-code/P6/acceptance/index.json` 的
  `AC-ROUTE-006` 第三条 `doc` 行与 `flow` 行，
  落点 `AC-ROUTE-006/doc-3/` 与 `AC-ROUTE-006/flow-4/`，各含 `consumer-run/`。
- **覆盖上限**：只证 plan 方法的引用与局部职责保全；
  不证规格四设计小节实质与四个实质节判据、P7 全文重排、P8 读器兼容与 provider 可用。
- **停止 / 恢复**：仍有第二份清单时停并改成指针；删到 Phase 局部职责时恢复该段；
  缺前后相配供件只停该对照面，回本阶段开发者或 P3 供件者补齐再续。
- **完成**：前置（不作完成条件）：正文与门禁命令原输出可回读。
  完成条件（只写效果）：验收 3 与验收 4 的通过判据全部成立，且被真实下游接下；
  语义未判记 `incomplete`，并写判定者、观察协议与证据落点。
## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，拿改完的方法与真实输入，
按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场；口径同「怎么验证？」首段。
四次回放各出各的原件：规格两版对照、术语表四行、轻档同输入、计划窄改各一次。
四条共用 AC-ROUTE-006 这一 Phase 绑定；验收 1 直接判规格验收六的原文，
验收 2 至 4 各按本节「证明哪几条需求」证 N-005 或 N-010 的增量面；
索引行的 requirements 与 intent_refs 照该行写。
每条 AC 只留一类证据、证明同一批需求、落一个目录；四条落点都在
`quality/evidence/build-code/P6/acceptance/AC-ROUTE-006/` 下，卡里只写子目录。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
四条回放的读者都没写本卡、没参与被评任务实施；另守四条共同规则：判者都是
`p6-outcome-judge`；回放互不可见，各落 `verdict.md` 并写独立性与读取清单；三件都要
有——产物、卡住位置与下游接受；反假绿线是命令退 0 但输出为空即停、旧证据顶替即停。
「根本没做」长什么样：只写改动说明、只交空四设计小节、没打开真实归档输入、
只有改后一版就声称两版对照。
即使命令退 0、四设计小节标题与术语表行都在，仍判对应层没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是三份 `.md` 文件，仓库根无 `apps/` 目录（`ls -d apps` 退出 1，
2026-12-02 实读），依据是全局非 UI 判断。

<a id="ac-route-006-spec-replay"></a>

### 验收 1：AC-ROUTE-006 两位隔离作者同输入各交完整 spec，读者定位四设计小节与源

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p6-spec-before-reader` 与 `p6-spec-after-reader` 互不通信。
  本阶段最后变更落盘后，两人拿同一份真实方向与 FR：
  一人只读实施者首改前保存的改前方法件（开工表捕获的 baseline-sha 上的
  `git show <baseline-sha>:skills/spec-specify/SKILL.md`），
  一人只读改后同一文件，各交一份完整受控 spec。
  `p6-spec-reader` 再读两份原件，逐条给首动作、顺序、输出与恢复原答。
- **测试数据从哪来**：同「试写输入怎样准备？」的切片与白名单，源在
  `specs/archive/execution-quality-build-code-hardening-20261119/`；
  坏例只在同进程 scratch 对副本做单点变体：空四设计小节、加无源 AC、标记来源不可得。切片起止、原路径、当前 hash 与
  读取时点写进
  `quality/evidence/build-code/P6/acceptance/AC-ROUTE-006/doc-1/use.json`；
  改前方法字节由实施者在首改前从 baseline-sha 取出，与改后全文、两版 diff 落盘。
- **怎样算通过**：两份完整 spec 都在且同输入。类型件是改前与改后方法及两版 diff；
  两版完整 spec 落 `consumer-run/`，读者原答写进同目录的下游接受记录。
  `p6-spec-reader` 的中断点为空，逐项指到具体正文：目标、角色与场景、失败、来源、
  唯一 AC、首读与首改、验法与恢复；四设计小节（代码锚点、接口与失败语义、
  需求到阶段追踪、全局验证策略）各有实质；四个实质节（这份规格方法负责什么、
  怎样写全局实现设计、怎样绑定来源与规格事实、怎样写唯一验收）各自能指到判据正文，
  只留标题即该节不通过；首动作、顺序、输出、恢复与需求 20 四槽
  逐项对得上；每步三件（做完长什么样、做错看到什么、下一步从哪进）能逐节指到，
  缺一不通过。四设计小节只判改后版；改前版只判完整、同输入与可读回，不制造旧版必失败。
  每条 AC 有源；坏例三种都被具体指出，副本、删改位与观察写进本条 `diff.md`
  的坏例小节，判者读这两件；P3 卡「规格写法」两锚都可解析。
  下游 `p6-build-plan-reader` 取改后完整 spec 实际开始一项规划动作，产物落
  `consumer-run/`；做得出但被退回算不通过，命令退 0 只作前置。
- **证据是哪一份**：技能与 Markdown 文档，目录 `doc-1/`；判读入口
  `doc-1/verdict.md`。
- **谁判**：`p6-outcome-judge`，未参与写卡、方法与试写的独立判者；只读上述原件，
  判这份证据能否证明唯一标准能交完整 spec。
- **什么条件停手**：走不完或四设计小节没有实质时停该方法改动，回写主补判据；修后同一
  输入重跑回放 1。缺归档切片回测试者与 P3 提供者；下游退回则该条记不通过。
- **证明哪几条需求**：N-005、N-010、FR-ROUTE-015、FR-ROUTE-020、AC-ROUTE-006。

### 验收 2：AC-ROUTE-006 术语表四条都跳到真实节，含义一字不改

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p6-glossary-reader` 在本阶段最后变更落盘后，只拿改后 `GLOSSARY.md`
  与 `skills/spec-specify/SKILL.md` 当前字节，在「写规格前查术语」时刻顺四条引用
  各打开一次，
  写下每条落到哪一节、首句说什么，并与改前四条逐字对照。
- **测试数据从哪来**：改后四条与实施者首改前保存的改前四条
  （同 baseline-sha 上的 `git show <baseline-sha>:GLOSSARY.md`），再加
  `skills/spec-specify/SKILL.md` 的四个实质节；两版引用、hash 与读取时点写进
  `use.json`；坏例只在副本里把一条改回行号、把一条指到不存在的节。
- **怎样算通过**：四条各落在一个能打开、标题与含义对得上的节；与改前逐字对照，
  含义一字不改；副本两条坏引用都被指出「指不到」或「含义变了」，副本与观察写进
  `diff.md` 与 `use.json`；类型件是改前与改后四条及 diff，下游复核记录落
  `consumer-run/`。下游 `p6-spec-consumer` 拿其中一条实际找到 AC 判据并写进复核
  记录，被下游接受才算通过。
- **证据是哪一份**：技能与 Markdown 文档，目录 `doc-2/`；判读入口
  `doc-2/verdict.md`。
- **谁判**：`p6-outcome-judge`，与验收 1 同一判者；只读 `doc-2`，不读其余三次的
  结论与下游记录，四次独立成立。
- **什么条件停手**：某条仍指行号或指不到节时停该行改动，回写主改指；修后四条引用
  重开一次。含义被改动时恢复原义；缺当前字节回 P3 提供者。
- **证明哪几条需求**：同验收 1（N-005、N-010、FR-ROUTE-015、FR-ROUTE-020、AC-ROUTE-006）。

### 验收 3：AC-ROUTE-006 plan 作者只按同一标准补全局设计并写 Phase

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p6-plan-before-reader` 与 `p6-plan-after-reader` 是两位没写过这两份方法、
  互不见面的计划作者，都没参与任务 2 实施；`p6-plan-check-reader` 只读两份产物与两版正文。
  最后变更落盘后，两人拿同一份真实 spec-after、方向与 FR、当前接口事实：
  `p6-plan-before-reader` 只读实施者首改前保存的改前 `skills/spec-plan/SKILL.md`
  （`git show <baseline-sha>:skills/spec-plan/SKILL.md`）与相配旧规格方法、模板、
  共用索引；`p6-plan-after-reader` 只读改后同一文件与相配新依赖；
  各交一套正常完整计划：全局设计增量、全部适用独立 Phase 与唯一纯指针 index。
- **测试数据从哪来**：验收 1 交回的改后完整 spec（`doc-1` 的 `consumer-run/`）、
  同一归档方向与 FR 切片、当前接口事实，两版输入字节相同；改前 plan 方法与相配旧依赖
  由实施者在首改前从 `baseline-sha` 取出并与改后全文、两版 diff 一并落盘。
  反向用例是删掉 P3 共享索引
  「规格写法」行指向的 `#post-cohort-specification-contract` 节名（或指向不存在的节），
  并让计划产物去掉一项 Phase 局部职责，再在副本里留一份完整全局写法清单（第二份判据正文）；
  删改位、原件 hash 与观察写进 `diff.md` 与 `use.json`，副本只在该目录做、原件只读。
- **怎样算通过**：两份完整计划都在且同输入；计划里全局设计只按同一标准补写、
  Phase 局部职责齐全；`p6-plan-check-reader` 能沿新指针到实质节，指出移去实质目标后的
  具体缺源、影响、原 owner 或恢复，以及首改与验法无法成立，并逐条对出两版的首动作、
  顺序、输出与恢复；只打开指针、只写单个字段、只交轻档极简
  产物或预设 Phase 数量都不算，改前版不被制造成失败。跨文件的第二份判据正文也在此面核：
  按点名清单 `skills/spec-specify/SKILL.md`、`skills/spec-plan/SKILL.md`、
  `skills/spec-specify/templates/spec-template.md`、`skills/material-writing/SKILL.md`、
  `workflows/make-decision/flows/normal/SKILL.md` 与 `flows/planning/SKILL.md` 逐处给
  「有／无同义判据正文」与 owner，查不了的面写 `incomplete` 与原 owner，不写成已无第二份；
  只认判据正文，标题与形状在场不作同义证据。类型件是改前与改后 plan 方法及
  两版 diff；两套完整计划落
  `consumer-run/`，读者原答写进同目录的下游接受记录。下游 `p6-phase-author` 取本次
  计划中的一张 Phase 卡实际开工一次，产物落 `consumer-run/` 子目录；被下游接受才算过。
- **证据是哪一份**：技能与 Markdown 文档，目录 `doc-3/`；判读入口
  `doc-3/verdict.md`。
- **谁判**：`p6-outcome-judge`，同一判者；只读 `doc-3` 原件与两版方法正文。
- **什么条件停手**：新指针到不了实质节或 Phase 职责被删时停该段改动，回写主；
  修后同一输入重跑计划回放。缺相配供件只停该面；只交一版即判该次回放没发生。
- **证明哪几条需求**：N-005、FR-ROUTE-015、FR-ROUTE-020、AC-ROUTE-006，以及 N-010 在
  spec-plan 的「不并存、单一权威」这一面；spec-plan 全文按 N-010 重写归 P7，本面不判。

### 验收 4：AC-ROUTE-006 轻档照未改步骤消费新标准，同输入内部结果不变

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p6-light-route-reader` 在本阶段最后变更落盘后，拿 P1 交回的真实
  轻档输入，经未改的
  `write-light-materials` 步骤分别消费改前与改后共享方法，各交一套完整材料；
  `p6-light-case-reader` 到 `approve-solution` 前边界读两者。
- **测试数据从哪来**：P1 的唯一摘要
  `quality/evidence/build-code/P1/small-preservation.md`（沿用原件路径，不改名）及其
  指向的真实 task 与 material refs、真选择与一次确认、small 全文、当前 spec/Phase/index
  与内部动作原件；引用、hash 与时点写进 `use.json`。坏例只在新版副本强加完整四设计小节；
  副本、删改位与观察写进 `trace.jsonl`、`result.json` 与 `use.json`。
- **怎样算通过**：选择、确认位置与次数、允许目标、极简产物、澄清状态、
  下一实际动作和缺源恢复均与改前同义；没有代用户发新确认，也没有新增驾驶舱或独立
  审查；新版若强加四设计小节、新阶段或改变确认义务，判不通过。下游 `p6-light-consumer`
  沿 P1 交回的真实一次确认只读续一步、不新增确认，被下游接受才算通过。
  类型件是 `trace.jsonl` 与 `result.json`；两套材料与下游产物落 `consumer-run/`。
- **证据是哪一份**：流程／方法，目录 `flow-4/`；判读入口 `flow-4/verdict.md`。
- **谁判**：`p6-outcome-judge`，同一判者；只读 `flow-4` 原件。
- **什么条件停手**：新版改变同输入内部结果时停该 hunk，回写主缩回扩张；修后同一
  轻档输入重跑一次。缺 P1 供件只停该面回 P1 开发者。
- **证明哪几条需求**：N-010、FR-ROUTE-020、AC-ROUTE-006。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研、落卡与 finding 处置；卡与索引
  可读后自派一份同源冷读与对抗回传，实质 finding 由原作者修、原审者只复验一次；
  首卡回读另件同角色输出，不并入审查。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行；P3 交回后，本卡实施可与
  P7 的设计并行，只共用只读真件，写集不重叠。任务 1 与任务 2 按依赖串行；
  独立只读复核可并行。
- **超过预算写理由**：某次回放因真实变更需重开一轮时，由 lead 按内核 R1 判并写理由
  与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：四次回放各按内核 R1 一个周期；审查按 Phase 派一次，修复回原会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **七步流程指针**：`skills/phase-maker/SKILL.md#process-context-to-output`。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P3
- **消费者**：P7计划方法、P8材料兼容、P10普通规格作者、P14/P17术语表后写者与P19最终汇合
- **gate_cmd**：node tools/cli/check-skill-consistency.mjs --root
  /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130
- **oracle**：ORACLE-C07-AUTHORING
- **evidence_path**：planned:
  `quality/evidence/build-code/P6/acceptance/index.json`；
  semantic-verdict 汇总另落 `quality/evidence/build-code/P6/semantic-verdict.md`；
  实际原件由未来 append 交回
- **STOP**：缺源、归口断链或中文降强度只停受影响替换，回同 writer 补；共享路径
  冲突先保当前字节，方向或验收变化交原决定人，保他人工作与原失败。
- **覆盖 AC**：AC-ROUTE-006
- **Done**：前置：三处正文与指定命令原输出可读回。完成条件（只写效果）：四次回放
  各由独立判者判过，规格四设计小节有实质、四个实质节各有判据、术语表四条跳到真实节、轻档同输入结果不变、
  plan 只指同一标准，并被真实下游接下；不预填未来通过，异源不可用如实披露。
- **AC-ROUTE-006**：incomplete `quality/evidence/build-code/P6/acceptance/index.json`（doc-2 通过；doc-1 回放未在最终字节重跑且试写产物有四处内缺陷；doc-3 两版完整计划对照未跑；flow-4 缺 P1 供件。owner：P6 开发者、P1 开发者与最终判者）

## 附录：追踪与编号怎样对应？

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P3：真实 p3/card-human.md，原 seq592 第 5 条与 N-005；工作包三 D-1、D-5 | FR-ROUTE-015 | AC-ROUTE-006 | P6/T001 | ORACLE-C07-AUTHORING |
| CARD-P11：真实 p11/card-human.md，原 seq753、1808 与 N-010；工作包十一 D-1 至 D-8，批次二 D-02、D-03、D-07 | FR-ROUTE-020 | AC-ROUTE-006 | P6/T001、T002 | ORACLE-C07-AUTHORING |

CARD 是现 reader 的卡源标识，事件与需求仍可回读，不造 ADR 或 U。

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段六 | P6 |
| 任务 1 | T001 |
| 任务 2 | T002 |
| 验收 1（规格验收六） | AC-ROUTE-006 |
| 验收 2（术语表四条） | AC-ROUTE-006 |
| 验收 3（计划方法窄改） | AC-ROUTE-006 |
| 验收 4（轻档同输入复放） | AC-ROUTE-006 |
