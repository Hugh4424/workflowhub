# Phase P20 — 审查流程改造：问句、材料、产出结构与八类病各有落点或具名 owner

<a id="phase-P20"></a>

本文件写给这一 Phase 的实施者、独立判者与后续审查执行者。
读完要能说清三件事：现有问句改哪一条、加哪一条；每个核心单元审方案层时问哪几类问题；
八类已确诊的病里哪些能在审查合同这一层防住、哪些必须交别的 owner。
本卡只读：不写 `skills/`、`runtime/`、`tests/` 的实际内容。
当前只交设计，改造后的合同与材料尚未产生；没发生的层按 `incomplete` 记。
任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130`；
材料根 `specs/delivery-quality-routing-cost-20261130/`。
本卡的 `quality/...` 路径都相对任务根，仓库路径相对认证工作树根。
全局唯一判据见[规格附录](../spec.md#appendix-a--验收判据唯一权威)；
本文件只写自己的增量，不复制第二份验收正文。

## 为什么现在做，依据是什么？

十九张卡交回之后，审查的短板已经从「看不清格式」变成「看不见方案」。
lead 2026-12-02 交来的分类读数是：验证与门禁层 26%，格式 10%，范围 9%，矛盾 9%，
**方案层只有 8%**，判据不可判 3%，合计 991 条 finding。
**这组计数本卡未在仓库内复核**：它是 lead 交来的读数，不是本卡实读；
原件在 P19 汇合件，回读位置见「开始前读什么？」末行。
也就是说：审查者大量在报「这条命令退 0 不等于通过」，很少在报「这个方案本来能更小」。
用户 2026-12-02 直接指出：问题不止在 build-plan 与 make-decision 的审查，
**单元审查尤其是 decision-maker、spec-maker、phase-maker、prd-maker、task-maker、
run-phase 这些核心单元的审查质量才是重中之重**。

- **结果**：审查合同对每个核心单元都给出「方案层问哪几类问题 + 可判判据」的落点；
  问句层多一条「规范合规」，第 7 问从「答没有就算过」变成必须给对照；
  `principle_check` 有生成规则并被真正要求；
  审查产出里多一段与 findings 互不替代的「方案结论」；
  八类已确诊的病各有落点或具名 owner。
- **非目标**：不替每个单元拍具体问句（那由 lead 拿真实单元产出逐个定）；
  不重审已交回的 19 卡；不新增调度器、审查轨或第二套问句；
  不改任何生产方法正文与测试实际内容。
- **与其它 Phase 的区别**：P7 交「阶段卡怎么写」，P10/P11/P12 交「文件审怎么派」，
  P3 交「共用规则与现四支消费」。本卡只改**审查面本身**：问句、材料、产出结构、可判性。
  它不补签任何前序首判。

### 四个用户决定逐字留档

用户在 2026-12-02 逐字给了四条，本卡全部动作都指回这四条，不改写、不概括：

1. **问句**：「不要合并问题，但是要改造现有问题，并增加新问题」
2. **重审范围**：「不重审，另加一轮只审方案层」
3. **归属**：「新建 P20 专管审查流程」
4. **重点**：「我要改的不止是build-plan和make-decision的审查，**最重要的是单元审查**！尤其是decision-maker、spec-maker、phase-maker、prd-maker、task-maker、run-phase这些核心单元审查的质量才是重中之重！」

第 2 条直接否掉了「把方案层塞进现有轮次重跑」这条路：已交回的 19 卡不重审，
方案层单独一轮，见任务 6。第 1 条直接否掉了「合并或删旧问」：
`skills/wh-review/SKILL.md` 现有「新增必答先合并或删掉一条旧问」这条规则必须先改掉，
否则加问就违约，见任务 2。

### 2026-12-02 第二批：三个补充决定的逐字留档

第一批四条定完之后，用户同日又对三个实现口径作了明确选择。本卡把它们写成三条，
同样不改写、不概括，并各自指到落地任务。

5. **原则原文用「指针 + sha256」槽**：不加全文，加一个必填槽，
   值是原则原文的路径指针加 sha256；审查者按指针去读原文，包里不复制十五条正文。
   理由两条：预算是 163,840 字节、P9 已用 94%；复制正文会造成「第二份权威」。
   落在任务 3。
6. **方案结论由主审记录作者写**：不改 provider 协议。
   `provider-protocol.md` 规定 provider 唯一语义输出是 findings，方案结论跨不过这个边界；
   所以四槽由主审记录作者写，对齐既有「第一段结论与 findings 的分工」，不新增 schema。
   落在任务 5。
7. **叫第 12 问，常量改名**：新问题编号定为第 12 问；
   `SHARED_ELEVEN_QUESTIONS` 改名（新名 `SHARED_REVIEW_QUESTIONS`），
   同批改技能段、常量名、测试断言与所有引用处；不许只改一处；改完 grep 该旧名应为 0。
   落在任务 2。

三条与第一批不冲突：第 5 条把「材料不够」改成「用指针换空间」，
第 6 条把「方案结论无处写」改成「换载体、不换协议」，
第 7 条把「加问会不会撞上限」改成「先改名再计数」。
第一条决定（不合并不删）与第 7 条并存：第 12 问是**新增**，不是替换旧问。

### 三个候选，为什么只接第三个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 只改 build-plan 与 make-decision 两个阶段面 | 最小改动，保留单元面现状 | 不选：用户第 4 条明确说单元审查才是重中之重，且实测八个核心单元方案层关键词命中全为 0 |
| 给每个单元写死具体问句 | 一次到位，作者不用判断 | 不选：用户已定「P20 改框架，单元问题我逐个摸」；写死会拿没有真实产出的猜想冒充判据 |
| 先改框架：问句、落点、材料、产出结构、可判性 | 框架统一，具体问句留给 lead 按真实产出定 | 选中：改动可判、可回退，且不越权替作者拍板 |

**为什么不选第二条的代价**：写死的具体问句现在只能从「应该问什么」推出来，
没有一份真实单元产出验证过它抓得到问题；写死之后要改，等于改判据，比加落点更贵。

## 本 Phase 服务哪些需求与意图？

本卡不改需求，只承接已定需求里「审查怎么判」的一面；四条用户决定另列，不进五列表。
意图翻译取 `spec.md` 需求 25 段首段原义，词语不换；使用场景按四槽写。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-025 / FR-ROUTE-025 | 两类型都有两层文件审 | `decision-log.md` 第 61 行 N-015；[需求 25](../spec.md#需求-25两类型都有两层文件审) | 普通和规划作者落完文件后审本包，全包齐再核跨包关系；阻塞回同一作者；普通看 spec/Phase/index，规划看 prd/task/覆盖；detail 和分节审不能冒业务文件审 | `p20-contract-writer`｜本卡实施、要改八个单元合同那一刻｜`skills/wh-review/SKILL.md` 与 `skills/wh-review/contracts/` 五个合同的当前字节｜每个核心单元合同都出现「方案层问哪几类 + 可判判据」的落点，且与本卡任务清单逐条对得上｜不做什么：不重审 19 卡、不改生产方法正文、不新增审查轨 | ****T001/T002/T003/T004/T007/T008**** |
| N-014 / FR-ROUTE-024 | 单元交付统一三件：聊天方案卡、审查原件、业务产物 | `decision-log.md` 第 60 行；[需求 24](../spec.md#需求-24单元交付三件) | 五支单元在聊天贴适合本技能的方案卡，交真实审查原件和业务产物；贴卡不等确认；十一格和日志十项仅 decision-maker；取消卡版本指纹，保独立署名、真原件与失败 | `p20-scheme-judge`｜改造后第一次跑方案层单轮、要判这一轮有没有产出真结论那一刻｜`quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/` 下的方案结论原件与 findings 原件｜同一对象既有 findings 列表又有一段方案结论，两者指到不同事实、互不替代｜不做什么：不重跑已交回单元的常规轮、不代原作者处置 finding | **T005/T006** |
| B-1 | 无限重审（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 B-1 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |

两条都归 AC-ROUTE-012、AC-ROUTE-013 的适用面；首判仍归 P11/P12，
本卡不首判、不改原判词。AC 条数保持 26，理由见「机器字段」的「覆盖 AC」行。

## 设计必须逐条有源（唯一判据）

本卡每个动作、证据目录与判者都能指到用户 2026-12-02 的四条决定，
或指到本卡开工前实读的现状事实。指不到的记 `无源增量`，不设计；
宪法与产品原则只作约束，不作源。

1. **删除测试**：删掉本卡任一产出，要么某个核心单元的方案层问题仍然无处可问，
   要么八类病里某一类的归属重新变成「没人管」；答不出就删。
2. **派发前调研**：已有什么、缺什么、为什么不能复用，缺一条记 `调研不足`。
   已有什么：共用十一问、八个审查面各一段「先看」、`unit-card.md` 与 `unit-section.md`
   各有一段「先看四条（十一问在本面的落点）」、19 个单元各有一个 `principle_check` 可选槽位。
   缺什么：`build-plan.md`、`build-code.md`、`build-prd.md` 三个合同没有任何落点机制；
   十一问里没有「规范合规」；`principle_check` 没有生成规则、19 份请求零使用；
   原则原文的读取位置没有进包机制，`units.*.forbidden` 反而挡住 `research`、`design`，
   审查者拿不到任何「对照原则原文」的入口（2026-12-02 实读：10 个单元的 `forbidden` 全含
   `spec`、`research`、`design`，没有一个含原则文件路径）。
   为什么不能复用：现成落点只覆盖卡面与节面两个合同，且只落在第 1、2、4、5、7、10、11 问，
   第 8、9 问没有落点；三份无落点合同不能靠「多写一段先看」补齐，
   因为它们的节结构（3 节、9 节、6 节）与卡面（6 节）不同构。
3. **F5／F8／F10／F11**：不加新门（F5）；复用现十一问与现结果卡（F8）；
   只补方案层与可判性（F10）；质量缺失不冒完成，同任务安全修复继续（F11）。
4. **明令禁止**：为跑通工具增设字段或中间层；与原始需求对不上的「质量基础设施」；
   同义的第二套问句；把 `principle_check` 做成新 schema。

5. **无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或决定 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 第 7 问改造（必须给被否的更简做法与代价） | 用户决定 1 | 删后第 7 问重新回到「答没有就算过」，更简方案无人举证 | 保留 |
| 第 1 问补实质判据（填满表不等于兑现） | 用户决定 1、4 | 删后三列表填满即判兑现，意图没落到卡内也过 | 保留 |
| 第 8、9 问补落点 | 用户决定 1 | 删后隐藏假设与过度复杂在卡面无落点，命中最高的病继续空转 | 保留 |
| 新增第 12 问「规范合规」并删「上限」规则 | 用户决定 1 | 删后「违反哪条产品原则」仍然无处问，`principle_check` 无从落 | 保留 |
| 五个合同各自的落点机制 | 用户决定 4 | 删后三个无落点合同继续只能靠「多写一段」 | 保留 |
| 逐单元方案层问题域框架 | 用户决定 4、lead 决定 | 删后每单元又要写死具体问句，越权且不可判 | 保留 |
| 产出结构的「方案结论」段 | 用户决定 2 | 删后方案层结论只能塞进 findings，与 finding 互串 | 保留 |
| 方案层单轮的派法、时点与判者 | 用户决定 2 | 删后「另加一轮」没有执行者、没有材料、没有判者 | 保留 |
| 八类病的逐类归因与归属 | lead 逐字追加要求 | 删后八类病只留在回传里，下一消费者拿不到落点与 owner | 保留 |
| `principle_source` 槽（原则原文指针 + sha256） | 用户决定 5 | 删后审查者仍拿不到原则原文入口，`principle_check` 无从被核，包内还会被逼着复制正文成第二权威 | 保留 |
| 方案结论由主审记录作者写（换载体不换协议） | 用户决定 6 | 删后方案结论只能挤进 provider 的 findings，越过 provider 唯一输出边界 | 保留 |
| `SHARED_ELEVEN_QUESTIONS` 整体改名 | 用户决定 7 | 删后加第 12 问时名字与条数对不上，或只改一处造成两套口径 | 保留 |
| 新调度器、审查轨、评分器、第二套问句、新 schema | 无 | 没有原需损失，只增加第二控制面 | 删除，不入写集 |

## 这一 Phase 交出什么？

一句话：审查合同改完之后，一个审查者拿 `decision-maker` 的一张决策包卡，
能问出「这个决定不是最优的」「这个方案违反第 X 条产品原则」「这个规格实现不了原意图」
三类问题，且三类各有可判判据、各有落点。

- **本 Phase 结果**。对应原问题：用户决定 4 的原话「单元审查的质量才是重中之重」。
  具体是六件，缺一件即未交付：
  ① 问句层：第 1、7 问改造完成，第 8、9 问有落点，第 12 问「规范合规」新增，
  `SKILL.md` 的「十一问是上限」规则已被替换成「问句可扩、必答要有落点」。
  ② 合同层：`unit-card.md`、`unit-section.md`、`build-plan.md`、`build-code.md`、
  `build-prd.md` 五个合同各自有落点机制，且结构差异被逐合同写清。
  ③ 材料层：`principle_check` 有生成规则、有硬约束下的预算腾挪方案，并被真正要求；
  另加 `principle_source` 必填槽装原则原文的指针 + sha256，包内不复制正文。
  ④ 产出层：审查记录多一段「方案结论」，由主审记录作者写、
  落在现有记录 `.md` 的 `## 方案结论` 节，与 findings 互不替代；provider 协议一字不改。
  ⑤ 可判层：八类病逐类回答「合同层能不能防、怎么写、怎么判、不能防归谁」。
  ⑥ 面层：`SKILL.md:190` 的 build-plan 阶段面「先看」由三条变四条、
  第四条第方案层，「必答」由纯验证的第 11 问换成方案层问；
  这一面从此对「方案是不是最简、会不会实现不了意图」有入口（任务 8）。
- **非目标**：不替每个单元拍具体问句；不改 19 张卡；不改生产方法与测试实际内容；
  不加新门、新 schema、新调度器；不重审已交回单元。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `grep -c "更简\|过度兜底\|隐藏假设\|产品原则\|代码规范\|规范偏离"` 五个合同全部为 **0**；
  `runtime/review/stage-materials.json` 里 `principle_check` 出现 19 次，全部在可选槽位；
  `skills/wh-review/SKILL.md:155` 写着「十一问是上限，也是唯一一套；新增必答先合并或删掉一条旧问」；
  `grep -c "方案层"` 在 `build-plan.md`、`build-code.md`、`build-prd.md` 三份合同上均为 **0**；
  `grep -c "第 8 问"` 在 `unit-card.md` 上为 **0**。
- **改动后**：五个合同各有落点；问句扩到十二条且上限规则被替换、
  常量改名为 `SHARED_REVIEW_QUESTIONS`；`principle_check` 与 `principle_source`
  两槽进必填且有生成规则与读取契约；审查记录多一段方案结论（主审写）；
  八类病各有落点或具名 owner；build-plan 面多一条方案层先看。
- **与相邻 Phase 的边界**：P7 交阶段卡写法与 `SKILL.md`、`unit-card.md` 的当前字节；
  P10 交 `stage-materials.json` 与普通路线接线；P11/P12 交 `make-decision.md` 的两层边界；
  P19 只汇合原首判。本卡接在 P7、P10 之后写同一批审查文件，不改它们的产物结论。
- **主要风险**：最大风险是把「加了一段落点」写成「审查质量提高了」。
  替代走法只加问句不加落点，不选它，因为无落点的问句在卡面查不到，
  与现状「第 8、9 问没有落点」同形。选中走法同时动问句、五个合同、材料与产出结构，
  代价是五个合同的节结构不同构，必须逐合同写、不能统一改。
- **下一步**：lead 按「每个文件由谁改，先做什么？」指定唯一实施者与独立判者；
  具体单元问句由 lead 拿真实单元产出逐个定，本卡只交问题域与可判形态。
- **动手前必读**：`skills/wh-review/SKILL.md:138-157`（十一问与上限）、`:185-198`（八面必答）、
  `skills/wh-review/contracts/unit-card.md:31-56`（先看四条与落点）、
  `skills/wh-review/contracts/build-plan.md:48-51`（四问）、
  `runtime/review/stage-materials.json` 的 `units` 与 `stages` 两键、
  `skills/spec-plan/templates/phase-template.md:575-608`（G-2 字段内披露的正确姿势）。
- **未决事实**：第 12 问与常量改名已由用户决定 7 定死（叫第 12 问、
  改名 `SHARED_REVIEW_QUESTIONS`），不再未决。
  仍未决的两件：① `tests/contract/review-materials-contract.test.mjs` 的唯一写者
  （P7 与 P10 双主，待 lead 指定）；② 该测试 `declaredQuestionCount` 把
  「共用十二问」读成 **11**（10+序号映射差一位，2026-12-02 实读复现），
  是修映射还是改成数字形态读，由该测试写者定。
  两条都不改之前，T002 的第三、四件无法收口。

### 开工就绪表

本表只写本 Phase 的增量；机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | planned: quality/tests/p20-readiness-head.output | 机器 | lead 派发前指定的唯一实施者 |
| `node --version` | 0 | planned: quality/tests/p20-readiness-node.output | 机器 | 本地测试环境 owner |
| 人工核对：五个合同当前字节与卡内「改动前」实读值一致 | 一致 | planned: quality/evidence/build-code/P20/input-readback.md | 人 | 唯一实施者；独立判者复读 |
| 人工核对：`skills/wh-review/SKILL.md` 仍写「十一问是上限」，未被前写者改掉 | 未改 | planned: quality/evidence/build-code/P20/rule-still-present.md | 人 | P7 写主 |

## 这一 Phase 给谁用，什么时候用？

`p20-contract-writer`，改造八个核心单元审查面的人。
触发：P7 与 P10 已交回 `SKILL.md`、`unit-card.md`、`stage-materials.json` 的当前字节，
要动手改审查面那一刻。
真实输入：材料根下的 `skills/wh-review/SKILL.md`、五个合同与
`runtime/review/stage-materials.json` 的当前字节。
看到的变化：五个合同各多出本卡的落点段，问句层多一条规范合规问，
`principle_check` 从可选变必填且有生成规则，产出多一段方案结论。
不做什么：不重审 19 卡、不改生产方法正文、不替 lead 定具体单元问句。

两条限制：本卡写者不是这个时刻的使用者，只负责本节指针可读回。
八类病的归属见任务 7，具体单元问句的填空位见任务 4。

## 开始前读什么？

本节只列本卡实际用到的锚点；行位是 2026-12-02 的快照，读的时候按标题定位。

| 材料或锚 | 本卡用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/wh-review/SKILL.md:138-157` | 共用十一问原文、「第 1 问是强制产出」段、上限规则 | 写任务 1、任务 2 前 |
| `skills/wh-review/SKILL.md:185-198` | 八个审查面各一段「先看」与四句阶段必答 | 写任务 4 前 |
| `skills/wh-review/contracts/unit-card.md:31-56` | 现有落点段「先看四条」的写法与「这张表是谁的产物」 | 写任务 1、任务 4 前 |
| `skills/wh-review/contracts/unit-section.md:29-35` | 节面落点段（四条，比卡面少） | 写任务 4 前 |
| `skills/wh-review/contracts/build-plan.md:48-51` | 计划面现有四问（方案成立／验收可判／范围越界／风险覆盖） | 写任务 4 前 |
| `skills/wh-review/contracts/build-code.md:16-22` | 代码面「找什么」五条 | 写任务 4 前 |
| `skills/wh-review/contracts/build-prd.md:77-88` | PRD 面 Review focus 顺序 | 写任务 4 前 |
| `runtime/review/stage-materials.json` 的 `units`、`stages` 与 `non_stage` | 19 个 `principle_check` 槽位与字节载体 | 写任务 3 前 |
| `skills/wh-review/scripts/review-materials.mjs:23`、`:32`、`:49-96`、`:326-350`、`:824`、`:926`、`:937` | `SHARED_ELEVEN_QUESTIONS` 常量与其三处插值、`UNIT_INLINE_LIMIT_BYTES`（`:32`，160*1024）、`assertInlineBudget`、`materialAllowlistForRule` 的 `legal` 合成 | 写任务 2、任务 3 前 |
| `skills/wh-review/contracts/provider-protocol.md:51-59`、`:61-68` | provider 唯一语义输出边界、第一段结论与 findings 的既有分工 | 写任务 5 前 |
| `tests/contract/review-materials-contract.test.mjs:245`、`:284-310`、`:360-381` | 生成指令问句锚、按自称数读的两函数、`:380` 的 `optional` 断言（任务 3 后必红的出处） | 写任务 2、任务 3 前 |
| `tests/contract/ui-stage-review.test.mjs:48`、`:126-139`；`tests/contract/review-axes-contract.test.mjs:57` | 同一「共用十一问」锚的第二、第三处 | 写任务 2 前 |
| `skills/spec-plan/templates/phase-template.md:575-608` | G-2 示例：保留字段名、把披露写进值内 | 写任务 7 前 |
| `specs/Principles/README.md`（7645 字节，sha256 `d3322358f9a35c7ec44376008e0081291a5150606808c2d397778b8cdce28338`） | `principle_source` 指针槽的唯一目标；`principle_check` 的生成来源与挑条目规则。**只读，不进写集** | 写任务 3、任务 4 前 |
| `quality/reviews/` 下的真实审查记录 `.md`（例 `2026-11-30-053-p15-independent-unit-card-review.md`） | 方案结论三件的载体样例：首段结论／`## 方案结论`／findings 各长什么样 | 写任务 5 前 |
| `spec.md#需求到阶段追踪` | 本卡承接的 FR 与 AC | 交回前 |
| `phases/index.md#execution-index` 的 P7、P10 两行 | 同路径前写者与写序 | 开工前 |

`quality/...` 路径相对任务根；仓库路径相对认证工作树根。
原包研究、设计与交接各三件共 36 件在 `quality/evidence/decision-maker/` 逐包直达，本卡不改写。
991 条 finding 的类型分布由 lead 于 2026-12-02 交来，**本卡未取得该分布的可读原件**：
任务根下 `grep -rl "验证与门禁" quality/` 零命中，`grep -rl "方案层" quality/` 只命中
P17 与 P8 的三份单卡审查件，不是全批次分布件。
所以本卡只把它当「lead 报来的读数」引用，不写成已核实事实；
要核实时由 P19 汇合件或 lead 补交原件，owner 是 lead。

## 每个文件由谁改，先做什么？

- **新增**：N/A — 本卡只改既有审查合同与材料，不建新文件。
  新落点段写在各合同既有二级节内，不新建节级合同文件。
- **修改**：十四个路径，逐文件责任见下表。
  完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：`specs/Principles/` 全目录（原则正文与十五行表由原则 owner 维护）；
  `spec.md` 附录 A（26 条 AC 正文不因本卡改动）；
  `skills/decision-maker/`、`skills/phase-maker/`、`skills/task-maker/`、
  `skills/spec-maker/`、`skills/spec-prd/`、`skills/run-phase/` 六个单元的正文
  （本卡只改它们调用的审查合同，不改它们自己的动作）；
  `workflows/` 全目录；19 张既有卡与 `phases/index.md` 的其它行
  （本卡只追加自己那一行）；历史材料与 `quality/reviews/` 既有原件。

| 文件与锚 | 前写者 | 本卡修改（只加文字，按表内次序） | 失败归属 |
| --- | --- | --- | --- |
| `skills/wh-review/SKILL.md`（298 行） | P7 先写；P10 后补普通路线身份句 | 任务 1 改第 1、7 问与第 8、9 问落点指向；任务 2 删上限规则、加第 12 问；任务 5 加方案结论段；任务 6 加方案层单轮一节 | 共享冲突回 P7/P10 与 lead |
| `skills/wh-review/contracts/unit-card.md`（71 行） | P7 先写；P10 后补 | 任务 1 补第 8、9 问落点；任务 2 补规范合规落点；任务 4 补方案层问题域与可判形态；任务 5 补方案结论段 | 合同冲突回本卡写主 |
| `skills/wh-review/contracts/unit-section.md`（45 行） | 无前写者（索引无该路径） | 同 `unit-card.md` 四项，按节面五节结构写，不复制卡面六节 | 同上 |
| `skills/wh-review/contracts/build-plan.md`（73 行） | 无前写者（索引无该路径） | 任务 4 新增落点节（现 3 节，无「先看 N 条」）；任务 2 补规范合规；任务 5 补方案结论段 | 同上 |
| `skills/wh-review/contracts/build-code.md`（90 行） | 无前写者 | 任务 4 在「找什么」前后加落点与方案层（最简性、重复造轮子）；任务 2、任务 5 同批 | 同上 |
| `skills/wh-review/contracts/build-prd.md`（109 行） | 无前写者 | 任务 4 在 Review focus 段加落点与方案层（用户需求满足、不做用户不需要的）；任务 2、任务 5 同批 | 同上 |
| `runtime/review/stage-materials.json`（18034 字节） | P10 | 任务 3 把核心单元的 `principle_check` 从 `optional` 移到 `required`，并按预算腾挪压缩 `source_refs` | 共享冲突回 P10 与 lead |
| `skills/wh-review/scripts/review-materials.mjs` | 无前写者（索引无该路径） | 任务 2 常量改名 `SHARED_ELEVEN_QUESTIONS`→`SHARED_REVIEW_QUESTIONS`、改字面为十二问、改 `:824`／`:926`／`:937` 三处插值；任务 3 加 `principle_source` 与 `principle_check` 的允许键与生成说明 | 缺生产分支回本卡写主 |
| `tests/contract/review-materials-contract.test.mjs` | P7 与 P10 都列它 | 任务 2 改 `SHARED_QUESTIONS_HEAD`（`:245`）与「共用十一问」断言（`:284-310`）、修 `declaredQuestionCount` 差一位；任务 3 把 `:380` 的 `optional` 断言改成「required 或 optional 任一」并加 `principle_source` 断言 | 测试双主冲突回 lead 定唯一写者；见「已知预期红」 |
| `tests/contract/ui-stage-review.test.mjs` | 索引无该路径 | 任务 2 改 `:48` 的 `SHARED_QUESTIONS_HEAD` 与 `:126-139` 的「共用十一问」断言 | 缺前写者回本卡写主 |
| `tests/contract/review-axes-contract.test.mjs` | 索引无该路径 | 任务 2 改 `:57` 断言 `instruction` 含的串 | 缺前写者回本卡写主 |
| `tools/cli/check-phase-acceptance.mjs` | P7 | 任务 7 的 A1、A2 落点：加「同名不同路径」与「oracle 零命中」两类具名拒绝 | 共享冲突回 P7 与 lead |
| `runtime/stage/stage-content-contracts.mjs` | P7 | 任务 7 的 A7 落点：字段值里的括号说明与声明分开读，不再把诚实披露读成格式错 | 共享冲突回 P7 与 lead |
| `skills/spec-plan/templates/phase-template.md` | P7、P8、P9、P14 各有一段 | 任务 7 的 A1、A2、A7 落点：门禁写法要求「弄坏必红」、`oracle` 字段加「断言位置」、字段内披露写法推广到全部字段 | 四写主冲突回 lead 定写序 |

**写序**：`skills/wh-review/SKILL.md` 与 `contracts/unit-card.md` 由 P7、P10 先交当前字节，
本卡只在其后追加，不改前写者段落；`stage-materials.json` 由 P10 先交，
本卡只改 `units` 与 `stages.*.profiles` 的可选键位置。
`tests/contract/review-materials-contract.test.mjs` 现被 P7 与 P10 两行同时列为写入集，
本卡实施前必须由 lead 指定唯一写者；未指定前本卡不写该文件，只交改法。
`phase-template.md` 有四个前写者（P7、P8、P9、P14），本卡只追加三段，
不改它们的节序与机器标记字节，实施前同样由 lead 定写序。

- **读集**：上表十四个路径的当前字节、`specs/Principles/README.md`（只读，不进写集）、
  `spec.md#需求到阶段追踪`、`phases/index.md#execution-index`、`quality/reviews/` 下的
  真实审查记录 `.md`（样例载体），以及 lead 报来的 finding 类型分布读数。
- **定序写主**：同一路径同一时间只有一个写者；P7、P10 先交、本卡后追加；
  共享路径冲突回 lead 定唯一写者，不建第二套协调账本。
- **接口符号清单**：`SHARED_REVIEW_QUESTIONS`（原 `SHARED_ELEVEN_QUESTIONS`）、
  `SHARED_QUESTIONS_HEAD`、`UNIT_INLINE_LIMIT_BYTES`、`assertInlineBudget`、
  `materialAllowlistForRule`、`declaredQuestionCount`、`fieldValue`、`stringGateGaps`、
  `phaseReadinessRows`，全部只读核对。
- **合并责任**：五个合同的落点段由本卡唯一写者按表内次序串行写；
  冲突回最先写该路径的前写者；lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 已知预期红：T003 落盘后 `review-materials-contract.test.mjs` 必红，谁修、什么时候修

这一节只记一条**已经被算准的红**，不是缺陷报告，也不是免红许可。

**会红在哪**：`tests/contract/review-materials-contract.test.mjs:380`
写的是 `for (const key of ["intent_translation", "principle_check"]) expect(rule.optional, ...).toContain(key);`
——它断言 `principle_check` 在**可选**里。T003 把它移进 `required` 之后，这条断言必红。
2026-12-02 实读该文件确认：`:360-381` 的 `it.each(faces)` 对每个非 terminal 面都跑这句，
其中 `unit/card`、`unit/section`、`unit/decision-maker`、`unit/phase-maker`、
`unit/task-maker`、`unit/spec-maker`、`unit/spec-plan`、`unit/spec-prd`、`unit/spec-specify`
九个面的规则都来自 `units.*`，所以六个核心单元一改，至少六条断言同时红。

**这条红是预期的**，因为它测的是「`principle_check` 必须可选」——
而这正是本卡要改的旧状态。红证明改动真的生效了，不证明改错了。

**谁修**：`tests/contract/review-materials-contract.test.mjs` 的**唯一写者**。
该文件现在被 P7 与 P10 两行同时列为写入集（双主冲突，2026-12-02 实读 `phases/index.md`
的 P7 行与 P10 行两份写入集都含它）。lead 未指定唯一写者之前，**本卡不写该文件，只交改法**。
改法是三件：
① `:380` 的断言改成「`principle_check` 与 `principle_source` 在 `required` 或 `optional` 任一」，
按 `units.*.required` 实际值判，不再固定写 `optional`；
② 若某个面确实还留在 `optional`（非核心单元），该面对应断言改成读该面自己的实际位置，
不做全局统一断言；
③ 新增一条断言：`principle_source` 若在 `required`，生成指令必须含「指针 + sha256」的形态要求。

**什么时候修**：**T003 落盘的同一次提交内**，不推到下一轮。
理由：这条红留在树上会让后续任何一次全量 `vitest` 都红，
而「红着提交」正是本卡任务 7 的 A5「永远为真」与 A1「门禁没测目标」要修的病之一。
先改断言、再跑全量、绿了才算 T003 完成。

**同样会红的第二处**：`tests/contract/ui-stage-review.test.mjs` 与
`tests/contract/review-axes-contract.test.mjs` 各有「共用十一问」字面断言。
T002 改名后它们会红；修法与上面同批，由各自写者改，不推到下一轮。

**这里还有一层工具缺陷，写清楚免得下一读者误判**：
vitest 在文件名拼错时**静默丢弃且 exit 0**。2026-12-02 实测三条：

| 命令 | 实际输出 | 退出码 |
| --- | --- | --- |
| `npx vitest run tests/contract/review-materials-contract-typo.mjs` | `No test files found` | 1（**单独传错名才退 1**） |
| `npx vitest run <真文件名> tests/contract/nope-typo.test.mjs` | `Test Files  1 passed (1)` | **0** |
| `npx vitest run <真文件名> tests/contract/ui-stage-review.test.mjs` | `Test Files  2 passed (2)` | 0 |

也就是说：**夹一个错名在多个文件里，错名被静默吞掉、退出码仍是 0**。
所以凡是「跑完看到绿」的读数，必须同时核 `Test Files` 的数字等于你数的文件数；
数字对不上就是有文件被吞了，不是全绿。这条写进任务 7 的 A1 专段作为辅助判据。

### 五个合同为什么不能统一改？

本节是任务 4 的写入依据：三个合同的节结构不同构，统一改会写出一段落不上的话。
下表是 2026-12-02 实读的节数与落点现状。

| 合同 | 二级节数 | 现有落点机制 | 缺口 |
| --- | --- | --- | --- |
| `unit-card.md` | 5（卡面身份／材料只给这些／先看四条／不归本面／结果怎么写） | 有「先看四条（十一问在本面的落点）」，覆盖第 1、4、5、7、10 问 | 第 8、9 问无落点；无规范合规问；无方案结论段 |
| `unit-section.md` | 5（节面身份／材料只给这些／先看四条／不归本面／结果怎么写） | 有「先看四条」，覆盖第 1、2、3、4、5、10 问 | 第 6、7、8、9、11 问无落点；无规范合规问；无方案结论段 |
| `build-plan.md` | 3（哪些作者单元复用本合同？／材料与问题／结果与处置） | 无「先看 N 条」；只有「每个 Phase、每条 AC 都回答同一四问」 | 四问在合同里未映射到十一问编号（映射只写在生成指令里）；无第 8、9 问落点；无规范合规；无方案结论段 |
| `build-code.md` | 9（必需正文／找什么／作者怎样调用／审查执行者与来源／怎样报告／terminal 段／审查顺序和重点／执行方式与失败／输出与处置） | 无落点；「找什么」五条是检查项，不是问句落点 | 五条里只有「过度复杂度」一条擦到方案层；无规范合规；无方案结论段；terminal 段重复一套顺序 |
| `build-prd.md` | 6（Review identity／Author-unit branch／Required packet materials／Review focus／Debate／Failure and provenance） | 无落点；Review focus 是一段顺序清单 | 方案层只有「unnecessary scope」一条；无规范合规；无方案结论段 |

**结论**：五个合同里只有两个有落点机制，三个没有；有落点的两个也只覆盖十一条问句里的一部分。
所以任务 4 的动作是「逐合同补它缺的落点机制」，不是给五个合同加同一段话。

## 怎么验证？

本卡没有生产改动，所以没有「改前失败、改后通过」的产品字节基线。
真实的三个判定对象是：五个合同的落点段（人读）、`principle_check` 的必填与生成规则（人读加 JSON 结构）、
八类病的归属表（人读）。三条都只能人读；命令只作辅助读数，退 0 不能替语义结论。

材料结构必须两端都过，命令在材料根跑：

```sh
node tools/cli/run-checks.mjs --material-root "$PWD"
```

期望末行 `errors=0` 与 `ALL CHECKS PASSED`，且 `phase_count=20`；`task_count` 只报读数。
逐卡验收读回在仓库根跑，期望 `3 rows; 0 failed`：

```sh
node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P20-review-process-upgrade.md
```

改前基线取 2026-12-02 十九卡全部交回后的状态：`phase_count=19`、`task_count=64`、
十九卡逐卡 `0 failed`。本卡落盘后这两个值都应变化，未变化说明索引行没写进去。

不适用 —— 本卡没有页面、组件、布局或交互交付：写集不含 `apps/`、`.tsx`、`.vue`，
仓库无 `apps/`。判定依据：任务根
`quality/evidence/build-plan/2026-11-30-015-conditional-ui-applicability.md`
（28 行，sha256 `f365f387af5e55b096c1f846e207c821882014ffb35499d3b2dfbd2c767cba13`，
2026-12-02 实读）。若本卡实际读到页面或组件写集，按该件重判。

### 同输入正反例怎样判？

期望来自用户四条决定、本卡「改动前」实读值与五个合同的当前字节，不由实施者自报结论生成。
副本只在测试者同进程受控 scratch 建、用、`finally` 收，原业务与历史只读。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 五个合同的改造后真实字节 | 每合同有一节落点，且落点句能指到具体问号编号 | 缺落点回本卡写主 |
| 删掉 `unit-card.md` 的「第 8 问落到哪一行」一句 | 独立读者指不出隐藏假设问在哪判，记缺落点 | 恢复同字节后重读 |
| 把第 7 问改回「答没有就算过」 | 独立读者判「更简做法未被举证」，该面不通过 | 回本卡写主补对照要求 |
| 只加第 12 问、不改 `SKILL.md` 的上限规则 | 独立读者判「加问即违约」，该面不通过 | 同批改上限规则 |
| 只改 `SKILL.md`、不改 `review-materials.mjs` 字面 | 生成指令仍写「共用十一问」，两处各说一套 | 同批改字面与测试 |
| `stage-materials.json` 把 `principle_check` 移进 `required` 但超预算 | 组包器报预算错，不产出请求 | 按任务 3 腾挪 `source_refs` 后重跑 |
| 八类病里某类没写归属 | 归属表缺行，独立读者判该病无人接 | 回本卡写主补 owner |
| 新加一条审查轨或第二个审查者 | 与 R-008「不改审查强度」冲突，判不通过 | 撤该轨后重判 |
| `principle_source` 的 sha256 被改一位 | 审查记 `unavailable`，且**不许**退回用 `principle_check` 当依据 | 重取 sha 后重跑该面 |
| `principle_source` 被写成内联十五条正文 | 组包器判 `MATERIAL_FORBIDDEN` | 换回指针形态 |
| 把 `spec`／`research`／`design` 一起放开 | 材料面越界，判不通过 | 只留原则文件，三条禁恢复 |
| 让 provider 交方案结论四槽 | 越过 `provider-protocol.md:59`，判不通过 | 改由主审记录作者写 |
| 跑一次 `vitest` 但 `Test Files` 数字小于数的文件数 | 有文件被静默吞掉，该次读数按「没跑」记，不记通过 | 修正文件名后重跑，读到数字相符 |

只收到声明清单时，结论写明「只能核声明，不能发现未声明冲突」。
没有所需全件时，该面记 `incomplete`，不写成通过。

### 失败与回滚

落点写错合同只回该合同的写主；问句改动只回 `SKILL.md` 写主；
材料预算超限只回 `stage-materials.json` 写主，其它面继续。
回滚只撤本作业在 workspace 的改动，`quality/evidence/` 下新增的证据目录不可回滚：
成功、失败、`incomplete` 都按不可变原件保留，撤销结论时只追加一条引用原记录的新状态。
不整份 checkout、不删真实业务物、不改原判词、不重写 `spec.md` 已有段落。
不可逆步骤 N/A — 本卡不写库、不发布、不改权限。

## 下一消费者拿什么继续？

- **下游**：lead 拿五个合同的落点机制与八类病归属表，逐单元定具体问句；
  P11/P12 的审查执行者拿改造后的合同与「方案结论」段结构；
  后续实施者拿任务清单逐条落地。
  具体单元问句的填空位、可判形态与归属见任务 4 与任务 7。
- **残余与未闭环**：五个合同的实际改造、`principle_check` 的必填与生成规则、
  八类病里归 `tools/cli/` 与 `runtime/` 的两类工具性修法，全部尚未执行，记 `incomplete`，
  时点在本阶段实施交回前。
  `tests/contract/review-materials-contract.test.mjs` 的双主冲突未裁决，记 `incomplete`，
  owner 是 lead。第 12 问的编号口径未定，记 `incomplete`，owner 是 wh-review owner。
- 计划证据文件名只标用途；实施以现 appendRecord 与 captureCommand 实际返回 ref 逐次保存。
- 本卡不签 root 阶段完成，不代反思、成本与正式交接。

## 每张任务卡怎么写？

本 Phase 按改造面切成八个任务：问句改造、加规范合规问与常量改名、材料供给与原则指针槽、
逐单元方案层框架、产出结构与主审记录作者、方案层单轮、八类病归因、build-plan 面的方案层先看。
八个任务都只交「要改什么」，不改任何实际文件。
任务编号本 Phase 内从 T001 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。
**顺序**：T001 → T002 → T003 → T004 → T005 → T006；T007、T008 各只依赖 T004
（与 T005、T006 可并行；同路径只有一个写者）。
第八个任务是 lead 2026-12-02 追加确认的「build-plan 面缺方案层先看」，
已按追加要求并入本清单，不再算额外项。

### 任务 1：改造第 1、7 问并给第 8、9 问补落点

为什么做：第 7 问现在只问「有没有更小做法」，答「没有」就算过；
第 1 问只要填满三列表就算兑现；第 8、9 问在卡面查不到落点。
谁在什么时候用：`p20-contract-writer`，改 `SKILL.md` 与两个卡／节合同那一刻。
真实输入：`skills/wh-review/SKILL.md:141-151` 十一条问句原文、
`contracts/unit-card.md:31-56` 的「先看四条」、`contracts/unit-section.md:29-35` 的四条。
交付什么：第 7 问带上「被否的更简做法 + 为什么不用 + 代价」三件对照要求；
第 1 问补「这条意图的用户结果在产物哪一步被产生」的实质判据；
第 8、9 问在两个有落点的合同里各有落点句。
失败信号：只改问句文字不加落点；或落点句写成「要注意方案质量」这类不可判的话。
不做什么：不合并、不删任何一条旧问；不改 `make-decision.md` 的四问。
前置：P7 交回 `SKILL.md` 与 `unit-card.md` 当前字节。
怎么做：先读十一条问句与两处落点段；按上表写；第 7 问的对照要求写成三个必答槽，
每个槽写不出具体对象即按未答记。
怎么验收：验收 1；两个合同各一条落点句由独立读者回读。
证据：合同改造前后两份完整字节与独立读者回读原件。
下游（含何时停）：任务 2 接它改同一份 `SKILL.md`；缺前写者字节时停该面。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-025；N-015；用户决定 1（问句改造不合并）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：把「答没有就算过」换成「必须给对照」，更简方案从此有人举证。
- **输入**：`skills/wh-review/SKILL.md:141-151`、`skills/wh-review/contracts/unit-card.md:31-56`、
  `skills/wh-review/contracts/unit-section.md:29-35`。
  consumer 是后续审查执行者与任务 2、4、5；缺件回 P7 写主。
- **文件 / 符号**：`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/unit-card.md`、
  `skills/wh-review/contracts/unit-section.md`；符号为节标题 `## 共用十一问` 与 `## 先看四条`。
- **动作**：只改审查合同文字，不改生产方法与测试。第 7 问加三个必答槽；
  第 1 问加「用户结果在哪一步被产生」判据；第 8、9 问在卡面与节面各补一条落点句。
- **使用场景**：`p20-contract-writer`｜P7 交回 `skills/wh-review/SKILL.md` 当前字节之后｜
  `skills/wh-review/contracts/unit-card.md` 与 `skills/wh-review/SKILL.md` 的现行正文｜
  两个合同的落点句都能指到第 8、9 问的具体判据｜
  不做什么：不合并或删除任何旧问、不改 `make-decision.md` 四问。
- **输出 / 失败**：第 1、7 问改造完成且第 8、9 问有落点；
  只改措辞不加落点、落点写成不可判口号、擅自删旧问均判失败。
- **边界 / 禁止改动**：`specs/Principles/`、`spec.md` 附录 A、六个单元技能正文、
  `workflows/`、19 张既有卡、`quality/reviews/` 既有原件一律只读；
  不加新门、新 schema、新审查轨。
- **依赖**：无
- **测试层级 / 技能**：主技能 `testing-system-blueprint` 定分面与证据；
  面是合同落点可读与问句可判；无 UI、无数据库、无新服务。
- **场景 / 夹具或服务**：正例是改造后两份合同真实字节；
  负例是同进程 scratch 副本删掉第 8 问落点句、把第 7 问改回「答没有就算过」。
  清理只回收本作业 scratch，不覆盖正式源。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const card=readFileSync('skills/wh-review/contracts/unit-card.md','utf8'); const skill=readFileSync('skills/wh-review/SKILL.md','utf8'); assert.match(card,/第\s*8\s*问/,'ORACLE-P3-REVIEW-CONTRACT 缺第 8 问落点'); assert.match(card,/第\s*9\s*问/,'ORACLE-P3-REVIEW-CONTRACT 缺第 9 问落点'); assert.match(skill,/被否的?更简/,'ORACLE-P3-REVIEW-CONTRACT 第 7 问未要求被否更简做法');"` # 反例：删掉任一落点句 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：`unit-card.md` 全文 `grep -c "第 8 问"` 为 0，
  `SKILL.md` 无「被否的更简」字样，故本命令当前**必然 RED**；
  该 RED 是目标 RED，不是环境失败，也不是 setup 失败。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT；缺第 8 或第 9 问落点时断言必须失败；
  缺文件或导入失败只记环境失败，不算 RED。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT；两个合同各有一条具名落点句，
  第 7 问要求给被否更简做法与代价；命令只证字面在场，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-1/`
  下的 `contracts-before.md`、`contracts-after.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判三份合同文字是否落位，不证明审查质量提高，不证明审查者会用。
- **停止 / 恢复**：前写者字节不可读时停该面，回 P7 写主；其它面继续。
- **完成**：前置（不作完成条件）：两合同当前字节可读。
  完成条件（只写效果）：独立读者能指到第 8、9 问各自的落点句，
  且第 7 问的三件对照要求在同一处能读全；指不出即未完成。

### 任务 2：删上限规则、新增第 12 问「规范合规」、并把常量整体改名

为什么做：现在加问就违约，而「违反哪条产品原则、哪条代码规范、越了哪条边界」
这一问在十一条问句里根本不存在。用户 2026-12-02 第二批决定第 7 条另定：
编号就叫**第 12 问**，且 `SHARED_ELEVEN_QUESTIONS` 要**改名**——
名字里带「ELEVEN」而内容变十二条，是同一份事实两处不一致，比不改还糟。
谁在什么时候用：`p20-contract-writer`，任务 1 改完同一份 `SKILL.md` 之后。
真实输入：`skills/wh-review/SKILL.md:155-157` 的上限规则三条、
`skills/wh-review/scripts/review-materials.mjs:23` 的 `SHARED_ELEVEN_QUESTIONS` 字面、
`skills/wh-review/scripts/review-materials.mjs:824`、`:926`、`:937` 三处插值引用、
`tests/contract/review-materials-contract.test.mjs:245` 的 `SHARED_QUESTIONS_HEAD`
与 `:284-310` 的断言。
交付什么，四件：① 上限规则改成「问句可扩，但每条必答必须有落点」；
② 第 12 问「规范合规」按十一段体例加入，问法要求答三件
（违反十五条产品原则哪一条、给编号；违反哪条代码规范、给路径；越了哪条边界、给所有者），
三件里至少一件必须给具体对象，否则按未答记；
③ 常量改名 `SHARED_ELEVEN_QUESTIONS` → `SHARED_REVIEW_QUESTIONS`，
字面从「共用十一问」改成「共用十二问」并在末尾补第 12 问；
④ 所有引用处同批改，见下表，**不许只改一处**。
失败信号：只改 `SKILL.md`、生成指令仍写「共用十一问」；只加问不加落点；
常量名字改了但字面还是十一问；或改了常量却漏掉某个引用处。
不做什么：不改 `specs/Principles/` 的十五条正文；不改生成指令的其余部分；
不改 `skills/wh-review/contracts/` 五个合同的其余段落（规范合规落点归任务 4）。
前置：T001 交回改造后的 `SKILL.md`。
怎么做：先把上限三条替换成新规则；再加第 12 问；
再 `grep -rn "SHARED_ELEVEN_QUESTIONS" .` 把引用找全（2026-12-02 实读只有
`skills/wh-review/scripts/review-materials.mjs` 一处定义加三处插值，共 4 处，
但实施时必须重新 grep，不照抄本卡读数）；然后按「常量改名清单」逐处改。
最后把测试的「共用十一问」断言改成按自称数读，允许多问——
**注意这是已知工具缺陷**：`declaredQuestionCount` 用 `十([一二三四五六七八九])`
映射成 10+序号，所以「共用十一问」被读成 **10**、「共用十二问」被读成 **11**，
差一位；改成十二问后断言下限仍会低估一条。修法两件：
把该映射改成 10+序号+1，或改成按「共用 N 问」的数字形态读并保留中文数字兜底。
这一条归 `tests/contract/review-materials-contract.test.mjs` 的写者，本卡只交规范。
怎么验收：验收 1；生成指令与技能正文两处口径一致由独立读者回读；
旧常量名 grep 为 0。
证据：改造前后两份 `SKILL.md`、生成指令实跑输出、改名前后 grep 读数与测试改前改后读数。
下游（含何时停）：任务 4 用它补五合同落点；缺 T001 时停。

#### 常量改名清单（2026-12-02 实读，实施时必须重新 grep 核对）

`grep -rn "SHARED_ELEVEN_QUESTIONS" .`（排除 `node_modules`）命中 **4 处，全在同一文件**：

| 位置 | 形态 | 改法 |
| --- | --- | --- |
| `skills/wh-review/scripts/review-materials.mjs:23` | 定义 `export const SHARED_ELEVEN_QUESTIONS = "共用十一问：1 …"` | 改名为 `SHARED_REVIEW_QUESTIONS`，字面改「共用十二问」并补第 12 问 |
| `skills/wh-review/scripts/review-materials.mjs:824` | 阶段面生成指令里 `${SHARED_ELEVEN_QUESTIONS}` 插值 | 跟着改名，字面自动变 |
| `skills/wh-review/scripts/review-materials.mjs:926` | 单元整体面生成指令里同一插值 | 同上 |
| `skills/wh-review/scripts/review-materials.mjs:937` | 单元卡／节面生成指令里同一插值 | 同上 |

**同时要改但不是常量的三类**（同批，否则口径分叉）：

| 类别 | 位置 | 为什么必须同批 |
| --- | --- | --- |
| 技能正文标题与正文 | `skills/wh-review/SKILL.md:138` 标题 `## 共用十一问`、`:140`、`:189-192` 四句阶段面必答里各带「共用十一问第 N 问」 | 标题是测试的锚（`SHARED_QUESTIONS_HEAD`），不改则常量改了也对不上 |
| 测试常量与断言 | `tests/contract/review-materials-contract.test.mjs:245`、`:284-310`；`tests/contract/ui-stage-review.test.mjs:48` 有同一常量 `SHARED_QUESTIONS_HEAD`；`tests/contract/review-axes-contract.test.mjs:57` 断言指令含该串 | 三处测试各读一份锚，漏一处就有一处永远读旧口径 |
| 别处引用「共用十一问」的正文 | `skills/decision-maker/SKILL.md`、`skills/decision-maker/scripts/dispatch.mjs`、`skills/phase-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/contracts/` 五个合同、`workflows/` 四份 SKILL.md | 它们只写「见共用十一问」这类指针。**指针不改不算错**（指向的节还在），但改了名之后这些句子会读成旧称；至少要把「共用十一问」这一称法统一，避免下一读者以为还有第二套问集 |

改名后自检：`grep -rn "SHARED_ELEVEN_QUESTIONS" . | grep -v node_modules | wc -l` 期望 **0**。

**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-025；N-015；用户决定 1（增加新问题）、用户决定 7（叫第 12 问、常量改名）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：上限规则是加问的硬阻碍，先拆它，再加问；
  常量名与条数一致才不会被下一读者读成两套口径。
- **输入**：`skills/wh-review/SKILL.md:152-157`、`skills/wh-review/scripts/review-materials.mjs:23`、
  `:824`、`:926`、`:937`、`tests/contract/review-materials-contract.test.mjs:245`、`:284-310`、
  `tests/contract/ui-stage-review.test.mjs:48`、`tests/contract/review-axes-contract.test.mjs:57`。
  consumer 是任务 4 与所有审查执行者；缺件回本卡写主与 lead。
- **文件 / 符号**：`skills/wh-review/SKILL.md`、`skills/wh-review/scripts/review-materials.mjs`、
  `tests/contract/review-materials-contract.test.mjs`、`tests/contract/ui-stage-review.test.mjs`、
  `tests/contract/review-axes-contract.test.mjs`；
  符号 `SHARED_ELEVEN_QUESTIONS`→`SHARED_REVIEW_QUESTIONS`、`SHARED_QUESTIONS_HEAD`、
  `declaredQuestionCount`、`countsNumberedQuestions`。
- **动作**：替换上限三条为「问句可扩」规则；加第 12 问；常量改名并改字面；
  四处插值引用同批改；三处测试锚同批改；修 `declaredQuestionCount` 的中文数字差一位。
  不改十五条原则正文，不改生成指令其余段落。
- **使用场景**：`p20-contract-writer`｜T001 交回 `skills/wh-review/SKILL.md` 之后｜
  `skills/wh-review/scripts/review-materials.mjs` 与 `tests/contract/review-materials-contract.test.mjs`
  的现行断言｜技能正文与生成指令两处都读成十二问口径｜
  不做什么：不改 `specs/Principles/` 正文、不加第二个问句表。
- **输出 / 失败**：上限规则被替换、第 12 问落地、两处口径一致；
  只改一处、加问不加落点、删旧问均判失败。
- **边界 / 禁止改动**：`specs/Principles/`、`spec.md` 附录 A、六个单元技能正文、
  其它测试文件、`runtime/` 全目录只读（`stage-content-contracts.mjs` 归任务 7）。
- **依赖**：T001
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是问句口径一致与测试断言不锁旧条数；命令级可判。
- **场景 / 夹具或服务**：正例是改造后 `SKILL.md` 与生成指令实跑输出；
  负例是 scratch 副本只改 `SKILL.md` 不改字面，实跑生成指令应读到旧口径。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync,readdirSync} from 'node:fs'; const skill=readFileSync('skills/wh-review/SKILL.md','utf8'); const scripts=readFileSync('skills/wh-review/scripts/review-materials.mjs','utf8'); assert.doesNotMatch(skill,/新增必答先合并或删掉一条旧问/,'ORACLE-REVIEW-LENS 上限规则仍在'); assert.match(skill,/规范合规/,'ORACLE-REVIEW-LENS 缺第 12 问'); assert.match(scripts,/共用十二问/,'ORACLE-REVIEW-LENS 生成指令字面仍是十一问'); assert.doesNotMatch(scripts,/SHARED_ELEVEN_QUESTIONS/,'ORACLE-REVIEW-LENS 旧常量名仍在'); assert.match(scripts,/SHARED_REVIEW_QUESTIONS/,'ORACLE-REVIEW-LENS 新常量名未落地');"` # 反例：只改技能正文不改字面、或只改名不改字面 → 各自必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：`SKILL.md:155` 仍有该句、全文 `grep -c "规范合规"` 为 0、
  字面常量仍是「共用十一问」、`SHARED_ELEVEN_QUESTIONS` 仍有 4 处、
  `SHARED_REVIEW_QUESTIONS` 命中 0，故本命令当前**必然 RED**，且五条断言各自独立可红。
- **RED 目标失败**：ORACLE-REVIEW-LENS；上限规则仍在、缺第 12 问、
  字面未改、旧常量名仍在、新常量名未落地，五者任一成立必须失败。
- **GREEN 判定器**：ORACLE-REVIEW-LENS；五断言全过，
  仓库内 `grep -rn "SHARED_ELEVEN_QUESTIONS"` 为 0，
  且独立读者能读出第 12 问的三件必答（原则编号、规范路径、边界所有者）。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-013/doc-1/`
  下的 `skill-before.md`、`skill-after.md`、`instructions-run.output` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判三处口径一致，不证明审查者会答第 12 问，不证明答得对。
- **停止 / 恢复**：字面常量或测试断言不可读时停该面；
  `tests/contract/review-materials-contract.test.mjs` 的双主冲突未裁前不写该文件，只交改法。
- **完成**：前置（不作完成条件）：三处当前字节可读。
  完成条件（只写效果）：独立读者在技能正文与生成指令里读到同一套问句口径，
  且第 12 问要求的三件里至少一件能给具体对象；读不出即未完成。

### 任务 3：改材料供给——`principle_check` 进必填，外加原则原文的指针槽

为什么做三件事。
一是 19 个单元都有 `principle_check` 这个槽位、19 份请求零使用——一个从没被要求的槽位等于没有。
二是这个槽位现在语义含糊：它到底该装「原则正文」还是「作者核对的结论」，没人写清，
于是没人敢填。
三是审查者根本拿不到原则原文：`units.*.forbidden` 把 `research`、`design` 挡在外面，
而原则文件不在任何 `required` 或 `optional` 里（2026-12-02 实读：10 个单元的 `forbidden`
全含 `spec`/`research`/`design`，没有一个含 `specs/Principles/`）。
用户 2026-12-02 第二批决定第 5 条给定解：**不加全文，加一个必填槽装指针 + sha256**。
理由是两道：预算 163840 字节、lead 报 P9 已用 94%；复制正文会造成第二份权威。

谁在什么时候用：`p20-material-writer`，任务 2 交回后改材料矩阵那一刻。
真实输入：`runtime/review/stage-materials.json` 的 19 处 `principle_check`
与 10 个单元的 `forbidden` 列表、`skills/wh-review/scripts/review-materials.mjs` 的
`UNIT_INLINE_LIMIT_BYTES`（`:32`，值 160*1024=163840）、`assertInlineBudget`（`:49-96`）
与 `materialAllowlistForRule`（`:326-350`）、`specs/Principles/README.md`
（7645 字节，sha256 `d3322358f9a35c7ec44376008e0081291a5150606808c2d397778b8cdce28338`，
2026-12-02 实读）。
交付什么，五件：
① **`principle_check` 的语义澄清**：它装的是**作者的原则核对结论**，不是原则正文。
写成一句能判的话：值必须是「命中哪条原则（编号）→ 这条意图/设计为什么撞上它 → 怎么改或为什么不该改」
三段齐的结论，不是十五条的抄本。
② **新增一个槽 `principle_source`**，进 `required`，值 = 原则原文的路径指针 + sha256，
形状固定为 `specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`；
包里**不复制**十五条正文。
③ **只放开原则这一个文件**：六个核心单元的 `forbidden` 里不出 `specs/Principles/`，
但它不进 `forbidden` 也不等于放开整份 `spec`/`research`/`design`——那三样继续禁。
④ **读取契约**：审查者按指针去读原文；指针打不开、文件不存在或 sha 对不上，
本次审查记 `unavailable`，**不许拿作者的 `principle_check` 当依据**（那是被审对象的自述）。
⑤ 预算腾挪方案：`source_refs` 可压缩，腾出的空间给 `principle_check` 与 `principle_source`。
失败信号：只改成必填、不写生成规则，作者只能凭猜填；
把 `principle_source` 写成内联十五条正文；把 `spec`/`research`/`design` 一起放开；
或写成必填、预算不腾挪，组包器直接报预算错。
不做什么：不把 `principle_check` 做成新 schema；不一次改完 19 个单元；
不在包内放原则正文；不动 `specs/Principles/` 的任何字节。
前置：T002 交回第 12 问口径（`principle_check` 是它落地的材料）。
怎么做，按序四步：
第一步，只改六个核心单元（decision-maker、phase-maker、task-maker、
spec-prd、run-phase、spec-maker），其余单元留 `optional` 并写理由。
第二步，`principle_source` 进这六个单元的 `required`；
值只允许「路径指针 + sha256」一种形态，不接受全文、不接受只有路径没有 sha。
第三步，写生成规则，规则必须能回答三件：从哪读（`specs/Principles/README.md` 十五行表）、
挑哪几条（判据：本单元产出的哪类决定会撞上这条原则的哪一句）、
挑不出时写什么（`无原则可查` 加 owner，不假装查过）。
第四步，按预算腾挪：四键合计上限 163840 字节（实读自 `:32`）；
lead 报 P9 实测已用 153869（94%）——这个占用率本卡未复核，按 lead 读数用；
`source_refs` 从「逐条路径全列」改成「本包内可读的目录指针 + 字数声明」腾空间；
腾不出时按实际读数写 `incomplete` 与 owner，不硬塞。
怎么验收：验收 2；组包器实跑一次正例、一次超限负例、一次「指针打不开」负例。
证据：改造前后两份 `stage-materials.json`、组包实跑输出、预算读数与指针失败负例原件。
下游（含何时停）：任务 4 的规范合规落点消费它；预算腾不出时停任务 4 的材料面。

#### `principle_source` 与 `principle_check` 各装什么（唯一口径）

| 槽 | 装什么 | 谁写 | 形态 | 打不开时 |
| --- | --- | --- | --- | --- |
| `principle_source` | 原则原文的**位置**，不是内容 | 派发者 | `specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>` | 本次审查记 `unavailable`，不许退回用 `principle_check` 当依据 |
| `principle_check` | **作者**按原文核对后的结论 | 被审对象作者 | 三段：命中哪条（编号）→ 为什么撞上 → 怎么改或为什么不该改 | 不适用（这是被审材料，缺了就是缺材料） |

**为什么两槽都要**：只给 `principle_source`，审查者读得到原文但不知道作者核过没有；
只给 `principle_check`，审查者拿到的是被审对象的自述、无法反查。
两槽都在，才能问出「你说没撞 P-009，但我按原文读是撞了」——这才是方案层的问题。
两者的分工同 `provider-protocol.md` 的「第一段结论与 findings 的分工」一个道理：
原件归一个来源，结论归另一个来源，互不替代。

**指针槽的边界（不许越界）**：`principle_source` 指向的是
`specs/Principles/README.md` 十五行导航表。逐条原则正文在
`intent.md`／`enforcement.md`／`acceptance.md`／`judgment.md`／`upkeep.md` 五份组文件里，
本卡**不**把它们加入槽位——那会让包里的可读范围涨到五份文件，
正是用户否掉的「复制正文造成第二份权威」的另一种写法。需要读正文时按 README 的正文锚点自行打开。

**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-025；N-015；用户决定 4（核心单元审查是重点）、
  用户决定 5（原则原文用指针 + sha256 槽）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：把「有这个槽位」变成「必须有内容、知道怎么生成、且能反查原文」。
- **输入**：`runtime/review/stage-materials.json` 的 `units`（10 键）与 `stages`、`non_stage`；
  `skills/wh-review/scripts/review-materials.mjs` 的 `UNIT_INLINE_LIMIT_BYTES`（`:32`）、
  `assertInlineBudget`（`:49-96`）、`materialAllowlistForRule`（`:326-350`）；
  `specs/Principles/README.md` 十五行表（7645 字节，sha256 `d3322358…`，2026-12-02 实读）。
  consumer 是六个核心单元的作者与任务 4；缺件回 P10 与原则 owner。
- **文件 / 符号**：`runtime/review/stage-materials.json`（`units.*.required`／`optional`／`forbidden`）、
  `skills/wh-review/scripts/review-materials.mjs`（`materialAllowlistForRule`、`assertInlineBudget`）、
  `skills/wh-review/contracts/` 五个合同的「材料只给这些」段（与任务 4 同批）；
  符号 `principle_check`、`principle_source`、`UNIT_INLINE_LIMIT_BYTES`、`legal`。
- **动作**：六个核心单元把 `principle_check` 移进 `required`，并新加 `principle_source` 到 `required`；
  六个单元的 `forbidden` 不列 `specs/Principles/`，但 `spec`／`research`／`design` 三样继续禁；
  写 `principle_check` 生成规则；写 `principle_source` 的「指针打不开即 unavailable」契约；
  按实测腾挪预算。**不改** `stage-materials.schema.json` 的结构（`unitRule` 的
  `required` 是固定键名表，`required`／`optional` 数组的元素是自由字符串，
  加 `principle_source` 不碰 schema）。
- **使用场景**：`p20-material-writer`｜T002 交回第 12 问口径之后｜
  `runtime/review/stage-materials.json` 与 `skills/wh-review/scripts/review-materials.mjs`
  的现行矩阵｜六个核心单元的 `required` 里同时有 `principle_check` 与 `principle_source`，
  且审查者按指针读得到原文、读不到就记 `unavailable`｜
  不做什么：不新增 schema 结构、不在包内放原则正文、不一次改完 19 个单元。
- **输出 / 失败**：六单元两槽进必填、语义澄清一句、生成规则三件、读取契约、预算方案；
  只改必填不写规则、把原文内联进槽、放开 `spec`/`research`/`design`、
  或改了必填但组包超预算，均判失败。
- **边界 / 禁止改动**：`specs/Principles/` 全目录字节只读（本卡不复制、不改写、不搬移）；
  `spec.md`、六单元技能正文、`workflows/`、既有 19 卡只读；
  不改 `stage-materials.schema.json` 的结构定义；不放宽 `spec`／`research`／`design` 三条禁。
- **依赖**：T002
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是矩阵键位、生成规则可读、预算实测、指针失败负例；命令级可判。
- **场景 / 夹具或服务**：正例是改造后矩阵与一次真实组包的请求字节数读数；
  负例三个：scratch 副本把 `principle_check` 塞成超长文本（组包器报预算错）、
  把 `principle_source` 写成内联十五条正文（应判 `MATERIAL_FORBIDDEN`）、
  把 sha256 改一位（审查应记 `unavailable` 而非拿 `principle_check` 当依据）。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const m=JSON.parse(readFileSync('runtime/review/stage-materials.json','utf8')); for (const unit of ['decision-maker','phase-maker','task-maker','spec-prd','run-phase','spec-maker']) { assert.ok(m.units[unit].required.includes('principle_check'),'ORACLE-P3-REVIEW-MATERIAL-FACES '+unit+' principle_check 未进 required'); assert.ok(m.units[unit].required.includes('principle_source'),'ORACLE-P3-REVIEW-MATERIAL-FACES '+unit+' principle_source 未进 required'); assert.ok(!(m.units[unit].forbidden||[]).includes('specs/Principles/README.md'),'ORACLE-P3-REVIEW-MATERIAL-FACES '+unit+' 原则文件仍在 forbidden'); }"` # 反例：把任一单元的两槽之一移回 optional、或把原则文件列进 forbidden → 各自必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：六个单元的 `principle_check` 全在 `optional`、
  `required` 里没有该键；`principle_source` 在 `runtime/review/stage-materials.json`
  全文命中 **0** 次；故本命令当前**必然 RED**，三组断言各自独立可红。
- **RED 目标失败**：ORACLE-P3-REVIEW-MATERIAL-FACES；任一核心单元的两槽之一未进 `required`、
  或原则文件被列进 `forbidden`，必须失败；JSON 不可解析属环境失败，不算目标 RED。
- **GREEN 判定器**：ORACLE-P3-REVIEW-MATERIAL-FACES；六单元两槽全进 `required`、
  原则文件不在 `forbidden`、`spec`／`research`／`design` 仍在 `forbidden`、
  生成规则能回答「从哪读／挑哪几条／挑不出写什么」、预算四键合计不超 163840；
  命令只证键位，语义与指针失败行为由独立判者按验收 2 核。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-013/doc-2/`
  下的 `matrix-before.json`、`matrix-after.json`、`packet-budget.output`、
  `principle-source-negative.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判键位与预算，不证明 `principle_check` 的内容质量，
  不证明审查者会按指针读原文，也不证明读完后判得对。
- **停止 / 恢复**：预算腾不出时停该面，写 `incomplete` 与 owner；
  原则文件 sha 变动时 `principle_source` 的值须重取，此时停该槽，回原则 owner。
- **完成**：前置（不作完成条件）：矩阵可解析、组包器可跑、原则文件可读。
  完成条件（只写效果）：六单元两槽进必填且有可执行生成规则，
  一次真实组包成功且四键合计不超上限，
  且指针打不开、sha 不符两种情形都被判 `unavailable` 而不是退回用作者结论；
  达不到即未完成。

### 任务 4：逐单元写方案层问题域框架

为什么做：方案层在八个核心单元的关键词命中全为 0；但具体问句不能由本卡拍板。
谁在什么时候用：`p20-contract-writer`，任务 2、3 交回后改五个合同那一刻。
真实输入：五个合同当前节结构（见「五个合同为什么不能统一改？」）、
`SKILL.md:185-198` 八个审查面各一段「先看」、`specs/Principles/README.md` 十五条。
交付什么：六个问题域（意图可实现性、最简性、规范合规、隐藏假设、冗余与重复、判据有效性）；
每个核心单元的适用问题域清单与「可判形态」；每个单元留一个填空位给 lead 定具体问句。
失败信号：写成「要注意方案质量」；或替 lead 写死具体问句；或五个合同加同一段话。
不做什么：不定具体问句；不改六个单元技能正文。
前置：T002、T003 交回。
怎么做：先按「五个合同为什么不能统一改？」逐合同补它缺的落点机制，
再按上表给每个单元列适用问题域与可判形态，最后每个单元留一个填空位。
怎么验收：验收 2；独立读者按合同能问出三类问题。
证据：五合同改造前后字节与逐单元问题域表。
下游（含何时停）：lead 按填空位定具体问句；缺 T002 时停规范合规那一域。

**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：R-025；N-015；用户决定 4（单元审查是重中之重）、lead 决定（P20 只改框架）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：把「方案层」拆成六个可问的问题域，每域有可判形态，具体问句可后补。
- **输入**：`skills/wh-review/contracts/` 五个合同当前字节、`skills/wh-review/SKILL.md:185-198`、
  `specs/Principles/README.md` 十五条。
  consumer 是 lead、后续审查执行者与任务 5、6；缺件回本卡写主。
- **文件 / 符号**：`skills/wh-review/contracts/unit-card.md`、`unit-section.md`、
  `build-plan.md`、`build-code.md`、`build-prd.md`；
  符号为各合同的落点节标题（`## 先看四条`、新增落点节标题）。
- **动作**：逐合同补缺的落点机制；给八个核心单元列适用问题域与可判形态；每单元留填空位。
  不写具体问句，不改单元技能正文。
- **使用场景**：`p20-contract-writer`｜T002、T003 交回之后｜
  `skills/wh-review/contracts/build-plan.md` 与 `skills/wh-review/contracts/build-code.md`
  的现行节结构｜五个合同各有落点节，且三个无落点合同新增了落点机制｜
  不做什么：不替 lead 定具体问句、不统一改五个合同。
- **输出 / 失败**：六问题域、八单元适用清单与可判形态、五合同落点节；
  写成口号、写死具体问句、五合同同一段话均判失败。
- **边界 / 禁止改动**：`specs/Principles/`、`spec.md` 附录 A、六单元技能正文、
  `workflows/`、19 张既有卡、`runtime/` 全目录只读。
- **依赖**：T002、T003
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是落点节可读与问题域可判；纯文档，命令只作辅助。
- **场景 / 夹具或服务**：正例是五合同改造后字节与逐单元问题域表；
  负例是 scratch 副本删掉 `build-plan.md` 的新增落点节，独立读者应指不出方案层问题。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const files=['skills/wh-review/contracts/build-plan.md','skills/wh-review/contracts/build-code.md','skills/wh-review/contracts/build-prd.md']; for (const f of files) assert.match(readFileSync(f,'utf8'),/方案层/,'ORACLE-P3-REVIEW-CONTRACT '+f+' 缺方案层落点');"` # 反例：删掉任一合同的落点节 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：三个合同全文 `grep -c "方案层"` 均为 0，
  故本命令当前**必然 RED**。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT；任一合同缺落点节必须失败。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT；五合同各有落点节，
  且逐单元表能读出「适用哪几域 + 可判形态 + 填空位」三列。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-2/`
  下的 `contracts-scheme.md`、`unit-domains.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判落点与问题域在场，不证明审查者问得出问题，不证明问题问得对。
- **停止 / 恢复**：T002 未交回时停规范合规一域，其余四域继续。
- **完成**：前置（不作完成条件）：五合同可读。
  完成条件（只写效果）：独立读者按任一个核心单元合同能问出方案层的具体问题，
  并指出该问的判据在哪；指不出即未完成。

### 任务 5：产出结构加「方案结论」段——由主审记录作者写，不改 provider 协议

为什么做：现在产出只有 findings 列表，方案层结论无处写，只能塞进 finding 与缺陷混串。
但「加一个 provider 能交的字段」这条路走不通：`provider-protocol.md:51-59`
规定 provider 唯一语义输出是一个 `findings` JSON，明写「除 findings 外不要 verdict、
summary、pass/fail、阶段状态、checklist 或执行凭证」。方案结论四槽跨不过这个边界。
用户 2026-12-02 第二批决定第 6 条给定解：**方案结论由主审记录作者写，不改 provider 协议**，
对齐 `provider-protocol.md:61-68`「第一段结论与 findings 的分工」那套既有分工，
不新增 schema。

谁在什么时候用：`p20-contract-writer`，任务 4 交回后改五份合同与 `SKILL.md` 那一刻。
真实输入：`skills/wh-review/SKILL.md:201-206` 的「结果卡与修复卡」节、
`skills/wh-review/contracts/provider-protocol.md:51-68`（唯一输出约束与既有分工）、
五个合同的「结果怎么写」段、`quality/reviews/` 下真实的审查记录 `.md` 载体
（例：`2026-11-30-053-p15-independent-unit-card-review.md` 的首段与「共用十一问」表）。
交付什么，四件：
① 一段「方案结论」，四槽固定：意图能否实现｜更简做法与代价｜隐藏假设｜规范偏离；
② **写明由谁写**：provider 只交 findings；主审记录作者据此写方案结论四槽；
两者互不替代——finding 指缺陷、方案结论指判断，都缺一不算审完；
③ **写明落在哪份载体**：不是新文件、不是新 schema，
而是现有那份审查记录 `.md` 的正文里，紧跟既有首段结论之后的独立一节，
节名固定为 `## 方案结论`；一份对象一份记录，四槽写在同一节里。
④ 五个合同各加一条指针，不复制四槽正文（单一权威）。
失败信号：让 provider 交四槽（越过唯一输出边界）；把方案结论写成第二份 findings；
写成自由散文不成槽；只写「由判者补」却不具名载体与节名。
不做什么：不改 `provider-protocol.md` 的任何字节；不加 schema 字段；
不改 findings 的 JSON 约定；不新建第二份记录文件。
前置：T004 交回。
怎么做，按序四步：
第一步，在 `SKILL.md` 的结果卡节旁定四槽与「谁写、写在哪、与 findings 互不替代」三句。
第二步，把「写在哪」写成可回读的具体形状：载体 = 现有审查记录 `.md`；
位置 = 既有首段结论之后；节名 = `## 方案结论`；四槽各一行。
第三步，在五个合同的「结果怎么写」段各加一句指针指向 `SKILL.md` 那节，不复制四槽。
第四步，写一条与 `provider-protocol.md:61-68` 对齐的说明：
它与「第一段结论」是同一个分工思路的两个实例——原件归 provider，判断归记录作者；
两处都不新增 schema。
怎么验收：验收 2；独立读者能在一份真实记录里分出「首段结论 / 方案结论 / findings」三件。
证据：改造前后五份合同与 `SKILL.md` 字节、一份真实记录 `.md` 的三件分离样例。
下游（含何时停）：任务 6 的方案层单轮产出它；缺 T004 时停。

#### 三段分工：provider、首段结论、方案结论各是什么

| 产出 | 谁写 | 载体 | 边界 |
| --- | --- | --- | --- |
| findings | provider（唯一语义输出） | 一个 `findings` JSON | `provider-protocol.md:51-59`：除 findings 外不交任何字段 |
| 首段结论（到了／没到／差在哪、谁吃亏） | 审查记录作者（主审） | 审查记录 `.md` 首段 | `provider-protocol.md:61-68` 已定：该段不是 finding，不进 findings 数组 |
| 方案结论四槽（意图能否实现／更简做法与代价／隐藏假设／规范偏离） | 审查记录作者（主审） | 同一份审查记录 `.md`，紧跟首段之后的 `## 方案结论` 节 | 本卡新增；不是 finding、不是 verdict、不是 schema 字段；与 findings 互不替代 |

**为什么不能交给 provider**：交给 provider 就等于让 provider 交 verdict 或 summary，
`provider-protocol.md:59` 与 `:67` 两处都明禁；而 provider 一旦开始交判断，
「三条件结论」那套原件核对（`SKILL.md` 的「输出和失败边界」）就会开始收判断类文本，
把原有边界撑坏。放主审记录作者手上，provider 的产出面一个字节都不用动。

**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：R-024；N-014；用户决定 1（改造产出）、用户决定 2（另加一轮）、
  用户决定 6（方案结论由主审记录作者写、不改 provider 协议）；
  FR-ROUTE-024；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：方案层结论有固定形状、固定载体、固定写者，才判得了有没有；
  不改 provider 边界，才不会把「三条件结论」那套原件核对撑坏。
- **输入**：`skills/wh-review/SKILL.md:201-206`（结果卡与修复卡）、
  `skills/wh-review/contracts/provider-protocol.md:51-59`（唯一语义输出）、
  `:61-68`（第一段结论与 findings 的分工）、五合同「结果怎么写」段、
  `quality/reviews/` 下真实审查记录 `.md` 载体（例 `2026-11-30-053-p15-independent-unit-card-review.md`）。
  consumer 是任务 6 与所有审查执行者；缺件回本卡写主。
- **文件 / 符号**：`skills/wh-review/SKILL.md` 与五个合同；
  符号为 `## 结果卡与修复卡`、`## 方案结论`、各合同「结果怎么写」节。
- **动作**：`SKILL.md` 定四槽、写者、载体、节名与互不替代四句；
  五合同只加指针，不复制四槽；写一段与 `provider-protocol.md:61-68` 对齐的说明。
  **`provider-protocol.md` 一个字节都不改。**
- **使用场景**：`p20-contract-writer`｜T004 交回之后｜
  `skills/wh-review/SKILL.md` 的结果卡节与 `skills/wh-review/contracts/unit-card.md`
  的结果段｜同一份审查记录里有首段结论、`## 方案结论` 四槽与 findings 三件，互不替代｜
  不做什么：不改 provider 协议、不加 schema 字段、不新建第二份记录文件。
- **输出 / 失败**：四槽定义、写者、载体节名、互不替代四句、五合同指针；
  让 provider 交四槽、写成第二份 findings、或只写「判者补」不给载体，均判失败。
- **边界 / 禁止改动**：`contracts/provider-protocol.md` 全文件只读（含 `:51-68` 两节）；
  `spec.md`、`specs/Principles/`、单元技能正文、`workflows/`、
  `quality/reviews/` 既有原件、`runtime/review/schemas/` 只读。
- **依赖**：T004
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是四槽定义可读、写者具名、载体节名具名、三件可区分；纯文档。
- **场景 / 夹具或服务**：正例是改造后 `SKILL.md` 四槽与一份真实记录的三件分离样例；
  负例两个：scratch 副本把方案结论写成第二条 findings（独立读者应判混同）、
  副本把四槽写进 provider 输出（应判越界，因为 `provider-protocol.md:59` 明禁非 findings 字段）。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/wh-review/SKILL.md','utf8'); const p=readFileSync('skills/wh-review/contracts/provider-protocol.md','utf8'); for (const slot of ['意图能否实现','更简做法与代价','隐藏假设','规范偏离']) assert.ok(t.indexOf(slot)>=0,'ORACLE-REVIEW-TIER 缺方案结论槽 '+slot); assert.match(t,/互不替代/,'ORACLE-REVIEW-TIER 缺互不替代声明'); assert.match(t,/## 方案结论/,'ORACLE-REVIEW-TIER 缺载体节名'); assert.match(t,/主审记录作者/,'ORACLE-REVIEW-TIER 缺写者具名'); assert.match(p,/除 findings 外不要 verdict/,'ORACLE-REVIEW-TIER provider 唯一输出边界被改');"` # 反例：删任一槽、删互不替代句、删载体节名、删写者、或动了 provider 边界 → 各自必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：`SKILL.md` 四槽命中均为 0、无 `## 方案结论`、
  无「主审记录作者」字样，故本命令当前**必然 RED**；
  `provider-protocol.md:59` 的「除 findings 外不要 verdict」仍在，该条断言当前为绿——
  它是一条**护栏断言**，只在有人去改 provider 边界时才红。
- **RED 目标失败**：ORACLE-REVIEW-TIER；缺任一槽、缺互不替代声明、
  缺载体节名、缺写者具名、或 provider 边界被改，五者任一成立必须失败。
- **GREEN 判定器**：ORACLE-REVIEW-TIER；四槽、互不替代句、`## 方案结论` 节名、
  「主审记录作者」写者四处都在，且 `provider-protocol.md:59` 原句未变；
  独立读者能从一份真实记录里分出首段结论、方案结论、findings 三件。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-3/`
  下的 `verdict-shape.md`、`sample-record.md`、`three-part-separation.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判四槽与载体在场、provider 边界未被改，
  不证明主审写得好，不证明方案结论比 findings 更能抓问题。
- **停止 / 恢复**：T004 未交回时停该面；
  若有人提出「必须让 provider 交判断」，停并回 lead，因为那要改 `provider-protocol.md`，
  本卡明确不改。
- **完成**：前置（不作完成条件）：`SKILL.md` 结果卡节与 `provider-protocol.md:51-68` 可读。
  完成条件（只写效果）：独立读者在一份真实审查记录里同时读出首段结论、四槽方案结论与 findings，
  能说清三者指的不是同一件事，且 `provider-protocol.md` 字节未变；说不出即未完成。

### 任务 6：方案层单轮的派法、时点与判者

为什么做：用户选了「不重审，另加一轮只审方案层」，但没有执行者、没有材料、没有判者。
谁在什么时候用：`p20-scheme-round-writer`，任务 4、5 交回后写 `SKILL.md` 那一节那一刻。
真实输入：`SKILL.md` 的「审查输入只给什么」节、`runtime/review/stage-materials.json`
的 `units` 键、用户决定 2 原话。
交付什么：一节写清四件：跑在什么之后（不重审已交回单元，只在新对象上跑）、
用什么材料（被审完整产物、所属意图、原始来源、上下文包，与常规轮同一套）、
问什么（任务 4 的问题域 + 任务 5 的四槽）、谁判（独立判者与常规轮不同人）。
失败信号：写成「常规轮里多问一句」；或与新对象常规轮同时并发，两轮互相污染。
不做什么：不给已交回 19 卡补跑这一轮；不新增审查轨编号。
前置：T004、T005 交回。
怎么做：先定时点：新对象走完常规轮、结论落盘后再跑方案层单轮，不并发；
再定材料：与常规轮同一套四键，不新增键；再定判者：与常规轮判者不同名；
最后写明两轮结论都落同一条审查记录的两个独立段，不合并成一段。
怎么验收：验收 2；独立读者能说清这一轮什么时候跑、谁跑、判谁。
证据：`SKILL.md` 新增节前后字节与一次实跑的两段结论原件。
下游（含何时停）：后续审查执行者按这一节跑；缺 T005 时停。

**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**：R-024；N-014；用户决定 2（不重审，另加一轮只审方案层）；
  FR-ROUTE-024；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：把「另加一轮」从一句决定变成有执行者、有材料、有判者的协议。
- **输入**：`skills/wh-review/SKILL.md` 的审查输入节、`runtime/review/stage-materials.json` 的 `units`。
  consumer 是后续所有审查执行者；缺件回本卡写主。
- **文件 / 符号**：`skills/wh-review/SKILL.md`；符号为新增节标题。
- **动作**：新增一节写四件（时点、材料、问什么、谁判），并写明两段结论分开落。
- **使用场景**：`p20-scheme-round-writer`｜T004、T005 交回之后｜
  `skills/wh-review/SKILL.md` 的审查输入节｜新增节能读出四件且两段结论分开落｜
  不做什么：不给 19 卡补跑、不新增审查轨编号。
- **输出 / 失败**：四件齐的一节；写成「常规轮多问一句」或并发两轮均判失败。
- **边界 / 禁止改动**：`runtime/review/stage-materials.json` 的键集合只读（任务 3 除外）；
  19 张既有卡、`quality/reviews/` 既有原件、`workflows/` 只读。
- **依赖**：T004、T005
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是四件可读与两轮不并发；纯文档。
- **场景 / 夹具或服务**：正例是新增节与一次实跑的两段结论；
  负例是 scratch 副本删掉「时点」一件，独立读者应说不出这一轮什么时候跑。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/wh-review/SKILL.md','utf8'); assert.match(t,/方案层单轮/,'ORACLE-REVIEW-UI 缺方案层单轮一节'); for (const piece of ['时点','材料','谁判']) assert.ok(t.indexOf(piece)>=0,'ORACLE-REVIEW-UI 缺'+piece);"` # 反例：删「谁判」→ 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：`SKILL.md` 全文 `grep -c "方案层单轮"` 为 0，
  故本命令当前**必然 RED**。
- **RED 目标失败**：ORACLE-REVIEW-UI；缺节或缺任一必答件必须失败。
- **GREEN 判定器**：ORACLE-REVIEW-UI；四件齐，
  且独立读者能说出这一轮与常规轮的先后与判者差异。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-013/doc-3/`
  下的 `scheme-round.md`、`two-verdicts.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判四件在场，不证明这一轮真的能抓出方案问题。
- **停止 / 恢复**：T005 未交回时停；两轮并发冲突回 lead 定序。
- **完成**：前置（不作完成条件）：`SKILL.md` 可读。
  完成条件（只写效果）：独立读者按新增节能派出这一轮、说出判者与两段结论落点；
  说不出即未完成。

### 任务 7：八类已确诊病的逐类归因与落点

为什么做：19 卡审查实证确诊八类病，其中判据有效性七类不解决，方案层加了也是假的。
谁在什么时候用：`p20-disease-owner`，任务 1 至 6 交回后做归因那一刻。
真实输入：19 卡 991 条 finding 的类型分布、八类病的实例位置、
`tools/cli/check-phase-acceptance.mjs` 的 `stringGateGaps`、
`runtime/stage/stage-content-contracts.mjs` 的 `fieldValue`、
`skills/spec-plan/templates/phase-template.md:575-608` 的 G-2 示例。
交付什么：八类病逐类的三答（合同层能否防、怎么写怎么判、不能防归谁），
其中第 2 类与第 7 类各写一段专段。
失败信号：把八类病都写成「归审查合同」；或写完三答但不给能落地的措辞。
不做什么：不实现工具性修法（归各 owner）；不改 19 卡去修它们的病。
前置：T001 至 T006 交回。
怎么做：按本卡专段逐类写；能在合同层防的写进对应合同（同批落），
不能防的写具名 owner 与最小改法，交该 owner；第 2 类与第 7 类按专段写全。
怎么验收：验收 3；独立读者逐条核八行都有三答。
证据：八类病归因表与逐条落点或 owner。
下游（含何时停）：`tools/cli/` 与 `runtime/` 的 owner 按归属表修；缺 T001 时停。

**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**：R-025；N-015；lead 2026-12-02 逐字追加要求（八类病逐类三答）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：把「判据有效性」这一组病从「大家都觉得有问题」变成「谁在哪改」。
- **输入**：19 卡 finding 类型分布、八类病实例位置、`stringGateGaps`、
  `fieldValue`、G-2 示例（`phase-template.md:575-608`）。
  consumer 是 `tools/cli/`、`runtime/`、模板与写卡技能的 owner；缺件回各原 owner。
- **文件 / 符号**：`tools/cli/check-phase-acceptance.mjs`、
  `runtime/stage/stage-content-contracts.mjs`、`skills/spec-plan/templates/phase-template.md`、
  五个审查合同；符号 `stringGateGaps`、`fieldValue`、`## G-2 纯文档示例`。
- **动作**：写八行三答；能落合同的同批落；不能落的给 owner 与最小改法。
  不改 19 张既有卡去修它们的病。
- **使用场景**：`p20-disease-owner`｜T001 至 T006 交回之后｜
  `tools/cli/check-phase-acceptance.mjs` 与 `runtime/stage/stage-content-contracts.mjs`
  的现行检查器｜八行归因表每行都有三答与落点或具名 owner｜
  不做什么：不实现工具性修法、不改 19 卡。
- **输出 / 失败**：八行三答加两个专段；三答缺一、owner 不具名、写成口号均判失败。
- **边界 / 禁止改动**：19 张既有卡、`quality/reviews/` 既有原件、`spec.md` 附录 A、
  `specs/Principles/`、六个单元技能正文只读。
- **依赖**：T004
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是八行三答完整与 owner 具名；纯文档。
- **场景 / 夹具或服务**：正例是八行归因表与逐条落点或 owner；
  负例是 scratch 副本删掉某一行「归谁」一列，独立读者应判该病无人接。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/spec-plan/templates/phase-template.md','utf8'); const accept=readFileSync('tools/cli/check-phase-acceptance.mjs','utf8'); assert.match(t,/断言位置/,'ORACLE-P3-REVIEW-MATERIAL-FACES 模板缺 oracle 断言位置字段'); assert.match(accept,/同名不同路径/,'ORACLE-P3-REVIEW-MATERIAL-FACES 检查器缺同名不同路径拒绝');"` # 反例：删掉断言位置字段 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：模板与检查器两处关键词命中均为 0，
  故本命令当前**必然 RED**；但本卡只交规范，两处实现归 P7 与模板四写主。
- **RED 目标失败**：ORACLE-P3-REVIEW-MATERIAL-FACES；模板缺「断言位置」或缺检查器拒绝时必须失败。
- **GREEN 判定器**：ORACLE-P3-REVIEW-MATERIAL-FACES；两处落点在场，
  且八行归因表每行的 owner 可指名到人；命令只证字面，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-4/`
  下的 `disease-attribution.md`、`oracle-backed.md` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判八行三答完整，不证明工具性修法已实现，不证明病已消失。
- **停止 / 恢复**：owner 不具名时停该行，回 lead 指派；其它行继续。
- **完成**：前置（不作完成条件）：检查器与模板当前字节可读。
  完成条件（只写效果）：八类病逐行有三答与落点或具名 owner，
  且第 2、7 类两个专段各有可落地措辞；独立读者核不出缺项即完成。

### 六个问题域与八个核心单元的适用表

本表是任务 4 的交付骨架：只给「适用哪几域 + 可判形态 + 填空位」，具体问句由 lead 定。
六域定义：**A 意图可实现性**、**B 最简性**、**C 规范合规**、**D 隐藏假设**、
**E 冗余与重复**、**F 判据有效性**。

| 核心单元 | 合同 | 适用问题域 | 可判形态（答案必须长什么样） | 填空位 |
| --- | --- | --- | --- | --- |
| decision-maker 决策包卡 | `unit-card.md` | A、B、C、D | 决定本身的代价对照（B 给被否的更简决策路径）；原则编号（C）；推翻条件（D） | 具体问句待 lead 定 |
| phase-maker Phase 卡 | `unit-card.md` | A、B、E、F | Phase 切法能否更少（B 给少几个、代价）；重复 Phase 的指向（E）；验法能否抓住「根本没做」（F） | 具体问句待 lead 定 |
| task-maker 任务节 | `unit-section.md` | A、B、F | 任务能否更小（B 给拆分后少做什么）；本节验收的必红反例（F） | 具体问句待 lead 定 |
| spec-maker 普通包整体 | `build-plan.md` | A、B、D | 规格能否实现原意图（A 指到意图行）；过度设计的代价（B）；未写出的假设（D） | 具体问句待 lead 定 |
| spec-plan 全局设计与索引 | `build-plan.md` | A、E、F | 跨卡连接是否成立（A）；共享写主重复（E）；索引能否定位首改（F） | 具体问句待 lead 定 |
| spec-specify 完整规格 | `build-plan.md` | A、C、F | 需求解释能否落地（A）；规范偏离（C）；验收能否证伪（F） | 具体问句待 lead 定 |
| spec-prd 完整 PRD | `build-prd.md` | A、B、E | 产品需求是否满足用户（A）；做了用户不需要的功能（B 给删掉哪件）；重复能力（E） | 具体问句待 lead 定 |
| run-phase 实现 diff | `build-code.md` | B、C、E | 实现是否最简（B 给更少改动的做法）；代码规范偏离（C 给路径）；重复造轮子（E 给既有件） | 具体问句待 lead 定 |

**为什么六域而不是十一条问**：六域是「方案对不对」的六个侧面，与十一个「这处交付对不对」
不在同一个高度。把它们塞进十一问会让每问变成复合问，答不全也判不出缺。
所以六域走任务 6 的单独一轮，不占十一问编号。

### 八类病的逐类三答

下表是任务 7 的交付骨架；「归谁」一列必须具名到路径或角色。
A 组八类的编号沿用 lead 2026-12-02 追加要求的编号，不重排。

| 编号 | 病 | 合同层能否防 | 怎么写、怎么判 | 不能防时归谁 |
| --- | --- | --- | --- | --- |
| A1 | 门禁没测目标（四种形态：只断言文案、读同名不同路径的文件、`grep -c` 零阅读、三任务共用一条门禁两个 grep 都 0；**第五种 2026-12-02 实测补入：文件名拼错被 vitest 静默吞掉、退出码仍 0**） | 只能部分防 | 合同侧只能要求审查者核「这条 finding 依赖的门禁是否读了被改的那个文件」，判法是 finding 必须给门禁命令原文与被读文件路径两件；**第五种另加一条辅助判据：凡「跑完看到绿」的读数，`Test Files` 的数字必须等于你数的文件数，对不上就是有文件被吞、不是全绿** | 主要归 `tools/cli/check-phase-acceptance.mjs`（扩 `stringGateGaps`：命令里的路径与卡内写集比对，不同则拒）与 `skills/spec-plan/templates/phase-template.md`（门禁写法要求给「弄坏必红」）；owner 是 P7 与模板四写主 |
| A2 | `ORACLE-*` 零命中（全批次 13 个不同名字在 `tests/`+`tools/`+`runtime/` 全 0 命中） | 只能部分防 | 合同侧要求每个 `oracle` 名带「断言位置」：要么 `测试文件:行`，要么「人读协议 + 判者角色」。判法：填了名字却给不出断言位置的，按未填记，不许写成通过 | 归 `skills/spec-plan/templates/phase-template.md`（`oracle` 字段加断言位置子字段）与 `tools/cli/check-phase-acceptance.mjs`（新拒绝码：名字在仓内零命中且未声明人读协议时拒）；owner 是 P7 与模板四写主 |
| A3 | 判据没有定义词（「中断点为空」「各有双端位置」「用时明显下降」「提高审查面」「五处受保护语义」，出现 5 次） | 能防 | 合同侧新增一条义务：每一处用法必须同时给定义处指针；判法是审查者发现「用了未定义判据词」即 finding，finding 必须同时给两个行号（用法行、定义行缺位） | 定义本身归写卡技能（`skills/spec-plan/SKILL.md` 与模板）；owner 是 P7 |
| A4 | 同一份材料内两句相反指令（出现 5 次，最典型是 P16 第 315 行依据与第 71–72 行自己的白名单不含该包） | 能防 | 合同侧第 12 问的第三件「越了哪条边界」正好覆盖它：判法是要求审查者并排读「唯一判据白名单」与「引用依据」两处，finding 必须给两处行号与冲突句 | 不适用（合同层能防）；写卡侧补一致性自查归模板，owner 是 P7 |
| A5 | 永远为真（两版都不经历该过程；或有 `unavailable` 逃生口，出现 2 次） | 能防 | 合同侧要求每条「怎样算通过」写「弄坏哪里必红」；判法：无必红的通过条件按恒真记，审查者必须报 finding | 不适用；写卡侧归模板与 `skills/spec-plan/SKILL.md`，owner 是 P7 |
| A6 | 口号伪装成规则（「零到三条」「缺项读作没记录」「不建第二账本」，出现 4 次） | 能防 | 合同侧要求每个规则句带落点与责任人两件；判法：给不出落点与责任人的句子按口号记，审查者必须报 finding | 不适用；写卡侧归 `skills/material-writing/SKILL.md` 与模板，owner 是 P7 |
| A7 | 字段格式不让写说明（出现 6 次，改字段名、改前缀、把 `expected_exit` 改中文、依赖字段写说明致「T005 依赖 T005」） | 不能防（纯工具缺陷） | 正确姿势已有先例：`phase-template.md:580-608` 的 G-2 示例保留字段名、把披露写进值内。推广判法：任何字段的补充说明写在字段值内、用括号或分号分隔，不改字段名、不新造字段 | 归 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue` 与 `Dependency` 的前导 token 解析（把括号说明与声明分开读）；owner 是 P7。这条最容易修、收益最大 |
| A8 | 循环依赖（P19 全流程回放要 AC-023 结论才算走到底，AC-023 又要等回放才出判词） | 只能部分防 | 合同侧要求状态类结论（`pass`/`incomplete`）不得作为同一对象继续工作的前置；判法：finding 必须给「甲等乙、乙等甲」的两条依赖原文 | 主要归写卡技能（依赖定序）与 `spec.md` 的阶段依赖表；owner 是 P7 与 spec 作者 |

**A2 专段：怎么让「填了一个没有断言的名字」被当场发现。**
现状：模板要求 `GREEN 判定器` 整段以 `ORACLE-` 开头，写卡人就从 `spec.md` 登记表抄一个名字，
格式合规、底下没有断言，检查器只核 `^ORACLE-[A-Z0-9-]+` 的形状，从不核它是否存在。
最小改法是三件，缺一件都发现不了：
① 模板的 `oracle` 与 `GREEN 判定器` 两个字段各加一个子件「断言位置」，
只接受两种值：`测试文件:行` 或 `人读协议`（须同时给判者角色 id）；
② `tools/cli/check-phase-acceptance.mjs` 加一个具名拒绝码：名字在 `tests/`+`tools/`+`runtime/`
零命中，且断言位置不是 `人读协议`，判 `oracle-not-backed`；
③ `skills/wh-review/SKILL.md` 的方案结论段要求审查者逐条核「这个 oracle 名有没有被断言」，
核不到就是 finding。
三件的 owner 分别是模板四写主、P7、wh-review owner；
本卡只交规范，不实现，因为本卡写集不含这三处的实现结论。

**A7 专段：怎么让字段内披露对所有字段生效。**
现状：写卡人发现字段在说谎，改成诚实写法，机器就不认（P17 改字段名导致 `errors=51`）。
根因在 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue`：
它按 `**标签**:` 读整行，遇到括号说明仍读进值里，这本身是对的；
问题在 `Dependency` 的解析——`identifiers(card.dependency, /\b[PT]\d+\b/g)` 会把
括号里的「T005」也当成依赖，于是出现「T005 依赖 T005」。
最小改法是两件：
① `Dependency` 只从值的前导声明段取 token，括号或分号之后的说明段不参与依赖解析；
② 模板把 G-2 的写法从「纯文档示例」提升为通用规则：
任何字段的补充说明写在值内、用括号或分号分隔，不改字段名、不新造字段。
判法：给一个依赖字段写「P3（附注：T005 是本文内引用，不是依赖）」的样例，
改前解析出两个 token，改后只解析出一个；删掉括号说明后两种解析结果相同。
owner 是 P7；本卡只交规范。

### 任务 8：build-plan 面的「先看」加方案层一条，必答换成方案层问

为什么做：`skills/wh-review/SKILL.md:190` 的 build-plan 阶段面，
「先看」三条与「必答第 11 问」全落在验证层：意图有没有承接验收、验收有没有必红反例、
收口四项有没有 owner、陌生人能否找到首读符号与首改路径。
四条都在问「交付齐不齐、找不找得到」，没有一条问「这个方案是不是最简、会不会实现不了意图」。
于是这一面即使全过，最贵的错误——方案本身选错了——仍然零覆盖。
谁在什么时候用：`p20-face-writer`，任务 4 交回问题域框架之后、改 `SKILL.md` 八面段那一刻。
真实输入：`skills/wh-review/SKILL.md:190` 该行原文、`:185-188` 面的通用约定、
任务 4 交回的六问题域（A 意图可实现性、B 最简性、C 规范合规、D 隐藏假设、
E 冗余与重复、F 判据有效性）、`spec.md:1538` 的审查强度失败条件。
交付什么：build-plan 面「先看」由三条变四条，第四条是方案层；
「必答」由第 11 问换成方案层问（第 7 问或第 12 问，二者择一由 lead 定，须与任务 2 的编号同批）；
四条的每一条都带「可判形态」一句，读者不用自己发明判法。
失败信号：只加一句「也要看方案好不好」；或把第四条写成验证层的另一种说法；
或换了必答问却不改「不归本面」那句，导致与 make-decision 面职责重叠；
或把四条扩到五条以上，把这一面变成第二套十一问。
不做什么：不改其它七面的「先看」与必答（各面差异仍只在这一节）；
不改 build-plan 阶段材料键（任务 3 已定）；不新增第十三个问题；
不重审已交回的 19 卡（用户决定 2）。
前置：T004 交回六问题域与可判形态；T002 交回第 12 问编号口径。
缺 T002 的编号口径时，必答先落到第 7 问，并在证据里记「编号待定」与 owner。
怎么做：先读 `:190` 该行与 `:185-188` 通用约定，确认「先看」条目的写法是
「先看…；…；…。必答（共用十二问第 N 问）：…？不归本面：…。取意图：…。」；
注意：这句话里的「共用十二问」是 **T002 改名后**的称法；T008 的依赖链含 T002，
所以 T008 开工时读到的应当已经是新称。若开工时仍读到「共用十一问」，
说明 T002 未交回，停 T008 回 T002 写主，不要按旧称往下写。
再在该行「先看」三项之后、句号之前插入第四条。
第四条问法固定为三件，按序：更简做法与被否代价（B）、意图能否实现（A）、
违反哪条原则或规范（C）；隐藏假设（D）并进第二条的问法里，不单列第五条。
每件后面紧跟一句可判形态，三句都写成「答不出即 finding，finding 须给…」的形状。
再把「必答（共用十一问第 11 问）：陌生人只读卡，能否找到首读符号与首改路径？」
（改造前原文；改完后这句的编号段落整体换成方案层必答，新称法是「共用十二问」）
整句替换为方案层必答；原第 11 问的「陌生人能否找到首读与首改路径」不删，
改为并进第四条的可判形态（它是方案层的可达性判据，不是纯验证问题）。
「不归本面」与「取意图」两句保原样，不改。
自检三件：第四条在句内不另起段；三条可判形态各含「答不出即 finding」；
面内必答仍是一句、不出现第二个问句。
怎么验收：验收 4；独立读者只读这一行，能说出这一面现在会问哪三类方案层问题。
证据：该行改造前后两份完整行原文、独立读者回读原件与一次面内必答计数读数。
下游（含何时停）：任务 6 的方案层单轮按这一面的问法取源；缺 T004 时停。

**校验器用，人可跳过**

- **任务编号**：T008
- **来源 / FR / AC**：R-025；N-015；用户决定 1（改造现有问题、增加新问题）、
  用户决定 2（不重审，另加一轮只审方案层）、用户决定 4（单元审查是重点）；
  FR-ROUTE-025；AC-ROUTE-012、AC-ROUTE-013。
  为什么这条能解决：面内的「先看」决定审查者第一眼落在哪；
  三条全在验证层，方案层就永远不是这一面的问题。加第四条等于给这一面开一个方案层入口。
- **输入**：`skills/wh-review/SKILL.md:190`、`:185-188`、`:138-157`；
  T004 交回的六问题域表；`spec.md:1538` 的审查强度失败条件（约束：本条不得被读成新增审查轨）。
  consumer 是 build-plan 面审查执行者与任务 6；缺件回本卡写主。
- **文件 / 符号**：`skills/wh-review/SKILL.md`；
  符号为节标题 `## 八个审查面各自看什么` 与 `- **build-plan（阶段面）**` 该行。
- **动作**：只改 `:190` 一行内的「先看」与「必答」两处；其余七面、`不归本面`、`取意图` 不动。
  不新增问句编号，不新增第十三条必答，不改材料键。
- **使用场景**：`p20-face-writer`｜T004 交回问题域之后｜
  `skills/wh-review/SKILL.md:190` 的该行原文与 `:185-188` 的通用约定｜
  这一面的「先看」里能读出最简性、意图可实现性与规范合规三类方案层问题，
  且必答问不再是纯验证问｜
  不做什么：不改其它七面、不新增问句编号、不重审已交回 19 卡。
- **输出 / 失败**：该行「先看」四条、必答换成方案层问、三句可判形态；
  写成口号、把第四条写成验证层、必答换了却不改「不归本面」、
  或扩到五条以上，均判失败。
- **边界 / 禁止改动**：其它七面的「先看」与必答、`skills/wh-review/contracts/` 五个合同
  （任务 1、4、5 各管）、`spec.md` 附录 A、`specs/Principles/`、
  六单元技能正文、`workflows/`、19 张既有卡、`quality/reviews/` 既有原件一律只读。
- **依赖**：T002、T004
- **测试层级 / 技能**：主技能 `testing-system-blueprint`；
  面是该行可读、四条在场、必答为方案层、面内必答仍只一句；纯文档，命令只作辅助。
- **场景 / 夹具或服务**：正例是改造后该行完整原文；
  负例是同进程 scratch 副本删掉第四条、或把必答换回第 11 问，
  独立读者应分别指不出方案层问题、说不出这一面问方案。
  清理只回收本作业 scratch，不覆盖正式源。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; const t=readFileSync('skills/wh-review/SKILL.md','utf8'); const line=t.split(/\r?\n/).find(l=>l.startsWith('- **build-plan（阶段面）**')); assert.ok(line,'ORACLE-REVIEW-UI build-plan 面该行不存在'); assert.match(line,/最简/,'ORACLE-REVIEW-UI 缺最简性先看'); assert.match(line,/意图能否实现|能否实现/,'ORACLE-REVIEW-UI 缺意图可实现性先看'); assert.match(line,/原则|规范/,'ORACLE-REVIEW-UI 缺规范合规先看'); assert.doesNotMatch(line,/必答（共用十[一二]问第 11 问）/,'ORACLE-REVIEW-UI 必答仍是纯验证的第 11 问');"` # 反例：删第四条或把必答换回第 11 问 → 必红
- **预期退出码**：RED nonzero; GREEN 0。
  **当前实读（2026-12-02）**：该行「先看」只有三项（承接验收、必红反例、收口四项），
  全文该行 `grep -c "最简"` 为 0，必答写的是「共用十一问第 11 问」（改造前原文），
  故本命令当前**必然 RED**，且四条断言各自独立可红。
- **RED 目标失败**：ORACLE-REVIEW-UI；缺任一方案层先看、或必答仍是第 11 问，必须失败；
  该行不存在或文件不可读属环境失败，不算目标 RED。
- **GREEN 判定器**：ORACLE-REVIEW-UI；该行「先看」含最简性、意图可实现性、
  规范合规三类，且必答不再写「第 11 问」那一句；
  命令只证字面在场，语义由独立读者判。
- **证据**：planned: `quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-5/`
  下的 `face-line-before.md`、`face-line-after.md`、
  `face-mandatory-count.output` 与 `readback.md`；本次未执行。
- **覆盖上限**：只判该行字面与必答编号，不证明审查者据这一面问得出方案问题，
  不证明这一面比改造前抓到更多方案缺陷；那要真实单轮产出才判得了。
- **停止 / 恢复**：T002 的编号口径未定时，必答先落第 7 问并记「编号待定」加 owner；
  T004 未交回时停该面；与 make-decision 面职责重叠时回 lead 定边界。
- **完成**：前置（不作完成条件）：该行与通用约定可读。
  完成条件（只写效果）：独立读者只读该行，能说出这一面现在会问哪三类方案层问题，
  并指出每类的可判形态在哪一句；说不出即未完成。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：改造完成后，一个没参与写卡与实施的人，
拿改造后的合同与材料真用一遍，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
三次回放各出各的原件：合同落点面一次、材料与产出与单轮面一次、八类病归因面一次，
互不代替。
证据文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
「根本没做」长什么样：只交五份合同与一句「已加落点」、只给目录、
没打开合同正文、没跑组包器、没看八行归因表。
即使命令退 0、四个槽名与八行编号都在，仍判对应回放没发生。

### 验收 1：AC-ROUTE-012 五个合同各有落点，问句层改完且口径一致

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p20-contract-reader` 没写本卡、没参与改造。
  在改造落盘后，他只拿 `skills/wh-review/SKILL.md`、五个合同的当前字节与
  `skills/wh-review/scripts/review-materials.mjs` 的生成指令字面，逐合同读一遍。
  动作三件：① 指出每份合同的落点节在哪、覆盖哪几条问；
  ② 读第 1、7 问改造后的原文，指出第 7 问的三个必答槽在哪一句；
  ③ 对比技能正文与生成指令的问句口径是否同一套。
- **测试数据从哪来**：改造后的五个合同与 `skills/wh-review/SKILL.md`；
  生成指令由 `node --input-type=module -e` 实跑 `reviewInstructionsFor` 取得，
  实跑输出存 `instructions-run.output`。
- **怎样算通过**：五份合同都能指出落点节与其覆盖问号；
  第 7 问能读出三件必答（被否的更简做法、为什么不用、代价）；
  技能正文与生成指令问句口径一致，或差异处有具名 `incomplete` 与 owner；
  下游 `p20-contract-reader` 的判断被 lead 接住并据此定具体问句。
  任一合同指不出落点节，该合同不通过。
- **证据是哪一份**：`quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-1/`
  下 `contracts-after.md`、`skill-after.md`、`instructions-run.output`、`readback.md`。
- **谁判**：`p20-contract-reader`，未参与写卡与改造的独立读者。
- **什么条件停手**：前写者字节不可读时停该合同，回 P7 或 P10；
  生成指令口径不一致且无人能定编号时，停该面记 `incomplete` 并给 owner。
- **证明哪几条需求**：R-025、FR-ROUTE-025、AC-ROUTE-012。

### 验收 2：AC-ROUTE-013 材料真被要求、产出有方案结论、单轮能派出

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p20-scheme-judge` 没写本卡、没参与改造与验收 1。
  他拿三件：改造后的 `runtime/review/stage-materials.json`、
  一份真实组包请求与其实跑输出、一份改造后的样例回件。
  动作三件：① 用组包器实跑一次，读四键字节合计与 `principle_check` 是否在必填里；
  ② 读样例回件，分出「方案结论」四槽与 findings 两件，说清各自指什么；
  ③ 读 `skills/wh-review/SKILL.md` 的新增节，说出方案层单轮什么时候跑、谁跑、谁判。
  另在自有副本把 `principle_check` 塞成超长文本，组包器必须报预算错。
- **测试数据从哪来**：改造后矩阵；真实组包请求取本次材料根下的十二个路径；
  样例回件取改造后第一次真实审查的原始回件，不预写。
- **怎样算通过**：六个核心单元的 `principle_check` 在 `required`、
  四键合计不超 163840、超限负例被判失败；
  样例回件里四槽与 findings 互不替代；
  新增节能读出时点、材料、问什么、谁判四件；
  下游 lead 拿这份结构去定具体单元问句并真的填了至少一个单元。
- **证据是哪一份**：`quality/evidence/build-code/P20/acceptance/AC-ROUTE-013/doc-1/`
  下 `matrix-after.json`、`packet-budget.output`、`sample-return.md`、
  `scheme-round.md`、`readback.md`。
- **谁判**：`p20-scheme-judge`，未参与写卡、改造与验收 1 的独立读者。
- **什么条件停手**：预算腾不出时停材料面并给 owner；
  单轮与新对象常规轮的先后冲突时回 lead 定序。
- **证明哪几条需求**：R-024、R-025、FR-ROUTE-024、FR-ROUTE-025、AC-ROUTE-013。

### 验收 3：八类病逐类有三答且归属具名

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p20-disease-reader` 没写本卡、没参与改造与验收 1、2。
  他只拿八行归因表与八类病的实例位置，逐行核三答是否齐、owner 是否具名；
  再抽两行（A2、A7）读专段，核专段里有可落地的措辞而不是「应该改进」。
  动作还有一件：读 `tools/cli/check-phase-acceptance.mjs` 与
  `runtime/stage/stage-content-contracts.mjs` 的当前字节，
  确认归给它们的病确实指到了具体函数。
- **测试数据从哪来**：八类病实例位置取 19 卡 finding 类型分布的 P19 汇合原件；
  检查器与模板取改造后当前字节。
- **怎样算通过**：八行每行三答齐（能否防、怎么写怎么判、归谁）；
  「归谁」一列每行都能指到具体路径或角色 id；
  A2 与 A7 两个专段各有可落地措辞，且都点到了 `runtime/stage/stage-content-contracts.mjs`
  的 `fieldValue` 与 `tools/cli/check-phase-acceptance.mjs` 的 `stringGateGaps`；
  下游对应 owner 接住并给出何时改的答复，答复收在 `owner-replies.md`。
  任一行缺三答，该行不通过。
- **证据是哪一份**：`quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-4/`
  下 `disease-attribution.md`、`oracle-backed.md`、`owner-replies.md`、`readback.md`。
- **谁判**：`p20-disease-reader`，未参与写卡、改造与验收 1、2 的独立读者。
- **什么条件停手**：某行 owner 无法指派时停该行，回 lead；其它行继续。
- **证明哪几条需求**：R-025、FR-ROUTE-025、AC-ROUTE-012。

### 验收 4：build-plan 面「先看」真被改成方案层入口

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**本卡不喂下游**，判完即可收口。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p20-face-reader` 没写本卡、没参与改造与验收 1、2、3。
  他只拿 `skills/wh-review/SKILL.md` 改造后全文，做三件动作：
  ① 只读 `## 八个审查面各自看什么` 下 build-plan 那一行，
  说出这一面现在「先看」哪几件、其中哪几件属方案层；
  ② 指出每条方案层先看的可判形态在哪一句，并判断那句是否「答不出即 finding」形；
  ③ 数这一面的必答句是否仍只有一句，且不再写着旧称「共用十二问第 11 问」
  （T002 改名后旧称是「共用十一问」，此处按改造后的实际称法读）。
  再核一条约束：其它七面的「先看」与必答**问答内容未变**；**总称随 T002 同步**（「共用十一问→十二问」这一个词允许跟着改，因为 `:69`／`:539` 明令「所有引用处同批改、不许只改一处」。**2026-12-04 改准**：原写「逐字未变」与 `:69`／`:539` 字面冲突——按「不改」则留两套口径，按「同批改」则非逐字未变；两者不能同时成立。实测：三个阶段面各差 **1 个字符**（一→二）、字节数不变，四个单元面 **0 字节差异**。）
- **测试数据从哪来**：改造后 `skills/wh-review/SKILL.md` 全文；
  改造前的该行原文存 `face-line-before.md` 作对照；
  其它七面逐字未变的读数存 `other-faces-diff.output`。
- **怎样算通过**：三件动作各有具体答案——这一面能读出最简性、意图可实现性、
  规范合规三类方案层先看；每条都有可判形态且写成「答不出即 finding」形；
  面内必答仍是一句、不再写第 11 问；其它七面**问答内容未变**（总称随 T002 同步，同 `:1310` 的改准说明）。
  下游 `lead` 据此认定这一面已开方案层入口，并把该行纳入任务 6 单轮的取源。
  任一件说不出，本条不通过。
- **证据是哪一份**：`quality/evidence/build-code/P20/acceptance/AC-ROUTE-012/doc-5/`
  下 `face-line-after.md`、`face-line-before.md`、`other-faces-diff.output`、`readback.md`。
- **谁判**：`p20-face-reader`，未参与写卡、改造与验收 1、2、3 的独立读者。
- **什么条件停手**：该行读不出方案层先看时停该面，回任务 8 写主；
  与 make-decision 面职责重叠时停并回 lead 定边界；
  T002 的问句编号未定时，必答落第 7 问并记「编号待定」加 owner，不因此跳过本条。
- **证明哪几条需求**：R-025、FR-ROUTE-025、AC-ROUTE-012。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，
  实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其它 Phase 落卡并行；
  实施期五个合同的落点段由同一写者串行写，
  材料矩阵与测试断言可并行，但同路径只有一个写者。
- **超过预算写理由**：真实变更需要重开一轮时，由 lead 按内核 R1 判并写理由与原 owner。
- **审查轮次**：按 Phase 派一次，不按任务各派；修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **成本读数（人读估算，不作硬门）**：`acceptance_cost_total=60 active_min`；
  `phase_budget={soft_min:500,hard_min:960,source:estimate}`。
  五合同落点、问句改造与常量改名 150—290；材料两槽与预算腾挪 110—220；
  八类病归因 60—120；四次独立判读各 25，合计 100；
  build-plan 面改一行 25—55；逐单元填空位协调 55—175。
  下沿 150+110+60+100+25+55=500，上沿 290+220+120+100+55+175=960。
  第二批三个决定（遮指针槽、方案结论换载体、常量改名）各加一档。
  真实 stage 成本由 root 在 stage 结束采同一窗口一次；本估算不能推实耗。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index` 的 P20 行。
  本卡落盘同批改索引，故不写 `sha256` 摘要；摘要必定过期，写了只作旧快照。
  该行列十四个路径：`skills/wh-review/SKILL.md`、五个 `skills/wh-review/contracts/`
  下的 `unit-card.md`／`unit-section.md`／`build-plan.md`／`build-code.md`／`build-prd.md`、
  `skills/wh-review/scripts/review-materials.mjs`、`runtime/review/stage-materials.json`、
  `runtime/stage/stage-content-contracts.mjs`、`skills/spec-plan/templates/phase-template.md`、
  `tests/contract/review-materials-contract.test.mjs`、`tests/contract/ui-stage-review.test.mjs`、
  `tests/contract/review-axes-contract.test.mjs`、`tools/cli/check-phase-acceptance.mjs`。
  **`skills/wh-review/contracts/provider-protocol.md` 不在写入集：本卡不改它一个字节。**
  **`specs/Principles/` 全目录不在写入集：只作 `principle_source` 指针目标，只读。**
- **依赖**：P7、P10
- **消费者**：lead 与逐单元具体问句的定稿者、P11 与 P12 的审查执行者、后续实施审查合同改造的唯一写者
- **gate_cmd**：`node ../../tools/cli/run-checks.mjs --material-root "$PWD"`
  （cwd 是材料根 `specs/delivery-quality-routing-cost-20261130`；同入口的逐卡读回见「怎么验证？」）
- **oracle**：ORACLE-P3-REVIEW-CONTRACT、ORACLE-REVIEW-LENS、
  ORACLE-P3-REVIEW-MATERIAL-FACES、ORACLE-REVIEW-TIER、
  ORACLE-REVIEW-UI、ORACLE-P3-REVIEW-MATERIAL-FACES、
  ORACLE-REVIEW-UI
  **这七个名字 2026-12-02 已按代码反向修正为真实标签**（原 `ORACLE-REVIEW-*` 全 0 命中）。
  现挂的六个标签都有真实断言：`ORACLE-P3-REVIEW-CONTRACT`、`ORACLE-REVIEW-LENS`、
  `ORACLE-P3-REVIEW-MATERIAL-FACES`、`ORACLE-REVIEW-TIER`、`ORACLE-REVIEW-UI`
  分别在 `tests/contract/review-materials-contract.test.mjs`、`review-effect-lens.test.mjs`、
  `review-tier.test.mjs`、`ui-stage-review.test.mjs` 里（读数见 spec Appendix C）。
  但仍然**不许把 `grep` 计数或 `-t <标签>` 过滤式当成门禁来「证明通过」**——
  标签存在只证判定器在跑，不证它量到了本条 AC；过滤式零命中退 0 的假绿本仓已复现 5 次。
  三个验收面的判定只能由独立判者人读完成；任务卡里的八条内联命令
  只是**辅助子判据**（落点字面是否在场），绿不证明语义通过，红也只证被断言的子面。
  这条对本卡的自我约束正是任务 7 的 A2 专段要修的东西：本卡不改自己就要有。

  **按任务 7 的 A2 专段，本字段自分两栏给出「断言位置」，不留空：**
  两个 `## 验收` 面各写明了它的判者与可判形态，这一栏就写它的 `人读协议`：

  | oracle | 断言位置 | 判者 |
  | --- | --- | --- |
  | ORACLE-P3-REVIEW-CONTRACT | 人读协议：验收 1，按三件动作逐合同读 | `p20-contract-reader` |
  | ORACLE-REVIEW-LENS | 人读协议：验收 1，核技能正文与生成指令两处口径 | `p20-contract-reader` |
  | ORACLE-REVIEW-UI | 人读协议：验收 4，只读 `SKILL.md:190` 一行 | `p20-face-reader` |
  | ORACLE-P3-REVIEW-MATERIAL-FACES | 人读协议：验收 2，核两槽与指针失败负例 | `p20-scheme-judge` |
  | ORACLE-REVIEW-TIER | 人读协议：验收 2，核三件分离与 provider 边界未变 | `p20-scheme-judge` |
  | ORACLE-REVIEW-UI | 人读协议：验收 2，核四件与两轮先后 | `p20-scheme-judge` |
  | ORACLE-P3-REVIEW-MATERIAL-FACES | 人读协议：验收 3，核八行三答与两个专段 | `p20-disease-reader` |

  **这一栏是对本卡的自我要求，不是新门**：`check-phase-acceptance.mjs` 不读它，
  也不新增字段；它只是把「填了一个没有断言的名字」这件事在本卡身上先堵上。
  读者若发现某个名字的「断言位置」栏写的是空话，按任务 7 的 A2 判该名字未填。
- **evidence_path**：planned: `quality/evidence/build-code/P20/acceptance/index.json`；
  实际原件由未来 append 交回
- **STOP**：只停缺前写者当前字节、矩阵不可解析、owner 无法指派的具体面；
  质量缺失不冒完成，安全工作继续。
- **覆盖 AC**：AC-ROUTE-012、AC-ROUTE-013。
  **不新增 AC 的理由**：26 条 AC 里没有一条断言「审查合同对核心单元有方案层落点」，
  最接近的 AC-ROUTE-012 与 AC-ROUTE-013 断言的是「独立结论对应实际对象」，
  本卡交付的合同正是这两条判定所读的审查面，所以本卡**承接它们、不首判**，
  首判仍归 P11 与 P12。
  若 lead 判定必须给本卡一条首判，则须新增第 27 条 AC；
  本卡**没有加**，交 lead 与用户定。
- **Done**：前置（不作完成条件）：结构、就绪与原件完整性命令有真实输出。
  完成条件（只写效果）：五个合同各有落点节且能指到具体问号；
  第 1、7 问改造完成、第 8、9 问有落点、第 12 问新增且上限规则被替换；
  六个核心单元的 `principle_check` 在必填且有生成规则、组包不超预算；
  审查产出有「方案结论」四槽且与 findings 互不替代；
  方案层单轮有时点、材料、问什么、谁判四件；
  build-plan 阶段面「先看」含方案层一条、必答不再写第 11 问；
  八类病逐类有三答与具名 owner；
  四次验收各由未参与的独立判者判过并被真实下游接住；
  未执行面记 `incomplete` 并给 owner，不宣称任何通过。
