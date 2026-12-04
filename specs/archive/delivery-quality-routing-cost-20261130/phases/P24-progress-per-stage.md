<a id="phase-P24"></a>

# Phase P24 — 进度按 Phase 分开存：同一 build-code stage 内两个 Phase 同时写，谁也不覆盖谁（宪法级，单独验证，不并批）

本文件写给本 Phase 的实施者、独立审查者与用户。
读完要能说清：改哪一句宪法、为什么必须单独验证、同一 stage 内两个 Phase 同时写时各自的进度怎么读。
本卡的判定器只有一个：**同一 build-code stage 内两个 Phase 各写一次进度，后写者读到的是自己那一条，先写的记录还在；
`facts.jsonl` 里能读出两条互不覆盖的进度记录。**
本卡把新增验收写成 AC-ROUTE-030，原文见末节，追加 owner=lead；本卡不改 `spec.md`。
**本卡是宪法级改动，单独验证、不并批**：它不并入包 13／14／15 的任何一张卡。
用户对「改 `CONSTITUTION.md:174` 这一句」的点头已在 2026-12-03 给出：**统一，按阶段分键**
（**由 lead 转达，本卡作者未直接收到用户原话**；原件与转达链见 `quality/evidence/build-code/P24/user-approval.md`，
登记见 `decision-log.md` 第 6 段 E-042；派发 brief 见 `quality/evidence/phase-dispatch/P7/spec-maker-3-cont/brief.md`）。宪法那一句已由本轮 spec-maker 作者落地，
剩余实现面（清单落点、两处读取与用例）仍按任务卡交唯一实施者；点头不放宽「进度不证明完成」的语义。

## 为什么现在做，依据是什么？

同一 task 的多个 Phase 共用 build-code stage row 上的一个 `phase_progress` 游标；
两个 Phase 同时干活时，后写的把先写的覆盖掉，先那个 Phase 的进度就丢了。于是团队只能串行——
不是不想并行，是并行了会丢数据。**这一处根因按 `decision-log.md` 第 3 段末的实测更正写**：
不同 stage 本来就各有自己的行，所以缺陷面是「同一 stage 内多个 Phase 共用一个游标」，不是「所有阶段共用一个」。
逐条实读（`575c9f61`）：

- `CONSTITUTION.md:174` **改动前**（`575c9f61` 实读）写「当前 build-code stage row 可保存**一个** `phase_progress` 游标，
  只定位位置、不证明完成、不形成历史序列」；这一句**已不是现行**——2026-12-03 按用户裁决改成
  「进度位置按阶段分键：每个阶段只在自己那条 stage row 上保存自己的进度游标（build-code 现为 phase_progress），
  只定位位置、不证明完成、不形成历史序列；同一阶段内多个 Phase 并行时各按自己的 Phase 分开存、
  读时按自己那一份读，后写者不覆盖先写者；材料提交变化时 stale，纯代码提交不使它 stale」。本节以下按改动前的缺陷面写，引用时不得再称旧句为现行。
- 代码两处按它读：`tools/cli/stage-runtime.mjs:730` 取
  `readTaskFacts(taskPath).find(row => row?.record_kind === "stage" && row.stage === "build-code")?.phase_progress`；
  `tools/cli/check-stage-steps.mjs:3055` 同样按 `row.stage === 'build-code'` 取一条。
- `facts.jsonl` 的 stage row 以 `stage` 为键之一；真正的键位是**同一 stage row 内的 `phase_id`（或经用户确认的等价键）**，
  读的时候按自己的 `phase_id` 读，而不是同一 stage 内所有 Phase 共用一个位置。
- `constitution-checklist.md` 是逐条对照表；**本卡按 2026-12-03 裁定对它只读、零改动**（只改一句既有条款正文、不动条款编号，F8「不新增第二套进度平台」继续管，故不加无独立判法的新行）。

- **结果**：同一 build-code stage 内两个 Phase 同时写进度，各自的记录都在、互不覆盖；读的人按自己的 `phase_id` 读到自己的那一条。
- **非目标**：不改「进度不证明完成」这条语义；不改七类公共入口；不新建第二份进度账本或第二套状态机；
  不动其它阶段的既有记录。
- **与其它 Phase 的区别**：P23 只做「游标不当基线」这三句（不碰宪法）；本卡才做「按阶段分开存」这件宪法级改动。
- **依据**：意图原件 `2026-12-03-270-intents-five-blank-plus-cursor.md` 的 N-055 一节；
  `decision-log.md` 包 15「本单元对这两条各做了一处保留」第 1 条（分键是宪法级，登记未决，owner=用户）。

### 为什么必须单独成 Phase、单独验证？

- S1 对包 13／14／15 都不成立：这三个判定器分别是「照技能写得出卡」「坏材料变红」「排得出」，
  都不产生「同一 stage 内两个 Phase 同时写进度」的现场。
- 拆开后不可与别的包并批：`CONSTITUTION.md` 是构建基准，按 `constitution-checklist.md` 逐条对照，
  并由用户独占点头；并进任何一包都会让别的包的验收顺带把宪法改动算成通过。
- 它只交一个结果：分键后的读写与两条互不覆盖的记录。所以一张卡、两张任务卡。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-055 | 进度表按阶段分开存 | `decision-log.md` 第 3 段末的实测更正与包 15 三件摘要（`:2375-2390`）；`CONSTITUTION.md:174`；原件 `2026-12-03-270` | 并行不丢数据；不是允许并行，是同一 stage 内各 Phase 各存各的 | `两个 Phase 的执行者`｜同一 build-code stage 内同时写进度那一刻｜各自 `phase_id` 的进度位置｜后写者读自己的键、先写者记录仍在｜不改「进度不证明完成」 | T001/T002 |

不承接：N-042 的「游标不当基线」三句归 P23（本卡只做分键，不重复那三句）；
A-8 无正本，登记未决，owner=lead。

## 设计必须逐条有源（唯一判据）

1. **每条设计必须有源**：两张任务卡每处改动都指到 N-055；指不到的记 `无源增量`。
2. **删除测试**：「把它删掉，哪条原需受损？」答不出就删。
3. **派发前先做内部调研**：已有宪法句（`:174`）、两处读取（`stage-runtime.mjs:730`、`check-stage-steps.mjs:3055`）、
   已有 stage row 的 `stage` 键与 `phase_progress` 字段。不能复用：把进度写进新的账本文件（那是第二套进度权威，
   违反「task 目录不建第二套进度权威」）。
4. **明令禁止的形态**：新增第二份进度账本或状态机；为让检查器读到而新增 schema；
   把「进度不证明完成」改成「进度证明完成」。
5. **本卡无源增量自查**：

| 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `CONSTITUTION.md:174` 那一句改成分键 | N-055 | 删后宪法仍只许一个游标，分键实现无依据 | 保留 |
| `constitution-checklist.md` **零改动**（历史口径是「同批一条」，已废止） | N-055 | 保留「零改动」这条判据：改宪法只动一句既有条款正文时，清单按裁定不加行 | 保留 |
| `stage-runtime.mjs` 读取按阶段取 | N-055 | 删后读的还是那一条，后写覆盖 | 保留 |
| `check-stage-steps.mjs` 读取按阶段取 | N-055 | 删后身份校验读错阶段 | 保留 |
| 第二条进度账本或新状态机 | 无源 | 删掉不损原需，且违反既有边界 | 不建 |

F5 改既有条；F8 最小改；F10 不造生成器；F11 不建控制面。

## 这一 Phase 交出什么？

一句话：同一 build-code stage 内两个 Phase 同时写进度，各自的记录都在，读的人按自己的 `phase_id` 读到自己的那一条。

- **本 Phase 结果**：宪法一句改成按阶段分键（清单零改动，裁定见「已决事实」）；读写两侧与 `facts.jsonl` 记录方式改成同一 stage 内按 `phase_id` 各存一条。
  对应原问题：N-055 的「并行不丢数据」。
- **非目标**：不改进度语义、不改七类公共入口、不动历史记录、不做 P23 的三句。
- **与相邻 Phase 的边界**：P23 交回「游标只记最近一次、收口读回执、不得当基线」三句；
  本卡在这三句之上做分键，不改它们。P22 交回读器措辞，本卡不改读器。
- **改动前**（`575c9f61` 实读）：`grep -n phase_progress CONSTITUTION.md` = 1 行（`:174`）；
  `grep -n 'phase_progress' tools/cli/stage-runtime.mjs` 命中 `:730`；
  `grep -n 'phase_progress' tools/cli/check-stage-steps.mjs` 命中 `:3055`；`facts.jsonl` 的 stage row 以 `stage` 为键。
- **改动后**：宪法允许同一 stage 内按 Phase 各存自己的进度；两处读取按当前 `phase_id` 取；两个 Phase 同时写后 `facts.jsonl` 有两条互不覆盖的记录。
- **主要风险**：改宪法被读成「放宽进度语义」。替代走法（不选，代价写明）：不改宪法、只在 `run-phase` 加三句（即 P23 的做法）。
  代价是「后写覆盖前写」仍可能被当成事实，只防住「被当基线」这一半。
- **下一步**：用户点头已取得（2026-12-03，统一＝按阶段分键），宪法那一句已落地；lead 指定唯一实施者与独立判者后做剩余实现面；本卡不并批。
- **动手前必读**：`CONSTITUTION.md:165-180`、`constitution-checklist.md` 全表、`tools/cli/stage-runtime.mjs:700-760`、
  `tools/cli/check-stage-steps.mjs:3040-3070`、`docs/architecture/move-map.json`（不新增文件，无需登记）。
- **已决事实**：用户是否同意改宪法这一句**已决**（2026-12-03，统一＝按阶段分键）。
  「清单同批一条判法」的落点**已于 2026-12-03 由 lead 裁定：清单不加新行**。
  理由：`constitution-checklist.md` 现 69 行里没有 `phase_progress` 专属行，最近的是 F8「不新增第二套进度平台」——
  按新增条款要配一条可判清单行，而本卡**不改宪法条款编号、只改一句既有条款的正文**，
  所以正确的判法是「F8 那条继续管第二套平台，本句不另立清单行」；
  硬加一行「进度游标按阶段分键」而没有独立判法，会造出 N-034 明禁的「无判法的行」。
  **因此 T001 只交宪法正文一件（代码归 T002），清单不改；AC-ROUTE-030 的 face-2 判「通过」——判据是 `git diff --stat constitution-checklist.md` 为空，有改动即红。**

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/readiness-p24-head.output | 机器 | 计划负责人 |
| `shasum -a 256 tests/contract/check-stage-steps.test.mjs` | 0 | quality/tests/readiness-p24-steps.output | 机器 | 唯一实施者；独立测试者复读 |
| 人工核：宪法一句已分键、清单零改动、用户已点头 | 一句＋零改动 | quality/evidence/build-code/P24/user-approval.md | 人 | 计划负责人；用户 |

## 这一 Phase 给谁用，什么时候用？

> `p24-two-stage-writer`｜用户点头后、同一 build-code stage 内两个 Phase 同时写进度那一刻｜`facts.jsonl` 与 `CONSTITUTION.md:174`｜两边的记录都在、互不覆盖｜不改进度不证明完成的语义。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `CONSTITUTION.md:165-180` | 改那一句，并保持「进度不证明完成」不动 | 写卡前 |
| `constitution-checklist.md` | 只读核对「零改动」（裁定：不加新行） | 写卡前 |
| `tools/cli/stage-runtime.mjs:700-760` | 按阶段读进度 | 写卡前 |
| `tools/cli/check-stage-steps.mjs:3040-3070` | 按阶段读进度并做身份校验 | 写卡前 |
| `2026-12-03-270-intents-five-blank-plus-cursor.md` 的 N-055 一节 | 意图逐字原文 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：N/A — 只改既有宪法一句、读写两侧与两份测试，不建新文件；`constitution-checklist.md` 零改动。
- **修改**：**十二个路径**（2026-12-04 实测：原表 7 条，P24 子代理实改 10 个代码/测试文件，加上 `CONSTITUTION.md` 与只读核对的 `constitution-checklist.md` 共 12 行；**下面 5 个是「取当前 build-code 行」这同一读法的必要波及点**，缺它们分键后真实调用会抛错或读错）（含写入侧 `runtime/task/task-store.mjs` 与 `tests/contract/stage-progress-contract.test.mjs`），见下表。
- **禁止改动**：进度「不证明完成」的语义；七类公共入口；其它 20 张卡；其它三张新卡的字节。

| 文件 | 改什么 | 任务 | 需求 |
| --- | --- | --- | --- |
| `CONSTITUTION.md` | `:174` 那一句改成分键；其余不动 | T001 | N-055 |
| `constitution-checklist.md` | **不改**（只读核对：`git diff --stat` 须为空；裁定见「已决事实」） | T001 | N-055 |
| `tools/cli/stage-runtime.mjs` | 读取按当前阶段取 | T002 | N-055 |
| `tools/cli/check-stage-steps.mjs` | 同上，并保住身份校验 | T002 | N-055 |
| `tests/contract/check-stage-steps.test.mjs` | **只加读侧用例**（按 `phase_id` 读得到自己那条）；写入侧用例不在这里（该 CLI 零写入） | T002 | N-055 |
| `runtime/task/task-store.mjs` | `validateCursor`（`:66`）与 `phase_progress` 落行（`:93`）按 `phase_id` 分键 | T002 | N-055 |
| `runtime/task/delivery-claims.mjs` | 跨行合并 gate marker：分键后同一 build-code 有多行，按「携带该事实的那一行」取，不再假定最后一行 | T002 | N-055 |
| `tools/cli/check-added-failure-masks.mjs` | 按 `--phase` 过滤后再判，不再假定单行 | T002 | N-055 |
| `tools/cli/check-replay.mjs` | 跨行找 replay 绑定 | T002 | N-055 |
| `tools/cli/measure-main-agent-cost.mjs` | 不再要求 build-code 只有一行（两行时会抛 `review_source_ambiguity`） | T002 | N-055 |
| `tests/contract/evidence-manifest.test.mjs` | 断言改为「每 Phase 一条」 | T002 | N-055 |
| `tests/contract/stage-progress-contract.test.mjs` | **新增两条用例：「P24 分键」（顺序重写，抓 append-only）与「P24 并发」（受控重叠，抓 lost update），都走 fixture 的真 `run` 入口、都先写用例跑红**；`:78` 的 `rows.length===1` 改为「按 `phase_id` 各一条」，`:80` 的 `action` 断言同步 | T002 | N-055 |

- **读集**：上表**七个**路径当前字节（其中 `constitution-checklist.md` 只读、零改动；含 `runtime/task/task-store.mjs` 与 `tests/contract/stage-progress-contract.test.mjs`），加 `runtime/interface/runtime-facade.mjs`（只读，确认没新增公共入口）。
- **定序写主**：同一路径一个写者；**T001 只交宪法那一句（2026-12-03 已由本轮作者落地），
  清单不改**（裁定见「已决事实」）；**T002 独占代码与测试**（读取侧两处＋写入侧三处＋两份契约测试）。
  **与 P22 的共享路径**：`tools/cli/check-stage-steps.mjs` 与 `tests/contract/check-stage-steps.test.mjs` 由 P22（T006）先写、
  本卡 T002 后接其当前字节；`tools/cli/stage-runtime.mjs` 归本卡独写。索引里本卡依赖 P22、P23 与 P16
  （P16 是索引行里的直接依赖：T002 改的是 `run-phase` 执行时写的进度，读它的方法前先接 P16 当前字节）。
  **「不并批」指验收不并批**（本卡的 AC-ROUTE-030 单独判，不引用也不被引用其它三卡），不是无依赖。
- **接口符号清单**：无新增导出符号；被引用的字段名是 `phase_progress` 与 `stage`。
- **合并责任**：唯一实施者按任务号合入；**宪法改动单独一个提交**（清单不加行，所以没有「与清单同批」这回事）。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先核宪法那一句（T001 已落地），再改写入侧三处与读取侧两处、两份契约测试（T002）。
**T001 已完成**（宪法句已按用户 2026-12-03「统一＝按阶段分键」落地；清单按裁定不改，不再有未完成面）。
**T002 的 RED 是「同一 stage 内两个 Phase 同时写之后只剩一条记录」**——这条真会红：
`tests/contract/stage-progress-contract.test.mjs:78` 现钉死 `rows.length===1`，写完两次仍只有一条。
本卡只证「分键生效、互不覆盖」，不证「并行一定更快」。

- **风险**：宪法改动被读成放宽进度语义；实现者自行改宪法。
- **影响**：所有阶段的进度读写；所有读 `phase_progress` 的检查器。
- **缓解**：宪法一句与代码同批判；清单按裁定零改动（`git diff --stat` 为空即为合规）；点头已于 2026-12-03 取得，宪法句由作者落地、代码只由唯一实施者改。
- **回滚**：宪法与清单整句替换即可回退；两处代码各自独立可回退；不可逆步骤：无。
- **补救与交接**：点头已取得，不再记 `blocked-by-user`；宪法句若被读成放宽进度语义，按「回滚」整句替换即可回退；整卡承接人=`p24-writer`、剩余实现面待 lead 指派唯一实施者；截止=本卡收口前。
- **触发条件**：`facts.jsonl` 里同一 stage 内两个 Phase 同时写后仍只有一条进度记录；或宪法句被改出「进度证明完成」。
- **预演失败**：①`p24-writer` 未取用户点头就改宪法——信号是 `git diff CONSTITUTION.md` 有 hunk 而无
  `user-approval.md`，动作是回退并停该路径；②同一 stage 内两个 Phase 同时写后只剩一条——信号是 `facts.jsonl` 只有一条
  `phase_progress`，动作是回 T002；③改完 `check-stage-steps` 从 237 绿变红——信号是身份校验读不到阶段，
  动作是回滚该 hunk 并保住「进度不证明完成」语义；④**只改两处读取不够**——写入侧
  `writeBuildCodePhaseProgressCursor` 每次都把 `phase_progress` 覆盖成新对象，`runtime/task/task-store.mjs` 的
  `writeStageRowLocked` 找到同一条 build-code 行就整行替换、`validateCursor` 只认 `phase_id/task_id/phases_head/base_head/recorded_at`
  五个键，`tests/contract/stage-progress-contract.test.mjs:78` 已把 `rows.length===1` 钉住；信号是 T002 改完该用例仍绿、
  真写两次仍只剩一条——**该项已于 2026-12-03 由 lead 裁定并入写集**（见下方「文件 / 符号」与做法顺序），不再挂未决；陌生人在裁定前看到的是旧字节，现已不是当前状态。

## 下一消费者拿什么继续？

- **下游**：阶段收口者按分键后的记录读进度；后续并行执行的 build-code 执行者。
  残余/未闭环：宪法一句的点头已取得且句子已落地（2026-12-03）；**`spec.md#Appendix A` 的 AC-ROUTE-030 已于 2026-12-03 追加**
  （`grep -n 'AC-ROUTE-030' spec.md` 命中 `:840` 与 `:1618`，不再是缺口）；
  两处读取仍是单游标（`stage-runtime.mjs:730`、`check-stage-steps.mjs:3055`；owner=本卡 T002 实施者）。
- **没有可交接的已核实事实时**：不适用。

## 每张任务卡怎么写？

### 任务 1：宪法那一句改成分键（**清单不加新行**，裁定见「已决事实」）

为什么做：宪法只许一个游标，任何分键实现都没有依据；改宪法不同批改清单就没有对照。
交付什么：**只交 `CONSTITUTION.md:174` 一句**（已按用户 2026-12-03「统一，按阶段分键」落地为
「进度位置按阶段分键……后写者不覆盖先写者」）。**`constitution-checklist.md` 不改**——
裁定理由见「已决事实」：本卡只改一句既有条款的正文、不动条款编号，F8「不新增第二套进度平台」继续管，
硬加一行没有独立判法的行会造出 N-034 明禁的空条目。
失败信号：把清单写成没有判法的行（**本卡明禁**）；把「进度不证明完成」一起改掉；两处读取仍是单游标却宣称 AC-ROUTE-030 已通过。
谁在什么时候用：`p24-reader`｜读宪法这一句时｜`CONSTITUTION.md:174`｜看到分键且仍写「不证明完成」｜不改其它条。
不做什么：不改其它宪法条；不新增条款编号；不改七类公共入口。
前置：用户点头（`user-approval.md`）。
怎么做：改 `:174` 一句 → 逐条对照其余条未被牵动 → **不碰清单**。
怎么验收：`grep -n '进度位置按阶段分键' CONSTITUTION.md` 命中 `:174`；`grep -c '后写者不覆盖先写者' CONSTITUTION.md` = 1；
`grep -c '不证明完成' CONSTITUTION.md` 改前改后同值（语义未放宽）；`git diff --stat constitution-checklist.md` 为空。
证据：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1/`；不证分键已实现。
下游：T002 依据这一句改代码。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P24；PRD-P7；N-055；FR-ROUTE-020；AC-ROUTE-019；AC-ROUTE-030
- **输入**：`CONSTITUTION.md:165-180`；`constitution-checklist.md`（只读）；用户点头原件
- **文件 / 符号**：**只改 `CONSTITUTION.md` 的 `:174` 一句**；`constitution-checklist.md` 只读不改；符号 `phase_progress`（本任务 1）
- **动作**：改 `:174` 那一句为分键 → 逐条核其余条未被牵动 → **清单不改**（裁定）
- **使用场景**：`p24-reader`｜读宪法这一句时｜`CONSTITUTION.md:174`｜看到分键且仍写不证明完成｜不改其它条
- **输出 / 失败**：一句改（清单零改动）；失败信号是改掉「不证明完成」语义、或自行给清单加无判法的行
- **边界 / 禁止改动**：不改其它宪法条、不新增条款编号、不改公共入口
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是改后 `:174` 一句；反例是把「不证明完成」删掉，`grep` 断言必须失败
- **RED/GREEN 门禁命令**：`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`（用例级；该文件基线 3 红）
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：**本任务已完成，RED 已消费**——原写「清单含分键那一条在改前必须失败」，
  但清单按裁定不加行，这条 RED 不成立。
  **2026-12-04 更正**：此处原写「`ORACLE-P24-CONSTITUTION` 全仓 `grep` = 0、没有承载体」，
  那是补断言之前的状态，**现已不成立**——四条断言已建在
  `tests/contract/p24-constitution-split.test.mjs`（4 条用例，2026-12-04 `pnpm exec vitest run` 实测全绿）。
  判法改为这四条结构断言（计数精确值），不再是「没有承载体」。
- **GREEN 判定器**：ORACLE-P24-CONSTITUTION；宪法句分键（`grep` 命中 `:174`）、`后写者不覆盖先写者` 在场、`不证明完成` 仍在、清单零改动；反例是删掉「不证明完成」，`grep -c` 断言必须变红
- **断言位置**：`tests/contract/p24-constitution-split.test.mjs`（四条 `it` 标题均含 `ORACLE-P24-CONSTITUTION`；
  行号不写死，先 `grep -n` 定位承载行再断该行含「分键」）。与 `tests/contract/stage-progress-contract.test.mjs`
  不重复：那个文件判 `facts.jsonl` 的写入行数与并发覆盖行为，本文件判宪法正文与清单的字节形态。
  负例形态：`不证明完成` 断言 `grep -c` 恰为 2，删一处即变 1 变红（2026-12-04 在临时副本上实测红，仓库原文未动）。
- **证据**：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1/`
- **覆盖上限**：只证宪法一句的字节，不证分键已实现（那归 T002）
- **停止 / 恢复**：点头已取得（2026-12-03）；清单落点已裁定为**不加新行**（2026-12-03 lead），不自行加无判法的行
- **完成**：**本任务已于 2026-12-03 完成**（`:174` 含分键 1／含「后写者不覆盖先写者」1／仍含「不证明完成」2／清单零改动 0，四条实跑通过）。**所以它不再挂在实施链上**：T002 直接以已落地的宪法句为依据开工，不把本条当待办。
  **face-2（清单面）的判定统一为「通过」，不再记 `incomplete`**（2026-12-04 第四轮 finding 12：
  原文一处写「T001 已完成」、一处写「face-2 记 incomplete」，独立判者无法确定该面到底算不算完成）。
  判法改为可执行且可复算：**清单零改动本身就是通过条件**——
  `git diff --stat constitution-checklist.md` 为空 即判通过；**有改动（含自行加行）即判红**。
  判据、证据（`git diff --stat` 空输出原件）、责任人（`p24-judge`）三者写清，不留「有意不加所以不判」的悬空状态。

### 任务 2：两处读取按 phase_id 取，同一 stage 内两个 Phase 各留一条记录

为什么做：两处按 `stage === 'build-code'` 只取一条；同一 stage 内两个 Phase 同时写，后写覆盖前写。
交付什么：**读取侧三处**（`tools/cli/stage-runtime.mjs` 的 `phaseReviewDiffBase` 与
`tools/cli/check-stage-steps.mjs` 的游标读法）＋**写入侧三处**
（`tools/cli/stage-runtime.mjs:1598` 的 `writeBuildCodePhaseProgressCursor`、
`runtime/task/task-store.mjs:66` 的 `validateCursor`、`:93` 的 `phase_progress` 落行）
全部按 `phase_id` 分键；`tests/contract/check-stage-steps.test.mjs`
（一条用例造出两条互不覆盖的记录）。
失败信号：只改读取不改写入（写入侧仍是一行一游标，读侧分键没有意义）；
只改一处读取；分键后身份校验读错阶段；动历史记录。
谁在什么时候用：`p24-two-stage-writer`｜同一 stage 内两个 Phase 同时写进度｜`facts.jsonl`｜两条记录都在、各自可读｜不改进度语义。
不做什么：不新增账本、不加 schema、**不动历史记录**（历史行保持原样，只对新写入生效）。
前置：T001 的宪法句**已落地**（2026-12-03 实测 `grep -c '进度位置按阶段分键' CONSTITUTION.md` = 1），所以本任务不再等它。
**为什么写入侧必须进写集**：`tests/contract/stage-progress-contract.test.mjs:78` 现把
`rows.length===1` 与五键集合钉死、`:80` 钉 `action==='replaced'`；
只改读取侧时，写入侧永远只留一条记录，「两条互不覆盖」这个验收**交不出来**。
**做法顺序（先红后绿，不许倒）**：

1. **先写两条用例**（第三轮 finding 8：并发用例必须与顺序用例**同批先写**，不许等验收时补）：
   **1a 顺序重写用例**（抓 append-only）＋ **1b 受控重叠用例**（抓 lost update，barrier 放在**取锁之前**）。
   两条都先红、再改实现，都在 `tests/contract/stage-progress-contract.test.mjs`（用现成 `fixture()`，走真 `run` 入口）。1a 断言
   「同一 build-code stage 内两个 Phase 各写一次后，`facts.jsonl` 有**两条**记录、各自按 `phase_id` 可读、
   先写者未被覆盖」。**这一步只加用例，不改实现。**
2. **跑红**：`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`，
   必须红在 `assert.equal(rows.length, 2)`（当前整行替换只剩一条）。**红不到就停，回看用例写得对不对。**
3. **改写入侧**：`task-store.mjs` 的 `validateCursor` 与 `phase_progress` 落行按 `phase_id` 分键；
   `stage-runtime.mjs:1598` 的 `writeBuildCodePhaseProgressCursor` 按 `phase_id` 取自己的那条。
4. **改读取侧**：`stage-runtime.mjs` 的 `phaseReviewDiffBase` 与 `check-stage-steps.mjs` 的游标读法按 `phase_id` 取。
5. **改契约测试**：`stage-progress-contract.test.mjs:78` 的 `rows.length===1` 改为「按 `phase_id` 各一条」，
   `:80` 的 `action==='replaced'` 同步。
6. **跑绿**：两条 `-t` 命令（`P24 分键` 与 `P24 并发`）都转绿；再跑整文件确认没碰坏其它用例。
7. **补无锁负例**：临时去掉锁验证 `P24 并发` 会红（证明它真抓丢更新），然后还原。

**新用例放哪、怎么写（这是唯一能真跑的路）**：

**放 `tests/contract/stage-progress-contract.test.mjs`**，用它现成的 `fixture()`——
该夹具的 `f.run()` 就是 `stage-runtime.mjs run --action=execute`（真写入入口），
`cursor-input.json` 走 `--input`、head 由夹具从真实 git 取 40 位；文件里已有
`import assert from 'node:assert/strict'`（`expect` 也在，但本文件主体用 `assert`）。

**为什么不能放 `check-stage-steps.test.mjs`**：那个文件的 `invoke` 跑的是
`tools/cli/check-stage-steps.mjs`，实测该 CLI **零写入**（`grep -c 'writeStageRow\|writeBuildCodePhaseProgressCursor'` = 0），
`facts.jsonl` 不会多出记录，照它写 `rows.length` 只会是 0（「根本没写」），不是「后写覆盖前写」。
**为什么不能直接调函数**：`writeBuildCodePhaseProgressCursor`（`stage-runtime.mjs:1598`）是
`async function` 且**没有 export**，卡内 `:152` 也写着「无新增导出符号」；只有 `readTaskFacts`
（`task-store.mjs:47`）可 import。所以「函数直调」这条路不成立，不要再写进卡里。

```js
// tests/contract/stage-progress-contract.test.mjs，沿用本文件 fixture() 与 assert
// 前提（见下方「必须补的两点」）：POST_PHASE_MATERIALS 里要先有 P23 与 P24 两行
test('P24 分键：不同 Phase 各一条、同一 Phase 重写只留一条', () => {
  const f = fixture();
  try {
    const write = phase => {
      writeFileSync(join(f.repo, 'cursor-input.json'),
        JSON.stringify({ phase_progress: { phase_id: phase, task_id: 'T001' } }));
      return success(f.run());           // success() 断言 exit 0 并返回 json
    };
    // 必须读原始 facts.jsonl，不能用 store.readTaskFacts：那是被测系统自己的读函数，
    // 一个「写侧 append、读侧在 readTaskFacts 里按 phase_id 去重」的实现会让它只返回最新一条，
    // 于是本用例全绿，而 facts.jsonl 实际有 3 行 —— 那样测的是读侧去重，不是写入分键。
    const readRows = () => readFileSync(join(f.taskPath, 'facts.jsonl'), 'utf8')
      .split('\n').filter(Boolean).map(line => JSON.parse(line))
      .filter(r => r.record_kind === 'stage' && r.stage === 'build-code');
    const rowsFor = phase => readRows().filter(r => r.phase_progress?.phase_id === phase);

    const p24First = write('P24');       // 先写 P24
    const p23First = write('P23');       // 再写 P23（不同 Phase，应各留一条）
    assert.equal(readRows().length, 2, '两个不同 Phase 应各留一条');

    // 关键：把 P23 再写一次。分键正确的实现只该覆盖 P23 自己那条；
    // 「每次都 append、不按 phase 分键」的错实现会变成 3 条 / P23 两条 —— 这条才抓得到 append-only。
    const p23Second = write('P23');

    assert.equal(readRows().length, 2, '同一 Phase 重写后总数仍应为 2；append-only 会变 3');
    assert.equal(rowsFor('P23').length, 1, '同一 Phase 只该留一条；append-only 会是 2');
    assert.equal(rowsFor('P24').length, 1, '另一 Phase 不受影响');

    // 证明「是覆盖、不是留着旧的」：存活那条的 recorded_at 应等于第三次写入自己的值
    assert.equal(rowsFor('P23')[0].phase_progress.recorded_at, p23Second.phase_progress.recorded_at,
      '留下的应是最后一次写入，不是第一次');
    assert.equal(rowsFor('P24')[0].phase_progress.recorded_at, p24First.phase_progress.recorded_at,
      'P24 未被这次写入影响');
    // 两个 Phase 的记录各自独立（不拿 base_head 比：两 Phase 可能在同一 HEAD 写完）
    assert.ok(p23First && p23First.phase_progress.phase_id === 'P23');
  } finally { f.cleanup(); }
});
```

**必须补的一点 + 这条用例抓什么**：

① **`POST_PHASE_MATERIALS` 里要先有 P23 与 P24**。该文件 `:4` 现在只有 P1 一行
（`phases/index.md` 一行 + `phases/P1.md`），必须先加 P23／P24 两行索引与
`phases/P23.md`／`P24.md` 两份正文，否则 `f.run()` 会因「phase 不在索引」被拒。

② **用例必须含「同一 Phase 再写一次」这一步**（snippet 里的第三次 `write('P23')`）。
**只写两个不同 Phase 抓不到 append-only**：一个「每次写都 append、不按 phase 分键」的错实现，
写 P24 再写 P23 同样得到两条、也能各自读到——**照样全绿**。
只有「同一 Phase 重写后总数仍为 2、且该 Phase 只留一条」才把 append-only 与正确分键分开。
所以不是「不能写同一 Phase」，而是**必须补一次同一 Phase 的重写**。

**这条用例对三种实现的判别（这是它的设计依据）**：

| 实现 | `rows.length`（三次写后） | 本条判 |
| --- | --- | --- |
| 正确分键（按 `phase_id` 覆盖自己那条） | 2 | **绿** ✅ |
| 整行替换（当前实现，所有 Phase 共用一条） | 1 | **红**在 `assert.equal(readRows().length, 2)` ✅ |
| 只 append、不按 phase 分键 | 3 | **红**在同一条 + `rowsFor('P23').length` 为 2 ✅ |
| append 但按 phase 分组保留多条 | 3 | **红**同上 ✅ |
| **append 写 + `readTaskFacts` 读侧按 phase 去重** | **原始 3 行** | **红**在原始行数 ✅（**这条只有读原始 `facts.jsonl` 才抓得到**；用 `readTaskFacts` 会全绿） |

**为什么必须读原始 `facts.jsonl` 而不是 `store.readTaskFacts`**：后者在**本卡的写集文件**
`runtime/task/task-store.mjs` 里，是**被测系统自己的读函数**。
一个「写侧 append、读侧在 `readTaskFacts` 里按 `phase_id` 只返回最新那条」的实现，
会让 `readRows()` 只看到 2 行、P23/P24 各 1、`recorded_at` 也对——**全绿，但原始文件有 3 行**。
AC-ROUTE-030 说的是「`facts.jsonl` 里能读出两条」，所以断言必须落在**原始文件行数**上。
这条不是假想：`readTaskFacts` 就在本卡要改的文件里。

**比的不是 `base_head`**：两个 Phase 可能在同一 HEAD 写完，`base_head` 相同会被误判成「被覆盖」；
所以改用「总数 + 每 Phase 条数 + 存活记录的 `recorded_at` 是否等于最后一次写入」三组断言。

**门禁命令**：`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`
（**必须用例级**：该文件基线 22 条里 3 红 19 绿，整文件不会 exit 0。
**注意**：`-t 'P24 分键'` 在**用例写进去之前**实测是 `22 skipped`、exit 0——**零匹配不是红也不是绿，是没跑**；必须先把用例建出来，这条命令才有意义。
**跑法已实测**：`pnpm exec vitest run ... -t 'ORACLE-CURSOR-HISTORY'` → `1 failed | 21 skipped`，用例级过滤真生效；
`node --test` 对该文件不可用，实测无输出且 exit 1，所以门禁一律写 `pnpm exec vitest run`）。

**改前必红的依据**：`task-store.mjs:93` 现在把 `row.phase_progress` 整个赋值（同一条 build-code 行被整行替换），
`stage-progress-contract.test.mjs:78` 又把 `rows.length===1` 钉死——所以 `rows.length` 必为 1，第一条 `assert.equal` 就失败。
怎么验收：**用例级** `pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`——新用例改前红、改后绿；再跑整文件确认没碰坏其它用例（该文件基线 22 条里 3 红，整文件不要求 exit 0）。
证据：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-2/`；不证并行更快。
下游：build-code 并行执行者按分键记录读进度。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P24；PRD-P7；N-055；FR-ROUTE-020；AC-ROUTE-019；AC-ROUTE-030
- **输入**：`tools/cli/stage-runtime.mjs:700-760`；`tools/cli/check-stage-steps.mjs:3040-3070`；`facts.jsonl` 的 stage row
- **文件 / 符号**：读取侧 `tools/cli/stage-runtime.mjs`、`tools/cli/check-stage-steps.mjs`；**写入侧 `tools/cli/stage-runtime.mjs`（`writeBuildCodePhaseProgressCursor`，约 `:1598`）、`runtime/task/task-store.mjs`（`validateCursor` `:66`、`phase_progress` 落行 `:93`）**；测试 `tests/contract/check-stage-steps.test.mjs`、`tests/contract/stage-progress-contract.test.mjs`；符号 `phase_progress`、`phase_id`、`stage`
- **动作**：两处读取按当前阶段取 → 写两条同时写的用例 → 核身份校验
- **使用场景**：`p24-two-stage-writer`｜同一 stage 内两个 Phase 同时写进度｜`facts.jsonl`｜两条记录都在、各自可读｜不改进度语义
- **输出 / 失败**：两条记录、身份校验可定位；失败信号是只剩一条或读错阶段
- **边界 / 禁止改动**：不新增账本或 schema、不动历史记录、不改公共入口
- **依赖**：无（T001 已完成，不再是开工前置；本任务的依据是已落地的宪法句）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；行为面有真实断言
- **场景 / 夹具或服务**：正例是同一 stage 内两个 Phase 各写一次；反例是同一 stage 内两个 Phase 共用一个位置，必须仍红
- **RED/GREEN 门禁命令**：`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`（用例级；该文件基线 3 红）
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P24-SPLIT-CURSOR；断言「同一 stage 内两个 Phase 同时写后 `facts.jsonl` 有两条互不覆盖的进度记录」在改前必须失败
- **GREEN 判定器**：ORACLE-P24-SPLIT-CURSOR；两条记录、各自可读、身份校验可定位；反例是共用位置，必须仍红
- **证据**：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-2/`
- **覆盖上限**：只证分键读写，不证并行更快
- **停止 / 恢复**：主工作树 `facts.jsonl` 不可只读回读时停该面，回任务 owner 取真实记录
- **完成**：前置：命令可跑。完成条件：两条记录、身份校验可定位、反例红

### 四个动作落在哪一句（与 decision-maker 同构）

本卡交付时四个动作各真做一次，不是只写完成信号；另加两件同一密度的收口动作：**陌生人首步回放**（N-038）与**对账过期**（N-044）。
四个动作名逐字固定为：**机械自检／贴卡要点／同源＋异源两路审／落正本**。
五件逐件写「输入 → 动作 → 产物（仓内路径） → 完成信号 → **不过长什么样**」；没有可打开产物的那件，算没做。
路径按两个根读：材料根 `specs/delivery-quality-routing-cost-20261130/`；任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/`（下文写「任务根」）。
下面的读数是 2026-12-03 在基线 `d563c0f1` 实跑得来，不是引用上一轮。

1. **机械自检**（作者自己做，不许跳）
   - **输入**：本卡、`phases/index.md` 的本卡行、`spec.md:840` 的追踪行、`CONSTITUTION.md:174`。
   - **动作**：逐条真跑，每条留命令原文、exit 与输出首行：
     ① `pnpm exec vitest run tests/contract/check-stage-steps.test.mjs`——期望 `Tests 237 passed (237)`（基线实测）；
     ② `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`——期望
     `PASS … phase_count=24 task_count=93 errors=0` 与末行 `ALL CHECKS PASSED`，exit 0（基线实测）；同一次输出另有 42 条「缺件结论」
     （readiness.evidence 22／readiness.stale 14／readiness.missing-original 6），那 42 条**只记录、不改 exit**，不算通过也不成本卡覆盖；
     ③ 三个字面读数：`grep -cE '^\| .P[0-9]+' specs/delivery-quality-routing-cost-20261130/phases/index.md` = 24、
     `grep -c '^### 任务 ' <本卡>` = 2、`grep -c '^### 验收 ' <本卡>` = **3**（验收 1／1b／2；1b 是 2026-12-04 异源审查 finding 9 新增的并发面，自检期望值同批改，原写 2 会自检失败）。
   - **产物**：任务根 `quality/evidence/build-code/P24/selfcheck.txt`（逐条命令＋exit＋输出摘录＋归因＋本步的不过长什么样）；
     真跑后 `test -e` 该路径必须退 0，没有这个文件 = 本步没做。
   - **完成信号**：三条都有命令、期望与实际并列；红项有 owner 与恢复条件；`errors=0` 与那 42 条分开记。
   - **不过长什么样**：只写「检查通过」不给命令；把「42 条只记录」说成「errors 里有 42 条」；
     拿宪法那一句在场当分键已实现；抄上一轮输出当这次跑的。
   - **判据可执行**：门禁文件 `tests/contract/check-stage-steps.test.mjs` 基线 **0 红**（237 条），整文件 exit 0 可用。
     但 T002 要动的 `tests/contract/stage-progress-contract.test.mjs` 基线 **3 红**（`ORACLE-CURSOR-GIT` 两条、`ORACLE-CURSOR-HISTORY` 一条，
     22 条／19 过），且要改的 `rows.length===1`（`:78`）就在已红的那条用例里——**不许拿整文件红绿当证据**：
     一律 `pnpm exec vitest run -t '<用例名>' tests/contract/stage-progress-contract.test.mjs` 逐用例记改前改后；
     改前已红的用例不得记成「本任务新增红」，T002 的新用例按「改前红、改后绿」单列。
2. **贴卡要点**（作者直接把要点写进聊天，不写文件、不给链接、不给摘要）
   - **输入**：本卡五件事——判定器一句话、两张任务卡各改哪一处、四个动作落在哪一句、宪法那一句改成什么、**三条验收各判什么（1／1b／2）**。
   - **动作**：在聊天里贴 5–8 条要点正文；贴出即交付，**不等确认**（N-043）；有用户独占的决定才另问一次（本卡的用户点头已于 2026-12-03 取得，
     原件任务根 `quality/evidence/build-code/P24/user-approval.md`，不得再拿「等点头」当停手理由）。
   - **产物**：聊天正文 ＋ 任务根 `quality/evidence/build-code/P24/display.md`（贴出时间、正文首句、执行者名）。
   - **完成信号**：每条能独立读懂；有一行专门写「没做／未验／不可用」；读数带命令。
   - **不过长什么样**：只给路径不给件；把「宪法那一句已落地」说成整卡已完成（清单面与两处读取都还没动）；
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
     ＋ 处置表 任务根 `quality/reviews/P24-disposition.md`（逐条 finding 四态与窄复验的原 ref）。
   - **完成信号**：两路各有真实结果或真实不可用；每条 finding 有四态处置；旧原件不被覆盖。
   - **不过长什么样**：拿同源冒两路；只给结论不给原件；异源写「跳过」；把空 findings 或「发送成功」当质量通过。
   - **基线实况（不是假设）**：2026-12-03 异源三次被入口拒收（`MATERIAL_INCOMPLETE` 两次、`MATERIAL_FORBIDDEN` 一次；
     载体上限当时 1,048,576 字节，现为 `skills/wh-review/scripts/review-materials.mjs:251` 的 `4 * 1024 * 1024`），
     三次都 `blocked_before_dispatch`、0 provider 调用，原件 `quality/reviews/2026-12-03-019…021-make-decision-detail.json`（E-041）。
     **恢复条件**：上限已提到 4,194,304 字节，按同一入口重试一次，仍拒才记 `unavailable`；owner=wh-review 合同 owner（P20）＋lead。
4. **陌生人首步回放**（派没读过卡的人，只给卡与真实输入，记它停在哪一句）
   - **输入**：本卡一张 ＋ 卡内指针给的真实输入（点名到路径：`CONSTITUTION.md:174`、
     `tools/cli/stage-runtime.mjs:700-760`、`tools/cli/check-stage-steps.mjs:3040-3070`、
     任务根 `quality/evidence/build-code/P24/user-approval.md`）；不给摘要、不给结论、不给证据目录。
   - **动作**：派一个**没读过这四张卡、没参与写、没看过本包证据**的新上下文；明确禁止它读证据目录与其它卡，
     允许它按卡内指针读外部文件；要它答五件：先改哪个文件与其中哪个符号、先跑哪条命令与期望结果、
     卡在哪一句（抄原文）、够不够开工、实际读了哪些卡外文件。**不追问、不补充、不提示**——它猜的正是卡没写清的。
   - **产物**：任务根 `quality/evidence/build-code/P24/stranger-replay/`：原答逐字（不改写）、卡住原句与本实例的判定、卡外文件清单。
   - **完成信号**：原答能指到具体文件与可复制命令；卡住处有原文；「读了哪些卡外文件」有清单。
   - **不过长什么样**：自己扮演陌生人；给陌生人看卡外说明或本包结论；只问「能不能开工」而它答不出具体文件与命令；
     把「它说能」当通过。
   - **判者与现存原件**：判者是 `p24-judge`（验收 1 的同一人），只读本次原件；回放路径登记进
     `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1/use.json`，**不新增 AC 面**、不改「两次回放」的派发预算。
     2026-12-03 的 P24 回放停在任务 1（清单落点卡里自己写「未决」；T002 只授权改两处读取、写入侧仍覆盖），原答
     `quality/evidence/build-code/P7/spec-maker-3-stranger-replay/p24-answer.md`（E-040）——**改卡后重开一次，旧答保留不覆盖**。
5. **落正本＋对账过期**（交付进仓，不落证据目录；只追加不改旧正文）
   - **动作 1（落正本）**：把「哪几张卡对应哪些需求、新 AC 号是否已登记」追加到材料根 `decision-log.md` 的
  **`decision-log.md` 不在本卡写集**（该文件写主是 P18；索引里四张卡的写入集都不含它）。本卡只交「追加内容 + 原引用」这一件交付物，**落盘由 lead 或 P18 具名写者做**；执行者不得直接改它——否则只能在「跳过必需交付动作」与「越权改共享正本」之间二选一。
     `## 6. 证据索引` 表末（现末行 `E-043`，`grep -c '^| E-' decision-log.md` = 43）——**只追加**，`git diff` 只有新增行。
     四卡与需求的对应已由 `E-037` 承载、用户点头由 `E-042` 承载；本卡追加本轮步骤补齐那一行，不重写 E-037／E-042。
     定稿是 `specs/delivery-quality-routing-cost-20261130/phases/P24-progress-per-stage.md`、`phases/index.md` 的本卡行、
     `CONSTITUTION.md` 那一句与 `constitution-checklist.md` 一条、两处读取代码；证据目录只放原件，**不放卡的副本**。
   - **动作 2（对账过期）**：把本卡引用的每个共享字面用 `grep`／`wc` 当场重算，逐条写「卡里写的 → 实测 → 命令」：

     | 本卡引用的字面 | 卡里写的 | 实测（基线 `d563c0f1`，2026-12-03） | 命令 |
     | --- | --- | --- | --- |
     | 追踪行红数（「已知预期红」段） | 4 条、owner=lead、时点=本卡执行前 | **0 条**：追踪行已在 `spec.md:840`；该段口径过期，只作历史保留 | `grep -c 'P24卡来源' spec.md` = 1；`run-checks` 实测 `errors=0` |
     | 宪法那一句 | 已按用户裁决落地为分键 | **已落地**：`CONSTITUTION.md:174` 实读「进度位置按阶段分键……后写者不覆盖先写者」 | `sed -n '174p' CONSTITUTION.md` |
     | 清单零改动 | 「待 lead 定点后同批补」（**历史口径，已废止**） | **零改动即通过**：`git diff --stat constitution-checklist.md` 为空 → T001 清单面判**通过**；有改动（含自行加行）→ 判**红** | `git diff --stat constitution-checklist.md` |
     | 两处读取仍是单游标 | `stage-runtime.mjs:730`、`check-stage-steps.mjs:3055` | 两处仍按 `row.stage === "build-code"` 取一条 | `sed -n '730p' tools/cli/stage-runtime.mjs`；`sed -n '3055p' tools/cli/check-stage-steps.mjs` |
     | `stage-progress-contract` 的 `rows.length===1` | 在 `:78` | 仍在 `:78`，且该断言落在**已红**的 `ORACLE-CURSOR-GIT` 用例内 | `sed -n '78p' tests/contract/stage-progress-contract.test.mjs` |
     | 本卡规模 | 2 张任务卡、**3 条验收**、3 个 oracle | 2／3／3 | `grep -c '^### 任务 '`、`grep -c '^### 验收 '`、`grep -o 'ORACLE-P24-[A-Z-]*' \| sort -u \| wc -l` |

     差异写 owner 与落点，已能改的同批改，改不了的登记；发现过期只在聊天里说、不落文件的不算。
   - **产物**：`decision-log.md` 的追加段（材料根）＋ 任务根 `quality/evidence/build-code/P24/reconcile.md`
     （逐条「引用值→实测值→命令→差异结论」）。
   - **完成信号**：每条共享字面有命令、读数与差异结论；过期项有 owner；追加段没动旧正文。
   - **不过长什么样**：只写「已同步」不给命令与读数；拿「宪法已落地」覆盖清单面与代码面；
     改了旧正文（那就不是追加）。

五件的产物都能 `test -e`；下表是判在不在场的清单（基线读数取自 `d563c0f1`）：

| 件 | 产物（仓内路径） | 根 | 基线在场 |
| --- | --- | --- | --- |
| 机械自检 | `quality/evidence/build-code/P24/selfcheck.txt` | 任务 | 未生成，真跑后必须 0 |
| 贴卡要点 | `quality/evidence/build-code/P24/display.md` | 任务 | 未生成 |
| 双路审 | `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路）＋`quality/reviews/P24-disposition.md` | 任务 | 异源拒绝原件 3 份在场；同源路未生成 |
| 陌生人首步回放 | `quality/evidence/build-code/P24/stranger-replay/` | 任务 | 未开；P7 的旧答在 `quality/evidence/build-code/P7/spec-maker-3-stranger-replay/p24-answer.md` |
| 落正本＋对账 | `decision-log.md` 的 `## 6. 证据索引` 追加行＋`quality/evidence/build-code/P24/reconcile.md` | 材料／任务 | `E-037`、`E-042` 在场；本卡追加行与 reconcile 未生成 |

## 这一 Phase 怎么验收？

本节是附节，主体是：**同一 build-code stage 内两个 Phase 同时写进度，看谁的记录还在。**
**陌生人首步回放另出一份原件**（「四个动作」第 4 件，`quality/evidence/build-code/P24/stranger-replay/`），
由 `p24-judge` 在验收 1 读回时一并判，不并进这三条验收、也不新增 AC 面。
证据落一个目录、按类型分子目录、共用 AC-ROUTE-030。本卡单独验证：不引用包 13／14／15 的验收结论，也不被它们引用。
「根本没做」长什么样：只改宪法一句就报分键实现；只跑一条用例就报并行不丢数据。

不适用 —— 本卡无页面与交互交付。

### 验收 1：AC-ROUTE-030 同一 stage 内两个 Phase 同时写，各自的记录都在

- **判据时点**：AC 级三个面跑完后、由 `p24-judge` 判；**本卡是最后一张，不喂下游**，判完即收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

> **AC-ROUTE-030 的完整 Task 承接表（第三轮 finding 2）**：本条由本卡全部任务卡合成承担——**T001–T002** 各自的「来源 / FR / AC」都已引用本 AC；AC 级效果（不是单任务效果）由本条三个回放面按卡末 AC-ROUTE-030 的 Done 一次判。读的人沿「AC → 本卡全部任务 → 各自证据」单向可追到底，不需要另建第二张表。


- **怎么验**：三步都做，缺一步即判不合格（2026-12-04 异源审查 finding 10 修正）——
  1. **先写 P23，再写 P24**（两个不同 Phase，走真实读写入口，不手改 `facts.jsonl`）
     → 用 `pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'` 取原始 `facts.jsonl` 里 build-code 记录，**恰好两条**；
  2. **再用新值重写 P23**（同一 Phase 第二次写）→ 记录数**仍为两条**；P23 那条返回**新值**、P24 那条的值**没被改动**；
     这一步是抓 **append-only**（追加历史的实现会变成三条）；
  3. 三条都用**原始 `facts.jsonl`**（`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'` 的读回断言）校验，不用 `store.readTaskFacts`（那是被测系统自己的读函数）。
  **原写只「各写一次」，追加历史的实现能通过该面**——finding 10 指的就是这个缺口，已按它补第 2 步。
  这次读回**不是**陌生人首步回放（回放只记卡在哪一句，这条要真写出两条记录）；两份原件不互相代替。
- **测试数据从哪来**：真实输入是任务根 `facts.jsonl` 的 stage row 副本（受控 scratch）；
  宪法句与代码取本卡改后字节。
- **怎样算通过**：①②③三步都成立——**重写后仍恰好两条**、P23 返回新值、P24 值不变、两 Phase 各自可读。
  只剩一条、或重写后变成三条、或另一 Phase 的值被改写，任一即判没解决。下游接受记录：`p24-judge` 据两条记录写「并行不丢数据」，产物在 `consumer-run/`，
  完整路径 `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1/`；
  `trace.jsonl` 记两次写入与两次读取，`result.json` 记比对，`use.json` 同目录。
- **谁判**：`p24-judge`，未参与写卡与实施的独立判者。
- **什么条件停手**：只剩一条时停该改动，回 T002；写乱历史记录时立即停并保留原失败。
- **证明哪几条需求**：N-055；AC-ROUTE-030。

### 验收 1b：AC-ROUTE-030 两个写入真正重叠，两条记录与值都还在

- **判据时点**：AC 级三个面跑完后、由 `p24-judge` 判；**本卡是最后一张，不喂下游**，判完即收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

**为什么单列（2026-12-04 异源审查 finding 9）**：验收 1 的用例是**三次顺序写**，
它只证明「按 `phase_id` 分键 + 同一 Phase 重写只留一条」；**顺次写证明不了「同时写」**——
一个「读-改-写」实现（先读整行、再整行写回）在并发下会丢更新，而顺序写照样全绿。

- **怎么验**：`p24-two-stage-writer` 让**同一 task、同一 build-code stage** 的两个 Phase
  **真正重叠地**各写一次进度：两次写入必须并发发起（`Promise.all` 两个 `run --action=execute`，
  或两个独立进程同时启动），不是一前一后。写完后:
  ① 读**原始 `facts.jsonl`**（不经 `store.readTaskFacts`）核 build-code 记录**恰好两条**；
  ② 两条各自 `phase_id` 正确、`base_head`／`phases_head` 与各自写入时给的值一致（**值没被对方改写**）；
  ③ 再用生产读路径各读一次，两 Phase 都读到自己那条。

  **「真正重叠」的可判条件（2026-12-04 第三轮 finding 10 修正，改法关键）**：
  **卡点必须放在「取得锁之前」，不能放在「读到同一个旧状态之后」。**
  我上一版写「两个写入者都先读到同一旧状态再放行」是错的：**正确的加锁实现会因为第一个写者持锁等
  第二个读、第二个又在等锁而互相卡死**——那不是丢更新，是死锁，会误拒正确实现。

  正确做法（二选一）：
  （a）**在进入写入入口之前**用 barrier 对齐两次调用的起跑线（两个 `run` 都到齐后同时放行），
      让两个读-改-写窗口自然重叠；
  （b）在 `stage-progress-contract.test.mjs` 里把卡点注入到**取锁之前**的钩子，
      两个调用都过钩子后再各自取锁、读、写。

  **判据看结果不看时间**：并发后原始 `facts.jsonl` 若只剩一条、或某 Phase 的值被对方改写，即判丢更新；
  **两次调用都必须正常结束（不得出现等待/超时/死锁）**——卡死即判实现不合格（而不是判测试跑法错）。
  时序证据（起止时间戳、barrier 放行记录）只作辅助，**不作为通过依据**。

  **正例与负控的同步设计必须分开（第四轮 finding 8/11）**——原写「同一用例 + 去掉锁必须红」有个漏洞：
  两个进程即使同时启动，也可能顺序跑完，负控偶然变绿，就证明不了它真能抓丢更新。

  **正例（验正确实现能过）**：两个独立 `run` 调用并发写**两个不同 Phase**，各自用**独立的 `cursor-input.json`**
  （不共享同一个输入文件，避免写同一文件本身成为竞争点）；检查原始 `facts.jsonl` 有两条、各自游标值不同、
  两次调用都正常结束。**这一步不要求临界区交错**——正确加锁实现本来就该顺序或交错完成都正确。

  **负控（验用例真能抓丢更新）**：**只在负控里**用测试专用钩子，在「读完旧状态之后、写回之前」把两个写者对齐，
  确保**两个读都先于两个写**；同时**只在负控里**绕过锁（把实现临时改成无锁读-改-写）。
  这样「两条变一条」是必然而不是偶然。**负控不通过＝这条用例没有判别力，判本条未完成。**

  **不许做的**：拿「启动时间接近」当临界区交错的证据；用共享 `cursor-input.json` 并发写不同 Phase。

  **另须一条「生产锁路径」的确定性验证（第五轮 finding 11）**：上面两条只证明「人为无锁变体会失败」，
  证明不了**真实生产锁**是否真的阻止了丢更新。补一条：
  让写者 A 进入受保护临界区（已持锁）后**停在临界区内**，此时让写者 B 尝试同一 task 的写入——
  断言 **B 在 A 释放前拿不到锁、或读到的是 A 写完后的新状态**（二者任一，取决于锁的实现是阻塞还是重试），
  且 **B 绝不会读到 A 修改前的旧状态再写回**。
  判据：A 停在临界区内时 `facts.jsonl` 是 A 写前的状态；B 完成后最终记录**恰好两条且值都正确**。
  证据：`face-1b/lock-path/`（A 的持锁标记、B 的等待或重试记录、最终原始 `facts.jsonl`）。
  **若发现生产路径没有锁**，那本身就是 finding：记 `unavailable` + owner 并停该面，**不许**用「无锁负例已经红过」顶替「生产锁存在」。
- **测试数据从哪来**：`tests/contract/stage-progress-contract.test.mjs` 的「P24 分键」用例（`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'` 取真值）；并发场景由 `p24-two-stage-writer` 在临时仓库内造两份 stage row，不手改真实 `facts.jsonl`。
- **怎样算通过**：三条全中，用 `pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'` 复算。**任一条丢失或值被对方覆盖即判不合格。**
  反例：把写入保持为「读整行→改→写回同一 build-code 行」，并发两次后必然丢一条——
  这一条现在会红，正是它要抓的。
- **证据是哪一份**：目录 `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1b/`；`trace.jsonl`、`result.json`、`use.json`，加两个子目录 `lock-path/`（生产锁路径的持锁记录与去锁负例）与 `no-lock-negative/`（变异 diff、去锁负例输出、还原前后 sha256）。
- **证据**：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-1b/`；
  两次并发写入的起止时间戳（证明重叠，不是顺序）、原始 `facts.jsonl` 副本、生产读路径回读记录。
- **谁判**：`p24-judge`，与验收 1 同一判者；只读 face-1b 原件。
- **什么条件停手**：两条记录只剩一条、或值被对方覆盖时**立即停**并保留原失败；并发窗口造不出来时停该面、记 `incomplete` 与 owner，**不拿顺次写冒充并发写**。
- **与验收 1 的分工**：验收 1 抓 **append-only**（同 Phase 重写后总数仍 2）；
  本条抓 **lost update**（并发重叠后两条都在）。**两条都要，不能互相代替。**

### 验收 2：AC-ROUTE-030 宪法一句已分键、清单零改动，进度语义没被放宽

- **判据时点**：AC 级三个面跑完后、由 `p24-judge` 判；**本卡是最后一张，不喂下游**，判完即收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p24-const-reader` 没写过本卡。他读改后宪法那一句，
  再核「进度不证明完成、不形成历史序列」这句是否仍在；随后用 `git diff --stat constitution-checklist.md`
  确认清单**零改动**（2026-12-03 裁定：清单不加新行，理由见卡内「已决事实」）。
  同样不是陌生人首步回放：这条判语义有没有被放宽，回放判卡能不能开工。
- **测试数据从哪来**：`CONSTITUTION.md:165-180`、`constitution-checklist.md`（只读，核零改动）、用户点头原件
  `quality/evidence/build-code/P24/user-approval.md`。
- **怎样算通过**：宪法一句含「按阶段分键」与「后写者不覆盖先写者」；「不证明完成」仍在；`constitution-checklist.md` 零改动；没有新增条款编号。
  下游接受记录：`p24-judge` 据这次读回写「宪法语义未放宽」，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-2/consumer-run/`。
- **证据是哪一份**：目录 `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/face-2/`；`trace.jsonl`、`result.json`、`use.json`。
- **谁判**：`p24-judge`，与验收 1 同一判者；只读 face-2 原件。
- **什么条件停手**：语义被放宽时停该句改动并回 T001；无用户点头原件时该面记 `blocked-by-user`，不判通过。
- **证明哪几条需求**：N-055；AC-ROUTE-030。

## 派发预算

- **各次派发做什么**：设计由同一作者完成；用户点头后自派同源一份冷读与对抗、一份异源。
- **哪一段与谁并行**：T001 先、T002 后；**本卡不与 P21／P22／P23 并批**。
- **超过预算写理由**：宪法改动若需重开，由用户与 lead 共同判并写理由。
- **审查轮次**：验收 1／1b／2 三面各一周期（1b 与 1 由同一判者连判，但**不互相代替**）；审查按 Phase 派一次。
- **回读不属于派发预算**：按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **12 步流程指针**：`skills/spec-maker/SKILL.md#ordinary-package-work`（该技能 2026-12-03 由 7 步改成 12 步，锚不变）。

## 新增验收要贴进 `spec.md`（owner=lead）

```markdown
- [ ] **AC-ROUTE-030**：进度按 Phase 分开存，同一 build-code stage 内两个 Phase 同时写互不覆盖（宪法级，单独验证，不并批）。
  - **需求**：N-055。
  - **通过条件**：同一 stage 内两个 Phase 同时写后 `facts.jsonl` 有两条按 `phase_id` 可读的记录、先写者未被覆盖；宪法一句含「按阶段分键」与「后写者不覆盖先写者」、语义未放宽、`constitution-checklist.md` **零改动**。
  - **失败条件**：只剩一条记录；**`constitution-checklist.md` 被改动**（含自行新增无判法的行）；把「进度不证明完成」改掉；先实现后补用例。
  - **反例**：同一 stage 内两个 Phase 共用一个位置的实现，必须判不合格；只造出两条不同 stage 的记录也判不合格（那不是本卡的缺陷面）。
  - **证据路径**：`quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/`。
```

### 已知预期红：本卡落盘后 `run-checks` 红在哪、谁修、什么时候修

本卡不改 `spec.md`（追踪行由设计步骤另写）。所以本卡落盘、而追踪行未补时，
`node tools/cli/run-checks.mjs --material-root <材料根>` 在本卡上红 **4 条**，全是同一类：
`spec.md Requirement-to-Task Trace` 缺一张含 `P24` 的行，于是 2 张任务卡的 FR/AC 与 2 个 oracle 都报
「no P24 row binding …」或「no P24 row carrying … oracle …」。**修复 owner=lead、时点=本卡执行前。**
把下面这一行原样贴进 `spec.md` 的 Requirement-to-Task Trace 表，这 4 条红即归零，不新增字段：

```markdown
| [P24卡来源](phases/P24-progress-per-stage.md#phase-P24)：CARD-P24；PRD-P7；N-055；`CONSTITUTION.md:174` | FR-ROUTE-020 | AC-ROUTE-019、AC-ROUTE-030 | P24 | ORACLE-P24-SPLIT-CURSOR（**真标签**，在 `stage-progress-contract.test.mjs` 里；原写 `ORACLE-P24-PROGRESS-SPLIT` 是**写卡时自造的**，全仓 0 命中）、ORACLE-P24-CONSTITUTION、ORACLE-P24-SPLIT-CURSOR | 逐卡决定与首判见本 Phase 卡；AC 新号待登记；current |
```

判法：贴完重跑同一命令，本卡的 4 条红消失；其它卡的红不因此变化。
在这行补上之前，本卡不宣称 `run-checks` 通过，也不把既有红算成本卡覆盖。

**2026-12-03 对账：本段口径已过期，只作历史保留。** 追踪行已在基线 `d563c0f1` 落进 `spec.md:840`（`grep -c 'P24卡来源' spec.md` = 1）；`node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"` 实测 `PASS … phase_count=24 task_count=93 errors=0`、末行 `ALL CHECKS PASSED`、exit 0。原来那 4 条是 E-037 记的「追踪行未补」那一轮的口径（当时 `#Appendix A` 未追加）；现在不按 4 条豁免、按实测判，重跑若再出现这 4 条，说明追踪行被删，回 lead 补同一行。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#Appendix A`
- **写入集**（推荐，不校验）：`phases/index.md#execution-index`；完整路径集合见索引行。
- **依赖**：`P22、P23、P16`
- **消费者**：阶段收口者、并行 build-code 执行者与后续读 phase_progress 的检查器
- **gate_cmd**：`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`
- **oracle**：ORACLE-P24-SPLIT-CURSOR（**真标签**，在 `stage-progress-contract.test.mjs` 里；原写 `ORACLE-P24-PROGRESS-SPLIT` 是**写卡时自造的**，全仓 0 命中）；**断言位置=`tests/contract/stage-progress-contract.test.mjs` 的「P24 分键」用例**（2026-12-04 异源审查 finding 6 修正：原写 `check-stage-steps.test.mjs`，但本卡自己已证明该 CLI **零写入**，按原机器字段执行会在核心分键未实现时得到绿灯）；`check-stage-steps.test.mjs` 只保留**读侧**辅助覆盖，不作两条写入记录的门禁。
- **evidence_path**：planned: `quality/evidence/build-code/P24/acceptance/index.json`
- **STOP**：用户未点头时记 `blocked-by-user` 并停；只剩一条记录时停该改动；语义被放宽时回滚该句；原失败保留。
- **覆盖 AC**：AC-ROUTE-030
- **Done**：前置（不作完成条件）：`gate_cmd`（`pnpm exec vitest run tests/contract/stage-progress-contract.test.mjs -t 'P24 分键'`）改后绿、改前红、两张任务卡的門禁命令可读、用户点头原件可读。**完成条件＝验收 1／1b／2 三面各有原件**（缺 1b 即视为未完成——它抓 lost update，验收 1 抓 append-only，两者不能互代）。
  完成条件（只写效果）：两次回放由同一独立判者逐次只读本次原件判过——两条记录互不覆盖、宪法语义未放宽；
  `spec.md#Appendix A` 的 AC-ROUTE-030 已由 lead 追加（未追加记 `incomplete`，owner=lead）。
  本卡单独验证：不并批、不引用亦不被引用其它三卡的验收结论。

- **AC-ROUTE-030**：incomplete `quality/evidence/build-code/P24/acceptance/AC-ROUTE-030/index.json`（验收 30（进度按阶段分开存）；本卡首判，设计态完成、实现未发生，三次回放与下游接受均未执行；owner=P24 实施者与独立判者；恢复条件＝本卡任务全部落地后按卡内三次回放面各真跑一次，再由没写本卡的人判）
