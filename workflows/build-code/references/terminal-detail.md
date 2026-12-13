# 终末承接：操作细节原文（自 workflows/build-code/SKILL.md 移出）

正文「## 最后 Phase：终末承接」保留 AC-BOUND-001/002 首判、冻结语义、四态处置、四项复核、终末覆盖与冻结前叙述（原「原文 A」）与「spec-analyze 只聚合／close 只发布」判据；下列为页面审计、修复路由、预算与聚合操作细节的逐字正本。

**原文 B（页面审计与形状校验）**

冻结前，开发必须按 `skills/frontend-testing/references/page-audit.md` 完成页面审计并回读报告原件。
用 `node skills/frontend-testing/scripts/check-page-audit.mjs --input <report.json>` 校验形状；退出 0 仅证明形状。
逐项核四态、真实 `{ref, sha256}` 证据和 `coverage_limits[]`，不以校验退出代替页面判断。
身份块 `object` 逐项核 `workspace`、`service`、`route`、`state`、`viewport`、`engine`、`engine_session`、`object_version`。
缺项具名保留，适用项缺证据或覆盖不得写通过。
`summary.overall` 非通过时按 finding 处置；冻结只固定审查对象。

**原文 C（页面修复路由与预算）**

开发先定位页面、元素、状态、视口、身份、根因与 owner，再路由、最小修复、独立复验。
设计问题回设计 owner，代码问题回有权写的副本；同一独立角色复验原问题与受影响回归，开发者不自签。
局部按预算观察，不设固定轮数上限；一轮无新增通过项即停重复审计，保原因、缺口与下一路径。
预算停止不当通过或失败；任务恢复按方法 9 分诊、换路继续，不由此新增整个任务的次数或时长上限。

**原文 D（终末四项复核与 UI 复核）**

终末只复核四项：审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量。
沿途未闭环项逐条保留并定向复验，不把终末复核用作首次页面审计。
UI 任务时，终末在四项之外另复核第 6 步的对照结论与第 7 步的组件沉淀记录：
两尺寸对照项、用户接受的偏差、质量判据与写回路径逐项仍在，
缺项记 finding 交原实施者；只复核已有原件，不重跑全量，非 UI 跳过。

**原文 E（spec-analyze 聚合与 close 只发布）**

终末的 **spec-analyze 只聚合**：第 2 段消费各 Phase 已产生的 AC 结论、交付面 verdict 与原件，做跨 Phase 对账与未闭环 case 补查，不重跑全量、不重新发现已由 Phase 审查覆盖的缺失；某 Phase 交付面缺失即判该 Phase 审查失效，回原 Phase/原审查者，不在终末补。**close 只发布**：commit、push、PR、merge、archive、cleanup；AGENTS/GLOSSARY/模块索引/代码图/final-report 与归档范围在各自 Phase 内完成，stage facts 由对应 stage 写主（make-decision）自担；close 只读核，不改内容，任何内容修改即判前面 Phase 未完成，回原 owner 修。
