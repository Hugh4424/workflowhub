# Phase P19 — 最终字节跑通两类新链，复杂兼容单列观察，26 条验收汇合且边界未长出另一平台

<a id="phase-P19"></a>

本文件写给这一 Phase 的实施者、独立判者与原整任务验收者。
读完要能说清三件事：最终字节怎么装、两类新链怎么各跑一次、
26 条原需与沿途首判怎么逐条汇合。
本卡只读：不写生产、方法、测试或 oracle。
当前只交设计，最终字节与三套业务原件尚未产生；没发生的层按 `incomplete` 记。
任务根与材料根见「开始前读什么？」首行；
本卡的 `quality/...` 路径都相对任务根。
全局唯一判据见[规格附录](../spec.md#appendix-a--验收判据唯一权威)，
本文件只写自己的增量。

## 为什么现在做，依据是什么？

十八张卡各自交回，不等于装配后的最终交付仍可用。
载荷可能没进包，登记可能只在声明里，两段真实接缝可能互不认识。
任一装配缺口都不会被某个局部首判看见。
沿路首判也可能被一句「全部通过」遮掉：没打开原件，
就分不清哪条真判过、哪条当时没判。
本卡是这两个缺口的汇合点：最终字节要真跑通两类新链，
26 条首判要逐条读回。

- **结果**：同一份最终交付字节上，普通、规划两类业务
  各出本次真实业务物并被下游接住；26 条验收各自的原判词与未证面
  逐条可追，平台边界由完整终态差异裁决。复杂既有流程兼容单列为
  **风险观察项**：不计 AC 分母、不作 AC-ROUTE-023/026 的通过条件，
  发现回归只记风险、owner 与恢复，是否阻断收口由 lead 另判。
- **非目标**：不补前序首判、不重跑前序全卡、不部署、不写发布启用结论；
  不新增调度器、第二进度权威或许可链。
- **与其它 Phase 的区别**：P1—P18 各判自己那一刻的效果；
  本卡只判最终装配与联合，以及汇合本身有没有断链。
- **依据**：`decision-log.md` 第 44 行 R-008，第 47、48、54 行
  N-001、N-002、N-008；工作包 4、5、6、12 的最终决定；
  父 PRD 任务七 1052、1064—1069、1097—1144；
  已采纳十九项末验收，原件在
  `quality/evidence/build-plan/2026-11-30-014-accepted-nineteen-outline.md`。

### 三个候选，为什么只接第三个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 全量重跑再末段补签 | 把前序业务全部重做一遍，再在末段补签 | 不选：抹掉原首判责任、重复取证，还容易改历史 |
| 只拼沿途 pass 与登记清单 | 收报告与目录，不碰最终字节 | 不选：漏最终装载与跨包真实接缝 |
| 最终全件三业务加逐源首判汇合 | 只跑最终字节必要联合点，其余只读原件 | 选中：跑得动、判得清，前序失败回原 writer |

**2026-12-02 加进完整流程回放后，第一行为什么没变成被选中的那条？**
因为两者做的事不同，不是同一件事的轻重版本：

- **全量重跑**（不选）：重做 P1—P18 的业务，**产出新的前序业务物**，
  因而必须改原写主的产物、覆盖原判词责任，并重新取证一遍。
- **完整流程回放**（加进 AC-023）：**不重做任何一段的业务**，
  只在各 Phase 已交回的真实产物上走接缝，观察「下一段是否真的消费了上一段」；
  前序原件一字不动，前序首判一签不补（见「19 段拼起来」的写谁写在哪一段）。
  它新增的是**读法与接缝观察**，不是第二遍 P1—P18。

所以第一行的否决理由（抹掉原首判责任、重复取证、改历史）对回放不成立；
回放的代价与控制写在「派发预算」的成本读数里（两条路线各一次，另计 90—180），
承担者是唯一只读操作者 `p19-end-to-end-runner`，判者是 `p19-final-byte-judge`。

## 本 Phase 服务哪些需求与意图？

当前 `decision-log.md` 没有旧模板的「包N-行M」表，
本表用真实 N 号与行锚，不造包行身份。
需求原句逐字取 `decision-log.md` 第 44、47、48、54 行「一句意图」栏。
意图翻译取 `spec.md`「需求 8、11、12、18」段首段的原义，词语不换。
使用场景逐字取同段四槽；第五槽「不做什么」是本卡加的边界。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-008 / FR-ROUTE-008 | 不造调度器、预算硬门或第三套路线 | `decision-log.md` 第 44 行 | 维护者经现七类公共行为、四条方法路线与原任务库完成改造；不建调度器、预算硬门、第三套路线、第二进度权威或新许可链；**不改审查强度**——路线选择不改变审查的层数与面（`spec.md:201-204`，2026-12-02 补入；合法修复与必要复验不算违规） | 没有外部使用者：这是对维护者的负向约束，不产生用户可见的新行为｜会读到它的人：改方法或接线前查边界的维护者｜他在决定新增机制之前读，手里有 `CONSTITUTION.md` 的 F5、F8、F10、F11｜他看到改造落在现七类公共行为与四条方法路线上，且各已定路线的审查层数与面不变｜不做什么：不新增调度器、预算硬门、第三套路线、第二进度权威或新许可链；不新增审查轨、不提高审查面、不让已定路线承担更重审查 | ****T001/T002**** |
| N-001 / FR-ROUTE-011 | 普通任务每谈完一个包，当场写出实施文件并补方案 | `decision-log.md` 第 47 行 | spec-maker 消费已定包，先补 spec 需求、验收、追踪和设计，再交独立 Phase 与索引行；下一位据三处文件找到首改和恢复；只有登记、草稿或 index 没有 Phase 不算交付 | `spec-maker 作者`（本任务新增、尚未落地的普通逐包交付单元）｜一个包在 decision-maker 收敛完、派发者把包交过来之后｜`specs/delivery-quality-routing-cost-20261130/decision-log.md` 的该包决定段与已定包的实源｜本包 spec 增量、独立 Phase 文件与索引行三处同时存在，下一位能据它们找到首改与恢复｜不做什么：不重做已定决策、不替 P11 的文件审 | **T001/T002** |
| N-002 / FR-ROUTE-012 | 规划任务每谈完一个包，当场写出任务卡并补规划书 | `decision-log.md` 第 48 行 | task-maker 同一执笔更新整体 prd、一个任务一个文件和覆盖行；首版地图给第一次确认，最终稿展示任务与地图差异给第二次确认；缺正文或覆盖保草稿 | `task-maker 作者`（规划包里同一执笔的人）｜首版地图确认之后、逐包写任务文件时｜`workflows/make-decision/flows/planning/SKILL.md` 的确认位与 `workflows/build-prd/SKILL.md` 的同稿入口｜整体 prd 增量、一个任务一个文件、覆盖行三样齐，两次确认各有真实答复｜不做什么：不替 P12 的两层文件审、不改确认位 | **T001/T002** |
| N-008 / FR-ROUTE-018 | 五类文件各放各的，能沿决策记录单向追溯 | `decision-log.md` 第 54 行 | 日志存原话、意图与决定；spec 与 prd 存整体行为，Phase 与 task 存执行细节；原 reader 同时读旧材料与已定新标题、实质指针并报真缺项；第二趟模板删除仍延期 | `材料 reader 维护者`｜新标题已定、旧材料还在被读的时候｜`runtime/stage/stage-content-contracts.mjs` 与 `runtime/task/final-chain-runner.mjs` 的现读口｜同一 reader 对旧材料与新指针都报真缺项，第二趟模板删除仍延期｜不做什么：不在本卡删第二趟模板、不改原 reader 判据 | **T001/T002** |

四行都归 AC-ROUTE-023；R-008 另归 AC-ROUTE-026。
26 条原需与 26 条 AC 的逐条汇合见「全部 26 条验收怎样汇合？」，
本表不另造第二张意图总表。

## 设计必须逐条有源（唯一判据）

本卡每个动作、证据目录与判者都能指到 R-008、N-001、N-002、N-008
或已采纳的末验收决定。
指不到的记 `无源增量`，不设计；宪法与产品原则只作约束，不作源。

1. **删除测试**：删掉本卡任一产出，要么某条原需的最终可用性无人判，
   要么某条首判的断链无人发现；答不出就删。
2. **派发前调研**：已有什么、缺什么、为什么不能复用，缺一条记 `调研不足`。
   已有什么：现装载 `resolveStageSkillPackages`、现装配 `validateRelease`、
   现证据校验 `validateAcceptanceEvidence`、现句柄 `openTask` 与 `captureCommand`。
   缺什么：最终字节上的三业务联合与 26 条首判汇合，没有现成 Phase 承接。
   为什么不能复用：各 Phase 只判自己那一刻的局部产物，
   没有一处拿最终交付跑三链，也没有一处逐条读 26 条首判。
3. **F5／F8／F10／F11**：不加新门（F5）；复用现 release 与 resolver
   及现证据档位（F8）；只补最终组合观察（F10）；
   只限制未证的对应面，不因质量缺件冻结同任务安全修复（F11）。
4. **明令禁止**：为跑通工具增设字段或中间层；与原始需求对不上的
   「质量基础设施」；同义的第二套判据。
5. **无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 最终全字节装配与现 resolver 真实读取 | R-008；N-001、N-002 | 删后源目录有新技能、交付载荷没有，仍可假绿 | 保留 |
| 两类新链本次业务物与独立接收（复杂兼容另列风险观察） | N-001、N-002；R-008 | 删后标签或旧字节结果替代实际路线，最终链断无人见 | 保留 |
| 26 条原需与 26 条 AC 的原首判汇合 | 全部原需；已采纳末验收 | 删后局部未验、原题错配会被一句「全部通过」遮掉 | 保留 |
| 完整终态 diff 与真实 caller 及来源边界 | R-008；父 PRD 1082—1084 | 删后未声明控制面与历史写被声明清单漏掉 | 保留 |
| 新调度器、collector、判分器、账本、新 public 入口 | 无 | 没有原需损失，只增加第二控制面 | 删除，不入写集 |

## 这一 Phase 交出什么？

一句话：原整任务验收者能同时看到三件真东西——
最终交付字节真跑通两类新链，复杂兼容另列风险观察；26 条原需与沿途首判逐条可追，
且真实终态差异没有越出平台边界；再有一个人从 P1 入口真的走到 P19 出口，
证明 19 段拼起来能跑通。
三件缺一件都不能声称本任务完整通过；19 张卡各自的验收都绿也要另跑这一趟。

- **本 Phase 结果**：最终字节身份与装载五事实；普通、规划两类新链的
  本次业务物与接收原答；复杂兼容风险观察项（不计 AC 分母、不作通过条件）；
  一次由没参与的人从 P1 入口到 P19 出口的完整流程回放，逐段交回件与
  「下一段真的用上了」的观察；26 条原需与 AC 的汇合表与独立判词；
  终态完整 diff 的平台边界判词。
  对应原问题：登记静默遗漏、两条路线走同一路、首判责任后移、
  各段各自绿但拼起来跑不通（新增，依据用户 2026-12-02 决定）。
- **非目标**：不写生产、不补首判、不部署、不签父任务八的发布启用结论；
  不把「三链绿」当 26 条各自的验收；也不把「19 张卡各自绿」当完整流程通过。
  完整流程回放不新增 AC、不改 AC 条数，只挂进 AC-ROUTE-023 的通过/失败条件。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `specs/delivery-quality-routing-cost-20261130/phases/` 下 19 张卡在位
  （`ls specs/delivery-quality-routing-cost-20261130/phases/P*.md`
  经 `wc -l` 得 19）。
  任务根 `quality/evidence/build-plan/P19` 不存在（`ls` 退出 1）。
  26 条 AC 中只有 `quality/evidence/build-code/P7/acceptance/AC-ROUTE-007/`
  一处有原件，其 `index.json` 五行判词为 pass（2026-12-01，commit `c8cefb4`）。
  `flow-1` 首判曾 fail，终判见该目录 `final-judge.md`。
- **改动后**：最终字节能装、普通与规划两类新链各有本次业务物与下游动作；
  复杂兼容另记风险观察项；19 段拼起来由没参与的人真走一遍能走到底，
  每段交回件都被下一段实际消费；26 条每条能指到首判原件，缺一条即 Phase 不完成；
  平台边界由完整 diff 与 caller 裁决。
- **与相邻 Phase 的边界**：P1—P18 各交自己的最终全件与首判；
  本卡只接这些原件做联合，不重做它们的判断，也不替它们补签。
  各 Phase 的验收证「我这段」，本卡的完整流程回放证「19 段拼起来能跑通」；
  两者不能互相替代，一方全绿都不构成另一方通过。
- **主要风险**：最大风险是把「两条新链跑通」写成「26 条都已验」，
  或把「19 张卡各自绿」写成「全流程通过」；后一种的典型症状是断点靠人补、
  某段被跳过、下一段其实没用上一段的产物，而表面全绿。
  替代走法只跑三链不汇 26 条，不选它，因为局部未验会被总绿遮掉。
  选中走法要求两条并行取证，代价是执行时间与判者数量都翻倍。
- **下一步**：lead 指定只读联合操作者、独立业务判者与独立边界读者；
  缺件只停对应链，其它安全工作继续。
- **动手前必读**：本卡「最终字节怎样进入真实装载」与
  「两类新链与复杂兼容怎样在最终字节上联合」两节；`runtime/stage/stage-skill-runtime.mjs:90`；
  `tools/cli/build-release.mjs:353`；`runtime/task/task-handle.mjs:82`；
  `runtime/evidence/acceptance-evidence-validator.mjs:30`。
- **未决事实**：两类新链与复杂观察的真实样本授权边界尚未逐任务确认；
  哪条任务允许 P19 写业务物，由各原有权者按真实任务答复，
  未答复的面记 `incomplete` 与恢复条件。

四个分母分别是 26 条原需、12 个原包、19 个 Phase、26 条 AC，互不替代。
复杂是既有流程在最终共享字节上的兼容回归，只作**风险观察项**：
不新增第三条路线、不进 AC 分母、不作通过条件；其回归记风险 owner 与恢复，
由 lead 决定是否阻断收口，但不改写 AC 判词。
**AC 原文与本卡增量各在哪，说清楚（2026-12-02 审查后补）**：
`spec.md` 里 AC-ROUTE-023 的正文实读（:1475-1479）**没有**「完整流程回放」字样，
AC 条数仍是 26（`grep -c '^- \[ \] \*\*AC-ROUTE-' spec.md` = 26）。
本卡把「19 段完整流程回放」挂进 AC-ROUTE-023 的通过/失败条件，依据是用户 2026-12-02 决定，
**这是本卡在 Phase 层加的执行判据，不是改写 spec 正文**；两处口径不同，不冒充同一处。
因此本卡**不做两件事**：不改 `spec.md` 一字（写集 `none`）、不新增第 27 条 AC。
发现二者需要合并时，**唯一有权动作是交 spec 唯一写主**：由他把「完整流程回放」
正式并入 `spec.md#验收-23` 的正文与失败条件，并留下变更批准记录
（本卡「变更批准」第 8 条：独立批准者 + `Rationale for Change` + `Impact Assessment`）；
那一步不在本卡写集内，本卡只能记缺口、owner 与时点，不得自己动 spec。
在 spec 未合并前，AC-ROUTE-023 的**语义判词权仍归 spec 原文 + 本卡挂上去的执行判据**，
判者须在判词里分开写「按 spec 原文的结论」与「按本卡 flow-2 的结论」两栏，
不得把两栏混成一句「通过」。
AC-ROUTE-026 的失败条件已在 `spec.md:1535` 含「不改审查强度」三句，本卡照它判，不存在同形冲突。
两新链计数与前序各自首判不变。

### 开工就绪表

本表只写本 Phase 的增量；机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `shasum -a 256 runtime/stage/stage-skill-runtime.mjs runtime/adapters/local-skill-resolver.mjs` | 0 | planned: quality/tests/p19-loader-bytes.output；只证读到当前两件字节 | 机器 | P19 未来执行者 |
| `git rev-parse --show-toplevel` | 0 | planned: quality/tests/p19-worktree-root.output；只定位认证工作树 | 机器 | P19 未来执行者 |
| 人工核全部原写主最后交回后的同一最终字节、完整 dirty 基线与实际授权 | 未核实 | planned: quality/evidence/build-code/P19/final-input-readback.md | 人 | lead 指定执行者与独立读者 |
| 人工核两类新链真选择、原需、原答、manifest 与前序首判原件 | 未核实 | planned: quality/evidence/build-code/P19/source-union.md | 人 | 各原供件者与 P19 独立读者 |

机器两行只定位当前 loader 与 resolver 字节、认证工作树根，
不证明最终交付、真实差异或业务效果。
人判行在 runtime 保持未核实；本轮只修声明并静态核现 readiness 读法，
不执行就绪探针。
未来完整供件是实施开始条件，不是当前设计阻塞；
缺件写具体对象、原 owner 最晚时点与可核恢复。

## 这一 Phase 给谁用，什么时候用？

`p19-final-union-runner`，做最终联合验收的那个只读执行者。
触发：P1—P18 都交回最终全件与首判、最终交付字节稳定之后，
要判「整个任务能不能收口」的那一刻。
真实输入：材料根 `specs/delivery-quality-routing-cost-20261130/` 下的
`phases/index.md#execution-index` 19 行、各 Phase 的
`acceptance/index.json` 与最终 release 根。
看到的变化：两类新链各出一份本次业务物并被下游接住，复杂兼容另出一条风险观察，
26 条首判逐条读回，平台边界有独立判词。
不做什么：不补前序首判、不重写生产、不部署、不签父任务八的发布结论。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回。
这一时刻覆盖联合验收本身；轻档保护见
「最终共享字节触及轻档时怎样保原内部结果？」，
26 条逐项读回见「全部 26 条验收怎样汇合？」，
19 段拼起来能不能跑通见「19 段拼起来能不能跑通：一次真完整流程回放」。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；行位只是 2026-12-02 的快照。

| 材料或锚 | 本卡用它做什么 | 读取时机 |
| --- | --- | --- |
| 任务根与材料根 | 任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130`；材料根 `specs/delivery-quality-routing-cost-20261130/`。`quality/...` 相对任务根，仓库路径相对认证工作树根 | 开工前 |
| `spec.md#需求到阶段追踪` 与 `spec.md#appendix-a--验收判据唯一权威` | 26 条原需、AC 与 Phase 的对应，以及每条判法 | 汇合前与独立判读 |
| `../archive/delivery-quality-reform-20261121/prd.md#task-7-reading`（1024、1052、1064—1069、1097—1144） | 父任务七的原句、容量边界与成本要求 | 写卡与判范围 |
| `decision-log.md` 第 44、47、48、54 行与工作包 4、5、6、12 的最终决定 | 原句、意图与不建新平台的边界 | 写卡与修复 |
| `phases/index.md#execution-index` 的 19 行 | 每张卡的真实路径、依赖与消费者；完整流程回放按这 19 行逐段走 | 开工前与完整流程回放前 |
| P1—P18 各卡的「下一消费者拿什么继续」与 `acceptance/index.json`（各卡交回后才有） | 各原首判的对象、判者、时点与限制 | 逐源汇合前 |
| `quality/evidence/build-code/P7/acceptance/index.json` | 当前唯一已交回的 AC 原件样例 | 汇合前 |
| `runtime/stage/stage-skill-runtime.mjs:90`、`runtime/adapters/local-skill-resolver.mjs:133` | 从实际最终根读 deps 与 payload，不以 import 成功代载荷 | 装载前 |
| `workflows/make-decision/skill-deps.yaml`（P9/T002 与 P10/T001 交回后应声明 spec-maker 与 spec-task） | 装载 gate 的真实声明来源；未声明记环境未就绪，不算目标 RED | 装载前 |
| `runtime/distribution/skill-bundle-release.mjs:423`、`:569`、`tools/cli/build-release.mjs:353` | 便携闭包与最终装配的真实组合 | 装载前 |
| `runtime/task/task-handle.mjs:82`、`runtime/evidence/acceptance-evidence-validator.mjs:30` | 认证保存、原件不可覆与证据八档 | 保存与判定前 |
| `quality/evidence/build-plan/2026-11-30-014-accepted-nineteen-outline.md` | 十九项末验收的原样范围 | 写卡与判范围 |
| `quality/evidence/build-plan/spec-author/2026-11-30-138-root-final-union-scope-clarification.json` | 本轮范围解释；两新链与复杂兼容回归 | 判三类分母前 |
| `quality/evidence/build-plan/source-recovery/` 的 001 至 006 | 原话、真答与治理边界；不是本次执行证据 | 判原需前 |
| `quality/evidence/build-plan/final-source-reader/2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md` | N009 模型 945 到真人 952 的引用确认；草图四处原维护义务 | 逐源汇合前 |
| `quality/evidence/build-plan/phase-contexts/quality/2026-11-30-022-p13-c08-case-type-source-correction.md` | C08 真实选复杂，禁止当真实 normal 正例 | 样本取用前 |

原包研究、设计与交接各三件，共 36 件；相对任务根
`quality/evidence/decision-maker/` 逐包直达，原件本身不改写。

| 原包 | 研究／设计／交接 |
| --- | --- |
| 包1 | `p1/research.md`、`p1/design.md`、`p1/handoff.md` |
| 包2 | `p2/research.md`、`p2/design.md`、`p2/handoff.md` |
| 包3 | `p3/research.md`、`p3/design.md`、`p3/handoff.md` |
| 包4 | `p4/research.md`、`p4/design.md`、`p4/handoff.md` |
| 包5 | `p5/research.md`、`p5/design.md`、`p5/handoff.md` |
| 包6 | `p6/research.md`、`p6/design.md`、`p6/handoff.md` |
| 包7 | `p7/research.md`、`p7/design.md`、`p7/handoff.md` |
| 包8 | `p8/research.md`、`p8/design.md`、`p8/handoff.md` |
| 包9 | `p9/research.md`、`p9/design.md`、`p9/handoff.md` |
| 包10 | `p10/research.md`、`p10/design.md`、`p10/handoff.md` |
| 包11 | `p11/research.md`、`p11/design.md`、`p11/handoff.md` |
| 包12 | `p12/research.md`、`p12/design.md`、`p12/handoff.md` |

原包三件可能彼此有旧时态矛盾，以真原答、当前日志的有效决定和 spec 为准。
不沿旧包 2 已撤销的删除 small、不沿旧包 12 的错 normal、
不沿包 6 的延期删除求绿。
版本观察 `165b422b` 不是所有实施的 before；
before 按原 Phase 首次修改前已接前写者完整组取。

## 每个文件由谁改，先做什么？

- **新增**：N/A — 本卡只读，不产生生产文件。
- **修改**：N/A — 没有生产、方法、测试或 oracle 改动。
- **禁止改动**：`runtime/`、`tools/`、`skills/`、`workflows/`、`tests/`、
  `spec.md`、`decision-log.md`、`phases/index.md`、其它 18 张卡，
  以及他人 `quality/evidence/` 下已有原件。
  理由：本卡是汇合与验收，任何改写都会污染被汇合的原件。

生产读范围不能并成写范围，也不能把 P1—P18 的写集 union 成 P19 写集。
机器字段的「写入集」是索引指针与只读快照；本卡实际写入集是 `none`
（`phases/index.md` 的 P19 行同值），不是要改 `phases/index.md`。
第一操作是认证保存最终输入身份和完整终态 git 差异，
再读现 loader 的实际闭包。

P1—P18 各原写主先交当前全件与原独立验收，P19 接收后只读；
P19 没有生产后写者。
发现缺口回原路径 writer；原 writer 保存修复增量，
原独立测试者另存受影响面的定向复验。
历史首判、其输入版本、判者、时点与原失败保持不可变；
汇合同时引用原首判与本次补件，不能称「更新首判」。

### 最终字节怎样进入真实装载？

1. 记录任务起点、终态 HEAD 与 tree、untracked 与 dirty 全差异、
   逐输入文件身份与字节。
   `git diff --name-only` 只供定位；独立者还要读真实 hunk、
   未跟踪内容与实际 caller。
2. 取正式交付的最终 release 根与原装配回执，
   沿 `validateRelease` 与 `validateSkillBundleRelease` 核全件。
   原交付尚未装配时，执行者只在现授权的隔离输出根调用既有
   `buildRelease`；这是验收装配，不是部署。
   输出目录必须绝对、空且已核归本作业。
3. 在 release 的 skill-bundle 根调用 `resolveStageSkillPackages`，
   读四阶段实际 deps 与 payload。
   逐项对回原 catalog、deps、bundle 与 manifest；
   bundle destination 到 path 走既有归一化单列，
   其它方法与脚本必须与最后交回源字节相同；
   源变动即本批失效并定向重取。
4. 对新 spec-maker 与 spec-task、通用索引、现十一份方法、
   真实模板与全部直接 caller 读实质正文。
   导航逐个追到现唯一权威；办事入口、模板与脚本仍直接可用；
   登记行不是可执行供件。
5. 在副本移走一个真实被声明的 payload 文件，同一 loader 命令必须拒绝；
   恢复同字节后重跑。
   原正式包与原质量件保持，失败原输出保留；
   环境或导入错误不冒目标业务 RED。

最低装载 gate 在**交付字节自己的** skill-bundle 根运行，
且**要载入的 loader 必须是交付里的那一份，不是认证源树的那一份**。
这三件（被检 bundle 根、执行它的 loader、被断言的 payload）在 capture 里各记路径与 sha256，
并写明三者同属哪一个 release 根。

路径口径写死，避免同名不同物：交付 release 根记作 `R`（`validateRelease` 的 `releaseRoot`），
它下面有 `R/skill-bundle/` 与 `R/runner/`（实读 `tools/cli/build-release.mjs:17-18`）。
被检根是 `R/skill-bundle`（`workflows/<stage>/skill-deps.yaml` 只在这一层），
loader 是 `R/runner/runtime/stage/stage-skill-runtime.mjs`
（`check-skill-consistency.mjs` 是 runner 的入口之一，它的静态 import 闭包把该 loader 带进 runner 签发；
2026-12-02 本树按 `runtime/distribution/runner-release.mjs` 的 18 个入口复算什么会随包走，
实测 runner 闭包 **85 件**，含 `runtime/stage/stage-skill-runtime.mjs` 与
`runtime/adapters/local-skill-resolver.mjs`；同一实测 `resolvePortableStageFiles({stage:'make-decision'})`
得 335 件、其中 45 件是 `runtime/`，**但不含** `stage-skill-runtime.mjs`——
所以 loader 要从 `R/runner/` 取，bundle 里没有它）。

```sh
# cwd 必须是交付里的 skill-bundle 根：R/skill-bundle
test -f workflows/make-decision/skill-deps.yaml || { echo 'ENVIRONMENT cwd is not the delivered skill-bundle root'; exit 2; }
node --input-type=module -e "import {strict as assert} from 'node:assert'; import {createHash} from 'node:crypto'; import {readFileSync} from 'node:fs'; const loader=process.env.P19_DELIVERED_LOADER; assert(loader,'ENVIRONMENT P19_DELIVERED_LOADER must point at the delivered loader'); const h=b=>createHash('sha256').update(readFileSync(b)).digest('hex'); console.log('delivered_loader_sha256='+h(loader)); const {resolveStageSkillPackages}=await import(loader); const r=resolveStageSkillPackages({packageRoot:process.cwd(),stage:'make-decision'}); for(const name of ['spec-maker','spec-task']) assert(r.payloads.has(name),'ORACLE-FINAL-COVERAGE missing final payload '+name); console.log('bundle_root='+process.cwd()); console.log([...r.payloads.keys()]);"
```

三条反假绿纪律，缺一条这次装载就不算验过：

1. **退出码 2 单独记**：`test -f` 那条守卫失败报 `ENVIRONMENT`、退 2，
   按 T001「预期退出码」原规（「缺 Node、依赖或声明未就绪只记环境失败，不算 RED」）
   只记环境失败，**不算目标 RED**；目标 RED 只能是断言失败。
2. **loader 必须是交付那份**：`P19_DELIVERED_LOADER` 未设或指向源树时，
   记为「验的是源树 loader」的覆盖限制，不得写成「最终字节装载成立」。
3. **必须核对读的目录**：命令打印 `bundle_root=` 与 `delivered_loader_sha256=`，
   capture 里与 `R/skill-bundle`、`R/runner/runtime/stage/stage-skill-runtime.mjs` 两值逐字对上；
   对不上即本批失效。这条是本卡对「门禁读了同名但不同的文件」的专门防线。

该命令只作装载子判据；不证明三链、实际副作用或全部 AC。
loader 自身版本与依赖同批记录，装配取源根与调用 cwd 在 capture 中分别写明。

### 19 段拼起来能不能跑通：一次真完整流程回放

依据：用户 2026-12-02 原话「选项1，但是每个phase要真实验收自己哪一部分，
P19要真实验完整流程」。本条只加判据，不改 AC 条数。

**这条与各 Phase 自己的验收是什么关系**：各 Phase 的验收证「我这段」；
P19 的验收证「19 段拼起来能跑通」。两者不能互相替代：
19 张卡的验收都绿，也不构成全流程通过；全流程回放通过，也不替任何一张卡补首判。
所以本卡既读各卡首判，也必须另跑一次完整流程回放。

**「段」是什么，先定义清楚**（不定义这一段，两名判者会对「跳过」出相反结论）：
一段 = `phases/index.md#execution-index` 里的**一个 Phase 行**，19 行即 19 段；
段号就用该行第 1 列的 Phase 编号（`P1`…`P19`），不另造编号。
**但 19 段不是一条单线**：P1—P19 里含互斥路线分支——普通走 P10、P11，
规划走 P9、P12，这两支在同一次真实任务里不会同时经过；P19 是元验收段，
本身不产业务物。所以「走到底」按**所选路线实际经过的段序列**判，不按 P1→P19 的自然数序判。
回放必须写死它走的是哪一条路线的段序列，并列出该序列**不适用**的段及不适用原因；
不适用 ≠ 跳过：不适用要在 `walk.jsonl` 对应行写 `applicable=false` 加路线依据
（引该路线的真实入口与档位），跳过写 `skipped=true` 加谁授权。
**按路线分别回放的规则**：普通链（P1—P8 中该路线实际段 → P10 → P11 → P13 → … → P17、P18 → P19 出口）
与规划链（… → P9 → P12 → P13 → … → P19 出口）**各跑一次**，
两次各出各的原件、互不代替；每条路线的段序列在开始时写进 `flow-2/route.json`
（字段：`route`、`segments_applicable[]`、`segments_not_applicable[]{phase,reason}`、`entry`、`exit`）。
**终点不回流到起点**：flow-2 的「P19 出口」指**最终装配与联合判定所消费的业务与原件出口**
（最终 release 根、两链业务物、26 条原首判的读回输入），
**不含 AC-ROUTE-023 自己的判词**——那份判词由 `p19-final-byte-judge` 在 flow-2 交回之后另出，
顺序写死为「flow-2 落盘 → 判者出 AC-023 判词 → T002 出 AC-026 判词 → 26 条汇合」。
回放里若要求「拿到 AC-023 的 pass」才走得下去，即为自引用，判该次回放没发生。

**回放怎么做**：由没参与写卡与实施的 `p19-end-to-end-runner` 一人从头走到尾，
不是「各 Phase 各自交回、P19 只看汇总」。
起点是 P1 入口（真实入口，四档选择），终点是上面定义的 P19 出口，
中途每一段的交回件都必须是本次真实产物，不许一段用旧件或人工摘要顶替。
回放只写各真实业务任务已授权的根与本次受控 scratch，
不伪造用户选择、不代答确认、不改历史原件。
**写谁、写在哪**（这一条与「本卡写入集 none」不冲突，两者管的是不同对象）：
回放**不重做** P1—P18 的业务，它只在各 Phase 已交回的真实产物上做接缝消费与留痕；
新增写入面只有三处，都由 `p19-end-to-end-runner` 唯一写：
`quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-2/`（本次回放原件）、
各真实业务任务已授权的业务根（样本本身，与 P10/P9 原写主同根但**不覆盖**其原件，
按 append 或新编号落，原 byte 不动）、以及受控 scratch（`finally` 回收）。
与 P1—P18 原写主的先后写死：**原写主先交、回放只读后置**；
回放需要改任何前序原件时一律停手、回原 writer，不在回放里补签。

**回放要观察三件事**（每件都要留原件，不许只写结论）：

1. **能不能一路走到底**：从入口进来，沿所选路线一段接一段走到出口，
   中间**不许有一段断了靠人补**。段与段的交界处必须有上一段的真实交回件，
   下一段据此启步；断点、跳过点与人工补写点各记位置、谁补、补了什么。
2. **每段交回件能不能被下一段直接消费**：判据不是「格式对」，
   是**下一段真的用上了**——下一段要能指出它读的是哪一份交回件的哪一段，
   并在自己的产物里留下由它驱动的实际动作。只核格式、只核字段在场、
   只核文件存在，都按「没消费」记。
3. **全程有没有靠人临时跳过某段**：任何一段被跳过（含「这段先不做」
   「用别的件顶一下」「等后面补」），都记该段编号、跳过原因与谁授权。

**失败条件写死**：任何一段必须靠人补、靠人跳过、或下一段实际没消费
上一段的产物 → **整条不通过**。整条不通过时不得声称本任务完整通过，
不得拿 19 张卡各自绿顶替，也不得把缺口记成 `incomplete` 就放行收口——
`incomplete` 只用于「本次授权内确实取不到真实输入」的段，且必须具名 owner
与恢复条件；「靠人补」「靠人跳过」「没被消费」都不属 `incomplete`，直接判失败。

**这条挂在哪条 AC**：挂进现有的 AC-ROUTE-023 通过/失败条件（不新增第 27 条 AC），
证据落 `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-2/`，
与「两条新链各交出可用业务结果」的 `flow-1` 分开、互不代替。

### 两类新链与复杂兼容怎样在最终字节上联合？

三类各取一个具名真实任务及原需、真人选择、manifest 和已交业务物。
**普通与规划样本的资格都要求「最小多包任务」：至少两个有依赖的包**，
这是验收 1 的「多包」通过条件与两条包间负控能否复现的前提——
单包样本下「提前放行第二包」与「未齐先发起整体」两条负控无从触发，
所以单包样本只能记 `incomplete`，不能顶正例。
普通样本取 P10/T001 交回的真 normal 多包任务（≥2 包）；
规划样本取 P9/T002 交回的真 planning 多包任务（≥2 包）。
每个样本要逐包交出：该包原需、真选择、三物、该包审结论、
以及下一包据此启步的实际动作；再交全部包齐后的整体审与最终确认原件。
复杂不预设任务号：lead 在 P19 开工前具名指定一个真实复杂任务，
交原需、选择与 manifest；未指定时该链记 `incomplete`，
owner 是 lead 指定的样本提供者。
样本可复用早期真输入，但本次执行必须经过最终字节与实际执行者，
不能拿旧输出充当本次业务。
样本资格在 P19 开始时判一次并写进 `flow-1/use.json` 的 `sample_qualification`
（字段：`task`、`package_count`、每包的 `package_id`／`original_need`／`choice`／`artifacts[]`、
包间依赖、整体审与最终确认的 ref）；判不齐即该链 `incomplete`，不跑该链正例。

| 类型／生产者 | 本次最终字节上的实际链与接收物 | 独立读者必核 | 必须失败的受控负例 |
| --- | --- | --- | --- |
| 普通；P10/T001 | 真 normal 选择 → normal 第 4／5 步同 spec-maker 实例 → spec 增量、Phase、index → P11 逐包与整体两结论 → P13 普通核对 → 原接收者按文件继续 | 样本资格在 P19 开始时判：原需、真 normal 选择、三物、manifest、原答与 P10/T001 首判齐；复杂 C08 不得改标签 | 副本缺真实 Phase 或孤立新技能未入载荷：材料或装载明确拒认并指原 owner |
| 复杂既有流程兼容（风险观察项，不计 AC 分母）；P1—P8、P13、P16—P18 | 真 complex 选择 → 根流程与拆包 → 真实 decision、spec、Phase → build-plan 与 build-code 现声明方法 → 实际单元 diff、测试、处置 → spec-analyze 复杂对象 → 当前交接与接手动作 | 不把普通与规划新增的两层文件审注入复杂；P16/T001 真实能力与 P16/T002 完整执行两件各自存在 | 副本删当前声明方法正文或一条真实来源：独立读者拒认空锚与缺源 |
| 规划；P9/T002 | 真 planning 选择 → 原第 5／9 步两次确认 → task-maker 的 prd 增量、全部独立 tasks 与覆盖 → P12 逐包与全套两结论 → P13 任务与覆盖核对 → 后续任务接手者 | P9/T002 新三物与两真答为正例；另保 P9/T001 旧 build-prd 同作者实际消费结果，不拿它冒新链 | 副本移走一独立 task，或只用旧 prd 历史件：任务核对报缺文件与覆盖，不得无 Phase 跳过 |

两条新链与复杂兼容各保存本次 argv、cwd、执行身份、方法字节、
业务物、错误与接收原答。
授权内的可再生材料只写入各真实业务任务允许的根；
不把「生产写 none」解释成不能产生验收业务物。
不得伪造用户选择、替代真实确认、写旧任务，
或让同一人签自己的业务效果。
既有任务的确认不授权新增业务写入时，先用只读样本验证适用面；
需要新动作回原有权者，该面记 `incomplete`，其它面继续。

### 最终共享字节触及轻档时怎样保原内部结果？

本段落实原 D01「轻档不动」与 AC-ROUTE-024 的最终兼容观察，
不新增轻档路线或 AC 首判归属。
原答见 `quality/evidence/decision-log-refs/` 下的
`2026-11-30-user-decision-d01-restored.md`。
触发：共享根入口、步骤、实际 reader、spec-clarify 与 spec-specify、
spec-plan 及其模板、unit-kernel，或 small 实际到达的 spec-analyze、
stage-reflection、stage-handoff 出现影响其选择、确认、材料或动作的变化。
新可达 caller、默认或依赖也算，不以文件在声明写集内才查。

三件必需供件：同一真实轻档任务的原需、环境与权限、
真 small 选择与一次方案确认、原 spec、单 Phase 与纯指针 index；
原行为 before 完整共享消费组；final after 完整共享组。
现在没有该物理业务件；不得预造 input.json，
也不得拿 p2 合成 mini、历史标签或新作者代答补齐。
before 取该路径首次修改前已接前写者的完整组；
after 取 P1—P18 最后交回并装载的真实根。
观察者把同一真实输入交给互不见产物的两位消费者，
分别沿 before 与 after 的实际 small 方法消费一次。
比较路线与选择、澄清分支、确认位与次数、允许目标、产物内容、
预算与审查义务、下一动作与缺源恢复。
正例要求原本成立的结果在 final 组仍成立；
原错误如实保留，不修旧错伪造对照。
坏例只在隔离候选上加完整四节强制、预算必填、额外确认或独立审查之一，
原读者必须指出具体变化。

实际到达第 8 步时按原 caller 观察复盘与交接；未到达就记覆盖限制。
P14 的局部补件、P1 早期首判、最终 small hash 相同都不满足「同一最终组」。
已有原件覆盖同一真实输入、同一完整最终组且此后无相关变化时，
可直接引用并写明依据。
记录附在 `quality/evidence/build-code/P19/final-business-union.md`
的实际 append 返回原件后，回指原输入、原确认、两位消费者与两业务物。
补件由 `p19-light-path-observer` 判，原首判仍归 P1/T001；
本卡只交最终组补件与接收原答，不改原判词。
发现变化先保失败与当次完整组，回触达该路径的原 writer 只修其增量，
原独立者以同输入另存复验。

### 定序、读集与合并责任

- **读集**：`spec.md`、`decision-log.md`、`phases/index.md`、19 张卡、
  P1—P18 的 `acceptance/index.json`、本文点名的 runtime 与 tools 文件
  （见「接口符号清单」）与全部原首判原件。
- **定序写主**：P1—P18 原写主先交，本卡只读；
  同一路径同一时间只有一个写者，独立只读可并行。
  任务 1 先出三链与装载原件，任务 2 接它的最终字节做汇合；
  完整流程回放挂在任务 1 的验收 1 上，由任务 1 交出 `AC-ROUTE-023/flow-2/`，
  任务 2 不重跑它、也不拿它的结论替 26 条首判。
- **接口符号清单**：`resolveStageSkillPackages`、`resolveSkillPackage`、
  `resolvePortableStageFiles`、`validateRelease`、`validateSkillBundleRelease`、
  `openTask`、`captureCommand`、`readRecordBytes`、
  `validateAcceptanceEvidence`，全部只读。
- **合并责任**：三链取证由唯一只读操作者按上表顺序落；
  冲突回最先写该路径的前写者，lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，
  本文件不保存进度值。

## 怎么验证？

本卡没有生产改动，所以没有「改前失败、改后通过」的产品字节基线。
真实的三个判定对象是：最终字节上两类新链的联合（复杂兼容另列观察）、
19 段拼起来的完整流程回放、与 26 条首判的汇合。
三条都只能人读；命令只作辅助读数，退 0 不能替语义结论。
不适用 —— 本卡没有页面、组件、布局或交互交付：
写集为空，仓库根无 `apps/`。
判定依据：全局规格「验收对象是什么？」引的 `quality/evidence/build-plan/2026-11-30-015-conditional-ui-applicability.md`（sha256 `f365f387af5e55b096c1f846e207c821882014ffb35499d3b2dfbd2c767cba13`，第 18—21 行：本次十九项无前端写集；出现前端写集须回该件重判）。若本卡实际读到页面／组件写集，按该件重判，不沿用 N/A。

逐卡读回在仓库根运行，期望 `2 rows; 0 failed`：

```sh
node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P19-final-byte-and-business-union.md
```

改前基线取 P1—P18 最后交回前的完整组与 AC-ROUTE-007 的既有 pass 原件。
不拿 P7 那一份代其它 25 条，也不拿「P7 pass」推整任务可用。

### 同输入正反例怎样判？

期望来自原需、附录 A 与已定决定，不由实施者自报结论生成。
副本只在测试者同进程受控 scratch 建、用、`finally` 收，
原业务与历史只读。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 真实最终交付全件 | 两类新链业务物与接收原答各指到正文；复杂兼容另一条观察 | 缺件回原写主 |
| 移走一个被声明的 payload | loader 拒绝并指被移走件 | 恢复同字节后重跑 |
| 普通样本缺真实 Phase | 材料或装载拒认，不产出「可用」结论 | 回 P10/T001 补件 |
| 规划样本少一个独立 task | 任务核对报缺文件与覆盖 | 回 P9/T002 补 |
| 复杂样本删一条真实来源 | 独立读者拒认空锚与缺源，记风险观察 | 回原 P1—P8 writer |
| 26 行里删一条首判 | 汇合表点名缺面，不跳过 | 回该 Phase 原判者 |
| 遮掉 P16 两结果之一 | 复杂观察判未完成并记风险，不改 AC-023/026 判词 | 回 P16 原判者 |
| 下一依赖包被提前放行（首包审结论未落盘就进第二包） | 该次回放判失败并点名被提前放行的包 | 恢复首包先后顺序后同入口重跑 |
| 未等全部包齐就发起整体验收（只留前一半审结论） | 该次回放判失败并点名缺的包 | 补齐全部包审结论后再发起 |
| 副本含未声明新 public 节点 | 平台边界判 R-008 冲突 | 回原 writer 撤该节点 |
| 副本新增一条审查轨（某已定路线多出一个审查点或一次派发） | 平台边界判 R-008「提高审查面」冲突、不通过，并点名该路线与该审查点 | 回原 writer 撤该审查轨后再判 |
| 副本把某路线的审查面从本包／本节扩到整包／整稿／整阶段 | 同上判不通过，判词写明 before／after 的范围两值 | 恢复原审查面后重判 |
| 副本让已定路线承担更重审查（层数、面数、次数任一增加） | 同上判不通过，判词指出增加的那一维与两值 | 回退该增量后重判 |
| 只做合法修复或必要复验、审查三列不比改动前多 | **不得**判 R-008 冲突（正控：防止把修 bug 误判成提高审查面） | 无需恢复；判词写「属合法修复或必要复验」 |
| 完整流程中某段靠人补（临时手写一件顶替交回件） | 该段记「靠人补」，整条回放判不通过并点名该段与谁补 | 补出该段真实交回件后从该段重走到出口 |
| 完整流程中某段被跳过（「这段先不做」「用别的件顶一下」） | 该段记「被跳过」，整条回放判不通过并点名谁授权跳过 | 恢复该段后从该段重走到出口，不拿后续已过的段代它 |
| 下一段只核格式/字段在场/文件存在，实际没用上一段产物 | 该段记「没消费」，整条回放判不通过并点名两端的文件与段号 | 让下一段真的消费上一段产物后重走该接缝 |
| 19 张卡验收全绿、但没跑完整流程回放 | 判该次回放没发生，不得称全流程通过 | 补跑完整流程回放，不拿卡绿顶替 |
| 只有目录或旧绿报告 | 判该次回放没发生 | 重取本次原件 |

只收到声明清单时，结论写明「只能核声明，不能发现未声明冲突」。
没有所需全件时，该面记 `incomplete`，不写成通过。
完整流程回放这一面只有一种例外：本次授权内确实取不到某段的真实输入，
该段记 `incomplete` 并写具名 owner 与恢复条件；
「靠人补」「靠人跳过」「下一段没消费」三种情形**不许**记 `incomplete` 放行。

### 失败与回滚

装配或业务断链只停依赖该件的链，回原 writer 或原供件者；原失败保留。
来源缺失回原供件者，原业务未判回原 Phase 作者与首判者，
边界冲突回实际 writer。
回滚只撤本作业在 workspace 的生产改动与已登记的 scratch：
唯一只读操作者按登记范围回收本作业写入的临时目录与隔离装配输出，生产与历史一字节不动。
`quality/evidence/` 下本卡新增的证据目录**不可回滚**：成功、失败、`incomplete`、撤回判词都按不可变原件保留，
需要撤销结论时只追加一条引用原记录的新状态，不覆盖或删除旧失败。
不整份 checkout、不删真实业务物、不改原判词、
不重写 `spec.md` 或索引。
撤回增量后本卡保持未完成，
不能靠「回滚后材料仍绿」称验收 23 或 26 通过。
不可逆步骤 N/A — 本卡不写库、不发布、不改权限、
不删版本控制之外的内容。

## 下一消费者拿什么继续？

- **下游**：原整任务验收者与阶段收口者取得最终字节身份、装载五事实、
  两类新链业务物与复杂观察、19 段完整流程回放的原件与中断点，以及
  26 条首判的汇合表、独立判词、发现与全部未证面。
  后续真实任务接手者拿最终字节与三类样本的真实业务物继续。
- **残余与未闭环**：26 条中只有 AC-ROUTE-007 已交首判原件（2026-12-02 实读）；
  其余 25 条以待各 Phase 交回为准，当前记 `incomplete`。
  三链回放、19 段完整流程回放与边界裁决尚未执行，记 `incomplete`，
  时点在本阶段实施交回前；完整流程回放的判据见「19 段拼起来能不能跑通？」。
- 计划证据文件名只标用途；实施以现 appendRecord 与 captureCommand
  实际返回 ref 逐次保存，每次修后判词仍新存，不覆盖旧失败。
- 本卡不签 root 阶段完成，不代反思、成本与正式交接，
  也不补父任务八的发布启用结论。

## 每张任务卡怎么写？

本 Phase 按开发与验收范围切成两个任务：
一个交最终字节上的两类新链与复杂观察，一个交 26 条首判汇合与平台边界。
另外，验收 1 里另挂一次由没参与的人从 P1 入口走到 P19 出口的真完整流程回放
（用户 2026-12-02 原话「每个 phase 要真实验收自己哪一部分，P19 要真实验完整流程」）；
它不新增任务、不新增 AC，判据见「19 段拼起来能不能跑通？」。
各段回放互不代替；审查与终末验收仍按 Phase 一次。
任务编号本 Phase 内从 T001 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：从最终交付全件取得三类实际可用结果

为什么做：各局部首判看不见装配遗漏与最终跨包断链。
谁在什么时候用：`p19-final-union-runner`，最终字节稳定、
要判两类新链能不能用、复杂兼容有没有回归那一刻。
真实输入：最终 release 根、P1—P18 最终全件与首判、
两类新链真实任务的原需与真选择。
交付什么：同一最终字节的装载五事实、三类本次业务物与独立接收原答，
加一次从 P1 入口走到 P19 出口的完整流程回放原件（每段交回件与被下一段
实际消费的证据）。
失败信号：孤立目录也能装载成功，或某类只交标签与旧输出；
或完整流程里有一段靠人补、靠人跳过、下一段没消费上一段的产物。
不做什么：不写生产、不补首判、不部署、不建新验收平台。
前置：P1—P18 交回最终全件与自身首判；两类新链真实输入与明确授权。
怎么做：先保输入身份与全 diff，再按本卡装载五步与两链协议实际执行；
完整流程回放另由 `p19-end-to-end-runner` 按「19 段拼起来能不能跑通？」执行。
怎么验收：验收 1；loader 正反、三业务正文与完整流程回放都由独立读者判。
证据：现 capture 返回的 argv、cwd、执行身份、exit 与 raw，
加业务物与接收原答，加 `AC-ROUTE-023/flow-2/` 的 `walk.jsonl` 与 `breaks.md`。
下游（含何时停）：任务 2 接最终字节做汇合；
缺件停对应链回原提供者，其它面继续；完整流程断在任何一段，
整条不通过并点名该段与谁补。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-008；N-001、N-002、N-008；
  工作包 4、5、6、12 的最终决定；FR-ROUTE-008、FR-ROUTE-011、
  FR-ROUTE-012、FR-ROUTE-018；AC-ROUTE-023。
  最终真实装载与两类新链完整业务；复杂兼容另列风险观察；沿途首判不可代。
  轻档最终兼容补件另见轻档节，原首判归 P1/T001；
  不写 AC 编号进本字段，以免把 P19 伪造成该 AC 的首判 Phase。
  为什么这条能解决：以现 loader 与现装配复现最终组合，
  能看见局部首判看不见的装配缺口。
- **输入**：P1—P18 真实最终交回与首判原件；
  P10/T001 真 normal 三物按 P19 开始时判资格；
  P9/T002 新 planning 三物与 P9/T001 旧同稿分开；
  `workflows/make-decision/skill-deps.yaml` 在 P9/T002 与 P10/T001 交回后
  声明 spec-maker 与 spec-task；当次未声明只记环境未就绪，不算目标 RED；
  真实 complex 匹配材料；各原供件者在对应执行前提供原需、原答、
  选择、manifest 与授权。consumer 是两类新链真实下游；缺件回各原 owner。
- **文件 / 符号**：只读、无生产修改。symbol: `resolveStageSkillPackages`。
  首读 `runtime/stage/stage-skill-runtime.mjs`、
  `runtime/distribution/skill-bundle-release.mjs`、
  `tools/cli/build-release.mjs`、`runtime/task/task-handle.mjs`。
- **动作**：只读全部生产与原件，不修改生产代码或方法。
  认证保存输入身份与全 diff；以现 release 与 resolver 装载实际最终根；
  按三类链取得真产物与接收原答；在独立副本移走真实声明 payload 并恢复。
  另按「19 段拼起来能不能跑通？」由 `p19-end-to-end-runner` 跑两次完整流程回放
  （普通链、规划链各一次），各出 `flow-2/route.json`、`walk.jsonl`、`breaks.md`。
  开发范围是只读执行与证据保存，不改任何生产字节。
- **使用场景**：`p19-final-union-runner`｜P1—P18 交回最终全件、
  最终字节稳定之后｜材料根 `phases/index.md#execution-index`
  与各 Phase 的 `acceptance/index.json`｜看到两类新链各出本次业务物
  并被真实下游接住｜不写生产、不补前序首判、不部署。
- **输出 / 失败**：最终载荷与两类新链各自可用结果、独立接收原答；
  孤立目录、旧不同字节、C08 冒 normal、P9/T001 冒 P9/T002、
  缺供件仍通过均拒。
  临时副本只回收同进程登记 scratch，原失败与交付物保持。
- **边界 / 禁止改动**：生产、技能、测试、oracle、原任务、pre、archive、
  历史、他人 dirty 问题陈述模板、账本、facts、index、spec 一律只读；
  不加 public 入口、部署、provider 或权限；
  验收业务物只写其已授权实际任务根。
- **依赖**：P1、P2、P3、P4、P5、P6、P7、P8、P9、P10、P11、P12、P13、
  P14、P15、P16、P17、P18
- **测试层级 / 技能**：主技能 `testing-system-blueprint` 定分面、
  命令与证据；实际回放沿现 capture 执行，不在本卡调用 build-code 测试技能。
  面是真实装载、材料业务、两链效果与独立接收；
  无 UI、数据库与新网络服务，所以不造截图或压测。
- **场景 / 夹具或服务**：正例是实际最终 release、两类新链完整输入
  与两条路线各一次的完整流程回放；负例是自有副本缺被声明 payload、Phase、task 或原来源，
  以及 `flow-2` 的三种受控负例（靠人补、靠人跳过、下一段没消费）。
  清理只用现临时 owner 的同进程创建、消费与 finally 回收；
  不删活作业、符号链接或换 inode，不覆盖正式源。
- **RED/GREEN 门禁命令**：`node
  --input-type=module -e "import {strict as assert} from 'node:assert';
  const {resolveStageSkillPackages}=await import(process.env.P19_DELIVERED_LOADER);
  const r=resolveStageSkillPackages({packageRoot:process.cwd(),
  stage:'make-decision'});
  for(const name of ['spec-maker','spec-task'])
  assert(r.payloads.has(name),'ORACLE-FINAL-COVERAGE missing final payload '+name);
  console.log([...r.payloads.keys()]);"`
  跑前先 `test -f workflows/make-decision/skill-deps.yaml`（见「最终字节怎样进入真实装载？」的三条反假绿纪律）。
- **预期退出码**：RED nonzero; GREEN 0。cwd **必须是交付里的 `R/skill-bundle`**，
  loader 由 `P19_DELIVERED_LOADER` 指向 `R/runner/runtime/stage/stage-skill-runtime.mjs`；
  cwd 或 loader 取错时守卫报 `ENVIRONMENT`、退 2，只记环境失败，不算目标 RED。
  RED 是受控缺失被拒（断言失败），不是 setup 或导入失败。
  本卡无产品实现前后，不用生产回退造红；
  机械通过不代两链效果，当前未执行。
  **当前实读（2026-12-02）**：`resolveStageSkillPackages` 在本树只返回 16 个 skill，
  无 `spec-maker`、`spec-task`，`workflows/make-decision/skill-deps.yaml` 零命中这两名；
  故本命令当前**必然 RED**，且该 RED 来自前置未声明（P9/T002、P10/T001 未交回），
  按卡内原规只记环境未就绪，不算目标 RED。
- **RED 目标失败**：ORACLE-FINAL-COVERAGE；同一 loader 断言在缺最终必需
  payload 时必须失败，错误须指到被移走的那件；
  缺 Node、依赖或声明未就绪只记环境失败，不算 RED。
- **GREEN 判定器**：ORACLE-FINAL-COVERAGE；独立者按验收 1 取得最终装载、
  三业务与真实接收及缺件恢复，明确拒孤立目录和旧绿；
  gate 只判装载子面。
- **证据**：planned:
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-1/use.json`
  同目录 `loader.json`、`business/`、`negative-controls.md` 与 `consumer-run/`；
  另 `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-2/` 下
  `route.json`（两条路线各一份）、`walk.jsonl`、`breaks.md` 与 `consumer-run/`；
  RED 原件记被移走件与拒绝原文，GREEN 原件记本次 release 根、bundle 根、
  loader 路径与三者 sha256；本次未执行。
- **覆盖上限**：只判这批最终字节、这批样本、授权内的业务；
  不证明任意任务、外部宿主正式启用、长期性能，
  或前序缺失的首次独立验收。
- **停止 / 恢复**：最终字节不稳定、类型或授权缺失、业务物缺失，
  停其面回原供件者；断链回原 writer 与原测试者，
  重新交回当前全件后只复验受影响接缝。
  不可重试的非法输入零重试，其它安全工作继续。
- **完成**：前置（不作完成条件）：真实 loader、capture 与就绪结构可读。
  完成条件（只写效果）：AC-ROUTE-023 的普通与规划两条新链在至少两个
  有依赖的包上可被独立接收者使用，且「提前放行」「未齐先发起」两条负控
  都被判失败；缺件被拒且恢复有原件；
  由没参与的人从 P1 入口走到 P19 出口的完整流程回放每一段交回件都是本次
  真实产物、都被下一段实际消费，中断点为空，且无靠人补、无靠人跳过；
  任何一段靠人补或跳过、或下一段没消费上一段的产物，整条不通过；
  复杂兼容按风险观察项单列（不计 AC 分母、不作通过条件）；
  触发时另交轻档最终兼容补件与独立判词（原首判归 P1/T001）；
  未观察面记 `incomplete`，不用总 exit 0 签全部。

### 任务 2：逐源汇合原首判并裁决真实终态平台边界

为什么做：末段业务成功仍可能掩盖原需漏验、未经证明的质量与未声明控制面。
谁在什么时候用：`p19-platform-boundary-reader`，任务 1 交出最终字节后、
要判整任务边界那一刻。
真实输入：任务 1 的最终字节与两链原件、P1—P18 各自首判、完整任务 diff。
交付什么：26 条逐条汇合表与独立边界判词；未证面与恢复条件具名。
失败信号：给出 26 行 pass 与文件名，却没打开原件与完整 diff。
不做什么：不补前序首判、不改原报告或 oracle、不写新账本、不签发布。
前置：任务 1 交最终字节与两链原件；全部前序首判与受影响复验。
怎么做：先读齐原 Source、`spec.md` 需求到阶段追踪、完整终态 diff 与实际 caller，
再形成 AC-ROUTE-026 判词；AC-ROUTE-023 的判词须先于它落盘。
两条判词都在盘上后，才进入 26 条逐条读回（这两条按验收 2「**读回顺序写死**」的①②读回）。
读序写死为四步：①核 AC-023 判词在盘；②读原 Source、追踪、全 diff 与 caller；
③形成并落 AC-026 判词；④两条在盘后汇合 26 条。
不得为了「先有产物再读源」把②挪到③之后——那会让边界判词在没有来源对照的情况下成形。
怎么验收：验收 2；删一个首判或遮 P16 两结果之一必须被独立者点名。
证据：逐源汇合记录、边界判词与原件 ref；
完整性用现 `validateAcceptanceEvidence`。
下游（含何时停）：原整任务验收者与阶段收口者；
缺源回原 owner，质量缺失不冒完成，安全工作继续。
残余：未取得的原首判留 `incomplete` 与 owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-008；父 PRD 任务七 1082—1084；全部 26 条原需；
  FR-ROUTE-008；AC-ROUTE-026。
  逐全源保原首判，完整终态 diff 与 caller 未长另一平台。
  为什么这条能解决：原首判原件加完整 diff 逐条对照，
  能发现被一句总绿遮掉的未验面。
- **输入**：T001 最终字节与两链原件；P1—P18 各原产物、首判、原题原答、
  范围与受影响复验；完整任务 diff 含未声明文件由执行者取。
  consumer 是原整任务验收者与阶段收口者；缺件回各原 owner。
- **文件 / 符号**：只读、无生产修改。symbol: `validateAcceptanceEvidence`。
  首读 `runtime/evidence/acceptance-evidence-validator.mjs`、
  `runtime/task/task-handle.mjs` 与 `spec.md` 的需求到阶段追踪。
- **动作**：只读原材料与生产，不改代码或方法。
  逐 26 条展开真实 AC 与原 Task，打开原产物与首判全文；
  保独立性、版本与限制；另从完整 diff 与 caller 判 AC-ROUTE-026；
  原缺件回原 owner。开发范围是只读汇合与证据保存。
- **使用场景**：`p19-platform-boundary-reader`｜任务 1 交出最终字节后、
  要判整任务边界那一刻｜任务 1 的最终载荷与
  `quality/evidence/build-code/P7/acceptance/index.json` 等各 Phase 首判目录｜
  看到 26 条逐条有原件、边界判词点名未声明控制面｜
  不补前序首判、不签发布启用。
- **输出 / 失败**：逐源原判词与 AC-ROUTE-026 独立结论；
  缺首判、同形错答、只列路径、只看声明写集或以 T001 补前序均拒；
  原报告失败不可改，不发布「全部 pass」遮缺口。
- **边界 / 禁止改动**：全部生产、技能、测试、冻结 oracle、历史、pre、
  他人 dirty、账本、spec、index、facts 只读；
  不新增 collector、schema、调度器或许可链，
  不替父任务八签发布启用。
- **依赖**：T001
- **测试层级 / 技能**：主技能 `testing-system-blueprint` 定分面与证据；
  面是原件完整性、独立逐源语义与真实 diff 及 caller；
  无新运行行为，UI、数据库与新服务不适用。
- **场景 / 夹具或服务**：正例是真实全部原需、AC 与当前首判原件；
  负例是受控汇合副本删一个首判、P9/T001、P9/T002 或
  P16/T001、P16/T002 任一结果，必须被独立者点名。
  正例的 `original-ref.txt` 与 `platform-boundary.json` 取自本次
  `appendRecord` 返回 ref 与原件，不预先手写。清理同任务 1。
- **RED/GREEN 门禁命令**：`node
  --input-type=module -e "import {strict as assert} from 'node:assert';
  import {readFileSync} from 'node:fs';
  import {createHash} from 'node:crypto';
  const {openTask}=await import(
  '/Users/Hugh/Hugh/Project/workflowhub-delivery-'
  + 'quality-routing-cost-20261130/runtime/task/task-handle.mjs');
  const {validateAcceptanceEvidence}=await import(
  '/Users/Hugh/Hugh/Project/workflowhub-delivery-'
  + 'quality-routing-cost-20261130/runtime/evidence/'
  + 'acceptance-evidence-validator.mjs');
  const t=openTask('/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/'
  + 'delivery-quality-routing-cost-20261130',
  {projectName:'workflowhub',
  taskId:'delivery-quality-routing-cost-20261130'});
  const ref=readFileSync('original-ref.txt','utf8').trim();
  assert(ref.startsWith('quality/evidence/build-code/P19/'),
  'ORACLE-FINAL-COVERAGE-SCAN wrong record scope');
  const bytes=readFileSync('platform-boundary.json','utf8');
  assert.equal(bytes,t.readRecord(ref),
  'ORACLE-FINAL-COVERAGE-SCAN report differs from independent original');
  const r=validateAcceptanceEvidence(JSON.parse(bytes));
  assert.equal(r.acceptance_criterion_id,'AC-ROUTE-026',
  'ORACLE-FINAL-COVERAGE-SCAN wrong object');
  assert.equal(r.result,'pass',
  'ORACLE-FINAL-COVERAGE-SCAN independent verdict not pass');
  for(const e of r.refs)
  assert.equal(createHash('sha256').update(t.readRecordBytes(e.ref))
  .digest('hex'),e.sha256,'ORACLE-FINAL-COVERAGE-SCAN original bytes mismatch');"`
- **预期退出码**：RED nonzero; GREEN 0。cwd 为本作业受控 scratch。
  每次独立判词无论 fail、incomplete、pass 都经现 appendRecord
  保存新的不可变 JSON，保全部旧失败。
  正例同字节，负例只改副本的报告对象、结果或声明摘要；
  同 argv 拒异于本次原件，恢复同字节再核。
  缺文件或 setup 不是目标 RED，当前未执行。
- **RED 目标失败**：ORACLE-FINAL-COVERAGE-SCAN；scratch 报告异于真实独立原件、
  错误对象、非 pass 或真实 ref 字节不匹配时，断言必须失败；
  受控负例先触报告差异断言。
  缺原首判或另一子结果的语义拒认按验收 2 观察，
  不假称命令能自动识别所有漏项。
- **GREEN 判定器**：ORACLE-FINAL-COVERAGE-SCAN；GREEN 要求本次独立判词 `result`
  为 pass；独立者依原 Source 与完整 diff 及 caller 判边界，
  26 条保原状态；命令只证报告、ref 与原件字节一致，不代语义通过。
- **证据**：planned:
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-026/doc-1/use.json`
  同目录 `source-union.md`、`platform-boundary.json` 与 `consumer-run/`；
  独立判者署名、输入、原答、发现与处置逐件保存；
  当前未执行，不预填 pass。
- **覆盖上限**：不把来源身份或摘要当业务效果，不补前序首判，
  不证明未跑的未来使用或正式部署；
  草图四处配套未闭不能靠原 owner 待办称已修。
- **停止 / 恢复**：原判缺失回原 Phase 作者与原判者，
  原源缺失回材料 owner，边界冲突回原 writer 或有权者；
  只停对应裁决，保失败，修后新原件与最终字节定向复核。
- **完成**：前置（不作完成条件）：机器报告与 ref 校验可读。
  完成条件（只写效果）：AC-ROUTE-026 有真实独立边界判词，
  26 条首判链与未证面可追；缺任一不得总体通过；
  非 pass 保原因、owner 与恢复，不由本 writer 签质量。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，
拿最终交付与全部原首判真用一遍，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
三次回放各出各的原件：最终字节两类新链（含复杂观察）一次，26 条汇合与平台边界一次，
19 段拼起来的完整流程一次，互不代替。
第三条是真完整流程回放（用户 2026-12-02 原话见「19 段拼起来能不能跑通？」）：
各 Phase 的验收证「我这段」，这条证「19 段拼起来能跑通」，两者不能互相替代；
19 张卡都绿不构成全流程通过。
证据文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交 26 行 pass、只给目录、没打开最终字节、
没跑 loader、没打开原首判。
即使命令退 0、两链名称与 26 行都在，仍判对应回放没发生。
本卡的验收 1、2 指本节这两次回放，另加一次挂在验收 1 上的完整流程回放，
不指附录 A 的第 1、2 条；
附录 A 条号在「全部 26 条验收怎样汇合？」表里写「第 N 条」。
第三条回放不新增验收节、也不新增 AC：它挂进验收 1 的 AC-ROUTE-023
通过/失败条件，证据落 `AC-ROUTE-023/flow-2/`，与 `flow-1/` 互不代替。

### 验收 1：AC-ROUTE-023 装载成立，两条新链各交出可用业务结果

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p19-final-union-runner` 没写本卡、没参与 P1—P18 实施，
  （与任务 1 的执行者是同一个具名角色；本卡不再用第二个名字指同一人）
  也没参与任务 1 实施。
  在本阶段最后变更落盘后，他只拿最终 release 根、
  `runtime/stage/stage-skill-runtime.mjs` 与各 Phase 交回的业务物，
  按本卡装载五步与两链协议真跑一遍。
  **AC-ROUTE-023 的通过条件用多包真实任务，不是各走一包**：普通链与规划链
  各取一个最小真实多包任务（至少两个有依赖的包），沿原入口观察
  首包审结论落盘后才交下一包、全部包齐后才发起整套审、整套审后才到原最终确认。
  每次交出业务物并交给对应下游。
  **两条强制负控与正例同批复跑**：① 把下一依赖包提前放行（首包审结论未落盘
  就让下游进入第二包），必须判失败并点名被提前放行的包；② 未等全部包齐
  就发起整体验收（只留前一半包的审结论），必须判失败并点名缺的包。
  两条负控的失败读数落 `quality/evidence/build-code/P19/acceptance/`
  `AC-ROUTE-023/flow-1/negative-controls.md`；任一条没被判失败，该次回放不通过。
  另按全局验证策略跑一次复杂既有流程作共享变更兼容回归，单列为风险观察项，
  不计 AC 分母、不作通过条件。
  另在自有副本移走一个被声明的 payload、一个真实 Phase 与一个独立 task，
  各拒一次后恢复同字节重跑。
  **AC-ROUTE-023 还含一次真完整流程回放**：由 `p19-end-to-end-runner`
  （没参与写卡、实施与本次两链回放）从 P1 真实入口一路走到 P19 出口，
  中途每一段交回件都是本次真实产物；观察三件事——能不能一路走到底、
  每段交回件能不能被下一段直接消费、全程有没有靠人临时跳过某段，
  判法与失败条件只读「19 段拼起来能不能跑通？」一节，本节不重抄。
  这次回放与上面两类新链各出各的原件：两类新链落 `flow-1/`，
  完整流程落 `flow-2/`，互不代替。
- **测试数据从哪来**：P1—P18 交回的最终全件与首判原件；
  P10/T001 的普通三物样本，入口
  `quality/evidence/build-code/P10/acceptance/index.json`，
  P10 交回后才有；
  P9/T002 的规划三物与两真答；complex 取真实复杂原需、选择与 manifest。
  两类新链真选择的原话在
  `quality/evidence/build-plan/source-recovery/` 下的
  `2026-11-30-005-original-interaction-and-intent-confirmation.json`。
  坏例只用测试者同进程 scratch 里的副本。
- **怎样算通过**：本次使用记录的中断点为空；装载输出含 `spec-maker`
  与 `spec-task`；普通与规划各至少两个有依赖的包，第一包审结论原件先于
  第二包下游动作、全部包齐后才出现整套审与最终确认，两条新链的业务物
  各指到真实下游动作与产物路径；**下一依赖包被提前放行，或未等全部包齐
  就发起整体验收，判不通过**；两条负控各被判失败并点名，否则该次
  回放不通过。复杂兼容另出一条观察与接收原答，只作风险项。
  缺件负例拆三个检查：
  被声明的 payload 由 loader 命令拒认，恢复同字节后同命令通过；
  缺真实 Phase、缺独立 task 各用一个授权的隔离副本删掉该文件，重跑正例实际
  消费它的原读口或续步入口（普通链与规划链各一份），必须拒绝或停在具名缺口、
  不得续步，恢复同字节后同入口输出与正例一致；
  人工对表（`acceptance/index.json` 与 `phases/index.md` 行、规划覆盖表与
  本包 task 清单）只作定位，不替代实际入口的拒认观察。
  两处读者观察各留缺口面、owner 与恢复动作，不冒充 loader 的 RED。
  下游 `p19-downstream-task-runner` 拿普通业务物实际开始一项后续动作，
  产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/`
  `flow-1/consumer-run/`；被下游退回算不通过，命令退 0 只作前置。
  **完整流程回放这一面**：`p19-end-to-end-runner` 从 P1 入口走到 P19 出口，
  每一段交回件都是本次真实产物，且每一段都能指出下一段读了它的哪一段、
  在下一段产物里驱动了什么实际动作；中断点为空。
  **任何一段必须靠人补、靠人跳过、或下一段实际没消费上一段的产物 → 整条不通过**；
  这三种情形都不许记成 `incomplete` 放行，也不许拿 19 张卡各自绿顶替。
  `incomplete` 只用于本次授权内确实取不到真实输入的段，且须具名 owner 与恢复条件。
  只核格式、只核字段在场、只核文件存在，都按「没消费」记，判该段失败。
- **证据是哪一份**：两个目录各出各的——
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-1/` 是两类新链：
  `use.json` 记谁、何时、拿什么、看到什么；
  `loader.json` 记装载 argv 与输出；`business/` 装两类新链业务物与复杂观察；
  `negative-controls.md` 记提前放行、未齐先发起两条负控的失败读数；
  `consumer-run/` 是下游产物。
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-2/` 是完整流程回放：
  `use.json` 记执行者、起止时点、拿到的入口与出口原件；
  `walk.jsonl` 每行一段（段号、本段交回件 ref、下一段读了哪一段、
  在下一段产物里驱动了什么实际动作、是否靠人补或跳过）；`breaks.md` 记断点、
  跳过点与人工补写点（无则写「无」加理由）；`consumer-run/` 是出口下游的实际动作。
- **谁判**：`p19-final-byte-judge`，未参与写卡、实施与三次回放的独立判者。
  只读两个目录的原件与装载正文，判这份证据能否证明
  装载成立、普通与规划两条新链真跑通，以及 19 段拼起来真的跑通；
  复杂兼容另记观察。两次回放的判词各判各的，`flow-1/` 通过不代 `flow-2/` 通过。
- **什么条件停手**：装配或业务断链时停该链，回原 writer 或原供件者；
  最终字节或真实类型缺失时停该面。
  反假绿四条（原两条只挡得住一种，本条按 2026-12-02 实测补齐）：
  ①命令退 0 但输出为空即停；
  ②拿旧一轮证据顶这一轮即停；
  ③**零命中退 0 也算假绿**——`vitest -t 'ZZZ_NO_MATCH'` 实测 `30 skipped`／exit 0，
  `node --test --test-name-pattern='ZZZ_NO_MATCH'` 实测 `tests 1 / pass 1`／exit 0
  （零命中与单命中的 `tests` 数值相同，断言 `tests == N` 对 `node --test` 无效）；
  所以任何过滤式门禁必须断言输出里出现**具名** `✔`／`✓` 用例行，否则不认；
  ④**门禁读的文件必须是要改的那个**——同名不同物已在本仓发生过
  （`text('normal')` 读 `flows/normal/SKILL.md`，只有 `text('complex')` 才读根 `SKILL.md`）；
  本卡装载 gate 因此打印 `bundle_root=` 与 `delivered_loader_sha256=` 并对 capture 逐字比对。
- **AC-ROUTE-024 的补件谁判**：触发时由 `p19-light-path-observer` 按轻档节
  协议判；原首判仍归 P1/T001，本卡只交最终组补件与接收原答，
  判词落 `quality/evidence/build-code/P19/final-business-union.md`。
- **证明哪几条需求**：R-008、N-001、N-002、N-008、FR-ROUTE-008、
  FR-ROUTE-011、FR-ROUTE-012、FR-ROUTE-018、AC-ROUTE-023。

### 验收 2：AC-ROUTE-026 终态差异没有越出平台边界，同次读回 26 条首判

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p19-platform-boundary-reader` 没写本卡、没参与任何 Phase
  实施与验收 1。
  在本阶段最后变更落盘后，他只拿 `spec.md#需求到阶段追踪`、
  `phases/index.md#execution-index`、P1—P18 的 `acceptance/index.json`
  与完整任务 diff，逐条打开已有原首判全文（本卡两条按下面的顺序先落盘再读回）。
  再按真实 hunk 与实际 caller 判七类公共行为、事实底座与四条方法路线
  有没有长出第二平台。
  另在汇合副本删一条首判、遮掉 P16/T001 或 P16/T002 之一，验证拒认。
  **读回顺序写死**：① 验收 1 先落 AC-ROUTE-023 的独立判词；
  ② 再由 `p19-platform-boundary-judge` 按完整终态差异与实际 caller
  形成 AC-ROUTE-026 判词并落盘；③ 两条判词都在盘上后，汇合读者才把
  这两条作为 26 条中的第 23、26 条读回。①②未完成时，汇合表这两行
  只记 `pending`（等本卡判词），不记已读、也不记断链；把尚未生成的
  本卡判词写成已读或断链，判该次汇合不通过。
- **测试数据从哪来**：各原 Phase 独立判者提供的判定时输入、版本、
  原答与范围；任务 1 的最终字节与两链原件，路径在
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-1/`；
  当前变化涉及的原 owner 交必要复验原件。
  原 Source 与真用户答仍是期望来源，哈希不能替语义。
- **怎样算通过**：AC-ROUTE-026 的通过条件只判平台边界：
  独立判词逐项点名新增机制的真实 consumer 与源，
  七类公共行为、事实底座与已定路线保持；
  发现未声明 public 节点、第二账本或第二进度权威时判 R-008 冲突。
  **审查强度面照同一批判**（`spec.md:1535` 逐字一处）：
  沿实际 caller 逐条已定路线核「审查的层数与面」，出现下列任一即判 R-008 冲突、
  **不通过**：新增一条审查轨（多出一个审查点或一次派发）、
  把某条路线的审查面从「本包／本节」扩大到「整包／整稿／整阶段」、
  或让某条已定路线承担比改动前更重的审查义务（层数、面数、次数任一增加）。
  **「提高审查面」怎么观察——三列机器可读的比对，不靠印象**。
  判者在改前与改后各取一次下列三列，逐行比对，写成 `platform-boundary.json` 的
  `review_intensity` 字段（`{routes:[{route, review_points, object_scope, dispatches_per_object}]}`）：

  | 列 | 从哪实读（唯一来源，不许自报） | 什么算变大 |
  | --- | --- | --- |
  | 审查点数 | `runtime/review/stage-materials.json` 的 `units`（当前 10 个 unit）与 `stages.*.profiles` 的键数；`reviewRuleFor(stage, track, scope)` 返回的那条规则所声明的派发面 | 某条已定路线多出一个 unit／profile／审查点 |
  | 审查对象范围 | 同一规则的 `required` + `optional` 键集合，以及 `unit.required` 里的正文对象（如 `phase-maker` 的 `unit_material` 是**一张卡**、`spec-plan` 的 `unit_material` 是 `{spec, phase_authorities, phase_index}` **整包**） | 某条路线的对象从「一张卡／一节」变成「整包／整稿／整阶段」，或 `required` 键集合变成超集 |
  | 每对象派发次数 | `skills/wh-review/SKILL.md#author-review-dispatch` 第 2 步的「同批」与 `runtime/review/review-policy.mjs` 的 `requiredReviewMode`（`terminal` 为 `single_round`，其余 `full_only`） | 同一对象被派发两轮，或同一轮多派一个审查者 |

  判法写死：**任一路线的任一行 after > before，且判词指不出本任务的原需／AC／已定决定
  作为该增量的授权依据，即判 R-008「提高审查面」成立、不通过**；
  after ≤ before 全部行相等则这一面通过，判词写「三列逐行相等」。
  合法修复与必要复验按 `spec.md:203` 原义照做，不因本判据被算成提高审查面；
  判者须在判词里**分开两栏**写「这一行属合法修复或必要复验」与「这一行属提高审查面」，
  两栏都不许空。
  26 条首判逐条读回是任务 2 的交付面，也是 Phase 收口的必要条件：
  26 条每一条都要打开原判词（本卡两条按上面的顺序先落盘再读回），
  缺任一条即 T002 不完成、Phase 不完成，不得收口；该缺口不改变
  AC-ROUTE-026 的证明范围，但不是可忽略的断链。
  删一条首判、遮掉 P16 两结果之一是任务 2 的观察负例，必须被点名。
  T002 交付面的「根本没做」：只给 26 行 pass 与文件名、
  没打开原件与完整 diff，判该交付没发生，不改 AC-026 判词。
  **26 条「打开读回」也不是终点，必须被下游拿去做出一个具体收口决定**：
  下游是 `p19-stage-closer`，本任务之后做阶段收口的那一位（不是判者本人）；
  他在「所有 26 条首判都落盘、要判这个阶段能不能收口」那一刻拿这份表与
  边界判词做事，动作是三件真产出，缺一即本条不通过：
  ①据 26 条逐条读数写出**逐条收口决定表**：每一条写「这条的读数 → 它是否阻塞收口 →
  不阻塞时凭什么」；**只有判 pass 才能不阻塞**，`incomplete`／`unavailable`／`missing`／
  `unverified` **一律阻塞收口**，不许用「其余都过了」盖过去。
  「具名风险承接」只用来记 owner、影响与恢复条件，**本身不解除阻塞、不产生收口动作**；
  要把某条非 pass 转成可收口，必须指向真实有权用户的原答（`human-confirmations` 下的原件），
  且该例外只记在决定表里，**不改该 AC 的判词、不改本 Phase 的完成条件**；
  ②据该表落**一个具体收口动作**，二选一：
  **要么**按本篇第 10 条「回写五项」把五项交由**各现唯一 writer** 走已授权原入口落盘，
  收口者只提交收口决定与缺口、收集各入口回执（argv／exit／原始输出），
  **自己不动手写**这五处（与「验收 Phase 才能做的检查」第 10 条
  「P19 只交事实、指针与缺口」一致）；
  **要么**在决定表里具名写出「不收口」并点名阻塞的 AC、owner 与恢复条件——
  两条都算真动作，只写「可以收口了」不算；
  ③把任何一条读数缺失、原件打不开、或首判与其原件矛盾的情形写成具名阻断，
  点名该 AC 与 owner，不许并进「已读完」。
  三件落在 `AC-ROUTE-026/doc-1/consumer-run/`：
  `closeout-decisions.md`、`closeout-action.json`（或具名不收口的决定）、
  `blockers.md`。
  失败条件（任一成立即本条不通过）：下游拿不到这 26 条或缺其中一条
  （含本卡两条未按①②顺序先落盘就要求读回）；决定表有一行没写「是否阻塞收口」；
  收口动作既没落盘也没具名写「不收口」；或下一段实际没消费——
  P19 交回件与后续接手交接里指不出它读了决定表哪一行、据它做了什么。
  只核「26 条都打开了」「每行有一个档位」不判通过；
  26 条读回本身仍按上段判 T002 交付面，两者不互相代替。
- **证据是哪一份**：目录
  `quality/evidence/build-code/P19/acceptance/AC-ROUTE-026/doc-1/`。
  `use.json` 记本次使用；`source-union.md` 记 26 条逐条读回；
  `platform-boundary.json` 是沿 `acceptance-evidence.v1` 的独立判词；
  `consumer-run/` 是收口者的实际动作。
- **谁判**：`p19-platform-boundary-judge`，未参与写卡与实施的独立读者；
  只读该目录与完整 diff，判这份证据能否证明边界没有越界；
  26 条逐条读回按任务 2 的交付面另判；缺任一条即 T002 与 Phase 不完成，
  但不改写 AC-026 判词。
- **什么条件停手**：来源缺失回原供件者；原业务未判回原 Phase 作者
  与首判者；边界冲突回实际 writer 或原有权者。
  只停具体裁决，保原失败、unknown、延期与未取得在分母里。
  反假绿四条同上（见验收 1 的那四条）。
- **证明哪几条需求**：R-008、FR-ROUTE-008、AC-ROUTE-026；
  26 条汇合是 T002 的交付面，不冒充 AC-026 的证明范围。

## 全部 26 条验收怎样汇合？

逐需求追踪沿 `spec.md#需求到阶段追踪`，不把 AC 数量当需求数量。
R-001 至 R-009 对应 FR-ROUTE-001 至 009；
N-000 至 N-016 对应 FR-ROUTE-010 至 026。
每条原需展开其追踪表的所有 AC 与 Task，不用一条代表多条，也不重编号。
26 条 AC 按 `spec.md` 附录 A 的顺序，各有一个首判 Phase；
承接它的 Task 见下表，实际回放行以该 Phase 的 `acceptance/index.json` 为准，
不要求 Task 数与行数一一相等。
本卡逐条读回，不改判；表列 Task 与该卡「来源 / FR / AC」字段核对，
少列或错列按断链记，回该卡作者补。

**本卡两条先落盘再读回**：AC-ROUTE-023 的判词先出，AC-ROUTE-026 的判词后出；
两条都在盘上后才进入 26 条汇合。未生成的本卡判词在汇合表只记 `pending`，
不记已读、不记断链；把未生成的本卡判词写成已读或断链，判该次汇合不通过。

读法固定三步，缺一步记断链：
第一步，按 `phases/index.md#execution-index` 打开该 AC 的首判卡与 Task。
第二步，打开该 Phase 的 `acceptance/index.json`，找该 AC 的行与 `evidence_dir`。
第三步，打开原件与判词，读出判者、时点、版本、原答与未证面。
反向再核一遍：19 个 Phase 每行至少承接一条 AC；
有 AC 没有 Phase 落点记断链，有 Phase 没有 AC 落点记漏源。
每条落点是 `quality/evidence/build-plan/<P编号>/acceptance/<AC编号>/`；
P19 自己的两条也按此放。

下表只记「本卡怎么核、不得丢什么」；状态以原 Phase 交回的原件为准，
本卡不代签。26 条缺任一条，T002 不完成、Phase 不收口。
2026-12-02 实读：26 条里只有 AC-ROUTE-007 已交回原件，
入口是 `quality/evidence/build-code/P7/acceptance/index.json`，五行判词为 pass。
其余 25 条未交回，逐条按上三步读，读不到记 `incomplete` 与 owner。

| 附录 A 验收号 | AC | Phase／承接 Task | 本卡怎么核、不得丢什么 |
| --- | --- | --- | --- |
| 第 1 条 | AC-ROUTE-001 | P1/T001、T002 | 读原判词与原件；四档选择驱动首动作，未选不默认，普通合法继续 |
| 第 2 条 | AC-ROUTE-002 | P2/T001—T003 | 读原判词与原件；第 0 确认先于后续 0—9，三型拆法与翻译真反例 |
| 第 3 条 | AC-ROUTE-003 | P3/T001—T005 | 读原判词与原件；R6、R9、R10—R12 同义，四入口同版与指纹退役 |
| 第 4 条 | AC-ROUTE-004 | P4/T001、T002 | 读原判词与原件；完整包收敛的实际日志十项与有效审查原件 |
| 第 5 条 | AC-ROUTE-005 | P5/T001、T002 | 读原判词与原件；真未定轴、同题真答与原 owner 真实续步 |
| 第 6 条 | AC-ROUTE-006 | P6/T001、T002 | 读原判词与原件；唯一 spec 标准、完整 spec 与 WR001 及 Q01—Q13 原义 |
| 第 7 条 | AC-ROUTE-007 | P7/T001—T007 | 已交回：五行 pass；`flow-1` 首判 fail，终判见 `final-judge.md`；唯一 Phase 写法、完整卡与 index、独立回读 |
| 第 8 条 | AC-ROUTE-008 | P8/T001—T005 | 读原判词与原件；旧、新、缺项材料五接缝实际输出，第二趟未激活 |
| 第 9 条 | AC-ROUTE-009 | P9/T001、T003 | 读原判词与原件；旧 build-prd 同作者、同 prd 实际消费新任务标准 |
| 第 10 条 | AC-ROUTE-010 | P9/T002—T004 | 读原判词与原件；新规划 prd、独立 tasks、覆盖与两真实确认 |
| 第 11 条 | AC-ROUTE-011 | P10/T001—T003 | 读原判词与原件；真 normal 逐包完整 spec、Phase、index 与同实例 producer |
| 第 12 条 | AC-ROUTE-012 | P11/T001—T004 | 读原判词与原件；普通逐包四件与整体五件分开，独立业务对象 |
| 第 13 条 | AC-ROUTE-013 | P12/T001—T004 | 读原判词与原件；新 planning 三物两层审，不混 detail 与分节 |
| 第 14 条 | AC-ROUTE-014 | P13/T001、T002 | 读原判词与原件；三类型真实材料与正确核对对象、判词、报告消费者 |
| 第 15 条 | AC-ROUTE-015 | P14/T001 | 读原判词与原件；真账、可比重复两头、归因与未取得限制 |
| 第 16 条 | AC-ROUTE-016 | P14/T003 | 读原判词与原件；最终完整复盘三模式、两完整隔离输出与独立结果 |
| 第 17 条 | AC-ROUTE-017 | P15/T001 | 读原判词与原件；四类原失败与正确接手者、继续点，不凭时长叫停 |
| 第 18 条 | AC-ROUTE-018 | P15/T002 | 读原判词与原件；同一真实作业事件、唯一写主、错作业与迟到覆写负例 |
| 第 19 条 | AC-ROUTE-019 | P16/T001 | 读原判词与原件；真实 preflight 业务副作用、缺件停扩与真实接收 |
| 第 20 条 | AC-ROUTE-020 | P16/T002 | 读原判词与原件；完整 run-phase 真消费，两合同九逻辑读位原义保全 |
| 第 21 条 | AC-ROUTE-021 | P17/T001—T005 | 读原判词与原件；当次真交接路径与完整字节、原七状态与 13 块、独立续步 |
| 第 22 条 | AC-ROUTE-022 | P18/T001—T004 | 读原判词与原件；完整方法两完整日志与 source map、原题原答与缺源恢复；T004 另保旧判级读点对新旧两种写法都读出级别、读不到报具名缺口 |
| 第 23 条 | AC-ROUTE-023 | P19/T001 | 本次最终全字节装载、两条新链业务与独立接收；另含一次从 P1 入口到 P19 出口的完整流程回放（每段交回件都被下一段实际消费；任何一段靠人补、靠人跳过或没被消费即整条不通过）；复杂兼容另记观察 |
| 第 24 条 | AC-ROUTE-024 | P1/T001；P19/T001 补件 | 读原 small 字节与同输入行为；T001 另保触发后的完整最终组补件 |
| 第 25 条 | AC-ROUTE-025 | P14/T002 | 读原判词与原件；`parsePhaseBudget`、`evaluateStageCost` 等真估算 consumer，必要复验不被去重 |
| 第 26 条 | AC-ROUTE-026 | P19/T002 | 完整终态 diff、实际 caller 与原需判平台边界 |

P3 的四真实 consumer 必须同批实跑，不只列四个名字；
51 条规则指针与 20 个实物入口不互相替换；
原十三概念按包 11 设计 483—500 逐项原义对到当前 alias。
26 条按 `runtime/evidence/acceptance-evidence-validator.mjs` 的八档逐项记；
非 pass 具体列原因。
原独立 pass 只保它覆盖的版本与对象；改后有影响须原 owner 复验。
证据身份相等不替语义。
每份报告保原 ref、自身字节身份、真实判者与时点、输入版本、
对象与范围、原判词与失败。
修后效果报告另存新的 append ref，并回指原报告、原发现、
变化 hunk、影响面与当前完整组。
当时根本没有所属 Phase 独立判定时，历史记「当时未判或原件未取得」，
不倒写「原时点已过」。
原负责者可以恢复真实供件、组织首次独立验收并记录新身份、版本与时点；
P19 只收事实，不自己补签。
优先由原独立测试者定向复验；不可达时由原负责者或 lead 具名安排
未参与实现的独立替代者，并保更替原因与实际身份。
只判受影响范围，不强迫无关全卡重审；
未取得原件记 `incomplete` 或 `unavailable` 与具名恢复。
不能总体 exit 0 吞掉未取得项。

## 验收 Phase 才能做的检查

本节只在本卡填；P19 是本任务唯一末验收 Phase。
复用既有 Phase、Task 与原始证据，不新增 stage、gate、审查点、schema
或校验器。

1. **入口准则**：逐条核 P1—P18 的实际 Done、写集交回与原首判，
   不以卡上写着 Done 冒事实。
2. **两份就绪件**：数据就绪件与环境就绪件各一份，独立成件放
   `quality/evidence/build-code/P19/`，各写 status。
3. **授权边界**：写目标账号与环境、副作用白名单与上限、
   明确禁止的动作、有效期与失败即停条件；全自动执行，不等用户到场。
   本卡不新增无人逐步调用的入口，也不新增出网或远端发布入口；
   若有自动触发或外发，沿原四段取输入生产、实际处理、发布与接收读回。
4. **逐条结论**：26 条各一行，写编号、一个档位、一条具名证据路径；
   结论行数与验收条数相等；非 pass 不计通过。
5. **五类执行事实**：逐条记命令与参数、cwd 与执行者、
   exit 与 signal 与 timeout，再记原始输出落点与机器报告；
   refs 按现九类标注。
6. **效果评测**：只写指标与统计量；基线在改动前实测，两侧条件可比；
   噪声不可估或无收益记 `inconclusive`。
7. **复验四项**：写复验者与修复者的上下文差异；
   F2P 与 P2P 用例按测试资产治理规则逐条列；
   所跑回归是最小可证伪集合；修复者自述不算复验证据。
8. **变更批准**：验收或用例集合每增删改，写独立批准者、
   `Rationale for Change` 与 `Impact Assessment`；没有变更写「无」加理由。
9. **分诊与关闭**：失败先复现，分诊者不是实现者；
   字段与终值只取现规定；不修的值写理由与风险接受人。
10. **回写五项**：`spec.md` 场景卡、`spec.md` 验收表、
    phase 契约的覆盖验收、`facts.jsonl` 既有字段、本次修复记录；
    五项由现各唯一 writer 走已授权原入口执行，P19 只交事实、指针与缺口，
    不直接写这五处，缺任一项记该 writer 的缺口。
11. **六项结论**：逐项写评估与局限、与计划的偏差、未充分测试的特性、
    未解决事件、残留风险、签核对象；无则写「无」加理由。
12. **防自证五禁令**：不用授权文本验证授权文本；不删到测试变绿、
    不改断言消音、不重跑到绿；黄金清单改动由另一主体批准；
    不用计数代替逐条；不把 `incomplete`、`unavailable`、`missing`、
    `unverified` 写成 pass。
13. **失败修复闭环**：失败、分诊、根因、修复回原 owner 的 Task、
    换上下文复验、回写五项；降级项同段写风险承接人署名。
14. **读数与未观察**：每条结论带读数，或写「还没观察、等什么、
    谁在什么步骤重跑」；没有读数的合格不算问题消失。
15. **19 段拼起来的完整流程**：逐段核每段交回件是本段真实产物，
    且被下一段实际消费（下一段指出读的是哪一段、在产物里驱动了什么）；
    任何一段靠人补、靠人跳过、下一段没消费上一段产物，整条不通过。
    这条与入口准则并列：入口准则逐条核各卡自述，这条核拼接后能不能跑；
    两者都不许用「19 张卡各自绿」代替。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，
  实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其它 Phase 落卡并行；
  实施期两类新链业务可在互斥业务根并行，
  共享写入与同一实例由唯一只读操作者串行。
- **超过预算写理由**：真实变更需要重开一轮时，
  由 lead 按内核 R1 判并写理由与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：三次回放各按内核 R1 一个周期；审查按 Phase 派一次，
  不按任务各派；修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md`
  的回读契约单列。
- **成本读数（人读估算，不作硬门）**：`acceptance_cost_total=50 active_min`；
  `phase_budget={soft_min:580,hard_min:1110,source:estimate}`
  （含 2026-12-02 新增的两次完整流程回放与收口三件；旧值 470—890 不含这两项）。
  T001 首次独立判读 30 active_min，只算 AC-ROUTE-023；
  T002 首次独立判读 20，只算 AC-ROUTE-026；
  装载与两链回放准备 240—480；逐源汇合与全 diff 准备 180—360。
  完整流程回放（两条路线各一次）另计 90—180；
  逐条收口三件（决定表、收口动作、阻断）另计 20—40。
  下沿 240+180+50+90+20=**580**，上沿 480+360+50+180+40=**1110**；
  沿途原 Phase 的首判不在跨 Phase 组内重复归因。
  若只跑一条路线，按该路线实跑记，不按两次全额计。
  真实 stage 成本由 root 在 stage 结束采同一窗口一次；
  本估算不能推实耗、等待归因或节省。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`none`（与「每个文件由谁改，先做什么？」里「本卡实际写入集是 `none`」同值）。
  `phases/index.md#execution-index` 是**读集**里的定位指针，不是本卡写集；
  它不出现在写入集字段里，以免下游把只读快照读成「要改索引」。
  该文件的 2026-12-02 快照为 sha256=
  a784c3f7d57488a2316439d9f77bcb503fdb01dc5e329c043e756b6bb3607bae
  （同日早前值 `aab3854d…` 已失效；两次值都只作旧快照指针，不作校验）
- **依赖**：P1、P2、P3、P4、P5、P6、P7、P8、P9、P10、P11、P12、P13、
  P14、P15、P16、P17、P18
- **消费者**：原整任务验收者与阶段收口者、后续真实任务接手者
- **gate_cmd**：`node ../../tools/cli/run-checks.mjs --material-root "$PWD"`
  （cwd 是材料根；同一入口的逐卡读回见「怎么验证？」）
- **oracle**：ORACLE-FINAL-COVERAGE-SCAN
  **这两个名字 2026-12-02 已按代码反向修正为真实标签。** 本卡实读：
  `ORACLE-FINAL-COVERAGE` 在 `tests/`、`tools/`、`runtime/` 共 **6** 处命中
  （`tests/contract/final-chain-runner.test.mjs`、`tests/contract/c05-final-coverage.test.mjs`）；
  `ORACLE-FINAL-COVERAGE-SCAN` 共 **1** 处命中（`final-chain-runner.test.mjs:1821`）。
  两者都真的进了断言，不再是空气标签。
  但仍然**不许把 `grep` 计数或 `-t <标签>` 过滤式当成门禁来「证明通过」**——
  标签存在只证判定器在跑，不证它量到了本条 AC；且过滤式零命中退 0 的假绿
  本仓已复现 5 次（见 `false-green-gate-sweep-20261202`）。
  两条 AC 的判定只能由独立判者人读完成；T001/T002 的两条内联命令
  只是**辅助子判据**（装载可否、判词原件是否被篡改），
  绿不证明语义通过，红也只证被断言的子面。
- **evidence_path**：planned:
  `quality/evidence/build-code/P19/acceptance/index.json`；
  实际原件由未来 append 交回
- **STOP**：只停缺当前最终字节、真实类型与授权、业务物、原首判或原 Source
  的具体面，回原 writer、独立判者或供件者恢复；
  质量缺失不冒完成，安全工作继续。
- **覆盖 AC**：AC-ROUTE-001、AC-ROUTE-002、AC-ROUTE-003、AC-ROUTE-004、
  AC-ROUTE-005、AC-ROUTE-006、AC-ROUTE-007、AC-ROUTE-008、
  AC-ROUTE-009、AC-ROUTE-010、AC-ROUTE-011、AC-ROUTE-012、
  AC-ROUTE-013、AC-ROUTE-014、AC-ROUTE-015、AC-ROUTE-016、
  AC-ROUTE-017、AC-ROUTE-018、AC-ROUTE-019、AC-ROUTE-020、
  AC-ROUTE-021、AC-ROUTE-022、AC-ROUTE-023、AC-ROUTE-024、
  AC-ROUTE-025、AC-ROUTE-026
- **Done**：前置（不作完成条件）：结构、就绪与原件完整性命令有真实输出。
  完成条件（只写效果）：AC-ROUTE-023 与 AC-ROUTE-026
  各由独立判者判过并被真实下游接住；AC-ROUTE-023 的普通与规划
  各走至少两个有依赖的包，提前放行与未齐先发起两条负控都被判失败；
  且 AC-ROUTE-023 另含一次由没参与的人从 P1 入口走到 P19 出口的
  真完整流程回放：每一段交回件都是本次真实产物、都被下一段实际消费，
  中断点为空；任何一段靠人补、靠人跳过、或下一段没消费上一段的产物即整条不通过
  （三种情形不许记 `incomplete` 放行，也不许拿 19 张卡各自绿顶替）；
  26 条逐条档位与真实 ref 保分母，且 26 条逐条读回完整
  （本卡两条按先落盘后读回），缺任一条即本 Phase 不完成；
  复杂兼容为风险观察项（不计 AC 分母、不作通过条件）；
  非 pass 给原因、owner 与恢复；当前无产品执行原件，不宣称任何通过。
- **AC-ROUTE-023**：incomplete `quality/evidence/build-code/P19/acceptance/AC-ROUTE-023/flow-1/use.json`（装载子面真跑通过：交付 release 在隔离空根装配、交付自己的 loader 读出 22 件载荷含 spec-maker 与 spec-task、移走被声明 payload 后同命令 exit 1 并具名该件、恢复后 exit 0，原件同目录 `loader.json`；两类新链真实多包业务、提前放行与未齐先发起两条负控、19 段完整流程回放本次均未发生，见同目录 `use.json` 与 `flow-2/use.json`。owner=lead：派 p19-final-union-runner 与 p19-end-to-end-runner 并取真实 normal／planning／complex 样本与授权；恢复条件逐条写在这两份 use.json 的 recovery_condition）
- **AC-ROUTE-026**：incomplete `quality/evidence/build-code/P19/acceptance/AC-ROUTE-026/doc-1/platform-boundary.json`（七类 public 行为与基线逐字相同、六条已定路线的 required／optional 键集合 after 与 before 逐条相等、每对象派发次数 before=after=1；审查点数这一列 units 由基线 6 增至 10，四个既有 unit 另有 principle_check／principle_source／principle_text 由 optional 改 required，两处如实列出交独立判者判。`result=incomplete` 的理由：本文件是读数，独立判词归 p19-platform-boundary-judge，本次未出。owner=lead：派该判者按完整 diff 与实际 caller 出判词）
