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

- `CONSTITUTION.md:174` 现写「当前 build-code stage row 可保存**一个** `phase_progress` 游标，
  只定位位置、不证明完成、不形成历史序列」；`tools/cli/stage-runtime.mjs:730` 与
  `tools/cli/check-stage-steps.mjs:3055` 都按「一条 stage row 的一个游标」读，**没有分键字段**。
  分键是宪法级改动，不在本卡（见 P24）。
- `phases/index.md:10-31` 已有「依赖」与「写入集」两列，导航段写明「写入集列是新同仓卡完整路径集合的唯一作者输入」；
  无环序与冲突图都能从现有两列算出，**不需要新增字段**。
- 本任务当前索引 24 行（P1–P20 加 P21、P22、本卡、P24；`wc -l phases/index.md` 读 62 行、表体 24 行）里，`skills/spec-plan/templates/phase-template.md` 被四张卡写、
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

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 |
| --- | --- | --- | --- | --- |
| N-042 | 并行时不许互相覆盖 | `decision-log.md#工作包-15切卡与并行排得出` | 并行真的能并；不是允许并行 | `并行执行者`｜两个 Phase 同时开工｜`phases/index.md` 与各自回执｜后写者读到自己的键、不覆盖他人｜不改宪法 |
| N-047 | 切卡时不许产生依赖环 | 同上 | 排得出才算切对；图不等于可排 | `切卡作者`｜切完那一刻｜`phases/index.md` 依赖列｜排出无环序，排不出即合并｜不靠「看起来分了先后」 |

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
- **与相邻 Phase 的边界**：P21 交回字段名与写集列写法；本卡按它算冲突图；P22 与本卡无先后。
- **改动前**（`575c9f61` 实读）：`phases/index.md` 表体 21 行（P1–P20 加当时已落的三行）、两列俱在；`grep -c phase_progress CONSTITUTION.md` = 1（`:174`）；
  `check-stage-steps.mjs:3055` 按单游标读；索引里没有「可并行组」字样。
- **改动后**：索引导航段有一行可并行组；`spec-plan` 有「切完排一次拓扑序」；`run-phase` 有三句游标口径；
  `task-breakdown` 有一句「冲突图只排期」。
- **主要风险**：导航段那一行会被后写者按旧模板重渲染洗掉。替代走法（不选，代价写明）：
  派生值不落正文、每次现算。代价是读者要自己跑一次才知道哪几路可并行，而实测没人会跑。
- **下一步**：lead 指定唯一实施者与独立判者；本卡可与 P22 并行落卡。
- **动手前必读**：`phases/index.md:1-58`、`skills/spec-plan/SKILL.md` 的索引与拆卡节、`skills/run-phase/SKILL.md` 的游标节、
  `skills/task-breakdown/SKILL.md#breakdown-package`。
- **未决事实**：「可并行组」落正文还是派生值：owner=索引写者（导航 owner），时点=本卡执行前；
  未定时按「落正文一行」执行，并把洗掉风险写进本卡风险段。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/readiness-p23-head.output | 机器 | 计划负责人 |
| `node --test tests/contract/phase-index-write-authority.test.mjs` | 0 | quality/tests/readiness-p23-index.output | 机器 | 唯一实施者；独立测试者复读 |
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
- **修改**：五个路径，见下表。
- **禁止改动**：`CONSTITUTION.md`（P24 单独处理）；历史 20 行索引数据；其它 21 张卡；`spec.md`。

| 文件 | 改什么 | 任务 | 需求 |
| --- | --- | --- | --- |
| `phases/index.md` | 导航段加「可并行组」一行；本卡行与 P21／P22 行 | T001、T002 | N-042、N-047 |
| `skills/spec-plan/SKILL.md` | 切完即排拓扑序、排不出即合并 | T001 | N-047 |
| `skills/run-phase/SKILL.md` | 游标三句：只记最近一次、收口读回执、不得当基线 | T002 | N-042 |
| `skills/task-breakdown/SKILL.md` | 冲突图只排期、不判包界（指针，不复制 S1–S4） | T002 | N-042 |
| `skills/spec-plan/templates/phase-template.md` | 索引「依赖」列后一句「可并行组由写集算」 | T002 | N-042 |

- **读集**：上表五个路径当前字节，加 `phases/index.md` 的行数与依赖清单。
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
- **缓解**：把这一行写进 `index-template.md` 的必填段，或改成派生值（二选一由 phase-maker 定，见未决）。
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
前置：索引现有依赖列；本卡执行时 24 行现状（`wc -l` 62）。
怎么做：排一次 → 抽查两对互相等的卡 → 排不出则合并。
怎么验收：`node --test tests/contract/phase-index-write-authority.test.mjs` 退出 0，加断言拓扑序可排。
证据：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`；不证排期执行。
下游：T002 在无环序上算并行组。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P23；PRD-P7；N-047；包 15 D-1；FR-ROUTE-020；AC-ROUTE-019、AC-ROUTE-023；AC-ROUTE-029
- **输入**：`phases/index.md:10-31`；`skills/spec-plan/SKILL.md` 拆卡节
- **文件 / 符号**：`phases/index.md`、`skills/spec-plan/SKILL.md`；符号 `拓扑序`
- **动作**：只拿依赖列排一次 → 抽查两对互相等 → 排不出即合并并写理由
- **使用场景**：`p23-scheduler`｜切完卡那一刻｜`phases/index.md` 依赖列｜排出无环序｜只画图不排不算
- **输出 / 失败**：无环序与抽查记录；失败信号是排不出却写「已定序」
- **边界 / 禁止改动**：不改历史 20 行、不新增字段、不改包界判据
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是当前 24 行；反例是 A 等 B 且 B 写 A 的文件的表，必须判切错并合并
- **RED/GREEN 门禁命令**：`node --test tests/contract/phase-index-write-authority.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P23-TOPOLOGY；断言「索引依赖列能排出无环序」在改前必须因缺「切完即排」正文而失败
- **GREEN 判定器**：ORACLE-P23-TOPOLOGY；无环序可排、抽查两对被合并；反例是硬排一张环，必须仍红
- **证据**：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`
- **覆盖上限**：只证排得出，不证排期执行
- **停止 / 恢复**：排不出时停该两张卡的合并，回原切卡作者重切
- **完成**：前置：命令可跑。完成条件：无环序、抽查合并、反例红

### 任务 2：并行时各带基线与回执，游标不当基线；可并行组由写集算

为什么做：单游标后写覆盖前写；按文件耦合切让并行度掉到 1–2 路。
交付什么：`skills/run-phase/SKILL.md`（游标三句）；`phases/index.md`（导航段「可并行组」一行）；`skills/spec-plan/templates/phase-template.md`（一句「可并行组由写集算」）；`skills/task-breakdown/SKILL.md`（一句「只排期不判包界」）。
失败信号：后写覆盖前写且无人指出；只写「允许并行」而没有可读回执。
谁在什么时候用：`p23-parallel-runner`｜三个 Phase 并行开工后｜`phases/index.md` 与各自回执｜回执各自可读、基线各不相同｜不拿游标当基线。
不做什么：不改宪法、不加分键字段、不新增第二账本。
前置：T001 的无环序；`stage-runtime.mjs:730`、`check-stage-steps.mjs:3055` 的现状。
怎么做：写三句 → 加索引一行 → 算可并行组 → 用 P2 被 P4／P5／P6 覆盖的实测当反例。
怎么验收：`node --test tests/contract/phase-index-write-authority.test.mjs` 退出 0，加断言三句与索引行在场。
证据：`quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/`；不证游标该不该分键。
下游：P24 读这三句作分键前提。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P23；PRD-P7；N-042；包 15 D-2、D-3；FR-ROUTE-020；AC-ROUTE-019、AC-ROUTE-023
- **输入**：`tools/cli/stage-runtime.mjs:730`、`tools/cli/check-stage-steps.mjs:3055` 的单游标现状；`phases/index.md` 写入集列
- **文件 / 符号**：`skills/run-phase/SKILL.md`、`phases/index.md`、`skills/spec-plan/templates/phase-template.md`、`skills/task-breakdown/SKILL.md`；符号 `可并行组`、`phase_progress`
- **动作**：写游标三句 → 索引加一行 → 按写集算可并行组 → 用 P2 被覆盖的实测当反例
- **使用场景**：`p23-parallel-runner`｜三个 Phase 并行开工后｜`phases/index.md` 与各自回执｜回执各自可读、基线各不相同｜不拿游标当基线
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

本卡交付时四个动作各真做一次，不是只写完成信号：

1. **机械自检**：`node --test tests/contract/phase-index-write-authority.test.mjs`（基线 7 绿）退出 0；
   再跑 `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`——
   落卡期本卡上有 4 条追踪行红（见「已知预期红」），那 4 条不算自检通过。
   跑不了写 `unavailable — 原因＋owner`，不写通过。
2. **贴卡要点**：要点直接写进聊天（判定器、两张卡各改哪一处、四个动作落在哪一句、三条验收各判什么），
   不写文件、不给链接、不给摘要；动作与时间记 `quality/evidence/build-code/P23/display.md`（任务根）。贴出即交付，不等确认。
3. **同源＋异源两路审**：同源一人、异源一个 bundle 同批发 `skills/wh-review/SKILL.md#author-review-dispatch`，
   两路读同一版产物、互不看发现；原件落 `quality/reviews/`（任务根）。任一路真不可用记「未执行」＋owner＋恢复条件。
4. **落正本**：`specs/delivery-quality-routing-cost-20261130/phases/P23-index-topology-and-cursor.md`、
   `phases/index.md` 的本卡行与导航段「可并行组」一行、以及 `skills/spec-plan/SKILL.md` 等四处方法正文；
   证据目录只放原件，不放卡的副本。

## 这一 Phase 怎么验收？

本节是附节，主体是：**只拿索引两列排出可执行排期，并让三个 Phase 真并行一次。**
证据落一个目录、按类型分子目录、共用 AC-ROUTE-029。
「根本没做」长什么样：只画了一张依赖图没排；只写「允许并行」没有回执；用「先写哪个文件」当顺序。

不适用 —— 本卡无页面与交互交付。

### 验收 1：AC-ROUTE-029 只拿依赖列排出无环序，环被当场合并

- **怎么验**：`p23-topology-reader` 没写过本卡、没参与任务 1。在本卡最后变更落盘后，
  他只拿 `phases/index.md` 的依赖列排序一次，再抽两对「互相要对方产出」的卡核对。
- **测试数据从哪来**：真实输入是 `phases/index.md`（执行时 24 行，含本卡与 P21／P22／P24 四行）；反例是 C-2 的实测形态，
  由 `p23-writer` 放在 `quality/evidence/build-code/P23/topology-negative.md`。
- **怎样算通过**：24 行全进拓扑序、无环；抽查的两对若互相等，被合并而不是硬排。
  下游接受记录：`p23-judge` 据这份排序写「哪几路可并行」，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-1/`；
  `trace.jsonl` 记排序过程，`result.json` 记抽查，`use.json` 同目录。
- **谁判**：`p23-judge`，未参与写卡与实施的独立判者。
- **什么条件停手**：排不出时判切错并合并，不改判据凑过。
- **证明哪几条需求**：N-047；AC-ROUTE-029。

### 验收 2：AC-ROUTE-029 三个 Phase 并行后各自回执可读，游标没被当基线

- **怎么验**：`p23-parallel-runner` 没写过本卡、没参与任务 2。在本卡最后变更落盘后，
  让三个 Phase 并行开工（或按真实并行的历史回放），完后读各自派发回执与基线 commit，再读一次收口时的游标。
- **测试数据从哪来**：真实回执取 `quality/reviews/` 与 `quality/evidence/build-code/P23/` 下的三份；
  历史反例取 B-5 原件（P2 被 P4／P5／P6 依次覆盖那次）。
- **怎样算通过**：三份回执各自可读、基线各不相同；收口件里不出现「游标作为基线」的用法。
  **「两个 Phase 的记录互不覆盖」不在本条判**（归 P24 的 AC-ROUTE-030），本条不冒领。
  下游接受记录：`p23-judge` 据三份回执写「并行真的能并」，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/face-2/`；`receipt-1.json`…`receipt-3.json`、`result.json`、`use.json`。
- **谁判**：`p23-judge`，与验收 1 同一判者；只读 face-2 原件。
- **什么条件停手**：真不可并行时记 `incomplete` 与 owner，不把「允许并行」写成已并行。
- **证明哪几条需求**：N-042；AC-ROUTE-029。

### 验收 3：AC-ROUTE-029 可并行组从写集算得出，且没有被拿来定包界

- **怎么验**：`p23-boundary-reader` 没写过本卡。他只拿索引两列算出「可并行组」，
  再拿 `skills/task-breakdown/SKILL.md#breakdown-package` 核这句用法，指出冲突图被用在哪、没被用在哪。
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
- **七步流程指针**：`skills/spec-maker/SKILL.md#ordinary-package-work`。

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

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#Appendix A`
- **写入集**（推荐，不校验）：`phases/index.md#execution-index`；完整路径集合见索引行。
- **依赖**：`P21、P22、P16`
- **消费者**：build-code 并行执行者、未来切卡的计划作者与 P24 作者
- **gate_cmd**：node --test tests/contract/phase-index-write-authority.test.mjs
- **oracle**：ORACLE-P23-SCHEDULE；断言位置=`tests/contract/phase-index-write-authority.test.mjs` 的索引解析用例与本卡新增的拓扑序断言
- **evidence_path**：planned: `quality/evidence/build-code/P23/acceptance/index.json`
- **STOP**：排不出时判切错并合并，不硬排；索引行被洗掉回导航写者；分键诉求转 P24，不私自改宪法。
- **覆盖 AC**：AC-ROUTE-029
- **Done**：前置（不作完成条件）：`gate_cmd` 退出 0、两张任务卡的门禁命令可读。
  完成条件（只写效果）：三次回放由同一独立判者逐次只读本次原件判过——无环序、三份并行回执、可并行组不判包界；
  `spec.md#Appendix A` 的 AC-ROUTE-029 已由 lead 追加（未追加记 `incomplete`，owner=lead）。

- **AC-ROUTE-029**：incomplete `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/index.json`（验收 29（索引排出无环序与并行组）；本卡首判，设计态完成、实现未发生，三次回放与下游接受均未执行；owner=P23 实施者与独立判者；恢复条件＝本卡任务全部落地后按卡内三次回放面各真跑一次，再由没写本卡的人判）
