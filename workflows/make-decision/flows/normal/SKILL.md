---
name: make-decision-normal
description: 普通路线交付已确认的规格、独立 Phase 和索引。实施、测试、提交与物理交付归 build-code。
---

# 普通流程

## 横切技能（本路线必列）

五项横切技能不随步骤消失，命中条件就实际打开；步内「本步技能」只列该步直接触发的方法。

| 技能 | 触发条件 |
| --- | --- |
| `skills/talk-with-zhipeng/SKILL.md` | 需要用户裁决、范围或验收变化、展示与确认前取真答 |
| `skills/decision-log/SKILL.md` | 原需、取舍、路线与决定写入或复核 |
| `skills/material-writing/SKILL.md` | 落任何共享材料、审查记录或交付稿 |
| `skills/simplicity-guard/SKILL.md` | 设计、复用、删减、写主或文档审查镜头前 |
| `skills/knowledge-graph/SKILL.md` | 查现有能力、真实调用方或历史原因前 |

## <a id="six-class-differences"></a>六类派发差异

根 [派谁，什么时候派？](../../SKILL.md#six-class-dispatch) 是唯一正本，本路线只留差异：**派几个**——每包一个 spec-maker 实例，规格增量与 Phase 由同一实例写；**什么时候派**——拆包（task-breakdown）完成后逐包派；**能不能并行**——按内核 R2，写集互斥才并行、最多五包在途；**上下文谁准备**——主会话先备齐全部包上下文再派；**审查谁触发**——作者在产物就绪后自派同源与异源；**谁向用户提问**——真歧义由主会话用 talk 问一次，原答回同一实例。

## 步骤

### 1. <a id="step-entry-route"></a>`entry-route` — 入口与级别

本步技能：`skills/workflowhub-host-protocol/SKILL.md`（区分方法、执行与事实）、`skills/unit-kernel/SKILL.md`（主会话职责、并行与审查条款）、`skills/talk-with-zhipeng/SKILL.md`（回读级别原答、问缺失前提）、`skills/decision-log/SKILL.md`（写回「级别与路线」）、`skills/answer-as-page/SKILL.md`（三个以上概念、分支、对比、层级才出页，本步只登记条件）。

主会话按[入口路由](../../SKILL.md#入口路由)回读「级别与路线」最新原答，绑定本题且明确选择普通才开始。
接手者取任务性质与来源，有冲突回原提供者，按[材料与来源](../../references/context.md#materials)准备当前日志。
本阶段只交方案，不写 build-code 阶段行。

### 2. <a id="step-outline-hypothesis"></a>`outline-hypothesis` — 完整大纲

本步技能：`skills/material-writing/SKILL.md`（完整大纲按材料质量条款写）、`skills/decision-log/SKILL.md`（原需与独立分母入日志）、`skills/grill-with-docs/SKILL.md`（模块目标或边界有词义分歧时）、`skills/talk-with-zhipeng/SKILL.md`（范围与假设的真实问答）、`skills/knowledge-graph/SKILL.md`（写边界前先查现有行为与调用方）。

发现者按[需求发现与交接](../../references/requirements.md#requirements-discovery-gate)交同版证据。
对每个模块写目标、边界、方向假设、独立可交付结果、验收和能推翻假设的事实。
主会话用真实问答确认范围，假设不作已定方案。
缺来源、独立分母或范围答复回发现者，未解差异不交调研。
本步不拆包。

### 3. <a id="step-internal-research-talk"></a>`internal-research-talk` — 内部调研与真实问答

本步技能：`skills/solution-research/SKILL.md#solution-research-gate`（调研出口与当稿认可）、`skills/knowledge-graph/SKILL.md`（必须先查项目知识图）、`skills/deep-research/SKILL.md`（已授权外部调研且缺口会改方向）、`skills/anysearch/SKILL.md`（获准外部发现追到原始来源）、`skills/talk-with-zhipeng/SKILL.md`（逐条意图与本稿草图原答）、`skills/project-norm-init/SKILL.md`（缺项目规范或要读命中正文）、`skills/material-writing/SKILL.md`（调研报告落稿）。

研究者必须先查项目知识图、再读实际来源，沿入口结论补查真实调用方、输入输出和未解问题。
图不可用按原诊断回文件，不能省去内部调研。
只有会改变方向的具体缺口才用已授权外部调研，未触发写理由。
按[调研出口](../../references/research.md#research-exit)把候选取舍与证据交主会话提问。
遇旧改先按[旧改选择](../../references/research.md#legacy-choice-gate)交清单。
用户逐条意图与本稿草图原答可追才交拆包，未认可停在本步。

### 4. <a id="step-module-convergence"></a>`module-convergence` — 逐模块收敛

本步技能：`skills/task-breakdown/SKILL.md#breakdown-method`（完整拆包三节）、`skills/spec-specify/SKILL.md`（受托共享稿编写者写共享骨架）、`skills/spec-maker/SKILL.md#ordinary-package-work`（每包作者十一格卡）、`skills/spec-clarify/SKILL.md`（真歧义分类与开放轴）、`skills/simplicity-guard/SKILL.md`（复用、删减与写主判定）、`skills/module-split/SKILL.md#split-method`（模块边界与整洁架构）、`skills/testing-system-blueprint/SKILL.md`（缺测试设计时）、`skills/knowledge-graph/SKILL.md`（核现有实现与真实调用方）、`skills/wh-review/SKILL.md#author-review-dispatch`（方向审：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/talk-with-zhipeng/SKILL.md`（集中提问）、`skills/decision-log/SKILL.md`（决定与原答落日志）、`skills/material-writing/SKILL.md`（卡与材料落稿）。

主会话回读 `decision-log.md#方案调研与确认` 的当稿认可，旧改核原答与清单摘要。
按[第四步接线](../../references/step-reader.md#breakdown)先由拆包者实际取 `skills/task-breakdown/SKILL.md#breakdown-method`，交完整拆包三节与同版方向审原件；方向审按 wh-review 同源子代理 + 异源 third-review 同批执行，镜头取 `skills/wh-review/stage-skill-plan.json` 的 direction 轨，各自读原件、互不继承结论。
缺前置不派作者，未答旧改只记待答。
拆包（task-breakdown）完成后逐包派，由每包 spec-maker 自己收敛出完整十一格卡，不派 decision-maker。
按[派发规则](../../SKILL.md#six-class-dispatch)核方向、范围、验收和本次授权。
主会话派一名受托共享稿编写者用 spec-specify 准备共享骨架，主会话先按[全包上下文](../../references/context.md#package-brief)备齐会话原答、原需与意图翻译、研究和依赖，再逐包派一个 `skills/spec-maker/SKILL.md#ordinary-package-work` 实例。
各自实际读技能，按[收敛方法](../../references/context.md#design-work)核实原意、现有实现、接线与用法，交具体改法、影响、风险、退役和验证。
有歧义按[集中提问](../../references/context.md#package-answer)处理，缺本包原件回提供者。
交完整十一格卡及逐格 FR/AC 映射，方向未决清零要有来源，允许留给规格的轴另列。
同一包作者实例已经持本包笔，第五步由它续写本包增量与 Phase；共享稿仍归受托共享稿编写者，不另派 decision-maker。

### 5. <a id="step-write-light-materials"></a>`write-light-materials` — 写方案与 Phase

本步技能：`skills/spec-specify/SKILL.md`（本包规格增量唯一写法；共享 spec.md 与纯指针索引由受托共享稿编写者独写）、`skills/spec-maker/SKILL.md#ordinary-package-work`（同包续写规格切片）、`skills/spec-plan/SKILL.md`（写独立 Phase）、`skills/spec-plan/SKILL.md#首卡纵切`（纵切、判据与首卡回读）、`skills/spec-clarify/SKILL.md`（澄清与分支续步）、`skills/wh-review/SKILL.md#author-review-dispatch`（spec-maker 规格审与细节审：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/simplicity-guard/SKILL.md`（设计取舍判定）、`skills/answer-as-page/SKILL.md`（页面条件命中时）、`skills/talk-with-zhipeng/SKILL.md`（人话卡与集中提问）、`skills/material-writing/SKILL.md`（材料与卡落稿）、`skills/decision-log/SKILL.md`（当前规格与决定落日志）。

每包按[共享材料与交卡](../../references/materials.md#spec-work)由第四步同一 spec-maker 续做澄清与设计。
它自己读 `skills/spec-specify/SKILL.md` 写本包规格增量（`spec-delta-<包>.md` 草案），再由它续写独立 Phase；同一实例自己写规格增量与 Phase。受托共享稿编写者独写共享 `decision-log.md`、`spec.md` 与 `phases/index.md`，每次并入前重读磁盘当前字节，按包序并入各包草案、保留前包索引行并回读，主会话把本包需求与验收切片交作者，规格在五类基础节外写整体现状、备选和依赖。
作者在 spec-maker 第六步写完整 Phase，第七步按[本包四项](../../references/review.md#package-review)和[双路审查](../../references/review.md#unit-review)做 spec-maker 规格单元审：自派同源子代理与异源 third-review，unit=spec-maker，镜头取 `skills/wh-review/stage-skill-plan.json` 的 detail 轨与 `skills/wh-review/contracts/phase.md`（spec-maker 单元分支），不用一路顶替另一路，处理后交一份独立 Phase 与审查记录。
方案细节、POSIX 路径逐行写集、验收、判定依据与测试命令、风险和失败信号写进 Phase。
受托共享稿编写者按包序维护纯指针 `phases/index.md`，逐张对照实际 Phase。
本包两路审已覆盖的对象不重审，缺件和退回由原作者补，首卡回读齐才交付。
第四、五步按包衔接，最多五包同时设计，完成本包交付确认即补派下一个就绪包，依赖包等前包确认。
按[交卡](../../references/context.md#package-answer)在聊天展示人话卡，不另取整稿答复。
按[页面条件](../../references/step-update-timing.md#page)更新。
最后一包也要先审并合入，不能拿草案或只含日志的材料根进入展示。
Phase 交 build-code 后，开发者在每个 Phase 开发完成时按 `skills/run-phase/SKILL.md` 第 8 步做一次代码审：先收独立测试回报，再派一个独立同源审查者（同一冻结 packet 读 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md`）与异源 OCR（当前 stage 全源并行）；三件缺一记本 Phase 未完成，不进下一 Phase。普通与小改动取消整树终末代码审查（review_scope=terminal）与 build-code 对外 stage-handoff；跨包需求绑定到最后一个真实消费者 Phase，由该 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验，缺一记未完成；严重发现（`accepted_risk`）必须绑定该 finding 的真实用户决定，`needs_human` 不得关闭。

### 6. <a id="step-detail-review"></a>`detail-review` — 一次方案审

本步技能：`skills/wh-review/SKILL.md#author-review-dispatch`（detail 轨：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/review/SKILL.md`、`skills/simplicity-guard/SKILL.md`、`skills/plan-eng-review/SKILL.md`、`skills/plan-ceo-review/SKILL.md`（detail 镜头）、`skills/spec-analyze/SKILL.md`（确认前独立核对）、`skills/talk-with-zhipeng/SKILL.md`（方向或验收分歧回用户）。

全部包收敛后，由受托共享稿编写者作为共享稿作者按[审查与分工](../../references/review.md#business-document-review)组织独立判断。
本步是细节审：一次 `wh-review` 同源 + 异源的 `detail` 轨（同源子代理与异源 third-review 同批、互不继承结论）看完整决策日志，另由未写任何包且未参加本包审者做一次[全套文件审](../../references/review.md#whole-review)，看最终规格、索引和实际全部 Phase。
两路可同批，各保原件、发现、失败与处置，不用一份代另一份。
方向或验收分歧交用户，阻塞回写主，独立判者复核影响面。
确认前由独立读者按 `skills/spec-analyze/SKILL.md` 核本稿与问答、审查原件。
主会话收到无未处置阻塞的结果，再按[展示前材料检查](../../references/materials.md#display)使用已并入的材料根，覆盖所有适用 Phase。
失败或缺件不展示、不取确认。

### 7. <a id="step-approve-solution"></a>`approve-solution` — 一次确认

本步技能：`skills/talk-with-zhipeng/SKILL.md`（一次确认的真实答复）、`skills/decision-log/SKILL.md`（确认对象与 materialRefs 落日志）、`skills/material-writing/SKILL.md`（展示稿与差异说明落稿）。

主会话同批展示方向、方案、本包与整套审原件、detail 结论、一致性核对及未闭环。
按[确认前比对](../../references/materials.md#confirm)绑定实际展品。
变化先回受托共享稿编写者修共享稿、回包作者修包内件，补受影响的独立判断并重展，缺适用回执不取确认。
一次确认同时覆盖骨架与方案，不单问骨架。
用 `confirm --action=decision --decision=approve-solution` 留真实答复和 `materialRefs`；CLI 将 `spec.md`、`phases/index.md`、索引内全部 Phase 及每个 Phase 的同源与异源审查原件当前字节的 `{ref, bytes, sha256}` 写入 `material_bindings`。缺材料报 `CONFIRMATION_MATERIAL_SCOPE`，缺一路审查原件报 `CONFIRMATION_REVIEW_MISSING`，调用方旧摘要报 `CONFIRMATION_MATERIAL_STALE`，审查原件登记的 Phase 摘要过期报 `CONFIRMATION_REVIEW_VERSION_MISMATCH`。拒绝或未答保留草稿。
确认后只按 `diffMaterialBindings` 复核受影响 Phase：仅改 `phases/P3.md`（如格式调整）时，只重记并复验 P3，不触发整稿重审或作废 P1、P2 的绑定与审查原件；无法排除语义变化时按 P3 语义变更只处理 P3。
本步不授权执行额外范围，不写 `facts.jsonl` 的 build-code 行或 Git 授权。

### 8. <a id="step-spec-analyze-consistency"></a>`spec-analyze-consistency` — 一致性核对

本步技能：`skills/spec-analyze/SKILL.md`（只读一致性核对）、`skills/material-writing/SKILL.md`（交接与实施期验证落稿）、`skills/talk-with-zhipeng/SKILL.md`（改变方向、范围或验收时回用户确认）。

独立读者按 `skills/spec-analyze/SKILL.md` 对最终稿、实际确认、审查处置与已产生证据做只读核对。
同版部分沿用展示前原件，补本次答复和实变。
每处不一致列责任人及补前不成立的结论，回原作者修，改变方向、范围或验收的回用户确认。
无未处置阻塞才交接，实施期验证写入交接。

### 9. <a id="step-reflect-and-handoff"></a>`reflect-and-handoff` — 反思与交接

本步技能：`skills/stage-reflection/SKILL.md`（阶段事实与单元复盘）、`skills/stage-handoff/SKILL.md`（交 build-code 的交接发布与独立读回）、`skills/norm-sync/SKILL.md`（专业规则确有变化时）、`skills/spec-analyze/SKILL.md`（交接前最终读回）、`skills/answer-as-page/SKILL.md`（页面刷新）、`skills/decision-log/SKILL.md`（读回路线与原答）、`skills/material-writing/SKILL.md`（交接与四行摘要落稿）。

按[阶段事实与交接](../../references/step-reader.md#finish)收口。
交 build-code 的材料含最终规格、独立 Phase、索引、写集、验收与证据位置、未决和不做范围。
适用 Phase 逐个随 `host_gate_ref` 交 display、confirm 两份原件及历史拒绝件。
缺适用回执或四行摘要与当前输入不符，回[材料检查](../../references/materials.md#display)处理。
后继首写由 build-code 的 `run --action=execute` 消费同版输入，拒绝时不推进 `phase_progress`，不写业务文件。
本步不实施、不测试、不提交、不自动启动后继。
交接时同步这条完成判据：每个 Phase 完成按 run-phase 第 8 步先收独立测试回报、再派同源 + 异源 OCR 代码审；最后真实消费者 Phase 对真实组合结果做集成首验与 `AC-BOUND-001/002` 最终字节首验，不跑整树终末审（single_round 仅供只读历史复杂任务），build-code 收口聚合各 Phase 结论进 stage-close，不发布对外 stage-handoff；严重发现（`accepted_risk`）须绑定该 finding 的真实用户决定，`needs_human` 不得关闭，缺一记未完成，不能被 stage 行或退出码顶替。
收口读回同一状态：用当前任务身份与显式 `--stage=make-decision` 读公开 status 的 `current_close`（`route_state` 与 `domains.stage_quality`），按既有读回写出三态、项表逐项结果、质量摘要（只取 `domains.stage_quality`）、动作与缺口；动作按 P1 实际字段带执行主体、对象、来源、恢复条件，缺字段显示 unknown + owner，等待/未知不显示为可执行；缺口带 source_refs、影响、owner、恢复条件与红交付信号。同任务同阶段只是必要条件，是否同源以 `STATUS_STAGE_CONFLICT` 缺口为准；`stage_source` 只显示来源、不单独自证，出现冲突不判完成。审查与测试分列按 `route_state` 项 L-02/L-03/C-01/C-02 分列；应有项缺失写 unavailable/incomplete/unknown 与 owner，不冒 not_applicable；规划路线按 P1 规划项表标 not_applicable（无 L-02/L-03/C-01/C-02）并引 `spec.md#规划项表routeplanning`（P1 规划项表）。旧顶层 `quality`/`quality_status` 与旧标签原值保留，只在只读历史/兼容块显示，不当当前输入。无页路线沿公开 CLI 与 `stage-handoff` 读回，不新增页面；已有页面按原发布命令由原发布者刷新页面。缺件把 owner、恢复条件与下一步写进现有交接/读回，不写完成；本步只读回公开状态，不新增步骤、角色、机器门或页面。读回结构（字段清单）：`route_state.state/route/subroute/stage/stage_source/source_refs`；`items[].id/title/result/coverage/source_refs/gaps/action`；`actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps`；`gaps[].code/message/owner/recovery_condition/source_refs`；`domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`。动作执行主体/对象/来源/恢复条件逐项显示；缺口逐项显示 source_refs/影响/owner/恢复条件；审查与测试分列各带 result/owner/gaps/source_refs。
