---
name: spec-maker
description: 普通与小改动每包一名设计者，按共享规格收敛、澄清、编写独立 Phase，自派双路审查。
---

# Spec Maker

本技能只服务普通路线与小改动路线。
两条路线在第 4 步拆包、方向审后派包作者，第 5 步由同一实例续写。
小改动直做，不派 decision-maker，不等上游交十一格卡。
派发者按各路线取得当稿认可和适用授权，交齐 `skills/task-breakdown/SKILL.md#frontmatter-consumption` 的输入。
接包时沿用本次派发所附原件，缺项退给提供者，记影响与恢复条件。

## 开工前备齐哪些件（N-037）

按本包范围备齐下表依赖，在使用处读对应节，同版已读内容沿用。
打不开就停在依赖它的步骤，交给该件负责人补。

| 何时用 | 方法与合同 |
| --- | --- |
| 接包与核意图 | `skills/unit-kernel/SKILL.md`、`skills/task-breakdown/SKILL.md` |
| 首次写材料前与交付自核 | `skills/material-writing/SKILL.md` |
| 澄清与规格增量写作 | `skills/spec-clarify/SKILL.md`、`skills/spec-specify/SKILL.md`（第 5 步唯一写法） |
| 新功能拆并 | `skills/module-split/SKILL.md` |
| 测试分层与派审 | `skills/backend-testing/SKILL.md`、`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/phase.md`（spec-maker 单元分支） |
| Phase 写作、回读与索引 | `skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/phase-maker/SKILL.md` |

## 角色：执行者、审查者

**你现在是执行子代理。**
主会话按 `workflows/make-decision/SKILL.md#six-class-dispatch` 派本包唯一执行者。
执行者自派二级审查，有测试面才另派独立测试，findings 回执行者。
派发沿用 `workflows/build-code/SKILL.md#task-graph-与-context-pointers` 的四要素。
**你不许**自己签审查或测试、拿一路冒两路、替用户决定或写实施代码。
职责按 `skills/unit-kernel/SKILL.md#谁写谁判谁签`，周期与预算按内核 R1。

**异源归属（本单元）** 走 `skills/wh-review` 的异源路径，与同源分属不同来源家族。
审查入口见 `skills/wh-review/SKILL.md#author-review-dispatch`，同族子代理只记 `same_source_degraded`。
硬指标见 `skills/phase-maker/SKILL.md#three-part`，判据见 `skills/unit-kernel/SKILL.md#三段式判据`。

单元四个必做动作：机械自检、贴卡要点、同源＋异源两路审、落正本；正文与产物路径见 `skills/unit-kernel/SKILL.md#四个必做动作`，本技能不另写一份。
单元交付固定三件：聊天方案卡、审查原件、业务产物；定义与各自第三件见 `skills/unit-kernel/SKILL.md#单元交付三件`。
普通路线与小改动路线本技能按内核 R6 产出十一格卡并写本包规格增量与 Phase，日志十项不写。
按内核 R2 与 `skills/unit-kernel/SKILL.md#共享文件写主`，本实例在第 5 步自己写本包规格增量草案（`spec-delta`），共享 `decision-log.md`、`spec.md` 与 `phases/index.md` 由受托共享稿编写者按包序合入；本实例不改共享 `decision-log.md`、`spec.md` 或 `phases/index.md`。

<a id="ordinary-package-work"></a>

## 普通包怎样走完 11 步？

每包一个独立实例，先打开 `workflows/make-decision/references/context.md#package-brief` 对应的本包背景，全文读本节并执行 11 步。
本实例只写本包规格增量草案、分配的一个 Phase 和本包证据，不改共享 `spec.md`、共享索引 `phases/index.md` 或决策日志 `decision-log.md`。
按 `workflows/make-decision/references/skill-routes.md#design` 取本包需要的技能，采用内核 R1 审查周期。
本节完成后按下方「交回时说什么」交付。
按 `skills/material-writing/SKILL.md#产物行与落点`，以下产物行均为模板。
在 `use.json` 的 `artifact_layout` 或本包 `layout.md` 一处声明每步实际相对路径。
`<证据根>` 默认取任务的 `quality/evidence/build-code/`，`<P#>` 是所属 Phase 编号，`<inst>` 是本次派发实例标识。
交付按声明打开具体产物，没声明布局或打不开就算该步没走。
使用序号或其他命名时见[布局规则](references/section-details.md#template-rows)。

### 1. 意图门 — 先核手上意图合不合格（N-030）

- **输入**：按本包需求编号逐条读意图原件，核四件说的是同一件事、解决与否能由第三方判定、预期方案口径一致。
  把实数与派发声明对账，标题命中不能证明内容成立。

- **不合格即停**：手上意图按 `skills/task-breakdown/SKILL.md#intent-translation` 的四件判；缺件、空件或只有占位词就停在本步、退回写需求的人，拿不合格意图不开工。

- **产物**：`<证据根><P#>/<inst>-intent-gate.md`。
- **完成信号**：每条意图一行结论且能指到原件位置（文件＋行号）；
  不合格条目有原文引用、owner 与「对本包的影响」；条数对账有命令与读数。

### 2. 接包 — 这一步拿到什么、核到什么

- **输入**：沿用第 1 步原件，核本包边界、原需、已答方向与未答问题、当前 spec、`phases/index.md`、已登记调研和接口事实。
  摘要或链接列表不能替代原文。

- **产物**：`<证据根><P#>/<inst>-intake.md`，逐条写输入、提供者、到达点与缺项。
- **完成信号**：每个承重输入都能指到内容、提供者与到达点。

### 3. 调研收敛 — 只核真未知，收敛出已定判断

- **输入**：沿用接包记录，对照 `decision-log.md` 本包决定段与当前接口和代码，先还原原始用途，再沿调用链检查能力是否已有、漏接或误用，提出反证。
  按 `workflows/make-decision/references/context.md#design-work` 核本包内外部调研与缺口、发散比较、整洁架构、上下游、退役和回退。
  针对真实未决按内核决策流水线比较不同做法，把改动位置、执行次序、风险、验法与反例写进本包 Phase。
- **产物**：`<证据根><P#>/<inst>-converge.md`，记已定与未定、来源原文与推翻条件，附完整十一格卡和「格→FR→AC」映射表。
- **完成信号**：已定方向不重比，未定问题有负责人和恢复条件。
  功能需求（FR）与验收条件（AC）按 11 格每格至少一行对应，缺映射回原决定或规格作者。

### 4. 澄清 — 交派发者问，自己不找用户（N-032）

- **输入**：按 `skills/spec-clarify/SKILL.md` 做读取、分类、十维核对、分支与续步，区分已答、明确未决和草稿新歧义。
- **产物**：`<证据根><P#>/<inst>-clarify.md`，无开放方向问题写 `trigger=false` 和具体原因。
- **完成信号**：执行者不直接找用户，真歧义交主会话用 talk 问一次。
  只交当前前提已齐、彼此独立的问题，保留原选项与顺序，给推荐、理由和不答后果。
  按 `workflows/make-decision/references/context.md#package-answer` 集中交主会话去重提问，其余可独立设计的部分继续。收到真实答复回同一实例续写。

### 5. 写规格增量并核交付（N-035）

- **输入**：唯一写法 `skills/spec-specify/SKILL.md`；本包要补的 FR／AC／Appendix A 增量；第 3 步的完整十一格卡与「格→FR→AC」映射表；意图正本、该包决定段、当前 spec 与本次实际答复。
- **动作**：**本实例自己写规格增量**，按 `skills/spec-specify/SKILL.md` 把 11 格逐格落成 FR/AC，补 Appendix A 的通过、失败、至少一个反例与证据路径四件；不把写作派给第二个实例，也不把「核文件」当写作。逐模块核拆并依据，涉及新功能先用 `skills/module-split/SKILL.md#split-method`，每个模块块先出拆并卡，缺卡不写规格增量。**多包并行只写本包的 `spec-delta-<包>.md` 草案**，由受托共享稿编写者单写主按包序并入共享 `spec.md`；本实例不改 `decision-log.md`、`spec.md` 或 `phases/index.md`。写完当场自核身份、交付与边界；不合格留在本步补，不交给下一步。
- **产物**：本实例的规格增量 `<证据根><P#>/<inst>-spec-delta.md` 与本实例的核对记录 `<证据根><P#>/<inst>-spec-check.md`。
- **完成信号**：增量可原文粘贴，11 格逐格可追；每条 AC 有通过／失败／具体反例／证据路径；**下游可开工实证**：独立读者只读对应原文与意图能说出首个实现动作、首条验法与未定处，原答留证，缺口回原作者；越权检查只报实际改动的文件。

### 6. 独立 Phase — 写具名卡，不写空任务

按拆包结果一个包对应一个 Phase，若需合并，先回拆包者重定边界，不跨包代写。
一个包不能拆成多个 Phase，包内差异切任务，切分有疑问读[拆并边界](references/steps.md#step-6)。
按 `skills/spec-plan/SKILL.md` 和 `skills/spec-plan/templates/phase-template.md` 写具名卡、完整任务和五列开工就绪表。
使用受托共享稿编写者预分配的编号和唯一路径，从卡头备好本包索引行草案，供第 8 步核数与第 10 步交付。

每张卡写目标、操作、成立条件、成败信号（含一条必须失败的坏例）、真跑或替代边界、执行者与原件。
按 `skills/phase-maker/SKILL.md#首卡纵切` 写清「公开入口 → 装配点 → 调用者 → 可见结果 → 失败信号」。
要求必须拦截时，坏例按调用者平常的命令写明默认触发条件、错误和退出码，兼容选项不能成为触发前提。
若兼容旧行为会改变已定验收，回第 4 步处理分歧。
请没参与写卡的独立读者按 `skills/phase-maker/SKILL.md#首卡回读六项与三账` 回读，答不出首读符号、首改路径或判错动作就补卡。

- **产物**：`specs/<task>/phases/<P#>-<slug>.md` 与原答 `<证据根><P#>/<inst>-readback.md`。
- **完成信号**：首改、输入、验法、恢复可读，各任务有真实编号和内容，卡面六项与回读原答齐。
  就绪表命令写入前真跑，每个数字带重算命令和成立前提（提交或对应字节）。
  每个 `ORACLE-*` 标签都能在声明文件里查到，行号带时点或查法。
- **小改动路线下逐卡交卡**：每张卡审查、处置与回读齐后即交主会话，不等整批。
  交设计稿与正式展示的时点见[逐卡交接](references/section-details.md#routes)。

### 7. 同源 + 异源双路审查，收原件并处置（N-036）

**本包设计与 Phase 全文就绪后，由本实例自派两名二级执行者**。
按 `workflows/make-decision/references/review.md#unit-review` 对同版原件审一次。
按 `skills/backend-testing/SKILL.md#自动作业与对外传输` 在派发说明中带该指针，只读且不外发时写未触发理由。
按 `skills/wh-review/SKILL.md#author-review-dispatch` 和 `skills/wh-review/contracts/phase.md` 的 spec-maker 单元分支，本实例自派两路，不等主会话代派，没派齐即本单元未完成。
两路同批读同版全文，各用独立新上下文，提交前互不看对方发现。

- 同源一份并排交冷读与对抗结论，小改动按[当前冷读](references/steps.md#step-7)回填。
- 异源走 `node tools/cli/stage-runtime.mjs review --action=record`，交逐路原件。
  输入 `{request: {stage, review_track, surface, materials}}`，取 `stage=make-decision`、`review_track=detail`、单元名 `materials.unit=spec-maker`（路由 `wh_review.stages.spec-maker`）、面名 `surface=unit/spec-maker`。
  `materials.unit_material` 交 `{spec_increment, convergence_card, intent_translation, route}`，其中 spec_increment 是本实例写出的本包规格增量（不粘贴整份 spec.md 模板骨架），convergence_card 在十一格卡与映射之后附完整 Phase 正文，另两项分别是意图翻译与实际路线。
  顶层材料按合同「材料形状」填，字段被拒见[材料形状](references/section-details.md#unit-material)。
  续跑有旧原件时先按[复用条件](references/section-details.md#review-reuse)接回同一周期。
- **产物**：`<证据根><P#>/<inst>/review/`，收各路原件引用、逐条处置、受影响面复验原件，外源正式 JSON 留在 `quality/reviews/`。
  原件写 `agent:`、`dispatched_at:` 与 `origin:`（本轮派发说明路径），缺件或不属于本轮派发即停收。
- **完成信号**：两路结论由各自审查者写，逐路有真实结果或不可用原件。
  异源不可用记 `unavailable` 并继续，写原因、覆盖缺口、负责人和恢复条件，其余安全工作继续，缺审只交受阻情况。
  空发现或发送成功不能证明质量通过。
  本实例按内核 R5 四态逐条处置并写理由，有效问题自己修，只复验受影响面，保留旧原件。

### 8. 机械自检 — 跑现成的机器命令，保原输出（N-036）

**自检不是门**，主会话展示前按对应路线检查并入后的材料。
从工作树根对当前卡、索引行草案与对应规格原文实跑三项，保原始输出。

1. `node tools/cli/run-checks.mjs --material-root "<材料根绝对路径>"`，期望退出 0 且出现 `[run-checks][material] PASS … phase_count=<n> task_count=<n> errors=0`。
2. `npx --no-install markdownlint-cli2 "<本次改的每个 .md>"`，逐件确认没有被排除，期望 `0 error(s)`。
3. 用 `grep -c` 或 `wc -l` 核本包索引行、卡数、任务数，区分草案与已并入的行。

- **产物**：`<证据根><P#>/<inst>-selfcheck.txt`，逐项记命令、退出码、期望、关键输出和已知失败来源。
- **完成信号**：三项都有本次读数，警告和错误分开，失败有归因和负责人。
  材料未并入、覆盖不全或报红时见[自检边界](references/steps.md#step-8)。

### 9. 陌生人首步回放 — 让没读过卡的人真走出第一步（N-038）

派未参与写作、没读过这些卡或本包证据的新读者，只给成卡与真实输入（用户原答、基线提交等）。
只允许沿卡内指针读外部文件，禁读证据目录和其他卡，不追问、不提示、不补材料。

- **产物**：`<证据根><P#>/<inst>-stranger-replay/`，留逐字原答、本实例判定、卡住原句与卡外实读文件清单。
- **完成信号**：读者能指出首改文件与符号、首条可复制命令及预期、卡在哪一句、能否开工、读了哪些文件。
  只答「能开工」不算，回放受干扰见[回放失效](references/steps.md#step-9)。

### 10. 索引行与交卡 — 一次交齐索引行与卡草稿

沿用第 6 步索引行草案，对照现有 `phases/index.md` 全行和本包全文，只向受托共享稿编写者与主会话交本包行及导航数据。
按内核 R10 与 `skills/unit-kernel/SKILL.md#方案卡人话标准` 写聊天方案卡，覆盖本包需求、取舍与未验项。

- **卡面四件**：方案与取舍、代价、不做什么、验收，另加 3–5 句白话复述（改什么、为什么、怎么算成、什么算失败、还有什么没定）。
  卡上不出现内部编号、机器字段或未解释的术语，单列「没做／未验／不可用」，读数只进证据指针或未验行。
  两路原件的路径只列入内部回件。
- **产物**：本包索引行草案 `<证据根><P#>/<inst>-index-row.md` ＋ 方案卡草稿 `<证据根><P#>/<inst>-chat-card.md`。
- **完成信号**：索引行可解析，前包路径未丢，依赖、写入集和消费者与 Phase 头逐字一致。
  **卡与索引行同批交**受托共享稿编写者并入、主会话展示，无未解问题后主会话在聊天中原样贴卡，执行者不发布。

### 11. 落正本 + 对账过期（N-036/N-044）

将卡与需求的对应关系和新 AC 的登记情况交受托共享稿编写者更新 `decision-log.md` 的证据索引，本实例只读回结果。
本包引用的处数、行数、路径数和条数逐条对账。
同版同范围复用前面实测的命令与输出，缺读数或输入有变才用 `grep`／`wc` 重算。

- **产物**：主会话所需的日志数据与 `<证据根><P#>/<inst>-reconcile.md`。
- **完成信号**：每条引用都有引用值、实测值、命令与差异结论，日志追加段的 `git diff` 只有新增行。
  过期项在写集内同批改，其余记录负责人和修正位置，未修项保留未完成状态。

## 一步做完往哪走

每步按完成信号自核，交付前按 `skills/material-writing/SKILL.md` 做写完自检。
失败保留草稿、原始错误与卡住原句，从原步恢复，只重做输入变化影响的部分。
索引坏行或 Phase 保存失败见[恢复分支](references/section-details.md#recovery-branches)。

## 交回时说什么

第 10 步人话方案卡按内核 R9 七节组织，只交一张。
逐项引用已有原件，不重抄记录。

- 本包 Phase 文件、审查记录及共享规格原文指针，附索引行数据。
- 11 步进度、停过的位置、负责人和恢复条件。
- 两路审查原件、结论与覆盖缺口，独立回读原答，自检命令与退出码、陌生人卡住原句及对账差异。

本包问题解决且两路审查与回读成立后，交主会话确认，由主会话安排后继。未解时只报阻塞和恢复条件，不提前启动依赖包。
Phase 和索引落盘后不另开同一对象的整包审，独立读者判实际覆盖与未验范围。
