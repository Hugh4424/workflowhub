---
name: frontend-testing
description: build-code 确认 UI 改动或浏览器可见面后执行前端测试与页面审计；build-plan 不调用本技能。
---

# Frontend Testing

读者是 build-code 的 UI 执行者与它自派的独立测试者。
build-code 按真实 changed files 确认 frontend/UI 后适用；任务声明 UI 交付但改动面不确定时按适用处理，并按[页面审计判据](references/page-audit.md)逐项审计，结构合法不代表页面通过。
纯后端、纯文档或已证实无前端消费者记非 UI 跳过；组件快照与单测替身不冒完整用户流程或页面验收。

按触发的行取用；打不开就停依赖步骤，写明缺件与恢复条件。

| 什么时候用 | 方法与判据 |
| --- | --- |
| 页面审计、四态与报告 | [页面审计判据](references/page-audit.md)、[形状校验器](scripts/check-page-audit.mjs) |
| 浏览器验收、隔离与清理 | `skills/isolated-browser-qa/SKILL.md` |
| 断言、替身与执行事实 | `skills/backend-testing/SKILL.md#行为测试与证伪` |

## UI 交付合同

每个 UI phase/task 交 Component Quality Map（判据归 `skills/frontend-component-quality/SKILL.md#component-quality-map`）。
测试面覆盖[必测门](references/page-audit.md#必测门)的状态与键盘/a11y、文案及后端契约。
无可执行 route 写 `N/A — reason`，blocked/unknown 不写成 not_applicable。
重复组件、CSS 泄漏、global override、`!important` 由 `check-frontend-component-quality.mjs` 报；无 real consumer 的删除、extract-shared 的两个消费者、state owner 由人判。
保 failure reason 与截图数量；失败、blocked、unknown 是事实，不是推进 gate。

## build-code 实际消费

浏览器可见面经 `skills/isolated-browser-qa/SKILL.md` 调用一次，路线按 changed files 选一次，失败事实按该技能保原样、不换默认值改绿；fixture-only 只覆盖组件。
执行事实分未触发、触发未执行、已执行；声明或解析不算执行。

## 交回时说什么

按判据交审计报告原件与子证据原件，八维逐项四态，未测写理由与恢复条件。
UI 任务另交组件复用与沉淀结论与七项界面判定字段，缺一项证据即未通过；实现者不自签，独立复验只复原 finding 与受影响面。
写作读 `skills/spec-specify/SKILL.md`（WR001）；来源登记见 `../catalog.yaml#skills.frontend-testing`，正文非权威，上游许可适用性 unknown 见登记；搬运带齐上表原件。
