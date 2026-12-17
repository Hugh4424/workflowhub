---
name: make-decision-small
description: 小改动在 make-decision 内逐卡确认、实施、测试和交付，设计与互不冲突的开发可重叠。
---

# 小改动流程

## 横切技能（本路线必列）

五项横切技能不随步骤消失，命中条件就实际打开；步内「本步技能」只列该步直接触发的方法。

| 技能 | 触发条件 |
| --- | --- |
| `skills/talk-with-zhipeng/SKILL.md` | 需要用户裁决、范围或验收变化、展示与确认前取真答 |
| `skills/decision-log/SKILL.md` | 原需、取舍、路线与决定写入或复核 |
| `skills/material-writing/SKILL.md` | 落任何共享材料、审查记录或交付稿 |
| `skills/simplicity-guard/SKILL.md` | 设计、复用、删减、写主或代码 Phase 判据前 |
| `skills/knowledge-graph/SKILL.md` | 查现有能力、真实调用方或历史原因前 |

## 步骤

### 1. <a id="step-entry-route"></a>`entry-route` — 入口与级别

本步技能：`skills/workflowhub-host-protocol/SKILL.md`（区分方法、执行与事实）、`skills/unit-kernel/SKILL.md`（主会话职责、并行与审查条款）、`skills/talk-with-zhipeng/SKILL.md`（问四档前按问答工具 IO 契约、每答重排）、`skills/decision-log/SKILL.md`（写回「级别与路线」）、`skills/answer-as-page/SKILL.md`（用户要求出页或三个以上概念、分支、对比、层级时才用，本路线不建页）。

主会话按[入口路由](../../SKILL.md#入口路由)读回四档原题、真实选择小改动的原答和理由。
缺原答不启动，按[材料与来源](../../references/context.md#materials)区分认证工作区和外置任务根。
本路线在 make-decision 交付，不另跑 build-code 阶段，不建驾驶舱页。
末链 runner 直接读 workflowhub 安装根的 `workflows/make-decision/step-consumer-design.md`，本路线不复制该文件进材料根。
仅阅读方法不能代用户作选择。

### 2. <a id="step-outline-hypothesis"></a>`outline-hypothesis` — 一句话大纲

本步技能：`skills/decision-log/SKILL.md`（原需与大纲入日志）、`skills/material-writing/SKILL.md`（一句话大纲按材料质量条款写）、`skills/grill-with-docs/SKILL.md`（目标或边界出现词义分歧时）、`skills/talk-with-zhipeng/SKILL.md`（原答推翻假设需回问时）、`skills/knowledge-graph/SKILL.md`（大纲依据的现有行为先查图再引真实入口）。

发现者把单点目标、改动和可推翻依据写成一句话，让用户能据反例判断预期结果。
按[需求发现与交接](../../references/requirements.md#requirements-discovery-gate)走简写，保留八类内容、独立分母、真答和停点；小改动档不写固定 17 行表与 13 条 C 集合双向账。
原答推翻假设先修大纲，缺件回对应提供者。
本步不预读拆包。

### 3. <a id="step-bounded-research"></a>`bounded-research` — 有界调研

本步技能：`skills/solution-research/SKILL.md#solution-research-gate`（调研出口与当稿认可）、`skills/knowledge-graph/SKILL.md`（先查现有能力与历史原因）、`skills/deep-research/SKILL.md`（缺口会改变方向且已获准外部调研）、`skills/anysearch/SKILL.md`（获准的外部发现追到原始来源）、`skills/project-norm-init/SKILL.md`（缺项目规范或要读命中正文）、`skills/material-writing/SKILL.md`（调研报告落稿）、`skills/talk-with-zhipeng/SKILL.md`（取逐条意图与原答）。

授权研究者只补会改变方向的未知，交原文与结论。
没有新增未知写来源与不另查的理由，不写空报告。
旧改按[影响清单](../../references/research.md#legacy-choice-gate)出题。
主会话仍按[调研出口](../../references/research.md#research-exit)消费真实研究、逐条意图和当稿答复。
未认可不交拆包，本步不派包作者。

### 4. <a id="step-convergence"></a>`convergence` — 收敛出完整十一格卡

本步技能：`skills/task-breakdown/SKILL.md#breakdown-method`（拆包方法第 0–9 条）、`skills/spec-specify/SKILL.md`（受托共享稿编写者写共享规格骨架）、`skills/spec-maker/SKILL.md#ordinary-package-work`（每包作者十一格卡）、`skills/spec-clarify/SKILL.md`（真歧义分类与开放轴）、`skills/simplicity-guard/SKILL.md`（复用、删减与写主判定）、`skills/module-split/SKILL.md#split-method`（模块边界）、`skills/testing-system-blueprint/SKILL.md`（缺测试设计时）、`skills/spec-plan/SKILL.md#首卡纵切`（纵切）与 `skills/unit-kernel/SKILL.md#三段式判据`（三段式判据）、`skills/knowledge-graph/SKILL.md`（核现有实现与真实调用方）、`skills/wh-review/SKILL.md#author-review-dispatch`（方向审：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/talk-with-zhipeng/SKILL.md`（集中提问）、`skills/decision-log/SKILL.md`（决定与原答落日志）、`skills/material-writing/SKILL.md`（卡与材料落稿）。

主会话先核 `decision-log.md#方案调研与确认` 的同版认可，旧改对照原答与清单 sha256，未答不写受影响范围。
按[第四步接线](../../references/step-reader.md#breakdown)取 `skills/task-breakdown/SKILL.md#breakdown-method`，完成第 0–9 条。
拆包结果展示后、交人话卡前，方向审原件绑定本次拆包快照 ref 与 sha256。
方向审按 wh-review 同源子代理 + 异源 third-review 同批执行，镜头取 `skills/wh-review/stage-skill-plan.json` 的 direction 轨，各自读原件、互不继承结论，不用一路顶替另一路。
未获本次授权或缺方向审不派作者。
主会话按[派发条件](../../SKILL.md#six-class-dispatch)派一名受托共享稿编写者用 spec-specify 准备共享骨架，主会话先按[全包上下文](../../references/context.md#package-brief)为所有包核齐会话原答、意图原需与研究，再首次派每包一个 spec-maker，由它续做第五步。
最多五包同时设计，按卡确认后即补派一个就绪包。
不派 decision-maker。

作者实际执行 `skills/spec-maker/SKILL.md#ordinary-package-work`，按[收敛方法](../../references/context.md#design-work)核原意、实现、接线、用法、架构与退役。
歧义交主会话[集中提问](../../references/context.md#package-answer)，原答回本包。
每个未决交方案、替代、验收与后果，附调研、发散、收敛、就地讨论、定验收五段原件指针。
回完整十一格卡，含配套与影响，每格至少一行「格→FR→AC」。
真实未决清零有依据，漏格或漏映射回原作者，不静默跳过。

### 5. <a id="step-per-phase-pipeline"></a>`per-phase-pipeline` — 逐 Phase 流水（设计即派工）

本步技能：`skills/spec-plan/SKILL.md`（写独立 Phase）、`skills/spec-maker/SKILL.md#ordinary-package-work`（同包续写规格切片）、`skills/spec-plan/SKILL.md#首卡纵切`（纵切、判据与首卡回读）、`skills/wh-review/SKILL.md#author-review-dispatch`（spec-maker 规格审与细节审：同源子代理 + 异源 third-review + 阶段合同镜头）、`skills/run-phase/SKILL.md`（第 2–9 步开发，第 8 步同源 + 异源 OCR + 独立测试）、`skills/run-phase/references/parallel-and-cursor.md`（角色与派发回执）、`skills/test-routing-advisor/SKILL.md`（按命中面选测试）、`skills/backend-testing/SKILL.md`、`skills/frontend-testing/SKILL.md`、`skills/fullstack-slice-testing/SKILL.md`（按命中面各取）、`skills/isolated-browser-qa/SKILL.md`（页面验收）、`skills/design-source-readiness/SKILL.md`、`skills/design-source-extraction/SKILL.md`（有设计源时）、`skills/frontend-component-quality/SKILL.md`、`skills/ui-copy-discipline/SKILL.md`（UI 时）、`skills/diagnosing-bugs/SKILL.md`（失败查根因）、`skills/simplicity-guard/SKILL.md`、`skills/review/SKILL.md`（代码 Phase 审镜头，与 simplicity-guard 同一冻结 packet 一次完成）、`skills/stage-reflection/SKILL.md`（单元复盘）、`skills/material-writing/SKILL.md`（证据与复盘落稿）、`skills/decision-log/SKILL.md`（在途变更落日志）。

**设计流**由第四步同一 spec-maker 按[共享材料与交卡](../../references/materials.md#spec-work)继续。
同一实例自己写本包规格增量（`spec-delta-<包>.md` 草案），由受托共享稿编写者重读磁盘当前字节、按包序并入共享 `spec.md` 与 `decision-log.md`，主会话给本包需求与验收切片；作者澄清后在第六步写完整 Phase，第七步按[双路审查](../../references/review.md#unit-review)做 spec-maker 规格单元审：自派同源子代理与异源 third-review，unit=spec-maker，镜头取 `skills/wh-review/stage-skill-plan.json` 的 detail 轨与 `skills/wh-review/contracts/phase.md`（spec-maker 单元分支），不用一路顶替另一路。
整包规格与 Phase 收敛后、交卡前，再由主会话按 wh-review 同源 + 异源的 detail 轨做一次细节审（同源子代理与异源 third-review 同批、互不继承结论）；缺一路不交卡、不取确认。
缺任一路原件、本版规格切片或当前冷读回填，不交卡、不派开发。
按 `skills/unit-kernel/templates/cold-read.md` 回填同源审者读的卡、身份、未参与写作、轮次，按 1.–6. 逐答六问，齐才写「六问全答出」，引同一原件，不再派一次冷读。
收敛清单的「当前冷读」回填 `<ref>` 必须指向整份冷读原件，写文件路径不带节锚。
原始外源 JSON 留 `quality/reviews/`，两路原件按 spec-maker 合同交 `<证据根><P#>/<inst>/review/`。
外源不可用记 `unavailable`、负责人和恢复条件，设计单元仍未完成。

**逐卡交接**从编号最小的一张开始。
受托共享稿编写者按包序串行维护纯指针 `phases/index.md` 并保留前包索引行，作者只写本包规格增量草案与一份独立 Phase，附审查记录、索引行数据、日志数据与首卡回读。
主会话按[展示前检查](../../references/materials.md#display)过门，在聊天中展示[人话方案卡](../../references/context.md#package-answer)，按[确认前比对](../../references/materials.md#confirm)取本卡真实确认。
一包一交，不等其他包或开发完成。
缺答只停该卡派工。
主会话按 `workflows/build-code/references/phase-roles.md#开发上下文` 为每张 Phase 准备背景、改动、不做、验收、回报要求、`host_gate_ref` 和原答。
确认后，依赖和写集允许就立即派一个 `skills/run-phase/SKILL.md` 执行者。
派发者按 `skills/run-phase/references/parallel-and-cursor.md` 保留角色和实际派发回执。
此处 `ctx.stage=build-code` 只标识开发上下文，本路线仍归 make-decision。
开发最多同时 3 个 Phase，审后提交一张再补一张就绪卡，不强行并行。
按内核 R2 只并行不相交写集，含测试和生成物，后写者重读当前字节。
在途材料变更由提交人通知执行者重读规格和卡，身份、写集、回执或确认不再匹配即停该路径。

**实施流**由每个 run-phase 执行者先过[首写检查](../../references/materials.md#small-write)再改业务文件。
本路线仍在 make-decision 内交付，不另跑 build-code 阶段；但每个 Phase 必须在实施前经 `stage-runtime run --action=execute --stage=build-code`（输入 `{"phase_progress":{"phase_id":"<P#>","task_id":"<T###>"}}`）写入本 Phase 自己的 `build-code` 游标行，并在记录本 Phase 审查前保持该行在 `facts.jsonl` 可读，否则审查落行以 `REVIEW_PHASE_ROW_MISSING` 拒绝。
跑目标测试，保实际命令、cwd、退出码和原始回执。
按原方法第八步自派独立代码审查和测试，主会话不代派：先收独立测试回报，再派一个独立同源审查者（同一冻结 packet 读 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md`）与异源 OCR（按当前 stage 全源并行）；三件缺一记本 Phase 未完成。
每个 Phase 都按这条做 run-phase 代码审；普通与小改动取消整树终末代码审查（review_scope=terminal）与 build-code 对外 stage-handoff。跨包需求绑定到最后一个真实消费者 Phase，由该 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验，缺一记未完成；严重发现（`accepted_risk`）必须绑定该 finding 的真实用户决定，`needs_human` 不得关闭。
`git diff --name-only` 与声明逐路径核对，结合首写前后状态覆盖未跟踪路径。
越界停该路径，点名路径、原因和影响，新增范围回用户。
失败保原件，按 diagnosing-bugs 查原意、实现与接线，修复后仅定向复验受影响面，不因修 bug 重启同一 Phase 整轮审查，未解失败暂停物理交付。
确需接受剩余风险时须用户明示具体风险与责任人，不能写成测试通过。

**汇合**由原执行者收齐每条验收的独立 `verdict.md`、`acceptance/index.json` 对应行及 `quality/reviews/<P#>-disposition.md` 四态处置。
判者不能参与写卡或实现，证据形状按 run-phase「证据：放哪、叫什么、证明什么」。
缺设计回原作者，缺审查测试回派发它们的执行者，缺真实确认回主会话。
全部卡交付与证据齐才离开本步。

### 6. <a id="step-reflect-and-handoff"></a>`reflect-and-handoff` — 一致性核对与反思收口

本步技能：`skills/spec-analyze/SKILL.md`（只读一致性核对）、`skills/stage-reflection/SKILL.md`（阶段事实与单元复盘）、`skills/stage-handoff/SKILL.md`（交接发布与独立读回）、`skills/norm-sync/SKILL.md`（专业规则确有变化时）、`skills/material-writing/SKILL.md`（验收结论与交接落稿）、`skills/decision-log/SKILL.md`（收口读回路线与原答）、`skills/talk-with-zhipeng/SKILL.md`（缺项需用户决定时）。

验收者重读级别与路线，按实际实现、逐条原件、审查和目标测试做只读一致性核对。
按[阶段事实与交接](../../references/step-reader.md#finish)交实际验收结论、改进或无发现依据、真实成本和可独立读回的交接。
缺项回各提供者，不用局部材料代验收，不在本步做 Git 操作。
收口读回同一状态：用当前任务身份与显式 `--stage=make-decision` 读公开 status 的 `current_close`（`route_state` 与 `domains.stage_quality`），按既有读回写出三态、项表逐项结果、质量摘要（只取 `domains.stage_quality`）、动作与缺口；动作按 P1 实际字段带执行主体、对象、来源、恢复条件，缺字段显示 unknown + owner，等待/未知不显示为可执行；缺口带 source_refs、影响、owner、恢复条件与红交付信号。同任务同阶段只是必要条件，是否同源以 `STATUS_STAGE_CONFLICT` 缺口为准；`stage_source` 只显示来源、不单独自证，出现冲突不判完成。审查与测试分列按 `route_state` 项 L-02/L-03/C-01/C-02 分列；应有项缺失写 unavailable/incomplete/unknown 与 owner，不冒 not_applicable；规划路线按 P1 规划项表标 not_applicable（无 L-02/L-03/C-01/C-02）并引 `spec.md#规划项表routeplanning`（P1 规划项表）。旧顶层 `quality`/`quality_status` 与旧标签原值保留，只在只读历史/兼容块显示，不当当前输入。无页路线沿公开 CLI 与 `stage-handoff` 读回，不新增页面；已有页面按原发布命令由原发布者刷新页面。缺件把 owner、恢复条件与下一步写进现有交接/读回，不写完成；本步只读回公开状态，不新增步骤、角色、机器门或页面。读回结构（字段清单）：`route_state.state/route/subroute/stage/stage_source/source_refs`；`items[].id/title/result/coverage/source_refs/gaps/action`；`actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps`；`gaps[].code/message/owner/recovery_condition/source_refs`；`domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`。动作执行主体/对象/来源/恢复条件逐项显示；缺口逐项显示 source_refs/影响/owner/恢复条件；审查与测试分列各带 result/owner/gaps/source_refs。

### 7. <a id="step-closeout"></a>`closeout` — 物理交付

本步技能：`skills/stage-close/SKILL.md`（逐项授权与真实范围）、`skills/resolving-merge-conflicts/SKILL.md`（出现真实冲突才取）、`skills/talk-with-zhipeng/SKILL.md`（归档与清理前取一次真实确认）、`skills/decision-log/SKILL.md`（读回级别、规格与确认）。

主会话读回级别、当前规格、已确认卡、目标测试、末 Phase 集成首验与各 Phase 独立结论和反思交接，不发布 build-code 对外 stage-handoff，也不要求 terminal 报告。
未处置失败或越界回原执行者。
按 `skills/stage-close/SKILL.md` 核真实授权、范围、分支和 HEAD，从当前规格组织 PR 正文。
只在授权内提交、推送、发 PR 和合并，冲突才取 resolving-merge-conflicts。
最终归档与清理前按第六、七节展示实际范围并取一次真实确认。
未授权动作不做，失败与未执行逐项报告，保留既有工作区和受保护字节。
沿用第 6 步同一收口读回：步骤 7 用当前任务身份与显式 `--stage=make-decision` 读公开 status 的 `current_close`（`route_state`、`domains.stage_quality`）交接三态、质量摘要、项表逐项结果、动作、缺口与审查/测试分列；同源以 `STATUS_STAGE_CONFLICT` 为准，旧顶层只作只读历史/兼容；无页路线沿公开 CLI 与 `stage-handoff`，已有页面按原发布命令由原发布者刷新页面；缺件带 owner、恢复条件与下一步；不新增步骤、角色、机器门或页面。
