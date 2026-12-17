# Make Decision Detail 审查合同

provider 只读取本次 bundle，不能访问真实仓库、Git、一般 shell、网络或宿主路径。只有实际 host transport 已证明原生硬包根、工具及环境边界的 Codex，可用 cat、sed、rg 等只读文件查看命令读取该 packet 内声明的路径。这不是一般 shell 许可：仍禁止写入、Git、网络、父目录、宿主材料、Agent/subagent 和 wait/poll。原生权限的 minimal runtime 例外只用于工具运行，不属于审查材料。detail 每 provider 每轮一次，不重复配对；direction 的 paired fact 与每 role 一次请求见 `contracts/make-decision-direction.md`。pair_id 是普通事实标识，不认证快照或材料许可。本轨不循环取得空 findings；保留实际 provider/transport 来源，不把内部原生会话谎称为旧 broker 执行。

**判断目标**：异源 provider 只找影响交付质量的问题和改进——意图兑现、接线、验收可判、范围、风险与更简做法。文档对不对、字段名、编号、计数、格式与索引齐整由既有脚本与合同测试抓，不写成 finding。

## detail：核对完整方案与真实回答

`approved_direction` 是完整当前 decision-log。`draft_spec_or_acceptance` 可选；提供时是基于已确认方向的待审规格或验收草案，保留原始需求、真实用户回答与取舍来源；不能用 direction questions-only、旧审查摘要或虚构回答替代。

读取原始需求、完整当前 approved_direction（decision-log 与 grill 判断）、待审规格或验收草案。核对问题/成功标准与调研、方向/范围/取舍与风险、盲审发现/假设与剩余风险是否有真实内容；关键决定须说明来源、事实与约束、理由、后果、被拒方案及未决项。真实回答、分组确认与风险接收不能被摘要、direction questions-only 或空 findings 代替。

当前 decision-log 与 supplied approved_direction 不一致时明确诊断，不默换摘要或旧结果；不要求额外 material revision/hash receipt。可选 context/evidence maps 只辅助定位直接片段，未提供说明限制，不补造依据。detail 的同一 packet 包含 simplicity-guard 与 plan-eng-review 只读 lens：前者关注优先删除、直接复用或最小改造、范围膨胀、重复能力和无故障依据的长期抽象；后者按每个工作包回答 Check 1、6、7、9(c)(g)。direction 不提前使用依赖候选方案的 lens。

detail 轨的 `requirement_index` 与 `per_package_projection` 是可选键：**提供了**就按下列段核对并在结论里引用；**没提供**就把「未提供」写进 evidence 的覆盖限制，说明因此哪几条无法核对。提供了却缺条目的，既是覆盖限制、也是一条点名条目的 finding——但都不改判整份材料「未交审」。不得用推断补齐：

- `requirement_index`：逐条给出被承接需求的编号、原始需求原文的可回读 ref 与 sha256、用户答复原文与位置（文件与行号，或消息标识）。缺任一条，就在覆盖限制里点名缺哪一条并给一条 finding；只影响该条，不据此判「大致覆盖」合格。
- `per_package_projection`：每个工作包一行五行 `{scope, plan, acceptance, risk, source_ref}`——该包范围、方案、验收、风险与可核来源。缺行的包按「覆盖限制＋点名该包的 finding」记；只有该包必填材料本身缺失，才轮到「未交审」这个判断。`per_package_projection` 与 `context_map.proposal_projection` 是同一投影的两种承载位置，提供任一即视为该包已投影；两处都提供时必须一致，不一致按材料不完整记 finding。

两键都未提供时，把「未提供 requirement_index／per_package_projection」写进 evidence 的覆盖限制并说明因此无法核对需求落点与逐包方案；未提供不等于已核对，也不得据此推断。

按五问逐包给结论，按仔细检查设计的深度读，不按文件、编号或格式齐备判：① 方案成立吗——选定做法能不能兑现承接的需求，放弃的替代与代价是否交代；② 验收可判吗——AC 编号、通过／失败信号与反例是否齐备，独立观察者能否据此判真伪；③ 范围越界吗——是否覆盖未确认范围、漏掉承接需求或自带未经确认的新能力；④ 风险覆盖吗——失败后果、恢复回退、外部依赖与未解项是否交代；⑤ 效果谁看——写清谁观察、何时、用什么证据，用户实际看见什么；只有形式合同或退出码不算效果。答不出或答“无法判断”就是 finding，issue 写第几问、缺哪份证据、该谁补；五问都不成问题时不写 finding，把比对范围写进 evidence。格式、编号、索引、字段齐备由既有脚本核对，不计入本轨 finding。`context_map.proposal_projection` 缺条目、或整份没提供，一律写进 evidence 的覆盖限制并点名受影响的工作包；只有必填材料缺失才判 detail 本步不得记完成。

**设计审查镜头（仅 UI 包）**：detail 审查在五问之外加一个镜头，核对 UI 需求是否收敛、设计源是否确认、验收是否可判；缺设计源、缺对照项或缺反例都具名报出，写清第几包、缺哪份证据、该谁补。非 UI 包不加镜头。

<a id="business-document-boundary"></a>

## 业务文件审与 detail 怎样分开？

本阶段有两条审查路：detail 审与业务文件审。对象不同，材料、身份与结论都不同，不能互相冒名。
四条与五条判据、身份、处置与原件落点只在
`workflows/make-decision/SKILL.md#business-document-review`，本节只写对象边界与落点。

- **detail 路**：读完整当前 decision-log 与真实用户回答；可选草案只作补充，装得下不等于草案里的文件已被读过，
  也不等于取得文件审身份。带真实 `materials.unit=spec-maker` 的 detail 审本包规格增量（`unit_material={spec_increment, convergence_card, intent_translation, route}`），
  按单元身份路由 `wh_review.stages.spec-maker`；普通 stage 日志的 detail 路由 `wh_review.stages.detail`，两者对象与合同不互相顶替。首问与五问仍按本文件上方执行。
- **业务文件审路**：本包审读本次规格增量、本次 Phase 全文与 index 本包行；全套审读完整规格、index 全文与全部 Phase 全文。
  两层的对象、身份、判据与处置的准据都在根节 `business-document-review`，本节不复写第二份；其它位置复述身份条件时须与根节逐字一致，不一致按根节。
  规划侧的 prd、全部 task 与唯一附录B 对象行由规划侧方法在同一小节补，判据仍指根节。
- **结论不能互替**：detail 的绿报告不能当文件审已读全文，业务文件审的结论也不能替 detail 答复；
  两路同批可发，但原件、结论与处置各一份；合成一份报告即两路都没成立。

可读边界：可选草案槽按逻辑对象判，不按物理文件数判合法性；不现存的字段名不能借缺 key 造出来。
顶层 ref 只解析一个完整原值，嵌套 ref 不递归，不能冒正文已送达；可选映射只辅助片段定位，
不暗改成上游全文包。spec-maker 整包已有合法载体，本阶段只消费，不重复登记或重发同 scope。
其它整体对象没有合法完整载体时，交原合同维护者补 producer、consumer 与投递，保该面未覆盖；
不从局部已注册推所有整体入口或未来业务已经实现。

共用十二问、第一句判意图兑现与五项通用标准只读 `skills/wh-review/references/questions-and-faces.md`；本文件只写本面差异。

## 输出与真实边界

使用 provider-protocol 的一个 findings JSON，保留实际严重证据、锚点、provider/role 来源和分歧。可选索引或可选投影缺条目、或整份未提供，一律写进 evidence 的覆盖限制并点名受影响范围；它们不构成「未交审」，也不单独决定本步能否记完成——本步只由必填材料与真实结论决定。没有可信终态、坏 JSON、路径/协议错误、超时、取消等保留 unavailable/incomplete，不能改成无问题或通过。空 findings 不证明 checked_no_gap、逐条问题覆盖、阶段完成或用户批准。

每个 finding 有具体处置和理由；accepted_risk 需要具体风险与真实用户回复，未答仍等待，不把既有实施授权当风险接收。确认前准备可审稿与一致性分析；阶段末 spec-analyze 先核决策草稿，缺口和处置交最终确认；既有人类确认是决定的最后一步，决定真实变化才重新展示选择。审查、附件 checksum、普通日期编号和历史报告均不成为继续工作的许可，也不替代真实交互。
