---
name: spec-plan
description: Supplement verified global implementation design in spec.md per the single spec standard, and author independent Phase files for make-decision normal and small routes.
---

# Spec Plan

读者：make-decision 普通与小改动路线的工程设计与 Phase 作者（spec-maker 包作者与受托共享稿编写者）。目标是写出一张下一阶段能直接开工的独立 Phase 卡，读完能定位首改、命令、验收与失败恢复。
本技能只承担两件：在 `spec.md` 原地补已核全局实现设计；按一处标准写独立 Phase 卡并渲染纯指针索引。
输入是已确认的 `decision-log.md`、当前 `spec.md` 与已核代码事实；缺源写 `unavailable` 与影响、owner 与下一动作，不复制规范、不留空内容、不拿上游摘要冒实读。

## 明确不做

- 不写 post-cohort `plan.md` 或 `tasks.md`；历史裸 `P<n>.md` 只作只读兼容输入。
- 不改产品叙述、验收标准与决策方向；要改回原 owner。
- 不自签审查、不拿一路冒两路、不替用户决定、不写实施代码。
- 不为跑通工具新增字段、schema、bridge，或同一件事的第二套判据。

## 角色：作者、独立审查者

**你现在是普通或小改动路线的 Phase 作者（spec-maker）。** 主会话按 make-decision 派发本次要写的 Phase 与允许写目标；你只写这一个 Phase 的卡与它的索引行草案，不自派第二个写者。审查由未参与写作的独立执行者做，字段齐备与作者自查都不替单元审。

现役 make-decision 的规格与 Phase 审查由包作者以 `materials.unit=spec-maker`、`stage=make-decision`、`review_track=detail` 一次派发，合同为 `skills/wh-review/contracts/phase.md` 的 spec-maker 单元分支；历史 `unit=spec-plan` 与 `stage=build-plan` 已随 build-plan 退役，只读原件在 `skills/legacy/2026-12-14-original/`。
外源 ≠ 起一个子代理：同族子代理只记 `same_source_degraded`，不算异源；外源必须走该节第 3 步登记的公共入口（判据只读该节，不复述）。
作者同批发出审查，再逐来源打开原件、修复并交六项摘要，主会话只收件；不可用与未覆盖照实披露。仅为所属单元提供写法或局部增量时，交原作者随同一对象审查，不递归新开周期；产物与调用身份须与共用映射相符。

## 作者怎样走完 8 步

每步按「做／产物／完成信号」走，做完按「收口」。触发件只在点名它的那一步读，其余步不读。

### 1. 核输入与真实代码

- **做**：读 `decision-log.md` 的需求与决定、当前 `spec.md`，逐条记来源；用一条真实命令核现状（当前红的测试、真实现场的输出），不拿注释或摘要当现状。
- **产物**：来源与现状清单，缺口带 owner 与恢复条件。
- **完成信号**：每条需求与决定能指到原文位置；现状读数有命令、退出码与首行输出。

### 2. 补全局实现设计

- **做**：按 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」补四个设计小节；保留产品叙述与验收标准，不另写第二份全局设计。
- **产物**：`spec.md` 的实现设计节（原地）。
- **完成信号**：代码锚点、接口与失败语义、需求到阶段追踪、全局验证策略四节齐，每条设计能回源；指不到的记 `无源增量` 不设计。

### 3. 定独立 Phase 与任务切分

- **做**：按可独立交付并验收的结果定 Phase；Phase 内按开发范围与验收范围切 Task，唯一判据是「做完能单独跑一次验收」；拆分判据只在模板「写完之前先回答」与「怎么拆 Phase？」两节。
- **产物**：`phases/P<n>-<结果短名>.md` 骨架与本次写集（逐文件路径）。
- **完成信号**：一个 Phase 一个可独立验收结果；每个 Task 自带开发范围与验收范围；写集逐文件、不含目录或通配。

### 4. 写卡身与使用场景

- **做**：写卡前读 `templates/phase-template.md` 的读者问题节与字段表，按「阶段卡八块骨架与分工线（唯一写法）」第二节的八块顺序写卡身；需求承接表逐条原句（逐字）；使用场景按第三节四槽写。
- **产物**：卡身正文（不含任务卡字段与机器块）。
- **完成信号**：八块齐；`## 这一 Phase 怎么验收？` 与三级节 `### 验收 <N>：` 两个读者节名逐字保留；四槽与「不做什么」齐；下游具名且不是写卡人。

### 5. 写任务卡与开工就绪表

- **做**：每个 Task 一张完整卡，编号在本 Phase 内从 `T001` 起，字段按模板字段表；就绪表五列按写法节第二节的两条判法，命令先真跑。
- **产物**：任务卡（含 `- **使用场景**` 字段）与 `### 开工就绪表`。
- **完成信号**：每卡 19 个字段首行非空、四槽齐；就绪表命令都有本次退出码与前提；四类反例按类具名报出。

### 6. 写验收与证据

- **做**：每条 AC 起一个 `### 验收 <N>：<AC 编号与可观察结果>` 小节，六件与三条专属行按写法节第四节；证据只写三件。
- **产物**：验收节、需求反查链、证据索引行草案。
- **完成信号**：每条 AC 六件与反查键齐；两条反假绿硬线在场；证据目录以 AC 编号结尾、不带日期与人名。

### 7. 渲染索引与拓扑序

- **做**：按「纯指针索引（Pure pointer index）」渲染并当场排一次拓扑序；真环合并那两张卡，写集冲突只串行；重生成时保留已有写集列。
- **产物**：`phases/index.md`。
- **完成信号**：每个连续 Phase 恰一行、依赖可解析无环、写集与卡头一致，并回报行数与缺权威清单。

### 8. 自核、交审查、回传

- **做**：按 `skills/material-writing/SKILL.md` 的「写完自检」逐条核；按「角色」节同批发出审查；逐来源打开原件修复；交六项摘要。
- **产物**：Phase 卡、索引、审查原件、六项摘要。
- **完成信号**：自检逐条过；两路原件齐或不可用有原件；摘要含任务、结论与状态、已做与未做、原件、失败与限制、下一消费者动作。

## 收口：一步做完往哪走，交回什么

每步按完成信号自核；交付前按 `skills/material-writing/SKILL.md` 做写完自检。失败保留草稿、原始错误与卡住原句，从原步恢复，只重做输入变化影响的部分。索引坏行、保存失败、审查不可用与拆并边界的恢复分支见 `references/steps.md`。

交回固定三段：① 产物路径与写集差异（卡、索引行、证据落点），未做与未验项单列；② 审查原件路径、结论与覆盖缺口，不可用记 `unavailable` 与恢复条件；③ 下一消费者动作：谁拿这张卡、从哪一步继续。

## 判据位：只在触发时读

同一事实只在一处完整陈述；每行是一个触发条件，不成立就不读，触发时读不到就报缺口、owner 与恢复条件。

| 触发条件 | 读哪里 |
| --- | --- |
| 写机制、字段、gate、脚本或模板节；切任务、排先后、定第一条纵切；定写集与接口边界 | 本文「设计必须逐条有源（唯一判据）」「Task graph 与 tracer bullet」「设计边界与新增机制」 |
| 写目标测试、定测试面、G-2 豁免；任务里要建临时路径 | 本文「Test design and quality」「Scratch lifetime and original-evidence boundary」 |
| 写完后渲染索引 | 本文「纯指针索引（Pure pointer index）」 |
| 收到作者 brief，或复核卡面原句、合并规则来历 | `references/authoring-contract.md`、`references/card-executable-properties.md`、`references/merge-rule-history.md` |
| 第 7、8 步失败或边界不清；核来源权威、搬运或比较外部候选 | `references/steps.md`、`references/source-and-deviations.md`（搬运时同时提供可读原件） |

<a id="post-cohort-authoring-contract"></a>

## 阶段卡八块骨架与分工线（唯一写法）

这一节是阶段写法正文的唯一归口，模板照本节排节序。一条判据先回答「谁用、什么时候用」，再回答「怎么验」；答不出谁用的设计不进卡。

### 一、分工线：什么进卡，什么进 run-phase

**同一个知识只写一处。每个 Phase 都做、做法一样的，写 run-phase；只有这件事才成立的，写阶段卡。** 卡 = 这一件事的工作上下文（只此一次，不可复用）；run-phase = 怎么做任何一件事的执行方法（跨 Phase 复用，与内容无关）。

| 内容类 | 放哪 |
| --- | --- |
| 背景与目标、原始需求与意图、改动范围、使用场景、验收标准、下游消费者 | 卡：只有这件事才有这些 |
| 开工、先证目标失败、最小实现、选测试面、派测试与审查子代理、处置 findings 与复测、向主会话回报、收尾复盘、角色边界与独立性 | run-phase：每个 Phase 一样 |
| 证据文件的命名规则与字段格式、判者怎么保独立、什么算假绿 | run-phase **唯一一处**；卡里不重复写文件名与字段 |

卡里出现下列句子即放错位置，应改成一句指针（指 run-phase 对应节）：「改完由同一测试者复测」「findings 按四态处置」「证据放 `quality/tests/` 带日期编号」。卡的证据节只写三件：这条 AC 要留哪一类证据、它证明哪几条需求、落点目录。

**「下游」是谁**：下游 = 实际接收并使用这份产物的下一个角色或子代理——实施父代理派出的子代理、下一个 Phase 的执行者、独立判者或真实用户都算。唯一硬约束：**不能是写下这份产物的人**。接受记录必须有具体动作与产物路径（他拿它做了什么、产出落在哪），只写一句「已接受」不算。

### 二、八块骨架与两个读者

写作顺序 1→8，每块只写它那一列：

1. 背景与目标（`## 为什么现在做，依据是什么？`）：谁的什么缺口、不做的后果、这件事成什么样；不写业界综述与方案比选全文。
2. 原始需求与意图（`## 本 Phase 服务哪些需求与意图？`）：逐条原句（逐字）＋意图翻译＋使用场景＋这条不承接时归谁；不用编号代替原句。
3. 改动范围（`## 这一 Phase 交出什么？`）：精确路径与符号、NEW/MODIFY/DO NOT TOUCH、前后写主、依赖；不写目录级或通配写集。
4. 使用场景（`## 这一 Phase 给谁用，什么时候用？`）：谁、什么时候触发、手里有什么真实输入、看到什么变化、不做什么；「未来的实现者」这类通称不算。
5. 依赖与下游（`## 开始前读什么？`／`## 每个文件由谁改，先做什么？`／`## 下一消费者拿什么继续？`）：开工要谁先交什么、做完谁接手、拿什么继续。
6. 任务卡（`## 每张任务卡怎么写？` 下的 `### Tnnn`）：可观察增量：动作、文件、输出与失败、边界、RED/GREEN；不把同一交付横切成实现、测试、文档的假独立票。
7. 验收标准（`## 这一 Phase 怎么验收？`，**排在任务卡之后**）：每条＝一次真实使用回放（六件）＋证据落点＋证明哪几条需求。
8. 开工就绪表（`### 开工就绪表`，跟在「这一 Phase 交出什么？」之后）：五列：命令、期望、证据、机器或人判、负责人；缺表时 `stage-runtime.mjs` 直接抛 `ORACLE-PHASE-READINESS`，build-code 无法开工。

这是**写作顺序**，不是文件里的物理顺序；两处不一致时以 `templates/phase-template.md` 的实际节序为准，节名照模板原文用，不另造同义标题。

**两个读者读两个名字，两个都要保**：`spec-analyze` 的块 A 读二级节 `## 这一 Phase 怎么验收？`；`node tools/cli/check-phase-acceptance.mjs --phase=<卡>` 读三级节 `### 验收 <N>：…`（每条 AC 一个小节，标题必须逐字以 `### 验收 ` 开头）。只保二级节名而把每条 AC 写成普通段落，读器会读成 `0 rows` 并退非零。含「验收」字样的可选三级标题（如 `### 验收活动预算怎么算？`）会被当成一条 AC，一律降成四级小节。

就绪表两条判法：命令要**写进来之前真跑一次**，把退出码与首行输出记进证据；没跑过的不许写进表，四类命令（含 shell 元字符、本身就是红的、没有任何输出、不在白名单）按类具名报出。纯文档类 Phase 没有可跑命令时写 `N/A — <理由>`，不留空也不编假命令。表里每个数字都要带一条能重算的命令与成立**前提**（哪个 commit、哪份字节）；只写读数不写前提按不可复算算。判法与四类反例的正文只在模板「开工就绪表」节。

### 三、使用场景是字段，不是散文

需求承接表第 5 列 `使用场景` 按固定四槽写，槽间用 `｜` 分隔，再补第五槽 `不做什么`（这条需求明确不覆盖的相邻事项，以及不做的交给谁）：

`谁（具名角色或唯一 id）｜什么时候触发（真实时刻）｜手里有什么真实输入（路径或原件）｜看到什么变化（可观察结果）｜不做什么`

任务卡里它也是字段：`- **使用场景**：<谁>｜<时点>｜<真实输入>｜<看到的变化>｜<不做什么>`，紧跟在 `- **动作**` 之后。四槽判法：**谁**用＝具名角色或唯一 id（`p16-phase-runner`、`spec-plan 作者`），「未来的实现者」「后续 agent」这类通称判缺；**什么时候触发**＝一个真实时刻（开工前、收到退回件后、每包收尾时），「需要的时候」判缺；**他手里有什么**＝反引号里的路径或命令，且含 `/` 或 `.`，只写裸路径或角色名判缺；**看到什么变化**＝他能观察到的结果（多出一个文件、一条命令的输出变了、下游直接拿去用了），「效果更好」判缺。
允许正式写「没有外部使用者」，但必须同时写清「谁在什么情况下会读到它」；写成「暂无使用者」判缺。三条禁令，出现即不算写了使用场景：写成通称；一张卡写两个以上互不相干的使用时刻（该拆卡）；写成散文段落或做成覆盖矩阵打分。
机器侧：`runtime/stage/stage-content-contracts.mjs` 的 `usageSlots` 要求四槽之外至少有一个形如路径或命令的反引号 token；缺字段或槽不足由 `validatePostPhaseContract` 返回 `ok:false` 并让调用方非零退出，不是只进 `field_gaps`。判据只认四槽是否齐与是否通称，措辞好坏由独立判者判。

第 6 列 `由哪一步产生` 是事实列：这条需求的用户结果由哪一步或哪几步真产生，效果型需求写一组步骤加一条读数。填「见实施阶段」、只写打不开的节名、或指到不产生该结果的步骤，按空指判不通过；列名与判法正本在 `skills/spec-plan/templates/phase-template.md` 的「本 Phase 服务哪些需求与意图？」节。

### 四、验收 = 一次真实使用回放

一条验收只有一种形状：**开发完成后，由一个没参与实现的子代理，拿着改完的真实代码或真实产物，按使用场景实际用一遍（真实输入、真实命令、真实页面），拿到真实结果，并且这个结果被真实下游接受。** 验收通过 = 用起来了并被接受；不是判据写得齐，不是命令退 0，不是字段存在。

每条 AC 起一个 `### 验收 <N>：<AC 编号与可观察结果>` 小节，六件一件不砍：怎么验、测试数据从哪来、怎样算通过、证据是哪一份、谁判、什么条件停手。六件的判法、「哪些答案一律不算通过」、纯文档类 Phase 的 `consumer-run/` 出口与「Phase 完成的判据」只在模板「这一 Phase 怎么验收？」节。

每条 AC 另写一行 `- **现场来源**：本阶段第 <N> 步产生 <现场>`；现场必须是本阶段真会产生的东西，指不到产生步骤的验收不算写完（N-053），降标准不解决现场不存在。

两条反假绿硬线，强度不降：**命令退出 0 但没有任何输出、或输出是空文件，不算通过，记真实现象并停该条**；**拿旧一轮的证据顶这一轮，不算通过，每条证据要能对上本次运行的 commit 与时间**。只判产物存在、不判它是不是这次产生的，或拿实现者自述当证据，同样不算通过。

### 四之二、多行验收怎么合成：两个人算出同一档位

同一份多行验收材料会被不止一个人算，合成只有这一种算法：

1. **按面取最新**：同一个验收面（同一份材料或同一个 `<AC-id>/<件名>`）有多行时取最新。有 `recorded_at` 的按它 `升序取最后一行`；两行 `recorded_at` 完全相同（`并列`）时，档位相同取该档，档位不同记 `inconsistent` 并具名这两行；**无时间戳的行一律取 worst，且位置定在所有带时间的行之后**，不是「按文件顺序取最后一行」。不许「随便挑一条」。
2. **多面取 worst**：一条 AC 跨多个面时，取各面最新档位里最差的那个。
3. **冲突记 inconsistent 只在一个来源生效：同一面内部并列且档位不同**；跨面一律走第 2 句取 worst，不得拿 `inconsistent` 替更差的档位。
4. 档位表只读 `runtime/stage/stage-content-contracts.mjs` 的 `ACCEPTANCE_STATUS_RANK`，本节不复写；同秩按固定取词序 `fail > missing > unavailable > inconsistent > partial > inconclusive > incomplete > deferred > pass`，不得依赖输入顺序。

**行为判据**：同一组行正序、倒序各算一次，结果必须逐字相同——`顺序能改变结论` 就说明「最新」没写死，判未解决。逐条修改史与实测只在 `references/merge-rule-history.md`。

### 四之三、判据时点

每条 AC 另写一行 `- **判据时点**：<在哪个步骤、哪个门之后判>`。一条硬约束：**这个时点不得晚于它喂养的那个门**——判得太晚，那个门就在空转。时点成环在写卡时就并排看得见：A 等 B、B 又等 A。

**具名负例**：`验收 3` 的判据时点写「等 G1–G6 判过」，而 `G1` 的判据时点又写「等验收 3 判过」——这两条谁都等不到对方，`环的两端` 是「验收 3」与 `G1`。写卡与审卡阶段就要点名这两条并记下拒绝位置；只说「顺序有点问题」不算发现。
**只发现卡内环**：跨 Phase 的环不在本节的可判范围，遇到时写明这一句，不假装检出。

### 五、证据：卡的证据节只写三件

卡里只写三件：**这条 AC 要留哪一类证据、它证明哪几条需求、落点目录**。落点写到 AC 编号为止：`quality/evidence/<阶段>/<P编号>/acceptance/<AC-id>/`，需要区分类型时再补一层 `<件名>`；目录末段带 AC 编号，不带日期、不带执行者名字。文件名规则、字段格式、索引行字段与各子目录必含件只读 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一处。

**需求反查链**：索引行必须声明这条证据证明了哪几条原始需求与意图（`requirements`、`intent_refs`，取自卡的需求承接表）；反查用一次性只读查询完成，不新增检查器；查不出对应行的 AC 记断链，断链的 Phase 不算完成。链是四段：原始需求 → 意图 → AC → 证据目录，四段都能点开。

### 六、完成判据

Phase 完成 = 五条同时成立：①每条 AC 在 `acceptance/index.json` 有行；②每行的 `evidence_dir` 有本条类型的必需件且由本次运行产生；③每行 `verdict` 为通过，且 `verdict.md` 的判者是未参与实现的独立子代理；④需求反查无断链；⑤没有 `planned`／`incomplete`／`unavailable` 未处置，或已写清 owner 与恢复条件。
同时保留一条人判，不许机械化：**这份证据能证明哪几条原始需求被实现了**——要具名回答，答不出按未完成。禁止四种退化：文件存在即完成；目录非空即完成；`verdict.md` 由实现者自己写；把「没发生」写成「已完成」。

### 七、任务怎么切

**任务是最小开发与验收单位；Phase 是交付与审查单位。** 切分的唯一判据：这个任务做完，能不能单独跑一次验收就判它成不成？能就切对了；不能就合并或重切。按开发范围与验收范围切，不按文件切、不按步骤切（实现、测试、证据是一个任务，不拆成三张假独立卡）；每个任务自带开发范围与验收范围两样，验收范围必须是 Phase 验收节的子集。禁止把多个互不相干的改造塞进一个任务。
**Phase 条数是交付与审查的粒度，不因为执行辛苦而增加**：一个 Phase 拆成几个只说明工作范围定得太小或任务没切好，先查任务切分再考虑 Phase 切分。切分细则只在模板「一个任务 = 一个能独立开发并独立验收的增量」。

### 卡面四条可执行性质：指认可核、用在手边、单一权威、可判或可申报

四条判据的唯一正本在 `skills/material-writing/SKILL.md` 的「交付前自核」第 1–4 条；正反例、四件写法与四问表在 `templates/phase-template.md`；原句逐字留在 `references/card-executable-properties.md`。本节只留归口：卡面同一事实只在一处完整陈述、别处只给指针；四条只判**已经写下来的字能不能用**，该写而卡里没有的内容按内容缺失判。**改短一份材料时另核三条（条件指针）**：只有材料比上一版短时才触发，按 `skills/material-writing/SKILL.md` 第 12–14 条核「精炼没丢信息、没牺牲可读性」；字节降了而第 12–14 条不过，按没改好算，退回重改。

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

前三条禁的是本文档工具链给自己增设的控制面：不论动机怎么写、写不写得出编号，都不新增；需求确需该能力时，用第一节的既有能力复用（见第三节）承接，不新造形态。产品交付给用户的环境变量开关不属于本类，它要写产品需求编号并过第二节删除测试。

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

- **tracer bullet**：一张卡切穿本交付实际涉及的 schema / API / UI / tests，形成窄但完整、可独立演示或验证的用户可见增量；不存在的层说明不适用。先固定一个真实入口与正反结果，完成实现、核验和下游读回再开始下一增量；规模以新独立上下文能完成为准，不按层横切，同一交付的连续步骤不拆成假独立票。
- **prefactor**：真实代码事实证明某准备改动能让实施更简单时，先交付这项准备；给明确输出、消费者与阻塞边，不为未来假设加基础设施。
- **expand–contract**：结构改动前先用真实旧行为的特征测试或等价对照钉住行为契约（类型检查与 lint 不算 pin）；机械宽重构无法逐纵切独立落绿时，先并存新旧形态再按 blast radius 分批迁真实调用者，最后零当前调用才删。若连批次也不能各自落绿，写清同一 integration 分支与最终整合验证范围，不把中间态说成全绿；保现 Phase/Task 形态，不建 tracker 或第二工件根。

在既有计划确认时展示 Task 标题、blocked_by、用户可见结果、粒度与真实接缝；已接受的计划不重复询问。每候选 seam 一行说明能抓到什么、漏掉什么，先复用现有最高行为接缝。期望值来自独立真相源，禁从实施重算期望；执行一条纵切 test → 最小实现 → 下一条，horizontal slicing 不替行为循环。refactor 属于 review 阶段。只有接缝、接口形状或产品选择确实未定时才交现 owner 确认，不自答。

<a id="首卡纵切"></a>

## 首卡纵切

`P7-METHOD-SLICE`。本节与「首卡回读六项与三账」「未知半径与实现决策」是方法正文的唯一一处；spec-maker 第 6 步只留指针；task-maker 不复制。

首卡是第一张让未参与写卡的人按真实公开入口开动的卡。
它沿一条可观察纵切写：公开入口 → 装配点 → 调用者 → 可见结果 → 失败信号。
首卡不只写步骤路径、文件清单或「等上卡」；卡里要能让没写卡的人写出首读符号、首改路径和判错动作。
入口类型是仓内只读 CLI 子命令，不是内部函数或 Markdown 正文。
覆盖本步声明的技能文件、锚与卡路径。
不覆盖技能正文语义、命令是否真执行、其它阶段或步骤的声明；后者各由自身声明与捕获覆盖，理由是不在本步写集内。
读取位置取该步 `skill` 声明，不回退阶段默认。

### 首卡回读六项与三账

`P7-METHOD-READBACK`。

每张首卡按首卡回读六项写，缺一项不能交：目标、操作、成立条件、成败信号（含一条必须失败的坏例）、真跑或替代边界、执行者与原件。
三账逐条落到同一张卡。首卡回读六项之外，另答内核五问（先改哪个文件与符号、先跑哪条命令与期望、卡在哪一句、够不够开工、读了哪些卡外文件）；本节只列问名，原文与判据只读 `skills/unit-kernel/SKILL.md#单元最低流程件`。
写集账：核对首动作是否会动未声明的路径。
测试面账：核对公开 CLI、供件读取与拒绝。
决策账：核对规则归属、合法状态、默认出处、封装边界与失败退路。
每条验收的证据落点必须由分节审／Phase 回读／独立审查者实际打开并读回；打不开记 incomplete 并写 owner；目录不算原件。

回读者的最小输出：

- 这一 Phase 独立交付什么结果，谁先消费；
- 第一处要读的文件与符号，第一处要改的路径；
- 目标测试在实现前为什么必须失败，失败的真实信号是什么；
- 写集边界、共享路径的前后写者、越界时停在哪里；
- 缺什么输入、谁补、恢复条件；
- 回退时保留哪些无关工作和原始失败。
- 真实消费者读回：<具名消费者>；<用的命令或动作>；<读回的原件与行位>；被具名消费者与记录者都不在本包写者集合（写者集合＝本包全部实现作者；记录者＝写下本条读回记录的人）；没有真实下游记 incomplete 或 unavailable 并写恢复条件，只复述卡面或只写「已说明」不算。

回读者只能沿卡内指针读到同一原件；要翻会话、猜符号或自行补产品选择，按回读失败算，退回补卡。
回读者另核卡上「为什么这条能解决」「对应原问题/FR」「残余/未闭环」三句：缺任一句按回读失败算，退回补卡，不代答。

## 未知半径与实现决策

`P7-METHOD-RADIUS`。

开工前留下未知影响半径：写清未知影响、受影响的卡号与验收编号、退回谁、哪条验收可能失效。
不现场猜值；影响半径变了就重开对应卡的读回。
实现前交五项：规则归属到唯一文件或条款、合法状态、默认出处、封装边界、失败退路。
缺默认或退路只退受影响改动，回计划作者或原 owner 补，不自行造。

## 设计边界与新增机制

接口与 NEW/MODIFY/DO NOT TOUCH 的写法只按 `skills/spec-specify/SKILL.md` 的「怎样写全局实现设计？」一处，本文件不另立判据。先复用，再窄扩展，最后才新增机制，并写清 consumer、owner、测试与删除条件；被保护接口与失败语义的已核实读结果按同一标准记录。Unknown facts stay `unknown` with owner and next action。
Phase 边界按可独立交付并验收的单位，不按文件所有权或技术层；先生产者后消费者；可能冲突的 Phase 不并行，由计划作者在卡里点名。共享路径上具名先写者、后写者与依赖依据；先写者交回已验证的当前状态，读不到时记 unknown 与原因，不阻塞工作。声明单个文件路径，不用目录级或通配写集。

凡写进 DO NOT TOUCH、或依赖「外部尚未改动」的受保护文件，计划里必须留下核实那一刻的实读结果：文件路径、读到的字段/签名/版本项逐字清单、读取命令或工具、日期。字段个数、必填项、版本项这类断言只能来自实读，不能来自记忆、推断或上游摘要；引用外部来源写清版本与回原文的直达链接；取不到写 `unverified` 与具体缺口，本轮无法实读写 `unknown` 与 owner 与下次核实动作。出现「恰含 N 个字段」「签名未变」而没有实读记录时，按未核实处理。

作者写每 Phase 的范围与写集时，跑一遍 `skills/simplicity-guard/SKILL.md` 的核心问句——这层值不值得留、既有能力能否承接——把收缩、退役或复用决定记进该 Phase 已有的非目标行；删除类计数由既有 `plan-eng-review` 读回报告（只计数，不设配额）。

逐条追踪当前需求、FR 与 AC 到 Phase、Task 与 objective oracle，两个方向都核：每个 in-scope 源都有实现与失败 oracle，每个 task 都有授权的源；只出现编号不算覆盖。漏源在宣布计划可执行前解决：改方向的缺口回 `make-decision`，产品细节缺口回 `spec-specify`/`spec-clarify` 的 owner，其余规划继续。

## Test design and quality

先写一个真实目标测试并证明它在实现前失败，冻结它，再让同一断言变绿，两条事实都留。RED 有效只在具名目标断言失败时成立，setup／环境／配置失败不算，无关非零不是 RED。冻结的测试与评分逻辑进 DO NOT TOUCH；以后改测试要显式变更请求、理由、旧证据与独立审查，build-code 只改实现让同一测试变绿，不静默放宽断言。

每个行为 Task 记录：项目声明的测试面与每一面测或不测的理由、每个被测面的可执行 Phase 命令、主测试技能、场景／输入、夹具或服务、期望退出码、oracle、测试路径、实际 RED 引用或诚实 `unavailable`、GREEN 证据路径、覆盖限制与 STOP。浏览器可见面没有端到端测试要写具名理由。

按原 AC 的每个适用条件安排验收：在既有验收正文或 Task 的 Inputs／Scenario 里写清结果对象、真实 producer／consumer、具体输入及其提供者、执行 owner 与取得时点。同一 AC 的技术子条件与整体效果分别给证据，全部适用条件满足才判该 AC 通过。验收判据不写比例、计数或零值。

每条验收先算成本、资源与范围三笔账；写不出谁做、多久、靠什么、怎么观察的验收不进 Phase 文件，细则见 `skills/spec-plan/templates/phase-template.md` 的「这一 Phase 怎么验收？」。逐 AC 活动估算（串行相加、并行最大、共享准备、重试预留）归计划作者与独立测试组织者；`phase_budget` 的 `soft_min`／`hard_min` 走 `parsePhaseBudget` 与 `evaluateStageCost`，缺项落 `unrecorded`；`execution_budget` 保持可选人读；缺 `acceptance_cost_total` 的读回分支只在模板「验收活动预算怎么算？」一处。

G-2：纯文档或探索性工作只在给出具体理由、风险、客观替代（优先可证伪检查）与验收披露时才许可 N/A，不许制造失败。可执行产物用模板既有验收节写恰好一个覆盖全部 Task AC 的末验收 Phase，输入是更早 Phase 的原件，消费一次并只执行必要未闭环项。纯文档任务可豁免该末验收 Phase，但要在实际 Phase 的既有合同或测试策略里声明豁免与具名理由，并指向全局测试设计里的风险与可证伪替代；混合或可执行产物任务不在豁免范围。这是产出义务，不是运行时门；缺事实不冻结同任务修复。

计划确认前逐条展示本次无法闭环的具体条件、输入提供者与执行时点，同时保留当前能完成的技术和独立人读验收；未知落在缺输入的条件，不因部分真实效果要等后续任务而整批推迟。可执行或混合交付除消费上游原件还要执行必要未闭环 case；只读聚合只报告读回，不称端到端执行。

计划里每一条红测都要同时写下归因：目标行为失败／夹具或环境失败／本来就通过；只写命令与期望退出码不算写完。

交叉核对原始需求、决定、`spec.md`、每个 `phases/P<n>.md` 与生成的 `phases/index.md` 的遗漏、矛盾、环、重复正文、边界扩大与双向可追踪。对每张 Task 卡做执行干跑：只用当前 spec、index 与那张 Phase 的实施者，能否指出首个要查的符号、首改、目标 RED、GREEN、反例与恢复，且不发明产品选择？答否就修。独立审查 findings 与最终 `spec-analyze` 是质量事实，不是工作许可；如实保留部分与不可用事实，在本任务内修有效 findings。

## Scratch lifetime and original-evidence boundary

This boundary applies to temporary work commands: commands or probes that create regenerable temporary paths during a Task (fixtures, one-off probes, validation runs). 临时工作命令先按本节分类再写成同进程创建、消费和回收，原始证据不入 scratch；方法示例由独立消费者实跑并留原件，不以方法文字或装配成功代消费。 The shipped executable form is Node; non-Node commands must use an existing equivalent owner, or be run under the Node owner with completion awaited; when neither is possible, stop that temporary work path instead of running it unowned. Every such Task classifies each path before creating it and delivers creation, consumption and reaping as one increment. This is an author obligation; it adds no runtime gate, cleanup owner or second mechanism.

Classify first, then create:

- regenerable scratch: created through `createTrackedTempDir` from `runtime/interface/temp-dir.mjs`; disposable because the same recorded input rebuilds it;
- delivery package: bytes shipped to a real consumer; written outside scratch and never reaped by scratch cleanup;
- original evidence: captured command output, failures and task-library records; written outside scratch from before the work starts and never reaped with scratch;
- provider packet with its own TTL: retained by the provider owner; this method neither deletes nor extends that TTL.

The prefix is derived from the certified task identity and purpose — `task.json`'s task_id plus a purpose slug — never a generic `wh-` or an old `/tmp`. Record the canonical root and exact prefix in the live capture record (`cwd` and `argv` on the receipt plus the captured real path in `output_ref`), and pass only those values to later `cleanupStaleTempDirs` calls. This section is the single authority for that record location; the template points here instead of restating it.

The same Node process creates, consumes and reaps scratch; `templates/phase-template.md` carries the executable example (marker `scratch-lifecycle-example`). Run it with `node --input-type=module -e` from the worktree root so its relative import resolves; when it is saved as a file under `tests/` or the task root, rewrite the import to the module's absolute URL. Start it through the existing capture producer (`task.captureCommand`, or `captureCommand` from `runtime/interface/run-command.mjs` for a record directory) before creation, and read stdout/stderr and the exit code back from disk. Do not print the path and let a later shell command consume it: a post-exit consumer cannot protect the capture or reap after failure. `dispose()` runs in `finally`, so a failing target assertion still reaps only regenerable work and keeps its own failure signal. Await the application-owned drain or provider settle before `dispose()`, so a cancellation never deletes scratch a running drain still uses. Report a cleanup or `dispose()` failure separately and never let it replace the business failure; when the work succeeded, that cleanup failure is a real failure, not a silent pass. Preserve a business nonzero `process.exitCode` when cleanup fails: report the cleanup failure separately instead of replacing that code.

SIGINT/SIGTERM keep the process signal and exit semantics; the existing owner defers cleanup until an application-owned drain ends. SIGKILL cannot be trapped: a later run may only call `cleanupStaleTempDirs` with this task's recorded exact prefix, and reaps only a directory whose marker owner, prefix, UID, dev/ino identity, age and dead-PID probe all match. A live PID, EPERM/unknown PID, symbolic link, replaced inode or mismatched marker stays retained. Never sweep another task, a generic `wh-` prefix or an unknown directory. Do not create a second cleanup mechanism, control plane or lock ledger; `runtime/interface/temp-dir.mjs` stays the only lifetime owner.

## 纯指针索引（Pure pointer index）

独立 Phase 写完后，读当前 decision-log、spec 与每个实际具名 `phases/P<n>-<结果短名>.md` 的契约头，渲染 `phases/index.md`。模板走一次条件指针：`templates/index-template.md` 实存且已登记在本技能 `skill-bundle.json` 时用该附件；不满足条件如实报具体缺口，不可读时报告 unavailable、具名 owner 与下一动作，不凭未来路径捏模板。

每个连续有序的 Phase 恰一行；保 `## Execution Index` 与现行 `阶段` / `权威引用` 列，引用形如 `P1` → `phases/P1-配置错误定位.md`，指向实际文件；旧裸 P 路径只作兼容读入。每行的 stable authority path、semantic anchor、Phase dependency 与真实 downstream consumer 从契约头取；写入集列保留已有权威路径声明，**重生成时只更新导航字段并保留已有权威路径列**，不得从卡头或局部 Task 列表反推整集。它是可再生导航，不承载人读正文、命令、oracle、证据路径、Task 程序、执行状态或完成权威。

新同仓卡不再重复整份路径清单：Phase 契约的「写入集」字段只写 `phases/index.md#execution-index` 指针与同源 `sha256=<64 位小写十六进制>` 摘要，指向该任务/Phase 的有效索引行；解析时按原字段词位识别。指针错、摘要不符或索引列破损时具名失败且不留可用写集，不拿旧卡、空集或整仓临时充当，交原索引作者修同一对象；合法 `none` 只读段仍解析为可区分的只读空集。

完成时核 index 与独立 Phase 一一对应、连续顺序、依赖可解析无环、各写集与其头一致，并返回行数和缺权威清单。可执行产物的末行指向「Test design and quality」所定唯一全 AC 验收 Phase；缺失时如实说明，纯文档按该节具名豁免。缺失或歧义报 unavailable 与原 Phase owner，保现历史 pre/tasks 只读；不生成 fallback 正文或双写 tasks.md。

### 切完即排一次拓扑序：真环合并，写集冲突只串行

索引渲染完**当场**只拿「依赖」列排一次拓扑序，排得出才算切对。**排不出即判切错**，并分清两种，不许合成一种处置：

- **依赖环**：`A` 的依赖列含 `B`、`B` 的依赖列含 `A`，即两张卡互相要对方的产出。这是**真双向产出依赖**，判切错，**合并那两张 Phase 卡**并写合并理由；不硬排、不靠「看起来分了先后」。
- **写集冲突**：两张卡依赖方向明确，只是**写同一个文件**（同路径或同路径不同字段）。**这不是环**，不许合并；按依赖顺序**串行写**，后写者开工前重读前写者当前字节。

判据只有一条：拓扑序**只读「依赖」列**。「写入集」列只用于算可并行组，不参与拓扑序判定——写集相交不制造环，只制造先后。机器侧：`validatePostPhaseContract` 对依赖列成环的材料返回 `ok:false`，错误以 `PHASE_DEPENDENCY_CYCLE` 开头并点名那几张卡「必须合并」；单向依赖加共写同一路径仍返回 `ok:true`。

**可并行组**：四条确定性算法、并列取法与反例只在 `templates/index-template.md` 的「可并行组」必填行，本节不复述；它只答「按依赖与写集能分成几路」，不答「现在哪几路能开工」，也不判包界。
