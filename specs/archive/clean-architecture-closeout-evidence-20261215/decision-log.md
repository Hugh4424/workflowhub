# 决策日志

## 1. 入口

### 这是什么任务

- **本阶段目标**：普通路线交已确认的规格、独立 Phase 与纯指针索引；实施、测试、提交与物理交付归 build-code。
- **任务类型**：普通任务（用户在入口四档中手选「普通」）。
- **一句话目标**：用户能从真实记录区分材料就绪、质量、下一步和真正收尾；收口人能逐项从正常入口重算完成与部分完成，审查与测试各走各的判词，公开状态/页面与原件一致并给出当前可做的一步。
- **当前状态**：make-decision 材料已提交为 build-code 基线 `48717f7c59f2dcae01a1cf5634e8dc06d91ee708`；用户 2026-12-15 已明确授权启动 build-code（`quality/evidence/human-confirmations/2026-12-15-002-build-code-authorized.json`）；P1 就绪入口通过并写入 facts `P1/T001`；P2 就绪入口因 `git status --short` 不在只读探针白名单被拒，按计划作者职责已把该行改为人工核对行（`phases/P2-review-test-boundary.md` 当前 sha `cc0a61a4dc216ff0b0d0220cca22a4b4c0eca11d7f4064c278b892701059884d`），待重跑；`spec.md` sha `1a8e650aa31d1259a33f452210b6f2eae1bcc6bfda8e7e8db8e4b5097a737957`、`phases/index.md` sha `24fd7edc4fb1f86bba00d3e45a433425aedd2fe6eced5805dca59a5fbac27959` 未变；AC/范围/验收未变；实现、测试与独立验收尚未发生；make-decision stage 行、成本账本与正式 stage-handoff 发布门仍缺。

### 级别与路线

- 用户选择：普通
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-closeout-evidence-20261215/quality/evidence/decision-log-refs/talk/2026-12-15-001-task-tier.json 的 answers[0].selected

### 怎么读这份日志

- 先读本段与 `## 2. 需求与确认`，再读拆包后的 `## 3. 包目录` 与 `## 4. 每包设计`。
- 工程写集与验收正文在 `spec.md` 和 `phases/`；本日志只保留需求、方向、决定与来源指针。
- 第 6 段按 ref 回读任务库唯一原件，主文不复制原件正文。

### 状态和缺口怎么写

- 每个必填位置写「已写」「不适用」或「延期」，三种都要有依据。
- 不适用写理由；延期写责任人和触发条件。
- 缺来源写 `unknown` 或 `incomplete`，再写谁补、补到哪。
- 历史原件不改写；结论变化追加新条目并引旧 ref。

## 2. 需求与确认

### 原始需求

本任务原始需求 6 项：需求 4、需求 8、需求 19、报告第 19 问、报告第 20 问、审查回放；另继承 5 项原始 decision-log 落点（L297 验收锚、L348 边界、L313–314/L539 依赖、L369 并发背景延后项、L637+PRD L81 与 T009/T010 接口）。完整逐条见 `quality/evidence/requirements/2026-12-15-003-t008-requirement-recheck.md`；意图四件正本见 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md`（v3，sha256 `3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5`）。

| 编号 | 原义 | 来源 | 落到哪个包 |
| --- | --- | --- | --- |
| 需求 1 | 需求 4：完成/通过要有真实运行证据；部分完成不算完成；设计写怎么用，不预留不完成出口 | decision-log L100–105 | 包 1 |
| 需求 2 | 需求 8：审查与测试分开；文档/方案审不读测试结果；build-code 每 Phase 先测试后代码审，代码审可读结果/diff 但不签验收 | decision-log L128–133 + 用户 2026-12-15 纠正 | 包 2（P3 显示面） |
| 需求 3 | 需求 19：用户看到的进度、完成状态和下一步与真实材料一致 | decision-log L205–210 | 包 1/3 |
| 需求 4 | 第 19 问：运行证据可回放、并发干扰可说明 | 规划缺口报告 L681 | 包 2 |
| 需求 5 | 第 20 问：根因写进规范，不只留会话 | 规划缺口报告 L682 | 包 3（T010 承接规范落点） |
| 需求 6 | 审查回放：审查、测试、可执行检查各回放各自该拦住的失败 | 规划缺口报告 L516–519；decision-log L633 | 包 2（A/B；C 为 P1/T009 具名下游） |

- 本次执行约束（9 条，不计入原始需求）：完整阅读原始需求/PRD/任务卡不遗漏；需求整理后查遗漏；按 WorkflowHub 标准；检查涉及的整洁架构；`src/` 按业务能力、内聚耦合、真实调用点、独立验收回退设计；功能改动考虑退役；评估上一任务技能/流程质量；有技能改动用 skill-prune；主会话不大量阅读/调研。
- 当前用户已纠正需求 8/6 的原字面；以 v3 意图四件为准，旧字面保留在来源中，不静默改写历史。

### 原话与答复索引

| 编号 | 来源分级 | 答复原文 | 语气 | 原件位置 | 时点 | 所属包 |
| --- | --- | --- | --- | --- | --- | --- |
| U-01 | 明确选项采纳 | 普通 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-001-task-tier.json` | 2026-12-15 | 全部 |
| U-02 | 真实反馈 | 非常不合理！完全看不懂！为什么只有3个需求？ | 拒绝 | `quality/evidence/decision-log-refs/talk/2026-12-15-002-user-feedback-requirements.md` | 2026-12-15 | 全部 |
| U-03 | 真实反馈 | 开工要求不属于原始需求；请检查到底有多少原始需求；不认可，没按规范意图翻译 | 拒绝 | `quality/evidence/decision-log-refs/talk/2026-12-15-002-user-feedback-requirements.md` | 2026-12-15 | 全部 |
| U-04 | 真实反馈 | 审查不读测试结果；wh-review 只审文档/方案；审查结果和测试结果目的不同；请重新调研 | 要求 | `quality/evidence/decision-log-refs/talk/2026-12-15-003-user-feedback-review-test.md` | 2026-12-15 | 全部 |
| U-05 | 明确选项/真实答复 | 需求重查确认完整；wh-review 保留 build-code phase/终末代码审（同源+OCR 异源）；test_evidence 只留声明/判据；可执行检查纳入 T008 最小必要范围；授权最小写集扩展；测试先于审查写成流程与合同测试 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-004-user-confirmations-review-test.md` | 2026-12-15 | 全部 |
| U-06 | 明确选项采纳 | 认可当稿 v1 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-008-solution-reply-v2.json` | 2026-12-15 | 全部 |
| U-07 | 明确选项采纳 | 认可最终 3 包；F7 包1/包2并行、包3依赖；F10 第9条展示独立文件、不改第0条 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-009-breakdown-and-f7-f10-confirmation.json` | 2026-12-15 | 全部 |
| U-08 | 明确选项采纳 | 接受 P1 T001–T003 任务级 oracle 对齐到 spec 追踪行 ORACLE-STATUS-SURFACE（原任务级名保留为标签） | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-010-p1-oracle-confirmation.json` | 2026-12-15 | P1 |
| U-09 | 明确选项采纳 | F-04 补为 P3 验收；G-04/G-05/G-06 补齐；wh-review scripts 加回 P2 写集并指定签核人 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-011-detail-review-dispositions.json` | 2026-12-15 | 全部 |
| U-10 | 明确选项采纳 | P2 execution_files 通道签核人=wh-review owner + T008 原写主（角色；具体个人未点名） | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-012-p2-signer.json` | 2026-12-15 | P2 |
| U-11 | 真实答复 | 确认，可以收口当前任务的make-decision阶段了，不应该直接开始build-code！请按照make-decision流程完成收口 | 允许 | `quality/evidence/human-confirmations/2026-12-15-001-make-decision-confirm.json` | 2026-12-15 | 全部 |
| U-12 | 真实答复 | 别让我决定，你仔细看看怎么办，最终使用talk-with-zhipeng技能和我沟通 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-013-user-delegation.json` | 2026-12-15 | 全部 |
| U-13 | 明确选项采纳 | 终末收口三项：授权修复窗口；认可 lead 为 P2 通道具名签核人；完成语义与 normal 步骤维持现规则、写清口径 | 允许 | `quality/evidence/decision-log-refs/talk/2026-12-15-014-terminal-closeout-decisions.json` | 2026-12-15 | 全部 |

#### 需求确认答复行

| 需求号 | 展示 sha256 | 答复原文或 ref | 语气 | 时点 |
| --- | --- | --- | --- | --- |
| 1 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-1.json`（确认） | 允许 | 2026-12-15 |
| 2 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-2.json`（确认） | 允许 | 2026-12-15 |
| 3 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-3.json`（确认） | 允许 | 2026-12-15 |
| 4 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-4.json`（确认） | 允许 | 2026-12-15 |
| 5 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-5.json`（确认） | 允许 | 2026-12-15 |
| 6 | 3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5 | `quality/evidence/decision-log-refs/talk/answers/2026-12-15-v3-req-6.json`（确认） | 允许 | 2026-12-15 |

### 需求发现与交接

- 来源清单 10 类：全部用户原话、两份复盘报告、PRD、任务卡、旧决策与确认件、前置任务交付、代码与规范、知识图（不适用，源码直读）、外部调研（不适用，未发起）、上一轮根因账/缺口交接件（T007 close-handoff 缺口）。
- 交接包：`quality/evidence/requirements/clean-architecture-closeout-evidence-20261215-requirements-handoff.md`（active，92 行，sha256 `3be3a7a945ea3c8c00a9702bf7c8c2f451268bbb40f231d5f574928dc38b2dec`）。
- 独立分母：`quality/evidence/requirements/clean-architecture-closeout-evidence-20261215-denominator.md`（active，21 条 INT，sha256 `364bf23e17fb5f7340ec2389a06cc91269b95f14c423318fe0f32171409b1580`）。
- 覆盖核对：`quality/evidence/requirements/clean-architecture-closeout-evidence-20261215-coverage-check.md`（S1–S8 未命中，差集 ∅）。
- 逐条确认：`quality/evidence/decision-log-refs/talk/2026-12-15-005-intent-confirmations.json`（6 项，source=ask_user_question；展示 sha 3d64f1…）。
- 研究结论：`quality/evidence/research/2026-12-15-004-review-test-flow-placement.md`、`2026-12-15-002-review-vs-test-boundary.md`、`2026-12-15-001-t008-requirements-research.md`。
- 检查：`requirementsDiscoveryGateGaps(..., strict:true)` 返回 `[]`（0 缺口）。

### 方案调研与确认

- **题面**：题面：T008 如何把完成判法、审查/测试边界与状态/页面接线落地，并保持单一事实与不新增控制面｜本档：normal｜第 3 步研究出口
- **研究原件**：`quality/evidence/research/2026-12-15-005-t008-solution-research.md`
- **候选与取舍**：A 复用现有读面/纯投影（选）；B 给 wh-review 加运行证据栏（否决，混审查与测试）；C 新建第二套完成服务（否决，违反不新增控制面）。
- **草图展示**：`quality/evidence/breakdown/2026-12-15-007-solution-sketch.json`
- **展示版本**：v1
- **当稿版本**：v1
- **用户原答**：`quality/evidence/decision-log-refs/talk/2026-12-15-008-solution-reply-v2.json`
- **独立读者**：`quality/evidence/research/2026-12-15-006-solution-independent-reader-v2.md`
- **结论**：认可当稿

### 本次执行约束（不计入原始需求）

| 编号 | 约束 |
| --- | --- |
| E-01 | 完整阅读 T008 相关原始需求、PRD、任务卡，所有原始需求不能遗漏 |
| E-02 | 需求整理后检查 PRD/任务卡遗漏 |
| E-03 | 按 WorkflowHub 标准开始任务 |
| E-04 | 检查涉及代码/模块是否整洁架构；不符整理，符合则保证上下游 |
| E-05 | src 业务模块按业务能力、内聚/耦合、真实调用点、独立验收/回退设计 |
| E-06 | 任何功能改动考虑退役/删除模块 |
| E-07 | 基于本任务执行检查上一任务技能/流程交付质量 |
| E-08 | 有技能更新时用 skill-prune 检查 |
| E-09 | 主会话不做大量阅读/调研，保证上下文与执行质量 |

## 退役与不建清单

- 合并：`stage-runtime` 的 `currentBuildCodeRow` 与 `delivery-claims` 的 `currentBuildCodeStageRow` 重复判定。
- 接线或退役：`deriveCurrentCloseProjection`（ADR-0029 指定纯投影 owner；无生产消费者，需接真实 status/close readers 或按退出条件处理）。
- 保留读法：旧字段、旧 build-prd 记录、旧兼容桶、旧审查/provider 记录，直到消费者迁移并证等价。
- 不建：第二套完成账、公共命令、持久 schema、历史补录、CI 门（仓库无 CI；另定）。

## 拆包与方向审

- 拆包结果展示：`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md`（修复后 sha256 `c3838e7488e55097ed32af41c5b7af8ab11d08f760a5c0122d7473655b93cf11`）。
- 11 列逐需求表：`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md`（sha256 `1ae71ae19be4ae42cbaf95859127acad5c53e5a9a12ffacd002e1e2efa96a1d0`）；`check-requirements-table.mjs` PASS，exit 0，记录 `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-table-check.txt`（sha256 `3838ecf6329ce1e82e1e173d81493f05e035ed93e093b1593ed5613673e8403c`）。
- 3 包：P1 完成/收口读面与物理状态；P2 审查与测试边界（含 build-code phase/终末代码审、材料语义、顺序与合同测试）；P3 页面/三条路线/交接读回。P1 与 P2 并行，P3 依赖 P1+P2（F7 lead 决定：包 2 不消费包 1 输出；写集按 owner 串行/用新测试文件）。
- 方向审（同源独立）：`quality/evidence/breakdown/2026-12-15-direction-review-same-source.md`，verdict `needs_revision`，快照绑定展示 `424fe49c…`、表 `2023f5e2…`、table-check `03645840…`；findings F1–F12。处置见 `quality/evidence/breakdown/2026-12-15-direction-review-disposition.md`：F1–F6、F8、F9、F11、F12 已修；F7、F10 为 lead 决定（P1/P2 并行；第 9 条展示独立成文以保第 0 条 body sha `3d64…`，第 0 条不回写）。方向审只一次，修复稿不重派。
- 异源方向审：`third-review` direction（host_provider=dsh，providers=kimi/pro、codex/medium、pi/flash、antigravity/flash）在同一旧快照上完成；kimi/pro、codex/medium、pi/flash completed，antigravity/flash failed（PROVIDER_PACKET_GUARD_UNAVAILABLE）；dispatch `status=complete`。摘要 `quality/evidence/breakdown/2026-12-15-direction-review-hetero.md`；第一次失败请求保留在 `2026-12-15-direction-dispatch-result-failed-1.json` 与 `direction-hetero-failed-1/`。
- 用户 2026-12-15 已确认最终 3 包、F7（包 1/包 2 并行、包 3 依赖两者）、F10（第 9 条展示独立文件、不改第 0 条已确认字节）；原件见 `2026-12-15-009-breakdown-and-f7-f10-confirmation.json`。P1/P2/P3 spec-maker 已派并交回规格/Phase；spec 合并已出最终 `spec.md`（sha256 `1a8e650a…`）与 `phases/index.md`（sha256 `24fd7edc…`）；Phase 机器合同修复完成；detail 同源、全套文件审、异源 detail 均已回并处置；当前唯一绑定与开放项见「规格合并与 Phase 合同（当前唯一绑定）」。

## 3. 包目录

| 包 | 一句话目的 | 独立结果 | Phase | 规格增量 | 审查/处置 |
| --- | --- | --- | --- | --- | --- |
| P1 | 从正常入口重算完成、缺口和下一步 | 公开 status/收口读面按规划/轻档/复杂适用判法给逐项结果/缺口/动作；不新增完成账 | `phases/P1-completion-read-surface.md`（sha256 `0bf2ccd46514ac412967709961a802206a9e57d54957ba39343800a5116b78fd`） | `quality/evidence/build-code/P1/spec-delta-P1.md`（sha256 `8aff3ff98876c05d95d30900e1e44c7a1332ce91956375f1efc660f8be43cf57`） | `P1/review/`；同源 8 条、异源 33 条；`lead-decisions.md`、`disposition.md`、`checks.txt` |
| P2 | 审查与测试各走各的判词 | 文档/方案审不读测试结果；build-code phase/终末代码审保留；phase 先测试后代码审；代码审读结果/diff 不签验收；三字段只声明/判据 | `phases/P2-review-test-boundary.md`（sha256 `2ca7be6d3d3636275e7ec9c29e666e1a9df8ea6e4f3c9e5d18762ee2cac00fbc`） | `quality/evidence/build-code/P2/spec-delta-P2.md`（sha256 `e9ef846ec7c0519d76d19157e88d16a0bf0c8dfa13c1e87267f03707ea79fbe9`） | `P2/review/`；同源 11 条、异源 31 条；`lead-decisions.md`、`disposition.md`、`same-source.md` |
| P3 | 页面、三条路线与交接读回同一状态 | 页面/三条路线/stage-handoff 消费同一 current_close；审查/测试分列；有页路线沿原发布者、无页路线沿 CLI/handoff | `phases/P3-page-routes-handoff.md`（sha256 `4d54e9079f28ab39ff15a2c66a9ad19cc08f3a3969d1b6473cb1fe64e3c38b16`） | `quality/evidence/build-code/P3/spec-delta-P3.md`（sha256 `2e243cfe82484a195c8169b12695773dbc4cba54298f0c707b3f86ada9dab736`） | `P3/review/`；同源 14 条、异源 21 条；`lead-decisions.md`、`disposition.md`、`checks.txt` |

- 依赖：P1 无前置；P2 无前置（与 P1 并行）；P3 依赖 P1、P2。写集/共享写序见各 Phase；共享 `spec.md`/`index.md` 由主会话唯一写。
- 每个包的合成必须在同一日志与 `spec.md` 的 `Appendix A` 留唯一 AC 正本；包内验收只作映射，不另造第二份 AC。

## 4. 每包设计

> 十项正文的完整内容分别在各包 spec-delta 与 Phase；本日志保十项导航与最终决定指针，不复制正文。

### 包 1 完成与收口读面

- 原始需求：v3 展示需求 1（原需求 4）与需求 3（原需求 19）数据面；原始落点 L297/L313–314/L539/L369/L637+PRD L81；见需求重查。
- 最初方案/发散与被否：方案调研 v1（复用读面/纯投影；否决给 wh-review 加运行证据、否决新完成服务）。
- 调研：recon §1.1–1.5/§3/§4/§5/§7；研究 004。
- 最终决定：`quality/evidence/build-code/P1/review/lead-decisions.md`（P1 只组合既有读者；route_state 由组合层；复杂不在 build-code 不归轻档；并发正例归 T009；授权读既有原件；项目输入字段；删除 check-specs-archive 改造；T003 RED 行为断言；stage_quality 子字段冻结）。
- 完整方案：`spec-delta-P1.md` + P1 Phase。
- 验收：AC-STATUS-001..006（Appendix A/包 1 Phase）。
- 风险/回退/未决：`spec-delta-P1.md` 风险/回退/未决；T002 合同、T007 真实规划级供件、并发载体/T009、T009/T010 整链保持未覆盖。
- 消费者/证据：status/closeout 调用者、T009/T010；P3 消费 `current_close`。
- 配套与影响：写集/共享写序见 P1 Phase；不新增命令/schema/CI；旧顶层 quality 保留。

### 包 2 审查与测试边界

- 原始需求：v3 展示需求 2（原需求 8）、需求 4（第 19 问）、需求 6（审查回放）；L348/L313–314/L539/L369/L637+PRD L81。
- 最初方案/发散与被否：方案 v1（文档审不读测试结果；build-code 代码审保留同源+OCR；phase 先测试后代码审；终末 single_round）；否决给 wh-review 加运行证据栏、否决审查签行为通过、否决按测试结果替代审查。
- 调研：研究 002/004；recon §1.6–1.8/§4/§5/§7。
- 最终决定：`quality/evidence/build-code/P2/review/lead-decisions.md`（A/B 回放归 P2、C 归 P1/T009；execution_files 单个顶层 ref；删降级替代；L369 延后项；face-<n>/PFACT/场景/绑定；旧记录保读；不改 providerCoverage 成运行证据）；用户 011 后 scripts 加回写集、T003 加 review-ab-replay 合同测试、签核角色=wh-review owner/T008 原写主。
- 完整方案：`spec-delta-P2.md` + P2 Phase。
- 验收：AC-RTB-001..004。
- 风险/回退/未决：P2 spec-delta 风险/回退/未决；execution_files 通道 owner 签核、A/B 实际 provider 回放、同源/异源原件保留。
- 消费者/证据：wh-review、run-phase、build-code、T009；P3 消费审查/测试分列。
- 配套与影响：最小写集扩展见 P2 Phase；不改共享 spec/index；旧审查记录/旧字段继续读。

### 包 3 页面、路线与交接

- 原始需求：v3 展示需求 3（原需求 19）显示面、需求 2 分列显示消费、需求 5（第 20 问，T010 下游）；L297/L313–314/L539/L637+PRD L81。
- 最初方案/发散与被否：方案 v1（已有页面/路线/handoff 消费同一公开状态；无页路线不新增页面；沿现有发布命令由原发布者更新）；否决只改页面标签不改数据源、否决只改 CLI 不出页。
- 调研：recon §1.7–1.8/§4/§5/§7；研究 004。
- 最终决定：`quality/evidence/build-code/P3/review/lead-decisions.md`（只消费 current_close；路线项 route_state；stage_quality 摘要；规划路线 review/test not_applicable；stage 冲突消费 P1 STATUS_STAGE_CONFLICT；handoff 发布时快照；历史/兼容标记；页面 DTO review/test 只读派生；规划第 11 步真实发布；ORACLE 经 buildPageData；性能阈值 not_applicable；证据具体文件；DISPLAY_INPUT_CONFLICT）。
- 完整方案：`spec-delta-P3.md` + P3 Phase。
- 验收：AC-DISP-001..005。
- 风险/回退/未决：P3 spec-delta；P1 stage_quality 子字段接口冻结（已补）；P1/P2 代码未交付；真实规划页/发布回件 pending；T009/T010 下游未交。
- 消费者/证据：页面/路线/handoff 读者、用户、T009/T010。
- 配套与影响：只改已有页面/三条路线/stage-handoff；不新增数据源/第二进度账；旧页面/旧读法保留。


## 规格合并与 Phase 合同（当前唯一绑定）

- 当前唯一绑定：`spec.md` sha `1a8e650aa31d1259a33f452210b6f2eae1bcc6bfda8e7e8db8e4b5097a737957`；`phases/index.md` sha `cc7227f6f7cc0ff2cd7e76c39c6a753f79574f82fe64fddfaa0fe3b67d220c11`；P1 spec-delta `8aff3ff98876c05d95d30900e1e44c7a1332ce91956375f1efc660f8be43cf57`、P1 Phase `0bf2ccd46514ac412967709961a802206a9e57d54957ba39343800a5116b78fd`；P2 spec-delta `e9ef846ec7c0519d76d19157e88d16a0bf0c8dfa13c1e87267f03707ea79fbe9`、P2 Phase `2ca7be6d3d3636275e7ec9c29e666e1a9df8ea6e4f3c9e5d18762ee2cac00fbc`；P3 spec-delta `2e243cfe82484a195c8169b12695773dbc4cba54298f0c707b3f86ada9dab736`、P3 Phase `4d54e9079f28ab39ff15a2c66a9ad19cc08f3a3969d1b6473cb1fe64e3c38b16`。decision-log 自身是可变当前原件，spec 来源清单不钉其 sha，避免自引用。
- 历史快照（已被本轮 detail/whole/用户 011 处置替代，只读，不作当前输入）：`spec.md` `343a9297…`、`phases/index.md` `d2e39863…`、P1 Phase `a569e0f6…`、P2 Phase `8ba128a1…`、P3 Phase `34dc9c68…`、P3 spec-delta `37170418…`；P2 Phase `5d1490b7…`（build-code 启动时就绪探针修正前，被 `cc0a61a4…` 替代）；P1 Phase `502dceeb…`（写入集行标签修正前，被 `c5732596…` 替代）；P1 Phase `c5732596…`（P1 Done/自带判据小结写入前，被 `0bf2ccd4…` 替代）；P2 Phase `cc0a61a4…`（P2 Done/自带判据小结写入前，被 `2ca7be6d…` 替代）；P3 Phase `2d92bc4e…`（就绪表 git status 探针改人判行与 P1/P2 交付核对更新前，被 `81bccbd1…` 替代）；P3 Phase `81bccbd1…` 与 `phases/index.md` `24fd7edc…`（P3 写集加 answer-as-page-skill 旧测试修正前，被 `793c9db9…`/`3d47ed5f…` 替代）；P3 Phase `793c9db9…` 与 `phases/index.md` `3d47ed5f…`（P3 写集加 cockpit-autogen 旧测试修正前，被 `a0e05355…`/`cc7227f6…` 替代）；P3 Phase `a0e05355…`（P3 Done/自带判据小结写入前，被 `4d54e907…` 替代）。
- build-code 启动材料事实（2026-12-15）：用户授权原件 `quality/evidence/human-confirmations/2026-12-15-002-build-code-authorized.json`（真实答复“现在授权启动 build-code”）；committed 基线 `48717f7c…`；P1 就绪入口通过（facts `P1/T001`）；P2 就绪入口首次运行报 `ORACLE-PHASE-READINESS`：`git status --short` 不在只读探针白名单，已按 Phase 的停止/恢复把该行改为人判行并保留 old ref，AC/范围/验收未变；`spec.md` 未改，其来源清单 sha 是 spec 写入时快照，当前绑定以上一条为准。
- P1 代码审材料缺陷（2026-12-15）：OCR 入口读 P1 写入集为空（`write_set=[]`）→ review packet 的 `diff/changes.md` 0 字节、2 条 blocking「diff 块为空」。根因：P1 Phase 机器字段写成 `- **写入集**（推荐，不校验）：`，validator 解析不到；P2/P3 为 `- **写入集**：`。已按 Phase 写主职责改为 `- **写入集**：`（7 路径原样，新 sha `c5732596…`；旧 `502dceeb…` 入历史快照），由原 OCR 入口重发；AC/范围/验收未变。OCR 原件 `quality/reviews/2026-12-15-005-build-code-phase-p1.json` 保留，不改写。
- build-code 期 lead 决定（2026-12-15，按用户 U-12 委任；不是用户逐项确认，用户可否决）：`quality/evidence/build-code/lead-decisions-2026-12-15-closeout.md`：D-01 P2 `execution_files` 通道签核（签核人点名 wh-review owner/T008 原写主为 lead 承接，签核原件 `quality/evidence/build-code/P2/channel-calibration.md`；批准 allowlist 与两 scripts 的单个顶层 `{ref,sha256}` 解析/派发，schema 仍 DO NOT TOUCH；未验证前通道项 incomplete）；D-02 成本三项按 O1 具名例外不设；D-03 P1 无 SCN 表例外确认；D-04 接受 T008 卡 18 条映射（O11 追溯补充）；D-05 WHOLE-F-11 保持具名缺口不阻塞。以上不改 spec/Phase 的 AC、范围或验收。
- P1 Phase 交付与裁定（2026-12-15）：P1 提交 `6d7140b7a7a6d0ca9862b4d3fc999144054c51d6`（7 路径，父 `9cc2fb39`）；最终 gate 278 tests exit 0；独立验收 AC-STATUS-001/003/004/005 pass，AC-STATUS-002 的 complete leg 与 AC-STATUS-006 的并发 leg 为上游缺口 incomplete（owner=T007/T009/运行 owner，按带缺口交付保留）；主审卡 `quality/reviews/2026-12-15-p1-build-code-phase-review.md` 首审时 `delivery_surface: needs_revision`（第 3 项 stage step evidence 缺、第 4 项 close-plan 前置范围缺）；lead 裁定 `quality/evidence/build-code/P1/lead-rulings-2026-12-15.md`（F7/F10/F11/pass set/步号漂移/aggregateRouteState/L-02/C-04/AC-006 非执行项及 p8 node:test 跑法）；close 前置范围 `quality/evidence/close/2026-12-15-001-close-plan-prerequisite.json`；第 3 项交 p1-dev 用 `record-step-evidence` 登记 build-code 步骤 2–9，完成后由原主审在同一周期复验交付面；不改代码、不重开两轴/OCR。
- P1 Phase Done（2026-12-15，按 lead-rulings 带缺口交付）：交付面同周期补充复验改为 `delivery_surface: pass`（第 3 项 facts P1 行 8 条 quality_evidence 步骤 2–9，均降级读回；第 4 项 close-plan 前置范围原件在位；第 1 项 pass；第 2 项终末统一写 N/A）；p8 以 `node --test` 实跑 11 passed（`quality/tests/2026-12-15-039-...`）；主审卡不改代码、不重开两轴/OCR。P1 Phase 增加「本 Phase 自带判据小结」并更新 Done（当前 sha `0bf2ccd4…`；旧 `c5732596…` 入历史快照）；AC 以独立验收为准（001/003/004/005/006 pass；002 incomplete，owner T007/T009/运行 owner/lead）；P1 提交仍 `6d7140b7`，未改代码。
- P2 Phase 交付与裁定（2026-12-15）：P2 提交 `a80c5a25857019d6837f1b8434ebad78ac9a1de6`（20 路径）；独立验收 AC-RTB-003/004 pass；AC-RTB-002 原判词 incomplete，lead 裁定一次 R1 定向复验（冻结 S0/独立测试/同 provider/015→最终 S0 delta）后同一验收读者 `verdict-R1-reread.md` 判 same-S0 与 provider 实际读取满足（原 `verdict.md` 保留），故 002 记 pass；AC-RTB-001 保持 incomplete（通道签核人 lead 为角色 handle，用户 012 要求真实个人；owner=lead/用户；不代签）；R1 4 条 finding（2 major+2 minor，无 blocking）为具名 open gap（R1-1/2/3 owner=wh-review owner/T008 原写主；R1-4 owner=p2-dev 下一授权写窗口）；同源主审卡 `quality/reviews/2026-12-15-p2-build-code-phase-review.md` 记 `delivery_surface: pass`；P1/P2 步骤证据路径冲突已解（P1 标准路径还原 sha 8/8 match；P2 用 `quality/evidence/step-evidence/P2/` 重新登记）；P2 Phase 增加「本 Phase 自带判据小结」并更新 Done（当前 sha `2ca7be6d…`）；P2 提交仍 `a80c5a25`，未改代码。
- P3 启动前材料事实（2026-12-15）：P3 就绪表把 `git status --short`（不在 read-only 探针白名单）改为人判行，并把“当前代码尚未出现 current_close/execution_files”的人判行更新为“P1/P2 已交付、按当前字节开工”（交付事实：P1 `6d7140b7`、P2 `a80c5a25`）；P3 Phase 当前 sha `81bccbd1…`，旧 `2d92bc4e…` 入历史快照；AC/范围/验收未变。P3 就绪入口随后由 lead 刷新后派 p3-dev。
- P3 写集扩展与旧测试修正授权（2026-12-15）：P3 执行中 `tests/contract/answer-as-page-skill.test.mjs` 两条断言在 HEAD `5e59aeb2` 基线即失败（非 P3 引入）：①bundle 的 `files` 已含 `scripts/check-page-content.mjs`（render-answer-page 导入、SKILL 引用），测试 `allowedScripts` 只列 3 个脚本；②正常流程现为 1..9 步无 `closeout`，测试 `normal.split('closeout')` 必然 TypeError。lead 按用户委任裁定：把 `tests/contract/answer-as-page-skill.test.mjs` 加入 P3 写集（`phases/P3-page-routes-handoff.md` 与 `phases/index.md` 的 P3 行同步，当前 sha `793c9db9…`/`3d47ed5f…`；旧 P3 Phase `81bccbd1…`/index `24fd7edc…` 入历史快照），授权 P3 开发在 P3 写集内做窄修正：`allowedScripts` 补 `scripts/check-page-content.mjs`；N9 的 normal 页刷新断言改为检查当前存在的 `reflect-and-handoff` 步骤（可经 steps.json 派生），不要求不存在的 `closeout`；保留测试原意（bundle 只发允许脚本；normal 路线声明页面刷新），写 `test-change-request` 记旧/新断言、理由与基线失败原件；不改 `skill-bundle.json`、不改其它旧测试，若还有别的断言红先回报。AC-DISP-005 的 old-regression 以修正后实跑为准；owner=answer-as-page/test owner（lead 代行）。
- P3 写集再扩展与 cockpit-autogen 旧断言/旧回归 runner（2026-12-15）：P3 执行中 `tests/contract/cockpit-autogen.test.mjs`（vitest 默认 exclude 名单内）用临时 config 实跑 119 用例，115 通过；3 条被 P3 改动影响的已由 P3 在写集内修实现（stageLabel 保留旧 P5 语义）通过；剩 1 条 `ORACLE-COCKPIT-GEN: only Phase authority cells are read...` 在 HEAD builder 字节下同红：断言要求 `absolute.contractErrors` 含 `unsafe write set path: <decoy>`，但 commit `5a7aab4d` 已取消索引写入集路径校验，同仓 `card05-phase-path-and-contract-facts.test.mjs` 钉住「没有 unsafe write set path 报错」；属过时旧期望（owner=contract/test owner，lead 代行）。lead 裁定：把 `tests/contract/cockpit-autogen.test.mjs` 加入 P3 写集（现 P3 写集 12 路径；Phase `a0e05355…`/index `cc7227f6…`；旧 `793c9db9…`/`3d47ed5f…` 入历史快照），授权 P3 开发做窄修正：只更新该条过时断言为当前既定行为（不把被 5a7aab4d 取消的路径校验重新加回 validator/build-page-data；保留 decoy 不作 authority、任务被过滤、状态「缺」、assertNotRead 的断言；写 `test-change-request` 记旧/新断言、依据与基线失败原件）；不改其它旧断言、不改 vitest.config、不改 validator。旧回归 runner 更正：`p9-stage-reflection-handoff.test.mjs` 是 `node:test`，用 `node --test`；`cockpit-autogen.test.mjs` 在 vitest exclude 名单，用不提交的临时 config 实跑留 argv/exit/原输出（只作证据，不改配置）；`answer-as-page-skill`/`make-decision-flows`/`cockpit-event` 用 vitest 实跑。Phase 卡原 gate 行把这 5 个文件都写进 `npx vitest run` 是不准确的计划文本，AC-DISP-005 以实际 runner 的逐文件结果 + 本裁定为准（owner=phase author/lead；不在 Phase 内改 gate 文本）。
- 上述 cockpit-autogen 裁定的修正（2026-12-15 晚）：该用例旧期望是一组联动过时断言，不只 `unsafe write set path` 一条——按 5a7aab4d 取消写入集路径校验后，绝对非权威路径不再过滤 task 行（旧断言 `task&&source_id → []` 与随后 `status='缺'` 是连带旧行为；实读 HEAD `6af1d5e3` 字节同红，非 P3 引入）。lead 授权 P3 在该用例内收窄整组旧期望：①不再要求 `unsafe write set path` 报错；②不把路径校验加回 validator/build-page-data；③保留 `assertNotRead`（decoy 不进 `sourceFingerprint`、不进任何对象 `src`，`quality_status` 不冒 pass）；④按当前既定行为断言 `task-T007` 保留、`source_id=T007`、`src` 指向 P1 真实权威 `phases/P1-真实交付.md#T007` 而非 decoy；⑤状态按该行自身权威的真实质量缺口断言——若仍为「缺」保留，若实际值变化（如非缺）须在 `test-change-request` 写明真实值、由哪份权威决定与为什么不是 decoy 推导，并在回报里说明；不改其它用例、不改 vitest.config、不改 validator；写 `test-change-request` 记旧/新断言与依据。若后续仍有断言红，先回报 lead 再定。本次只改 decision-log（不改 Phase/index，故 phases_head 与 P1/P2/P3 游标不受影响）。
- P3 Phase 交付与裁定（2026-12-15）：P3 提交 `6e2d889b`（12 路径，父 `7469de95`）；独立验收 `quality/evidence/build-code/P3/acceptance/index.json`：AC-DISP-001..005 全部 `incomplete`（本地页面/路线/交接映射、合同、旧读法与分列判据通过；真实规划页发布/打开与规划冷读/真实交接快照 pending owner=T007/T009；T009/T010 不在本包；页面审查 F-03 既有 `tag-unk` 对比度 4.22:1 为 needs_human），不签 pass；最终字节实跑主套件 91/91、p9 5/5、cockpit-autogen 119/119；同源 Standards 最终 open findings=[]、Spec SP3-SPEC-01..05 处置；OCR `quality/reviews/2026-12-15-022-build-code-phase-p3.json`（kimi/flash+codex/medium completed/ok，10 findings 逐条处置；OCR 未在最终字节重发，findings 由后续测试/同源复核/独立验收覆盖）；页面第五轮 F-01/F-02/F-04 关闭、overall incomplete；主结果卡 `quality/reviews/2026-12-15-p3-build-code-phase-review.md` 的 `delivery_surface` 1 pass / 2 N/A / 3 pass / 4 pass；步骤证据 8 条、norm-sync delta `2026-12-15-002-...p3-page-route-handoff.json`；P3 Phase 增加「本 Phase 自带判据小结」并更新 Done（当前 sha `4d54e907…`）。lead 裁定：F-03 为既有样式基线对比度缺口（新块新增实例），P3 不改 CSS/组件（写集与 Phase 非目标），接受为具名缺口，owner=既有样式/answer-as-page owner，退出条件=样式 owner 修 token 或书面接受；AC-DISP-001 仍 incomplete（另有真实发布 pending 等），不写成无障碍/视觉通过；P3 无未处置可改 finding；P1/P2 已冻结未改，P2 AC-RTB-001 保持 incomplete；P3 开发 brief 的写集行已由 lead 同步为 12 路径（任务根 `phase-dispatch/P3/dev/brief.md`）。
- build-code 终末收口与用户 014 决定（2026-12-15）：终末执行者产出 final-report `quality/evidence/build-code/final-report.md`（sha `168a5283…`）+ 审查后补记 `final-report-post-review-addendum.md`；终末独立审查 OCR `quality/reviews/2026-12-15-027-build-code-terminal.json`（kimi/pro+codex/medium completed/ok，9 findings 全 major，结论 needs_revision）、同源 Standards 5 major、Spec 3 major+4 minor，合计 21 条全 needs_human（17 major/4 minor/0 blocking）；终末主结果卡 `quality/reviews/2026-12-15-terminal-build-code-review.md`：`delivery_surface=needs_revision`（①文档与图 needs_revision：move-map 未登记 STD-T-02、任务 spec 路径硬编码 STD-T-01；②final-report pass；③stage 事实 pass；④归档范围 pass）；处置表 `quality/reviews/2026-12-15-terminal-findings-disposition.md`；独立 spec-analyze `quality/evidence/spec-analyze/2026-12-15-build-code-final.md`（环1/2 接上、环3–7 未接；整链"部分成立"；15 AC = 8 pass + 7 incomplete + 0 fail；run-checks exit 1 / missing_steps=21；**收口总结卡：不可以执行 stage-close**，阻止 G1/G2/G5）。lead 先裁定 `quality/evidence/build-code/terminal/lead-decision-2026-12-15.md` 本轮不修、quality incomplete、21 条保持 open。用户 014 答复：**授权修复窗口**（21 条可改的按原 Phase 回原开发修、补测试、定向复验后重新收口）；**认可 lead 为具名签核人**（原件 `quality/evidence/build-code/P2/channel-signer-user-confirmation-2026-12-15.md`，独立验收可按此重读 AC-RTB-001 签核条件）；**维持现规则、写清口径**（原件 `quality/evidence/build-code/terminal/lead-decision-2026-12-15-semantics.md`：complete 仍要求无缺口、上游缺件时不可达是预期；normal 以 1–9 步为准、10/11 为具名漂移；SPEC-T-01/02 不修代码；相关 AC 保持 incomplete）。修复窗口的修复项在各自 Phase 原写集（加 lead 批准的 `docs/architecture/move-map.json`、`tools/cli/task-close.mjs`、`skills/run-phase/references/external-ocr.md`、相关旧测试以 TCR 为限）；P2 R1-1..4、external-ocr 文档缺键、consumers 表不一致并入 P2 修复窗口；P3 的 F-03 保持既有样式 owner 具名缺口；修复完成后新 HEAD 重绑报告/验收、再重跑独立判读与收口；修复前不执行 stage-close。
- 校验：`validatePostPhaseContract` ok=true/errors=0；`run-checks --material-root` PASS/ALL CHECKS PASSED；markdownlint 0 error；验收对象 producer 检查 `ok=true`；15 条 AC 有模板标签、证据计划七项、测试计划四要素。
- detail 同源（needs_revision，F-01..F-07）：F-01 记录缺口已补 009/010；其余已按 `quality/evidence/detail-review/disposition.md` 处置（含 P3 独立接手、P1/P3 指针、包表 sha、scripts）。全套文件审（11 findings）：G-04/G-05/G-06 结构已补；P1 绑定、P2 T003 测试、来源 sha、P2 消费者、P1 词表、P1/P2 待并入已修；F-11 长行仍未整理。
- 异源 detail：3 completed（kimi/pro、codex/medium、pi/flash）、1 failed（antigravity/flash），共 HD-01..HD-08；原件 `quality/evidence/detail-review/hetero-out/hetero-third-review.stdout.txt`；处置见下节。
- 用户 011：F-04 补 P3 验收；G-04/G-05/G-06 补齐；wh-review scripts 加回 P2 写集并指定签核人。用户 011 后已确认的唯一当前绑定见上。
- G-04/G-05/G-06 结构已补；实质未决：成本分钟/硬上限/重试上限未设/未估（owner=lead/原 AC 作者）、P1 无 SCN 具名例外（owner=模板 owner/lead）、P2 具体签核人未点名且未签核（通道项 incomplete）、F-11 长行未整理。
- 尚未发出的下游：T002 合同、T007 真实规划级供件、T009 整链/并发、T010 规范落点与下轮读取、A/B 真实 provider、P3 真实规划页发布；均按各 Phase 的 unknown/uncovered/incomplete/pending 与 owner 保留。
- 用户最终确认：2026-12-15 真实答复“确认，可以收口当前任务的make-decision阶段了，不应该直接开始build-code！请按照make-decision流程完成收口”。该确认只收口 make-decision；同日稍后用户另行明确授权启动 build-code（`2026-12-15-002-build-code-authorized.json`），据此启动；P2 签核角色=wh-review owner + T008 原写主，具体签核未完成。

## 详情审异源 findings 与当前处置（2026-12-15）

- 回件：3 completed（kimi/pro、codex/medium、pi/flash），1 failed（antigravity/flash）；HD-01..HD-08。原始 stdout：`quality/evidence/detail-review/hetero-out/hetero-third-review.stdout.txt`。覆盖限制：异源只读 decision-log，未提供 `requirement_index`、`per_package_projection`、`draft_spec_or_acceptance`、spec/Phases/原件；AC 可判性、sha 与下游交付只能按日志陈述，不能独立验真。
- HD-01/HD-02（历史/当前绑定冲突）：以上“当前唯一绑定”与“历史快照”已分开；旧 `343a…`/`d2e…`/`a569…`/`8ba…`/`34dc…` 标为已替代；当前处置以本节与 `detail/disposition.md` 为准。
- HD-03（验收/消费者/第⑤问）：补包级观察矩阵；P3 的 F-04 明确落到 FR-DISP-003/AC-DISP-003（独立接手/冷读/首用/只留检查句负例），AC 正文仍以 Appendix A 为唯一正本。
- HD-04（P1 T002 依赖/风险）：P1 可读现有 status/路线项与既有 reader；T002 合同/物理输入/授权原件缺失时，物理与授权结论保持 partial/unknown/uncovered，owner=T002 作者；不以此另起第二完成判法。
- HD-05（P1/P3 边界）：P3 的独立接手验收在 AC-DISP-003；T010 只是规范落点与下轮读取的下游，不纳入 P3 通过条件；P1 的 T002 物理输入边界见上。
- HD-06（替代方案收益与代价）：见每包条目补注；P1 拒绝“wh-review 加运行证据/新完成服务/只看终末质量”；P2 拒绝“文档审读测试/审查记录加运行字段/新增测试先行 gate/代码审只读 diff 声明”；P3 拒绝“只改标签/新页面/在 T008 写规范”。所选方案的残余代价：P1 依赖 T002/T007/授权原件；P2 依赖 scripts/签核、A/B provider、C 归 P1/T009；P3 依赖 P1/P2 冻结接口、原发布者与 T007/T009 冷读原件。
- HD-07（5 项原始 decision 锚）：见下表。
- HD-08（F-11 来源歧义）：方向审 F-11 已修；全套文件审 F-11 是同一任务另一审查集的“长行未整理”，标 `WHOLE-F-11`，不混用。

### 原始 decision 锚覆盖

| 锚 | 原义摘要 | 承接包 | 当前决定/验收 | 延期/下游 |
| --- | --- | --- | --- | --- |
| L297 | 包 8 验收锚：假完成被拒、无运行证据审查不过、状态与文件不一致、三态下一步、用户实际看到、只更新文件/退出码不算 | P1/P3 | AC-STATUS-001/002/004/006、AC-DISP-001/003；P1/P3 Phase；独立接手验收 | T009 整链/并发、真实页面 |
| L348 | 包 8 只管完成/审查证据/状态，不重复需求 9 | P1/P2 | P1 读面；P2 审查/测试边界；A/B 归 P2、C 归 P1/T009 下游 | T009 整链；T010 规范 |
| L313–314/L539 | T002 合同、T007 供件；T009/T010 读 T008 判法 | P1/P2/P3 | P1 依赖消费；P2 材料边界；P3 显示/交接；owner=T002/T007/T009/T010 | 未交项保持 unknown/uncovered |
| L369 | 并发背景延后项；当前原件须同一时窗/资源域；第一次真实并发验收前复核 | P1/P2 | AC-STATUS-006 只判负例；P2 L369 触发/owner；并发正例 | T009/运行 owner |
| L637+PRD L81 | 红交付共用失败信号；T008 先交状态/证据判法；T009 整链/故障后独立复验；T010 规范 | P1/P2/P3 | 红交付状态/证据读面；P2 下游 C；P3 显示 | T009/T010 |

### 包级观察矩阵（第⑤问）

| 包 | 观察者 | 时点 | 读取 | 应看到 | 失败时看到 | 证据 |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | status/closeout 调用者、收口人 | T004 后，每次重算 | 公开 status 的 current_close/route_state/stage_quality | 三路线逐项结果、动作/缺口/owner、旧字段兼容 | 缺 T002/T007/授权原件或 stage 冲突的具名缺口，不显示完成 | `quality/evidence/build-code/P1/acceptance/AC-STATUS-*` |
| P2 | wh-review owner、独立测试/审查者 | T001/T002 与 A/B 回放后 | 审查材料包、合同测试、A/B 原件 | 文档审不读测试、代码审只交 findings、坏样本被拦、C 归下游 | 空 findings/缺件/未签核显示 incomplete，不写通过 | `P2/acceptance/AC-RTB-*`、`review-ab-replay` |
| P3 | 用户、独立接手人、T009/T010 | P1/P2 交付后、交接发布/读回时 | 页面、三条路线、stage-handoff、current_close | 同一状态/动作/缺口、审查测试分列、可核下一步、历史标记、独立接手首用 | 缺当前项、快照缺失、规划冷读未交显示 owner/恢复条件 | `P3/acceptance/AC-DISP-*`、face-1/consumer-run |

### 被否方案收益与代价补注

- P1：拒绝“wh-review 加运行证据”（避免把审查变成运行证据读面、避免重复）、“新完成服务”（不新增第二控制面）、“只看终末质量”（会漏规划/轻档逐项）；代价是 P1 必须复用既有 reader，T002/T007/授权缺失时只能 partial/uncovered。
- P2：拒绝“文档审读测试”（审查/测试判词混）、“审查记录加运行/并发字段”（不扩既有记录）、“新增测试先行 gate”（不增门）、“代码审只读 diff/声明”（会看不到可观察行为）；代价是 execution_files 单 ref、scripts/签核、A/B provider、C 下游仍需各自交付。
- P3：拒绝“只改标签不改数据源”（会自相矛盾）、“新增页面/路线”（用户只允许已有页面路线）、“在 T008 写规范落点”（属 T010）；代价是页面只消费 current_close、无页路线只能 CLI/handoff、真实规划页与冷读原件依赖 T007/T009。

## make-decision 收口（2026-12-15）

- 用户最终确认：`quality/evidence/human-confirmations/2026-12-15-001-make-decision-confirm.json`；答复“确认，可以收口当前任务的make-decision阶段了，不应该直接开始build-code！请按照make-decision流程完成收口”；`material_refs` 绑 `spec.md`；head `2c139478…`。**据此只收口 make-decision，不派/不启动 build-code。**
- 独立 spec-analyze：`quality/evidence/spec-analyze/2026-12-15-make-decision-final.md`（sha `b7a87ccb64d77ce761dff7f893af151c837098b970dc7ffb365450f2f5b06031`）；结论：6 项原始需求+5 项 decision 锚覆盖完整、缺口 0、可以收口；阶段三态“成立”（仅已到环1/2）；整链读数“未验证；已判环=环1 接上、环2 接上；未到环=环3（预计 build-plan）、环4–环7（预计 build-code）；未接环=无”。
- 反思：`quality/evidence/reflection/2026-12-15-make-decision-closeout.md`（sha `d17401de608121d6b0991229a749c14a28f1f025a41e5d75f6f1e733782ab6cb`）；交接：`quality/evidence/handoff/2026-12-15-make-decision-handoff.md`（sha `d3a880dc0d9ee1cc0f1a198c87ef218181b3fd4a20a6c8ce639c90f164eae83f`，13 区块人类可读手工件）。
- 正式发布缺口：任务 `facts.jsonl` 为空、未运行 `measure-main-agent-cost --record`（无成本账本行）、CLI `status` 报工作树身份冲突（`workflowhub/clean-architecture-closeout-evidence-20261215` 对 `workflowhub/workflowhub-ui-frontend-release-20261020`），因此未通过 `assertStageHandoffPublish`/未写正式 stage 行；owner=lead；恢复条件=在正确认证 task worktree 补 stage facts/成本行后按 stage-handoff 步骤 5 重发。此缺口不改变 spec-analyze 内容收口结论，不授权 build-code。
- 开放项（不阻塞 make-decision 内容收口，进入交接）：O1 成本分钟/硬上限/重试上限未设/未估；O2 P1 无 SCN 表具名例外；O3 P2 具体签核人未点名/未签核（wh-review owner + T008 原写主，通道 incomplete）；O4 `WHOLE-F-11` 长行未整理；O5 T002 合同；O6 T007 真实规划级供件；O7 T009 整链/并发；O8 T010 规范/下轮读取；O9 A/B 真实 provider；O10 P3 真实规划页发布；O11 T008 卡 18 条派生要求未逐条映射；O12 最终确认 material_refs 仅 spec；O13 工作树异源副本待清理；O14 正式 stage facts/成本/发布门缺口。
- **本阶段收口结论**：make-decision 内容收口完成；build-code 未启动、未获授权；下一步等用户明确授权后再启动，且先补 P2 签核。
- O11 追溯补充：`quality/evidence/requirements/2026-12-15-018-t008-card-derived-map.md` 逐条映射 C-01–C-18 到现有 FR/AC/Phase/未决；只补追溯，不改 spec/AC/Phase 与最终确认绑定。C-06/C-07/C-08/C-17/C-18 的下游/不做/上游/风险/基线仍按原 owner。

## 6. 证据索引

基准目录：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-closeout-evidence-20261215`。

| 内容或原件 | ref | sha256 | 谁在什么条件下读 | 主文留什么 |
| --- | --- | --- | --- | --- |
| 用户开工原话 | `quality/evidence/raw-requirements/2026-12-15-001-user-request.md` | `170c9f236c75f4c9548ae3fca944362f2299e77a376135c709eeefe2b07f5f27` | 核对原始需求与遗漏时 | 需求来源与范围 |
| 需求重查 | `quality/evidence/requirements/2026-12-15-003-t008-requirement-recheck.md` | `4d91e866e9ba864a6d1e72f5a99bfd1c3df90ebe094664a2288dda72ab8c928a` | 核对 6 项+5 落点 | 需求与遗漏结论 |
| 需求展示 v3 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md` | 展示摘要 `3d64f1323f550f8cf936467b73d7663a6de32af9f6ee1261d5a53a9c0ad197d5` | 逐条确认时 | 意图四件与来源 |
| 方案研究原件 | `quality/evidence/research/2026-12-15-005-t008-solution-research.md` | `be86b5e6f47b6e398d9337d90d06cfe150f27a84fe005c27985e79cfbd0d6ae0` | 方案调研出口 | 候选与取舍 |
| 方案答复 | `quality/evidence/decision-log-refs/talk/2026-12-15-008-solution-reply-v2.json` | `02031063e8a9c930691dc26a73b6bb72b470c0a777126b672063ebfcb789e4b9` | 核对认可 | 认可当稿 v1 |
| 流程调研 | `quality/evidence/research/2026-12-15-004-review-test-flow-placement.md` | `2c4fea0997cd9bd566614ef4a51fe2a246240d43cb632a39e599926553ea55c2` | 审查/测试边界 | 测试先于代码审 |
| 代码侦察 | `quality/evidence/recon/t008-code-recon.md` | `ab19777bc514eb6b2de76984bce818552e6fe92389a83661e0c6dc7c4bba0f71` | 实施前核现状 | 读面/退役 |
| 拆包/F7/F10 用户确认 | `quality/evidence/decision-log-refs/talk/2026-12-15-009-breakdown-and-f7-f10-confirmation.json` | `4d952d38a038411db1644610d69b6d433424f2161abc3e983d1b53eaa26d4311` | 核对最终 3 包与 F7/F10 | 用户确认原件 |
| P1 oracle 用户确认 | `quality/evidence/decision-log-refs/talk/2026-12-15-010-p1-oracle-confirmation.json` | `ef852c8485a9eb53d06a9eb834134f58b27f11256afcbe7d6980ec881ebc66c9` | 核对 P1 oracle 对齐 | 用户接受原件 |
| detail/whole 处置用户确认 | `quality/evidence/decision-log-refs/talk/2026-12-15-011-detail-review-dispositions.json` | `4f84a04a631f1673da961eea5744a3456e9095cc7cd74c17ded2bef8f98fcd4f` | 核对 F-04/G-04/G-05/G-06/scripts 选择 | 用户确认原件 |
| P2 签核角色用户答复 | `quality/evidence/decision-log-refs/talk/2026-12-15-012-p2-signer.json` | `953f32c84e1a3fb25a2ca363ab3aadfc3988edaad4330b05dc2bcf054cc31760` | 核对 P2 签核角色 | 用户确认原件 |
| make-decision 最终确认 | `quality/evidence/human-confirmations/2026-12-15-001-make-decision-confirm.json` | `5c3663c24ec8ba8dbc45aec7de62d1305c1f30dbc40fbfe084b708875b35cb6a` | 核对最终用户确认 | CLI 确认记录 |
| spec-analyze 收口报告 | `quality/evidence/spec-analyze/2026-12-15-make-decision-final.md` | `b7a87ccb64d77ce761dff7f893af151c837098b970dc7ffb365450f2f5b06031` | 收口核对/交接 | 独立只读报告 |
| T008 卡 18 条派生要求映射 | `quality/evidence/requirements/2026-12-15-018-t008-card-derived-map.md` | `5cf8676e5d4f645a0ac538ac2bf10454159e9076dc3436d4620d7d341d1b4f6b` | 追溯 O11 | 映射补充 |
| 阶段反思 | `quality/evidence/reflection/2026-12-15-make-decision-closeout.md` | `d17401de608121d6b0991229a749c14a28f1f025a41e5d75f6f1e733782ab6cb` | 阶段收口 | 反思记录 |
| 阶段交接 | `quality/evidence/handoff/2026-12-15-make-decision-handoff.md` | `d3a880dc0d9ee1cc0f1a198c87ef218181b3fd4a20a6c8ce639c90f164eae83f` | 后续接手 | 13 区块交接 |
