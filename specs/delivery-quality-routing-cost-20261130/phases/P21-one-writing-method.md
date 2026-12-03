# Phase P21 — 写卡方法只剩一套：步骤、自核、字段名与产物落点各一处

<a id="phase-P21"></a>

本文件写给这一 Phase 的实施者、独立判者与后续写卡作者。
读完要能说清三件事：三支写卡技能里哪几处还是两套写法、改成什么形状、改完谁拿它真写一次卡。
本卡只写设计；`skills/` 下的实际改文由本卡的实施者按任务卡落地。
当前只交设计，改造后的技能与模板尚未产生；没发生的层按 `incomplete` 记。
任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130`；
材料根 `specs/delivery-quality-routing-cost-20261130/`。
本卡的 `quality/...` 路径都相对任务根，仓库路径相对认证工作树根。
全局唯一判据见[规格附录](../spec.md#appendix-a--验收判据唯一权威)；
本文件只写自己的增量，不复制第二份验收正文。

## 为什么现在做，依据是什么？

写卡这件事现在有三支技能（`phase-maker`、`spec-maker`、`task-maker`）和三类模板，
但它们对同一件事各说一套：步骤有两套、自核有三种说法、产物名没有落点、字段名有两种写法。
后果不是「写得不漂亮」，而是接手的人被迫当裁判：他得自己决定听哪一套，
而他既没资格裁决，也不该为此负责。

**下列读数是 2026-12-03 在本工作树实读，可当场复跑**（读的是基线 `ff743f34` 的字节）：

- `skills/phase-maker/SKILL.md` 有 **4 组**带编号的清单：`:42-48` 七步、`:88-91` 四项、
  `:98-111` 八步、`:117-124` 自核五条；`:40` 写「不与各技能内部的步骤编号对齐」，
  `:50` 写「本节是顺序尺子」，两句都把「按哪套读」推给读者。
- `skills/spec-maker/SKILL.md` 的 7 个 `产物：` 行（`:58`、`:67`、`:76`、`:86`、`:96`、
  `:105`、`:124`）里，带反引号路径的 **0 条**——产物只有名字，没有落点。
- `skills/task-maker/SKILL.md` 全文「自核」**0** 处，「写完自检」**0** 处，
  也没有指向 `skills/material-writing/SKILL.md` 的指针；另两支各有一条指针，
  `phase-maker` 还自带一份五条自核。
- `skills/material-writing/SKILL.md` 已有「写完自检」十条（`:74` 起），
  但全文「产物」只出现 2 次（`:68`、`:70`），**没有一条规定「每一步的产物该落在哪」**。
- `skills/spec-task/SKILL.md` 同一字段三种写法：「前置／依赖」（`:44`、`:55`、`:63`）、
  「前置依赖」（`:115`）；`skills/spec-task/templates/task-template.md:40` 用第三种标题
  `## 前置依赖`。同文件「证据落点」实读 **5 处**（`:89`、`:90`、`:94`、`:119`、`:145`），
  而 `skills/spec-prd/templates/prd-template.md` 的「证据落点」**0 处**（「真跑」有 5 处）。
- `skills/spec-plan/templates/phase-template.md:226` 的承接表只有 5 列；
  `skills/spec-plan/SKILL.md:106` 把 `使用场景` 定为「第 5 列」。
  **承接只能证明承诺，不能证明产生**：P7 卡承接 N-013、全卡 4 处提到它，
  7 张任务卡里没有一步产生「少读一次」这个用户结果。

还有一条本卡必须自己先说清的现存消费点，它决定第一步怎么改：
`skills/decision-maker/scripts/dispatch.mjs:474-479` 的 `SEVEN_STEPS_MISSING`
要求 brief 的 `seven_steps_ref` 指向的节里至少 7 条列表项，
真实派发上下文（例 `quality/evidence/build-plan/phase-design/P2/2026-12-01-008-p2-current-independent-context.json:117`）
指的就是 `skills/phase-maker/SKILL.md#流程：从上下文到可回读的产出`。
**所以那份七步清单不能删掉了事**：删了它，下一次派发当场被拒。

- **结果**：三支写卡技能里，步骤各只剩一份、自核只从一处取、每一步的产物带一个能打开的落点；
  同一字段名只在 `spec-task` 定义一次，两份模板照抄出来的东西能过 `spec-task` 的判据；
  承接表多一列「由哪一步产生」，填不出的需求当场判没有承接。
- **非目标**：不改 `spec-task` 六字段的判据内容，只改字段名与指针；不改任何门与读器的输出措辞
  （那是 P22）；不改 `spec.md`、不改 26 条 AC、不改其它 20 张卡；
  不新增检查器、schema、状态或第二套索引。
- **与相邻 Phase 的区别**：P3 交共用规则、P7 交阶段卡写法、P9 交任务标准与规划链、
  P10 交普通路线三物。本卡只改**写卡这件事的表述形态**：读多套还是读一套、产物有没有落点、
  字段名几处定义。它不改这些技能判什么，也不改谁审。

## 本 Phase 服务哪些需求与意图？

需求原句逐字取
[本轮需求索引原件](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-code/P7/redesign/decision/2026-12-03-requirement-index-p7-round.md>)
第二节；意图翻译逐字取 `decision-log.md` 包 13 第 1 项，词语不换。
使用场景按四槽写，第五槽写「不做什么」。

| 需求编号 | 需求原句（逐字） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-017 | 写卡技能的步骤只能有一份权威；有导读也不得被读成第二份步骤清单 | 需求索引第二节；发现 1 ＋ 原话 B | 作者不需要做这个决定，因为文件里只有一个方法权威；真解决是「没有第二个可选」，不是「提示他选哪个」 | `p21-method-reader`｜改造落盘后第一次按 `skills/phase-maker/SKILL.md` 写卡那一刻｜`skills/phase-maker/SKILL.md` 的当前字节与 `skills/spec-plan/templates/phase-template.md`｜他数得出唯一一份步骤方法，并能在下一步指出它的编号｜不做什么：不判导读有用没用、不改 `#八步` 的 8 项内容 | T002 |
| N-018 | 三支写卡技能与模板的「交付前自核」必须同源同形，每条带「不过长什么样」 | 需求索引第二节；发现 2 ＋ 原话 B | 作者交件时被挡住——没核过就交不出去；真解决是「躲不掉」，不是「他记得去核」 | `p21-selfcheck-reader`｜三支技能改完、要判「自核是不是一处」那一刻｜`skills/material-writing/SKILL.md` 的「写完自检」十条与三支技能的指针行｜十条每条都有一句去向（现成的门或写明只能人读），三支技能里没有第二份自核正文｜不做什么：不新增门、不判核得对不对 | T001、T002 |
| N-019 | 写卡技能每一步的产物必须带可打开的落点；落点含占位符等于没写 | 需求索引第二节；发现 3 ＋ 盲判 | 每一步结束时作者知道一个可以打开的路径；写不出路径的步骤说明它不产实物，应当合并而不是硬编一个名字 | `p21-method-reader`｜改完要打开每一步产物那一刻｜`skills/spec-maker/SKILL.md` 的 7 个 `产物：` 行与 `skills/run-phase/SKILL.md` 的证据命名规则｜7 条各自带一个按已登记命名规则可解析的落点，逐条打开得到同一对象｜不做什么：不判产物内容对不对、不为不产实物的步骤编名字 | T002 |
| N-021 | 同一字段名／段数／前缀只在一处定义，其余处只引，并给出跨落点对齐表 | 需求索引第二节；发现 5 | 改一个字段名只改一处；照样例抄的人抄出来就是合规的 | `p21-template-copyist`｜拿 `skills/spec-prd/templates/prd-template.md` 照抄一张卡那一刻｜`skills/spec-task/SKILL.md` 的五处证据落点判据与 `skills/spec-task/templates/task-template.md`｜抄出来的卡能过 `spec-task` 的判据，字段名与判据同源｜不做什么：不判两个名字是不是有意区分；若有意，成交各给定义而不是合并 | T003 |
| N-028 | 承接表之外另写「每条需求由哪一步产生它的用户结果」 | 需求索引第二节；调研 C（P7 的 N-013 实测） | 承接一条需求时就能指出哪一步产生它的用户结果；指不出来的当场发现这条需求没有落点 | `p21-producer-reader`｜本卡落盘后读承接表那一刻｜`specs/delivery-quality-routing-cost-20261130/phases/P21-one-writing-method.md` 本卡承接表与 `skills/spec-plan/templates/phase-template.md`｜每条承接的需求都能指到真任务号，指不到的当场标没有承接｜不做什么：不判那一步做得好不好，只判指得到指不到 | T004 |

**承接与首判**：五条需求都归 AC-ROUTE-007（阶段作者交可执行卡和导航）、
FR-ROUTE-017、FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024——该 AC 的失败条件逐字写着
「无卡、空任务正文、未索引或又造全局标准均不能算完成」，正是本卡改的那四件。
**原始来源编号 `CARD-WP13` 指哪一处**：`decision-log.md` 第 4 段的[包 13](decision-log.md#工作包-13写卡技能与模板只剩一套写法)。
该包 2026-12-03 由 P7 优化改进轮直接记入，**没有单独的 decision-maker 方向卡**，
所以来源锚只能是包号本身；本卡不改这个编号口径，也不替它新造一张卡。
本卡**承接、不首判**：首判仍归 P7、P10、P16；26 条 AC 分母不变，不新增 FR／AC。
若 lead 判定必须给本卡一条首判，须新增第 27 条 AC；本卡没有加，交 lead 与用户定。

## 设计必须逐条有源（唯一判据）

本卡每个动作、每条验收与每份证据都指到上表五条需求之一，或指到本卡开工前的实读事实；
指不到的记 `无源增量`，不设计。宪法与产品原则只作约束，不作源。

1. **删除测试**：删掉本卡任一产出，要么某支写卡技能又回到两套步骤、要么某个产物行又只剩名字、
   要么某个字段名又有第二种写法、要么承接表又只能证明承诺；答不出就删。
2. **派发前调研**：已有什么、缺什么、为什么不能复用，缺一条记 `调研不足`。
   - 已有什么：`skills/material-writing/SKILL.md:74` 的「写完自检」十条（自核正文已有唯一家）；
     `skills/phase-maker/SKILL.md#八步` 与它的冻结测试锚（`tests/contract/phase-author-first-card.test.mjs:214`
     的 `anchorProblem(text, "八步")`、`tools/cli/check-stage-steps.mjs:1570` 的 `#八步` 声明）；
     `skills/decision-maker/templates/package-context.md:21` 对 `seven_steps_ref` 的唯一描述；
     `skills/run-phase/SKILL.md` 的证据命名规则（`quality/evidence/<phase>/acceptance/<AC-id>/`）与
     `skills/phase-maker/SKILL.md:90` 的原件落点（`quality/evidence/<阶段>/<日期>-<单元>-research.md`）；
     `skills/spec-task/SKILL.md` 的五处证据落点判据。
   - 缺什么：`phase-maker` 的七步清单与八步并存；`material-writing` 没有产物落点规则；
     `spec-maker` 的 7 个产物行没有落点；`task-maker` 没有任何自核指针；
     `spec-task`／`task-template`／`prd-template` 的字段名与证据落点不同源；
     承接表没有「由哪一步产生」这一列。
   - 为什么不能复用：自核正文已有一处（`material-writing`），但**没有任何规则要求产物带落点**，
     这件事在仓内没有第二个可替代的家；`phase-maker` 的八步不能改内容（冻结锚＋8 项判据），
     七步也不能只删（`SEVEN_STEPS_MISSING` 会当场拒派发），只能**去编号并改指向**；
     字段名的唯一家仓内已有候选（`spec-task`），所以本卡只收拢、不新建。
3. **F5／F8／F10／F11**：不加新门（F5）；复用既有「写完自检」十条、既有 `#八步`、既有证据命名规则（F8）；
   只让三处表述与两处字段对齐（F10）；表述缺失不冒完成，同一任务的修复继续（F11）。
4. **明令禁止**：为跑通工具增设字段或中间层；与原始需求对不上的「质量基础设施」；
   同义的第二套自核或第二份步骤表；把产物落点做成新 schema 或新目录树。
5. **无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `material-writing` 的「产物落点」规则 | N-019 | 删后三支技能的产物行又只剩名字，接手的人打不开 | 保留 |
| `material-writing` 声明为唯一自核来源的一句 | N-018 | 删后三支技能各自再长出一份自核 | 保留 |
| `phase-maker` 导读去编号＋改指向 | N-017 | 删后文件里仍是两份可选步骤，读者又要当裁判 | 保留 |
| `phase-maker` 自核五条改指针 | N-018 | 删后同一份自核正文在第二处仍是完整句 | 保留 |
| `spec-maker` 7 个产物行各补落点 | N-019 | 删后产物落回会话，下一个人找不到 | 保留 |
| `task-maker` 补自核指针与产物落点 | N-018、N-019 | 删后这支技能仍没有任何交付前核对入口 | 保留 |
| `package-context.md` 的 `seven_steps_ref` 描述改指 | N-017 | 删后派发者按旧指点到没有步骤的节，下次派发被 `SEVEN_STEPS_MISSING` 拒 | 保留 |
| `spec-task` 定字段名唯一家＋`task-template` 只引 | N-021 | 删后同一字段仍有两个名字由两份文件各维护 | 保留 |
| `prd-template` 补五处证据落点 | N-021 | 删后照样例抄的卡过不了 `spec-task` 判据 | 保留 |
| 承接表「由哪一步产生」列＋`spec-plan` 第 6 列描述 | N-028 | 删后承接表又只能证明承诺，指不出产生它的步骤 | 保留 |
| 新检查器、新 schema、第二条索引、第二份自核 | 无 | 没有原需损失，只增加第二控制面 | 删除，不入写集 |

## 这一 Phase 交出什么？

一句话：三支写卡技能改完之后，一个没读过它们的人打开 `phase-maker` 只会看到一份步骤方法、
打开 `spec-maker` 能逐条打开每一步的产物、打开 `task-maker` 能找到同一份自核，
而照 `prd-template` 抄出来的卡能直接过 `spec-task` 的判据。

- **本 Phase 结果**，六件，缺一件即未交付：
  ① `skills/phase-maker/SKILL.md`：`## 流程：从上下文到可回读的产出` 节内不再有带编号的步骤，
  改成一句指向 `#八步` 的重定向；`:88-91` 那四项不构成第二套步骤（它讲派发与落点，不讲顺序），
  保留并写明它不是步骤；`#八步` 的 8 项与锚 `八步` **一字不动**。
  ② 同文件的「交付前自核」五条（`:113-127`）改成指针，指向 `material-writing` 的「写完自检」，
  并留一条可观察的「不过长什么样」。
  ③ `skills/material-writing/SKILL.md` 新增「产物落点」规则：写卡技能每一步的 `产物：` 行必须带
  一个按已登记命名规则可解析的落点；写不出落点的步骤不产实物，应合并或删除，不硬编名字。
  ④ `skills/spec-maker/SKILL.md` 的 7 个 `产物：` 行各带一个落点；
  `skills/task-maker/SKILL.md` 补同一条自核指针与产物落点。
  ⑤ `skills/spec-task/SKILL.md` 定为字段名唯一家，`skills/spec-task/templates/task-template.md`
  只引不定义；`skills/spec-prd/templates/prd-template.md` 补齐五处证据落点。
  ⑥ `skills/spec-plan/templates/phase-template.md` 的承接表加第 6 列「由哪一步产生」，
  `skills/spec-plan/SKILL.md` 同批写清这一列的判法（填不出＝没有承接；效果型需求指到哪几步共同产生＋给一个读得出来的读数）。
- **非目标**：不改三支技能判什么、怎么派审；不改 `check-phase-acceptance` 与 `stage-content-contracts`
  的任何字节（那是 P22）；不改 `specs/Principles/`；不改历史材料与既有 20 张卡。
- **改动前**（2026-12-03 实读，可当场复跑）：
  `grep -c '^[0-9]\+\. \*\*' skills/phase-maker/SKILL.md` = **24**（四组清单）；
  `awk` 取 `skills/spec-maker/SKILL.md` 的 7 个 `产物：` 行，含反引号路径的 **0** 条；
  `grep -c 自核 skills/task-maker/SKILL.md` = **0**；
  `grep -c 证据落点 skills/spec-prd/templates/prd-template.md` = **0**；`grep -c 产物 skills/material-writing/SKILL.md` = **2**（都不是规则）。
- **改动后**：`## 流程：从上下文到可回读的产出` 节内带编号步骤 **0** 条、`#八步` 仍 **8** 条；
  `spec-maker` 7 条产物各带落点；`task-maker` 有自核指针；`prd-template` 证据落点 ≥5；
  承接表 6 列且每行能指到任务号。
- **与相邻 Phase 的边界**：`skills/spec-plan/templates/phase-template.md` 与 `skills/spec-plan/SKILL.md`
  P7、P8、P9、P14 各写过一段，P20 又追加过三段；本卡在它们之后、只加列与列判法，不改节序、不改机器标记字节。
  P22 在本卡之后写同一份模板的验收节，**本卡先写，P22 后读**。
- **主要风险**：最大风险是「删了七步清单」直接打断派发。替代走法（保留七步只去编号）
  不选它，因为 N-017 逐字要求「有导读也不得被读成第二份步骤清单」，去编号后仍是七条按序的方法，
  陌生人回读照样会问「有两份吗」。选中走法同时动 `phase-maker` 与 `package-context.md` 的指向句，
  代价是下一次派发前必须先按新指向改 `seven_steps_ref`。
- **下一步**：lead 按「每个文件由谁改，先做什么？」指定唯一实施者与独立判者；
  四张任务卡按 T001 → T002 → T003／T004 落地；同一文件同一时间只有一个写者。
- **未决事实**：`skills/spec-plan/templates/phase-template.md` 该由谁先让位、写序怎么排，
  decision-log 包 13 第 9 项记的是 owner=lead、时点「包 13 落盘前」，**到本卡落盘时仍未签**。
  本卡按「P7→P8→P9→P14→P20 五段之后追加」的实际字节顺序写，若 lead 另定写序，停 T004 等 lead。
- **动手前必读**：`skills/phase-maker/SKILL.md:38-50`（导读与那句「顺序尺子」）、`:93-127`（八步与自核）、
  `skills/material-writing/SKILL.md:74-90`（写完自检十条）、
  `skills/spec-task/SKILL.md:44`／`:55`／`:63`／`:115`（字段名与同一物）、
  `skills/spec-plan/templates/phase-template.md:222-232`（承接表五列）、
  `skills/spec-plan/SKILL.md:104-116`（第 5 列判法）、
  `skills/decision-maker/scripts/dispatch.mjs:474-479`（`SEVEN_STEPS_MISSING`）。

### 开工就绪表

本表只写本 Phase 的增量；机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | planned: quality/tests/p21-readiness-head.output | 机器 | lead 派发前指定的唯一实施者 |
| `node --version` | 0 | planned: quality/tests/p21-readiness-node.output | 机器 | 本地测试环境 owner |
| 人工核对：`skills/phase-maker/SKILL.md` 的 4 组编号清单与卡内「改动前」读数一致 | 一致 | planned: quality/evidence/build-code/P21/input-readback.md | 人 | 唯一实施者；独立判者复读 |
| 人工核对：`skills/spec-plan/templates/phase-template.md` 仍是 5 列承接表、P20 五段未变 | 未变 | planned: quality/evidence/build-code/P21/template-still-5-columns.md | 人 | P7 与 P20 写主 |

## 这一 Phase 给谁用，什么时候用？

`p21-writing-author`，接下来要改这三支技能与三类模板的人。
触发：lead 指定唯一实施者、且 `skills/spec-plan/templates/phase-template.md` 的写序定下来那一刻。
真实输入：材料根下 `skills/phase-maker/SKILL.md`、`skills/spec-maker/SKILL.md`、
`skills/task-maker/SKILL.md`、`skills/material-writing/SKILL.md`、
`skills/spec-task/SKILL.md`、`skills/spec-task/templates/task-template.md`、
`skills/spec-prd/templates/prd-template.md`、`skills/spec-plan/templates/phase-template.md` 的当前字节。
看到的变化：三支技能各只剩一份步骤、一处自核指针、每条产物带落点；两处字段名同源；承接表多一列。
不做什么：不改门的输出措辞（P22）、不改这些技能判什么、不改 26 条 AC。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回；
「由哪一步产生」列的填法在任务 4 落地，具体单元的填空位不在这里。

## 开始前读什么？

本节只列本卡实际用到的锚点；行位是 2026-12-03 的快照，读的时候按标题定位。

| 材料或锚 | 本卡用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/phase-maker/SKILL.md:38-50` | 七步导读与「顺序尺子」两句的原文 | 写任务 2 前 |
| `skills/phase-maker/SKILL.md:93-127` | 八步 8 项、锚 `八步`、自核五条 | 写任务 2 前 |
| `skills/phase-maker/SKILL.md:88-91` | 那四项讲的是派发与落点，不是步骤——保留依据 | 写任务 2 前 |
| `skills/material-writing/SKILL.md:74-90` | 「写完自检」十条的原文（唯一自核来源） | 写任务 1 前 |
| `skills/material-writing/SKILL.md:17` | 十一条＋第 12–14 条是本文形状标准 | 写任务 1 前 |
| `skills/spec-maker/SKILL.md:50-127` | 7 个 `产物：` 行与七步骨架 | 写任务 2 前 |
| `skills/task-maker/SKILL.md` 全文（现有 0 处自核） | 补指针与产物的落点 | 写任务 2 前 |
| `skills/spec-task/SKILL.md:44`、`:55`、`:63`、`:115` | 同一字段的三种写法 | 写任务 3 前 |
| `skills/spec-task/SKILL.md:89`、`:90`、`:94`、`:119`、`:145` | 五处证据落点判据 | 写任务 3 前 |
| `skills/spec-task/templates/task-template.md:40` | `## 前置依赖` 标题 | 写任务 3 前 |
| `skills/spec-prd/templates/prd-template.md:123-230` | 空卡模板与三份样例（证据落点 0 处） | 写任务 3 前 |
| `skills/spec-plan/templates/phase-template.md:222-232` | 承接表五列原文 | 写任务 4 前 |
| `skills/spec-plan/SKILL.md:104-116` | 第 5 列 `使用场景` 的判法 | 写任务 4 前 |
| `skills/run-phase/SKILL.md:138`、`:140` | 证据命名规则与原件落点（落点只能按它解析） | 写任务 1、2 前 |
| `skills/decision-maker/scripts/dispatch.mjs:474-479` | 七步指针的机器门与其计数规则 | 写任务 2 前 |
| `skills/decision-maker/templates/package-context.md:21` | `seven_steps_ref` 的唯一描述句 | 写任务 2 前 |
| `tests/contract/phase-author-first-card.test.mjs:214`、`tools/cli/check-stage-steps.mjs:1570` | 锚 `八步` 的两处冻结消费点 | 写任务 2 前 |
| `spec.md#需求到阶段追踪` | 本卡承接的 FR 与 AC | 交回前 |
| `phases/index.md#execution-index` 的 P7、P9、P10、P20 四行 | 同路径前写者与写序 | 开工前 |

`quality/...` 路径相对任务根；仓库路径相对认证工作树根。
本卡引用的 history 与两处 `black-box` 读数都取自基线 `ff743f34`，未复核的行按未核实记。

## 每个文件由谁改，先做什么？

- **新增**：N/A——本卡只改既有技能与模板，不建新文件；产物落点规则写进 `material-writing`
  既有节内，不新建节级文件。
- **修改**：十个路径，逐文件责任见下表。完整路径集与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`specs/delivery-quality-routing-cost-20261130/spec.md`（26 条 AC 与追踪表不因本卡改）；
  `specs/Principles/` 全目录；`skills/wh-review/` 全目录；`runtime/`、`tools/`、`tests/` 全目录（那是 P22）；
  `spec.md` 附录 A；既有 20 张卡与 `phases/index.md` 的其它行（本卡只追加自己那一行）；
  历史材料与 `quality/reviews/` 既有原件。

| 文件与锚 | 前写者 | 本卡修改（只加/改文字，按表内次序） | 失败归属 |
| --- | --- | --- | --- |
| `skills/material-writing/SKILL.md`（102 行） | P6 写过「写完自检」十条；P3 加指针 | T001 在「写完自检」后加「产物落点」规则与「唯一自核来源」一句 | 规则语义回本卡写主 |
| `skills/phase-maker/SKILL.md`（248 行） | P3、P7 各写过 | T002 导读去编号并改指向、自核五条改指针；`#八步` 8 项与锚不动 | 冻结锚与测试冲突回 P7 写主 |
| `skills/spec-maker/SKILL.md`（168 行） | P3、P10 | T002 七个 `产物：` 行各补落点 | 落点不合命名规则回 run-phase owner |
| `skills/task-maker/SKILL.md` | P3、P9 | T002 补自核指针与产物落点 | 缺前写者字节回 P9 写主 |
| `skills/decision-maker/templates/package-context.md` | P3（`:21` 那句） | T002 把 `seven_steps_ref` 的描述改指 `#八步` | 指向错回 decision-maker owner |
| `skills/spec-task/SKILL.md`（172 行） | P3、P9 | T003 定为字段名唯一家，两处异写统一到一个名字 | 判据语义变化回本卡写主 |
| `skills/spec-task/templates/task-template.md`（97 行） | P3 | T003 `## 前置依赖` 标题改成唯一名并只引 `spec-task` | 同上 |
| `skills/spec-prd/templates/prd-template.md`（276 行） | P3、P9 | T003 空卡模板与三份样例各补证据落点（共 ≥5 处） | 与 `ORACLE-PRD-MODEL` 冲突回本卡写主 |
| `skills/spec-plan/templates/phase-template.md`（1649 行） | P7、P8、P9、P14、P20 五段 | T004 承接表加第 6 列「由哪一步产生」与填法 | 写序未定回 lead |
| `skills/spec-plan/SKILL.md` | P7、P9、P14 | T004 在「阶段卡八块骨架」第三、七节写清第 6 列判法与「填不出＝没有承接」 | 与 P22 同路径冲突时本卡先写 |

**写序**：`phase-maker`／`spec-maker`／`task-maker` 三份技能由本卡**同一写者串行写**（T002 一张卡内）；
`phase-template.md` 五段前写者之后，本卡只追加列与列判法（T004），**P22 在本卡之后写同一份模板的验收节**，
P22 开工前必须重读本卡当前字节；`spec-task` 与两份模板同属一个写者（T003），不与 T004 并行改同一文件。

- **读集**：上表十个路径的当前字节、`skills/run-phase/SKILL.md:138-140`、
  `skills/decision-maker/templates/package-context.md:21`、`tools/cli/check-stage-steps.mjs:1570`、
  `tests/contract/phase-author-first-card.test.mjs:214`、`spec.md#需求到阶段追踪`、`phases/index.md#execution-index`。
- **定序写主**：同一路径同一时间只有一个写者；`phase-template.md` 本卡先写、P22 后读；
  共享路径冲突回 lead 定写序，不建第二套协调账本。
- **接口符号清单**：`#八步`（锚）、`SEVEN_STEPS_MISSING`、`seven_steps_ref`、
  `## 前置依赖`（模板标题）、`证据落点`（判据词）、`需求承接表`（5 列→6 列），全部只读核对。
- **合并责任**：同一文件的多次改文由本卡唯一写者按 T001→T002→T003→T004 次序串行写；
  冲突回最先写该路径的前写者。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 这份改文怎样被下游真用一次？

改完之后第一次真用的人不是 reviewer，是**下一个写卡作者**：
他打开 `phase-maker` 按唯一方法写一张卡，打开 `spec-maker` 按产物落点逐条存，
拿 `prd-template` 抄一张 PRD 卡的六字段。三件事任一走不通，本卡就没交付。
这条写法与 `skills/spec-plan/SKILL.md` 的「验收 = 一次真实使用回放」同源，
本节只定本卡的三个真实使用时刻，不复述那份判据。

## 每张任务卡怎么写？

本 Phase 按「一处权威」的对象切成四个任务：自核与产物落点一处、三支技能正文一处、
字段名一处、承接表产生步骤一列。
四个任务都只交「要改什么、改到什么程度」，不改任何门与读器。
任务编号本 Phase 内从 T001 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。
**顺序**：T001 → T002 →（T003 与 T004 可并行，但 T004 要重读 T002 落下的步骤名）。

### 任务 1：把「外加的自核」与「产物落点」收进 `material-writing` 一处

为什么做：三支技能对自核有三种说法，`material-writing` 已有十条却没人被要求照它核；
而「每一步的产物落在哪」这件事全仓没有任何规则，7 个产物行全是名字。
谁在什么时候用：`p21-writing-author`，要改三支技能之前，先把它们要指向的那一处写成真的。
真实输入：`skills/material-writing/SKILL.md:74-90` 的十条原文、
`skills/run-phase/SKILL.md:138`／`:140` 的证据命名规则、`skills/phase-maker/SKILL.md:90` 的原件落点。
交付什么，三件：① 「写完自检」节后加「产物落点」规则：每一步的 `产物：` 行必须带一个可按
`run-phase` 命名规则解析的落点；占位符只许用已登记的那几个（`<阶段>`、`<日期>`、`<单元>`、
`<P编号>`、`<AC-id>`、`<任务编号>`），其它占位符按没写算；
② 一句「写不出落点的步骤不产实物，应合并或删除，不硬编名字」；
③ 一句「三支写卡技能只留指针与一条『不过长什么样』，不复制自核正文」。
失败信号：只写「要有落点」不写占位符判法；或把落点规则写成新的必须字段（变成新 schema）；
或把十条自核正文再抄一份到别处。
不做什么：不改十条自核的内容；不新增门、目录树或字段；不替 P22 改读器措辞。
前置：无。
怎么做：先读十条与 `run-phase` 的命名规则，把可解析的落点形态抄准（含 `<phase>` 写成
阶段名与 P 编号这一条），再写规则，最后写「唯一自核来源」一句。规则只用一句话说明白，不铺术语。
怎么验收：验收 2；独立读者拿十条逐条问「这条有没有门」。
证据：`material-writing` 改造前后两份完整字节与独立读者回读原件。
下游（含何时停）：T002 把三支技能指向这里；十条读不出可解析形态时停 T001，回 `run-phase` owner。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：`CARD-WP13`；N-018、N-019；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
  为什么这条能解决：自核正文已在仓内一处，缺的是「没有规则要求产物带落点」；
  把这条规则写在唯一家，三支技能才能只留指针。
- **输入**：`skills/material-writing/SKILL.md:74-90`、`skills/run-phase/SKILL.md:138`、`:140`、
  `skills/phase-maker/SKILL.md:90`。consumer 是 T002 与后续所有写卡作者；缺件回 P6 写主。
- **文件 / 符号**：`skills/material-writing/SKILL.md`；符号为节标题 `## 写完自检` 与其后的新增小节。
- **动作**：只加「产物落点」规则与「唯一自核来源」一句，不改十条正文、不加字段。
- **使用场景**：`p21-writing-author`｜要改三支写卡技能之前｜`skills/material-writing/SKILL.md`
  与 `skills/run-phase/SKILL.md` 的当前字节｜该文件出现「产物落点」规则且写明占位符判法与「写不出就合并」｜
  不做什么：不改十条、不加新门或新字段。
- **输出 / 失败**：规则、占位符判法、合并句、唯一来源句四件齐；
  只写「要有落点」、写成新必填字段、或再抄一份自核，均判失败。
- **边界 / 禁止改动**：十条自核正文、`skills/run-phase/` 全文件、`runtime/`、`tools/`、
  `tests/`、`spec.md`、`specs/Principles/` 一律只读。
- **依赖**：无
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是规则可读与占位符判法可判；纯文档，命令作辅助。
- **场景 / 夹具或服务**：正例是改造后 `material-writing` 真实字节；
  负例是同进程 scratch 副本删掉「写不出就合并」一句、或把占位符判法删掉，独立读者应判规则不可用。
  清理只回收本作业 scratch，不覆盖正式源。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/material-writing/SKILL.md','utf8'); assert.ok(/产物落点/.test(t),'ORACLE-SELFCHECK-ONE-HOME 缺产物落点规则'); assert.ok(/占位符/.test(t),'ORACLE-SELFCHECK-ONE-HOME 缺占位符判法'); assert.ok(/合并|删除/.test(t),'ORACLE-SELFCHECK-ONE-HOME 缺「写不出落点就合并」');"` # 反例：删掉任一句 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：该文件「产物」只出现 2 次（`:68`、`:70`），两处都不是规则，
  「产物落点」命中 0，故本命令当前**必然 RED**，三条断言各自独立可红。
- **RED 目标失败**：ORACLE-SELFCHECK-ONE-HOME；缺任一句时断言必须失败；
  文件不可读属环境失败，不算目标 RED。
- **GREEN 判定器**：ORACLE-SELFCHECK-ONE-HOME；三句都在，且规则能回答
  「占位符怎么写算写了」「写不出落点时怎么办」；命令只证字面在场，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-1/`
  下的 `material-writing-before.md`、`material-writing-after.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判三句话在场，不证明作者会照它写落点，也不证明落点内容对。
- **停止 / 恢复**：`run-phase` 的命名规则读不出可解析形态时停本卡，回 `run-phase` owner；其它面继续。
- **完成**：前置（不作完成条件）：两份当前字节可读。
  完成条件（只写效果）：独立读者能按这一节说出「产物行要写成什么样」与「写不出时怎么办」；说不出即未完成。

### 任务 2：三支技能各只剩一份步骤、一处自核指针、每条产物带落点

为什么做：`phase-maker` 两套步骤并存、自核五条自成一份；`spec-maker` 七个产物全是名字；
`task-maker` 连指路都没有。三支是同一件事的三个入口，必须同批改，否则改一支等于没改。
谁在什么时候用：`p21-writing-author`，T001 落下同一份规则之后，改三支技能那一刻。
真实输入：`skills/phase-maker/SKILL.md:38-50`／`:88-91`／`:93-127`、
`skills/spec-maker/SKILL.md:50-127`、`skills/task-maker/SKILL.md` 全文、
`skills/decision-maker/templates/package-context.md:21`。
交付什么，五件：① `phase-maker` 的导读去编号，改成一句「方法只有一份，见 `#八步`」，
`#八步` 的 8 项与锚 `八步` 一字不动；`:88-91` 的四项保留并写明它讲派发与落点、不是步骤；
② 同文件自核五条改成指针（指 `material-writing` 的「写完自检」）＋一条「不过长什么样」；
③ `spec-maker` 七个 `产物：` 行各补一个落点（按 T001 的命名规则）；
④ `task-maker` 补同一条自核指针与产物落点；
⑤ `package-context.md:21` 把 `seven_steps_ref` 的描述改指 `#八步`，并写明「指向该方法自己的编号步骤节，至少七步」。
失败信号：只删七步不补指向（下次派发 `SEVEN_STEPS_MISSING` 当场拒）；删了 `#八步` 或改它的 8 项；
把自核正文复制到指针位置；某个产物行写成 `<...>` 未登记占位符。
不做什么：不改 `#八步` 8 项的内容与顺序；不改 `task-maker` 的任务拆法判据；
不改 `check-stage-steps.mjs:1570` 的锚声明与 `tests/contract/phase-author-first-card.test.mjs:214` 的断言。
前置：T001 交回「产物落点」规则。
怎么做：先改 `phase-maker`（导读→指向、自核→指针），当场跑一次派发探针确认 `seven_steps_ref`
指到 `#八步` 时能读到 8 步；再改 `spec-maker` 七行；最后改 `task-maker` 与 `package-context.md`。
七行的落点按 `phase-maker:90`／`run-phase:138` 已登记的形态写，不为不产实物的步骤编名字。
怎么验收：验收 1；陌生人只读一支技能说出唯一方法并打开产物落点。
证据：三份技能改造前后完整字节、一次派发探针输出与独立读者回读原件。
下游（含何时停）：T004 用本任务落下的步骤名填承接表；锚冲突时停本任务，回 P7 写主。

**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：`CARD-WP13`；N-017、N-018、N-019；FR-ROUTE-017、FR-ROUTE-020、FR-ROUTE-023；AC-ROUTE-007。
  为什么这条能解决：读者不必再裁决听哪一套——文件里只剩一份方法；产物名变成可打开的落点。
- **输入**：三份技能当前字节、`skills/decision-maker/templates/package-context.md:21`、
  `skills/decision-maker/scripts/dispatch.mjs:474-479`、T001 交回的规则。
  consumer 是 T004 与后续所有写卡作者；缺件回 P7／P9／P10 写主。
- **文件 / 符号**：文件是 `skills/phase-maker/SKILL.md`、`skills/spec-maker/SKILL.md`、
  `skills/task-maker/SKILL.md`、`skills/decision-maker/templates/package-context.md`；
  符号为 `## 流程：从上下文到可回读的产出`、`## 八步`、`### 交付前自核`、七个 `产物：` 行、`seven_steps_ref`。
- **动作**：导读去编号并改指向；自核五条改指针；七个产物行补落点；`task-maker` 补指针与落点；
  `package-context.md` 改 `seven_steps_ref` 的描述。`#八步` 与冻结锚不动。
- **使用场景**：`p21-writing-author`｜T001 交回规则之后｜`skills/phase-maker/SKILL.md` 与
  `skills/spec-maker/SKILL.md` 的当前字节｜导读里 0 条带编号步骤、`#八步` 仍 8 条、
  七个产物行各带落点、`task-maker` 有自核指针｜不做什么：不改 8 项内容、不改任务拆法判据、不改冻结锚。
- **输出 / 失败**：五件齐；只删七步不补指向、删或改 8 项、复制自核正文、未登记占位符，均判失败。
- **边界 / 禁止改动**：`#八步` 的 8 项与锚 `八步`、`tools/cli/check-stage-steps.mjs:1570`、
  `tests/contract/phase-author-first-card.test.mjs`、`runtime/`、`tools/`、`tests/`、
  `spec.md`、既有 20 张卡一律只读。
- **依赖**：T001
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是步骤唯一、指针可达、产物落点可解析、派发不被打断。
- **场景 / 夹具或服务**：正例是改造后三份技能真实字节与一次派发探针输出；
  负例是同进程 scratch 副本把导读改回编号、删掉任一产物落点、把 `seven_steps_ref` 指回已改写的导读节，
  三种应分别让三条断言红。清理只回收本作业 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const BT=String.fromCharCode(96); const p=readFileSync('skills/phase-maker/SKILL.md','utf8'); const flow=p.split(/^## 流程：从上下文到可回读的产出/m)[1].split(/^## /m)[0]??''; assert.equal((flow.match(/^[0-9]+\. \*\*/gm)??[]).length,0,'ORACLE-ONE-WRITING-METHOD 导读里仍有带编号步骤'); const eight=p.split(/^## 八步/m)[1].split(/^## /m)[0]??''; assert.equal((eight.match(/^[0-9]+\. \*\*/gm)??[]).length,8,'ORACLE-ONE-WRITING-METHOD 八步不是 8 条'); const s=readFileSync('skills/spec-maker/SKILL.md','utf8'); const rows=s.split(/\r?\n/).filter(l=>/^- \*\*产物\*\*：/.test(l)); assert.equal(rows.length,7,'ORACLE-ONE-WRITING-METHOD 产出行不是 7 条'); rows.forEach((l,i)=>assert.ok(l.includes(BT)&&l.includes('/'),'ORACLE-ONE-WRITING-METHOD 第'+(i+1)+'个产出行没有可打开的落点')); const k=readFileSync('skills/task-maker/SKILL.md','utf8'); assert.match(k,/material-writing[^\n]*写完自检|写完自检[^\n]*material-writing/,'ORACLE-ONE-WRITING-METHOD task-maker 仍无自核指针');"` # 反例：把导读改回编号、删任一产物落点、删 task-maker 指针 → 各自必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：导读节内带编号项 7 条、`#八步` 8 条、
  `spec-maker` 7 个产物行带反引号路径 0 条、`task-maker` 无 `material-writing` 指针——
  四条断言里三条当前必红，故本命令当前**必然 RED**。
- **RED 目标失败**：ORACLE-ONE-WRITING-METHOD；导读仍有编号、八步不是 8 条、
  产出行缺落点、`task-maker` 缺指针，四者任一成立必须失败；文件不可读属环境失败。
- **GREEN 判定器**：ORACLE-ONE-WRITING-METHOD；四条断言全过，且派发探针在
  `seven_steps_ref` 指 `#八步` 时读到 8 步；命令只证字面与条数，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-2/`
  下的 `three-skills-before.md`、`three-skills-after.md`、`dispatch-probe.output` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判条数与字面，不证明读者真能按新方法写卡，也不证明落点里真有那个对象。
- **停止 / 恢复**：`#八步` 的冻结断言与改文冲突时停本任务，回 P7 写主；
  `seven_steps_ref` 改指后派发被拒时停该面，先修指向再继续。
- **完成**：前置（不作完成条件）：三份技能与 `package-context.md` 当前字节可读。
  完成条件（只写效果）：陌生人只读 `phase-maker` 能说出「方法是哪一份」并指出 `#八步`；
  打开 `spec-maker` 能逐条打开七个落点；`task-maker` 能找到同一份自核；说不出即未完成。

### 任务 3：字段名只在 `spec-task` 定义一次，两份模板只引

为什么做：同一个字段有三种写法，三份文件由不同的人维护，谁都不觉得自己错；
而照样例抄的人抄出来的是另一种写法，过不了判据。这条病不是笔误，是「样例与判据不同源」。
谁在什么时候用：`p21-template-copyist`，T002 改完技能、要判「照抄能不能过」那一刻。
真实输入：`skills/spec-task/SKILL.md:44`／`:55`／`:63`／`:115` 的三种写法、
`skills/spec-task/templates/task-template.md:40` 的标题、
`skills/spec-prd/templates/prd-template.md:123-230` 的空卡模板与三份样例。
交付什么，四件：① `spec-task` 里把「前置供件与前置／依赖是同一物」写成唯一名，
其余两处写法统一到它；② `task-template` 的 `## 前置依赖` 标题改成唯一名，正文只引 `spec-task`；
③ `prd-template` 的空卡模板与三份样例各补证据落点，合计 ≥5 处，与 `spec-task` 的 5 处判据同源；
④ 一张「跨落点对齐表」：哪个字段、在哪一处定义、哪几处只引（这是要 N-021 逐字要的对齐表）。
失败信号：只改标题不改正文引用；把两个名字合并成一个却丢了实义区分（若确有意区分，须各给定义）；
`prd-template` 补证据落点时写进真实命令或 `文件:行号`（`ORACLE-PRD-MODEL` 会红）。
不做什么：不改 `spec-task` 六字段的判据内容与顺序；不改 `prd-template` 的 7 节结构与三份样例名字；
不给 PRD 卡加「证据字段」（`prd-card-shape` 明禁）。
前置：T002 交回三支技能（字段名会出现在 `产物：` 行里）。
怎么做：先读五处判据与两份模板，确定唯一名与「有意区分则各给定义」的取舍；
再改 `spec-task`（定义处）→ `task-template`（引用处）→ `prd-template`（补齐处）；
最后跑 `npx vitest run tests/contract/prd-card-shape.test.mjs` 核 `ORACLE-PRD-MODEL`。
**已知基线红**：该测试当前就有一条与本次无关的红（`skills/spec-prd/SKILL.md` 缺逐字「不写证据清单」），
本任务不修它、也不假装它绿；修它的 owner 是 `spec-prd` 写主。本任务只保证不新增红。
怎么验收：验收 3；照 `prd-template` 抄一张卡，过 `spec-task` 判据。
证据：三份文件改造前后字节、照抄样例一份与 `prd-card-shape` 实跑输出。
下游（含何时停）：后续写 PRD 卡的人按对齐表取唯一名；`ORACLE-PRD-MODEL` 新增红时停本任务。

**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：`CARD-WP13`；N-021；FR-ROUTE-017、FR-ROUTE-023；AC-ROUTE-007。
  为什么这条能解决：改一个字段名只改一处，其余处自动跟着对；照抄的人抄出来就合规。
- **输入**：`skills/spec-task/SKILL.md:44`、`:55`、`:63`、`:89`、`:90`、`:94`、`:115`、`:119`、`:145`、
  `skills/spec-task/templates/task-template.md:40`、`skills/spec-prd/templates/prd-template.md:123-230`。
  consumer 是写 PRD 卡与任务卡的人；缺件回 P3／P9 写主。
- **文件 / 符号**：`skills/spec-task/SKILL.md`、`skills/spec-task/templates/task-template.md`、
  `skills/spec-prd/templates/prd-template.md`；符号为六字段名、`## 前置依赖`、`证据落点`。
- **动作**：统一字段名到 `spec-task`、`task-template` 只引、`prd-template` 补齐五处证据落点、写跨落点对齐表。
- **使用场景**：`p21-template-copyist`｜T002 改完三支技能之后｜`skills/spec-task/SKILL.md` 与
  `skills/spec-prd/templates/prd-template.md` 的当前字节｜照模板抄出来的一张卡能过 `spec-task` 判据，
  `ORACLE-PRD-MODEL` 不新增红｜不做什么：不改六字段判据内容、不加证据字段、不修既有基线红。
- **输出 / 失败**：四件齐；只改标题不改引用、丢实义区分、PRD 模板写进命令或行号，均判失败。
- **边界 / 禁止改动**：`skills/spec-prd/SKILL.md`（`ORACLE-PRD-MODEL` 的 skill 面）、
  `tests/contract/prd-card-shape.test.mjs`、`spec.md`、`runtime/`、`tools/`、既有 20 张卡只读。
- **依赖**：T002
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；面是字段名同源、照抄可过、模板不新增红。
- **场景 / 夹具或服务**：正例是改造后三份文件与照抄样例；
  负例是同进程 scratch 副本把标题改回第二种写法、删 `prd-template` 任一处证据落点、
  在样例里写进 `node` 命令，三种应分别红。清理只回收本作业 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const tpl=readFileSync('skills/spec-task/templates/task-template.md','utf8'); assert.equal((tpl.match(/^## 前置依赖$/gm)??[]).length,0,'ORACLE-FIELD-NAME-ONE-HOME task-template 仍用第二个名字'); assert.match(tpl,/前置／依赖/,'ORACLE-FIELD-NAME-ONE-HOME task-template 未指向唯一名'); const prd=readFileSync('skills/spec-prd/templates/prd-template.md','utf8'); assert.ok((prd.match(/证据落点/g)??[]).length>=5,'ORACLE-FIELD-NAME-ONE-HOME prd-template 证据落点不足 5 处'); const st=readFileSync('skills/spec-task/SKILL.md','utf8'); assert.ok((st.match(/证据落点/g)??[]).length>=5,'ORACLE-FIELD-NAME-ONE-HOME spec-task 判据少于 5 处');"` # 反例：把标题改回「前置依赖」、删 prd-template 任一处证据落点 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：`task-template` 有 1 处 `## 前置依赖`、`prd-template` 证据落点 0 处、
  `spec-task` 5 处，故本命令当前**必然 RED**，前两条断言各自可红。
- **RED 目标失败**：ORACLE-FIELD-NAME-ONE-HOME；标题仍是第二名字或 PRD 证据落点不足 5 处必须失败。
- **GREEN 判定器**：ORACLE-FIELD-NAME-ONE-HOME；四条断言全过，
  且照抄样例能过 `spec-task` 判据、`ORACLE-PRD-MODEL` 不新增红；命令只证字面，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-3/`
  下的 `three-templates-before.md`、`three-templates-after.md`、`copy-sample.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判同源与条数，不证明两个名字是否本该区分，也不证明 PRD 卡写得对。
- **停止 / 恢复**：`ORACLE-PRD-MODEL` 出现与本次相关的新红时停本任务，先修样例再继续；
  既有基线红不归本任务，如实记 `incomplete` 与 owner。
- **完成**：前置（不作完成条件）：三份文件当前字节可读、`prd-card-shape` 基线红已记录。
  完成条件（只写效果）：拿 `prd-template` 照抄一张卡，能过 `spec-task` 的判据；
  跨落点对齐表能答「这个字段在哪定义、哪几处只引」；答不出即未完成。

### 任务 4：承接表加「由哪一步产生」一列，填不出就算没有承接

为什么做：承接表能证明「这条需求被承诺了」，不能证明「它被产生了」；
P7 的 N-013 就是活例：承接了、全卡 4 处提到、7 张任务卡没有一步产生它。
谁在什么时候用：`p21-producer-reader`，要判「这条需求有没有落点」那一刻。
真实输入：`skills/spec-plan/templates/phase-template.md:222-232` 的五列、
`skills/spec-plan/SKILL.md:104-116` 的第 5 列判法、T002 交回的步骤与任务名。
交付什么，三件：① 承接表加第 6 列「由哪一步产生」；
② `spec-plan` 的「阶段卡八块骨架」里写清这一列的判法：填任务号加该任务里产生用户结果的那一步；
效果型需求（如提速）写成「指到哪几步共同产生 ＋ 给一个读得出来的读数」；
填不出的需求当场判「没有承接」，不许写「见实施阶段」这类空指；
③ 写清这一列**为什么放在同一张表里**：N-028 的原话是「承接表之外另写」，
另立第二张表会造出第二个承诺表（违反单一权威）；放在同一张表里但按「指得到真实步骤」判，
与要求要的「指得出」一致。
失败信号：只加列不给判法；判法只写「填产生步骤」；把效果型需求硬塞给单一步骤且不给读数。
不做什么：不改前五列的语义与顺序；不改 `phase-template` 其它节与机器标记字节；
不重渲染既有 20 张卡（它们按旧五列读，仍合法）。
前置：T002 交回步骤与任务名。
怎么做：先在 `phase-template` 加列（与 `spec-plan` 第 6 列描述同批），再在 `spec-plan` 写判法，
最后用本卡自己的承接表试填一遍：五条需求逐条指到 T001–T004，指不出的当场改任务或承认不承接。
怎么验收：验收 4；读承接表能逐条指到产生它的步骤。
证据：模板与 `spec-plan` 改造前后字节、本卡承接表试填件、独立读者回读原件。
下游（含何时停）：P22 的承接表也用这一列；`phase-template` 写序未定时停本任务，等 lead。

**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：`CARD-WP13`；N-028；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
  为什么这条能解决：承接从「承诺」变成「能指到产生它的那一步」，指不出就当场暴露。
- **输入**：`skills/spec-plan/templates/phase-template.md:222-232`、`skills/spec-plan/SKILL.md:104-116`、
  T002 交回的步骤与任务名、本卡承接表。consumer 是 P22 与后续所有写卡作者；缺件回 P7 写主。
- **文件 / 符号**：`skills/spec-plan/templates/phase-template.md`（需求承接表表头）、
  `skills/spec-plan/SKILL.md`（阶段卡八块骨架第三、七节）；符号为 `需求承接表` 与「由哪一步产生」。
- **动作**：加第 6 列、写列判法、写明为什么不另立第二张表；不改前五列与其它节。
- **使用场景**：`p21-producer-reader`｜T002 交回步骤之后｜`skills/spec-plan/templates/phase-template.md`
  与 `skills/spec-plan/SKILL.md` 的当前字节｜承接表 6 列且每行能指到真实任务号与那一步｜
  不做什么：不改前五列、不对既有卡重渲染、不另立第二张表。
- **输出 / 失败**：列、判法、效果型写法、为什么不另立表四件齐；
  只加列不给判法、判法写成「填产生步骤」、效果型硬塞单一步骤，均判失败。
- **边界 / 禁止改动**：`phase-template` 其它节与机器标记字节、既有 20 张卡、
  `spec.md`、`runtime/`、`tools/`、`tests/` 一律只读。
- **依赖**：T002
- **测试层级 / 技能**：主系统 `testing-system-blueprint`；面是列可读、判法可判、效果型有写法；纯文档。
- **场景 / 夹具或服务**：正例是改造后模板与 `spec-plan` 真实字节加本卡试填；
  负例是同进程 scratch 副本把某行填成「见实施阶段」，独立读者应判该需求没有承接。清理只回收 scratch。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/spec-plan/templates/phase-template.md','utf8'); const head=(t.match(/^\| 需求编号 \|.*$/m)??[''])[0]; assert.match(head,/由哪一步产生/,'ORACLE-STEP-PRODUCER-COLUMN 承接表没有第 6 列'); assert.equal(head.split('|').filter(c=>c.trim()).length,6,'ORACLE-STEP-PRODUCER-COLUMN 承接表不是 6 列'); const s=readFileSync('skills/spec-plan/SKILL.md','utf8'); assert.match(s,/填不出[^\n]*没有承接|填不出[^\n]*不承接/,'ORACLE-STEP-PRODUCER-COLUMN spec-plan 没写「填不出＝没有承接」');"` # 反例：删第 6 列或删「填不出＝没有承接」→ 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-03）**：表头 5 列、无「由哪一步产生」，`spec-plan` 无「填不出…没有承接」句，
  故本命令当前**必然 RED**，三条断言各自可红。
- **RED 目标失败**：ORACLE-STEP-PRODUCER-COLUMN；缺列、列数不是 6、缺「填不出＝没有承接」必须失败。
- **GREEN 判定器**：ORACLE-STEP-PRODUCER-COLUMN；三条全过，且本卡试填能逐条指到任务号与那一步；
  命令只证表头，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-4/`
  下的 `template-before.md`、`template-after.md`、`specplan-after.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判列与判法在场，不证明每条需求都被正确归到那一步。
- **停止 / 恢复**：`phase-template` 写序未获 lead 确认时停本任务并记 `incomplete`，owner=lead；
  其余三任务继续。
- **完成**：前置（不作完成条件）：模板与 `spec-plan` 当前字节可读。
  完成条件（只写效果）：读者拿一张真实卡的承接表，能逐条指到产生它的任务号与那一步，
  指不出的当场能判「没有承接」；指不出即未完成。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：改完之后，一个没参与写卡与实施的人，拿改完的技能与模板真用一遍，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
四次回放各出各的原件：步骤与产物面一次、自核面一次、照抄合规面一次、承接产生面一次，互不代替。
证据文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交三份技能的新字节加一句「已收拢」、只给目录、没打开任何产物落点、
没照模板抄过一张卡、没试填过承接表。即使命令退 0、条数都对，仍判对应回放没发生。

### 验收 1：步骤唯一且每一步的产物当场能打开

- **怎么验**：`p21-method-reader` 没写本卡、没参与改造。
  改造落盘后，只拿 `skills/phase-maker/SKILL.md`、`skills/spec-maker/SKILL.md`、
  `skills/task-maker/SKILL.md` 三份当前字节，做三件动作：
  ① 只读 `phase-maker`，说出「方法是哪一份」并指出它的编号节；
  ② 打开 `spec-maker` 的 7 个 `产物：` 行，逐个按落点打开，报告打开到的是同一对象还是打不开；
  ③ 读 `task-maker`，指出自核从哪一处取。
- **测试数据从哪来**：改造后三份技能真实字节；7 个落点按 `skills/run-phase/SKILL.md:138`
  的命名规则解析到具体位置；打开动作的命令与输出存 `open-paths.output`。
- **怎样算通过**：三件动作各有具体答案——只有一份步骤方法、7 个落点里每个都能解析到同一对象本条判据的读数与原件取 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-1/`。
  （解析不到的，说明该步不产实物，应合并；记 `incomplete` 与 owner，不硬编名字）；
  `task-maker` 能指到 `material-writing` 的同一节。下游 `p21-writing-author` 拿这份结论开工改文并真写了一张卡。
  任一件说不出，本条不通过。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-1/`
  下 `three-skills-after.md`、`open-paths.output`、`readback.md`。
- **谁判**：`p21-method-reader`，未参与写卡与改造的独立读者。
- **什么条件停手**：某个落点解析不到时停该步，判该步不产实物并交回写主决定合并；
  不新增落点名字硬凑。`#八步` 与冻结断言冲突时停该面，回 P7 写主。
- **证明哪几条需求**：N-017、N-019；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
- **这条判不了什么**：判不了三支技能是否还藏着别的步骤说法（那是审查的事），也判不了产物内容对不对。

### 验收 2：自核躲不掉，且碎项有具名去向

- **怎么验**：`p21-selfcheck-reader` 没写本卡、没参与改造与验收 1。
  他只拿 `skills/material-writing/SKILL.md` 的「写完自检」十条与三支技能的指针行，做三件动作：
  ① 逐条问「这一条有没有机器门」；有门的指到门与命令，实跑一次看它真按预期红或绿；
  ② 没有门的，写「只能人读」并点明谁读（判者角色 id），不许写「已有门」；
  ③ 在自有副本里删掉 `material-writing` 的那十条正文，看三支技能是否当场失去自核来源
  （失去 = 指针指向不存在；没失去 = 还有第二份自核）。
- **测试数据从哪来**：改造后的十条与三份技能指针行；实跑的门取 `validatePostPhaseContract`
  与 `check-phase-acceptance`；删除实验只在同进程 scratch 副本做。
- **怎样算通过**：十条每条都有一句去向（门或人读），且被指的门真跑一次按预期红/绿；本条判据的读数与原件取 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-2/`。
  删掉十条正文后三支技能都指空（说明没有第二份自核）；下游作者据此知道「核什么、谁判」。
  任一条被写成「已有门」而门不存在，本条不通过。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-2/`
  下 `selfcheck-map.md`、`gate-runs.output`、`pointer-removal.output`、`readback.md`。
- **谁判**：`p21-selfcheck-reader`，未参与写卡、改造与验收 1 的独立读者。
- **什么条件停手**：某一条既没有门也说不清谁读时停该条，回本卡写主补去向；
  「躲不掉」只对真有的门成立——没有门的那几条只能人读，须如实这么写，不许含糊。
- **证明哪几条需求**：N-018；FR-ROUTE-023；AC-ROUTE-007。
- **这条判不了什么**：判不了作者核得对不对（那是审查）；也判不了「人读」那条真的有人读。

### 验收 3：照模板抄出来的卡能过判据

- **怎么验**：`p21-template-copyist` 没写本卡、没参与改造与验收 1、2。
  拿 `skills/spec-prd/templates/prd-template.md` 的空卡模板，不看他人的注解，照抄填一张 PRD 卡的任务段，
  交 `skills/spec-task/SKILL.md` 的六字段与四行验收判据核一遍；另跑一次
  `npx vitest run tests/contract/prd-card-shape.test.mjs` 读 `ORACLE-PRD-MODEL`。
- **测试数据从哪来**：改造后的 `prd-template` 与 `spec-task`；照抄件为本次真实产物；测试为既有文件。
- **怎样算通过**：照抄件字段名与判据同源、能过六字段与四行验收；`ORACLE-PRD-MODEL` 不新增红本条判据的读数与原件取 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-3/`。
  （既有那条基线红如实记 `incomplete` 与 owner，不算本卡通过也不算本卡失败）；
  下游写 PRD 卡的人拿这张照抄件直接改用。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-3/`
  下 `copy-sample.md`、`prd-card-shape.output`、`readback.md`。
- **谁判**：`p21-template-copyist`，未参与写卡、改造与验收 1、2 的独立读者。
- **什么条件停手**：`ORACLE-PRD-MODEL` 新增红时停本面，先修样例；基线红不归本卡，如实记录。
- **证明哪几条需求**：N-021；FR-ROUTE-017；AC-ROUTE-007。
- **这条判不了什么**：判不了两个名字是否本该区分；若确实有意区分，须各给定义而不是合并。

### 验收 4：承接表能指到产生它的步骤

- **怎么验**：`p21-producer-reader` 没写本卡、没参与改造与验收 1、2、3。
  只拿改造后的 `skills/spec-plan/templates/phase-template.md` 承接表与本卡自己的承接表，
  逐条需求追「由哪一步产生」这一列，再抽一条效果型需求，看它是否写成「指到哪几步 ＋ 读数」。
- **测试数据从哪来**：改造后的模板与 `spec-plan` 正文；本卡承接表是本次第一份试填件。
- **怎样算通过**：五条需求逐条能指到真任务号与该任务里产生用户结果的那一步；本条判据的读数与原件取 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-4/`。
  抽到的效果型需求写成「哪几步共同产生 ＋ 读数」；把任一行改成「见实施阶段」后，
  读者能当场判「这条没有承接」。下游下一个写卡作者按这一列填自己的卡。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-007/doc-4/`
  下 `template-after.md`、`intake-trial.md`、`readback.md`。
- **谁判**：`p21-producer-reader`，未参与写卡、改造与验收 1、2、3 的独立读者。
- **什么条件停手**：某条需求指不到任何一步时停该条：补步骤或承认不承接，二者择一，
  不许写空指过关。
- **证明哪几条需求**：N-028；FR-ROUTE-020；AC-ROUTE-007。
- **这条判不了什么**：判不了那一步做得好不好，只判指得到指不到；也判不了跨 Phase 的效果型需求。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其它 Phase 落卡并行；
  实施期 T001 先落，T002 串行改三支技能，T003 与 T004 可并行但同路径只有一个写者；
  `phase-template.md` 本卡先写、P22 后读。
- **超过预算写理由**：真实变更需要重开一轮时，由 lead 按内核 R1 判并写理由与原 owner。
- **审查轮次**：按 Phase 派一次，不按任务各派；修复回原实施会话。
- **七步流程指针**：`skills/phase-maker/SKILL.md#八步`
  ——本卡交回后 `seven_steps_ref` 指向这里；它现读 8 条编号项，满足
  `skills/decision-maker/scripts/dispatch.mjs:474-479` 的「至少七步」判据。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **成本读数（人读估算，不作硬门）**：`acceptance_cost_total=45 active_min`；
  `phase_budget={soft_min:420,hard_min:780,source:estimate}`。
  自核与产物落点规则 40—70；三支技能串行改文 120—220；字段名与两份模板 110—200；
  承接表加列与试填 60—110；四次独立判读各 20，合计 80。
  下沿 40+120+110+60+80=410，上沿 70+220+200+110+80=680；取整后给 420—780 的窗口。
  真实 stage 成本由 root 在 stage 结束采同一窗口一次；本估算不能推实耗。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index` 的 P21 行。
  本卡落盘同批改索引，故不写 `sha256` 摘要；摘要必定过期，写了只作旧快照。
  该行列十个路径：`skills/material-writing/SKILL.md`、`skills/phase-maker/SKILL.md`、
  `skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、
  `skills/decision-maker/templates/package-context.md`、`skills/spec-task/SKILL.md`、
  `skills/spec-task/templates/task-template.md`、`skills/spec-prd/templates/prd-template.md`、
  `skills/spec-plan/templates/phase-template.md`、`skills/spec-plan/SKILL.md`。
  **`runtime/`、`tools/`、`tests/` 不在写入集：本卡不改门、读器和测试一个字节（那是 P22）。**
  **`specs/Principles/` 与 `spec.md` 不在写入集：只读。**
- **依赖**：`P7、P9、P10`——P7 先交 `skills/phase-maker/SKILL.md` 与 `phase-template.md` 当前字节，
  P9 先交 `skills/task-maker/SKILL.md` 与 `skills/spec-plan/SKILL.md`，
  P10 先交 `skills/spec-maker/SKILL.md`；三者交回前本卡不开工。
- **消费者**：P22 作者、后续所有写卡作者与独立审查者
- **gate_cmd**：`node ../../tools/cli/run-checks.mjs --material-root "$PWD"`
  （cwd 是材料根 `specs/delivery-quality-routing-cost-20261130`；本卡落盘后另跑一次逐卡读回，
  命令见「这一 Phase 怎么验收？」四条验收各自的证据）
- **oracle**：ORACLE-ONE-WRITING-METHOD 断言位置：tests/contract/phase-author-first-card.test.mjs
  ——该测试的 `anchorProblem(text, "八步")`（`:214`）与 `:520` 的 `anchor: "八步"` 断言就是
  「`#八步` 仍是唯一方法且锚可跳转」的现存判定器；本卡不改它，只让它的前提条件继续成立。
  另三个判定器 ORACLE-SELFCHECK-ONE-HOME、ORACLE-FIELD-NAME-ONE-HOME、ORACLE-STEP-PRODUCER-COLUMN
  的位置与判者见下表：

  | oracle | 断言位置 | 判者 |
  | --- | --- | --- |
  | ORACLE-ONE-WRITING-METHOD | `tests/contract/phase-author-first-card.test.mjs:214`、`:520`（锚与唯一方法） | `p21-method-reader` |
  | ORACLE-SELFCHECK-ONE-HOME | 人读协议：验收 2，十条逐条问门，并在 scratch 删正文看指针是否指空 | `p21-selfcheck-reader` |
  | ORACLE-FIELD-NAME-ONE-HOME | 人读协议：验收 3，照抄一张卡交 `spec-task` 判据核 | `p21-template-copyist` |
  | ORACLE-STEP-PRODUCER-COLUMN | 人读协议：验收 4，逐条需求追「由哪一步产生」 | `p21-producer-reader` |

  **这一栏是对本卡的自我要求，不是新门**：`check-phase-acceptance.mjs` 只读第一条
  （`- **oracle**:` 行上的「断言位置」），其余三条靠任务卡内联命令与独立判者。
  任务卡里的四条内联命令只是**辅助子判据**（字面与条数是否在场），
  绿不证明语义通过，红也只证被断言的子面。
- **evidence_path**：planned: `quality/evidence/build-code/P21/acceptance/index.json`；
  实际原件由未来 append 交回
- **STOP**：只停缺前写者当前字节、`phase-template` 写序未定、目标落点解析不到的具体面；
  质量缺失不冒完成，安全工作继续。
- **覆盖 AC**：AC-ROUTE-007。**不新增 AC 的理由**：26 条 AC 里没有一条断言
  「写卡方法只剩一套」，最接近的 AC-ROUTE-007 断言的是「阶段作者交可执行卡和导航」，
  其失败条件逐字列了「空任务正文、又造全局标准」，本卡交付的正是这两条的机器可读形态，
  所以本卡**承接它、不首判**，首判仍归 P7、P10、P16。
  若 lead 判定必须给本卡一条首判，则须新增第 27 条 AC；本卡**没有加**，交 lead 与用户定。
- **Done**：前置（不作完成条件）：结构、就绪与原件完整性命令有真实输出。
  完成条件（只写效果）：三支技能各只剩一份步骤方法、一处自核指针、每条产物带可解析落点；
  字段名只在 `spec-task` 定义一次，照 `prd-template` 抄的卡能过判据；
  承接表有第 6 列「由哪一步产生」且填不出即判没有承接；
  四次验收各由未参与的独立判者判过并被真实下游接住；
  未执行面记 `incomplete` 并给 owner，不宣称任何通过。
