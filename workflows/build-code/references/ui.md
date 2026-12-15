# 界面改动

## 设计判断

第 1 步先取任务上下文。
有稿按[第 1 步](../SKILL.md#step-read-current-task-documents)的判断命令核三链、旧页处置与理由、去向、负责人和确认来源。
退出 0 只说明判断有效，再读 `allowed_for_construction` 和 `verdict`。
`route=stop_construction` 只按两条去向停，只有直接套用或适配后套用、有下一步和负责人时才进入相关写集。
等待确认时只有真实 `--confirmation-ref` 能恢复，原件必须有 `design-judgment-confirmation` 机器块，`decision: approved` 与当前 `judgment_ref`、`verdict` 一致。
拒绝、文本答复、未答、错对象或时间流逝不恢复写入，判断不改变写集或验收。

沿上游 UI 六项取设计源引用、页面／路由／组件与状态乘视口、视觉对照项、前端质量门、组件复用与沉淀、独立设计审查与证据。
核已批准原型的源码、展示范围、组件、token 与布局映射、源缺陷及批准偏差。
缺设计源写未知与补问对象，矛盾回原 owner，只停受影响范围，不重画或套用别稿答复。
写代码前执行 `skills/frontend-component-quality/SKILL.md` 的触发与实现前就绪，缺记录先补对应缺口。
非 UI 给依据，跳过设计判断和 UI 对照。

## 页面审计

声明写集含浏览器可见面时，开发在冻结前必须沿 `skills/frontend-testing/references/page-audit.md` 完成页面审计并回读报告原件。
执行 `node skills/frontend-testing/scripts/check-page-audit.mjs --input <report.json>`，退出 0 只证形状。
逐项核四态、`{ref, sha256}` 与 `coverage_limits[]`。
身份块 `object` 核 `workspace`、`service`、`route`、`state`、`viewport`、`engine`、`engine_session`、`object_version`。
未观察、适用但缺证据或覆盖不得写通过，工具不可用记 unavailable、负责人和恢复条件，确无可见面才写 N/A 依据。

`summary.overall` 非通过按 finding 处置。
先定位页面、元素、状态、视口、身份、根因与 owner，再路由、最小修复、独立复验。
设计问题回设计者，代码问题回可写副本，同一独立角色复验原问题与影响面，开发不自签。
按 page-audit 的回修闭环局部最多三轮，一轮无新增通过项即停重复审计，保原因、缺口，按第 9 步换路继续。
整任务不设轮数上限，停重复审计不能当通过或失败。

终末只复核四项，审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量。
UI 另按 `skills/frontend-prototype-render/SKILL.md`、`skills/plan-design-review/SKILL.md` 复核第 6 步两尺寸对照、用户接受偏差和质量判据及第 7 步组件沉淀记录、规范写回路径。
缺项回原实施者，未闭环项定向复验，原型批准不代最终业务验收。
