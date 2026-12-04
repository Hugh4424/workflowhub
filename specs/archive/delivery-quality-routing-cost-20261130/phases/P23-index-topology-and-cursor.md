<a id="phase-P23"></a>

# Phase P23 — 索引能排出无环顺序与真实并行组，游标不被当成基线

本文件写给本 Phase 的实施者、独立审查者与下游（build-code 执行者、接手的计划作者）。
读完要能说清：索引的依赖列怎么排、排不出怎么办、可并行组从哪算、游标为什么不能当基线。
本卡的判定器只有一个：**只拿 `phases/index.md` 的依赖列排一次拓扑序，排得出且能读出可并行组；
并行时各自的回执与基线可读，游标没被当成基线。**
「两个 Phase 的记录互不覆盖」不在本卡——那是 P24 的 AC-ROUTE-030（同一 build-code stage 内的分键）；
两张卡各写一句同一分工，不互相冒领。
本卡把新增验收写成 AC-ROUTE-029，原名见末节，追加 owner=lead；本卡不改 `spec.md`。
本卡是设计卡：拓扑序读数来自当前索引，真并行尚未发生，没发生的面按 `incomplete` 记。

## 为什么现在做，依据是什么？

两个 Phase 并行时，进度只有一处可读、收口又拿它当基线；切卡按文件耦合切，并行度掉到 1–2 路。
**「后写覆盖前写」这一面归 P24**（真实缺陷面是同一 build-code stage 内多个 Phase 共用那一个游标，
见 `decision-log.md` 第 3 段末的实测更正）；本卡只做不碰宪法的三句。逐条实读（`575c9f61`）：

- `CONSTITUTION.md:174` **现已写「进度位置按阶段分键：每个阶段只在自己那条 stage row 上保存自己的进度游标……同一阶段内多个 Phase 并行时各按自己的 Phase 分开存、读时按自己那一份读，后写者不覆盖先写者」**
  （2026-12-04 实测当前字节；**原卡写的「只保存一个游标、所以分键是 P24 的事」是 `bc42d684` 之前的字节，已过期**——
  那个改动早于本卡基线 `bae0e99e`，所以本卡开工时宪法已经是分键写法）。
  `tools/cli/check-stage-steps.mjs:3055` 都按「一条 stage row 的一个游标」读，**没有分键字段**。
  分键是宪法级改动，不在本卡（见 P24）。
- `phases/index.md:10-31` 已有「依赖」与「写入集」两列，导航段写明「写入集列是新同仓卡完整路径集合的唯一作者输入」；
  无环序与冲突图都能从现有两列算出，**不需要新增字段**。
- 本任务当前索引 24 行（P1–P20 加 P21、P22、本卡、P24；`wc -l phases/index.md` 读 **64** 行、表体 24 行（2026-12-04 实测；原写 62 是加导航行之前的读数））里，`skills/spec-plan/templates/phase-template.md` 被四张卡写、
  `workflows/make-decision/SKILL.md` 被多张卡写——这是 B-5／C-1 的实测来源。
- `skills/task-breakdown/SKILL.md#breakdown-package` 明写「包的边界不按改哪些文件判；两包改同一批文件
  不构成拆开理由，反而应合成一个包」——所以冲突图只能排期，不能定包界（本卡的一处保留）。

- **结果**：只拿索引两列能排出无环顺序与可并行组；并行时每张卡带自己的基线与回执，收口不读游标；
  冲突图只用于排期，不用来定包界。
- **非目标**：不改宪法（P24）；不新增字段；不改历史 20 行数据；不改 A-8（下游受控扮演无正本，登记未决）。
- **与其它 Phase 的区别**：P21 判「写得出卡」，P22 判「坏材料变红」，本卡判「排得出、不互相覆盖」。
- **依据**：`decision-log.md` 包 15 的 D-1…D-4；意图原件 `2026-12-03-260-intents-n040-n049.md`。

### 为什么这是一张卡？

S1：两条需求共用同一条验收判据——**只拿索引能读出可执行的排期**（无环序＋可并行组＋游标不被当基线）。
S2：N-047 排出顺序、N-042 排出并行路数，判定时必须看到对方的产出（顺序与并行组在同一张表上才判得了）。
S4：单拆任一条，索引上的可观察变化都不完整（只有顺序没有并行组，或反之）。
所以一张卡、两张任务卡；不并进 P21（P21 的判定器不产生并行现场），也不并进 P22（材料不坏，喂不出红）。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-042 | 并行时不许互相覆盖 | `decision-log.md#工作包-15切卡与并行排得出` | 并行真的能并；不是允许并行 | `并行执行者`｜两个 Phase 同时开工｜`phases/index.md` 与各自回执｜后写者读到自己的键、不覆盖他人｜不改宪法 | T001/T002 |
| N-047 | 切卡时不许产生依赖环 | 同上 | 排得出才算切对；图不等于可排 | `切卡作者`｜切完那一刻｜`phases/index.md` 依赖列｜排出无环序，排不出即合并｜不靠「看起来分了先后」 | T001/T002 |

不承接：A-8（下游受控扮演）无意图正本，登记未决，owner=lead；N-055 归 P24（宪法级，单独验证）。

## 设计必须逐条有源（唯一判据）

1. **每条设计必须有源**：两张任务卡每处改动都指到 N-042 或 N-047。
2. **删除测试**：「把它删掉，哪条原需受损？」答不出就删。
3. **派发前先做内部调研**：已有依赖列与写入集列（`index.md:10-31`）、已有 `phase_progress` 单游标
   （`stage-runtime.mjs:730`、`check-stage-steps.mjs:3055`）、已有 `run-phase` 三处口径。
   不能复用：新增「并行组」字段（会变成第二份排期权威），或改宪法分键（P24 的事）。
4. **明令禁止的形态**：新增字段或第二套排期账本；把冲突图当包界判据。
5. **本卡无源增量自查**：

| 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 「切完立刻排拓扑序、排不出即合并」正文 | N-047 | 删后切完不排，环留到执行期 | 保留 |
| 索引导航段「可并行组」一行 | N-042 | 删后仍按文件耦合排队 | 保留 |
| 游标三句（只记最近一次／收口读回执／不得当基线） | N-042 | 删后后写覆盖前写被当事实 | 保留 |
| 冲突图只排期不判包界一句 | N-042 | 删后照原文读会把判据反过来用 | 保留 |
| 新增「并行组」字段或第二账本 | 无源 | 删掉不损原需 | 不建 |

## 这一 Phase 交出什么？

一句话：计划作者切完卡能当场排出无环顺序与可并行组；执行者并行开工后有各自的基线与回执，收口不读游标。

- **本 Phase 结果**：索引能读出排期，`run-phase` 写死游标三句，`spec-plan` 写死切完即排。
- **非目标**：不改宪法；不新增字段；不改历史 20 行；不做 P24 的分键。
- **与相邻 Phase 的边界**：P21 交回字段名与写集列写法；本卡按它算冲突图。**P22 与本卡串行，不是无先后**（2026-12-04 异源审查 finding 4 修正）：两卡共享 `skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/run-phase/SKILL.md` 三处，索引里本卡依赖 P22；并行会同时改同一批文件、覆盖前写者字节。
- **改动前**（`575c9f61` 实读）：`phases/index.md` 表体 21 行（P1–P20 加当时已落的三行）、两列俱在；`grep -c phase_progress CONSTITUTION.md` = 1（`:174`）；
  `check-stage-steps.mjs:3055` 按单游标读；索引里没有「可并行组」字样。
- **改动后**：索引导航段有一行可并行组；`spec-plan` 有「切完排一次拓扑序」；`run-phase` 有三句游标口径；
  `task-breakdown` 有一句「冲突图只排期」。
- **主要风险**：导航段那一行会被后写者按旧模板重渲染洗掉。替代走法（不选，代价写明）：
  派生值不落正文、每次现算。代价是读者要自己跑一次才知道哪几路可并行，而实测没人会跑。
- **下一步**：lead 指定唯一实施者与独立判者；**本卡必须在 P22 交回之后开工**，开工第一步重读那三处当前字节（不是与 P22 并行落卡——原写「可并行」与 §派发预算的「与 P22 串行」自相矛盾，已删）。
- **动手前必读**：`phases/index.md:1-58`、`skills/spec-plan/SKILL.md` 的索引与拆卡节、`skills/run-phase/SKILL.md` 的游标节、
  `skills/task-breakdown/SKILL.md#breakdown-package`。
- **未决事实**：「可并行组」落正文还是派生值：owner=索引写者（导航 owner），时点=本卡执行前；
  未定时按「落正文一行」执行，并把洗掉风险写进本卡风险段。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/readiness-p23-head.output | 机器 | 计划负责人 |
| `shasum -a 256 tests/contract/phase-index-write-authority.test.mjs` | 0 | quality/tests/readiness-p23-index.output | 机器 | 唯一实施者；独立测试者复读 |
| 人工核：索引表体 24 行依赖列可解析、无孤儿 | 全部可解析 | quality/evidence/build-code/P23/topology-before.md | 人 | 计划负责人 |

## 这一 Phase 给谁用，什么时候用？

> `p23-scheduler`｜本卡最后变更落盘后、要判「排不排得出」那一刻｜`phases/index.md` 的依赖列与写入集列｜读出无环序与可并行组｜不改历史行。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `phases/index.md:10-31` | 排拓扑序、算可并行组 | 写卡前 |
| `skills/spec-plan/SKILL.md` 索引与拆卡节 | 写「切完即排」与冲突图口径 | 写卡前 |
| `skills/run-phase/SKILL.md` 游标节 | 写三句口径 | 写卡前 |
| `skills/task-breakdown/SKILL.md#breakdown-package` | 冲突图只排期一句 | 写卡前 |
| `CONSTITUTION.md:174` | 只读：确认本卡不改宪法 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：N/A — 只改既有索引与三份方法正文。
- **修改**：**九个路径**，见下表（测试文件与 `index-template.md` 缺一就没有可失败的 RED 或会被重渲染洗掉；`stage-content-contracts.mjs` 与 `check-skill-consistency.mjs` 是 T001/T002 的实现落点，**2026-12-04 子代理指出原表只有 7 条、少了这两个**，已补）。
- **禁止改动**：`CONSTITUTION.md`（P24 单独处理）；历史 20 行索引数据；其它 21 张卡；`spec.md`。

| 文件 | 改什么 | 任务 | 需求 |
| --- | --- | --- | --- |
| `phases/index.md` | 导航段加「可并行组」一行；本卡行与 P21／P22 行 | T001、T002 | N-042、N-047 |
| `skills/spec-plan/SKILL.md` | 切完即排拓扑序、排不出即合并 | T001 | N-047 |
| `skills/run-phase/SKILL.md` | 游标三句：只记最近一次、收口读回执、不得当基线 | T002 | N-042 |
| `skills/task-breakdown/SKILL.md` | 冲突图只排期、不判包界（指针，不复制 S1–S4） | T002 | N-042 |
| `skills/spec-plan/templates/phase-template.md` | 索引「依赖」列后一句「可并行组由写集算」 | T002 | N-042 |
| `skills/spec-plan/templates/index-template.md` | **导航段加「可并行组」必填行并写明算法**（finding 11：不加进写集，缓解措施就是越权） | T002 | N-042 |
| `tests/contract/phase-index-write-authority.test.mjs` | **新增** `ORACLE-P23-TOPOLOGY` 用例：断言 `skills/spec-plan/SKILL.md` 含「切完即排」正文（见下方断言体） | T001 | N-047 |
| `runtime/stage/stage-content-contracts.mjs` | **`validatePostPhaseContract` 加依赖环判定**（`PHASE_DEPENDENCY_CYCLE`，点名两端并给「必须合并」；环内抑制旧「更早 Phase」错误；共写不判） | T001 | N-047 |
| `tools/cli/check-skill-consistency.mjs` | 索引模板「可并行组」必留项检查 | T002 | N-042 |

- **读集**：上表九个路径当前字节，加 `phases/index.md` 的行数与依赖清单。
- **定序写主**：同一路径一个写者；T001 先排顺序，T002 再算并行组（后者读前者的顺序）。
- **接口符号清单**：无新增导出符号；被引用的是索引两列的列名与 `phase_progress` 字段名。
- **合并责任**：唯一实施者按任务号合入；索引行冲突回导航写者。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先只拿依赖列排一次拓扑序（脚本或人算都行，命令由实施者写死），再算可并行组，
再用 P2 被 P4／P5／P6 依次覆盖的那次实测当反例跑一次。
本卡只证「排得出、可读、游标不被当基线」，不证排期执行，也不证游标该不该分键（P24）。

- **风险**：「可并行组」一行被重渲染洗掉；把冲突图当包界。
- **影响**：所有读索引的人；未来并行开工的执行者。
- **缓解（2026-12-04 异源审查 finding 11 后定死，不再留「二选一由 phase-maker 定」）**：
  **走「写进模板必填段」这一条**，并把 `skills/spec-plan/templates/index-template.md` **加进本卡写集**。
  理由：选「派生值」要在读索引的那一刻重算写集冲突图，等于把排期权威从索引挪到运行期算法，与 N-034「同一事实一处正本」相反；而写进模板必填段是让**每次重渲染都自带这一行**，成本最低。
  **落地三件（缺一即洗掉）**：①`index-template.md` 导航段加「可并行组」必填行并写明算法（由写集算、只排期不判包界）；②本卡当前索引补同一行；③**验收里加一条「重渲染后该行仍在」的负控**（用模板重渲染一次索引，`grep -c '可并行组' phases/index.md` 必须仍 ≥1）。
  **写集同步**：本卡写集加 `skills/spec-plan/templates/index-template.md`（原写集没有它，缓解措施落在写集之外，执行者照风险段做就是越权——这正是 finding 11 的实质）。
- **回滚**：索引一行与三份方法正文各自独立可回退；不动历史 20 行；不可逆步骤：无。
- **补救与交接**：索引行被洗掉时回导航写者补同一行；承接人=`p23-writer`；截止=本卡收口前。
- **触发条件**：重渲染后索引里读不到「可并行组」；或拓扑序排不出。
- **预演失败**：①`p23-writer` 排拓扑序时发现 A 等 B、B 又写 A 正在写的文件——信号是排不出，
  动作是判那两张切错并合并，不硬排；②索引导航段被洗掉——信号是 `grep -c 可并行组` 归零，
  动作是回导航写者补同一行；③并行回放里有人拿游标当基线——信号是回执里基线一栏写的是游标值，
  动作是判该次不合格，回 T002 补三句。

## 下一消费者拿什么继续？

- **下游**：build-code 执行者拿「可并行组」与实际基线；规划师拿「切完即排」；P24 拿「游标只记最近一次」这句作为分键的前提。
  残余/未闭环：A-8 无正本（owner=lead）；「可并行组」落正文的洗掉风险（owner=索引写者）。
- **没有可交接的已核实事实时**：不适用。

## 每张任务卡怎么写？

### 任务 1：切完立刻排一次拓扑序，排不出就合并那两张

为什么做：按「一个能独立验收的结果」切，两张卡互相要对方的产出，环不报错只让排期无解。
交付什么：`skills/spec-plan/SKILL.md`（写死「切完即排」）；`phases/index.md`（依赖列能排出无环序）。
失败信号：排不出却写「已定序」；用「先写哪个文件」当顺序。
谁在什么时候用：`p23-scheduler`｜切完卡那一刻｜`phases/index.md` 依赖列｜排出无环序｜只画图不排不算。
不做什么：不改历史 20 行；不新增字段。
前置：索引现有依赖列；本卡执行时 24 行现状（`wc -l` **64**）。
怎么做（**两种「排不出」必须分开处理**——2026-12-04 第三轮 finding 11 修正）：
① **依赖环**（A 的依赖列含 B、B 的依赖列含 A，即**真实的双向产出依赖**）→ 判切错，合并那两张并写理由；
② **写集冲突**（两张卡依赖方向明确，只是**写同一个文件**）→ **这不是环**，不许合并；按依赖顺序**串行写**，后写者开工前重读前写者当前字节（与 `task-breakdown#breakdown-package`「包边界不按文件清单判」同一条）。
**原写「排不出则合并」会把 ② 误判成 ①**，导致本可独立交付的 Phase 被强行合并、合法先后写被误拒。
判据：只拿**依赖列**排拓扑序——排得出即无环；**写集列只用于算并行组（T002），不参与拓扑序判定**。
操作：排一次依赖列 → 抽查两对互相等的卡（确认真的是双向依赖而非共写）→ 只有 ① 才合并。
怎么验收：`node --test tests/contract/phase-index-write-authority.test.mjs` 退出 0，加断言拓扑序可排。
证据：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`；不证排期执行。
下游：T002 在无环序上算并行组。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **需求确认来源（第四轮 finding 5 要求补可回读原话位置）**：N-042／N-047 来自 2026-12-03 lead 提交的
  「61 条全景表」（`quality/evidence/build-code/2026-12-03-250-all-requirements-61.md`，
  其中 C-1→N-042、C-2→N-047），用户同日回「**确认，先做意图翻译，更新到decision-log中，在重做包划分。
  划分完成后先发给我看一下**」——该句确认了这 61 条进包；包 15 即由该批切出，见
  `decision-log.md` 第 3 段包 15 行。**因此 N-042／N-047 的 source_status 是 current，不是未决草稿。**
  **仍 open 的是另一件**：包 15 未决 1「游标要不要按 Phase 分键」（宪法级，owner 用户）——
  它不是 N-042/N-047 的确认问题，而是**实施路径的二选一**（①改宪法／②按 D-2 三句替代）。
  用户 2026-12-04 已裁「统一」＝走 ①（改宪法那句），见 `CONSTITUTION.md:174` 当前字节与 P24 卡。
  两件事已在卡里分开，避免把「需求未确认」与「路径未定」混成一条。
- **来源 / FR / AC**：CARD-P23；PRD-P7；N-047；包 15 D-1；FR-ROUTE-020；AC-ROUTE-019、AC-ROUTE-023；AC-ROUTE-029
- **输入**：`phases/index.md:10-31`；`skills/spec-plan/SKILL.md` 拆卡节
- **文件 / 符号**：`phases/index.md`、`skills/spec-plan/SKILL.md`、`tests/contract/phase-index-write-authority.test.mjs`；符号 `拓扑序`、`ORACLE-P23-TOPOLOGY`
  （测试文件进写集是必须的：本任务的 RED 靠**新增断言**，而该文件现 `grep -c ORACLE-P23-TOPOLOGY` = 0，不把断言加进去就永远没有可失败的 RED）
- **动作**：只拿依赖列排一次 → 抽查两对互相等 → 排不出即合并并写理由
- **使用场景**：`p23-scheduler`｜切完卡那一刻｜`phases/index.md` 依赖列｜排出无环序｜只画图不排不算
- **输出 / 失败**：无环序与抽查记录；失败信号是排不出却写「已定序」
- **边界 / 禁止改动**：不改历史 20 行、不新增字段、不改包界判据
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务（2026-12-04 第四轮 finding 7 修正：原负例与本文规则自相矛盾）**：
  **正例**：当前 24 行（依赖列可排出无环序）。
  **负例①真依赖环**：`P1` 的依赖列写 `P2`、`P2` 的依赖列写 `P1`（**双向产出依赖**）→ 必须判切错并合并。
  **对照②共写不合并**：`P1` 依赖 `P2`、且两者写集都含 `a.mjs`（**单向依赖 + 共写**）→ **必须保留两张卡、按依赖串行写，不许合并**。
  **原负例写的是后者（「A 等 B 且 B 写 A 的文件」）却要求「判切错并合并」**——那与本卡正文「写集冲突不是环，只串行」直接矛盾，会让人合并合法 Phase。已按上两条拆开。
  **测试要分别断言两种结果，且必须走真实拓扑消费者**（第五轮 finding 8）：
  在 `phase-index-write-authority.test.mjs` 里**用该文件已 import 的生产入口**`validatePostPhaseContract`（`runtime/stage/stage-content-contracts.mjs`）与 `runFinalChainCheck`（`runtime/task/final-chain-runner.mjs`）——**该文件头明确禁止 import 私有辅助函数冒充入口**，
  所以不许去 import 一个内部的拓扑函数。**做法**：造两份只差依赖列的**完整材料**（`{spec, index, phases}`），
  分别喂给 `validatePostPhaseContract`，**读它的返回**（`ok` 与 `errors`）：

  负例①（真双向依赖）断言 `ok === false` 且 `errors` 里有**点名那两张卡「应当合并」**的消息；
  对照②（单向依赖 + 共写）断言 `ok === true`（**不许因共写判错**）。
  **若 `validatePostPhaseContract` 当前不返回这两种结论**，说明本任务要先给它加这两条判定——**那两处代码要同批加进写集**（`runtime/stage/stage-content-contracts.mjs`），不许只改测试。
  **不许只用 `assert.match` 匹配文档正文里出现「切完即排」「合并」两词**——那样即使没有任何拓扑计算、或两种行为都实现错，测试照样转绿（形状检查冒充功能通过，P-004 明禁）。
  **判别力自证**：把被测实现改成「一律合并」与「一律不合并」，这两个用例必须**各自变红一次**。
  （下面那两条 `assert.match` 是**方法正文在场**的辅助断言，保留，但**不能单独充当本任务的 RED**。）
- **RED/GREEN 门禁命令**：`node --test tests/contract/phase-index-write-authority.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P23-TOPOLOGY；**本任务先把这条断言加进上述测试文件**，再在正文改动前跑一次——它必须因「缺『切完即排』正文／依赖列排不出无环序」而失败。
  **先前写法不成立，已改两次**：原文只写「改前必须失败」，但该测试文件当时 `grep -c ORACLE-P23-TOPOLOGY` = 0、
  整文件 13 条 7 过 6 跳过 0 红，凭现有断言永远不会有 RED；所以 RED 的前提是**本任务自建断言**。

  **断言体（照这个写，RED 才真会红）——必须断言生产入口的行为，不许 `assert.match` 文档正文**
  （2026-12-04 P23 子代理指出：本条原先给的是「`grep` 方法正文那两句」，
  与本节「不许只断言正文」和我给它的 brief 直接矛盾；按旧写法做出来的 RED 是假的）：

  ```js
  // 用本文件已 import 的 validatePostPhaseContract（该文件头禁止 import 私有辅助函数）
  it('ORACLE-P23-TOPOLOGY 真双向依赖必须判切错并点名合并', () => {
    const r = validatePostPhaseContract(materialsWith({ 'phases/P1.md': dep('P2'), 'phases/P2.md': dep('P1') }));
    assert.equal(r.ok, false);
    assert.match(r.errors.join('\n'), /PHASE_DEPENDENCY_CYCLE/);
    assert.match(r.errors.join('\n'), /必须合并/);
  });
  it('ORACLE-P23-TOPOLOGY 单向依赖＋共写必须 ok（共写不是环）', () => {
    const r = validatePostPhaseContract(materialsWith({ 'phases/P1.md': writeSet('a.mjs'), 'phases/P2.md': dep('P1') + writeSet('a.mjs') }));
    assert.equal(r.ok, true);
  });
  ```

  **改前必红**：`validatePostPhaseContract` 当前对真环只报「dependency must match the index and reference only earlier Phase IDs」，
  既没有 `PHASE_DEPENDENCY_CYCLE` 也没有「必须合并」——第一条用例红。
  **改后必绿**：T001 在 `stage-content-contracts.mjs` 加环判定。
  **判别力自证**：把实现改成「一律合并」与「一律不合并」，两个用例必须**各自变红一次**。
- **GREEN 判定器**：ORACLE-P23-TOPOLOGY；上面两条**行为用例**都绿（真环红、单向+共写 ok）；另外人工核一次「无环序可排、抽查两对被合并」；反例是把实现改成「一律合并」或「一律不合并」，两条必须各自变红
- **证据**：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`
- **覆盖上限**：只证排得出，不证排期执行
- **停止 / 恢复**：排不出时停该两张卡的合并，回原切卡作者重切
- **完成**：前置：命令可跑。完成条件：无环序、抽查合并、反例红

### 任务 2：并行时各带基线与回执，游标不当基线；可并行组由写集算

为什么做：单游标后写覆盖前写；按文件耦合切让并行度掉到 1–2 路。
交付什么（**四份方法正文 ＋ 一份模板 ＋ 索引一行**，第三轮 finding 7 补齐第五份）：
`skills/run-phase/SKILL.md`（游标三句）；`phases/index.md`（导航段「可并行组」一行）；
`skills/spec-plan/templates/phase-template.md`（一句「可并行组由写集算」）；
`skills/task-breakdown/SKILL.md`（一句「只排期不判包界」）；
**`skills/spec-plan/templates/index-template.md`（导航段加「可并行组」必填行 ＋ 四条确定性算法正文）**——**这一份原来只在风险段提过、不在交付清单里，重渲染就会把它洗掉**。
失败信号：后写覆盖前写且无人指出；只写「允许并行」而没有可读回执。
谁在什么时候用：`p23-parallel-runner`｜三个 Phase 并行开工后｜`phases/index.md` 与各自回执｜回执各自可读、**各自记真实 base commit 且能对上所属 phase_id**｜不拿游标当基线，也不要求基线互不相同。
不做什么：不改宪法、不加分键字段、不新增第二账本。
前置：T001 的无环序；`stage-runtime.mjs:730`、`check-stage-steps.mjs:3055` 的现状。
怎么做：写三句 → 加索引一行 → 算可并行组 → 用 P2 被 P4／P5／P6 覆盖的实测当反例。
**「可并行组」必须写成确定性算法，否则两个人排出不同结果（第三轮 finding 6）**。四条规则写死在 `spec-plan` 正文：
① **候选集**＝**只按依赖列算的静态拓扑层**，不引入完成状态（第四轮 finding 6：索引没有完成状态，原写「依赖已全部满足」在只读索引的前提下算不出来）。
   **明确：本卡的「可并行组」是静态排期结构，不是运行时决策**——它回答「这批卡按依赖与写集能分成几路」，不回答「现在哪几路能开工」。运行时是否已满足依赖由执行者的回执决定，不归本卡；
② **冲突判定**＝两 Phase 的**写入集列有交集**即冲突（同一路径、或同一路径的不同字段也算冲突）；
③ **分组**＝**按两两相容关系求最大可同跑集合，不取连通分量**（第六轮 finding 5：「最大」不唯一时会产生并列最优解，必须给**确定性的选法**，否则两人交不同排期）（第五轮 finding 7：连通分量会把本可并行的卡强绑成串行）。做法：在同一拓扑层内，两两判写集是否相交——**不相交即可同跑**；相交的按**依赖顺序 + Phase 号**给一个明确先后。
   **并列消除（确定性）**：当存在多个大小相同的最大可同跑集合时，**取「Phase 号序列字典序最小」的那一个**；
   换人算必须得到同一结果。**判据**：同一份索引用同一算法跑两次、或两人各跑一次，输出**逐字节相同**；
   不同即判算法没写死。
   **反例（必须有，用来证明不是连通分量）**：无依赖关系时 `P1` 写 `a`、`P2` 写 `a,b`、`P3` 写 `b`。
   - **连通分量做法**（错）：`P1–P2–P3` 连成一片 → 三者同组串行；
   - **正确结果**：`P1` 与 `P3` 写集不相交 → **可同跑**；`P2` 与两者都相交 → **排在 P1、P3 之后**。
   期望输出：`{可同跑: [P1, P3], 之后: [P2]}`。**这个例子是判据**：任何实现把它算成「三者同组串行」，即判算法错。
④ **排序**＝组按「组内最小 Phase 号」升序；组内 Phase 按 Phase 号升序。
**给一个小例子与唯一期望输出**（写进 `spec-plan` 正文，供 AC-ROUTE-029 逐字核）：
依赖列 `P1: none`、`P2: P1`、`P3: none`；写集 `P1: {a.mjs}`、`P2: {a.mjs}`、`P3: {b.mjs}`。
期望（**只由声明输入决定，不假设任何完成状态**）：拓扑层 1＝{P1, P3}（入度 0）；拓扑层 2＝{P2}（依赖 P1）。
按层内写集冲突分组：层 1 的 P1 与 P3 写集无交集（`a.mjs` vs `b.mjs`）→ **两个组、可并行**；
层 2 只有 P2，但 P2 与 P1 共享 `a.mjs` → **P2 必须等 P1 写完再写（串行），不与 P1 并行**。
**这个输出不依赖「P1 是否已完成」**——这是第四轮 finding 6 指出的原示例病灶（原写「假设 P1 已完」）。
**这条例子的期望输出是本卡的判据**：任何实现算出的分组与它不同，即判算法没写死。
怎么验收：`node --test tests/contract/phase-index-write-authority.test.mjs` 退出 0，加断言三句与索引行在场。
证据：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/`；不证游标该不该分键。
下游：P24 读这三句作分键前提。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P23；PRD-P7；N-042；包 15 D-2、D-3；FR-ROUTE-020；AC-ROUTE-019、AC-ROUTE-023；AC-ROUTE-029
- **输入**：`tools/cli/stage-runtime.mjs:730`、`tools/cli/check-stage-steps.mjs:3055` 的单游标现状；`phases/index.md` 写入集列
- **文件 / 符号**：`skills/run-phase/SKILL.md`、`phases/index.md`、`skills/spec-plan/templates/phase-template.md`、`skills/task-breakdown/SKILL.md`、`tests/contract/phase-index-write-authority.test.mjs`（本任务只在该文件加一条「可并行组由写集算」的形状断言，不加内容判据）；符号 `可并行组`、`phase_progress`
- **动作**：四份方法正文＋`index-template` 必填行 → 索引一行 → 按四条算法算可并行组 → P2 反例
- **使用场景**：`p23-parallel-runner`｜三个 Phase 并行开工后｜`phases/index.md` 与各自回执｜回执各自可读、**各自记真实 base commit 且能对上所属 phase_id**｜不拿游标当基线，也不要求基线互不相同
- **输出 / 失败**：三句、索引一行、可并行组；失败信号是仍有人拿游标当基线
- **边界 / 禁止改动**：不改宪法、不加分键字段、不新增第二账本、不改历史行
- **依赖**：T001
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是三份并行回执；反例是 P2 被 P4／P5／P6 依次覆盖的实测，必须判不合格
- **RED/GREEN 门禁命令**：`node --test tests/contract/phase-index-write-authority.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P23-CURSOR-NOT-BASE；断言「`run-phase` 含游标三句且索引含可并行组」在改前必须失败
- **GREEN 判定器**：ORACLE-P23-CURSOR-NOT-BASE；三句与索引行在场、三份回执各自可读；反例是拿游标当基线，必须仍红
- **证据**：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/`
- **覆盖上限**：只证口径与索引行在场，不证游标该不该分键
- **停止 / 恢复**：索引行被洗掉时回导航写者；分键诉求一律转 P24，不在本任务私自改宪法
- **完成**：前置：命令可跑。完成条件：三句、索引一行、反例红

### 四个动作落在哪一句（与 decision-maker 同构）

本卡交付时四个动作各真做一次，不是只写完成信号；另加两件同一密度的收口动作：**陌生人首步回放**（N-038）与**对账过期**（N-044）。
四个动作名逐字固定为：**机械自检／贴卡要点／同源＋异源两路审／落正本**。
五件逐件写「输入 → 动作 → 产物（仓内路径） → 完成信号 → **不过长什么样**」；没有可打开产物的那件，算没做。
路径按两个根读：材料根 `specs/delivery-quality-routing-cost-20261130/`；任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/`（下文写「任务根」）。
下面的读数是 2026-12-03 在基线 `d563c0f1` 实跑得来，不是引用上一轮。

1. **机械自检**（作者自己做，不许跳）
   - **输入**：本卡、`phases/index.md` 的本卡行、`spec.md:839` 的追踪行。
   - **动作**：逐条真跑，每条留命令原文、exit 与输出首行：
     ① `node --test tests/contract/phase-index-write-authority.test.mjs`——期望 `tests 13 / pass 7 / fail 0 / skipped 6`、exit 0（基线实测）；
     **必须用 `node --test`**：该文件在 `vitest.config.mjs` 的 `exclude` 列里，`pnpm exec vitest run` 对它报
     `No test files found`、exit 1——那不是红也不是绿，写进自检就是判据失效；
     ② `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`——期望
     `PASS … phase_count=24 task_count=93 errors=0` 与末行 `ALL CHECKS PASSED`，exit 0（基线实测）；同一次输出另有 **32** 条「缺件结论」（2026-12-04 实测）
     （readiness.evidence 22／readiness.stale 14／readiness.missing-original 6），那 32 条**只记录、不改 exit**，不算通过也不成本卡覆盖；
     ③ 三个字面读数：`grep -cE '^\| .P[0-9]+' specs/delivery-quality-routing-cost-20261130/phases/index.md` = 24、
     `grep -c '^### 任务 ' <本卡>` = 2、`grep -c '^### 验收 ' <本卡>` = 3。
   - **产物**：任务根 `quality/evidence/build-code/P23/selfcheck.txt`（逐条命令＋exit＋输出摘录＋归因＋本步的不过长什么样）；
     真跑后 `test -e` 该路径必须退 0，没有这个文件 = 本步没做。
   - **完成信号**：三条都有命令、期望与实际并列；红项有 owner 与恢复条件；`errors=0` 与那 32 条分开记。
   - **不过长什么样**：只写「检查通过」不给命令；拿 `pnpm exec vitest run` 的 `No test files found` 当通过；
     拿 `grep -c 可并行组` 命中当「并行组已落正文」；抄上一轮输出当这次跑的。
   - **判据可执行**：门禁文件 `tests/contract/phase-index-write-authority.test.mjs` 基线 **0 红**
     （13 条／7 过／6 跳过），所以 **T001 的 RED 只能来自它自己新增的断言**——
     T001 必须先加断言再跑，禁止写「整文件改前已红」（那是假的：不新增就永远绿）。
     T001 用 `-t` 点名新用例；T002 同样。原文此处与 T001「RED 目标失败」互相矛盾，已同批改；凡引用基线有红的文件（`tests/contract/phase-acceptance-readback.test.mjs` 8 红、
     `tests/contract/stage-progress-contract.test.mjs` 3 红）**一律用 `-t` 用例级判据**，不写整文件 exit 0。
2. **贴卡要点**（作者直接把要点写进聊天，不写文件、不给链接、不给摘要）
   - **输入**：本卡五件事——判定器一句话、两张任务卡各改哪一处、四个动作落在哪一句、三条验收各判什么、哪一件没做／未验。
   - **动作**：在聊天里贴 5–8 条要点正文；贴出即交付，**不等确认**（N-043）；有用户独占的决定才另问一次（本卡无）。
   - **产物**：聊天正文 ＋ 任务根 `quality/evidence/build-code/P23/display.md`（贴出时间、正文首句、执行者名）。
   - **完成信号**：每条能独立读懂；有一行专门写「没做／未验／不可用」；读数带命令。
   - **不过长什么样**：只给路径不给件；把「可并行组」写成已经落了正文（基线 `grep -c 可并行组 phases/index.md` = 0）；
     贴完等确认才继续；`display.md` 里只有文件名、没有贴出的原文首句。
3. **同源＋异源两路审**（自己派、自己不可代答）
   - **输入**：完整审查材料 `{spec, phase_authorities, phase_index}`——**完整当前 spec、本包新增或改动的 Phase 全文 map、index 正文**；
  **不送整份计划的全部 Phase 全文**（2026-12-03 修订：`wh-review/contracts/build-plan.md` 的 `unit=spec-maker` 已改为「材料范围按本次审的那个包取」）。照旧写「索引所列全部 Phase 全文」会重新构造一个 24 卡负载，既超范围又可能再撞 carrier 上限——这正是上一轮三次被入口拒收的原因。
     不是聊天卡、摘要或裸指针。
   - **动作**：① 同批发两路：同源独立一份（冷读＋对抗并排原件）、异源一份；两路读同一版产物，提交前互不可见，都不继承本实例上下文
     （两路的身份、提交要求与回件形状只在 `skills/wh-review/SKILL.md#author-review-dispatch` 一处，本卡不复写）；
     ② 异源走唯一入口 `node tools/cli/stage-runtime.mjs review --action=record`，input 外壳
     `{request: {stage: "make-decision", review_track: "detail", surface: "unit/spec-maker", materials: {unit: "spec-maker", unit_material, …}}}`；
     `unit_material` 里嵌完整三件，顶层不放 `spec`／`phase_authorities`（放了报 `MATERIAL_FORBIDDEN`）；
     ③ 逐路收回真实原件；任一路真不可用记 `unavailable` ＋ owner ＋ 恢复条件，**不写「跳过」、不写「已审」**，也不拿一路冒两路；
     ④ 逐条 finding 四态处置：改／不改加理由／交 owner／只复验受影响面；改完不重开整卡首审（N-043）。
   - **产物**：任务根 `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路各一份真原件）
     ＋ 处置表 任务根 `quality/reviews/P23-disposition.md`（逐条 finding 四态与窄复验的原 ref）。
   - **完成信号**：两路各有真实结果或真实不可用；每条 finding 有四态处置；旧原件不被覆盖。
   - **不过长什么样**：拿同源冒两路；只给结论不给原件；异源写「跳过」；把空 findings 或「发送成功」当质量通过。
   - **基线实况（不是假设）**：2026-12-03 异源三次被入口拒收（`MATERIAL_INCOMPLETE` 两次、`MATERIAL_FORBIDDEN` 一次；
     载体上限当时 1,048,576 字节，现为 `skills/wh-review/scripts/review-materials.mjs:251` 的 `4 * 1024 * 1024`），
     三次都 `blocked_before_dispatch`、0 provider 调用，原件 `quality/reviews/2026-12-03-019…021-make-decision-detail.json`（E-041）。
     **恢复条件**：上限已提到 4,194,304 字节，按同一入口重试一次，仍拒才记 `unavailable`；owner=wh-review 合同 owner（P20）＋lead。
4. **陌生人首步回放**（派没读过卡的人，只给卡与真实输入，记它停在哪一句）
   - **输入**：本卡一张 ＋ 卡内指针给的真实输入（点名到路径：`specs/delivery-quality-routing-cost-20261130/phases/index.md:10-31`
     的依赖列与写入集列、`skills/spec-plan/SKILL.md`、`skills/run-phase/SKILL.md`）；不给摘要、不给结论、不给证据目录。
   - **动作**：派一个**没读过这四张卡、没参与写、没看过本包证据**的新上下文；明确禁止它读证据目录与其它卡，
     允许它按卡内指针读外部文件；要它答五件：先改哪个文件与其中哪个符号、先跑哪条命令与期望结果、
     卡在哪一句（抄原文）、够不够开工、实际读了哪些卡外文件。**不追问、不补充、不提示**——它猜的正是卡没写清的。
   - **产物**：任务根 `quality/evidence/build-code/P23/stranger-replay/`：原答逐字（不改写）、卡住原句与本实例的判定、卡外文件清单。
   - **完成信号**：原答能指到具体文件与可复制命令；卡住处有原文；「读了哪些卡外文件」有清单。
   - **不过长什么样**：自己扮演陌生人；给陌生人看卡外说明或本包结论；只问「能不能开工」而它答不出具体文件与命令；
     把「它说能」当通过；**本卡基线根本没开过这次回放**（E-040 只覆盖 P21 与 P24）——没开就记 `incomplete` ＋ owner，不调换顺序当已完成。
   - **判者**：`p23-judge`（验收 1 的同一人），只读本次原件；回放路径登记进 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/use.json`，
     **不新增 AC 面**、不改「三次回放」的派发预算。
5. **落正本＋对账过期**（交付进仓，不落证据目录；只追加不改旧正文）
   - **动作 1（落正本）**：把「哪几张卡对应哪些需求、新 AC 号是否已登记」追加到材料根 `decision-log.md` 的
  **`decision-log.md` 不在本卡写集**（该文件写主是 P18；索引里四张卡的写入集都不含它）。本卡只交「追加内容 + 原引用」这一件交付物，**落盘由 lead 或 P18 具名写者做**；执行者不得直接改它——否则只能在「跳过必需交付动作」与「越权改共享正本」之间二选一。
     `## 6. 证据索引` 表末（现末行 `E-043`，`grep -c '^| E-' decision-log.md` = 43）——**只追加**，`git diff` 只有新增行。
     四卡与需求的对应已由 `E-037` 一行承载，本卡追加本轮步骤补齐那一行，不重写 E-037。
     三处定稿是 `specs/delivery-quality-routing-cost-20261130/phases/P23-index-topology-and-cursor.md`、
     `phases/index.md` 的本卡行与导航段「可并行组」一行、以及 `skills/spec-plan/SKILL.md` 等四处方法正文；
     证据目录只放原件，**不放卡的副本**。
   - **动作 2（对账过期）**：把本卡引用的每个共享字面用 `grep`／`wc` 当场重算，逐条写「卡里写的 → 实测 → 命令」：

     | 本卡引用的字面 | 卡里写的 | 实测（基线 `d563c0f1`，2026-12-03） | 命令 |
     | --- | --- | --- | --- |
     | 追踪行红数（「已知预期红」段） | 4 条、owner=lead、时点=本卡执行前 | **0 条**：追踪行已在 `spec.md:839`；该段口径过期，只作历史保留 | `grep -c 'P23卡来源' spec.md` = 1；`run-checks` 实测 `errors=0` |
     | 索引表体 | 24 行 | 24 | `grep -cE '^\| .P[0-9]+' phases/index.md` |
     | 「可并行组」 | 改动前索引里没有该字样 | **0 处**（仍未落正文，是 T002 的交付物） | `grep -c '可并行组' phases/index.md` |
     | 门禁文件的跑法 | `node --test …phase-index-write-authority…` | 对：13 条／7 过／6 跳过／0 红；换 `pnpm exec vitest run` 报 `No test files found` | 两条命令各跑一次，对比 exit |
     | 本卡规模 | 2 张任务卡、3 条验收、3 个 oracle | 2／3／3 | `grep -c '^### 任务 '`、`grep -c '^### 验收 '`、`grep -o 'ORACLE-P23-[A-Z-]*' \| sort -u \| wc -l` |

     差异写 owner 与落点，已能改的同批改，改不了的登记；发现过期只在聊天里说、不落文件的不算。
   - **产物**：`decision-log.md` 的追加段（材料根）＋ 任务根 `quality/evidence/build-code/P23/reconcile.md`
     （逐条「引用值→实测值→命令→差异结论」）。
   - **完成信号**：每条共享字面有命令、读数与差异结论；过期项有 owner；追加段没动旧正文。
   - **不过长什么样**：只写「已同步」不给命令与读数；「24 行」这类数字不算就写；改了旧正文（那就不是追加）。

五件的产物都能 `test -e`；下表是判在不在场的清单（基线读数取自 `d563c0f1`）：

| 件 | 产物（仓内路径） | 根 | 基线在场 |
| --- | --- | --- | --- |
| 机械自检 | `quality/evidence/build-code/P23/selfcheck.txt` | 任务 | 未生成，真跑后必须 0 |
| 贴卡要点 | `quality/evidence/build-code/P23/display.md` | 任务 | 未生成 |
| 双路审 | `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路）＋`quality/reviews/P23-disposition.md` | 任务 | 异源拒绝原件 3 份在场；同源路未生成 |
| 陌生人首步回放 | `quality/evidence/build-code/P23/stranger-replay/` | 任务 | **未开**（E-040 未覆盖本卡），记 `incomplete` ＋ owner |
| 落正本＋对账 | `decision-log.md` 的 `## 6. 证据索引` 追加行＋`quality/evidence/build-code/P23/reconcile.md` | 材料／任务 | `E-037` 在场；本卡追加行与 reconcile 未生成 |

## 这一 Phase 怎么验收？

本节是附节，主体是：**只拿索引两列排出可执行排期，并让三个 Phase 真并行一次。**
**陌生人首步回放另出一份原件**（「四个动作」第 4 件，`quality/evidence/build-code/P23/stranger-replay/`），不并进这三条验收，也不拿这三条顶它。
证据落一个目录、按类型分子目录、共用 AC-ROUTE-029。
「根本没做」长什么样：只画了一张依赖图没排；只写「允许并行」没有回执；用「先写哪个文件」当顺序。

不适用 —— 本卡无页面与交互交付。

### 验收 1：AC-ROUTE-029 只拿依赖列排出无环序，环被当场合并

- **判据时点**：AC 级三个面跑完后、由 `p23-judge` 判；不晚于 P24 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

> **AC-ROUTE-029 的完整 Task 承接表（第三轮 finding 2）**：本条由本卡全部任务卡合成承担——**T001–T002** 各自的「来源 / FR / AC」都已引用本 AC；AC 级效果（不是单任务效果）由本条三个回放面按卡末 AC-ROUTE-029 的 Done 一次判。读的人沿「AC → 本卡全部任务 → 各自证据」单向可追到底，不需要另建第二张表。


- **怎么验**：`p23-topology-reader` 没写过本卡、没参与任务 1。在本卡最后变更落盘后，
  他只拿 `phases/index.md` 的依赖列排序一次，再抽两对「互相要对方产出」的卡核对。
  这次读回**不是**陌生人首步回放（回放问「卡写没写清」，这条问「排不排得出」）；两份原件不互相代替。
- **测试数据从哪来**：真实输入是 `phases/index.md`（执行时 24 行，含本卡与 P21／P22／P24 四行）；反例是 C-2 的实测形态，
  由 `p23-writer` 放在 `quality/evidence/build-code/P23/topology-negative.md`。
- **怎样算通过**：24 行全进拓扑序、无环；抽查的两对若互相等，被合并而不是硬排。
  **另加一条重渲染负控（第三轮 finding 7）**：用 `skills/spec-plan/templates/index-template.md` 重渲染一次索引，`grep -c '可并行组' phases/index.md` 必须 **≥1**、且四条算法正文仍在模板里；**缺失即红**，原件进 `face-3`。只写「已把该行写进模板」不算通过——必须真重渲染一次看它还在不在。
  下游接受记录：`p23-judge` 据这份排序写「哪几路可并行」，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`；
  `trace.jsonl` 记排序过程，`result.json` 记抽查，`use.json` 同目录。
- **谁判**：`p23-judge`，未参与写卡与实施的独立判者。
- **什么条件停手**：排不出时判切错并合并，不改判据凑过。
- **证明哪几条需求**：N-047；AC-ROUTE-029。

### 验收 2：AC-ROUTE-029 三个 Phase 并行后各自回执可读，游标没被当基线

- **判据时点**：AC 级三个面跑完后、由 `p23-judge` 判；不晚于 P24 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p23-parallel-runner` 没写过本卡、没参与任务 2。在本卡最后变更落盘后，
  让三个 Phase 并行开工（或按真实并行的历史回放），完后读各自派发回执与基线 commit，再读一次收口时的游标。
- **测试数据从哪来**：真实回执取 `quality/reviews/` 与 `quality/evidence/build-code/P23/` 下的三份；
  历史反例取 B-5 原件（P2 被 P4／P5／P6 依次覆盖那次）。
- **怎样算通过**：三份回执各自可读、**每份能对上自己的 `phase_id` 与实际 base commit**；收口件里不出现「游标作为基线」的用法。
  **不要求「基线各不相同」**（2026-12-04 异源审查 finding 5 修正）：合法的并行 Phase 完全可以从同一 HEAD 开工，要求基线不同会**误拒正确实现**；而且「基线不同」本身也证明不了回执独立或进度未覆盖。并行不覆盖由 P24 的同 stage 分键用例判定，不由 base commit 是否不同判定。
  **「两个 Phase 的记录互不覆盖」不在本条判**（归 P24 的 AC-ROUTE-030），本条不冒领。
  下游接受记录：`p23-judge` 据三份回执写「并行真的能并」，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/`；`receipt-1.json`…`receipt-3.json`、`result.json`、`use.json`。
- **谁判**：`p23-judge`，与验收 1 同一判者；只读 face-2 原件。
- **什么条件停手**：真不可并行时记 `incomplete` 与 owner，不把「允许并行」写成已并行。
- **证明哪几条需求**：N-042；AC-ROUTE-029。

### 验收 3：AC-ROUTE-029 可并行组从写集算得出，且没有被拿来定包界

- **判据时点**：AC 级三个面跑完后、由 `p23-judge` 判；不晚于 P24 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p23-boundary-reader` 没写过本卡。他只拿索引两列算出「可并行组」，
  再拿 `skills/task-breakdown/SKILL.md#breakdown-package` 核这句用法，指出冲突图被用在哪、没被用在哪。
  同样不是陌生人首步回放：这条判的是用法越界，回放判的是卡能不能开工。
- **测试数据从哪来**：索引本身；`#breakdown-package` 原句；本卡「一处保留」段。
- **怎样算通过**：可并行组能算出并读得出；文档里没有把冲突图当包界判据的句子；`task-breakdown` 有一句只排期。
  下游接受记录：`p23-judge` 据这段写「排期输入不是包界判据」，产物在 `consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-3/`；`trace.jsonl`、`result.json`、`use.json`。
- **谁判**：`p23-judge`，同一判者。
- **什么条件停手**：发现冲突图被当包界时停该句改动，回 `task-breakdown` 补一句。
- **证明哪几条需求**：N-042；AC-ROUTE-029。

## 派发预算

- **各次派发做什么**：设计由同一作者完成；卡可读后自派同源一份冷读与对抗、一份异源。
- **哪一段与谁并行**：T001 先、T002 后；**与 P22 串行**：`skills/spec-plan/SKILL.md`、`phase-template.md`、`skills/run-phase/SKILL.md` 三处由 P22 先写、本卡后接其当前字节（索引里本卡依赖 P22）。
- **超过预算写理由**：并行回放若要重跑，由 lead 按内核 R1 判。
- **审查轮次**：三次回放各一周期；审查按 Phase 派一次。
- **回读不属于派发预算**：按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **流程指针**：`skills/spec-maker/SKILL.md#ordinary-package-work`（**12 步，不是 7 步**；意图门在第 1 步、派 spec 写者在第 5 步）。

## 新增验收要贴进 `spec.md`（owner=lead）

```markdown
- [ ] **AC-ROUTE-029**：索引能排出无环序与真实并行组，并行时游标不被当基线。
  - **需求**：N-042、N-047。
  - **通过条件**：只拿索引两列排出无环序；三个 Phase 并行后各自回执与基线可读；可并行组算得出且不用于定包界。
  - **失败条件**：排不出却写「已定序」；后写游标覆盖前写且无人指出；拿冲突图定包界。
  - **反例**：P2 被 P4／P5／P6 依次覆盖那次实测，必须判不合格。
  - **证据路径**：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/`。
```

### 已知预期红：本卡落盘后 `run-checks` 红在哪、谁修、什么时候修

本卡不改 `spec.md`（追踪行由设计步骤另写）。所以本卡落盘、而追踪行未补时，
`node tools/cli/run-checks.mjs --material-root <材料根>` 在本卡上红 **4 条**，全是同一类：
`spec.md Requirement-to-Task Trace` 缺一张含 `P23` 的行，于是 2 张任务卡的 FR/AC 与 2 个 oracle 都报
「no P23 row binding …」或「no P23 row carrying … oracle …」。**修复 owner=lead、时点=本卡执行前。**
把下面这一行原样贴进 `spec.md` 的 Requirement-to-Task Trace 表，这 4 条红即归零，不新增字段：

```markdown
| [P23卡来源](phases/P23-index-topology-and-cursor.md#phase-P23)：CARD-P23；PRD-P7；N-042、N-047；包 15 D-1…D-4 | FR-ROUTE-020 | AC-ROUTE-019、AC-ROUTE-023、AC-ROUTE-029 | P23 | ORACLE-P23-SCHEDULE、ORACLE-P23-TOPOLOGY、ORACLE-P23-CURSOR-NOT-BASE | 逐卡决定与首判见本 Phase 卡；AC 新号待登记；current |
```

判法：贴完重跑同一命令，本卡的 4 条红消失；其它卡的红不因此变化。
在这行补上之前，本卡不宣称 `run-checks` 通过，也不把既有红算成本卡覆盖。

**2026-12-03 对账：本段口径已过期，只作历史保留。** 追踪行已在基线 `d563c0f1` 落进 `spec.md:839`（`grep -c 'P23卡来源' spec.md` = 1）；`node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"` 实测 `PASS … phase_count=24 task_count=93 errors=0`、末行 `ALL CHECKS PASSED`、exit 0。原来那 4 条是 E-037 记的「追踪行未补」那一轮的口径（当时 `#Appendix A` 未追加）；现在不按 4 条豁免、按实测判，重跑若再出现这 4 条，说明追踪行被删，回 lead 补同一行。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#Appendix A`
- **写入集**（推荐，不校验）：`phases/index.md#execution-index`；完整路径集合见索引行。
- **依赖**：`P21、P22、P16`
- **消费者**：build-code 并行执行者、未来切卡的计划作者与 P24 作者
- **gate_cmd**：`node --test tests/contract/phase-index-write-authority.test.mjs`
- **oracle**：ORACLE-P23-SCHEDULE；**2026-12-04 实测 `grep -rc ORACLE-P23-SCHEDULE tests/` = 0——全仓没有任何断言带这个标签**。所以它不是「已有落点」，而是**本卡要新建的标签**：
  T001 新增的拓扑序用例与 T002 的三角反例用例各在标题里带 `ORACLE-P23-SCHEDULE`，**改后 `grep -rc ORACLE-P23-SCHEDULE tests/` 必须 ≥2**；等于 0 或 1 即判本条 oracle 没落地。
  **原写「断言位置=…索引解析用例」是假设了一个不存在的落点**（那个文件里没有这个标签），已改。
- **evidence_path**：planned: `quality/evidence/build-code/P23/acceptance/index.json`
- **STOP**：排不出时判切错并合并，不硬排；索引行被洗掉回导航写者；分键诉求转 P24，不私自改宪法。
- **覆盖 AC**：AC-ROUTE-029
- **Done**：前置（不作完成条件）：`gate_cmd` 退出 0、两张任务卡的门禁命令可读。
  完成条件（只写效果）：三次回放由同一独立判者逐次只读本次原件判过——无环序、三份并行回执、可并行组不判包界；
  `spec.md#Appendix A` 的 AC-ROUTE-029 已由 lead 追加（未追加记 `incomplete`，owner=lead）。

- **AC-ROUTE-029**：incomplete `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/index.json`（验收 29（索引排出无环序与并行组）；本卡首判，设计态完成、实现未发生，三次回放与下游接受均未执行；owner=P23 实施者与独立判者；恢复条件＝本卡任务全部落地后按卡内三次回放面各真跑一次，再由没写本卡的人判）
