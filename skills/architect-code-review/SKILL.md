---
name: architect-code-review
description: 仅供显式诊断与历史审查结果解读：审查实现 diff 的正确性、生命周期、安全、真实消费者与测试强度；现役 build-code 同源审查由 review + simplicity-guard 单包承接。
---

# Architect Code Review

读调用方给的当前 diff、基线、真实入口、完整 AC 与仓库规范，返回独立发现。
本技能只保留显式诊断与历史结果解读；现役 build-code 的同源审查由 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md` 在同一冻结 packet 中一次完成，本技能不再定义或派发已退役的双执行者 Standards/Spec 分栏，也不作活动阶段依赖。
正常 build-code 审查、终末 OCR 与逐 AC 判定归 `workflows/build-code/SKILL.md`，本技能不增轮次、不换执行者。
显式诊断时代码审查本体与简化、文档、prose、过程泄漏四个补充 lens 在同一次审查里读，不各发一次 provider 调用。

## 开工前读什么

| 何时 | 读什么 |
| --- | --- |
| 需要 Fowler baseline 或现役同源审查判据 | `skills/review/SKILL.md` 的「双轴消费与宿主分派」与「Fowler smell baseline」 |
| 改写本方法 | `skills/spec-specify/SKILL.md#技能写作规范（WR001）` |

同版已读内容沿用；打不开就停在依赖它的步骤，把缺件交提供者。

## 审查顺序

1. 先确认当前 diff、基线和真实入口；不要只看单元测试或人工挂载的 fixture。
2. 查正确性、接口两端、状态机、生命周期、并发、取消、资源释放、错误传播、权限与安全边界。
3. 追每个改动的真实 consumer：报重复控制面、无 consumer 的抽象、consumer 专属泄漏、不必要的兼容分支、重复表示和可直接删除的复杂度；优先复用已有路径，没有真实 consumer 的生产代码直接报。
4. 改动触及文档或产品文本才查文档、JSDoc 与接口说明是否和实现一致，注释是否只留非显然约束，错误文本与提示词是否保留完整命题，以及设计会话、PR 流程、审查编排是否漏进用户可见文本；无相关改动就跳过，不另记一条。
5. 查测试是否真走过关键入口、外部状态和失败边界；按改动范围跑最小受影响检查，绿色命令不等于行为证明，也不反射式重跑全量。
6. 只报影响代码交付的发现，给出文件、行号、影响、根因和最小修复。

优先 correctness、lifecycle、security 与 required behavior，其次 consumer fit、可删复杂度和文本质量；有代码锚点且影响交付的排前面。

## 输出契约

真实完成审查后才输出一个 JSON 对象，不带 Markdown 围栏、解释或其它顶层字段：

```json
{ "findings": [...] }
```

`findings: []` 只表示审查完成且没有发现问题；未完成、取消、不可用或不确定时把真实原因交调用者，不写空数组冒充成功，也不发布正式 `code_review` 事实。

每条 finding 用 `severity`、仓库相对 `path`、`issue`、`recommendation`；`path` 不得是绝对路径、URI 或含空段、`.`/`..`。
`severity` 为 `blocking`/`major` 时另带正整数 `line`、`root_cause`、`evidence_kind`（`direct`|`inferred`|`machine`）和 `evidence`。
`path`/`line`/`evidence` 是锚点声明：非 `minor` finding 必须落在所审 diff 的真实源码行上，`evidence` 与该行去掉首尾空白后的完整内容逐字相等，不能摘子串、改写或跨行拼接；解释写进 `issue`、`root_cause`、`recommendation`。
核实不了锚点就不作为 serious finding 提交，向调用者说明未完成原因。
只含 `findings`，不自行加 task/stage/snapshot 身份、receipt、ref 或 hash。

## 结果与处置

把实际 JSON 与覆盖范围交调用者；调用者保留执行者、命令、退出码、输出与错误。
历史结果只读保留并带原范围，不替当前实现下结论；缺旧 receipt 不妨碍检查当前代码。
本技能不生成身份认证、快照许可或阶段完成事实。
修复与处置归主 Agent，每条 finding 只能是 `fixed`、`rejected_invalid`、`accepted_risk` 或 `needs_human`；原始 finding 保留，不把审查失败改写成空 findings，也不靠第二次 review 证明材料完整。

## 历史同源补充记录解读

历史任务中的 `Standards/Spec` 双栏原件只读保留；现役同源审查已由 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md` 单包承接，本技能不再派发或合并双栏。
解读历史原件时核其真实执行者、范围与 `same_source_degraded` 标记：同源补充不计异源 quorum、不替代 OCR、不覆盖 OCR 的 `review_origin`/`review_result_ref`；失败、取消、迟到发现与空 findings 分别按原事实保留。

## 不越界

push 前检查、远端 stacked-PR merge、docs site 同步、翻译、Agent Notes 归档与 UI 录像各归其原技能，只在用户明确要求时另行触发；文档审查归 wh-review；本审查不代行，也不把 push 或 merge 当 review 结论，push、merge 与发布按实际授权独立处理。
迭代这些 lens 时核 catalog 的固定来源、本地偏离与更新，不自动追上游 HEAD；正式 publication 只取当前 workflow 真实执行路径的原结果。

## 来源权威

[catalog](../catalog.yaml#skills.architect-code-review)；本便携小卡非权威，单技能副本缺 catalog 时向来源维护者取登记。
