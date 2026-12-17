---
name: build-code
description: 按当前 Phase 合同组织实施、独立审测和修复，逐项交回验收结论、原件与未完成范围。
version: 2.3.0
---

# Build Code

按当前任务已确认的方向和授权，选出依赖已满足的 Phase，交开发者执行。
普通与小改动由 make-decision 直接交入，走到末 Phase 集成首验与终末收口；复杂路线不再作为新任务入口，历史终末原件只读。
主会话收结论、限制与原件指针，安排修复、用户选择与交接。
质量结论只取独立来源，沿途缺口留在验收分母里。

## 内核接线

- 入口版本：v1.4.0（`skills/unit-kernel/SKILL.md`）
- 消费条款：执行流水线，第 3 步写权归内核 R2，第 8 步审查周期与实例预算见内核 R1、分工归 R8，第 9 步处置归 R5，发卡归 R9，阶段范围归 R11。
- 阶段输出：真实改动、验收与审查原件、发现处置、最终报告。
- 冲突回报：以内核为准，缺条或条号不符报内核 owner。
- 升版顺序：先升内核版本，再同批改四处接线并核同版与条号。
- 阶段口径四项：派谁、按什么走、什么情况停、阶段末怎么收。

签署分工只读 `skills/unit-kernel/SKILL.md#谁写谁判谁签`。
历史说明见 [N-045](references/n045-history.md)。

## 当前步怎么执行？

步骤身份、顺序与交付依据取 [steps.json](steps.json)。
每步由当步执行者取卡，主会话不替第 2–9 步预读技能。
执行者按[本步读取和回执](references/phase-roles.md#本步读取和回执)用 `--card` 定位方法，沿 verify 捕获 `--read-step-skill` 的当前小节。
交回结论、限制、本次 `receipt_ref` 和原件位置。
读取不证明完成，独立判者按本步声明读回实际原件。
缺证据或显式跳过时保留缺口、负责人和恢复条件，不能用目录、旧回执或状态行代替。

<a id="开工预检先跑通一次真实业务"></a>
## 开工预检：派首个 Phase 前先跑通一次真实业务

派发者整阶段只做一次[保存、缺件停派、恢复和独立接收](references/phase-roles.md#预检)。
保存、缺件拒绝、恢复或接收缺原件时，停首派和权限、并行、自动触发扩张，保留真实失败。
恢复后把原件指针交开发者，观察先读方法再改动。

<a id="task-graph-与-context-pointers"></a>
## Task graph 与 context pointers

从当前决策、spec、索引指向的物理 Phase 和任务事实选择下一 Task。
只取依赖已满足的任务，生产者先于消费者，同一交付的连续动作留在一张 Task 卡。
游标只供定位，接续按上游 make-decision 的 `skills/stage-handoff/SKILL.md` 交接与本阶段任务事实回读材料、证据和未完事项。
同任务沿原授权，缺件或错任务先说明，旧对象只读。

主会话先为索引内**每个 Phase**分别设计[开发上下文](references/phase-roles.md#开发上下文)，不从大纲或全局 spec 猜本包方案。
把会话原答、逐条需求与意图、调研和物理 Phase 关联起来，交一份 Phase packet，写清目标、边界、输入引用与可检查结果。
派发前更新当前基线、上游提交和真实依赖，按同一原件续接，不能把尚未落地的上游计划说成事实。

## <a id="six-class-dispatch"></a>六类派发口径

派发前按[主会话](references/skill-routes.md#organize)、[上游材料](references/skill-routes.md#design)、[开发和测试](references/skill-routes.md#develop)、[审查](references/skill-routes.md#review)、[界面](references/skill-routes.md#ui)、[交接](references/skill-routes.md#finish)选出本步直接和间接依赖。
只把相关方法、输入和交件要求随任务书传给实际使用者，二级角色同样执行。


- **派几个**　每个 Phase 只派一个开发子代理，亲自读并执行 `skills/run-phase/SKILL.md` 第 2–9 步，实施、修复和交付由同一人负责。
- **什么时候派**　第 1 步入口成功且就绪原件读回后，实施前。
- **能不能并行**　最多同时开发 3 个 Phase，含正在审测、修复和待提交的 Phase。
  依赖已清、写集不相交、不会读到彼此未定的输入且资源隔离才并行，按内核 R2 和[协作与写入权](references/phase-roles.md#协作与写入权)核对。
  一个 Phase 完成审后提交，主会话读回提交与交付结果，立即按当前依赖补一个就绪 Phase。
  就绪通知、审测结束或游标前移都不释放名额，无独立工作就串行。
- **上下文谁准备**　主会话按 [Task graph](#task-graph-与-context-pointers) 逐份交背景、改动、不做、验收与回报约定。
  开发者开工先按本轮 brief 的 origin 读所属包原需、意图翻译表、实际方案与当前代码。
- **审查谁触发**　开发者就绪后按下方第 3 项自派二级审查与测试，原件直回开发者，主会话只收原件路径与六项摘要。
- **谁向用户提问**　能查的由执行者先查，只把确需用户决定的歧义交主会话。
  主会话按内核 R3 汇总去重，用 `skills/talk-with-zhipeng/SKILL.md` 和提问工具同批问清，原答回各自原执行上下文，其他安全工作继续。

### Phase 三角色与七步顺序

每个 Phase 的基本分工为 1 开发、1 审查、1 测试。
开发是唯一 writer，独立审查者与独立测试者不改代码、测试或材料。
三项是职责，实际专业上下文按内核 R1 和[分级与材料](references/same-source-axis.md#分级与材料)分派。
低风险不免审测，缺角色在契约头写本应由谁做、原因、谁补及未成立的验收。

**主会话给什么、执行子代理怎么开工（本阶段可执行正文）**：主会话给执行子代理 Phase 卡（含写集、声明测试面、AC 与 `gate_cmd`）、上下文指针、开工就绪表与当前材料，只发 brief 与原件路径。执行子代理开工先读所属包需求与意图翻译表，再按第 1 步读当前 spec/Phase 与写集。它自派二级：独立审查者一个、独立测试者一个；开发不兼审、测试不判 findings。产物落 `quality/reviews/`、`quality/tests/` 与 `quality/evidence/build-code/<P#>/`；回传固定六项直接回执行者。

1. 主会话备好 [Phase packet](references/phase-roles.md#开发上下文)，按就绪结果只派开发者。
2. 开发按[写集与规则](references/phase-roles.md#写集与规则)查原意和真实调用，实施、跑目标测试并自查，明确通知实现就绪。
3. 执行者自派审查与测试，不得早于实现就绪并明确通知；先派独立测试，测试回件明确回报后再派独立审查，首次派发不等待审查或第9步完成。
4. 普通 finding 回原开发查因修复，同一测试者只复测受影响面，受影响方重新明确回报。
5. 开发在两方明确回报后，最后确认无待改项，再通知主会话。
6. 主会话只核四项，无 open finding、无未解释测试失败、Phase Done、AC 齐。
7. 需改 AC 或方向、用户独占阻塞资源、必须人承担严重风险时，只停相关路径交主会话。

每个 Phase 只进一个审查周期，普通 bug 修复不重新派审、不换人重审，不为追空 findings 再发外源。
只有内核 R1 允许的阻塞问题才由原首审者一次定向复验，限未闭问题与实际影响。
两方回报须在开发最后确认之前汇合。
审查回报列 finding 与未解决项，测试回报列命令、退出码、失败归因与覆盖限制。
回传固定六项直接回执行者，产物落 `quality/reviews/`、`quality/tests/` 与 `quality/evidence/build-code/<P#>/`。
未回报、仍有问题或复验未完不提交，实现就绪不能当开发完成。
四项成立由开发者每轮审后一次提交，最终提交等末 Phase 集成首验、`AC-BOUND-001/002` 最终字节首验与修复结束。
迟到有效 finding 回同一 Phase、同一开发子代理查因修复，按受影响范围复测、补提交，不重开审查周期。
原会话不可用先披露并重核影响，保原失败与作者身份。

<a id="phase-delivery-done"></a>
### Phase 交付完成（不是测试通过）

Phase Done 同时要求代码面与交付面成立，代码面按本 Phase 承接 AC 与声明测试面、独立审查判。
同一审查者按[交付四项](references/phase-roles.md#交付四项)在同一 verdict 判 `delivery_surface`。
缺一项记 `needs_revision`，回原开发修，stage 事实回 make-decision 写主，缺口未闭不交依赖它的后续 Phase。
缺上游 facts 只登记缺口与 owner，照常开工。
带缺口交付在契约头和 Done 列明影响、owner 与恢复条件，保留 unavailable/incomplete。

## 长任务怎么控制？

沿已确认执行策略，执行者在长命令、等待、阻塞或并行测试前读[检查点与恢复条件](references/long-task.md#长任务怎么控制)。
只等事件通知，等待期间不写共享资源。
同一失败第二次出现或一轮没有新事实，停重复动作，按 `AGENTS.md#卡住与升级` 三检查与四类分诊换路继续。
审查 provider/broker 单独沿 wh-review 的等待与失败规则。

## 方法

1. <a id="step-read-current-task-documents"></a>主会话核认证工作区、分支、真实 HEAD、当前任务和授权，按[预检](#开工预检先跑通一次真实业务)与[就绪入口](references/phase-roles.md#就绪入口)决定派发。
   主会话按[开发上下文](references/phase-roles.md#开发上下文)给每个 Phase 备齐本轮 brief，按[派发规则](#six-class-dispatch)检查容量与并行条件。
   有稿先取 `status:begin`，用 `node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=<项目> --task=<任务> --task-path=<任务库>`。
   再用 `node skills/design-source-extraction/scripts/check-judgment.mjs --input <judgment.md>`，非零、等待确认或不允许施工即拒绝施工。
   UI 任务依[设计判断](references/ui.md#设计判断)使用已批准原型与设计基准，非 UI 跳过。
   开发者选实现与测试路线前按[写集与规则](references/phase-roles.md#写集与规则)核保护范围，用 `rule-tables.mjs init --root` 后按 `lookup --domain` 取行，`no_registered_rule` 记缺口，交 `version-anchors.md`。
2. <a id="step-write-red-tests"></a>`skills/run-phase/SKILL.md#step-write-red-tests` 先核本轮上下文和意图，交目标真 RED、冻结输入和原失败。
3. <a id="step-implement-change"></a>`skills/run-phase/SKILL.md#step-implement-change` 按[写集与规则](references/phase-roles.md#写集与规则)修最早偏离处，交上下游影响、退役处置与公开入口演示。
4. <a id="step-inspect-and-route-actual-tests"></a>`skills/run-phase/SKILL.md#step-inspect-and-route-actual-tests` 交实际差异、声明测试面和选路依据。
5. <a id="step-run-tests"></a>`skills/run-phase/SKILL.md#step-run-tests` 交实跑回执、原输出与未跑面，本 Phase 只多一份清单。
6. <a id="step-inspect-acceptance-and-ui"></a>`skills/run-phase/SKILL.md#step-inspect-acceptance-and-ui` 交逐条功能验收及适用 UI 证据。
7. <a id="step-scan-diff"></a>`skills/run-phase/SKILL.md#step-scan-diff` 交整体差异与边界，浏览器可见面冻结前必须做[页面审计](references/ui.md#页面审计)，缺能力记 unavailable，无适用面具名记 N/A。
   UI 任务另复核第 6 步对照结论并交组件沉淀记录，非 UI 跳过。
8. <a id="step-review-change"></a>`skills/run-phase/SKILL.md#step-review-change` 开发者按[审测分工](#phase-三角色与七步顺序)和[审查入口](references/same-source-axis.md#分级与材料)交独立结论、交付面与各路原件，最后真实消费者 Phase 按[终末承接](#最后-phase终末承接)做集成首验与 `AC-BOUND-001/002` 最终字节首验。
9. <a id="step-analyze-review-findings"></a>`skills/run-phase/SKILL.md#step-analyze-review-findings` 只消费本段真 RED、演示、写入与读回，不重复实现。
   修复沿[原审查周期](#phase-三角色与七步顺序)，保留原发现和受影响项的复测，不因修 bug 重派审查。
   开发者按内核 R5 存逐条处置，`accepted_risk` 必须有绑定该 finding 的真实用户决定，`needs_human` 不得关闭。
   在 Done 写本 Phase 自带判据小结，逐 AC 列编号、8 值档位和具名原件，不替别的 Phase 补签。
   审后提交前按[交付四项](references/phase-roles.md#交付四项)核同一 verdict 并执行 norm-sync，push/merge/归档/删除归 stage-close。
10. <a id="step-run-final-aggregate-and-ac-trace"></a>独立执行者按[终末九段](references/terminal-detail.md#最后-phase终末承接)最终聚合各 Phase 结论，并在最后真实消费者 Phase 对真实组合结果做集成首验与 `AC-BOUND-001/002` 最终字节首验，不跑整树终末代码审查；完整端到端串演只复核已有首判、补未闭环 case。
    判断不了影响面时取最小可证伪集合，按决策日志「根因与影响面」给未知影响面记具名缺口。
    全局重跑仅在改动对象是流程本身且局部无法证明时执行一次，事先说明范围与理由。
    末段捕获 `node tools/cli/run-checks.mjs --task-path <当前认证任务根>`，读 stdout 的 `missing_steps` 和环 1–9，环 10 在关闭前记 skipped。
11. <a id="step-stage-end-spec-analyze"></a>独立判者按 `skills/spec-analyze/SKILL.md` 的真实效果回读和意图链核对，消费原始需求全文、材料、实际 diff、测试与质量原件。
    复用[终末九段](references/terminal-detail.md#最后-phase终末承接)第 2 段同版判定，逐环交成立、部分成立或不成立及缺口。
    实施问题回原开发，计划或方向问题回原作者，缺件标明未执行、不可用或未知。
12. <a id="step-closeout"></a>主会话按[终末承接](#最后-phase终末承接)取报告和后置结果，按[收口读回](references/terminal-detail.md#收口读回)核步骤、三角色回执与各 Phase 结论聚合，不发布 build-code 对外 stage-handoff。
    整阶段只按 `skills/stage-reflection/SKILL.md` 记一次 `measure-main-agent-cost --record`，首笔带 `--start-ref` 指向真实开工事件。
    第 12 步检查传 `--stage-gate-ref=<全阶段回执>`，多步的读取回执逐步重复传 `--current-read-receipt`。
    逐项列缺口「类别｜真实尝试 ref｜阻塞｜提供者｜恢复条件」，设计、实现、验收标准、资源分列，一项多类拆行，无项说明依据。
    人读结论用达成、未达成并列下一步、退役并引退出决定。

## OCR 能力与缺省记录

各 Phase 与最后真实消费者 Phase 的主审按同一具名风险事实调用 `reviewTierFor` 选择独立子代理或外部 OCR，用 `assertReviewTierRecord` 核原记录；历史复杂路线的终末整卡审查也曾按同一具名风险事实选执行者，现仅只读兼容。
开发者按[分级与材料](references/same-source-axis.md#分级与材料)同批发全部启用外源，低风险也发，同对象同版已有 OCR 不重发。
`ocr --version` 报 ENOENT 或版本低于 1.12.9 记 unavailable/unknown，不换执行者，保留检测输出与原始失败，版本检测其它错误不推断未安装。
保留各路真实 `provider_results`；同源审查者独立执行，与 OCR 可用性无关。

## 同源补充轴

每个 Phase 由一位独立同源审查者按[同包镜头](references/same-source-axis.md#分栏)只读判断，在同一冻结 packet 中一次读 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md`，同时判 Standards、Spec、正确性、生命周期、安全、真实消费者、测试强度与 P0–P3 最小路径，返回唯一 `{ "findings": [...] }` JSON；不再派 Standards/Spec 两个执行者分栏，也不再派 architect-code-review 补充轴（其仅供显式诊断与历史结果解读）。
开发者以认证 `appendRecord` 保存唯一原件，主会话只收摘要和 evidence 指针。
该同源结果与 OCR 并排，不合并、不重排名、不选跨轴赢家。
`same_source_degraded` 不计异源 quorum，不替代 OCR，不覆盖 OCR identity 或 review_result_ref。
单读同源结果时 `review_origin` 标同源，`review_result_ref` 的值为 `null` 并写 reason。
失败、取消、迟到发现分别保留，空 findings 不冒成功。

## 驾驶舱刷新

各 Phase 完成时当场按 `skills/stage-reflection/SKILL.md` 留复盘，单元总结卡由主会话按内核 R9（P5/T009）原样发出。
norm-sync 和审后提交后，主会话按 `skills/answer-as-page/SKILL.md` 传任务根和真实报告触发 `phase-closed`。
最后 Phase 结束用 `build-code-ended`，关闭后用 `stage-closed` 按真实结果更新环 10 与页面、侧车。
未到时点或自动打开失败照实记原因与 owner，页面不改 facts。

## 最后 Phase：终末承接

普通与小改动按[终末九段](references/terminal-detail.md#最后-phase终末承接)聚合各 Phase 覆盖与处置，由绑定跨包 AC 的最后真实消费者 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验，不再跑整树终末代码审查（`review_scope=terminal`）。
复杂路线不再作为新任务入口；历史复杂终末身份 `build-code/terminal`、`subject_kind=worktree`、`phase_id=null` 及原件只读兼容。
spec-analyze 只聚合各 Phase 结论，交付面缺失回原 Phase 与原审查者。
主会话读回唯一 final-report（经认证 `task.appendRecord` 保存一个不可变普通 final-report 原件）及独立判定；make-decision 路线与只读历史复杂任务的 stage-handoff 仍归 caller，build-code 收口不发布对外 stage-handoff。
第 8 段报告与第 9 段反思收口后，沿报告实际 ref 和 sha256 加载并执行 `skills/stage-close/SKILL.md` 全部七节。
close 只发布，只读核代码图与文档图已在该 Phase 提交，不跑图、不写回执、不新增付费抽取，缺件回原作者。
逐动作按 `runtime/interface/git-authorize.mjs` 核真实授权与分支 HEAD。
归档、删除、清理或合并隐含删除前取得一次最终范围确认，重入复用实际结果，不重复交付，不新建第二套关闭流程。

### 测试充分性与检查可信度

独立测试者按[验收对象](references/acceptance.md#验收对象)运行 `tools/cli/check-acceptance-object.mjs`，消费 `skills/spec-specify/templates/spec-template.md` 的 `checkAcceptanceObject`。
错在范围修，检查错时修检查本身或收窄其范围，不绕过检查、不在上下游加豁免。
通过太易时先查观察方法：核断言、替身与夹具是否真能失败，再动实现。
检查可信度的三值结论分为已验证/未验证/无法判断，不把未知写成通过。
同一修正复发时，把教训落为具名检查，先在有源真实历史错误上失败，再验证当前修复。

### 终末独立原件的保存与公共 status 消费

报告就绪后由全新独立上下文按[终末判定](references/acceptance.md#终末判定)核实各面，调用方只绑定原件并读回 status。

## PR 描述方法

本阶段不生成交付说明，只备 Evidence 与真实 diff 事实，真正执行关闭的阶段按 `skills/stage-close/SKILL.md` 第 4 节写交付说明与 PR 正文。
