---
name: spec-plan
description: Supplement verified global implementation design in spec.md per the single spec standard, and author independent Phase files for post-cohort build-plan.
---

# Spec Plan

读者：build-plan 的工程设计与 Phase 作者；读完要能定位本文件的责任、写作动作、来源与失败边界。

## 全局设计与索引就绪后作者做什么？

本技能独立承担完整产物时，作者在交最终件前实际执行
`skills/wh-review/SKILL.md#author-review-dispatch`，以 `materials.unit=spec-plan`、`stage=build-plan` 选择本作者的单元。
外源 ≠ 起一个子代理：同族子代理只记 `same_source_degraded`，不算异源；外源必须走该节第 3 步登记的公共入口（判据只读该节，本技能不复述）。
合同为 `skills/wh-review/contracts/build-plan.md 的整体计划单元分支`；输入是完整 `{spec, phase_authorities, phase_index}` 对象；spec 是当前完整正文，Phase map 每路径为本次完整卡正文，index 为纯指针正文，另给所属意图、确认决定、原始来源及真实代码上下文。
作者先按共用步骤同批发出审查，再逐来源打开原件、修复并交六项摘要，
主会话只收件；不可用与未覆盖照实披露，字段齐备、自查或阶段审查均不替单元审。
本技能仅为所属单元提供写法／局部增量时，交原作者随同一对象审查，不递归新开周期。
本次实际产物及调用身份须与共用映射相符，不能改名 phase-maker 审完整规格或整套计划。

## Post-cohort authoring contract

写全局实现设计、Phase 或 index 前，先读取 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」十一条＋第 12–14 条（共 14 条）。
交件前再按同文件的「写完自检」十条逐条核，有一条不过就改，不交出去；本技能不复述十一条与第 12–14 条正文。
再读 `skills/spec-specify/SKILL.md` 的 Q01–Q13 唯一正文，然后执行以下写作动作。
消费者是计划作者与下游实施、独立验收读者；缺源如实 `unavailable`，不复制规范。

按 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」唯一标准，在同一 `spec.md` 原地补已核全局设计，
再写一个独立 Phase 增量文件，各指回全局目标；本文件不自带第二套设计判据，不再独立承诺另写一份全局设计。

Read the confirmed `decision-log.md`, current `spec.md`, and verified current code facts.
全局实现设计的内容与判据只在 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」一处；
本节不重列 code anchors、chosen solution、interfaces 等写法清单，也不另定义 spec 判据。
Extend its implementation design section in place; preserve its product narrative and acceptance criteria.

This skill is the sole Phase engineering author. Write one independent `phases/P<n>-<结果短名>.md` file per Phase using `templates/phase-template.md`. Choose an independently deliverable and verifiable outcome, not a module count; explain any split beyond the work packages in the global spec. Historical bare `P<n>.md` files remain read-only compatible input. A Phase contains only its implementation delta and a stable pointer to the global goal in `spec.md`, not a copy of the global design or another Phase.

A superseded full-text body does not stay in this file either; the superseded text is carried by git and the existing archives, not by rewriting the live file in place. This skill also renders the pure pointer index after authoring the independent Phases; use the index method below. No post-cohort `plan.md` or `tasks.md` writer exists; pre-cohort and archived files are read-only.

Each Phase owns a reader-facing outcome, an executable human-readable contract, removable reference material, exact write set, dependency, test design and oracle, coverage limit, STOP condition, done evidence, and rollback. Every Phase also carries the pre-dispatch readiness table from `templates/phase-template.md` (命令、期望、证据、机器或人判、负责人): the spec owns global conditions once, each Phase adds only its delta, machine rows are argv-only read-only commands with an expected exit, and human rows name the owner and stay unverified until evidenced. Missing rows, a removed read-only condition, an exit mismatch, or a stale material fingerprint must fail by name at the existing entry rather than be discovered after implementation starts.

Use the template's reader-question sections in their fixed order: 写完之前先回答：这是一个能独立验收的结果吗？, 这份文件怎么用？, 为什么现在做，依据是什么？, 这一 Phase 交出什么？, 这一 Phase 给谁用，什么时候用？, 开工就绪表, 每个文件由谁改，先做什么？, 每张任务卡怎么写？, 这一 Phase 怎么验收？, 下一消费者拿什么继续？, 验收 Phase 才能做的检查; 机器字段（校验器用，人可跳过） carries the literal field block, and 补充材料/完整作者材料示例 carry removable reference. Each section answers its reader question in prose before the necessary fields. The acceptance section keeps its original heading and moves after the task cards: its body is one real-usage replay per AC, not a stack of judgement rules. Per exact path, explain the change, sole writer, real consumer and dependency; distinguish writable, read-only, prohibited and pending-authority surfaces. At a shared-path boundary name earlier and later writers, the handed-back current state, the real dependency and conflict owner. Give an actual rollback or repair route that preserves unrelated work and original failures. The final Phase consumes prior originals and handles unresolved cases; it must not replace a local first acceptance with a later signature.

Within the task-card section, write an executable card for **every** Task using `templates/phase-template.md`. One Task is one user-perceivable delivery increment: consecutive steps of the same deliverable belong in one card's step sequence, not in separate cards. A one-line task list or Phase-level command is not a substitute for task inputs, exact code anchors/actions, outputs, paired RED/GREEN, failure oracle, evidence, and recovery. Keep actual execution status in task facts; authored cards describe intent, not invented completion.

Task IDs restart at `T001` inside every Phase: assign `T001`, `T002`, … in within-Phase execution order, and every Phase begins again at `T001`. A bare `Tnnn` dependency names a Task of the card's own Phase; a cross-Phase Task dependency must be written `Pn/Tnnn` and may name only an earlier Phase.

**任务内容与阶段内容的分工一句**：阶段卡写这一 Phase 独有的工作上下文，
一个任务里每一格写什么（独立结果、六字段、四行验收、前置供件）只在
`skills/spec-task/SKILL.md` 写一份，本技能与阶段模板都只指过去、不复制判据正文。
阶段卡里的 Task 卡仍按本文件的八块骨架与 `templates/phase-template.md` 写；
两者不是同一种卡：Task 卡描述这一件事的实施上下文，spec-task 描述一个任务正文的格子内容。

## 阶段卡八块骨架与分工线（唯一写法）

这一节是阶段写法正文的唯一归口：`skills/phase-maker/SKILL.md` 只留八步动作与指针，模板照本节排节序。
一条判据先回答「谁用、什么时候用」，再回答「怎么验」；答不出谁用的设计不进卡。

写卡前读 `skills/material-writing/SKILL.md` 的十一条＋第 12–14 条，交件前按「写完自检」十条逐条核过；有一条不过就改，不交出去。
本节与模板都只给这个指针，不复述十一条与第 12–14 条正文。

### 一、分工线：什么进卡，什么进 run-phase

原则一句：**同一个知识只写一处。每个 Phase 都做、做法一样的，写 run-phase；只有这件事才成立的，写阶段卡。**

卡 = 这一件事的工作上下文（只此一次，不可复用）。
run-phase = 怎么做任何一件事的执行方法（跨 Phase 复用，与内容无关）。

| 内容类 | 放哪 | 理由 |
| --- | --- | --- |
| 背景与目标、原始需求与意图、改动范围、使用场景、验收标准、下游消费者 | 卡 | 只有这件事才有这些 |
| 怎么开工、怎么先证目标失败、怎么最小实现、怎么检查测试环境、怎么选测试面、怎么派测试子代理、测试发现问题怎么回修与复测 | run-phase | 每个 Phase 一样 |
| 怎么派审查、findings 怎么处置、怎么复测 | run-phase | 每个 Phase 一样 |
| 证据文件的命名规则与字段格式、判者怎么保独立、什么算假绿 | run-phase **唯一一处** | 每个 Phase 一样；卡里不重复写文件名与字段 |
| 怎么向主会话回报、怎么收尾复盘、角色边界与独立性 | run-phase | 每个 Phase 一样 |

卡里出现下列句子即放错位置，应改成一句指针（指 run-phase 对应节）：「改完由同一测试者复测」「findings 按四态处置」「证据放 `quality/tests/` 带日期编号」。卡的证据节只写三件：这条 AC 要留哪一类证据、它证明哪几条需求、落点目录。

**「下游」是谁**：下游 = 实际接收并使用这份产物的下一个角色或子代理，**可以是同一个实施父代理派出的子代理**，也可是下一个 Phase 的执行者、独立判者或真实用户。唯一硬约束：**不能是写下这份产物的人**。接受记录必须有具体动作与产物路径（他拿它做了什么、产出落在哪），只写一句「已接受」不算。

### 二、八块骨架（顺序固定，每块只写它那一列）

| 模块 | 只写什么 | 不写什么 |
| --- | --- | --- |
| 1 背景与目标（`## 为什么现在做，依据是什么？`） | 谁的什么缺口、不做的后果、这件事成什么样 | 业界综述、方案比选全文 |
| 2 原始需求与意图（`## 本 Phase 服务哪些需求与意图？`） | 逐条原句（逐字）+ 意图翻译 + 使用场景 + 这条不承接时归谁 | 第二张意图总表、编号代替原句 |
| 3 改动范围（`## 这一 Phase 交出什么？`） | 精确路径与符号、NEW/MODIFY/DO NOT TOUCH、前后写主、依赖 | 目录级或通配写集、发布流程 |
| 4 使用场景（`## 这一 Phase 给谁用，什么时候用？`） | 谁、什么时候触发、手里有什么真实输入、看到什么变化、不做什么 | 读者名单、「未来的实现者」这类通称 |
| 5 依赖与下游消费者（`## 开始前读什么？`／`## 每个文件由谁改，先做什么？`／`## 下一消费者拿什么继续？`） | 开工要谁先交什么、做完谁接手、拿什么继续 | 第二份进度、任务级执行状态 |
| 6 任务卡（`## 每张任务卡怎么写？` 下的 `### Tnnn`） | 本 Phase 的可观察增量：动作、文件、输出与失败、边界、RED/GREEN | 把同一交付横切成实现、测试、文档假独立票 |
| 7 验收标准（`## 这一 Phase 怎么验收？`，**排在任务卡之后**） | 每条 = 一次真实使用回放（六件）+ 证据落点 + 证明哪几条需求 | 六件的操作说明、审查轮次、findings 处置 |
| 8 开工就绪表（`### 开工就绪表`，在本 Phase 交出什么之后） | 五列：命令、期望、证据、机器或人判、负责人 | 只列背景说明、不写可跑命令；缺表时 `stage-runtime.mjs` 直接抛 `ORACLE-PHASE-READINESS`，build-code 无法开工 |

开工就绪表两条判法，只在这里说一次并指回模板：
命令要**写进来之前真跑一次**，把退出码与首行输出记进证据；没跑过的不许写进表，四类命令（含 shell 元字符、本身就是红的、没有任何输出、不在白名单）按类具名报出。
纯文档类 Phase 没有可跑命令时写 `N/A — <理由>`，不留空也不编假命令。
表里每个数字都要带一条能重算的命令与成立**前提**（哪个 commit、哪份字节）；只写读数不写前提按不可复算算。
两条判法的正文与四类反例只写在 `skills/spec-plan/templates/phase-template.md` 的「开工就绪表」节，本节不复述第二份。

这张表是**写作顺序**，不是文件里的物理顺序：模型按 1→8 想清楚，落盘时节序按模板现状（开工就绪表跟「这一 Phase 交出什么？」放，验收节排任务卡之后）。两处不一致时以模板实际节序为准，本节不另立第二套顺序。

节名照 `skills/spec-plan/templates/phase-template.md` 的原文用，不另造同义标题。**两个读者读两个名字，两个都要保**：`spec-analyze` 的块 A 读二级节 `## 这一 Phase 怎么验收？`；`node tools/cli/check-phase-acceptance.mjs --phase=<卡>` 读三级节 `### 验收 <N>：…`（每条 AC 一个小节，标题必须逐字以 `### 验收 ` 开头）。只保二级节名而把每条 AC 写成普通段落，读器会读成 `0 rows` 并退非零。

验收节只换内容与位置——排在任务卡之后，主体是一次真实使用回放。机读部分仍是文件末 `## 机器字段（校验器用，人可跳过）`。

另外两条同形要求：`### 验收活动预算怎么算？` 这类含「验收」字样的三级标题会被读器当成一条 AC，所以预算与其它可选读数一律降成四级小节；三级标题只留给真 AC。

### 三、使用场景是字段，不是散文

使用场景是机器可判字段，不是一段话：散文没法被判「缺了哪一格」，也没法被下游读器取出来用。

**需求承接表**里它是固定一格：第 5 列 `使用场景`，列内容按固定四槽写，槽间用 `｜` 分隔：

```
谁（具名角色或唯一 id）｜什么时候触发（真实时刻）｜手里有什么真实输入（路径或原件）｜看到什么变化（可观察结果）
```

再补一格 `不做什么`（这条需求明确不覆盖的相邻事项，以及不做的交给谁），可以是第 5 列里第五个槽，也可以紧跟一行。

第 6 列 `由哪一步产生` 是事实列：这条需求的用户结果由哪一步或哪几步真产生。
效果型需求写一组步骤加一条读数；填「见实施阶段」、只写打不开的节名、或指到不产生该结果的步骤，按空指判不通过。
两条判法与列名只写一份，在 `skills/spec-plan/templates/phase-template.md` 的「本 Phase 服务哪些需求与意图？」节；本节只留这句指针。

**任务卡**里它也是字段：`- **使用场景**：<谁>｜<时点>｜<真实输入>｜<看到的变化>｜<不做什么>`，紧跟在 `- **动作**` 之后。字段值缺任一槽即判该卡缺使用场景，不按写了算。

四槽的判法：

1. **谁**用：具名角色或唯一 id（`p16-phase-runner`、`spec-plan 作者`）；「未来的实现者」「后续 agent」「下一位作者」这类通称直接判缺。
2. **什么时候触发**：一个真实时刻（开工前、收到退回件后、每包收尾时）；「需要的时候」判缺。
3. **他手里有什么**：真实输入（路径、上游原件、当前字节），**写成反引号里的路径或命令，且引号里要含 `/` 或 `.`**——只写裸路径、只写角色名或只写「相关材料」都判缺。这一条机器也判：`usageSlots` 要求四槽之外至少有一个形如路径或命令的反引号 token。
4. **看到什么变化**：他能观察到的结果（多出一个文件、一条命令的输出变了、下游直接拿去用了）；「效果更好」判缺。

允许正式写「没有外部使用者」，但必须同时写清「谁在什么情况下会读到它」：例如纯内部准备卡写 `没有外部使用者：本卡只产出构建脚本｜会读到它的人｜下一次构建失败时的排查者｜改动该脚本的下一位作者`。这一条合法，不判不合格；写成「暂无使用者」就不是这一条。

三条禁令，出现即不算写了使用场景：写成通称；一张卡写两个以上互不相干的使用时刻（该拆卡）；把使用场景写成散文段落或做成覆盖矩阵打分。

机器侧怎么读：`runtime/stage/stage-content-contracts.mjs` 的卡内必填字段表含 `使用场景`；新形状卡（带 `## 这一 Phase 给谁用，什么时候用？` 节的卡）缺字段或槽不足时 `errors.push`，`validatePostPhaseContract` 返回 `ok:false`、调用方非零退出——不是只进 `field_gaps`。判据只认四槽是否齐与是否通称，不认措辞好坏；措辞好坏由独立判者判。

### 四、验收 = 一次真实使用回放

一条验收只有一种形状：**开发完成后，由一个没参与实现的子代理，拿着改完的真实代码或真实产物，按使用场景实际用一遍（真实输入、真实命令、真实页面），拿到真实结果，并且这个结果被真实下游接受。**
验收通过 = 用起来了并被接受；不是判据写得齐，不是命令退 0，不是字段存在。

每条验收另写一行「**现场来源**」：本阶段第几步产生这个现场。
现场必须是本阶段真会产生的东西；指不到产生步骤的验收不算写完（N-053），降标准不解决现场不存在。

六件全部保留，一件不砍，只把每一件的问题从「记录怎么写」换成「真实使用怎么发生」：

| 件 | 优化后要回答 | 为什么不能砍 |
| --- | --- | --- |
| 怎么验 | 谁在什么时点真实用一次；他实际做了什么动作 | 没有这一件，「验」就退回成读文档 |
| 测试数据从哪来 | 真实输入从哪来：真实件路径、真实命令、真实页面 URL、真实消费者 | 没有真实输入，结果不可信 |
| 怎样算通过 | 什么真实结果算通过：可指认的输出、下游接受的动作 | 这一件是「意图兑现」的落点 |
| 证据是哪一份 | 结构化证据文件路径（按下一小节），不是目录、不是「已截图」 | 没有这一件，完成后无人能复查 |
| 谁判 | 独立子代理，未参与实现与写卡；判的是「这份证据能否证明这几条需求被实现」 | 判者与实现者同人，等于没判 |
| 什么条件停手 | 失败回谁修、修完复测哪一条、出现什么就停这条路径；并写清两条反假绿的停手线：命令退出 0 但输出为空即停、拿旧一轮证据顶这一轮即停 | 没有这一件，失败会被「下次再说」吞掉 |

写「人工检查」「确认无误」「符合预期」「表现正常」一律不合格：它们没有被指认的对象，也没有可复查的原件。

每条验收还要能抓住「根本没做」，三种写法出现即判不合格：**举不出一个具体例子**（说不出用哪份输入、哪个入口）；**举了例子仍判通过**（用的是别人做过的旧产物，或作者自己复述）；**把「做错了」当成「没做」**（做错是有读数、有行为，按读数判；没做是没有验收动作，两者不能互相顶替，也不能用「他做错了所以算没做」这种反向推理绕过证据要求）。
两条反假绿禁令，强度不降：① 命令退出 0 但没有任何输出、或输出是空文件，不算通过，记真实现象并停该条；② 拿旧一轮的证据顶这一轮，不算通过，每条证据要能对上本次运行的 commit 与时间。同源另两条一并保留：只判产物文件存在不判它是不是这次产生的、拿实现者自述当证据。

**纯文档/纯方法类 Phase 的出口**：没有可运行产物时，验收 = 把产物交给一个没参与写的人，**照着这份产物真做一次**（按新标准写一张卡、按新方法跑一次流程、按新技能执行一个单元），交出的产物由下游接受。禁止退回成「检查条款齐不齐」。文档类证据必须含 `consumer-run/`（他做出来的东西）；没有它不算证据。

### 四之二、多行验收怎么合成：两个人算出同一档位

同一份多行验收材料会被不止一个人算。合并规则不写死，两个人各自发明的规则都合理、
结论不同却都算对——所以合成只有这一种算法，写在标准里：

1. **按面取最新**：同一个验收面（同一份材料或同一个 `<AC-id>/<件名>`）有多行时取最新一行。
   **「同一面里部分行有 `recorded_at`、部分没有」的判法也归本句**（写在第 2 句下，但语义属本句；
   2026-12-04 第四个计算者指出：只读到本句的读者会漏掉它）——判法见第 2 句末的「混合时间戳」段。
   「最新」只按一种方式定：有 `recorded_at` 的按它 `升序取最后一行`；
   **没有任何 `recorded_at` 的行按文件顺序取最后一行（这条已删，见下）**；
   两行 `recorded_at` 完全相同（`并列`）时——档位相同就取该档，档位不同就记 `inconsistent`
   并具名这两行（档位词只有 `ACCEPTANCE_STATUS_RANK` 里那几个，不新造 `conflict` 一类同义词）。
   `不许「随便挑一条」`。
   **无时间戳的行怎么办：一律取 worst，不论整面是否全无时间戳**（2026-12-04 第二个计算者指出
   原文只把「部分有、部分没有」的混合面写进新条款，**整面都没有时间戳时两句给出不同答案**：
   实测 `fail`、`pass` 两行都无时间戳，按 worst 得 `fail`（两序相同）；按原「文件顺序取最后一行」
   升序得 `pass`、倒序得 `fail`——**换序照样翻结论**。所以射程改成「**凡有 `recorded_at` 缺失的面，`缺失的那些行之间取 worst**」，
   并删掉原「按文件内出现顺序取最后一行」。
   **注意不要读成「整面取 worst」**（2026-12-04 判者指出的措辞风险；**此处原本写死「会算错两组」，
   已被计算者证伪**——在 `mixedtimestamp-shared.json` 那份材料上误读会让六组全变 `fail`、错 **4** 组。
   所以这里**不写条数**：错几组取决于材料，写了就又是一个会过期的读数）：
   `worst` 只在**无时间戳的那些行之间**求，求完得到一个候选 B；
   然后仍是 **A（带时间的最后一行）与 B 之间取 B**，不是拿全面子集一起求 worst。
   反例：一面 `pass@01:00` + `fail`（无时间），按本条应得 `fail`（B=fail）；
   若误读成「整面取 worst」也是 `fail`，看不出差别；但一面 `pass@01:00` + `incomplete`（无时间）
   应得 `incomplete`，误读成整面 worst 会得 `fail`——**差在这里**。）
   **「缺失」的口径写死**（2026-12-04 第二个计算者指出原文没写）：**字段不存在、值为 `null`、
   或空串，一律算无时间戳**；不许把 `null` 当时间戳参与排序（那会让同一份材料因一个 `null`
   从 `fail` 变 `inconsistent`）。
2. **多面取 worst**：一条 AC 跨多个面时，取各面最新档位里最差的那个。档位高低先读
   `runtime/stage/stage-content-contracts.mjs` 的 `ACCEPTANCE_STATUS_RANK`，**同秩时再按本段末尾的固定取词序**
   （2026-12-04 第四个计算者指出：只写「只读 RANK」已不足以复现 `worst()`，同秩 `fail`／`missing`
   需要第二个依据）。本节不复写档位表，也不改它的语义。
   **同一面里部分行有 `recorded_at`、部分没有时（2026-12-04 第三处补，第二个计算者指出原文没写）**：
   **只要有任意一行带 `recorded_at`，就按时间排**；**完全没有时间戳的行不能与有时间的行比新旧**，
   它的位置**写死为「本面所有带时间的行之后」**——这是位置规则，**不是**「再取文件内更靠后的那一行」：
   先按时间取最后一行（记作 A）；无时间戳的行内部**不能按文件顺序定先后**——
   **改为在无时间戳的行之间取 worst**（用本节第 2 句的秩＋同秩取词序），记作 B；
   **A 与 B 都参与时，取 B**（因为位置定在「之后」）。
   **原写「按文件内出现顺序取最后一条无时间行」是错的，已改**（2026-12-04 第一个计算者实测：
   同一面两条无时间行档位不同时，正序得 `incomplete`、**物理倒序得 `fail`**——**结论随顺序翻转**，
   直接违反本节最后一句「顺序能改变结论就判未解决」。文件顺序本身可被反转，不能拿它当先后依据；
   取 worst 后两个顺序都得 `fail`，稳定）。
   **并列与混合同时命中时，取 B，且不再对 A 判并列**（2026-12-04 第四个计算者指出原文漏了这一处：
   同一面 `pass@01:00`、`fail@01:00`、`incomplete`（无时间）三行，按「取 B」得 `incomplete`，
   按「先取最后一行、两行并列判 `inconsistent`」得 `inconsistent`——两种读法不同。
   写死为：**存在无时间戳的行时取 B，此时不再对 A 判并列**，因为 B 才是最新的那一条）。
   **原写「在 A 与 B 之间取文件内更靠后的」是第二套算法，已删**（2026-12-04 判者指出并核实：
   两种读法实测会分叉——同一份材料 m2 按位置读法得 `fail`、按「文件更靠后」读法得 `pass`；
   而且「取文件更靠后」恒等于「取文件最后一行」，使下面那条禁令失去对象）。
   **不允许**「一行缺时间就整面退回文件顺序」——那会让该行的**排序位置**由「本面之后」变成「文件序里某处」。
   **注意措辞（2026-12-04 第四个计算者指出）**：不能把理由写成「不得改变结论」——
   实测给 `fail` 行补一个更早的时间戳（`00:30`），结果会从 `fail` 变 `pass`；
   **位置规则自己也会在补时间戳时换结论**，任何用时间的算法都做不到「补时间戳不换结论」。
   能要求的是：**补时间戳只改变排序位置，不允许改变「无时间戳行排在带时间戳行之后」这条规则本身**。
   **行为判据**：给同一面加一行无时间戳的行、其余不动，结论要么不变、要么只能按时点规则解释；解释不出即判实现错。
   **同秩怎么取（2026-12-04 补，堵一个换序就变结论的洞）**：`ACCEPTANCE_STATUS_RANK` 里
   **`fail` 与 `missing` 同为 7**。若用「遇到更大才替换」的写法，`worst([fail, missing])` 得 `fail`、
   `worst([missing, fail])` 得 `missing`——**同一组行倒序就换出两个不同档位**，直接违反本节最后一句
   「顺序能改变结论就判未解决」。所以：**同秩一律按固定优先序取，优先序写死为
   `fail` > `missing` > `unavailable` > `inconsistent` > `partial` > `inconclusive` > `incomplete`
   > `deferred` > `pass`**（同秩时取更靠前那个）；实现用「先按秩、秩相同按此序」比较，
   **不得依赖输入顺序**。
   **为什么 `fail` 排在 `missing` 前（判者裁定，2026-12-04 我原写 `missing` 在前后改）**：
   两者同秩 7，但 `fail` 是**已发生的失败**（事实），`missing` 是**缺件**（没判到）。
   把 `fail` 记成 `missing` 等于把「确定不过」换成「材料没到」，**下游会以为补材料还有机会**——
   这正是本节修规则 3 时说的「把已经发生的失败记轻」。
   **这是约定，不是从秩表推出的**，所以必须有行为门钉住：
   `tests/contract/stage-content-worst-tie.test.mjs`（**不在这里写条数**——条数会随补条款变化，本处原写「4 条」而 2026-12-04 后已 6 条，是被判者抓出来的过期读数。要核条数就现跑 `grep -c '^test(' 该文件`）。
   **钉规则字节时不要拿 sha256 当 git 对象名**（2026-12-04 第二个计算者撞到的坑）：
   `git cat-file -t <sha256>` 会报 `fatal: Not a valid object name`——git 的对象名是 40 位 sha1，
   不是 sha256。要证明「我读的就是提交里的字节」，用这三条等价检查：
   ① `git status --porcelain` 为空；② `git diff --quiet HEAD -- <该文件>` 退 0；
   ③ `git hash-object <该文件>` 与 `git rev-parse HEAD:<该文件>` 同值。三条都过即可，
   需要 sha256 时再对 `git show HEAD:<该文件>` 现算。
   行为判据：同一组行正序倒序各算一次，结果**必须逐字相同**。
3. **冲突记 inconsistent——但只在一处生效：同一面内部并列且档位不同**。
   **本句不再复写判据，直接指回第 1 句的并列子句**（2026-12-04 第四处补：第三个计算者指出
   「同一条规则存两份」——第 1 句已写同面并列记 `inconsistent`，本句又单列一遍，上次两份措辞走偏
   正是这么来的）。所以本句只保留「不许跨面用它降档」这一条新约束，并列怎么判一律看第 1 句。
   **跨面一律走第 2 句取 worst，不许用 `inconsistent` 替代**：一条 AC 跨两个面、一面 `fail` 一面 `pass` 时，
   结果是 `fail`，不是 `inconsistent`。

   **2026-12-04 修正（原第 3 句写「两个面…记 `inconsistent` 并具名这两面」，与第 2 句直接矛盾，且是降档）**：
   `ACCEPTANCE_STATUS_RANK` 里 `fail` 的秩是 7、`inconsistent` 是 5——把「一面 fail 一面 pass」记成
   `inconsistent`，等于**把已经发生的失败记轻了**。两个独立计算者各自算出这一点并指出原文量词不一致
   （第 1 句写「这两**行**」、原第 3 句写「这两**面**」），不是笔误，是两套语义。
   所以收窄为：`inconsistent` 作为**计算结果**只有一个来源＝同面并列；
   跨面时它只是 worst 比较里的一个档位（秩 5），**不得顶替更差的档位**。
   **行为判据**：AC 有 ≥2 面且每面最新都是单一档位时，结果**必须等于这些档位的 worst**——
   任何把 `fail` 记成 `inconsistent` 的实现，判错。

   **一句话堵歧义（2026-12-04 第二个计算者指出）**：跨面结果**可以**是 `inconsistent`——
   但只能因为**某个面自身的最新档位就是 `inconsistent`**（例如那个面内部并列），
   **不得因为「两个面档位不同」就把结果改写成 `inconsistent`**。
   这两种情形结果同词不同源，判者要能指出是哪一种。

同一组行正序、倒序各算一次，结论必须相同：`顺序能改变结论` 就说明「最新」没写死，
判未解决。

### 四之三、判据时点：一条 AC 什么时候判

每条 AC 另写一行 `- **判据时点**：<在哪个步骤、哪个门之后判>`。一条硬约束：
**这个时点不得晚于它喂养的那个门**——判得太晚，那个门就在空转。

时点成环在写卡时就发现，不是执行到那里才卡住：A 等 B、B 又等 A，写卡时并排就能看见。
**具名负例**：`验收 3` 的判据时点写「等 G1–G6 判过」，而 `G1` 的判据时点又写
「等验收 3 判过」——这两条谁都等不到对方，`环的两端` 是「验收 3」与「G1」。
写卡与审卡阶段就要点名这两条并记下拒绝位置；只说「顺序有点问题」不算发现。
**只发现卡内环**：跨 Phase 的环不在本节的可判范围，遇到时写明这一句，不假装检出。

### 五、证据：卡的证据节只写三件

卡里只写三件：**这条 AC 要留哪一类证据、它证明哪几条需求、落点目录**。文件名规则与字段格式只写在 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一处，卡里不重复。

卡里只写落点目录这一件，写到 AC 编号为止：`quality/evidence/<阶段>/<P编号>/acceptance/<AC-id>/`，需要区分类型时再补一层 `<件名>`（`doc-1`、`flow-2`）。目录末段带 AC 编号，不带日期、不带执行者名字。

**每条 AC 的每类证据一行，落在同一份索引** `quality/evidence/<阶段>/<P编号>/acceptance/index.json`——不是每条 AC 一个索引。索引行有哪些字段、每个子目录里必含哪些件、`use.json` 与 `verdict.md` 各写什么，只读 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一处；本节不复制第二份，也不给类型表。

**需求反查链**：索引行必须声明这条证据证明了哪几条原始需求与意图（`requirements`、`intent_refs`，取自卡的需求承接表）。反查用一次性只读查询完成，不新增检查器；查不出对应行的 AC 记断链，断链的 Phase 不算完成。链是四段：原始需求 → 意图 → AC → 证据目录，四段都能点开。

### 六、完成判据改成证据驱动

Phase 完成 = 下面五条同时成立：

1. 该 Phase 每条 AC 在 `acceptance/index.json` 有行；
2. 每行的 `evidence_dir` 有本条类型的必需件（按 run-phase 的类型表），且这些件由本次运行产生（`receipt.json` 的 commit 与时间对得上本次）；
3. 每行 `verdict` 为通过，且 `verdict.md` 的判者是未参与实现的独立子代理；
4. 需求反查无断链；
5. 没有 `planned`／`incomplete`／`unavailable` 未处置，或已写清 owner 与恢复条件。

同时保留一条人判，不许机械化：**这份证据能证明哪几条原始需求被实现了**——要具名回答，答不出按未完成。
明确禁止四种退化：文件存在即完成；目录非空即完成；`verdict.md` 由实现者自己写；把「没发生」写成「已完成」。

### 七、任务怎么切：按开发范围与验收范围，不按文件、不按步骤

**任务是最小开发与验收单位；Phase 是交付与审查单位。** 一个 Phase 里可以有很多任务，按任务逐个开发、逐个验收；不够切就再切任务，**不拆 Phase**。

**切分的唯一判据**：这个任务做完，能不能单独跑一次验收就判它成不成？能就切对了；不能就说明它不是一个独立增量，合并或重切。

- **按开发范围与验收范围切**：同一个交付里，改动范围成块、验收能单独跑的那一段，就是一个任务。
- **不按文件切**：同一个文件里两件互不相干的事是两个任务；不同文件里为同一件事服务的改动是一个任务。
- **不按步骤切**：一件事的开发、测试、证据是一个任务，不拆成「实现票」「测试票」「文档票」三张假独立卡。
- **每个任务自带来两样**：开发范围（改哪些文件/符号、改到什么程度）＋ 验收范围（本任务独立能验收的哪几条 AC、哪一次真实使用回放）。验收范围必须是 Phase 验收节的子集。
- **明令禁止的切法**：把多个互不相干的改造塞进一个任务（「标准正文＋模板＋机器点＋审查侧＋执行面＋删锁＋试写一起做」）。这是任务切太大，也是执行一拖几小时、验收迟迟不发生的主因。
- **拆任务不加轮次**：审查与终末验收仍按 Phase 一次；多出来的是每个任务自己的 RED、自己的可观察产物、自己那条回放。

**Phase 条数是交付与审查的粒度，不因为执行辛苦而增加。** 一个 Phase 拆成几个小 Phase，只说明 Phase 的工作范围定得太小或任务没切好——先查任务切分，再考虑 Phase 切分。

### 卡面四条可执行性质：指认可核、用在手边、单一权威、可判或可申报

**总纲**：一张卡要能被没参与过它的人直接执行。下面四条是「可执行」的四个侧面，不是穷举清单：拿到一个新问题，先问它落在哪一条下，按那一条判；四条都套不上，先查是不是内容缺失，不许临时加第五条细则。
四条判的是**已经写下来的东西能不能用**；该写而卡里根本没有的内容（少一节、少一条前置、少一个 owner）属于内容缺失，按该卡自己的内容齐备要求判，不硬塞进这四条。
归口示例：「两个互相矛盾的判据」落第 3 条与第 4 条；「读者不知道先做哪一步」若顺序写在别处落第 2 条；「字段要求写了但没有判断标准」落第 4 条。

这一节只给判据；正反例、四件写法与四问表在 `skills/spec-plan/templates/phase-template.md` 的「写卡四条可执行性质」与「交付前自检」，本技能不复述模板正文。

1. **指认可核**：卡里任何指向外部事实的话——路径、行号、节名、命令、行数、计数、「现在没有」——读者都能当场打开验证。
   要读到落点原文，只核文件或目录存在不算核过；写清按材料根还是任务根读，换根打不开就补根名。
   计数、行数与摘要写当次实读值，并写清读的是哪一次；读者复跑对不上，按没核过算。
   现在核不了的，必须标成缺口并写清四件：现在是什么状态｜谁补｜补不上时停在哪｜谁能授权例外；缺一件即不合格，四件分散两处让读者自己拼也按缺件算。
   判过＝每条指向当场能打开且读到的是同一处、计数复跑对得上，或未来落点四件齐全且在同一处。
   判不过＝打不开、缺根名让读者找不到、用「某节之后」这类方位词代替落点、数字复跑对不上，或把未来落点写成现在可用。
   治的是这一类：卡说得像事实，读者无法确认它是不是事实。

2. **用在手边**：读者执行某一步要用的东西——名单、判据、数据位置、前置条件——就在那一处，不用跨节拼装、不用反推。
   标题与导航摘要可以只写数字；正文第一次落到交、写、核的动作时，名字必须就地列全，项数等于数字。
   判过＝读者不离开这一处就能数出与数字等量的名字，并知道每个名字指什么。
   判不过＝只写数字不列名、名字要读者去别的节或别的行反推、项数与数字不符，或判据只给一句「见某节」。
   治的是这一类：信息在卡里有，但读者得先跳三节才能用。

3. **单一权威**：同一事实只在一处完整陈述，别处只给指针；同一主张第三次起合并或删除。
   只换措辞、改成问句、拆成两段写也算同一主张。
   与 `skills/material-writing/SKILL.md` 第 6 条「一段只讲一件事」同向，不另立标准。
   判过＝第三处起只剩「见某节」这类指针或已删。
   判不过＝第三处仍是完整句，或同一份名单在两处都写全。
   治的是这一类：同一件事写了好几遍，读者不知道哪份算数。

4. **可判或可申报**：完成条件要么可执行——写清谁判、怎么判、证据放哪；要么明确写出「实施者只能报改动已落、验收未执行」，并在同一处写清谁判、怎么判、证据放哪。
   只能语义判的，写清判者身份、观察协议与证据落点，不写成「符合预期」。
   判过＝照完成条件能直接判过不过，或能诚实申报到「哪一面未执行、owner 是谁、恢复条件是什么」。
   判不过＝只写「符合预期」「做完即可」「测试会过」，或既不可执行又没有未执行申报。
   治的是这一类：读者不知道该做到什么程度算完，或者被迫自己发明完成标准。

**四条为什么互不重叠**：一个落点当场能打开、却要读者跳三节才用得上，过第 1 条、不过第 2 条。
同一份名单在两处都列全，过第 2 条、不过第 3 条。
同一个打不开的落点写了两遍，分别记在第 1 条与第 3 条下，不合并成一处。
第 4 条只管「什么算完」，前三条只管事实与信息。

**改短一份材料时另核三条（条件指针）**：写卡与改卡都按 `skills/material-writing/SKILL.md`
第 12–14 条核「精炼没丢信息、没牺牲可读性」。
只有材料比上一版短时才触发；字节降了而第 12–14 条不过，按没改好算，退回重改。本节不复述那三条正文。

## 设计必须逐条有源（唯一判据）

本节是设计有源与删除测试的唯一判据，来自用户 2026-11-29 指令「发现的所有问题和设计的所有方案必须以原始需求和意图为核心」。
三份文件同文，任何一处改动必须三处同批改，不一致按缺陷处理；其它材料与本判据不一致时以本节为准，差异记缺口交原 owner。本节随卡保留，不放进可选节。

### 一、每条设计必须有源

方案里的每个机制、字段、gate、脚本、模板节，都必须能指到一条原始需求或意图：写需求编号（`R-…`、`包N-行M`）或意图行位（`decision-log.md#pN-行M`）。
指不到的记 `无源增量`；`无源增量` 不设计。已经写下的删掉，不改成「预留」或「以后可能用得上」。
宪法条与产品原则是约束，不是源：只有宪法条支撑、指不到需求编号的设计仍记 `无源增量`。

### 二、删除测试（必答问句）

对每个准备保留的机制、字段、gate、脚本、模板节，逐条回答：

> 把它删掉，哪条原始需求会受损？

- 答得出带需求编号的具体损失：保留，并把编号写进这条设计。
- 答不出：删。不用「更稳」「更清楚」「以后可能需要」「业界都这么做」回答——这些不是损失。
- 只说明工具更好跑、检查器更省事、结构更整齐：按答不出处理。

### 三、派发前先做内部调研

出方案、派发执行者之前，先调研并交出三件：

- **已有什么**：仓内现有技能、脚本、gate、模板里能承接这件事的等价能力，给 `路径:行位`。
- **缺什么**：对原始需求的差距，逐条给需求编号。
- **为什么不能复用**：对「已有什么」逐项说明为什么不够用；够用就直接复用，不新增。

三件缺一件即 `调研不足`，不许派发。
调研对象是原始需求与意图，以及 `specs/Principles/` 和 `CONSTITUTION.md` 的相关条，不是业界做法。
新增 gate、字段或脚本前，逐条对照 `CONSTITUTION.md` 的 F5（gate 谨慎添加）、F8（简单优先）、F10（自动化按真实收益）、F11（控制面受限），每条写一句结论。

### 四、明令禁止的形态

- 为跑通工具而增设的字段：派发预算数字、回执引用、环境变量开关。
- 为了让检查器能读到而新增的 schema、bridge、中间件。
- 与任何原始需求都对不上的「质量基础设施」。
- 同义的第二套判据：两处各写一套同一件事。

前三条禁的是本文档工具链给自己增设的控制面：不论动机怎么写、写不写得出编号，都不新增；需求确需该能力时，用第一节的既有能力复用（见第三节）承接，不新造形态。
产品交付给用户的环境变量开关不属于本类，它要写产品需求编号并过第二节删除测试。

### 五、本 Phase 的无源增量自查

本 Phase 的每个产出物逐行填下表；指不到需求编号的产出物不进写集，已经写下的删掉，由写这张卡的人删。`无源增量` 与 `漏源` 是否成立由写卡人自填、独立审查者复核，不新增检查器。

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| <产出物> | <R-… 或 decision-log.md#pN-行M> | <带编号的具体损失；答不出写「答不出」> | 保留／删 |

「答不出」的产出物必须删；删后仍缺的，回原需求 owner 补需求，不自己造一项设计顶上。

反向同样必答：本 Phase 承接的每条原始需求逐条对回上表，对不上任何产出物的记 `漏源`，补产出物，或在「本 Phase 服务哪些需求与意图？」写「不承接：归 Px 或理由」。`漏源` 没写去向的，本 Phase 不算完成。

既有节与本节冲突时，按本节判据记 `无源增量` 或 `漏源` 缺口，写 owner 与恢复条件，交原 owner 处理；本节不改写既有节，缺口未清前该既有节不得作为新设计的依据。

## Task graph 与 tracer bullet

Task 卡描述 task graph：每张卡在现有依赖字段明确写 `blocked_by` 的含义——哪些较早 Phase/Task 必须完成后才能开始；无阻塞写明「无，可立即开始」。阻塞边必须对应真实输入或交付依赖，不因编号相邻就制造依赖。frontier 是阻塞已满足的 Task；共享写集仍串行，不新增机器字段或调度器。

- **tracer bullet**：一张卡切穿本交付实际涉及的 schema / API / UI / tests，形成窄但完整、可独立演示或验证的用户可见增量。不存在的层说明不适用，方法文档也沿真实输入→产物→消费者切片。每个增量先固定一个真实入口与正反结果，完成实现、核验和下游读回再开始下一增量；只交某层而无消费者闭环不能冒完整纵切。规模以新独立上下文能完成为准，不按层横切；同一交付的连续步骤不拆成假独立票。
- **prefactor**：真实代码事实证明某准备改动能让实施更简单时，先交付这项准备；给明确输出、消费者与阻塞边，不为未来假设加基础设施。
- **expand–contract**：结构改动前先用真实旧行为的特征测试或等价对照钉住行为契约，类型检查与 lint 不算 pin；该对照沿当前 oracle 与冻结测试，不另立第二判据。机械宽重构无法逐纵切独立落绿时，先并存新旧形态，再按 blast radius 分批迁真实调用者；各迁移依赖 expand，最后 contract 依赖全部迁移，仅零当前调用后删除。若连批次也不能各自落绿，写清同一 integration 分支及最终整合验证的实际范围，不能把中间态说成全绿；保现 Phase/Task 形态，不建 tracker 或第二工件根。

在既有计划确认展示 Task 标题、blocked_by、用户可见结果、粒度与真实接缝；已接受的计划不重复询问。每候选 seam 一行说明能抓到什么、漏掉什么；先复用现有最高行为接缝，按当前已接受材料核对真实接缝确认与测试范围；确认记录只作来源线索，不是独立测试许可，记录不可得时如实披露缺口并继续范围明确的安全测试。只有接缝、接口形状或产品选择确实未定时，才交现 owner 确认，不自答。期望值来自独立真相源，禁从实施重算期望；执行一条纵切 test → 最小实现 → 下一条，horizontal slicing 不替行为循环。refactor 属于 review 阶段，不属于 red–green 循环。

## Design and boundary

接口与 NEW/MODIFY/DO NOT TOUCH 的写法只按 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」一处，
本文件不另立判据。

Choose reuse, then narrow extension, then new mechanism with stated consumer, owner, test, and removal condition. 被保护接口与失败语义的已核实读结果按同一标准记录，本文件只核它存在、不重定写法。 Unknown facts stay `unknown` with owner and next action. 全局 NEW/MODIFY/DO NOT TOUCH 边界按同一标准写在 `spec.md` 的全局设计里，本文件不复述该写法；2026-11-25 用户裁决取消写集校验，阶段可改范围以实际需要为准，不再强制落在该边界内。 Phase boundaries must follow independently deliverable and verifiable units, not physical file ownership or technical layers; the write set declares the result of that decomposition. Order producers before consumers. Parallel work within one batch still needs independent inputs; 可能冲突的阶段不要并行，由计划作者在卡里用文字点名，不靠写集判定。 Name the earlier writer, later writer and dependency basis at each shared-path Phase boundary; the earlier writer hands back the verified current state, or records unknown with the reason when it cannot be read, without blocking work. Declare individual paths, not directory-wide or glob write sets.

Apply both halves of the granularity rules in `templates/phase-template.md`: when to split and when to merge. The template owns those predicates; explain each candidate boundary with its delivery, verifier and real consumer, then declare the write set and ordered writers.

When authoring each Phase's scope and write set, run the same self-check with `skills/simplicity-guard/SKILL.md`'s core questions — has this layer earned its place, and can an existing capability carry it — record any shrink, retire, or reuse decision in that Phase's existing 非目标 line, and let the existing `plan-eng-review` reading report the deletion-class count (count only; no quota).

凡写入 DO NOT TOUCH、或依赖「外部尚未改动」的受保护文件，计划里必须留下核实那一刻的实读结果：文件路径、读到的字段/签名/版本项**逐字清单**、读取所用的命令或工具、日期。字段个数、必填项、版本项这类断言只能来自实读，不能来自记忆、推断或上游摘要——上游摘要是线索，不是证据。引用外部来源时写清版本与回原文的直达链接；版本/签名取不到写 `unverified` 与具体缺口，不以摘要代实读。实读结果与已有断言不一致时，先改断言再继续；本轮无法实读就写 `unknown`，并写明 owner 与下次核实动作。计划里出现「恰含 N 个字段」「签名未变」「只依赖既有接口」这类句子而没有实读记录时，按未核实处理。

Trace every current source requirement, FR, and AC to a Phase, Task, and objective oracle. Read the original requirement as well as the decision: a compact decision summary is not proof that every requested behavior reached the plan. Check both directions: every in-scope source has implementation and a failure oracle, and every task has an authorized source. A mere ID occurrence is not coverage. Resolve an omitted source before calling the plan executable. A direction-changing gap returns to `make-decision`; a product-detail gap returns to the owning `spec-specify`/`spec-clarify` step. Continue unaffected planning and same-task repair.

## Test design and quality

Author a real target test that fails before implementation, freeze it, then make the same assertion GREEN and keep both facts.

For each applicable behavior change, build-plan authors a real executable test before implementation, runs its scoped `gate_cmd`, and preserves actual RED evidence. RED is valid only when the named target assertion fails, not setup/environment/configuration; a planned command or unrelated nonzero is not RED. Freeze that test and any scoring logic in DO NOT TOUCH. A later test change needs an explicit change request, reason, previous evidence, and independent review; build-code changes implementation to make the same test/oracle GREEN without silently relaxing assertions.

Every behavior Task records project-declared testing surfaces, a reason for testing or excluding each surface, one executable Phase command for every tested surface and covered AC, a main concrete testing skill, scenario/input, fixture or service, expected exit, oracle, test path, actual RED ref or honest unavailable, GREEN evidence path, coverage limit, and STOP. Surfaces may be multiple; routing tiers are only a technical forecast, not the project's surface list. A browser-visible surface without browser end-to-end testing needs a named reason.

按原 AC 的每个适用条件安排验收：在既有验收正文与 Task 的 Inputs / Scenario 中写清结果对象、真实 producer/consumer、具体输入及其提供者、执行 owner 和取得结果的时点。技术接线可在当前任务通过真实入口或具名受控反例核；自然语言质量由独立读者消费完整实际材料；真实用户效果仍需要其实际旅程和输入。同一个 AC 的技术子条件与整体效果分别给证据，全部适用条件满足才判该 AC 通过；来源送达、工具读取或结构检查不额外要求证明 provider 理解，也不能代替真实效果。验收判据不写比例、计数或零值；只能靠数数或比例判的不是验收。不设通过阈值、不写读数为零。

每条验收先算成本、资源与范围三笔账；写不出谁做、多久、靠什么、怎么观察的验收不进 Phase 文件，细则见 `workflows/build-plan/SKILL.md` 的「设计每个 Phase 的验收」。

三笔账拆成三层，每层点名读者与用途，点不出才算未记录：逐 AC 的活动估算（串行相加、并行最大、共享准备、重试预留）由计划作者与独立测试组织者用来排测试顺序与并行组；`phase_budget` 的 `soft_min`／`hard_min` 是 `parsePhaseBudget` 与 `evaluateStageCost` 的运行时分支读数（under／between／over），由阶段收口人对照分支读，缺项落 `unrecorded`、收口判没留痕，到值不删验收、不按命令数硬杀合法工作；`execution_budget` 保持可选人读，由长任务执行者与独立测试组织者按 `window_minutes`、`command_cap`、`wait_cap` 写执行策略，不写成必填对象或硬停止线，合法留空不算缺层、也不等于没留痕。`variance_threshold` 只解析透传，不作新分支判据。数值本身是计划或观察，账本三列实测另取，不互相替代；缺 `acceptance_cost_total` 或合法 `phase_budget` 时的读回分支与点名写法只写在 `skills/spec-plan/templates/phase-template.md` 的「验收活动预算怎么算？」一处，本节不复制第二份。
验收的形状、六件与证据落点只读本文「阶段卡八块骨架与分工线（唯一写法）」第四、五节；本节不复述第二份同义规则。

计划确认前逐条展示本次无法闭环的具体条件、输入提供者与执行时点，同时保留当前能完成的技术和独立人读验收。未知落在缺输入的条件，不因部分真实效果要等后续任务而整批推迟。以下末 Phase 规则保原适用范围：可执行或混合交付除消费上游原件，还要执行必要未闭环 case；只读聚合只报告读回，不称端到端执行。纯文档/纯方法工作流沿下文 G-2 的具名豁免与风险、客观替代；不把此义务扩成所有任务一律实跑，不新增字段、状态或推进门。

G-2 for pure documentation or exploratory work permits N/A only with a concrete reason, risk, objective alternative (prefer a falsifiable check), and acceptance disclosure; do not manufacture a failure. For an executable artifact, plan exactly one final acceptance Phase covering all task ACs, using the existing acceptance section in `templates/phase-template.md`. Its inputs are earlier Phase originals; it consumes them once and executes only necessary unresolved cases. A pure-document task may exempt this final acceptance Phase only by declaring the exemption and a named reason in an actual Phase’s existing contract or testing-strategy section, with a pointer to the risk and falsifiable alternative in the global testing design; mixed or executable-artifact tasks remain outside this exemption. This is an output obligation, not a runtime gate; missing or incomplete facts do not freeze same-task repair.

计划里每一条红测都必须同时写下归因：目标行为失败 / 夹具或环境失败 / 本来就通过；只写命令与期望退出码不算写完。

Cross-check the original requirement, decision, `spec.md`, every `phases/P<n>.md`, and generated `phases/index.md` for omissions, contradictions, cycles, duplicated bodies, boundary widening, and two-way traceability. Perform an execution dry-run on each Task card: can an implementer using only current spec, index, and that Phase identify the first symbol to inspect, the first edit, target RED, GREEN, negative case, and recovery without inventing a product choice? Repair any no. Independent findings review and final `spec-analyze` are quality facts, not work permits. Preserve partial and unavailable facts honestly; repair valid findings in this task.

核模板改造效果的完整作者消费时，由未参与实现的作者取得调用者提供的真实受控需求、来源与运行原件，直接使用 spec 模板的读者问题节（「这是什么，给谁用？」到「有什么风险和未决？」，含「实现设计（全局权威）」原词）、Phase 模板的读者问题节（「写完之前先回答：这是一个能独立验收的结果吗？」到「每张任务卡怎么写？」，含「机器字段（校验器用，人可跳过）」原词）和 index 模板创作完整产物；涉及的状态、验收对象、材料导航、逐文件责任、共享写主/并行、风险/回滚与未决均实际填写，确实不适用则给来源与理由。试写保留独立作者身份、每份唯一原件和逻辑材料引用映射，再交现 reader；读者按当前 AC 回答首改、输入、判定和失败恢复，工程师执行其中一条有实际断言且无生产副作用的命令。既有四块示例只测 reader 兼容，替换其路径/符号不能证明新版完整结构被消费。
四设计小节的内容与判据只按 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」；
本段只核模板对该标准的消费效果，不另铺内容合同。原输入已经满足目标时记本来通过，不回退原件造 RED；目标值错误、类型错误与导入失败分开记录。此处落实原 Task 的消费义务，不新增阶段、运行入口或审查轮。

作者收口实际消费既有无状态 `validatePostPhaseContract({spec,index,phases})` 与 `checkSkillConsistency(root)`：前者按原 `{ok,errors,facts}` 返回机械合同缺项，后者只沿现 `reports` 报告可判缺例/占位、不可判散文保持 unknown；缺验收例先定位真实 Task 与原文，不用编号或模板在场冒完整。缺例用占位明示时应在现报告可见，整段语义缺失而工具不能判时由独立读者报告该缺口；不新增校验器、状态或持久报告对象，不改变任何原退出语义，也不把 reports 升为许可。开头仍让读者能定位交付结果与真实依赖。

Return the actual spec/Phase paths and the design/verification limits. Read current required materials directly; missing input is unavailable with impact and next action, not empty content. No packet hash, snapshot or actual independent review receipt is a prerequisite.

## Scratch lifetime and original-evidence boundary

This boundary applies to temporary work commands: commands or probes that create regenerable temporary paths during a Task (fixtures, one-off probes, validation runs). The shipped executable form is Node; non-Node commands must use an existing equivalent owner, or be run under the Node owner with completion awaited; when neither is possible, stop that temporary work path instead of running it unowned. Every such Task classifies each path before creating it and delivers creation, consumption and reaping as one increment. This is an author obligation; it adds no runtime gate, cleanup owner or second mechanism.

Classify first, then create:

- regenerable scratch: created through `createTrackedTempDir` from `runtime/interface/temp-dir.mjs`; disposable because the same recorded input rebuilds it;
- delivery package: bytes shipped to a real consumer; written outside scratch and never reaped by scratch cleanup;
- original evidence: captured command output, failures and task-library records; written outside scratch from before the work starts and never reaped with scratch;
- provider packet with its own TTL: retained by the provider owner; this method neither deletes nor extends that TTL.

The prefix is derived from the certified task identity and purpose — `task.json`'s task_id plus a purpose slug — never a generic `wh-` or an old `/tmp`. Record the canonical root and exact prefix in the live capture record (`cwd` and `argv` on the receipt plus the captured real path in `output_ref`), and pass only those values to later `cleanupStaleTempDirs` calls. This section is the single authority for that record location; the template points here instead of restating it.

The same Node process creates, consumes and reaps scratch; `templates/phase-template.md` carries the executable example (marker `scratch-lifecycle-example`). Run it with `node --input-type=module -e` from the worktree root so its relative import resolves; when it is saved as a file under `tests/` or the task root, rewrite the import to the module's absolute URL. Start it through the existing capture producer (`task.captureCommand`, or `captureCommand` from `runtime/interface/run-command.mjs` for a record directory) before creation, and read stdout/stderr and the exit code back from disk. Do not print the path and let a later shell command consume it: a post-exit consumer cannot protect the capture or reap after failure. `dispose()` runs in `finally`, so a failing target assertion still reaps only regenerable work and keeps its own failure signal. Await the application-owned drain or provider settle before `dispose()`, so a cancellation never deletes scratch a running drain still uses. Report a cleanup or `dispose()` failure separately and never let it replace the business failure; when the work succeeded, that cleanup failure is a real failure, not a silent pass. Preserve a business nonzero `process.exitCode` when cleanup fails: report the cleanup failure separately instead of replacing that code.

SIGINT/SIGTERM keep the process signal and exit semantics; the existing owner defers cleanup until an application-owned drain ends. SIGKILL cannot be trapped: a later run may only call `cleanupStaleTempDirs` with this task's recorded exact prefix, and reaps only a directory whose marker owner, prefix, UID, dev/ino identity, age and dead-PID probe all match. A live PID, EPERM/unknown PID, symbolic link, replaced inode or mismatched marker stays retained. Never sweep another task, a generic `wh-` prefix or an unknown directory. Do not create a second cleanup mechanism, control plane or lock ledger; `runtime/interface/temp-dir.mjs` stays the only lifetime owner.

## 纯指针索引（Pure pointer index）

独立 Phase 写完后，读取当前 decision-log、spec 与每个实际具名 `phases/P<n>-<结果短名>.md` 的契约头，渲染 `phases/index.md`。模板使用一次预置的条件指针：`templates/index-template.md` 已实际存在且已登记在本技能 `skill-bundle.json` 时使用该附件；附件不满足条件时如实报告具体缺口。所需附件不可读时报告 unavailable、具名 owner 与下一动作，不凭未来路径捏模板。

每个连续有序的 Phase 恰一行；保 `## Execution Index` 与现行 `阶段` / `权威引用` 列，引用形如 `P1` → `phases/P1-配置错误定位.md`，指向实际文件；旧裸 P 路径只作兼容读入。每行的 stable authority path、semantic anchor、Phase dependency 与真实 downstream consumer 从契约头取；写入集列保留已有权威路径声明，不从卡头或局部 Task 列表反推整集，也不在重生成时覆盖写集列。它是可再生导航，不承载人读正文、命令、oracle、证据路径、Task 程序、执行状态或完成权威；这些留原 owner。

新同仓卡不再重复整份路径清单：Phase 契约的「写入集」字段只写 `phases/index.md#execution-index` 指针与同源 `sha256=<64 位小写十六进制>` 摘要，指向该任务/Phase 的有效索引行；解析时按原字段词位识别，摘要按第 185 行字节序规则重算。重生成导航时只更新导航字段并保留已有权威路径列（写入集列），不得覆盖写集列本身，也不得从卡头或局部 Task 列表反推整集；生成只发生一次，之后只回核指针可解析、摘要匹配与依赖无环。指针错、摘要不符或索引列破损时具名失败且不留可用写集，不拿旧卡、空集或整仓临时充当，交原索引作者修同一对象；合法 `none` 只读段仍解析为可区分的只读空集。

完成时核 index 与独立 Phase 一一对应、连续顺序、依赖可解析无环、各写集与其头一致，并返回行数和缺权威清单。可执行产物的末行指向「Test design and quality」所定唯一全 AC 验收 Phase；缺失时如实说明，纯文档按该节具名豁免。索引只引用实际 Phase，不承载验收正文，不把此义务写入校验器。缺失或歧义报 unavailable 与原 Phase owner，保现历史 pre/tasks 只读；不生成 fallback 正文或双写 tasks.md。

### 切完即排一次拓扑序：真环合并，写集冲突只串行

索引渲染完**当场**只拿「依赖」列排一次拓扑序，排得出才算切对。**排不出即判切错**，并分清两种，不许合成一种处置：

- **依赖环**：`A` 的依赖列含 `B`、`B` 的依赖列含 `A`，即两张卡互相要对方的产出。这是**真双向产出依赖**，判切错，**合并那两张 Phase 卡**并写合并理由；不硬排、不靠「看起来分了先后」。
- **写集冲突**：两张卡依赖方向明确，只是**写同一个文件**（同路径或同路径不同字段）。**这不是环**，不许合并；按依赖顺序**串行写**，后写者开工前重读前写者当前字节——与 `skills/task-breakdown/SKILL.md#breakdown-package` 的「包边界不按文件清单判」同一条。

判据只有一条：拓扑序**只读「依赖」列**。「写入集」列只用于算可并行组（见 `templates/index-template.md` 的「可并行组」必填行），不参与拓扑序判定——写集相交不制造环，只制造先后。把写集冲突判成环，会把本可独立交付的 Phase 强行合并；把真环当「先写哪个文件」了事，环会留到执行期才卡住。
机器侧读法：`runtime/stage/stage-content-contracts.mjs` 的 `validatePostPhaseContract` 对依赖列成环的材料返回 `ok:false`，错误以 `PHASE_DEPENDENCY_CYCLE` 开头并点名那几张卡「必须合并」；单向依赖加共写同一路径仍返回 `ok:true`。

### 可并行组：四条确定性算法

切完卡要把「哪几路能一起做」写成索引导航段的一行（模板与本索引各一份），算法只读 `Execution Index` 的两列，**不新增字段、不建第二份排期账本**——它是静态排期结构，不是运行时决策：回答「按依赖与写集能分成几路」，不回答「现在哪几路能开工」。

1. **候选集**＝只按「依赖」列算出的静态拓扑层，**不引入完成状态**（索引里没有完成状态，算不出来也不该算）。
2. **冲突判定**＝两 Phase 的「写入集」列有交集即冲突：同一路径、或同一路径的不同字段都算冲突。
3. **分组**＝同一拓扑层内两两判写入集是否相交，不相交即可同跑，求**最大可同跑集合**，**不取连通分量**（连通分量会把本可并行的卡强绑成串行）；并列最优时取「Phase 号序列字典序最小」的那一个；相交的按依赖顺序与 Phase 号给出明确先后。
4. **排序**＝组按组内最小 Phase 号升序，组内按 Phase 号升序。

**判据**：同一份索引用同一算法跑两次、或两人各跑一次，输出**逐字节相同**；不同即判算法没写死。

**反例（证明不是连通分量）**：无依赖时 `P1` 写 `a`、`P2` 写 `a,b`、`P3` 写 `b`。
连通分量做法（错）会把 `P1–P2–P3` 连成一片、三者同组串行；正确结果是 `P1` 与 `P3` 写集不相交、**可同跑**，`P2` 与两者都相交、**排在 P1、P3 之后**。
唯一期望输出：`{可同跑:[P1,P3], 之后:[P2]}`——任何实现把它算成「三者同组串行」即判算法错。

**一处越界**：冲突图只用于排期，**不判包界**。包的边界不按改哪些文件判，见 `skills/task-breakdown/SKILL.md#breakdown-package`；两包改同一批文件不构成拆开理由。

写完材料，按 `skills/material-writing/SKILL.md` 的「写完自检」逐条核；核不过就改，不交出去。

## Writing rules

Each Phase card carries only its own increment and points to shared definitions and the global design by anchor. 这是写作指引，不是质量门。

1. Each Task card writes only its own increment; reference shared definitions and global design by anchor.
2. For agent-document writing, read the sole 「技能写作规范（WR001）」 section in `skills/spec-specify/SKILL.md` when present. Until that section is available, retain the current writing rules and supplied sources. Write the conclusion, then evidence, then exceptions and risks; use one topic per paragraph and name actions directly.
3. Preserve conditions, quantifiers, negations and failure meaning; concise writing never replaces a full executable Task card.
4. Use original evidence paths instead of copying output; keep actual execution facts in task facts.
5. Treat literal lists as exceptions only for DO NOT TOUCH or dependencies on external files that are still unchanged, as required by the verified boundary paragraph above; keep locked wording and machine-read headings/labels unchanged.

## 补充材料

The shared specification and authoring examples are the current `spec.md` and the existing phase template; use only verified source anchors.

## 固定来源与本地偏离

来源权威：[catalog](../catalog.yaml#skills.spec-plan)；本便携小卡非权威；单技能副本缺catalog时向来源维护者取登记。
来源线索：Spec Kit plan、Superpowers writing-plans、Matt to-tickets/tdd/codebase-design与writing-for-agents。采用tracer bullet、依赖分类、纵切与可测试窄接口；逐源章节回catalog。

本地保全独立 Phase、全局递增 Task、单 spec 设计、冻结 RED/GREEN、逐字边界实读与全部失败/覆盖/回退条件；只吸收方法，不采用外部 tracker、ready-for-agent 标签、.scratch 票文件或宿主 setup/Skill 硬依赖。索引原职责由本技能承接，旧调用与附件按各自 owner 迁完再删。迭代时核上述固定子文件的更新与更优候选，记录源差和本地偏离后决定采用，不自动追 HEAD。输入是实际项目材料和允许写目标，缺宿主能力返回 unavailable，不绑定本任务路径/账号。

## 同仓方法依赖

`skills/material-writing/SKILL.md` 是本方法唯一写作标准来源。
`skills/simplicity-guard/SKILL.md`、`skills/spec-specify/SKILL.md` 按上文实际条件读取。
搬运时需同时提供或由调用者提供可读原件。
