# 复杂路线

## 方法

### 1. <a id="step-load-context"></a>`load-context` — 需求与来源

主会话核[选择与授权](../../SKILL.md#入口路由)，发现者按[材料与来源](../../references/context.md#materials)交用户原话、八格问题、任务性质、事实、假设、边界、非目标与未决。
UI 按[设计源答复](../../references/context.md#ui-source)交首问证据。
独立研究者按[内部知识复用](../../references/research.md#research-exit)交开局事实，查项目现行规范及适用的历史经验，写哪些假设因此改变。
开工核产品原则和后端、接口、验收、代码改动四域。
可用 `node <安装根>/tools/cli/rule-tables.mjs lookup --domain <域> --root <项目根>` 取对应规则行。
命中给规则锚、改变的动作与核对位置，无适用给关键词、理由与负责人。
后续卡接收规则锚和材料变更影响。

按[需求发现与交接](../../references/requirements.md#requirements-discovery-gate)交同版包、独立分母和覆盖原件。
范围未确认、版本失效、独立性不足或 S1–S8 未解不得进入大纲。

### 2. <a id="step-outline-hypothesis-talk"></a>`outline-hypothesis-talk` — 大纲前问调研

接手者先读同版交接包和分母，主会话在出大纲前让用户选内部、内部加外部或跳过并给理由。
解释范围、代价、为什么、跳过会缺什么，记录谁决定及原答。
档位答复不替调研答复，未答不出大纲。
取得真答后逐块交问题、边界、方向假设与推翻证据。
模糊处比较至少两个有实质差异的角度。
来源列 origin、locator、日期、说话人和情境，缺项记 `provenance unknown` 并建议先补哪条。
不承诺范围或成本，不预读拆包。

### 3. <a id="step-research-and-diverge"></a>`research-and-diverge` — 验证假设

研究者按第二步真实答复围绕大纲未知补查，分别保留内外部原文、实际动作或跳过理由。
按[调研出口](../../references/research.md#research-exit)交有来源的候选、取舍、反证和同一报告，旧改按[影响清单](../../references/research.md#legacy-choice-gate)取答。
跳过新增调研仍须有当前状态依据。
主会话取得逐条意图和用户对同版草图的肯定答复，未获认可不拆包。

### 4. <a id="step-outline-revision-check"></a>`outline-revision-check` — 修订与拆包

先核 `decision-log.md#方案调研与确认` 的当稿认可，旧改原答与清单同版才写范围。
按[第四步接线](../../references/step-reader.md#breakdown)取 `skills/task-breakdown/SKILL.md#breakdown-method`。
拆包者对照研究修大纲，多数假设被推翻先重整，保旧判断和理由。
每包给目标、边界、关系、待解问题，按日志模板写分层、服务活动、主干和最小切片。
需求编号稳定，新项追加，主文只留编号、原文指针和包落点。
完整原文及其类别、最后变化批次、派生项的谁接、落点、怎么验写唯一需求索引。
本任务调研单列，不计交付包。

独立助手取原需、大纲、索引和 `coverage-matrix-5d.md` 做前置四查，覆盖、缺口、粒度、单向无环依赖各一行结论、依据与缺口。
按 `skills/task-breakdown/SKILL.md#breakdown-package` 同报应拆和应并，当场调好顺序。
无人接、无落点、无验收分别给接手人与时间。
核跨任务共享路径和先后写主，缺全文或任一原件不报覆盖完整。
前置四查不代独立质量裁决。

### 5. <a id="step-outline-talk"></a>`outline-talk` — 确认骨架

先检查过早锁定、隐藏前提和更小可逆路径。
假想三个月后具体怎样失败，列五个原因。
逐因说明已有苗头、排除证据、归需求或方案或执行或外部哪一类、叫停信号、谁修及恢复方法。
留自查原件后再展示。

主会话按日志模板确认点展示需求与来源、每包四项、分层、服务活动、主干、最小切片、四查和两份外置原件，UI 带设计源与基准。
只确认当前骨架和顺序，真实原答入库，包划分与范围写同一条目前四项。
打回保留旧答，只修并重展受影响部分。
取消或未答保草稿，不能用最终确认代这次答复。
确认后按[页面条件](../../references/step-update-timing.md#page)更新。

### 6. <a id="step-adversarial-direction-check"></a>`adversarial-direction-check` — 回读自查

执行者回读第五步同次自查与风险，不再跑一遍。
缺失就补做并重核受影响展示，不倒填时点。
骨架确认后依次运行 `node tools/cli/check-decision-log-chain.mjs --file <绝对路径>` 三次。
需求索引、覆盖表和当前日志各一次，各留 warning、exit 与原件。
没声明「需求索引：<ref>」或零扫描如实记缺口。
该组诊断只报告，不代独立方向审。

### 7. <a id="step-direction-advice"></a>`direction-advice` — 独立方向审

方向稿作者按 `skills/wh-review/SKILL.md` 和 `skills/wh-review/contracts/make-decision.md` 提交 `stage=make-decision`、`review_track=direction`。
盲包给 raw_requirement、无 proposed_solution 的 research_context、objective_facts、完整 convergence_outline 和 questions-only 问题，排除答案与所选处置。
逐包判原需能否实现、调用是否接通、验收能否证伪、范围风险依赖是否齐、效果谁在何时凭什么看。
回读真实外源派发、实际 delivery、原发现与限制，本地独立助手不顶替外源。
Kill 建议归用户决定，Recycle 回原模块修，权限与判据缺失不报通过。
外源不可用保检测输出与失败，继续安全工作，不换执行者。

### 8. <a id="step-module-breadth-confirm"></a>`module-breadth-confirm` — 分诊与处置

主会话按内核 R5 回读每条发现的 `fixed`、`rejected_invalid`、`accepted_risk` 或 `needs_human` 处置。
方向审不可用须取得用户带缺口继续的真实答复，未处置或未答不进入逐包收敛。
每包给名称、范围、简单或复杂及理由，只区分补调研和直接收敛，不改已确认顺序。
同批展示真实选档依据、独立可交付验收单元数、是否需用户在场或真实凭证。
历史 `paused` 同批给至少一条可选拆分路线，保留选择或待答。

### 9. <a id="step-module-convergence"></a>`module-convergence` — 逐包收敛

主会话按[派发条件](../../SKILL.md#six-class-dispatch)复用同版草图与拆包原件。
首派前按[全包上下文](../../references/context.md#package-brief)为所有包备齐 `skills/unit-kernel/templates/package-context.md`，显式写 `- stage: make-decision`。
历史复杂路线的 `decision-maker` 与 `build-plan` 已于 2026-12-18 退役，新任务不派这两个单元；只读回放既有复杂任务时，方法原件取 `skills/legacy/2026-12-14-original/skills/decision-maker/` 与 `skills/legacy/2026-12-14-original/workflows/build-plan/`。
自造上下文省字段不能免检，缺宿主拦截证据交独立读者核实际派发。
按[收敛方法](../../references/context.md#design-work)核已有能力与实际接线，按[逐包交付](../../references/convergence.md#package)先收敛细节，再谈可执行验收，交十一格、日志十项、五段与两路审原件。
主会话集中收集真歧义，解答后按包展示人话草稿、记录真实答复。
逐条处置 red/blue 争议、未决与验收分歧。
逐包写回同一条目后六项，按内核 R9 原样贴单元总结卡。
新增或变更按[失效处理](../../references/convergence.md#revision)回原作者。
未收敛不交整体审。

### 10. <a id="step-detail-advice"></a>`detail-advice` — 整体细节审

先按[执行纪律](../../references/step-reader.md#discipline)读实际收敛报告，未收敛或缺证回对应包，补后再核。
作者按 `skills/wh-review/contracts/make-decision.md` 对整份决策一次 `review_track=detail`，单元审不重开。
`approved_direction` 给当前日志 ref 与 sha256，`context_map` 或 `evidence_map` 顶层逐件给条件触发的原件 ref 和 sha256。
审者取完整日志、全部 R/U 原文与适用原件，核实际 delivery manifest、来源和脱敏。
嵌套指针、摘要或目录不算送达，实际理解未证保持未知。

独立判者核跨包接口收供与失败去向、写集唯一写主及先后、一事一值、每包十项与适用镜头。
逐包投影沿用原输入，点名审到哪些包与接口。
UI 另核设计源、对照与反例。
真实 R/U 逐项有落点或明确缺口，OI 逐条有终态。
缺证、值冲突或写集重叠回原写主，发现按 R5 处置，严重风险不修先展示损失并取绑定该风险的真实选择。

### 11. <a id="step-grill-with-docs"></a>`grill-with-docs` — 质询剩余取舍

主会话以细节决定和计划骨架按 `skills/grill-with-docs/SKILL.md` 执行五类覆盖与四退出检查。
只续办整体审后仍未定的词义、边界与难逆取舍，不重问已完成的同包讨论。
在途旧任务保原有未尽义务。
保最小内存 grill_summary，日志只收 decision_updates、词表写入读回或有源不变理由，ADR 三项均成立才交原负责人记录。
冲突保原问题，质询不代审查。

### 12. <a id="step-write-decision-draft"></a>`write-decision-draft` — 决策草稿

材料作者先按[收敛原件](../../references/convergence.md#package)重读每包五件，错批错版退回方向作者。
读完原话全文，逐 R/U 对照决定、来源、真实状态、风险、延期负责人及唯一覆盖表。
答复指代不明回原行，排除保真实理由与去向。
讲清整体结果，列跨包写主、依赖、重叠和统一口径。
按[第六步三次单文件调用](#step-adversarial-direction-check)保存第二时点三份 warning 和 exit，回读首轮，历史缺件不得补证旧时点。
UI 引同一设计基准。

### 13. <a id="step-stage-end-spec-analyze"></a>`stage-end-spec-analyze` — 确认前核对

独立读者按 `skills/spec-analyze/SKILL.md` 读最终草稿、真实问答全文、审查处置、Grill 与领域变更。
逐原话核真实效果与意图链，交成立、部分成立或不成立。
从需求索引首节逐行交 A 表，核原文 ref、sha256、答复位置、包、决定、AC 与缺口负责人。
原 14 行口径不截断原文。
按 `node skills/spec-plan/scripts/build-decision-baseline.mjs --decision-log <当前日志>` 对回原始需求行。

分别跑 `node tools/cli/run-checks.mjs --task-path <任务根>` 和 `node tools/cli/run-checks.mjs --material-root <材料根> --stage=make-decision`。
原样列 missing_steps 和未留痕状态，未齐记 incomplete。
本阶段未产规格或 Phase 属正常。
材料矛盾先修，涉及方向、范围或验收变化交最终确认。

### 14. <a id="step-approve-decision"></a>`approve-decision` — 真实最终确认

主会话按原模板展示最终方向、范围、非目标、风险、延期、验收、发现处置、已答与未覆盖及核对缺口。
带第八步的单元数、在场与凭证需求、选档原件及适用的 paused 拆分路线。
执行策略写任务形状、S/M/L 数据、最长测试、外部输入、测试选择、事件等待、检查点、并行面与原件，取真实答复。
按原话语气区分许可、建议和要求，UI 引同一基准。
用 `confirm --action=decision` 绑定真实 reply 和 materialRefs。
缺项、拒绝或未答保持草稿，旧答与审查都不代本次确认。

### 15. <a id="step-closeout"></a>`closeout` — 反思与交接

主会话回读实际确认、核对与词表依据。
发布前按[阶段事实与交接](../../references/step-reader.md#finish)经 task-store 写本阶段 `facts.jsonl` 行及每步 `completion_evidence` 的实际引用。
交接「关键事实与数据状态」带「交付事实已写」指针，缺项回本阶段写主。
报告不可变交接绝对路径、未完项和下一步。
本步不写规格或 Phase，不实施、不提交、不发 PR、不合并或清理。
历史 build-plan 已退役；后续实施按当前规格与 Phase 交 build-code 或 make-decision 受托共享稿编写者续写，由用户决定。
