# 决策日志

## 级别与路线

- 用户选择：普通
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/decision-log-refs/talk/2026-12-12-001-01-task-tier.json 的 answers[0].selected
- 范围扩大后仍选普通（2026-12-12，第二轮）
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/decision-log-refs/talk/2026-12-12-002-scope-confirmation.json 的 rounds[2].questions[0].selected

## 1. 入口

### 这是什么任务

- **本阶段目标**：把当前任务的全部原始需求（T007 卡、归档 20 条需求与 13 条约束、用户第二轮新增要求、skill-prune 重设计、前置 P0/P1 项）逐条整理、翻译、核对并调研；由用户确认真实范围与意图后，交出一份可直接拆包的任务材料，并停下等逐包收敛通知。
- **任务类型**：普通任务。
- **任务性质**：规划流程真实验证 + make-decision 前端需求整理修复 + solution-research 质量与调用修复 + 前置交付补充 + skill-prune 重设计 + 宿主尝试接入 + 旧判定删除。
- **一句话目标**：需求不再被压缩成 4 条；规划流程不按步骤走就进不了下一步；前置任务的失败（含 skill-prune）被真实修复；用户能逐条看到需求、来源、意图和失败信号。
- **基线**：`07b0d81ca430db6ca5f1f3e31700f5e0f8000a4b`（本任务工作树创建时的 main HEAD）。
- **当前状态**：需求全集与交接包已起草；独立分母与覆盖比对进行中；拆包未开始。

### 本次执行约束

- 主会话不做大量阅读和调研，重活交独立子代理；主会话只收摘要与原件指针。
- 每张卡边做边验证，不把问题全部留到最后验收。
- 对照归档 PRD 与 T007 卡写清本次接通或退役什么，并用真实入口验证，不用文档自证。
- 涉及的功能模块要检查是否符合整洁架构；本任务只把新判断纯函数化，不做整体重构。
- 先整理全部原始需求并请用户确认无遗漏，之后才进入 task-breakdown。
- 拆包全部完成后停下，等用户通知再进行逐包收敛。
- 方向审查和全局方案细节审查各只执行一次。
- 归档文件、历史证据原件不改写；过期说明另留更正件。

### 怎么读这份日志

- 先读第 2、3 段，知道本任务要解决什么、范围到哪。
- 完整需求清单在 `quality/evidence/requirements/clean-architecture-planning-verify-20261212-requirements-handoff.md` 的 §4；本日志只留分组与关键条。
- 第 6 段按 ref 回读原件；主文不复制原件正文。

### 状态和缺口怎么写

- 每个必填位置写「已写」「不适用」或「延期」，三种都要有依据。
- 不适用写理由；延期写责任人和触发条件。
- 缺来源写 `unknown` 或 `incomplete`，再写谁补、补到哪。

## 2. 需求与确认

### 原始需求

本任务的需求来源分五类，不混写：

1. **用户本次两轮原话**：`quality/evidence/raw-requirements/2026-12-12-001-user-request.md`、`2026-12-12-002-user-second-round.md`。
2. **归档 PRD 与 T007 任务卡**：`specs/archive/clean-architecture-quality-plan-20261208/prd.md`、`tasks/T007-规划流程的真实验证.md`。
3. **归档决策日志的 20 条需求（2–21）+ 13 条约束（C-01–C-13）**：`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md`。
4. **前置任务实际交付与逐 Phase 审计**：T001–T006 归档材料 + `quality/evidence/research/2026-12-12-002/005`。
5. **用户 skill-prune 重设计方案**：`/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md`。

**全局分母与本任务切片**：归档共 20 条需求 + 13 条约束。本任务主承接需求 2、3、9、18；其余 16 条由 T001–T006、T008–T011 承接，本任务只引用供件（T002/T004/T005 等）。13 条约束全部作为本任务执行约束进入分母；其中 C-03、C-04、C-12 是本任务要修的需求整理对象。

### 需求分组（完整逐条见交接包 §4）

| 组 | 内容 | 条数 |
| --- | --- | --- |
| A | T007 原卡：需求 2/3/9/18、交付 4、不做 4、前置 5、验收 16、改动 6、附录 A–G、20 问 1–11、调研回放、诊断三问、六条检验、风险 7、宿主停点 | 38 |
| B | 遗漏补丁 F1–F10：三张表完成门、包数口径唯一、第 8 步、证据目录、契约指针、表述统一、N4 边界、DQ4 范围、检验 2 口径、T003 指针 | 10 |
| C | make-decision 前端需求整理修复：需求发现闸真正执行、全局分母+本包切片、约束进分母、逐条确认、先意图后草图、意图门移位、反形式负例、17 行覆盖、S1–S8 机器读、gate 增强 | 10 |
| D | solution-research 质量与调用：职责收回、保留拆包/派包门、四件字段、四节解析、草图 schema、答复绑定、独立读者、题面一致、明确不是搜索技能 | 9 |
| E | 前置 P0：3 条恒红、T004 P3 规划档、T006 P3 规划宿主回放、状态口径、check-stage-steps 9 红、make-decision-flow 23 红 | 7 |
| F | 前置 P1：T005 旧改机检、T003 五路径、T004 P2 收口、vitest 白名单、T002 验收状态 | 5 |
| G | skill-prune 重设计：≤80 行/5KB、四步、R/E/J、E 先红后绿、A/B/C 各 3 次、预登记、leak 审计、独立裁判、8 列分数表、转检查、12 条清单、五件交付、两张模板、明确不做、A1–A15、G1–G9 关闭 | 16 |
| H | 宿主与退役：展示/发送/启动代理尝试接 pre-execute、实际删除旧判定 | 5 |

**合计约 100 条**；完整逐条、来源与依赖见交接包 §4。

### 需求意图表

（正式意图四件套在方案调研与同版认可之后写入；此刻只保留原义一行。意图翻译在交接包 §4 与六份调研原件中已有初步结论。）

42 行「需求→意图→调研问题与来源→落点→回写」见 `quality/evidence/requirements/intent-research-trace.md`；R09 正式收窄决定见 `quality/evidence/close-r09.md`（确认来源=2026-12-13 六项会话确认+测试路线，不要求用户再逐条答 42 条）。

## 方案调研与确认

- **题面**：如何把 skill-prune 从 153 行/13KB 压成 ≤80 行/5KB，并让四步、A/B/C、预登记、leak 审计、独立裁判真正可执行？
- **研究原件**：`quality/evidence/research/2026-12-12-006-skill-prune-redesign-gap.md`；`quality/evidence/research/2026-12-12-005-phase-level-quality-audit.md`；用户方案 `/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md`
- **候选与取舍**：A 重写现文件（用户已选）；B 新建并列版（未选，读者要选版本）；C 只改方法不跑盲测（未选，P4 已证明形式过）
- **草图展示**：`quality/evidence/convergence-briefs/G1-skill-prune-package.md`
- **展示版本**：v1
- **当稿版本**：v1
- **用户原答**：`quality/evidence/raw-requirements/2026-12-12-002-user-second-round.md` 的「先基于组：G skill-prune 派一个子代理进行spec-maker」段
- **结论**：认可当稿（用户明确要求先做 G 试点）

## 里程碑：G 试点优先

- 用户 2026-12-12 决定：不先做全量拆包；先做 G 组（skill-prune）试点，spec-maker → run-phase，确认效果好后再用这个技能量其余需求。
- 原 ref：`quality/evidence/raw-requirements/2026-12-12-002-user-second-round.md`
- 影响：本任务当前里程碑收窄为 G1；其余 33 条需求保留在交接包，等 G 试点结论后再决定“删/转检查/新写”。

## 需求发现与交接

| 检查点 | 状态 | 已用分钟 | 用户问答轮次 | 外部调用 | 图查询 | 放行/停手 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 来源清单 | 已写（§1 十类） | ~20 | 0 | 0 | 0 | 放行 |
| 2 内外部调研 | 已完成 6 份 | ~150 | 0 | 4（SSRF 拦截 3） | 0 | 放行（外部正文未抓，记未完全验证） |
| 3 歧义登记 | 已写 5 条 | ~10 | 0 | 0 | 0 | 放行（Q1/Q2 待答） |
| 4 用户答复 | 两轮已答 | ~30 | 3 | 0 | 0 | 放行 |
| 5 范围确认 | 已答（全部放当前任务） | ~10 | 1 | 0 | 0 | 放行 |
| 6 交接包 | draft（约 100 条） | ~60 | 0 | 0 | 0 | 待独立分母 |
| 7 独立分母 | 进行中 | — | 0 | 0 | 0 | 待回件 |
| 8 比对与覆盖 | 待做 | — | 0 | 0 | 0 | 待做 |

预算：普通档 90 分钟、3 轮用户问答、8 次外部调用、2 次图查询。当前外部调用 4 次、用户轮次 3、图查询 0；时间已超预算，属调研范围扩大导致，记录于此，继续以真实缺口为准，不静默通过。

## 6. 证据索引（G1）

- 包：G1（skill-prune 重写）；Phase 卡：`phases/G1-skill-prune.md`（一个 Phase，8 个任务，18 条验收）。
- 承接需求：R33、R34、R35；新 AC 号已登记：`AC-PRUNE-001`…`AC-PRUNE-018`（A1–A15 一一对应，AC-016/017/018 为 G 组缺口关闭用）。
- 规格增量草案：`quality/evidence/build-code/G1/G1-spec-delta.md`（主会话并入 `spec.md`）。
- 两路审查原件：`quality/evidence/build-code/G1/review/G1-review-same-source.md`（同源，6 条）、`.../G1-review-external.md`（异源真实不可用，1 路同族返回 10 条）。
- 机械自检：`.../G1-spec-maker-selfcheck.txt`；首卡回读：`.../G1-spec-maker-readback.md`；对账：`.../G1-spec-maker-reconcile.md`。
- 未落盘项：同源审查全文、陌生人首步回放原答；均记 incomplete 并写明 owner 与恢复条件。

## 2026-12-13 逐包收敛收口

- 20 个包（P21–P40）收敛设计完成：每包一个 Phase 卡 + 同源/异源审查记录；未写 spec（主会话用 spec-specify 并入）。
- spec 已并入 20 包：85 FR / 106 AC，1,405 行；G1 增量保留。
- 全局方案细节审查只做一次：16 条（4 阻断 + 5 高 + 5 中 + 2 低）；4 阻断与高优已修；剩 467 条卡内机器字段红，owner=各卡作者 / build-code 终末独立测试。
- 20 张 Phase 卡 `check-phase-acceptance` 全 0 failed；P1（G1）仍是旧六件套 18 failed，未动。
- 未决：G-07 六项需用户逐条确认；G-11 规格级审查不可机读；P16 一份同源原件被同名覆盖不可恢复。

## 2026-12-13 六项用户确认（会话原答，补记 G-07）

- G 试点：用户确认“是我的本意”，且 spec-maker / run-phase 试点已完成并合并。
- R18 第 8 步 detail-review：用户选择“纳入”。
- R31 的 T004 规划档接线：用户选择“纳入 T004 接线”。
- “12 条核心清单”标题：用户选择“改标题”。
- skill-prune 分类：用户选择“接受 R/E/P/J 四类”。
- 大文本：用户选择“make-decision 纳入”；AGENTS.md 不单独纳入，改为在 stage-close 的处理模板里检查。
- 以上原答来自本会话（2026-12-13），此前两轮答复原件未含这六题；本段作为补记，状态由“待确认”改为“已确认（会话原答）”。
