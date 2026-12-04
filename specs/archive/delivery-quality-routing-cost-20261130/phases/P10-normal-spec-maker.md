<a id="phase-P10"></a>

# Phase P10 — 普通任务每谈完一包就交出可接手的规格与阶段文件

本文件写给普通路线第四、五步的实施者、独立判者与下游接手者。
读完要能说清普通包在谁手里、交出哪三处文件、改在哪一处、坏例怎么判。
本卡只设计：方法正文、登记、保存分支与读回入库都还没落盘。
回放没有发生，未发生的层按 `incomplete` 记，不写未来已跑。
全局目标与唯一判据见[规格验收十一](../spec.md#验收-11普通逐包交完整三处文件)。
本文件只写自己的增量，不复制全局设计。

## 为什么现在做，依据是什么？

普通路线要求当包就交可执行文件，当前真实入口还做不到。
第四步派出的是旧包作者，第五步才集中补文件。
真实任务谈完一包，下一位当场拿不到能开工的文件。
只建目录或只写登记字符串，既不改实际作者，也不交出实施文件。
后果是下一位回头补跑计划阶段，谈定的包在交接处断掉。

- **结果**：普通包由同一个新作者收敛，交规格增量、独立 Phase 与索引行。
  下一位拿这三处文件就能定位首改、输入与恢复，不用回头补计划。
- **非目标**：不重写规格写法与阶段写法，二者归 P6、P7。
  不新增审查面、provider 路由、schema 形态或第二进度对象。
  不改轻档字节与同输入结果，不启动旧模板删除。
- **与其它 Phase 的区别**：P4 交单包收敛方法，P6 交规格写法，P7 交阶段写法。
  P9 交规划链与共用任务标准；P11 接本卡三物做两层文件审。
  P19 只消费本卡首判与最终字节，不补本卡漏做的生产。
- **依据**：[工作包四](../decision-log.md#工作包-4普通任务一次出方案和实施文件)
  的最终决定 D-1 至 D-4，见该节第 5 段。
  原用户 seq592 第 1 条在任务根 `quality/evidence/build-plan/`
  的 `source-recovery/2026-11-30-004-initial-product-choices.json`。
  三件采纳见 002 的 2640，减少重复见 001 的 2404。

### 包四旧保字面条款怎样服从真实来源？

[工作包四](../decision-log.md#工作包-4普通任务一次出方案和实施文件)的
D-4/AC-4-02 与原 p4 设计要求保旧 decision-maker 首句，
004 里真实 user592 要求「普通不要 decision-maker、改新 spec-maker 逐包收敛设计」。
两处冲突不能靠保旧字符串求绿，也不能藏起来。
002 的 2621 是真实用户质疑十一格与十项，2633 是模型提案，2640 接受三件。
3895 与 3927 的原文、2633 的完整选项正文**未内联在本次审查材料里**；
上句两处边界由卡内转述，范围按未独立核实记，取到原件前不把它当已证。
取件位置：任务根 `quality/evidence/build-plan/source-recovery/` 与
`quality/evidence/decision-maker/p4/`；owner 是 P4 原提供者。
003 的 3895 是模型说明十一格与十项只由 decision-maker 产出，
3927 是用户任务级最终确认，不冒包级专项新答。
适用边界：真正换普通 caller 并移除其不适用专用产物；
保留澄清四段与十维顺序、未答不写、真实最终确认与其它路线保护。
原日志、p4 与旧失败只读。

**D-4／AC-4-02 的例外要有真实授权人，不能只由本卡自称**（2026-12-02 审查 F-12／F-18 指出）：
本卡要改 `flows/normal/SKILL.md` 第四步与 `steps.json` 第四步证据槽，
而工作包四 D-4 与 AC-4-02 要求「只加不改、原有句子被改即失败」。
两者冲突按下方 B5 与授权两条分别办，缺一不可：
- **B5 窄 TCR**：由 lead 具名的独立合同 owner 批准并落地，批准原件落任务根
  `quality/reviews/` 当日编号，须逐字写旧断言与旧／新首句。
- **产品边界的例外**：改第四步正文与旧证据槽这件事本身，须由原决定人（或
  spec 权威下具名 owner）给出窄例外并留原件，写明退役的旧表述、退役的旧证据槽、
  保留的行为与适用范围。**该批准件未取得前，任务 1、3 不落首 hunk**，记 `incomplete`。
- `spec.md` 不在本卡 20 条写集内（见索引 P10 行），所以这条例外的
  规格侧说明由规格作者 / spec 权威 owner 同批写入，本卡只交原件指针，
  不自己在 `spec.md` 落笔，也不把「说了要写」当成已写。

## 本 Phase 服务哪些需求与意图？

本表用真实 N 号与需求段四槽，不造包行身份。需求原句逐字取
`decision-log.md` 第 47、59、60 行左列；意图翻译与四槽逐字抄自
`spec.md` 需求 11、23、24，不改写；首槽按原句角色写，括号补本卡唯一 id。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-001 | 普通任务每谈完一个包，当场写出实施文件并补方案 | `decision-log.md#工作包-4普通任务一次出方案和实施文件`（第 47 行）；需求 11 | spec-maker消费已定包，先补spec需求、验收、追踪和设计，再交独立Phase与索引行。下一位据三处文件找到首改和恢复；只有登记、草稿或index没有Phase不算交付。 | `spec-maker 作者`（普通第四步派出的 `p10-normal-package-runner` 实例）｜普通第四步把已拆包、已定方向、真实已答与未定轴交过来、本步自己完成剩余收敛那一刻｜`specs/delivery-quality-routing-cost-20261130/decision-log.md` 的该包决定段与已定包的实源｜本包 spec 增量、独立 Phase 文件与索引行三处同时存在，下一位能据它们找到首改与恢复｜不重做已定决策、不写 Phase 之外的实施代码 | T001/T002/T003 |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | `decision-log.md#工作包-10核心流程技能重写`（第 59 行）；需求 23 | 五支单元直接引用已知，已知错才展开；设计只写差异；卡成稿后同时发同源独立与异源。不是设计与审查并行；无3KB硬帽；不同输入的复验和独立质量判断保留。 | `五支单元作者`（本卡落 spec-maker 一支，唯一 id `p10-normal-package-runner`）｜卡成稿、要发审查那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch` 与已写好的卡｜同源独立与异源两路同时发出，彼此不看发现；已知处只引用，设计只写差异｜不把审查与设计并行、不设 3KB 硬帽、不替其它四支 | T001/T002/T003 |
| N-014 | 单元交付统一三件：聊天方案卡、审查原件、业务产物 | `decision-log.md#工作包-10核心流程技能重写`（第 60 行）；需求 24 | 五支单元在聊天贴适合本技能的方案卡，交真实审查原件和业务产物；贴卡不等确认。十一格和日志十项仅decision-maker；取消卡版本指纹，保独立署名、真原件与失败。 | `五支单元作者`（本卡落 spec-maker 一支，唯一 id `p10-normal-package-runner`）｜单元交付那一刻、聊天贴方案卡的同时｜`skills/wh-review/SKILL.md` 与本次当包三处业务原件｜聊天里有方案卡、真实审查原件与业务产物三件，贴卡不等确认｜不给 spec-maker 加十一格与十项前置、不加卡版本指纹 | T001/T002/T003 |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md#工作包-10核心流程技能重写`（第 56 行）；需求 20；原 1808 | 同一份技能每次执行走同一条路；新人只读技能能完整走完，不靠猜、不跳步；只改措辞、只减字数、只把字段填满不算达成。 | `五支单元作者`（本卡落 spec-maker 一支）｜写七段正文与派审查那一刻｜`skills/spec-maker/SKILL.md` 七段与本卡验收 1｜七段各写输入、动作、产物、完成信号、失败信号；两版对照按职责匹配的同一输入判新版零靠猜、零跳步｜不把「改措辞」当重写、不设 80 字行宽以外的压字数门 | **T001/T003** |

N-010 在本卡只落 spec-maker 这一支与它自己的七段正文；
其余 11 份技能与本包的 make-decision／build-code 两处根方法归原包与 P3、P6、P7、P9。
N-010 的 AC-ROUTE-003／AC-ROUTE-006／AC-ROUTE-007 等首判仍归 P3、P6、P7；
本卡只承接 N-010 中「新写的 spec-maker 七段按读者能执行的标准写，并用两版对照判不跳步、不靠猜」这一段，
不追签别卡的 N-010 首判，也不把 N-010 的其它子面算进本卡分母。

N-013 与 N-014 在本卡只落 spec-maker 这一支。
decision-maker 归 P4，task-maker 归 P9，phase-maker 归 P7，run-phase 归 P16。
这条分工是 P4 同一句的延续，不另立第二套判据。

## 设计必须逐条有源（唯一判据）

本节随卡保留；与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、字段、节与指针都能指到
   N-001、N-010、N-013、N-014 或 D-1 至 D-4；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
   N-010 的适用范围只到本卡新写的 `skills/spec-maker/SKILL.md` 七段正文
   与验收 1 的两版对照判据；别卡的 N-010 首判不由此句承接。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留；「更稳」「以后可能需要」按答不出处理，删。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用。
   缺一件记 `调研不足`，不许派发。
   已有 `skills/spec-specify/SKILL.md` 的规格写法与
   `skills/spec-plan/SKILL.md` 的阶段写法，只消费、不复制。
   已有 `tools/cli/stage-runtime.mjs` 的 artifact 分支与公开草稿路由。
   已有 `runtime/interface/record-step-evidence.mjs` 的唯一私有 writer，
   已有 `REVIEW_TRACKS` 与 spec-maker 单元身份登记。
   缺的是普通第四步的真实 caller 与五处登记、normal 未索引 Phase 的先存、
   normal4 原始读回经同一 writer 入库。
   不能复用旧包作者：旧作者收敛完仍缺实施文件，第五步还要另写。
4. **明令禁止的形态**：为跑通工具增设字段，或为让检查器读到而新增
   schema 与中间层；与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 新角色七段正文、bundle 与 normal4/5 真实 caller | N-001；工作包四 D-1、D-2、D-4 | 普通仍用旧包作者，谈完不能当包交文件 | 保留 |
| 三物顺序、同 writer、保旧写集增量 index、保存窄接缝 | N-001；工作包四 D-2、D-4 | 只有索引或 Phase 存不了，前包导航被覆盖 | 保留 |
| catalog、reuse-registry、skill-deps、move-map、manifest 五处登记 | N-001；工作包四 D-3 与登记未决 | 新技能被便携闭包静默漏载，没有实际调用 | 保留 |
| 唯一私有 writer 承接 normal4 原始读回 | N-001；需求 11 的「找到首改和恢复」 | SM 直接写 store 或旧 root CLI 绑不上 flow；现 owner/source 真接线不可省 | 保留，只扩现 module 单路径 |
| 统一规则消费、真实审查与贴卡、整法消费 | N-013、N-014；001 的 2404、002 的 2640 | 重做已定判断或只有路径，没有可接手最终件 | 保留 |
| 目标断言、B5 窄 TCR、公开保存正反与独立业务读回 | N-001；验收十一的正反例 | 删除 caller 仍能伪绿，旧轻档保护受损 | 保留 |
| 新 provider 面、route、schema、进度对象、独立写法手册 | 无当前消费者，现 read／append／唯一 index 已等价承接 | 只为工具方便，删掉不损原需 | 删除候选，不建 |

F5 不加新门；F8 只补真实 caller 与最窄保存分支。
F10 用既有窄合同回归与完整业务读回，不造自动评测平台。
F11 不让辅助质量成为继续修复许可。

## 这一 Phase 交出什么？

一句话：普通包由同一个新作者当场交出规格增量、独立 Phase 与索引行。
下一位照这三处定位首改与恢复，不用回头补计划阶段。

- **本 Phase 结果**：`skills/spec-maker/SKILL.md` 的七段动作可被 reader 读到。
  五处登记让便携闭包真的带上新角色。
  `flows/normal/SKILL.md` 第四步派新作者，第五步同实例续写。
  `stage-runtime.mjs` 的 artifact 分支对 post 普通合法 Phase 先存。
  `record-step-evidence.mjs` 让 normal4 原始读回经同一私有 writer 入库。
  对应原问题 D-1 至 D-4。
- **非目标**：不把三处文件拆成三张各自不能交接的票，三者同一上下文交接。
  不重写 P6、P7 的写法；文件审与汇合归 P11、P19，本卡不替它们判通过。
  不改受保护路径（全路径见「每个文件由谁改」），不新增公共行为。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `skills/spec-maker/` 不存在（`ls skills/spec-maker` 退出 1）。
  `flows/normal/steps.json` 第四步 `observable_result` 首句仍是旧作者，
  第四／五步 `skill` 为空，见「受保护的现读数」。
  `catalog.yaml`、`reuse-registry.md`、`skill-deps.yaml`、`move-map.json`
  里 `spec-maker` 各命中 0 次；e2e 与 B5 的读数见「怎么验证」。
- **改动后**：第四步读到 `skills/spec-maker/SKILL.md#ordinary-package-work`
  并派出新角色；第五步同实例写三物；普通未索引 Phase 可先存；normal4 读回入库。
- **与相邻 Phase 的边界**：P9 交七共享文件与共用任务标准。
  P11 接本卡三物做本包与全套审；P12 接 P11 的规划侧。
  本卡只写普通增量，保规划与复杂分支字节。
- **主要风险**：最大风险是把「有目录、有登记」写成「新角色已在跑」。
  替代走法只登记不换 caller，不选它，因为第四步仍派旧作者。
  选中走法同时动方法、步骤表与两处私有分支，代价是逐处保住前写者字节。
- **下一步**：lead 按「每个文件由谁改」指派唯一实施者、独立判者、
  独立测试 owner 与合同 owner。
  缺件只停受影响面，其它安全工作继续。
- **动手前必读**：`skills/spec-maker/SKILL.md`（未来件，先读本卡任务 1 的七段）、
  `workflows/make-decision/flows/normal/SKILL.md:55` 至 `:73`、
  `tools/cli/stage-runtime.mjs` 的 `isDesignArtifact` 与 artifact 分支、
  `runtime/interface/record-step-evidence.mjs` 的
  `definition`、`main` 与 `checkStep`。
- **未决事实**：普通真实输入尚未取得，采集协议、owner 与时点见「实物供件」。
  077 外审涉 P10 的条数与未复核覆盖见「下一消费者拿什么继续？」。

### 开工就绪表

本表只写本 Phase 的增量；机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | planned: quality/tests/p10-readiness-head.output；输出当次 HEAD，分支与归属另由独立者读回 | 机器 | lead 派发前指定的唯一实施者 |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs` | 0 | planned: quality/tests/p10-readiness-runner.output；同一本地 runner 字节摘要 | 机器 | 本地测试环境 owner |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | planned: quality/tests/p10-small-bytes.output；只捕获两件当前摘要，不据此判未变 | 机器 | 唯一实施者；独立测试者复读 |
| 前序标准、索引与 reader 交回全文与独立原件；本次 before/after 完整方法版本、登记与三物映射 | 未核实 | planned: quality/evidence/build-code/P10/input-manifest.json；逐物映射实源与 append ref | 人 | P3、P6、P7、P8 提供，本卡实施者接收，独立测试者核 |
| 当前普通样本原话、范围、真实选择与原包输入；完整三物与接手原答 | 未核实 | planned: quality/evidence/build-code/P10/ordinary-input.md；历史复杂选择不能代此原答 | 人 | lead 提供，独立测试者核；作者启动前 |
| 首卡公开读取：`node tools/cli/check-stage-steps.mjs --read-step-skill=skills/spec-maker/SKILL.md#ordinary-package-work --stage=make-decision --step=4 --task-path=<真实样本任务根> --material-root=<真实样本材料根> --commit=<首行探针实取 HEAD>` | 未核实 | planned: quality/tests/p10-normal-first-entry.output；读到 skill 指针与 step_slug=module-convergence | 人 | 独立读者；先核真实 CLI 参数 |

本次设计方法回执是 `quality/tests/2026-11-30-256-p10-step6-method-read.json`。
它只证明当次读取声明方法，不证明未来普通业务或质量通过。
机器行的非空输出不补业务审、方法消费或原确认事实。

## 这一 Phase 给谁用，什么时候用？

`spec-maker 作者`（唯一 id `p10-normal-package-runner`），普通第四步派出的实例。
触发：普通第四步把已拆好的包、已定方向、真实已答与未定轴交过来，
由 spec-maker 在本步自己完成剩余收敛并写方案，不是等 decision-maker 收敛完再接包。
真实输入：`specs/delivery-quality-routing-cost-20261130/decision-log.md`
的该包决定段与已定包的实源。
看到的变化：本包 spec 增量、独立 Phase 文件与索引行三处同时存在。
于是下一位能据它们定位首改、输入与恢复。
不做什么：不重做已定决策、不写 Phase 之外的实施代码、不替 P11 文件审。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回。
这一时刻只覆盖「走完一包并交三物」，两版方法对照与保存正反另在验收 2 至 4 判。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；行位只是 2026-12-02 的快照。

| 材料或锚 | 用途 | 时机 |
| --- | --- | --- |
| [规格验收十一](../spec.md#验收-11普通逐包交完整三处文件)与[需求 11](../spec.md#需求-11普通每包交实施文件) | 三物对象、正反例与判者身份 | 开工与独立判读 |
| [需求 23](../spec.md#需求-23减少重复审查两路并行)、[需求 24](../spec.md#需求-24单元交付三件) | 两路审查、无 3KB 硬帽、三件与取消指纹 | 写审查与交付动作前 |
| [工作包四](../decision-log.md#工作包-4普通任务一次出方案和实施文件)第 5 段 D-1 至 D-4 | 已定方向与旧字面冲突的适用边界 | 写卡与修复 |
| 任务根 `quality/evidence/build-plan/source-recovery/` 的 001 至 005 | 真实原话、采纳与最终确认 | 首改前 |
| `workflows/make-decision/flows/normal/SKILL.md:55` 至 `:73` 与 `flows/normal/steps.json` | 第四／五步现正文、小改支路与两处确认 | 改声明前 |
| `tools/cli/stage-runtime.mjs` 的 `isDesignArtifact`、artifact 分支、`materialFilesForCohort`、`isPhaseMaterialFile`；`runtime/task/final-chain-runner.mjs:1059` 与 `resolveLevel` | 保存顺序、level 读取与拒绝面 | 写保存分支前 |
| `runtime/interface/record-step-evidence.mjs` 的 `definition`、`main`、`parseArguments`、`checkStep` | 唯一私有 writer 与 CAS／来源校验 | 写读回入库前 |
| `skills/spec-specify/SKILL.md`、`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/index-template.md` | 只消费唯一写法与索引模板 | 写七段正文前 |
| `skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/SKILL.md#unit-artifact-routing`、`skills/wh-review/contracts/unit-card.md`、`skills/wh-review/contracts/build-plan.md` | 现单元身份、完整三物对象与卡面边界 | 核对身份前 |
| 冻结测试源、556 传输件与 549 RED | 三件事实与重建方法见「已预写目标测试」 | 首改前，交独立测试 owner |
| P4、P6、P7、P8、P9、P11 六张卡 | 上游写法、共享写序与下游审接口 | 写卡与定序 |
| 任务根 `quality/evidence/build-plan/test-preparation/2026-11-30-002-minimal-real-capabilities-guide.md`、`quality/evidence/build-plan/closeout-guide/2026-11-30-003-unit-review-route-budget.md` | 真实 runner、独立完整消费与未派外部限制 | 写测试与派发前 |

### 实物供件怎样交，缺了谁补？

上游在本阶段首次修改前交回当时完整方法与独立验收原件，接收者读同一对象。
共用规则、规格、阶段、兼容四个提供者分别是阶段三、六、七、八父代理：
同版内核与四现 consumer、唯一标准与真实作品、完整 Phase 写法与首判、
现 reader 已验结果与当前字节；本卡创建第五角色，接同一口径，
不能把不存在的新角色反交前序首判。
分型与意图提供者是阶段二父代理：P2/T001 交真实分型供件与需求原句／
意图翻译映射；本卡只消费，不改拆包标准。
共享前写提供者是 P9 阶段：七件最后写主现为 P9/T001（catalog、reuse、
move-map、manifest）与 P9/T004（stage-runtime、skill-deps、e2e 受让面）。
七件最后增量交回后本卡 T001 才接手；Task 依赖因此增加 P9/T001 与 P9/T004。

普通真实输入的唯一采集 owner 是未来 lead，时点是完整业务作者实际消费前。
候选边界读任务根
`quality/evidence/archive-note-20261119-decision-log.md` 的 523 行与 537 行：
523 行原问题是测试默认用真实产品库、没有数据规划；
537 行已答为选 C、数据内容归测试标准 owner、build-plan 只写四件事。
535 行两审计未取得，不能当已读；旧方案与点评不作作者答案。
lead 只交原问题、已答边界与本次真实答复；P6、P7 已验作品只作能力供件。

未来 lead 在现真实、认证且可 review 的新 Task 入口就绪后，
沿原入口取得本次真人 normal 选择、当前范围与原答 ref；
不用普通 type 标签替四档选择，不模拟人答，不以 controlled 身份代替真人。
归档原本 complex，只供问题与边界；旧 complex 选择不盖本次对象。
新选择非 normal 或缺答时只停该普通消费，回同一 lead 补来源；
不另建 Stage、问卷、权限字段或预签名。当前尚未取得该原答。

首生产 hunk 前必须保全前写者完整 before 方法组及相配依赖：
正文、规则、模板、脚本与实际逻辑路径成组保存并读回。
缺组先回原 writer 恢复；真实输入可在 before 保全后、业务消费前取得。

T001 同一 producer 交同次 spec 全文、全部索引内 Phase 全文、index、
真实选择与原答，并交完整 before/after 方法组与独立首判原件。
独立首判交回后，P13、P18、P19 消费前复用这一已验来源。
原路线两处真确认仍各在真实展示后取得，after 最终稿确认不提前签。
缺件只停对应消费；已有包行、写入集与共享定义由原持笔者在下一包前交全文。

### 共享前写怎样进入现有依赖图？

执行顺序 P9→P10→P11；Task 为 P9/T001→P9/T004→T001，只读准备可并行。
P9/T001 与 P9/T004 的内部先后由 P9 承接，本卡不新增 Task 或反向依赖。

P9 七件的最后写主在最后增量后交完整当前字节与保护：
`docs/architecture/move-map.json`、`repo-skills.manifest.json`、
`skills/catalog.yaml`、`skills/reuse-registry.md`、
`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`、
`tools/cli/stage-runtime.mjs`、`workflows/make-decision/skill-deps.yaml`。
T001 首 hunk 前实际打开这七物取得完整 before，只加本卡普通增量，
保 P9 的规划写入、登记、原测试与目标外字节；缺物回 P9 原提供者。

P9 把 `workflows/make-decision/SKILL.md` 当前根方法直接交 P11 原写主；
P10 不新增该根写集，P11 沿 P10 前置继承 P9 先写关系再交 P12。
原十九路径全保；Root 为 077[30] 授权追加唯一现私有 writer 路径，现完整写集二十。
19→20 与新增件的实读见任务根 `quality/evidence/build-plan/spec-author/`
的 `2026-11-30-160-private-owner-twenty-local-observation.json`。
新摘要与索引由唯一作者同步，新增路径不造反向依赖。
T001 的目标、唯一 oracle、AC、Source 与冻结评分源保护保持。

## 每个文件由谁改，先做什么？

未来唯一实施者由 lead 在 build-code 派发前指定，测试与审查只读产品文件。
完整有效路径集合只在索引本行；本节逐文件解释动作和实际消费者。
20 条路径与索引行一致；允许写集不是每条都必须制造 hunk。

| 文件 | 本卡增量和 consumer | 写主与依赖 |
| --- | --- | --- |
| NEW `skills/spec-maker/SKILL.md` | 七段动作：接包、调研收敛、澄清、规格增量、独立 Phase、索引行、交付；同实例交三件 | 本卡唯一实施者新建；P11 只加文件审段并交回当前字节 |
| NEW `skills/spec-maker/skill-bundle.json` | `schema_version=1`、`skill=spec-maker`、`files` 只列 `SKILL.md`；resolver 实际读 | 与正文同一写主；退役时同批退登记 |
| `skills/catalog.yaml` | native 角色、make-decision consumer、依赖闭包；`local_version` 按首版 `0.1.0`，`used_by_stages` 为 make-decision | P9/T001 先交；七件交回后本卡后增本角色 |
| `skills/reuse-registry.md` | 读取正文的真实链接与复用入口，不填元数据 | 同一登记窗口收束 |
| `workflows/make-decision/skill-deps.yaml` | 第四／五步触发 spec-maker；声明 unit-kernel、spec-specify、spec-plan、spec-clarify、wh-review 依赖 | 前序与规划同一共享 writer 串行，保其它依赖 |
| `docs/architecture/move-map.json` | 新正文、bundle、测试职责；补 normal4 consumer、`module_consumer` 与 flow 读源，owner 与删除条件保 | 同一登记 writer 先交，再接 caller |
| `repo-skills.manifest.json` | 只由 build-skill-manifests 从 catalog／reuse 重投影，不手写 | 登记窗口收束后生成，保他人登记 |
| `workflows/make-decision/flows/normal/SKILL.md` | 第四步派新作者，第五步同实例写三处；保澄清四段、小改支路与原确认 | 阶段一／二先交；本卡改第四／五步；P11 后写第五／六／七步并交回当前字节与锚 |
| `workflows/make-decision/flows/normal/steps.json` | 第四／五步 `skill` 指新角色，`observable_result` 换执行者；第四步 `completion_evidence` 换逻辑槽 | T001 写声明，T003 接当前字节改证据槽；保两原 `step_slug` |
| `tools/cli/stage-runtime.mjs` | artifact 分支在读 index 前放行 post 普通合法 Phase 先存；新引入 `runFinalChainCheck` 取 level | P9/T004 先交；本卡后写并重读保规划分支 |
| `runtime/interface/record-step-evidence.mjs` | 复用唯一私有 writer；补 normal4 level／source、同 parser 预检、直接执行 guard；root／CAS／错误语义保 | 本卡同一实施者；不赋 SM 直接 store 能力 |
| NEW `tests/contract/normal-spec-maker-consumption.test.mjs` | 冻结断言：普通首 Phase 先存、补 index、status 读回 | 独立测试 owner 先写并冻结；实现者只读 |
| `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` | 新增认证装配、normal 先 Phase 后 index、私有桥与 receipt 负控、原保护正反 | 独立测试 owner 写新 case；P9/T004 先交当前测试面 |
| `tests/contract/p4-unit-roles.test.mjs` | B5 中 normal 改期望 spec-maker；small、复杂与 planning 按前写者保 | 独立合同 owner 核旧断言并批准窄 TCR |
| `tests/contract/review-materials-contract.test.mjs` | 只按现身份核适用性；旧聊天卡与整 spec 拒例不适用，不放宽其它身份 | 独立测试 owner 判断是否增 case，保原合同 |
| `runtime/review/stage-materials.json`、`runtime/review/schemas/stage-materials.schema.json` | 现身份已由上游登记；只核三物合同与兼容边界，旧新增 unit／card 撤回 | 本卡原登记 writer；默认无 hunk，接线待原 owner 与 P11 |
| `skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/unit-card.md` | 只按现身份引用共用合同，保卡面边界；不把整包降为聊天卡 | 阶段三先交协议；默认无 hunk，整包消费由原 owner 与 P11 对齐 |

- **新增**：`skills/spec-maker/SKILL.md`、`skills/spec-maker/skill-bundle.json`、
  `tests/contract/normal-spec-maker-consumption.test.mjs`（末件归独立测试 owner）。
- **修改**：上表其余 17 条路径；逐条写出本卡动作与真实 consumer。
- **禁止改动**：`runtime/task/material-workspace.mjs`、`runtime/task/task-store.mjs`、
  `runtime/task/task-handle.mjs`、`runtime/evidence/artifact-dir.mjs`、
  `runtime/distribution/runner-release.mjs`、host 与 provider 配置、历史原件、
  `workflows/make-decision/flows/small/` 字节与同输入结果。
  `stage-content-contracts.mjs` 由 P7 改，本卡只消费；不加公共行为或 G-2 豁免，
  不改他人问题陈述模板；实现者不得改冻结评分源及其物化副本。

`phases/index.md` 的「并行与合并导航（人读指针）」只引用本节与 spec。
Task 编号在本 Phase 内从 T001 连续，跨 Phase 引用写全 `Pn/Tnnn`。

### 单元身份怎样被真正的原消费者识别？

现计划阶段的单元身份登记已改为 spec-maker：`materials.unit=spec-maker`，
实际 surface 为 `unit/spec-maker`，真实发生地仍是 make-decision/detail。
合同引用现 `skills/wh-review/SKILL.md#unit-artifact-routing` 与
`skills/wh-review/contracts/build-plan.md`。
`unit_material` 承载完整 `{spec, phase_authorities, phase_index}`：
当前 spec 全文、当前 index 所列全部 Phase 全文 map 与 index。
不能降成聊天卡、摘要或裸指针；单 group 不套阶段 pair，也不产生阶段行。
身份已登记不证明新正文、真实业务或下游消费已实现。

旧「units 缺 spec-maker → 复制 unit/card 及 unit-card 合同 → 拒整 spec/Phase」
方案撤回；其旧聊天卡正例、整包全文反例与重复登记句不再是实施指令。
原 unit/card 只对其真实卡作者适用，不能伪装 phase-maker 绕过整包合同。
写集与摘要见索引行；不能因已有上游登记就自行删路径或放宽
unknown／非法材料边界。
以上只订正当前接口事实与禁止覆写的限制，不提供新的 caller 或私 producer。
整体单元审、normal4 独立读回与 P11 阶段消费者的具体接口由原 owner 与 P11 对齐。
未交回就点名该消费面未完成，不把候选 001／002／003 当已采纳接线或质量通过。

### 受保护的现读数（2026-12-02）

`flows/normal/steps.json` 11 步；第 4 步 `module-convergence`、第 5 步
`write-light-materials` 的 `skill` 都为空。
`flows/normal/SKILL.md` 167 行、18453 字节；e2e 125 行；
`p4-unit-roles` 212 行；`review-materials-contract` 612 行；
`stage-runtime.mjs` 2724 行；`record-step-evidence.mjs` 255 行。
这些文件、`flows/small/` 全字节、`REVIEW_TRACKS` 的 direction 与 detail、
两份根 `steps.json` 与本阶段之外的历史都只读；本卡不接 provider、不改宿主配置。

### 八类影响各是什么？

接口只动原 normal 第四／五步与 artifact 窄分支，七公共行为与两个 review track 保持。
数据只加业务三处共享材料，不增 task facts 类型或第二进度。
权限只消费普通真实选择；聊天卡不推导实施或远端发布授权。
运行时没有新公共入口、新状态、新字段或新执行器。
测试用冻结断言、公开保存正反、私有桥负控与独立业务读回，不把结构当语义。
文档只加新角色七段；规格与 Phase 写法仍只在前序唯一家。
迁移先可读正文与登记再改 caller，保原澄清、最终确认与旧失败。
成本上合格的原三物可复用，原作者修、原判者窄复验，不新开整轮。

## 怎么验证？

混合写集新增真实保存行为与新角色，不能用纯文档 G-2 免目标断言。
`gate_cmd` 只是结构前置，不产出验收结论；语义只能由人读。
本卡所有 `quality/...` 与 `specs/...` 证据路径都相对任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/`
`delivery-quality-routing-cost-20261130`，不写进 W 的 `quality/`。

| 面 | 具名命令或动作 | 本次实读与它证明什么 |
| --- | --- | --- |
| 新链目标 | `node --test tests/contract/normal-spec-maker-consumption.test.mjs`（跑整文件两个顶层测试，不加 `-t`） | 文件尚未落地；历史 RED 见 549：exit 1，`1 !== 0` 落在 `:214` 的保存断言。549 用了 `--test-name-pattern=ORACLE-LIGHT-MATERIALS`，新门禁去掉过滤 |
| 公开保存与私有桥 | `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/e2e/stage-runtime-five-stage-e2e.test.mjs`（跑整文件） | 2026-12-02 实跑 13 passed；新 case 加进同一文件后由整文件命令选中 |
| 澄清与原顺序 | `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: step5 consumes clarify before deciding whether to ask'`，**并核实跑行数** | 该 pattern 实测只匹配 1 条（`:408` 循环生成）。但 vitest `-t` 零命中是 exit 0 加全 skipped，所以本条不算通过，除非输出里 `Tests` 行显示 `1 passed`（不是 `30 skipped`）。判者读 `Tests` 行，不读退出码 |
| 角色窄合同 | 两步：先 `node --test --test-name-pattern='B5 根步骤表' tests/contract/p4-unit-roles.test.mjs`，再 `grep -q "✔ B5 根步骤表的结果首句写出执行者与技能"` 该输出 | 该 pattern 实测只匹配 1 条；整文件现有 14 条、12 passed、2 failed，红是 B12 异源归属分路与「四个阶段技能写清上下文与派发」，与本卡目标无关。`node --test` 的零命中会**报 1 条文件级 pass、exit 0**，所以只跑第一步等于没跑；必须核输出里出现具名 `✔ B5 根步骤表…`。把用例名换成错名后整条命令退 1（2026-12-02 实测） |
| 单元合同回归 | `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/review-materials-contract.test.mjs` | 2026-12-02 实跑 54 passed；整文件，无过滤 |
| 真实材料 | `node tools/cli/run-checks.mjs --material-root <本次普通样本实际材料根>` | 正常三物可读，删 Phase 点名缺文件；机械事实不代业务判定 |
| 登记投影 | `node tools/cli/check-skill-consistency.mjs --root <执行时认证工作树>`；`node tools/cli/build-skill-manifests.mjs --check` | 读 reports 与真实 projection，不以 exit 0 或孤儿目录作装载通过 |
| 业务与表达 | 本卡验收 1 至 4 的独立回放与独立接手原答 | 三物可开工、坏例被指出；未执行不填通过 |

### 假绿门禁怎么处理的？

旧卡有三处同形病灶，本卡逐处换掉，并补上本次实测发现的第四处：

1. `-t ORACLE-LIGHT-MATERIALS` 在 e2e 零命中：13 tests 全 skipped、exit 0。
   新卡把 e2e 门禁改成整文件命令，不加 `-t`。
2. 旧四段 pattern 实测只命中后三段具名 describe，得 8 passed / 46 skipped。
   旧命令与读数复跑件见 HEAD 版 P10 第 555 行
   （`git show HEAD:specs/delivery-quality-routing-cost-20261130/phases/`）。
   新卡把该回归改成整文件，得 54 passed，目标由冻结测试整文件承担。
3. `B5` 是 T001 的目标断言，clarify 是回归守卫，整文件各有既有红。
   新卡保留 `--test-name-pattern`，写明实测各只匹配 1 条，
   读者不会把 skipped 或旁路 passed 读成目标通过。
4. **（本次审查新增）`node --test` 的零命中也是假绿**：实测
   `node --test --test-name-pattern='ZZZ_NO_MATCH' tests/contract/p4-unit-roles.test.mjs`
   报「tests 1 / pass 1 / fail 0」、exit **0**——零命中被报成一条文件级通过。
   所以凡用 `--test-name-pattern` 的机器行，一律要求输出里出现具名
   `✔`／`✖` 的该用例行；只剩文件级行就按「没跑」记，不看退出码。

纪律一句：门禁要么跑整文件，要么写明 pattern 实匹配几条**并核实输出里
真出现该具名用例行**。退出 0 且没有目标测试运行，不算通过。
`node --test` 与 `vitest -t` 的零命中都退 0，两者都必须补「实跑行数」这一核。
新 case 或 B5 的窄 TCR 未落地时，门禁仍全绿；那不是本任务的 GREEN，按未执行记。

### 已预写目标测试的真实供件与保护边界

冻结源由原提供者 plan-test-preparation 持有，供独立测试 owner 与实施父消费。
它是原逻辑路径 `tests/contract/normal-spec-maker-consumption.test.mjs` 的同源具象化，
不新立 oracle，也不把副 worktree 路径加写入集或 index。
原源 236 行、13340 字节。
sha256=`a28620cd591ee2ce99f9e0ad0cffc57f4508b191ce4b5de71963e860c7b9206b`。
索引见任务根 `quality/evidence/build-plan/` 下 `worktree-consolidation/` 的
`2026-12-01-009-s-preserved-source-and-reconstruction-index.json`。
556 的 242 行 raw diff 是同一源的不可变传输件，不是可执行 mjs。
恢复方法：从单个 newfile hunk 内逐行剥一个前导 `+`，保 LF 与末 LF，
恢复 UTF-8 buffer，先核 009 所列字节与 sha，再用现 `createTrackedTempDir`
在 W 的 `tests` 之外以同 basename 临时物化；文件以 `flag:'wx'`／`mode:0o600`
独占创建，不以 tracked-temp marker 属性代替；原 tester 同生命周期实读、
hash 与消费，终态回收；物化副本只作原评分输入。

**两件事不要混（本卡此前写得含糊，2026-12-02 审查 F-09 指出后补明）**：
① **门禁执行路径只有一条**：冻结文件由独立测试 owner 在 T002 首改前落到
W 的 `tests/contract/normal-spec-maker-consumption.test.mjs`（该路径已在本卡
「新增」写集里）。T002 的 `gate_cmd` 只在 W 根按这个相对路径跑；
② 上面那段「在 W 的 `tests` 之外临时物化」只是**取回源字节时的校验动作**
（核 009 的字节与 sha 一致），它**不是门禁的执行路径**，不得替代 ①。
若 ① 未落地而只有 ② 的物化副本，T002 的 RED 记 `incomplete`，
不把「找不到文件」当目标失败，也不把物化副本上跑出的一次通过当 GREEN。

549 的观察身份：cwd 为副 W
`/Users/Hugh/Hugh/Project/workflowhub-build-plan-test-prep-20261130`，
`WORKFLOWHUB_T011_SOURCE_ROOT` 为 `/Users/Hugh/Hugh/Project/workflowhub`，
`source_head` 为 `165b422b44063fbefac469425277c7648dc28498`，exit 1。
这是设计 RED 观察身份，不能固化未来 GREEN。
测试 13 至 21 按实际 sourceRoot 导入 runtime／入口 reader 并执行该根 CLI，
175 至 179 保 source_root、head 与 runtime 摘要。
未来提供者须在首 hunk 前供实际实施 W 的 `currentSourceRoot`、依赖与代码读回；
环境变量必须指该 root，不偷指旧 main、旧 base 或未改副本，不隐式装依赖。
独立测试者保真实 cwd／argv、source_root、HEAD 与当前代码摘要。

012 与 013 是独立规格与规范原判，014 是六项交回；三件在任务根
`quality/evidence/build-plan/test-preparation/` 下，文件名以 `2026-11-30-012`、
`-013`、`-014` 开头。它们只定 549 的范围，不另立 oracle，也不证明完整业务。
fixture 取 sourceRoot HEAD 建 baseline worktree；须核 main ref 存在且对象可达。
实际 source 分支可非 main，不要求 merge；W 未提交定义与数据不自动进入。
CLI 字节加 HEAD 身份不等于方法组匹配；须核代码、定义、模板、数据、依赖成组，
错配回原 owner 最窄 setup，不自动 overlay，也不向用户索取内部参数。
该 RED 在隔离 W 取得，认证 W 未纳入。
549 只停在该处 named RED，成功路径 216 至 226 尚未执行；
status 只报材料在场，不报 body 或业务质量。
该 RED 只覆盖首 Phase 与 index 前置这一缝，
不证明新角色实际调用、完整三物、两确认、dispatch、负例保护、前后全文或接手。
源文件 mode 600 仍由 owner 可写是旧观察；取回源字节不证明当前物防，
分副 W 或注释不是物理禁写。
原提供者在首 hunk 前负责登记交接、测试物化、依赖供齐与禁写隔离，并交读回证据。
实现者不得写冻结源及其物化副本；保护未建立就保首 hunk 前置未完成，
回原提供者，其它安全工作继续，本卡不声称已部署物防。
实际安装或宿主强制若超原提供者 scope，回 Root 合法实施组织者完成。
缺物或当前代码不适用，回原 oracle owner 最窄合法装配或必要 setup TCR，
不改评分求绿；改断言、方向或评分仍回原 TCR 与独立 owner。

### 保存与入库测试夹具如何真正到达目标？

现 e2e 文件 125 行，没有认证可写入夹具；缺任务路由与 `retired review:risk`
都在 artifact 前返回，不能冒本卡现成装配。
未来先读前写者当前文件，已有等价已验装配则复用；否则在同一 e2e 文件内按
`tests/contract/light-material-set.test.mjs:19` 至 `:37` 现方法加私有局部 fixture：
真实 Git baseline、`task/workflowhub/<受控task-id>` 分支及 existing worktree，
`createTask` 绑定 post／workspace_root／target_repo_root，
`initializeTaskStore` 提供真实 facts，材料根为 `worktree/specs/<同task-id>`。
隔离本地 env；受控 choice 明确 controlled 非真实用户授权，不写本任务真实事实。
选择输入沿 `final-chain-runner.test.mjs:114` 至 `:121` 现方法：
安全原 ref、入口 JSON 七 flags 与 scope／change_kind／independent_units／
risk／credentials／dependencies／acceptance 七事实源，与同材料根最新选择对应。
该例原 fixture 并非公开认证 worktree，不能单独冒用。
正例：reader 认 declared normal 后 `run:draft` 先存 Phase、读字节、补 index，
再由原 reader 核三物；受控保存不代真实业务试写。
负例：level 缺失、level=complex 不得放行；small 未索引拒、原已索引合法保存保；
pre／history／越界／别名／symlink 原拒。
目标失败须到 artifact 保存或读回断言；身份、导入、setup 或 ENOENT 另记。
Phase 正文有真实八问 Task，先核认证身份与解析成功，不用前置 setup 冒目标 RED。
`runFinalChainCheck` 由 `runtime/task/final-chain-runner.mjs` 导出，
现 `stage-runtime` 0 命中，属新增 import；它还读整链并跑本地 Git 查询，
不是零成本分类器。显式传认证 taskPath、materialRoot 与 workflowRoot，只消费 level；
不据其它环未完成拒 draft，读取异常保原错误，开销执行时实记。

### 私有 owner 桥的针对性正反怎样验？

均未来执行，同原 e2e 认证 post／Git／task 装配，不改冻结评分源或唯一 gate。
受控 human 原件只证接口读写，不冒真实独立业务。
正例沿 public→私有链登记，核仅 normal `source#module-convergence` 一槽及幂等，
ref／hash／reader 事实对应，root 与其它 task 字节不动。
同例连续交两个不同真实原件：首次绑定、同 ref 幂等、替换与旧 ref 留存
按任务 3 的 CAS 规则核；`--check` 只认所选 source；
原 root 无 material-root 与 normal 缺根两个拒例分别核。
内外 wrong-stage、错 criteria owner、错 reader 等拒绝面见任务 3 场景。
SM 自签、与真实发送者不相配、独立来源不可核，由合法阶段执行器按实际来源判断。
无真实 dispatch／伪 receipt、改 argv／command／cwd／task／exit／时间／output、
取消超时截断、历史 receipt 及 outer 记证冒 inner 业务均不得通过原 program。
无 stage、ref 越界／别名／symlink／多 link、变更无 CAS／错 CAS／双槽沿原错误，
每次拒绝比较 facts 与原件完整前后字节。
现 help／七 public 列表不受 import 副作用；原 root／build-code 私有 CLI 与 small 回归保。
用现 `buildRunnerRelease`／`validateRunnerRelease` 查真实闭包并从同发布根跑受控正例；
不据源码 import 或本计划称已装载，不部署或启用宿主。
这些 case 随本卡 e2e 命令选中并保实际收集与失败原件。

#### 阶段执行器用哪个现有命令？

未来由阶段执行器以当前实际 project、task 与 taskPath 调用，非本设计任务现在执行。

```sh
node tools/cli/stage-runtime.mjs verify --action=execute --stage=make-decision \
  --project=<实际project> --task=<实际普通task> --task-path=<认证taskPath> \
  --input=<本task不可变owner调用原件>
```

input 只用现 argv 与 slug；`--no-receipt` 只指真实 human 读回。
actualReader 与 action 取自实际独立读回原件，不从 SM 自报拼值。
outer verify 捕获只证记证命令真执行，不能把 outer receipt 冒 inner 业务。
阶段执行器按真实派发、署名与来源核原件与独立性，消费现 task-store 的私有能力。

### 失败与回滚

窄 TCR 由未参与开发的合同 owner 批准，记录 reason、impact、旧新断言与原 ref。
缺批准不改冻结测试；不使用 npx 下载，不做全量回归，无需账号、生产数据或浏览器。
本卡不新增无人逐步调用的自动触发，也不新增对外发送。
本地材料落盘有持久副作用：应分别证普通分诊、实际三物处理、
公开写入与接收者读回。发送侧 capture 不能兼作接手者原答；
外部 provider 派发如实沿独立失败事实留缺口。

失败只回受损原对象，不覆盖前包和前序作者字节。
resolver 漏新技能时停该装载面，由同开发者补登记闭包，接收者重读同一正文。
同 writer 在第二包后重写 index 时停该包交接，恢复前包行和路径列，
只补当前行，同 reader 定向复验。
规格写完但 Phase 公开保存失败时保已写 draft 和真实错误，
同 writer 修原 artifact 窄分支，再存 Phase 和行；三物齐前不送审。

回退触发为旧包路径丢失、轻档行为变化或合法普通保存被错误拒绝。
先撤本卡 normal 新增 caller，再撤保存 hunk、新角色及仅本角色登记增量。
用前写者交回的实际 before 逐 hunk 恢复；保规划分支、他人 dirty 字节与原失败。
不整份 checkout 共享文件，不删历史原件。
恢复后复放原正常与坏例、相同轻档输入，并重跑本卡验收 1 至 4 的原命令。
具名承接尚未指派，由 lead 在 build-code 派发前定唯一实施者、独立测试者、
独立测试 owner 与合同 owner；截止取本阶段交回前，原始输入缺失回其提供者。
不可逆步骤 N/A：本卡只改仓库内文本与本地保存分支，
没有写库、发布、改权限或删版本控制之外内容的动作。

## 下一消费者拿什么继续？

- **下游**：P11 普通文件审作者在真实三物保存后取得文件与读取入口，不代产。
  P11 拿到：作者身份、本包原需／意图／已答 refs、当包 FR／AC／追踪锚与全文、
  实际 Phase 路径与首动作／验法／写集摘要、index 完整路径与本包行、
  已完成包接口与共享定义全文。
  P13 取 normal 分析对象；P18 取普通三物作日志后写供件；
  P19 只消费本卡 AC-ROUTE-011 的首判与最终字节相容性。
  残余与未闭环：普通文件审四面与全套五面由 P11 实现，本卡不假报已发生。
  077 外审 38 条 findings 有 16 条涉 P10（任务根
  `quality/reviews/2026-11-30-077-build-plan-document.json`）；
  本轮未逐条复核其输入覆盖，该覆盖按未附记，不伪回填。
- 缺任一业务物回同一 spec-maker 补同一对象。
  文件审未收敛只不交下一依赖包，无关安全工作继续。
  最终阶段取本卡首判、装载限制和实际三物，不补本卡漏做的生产或首判。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成三个任务。
一个任务是能独立开发并独立验收的增量：做完一个就跑它自己那次回放。
切法不按文件、不按步骤：任务 1 交方法与登记，任务 2 交保存接缝，任务 3 交读回入库。
三个任务的验收范围都是 `AC-ROUTE-011` 的子集，不凭空多出 AC。
审查与终末验收仍按 Phase 一次；编号本 Phase 内从 T001 连续分配。

### 任务 1：普通第四步真的派出新作者，五处登记让便携闭包带上它

为什么做：普通第四步仍派旧包作者，收敛完没有实施文件。
只建目录或只写登记字符串，第四步还是旧作者，真实任务谈完接不了手。
谁在什么时候用：`p10-normal-package-runner`，普通第四步把已拆包、已定方向、真实已答与未定轴交过来、由本实例自己完成剩余收敛那一刻。
真实输入：`workflows/make-decision/flows/normal/steps.json` 第四步声明，
与任务根 `quality/evidence/build-plan/source-recovery/` 的 004 原需。
交付什么：七段正文、一份 bundle、五处登记；第四步的
`skill.file`／`method_anchor` 与 `observable_result` 指新角色，第五步同实例续写。
失败信号：目录与登记在、第四步仍写旧包作者，或 bundle 漏登记致闭包丢技能。
不做什么：不改保存分支（任务 2）、不改读回入库（任务 3）、不改轻档与其它路线。
前置：P9/T001 与 P9/T004 交回七件当前字节；P2/T001 交分型与意图供件；
P6/T001、P7/T001 交回两份写法。
B5 窄 TCR 由 lead 具名的合同 owner 在首 hunk 前批准并落地，
批准原件落任务根 `quality/reviews/` 当日编号；未批准不起 RED。缺件只停本任务。
**另需产品边界授权**（见「包四旧保字面条款怎样服从真实来源？」末段）：
改第四步正文与第四步旧证据槽的窄例外，须由原决定人或 spec 权威具名 owner 批准；
该件未取得前本任务不落首 hunk。两件批准是不同的两件，不能互相顶替。
怎么做：先读 normal 第四／五步与 `steps.json` 的现声明。
建 `skills/spec-maker/SKILL.md`，在「普通包怎样收敛并当次交三物？」前
放 HTML 锚 `ordinary-package-work`，正文写七段动作、状态与失败，不留空标题。
七段是接包、调研收敛、澄清、规格增量、独立 Phase、索引行、交付；
各写输入、动作、产物、完成与失败信号，按下表，不写成七个空标题。

| 段 | 输入 | 动作 | 产物 | 完成信号 | 失败信号 |
| --- | --- | --- | --- | --- | --- |
| 1 接包 | 第四步交来的包原需、已答与未答、当前 spec 与 index | 读真实入口与原答，核包边界 | 本次接包记录 | 每个承重输入能指到内容、提供者与到达点 | 缺输入仍往下，或拿摘要当原话 |
| 2 调研收敛 | 已登记调研与当前日志 | 只核真未知，收敛方向并写已定判断 | 已定判断与未定轴 | 不重比已定轴，未定轴有 owner | 重述原文当调研，或重开已定方向 |
| 3 澄清 | 未定轴与 spec-clarify 方法 | 读取、分类、十维核对、分支与续步 | 真问题或 trigger=false | 无歧义写 trigger=false 与具名原因；有歧义才发问 | 未答先写、攒问、自答 |
| 4 规格增量 | 当包 FR／AC 源与既有 spec | 调用 spec-specify 补需求、验收与 Appendix A | spec 增量 | 原需→FR→唯一 AC 可追 | 机械新增重复 FR／AC |
| 5 独立 Phase | 阶段唯一写法与已存在索引 | 写具名 Phase、完整 Task 与开工五列表 | Phase 文件 | 首改、输入、验法、恢复可读 | 留假 Task 号或空任务 |
| 6 索引行 | 已有全行与写入集列 | 初始化或追加本包行与导航字段 | 索引行 | 本包行可解析，前包路径未丢 | 重渲染冲掉旧行 |
| 7 交付 | 三物成稿；审查原件由本段的派发动作产生 | 定稿三物与完整审查材料，按两路同批派发，收原件或失败事实，再贴卡交三件 | 三件与原答 | 卡已贴、原件可读、两路同批或异源不可用有 owner | 只给路径不给件，或拿一路冒两路 |

第 7 段的真实顺序是五步，不得把「收原件」写成「输入」：
① 三物成稿并按第 293 行的材料合同**固定完整审查材料**——完整
`{spec, phase_authorities, phase_index}`（当前 spec 全文、index 所列全部 Phase 全文与 index），
不是聊天卡、不是摘要、不是裸指针；
② 用 `skills/wh-review/SKILL.md#author-review-dispatch` 的公共入口
**同一批**发同源独立与异源两路，两路提交前互不可见对方发现；
③ 各自收回真实原件，或按原规则记 `unavailable` 与 owner；
④ 贴聊天方案卡（不等确认）；
⑤ 交三件：聊天方案卡、审查原件、当包三物。
「同一卡摘要」在此只作**两路发的是同一版本**的核对口径，
不替代 ① 的完整材料；审查原件是 ③ 的产物，不是 ① 的输入。
再建 `skill-bundle.json`，最后接入五处登记并生成 manifest。
第四／五步 `skill.file` 写 `skills/spec-maker/SKILL.md`，
`method_anchor` 写 `ordinary-package-work`；保两原 `step_slug` 语义。
第五步同实例续写，不另派规格作者重读整包调研。
怎么验收：验收范围是验收 1，本任务单独可判；端到端三物见验收 4。
证据：类型与落点见卡末「证据」字段，证明 N-001、FR-ROUTE-011、AC-ROUTE-011。
下游（含何时停）：P11 接本任务交回的正文与声明；任务 2、3 只共用只读真件。
第四步仍写旧作者时停并回本卡写主；缺真实包件回任务库原提供者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P4、CARD-P10；N-001；工作包四 D-1、D-2、D-3、D-4；
  需求 11；FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-011。
  N-010 的七段标准与两版对照、N-013 与 N-014 的两路审查与三件都在验收 1 判；
  验收 2 只判公开保存正反，不判 N-010／N-013／N-014。普通 caller 归本卡。
- **输入**：P9/T001 与 P9/T004 交回七件完整当前字节与保护；
  P2/T001 交分型与意图供件；P6/T001、P7/T001 交回两份写法；
  合同 owner 交 B5 窄 TCR 批准件与旧／新断言；
  lead 在完整业务作者消费前供真实 normal 选择、范围与原答（owner 是 lead，
  时点见「实物供件怎样交」）。consumer 是普通执行者与 P11；首改前交，缺件回各原 owner。
- **文件 / 符号**：NEW `skills/spec-maker/SKILL.md`、
  `skills/spec-maker/skill-bundle.json`；
  修改 `skills/catalog.yaml`、`skills/reuse-registry.md`、
  `workflows/make-decision/skill-deps.yaml`、`docs/architecture/move-map.json`、
  `repo-skills.manifest.json`、`workflows/make-decision/flows/normal/SKILL.md`、
  `workflows/make-decision/flows/normal/steps.json`；
  符号是锚 `ordinary-package-work` 与步骤 slug `module-convergence`、
  `write-light-materials`；owner 是 P10 唯一实施者。
- **动作**：开发范围是七段正文、bundle 与五处登记，加第四／五步声明。
  先读前写者字节，再建正文与 bundle；随后补 catalog／reuse／skill-deps／move-map，
  由原生成器重投影 manifest；最后改两处 step 的 `skill` 与 `observable_result`。
  保澄清四段、十维顺序、小改支路与两处原确认；不动第四、五步以外正文语义。
  第四步正文要换掉 decision-maker 专用句（十一格卡、旧收敛清单、旧执行者名），
  换成 spec-maker 的接包与收敛动作，不另立第二套顺序。
- **使用场景**：`spec-maker 作者`（普通第四步派出的
  `p10-normal-package-runner` 实例）｜普通第四步把已拆包、已定方向与真实已答交过来、本实例自己完成剩余收敛那一刻｜
  `workflows/make-decision/flows/normal/steps.json` 第四步声明与
  `quality/evidence/build-plan/source-recovery/` 下的 004 原需｜
  看到正文、bundle 与五处登记齐，第四步指针指到新角色｜
  不改保存分支、不改读回入库、不改轻档。
- **输出 / 失败**：正文与 bundle 可读，五处登记可投影，第四／五步指针可解析；
  失败信号是登记齐但第四步仍写旧作者，或闭包漏载新技能。
- **边界 / 禁止改动**：不改 `runtime/task/material-workspace.mjs`、
  `runtime/evidence/artifact-dir.mjs`、`runtime/task/task-store.mjs`、
  `runtime/task/task-handle.mjs`、`runtime/distribution/runner-release.mjs`、
  host 与 provider 配置、`flows/small/` 字节、两份根 `steps.json`；
  不改冻结评分源及其物化副本。
- **依赖**：P2/T001、P3/T001、P6/T001、P7/T001、P9/T001、P9/T004
- **测试层级 / 技能**：文档装载与角色窄合同为主；
  `skills/backend-testing/SKILL.md#行为测试与证伪` 为方法指针；
  无页面、无网络、无真实库，理由是本任务只改 Markdown、YAML／JSON 登记
  与步骤声明，无运行时代码。
- **场景 / 夹具或服务**：正例是同一份真实包十输入与当前七共享文件。
  反向用例三类：正文留空标题、bundle 漏文件、第四步仍写旧作者。
  副本由测试者用 `createTrackedTempDir` 同进程创建、消费、`finally` 回收。
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='B5 根步骤表' tests/contract/p4-unit-roles.test.mjs > /tmp/p10-t001-gate.log 2>&1 && grep -q "✔ B5 根步骤表的结果首句写出执行者与技能" /tmp/p10-t001-gate.log`
  两步：第一步跑过滤式，第二步断言输出里出现**那条具名 `✔` 用例行**；两步都过才是绿。
- **预期退出码**：RED nonzero; GREEN 0（2026-12-02 两步命令实测 GREEN 为 **0**，RED 时为 **1**）。
  RED 时第二步必红、整条命令退 1，所以 0 是真被断言过的绿。
  **为什么必须两步**：`node --test` 的零命中和单条真命中**都报 `tests 1 / pass 1 / fail 0`、都退 0**
  （2026-12-02 实测同值），「断言 tests == 1」完全无效，必须断言具名 `✔` 行。
  **反证测法**：把第二步 `grep -q` 的用例名改成任意错名（如 `✔ B5 根步骤表ZZZ-WRONG`），
  整条命令必退 **1**（2026-12-02 实测 1）。仍退 0 即说明没在断言具名行，按假绿处理。
  **整文件带出的既有红**：`node --test tests/contract/p4-unit-roles.test.mjs` 整文件是
  `14 tests / 12 pass / 2 fail`、exit 1，那 2 红是 `B12 异源归属分路` 与
  `四个阶段技能写清上下文与派发`（改前既有、归 P4 承接，与本卡目标无关）。
  正因为有这 2 条无关既有红，本任务保留过滤式，而不是改整文件。
  **不许改成整文件、不许删第二步 `grep`**。
- **RED 目标失败**：ORACLE-LIGHT-MATERIALS。断言：B5 要求 normal 的
  `module-convergence` 首句写出 spec-maker 执行者与技能。
  该窄 TCR 由 lead 具名的独立合同 owner 先批准并落地，批准原件落任务根
  `quality/reviews/` 当日编号，附旧／新断言；
  未落地时记 `incomplete`，不得把 1 passed 当 RED；实测 pattern 只匹配 1 条。
- **RED 证据**：四样齐：命令同上；cwd 取实施工作树根；
  TCR 落地后实跑得退出码 1，未落地时该 pattern 1 passed，按未执行记，不算 RED；
  原始输出留 `quality/tests/p10-t001-red.output`。
  归因是 B5 的目标断言失败，不是 setup、导入或收集失败。
- **GREEN 判定器**：ORACLE-LIGHT-MATERIALS。分成两件，各证各的，不许互相顶替：
  ① **B5 只证首句**：该 pattern 的断言只有 `observable_result` 的首句前缀
  （实测 `assert.ok(observed.startsWith("派遣子代理执行 decision-maker 技能"))`），
  它**不检查 `skill` 字段、不检查 bundle、不检查指针解析**。所以 B5 绿只判「首句换了」。
  核实方式是输出里出现具名 `✔ B5 根步骤表…`；零命中会报文件级 pass + exit 0，
  不得据此记通过。
  ② **指针与装载另用两件真件**：`node tools/cli/check-stage-steps.mjs
  --read-step-skill=skills/spec-maker/SKILL.md#ordinary-package-work
  --stage=make-decision --step=4 --task-path=<真实样本任务根>
  --material-root=<真实样本材料根> --commit=<真实HEAD>` 实跑一次，
  原件落 `quality/tests/p10-t001-readstep.output`，须读到同一 file#anchor；
  另交第四／五步 `steps.json` 的 `skill` 字段当前字节（读到
  `skills/spec-maker/SKILL.md` 而非空）。
  这两件任一未跑或读不到，任务 1 记 `incomplete`，不拿 B5 的绿代它。
  ③ 反向行为：把 normal 第四步首句改回旧执行者字符串后 B5 必须红；
  另须构造「只改首句、`skill` 仍为空」的负例并证明 ①绿而 ②红，
  以证明两件确实分治、B5 的绿不是装载通过的证据。
- **证据**：planned: `quality/evidence/build-code/P10/acceptance/index.json` 的
  `AC-ROUTE-011` 第一条 `doc` 行，落点 `AC-ROUTE-011/doc-1/`；
  端到端三物见 `doc-4/`，RED 与 GREEN 原件落 `quality/tests/p10-t001-*.output`。
- **覆盖上限**：只证正文、登记与第四／五步声明可读；
  不证保存、读回入库、两版方法对照与真实业务跑通。
- **停止 / 恢复**：正文留空标题时停该处补正文；登记漏项回同一登记窗口补；
  第四步仍写旧作者时停并回本卡写主；缺 P9/T001 或 P9/T004 字节回 P9 原写主。
- **完成**：前置（不作完成条件）：正文、bundle、登记与命令原输出可回读。
  完成条件（只写效果）：独立读者按第四步真实入口读到新角色并写出首动作；
  验收 1 的两版消费成立；语义未判记 `incomplete`，写判者、协议与落点。

### 任务 2：公开草稿入口让普通首个 Phase 先存，其它路线字面不变

为什么做：现 artifact 分支先读 index，再经 `materialFilesForCohort` 放行已索引 Phase。
新包 Phase 还没入 index 就被拒，只能预造空行，反而制造无效导航。
谁在什么时候用：`p10-normal-package-runner`，规格写完、要保存首个独立 Phase 的那一刻。
真实输入：`tools/cli/stage-runtime.mjs` 的 `isDesignArtifact`／artifact 分支当前字节，
与冻结测试 `tests/contract/normal-spec-maker-consumption.test.mjs` 的受控工作树。
交付什么：post 普通路线在读取 index 前被识别；只有 `declared=true` 且
`value=normal` 才增量放行，small、非普通、pre、history 照旧拒。
失败信号：类型写普通但 level 缺失或 complex 仍放行；或误拒其它路线合法保存。
不做什么：不改 material-workspace 或 ArtifactDir 实现，不扩 `CURRENT_MATERIAL_FILES`，
不新增公共行为、字段或第二进度。
前置：P9/T004 交回 stage-runtime 当前字节；冻结测试由独立测试 owner 落盘。
缺件只停本任务。
怎么做：只改 `tools/cli/stage-runtime.mjs`。
在 artifact 分支、读 index 之前识别 post make-decision 的真实普通路线。
新引入 `runtime/task/final-chain-runner.mjs` 的 `runFinalChainCheck`，
取它返回的 level，只有 `declared=true` 且 `value=normal` 才放行。
该值在 `:1059` 沿现 `levelInput` 读原 ref、入口七事实与最新选择，
再经 `final-chain.resolveLevel` 核真实用户选择。
不取任务类型代级别 normal，不另写分类器，不信调用者自报 mode。
只对 `isPhaseMaterialFile` 认可的根内具名 Phase 准许草稿写入。
复用 `phaseTaskProseGaps`、`ArtifactDir.path`／`writeAtomic` 与身份保护；
small、pre／history、绝对路径、越界、别名、symlink 不得获新增放行。
怎么验收：验收范围是验收 2，本任务单独可判；端到端三物见验收 4。
证据：类型与落点见卡末「证据」字段，证明 N-001、FR-ROUTE-011、AC-ROUTE-011。
下游（含何时停）：任务 3 在同一认证装配上登记读回。
只有索引的结果不冒三物通过；保存成功只证字节已写。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P4、CARD-P10；N-001；工作包四 D-2、D-4；
  验收十一的「保存与读口」；FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-011。
- **输入**：P9/T004 交回 `tools/cli/stage-runtime.mjs` 当前字节与原验证；
  独立测试 owner 交冻结测试与受控工作树。consumer 是普通执行者与 P11；
  首改前交，缺件回原 owner。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs`；
  符号是 `isDesignArtifact`、artifact 分支、`materialFilesForCohort`、
  `isPhaseMaterialFile`、`phaseTaskProseGaps`、`runFinalChainCheck`；
  owner 是 P10 唯一实施者。
- **动作**：开发范围是 artifact 分支读取 index 之前的普通放行。
  先读 `levelInput` 与 `resolveLevel` 现实现，再在读取 index 前插入窄判断；
  只放行 `declared=true` 且 `value=normal` 的 post 普通具名 Phase；
  其它入口沿原允许判断；不扩 `CURRENT_MATERIAL_FILES`。
- **使用场景**：`spec-maker 作者`（普通第四步派出的
  `p10-normal-package-runner` 实例）｜规格写完、要保存首个独立 Phase 的那一刻｜
  `tools/cli/stage-runtime.mjs` 的 `isDesignArtifact`／artifact 当前字节与
  `tests/contract/normal-spec-maker-consumption.test.mjs` 的受控工作树｜
  看到普通首个 Phase 先存成功、index 仍不在，其它路线照旧拒｜
  不改其它路线合法保存、不预造索引空行。
- **输出 / 失败**：post 普通真实 Phase 先存后 index；失败信号是 level 缺失、
  complex、small 或 pre／history 被误放行，或缺参数时猜 normal。
- **边界 / 禁止改动**：不改 `runtime/task/material-workspace.mjs`、
  `runtime/evidence/artifact-dir.mjs`、`runtime/task/task-store.mjs`、
  `runtime/task/task-handle.mjs`、`runtime/stage/stage-content-contracts.mjs`；
  不改冻结评分源、两份根 `steps.json` 与 `flows/small/` 字节。
- **依赖**：P9/T004
- **测试层级 / 技能**：公开 CLI 契约测试为主；`skills/backend-testing/SKILL.md#行为测试与证伪`
  为方法指针；无页面、无网络、无真实库，理由是本任务只改本地保存分支。
- **场景 / 夹具或服务**：正例是冻结测试的受控 post 普通工作树；
  反向用例四类：level 缺失、level=complex、small 未索引、pre／history。
  夹具由测试者同进程建、用、`finally` 回收；原件与交付保留。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/normal-spec-maker-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-LIGHT-MATERIALS。断言：一个合法 post normal 作者
  必须在建 index 之前存下首个 Phase；未改前在 `:214` 失败，549 已观察 exit 1。
- **RED 证据**：四样齐：命令同上（整文件两个顶层测试，不加 `-t`）；
  cwd 取实施工作树根；退出码 1；原始输出留 `quality/tests/p10-t002-red.output`。
  归因是 `:214` 的 `1 !== 0` 保存断言，不是 setup、导入或收集失败。
- **GREEN 判定器**：ORACLE-LIGHT-MATERIALS。分两条命令，各只判自己覆盖的面：
  ①目标命令（同上整文件）：两个顶层测试全过，先存 Phase、再补 index、
  到 `status` 读回 `materials[phaseRef]=true` 与 `missing_materials` 空。
  该文件只有正例、没有反例；**不得把它的绿读成「三类拒绝成立」**。
  ②反例命令：三类拒绝（level 缺失、level=complex、small 未索引）必须由
  独立测试 owner 在同一冻结文件或具名反例文件里先落地、并各自实跑得非零退出，
  原始输出留 `quality/tests/p10-t002-negative-*.output`；反例未落地时
  该条记 `incomplete`，不按 GREEN 记。
  另外「三处字节一致」由 `readFileSync` 落盘字节比对证明（现 e2e 文件的
  既有写法即如此），`status` 只报在场、不报字节；两句判据不得互相顶替。
- **证据**：planned: `quality/evidence/build-code/P10/acceptance/index.json` 的
  `AC-ROUTE-011` 第二条 `doc` 行，落点 `AC-ROUTE-011/doc-2/`；
  RED 与 GREEN 原件落 `quality/tests/p10-t002-*.output`。
- **覆盖上限**：只证首 Phase 保存与 index 顺序，以及三类拒绝；
  不证读回入库、两版方法对照与真实业务质量。
- **停止 / 恢复**：level 缺失或 complex 被放行时停并回本卡写主收紧；
  其它路线保存被误拒时停并恢复原允许判断；
  缺 P9/T004 字节回 P9 原写主。
- **完成**：前置（不作完成条件）：保存分支与命令原输出可回读。
  完成条件（只写效果）：合法普通首个 Phase 真存、index 仍不在、
  public status 读回；验收 2 成立；语义未判记 `incomplete`。

### 任务 3：normal4 原始读回经同一私有 writer 入库，CAS 与越界照原错

为什么做：normal 第四步旧证据口是固定 `convergence-checklist.md` 物理槽。
新角色不产十一格卡与旧清单，拿旧槽写不了真实读回。
谁在什么时候用：`p10-normal-package-runner`，本包独立读回完成、要入库的那一刻。
真实输入：`runtime/interface/record-step-evidence.mjs` 当前字节，
与 `workflows/make-decision/flows/normal/steps.json` 第四步声明。
交付什么：normal4 用 `kind=task_original_ref`、`uri_or_path=module-convergence`
的逻辑槽，保原 facts 项。改 `flows/normal/steps.json` 第 4 步
`completion_evidence`：把 `quality_evidence` 的 `convergence-checklist.md`
换成 `task_original_ref`／`module-convergence`，保留 `facts.jsonl`。
不换会让检查器记 `declarationUnsupported` 并判 `incomplete`。
`--reader-owner` 与实际原件 reader 相配，`reader-action` 写实际读回动作。
CAS 替换用 `--replace` 与 `--expect-sha256`，旧原件留存。
失败信号：新建第二 storing 通道、SM 直接写 store，或旧 root 行冒 normal 完成。
不做什么：不新增证据 schema 或进度对象；
不改第五步原 `spec.md`、`phases/index.md`、`facts.jsonl` 三项。
前置：T001 交回 steps.json 第四／五步声明当前字节；T002 交回保存分支当前字节；
P9/T004 交回 stage-runtime 与 skill-deps 当前字节；
`record-step-evidence.mjs` 由本任务在现字节上改。
缺件只停本任务。
怎么做：只改三件——`runtime/interface/record-step-evidence.mjs`、
`stage-runtime.mjs` 的 capture-tests 预检，以及
`workflows/make-decision/flows/normal/steps.json` 第 4 步的 `completion_evidence`
（把 `quality_evidence` 的 `convergence-checklist.md` 换成
`task_original_ref`／`module-convergence`，保留 `facts.jsonl`）。
这三件就是本任务的文件／符号表所列全部；不改第四项。
在 `definition`／`main` 读实际 task 与 materialRoot 后复用
`runFinalChainCheck` 的 level，`workflowRoot` 取同 Runner。
仅 post、`declared=true`、`value=normal`、step4 且声明为
`module-convergence` 时，取 `flows/normal/steps.json` 该步；
不以任务类型、目录或自报 mode 授权，不要求 wholechain 完成。
原 root／其它 stage／复杂读取保。
`checkStep` 以 `source+stage+step_slug` 精确匹配 `report.workflow_steps`，
不再仅 `stage+slug` 取同名 root 行。
在现 capture-tests 参数校验后、capture 前，只对 canonical argv 且指向
同 Runner 私有 writer 的调用，真实调用私有 `validateBoundStepEvidenceInvocation` 预检。
该 export 在现 writer 内创建，复用同 parser 与来源校验；
task-path／material-root 须对应已认证 task／workspace，内外 stage 一致。
writer 的 CLI main 加直接执行 guard，静态 import 时不跑 main、不污染 stdout。
首次绑定不带 `replace`；相同 ref／字节重放幂等；
后包修订先读旧槽真实 sha256，再在同 argv 追加 `--replace` 与
`--expect-sha256=<实际旧槽摘要>`；过期摘要报原 CAS 冲突。
怎么验收：验收范围是验收 3，本任务单独可判。
证据：类型与落点见卡末「证据」字段，证明 N-001、FR-ROUTE-023、AC-ROUTE-011。
下游（含何时停）：普通执行者与 P11 读同一原件。
依赖者拿不到 ref／slot／hash 时停并回本卡写主；缺 stage 回原 owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P4、CARD-P10；N-001；工作包四 D-2、D-3；
  需求 11 的「找到首改和恢复」；FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024；
  AC-ROUTE-011。
- **输入**：T002 交回保存分支当前字节；P9/T004 交回 stage-runtime 与 skill-deps 当前字节与原错误语义；
  独立测试 owner 交同一 e2e 认证装配。consumer 是普通执行者、单位审与 P11；
  首改前交，缺件回原 owner。
- **文件 / 符号**：`runtime/interface/record-step-evidence.mjs`、
  `tools/cli/stage-runtime.mjs`、
  `workflows/make-decision/flows/normal/steps.json`；
  符号是 `definition`、`main`、`parseArguments`、`checkStep`、
  `appendStepEvidence`、`completion_evidence` 与新建私有
  `validateBoundStepEvidenceInvocation`；
  owner 是 P10 唯一实施者。
- **动作**：开发范围是 normal4 的 level／source 解析与同 parser 预检。
  先在 definition 读 level 与 normal flow 该步，再把 source 传进 checkStep；
  然后把 steps.json 第 4 步 `completion_evidence` 的 `quality_evidence`
  换成 `task_original_ref`／`module-convergence`，保留 `facts.jsonl`；
  再在 capture-tests 校验后加私有预检；最后加直接执行 guard 并核 CAS 分支。
  不改 root／其它 stage／复杂读取的原语义。
- **使用场景**：`spec-maker 作者`（普通第四步派出的
  `p10-normal-package-runner` 实例）｜本包独立读回完成、要入库的那一刻｜
  `runtime/interface/record-step-evidence.mjs` 当前字节与
  `workflows/make-decision/flows/normal/steps.json` 第四步声明｜
  看到 normal4 原件进 `module-convergence` 槽、CAS 替换成功、旧 ref 留存｜
  不新建第二 storing 通道、不要求 wholechain 完成。
- **输出 / 失败**：action／ref／slot／hash 可读；失败信号是错 task／stage／step／源、
  缺 level、伪 criteria owner、错 reader 声明、过期摘要未报冲突。
- **边界 / 禁止改动**：不改 `runtime/task/task-store.mjs`、
  `runtime/task/task-handle.mjs`、`runtime/task/material-workspace.mjs`、
  `runtime/evidence/artifact-dir.mjs`、`runtime/distribution/runner-release.mjs`；
  不改第五步三项旧材料；不改冻结评分源与两份根 `steps.json`。
- **依赖**：T001、T002、P9/T004
- **测试层级 / 技能**：私有桥正反与公开 CLI 契约为主；
  `skills/backend-testing/SKILL.md#行为测试与证伪` 为方法指针；
  无页面、无网络，理由是本任务只改本地 writer 与其预检。
- **场景 / 夹具或服务**：正例是同一认证 post／Git／task 装配上的两次真实原件；
  反向用例六类：错 stage、错 task、step5／未声明步、缺 level、错 reader、过期 CAS。
  夹具同 e2e 同进程建、用、`finally` 回收；活 PID、符号链接、换 inode 保留。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/e2e/stage-runtime-five-stage-e2e.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-LIGHT-MATERIALS。断言：normal4 读回必须只落
  `source#module-convergence` 一槽，错 source 或错 reader 必须拒。
  **RED 的采集前置必须写明（否则整文件红分不清是谁的红）**：
  T003 依赖 T002，所以 ①T002 的保存正控已交回并通过；
  ②独立测试 owner 已把 normal4 的具名桥接用例落进同一 e2e 文件；
  这两条都满足后，才对 T003 改前字节采 RED。
  收到的失败只认「目标 slot、source 或 reader 断言」这一处；
  若红落在 artifact 保存（T002 的面）或收集／导入／ENOENT，记装置失败，
  不作 T003 的 RED，不改本任务的实现。
- **RED 证据**：四样齐：命令同上（整文件，不加 `-t`）；cwd 取实施工作树根；
  退出码 1；原始输出留 `quality/tests/p10-t003-red.output`。
  归因是新 case 的目标断言失败，不是身份、导入、setup 或 ENOENT。
  原件里必须能指出失败用例名与该断言行，不能只有「整文件 exit 1」。
- **GREEN 判定器**：ORACLE-LIGHT-MATERIALS。同命令整文件全过；
  normal4 一槽、CAS 替换与旧 ref 留存、六类拒绝均成立；
  反向行为是无 stage 或 root 源冒 flow 时仍报原错误。
  整文件绿还须核输出里出现新增的具名用例行；只有文件级通过行不算。
- **证据**：planned: `quality/evidence/build-code/P10/acceptance/index.json` 的
  `AC-ROUTE-011` `flow` 行，落点 `AC-ROUTE-011/flow-3/`；
  RED 与 GREEN 原件落 `quality/tests/p10-t003-*.output`。
- **覆盖上限**：只证 normal4 读回绑定与 CAS，以及六类拒绝；
  不证保存顺序、两版方法对照与真实业务质量。
- **停止 / 恢复**：报错语义被放宽时停并恢复原错误；
  CAS 冲突被吞时停并回本卡写主补冲突路径；
  缺 stage 行回原 owner，不为记证补虚构成功行。
- **完成**：前置（不作完成条件）：writer、预检与命令原输出可回读。
  完成条件（只写效果）：独立读者按真实入口登记一次读回，
  错 source 与错 reader 被拒不落槽；验收 3 成立；语义未判记 `incomplete`。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。主体只有一件事：开发完成后，
一个没参与写卡与实施的人拿改完的方法、保存分支与真实输入真用一次，
结果被真实下游接住。判据不是六件写齐，不是命令退 0，也不是字段在场。
四次回放各出各的原件：方法对照、公开保存、读回入库、走完一包，互不代替。
每次回放落一个目录；同一 AC 的多次回放分列，互不顶替。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交目录或登记、只写改动说明、只给一张卡、
没真实下游动作、没打开真实包件、只有改后一版就声称两版对照。
即使命令退 0、七段标题与三物名字都在，仍判该次回放没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是 `.md`、步骤表与两处本地分支；仓库根无 `apps/` 目录。
依据是全局非 UI 判断，本卡不读或驱动页面。

<a id="ac-route-011-replay"></a>

### 验收 1：AC-ROUTE-011 改前改后两位隔离作者各交一包，两版方法与三件可判差

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P11 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p10-before-reader` 与 `p10-after-reader` 是两位互不通信的作者，
  都没写本卡、没参与任务 1 实施；`p10-diff-reader` 只读两版产物与两版方法。
  在本阶段最后变更落盘后，两人拿同一份真实普通输入，
  各按一版方法在自己受控目录里写出完整包文件并交三件：方案卡、审查原件、三处业务物。
  旧版本来就产不出三件的，按它真实能产的交付并**照实记录缺哪件、为什么缺**
  （见下面 A 层）；不得代旧版补造，也不得因此判旧版失败。
  本回放不调用 public 保存入口，保存路径归验收 2，因此本任务不依赖任务 2。
  `p10-diff-reader` 再读两版原件，列出改后多出或少掉的事实与顺序。
- **测试数据从哪来**：before 取前写者交回后、首改前的 normal 完整方法，
  after 取本阶段最终字节；两侧同一真实输入，不给现成方案答案。
  原真实选择与两答可作历史输入，不因此成为两侧新稿的本次确认。
  任务根 `quality/evidence/build-plan/source-recovery/` 下的
  004 给 seq592 原需，003 给 3895 与 3927 的原话与确认位。
  改前字节由实施者在首改前用 `git show <P2/T001 交回 commit>:
  workflows/make-decision/flows/normal/SKILL.md` 与同 commit 的 `steps.json`
  取出，存成任务根原件；改后是最终全文。两侧固定同一版内核与两份写法。
  坏例只在各自 scratch 里做单点变体：只改字仍跨两序、某步缺失败信号、
  只给聊天卡不给三件。
- **怎样算通过**：判据分两层，不得互相顶替（2026-12-02 审查 F-22 指出旧写法两层混一处）：
  **A 层——对照证据是否齐全**（两版都要）：两版各按自己那版方法跑完同一输入、
  两份实跑记录与原件都在，旧版真实的缺口／中止／靠猜位置照实记下、不粉饰。
  A 层不要求「两版都交齐新版三件」——旧版本来就不产三件，硬要它交就是
  要人伪造或要旧版失败；旧版缺件本身就是对照要记录的事实之一。
  **B 层——新版是否达标**（只判新版）：只按新版标准判，
  即下面的差异表四项、保住的旧行为，以及 N-010 的「零靠猜、零跳步」
  （按职责匹配的同一输入，新版不得出现「方法没写、要靠猜」的步，
  也不得跳过方法规定的步；判者逐条点名，不接受「感觉更清楚」）。
  A 层不齐即该次回放没发生；A 层齐而 B 层不过即新版不达标。两层各写各的结论。
  `p10-diff-reader` 的差异表按首动作、顺序、输出、恢复四项各给一条两版观察。
  四项缺一即不通过；差异表还要指到改后保住了澄清四段、未答不写、
  两处原确认与旧包路径，且没有第二套顺序。
  改前版本来就错的地方照实记，不算改后退步，也不造旧版失败。
  N-013 与 N-014 由同一判者按真观察判，四项都要有原件：
  同源独立与异源同批的两份回执、两路发的是同一个卡版本（同一完整材料摘要）、
  两路原件各自独立署名且在收到对方 findings 之前就已提交（可用各自回执的
  `dispatched_at`／`completed_at` 时间与请求材料摘要核对）、
  两路发现不重合**不作为通过条件**（不可用记 `unavailable` 与 owner）；
  卡面无版本指纹、审查原件有独立署名与真实失败；
  聊天卡已贴且不等确认，无十一格与十项前置。
  同目录 `method-comparison.md` 记两版活动与墙钟、纯等待、读取项与重复判断。
  提速判据在回放前由判者固定，两侧同一口径、写在 `method-comparison.md` 首段：
  ①判据起点与终点各是什么动作（如「从读到方法第一句」到「三物齐」），谁按什么读表；
  ②活动时间＝墙钟减去纯等待，纯等待单列且不计入；
  ③判断项清单＝改动前那版实际产出的判断项逐项列名（不接受「判断项没少」的笼统说法），
  新版必须逐项对上同名判断项，少一项即该次回放不通过；
  ④重复判断次数按「同一判断在本次包内被重新做过的次数」计，判者逐条点名。
  元数据不足、两侧口径不同或判断项缺项即不通过，不得以「看着更快」代替。
  下游 `p10-next-package-reader` 取改后包实际开始一项规划动作，
  产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-1/consumer-run/`。
  只交一版、两版不同输入、或差异只写「新版更好」都判不通过。
- **证据是哪一份**：技能／Markdown，目录
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-1/`。
  `before.md`、`after.md` 各装一版包，`diff.md`、`method-comparison.md` 记读数，
  `consumer-run/` 是下游产物，`use.json` 同目录。
- **谁判**：`p10-outcome-judge`，未参与写卡与实施的独立判者；
  只读 `doc-1` 的原件与两版方法，判这份证据能否证明方法可消费、三件与两版差成立。
- **什么条件停手**：改前字节取不到时回 P2 原写主或本卡实施者补原件；
  两侧输入不一致时重取同一输入；范围、验收或依赖一变就保原确认点待答；
  只交一版即判该次回放没发生。两条反假绿线：输出为空即停，旧证据顶本轮即停。
- **证明哪几条需求**：N-001、N-013、N-014、FR-ROUTE-011、FR-ROUTE-023、
  FR-ROUTE-024、AC-ROUTE-011。

### 验收 2：AC-ROUTE-011 公开保存正反成立，其它路线合法保存不被改坏

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P11 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p10-public-save-operator` 没写本卡、没参与任务 2 实施。
  在本阶段最后变更落盘后，他只拿 `tools/cli/stage-runtime.mjs` 当前字节，
  在受控认证工作树上依次跑四件事：
  普通首个 Phase 先存、补 index、public status 读回、三类拒绝各一次。
- **测试数据从哪来**：`tests/contract/normal-spec-maker-consumption.test.mjs`
  的受控工作树与七事实选择原件，全在测试者 scratch 内。
  受控 choice 不是真实用户答复；真实业务包件只在验收 1 与 4 用。
  拒绝用例是 level 缺失、level=complex、small 未索引。
- **怎样算通过**：本次使用记录的中断点为空；
  先存返回的 `artifact_ref` 与读回字节一致，index 仍不在；
  补 index 后 status 报 `materials[phaseRef]=true`、`missing_materials` 空；
  三类拒绝各自返回原错误，且没有新增未索引 Phase 放行。
  small 原已索引的同输入合法保存仍成功；
  pre／history／越界／别名／symlink 仍拒。
  同目录的下游接受记录写清 `spec-maker 作者` 据这条结论
  实际保存了哪个 Phase、产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-2/consumer-run/`。
- **证据是哪一份**：流程／方法，目录
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-2/`，
  含 `use.json`、`trace.jsonl`、`result.json` 与 `consumer-run/`。
- **谁判**：`p10-outcome-judge`，同一判者；只读 `doc-2` 与保存分支，不读其它回放。
- **什么条件停手**：level 缺失或 complex 被放行时停该分支回本卡写主；
  其它路线保存被误拒时恢复原允许判断；缺 fixture 回独立测试 owner。
  两条反假绿线同上。
- **证明哪几条需求**：N-001、FR-ROUTE-011、AC-ROUTE-011。

### 验收 3：AC-ROUTE-011 normal4 读回入库正反成立，CAS 与越界照原错

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P11 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p10-readback-operator` 没写本卡、没参与任务 3 实施。
  在本阶段最后变更落盘后，他只拿 `runtime/interface/record-step-evidence.mjs`
  与 `tools/cli/stage-runtime.mjs` 当前字节，在同一认证装配上
  登记一次真实独立读回，再跑六类拒绝与一次 CAS 替换。
- **测试数据从哪来**：任务根当次独立读回原件与
  `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 的认证装配；
  两件真实原件由同一测试者在 scratch 内准备，旧 ref 只读留存。
  反向用例六类：错 stage、错 task、step5／未声明步、缺 level、错 reader、过期摘要。
- **怎样算通过**：本次使用记录的中断点为空；
  `action`／`ref`／`slot`／`hash` 可读，槽只落 `source#module-convergence`；
  同 ref 重放幂等；第二次真实原件用 `--replace` 与旧 sha 替换成功且旧 ref 留存；
  过期旧 sha 报原 CAS 冲突且槽字节不变。
  六类拒绝各返回原错误，没有一例落槽。`--check` 仍只读，未被当成完成判据。
  同目录的下游接受记录写清 `spec-maker 作者` 据这条结论
  实际做了什么，产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/`
  下的 `flow-3/consumer-run/`。
- **证据是哪一份**：流程／方法，目录
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/flow-3/`，
  含 `use.json`、`trace.jsonl`、`result.json` 与 `consumer-run/`。
- **谁判**：`p10-outcome-judge`，同一判者；只读 `flow-3` 与 writer／预检，不读其它回放。
- **什么条件停手**：错误语义被放宽时停该处回本卡写主；CAS 冲突被吞时补冲突路径；
  缺 stage 行回原 owner，不虚构成功行。两条反假绿线同上。
- **证明哪几条需求**：N-001、FR-ROUTE-011、FR-ROUTE-023、AC-ROUTE-011。

### 验收 4：AC-ROUTE-011 独立作者照新方法走完一个真实普通包，接手者据三物首改

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P11 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p10-normal-package-runner` 没写本卡、没参与任务 1 与 2 实施，
  也没写过这个包。在本阶段最后变更落盘后，他只拿改后的
  `workflows/make-decision/flows/normal/SKILL.md` 与 `steps.json` 当前字节，
  按第四步指针读到的新角色正文，从第四步真实入口走完这个包，
  经 public 保存交出三处文件。他逐步写下每步拿哪份原件、完成与失败信号。
- **测试数据从哪来**：任务库该普通包的真实原需与已答，全部相对任务根读。
  `quality/evidence/build-plan/source-recovery/` 下的 004 给 seq592 原需；
  同目录 003 给 3895 与 3927 的原话与确认位。
  坏例只在他自己的同进程 scratch 里对副本做单点变体，四种各跑一次：
  删 Phase、漏 AC 承接、回退索引路径集、撤掉实际调用只留目录与登记；
  第五项不是坏例而是正例：末次重渲染后本包行仍可解析、前包路径未丢，
  它写在下面「怎样算通过」里，从「五条必红」里移出。
- **怎样算通过**：本次使用记录的中断点为空，三物各指到具体字节：
  本包 spec 增量、独立 Phase 文件、索引行。
  四条必红都要出现，缺一条即判该次回放没发生：
  删 Phase 后原材料命令必须点名缺文件；
  漏 AC 承接后 reader 必须指出失去的判据；
  回退索引路径集后独立读者必须指出前包范围丢失；
  撤掉实际调用只留目录与登记后，接手者必须判该次生产没做。
  另加一条必绿（不是必红）：末次重渲染后本包行仍可解析、前包路径未丢，
  否则判导航被冲掉。坏的注入反例与好的重渲染正例分开跑、分开存原件。
  同目录的下游接受记录写清 `p10-next-package-reader` 拿这三物
  实际做了什么首改、产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-4/consumer-run/`。
  他不再跑 build-plan 补设计，就能定位首改、取到输入、执行验法与恢复。
  被下游接受才算通过，做得出但被退回算不通过；指定命令退 0 只作前置。
- **证据是哪一份**：流程／方法，目录
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-4/`。
  `use.json` 记本次使用，`trace.jsonl` 记各步输入与成败，
  `result.json` 记三物与原答，`consumer-run/` 是下游产物。
- **谁判**：`p10-outcome-judge`，同一判者；判这次只读 `doc-4` 的原件与改后方法正文，
  不读其它回放结论，判这份证据能否证明三物与接手成立。
- **什么条件停手**：走不完或某步没有完成信号时停该步，回本卡写主补动作；
  缺真实包件回原提供者；下游退回则该条不通过；真实选择未取得记
  `incomplete` 并写 owner 与恢复条件。两条反假绿线：输出为空即停，
  旧证据顶本轮即停。
- **证明哪几条需求**：N-001、FR-ROUTE-011、AC-ROUTE-011。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研、落卡与 finding 处置。
  卡与索引可读后自派一份同源冷读与对抗回传，实质 finding 由原作者修，
  原审者只复验一次。
- **哪一段与谁并行**：本卡设计与其它 Phase 落卡不并行；
  共享登记与 normal 两处要与 P9/T001、P9/T004 实际字节对齐。
  P9/T001 与 P9/T004 交回七件当前字节后，任务 1 可与任务 2、3 的只读复核并行，写集不重叠。
  P11 是本卡的**下游**消费者，不是本卡的开工前置；本卡不等待 P11 交回。
  共用 `skills/wh-review/SKILL.md` 与 `contracts/unit-card.md` 默认无 hunk、只读引用；
  若接线确需落笔，先由原 owner 交回当前字节并写明 P10 先写、P11 后写的顺序。
  任务 2 与任务 3 同写 `stage-runtime.mjs` 的不同位置，串行；
  任务 1 与任务 3 同写 `steps.json`，T001 先写第四／五步 `skill`，
  T003 接当前字节改第四步完成证据槽。
  任务 3 接任务 2 交回的当前字节。
- **超过预算写理由**：若某次回放因真实变更需要重开一轮，由 lead 按内核 R1 判
  并写理由与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：四次回放各按内核 R1 一个周期；审查按 Phase 派一次，
  不按任务各派；修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **七步流程指针**：`skills/phase-maker/SKILL.md#流程：从上下文到可回读的产出`。
- **成本预估**：准备约十活动分钟，两个方法作者各二十分钟，新角色完整业务
  约二十五分钟，独立判断二十五分钟，定向修复预留十五分钟，合计约一百一十五
  活动分钟；两作者可并行，墙钟约九十五分钟，不是实测或硬停止期限。
  `phase_budget` 保上述合计与并行解释，`acceptance_cost_total` 为二十五活动分钟。
  外部审查、用户与环境纯等待分列；不因用时或失败次数迫停普通任务。

## 机器字段（校验器用，人可跳过）

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P4、CARD-P10；N-001、N-013、N-014；004 的 592、001 的 2404、002 的 2640、005 的 2303 | FR-ROUTE-011、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-011 | P10/T001、T002、T003 | ORACLE-LIGHT-MATERIALS |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段十 | P10 |
| 任务 1 | T001 |
| 任务 2 | T002 |
| 任务 3 | T003 |
| 规格验收十一 | AC-ROUTE-011 |

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P2、P3、P6、P7、P8、P9
- **消费者**：P11普通文件审、P19最终汇合及未来普通路线执行者与独立接手者
- **gate_cmd**：node --test tests/contract/normal-spec-maker-consumption.test.mjs
- **oracle**：ORACLE-LIGHT-MATERIALS
- **evidence_path**：planned:
  `quality/evidence/build-code/P10/acceptance/index.json`；
  实际原件由未来 append 交回
- **STOP**：缺源或三物未齐只停依赖面，回原提供者与同作者；
  索引坏行保原错误与旧路径恢复；
  不把 setup 当 RED，不放宽轻档、历史与安全写入保护。
- **覆盖 AC**：AC-ROUTE-011
- **Done**：前置（不作完成条件）：方法、入口、writer 与命令原输出可读回。
  完成条件（只写效果）：AC-ROUTE-011 由非作者按本卡四次回放判过，
  三物被真实下游接下，坏例被指出，两版方法可判差；
  当前设计不预填未来通过，语义未执行记 `incomplete`，异源未派如实披露。
- **AC-ROUTE-011**：incomplete `quality/evidence/build-code/P10/acceptance/index.json`

**本 Phase 自带判据小结**（2026-12-03，实现提交 e4f706d8、84599d7c）：

- 自己验了：T001 B5 门禁两步（具名 ✔，任务根 `quality/tests/p10-final-t001-gate.output`）、
  T002 冻结文件整文件 2 passed（`p10-final-t002-gate.output`）、
  T003 e2e 整文件 24 passed（`p10-final-e2e.output`）、
  review-materials 57 passed、clarify 1 passed/29 skipped、登记投影两件 exit 0。
- 没验什么，逐条带档位：验收 1（两版方法对照）`incomplete`、验收 4（真实普通包走完并接手）
  `incomplete`，两项同因——真实普通选择/范围/原答未取得，owner=lead；
  T001 的 `check-stage-steps --read-step-skill` 真实样本装载面 `incomplete`，
  owner=lead；T001/T003 因产品边界窄例外原件未取得记 `incomplete`，owner=lead。
- 未验项类别：设计/资源（真实样本与授权原件）；所需条件与 owner 见
  `quality/evidence/phase-dispatch/P10/test/report.md` 与
  `quality/evidence/phase-dispatch/P10/review/findings-disposition.md`。
- 异源：唯一审查入口实跑，executor=ocr，kimi/flash 与 codex/flash completed、
  antigravity/medium 真实不可用（PROVIDER_HEALTH_FAILED），见
  `quality/evidence/phase-dispatch/P10/review/dispatch-receipt.json`。
- 审查 findings 处置（lead 三条裁定见
  `quality/evidence/phase-dispatch/P10/review/lead-rulings-2026-12-03.md`）：
  F-01 维持 `incomplete`，lead 不伪造产品边界例外原件、向原决定人一次问清；
  F-02 为「程序有缺口、内容已核、lead 追认保留 `e4f706d8`」，不写成程序完备；
  F-03/F-04/F-05 已修并由原测试者复测；F-06 交 `runtime/task/step-coverage.mjs` 读口维护者。
  处置表 `quality/evidence/phase-dispatch/P10/review/findings-disposition.md`。
