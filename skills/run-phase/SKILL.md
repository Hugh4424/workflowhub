---
name: run-phase
description: build-code 第 2–9 步的完整执行方法：每步的输入、首动作、产物、位置与读者、做错信号与恢复后下一动作；阶段职责、长任务控制与终末收口仍在 workflows/build-code/SKILL.md。
---

# Run Phase

读者：build-code 的 Phase 执行者、独立审查者与只读测试者。
拿它做什么：按当前 Phase 的步骤直接开工，并知道每一步交出什么、什么不能算完成。
读完第一件事：先读本 Phase 卡与第 1 步，再按任务编号从第 2 步起逐任务跑完第 2–6 步。

## 开工前备齐哪些件（N-037）

本技能**不是自足的**：正文会把该写的格式推到别的文件里（这是 P-001 要求的，写法只留一处）。
所以开工前先把下面这些**一次备齐**，不要写到一半才发现少文件——那正是 2026-12-04 陌生人回放卡住 6 步的原因。

| 件 | 什么时候用 | 不读会怎样 |
| --- | --- | --- |
| `skills/unit-kernel/SKILL.md` | 每一步：R1／R2／R5／R9 与四个必做动作、十一格卡 | 那一步会停在「不知道格式」上 |
| `skills/spec-specify/SKILL.md` | 第 5 步派 spec 专职写者时（唯一写法在那里） | 那一步会停在「不知道格式」上 |
| `skills/decision-maker/SKILL.md` | 包级收敛与十一格卡的写主 | 那一步会停在「不知道格式」上 |
| `skills/phase-maker/SKILL.md` | 见正文指针 | 那一步会停在「不知道格式」上 |
| `skills/material-writing/SKILL.md` | 每步的自核正文与产物形状 | 那一步会停在「不知道格式」上 |
| `skills/backend-testing/SKILL.md` | 测试层级与自动作业口径 | 那一步会停在「不知道格式」上 |
| `skills/wh-review/SKILL.md` | 第 11 步双路审的请求形状 | 那一步会停在「不知道格式」上 |
| `skills/stage-reflection/SKILL.md` | 交回前的单元复盘五问 | 那一步会停在「不知道格式」上 |
| `skills/design-source-extraction/SKILL.md` | 碰到外部来源时：怎么取、怎么登记 | 遇到时临时找，容易找错版本 |
| `skills/diagnosing-bugs/SKILL.md` | 实现卡住时：复现→最小化→假设→定位 | 遇到时临时找，容易找错版本 |
| `skills/isolated-browser-qa/SKILL.md` | 有页面改动时：浏览器验收的入口 | 遇到时临时找，容易找错版本 |
| `skills/knowledge-graph/SKILL.md` | 跨模块影响面判断时：图查询 | 遇到时临时找，容易找错版本 |
| `skills/plan-design-review/SKILL.md` | 设计侧要复审时：谁读、读什么 | 遇到时临时找，容易找错版本 |
| `skills/project-norm-init/SKILL.md` | 新项目接入时：规范初始化 | 遇到时临时找，容易找错版本 |
| `skills/simplicity-guard/SKILL.md` | 写共享文件或加机制前：简单性检查 | 遇到时临时找，容易找错版本 |
| `skills/test-routing-advisor/SKILL.md` | 选测试层级时：走哪一层 | 遇到时临时找，容易找错版本 |

**只备齐还不够**：每份都要能打开、能读到该节；打不开就停在该步并回该件的写主，
不要凭印象补格式——补出来的第二份写法正是本技能要消灭的东西。

**除了技能正文，还有这些模板／合同／参考（2026-12-04 补：回放者指出只列技能不够，只按上面收件仍会在中途找件）**：

| 件 | 什么时候用 | 不读会怎样 |
| --- | --- | --- |
| `skills/wh-review/contracts/build-code.md` | 执行阶段合同（五件与终末） | 写到那一步才发现没有模板，得回头找 |
| `skills/design-source-extraction/references/anti-patterns.md` | 反模式清单（实现前先看） | 写到那一步才发现没有模板，得回头找 |
| `references/isolated-consumption.md` | 隔离消费口径 | 写到那一步才发现没有模板，得回头找 |
| `skills/frontend-testing/references/page-audit.md` | 页面核对口径 | 写到那一步才发现没有模板，得回头找 |
| `skills/decision-maker/templates/package-context.md` | 上下文包模板（派发前必填） | 写到那一步才发现没有模板，得回头找 |
| `skills/spec-plan/templates/phase-template.md` | Phase 卡模板（八块节序） | 写到那一步才发现没有模板，得回头找 |
| `contracts/build-code.md` | 执行阶段合同（五件与终末） | 写到那一步才发现没有模板，得回头找 |

## 分支：什么情况读哪一节

| 你现在的处境 | 读哪一节 |
| --- | --- |
| 还没派第一个 Phase，要确认阶段能跑真实业务 | `workflows/build-code/SKILL.md#开工预检先跑通一次真实业务`（整个阶段一次，不是本技能每步一次） |
| 拿到 Phase 卡，要开工第一个任务 | 第 1 步（先读 `host_gate_ref` 并重核四件）→ 第 2 步，按「粒度」逐任务推进 |
| 任务是纯材料、无新增运行行为 | 第 2 步的 G-2 条、第 3 步的写集边界，其余照常 |
| 测试或验收要发外部、自动触发 | 第 4、5 步的 `skills/backend-testing/SKILL.md#自动作业与对外传输` |
| 实现就绪，要发独立审查与测试 | 「实现就绪后开发者做什么？」→ 第 8 步 |
| 收到 findings 或测试回件 | 第 9 步四态处置与定向复验 |
| 这一 Phase 是最后 Phase | `workflows/build-code/SKILL.md#最后-phase终末承接` |
| 要写证据、查文件名与字段 | 「证据：放哪、叫什么、证明什么」 |

## 边界

- 阶段职责仍归 `workflows/build-code/SKILL.md`：派谁、按什么走、何时停、长任务与三角色、终末收口都在那里；本技能承接第 2–9 步的完整执行方法、步骤编号与失败语义。
- 本技能不转移写权：开发仍是唯一写者，审查与测试只读，派发按阶段入口六类节；修复回原实施会话。
- 第 7 步的实际 diff 扫描仍由原 diff 所有人执行；本技能只给交接动作，不把扫描或写权转到审查者。
- 每一步都只按当前 Phase 的写集、冻结命令、真实原件和已确认 AC 工作；缺输入时停该路径，不用默认值或占位件补齐。
- **开工读材料（第 1 步）**：接到 Phase 卡先读 brief 的 `host_gate_ref`，重核四件——receipt 路径存在、`exit=0`、`argv` 里的 `--material-root` 与本次声明的材料根逐字相等、在 brief 声明的材料根下按 `shasum -a 256 spec.md phases/index.md <本包 Phase 卡> decision-log.md` 重算的四行与 receipt 的 `material_sha256` 逐字一致；任一不符就重跑同一门或停在读材料，**不进入第 2 步**、不写 RED、不写代码，记 `incomplete` 与 owner 派发者。小改动路线在首写前还要跑第 3 步的同一 build-code 首写门，程序拒绝即停在该首写前、不进入第 3 步实现。
- **同一处只有一个写主**与**等外部结果按事件**：只引 `AGENTS.md`「干活的规矩」与 build-code「长任务怎么控制」的规则正文，本技能不复述、不另立上限。
- **单元身份**：代码 Phase 审查声明 `unit=run-phase`，指向 `skills/wh-review/contracts/build-code.md` 的 `build-code/phase` 面；共用十二问、第一句判意图兑现、OCR 与异源口径只读 `skills/wh-review/SKILL.md`，本技能不另写第二套问句。不归本面：重做计划方向或代写规范、代跑测试；仍核承接意图、适用规则和测试断言。
- **交付与审查（R10/R12）**：交付按内核 R10 三件（定义见 `skills/unit-kernel/SKILL.md#单元交付三件`），第三件是代码 diff、测试原件与 findings 处置；审查按内核 R12 一次即结论——审查原件不绑被审版本，有效审查后只改解释字不追签、不重派。

<a id="process-not-applicable"></a>

## 流程：调研与设计不适用

本技能是执行契约，本步骤的输入已在 Phase 卡与阶段正文里定过；七步里的「上下文、调研、设计」三步不在本技能重做。

- **不适用**：「上下文」由第 1 步读材料与 Phase 卡承担；「调研」由阶段第 1–2 步与 `skills/phase-maker/SKILL.md#八步` 的输入承担；「设计」由 Phase 卡 `skills/spec-plan/templates/phase-template.md` 的「这一 Phase 交出什么？」与「这一 Phase 怎么验收？」两节承担（节名定位，行号随模板漂移，不按旧行号硬读）。本技能从「产出」起算，冷读／对抗／异源对应第 8 步，收敛对应第 9 步。
- **方案歧义回上游**：首改路径、成立条件或失败信号没写清，回 `skills/phase-maker/SKILL.md#八步`；方向、验收或取舍本身有歧义，回 `skills/decision-maker/SKILL.md#package-convergence`。回上游时停受影响步骤，写缺口、owner 与恢复条件，其余步骤继续。
- **拒认**：在本技能里现场补设计；把实现中的选择当已定方案；用「按计划实现」代替首改路径。

### 流程六项落点

- 上下文来源：第 1 步读材料与 Phase 卡；本技能不重做上下文。
- 谁派：按阶段入口的六类派发节，每 Phase 派一个开发者（唯一写者）；开发者自派独立审查者与独立测试者（**本支特有**：每 Phase 各一个）。**谁写、谁判、谁签只读** `skills/unit-kernel/SKILL.md#谁写谁判谁签`；审查只判差异与发现，测试只跑声明测试面并在开发者每轮改完后重测。审查周期与实例预算见内核 R1。见「角色：开发者、独立审查者、独立测试者」节。
- 歧义先 talk：方案歧义回 `skills/phase-maker/SKILL.md#八步`，方向或验收歧义回 `skills/decision-maker/SKILL.md#package-convergence`（见上一节）。
- 产出形状：第 2–9 步各自的「交付」行与原件。
- 谁审：第 8 步的独立审查与同源补充轴；开发不兼审。
- 怎么收敛：第 9 步 findings 逐条处置、受影响复验、缺口清单带 owner。

## 实现就绪后开发者做什么？

开发者在第 8 步实际调用 `skills/wh-review/SKILL.md#author-review-dispatch` 的代码适配分支，
与独立测试一同发出本 Phase 就绪对象，不等待一个角色结束后才派另一个。
需要发起本次代码单元补盲时，声明真实 `materials.unit=run-phase`、`stage=build-code` 与 `review_scope=phase`；
最后 Phase 合并终末时用 `review_scope=terminal`，不先后双审。
对象是完整当前 diff、承接 AC、approved_spec、acceptance_criteria、test_evidence、
真实消费者与原执行件；合同 `contracts/build-code.md`，仍经原代码路由和风险分级。
每个实际单元均同批发出外源补盲，按该 stage 全部启用配置源并行；低风险只描述原主审，
不免本次外源补盲。主审如为独立子代理，原件不冒 OCR；另取真实 OCR 补盲原件。
同批已有同 scope、完整同版对象的实际 OCR 请求时，只持该请求与结果原件，不再调入口发第二组；
具体同包与身份边界只读共用代码适配分支。Standards/Spec 与独立测试保原合同，原件直回开发者。
开发者逐来源处置，修后由原测试者复测受影响验收；周期预算只读内核 R1。

<a id="run-phase-external-ocr"></a>

### 外源 OCR 的具体请求形状（只读本节就能发，不必跳到别的技能）

**这一步常被做错，错的形态固定是：拿宿主子代理工具起一个「审查者」，
再看 `list_subagent_models` 只有一家就记 `unavailable`。**
`list_subagent_models` 查的是**宿主给我派子代理的路由**，不是外源审查的 provider。
外源审查的 provider 由 3rd-review 配置决定，与本单元的子代理路由无关。二者不是一回事。

**唯一入口**（旧裸 `skills/wh-review/scripts/wh-review-cli.mjs run` 已删除，调用即 `REVIEW_ENTRY_RETIRED`）：

```text
node tools/cli/stage-runtime.mjs review --action=record \
  --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> \
  --input=<任务根下的请求文件绝对路径>
```

`--input` 必须在**任务根内**（放 `/tmp` 报 `TASK_PATH_ALIAS`）。请求文件形状：

```json
{"request":{
  "stage":"build-code",
  "surface":"code",
  "review_scope":"phase",
  "unit":"run-phase",
  "materials":{
    "unit":"run-phase",
    "acceptance_criteria":"<本 Phase 承接的 AC 及其通过/失败条件>",
    "approved_spec":{"ref":"<仓内相对路径>","sha256":"<该文件实算 sha256>"},
    "test_evidence":{"ref":"<测试或步骤表路径>","sha256":"<实算>"},
    "review_instructions":"<只判什么、报什么、没有就说什么>"
  }
}}
```

- `materials` 必须是**对象**，不是数组（数组报 `MATERIAL_INCOMPLETE: caller materials must be an object`）。
- `materials` 的键只能取这些：`acceptance_criteria`、`acceptance_map`、`approved_spec`、
  `impact_map`、`intent_reconciliation`、`intent_translation`、`phase_map`、`principle_check`、
  `raw_requirement`、`reuse_map`、`review_instructions`、`test_evidence`、`unit`。
  自造键报 `MATERIAL_FORBIDDEN`。`unit_material` 只属 `surface=unit/<单元>`，代码面用了会报禁止。
- **`duration` 不是判据**：多家 provider 并行、单家通常几十秒到几分钟，
  kimi 一家实测可跑出数十万字节输出。**不要用几分钟的 timeout 判它失败**，
  被自己的超时打断只会得到 `REVIEW_CANCELLED`，那不是 provider 不可用。
- 收件看本入口返回的 `provider_results[]`：每项有 `provider`、`status`、`identity`，
  `status` 只有 `completed`／`failed`／`cancelled`／`running`。
  **「算不算走对」的硬指标只读 `skills/phase-maker/SKILL.md#three-part`，本节不复述**；
  本节只给可执行的请求形状与「看哪个字段」。
- 真实不可用（provider 自己 failed／cancelled）记 `unavailable` 与原因、owner 与恢复条件；
  同族来源只记 `same_source_degraded`。**不许把「我没发」记成「不可用」。**

## 角色：开发者、独立审查者、独立测试者

主会话按阶段入口的六类派发节派执行者（`workflows/build-code/SKILL.md#six-class-dispatch` 第 1 类）：一个 Phase 一个执行父代理，给一份 brief、原文指针与意图翻译表，不自己写代码、不自己跑测试、不自己兼审。**你现在是执行子代理。**你负责本 Phase 的代码与测试：写目标测试拿真 RED、最小实现、逐面跑命令、按 Phase 卡逐条做功能验收、处置 findings。你必须派：独立审查者一个（只判差异与发现）与独立测试者一个（只读跑声明面并逐条验收，发现问题回你修、改完由同一人复测受影响验收）；二级个数与谁测试谁审查由你按内核 R1 的预算自己定。你不许：自己签测试通过、把命令退 0 当验收通过、直接找用户（真歧义交主会话用 talk 问）、在没拿到审查与测试回报前宣称 Phase 完成。
**异源归属（本单元）**：本次每个实际单元均由作者同批启动**外部 OCR**补盲（`skills/wh-review/SKILL.md` 的代码路由，含不可用的检测与失败原件）；主审风险分级不免补盲。各轴按共用步骤保原件和真实来源，独立主审不冒异源；真实不可用记原原因与覆盖缺口并继续，不因异源缺失停安全工作，也不拿漏派冒不可用。异源必须是不同来源家族、各自独立上下文；同族子代理只记 `same_source_degraded`、不算异源；硬指标只读 `skills/phase-maker/SKILL.md#three-part`，本单元不复述。三段式判据正文只读 `skills/unit-kernel/SKILL.md#三段式判据`，本技能不复述。
开发者（执行者）是唯一写者，并**自派**独立审查者（只判差异与发现）与独立测试者（只跑声明的测试面）；谁测试谁审查、二级个数由执行者按内核 R1 的预算自己定（份数读阶段入口六类节第 5 类）。审查与测试原件直接回执行者（开发者），findings 回执行者（开发者）自判自改；。开工先读所属包的需求与意图翻译表，再动手。
执行者不直接找用户：真歧义写进回传的开放问题段交主会话，主会话用 talk 问一次，答复回同一执行上下文；与内核 R3 同门槛。审查走 `skills/wh-review/SKILL.md` 的真实入口，原件写本次单元名与面名（单元名取 `unit=<单元>`，面名按 wh-review 的真实作者映射读取；代码保原 code/phase 元组）、`agent:`、`dispatched_at:` 与 `origin:`（本轮 brief 路径）；下游开工先按 origin 打开本轮 brief 原件，核派发目录、单元与执行者，缺件或不属于本轮派发即停收。
上下文包由派发者在派发前按模板「原件指针与一句意图」节填指针与意图；表内旧名「原文三件与六列」指该节，照那里的命令核验，不 exit 0 不得派发。
派发与收件按阶段入口六类节，不写代码、不判审测；角色答不出，按退回列找人补，不代答。

| 角色 | 谁 | 何时派 | 读什么 | 交什么 | 独立性 | 答不出退回给谁 |
| --- | --- | --- | --- | --- | --- | --- |
| 开发者（唯一写者） | 本 Phase 执行者 | 每 Phase 第 2 步起，到第 9 步 findings 处置完 | Phase 卡、写集、冻结命令与 AC、真实接口 | 第 2–9 步的交付（真 RED 原件、最小 diff、测试面、逐面结果、AC 结果、diff 扫描）＋按 findings 自判自改＋每轮改完通知重测 | 唯一写；自审与自签不在本角色职责内（口径读 `skills/unit-kernel/SKILL.md#谁写谁判谁签`） | 退回原派发者（Phase 卡作者与主会话）补输入；方向或验收要改，退回原决定人 |
| 独立审查者 | 不同上下文的执行者；Standards 与 Spec 属同源补充职责，专业独立上下文按 build-code；外源适配另起 | 实现就绪并明确通知后（第 8 步），按上方共用动作同批启动适用角色 | 已就绪差异、承接 AC、声明测试面、实际执行原件、审查重点、原文三件与六列、Phase 卡「交付面」四项 | 一次审查（两栏并排、四态 findings）＋翻译对照一节（冷读三问与对抗三问）＋适用外源 bundle 逐路原件＋结果卡 `delivery_surface` 栏（四项全覆盖，槽值 `pass`／`needs_revision`）。**只判差异与发现，不跑测试面** | 开发不兼审；两栏并排不合并排名；异源不继承同源上下文；不改代码 | findings 回开发者；开发者自判自改，普通修订不重开首审；阻塞定向复验按内核 R1；未处置写未决＋owner |
| 独立测试者 | 只读测试执行者，与审查者不同上下文 | 开发就绪后（第 5 步）与开发者每轮改完后（重测） | 受影响 file／case 集合、声明的测试命令、真实环境与输入 | 命令、退出码、失败归因、覆盖限制；与审查回报在开发最后确认前汇合。**只跑声明测试面与重测，不判 findings** | 只读、不改代码、不写共享文件；与审查并行 | 退回开发者（原实施会话）修，再由本角色复测；改完未复测该 AC 不得记通过 |

**审查者 brief 增交付面**：派遣独立审查者时，同一份 brief 加 Phase 卡「交付面」四项与 `workflows/build-code/SKILL.md#phase-delivery-done` 判据；审查者在同一份结果卡写 `delivery_surface: pass|needs_revision`，不另派检查者。四项全齐才 `pass`；缺项回本 Phase 开发者修（stage 事实项回 make-decision 写主），修完同一审查者复验。交付面与代码同批提交，不新增角色、检查器或入口门。

**派测试子代理的 brief 必须带齐五件，缺任一项不许派**：①受影响 file／case 集合（逐文件逐用例）；②字面命令（可复制即跑的 argv，不写「跑相关测试」）；③真实输入路径（夹具、真实件、上游原件）；④该 Phase 卡的验收条目（哪几条 AC、每条要验什么）；⑤回执落点（原件写到哪个目录、哪份文件）。brief 之外不给判断结论，也不给「按上次结论办」这类转述。

1. **要答哪三问**：六个短名——冷读：对应原文哪句／哪项被降级／删掉哪条验收会红；对抗：谁做被写成读者／有角色没原件／绕过有无负控。本节只写这六个短语，不写整句问句；问句全文、六列列名与样张只在一处：`skills/decision-maker/templates/package-context.md` 的「原件指针与一句意图」节；两处不一致以那节为准。
2. **上下文包谁填、缺了退谁**：派发者在派发前按模板那一节填指针与意图；填不出就按模板该节的失败项办，不得派发；执行者（代码阶段是开发者）或审查者（代码阶段是独立审查者）因缺指针或意图答不出，退回派发者补，不拿会话摘要或转义补。
3. **原件放哪**：调研与自判报告 `quality/evidence/<阶段>/<日期>-<单元>-research.md`、上下文包 `…-context.json`、审查原件 `quality/reviews/<日期>-<单元>-review.md`（phase-maker 的回读另 `-readback.md`、异源另 `-heterologous.md`；task-maker 同源与异源各一份）；设计产物就是卡本身或代码 diff，不另存；run-phase 的测试走既有 capture 与 `quality/tests/`。
4. **完成证据怎么写**：上面这些路径写进该步 claim 的 `inputs`（一条一个纯路径，不加前缀）；角色→路径对照写进同一 claim 的 `observation` 首行；原件头写 `agent:`／`dispatched_at:`。都是人读标注，不改字段、不进 `steps.json`；step claim 的机器只核 `inputs` 非空。**两处例外要说准**：①decision-maker 自己的 `--bind` 会比「卡末声明的设计者／审查者」与原件自填 `designer`／`reviewer` 是否同名——只是字符串比较，同名可以自填两人绕过，独立上下文仍由人读署名与派发记录判；②`--bind` 只在显式运行时生效，本阶段不把它当完成依据，谁跑、何时跑写进交接。

<a id="task-is-the-unit"></a>

## 粒度：任务是最小开发与验收单位，Phase 是交付与审查单位

**逐个任务做，不整相位一遍。** 第 2–6 步在一个任务内完整跑完（该任务的 RED → 该任务的最小实现 → 该任务的测试 → 该任务的逐条验收），这个任务做完才进下一个任务；七个任务就是七轮，不是把七个任务的 RED 一起写完再一起实现。

- **任务里跑第 2–6 步**：每个任务都有自己的真实 RED、自己的可观察产物、自己那条验收回放。不许因为按任务跑就把 RED 省了，也不许拿上一个任务的 RED 顶这个任务。
- **Phase 里只跑跨任务的三件**：第 7 步整体 diff 扫描（一次扫全部任务的 diff）、第 8 步独立审查（可一次审整 Phase 的 diff，不必每个任务派一次）、第 9 步 findings 汇总处置与终末验收。
- **任务是最小单位，不是 Phase**：一个任务做不完、或两个任务必须一起才能验收，说明任务没切好——**再切任务，不拆 Phase**。Phase 的条数是交付与审查的粒度，不因为执行辛苦而增加。
- **不因按任务跑而加轮次**：同一份 Phase 仍是那 9 步、那一轮审查；变的只是第 2–6 步重复 N 次（N = 任务数），不是多派 N 次审查。
- **任务间的真实顺序**：按卡上任务编号做，卡写了依赖就按依赖做；上一个任务的验收没通过不许开下一个（卡里显式声明可并行的除外）。
- **Phase 层终末验收仍要跑一遍**：逐任务验收通过之后，仍按第 5、6 步对整 Phase 的全部 AC 做一次汇总核对——逐任务通过不等于整体通过（跨任务的接口、汇总后的使用回放由这一次核）。

<a id="multi-phase-parallel"></a>

## 多 Phase 并行：按写集相交判

多张 Phase 卡可同批开工，判据只有写集：**写集不相交即可并行，最多三包在途；写集相交才串行**，后写者开工前重读前写者当前字节（内核 R2）。不按「一次只派一个」限流，也不按 Phase 数或工时改判。

- **沿用现有写集成对检查**：能否并行读 `tools/cli/stage-runtime.mjs` 的 `P2/T009 — the one pair check`；同一写集的 Phase 成对拒绝，不另建机器门、不放宽写集检查。
- **每包起止与总墙钟**：每包在证据区记实际开始、结束与总墙钟读数；读数只作观察，不设硬门、不据此改验收。
- **不砍质量面**：并行不减少同源/异源审查、独立测试与陌生人回放；每包仍按第 8 步自派，按内核 `#单元最低流程件` 交原答。
- **设计侧草案制**：`spec.md` 与 `phases/index.md` 是单写文件；每包只写自己的 `spec-delta-<包>.md` 与索引行草案，由主会话单写主串行合并，并行包不抢写同一文件。

<a id="step-write-red-tests"></a>

## 第 2 步：先证目标失败

- **产物**：`quality/tests/<task>-red.output`（任务根，命令＋退出码＋原输出）

- **输入**：**当前任务**计划冻结的目标测试、oracle、`DO NOT TOUCH`、该任务要动的真实行为契约。oracle 唯一来源为该 Phase 预写测试及 `DO NOT TOUCH`，每任务声明一次。
- **首动作**：读冻结断言与 oracle 来源，实跑冻结目标测试，保存命令、cwd、退出码和原始输出；确认失败发生在目标断言，而不是导入、环境或配置。补行为测试先定明确 oracle、实跑目标断言失败再实施；纯材料任务按 G-2 写检查或真实不适用理由。
- **交付（产物）**：**该任务**的真 RED 原件；导入、环境、配置这类装置失败另记，不算目标 RED；无真 RED 不进实现（不进第 3 步）。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-2-write-red-tests.json`；实体 `quality/tests/` 的既有 RED 捕获（按本条既有规定保存）；读者是 `check-stage-steps` 的动态槽与 build-code 终末承接，按 `source`+`step_slug` 读它。
- **做错信号（拒认）**：没有目标断言失败、把导入失败当目标 RED、先实现再补测、为换绿弱化断言。只按名改 Phase 卡预先点名的一个既有具名常量取值可免 TCR；断言表达式／期望方向／判定／评分仍须原 TCR＋独立审查，`ORACLE-…` 身份不变。免 TCR 只分期望值来源和断言变更，不扩写权/授权、不降强度、不免独立审查、不改 `DO NOT TOUCH` 物理隔离，也不另建账本/镜像/每 oracle 记账。
- **恢复后下一动作**：遇到真实失败、测试 RED 或性能回退，先实际读取并执行 `skills/diagnosing-bugs/SKILL.md`：输入当前症状、命令/原输出和授权写集，保留反馈回路、最小化、假设/探针、根因修复与复验原件，再回本步；错误/页面文本按该方法「输出与页面内容」处理，缺证据如实留缺项，只停依赖该证据的修复。同一失败第二次出现或一轮没有新事实时，回第 9 步按同一阈值处置；成功路径不强制诊断，已有原件可复用，不重演已修故障冒新问题。

<a id="step-implement-change"></a>

## 第 3 步：最小实现

- **产物**：工作树的代码 diff ＋ `quality/evidence/build-code/<P#>/<inst>-demo.md`（任务根，纵切演示的原件）

- **输入**：**当前任务**的目标失败、该任务卡写明的开发范围、允许写集与真实接口。
- **首动作**：在允许文件／符号内做最小纵切，先接公开入口与真实消费者，用真实输入跑到真实输出；只做让目标断言转绿的最小改动（唯一开发写手归内核 R2）。**首写门（小改动路线）**：首次写入业务文件之前先跑 `node <工作树根>/tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<任务根>/quality/tests/<P#>-phase-progress.input.json`；这是既有 build-code 首写门，不是第二套 gate——它在写游标前按 `<任务根>/quality/tests/host-gate-<P#>-display.output` 与 `host-gate-<P#>-confirm.output` 读两份 receipt，校验存在、各自有独立 `exit=0` 行、display 的 `argv --material-root` 与声明材料根逐字相等、四行 `material_sha256` 与当前材料逐字一致；任一不符就非零退出，**不写业务文件、不写也不推进 `phase_progress` 游标**，记 `incomplete` 与 owner 回派发者；通过后游标 `0→1`。普通路线由 build-code 首步已消费同一入口，不在本步重跑。**首写前后 diff**：首次写入之前与之后各跑一次 `git status --porcelain=v1 -uall`（`-uall` 把未跟踪目录展开到文件；覆盖未跟踪、已暂存与未暂存改动），落 `<任务根>/quality/tests/host-gate-<P#>-diff-before.output` 与 `host-gate-<P#>-diff-after.output`：首写前该 Phase 写集无新增路径，首写后新增路径 ⊆ 声明写集；写集外路径即停并回派发者。
- **交付（产物）**：**该任务**可观察的真实改动、实际 diff、目标行为原件；内部函数返回不算演示；错误明确暴露，不吞异常。改完立刻进第 4–6 步收这一个任务，不接着做下一个任务的实现。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-3-implement-change.json`；实体 git 实体（实际 diff，按本条既有规定保存）；读者同上；终末 `diff` 另读实际 diff。本步完成以改动全部落在允许写集内且无吞掉的错误为准，越界或吞错即本步未完成；对应 Task 的目标行为交付也是本步完成条件。
- **做错信号（拒认）**：只铺内部层、把内部函数返回当演示（不能算公开演示）、越出写集、用兜底掩盖错误、把计划缺口自行改成产品选择。
- **恢复后下一动作**：计划或方向缺口一次列清影响、风险与需 owner 回答的问题，规格/Phase 交 build-plan，方向交 make-decision；不自行改材料。先继续不受缺口影响的安全部分，未知范围留给具名 owner 核实。

<a id="step-inspect-and-route-actual-tests"></a>

## 第 4 步：按实际差异选测试面

- **产物**：`quality/evidence/build-code/<P#>/<inst>-test-surface.md`（任务根，选中与不选的面各带理由）

**开工前先检查测试环境，四项逐条核，缺一项就停该面**：runner 可执行（本机 `node --version` 与非零退出即停）；依赖已装（解析走哪一层 `node_modules`，`node <runner> --version` 能起）；真实输入可读（本 Phase 要用的夹具、真实件、上游原件能打开）；环境失败与目标失败可区分（同一命令在坏输入与好输入上给不同信号）。任一项不过记 `unavailable` ＋原因＋owner＋恢复条件，不当成目标 RED，也不拿环境失败交差。

- **输入**：真实 changed files、当前 Phase 的测试声明、既有实现与消费者。
- **首动作**：按 `skills/knowledge-graph/SKILL.md` 查实际波及面并首次读源码：真实目标 affected 查波及面，按职责选完整 ID explain 既有实现；仅两个真实模块协作/依赖链才 path，先消歧端点。随后用 `skills/test-routing-advisor/SKILL.md` 选 simple/feature/fullstack，再选一条具体测试路线；路线含自动触发或对外发送时，同读 `skills/backend-testing/SKILL.md` 的「自动作业与对外传输」，按其判法与证据要求执行；本步只指路，不复述判法。
- **交付（产物）**：实际差异到测试面的对应关系、选择理由、风险场景与排除原因；trace 保查询→首次读源→改动，逐条说明新知与承接实现/边界。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-4-inspect-and-route-actual-tests.json`；实体 `quality/tests/` 的测试路线与实际输出（按本条既有规定保存）；读者同上（无专属机器 reader）。
- **做错信号（拒认）**：按目录名猜测试面、拿计划路线代替实际 changed files、图或选择器代替真实 oracle；拿日志、旧基线或未读源码当结论；不为凑收益造改动/依赖。
- **恢复后下一动作**：图缺失、歧义或目标不存在时如实记 exit 与 unknown，安全回原文与真实测试；位置漂移/旧决定/未证关系保 unknown，当前源纠正图；目标不存在 exit4、歧义 exit3、工具失败分记诊断/处置，安全编码继续；图不作质量许可。

<a id="step-run-tests"></a>

## 第 5 步：跑声明的测试并逐条做功能验收

- **产物**：`quality/tests/<task>-<面>.output`（任务根，逐条功能验收读数）

- **输入**：Phase 声明的逐面命令、`gate_cmd`、本 Phase 卡「这一 Phase 怎么验收？」的判据、真实测试环境与输入；开发期定向测试先跑。
- **首动作**：**先跑当前任务自己的那条验收**（任务卡「这个任务独立能验收的部分」点名的 AC），再跑该任务影响的其它测试面；用既有 `task.captureCommand` 或 `verify --action=execute` 保存 cwd、argv、exit、signal、超时/取消、原输出与清理事实；然后**由测试子代理按 Phase 卡「这一 Phase 怎么验收？」逐条做功能验收**：每条写实际观察、判据、反例与覆盖限制，落 `quality/evidence/<phase>/acceptance/<AC-id>/`（`<phase>` 写成阶段名与 P 编号，如 `build-plan/P7`；形状只读「证据：放哪、叫什么、证明什么」）；命令退 0 不等于验收通过。
- **交付（产物）**：每面的实际结果、失败归因、原件引用与未跑面的「哪一面／卡在哪／什么条件下能跑」；另交逐条功能验收观察与判据。Task 声明了 `check-added-failure-masks` 门命令时，按 `node tools/cli/check-added-failure-masks.mjs --base <phase_progress.base_head 的完整 sha> --task-path <任务根> --phase P<N> --strict` 执行；未声明该门命令的 Task 不套用，基线只取 build-code 首步 `run --action=execute` 写入的 `phase_progress.base_head`。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-5-run-tests.json`；实体 `quality/tests/<ts>-*.json`／`*.output` 的 verify 捕获（按本条既有规定保存）；读者同上；终末 `actualCommands` 读命令捕获原件。
- **做错信号（拒认）**：无范围全量回归、环境或收集失败冒充目标 RED、exit 0 自动当业务通过、重复保存同字节输出；**第 4 步测试环境检查没过的那一面不跑**，停该面记 `unavailable` 与 owner 与恢复条件，不把装置失败报成目标 RED。
- **恢复后下一动作**：外部不可重试失败第一次即零重试，停该外部路径并记恢复条件；其余安全面继续，证据沿既有 capture。失败信号按 `AGENTS.md`「卡住与升级」的适用范围分类，属于外部不可重试时按第 9 步四类分诊落位。
- **验收 = 下游接受**：一条 AC 只有「真实用了一遍」还不够，必须有真实下游接下这个结果并做了具体动作（他拿它做了什么、产出落在哪）。**下游角色**：可以是同一个实施父代理派出的子代理，也可以是下一个 Phase 的执行者、独立判者或真实用户；**唯一硬约束是不能是写下这份产物的人**。接受记录写进该 AC 的 `verdict.md` 与 `use.json`，只写一句「已接受」不算。

<a id="step-inspect-acceptance-and-ui"></a>

## 第 6 步：核验收与 UI（发现问题回开发，改完同一测试者复测）

- **产物**：`quality/evidence/build-code/<P#>/acceptance/<AC-id>/`（任务根，逐条验收观察）

- **输入**：适用 AC、真实命令或服务、实际入口、第 5 步的逐条观察、UI 任务的两尺寸截图与真实消费者。
- **首动作**：对每条 AC 跑真实场景，逐项对照 oracle、可观察效果与失败反例；**由测试子代理按 Phase 卡「这一 Phase 怎么验收？」逐条做功能验收**：发现问题先写清根因（哪条 AC、什么现象、哪个文件或入口），通知开发子代理修；改完由**同一个**测试子代理复测受影响验收，不换人、不跳过复测；观察与判据落 `quality/evidence/<phase>/acceptance/<AC-id>/`；命令退 0 不等于验收通过。
- **交付（产物）**：每条 AC 的实际结果、原始输出、输入/环境、覆盖限制；UI 另留通过、差异、用户接受偏差与不可用项。验收证据人读词表为 pass/fail/inconclusive/deferred/missing/inconsistent/incomplete/unavailable，来源 `runtime/evidence/acceptance-evidence-validator.mjs:6`；未达成如实记为未达成并进失败事实清单。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-6-inspect-acceptance-and-ui.json`；实体 `quality/evidence/p<N>/` 的截图与差异（按本条既有规定保存）；读者同上；第 8 步独立审查者按 `skills/wh-review/SKILL.md` 的输入逐条读，build-code 终末承接写进 final-report 的逐条承接、读数或未观察原因（口径见 `skills/spec-specify/SKILL.md` 的验收写作节，不在此复述）。
- **做错信号（拒认）**：只拿内部函数或模拟效果冒真实结果、缺截图或差异说通过、把功能测试通过当视觉通过、实现者自签偏差、把没有读数的合格当完成、把还没观察写成通过。
- **恢复后下一动作**：真实服务缺失、未执行、部分或不可用保持原样并记负责人与恢复条件，不补默认通过。
- **下游接受同第 5 步**：复测通过后仍要写谁接下这个结果、拿它做了什么、产出在哪；没有下游接受就还没被用起来，这条 AC 不算通过。下游角色边界见第 5 步，不另立第二套。
- **UI 任务时**：按 1440×900 与 390×844 两种视口各截图一张，两张并排看；固定浏览器、系统默认字体、缩放 100%、固定数据；逐项写通过、差异与用户接受的偏差，偏差由用户确认，不由实现者自签。前端质量最低判据照决策记录工作包 4「前端质量的最小判据」：1440×900 与 390×844 都能打开、无控制台错误、无横向滚动；390 宽下主操作不被裁切、能到达；主操作可键盘到达、焦点可见、可访问名非空；本地静态、1440×900、冷缓存下 LCP 不超过 2.5 秒、CLS 不超过 0.1、INP 不超过 200 毫秒；200% 缩放下主操作可达、不裁切、无横向滚动；物理读屏做一次真实读屏并记录结论，做不了记不可用、写负责人与恢复条件，不写通过。测不到的质量项记不可用，不写通过；不用功能测试通过代替视觉验收。非 UI 跳过。

<a id="step-scan-diff"></a>

## 第 7 步：扫实际 diff

- **产物**：`quality/evidence/build-code/<P#>/<inst>-diff.md`（任务根，实际 diff 扫描）

- **输入**：当前真实 diff、声明写集、真实消费者、接口两端、状态与资源生命周期。
- **首动作**：由原 diff 所有人继续运行原扫描，逐项核对写集、消费者、错误传播、并发原子性与资源释放。UI 适用时按组件质量地图与真实页面验证状态和 DTO→ViewModel：浏览器 QA 先读取并执行 `skills/isolated-browser-qa/SKILL.md`，保留隔离、取消和自建资源清理事实；页面审计按 `skills/frontend-testing/references/page-audit.md`；适用性不确定时按适用处理。
- **交付（产物）**：实际收敛用的具名差异、疑点、真实消费者与边界观察；UI 任务时页面审计另写组件复用与沉淀结论：复用哪些既有组件、改动或新增组件、它们的真实消费者；写回目标项目根下的组件规范，演练时目标项目是演练副本，写清回写路径与读的人；没有可复用组件时写「无沉淀」及理由。同时产出七项界面判定字段交第 8 步审查读：UI 适用性、UI 合同、组件质量图、真实消费者、状态所有者、类型化视图模型、样式令牌所有者；七项中缺任一项证据即未通过，实现者不能自签。UI 页面审计另留通过、差异、用户接受偏差与不可用项。
- **失败掩码回执**：读第 5 步同一份 `check-added-failure-masks` 回执（同一 `receipt_ref`/`output_ref`，不重跑捕获），逐条候选写处置：修、留理由注释、或确认为绕行时写 finding 并交 build-plan 补票（本步与审查都不在卡上写票）；没有处置的候选不许留白。确要重跑用同一 `--base` 与 `--task-path`，不在本步另起捕获。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-7-scan-diff.json`；实体 `quality/evidence/` 的 diff 扫描记录（按本条既有规定保存）；读者同上（无专属机器 reader）。
- **做错信号（拒认）**：只有空自述、只给目录或文件清单、把扫描写权转给审查者、缺证据说 UI 完成；来源、样本、场景、浏览器或截图缺失不宣称 UI 完成；非 UI 却无理由跳过页面审计。
- **恢复后下一动作**：工具、浏览器或截图不可用记 unavailable 与真实原因；来源、样本或场景缺失不宣称 UI 完成；仅声明写集没有任何浏览器可见面时，记 `N/A — 理由` 并引用写集。UI 规范读取先按 `skills/project-norm-init/SKILL.md` 的「规范职责」表取适用来源，逐类保实际路径/稳定节、version/作用域、owner/consumer、适用规则及 missing/stale/unknown 的影响与承接者，不把当前代码反推为应然标准。

### 第 7 步补充：设计源实施顺序与更新同步

UI 任务在第 7 步实施设计源时，实施顺序沿 `skills/design-source-extraction/SKILL.md` 的「新页面八步流程」；实施中复现的坑对照同技能 `references/anti-patterns.md`；设计源或规范变化时沿同技能「设计稿更新后怎么同步」重新提炼，不沿用旧读数。本 Phase 涉及 UI 且有合法可读设计源时，在实施前读取 `skills/design-source-extraction/SKILL.md` 与任务原 ref 的 `design-source-extraction.json`，以 `items` 原值和证据、`pending_review` 待议与 `low_fidelity.blocked_scope` 作为实施输入，按 `references/isolated-consumption.md` 保初始 missing、独立实测与回填，不把待议当批准；按实际当前上下文核 `freshness`：unknown 不补默认 current，stale 通过已有 `node skills/design-source-extraction/scripts/collect-design-source.mjs --plan <已认证冻结plan>` 重提炼，依赖项未补齐保影响、无关项继续。非 UI 保原专业源流程，不强制提炼。

<a id="step-review-change"></a>

## 第 8 步：独立审查当前差异

- **产物**：`quality/reviews/<日期>-<序号>-build-code-phase.json`（任务根，审查原件）

- **输入**：已就绪的实际差异、当前 Phase 承接 AC、声明测试面、实际执行原件与审查重点、Phase 卡「交付面」四项与交付材料（文档与图、final-report、stage facts、归档范围）。
- **首动作**：按 `skills/wh-review/SKILL.md` 与标准工作方法的审查点发起一次独立审查；同时派独立上下文的同源补充轴，Standards 与 Spec 两栏各由不同上下文的执行者完成并各留原件，各轴并排保留，不合并排名。实现就绪并明确通知后，与独立测试同批发出，不等待一个角色结束后才派另一个；同一份 brief 同批带交付面四项，同一审查者在同一份结果卡判 `delivery_surface`，不另派检查者。
- **交付（产物）**：审查执行者、来源、三维读数、真实终态、原件与覆盖限制；同一份 Phase verdict 的结果卡另写 `delivery_surface: pass|needs_revision`：四项全齐才 `pass`，任一缺、读不到或读不全即 `needs_revision`，并逐项写缺项、owner 与回谁（stage 事实项回 make-decision 写主）；不可用保留检测输出与原始失败。另按 `skills/simplicity-guard/SKILL.md` 的默认值与假成功两问、接口深度四问逐问写结论，每条带可解析的锚（`<a id="…">` 全等或 `路径:起行-止行`）；六问里有任何一问没有结论、或锚在目标文件里解析不到，本次审查工作即未完成，不能以「findings 0 条」当作完成。UI 任务另加设计审查角度：读第 6 步两尺寸截图与逐项差异、第 7 步组件沉淀结论与七项界面判定字段，按 `skills/plan-design-review/SKILL.md` 的八维看真实截图；截图、差异或证据缺失记未测，不把功能测试通过当视觉通过。非 UI 跳过。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-8-review-change.json`；实体 `quality/reviews/` 的审查原件（按本条既有规定保存）；读者同上；`stage-runtime` 终末评估读 `quality/reviews/` 原件。
- **做错信号（拒认）**：拿同源意见冒异源、缺覆盖或空 findings 当通过、用成功轴覆盖失败轴、审查者与实现者同人、另派交付面检查者、把交付面留到 stage-close 或拿文件存在与命令退 0 当交付完成。
- **恢复后下一动作**：`delivery_surface: needs_revision` 回本 Phase 开发者修（stage 事实项回 make-decision 写主），修完由同一审查者复验；交付面与代码同批提交，缺项不得进入下一 Phase、不得留到 close 补。provider 不可用、失败、超时、取消或无效输出按既有 wh-review 口径保原失败，不换执行者、不写通过；其余安全修复继续。两方回报列 finding 与未解决项、命令与退出码与失败归因与覆盖限制，须在开发最后确认之前汇合；开发确认只表示写主无待改项，不替代两方回报。

<a id="step-analyze-review-findings"></a>

## 第 9 步：处置 findings

- **产物**：`quality/reviews/<P#>-disposition.md`（任务根，逐条四态处置）

- **输入**：审查与测试两方实际回件、原 finding 原文、当前 Phase 的受影响 file/case。
- **首动作**：逐条保留原文并按内核 R5 四态（已修／无效／接受风险／需人，机器标签 fixed／rejected_invalid／accepted_risk／needs_human）处置，每条写理由、带原文；有效问题回原实施会话，先列受影响 file/case，再只跑该集合并写实际结果。发现按根因合并重复问题，保留不同消费者或后果所需的具体证据；每条 finding 给包内相对路径、真实行号、问题、后果与可执行建议；严重问题另给 root_cause、evidence_kind 与可核对源码证据。
- **交付（产物）**：每条 finding 的处置与理由、受影响复验原件、Phase Done 的缺口清单；残余即该缺口清单（剩余失败、owner、下一 Phase），不另写；`failures` 按现有执行清单五要素追加。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-9-analyze-review-findings.json`；实体 `quality/evidence/build-code/execution-checklist-<phase>.md`（按本条既有规定保存）；读者同上；`runFailureRecordChecks`（`tools/cli/run-checks.mjs:534-570`）只对带 P6 那两条清单检查项的 Phase 读清单 failures 段，其余 Phase 只由动态槽与终末承接读 facts 条目与摘要。
- **做错信号（拒认）**：只改处置状态、只改行号或夹具当新事实、拿未绑定的答复记接受风险、两方未回报就宣布完成；同一问题审两三轮、findings 只改状态不写处置、把需人项自行记成接受风险。
- **恢复后下一动作**：
  每次修复与验收后，在本 Phase 执行清单 `failures` 追加一行，固定五要素：轮次、新事实、严重度、结果、选择。执行清单落任务 `quality/evidence/build-code/execution-checklist-<phase>.md`；`run-checks --material-root --stage=build-code` 读该文件的 `failures` 段做最小可执行记录校验：五要素缺一、写空、只写「未取得」、缺两轮锚、连续两轮新事实「无」仍选继续修、或把只改行号/只换夹具/改断言当新事实，都具名失败。
  轮次写本 Phase 连续第几轮；新事实写这轮改变了哪个继续条件，没有就写「无」；同因＝同目标行为＋同归因＋同入口，不是错误字符串或运行级签名。
  只改报错行号、只换夹具、改断言冒通过都不算新事实：它们没改目标行为或归因，或绕过冻结与测试变更请求。
  严重度分阻塞、高风险、普通，高风险按 `AGENTS.md`「卡住与升级」的用户独占阻塞资源、不可逆动作与严重超授权风险判定；阻塞或高风险立即分诊、不等两轮；结果写同一验证的实际退出与结论；
  选择写继续修、换方法、查根因、交原 owner 或停该路径，停时给恢复条件。
  每两轮修复加验收后回看这一段：逐行核五要素、成本读数和受保护字节，再定下一步；回看只触发分诊，不阻断工作、不新增门或产物，也不设固定轮数上限。
  同一失败再次出现或一轮没有新事实时，先停重复动作并只记一行，单轮先换假设，不直接停该路径；恢复前自述一行并写进本 Phase 的 task facts：「自上次以来我改了什么：<一句话>；失败信号：与上次相同／已变」。
  三检查沿 `AGENTS.md`「卡住与升级」执行，完成检查后选择恢复方法，禁止猜测修复。
  换路径可自动深研、换假设、换方法、换独立上下文，或修正本 Phase 内任务拆分、顺序、依赖、实现路线、测试路线与证据补齐并继续；不改 AC、FR、oracle、写集、方向与验收对象，不新建任务、不建第二个账本、不覆盖原失败原件，失败命令、cwd、退出码与原始输出沿唯一原 ref 保留，旧分诊行与旧失败只读、新轮只追加不改写。
  连续两轮同因、新事实都写「无」时，才停该路径并转查根因与验收是否过度复杂，再定换法、交原 owner 或停在缺口；新可复现事实、受影响验证与后续动作接回原实施会话，原会话不可用按上文披露并保留原失败。
  停机分诊只按 `AGENTS.md`「卡住与升级」的四类分诊同一张表落位（它只决定停哪条路径）；每条分诊行写清谁接手、从哪一步继续，只写「已处理」不算处置；收口时每条缺口的归属四类（设计／实现／验收标准／资源）见本步末与 build-code 第 12 步 `<a id="step-closeout">` 收口段，两张表各管各的，不互相替代、不做映射。三类停只停相应路径，其余安全工作继续。非阻塞缺资源记 `incomplete` 继续，不中途弹选项；需改承诺交原 owner，不自行改 AC 求绿。
  分诊只留证据、严重度与建议：验收字节、审查 provider、任务事实模型与风险承担各归原 owner，不代改判据、不换审查执行者、不代接受风险。
  外部不可重试失败第一次即零重试，记录原因与恢复条件并停该外部失败路径，问人条件及用户新答复复位仍以该表及适用范围为准，时间不构成复位条件。审查 provider 的不可用、失败、超时、取消、无效输出、零成功路或空 findings 沿同节排除行及既有 wh-review 口径处理，原始失败保留，其余安全工作继续。
  自动恢复不设次数或时长上限；审查并发、轮次和时长仍受该节排除行保护。无新事实不是完成，不能据此声明 Phase 完成或质量通过。
  每段成本记实际活动分钟与墙钟、token 真实读数或缺报和原因，取自现有 capture 与会话读数，不另建每段账本；整 stage 末只按 build-code 第 12 步记一次，不提前 `--record`。
  确实无法在当前任务范围内解决时，写清影响、证据、原因和剩余选项，继续不受影响的工作；严重风险交按既有授权链有权承担该风险的人（不一定就是用户），不自行接受。
  晚发现即迟到有效发现，回原 Phase、由原开发修复，不另开 Phase、不丢弃、不得只带到期终审；改断言走原请求，oracle 身份不换。审后只做一次正常提交，记 commit sha 与 author 并绑定两方回报 ref，末段据此核同一开发；迟到发现按补提交单列。终末外部单审不在本段；push、merge、归档与删除归 stage-close，本段不执行。
- **UI 任务时**：把视觉问题与功能问题同修同复验；设计或视觉 finding 回有权改动的实施者，修完按原两尺寸与状态复验同一问题，只复验受影响项；未修项保持 incomplete，不以请求用户承担风险代替修复。非 UI 跳过。
- **契约头承接**：本 Phase 收口时，契约头 `Done` 逐条承接 AC：每条写 AC 编号、一个上述现成 8 值档位和一条具名证据指针，并在现有正文写「本 Phase 自带判据小结」：自己验了什么（附本 Phase `gate_cmd` 原件）、没验什么（逐条带档位）、未验项逐条写类别（四类之一）、所需条件与具名 owner。逐条记录、实际审查事实和本 Phase 提交分别可定位，才完成本 Phase 的收口工作；档位不要求全部为 pass。AC 的判定归属由 spec 的 AC 正文决定，未参与该 AC 判定的 Phase 不得为该条写 pass，下游不得替上游补签。
- **每卡完成当场留四件**：**卡完成时**当场跑该卡 `gate_cmd`（或该任务声明的 `N/A — 理由`；`N/A` 须由卡作者在卡面写明 owner 与恢复条件，并记进该卡 `evidence_path`），把逐字 `argv`、绝对 `cwd`、退出码、原始输出写到该卡 `evidence_path`；Phase Done 前**只逐任务核**这四件，不把「阶段末统一重跑」当卡完成证据；补跑件标补跑时点与原因，不冒「当场」。这里的「只」只限定这四件不重跑，不取消 Done 逐条承接 AC 与整 Phase 汇总核对。四件齐不等于通过：退出 0 且原输出满足该卡通过判据才算完成；非零、失败签名、空输出或缺件都不得记 Done。

**向主会话回报固定三行，不写第四种形状**：①做成了什么（可指认的产物路径，不写「已按计划完成」）；②证据索引在哪（`quality/evidence/<phase>/acceptance/index.json` 的路径，不是目录名）；③未闭环几条带 owner（每条一句：缺什么、归谁、恢复条件）。三行之外的口头补充不进回执。

三条共用规约：① 同一步一份，文件名与 `workflows/build-code/steps.json` 的 `step_slug` 同源，不改名、不加日期前缀、不按执行者分叉；② 登记走既有写入口 `runtime/interface/record-step-evidence.mjs`（`--ref`／`--command`／`--exit-code`／`--receipt`），它写进 facts 的 `quality_evidence` 条目，这就是「本次运行」的事实来源；③ `step-evidence` JSON 的 `reader` 字段是本步**读回执行者身份**（任务四里今天全是收口补录者），不是消费者；消费者只写「读者：」一段，不得借读者栏把它洗成执行者。

<a id="evidence-where-and-what"></a>

## 证据：放哪、叫什么、证明什么

本节是证据文件名规则与字段格式的**唯一一处**；阶段卡里只写三件（这条 AC 留哪一类证据、证明哪几条需求、落点目录），不重复文件名与字段。

**目录**：一个 AC 一个目录，类型做子目录，末段带 AC 编号与类型，不带日期、不带执行者名字。

```text
quality/evidence/<phase>/acceptance/<AC-id>/
  doc-1/    flow-2/    command-1/    …

`<phase>` 是阶段名与 P 编号两段（`build-plan/P7`）；丢了 `<AC-id>` 这一段，索引就点不回原件，按没落算。
```

**只此一种写法：目录式**。卡里、回填里、索引行里给证据只给到目录（`.../acceptance/<AC-id>/<类型>/`），
不给单个文件路径。**给文件路径按没落算**：读器 `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`
读「证据是哪一份」时只认目录形状；**文件式**指针（`.../face-1/report.md` 这种）在仓内找不到就判缺件，
不因为「它是一条计划中的产物」放行。**迁移只在下次重跑该 AC 时做**：历史材料里已有的文件式写法不批量改，
历史缺件写 owner 与恢复条件，不为了变绿改读器让它同时支持两种。

**两类证据分目录，不混写在同一个子目录**：

- **真跑过的痕迹**：命令回执 `receipt.json`／`stdout.txt`／`stderr.txt`、流程 `trace.jsonl`、截图与 `console.txt`——
  由本次运行产生，`use.json` 里的 commit 与时间对得上本次。
- **步骤说明**：`before.md`／`after.md`／`diff.md` 这一类写下来的说明文字。

「写清步骤」不等于「真做一次」：只有**步骤说明**没有**真跑过的痕迹**的证据，`verdict.md` 记「只证明形式」，
不算通过；两类放在同一个子目录里也同样判不合格。

**一份索引**：`quality/evidence/<phase>/acceptance/index.json`（不是每条 AC 一份），一条 AC 的每一类证据各一行：
`{ac, type, requirements:[], intent_refs:[], evidence_dir, verdict, run_at, commit}`。
定位只有一条路：给 AC 编号，查索引里该编号的全部行，按 `type` 进对应子目录。

**每个证据目录的共同件**（缺一件该条不算本次产生）：

- `use.json`：谁、何时、拿了什么真实输入（ref ＋ sha256）、做了什么动作、起止时间、commit。
- `verdict.md`：判者 id、独立性声明（未参与实现与写卡）、判了什么、结论、限制、未覆盖。
- 命令类另加 `receipt.json`（argv、cwd、exit、signal、timeout、运行身份）与 `stdout.txt`、`stderr.txt`。

**按类型另要什么**（卡里只说类型，件名在这里查）：

| 类型 | 必须有的件 | 判「用起来了」看哪件 |
| --- | --- | --- |
| 命令／CLI | `receipt.json`＋`stdout.txt`＋`stderr.txt` | 真实 argv 与实际输出行；不只看退出码；空输出不算通过 |
| 界面 | 两尺寸截图（1440×900、390×844）＋`console.txt`＋`dom.txt` | 页面上能看到的变化，控制台无错 |
| 接口／API | `request.http`＋`response.json`＋`headers.txt` | 真实请求的真实响应，含错误分支 |
| 数据 | `before.json`＋`after.json`＋`delta.json` | 前后差异可复算 |
| 技能／Markdown／文档 | `before.md`＋`after.md`＋`diff.md`＋`consumer-run/` | 下一位只读 `after.md` 真做出东西；没有 `consumer-run/` 不算 |
| 流程／方法 | `trace.jsonl`＋`result.json`＋`consumer-run/` | 照方法跑完一轮，产物可指认 |

**`consumer-run/` 里必须有三件**：①他做出来的产物；②他卡住的位置（`blocked_at`，行号＋缺什么；做完了写 `null`）；③下游接受者接下这个产物并做了什么。没有 `consumer-run/` 的证据，`verdict.md` 一律记「只证明形式」。

**`step-evidence` 摘要与索引的关系**：`quality/evidence/step-evidence/build-code-<步>-<slug>.json` 是步骤摘要（本步做了什么、原件在哪），`acceptance/index.json` 是验收结论索引（每条 AC 的证据目录与判定）。两者互不替代：摘要指向原件，索引指向 AC；`verdict.md` 由独立判者写，实现者与测试者都不写。

**证明什么**：每条证据的索引行必须声明 `requirements` 与 `intent_refs`（取自卡的需求承接表）；反查用一次性只读查询完成，不新增检查器。查不出对应行的 AC 记断链，断链的 Phase 不算完成。
日期与执行者只写进 `use.json` 与 `verdict.md` 的字段，不进路径。

## 效率条款

效率：审查一次定稿，findings 按内核 R5 四态（已修／无效／接受风险／需人）逐条处置；修复回原实施会话，不重复开第二轮审查。什么情况下不做：同一失败重复出现或一轮没有新事实时，先停重复动作做根因检查，不靠再开一轮审查换结论。违反时的表现：同一问题审两三轮、findings 只改状态不写处置，或把需人项自行记成接受风险。

## 收尾：单元复盘记录

执行单元把方案卡随回传交出，主会话在收到收口通知后原样贴到聊天；发布不是本单元的动作。只写文件、只给链接、只给摘要都不算交付；用户有意见会自己说。五支单元技能共用本句，见 `skills/unit-kernel/SKILL.md#单元交付三件`。
单元交付固定三件：聊天方案卡、审查原件、业务产物；定义与各自第三件见 `skills/unit-kernel/SKILL.md#单元交付三件`。十一格卡按内核 R6 的路线判据归属，本技能不产，日志十项不写。
方案卡人话标准与主会话发出前检查只读 `skills/unit-kernel/SKILL.md#方案卡人话标准`；本技能不复述。
单元四个必做动作：机械自检、贴卡要点、同源＋异源两路审、落正本；正文与产物路径见 `skills/unit-kernel/SKILL.md#四个必做动作`，本技能不另写一份。

谁写谁判谁签：**口径只读** `skills/unit-kernel/SKILL.md#谁写谁判谁签`，本技能不另写。
  （2026-12-04 判者 r10 指出：本行原先自己复述了整句口径，按内核要求同一句口径不在单元技能里再写一份；已收成纯指针。**此处不引述被删原句**，要看旧句读 `f0865676^` 的该行。）
  （2026-12-04 判者 r9 指出：原写「本技能不另写；**本技能另有阶段级派发与收件口径**……两者分工不同、不互为第二份」——**一行之内自否**：既然另有口径，内核 `:390`「同一句口径不在阶段技能或单元技能里再写一份」就不成立了。已删那句自设口径。阶段技能只补「本阶段派谁」的**指针**，不复写「谁写谁判谁签」的正文。）
单元总结卡按内核 R9 交：执行单元随回传交出七节卡；主会话原样贴到聊天；没贴按该单元未完成记。
复盘另答一问：「这个包有没有又踩一条说过的原则」；踩中就回指上次那条标题并写本应挡住它的那一步，没踩中就写最接近的一条与不适用理由；没答按缺这一问记。

第 9 步 findings 处置完、Phase Done 的缺口列清，这个 Phase 的设计与执行合成一个单元完成，当场记一条。
这一节只记一件事：这批 findings 里哪条是真问题、处置后留下了哪条会改变下次做法的实现教训；没有就写具名依据。
设计侧的切 Phase 信号与切片从 `skills/phase-maker/SKILL.md` 的「收尾：单元复盘记录」读，写进同一条记录；设计侧不另记。Phase 设计的七节内容由 phase-maker 随回传交出，run-phase 写进同一条 Phase 单元记录与七节卡，不另发一张。
五问、摘要上限、记录形状、状态词与证据指针，读 `skills/stage-reflection/SKILL.md` 的「单元模式：单元复盘记录」；此处不复述方法。
下一位读者是下一同类单元的作者：开工先读这条记录，答一句「这条改变我这次哪一步」，答不出写「未改变」＋理由；单元总结不超过五条、每条一句、结论先行，写法与上限只读 `skills/stage-reflection/SKILL.md` 的「单元模式：单元复盘记录」，此处不复述。
少记一条只让本 Phase 这一条判未完成，不拦本 Phase 之后再开工。

## 派发前必读方法节

派发单元 brief 前读 `skills/backend-testing/SKILL.md#自动作业与对外传输`，brief 里带该指针；接线或对外发送类改动另带四段（分诊、实际处理、发布、原使用方读回），审查与测试 brief 能答「证到哪段／拒了什么／接收侧有没有收到」。

## 三角色派发回执

本 Phase 的 dev、review、test 三次派发每次带 `--role` 与 `--target-commit`，brief 与 `dispatch-receipt.json` 落在 `quality/evidence/phase-dispatch/<P>/<role>/`；阶段收口读三份回执，缺一份就不收口。

## 游标：只记最近一次，收口读回执，不当基线

`phase_progress` 游标已按 phase 分键、按 `phase_id` 读：宪法 `CONSTITUTION.md:174` 要求「进度位置按阶段分键……同一阶段内多个 Phase 并行时各按自己的 Phase 分开存、读时按自己那一份读」，代码侧（`tools/cli/stage-runtime.mjs` 与 `tools/cli/check-stage-steps.mjs`）现在就是按这一条落地的——同一 stage 内一个 Phase 一条行，写入只覆盖自己那条，读侧只取自己那条。多 Phase 并存时读侧不按行位置取：没给 `--phase` 就是具名缺口（检查器报「当前 Phase unavailable…」，收口步报 `DISPATCH_PHASE_UNBOUND`），补上 `--phase=<P#>` 才判。按下面三句执行：

1. **只记最近一次**：它定位**本 Phase** 最近一次执行落点，不证明完成、不形成历史序列；同一 Phase 重写只覆盖自己那条行，不覆盖别的 Phase。既不许当成完成事实，也不表示可以拿它判先后。
2. **收口读回执**：阶段收口读本次的派发回执与证据原件——每份回执带自己的 `phase_id` 与实际 base commit（同一次写入的 `phase_progress.base_head` 字段，不是游标的位置值），游标值不当结论。
3. **不得当基线**：并行时每张卡用自己的 base commit 与回执；游标的位置值不进任何回执的「基线」一栏，也不用来证明谁先谁后。**不要求各卡基线互不相同**——合法的并行 Phase 完全可以从同一 HEAD 开工。

分键已在代码侧落地，本技能不私自改宪法或加字段；多 Phase 并用时的读写口径就是上面三句。

## 与阶段职责的关系

- 本技能第 2–9 步的正文是唯一执行方法；`workflows/build-code/SKILL.md` 只保阶段职责、长任务控制、三角色派发、OCR 与同源轴、人为门与终末收口，并在步骤表处留一跳导航。
- 步骤编号、写权与阶段门仍以 `workflows/build-code/steps.json` 与阶段正文为准；本技能不新增步骤、状态或第二进度。两份 `steps.json` 的 `step_id`、`step_slug`、`method_anchor` 与 `requires_user_reply` 不以本技能为改动对象。
- 冲突时以 `steps.json` 的步骤身份与阶段职责为准，具体执行细节以本技能为准；两边对不上记具名缺口交原 owner，不现场补设计。
- 单目录复制本技能时，调用者仍需同时提供 `workflows/build-code/SKILL.md` 的阶段职责与长任务段；缺该件时明确报缺失，不拿本技能冒整阶段入口。
