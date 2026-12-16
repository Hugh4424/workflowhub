---
name: make-decision-planning
description: 规划用两次真实确认交整体 PRD、具名任务文件和覆盖表，不实施。
---

# 规划流程

## 横切技能（本路线必列）

五项横切技能不随步骤消失，命中条件就实际打开；步内「本步技能」只列该步直接触发的方法。

| 技能 | 触发条件 |
| --- | --- |
| `skills/talk-with-zhipeng/SKILL.md` | 需要用户裁决、方向或验收变化、两次确认前取真答 |
| `skills/decision-log/SKILL.md` | 原需、取舍、路线与决定写入或复核 |
| `skills/material-writing/SKILL.md` | 落任何共享材料、审查记录或交付稿 |
| `skills/simplicity-guard/SKILL.md` | 设计、复用、删减、写主或文档审查镜头前 |
| `skills/knowledge-graph/SKILL.md` | 查现有能力、真实调用方或历史原因前 |

## 步骤

### 1. <a id="step-entry-route"></a>`entry-route` — 入口与规划级别

本步技能：`skills/workflowhub-host-protocol/SKILL.md`（区分方法、执行与事实）、`skills/unit-kernel/SKILL.md`（主会话职责、并行与审查条款）、`skills/talk-with-zhipeng/SKILL.md`（规划原答与只问方向、验收问题）、`skills/decision-log/SKILL.md`（写回「级别与路线」）、`skills/answer-as-page/SKILL.md`（三个以上概念、分支、对比、层级才出页，本步只登记条件）。

主会话按[入口路由](../../SKILL.md#入口路由)核原题、规划原答和本题引用。
读[任务性质与原需](../../references/context.md#materials)，只问影响方向和验收的问题，不要求用户设计函数、参数、字段、命令或代码。
未选不开始，明确规划也不授权实施。

### 2. <a id="step-direction-outline"></a>`direction-outline` — 方向大纲

本步技能：`skills/decision-log/SKILL.md`（原需、目标、边界入日志）、`skills/material-writing/SKILL.md`（三问与来源表落稿）、`skills/spec-specify/SKILL.md`（材料通用质量条款）、`skills/talk-with-zhipeng/SKILL.md`（逐项取真答与意图判据）、`skills/grill-with-docs/SKILL.md`（词义或术语分歧时）、`skills/knowledge-graph/SKILL.md`（第二问答不出先读原调用与上下游原件）。

发现者按[需求发现与交接](../../references/requirements.md#requirements-discovery-gate)交原需、目标、边界、任务组假设与可推翻依据。
大纲前三行按 `specs/acceptance/acceptance.md`「改法成立前先答三问」回答原本应怎样、症状可能来自哪里、如何证伪。
第二问答不出先读原调用与上下游原件，不写改法或实施票。
全不适用也写依据。

主会话展示「来源｜原话｜意图｜判据」，逐项取真实答复。
记录者调用 `node tools/cli/record-planning-evidence.mjs --task-path=<任务根绝对路径> --slug=step2-replies --input=<批次JSON>`。
`schema_version=step2-replies.v1`，绑定 `display` 的 id、sha256、displayed_at、host、version 和 rows，`source_index_ref`、`source_index_sha256`、`source_set` 与 `answered_version`。
`replies` 每条有实际 answer、同版 version、display_sha256、reply_ref 与 reply_sha256。
答复位于 `quality/evidence/decision-log-refs/talk/`，文件名含批次 id，不同编号不共用原件。
`judgeStep2Replies` 按正本全集对账，缺项、错版、组级替答或「未确认」停在本步。

### 3. <a id="step-research"></a>`research` — 方向调研

本步技能：`skills/solution-research/SKILL.md#solution-research-gate`（调研出口与当稿认可）、`skills/knowledge-graph/SKILL.md`（先图后源）、`skills/deep-research/SKILL.md`（按未知补外部调研）、`skills/anysearch/SKILL.md`（获准外部发现追到原始来源）、`skills/project-norm-init/SKILL.md`（缺项目规范或要读命中正文）、`skills/material-writing/SKILL.md`（唯一报告与五件落稿）、`skills/talk-with-zhipeng/SKILL.md`（逐条意图与同版草图认可）。

在首次内部 brief、search 或 fetch 前，研究者按 `judgeResearchOpen({batch,currentVersion})` 核当前展示与已答版本。
`runResearch` 传 `planning: true` 和上述 `openGate`，派发上下文同带 `planning: true`、`input_gate.answered_version` 及 `display_version`。
缺门、未答或错版不派发不检索，拒绝回件须 `state=blocked`、`external_calls=0`。
真实研究回件保留 `input_gate` 和整数 `external_calls`。

研究者按[调研出口](../../references/research.md#research-exit)先图后源，按未知补外部，交唯一报告。
按 `steps.json` 本步声明的文件和节名交五件。

- 现状运行证据逐项给命令、输入、真实根、读数与捕获回执，未证显式标注和指定负责人。
- 未验证假设列假设、影响承诺、可推翻观测、验证方法、提供者和最晚关闭步骤，预留「到期处置」。
- 历史故障账列旧推断、旧原件、本次复算、被推翻的现值，至少一条旧「已具备」有反证，无证保持缺口。
- 未写方案且未参与实现者亲跑独立最小链，交身份与会话原件、独立性依据、真实输入、命令、回执、退出码、目标效果。
- 坏样本在副本移去一份关键调用回执实物，独立读者据此复读，指出哪条「已具备」不再成立。

缺件报「缺 <件名>（<路径>），停在第 3 步，不进第 4 步」，写负责人和恢复条件。
旧改取[同版清单与答复](../../references/research.md#legacy-choice-gate)。
主会话取得逐条意图与同版草图认可后才交第四步。

### 4. <a id="step-outline-revision"></a>`outline-revision` — 大纲修订与任务组拆分

本步技能：`skills/task-breakdown/SKILL.md#breakdown-method`（修订方向骨架与两表）、`skills/spec-clarify/SKILL.md`（未决假设到期处置与真歧义）、`skills/module-split/SKILL.md#split-method`（模块边界与独立交付单元）、`skills/simplicity-guard/SKILL.md`（共享写主与复用判定）、`skills/knowledge-graph/SKILL.md`（依赖与现有实现核对）、`skills/material-writing/SKILL.md`（拆包件两表落稿）、`skills/decision-log/SKILL.md`（任务组与决定入日志）。

先消费当稿认可，旧改核清单与答复同版才写受影响范围。
到期未证的假设在「到期处置」标「已退出」、撤回承诺并记负责人，仍撑方向就停。
按[第四步接线](../../references/step-reader.md#breakdown)由拆包者取 `skills/task-breakdown/SKILL.md#breakdown-method` 修订方向骨架。
逐个独立交付与验收单元写范围、依赖和共享写主。
任务票原样带第二问症状推断，验收写弄坏何处必须失败、什么现象能推翻推断。
缺项不派作者。

独立读者用拆包件里的「任务｜一句目的｜包｜需求｜写集｜验收一句｜依赖」和「R｜…｜包｜任务｜AC」两表复算。
依赖只指更早任务，AC 仅落一个任务，需求集合与第二步 `source_set` 三向一致且无遗漏或重复。
逐任务给 `one_person`，判 `two` 列理由与复核人。
未参与拆包且不是检查器执行者的人按[第二步记录入口](#step-direction-outline)换 `--slug=breakdown-recompute`，`schema_version=breakdown-recompute.v1`。
带 `reader_id`、当前拆包件 `source_sha256`、`mapping`、`dependencies` 和 `one_person`，交实际返回路径。
未通过 `judgeBreakdownRecompute` 不交首次展示。

### 5. <a id="step-approve-outline"></a>`approve-outline` — 第一次确认方向骨架

本步技能：`skills/spec-prd/SKILL.md#planning-prd`（唯一写主写骨架与地图）、`skills/spec-specify/SKILL.md`（材料通用质量条款）、`skills/talk-with-zhipeng/SKILL.md`（首次真答与未答停点）、`skills/decision-log/SKILL.md`（地图版本与答复入日志）、`skills/answer-as-page/SKILL.md`（骨架确认后按页面条件刷新）。

展示前主会话按[派发条件](../../SKILL.md#six-class-dispatch)首次执行 `skills/spec-prd/SKILL.md#planning-prd`，本人是整体 PRD 唯一写主。
按 `skills/spec-prd/templates/planning-prd-template.md` 取方向骨架、全任务原需、意图、包与共享定义，先交证据区整体骨架和首版「任务｜一句话目的｜task 文件」地图。
文件列预留精确相对路径 `tasks/T<数字>-<任务名>.md`，待建状态不替代路径。
先展证据区地图，不提前写工作树或任务详情，不派逐包 task-maker。
按[第二步记录入口](#step-direction-outline)换 `--slug=prd-map`，`schema_version=prd-map.v1`，保 rows、map_sha256、version、同批 answered_version 和实际 display 回执；第 5 步展示回执用 `display.map_sha256`（三列行规范字节），与第 2 步的 `display.sha256`（展示字节）分开，展示摘要须等于地图摘要。
主会话对该展品取首次真答，答复引用展示 id 和地图版本，未答、拒绝、修改或错版保草稿。

`confirm --decision=approve-outline` 的 materialRefs 交地图、展示回执、第二步批次、第四步复算及最小链。
首写前，方案调研须认可当稿，关联前四件可读，最新确认不早于展示且对象匹配。
保存 PRD 时逐行比同版地图，任务文件首次写入另核地图成员。
缺件、漂移或 `PLANNING_CONFIRM_*` / `PLANNING_SAVE_*` 回原作者，保旧字节，不拿 run 终态作授权。

### 6. <a id="step-direction-review"></a>`direction-review` — 一次方向审

本步技能：`skills/wh-review/SKILL.md#author-review-dispatch`（direction 轨：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/wh-review/contracts/make-decision.md`（direction 请求身份与材料边界）、`skills/wh-review/stage-skill-plan.json`（direction 镜头选材）、`skills/intake-decision-review/SKILL.md`、`skills/plan-ceo-review/SKILL.md`、`skills/review/SKILL.md`（direction 镜头）、`skills/talk-with-zhipeng/SKILL.md`（方向分歧交用户决定）。

骨架确认后主会话作为骨架作者按 `skills/wh-review/contracts/make-decision.md` 发一次 wh-review 同源 + 异源的 direction 审（方向审；同源子代理与异源 third-review 同批、互不继承结论，镜头取 `skills/wh-review/stage-skill-plan.json` 的 direction 轨），只给问题和允许的事实，排除答案，不用一路顶替另一路。
传 `planning_binding: {confirmation_ref, outline_ref}`，`materials.convergence_outline` 摘要匹配确认记录。
缺输入或错版停止派发，保原错误。
回读 `request.subject.planning_binding` 的确认引用和两项摘要、各源结果、失败与逐条处置。
用户决定方向分歧，无需追空发现重审。

### 7. <a id="step-task-convergence"></a>`task-convergence` — 逐任务卡收敛

本步技能：`skills/task-maker/SKILL.md#expand-task-section`（逐包任务节）、`skills/task-maker/SKILL.md#per-package-landing`（只写本包任务文件）、`skills/task-maker/SKILL.md#sectional-review`（分节审）、`skills/spec-task/SKILL.md`（七段模板）、`skills/spec-prd/SKILL.md#planning-prd`（PRD 地图行与附录 B）、`skills/spec-clarify/SKILL.md`（真歧义）、`skills/simplicity-guard/SKILL.md`（设计取舍判定）、`skills/module-split/SKILL.md#split-method`（整洁架构与边界）、`skills/knowledge-graph/SKILL.md`（真实调用与现有实现）、`skills/testing-system-blueprint/SKILL.md`（缺测试设计时）、`skills/wh-review/SKILL.md#author-review-dispatch`（task-maker 任务审：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/talk-with-zhipeng/SKILL.md`（集中提问）、`skills/decision-log/SKILL.md`（决定与原答落日志）、`skills/material-writing/SKILL.md`（任务与地图行数据落稿）。

核骨架确认、同版方向审和全部处置，缺件 `PLANNING_SUPPLY_UNMET`，不写派发件。
主会话按[派发条件](../../SKILL.md#six-class-dispatch)和[全包上下文](../../references/context.md#package-brief)先备齐所有包的会话决定、意图原需、相关研究、已确认地图与共享定义。
核地图精确路径，旧件仅有占位词或路径变更时先回第五步重展并确认。
主会话在第二次 `skills/spec-prd/SKILL.md#planning-prd` 内容调用内维护唯一 `prd.md`，逐行对照首版地图，详情只引用任务文件。

每包派一个 task-maker 子代理实际读 `skills/task-maker/SKILL.md#expand-task-section` 和规划分支。

**本路线派谁**：本路线派 task-maker 单元（`skills/task-maker/SKILL.md`）；它在写任何 PRD 增量之前派内部的**专职 prd 写者**（只读 `skills/spec-prd/SKILL.md`）：它只交 PRD 增量草案、不兼写 task，是 task-maker 内部的写者；本节的任务分节仍是 task-maker 本实例的活，草案由主会话并入共享 `prd.md`。

最多五包同时收敛，每确认收到一份合格任务和审查记录就补派一个就绪包，依赖未满足不并行。
作者按[收敛方法](../../references/context.md#design-work)调研发散、设计具体方案，核原意、真实调用、整洁架构和退役影响。
按 `skills/spec-task/SKILL.md` 模板七段容纳目标、范围与不做、调研、方向方案和取舍、依赖顺序、验收、风险未知、产物与消费者。
保五段动作与来源、第二问原句及证伪检查，真歧义按[集中提问](../../references/context.md#package-answer)回同一作者。

作者按 `skills/task-maker/SKILL.md#per-package-landing` 只写本包一份 `tasks/T<数字>-<任务名>.md`。
按 `skills/task-maker/SKILL.md#sectional-review`、[双路审查](../../references/review.md#unit-review)和[本包四项](../../references/review.md#package-review)做 task-maker 任务单元审（unit=task-maker，合同 `skills/wh-review/contracts/unit-section.md`），自派二级同源子代理与异源 third-review，镜头取 `skills/wh-review/stage-skill-plan.json` 的阶段镜头，不用一路顶替另一路，保独立回放和处置。
包作者交地图行和附录 B 覆盖行所需数据供合入，不写 PRD，过程交接不算收敛。
主会话按包序串行写入 `prd.md` 的地图行与附录 B 覆盖行，交独立接收者双向读回任务与两行。
无未解问题才交任务与审查原件，主会话在聊天展示人话方案卡。
中途失败保原错与已写件，只补受影响项，不重审同一对象。
全部包在第二次整体调用内汇合，不因分包新增 PRD 内容调用。

### 8. <a id="step-detail-review"></a>`detail-review` — 一次任务卡细节审

本步技能：`skills/wh-review/SKILL.md#author-review-dispatch`（detail 轨：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/wh-review/stage-skill-plan.json`（detail 镜头选材）、`skills/review/SKILL.md`、`skills/simplicity-guard/SKILL.md`、`skills/plan-eng-review/SKILL.md`（detail 镜头）、`skills/task-breakdown/SKILL.md#breakdown-method`（五问核对）、`skills/spec-analyze/SKILL.md`（跨包一致性）、`skills/talk-with-zhipeng/SKILL.md`（方向与验收分歧交用户）。

全包收敛后主会话作为整体 PRD 作者按 wh-review 同源 + 异源的 detail 轨做一次细节审（同源子代理与异源 third-review 同批、互不继承结论，镜头取阶段合同），审整体调研、方向、方案、决定与次序。
第 8 步纳入：逐卡核对「谁／何时／失败信号」与 `skills/task-breakdown/SKILL.md#breakdown-method` 的五问；由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/` 的 detail 回件；材料未提供的写覆盖限制并点名该卡。
另由独立判者按[全套审](../../references/review.md#whole-review)与[十项口径](../../references/review.md#ten-clauses)核跨包。
正文只认具名任务文件，任务冲突退本包作者，共享定义冲突退主会话，方向与验收分歧归用户，阻塞未解不取确认。

### 9. <a id="step-approve-details"></a>`approve-details` — 第二次确认任务卡细节

本步技能：`skills/talk-with-zhipeng/SKILL.md`（第二次真答与未答停点）、`skills/decision-log/SKILL.md`（确认对象 `{ref, bytes, sha256}` 入日志）、`skills/material-writing/SKILL.md`（差异说明与展示稿落稿）。

主会话同批展完整 PRD、全部任务文件、附录 B、两层审查结论、风险与未决，说明相对首次展示的差异或无差异依据。
取本稿细节、范围、风险和验收真实新答。
确认逐件存 `{ref, bytes, sha256}`，覆盖 PRD 和已有全部 `tasks/T*.md`。
缺件 `CONFIRMATION_MATERIAL_SCOPE`、展品变化或未答保草稿。
确认时摘要不证明展示时字节相同，保展示原件。

### 10. <a id="step-reflect-and-handoff"></a>`reflect-and-handoff` — 一致性核对与反思收口

本步技能：`skills/stage-reflection/SKILL.md`（阶段事实与单元复盘）、`skills/spec-analyze/SKILL.md`（最终方向、任务、两次原答与审查读回）、`skills/stage-handoff/SKILL.md`（唯一可读交接路径）、`skills/norm-sync/SKILL.md`（专业规则确有变化时）、`skills/answer-as-page/SKILL.md`（刷新适用页面）、`skills/material-writing/SKILL.md`（成本与交接落稿）、`skills/decision-log/SKILL.md`（读回路线与原答）。

按[阶段事实与交接](../../references/step-reader.md#finish)核最终方向、任务、两次原答与审查，刷新适用页面。
交真实成本、经验或无发现依据及唯一可读交接路径。

收口读回同一状态：用当前任务身份与显式 `--stage=make-decision` 读公开 status 的 `current_close`（`route_state` 与 `domains.stage_quality`），按既有读回写出三态、项表逐项结果、质量摘要（只取 `domains.stage_quality`）、动作与缺口；动作按 P1 实际字段带执行主体、对象、来源、恢复条件，缺字段显示 unknown + owner，等待/未知不显示为可执行；缺口带 source_refs、影响、owner、恢复条件与红交付信号。同任务同阶段只是必要条件，是否同源以 `STATUS_STAGE_CONFLICT` 缺口为准；`stage_source` 只显示来源、不单独自证，出现冲突不判完成。审查与测试分列：规划路线按 P1 规划项表标 `not_applicable`（规划项表无 L-02/L-03/C-01/C-02）并引 `spec.md#规划项表routeplanning`（P1 规划项表）。旧顶层 `quality`/`quality_status` 与旧标签原值保留，只在只读历史/兼容块显示，不当当前输入。无页路线沿公开 CLI 与 `stage-handoff` 读回，不新增页面；已有页面按原发布命令由原发布者刷新页面。缺件把 owner、恢复条件与下一步写进现有交接/读回，不写完成；本步只读回公开状态，不新增步骤、角色、机器门或页面。读回结构（字段清单）：`route_state.state/route/subroute/stage/stage_source/source_refs`；`items[].id/title/result/coverage/source_refs/gaps/action`；`actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps`；`gaps[].code/message/owner/recovery_condition/source_refs`；`domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`。动作执行主体/对象/来源/恢复条件逐项显示；缺口逐项显示 source_refs/影响/owner/恢复条件；审查与测试分列各带 result/owner/gaps/source_refs。

### 11. <a id="step-closeout"></a>`closeout` — 交给后续执行者

本步技能：`skills/stage-close/SKILL.md`（交付边界与授权核对）、`skills/resolving-merge-conflicts/SKILL.md`（出现真实冲突才取）、`skills/talk-with-zhipeng/SKILL.md`（后继启动由用户授权）。

后续执行者重读级别与路线，接收整体 PRD、全部具名任务、附录 B、两次答复原件、来源与风险缺口和同一交接。
本路线不产规格与 Phase，不实施、不物理交付。
沿用第 10 步同一收口读回：步骤 11 用当前任务身份与显式 `--stage=make-decision` 读公开 status 的 `current_close`（`route_state`、`domains.stage_quality`）交接三态、质量摘要、项表逐项结果、动作、缺口与审查/测试分列；同源以 `STATUS_STAGE_CONFLICT` 为准，旧顶层只作只读历史/兼容；规划路线按 P1 规划项表标 `not_applicable`（无 L-02/L-03/C-01/C-02）并引 `spec.md#规划项表routeplanning`；无页路线沿公开 CLI 与 `stage-handoff`，已有页面按原发布命令由原发布者刷新页面；缺件带 owner、恢复条件与下一步，不写完成；只读回公开状态，不新增步骤、角色、机器门或页面。
旧 build-prd 同稿入口已退役；本规划路线直接交付，无需补跑。
后继按用户授权启动。
