<a id="phase-P21"></a>

# Phase P21 — 五支写卡技能只剩一套写法，陌生人拿一份合格意图就能写出一张能开工的卡

本文件写给本 Phase 的实施者、独立审查者与下游（P22、P23 的作者）。
读完要能说清首改哪一处、改完谁在哪一刻真写一张卡、卡在哪一句就说明卡不合格。
本卡的判定器只有一个：**一个没写过这五支技能的人，只拿五支技能与一份已认意图，写出一张卡并真做一小步。**
写不出、或写得出但每步产物只写名字不写路径，即本卡未解决。
全局唯一判据见规格 `spec.md#Appendix A`；本卡把新增验收编号写成 AC-ROUTE-027，并给出要贴进 Appendix A 的原文（见「机器字段」前的末节），
追加动作**已于 2026-12-03 完成**（lead 落 `Appendix A` 验收 27，`grep -c '^### 验收 ' spec.md` = 30）；本卡不改 `spec.md`。
本卡是设计卡：读数都有真实取法与真实 commit，真实回放尚未发生，没发生的面按 `incomplete` 记。

## 为什么现在做，依据是什么？

五支写卡技能各自的步骤清单、产物名、字段名、自核说法、审查派法已经不一致，
而需求层写好的那套标准（N-017…N-045 这一段）在 Phase 层与执行层都没有落点。
具体读到的现状。**两类读数分开写，不许混**：

**（甲）`575c9f61` 的历史读数**——它是本卡立项时的依据，`spec-maker` 那一项**已不成立于当前 HEAD**：

- `skills/spec-maker/SKILL.md` 当时有 7 个 `- **产物**：` 行，**带可打开路径的 0 条**；
  第 5 步只写「一份独立 Phase 文件」。上一轮 spec-maker 就把卡写进了证据目录，完全合规而用户看不见（N-037 的原件就是这里）。

**（乙）当前 HEAD 的可复跑读数（2026-12-04 实读，本卡的改造对象以它为准）**：

- `skills/spec-maker/SKILL.md`：`grep -c '^- \*\*产物\*\*：'` = **12**，**12 行全部含路径**
  （其中 10 行路径就在冒号后的反引号里，2 行是「写者身份＝…；交付件 `<路径>`」「聊天正文 ＋ 副本 `<路径>`」这种路径不在行首的写法）。
  **所以本卡在 spec-maker 这一支上没有 RED**——子代理实测指出原写「2 条不含路径」是**把「不在行首」误当成「不含」**。
  **真正的 RED 在另四支**：`task-maker`／`phase-maker`／`decision-maker`／`run-phase` 当前**一行产物行都没有**（实测 0）。
  步数 = **12**（`bc42d684` 已由 7 步改成 12 步）。
- `grep -c '交付前自核'` 三支 = phase-maker **2** / spec-maker **0** / task-maker **0**（此项未变）。
- 四动作计数（自检／贴卡／双路）当前值：`decision-maker` 5／4／41、`phase-maker` 3／3／12、
  `task-maker` 0／1／11、`spec-maker` **2／2／2**（已随 12 步改造变化，不再是原写的 2／3／3）、`run-phase` 0／1／10。

**其余历史读数（未随本轮前序变更而变化，仍可复跑）**：
- `skills/phase-maker/SKILL.md:50` 把「八步」与「七步」的取舍推给读者，`:93` 另有 `<a id="八步">` 与 `## 八步：…`；
  同一文件里两套带编号的步骤清单（N-017）。`workflows/build-plan/SKILL.md:20` 与 `:152` 两处消费 `#八步`。
- `交付前自核` 这一说法：`phase-maker` 2 处、`spec-maker` 0 处、`task-maker` 0 处；
  三支的「写完自检」指向三种不同落点（N-018）。
- 同一字段两个名字：`skills/spec-task/SKILL.md:44/:55/:63/:72` 用「前置／依赖」，
  `:115` 与 `skills/spec-task/templates/task-template.md:40` 用「前置依赖」（N-021）。
- 证据落点：`skills/spec-prd/templates/prd-template.md` **0 处**，`skills/spec-task/SKILL.md` 5 处；
  照样例抄 `prd-template` 抄不出 `spec-task` 要的判据（N-021 的「抄出来不合规」实测）。
- 意图锚 `task-breakdown#intent-translation` 全仓 0 处被下游消费；四个技能里三个已有一句「读意图表」，
  仍没有任何一处判它合不合格（N-030）。
- 四个必做动作的实测计数（自检／贴卡／双路）：`decision-maker` 5／4／41、`phase-maker` 3／3／12、
  `task-maker` 0／1／11、`spec-maker` 2／3／3、`run-phase` 0／1／10（N-036 原件读数）。

- **结果**：一个人按五支技能走完一包，交出的卡每步都有能打开的仓内路径、四个动作各做一次、
  字段名与自核说法各只有一处；他不知道有第二套写法，因为文件里没有第二套。
- **非目标**：不改五支技能各自的方法正文（finding 质量、十一格内容归原 owner）；
  不改 `spec.md`、不改 `specs/Principles/`、不改另外 20 张卡；
  不新增技能文件、不新增检查器、不新增字段（B-2）。
- **与其它 Phase 的区别**：P22 判「坏材料喂进门会不会红」，P23 判「索引排不排得出」，
  P24 判「进度游标分不分键」。本卡只判「照技能写得出卡」。
- **依据**：`decision-log.md` 第 3 段包 13 行、第 4 段包 13 的 D-1…D-15 与本轮意图原件
  `2026-12-03-141`、`2026-12-03-180`、`2026-12-03-210`、`2026-12-03-260`、`2026-12-03-270`（任务根相对）。

### 为什么这是一张卡而不是三张？（S1–S4 逐条）

| 判据 | 本卡 | 结论 |
| --- | --- | --- |
| S1 共享同一条验收判据 | 19 条需求都只在同一个动作里露出来：陌生人拿五支技能与一份意图写一张卡并做一小步 | 应当并 |
| S2 判 B 必须看到 A 的产出 | 门（N-030）是这件事的输入端、形态（N-031／N-032）是同一处正文、四个动作（N-036）是同一批文件的同一位置 | 应当并 |
| S3 一起交给同一消费者 | 都由同一批「未来写卡的人」消费；拆开就是同一消费者拿三份互不引用的标准 | 应当并 |
| S4 拆开后各自没有外部可观察变化 | 单拆任一条，陌生人的动作一次都不变；拆开只多一个判者判同一件事 | 应当并 |

所以本卡一张卡、十张任务卡。上一轮把 21 条需求切成 4 张卡，用户判「非常低」；
本轮按 S1 合回一张，按「一个可独立验收的增量」切任务。
**不按文件切**：同一份 `phase-maker` 会被 T001（四个动作）、T002（产物行）、T006（步骤清单）、
T008（读者归位）各改一段，由同一实施者按任务号串行写，不拆成四张卡。

## 本 Phase 服务哪些需求与意图？

需求原句逐字取意图原件的小节标题行；完整原句在本轮需求索引原件第二节，本卡不复制第二份。
`来源` 指 `decision-log.md` 的包锚；N-050／N-053 已由日志第 3 段 `:285` 记入包 13（D-14／D-15，`:1567-1570`）。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-017 | 写卡技能只能有一套带编号的步骤 | `decision-log.md#工作包-13写卡技能与模板只剩一套写法` | 读者不该被迫裁决听哪一套；真解决是文件里没有第二套可选 | `未来写卡作者`｜第一次打开 `skills/phase-maker/SKILL.md`｜`skills/phase-maker/SKILL.md` 全文｜只看到一份带编号步骤、不需要选｜不判导读有没有用 | T001/T002/T006/T008 |
| N-018 | 三条写卡路线交件前有同一套核对 | 同上 | 没核过就交不出去；真解决是「躲不掉」不是「记得核」 | `写卡作者`｜交件前那一刻｜`skills/material-writing/SKILL.md#交付前自核`｜核不过就交不出｜不判核得对不对 | T002 |
| N-019 | 每一步的产物都能当场打开 | 同上 | 产物叫什么不等于产物在哪；写不出路径的步不产实物，该合并 | `接手人`｜拿到上一位交回的包时｜`specs/<task-id>/phases/P<n>-*.md`｜每步产物能打开｜不判产物内容好坏 | T002 |
| N-021 | 同一个字段只有一个名字 | 同上 | 改一处其余自动跟对；照样例抄出来就合规 | `照 prd-template 抄的人`｜写第一张任务卡时｜`skills/spec-task/templates/task-template.md`｜抄出来的卡能过 spec-task 判据｜不判两个名字是否故意区分 | T003/T004/T010 |
| N-028 | 承接了需求要说清哪一步产生它的用户结果 | 同上 | 承接是承诺、产生是事实；指不出就是没有落点 | `独立审查者`｜审承接表那一刻｜`skills/spec-plan/templates/phase-template.md`｜每条需求指到真实步骤或一组步骤加读数｜不判那一步做得好不好 | T003/T004/T010 |
| N-030 | 四个技能开工前必须检查意图翻译是否合格 | 同上 | 不合格就出不去，不是提醒重视 | `四个技能的开工者`｜开工第一步｜`skills/task-breakdown/SKILL.md#intent-translation` 与手边意图｜不合格停在本步并退回写需求的人｜不判意图写得好不好 | T005 |
| N-031 | 意图输出形态改为一段 | 同上 | 读的人一屏读完四件；真解决是形态固定到不用问 | `写需求的人`｜写下一条意图时｜`skills/task-breakdown/SKILL.md#intent-translation`｜四件固定、每节一到三句｜不限字数 | T005 |
| N-032 | 第 3 条判据改义为「信息不对称」 | 同上 | 要的是双方各自以为却没人说过的那条约束，不是技术假设清单 | `写需求的人`｜写第 3 件时｜同上｜读的人能看出「用户以为 X、实际 Y」｜不写假设与推翻条件 | T005 |
| N-033 | 规则按读者归位 | 同上 | 主会话只读阶段技能、子代理只读单元技能；两边各读自己那份就够 | `子代理`｜只拿单元技能开工时｜`skills/spec-maker/SKILL.md` 等五支｜读不到「主会话该怎么做」的句子｜不把单元特有句子搬走 | T001/T008/T009 |
| N-033a | 四条路线在同一位置写「派哪个单元」 | 同上 | 一处就能看到本路线派谁；位置不一就是没解决 | `主会话派活者`｜选完路线那一刻｜`workflows/make-decision/flows/normal/SKILL.md` 等方法正文｜同一节名各写一句「本路线派 <单元>」｜不改步骤表首句作第二份正文 | T006/T007/T008 |
| N-035 | spec 与 prd 由专职子代理写 | 同上 | 换一个人专做这件事，不是同一个人多做一步 | `spec 写者`｜主会话派它的那一刻｜`skills/spec-specify/SKILL.md`｜只做写 spec 这一件并交回增量｜不兼写 Phase | T001/T002/T007/T008 |
| N-036 | 五个写卡技能必须有同构的四个动作 | 同上 | 五支在同一位置同措辞各有一句；补几节不算解决 | `审查者`｜按卡真走一步后｜五支技能与 `skills/unit-kernel/SKILL.md`｜四名都在且各指到同一处正文｜不把字符串命中当动作真做到 | T001/T002/T006/T007/T008/T009 |
| N-037 | 每一步产物必须写明落盘路径 | 同上 | 路径写在纸面上，不是执行者凭经验知道放哪 | `接手人`｜接上一包时｜`specs/<task-id>/phases/`｜按产物行逐个打开都在｜不把证据目录里的副本算交付 | T001/T002/T006/T007 |
| N-040 | 命令不能只是「看起来能跑」 | 同上 | 写进来之前真跑过；纯文档 Phase 有条明确写法 | `写卡作者`｜填就绪表那一刻｜`skills/spec-plan/templates/phase-template.md#开工就绪表`｜每条命令带 exit 与首行输出，纯文档写 `N/A — <理由>`｜不新增脚本 | T003/T004/T010 |
| N-043 | 流程不能自己把自己卡住 | 同上 | 改卡不重开整卡首审；收口得到不是多发几次审 | `作者`｜有效审后改了一个字那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch`｜只做受影响面定向复验｜不设轮次上限 | T001/T008/T009 |
| N-044 | 改一处要能查出另一处过期 | 同上 | 过期可被发现；不产生红字的那类错要被查出来 | `改字的人`｜改完一句共享字面时｜全仓引用点清单｜能当场重算出还有谁引用｜不只避免一种写法 | T006/T008/T009 |
| N-045 | 谁写谁判要说成一套 | 同上 | 一处说了算，不是两边各写一遍 | `派测试与判者的人`｜派发那一刻｜`skills/unit-kernel/SKILL.md`｜五支与四阶段读同一套口径｜不逐处重复写 | T001/T008/T009 |
| N-050 | 验收里的数字必须能被别人复现 | `decision-log.md:285`；D-14（`:1567`）；原件 `2026-12-03-270` | 数字可重算；更精确的单次读数照样不可复现 | `复算的人`｜读到验收里一个数字时｜同一张卡的读数行｜按括号里的命令重算得同一个数｜不把数字写得更准 | T003/T004/T010 |
| N-053 | 验收不许要求本阶段不会产生的现场 | `decision-log.md:285`；D-15（`:1570`）；原件 `2026-12-03-270` | 现场有来源；降标准不解决现场不存在 | `写 AC 的人`｜写「现场来源」那一句时｜`skills/spec-plan/templates/phase-template.md` 验收节｜每条 AC 指到本阶段产生它的一步｜不把判据放宽 | T003/T004/T010 |
| A-3 | 卡内判据单一（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 A-3 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| A-7 | 「唯一」带判定对象（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 A-7 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| A-9 | 纯文档 Phase 的判据（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 A-9 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| A-16 | 模板字段与上层冲突（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 A-16 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| G-03 | 承接表加『由哪一步产生』（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 G-03 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |

**N-050／N-053 的归包已由日志作出，不是本卡的裁定**：
`decision-log.md:285` 的包 13 行现写 19 条并把这两条列名，`:33` 记「包 13 覆盖 17→19 条」，
逐条理由在 `:1567-1570`（D-14／D-15）与 `:1723`（A-5／A-14 的正本）。本卡只消费这个判定，不再另立 owner。
同理：N-051／N-052／N-054 归 P22（日志 `:286`、`:2013-2022` 的 D-11…D-13），N-055 归 P24。
**被更正的一处**：本卡初稿曾按「日志未记、补记 owner=lead」写，那是读了旧字节；现按当前日志改正。
不承接：N-034（`specs/Principles/` 无写权，见 `decision-log.md` 第 4 段末节，交原则 owner）；
N-025（判回包 12）；N-029（已撤，不占分母）。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。
判据正文只读 `skills/spec-plan/SKILL.md` 的同名节，本卡不复述第二份。

1. **每条设计必须有源**：本卡十张任务卡的每一处改动都指到上表某条 N 号；
   指不到的记 `无源增量`，不设计。宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；「更稳」「更清楚」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用。
   已有一份 `交付前自核` 正文在 `skills/material-writing/SKILL.md`（`spec-maker:168` 与 `phase-maker:32` 指向它）；
   已有四个动作的正文只在 `skills/decision-maker/SKILL.md` 第 4、4.5、5、6、7 步；
   已有字段名唯一家 `skills/spec-task/SKILL.md`；已有承接表在 `phase-template.md`。
   不能复用：五支各写一份自核（正是 N-021 要禁的重复），或把四支照抄一遍（正是 N-036 的「五份各写一遍」）。
4. **明令禁止的形态**：为跑通工具增设字段；为让检查器读到而新增 schema 或第二个检查器；
   与任何原始需求都对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `unit-kernel` R13 一条正文 | N-036 | 删后五支各写一份四动作，第四处重复立刻出现 | 保留 |
| 五支各一句四动作指针 | N-036 | 删后审查者只能靠措辞差异绕过 | 保留 |
| 每步产物行 `**产物**：<路径>（<是什么>）` | N-019、N-037 | 删后产物只有名字，卡又流回证据目录 | 保留 |
| 自核正文收进 `material-writing` 一处 | N-018 | 删后三支各写一份自核，N-021 被自己违反 | 保留 |
| 字段名唯一家与样例同源 | N-021 | 删后照抄样例仍不合规 | 保留 |
| 承接表「由哪一步产生」列 | N-028 | 删后承接表只有承诺没有事实 | 保留 |
| 意图门四处「不合格即停」 | N-030 | 删后意图不合格照旧往下设计 | 保留 |
| 意图形态四件与信息不对称判据 | N-031、N-032 | 删后意图写五节也算合规 | 保留 |
| `phase-maker` 七步导读去编号 | N-017 | 删后读者仍要自己选一套 | 保留 |
| 第 4（5）步写者身份与交付件 | N-035 | 删后同一人兼写 spec 与 Phase，标准照旧没人守 | 保留 |
| 四条路线同一位置「派谁」 | N-033a | 删后主会话仍四处翻 | 保留 |
| 主会话规则逐条归位 | N-033 | 删后两边继续为对方的活操心 | 保留 |
| 就绪表命令真跑与纯文档写法 | N-040 | 删后命令执行时才暴露不能跑 | 保留 |
| 改卡不追签与 `target_commit` 口径 | N-043 | 删后每改一个字重发一次审，收敛不到 | 保留 |
| 编号引用改节锚与一次对账 | N-044 | 删后 16 处引用过期无人发现 | 保留 |
| 谁派测试／判者／verdict 一处口径 | N-045 | 删后同一批人两种做法都算合规 | 保留 |
| 读数带命令与前提、AC 带现场来源 | N-050、N-053 | 删后数字不可复算、现场不存在 | 保留 |
| 新增检查器或第二个自核脚本 | 无源 | 只为工具方便，删掉不损任何一条原需 | 不建 |

F5 不加新门；F8 改既有正文；F10 不造生成器；F11 不建控制面。

## 这一 Phase 交出什么？

一句话：一个没写过这五支技能的人，只拿它们与一份已认意图，能写出一张每步产物都有路径的卡，
并在真实仓库里做出第一小步；他不需要在两套步骤、两个字段名、两种自核之间做任何选择。

- **本 Phase 结果**：五支写卡技能与三份模板的字节改成同一套写法，陌生人回放能交出卡与第一步。
  对应原问题：`decision-log.md` 包 13 的「一份意图进、一张卡出」。
- **非目标**：不改四支技能的方法质量判据；不做 P22 的门、P23 的排期、P24 的宪法改动；
  不改 `spec.md`（追踪行由设计步骤另写，本卡给出要贴的 AC 原文）。
- **与相邻 Phase 的边界**：P10 与 P14 交回 `phase-maker`、`phase-template` 当前字节；
  本卡交回五支技能与三份模板的当前字节与「四个动作」正文位置，P22 据此编码门、P23 据此算写集。
- **改动前读数**：**正本只有一处**，见本卡「为什么现在做，依据是什么？」的（甲）历史读数与（乙）当前 HEAD 读数两段；
  本节不重复数字（P-001：同一事实只在一处）。只留一句本卡开工要用的结论：
  **RED 落在另四支「0 行产物」上，不是 spec-maker 的 12 行**（那 12 行实测全含路径）。
  这条写法本身是 N-050 的活例子：不写时点的读数会随前写者改动而失效
  （陌生人实测抓到三处：产物行 12 不是 7、`## 八步` 在 `:94` 不在 `:93`、动作名命中数已变）。
- **改动后**：五支每步 `产物` 行都带一个能打开的仓内相对路径（交付件按材料根读，审查与测试原件按任务根读，根写在行内）；
  自核正文只在 `material-writing` 一处；字段名只有一处定义；承接表能指到产生它的步骤；
  四个动作名在五支各出现一次并指向同一条内核正文。
- **主要风险**：最大风险是把「补了路径字符串」写成「产物真产得出」——这正是 N-019 点名的理解错的样子。
  替代走法（不选，代价写明）：不给路径、改由审查者每次问作者要落点。代价是每次交接多一轮问答，
  且证据目录里的卡仍会被当成交付（上一轮的真实失败）。
- **下一步**：lead 按「每个文件由谁改」**只指定唯一实施者**；**独立审查者与独立测试者由该实施者自派，不由 lead 代派**（内核 `skills/unit-kernel/SKILL.md#谁写谁判谁签`）。P22 在 P21 交回后开工。
  （2026-12-04 判者 r9 指出：本行原写「lead 指定…独立审查者」，与内核「作者自派测试与审查、主会话不代派二级」冲突；`run-phase:88` 写的是对的，**错的是卡层这句**。同形待改还有 P7:51／P19:188／P22:130／P23:85／P24:96，各归各卡写主。）
- **动手前必读**：`skills/spec-maker/SKILL.md`（全文 168 行）、`skills/phase-maker/SKILL.md:38-100`、
  `skills/unit-kernel/SKILL.md` 的 R1／R9、`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」、
  `skills/decision-maker/SKILL.md:210-330`（四个动作的现行正文）。
- **未决事实**：`skills/phase-maker/SKILL.md` 的两套步骤里，导读段是否保留为不带编号的目录，
  由 T006 按「删后 build-plan 两处消费点仍能打开」当场定；未定前不删。owner=本卡实施者。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/readiness-p21-head.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/tests/readiness-p21-node.output | 机器 | 计划负责人 |
| `shasum -a 256 tests/contract/p8-method-readback.test.mjs` | 0 | quality/tests/readiness-p21-method.output | 机器 | 唯一实施者；独立测试者复读 |
| `shasum -a 256 tests/contract/review-materials-contract.test.mjs` | 0 | quality/tests/readiness-p21-review.input | 机器 | 唯一实施者；独立测试者复读 |
| 人工核：五支技能与三份模板在 `575c9f61` 上的当前字节可读，前写者 P10／P14 已交回 | 原件可读 | quality/evidence/build-code/P21/before-bytes.md | 人 | 计划负责人；P10／P14 原写主确认 |

## 这一 Phase 给谁用，什么时候用？

> `p21-stranger-writer`｜本卡最后变更落盘后、要判「照技能能不能写出卡」那一刻｜`skills/spec-maker/SKILL.md` 与一份已认意图（`decision-log.md#工作包-13写卡技能与模板只剩一套写法`）｜他写出一张每步产物带路径的卡并做出第一小步｜不判卡的内容质量与产品方向。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/spec-maker/SKILL.md#ordinary-package-work` | **改 12 个步骤的产物行**（不是 7——`bc42d684` 已由 7 步改成 12 步）；对照四个动作缺哪几处 | 写卡前 |
| `skills/phase-maker/SKILL.md:38-100` | 删七步导读、去两套编号；保留 `#八步` 锚 | 写卡前 |
| `skills/unit-kernel/SKILL.md` | 加 R13 四个必做动作；口径节留一处 | 写卡前 |
| `skills/material-writing/SKILL.md` | 收「交付前自核」正文与「产物行带路径」规则 | 写卡前 |
| `tools/cli/stage-runtime.mjs` | **draft 分支加自核校验**（`SELFCHECK_MISSING`／`SELFCHECK_STALE`，按自核原件字节摘要比对） | T002 | N-018 |
| `tests/contract/stage-runtime-draft-selfcheck.test.mjs` | **新增行为用例两条**（不做自核发布必须拒／自核后改正文发布必须拒），先写用例跑红 | T002 | N-018 |
| `skills/decision-maker/scripts/dispatch.mjs` | **加意图门校验**：意图缺件/空件/占位时 `process.exit(1)` 报 `INTENT_GATE_UNQUALIFIED` | T005 | N-030 |
| `tests/contract/p8-method-readback.test.mjs` | **加意图门行为用例**：缺件假意图喂给 dispatch 必须退非零（同文件既有的「P21 字段名唯一家」等用例并列） | T005 | N-030 |
| `tests/contract/light-material-set.test.mjs` | **放下游兼容**：自核门改成默认生效后，该文件的 `draft()` 辅助在覆盖发布前补一份自核原件（它测的是草稿读者 prose，不测自核门本身） | T002 | N-018 |
| `tests/integration/interrupted-same-task-recovery.test.mjs` | **放下游兼容**：同上，覆盖发布前补自核原件 | T002 | N-018 |
| `skills/decision-maker/SKILL.md:210-330` | 四个动作的现行正文与措辞（本卡的唯一参照） | 写卡前 |
| `skills/spec-task/SKILL.md:44-115` | 字段名唯一家与两种写法的实测位置 | 写卡前 |
| `skills/spec-plan/templates/phase-template.md` | 承接表、就绪表、AC 六件三处 | 写卡前 |
| `decision-log.md#工作包-13写卡技能与模板只剩一套写法` | 本卡 19 条需求的正本与 D-1…D-15 | 写卡前 |
| `2026-12-03-141-intent-translations-v3.md` 等五份意图原件（任务根） | 逐条意图的逐字原文 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：N/A — 本卡只改既有技能、模板与两处步骤表字面，不建新文件。
- **修改**：二十五个路径（四个 `steps.json` 逐份计），逐文件责任见下表与十张任务卡；完整路径集合以文件末机器字段与索引行为准。
- **禁止改动**：`spec.md`（追踪行与 Appendix A 由设计步骤另写，owner=lead）；
  `specs/Principles/` 全目录（原则 owner）；`CONSTITUTION.md`（P24 单独处理，本卡不碰）；
  `specs/delivery-quality-routing-cost-20261130/phases/P1-*.md` 至 `P20-*.md`（其它 20 张卡只读）。

| 文件 | 改什么 | 任务 | 需求 |
| --- | --- | --- | --- |
| `skills/unit-kernel/SKILL.md` | 加 R13「单元四个必做动作」；读者归位与口径各一节只此一处 | T001、T008、T009 | N-036、N-033、N-045、N-043 |
| `skills/material-writing/SKILL.md` | 收「交付前自核」正文与「每步产物带路径」两条规则 | T002 | N-018、N-019、N-037 |
| `skills/spec-maker/SKILL.md` | **12 步产物行带路径；第 5 步（派 spec 写者）写者身份**；四动作指针 | T001、T002、T007 | N-036、N-037、N-035 |
| `skills/task-maker/SKILL.md` | 同上（其**自己的**写者身份所在步，按该文件真实编号，不套 spec-maker 的 5） | T001、T002、T007 | N-036、N-037、N-035 |
| `skills/phase-maker/SKILL.md` | 删七步导读或去编号；产物行；四动作指针 | T001、T002、T006 | N-017、N-036、N-037 |
| `skills/decision-maker/SKILL.md` | 四动作指针；读者声明收窄 | T001、T008 | N-036、N-033 |
| `skills/run-phase/SKILL.md` | 四动作指针；谁派测试口径指针 | T001、T008 | N-036、N-045 |
| `skills/spec-task/SKILL.md` | 字段名唯一家；「前置／依赖」二名合一 | T003 | N-021 |
| `skills/spec-task/templates/task-template.md` | `## 前置依赖` 改指针到唯一家 | T003 | N-021 |
| `skills/spec-plan/SKILL.md` | 承接列判法；就绪表与读数口径；写集写法 | T003、T004、T010 | N-021、N-028、N-040、N-050、N-053 |
| `skills/spec-plan/templates/phase-template.md` | 承接表加列；就绪表真跑；AC 加现场来源 | T004、T010 | N-028、N-040、N-050、N-053 |
| `skills/spec-prd/templates/prd-template.md` | 补「证据落点」5 处，与 `spec-task` 同源 | T003 | N-021 |
| `skills/task-breakdown/SKILL.md` | `#intent-translation` 判据正文与形态（唯一一处） | T005 | N-030、N-031、N-032 |
| `skills/wh-review/SKILL.md` | 不追签一句；编号引用改节锚 | T009 | N-043、N-044 |
| `workflows/make-decision/SKILL.md` | 四条路线「派谁」同位置；口径指针 | T008 | N-033a、N-045 |
| `workflows/make-decision/flows/normal/SKILL.md` | 「本路线派 spec-maker」一句；写者派发时机 | T007、T008 | N-033a、N-035 |
| `workflows/make-decision/flows/planning/SKILL.md` | 「本路线派 task-maker」一句；prd 写者时机 | T007、T008 | N-033a、N-035 |
| `workflows/make-decision/flows/small/SKILL.md` | 「本路线派 decision-maker」一句 | T008 | N-033a |
| `workflows/make-decision/steps.json` 与三个 `flows/*/steps.json` | 结果首句作同一句指针；步骤号引用同批核 | T006、T008 | N-017、N-033a、N-044 |
| `workflows/build-plan/SKILL.md` | `:20`、`:152` 两处 `#八步` 消费点随导读同批改 | T006 | N-017 |
| `tests/contract/p4-unit-roles.test.mjs` | 加一条同型用例：五支各命中四名且指向同一内核节 | T001 | N-036 |
| `tests/contract/p8-method-readback.test.mjs` | 复核 `#八步` 相关断言在改后仍可读 | T006 | N-017 |

- **读集**：上表二十五个路径的当前字节，加 `skills/wh-review/contracts/unit-card.md`（只读）、
  `skills/decision-log/templates/decision-log-template-v2.md`（只读）。
- **定序写主**：同一路径同一时间只有一个写者；本卡十个任务由同一实施者按 T001→T010 串行写，
  其中 T001 先落（四名与内核节名是其余任务的引用目标）；`phase-maker` 与 `phase-template`
  接 P10／P14 交回的当前字节后再改，不覆盖其 hunk。
- **接口符号清单**：本卡不改导出符号；被引用的既有符号是 `validatePostPhaseContract`（P22 消费）、
  `phaseTaskCards`（P22 消费）与 `verifyDispatchRefs`（本卡 T002 的字面对账对象）。
- **合并责任**：十个任务的改动由唯一实施者按任务号合入；冲突回最先写该路径的前写者，
  按共享顺序串行，不建第二协调账本。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### spec-maker 12 步的产物行改造对照（唯一步数表）

> **顺序按 `skills/spec-maker/SKILL.md` 的真实编号，不许把新增五步追加到末尾。**
> 实测该文件：`1 意图门 → 2 接包 → 3 调研收敛 → 4 澄清 → 5 派 spec 写者 → 6 独立 Phase → 7 机械自检 → 8 陌生人首步回放 → 9 索引行 → 10 贴卡要点 → 11 双路审 → 12 落正本`。
**这张表的 12 行是 `spec-maker` 专用；另四支的步数不同，不能照抄（第五轮 finding 4）**。
2026-12-04 实测各支的真实步数与形状：

| 技能 | 步骤数 | 步骤标题形状 | 产物行现状 |
| --- | --- | --- | --- |
| `spec-maker` | **12** | `### N. 标题` | 12 行产物，10 行含路径 |
| `task-maker` | **7** | `### 第 N 步：标题` | 有动作、无产物行 |
| `phase-maker` | **8** | 八步（`1. **读输入**` … `8. **回读**`），另有导读与自核节 | 无产物行 |
| `decision-maker` | **8 ＋ 2 插入步（3.5／4.5）** | `N. **标题**` | 十一格卡与日志十项在卡模板里，步骤本身无产物行 |
| `run-phase` | **8 个编号步** | `## 第 N 步` 分节 | 无产物行（P21 前实测；P21 后为 8 行） |

**实例化规则（另四支照这个推，不许照抄 spec-maker 的 12 行）**：
① 按该文件**自己**的步骤序号逐个推：这一步结束时，谁会在磁盘上留下什么？
② 找得到就写**该文件的真实路径**（材料根或任务根，行内写明哪个根）；
③ **找不到就说明这步不产实物**——按 N-019 的要求**合并进相邻步**，不许硬编一个名字；
④ 步骤标题形状不统一（`### N.` vs `### 第 N 步`）不要求统一，**要求「编号连续＋每步有产物」**；
⑤ 改完逐支自证：`grep -c '产物'` 在五支都 ≥ 该支步数，且逐行能用 `test -e` 打开。

> **意图门必须在任何调研、设计、写入之前（第 1 步，不是第 8 步）**；**派 spec 写者必须在写 spec 增量之前（第 5 步，不是第 9 步）**——
> 我曾把新增五步按「8–12」追加到表尾，那会让实施者先用未确认意图开工、由非专职写者先写 spec，直接背离 N-030 与 N-035（第四轮 finding 1）。

**这张表必须按 `spec-maker` 当前的 12 步写，不是 7 步。**
实测 `grep -cE '^### [0-9]+\.' skills/spec-maker/SKILL.md` = **12**（`bc42d684` 由 7 步改成 12 步）；
所以只改前 7 行会漏掉后 5 步——那 5 步的产物不受 N-019／N-037 约束，
即使回放全绿也证明不了「每一步产物都能当场打开」。

本表只有这一份；五支技能的每步「产物」行按它改，别处只引用。
「根」一栏：材料路径按材料根（`specs/<task-id>/`）读，任务原件按任务根（`quality/`）读。

| 技能·步 | 改前产物（`575c9f61` 实读） | 改后产物行 | 根 |
| --- | --- | --- | --- |
| **spec-maker 1 意图门** | 无此步（7→12 步改造新增，`bc42d684`） | `quality/evidence/<阶段>/<P#>/<inst>-intent-gate.md` | 任务 |
| **spec-maker 2 接包** | 「本次接包记录」 | `<证据根><P#>/<inst>-intake.md`（逐条写输入、提供者、到达点与缺项） | 任务 |
| **spec-maker 3 调研收敛** | 「已定判断与未定轴清单」 | `<证据根><P#>/<inst>-converge.md`（已定判断与未定轴，各带来源与推翻条件） | 任务 |
| **spec-maker 4 澄清** | 「真问题批次，或 trigger=false…」 | `<证据根><P#>/<inst>-clarify.md`（待问清单；或 trigger=false 加具名原因） | 任务 |
| **spec-maker 5 派 spec 写者并核交付** | 无此步（7→12 步改造新增） | `<证据根><P#>/<inst>-spec-writer/spec-delta.md` ＋ 写者身份与边界核验 | 任务 |
| **spec-maker 6 独立 Phase** | 「一份独立 Phase 文件」 | `specs/<task>/phases/<P#>-<slug>.md`（卡在 `phases/`，不放证据目录） | 材料 |
| **spec-maker 7 机械自检** | 无此步（7→12 步改造新增） | `<证据根><P#>/<inst>-selfcheck.txt`（命令＋退出码＋输出摘录＋归因） | 任务 |
| **spec-maker 8 陌生人首步回放** | 无此步（7→12 步改造新增） | `<证据根><P#>/<inst>-stranger-replay/`（原答逐字、读了哪些卡外文件） | 任务 |
| **spec-maker 9 索引行** | 「可解析的本包索引行」 | `specs/<task>/phases/index.md`（只本包行） | 材料 |
| **spec-maker 10 贴卡要点** | 无此步（7→12 步改造新增） | 聊天正文 ＋ `<证据根><P#>/<inst>-chat-card.md` | 任务 |
| **spec-maker 11 同源＋异源双路审** | 「三件与原答」（原第 7 步交付的一部分） | `<证据根><P#>/<inst>/review/`（两路原件、逐条处置表、窄复验原 ref） | 任务 |
| **spec-maker 12 落正本＋对账过期** | 无此步（7→12 步改造新增） | `specs/<task>/decision-log.md` 的追加段 ＋ `<证据根><P#>/<inst>-reconcile.md` | 材料＋任务 |

删步只在某步连「写进哪一节」都指不出时发生，并同批改 `skills/decision-maker/scripts/dispatch.mjs:474-478`
的 `seven_steps_ref` 条数门槛（该门要求所指数节 ≥7 条）；本卡默认不删步，只给路径。

### 四个动作落在哪一句（与 decision-maker 同构）

本卡要求五支各有一句同措辞的指针，指向 `skills/unit-kernel/SKILL.md` 的 R13；正文只在 R13 一处。
四个动作名逐字固定为：**机械自检／贴卡要点／同源＋异源两路审／落正本**。
本卡自己的交付要把这四个动作各真做一次，另加两件同一密度的收口动作：**陌生人首步回放**（N-038）与**对账过期**（N-044）。
五件逐件写「输入 → 动作 → 产物（仓内路径） → 完成信号 → **不过长什么样**」；没有可打开产物的那件，算没做。
路径按两个根读：材料根 `specs/delivery-quality-routing-cost-20261130/`；任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/`（下文写「任务根」）。
下面的读数都是 2026-12-03 在基线 `d563c0f1` 实跑得来，不是引用上一轮。

1. **机械自检**（作者自己做，不许跳）
   - **输入**：本卡、`phases/index.md` 的本卡行、`spec.md` 的四条追踪行（`:837-840`）。
   - **动作**：逐条真跑，每条留命令原文、exit 与输出首行：
     ① `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`——期望
     **不写死任何计数**——`phase_count`／`task_count`／「缺件结论」条数都会随别处改动变化，
     本卡原写 `task_count=93`／32 条缺件、此前还写过 42，**2026-12-04 考时实测已是 92／28（16/2/10）**，
     每改一次就过期一次（`action-reader` 抓出）。核验时**只核两件**：
     末行必须是 `ALL CHECKS PASSED`、exit 必须是 0（用 `echo $?` 现取）。
     **另注意**：输出的**第一行不是 `PASS …`**，而是 `[run-checks] running check-anti-host ...`——
     原写「输出首行是那行 PASS」是错的，要找 `PASS` 行请 `grep -m1 'phase_count='`。
     （readiness.stale 16／readiness.missing-original 6／readiness.evidence 10，合计 **32**），那 32 条**只记录、不改 exit**，既不算通过、也不算本卡覆盖；
     ② `node --test tests/contract/p8-method-readback.test.mjs`——期望 `pass 6 / fail 0`、exit 0（基线实测）；
     ③ `pnpm exec vitest run tests/contract/review-materials-contract.test.mjs`——期望 `Tests 57 passed (57)`（基线实测）；
     ④ 三个字面读数：`grep -cE '^\| .P[0-9]+' specs/delivery-quality-routing-cost-20261130/phases/index.md` = 24、
     **任务卡共 10 张，但 `grep -c '^### 任务 ' <本卡>` 只数得出 9**——任务 1 没有 `### 任务 1：` 小节标题（它并在「T001」那段里写）。2026-12-04 第三轮回放者实测指出这个不一致，如实记：**要以 10 为准时不能用这条 grep**，改用 `grep -cE '^- \*\*任务编号\*\*：'`（每张卡都有该字段）；`grep -c '^### 验收 '` = 3 仍准确。
   - **产物**：任务根 `quality/evidence/build-code/P21/selfcheck.txt`（逐条命令＋exit＋输出摘录＋归因＋本步的不过长什么样）；
     真跑后 `test -e` 该路径必须退 0，没有这个文件 = 本步没做。
   - **完成信号**：四条都有命令、期望与实际并列；红项有 owner 与恢复条件；`errors=0` 与那 32 条分开记。
   - **不过长什么样**：只写「检查通过」不给命令；把「32 条只记录」说成「errors 里有 32 条」；
     拿 `grep -c` 命中当功能通过（A-13）；抄上一轮输出当这次跑的；把 warning 说成 error 或反过来。
   - **判据可执行**：本卡两张任务卡（T001、T008）的门禁落在 `tests/contract/p4-unit-roles.test.mjs`，该文件基线已有 3 条既有红
     （B5／B12／「四个阶段技能写清上下文与派发」），**整文件 exit 0 在本卡内不可达，不许写**；一律用用例级判据——
     改前 `node --test --test-name-pattern=B13 tests/contract/p4-unit-roles.test.mjs` 必须失败，改后同一命令该用例通过
     （**B13 是本任务新建的用例**：**在 P21 落盘前（`4a21f888^` 时点）** 实测 `grep -c 'B13' tests/contract/p4-unit-roles.test.mjs` = 0——**现在再跑是 1**（用例已由本卡建出），所以这个 0 必须带时点读，不能当现值；零匹配会印 `pass 1 / fail 0` 假绿，所以先建再跑红），
     另核那 3 条既有红的条数改前改后不变（变了即说明碰了不该碰的断言）。
     `tests/contract/phase-acceptance-readback.test.mjs` 基线 8 红（22 条用例／14 过／8 红），本卡只引用它的归因，**不拿它当门禁**。
2. **贴卡要点**（作者直接把要点写进聊天，不写文件、不给链接、不给摘要）
   - **输入**：本卡五件事——判定器一句话、十张任务卡各改哪一处、四个动作落在哪一句、**12 步**产物行改成什么、三条验收各判什么。
   - **动作**：在聊天里贴 5–8 条要点正文；贴出即交付，**不等确认**（N-043）；有用户独占的决定才另问一次（本卡无）。
   - **产物**：聊天正文 ＋ 任务根 `quality/evidence/build-code/P21/display.md`（贴出时间、正文首句、执行者名）。
   - **完成信号**：每条能独立读懂；有一行专门写「没做／未验／不可用」；读数带命令。
   - **不过长什么样**：只给路径不给件；把卡写成目录或文件清单；贴完等确认才继续；把「已全部完成」写在有未验项时；
     `display.md` 里只有文件名、没有贴出的原文首句。
3. **同源＋异源两路审**（自己派、自己不可代答）
   - **输入**：完整审查材料 `{spec, phase_authorities, phase_index}`——**完整当前 spec、本包新增或改动的 Phase 全文 map、index 正文**；
  **不送整份计划的全部 Phase 全文**（2026-12-03 修订：`wh-review/contracts/build-plan.md` 的 `unit=spec-maker` 已改为「材料范围按本次审的那个包取」）。照旧写「索引所列全部 Phase 全文」会重新构造一个 24 卡负载，既超范围又可能再撞 carrier 上限——这正是上一轮三次被入口拒收的原因。；
     不是聊天卡、摘要或裸指针。
   - **动作**：① 同批发两路：同源独立一份（冷读＋对抗并排原件）、异源一份；两路读同一版产物，提交前互不可见，都不继承本实例上下文
     （两路的身份、提交要求与回件形状只在 `skills/wh-review/SKILL.md#author-review-dispatch` 一处，本卡不复写）；
     ② 异源走唯一入口 `node tools/cli/stage-runtime.mjs review --action=record`，input 外壳
     `{request: {stage: "make-decision", review_track: "detail", surface: "unit/spec-maker", materials: {unit: "spec-maker", unit_material, …}}}`；
     `unit_material` 里嵌完整三件，顶层不放 `spec`／`phase_authorities`（放了报 `MATERIAL_FORBIDDEN`）；
     ③ 逐路收回真实原件；任一路真不可用记 `unavailable` ＋ owner ＋ 恢复条件，**不写「跳过」、不写「已审」**，也不拿一路冒两路；
     同族来源只记 `same_source_degraded`，不当异族；
     ④ 逐条 finding 四态处置：改／不改加理由／交 owner／只复验受影响面；改完不重开整卡首审（N-043）。
   - **产物**：任务根 `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路各一份真原件，不许互相顶替）
     ＋ 处置表 任务根 `quality/reviews/P21-disposition.md`（逐条 finding 四态与窄复验的原 ref）。
   - **完成信号**：两路各有真实结果或真实不可用；每条 finding 有四态处置；旧原件不被覆盖。
   - **不过长什么样**：拿同源冒两路；只给结论不给原件；异源写「跳过」；把空 findings 或「发送成功」当质量通过；改完重开整卡首审。
   - **基线实况（不是假设）**：2026-12-03 异源三次被入口拒收——①只给本包四卡 →
     `MATERIAL_INCOMPLETE: post phase index and physical files differ`；②键带 `specs/` 前缀 →
     `MATERIAL_INCOMPLETE: phases/P1-route-choice.md is missing or invalid`；③全 24 卡 → `MATERIAL_FORBIDDEN`，
     当时载体上限 1,048,576 字节，现为 `skills/wh-review/scripts/review-materials.mjs:251` 的 `4 * 1024 * 1024`。
     三次都 `blocked_before_dispatch`、0 provider 调用，原件 `quality/reviews/2026-12-03-019…021-make-decision-detail.json`（E-041）。
     **恢复条件**：上限已提到 4,194,304 字节，按同一入口重试一次，仍拒才记 `unavailable`；owner=wh-review 合同 owner（P20）＋lead。
4. **陌生人首步回放**（派没读过卡的人，只给卡与真实输入，记它停在哪一句）
   - **输入**：本卡一张 ＋ 卡内指针给的真实输入（点名到路径：`skills/spec-maker/SKILL.md` 现字节、
     `skills/spec-plan/templates/phase-template.md`、`tests/contract/p4-unit-roles.test.mjs`）；不给摘要、不给结论、不给证据目录。
   - **动作**：派一个**没读过这四张卡、没参与写、没看过本包证据**的新上下文；明确禁止它读证据目录与其它卡，
     允许它按卡内指针读外部文件；要它答五件：先改哪个文件与其中哪个符号、先跑哪条命令与期望结果、
     卡在哪一句（抄原文）、够不够开工、实际读了哪些卡外文件。**不追问、不补充、不提示**——它猜的正是卡没写清的。
   - **产物**：任务根 `quality/evidence/build-code/P21/stranger-replay/`：原答逐字（不改写）、卡住原句与本实例的判定、卡外文件清单。
   - **完成信号**：原答能指到具体文件与可复制命令；卡住处有原文；「读了哪些卡外文件」有清单。
   - **不过长什么样**：自己扮演陌生人；给陌生人看卡外说明或本包结论；只问「能不能开工」而它答不出具体文件与命令；把「它说能」当通过。
   - **判者与现存原件**：判者是 `p21-judge`（验收 1 的同一人），只读本次原件；2026-12-03 的回放停在任务 1
     （`p4-unit-roles` 现 3 红且卡禁修、R13 节名与锚名未给），原答
     `quality/evidence/build-code/P7/spec-maker-3-stranger-replay/p21-answer.md`（E-040）——**改卡后重开一次，旧答保留不覆盖**。
5. **落正本＋对账过期**（交付进仓，不落证据目录；只追加不改旧正文）
   - **动作 1（落正本）**：把「哪几张卡对应哪些需求、新 AC 号是否已登记」追加到材料根 `decision-log.md` 的
  **`decision-log.md` 不在本卡写集**（该文件写主是 P18；索引里四张卡的写入集都不含它）。本卡只交「追加内容 + 原引用」这一件交付物，**落盘由 lead 或 P18 具名写者做**；执行者不得直接改它——否则只能在「跳过必需交付动作」与「越权改共享正本」之间二选一。
     `## 6. 证据索引` 表末（现末行 `E-043`，`grep -c '^| E-' decision-log.md` = 43）——**只追加**，`git diff` 只有新增行。
     四卡与需求的对应已由 `E-037` 一行承载，本卡追加的是本轮步骤补齐那一行，不重写 E-037。
     三处定稿是 `specs/delivery-quality-routing-cost-20261130/phases/P21-writing-skills-one-route.md`、
     `specs/delivery-quality-routing-cost-20261130/phases/index.md` 的本卡行、以及本卡十张任务卡改动的技能与模板字节；
     证据目录只放原件与读数，**不放卡的副本**（N-037 的原件失败形态）。
   - **动作 2（对账过期）**：把本卡引用的每个共享字面用 `grep`／`wc` 当场重算，逐条写「卡里写的 → 实测 → 命令」：

     | 本卡引用的字面 | 卡里写的 | 实测（基线 `d563c0f1`，2026-12-03） | 命令 |
     | --- | --- | --- | --- |
     | 追踪行红数（「已知预期红」段） | 20 条、owner=lead、时点=本卡执行前 | **0 条**：四条追踪行已在 `spec.md:837`；该段口径过期，只作历史保留 | `grep -c 'P21卡来源' spec.md` = 1；`run-checks` 实测 `errors=0` |
     | 索引表体 | 24 行 | 24 | `grep -cE '^\| .P[0-9]+' phases/index.md` |
     | `spec.md` 验收条数（E-037 记） | 26 | **30**（AC-ROUTE-027…030 已登记为验收 27…30） | `grep -c '^### 验收 ' spec.md` |
     | R13 锚 | 指向 `unit-kernel` 的 R13 | **0 处**（T001 未落盘，现在还不能当锚用） | `grep -c 'R13' skills/unit-kernel/SKILL.md` |
     | 本卡规模 | 10 张任务卡、3 条验收、11 个 oracle | 10／3／11（**`grep -c '^### 任务 '` 只给 9，任务 1 无小节标题**；数任务卡改用 `grep -cE '^- \*\*任务编号\*\*：'`） | `grep -cE '^- \*\*任务编号\*\*：'`、`grep -c '^### 验收 '`、`grep -o 'ORACLE-P21-[A-Z-]*' \| sort -u \| wc -l` |

     差异写 owner 与落点，已能改的同批改，改不了的登记；**发现过期只在聊天里说、不落文件的不算**。
   - **产物**：`decision-log.md` 的追加段（材料根）＋ 任务根 `quality/evidence/build-code/P21/reconcile.md`
     （逐条「引用值→实测值→命令→差异结论」）。
   - **完成信号**：每条共享字面有命令、读数与差异结论；过期项有 owner；追加段没动旧正文。
   - **不过长什么样**：只写「已同步」不给命令与读数；引用数字不算；改了旧正文（那就不是追加）；
     `reconcile.md` 里列了五条命令、只跑了两条。

五件的产物都能 `test -e`；下表是判在不在场的清单（基线读数取自 `d563c0f1`，未生成的是 1）：

| 件 | 产物（仓内路径） | 根 | 基线在场 |
| --- | --- | --- | --- |
| 机械自检 | `quality/evidence/build-code/P21/selfcheck.txt` | 任务 | 未生成，真跑后必须 0 |
| 贴卡要点 | `quality/evidence/build-code/P21/display.md` | 任务 | 未生成 |
| 双路审 | `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路）＋`quality/reviews/P21-disposition.md` | 任务 | 异源拒绝原件 3 份在场；同源路未生成 |
| 陌生人首步回放 | `quality/evidence/build-code/P21/stranger-replay/` | 任务 | 未开；P7 的旧答在 `quality/evidence/build-code/P7/spec-maker-3-stranger-replay/` |
| 落正本＋对账 | `decision-log.md` 的 `## 6. 证据索引` 追加行＋`quality/evidence/build-code/P21/reconcile.md` | 材料／任务 | `E-037` 在场；本卡追加行与 reconcile 未生成 |

## 怎么验证？

**顺序按任务号 T001→T010，每个任务内部先建断言再改实现**（不是「先改文件再补用例」——
2026-12-04 陌生人步进者指出原写「先改 `unit-kernel`…最后补用例」与本卡 T001 的「先建断言」直接矛盾，
也违反本卡自己「改前必须因具名断言失败」那条）：
**首改哪一处，说死在这里，不许另说**：**先改 `tests/contract/p4-unit-roles.test.mjs` 建 `B13` 断言**（它会红），
**再改 `skills/unit-kernel/SKILL.md` 加 R13 行与「单元四个必做动作」节**（转绿），
然后才轮到另四支的指针与产物行。顺序固定为「**测试文件 → 内核 → 五支**」，
依据是本卡 T001 动作①（先建断言）与本节「改前必须因具名断言失败」。
再按 T002→T010 逐任务推进，每个任务都先建/改断言跑红、再改实现跑绿。
（2026-12-04 第二轮陌生人步进者指出：原写「T001 先在内核加 R13…并在同批内先建断言」，
两个「先」并存，读者按语序与按动作编号得到不同的首改对象。已按上面一行说死。）
每一步都先跑该步的 `RED/GREEN 门禁命令`：改前必须因具名断言失败（RED），改后同一命令退出 0（GREEN）；
`RED 由 setup 失败产生` 不算 RED。
本卡只证结构事实（四名在不在、路径打开得开、字段名一处、承接列指不指得到），
**不证明四个动作真做到**——那一面由「验收 3」的人读回放判，字符串命中不许当动作完成。

- **风险**：把「补了路径字符串」当「产物产得出」；把「四名都命中」当「四个动作真做」。
- **影响**：五支技能与三份模板的读者会同时换写法，任何一处漏改都会让陌生人回放卡在某一句。
- **缓解**：每张任务卡各自带一条可跑断言；`spec-analyze` 的「无源增量」块对本卡逐产出物核一次。
- **回滚（2026-12-04 异源审查 finding 7 修正）**：**禁止 `git checkout <旧 commit> -- <path>`**——那会把同一批共享路径上 P10／P14 等前写者的交付一起覆盖掉，也与「只回退自己的 hunk」冲突。
  改为：①本卡每个文件在施工前存一份自己的 diff（`git diff -- <path>` 存档）；②回滚按该 diff 反向撤回**本卡的 hunk**，不碰他人 hunk；③撤回冲突时停写，交该路径前写者处理；④回滚后**重读完整文件**并重放受影响判据（不假设撤回后就是旧字节）。
  最小可撤单元是单张任务卡的 hunk；不可逆步骤：无。
- **补救与交接**：某文件被后写者抢先时，回该路径前写者（P1／P7／P8／P9／P10／P14）补同一件再重读当前字节；
  承接人=`p21-writer`；截止=本卡收口前。
- **触发条件**：`git status` 出现本表以外的路径被改，或任一步的 GREEN 命令由红转绿的同一个提交里包含别卡 hunk。
- **预演失败**：①`p21-writer` 在 T002 落盘前发现 `spec-maker` 已被 P10 之后的会话改过——信号是
  `git diff --stat skills/spec-maker/SKILL.md` 多出非本卡 hunk，动作是停下 T002、回 P10 原写主补交界句；
  ②`p21-judge` 在验收 2 打开 `phases/P9-T5.md` 时发现路径打不开——信号是产物行的路径指向不存在的卡，
  动作是判该步未交付、回 T002 补真实路径；③T006 删导读后 `pnpm exec vitest run tests/contract/check-stage-steps.test.mjs`
  从 237 绿变红——信号是 `build-plan` 两处消费点读不到 `#八步`，动作是回滚该 hunk、改指针与删导读同批做。

## 下一消费者拿什么继续？

- **下游**：P22 拿「四个动作的正文位置」与「每步产物带的路径形状」，把门的判据编码成坏材料必红；
  P23 拿「字段名唯一家」与「写集列写法」，算冲突图与并行组。
  残余/未闭环：`spec.md#Appendix A` 的 AC-ROUTE-027 **已于 2026-12-03 追加**（不再是缺口）；`p4-unit-roles` 基线 3 红仍未修——按判据「用例级」处理，不要求整文件转绿（见机器字段）。
- **没有可交接的已核实事实时**：不适用——本卡交回的是真实字节与两份原件。
- **下游角色（P22 T004 的模板三句之一，2026-12-04 补：陌生步进者指出本卡只写阶段不写角色、也没写独立性）**：
  `P22 卡的作者`｜**独立性怎么保证**：他没写过 P21 卡、没参与 P21 实施，只读本卡「四个动作的正文位置」与产物路径形状，不代判 AC-ROUTE-027｜
  **接受动作与产物路径**：他把门的判据编码成九份坏材料，产物落 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`。
  另一位 `P23 卡的作者`｜独立性同上（没写过本卡）｜接受动作是拿「字段名唯一家」与「写集列写法」算冲突图与并行组，产物落 `quality/evidence/build-code/P23/acceptance/AC-ROUTE-029/`。
- **陌生人步进（P22 验收 3 撞出）修了五处，逐处记**（2026-12-04）：
  ①「开始前读什么」第 1 行原写「改**七个**步骤的产物行」——7→12 步迁移残留，已改 12 步并注明 `bc42d684`；
  ②**起点自相矛盾**（最要紧）：T001 末尾写「原写『先写 R13，再写指针，最后写断言』与『先建再跑红』自相矛盾，
  **已按先红后绿改正**」，而「怎么验证？」那段**仍写「先改…最后补用例」**——**卡说已改正、实际没改**。
  已改成「顺序按任务号 T001→T010，每个任务内部先建断言再改实现」；
  ③三处 `grep -c 'B13'` 写 0 **没写时点**（现在跑是 1，用例已由本卡建出）→ 三处都加「`4a21f888^` 时点」前提，
  并写明落盘后是 1、复现要先 `git show` 取旧字节（N-050）；
  ④缺「回放钉 sha」规定 → 已补（见下一条）；
  ⑤下游只写阶段不写角色 → 已补三栏。
  **另一条固有局限，不是缺陷**：P22 验收 3 让陌生人「真走出第一步」，但本卡**已经实施了**——
  第一步早已由 `4a21f888` 做完、RED 也不在了。**拿一张已完成的卡去测「陌生人能不能走出第一步」本身不成立**，
  这是那边 AC 的设计局限，不是本卡写错了。
- **回放钉 sha（同模板三句之一，2026-12-04 补；同日按第二轮步进者意见改）**：回放对象就是交付对象。
  ①**交付文件集合在这里说死，不许读者各自并表**。**2026-12-04 第二次修正**——
  上一版的算式（「修改表 24 行 + 3 个代码文件 = 30」）**自相矛盾，已删**：
  实测修改表按行数是 **22 行**、按「四个 `steps.json` 逐份计」是 **25 路径**（与本卡 `:220` 自己写的
  「二十五个路径」一致），25＋3＝**28**，算不出 30；而且它点名的 `runtime/stage/stage-content-contracts.mjs`
  **本卡从来没改过**（改它的是 P22／P23 的提交），不该在这份集合里。
  **正确的集合以清单原件为准**：`P22/acceptance/AC-ROUTE-028/face-3/consumer-run/files-sha256.txt`（**30 条**），
  构成实测为：**14 份技能与模板 + 9 个 workflow 文件（含 4 个 `steps.json`）+ 5 个测试文件 + 2 个代码文件**＝30。
  回放与落正本各对**这一份清单**逐个 `shasum -a 256`，两批逐文件相等。
  （第一版写「实际交付的那几个文件」，步进者指出读者并法不同；第二版给了算式但算式错；
  第三版——本版——改为「以清单原件为准 + 给出实测构成」，不再让读者自己算。）
  ②**两批 sha 必须逐文件相等**；③落正本后查 `git status --porcelain -- <该清单>`，
  非空则逐条写差异与理由；④**不用 `git rev-parse HEAD` 相等代替**——同一 HEAD 下未提交文件可任意变化。
  **三个 sha 的实测值（2026-12-04，会随后续提交变化，读时必须带时点）**：
  实现交付 `4a21f888`（02:36:25）／卡最后变更 `6937ddc6`（06:57:00）／当时 HEAD `faaa7e42`（07:03:53），三者互不相同。
  **原自记「卡最后变更 `0c573a77`」已过期**（那是 05:58:24，其后 `fbe0a98d` 06:52:28 与 `6937ddc6` 06:57:00 都改过本卡），
  已按上面这行更正——这类读数必须带时点，否则换个人读就是另一个 commit。

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-036；包 13 D-10；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/decision-maker/SKILL.md:210-330` 的四动作正文；`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/run-phase/SKILL.md` 当前字节；`tests/contract/p4-unit-roles.test.mjs` 当前用例
- **文件 / 符号**：`skills/unit-kernel/SKILL.md`（新增 R13）、五支 `SKILL.md`（各一句指针）、`tests/contract/p4-unit-roles.test.mjs`（新用例 `B13`）；符号 `R13 单元四个必做动作`
- **动作（顺序固定，先红后绿，不许倒）**：
  ① **先建断言**：在 `tests/contract/p4-unit-roles.test.mjs` 新增用例 `B13`（断言五支各命中四个动作名并指到 R13），
  这一步**不改任何技能正文**；
  ② **跑红**：`node --test --test-name-pattern=B13 tests/contract/p4-unit-roles.test.mjs`——
  改前（`4a21f888^` 时点）**`grep -c 'B13'` = 0**，零匹配会印 `pass 1 / fail 0`，那是「没跑」不是红；**落盘后同一命令得 1**，复现时先 `git show 4a21f888^:tests/contract/p4-unit-roles.test.mjs | grep -c B13`
  （陌生人实测复现）；建出用例后才真有红；
  ③ 写 `unit-kernel` 的 R13 正文；
  ④ 五支各加一句同措辞指针；
  ⑤ **跑绿**：同一 `-t` 命令转绿；再核另外 3 条既有红（B5／B12／四阶段）条数未变。
  **原写「先写 R13，再写五句指针，最后写断言」与「先建再跑红」自相矛盾，已按先红后绿改正。**
  不改四支方法正文，不加脚本。
- **使用场景**：`p21-writer`｜本卡最后变更落盘后｜`skills/unit-kernel/SKILL.md`｜五个技能各命中四个动作名并指到 R13｜不判动作真做到
- **输出 / 失败**：R13 可读、五句指针同措辞；失败信号是某支只换措辞、或第三处出现第二份正文
- **边界 / 禁止改动**：不改四支技能的方法正文与判据、不改 `spec.md`、不改另外 20 张卡。
  **但 `skills/unit-kernel/SKILL.md` 里所有「只有 R1–R12」的表述必须同批改**——
  实测该文件 `:450` 的十列风险表写着「本内核只有 R1–R12」；新增 R13 后这句立刻变成假话，
  且它正是「条号指错」这一类缺陷的判据本身。**漏改它 = 本卡自己造出一条新缺陷。**
  同批要改的位置：`:450` 那一行，以及全文 `grep -n 'R1–R12\|R1-R12'` 命中的其余处（改后重跑该 grep 应为 0 命中）。
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；不测行为面（本任务无运行行为）
- **场景 / 夹具或服务**：正例是改后五支真实字节；反例是把 `spec-maker` 的四个动作名改成一个同义词，断言必须失败
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern=B13 tests/contract/p4-unit-roles.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0（只判 B13 用例；整文件基线 3 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P21-FOUR-ACTIONS；断言「五支各命中四个动作名」在改前必须失败（当前 `spec-maker` 只命中 2）
- **GREEN 判定器**：ORACLE-P21-FOUR-ACTIONS；五支各命中四个动作名且都含 `unit-kernel` 的 R13 锚；反例是把其中一支的动作名改成同义词后仍须红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/`（改前改后两份原件）
- **覆盖上限**：只证名字与指针在场，不证四个动作被真做
- **停止 / 恢复**：`p4-unit-roles` 基线已有 3 红（B5、B12、四阶段）时，按「基线红与本卡红分开记」处理：只核本卡新增用例的红绿，不把基线红算进本任务
- **完成**：前置（不作完成条件）：命令可跑、输出可读。完成条件（只写效果）：五支各命中四名、
  反向用例失败、`spec-maker` 与 `task-maker` 不低于另三支；语义面由验收 3 的人读回放判，未执行记 `incomplete`

### 任务 2：每一步的产物行带一个能打开的路径，自核正文只留一处

为什么做：产物只有名字，卡就流进证据目录；三支自核各有说法，作者不知道核哪一份。
交付什么：`skills/material-writing/SKILL.md`（`## 产物行与落点` 与自核正文）；五支每步 `产物` 行带仓内相对路径，三支只留指针。
失败信号：出现「本次接包记录」这类没有落点的产物名，或自核正文出现在第二处。
谁在什么时候用：`p21-stranger-writer`｜写第一张卡的第 1 步时｜`skills/spec-maker/SKILL.md`｜每步产物能打开｜不判产物内容。
不做什么：不删步（删步会触发 `dispatch.mjs:474-478` 的 ≥7 门槛，见本卡 12 步表末段；现为 12 步，删到 7 以下才会撞门，正常改造不会）。
前置：T001 的 R13 节名；本卡「spec-maker 12 步的产物行改造对照」表（12 行，不是 7 行）。
怎么做：按对照表逐行改五支的产物行；把自核正文搬进 `material-writing` 并给可观察形状；三支改指针。
**N-018 必须有真正的拒绝入口，不能只「把自核正文集中到一处」（第四轮 finding 2）**：
现在只证明「有人主动做了一次自检」，证明不了「绕过自检就交不出去」。
**拦截点＝已有的公共材料发布路由 `run --action=draft`**（不是新造检查器）：
发布草稿时，若**对应的自核原件不存在、或自核之后正文又被改过**（自核原件记录的字节摘要 ≠ 当前待发布字节），**拒绝发布并报 `SELFCHECK_MISSING` / `SELFCHECK_STALE`**，给出自核原件的期望路径与 owner。
**两个负例必须各跑一次**：①**不做自核直接发布** → 必须被拒（`SELFCHECK_MISSING`）；②**自核后改正文再发布** → 必须被拒（`SELFCHECK_STALE`）。两个都不被拒即判本任务未解决。
**写集说明（第四轮我写得太含混，第五轮 finding 3 要求落到实处）**：`run --action=draft` 的实现存在——`tools/cli/stage-runtime.mjs:2693` 的 `run: ["draft", "execute"]` 与 `:2713` 的 `draft` 参数集。**所以「要拒绝」必须改三处，不能只在文档里声明**：
① `tools/cli/stage-runtime.mjs` 的 draft 分支加自核校验（`SELFCHECK_MISSING`／`SELFCHECK_STALE`）；
② 对应行为测试（在 `tests/contract/stage-runtime-*.test.mjs` 里新增用例，先写用例跑红）；
③ `skills/material-writing/SKILL.md` 写清自核原件的**期望路径**与**字节摘要格式**。
**这三处都已加进本卡写集**（见「修改」表与索引写入集）；**若实施时发现还需改别的 `runtime/` 文件，停该步回 lead 扩写集，不许越权改。**
**若不愿意扩写集**（它会让本卡从纯文档卡变成代码卡），**唯一的替代是把 N-018 从本卡已承接范围移除**，并在 `decision-log.md` 记明移交给哪个包——**不许保留「已承接」却既不改代码也不给拒绝入口**（那是假绿）。
怎么验收：`node --test tests/contract/p8-method-readback.test.mjs` 退出 0，且新断言逐条打开产物行的路径。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/`；不证产物内容对。
下游：T007 在 **第 5 步（派 spec 写者并核交付）** 上加写者身份与交付件路径——**不是第 4 步（澄清）**；P22 用同一路径形状编门。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-018、N-019、N-037；包 13 D-2、D-3、D-11；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：本卡「**12 步**的产物行改造对照」表；`skills/material-writing/SKILL.md` 的现行自核段；五支技能当前字节
- **文件 / 符号**：`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/decision-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/material-writing/SKILL.md`；符号 `交付前自核`、`## 产物行与落点`
- **动作**：开发范围是六份 `.md` 的产物行与自核两处。**先按对照表改 spec-maker 的 12 行**（不是 7 行；`bc42d684` 已把该技能改成 12 步，只改前 7 行会漏掉后 5 步的产物约束），再改另四支，
  再搬自核正文，最后核 `steps.json` 里对步骤号的字面引用是否需要同批改。
- **使用场景**：`p21-stranger-writer`｜写卡第 1 步结束时｜`skills/spec-maker/SKILL.md`｜产物行给出一条能打开的仓内路径｜不判产物内容对
- **输出 / 失败**：五支每步都有可打开路径、自核正文一处；失败信号是仍出现「一份文件」「本次记录」这类无落点名
- **边界 / 禁止改动**：不改步骤方法与判据、不改 `dispatch.mjs` 的门槛、不建新文件
- **依赖**：T001
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是改后五支真实字节；反例是把 `spec-maker:96` 改回「一份独立 Phase 文件」，断言必须失败
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-PRODUCT-PATH；断言「每步产物行含仓内相对路径」在改前必须失败。**原写的「当前 7 行 0 条含路径」与后来的「12 行 2 行不含」都失效**：实测 `grep -c '^- \*\*产物\*\*：' skills/spec-maker/SKILL.md` = **12**、**12 行全部含路径**（2 行是路径不在行首的写法，被误判成「不含」）。**所以 RED 落在另四支的 0 行产物上**——断言改成「五支各自的步数 = 各自的产物行数，且每行含可打开路径」，改前因四支为 0 而失败，改后 12/7/8/10/8 全含
- **GREEN 判定器**：ORACLE-P21-PRODUCT-PATH；五支每步产物行含一个可打开路径且写清根；反例是只补 `<路径>` 占位符，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/product-lines.md`
- **覆盖上限**：只证路径字符串可打开，不证产物内容正确
- **停止 / 恢复**：某路径在 `specs/` 下尚不存在时，写路径模板（`specs/<task-id>/…`）并按「模板不算实物」记缺口，不编一个假路径
- **完成**：前置：命令可跑。完成条件：五支产物行全含路径、自核一处、反例红；语义面归验收 3

### 任务 3：字段名只有一处定义，照样例抄出来就合规

为什么做：同一字段两个名字，两处由不同包维护；照 `prd-template` 抄的人抄不出 `spec-task` 要的判据。
交付什么：`skills/spec-task/SKILL.md`（唯一家）；`skills/spec-task/templates/task-template.md`、`skills/spec-plan/SKILL.md` 只引；`skills/spec-prd/templates/prd-template.md` 补证据落点 5 处。
失败信号：两个名字都还是定义；样例与判据仍不同源。
谁在什么时候用：`p21-copier`｜写第一张任务卡时｜`skills/spec-task/templates/task-template.md`｜照抄产出能过 `spec-task` 判据｜不判两个名字是否有意区分。
不做什么：不改 `spec-task` 的六字段判据内容；不合并两个概念。
前置：`spec-task/SKILL.md:44-115` 与 `task-template.md:40` 当前字节。
怎么做：定唯一家 → 改两处指针 → 按 `spec-task` 的 5 处要求补 `prd-template` → 用照抄件跑一次判据。
怎么验收：`node --test --test-name-pattern='P21 字段名唯一家' tests/contract/p8-method-readback.test.mjs`——改前红（当前两处定义）、改后绿；断言「`前置依赖` 只在一处定义为正文」。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/`；不证两个概念该不该合并。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-021；包 13 D-4；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/spec-task/SKILL.md:44-115`；`skills/spec-task/templates/task-template.md:40`；`skills/spec-plan/SKILL.md` 引用处；`skills/spec-prd/templates/prd-template.md`
- **文件 / 符号**：`skills/spec-task/SKILL.md`、`skills/spec-task/templates/task-template.md`、`skills/spec-plan/SKILL.md`、`skills/spec-prd/templates/prd-template.md`；符号 `前置／依赖`、`证据落点`
- **动作**：定 `spec-task` 为唯一家 → 改 `task-template:40` 与 `spec-plan` 为指针 → 补 `prd-template` 5 处 → 抄一份样例跑判据
- **使用场景**：`p21-copier`｜写第一张任务卡时｜`skills/spec-task/templates/task-template.md`｜照抄出来的卡能过 `spec-task` 判据｜不判两名字是否故意区分
- **输出 / 失败**：一处定义、样例与判据同源；失败信号是两处都还是定义
- **边界 / 禁止改动**：不改六字段判据内容、不改 `spec-task` 的证据类型定义
- **依赖**：无（可与 T002 并行，写集不重叠）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是照 `prd-template` 抄出的样例；反例是保留两个名字的定义，断言必须失败
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P21 字段名唯一家' tests/contract/p8-method-readback.test.mjs`
  （**原写 `review-materials-contract.test.mjs`，不在本卡写集**，照它执行要么跳过断言、要么越权改文件；本卡把该断言迁到已拥有的 `p8-method-readback.test.mjs`——它本来就读技能与字段，是这个断言的正确落点）
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-ONE-FIELD-NAME；断言「`前置依赖` 只在一处定义为正文」在改前必须失败（当前两处）
- **GREEN 判定器**：ORACLE-P21-ONE-FIELD-NAME；两名字只一处定义、`prd-template` 有 5 处证据落点、照抄件能过判据；反例是把指针改回同名定义，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/copy-run.md`
- **覆盖上限**：只证名字一处与样例同源，不证判据内容对
- **停止 / 恢复**：`prd-template` 若被 P19 后写者占用，回该路径前写者补同一处再重读
- **完成**：前置：命令可跑。完成条件：一处定义、样例合规、反例红

### 任务 4：承接表能指到「由哪一步产生」

为什么做：承接是承诺、产生是事实，卡里只有承诺。
交付什么：`skills/spec-plan/templates/phase-template.md`（承接表加「由哪一步产生」列）；`skills/spec-plan/SKILL.md` 写死效果型需求的写法。
失败信号：列在但填「见实施阶段」；效果型需求硬塞给单一步骤。
谁在什么时候用：`p21-judge`｜审承接表那一刻｜`skills/spec-plan/templates/phase-template.md`｜每条需求指到真实步骤或一组步骤加读数｜不判那一步做得好不好。
不做什么：不改承接表其它四列，不改 `decision-log` 的需求正本。
前置：`phase-template.md` 现有承接表；P7／P8／P9／P14 四个前写者已交回。
怎么做：加列 → 写判法两条 → 用本任务自身 19 条需求试填一次，指不出的当场发现。
怎么验收：`node --test tests/contract/p8-method-readback.test.mjs` 退出 0，加断言「承接表含该列且有空指反例」。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/`；不证步骤内容对。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-028；包 13 D-5；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/spec-plan/templates/phase-template.md` 承接表；`skills/spec-plan/SKILL.md` 同节
- **文件 / 符号**：`skills/spec-plan/templates/phase-template.md`、`skills/spec-plan/SKILL.md`；符号 `由哪一步产生`
- **动作**：加列 → 写两条判法（效果型需求指到几步共同产生加读数；空指判不通过）→ 用本卡 19 条需求试填
- **使用场景**：`p21-judge`｜审承接表那一刻｜`skills/spec-plan/templates/phase-template.md`｜每条承接需求指到真实步骤｜不判步骤质量
- **输出 / 失败**：列在且能指到步骤；失败信号是填「见实施阶段」也能过
- **边界 / 禁止改动**：不改承接表其它列、不改需求正本
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是本卡 19 条试填；反例是「由哪一步产生」填「见实施阶段」，必须判不通过
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-SOURCE-STEP；断言「承接表含「由哪一步产生」列」在改前必须失败
- **GREEN 判定器**：ORACLE-P21-SOURCE-STEP；列在、两条判法在、空指反例判不通过；反例是只加列名不写判法，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/table.md`
- **覆盖上限**：只证能指到，不证指得对
- **停止 / 恢复**：`phase-template` 四前写者未全交回时停该面，回原写主补交界句
- **完成**：前置：命令可跑。完成条件：列与判法在、空指反例红、本卡 19 条能指到

### 任务 5：意图不合格就停在本步，意图形态固定四件

为什么做：意图锚全仓 0 处被下游消费；三个技能已有「读意图表」一句，仍没人判它合格。
交付什么：`skills/task-breakdown/SKILL.md#intent-translation` 一处判据正文（四件形态＋信息不对称）；四技能第一步各一句「不合格即停」。
失败信号：四处只加了一句「请先看意图」；判据写成四条清单而无正例。
谁在什么时候用：`p21-gate-reader`｜开工第一步｜`skills/task-breakdown/SKILL.md#intent-translation`｜不合格停在本步并退回写需求的人｜不判意图写得好不好。
不做什么：不新建门或检查器；不把「写得不够好」纳入拒绝范围。
前置：四技能第一步的现有入口句（`task-maker:315`、`decision-maker:132`、`phase-maker:74`，`spec-maker` 为 0）。
怎么做：改一处判据正文 → 四技能各加一句 → 用一份不合格意图试停一次，用一份合格意图试过。
怎么验收：`node --test tests/contract/p8-method-readback.test.mjs` 退出 0，加断言四处第一步都有「不合格即停」且都指同一锚。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/`；不证门真拦住（那是验收 3 的负例）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-030、N-031、N-032；包 13 D-7、D-8、D-9；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/task-breakdown/SKILL.md#intent-translation`；四技能第一步现句
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/decision-maker/SKILL.md`、`skills/phase-maker/SKILL.md`；**另加真实接线两处：`skills/decision-maker/scripts/dispatch.mjs`（现有校验点，见 :26/:32/:36/:42/:51/:55 的 `process.exit(1)` 形状）与 `tests/contract/p8-method-readback.test.mjs`（行为用例）**；符号 `#intent-translation`、`不合格即停`、`INTENT_GATE_UNQUALIFIED`
- **动作**：改一处判据正文 → 四技能第一步各加一句 → **接进 dispatch.mjs 能退非零的校验**（第六轮 finding 1：只写四句文字不构成门）。
  ① 改一处判据正文（四件固定、每节一到三句、第 3 件为信息不对称并给正例）；
  ② 四技能第一步各加一句指针；
  ③ **在 `dispatch.mjs` 现有校验链里加一条**：派发请求带的意图若不满足四件（缺件／某件为空／某件只有占位词），**`process.exit(1)` 并报 `INTENT_GATE_UNQUALIFIED`**，指出缺哪一件——**复用现有退出形状，不新建检查器**；
  ④ 在 `p8-method-readback.test.mjs` 加一条行为用例：**喂一份缺件的假意图给 dispatch，必须退出非零并报该码**；
  ⑤ **不做 ③④ 就等于没做本条**：只加句子的话，作者照旧能拿不合格意图继续设计。
- **使用场景**：`p21-gate-reader`｜开工第一步｜`skills/task-breakdown/SKILL.md#intent-translation`｜不合格停在本步并退回写需求的人｜不判意图写得好不好
- **输出 / 失败**：一处判据、四处入口、**一条能退出非零的真实校验**；失败信号是四处只有提醒没有停、或 dispatch 收到缺件意图仍退 0
- **边界 / 禁止改动**：不新建检查器、不改四技能其余步骤、不把「写得好不好」纳入
- **依赖**：T002（第一步的产物行先有路径）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是一份四件齐的意图（dispatch 退 0）；反例是一句换说法的「假意图」与一份缺第 3 件的意图，**两者喂给 dispatch 都必须退非零并报 `INTENT_GATE_UNQUALIFIED`**
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-INTENT-GATE；断言「四个技能第一步各有一句不合格即停」在改前必须失败（当前一处也没有）
- **GREEN 判定器**：ORACLE-P21-INTENT-GATE；四处入口各一句且都指同一锚；反例是只加「请先看意图」，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/intent-gate.md`
- **覆盖上限**：证到「dispatch 收到不合格意图会退非零」为止；**不证作者不会绕过 dispatch 手写文件**（那不在本卡范围）
- **停止 / 恢复**：判者已点名 `p21-intent-gate-judge`（要求：没写过这四条意图、没参与本卡设计）；该判者未到前记 `incomplete` 并写 owner=lead
- **完成**：前置：命令可跑。完成条件：一处判据、四处入口、**dispatch 对两种假意图各退非零一次**（原件留 `face-3/intent-gate/`）、负例由验收 3 判

### 任务 6：一份文件里不许有两套带编号的步骤

为什么做：`phase-maker` 同时有七步导读与八步正文，读者被迫当裁判。
交付什么：`skills/phase-maker/SKILL.md` 只剩一份带编号步骤；`workflows/build-plan/SKILL.md` 两处消费点同批改；冻结断言复核。
失败信号：导读改成「不含编号但仍是七条」，读者仍读成第二套。
谁在什么时候用：`p21-stranger-reader`｜第一次打开 `phase-maker`｜`skills/phase-maker/SKILL.md`｜只看到一份带编号步骤｜不判导读有没有用。
不做什么：不删八步正文；不改 `#八步` 锚名（冻结测试点名它）。
前置：`phase-maker:50`、`:93-94`；`build-plan/SKILL.md:20`、`:152`。
怎么做：读两处消费点 → 把导读改成不带编号的目录或删 → 同批改消费点 → 跑冻结测试。
怎么验收：`node --test --test-name-pattern='P21 一份步骤清单' tests/contract/p8-method-readback.test.mjs`——改前红（当前两套）、改后绿；断言「`phase-maker` 只有一份带编号清单」。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/`；不证导读的信息有没有丢。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-017；包 13 D-1；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/phase-maker/SKILL.md:38-100`；`workflows/build-plan/SKILL.md:20`、`:152`；`workflows/make-decision/steps.json` 与三个 `flows/*/steps.json`
- **文件 / 符号**：`skills/phase-maker/SKILL.md`、`workflows/build-plan/SKILL.md`、四份 `steps.json`；符号 `#八步`
- **动作**：判导读去留 → 删或去编号 → 同批改两处消费点 → 跑 `check-stage-steps` 与 `p8-method-readback` → 核步骤号字面引用
- **使用场景**：`p21-stranger-reader`｜第一次打开 `phase-maker`｜`skills/phase-maker/SKILL.md`｜只看到一份带编号步骤、不用选｜不判导读有没有用
- **输出 / 失败**：一份编号清单、两处消费点可打开；失败信号是导读改成「无编号但仍是七条」
- **边界 / 禁止改动**：不删八步正文、不改 `#八步` 锚名、不改 `dispatch.mjs` 门槛
- **依赖**：T001（四动作指针先落，避免同段两次改）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是改后 `phase-maker` 全文；反例是把导读改成「不带编号的七条」，断言必须仍红
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P21 一份步骤清单' tests/contract/p8-method-readback.test.mjs`
  （**原写 `check-stage-steps.test.mjs`，不在本卡写集**；且该文件同时被 P22／P24 写，加进来会造出三方写序。断言迁到本卡已拥有的 `p8-method-readback.test.mjs`）
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-ONE-STEP-LIST；断言「`phase-maker` 只有一份编号清单」在改前必须失败（当前两套）
- **GREEN 判定器**：ORACLE-P21-ONE-STEP-LIST；一份编号清单、两处消费点可打开；反例是无编号七条，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/step-list.md`
- **覆盖上限**：只证一份清单与消费点可读，不证导读价值
- **停止 / 恢复**：`build-plan` 两处消费点读不到 `#八步` 时回滚该 hunk，指针与删导读同批做
- **完成**：前置：命令可跑。完成条件：一份清单、消费点可读、反例红、陌生人回读由验收 1 判

### 任务 7：spec 与 prd 交给专职写者，第 5 步产物写「写者身份＋交付件」

为什么做：一个人兼写 spec 与 Phase，`spec-specify` 的标准反而没人在乎。
交付什么：`skills/spec-maker/SKILL.md` **第 5 步**（派 spec 写者并核交付）与 `skills/task-maker/SKILL.md` **其真实编号对应的写者步**的产物行写「写者身份＋交付件路径」（**spec-maker 是第 5 步，不是第 4 步——第 4 步是澄清**；实施时按各文件当前真实编号核，不套用）；`workflows/make-decision/flows/normal/SKILL.md` 与 `flows/planning/SKILL.md` 写明何时派。
失败信号：产物行只有路径没有身份，或只有身份没有路径。
谁在什么时候用：`p21-dispatch-reader`｜主会话要派 spec 写者那一刻｜`workflows/make-decision/flows/normal/SKILL.md`｜能看到何时派、派谁、交回什么｜不替写者定内容。
不做什么：不新增技能文件；不改 `spec-specify`／`spec-prd` 正文。
前置：T002 的产物行改造。
怎么做：改两处产物行 → 两条路线各加一句派发时机 → 核 `steps.json` 首句不出现第二份正文。
怎么验收：`node --test tests/contract/p8-method-readback.test.mjs` 退出 0，加断言两处产物行含身份与路径。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/`；不证写者真专做（那是执行面）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-035；包 13 D-12；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/spec-maker/SKILL.md:81-99`、`skills/task-maker/SKILL.md` 第 5 步；`workflows/make-decision/flows/normal/SKILL.md`、`flows/planning/SKILL.md`
- **文件 / 符号**：`skills/spec-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`；符号 `写者身份`
- **动作**：改两处产物行 → 两条路线各加一句派发时机 → 核 `steps.json` 首句
- **使用场景**：`p21-dispatch-reader`｜主会话要派 spec 写者时｜`workflows/make-decision/flows/normal/SKILL.md`｜看得到何时派、派谁、交回什么｜不替写者定内容
- **输出 / 失败**：两处产物行含身份与路径；失败信号是缺任一件
- **边界 / 禁止改动**：不新增技能文件、不改 `spec-specify`／`spec-prd` 正文
- **依赖**：T002
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是改后两处产物行；反例是只写路径不写身份，断言必须失败
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-SPEC-WRITER；断言「**第 5 步**产物行含写者身份与交付件路径」在改前必须失败，**并加一条负向位置断言**：第 4 步（澄清）**不得**出现写者交付义务——即 `grep -n '第 4 步' specs/.../P21-*.md` 与 `grep -n '第 5 步'` 两条定位断言的指向必须与 `skills/spec-maker/SKILL.md` 的真实编号一致。**原写「第 4 步」是表格改顺序之前的残留**，照它实施会把写者身份写到澄清步。
- **GREEN 判定器**：ORACLE-P21-SPEC-WRITER；两处产物行两件齐、两条路线各一句；反例是只写路径，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/writer.md`
- **覆盖上限**：只证产物行与派发句在场，不证写者真专做
- **停止 / 恢复**：主会话侧两条路线被前写者占用时回该路径前写者补同一句
- **完成**：前置：命令可跑。完成条件：两处两件齐、两条路线各一句、反例红

### 任务 8：规则按读者归位，四条路线在同一位置写「派谁」

为什么做：主会话与子代理都在为对方的活操心；四条路线各在不同位置写派谁。
交付什么：`skills/unit-kernel/SKILL.md` 一处口径；五支与四阶段各留指针；`workflows/make-decision/SKILL.md` 与三个 `flows/*/SKILL.md` 同一节名各一句。
失败信号：同一规则两处都说一遍；四条路线位置仍不一。
谁在什么时候用：`p21-stage-reader`｜选完路线要派活那一刻｜`workflows/make-decision/SKILL.md` 等方法正文｜一处看到本路线派谁｜不读单元技能的方法正文。
不做什么：不搬单元特有句子；不改步骤表首句作第二份正文。
前置：`575c9f61` 实测「主会话」共 128 处：五支 51 处（decision-maker 21、phase-maker 9、task-maker 9、spec-maker 3、run-phase 9），四阶段 77 处（make-decision 21、build-plan 14、build-prd 11、build-code 31）；命令 `grep -c 主会话 skills/*/SKILL.md workflows/*/SKILL.md`。
怎么做：逐条判全部 128 处（五支 51 处逐条判；四阶段 77 处只判与单元重复的那几条，其余留）→ 能搬则搬并留指针 → 四条路线各加一句 → 口径落内核一处。
怎么验收：`node --test tests/contract/p4-unit-roles.test.mjs` 退出 0（只核本任务新增断言），加断言四条路线各有一句。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/`；不证读者体验。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T008
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-033、N-033a、N-045；包 13 D-10、D-13；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`575c9f61` 实测「主会话」分布（五支 21／9／9／3／9，四阶段 21／14／11／31）；四条路线方法正文；`skills/unit-kernel/SKILL.md`
- **文件 / 符号**：`skills/unit-kernel/SKILL.md`、五支技能、`workflows/make-decision/SKILL.md` 与三个 `flows/*/SKILL.md`；符号 `本路线派`
- **动作**：逐条判「主会话」句 → 能搬则搬并留原位指针 → 四条路线同一节名各一句 → 口径落内核一处
- **使用场景**：`p21-stage-reader`｜选完路线要派活那一刻｜`workflows/make-decision/SKILL.md`｜一处看到本路线派谁｜不读单元方法正文
- **输出 / 失败**：四条路线同位置各一句、口径一处；失败信号是同一句在两处都写全
- **边界 / 禁止改动**：不搬单元特有句、不改步骤表首句作正文、不改四阶段其它口径
- **依赖**：T001（内核先有 R13 节）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是四条路线同节名各一句；反例是把同一句在阶段与单元各写一遍，断言必须失败
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='规则按读者归位' tests/contract/p4-unit-roles.test.mjs`
  （**用例名尚未存在，本任务先建**：**在 P21 落盘前（`4a21f888^` 时点）** 实测该文件里 `grep -c '规则按读者归位'` = 0、`B13` 也 = 0——两者都是**本卡新建**的用例；**落盘后两者都非 0**，复现须带时点。零匹配时 `node --test` 会印 `pass 1 / fail 0` 的假绿，所以必须先建用例再跑红。）
- **预期退出码**：RED nonzero；GREEN 0（只判本任务新增用例，用例名须含「规则按读者归位」；整文件基线 3 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P21-READER-SPLIT；断言「四条路线同一节名各有一句本路线派谁」在改前必须失败
- **GREEN 判定器**：ORACLE-P21-READER-SPLIT；四句同措辞同节名、内核口径一处；反例是两处都写全，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/reader-split.md`
- **覆盖上限**：只证位置与措辞，不证读者真不用翻第二份
- **停止 / 恢复**：某句搬走后原位置变得读不通时，保留原句并在相邻处加指针，不删成空白
- **完成**：前置：命令可跑。完成条件：四句同位置、口径一处、反例红

### 任务 9：有效审后改卡不追签，编号引用改节锚

为什么做：改一个字就重发一次审，永远收敛不了；16 处编号引用会集体过期且不产生红字。
交付什么：`skills/unit-kernel/SKILL.md` 与 `skills/wh-review/SKILL.md` 各一句「不追签」与 `target_commit` 口径；16 处「第 N 问／第 N 条」改节锚。
失败信号：仍规定改卡重发；改了节锚但引用点没改。
谁在什么时候用：`p21-author`｜有效审后改了一个字那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch`｜只做受影响面定向复验｜不设轮次上限。
不做什么：不加轮次上限字段；不删审查原件。
前置：`575c9f61` 实测「第 N 问」类引用 16 处（旧读数 24 已过期，以本卡实测为分母）。
怎么做：改两句口径 → 逐处把编号引用换成节锚 → 留一条可重算的对账命令。
怎么验收：`node --test --test-name-pattern='P21 不追签与节锚' tests/contract/p8-method-readback.test.mjs`——改前红（当前 16 处）、改后绿；断言「审查入口不出现新增『第 N 问』编号引用」。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/`；不证审查质量。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T009
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-043、N-044；包 13 D-13；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/wh-review/SKILL.md#author-review-dispatch`；`575c9f61` 的 16 处编号引用清单
- **文件 / 符号**：`skills/unit-kernel/SKILL.md`、`skills/wh-review/SKILL.md`、`skills/decision-maker/SKILL.md`、被引用的 16 处；符号 `target_commit`、`不追签`
- **动作**：改两句口径 → 16 处改节锚 → 留对账命令（改动前后命中数对比）
- **使用场景**：`p21-author`｜有效审后改了一个字｜`skills/wh-review/SKILL.md#author-review-dispatch`｜只做受影响面复验｜不设轮次上限
- **输出 / 失败**：不追签一句、`target_commit` 一句、16 处节锚；失败信号是仍要求重发或引用点未改
- **边界 / 禁止改动**：不加轮次上限字段、不删审查原件、不改内核 R1 数字
- **依赖**：T001
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是改后节锚可打开；反例是保留「第 N 问」编号引用，断言必须失败
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P21 不追签与节锚' tests/contract/p8-method-readback.test.mjs`
  （**原写 `check-stage-steps.test.mjs`，不在本卡写集**；断言迁到本卡已拥有的 `p8-method-readback.test.mjs`）
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-NO-RESIGN；断言「审查入口不出现新增『第 N 问』编号引用」在改前必须失败（当前 16 处）
- **GREEN 判定器**：ORACLE-P21-NO-RESIGN；编号引用清零或改节锚、两句口径同节相邻；反例是改回一处编号引用，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/anchors.md`
- **覆盖上限**：只证引用形状，不证读者读得懂
- **停止 / 恢复**：某处改节锚后原文读不通时保原句加指针，不删成空白
- **完成**：前置：命令可跑。完成条件：两句口径、16 处节锚、对账命令可重算、反例红

### 任务 10：卡上的命令、数字与现场都要能复算

为什么做：命令写进就绪表才暴露不能跑；单次读数换个人读就是别的数；AC 要求本阶段不会产生的现场。
交付什么：`skills/spec-plan/templates/phase-template.md`（就绪表加「写进来之前真跑一次」与纯文档 `N/A — <理由>`；数字带命令与前提；AC 加「现场来源」）；`skills/spec-plan/SKILL.md` 同两处判法。
失败信号：命令没跑就写进表；数字只写读数；现场指不到本阶段的一步。
谁在什么时候用：`p21-ac-writer`｜填就绪表与写 AC 时｜`skills/spec-plan/templates/phase-template.md`｜每条命令带 exit 与首行、每个数字带前提、每条 AC 指到现场来源｜不新增脚本。
不做什么：不加脚本、不加字段。
前置：`phase-template.md#开工就绪表` 与验收节现文。
怎么做：加两句要求与四类反例 → 数字写法一处 → AC 六件加「现场来源」一句 → 用本卡自身试填一次。
怎么验收：`node --test tests/contract/p8-method-readback.test.mjs` 退出 0，加断言三处正文在场。
证据：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/`；不证命令真跑（那是执行面）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T010
- **来源 / FR / AC**：CARD-P21；PRD-P7；N-040、N-050、N-053；包 13 D-13、D-14、D-15；FR-ROUTE-020；AC-ROUTE-020；AC-ROUTE-027
- **输入**：`skills/spec-plan/templates/phase-template.md#开工就绪表` 与「这一 Phase 怎么验收？」；`skills/spec-plan/SKILL.md` 同节
- **文件 / 符号**：`skills/spec-plan/templates/phase-template.md`、`skills/spec-plan/SKILL.md`；符号 `现场来源`、`N/A — <理由>`
- **动作**：加就绪表两句要求与四类反例 → 数字写法一处 → AC 六件加「现场来源」→ 本卡自身试填
- **使用场景**：`p21-ac-writer`｜填就绪表与写 AC 时｜`skills/spec-plan/templates/phase-template.md`｜命令带 exit 与首行、数字带前提、AC 指到现场来源｜不新增脚本
- **输出 / 失败**：三处正文在场且本卡试填合规；失败信号是命令没跑就写进表
- **边界 / 禁止改动**：不加脚本、不加字段、不改验收六件的其余五件
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是本卡就绪表（命令均带真实 exit）；反例是写「按需验证」，断言必须失败
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P21-RECOMPUTE；断言「就绪表节含真跑一次与纯文档写法两句」在改前必须失败
- **GREEN 判定器**：ORACLE-P21-RECOMPUTE；三处正文在场、四类反例在场；反例是只加「命令要能跑」一句，必须仍红
- **证据**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/recompute.md`
- **覆盖上限**：只证写法在场，不证每条命令真跑过
- **停止 / 恢复**：`phase-template` 被 P22 同批占用时，按「一段一个写主」由本卡先写、P22 后接
- **完成**：前置：命令可跑。完成条件：三处正文与四反例在场、本卡试填合规、反例红

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。主体只有一件事：开发完成后，一个没参与写卡与实施的人，
拿改后的五支技能与一份已认意图，真写一张卡并做出第一小步。
判据不是六件齐，不是命令退 0，不是字段在场；口径同「怎么验证？」首段。
三次回放各出各的原件：陌生人写卡、负例停住、四个动作的人读面各一次，互不代替。
每条 AC 的证据落一个目录，按类型分子目录并共用同一 AC 编号。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一处。

不适用 —— 本卡没有页面、组件、布局或交互交付；写集是一组 `.md` 与四份 `steps.json`，仓库根无 `apps/`。

<a id="ac-route-027-writing-skills-replay"></a>

### 验收 1：AC-ROUTE-027 陌生人按五支技能写出一张卡，每步产物都有路径

- **判据时点**：AC 级三次回放全部完成后、由 `p21-judge` 判；不晚于 P22 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

> **AC-ROUTE-027 的完整 Task 承接表（第三轮 finding 2）**：本条由本卡全部任务卡合成承担——**T001–T010** 各自的「来源 / FR / AC」都已引用本 AC；AC 级效果（不是单任务效果）由本条三个回放面按卡末 AC-ROUTE-027 的 Done 一次判。读的人沿「AC → 本卡全部任务 → 各自证据」单向可追到底，不需要另建第二张表。


- **怎么验**：`p21-stranger-writer` 没写过本卡、没参与任何任务实施，也没写过五支技能。
  在本卡最后变更落盘后，他只拿改后的五支技能、一份已认意图与一个包目标，
  **从第 1 步走到第 12 步**（不是第 7 步——`spec-maker` 现为 12 步），交出：①一张符合模板的卡；②每步 `产物` 行给的可打开路径清单；
  ③承接表里「由哪一步产生」逐条指到的真实步骤；④他被哪一句卡住时停下的原话（没有就写「无」）。
- **测试数据从哪来**：任务根下 `quality/evidence/build-code/2026-12-03-141-intent-translations-v3.md`
  与 `2026-12-03-210-intents-n035-n039.md` 提供已认意图；包目标取 `decision-log.md` 包 13 行；
  卡模板取 `skills/spec-plan/templates/phase-template.md`。反例只用他同进程 scratch 里的副本。

- **两条必须真回放的行为面（缺一即判假绿，见 2026-12-04 异源审查 finding 2）**：

  **① N-035 专职 spec／prd 写者**：结构断言（技能里有「spec 写者」这个身份）**不能证明分工真变了**。
  必须做一次**真实派发回放**：主会话按 normal 路线派一个只读 `skills/spec-specify/SKILL.md` 的写者，
  看它是否**只交 spec 增量、不兼写 Phase**；planning 路线同样派一个只读 `skills/spec-prd/SKILL.md` 的 prd 写者，
  看它只交 PRD 增量、不兼写 task。**产物**：两次派发的请求与交付件路径、以及「它有没有碰 Phase／task」的核对记录。
  **不做这条回放，N-035 必须从本 AC 的已承接范围里移出**（不许用「技能里写了身份」代替）。

  **② N-045 谁写谁判一套口径**：`grep` 到同一句话**不能证明口径统一**。
  必须核**五支技能 ＋ 四个阶段技能**（`make-decision`／`build-plan`／`build-prd`／`build-code`）里
  「谁派测试、谁派判者、谁写 `verdict`」的说法是否**只有一套**；**用现存冲突原句作负例**

  **四阶段的实际字节（2026-12-04 实测，决定谁要改、谁不改）**：
  `grep -c '谁派测试\|谁派判者'` 四份均为 **0**——**目前没有任何一份阶段技能写过「谁派测试／谁派判者」**；
  **2026-12-04 三处读数更正**（`n045-reader` 逐处核出，本卡此处原有三处错）：
  ①`grep -c verdict` 实测 `make-decision` 0、**`build-plan` 2**（非 1）、`build-prd` 0、`build-code` 6
  ——**原写「这 7 处全是机器字段名」因此不成立**：`build-plan` 那 2 处里一处是口径句、一处是机器块；
  ②统一口径的**正本不是「`unit-kernel` R13」**——R13 是「单元四个必做动作」；
  真正的权威节是 `skills/unit-kernel/SKILL.md` 的 `## 谁写、谁判、谁签`（锚 `#谁写谁判谁签`），
  **该节没有条号**，所以四个阶段技能按「消费条款」找不到它，只能按锚名找；
  ③**`build-prd` 与 `build-code` 不是「零冲突、无需改动」**：实测两处 `谁写谁判` 命中 **0**，
  是**没有指针、自己写了一遍正文的第二权威**（`build-code:181` 还自称「原句唯一承载」）。
  **所以**：①正本落 `unit-kernel` 的「谁写、谁判、谁签」节（T001／T008 写集已含）；
  ②四个阶段技能**各需一条指针**；**`build-prd`／`build-code` 缺指针这件事本卡不修**——
  它们不在 P21 写集（加进来会与 P15／P16 形成三方写序），按「记缺口给 owner」处理：
  **owner＝P15／P16 卡作者；恢复条件＝那两卡各自加一条指向 `#谁写谁判谁签` 的指针**；
  ③若实施时发现某份阶段技能其实有第二套口径，**停该步回 T008 补写集**，不许越权改。
  **另两条实测冲突（原文对，本卡只记不修）**：
  ㈠ 卡层写「lead 指定判者」（如 `phases/P7-phase-writing.md:51`），而 `run-phase:88` 写「开发者自派」——**两句现在都在仓里**；
  ㈡ `run-phase:345` 一行内自否：「本技能不另写；本技能另有阶段级派发与收件口径……不互为第二份」。
  **写集结论**：P21 的写集里**只加 `workflows/build-plan/SKILL.md` 与 `workflows/make-decision/SKILL.md`**
  （已在），**不加 `build-prd`／`build-code`**——它们零冲突，加进来只会造出与 P15／P16 的三方写序。
  （卡上说「lead 指定」、`run-phase` 说「开发者自派」——这两句现在都在仓里，取出来当负例，
  核完必须只剩一套说法）。**产物**：九处逐处引文 ＋ 冲突原句两条 ＋ 改后只剩一套的证据。
- **怎样算通过**：四样都交得出；卡里每步产物行的路径逐个能打开（材料根或任务根，行内写清）；
  承接列没有空指；四个动作名在五支各出现一次且指向同一内核节。
  任一产物行只写名字、承接列写「见实施阶段」、或四个动作只在三支里出现，判没解决。
  同目录的下游接受记录写清 `p21-judge` 拿这张卡做了什么、产物落在 `consumer-run/` 子目录，完整路径是
  `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/consumer-run/`。
- **证据是哪一份**：本条类型是流程／方法，目录 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/`。
  `trace.jsonl` 记 **12 个步骤**的输入、完成与失败信号（按 `skills/spec-maker/SKILL.md` 的真实编号 1–12）；`result.json` 记四样交付；`consumer-run/` 是下游产物；
  `use.json` 同目录，路径是 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-1/use.json`。
- **谁判**：`p21-judge`，未参与写卡与实施的独立判者；只读上述原件与改后技能正文，判这份证据能否证明「照技能写得出卡」。
- **什么条件停手**：走不完或某步产物打不开时停该步改动，回该任务改写；缺已认意图回任务库原提供者；
  两条反假绿线：命令退 0 但输出为空即停，旧一轮证据顶这一轮即停。
- **证明哪几条需求**：N-017、N-019、N-021、N-028、N-035、N-036、N-037；AC-ROUTE-027。

  **③ 四条「只有写法没有反例」的需求，各配一个可判负例（第三轮 finding 3；不做即从已验范围移出）**：

  | 需求 | 现在的弱写法 | 必须给的负例（判者拿它验） |
  | --- | --- | --- |
  | **N-040** 命令不能只是看着能跑 | 就绪表写了命令 | 给一张就绪表含 `echo "x > y"`（shell 元字符）、一条本身红的命令、一条无输出的命令、一条不在白名单的命令——**四条必须各自被拒并报出是哪一类** |
  | **N-044** 改一处要能查出过期 | 写了「能 `grep` 出引用」 | 把共享字面改一处，**故意不同步**另两处：`grep -c` 的命中数与预期差必须被当场发现并点名未同步的位置；发现不了即判未解决 |
  | **N-050** 数字可复现 | 数字旁写了命令 | 给一个**不写 commit 前提**的数字（如「24 行」），要求换一份字节后重算得出不同数——**判者必须能说出「这数在什么前提下成立」**；说不出即判未解决 |
  | **N-053** 验收现场有来源 | 写了「现场来源」一行 | 给一条要求「真实多包业务跑一遍」而本阶段不产生该现场的验收——**判者必须指出它指不到产生步骤并判红**；指不出即本条没验 |

  四条各要一份原件（四份负例材料 + 判者的逐条结论），落 `face-2/negative/`。

### 验收 2：AC-ROUTE-027 坏意图与坏卡各撞一次，都停在被点名的那一步

- **判据时点**：AC 级三次回放全部完成后、由 `p21-judge` 判；不晚于 P22 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p21-gate-reader` 没写过本卡、没参与任务 5，也没参加过验收 1。
  在本卡最后变更落盘后，他拿两份坏材料：①一句换说法的「假意图」；②一张每步产物只写名字、承接列空指的卡。
  他按四技能的开工第一步与审查侧判据各走一次，记停在哪一句。
- **测试数据从哪来**：坏意图取任务根 `quality/evidence/build-code/P7/redesign/spec-maker/`
  下一份旧草稿（脱敏副本），坏卡取本卡验收 1 交出的卡副本；原件只读，坏例只在他同进程 scratch 里造。
- **怎样算通过**：两份都停，且都报出「停在哪一句、缺哪一件」；假意图停在第一步的「不合格即停」；
  坏卡停在产物行或承接列那一句。两份任一放行即判没解决。
  下游接受记录：`p21-judge` 据这两份停点写出「这条门判不了什么」的一段，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/consumer-run/`。
- **证据是哪一份**：本条类型是流程／方法，目录 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-2/`。
  `trace.jsonl` 记两次停点原话；`result.json` 记两份坏材料与判词；`use.json` 同上目录。
- **谁判**：`p21-judge`，与验收 1 同一判者；判这次只读 face-2 原件，不读 face-1 结论，两次独立成立。
- **什么条件停手**：两份都放行时停该门改动，回 T005／T002 补判据；坏材料取不到就写 `incomplete` 与 owner，不伪造。
- **证明哪几条需求**：N-030、N-031、N-032、N-019、N-028；AC-ROUTE-027。

### 验收 3：AC-ROUTE-027 四个动作各做一次，不是只命中四个名字

- **判据时点**：AC 级三次回放全部完成后、由 `p21-judge` 判；不晚于 P22 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p21-action-reader` 没写过本卡、没参与任务 1 与 2，也没参加过前两次回放。
  在本卡最后变更落盘后，他按四个动作各真做一次：跑一次机械自检并记 exit；把要点直接贴进聊天并记时间；
  同源与异源各派一路并收回两份原件；把交付落进 `phases/` 并核对「证据目录里没有卡的副本」。
  他逐条写「做到了什么、缺在哪一句」，不写「符合预期」。
- **测试数据从哪来**：真实产物是本卡的三处定稿与四份审查原件（任务根 `quality/reviews/`）；
  机械自检命令是 `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`，
  其输出与 exit 记原件；聊天要点取本卡「四个动作」节第 2 条贴出的原文。
- **怎样算通过**：四件都有真实动作与原 ref：自检有 exit 与输出首行；贴卡有时间与原文；
  两路各有独立原件（异源真不可用时记未执行＋owner＋恢复条件，且不得写成已审）；交付在 `phases/` 且证据目录无副本。
  任一件只有声明、没有动作，判该次回放没发生。
  下游接受记录：`p21-judge` 据四件动作写出「四个动作面成立／不成立」并指到原件，产物在 `consumer-run/`，
  完整路径 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/consumer-run/`。
- **证据是哪一份**：本条类型是技能／文档，目录 `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/face-3/`。
  `trace.jsonl` 记四个动作各一次；`result.json` 记判定；`use.json` 同上目录。
- **谁判**：`p21-judge`，与前两次同一判者；判这次只读 face-3 原件。
- **什么条件停手**：任一路审查真不可用时，停该路并写未执行、owner、恢复条件；不许拿一路冒两路；
  自检脚本跑不了写 `unavailable — 原因`，不写通过。
- **证明哪几条需求**：N-036、N-018、N-043；AC-ROUTE-027。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研、落卡与 finding 处置；卡与索引可读后自派同源一份冷读与对抗，
  再派一份异源；实质 finding 回原作者修，原审者只复验受影响面。
- **哪一段与谁并行**：T003、T004、T010 写集不与 T001／T002 重叠，可并行；T002 依赖 T001、T007 依赖 T002、T005 依赖 T002，
  串行。与 P22、P23 的落卡可并行（写集不重叠），但它们要读本卡交回的字节。
- **超过预算写理由**：若陌生人回放因真实变更需要重开一轮，由 lead 按内核 R1 判并写理由；本卡不设全仓轮次上限。
- **审查轮次**：三次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **流程指针**：`skills/spec-maker/SKILL.md#ordinary-package-work`（**12 步，不是 7 步**；意图门在第 1 步、派 spec 写者在第 5 步）。

## 新增验收曾要贴进 `spec.md`（**已于 2026-12-03 由 lead 落地**，此节保留作增量原件）

```markdown
- [ ] **AC-ROUTE-027**：五支写卡技能只剩一套写法，陌生人拿一份已认意图能写出一张能开工的卡。
  - **需求**：N-017、N-018、N-019、N-021、N-028、N-030、N-031、N-032、N-033、N-033a、N-035、
    N-036、N-037、N-040、N-043、N-044、N-045、N-050、N-053（19 条；N-050／N-053 待补记）。
  - **通过条件**：`p21-stranger-writer` 按改后五支技能写出一张卡并做一小步，四样交付齐、每步产物路径可打开、
    四个动作各真做一次；坏意图与坏卡各撞一次都停。
  - **失败条件**：任一产物行只写名字；承接列空指；四个动作只在三支里出现；坏材料放行；改卡后重发整卡首审。
  - **反例**：给一份「把四个动作名改成四个同义词」的技能改动，字符串判据仍绿、人读回放必须红。
  - **证据路径**：`quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/`。
```

### 已知预期红：本卡落盘后 `run-checks` 红在哪、谁修、什么时候修

本卡不改 `spec.md`（追踪行由设计步骤另写）。所以本卡落盘、而追踪行未补时，
**已修复，以下为历史读数**：本卡初稿时 `run-checks` 红 **20 条**，全是同一类：
`spec.md Requirement-to-Task Trace` 缺一张含 `P21` 的行。**2026-12-03 lead 补行与 Appendix A 后实测 `errors=0`**，
此段保留作「当时的红长什么样」，不再是要修的事。
把下面这一行原样贴进 `spec.md` 的 Requirement-to-Task Trace 表，这 20 条红即归零，不新增字段：

```markdown
| [P21卡来源](phases/P21-writing-skills-one-route.md#phase-P21)：CARD-P21；PRD-P7；N-017、N-018、N-019、N-021、N-028、N-030、N-031、N-032、N-033、N-033a、N-035、N-036、N-037、N-040、N-043、N-044、N-045、N-050、N-053；包 13 D-1…D-13 | FR-ROUTE-020 | AC-ROUTE-020、AC-ROUTE-027 | P21 | ORACLE-P21-WRITING-SKILLS、ORACLE-P21-FOUR-ACTIONS、ORACLE-P21-PRODUCT-PATH、ORACLE-P21-ONE-FIELD-NAME、ORACLE-P21-SOURCE-STEP、ORACLE-P21-INTENT-GATE、ORACLE-P21-ONE-STEP-LIST、ORACLE-P21-SPEC-WRITER、ORACLE-P21-READER-SPLIT、ORACLE-P21-NO-RESIGN、ORACLE-P21-RECOMPUTE | 逐卡决定与首判见本 Phase 卡；AC 新号待登记；current |
```

判法：贴完重跑同一命令，本卡的 20 条红消失；其它卡的红不因此变化。
在这行补上之前，本卡不宣称 `run-checks` 通过，也不把既有红算成本卡覆盖。

**2026-12-03 对账：本段口径已过期，只作历史保留。** 追踪行已在基线 `d563c0f1` 落进 `spec.md:837`（`grep -c 'P21卡来源' spec.md` = 1）；`node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"` 实测 `PASS … phase_count=24 task_count=93 errors=0`、末行 `ALL CHECKS PASSED`、exit 0。原来那 20 条是 E-037 记的「追踪行未补」那一轮的口径（当时 `#Appendix A` 未追加）；现在不按 20 条豁免、按实测判，重跑若再出现这 20 条，说明追踪行被删，回 lead 补同一行。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#Appendix A`
- **写入集**（推荐，不校验）：`phases/index.md#execution-index`；完整路径集合见索引行。
- **依赖**：`P10、P14`
- **消费者**：P22 门与审查作者、P23 排期作者与未来五支写卡技能的使用者
- **gate_cmd**：node --test tests/contract/p8-method-readback.test.mjs
- **oracle**：ORACLE-P21-WRITING-SKILLS；断言位置=`tests/contract/p4-unit-roles.test.mjs:35` 的同型新用例与 `tests/contract/p8-method-readback.test.mjs` 的产物行断言
- **evidence_path**：planned: `quality/evidence/build-code/P21/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：技能文件被前写者占用回 P1／P7／P8／P9／P10／P14 原写主；坏材料取不到写 `incomplete` 与 owner；
  异源不可用记未执行＋owner＋恢复条件；原失败保留，其它安全工作继续。
- **覆盖 AC**：AC-ROUTE-027
- **Done**：前置（不作完成条件）：`gate_cmd` 退出 0、十张任务卡的门禁命令各自可读、`run-checks --material-root` 在本卡上 0 条非追踪行红
  （落卡期 20 条已在基线对账归零：行在 `spec.md:837`，`run-checks` 实测 `errors=0`；见「已知预期红」的对账注）。
  完成条件（只写效果）：三次回放由同一独立判者逐次只读本次原件判过——陌生人写卡、坏材料停住、四个动作各做一次，
  各有原件与下游接受；`spec.md#Appendix A` 的 AC-ROUTE-027 已由 lead 追加（未追加记 `incomplete`，owner=lead）。
  已知基线红（不记成本卡新增覆盖）：`p4-unit-roles.test.mjs` 3 红（B5、B12、四阶段）、
  `phase-acceptance-readback.test.mjs` 8 红，均在 `575c9f61` 上已红。

- **AC-ROUTE-027**：incomplete `quality/evidence/build-code/P21/acceptance/AC-ROUTE-027/index.json`（验收 27（五支写卡技能只剩一套写法）；本卡首判，设计态完成、实现未发生，三次回放与下游接受均未执行；owner=P21 实施者与独立判者；恢复条件＝本卡任务全部落地后按卡内三次回放面各真跑一次，再由没写本卡的人判）
