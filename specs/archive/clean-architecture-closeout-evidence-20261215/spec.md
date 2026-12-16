# 功能规格：T008 完成与审查证据

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」与 `skills/spec-specify/SKILL.md` 是本文件唯一标准；本文件只说明自己的例外。
> 例外：`## 实现设计（全局权威）` 与四个小节名是逐字读取的，保留原词；Appendix A 是全部 AC 的唯一验收面，别处只给编号、标题与指针。
> 验收标准与档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 本文件由 P1/P2/P3 已定稿的 `spec-delta` 合并：只做包前缀编号、AC 归位、导航与形状合并；不改决定、不改 Phase、不改 `spec-delta`、不改审查原件。

本阶段目标：普通路线交已确认的规格、独立 Phase 与纯指针索引；本文件是实施前的唯一共享规格，实施、测试、提交与物理交付交 build-code。

本文件承载产品行为与全局实现设计，Phase 文件只写各包差异，索引只存指针。
引用 `decision-log.md`、T008 任务卡与原始需求展示时给指针，不在本文件重写第二份产品目标。

## 这是什么，给谁用？

给 completion/收口读面的调用者、审查与测试的执行者与消费者、页面/路线/交接读者一份从当次原件重算的完成、缺口、下一步，以及各走各的判词；读完要能定位用户目标、场景、来源与唯一验收判据。

- **功能名**：T008 完成与审查证据。
- **来源**：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md`；`specs/clean-architecture-closeout-evidence-20261215/decision-log.md`；v3 意图展示 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md`（文件字节 sha256 `2094fc24cdf02cd1be3c257de28b08fe139f8589e5a1fcf8af50ec16e3c76178`；正文展示 sha `3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5`）；拆包展示 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md`（文件字节 sha256 `162ea5a460c3be218b1a55bcf5fc0848ff8400d026eb94abcb988beee0562e91`）；逐需求表 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md`（sha256 `1ae71ae19be4ae42cbaf95859127acad5c53e5a9a12ffacd002e1e2efa96a1d0`）。
- **状态**：规格合并稿（2026-12-15，G-04/G-05/G-06 补齐并同步用户 011 后的修订）；依据三包已定稿的 `spec-delta`、Phase、2026-12-15 detail/whole 审回件与用户 011。本稿已按审查回件修复，但本轮未重新送审，不宣称 detail/whole 审通过，也不宣称任何 AC 已执行。
- **三条线**：

| 线 | 给谁用 | 交出什么 | FR / AC | Phase |
| --- | --- | --- | --- | --- |
| P1 完成与收口读面 | status/closeout 调用者、独立验收者、T009/T010、P3 | 公开 `status` 的 `current_close`：规划/轻档/复杂适用项表的逐项结果、缺口、`route_state` 与具名动作 | `FR-STATUS-001`–`008` / `AC-STATUS-001`–`006` | `phases/P1-completion-read-surface.md` |
| P2 审查与测试边界 | `wh-review`、`run-phase`、`build-code`、P3、T009 | 审查材料语义、流程顺序、只 findings 与合同测试；旧记录仍可读 | `FR-RTB-001`–`004` / `AC-RTB-001`–`004` | `phases/P2-review-test-boundary.md` |
| P3 页面、三条路线与交接 | 页面/路线/handoff 读者、用户、T009/T010 | 已有页面、三条 make-decision 路线与 `stage-handoff` 消费同一 `current_close`；审查/测试分列 | `FR-DISP-001`–`005` / `AC-DISP-001`–`005` | `phases/P3-page-routes-handoff.md` |

本文件不新增页面、第二完成账、公共命令、持久 schema、CI、角色或审查轮次；旧字段、旧记录、旧来源继续读。

## 一页看懂：谁要什么结果，怎么算通过？

用户、接手人和收口人从正常入口看到同一份真实材料：规划、轻档、复杂各自适用的逐项完成与缺口；审查与测试各走各的判词；已有页面、三条 make-decision 路线与 `stage-handoff` 显示同一状态、动作与缺口。

- **需求 1（完成与收口）**：完成或通过要有真实运行证据；部分完成不算完成；缺证据、错版本、补录或跳过都显示为缺口或阻塞，不预留不完成出口。
- **需求 2（审查与测试边界）**：文档/方案审不读测试结果；build-code 每 Phase 先独立测试后代码审，代码审可读结果与 diff 但不签验收；终末保持 `single_round`。
- **需求 3（状态、页面、路线与交接）**：用户看到的进度、完成状态和下一步与真实材料一致；页面、路线、交接消费同一状态，审查与测试分列显示。
- **需求 4（运行证据与并发）**：结论对应的运行证据可回放；当时有没有并发干扰可说明；答不出就留未覆盖。
- **需求 5（根因交 T010）**：根因写进规范而不是只留在会话；T008 只交可打开的缺口、影响、owner 与恢复条件，规范落点与下轮实际读取归 T010。
- **需求 6（审查回放）**：审查、测试、可执行检查各回放各自该拦住的失败，A/B/C 不互相替代。
- **最大影响面**：公开 status 输出与物理交付/质量读面；审查材料入口、流程顺序与记录；已有页面、三条 make-decision 路线与 `stage-handoff`。
- **验收信号**：Appendix A 的 15 条 AC — `AC-STATUS-001`–`006`、`AC-RTB-001`–`004`、`AC-DISP-001`–`005`。
- **非目标**：不新增第二完成账、公共命令、持久 schema、CI 门、第二控制面、页面、数据源、发布者、角色或审查轮次；不改审查与测试的判词边界来产生行为通过；不替 T002/T007/T009/T010 补签。

## 为什么做，给谁用？

现状公开 `status` 只给材料就绪、质量词和原始 facts；它不消费 `readDeliveryClaims`、`readCloseoutConsumers`、物理投影。规划、轻档没有落到既有 reader 的项表，用户看不到逐项缺口与下一步。页面、三条 make-decision 路线和 `stage-handoff` 也各读各的。另一条线上，审查、测试与可执行检查混在一起：文档/方案审被要求看运行结果，build-code 代码审的三字段被当成结果材料，Phase 测试与代码审可以并行，机械规则靠审查者人看。

### 原始需求与来源

本任务原始需求 6 项：需求 4、需求 8、需求 19、报告第 19 问、报告第 20 问、审查回放；另继承 5 项原始 decision-log 落点：L297 验收锚、L348 边界、L313–314/L539 依赖、L369 并发背景延后项、L637+PRD L81 的 T009/T010 接口。完整意图与原文见 v3 展示与 `decision-log.md` 的「2. 需求与确认」。

| 编号 | 原义（摘要） | 来源 | 落到哪个包 |
| --- | --- | --- | --- |
| 需求 1 | 需求 4：完成/通过要有真实运行证据；部分完成不算完成；设计写怎么用，不预留不完成出口 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L100-L105` | P1 |
| 需求 2 | 需求 8：审查与测试分开；文档/方案审不读测试结果；build-code 每 Phase 先测试后代码审，代码审可读结果/diff 但不签验收 | 同文件 `#L128-L133` + 用户 2026-12-15 纠正 | P2、P3 显示面 |
| 需求 3 | 需求 19：用户看到的进度、完成状态和下一步与真实材料一致 | 同文件 `#L205-L210` | P1/P3 |
| 需求 4 | 第 19 问：运行证据可回放、并发干扰可说明 | 《规划缺口报告》L681；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L58` | P2 |
| 需求 5 | 第 20 问：根因写进规范，不只留会话 | 同展示 `#L74`；《规划缺口报告》L682 | P3（T010 承接规范落点） |
| 需求 6 | 审查回放：审查、测试、可执行检查各回放各自该拦住的失败 | 同展示 `#L90`；`decision-log.md#L633` | P2 |

### P1 完成与收口读面：为什么现在做

公开 `status` 只给材料就绪、质量词与原始 facts。用户在交付前、接手前或下一轮开工时，不必靠翻文件或听转述。同一入口按规划、轻档、复杂各自适用的既有 reader 项表给出逐项结果、缺口和可执行动作；P1 不新造完成判法。读面不写状态、不另建完成账、不把审查结论或退出码当行为通过。

这条要求把规划、轻档、复杂各自适用的既有 reader 接到同一读面。规划只判约定规划行为；轻档只判适用交付；复杂保持现有终末原件与物理投影。项 ID、既有 reader/字段/ref、结果条件与 FR/AC 见「做成什么样」的三张项表；T003/T004 的 oracle 就是这些表加既有 reader 字段/ref，不另写判法。缺 T002 合同或 T007 真实规划级供件时保持 unknown/uncovered 并写 owner。

用户与接手人从 status 看到的必须与真实材料一致。动作要能回答谁做、对什么做、依据哪份原件、什么条件恢复。只更新文件或命令退出码不能算完成。证据：`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L297`；`CARD-T008` L13、L47–52、L122。

ADR-0029 把 `deriveCurrentCloseProjection` 定为三域只读投影 owner。它目前只有测试消费者；公开 status 与 close reader 都没有接它。`inspectDeliveryCloseState` 只返回 `.status`，丢弃物理 `next_action`。当前 build-code 行有两份同规则实现。取证字段已有：原生命令回执 `argv/cwd/exit_code/started_at/ended_at/output_ref`（`runtime/interface/run-command.mjs:359-364`）；gate 原件 `head/baseline/material_sha256/environment/workspace`（`runtime/task/delivery-claims.mjs:1104-1143`）；终末 `evidence_refs`（`tools/cli/stage-runtime.mjs:3062-3064`）；验收证据字段 `acceptance_criterion_id/result/refs/snapshot_tree/source_digest/summary/freshness`（`runtime/evidence/acceptance-evidence-validator.mjs:27-36,64-70`）。证据：`docs/adr/0029-current-ac-and-close-state.md:10,37`；`runtime/stage/current-close-projection.mjs:263-300`；`core/task-close.mjs:1009`；`tools/cli/stage-runtime.mjs:1277-1289`；`runtime/task/delivery-claims.mjs:981-988`。

### P2 审查与测试边界：为什么现在做

审查、测试与可执行检查现在混在一起，用户已纠正：

> 审查不应该去看测试结果，这些检查，应该属于可执行的规则，可强制执行的规则应移入 CI/代码检查/测试中。
> wh-review 的目标是检查文档和方案有没有问题，是否可以改进。
> 审查结果和测试结果也是不一样的目的。

（`quality/evidence/decision-log-refs/talk/2026-12-15-003-user-feedback-review-test.md`；同件 004、005 确认边界）

本包只解决一件事：**审查与测试各走各的判词**。文档/方案审不读测试结果；build-code 的 phase 与终末代码审都保留，phase 先完成独立测试再代码审，终末保持 `single_round`；代码审可读实际结果与代码 diff，但只交 findings、不签验收；三字段只装测试声明/验收判据；可强制规则落现有检查与合同测试。

本包现状（本次实读，2026-12-15，HEAD `2c139478`）；下面的现状是合并时的实读快照，实施前须重读当前字节。

| 位置 | 实读现状 | 影响 |
| --- | --- | --- |
| `skills/run-phase/SKILL.md:71,99,259` | 要求同批自派独立审查者与独立测试者，并写明不等一方结束再派另一方。 | 代码审可能在独立测试结果前开始。 |
| `workflows/build-code/SKILL.md:83` | 「执行者自派审查与测试，两者可并行」。 | 顺序没有写进 build-code 方法。 |
| `workflows/build-code/steps.json:129,210` | 第 5 步 observable 写「审查与独立测试……可并行」；第 8 步写「同批自派独立测试」。 | 步骤投影与流程持续传旧口径。 |
| `skills/run-phase/references/roles.md:6-7` | 角色表写审查与测试同批、审查者读「实际执行原件」。 | 字段与结果通道含混。 |
| `skills/run-phase/references/parallel-and-cursor.md:14` | 写「同批派 review 与 test」。 | 派发说明继续并行。 |
| `runtime/review/stage-materials.json:373,398,409,626` | build-code phase 必填 `test_evidence`；terminal 必填 `test_context`、可选 `acceptance_evidence`；run-phase unit 必填 `test_evidence`。 | 三字段是审查材料，但未写清只装声明/判据。 |
| `runtime/review/stage-materials.json:389,411` | build-code phase 把 `test_summary` 列在 generated；terminal 把 `final_test_summary` 列在 optional。 | `test_summary` 在仓内无独立生产方（本次检索未见）；不能把它当实际结果通道。 |
| `skills/wh-review/scripts/dispatch-review.mjs:64` | run-phase 代码审必填 `execution_files`；但全仓仅此一处出现该键。 | `execution_files` 没进 `stage-materials` allowlist，入口要求与 allowlist 不一致。 |
| `runtime/review/stage-materials.json:366-416` | build-code phase/terminal 允许的键里有三字段，没有 `execution_files`。 | 代码审要求的结果通道被 allowlist 拒绝，无法声称入口已通。 |
| `skills/wh-review/contracts/build-code-phase.md:87` | 写「审查只读 `test_evidence` 与测试原件」。 | 把声明字段和实际结果混成一份。 |
| `skills/wh-review/contracts/build-code-terminal.md:30` | 写「终末只读各 Phase 测试原件与覆盖限制」。 | 同上，且未区分声明与执行原件。 |
| `skills/wh-review/SKILL.md:39`、`references/review-points.md:48` | 代码审材料列 `test_evidence`、相关测试、执行原件。 | 无字段语义；没有说只 findings、不签验收。 |
| `runtime/review/review-record-route.mjs:73-84` | `providerCoverage` 只归 `material_coverage` 与 provider 终态。 | 本包保留；不扩成运行证据/并发读取。 |
| `skills/wh-review/contracts/provider-protocol.md:4,51-59` | 审查是静态建议；provider 唯一语义输出是 findings。 | 本包保留，并补清代码审读结果作上下文不签验收。 |
| `quality/evidence/research/2026-12-15-004-review-test-flow-placement.md#L100-L115` | 记录 `execution_files` 与 stage-materials allowlist 未统一、`test_summary` 无独立生产方。 | 列为具名缺口，不在本包冒完成。 |

### P3 页面、路线与交接读回：为什么现在做

用户已确认的预期方案是：

> 复用现有 status、decision-log 和收口证据，状态只从真实原件派生，页面消费同一个状态和动作，不造第二套进度账；已有页面路线沿现有发布命令更新，无页路线沿 CLI 与 handoff。

（`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L46`；页面范围见 `quality/evidence/breakdown/2026-12-15-direction-review-disposition.md#F8` 与 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.3`。）

现在页面只在 build-code 有 `terminal_assessment_ref` 时读公开状态，规划、轻档与已有页面看不到同一条状态与下一步；三条 make-decision 路线和 `stage-handoff` 的人读回退也只读材料与任务事实，不能从公开状态读出完成、部分、阻塞与具名动作；审查与测试也没有在显示面分列。

本包只解决一件事：**已有页面、三条 make-decision 路线与 `stage-handoff` 消费同一份公开状态、具名动作与缺口，审查与测试分列显示，缺件给出 owner 与下一步。** 本包不新增数据源、第二进度账、页面、公共命令或质量门。

本包现状（本次实读，2026-12-15，HEAD `2c139478`）；同样只是合并时快照。

| 位置 | 实读现状 | 影响 |
| --- | --- | --- |
| `skills/answer-as-page/scripts/build-page-data.mjs:684-692` | `buildPageData` 仅在存在 build-code 行且该行有 `terminal_assessment_ref` 时调用公开 status；把质量投影归一为内存 `stageStatus`，只带标签、缺口、来源。 | 规划与轻档收口不读公开状态；页面无逐项结果、具名动作与恢复条件。 |
| `skills/answer-as-page/scripts/build-page-data.mjs:711-713` | `pageData` 只在有 `stageStatus` 时带上它；无终末时保旧 P5 投影。 | 规划已出页路线没有同一条当前状态可显示。 |
| `skills/answer-as-page/templates/overview-template.html:1054-1058` | `stageStatusHtml` 只渲染标签、字符串缺口、来源与终末覆盖限制；头部阶段栏只渲染标签（`:1113`）。 | 不显示动作执行主体、对象、恢复条件，也不分列审查与测试。 |
| `skills/answer-as-page/SKILL.md:99` | 页面合同把公开状态读取限定在「存在当前 build-code 的 `terminal_assessment_ref` 时」。 | 页面要读规划/轻档同一状态，必须先同步这条合同，否则页面与合同互相矛盾。 |
| `workflows/make-decision/flows/planning/SKILL.md:157-171` | 第 10 步要求反思、交接与适用页面刷新，第 11 步交给后续执行者；没有要求从公开状态读同一三态、动作与缺口。 | 规划收口与接手看不到同一当前状态。 |
| `workflows/make-decision/flows/normal/SKILL.md:118-128`、`small/SKILL.md:110-127` | 路线要求独立结论、交接与验收，但没有把公开状态的动作与缺口作为收口读回输入。 | 无页轻档仍只靠材料与 handoff，缺少同一状态读回。 |
| `skills/stage-handoff/SKILL.md:39-53,91-97,166` | 交接从当前材料与任务事实派生四类信息，step 7 要求接手者说清三句；合同明确不作质量门、不新增 facts 字段、写入器、schema 或公共命令。 | 交接的「做到哪、还差什么、下一步等谁」不读公开状态，也不能解释缺件 owner 与恢复条件。 |
| P1 规格与 Phase 已冻结的接口 | `status.current_close` 是唯一当前输入：`current_close.route_state` 给 `route/subroute/stage/stage_source/state/items/gaps/actions/source_refs`；`current_close.domains.stage_quality` 给质量摘要；项表 `L-02/L-03/C-01/C-02` 分别承载测试/验收与审查事实；规划项表 `P-01`–`P-08` 无这两类项；旧顶层 `quality`/`terminal_assessment` 保持旧字段与审查/验收分列。 | P3 只消费同一接口，不再定义第二套判法；旧顶层只作历史/兼容显示。 |
| P2 规格与 Phase 已冻结的边界 | 文档/方案审不读测试结果；代码审只交 findings；测试/验收与审查各留原件；三字段只装声明/判据，实际结果走独立执行通道。 | 显示面必须分列审查与测试，不能把审查空 findings 或测试绿互相替代。 |
| 现有页面与路线测试 | `tests/contract/answer-as-page-skill.test.mjs`、`cockpit-autogen.test.mjs`、`cockpit-event.test.mjs` 固定终末 `stageStatus` 与旧 P5 投影；`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs` 固定路线与交接的既有文字。 | 新显示必须保留旧字段、旧投影与旧文字职责；无法直接改旧断言求绿。 |

P1 与 P2 当前只有规格增量和 Phase 设计；在 `2c139478` 基线上，`current_close` 与 `execution_files` 尚未出现在代码（`grep -c` 均为 0，见 `quality/evidence/build-code/P3/readiness.md`）。本包实施依赖 P1、P2 已实现并冻结的接口。该句是合并时快照，实施前须重读当前代码。

### 功能需求

本包的 FR/AC 中 `PFACT-…`、`SCN-…` 引用保留包内原编号；包前缀与全局映射见 Appendix B（`P1-PFACT-…`、`P2-PFACT-…`、`P3-PFACT-…`，`P2-SCN-…`、`P3-SCN-…`）。FR/AC 编号本身已带域前缀，不另加包前缀。

#### P1 功能需求（FR-STATUS）

- **FR-STATUS-001**：公开 status/收口读面按规划、轻档、复杂三张项表，从当次原件重算逐项结果、缺口和可执行动作；项表只组合既有 reader 字段/ref，不新造完成账或判法；复杂不在 build-code 时保持 complex，不套轻档。来源 `R-01.1`、`R-01.3`、`R-02.1`；`CARD-T008` L13、L33–38、L47–52、L70。
- **FR-STATUS-002**：读面给三态（完成/部分完成/阻塞）与旧件未知态；动作带执行主体、对象、原件引用与恢复条件（或 unknown + owner）；既有授权/确认原件覆盖才可标 allowed，缺失/收窄/读不到标 waiting；不新增授权制度。来源 `R-01.3`、`R-02.1`；`CARD-T008` L52、L122。
- **FR-STATUS-003**：当前 build-code 行只留一份判定；`currentBuildCodeRow` 与 `currentBuildCodeStageRow` 合并或明确退出条件。来源任务 `decision-log.md#L108`；侦察 §4.1。
- **FR-STATUS-004**：物理交付投影接真实消费者；失败步骤与下一步动作由一处产生并暴露；`deriveCurrentCloseProjection` 接 status 或按退出条件处理；物理只读输入 `source_ref/plan_ref/actor` 缺省为 unknown + owner；旧物理字段与六态保持。来源 `R-01.1`、`R-02.1`；ADR-0029；`CARD-T008` L87、L113–122。
- **FR-STATUS-005**：status 只读；旧字段、旧记录、旧路线与旧来源保持可读；不新增公共命令、持久 schema、CI、完成账或第二控制面。来源 `CARD-T008` L22、L104、L150；`R-02.3`。
- **FR-STATUS-006**：读面把审查事实与测试/验收分列；审查通过不能产生完成，测试绿不能冒审查通过；只保留既有分列读点并断言。来源需求 2 用户纠正（`U-05`）；研究 004 §3.3；`CARD-T008` L85–86。
- **FR-STATUS-007**：每项完成的证据能打开并指出身份、位置、时刻与输入输出；维度只取既有字段；缺并发背景或资源域时该项不成立，带 owner 与恢复条件；P1 不要求并发正例、不新增双份制度，并发正例归 T009。来源 `R-01.1`、`R-02.4`；`CARD-T008` L121、L134；决策 L369。
- **FR-STATUS-008**：T002 合同与 T007 真实规划级供件缺失时保持 unknown/uncovered，写 owner 与恢复条件；T009/T010 读取同一项表与红交付失败信号；复杂红交付按既有 claims 缺口码/ref 投影，整链验证归 T009；本包不声称整链通过。来源 `R-02.3`、`R-02.5`；`CARD-T008` L142–145；决策 L313–314、L539、L637；PRD L81。

#### P2 功能需求（FR-RTB）

- **FR-RTB-001**：审查输入边界。

**行为**：文档/方案审（方向、细节、spec-maker、task-maker）不读测试结果，不回答运行证据与并发。
build-code 代码审（phase/terminal，含 run-phase 单元）的 `test_evidence`、`test_context`、`acceptance_evidence` 只装测试声明与验收判据；实际命令结果、原始输出与验收 typed result 留在 `quality/tests/` 与 `quality/evidence/<阶段>/<P>/acceptance/`。
代码审需要读实际结果时，只经独立执行原件通道 `execution_files`：值是单个顶层 `{ref, sha256}`，指向一份由测试/运行 owner 生产的合并实际结果文件（内容含真实命令回执/原始输出/验收结果，不是仅 ref 列表）。不得用数组/嵌套 ref；当前 `resolveMaterialRefs` 只解析顶层 `{ref,sha256}`。
`execution_files` 与 `stage-materials` allowlist 统一、且合同测试证明解析后的实际 bytes 进入 provider packet 后，通道才算成立；不得只凭 allowlist 放行写“已通”。
`execution_files` 是独立第四通道，不是三字段之一；三字段不装实际结果。
通道签核义务=wh-review owner + T008 原写主；用户 011 指定签核角色但未点名具体个人。具体签核人未具名/未签核前通道项只能 `incomplete`，不写通过；不执行需要签核的动作。用户 011 已把 `skills/wh-review/scripts/dispatch-review.mjs` 与 `skills/wh-review/scripts/simple-review-runner.mjs` 加回 P2 写集，但仅可在通道签核要求时用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发；`runtime/review/schemas/stage-materials.schema.json` 仍 DO NOT TOUCH。

**来源**：R-01.2（需求 2）、R-01.4（需求 4）、U-05（用户确认 004）、用户确认 006/011（scripts 写集与签核角色）。
**PFACT/场景/AC**：PFACT-001、PFACT-004；SCN-001、SCN-002、SCN-005；AC-RTB-001。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-RTB-001 行。
**关联**：AC-RTB-001。

**失败**：文档审收到测试结果键；代码审把 `test_evidence`/`test_context` 当结果读；找不到实际结果通道却声称已读；把旧记录里有结果的字段重新写成声明。
**旧读法**：旧审查记录、旧字段、旧来源继续可读；旧归档字节不改；`material_coverage.read` 只表示读到材料，不表示行为通过。本包不退出任何旧读路径；退出重复读的条件=同一消费者已迁接到新入口并证正反/旧件等效；owner=该消费者 owner；不在本包的退出项归 P1/P3/T009 或 T010。

- **FR-RTB-002**：代码审的保留、顺序与输出。

**行为**：build-code 的 phase 代码审与终末代码审都保留；同源 Standards/Spec 两栏与 OCR 异源不换族、不合并排名。
每个 Phase 的独立测试先完成并交回实际结果（可带失败、`unavailable`、`incomplete` 及具名原因），再派代码审；代码审看同一实现冻结点（S0）的 diff 与声明/实际结果。
终末审查保持 `single_round`，不新增测试先行门，不重新派最后 Phase 审查。
代码审可读实际结果与代码 diff，语义输出只交 findings；既有结果卡只作承载 findings 的记录外壳，写既有 `delivery_surface` 槽；不写行为/验收通过，不写运行/并发结论；记录作者不得把 findings 转为验收通过。
行为通过只由测试、验收、status/closeout 与可执行读面产生；普通修复不重派同源/异源审查，阻塞 finding 只在既有 R1 边界内定向复验一次。

**来源**：R-01.2、R-01.6、U-05、`quality/evidence/research/2026-12-15-004-review-test-flow-placement.md` §2.2。
**PFACT/场景/AC**：PFACT-002；SCN-002、SCN-003；AC-RTB-002。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-RTB-002 行。
**关联**：AC-RTB-002。

**失败**：测试未回报就派代码审；终末新增测试先行 gate；取消 OCR 或只留同源；审查结论写成验收通过；用新增测试完成回执或完成账证明顺序。

- **FR-RTB-003**：可强制规则落现有检查。

**行为**：把可判断的边界落现有 `run-checks`、`check-*`、验收 validator 的合同测试与预检消费；不改现有检查器/validator 的行为，不新增命令、门、CI 或第二套记录。若现有检查器必须改行为才能落规则，停该项并记缺口与 owner，不越权修改。
合同测试固定：

- 文档面 allowlist 拒绝 `test_evidence`、`test_context`、`acceptance_evidence`、`execution_files`；
- 代码面接受三字段（只作声明/判据）与 `execution_files`（实际结果通道）；
- 审查记录不含运行/并发新字段，`providerCoverage` 仍只归材料覆盖与 provider 终态；
- 流程文本与 `steps.json` 不再写审查/测试并行；
- 终末 `single_round` 保留；旧记录与旧字段可读。

**来源**：R-02.2、R-02.3、U-05。
**PFACT/场景/AC**：PFACT-001、PFACT-002、PFACT-003；SCN-001、SCN-002、SCN-005；AC-RTB-003。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-RTB-003 行。
**关联**：AC-RTB-003。

**失败**：只改合同文字不做合同测试；把语义判断塞进 `run-checks` 当假 gate；删旧测试断言消音；新增 schema 或 CI；旧记录读不了。

- **FR-RTB-004**：第 19 问归属与 A/B 回放。

**行为**：第 19 问由 build-code 代码审（读实际结果但不签验收）与测试/验收/收口读面回答；文档/方案审不读测试结果、不回答运行证据与并发。
审查记录不扩字段；运行证据与并发窗口留在 `quality/tests/`、acceptance 与收口原件。
A 文档/方案审回放：只指出文档/方案问题，不读测试结果。
B 代码审回放：测试完成后，以 diff 与声明/实际结果找代码问题，只交 findings。
C 测试/验收/status/可执行检查回放：材料齐但没跑、跳过、隐藏输出、改比较对象、只删并发依据，必须拒绝完成或点名未覆盖并保原件；但 C 归 P1 的 status/closeout/executable 检查与 T009 真实运行，列入 P2 的具名下游/缺口，不计入 P2 Done 的 pass 条件。P2 不新造 C 的生产任务。
A/B 原件不互相替代，也不替 C 或 P1/T009 作结论。

受控样本与预期：

| 回放 | 旧失败样本 | 输入 | 预期 |
| --- | --- | --- | --- |
| A 文档/方案审 | 坏样本：旧审查清单只有字段/格式、验收不可判，却要求审查给行为通过（《规划缺口报告》L395–397、L516–519）；健康样本：验收可判、有 oracle 的文档 | 受控文档/方案摘录与 AC 判据；不含测试结果键 | 坏样本 finding 点名验收不可判/缺验证设计；健康样本不出现该具体 finding；空 findings 不算坏样本通过；不读测试结果 |
| B 代码审 | 坏样本：改比较对象或断言与实现不一致（《交付质量报告》L341–345；T008 卡 L120）；健康样本：代码与断言一致 | 受控 diff、测试声明与独立测试后的实际结果 `execution_files` | 坏样本代码 finding 指到代码/差异；健康样本不误报该缺陷；空 findings 不算坏样本通过；只交 findings；不签验收；同源 Standards/Spec 与 OCR 各自原件 |
| C 测试/验收/可执行读面 | 材料齐但没跑、跳过、隐藏输出/只留退出码、改比较对象、只删并发依据 | 受控证据变体与现有读面 | `runtime/evidence/acceptance-evidence-validator.mjs`、`tools/cli/check-delivery-claims.mjs`、`tests/contract/status-derivation.test.mjs`、`tests/integration/vnext-delivery-close.test.mjs` 等现有读面拒绝完成或标未覆盖并保原件；缺专用并发读点的“只删并发依据”记 `incomplete`，owner=P1/T009 |

C 是 P2 的具名下游/缺口，不是 P2 pass；其 owner=P1（status/closeout/executable 检查）+T009（真实运行/并发）。A/B 的生产角色是 P2 的 A/B 回放任务；`p2-acceptance-reader` 只判不产，不新增角色。审查 findings 不承担 C 的拒绝。

A/B 健康+坏样本与 C 下游缺口的存在/格式由 `tests/contract/review-ab-replay.test.mjs` 固定；坏样本空 findings 不得记作通过。该测试在证据产出前失败、产出后通过，不拿 T001/T002 的合同测试冒作 T003 的 RED。

**来源**：R-01.4、R-01.6、R-02.4、R-02.5、U-05。
**PFACT/场景/AC**：PFACT-004、PFACT-005；SCN-004、SCN-006；AC-RTB-004。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-RTB-004 行。
**关联**：AC-RTB-004。

**失败**：文档审被要求回答运行/并发；审查记录被扩成运行证据；A/B 空 findings 当通过；把 C 或 P1/T009 的未交结果当成本包 pass；把 P1/T009 的未交结果说成自己的完成。

**P2 FR 绑定表**（编号为包内原编号）：

| FR | PFACT | 场景 | AC | 角色 | 真实输入 | 可观察结果 | 失败 | 消费者 | 证据类型 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-RTB-001 | PFACT-001、PFACT-004 | SCN-001、SCN-002、SCN-005 | AC-RTB-001 | 文档/方案审、代码审、入口派发者 | allowlist/预检请求、旧记录 | 文档面拒绝测试键；代码面三字段只声明、`execution_files` 可解析 | 文档面接受结果键、通道只放行不放字节、旧记录读不回 | wh-review、run-phase、T009 | 合同/预检测试输出、旧记录读回 |
| FR-RTB-002 | PFACT-002 | SCN-002、SCN-003 | AC-RTB-002 | run-phase 执行者、测试者、代码审者 | 独立测试回件、派发回执、S0 diff、终末合同 | 测试先回报、代码审后开始、终末 `single_round`、只 findings | 并行、缺 OCR、终末新 gate、审查签验收 | wh-review、run-phase、build-code、T009 | 流程合同测试、派发/审查原件 |
| FR-RTB-003 | PFACT-001、PFACT-002、PFACT-003 | SCN-001、SCN-002、SCN-005 | AC-RTB-003 | P2 实施者、独立测试/验收 | 现有检查入口、旧记录、S0 合同测试 | 关键规则改旧即红；旧记录 sha 不变 | 只改文字、删旧测试、旧记录读不回 | P3、T009 | 测试输出、反向对照、旧记录 |
| FR-RTB-004 | PFACT-004、PFACT-005 | SCN-004、SCN-006 | AC-RTB-004 | A/B 回放作者、P2 验收读者 | A/B 健康+坏样本、受控文档/代码；C 缺口记录 | A/B 坏样本命中具体 finding；C 不在 P2 pass；并发缺口有 owner | 空 findings 通过、C 当 P2 pass、降级替代 | P3、T009、P1（C 读面） | A/B 原件、C 缺口记录 |

#### P3 功能需求（FR-DISP）

- **FR-DISP-001**：已有页面消费同一公开状态。

**行为**：已有页面路由在页面已有 stage 上下文时，用该显式 `--stage` 调用公开 `status`，消费 `current_close.route_state` 与 `current_close.domains.stage_quality`；同源检查以调用者显式 `--stage` 与 P1 的 `STATUS_STAGE_CONFLICT` 缺口为准，同任务同阶段只是必要条件且必须同时无该冲突缺口，不以 `route_state.stage` 或 `stage_source` 单独自证；页面显示 `route_state.stage` 与 `stage_source`（P1 语义：`stage_source` 记录显式 `status --stage` 来源）；出现 `STATUS_STAGE_CONFLICT` 缺口时标非同源、不判完成。页面新增的当前状态块只从这份 DTO 取三态、逐项结果、依据、缺口与动作，质量摘要只取 `current_close.domains.stage_quality`，不从 facts、claims、旧顶层 `quality` 或材料存在自行重算完成。页面保留既有 `stageStatus` 旧字段与旧标签；有 `current_close` 时增加路线状态、项、动作、缺口（含 P1 source_refs、owner、恢复条件）与审查/测试分列；无 stage 上下文的旧页面保留既有 P5/终末投影。有当前状态且存在旧终末时，页面 DTO 增加只读历史显示标记（`history`/`legacy`：旧标签、旧质量词、`note="旧终末（历史/兼容）"`），旧 `stageStatus.label` 原值保留并按旧名可读；页面在独立「历史/兼容」区域同时显示旧标签与历史标记，不当当前标签、不填入缺失的当前项；该标记只在页面 DTO/显示，不进入 facts/review/acceptance 记录，不改旧数据语义，不是后端 schema 字段。页面仍由原发布者沿现有发布命令与事件更新，不新增页面或发布者。有 stage 上下文且 status 可读但缺 `current_close` 时显示当前状态缺件、owner 与恢复条件，旧投影只标历史；有 `current_close` 但 `route_state` 不可读时同样显示具名缺口，不写成完成；既有终末路径的明确报错保留。动作只按 P1 动作对象实际字段显示，缺字段显示 unknown 与 owner/恢复条件，不推导。

**来源**：R-01.3、R-02.1、R-02.3、R-02.5；用户已确认的页面范围（展示 L46、F8 处置、表 R-01.3）；T008 卡 L13、L47–52、L61–64、L70、L72、L122。
**PFACT/场景/AC**：PFACT-001、PFACT-003、PFACT-004；SCN-001、SCN-005；AC-DISP-001、AC-DISP-004、AC-DISP-005。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-DISP-001 行。
**关联**：AC-DISP-001、AC-DISP-004、AC-DISP-005。

**失败**：页面仍只在终末读状态；规划/轻档页面不读；页面直接读 facts/claims 判完成；用旧顶层 `quality` 当当前输入或质量摘要；有当前 stage 但缺当前状态仍显示旧完成；显示完成但状态缺件；同任务同阶段相等但存在 `STATUS_STAGE_CONFLICT` 仍判同源；动作没有执行主体/对象/来源/恢复条件或 P1 未给却自行推导；缺口无 source_refs 却声称可打开；旧标签被改名/删除或页面看不到历史标记；为无页路线新增页面或发布者。
**旧读法**：无 stage 上下文的旧页面保留既有 P5 投影与 build-code 终末 `stageStatus`；旧字段名与旧标签保留；旧页面测试通过；不改旧归档字节；旧终末在当前状态存在时只作历史/兼容显示。

- **FR-DISP-002**：三条 make-decision 路线收口与读回同一状态。

**行为**：规划（当前步骤 10/11）、普通（当前步骤 9）与小改动（当前步骤 6/7）的收口/读回在原有交接步骤中读同一任务公开 status（显式 `--stage=make-decision`），消费 `current_close.route_state` 的三态、项表逐项结果、动作、缺口与 owner，质量摘要取 `current_close.domains.stage_quality`；每个动作按 P1 动作对象实际字段显示执行主体、对象、来源与恢复条件，缺字段显示 unknown + owner/恢复条件，等待/未知不显示为可执行；缺件把 owner、恢复条件与下一步写进既有交接/读回，不写完成。同源检查以调用者显式 `--stage` 与 P1 的 `STATUS_STAGE_CONFLICT` 缺口为准，同任务同阶段只是必要条件且必须同时无该冲突缺口，`route_state.stage` 或 `stage_source` 单独不自证；出现阶段冲突不判同一状态、不写完成。若路线读回并列旧顶层 `quality`/`terminal_assessment` 或旧标签，按只读历史/兼容块显示，保留原值、不改旧数据语义、不写回记录。路线不新增步骤、角色、机器门或完成回执；不改变现有确认、步骤证据与验收义务；无页路线继续沿 CLI 与 `stage-handoff`，不新增页面；已有页面按原发布者沿现有命令更新。页面/路线读取到审查与测试时按 FR-DISP-004 分列。

**来源**：R-01.3、R-01.2 显示面、R-02.1、R-02.3、R-02.5；T008 卡 L72–73、L84、L122、L148；F8 处置。
**PFACT/场景/AC**：PFACT-002、PFACT-003、PFACT-004；SCN-002；AC-DISP-002、AC-DISP-004、AC-DISP-005。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-DISP-002 行。
**关联**：AC-DISP-002、AC-DISP-004、AC-DISP-005。

**失败**：任一收口步骤不读公开状态；三条路线各写一套三态；把同任务同阶段相等当同源证明；用旧顶层 `quality` 当当前输入；把路线步骤留痕、exit 0、材料就绪当完成；动作缺字段不显示 unknown+owner 或等待动作显示为可执行；项表逐项结果缺失；新增步骤/角色/门；无页路线新增页面。
**旧读法**：原有路线步骤、障碍与暂停条件、确认与证据义务保持；本包只补读回，不读旧任务或旧交接补当前状态。

- **FR-DISP-003**：`stage-handoff` 读回同一状态与缺口，不成为质量门。

**行为**：`stage-handoff` 在既有步骤 2、3、4、7 中使用既有任务身份与本次交接的阶段（显式传 `--stage`）读公开 status，消费 `current_close.route_state` 与 `current_close.domains.stage_quality` 的质量摘要，把三态、项表逐项结果、具名动作、缺口（含 P1 source_refs、影响、owner、恢复条件）、红交付缺口与失败信号写进既有 13 区块与四类信息；动作按 P1 实际字段显示执行主体、对象、来源、恢复条件，缺字段显示 unknown + owner，等待/未知不显示为可执行；审查与测试按 FR-DISP-004 分列。交接发布者把「发布时投影快照」写入交接正文或同批只读原件（既有 13 区块内容，不新增 facts 字段、schema 或第二套状态）：最小可判集合为 `task_id`、`stage`、`route_state.state`、各 item 的 `id/result`、各 gap 的 `code/owner`/`source_refs`、`route_state.source_refs`，以及发布时公开 `status` 读回的 ref/sha；ref/sha 未捕获时写 unknown + owner=交接发布者，不编造。步骤 7 以**发布时快照**（不是当前 status）为基准：发布时快照是「交接发布时投影」的权威，当前公开 status 是「当前状态/发布后进展」的权威；快照与当前同任务同阶段状态逐项比对，相同为同投影，发布后状态变化标为「发布后进展」，不判不一致、不把后续进展判为旧件失败、不改写旧交接；快照缺失或不可读写显示缺口 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；出现 `STATUS_STAGE_CONFLICT` 或身份/阶段不符写可见缺口，不跨阶段混用。交接读回并列旧顶层 `quality`/`terminal_assessment` 或旧标签时按只读历史/兼容块显示，保留原值、不改旧数据语义、不写回记录。缺件、状态不可读、任务/阶段上下文缺失或 `current_close` 缺失时，按既有「真实/缺件/未做/下一步」原样写 `incomplete`/`unavailable`、owner 与恢复条件，不补造完成；保留七个阶段值、`stage-handoff` 的非质量门/非工作许可证/非正式材料替身定位、发布令牌与写入边界，不新增 facts 字段、写入器、schema、公共命令或门。T008 侧只交可打开的缺口、影响、owner 与恢复条件；规范落点、stage-reflection 写入与下一轮实际读取归 T010/对应 owner，不在本包判定。

独立接手人的第一次使用读回也归本 FR，不新增任务卡或门：未参与写卡/实现的接手者只拿同版 T008 卡与卡内具名供件，按 T008 卡首项使用动作与附录 C 走现有正常入口，先打开当次交接，再用附录 C 的公开状态命令核对同一任务身份与阶段，打开第一项后续依据；须拿到可核下一步、缺口与 owner，并回指对应原件。
规划冷读只判卡文是否可照用：读者须指出从哪开工、先跑什么、该看到什么、拿到哪份原件、缺什么。
实施照卡读回在同一版合格输入上实际读交接与公开状态，再走同一正常入口验证指定坏输入，并在只撤同次接手读回原件的隔离样本上看到该项未覆盖、按缺件给出下一步；若必须靠作者口头补步骤或读者自己猜未写入口，文稿验收判不足。
隔离文稿副本移去首项使用动作及附录 C 对应操作指引、只留检查句时，独立读者必须判文稿不足并指出失去的动作与卡内位置。
证据落点：`quality/evidence/build-code/P3/acceptance/AC-DISP-003/face-1/readback.md`（独立照卡读回）、`.../AC-DISP-003/consumer-run/readback.md`（正常入口首次使用、只撤读回原件的隔离样本与只留检查句负例的读者判读），以及 T008 任务根既有规划冷读原件；规划冷读原件未交时记 `incomplete`，owner=T007/T009（由 lead 代管时 owner=lead），恢复条件=原件交回后按同版卡与附录 C 重判，不写通过。
该读回不改变七阶段、13 区块、发布令牌、非质量门定位，不新增 facts 字段、写入器、schema、公共命令或门。

**来源**：R-01.3、R-01.5、R-02.1、R-02.3；T008 卡 L13、L54–59、L123–124、L136、L145、L148（含附录 C 两次判定）；表 R-01.5；`2026-12-15-003-t008-requirement-recheck.md` §1–2。
**PFACT/场景/AC**：PFACT-002、PFACT-003、PFACT-005；SCN-003、SCN-006；AC-DISP-003、AC-DISP-004、AC-DISP-005。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-DISP-003 行。
**关联**：AC-DISP-003、AC-DISP-004、AC-DISP-005。

**失败**：交接只从材料/事实写状态，不读公开状态；只在会话里说已更新；交接不写 owner/恢复条件；用当前 status 覆盖发布时快照或把发布后进展判为不一致；快照缺失/读不到却不写缺口与 publisher owner；动作缺字段不显示 unknown+owner 或等待动作显示可执行；项表逐项结果缺失；把 handoff 变成质量门或完成账；新增字段/命令/schema/写入器；第一次使用读回只留检查句/移去首项使用动作仍判可照用、拿不到可核下一步/缺口/owner、或规划冷读原件未交却写通过；把 T010 下轮读取或规范落点写成 T008 完成。
**旧读法**：既有阶段的七个值、四类信息、13 区块、发布令牌、写后确认与接手三句保持；旧交接只读，不覆盖、不补写。

- **FR-DISP-004**：审查与测试分列显示。

**行为**：页面、路线读回与 `stage-handoff` 分列「审查」与「测试/验收」两类显示。有 `current_close` 时，当前分列只由 P1 现有路线项 `L-03/C-02`（审查）与 `L-02/C-01`（测试/验收）的 `result/coverage/gaps/source_refs` 决定；质量摘要另读 `current_close.domains.stage_quality`，只消费 P1 冻结字段 `status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`；当前审查/测试列仍只由 `route_state` 项 `L-03/C-02` 与 `L-02/C-01` 决定，不从 `stage_quality` 拆列。旧顶层 `quality`/`terminal_assessment` 字段只标为历史/兼容，不填入当前缺失项、不覆盖当前缺口。规划路线项表只有 `P-01`–`P-08`，无 `L-02/L-03/C-01/C-02`；P3 的审查/测试两列在该路线标 `not_applicable`，理由=“P1 规划项表无 L-02/L-03/C-01/C-02”，并引 P1 规划项表；不伪造缺口，也不从别处补数据。轻档/复杂路线应有相应项；应有项缺失、形状不符或不可读一律 `unavailable`/`incomplete`/`unknown` + owner，不冒不适用。审查空 findings、provider 成功或测试绿都不能生成另一类的通过。任一类缺失时显示 `unavailable`/`incomplete`/`unknown` 与 owner、恢复条件，不用另一类替代；当前项与旧字段冲突或 `route_state` 为 complete 但必需分项缺失时，显示 `unavailable`/`unknown` + 显示缺口 `DISPLAY_INPUT_CONFLICT` + owner/恢复条件，不改判 route_state；`DISPLAY_INPUT_CONFLICT` 是 P3 只读显示层缺口码，不是 `acceptance-evidence-validator.mjs` 的验收结果词（该词表含 `inconsistent` 等，P3 不改、不复用其词义），不写入 P1/P2 记录。`not_applicable` 只在 P1 路线/项表按该路线不列该项（本包仅规划路线，理由与表锚如上）时输出并带理由；应有项缺失、形状不符或不可读一律 `unavailable`/`incomplete`/`unknown` + owner，不冒不适用。页面 DTO 的 `review`/`test` 与 `items`、`actions`、`gap_details` 是只读派生显示字段（由 P1 `route_state` 项与 `domains.stage_quality` 映射），不写回 facts、review、acceptance 或 P1/P2 记录，不是新增审查/测试源记录字段；不改 P1/P2 记录/合同、不写回原件。旧审查/测试原件与旧读法保留。

**来源**：R-01.2 显示面、R-02.1、R-02.3；U-04/U-05；P1 AC-STATUS-003；P2 AC-RTB-001/002；研究 004 §3.3。
**PFACT/场景/AC**：PFACT-001、PFACT-002、PFACT-003；SCN-004；AC-DISP-004。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-DISP-004 行。
**关联**：AC-DISP-004。

**失败**：合并成一个「通过」标签；审查结论被显示为测试通过；测试绿被显示为审查通过；缺一件仍显示完成；用旧终末字段补当前缺项或覆盖当前缺口；把规划路线应标的 not_applicable 伪造成缺口/补数据；把应有项缺失写成 not_applicable；复用验收词 `inconsistent` 当显示状态或改验收词表；把 stage_quality 冻结字段之外的字段当当前分列来源；为显示修改审查/测试记录。
**旧读法**：旧审查记录、旧验收记录、旧页面字段可读；旧显示字段保留；退出重复读条件由原消费者迁接并证等效后另定。

- **FR-DISP-005**：旧页面/旧读法兼容且不新增数据源或控制面。

**行为**：无 stage 上下文的旧页面继续按既有 P5 与终末 `stageStatus` 渲染；旧 `stageStatus` 字段、旧标签、旧页面测试与旧交接读法保持；有当前状态时旧顶层 `quality`/`terminal_assessment` 与旧标签保留原值并按旧名可读，以只读历史/兼容块（`history`/`legacy` 显示标记）呈现，不进入 facts/review/acceptance 记录、不改旧数据语义、不是后端 schema 字段。本包只在既有页面、三条路线与 `stage-handoff` 上补读同一公开状态，不新增页面（无页路线沿用 CLI 与 handoff）、不新增数据源、第二进度账、公共命令、持久 schema、CI、角色或门。页面范围扩大或需要变更已定交付范围时，交原决定人；T009 真实整链、T010 下轮读取与规范落点不列入本包通过条件，缺件保持 `unavailable`/`incomplete` 并写 owner。

**来源**：R-02.1、R-02.3、R-02.5；T008 卡 L22、L104、L148、L150；用户页面范围确认（展示 L46、F8 处置）。
**PFACT/场景/AC**：PFACT-001、PFACT-004、PFACT-005；SCN-005、SCN-006；AC-DISP-005。
**角色/场景/输入/结果/消费者/证据类型**：见 FR 绑定表 FR-DISP-005 行。
**关联**：AC-DISP-005。

**失败**：旧页面或旧字段被改坏；旧标签原值被改/删或历史标记不可见；历史标记被写回源记录或做成后端 schema 字段；新增页面/数据源/命令/账；把 T009/T010 未交项写成通过；为追求统一而复制第二套状态判法。
**旧读法**：旧页面、旧路线、旧交接、旧审查/验收字段继续读；旧归档字节不改。

**P3 FR 绑定表**（编号为包内原编号）：

| FR | PFACT | 场景 | AC | 角色 | 真实输入 | 可观察结果 | 失败 | 消费者 | 证据类型 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-DISP-001 | PFACT-001、PFACT-003、PFACT-004 | SCN-001、SCN-005 | AC-DISP-001 | 页面读者、用户、接手人 | 已有页面的 task 身份与显式 stage 上下文；公开 status 的 `current_close` | 页面同源显示三态、动作、依据、缺口与 owner；旧读法保留 | 页面显示完成但状态缺件；动作无主；直接读 facts 重算完成 | 页面读者、用户、T009/T010 | 页面 DTO、渲染读回、旧页面回归 |
| FR-DISP-002 | PFACT-002、PFACT-003、PFACT-004 | SCN-002 | AC-DISP-002 | 规划/普通/小改动收口者、接手人 | 路线 `--stage=make-decision` 的公开 status；无页路线 CLI+handoff | 三条路线读同一三态、动作与缺口；缺件带 owner/下一步 | 某路线不读；新增步骤/角色/门；无页路线造页面 | 路线读者、用户、T009/T010 | 路线文本读回、合同测试、consumer-run |
| FR-DISP-003 | PFACT-002、PFACT-003、PFACT-005 | SCN-003、SCN-006 | AC-DISP-003 | 交接发布者、接手者/独立接手人、T010 读者 | 交接步骤 2/3/4/7 的公开 status、当次缺口、同版 T008 卡与附录 C | 交接读同一状态，缺口/影响/owner/恢复条件可打开；独立接手第一次使用读到可核下一步；只留检查句被判不足；非质量门 | 交接不读状态；只在聊天里知道；新增字段/门/命令；只留检查句仍判可照用 | 接手者、T010、用户 | 交接读回、三句消费、独立照卡/只留检查句负例、缺口原件 |
| FR-DISP-004 | PFACT-001、PFACT-002、PFACT-003 | SCN-004 | AC-DISP-004 | 审查者、测试者、用户 | P1 `current_close.route_state` 的分列项与 `domains.stage_quality`；P2 冻结的判词边界 | 页面/路线/交接分列审查与测试，不互相冒充 | 合并成一个通过词；空 findings 当通过；缺一件仍显示完成 | 用户、审查/测试读者、T009 | 分列读回、负例原件 |
| FR-DISP-005 | PFACT-001、PFACT-004、PFACT-005 | SCN-005、SCN-006 | AC-DISP-005 | 旧页面读者、维护者 | 旧页面/旧字段/旧测试；无页路线现状 | 旧读法保留；不新增数据源、页面、公共命令、schema、CI、第二账 | 旧字段被改；新增页面/数据源/命令；把 T009/T010 当本包 pass | 旧读者、T009/T010、维护者 | 旧页面回归、文件清单/diff、未覆盖记录 |

## 做成什么样？

三条线分别交：P1 的公开 `status` 按路线重算完成、缺口和动作；P2 的审查/测试各走各的判词与流程顺序；P3 的页面、路线、交接同源显示。下面的行为只写场景与落点；每条验收的判据只在 Appendix A，精确命令与谁判留所属 Phase。

### P1 完成与收口读面

P1 原稿未使用 SCN 编号；以下按路线列出可观察场景，并保留「谁读」口径。**具名例外：P1 无 SCN 表，owner=模板 owner/lead；用路线场景行锚与项表作场景锚，见 Appendix B「P1 FR/PFACT/场景绑定」。** 角色缩写：`T004→status` 指公开 status 组合者与 status 调用者；`验收` 指 `p1-acceptance-verifier`；`T009/T010` 与 `P3` 是下游读回者。

| 路线场景 | 角色 | 真实输入 | 可观察结果 | 失败 |
| --- | --- | --- | --- | --- |
| 规划路线 | `T004→status`、验收、T009/T010、P3 | 规划任务或 `declaredLevel=planning`，非 build-code，显式 `--stage` | `route=planning`；规划项表 `P-01`–`P-08` 逐项结果、缺口与动作；不要求 build-code envelope | 缺 `--stage`、任务类型与级别冲突、缺 T007 真实规划供件仍显示完成 |
| 轻档路线 | 同规划 | `declaredLevel=normal/small`，非规划、非 complex，非 build-code | `route=light`；轻档项表 `L-01`–`L-05`；`not_required` 只显示不适用 | 未声明级别默认轻档；把不适用判法/项表套到别路线；缺并发依据仍显示完成 |
| 复杂路线 | 同规划 | `declaredLevel=complex`；build-code 或其它阶段 | build-code 用复杂项表 `C-01`–`C-04` 与终末原件；不在 build-code 为 `route=complex`、`state=in_progress` + owner，不套轻档 | 复杂不在 build-code 套轻档；无终末仍显示完成；物理或材料就绪替代终末 |

#### 路线只由任务类型、已声明级别和显式 `--stage` 分类

`classifyRoute({ taskType, declaredLevel, stage })` 是 T003 产出的具名纯函数（普通值输入输出，不读文件、环境或时间）；T004 在组合层调用它。

- `taskType`：既有 `readTaskTypeFromDecisionLog(decisionLogMarkdown)`（`runtime/stage/stage-content-contracts.mjs:35`）的 `规划任务` / `普通任务` / `unknown`。
- `declaredLevel`：既有 `declaredLevel({ taskPath, materialRoot })`（`tools/cli/stage-runtime.mjs:63-66`，来自 decision-log 的用户选定级别与既有链读取）的 `complex` / `normal` / `small` / `planning` / `null`。
- `stage`：只取公开 `status --stage` 的显式值；**不从 facts 猜当前阶段**。
- `facts` 里的 stage 只用于 T004 的“阶段与事实不一致”缺口，不喂分类。

| 输入条件 | `route` / `subroute` | 用哪套项表 | 缺省与缺口 |
| --- | --- | --- | --- |
| `stage` 缺失或空 | `unknown` / `unknown` | 不选任何项表 | `STATUS_STAGE_MISSING`；owner=status 调用者；恢复=带显式 `--stage` 重读 |
| `declaredLevel === "complex"` 且 `stage !== "build-code"` | `complex` / `complex` | 不套轻档项表；`state = in_progress` | `COMPLEX_NOT_IN_BUILD_CODE`；owner=build-code/复杂路线 owner；恢复=进入 build-code 或交终末原件 |
| `declaredLevel === "complex"` 且 `stage === "build-code"` | `complex` / `complex` | 复杂项表 | 见复杂项表；缺 terminal 时 `unknown` + owner |
| `taskType === "规划任务"` 或 `declaredLevel === "planning"`，且两者不冲突，`stage !== "build-code"` | `planning` / `planning` | 规划项表 | 规划不要求 build-code envelope |
| `taskType === "规划任务"` 但 `stage === "build-code"` | `unknown` / `unknown` | 不选任何项表 | `PLANNING_TASK_IN_BUILD_CODE`；owner=规划路线 owner；恢复=核对阶段来源 |
| `taskType` 与 `declaredLevel` 一个规划一个非规划 | `unknown` / `unknown` | 不选任何项表 | `ROUTE_SOURCE_CONFLICT`；owner=任务类型/级别读取 owner；恢复=核对 decision-log |
| `stage === "build-code"`，非规划，`declaredLevel !== "complex"` | `complex` / `complex` | 复杂项表 | 普通/小改动在 build-code 用现有终末原件，不套轻档项 |
| `stage !== "build-code"`，非规划、非 complex，`declaredLevel` 为 `normal` / `small` | `light` / `normal` 或 `small` | 轻档项表 | 子档只取已声明级别 |
| `stage !== "build-code"`，非规划、非 complex，级别为 `null` 或读不到 | `unknown` / `unknown` | 不选任何项表 | `LEVEL_UNKNOWN`；owner=级别读取 owner；恢复=在 decision-log 声明级别；**不默认轻档** |

- 复杂任务进入 build-code 前保持 `route=complex`，显示 `in_progress` + owner，不出现轻档 complete；离开 build-code 后仍用 complex（由已声明级别保持），不因阶段变化归回轻档。
- T004 读到 `--stage` 与 facts 里最后一条 stage 行不一致时，保留已算出的 `route` 供诊断，追加缺口 `STATUS_STAGE_CONFLICT`（owner=任务事实写主/调用者）并把 `route_state.state` 置为 `unknown`，**不判完成**；facts 没有 stage 行时只按显式 `--stage` 分类，不拿 facts 猜。
- 分类结果由 T003 的 `classifyRoute` 返回；`route_state` 路线项由 `readRouteCompletion` 产生，T004 负责把它放到 `current_close.route_state` 并补齐 `producer` / `stage_source` / 读取失败缺省。

#### 三条路线的项表（既有 reader、字段、ref 与结果条件）

公共规则：

- 每条项带 `id`、`title`、`result`、`coverage`、`source_refs`、`gaps`、`action`；`result` 只用 `complete` / `missing` / `partial`、`unavailable`、`blocked`、`unknown`、`not_applicable`。
- `complete` 只在相应既有 reader 的成立条件满足且 ref 可读时为真；不由文件存在、退出码、自述或本表新判法证明。
- 项表写“部分无”时，该 reader 不区分部分态；实现不得自造部分判定。
- 上游供件或真实生产者缺失（T002 合同、T007 真实规划级供件、并发载体、轻档交接原件等）写 `result: unknown` + `coverage: "uncovered"` + `owner` + `recovery_condition`；不是 `blocked`，也不显示完成。
- 只有项的必需动作被既有授权/确认原件缺失、收窄或读不到挡住时，该项或 `route_state` 才可用 `blocked`；这要与上游供件缺失的 `unknown/uncovered` 分开。
- 既有 reader 字段原样保留；`not_required` 只映射为 `not_applicable`（保留原始值 `not_required`），不映射为已验。
- “谁读”列简写：`T004→status` 指公开 status 组合者与 status 调用者；`验收` 指 `p1-acceptance-verifier`；`T009/T010` 与 `P3` 是下游读回者。

##### 规划项表（route=planning）

| 项 ID / 标题 | 既有 reader、字段与可打开 ref | 成立 / 部分 / 缺失 / unknown / not_applicable | FR / AC | 谁读 |
| --- | --- | --- | --- | --- |
| `P-01` 步骤 2 方向纲要 | `judgePlanningSteps({ step: 2 })`（`runtime/stage/planning-evidence.mjs:217`）→ `bySlug["direction-outline"]`、`legacy`、`answered_version`、`source_set`；refs=`quality/evidence/decision-log-refs/talk/*-step2-replies.json` 与 reader 打开的 `specs/<task-id>/` 材料 | 成立=该 slug 无 gap；部分=无（reader 不区分部分）；缺失=该 slug 有 gap；unknown=任务根/材料/`config/planning-gates.json` 读不到；not_applicable=无（步骤报告另按 P-05） | `FR-STATUS-001`；`AC-STATUS-001` | `T004→status`；验收；T009/T010；P3 |
| `P-02` 步骤 3 调研 | `judgePlanningSteps({ step: 3 })` → `bySlug["research"]`；refs=`quality/evidence/research/*.json`（`research-report.v1`）与 `source_set` | 同 P-01；research-report 缺失/格式不符计入该 slug gap | `FR-STATUS-001`；`AC-STATUS-001` | 同 P-01 |
| `P-03` 步骤 4 初稿修订与拆包 | `judgePlanningSteps({ step: 4 })` → `bySlug["outline-revision"]`；refs=`quality/evidence/breakdown/` 与 `*-breakdown-recompute.json` | 同 P-01 | `FR-STATUS-001`；`AC-STATUS-001` | 同 P-01 |
| `P-04` 步骤 5 确认纲要 | `judgePlanningSteps({ step: 5 })` → `bySlug["approve-outline"]`；refs=`quality/evidence/human-confirmations/*.json` 与 reader 打开的 `prd.md` | 同 P-01 | `FR-STATUS-001`；`AC-STATUS-001`、`AC-STATUS-002` | 同 P-01 |
| `P-05` 步骤 6–11 可读步骤证据 | 既有 `runFinalChainCheck` / `check-stage-steps` 报告 `steps[].step_id/step_slug/judgment/state/gap`；pass set=`已完成`/`已留痕`（`tools/cli/check-stage-steps.mjs:123`）；只取能读到的 6–11 步 | 成立=范围内 6–11 步全部在 pass set 且无 blocking；部分=能读到的步骤里有成立也有具名 gap；缺失=必需步骤未留痕/未判定；unknown=报告不可读、`definition_unavailable` 或空 scope；not_applicable=报告把该步标为不适用（全阶段不适用仍记 unknown + owner，不按 complete） | `FR-STATUS-001`；`AC-STATUS-001`、`AC-STATUS-002` | 同 P-01 |
| `P-06` 确认/决定/消费原件（能读到的） | 既有 `human-confirmations` 记录字段 `stage/decision/reply/material_refs`（`runtime/stage/planning-evidence.mjs:34-37`）与 step2 批次 reader；只读既有原件 | 成立=该项步骤需要的确认/决定原件在场、可读且 `decision=confirmed`；部分=部分原件在场、部分缺；缺失=必需原件缺失或明确 rejected；unknown=原件目录/格式读不到或没有既有生产者；not_applicable=现有步骤报告未要求该原件（不自行判定） | `FR-STATUS-001`、`FR-STATUS-002`；`AC-STATUS-001`、`AC-STATUS-002` | 同 P-01 |
| `P-07` T007 真实规划级走查与调研/消费原件 | 既有步骤 3 的 `research-report.v1` 读法只覆盖任务材料；T007 要求的真实规划级宿主走查、真实消费原件**无既有生产 reader** | 成立=不适用（P1 无成立判法）；部分=无；缺失=不冒称缺失为普通文件缺；unknown=**uncovered** + `T007_PLANNING_WALKTHROUGH_UNCOVERED`；owner=T007 作者/下一次真实规划级任务；恢复=未决 2；not_applicable=无 | `FR-STATUS-008`；`AC-STATUS-001` | 同 P-01 |
| `P-08` 规划交接与接手读回 | 步骤 11/收口步骤的既有步骤证据可由 P-05 报告读到；真实交接发布与接手读回原件**无既有 P1 reader**（`stage-handoff` 由 P3 接） | 成立=仅步骤证据可读时按 P-05；真实交接/接手读回原件的 unknown/uncovered：`T007_PLANNING_HANDOFF_UNCOVERED`；owner=规划路线 owner/T007 作者；恢复=真实规划级交接与接手读回原件落盘；部分=无；not_applicable=无 | `FR-STATUS-001`、`FR-STATUS-008`；`AC-STATUS-001`、`AC-STATUS-002` | 同 P-01 |

##### 轻档项表（route=light，subroute=normal 或 small）

| 项 ID / 标题 | 既有 reader、字段与可打开 ref | 成立 / 部分 / 缺失 / unknown / not_applicable | FR / AC | 谁读 |
| --- | --- | --- | --- | --- |
| `L-01` 适用步骤证据（普通第 10/11 步，小改动第 6/7 步） | 既有 `runFinalChainCheck` / `check-stage-steps` 的 make-decision 步骤报告 `steps[].step_id/step_slug/judgment/state/gap` 与 pass set；只取当前子档可读步骤 | 成立=范围内适用步骤都在 pass set 且无 blocking；部分=有成立步骤也有具名 gap；缺失=必需步骤未留痕/未判定；unknown=报告不可读、定义不可用或空 scope；not_applicable=报告标不适用（全阶段不适用按 unknown 处理） | `FR-STATUS-001`；`AC-STATUS-001`、`AC-STATUS-002` | `T004→status`；验收；T009/T010；P3 |
| `L-02` 实际验证/运行回执 | 既有 `quality/tests/*.json` 原生回执字段 `argv/cwd/exit_code/started_at/ended_at/output_ref` 及 `output_ref` 可读性（`runtime/interface/run-command.mjs:359-364`；`runtime/task/final-chain-runner.mjs:297-320` 的校验规则）；验收证据 `runtime/evidence/acceptance-evidence-validator.mjs:27-36,64-70` 的字段；`check-delivery-claims` 的 `not_required` 不是证据 | 成立=适用回执与输出可读、argv/cwd/退出码/时刻/身份对得上、验收证据形状有效**且当次并发载体可读**（载体未确认前不判成立）；部分=部分回执成立、部分具名缺；缺失=无适用回执、exit_code 非 0、输出不可读或缺项；unknown=只有退出码、缺时刻/身份或并发载体 unknown/uncovered；unavailable=回执或输出读取失败；not_applicable=`readDeliveryClaims.status=not_required` 或步骤报告未要求执行面（保留原值） | `FR-STATUS-001`、`FR-STATUS-007`；`AC-STATUS-001`、`AC-STATUS-006` | 同 L-01 |
| `L-03` 适用独立审查事实 | 既有 `thinQuality`（`tools/cli/stage-runtime.mjs:3118-3133`）读取 facts stage 行的 `review_origin` / `review_result_ref` 与 `quality/reviews/` 记录字段 `provider_results/material_coverage/status/parse_outcome`；审查不等于验收 | 成立=适用审查事实在场且 ref 可读（只证明有审查事实，不证明行为通过）；部分=审查记录有失败/未覆盖来源（按既有字段显示，不升级为通过）；缺失=步骤报告要求审查但没有记录；unknown=`review_origin=not_run` 或既有 reader 返回 unknown；unavailable=ref 读不到；not_applicable=步骤报告未要求该审查 | `FR-STATUS-001`、`FR-STATUS-006`；`AC-STATUS-001`、`AC-STATUS-003` | 同 L-01 |
| `L-04` 实际收口/确认授权原件 | 既有 `quality/evidence/human-confirmations/*.json`（`stage/decision/reply/material_refs`）与 `quality/evidence/git-authorizations/*.json`（`operation/branch/head/confirmation_ref`）；reader=`core/task-close.mjs` 的 `acceptedConfirmation`/`authorizationForPlan`（`core/task-close.mjs:737-760,588-593`）与 `runtime/interface/git-authorize.mjs` 既有记录 | 成立=该路线收口需要的确认/授权原件在场、覆盖当前阶段/plan/动作且 `decision=confirmed`；部分=部分原件覆盖、部分缺；缺失=原件缺失/拒绝/范围收窄/读不到；unknown=既有 reader 无法判定或无该原件生产；unavailable=文件读取失败；not_applicable=该路线无必需外置动作或既有步骤报告未要求 | `FR-STATUS-002`；`AC-STATUS-002` | 同 L-01 |
| `L-05` 轻档交接与接手读回 | 步骤 11 步骤证据可由 P-05/L-01 报告读到；轻档真实交接与接手读回**无既有生产 reader**（`readCloseoutConsumers` 固定 build-code 入口） | 成立=无（P1 无轻档交接 reader）；部分=无；缺失=不把无 reader 当缺件；unknown=**uncovered** + `LIGHT_HANDOFF_UNCOVERED`；owner=stage-handoff/answer-as-page owner 与轻档路线 owner；恢复=真实轻档交接/接手读回原件落盘；not_applicable=无 | `FR-STATUS-008`；`AC-STATUS-001` | 同 L-01 |

##### 复杂项表（route=complex）

| 项 ID / 标题 | 既有 reader、字段与可打开 ref | 成立 / 部分 / 缺失 / unknown / not_applicable | FR / AC | 谁读 |
| --- | --- | --- | --- | --- |
| `C-01` 复杂终末验收项 | 既有 `terminalAssessmentQuality`（`tools/cli/stage-runtime.mjs:2588-3064`）的 `acceptance`、`acceptance_denominator`、`evidence_refs`、`gaps`、`status`；只在 build-code 行有 `terminal_assessment_ref` 时读 | 成立=既有终末 status 为 pass、该 AC 的 acceptance 项成立、refs 可读**且并发载体可读**（载体未确认前不判成立）；部分=部分 AC 成立、部分有 gap；缺失=终末 AC 不成立或终末缺失；unknown=无终末原件、身份不足或并发载体 unknown/uncovered；unavailable=读取失败；not_applicable=无（终末没有该项时由既有字段显示，不新判） | `FR-STATUS-001`、`FR-STATUS-007`；`AC-STATUS-001`、`AC-STATUS-006` | `T004→status`；验收；T009/T010；P3 |
| `C-02` 终末审查事实 | 既有 `terminalAssessmentQuality` 的 `review_conclusion` / `review_result_ref` 与 `quality/reviews/` 记录字段；审查与验收分列 | 成立=审查事实可读；部分=审查记录含失败/未覆盖来源（只显示事实）；缺失=终末要求审查而无有效原件；unknown=无审查原件或既有 reader 返回 unknown；unavailable=ref 读不到；not_applicable=无 | `FR-STATUS-006`；`AC-STATUS-003` | 同 C-01 |
| `C-03` 物理交付六态与动作 | 既有 `inspectDeliveryCloseState` / `derivePhysicalDeliveryStatus`（`core/task-close.mjs:817-1009`、`runtime/stage/current-close-projection.mjs:113-236`）的 `status`、`failed_steps`、`missing_facts`、`missing_actions`、`next_action`、`plan_hash`、新增只读 `action` 与 `physical_input` 字段；refs=close plan / close action 原件 | 成立=`removed`（物理清理已有原件；不代表质量通过）；部分=`incomplete` 且已有部分步骤记录；缺失=`incomplete` 且无部分完成、或 `not_started`；unknown=`unknown` 或身份不足；unavailable=`unavailable`；not_applicable=`not_applicable_recorded` | `FR-STATUS-004`；`AC-STATUS-004` | 同 C-01 |
| `C-04` 交付 claims、closeout 与红交付信号 | 既有 `readDeliveryClaims`（`runtime/task/delivery-claims.mjs:990-1208`）的 `required/status/claims.implemented/claims.verified/closeout/gate/material/worktree/ac_status/report/delivery_commit/evidence_reuse/gate_coverage`；既有 `readCloseoutConsumers`（`:861-975`）的 `status/stage/envelope_ref/gaps/writes` 与 `real_user_action.who/did/left/ref`；refs=`quality/evidence/handoff/build-code-handoff-envelope.json`、`quality/evidence/closeout/external-writes/`、`quality/evidence/close/final-report.md` 标记 | 成立=既有 claims/closeout 均为 pass 且当次并发载体可读；部分=部分声明成立、部分具名缺；缺失=既有 claims/closeout 为 fail、终末证据缺 argv/cwd/exit_code/output_ref/时刻、补录、四类事实混合、真实使用者/风险缺件；unknown=`required=false` 且 `status=not_required` 只记 not_applicable，不冒完成；通过但并发载体缺→unknown/uncovered；unavailable=reader 抛错；红交付信号按既有缺口语码/ref 显示，整链真正 close 拒绝归 T009 | `FR-STATUS-001`、`FR-STATUS-007`、`FR-STATUS-008`；`AC-STATUS-001`、`AC-STATUS-006` | 同 C-01 |

- 复杂不在 build-code：不套任何轻档项表，`route_state.state=in_progress` + owner；若已声明级别是 complex，离开 build-code 后仍是 complex（由级别保持），不降回轻档。
- 复杂在 build-code 但无终末原件：`state=unknown` + owner（build-code 路线 owner）；不能用物理或材料就绪替代。
- T002 合同与旧行为基线未交、T007 真实规划级供件未交：在 `route_state.gaps` 写 `T002_CONTRACT_UNCOVERED` / `T007_PLANNING_WALKTHROUGH_UNCOVERED` 并写 owner 与恢复条件；不因此阻止其它路线独立读回，也不声称它们完成。

#### 逐项结果、缺口和动作

- 结果词表：`complete`、`missing`、`partial`、`unavailable`、`blocked`、`unknown`、`not_applicable`；`coverage` 为 `covered` / `uncovered` / `not_applicable`（缺省 `covered`，无既有生产者时 `uncovered`）。
- `complete` 只由项表列出的既有 reader 条件证明，不由文件存在、退出码或自述证明。
- 缺口带代码、说明和 owner；缺件、读不到、身份不符、证据不完整各有具名码；owner 取既有 reader 的 owner 字段，读不到时写该 reader/原件的 owner，不编造人名。
- 每条项带 `source_refs`（既有 reader 符号 + 可打开原件 ref，必要时 sha256）与证据维度；维度与来源见下表。
- `not_required` 只记 `not_applicable` 并保留原值，不算已验。

##### 证据维度只从既有字段读

| 维度 | 既有来源 | 字段 / ref | 说明 |
| --- | --- | --- | --- |
| 身份 | 原生命令回执、gate 原件、终末原件、验收证据 | `task_id`、stage/AC 身份、`head`、`workspace.branch` | 身份不符即为缺口，不跨任务追认 |
| 位置 | 原生回执、gate 原件 | `cwd`、`workspace`、`material_sha256` | cwd 必须绑定本任务工作区 |
| 起止时刻 | 原生回执、gate 原件 | `started_at` / `ended_at`（或验收 `freshness`） | 反向/缺失时刻为缺口 |
| 输入 | 原生回执、gate 原件、验收证据 | `argv`、`baseline`、`source_digest`、`refs` | 输入摘要不匹配不判完成 |
| 输出 | 原生回执、gate 原件 | `output_ref` + 可读性与既有摘要校验 | 输出缺失/被替换不判完成 |
| 实际使用者及前后动作 | 仅复杂 `readCloseoutConsumers.real_user_action` | `who` / `did` / `left` / `ref`（reader 合并后字段） | 规划/轻档无既有生产者 → unknown/uncovered + owner，不造 |
| 资源域与并发背景 | **无统一既有载体**（PFACT-009） | 既有回执只有任务/工作区/时间；不新增字段 | 并发载体取不到→unknown/uncovered + owner；P1 不要求并发正例 |

- 判法要求而既有原件没有的维度，记缺口或 `unknown/uncovered`，不补造值。
- 并发正例与载体归 T009/运行 owner；P1 只保证“缺并发不得显示完成”。

##### 动作、授权与等待

动作对象字段：`state`（`allowed` / `waiting` / `unknown`）、`kind`（`read` / `external`）、`actor`、`object`、`source_ref`、`recovery_condition`、`required` 与 `gaps`。执行主体、对象、来源、恢复条件来自既有原件或调用方传入的只读字段；缺字段为 `unknown` + 缺口 + owner + 恢复条件，不编造。

- **只读动作**（`kind=read`）：原件可读即 `allowed`，不需要额外授权原件。
- **外部动作**（`kind=external`）：只有既有授权/确认原件覆盖当前动作范围时才 `allowed`；缺失、收窄、读不到为 `waiting`，写清缺什么、owner 与恢复条件。判定只读既有原件，不新增授权制度、授权表或持久字段：
  - 确认原件：`quality/evidence/human-confirmations/*.json` 的 `stage/decision/reply/material_refs`（含 plan ref、摘要/远端绑定），由既有 `core/task-close.mjs` 的 `acceptedConfirmation` 模式读取；
  - 授权原件：`quality/evidence/git-authorizations/*.json` 的 `operation/branch/head/confirmation_ref`，由既有 `core/task-close.mjs` 的 `authorizationForPlan` 与 `runtime/interface/git-authorize.mjs` 的 `record`/`consume` 读取；
  - 原件覆盖→`allowed`；缺失/收窄/读不到→`waiting`，缺口码区分 `CONFIRMATION_MISSING`、`AUTHORIZATION_MISSING`、`AUTHORIZATION_NARROWED`、`AUTHORIZATION_UNREADABLE`；owner=关闭 owner/human-confirm owner 与原件 owner；恢复=用原入口补齐或收窄该原件，不自动授权。
- 同一任务、同一计划下，增加/撤窄/删除既有原件后再读，动作必须可观测地在 `allowed` 与 `waiting` 间变化；外部写入不恒为 waiting。
- 物理动作的 `next_action` 兼容字符串与 `action` 由同一分支产生、内容等价，不作为第二动作生产者；AC-STATUS-004 的“不出现在两处”按“只由一个产生分支产生”判，不按表示数量判。
- 物理动作状态由 `resolveActionState`（T002 在既有纯投影 owner 中新增的纯函数：输入动作与既有确认/授权原件的普通值，输出 allowed/waiting/unknown）判定；T002 在其读取层调用，T004 对路线动作调用同一函数；不新增授权制度。原件读取由既有 reader 或 T002 的只读导出完成，纯函数不发 IO。

##### 路线状态聚合

- 适用项=非 `not_applicable` 项。
- 优先级：`in_progress`（复杂且当前不在 build-code）→ `blocked`（任一适用项为 `blocked`，或任一必需外部动作因既有授权/确认原件缺失、收窄、读不到而 waiting）→ `complete`（全部适用项 `complete` 且无缺口）→ `partial`（至少一项 `complete` 或 `partial`，或允许动作可继续）→ `unknown`（无可证结果且无真实阻塞）。
- 上游供件缺失的项是 `unknown/uncovered`，不单独触发 `blocked`；旧件无完整结果且无真实阻塞时保留 `unknown`。
- 三类事实分开，不互相冒充：工作进度、阶段质量、物理交付。审查结论与测试/验收分列；审查通过不能使验收变通过。

#### 公开 status 多给一个派生字段

status 保留所有旧字段与旧语义，只增加一个只读派生字段 `current_close`。
`current_close = { ...deriveCurrentCloseProjection({...}), route_state }`：`current_close.domains` 仍由 `deriveCurrentCloseProjection` 产出且固定形状不变；`route_state` 由 T003（项与路线）/T004（组合层）产生，不在投影函数内部、不改投影固定形状。
旧 `work_status`、`quality_status`、`quality` 不重定义、不删字段。
旧字段禁用清单仍不回流：`completed`、`status_groups`、`product_release`、`quality_gaps`、`release_gaps`、`close_preparation_gaps`、`actionable_now`，以及现有测试固定的 `planning_handoff`、`next_stage`。
status 仍只读，不写 facts、不写任务根、不改旧原件。

##### `domains.stage_quality` 冻结字段（P3 可消费清单）

`current_close.domains.stage_quality` 是既有 status 顶层 `quality` 对象的只读派生拷贝；值必须来自既有 reader 的同一次结果，不另算、不新增源记录字段。P3 只读下面字段，不再向 P1 要“字段名”：

| 字段 | 何时有 | 来源（既有 reader / 旧顶层字段） | P3 用法 |
| --- | --- | --- | --- |
| `status` | 始终 | 旧顶层 `quality_status` / `quality.status`；build-code 来自 `terminalAssessmentQuality`，其它阶段来自 `thinQuality` | 旧质量词，不重定义 |
| `review_origin` | 始终 | 旧顶层 `quality.review_origin`（facts 当前行） | 审查是否运行；不得把审查当验收 |
| `review_result_ref` | 始终，可为 `null` | 旧顶层 `quality.review_result_ref`（facts 当前行） | 审查原件 ref；不因新投影改写 |
| `terminal_assessment_ref` | 仅 build-code 且当前行有终末 ref | 旧顶层 `quality.terminal_assessment_ref` | 终末原件 ref |
| `terminal_assessment` | 仅 build-code 且 `terminalAssessmentQuality` 返回非空 | 旧顶层 `quality.terminal_assessment` 的同值只读拷贝（不重算、不增删字段） | 读 `status`、验收项与缺口；见下 |
| `gaps` | 仅 `terminal_assessment` 存在时 | 逐字复制 `terminal_assessment.gaps`；**无终末时不生成，不用空数组冒“无缺口”** | 质量缺口；路线级缺口另读 `route_state.gaps` |

`terminal_assessment` 的既有子字段（P3 逐名可读，均来自 `terminalAssessmentQuality` 现有返回）：`status`、`terminal_assessment_ref`、`acceptance`（每项既有 `id` / `result` / `refs` / `current_applicability`）、`acceptance_denominator`、`final_report`、`review_conclusion`、`review_result_ref`、`coverage_limits`、`gaps`、`evidence_refs`。`review_conclusion` 与 `acceptance` 分列；审查结论不能变成验收通过。

兼容与历史关系：

- 旧顶层 `quality` 与 `quality_status` 原样保留，旧消费者照读；`current_close.domains.stage_quality` 只是同值派生，不替换、不改名、不回流禁用字段。旧顶层字段与 `stage_quality` 的映射就是上表来源列。
- 无终末或旧记录缺终末时，`terminal_assessment` / `terminal_assessment_ref` / `gaps` 不出现；不补造、不回写历史；P3 据 `status` 与缺失字段显示缺口，不把缺字段当通过。
- 禁止新增源记录字段、第二份质量账或第二个质量 reader。确需新增 `stage_quality` 子字段时，必须先写在既有 reader 的哪个字段/返回上、与旧顶层 `quality` 的对应关系，并同步 AC-STATUS-003/004；本次未新增。

#### 八类状态

- 默认：旧 status 字段与值保持；新 `current_close` 缺省为各域 `unknown`；路线不可判时 `route_state` 为 `unknown`，不默认轻档或完成。
- 空：无 plan 的物理域为 `not_started`；无适用项的路线为 `unknown`；`not_required` 为 `not_applicable`。
- 错误：事实文件损坏走既有报错；可选读面失败报 `unavailable`；新导出缺失按 unavailable/uncovered，不算 RED。
- 加载：status 只读，不挂后台任务，不写缓存。
- 取消：既有授权/确认原件被收窄/取消后，外部动作显示具名 waiting；恢复原件后可观测地回到 allowed。
- 边界：规划不产 build-code 回执；轻档不强迫终末 envelope；复杂不在 build-code 不套轻档。
- 权限：只读动作 allowed；外部写入动作由既有授权/确认原件决定 allowed/waiting；不新增授权制度。
- 竞态：读取时以当次任务身份与当前字节为准；旧引用不追认新事实。

#### P1 验收映射（判据见 Appendix A）

- `AC-STATUS-001` 三条路线各按适用项表重算
- `AC-STATUS-002` 三态与具名动作（既有授权原件可观测）
- `AC-STATUS-003` 旧读面兼容且不新增控制面
- `AC-STATUS-004` 物理投影接真实消费者并暴露动作
- `AC-STATUS-005` 当前 build-code 行只剩一份规则
- `AC-STATUS-006` 证据维度与并发缺失即未覆盖（P1 只判负例）

### P2 审查与测试边界

**P2 场景**（`P2-SCN-*` 为全局编号；原编号 `SCN-*` 保留在括号内）：

| ID（原编号） | 角色 | 真实输入 | 可观察结果 | 失败 |
| --- | --- | --- | --- | --- |
| `P2-SCN-001`（原 SCN-001） | 文档/方案审查者 | 受控文档/方案摘录；不含测试结果键 | 只指出文档/方案问题；带测试结果键的请求被拒 | 读到测试结果或只核字段/格式给通过 |
| `P2-SCN-002`（原 SCN-002） | build-code 代码审查者 | 同一 S0 diff、三字段声明、`execution_files` 实际结果 | 代码/差异 finding；只交 findings，不签验收 | 把声明当结果、签验收、空 findings 当通过 |
| `P2-SCN-003`（原 SCN-003） | run-phase 执行者与独立测试者 | 独立测试回件、代码审派发回执、终末合同 | 测试先回报、代码审后开始、终末 `single_round` | 同批并行、终末新增测试先行、新增轮次 |
| `P2-SCN-004`（原 SCN-004） | A/B 回放作者与 P2 验收读者 | A/B 健康+坏样本；A 文档缺陷、B 代码缺陷 | 坏样本命中具体 finding；健康样本只作对照；空 findings 不算坏样本通过 | 空 findings、健康样本单独、只有边界没有 finding |
| `P2-SCN-005`（原 SCN-005） | 旧记录读者 | 既有旧审查记录路径与 sha | 旧记录按原字节可读；退出重复读需消费者迁接并证等价 | 旧记录读不回、sha 变化、无条件永久双读 |
| `P2-SCN-006`（原 SCN-006） | T008/running owner 与 T009 | 当前运行原件的同一时窗/资源域 | 取到则述；取不到未覆盖；不新增第二份制度 | task 锁/孤立开始时间冒充共享资源 |

#### P2 验收映射（判据见 Appendix A）

- `AC-RTB-001` 文档/方案审不带测试结果，代码审三字段只声明/判据
- `AC-RTB-002` 先测试后代码审，终末 single_round，审查只交 findings
- `AC-RTB-003` 可强制规则落现有检查，旧读法不坏
- `AC-RTB-004` 第 19 问归属与 A/B 回放边界

### P3 页面、路线与交接读回

**P3 场景**（`P3-SCN-*` 为全局编号；原编号 `SCN-*` 保留在括号内）：

| ID（原编号） | 角色 | 真实输入 | 可观察结果 | 失败 |
| --- | --- | --- | --- | --- |
| `P3-SCN-001`（原 SCN-001） | `p3-page-reader`（用户/接手人代读） | 已有规划或轻档页面的 `current_close.route_state` 与页面输出 | 页面显示三态、具名动作、依据、缺口 owner 与恢复条件 | 仍只在终末读状态；显示完成但缺件；动作无主或露出等待中的动作 |
| `P3-SCN-002`（原 SCN-002） | `p3-route-reader`（规划/普通/小改动收口者） | 路线收口时公开 status 的 `current_close`；无页路线用 CLI+handoff | 三条路线都读同一状态与动作；缺件带 owner 与下一步 | 某路线不读；各说各话；把路线步骤留痕当完成；新增步骤/角色/门 |
| `P3-SCN-003`（原 SCN-003） | `p3-handoff-reader`（发布前回读者/接手者） | `stage-handoff` 步骤 2/3/4/7 读取的公开 status 与当次材料 | 交接里「做到哪、还差什么、下一步等谁」与公开状态同源；缺口可打开 | 只在会话里知道；交接不列缺口 owner；把 handoff 变成质量门 |
| `P3-SCN-004`（原 SCN-004） | `p3-review-test-reader`（用户/接手人） | P1 `current_close.route_state` 的分列项 `L-02/L-03/C-01/C-02` 与 `domains.stage_quality`；P2 冻结的判词边界 | 页面/路线/交接分列审查与测试；一个缺件不冒完成 | 审查空 findings 当测试通过；测试绿当审查通过；合并成一个词 |
| `P3-SCN-005`（原 SCN-005） | `p3-legacy-reader`（旧页面读者） | 无 stage 上下文的旧页面与既有终末夹具 | 旧 P5 投影与旧 `stageStatus` 字段仍可读 | 旧页打不开；旧字段改名或删除；为旧页新增页面或数据源 |
| `P3-SCN-006`（原 SCN-006） | `t010-reader`（下游，仅 T008 侧） | 页面/路线/交接里的缺口、影响、owner、恢复条件 | 能打开缺口与恢复条件；规范落点/下轮实际读取由 T010 另判 | 把 T010 下轮读取写进本包 pass；只在聊天里说已更新 |

#### P3 验收映射（判据见 Appendix A）

- `AC-DISP-001` 已有页面消费同一状态并显示三态、动作与缺口
- `AC-DISP-002` 三条路线收口与读回同一状态且不新增门
- `AC-DISP-003` stage-handoff 读回同一状态、缺口 owner 与下一步但不成为质量门
- `AC-DISP-004` 审查与测试分列显示，缺件不互相替代
- `AC-DISP-005` 旧页面/旧读法保留且不新增数据源或控制面

## 打算怎么做？

复用现有读面、既有 reader 与纯投影，把路线项、缺口和动作接到公开 status；审查/测试边界落现有材料入口、合同、流程投影与合同测试；页面、路线与交接只补读回，不新建数据源或控制面。三条线各自修改、互不重建第二套完成账。

### P1 选择的方案与被否方案

选：复用现有读面，把既有项表的结果、缺口和动作投影到公开 status；路线分类为具名纯函数，路线项由既有 reader 读取，复杂路线沿用终末原件；`current_close.domains` 仍由既有纯投影产出，`route_state` 在组合层。

代价：status 新增对物理交付的读，必须处理不可用与性能；新增接口仍需在后续消费者中验证。

被否：新建一套阶段完成服务并同步各路结果。代价是第二账本、双写、事实漂移，违反 `CARD-T008` L22、L104。它只有在跨宿主确需一致持久投递、原账读点缺失且有具名消费者时才成立。

被否：为规划/轻档另造完成判法或默认轻档；项表没有既有 reader 的项写 unknown/uncovered + owner，不用新判法填满。

### P2 方案与边界

审查与测试各走各的判词：文档/方案审不读测试结果；build-code 的 phase 与终末代码审都保留；phase 先独立测试后代码审，终末保持 `single_round`；代码审可读实际结果与代码 diff，但只交 findings；三字段只装声明/判据，实际结果走独立执行原件通道；可强制规则落现有检查与合同测试。不新建控制面、公共命令、完成账、持久 schema、CI 或新审查轮次。

用户 011 把 `skills/wh-review/scripts/dispatch-review.mjs` 与 `skills/wh-review/scripts/simple-review-runner.mjs` 加回 P2 写集，但仅在通道签核要求时用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发；签核义务=wh-review owner + T008 原写主，具体个人未点名；未签核前通道项只能 `incomplete`；schema 仍 DO NOT TOUCH。T003 是证据＋合同测试任务：写任务根 A/B/C 证据与 `tests/contract/review-ab-replay.test.mjs`（gate=该测试；RED=证据缺失/空 findings 当通过；GREEN=证据齐且空 findings 不通过），不改产品代码。

本包承接：需求 2（原需求 8）、需求 4（第 19 问）、需求 6（审查回放；A/B 归 P2，C 归 P1/T009）；原始落点 L348、L313–314/L539、L369、L637+PRD L81。

本包不做：不新建控制面、公共命令、完成账、持久 schema、CI 或新审查轮次；不扩 `providerCoverage` 成运行证据读取；不在审查记录加运行/并发字段；不改共享 `spec.md`、共享 `phases/index.md`、决策日志或旧归档字节；不替 T002 补合同，不替 T007 补真实规划级供件；不承接 P1 的 status/closeout 读面与 P3 的页面/路线/交接显示；不借 scripts 写集改 provider 终态、审查记录字段、结论四值或新增第二控制面。

### P3 方案与边界

复用现有 status、decision-log 和收口证据，状态只从真实原件派生；已有页面、三条 make-decision 路线与 `stage-handoff` 只消费 P1 冻结的 `current_close`（`route_state` 与 `domains.stage_quality`），审查/测试分列按 P2 冻结的判词边界，不读第二数据源；只改已有页面的路线，无页路线沿 CLI 与 handoff；页面沿现有发布命令由原发布者更新。

本包承接：需求 3（原需求 19）、需求 2 的显示面、需求 5 的 T008 侧；原始落点 L297、L313–314/L539、L637+PRD L81；页面范围只改已有页面路线，无页路线沿 CLI 与 handoff，扩大范围回原决定人。

独立接手人的第一次使用读回（规划冷读、独立照卡读回、只留检查句负例）归 P3 的 AC-DISP-003，不新增任务卡或门；P3 不承接需求 6 的 A/B/C：A/B 归 P2，C 归 P1/T009 下游，P3 只显示审查/测试分列，不做回放或整链验证。

本包不做：不新建页面、第二进度账、第二完成判法、公共命令、持久 schema、CI、角色或审查轮次；不新增数据源；不改 P1 的 `current_close`、项表、结果词表或动作授权判定；不改 P2 的审查/测试输入边界、记录字段与顺序；不写规范落点、不写 stage-reflection、不执行下一轮开工读取（T010）；不把 T009 真实整链与 T010 下轮读取当成本包通过条件；不改共享 `spec.md`、`phases/index.md`、决策日志、旧归档字节，不代 T007/T002 补签。

## 阶段大纲：几个阶段，各交什么？

本任务已切 3 个阶段并取得三包 spec-delta 与 Phase 的定稿输入；实施前不再新增阶段。Phase 边界按交付与验收定，不按文件、步骤或人切。

- **第 0 阶段**：不设。无额外前置 Phase；T002/T007/T009/T010 缺件以未决、未覆盖与恢复条件处理，不单列 Phase、不称交付。
- **P1 完成与收口读面**：交公开 `status` 的 `current_close`（三张项表、逐项结果、缺口、`route_state` 与动作）；独立验收以六条 `AC-STATUS` 与真实 status 读回判；依赖 none；与 P2 并行；交给 status/closeout 调用者、T009/T010 与 P3。
- **P2 审查与测试边界**：交材料入口、合同、流程投影与合同测试的边界；独立验收以四条 `AC-RTB` 与 A/B 回放判；依赖 none；与 P1 并行；交给 `wh-review`、`run-phase`、`build-code`、P3 与 T009。
- **P3 页面、路线与交接**：交已有页面、三条 make-decision 路线与 `stage-handoff` 的同一状态读回与审查/测试分列；独立验收以五条 `AC-DISP` 与真实页面/读回判；依赖 P1、P2 已实现并冻结接口；交给页面/路线/handoff 读者、用户、T009/T010。

## 谁先谁后？

P1 与 P2 没有功能前置，写集不相交，可并行；P3 必须消费 P1 的 `current_close` 与 P2 的判词边界，待两者实现并冻结接口后开工。

- **P1**：内部 T001 → T002 → T003 → T004 串行，为免并行半成品污染门禁回执；T004 最后合并并重读全部当前字节。与 P2 并行，不共享写集。P3 消费 P1 的结果。
- **P2**：内部 T001 与 T002 写集不相交，可并行；T003 依赖 T001/T002，写任务根证据与 `tests/contract/review-ab-replay.test.mjs`，不改产品代码；与 P1 并行，不共享写集。P3 消费 P2 的合同、本地样例与审查/测试分列边界；T009 消费 P2 的边界合同与正反样例。
- **P3**：内部 T001、T002、T003 写集与测试文件互不重叠，可并行；整体依赖 P1/P2 当前代码可读且接口冻结；共享 `quality/evidence/build-code/P3/acceptance/<AC-id>/` 由未参与实现的 `p3-acceptance-verifier` 在三任务汇合后统一写。P3 不反向要求改 P1/P2。
- **T009/T010**：T009 在 T008 本地结果汇出后做真实整链、故障与并发复验；T010 在 T008/T009 收口后经正常 handoff/下一轮入口读取缺口与恢复条件。两者不计入 P1/P2/P3 的 pass；T008 不把本地绿当整链绿。
- **真实发布门**：P3 的 `AC-DISP-001`/`AC-DISP-002` 要求按 T008 L129–L132 的既有发布路径由原发布者产出当次页面并实际打开；若本次无真实规划页可跑，记 pending、owner=T007/T009，不写通过。

## 还有什么没定？

### 风险

#### P1 风险

- **风险**：status 增加物理/规划读面后在真实仓库上变慢或抛错。**缓解**：每域独立读取，缺件与读失败成为域状态或缺口；原 status 字段在任何失败下都不被替换。
- **风险**：物理输入来自两套读取而结果漂移。**缓解**：T002 暴露同一次读取的 `physical_input`，T004 只用它调用投影一次；动作只在投影 owner 一处产生。
- **风险**：路线分类把设计阶段复杂任务当轻档。**缓解**：分类用任务类型/已声明级别/显式 `--stage` 的纯函数；复杂不在 build-code 保持 complex + in_progress；未声明级别为 unknown；`--stage` 与 facts 冲突显示缺口。
- **风险**：授权判定恒 waiting 或越权。**缓解**：只读既有确认/授权原件，覆盖才 allowed，缺失/收窄 waiting；撤/恢复原件可观测；不新增授权制度。
- **风险**：并发载体未确认导致执行项全 unknown。**缓解**：按冻结决定保留 unknown/uncovered + owner，不伪造正例；T009/运行 owner 在第一次真实并发验收前补载体与正例。

#### P2 风险

- **通道核定卡住**：`execution_files` 进 allowlist 需要 wh-review owner 与 T008 原写主核定；用户 011 已把 scripts 加回写集但未点名具体签核人；未核定时不能把入口写成已改。缓解：先保留三字段声明语义与流程顺序；通道项记 `incomplete`，owner 回原写主待点名；scripts 只在签核要求时用于单个顶层 `{ref,sha256}` 的解析/派发；schema 仍 DO NOT TOUCH。
- **旧测试断言被改坏**：`acceptance-plan.test.mjs` 等现有测试固定了「可并行」；改顺序要同批改合同测试并保留旧 RED/新 GREEN 原件。缓解：先记录旧断言与新断言、用户确认 U-05；不改测试断言消音。
- **语义无法自动判**：三字段是自由文本，脚本不能可靠判断其中有没有“结果”。缓解：本包只固定键与入口行为、合同语义和测试；不假装能机器识别文字内容；审查内容由合同测试/独立读回。
- **审查记录越界**：有人顺手把运行/并发字段加进审查记录或 `providerCoverage`。缓解：合同测试反向断言记录字段与 `providerCoverage` 行为；`providerCoverage` 不触碰。
- **终末顺序误解**：用户要求 phase 先测试后代码审，终末保持 `single_round`；不要把终末也改成新的测试先行 gate。缓解：终末合同与测试明确保留原顺序。
- **上游缺件**：T002 合同、T007 真实规划级供件未交；本包只能按当前入口与代码基线。缓解：相关项保持 `unavailable`/`incomplete`，owner=T002/T007。
- **A/B 证据空壳**：`review-ab-replay` 只固定证据存在/格式与空 findings 不作通过；具体缺陷是否命中由 `p2-acceptance-reader` 人读，测试绿不能替代。缓解：AC-RTB-004 保留坏样本命中具体 finding 与健康样本不误报的判据；provider 不可用记 `unavailable`。

#### P3 风险

- **页面每次都读状态可能影响旧页或测试**：无 stage 上下文的旧页保持旧投影；有 stage 上下文但缺 `current_close`/status 不可读时显示当前状态缺口与 owner，旧投影只标历史；非终末读取失败不抛错打断旧页；终末身份/质量失败保留原报错。若旧测试断言被新触发改变，先停并核对是否误改旧语义，不通过删断言求绿。
- **P1/P2 接口尚未在代码出现**：P1 的 `current_close.route_state`/`domains.stage_quality` 与 P2 的审查/测试边界目前只在规格与 Phase。P3 实施前等 P1/P2 交付；若实现字段与冻结接口不一致，停在映射层，回 P1/P2 owner 与 lead，不用猜测或旁路读取补字段；`domains.stage_quality` 子字段名已由 P1 冻结（`status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`）；只消费冻结字段，列表外字段不自行假定，缺字段记 owner=P1 接口缺口。
- **显示面变成新门或新页面**：路线/交接补读可能被读成新步骤、质量门或要求无页路线也出页。合同测试与验收固定「不新增步骤/角色/门/页面/发布者」；扩范围回原决定人。
- **审查/测试被合并**：显示映射若从任一字段推导另一类结果，会重现混判。合同测试固定两个单缺样本与审查空 findings/测试绿不能互证；缺件只写 owner。
- **旧终端标签与当前路线状态并存**：旧 `最终复验通过` 是既有终末信号，`current_close.route_state` 是当前路线状态；两者不互相冒充。旧标签原值保留并按旧名可读，以独立历史/兼容块与只读显示标记呈现；页面必须显示当前三态与缺口，不能只凭旧标签宣布完成。

### 回退

**P1 回退**：还原本包改动的文件；旧 status、旧 readers、旧字段保留。无持久状态需要迁移，无外部写入需要补偿。T004 合入后若需回退上游，先撤 T004 的消费接线，再撤 T002/T003；回退以同一旧 fixture 的 status 读数与改动前一致为准。

**P2 回退**：只撤本包写集内的 hunk；保留其他包、旧原件与失败原件。若 `execution_files` allowlist 变更破坏旧请求：撤回该变更，恢复原行为，通道项保持未覆盖；不删除旧记录，不改旧字段。若顺序文本变更导致现有合同测试失败且无法同批更到新语义：回退到原文本并记录测试缺口，不通过放宽测试求绿。若 scripts 通道改动导致旧派发/记录失败：撤回该 hunk，恢复旧行为并保失败原件，通道项保持 `incomplete`；若 `review-ab-replay` 证据空壳/格式不合，撤回 T003 的测试与证据布置并记 `incomplete`，不用空 findings 顶替。回退不撤销用户已确认的需求边界；未解项带 owner 与恢复条件。

**P3 回退**：只撤本包写集内的 hunk；保留 P1/P2、其他包、旧页面、旧原件与失败原件。页面读取/映射如破坏旧页或旧测试，先撤 `build-page-data.mjs`/`overview-template.html`/`answer-as-page/SKILL.md` 的本次 hunk，恢复旧 P5/终末映射，保失败原件。路线/交接文字如被读成新门或导致旧路线合同测试冲突，回退该文件本次 hunk，保留冲突的旧断言与失败原件，不删测试求绿。回退不撤销用户已确认的页面范围、审查/测试分列与 T008/T010 边界；未解项带 owner 与恢复条件。

### 未决与具名缺口

#### P1 未决

1. **T002 合同与旧行为基线缺**：owner=T002 作者；影响本包引用合同与基线、纯判断归属；恢复条件=T002 交付五要素合同与旧行为基线；本包先保当前入口基线；不把 T002 主张写成完成。
2. **T007 真实规划级供件缺**：owner=T007 作者/下一次真实规划级任务；影响规划真实走查/交接/接手读回项；恢复条件=真实规划级运行、确认、调研消费与接手读回原件落盘；本包项 P-07/P-08 保持 unknown/uncovered。
3. **并发背景载体**：owner=T008 读面 owner 与 T009/运行 owner；影响执行证据与复杂终末的完成判定；P1 不验收正例、不新增字段，取不到即 unknown/uncovered；恢复条件=确认同一时窗与资源域的既有载体，或由 T009/运行 owner 交真实并发原件；复核时点=第一次真实并发验收前。
4. **路线子档与复杂进入前判法（已决）**：2026-12-15 lead 决定 3 已定：任务类型+已声明级别+显式 `--stage` 分类；复杂不在 build-code 保持 complex + in_progress，不套轻档；`--stage` 与事实冲突显示缺口。本项关闭，不再作为未决。
5. **T009 后复验**：owner=T009 与 T008 收口负责人；影响整链结论；本包独立验收只覆盖本地三项表与夹具；恢复条件=T009 真实整链与故障原件交回后，由独立验收者经同一 status 读回。

#### P2 未决与具名缺口

| 缺口 | 影响 | owner | 恢复条件 |
| --- | --- | --- | --- |
| 执行通道 `execution_files` 未与 `stage-materials` allowlist 统一，且实际 bytes 到 packet 未证 | 代码审无法证明“能读实际结果”；只能保留声明与 diff | wh-review owner + T008 原写主 | 两处键集一致、值=单个顶层 `{ref,sha256}`、预检/派发通过、合同测试证明实际 bytes 进 packet、签核人具名并签核后重判 |
| 通道签核人未具名（用户 011 选择指定签核人但未点名具体个人） | 通道项不能写通过；不执行需要签核的动作 | wh-review owner + T008 原写主（由 lead/用户点名） | 具体签核人具名并签核原件在场；未具名前通道项保持 `incomplete` |
| `test_summary` 无独立生产方 | 不能把它当实际结果通道；生成声明是空位 | wh-review owner + T008 原写主 | 明确 producer 或由 owner 决定保留为旧声明；不新增第二套证据 |
| T002 合同未交付 | 合同边界只能借当前 `specs/api/contract.md` 与既有入口 | T002 owner | T002 交五要素合同与旧行为基线 |
| T007 真实规划级供件缺件 | 不能把规划真实走查/整链当成本包已验 | T007 owner | T007 交真实规划走查与消费原件 |
| T009 真实整链/并发原件未交 | C 的真实整链与并发只能记未覆盖 | T009 owner | T009 交真实整链、故障与并发窗口原件 |
| P1 status/closeout 新读面未交 | C 的 status/closeout 新读面只能记未覆盖；本包不写 P1 | P1 owner + T009 | P1 交 status/closeout 读面、T009 交整链后独立读回 |
| L369 运行/并发背景分存延后项 | P2 不新增第二份制度；当前运行原件仍须同一时窗/资源域的可回查并发背景；取不到未覆盖；不能用 task 锁/孤立开始时间冒充 | T008/running owner + T009 | 第一次真实并发验收前，由 owner 评估是否需要分存、触发、费用/决策条件与恢复条件；不改变当前复核义务 |
| A/B 回放真实 provider 不可用 | A/B 的坏样本 finding 可能 unavailable；不以空 findings/健康样本替代 | A/B 回放执行者 / 原 provider owner | 重新提供真实可用来源并保原失败；P2 记 incomplete |

#### P3 未决与具名缺口

| 缺口 | 影响 | owner | 恢复条件 |
| --- | --- | --- | --- |
| P1 `current_close` 代码未交付 | P3 页面/路线/交接没有可消费的冻结 DTO | P1 作者 / lead | P1 按 Phase 交付 status `current_close` 与冻结接口；P3 重读当前字节 |
| P1 `domains.stage_quality` 内部子字段名 | **已关闭**：P1 已冻结 `status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`；P3 只消费冻结字段，当前审查/测试列仍只读 route_state 项 | P1/P3 | 已核对 |
| P2 审查/测试边界代码未交付 | 显示面分列的判词边界与旧记录边界只能按规格夹具；P3 仍只读 P1 `current_close`，不读 P2 记录作输入 | P2 作者 / wh-review owner | P2 按 Phase 交付合同测试与接口；P3 重读 |
| 真实规划页发布回件未交 | AC-DISP-001/002 的真实发布入口只能标 pending，不能写通过 | T007/T009 owner | T007 交真实规划级供件、T009 交真实整链发布原件；T008 重读并按原发布命令产出当次页面后打开 |
| T009 真实整链/并发原件未交 | 页面/路线/交接只能证本地显示映射；真实整链不在本包 | T009 owner | T009 交真实整链、故障、并发原件；T008/T009 二次复验 |
| T010 规范落点与下轮实际读取未交 | T008 只交可打开缺口/影响/owner/恢复条件 | T010 owner | T010 经正常 handoff/下一轮入口实际读取并改变开工动作 |
| T007/T002 上游缺件 | 规划真实走查与合同基线保持未覆盖 | T007/T002 owner | 原 owner 交真实规划级供件与合同原件 |
| 无页路线页面范围 | 无页轻档不新增页面；如产品承诺要求统一页面，需原决定人改范围 | lead/用户 | 用户明确扩大页面范围后再另议；本包不自行扩 |

### 合并发现的冲突与缺口

以下为 2026-12-15 修订后的状态；完整记录、owner 与恢复条件仍以任务根 `quality/evidence/build-code/spec-merge-gaps.md` 与各 Phase 为准。未确认项按各包边界保守读取，不扩范围：

- P1 已冻结 `domains.stage_quality` 字段清单；P3 已按冻结清单更新并移除“子字段未冻结”缺口；质量摘要只消费冻结字段，当前审查/测试列仍只读 `route_state` 项。P1 主 oracle 保持 `ORACLE-STATUS-SURFACE`。
- `decision-log.md`「拆包与方向审」已记用户对最终 3 包/F7/F10 的确认；原件 `quality/evidence/decision-log-refs/talk/2026-12-15-009-breakdown-and-f7-f10-confirmation.json`；P1 oracle 对齐用户接受原件 `...-010-p1-oracle-confirmation.json`。G-02 已关闭。detail/whole 审回件已读并在本稿处理；本轮不重派审查，不宣称 detail/whole 审通过。
- **G-03：scripts 已按用户 011 回写集**。P2 写集含 `skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs`，但仅在通道签核要求时用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发；`runtime/review/schemas/stage-materials.schema.json` 仍 DO NOT TOUCH，若需 schema 回 owner 另批。签核义务=wh-review owner + T008 原写主；用户 011 未点名具体个人，未签核前通道项只能 `incomplete`。P2 写集 20 路径与 P2 Phase 机器字段、`phases/index.md` P2 行一致。
- **G-04：Appendix A 模板标签已补齐**。15 条 AC 均有「落点」「判定方式」「判定时点」「环境与数据」「谁判」「承接」「资源来源」「为什么不能再简」与成本七字段（executor/estimate_min/hard_cap_min/resources/observation/retry_cap/evidence_tier）；P1/P2/P3 原审缺失项已按既有验证、证据与 Phase 验收补。Phase 与派发预算未给分钟数，`estimate_min`/`hard_cap_min`/`retry_cap` 记 `未设/未估（owner=lead/原 AC 作者）`，不编造数值；owner 补齐前不当作已给预算。
- **G-05：验收对象机器区已补齐**。见「验收对象是什么？」的 `#### 验收对象` JSON 与唯一 `checkAcceptanceObject` producer；workspace 为当前工作树绝对路径，service/route/state 为当前真实入口与实施前阶段，viewport 是页面目标计划值、尚未观察，CLI 分支无 viewport；结构检查输入/上下文/结果保存任务根 `quality/evidence/build-code/acceptance-object-check.json`，不认证来源事实、适切性或已观察。
- **G-06：逐 AC 证据/测试计划已补齐**。Appendix A 每条 AC 有证据计划七项与测试计划四要素，只引用该 AC 既有「验证/通过/失败/证据」、所属 Phase 的 gate_cmd/oracle 与验收判者，不另建第二份验收计划；全局验证策略保留测试面与配对判定器。
- P1 无 SCN 表：具名例外，owner=模板 owner/lead；用路线场景行锚与项表作场景锚，未补造 SCN；P1 的 FR/PFACT/场景绑定与 PFACT→FR/AC 反查见 Appendix B「P1 FR/PFACT/场景绑定」。
- 仍开放的未决/缺口：T002 合同、T007 真实规划级供件、T009 真实整链/并发、T010 规范落点与下轮读取、P2 通道具体签核人、A/B 真实 provider、P3 真实规划页发布回件；对应项按 `incomplete`/`unavailable`/`pending` 与具名 owner 记录，不写成通过。
- F-11 长行整理未完成：FR 行为/失败段落仍有超长单行，未删事实；owner=lead/spec 作者，恢复条件=按 `skills/material-writing/SKILL.md` 逐句拆分后重跑形状检查。

## 实现设计（全局权威）

本节消费 P1/P2/P3 已定稿的 `spec-delta` 与 Phase，不再决定产品目标；四节分别回答“改哪里、接口与失败是什么、每项需求落到哪个阶段与 oracle、怎么验证与证明到哪”。缺源事实保持 unknown 与 owner。

### 代码锚点

#### P1 代码锚点

- `tools/cli/stage-runtime.mjs:3388-3407` 的 status 分支；现状只读材料、质量词和 facts，无逐项结果与动作。
- 同文件 `:1277-1289` 的 `currentBuildCodeRow` 与 `runtime/task/delivery-claims.mjs:981-988` 的 `currentBuildCodeStageRow` 是同一「按 cursor 时间取最近行」规则。
- 同文件 `:2588-3064` 的 `terminalAssessmentQuality`、`:3118-3133` 的 `thinQuality`：现有质量判法与读点。
- `runtime/task/delivery-claims.mjs:861` 的 `readCloseoutConsumers`、`:990` 的 `readDeliveryClaims`：现有复杂路线读判；`:1182` 的 `not_required` 只记不适用。
- `runtime/stage/current-close-projection.mjs:263` 的 `deriveCurrentCloseProjection`：三域纯投影；现状无生产消费者。
- 同文件 `:113` 的 `derivePhysicalDeliveryStatus`：六态物理判断，失败步骤分支已有 `next_action`（`:217`、`:227`、`:235`）。
- `core/task-close.mjs:817` 的 `inspectDeliveryCloseState`；现有返回只带 `physical_delivery_status`，不带动作。
- `core/task-close.mjs:737-760,588-593` 的 `acceptedConfirmation` / `authorizationForPlan`，以及 `runtime/interface/human-confirm.mjs`、`runtime/interface/git-authorize.mjs` 的既有记录读写。
- `tools/cli/task-close.mjs:40`：`status` 原样返回 `inspectDeliveryCloseState` 的完整对象，不裁剪新增字段。
- `runtime/stage/planning-evidence.mjs:217-248` 的 `judgePlanningSteps` 只覆盖步骤 2–5；`tools/cli/check-stage-steps.mjs:123,199-266` 的报告字段 `steps[].judgment/state/gap` 与 pass set `已完成`/`已留痕` 覆盖能读到的 6–11 步。
- `runtime/stage/stage-content-contracts.mjs:35` 的 `readTaskTypeFromDecisionLog`；`tools/cli/stage-runtime.mjs:63-66` 的 `declaredLevel`。
- `tools/cli/check-specs-archive.mjs:7-14` 的最近 close plan 选择规则**只作旧读法参照，不改其字节**；新选择器放 `core/task-close.mjs`。
- 测试：`tests/contract/status-derivation.test.mjs`、`tests/contract/four-domain-close-status.test.mjs`、`tests/contract/light-close-confirm.test.mjs`。
- 新增/目标符号：`classifyRoute`、`readRouteCompletion`、`latestDeliveryClosePlanRef`、`readActionAuthorization`、`resolveActionState`；既有 `currentBuildCodeStageRow`、`deriveCurrentCloseProjection`、`derivePhysicalDeliveryStatus` 保留。

#### P2 代码锚点

- `runtime/review/stage-materials.json:366-416,623-644` 的 build-code phase/terminal 与 run-phase unit 材料键；目标增加可选 `execution_files`，三字段只作声明/判据。
- `skills/wh-review/scripts/dispatch-review.mjs:64` 的 run-phase 必填 `execution_files`；全仓仅此一处出现该键。
- `skills/wh-review/scripts/review-materials.mjs` 的 allowlist 与 `resolveMaterialRefs`（只解析顶层 `{ref,sha256}`，不递归数组/嵌套）；`runtime/review/schemas/stage-materials.schema.json:314-363` 只要求字符串数组，尚未列 `execution_files`。
- `runtime/review/review-record-route.mjs:73-84` 的 `providerCoverage` 只归 `material_coverage` 与 provider 终态；本包保留、不扩成运行证据/并发读取。
- `skills/wh-review/contracts/build-code-phase.md:87`、`build-code-terminal.md:30`、`provider-protocol.md:4,51-59`、`skills/wh-review/SKILL.md:39`、`references/review-points.md:48`、`skills/run-phase/SKILL.md:71,99,259`、`workflows/build-code/SKILL.md:83`、`steps.json:129,210`、`skills/run-phase/references/roles.md:6-7`、`parallel-and-cursor.md:14` 的现状口径与目标边界。
- 测试：`tests/contract/acceptance-plan.test.mjs:520-552`（旧并行断言）、`tests/contract/terminal-chain.test.mjs`；新增 `review-test-boundary.test.mjs`、`review-test-order.test.mjs`。
- 既有旧记录样例：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json`（sha256 `a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef`），只读。

#### P3 代码锚点

- `skills/answer-as-page/scripts/build-page-data.mjs:684-713` 的 `buildPageData` 与 `stageStatus`：当前只在 build-code 行有 `terminal_assessment_ref` 时调用公开 status。
- `skills/answer-as-page/templates/overview-template.html:1054-1058,1113` 的 `stageStatusHtml` 与头部阶段栏。
- `skills/answer-as-page/SKILL.md:99` 把公开状态读取限定在 build-code 终末；目标扩到已有页面路线。
- `workflows/make-decision/flows/planning/SKILL.md:157-171`、`normal/SKILL.md:118-128`、`small/SKILL.md:110-127` 的既有收口/交接文字。
- `skills/stage-handoff/SKILL.md:39-53,91-97,166` 的交接派生与非质量门边界；不改其 facts 写入、schema、发布令牌、13 区块与七阶段值。
- 目标符号：`buildPageData`、`routeStatusView`（页面模块新增的纯映射，不是公共命令）、`stageStatus`、`stageRuntimeCliMain`；P1 的 `current_close.route_state`（含 `stage_source`）与 `domains.stage_quality`；项 `L-02/L-03/C-01/C-02`；P2 判词边界（不提供数据字段）。
- 测试：`tests/contract/answer-as-page-skill.test.mjs`、`cockpit-autogen.test.mjs`、`cockpit-event.test.mjs`、`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs`；新增 `page-display-surface.test.mjs`、`route-display-surface.test.mjs`、`handoff-display-surface.test.mjs`。

路径与行号是 2026-12-15 生成时刻快照，会漂移，不作为合同；合同是文件与符号，实施前按当前字节重读。先读 status/读面与现有 reader，再读投影与关闭读点；读取顺序见「开始前读什么？」与各 Phase。运行条件：Node ESM 与 Vitest；实际版本、依赖和入口按仓库查证；门禁命令见各 Phase 与「全局验证策略」。

### 接口与失败语义

#### 全局边界

- 选择的架构方案：P1 复用现有读面、既有 reader 与纯投影，把项表结果、缺口和动作投影到公开 status；P2 在现有审查材料入口、合同、流程投影和合同测试上表达审查/测试边界；P3 只消费 P1 的 `current_close` 与 P2 的判词边界，补已有页面、路线与交接的读回。三条线都不新建第二控制面。
- 模块职责：P1 的 `tools/cli/stage-runtime.mjs` 组合 status，`runtime/task/delivery-claims.mjs` 读 claims/closeout 与路线项，`runtime/stage/current-close-projection.mjs` 做物理与三域投影，`core/task-close.mjs` 读物理、授权与确认原件；P2 的材料入口/流程只表达声明/判据、顺序与 findings 边界；P3 的页面/路线/交接只做显示映射与读回，不裁决完成。
- 数据与控制面：不新增持久 schema、公共命令、CI、完成账、角色或审查轮次；`current_close` 与 `route_state` 只读派生、不写回、不持久化。
- 全局 NEW/MODIFY：只限三包写集；DO NOT TOUCH 包括各包禁止改动、共享 `spec.md`/`phases/index.md`/决策日志/其他 Phase/旧归档字节、`runtime/task/task-store.mjs` 与任何 facts 写面、既有审查/关闭/页面发布令牌与事件。写入集的唯一作者输入是 `phases/index.md` 的 Execution Index「写入集」列；本节保留包级写集说明与禁止边界，不另生第二写集；二者不一致时回原 writer 与 lead。
- 输入与输出总链：公开 `status --stage` → P1 `current_close`（`domains` + `route_state`）→ P3 页面/路线/交接显示；独立测试回件与代码 diff → P2 审查入口 → 只 findings；测试/验收/status 读面另外产生行为通过，不由审查产生。
- 回退：各包只撤本包 hunk；详「还有什么没定」的「回退」。无持久状态迁移与外部写入补偿。

#### P1 公开 status 与 `current_close`

派生形状（选择 `current_close = { ...deriveCurrentCloseProjection({...}), route_state }`）：`current_close.domains` 仍由既有 `deriveCurrentCloseProjection` 产出，`route_state` 在顶层由 T003/T004 产生，不放进投影内部，不改投影固定形状。

- `schema_version`、`task_id`、`producer`、`domains`、`root_causes`、`named_refs`、`stage_reflection`、`status_matrix`、`identity`、`source_completeness`、`close`：`deriveCurrentCloseProjection` 的既有固定形状，不新增、不改名。
- `domains.work_progress`：T004 传入的既有工作进度数据；路线项不放这里。
- `domains.stage_quality`：冻结字段、来源与兼容见「做成什么样」→「公开 status 多给一个派生字段」的冻结字段表；只有旧质量词 `status`、`review_origin`、`review_result_ref`、终末 `terminal_assessment`/`terminal_assessment_ref` 与 `gaps`，值取自既有 `quality`/`quality_status`，不新增源记录字段。
- `domains.physical_delivery`：现有六态、失败步骤、缺失事实与动作（含 T002 新增结构）。
- `route_state`（顶层，**不在投影固定形状内**）：
  - `schema_version`: `route-state.v1`；
  - `producer`: `readRouteCompletion`（T003 项）/`status`（T004 组合）；
  - `route` / `subroute` / `stage` / `stage_source`（只写 `status --stage`）；
  - `state`: `complete` / `partial` / `blocked` / `unknown` / `in_progress`；
  - `items`: 项表结果（含 `id/title/result/coverage/source_refs/gaps/action`）；
  - `gaps`: 路线级缺口与上游 uncovered（含 owner、恢复条件）；
  - `actions`: 路线动作；`source_refs`: 路线级原件引用。
  - 谁写：T003 产项与路线判定，T004 合并并补 `producer`/`stage_source`/读取失败缺省；谁读：status/closeout 调用者、T009/T010、P3、验收者；缺省：路线不可判时为 `route=unknown`、`state=unknown`、空项 + `ROUTE_UNKNOWN`/`ROUTE_READER_UNAVAILABLE` 缺口，不默认完成或轻档；不持久化。
- `route_state` 只读派生，不写回、不持久化；`current_close` 不改变 `deriveCurrentCloseProjection` 的固定形状测试。

每条路线项至少含：

- `id`、`title`、`result`、`coverage`。
- `source_refs`：既有 reader 符号/gap 与可打开原件 ref（必要时 sha256）。
- `evidence_dimensions`：身份、位置、起止、输入、输出、实际使用者/前后动作、资源域/并发；只有既有原件给出的维度才写；判法要求而缺失的维度成为缺口。
- `gaps`：代码、说明、owner、恢复条件。
- `action`：按动作对象字段；缺字段为 unknown + owner，不编造。

物理动作的只读输入（T002，不扩持久 schema）：

- `derivePhysicalDeliveryStatus` / 投影的 `close` 输入可加只读 `source_ref`、`plan_ref`、`actor`；`actor` 由调用入口的既有角色/原件传入（缺则 `actor=unknown` + owner，不编造人名）；
- `inspectDeliveryCloseState` 把 `plan_ref`、可打开 `source_ref`、`actor` 放进 `physical_input`；缺少字段→物理动作 unknown/缺口 + owner + 恢复条件；
- 物理动作状态、路线动作状态均由既有确认/授权原件判定，规则与函数见「做成什么样」→「动作、授权与等待」；
- 旧调用方不传新字段时，旧字段与六态保持，新增字段缺省为 unknown + 缺口，不改成完成。

#### P1 失败语义

- 必需原件缺失、不可读、身份或版本不符：该项不成立，带缺口与 owner。
- 物理读取失败：物理域 `unavailable`，保留原因，不影响旧字段。
- 身份不足：物理域 `unknown`；路线状态同样不猜。
- 事实文件或当前任务身份损坏：沿用现有 status 真实报错，不吞异常。
- 可选路线读面不可用：该域报 `unavailable` 或 `unknown`，不退化为完成。
- 路线项 reader 异常或新导出缺失：按合同记 `unavailable/uncovered`，不算 RED，也不写成已验。
- 不新增错误码映射表；沿用既有读者的码与说明，新缺口码只在读面新增。

#### P2 审查材料接口

| 字段 | 所属审查面 | 只装什么 | 不装什么 | 怎么被读 |
| --- | --- | --- | --- | --- |
| `test_evidence` | build-code phase、run-phase unit | 声明测试面：受影响文件/用例、字面命令、输入/夹具、oracle、AC 映射、声明的覆盖限制 | 退出码、原输出、pass/fail、覆盖率结果 | 审查者按声明判断代码/差异；不据此签验收 |
| `test_context` | build-code terminal | 逐 Phase 测试声明与覆盖限制的汇总 | 实际结果 | 终末代码审的代码判断上下文 |
| `acceptance_evidence` | build-code terminal（可选） | AC 判据、验收对象声明、预期证据类型 | typed result（pass/fail 等） | 终末代码审的判据上下文 |
| `execution_files` | build-code phase/terminal、run-phase unit | 单个顶层 `{ref, sha256}`，指向由测试/运行 owner 生产的合并实际结果文件（真实命令回执/输出/验收结果，不是仅 ref 列表） | 数组/嵌套 ref、新的语义结论、验收通过判词 | 现有 `resolveMaterialRefs` 解析顶层 ref；provider packet 收到实际 bytes；不签验收 |
| `test_summary` / `final_test_summary` | generated / optional 声明 | 保持旧字段可读；当前没有独立生产方 | 不作为实际结果通道，不据此声称已读结果 | 具名缺口，owner=wh-review owner + T008 原写主 |

`runtime/review/schemas/stage-materials.schema.json:314-363` 的 `rule` 对 required/optional/generated/forbidden 只要求字符串数组，`phaseRule` 只要求 required 含 `test_evidence`；向 optional 增加 `execution_files` 不需要改 schema。若检查器或 owner 要求改 schema，停该项并记缺口，不越权改。

`execution_files` 只允许单个顶层 `{ref,sha256}`；现有 `resolveMaterialRefs` 不递归数组/嵌套 ref，provider 只读 packet。多文件由测试/运行 owner 合并成一份可读文件；若必须改 `resolveMaterialRefs`/`review-materials.mjs` 解析器来读多文件，先停下交 owner/用户，另列文件与 gate，不在本包偷改。合同测试须证明解析后的实际结果 bytes 进入 provider packet，不只是 allowlist 放行。

#### P2 失败语义

- 文档面出现测试结果键或 `execution_files`：入口按现有材料 allowlist 返回 `MATERIAL_FORBIDDEN`，派发前停止，不取得审查结论。
- 代码面缺当前 profile 的必填声明字段：入口按现有预检返回 `MATERIAL_INCOMPLETE`，派发前停止；不能把空声明当通过。保留现有 required/optional 位置；terminal 的 `acceptance_evidence` 可省略。
- 通道未核定：`execution_files` 不在 allowlist 时，代码审只能读 diff 与三字段声明；不得写“已读结果”；通道项与 AC-RTB-001 记 `incomplete`，owner=wh-review owner + T008 原写主；不得把入口已改写成完成。签核义务=wh-review owner + T008 原写主；用户 011 未点名具体个人，具体签核人未具名/未签核前不执行需要签核的动作（allowlist 写入、为通道修改 scripts、声明入口已通），不得代签；scripts 已按 006/011 进写集，但仅在签核要求时用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发；schema 仍 DO NOT TOUCH。
- 通道已核定但值不是单个顶层 `{ref,sha256}`：按现有入口拒绝或无法解析，记 `incomplete`；不得改解析器或把数组/嵌套 ref 写成已通。
- 当前 profile 的必填 `execution_files` 缺失：按现有入口返回 `MATERIAL_INCOMPLETE`；terminal 的 `execution_files` 是可选，省略时审查可以运行，但必须写明“结果未读”，不能据此签行为通过。
- `execution_files` 已提供但不可读：按现有入口材料失败口径保原失败；若审查仍能在 diff/声明上给出 findings，实际结果与行为覆盖仍记 `incomplete`/`unavailable`，owner=材料提供者；不伪造已读或通过。
- 审查输出：只交 findings；空 findings 不是通过，provider 失败/取消/无效输出保原失败。
- 顺序事实：不新增机器顺序门；流程文本与合同测试固定顺序；独立验收从独立测试回件交回早于各代码审派发/开始、且测试与审查输入同属 S0 的既有原件读回；覆盖 Standards、Spec 与 OCR；读不出记 `incomplete`。
- 旧记录：旧记录里的 `test_evidence`/`test_context` 即使包含结果，仍按原字节可读；不改写，不回填。

#### P3 页面公开状态接口

- **调用者**：`skills/answer-as-page/scripts/build-page-data.mjs` 的 `buildPageData`。
- **输入**：既有 `taskPath`、认证任务身份（manifest）与页面已持有的当前 stage 上下文（现有 `positionRow.stage`）。页面没有 stage 上下文时不新增公开状态调用，保持旧投影；有 `terminal_assessment_ref` 时保留既有 build-code 读取，并按同一次 DTO 补充路线状态。同源检查以调用者显式 `--stage` 与 P1 的 `STATUS_STAGE_CONFLICT` 缺口为准；同任务同阶段只是必要条件且必须同时无该冲突缺口；`route_state.stage` 回显与 `stage_source`（P1 语义：只记录显式 `status --stage` 来源）都不单独自证；出现冲突缺口标非同源、不判完成。
- **调用**：既有 `stageRuntimeCliMain(['status','--action=begin','--stage=<该页面上下文>', ...])`；不新增公共命令，不改变 status 动作集。
- **读取范围**：当前状态、质量摘要与当前分列只读 `status.current_close.route_state` 的 `state/items/gaps/actions/source_refs`、`current_close.domains.stage_quality` 与项 `L-02/L-03/C-01/C-02`；质量摘要只取 `domains.stage_quality` 的既有质量词、审查事实、复杂终末验收项与缺口，P1 已冻结的 `stage_quality` 子字段名列表（`status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`）；只消费这组字段，列表外字段不自行假定，缺字段名记 owner=P1 的接口缺口与恢复条件；当前分列只取 route_state 项，不用 stage_quality 子字段补列；旧顶层 `quality`/`terminal_assessment` 只作历史/兼容显示或旧页回退，不作当前分列/质量摘要输入；不直接读 `facts`、`claims`、`quality/tests` 或 `quality/reviews` 来重算完成。
- **输出形状**：旧 `stageStatus` 字段保留；有 `current_close` 时增加路线状态块：`route_state`（原 DTO 子集）、`route_label`（完成/部分完成/阻塞/未证明/进行中）、`items`、`actions`、`gap_details`（含 code、说明、source_refs、影响、owner、恢复条件）、`quality_summary`（只读派生显示字段，只取 `current_close.domains.stage_quality` 的既有内容）、`review`、`test`（各含状态、来源、缺口；只读派生显示字段，由 P1 `route_state` 项与 `domains.stage_quality` 映射，不写回 facts/review/acceptance 或 P1/P2 记录）；有旧终末时增加只读 `history`/`legacy` 显示标记（旧标签、旧质量词、`note="旧终末（历史/兼容）"`；不进入源记录、不是后端 schema 字段、不改旧数据语义）；旧 `gaps` 保持字符串数组供旧读方。缺口定位从 P1 gap/item 的 `source_refs` 透传；缺 source_refs 时写 `GAP_SOURCE_UNKNOWN` 与 owner，不编造；影响取 P1 gap 的说明原文或既有字段，P1 无独立影响字段时用说明原文、不另造字段；红交付信号只取 P1 路线项 C-04/closeout 既有缺口语码与 ref（如 P1 实际给出的 `DELIVERY_CLAIMS_REJECTED`、`GATE_ABSENT` 等），不新造信号。规划路线无独立审查/测试项时按 FR-DISP-004 显示 `not_applicable` 并引 P1 规划项表，不伪造缺口。具体字段名由实现与合同测试同一批固定；不改 P1/P2 DTO 字段名。
- **显示**：三态、逐项结果、动作、依据、缺口 owner/恢复条件与审查/测试分列出现在已有状态块与头部/进度路径；旧终末在存在当前状态时只在独立「历史/兼容」区域显示，页面同时可见旧标签与历史标记，旧 `stageStatus.label` 原值保留并按旧名可读但不作当前标签；动作按 `state` 显示：`allowed` 显示为当前可做，`waiting`/`unknown` 显示等待或未知与原因，不显示为可执行；动作字段只按 P1 动作对象现有字段显示，缺字段显示 unknown 与 owner/恢复条件，不推导；缺口只显示 P1/状态给出的 source_refs、影响、owner 与恢复条件，缺失时显示 `unknown` 与具名缺口，不编造；红交付/claims 缺口（如 P1 C-04 的既有码/ref）保留失败原因、依据与动作可用性，不降为通用阻塞或旧终末通过。
- **失败**：页面无 stage 上下文 → 旧投影；有 stage 上下文且 status 可读但缺 `current_close` → 显示 `STATUS_CURRENT_CLOSE_MISSING`/当前状态 unavailable 与 owner（owner=公开 status 读面 P1），旧终末/P5 只标历史；status 调用失败或身份不符（非终末）→ `STATUS_UNAVAILABLE` + owner（P1 status 读面/调用者）与恢复条件；有 `current_close` 但 `route_state` 缺失或形状不符 → `ROUTE_UNKNOWN`/`ROUTE_READER_UNAVAILABLE` + owner（P1 路线项读面）与恢复条件；`STATUS_STAGE_CONFLICT` 缺口 → 非同源/阶段冲突 + owner（P1 status/任务事实写主）与恢复条件；都不写成完成。既有终末路径的身份/质量错误保留原报错；页面渲染不写 facts、不写任务根、不改旧页面。
- **旧读法**：旧 `stageStatus`、旧 P5 投影、旧页面事件与旧发布路径继续；不新增事件、发布者或页面。

#### P3 路线与交接读回接口

- 三条路线在原有收口/读回步骤读公开 status（显式 `--stage=make-decision`），消费同一 `current_close.route_state` 的逐项结果、动作、缺口与 P1 现有分列项，质量摘要取 `current_close.domains.stage_quality`；同源检查以显式 `--stage` 与 P1 `STATUS_STAGE_CONFLICT` 缺口为准，同任务同阶段只是必要条件且必须同时无冲突缺口，`route_state.stage`/`stage_source` 单独不自证；无页路线用公开 CLI 结果与 `stage-handoff`，不造页面。
- `stage-handoff` 在既有步骤 2/3/4/7 使用既有任务身份与本次交接阶段（显式 `--stage`）读取同一 DTO，把三态、逐项结果、动作（执行主体/对象/来源/恢复条件，缺字段 unknown + owner）、缺口（source_refs、影响、owner、恢复条件）、红交付信号写入既有区块与四类信息，质量摘要取 `domains.stage_quality`；审查与测试分列；发布时投影快照（`task_id`、`stage`、`route_state.state`、item id/result、gap code/owner/source_refs、`route_state.source_refs`、发布时公开 status 的 ref/sha）由现有交接发布者写入交接正文或同批只读原件，不新增 facts 字段/schema；步骤 7 以发布时快照为基准，当前同任务同阶段状态只作「发布后进展」对照：相同为同投影，发布后变化标「发布后进展」，不判不一致、不覆盖旧交接；快照缺失/不可读写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；`STATUS_STAGE_CONFLICT` 或身份/阶段不符写可见缺口。交接仍用原有 7 个阶段值；`succeeded` 不能由游标、ready 或 exit 0 推定。
- 缺 `current_close`、路线状态未知、任务/阶段上下文缺失、阶段不符、状态不可读、发布时快照缺失或缺口无 owner/source_refs 时：显示/写出 `unavailable`/`incomplete`/`unknown` 与 owner、恢复条件；不补造完成或动作；不把交接变成工作门。
- T008 侧与 T010 侧分界：P3 显示/交接可打开的缺口、影响、owner、恢复条件；规范落点、stage-reflection 写入与下一轮实际读取由 T010/对应 owner 另判，P3 不写、不验下一轮。

#### P3 分列显示接口

| 显示类别 | 允许读取 | 不允许读取 | 缺失显示 |
| --- | --- | --- | --- |
| 审查 | 有 `current_close` 时仅 `route_state` 项 `L-03/C-02`；质量摘要另读 `current_close.domains.stage_quality`，但不从中拆出当前审查列；旧 `quality`/`terminal_assessment` 只作历史/兼容标注 | 测试/验收项、`acceptance*`、测试原件；用旧终末审查字段填当前缺项或覆盖当前缺口；用 `stage_quality` 冻结字段之外的字段补列 | 当前项缺失/冲突：`unavailable`/`incomplete`/`unknown` + 显示缺口 + owner/恢复条件；不用测试通过替代；旧字段只标历史；规划路线（P1 规划项表无 `L-03/C-02`）标 `not_applicable` 并引表；轻档/复杂有项缺失不冒不适用 |
| 测试/验收 | 有 `current_close` 时仅 `route_state` 项 `L-02/C-01`；质量摘要另读 `current_close.domains.stage_quality`，但不从中拆出当前验收列；旧 `terminal_assessment.acceptance` 只作历史/兼容标注 | 审查结论、`review_*`、空 findings；用旧终末验收字段填当前缺项或覆盖当前缺口；用 `stage_quality` 冻结字段之外的字段补列 | 当前项缺失/冲突：`unavailable`/`incomplete`/`unknown` + 显示缺口 + owner/恢复条件；仅 P1 项表按该路线无该项（规划 P-01–P-08）时 `not_applicable` 与理由；轻档/复杂有项缺失不冒不适用；不用审查替代 |

`DISPLAY_INPUT_CONFLICT` 是只读显示缺口码，不是验收结果；验收结果词表（含 `inconsistent`）不改，P3 不把验收词复用为显示状态。

#### 写集、共享写序与禁止改动

P1 允许修改的文件（来自 P1 定稿 Phase）：

- `tools/cli/stage-runtime.mjs`：status 分支接线、当前行合并、只读组合。
- `runtime/task/delivery-claims.mjs`：路线分类纯函数、路线项读适配器与当前行导出。
- `runtime/stage/current-close-projection.mjs`：物理动作结构、动作状态纯函数与向后兼容。
- `core/task-close.mjs`：`inspectDeliveryCloseState` 增补只读动作与投影输入、最近计划选择 `latestDeliveryClosePlanRef`、既有授权/确认原件只读导出。
- `tests/contract/status-derivation.test.mjs`：状态合同测试。
- `tests/contract/four-domain-close-status.test.mjs`：投影、动作、选择器与动作状态测试。
- `tests/contract/route-completion-reader.test.mjs`：路线读适配器与分类测试（新增）。

P1 禁止改动：共享 `spec.md`、`phases/index.md` 与别的包 Phase（由主会话合并）；`runtime/review/**`、`skills/wh-review/**`、`skills/run-phase/**`、`workflows/**`、`skills/answer-as-page/**`、`skills/stage-handoff/**`；`runtime/task/task-store.mjs` 与任何 facts 写面、旧原件、旧归档；任何新公共命令、新持久 schema、新 CI 配置、新完成账；任何新授权制度、授权表或授权字段。`tools/cli/check-specs-archive.mjs` 不在写集，旧字节保留；`tools/cli/task-close.mjs` 也不改，只作透传断言锚点与读集。

P2 候选写集（精确到文件；本包 spec-maker 只写规格增量与 Phase）：

| 状态 | 路径 | 改什么 | 唯一写主 | 消费者 |
| --- | --- | --- | --- | --- |
| MODIFY | `runtime/review/stage-materials.json` | build-code phase/terminal 与 run-phase unit 增加可选 `execution_files`；三字段语义在合同文本；保留 `test_summary` 声明作为旧字段 | P2 实施者 | wh-review 入口、合同测试 |
| MODIFY | `skills/wh-review/SKILL.md` | 材料表区分声明与结果；审查只 findings，不签验收 | P2 实施者 | wh-review 使用者 |
| MODIFY | `skills/wh-review/contracts/build-code-phase.md` | 三字段只声明/判据；实际结果经 `execution_files`；phase 代码审在测试后；只 findings | P2 实施者 | 代码审、同源/OCR |
| MODIFY | `skills/wh-review/contracts/build-code-terminal.md` | `test_context`/`acceptance_evidence` 只声明；终末 `single_round`；不签验收 | P2 实施者 | 终末审 |
| MODIFY | `skills/wh-review/contracts/provider-protocol.md` | 代码审读声明/结果作代码上下文，不产出验收通过 | P2 实施者 | provider、记录作者 |
| MODIFY | `skills/wh-review/references/review-points.md` | run-phase/terminal 材料与完成判据同步 | P2 实施者 | 审查者 |
| MODIFY | `skills/wh-review/references/unit-routing.md` | run-phase 材料边界同步 | P2 实施者 | 审查派发 |
| MODIFY | `skills/wh-review/scripts/dispatch-review.mjs` | 仅通道签核要求时：为 `execution_files` 单个顶层 `{ref,sha256}` 同步解析/派发/预检；不改 provider 终态、记录字段、第二控制面 | P2 实施者 | wh-review 派发、合同测试 |
| MODIFY | `skills/wh-review/scripts/simple-review-runner.mjs` | 仅通道签核要求时：为 `execution_files` 单个顶层 `{ref,sha256}` 同步解析/派发/材料预检；不改 provider 终态、记录字段、第二控制面 | P2 实施者 | wh-review runner、合同测试 |
| MODIFY | `skills/run-phase/SKILL.md` | 第 8 步先测试回报、再代码审；不新增步骤/角色/轮次 | P2 实施者 | run-phase |
| MODIFY | `skills/run-phase/references/roles.md` | 角色表同步顺序与读件 | P2 实施者 | run-phase |
| MODIFY | `skills/run-phase/references/parallel-and-cursor.md` | 派发说明去掉同批并行 | P2 实施者 | run-phase |
| MODIFY | `workflows/build-code/SKILL.md` | 第 3 步顺序改为先测试后审查；保留终末 `single_round` | P2 实施者 | build-code |
| MODIFY | `workflows/build-code/steps.json` | 第 5、8 步 observable 同步；不新增 step | P2 实施者 | 步骤投影 |
| MODIFY | `workflows/build-code/references/same-source-axis.md` | 共享材料改为声明/判据与实际结果通道 | P2 实施者 | 同源/OCR |
| NEW | `tests/contract/review-test-boundary.test.mjs` | 材料语义、allowlist、旧记录、记录无新字段、只 findings 的合同测试 | P2 实施者 | 实施验收 |
| NEW | `tests/contract/review-test-order.test.mjs` | 流程顺序、终末 `single_round`、无新 gate 的合同测试 | P2 实施者 | 实施验收 |
| NEW | `tests/contract/review-ab-replay.test.mjs` | T003 写：A/B 健康+坏样本与 C 下游缺口的存在/格式、空 findings 不作通过 | P2 实施者（T003） | T003/T009 验收 |
| MODIFY | `tests/contract/terminal-chain.test.mjs` | 匹配 terminal 规则新增可选 `execution_files` | P2 实施者 | 回归 |
| MODIFY | `tests/contract/acceptance-plan.test.mjs` | 旧「可并行」断言改为「先测试后审查」 | P2 实施者 | 回归 |
| DO NOT TOUCH | `runtime/review/review-record-route.mjs` | `providerCoverage` 保持只归材料覆盖/provider 终态 | 既有 owner | 本包只读 |
| DO NOT TOUCH | `runtime/review/canonical-review-result.mjs` | 审查结论四值不改 | 既有 owner | 本包只读 |
| DO NOT TOUCH | `runtime/review/schemas/stage-materials.schema.json` | 数组键不需要 schema 枚举；scripts 回写集也不改 schema；若检查器要求再回 owner | 既有 owner | 本包只读 |
| DO NOT TOUCH | `tools/cli/run-checks.mjs`、`check-*`、CI | 不新增命令/gate/CI；既有检查只被合同测试消费 | 既有 owner | 本包只读 |

P2 写集共 20 路径，与 P2 Phase 机器字段及 `phases/index.md` P2 行一致；scripts 两行按用户 006/011 授权列入，仅在通道签核要求时使用；具体签核人未点名/未签核前不执行通道相关修改。`tests/contract/review-ab-replay.test.mjs` 属 T003，不属 T001/T002。

P3 候选写集（精确到文件；本包 spec-maker 只写规格增量与 Phase）：

| 状态 | 路径 | 改什么 | 唯一写主 | 消费者 |
| --- | --- | --- | --- | --- |
| MODIFY | `skills/answer-as-page/scripts/build-page-data.mjs` | `buildPageData` 读取并用 `current_close.route_state`（项 `L-02/L-03/C-01/C-02`）与 `current_close.domains.stage_quality` 生成页面状态块；旧顶层 quality/terminal 仅历史/兼容；保留旧投影；页面映射纯函数 `routeStatusView` | P3 实施者（T001） | 页面、用户、T009/T010 |
| MODIFY | `skills/answer-as-page/templates/overview-template.html` | `stageStatusHtml`、头部/进度渲染三态、动作、缺口 owner/恢复条件、审查/测试分列；沿用既有样式 | P3 实施者（T001） | 页面读者 |
| MODIFY | `skills/answer-as-page/SKILL.md` | 把公开状态读取从「仅 build-code 终末」扩到已有页面路线；保留旧 P5/终末回退；不新增页面/发布者 | P3 实施者（T001） | 页面发布者、读者 |
| MODIFY | `workflows/make-decision/flows/planning/SKILL.md` | 第 10/11 步在原有交接/读回内消费同一 `current_close`；已出页沿现有发布命令；不新增步骤 | P3 实施者（T002） | 规划收口者、接手人 |
| MODIFY | `workflows/make-decision/flows/normal/SKILL.md` | 第 9 步在原有反思与交接内消费同一状态与缺口；无页沿 CLI+handoff | P3 实施者（T002） | 普通收口者、接手人 |
| MODIFY | `workflows/make-decision/flows/small/SKILL.md` | 第 6/7 步在原有收口内消费同一状态与缺口；无页沿 CLI+handoff | P3 实施者（T002） | 小改动收口者、接手人 |
| MODIFY | `skills/stage-handoff/SKILL.md` | 步骤 2/3/4/7 读同一状态、缺口 owner/恢复条件、审查/测试分列；保持非质量门与旧字段边界 | P3 实施者（T003） | 接手者、T010、用户 |
| NEW | `tests/contract/page-display-surface.test.mjs` | 页面 DTO/模板/旧回退/审查/测试分列/缺口 owner/无新数据源合同测试 | P3 实施者（T001） | P3 验收、回归 |
| NEW | `tests/contract/route-display-surface.test.mjs` | 三条路线文本与读回合同测试；无新步骤/角色/门/页面 | P3 实施者（T002） | P3 验收、回归 |
| NEW | `tests/contract/handoff-display-surface.test.mjs` | `stage-handoff` 文本读回、非质量门、缺口 owner、审查/测试分列合同测试 | P3 实施者（T003） | P3 验收、回归 |
| DO NOT TOUCH | `tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、`runtime/stage/current-close-projection.mjs`、`core/task-close.mjs` | P1 的 status/投影/路线项；P3 只读 | P1 owner | 本包只读 |
| DO NOT TOUCH | `runtime/review/**`、`skills/wh-review/**`、`skills/run-phase/**`、`workflows/build-code/**` | P2 的审查/测试边界、顺序与材料；P3 只读 | P2/wh-review owner | 本包只读 |
| DO NOT TOUCH | 共享 `spec.md`、`phases/index.md`、决策日志、其他 Phase、旧归档字节 | 由主会话/原 owner 维护 | lead/原 owner | 本包只读 |
| DO NOT TOUCH | `skills/stage-handoff` 的 facts 写入、schema、发布令牌、13 区块与七个阶段值；`answer-as-page` 的页面事件与发布入口 | 不新增控制面或第二状态 | 原 owner | 本包只读 |

共享写序：P1 的 T001 → T002 → T003 → T004 串行，每条在前一条当前字节上开工，T004 最后合并重读全部当前字节；P2 的 T001/T002 写集不相交可并行，T003 依赖前两者写任务根证据与 `tests/contract/review-ab-replay.test.mjs`、不改产品代码；P3 的 T001/T002/T003 写集与测试文件互不重叠可并行，整体等 P1/P2 当前代码可读且接口冻结，共享 `quality/evidence/build-code/P3/acceptance/<AC-id>/` 由 `p3-acceptance-verifier` 汇合后统一写。跨包冲突回原 writer；失败保原件；P2 通道签核、测试断言变更与 P3 旧页面冲突按各包 STOP 处理。

消费者与接口（保留包级消费者约束）：

| 消费者 | 读什么 | 本包保证 | 不保证 |
| --- | --- | --- | --- |
| `wh-review` 入口与合同 | 材料 allowlist、三字段语义、`execution_files` 通道、只 findings | 文档审不读测试结果；代码审可读结果但不签验收 | provider 可用性；P1 status 读面 |
| `run-phase` | 测试先回报、再代码审；两方回报在最后确认前汇合 | 顺序文本与现有测试；不新增步骤 | 机器顺序门 |
| `build-code` | steps.json、build-code 方法、终末 `single_round` | 流程投影一致 | 终末测试充分性顺序（保持原样） |
| P3（依赖 P2） | 审查/测试分列与结果边界 | 审查侧字段与记录边界 | 页面/路线/handoff 显示（P3） |
| T009 | 真实整链/并发原件与 P2 合同 | 本地正反与合同测试；移交接口 | 真实整链与真实并发原件 |
| P1/T009（C 回放读面） | 测试/验收/status/closeout 读面 | 本包只交边界合同与本地样例；C 的现有读面由独立测试/验收执行 | P1 新 status/closeout 读面与 T009 真实整链/并发 |
| 已有页面读者、用户 | 页面状态块、头部/进度状态、旧 P5 投影 | 同源显示三态、动作、依据、缺口 owner/恢复条件与审查/测试分列 | 真实整链、真实浏览器以外的环境、T010 下轮读取 |
| 三条路线收口者、接手人 | 路线收口/交接中的 `current_close` 读回 | 三条路线读同一状态；缺件给 owner/下一步；不新增门/页面 | P1/P2 的实现、T009 整链 |
| `stage-handoff` 发布者/接手者、T010 | 交接正文与缺口、影响、owner、恢复条件 | 同一状态、非质量门、缺口可打开；审查/测试分列 | 规范落点与下一轮实际读取（T010） |
| T009（P3） | 页面/路线/交接的本地显示与正反原件 | 本地显示映射与两路夹具 | T009 真实整链、故障与并发 |
| P1/P2 | 仅作为被读接口；不反向要求改 | 不改其 DTO/合同/记录 | 不代其判 status 或审查/测试 |
| T010 | 页面/路线/交接中的缺口、影响、owner、恢复条件 | 可打开 T008 侧缺口 | 规范落点、stage-reflection 写入与下轮实际读取（T010 另判） |

### 需求到阶段追踪

本表只到 Phase，不写 Task 编号：Phase 内的任务由该阶段卡自己的「Source / FR / AC」承接，规格不重复记任务。oracle 名称取各 Phase 的机器字段；正文中文编号与机器编号的完整对照见 Appendix B。

| Source | FR | AC | Phase | oracle |
| --- | --- | --- | --- | --- |
| R-01.1、CARD-T008 | FR-STATUS-001 | AC-STATUS-001 | P1 | ORACLE-STATUS-SURFACE |
| R-01.3、CARD-T008 | FR-STATUS-002 | AC-STATUS-002 | P1 | ORACLE-STATUS-SURFACE |
| R-02.3、CARD-T008 | FR-STATUS-005、FR-STATUS-006 | AC-STATUS-003 | P1 | ORACLE-STATUS-SURFACE |
| R-01.1、R-02.1 | FR-STATUS-004 | AC-STATUS-004 | P1 | ORACLE-STATUS-SURFACE |
| R-01.1、decision-log#L108 | FR-STATUS-003 | AC-STATUS-005 | P1 | ORACLE-STATUS-SURFACE |
| R-01.1、R-02.4 | FR-STATUS-007 | AC-STATUS-006 | P1 | ORACLE-STATUS-SURFACE |
| R-02.5、CARD-T008 | FR-STATUS-008 | AC-STATUS-001 | P1 | ORACLE-STATUS-SURFACE |
| R-01.2、R-01.4 | FR-RTB-001 | AC-RTB-001 | P2 | ORACLE-RTB-BOUNDARY |
| R-01.2、R-01.6 | FR-RTB-002 | AC-RTB-002 | P2 | ORACLE-RTB-ORDER |
| R-02.2 | FR-RTB-003 | AC-RTB-003 | P2 | ORACLE-RTB-BOUNDARY |
| R-01.4、R-01.6 | FR-RTB-004 | AC-RTB-004 | P2 | ORACLE-RTB-REPLAY |
| R-01.3、CARD-T008 | FR-DISP-001 | AC-DISP-001 | P3 | ORACLE-DISP-PAGE |
| R-01.3、CARD-T008 | FR-DISP-002 | AC-DISP-002 | P3 | ORACLE-DISP-ROUTE |
| R-01.3、R-01.5 | FR-DISP-003 | AC-DISP-003 | P3 | ORACLE-DISP-HANDOFF |
| R-01.2、R-02.1 | FR-DISP-004 | AC-DISP-004 | P3 | ORACLE-DISP-PAGE、ORACLE-DISP-ROUTE、ORACLE-DISP-HANDOFF |
| R-02.1、R-02.3 | FR-DISP-005 | AC-DISP-005 | P3 | ORACLE-DISP-PAGE、ORACLE-DISP-ROUTE、ORACLE-DISP-HANDOFF |

追踪只引用真实原件或明确缺口；ID 出现但没有具体行为与反例，不算覆盖。P2/P3 的任务级绑定、A/B 回放与页面/交接的原件角色保留在各自 Phase 与任务根，不在本表重复。

### 全局验证策略

本规格不宣称任何 AC 已执行或通过；执行事实由 build-code 任务根保存。以下门禁命令、oracle 与证据落点是各 Phase 已定的验证安排，不代表当前已执行。

#### 测试面与配对判定器

| 测试面 | 判定器 / 当前或目标命令 | 预期与通过信号 | 失败条件 | 覆盖 AC |
| --- | --- | --- | --- | --- |
| P1 合同测试与投影/动作测试 | 目标 gate：`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs`；当前可跑旧基线：`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs` | 目标测试退出 0；旧基线只证明旧读面保持，不证明新 AC；oracle=ORACLE-STATUS-SURFACE | 任一坏输入仍显示完成、路线误套、缺并发仍完成、动作由第二处产生、旧字段被改 | AC-STATUS-001–006 |
| P1 公开 status 读回 | 现有 `node tools/cli/stage-runtime.mjs status --action=begin --stage=<阶段> ...`；独立验收者 `p1-acceptance-verifier` 读输出与当次原件 | `current_close.domains` 由既有纯投影产出；`route_state` 项/缺口/动作与三张项表一致；旧字段保持 | 与上表相同的坏输入；缺 T002/T007 供件仍称完成 | AC-STATUS-001–006 |
| P2 合同测试 | 目标 gate：`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/review-test-order.test.mjs tests/contract/review-ab-replay.test.mjs tests/contract/terminal-chain.test.mjs tests/contract/acceptance-plan.test.mjs`；独立验收者 `p2-acceptance-reader` | 目标测试退出 0；oracle=ORACLE-RTB-BOUNDARY、ORACLE-RTB-ORDER、ORACLE-RTB-REPLAY；反向对照使对应断言红 | 文档面接受测试键；代码面只放行不放实际 bytes；流程仍写并行；审查记录加运行/并发字段；旧记录不可读；A/B 证据缺失或空 findings 被当通过 | AC-RTB-001–004 |
| P2 A/B 回放 | 受控文档/代码健康+坏样本、旧审查记录、A/B 原件、`tests/contract/review-ab-replay.test.mjs`；独立读者与 `p2-acceptance-reader` | A/B 坏样本命中具体 finding；空 findings 不算通过；C 只记 owner=P1/T009 的下游缺口；`review-ab-replay` 退出 0 | 用一个审查判词包办；健康样本单独；C 写成 P2 pass；provider 不可用仍写通过；证据缺失/格式不合或空 findings 被记作通过 | AC-RTB-004 |
| P3 合同测试 | 目标 gate：`npx --no-install vitest run tests/contract/page-display-surface.test.mjs tests/contract/route-display-surface.test.mjs tests/contract/handoff-display-surface.test.mjs`；既有回归：`cockpit-autogen.test.mjs`、`cockpit-event.test.mjs`、`answer-as-page-skill.test.mjs`、`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs` | 目标测试与回归退出 0；oracle=ORACLE-DISP-PAGE、ORACLE-DISP-ROUTE、ORACLE-DISP-HANDOFF；ORACLE-DISP-PAGE 至少一个断言经 `buildPageData` | 旧页/旧字段/旧测试被改坏；审查/测试合并；缺 owner/恢复条件；新增页面/数据源/命令/schema/CI；无真实规划页却写通过 | AC-DISP-001–005 |
| P3 真实页面的发布与打开 | 按 T008 L129–L132 的既有发布路径（规划第 11 步/原发布者、`render-answer-page.mjs`、`planning-close-page-publication` 回执）；独立页面审查 `p3-page-reviewer` 按 `skills/frontend-testing/SKILL.md` 做页面审计/浏览器验收 | 当次页面对实际打开；只撤生产发布调用时同一断言红；页面六项与旧页面基线可读 | 只凭命令成功/文件存在/旧页可打开写通过；真实规划页缺失仍写通过（应 pending、owner=T007/T009） | AC-DISP-001、AC-DISP-002 |
| 真实整链与并发（下游） | T009 真实整链、故障、恢复与并发原件；T008 不执行 | 不在 P1/P2/P3 的 pass 条件；T009 交回后由独立验收者经同一 status/页面/交接复验 | 把本地绿当整链绿；缺并发依据仍写完成 | AC-STATUS-006、AC-DISP-001/002 的缺口/其他未覆盖项 |
| 文档形状（当前自检，不证行为） | `npx --no-install markdownlint-cli2 specs/clean-architecture-closeout-evidence-20261215/spec.md specs/clean-architecture-closeout-evidence-20261215/phases/index.md` | 退出 0；只证明 Markdown 形状 | 文档形状失败；不代表任何 AC | 无 |

**证据计划（七项）**：判什么=Appendix A 的 15 条 AC；怎么判=各 AC 的「验证」与所属 Phase 的 gate_cmd/oracle；证据从哪来=各 AC 的「证据」路径与 Phase 的 `evidence_path`（`quality/evidence/build-code/P1/phase-evidence.json`、`P2/acceptance/index.json`、`P3/acceptance/index.json`）；谁提供=各 Phase 写主与独立验收者（`p1-acceptance-verifier`、`p2-acceptance-reader`、`p3-acceptance-verifier`、`p3-page-reviewer`）；何时能拿到=实现、独立测试与代码审之后，具体时点按各 Phase 的「判据时点」；成本类别=命令级/页面读回级/真实外部环境（按 AC 与 Phase）；拿不到怎么办=按真实尝试记 `incomplete` 或 `unavailable`，写 owner 与恢复条件，不写成通过。逐条的精确命令、谁判与停手条件在所属 Phase，不在本策略另写第二份。逐条七项与测试计划四要素见 Appendix A，本段只保留全局测试面与配对判定器。

**RED 与 GREEN 设计**：同一判定器；RED 为目标测试/断言具名失败，GREEN 退出 0；本文件未执行，不宣称 RED/GREEN。P1/P2/P3 的新测试文件与目标断言在实现批同批写出；未写出时按未填记。P2 的 A/B 回放以坏样本命中 finding 为通过，空 findings 不算；P3 以真实页面产出并打开为效果读数，撤销生产调用时断言必须红。

**目前能跑与证明上限**：当前可跑的只有既有合同测试与文档检查；既有测试证明旧行为基线，不证明新 AC；新 AC 的 gate_cmd 引用实现批才写出的测试文件，不能拿未来命令当当前可跑。P1 只证本地三张项表与真实 status 读回，不证 T009 真实整链；P2 只证材料边界、顺序与 A/B 本地回放，不证 C 的真实整链/并发、真实 provider 可用性或 T009；P3 只证本地显示映射、旧读法回归与真实发布入口的当次页面，不证真实浏览器以外环境、T009 真实整链或 T010 下轮读取；真实规划页缺失时页面项只能 pending。没有真实 T002/T007 供件、T009 整链/并发、T010 下轮读取时，对应项保持 `incomplete`/`unavailable` 与 owner。

**最终汇合责任**：P1 由 T004 合并重读全部当前字节并跑 gate_cmd/回归；P2 由本 Phase 开发写主合并当前字节、P2 验收者按原判据判；P3 由 T001–T003 汇合后交 `p3-acceptance-verifier` 统一写 AC 原件，页面六项由 `p3-page-reviewer` 读；下游 T009 的整链/故障/并发与 T010 的下轮读取各自负责，不并入 T008 的本地通过。

### 验收对象是什么？

本任务的待验真实目标是 workflowhub 本地 CLI 与 answer-as-page 渲染面；这里登记的是验收对象与来源安排，不是已执行结果，也不认证适用性事实。当前可核值如下：

- `workspace`：当前认证工作树绝对路径 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-closeout-evidence-20261215`；这是本任务当前真实读取/写入的工作区。
- `service`：当前真实入口 `workflowhub local CLI + answer-as-page renderer`；没有新服务。
- `route`：`status --stage=<stage>` 与已有 `answer-as-page` 的 `overview-template` 渲染路径；CLI 分支不设 viewport。
- `state`：`make-decision/post`（T008 spec/Phase 完成，build-code 待实施）；这是当前阶段，不是完成状态。
- `viewport`：`desktop 1440x900` 是 P3 页面六项的**目标计划值，尚未观察**；390×844 是另一页面目标，也未观察；CLI 分支无 viewport。
- `owner`：用户。

未观察/未覆盖范围：P1/P2/P3 代码尚未实施，任何 AC 都未执行；1440×900 与 390×844 只是 Phase 计划尺寸，未做真实浏览器观察；真实规划页尚未产出和打开时按 `pending` 记 owner=T007/T009，不写通过；页面/路线/交接的真实整链与并发由 T009 另验、规范落点与下轮读取由 T010 另判。以下 JSON 仅登记对象；`checkAcceptanceObject` 的 `ok` 只表示最小字段非空，不验证来源真值、URL/尺寸语义、权限、环境健康或业务效果。不要把 planned 写成已观察，也不要把本区当成 AC 通过。

#### 验收对象

```json
{
  "workspace": "/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-closeout-evidence-20261215",
  "service": "workflowhub local CLI + answer-as-page renderer",
  "route": "status --stage=<stage>; answer-as-page overview-template",
  "state": "make-decision/post（T008 spec/Phase 完成，build-code 待实施）",
  "viewport": "desktop 1440x900（页面目标计划值，尚未观察；CLI 分支无 viewport）",
  "owner": "用户"
}
```

下方代码是唯一 `checkAcceptanceObject(input, context={})` producer；取自模板，函数未改。消费者读取唯一 marker 后立即跟随的完整 js 代码块。

<!-- c01-acceptance-object-check -->
```javascript
export function checkAcceptanceObject(input, context = {}) {
  // 本模板“验收对象”合同：调用者先核实三种真实来源；本函数仅核结构/引用，不认证适用性事实。
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("acceptance input must be an object, not null or an array");
  }
  const object = { ...input };
  const empty = value => value === undefined || value === null
    || (typeof value === "string" && value.trim() === "");
  const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const presentSource = value => typeof value === "string" ? value.trim() !== ""
    : value !== null && typeof value === "object" && Object.keys(value).length > 0;
  const sources = record(context) && record(context.sources) ? context.sources : null;
  const resolves = ref => {
    if (!sources || typeof ref !== "string" || ref.trim() === "") return false;
    const hash = ref.indexOf("#");
    const key = hash < 0 ? ref : ref.slice(0, hash);
    if (!key || !Object.hasOwn(sources, key)) return false;
    let value = sources[key];
    if (hash >= 0) {
      const pointer = ref.slice(hash + 1);
      if (!pointer.startsWith("/")) return false;
      for (const token of pointer.slice(1).split("/")) {
        if (/~(?:[^01]|$)/.test(token)) return false;
        const part = token.replace(/~1/g, "/").replace(/~0/g, "~");
        if (value === null || typeof value !== "object" || !Object.hasOwn(value, part)) return false;
        value = value[part];
      }
    }
    return presentSource(value);
  };
  const applicability = record(context) && record(context.ui_applicability) ? context.ui_applicability : null;
  const cliScope = applicability && ["raw_requirement", "project_inventory", "planned_or_changed_frontend_fact"].every(key => {
    if (!Object.hasOwn(applicability, key)) return false;
    const source = applicability[key];
    return record(source) && source.ui_scope === false
      && typeof source.reason === "string" && source.reason.trim() !== "" && resolves(source.source_ref);
  });
  let missing_fields;
  if (cliScope) {
    const cli = record(input.cli) ? input.cli : {};
    missing_fields = ["workspace", "state"].filter(field => !Object.hasOwn(input, field) || empty(input[field]));
    if (typeof cli.command !== "string" || cli.command.trim() === "") missing_fields.push("cli.command");
    for (const field of ["entry_ref", "sample_ref", "oracle_ref"]) {
      if (!resolves(cli[field])) missing_fields.push("cli." + field);
    }
  } else {
    const fields = ["workspace", "service", "route", "state", "viewport"];
    missing_fields = fields.filter(field => !Object.hasOwn(input, field) || empty(input[field]));
  }
  if (empty(object.owner)) object.owner = "用户";
  return { ok: missing_fields.length === 0, missing_fields, object };
}
```

检查读数：本次用上述 JSON 与空 context 调唯一 producer；输入、上下文与结果保存在任务根 `quality/evidence/build-code/acceptance-object-check.json`，命令与退出码见 `quality/evidence/build-code/final-spec-checks.txt`。结构检查不认证 viewport 已观察、真实规划页已发布或任何 AC 已执行。

## Appendix A — 验收判据（唯一权威）

每条承诺如何验证、通过、失败并留下证据。验收正文只在本附录出现一次；本文件别处只有 AC 编号与标题指针，包内验收落点保留在各包 Phase。

AC 的包内 `PFACT-…`/`SCN-…` 引用按所属包的 FR 前缀解析（`STATUS`=P1、`RTB`=P2、`DISP`=P3），全局映射见 Appendix B。本附录不宣称任何 AC 已执行；未产生证据时按各 Phase 记 `incomplete`/`unavailable` 与 owner。

成本七字段的分钟数、硬上限与重试上限未由 Phase 派发预算或 AC 原作者提供，逐条记 `未设/未估（owner=lead/原 AC 作者）`，不编造；owner 补齐前不当作已给预算。逐条「证据计划」「测试计划」只引用本附录既有验证/证据与所属 Phase 的 gate_cmd/oracle，不另建第二份验收计划。

### P1 验收（FR-STATUS）

- [ ] **AC-STATUS-001**：三条路线各按适用项表重算

关联：`FR-STATUS-001`、`FR-STATUS-008`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T003、T004 与 `phases/P1-completion-read-surface.md`。
验证：独立验收者用既有仓库夹具（规划步骤、`light-close-confirm`、`vnext-delivery-close`）与由原件自建的独立夹具，走公开 status；按三张项表逐项对 reader 字段/ref。 验收运行本身读取失败才记 `unavailable`，缺供件保持 unknown/uncovered；两者分开。
环境与数据：既有仓库夹具（`tests/contract/status-derivation.test.mjs`、`light-close-confirm.test.mjs`、`tests/integration/vnext-delivery-close.test.mjs`、`planning-step-gates.test.mjs`）与独立验收者按原件自建的临时任务夹具；Node/Vitest 与公开 status 入口；T007 真实规划级供件缺件保持 unknown/uncovered。
谁判：未参与写卡与实现的独立子代理 `p1-acceptance-verifier`；T004 实现与独立验收改完后判定。
承接：结论写 P1/T004 的完成回件与 `quality/evidence/build-code/P1/acceptance/AC-STATUS-001/status-routes/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=既有仓库夹具与独立临时任务夹具、公开 status 入口；observation=三路线 status 输出、项表逐项结果、缺口与 owner、退出码；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+公开读回。
资源来源：复用仓库既有合同/集成夹具；独立验收者按原件在临时任务根构造同形输入；T002/T007 缺件不新造，保持 unknown/uncovered。
为什么不能再简：必须三条路线各读自己的项表与公开 status；再简只跑一条路线或只查导出存在，会漏掉路线误套、缺件冒完成和旧字段兼容。
通过：三条路线各给本路线项表的逐项结果、缺口与动作；规划不要求 build-code envelope；轻档 `not_required` 不显示为已验；复杂保持终末原件与物理投影；复杂不在 build-code 时为 `state=in_progress` + owner，不出现轻档项；未声明级别、缺 `--stage` 或 `--stage` 与 facts 冲突显示缺口、不判完成；T002/T007 缺件保持 unknown/uncovered + owner；删除必需原件、错版本、晚到交接、补录、跳过或只留退出码时同一入口不显示完成。 T002 缺件用 `T002_CONTRACT_UNCOVERED`、T007 规划走查缺件用 `T007_PLANNING_WALKTHROUGH_UNCOVERED`（规划交接项用 `T007_PLANNING_HANDOFF_UNCOVERED`），保持 unknown/uncovered + owner；验收运行本身读取失败才 `unavailable`，与缺供件分开。
失败：任一坏输入仍显示完成；把不适用判法/项表套到别的路线；复杂不在 build-code 套轻档；缺 T002/T007 供件或并发依据却声称完成；项结果由本表之外的实现自判。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-001/`。
证据计划：判什么=三条路线各按适用项表重算；怎么判=公开 status 与三张项表逐项比既有 reader 字段/ref；证据从哪来=`AC-STATUS-001/status-routes/` 与 P1 gate 原输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T004 实现与独立验收后；成本类别=命令级+公开读回；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner，T007 供件保持 unknown/uncovered。
测试计划：验证层=合同测试+公开 status 读回；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs` 与 `status --action=begin --stage=<stage>` 的三路线夹具；预期结果=退出 0，三路线项表、缺口、动作与旧字段正确；失败条件=任一坏输入仍显示完成、路线误套、缺 T002/T007 或并发依据仍完成、项结果由表外自判。 oracle=ORACLE-STATUS-SURFACE。

- [ ] **AC-STATUS-002**：三态与具名动作（既有授权原件可观测）

关联：`FR-STATUS-002`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T002、T003、T004 与 `phases/P1-completion-read-surface.md`。
验证：独立验收者用完成、部分完成、阻塞三态夹具读公开 status 的 `route_state` 与动作；再用同一任务、同一 close plan 的既有夹具，通过正常入口或原件副本增加、撤窄、删除确认/授权原件后重读。
环境与数据：`status-derivation` 的三态夹具、`light-close-confirm` 的真实轻档入口、同一任务/同一 close plan 的确认与授权原件副本（`human-confirmations`/`git-authorizations`）；Node/Vitest 与公开 status。
谁判：未参与实现的独立子代理 `p1-acceptance-verifier`；T004 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-002/status-states/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=三态夹具、close plan、既有确认/授权原件副本；observation=三态、动作四字段、allowed/waiting 随原件增删撤窄复恢复变化；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+公开读回。
资源来源：复用 `status-derivation`/`light-close-confirm` 夹具与既有确认/授权原件；在临时任务根加/撤窄/删除副本；不新增授权制度或字段。
为什么不能再简：必须在同一任务/计划下增、撤窄、删除原件后重读；只验初始三态或只读文字，证不出授权可观测性和未授权动作不显示可执行。
通过：三态各有具名下一步；每个动作带执行主体、对象、原件引用和恢复条件（缺输入字段时为 unknown + owner/恢复条件，不编造）；既有原件覆盖时外部动作 allowed，缺失/收窄/读不到时 waiting 并写缺什么、owner、恢复条件；撤窄/恢复原件后状态可观测地从 allowed 变为 waiting 并复回；只读动作不依赖以上原件；物理与路线动作同规则；未授权动作不显示可执行。
失败：任一态无下一步；出现无主、无对象、无来源、无恢复条件且无具名缺口的动作；未授权动作显示可执行；原件齐全仍恒 waiting；撤窄/删除原件后状态不变；新增授权制度或字段。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-002/`。
证据计划：判什么=三态与具名动作、既有授权原件可观测；怎么判=公开 status 的 `route_state` 与动作，配合原件增删撤窄回放；证据从哪来=`AC-STATUS-002/status-states/` 与 P1 gate 输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T004 与独立验收后；成本类别=命令级+公开读回；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；授权原件读不到保持 waiting。
测试计划：验证层=合同测试+公开读回；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs` 与三态/授权原件夹具；预期结果=退出 0，三态各有下一步、动作四字段、原件覆盖才 allowed；失败条件=任一态无下一步、动作无主/无恢复条件、未授权动作可执行、撤窄后状态不变、新增授权制度。 oracle=ORACLE-STATUS-SURFACE。

- [ ] **AC-STATUS-003**：旧读面兼容且不新增控制面

关联：`FR-STATUS-005`、`FR-STATUS-006`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T004 与 `phases/P1-completion-read-surface.md`。
验证：独立验收者跑公开 status 与现有合同测试，先冻结改动前旧字段值，再读旧字段、旧记录、facts/任务根字节与 `--help`。
环境与数据：冻结的改动前旧 status 字段、旧记录、facts/任务根字节与 `--help`；`status-derivation`、`vnext-delivery-close`、help；审查全绿但验收缺件的终末夹具。
谁判：未参与实现的独立子代理 `p1-acceptance-verifier`；T004 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-003/status-legacy/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=旧字段冻结值、旧记录、facts/任务根副本、status help；observation=旧字段逐值、禁用字段不回流、help 七类/status begin、facts 前后字节、审查/验收分列；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用现有测试与旧记录/终末夹具；只读原件，不新造字段；facts/任务根副本用于字节前后比对。
为什么不能再简：必须同时验旧字段冻结、旧记录读回、只读字节不变和 help 公共面；只看新字段或只跑新测试，证不出旧读法不被改坏。
通过：旧字段语义、旧记录读法、status 只读与既有测试保持；旧字段与冻结值一致，仅允许多 `current_close`；`completed`、`status_groups`、`product_release`、`quality_gaps`、`release_gaps`、`close_preparation_gaps`、`actionable_now`、`planning_handoff`、`next_stage` 不回流；`current_close.domains.stage_quality` 的冻结字段与旧顶层 `quality` 对应值一致（`status=quality_status=quality.status`；`review_origin`/`review_result_ref` 逐值相同；`terminal_assessment`/`terminal_assessment_ref` 的字段值取自同一既有返回/引用；`gaps` 只来自 `terminal_assessment.gaps`），无新源记录字段或第二 reader；facts 与任务根读前读后字节相同；审查事实与验收分列（`terminalAssessmentQuality` 的 `acceptance` 与 `review_conclusion/review_result_ref` 各有字段），审查全绿但验收缺件仍为未完成；help 仍只有七类公共行为，status 仍只有 `begin`。
失败：旧字段被改名、删除或重定义；旧字段值与冻结值不同且不是新增 `current_close`；新增公共命令或持久字段；审查结论被当成验收通过；为 `stage_quality` 新增没有既有 reader 来源的子字段、或字段值与旧顶层 `quality` 不一致；status 写入 facts 或任务根。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-003/`。
证据计划：判什么=旧读面兼容且不新增控制面；怎么判=status 输出与冻结值、旧记录读回、facts/任务根字节、help、审查/验收分列；证据从哪来=`AC-STATUS-003/status-legacy/` 与 P1 gate 输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T004 与独立验收后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=合同测试+公开读回；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs`、`status --help` 与旧字段/旧记录夹具；预期结果=退出 0、旧字段与冻结值一致只多 `current_close`、help 仍七类/status 仍 begin、facts 字节不变；失败条件=旧字段改名/删除/重定义、新增公共命令或持久字段、审查结论被当验收通过、`stage_quality` 缺冻结字段/值另算、status 写入 facts/任务根。 oracle=ORACLE-STATUS-SURFACE。

- [ ] **AC-STATUS-004**：物理投影接真实消费者并暴露动作

关联：`FR-STATUS-004`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T002、T004 与 `phases/P1-completion-read-surface.md`。
验证：独立验收者用有 close plan 的失败与完成夹具跑 status 与 `task-close status`（`tools/cli/task-close.mjs` 原样返回 core 对象），对比两个入口的动作。
环境与数据：`four-domain-close-status` 的 close plan 失败/完成夹具、`light-close-confirm` 的 close plan、`core/task-close.mjs` 只读返回、公开 status 与 `task-close status`；`stage_quality` 冻结字段；无 plan/读失败/身份不足夹具。
谁判：未参与实现的独立子代理 `p1-acceptance-verifier`；T002、T004 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-004/physical-status/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=close plan/失败步骤夹具、两个入口（status 与 task-close status）、投影/动作测试；observation=两个入口动作一致、`next_action`/`action` 同源、`physical_input` 缺字段 unknown+owner、六态；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用 `four-domain-close-status`/`light-close-confirm` 夹具与 `tools/cli/task-close.mjs` 只读透传；不改 close 写面/plan 格式。
为什么不能再简：必须两个入口读同一动作且动作只有一个生产者；只测 status 或只查字段存在，证不出物理投影有真实消费者和 task-close 透传不变。
通过：`current_close.domains` 由 `deriveCurrentCloseProjection` 产出，`route_state` 在顶层由 T003/T004 产生，投影固定形状与旧测试不变；T004 使用 T002 暴露的同一 `physical_input` 调用投影；`current_close.domains.stage_quality` 按规格冻结字段清单可读，值来自既有 `quality`/`quality_status`，P3 不再以“缺 P1 字段”记缺口；失败步骤与下一步动作可读，且动作只在投影一个分支产生；`next_action` 与 `action` 由同源派生、内容等价；`task-close status` 也暴露同一动作（同一字段/来源/恢复条件）；`physical_input` 的 `plan_ref/source_ref/actor` 可读，缺失时动作 unknown 且带 owner/恢复条件；无 plan 为 `not_started`，读失败为 `unavailable`，身份不足为 `unknown`。
失败：投影仍无生产消费者；动作有第二个生产者；`task-close status` 丢动作或字段；`route_state` 被塞进投影并改固定形状；`stage_quality` 缺冻结字段、字段值另算或新增源记录字段；物理完成被当成质量通过、质量通过被当成物理完成；缺字段被编造为具名主体/引用。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-004/`。
证据计划：判什么=物理投影接真实消费者并暴露动作；怎么判=status 与 `task-close status` 对比动作、投影固定形状与 `stage_quality` 值；证据从哪来=`AC-STATUS-004/physical-status/` 与 P1 gate 输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T002/T004 与独立验收后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=合同测试+两入口读回；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs` 与 status/`task-close status` 夹具；预期结果=退出 0、两入口动作一致、`next_action`/`action` 同源、缺字段 unknown+owner、旧六态不变；失败条件=投影无消费者、动作两个生产者、`task-close status` 丢动作、`route_state` 改投影形状、`stage_quality` 另算/缺字段、缺字段被编造。 oracle=ORACLE-STATUS-SURFACE。

- [ ] **AC-STATUS-005**：当前 build-code 行只剩一份规则

关联：`FR-STATUS-003`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T001 与 `phases/P1-completion-read-surface.md`。
验证：改动前先用无时间戳、替换行、多 Phase 行、两候选时间相同的夹具，冻结 `currentBuildCodeRow` 与 `currentBuildCodeStageRow` 两侧的行标识与顺序；独立验收者合并前后各跑同一夹具。
环境与数据：改动前两份旧实现（`currentBuildCodeRow`/`currentBuildCodeStageRow`）在无时间戳、替换行、多 Phase、两候选时间相同夹具下的冻结输出；`status-derivation`；临时任务根。
谁判：未参与实现的独立子代理 `p1-acceptance-verifier`；T001 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-005/row-reference/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=facts 夹具、两份旧实现冻结输出、status/phase 回归测试；observation=合并前后行标识与顺序、单一实现/委托包装、旧测试退出码；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用 `status-derivation` 的 facts 夹具与当前代码；先读旧实现再改；不改规则/facts。
为什么不能再简：必须先冻结合并前基线与合并后比较；只比合并后两处相等或只查导出存在，证不出没有改变行规则、也没有静默删实现。
通过：合并后两处结果与冻结基线一致；本地重复实现删除或只留一个委托包装；既有 status 与 phase 测试不变红；旧行位置规则仍可读；所选导出在基线已存在。
失败：两份规则结果不同、其中一份被静默删除而无等价测试，或旧行读取规则被改变；只比较合并后两处相等而拿不出合并前基线。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-005/`。
证据计划：判什么=当前 build-code 行只剩一份规则；怎么判=用四类夹具比较合并前后行标识/顺序；证据从哪来=`AC-STATUS-005/row-reference/` 与 P1 gate 输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T001 与独立验收后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=合同测试；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs` 与四类 facts 夹具、合并前冻结输出；预期结果=退出 0、合并后与冻结基线一致、只剩一处规则、旧 status/phase 测试不变红；失败条件=两份规则结果不同、静默删除旧规则/缺等价测试、拿不出合并前基线、旧行读取规则被改变。 oracle=ORACLE-STATUS-SURFACE。

- [ ] **AC-STATUS-006**：证据维度与并发缺失即未覆盖（P1 只判负例）

关联：`FR-STATUS-007`。
判定方式：机器可判；判定时点：P1 实现与独立验收改完后。
落点：P1/T003、T004 与 `phases/P1-completion-read-surface.md`。
验证：独立验收者用同一执行证据夹具跑 status，逐项删除既有的身份、位置、时刻、输入、输出与并发依据；P1 不构造“有并发背景”正例。
环境与数据：`status-derivation` 的执行证据夹具、`vnext-delivery-close` 的真实回执夹具、独立验收者按原件自建的缺维度样本、公开 status；并发载体未确认（无正例）。
谁判：未参与实现的独立子代理 `p1-acceptance-verifier`；T003、T004 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-006/evidence-dimensions/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p1-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=既有执行回执/gate/验收证据字段、`status-derivation`/`vnext-delivery-close` 夹具、自建缺维度样本；observation=完成项可指出身份/位置/时刻/输入输出，删除任一维度或并发依据不成立并带 owner，task 锁/孤立开始时间不作证明；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+公开读回。
资源来源：复用现有回执/验收字段与夹具；按原件构造缺身份/位置/时刻/输入/输出/并发样本；不新增第二份留证制度或字段。
为什么不能再简：必须逐项删除既有维度与并发依据看同一入口是否拒绝完成；只测正例或只查字段说明，证不出缺失即未覆盖。
通过：完成项能指出既有字段的身份、位置、时刻与输入输出；删除任一既有维度或并发依据时该项不显示成立，并给 owner 与恢复条件；并发载体未确认时执行类项为 unknown/uncovered，不显示 complete；task 锁或孤立开始时间不被当作证明；不新增第二份运行/并发留证制度或字段。
失败：缺任一维度仍显示完成；用 task 锁冒共享资源证明；新增第二份运行/并发字段；把 P1 未验证的并发正例写成通过。
证据：`quality/evidence/build-code/P1/acceptance/AC-STATUS-006/`。
证据计划：判什么=证据维度与并发缺失即未覆盖（P1 只判负例）；怎么判=逐项删除既有维度/并发依据后读 status；证据从哪来=`AC-STATUS-006/evidence-dimensions/` 与 P1 gate 输出；谁提供=P1 实施者与 `p1-acceptance-verifier`；何时能拿到=T003/T004 与独立验收后；成本类别=命令级+公开读回；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；并发载体缺保持 unknown/uncovered + owner=T009/运行 owner。
测试计划：验证层=合同测试+公开读回；命令或数据=`npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs` 与缺维度/缺并发夹具；预期结果=退出 0、删除任一维度或并发依据该项不成立并给 owner、并发载体未确认时 unknown/uncovered；失败条件=缺任一维度仍完成、task 锁冒共享资源、新增第二份运行/并发字段、把未验证的并发正例写成通过。 oracle=ORACLE-STATUS-SURFACE。

### P2 验收（FR-RTB）

- [ ] **AC-RTB-001**：文档/方案审不带测试结果，代码审三字段只声明/判据

关联：FR-RTB-001；PFACT-001、PFACT-004；SCN-001、SCN-002、SCN-005。
判定方式：机器可判；判定时点：P2 代码审与修复结束后、交付确认前判。
落点：P2/T001 与 `phases/P2-review-test-boundary.md` 的验收 1；门禁命令由该 Phase 给出。
验证：读 `skills/wh-review/scripts/review-materials.mjs` 的 allowlist、`runtime/review/stage-materials.json` 与 `skills/wh-review/scripts/dispatch-review.mjs`，用受控请求走现有材料预检与派发必填校验；独立读者打开合同与旧记录。 若签核要求改 scripts，同看 `dispatch-review.mjs`/`simple-review-runner.mjs` 的单个顶层 ref 解析/派发改动与 provider 终态/记录字段反向断言。
环境与数据：`runtime/review/stage-materials.json`、`skills/wh-review/contracts/build-code-phase.md`、`review-test-boundary`/`terminal-chain` 测试、既有旧审查记录路径与 sha；Node/Vitest；无真实 provider；通道签核原件在场时另读。
谁判：未参与实现的独立测试/验收子代理 `p2-acceptance-reader`；通道签核义务=wh-review owner + T008 原写主（具体个人未点名）。
承接：结论写 P2/T001 完成回件与 `quality/evidence/build-code/P2/acceptance/AC-RTB-001/verdict.md`、`receipt.json` 与测试原输出；通道签核原件放 `P2/channel-calibration.md`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p2-acceptance-reader`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=仓库 allowlist/合同/测试、既有旧审查记录、通道签核原件（若有）；observation=`MATERIAL_FORBIDDEN`/`MATERIAL_INCOMPLETE`、allowlist 键集、实际 bytes 进 packet、旧记录 sha、通道签核；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用仓库现有材料入口、合同测试与只读旧审查记录；不新增 schema/CI/第二控制面；scripts 仅在通道签核要求时用于单个顶层 ref。
为什么不能再简：必须同时验文档面拒绝、代码面接受三字段+通道、实际 bytes 进 packet 与旧记录可读；只改合同文字或只放行 allowlist，证不出代码审能读实际结果。
通过：文档面（方向/细节/spec-maker/task-maker）拒绝 `test_evidence`、`test_context`、`acceptance_evidence`、`execution_files` 并返回 `MATERIAL_FORBIDDEN`；代码面（build-code phase/terminal、run-phase unit）允许三字段声明与单个顶层 `{ref,sha256}` 的 `execution_files`；phase、terminal、run-phase 的正向请求分别经过现有材料预检与对应派发必填校验；合同测试证明解析后的实际结果 bytes 进入 provider packet；合同写明三字段只装声明/判据；旧记录仍可读；通道签核原件在场（通道项）。 具体签核人未具名/未签核时通道项记 `incomplete`，不写通过。
失败：文档面接受测试结果键；代码面把三字段当结果并拒绝 `execution_files`；只放行 allowlist 但实际 bytes 未进 packet；正向请求在派发或材料交付处仍被拒；旧记录不可读；只改说明文字而没有可达的预检/派发证据。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-001/` 的测试输出、allowlist 读数与独立读回原件。
证据计划：判什么=文档/方案审不带测试结果、代码审三字段只声明/判据；怎么判=受控请求走材料预检/派发必填校验，看实际 bytes 进 packet、旧记录读回与通道签核；证据从哪来=`AC-RTB-001/{verdict.md,receipt.json,face-1/}`、测试原输出与 `P2/channel-calibration.md`；谁提供=P2 实施者与 `p2-acceptance-reader`；何时能拿到=P2 代码审与修复结束后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；通道未签核或签核人未点名时通道项 incomplete。
测试计划：验证层=契约测试+材料预检/派发读回；命令或数据=`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/terminal-chain.test.mjs`；预期结果=退出 0，文档面拒绝测试键并返回 `MATERIAL_FORBIDDEN`，代码面接受三字段声明与单个顶层 `{ref,sha256}` 的 `execution_files`，实际 bytes 进 provider packet，旧记录可读；失败条件=文档面接受测试结果键、代码面把三字段当结果并拒绝 `execution_files`、只放行 allowlist 但实际 bytes 未进 packet、正向请求在派发/材料交付处被拒、旧记录不可读、只改文字而无预检/派发证据。 oracle=ORACLE-RTB-BOUNDARY。

- [ ] **AC-RTB-002**：先测试后代码审，终末 single_round，审查只交 findings

关联：FR-RTB-002；PFACT-002；SCN-002、SCN-003。
判定方式：机器可判；判定时点：P2 代码审结束后、交付确认前。
落点：P2/T002 与 `phases/P2-review-test-boundary.md` 的验收 2；门禁命令由该 Phase 给出。
验证：读 `skills/run-phase/SKILL.md`、`workflows/build-code/SKILL.md`、`steps.json`、`skills/wh-review/contracts/build-code-*`，跑顺序合同测试；独立读者从独立测试回件、代码审派发/开始与 S0 绑定读一次实际顺序。
环境与数据：`review-test-order.test.mjs`、`acceptance-plan.test.mjs`、`skills/run-phase/SKILL.md`、`workflows/build-code/SKILL.md`、`steps.json`；本 Phase 自身第 8 步独立测试回件/代码审派发回执与 S0 绑定（可读时）；无真实 provider/整链。
谁判：未参与实现的独立测试/验收子代理 `p2-acceptance-reader`；P2 代码审结束后判定。
承接：结论写 `quality/evidence/build-code/P2/acceptance/AC-RTB-002/verdict.md`、`receipt.json`、`test-change-request.md` 与顺序读回原件；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p2-acceptance-reader`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=现有流程文本/步骤投影/测试、本 Phase 第 8 步派发回执；observation=文本与 steps 顺序、终末 `single_round`、无新 gate、实际测试回件早于代码审派发/开始、只 findings；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+读回。
资源来源：复用现有流程文档、步骤投影与测试；保留旧断言/旧 RED；不改审查轮次或新增步骤。
为什么不能再简：要同时验流程文本/步骤投影和一次实际派发顺序；只读文本证不出执行顺序，只看一次绿证不出终末 `single_round` 和无新门。
通过：流程文本和 `steps.json` 写明独立测试先回报、代码审后开始；同源 Standards/Spec 与 OCR 异源保留；phase 代码审看同一 S0 diff 与声明/结果；测试回件交回早于各代码审派发/开始，且测试与审查输入同属 S0；终末 `single_round` 且无测试先行 gate；代码审输出只有 findings，不出现验收通过判词；无新增步骤、角色、轮次。凭据读不出的顺序记 `incomplete`。
失败：仍写审查/测试并行或「同批」；测试未回报就派代码审；终末新增测试先行或测试门；审查记录写验收通过；新增审查轮次或角色。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-002/` 的顺序合同测试、文本锚、实际派发回执或 `incomplete` 原件。
证据计划：判什么=先测试后代码审、终末 `single_round`、只交 findings；怎么判=顺序合同测试+文本/步骤读回+实际派发/测试回件时间；证据从哪来=`AC-RTB-002/{verdict.md,receipt.json,test-change-request.md}` 与派发回执；谁提供=P2 实施者与 `p2-acceptance-reader`；何时能拿到=P2 代码审结束后；成本类别=命令级+读回；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；顺序凭据读不出记 incomplete。
测试计划：验证层=契约测试+文本/步骤读回；命令或数据=`npx vitest run tests/contract/review-test-order.test.mjs tests/contract/acceptance-plan.test.mjs`；预期结果=退出 0，文本与 steps 写测试回报后代码审、不写并行/同批、终末 `single_round`、同源 Standards/Spec 与 OCR 保留、无新步骤/角色/门；失败条件=仍写并行/同批、测试未回报就派代码审、终末新增测试先行门、审查记录写验收通过、新增审查轮次/角色。 oracle=ORACLE-RTB-ORDER。

- [ ] **AC-RTB-003**：可强制规则落现有检查，旧读法不坏

关联：FR-RTB-003；PFACT-001、PFACT-002、PFACT-003；SCN-001、SCN-002、SCN-005。
判定方式：机器可判；判定时点：P2 代码审与修复结束后。
落点：P2/T001、T002 与 `phases/P2-review-test-boundary.md` 的验收 3；门禁命令由该 Phase 给出。
验证：跑 `tests/contract/review-test-boundary.test.mjs`、`tests/contract/review-test-order.test.mjs` 与受影响回归；用既有旧审查记录路径 `.../workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json`（sha256 `a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef`）核前后字节与读回。
环境与数据：`review-test-boundary`/`review-test-order`/`terminal-chain`/`acceptance-plan` 测试、旧审查记录（sha256 `a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef`）、`stage-materials.json`、`wh-review` 合同、`review-record-route.mjs` 只读；Node/Vitest；无真实 provider。
谁判：未参与实现的独立测试/验收子代理 `p2-acceptance-reader`；P2 代码审与修复结束后判定。
承接：结论写 `quality/evidence/build-code/P2/acceptance/AC-RTB-003/verdict.md`、`receipt.json`、反向对照原输出与旧记录读回；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p2-acceptance-reader`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=现有材料/顺序/流程合同测试、只读旧审查记录、`providerCoverage` 读点；observation=四个测试通过、记录键集无运行/并发新字段、反向对照变红、旧记录 sha 前后一致、无新命令/schema；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用现有测试/旧记录/只读代码；仅反向对照时使用内存/副本，不改原件。
为什么不能再简：要证明规则能被强制执行，必须做反向对照并核旧记录 sha；只有正向测试不能证明规则被钉住，改了也不红。
通过：合同测试分别钉住材料边界、记录字段、`providerCoverage` 不变、只 findings、顺序与终末 `single_round`；通过既有 `recordSimpleReviewRequest`/写出记录面断言顶层记录键与 `provider_results`/`material_coverage` 已知键，不含 `runtime_evidence`/`concurrency`/`resource_domain` 等新字段（`result.schema.json` 开放，只钉当前写出面）；移除 `execution_files`、文档面允许测试键、流程改回并行、审查记录加运行字段时对应断言变红；旧记录 sha 前后一致、可读；未改旧归档字节；未新增命令/schema/CI。
失败：只有文字改动；测试只断言字符串存在而不测材料预检；旧测试被删或放宽；旧记录不可读或 sha 变化。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-003/` 的测试命令、退出码与反向对照原件。
证据计划：判什么=可强制规则落现有检查、旧读法不坏；怎么判=跑四个合同测试+反向对照（移除 `execution_files`、文档面允许测试键、流程回并行、记录加运行字段）+旧记录 sha；证据从哪来=`AC-RTB-003/{verdict.md,receipt.json}`、反向对照原输出与旧记录读回；谁提供=P2 实施者与 `p2-acceptance-reader`；何时能拿到=P2 代码审与修复结束后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=契约测试+反向对照；命令或数据=`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/review-test-order.test.mjs tests/contract/terminal-chain.test.mjs tests/contract/acceptance-plan.test.mjs`；预期结果=退出 0、四个测试发现并通过、记录键集无新字段、反向对照对应断言红、旧记录 sha 不变；失败条件=只改文字、测试只查字符串、旧测试被删/放宽、旧记录不可读或 sha 变化、新增命令/schema/CI。 oracle=ORACLE-RTB-BOUNDARY、ORACLE-RTB-ORDER。

- [ ] **AC-RTB-004**：第 19 问归属与 A/B 回放边界

关联：FR-RTB-004；PFACT-004、PFACT-005；SCN-004、SCN-006。
判定方式：只能人读；判定时点：T003 与代码审完成后、交付确认前。
落点：P2/T003 与 `phases/P2-review-test-boundary.md` 的验收 4；门禁命令由该 Phase 给出。
验证：取 A/B 健康+坏样本的受控回放原件读回；A 用受控文档/方案健康与坏样本，核不读测试结果、坏样本 finding 点名验收不可判/缺验证设计、健康样本不误报；B 用受控代码健康与坏样本，核测试回件先于代码审、坏样本 finding 指到代码/差异、健康样本不误报、只 findings。C 不列入 P2 pass；读其下游缺口记录。 跑 `tests/contract/review-ab-replay.test.mjs` 核 A/B 健康+坏样本与 C 下游缺口的存在/格式、空 findings 不作通过。
环境与数据：`tests/contract/review-ab-replay.test.mjs`；`AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream}/verdict.json` 与原件；旧《规划缺口报告》《交付质量报告》与 T008 卡；P2 证据格式；真实 provider 可用时取原件，不可用记 `unavailable`。
谁判：未参与实现的 `p2-acceptance-reader`；A/B 由 T003 现有审查角色生产，`p2-acceptance-reader` 只判；C 只读缺口。
承接：结论写 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/verdict.md`、A/B/C 各目录 `verdict.json` 与原件、`face-1/`、`consumer-run/` 与 `review-ab-replay` RED/GREEN；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p2-acceptance-reader`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=A/B 健康+坏样本、C 下游缺口记录、`review-ab-replay` 测试、现有文档/代码审查入口与 provider；observation=坏样本命中具体 finding、健康样本不误报、空 findings 不作通过、A 输入无测试结果键、C owner=P1/T009 且 `counts_as_p2_pass=false`、`provider_status`；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=人工判读+命令级（证据格式）。
资源来源：复用既有失败报告与受控样本；A/B 的独立审查走现有入口；C 只记缺口，不由 P2 生产；不新增 provider/角色。
为什么不能再简：必须让 A/B 各自用健康+坏样本拦住一个具体失败并证明互不替代；只跑一个审查、只看健康样本或只让空 findings 通过，证不出回放边界。
通过：A/B 各有健康+坏样本原件且互不替代；A 的输入无测试结果键，坏样本命中受控文档缺陷，健康样本不出该具体 finding；B 坏样本命中受控代码缺陷，健康样本不误报，审查记录只有 findings、不是验收通过；空 findings 不得作为 A/B 坏样本回放通过件；C 只记具名下游/缺口（owner=P1/T009），不写 P2 pass；P1/T009 未交项写 owner 与恢复条件。 `tests/contract/review-ab-replay.test.mjs` 退出 0（五个目录与 `verdict.json` 齐全、格式合规、A/B 目录各至少一份非 `verdict.json` 原件、A/B `provider_status=available`）；A/B 坏样本 `findings` 非空、`empty_findings_is_pass=false`、空 findings 不得作为通过件；C `owner` 含 P1/T009、`counts_as_p2_pass=false`。
失败：用一个审查判词包办 A/B；A 读测试结果、坏样本不命中已知缺陷或空 findings；B 签验收、坏样本不命中或空 findings；C 被写成 P2 pass；把 P1/T009 未交结果冒成本包完成。 证据缺失、`verdict.json` 格式不合、A/B `provider_status` 不是 `available` 或空 findings 被记作通过（`review-ab-replay` 红）；
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-004/` 的 A/B 健康+坏样本原件、C 缺口记录与未覆盖说明。 `tests/contract/review-ab-replay.test.mjs` 的 RED/GREEN 原输出与 A/B `verdict.json`、C 缺口记录。
证据计划：判什么=第 19 问归属与 A/B 回放边界；怎么判=`review-ab-replay` 核证据存在/格式与空 findings 不通过，`p2-acceptance-reader` 人读具体 finding；证据从哪来=`AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream}/verdict.json` 与原件、`review-ab-replay` RED/GREEN；谁提供=T003 生产与 `p2-acceptance-reader` 判定；何时能拿到=T003 与代码审完成后；成本类别=人工判读+命令级；拿不到怎么办=真实 provider 不可用记 `unavailable`，坏样本未命中/证据缺失记 `incomplete` + owner；不用健康样本/空 findings 顶替。
测试计划：验证层=契约测试+独立人读；命令或数据=`npx vitest run tests/contract/review-ab-replay.test.mjs` 与 A/B/C 证据目录；预期结果=退出 0、五目录与 `verdict.json` 齐全格式合规、A/B `provider_status=available`、坏样本 `findings` 非空且命中具体缺陷、健康样本不误报、A 输入无测试结果键、C owner 含 P1/T009 且 `counts_as_p2_pass=false`；失败条件=证据缺失/格式不合、A/B `provider_status` 不是 available、空 findings 被记作通过、用一个审查判词包办 A/B、C 被写成 P2 pass、把 P1/T009 未交结果冒成本包完成。 oracle=ORACLE-RTB-REPLAY。

### P3 验收（FR-DISP）

- [ ] **AC-DISP-001**：已有页面消费同一状态并显示三态、动作与缺口

关联：FR-DISP-001、FR-DISP-005；PFACT-001、PFACT-003、PFACT-004；SCN-001、SCN-005。
判定方式：需真实环境，可用自动化采集判；判定时点：T001 实现与独立验收改完后、Phase 收口前，不晚于页面验收门。
落点：P3/T001 与 `phases/P3-page-routes-handoff.md` 的页面六项/验收 1；门禁命令由该 Phase 给出。
验证：用 P1 冻结的 `current_close.route_state` 与 `domains.stage_quality` 夹具（规划、轻档、复杂三态，含缺件、等待动作、缺字段动作、逐项结果缺失、红交付缺口/ref）走现有页面派生入口 `buildPageData`（ORACLE-DISP-PAGE 至少一个断言经 `buildPageData`；纯 `routeStatusView` 单测只作补充，不能成为唯一门禁；删除 `buildPageData` 的状态消费/映射调用时同一断言必须红）；再打开生成的页面状态块；再用同一任务的两个阶段样本、故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）的样本、stage 上下文但缺 `current_close`、status 调用失败/身份不符、`route_state` 畸形样本；独立读者对照同次公开 status 与页面配对的 `current_close`，读回三态、质量摘要（只取 `domains.stage_quality`）、动作、依据、缺口（source_refs、影响、owner、恢复条件）并与同任务/同阶段核对。按 T008 L129–L132 的既有发布路径（规划第 11 步/原发布者、`skills/answer-as-page/scripts/render-answer-page.mjs` 与既有登记事件、`planning-close-page-publication` 回执）产出当次页面并实际打开；隔离副本只撤生产发布调用（健康收口与命令仍产生当次原件；旧页可打开也须红）时，本次页面对/实际打开断言必须红；若本次无真实规划页可跑，记 pending、owner=T007/T009，不写通过。
环境与数据：P1 冻结形状的规划/轻档/复杂 `current_close` 夹具（含 `route_state` 与 `stage_quality`）、`buildPageData`、P2 判词边界、既有 `cockpit-autogen`/`cockpit-event` 页面夹具、旧页面/旧终末、真实 P1 验收夹具（交付后）；真实规划页发布回件未交时按 `pending`；视口目标 1440×900 与 390×844（计划值，未观察）。
谁判：未参与实现的 `p3-acceptance-verifier`；页面设计面另由 `p3-page-reviewer` 判。
承接：结论写 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`、`status-fixture.json`、`wrong-stage-fixture.json`、`verdict.md`、`face-1/`、`consumer-run/`、`page-review/`、`generated/`；无真实规划页另落 `consumer-run/publication-pending.md`，owner=T007/T009；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p3-acceptance-verifier`（页面六项另 `p3-page-reviewer`）；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=P1 形状 DTO、`buildPageData`/`overview-template`、既有页面夹具、原发布命令/页面事件、浏览器；observation=页面状态块三态/质量摘要/项/动作/缺口/历史标记、实际打开、只撤生产发布调用时断言红；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=页面读回级+真实环境。
资源来源：复用 P1 冻结接口与既有页面夹具/发布命令；真实规划页缺失时 `pending`，不新造页面/数据源/发布者。
为什么不能再简：必须经 `buildPageData` 消费 `current_close`、打开实际页面并检查旧回退/阶段冲突/缺件；只测纯映射或只看文本，证不出页面显示和真实发布；只撤生产发布调用时断言必须红。
通过：页面状态块显示完成/部分完成/阻塞/未证明/进行中与项表逐项结果；质量摘要只取 `current_close.domains.stage_quality`，旧顶层 `quality`/`terminal_assessment` 不当当前输入；每个动作按 P1 实际字段显示执行主体、对象、来源与恢复条件，等待/未知不显示为可执行，缺字段显示 unknown + owner，项表逐项结果缺失不显示完成；缺口带 source_refs、owner 与恢复条件，红交付缺口保留失败原因/依据/动作可用性；旧终末 `stageStatus` 与 P5 投影仍可读，无 stage 上下文的旧页回退旧读法；有当前状态时旧终末只在「历史/兼容」块显示，页面同时看到旧标签与历史标记，旧 `stageStatus.label` 原值按旧名可读但不作当前；有 stage 但缺当前状态或 status 不可读时页面可打开、当前状态不冒完成、旧投影只标历史，显示具名缺口与 owner；故意传错阶段且 facts 最后 stage 不同时的 `STATUS_STAGE_CONFLICT` 标非同源与阶段冲突，不以同任务同阶段或 `route_state.stage` 回显自证；规划路线审查/测试列按 P1 规划项表标 `not_applicable` 并引表；页面仍由原发布者沿现有命令更新，没有新增页面、数据源或 facts 写入；真实发布入口产出当次页面并实际打开，只撤生产发布调用时断言红。
失败：页面仍只在 build-code 终末读状态；规划/轻档页面不显示当前状态；显示完成但状态缺件；动作无主或无恢复条件、等待/未知动作显示为可执行、项表逐项结果缺失仍显示完整、或 P1 没给的字段被推导；缺口无 source_refs 却声称可打开；有当前 stage 但缺当前状态仍显示旧完成；同任务同阶段相等但存在阶段冲突缺口仍判同源；旧标签被删除/改名或历史标记不可见；页面直接读 facts 重算；只撤生产发布调用后本次页面对/实际打开断言仍绿。
证据：`quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`、`status-fixture.json`、`wrong-stage-fixture.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`、`consumer-run/publication-receipt.json`、`consumer-run/publication-open.md`、`page-review/report.md`、`generated/planning-close.html`、`generated/planning-close.nodes.json`；未产生时写 `incomplete`/`unavailable` + owner。若本次无真实规划页，另落 `consumer-run/publication-pending.md`，owner=T007/T009。
证据计划：判什么=已有页面消费同一状态并显示三态、动作与缺口；怎么判=`buildPageData` 断言+生成页面读回+真实发布/打开+旧页/缺件/阶段冲突样本；证据从哪来=`AC-DISP-001/*` 与页面六项报告；谁提供=P3 实施者、`p3-acceptance-verifier` 与 `p3-page-reviewer`；何时能拿到=T001 实现与独立验收后；成本类别=页面读回级+真实环境；拿不到怎么办=真实规划页缺记 `pending`/T007/T009；其他按真实尝试记 `incomplete`/`unavailable` + owner，旧页/接口不符停并回 owner。
测试计划：验证层=页面数据/模板合同测试+实际页面打开；命令或数据=`npx --no-install vitest run tests/contract/page-display-surface.test.mjs` 与 `cockpit-autogen`/`cockpit-event` 等回归、真实发布命令；预期结果=退出 0、页面显示三态/质量摘要/动作/缺口/历史标记、旧页可读、真实发布入口产出当次页并实际打开、只撤生产发布调用时同一断言红；失败条件=页面仍只在终末读状态、显示完成但缺件、动作无主/无恢复条件、等待/未知动作显示可执行、项表逐项结果缺失仍完整、P1 未给字段被推导、旧标签/历史标记不可见、页面直接读 facts 重算、只撤生产发布调用后断言仍绿。 oracle=ORACLE-DISP-PAGE。

- [ ] **AC-DISP-002**：三条路线收口与读回同一状态且不新增门

关联：FR-DISP-002、FR-DISP-005；PFACT-002、PFACT-003、PFACT-004；SCN-002。
判定方式：需真实环境，可用自动化采集判；判定时点：T002 实现与独立验收改完后、Phase 收口前。
落点：P3/T002 与 `phases/P3-page-routes-handoff.md` 的验收 2；门禁命令由该 Phase 给出。
验证：跑 `tests/contract/route-display-surface.test.mjs` 与现有路线测试；独立读者打开规划第 10/11 步、普通第 9 步、小改动第 6/7 步，沿卡内指针用同一 P1 状态夹具读回三态、质量摘要、项表逐项结果、动作、缺口与 owner；再用故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）、缺字段动作、等待动作、逐项结果缺失样本；无页路线从公开 CLI 与 handoff 读回。规划第 10/11 步按 T008 L129–L132 原发布命令由原发布者产出当次页面并实际打开；隔离副本只撤生产发布调用（健康收口与命令仍产生当次原件；旧页可打开也须红）时，本次页面对/实际打开断言必须红；若本次无真实规划页可跑，记 pending、owner=T007/T009，不写通过。
环境与数据：P1 形状三路线 DTO（含 `stage_quality`、阶段冲突、缺字段/等待动作、逐项结果缺失、规划无分列项）、`route-display-surface.test.mjs`、`make-decision-flows.test.mjs`、三份路线 `SKILL.md`、无页路线 CLI+handoff、真实规划页发布回件（缺时 `pending`）；视口不适用（文本读回）。
谁判：未参与实现的 `p3-acceptance-verifier`；T002 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/route-readback.md`、`wrong-stage-fixture.json`、`action-gap-fixture.json`、`verdict.md`、`face-1/`、`consumer-run/`、`publication-receipt/open`（无真实页则 `publication-pending.md`）；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p3-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=三份路线文本/测试、P1 状态夹具、公开 CLI+handoff、真实规划页发布命令；observation=三路线都在原有收口步骤读 `current_close`、阶段冲突、动作四字段、不新增步骤/门/页面、真实发布/打开；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+真实环境。
资源来源：复用现有路线文件与测试、P1 状态夹具、无页 CLI+handoff；规划页缺失记 `pending`，不新增页面。
为什么不能再简：必须三条路线逐一读同一状态，并检查不新增步骤/角色/门及真实发布；只跑一条路线或只查文本提及 `current_close`，证不出同源与不新增控制面。
通过：三条路线各自在原有收口/读回步骤读 `--stage=make-decision` 的 `current_close`；质量摘要只取 `current_close.domains.stage_quality`；同任务同阶段只是必要条件，是否同源以 P1 `STATUS_STAGE_CONFLICT` 缺口为准，不以 `route_state.stage` 或 `stage_source` 回显自证；显示项表逐项结果；每个动作按 P1 实际字段显示执行主体、对象、来源、恢复条件（缺字段 unknown + owner，等待/未知不显示可执行），项表逐项结果缺失不显示完成；缺件带 source_refs/owner 与下一步，红交付缺口保留原失败信号；规划路线审查/测试列按 P1 规划项表标 `not_applicable`；不新增步骤、角色、机器门、完成回执或页面；无页路线不出现新页面；现有确认、步骤证据与验收义务保持；真实发布入口产出当次页面并实际打开，只撤生产发布调用时断言红。
失败：任一收口步骤不读同一状态；各路线自写三态；把同任务同阶段相等当同源证明；动作缺字段不显示 unknown+owner、等待/未知动作显示为可执行、项表逐项结果缺失仍显示完整；把步骤留痕/exit 0/材料就绪当完成；新增步骤/角色/门；无页路线新建页面；只撤生产发布调用后本次页面对/实际打开断言仍绿。
证据：`quality/evidence/build-code/P3/acceptance/AC-DISP-002/route-readback.md`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`、`consumer-run/publication-receipt.json`、`consumer-run/publication-open.md`、`wrong-stage-fixture.json`、`action-gap-fixture.json`；未产生时写 `incomplete`/`unavailable` + owner。若本次无真实规划页，另落 `consumer-run/publication-pending.md`，owner=T007/T009。
证据计划：判什么=三条路线收口与读回同一状态且不新增门；怎么判=`route-display-surface` 合同测试+三路线文本读回+真实规划页发布/打开+阶段冲突/动作/逐项缺失样本；证据从哪来=`AC-DISP-002/*` 与 `make-decision-flows` 回归；谁提供=P3 实施者与 `p3-acceptance-verifier`；何时能拿到=T002 实现与独立验收后；成本类别=命令级+真实环境；拿不到怎么办=无真实规划页记 `pending`/T007/T009；其他按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=合同测试+路线文本读回+真实发布；命令或数据=`npx --no-install vitest run tests/contract/route-display-surface.test.mjs tests/contract/make-decision-flows.test.mjs` 与三路线夹具；预期结果=退出 0、三条路线原有收口步骤读同一 `current_close`、质量摘要只取 `domains.stage_quality`、阶段冲突可核、动作四字段/等待/逐项缺失按规则、不新增步骤/角色/门/页面、真实发布入口产出当次页并打开、只撤生产发布调用时断言红；失败条件=任一收口步骤不读同一状态、各写一套三态、同阶段相等当同源、动作/等待/逐项缺失处理错、把步骤留痕/exit 0 当完成、新增步骤/角色/门/页面、无页路线新建页面。 oracle=ORACLE-DISP-ROUTE。

- [ ] **AC-DISP-003**：stage-handoff 读回同一状态、缺口 owner 与下一步但不成为质量门

关联：FR-DISP-003、FR-DISP-005；PFACT-002、PFACT-003、PFACT-005；SCN-003、SCN-006。
判定方式：只能人读；判定时点：T003 实现与独立验收改完后、Phase 收口前。
落点：P3/T003 与 `phases/P3-page-routes-handoff.md` 的验收 3；门禁命令由该 Phase 给出。
验证：跑 `tests/contract/handoff-display-surface.test.mjs` 与现有交接测试；独立读者按 `stage-handoff` 既有步骤 2/3/4/7 用公开状态夹具读回四类信息、三句（做到哪、还差什么、下一步等谁）、质量摘要与逐项结果；用发布时快照正例、发布后状态变化样本、快照缺失/读不到样本、故意传错阶段（有 `STATUS_STAGE_CONFLICT`）样本、缺字段动作、等待动作与逐项结果缺失样本；只拿交接原件打开一条缺口及其 owner、恢复条件。 再做独立接手人第一次使用读回：未参与写卡/实现的接手者只拿同版 T008 卡与卡内明示供件，按 T008 卡首项使用动作与附录 C 的公开状态命令从正常入口打开当次交接、核对同一任务身份与阶段、打开第一项后续依据，拿到可核下一步/缺口/owner；规划冷读以 T008 任务根既有冷读原件为准，读者须指出从哪开工、先跑什么、该看到什么、拿到什么原件、缺什么；隔离文稿副本移去首项使用动作、只留检查句时，独立读者必须判不足并指出失去的动作与卡内位置。T010 的规范落点与下轮读取不在本次判据内。
环境与数据：`handoff-display-surface.test.mjs`、`p9-stage-reflection-handoff.test.mjs`、P1 形状 `current_close`（含 `stage_quality`）、P2 判词边界、发布时快照正例/发布后变化/快照缺失、阶段冲突、缺字段/等待动作/逐项缺失、T008 卡 L54–59、L123–124 附录 C 两次判定与同版卡、规划冷读原件（缺时 `incomplete`，owner=T007/T009，lead 代管时 owner=lead）、移去首项使用动作只留检查句的隔离副本；T010 不在本次判据。
谁判：未参与实现的 `p3-acceptance-verifier`；独立接手人/读者（未参与写卡/实现）做第一次使用读回；规划冷读原件为既有。
承接：结论写 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/handoff-readback.md`、`three-sentences.md`、`gap-open.md`、`snapshot-before.json`、`post-publication-change.json`、`snapshot-missing.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p3-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=交接步骤文件/测试、P1 状态夹具、P2 边界、发布时快照样本、T008 卡与附录 C、规划冷读原件；observation=四类信息/三句、质量摘要与逐项结果、动作/缺口 owner/恢复条件、快照与发布后进展、独立接手第一次使用与只留检查句负例；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=人工判读+合同测试。
资源来源：复用现有 `stage-handoff` 文件/测试、T008 卡与附录 C、P1 夹具；规划冷读原件未交保持 `incomplete`；不新增字段/门/页面。
为什么不能再简：必须由独立接手人按 T008 卡与附录 C 从正常入口实际使用、找到可核下一步/缺口/owner，并用移去首项使用动作只留检查句的副本验负例；只读交接文本或只测三句，证不出第一次使用可照用。
通过：交接正文与发布时公开状态快照同源，显示项表逐项结果与质量摘要（只取 `current_close.domains.stage_quality`）；动作按 P1 实际字段带执行主体、对象、来源、恢复条件（缺字段 unknown + owner，等待/未知不显示可执行），项表逐项结果缺失不显示完成；缺口带 source_refs、影响、owner、恢复条件可打开，红交付缺口保留原失败信号；发布时快照最小集合（`task_id`、`stage`、`route_state.state`、item result、gap code/owner/source_refs、`route_state.source_refs`、发布时 status ref/sha）写入既有区块或同批只读原件；步骤 7 以发布时快照为权威，当前同任务同阶段状态只作「发布后进展」对照，变化标「发布后进展」不判不一致、不覆盖旧交接；快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；同任务同阶段只是必要条件，是否同源以 `STATUS_STAGE_CONFLICT` 为准；阶段值仍只用七个合法值；交接仍是派生视图、非质量门/非许可证/非正式材料替身；不新增 facts 字段、写入器、schema、公共命令或门；缺件、任务/阶段上下文缺失、阶段不符、状态不可读与下轮未读取按 `incomplete`/`unavailable` + owner 记录；T008 侧缺口可打开，T010 另判。 独立接手人（未参与写卡/实现）照 T008 卡/附录 C 从正常入口完成第一次交接读回：规划冷读能指导第一次使用；实施照卡读回在合格输入上读到规划已交接、当前许可的一步与可复核原件，拿到可核下一步/缺口/owner；只撤同次接手读回原件的隔离样本显示该项未覆盖并按缺件给下一步；移去首项使用动作、只留检查句的副本被独立读者判不足；规划冷读原件未交时不写通过。
失败：交接不读同一状态；只在会话说已更新；缺口无 source_refs/owner；跨阶段混用；用当前 status 覆盖发布时快照或把发布后进展判为不一致；快照缺失/读不到不写缺口与 publisher owner；动作缺字段不显示 unknown+owner、等待/未知动作显示为可执行、项表逐项结果缺失仍显示完整；同任务同阶段相等就判同源；交接变成质量门或完成账；新增字段/命令/schema；把 T010 下轮读取或规范落点写成 T008 通过。 首次使用读回只留检查句/移去首项使用动作仍判可照用、拿不到可核下一步/缺口/owner、或规划冷读原件未交却写通过；
证据：`quality/evidence/build-code/P3/acceptance/AC-DISP-003/handoff-readback.md`、`three-sentences.md`、`gap-open.md`、`snapshot-before.json`、`post-publication-change.json`、`snapshot-missing.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生时写 `incomplete`/`unavailable` + owner。规划冷读以 T008 任务根既有冷读原件为准（当前未交时写 `incomplete` + owner=T007/T009，lead 代管时 owner=lead）。
证据计划：判什么=`stage-handoff` 读回同一状态、缺口 owner 与下一步但不成为质量门，且独立接手第一次使用可照卡；怎么判=`handoff-display-surface` 测试+步骤/四类信息读回+发布时快照/发布后变化/快照缺失+独立接手人第一次使用读回+只留检查句负例；证据从哪来=`AC-DISP-003/{handoff-readback.md,three-sentences.md,gap-open.md,snapshot-*.json,face-1/readback.md,consumer-run/readback.md,verdict.md}`；谁提供=T003 实施者、`p3-acceptance-verifier` 与独立接手人/读者；何时能拿到=T003 实现与独立验收后；成本类别=人工判读+命令级；拿不到怎么办=规划冷读原件未交记 `incomplete`（owner=T007/T009，lead 代管时 owner=lead）；其他按真实尝试记 `incomplete`/`unavailable` + owner。
测试计划：验证层=交接合同测试+独立人读/接手读回；命令或数据=`npx --no-install vitest run tests/contract/handoff-display-surface.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs` 与 T008 卡/附录 C、交接与公开状态样本；预期结果=退出 0、交接读同一状态且缺口可打开、快照与发布后进展正确、独立接手人拿到可核下一步/缺口/owner、只留检查句副本被判不足、非质量门/无新增字段/命令；失败条件=交接不读同一状态、缺口无 owner、用当前 status 覆盖快照/发布后进展判不一致、快照缺失不写缺口、动作/等待/逐项缺失处理错、交接成质量门或完成账、新增字段/命令/schema、首次使用只留检查句仍判可照用、拿不到可核下一步、规划冷读原件未交却写通过。 oracle=ORACLE-DISP-HANDOFF。

- [ ] **AC-DISP-004**：审查与测试分列显示，缺件不互相替代

关联：FR-DISP-004；PFACT-001、PFACT-002、PFACT-003；SCN-004。
判定方式：机器可判；判定时点：T001–T003 实现与独立验收改完后、Phase 收口前。
落点：P3/T001–T003 与 `phases/P3-page-routes-handoff.md` 的验收 4；门禁命令由该 Phase 给出。
验证：以 P2 冻结的判词边界为准，只从 P1 `current_close.route_state` 项 `L-02/L-03/C-01/C-02` 与 `current_close.domains.stage_quality` 构造正例与两个缺口样本（审查有/测试缺；测试通过/审查缺），分别走页面、路线读回与交接；显示面不直接读 `quality/reviews`/`quality/tests` 或 P2 记录；再用规划路线（P1 规划项表 `P-01`–`P-08` 无分列项）、轻档/复杂项缺失、旧顶层 quality 有值但当前项缺、`stage_quality` 冻结字段之外的子字段样本；独立读者打开显示与文本原件，对照 P1/P2 冻结输入。
环境与数据：P1 `current_close` 的项 `L-02/L-03/C-01/C-02` 与 `domains.stage_quality` 冻结子字段、P2 判词边界、page/route/handoff 三个合同测试、任务根受控样本 `gap-review-missing-test.json`/`gap-test-pass-review-missing.json`/`planning-not-applicable.json`、规划/轻档/复杂与旧字段样本；真实 T007/T009 输入未交记未覆盖。
谁判：未参与实现的 `p3-acceptance-verifier`；T001–T003 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P3/acceptance/AC-DISP-004/split-readback.md`、三个样本 JSON、`verdict.md`、`face-1/`、`consumer-run/`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p3-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=三个显示面测试、P1 状态/质量子字段、P2 边界、既有旧字段/旧记录；observation=页面/路线/交接都分列、两个单缺样本、规划 `not_applicable` 与理由、旧字段只历史、矛盾样本、不读冻结外子字段；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级+读回。
资源来源：复用 P1 冻结项与 `stage_quality` 子字段、P2 判词边界和现有显示面测试；不直接读 `quality/reviews`、`quality/tests` 或 P2 记录；不新造样本源。
为什么不能再简：必须覆盖页/路线/交接三面、两个单缺样本和规划 `not_applicable`；只测一类或只查合并词，证不出审查/测试不互相替代，也无法发现从 `stage_quality` 拆列。
通过：页面、路线与交接都分列审查与测试/验收；当前分列以 P1 `route_state` 项 `L-02/L-03/C-01/C-02` 为准，质量摘要另读 `current_close.domains.stage_quality`，不从 `stage_quality` 冻结字段之外的字段补列；规划路线审查/测试列标 `not_applicable`，理由=“P1 规划项表无 L-02/L-03/C-01/C-02”并引表；轻档/复杂有项缺失/不可读显示 `unavailable`/`incomplete`/`unknown` + owner，不冒不适用；旧 `quality`/`terminal_assessment` 只作历史/兼容，不填当前缺项、不覆盖当前缺口；审查空 findings、provider 成功或测试绿都不生成另一类通过；缺一类时显示 `unavailable`/`incomplete`/`unknown` + owner/恢复条件，不用另一类替代；当前缺件 + 旧终末通过的矛盾样本仍显示当前缺口与历史标注，不显示当前通过；`DISPLAY_INPUT_CONFLICT` 只作显示缺口码，不使用验收词 `inconsistent` 当显示状态；旧审查/测试原件与旧字段仍可读。
失败：合并成一个通过标签；审查结论显示为测试通过；测试绿显示为审查通过；缺一件仍显示完成；用旧终末字段补当前缺项或覆盖当前缺口；把规划路线应标的 not_applicable 伪造成缺口/从别处补数据；把轻档/复杂应有项缺失写成 not_applicable；读取 `stage_quality` 冻结字段之外的子字段当当前分列来源；复用验收词 `inconsistent` 或改验收词表；为显示修改审查/测试记录或字段。
证据：`quality/evidence/build-code/P3/acceptance/AC-DISP-004/split-readback.md`、`gap-review-missing-test.json`、`gap-test-pass-review-missing.json`、`planning-not-applicable.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生时写 `incomplete`/`unavailable` + owner。
证据计划：判什么=审查与测试分列显示、缺件不互相替代；怎么判=以 P1 `route_state` 项与 `stage_quality` 构造正例和两个单缺/规划/旧字段/矛盾样本，走页面、路线、交接三面；证据从哪来=`AC-DISP-004/{split-readback.md,gap-review-missing-test.json,gap-test-pass-review-missing.json,planning-not-applicable.json,verdict.md,face-1/readback.md,consumer-run/readback.md}`；谁提供=P3 实施者与 `p3-acceptance-verifier`；何时能拿到=T001–T003 与独立验收后；成本类别=命令级+读回；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；T007/T009 输入未交记未覆盖。
测试计划：验证层=三面合同测试+读回；命令或数据=`npx --no-install vitest run tests/contract/page-display-surface.test.mjs tests/contract/route-display-surface.test.mjs tests/contract/handoff-display-surface.test.mjs` 与 P1 分列样本；预期结果=退出 0、页面/路线/交接分列审查与测试/验收、规划 `not_applicable` 带理由、轻档/复杂应有项缺失/不可读为 `unavailable`/`incomplete`/`unknown` + owner、旧字段只历史、两个单缺不互相替代、`DISPLAY_INPUT_CONFLICT` 只作显示缺口码；失败条件=合并成一个通过标签、审查结论显示为测试通过、测试绿显示为审查通过、缺一件仍完成、旧终末补当前缺项、规划路线伪造缺口/补数据、轻档/复杂缺失写 `not_applicable`、读取 `stage_quality` 冻结清单外字段、复用验收词 `inconsistent`、为显示改记录。 oracle=ORACLE-DISP-PAGE、ORACLE-DISP-ROUTE、ORACLE-DISP-HANDOFF。

- [ ] **AC-DISP-005**：旧页面/旧读法保留且不新增数据源或控制面

关联：FR-DISP-005、FR-DISP-001、FR-DISP-002、FR-DISP-003；PFACT-001、PFACT-004、PFACT-005；SCN-005、SCN-006。
判定方式：机器可判；判定时点：T001–T003 实现与独立验收改完后、Phase 收口前。
落点：P3/T001–T003 与 `phases/P3-page-routes-handoff.md` 的验收 5；门禁命令由该 Phase 给出。
验证：跑页面/路线/交接新测试与既有回归（`cockpit-autogen.test.mjs`、`cockpit-event.test.mjs`、`answer-as-page-skill.test.mjs`、`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs`）；核对 `git diff --name-only` 只含本包写集；打开旧页/旧终末/无页轻档并用公开入口读回；在有当前状态的旧终末页同时检查旧标签、历史标记与旧字段名；核对 help/命令集与文件清单。
环境与数据：三个新合同测试与既有回归（`cockpit-autogen`、`cockpit-event`、`answer-as-page-skill`、`make-decision-flows`、`p9-stage-reflection-handoff`）、`git diff --name-only`、旧页/旧终末/无页轻档、有 stage 但缺 `current_close` 的当前页、旧标签/历史标记/旧字段名、help/命令集；T009/T010 未交项。
谁判：未参与实现的 `p3-acceptance-verifier`；T001–T003 实现与独立验收改完后判定。
承接：结论写 `quality/evidence/build-code/P3/acceptance/AC-DISP-005/legacy-readback.md`、`history-marker-readback.md`、`diff-files.txt`、`verdict.md`、`face-1/`、`consumer-run/`；另引 `P3/readiness.md` 与 `P3/review/status.md`；未产生记 `incomplete`/`unavailable` 与 owner。
成本：executor=`p3-acceptance-verifier`；estimate_min=未估（owner=lead/原 AC 作者）；hard_cap_min=未设（owner=lead/原 AC 作者）；resources=新测试与五份旧回归、`git diff`、旧页/旧终末样本、help/命令清单；observation=旧字段/标签/测试保持、历史标记只读且不写回、当前缺状态不冒完成、无新数据源/命令/schema/CI/第二账、diff 只含本包写集；retry_cap=未设（owner=lead/原 AC 作者）；evidence_tier=命令级。
资源来源：复用现有页面/路线/交接回归、旧页/旧终末夹具与 git 工作树；不改旧断言求绿；T009/T010 未交项保持未覆盖。
为什么不能再简：要同时验旧读法回归、diff 范围、help/命令清单与历史标记边界；只跑新测试或只看新字段，证不出旧页/旧字段未坏且未新增控制面。
通过：无 stage 上下文的旧页面与旧终末 `stageStatus` 保持；旧字段/旧标签/旧测试通过；有当前状态时旧顶层 `quality`/`terminal_assessment` 与旧 `stageStatus.label` 保留原值并按旧名可读，页面同时看到旧标签与只读历史/兼容标记；该标记不写回 facts/review/acceptance、不是后端 schema 字段；有 stage 但缺当前状态的页面可打开、当前状态不冒完成、旧投影只标历史并给 owner；无页路线没有新页面；未新增数据源、公共命令、持久 schema、CI、角色、门或第二进度账；缺口/影响/source_refs/owner/恢复条件可打开；T009/T010 未交项按 `unavailable`/`incomplete` 记 owner，不计本包通过。
失败：旧字段改名/删除/重定义；旧页打不开；旧标签原值被改/删或历史标记不可见；历史标记被写回源记录或做成后端 schema 字段；新增页面/数据源/命令/schema/CI/第二账；旧测试被删或放宽；把 T009/T010 未交项写成通过。
证据：`quality/evidence/build-code/P3/acceptance/AC-DISP-005/legacy-readback.md`、`history-marker-readback.md`、`diff-files.txt`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生时写 `incomplete`/`unavailable` + owner。任务根 `quality/evidence/build-code/P3/readiness.md` 与 `quality/evidence/build-code/P3/review/status.md`。
证据计划：判什么=旧页面/旧读法保留且不新增数据源或控制面；怎么判=新测试与五份旧回归、`git diff --name-only`、旧页/旧终末/缺当前状态页、help/命令清单；证据从哪来=`AC-DISP-005/{legacy-readback.md,history-marker-readback.md,diff-files.txt,verdict.md,face-1/readback.md,consumer-run/readback.md}` 与 `P3/readiness.md`、`P3/review/status.md`；谁提供=P3 实施者与 `p3-acceptance-verifier`；何时能拿到=T001–T003 与独立验收后；成本类别=命令级；拿不到怎么办=按真实尝试记 `incomplete`/`unavailable` + owner；T009/T010 未交项按 owner 记未覆盖。
测试计划：验证层=合同测试+旧回归+diff/help 核对；命令或数据=`npx --no-install vitest run tests/contract/page-display-surface.test.mjs tests/contract/route-display-surface.test.mjs tests/contract/handoff-display-surface.test.mjs tests/contract/cockpit-autogen.test.mjs tests/contract/cockpit-event.test.mjs tests/contract/answer-as-page-skill.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs` 与 `git diff --name-only`、help/命令集；预期结果=退出 0、旧字段/标签/测试通过、历史标记只读可见、当前缺状态不冒完成、无新数据源/命令/schema/CI/第二账、diff 只含本包写集；失败条件=旧字段改名/删除/重定义、旧页打不开、旧标签/历史标记不可见、历史标记写回源记录/做 schema、新增页面/数据源/命令/schema/CI/第二账、旧测试被删/放宽、把 T009/T010 未交项写成通过。 oracle=ORACLE-DISP-PAGE、ORACLE-DISP-ROUTE、ORACLE-DISP-HANDOFF。

## Appendix B — 编号与来源对照

正文中文编号与机器编号在这里一一对应。原 PFACT/SCN 编号在包内保留，全局编号用包前缀；不新增 PFACT、不新增 FR/AC。

### 原始需求到 FR / AC / Phase

| 原始需求 | FR | AC | Phase |
| --- | --- | --- | --- |
| 需求 1（需求 4） | `FR-STATUS-001`、`FR-STATUS-007`、`FR-STATUS-008` | `AC-STATUS-001`、`AC-STATUS-006` | P1 |
| 需求 2（需求 8） | `FR-STATUS-006`、`FR-RTB-001`、`FR-RTB-002`、`FR-RTB-003`、`FR-DISP-004` | `AC-STATUS-003`、`AC-RTB-001`、`AC-RTB-002`、`AC-RTB-003`、`AC-DISP-004` | P1、P2、P3 |
| 需求 3（需求 19） | `FR-STATUS-001`、`FR-STATUS-002`、`FR-DISP-001`、`FR-DISP-002`、`FR-DISP-003` | `AC-STATUS-001`、`AC-STATUS-002`、`AC-DISP-001`、`AC-DISP-002`、`AC-DISP-003` | P1、P3 |
| 需求 4（第 19 问） | `FR-STATUS-007`、`FR-RTB-001`、`FR-RTB-004` | `AC-STATUS-006`、`AC-RTB-001`、`AC-RTB-004` | P1、P2 |
| 需求 5（第 20 问） | `FR-STATUS-008`、`FR-DISP-003`、`FR-DISP-005` | `AC-STATUS-001`、`AC-STATUS-003`、`AC-DISP-003`、`AC-DISP-005` | P1、P3 |
| 需求 6（审查回放） | `FR-RTB-002`、`FR-RTB-004` | `AC-RTB-002`、`AC-RTB-004` | P2 |
| 原始落点 L297 | `FR-STATUS-002`、`FR-STATUS-004`、`FR-DISP-001`、`FR-DISP-002`、`FR-DISP-003`、`FR-DISP-005` | `AC-STATUS-002`、`AC-STATUS-004`、`AC-DISP-001`、`AC-DISP-002`、`AC-DISP-003`、`AC-DISP-005` | P1、P3 |
| 原始落点 L348 | `FR-RTB-003` | `AC-RTB-003` | P2 |
| 原始落点 L313–314/L539 | `FR-STATUS-008`、`FR-RTB-004`、`FR-DISP-002`、`FR-DISP-003`、`FR-DISP-005` | `AC-STATUS-001`、`AC-STATUS-003`、`AC-RTB-004`、`AC-DISP-002`、`AC-DISP-003`、`AC-DISP-005` | P1、P2、P3 |
| 原始落点 L369 | `FR-STATUS-007`、`FR-RTB-004` | `AC-STATUS-006`、`AC-RTB-004` | P1、P2 |
| 原始落点 L637+PRD L81 | `FR-STATUS-008`、`FR-RTB-004`、`FR-DISP-001`、`FR-DISP-003`、`FR-DISP-005` | `AC-STATUS-001`、`AC-STATUS-003`、`AC-RTB-004`、`AC-DISP-001`、`AC-DISP-003`、`AC-DISP-005` | P1、P2、P3 |

### PFACT 全局表与原编号映射

FR/AC 正文中的 `PFACT-…` 保留包内原编号；下表是原编号→全局编号映射，也保留全部 PFACT 事实。P1 原表无独立「影响」列，影响并入事实；P2/P3 保留影响列。

| 全局编号 | 原编号 | 状态 | 事实 | 证据 / 来源 | 影响 |
| --- | --- | --- | --- | --- | --- |
| `P1-PFACT-001` | PFACT-001 | verified | status 只给材料就绪、质量词、facts | `tools/cli/stage-runtime.mjs:3388-3407` | — |
| `P1-PFACT-002` | PFACT-002 | verified | 复杂终末质量只在 build-code 走 | 同文件 `:3399-3400` | — |
| `P1-PFACT-003` | PFACT-003 | verified | 非 build-code 质量来自 `thinQuality` | 同文件 `:3118-3133` | — |
| `P1-PFACT-004` | PFACT-004 | verified | 当前行有两份同规则实现 | 同文件 `:1277-1289`；`delivery-claims.mjs:981-988` | — |
| `P1-PFACT-005` | PFACT-005 | verified | `deriveCurrentCloseProjection` 无生产消费者 | 侦察 §1.5、§4.2 | — |
| `P1-PFACT-006` | PFACT-006 | verified | `inspectDeliveryCloseState` 丢掉物理动作 | `core/task-close.mjs:1009` | — |
| `P1-PFACT-007` | PFACT-007 | verified | status 不消费 claims/closeout/物理 | 侦察 §1.4、§1.5 | — |
| `P1-PFACT-008` | PFACT-008 | verified | T002 无交付原件；T007 真实规划供件缺 | 侦察 §0.5、§G12 | — |
| `P1-PFACT-009` | PFACT-009 | unknown | 并发背景无统一既有载体字段；P1 不验收正例，缺载体→unknown/uncovered | 侦察 §1.6、§G7；`run-command.mjs:359-364`、`delivery-claims.mjs:1104-1143`；owner 见未决 3 | — |
| `P1-PFACT-010` | PFACT-010 | verified | 既有确认/授权原件可覆盖动作判定 | `quality/evidence/human-confirmations/`、`quality/evidence/git-authorizations/`；`core/task-close.mjs:737-760,588-593`；`runtime/interface/git-authorize.mjs` | — |
| `P1-PFACT-011` | PFACT-011 | verified | `task-close status` 原样返回 core 状态对象，不裁剪新增字段 | `tools/cli/task-close.mjs:40` | — |
| `P1-PFACT-012` | PFACT-012 | verified | `judgePlanningSteps` 只覆盖 2–5 步；6–11 步由既有步骤报告读取（pass set `已完成`/`已留痕`） | `runtime/stage/planning-evidence.mjs:217-248`；`tools/cli/check-stage-steps.mjs:123,199-266` | — |
| `P1-PFACT-013` | PFACT-013 | verified | 实际使用者及前后动作只在复杂 closeout 有既有字段 | `runtime/task/delivery-claims.mjs:861-913`（`real_user_action` 的 `who/did/left/ref`） | — |
| `P2-PFACT-001` | PFACT-001 | verified | build-code phase/terminal 与 run-phase unit 接收 `test_evidence`/`test_context`/`acceptance_evidence`，但 `stage-materials` 未列 `execution_files`；`dispatch-review.mjs:64` 的 run-phase 必填键含 `execution_files`，全仓仅此一处；`test_summary` 无独立生产方 | `runtime/review/stage-materials.json:366-416,623-644`；`skills/wh-review/scripts/dispatch-review.mjs:64`；研究 004 §1.5 | 结果通道未统一；不能把 allowlist 接受当实际可读 |
| `P2-PFACT-002` | PFACT-002 | verified | 文档面 allowlist 不含测试结果键；provider 协议规定唯一语义输出 findings；当前 run-phase/build-code 文档与 `acceptance-plan.test.mjs` 固定审查/测试并行 | `runtime/review/stage-materials.json` 文档 profile；`skills/wh-review/contracts/provider-protocol.md:51-59`；`skills/run-phase/SKILL.md:71,259`；`workflows/build-code/SKILL.md:83`；`tests/contract/acceptance-plan.test.mjs:520-552` | 需改流程投影和顺序合同测试 |
| `P2-PFACT-003` | PFACT-003 | verified | 既有旧审查记录含 `test_evidence`，可按原字节读取；`result.schema.json` 顶层 `additionalProperties: true`，记录键集不是封闭的 | 任务根外只读样例 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json`（sha256 `a8320f15…`）；`runtime/review/schemas/result.schema.json` | 旧读可用；新记录反向断言只能钉当前写出面 |
| `P2-PFACT-004` | PFACT-004 | unknown | `execution_files` 以单个顶层 `{ref,sha256}` 指向合并的实际结果文件时，现有公开入口能否把实际 bytes 送进 provider packet，尚未证 | `tools/cli/stage-runtime.mjs:1517-1547`（只解析顶层 ref）；`tests/contract/wh-review-public-entry-and-ref-resolution.test.mjs:70-74`（嵌套/数组不递归）；owner=wh-review owner + T008 原写主 | 通道未证前代码审读不到实际结果；只能记 incomplete |
| `P2-PFACT-005` | PFACT-005 | unknown | T002 合同与 T007 真实规划级供件未交；不能把当前代码/测试当这两件的替代 | T008 卡 L27–28、L150–152；研究 004 §5；owner=T002/T007 | 相关验收保持未覆盖 |
| `P3-PFACT-001` | PFACT-001 | verified | 当前页面只在 build-code `terminal_assessment_ref` 存在时读公开 status；`stageStatus` 只有标签、字符串缺口、来源与质量对象，无三态、动作与恢复条件；规划/轻档页面不读公开状态 | `skills/answer-as-page/scripts/build-page-data.mjs:684-692`；`overview-template.html:1054-1058`；`skills/answer-as-page/SKILL.md:99`；侦察 §1.7 | 必须把已有页面接到同一 `current_close` 并增加显示映射 |
| `P3-PFACT-002` | PFACT-002 | verified | 三条路线的收口/交接与 `stage-handoff` 都没有从公开状态读同一三态、动作与缺口；`stage-handoff` 明确不是质量门，也不新增字段、写入器、schema 或公共命令 | `planning/SKILL.md:157-171`；`normal/SKILL.md:118-128`；`small/SKILL.md:110-127`；`stage-handoff/SKILL.md:39-53,91-97,166`；侦察 §1.8 | 路线与 handoff 要补读同一状态，但不能变成新门或第二套状态 |
| `P3-PFACT-003` | PFACT-003 | verified | P1 已冻结 `current_close.route_state`（`route/subroute/stage/stage_source/state/items/gaps/actions/source_refs`）、`current_close.domains.stage_quality` 与路线项 `L-02/L-03/C-01/C-02`；规划项表 `P-01`–`P-08` 无审查/测试项；P2 已冻结审查/测试边界；P1/P2 在 `2c139478` 基线上尚未在代码出现 | `quality/evidence/build-code/P1/spec-delta-P1.md` 的「公开 status 多给一个派生字段」「接口与失败语义」与规划项表；`P1-completion-read-surface.md` 的 T004 与 AC-STATUS-003；`P2/spec-delta-P2.md` 的「审查材料接口」；`P3/readiness.md` | P3 只消费冻结接口；实施前等待 P1/P2 交付，接口不符时停并回 owner；规划路线分列按 P1 规划项表记 `not_applicable` |
| `P3-PFACT-004` | PFACT-004 | verified | 已有页面路线是规划第 11 步与已有驾驶舱页面；无页轻档沿公开 CLI 与 `stage-handoff`；页面由原发布者沿现有命令与事件更新，不新增发布者 | T008 卡 L72、L122、L129、L148；拆包展示 L121、L122；F8 处置；`answer-as-page/SKILL.md` 事件表 | 只改已有页面；无页路线不造页面；发布范围不扩大 |
| `P3-PFACT-005` | PFACT-005 | unknown | T009 真实整链/并发原件、T010 规范落点与下轮实际读取尚未交付；T002 合同与 T007 真实规划级供件仍缺 | T008 卡 L136、L142-148；`quality/evidence/requirements/2026-12-15-003-t008-requirement-recheck.md`；owner=T009/T010/T002/T007 | 只能交可打开的缺口、影响、owner、恢复条件；不写成整链或下轮通过 |

P2 的 `PFACT-004` 绑到未决表「执行通道」行，`PFACT-005` 绑到「T002 合同」「T007 真实规划级供件」行；未知项均带 owner 与恢复条件。P1 的 PFACT→FR/AC 反查见下节「P1 FR/PFACT/场景绑定」。

### P1 FR/PFACT/场景绑定（无 SCN 具名例外）

本表把 P1 的 8 条 FR、13 条现有 PFACT 与 6 条 AC 绑定；PFACT 编号与事实值不改。P1 原稿没有 SCN 编号表，spec 的 P1 路线场景表也未编号；这里只用路线场景行锚与项表作场景锚，不补造 SCN。**具名例外：P1 无 SCN 表；owner=模板 owner/lead，模板例外待 lead 决定。**

#### P1 FR 绑定表（FR→PFACT/场景/AC）

| FR | PFACT | 路线场景行锚（无 SCN） | AC | 角色 | 真实输入 | 可观察结果 | 失败 | 消费者 | 证据类型 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FR-STATUS-001` | PFACT-001、PFACT-002、PFACT-003、PFACT-007、PFACT-008、PFACT-012、PFACT-013 | 规划路线、轻档路线、复杂路线；项表 P-01–P-08、L-01–L-05、C-01–C-04 | `AC-STATUS-001` | `T004→status`、`p1-acceptance-verifier`、T009/T010、P3 | 当次任务原件与显式 `--stage`；三张项表的既有 reader 字段/ref | `route_state` 按路线给逐项 result、coverage、缺口与动作；不默认轻档或完成 | 缺 T002/T007 供件或并发依据仍显示完成；路线误套；项结果由表外实现自判 | status/closeout 调用者、验收者、T009/T010、P3 | 状态合同测试、公开 status 读回、独立夹具 |
| `FR-STATUS-002` | PFACT-010 | 规划路线、轻档路线、复杂路线（动作项）；L-04 与 C-03 | `AC-STATUS-002` | `T004→status`、`p1-acceptance-verifier` | 项的动作、既有确认/授权原件（`human-confirmations`/`git-authorizations`） | 三态各有具名下一步；动作带主体/对象/来源/恢复条件；原件覆盖才 allowed，缺失/收窄/读不到 waiting | 动作无主；未授权动作显示可执行；原件齐全仍恒 waiting；新增授权制度 | status/closeout 调用者、P3、T009/T010 | 状态合同测试、授权原件撤/恢复回放 |
| `FR-STATUS-003` | PFACT-004 | 无独立路线场景；T001 的当前 build-code 行选择规则（`decision-log.md#L108`） | `AC-STATUS-005` | status/收口读者、T004 | facts 当前阶段行；两份既有行选择实现的冻结输出 | 当前行只剩一份规则；合并前后行标识与顺序一致 | 两份规则结果不同；静默删除旧规则；拿不出合并前基线 | status/closeout 调用者、T004 | 行选择合同测试、冻结基线 |
| `FR-STATUS-004` | PFACT-005、PFACT-006、PFACT-007、PFACT-010、PFACT-011 | 复杂路线（build-code 物理交付）；C-03 项与 `task-close status` | `AC-STATUS-004` | status 调用者、`task-close status`、`p1-acceptance-verifier` | close plan、facts、`physical_input`（`plan_ref/source_ref/actor`）与既有授权原件 | 物理投影接真实消费者；失败步骤与动作一处产生；旧六态与旧字段保持 | 动作两个生产者；投影无消费者；旧字段改变；缺输入被编造 | status/closeout 调用者、`task-close status`、P3 | 投影/动作合同测试、`task-close status` 透传断言 |
| `FR-STATUS-005` | PFACT-001、PFACT-002、PFACT-003、PFACT-011 | 全线旧读面（无独立场景行）；旧 status、旧质量词、`task-close status` | `AC-STATUS-003` | 旧 status/task-close 读者、`p1-acceptance-verifier` | 冻结的改动前旧字段、旧记录、facts/任务根字节 | 只多 `current_close`；旧字段语义与旧读法保持；不新增公共命令/持久 schema/CI/完成账 | 旧字段改名、删除或重定义；新增控制面；status 写 facts/任务根 | 旧消费者、P3、T009/T010 | 旧字段冻结回归、合同测试 |
| `FR-STATUS-006` | PFACT-002、PFACT-003 | 轻档路线、复杂路线（L-02/L-03、C-01/C-02 分列项） | `AC-STATUS-003` | status 调用者、`p1-acceptance-verifier` | facts 的 `review_origin/review_result_ref` 与既有终末 `acceptance`/`review_conclusion` 字段 | 审查事实与测试/验收分列并可读；审查结论不产生完成 | 审查全绿被当验收通过；测试绿被当审查通过；合并成一个词 | 用户、审查/测试读者、P3、T009/T010 | 分列字段合同测试、终末夹具读回 |
| `FR-STATUS-007` | PFACT-009、PFACT-013 | 轻档路线、复杂路线（L-02、C-01、C-04 证据维度） | `AC-STATUS-006` | status 调用者、`p1-acceptance-verifier`、T009/运行 owner | 原生回执、gate 原件、终末/验收证据、复杂 closeout 的 `real_user_action` | 完成项能打开身份/位置/时刻/输入输出；缺任一维度或并发依据不成立并带 owner/恢复条件 | 缺维度仍显示完成；task 锁或孤立开始时间冒并发证明；新增第二份留证制度 | status/closeout 调用者、T009/T010、P3 | 缺维度负例夹具、公开 status 读回 |
| `FR-STATUS-008` | PFACT-007、PFACT-008、PFACT-013 | 规划路线（T007 缺件，P-07/P-08）与复杂路线（红交付，C-04） | `AC-STATUS-001` | status/收口读者、T009/T010、P3 | T002/T007 供件在场性；claims/closeout 与红交付缺口码/ref | 缺件保持 unknown/uncovered + owner/恢复条件；T009/T010 读同一项表与失败信号；整链通过不在本包声称 | 缺供件仍称完成；把组件绿当整链绿；补写上游原件 | T009/T010、status/closeout 调用者、P3 | 状态合同测试、缺件与红交付负例 |

#### P1 PFACT→FR/AC 反查

| PFACT | 事实摘要（不改原值） | 受影响 FR | 受影响 AC |
| --- | --- | --- | --- |
| PFACT-001 | status 只给材料就绪、质量词、facts | `FR-STATUS-001`、`FR-STATUS-005` | `AC-STATUS-001`、`AC-STATUS-003` |
| PFACT-002 | 复杂终末质量只在 build-code 走 | `FR-STATUS-001`、`FR-STATUS-005`、`FR-STATUS-006` | `AC-STATUS-001`、`AC-STATUS-003` |
| PFACT-003 | 非 build-code 质量来自 `thinQuality` | `FR-STATUS-001`、`FR-STATUS-005`、`FR-STATUS-006` | `AC-STATUS-001`、`AC-STATUS-003` |
| PFACT-004 | 当前行有两份同规则实现 | `FR-STATUS-003` | `AC-STATUS-005` |
| PFACT-005 | `deriveCurrentCloseProjection` 无生产消费者 | `FR-STATUS-004` | `AC-STATUS-004` |
| PFACT-006 | `inspectDeliveryCloseState` 丢掉物理动作 | `FR-STATUS-004` | `AC-STATUS-004` |
| PFACT-007 | status 不消费 claims/closeout/物理 | `FR-STATUS-001`、`FR-STATUS-004`、`FR-STATUS-008` | `AC-STATUS-001`、`AC-STATUS-004` |
| PFACT-008 | T002 无交付原件；T007 真实规划供件缺 | `FR-STATUS-001`、`FR-STATUS-008` | `AC-STATUS-001` |
| PFACT-009 | 并发背景无统一既有载体字段；缺载体→unknown/uncovered | `FR-STATUS-007` | `AC-STATUS-006` |
| PFACT-010 | 既有确认/授权原件可覆盖动作判定 | `FR-STATUS-002`、`FR-STATUS-004` | `AC-STATUS-002`、`AC-STATUS-004` |
| PFACT-011 | `task-close status` 原样返回 core 状态对象 | `FR-STATUS-004`、`FR-STATUS-005` | `AC-STATUS-003`、`AC-STATUS-004` |
| PFACT-012 | `judgePlanningSteps` 只覆盖 2–5 步；6–11 步由既有步骤报告读 | `FR-STATUS-001` | `AC-STATUS-001` |
| PFACT-013 | 实际使用者及前后动作只在复杂 closeout 有既有字段 | `FR-STATUS-001`、`FR-STATUS-007`、`FR-STATUS-008` | `AC-STATUS-001`、`AC-STATUS-006` |

### 场景编号映射

P1 原稿未使用 SCN 编号（其路线场景见「做成什么样」→「P1 完成与收口读面」）。P2/P3 的包内 `SCN-001`–`SCN-006` 各自独立，合并后加包前缀：

| 包 | 原编号 | 全局编号 | 场景 |
| --- | --- | --- | --- |
| P2 | SCN-001 | `P2-SCN-001` | 文档/方案审查者读受控文档/方案摘录 |
| P2 | SCN-002 | `P2-SCN-002` | build-code 代码审查者读 diff、声明与实际结果 |
| P2 | SCN-003 | `P2-SCN-003` | run-phase 执行者与独立测试者的顺序 |
| P2 | SCN-004 | `P2-SCN-004` | A/B 回放作者与 P2 验收读者 |
| P2 | SCN-005 | `P2-SCN-005` | 旧记录读者按原字节读回 |
| P2 | SCN-006 | `P2-SCN-006` | T008/running owner 与 T009 的同一时窗/资源域 |
| P3 | SCN-001 | `P3-SCN-001` | 已有页面的页面读者 |
| P3 | SCN-002 | `P3-SCN-002` | 三条路线收口者 |
| P3 | SCN-003 | `P3-SCN-003` | `stage-handoff` 发布前回读者/接手者 |
| P3 | SCN-004 | `P3-SCN-004` | 审查/测试分列读者 |
| P3 | SCN-005 | `P3-SCN-005` | 旧页面读者 |
| P3 | SCN-006 | `P3-SCN-006` | T010 下游读者（仅 T008 侧） |

### 来源清单

以下 sha256 为 2026-12-15 本次读取/修订时的当前文件字节（读取时点=本次 spec/index 写入前；`decision-log.md` 可能在主会话最终刷新，以当前文件为准）；`display.md` 另保留其正文展示 sha（`3d64f1…`），两者不是同一读数。

| 内容 | 路径（相对仓库根或任务根） | 本次读取时 sha256 |
| --- | --- | --- |
| 任务决策日志 | `specs/clean-architecture-closeout-evidence-20261215/decision-log.md` | —（当前可变原件；不在此钉 sha，避免自引用；以当前文件字节为准） |
| T008 任务卡 | `specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md` | `20c02fb02307c182ecd002c37ca464faf6d03e9947a3b3103358d44e4918745d` |
| 用户 011 答复（任务根） | `quality/evidence/decision-log-refs/talk/2026-12-15-011-detail-review-dispositions.json` | `4f84a04a631f1673da961eea5744a3456e9095cc7cd74c17ded2bef8f98fcd4f` |
| detail 同源审回件（任务根） | `quality/evidence/detail-review/2026-12-15-detail-same-source.md` | `9c6bbf7ee755c989b5ba74a7ba6da9eb7607a2804968f50eabeb2ad2952f80bf` |
| whole 审回件（任务根） | `quality/evidence/whole-review/2026-12-15-whole-review.md` | `6567219892805db4359e03f6405d1b2e85c76306e60aebc48e9ea839317725a5` |
| P1 spec-delta（任务根） | `quality/evidence/build-code/P1/spec-delta-P1.md` | `8aff3ff98876c05d95d30900e1e44c7a1332ce91956375f1efc660f8be43cf57` |
| P2 spec-delta（任务根） | `quality/evidence/build-code/P2/spec-delta-P2.md` | `e9ef846ec7c0519d76d19157e88d16a0bf0c8dfa13c1e87267f03707ea79fbe9` |
| P3 spec-delta（任务根） | `quality/evidence/build-code/P3/spec-delta-P3.md` | `2e243cfe82484a195c8169b12695773dbc4cba54298f0c707b3f86ada9dab736` |
| P1 Phase | `specs/clean-architecture-closeout-evidence-20261215/phases/P1-completion-read-surface.md` | `502dceeb1a9ad1147090b35918cab6363d9ac50915dd0da554ce1d0e301d0642` |
| P2 Phase | `specs/clean-architecture-closeout-evidence-20261215/phases/P2-review-test-boundary.md` | `5d1490b7542c5e4b116c49f3e58345adca94dd5a4be3cd8d3fa0eaafce4fc64c` |
| P3 Phase | `specs/clean-architecture-closeout-evidence-20261215/phases/P3-page-routes-handoff.md` | `2d92bc4e3eb8d5b19cbc186779410670c51e0420702d2c7c923621b96e6abdf7` |
| v3 意图展示（任务根） | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md` | 文件字节 `2094fc24cdf02cd1be3c257de28b08fe139f8589e5a1fcf8af50ec16e3c76178`；正文展示 sha `3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5` |
| 拆包展示（任务根） | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md` | `162ea5a460c3be218b1a55bcf5fc0848ff8400d026eb94abcb988beee0562e91` |
| 逐需求表（任务根） | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md` | `1ae71ae19be4ae42cbaf95859127acad5c53e5a9a12ffacd002e1e2efa96a1d0` |
| 方向审处置（任务根） | `quality/evidence/breakdown/2026-12-15-direction-review-disposition.md` | `339632c575598a0aa8ec30060fa411eedba5f2aaa8bae52d69489955df82cd64` |
| 流程研究 004（任务根） | `quality/evidence/research/2026-12-15-004-review-test-flow-placement.md` | `2c4fea0997cd9bd566614ef4a51fe2a246240d43cb632a39e599926553ea55c2` |
| 代码侦察（任务根） | `quality/evidence/recon/t008-code-recon.md` | `ab19777bc514eb6b2de76984bce818552e6fe92389a83661e0c6dc7c4bba0f71` |

原始需求与用户答复的完整原件、需求重查、覆盖核对与 per-package 审查原件仍按 `decision-log.md` 的「6. 证据索引」与任务根读取；本文件不复制第二份需求账。

### 合并变更说明

- PFACT 编号碰撞：三包原编号各自独立，合并后加包前缀（`P1-PFACT-…`、`P2-PFACT-…`、`P3-PFACT-…`），保留原编号与全局编号的映射；没有新增 PFACT。FR/AC 正文中的 PFACT 引用保留原编号，按 FR 前缀解析所属包。
- 场景编号碰撞：P2/P3 的 `SCN-001`–`SCN-006` 加包前缀为 `P2-SCN-…`、`P3-SCN-…`；P1 原稿未使用 SCN，不补造编号。
- AC 归位：15 条 AC 的完整正文只在 Appendix A 出现一次；各包正文只保留 AC 编号与标题的验收映射（避免断链）。AC 原编号、通过/失败条件与证据路径不改。
- 行号引用：`spec-delta` 的路径与行号是 2026-12-15 快照，合并时保留为定位辅助；合同以文件与符号为准，实施前按当前字节重读。AC 移动后不再以原 `spec-delta` 行号定位，改用 AC/FR 编号与 `phases/` 指针。
- 形状差异：G-04/G-05/G-06 已按用户 011 补齐：Appendix A 的 15 条 AC 均有模板标签、成本七字段、证据计划七项与测试计划四要素；验收对象机器区见「验收对象是什么？」。成本分钟数/硬上限/重试上限未获提供，逐条记 `未设/未估（owner=lead/原 AC 作者）`，不编造；P1 无 SCN 的具名例外与绑定表见 Appendix B。
- 来源口径：T008 卡旧审查回放与旧「审查看运行证据」字面保留在来源中，当前边界以用户 2026-12-15 纠正、v3 意图展示与 P2/P3 新意图为准；旧卡不改写、旧归档字节不改。
- 读集/写集：P1/P2/P3 的 Phase 写集与依赖按原 Phase 文件；写入集的唯一作者输入是 `phases/index.md` 的 Execution Index「写入集」列。P2 写集按用户 011 恢复 `skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs` 并加入 `tests/contract/review-ab-replay.test.mjs`（共 20 路径），schema 仍 DO NOT TOUCH；与 P2 Phase 机器字段、index P2 行一致。

### P1 十一格→FR→AC 映射

| 格 | 结论 | FR/AC |
| --- | --- | --- |
| 一句话结果 | status/收口读面按路线项表给逐项结果、缺口与动作 | `FR-STATUS-001` / `AC-STATUS-001` |
| 对应需求 | 需求 4、19、L297、依赖、并发、红交付接口 | `FR-STATUS-001/002/007/008` |
| 现状缺口 | status 未接 claims/closeout/物理；投影无消费者 | `FR-STATUS-001/004/005` |
| 方案与取舍 | 复用 reader 与纯投影，不建第二账本 | `FR-STATUS-004` |
| 边界 | 只读数据面；不碰审查/测试/页面/第二控制面 | `FR-STATUS-005/006` |
| 数据与状态 | `current_close` 三域、`route_state` 项、缺口、动作 | `FR-STATUS-001/002/007` |
| 验收 | 六条验收各给通过、失败与证据 | `AC-STATUS-001`–`006` |
| 风险与回退 | 读面失败降级、无持久回退 | `FR-STATUS-005` |
| 未决 | T002/T007/并发/T009（路线子档已决） | `FR-STATUS-008` |
| 白话复述 | 从正常入口重算完成并说清下一步 | `FR-STATUS-001/002` |
| 配套与影响 | 合并当前行、接物理投影、保旧读法 | `FR-STATUS-003/004/005` |

本材料机器编号只有 `FR-STATUS/RTB/DISP-…`、`AC-STATUS/RTB/DISP-…`、`PFACT-…` 与场景 `P2/P3-SCN-…`；P1 原稿没有 SCN 编号。没有发明其它机器编号。
