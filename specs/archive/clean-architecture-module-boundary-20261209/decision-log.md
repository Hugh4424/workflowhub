# 决策日志

## 级别与路线

- 用户选择：普通
- 原 ref：`quality/evidence/decision-log-refs/talk/01-task-tier.json` 的 `answers[0].selected`

## 1. 入口

### 这是什么任务

- **本阶段目标**：把归档规划的任务卡 T002「模块边界与共同规则」做成可实施的材料：五条架构规则、合同正本与冲突判法、选中模块的唯一五要素合同，以及真实调用方与测试同源引用的验收设计。
- **任务类型**：普通任务（用户入口手选）。
- **任务性质**：重构与标准定稿（先固定旧行为，再迁调用方；不新造框架层）。
- **一句话目标**：让开发者能凭规则判代码职责与依赖朝向，并在选中模块入口找到唯一合同，调用方和测试读同一份声明。
- **级别与路线**：见文首「## 级别与路线」一节，不在此重复。
- **基线**：`2544ac2f9ce3f3eb6a7d097a4ae7619866fef530`（本任务工作树创建时的 main HEAD；T001 样板已合入）。
- **当前状态**：make-decision 已收口（2026-12-09）；审查只做一次、用户一次确认、一致性核对无未处置阻断；实施未开始，未写 build-code 阶段行。下一步是 build-code，由用户决定。

### 怎么读这份日志

- 先读第 2 段，知道 T002 承接哪两条需求、各自怎么算真被解决。
- 再读第 3 段，知道这一任务切成几个可独立实施与验收的阶段结果。
- 第 4 段看每片的设计假设、写集与未决；第 5 段看片间共享、写主与退役边界。
- 第 6 段按 ref 回读原件；主文不复制原件正文。

### 状态和缺口怎么写

- 每个必填位置写「已写」「不适用」或「延期」，三种都要有依据。
- 缺来源写 `unknown` 或 `incomplete`，再写谁补、补到哪。
- 本任务不产 `index.json`（轻档，任务目录只留 `task.json`、`facts.jsonl`、`quality/`），进度权威是本日志文首状态与第 2 段步骤表。
- 机检口径差异（2026-12-09 实测 `check-stage-steps --stage=make-decision`，退出 1，7 项未通过）：分三类，逐项写在这里，不靠“已处理”三字。
  - **目录/逻辑槽无法满足**（第 3、4、6 步）：steps.json 的完成证据写的是 `quality/evidence/research/`、`quality/reviews/` 这类目录，或 `facts.jsonl` 的逻辑槽；检查器明确“目录仅作导航”，要具名文件或 producer 的唯一动态 ref，而本任务没有 runner 产的 facts 行。实际原件已存在：调研件、两路审查 JSON、第 6 步两路审查 Markdown。
  - **缺当次技能读取回执**（第 2 步）：拆包三节已成形，差的是 `--current-read-receipt` 绑定的当次命令捕获；本任务手驱动，没有 capture wrapper 产的回执。
  - **已完成但机检仍读不到**（第 7、8、9 步）：确认件、一致性核对报告、复盘与交接都已落盘，但 steps.json 的完成证据声明的是目录（`human-confirmations/`、`spec-analyze/`、`handoff/`），检查器只认具名文件或 producer 动态 ref。
  - owner＝主会话；恢复条件：改走带 runner 的路线时由 producer 补 facts 与回执，本任务不伪造。
  - 术语口径：这里说的「readiness 原件」指 build-code 首步 `run --action=execute` 存下的 stored original；P1 的七份 `.output` 只是就绪读数，不是该原件。

## 2. 需求与确认

### 已确认的需求清单（第 0 条，2026-12-09）

用户已确认下列 5 条需求与 10 条卡面约束；不再只按需求 12、21 两条处理。

**同物异名对照（唯一的等价声明）**

| 一组叫法 | 另一组叫法 | 说明 |
| --- | --- | --- |
| 切片 A＝包 A＝P1 | 切片 B＝包 B＝P2 | 同一对对象的三种写法，全文等价 |
| AC1＝AC-ARCH-001 | AC2＝AC-CONTRACT-002 | 拆包阶段的短名与 spec Appendix A 的编号等价 |
| 需求 1＝需求 12 | 需求 2＝需求 21 | 本日志的「需求 1/2」与归档原编号等价 |

**需求 1：需求 12 整洁架构规则与依赖方向**

- 来源：用户原话 L19–27、L124–127；归档 decision-log 需求 12（L156–161）；T002 卡附录 C。
- 原句：「业务在里面，技术在外面，外面服从里面」「依赖只能朝里……」「没有业务规则的纯查询，不硬凑分层」。
- 意图：见「需求意图表·需求 1」。
- 承接：五条规则、依赖复验、四反例、纯查询豁免；不做全仓迁移。

**需求 2：需求 21 模块合同五要素**

- 来源：用户原话 L127；归档 decision-log 需求 21（L219–224）；T002 卡附录 D。
- 原句：「每个模块的身份、形状、语义、异常、状态应该通过整洁性架构进行沉淀和调用才合理！」
- 意图：见「需求意图表·需求 2」。
- 承接：选中模块入口的唯一五要素合同、同源引用、五要素变体；不铺开所有模块。

**需求 3：报告 A 需求阶段写「活着」的条件**

- 来源：规划缺口报告 L133–155；T002 卡附录 A L71。
- 原句：「第一样是身份……第二样是形状……第三样是语义……三样都缺，实施只能各自约定。」
- 意图：合同写身份/形状/语义，缺失/零信号/错误分开，调用方和测试同源；不只验字段存在。
- 承接：折进五要素合同与 D4/D5；不另写一套需求模板。

**需求 4：报告 B 意图翻译落到动作**

- 来源：交付质量报告 L179–189；T002 卡附录 A L72。
- 原句：「意图翻译了语气，没翻译动作。」「两句话都对，也都翻译不出『谁在什么时刻做了什么』。」
- 意图：每条规则写清谁、何时、做什么、拿什么证据；不以孤立脚本充数。
- 承接：折进五条规则的执行者/触发时点与两段验收；不新增强制点机制。

**需求 5：报告 C 卡要薄、正文写怎么用**

- 来源：交付质量报告 L225–252；T002 卡附录 A L73。
- 原句：「设计的产出物是『怎么验』，不是『怎么用』。」「卡正文只写交付与验收，细节放附录。」
- 意图：正文写交付/验收/风险，细节放附录，不预留 incomplete。
- 承接：本卡正文与 Phase 卡写法；不改其他任务的卡。

**卡面承接边界（K1–K10，不是新需求，是 T002 卡自己的约束）**

| 编号 | 约束 |
| --- | --- |
| K1 | 规则正文锚 `specs/backend/architecture.md#专业规则与失败边界`；t003-module-selector 实际读取锚 `specs/backend/architecture.md#真实consumer与接缝`，A 在该节加一行指针，指针行用 `grep -n` 可查；合同正本落点 `specs/api/contract.md#专业规则与失败边界`。 |
| K2 | 模块入口持五要素合同，真实 caller 与测试同源引用。 |
| K3 | 四种反例：拒绝移入适配器、反向依赖四变体、旧调用断链、纯查询豁免误用。 |
| K4 | 三方案 A/B/C 取舍，以及推翻 A 的可证条件。 |
| K5 | 同一正本两个隔离变体：缺 null 冲突副本、同值副本加回放标记。 |
| K6 | 依赖复验：三面各至少一条，列「源→目标→允许理由/失败」；动态装载标 unknown。 |
| K7 | 需求 12 增补三句：只依赖接口、每模块有真实调用方、不以一图一样例代表全部。 |
| K8 | 旧路退出：同源且前后对照过才退旧副本；无接手保旧路并标出处。 |
| K9 | 文档三分工：后端只持共同规则、接口页只教读合同、模块入口持五项。 |
| K10 | 宪法逐条读法 F1/F5/F8/F10/F11、F2、F3/F6、F4/F9、Q1–Q3、F7、S1–S3/S6、S4–S5、S7–S8。 |

#### 需求意图表

##### 需求 1：需求 12 整洁架构规则与依赖方向

- **根本问题**：项目规范没规定业务在哪、技术在哪、依赖朝哪；模块没有稳定的领域/接口/用例形状，改一处牵一片，模块之间也解不开。
- **什么才算真被解决**：五条规则写成可判条件（领域只做判断、不碰数据库和模型；接口只写方法名/参数/返回值；用例按「取数→规则→存回」走；外侧按入口/数据库/模型与第三方/配置四类放；从里往外写）；依赖只朝里，同一业务链由指定入口负责选择技术实现，其他合法入口可委托同一处装配；领域和用例从调用入口接收接口，不能自行挑选或实例化外侧实现；纯查询按现有职责读取；模块间依赖公开接口和合同；每个模块以自己的真实调用方核对。
- **理解错的样子**：以为「建了 domain/application/infrastructure 目录＝整洁架构」；其实规则还藏在适配器里、里面偷偷选了外面的实现、旧调用方已经断了，只是没人检查。
- **预期方案**：复用现有 runtime/adapters/interface 分区和 move-map；把五条规则和解耦写成审查问句/检查器；先选一条真实业务链验证，不先建全仓库目录。

##### 需求 2：需求 21 模块合同五要素

- **根本问题**：模块的身份、形状、语义、异常、状态散落在代码和文档里，没有唯一正本；改一个模块不知道会影响谁。
- **什么才算真被解决**：每个模块有唯一合同，写清身份、形状（输入输出、可空、缺键）、语义（零信号、缺失、错误）、异常（怎么报、谁处理）、状态（生命周期、合法迁移）；调用方和测试直接引用同一份声明。
- **理解错的样子**：以为「有 README＝有合同」；其实调用方还是靠读代码猜，改一个字段就断一片。
- **预期方案**：复用现有接口、类型、错误码、状态机；合同放在模块入口一处，调用方和测试直接引用同一符号；不新造文档体系，不引入生成链。

##### 需求 3：报告 A 需求阶段写「活着」的条件

- **根本问题**：需求只写功能，验收只验字段存在，身份/形状/语义各写各的。
- **什么才算真被解决**：合同每条有数字、测量点、失败信号；身份以什么为准写死；可空/缺键/可选嵌套统一；零信号/缺失/错误不共用码；调用方不再自持副本。
- **理解错的样子**：以为验收能勾完字段就算写活了；实际两侧不同源、缺失和错误分不清。
- **预期方案**：折进五要素合同，每样一个破坏变体；冲突副本拒认；缺失作为一等状态。

##### 需求 4：报告 B 意图翻译落到动作

- **根本问题**：需求写态度，落地只加一个没人运行的脚本。
- **什么才算真被解决**：每条规则有执行者和触发时点；证据是真实入口输出，不是脚本存在。
- **理解错的样子**：以为加了检查器就是有了强制点；实际没接进正常入口。
- **预期方案**：规则和验收写真实调用者/触发时点/证据落点；拿掉真实调用反例必须红。

##### 需求 5：报告 C 卡要薄、正文写怎么用

- **根本问题**：卡太长、预留 incomplete，执行者读不完。
- **什么才算真被解决**：没参与的人只读卡一次能照做；正文写怎么用；不预留待补。
- **理解错的样子**：以为写得越细越可判；实际执行者挑重点做。
- **预期方案**：正文保五条/五要素/四反例/两段验收；候选/报告/成本放附录；incomplete 为 0。

### 需求四件的旧分段（已并入需求意图表）

需求 12、需求 21 与报告三条的四件，统一以上面 `#### 需求意图表` 为唯一正本；旧分段标题只留这一行去向，避免同一意图出现第二份文本。

### 报告三条的问题与存在性

- **RR1：真实。** 规划缺口报告 L133–155 记录「身份/形状/语义三样都缺，29 条根因」；当前 `architecture.md` 只有一句窄接口约束。
- **RR2：真实。** 交付质量报告 L179–189 记录「脚本加了，但谁运行它没人回答」；当前规则正文没有执行者和触发时点。
- **RR3：真实。** 交付质量报告 L225–252 记录十张卡平均 993 行、199 次 incomplete；本卡按正文/附录分写，incomplete 目标为 0。

### 确认记录

- 2026-12-09：用户确认上述 5 条需求与 10 条卡面约束；竖向四件已在聊天展示，来源原话、报告段与卡面约束逐条见本节。
- 确认前不调研、不拆包、不送方向审。

### 问题陈述（十格）

| 格 | 需求 12 | 需求 21 |
| --- | --- | --- |
| 需求 | 整洁架构规则、依赖方向与解耦 | 模块合同五要素 |
| 意图翻译 | 业务在内、技术在外、依赖朝里，纯查询不硬凑 | 每个模块一处唯一、可被调用方和测试直接引用的合同 |
| 谁 | 模块作者、代码审查者、规划与验收读者 | 模块维护者、调用方、针对性测试作者 |
| 什么场景 | 改一处业务判断、加一条新用例、迁移旧功能前判断影响 | 调用模块、写模块测试、改模块字段前 |
| 现在怎么坏 | `specs/backend/architecture.md` 的「专业规则与失败边界」只有一句窄接口约束；全仓没有依赖方向检查器；T001 只留下五条试行样本；四个反例没有固定判据 | 合同散在 `output-reuse.mjs` 注释、`stage-runtime.mjs` 内联结算、`run-command.mjs` 写保护与测试断言里；没有一处具名锚同时被真实 caller 和测试引用 |
| 边界 | 只写标准与一条样板验证；不做全仓迁移；不建固定目录/层数 | 只落选中模块一处；不建文档体系；不统一所有模块 |
| 成功判据 | 开发者能凭规则判职责/依赖/装配/查询豁免；四个反例分别红；旧入口仍通 | 调用方和测试追到同一正本；五要素正例过、五个破坏变体逐个红；冲突副本被拒认 |
| 影响 | 不解决则改一处牵一片、旧调用断了没人发现 | 不解决则改字段断一片、调用方靠猜 |
| 证据 | T002 卡附录 A/C/D；T001 交接节与五条试行规则；归档 `decision-log.md` 需求 12 段 | T002 卡附录 A/D；归档 `decision-log.md` 需求 21 段；T001 两处调用与测试 |
| 不修的后果 | 标准继续空转，t003-module-selector 无法按规则选模块与查旧调用 | t003-module-selector 无法在入口定位合同，回归无法同源 |

### 报告三条的十格

| 格 | RR1 需求阶段写「活着」的条件 | RR2 意图翻译落到动作 | RR3 卡要薄、正文写怎么用 |
| --- | --- | --- | --- |
| 需求 | 合同写身份/形状/语义，不只验字段存在 | 每条规则写谁/何时/做什么/证据 | 正文写交付/验收/风险，细节放附录 |
| 意图翻译 | 三样缺，实施各自约定 | 只写态度，落地只加没人运行的脚本 | 卡太长，执行者读不完 |
| 谁 | 需求作者、审查者 | 规则作者、执行者、审查者 | 卡作者、执行者 |
| 什么场景 | 写需求/验收时 | 写规则/合并前 | 写卡/读卡时 |
| 现在怎么坏 | 验收只验字段存在；合同没有数字/测量点/失败信号 | 规则没有执行者和触发时点；脚本存在但没人运行 | 卡平均 993 行、199 次 incomplete；正文和附录混在一起 |
| 边界 | 只折进 T002 合同，不写新需求模板 | 只写 T002 规则/验收，不新增强制点 | 只改 T002 卡，不改其他任务卡 |
| 成功判据 | 每条有数字、测量点、失败信号；缺失/零信号/错误分开 | 每条有谁、何时、做什么、证据；拿掉真实调用反例红 | 没参与的人只读卡一次能照做；incomplete=0 |
| 影响 | 调用方各写各的，合同假活 | 强制点不运行，规则空转 | 执行者挑重点做，漏真正动作 |
| 证据 | planning-gap L133–155 | delivery-quality L179–189 | delivery-quality L225–252 |
| 不修的后果 | 合同继续只验字段，改字段断一片 | 规则继续只写态度，没人执行 | 卡继续膨胀，执行者读不完 |

### 存在性判定

- **需求 12：真实。** 最小复现：在 T002 工作树 `grep -n "专业规则与失败边界" -A3 specs/backend/architecture.md` 只得到一句窄接口约束；`grep -rln "dependency.direction|依赖方向|import.*边界" tools/ runtime/ tests/ --include=*.mjs` 没有仓库级依赖方向检查器（命中的两份文件是无关规则表与索引写权测试）；T001 的五条规则只覆盖 `output-reuse.mjs` 一处接缝。
- **需求 21：真实。** 最小复现：`grep -rn "五要素|classifyCaptureOutput|capture.*contract" runtime/interface/output-reuse.mjs tools/cli/stage-runtime.mjs tests/contract/clean-architecture-sample.node-test.mjs` 零命中；`output-reuse.mjs` 只有两个谓词，结算判断仍在 `stage-runtime.mjs:1200–1208` 与 I/O、try/catch 混在一起；`run-command.mjs:240–270` 另持一份字节不变量，两处没有共同声明。
- **不成立的反面**：不是「完全没有判断」——T001 已把两个纯谓词抽出来，`node --test tests/contract/clean-architecture-sample.node-test.mjs` 当前 6/6 通过；缺的是把规范写成可判条款、把合同写成唯一正本。

### 根因与影响面

- **主因**：规范缺可判条款、合同缺唯一正本；判断虽已抽出一处，规则和合同仍散在代码、注释、测试与文档里，调用方与测试没有同一份声明可引用。
- **排除解释**：不是「没有整洁架构意识」（T001 已做一条真实样板），也不是「只缺一个检查器」（现有 `node:test` 接线检查已能覆盖样板）；若只补检查器而不收拢合同，调用方仍要跨三处找答案。
- **影响面四格**：
  - 调用方：t003-module-selector 读五规则与合同选模块；T006 只连合同指针与术语；T007/T008/T009 用语义与状态判完成与整链；T011 用入口、消费者和测试引用连接回归。
  - 数据：不改 task 格式、facts 字段、七类公共命令、用户配置和历史原件；只改两份规范正文、一个内层模块与对应测试。
  - 回滚：文档按节回退；合同按最小可撤单元撤（撤新增结算判定与调用改动，保留 T001 两谓词接线；删新声明与测试；恢复 move-map 条目）；若为满足新合同改了谓词体，单独回退该函数并保留 T001 原字节。
  - 量级：运行时代码新增最多 1 个（B 的声明/分类器若另立模块）；测试新增 1 个（A 的规则测试）；另动 2 份规范、1 个内层模块、1 处调用点（`captureOutputSettlement`）；`run-command.mjs` 默认不改，若合同声明必须在此 import 才单列；2 个既有契约测试文件。

### 修复选项（第 5 条）

| 方案 | 做法与代价 | 当前取舍 |
| --- | --- | --- |
| A 模块入口持合同，沿已有装配窄改 | 复用 `output-reuse.mjs` 与 T001 两处调用；把「复用/错配/未知」的结算判断抽成纯判定，文档写标准与判法；代价是动 1 个模块、2 处调用、2 个测试文件，需人工核现有边 | 选定候选；先用样板与第二处调用对照证明 |
| B 独立可执行规格生成调用方声明及测试约束 | 统一字段、默认值与冲突副本；代价是新增生成、分发、兼容与过期检查 | 本轮驳回：同仓 JS、消费端没有已维护的冲突副本，引入生成链过重 |
| C 只补入口导航，不建合同 | 改动最小；代价是调用方仍要在入口、持久化、投影和测试间找答案 | 本轮驳回：当前状态与错误语义分布在多处，不足以交付需求 21 |

### 判据编号（D1–D6，一处一义）

| 编号 | 判据 | 落点与限制 |
| --- | --- | --- |
| D1 依赖复验 | 三面各给结论：① 内侧面——`output-reuse.mjs` 零 import，结论「空」，用 T001 `P2/T001/node-fs-copy.*` 的隔离副本注入 `node:fs` 必须红来证；② 外侧面——`stage-runtime.mjs` 对 `output-reuse.mjs`、`node:fs` 等的 import 边，列至少一条；③ 跨模块面——`run-command.mjs:10` 从 `output-reuse.mjs` import `isSameBytes`，列这一条。三条结论写进 `quality/tests/dependency-edges.json`；非空边按 `源:行/符号→目标:行/符号→允许理由/失败`；算不出标 `unknown` | 切片 A。T001 的 `findImportEdges` 未导出且只做文本匹配，不冒充真实解析；内侧空结论用负例证明，不硬凑边；外侧面与跨模块面各一条具名边 |
| D2① 拒绝逻辑移入适配器 | 隔离副本把「拒绝」搬进文件适配器并删纯判断；同一合法/非法输入必须缺拒绝而红 | 切片 A；隔离副本，不改生产 |
| D2② 内侧反向依赖 | 隔离副本分别给内侧加具体写作者 import、读环境选实现、直接 `new`，以及跨模块引用对方具体实现；每个变体点名最终实现与导入行 | 切片 A；隔离副本 |
| D2③ 旧调用断链 | 把 `verify` 输入的 `receipt_ref` 改为 `receiptRef`（未知字段，`stage-runtime.mjs:2729–2730` 拒绝），或在隔离实现里隐藏 `output_ref`；输入键改名后 `stage-evidence-contract.test.mjs:131–154` 的复用/错配用例期望成功断言必红；`ORACLE-CAPTURE-EQUIV:159` 保持固定预期；`clean-architecture-sample.node-test.mjs` 只做文本/内存断言，不承担输入断链红点；旧字节断言各自保留 | 切片 A；捕获链实际输入/输出 |
| D2④ 纯查询豁免误用 | 正例：`readTaskFacts`（`runtime/task/task-store.mjs:47–50`）直接读取、解析、返回原事实；负例：隔离变体经两个只转发同一请求与结果的领域/用例函数，即使返回值一致也判豁免失效 | 切片 A |
| D3 同一正本 | 合同入口一个具名锚（见下）；真实调用符号与测试追到同一处；隔离变体造冲突副本必须被拒认；回放标记只在真实 CLI 路由出现，绕过即红 | 切片 B；`output-reuse.mjs` + 两处调用 + 契约测试 |
| D4 五要素正反例 | 见「五要素可判变体」表；5 正例 + 5 负例（负例是合同簇入参：缺 `prior`、`candidateRef` 非字符串、`observed` 非对象、显式 `null` 当对象、bytes 非 `Uint8Array`）；额外键是正例不是负例；逐项给红点；删合同锚导出/导入必须红 | 切片 B |
| D5 规则正文可判 | 独立读者只读 `architecture.md#专业规则与失败边界`，按固定五问答：① 哪行是业务判断；② 哪行是读文件或调模型；③ 哪行是决定用哪个实现；④ 哪行是纯查询、为什么可豁免；⑤ 四个反例各违反哪条。答不出或指错行判失败；签字与五问落 `quality/tests/d5-reader-readback.md` | 切片 A；文档交付的唯一判据 |
| D6 可执行例子 | 跑正常/复用/错配三输入，断言 `exit_code`、`output_ref`、`receipt_ref`、`output_disposition`；正常跑无 `output_disposition`，复用 `output_ref` 不变，错配新 `output_ref` 且旧字节不变；输出存 `quality/tests/d6-executable-example.md` | 切片 B；t003-module-selector 消费三件之一 |

### 五要素可判变体

**合同锚（唯一正本在 P2 卡）**：模块仍是 `runtime/interface/output-reuse.mjs`，导出 `classifyCaptureOutput` 与 `CAPTURE_SETTLEMENT_CONTRACT`；精确 schema（各要素键名、`shape.input`/`shape.result`、`semantics.reasons`、`exceptions` 四个码、加载期校验）以 `phases/P2-合同与同源.md` 的「T001 — 合同对象与分类器落在内层模块」节为正本，本段不复制键表。若两处真实调用无法共享，回退方案 C 并缩范围，不得只写文档冒充合同。

| 要素 | 正例（文件:行/符号） | 破坏变体 | 期望红点 |
| --- | --- | --- | --- |
| 身份 | `runtime/interface/output-reuse.mjs` 的 `classifyCaptureOutput` + `CAPTURE_SETTLEMENT_CONTRACT`；真实 caller `tools/cli/stage-runtime.mjs:1179` `captureOutputSettlement` 导入并调用 | 把另一 receipt 的 `output_ref` 当候选；或删掉合同导出/导入 | `stage-runtime.mjs:1202` 抛 `candidate receipt/ref mismatch`，disposition 为 `deduplication: unknown (...)`；删导出/导入时 D4 断言红 |
| 形状 | `classifyCaptureOutput` 收普通对象 `{priorReceipt, observedInvocation, candidateRef, previousBytes, freshBytes}`（键名与 P2 正本一致）；`isSameInvocation` 先看 observed 失败早退（`output-reuse.mjs:23`），再比 8 字段，未知键忽略，缺键/null 按 JSON 值比较；`isSameBytes` 收 `Uint8Array`。正例：额外键被忽略 | 负例（合同簇入参）：缺 `prior`、`candidateRef` 非字符串、`observed` 非对象、显式 `null` 当对象、bytes 非 `Uint8Array`；谓词负例：字符串传 `isSameBytes` | 合同簇对非法入参抛具名 `OUTPUT_SETTLEMENT_CONTRACT_INVALID`（新码或复用现有码）；`isSameBytes` 非 Uint8Array 抛 `OUTPUT_REUSE_BYTES_INVALID`；缺键/null 走 unknown；额外键 true 是正例 |
| 语义 | 同调用＋同字节＋ref 相等 → `reused: <ref> (same bytes)`；否则 `deduplication: unknown (<reason>)` | 把不同调用判 `reused`；把无回执判成功 | `ORACLE-CAPTURE-EQUIV`（`stage-evidence-contract.test.mjs:159`）固定预期红 |
| 异常 | `OUTPUT_REUSE_INVOCATION_INVALID`/`OUTPUT_REUSE_BYTES_INVALID`；写保护 `OUTPUT_SETTLEMENT_FAILED` 在 `run-command.mjs:330` | 把 catch 改成静默成功；吞掉 `OUTPUT_SETTLEMENT_FAILED` | 复用 T001 `equivalence.json` 的 `OUTPUT_SETTLEMENT_FAILED` + `OUTPUT_REUSE_BYTES_DIFFER` 断言（`equivalence.mjs:96–98`），或把它转进 `tests/`；不再记 incomplete，不重复新增 |
| 状态 | 复用命中时 `output_ref` 不变、`receipt_ref` 新、旧 output 字节不动；错配时新 output 出件、旧字节不动 | mismatch 后改写旧 output 字节；重试覆盖另一 receipt | `stage-evidence-contract.test.mjs` 的字节相等与旧输出不变断言红 |

**D4 五正五负用例（spec-maker 回填子测试名；B1 关闭条件）**

| # | 用例 | 输入或改动 | 期望 |
| --- | --- | --- | --- |
| 正1 | 同调用＋同 ref＋同字节 | prior=observed，candidateRef=prior.output_ref，bytes 相同 | `{kind:"reused", outputRef: candidateRef}` |
| 正2 | 不同 slug、同 argv/cwd/exit | observed.slug 不同，8 字段相同 | reused（slug 不在 INVOCATION_FIELDS） |
| 正3 | 额外键 | prior/observed 各多一个无关键 | 忽略，reused |
| 正4 | 缺键 | 两边都缺同一字段 | 按 undefined 比较，reused |
| 正5 | 显式 null | 两边同字段都为 null | 按 null 比较，reused |

负例组以 `phases/P2-合同与同源.md` 的 N1–N5 为唯一正本（缺 prior／candidateRef 非串／observed 非对象／prior 为 null／bytes 非 Uint8Array），本表不再复制；另有一条行为负例「调用不同或字节不同 → unknown」属于 D4 的语义断言，不是合同入参负例，单列在 P2 同一节。

### 测试矩阵（D2/D3/D4/D6，照做即可）

| 判据 | 文件::子测试 | 输入或改动 | 期望 |
| --- | --- | --- | --- |
| D2① | `tests/contract/clean-architecture-rules.test.mjs::D2① 拒绝移入适配器` | 隔离副本把拒绝搬进适配器 | 非法输入不再被拒，断言红 |
| D2② | `...::D2② 内侧反向依赖` | 内层加 `node:fs`/具体 writer/读环境/new | 零 import 或反向依赖断言红 |
| D2④ | `...::D2④ 纯查询豁免` | `readTaskFacts` 加两层纯转发 | 透传断言红 |
| D3 | `tests/contract/clean-architecture-contract.test.mjs::D3 同一正本` | 冲突副本；同值副本+回放标记 | 冲突副本拒认；绕过真实入口红 |
| D4 | `...::D4 五要素` | 5 正 5 负 | 正绿负红 |
| D6 | `quality/tests/d6-executable-example.md` | 正常/复用/错配三输入 | 断言 `exit_code`/`output_ref`/`receipt_ref`/`output_disposition` |

命令：`node --test tests/contract/clean-architecture-rules.test.mjs`；`npx --no-install vitest run tests/contract/clean-architecture-contract.test.mjs`。

### 拆包结论（第 6–8 条）

- **问题消失验收四件**：
  - 通过：AC1＝任务卡「架构规则可判」（D1 + D2①–④ + D5），AC2＝任务卡「合同五要素可判」（D3 + D4 + D6 + R21.6）。
  - 失败：正例不同旧行为；四个反例中任一不红；五要素破坏变体不红；冲突副本被接受；同源引用打不开；D5 读者指错行。
  - 反例：见 D2①–④、D3、D4；每个反例必须在具名文件/行/符号上失败。
  - 证据：`quality/tests/` 当次原件；独立验收者逐项签字，作者不自签。
- **逐需求五问**：需求 12、21、报告 A/B/C 都判「真实」；主因共享「规范缺可判条款、合同缺唯一正本」；影响面落在同一组消费者；验收分开为 AC1/AC2，因此可切成两片。K1–K10 是卡面约束，随 AC1/AC2 验收，不单列存在问题。
- **覆盖分母**：源条目＝需求 12 的六个子点（R12.1–R12.6）＋需求 21 的六个子点（R21.1–R21.6）＋报告 3 条（RR1–RR3）＋卡面约束 10 条（K1–K10），共 25 条；五条规则 C1–C5 是 R12.1–R12.6 的正文展开，只作对照（C1→R12.2、C2→R12.3、C3→R12.4、C4→R12.1/R12.3、C5→R12.6），不重复计入分母。

| 源条目 | 内容 | 覆盖切片 | 验收判据 |
| --- | --- | --- | --- |
| R12.1 | 依赖只朝里 | A | AC1 / D1 |
| R12.2 | 纯查询不硬凑 | A | AC1 / D2④ / D5 |
| R12.3 | 模块只依赖接口、不依赖实现 | A | AC1 / D1 / D2② |
| R12.4 | 每个模块有真实调用方 | A＋B | AC1 / D1；AC2 / D3 |
| R12.5 | 模块按业务分工定位（领域/接口/用例） | A | AC1 / D5 |
| R12.6 | 从内到外写与接线 | A | AC1 / D2③ / D5 |
| R21.1 | 身份 | B | AC2 / D4 |
| R21.2 | 形状 | B | AC2 / D4 |
| R21.3 | 语义 | B | AC2 / D4 |
| R21.4 | 异常 | B | AC2 / D4 |
| R21.5 | 状态 | B | AC2 / D4 |
| R21.6 | 调用方和测试能直接引用同一份声明 | B | AC2 / D3 / D6 |
| RR1 | 需求阶段写身份/形状/语义的条件 | A＋B | AC1 / D5；AC2 / D4 |
| RR2 | 意图落到谁×何时×做什么 | A＋B | 观察协议：`p1-rules-reader` 收口时逐条回读规则正文的执行者/触发时点/证据，签字落 `quality/tests/rr2-rr3-readback.md`；不进 AC |
| RR3 | 卡薄、正文写怎么用、不预留 incomplete | A＋B | 观察协议：`p1-judge` 收口时回读两卡正文密度与「未经判定的 incomplete＝0」，签字落 `quality/tests/rr2-rr3-readback.md`；不进 AC |
| K1 | 五条规则与合同正本落点 | A＋B | AC1 / D5；AC2 / D3 / `grep -n` 指针行 |
| K2 | 模块入口持五要素合同、真实 caller 与测试同源 | B | AC2 / D3 / D4 |
| K3 | 四种反例逐条可判 | A＋B | AC1 / D2①–④；AC2 / D4 |
| K4 | 三方案 A/B/C 取舍与推翻条件 | A＋B | 观察协议：收口时逐条回读 `decision-log.md#修复选项（第 5 条）`，判者＝`p1-judge`，签字落 `quality/tests/k4-option-readback.md`；不设机器判据 |
| K5 | 同一正本两个隔离变体 | B | AC2 / D3 |
| K6 | 依赖复验三面各一条、动态装载标 unknown | A | AC1 / D1 |
| K7 | 需求 12 增补三句（只依赖接口、真实调用方、不一图一样例） | A | AC1 / D1 / D5 |
| K8 | 旧路退出：同源且前后对照过才退旧副本 | A＋B | 观察协议＋原件：`quality/tests/old-copy-retirement.md` 由 `pkg-b-dev` 在 build-code P2 收口时产出，主会话只读回签字；未产出前 P2 不得记完成 |
| K9 | 文档三分工：后端规则/接口合同/模块入口 | A＋B | 观察协议：收口时回读三处小节标题与指针行，判者＝`p1-judge`，签字落 `quality/tests/k9-doc-split-readback.md`；不设机器判据 |
| K10 | 宪法逐条读法 | A＋B | 观察协议＋原件：`quality/tests/constitution-readback.md` 由主会话在 P1 开工前产出并读回；它不在 P2 写集，P2 只读回 |

- **五条规则与 R12 子点对照**（不另计源条目）：C1 领域只处理业务事实→R12.2；C2 内侧拥有向外要服务的接口→R12.3；C3 用例串起一个真实动作→R12.4；C4 技术实现留外侧、入口唯一装配→R12.1/R12.3；C5 从内到外验证与接线→R12.6。

- **覆盖双向差集**：源−覆盖＝空（25 条逐条有切片与判据）；覆盖−源＝空（表内无额外条目；C1–C5 另表映射，K1–K10 是卡面约束，不冒充需求）。

**RR2/RR3 的验收口径（2026-12-09 确认前核对记录）**：这两条报告要求没有进 Appendix A 的两条 AC，按观察协议＋具名判者承接（判者与签字件见覆盖表 RR2/RR3 两行）。把它们升成 AC 会改已确认的验收面，本任务不做；若下游要机器判据，另开任务改 AC。

### 逐需求五问（第 7 条）

| 需求 | 问题 | 存在 | 根因 | 影响 | 消失 | 反证 |
| --- | --- | --- | --- | --- | --- | --- |
| 需求 12 | 清：五条规则/依赖/装配/查询豁免都可判 | 真实：`architecture.md` 只有一句；无依赖方向检查器；T001 只有试行样本 | 规范缺可判条款，规则藏在适配器 | t003-module-selector/T007/T011 读不到判据；改一处牵一片 | AC1 + D1 + D2①–④ + D5 | 若 T001 的试行样本已能覆盖五条规则和四反例，则存在性减弱；实际只覆盖一处接缝 |
| 需求 21 | 清：五要素/同源引用/冲突副本都可判 | 真实：无五要素声明；结算判断与 I/O 混在 CLI；两处各持字节不变量 | 合同缺唯一正本，散在代码/测试/文档 | 调用方和测试各读一份；改字段断一片 | AC2 + D3 + D4 | 若 `output-reuse.mjs` 已被两个消费者当合同引用，则不成立；实际测试只 import 谓词，未 import 合同声明 |
| RR1 | 清：身份/形状/语义要写成运行条件 | 真实：planning-gap 记录 29 条根因；当前合同只验字段存在 | 需求只写功能，验收只验字段 | 合同假活，缺失/错误分不清 | D4 + D5 | 若现有验收已验同源与缺失可辨，则不成立；实际只验字段存在 |
| RR2 | 清：每条规则要有谁/何时/做什么/证据 | 真实：delivery-quality 记录脚本没人运行；当前规则正文无执行者/触发时点 | 意图只写态度，不写动作 | 强制点不运行，规则空转 | D3 + D4 | 若规则正文已写执行者和触发时点，则不成立；实际没有 |
| RR3 | 清：正文写怎么用，细节放附录，不预留 incomplete | 真实：十张卡平均 993 行、199 次 incomplete；本卡仍偏长 | 设计产出是「怎么验」不是「怎么用」 | 执行者读不完，挑重点做 | 卡正文/附录分写；incomplete=0 | 若本卡正文已薄且无 incomplete，则不成立；当前卡正文仍有大量验收细节，需在 Phase 里压缩 |

### 方向审与处置

**说明**：2026-12-09 在拆包未完成前误发过一次方向审，按用户要求不作为本步回件；本步等第 1–8 条与每包人话卡齐后，再送唯一一次方向审。

**正式方向审（唯一一次，2026-12-09）**：快照 `breakdown-complete-v2.md`，sha256 `2577158d6031c0256c15b8e7f30d719756324d050b459afb78e95f7e7da4269d`；结论 `needs_revision`，B1/B2/H1–H8/M1–M3 已按下表处置；按用户口径不再二审。

**原件缺口（2026-12-09 第 6 步文件审 F1 记录）**：该次方向审的审查原件没有落进 `quality/reviews/`，`facts.jsonl` 也为空；现在能回读的只有上表处置与四份快照 sha256。因此这一段只证明「审过并改了」，不证明「原文可回读」。owner＝主会话；恢复条件：原件当时未存档，无法恢复，下游不得把本段当独立审查通过证据。

| 发现 | 严重度 | 处置 | 修在哪 |
| --- | --- | --- | --- |
| B1 合同形状未定、5 正例无清单 | blocker | 已修：合同对象 schema 字段写死；补五正五负用例表；D4 以子测试名为准 | 五要素可判变体 |
| B2 语义三态无判据 | blocker | 已修：补无候选、回执不可读、谓词抛错三条断言 | 语义三态补判 |
| H1 D1 空范围越权 | high | 已修：内侧面用 T001 负例证空；外侧/跨模块面各一条具名边；结论落 `dependency-edges.json` | D1 |
| H2 人话卡与覆盖表不一致 | high | 已修：两卡列出 A+B 共同项及各自交付物 | 每包人话卡 |
| H3 测试同步漏 `:64–65`/`:155` | high | 已修：列入写集与回退 | 切片 B |
| H4 空证据点 | high | 已修：K4/K8/K10/RR3/D5 给具名文件或命令 | 覆盖表/判据 |
| H5 D2/D3/D4 无子测试 | high | 已修：补测试矩阵 | 测试矩阵 |
| H6 T001 审查事实不符 | high | 已修：实际文件名、`authoritative:false`、018 major；9→10 | 前置交接 |
| H7 可执行例子无验收 | high | 已修：补 D6 并纳入 AC2 | 判据 D6/AC2 |
| H8 覆盖分母重复 | high | 已修：C1–C5 改为 R12 子点对照，不另计分母 | 拆包结论 |
| M1 K1 锚点混淆 | medium | 已修：分列规则正文锚与 t003-module-selector 读取锚，指针可 grep | K1 |
| M2 A 卡根本问题不一致 | medium | 已修：用第 2 段根因重写，包含需求用短名 | 每包人话卡 |
| M3 量级与写集不一致 | medium | 已修：1 处调用点，`run-command` 默认不改 | 根因与影响面 |

**第一轮**：快照 `breakdown-snapshot.md`，sha256 `334a066a47b62e3d3d4f9f4be3f3a91df289b2027fd721826904526368dbbea3`；结论 `needs_revision`，F1–F11 已全部改入第二版。

**第二轮**：快照 `breakdown-snapshot-v2.md`，sha256 `7ee8449ca78976c7a554ac8e1aeb2f1c3ec872c5ed7b2894ca0461df179c91ee`；结论 `needs_revision`，F3/F7/F9/F10 通过，其余与 N1–N6 逐条处置如下。

| 发现 | 严重度 | 处置 | 修在哪 |
| --- | --- | --- | --- |
| F1 覆盖表 17 条不互斥、C5 跨片 | medium | 已修：源分母改为 R12.1–6＋R21.1–6 共 12 条；C1–C5 另表映射；C5 只指 D2③/D5 | 拆包结论 |
| F2 五要素变体与代码不符 | blocker | 已修：按 `isSameInvocation` 只比 8 字段、未知键忽略、`isSameBytes` 非 Uint8Array 抛错重写；行号改 `:1202`/`:330`；`OUTPUT_SETTLEMENT_FAILED` 复用 T001 `equivalence.json` 断言，不记 incomplete | 五要素可判变体 |
| F3 回退撤掉 T001 接线 | high | 已修（第一轮）；本版补「若改谓词体，单独回退该函数」 | 根因与影响面·回滚 |
| F4 接线断言改动范围不足 | high | 已修：列明 `:59–60` 导入正则、`:96` 只导出两谓词、`:148–160` 内存负例；合同锚定为 `output-reuse.mjs` 的 `classifyCaptureOutput`，同步改这三处并保留删调用负例 | 切片 B + 判据 D4 |
| F5 D1 与扫描器能力不匹配、覆盖引用不一致 | high | 已修：D1 明写扫描器只作文本负例、真实解析由独立人逐条追；补 D5；C5→D2③/D5 | 判据编号 + 覆盖表 |
| F6 共享写主缺 t003-module-selector 接手、move-map、harness 矛盾 | high | 已修：t003-module-selector 在 A 之后接手 `#真实consumer与接缝`；move-map 进写主表；A 新建规则测试，T001 脚本只读参照 | 共享写主表 |
| F7 T001 第二条命令替换未具名 | medium | 通过：三文件 sha256 与 `probe.json`、主仓实测逐字一致 | 前置交接 |
| F8 写入锚与 t003-module-selector 读取锚错位、缺可执行例子 | high | 已修：A 在 `#专业规则与失败边界` 写规则，并在 `#真实consumer与接缝` 加一行指针；可执行例子给命令、输入 JSON 与期望输出 | 切片 A/B |
| F9 A→B 依赖理由失真 | medium | 通过（附注）：B 取 A 的规则二/规则四（C2/C4 只作对照编号，A 正文不另起 C 编号） | 依赖顺序 |
| F10 意图两处偏差 | medium | 通过：已删「生成/校验调用方」；主因已改 | 需求 21 四件、根因 |
| F11 不建清单缺第二套 harness | high | 已修：T001 `P2/T002` 脚本硬编码已删 worktree，只作只读参照；A 新建 `clean-architecture-rules.test.mjs` 作为本任务测试，不建通用回放工具 | 切片 A + 不建清单 |
| N1 合同锚未命名、D4 抓不到没做 | blocker | 已修：合同锚定为 `runtime/interface/output-reuse.mjs` 的 `classifyCaptureOutput` + `CAPTURE_SETTLEMENT_CONTRACT`；D4 增加「删合同导出/导入必须红」 | 五要素可判变体 |
| N2 文档交付无判据 | high | 已修：补 D5 独立读者按规则判三处代码 | 判据编号 |
| N3 D1 与扫描器能力不匹配 | high | 已修：同 F5，扫描器只作文本负例 | 判据编号 |
| N4 文件数量与 move-map 写主 | medium | 已修：运行时代码新增最多 1 个、测试新增 1 个；move-map 进写主表 | 量级 + 共享写主 |
| N5 D2③ 未点输入键与旧断言行 | medium | 已修：`receipt_ref`→`receiptRef`，`:2729–2730` 拒绝，`ORACLE-CAPTURE-EQUIV:159` 与接线断言分别红 | 判据 D2③ |
| N6 AC1/AC2 未绑卡面标题 | low | 已修：AC1＝「架构规则可判」，AC2＝「合同五要素可判」 | 拆包结论 |

**第三轮（规则生效前的最后一轮）**：快照 `breakdown-snapshot-v3.md`，sha256 `695af4d3a13f22b263bf753af8075f7c2a721beaa49dde0c72d4a7d4c889ac6e`；结论 `needs_revision`。按新规不再执行第四轮，处置完直接交 spec-maker 方案审。

| 发现 | 严重度 | 处置 | 修在哪 |
| --- | --- | --- | --- |
| N5 D2③ 第二红点不成立 | high | 已修：改用 `stage-evidence-contract.test.mjs:131–154` 的复用/错配用例；文本测试不承担输入断链红点 | 判据 D2③ |
| F2 漏 observed 失败早退 | medium | 已修：合同写「`timed_out`/`cancelled`/`error` 任一为真直接 false（`output-reuse.mjs:23`），再比 8 字段」 | 五要素形状行 |
| F8 例子只有正常跑 | medium | 已修：补复用与错配输入/期望；正常跑注明只核入口 | 可执行例子 |
| 共用 harness 注记 | medium | 已修：A 自包含、B 只读参照 T001，不建共用 harness | 共享写主表 |

### 前置交接验收（T001）

**结论：可消费，但先替换一处入口并记账，不阻塞语义基线核查。**

| 项 | 实测 | 判定 |
| --- | --- | --- |
| 交接首条命令（P1 冻结字节） | `shasum -a 256 -c …/SHA256SUMS` → 退出 0，20 行 OK | 通过 |
| 内层与接线测试 | `node --test tests/contract/clean-architecture-sample.node-test.mjs` → 退出 0，6/6 通过 | 通过 |
| 公开入口等价用例 | `npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --api=false` → 退出 0，4/4 通过（含 `ORACLE-CAPTURE-EQUIV`） | 通过 |
| 等价与异常断言 | T001 `build-code/P2/T002/equivalence.json` 的 21 项检查含 `OUTPUT_SETTLEMENT_FAILED` + `OUTPUT_REUSE_BYTES_DIFFER`；`equivalence.mjs:96–98` 是现成断言 | 通过：直接复用或转进 `tests/`，不再记 incomplete |
| 真实审查 | 实际文件是 `2026-12-09-014-build-code-phase-p1.json`、`2026-12-09-018-build-code-phase.json`；两份均 `authoritative:false`，018 有 major finding；不当作 T002 的通过证据，只作背景 | 已订正：不再写「四条 AC 均 pass」 |
| 交接第二条命令 | 入口写死已清理的 `workflowhub-clean-architecture-sample-20261209` worktree，按字面跑必失败 | 缺陷：T002 改用主仓入口并先核三文件摘要 |
| 交接缺件 | 缺用户逐字选择原件指针、改后待验提交 `4ec7a036`、首次整链输出行锚 | 补件；owner＝T001 原执行者 p2-dev |
| 候选清单摘要 | 文件名 `9936960…` 实为 `manifest.json` 的 sha256，不是正文 sha256（正文 `64b93236…`） | 记账：按正文摘要核对，避免误判错版 |
| 收口事实 | 10 条 step-evidence 走 readback 补录（`reader:"收口补录者"`）；`spec_analyze` 报 `STAGE_REFLECTION_MISSING`，任务根无 `main-agent-cost.md` | 真实收口缺口；owner＝收口补录者/主会话，不阻塞 T002 输入 |

**替换入口与三文件对账**（T002 复跑前必核）：

- 入口改用主仓：`/Users/Hugh/Hugh/Project/workflowhub/tools/cli/stage-runtime.mjs`；或本任务工作树同名文件（内容相同）。
- 三文件期望 sha256（与 T001 `build-code/P2/T003/probe.json` 的 `new.files` 逐字相等，T002 工作树已实测一致）：
  - `runtime/interface/output-reuse.mjs` → `0f67b0af30d0b4e4a1967e6018a5cf5e253085edbc0f17807dfe89e435ac5977`
  - `tools/cli/stage-runtime.mjs` → `5368b6104e1fe1d027bbd331fe8f0eb34fb73ed34daca3bf192adacb3d9828ad`
  - `runtime/interface/run-command.mjs` → `75b4c9feb4003dedf83524778d11d5b3541876a51baaa6f11a0507d9564cb780`
- 复跑时先 `shasum -a 256` 核这三行；任一不等则停，回 T001 原执行者补同一链，不拿旧摘要继续。

**处理**：T002 消费四件主体；交接第二条命令改用主仓入口并留 sha256 对账；上述缺陷写进第 5 段跨包风险，回 T001 原执行者补同一链，不自行改 T001 任务根原件。

### 原话与答复索引

| 用途 | 原件 |
| --- | --- |
| 用户全部原话 | `quality/evidence/raw-requirements/2026-12-08-user-all-words.md`（sha256 `b7915d91…`） |
| 规划缺口复盘 | `quality/evidence/raw-requirements/2026-12-08-planning-gap-report.md`（sha256 `ae4fa36c…`） |
| 交付质量复盘 | `quality/evidence/raw-requirements/2026-12-08-delivery-quality-report.md`（sha256 `db78d694…`） |
| 档位原答 | `quality/evidence/decision-log-refs/talk/01-task-tier.json` |
| 归档规划书与任务卡 | `specs/archive/clean-architecture-quality-plan-20261208/prd.md`、`tasks/T002-模块边界与共同规则.md` |
| 归档决策 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md` 需求 12、需求 21、依赖消费点、OI-2 |
| T001 交接 | `quality/evidence/t001-sample-comparison.md#样板交接`（在 T001 任务根，绝对路径见第 6 段） |
| T001 五条试行规则 | `quality/evidence/t001-trial-rules.md`（在 T001 任务根） |

### 步骤执行状态（make-decision 普通路线）

| 步骤 | 状态 | 证据或缺口 |
| --- | --- | --- |
| 1 入口与级别 | 已完成 | 用户选择「普通」；原 ref `quality/evidence/decision-log-refs/talk/01-task-tier.json` |
| 2 完整大纲与拆包 | 已完成 | 三节落 `quality/evidence/breakdown/2026-12-09-breakdown.md`：意图翻译、25 条覆盖、两包人话卡 |
| 3 内部调研与真实问答 | 已完成 | 三路只读调研原件 `quality/evidence/research/2026-12-09-internal-research.md` 与 `readouts/`；外部未触发，理由在同文件 |
| 4 逐模块收敛 | 已完成（设计） | 两包 Phase 与两路审查；两包方案卡 `quality/evidence/convergence-cards.md`；收敛台账 `quality/evidence/decision-log-refs/convergence-checklist.md`（普通路线八字段指针，不写 D/WP/AC 代币）；build-code 实施未开始 |
| 5 写方案与 Phase | 已完成 | `spec.md`、`phases/index.md`、P1/P2 已落盘；材料检查剩 P1/P2 readiness 原件，属 build-code 首步生成，owner＝计划负责人 |
| 6 一次方案审 | 已完成（一次） | 两路原件：`quality/reviews/2026-12-09-step6-full-set-doc-review.md`（F1–F20）、`quality/reviews/2026-12-09-step6-overall-review.md`（O1–O12＋五条异议）；处置见 `quality/evidence/make-decision/step6/dispositions.md`；按用户口径审查只做一次，复验不再加轮次 |
| 7 一次确认 | 已完成 | 用户原话「改完一致性核对没问题就可以收口」；原件 `quality/evidence/human-confirmations/2026-12-09-step7-confirm.md`，含收口条件与未授权项 |
| 8 一致性核对 | 已完成 | 原件 `quality/evidence/spec-analyze/2026-12-09-preconfirm-consistency.md`：三物齐、8 行 AC 全 `未发生`（实施未开始，不算缺口）、真缺口 14 条、未处置阻断 0；G1–G14 已逐条处置或具名 |
| 9 反思与交接 | 已完成 | 复盘 `quality/evidence/reflection/2026-12-09-make-decision.md`；交接 `quality/evidence/handoff/2026-12-09-make-decision-handoff.md`＋`quality/evidence/p9/make-decision-handoff.json`；本阶段未实施、未提交 |

**第 6 步两路审查与处置（2026-12-09）**

| 路 | 原件 | 结论 | 处置 |
| --- | --- | --- | --- |
| 第二路 全套文件审 | `quality/reviews/2026-12-09-step6-full-set-doc-review.md` | needs_revision（1 blocker＋7 high＋8 medium＋4 low） | F1–F20 逐条处置见 `quality/evidence/make-decision/step6/dispositions.md`；已全部落到材料 |
| 第一路 整体方案审 | `quality/reviews/2026-12-09-step6-overall-review.md` | needs_revision（3 blocker＋若干 high/medium/low） | O1 接线断言归属、O2 坐标改节锚、O3 合同只留 P2 正本、O4 下游统一 `t003-module-selector`、O5 P2 开工读 A 的规则锚、O6 AC1 追加两项进通过/失败、O7 旧行为补唯一例外、O8 写主具名与页 owner 交接、O9 主仓改动不属本任务、O10 追踪表 oracle 已消解、O11 意图四件去重并补回两句、O12 未决与 Done 对齐；五条对 F2/F7/F11/F12/F18 的异议同批改 |
| 复验 | 不重开审查，只由原审者复验受影响面 | 待回 | 材料冻结后再交 |

## 3. 包目录

- 收敛清单：`quality/evidence/decision-log-refs/convergence-checklist.md`（当前唯一版本）
- 两包方案卡：`quality/evidence/convergence-cards.md`

| 包 | 名称 | 权威文件 | 写集要点 |
| --- | --- | --- | --- |
| 包 1 | 规则与反例 | `phases/P1-规则与反例.md` | `specs/backend/architecture.md`、规则测试、`quality/tests/dependency-edges.json` |
| 包 2 | 合同与同源 | `phases/P2-合同与同源.md` | `specs/api/contract.md`、`output-reuse.mjs`、CLI 捕获结算、两个既有契约测试、新合同测试、`docs/architecture/move-map.json` |

### 切片 A：规则与反例（AC1）

- **结果**：`specs/backend/architecture.md#专业规则与失败边界` 写出五条可判规则、依赖复验方法与纯查询豁免边界；另在 `#真实consumer与接缝` 加一行指针（派生写点：t003-module-selector 开工只读该节；t003-module-selector 接手后只追加用法，不改指针）；四个反例各有一条可复跑的红/绿对照。
- **独立消费者**：t003-module-selector 的模块选择与旧调用核对；T007 的规划强制点；T011 的回归引用。
- **不做什么**：不建全仓目录体系；不迁移旧代码；不新增阶段或运行时 gate。
- **依赖**：T001 交接节的真实入口、五条试行规则与成本读数。
- **验收**：AC1；D1 + D2①–④ + D5；C1–C5 逐条可指。
- **测试放置**：四反例与依赖扫描放新测试文件 `tests/contract/clean-architecture-rules.test.mjs`，不碰切片 B 的两个既有契约测试文件；T001 `build-code/P2/T002/` 的脚本只作只读参照（硬编码已删 worktree，不能直接运行），不建通用回放工具。
- **回退**：只回退该节正文、指针与新增测试文件，不动公共命令与历史原件。

### 切片 B：合同与同源（AC2）

- **结果**：`specs/api/contract.md#专业规则与失败边界` 写出合同正本选择与冲突判法；`runtime/interface/output-reuse.mjs` 有一份五要素合同（`classifyCaptureOutput` + `CAPTURE_SETTLEMENT_CONTRACT`）；真实 caller 与针对性测试引用同一个符号；交一条可复制的可执行例子。
- **独立消费者**：t003-module-selector 的模块入口核对与可执行例子；T006 的术语与合同指针；T008/T009 的语义与状态判据。
- **不做什么**：不统一所有模块；不建文档生成体系；不在 `api/contract.md` 复制模块字段。
- **依赖**：切片 A 的规则二（内侧声明接口）与规则四（技术留外侧、入口唯一装配）；`specs/api/contract.md` 现有 owner 交接。
- **验收**：AC2；D3 + D4 + D6；五要素 5 正例 + 5 负例；冲突副本拒认；删合同导出/导入必须红；可执行例子三情形。
- **测试断言同步**：T002 可改 `tests/contract/clean-architecture-sample.node-test.mjs` 的四处：`:59–60` 导入正则、`:64–65` 体内谓词断言、`:96`「只导出两谓词」、`:148–160`/`:155` 内存负例；旧断言要求 `captureOutputSettlement` 体内直接出现 `isSameInvocation(` 与 `isSameBytes(`；若抽出 `classifyCaptureOutput`，改为断言「`captureOutputSettlement` 调用 `classifyCaptureOutput`」＋「`classifyCaptureOutput` 调用两谓词」＋「模块导出含新符号」，并在隔离副本删调用时仍红。旧/新断言文本进 Phase 原件；`ORACLE-CAPTURE-EQUIV:159` 冻结为只读，B 只追加新测试，不改它的固定预期；D2③ 不把它列为可改写项。
- **可执行例子**：`api/contract.md#专业规则与失败边界` 给一条可复制的 `verify --action=execute` 命令、输入 JSON 形状与期望输出（`exit_code`、`output_ref`、`receipt_ref`、`output_disposition`），入口用主仓路径并标 sha256 对账；不复用 T001 已删 worktree 路径。例子正文见第 5 段「可执行例子」。
- **写集锚**：以消费者 t003-module-selector 实际读取的 `specs/api/contract.md#专业规则与失败边界` 为准；`#依据与职责` 只加一句指针；`#反例与核对` 放冲突副本判法。`runtime/interface/run-command.mjs` 默认移出写集；只有 spec-maker 证明合同声明必须在该文件 import 时才加入，并写明改哪一行、由 D3/D4 哪条判据验收。
- **回退**：撤新增结算判定与调用改动，保留 T001 两谓词接线；删新声明与测试；把 | `clean-architecture-sample.node-test.mjs:59–60/:64–65/:96/:148–160/:155` 与 `stage-evidence-contract.test.mjs` 的既有断言恢复为改前字节，删 B 新增断言，再跑一次接线测试绿；恢复 move-map 条目。

### 每包人话卡

**包 A：规则与反例**

① 这个包解决什么根本问题：现在墙上只有一句「业务在里面、技术在外面」，开发者拿它判不了一段真实代码到底合不合规；四个坏例子也没有固定判据。
② 为什么这么解决：不这么做，t003-module-selector 无法按规则选模块，旧调用断了没人发现；被否替代 C（只补入口导航）的代价是调用方仍要跨三处找答案。
③ 这个包包含哪些需求：R12.1–R12.6（依赖朝里、纯查询不硬凑、只依赖接口、真实调用方、模块按业务分、从内到外写）；RR1/RR2 的规则部分；K1/K3/K6/K7/K10；两包共同项见下表「两包共同项与各自交付半边」。
④ 为什么这些需求能放在一个包里：共用同一个问题——规范缺可判条款。

**包 B：合同与同源**

① 这个包解决什么根本问题：模块合同散在代码、测试和文档里，调用方和测试各读一份。
② 为什么这么解决：不这么做，改一个字段断一片；被否替代 B（独立生成链）的代价是新增构建、分发、兼容和过期检查。
③ 这个包包含哪些需求：R21.1–R21.6（身份、形状、语义、异常、状态、同源引用）；RR1/RR2/RR3 的合同部分；K2/K4/K5/K8/K9；两包共同项见下表「两包共同项与各自交付半边」。
④ 为什么这些需求能放在一个包里：共用同一个问题——合同缺唯一正本。

**两包共同项与各自交付半边（唯一清单）**

| 共同项 | 包 A 交什么 | 包 B 交什么 |
| --- | --- | --- |
| K1 落点 | 规则正文锚与 t003-module-selector 读取锚的一行指针 | 合同正本锚与例子 |
| K3 四反例 | 四反例与规则测试 | 合同破坏变体 |
| K4 三方案取舍 | 规则侧取舍与推翻条件 | 合同侧取舍与推翻条件 |
| K8 旧路退出 | 规则侧「不退回旧文档」判据 | 旧副本前后对照与退出记录 |
| K9 文档三分工 | 后端规则页正文 | 接口页合同判法与模块入口指针 |
| K10 宪法读法 | 逐条读法与结论 | 逐条读法与结论 |

## 4. 每包设计

本段在逐包收敛时由同一 spec-maker 实例补齐；当前只记已定判断与未决，不提前锁实现。
本段两个 `### 4.n` 是权威模块集合；`## 3. 包目录` 只是导航。

### 4.1 规则与反例（包 1）

- 目标：交 AC-ARCH-001——开发者只读 `specs/backend/architecture.md#专业规则与失败边界` 就能对捕获链真实代码指出内层判断、外层读写、装配点与纯查询，并说出四个反例各违反哪条。
- 边界：只写规则正文与指针、新增规则测试与四反例、给依赖三面结论；不建全仓目录体系，不迁移旧代码，不新增阶段或运行时 gate。
- 方案与取舍：规则落 `specs/backend/architecture.md#专业规则与失败边界`，`#真实consumer与接缝` 加一行指针；依赖检查用 T001 链内扫描器作文本负例，真实解析由独立验收者逐条追；四反例映射捕获链真实输入/输出；方案 A/B/C 取舍见第 2 段「修复选项」。
- 验收：AC1；D1＋D2①–④＋D5；C1–C5 逐条可指。
- 风险：规则写成口号、依赖面用文本扫描冒充真实解析、四反例任一不红。
- 依赖：T001 交接节的真实入口、五条试行规则与成本读数。
- 消费者：t003-module-selector 选模块与旧调用、T007 规划强制点、T011 回归引用。
- 未决/无：无。
- 状态：已收敛（设计）；实现见 `phases/P1-规则与反例.md`。

### 4.2 合同与同源（包 2）

- 目标：交 AC-CONTRACT-002——调用方与针对性测试从同一份合同声明判出复用、错配、未知；五要素 5 正 5 负逐个可判；冲突副本被拒认。
- 边界：`api/contract.md` 写合同正本选择与冲突判法；`runtime/interface/output-reuse.mjs` 落 `classifyCaptureOutput` 与 `CAPTURE_SETTLEMENT_CONTRACT`；改 `captureOutputSettlement` 调用；同步两个既有测试；交可执行例子。不统一所有模块，不建文档生成体系。
- 方案与取舍：合同字段只留 `output-reuse.mjs`；`api/contract.md#专业规则与失败边界` 只教找法与冲突判法；选中模块以 T001 交接节点名的内层与两处调用为准；被否替代 B（独立生成链）的代价是新增构建、分发、兼容与过期检查。
- 验收：AC2；D3＋D4＋D6；五正五负、冲突副本、删导出/导入红、可执行例子三情形。
- 风险：合同对象变成文档副本、没有两个真实消费者；测试改绿但没证明同源。
- 依赖：包 1 的规则二、规则四；`specs/api/contract.md` 现有 owner 交接。
- 消费者：t003-module-selector 模块入口核对与可执行例子、T006 术语与合同指针、T008/T009 语义与状态判据。
- 未决/无：无。
- 状态：已收敛（设计）；实现见 `phases/P2-合同与同源.md`。

（早期按「切片 A/B」记的三条判断已并入上面的 4.1／4.2；其中「切片 B 未决」一条已由 P2 卡定稿消解，不再作为未决项。）

## 5. 跨包共享

### 共享接口

- `runtime/interface/output-reuse.mjs`：内层谓词、`classifyCaptureOutput` 与 `CAPTURE_SETTLEMENT_CONTRACT`；两处调用点共用。
- `specs/backend/architecture.md#专业规则与失败边界`：五条规则的唯一正文；切片 B 的合同说明只链接，不复制。
- `specs/api/contract.md#专业规则与失败边界`：合同找法与冲突判法的唯一正文；模块字段留在模块入口。

### 共享写主与后写者重读

| 共享资源 | 写主 | 接手人 | 接手从哪一步继续 |
| --- | --- | --- | --- |
| `specs/backend/architecture.md#专业规则与失败边界` | 切片 A 实施者 | 无并行写者 | A 先写五规则与 D5 判据 |
| `specs/backend/architecture.md` 页 owner 交接 | 原架构 owner → P1 实施者（P1 开工时交接，原 owner 不再写该页） | P1 实施者 | 交接记录即本行；改前先重读当前字节 |
| `specs/api/contract.md` 页 owner 交接 | public runtime 及 task API owner → P2 实施者（P2 开工时交接） | P2 实施者 | 交接记录即本行；改前先重读当前字节 |
| `specs/backend/architecture.md#真实consumer与接缝` | 切片 A 只加指针；下游 `t003-module-selector` 后续加用法 | `t003-module-selector` | A 的指针落盘后，t003-module-selector 重读 A 当前字节，只追加「从业务问题查模块」用法，不改五规则节 |
| `specs/api/contract.md#专业规则与失败边界` | 切片 B 实施者 | 无并行写者；t003-module-selector/T006 只读 | B 先定锚，再补指针与反例 |
| `runtime/interface/output-reuse.mjs` | 切片 B 实施者 | 无并行写者 | 先加 `classifyCaptureOutput` 与合同声明，再接两处调用 |
| `tools/cli/stage-runtime.mjs` | 切片 B 实施者 | 无并行写者 | 接 `captureOutputSettlement` 的调用改动 |
| `runtime/interface/run-command.mjs` | 默认不改；若合同声明必须在此 import，切片 B 实施者 | 无并行写者 | 只换 import 来源，保留 `settleOutputReference` 写保护，由 D3/D4 验收 |
| `tests/contract/clean-architecture-rules.test.mjs`（A 新增） | 切片 A 实施者 | 切片 B 只读（唯一例外见下一行） | A 先写依赖扫描与四反例；B 复用其隔离副本，不改 A 的其余断言 |
| 同上文件的「接线形状」一条断言（D2③b） | 切片 A 实施者先写；P2 落地后由 `pkg-b-dev` 同批改 | `pkg-b-dev` | P2 开工时读到本节；落地时把该条改成与 P2 接线断言同源（生产侧＝CLI 调用 `classifyCaptureOutput`、该函数体调两谓词），A 的其它断言不动 |
| `tests/contract/clean-architecture-sample.node-test.mjs` | 切片 B 实施者 | 切片 A 不改此文件 | B 先改导出/导入/负例三处断言，再跑 A 的四反例确认仍红 |
| `tests/contract/stage-evidence-contract.test.mjs` | 切片 B 实施者 | 切片 A 不改此文件 | 补五要素变体与 `ORACLE-CAPTURE-EQUIV` 预期 |
| `docs/architecture/move-map.json` | `runtime/interface owner`（该文件该条现有 owner） | 切片 B 只填 `output-reuse` 一条的四字段，写前重读该 owner 当前字节 | 若新增运行时代码文件，`runtime/interface owner` 先登记职责/consumer/删除条件，B 再写；B 不是该文件写主 |
| A 规则测试与 B 的 D3 回放 | 各自自包含 | 无共用写主 | A 用 `clean-architecture-rules.test.mjs`；B 只读参照 T001 `quality/evidence/build-code/P2/T002/` 的脚本，不互相导入，不建共用 harness |

### 可执行例子（写进 `api/contract.md#专业规则与失败边界`）

正本只有一处：`phases/P2-合同与同源.md` 的「最小可复制例子」——cwd＝本任务工作树、入口用相对路径 `tools/cli/stage-runtime.mjs`，三情形完整输入见任务根 `quality/tests/d6-executable-example.md`（P2 实施时产出）。本段早先记录的命令口径（`<F>/worktree`、主仓绝对入口、T001 交接节的 env）是历史记录，不作复跑依据。

三种输入与期望（只作形状参考，命令以正本为准）：

| 情形 | 输入 JSON | 期望 |
| --- | --- | --- |
| 正常跑（只核入口） | `{"argv":["/usr/local/bin/node","-e","console.log(\"p1-baseline-exit-0\");process.exit(0)"],"slug":"p2-handoff-normal"}` | 退出 0；新 `output_ref`/`receipt_ref`；无 `output_disposition`（本情形不建 settlement，只证入口与出件） |
| 复用 | 同上 argv，`slug:"p2-handoff-reuse"`，`receipt_ref`/`output_ref` 取正常跑的返回值 | 退出 0；`output_ref` 与正常跑相同；`receipt_ref` 新；`output_disposition` 为 `reused: <正常跑的 output_ref> (same bytes)` |
| 错配 | 同上 argv，`slug:"p2-handoff-mismatch"`，`receipt_ref` 取正常跑，`output_ref` 取 `other` 跑（argv 换成 `p1-baseline-other-original`，slug `p2-handoff-other`） | 退出 0；新 `output_ref`；`output_disposition` 为 `deduplication: unknown (candidate receipt/ref mismatch)`；旧输出字节不变 |

### 数据与放置约定

- 不改七类公共命令（doctor/status/run/review/verify/confirm/authorize）、用户配置、task 格式、历史原件。
- 新增运行时代码先在 `docs/architecture/move-map.json` 登记职责与消费者；复用原位置保原登记。

### 依赖顺序

- 切片 A → 切片 B：B 读取 A 的规则二（内侧声明接口，对照编号 C2）与规则四（技术实现留外侧、入口唯一装配，对照编号 C4）两条模块边界与装配判据，只链接不复制；B 的合同身份与边界直接引用 A 的锚；P2 开工就绪表有一条读数证明这两节可读。
- 切片 B 内部：先合同声明，再两处调用同源，再测试；测试与调用同批改，避免中间态假绿。

### 跨包风险

- **T001 交接缺件**：第二条命令入口已删；缺用户选择指针、改后提交与输出行锚；候选清单摘要口径。owner＝T001 原执行者，T002 先替换入口并记账，不复制缺陷。
- **合同过度设计**：若新声明没有两个真实消费者，或只是文档副本，判方案 C 并缩范围。
- **依赖检查误判**：算不出的动态装载追配置或标 `unknown`，受影响边不签通过；文本扫描器不冒充真实目标解析。
- **范围膨胀**：只做选中模块一处；全仓迁移与统一所有模块留给 t003-module-selector/T005/T011。

### 退役与不建清单

- 不新建 domain/application/infrastructure 目录体系（P-009 拒绝固定层数、目录、端口数）。
- 不新增规格生成链（方案 B 仅当多消费端已持冲突副本且有固定构建与 owner 才重比）。
- 不新建全仓依赖检查器；复用并扩展现有链内扫描器。
- 不建第二套隔离副本/回放标记通用工具；T001 `quality/evidence/build-code/P2/T002/` 只作只读参照，A 的规则测试自包含。
- 旧副本只在消费者与测试改同源、前后对照均过时由原 owner 物理退旧；无接手人时保旧路并标出处。

## 6. 证据索引

| 用途 | 原件 |
| --- | --- |
| 本任务决策日志 | `specs/clean-architecture-module-boundary-20261209/decision-log.md` |
| 档位原答 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-module-boundary-20261209/quality/evidence/decision-log-refs/talk/01-task-tier.json` |
| 原始需求（三份） | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-module-boundary-20261209/quality/evidence/raw-requirements/` |
| T001 交接节 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/t001-sample-comparison.md#样板交接` |
| T001 五条试行规则 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/t001-trial-rules.md` |
| T001 改前基线 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/t001-baseline-9936960ccb7bfdb27bf52586788ae060aa1407a50e95dacd25e9f158a7c80018.md` |
| T001 收口事实 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/facts.jsonl` |
| T001 探针记录（三文件 sha256） | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/build-code/P2/T003/probe.json` |
| 归档规划书 | `specs/archive/clean-architecture-quality-plan-20261208/prd.md` |
| T002 任务卡 | `specs/archive/clean-architecture-quality-plan-20261208/tasks/T002-模块边界与共同规则.md` |
| 归档决策日志 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md` |
| 包级开工输入快照 | `specs/clean-architecture-module-boundary-20261209/context/`（`shared-context.md`、`package-A-brief.md`、`package-B-brief.md`）；只是输入快照，权威仍是本日志、`spec.md` 与两份 Phase |
| 收敛清单 | `quality/evidence/decision-log-refs/convergence-checklist.md`（任务根） |
| 主仓未提交改动（不属于本任务） | 主仓 `/Users/Hugh/Hugh/Project/workflowhub` 的 `skills/task-breakdown/SKILL.md`（+4/−2，内容为「方向审只执行一次」）。它是独立的规范修订，不在 P1/P2 写集、不在影响面与量级；本任务实施只在任务工作树（HEAD `2544ac2f`，除材料目录外零改动）。owner＝主会话，去向＝由它自己的规范任务提交，不并入 T002。 |
| 目标规则正文 | `specs/backend/architecture.md`、`specs/api/contract.md` |
| 目标内层模块 | `runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs:1179`（判断体 `:1200–1208`）、`runtime/interface/run-command.mjs:240–270` |
| 目标测试 | `tests/contract/clean-architecture-sample.node-test.mjs`、`tests/contract/stage-evidence-contract.test.mjs` |
| 包 A Phase 与审查 | `specs/clean-architecture-module-boundary-20261209/phases/P1-规则与反例.md`；任务根 `quality/evidence/build-code/P1/`；`quality/reviews/2026-12-09-001-make-decision-detail.json`、`2026-12-09-006-make-decision-detail.json` |
| 包 B Phase 与审查 | `specs/clean-architecture-module-boundary-20261209/phases/P2-合同与同源.md`；任务根 `quality/evidence/make-decision/P2/pkg-b-spec-maker/review/`；`quality/reviews/2026-12-09-003-make-decision-detail.json` |

### 复现命令读数

| 命令 | 读数 |
| --- | --- |
| `grep -n "专业规则与失败边界" -A3 specs/backend/architecture.md` | 只有一句窄接口约束（第 13 行） |
| `grep -rln "dependency.direction\|依赖方向\|import.*边界" tools/ runtime/ tests/ --include=*.mjs` | 无仓库级依赖方向检查器；命中两份无关文件 |
| `grep -rn "五要素\|classifyCaptureOutput\|capture.*contract" runtime/interface/output-reuse.mjs tools/cli/stage-runtime.mjs tests/contract/clean-architecture-sample.node-test.mjs` | 零命中 |
| `node --test tests/contract/clean-architecture-sample.node-test.mjs` | 退出 0，6/6 通过 |
| `shasum -a 256 -c …/SHA256SUMS`（T001 交接首条） | 退出 0，20 行 OK |
| `shasum -a 256 runtime/interface/output-reuse.mjs tools/cli/stage-runtime.mjs runtime/interface/run-command.mjs` | 与 T001 `probe.json` 的 `new.files` 三行逐字一致 |

## 7. spec-maker 包 A（P1）交付索引（2026-12-09 追加）

- **Phase**：`phases/P1-规则与反例.md`；AC＝AC-ARCH-001；FR＝FR-ARCH-001、FR-ARCH-002。
- **业务产物**：`specs/backend/architecture.md#专业规则与失败边界`（五条规则、依赖复验方法、纯查询豁免）、`#真实consumer与接缝` 一行指针；`tests/contract/clean-architecture-rules.test.mjs`；`quality/tests/dependency-edges.json`；`quality/tests/d5-reader-readback.md`。
- **证据根**：`quality/evidence/build-code/P1/`（intent-gate、intake、converge、clarify、selfcheck、review-disposition、readiness、acceptance/AC-ARCH-001/face-1..3）。
- **审查原件**：同源 `quality/reviews/2026-12-09-001-make-decision-detail.json`；异源 `quality/reviews/2026-12-09-006-make-decision-detail.json`。
- **未决**：D2③ 用真实公开入口等价演示、不改包 B 既有测试（owner＝本 Phase 与独立审查者）；T001 交接第二条命令入口过期（owner＝T001 p2-dev）。`spec.md` 追踪表缺 P1/T002、P1/T003 行已消解（2026-12-09 第 6 步文件审 F5 记录，当前表有这三行）。
