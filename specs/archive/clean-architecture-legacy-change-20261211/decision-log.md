# 决策日志

## 级别与路线

- 用户选择：普通
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/quality/evidence/decision-log-refs/talk/01-task-tier.json 的 answers[0].selected

- 范围重判后仍选普通（2026-12-11）
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/quality/evidence/decision-log-refs/talk/02-tier-recheck.json 的 answers[0].selected
- 理由：新增需求后范围扩大到「四档默认全类型生效机制 + 普通/小改动需求调研阶段标准化」，按根 SKILL「中途重判」展示新增事实并再问一次；用户明确选择保持普通，不自动升档。

## 1. 入口

### 这是什么任务

- **本阶段目标**：拿归档 PRD、T005 任务卡、决策日志与原始用户原话，把 T005 的原始需求逐条整理、翻译、核对和调研；同时把本轮三条新需求纳入同一任务：①普通与小改动两档的需求调研与整理阶段标准化；②四档各自标准导致每次改动要考虑四档适配；③设计默认全类型生效机制，make-decision 的改造默认被所有类型消费，flow 只记差异、不复制全部内容。做完由用户看到完整的原始需求对账、现状调研和分包结果。
- **任务类型**：普通任务（用户入口手选、范围重判后再次确认、范围确认三次真实答复，原 ref 见文首与 §2）。
- **任务性质**：旧功能改造选择方法 + make-decision 流程分派机制改造。
- **一句话目标**：改旧功能前先查清影响再让用户选改法；同时让 make-decision 的共用改造默认对所有任务类型生效，各档 flow 只写差异。
- **基线**：`c08ee2bda867289e988f62bc7d12aa6faeded77f`（本任务工作树创建时的 main HEAD）。
- **当前状态**：需求发现与交接进行中：来源清单、调研、歧义、用户范围确认、交接包已完成；独立分母进行中；覆盖比对未开始。拆包未开始。

### 本次执行约束

- 主会话不做大量阅读和调研，重活交独立子代理；主会话只收摘要与原件指针。
- 审查只执行一次；方向审完成后不再重复送审。
- 每张卡边做边验证，不把问题全部留到最后验收。
- 拆包全部完成后停下，等用户通知再进行逐包收敛。

## 2. 需求与确认

### 原始需求

> 需求全集、逐条意图与覆盖对账在 `quality/evidence/requirements/`；本节只放索引。交接包 `2026-12-11-requirements-handoff.md` 已转 active。

| 编号 | 原义 | 来源 | 状态 |
| --- | --- | --- | --- |
| R-14 | 改旧功能先查清相关依赖并标出非整洁架构；在调研阶段问用户改不改架构；改架构要固定旧行为、保相关功能正常。卡内拆为 13 条子项。 | 归档 PRD 需求 14；T005 任务卡 | 已确认 |
| R-15 | 普通与小改动两档的 make-decision 流程重新整理：拆包前要有标准的需求调研与整理阶段，正文、步骤表、证据一致；正确消费 T004 已交付的闸。拆为 5 条子项。 | 用户 2026-12-11 新需求原文（第一段） | 已确认 |
| R-16 | 四档各自流程标准导致每次改动要考虑四档适配；已发生「只影响复杂档、普通/小改动没生效」。要设计默认全类型生效机制：make-decision 共用改造默认被所有类型消费，步骤按「共用＋差异」读取，flow 只记差异、不复制全部内容。拆为 8 条子项。 | 用户 2026-12-11 新需求原文（第二、三段） | 已确认 |
| R-17 | 需求发现与交接闸失败：302 条源意图被压成 4 个顶层项，展示不可读；要保留完整需求集、改分组叙述、标依赖，并把闸修复作为原始需求。拆为 4 条子项。 | 用户 2026-12-11 意图确认答复（`talk/05-intent-rejected.json`） | 新增，待确认 |
| R-18 | task-breakdown 步骤顺序与展示模板：先展示意图翻译，再做第 1–9 条，最后展示拆包结果；两个展示各有模板；按 Markdown 分段、不用密集表格。拆为 5 条子项。 | 用户 2026-12-11 意图确认答复 | 已确认 |
| R-19 | 展示格式：意图翻译放最前、最醒目；格式写进 task-breakdown；不随意展示原始需求和意图翻译。拆为 3 条子项。 | 用户 2026-12-11 反馈（`talk/06-format-and-modules.json`） | 已确认；格式获准写进技能 |
| R-20 | 旧改对齐 T004：改造成整洁架构时参考 T004 文件夹结构和 specs 规范，合同、文档、测试位置同批对齐，偏离写理由和 owner。拆为 3 条子项。 | 同上 | 已确认 |
| R-21 | 整洁架构模块拆分逻辑：类似 task-breakdown，按可独立运行、独立验收、独立回退拆模块；互相影响的功能不合并；边界/接口/依赖/消费者写清；形成方法并统一新旧功能。拆为 5 条子项。 | 同上 | 已确认 |
| R-22 | 改进与简化 task-breakdown：提供逐需求表模板、完整性检查、写死「先展示结果再方向审」顺序、收拢重复判据，并用本任务演练。拆为 5 条子项。 | 用户 2026-12-11 反馈（`2026-12-11-user-feedback-simplify-breakdown.md`） | 已确认（5 条） |
| P-01–P-06 | 过程约束：审查只一次、主会话不大量阅读、每卡边做边验证、前置一起验收只列已证实、调用点现在就定、写清接通/退役并用真实入口验。 | 本会话用户消息 | 已记录 |

### 已确认的范围答复

- 影响清单口径：只列已证实，未知项标负责人（`talk/04-impact-and-callsites.json` answers[0].selected）。
- 调用点：不再后置，本任务选定旧功能链的已知调用点现在就逐个处置（`talk/04-impact-and-callsites.json` answers[1].custom）。
- 新需求并入本任务；档位保持普通；本次按「全做（含 R-16）」执行（`talk/03-scope-confirm.json` answers[0].selected）。
- PRD 同类问题：指 make-decision 改造只影响复杂档、普通/小改动没生效；用默认全类型生效机制解决，归档 PRD 不重写（`talk/03-scope-confirm.json` answers[1].custom）。
- 渐进净化：只管本次改到的模块，要有旧行为基线、回归与回退（`talk/03-scope-confirm.json` answers[2].selected）。
- 闸失败与修正：用户 2026-12-11 判定「需求发现与交接闸彻底失败」，要求把闸修复作为原始需求（`talk/05-intent-rejected.json`）；R-15 必须基于 R-16 机制设计；展示禁用密集表格并写进 task-breakdown。
- 意图确认（2026-12-11）：R-15、R-16、R-17、R-18、P 组全部确认；R-14 内容认可，但要求改展示格式（意图翻译优先）。新增 R-19（展示格式）、R-20（旧改对齐 T004）、R-21（模块拆分逻辑），来源 `talk/06-format-and-modules.json`。

### 需求来源清单

- 归档 PRD：`specs/archive/clean-architecture-quality-plan-20261208/prd.md`
- T005 任务卡：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T005-旧功能改造选择.md`
- 用户原话：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/2026-12-08-user-all-words.md`
- 决策日志：`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md`
- 本轮新需求：`quality/evidence/raw-requirements/2026-12-11-user-new-requirement.md`、`…-2.md`、`…-3.md`
- 问答原件：`quality/evidence/decision-log-refs/talk/01-task-tier.json`、`02-tier-recheck.json`、`03-scope-confirm.json`、`04-impact-and-callsites.json`

### 需求发现与交接

- 动作 1–5 完成：来源十类已列、调研三份原件已读、歧义 Q1–Q11 已处置、范围已由用户确认。
- 动作 6 完成但被判失败：交接包 `quality/evidence/requirements/2026-12-11-requirements-handoff.md`（124 行，status active）已改为 39 条子项并标依赖；用户判定前一版把完整需求集压成 4 个，新增 R-17 修复。
- 动作 7 完成：独立分母 302 条（`2026-12-11-requirements-denominator.md`，status active）。
- 动作 8 完成：覆盖核对 `2026-12-11-requirements-coverage-check.md`，S1–S8 未命中、双向差集 0。
- 当前停在：按 R-17 重新逐组展示意图并取用户确认；确认前不进入拆包第 1 条。

## 7. 逐包收敛（2026-12-11，6 包）

| 包 | Phase 卡 | 结果 | 主要 AC | 状态 |
| --- | --- | --- | --- | --- |
| P1 共用机制与两档需求发现 | `phases/P1-shared-steps-gate.md` | 根 `common_steps` 声明面＋读取器合并＋两档闸证据位＋四类矛盾修正 | AC-SHARED-001/002/003、AC-GATE-001/002/003 | 材料已交，AC 全部 incomplete |
| P2 拆包展示与意图格式 | `phases/P2-breakdown-display.md` | 第 0 条意图四段＋第 9 条① 结果四样；交接包④ 完整需求集 | AC-P2-01/02/03、AC-BREAKDOWN-001 | 材料已交，AC 全部 incomplete |
| P3 旧改识别与选择点 | `phases/P3-legacy-choice.md` | 调研出口 `#legacy-choice-gate`；影响清单 9 列、题面五件、双绑定 | AC-LEGACY-001（设计侧）/002/003/004/005 | 材料已交；实跑侧归 P5，incomplete |
| P4 模块拆分逻辑 | `phases/P4-module-split.md` | 新 `skills/module-split/` 六步＋12 字段拆并卡＋八反例＋T004 七模块样例 | AC-MODULE-001 | 材料已交，AC incomplete |
| P5 旧改真实示范 | `phases/P5-legacy-demo.md` | 真实旧链承诺来源读取边；六样本基线、五类调用点、旧→新→旧、回退身份 | AC-DEMO-001/002/003/004/005 | 卡已交，正式迁移停在三件前置，AC incomplete |
| P6 改进与简化 task-breakdown | `phases/P6-task-breakdown-simple.md` | 11 列逐需求表模板＋`check-requirements-table.mjs`＋第 9 条②–④＋57 条演练 | AC-BREAKDOWN-002（T601–T605 共用） | 材料已交，AC incomplete |

- 每包同一实例走完 spec-maker 11 步；P3/P5 的 `11-reconcile` 后补；P2/P6 共用 `skills/task-breakdown/SKILL.md` 按节拆写，P2 先、P6 后。
- 六包都交了同源＋异源审查原件与四态处置；异源真实 provider 记录在 `quality/reviews/`。
- 正式实施未开始；所有 AC 在卡上记 `incomplete`，没有 `pass`。

## 8. 方案审、一致性核对与缺口

- 方案审一次：`quality/reviews/2026-12-11-solution-review.md`，verdict `needs_revision`（2 blocker/7 high/9 medium/2 low）。
- 处置：B-01（AC-LEGACY-001 降设计侧＋P5 incomplete）、B-02（spec trace 合并、FR-P2-001 来源统一、R-16.1/16.2 补齐）已修；H-01/H-02/H-03/H-04/H-06 已修；H-05 写序进索引；H-07 四卡补回滚；M-01/M-02/M-03/M-04/M-05/M-06/M-08 退卡修完；M-07 在处置表补 v2 落点；M-09 trace 补齐。不二次送审。
- 材料门：`run-checks --material-root specs/clean-architecture-legacy-change-20261211 --stage=make-decision` → `PASS phase_count=6 task_count=23 errors=0`；AC 22/22 resolved，全部 `incomplete`，无 `no-slot`。
- 仍开：G1（5 节无 INT 目标）、G3（交接包 §7 旧数 309）、G4（T002/T003 供件）、G5（R-16 字段名候选）、G7（flow source unknown）。AC-DEMO/AC-LEGACY 实跑侧未取，不判 pass。
- 本阶段只交材料，不做实施、提交或逐包收敛后的 build-code；下一阶段由用户决定。
