# Make Decision Direction 审查合同

provider 只读取本次 bundle，不能访问真实仓库、Git、一般 shell、网络或宿主路径。只有实际 host transport 已证明原生硬包根、工具及环境边界的 Codex，可用 cat、sed、rg 等只读文件查看命令读取该 packet 内声明的路径。这不是一般 shell 许可：仍禁止写入、Git、网络、父目录、宿主材料、Agent/subagent 和 wait/poll。原生权限的 minimal runtime 例外只用于工具运行，不属于审查材料。direction 保留 red/blue paired fact、provider × role 来源，每 role 一次公共 wh-review 请求；detail 的配对与轮次见 `contracts/make-decision-detail.md`。pair_id 是普通事实标识，不认证快照或材料许可。本轨不循环取得空 findings；保留实际 provider/transport 来源，不把内部原生会话谎称为旧 broker 执行。

**判断目标**：异源 provider 只找影响交付质量的问题和改进——意图兑现、接线、验收可判、范围、风险与更简做法。文档对不对、字段名、编号、计数、格式与索引齐整由既有脚本与合同测试抓，不写成 finding。

## direction：先重建，再揭示，再挑战

direction 轨输入由 `skills/wh-review/scripts/review-materials.mjs` 的 `validateDirectionReviewInput` 校验，并在 `buildReviewMaterials` 创建 packet 前调用。方向包是大纲本身，不是问题清单，逐键必含：

- `raw_requirement`：原始需求原文（PRD 卡原文或用户原话），不是摘要。
- `research_context`：调研结论与来源，每条带来源路径或 ID，并写清「已知／未知／冲突」；不得含 proposed_solution。
- `objective_facts`：环境、约束与既有事实。
- `convergence_outline`：具体大纲——包划分、包间依赖与顺序、每包范围边界、每包验收草案或缺口、风险与失败后果、未解项、较小可逆选项。
- `current_selection`：已确认方向、范围与非目标。
- `alternatives`＋`selection_rationale`：被否候选与否决理由。
- `key_assumptions`：会推翻当前方向的假设。

同一请求带被审大纲的可回读 ref＋sha256。这四份揭示材料在 reveal 前不交付，但缺失它们不是“可选的简化”，而是请求不完整：公共审查入口直接失败并报“方向审查缺少揭示材料，challenge 无法执行”，不静默降级成盲审或省略 reveal。缺失或为空的必填材料、同轨非法 key 明确抛错；此轨不比较 decision-log 字节。detail 与 build-plan 的公开审查入口（`runSimpleReview`）在建包前执行同一拦截：任一 required 键缺失或为空、或调用方键全部不在本轨 allowlist 时，入口报 MATERIAL_INCOMPLETE 并列缺失键与 legal keys。只有直接调用裸建包入口 `buildReviewMaterials` 时，缺料才只写进 `review-instructions.md` 的 “Supplied material is incomplete”；那行只是包内事实，不得据此派发、记 available 或进入 finding 处置。审查记录若 `material_coverage.read` 为空且 `undetermined` 覆盖全部材料，不得记 available，记 unavailable 并写缺键。

规划方向审记录必须带 `request.subject.planning_binding`：确认 ref、确认文件 sha256、大纲 ref 与大纲 sha256；版本不符即具名拒绝且不派 provider，记录里两个摘要须与确认原件、被审大纲字节相等。

每个请求保留 broker-owned direction-review.v1 内部顺序：reconstruct 只读原始需求、客观事实、硬约束、非目标、问题与未知；到 reveal 才读骨架级选择（方向、范围、非目标与已确认骨架）、备选方案、理由和独立重建；当前选择不含逐模块方案结论、字段级取舍或实现细节；challenge 检查选择、失败后果及更小可逆路径。不能用第二次 public request 假装同一请求中的 reveal 边界。安全原生 transport 也由现客户端在同一次请求内真实分段：重建包不交付已定材料，只有收到有效重建才创建揭示包，之后才创建挑战包。内部会话、取消、失败与 stdout/stderr 如实保留；不新增会话推进许可或持久进度对象。

方向包提供真实未决问题及来源，也提供被审大纲的骨架本身，不能漏关键问题或用大概结论冒充覆盖。

方向材料缺上述任一必含键，建包前抛 MATERIAL_INCOMPLETE 并列缺键；不得以「材料已给」记 available。键级缺失（含 `research_context`）由 `validateDirectionReviewInput` 与调用方预检在代码中拦截。段级必含段当前是文本约束，代码拦截待批：某份材料内部缺必含段时，审查者写 finding 与覆盖限制，主会话补件后重派，不得据此记 available。reconstruct 阶段不交付 OI 答案、方案结论、确认回复、decision log、detail 结果、spec、plan、代码或测试；答案与选择只能在 reveal 后可见。不要伪造未知问题的回答，也不要求 outline 版本/hash 成为继续工作或问题身份的许可。方向包须带被审大纲的可回读 ref＋sha256，说明审了哪版；这是材料身份，不是继续工作、问题身份或阶段许可。包内缺当前选择、备选或否决理由任一项时，本步不得记完成；包内缺方向或骨架是本步输入未备，不是已审发现。方向包接受人守：是否漏关键问题、骨架是否可读由主会话与用户人工核对，不设机器 producer 或校验器。

方向审查四问（逐包回答，不是判原始需求有没有意义，也不是另给一个更粗的大纲）：① 这张大纲实现之后，能不能保证原始需求被正确实现——每条需求在大纲里有没有落点、落点能不能兑现承诺；② 所有功能是否都有接线——谁调用谁、上游输出是否被下游真读，是否有产出无人消费或消费方拿不到输入；③ 所有验收标准是否合理、可判、能证伪——通过和不通过能否被独立观察，反例是什么；④ 范围、风险、依赖是否覆盖——越界、漏项、未解依赖、失败后果与回退有没有交代。答不出或答“无法判断”就是 finding，写第几问、缺哪份证据、该谁补；四问都不成问题时不写 finding，把比对范围（审了哪些包、依赖与验收）写进 evidence。

## 方向判定（direction 的差异与空拒绝）

reconstruct 之后、challenge 之前，逐包写三句：我会怎么做、你选了什么、差在哪。
三句写在 reveal 后返回的 `revealed_choice`（每包一条）上，不另存第二张表。
差异只有在缺证据或存在交付风险时才是 finding；等价替代或仅措辞不同可不写 finding，但实质交付风险（如破坏旧数据兼容）不因理由写得清而豁免。

四镜头（安全、兼容、性能、成本）各给三态之一：通过（有证据支持）、finding（缺证据或存在交付风险）、可推迟（写推迟理由、owner 与最迟承接点；可推迟不算通过，也不阻断本步）。
方向审第⑤问（效果谁看）随四问一并回答：写谁观察、何时观察、用什么证据、用户实际看见什么；只查格式、合同或退出码不算效果。

键级异常与审查发现的通道不同：

- 建包前 `alternatives` 等必填键缺失或为空，由入口抛 `MATERIAL_INCOMPLETE` 并拦下，不建包。
- reveal 之后审查者只能回 findings。拒绝表为空或无物可质询时，写 finding（第几问、缺哪份证据、谁补）＋ evidence 覆盖限制，整轮记 unavailable/incomplete；不得在 reveal 后写 `MATERIAL_INCOMPLETE`，也不得记 available/checked_no_gap。空 findings 不证明无物可质询。
- reveal 前由调用方或宿主把 `rejected-candidates.md` 条目写入包内 `alternatives`（或等价包内字段）；台账为空时在包内显式标注为空。审查者只按包内内容判断，包内没有条目也没有标注时按缺料记 finding＋覆盖限制。

共用十二问、第一句判意图兑现与五项通用标准只读 `skills/wh-review/references/questions-and-faces.md`；本文件只写本面差异。

## 输出与真实边界

使用 provider-protocol 的一个 findings JSON，保留实际严重证据、锚点、provider/role 来源和分歧。可选索引或可选投影缺条目、或整份未提供，一律写进 evidence 的覆盖限制并点名受影响范围；它们不构成「未交审」，也不单独决定本步能否记完成——本步只由必填材料与真实结论决定。没有可信终态、坏 JSON、路径/协议错误、超时、取消等保留 unavailable/incomplete，不能改成无问题或通过。空 findings 不证明 checked_no_gap、逐条问题覆盖、阶段完成或用户批准。

每个 finding 有具体处置和理由；accepted_risk 需要具体风险与真实用户回复，未答仍等待，不把既有实施授权当风险接收。确认前准备可审稿与一致性分析；阶段末 spec-analyze 先核决策草稿，缺口和处置交最终确认；既有人类确认是决定的最后一步，决定真实变化才重新展示选择。审查、附件 checksum、普通日期编号和历史报告均不成为继续工作的许可，也不替代真实交互。
