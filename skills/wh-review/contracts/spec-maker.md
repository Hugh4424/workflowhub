# Spec Maker 审查合同

**历史兼容说明**：本文件只作历史兼容，不作 spec-maker 规格审的主合同；主合同是 `contracts/phase.md` 的 spec-maker 单元分支。四键材料形状（`spec_increment`／`convergence_card`／`intent_translation`／`route`）与本文五条判法保留为历史口径，不被新请求引用。

审查当前提交的材料。provider 只读取 bundle，不访问真实仓库、Git、一般 shell、网络或宿主路径；只有实际 host transport 已证明原生硬包根、工具及环境边界的执行器，可用只读文件查看命令读取该 packet 内声明的路径。这不构成一般 shell 许可：仍禁止写入、Git、网络、父目录、宿主材料与子代理。

本文件是 `unit=spec-maker` 四键材料形状与判法清单的**历史兼容参考**，不是当前审查的自有合同；当前审查身份、stage 配置、送审时点与判据主合同均归 `contracts/phase.md` 的 spec-maker 单元分支。
作者产物就绪先执行 `skills/wh-review/references/dispatch-and-records.md#author-review-dispatch`，身份与 stage 配置按该处与 `contracts/phase.md` 映射。

## 审的是哪一件

- **当前审查身份与时点**：以 `contracts/phase.md` 的 spec-maker 单元分支为准；普通与小改动路线都在 spec-maker 第 7 步、本包设计与 Phase 全文就绪后送审。
- **本文保留的范围**：只保留四键材料形状（下表）与五条判法清单作历史兼容参考；实现代码、运行结果与用户确认仍不在本面。
- **一次审整包增量**：同源一份与外源一份读同一版材料，互不看对方发现；不把已完包的历史 Phase 再度塞进本面。

## 材料形状

`materials.unit = spec-maker`，`unit_material` 是下列对象（字段名逐字）：

| 键 | 内容 | 为什么需要 |
| --- | --- | --- |
| `spec_increment` | 本包规格增量全文（FR、AC、Appendix A 增量） | 判需求解释与验收是否可判 |
| `convergence_card` | 完整十一格卡全文 | 判方案、边界、风险与白话复述是否成形 |
| `intent_translation` | R9/R10 等需求的意图翻译 | 判增量是否真的兑现原话 |
| `route` | 本包走的路线（普通／小改动）与派发事实 | 判归属判据是否按路线执行 |

顶层另交 `intent_translation`、`source_refs`、`context_packet`、`principle_source`、`principle_check` 与入口生成的 `review_instructions`；`principle_text` 由入口按 `principle_source` 切片生成，派发者填它按 `MATERIAL_FORBIDDEN` 拒。
顶层 `spec`、`phase_authorities`、`phase_index`、`decision_log` 属 forbidden：本面不再用整份计划的载体。

**旧形状兼容**：历史请求若仍用 `{spec, phase_authorities, phase_index}`（`contracts/phase.md` 的整体计划分支），入口继续放行并如实标为旧形状；新请求一律用上表四键。两种形状不混用，同一请求里出现两套键即按 `MATERIAL_INCOMPLETE` 拒。
超过 300 KiB 内联阈值的正文由入口自动写入有序附件分片，单文件 4 MiB 上限按分片保证，不截正文、不换身份。

## 判什么（复用共用十二问，不复制）

逐条沿 `skills/wh-review/SKILL.md` 的共用十二问给结论；本面只在四问上给可判形态，不另立第二套问句（下面第 5 条不是第五问，是第 4 问的落点）：

1. **意图兑现吗（第 1 问）**：指到规格增量里产生该用户结果的那条 FR/AC 与它的落地位置；只写「已覆盖」指不出产生步骤按未答记。
2. **验收可判吗（第 5 问）**：每条 AC 有通过、失败、至少一个反例与证据路径；给一条「测试会绿、承诺却失败」的反例。
3. **范围越界吗（第 4、10、12 问）**：写明不做什么与交给谁；对不上产品原则、规范或边界时给编号或路径；只写「符合规范」不给核对对象按未答记。
4. **下游能首改吗（第 8、9、11 问）**：只读规格增量的人能指出先改哪个文件、先跑哪条命令、缺件停在哪；给出未定项、定它的人与最晚时点。
5. **新功能四样与执行时点（第 4 问的落点：第 8、9、11 问）**：复杂新功能的规格增量必须让下一个读者指出「每个承载新功能的模块，四样分别指到哪个锚与符号，规则在哪个副作用之前生效」——四样是业务规则／调用入口／执行步骤／唯一合同，锚只认 `specs/modules/<模块>.md#<节>` 或未标准化模块的 `AGENTS.md#核心模块`＋`旧改入口：T005`，调用入口行必须有 `执行时点：<次序>；before(<副作用>)`。可判形态：抽一个模块块问「删掉哪一行会让材料检查非零、红在哪条断言」，答不出就按未答记；给一条会红的反例（删「唯一合同」行、或把 `before` 改成 `after`）。只判这四样指没指到、时点在不在，不判模块文档内容对错、不判真实调用次序（后者归模块 owner 与 P1 代码 oracle）。同一落点再问拆并卡：每个模块块先按 `skills/module-split/SKILL.md#split-method` 出拆并卡，缺卡不写规格增量；删掉「运行边界」这一格时 `node skills/module-split/scripts/check-split-card.mjs` 应报 `NO_RUN_BOUNDARY`，依据只写文件数或目录数应报 `FILE_COUNT_ONLY`；答不出就按未答记。

映射表是硬判据：`convergence_card` 必须把 11 格逐格落到 FR/AC；少一行、某格无 FR/AC、或只写格名，各记一条 finding。

## 结果与处置

只输出 provider-protocol 的一个 findings JSON。每条 finding 给五项：锚点 `path`/`line`；问题 `issue`；依据 `root_cause`/`evidence`（引需求或规格原文）；替代方案 `recommendation`；覆盖范围也写 `evidence`，说明审到哪里、哪里未查及原因。空 findings 合法，不等于通过。

结论必须有非空 `provider_results`（每条含 `provider`、`status`、身份或等价项）、逐路状态与覆盖字段（`material_coverage` 或同义覆盖）。至少一路返回语义结果；异源不可用记 `unavailable` 与 owner、恢复条件，不写「跳过」，**不记 pass**。同族来源只记 `same_source_degraded`，不冒异源。

所有真实 finding 都要有 `fixed`、`rejected_invalid`、`accepted_risk` 或 `needs_human` 处置及理由；`accepted_risk` 只认绑定该条发现的真实用户答复。审查是质量事实，不替代用户确认，也不写 `verdict` 以外的通过结论。

## 与相邻合同的分界

- `contracts/phase.md`：当前 spec-maker 单元分支的主合同，同时承载 build-plan 整体计划分支；当前审查的身份、时点与判据以它为准。
- `contracts/unit-card.md`：单张单元卡；本面审的是「规格增量 + 十一格卡 + 意图」一组，不是一张卡。
- `contracts/unit-section.md`：任务节；本面不收。
- 共用十二问、第一句判意图兑现与五项通用标准只读 `skills/wh-review/references/questions-and-faces.md`；本文件只写本面差异。
