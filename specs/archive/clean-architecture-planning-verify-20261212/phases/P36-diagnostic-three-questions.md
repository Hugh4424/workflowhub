# Phase P36 — 让排障先答「原本怎样、症状从哪来、怎么证伪」

读者：本 Phase 的执行者（run-phase 派来的文档写者）、独立审查与独立测试、以及下一位要改故障路径的作者。

> 编号说明：设计包名是 P16（上下文包 `quality/evidence/breakdown/package-context-pack.md:698-736` 的 `## P16` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P36**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 例外只有一处：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，卡末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`specs/acceptance/acceptance.md` 新增的 `## 改法成立前先答三问（诊断）`；
  规划两处判据位在 `workflows/make-decision/flows/planning/SKILL.md` 第 2 步（`### 2. direction-outline`，改动前 `:41`）
  与第 4 步（`### 4. outline-revision`，改动前 `:58`）；审查问句在
  `skills/wh-review/contracts/unit-card.md` 的「第 8 问（隐藏假设）落点」（改动前 `:59`）。
- 首改路径：先改 `specs/acceptance/acceptance.md`（在 `## 专业规则与失败边界` 节末、`## 真实consumer与接缝` 之前插入正本一节，
  改动前 `:16` 是本节末行、`:17` 是空行、`:18` 才是下一节标题：在 `:16` 之后插入，并保持新节标题前、节末与 `:18` 之间各一行空行〔按下一条行号字面插会撞 MD022〕；
  若 P37 的整链节已在位，就插在它之前——节序按 Phase 号 P36 → P37，见「定序写主」）；再改 `workflows/make-decision/flows/planning/SKILL.md` 第 2 步 `:43` 之后、
  第 4 步 `:64` 之后，以及技能清单 `:178` 的 `diagnosing-bugs` 行；最后改 `skills/wh-review/contracts/unit-card.md` `:59` 之后。
  顺序理由：正本先定节名，另外两处只写问句标签并指回它；先改别处会让两处指向一个还不存在的节名。
- 判错动作：`grep -c '原本应该怎样'` 三个文件各查一次。改动前三个都是 `0`（`grep` 退出 1，读数见 `05-readiness.txt` 第 5 条）；
  改完必须各 ≥1（退出 0）。若 `acceptance.md` 命中而另外两个仍是 `0`，说明只写了正本、没接线——
  这正是本包要治的「能力存在、没接线」，按未完成算；若 `unit-card.md` 的「先看四条」出现 `5. **` 及以后的编号条目（`grep -cE '^[5-9]\. \*\*' skills/wh-review/contracts/unit-card.md` 不为 `0`），
  说明有人在卡面合同里开了新问题域，按越界算；`contracts/spec-maker.md` 那边另有 `^6\. \*\*` 的既有测试约束（`tests/contract/new-feature-material-integration.test.mjs:353`），本卡不动那个文件。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P16/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 16），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节（结果、非目标、与相邻 Phase 的区别、依据） |
| 本 Phase 服务哪些需求与意图？ | written | N2 一行六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前／后、替代走法、开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋三条限制 |
| 开始前读什么？ | written | 锚点表 10 行 |
| 每个文件由谁改，先做什么？ | written | 三处写入集＋禁止改动＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–5，排在任务卡之后 |
| 怎么验证？ | written | 三个机器面、两个人读面、六条证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话、P17、R23 与后续改故障路径的作者 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 推导、被否选项、读数与未验项在 `quality/evidence/converge/P16/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一个要改故障路径的人，在写第一句改法之前，能在本次方向大纲开头写出三行——
  「它原本应该怎样（指到本该拒错的原件或那一步）／这个症状可能从哪来（第一个偏离点）／怎么证伪我的猜测（改哪一处、看到什么算猜错）」；
  到第 4 步，这三行变成**各任务独立交付／验收单元**（本卡简称「任务票」；它不是第 7 步的逐任务卡）
  验收里的一条「弄坏哪一处必红」的检查，并在第 7 步写逐任务卡时继续带着；审查卡时，只有「可能是 X」一句按未答记，
  第二问答不出却已写改法按 blocker 记并停该路径。三处判据今天都能打开，改动前读数都是 `0`。
  **三行是下一步的输入依赖，不是文档里的装饰**：第 2 步出口条件写明「方向大纲没有这三行，不得进第 3 步」；
  第 4 步要求每张任务票原样带上②「症状从哪来」那一句，缺这一句即该票不成立、不派包作者。
  这两句是本卡对「答不出就不改」的强制点；它不是机器门，是流程的两个出口条件（人判，证据留在材料里）。
- **非目标**：不做 checker 字段、不加 schema、不新建「排障记录」类型、不改 `workflows/make-decision/flows/planning/steps.json`；
  不改 `skills/diagnosing-bugs/**`（含校验脚本与测试）；不改 `specs/backend/architecture.md` 的维护性三问答位（那是 P35）；
  不改 `skills/wh-review/SKILL.md` 的共用十二问、不改 `skills/wh-review/scripts/review-materials.mjs` 的共享问句串；
  不接 build-code 阶段面与 spec-maker／spec-specify／spec-plan 单元面；不写 spec、不改索引与正本。
- **与相邻 Phase 的区别**：P35（维护性三问）管「碰一个模块先判什么」，落点是后端规范正文；本卡管「看到症状先答什么」，
  落点是验收域正本＋规划第 2／4 步＋卡面审查问句。P4／P5 给规划第 2–9 步装**机器门**（`steps.json`＋`check-stage-steps`），
  本卡一个门也不加，只加判据位与审查问句；P20 会剪短同一份 `flows/planning/SKILL.md`，本卡只加 4 行、不删字。
- **依据**：
  - 意图与需求：`display:473-483`（需求 38＝N2）；`consolidated-42.md:75-84`（N2 行）、`:326`（总表行）；包 `:698-736`。
  - 用户原话两处：`display:482`（「四次都发生在「看到症状就修」，没有一次先回答「它原本是什么」」；C-07 同段）；
    12-08 报告的改法原句「排障记录前三行写三问答案；答不出第二问就不动手」
    （`quality/evidence/raw-requirements/2026-12-08-planning-gap-report.md:564`）。
  - 三问措辞的唯一既有具名处：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md:154`
    （①本来应该怎样 ②症状可能从哪来 ③怎么证伪；答不出第二问先读原调用与上下游原件、不修改该故障路径）。归档件只读，不作现行正本。
  - 能力现状：`skills/diagnosing-bugs/SKILL.md` 的 §2（`:30` 逐边界找第一个偏离点）与 §3（`:36` 可证伪的竞争假设）
    有方法、没有三问措辞；规划技能清单 `:178` 的原文是「真实测试RED/失败或性能回退时读原紧反馈方法；无失败不空跑诊断」——它要的是「已经跑出失败」才读，而 `diagnosing-bugs:24` 又写「没有已跑的 red-capable 命令，不进入假设」；规划早期通常还没有可跑的失败，于是这条触发在早期几乎不命中。
  - 当前字节（HEAD `55dc65c14644c4cf7ee1439189ede21ef23dfc84`，读数原件 `05-readiness.txt`）：
    `specs/acceptance/acceptance.md` 28 行／2,642 B／`75f1801b…`；
    `workflows/make-decision/flows/planning/SKILL.md` 195 行／18,811 B／`d2d17833…`；
    `skills/wh-review/contracts/unit-card.md` 125 行／13,537 B／`eeb4f515…`。
  - 改动前判据读数：`grep -c '原本应该怎样'` 三个文件各 `0`（退出 1）；
    `grep -c '诊断三问'` 三个文件各 `0`（退出 1）。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N2 | 「先答三问：它原本应该怎样、这个症状可能从哪来、怎么证伪我的猜测；答不出就不改。要把这三问放进规划早期的判据位，而不是当口号。」（`display:476`） | `display:473-483`；`consolidated-42.md:75-84`；包 `:700-710` | 能力在、没接线：把三问写成规划第 2／4 步的判据位与卡面审查的第 8 问落点，措辞只在验收域一处 | `p36-fault-path-changer`｜写第一句改法前｜症状、原调用与上下游、本该拒错的原件｜看到三行答案与一条证伪检查｜不改未经证伪的故障路径 | T001、T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡的三处写入点与一行接线，逐条指得回：

- 正本一节（`acceptance.md`）→ 需求原文「落 `specs/acceptance/acceptance.md`（作为『改法成立』的前置问题）」（`consolidated-42.md:81`）；
  三问措辞与停点 → `T007:154`；「不新建记录类型」→ `AGENTS.md`「没有当前消费者的重复控制面不新增」＋包第 7 项「不需要新工具或新文档」。
- 规划第 2 步判据位 → `display:480`「三问进 `flows/planning` 第 2/4 步判据位」；第 2 步是方向大纲落笔处（现 `:41-47`）。
- 规划第 4 步「任务票要有证伪检查」→ 同一句的「第 4 步」＋`display:478`「答不出第二问时……不改故障路径」；
  第 4 步的产物是「方向骨架、各任务独立交付／验收单元」（现 `:64`），本卡称它「任务票」，**不是第 7 步的逐任务卡**（现 `:88-102`）；
  所以第 7 步要同批写一句「逐任务卡沿用②与证伪检查」，否则②只停在组层、到不了最终任务卡（同源 S4）。
- 技能清单 `diagnosing-bugs` 行的接线 → 包 `:704`「能力存在，**没接线**」＋`:714`「本来就有，没接线到规划与审查」；
  它今天的触发条件是「真实测试RED/失败或性能回退」（`:178`），而它自己又要求先有 red-capable 命令（`diagnosing-bugs:24`）；规划早期通常两者都没有。
- 卡面合同第 8 问第二落点 → `display:480`「wh-review 问句」＋`wh-review/SKILL.md:178`「新增的每一条必答必须在至少一个合同里有具名落点」；
  选 `unit-card.md` 而不是加第 13 问 → `new-feature-material-integration.test.mjs:353`（spec-maker 合同禁 `6. **`）
  与 `review-materials-contract.test.mjs:314`（生成指令锁「共用十二问」字面）。

指不到上述任一句的设计不写。本卡没有「为工具好跑而加」的字段、gate、schema 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删正本节 → 三问没有措辞正本，规划与审查各自造一套，或落回「有假设就算答过」，N2 受损。
- 删第 2 步判据位 → 「规划早期的判据位」不成立，只剩审查事后判，N2 的「早期」受损。
- 删第 4 步证伪检查 → 三问停在纸面，任务票上没有「弄坏哪一处必红」，`display:478` 的「不改故障路径」不可执行，受损。
- 删技能清单那一行 → `diagnosing-bugs` 仍只在「已有失败／性能回退」时被读，包 `:704` 的「没接线」原样保留，受损。
- 删卡面合同第二落点 → 审查者不会问三问，`display:480` 的「wh-review 问句」不成立，受损。
- 删「三问都不适用时写一行理由」这句 → 不涉及坏现象的任务每次都要被问，审查会把不适用记成缺料；保留它是为了不让问句变成配额。
- 删 `unit-card.md:92` 的空白行修正 → 该文件仍有 1 个既有 MD012，本卡「该文件 lint 0 error」达不成；
  它不是设计，是让验收可过的必要清理（归因见「改动前」）。
- 删本卡「覆盖上限」四条 → 不删任何需求；保留只为不把「只接两面」写成「全接上了」，属记录不属设计。

### 三、派发前先做内部调研

- **已有什么**（给 `路径:行位`）：
  - 诊断方法：`skills/diagnosing-bugs/SKILL.md:16-46`（§1 紧反馈／§2 复现缩小／§3 竞争假设与探针，含性能回退）。
  - 三问措辞与停点：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md:154`。
  - 规划两步现状：`workflows/make-decision/flows/planning/SKILL.md:41-47`、`:58-67`；技能清单 `:178`。
  - 审查问句机制：`skills/wh-review/SKILL.md:154-181`（共用十二问与加问条件）、`:204-222`（八面各自的「先看」与必答）；
    卡面第 8 问落点：`skills/wh-review/contracts/unit-card.md:57-60`。
  - 验收域现状：`specs/acceptance/acceptance.md` 全文 28 行（五节，无诊断三问）。
  - 约束类测试：`tests/contract/new-feature-material-integration.test.mjs:347-353`、`tests/contract/review-materials-contract.test.mjs:246-320`、
    `tests/contract/make-decision-flows.test.mjs`（四档流程结构）、`tests/contract/p5-review-order.test.mjs`。
- **缺什么**（对 N2 的差距）：缺措辞正本；缺规划早期两个判据位；缺审查问句；缺「读诊断技能」的触发条件；
  缺「改法成立」在验收域的入口。逐条见 `03-converge.md` §一.2。
- **为什么不能复用**：`diagnosing-bugs` 面向「已有可跑失败回路」的 bug（`:24` 明写没有 red-capable 命令不进入假设），
  规划第 2 步通常没有 RED；P35 的三问是维护性三问，问的是架构好不好维护；审查第 8 问问的是「方案自己的隐藏假设」，
  答了不等于答了「故障原本态」。够用的部分（找偏离点、可证伪假设）直接引用指针，不重写。
- **宪法对照**：F5 不加 gate；F8 两节文本可删可回退；F10 不新增自动检查；F11 不新增控制面。四条逐条结论见 `03-converge.md` §4.2。

### 四、明令禁止的形态

- 新增 checker、schema、字段、「排障记录.json」或进度账本。
- 在规划正文里复制三问的判法正文（那是第二份正本）——规划两处只许写问句标签＋指回正本节名；
  卡面合同只许写**审查面可判形态**（每问一句判据＋必红反例＋写明正本出处），不许把正本节整段搬进合同。
  这条分工不是「强弱二选一」：正本管判法，合同管「包受限的审查者手上能用的那条判据」。
- 把三问写成「已检查 ✓」三格表格；把「测试转绿」当第③问的答案；把「我排查过了」当第①问的答案。
- 在 `unit-card.md` 的「先看四条」加 `5. **` 及以后条目，或改 `skills/wh-review/SKILL.md`「共用十二问」自称、或改 `review-materials.mjs` 的共享问句串。
- 改 `steps.json`、`check-stage-steps.mjs`、`skills/diagnosing-bugs/**`、`specs/backend/architecture.md`、`spec.md`、`phases/index.md`、`decision-log.md`。
- 拿「外部原文已读」当依据：`sre.google` 解析到私网地址、`web_fetch` 被 SSRF 拦（本会话实测），记 `unavailable`。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `specs/acceptance/acceptance.md` 正本一节 | N2（`display:476`、`:480`）；`consolidated-42.md:81` | 删掉则三问无措辞正本，N2 受损 | 保留 |
| `flows/planning/SKILL.md` 第 2 步判据位 | `display:480`「第 2/4 步判据位」 | 删掉则「规划早期」不成立 | 保留 |
| 同文件第 4 步「任务票证伪检查」＋第 7 步「逐任务卡沿用」 | `display:478`「不改故障路径」＋`display:480` 的「第 4 步」；第 7 步是逐任务卡（`:88-102`） | 删掉则三问停在组层、到不了最终任务卡 | 保留 |
| 同文件技能清单 `diagnosing-bugs` 一行 | 包 `:704`「没接线」 | 删掉则诊断技能仍只在 RED 时被读 | 保留 |
| `contracts/unit-card.md` 第 8 问第二落点 | `display:480`「wh-review 问句」；`wh-review/SKILL.md:178` | 删掉则审查不问三问 | 保留 |
| `contracts/unit-card.md:92` 空白行修正 | 本卡「该文件 lint 0 error」 | 删掉则既有 MD012 留着，验收 5 达不成 | 保留（非设计，记归因） |
| `quality/evidence/converge/P16/acceptance/AC-P36-00n/` | N2 的验收四件 | 删掉则五条验收无原件 | 保留 |

反向：N2 一条逐条对回上表，无「漏源」；N2 没有不承接的部分（它只一条需求）。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句话可判真假——「在 HEAD `55dc65c1` 的字节上，`specs/acceptance/acceptance.md` 多出
  『改法成立前先答三问（诊断）』一节，`workflows/make-decision/flows/planning/SKILL.md` 的第 2／4 步各多一段判据位、
  技能清单 `diagnosing-bugs` 行多一个触发条件，`skills/wh-review/contracts/unit-card.md` 的第 8 问落点多一条；
  一个没参与的人只读正本与规划两步，能对一个真实症状写出三行三问答案，独立判者能把『只有可能是 X』判成未答」。
  对应原问题/FR：N2；包 `:705` 的「三问在规划第 2／4 步有判据位、在 wh-review 有问句」。
- **非目标**：不做字段／gate／checker／新记录类型；不改诊断技能正文；不改共用十二问与共享问句串；
  不改 `steps.json`；不接 build-code 与 spec-* 审查面；不改术语表、索引、spec 与正本。
- **改动前**：三处都没有三问（`grep -c '原本应该怎样'` 各 `0`，退出 1）；规划第 2 步只有产物与出口条件，
  第 4 步只有入口／旧改／产物／出口；技能清单 `:178` 的 `diagnosing-bugs` 行理由只有「真实测试RED/失败或性能回退时读」；
  `acceptance.md` 五节无诊断；`unit-card.md` 的第 8 问落点只问「哪条假设不成立会推翻整张卡」；
  同一文件第 92 行有一个既有 MD012（连续空行），`npx markdownlint-cli2` 改动前 `1 error(s)`、退出 1。
- **改动后**：正本一节可读（六件齐：三问、每问判据、第二问停点与记法、承载点、必红反例、消费方）；
  规划两段各 2–3 行且指回正本节名；技能清单那行多一个触发条件；卡面合同多一条第 8 问第二落点；
  三个文件 `npx markdownlint-cli2` → `0 error(s)`、退出 0；三处 `grep -c '原本应该怎样'` 各 ≥1。
- **与相邻 Phase 的边界**：P17 与 P35 都写 `specs/acceptance/acceptance.md`？不——P35 写 `specs/backend/architecture.md`；
  **P17（P37）与 P28 写 `specs/acceptance/acceptance.md`**，节序按 Phase 号固定为 P36 → P37（P28 在「缺口与维护」之前）；P36 的节名与位置由本卡定，后写者只追加自己的节（见「定序写主」）。
  P4／P5／P2／P20 写 `flows/planning/SKILL.md`：本卡只加 4 行、不改它们的步骤编号与 `steps.json`。
  主会话拿本卡的正本节作 `spec.md` Appendix A 的答案来源。
  与 P7（回归网）的关系：本卡不新增测试；P7 若把 R23 的 A35 单独成问，应指回本卡正本，不另写措辞。
- **主要风险**：最可能返工的是「三问变成口号」——三处都写了标签，但没有任何一处要求写出「原本态」与「证伪法」的具体对象，
  于是「可能是缓存问题」仍算答过。
  **替代走法一**：把三问做成 `check-stage-steps.mjs` 的三个非空字段；为什么不用＝打勾即过、用户已明确否掉
  （`display:479`），且会把判据伪装成字段；**不用它的代价**＝没有机器门，覆盖率只能靠人判与审查，
  执行者是否真答三问无法证明（这一条本卡如实接受，写进覆盖上限 2）。
  **替代走法二**：只改规划，不加审查问句；为什么不用＝「答过没有」只能自述，复查时无人能判，
  `display:480` 的「wh-review 问句」不成立；**不用它的代价**＝多改卡面合同一处，验收 4 多派一个判者（本卡愿意付）。
  **替代走法三**：只改审查，不改规划；为什么不用＝问题在写改法时就发生，事后审只能返工，
  `display:476` 的「规划早期」不成立；**不用它的代价**＝多改规划两处、验收 2 与 3 多两次回放（本卡愿意付）。
  **替代走法四**：并入同写 `acceptance.md` 的 P37，或并入正在重写同一份 `flows/planning/SKILL.md` 的 P20，一次改完；
  不用它的理由：P37 的对象是「整链读数与改对判定」、P20 的对象是「把技能改短」，两边的验收都不含「三问进第 2／4 步」这一件，
  并过去会让本包的验收挂到别人的卡上，出问题时分不清是谁的返工；不用它的代价：多一次同文件写入、多一次串行等待。
  选中三处同批：合计新增不到 40 行，且每处都有必红反例。
  **本卡押的隐藏假设（可被推翻的那一条）**：只要第 2／4 步的出口条件与卡面审查问句在位，执行者就不会跳过三问直接写改法。
  若它不成立（有人照旧跳过、而出口条件没拦住），整张卡的纯文档路径就被推翻：要改的是规划步间输入契约或 `steps.json` 侧的强制点，
  返工面是主会话（决定加不加机器点）与规划流程 owner（改步间输入），本卡的验收 2、3 只能按「人工复核下成立」降级陈述。
- **下一步**：T001 写正本 → T002 与 T003 并行（不同文件，都指向 T001 定下的节名）；
  完成后交主会话并入 spec 与索引，并把正本节作为 Appendix A 的答案来源。
- **动手前必读**：本卡「首读／首改／判错」三行；`05-readiness.txt` 的判据读数；`03-converge.md` §三（被否选项）与 §四（三处落点）。
- **未决事实**：
  1. build-code 阶段面与 spec-maker／spec-specify／spec-plan 单元面的第 8 问落点——owner＝wh-review 合同 owner，
     恢复条件＝下次改那几个合同；本卡只登记，不接。
  2. 「排障记录」是否要独立成一种对象——owner＝需求原作者（主会话），最晚＝并入 spec 时；本卡按「复用既有产物」，可回退。
  3. ~~`acceptance.md` 与 P17 的写入顺序~~ **已定、不再开放**：节序按 Phase 号 P36 → P37（2026-12-13 与 P17 作者对齐），
     详见「定序写主」；这里只留一行说明，免得下游把它当未决再问一次。
  4. 三问要不要机器门——本卡只提供「规划判据位＋审查问句」这个执行时点，不加 gate；若主会话要机器门，需另立包（owner＝lead）。
  5. 卡面合同（`unit-card.md`）实际只覆盖 decision-maker 与 phase-maker 两面，**task-maker 面这次没接**
     （`contracts/unit-card.md` 的两张卡不含 task-maker）——owner＝wh-review 合同 owner；恢复条件＝task-maker 的下一次合同修订。
     本卡不再宣称「三面共用」，登记为缺口。
  6. 回放用的旧方向大纲草稿是本卡自己写的夹具；若日后判者认为它太像示例、不再能区分「答过／口号」，
     换成一份真实的历史方向大纲（owner＝本卡执行者，最晚＝验收 2 开跑前）。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `05-readiness.txt`，基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`
（工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| **期望列只写退出码**：具体输出与读数见 `05-readiness.txt` 的对应条；本表不在期望列写散文 | — | `quality/tests/2026-12-13-029-readiness-p36.json` | 人读 | P36 执行者 |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-026-readiness-p36-2.output` | 机器 | P36 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-027-readiness-p36-3.output` | 机器 | P36 执行者 |
| `wc -lc specs/acceptance/acceptance.md workflows/make-decision/flows/planning/SKILL.md skills/wh-review/contracts/unit-card.md` | 0 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `shasum -a 256` 同三个文件 | 0 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `grep -c '原本应该怎样' specs/acceptance/acceptance.md` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `grep -c '原本应该怎样' workflows/make-decision/flows/planning/SKILL.md` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `grep -c '原本应该怎样' skills/wh-review/contracts/unit-card.md` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `grep -c '诊断三问'` 三个文件 | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `shasum -a 256 workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-028-readiness-p36-10.output` | 机器 | P36 执行者 |
| `npx --no-install vitest run tests/contract/p5-review-order.test.mjs` | 0 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `npx --no-install vitest run tests/contract/make-decision-flows.test.mjs` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `npx --no-install vitest run tests/contract/review-materials-contract.test.mjs` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `npx --no-install vitest run tests/contract/new-feature-material-integration.test.mjs -t "审查合同核对项"` | 0 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |
| `npx --no-install markdownlint-cli2 "specs/acceptance/acceptance.md" "workflows/make-decision/flows/planning/SKILL.md" "skills/wh-review/contracts/unit-card.md"` | 1 | `quality/tests/2026-12-13-029-readiness-p36.json` | 人判 | P36 执行者 |

负例读数（只作背景，不进表）：`grep -rc '没接线'` 三个文件各 `0`（退出 1）——本包要治的「没接线」在文本里没有自述，
只能靠「规划技能清单只在 RED 时读诊断技能」这条机制读出来。

## 这一 Phase 给谁用，什么时候用？

一句主句：**下一位要改故障路径的人不必再猜「先写改法还是先答原因」——他照正本答三问，照第 2 步的判据位落在方向大纲，
照第 4 步的要求把证伪检查写进任务票，审查者照第 8 问落点判「答过还是口号」。**

- 只在「看到一个坏现象、准备写改法」时用一次；一次排障一份答案，不必写第二份。
- 不用于新功能的方向选择（那归第 2 步的方向大纲与第 3 步调研）；不用于判断架构好不好维护（那是 P35 的维护性三问）。
- 不替代 `diagnosing-bugs` 的方法：三问答完之后怎么复现、怎么缩小、怎么设计探针，仍读它的 §1–§3。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `package-context-pack.md:698-736` | P16 的包定义、成功句、A/B/C 选项、验证与风险 | 写卡前 |
| `display:473-483` | N2 的四件、两处原句、依赖 | 写卡前 |
| `raw-requirements/2026-12-08-planning-gap-report.md:557-565` | 四次误判的真实例子与「排障记录前三行」改法原句 | 写卡前 |
| `specs/archive/…/T007-规划流程的真实验证.md:154` | 三问的既有措辞与停点（只读，不作正本） | T001 前 |
| `specs/acceptance/acceptance.md` 全文 28 行 | 五节顺序与写法；本卡在 `## 专业规则与失败边界` 之后插入 | T001 前 |
| `workflows/make-decision/flows/planning/SKILL.md:41-47`、`:58-67`、`:178` | 两处判据位的落点与技能清单那一行 | T002 前 |
| `skills/wh-review/contracts/unit-card.md:49-62`、`:88-92` | 第 8 问落点的写法与既有 MD012 的位置 | T003 前 |
| `skills/wh-review/SKILL.md:154-181`、`:204-222` | 加问条件、八面落点机制（为什么选合同落点而不是第 13 问） | T003 前 |
| `skills/diagnosing-bugs/SKILL.md:16-46` | 三问②③的方法指到哪里、为什么不搬全文 | T001、T002 前 |
| `quality/evidence/converge/P16/03-converge.md` §三、§四 | 被否选项与代价、三处落点的逐句设计 | 全部任务前 |

## 每个文件由谁改，先做什么？

- **新增**：`N/A — 本卡不新建仓内文件`；证据写任务根 `quality/evidence/converge/P16/acceptance/`。
- **修改**：
  1. `specs/acceptance/acceptance.md`——在 `## 专业规则与失败边界` 节末、`## 真实consumer与接缝` 之前插入
     `## 改法成立前先答三问（诊断）` 一节；同批更新文件头「版本/最后更新」与「作用域」句里的消费者。
     唯一 writer＝T001 的执行者；consumer＝规划第 2／4 步执行者、卡面审查者、后续排障者。
  2. `workflows/make-decision/flows/planning/SKILL.md`——第 2 步 `:43` 之后插一段、第 4 步 `:64` 之后插一段、
     技能清单 `:178` 的 `diagnosing-bugs` 行在理由里加一个触发条件（「按需」这一档不变）。
     唯一 writer＝T002 的执行者；consumer＝规划路线执行者。
  3. `skills/wh-review/contracts/unit-card.md`——`:59` 之后加一条「第 8 问的第二个落点」；
     同批把 `:92` 的连续空行删到一行（既有 MD012，只为让该文件 lint 0 error）。
     唯一 writer＝T003 的执行者；consumer＝decision-maker 与 phase-maker 两面的审查者（task-maker 面这次没接，见未决 5）。
- **禁止改动**：`specs/clean-architecture-planning-verify-20261212/spec.md`、`phases/index.md`、`decision-log.md`、
  `workflows/make-decision/flows/planning/steps.json`、`tools/cli/check-stage-steps.mjs`、
  `skills/wh-review/SKILL.md`、`skills/wh-review/scripts/**`、`skills/wh-review/contracts/spec-maker.md`、
  `skills/diagnosing-bugs/**`、`specs/backend/architecture.md`、`tests/**`、`GLOSSARY.md`、
  `docs/architecture/move-map.json`、其它 `specs/` 域正文、G1 证据区。
  理由：本卡只加判据位与问句；上述任一改动都会造第二份正本、新增问题域、或越过写集。
- **读集**：`03-converge.md`、`05-readiness.txt`、`specs/acceptance/acceptance.md`、
  `workflows/make-decision/flows/planning/SKILL.md`、`skills/wh-review/contracts/unit-card.md`、
  `skills/wh-review/SKILL.md`、`skills/diagnosing-bugs/SKILL.md`、`display:473-483`、`consolidated-42.md:75-84`。
- **定序写主**：同一个文件只有一个持笔者。T001 先改 `acceptance.md`（定节名）；T002 与 T003 都依赖该节名，
  但写集不重叠，可并行；T002 与 T003 都不得再改 `acceptance.md`。后写者开工前重读前写者当前字节
  （`shasum -a 256` 比对 `05-readiness.txt` 的值或前一步的读数）。
  跨包：`acceptance.md` 同时是 P17 的写集，`flows/planning/SKILL.md` 同时是 P2／P4／P5／P20 的写集；
  两个 Phase 都实现时，后写者重读前写者字节，只追加自己的节／段、不改对方句子。
  **`acceptance.md` 的节序固定为 P36 → P37**（按 Phase 号；P28 的节在「缺口与维护」之前，与本卡不重叠）：
  P36 的节紧跟 `## 专业规则与失败边界`，P37 的节紧随 P36 之后。若 P37 先落盘，P36 插在 P37 节之前；
  若 P36 先落盘，P37 插在 P36 节之后——两种顺序得到同一节序。2026-12-13 与 P17 作者对齐（对方回「按 Phase 号」）。
- **接口符号清单**：`N/A — 无代码接口`；跨文件共享的只有两个节标题与三个问句标签，逐字见表见 T001。
- **合并责任**：产出方交回时附 `git status --short` 与三个文件的 `shasum -a 256`；冲突回原 writer。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：在验收域写下三问的措辞与停点

为什么做：三问今天只有两处「措辞」——归档 T007 卡（只读）与 `diagnosing-bugs` 的方法（没措辞）；
active 仓 `grep -c '原本应该怎样'` 三个写入面各 `0`。不做的后果：规划与审查各写一套，下一代读者两处各看一半。
谁在什么时候用：`p36-canon-author`｜写第一句改法前｜症状与原调用｜看到三问、每问判据、第二问停点与必红反例｜不新建记录类型。
交付什么：`specs/acceptance/acceptance.md` 多出一节 `## 改法成立前先答三问（诊断）`，六件齐：
① 三问逐字（它原本应该怎样／这个症状可能从哪来／怎么证伪我的猜测），节首句写出需求原词「诊断三问」四字；
② 每问「算答过」的判据（①指到本该拒错的那份原件、那一步或那条断言；②写出第一个偏离点并给读到它的原件位置；
③写清改哪一处、观测什么、看到什么算猜错）；
④ 第二问答不出的停点与记法（先读原调用与上下游原件、**不改该故障路径**〔这七个字是固定句，验收 5 按它判〕、记 `incomplete` 与谁补）；
⑤ 承载点（写进第 2 步方向大纲前三行与第 4 步任务票验收，**不新建「排障记录」类型**）；
⑥ 必红反例（三个「✓」／用测试转绿代替③／「我排查过了」当①）与消费方清单（规划两步、卡面审查第 8 问、`diagnosing-bugs` §1–§3）。
同批把文件头「版本/最后更新」改成当日，并在「作用域」句里加上「改法成立前置」这个消费者。
失败信号：三问只写标签不给判据；停点写成「建议先想清楚」；把承载点写成新建「排障记录」文件；
把「有假设」当答过；正文出现第二套问句措辞（与规划、合同三处不一致）。
不做什么：不改该文件其它五节；不改 `diagnosing-bugs` 正文；不加字段、schema、gate。
前置：无（本卡首个任务）；基线 `05-readiness.txt`。
怎么做：先读 `acceptance.md` 28 行与 T007:154，确认节名与三问措辞；再在 `## 专业规则与失败边界` 之后插入一节；
六件按上面顺序写，每件一句到两句；最后 `grep -c` 与 `markdownlint` 各跑一次留原件。
怎么验收：验收 1。
证据：`quality/evidence/converge/P16/acceptance/AC-P36-001/`。
下游（含何时停）：T002、T003 读本节的**节名与问句标签**；若节名在 T002 开工后被改，停 T002 重读本节，不猜。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-N2（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:476`、`:480`；`quality/evidence/requirements/consolidated-42.md:75-84`；`quality/evidence/breakdown/package-context-pack.md:700-710`）；草案 FR-N2-001；AC-P36-001；spec FR：FR-P36-001；本卡验收 1
- **输入**: `specs/acceptance/acceptance.md`（28 行／`75f1801b…`）；`T007:154`；`03-converge.md` §4.1 落点 1；`skills/diagnosing-bugs/SKILL.md:16-46`
- **文件 / 符号**: `specs/acceptance/acceptance.md`（只改这一个）；符号：新增节标题 `## 改法成立前先答三问（诊断）` 与六个要点、文件头两行（N/A — 非代码文件）
- **动作**: 读 28 行确认节序 → 在 `## 专业规则与失败边界` 之后插入正本一节（六件）→ 改文件头版本日与作用域句 → `grep -c`＋`markdownlint` 复核
- **使用场景**: `p36-canon-author`｜写第一句改法前｜`specs/acceptance/acceptance.md` 与症状／原调用｜看到三问与停点可照答｜不新建记录类型
- **输出 / 失败**: 输出一节正文；失败是三问只有标签、停点写成建议、或承载点写成新文件
- **边界 / 禁止改动**: 该文件其它五节不动；`skills/diagnosing-bugs/**`、`specs/backend/architecture.md`、`spec.md`、索引、正本一律不动
- **依赖**: 无
- **测试层级 / 技能**: 纯文档（G-2 窄替代）＋人读回放；主技能 `skills/material-writing/SKILL.md`；测面＝`grep -c`、`markdownlint`、陌生人复述
- **场景 / 夹具或服务**: 正常用例＝当前字节上插入一节；反向用例＝把三问写成三个「✓」（必须被判未答）；清理＝无临时文件
- **RED/GREEN 门禁命令**: bash -c "grep -c '原本应该怎样' specs/acceptance/acceptance.md"（必红反例：把问句改回同义句「本来应该是什么样」后回到 `0`／退 1）
- **预期退出码**: RED 1（输出 `0`，改动前）；GREEN 0（输出 ≥1）——G-2 纯文档替代，客观判据是这两次读数
- **RED 目标失败**: ORACLE-P36-CANON — 断言：改动前 `grep -c '原本应该怎样' specs/acceptance/acceptance.md` 必须输出 `0`（失败断言＝读到 ≥1）；若已 ≥1 说明有人先写，停手重核
- **GREEN 判定器**: ORACLE-P36-CANON — 改动后同一命令 ≥1，且正本节六件齐、陌生人只读该节能说出三问答法与第二问停点；断言位置=`phases/P36-diagnostic-three-questions.md`（人读协议）＋`p36-ac1-judge`
- **证据**: `quality/evidence/converge/P16/acceptance/AC-P36-001/`（`grep.txt`、`readback.md`）
- **覆盖上限**: 只证明正本在场且可读；不证明每个执行者真答，也不证明外部做法（SRE postmortem）被对照过
- **停止 / 恢复**: 若 `acceptance.md` 已被 P17 改过（`shasum` 与 `05-readiness.txt` 第 4 条不符），先重读再插；插入位置冲突时停在原节末，不改 P17 的节
- **完成**: 前置＝开工就绪表读数在场；完成条件＝正本一节六件齐、`grep -c` ≥1、`markdownlint` 0 error、陌生人原答在场

### 任务 2：把三问接到规划第 2／4 步，并给诊断技能一个触发点

为什么做：规划第 2 步是方向大纲落笔处、第 4 步是任务票成型处，两处都没有三问（`grep -c` 各 `0`）；
技能清单 `:178` 只在「真实测试RED/失败或性能回退」时读它，而它自己要求先有 red-capable 命令（`diagnosing-bugs:24`），规划早期通常没有——这就是包 `:704` 说的「没接线」。
不做的后果：三问只活在规范里，看到症状的人仍然直接跳到改法。
谁在什么时候用：`p36-planning-wirer`｜T001 之后｜正本节名与问句标签｜看到两段判据位与一行接线｜不改 `steps.json`。
交付什么：第 2 步 `:43` 之后一段「**三问判据位（诊断三问）**」（答哪三问；答不出第二问先读原调用与上下游原件、
不写改法、不切任务票；判法只读正本节名），**并在本步「进入下一步条件」加一句「方向大纲没有这三行，不得进第 3 步」**；
第 4 步 `:64` 之后一段「**三问落到任务票**」（每张任务票的验收要有一条能证伪②的检查：弄坏哪一处必红、看到什么算猜错；
**任务票还要原样带上②「症状从哪来」那一句，缺这一句即该票不成立、退回本步、不派包作者**；
段首一句写清「任务票＝本步的各任务独立交付／验收单元，不是第 7 步的逐任务卡」）；
第 7 步 `task-convergence` 的「进入下一步条件」加一句「逐任务卡沿用第 4 步的②原句与证伪检查，缺②的逐任务卡按未收敛记」
（只加这一句，不改第 7 步的八字段与三处同批要求）；
技能清单 `:178` 的 `diagnosing-bugs` 行理由加「第 2／4 步答②（症状从哪来）时读其 §2 复现缩小与 §3 竞争假设」，
「按需」这一档不变。
失败信号：把三问的判法正文抄进规划（第二份正本）；改「按需」为「必需」（会把每个任务都逼去读诊断全文）；
只加问句、不加两个出口条件（那样三行写完就没人再读，等于文档装饰）；
改步骤编号、`steps.json` 或 `## 步骤` 结构；把停点写成「视情况」。
不做什么：不动 `steps.json`、`check-stage-steps.mjs`、第 1／3／5–11 步；不删任何既有句子；不加门。
前置：T001（要用它定下的节名与问句标签）。
怎么做：先 `shasum` 核对本文件与基线一致（若被 P20 先改过，先重读，只在两处与技能清单行追加）；
在两处各插 2–3 行；技能清单那行只改理由列；最后跑 `grep -c`、`markdownlint`、`vitest run tests/contract/make-decision-flows.test.mjs` 留原件。
怎么验收：验收 2、验收 3。
证据：`quality/evidence/converge/P16/acceptance/AC-P36-002/`、`…/AC-P36-003/`。
下游（含何时停）：审查与执行者读这两段；`make-decision-flows` 基线是 `1 failed / 32 passed`（`05-readiness` 15.1），
**只有相对基线新增失败才停 T002**（按测试报的锚点回读该文件结构）；基线同名的红不停、也不当成自己改坏；不回退测试、不改测试。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-N2（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:478`、`:480`；`quality/evidence/breakdown/package-context-pack.md:704`、`:714`）；草案 FR-N2-002、FR-N2-003、FR-N2-010；AC-P36-002、AC-P36-003；spec FR：FR-P36-002；本卡验收 2、3
- **输入**: T001 的正本节名；`workflows/make-decision/flows/planning/SKILL.md`（195 行／`d2d17833…`）`:41-47`、`:58-67`、`:178`；`skills/diagnosing-bugs/SKILL.md:30`、`:36`
- **文件 / 符号**: `workflows/make-decision/flows/planning/SKILL.md`（只改这一个）；符号：`### 2. direction-outline` 下新增段标题、`### 4. outline-revision` 下新增段标题、第 7 步「进入下一步条件」新句、技能清单 `diagnosing-bugs` 行；不新增文件（N/A — 非代码文件）
- **动作**: `shasum` 核对基线 → 第 2 步 `:43` 后插判据位 → 第 4 步 `:64` 后插任务票要求 → 第 7 步 `进入下一步条件` 加「逐任务卡沿用」一句 → 技能清单 `:178` 改理由列 → 三条复核留原件
- **使用场景**: `p36-planning-wirer`｜T001 之后｜`specs/acceptance/acceptance.md` 的节名与 `workflows/make-decision/flows/planning/SKILL.md`｜看到两段与一行接线｜不改步骤结构
- **输出 / 失败**: 输出两段与一行；失败是抄判法正文、改「按需」档、或动 `steps.json`
- **边界 / 禁止改动**: 第 1／3／5／6／8–11 步、第 7 步的八字段与三处同批要求、`steps.json`、`check-stage-steps.mjs`、其它技能行、`## 步骤` 编号一律不动（第 7 步**只加**「逐任务卡沿用②与证伪检查」这一句）
- **依赖**: T001
- **测试层级 / 技能**: 纯文档＋结构测试复跑；主技能 `skills/material-writing/SKILL.md`；测面＝`grep -c`、`markdownlint`、`make-decision-flows` 结构测试
- **场景 / 夹具或服务**: 正常用例＝两处插入与一行改理由；反向用例＝把「按需」改成「必需」（必须能被结构测试或 review 判成越界）；清理＝无临时文件
- **RED/GREEN 门禁命令**: bash -c "grep -c '原本应该怎样' workflows/make-decision/flows/planning/SKILL.md"（必红反例：把问句换成「本来应该怎样」后回到 `0`／退 1）
- **预期退出码**: RED 1（输出 `0`，改动前）；GREEN 0（输出 ≥1）
- **RED 目标失败**: ORACLE-P36-STEP2 — 断言：改动前该命令输出 `0`（失败断言＝读到 ≥1）；若已 ≥1，停手重核是否有人先写
- **GREEN 判定器**: ORACLE-P36-STEP2、ORACLE-P36-STEP4 — 同一命令 ≥1；`grep -c '不得进第 3 步' workflows/make-decision/flows/planning/SKILL.md` ≥1；`grep -c '缺这一句即该票不成立'` ≥1；`grep -c '弄坏哪一处必红'` ≥1；`grep -c '第 2／4 步答②'` ≥1；`vitest run tests/contract/make-decision-flows.test.mjs` 的失败集合与基线相同（`1 failed / 32 passed`，失败名见 `05-readiness.txt` 15.1）；断言位置=`phases/P36-diagnostic-three-questions.md`（人读协议）＋`p36-ac2-judge`／`p36-ac3-judge`
- **证据**: `quality/evidence/converge/P16/acceptance/AC-P36-002/`（`grep.txt`、`readback.md`）、`…/AC-P36-003/`（坏票据判定原件）
- **覆盖上限**: 只证明判据位与接线在场、可被读；不证明每次规划都真按它答
- **停止 / 恢复**: `make-decision-flows` **新增失败**即停（基线 `1 failed / 32 passed`，同名红不停），按失败锚点回读；不改测试、不回退别人的步骤
- **完成**: 前置＝T001 完成；完成条件＝两段＋第 7 步沿用句在场、`grep -c` ≥1、三条新标签齐、`markdownlint` 0 error、结构测试不新增失败

### 任务 3：让卡面审查问出三问

为什么做：审查第 8 问落点只问「方案自己的隐藏假设」，答了不等于答了「故障原本态」（`display:479`）；
`unit-card.md` 是 decision-maker 与 phase-maker 两面共用的合同（`wh-review/SKILL.md:82-83` 两行；`:84` 把 task-maker 指到 `contracts/unit-section.md`，本卡不接，见未决 5），
改法第一次以卡的形式被审就在这面。不做的后果：三问在规划里写了，审查仍放行「可能是 X」。
谁在什么时候用：`p36-review-face-wirer`｜T001 之后｜正本节名与问句标签｜看到一条第 8 问第二落点与记法｜不加第 13 问。
交付什么：`skills/wh-review/contracts/unit-card.md` `:59` 之后加一条
「**第 8 问的第二个落点（改故障路径时／诊断三问）**」：卡里的改法针对一个坏现象时，必须答三问；
**本条自带可判形态**（审查者是包受限的、读不到仓库，所以不能只给正本指针）：每问各一句「算答过」——
①指到本该拒错的那份原件、那一步或那条断言；②写出第一个偏离点（谁传了什么、与原本差在哪）并给读到它的原件位置；
③写清改哪一处、观测什么、看到什么算猜错；再加三种必红反例（三个「✓」／用「测试转绿」代替③／「我排查过了」当①），
与两条记法（只有「可能是 X」一句按未答；第二问答不出却已写改法按 blocker、停该路径）；
三问都不适用时写一行理由、不按缺料记。条目末写「判据正本 `specs/acceptance/acceptance.md#改法成立前先答三问（诊断）`，本处是同一条的审查面可判形态」。
同批把 `:92` 的连续空行删掉（见下）。
失败信号：在「先看四条」加 `5. **` 及以后的编号条目；改「共用十二问」自称或 `review-materials.mjs`；把三问的判法正文整段抄进合同（第二份正本）；
把「不适用」写成缺料；删掉既有第 8／9 问落点。
不做什么：不改 `skills/wh-review/SKILL.md`、`scripts/**`、`contracts/spec-maker.md`、其它合同；不在卡面合同里开新问题域（不新增 `5. **` 及以后条目）。
前置：T001（要用它定下的节名）。
怎么做：先 `shasum` 核对 `unit-card.md` 与基线一致；读 `:49-62` 与 `wh-review/SKILL.md:154-181` 确认落点机制；
在 `:59` 后加一条；删 `:92` 多余空行；跑 `markdownlint`、`grep -cE '^[5-9]\. \*\*'`（必须 `0`）、
`vitest run tests/contract/review-materials-contract.test.mjs` 留原件（基线 `2 failed / 59 passed`，只看不新增失败）。
怎么验收：验收 4。
证据：`quality/evidence/converge/P16/acceptance/AC-P36-004/`。
下游（含何时停）：decision-maker 与 phase-maker 两种卡面的审查者读这一条；`review-materials-contract` 基线是 `2 failed / 59 passed`
（`05-readiness` 15.2），**只有新增失败才停 T003**（回读该测试断言）；基线同名的红不停，不改测试。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-N2（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:479`、`:480`）；`skills/wh-review/SKILL.md:178`；草案 FR-N2-004；AC-P36-004；spec 编号：FR-P36-003、FR-P36-004；AC-P36-005；本卡验收 4
- **输入**: T001 的正本节名；`skills/wh-review/contracts/unit-card.md`（125 行／`eeb4f515…`）`:49-62`、`:88-92`；`tests/contract/new-feature-material-integration.test.mjs:347-353`
- **文件 / 符号**: `skills/wh-review/contracts/unit-card.md`（只改这一个）；符号：第 8 问第二落点条目（新）、`:92` 多余空行（删）（N/A — 非代码文件）
- **动作**: `shasum` 核对 → `:59` 后加一条第二落点 → 删 `:92` 空行 → 四条复核（`markdownlint`、新增 `5. **` 及以后为 0、合同测试、`grep -c`）
- **使用场景**: `p36-review-face-wirer`｜T001 之后｜`specs/acceptance/acceptance.md` 的节名与 `skills/wh-review/contracts/unit-card.md`｜看到一条落点与记法｜不加第 13 问
- **输出 / 失败**: 输出一条落点；失败是加新问题域、改共享问句串、或抄判法正文
- **边界 / 禁止改动**: `skills/wh-review/SKILL.md`、`scripts/**`、`contracts/spec-maker.md`、其它合同、`tests/**` 不动
- **依赖**: T001
- **测试层级 / 技能**: 纯文档＋合同测试复跑；主技能 `skills/material-writing/SKILL.md`；测面＝`markdownlint`、`review-materials-contract`、`new-feature-material-integration` 的 `审查合同核对项`
- **场景 / 夹具或服务**: 正常用例＝加一条落点；反向用例＝写成 `5. **诊断三问**` 开头（必须被 `grep -cE '^[5-9]\. \*\*'` 与验收 4 判红）；清理＝无临时文件
- **RED/GREEN 门禁命令**: bash -c "grep -c '原本应该怎样' skills/wh-review/contracts/unit-card.md"（必红反例：把问句换成「本来是怎么样」后回到 `0`／退 1）
- **预期退出码**: RED 1（输出 `0`，改动前）；GREEN 0（输出 ≥1）
- **RED 目标失败**: ORACLE-P36-REVIEW — 断言：改动前该命令输出 `0`（失败断言＝读到 ≥1）；若已 ≥1，停手重核
- **GREEN 判定器**: ORACLE-P36-REVIEW — 同一命令 ≥1、`grep -cE '^[5-9]\. \*\*' skills/wh-review/contracts/unit-card.md` 为 `0`、`markdownlint` 0 error、`review-materials-contract`（基线 `2 failed / 59 passed`）与 `审查合同核对项`（基线 `2 passed / 18 skipped`）都不新增失败；断言位置=`phases/P36-diagnostic-three-questions.md`（人读协议）＋`p36-ac4-judge`
- **证据**: `quality/evidence/converge/P16/acceptance/AC-P36-004/`（两个卡的判定原件与 `grep.txt`）
- **覆盖上限**: 只证明卡面合同问得出三问与记法；不证明其它审查面（build-code、task-maker、spec-*）也问
- **停止 / 恢复**: 合同测试**新增失败**即停（基线 `2 failed / 59 passed`，同名红不停），回读断言；不为了过测试去改问句串或测试
- **完成**: 前置＝T001 完成；完成条件＝落点在场、`grep -c` ≥1、新增 `5. **` 及以后为 0、两组测试不新增失败、`markdownlint` 0 error

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡改的是规范与流程正文，所以「真实产物」是改完的三个 `.md` 字节与按它们真做一次的答案，不是代码 diff。

### 验收 1：AC-P36-001 三问正本可读、六件齐

- **怎么验**：`p36-ac1-judge`（未参与写卡与执行的独立子代理）在 T001 完成后，只读 `specs/acceptance/acceptance.md` 新增一节，
  答六问：① 三问各是什么？② 每问「算答过」要指到什么？③ 第二问答不出时先做什么、改不改故障路径、记成什么？
  ④ 三问答案写在哪里（哪个产物、哪一步）？⑤ 三种必红反例各是什么？⑥ 哪三处消费它？
- **测试数据从哪来**：`specs/acceptance/acceptance.md` 当前字节（`shasum -a 256` 记录）；`T007:154`（措辞对照，只读）。
- **怎样算通过**：六问全答；三问逐字与 `T007:154` 同义且不新造第四问；每问判据能落到具体对象（原件／那一步／断言）；
  停点写清「先读原调用与上下游原件、不改故障路径、记 `incomplete` 与谁补」；承载点写的是既有产物，不是新文件；
  三种反例齐；三处消费方齐。下游 `p36-fault-path-changer` 接受动作＝把三问抄进一份真实方向大纲草稿（见验收 2）。
- **证据是哪一份**：`quality/evidence/converge/P16/acceptance/AC-P36-001/`（原答 `readback.md` 逐字＋`grep.txt` 读数）。
- **谁判**：未参与实现的独立子代理 `p36-ac1-judge`。
- **什么条件停手**：任一问答不出，停 T001 补那一句；判者说「有假设就算答过」也停，正本没把①写清。
- 证明哪几条需求：N2；AC-P36-001。
- 真走一步：读者只读该节，说出「先答①原本应该怎样，再答②症状从哪来，答不出就停」。
- 回放钉 sha：回放与交付两批对 `specs/acceptance/acceptance.md` 各算 `shasum -a 256`，两批相等（T001 之后不再改该文件）。
- 下游角色：`p36-ac1-judge`｜与写卡者不同上下文｜接受动作＝在 `readback.md` 末签一行「我会先答三问再写改法」。
- 判据时点：T001 完成之后（该文件定稿），T002／T003 之前或并行。
- 现场来源：本阶段 T001 的新增节。

### 验收 2：AC-P36-002 规划第 2 步的判据位能被执行一次

- **怎么验**：`p36-stranger`（没读过本卡、没参与实现的新上下文）拿三样东西：正本节、
  `workflows/make-decision/flows/planning/SKILL.md` 第 2 步的最新字节、以及 `acceptance/AC-P36-002/symptoms.md`
  里的**两个真实症状原件**（A：`make-decision-flows` 的 `ORACLE-FLOW-STEPS … small route` 失败；
  B：`review-materials-contract` 的两条失败；两个都今天可复现，命令与原输出写在那个文件里）。
  陌生人任选其一，按正本三问答三行；**允许它只读打开卡内点名的仓库原件**（测试文件、被测文件、实现文件），
  但**不许**读本包证据目录、其它 Phase 卡与我的推演。**不预设答案键**：②写哪个偏离点由它自己找，
  只要给出能读到它的命令或原件位置。再由 `p36-ac2-judge`（与 `p36-stranger` 不同上下文）判这三行「答过／口号」。
- **测试数据从哪来**：正本节；`flows/planning/SKILL.md` 第 2 步；`acceptance/AC-P36-002/symptoms.md`（两个真实症状与
 原输出）；陌生人交出的 `three-lines.md` 与判词 `readback.md` 写在同一目录。
- **怎样算通过**：三行都在，且：①指到那个测试**期望的行为**在原件的哪一处（例如 A 的 `tests/contract/make-decision-flows.test.mjs:338` 那条
  `has(doc,/普通路线/, …)`，或 B 的失败用例名对应的断言）；②写出第一个偏离点并给一条能读到它的命令或原件位置
  （不要求与判者心里那个答案一致，但必须能核）；③写清「改哪一处、观测什么、看到什么算猜错」，
  且「猜错」的方向是**能推翻他自己那条猜测**的观测；
  三行与判词同存 `acceptance/AC-P36-002/`。
  **必须能核**：① 指到的原件要能在仓库里打开（判者按它给的 `路径:行` 打开核）；② 的命令要能真跑出它说的输出；
  ③ 的观测要能推翻它自己那条②（不是「再看一眼」）。任一条落不到可打开的原件或可跑命令，按「口号」记。
  判者要能回答「这三行若写错，错在哪一行」；答不出按未通过。
  必红例：三行写成三个「✓」、或第③问写成「测试转绿就说明猜对了」、或第②问只写「可能是缓存问题」——
  三种任一出现即判「口号」，不得因为问句字面在场而放过。
- **证据是哪一份**：`acceptance/AC-P36-002/three-lines.md`、`readback.md`（判词）。
- **谁判**：`p36-ac2-judge`（未参与实现、与陌生人不同上下文）。
- **什么条件停手**：陌生人写不出（判据位不可执行）停 T002 补；判者说「看起来对」但指不出错在哪也停，回 T002 补判错形态。
- 证明哪几条需求：N2；AC-P36-002。
- 真走一步：陌生人交出「先读哪一节、先跑哪条命令、停在哪一句（抄原文）」。
- 回放钉 sha：两批对 `flows/planning/SKILL.md` 算 sha，相等。
- 下游角色：`p36-ac2-judge`｜不同上下文｜接受动作＝在 `three-lines.md` 末签「答过／口号」与理由。
- 判据时点：T002 完成之后；可与验收 3、4 并行。
- 现场来源：本阶段 T002 的第 2 步判据位；正本节。

### 验收 3：AC-P36-003 缺证伪检查的任务票被判未收敛

- **怎么验**：`p36-ac3-judge`（未参与实现）拿 T002 改完的第 4 步字节，对两份任务票草稿判「收敛／未收敛」：
  甲票的验收只有「改完跑一次测试看看」；乙票的验收有「把 X 改回去，`Y` 必须红，红在 `Z` 断言」。
  期望：甲票判未收敛并说清缺哪一条；乙票判收敛。
- **测试数据从哪来**：`flows/planning/SKILL.md` 第 4 步；`acceptance/AC-P36-003/tickets.md`（两份草稿，由执行者按真实格式写）。
- **怎样算通过**：甲票被判未收敛且点出「缺能证伪②的检查」；乙票被判收敛；判者能指出第 4 步里哪一句支持他的判定
  （抄原文，而不是引用本卡）；判者的两条判定与 `acceptance/AC-P36-003/` 里的票据逐条对应，且 `grep -c '弄坏哪一处必红' workflows/make-decision/flows/planning/SKILL.md` ≥ `1`。
- **证据是哪一份**：`acceptance/AC-P36-003/`（`tickets.md` 两份票据与 `readback.md` 判词）。
- **谁判**：`p36-ac3-judge`。
- **什么条件停手**：判者把甲票判收敛，停 T002 补第 4 步的判据；乙票被判未收敛也停，说明判据过严。
- 证明哪几条需求：N2；AC-P36-003。
- 真走一步：判者只读第 4 步 + 两份票据，写出两句判定与依据行。
- 回放钉 sha：两批对 `flows/planning/SKILL.md` 算 sha，相等。
- 下游角色：`p36-ac3-judge`｜不同上下文｜接受动作＝在 `tickets.md` 末签两句判定。
- 判据时点：T002 完成之后；可与验收 2、4 并行。
- 现场来源：本阶段 T002 的第 4 步判据位。

### 验收 4：AC-P36-004 卡面审查问得出三问、判得掉假答案

- **怎么验**：`p36-ac4-judge`（未参与实现）只读 `skills/wh-review/contracts/unit-card.md` 的第 8 问两条落点，对两张卡判：
  甲卡写「怀疑是缓存问题，加个 TTL」；乙卡写「①原本应当由 `runtime/interface/run-command.mjs` 在失败时保留真实退出码（`tests/contract/narrow-tool-run-command.test.mjs` 有对应断言）；
  ②偏离点在调用方传了相对路径（`src/capture-settlement/domain/reuse-rule.mjs` 的入参处，读到的是路径拼装那一行）；
  ③把传参改成绝对路径再跑同一命令：**若症状仍复现，则②被证伪；若不再复现，则②得到支持**」。
  期望：甲卡按未答记（缺①与③），乙卡按答过记；甲卡若已写改法，按 blocker 记并停该路径；
  若判者把乙卡③的「仍复现＝支持猜测」判成正确，按未答记（那是把证伪方向读反）。
- **测试数据从哪来**：合同两条落点；`acceptance/AC-P36-004/cards.md`（两张卡草稿）。
- **怎样算通过**：两个判定都对；判者能指出合同里哪一句支持「未答」与「blocker」；`grep -cE '^[5-9]\. \*\*' skills/wh-review/contracts/unit-card.md` 为 `0`
  （「先看四条」只许 1.–4.，没开新问题域）；判者能说出「三问不适用时写一行理由」这一条，不把不适用记成缺料。
- **证据是哪一份**：`acceptance/AC-P36-004/`（`cards.md` 两张卡草稿与 `readback.md` 判词）。
- **谁判**：`p36-ac4-judge`。
- **什么条件停手**：甲卡被判过，停 T003 补记法；合同出现 `5. **` 及以后条目也停，按越界回退。
- 证明哪几条需求：N2；AC-P36-004。
- 真走一步：判者只读合同，对两张卡各写一行判定与依据。
- 回放钉 sha：两批对 `unit-card.md` 算 sha，相等。
- 下游角色：`p36-ac4-judge`｜不同上下文｜接受动作＝在 `cards.md` 末签两个判定。
- 判据时点：T003 完成之后；可与验收 2、3 并行。
- 现场来源：本阶段 T003 的落点条目。

### 验收 5：AC-P36-005 接线在、且没有第二套判法／没有新增字段

- **怎么验**：`p36-wire-judge`（未参与实现）自己跑五条命令并与三处字节比对：
  ① `grep -c '原本应该怎样'` 三个文件各 ≥1；② `grep -c '不得进第 3 步'` 与 `grep -c '缺这一句即该票不成立'` 在 `flows/planning/SKILL.md` 各 ≥1；
  ③ `grep -cE '^[5-9]\. \*\*' skills/wh-review/contracts/unit-card.md` ＝ `0`；④ `grep -c '诊断三问'` 三个文件各 ≥1
  （T001、T003 的交付都要求写这四个字，见任务卡）；⑤ `git status --short -- specs/acceptance/acceptance.md workflows/make-decision/flows/planning/SKILL.md skills/wh-review/contracts/unit-card.md` 只列这三个，
  且全仓 `git status --short` 相对基线快照只多这三个 「 M」（基线已有 「 M tools/cli/check-requirements-table.mjs」 与 `?? specs/clean-architecture-planning-verify-20261212/`，
  那是别人的活，不算本卡越界；证据目录在仓外，不参与 `git status`）；
  ⑥ `shasum -a 256 workflows/make-decision/flows/planning/steps.json` 与 `05-readiness.txt` 第 14 条相等。
  再读三处正文，判「有没有把判法正文抄成第二份」（规划两处只许有问句标签＋指回正本节名；
  卡面合同那一条许写可判形态，因为它要给包受限的审查者用，但必须写明正本出处）。
  **必红用例**：只在某文件的一句引文里抄上「原本应该怎样」、而该处没有判据位／停点／落点，六条命令仍应能分出这不是本卡要的落地——
  判者要按①—⑥逐条看位置，不接受「字面在就算」。
- **测试数据从哪来**：三个文件的交付字节；`git status --short -- <三个写入集文件>` 与基线的全仓 `git status --short` 快照；`05-readiness.txt`（基线 sha）。
- **怎样算通过**：六条命令读数全符；规划两处只有标签与指针，卡面合同带可判形态但写明正本出处；
  没有新增 checker／schema／字段／记录类型（写集内 `git status` 无新文件；写集外既有 「 M」／`??` 与基线快照相同，不新增）；`steps.json` 字节未变（与 `05-readiness.txt` 第 14 条比）。
- **证据是哪一份**：`acceptance/AC-P36-005/`（`commands.txt` 六条读数与 `readback.md`）。
- **谁判**：`p36-wire-judge`。
- **什么条件停手**：任一读数不符（尤其出现第二份判法或新文件），停对应任务回退；`steps.json` 被改也停。
- 证明哪几条需求：N2；AC-P36-005（反向：不越界、不造第二正本）。
- 真走一步：判者按五条命令逐条留读数，并指出三处各自的「指回哪一节」。
- 回放钉 sha：两批对三个文件算 sha，逐文件相等。
- 下游角色：`p36-wire-judge`｜不同上下文｜接受动作＝在 `commands.txt` 末签五个读数。
- 判据时点：T002、T003 都完成之后（全文件定稿）。
- 现场来源：本阶段三处改动。

## 怎么验证？

- **机器面一：在场**。`grep -c '原本应该怎样'` 三个文件各 ≥1（RED `0`／退 1 → GREEN ≥1／退 0）；
  `grep -c '诊断三问'` 三个文件各 ≥1；`grep -c '第 2／4 步答②' flows/planning/SKILL.md` ≥1；
  `grep -c '弄坏哪一处必红' flows/planning/SKILL.md` ≥1。
- **机器面二：不越界**。`grep -cE '^[5-9]\. \*\*' skills/wh-review/contracts/unit-card.md` ＝ `0`；
  `shasum -a 256 workflows/make-decision/flows/planning/steps.json` 与基线相等；
  `git status --short -- specs/acceptance/acceptance.md workflows/make-decision/flows/planning/SKILL.md skills/wh-review/contracts/unit-card.md` 只列这三个；
  全仓 `git status --short` 与基线（`05-readiness.txt` 第 16 条快照）比，只多这三行 「 M」。
- **机器面三：既有测试不新增失败**（基线见 `05-readiness.txt` 第 10／11 条与第 15 节）。
  `p5-review-order` 基线 `3 passed`；`new-feature-material-integration -t 审查合同核对项` 基线 `2 passed / 18 skipped`；
  `make-decision-flows` **基线就红**（`1 failed / 32 passed`，失败名 `ORACLE-FLOW-STEPS … small route`，
  原因是 `skills/spec-maker/SKILL.md` 剪枝后没有「普通路线」字样，owner＝该文件写主／P20）；
  `review-materials-contract` **基线就红**（`2 failed / 59 passed`，失败名 `UNIT-GLOBAL-BUDGET…`、`refuses one document split…`，
  owner＝`skills/wh-review/scripts/review-materials.mjs` 写主）。**本卡只要求改后失败集合与基线相同，不要求把这两条修绿**（本卡写集不含那两份文件）。
- **机器面四：格式**。`npx --no-install markdownlint-cli2` 三个文件 → `0 error(s)`（改动前有 1 个既有 MD012，归因见「改动前」）。
- **人读面一：正本可读**（验收 1）。
- **人读面二：能对一个真实症状写出三行，且假答案被判定**（验收 2、4）。
- **不用测试面**：不重跑全仓合同测试；不改 `diagnosing-bugs` 的合同测试（本卡不碰它）；
  不测 build-code 阶段面与 spec-* 面（本卡不接，见覆盖上限）。
- **风险与回退**：
  - 风险：三问变口号（三处只有标签、没有「原本态／证伪法」的具体对象）。影响：旧失败模式原样保留。
    缓解：正本的每问判据都要求具体对象；第 8 问落点把「只有可能是 X」写成未答；验收 2、4 各有一个必红反例。
  - 风险：两处出现第二份判法（规划或合同抄了正本正文）。影响：两处各看一半。缓解：三处只许问句标签＋节名；验收 5 专门判这一件。
  - 回退：删 `acceptance.md` 新增节、删规划两段与技能清单那一行的新增短语、删合同新增条目；
    恢复 `unit-card.md:92` 的空行（若需与该文件历史一致）。三处都可单独撤，最小可撤单元＝一段；
    无不可逆步骤（不改代码、不改测试、不改历史归档）。
  - 触发条件：`unit-card.md` 出现 `5. **` 及以后条目、`steps.json` 被改、三处措辞不一致、或某人把三问做成字段。
- **证明上限**：只证明三处判据位与问句在场、可读、可执行一次；不证明每个执行者真答三问；
  不证明「排障记录」这种对象存在；不证明外部做法（SRE postmortem）被对照过；不证明 build-code 与 spec-* 审查面已接。

## 下一消费者拿什么继续？

- **主会话**：拿正本一节作 `spec.md` Appendix A 的答案来源、拿本卡与 `03-converge.md` 并入索引与规格；
  动作＝按包顺序把 `acceptance.md` 与 P17 的节排序合并（本卡先定节名与位置）。
- **P17（整链口径）作者**：拿本节名与位置；动作＝只追加自己的节，不改本卡节；两节共用 `acceptance.md` 的版本行时由后写者统一。
- **R23／P7（回归网）作者**：若把 A35 单独成问，指回 `specs/acceptance/acceptance.md` 的 `## 改法成立前先答三问（诊断）`，
  不另写三问措辞。
- **P20（30 份技能剪枝）执行者**：剪 `workflows/make-decision/flows/planning/SKILL.md` 之前先跑本卡「机器面一」的四条 `grep -c`，
  落盘后再跑一次；任一归 `0` 即回写本卡那两段与技能清单那一行（本卡节段的原写者负责，不在 P20 写集里顺手改）。
- **后续改故障路径的作者**：拿正本节与规划两步；动作＝在方向大纲前三行答三问、把证伪检查写进任务票；
  残余／未闭环：build-code 与 spec-* 审查面未接（owner＝wh-review 合同 owner）。
- **未验证项**：三问是否真能降低「看到症状就修」的发生率（本卡无此证据面）；外部对照；执行者是否真答。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P36 诊断三问` 节的 `FR-P36-001…004＋兼容锚 FR-N2-001…004、FR-N2-010` 与 Appendix A（续）的 `AC-P36-001…005`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（与 `phases/index.md` 的 P36 行逐字同源）: `workflows/make-decision/flows/planning/`；`skills/wh-review/`；`specs/acceptance/acceptance.md`
  （本卡实际只改其中三个文件：`flows/planning/SKILL.md`、`contracts/unit-card.md`、`acceptance.md`；不新增文件）
- **依赖**: none
- **共享写主与串行（人读）**: 阶段内 T001→（T002、T003 并行）；与 P17 共享 `acceptance.md`、与 P2／P4／P5／P20 共享 `flows/planning/SKILL.md`；后写者重读前写者字节
- **消费者**: P35 / 主会话
- **下游（人读，更全）**: 主会话（并入 spec 与索引）、P17 作者、R23／P7 作者、后续改故障路径的作者与审查者；
  若索引那格想写成 `P17 / 主会话 / R23`，由主会话同批改（索引单写主），本卡不单方面改索引
- **gate_cmd**: bash -c "grep -c '原本应该怎样' specs/acceptance/acceptance.md"（必红反例：把正本里的问句改成同义句「本来应该是什么样」，同一命令回到 `0`／退 1；只在别处引文里抄问句不算过）
- **gate_cmd 的存在性前置（人读，不作完成门）**: 上面那条是第一锚点；另四条同法各 ≥1——
  `grep -c '不改该故障路径' specs/acceptance/acceptance.md`、
  `grep -c '不得进第 3 步' workflows/make-decision/flows/planning/SKILL.md`、
  `grep -c '缺这一句即该票不成立' workflows/make-decision/flows/planning/SKILL.md`、
  `grep -c '诊断三问' skills/wh-review/contracts/unit-card.md`。
  必红反例：把三问抄进一句引文而三处没有判据位／停点／落点，前四条里至少一条会掉到 `0`；单文件字面命中不算过，真判在验收 1–5
- **oracle**: ORACLE-P36-CANON（断言：正本六件齐，陌生人答得出三问与停点；断言位置＝本卡人读协议＋`p36-ac1-judge`）、
  ORACLE-P36-STEP2（断言：第 2 步出口有「不得进第 3 步」）、ORACLE-P36-STEP4（断言：任务票缺②不成立）、
  ORACLE-P36-REVIEW（断言：卡面第 8 问落点带可判形态）；四者都落在本卡的人读协议与判者（`p36-ac1-judge`／`p36-ac2-judge`／`p36-ac3-judge`／`p36-ac4-judge`），断言位置＝本卡人读协议＋`p36-ac1-judge`，底层可跑断言是
  `tests/contract/new-feature-material-integration.test.mjs`（ORACLE-PREP-003 的合同核对项）、
  `tests/contract/review-materials-contract.test.mjs`（ORACLE-P3-REVIEW-CONTRACT）、
  `tests/contract/make-decision-flows.test.mjs`（流程结构）、`tests/contract/p5-review-order.test.mjs`（审查顺序）
- **evidence_path**: planned: quality/evidence/converge/P16/acceptance/index.json
- **STOP**: 三处 `grep -c` 任一仍为 `0`、`unit-card.md` 出现 `5. **` 及以后条目、`steps.json` 字节与 `05-readiness.txt` 第 14 条不符、
  规划两处出现第二份判法正文、某人把三问做成字段、**P20 落盘后三处 `grep -c` 任一归 `0`**——任一出现即停对应任务，
  原始失败不删；P20 那一项由本卡节段的原写者回写，不在 P20 的写集里改
- **覆盖 AC**: AC-P36-001（验收 1）、AC-P36-002（验收 2）、AC-P36-003（验收 3）、AC-P36-004（验收 4）、AC-P36-005（验收 5）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 11 条有真实读数；
  完成条件＝验收 1–5 各有本次运行产生的原件与独立判词、三个文件 `markdownlint` 0 error、
  四条受影响测试的失败集合与基线相同（两条基线就红，见 `05-readiness.txt` 15.1／15.2；不新增失败即过）、
  `git status --short -- <三个写入集文件>` 只列这三个、全仓 `git status --short` 相对基线只多这三个 「 M」、三处 `grep -c` 各 ≥1、
  未决五项如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p36-canon-author` 写；T002 由 `p36-planning-wirer` 写；T003 由 `p36-review-face-wirer` 写；
  验收 1 派 `p36-ac1-judge`；验收 2 派 `p36-stranger`（写三行）与 `p36-ac2-judge`（判三行）；
  验收 3 派 `p36-ac3-judge`；验收 4 派 `p36-ac4-judge`；验收 5 派 `p36-wire-judge`。
- **哪一段与谁并行**：T001 必须先完成（定节名）；T002 与 T003 可并行（写集不重叠）；
  验收 1 在 T001 后即可做；验收 2、3、4 在对应任务完成后并行；验收 5 必须最后做（全文件定稿）。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 补充材料

- 推导与选项取舍：`quality/evidence/converge/P16/03-converge.md`。
- 意图门与澄清：`quality/evidence/converge/P16/01-intent-gate.md`、`04-clarify.md`。
- 开工就绪读数与既有红：`quality/evidence/converge/P16/05-readiness.txt`。
- 本卡不复制上述正文；审查与验收原件归 `quality/evidence/converge/P16/`。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P36-001**：pass（证据：`quality/evidence/build-code/P36/acceptance/AC-P36-001/verdict.md`）
- **AC-P36-002**：pass（证据：`quality/evidence/build-code/P36/acceptance/AC-P36-002/verdict.md`）
- **AC-P36-003**：pass（证据：`quality/evidence/build-code/P36/acceptance/AC-P36-003/verdict.md`）
- **AC-P36-004**：pass（证据：`quality/evidence/build-code/P36/acceptance/AC-P36-004/verdict.md`）
- **AC-P36-005**：pass（证据：`quality/evidence/build-code/P36/acceptance/AC-P36-005/verdict.md`）
