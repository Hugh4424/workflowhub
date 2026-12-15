# 需求发现

## <a id="requirements-discovery-gate"></a>需求发现与交接

在根步骤表挂载的出口完成以下八项。
交接包、独立分母与覆盖核对用外置任务根，正文在当前日志「需求发现与交接」节引用。
发现者与独立分母记录者各从原始来源取证，互不读对方结论。
核对者按同版来源一次比完，拆包前重新确认身份与输入未变，只重查变化面。
本节不要求提前打开拆包方法，缺项或停点未解不进入下一步。

发现者先读项目 `specs/Principles/README.md`，机制和验收优先看 P-002 与 P-004。
无法取得记「无原则可查」及维护者。
来源核对与交接由对应角色按下方各自小节完成，不把对方产物当独立输入。

### 八个动作

| # | 动作 | 谁做 | 输出（路径） | 失败退回 |
| --- | --- | --- | --- | --- |
| 1 | 来源清单 | make-decision 发现者 | 交接包 §1 来源表：`SRC-<根>-<NNN>`、路径、类别、sha256、目录清单摘要、适用/不适用 | 缺一类适用来源或读不到：停在本动作，写缺口与 owner，不进入调研 |
| 2 | 内外部调研 | 独立调研子代理 | `quality/evidence/research/<task>-requirements-research.md`：逐条结论、来源 ID、适用条件、被排除结论与理由 | 不可用：记 `unavailable`＋owner＋影响。结论降级为假设并写推翻条件，不空白 |
| 3 | 歧义登记与可查先查 | 发现者 | 交接包 §5 歧义表：Q1 等编号、问题、谁能答、已查命令与读数、状态 | 能查未查：退回本动作补查。只有用户能答：转动作 4，不自答 |
| 4 | 只问用户能答的 | 主会话（talk-with-zhipeng） | `quality/evidence/decision-log-refs/talk/<task>-requirements.md` 的 U 答复、原 ref 与 sha256 | 未答：保持待答，停依赖该答复的路径，不补假设 |
| 5 | 用户确认真实范围 | 用户 | 交接包 §3 的范围答复与 `quality/evidence/decision-log-refs/talk/<task>-requirements.md` 的 `S-` 条目、ref 与 sha256 | 未确认：交接包保持 draft，不交拆包 |
| 6 | 交接包草案 | 发现者（不是分母记录者） | `quality/evidence/requirements/<task>-requirements-handoff.md`（正文 ≤200 行，`status: draft/active/voided`） | 八类内容缺任一类或超预算：不转 active，停在闸 |
| 7 | 独立分母 | 独立分母记录者（未写包、不读包结论） | `quality/evidence/requirements/<task>-denominator.md`：独立枚举的来源/意图集合、内容类锚点、同版摘要 | 不可用或与包同源：记 `unavailable`＋owner。拆包第 0 条一律不开工，登记不是放行 |
| 8 | 比对与覆盖 | 独立覆盖核对者 | `quality/evidence/requirements/<task>-coverage-check.md`：双输入路径与 sha256、差集、S1–S8 结论 | 命中任一 S 项：停并点名，退回动作 1/4/5/6/7 对应 owner |

### 来源清单十类与枚举根

每类写「适用/不适用＋理由＋一条可打开的证据」。
只有「适用但缺失或不可读」才停在本动作。
标不适用却缺理由、理由不可核或没有一条可打开证据的类，按 S8 停（内容类无有效依据），退回本动作补齐，整表只写「全部不适用」不当作来源清单。
首次任务没有上一轮根因账时写不适用，不停。
十类：全部用户原话、两份复盘报告、PRD、任务卡、旧决策与确认件、前置任务交付、代码与规范、知识图、外部调研、上一轮根因账/缺口交接件。
枚举根：`quality/evidence/raw-requirements/`、`quality/evidence/decision-log-refs/`、`quality/evidence/breakdown/`、`quality/evidence/research/`、`quality/evidence/requirements/`、`specs/archive/<前序任务>/`、工作树 `specs/<task>/`、代码与规范固定清单（`specs/backend/architecture.md`、`specs/api/contract.md`、`AGENTS.md`、`GLOSSARY.md`）、`graphify-out/graph.json`。
不存在的根写不适用与理由。
每个存在的根记 `find <根> -type f | sort | shasum -a 256` 的摘要。
枚举时排除本次新产的三份文件（`<task>-requirements-handoff.md`、`<task>-denominator.md`、`<task>-coverage-check.md`），不把输出当来源、不形成自指。

### 五个检查点与预算

五个检查点：来源清单、调研、歧义、用户答复与范围、交接包与分母。
每个检查点写状态、已用分钟、本段用户问答轮次、外部调用次数、图查询次数与放行/停手结论。
记录位置是 decision-log 里节标题逐字写 `需求发现与交接` 的那一节（检查器按标题等于锚点或以锚点加标点开头匹配。
照抄本节标题「需求发现与交接闸…」会判未留痕）。
复杂与规划：120 分钟、3 轮用户问答、12 次外部调用、3 次图查询。
普通：90 分钟、3 轮、8 次、2 次。
小改动（轻档）：30 分钟、1 轮、0 次外部、1 次图查询。
计时起点是闸的第一个动作。
外部调用按每次检索或抓取计，图查询按每条查询命令计，轮次按每个用户问答批次计。
超预算是停手报告点：交接包不转 active，列未知、影响、owner，交用户书面决定继续或调范围。
`budget_exception_ref` 记该决定，动作 6 核当前获批预算后才继续。
不静默通过，也不靠删内容换预算。
程序判定依据见 `src/requirements-gate/domain/`。
`budget_exception_ref` 必须是任务根内可打开的原件。
正文 >200 行而该 ref 缺失或不可读时，S7 具名停，不因「已报告」放行。

### 交接包八类内容

交接包 `quality/evidence/requirements/<task>-requirements-handoff.md` 正文 ≤200 行，头写 `producer_id`、`read_denominator: no`、`scope_answer_ref`、`scope_answer_sha256`、`intent_scheme_version`、`status`。
八类内容：① 全部用户原话（按组、带 ref 与 sha256）。
② 全部有用调研结论（内部/外部、原件 ref、适用条件、被排除原因）。
③ 全部已确认决定与答复（U/S、原话、ref、时点、范围/非目标/风险接受）。
④ 需求全集与每条意图四件：组只作导航，组下列全部子项，不把分组当压缩。
每条子项一行，带来源锚点、意图四件所在行锚（四件各自落在原件里的那一行）与依赖（条件依赖见 [TEN-10](review.md#ten-clauses)），行式写「需求 <序号（纯数字）> <编号> <名>｜来源：<路径#行>｜意图：<四件所在行锚>｜依赖：<前置需求编号或前置任务，没有写「无」与理由>」，意图只给行锚、不重复四件正文。
把一组写成「共 N 条」而不逐条列，按缺第④类记，不转 active。
⑤ 范围与影响（代码、文档、索引、合同、流程、测试、旧材料、用户可见）。
⑥ 明确排除项与 owner/恢复条件（默认排除见 [TEN-07](review.md#ten-clauses)）。
⑦ 歧义清单与解决结果或待答 owner。
⑧ 覆盖双向差集（原始意图/调研结论/决定 vs 需求集，两方向都空才写完整）。
缺任一类不转 active，停在闸。
不拿「已找过」代替缺口。

### <a id="intent-confirmations"></a>逐条确认批次（intent-confirmations.v1）

研究有真实结论后，发现者在展示稿每条给「根本问题」「什么才算真被解决」「理解错的样子」「预期方案」。
主会话逐条问，保实际问题与原答。
四件意图取当前项目原则与用户原话，命中哪条写原因。
工具降级的文本答复按实留存，不能补造 `ask_user_question` 来源；E2E 测试可用 `test_simulated`（或 `test_e2e`）显式走测试路线，不得冒充真实交付。

展示记录 `quality/evidence/breakdown/<task>-display.md` 的每条 `#### 需求 <n>` 都要有一条自己的问答，落在 `quality/evidence/decision-log-refs/talk/<task>-intent-confirmations.json`：`schema: intent-confirmations.v1`，`requirements` 每一项只有一个整数 `requirement`，并带 `question_ref`（可读）、`questionItemId`（在问题件里能找到且目标需求匹配）、`answer_ref`（可读、唯一）、`answer_sha256`（与当前字节相等）、`source: ask_user_question`（真实交付）或 `test_simulated`／`test_e2e`（仅 E2E 测试路线）、`answered_at`。
两条需求复用同一个 `answer_ref`、一条 `requirements: [1,2,3,4]` 的组级答复、`source` 不是 `ask_user_question` 也不是 `test_simulated`／`test_e2e`、缺 `questionItemId`、引用不存在或指向另一条需求，按 `intent_confirmation` 具名停。
display 有 42 条而批次只答 4 条时点名缺的需求号。
档位两行固定：`级别与路线` 里「用户选择：<档位>」下一行必须是「原 ref：」，该 ref 的问题原文要列全复杂、普通、小改动、规划四档。
没问档位、缺档或没绑定真实提问都点名，不默认复杂。
顺序固定为调研→确认→拆包：没有 research 报告先有确认批次按「未调研先确认」停。
逐条确认未完成却已写「认可当稿」，第 3 步出口按「先意图后草图」停。
机器入口 `intentConfirmationGaps`，拆包第 0 条只读本段判据。

测试路线只用于 E2E 夹具，不是交付路径。`source: test_simulated`（或 `test_e2e`）不判红，但仍要带可读的 `answer_ref`、与当前字节一致的 `answer_sha256` 和匹配的 `question_ref`／`questionItemId`；读取器会在结果里返回 `testRoute: true`、命中的 `testSources` 与需求号，供测试断言和复盘引用。未知来源（如 `fake_source`、`self`）仍按 `intent_confirmation` 停；真实任务不得借测试路线发布正式意图。

### 独立分母与比对键

分母 `quality/evidence/requirements/<task>-denominator.md` 由独立分母记录者写，头写 `producer_id`、`read_packet_conclusions: no`、`intent_scheme_version`、`status`。
来源按枚举根独立重算，不照抄交接包 §1。
意图 ID 为 `INT-<SRC-ID>-<NNN>`，按源内锚点（`path:line` 或 `path#heading`）排序编号。
意图正文逐字取源句，不改写。
最小单元：用户每组原话 1 条。
报告每个主题 1 条（16 主题＋L28 共 17 条）。
PRD/任务卡每条编号需求 1 条。
每个 U/S 答复 1 条。
根因账每条主因/排除/证伪 1 条。
代码规范每条被引规则 1 条。
每条调研结论、知识图结论、外部结论各 1 条。
比对键是 `(SRC-ID, 源锚点, 归一化后的逐字意图)`，不是裸 ID。
`intent_scheme_version` 不一致即停。
拆分、合并或改写会产生不同键，按停处理，退回两位生产者按同一规则重新推导。

分母身份、切片与约束双向账（机器判据，入口同 `requirementsDiscoveryGateGaps`）：

- 交接包 §8 写「全局分母 N / 本包切片 M / 引用或不承接 K」三行。
机器判 N=分母去重 `INT-` 条数、M=§4 实际逐条需求行数、K=§7 实际排除行数，且 N=M+K。
三数缺一、任一与实际条数不等或 N≠M+K 都点名动作 7。
- 13 条执行约束必须双向进分母：交接包与分母的 `C-\d+` 集合都等于 `constraint_source` 展开后的集合。
`C-01–C-13` 这类范围按 13 个键展开。
只查「交接包出现过的 C 编号在分母有同名条目」是单向的，两份同时漏一条按 S8 停。
- 头字段读法：`producer_id` 必须不同、交接包 `read_denominator: no`、分母 `read_packet_conclusions: no`、两边 `intent_scheme_version` 相等、两边 `status: active`。
任一不符按 S5/S6 停。

### S1–S8 统一停点

- **S1 等数量替换**：两边键集合不同但条数相同。
- **S2 删一条适用来源**：来源集合差集非空。
- **S3 删同一来源内一条意图**：意图键集合差集非空。
- **S4 分母缺失、不可读或 `status` 不是 active**。
- **S5 包与分母同源**：`producer_id` 相同，或分母 `read_packet_conclusions` 不是 no。
- **S6 版本过期**：来源出现语义变化（原话/决定/范围/验收）后，来源 sha256、枚举根摘要、范围答复 sha256 或 `intent_scheme_version` 与当前字节不一致。
纯空白或排版改动只按新字节重记摘要并写 `rebaseline_ref`，不判 S6、不作废旧交接。
- **S7 预算超限**：正文 >200 行，或回读 >20 个文件，或回读总计 >80KB，或时间/轮次/外部调用/图查询超出获批预算。
- **S8 内容类、报告行或根因账处置无有效依据**：排除理由没有决定 ref/报告行号，证据格不是可打开路径，处置只有单词没有 ref 或 owner＋日期。

命中任一 S 项：停并点名 S 编号与缺哪条/哪版，退回动作 1/4/5/6/7 对应 owner。
不把停点当放行。
程序判定依据见 `src/requirements-gate/domain/`。
`coverage-check.md` 的 S1–S8 每行结论只接受两种词——`未命中`，或 `命中，已停：<S 编号>`（S1–S6、S8）。
S3 的差集写进差异清单一节，不作为结论词。
只有 S7 可写 `命中，已处置：<budget_exception_ref>`，且该 ref 必须可打开。
「部分命中」「已报告」「命中并随手写一个 ref」都不是可解析结论，按对应 S 编号停。
交接包仍是 active 时写「命中，已停」也算未停。

### 失效

来源、调研结论、用户决定或范围答复出现语义变化（原话/决定/范围/验收）时，旧交接包与旧覆盖结论作废：交接包头与分母头写 `status: voided` 与 `voided_by_ref`，保留旧字节，退回动作 1/4/5/6/7 重跑，再重跑 S1–S8。
纯排版编辑不算语义变化，不误伤：只按新字节重记来源摘要并写 `rebaseline_ref`，不标 `voided`。
分不出时按语义变化处理。

### 读回预算

交接包正文 ≤200 行，随指针必需回读 ≤20 个文件且合计 ≤80KB，按 `wc -c` 求和。
超限先内联必要行、去重复指针，不删来源，仍超预算按 S7 停并报告。
交付物与后继产物只作导航时不计入必需回读。

### 报告覆盖、根因账与一页展示

交接包引用 `quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md`（或本次同类覆盖表），16 主题（规划缺口 1–8、交付质量 A–H）＋ L28「这种架构是不是更好维护开发」共 17 行逐行核，不按行数判通过：每行给出对应需求、承接位置或排除理由与可打开的证据。
17 行缺任一行即停并点名缺哪一行（缺 L28 就点名 L28），不得用「其余都在」代替，按 S8 记。
排除项必须有决定 ref、作业 ID 或报告行号。
「后续再说」按 S8 停。
证据格必须是可打开路径。
空路径或占位按 S8 停。
抽 3 行回原始报告与来源原件反查，不一致停。
17 行的 17 个键逐字固定为：`规划缺口 1`…`规划缺口 8`、`交付质量 A`…`交付质量 H`、`L28`。
表头固定「承接/排除｜证据路径」，每行必须有承接或排除与一条可打开证据。
机器读覆盖率差集与 N/M/K 并交叉核对：差集非空却声称 N=M+K 且差集为空，按动作 8 停（4 条卡即使数字自洽也不是需求全集）。
上一轮根因账是必读来源，逐项核处置：每项有证据 ref 或接手 owner＋日期。
只有「已修」「转交」一个词按 S8 停。
一页展示：交接包首页给用户一页可读——原始需求、意图、覆盖、未覆盖/排除、下一步。
未参与写的独立读者只读这一页：有遗漏或排除时说至少一项与下一步。
全覆盖且无排除时明确说「无遗漏、无排除」与下一步。
说不出就重写。

未参与写卡与实现的独立判者分别核来源与交接、拆包差集、报告覆盖及一页复读。
日志留痕不证明判定通过。
历史任务未适用记 incomplete 与负责人，不追填旧字节。

### 轻档简写

小改动档只要求来源清单、歧义、范围答复、需求全集与 N=M+K 覆盖；固定 17 行报告表与 13 条 C 集合双向账不判，只有交接包显式声明 `constraint_source` 时才判 C 集合。
八个动作的其余内容、八类内容与独立分母仍保留；S5–S7 的分母身份、版本与预算照判。
每类一到两句，可省举例。
适用类给真实证据，不适用类仍须给理由与可打开的原件。
