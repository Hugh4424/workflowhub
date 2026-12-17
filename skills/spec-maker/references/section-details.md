# 交接、材料与恢复

<a id="routes"></a>

## 小改动逐卡交接

第 6 步写 Phase，第 7 步审本包，第 10 步连同原件、索引行和聊天方案卡一起交主会话。
主会话按 `workflows/make-decision/flows/small/SKILL.md` 第 5 步核共享规格并合入索引行，材料门通过后才展示。
用户确认该卡后，主会话立即派 run-phase 实施，设计流可继续下一张卡，未确认的卡不开工。

<a id="unit-material"></a>

## 材料被拒

按 `skills/wh-review/contracts/phase.md`（spec-maker 单元分支）与历史兼容件 `skills/wh-review/contracts/spec-maker.md` 的「材料形状」修正原请求。
`materials` 顶层另交 `intent_translation`、`source_refs`、`context_packet`、`principle_source` 与 `principle_check`。
`review_instructions` 和 `principle_text` 由入口生成。
顶层传 `spec`、`phase_authorities`、`phase_index` 或 `decision_log` 会触及 `MATERIAL_FORBIDDEN`。
旧完整计划只作历史兼容，混用两种形状会触及 `MATERIAL_INCOMPLETE`。
超过 300 KiB（307200 字节）内联阈值的正文由入口自动写入有序分片，单文件不超过 `BULK_CARRIER_LIMIT_BYTES`（4 MiB），原路径留分片索引指针，不截断、不换审查身份。

<a id="template-rows"></a>

## 使用其他文件名

默认编号布局为 `<证据根><P#>/<inst>/<两位序号>-<产物名>.md`。
序号按产物从上到下编，合并产出时与步骤号可以不同。
自定义命名只在布局声明中对应每步真实路径，不必另存一套模板名副本。

<a id="recovery-branches"></a>

## 索引坏行与 Phase 保存失败

索引坏行保原错误与旧路径，只修本包草案，共享索引交主会话恢复，不整份 checkout。
Phase 保存失败时，保留已写草稿与真实错误，由同一实例从缺失处续写。

<a id="review-reuse"></a>

## 续跑已有审查原件

按 `origin` 打开本轮派发说明，核实对象、单元身份、执行者与实际审查材料。
同一对象已有合规调用就接回同一次原件，正文有变只核受影响面。
修复与复验另追加引用，保留原报告，不重开常规审查周期。
