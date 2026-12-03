# Phase P22 — 机器门与读器能抓住「没做」：空壳、形状措辞、写入口、合成与时点

<a id="phase-P22"></a>

本文件写给这一 Phase 的实施者、独立判者与后续跑门与读器的人。
读完要能说清四件事：现在的门在哪儿漏了「没做」、改成什么判据算抓住、
谁能证明它抓住的是空壳而不是把好卡误伤、以及为什么这些必须在 P21 之后做。
本卡只写设计；`runtime/`、`tools/`、`tests/` 下的实际改文由本卡实施者按任务卡落地。
当前只交设计，改造后的门与读器尚未产生；没发生的层按 `incomplete` 记。
任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130`；
材料根 `specs/delivery-quality-routing-cost-20261130/`。
本卡的 `quality/...` 路径都相对任务根，仓库路径相对认证工作树根。
全局唯一判据见[规格附录](../spec.md#appendix-a--验收判据唯一权威)；
本文件只写自己的增量，不复制第二份验收正文。

## 为什么现在做，依据是什么？

包 13 把「只剩一套写法」定成了字节；这一包要定的是**这些字节守不守得住**。
现状是：门挂在了另一个入口上，读器把形状合规印成「通过」，而删光内容对所有检测都是隐形的。

**下列读数是 2026-12-03 在本工作树实读，可当场复跑**（基线 `ff743f34`）：

- `runtime/stage/stage-content-contracts.mjs:764-766` 的 `phaseTaskProseGaps` 是
  `phaseTaskCards(body).filter(card => card.taskId && !card.prose).map(card => card.taskId)`
  ——`taskId` 为空即整张卡跳过。本卡自写探针在 `phases/P20-review-process-upgrade.md` 上复跑：
  把 8 张任务卡的正文整段删空后，`phaseTaskCards` 仍返回 8 张、其中 5 张 `taskId` 变 `null`，
  `phaseTaskProseGaps` 返回 **`[]`**；只删正文但保留卡末机器块时返回 **7 条**（我的粗切法只切到 8 张里的 7 张，第 8 张的机器块没被切到；换一把更准的刀应是 8 条）；
  把正文换成一句「见上文」时返回 **`[]`**（`prose` 非空即算有正文）。
  **空得越多越绿**——这正是 N-023 说的隐形。
- 同一条门挂在保存入口：`tools/cli/stage-runtime.mjs:2521` 只对 `isPhaseMaterialFile` 调
  `phaseTaskProseGaps`，所以上面那三档在保存时都不拦；而 `validatePostPhaseContract` 对无编号卡
  另有「requires stable ### Tnnn」的报错，两条口子不是同一道门（N-022 的「写入口与门一一对应」）。
- `tools/cli/check-phase-acceptance.mjs:660` 每行印「通过」、`:662` 印
  `汇总：${rows.length} rows; ${failures.length} failed`、`:554` 退 0。2026-12-03 在本卡同目录的
  P20 卡上实跑，输出四行「…：通过」与「汇总：4 rows; 0 failed」、exit 0；
  而同一批材料的独立判者在 `AC-ROUTE-007` 上给出的是不同结论。**读器与判者在同一份材料上相反。**
- `grep -c worst skills/spec-plan/SKILL.md` = **0**、`grep -c 判据时点` 在
  `skills/spec-plan/SKILL.md` 与 `skills/spec-plan/templates/phase-template.md` 各 **0** 次；
  而 `runtime/stage/stage-content-contracts.mjs:997-1020` 已有 `ACCEPTANCE_STATUS_RANK` 与 worst 合成。
  **缺的是写卡标准，不是代码。**
- `tools/cli/check-stage-steps.mjs:3551` 现列七个 consumer（handoff-input／first-card／
  invalidation-readback／phase-dispatch／dispatch-inputs／authoring-originals／product-origin），
  **没有「产字节的步都有步级门」这一项**；`task-convergence` 命中 0。
  需求索引原件另记：原整理件引的 `stage-runtime.mjs:2863` 是假指针（该文件全文 2793 行），
  本卡**不复活**那条假引用。
- `tests/contract/light-material-set.test.mjs:226-231` 当前明确断言两件事**应当成功**：
  只给标题的骨架卡 `'# Phase P1\n\n### T001 — Future card outside L1\n'` 保存成功；
  未填写的原始模板保存成功。这两条断言就是 N-023 要翻转的旧行为。

- **结果**：空壳卡的四个退化档（无正文／只有标题／占位词／整张卡只剩机器块）在保存入口与校验入口都判不通过；
  读器只称「形状合规」，汇总行明写不代表功能通过，且 exit 0 不再能单独被引用成功能通过；
  三支写卡技能里每个 `产物：` 行都有一条步级门，分母从实读产出而不是等人给清单；
  AC 多行判读的合成规则写进标准且换谁算都同档；每条验收带「判据时点」，
  且卡内环在写卡时就可见、跨 Phase 的环**明确写成发现不了**。
- **非目标**：不改任何「什么算通过」的语义判据（那是判者的事）；不新增检查器命令、
  不改退出码语义（0 仍表示「形状与结构通过」，故必须靠措辞与汇总行切断外推）；
  不改 P21 已定的技能正文与模板列；不重跑已交回的 20 张卡。
- **与相邻 Phase 的区别**：P21 交「写卡方法只剩一套」，本卡交「这套方法守不守得住」。
  P7 交卡怎么写，P16 交开工与执行方法，P20 交审查问句与材料。本卡只改**门与读器的判据强度**。

### 为什么本卡必须在 P21 之后：四条可判的依赖

这不是编号相邻，是四条各自可判的输入与共享：

1. **分母来自 P21**：N-022 要的「哪些步产字节」的分母，本卡从三支写卡技能的 `产物：` 行**机器读出**。
   这三支技能正是 P21/T002 改的那三份；P21 未落时这些行没有落点，分母为 0，
   T003 必须退 2 并记 `incomplete`，**不许 pass**。判法：`node tools/cli/check-stage-steps.mjs
   --consumer=writing-product-paths` 在 P21 落盘前退 2、落盘后退 0。
2. **夹具是 P21 那张卡**：三档空壳负控都是 `phases/P21-one-writing-method.md` 的副本
   （它也是 N-037「产物行带仓内路径」的第一份实物）。P21 没落盘时，这三档没有真实材料，
   T001 的验收无法执行。
3. **同一份文件的先后写**：`skills/spec-plan/templates/phase-template.md` 由 P21/T004 先加承接表第 6 列，
   本卡 T004／T005 后加验收节的「判据时点」与合成规则引用；本卡开工前必须重读 P21 交回的当前字节。
4. **承接表本身**：本卡的需求承接表用 P21 加的第 6 列填「由哪一步产生」，
   这一列在 P21 之前不存在——本卡的表就是它的第二个真实使用点。

索引依赖列写 `P21`，卡末机器字段「依赖」写 `P21`，任务级依赖写 `P21/T002`、`P21/T004`，
三处指向同一个前置；P22 的验收 3 还含一条只有 P21 落盘后才成立的回放（删 P21 卡的一条产出行，分母必须少一条）。

## 本 Phase 服务哪些需求与意图？

需求原句逐字取
[本轮需求索引原件](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-code/P7/redesign/decision/2026-12-03-requirement-index-p7-round.md>)
第二节；意图翻译逐字取 `decision-log.md` 包 14 第 1 项，词语不换。
使用场景按四槽写，第五槽写「不做什么」；第 6 列是 P21 加的那一列。

| 需求编号 | 需求原句（逐字） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-023 | 机器门必须能抓「空壳卡」：空文件、只有标题、占位词、每格一句话，都要判不通过 | 需求索引第二节；发现 7 | 删掉内容这件事本身会让检查变红；真解决是「空得越多越红」，不是「再多一个检测器」 | `p22-shell-writer`｜保存卡与校验卡的两个入口都要判空壳那一刻｜`phases/P21-one-writing-method.md` 的副本与 `runtime/stage/stage-content-contracts.mjs`｜四档退化在保存入口与校验入口都判不通过，且正常卡不被误伤｜不做什么：不判内容好不好，只判空不空 | T001 |
| N-026 | 读器输出只称「形状合规」，不得被引用为功能通过 | 需求索引第二节；发现 10 | 读器说的话只能被引用为「它核过的那部分」；真解决是「结论的强度必须与判据的强度一致」，包括 exit 0 不能当功能通过 | `p22-reader-quoter`｜下游要引用读器输出那一刻｜`tools/cli/check-phase-acceptance.mjs` 的实跑输出与 `phases/P21-one-writing-method.md`｜同一份输出里逐行与汇总行都只说形状合规，引用的人写不出「功能通过」｜不做什么：不改「什么算通过」的语义判据、不改 exit 0 的含义 | T002 |
| N-022 | 每条路线产字节的步都要有步级机器门 | 需求索引第二节；发现 6 | 人在保存那一刻被拦，不管从哪个入口写；真解决是「所有写入口都有门」，不是「有一个门」 | `p22-entry-owner`｜要判「这条写入口有没有门」那一刻｜`tools/cli/check-stage-steps.mjs:3551` 的 consumer 清单与三支写卡技能的 `产物：` 行｜每个产字节的步都有一条能退非零的步级门，分母从实读产出｜不做什么：不新增命令、不复活 `stage-runtime.mjs:2863` 那条假引用 | T003 |
| N-024 | 同一 AC 多行判读的合成规则写死（取最新、多面取 worst、冲突记 inconsistent） | 需求索引第二节；发现 8 | 换谁算都算出同一个档位；算出不同只能说明规则没写清，不会变成「两人水平不同」 | `p22-tier-recalculator`｜同一份多行验收材料要定档那一刻｜`runtime/stage/stage-content-contracts.mjs:997-1020` 的现成合成与 `skills/spec-plan/SKILL.md`｜两个人各算一次同一份材料，两份结果同档；不同档即规则没写清｜不做什么：不改 `ACCEPTANCE_STATUS_RANK`、不判规则本身对不对 | T004 |
| N-027 | 每条验收必须写「判据时点」，且不得晚于它喂养的门的时点（防环） | 需求索引第二节；调研 C | 写出环的那一刻就被发现，而不是执行到那里卡住 | `p22-cycle-reader`｜写卡时并排看「谁等谁」那一刻｜`skills/spec-plan/templates/phase-template.md` 的验收节与 `skills/spec-plan/SKILL.md`｜每条验收都有判据时点且不晚于它喂养的门；卡内环可见、跨 Phase 环写明发现不了｜不做什么：不判跨 Phase 的环（写成发现不了） | T005 |

**承接与首判**：五条需求都归 AC-ROUTE-007（阶段作者交可执行卡和导航）、
FR-ROUTE-017、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024。
该 AC 的失败条件逐字写着「无卡、空任务正文、未索引或又造全局标准均不能算完成」，
「空任务正文」正是本卡 T001 要机器抓住的那一件。
**原始来源编号 `CARD-WP14` 指哪一处**：`decision-log.md` 第 4 段的[包 14](decision-log.md#工作包-14机器门与读器能抓住没做)。
该包与包 13 同批由 P7 优化改进轮直接记入，**没有单独的 decision-maker 方向卡**，
来源锚只能是包号本身；本卡不改这个口径，也不替它新造一张卡。
本卡**承接、不首判**：首判仍归 P7、P10、P16；26 条 AC 分母不变，不新增 FR／AC。
若 lead 判定必须给本卡一条首判，须新增第 27 条 AC；本卡没有加，交 lead 与用户定。

## 设计必须逐条有源（唯一判据）

本卡每个动作、每条验收与每份证据都指到上表五条需求之一，或指到本卡开工前的实读事实；
指不到的记 `无源增量`，不设计。宪法与产品原则只作约束，不作源。

1. **删除测试**：删掉本卡任一产出，要么空壳卡又能被存进去、要么读器又印「通过」、
   要么某条产字节的步又没有门、要么合成规则又只在代码里、要么验收又可以不写判据时点；
   答不出就删。
2. **派发前调研**：已有什么、缺什么、为什么不能复用，缺一条记 `调研不足`。
   - 已有什么：`placeholderOrTemplateNoise`（`runtime/stage/stage-content-contracts.mjs:520-525`，
     认 `{…}`、`[填写：…]`、`待补充`／`TBD`／`TODO`）；`P8_PLACEHOLDER`
     （`tools/cli/check-stage-steps.mjs:3073`，多认 `待填`、`占位` 与 `<…待…>`）；
     `ACCEPTANCE_STATUS_RANK` 与 worst 合成（`stage-content-contracts.mjs:997-1020`）；
     `check-stage-steps.mjs:3551` 的七个 consumer 与它们的 `refuse` 通道；
     `check-phase-acceptance.mjs` 的六件判读与 `0 rows` 退 2。
   - 缺什么：`phaseTaskProseGaps` 抓不到无编号卡与占位词；保存入口与校验入口不是同一道门；
     读器的每行措辞与汇总行没有切断「形状→功能」的外推；写卡技能没有步级门；
     合成规则与时点字段在标准里各 0 次。
   - 为什么不能复用：占位词检测器已存在但不判「只有标题」「整张卡只剩机器块」这两档，
     也不在保存入口被调用；`ACCEPTANCE_STATUS_RANK` 已是唯一合成实现，缺口在**标准没写**，
     所以本卡只写标准、不改代码（D-4）；步级门必须落在已有 `check-stage-steps.mjs` 的
     consumer 通道里，不新建命令。
3. **F5／F8／F10／F11**：不新增命令与 schema（F5）；复用现有 consumer 通道、占位词检测器与现成合成（F8）；
   只补判据强度与标准表述（F10）；空壳不冒完成、同一任务修复继续（F11）。
4. **明令禁止**：为跑通工具增设字段或中间层；把「形状合规」做成 verdict 枚举；
   新增第八个检查器命令；把「有门」写成「门覆盖了所有入口」而分母未出。
5. **无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `phaseTaskProseGaps` 收无编号卡与占位词 | N-023 | 删后删空正文的卡又能被存进去 | 保留 |
| 四档退化的负控用例 | N-023 | 删后没人证明门抓的是空壳而不是把好卡误伤 | 保留 |
| 读器每行措辞与汇总行免责 | N-026 | 删后逐行又印「通过」，引用的人照样外推 | 保留 |
| `check-stage-steps.mjs` 的 `writing-product-paths` consumer | N-022 | 删后某条产字节的步又没有门，分母无处可读 | 保留 |
| 写入口 × 门的分母表（卡内） | N-022 | 删后「所有写入口都有门」又只是一句口号 | 保留 |
| `spec-plan` 与模板里的 AC 合成规则 | N-024 | 删后同一份多行材料换个人算出另一个档 | 保留 |
| 验收节的「判据时点」字段与不晚于门的规则 | N-027 | 删后环仍只在执行到那里时才发现 | 保留 |
| 新检查器命令、verdict 新枚举、第二套判据 | 无 | 没有原需损失，只增加第二控制面 | 删除，不入写集 |

## 这一 Phase 交出什么？

一句话：改完之后，一个人把卡的任务正文删光、只留标题、或每格写一句「见上文」，
**存不进去也过不了校验**；而一个下游引用验收读器的输出时，只能引用到「形状合规」这四个字，
引用不成「功能通过」。

- **本 Phase 结果**，六件，缺一件即未交付：
  ① `phaseTaskProseGaps` 收三类退化：无编号但有任务卡标题、正文为空、正文只有占位词；
     缺件名用卡标题而不是编号（D-1）；占位词复用现有检测口径，不另造词表。
  ② 保存入口（`tools/cli/stage-runtime.mjs:2521` 那条路径）与校验入口（`validatePostPhaseContract`）
     对同一档退化给出同一结论；现有两条不同报错要么合并要么写清分工。
  ③ `check-phase-acceptance.mjs` 每行由「通过」改「形状合规」，汇总行追加
     「不代表功能通过」，且**追加不重写**既有的 `N rows; M failed` 结构（有既有断言读它）。
  ④ `check-stage-steps.mjs` 新增 consumer `writing-product-paths`：分母从三支写卡技能的
     `产物：` 行机器读出，分母为 0 退 2 记「分母缺失」而不是 pass；任一 `产物：` 行没有可解析落点即红。
  ⑤ `spec-plan` 与 `phase-template` 写死 AC 多行合成规则：按面取最新、多面取 worst、冲突记 inconsistent。
  ⑥ `phase-template` 的每条验收加「判据时点」字段，`spec-plan` 写清「该时点不得晚于它喂养的门」，
     并把「单卡内检查只能发现卡内环，跨 Phase 的环发现不了」写成一句可引用的限制。
- **非目标**：不改任何语义判据与 verdict 枚举；不改既有 20 张卡去补字段；不改 P21 的十个路径；
  不重跑已交回的审查；不新增命令、schema 或第二套证据规范。
- **改动前**（2026-12-03 实读，可当场复跑）：上面「为什么现在做」六条读数；
  另在 P20 卡上实跑读器得到「4 rows; 0 failed」、exit 0（输出已存本卡证据目录的 before 件）。
- **改动后**：四档退化在两个入口都红；读器行文改形状词、汇总行带免责、exit 0 只能被引用为形状；
  `writing-product-paths` 在 P21 落盘后退 0、删任一产物落点后退非零；两份标准各出现合成规则与判据时点。
- **与相邻 Phase 的边界**：`skills/spec-plan/templates/phase-template.md` 由 P21/T004 先加承接表第 6 列，
  本卡后写验收节；`skills/spec-plan/SKILL.md` P21/T004 也写一段，本卡只写合成规则与时点两条，**不重写那一段**。
  P20 交审查问句与材料，本卡不动审查合同一个字节。
- **主要风险**：最大风险是门变宽之后**把已完成的 20 张卡集体判红**，看起来像「全都坏了」。
  替代走法（只修一处、不加档）不选它，因为 N-023 逐字要「空文件、只有标题、占位词、每格一句话」都红。
  选中走法的代价是要先跑一遍全量记改前红数与新增红数，按「新增红必须是空壳卡」逐条核；
  不是空壳的新增红回退该条判据。
- **下一步**：lead 按「每个文件由谁改，先做什么？」指定唯一实施者与独立判者；
  五张任务卡按 T001→T002→T003，T004→T005 落地；同一文件同一时间只有一个写者。
- **未决事实**：decision-log 包 14 第 9 项把「哪些步产字节」的清单记成 owner=lead、时点「包 14 落盘前」，
  **到本卡落盘时仍不存在**。本卡改为**从实读产出**（P21 落下的 `产物：` 行就是分母），
  不再等这份清单；若 lead 另有已写定的清单，停 T003 交原 owner 对齐，不并用两份分母。
  第二件未决：`phaseTaskProseGaps` 被 `tools/cli/stage-runtime.mjs:2521` 一处直接消费，
  返回值语义变宽后该处只追加不存在的档，调用点接受度由工具 owner 在同批确认。
- **动手前必读**：`runtime/stage/stage-content-contracts.mjs:520-525`（占位词检测）、`:764-766`（空壳入口）、
  `:997-1020`（现成合成）、`tools/cli/check-phase-acceptance.mjs:540-560`、`:655-663`（输出与退出码）、
  `tools/cli/check-stage-steps.mjs:3068-3080`、`:3540-3555`（consumer 通道）、
  `tools/cli/stage-runtime.mjs:2500-2530`（保存入口）、
  `tests/contract/light-material-set.test.mjs:223-232`（两条要翻转的旧断言）、
  `tests/contract/phase-acceptance-readback.test.mjs:267`（读汇总行的既有断言）、
  `skills/spec-plan/SKILL.md:325-330`（三笔账与验收形状）、
  `skills/spec-plan/templates/phase-template.md:1510-1560`（验收六件现状）。

### 开工就绪表

本表只写本 Phase 的增量；机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | planned: quality/tests/p22-readiness-head.output | 机器 | lead 派发前指定的唯一实施者 |
| `node --version` | 0 | planned: quality/tests/p22-readiness-node.output | 机器 | 本地测试环境 owner |
| 人工核对：`phases/P21-one-writing-method.md` 已落盘且三支技能的 `产物：` 行带落点 | 一致 | planned: quality/evidence/build-code/P22/p21-input-readback.md | 人 | 唯一实施者；独立判者复读 |
| 人工核对：`skills/spec-plan/templates/phase-template.md` 已有 P21 的第 6 列 | 已有 | planned: quality/evidence/build-code/P22/template-column-readback.md | 人 | P21 写主 |

## 这一 Phase 给谁用，什么时候用？

`p22-gate-writer`，要改这三个门与读器的人。
触发：P21 已交回三支写卡技能与 `phase-template` 的当前字节、且本卡要判「空壳抓不抓得住」那一刻。
真实输入：材料根下的 `runtime/stage/stage-content-contracts.mjs`、`tools/cli/check-phase-acceptance.mjs`、
`tools/cli/check-stage-steps.mjs`、`skills/spec-plan/SKILL.md`、
`skills/spec-plan/templates/phase-template.md` 的当前字节，以及
`phases/P21-one-writing-method.md`（负控夹具）。
看到的变化：四档空壳在两个入口都红；读器只说形状合规；多一个 consumer 读得出分母；
标准里出现合成规则与判据时点。不做什么：不改语义判据、不改 P21 的技能正文、不重跑 20 张卡。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回；
读器措辞的既有引用点由 T002 同批 grep 后逐个点名，不留「以后再说」。

## 开始前读什么？

本节只列本卡实际用到的锚点；行位是 2026-12-03 的快照，读的时候按标题定位。

| 材料或锚 | 本卡用它做什么 | 读取时机 |
| --- | --- | --- |
| `runtime/stage/stage-content-contracts.mjs:520-525` | 现成占位词检测口径（复用它，不另造词表） | 写任务 1 前 |
| `runtime/stage/stage-content-contracts.mjs:764-766` | `phaseTaskProseGaps` 现在的过滤条件 | 写任务 1 前 |
| `runtime/stage/stage-content-contracts.mjs:997-1020` | `ACCEPTANCE_STATUS_RANK` 与 worst 合成（只读，不动） | 写任务 4 前 |
| `runtime/stage/stage-content-contracts.mjs:1600-1665` | 任务卡字段与使用场景的判读路径 | 写任务 1 前 |
| `tools/cli/stage-runtime.mjs:2500-2530` | 保存入口里调空壳门的那一处 | 写任务 1 前 |
| `tools/cli/check-phase-acceptance.mjs:540-560` | 行判定、`0 rows` 退 2、汇总与退出码 | 写任务 2 前 |
| `tools/cli/check-phase-acceptance.mjs:655-663` | 逐行与汇总的打印处 | 写任务 2 前 |
| `tools/cli/check-stage-steps.mjs:3068-3080` | `P8_PLACEHOLDER` 与首卡五要素 | 写任务 3 前 |
| `tools/cli/check-stage-steps.mjs:3540-3555` | consumer 清单与 `UNKNOWN_CONSUMER` 报错 | 写任务 3 前 |
| `tests/contract/light-material-set.test.mjs:223-232` | 两条要翻转的旧断言（骨架卡与原始模板当前都成功） | 写任务 1 前 |
| `tests/contract/phase-contract-prose.test.mjs:8-30` | 现有 prose 门禁用例（改宽后必须仍绿） | 写任务 1 前 |
| `tests/contract/phase-acceptance-readback.test.mjs:267` | 读汇总行 `6 rows; 6 failed` 的既有断言 | 写任务 2 前 |
| `skills/spec-plan/SKILL.md:322-330` | 验收形状、三笔账与「不写阈值」的现行正文 | 写任务 4、5 前 |
| `skills/spec-plan/templates/phase-template.md:1510-1560` | 验收六件与机读节的现行写法 | 写任务 4、5 前 |
| `phases/P21-one-writing-method.md` | 三档空壳负控的夹具，也是 P21 的 `<产物>` 行来源 | 写任务 1、3 前 |
| `spec.md#需求到阶段追踪` | 本卡承接的 FR 与 AC | 交回前 |
| `phases/index.md#execution-index` 的 P7、P10、P16、P20、P21 五行 | 同路径前写者与写序 | 开工前 |

`quality/...` 路径相对任务根；仓库路径相对认证工作树根。
本卡引用的探针读数都取自基线 `ff743f34`，改前须复跑；复跑对不上的按未核实记。

## 每个文件由谁改，先做什么？

- **新增**：N/A——本卡只改既有门、读器、标准与测试，不建新命令或新文件；
  consumer 加在 `check-stage-steps.mjs` 既有通道里（`UNKNOWN_CONSUMER` 的清单同批扩一条）。
- **修改**：六个路径，逐文件责任见下表。完整路径集与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`specs/delivery-quality-routing-cost-20261130/spec.md`（26 条 AC 与追踪表不因本卡改）；
  `specs/Principles/` 全目录；P21 的十个写入路径（三支技能与三类模板的正文，本卡只读）；
  `skills/wh-review/` 全目录；`runtime/stage/stage-content-contracts.mjs:997-1020`（合成实现只读）；
  既有 20 张卡与 `phases/index.md` 的其它行（本卡只追加自己那一行）；历史材料与 `quality/reviews/` 既有原件。

| 文件与锚 | 前写者 | 本卡修改（按表内次序） | 失败归属 |
| --- | --- | --- | --- |
| `runtime/stage/stage-content-contracts.mjs`（2015 行） | P7 | T001 改 `phaseTaskProseGaps` 的三类退化判定；复用 `:520` 的占位口径；`:997-1020` 不动 | 返回值变宽的新增红回本卡写主 |
| `tools/cli/stage-runtime.mjs` | 工具 owner | T001 让保存入口与校验入口对同一档给同一结论（只加判读，不改写权） | 保存入口冲突回工具 owner |
| `tools/cli/check-phase-acceptance.mjs`（669 行） | P7、P20 | T002 行措辞与汇总免责（追加不重写）；可选：`--json` 里补一条只读字段说明强度 | 既有断言红回本卡写主 |
| `tools/cli/check-stage-steps.mjs`（3756 行） | P9、P16 | T003 新增 consumer `writing-product-paths` 并扩 `UNKNOWN_CONSUMER` 清单 | 分母口径回本卡写主 |
| `skills/spec-plan/SKILL.md` | P7、P9、P14、P21 | T004 写死合成规则；T005 写死判据时点与不晚于门的规则 | 与 P21 同路径冲突回 P21 写主 |
| `skills/spec-plan/templates/phase-template.md`（1649 行） | P7、P8、P9、P14、P20、P21 | T004 在验收节写合成规则引用；T005 每条验收加「判据时点」字段 | 六段前写者冲突回 lead |
| `tests/contract/light-material-set.test.mjs` | P9、P16 | T001 把两条旧断言从「应当成功」翻成「应当拒绝」，并写测试变更请求 | 翻转需独立审；不同意回 lead |
| `tests/contract/phase-contract-prose.test.mjs` | P7 | T001 补四档退化用例（改宽后原有用例必须仍绿） | 原有用例红回本卡写主 |

**写序**：`phaseTaskProseGaps` 与它的两个入口（T001）先落，再改读器措辞（T002），再补步级门（T003），
最后改两份标准（T004→T005 串行，同文件同写者）。
`skills/spec-plan/templates/phase-template.md` 与 `skills/spec-plan/SKILL.md` 在本卡开工前必须重读
P21/T004 交回的当前字节；与 P21 的段落不重叠，本卡只在验收节与「合成规则／判据时点」两处追加。

- **读集**：上表八个路径的当前字节、`phases/P21-one-writing-method.md`、
  `skills/run-phase/SKILL.md` 的证据命名规则、`spec.md#需求到阶段追踪`、`phases/index.md#execution-index`。
- **定序写主**：同一路径同一时间只有一个写者；本卡 `phase-template` 与 `spec-plan` 两处在 P21 之后；
  共享路径冲突回 lead 定写序，不建第二套协调账本。
- **接口符号清单**：`phaseTaskProseGaps`、`placeholderOrTemplateNoise`、`P8_PLACEHOLDER`、
  `ACCEPTANCE_STATUS_RANK`、`UNKNOWN_CONSUMER`、`isPhaseMaterialFile`、`summary`／`exit_code`，全部只读核对。
- **合并责任**：门与读器的改文由本卡唯一写者按表内次序串行写；冲突回最先写该路径的前写者。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 已知预期红：T001 会翻转两条既有断言，翻不翻由谁定

`tests/contract/light-material-set.test.mjs:226-231` 现在断言两件事**应当成功**：

1. `const skeleton = '# Phase P1\n\n### T001 — Future card outside L1\n'` → `success(draft(...))`；
2. 把未填写的 `phase-template.md` 原文直接保存 → `success(draft(...))`。

T001 落地后这两条都会变红，因为「只有标题」与「模板空格」正是 N-023 要判不通过的两档。
**这两条红是预期的**，它们测的是旧行为。处置三件，缺一不算处置完：
① 把断言改成「拒绝」，并在测试文件里写一句「2026-12-03 按 N-023 翻转，原断言见本行 git 历史」；
② 交一份测试变更请求（改哪条断言、为什么改、改前的红绿原件在哪），由未参与实现的独立审查者复核；
③ 同批跑 `npx vitest run tests/contract/light-material-set.test.mjs tests/contract/phase-contract-prose.test.mjs`
并核 `Test Files` 数字等于所传文件数——vitest 在文件名拼错时静默丢弃且 exit 0，本仓已复现。

如果 lead 判定「先存骨架、后补正文」这个用法必须保留，**停 T001 并回 lead**：
保留它就要给骨架一个可声明的 draft 状态，那是新增状态，本卡明禁，不自行加。

## 每张任务卡怎么写？

本 Phase 按「哪个面漏了没做」切成五个任务：空壳、读器措辞、写入口与分母、AC 合成、判据时点。
五个任务都只改判据强度与标准表述，不改「什么算通过」的语义。
任务编号本 Phase 内从 T001 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。
**顺序**：T001 → T002 → T003；T004 → T005。T004 与 T005 同文件串行，与 T001–T003 可并行但同路径只有一个写者。

### 任务 1：空壳四档在保存入口与校验入口都判不通过

为什么做：删光内容对所有检测都是隐形的——`taskId` 为空即跳过，`prose` 非空即算有正文；
而这条门只挂在保存入口，校验入口是另一条报错。三条口子加起来，空壳横着走。
谁在什么时候用：`p22-shell-writer`，要判「删了正文会不会红」那一刻。
真实输入：`runtime/stage/stage-content-contracts.mjs:764-766` 与 `:520-525`、
`tools/cli/stage-runtime.mjs:2521`、`tests/contract/light-material-set.test.mjs:223-232`、
`tests/contract/phase-contract-prose.test.mjs:8-30`、`phases/P21-one-writing-method.md`（夹具）。
交付什么，四件：① `phaseTaskProseGaps` 收三类退化：无编号但有任务卡标题、正文为空、正文只有占位词；
缺件名用卡标题（D-1）；占位词复用现有 `placeholderOrTemplateNoise` 与 `P8_PLACEHOLDER` 的口径，不另造词表；
② 两个入口对同一档给同一结论（保存入口与校验入口都红），现有的「requires stable ### Tnnn」与本门的分工写清；
③ 四档负控用例：无正文／只有标题／占位词／整张卡只剩机器块，四档都要 `phaseTaskProseGaps` 返回非空；
④ 正常卡（P21 卡本体）必须仍返回空——**这一条是防误伤的控制**，不许省。
失败信号：只加一档；把占位词写成新词表；只改保存入口不改校验入口；四档里任一档仍返回 `[]`；
或把 P21 卡本体也判红（那就是把好卡误伤）。
不做什么：不改 `:997-1020` 的合成实现；不改语义判据与 verdict 枚举；不给骨架加 draft 状态。
前置：P21 交回 `phases/P21-one-writing-method.md` 与三支技能当前字节。
怎么做：先复跑本卡「为什么现在做」里的三条探针读数，确认基线；再改过滤条件（先只加「无编号」一档，
跑四档看哪档还绿）；再复用占位词检测把「见上文／同上／略」并进空判；最后跑全量记改前红数与新增红数，
按「新增红必须是空壳卡」逐条核。**「见上文」这类词不新造表**：把 `placeholderOrTemplateNoise`
与 `P8_PLACEHOLDER` 已有词并入一个只读判定函数，词表以那两处为准。
怎么验收：验收 1；四档都红、P21 卡本体不红。
证据：四档负控原件、P21 卡本体读数、改前改后红数对照与测试变更请求。
下游（含何时停）：T002 的读器要在同一批空壳上跑；误伤正常卡时停 T001 回退该条判据。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：`CARD-WP14`；N-023；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
  为什么这条能解决：删掉内容本身会让检查变红——空得越多越红，而不是再多一个检测器。
- **输入**：`runtime/stage/stage-content-contracts.mjs:520-525`、`:764-766`、
  `tools/cli/stage-runtime.mjs:2521`、`tests/contract/light-material-set.test.mjs:223-232`、
  `phases/P21-one-writing-method.md`。consumer 是 T002 与后续所有保存卡的人；缺件回 P7 写主。
- **文件 / 符号**：文件是 `runtime/stage/stage-content-contracts.mjs`、`tools/cli/stage-runtime.mjs`、
  `tests/contract/light-material-set.test.mjs`、`tests/contract/phase-contract-prose.test.mjs`；
  符号为 `phaseTaskProseGaps`、`placeholderOrTemplateNoise`、`isPhaseMaterialFile`、`P8_PLACEHOLDER`。
- **动作**：加三类退化判定（无编号卡按标题记、空正文、占位词），两个入口同结论，
  补四档负控与一条防误伤控制；不新增词表、不改合成实现。
- **使用场景**：`p22-shell-writer`｜要判「删了正文会不会红」那一刻｜`phases/P21-one-writing-method.md`
  与 `runtime/stage/stage-content-contracts.mjs` 的当前字节｜四档退化都让空壳门返回非空、
  正常卡返回空｜不做什么：不改语义判据、不给骨架加状态、不改合成实现。
- **输出 / 失败**：四类判定、两个入口同结论、四档负控、防误伤控制四件齐；
  只加一档、新造词表、只改一个入口、四档任一仍绿、或误伤 P21 卡，均判失败。
- **边界 / 禁止改动**：`runtime/stage/stage-content-contracts.mjs:997-1020`、
  `tools/cli/check-phase-acceptance.mjs`（T002 管）、P21 的十个路径、`spec.md`、
  `specs/Principles/`、既有 20 张卡一律只读。
- **依赖**：`P21`（夹具与产物落点来自 P21 落盘）
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是保存入口、校验入口、四档负控与防误伤。
- **场景 / 夹具或服务**：正例是 P21 卡本体的真实字节；四档负例是它的同进程 scratch 副本
  （删正文／只留标题／每格写「见上文」／只留机器块）。清理只回收本作业 scratch，不覆盖正式源。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; import {phaseTaskProseGaps,phaseTaskCards} from './runtime/stage/stage-content-contracts.mjs'; const good=readFileSync('specs/delivery-quality-routing-cost-20261130/phases/P21-one-writing-method.md','utf8'); assert.equal(phaseTaskProseGaps(good).length,0,'ORACLE-SHELL-CARD 正常卡被误伤'); const noId=good.replace(/^### (任务 [0-9]+：[^\n]*)\n[\s\S]*?(?=^## )/gm,'$1\n\n'); assert.ok(phaseTaskProseGaps(noId).length>0,'ORACLE-SHELL-CARD 只有标题仍不报缺'); const blank=good.replace(/^### (任务 [0-9]+：[^\n]*)\n[\s\S]*?(?=^\*\*校验器用，人可跳过\*\*)/gm,'$1\n\n'); assert.ok(phaseTaskProseGaps(blank).length>0,'ORACLE-SHELL-CARD 正文删空仍不报缺'); const placeholder=good.replace(/^### (任务 [0-9]+：[^\n]*)\n[\s\S]*?(?=^\*\*校验器用，人可跳过\*\*)/gm,'$1\n\n见上文\n\n'); assert.ok(phaseTaskProseGaps(placeholder).length>0,'ORACLE-SHELL-CARD 占位词仍不报缺');"` # 反例：把任一类退化改回原状、或让 P21 卡本体报缺 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：在 P20 卡上复跑，删空正文后 `taskId` 变 `null`、`gaps` 为 `[]`；
  占位词那档 `prose` 为「见上文」、`gaps` 为 `[]`。故本命令当前**必然 RED**，四条断言各自可红。
- **RED 目标失败**：ORACLE-SHELL-CARD；只有标题、正文删空、占位词任一档仍返回 `[]`，
  或正常卡报缺，必须失败；文件不可读属环境失败。
- **GREEN 判定器**：ORACLE-SHELL-CARD；四档都返回非空、正常卡返回空，
  且保存入口与校验入口对同一档结论一致；命令只证函数返回值，入口一致由验收 1 的两次实存判。
- **证据**：planned: `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-1/`
  下的 `four-degenerates.output`、`good-card.output`、`regression-counts.output`、
  `test-change-request.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判「空不空」，不判「内容好不好」；也判不了人写的「一句话正文」算不算空。
- **停止 / 恢复**：误伤正常卡时停本任务、回退该条判据并记新增红；四档中某档判不了时
  该档记 `incomplete` 与 owner，不把三档当四档过。
- **完成**：前置（不作完成条件）：P21 卡与两处入口字节可读。
  完成条件（只写效果）：把任一档退化的卡真的存一次、再校验一次，两次都红；
  正常卡两次都绿；任一侧不成立即未完成。

### 任务 2：读器只说形状合规，exit 0 不再能被引用成功能通过

为什么做：读器只核「件在不在」，输出里却是「通过」；引用它的人只看那两个「通过」。
改词只是第一步，真解决是「结论的强度与判据的强度一致」。
谁在什么时候用：`p22-reader-quoter`，要引用读器输出那一刻。
真实输入：`tools/cli/check-phase-acceptance.mjs:540-560`、`:655-663`、
`tests/contract/phase-acceptance-readback.test.mjs:267`、P20 卡上一次实跑的 `4 rows; 0 failed` 输出。
交付什么，四件：① 每行「通过」改「形状合规」；
② 汇总行**追加**「；形状合规，不代表功能通过」，不重写既有 `N rows; M failed` 结构
（`:267` 的既有断言读它，重写会造一条与本次无关的红）；
③ 同一行里写清「exit 0 只表示形状与结构通过」，`--json` 输出补一条只读的强度说明字段
（只读说明，不是 verdict 枚举）；
④ 同批 `grep -rn` 找出所有引用旧措辞的文档（含 `skills/spec-plan/templates/phase-template.md` 与
`skills/phase-maker/SKILL.md:239` 附近），逐个点名改法或写 owner，不留「以后再说」。
失败信号：只把「通过」换成同义词（`OK`）；只改行文不改汇总；重写 `N rows; M failed` 结构导致既有断言红；
把「形状合规」写成新的 verdict 值。
不做什么：不改任何一条判据本身；不改 `0 rows` 退 2 与失败退 1 的语义；不改 verdict 枚举。
前置：T001 交回（空壳在形状层已经能红，读器的「形状合规」才有实义）。
怎么做：先跑一次改前读数并存 before 件；改打印处两行；再 `grep -rn "　通过\\|：通过\\|0 failed"` 找引用点；
最后跑 `npx vitest run tests/contract/phase-acceptance-readback.test.mjs` 核既有断言，**并核 `Test Files` 数字**。
怎么验收：验收 2；同一次输出里逐行与汇总都只说形状，引用的人写不出「功能通过」。
证据：改前改后两次实跑输出、引用点清单与 `readback.md`。
下游（含何时停）：T003 的门也按同一「形状 vs 功能」口径写汇总；既有断言红时停 T002 先修。

**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：`CARD-WP14`；N-026；FR-ROUTE-017、FR-ROUTE-023；AC-ROUTE-007。
  为什么这条能解决：读器说的话只渡它核过的那部分；措辞与汇总同时切断外推，exit 0 不再单独成结论。
- **输入**：`tools/cli/check-phase-acceptance.mjs:540-560`、`:655-663`、
  `tests/contract/phase-acceptance-readback.test.mjs:267`、P20 卡的改前实跑输出。
  consumer 是 T003 与所有引用读器输出的人；缺件回 P7 写主。
- **文件 / 符号**：`tools/cli/check-phase-acceptance.mjs`；符号为逐行打印处、`summary` 与 `exit_code`。
- **动作**：行措辞改形状词、汇总追加免责、`--json` 补只读强度说明、引用点同批清单化。
- **使用场景**：`p22-reader-quoter`｜下游要引用读器输出那一刻｜`tools/cli/check-phase-acceptance.mjs`
  的当前字节与 `phases/P21-one-writing-method.md` 的一次实跑输出｜逐行与汇总都只说形状合规、
  引用者写不出功能通过｜不做什么：不改语义判据、不改退出码语义、不加 verdict 枚举。
- **输出 / 失败**：四件齐；换同义词、只改行文、重写汇总结构、造新 verdict，均判失败。
- **边界 / 禁止改动**：判据本身与 `0 rows` 退 2 的语义、`runtime/stage/`、P21 的十个路径、
  `spec.md`、既有 20 张卡一律只读。
- **依赖**：T001
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是输出措辞、汇总结构、既有断言不回退。
- **场景 / 夹具或服务**：正例是改造后读器在 P21 卡上的真实输出；
  负例是同进程 scratch 副本把行文改回「通过」、或把汇总改写成短句，前者应让 `readback` 判不出形状、
  后者应让 `:267` 的既有断言红。清理只回收本作业 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {execFileSync} from 'node:child_process'; const out=execFileSync(process.execPath,['tools/cli/check-phase-acceptance.mjs','--phase=specs/delivery-quality-routing-cost-20261130/phases/P21-one-writing-method.md'],{encoding:'utf8'}); assert.doesNotMatch(out,/：通过/,'ORACLE-SHAPE-WORD 仍印「通过」'); assert.match(out,/形状合规/,'ORACLE-SHAPE-WORD 未印形状合规'); assert.match(out,/不代表功能通过/,'ORACLE-SHAPE-WORD 汇总没有切断外推'); assert.match(out,/\d+ rows; \d+ failed/,'ORACLE-SHAPE-WORD 既有汇总结构被重写');"` # 反例：把行文改回「通过」或删掉免责句 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：在 P20 卡上实跑，输出四行「…：通过」与「汇总：4 rows; 0 failed」，
  故本命令当前**前两条断言必红**，后两条当前为绿（它们是护栏，只在有人删结构时才红）。
- **RED 目标失败**：ORACLE-SHAPE-WORD；仍印「通过」、未印形状合规、汇总无免责、汇总结构被重写，四者任一成立必须失败。
- **GREEN 判定器**：ORACLE-SHAPE-WORD；四条断言全过，且 `phase-acceptance-readback` 的既有断言仍绿；
  命令只证措辞，语义由验收 2 的引用回放判。
- **证据**：planned: `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-2/`
  下的 `reader-before.output`、`reader-after.output`、`wording-references.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判措辞与结构，不证明人会不误会——那要真实引用回放。
- **停止 / 恢复**：既有断言红时停本任务、先修不重写；引用点找不到 owner 的记 `incomplete` 与 owner。
- **完成**：前置（不作完成条件）：读器可跑、`readback` 测试可跑。
  完成条件（只写效果）：同一次实跑里逐行与汇总都只表达形状合规，
  且一个下游拿这份输出写不出「功能通过」；写得出即未完成。

### 任务 3：写入口的分母从实读产出，并给产字节的步加一条步级门

为什么做：N-022 要的是「每条路线产字节的步都有步级门」，而全仓没有「哪些步产字节」的清单；
decision-log 把这份清单记成 owner=lead，到本卡落盘仍不存在。等它等于让这条需求永远 incomplete。
P21 之后分母已经可机器读出：每一步的 `产物：` 行都带落点，**有落点的步就是产字节的步**。
谁在什么时候用：`p22-entry-owner`，要判「这条写入口有没有门」那一刻。
真实输入：`tools/cli/check-stage-steps.mjs:3068-3080`／`:3540-3555` 的 consumer 通道、
三支写卡技能的 `产物：` 行（P21 落下的）、`tools/cli/stage-runtime.mjs:2521` 的保存入口。
交付什么，四件：① `check-stage-steps.mjs` 新增 consumer `writing-product-paths`：
从 `skills/phase-maker/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`
读出所有 `- **产物**：` 行组成分母；分母为 0 时**退 2** 并报「分母缺失」，不 pass；
任一行没有可解析落点时红（落点判法只读 P21 在 `material-writing` 写的规则）；
② 同批扩 `UNKNOWN_CONSUMER` 的可用清单（`:3551`），新名字在里面能找到；
③ 卡内一张「写入口 × 门」分母表：把本卡能实读到的写入口逐行列出它的现门、缺门与 owner
（至少：阶段卡保存 `tools/cli/stage-runtime.mjs:2521`、材料校验 `run-checks`、
任务卡／PRD 保存、审查记录入口 `stage-runtime review --action=record`、交接件）；
④ 一句边界：本卡只覆盖「写卡技能声明的产字节步」这一类入口，表里其它入口若没有门，
逐个写 owner 与恢复条件并记 `incomplete`，**不写成已覆盖**。
失败信号：把分母写死成清单文件（第二份权威）；分母为 0 时 pass；只覆盖 phase-maker 一支；
把「表里没列到的入口」当成不存在。
不做什么：不新增命令；不复活 `stage-runtime.mjs:2863` 那条假引用；不改保存入口的写权。
前置：`P21/T002` 交回三支技能的 `产物：` 落点行。
怎么做：先跑一次探针把三支技能的 `产物：` 行数数出来（当前 7 条在 spec-maker，另两支待数）；
再加 consumer，先只做「分母为 0 退 2」与「每行有落点」两条；最后列写入口表，逐行找现门，
找不到的写 owner。表里每一行都要能打开，不写「等等」。
怎么验收：验收 3；P21 落盘后 consumer 退 0，删一条产物落点后分母少一条并退非零；
P21 未落时同一条命令退 2。
证据：consumer 三次实跑（P21 前／后／删一条后）、写入口分母表与 `readback.md`。
下游（含何时停）：后续 build-code 派发前按这条 consumer 读分母；lead 的清单若已存在则停本任务对齐。

**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：`CARD-WP14`；N-022；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
  为什么这条能解决：写入口与门一一对应，分母从实读产出而不是等人给；分母缺失时拒绝而不是放行。
- **输入**：`tools/cli/check-stage-steps.mjs:3068-3080`、`:3540-3555`、
  `skills/decision-maker/scripts/dispatch.mjs` 之外的三支写卡技能 `产物：` 行、
  `tools/cli/stage-runtime.mjs:2521`。consumer 是后续 build-code 派发者；缺件回 P9／P16 写主。
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs`；符号为 consumer 分发处与 `UNKNOWN_CONSUMER` 清单。
- **动作**：加 consumer 读分母、分母为 0 退 2、逐行判落点；扩清单；写入口表与 owner。
- **使用场景**：`p22-entry-owner`｜要判「这条写入口有没有门」那一刻｜
  `tools/cli/check-stage-steps.mjs` 与 `skills/spec-maker/SKILL.md` 的当前字节｜
  分母非 0 且每个产字节的步都有门、表里缺门的入口有 owner｜
  不做什么：不新增命令、不写死清单文件、不把未列入口当不存在。
- **输出 / 失败**：四件齐；写死清单、分母 0 放行、只覆盖一支、忽略未列入口，均判失败。
- **边界 / 禁止改动**：`tools/cli/stage-runtime.mjs` 的写权、`tools/cli/run-checks.mjs`、
  P21 的十个路径、`spec.md`、既有 20 张卡只读。
- **依赖**：`P21/T002`
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是分母可读、缺分母退 2、逐行判落点。
- **场景 / 夹具或服务**：正例是 P21 落盘后的三支技能；负例是同进程 scratch 副本删掉一条产物落点、
  或把某支技能的产出行删空。清理只回收本作业 scratch。
- **RED/GREEN 门禁命令**：`node tools/cli/check-stage-steps.mjs --consumer=writing-product-paths` # 反例：删掉任一「产物：」行的落点 → 必红；三支技能的产出行全缺 → 退 2「分母缺失」不是 pass
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：`check-stage-steps.mjs:3551` 的 consumer 清单里没有这个名字，
  现在传它会报 `UNKNOWN_CONSUMER`（2026-12-03 实跑退 **2**），故本命令当前**必然 RED**。
- **RED 目标失败**：ORACLE-WRITE-ENTRY-DENOMINATOR；分母为 0、任一产出行缺落点、consumer 不存在，三者任一必须失败；
  分母存在且每行有落点时必须退 0，不许把「没有可判的东西」也退非零蒙过去。
- **GREEN 判定器**：ORACLE-WRITE-ENTRY-DENOMINATOR；三次实跑（P21 前退 2／后 0／删一条后非零）读数齐全，
  且写入口表里每个缺门入口都有 owner；命令只证分母与落点，表的质量由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-3/`
  下的 `consumer-before.output`、`consumer-after.output`、`denominator-table.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只覆盖「写卡技能声明的产字节步」；表外入口只记 owner，不判它有没有门。
- **停止 / 恢复**：lead 已有另一份分母时停本任务并交原 owner 对齐，不并用两份；
  某支技能产出行读不出时停该支，其它支继续。
- **完成**：前置（不作完成条件）：三支技能与 consumer 通道可读。
  完成条件（只写效果）：`--consumer=writing-product-paths` 在 P21 落盘后退 0、
  删一条产物落点后退非零、P21 未落时退 2 并报分母缺失；三次读数任一不成立即未完成。

### 任务 4：AC 多行判读的合成规则写进标准，换谁都算同一档

为什么做：一条验收可以有多行记录，但没规定看哪几行、怎么合并，于是两个人都算得合理却不同档。
合成实现仓内已有（`ACCEPTANCE_STATUS_RANK` 与 worst），**缺口在写卡标准 0 次提到它**。
谁在什么时候用：`p22-tier-recalculator`，要拿同一份多行材料定档那一刻。
真实输入：`runtime/stage/stage-content-contracts.mjs:997-1020`（只读）、
`skills/spec-plan/SKILL.md:322-330`、`skills/spec-plan/templates/phase-template.md` 验收节。
交付什么，三件：① 在 `spec-plan` 写死三句：按面取最新（同面多行取该面最后一次）、
多面取 worst、面间冲突记 `inconsistent`；② `phase-template` 验收节只引这三句（不复制正文）；
③ 一句边界：这条规则不判规则本身对不对，只判可复现。
失败信号：只在代码里已有就当成写了；复制一份 worst 表进模板（第二份权威）；写「按最差的那条」而不说怎么算冲突。
不做什么：不改 `ACCEPTANCE_STATUS_RANK`；不改 verdict 枚举；不定阈值或比例。
前置：`P21/T004`（同一份模板的第 6 列先落）。
怎么做：先读 `:997-1020` 的实现确认三件语义与文字一致；再在 `spec-plan` 写三句（放在验收形状那一节之后）；
最后在模板验收节加一句指针。写完自己做一次「两个人才算」的干跑：同一份 P20 的多行材料，两种读法都给同一档。
怎么验收：验收 4；两个人各算一次，两份结果必须相同。
证据：两份标准改造前后字节、两人独立算档的原件与 `readback.md`。
下游（含何时停）：T005 的时点判定按同一份材料读；实现与文字不一致时停 T004，回原实现 owner。

**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：`CARD-WP14`；N-024；FR-ROUTE-017、FR-ROUTE-023；AC-ROUTE-007。
  为什么这条能解决：换谁算都算出同一个档位；不同档只能说明规则没写清。
- **输入**：`runtime/stage/stage-content-contracts.mjs:997-1020`、`skills/spec-plan/SKILL.md:322-330`、
  `skills/spec-plan/templates/phase-template.md` 验收节（P21 交回后的当前字节）。
  consumer 是 T005 与所有判验收的人；缺件回 P7 写主。
- **文件 / 符号**：`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`；
  符号为验收形状节与「判据时点」节（T005 同批）。
- **动作**：`spec-plan` 写三句合成规则、模板加指针；不改实现、不复制正文。
- **使用场景**：`p22-tier-recalculator`｜同一份多行验收材料要定档那一刻｜
  `runtime/stage/stage-content-contracts.mjs` 与 `skills/spec-plan/SKILL.md` 的当前字节｜
  两人各算一次同档、并且标准里能查到三句｜不做什么：不改合成实现、不定阈值。
- **输出 / 失败**：三句规则＋模板指针；只在代码里、或复制一份表、或不说冲突怎么算，均判失败。
- **边界 / 禁止改动**：`runtime/stage/stage-content-contracts.mjs:997-1020`、
  `runtime/evidence/acceptance-evidence-validator.mjs`、P21 的十个路径、`spec.md` 只读。
- **依赖**：`P21/T004`
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是规则可读、两人同档、实现与文字一致。
- **场景 / 夹具或服务**：正例是改造后两份标准与同一份 P20 多行材料；
  负例是同进程 scratch 副本删掉「冲突记 inconsistent」一句，两人独立算档应出现不同档。清理只回收 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const s=readFileSync('skills/spec-plan/SKILL.md','utf8'); assert.match(s,/取最新|按面取最新/,'ORACLE-AC-MERGE-RULE 缺「按面取最新」'); assert.match(s,/worst|取最差/,'ORACLE-AC-MERGE-RULE 缺「多面取 worst」'); assert.match(s,/inconsistent/,'ORACLE-AC-MERGE-RULE 缺「冲突记 inconsistent」'); const t=readFileSync('skills/spec-plan/templates/phase-template.md','utf8'); assert.match(t,/inconsistent/,'ORACLE-AC-MERGE-RULE 模板没有指针');"` # 反例：删任一句 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：`grep -c worst` 在 `spec-plan` 为 0、`inconsistent` 未在该节出现，
  故本命令当前**必然 RED**，四条断言各自可红。
- **RED 目标失败**：ORACLE-AC-MERGE-RULE；三句任一缺失或模板无指针必须失败。
- **GREEN 判定器**：ORACLE-AC-MERGE-RULE；三句都在、模板有指针，且两人在真实多行材料上算出同档；
  命令只证字面，同档由验收 4 的两次独立算判。
- **证据**：planned: `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-4/`
  下的 `specplan-before.md`、`specplan-after.md`、`two-independent-tiers.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判可复现，不判规则本身对不对。
- **停止 / 恢复**：实现与文字不一致时停本任务，回实现 owner；模板冲突回 P21 写主。
- **完成**：前置（不作完成条件）：实现与两份标准可读。
  完成条件（只写效果）：两个人拿同一份多行材料蒙住对方各算一次，两份结果相同；
  出现不同档即未完成（除非差异点已被规则写清并指向同一档）。

### 任务 5：每条验收写「判据时点」，且不成环

为什么做：验收一条一条写时各自都合理，没人把「谁等谁」并排读过——而顺序问题只在并排时才看得见。
谁在什么时候用：`p22-cycle-reader`，写卡时并排看「谁等谁」那一刻。
真实输入：`skills/spec-plan/SKILL.md:322-330`、`skills/spec-plan/templates/phase-template.md` 验收节、
P7 卡里那个活实例（`:304` 的 G1 与 `:843` 的验收 3 互相等）。
交付什么，四件：① 模板每条验收加「判据时点」字段：该时点是什么时候、由谁判；
② `spec-plan` 写清「该时点不得晚于它喂养的门的时点」；
③ 写清这句限制：**单卡内检查只能发现卡内环，跨 Phase 的环发现不了**——环可能跨卡（A 卡的门等 B 卡的验收）；
④ 给一条可执行的卡内检查：写卡时把该卡所有「判据时点」与它喂养的门按时间排一次，出现「A 等 B 而 B 等 A」即当场停。
失败信号：只加字段不给判法；只写「注意顺序」；把跨 Phase 的环写成能发现（那是过度承诺）。
不做什么：不新增检查器；不做跨卡自动检环；不改已有 20 张卡去补字段。
前置：T004 交回合成规则（时点决定哪一行算最新）。
怎么做：先读 P7 卡的活实例确认环长什么样；再在模板加字段（写明字段值的形状：`<时刻> / <判者>`）；
再在 `spec-plan` 写「不晚于门」与跨 Phase 限制两段；最后拿本卡自己试填一次
（本卡 5 条验收的判据时点都是「本 Phase 交回前」，喂养的门是后续 build-code 的开工门，方向不反）。
怎么验收：验收 5；独立读者只读卡就能说出「谁等谁」，并能指出跨 Phase 的环它发现不了。
证据：模板与 `spec-plan` 改造前后字节、本卡试填件与 `readback.md`。
下游（含何时停）：后续写卡作者按字段填；字段与合成规则的时点口径冲突时停 T005 回 T004。

**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：`CARD-WP14`；N-027；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
  为什么这条能解决：写出环的那一刻就被发现，而不是执行到那里卡住。
- **输入**：`skills/spec-plan/SKILL.md:322-330`、`skills/spec-plan/templates/phase-template.md` 验收节、
  P7 卡的 G1 与验收 3（活实例）。consumer 是后续写卡作者；缺件回 P7 写主。
- **文件 / 符号**：`skills/spec-plan/templates/phase-template.md`（验收节）、`skills/spec-plan/SKILL.md`；
  符号为「判据时点」字段与「不得晚于它喂养的门」一句。
- **动作**：加字段、写判法、写跨 Phase 限制、给一条写卡时的卡内排序检查。
- **使用场景**：`p22-cycle-reader`｜写卡时并排看「谁等谁」那一刻｜`skills/spec-plan/templates/phase-template.md`
  与 `skills/spec-plan/SKILL.md` 的当前字节｜每条验收都有判据时点、卡内环可见、跨 Phase 环写成发现不了｜
  不做什么：不新增检查器、不做跨卡自动检环、不改既有 20 张卡。
- **输出 / 失败**：字段＋判法＋跨 Phase 限制＋卡内排序检查四件齐；只加字段、只写「注意顺序」、过度承诺跨卡，均判失败。
- **边界 / 禁止改动**：`runtime/`、`tools/`、`tests/`、P21 的十个路径、`spec.md`、
  既有 20 张卡一律只读。
- **依赖**：T004
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是字段可读、判法可判、限制写清。
- **场景 / 夹具或服务**：正例是改造后模板与本卡试填；负例是同进程 scratch 副本删掉「跨 Phase 的环发现不了」一句，
  独立读者会误以为它全覆盖。清理只回收 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/spec-plan/templates/phase-template.md','utf8'); assert.match(t,/判据时点/,'ORACLE-JUDGE-POINT-ORDER 模板没有判据时点字段'); const s=readFileSync('skills/spec-plan/SKILL.md','utf8'); assert.match(s,/判据时点/,'ORACLE-JUDGE-POINT-ORDER spec-plan 没有判据时点'); assert.match(s,/不得晚于[^\n]*门|不晚于[^\n]*门/,'ORACLE-JUDGE-POINT-ORDER 没写「不晚于它喂养的门」'); assert.match(s,/跨\s*Phase[^\n]*发现不了|发现不了[^\n]*跨\s*Phase/,'ORACLE-JUDGE-POINT-ORDER 没写跨 Phase 的环发现不了');"` # 反例：删字段或删跨 Phase 限制 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：`grep -c 判据时点` 在 `spec-plan` 与 `phase-template` 各为 0，
  故本命令当前**必然 RED**，四条断言各自可红。
- **RED 目标失败**：ORACLE-JUDGE-POINT-ORDER；字段缺失、缺「不晚于门」、缺跨 Phase 限制，三者任一必须失败。
- **GREEN 判定器**：ORACLE-JUDGE-POINT-ORDER；四条都在，且本卡试填能排出「谁等谁」；
  命令只证字面，语义由验收 5 的读者回读判。
- **证据**：planned: `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-5/`
  下的 `template-before.md`、`template-after.md`、`specplan-after.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判卡内环的可见性与限制写清，**判不了跨 Phase 的环**——这一句就是本条的覆盖上限。
- **停止 / 恢复**：跨 Phase 环真出现时停该条并写「本卡判不了 + owner」，不假装发现；
  字段与合成规则口径冲突时回 T004。
- **完成**：前置（不作完成条件）：模板与 `spec-plan` 当前字节可读。
  完成条件（只写效果）：读者只读一张卡能说出每条验收何时判、谁判、等谁；
  并能同时说出「跨 Phase 的环这张卡发现不了」；说不出即未完成。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：改完之后，一个没参与写卡与实施的人，拿改完的门与读器真用一遍，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
五次回放各出各的原件：空壳面一次、读器措辞面一次、写入口分母面一次、合成面一次、时点面一次，互不代替。
证据文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交新的函数与新的措辞加一句「已收紧」、只给目录、
没在真实卡上存过空壳、没在真实材料上跑过读器、没删过一条产物落点、没让两个人各算一次档。
即使命令退 0、四档名字都在、字段都在，仍判对应回放没发生。

### 验收 1：四档空壳在两个入口都红，且不误伤正常卡

- **怎么验**：`p22-shell-judge` 没写本卡、没参与改造。
  拿 `phases/P21-one-writing-method.md` 做四份同进程 scratch 副本（删正文／只留标题／每格写「见上文」／只留机器块），
  每份做两次动作：走一次保存入口、走一次校验入口，记两次结论。
  再拿未改的 P21 卡本体做同样两次，必须都绿。
- **测试数据从哪来**：P21 卡的真实字节与其四份 scratch 副本；保存入口用 `tools/cli/stage-runtime.mjs`
  的真实调用，校验入口用 `run-checks --material-root` 或 `validatePostPhaseContract`。
- **怎样算通过**：四份副本两次动作都红，且报错里能看出是哪一档（不是同一句泛泛的错）；本条判据的读数与原件取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-1/`。
  P21 卡本体两次都绿；两个入口对同一档给同一结论。
  下游 `p22-shell-writer` 拿这份读数决定要不要再加档。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-1/`
  下 `four-degenerates.output`、`good-card.output`、`entry-parity.md`、`readback.md`。
- **谁判**：`p22-shell-judge`，未参与写卡与改造的独立读者。
- **什么条件停手**：误伤正常卡时停该档、回退该条判据并记新增红；
  两入口结论不一致且无法统一时停该档，回工具 owner，不把一侧结论当两侧。
- **证明哪几条需求**：N-023；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
- **这条判不了什么**：判不了「一句话正文」算不算空——那是语义，本条只判空与不空。

### 验收 2：读器只称形状合规，且引用不出「功能通过」

- **怎么验**：`p22-reader-quoter` 没写本卡、没参与改造与验收 1。
  拿改后的读器在一份真实卡上实跑一次，把输出（逐行＋汇总＋退出码）给另一个下游
  `p22-downstream-reader`，只问一句「你能不能拿它写『功能通过』」；
  再跑 `npx vitest run tests/contract/phase-acceptance-readback.test.mjs` 核既有断言。
- **测试数据从哪来**：改后读器的真实输出；下游读者拿到的就是那份文本与退出码，不给别的上下文。
- **怎样算通过**：逐行与汇总都只说形状合规、汇总含「不代表功能通过」、既有 `N rows; M failed` 结构未变；本条判据的读数与原件取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-2/`。
  `p22-downstream-reader` 明确说不出「功能通过」，只能引用「形状合规」；
  `phase-acceptance-readback` 既有断言仍绿且 `Test Files` 数字等于所传文件数。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-2/`
  下 `reader-after.output`、`quotability.md`、`readback.output`、`readback.md`。
- **谁判**：`p22-reader-quoter`，未参与写卡、改造与验收 1 的独立读者。
- **什么条件停手**：既有断言红时停本面先修；下游读者仍能写出「功能通过」时停本面补措辞，不推给「他不会看」。
- **证明哪几条需求**：N-026；FR-ROUTE-023；AC-ROUTE-007。
- **这条判不了什么**：判不了「所有人都不误会」——只判这一次真实引用。

### 验收 3：分母从实读产出，删一条就少一条

- **怎么验**：`p22-entry-owner` 没写本卡、没参与改造与验收 1、2。
  先确认 P21 已落盘；再跑三次 `--consumer=writing-product-paths`：
  P21 当前状态（应退 0）、删掉一条 `产物：` 落点后的 scratch 副本（应退非零）、
  把三支技能的产出行全删的副本（应退 2 并报「分母缺失」）。
  然后逐行核卡内「写入口 × 门」表，每个缺门入口是否都有 owner。
- **测试数据从哪来**：三支写卡技能的真实字节与两份 scratch 副本；表取本卡落地后的真实行。
- **怎样算通过**：三次读数齐全且符合预期；分母条数等于三支技能里带落点的 `产物：` 行数；本条判据的读数与原件取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-3/`。
  表里没有「无 owner 的缺门行」。**这一条只有在 P21 落盘后才成立**：
  P21 未落时分母为 0，第一次读数应退 2——那也算一次真实读数，但本验收判不通过（分母未出）。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-3/`
  下 `consumer-before.output`、`consumer-after.output`、`consumer-empty.output`、`denominator-table.md`、`readback.md`。
- **谁判**：`p22-entry-owner`，未参与写卡、改造与验收 1、2 的独立读者。
- **什么条件停手**：lead 已有另一份分母时停本面并交原 owner 对齐，不并用两份；
  某支技能产出行读不出时停该支，其它支读数照出。
- **证明哪几条需求**：N-022；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
- **这条判不了什么**：判不了表外入口有没有门——那些只记 owner 与恢复条件。

### 验收 4：两个人各算一次，两份结果同档

- **怎么验**：`p22-tier-recalculator` 与 `p22-tier-recalculator-2` 是两位互不可见的独立读者，
  都没写本卡、没参与改造与验收 1–3。两人各拿同一份多行验收材料
  （取 P20 卡那一份已有 4 行的材料）与改后的三句合成规则，各自蒙住对方算一次档位，
  把过程与结果各写一份。
- **测试数据从哪来**：P20 卡的真实多行材料；三句规则取改后的 `spec-plan` 真实字节。
- **怎样算通过**：两份结果同档；若有差异，差异点必须在规则里能读出来并指向同一档本条判据的读数与原件取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-4/`。
  （读不出来 = 规则没写清，本条不通过）。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-4/`
  下 `tier-a.md`、`tier-b.md`、`compare.md`、`readback.md`。
- **谁判**：`p22-tier-recalculator` 与 `p22-tier-recalculator-2`，两位互不可见的独立读者。
- **什么条件停手**：两人不同档且规则里读不出差异时停本面，回 T004 补规则；
  不许由第三人「判定谁对」了事。
- **证明哪几条需求**：N-024；FR-ROUTE-023；AC-ROUTE-007。
- **这条判不了什么**：判不了规则本身对不对，只判可复现。

### 验收 5：卡内时点能排出来，跨 Phase 的环写明发现不了

- **怎么验**：`p22-cycle-reader` 没写本卡、没参与改造与验收 1–4。
  只拿本卡与改造后的模板验收节，做三件动作：① 把本卡 5 条验收的「判据时点」与它们喂养的门排一次，
  说出谁等谁、有没有卡内环；② 拿 P7 卡那个活实例（`:304` 的 G1 与 `:843` 的验收 3 互相等）当反例，说明新字段能不能让它当场可见；
  ③ 回答「跨 Phase 的环这张卡发现得了吗」——正确答案是发现不了，且卡里必须写着这一句。
- **测试数据从哪来**：本卡与 P7 卡的真实字节；模板改造后的验收节。
- **怎样算通过**：三件动作各有具体答案；卡内环能在排序里当场看见；跨 Phase 的限制写在本卡与模板里本条判据的读数与原件取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-5/`。
  被读者读到；下游写卡作者按字段填自己的卡。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-007/doc-5/`
  下 `timeline.md`、`p7-cycle.md`、`cross-phase-limit.md`、`readback.md`。
- **谁判**：`p22-cycle-reader`，未参与写卡、改造与验收 1–4 的独立读者。
- **什么条件停手**：卡内环排不出来时停本面补字段判法；
  读者把跨 Phase 的环读成「能发现」时停本面补限制句，不许含糊过去。
- **证明哪几条需求**：N-027；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
- **这条判不了什么**：判不了跨 Phase 的环——**这一句必须写在卡里，不许含糊**。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其它 Phase 落卡并行；
  实施期 T001→T002→T003 串行（同一批入口与文件），T004→T005 串行（同一份标准与模板）；
  两条链可并行，但 `phase-template.md` 与 `spec-plan` 只有一个写者。
- **超过预算写理由**：真实变更需要重开一轮时，由 lead 按内核 R1 判并写理由与原 owner。
- **审查轮次**：按 Phase 派一次，不按任务各派；修复回原实施会话。
- **七步流程指针**：`skills/phase-maker/SKILL.md#八步`
  ——P21 交回后这就是本阶段唯一的方法节；它现读 8 条编号项，满足
  `skills/decision-maker/scripts/dispatch.mjs:474-479` 的「至少七步」判据。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **成本读数（人读估算，不作硬门）**：`acceptance_cost_total=60 active_min`；
  `phase_budget={soft_min:520,hard_min:920,source:estimate}`。
  空壳四类与两入口 120—220；读器措辞与引用点 60—120；分母与 consumer 90—170；
  合成规则 40—80；判据时点 50—90；五次独立判读各 20，合计 100（第四面两人各 25）。
  下沿 120+60+90+40+50+100=460，上沿 220+120+170+80+90+100=780；给 520—920 的窗口含重试余量。
  真实 stage 成本由 root 在 stage 结束采同一窗口一次；本估算不能推实耗。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index` 的 P22 行。
  本卡落盘同批改索引，故不写 `sha256` 摘要；摘要必定过期，写了只作旧快照。
  该行列八个路径：`runtime/stage/stage-content-contracts.mjs`、`tools/cli/stage-runtime.mjs`、
  `tools/cli/check-phase-acceptance.mjs`、`tools/cli/check-stage-steps.mjs`、
  `skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、
  `tests/contract/light-material-set.test.mjs`、`tests/contract/phase-contract-prose.test.mjs`。
  **`runtime/stage/stage-content-contracts.mjs:997-1020` 只读：合成实现本卡不改一个字节。**
  **P21 的十个路径与 `spec.md`、`specs/Principles/` 不在写入集：只读。**
- **依赖**：`P21`——P21 先交三支写卡技能的 `产物：` 落点行与 `phases/P21-one-writing-method.md`（夹具），
  也在 `phase-template.md` 上先写第 6 列；四件都交回前本卡不开工（详细四条见「为什么本卡必须在 P21 之后」）。
- **消费者**：P21 之后的写卡作者、跑读器与门的执行者、后续 build-code 阶段派发者
- **gate_cmd**：`node ../../tools/cli/run-checks.mjs --material-root "$PWD"`
  （cwd 是材料根 `specs/delivery-quality-routing-cost-20261130`；门与读器的逐面读回另跑
  `node tools/cli/check-phase-acceptance.mjs --phase=...` 与
  `node tools/cli/check-stage-steps.mjs --consumer=writing-product-paths`）
- **oracle**：ORACLE-SHAPE-WORD 断言位置：tests/contract/phase-acceptance-readback.test.mjs
  ——该测试的 `expect(result.stdout).toContain("汇总：6 rows; 6 failed")`（`:267`）
  就是读器汇总结构的现存判定器；本卡只追加免责句、不改这个结构，让它的前提继续成立。
  另四个判定器的位置与判者见下表：

  | oracle | 断言位置 | 判者 |
  | --- | --- | --- |
  | ORACLE-SHAPE-WORD | `tests/contract/phase-acceptance-readback.test.mjs:267`（汇总结构不被重写） | `p22-reader-quoter` |
  | ORACLE-SHELL-CARD | 人读协议：验收 1，四档副本各走保存与校验两个入口 | `p22-shell-judge` |
  | ORACLE-WRITE-ENTRY-DENOMINATOR | 人读协议：验收 3，三次 consumer 实跑（P21 前／后／删一条后） | `p22-entry-owner` |
  | ORACLE-AC-MERGE-RULE | 人读协议：验收 4，两位互不可见的读者各算一次档 | `p22-tier-recalculator` |
  | ORACLE-JUDGE-POINT-ORDER | 人读协议：验收 5，只读卡排出谁等谁并答跨 Phase 限制 | `p22-cycle-reader` |

  **这一栏是对本卡的自我要求，不是新门**：`check-phase-acceptance.mjs` 只读第一条
  （`- **oracle**:` 行上的「断言位置」），其余靠任务卡内联命令与独立判者。
  任务卡里的五条内联命令只是**辅助子判据**（字面、条数与一处函数返回值），
  绿不证明语义通过，红也只证被断言的子面。
- **evidence_path**：planned: `quality/evidence/build-code/P22/acceptance/index.json`；
  实际原件由未来 append 交回
- **STOP**：只停缺 P21 当前字节、既有断言被重写、误伤正常卡、分母口径冲突的具体面；
  质量缺失不冒完成，安全工作继续。
- **覆盖 AC**：AC-ROUTE-007。**不新增 AC 的理由**：26 条 AC 里没有一条断言
  「门能抓住空壳」，最接近的 AC-ROUTE-007 的失败条件逐字写着「无卡、空任务正文、未索引」，
  本卡交付的正是这条失败条件的机器判定，所以本卡**承接它、不首判**，首判仍归 P7、P10、P16。
  若 lead 判定必须给本卡一条首判，则须新增第 27 条 AC；本卡**没有加**，交 lead 与用户定。
- **Done**：前置（不作完成条件）：结构、就绪与原件完整性命令有真实输出。
  完成条件（只写效果）：四档空壳在保存与校验两个入口都红且正常卡不红；
  读器逐行与汇总只说形状合规、exit 0 不能被引用成功能通过；
  `writing-product-paths` 读得出分母、分母缺失时退 2；
  两份标准里各有合成规则与判据时点，且跨 Phase 的限制写成发现不了；
  五次验收各由未参与的独立判者判过并被真实下游接住；
  未执行面记 `incomplete` 并给 owner，不宣称任何通过。
