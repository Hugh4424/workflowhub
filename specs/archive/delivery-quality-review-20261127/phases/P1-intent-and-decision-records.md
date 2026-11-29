agent: p1-redesign
dispatched_at: 2026-11-28T12:33:00+08:00
designer: p1-redesign

# Phase P1 — 意图、原则与决策记录打通（整份重写）

本文件写给 Phase 1 实施者、独立测试者、独立审查者与后续 Phase 作者。
读完要能找到真实入口、唯一写主、目标失败、效果判据与失败恢复。
本卡按包一、包六、包八的需求意图表逐行重写，旧卡作废。
FR 是功能需求编号，AC 是验收判据编号，JSON 是步骤表的数据格式。
RED 是改前目标断言失败，GREEN 是同一断言在改后通过。
CLI 是命令行入口，STOP 是文件末的停止与恢复标签。
G-2 是纯文档的客观替代规则，oracle 是判定器编号。
本卡只描述待实施增量，不记录实施、测试或审查状态。
正文一句一行；命令、路径与机器字段按既有合同保留长行。

工作树根是 `/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`。
材料根是其下 `specs/delivery-quality-review-20261127`。
任务根是 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127`。
下文 `quality/` 证据路径相对任务根；repo 路径相对工作树根。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 文件末机器标签与任务字段按模板原词保留，不为行宽改名。
> 全局判据只在 `spec.md#Appendix A — 验收判据（唯一权威）`。
> 本卡不另建第二份验收权威，也不复制包表原文之外的意图。

## 哪些节必须写，哪些可以省？

本卡保留模板必填节；意图节按六列表写，验收节每条写齐六件。
条件节都有本 Phase 的真实内容；界面专用节按非界面理由省略。

| 节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 三个结果、边界、风险与首动作 |
| 本 Phase 服务哪些需求与意图？ | written | 包表 27 行六列，其中 3 行不承接、5 行部分未兑现、2 行本轮未兑现 |
| 这一 Phase 怎么验收？ | written | 三条 AC 各写齐六件与停手条件 |
| 为什么现在做，依据是什么？ | written | 包表、收敛卡、规格与现行代码 |
| 开始前读什么？ | written | 当前材料、符号与真实原件 |
| 每个文件由谁改，先做什么？ | written | 精确写集与唯一写主 |
| 怎么验证？ | written | 目标红绿、负例、顺序与恢复 |
| 下一消费者拿什么继续？ | written | 后续 Phase 的供件与残余 |
| 每张任务卡怎么写？ | written | T001 至 T003 的完整卡 |
| 机器字段（校验器用，人可跳过） | written | 文件级既有合同 |
| 派发预算 | written | 写卡与执行派发边界 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡是首个生产 Phase，末验归 Phase 6 |

## 这一 Phase 交出什么？

本 Phase 让后续执行者从同一条需求行取得已确认意图。
同时让原则有唯一读取处，让一个包条目同时装原始要什么与最后怎么做。
它承接包一、包六、包八，不等待其它 Phase 即可判定三条承接验收。
结果有三句：

- 读一条需求行，能读到四问、约束、原则命中与真实确认。
- 按任一路线走，翻译步在调研前指向同一方法，字段与正文同指针。
- 打开一个包条目，能读到原始要什么与收敛后怎么做，意图表就在条目里。
对应原问题：原则不落地、意图无生产路径、包记录被拆散。
非目标：不新增规范域、检查器、步骤、公共命令、持久状态或第二份包清单。
改动前：原则目录已有 8 条未提交；三个入口已加必读块；根步骤读阶段默认方法。
改动后：8 条原则补齐校订并接进两个必读入口；build-plan 已有块只读核对；六处翻译步在调研前指同一方法；同一包条目装前后两段。
与相邻 Phase 的边界：本 Phase 供出意图、原则与包记录。
派发归 Phase 2；审查材料归 Phase 3；角色与轮次归 Phase 4。
总结与复盘归 Phase 5；阶段目标与并行归 Phase 6。
主要风险：旧断言把错误位置写成通过条件，直接实施会改测试求绿。
替代走法：不加新检查器，也不放宽断言；批准链不齐时停在断言前。
代价：接线证据晚一步交付，但保住原承诺。
下一步：Phase 2 消费需求行意图；Phase 3 消费同一来源；Phase 5 消费原则出口。
动手前必读：按「开始前读什么？」的顺序读，不用会话摘要替代。
未决事实：测试变更请求、独立审查与用户批准仍须在首改前取得。
另一项交接前置：P2/P4 的旧包标题文本指针要随 T003 改标题同批更新。
未取得前，旧指针按失效记录，不改标题求快。

### 首个公开入口、首读符号与首改路径是什么？

首个公开入口是只读卡片投影：

```sh
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --card \
  --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 \
  --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 \
  --commit="$(git rev-parse HEAD)"
```

首读符号是 `cardSkillRef`，随后读 `declaredSkillRef` 与 `skillFileFor`。
它们决定当前卡读取哪份技能，改动后必须指向 `#breakdown-method`。
Phase 级首读用于开工定位；T002 首读用于具体翻译动作。
首改路径：T001 是 `specs/Principles/README.md`。
T002 是 `skills/task-breakdown/SKILL.md`。
T003 是 `workflows/make-decision/SKILL.md`。
T001 另读 `AGENTS.md#给 agent 的规则` 与 `rule-tables.mjs` 的 `agentsDeclarations`。
该符号把指向 `specs/` 的 Markdown 链接当规范声明。
因此原则入口用反引号路径，不用链接。
T001 的结构命令只证既有结构仍可读取，不证明原则已经改变意图。

### 开工就绪表

开工前只执行本表一次，缺件由具名负责人恢复。
机器项是只读参数，人工项未取得时不伪造通过。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | quality/tests/P1-readiness-git.output | 机器 | 主会话 |
| `node --version` | 0 | quality/tests/P1-readiness-node.output | 机器 | 主会话 |
| `test -f skills/task-breakdown/SKILL.md` | 0 | quality/tests/P1-readiness-breakdown.output | 机器 | 主会话 |
| 首卡读取：运行上方公开命令并读回卡片 | 能复述步骤名、技能指针、首读符号、首改路径与判错动作 | quality/tests/P1-first-card-readback.md | 人 | 未参与写卡的读者 |
| 核 T002 测试变更请求、独立审查与用户批准原件 | 三类原件能打开，且请求覆盖旧断言与新断言 | quality/evidence/build-code/P1/T002-test-change-readiness.md | 人 | 主会话 |

首卡命令当前可能非零退出，原因是任务根缺当步证据。
非零只说明投影存在且证据不齐，不算翻译步完成。

## 本 Phase 服务哪些需求与意图？

本表逐字抄 `decision-log.md` 包一、包六、包八的「这个包包含哪些需求」表。
左列是需求原句、右列是意图翻译；两列都不改写、不缩写、不换说法。
需求编号按包表行序，格式 `包N-行M`；来源写包锚 `decision-log.md#pN`。
不承接的行也列，承接列写归谁，状态列写不承接；这类行不在本 Phase 判达成。
旧编号这样对：P1-3 即 `包1-行3`，P6-2 即 `包6-行2`，P8-10 即 `包8-行10`。
包六现为 11 行；第 6–11 行是后加的，本卡逐行写承接。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 承接 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 包1-行1 | 拆包之前，逐条把需求翻成「你要达成什么、谁受益、怎么算达成、什么不算达成」 | `decision-log.md#p1` | 让每条需求从「我要什么」变成「做成什么样算成」，否则后面每一步都只能猜 | T002 | 兑现 |
| 包1-行2 | 每条意图要写出人和 AI 之间默认的约束与假设 | `decision-log.md#p1` | 不写约束，「达成」就没有边界，任何实现都能说自己在满足它；约束才是判断偏没偏的那把尺 | T002 | 兑现 |
| 包1-行3 | 意图要拿产品原则校验是否合理 | `decision-log.md#p1` | 有些需求单看很合理，放到这个产品上就是错的；没有原则就只能靠事后返工发现 | T001、T002 | 兑现 |
| 包1-行4 | 产品目标与原则要有地方攒下来 | `decision-log.md#p1` | 原则不沉淀，每轮从零判断，翻译准不准全看运气 | T001 | 兑现 |
| 包1-行5 | 翻译必须在拆包之前完成，不能拆完再补 | `decision-log.md#p1` | 顺序倒了，包就是按没翻过的需求切的，切完再翻只能返工 | T002；下一真实运行，owner 主会话 | 本轮未兑现 |
| 包1-行6 | 不单独把翻译表推给你逐条过，在包卡展示时按包确认 | `decision-log.md#p1` | 一次看三十条你根本看不进去，等于没有确认 | T002 按包确认；T003 条目意图表 | 兑现 |
| 包6-行1 | 八处改成在调用时声明「我是哪个阶段／单元、审什么对象、材料在哪」，不再自带审查问法 | `decision-log.md#p6` | 现在四处、四单元各自写了问法。改成只声明身份、由 wh-review 按类型决定问什么——这样审查质量只有一处能改、能管、能追 | 不承接；归 P3 | 不承接 |
| 包6-行2 | 把声明挂进四个复杂路线的根步骤表 | `decision-log.md#p6` | 根步骤表是执行者真正按着走的那张表；挂不上就等于整条方法在执行路径之外 | T002；四个里 build-code 不拆包，实际挂三个 | 兑现 |
| 包6-行3 | 每条接入配一条「照步骤表走第几步会指到它」的断言 | `decision-log.md#p6` | 这是上次唯一没做的事，也是唯一能防住再犯的事：断言不问「文件在不在」，只问「会不会被读到」 | T002（A3/A5/A5b/A8） | 兑现 |
| 包6-行4 | 改既有断言，不新增检查器 | `decision-log.md#p6` | 已有那条断言正是病根（它把缺席写成通过）；改它比加一个新的更能说明问题在哪 | T002 | 兑现 |
| 包6-行5 | 声明不仅要挂上，还要挂在「调研之前」那一步，并且只挂真正要拆包的三个阶段 | `decision-log.md#p6` | 上次的病理不只是没挂，还有挂错位置：三份轻档现在都挂第 3 步研究步，测试还把这个位置写成绿。挂到研究步同样「出现一次」，但翻译发生在调研之后，你要的顺序没兑现。build-code 不拆包，挂它没有理由。 | T002；下一真实运行，owner 主会话 | 本轮未兑现 |
| 包6-行6 | phase 设计、phase 执行、task 设计、审查与验收，都必须读所属包的需求＋意图翻译表，不能只读需求编号 | `decision-log.md#p6` | 意图写在日志里却没人读，等于没写；只有每个环节真读那两列，意图才有消费者 | T002 产出行；P1 只接 phase 设计半；P2/T004 的 brief 带意图只证派发半，不等于 task 设计/审查/验收读表；其余未承接，owner=lead（P2/P3/P4 需求表补列并给 Task/AC）；恢复条件=三卡各列本行并有承接判据，未列前记 incomplete | 部分未兑现 |
| 包6-行7 | 以后整条流程以「原始需求翻译成真实意图 → 基于意图调研 → 基于意图设计 → 基于意图开发 → 基于意图审查 → 基于意图验收 → 基于意图沉淀规范」为核心 | `decision-log.md#p6` | 这是保证开发真的实现用户意图的唯一路径，不是某一轮的临时做法，谁都不能绕过 | T002 前两环；其余环未承接，owner=lead（后续 Phase 与主会话在各自需求表或验收节列本行并给判据）；恢复条件=设计、开发、审查、验收四环各有一个 Task/AC 读意图，未列前记 incomplete | 部分未兑现 |
| 包6-行8 | 逐包收敛时就要为每个包写出具体验收标准：跑什么、输入什么数据、看到什么算过、留哪份证据 | `decision-log.md#p6` | 包级验收留白，到 Phase 才补就只能补成空话（承接：T003 包条目「验收」项） | T003 包条目「验收」项 | 兑现 |
| 包6-行9 | 新增机制必须有执行时的强制点：它是下一个动作的必需输入，缺了下一步就走不下去 | `decision-log.md#p6` | 只在收口检查「有没有文件」，等于允许不做；任务二到任务五共 60 个机制只有 18 个真跑 | T002 designated；只挡离开步骤；下一动作强制点未承接，owner=lead（P7 门禁退出码与 P8 十五处 consumer 承接）；恢复条件=P7/P8 卡各列本行并有拒绝负控，未列前记 incomplete | 部分未兑现 |
| 包6-行10 | 禁止收口补录充当执行时留痕：证据必须带派发时写入的时刻与来源，补录的按没有算 | `decision-log.md#p6` | 任务四 27 份步骤证据全是收口补录读者，形式上齐备实际没跑 | T002、T003 证据来源规则；执行时时刻与来源的拒绝未承接，owner=lead（P8/T026 拒补录、P9/T033 写执行时字段）；恢复条件=两卡列本行并有拒绝负控，未列前记 incomplete | 部分未兑现 |
| 包6-行11 | 每类机制的产物要写成「它是哪一个动作的必需输入」，不许只写「必须有」：登记表要有下一动作读它，复盘要有派发读它，成本要有交接读它 | `decision-log.md#p6` | 审计五任务：十八处机制都是写进文档、加了检查器、加了冻结测试，生产侧一次没产出 | T003 包条目「消费者/证据」项；登记表、复盘、成本的下一动作未承接，owner=lead（P8/T022–T027、P9/T030–T031）；恢复条件=各 consumer 有拒绝负控，未列前记 incomplete | 部分未兑现 |
| 包8-行1 | 拆包彻底确认后，把拆包结果（每条原始需求 + 它的意图 + 落在哪个包）写进决策日志 | `decision-log.md#p8` | 决策日志是意图的唯一正文。意图只写在对话里，等于只有当时在场的人知道。**但「唯一正文」不等于「每个阶段都会读到」**——代码那两个审查面的必填清单里没有它；能不能送到审查者手上，是包五的事。 | T003 | 兑现 |
| 包8-行2 | 每条原始需求在日志里带一句完整意图，不是只留编号和一行概括 | `decision-log.md#p8` | 编号和概括传不到「做成什么样算成」。带意图的那一行，才是审查能拿来判兑现的东西。 | T002、T003 | 兑现 |
| 包8-行3 | 每个包逐包收敛完成后，把收敛内容并进该包的同一个条目 | `decision-log.md#p8` | 让一个包同时有「原始要什么」和「最后定了怎么做」。分开放，读的人要拼三份，拼错很正常。 | T003 | 兑现 |
| 包8-行4 | 收敛内容只并进包里，不新建第二份进度或第二份包清单 | `decision-log.md#p8` | 第二份清单一定会和第一份不同步，而不被信任的那份会被悄悄绕过。 | T003 | 兑现 |
| 包8-行5 | 这份日志主的正文，包二、包六也会改同一份文件；三者必须排出唯一先后，不许并行写 | `decision-log.md#p8` | 三个包同写一份正文，最可能的默认顺序是「后改的覆盖先改的」——那正好是上次「写进文档又被抹掉」的重演。 | T003；收敛核包六不写本文件（原句照抄） | 兑现 |
| 包8-行6 | **任何需求或意图有更新，当场更新决策日志**，不攒着等一个批次再写 | `decision-log.md#p8` | 逐包收敛、Phase 设计、任务设计、Phase 执行都是照着决策日志读的。日志落后一步，它们就照着过期版本干活——而且没人看得出来，因为它们读到的是一份自洽的旧文本。 | T002、T003 | 兑现 |
| 包8-行7 | 日志尾部要标出「当前需求与意图的版本」，读到的人能确认自己读的是不是最新 | `decision-log.md#p8` | 不给可确认的版本标记，读者只能假设自己读的是最新。假设错了，代价是整包白做。 | 不承接；替代 T003 变更行 | 不承接 |
| 包8-行8 | 后续变更在原条目上追加，不覆盖旧结论 | `decision-log.md#p8` | 改过什么、为什么改，是后来判断「当初是不是想错了」的唯一线索。覆盖掉，等于每次都从最后一版重新猜。 | 不承接；U-018 | 不承接 |
| 包8-行9 | 拆包阶段只写拆包该写的四样，收敛阶段再补齐方案边界验收 | `decision-log.md#p8` | 拆包时的方案是猜的，收敛后的方案才是定的。提前写满，等于把猜测当结论锁进去。 | T002、T003 | 兑现 |
| 包8-行10 | 意图正本是每个包条目的需求意图表，工作索引 I-x 只作索引不作审查依据 | `decision-log.md#p8` | 只有包条目那两列是用户确认过的原话翻译；拿索引当正本，审查就对着编号审。 | T002、T003 | 兑现 |

包8-行5 的原句照抄包表；p8 收敛核实际写者是包二／包八，包六不写本文件。
包6-行6、7、9、10、11 的未承接剩余部分不留在空指针：owner=lead，恢复条件=对应 Phase 需求表列出本行并给 Task/AC 与拒绝负控、附录 A 补判据；未列前各记 incomplete，不以「部分未兑现」当已承接。这几行的已承接半仍按上表判，未承接半不在本卡判。
怎么算达成、什么不算达成、谁判一律移进验收节，本表不再逐行写。

## 这一 Phase 怎么验收？

三条验收都用本任务真实材料；判者是未参与实现的具名角色。
`quality/evidence/build-code/P1/` 当前不存在；下列路径是计划落点，
由 `phase1-dev`／判者在 T001/T002/T003 生成；未生成记未取得，不当已有证据。
每条验收分写者与判者：写者产出读回件，判者读原件与读回件后另写判词；同一人不得兼任。
每条写齐六件：怎么验、测试数据、怎样算通过、证据、谁判、什么条件停手。
证据一律是这次执行产生的原件，不拿计划路径或上一轮原件顶替。
本 Phase 非界面：写集无 `.tsx`／`.vue`／`.jsx`，仓内无 `apps/`，UI 六项不适用。

- **成本账**：三条串行七十五活动分钟，口径与硬上限见本节末预算行。
- **资源账**：本机 Node、工作树真实材料、现有检查器与受控临时目录；无外部服务。
- **范围账**：只证本 Phase 三个结果；跨 Phase 的部分写成供件，不写承接。
- **读数账**：每条记 argv、cwd、退出码、原输出与判者复述；读数只作观察。

### 验收一：原则真实改过一次意图翻译

判据原文只读 `spec.md#Appendix A — 验收判据（唯一权威）` 的 AC-INTENT-001。

- **怎么验**：真实任务；读回原件按 `quality/evidence/build-code/P1/T001-translation-readback.md` 的格式落盘，结构面跑 `node tools/cli/verify-structure.mjs`。
  独立翻译者先不看原则，把一条真实需求译成一句意图；再看原则重译一次。
  全程只读两份原件：一条需求行与原则文件；不读本卡，不读实现说明。
- **测试数据从哪来**：仓内真实件。
  需求行取 `decision-log.md#p10` 第 3 行（真实产品需求，不是方法句）；
  原则取 T001 校订后的 `specs/Principles/README.md`。
  旧错来源取 `quality/evidence/direction-review/utterances.md#U-011`、`#U-028`。
  受控件由 `p1-fault-author` 造空泛原则本：
  `quality/evidence/build-code/P1/faults/principle-vague.md`，只留口号、删违反情形。
  不可读变体由 `p1-fault-author` 把原则文件移走到
  `quality/evidence/build-code/P1/faults/principle-unavailable/`，留移走记录与时间；
  不另造需求行。
- **怎样算通过**：读回件里五处都要写出具体内容。
  一，抄出需求原句的逐字片段，与 `decision-log.md` 该行一致。
  二，写出未读原则时那句译。
  三，写出读原则后改成的句子，并点名改了哪个约束。
  四，点名命中的原则标题与它的违反情形。
  五，原则不可读时写「未取得＋owner」；写成「已核对」即失败。
  空泛原则本必须被同一翻译者拒绝当依据，并写出它缺哪条违反情形。
  转述原则大意而没有改句，判没兑现。
- **证据是哪一份**：`quality/evidence/build-code/P1/T001-translation-readback.md`。
  同批两份：`quality/evidence/build-code/P1/T001-principle-unavailable.md`、
  `quality/evidence/build-code/P1/T001-structure.output`。
  三份都必须是本次执行产生；读回件带当次派发 id。
  开头自写的 `agent:`／`dispatched_at:` 头不算证据；另附判者写的
  `quality/evidence/build-code/P1/T001-acceptance-verdict.md`；
  `quality/evidence/build-code/P1/T001-principle-verdict.md`。
  结构命令输出只作前置读数，读回件里的翻译才是判据。
- **根本没做的例子**：T001 不落地，8 条没补齐、三入口没接，翻译者读不到原则。
  判：`p1-principle-reader` 找不到「可判真假的话／违反情形／旧错指针」三件，
  且没有翻译前后两句，验收一判失败，不拿结构命令通过代替。
- **谁判**：`p1-translation-reader` 判翻译，`p1-principle-reader` 判 8 条齐三件。
  两名判者由主会话在 T001 完成后指派。
  读回件由 `p1-translation-author` 写；判者不得是该作者、`phase1-dev` 或 `p1-fault-author`。
  判者另写 `T001-acceptance-verdict.md`；8 条齐三件另写 `T001-principle-verdict.md`。
- **什么条件停手**：翻译没因原则改变，回 `phase1-dev` 补违反情形与旧错指针。
  补后由同一读者重译同一条需求，重验五处内容，不换题、不换判据。
  不可读变体被判「已核对」，停这条验收，回 T001 写主补缺口标记。
  同一原因两轮仍失败，停手报主会话；不放宽判据、不换读者求过。

### 验收二：意图先于调研被生产，并且真被确认

判据原文只读 AC-INTENT-002。技术位置与语义读回分别取证。

- **怎么验**：红绿测试；先跑 `node tools/cli/check-decision-log-chain.mjs --file=specs/delivery-quality-review-20261127/decision-log.md` 读需求行与包表落点，再按卡内 T002 的门禁命令取红绿。
  改前跑同一组合门禁命令，要看到被具名断言拒绝的那一行；改后同一命令退出 0。
  改后另做三次真实读回：逐行读需求行；沿路线读翻译步与调研步的声明先后；对照真实执行时原件读翻译、确认、首个调研动作的实际时刻与顺序。
- **测试数据从哪来**：仓内真实件。
  六张步骤表、`decision-log.md` 包一／六／八的意图表、当前每条需求行。
  真实答复取本次任务 Talk 原件；计划落在
  `quality/evidence/build-code/P1/T002-confirmation/talk-original.md`，主会话展示后生成；
  11-27 的 `2026-11-27-006-breakdown-display.md` 与 `007-final-standard.md`
  只作标准与展示格式参考，不作本次包确认。未取得本次答复记 incomplete。
  需求行集合＝`decision-log.md` 当前需求表的全部现行行，R-013/R-061 作废行除外。
  批准件取 `quality/evidence/build-plan/phase-design/P1/test-change-approval.md`。
  三件坏件由 `p1-fault-author` 判前实造，造件人不得是读者或实现者：环1、环2 与动作顺序。
  `quality/evidence/build-code/P1/faults/req-row-number-only.md`（环1，只留编号）；
  `quality/evidence/build-code/P1/faults/order-declaration-after-research/steps.json`
  （环2，把声明挪到调研之后）。
  实际动作时点取当次 capture 原件：翻译步回执、确认事件 Talk 时刻、首个调研动作原件。
  第三件坏件由同一造件人实造：声明字节不动，只交换实际动作顺序（先调研、后补翻译与回执），
  落 `quality/evidence/build-code/P1/faults/action-order-research-first/`。
- **怎样算通过**：五处都要读到。
  一，改前原输出里出现具名断言名与「期望／实际」两行，红的是被拒那条。
  二，改后同一命令退出 0，输出里含通过用例数那一行，不是空文件。
  三，六处翻译步逐一读回：三个根表与三份轻档的 `skill` 都指向同一
  `#breakdown-method`，位置都在调研步之前；漏一处即失败。
  四条断言 id 与挂点：A3 轻档位置；A5 根表位置与正文；
  A5b build-code 零命中；A8 第零条四问与意图格。
  四，需求行读回写出四问、一条约束、原则命中与确认状态；
  原则命中要写标题、违反情形、改了哪句；只写编号或「命中」判失败；
  次序读回写出翻译在前、调研在后，并写出它读的是哪一步。
  本任务拆包早于本卡，实际先后只能由下一次真实 make-decision 判；
  未发生记 incomplete，不拿步骤表位置冒充已发生的顺序。
  五，同一轮真实入口回放：从当次 capture 读翻译、确认、首个调研动作的执行时刻，翻译与确认都不得晚于首个调研；缺任一时点记 incomplete，不拿声明顺序补。
  声明不动、只交换实际动作顺序的坏件必须被判顺序失败；判过即验收二失败。
  环1 坏件必须被判未完成，环2 坏件必须被判顺序失败，动作顺序坏件必须被判顺序失败；
  通过样例必须被判完整；判反即验收二不通过。
- **确认事件**：主会话在本次任务实际展示包卡并取得用户真实答复。
  证据是本次任务 Talk 原件 `.../T002-confirmation/talk-original.md`
  里的用户答复文本与展示记录；只有展示记录、
  没有答复文本，判未确认。11-27 的旧答复不作本次包确认。
  没有事件，任何「已确认」判失败；未确认的行不得进入调研，进入即失败。
  确认事件由 `p1-confirmation-reader` 判，不得是主会话或写者。
- **根本没做的例子**：主会话没展示包卡、没有本次 Talk 答复，
  只在需求行里写「已确认」；或只留展示记录、没有答复文本。
  判：`p1-confirmation-reader` 判未确认，验收二失败；未确认行进入调研也失败。
- **强制点与补录**：翻译步不带当次回执判不了完成；回执只挡离开步骤，
  不挡先做后补，记缺口。证据以当次 capture 的派发 id 与时刻为准。
  自写 `agent:`／`dispatched_at:` 头不算；补录件按没有算。
- **证据是哪一份**：`quality/tests/P1-T002-green.output` 是主证据。
  改前对照取 `quality/tests/P1-T002-red.output`。
  读回件与坏件：
  `quality/evidence/build-code/P1/T002-current-requirement-rows.md`、
  `quality/evidence/build-code/P1/T002-order-readback.md`、
  `quality/evidence/build-code/P1/T002-action-order-readback.md`、
  `quality/evidence/build-code/P1/T002-fault-row-verdict.md`、
  `quality/evidence/build-code/P1/T002-fault-order-verdict.md`、
  `quality/evidence/build-code/P1/faults/action-order-research-first/`；
  `quality/evidence/build-code/P1/T002-command-verdict.md`；
  `quality/evidence/build-code/P1/T002-row-verdict.md`；
  `quality/evidence/build-code/P1/T002-sequence-verdict.md`；
  `quality/evidence/build-code/P1/T002-action-order-verdict.md`；
  `quality/evidence/build-code/P1/T002-confirmation-verdict.md`；
  `quality/evidence/build-code/P1/T002-confirmation/talk-original.md`
  （计划落点，主会话展示后生成）。
  输出件要带真实 argv、cwd、退出码与原输出。
- **谁判**：`p1-step-tester` 判命令，`p1-row-reader` 判行，`p1-sequence-reader` 判声明先后与实际动作顺序，两件事分开下判，
  `p1-confirmation-reader` 判确认事件。
  行读回件由 `p1-row-author` 写，顺序读回件由 `p1-sequence-author` 写，动作顺序读回件由同一作者另写 `T002-action-order-readback.md`。
  判者不得是各自写者、`phase1-dev` 或 `p1-fault-author`；
  判者各写自己的判词：`T002-command-verdict.md`、`T002-row-verdict.md`、
  `T002-sequence-verdict.md`、`T002-action-order-verdict.md`、`T002-confirmation-verdict.md`。
- **什么条件停手**：失败点不是具名断言（收集、导入或夹具失败）不算目标失败。
  这种情形先按装置失败重跑一次；仍失败记 unverified 与原因，回 T002 写主。
  行读回与包表不一致，回 `phase1-dev` 改需求行，原读者复读同一行。
  坏件被判过，停验收二，回 `p1-fault-author` 重造并换未参与读者。
  实际动作时点缺一项，记 incomplete，不判顺序通过，也不拿声明顺序补。
  两轮同因失败报主会话；不改判据、不放宽断言求绿。

### 验收三：包条目能被没参与的人独立接手

判据原文只读 AC-RECORD-001。语义只由独立接手者判。

- **怎么验**：真实任务；接手读回按 `quality/evidence/build-code/P1/T003-package-readback.md` 的格式落盘。
  独立接手者只读一个包条目的收敛后段，做一次真实接手：复述六项，再判一条意图能否照它落地。
  验收三只判已收敛包：未收敛包只写前四项是合法状态，不作接手对象，记 incomplete；
  已收敛包只读拆包四样、没读收敛后段，判未接手。
  只给 I-x 索引时，同一人必须拒绝当正本，并写出理由。
- **测试数据从哪来**：仓内真实件。
  当前日志第 5 段是 `## 5. 拆包…`；T003 后才是 `## 5. 每包设计`。
  包条目取 T003 后 `decision-log.md#p6` 的收敛后段，另读 `#p8` 对照；
  未建前记 incomplete，不拿旧拆包段冒充收敛段。
  真实变更取 `quality/evidence/build-code/P1/T003-intent-change-original.md` 的两份原件。
  T003 前的日志副本由 `p1-fault-author` 在 T003 开工前从当前日志原字节保存到
  `quality/evidence/build-code/P1/T003-pre-entry-log.md`，记时间与来源；
  不拿 baseline 提交冒充。受控件由 `p1-fault-author` 造只留标题的变体：
  `quality/evidence/build-code/P1/faults/package-heading-only.md`。
- **怎样算通过**：接手读回要写出六项，每项有具体内容。
  六项是要什么、为什么这样定、怎么验收、风险与回退、未决、变更后的当前意图。
  写「见包条目」或只抄标题，判没兑现。
  只给 I-x 时写出「拒作正本」与理由；理由要点名它不是用户确认过的原话翻译。
  标题-only 变体必须被判「不可接手」；判过即失败。
  顺序演练：取 T003 前的日志副本写 P6 开头，结果缺 T003 段（证明旧副本必失败）；
  取 T003 后的当前副本写，T003 段仍在（证明实际顺序）。
  包清单唯一：读者只按包条目标题定位；出现第二份包清单、进度文件，
  或同一日志里同一包出现第二个标题，都判失败。
  未收敛包只写前四项是合法状态，不作接手对象，记 incomplete；
  已收敛包只读拆包四样、没读收敛后段，判未接手；已收敛包只有标题、四项也没有，判失败。
  另读 `#p8` 一次：只给 I-x 时拒作正本；包条目表可取意图。
  包6-行11：消费者/证据项必须写出下一动作名与读者；
  只写「必须有」或只查这个词判失败；登记表/复盘/成本的具体读者归 P2/P5/P6。
  包8-行5：按索引顺序演练；逆序或并行写回必须失败。
  包8-行6：变更行有日期与来源，且与变更事件同批；
  隔批补写判未当场；更新后旧版读不到。
- **证据是哪一份**：`quality/evidence/build-code/P1/T003-package-readback.md` 是主证据。
  同批三份：
  `quality/evidence/build-code/P1/T003-heading-and-handoff-readback.md`、
  `quality/evidence/build-code/P1/T003-copy-order-readback.md`；
  `quality/evidence/build-code/P1/T003-chain.output`；
  `quality/evidence/build-code/P1/T003-package-verdict.md`；
  `quality/evidence/build-code/P1/T003-order-verdict.md`。
  三份都带判者署名与本次执行时间。
- **谁判**：`p1-package-reader` 判接手，`p1-order-reader` 判顺序演练。
  复述件由 `p1-successor-author` 写，副本演练件由 `p1-copy-author` 写；
  判者不得是各自作者、`phase1-dev` 或 `p1-fault-author`。
  判者各写自己的判词：`T003-package-verdict.md`、`T003-order-verdict.md`。
- **根本没做的例子**：T003 已建 `## 5. 每包设计`，包六已收敛；
  接手者只读拆包四样、没读收敛后段；或收敛段只留包标题。
  判：`p1-package-reader` 判未接手，验收三失败，不拿拆包四样交差。
- **什么条件停手**：复述缺项，回 `phase1-dev` 在该包条目补齐，同一读者复读。
  标题-only 变体被判过，停验收三，重造变体并换读者。
  旧副本写回没被拒，停 T003 的顺序改动，回写主修方法与证据后重跑。
  日志链命令无输出或读不出结论，记 unverified 与原因；
  日志链 exit 0 只作辅助，不作接手通过判据；不拿结构通过当接手成功。

本 Phase 的验收活动估算为串行七十五活动分钟。
`acceptance_cost_total=75 active_min`。
`phase_budget={soft_min:90,hard_min:150,variance_threshold:1.5,source:provisional}`。
预算只供计划复核，不缩减原判据，也不作为机器退出门。

## 为什么现在做，依据是什么？

后续派发与审查都要先读到已确认意图。
包记录必须先于下游阅读建立，否则后续 Phase 各自补写。
现在做，生产者和消费者共用同一来源；晚了，来源就分叉。

- 结果：原则、意图与包决定都有唯一生产位置、真实读者和失败恢复。
- 非目标：派发指针归 Phase 2，审查材料归 Phase 3，角色与总结归后续 Phase。
- 与其它 Phase 的区别：本 Phase 只建立内容来源与读取路径。
- 依据：当前规格的 AC-INTENT-001/002、AC-RECORD-001。
- 另据：包一、包六、包八的收敛卡，以及现行步骤表、测试和日志读者。
- 规则锚：任务根 `quality/evidence/build-plan/rule-sources.md` 的「接口」与「验收」。
  前者要求保步骤身份，后者要求真实反例与测试变更审查。
- 材料变更影响：共享步骤表与当前日志都由唯一写主串行，历史材料不迁移。

## 开始前读什么？

先读产品承诺，再读真实入口与当前实现，最后读对应测试。
表内每个锚都是本 Phase 的实际输入，不用未列材料扩范围。

- `spec.md#Appendix A — 验收判据（唯一权威）`：固定三条判定对象与失败含义。
- `decision-log.md` 包一、包六、包八的四段：意图正本与真实要什么。
- 任务根 `quality/evidence/decision-maker/p1/card.md`：包一收敛结果。
- 任务根 `quality/evidence/decision-maker/p6/card.md`：包六收敛结果。
- 任务根 `quality/evidence/decision-maker/p8/card.md`：包八收敛结果。
- 同目录 `p6/design.md`：六处翻译步、A3/A5/A5b/A8 与夹具补件。
- 同目录 `p8/design.md`：编号节、问句、编号包标题与四个读者。
- `skills/task-breakdown/SKILL.md#breakdown-method`：九条现状，没有第零条。
- `skills/task-breakdown/SKILL.md#package-cards`：八格现状，需改四样。
- 三张相关根表与三份轻档表：当前 `skill` 挂在哪一步。
- `tests/contract/task-breakdown-wiring.test.mjs` 的 A3、A5：旧断言锁错位置。
- `tests/contract/four-skill-wiring.test.mjs` 的第五条：单阶段假设。
- `tools/cli/check-stage-steps.mjs` 的 `cardSkillRef` 与 `DESIGNATED_STEP_SKILLS`。
- `skills/decision-log/templates/decision-log-template-v2.md#4. 每包设计`：十项。
- `skills/decision-log/SKILL.md#更新写法`：替换不追加的现行写法。
- `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录`：晋升行。
- `AGENTS.md#给 agent 的规则`：原则读取入口。
- `phases/index.md` P1 行：写集与 T001 → T002 → T003 的串行序。
- 任务根 `quality/evidence/build-plan/phase-design/P1/test-change-approval.md`：批准边界。

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主，标识为 `phase1-dev`。
主会话在开发 brief 派发时把该标识绑定到实际子代理。
测试与审查只读，不改本 Phase 的写集。

### 哪些文件已有、由 T001 校订？

- `EXISTING specs/Principles/README.md`：已有 8 条原则（未提交）。
  T001 补齐违反情形与旧错指针、校订入口；不重建、不覆盖用户已写内容。
  唯一写主是 `phase1-dev`；消费者是翻译者、审查者与复盘作者。

### 哪些文件由 T001 修改？

- `MODIFY AGENTS.md`：校订「产品原则（开工前必读）」段，确认它指向 README。
  消费者是每个开工执行者，依赖 8 条原则可读。
- `READ ONLY workflows/build-plan/SKILL.md`：已有「开工前必读产品原则」块。
  不归本卡改；只读确认它指向 README。写序链是 P3/T015 → P4/T008 → P5/T010 → P6/T012 → T013 → P7/T021。
- `MODIFY workflows/make-decision/SKILL.md`：校订同款块。
  同一文件 T003 后写第 5、9 步，后写前重读 T001 交回文本。
- `MODIFY skills/stage-reflection/SKILL.md`：只给「晋升」行补原则标题落点。
  消费者是复盘作者；Phase 5 是后写者，须先读 T001 交回文本。

### 哪些文件由 T002 修改？

- `MODIFY skills/task-breakdown/SKILL.md`：加第零条，并把包卡改成四样。
  消费者是三类路线执行者，依赖 T001 原则文件。
- `MODIFY workflows/make-decision/steps.json`：只改第二步。
- `MODIFY workflows/build-plan/steps.json`：只改第一步。
- `MODIFY workflows/build-prd/steps.json`：只改第一步。
- `MODIFY workflows/make-decision/flows/small/steps.json`：声明移到第二步。
- `MODIFY workflows/make-decision/flows/normal/steps.json`：声明移到第二步。
- `MODIFY workflows/make-decision/flows/planning/steps.json`：声明移到第二步。
- `MODIFY tools/cli/check-stage-steps.mjs`：只扩 `DESIGNATED_STEP_SKILLS`。
- `MODIFY skills/catalog.yaml`：更新拆包技能过期的根表说明。
- `MODIFY repo-skills.manifest.json`：仅由既有生成器重生成。
- `MODIFY workflows/make-decision/step-consumer-design.md`：行号链接改步骤名锚。
- `MODIFY skills/decision-log/templates/decision-log-template-v2.md`：需求表加意图格。
- `MODIFY tests/contract/task-breakdown-wiring.test.mjs`：按获批请求改 A3/A5，补 A5b/A8。
- `MODIFY tests/contract/four-skill-wiring.test.mjs`：按获批请求改第五条来源。
- `MODIFY tests/contract/check-stage-steps.test.mjs`：只补声明技能文件的夹具复制。
- `MODIFY specs/delivery-quality-review-20261127/decision-log.md`：逐条写真需求行，
  并保留 I-x 节现有的「已作废的正本，只留作线索」标记，不另加第二句。T002 先写行，T003 后写包条目。

### 哪些文件由 T003 修改？

- `MODIFY workflows/make-decision/SKILL.md`：在第 5、9 步与更新时机补同包写入动作。
- `MODIFY skills/decision-log/SKILL.md`：在「更新写法」补同包十项替换与变更行。
- `MODIFY specs/delivery-quality-review-20261127/decision-log.md`：建 `## 5. 每包设计`，
  每包十项；`### 每个包定了哪些决定？`；包标题用 `### 5.<n> 包…`。
  保留 `<a id="pN">` 锚，让 P3 的 `#p3` 一类指针继续有效。

### 哪些文件禁止改动？

- `DO NOT TOUCH spec.md`、`phase-outline.md`、`phases/index.md` 与其它 Phase 卡。
  全局整合由唯一写者完成，本 Phase 不改产品承诺或计划导航。
- `DO NOT TOUCH skills/decision-maker/templates/package-context.md`。
  它承载后续派发合同，本 Phase 只读翻译判据。
- `DO NOT TOUCH skills/decision-log/templates/decision-log-template.md`。
  它只服务旧日志读取，新意图格不能回写历史形状。
- `DO NOT TOUCH CONSTITUTION.md` 与 `constitution-checklist.md`。
  本 Phase 没有改宪授权。
- `DO NOT TOUCH tools/cli/verify-structure.mjs` 与 `tools/cli/rule-tables.mjs`。
  实读的六域、固定映射与七行断言保持原样，原则不成为新规范域。
- `DO NOT TOUCH workflows/build-code/steps.json` 与 `workflows/build-code/SKILL.md`。
  代码阶段消费已拆包结果，不承接拆包规则。
- `DO NOT TOUCH skills/decision-maker/scripts/dispatch.mjs`。
  它属 Phase 2，且当前已有他人未提交改动。
- `DO NOT TOUCH package.json`、`vitest.config.mjs` 与 `skills/task-breakdown/skill-bundle.json`。
  本 Phase 不新增文件闭包或自动测试入口。
- `DO NOT TOUCH tests/contract/ui-stage-make-decision.test.mjs`。
- `DO NOT TOUCH tests/contract/ui-stage-build-plan.test.mjs`。
- `DO NOT TOUCH tests/contract/build-prd-review-contract.test.mjs`。
- `DO NOT TOUCH tests/contract/make-decision-flows.test.mjs`。
- `DO NOT TOUCH tests/contract/make-decision-flow.test.mjs`。
- `DO NOT TOUCH tests/contract/prd-sectional-review.test.mjs`。
  这些既有冻结或失敏面只记录新增漂移，不靠重钉或删断言求绿。
- `DO NOT TOUCH` 任务根 `quality/evidence/build-plan/phase-design/P1/` 的既有设计件。
  本卡只重写卡、研究与自检三份；其它设计件不跟着改。

### 读集、接口与合并责任是什么？

- 读集：本卡「开始前读什么？」列出的材料、符号、真实原话与包收敛卡。
- 定序写主：T001、T002、T003 均由 `phase1-dev` 串行写。
  跨 Phase 后写者按上文重读当前原件。
- 接口符号清单：`agentsDeclarations`、`cardSkillRef`、`declaredSkillRef`、
  `skillFileFor`、`DESIGNATED_STEP_SKILLS`、`designatedSkillFor`、
  `skillDeclarationGaps`、`skillLoadFor`、`p1CurrentCardFixture`、
  `readDesignPackages`、`anySectionHeadingIndex`、`sectionAfterHeading`。
- 合并责任：`phase1-dev` 提交本 Phase；冲突回原写主与对应后写者。
- `progress_cursor`：只读任务事实库 `facts.jsonl` 的 `phase_progress`。
  本卡不保存进度值。

## 怎么验证？

验证以真实输入穿过公开入口或独立读者。
不以材料存在和命令成功代替效果。
所有执行输出由现有采集入口保存原始件；计划路径不等于已取得证据。

| 目标 | Task | 角色 | gate 命令与预期 | 判据与证据 |
| --- | --- | --- | --- | --- |
| 原则真实约束翻译 | T001 | 纯文档替代 | `node tools/cli/verify-structure.mjs`，0 | ORACLE-PRINCIPLE-USE；独立翻译与不可读变体 |
| 意图先于调研 | T002 | RED | 组合命令，nonzero | ORACLE-INTENT-PRODUCTION；位置或意图断言失败 |
| 意图先于调研 | T002 | GREEN | 同一组合命令，0 | ORACLE-INTENT-PRODUCTION；负例仍须失败 |
| 包条目自足 | T003 | 纯文档替代 | 日志链命令，0 | ORACLE-PACKAGE-RECORD；接手复述与缺项负例 |
| 正本与索引 | T002、T003 | 人读 | 同一日志 | 验收二、三；I-x 指针被拒 |
| 环1 坏件判未完成 | T002 | 人读 | 打开 `faults/req-row-number-only.md` | 验收二；`p1-row-reader` 判未完成 |
| 环2 坏件判顺序失败 | T002 | 人读 | 打开 `faults/order-declaration-after-research/steps.json` | 验收二；`p1-sequence-reader` 判失败 |
| 顺序不覆盖 | T003 | 副本 | 手工写回 | 验收三；P1 条目仍在 |

### 失败时怎样保留工作并恢复？

- 风险：共享步骤或日志被后写者覆盖，或测试变更未获批就落入实现。
- 影响：意图来源再次分叉，旧断言被改绿，后续 Phase 读到冲突正文。
- 缓解：同一写主串行；先取批准件；先跑目标 RED；后写者先读当前原件。
- 回滚：`phase1-dev` 只撤回失败任务的受影响片段，保留其它任务与原始失败。
  基准是该任务开工前实际读取的当前文件，不是整棵工作树。
- 最小可撤单元：先撤 T003 日志与方法，再撤 T002 步骤与脚本，最后撤 T001 原则。
- 回滚时限：估计二十分钟内完成受影响片段撤回与定向复验。
- 不可逆步骤：不适用；本 Phase 只有工作树文件与普通任务证据。
- 预演结论：要求档 A 走查，由未参与实施的读者按五问核。
  未实际走查不得写恢复成功。
- 补救与交接：无法撤回时由 `phase1-dev` 修当前文件。
  主会话在 Phase 审查前提供冲突原件。
- 触发条件：目标断言未到达、批准件缺失、共享正文冲突或无关工作被覆盖。

## 下一消费者拿什么继续？

下游取得已确认意图、固定原则入口、同包决定和可重放的公开读取原件。
残余与未闭环必须随供件交回，不用后续 Phase 替本 Phase 首判验收。

- Phase 2：从当前决策日志需求行读取一句意图，复用同一原件指针。
- Phase 3：审查材料读各包条目的需求意图表；缺料只写覆盖限制。
- Phase 4：后写步骤表和阶段方法时，保留 T002 与 T003 的当前增量。
- Phase 5：读 `specs/Principles/README.md` 与「晋升」行，承接复发判重。
- Phase 6：读本 Phase 三条首次验收结论、冻结漂移和当前日志。
  后写日志开头前重读 T003 条目；不许覆盖已收敛段。
- 残余/未闭环：轻档无回执；根表回执不能防先做后补；失敏冻结测试不证明无回归。
  这些分别归当前规格未决四、主会话限制披露与 Phase 6 覆盖核对。

## 每张任务卡怎么写？

三张卡各交一个消费者可观察结果，连续实现步骤留在各自卡内。
任务编号在全任务连续，本 Phase 使用 T001 至 T003。
每张卡先写「兑现包表」哪几行，再写动作与判据。

### 任务 1：让产品原则真实约束一次意图翻译

兑现包表：P1-3、P1-4；P1-2 的约束写法由本任务给依据。
为什么做：原则已有 8 条，但还没确认都带违反情形、都指向同一入口。
这条能解决是因为：两个必读入口由本卡校订，build-plan 已有块只读核对，原则正文与复盘出口成链。
交付什么：8 条原则齐三件并接进 AGENTS、make-decision 两个入口；
  build-plan 已有块只读核对；独立翻译者能指出原则怎样改变意图并识别不可读。
失败是什么：把感想当原则；把不可读写成已核对；把入口写成规范链接。
不做什么：不做第八个规范域、检查器、字段、指标、版本号或历史原则迁移。
前置：现有 8 条原则、三个入口块可读（build-plan 只读）、真实旧错与包一收敛卡可读。
怎么做：先读 `agentsDeclarations` 与 8 条；补齐/校订；再改晋升行。
怎么验收：纯文档客观替代跑结构命令；独立翻译者消费正常与不可读变体。
证据：原则文件、真实翻译、不可读记录与独立读者身份。
下游与何时停：T002 读原则文件；Phase 5 读复盘出口；入口送不到时停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-031、R-032；U-011、U-014、U-038；P1-3、P1-4；FR-INTENT-001；AC-INTENT-001。
- **输入**：现有 8 条原则、`AGENTS.md`、`workflows/build-plan/SKILL.md`、
  `workflows/make-decision/SKILL.md`、包一收敛卡、真实旧错、`utterances.md#U-011`。
  只读符号 `agentsDeclarations`；`workflows/build-plan/SKILL.md` 只读。
- **文件 / 符号**：`specs/Principles/README.md`；`AGENTS.md`；
  `workflows/make-decision/SKILL.md`；`skills/stage-reflection/SKILL.md`；
  `workflows/build-plan/SKILL.md` 只读，不计入本卡写集；非代码文件，符号不适用。
- **动作**：先读现有 8 条与三个入口块；补齐缺违反情形或缺旧错指针的条。
  不重写已有正文，不覆盖用户已写内容；确认 AGENTS 与 make-decision
  两个入口指向 README；build-plan 的块只读核对，不改。
  最后给「晋升」行补落点。
- **输出 / 失败**：读者得到 8 条可回读原则与意图变化。
  原则不可读、旧错缺失、链接被当规范声明或把 8 条推倒重写时明确失败。
- **边界 / 禁止改动**：不改结构检查器、规范索引、旧归档、派发契约与拆包方法。
- **依赖**：无
- **测试层级 / 技能**：纯文档 G-2；主技能 backend-testing 的独立人读替代方法。
  结构面运行本卡命令；界面、网络、数据库与迁移不适用。
- **场景 / 夹具或服务**：本任务为纯文档 G-2，无新增运行行为。
  正例是 8 条中一条真实改变约束；反例是不可读、空泛原则、覆盖已有 8 条。
  只读真实文件，不创建临时夹具。
- **RED/GREEN 门禁命令**：`node tools/cli/verify-structure.mjs`
- **预期退出码**：客观检查预期 0；不执行 RED；纯文档不制造目标 RED。
  独立语义替代未执行时保持 incomplete；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-PRINCIPLE-USE；无目标 RED（纯文档 G-2）。
  目标断言是独立翻译者能指出原则约束，且不可读变体必须失败。
- **RED 证据**：N/A — 纯文档任务，无新增运行行为；风险为误把结构命令通过当成翻译效果。
- **GREEN 判定器**：ORACLE-PRINCIPLE-USE；结构命令可读且独立翻译消费成立。
  客观替代是独立文档审查重放真实翻译：不可读变体必须拒绝已核对。
  反向行为是不可读被写成已核对、原则只有感想或入口无法到达。
- **证据**：`quality/evidence/build-code/P1/T001-structure.output`；
  `quality/evidence/build-code/P1/T001-translation-readback.md`；
  `quality/evidence/build-code/P1/T001-principle-unavailable.md`。
  均为计划落点，实际引用由执行者保存；测试变更请求为 none。
- **覆盖上限**：只证本次真实翻译与不可读处理，不证长期阅读或后续复发判重。
- **停止 / 恢复**：旧错、原则或开工入口不可读时回 `phase1-dev` 修 T001。
  保留原错误，不以空原则或结构通过冒充效果。
- **完成**：前置（不作完成条件）是结构命令有真实输出。
  完成条件（只写效果）是 8 条齐三件；AGENTS 与 make-decision 两个入口块指向 README；
  build-plan 的块只读核对、不改；
  独立翻译者复述原则如何改变意图，不可读变体如实暴露。
  AC-INTENT-001 只有取得该读回才记 pass，未观察记 incomplete。

### 任务 2：让每条需求在调研前有可确认的完整意图

兑现包表：P1-1、P1-2、P1-3、P1-6、P6-2、P6-3、P6-4、
P8-2、P8-6、P8-9、P8-10。
另补包十第 2 行意图格（跨包生产）。
部分未兑现：P6-6、P6-7、P6-9、P6-10、P6-11；本轮未兑现：P1-5、P6-5。
P1-5、P6-5 只改步骤表位置，真实顺序本轮未兑现，不计入兑现包表。
为什么做：方法没有第零条，根表读不到它，需求行没有意图，确认没有落点。
这条能解决是因为：方法、路线、需求行、真实确认四件同时到位。
交付什么：按任一路线走，翻译步在调研前指向同一方法。
每条现行需求行有四问、约束、原则命中与真实确认。
包条目表是意图正本；包卡按包确认。
失败是什么：声明挂研究步、只挂字段无正文、轻档只改字段、build-code 出现声明。
未确认被写已定、行里只有复述、没有约束、I-x 当正本，同样失败。
不做什么：不新增步骤、字段类型、公共命令、轻档回执或第二套翻译判据。
前置：T001 原则文件；测试变更请求、独立审查与用户批准；当前问答原件。
怎么做：先读基线校正指针；提交测试变更；跑 RED；写第零条与六处步骤。
再补模板意图列与当前需求行；改包卡四样；更新目录与消费者表；重生成清单。
最后跑 GREEN；把真实变更同步到行与包条目。
包1-行6：主会话按包卡展示并取得真实答复；确认状态写进需求行；不单独推逐条表。
包6-行6：本卡与 T002 产出行；执行、审查、验收的读归 P2/P3/P4，记缺口，owner=lead（三卡需求表补列并给 Task/AC）。
包6-行7：翻译步在调研前；未确认不进调研；前两环由 T002 接，其余环记缺口，owner=lead（后续 Phase 需求表补列并给判据）。
包6-行9：designated 回执；缺回执判不了完成；只挡离开步骤，不挡先做后补；下一动作强制点记缺口，owner=lead（P7/P8 承接）。
包6-行10：证据按当次 capture；自写 `agent:`／`dispatched_at:` 头不算；补录按没有算；执行时拒绝记缺口，owner=lead（P8/T026、P9/T033）。
包十第 2 行：按同一生产与确认口径补写意图格；只写该格。
怎么验收：同一组合命令 RED → GREEN。
独立步骤执行者读卡；独立读者逐行读需求行；顺序读者判先后。
反例逐条必须失败。
证据：批准链、目标红绿、行读回、顺序读回、包卡形状读回。
下游与何时停：T003 读需求行；Phase 2、3 读同一意图。
批准缺失、目标断言未到达、意图未落行或顺序冲突时停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-020、R-027、R-033–R-036、R-044、R-066；包六第 6–10 行；
  P1-1、P1-2、P1-5、P1-6、P6-2–P6-5、P8-2、P8-6、P8-9、P8-10；
  FR-INTENT-002；AC-INTENT-002。
  翻译必须先于调研，意图必须含四问、人机约束、原则命中与真实确认。
- **输入**：T001 原则文件、六张步骤表、翻译契约、需求模板与当前决策日志。
  各包条目「这个包包含哪些需求」表，P1 相关包为一、六、八。
  真实答复取本次任务 Talk 原件；计划落在
  `quality/evidence/build-code/P1/T002-confirmation/talk-original.md`，主会话展示后生成；
  11-27 的 `2026-11-27-006-breakdown-display.md` 与 `007-final-standard.md`
  只作标准与展示格式参考，不作本次包确认。未取得本次答复记 incomplete。
  需求行集合＝`decision-log.md` 当前需求表的全部现行行，R-013/R-061 作废行除外。
  用户批准取 `quality/evidence/build-plan/phase-design/P1/test-change-approval.md`。
  主会话提供测试变更请求、独立审查及真实原答，实施者不得代答。
  三件坏件由 `p1-fault-author` 在判前实造，造件人不得是读者或实现者。
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`；六个步骤表；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`；
  `tools/cli/check-stage-steps.mjs`；`skills/catalog.yaml`；`repo-skills.manifest.json`；
  `workflows/make-decision/step-consumer-design.md`；三份本卡具名接线测试。
  符号链为 `cardSkillRef`、`declaredSkillRef`、`skillFileFor`、`DESIGNATED_STEP_SKILLS`。
- **动作**：先在 `#breakdown-method` 写第零条，判据只指向既有翻译契约。
  第零条写清四问、一条人机约束、落 decision-log 该需求行、不进六列。
  再把同一 `file#anchor` 写进六处翻译步的 `skill` 与正文。
  三个根表各登记 designated，轻档只改声明与正文，不加回执。
  把 `#package-cards` 改成四样，含自然语言需求与意图表。
  在模板需求表加「意图」格，并给当前每条现行需求行写全五要素与确认。
  需求行从包条目表取，不重写；缺真实确认的写未确认、owner 与恢复条件。
  同步补核六问表中的后补需求编号，不只覆盖前面一批。
  再更新目录说明、消费者表标题链接与夹具，最后由现有生成器生成清单。
  包1-行6：主会话按包卡展示并取得真实答复；确认状态写进需求行。
  包6-行6：本卡与 T002 产出行；执行、审查、验收的读归 P2/P3/P4，记缺口，owner=lead（P2/P3/P4 需求表补列并给 Task/AC）。
  包6-行7：翻译步在调研前；未确认不进调研；前两环由 T002 接，其余环记缺口，owner=lead（后续 Phase 需求表补列并给判据）。
  包6-行9：designated 回执；只挡离开步骤，不挡先做后补；下一动作强制点记缺口，owner=lead（P7/P8 承接）。
  包6-行10：证据按当次 capture；自写头不算；补录按没有算；执行时拒绝记缺口，owner=lead（P8/T026、P9/T033）。
  包十第 2 行的意图格由本任务按同一生产与确认口径补写进 `decision-log.md` 包表；
  只写该格，不改需求句、其它行或 P2 派发正文。
- **输出 / 失败**：公开卡片返回正确 `step_slug` 和同一技能位置。
  每条现行需求行都能读四问、约束、原则命中或理由与确认状态。
  声明晚于调研、只有字段、缺指定登记、意图未落行或未确认冒已确认均失败。
  行与包条目表不一致、只有复述、I-x 当正本，同样失败。
  原步骤身份、数量与顺序保持，坏输入不回退默认技能。
  包1-行6 无真实答复即未确认；未确认的行进入调研判失败。
  包6-行6/行7 的其余环节不由 P1 判；未承接的记缺口，owner=lead，恢复条件见需求表。
  包6-行9 只挡离开步骤；先做后补仍可能，记缺口。
  包6-行10 补录件、自写头、旧证据均按没有算。
  未补写包十第 2 行记『该行意图未生产，owner＝P1 写主』，不无确认代填。
- **边界 / 禁止改动**：不改 `workflows/build-code` 的步骤与正文。
  不改派发脚本、翻译契约、旧日志模板、宪法与本 Phase 列出的冻结失敏测试。
  当前日志由 T002 先写需求行、T003 后写包条目。
- **依赖**：T001
- **测试层级 / 技能**：步骤与技能合同面、公开 CLI 面、独立人读面；主技能 backend-testing。
  结构测试证位置与读取，独立人读证意图完整和实际顺序。
- **场景 / 夹具或服务**：正例覆盖各根路线、各轻档路线与当前每个需求编号。
  负例包括移到研究步、只挂字段、删意图格、缺回执、漏一行或缺原则命中。
  形状反例是需求只写内部编号或拆包时提前写方案验收。
  展示反例是只改一包却再次全发；用户主动索取全量是合法例外。
  顺序负控由 `p1-sequence-reader` 人判，主会话指定未参与实现的读者；声明不动、只交换实际动作顺序的第三件坏件也由同一读者判顺序失败。
  环1、环2、动作顺序三件坏件与通过样例是实际文件，路径见验收二与证据。
  包1-行6 的确认事件、包6-行9 的回执门、包6-行10 的补录反例都进本任务场景。
- **RED/GREEN 门禁命令**：`node --test tests/contract/task-breakdown-wiring.test.mjs tests/contract/four-skill-wiring.test.mjs && npx vitest run tests/contract/check-stage-steps.test.mjs && node tools/cli/build-skill-manifests.mjs --check --root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`
- **预期退出码**：RED nonzero；GREEN 0。
  只有具名位置、生产或读取断言失败算目标 RED，收集与环境失败另记。
- **RED 目标失败**：ORACLE-INTENT-PRODUCTION；当前声明在研究步、根步缺同一指针、
  第零条与意图格缺席必须击中对应新断言。
- **GREEN 判定器**：ORACLE-INTENT-PRODUCTION；同一组合命令通过且公开根卡读同一方法。
  退 0 与 `build-skill-manifests --check` 只证结构，不作意图兑现。
  每条需求行完整、有原则命中或理由、有包卡真实确认；卡片四样可读。
  把声明挪回研究步或省略当次回执必须分别被位置测试和公开负例拒绝。
- **证据**：`quality/tests/P1-T002-red.output`；`quality/tests/P1-T002-green.output`；
  `quality/tests/P1-T002-missing-receipt.output`；
  `quality/evidence/build-code/P1/T002-test-change-request.md`；
  `quality/reviews/2026-11-28-P1-T002-test-change-review.md`（计划落点，独立审查者 T002 前生成）；
  `quality/evidence/build-code/P1/T002-intent-production-readback.md`；
  `quality/evidence/build-code/P1/T002-current-requirement-rows.md`；
  `quality/evidence/build-code/P1/T002-order-readback.md`；
  `quality/evidence/build-code/P1/T002-action-order-readback.md`；
  `quality/evidence/build-code/P1/T002-action-order-verdict.md`；
  `quality/evidence/build-code/P1/T002-card-shape-and-delivery-readback.md`；
  `quality/evidence/build-code/P1/faults/req-row-number-only.md`；
  `quality/evidence/build-code/P1/faults/order-declaration-after-research/steps.json`；
  `quality/evidence/build-code/P1/faults/action-order-research-first/`；
  `quality/evidence/build-code/P1/T002-fault-row-verdict.md`；
  `quality/evidence/build-code/P1/T002-fault-order-verdict.md`；
  `quality/evidence/build-code/P1/T002-command-verdict.md`；
  `quality/evidence/build-code/P1/T002-row-verdict.md`；
  `quality/evidence/build-code/P1/T002-sequence-verdict.md`；
  `quality/evidence/build-code/P1/T002-confirmation-verdict.md`；
  `quality/evidence/build-code/P1/T002-confirmation/talk-original.md`
  （计划落点，主会话展示后生成）。
  来源件含基线校正指针、U-006 原话与后补需求逐项核结果。
- **覆盖上限**：顺序由人读真实原件，不证明未记录绕过被根除。
  不证明轻档有回执；索引补齐属意图清单作者。
- **停止 / 恢复**：批准缺失、断言未到达、生成器失败、需求行遗漏或顺序冲突时停止。
  只撤回本任务受影响片段，保留 T001、原断言、他人改动与原始失败。
- **完成**：前置（不作完成条件）是组合命令、公开卡片和清单检查有真实输出。
  完成条件（只写效果）是每条现行需求行都能读四问、约束、原则命中与真实确认。
  撤销与作废行写真实去向，不包装成现行意图。
  改后顺序效果未真实运行时保持 incomplete，等下一次 make-decision 补证。
  实际动作顺序回放缺翻译、确认或首个调研任一时点，也保持 incomplete；只判声明顺序不算补证。
  三件坏件须被对应读者判失败、通过样例被判通过；坏件判过即验收二不通过。
  包1-行5 本轮只改位置；真实「翻译在调研前」记本轮未兑现，不计完成。
  包6-行5 同样只改位置；真实顺序记本轮未兑现，不计完成。
  包1-行6：真实确认事件可读，未确认的行停在翻译步。
  包6-行6/行7/行9/行10/行11：P1 该接的部分可读；其余记缺口，owner=lead，恢复条件=对应 Phase 需求表补列并给 Task/AC。
  包十第 2 行：该格已补写，或记未生产与 owner。
  AC-INTENT-002 还需测试变更批准链与冻结漂移原件；缺任一项不得记 pass。

### 任务 3：让一个包条目同时装下原始要什么与最后怎么做

兑现包表：P1-6、P6-8、P8-1、P8-2、P8-3、P8-4、P8-5、P8-6、P8-9、P8-10。
部分未兑现：P6-6、P6-10、P6-11。
为什么做：当前第 5 段明确排除收敛结果，接手者要拼三份材料。
这条能解决是因为：模板第 4 段的十项就是既有的家。
交付什么：独立接手者只读一个包条目，能复述目标、方案、验收、风险、回退与未决。
意图表就在条目里；只给 I-x 索引时读者拒绝把它当正本。
失败是什么：只有标题；收敛只写在卡里；第二份包清单；条目不装意图表。
变更后行与条目相反；旧标题指针未交接，也判失败。
不做什么：不新建包目录、第二份收敛清单、检查器、状态字段、版本号或哈希。
前置：T002 的需求行与意图格、包八收敛卡、真实变更原件。
怎么做：先读 `readDesignPackages` 与当前第 5 段。
采用 `## 5. 每包设计`、`### 每个包定了哪些决定？`、
`### 5.<n> 包<中文数字>：名字`；保留 `<a id="pN">` 锚。
每包前四项写要什么，收敛后补后六项；包六作为接手读回对象。
再把真实变更同步到需求行与该包条目，最后写节末变更行。
包条目的「验收」项写跑什么、输入、通过、证据四问；节首写「本文件是最新版本」。
怎么验收：日志链命令加第 9 步读回；独立接手者复述。
副本上写 P6 开头段后，P1 条目仍在；旧副本写回必须失败。
反例逐条必须失败。
证据：包条目、变更原件、接手复述、打开清单、副本读回。
下游与何时停：Phase 2、3、4、6 读入口。
旧标题指针未交接、标题读者失效或复述缺项时停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-038、R-039、R-051；包1-行6；包六第 6、8、10、11 行；P8-1、P8-3、P8-4、P8-5、P8-6、P8-9、P8-10；
  FR-RECORD-001；AC-RECORD-001。
- **输入**：T002 需求行、当前决策日志、包八收敛卡、真实变更原件。
  只读符号 `readDesignPackages`、`anySectionHeadingIndex`、`sectionAfterHeading`。
  真实变更取 `quality/evidence/decision-log-refs/talk/2026-11-27-006-breakdown-display.md`。
  用户对拆包／意图标准的确认（U-016/U-018）取同目录
  `2026-11-27-007-final-standard.md`；它不是本次包卡确认，只作标准与格式依据。
  提供者是主会话；独立接手者在 T003 修复后只读当前日志与这两份原件。
- **文件 / 符号**：`workflows/make-decision/SKILL.md`；`skills/decision-log/SKILL.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`；非代码文件，符号不适用。
- **动作**：先在第 5、9 步与更新时机写明同包写入责任。
  再补日志替换方法与节末变更行，最后把第 5 段建成每包十项。
  开工前把当前日志原字节保存到 `quality/evidence/build-code/P1/T003-pre-entry-log.md`。
  当前第 5 段是 `## 5. 拆包…`；T003 建 `## 5. 每包设计`，
  节内一个 `### 每个包定了哪些决定？`；未建前 A3 记 incomplete。
  包标题用 `### 5.<n> 包<中文数字>：…`，保留原 HTML 锚，不复制第二包标题。
  每包前四项写原始需求、最初方案、发散与被否、调研。
  收敛后补最终决定、完整方案、验收、风险/回退、未决/消费者/证据、配套与影响。
  包六作为接手读回对象；当前需求行与包条目随真实变更同批更新。
  节末写一行变更记录；不设版本号、哈希或状态字。
  包6-行8：包条目「验收」项写跑什么、输入、通过、证据四问。
  包6-行10：包条目证据按当次 capture；不补录。
  包8-行7：节首一句「本文件是最新版本」加节末变更行。
  包6-行11：包条目「消费者/证据」项写成「哪个下一动作读它」；
  只写「必须有」判失败。
  包8-行5：写明包二→包六→包八唯一先后；包六不写本文件；P6/T011→T012。
  包8-行6：变更行写日期、来源、改了什么；需求行与条目同批更新。
- **输出 / 失败**：读者从需求行进入一个包条目即可读全决定。
  只留标题、拆到第二清单、同包冲突正文、变更未同步或旧指针未交接均失败。
  条目不装意图表、I-x 被当正本，也失败。
  验收项四问缺一即失败；补录件、自写头不算证据。
  包6-行11 只写「必须有」或没有下一动作读者，判失败；
  登记表、复盘、成本的具体读者归 P2/P5/P6，记缺口。
- **边界 / 禁止改动**：不改模板十项、步骤表、检查器、历史日志与当前材料副本。
  不改 P2/P4 卡；它们对旧包标题的文本指针列入交接前置。
- **依赖**：T002
- **测试层级 / 技能**：纯文档 G-2；主技能为 backend-testing 的独立人读替代方法。
  日志链只作客观辅助，界面、网络、数据库与迁移不适用。
- **场景 / 夹具或服务**：本任务为纯文档 G-2，无新增运行行为。
  正例是 R-034 与包六条目随真实意图纠正同步更新。
  反例是只有包标题、删去风险回退、只引 U-027 泛规则而无具体纠正事件。
  另一个反例是改了旧标题却未登记 P2/P4 指针更新前置。
  还有第二份包清单、条目不装意图表、I-x 当正本。
  只读真实文件，不创建临时夹具。
- **RED/GREEN 门禁命令**：`node tools/cli/check-decision-log-chain.mjs --file specs/delivery-quality-review-20261127/decision-log.md --source-root /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127`
- **预期退出码**：客观检查预期 0；不执行 RED；建议警告逐项保留。
  独立复述未执行记 incomplete；结构接纳不等于 GREEN 或替代已执行。
- **RED 目标失败**：ORACLE-PACKAGE-RECORD；无目标 RED（纯文档 G-2）。
  目标断言是独立接手者复述完整决定，标题-only 变体必须失败。
- **RED 证据**：N/A — 纯文档任务，无新增运行行为；风险为误把标题齐全当成决定可读。
- **GREEN 判定器**：ORACLE-PACKAGE-RECORD；独立接手者只读同包条目完成复述。
  客观替代是独立文档审查重放包条目：标题-only 变体必须拒绝通过。
  需要翻摘要补齐、删风险回退、出现第二包清单或 I-x 当正本时必须拒绝。
- **证据**：`quality/evidence/build-code/P1/T003-chain.output`；
  `quality/evidence/build-code/P1/T003-package-readback.md`；
  `quality/evidence/build-code/P1/T003-intent-change-original.md`；
  `quality/evidence/build-code/P1/T003-heading-and-handoff-readback.md`；
  `quality/evidence/build-code/P1/T003-copy-order-readback.md`；
  `quality/evidence/build-code/P1/T003-package-verdict.md`；
  `quality/evidence/build-code/P1/T003-order-verdict.md`。
  交接件列出 P2/P4 旧标题指针更新前置与 P6 的「先读后写」读回。
  变更读回件必须指向拆包口径纠正（006）与标准确认（007）两份原件；
  007 是标准确认，不是包卡确认。
- **覆盖上限**：只证当前真实包与变更，不证历史迁移或后续 Phase 消费。
- **停止 / 恢复**：标题无法被现有读者解析、来源缺失、旧指针未交接或复述缺项时停。
  回 `phase1-dev` 修当前条目与交接件；P2/P4 指针未列入前置前不得改标题。
  只改同一包条目与既有方法，保留原失败、其它包与 T001/T002 工作。
- **完成**：前置（不作完成条件）是日志链命令有真实输出且原件可打开。
  完成条件（只写效果）是独立接手者读全目标、决定、验收、风险与未决。
  P2/P4 旧标题指针已列入交接前置；P6 能先读后写且不覆盖 P1 段。
  包六验收项四问可读；P8-7 不承接；节首声明只是替代，不作版本可核判据。
  包6-行11：消费者/证据项写出下一动作读者，或记缺口与 owner。
  AC-RECORD-001 只有该复述与真实变更读回成立才记 pass，未观察记 incomplete。

## 派发预算

写卡阶段已由同一独立执行者合并调研、取舍与落卡。
主会话另派未参与写作的审查者判卡、回读与异源补盲。
执行阶段建议一名唯一开发写主，测试与审查各用独立上下文。
T001、T002、T003 因真实输入依赖串行，不为并行而复制共享正文。
测试变更审查与所需用户答复是 T002 真实前置，不计作可省略的额外质量轮。
超过上述派发没有当前必要性；若出现新独立面，由主会话说明输入、写集与批准来源。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`
- **写入集**（推荐，不校验）：`specs/Principles/README.md`；`AGENTS.md`；
  `skills/stage-reflection/SKILL.md`；`skills/task-breakdown/SKILL.md`；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；
  `workflows/build-prd/steps.json`；`workflows/make-decision/flows/small/steps.json`；
  `workflows/make-decision/flows/normal/steps.json`；
  `workflows/make-decision/flows/planning/steps.json`；
  `tools/cli/check-stage-steps.mjs`；`skills/catalog.yaml`；`repo-skills.manifest.json`；
  `workflows/make-decision/step-consumer-design.md`；
  `tests/contract/task-breakdown-wiring.test.mjs`；
  `tests/contract/four-skill-wiring.test.mjs`；`tests/contract/check-stage-steps.test.mjs`；
  `workflows/make-decision/SKILL.md`；`skills/decision-log/SKILL.md`；
  `specs/delivery-quality-review-20261127/decision-log.md`。
  索引由全局唯一写者后续整合，本卡不引用尚不存在的索引摘要。
- **依赖**：none
- **消费者**：Phase 2 派发作者、Phase 3 审查材料作者、Phase 4 后写步骤表和阶段方法作者、Phase 5 复盘作者、Phase 6 阶段记录作者与独立验收者
- **gate_cmd**：`node tools/cli/verify-structure.mjs && node --test tests/contract/task-breakdown-wiring.test.mjs tests/contract/four-skill-wiring.test.mjs && npx vitest run tests/contract/check-stage-steps.test.mjs && node tools/cli/build-skill-manifests.mjs --check --root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127 && node tools/cli/check-decision-log-chain.mjs --file specs/delivery-quality-review-20261127/decision-log.md --source-root /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127`
- **oracle**：ORACLE-P1-INTENT-AND-RECORDS；分项只读各任务的
  ORACLE-PRINCIPLE-USE、ORACLE-INTENT-PRODUCTION、ORACLE-PACKAGE-RECORD。
- **evidence_path**：`planned: quality/evidence/build-code/P1/phase-effect.md`
- **STOP**：测试变更批准缺失、目标断言未到达、公开声明仍晚于调研、
  原则或意图来源不可读、包条目需第二摘要补齐、共享文件覆盖他人工作时停止受影响路径。
  回 `phase1-dev` 修当前任务；主会话提供用户答复与共享写主协调。
  不改 AC 或冻结断言求绿。
- **覆盖 AC**：AC-INTENT-001；AC-INTENT-002；AC-RECORD-001
- **Done**：前置（不作完成条件）是文件级 `gate_cmd` 有真实输出，公开卡片与原始证据可读。
  完成条件（只写效果）如下。
  AC-INTENT-001（incomplete）：独立翻译者能复述原则如何改变意图，不可读变体暴露缺口。
  证据指到 T001 真实翻译与读回，未观察记 incomplete。
  AC-INTENT-002（incomplete）：独立步骤执行者与读者确认各根表与轻档路径先于调研。
  意图完整、有真实确认、行与包条目表一致；缺项不得记 pass。
  AC-RECORD-001（incomplete）：独立接手者只读同包条目复述完整决定与变更。
  证据指到 T003 当前包条目和复述，未观察记 incomplete。
  三项还须各自独立审查与测试结论、真实原件读回和下游交接。
  命令退出零不替代这些效果。
