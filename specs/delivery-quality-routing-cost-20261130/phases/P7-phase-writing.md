<a id="phase-P7"></a>

# Phase P7 — 阶段卡写成一份能开工、能交回的工作上下文

本卡供三类人打开：写阶段卡的人、执行阶段卡的人、判这张卡能不能用的人。
读完不会"懂"什么，只会照着改一处标准、一处模板、八处强制点（含执行面 run-phase 与审查侧三处），并当场试写一张新形状的卡、复核一批真实审查原件。
全局目标见[规格验收七](../spec.md#验收-7阶段作者交可执行卡和导航)。

agent: phase-p7-author
unit: phase-maker
origin: quality/evidence/build-plan/phase-design/2026-11-30-005-execution-contract-five-designers.md

## 这一 Phase 给谁用，什么时候用？

> `p7-next-phase-author`｜build-plan 第 6 步动笔写下一张阶段卡之前，他刚读完规格、手里是这一阶段的 `spec.md` 与 `phases/index.md` 当前字节｜打开 `skills/spec-plan/templates/phase-template.md` 后看到八块按顺序排、验收节是一条真实使用回放｜他不改产品代码、不重排别的 Phase 的 Task 编号。

两条限制：本卡写者不是这个时刻的使用者，只负责本节与模板的指针可读回；执行卡的人与判卡的人是同一条链上的下游，他们的时点写在「这一 Phase 怎么验收？」各条里，不在这里另开第二个时刻。

本卡没有「没有外部使用者」的豁免：上面这个人会在本阶段执行后真实出现，届时由 `p7-usage-reader` 核。

## 第一次用走哪条路？

三步，每步一个真实路径；照做就是开工，不是读材料：

1. **先打开** [计划方法](../../../skills/spec-plan/SKILL.md) 的「Post-cohort authoring contract」与[原入口](../../../skills/phase-maker/SKILL.md#八步)。你会看到现状：标准里交付与检查混写，八步第 6 步的顺序 8 项里 5 项是检查件，写卡人于是只会填可检查的字段。这是第一处要改的地方。
2. **第一处改**：在计划方法里换掉「Phase 写法判据（唯一）」的正文——先写八块骨架与分工线（第 1、2 节），验收节**保留原节名 `## 这一 Phase 怎么验收？`**、内容换成一次真实使用回放并移到任务卡之后（第 4 节）。节名不换，`skills/spec-analyze/SKILL.md` 的块 A 与本卡读器都不用改。这一步改完，作者打开模板看到的才不是 186 行验收。
3. **做完能看见**：拿一张真实待做 phase，由没参与写的子代理照新骨架做完第一步并交出产物，产物被下游接受。跑 `node tools/cli/check-phase-acceptance.mjs --phase=<新写的卡>` 读到 `0 failed` 只是前置，不是通过（行数随卡内验收条数变化，不写死）。

## 这一 Phase 交出什么？

一句话：以后每张阶段卡都是一份能开工的工作上下文——陌生执行子代理拿卡加 run-phase 就能做完这件事，交回的产物与证据能被下游直接用。

- **本 Phase 结果**：阶段写法标准、它的八个改造点（含执行面 run-phase 与审查侧三处）一起改成"使用导向"，并用一张真实卡试写、一批真实审查结果复核证明它能被用起来；对应原问题见「设计必须逐条有源」。
- **非目标**：不改 `spec.md`、`phases/index.md`、评分、AC 或依赖预算；不新增检查清单或校验器；不重排别的 Phase 的 Task 编号；本卡**不重写**其余 18 张卡（改写走「旧卡怎么办」那一节的门槛）。run-phase 正文**在本卡写集内**（改造点 8），执行面五处缺口由本卡补。
- **改动前**（数字都带取法，可当场复跑）：19 卡正文合计 **10982 行 / 1112117 字节**（`wc -l specs/.../phases/P*.md`、`cat ... | wc -c`）；17 个卡内字段里只有 `动作` 一个在讲"做什么"，26 处合计 **11639 字节，占全卡 1.05%**（`grep -h '^- \*\*动作\*\*' ... | wc -c`）；内容行的使用/检查占比见[使用导向调研](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/usage-audit/2026-12-01-p7-usage-oriented-redesign-research.md>)，三种口径给出不同数字，本卡不拿它当判据；4 个机器强制点没有一条会因为缺"谁用"而拒；一轮真实五源外审 34 条意见里锚在意图材料的是 0 条、**有结构化需求锚的是 0 条**。
- **改动后**：正文主体是"这件事怎么干"，验收是一条附节里的一次真实使用回放，每条 AC 有结构化证据并能反查到原始需求；卡里不再教怎么派测试、怎么处置 findings。
- **与相邻 Phase 的边界**：P3 供共用规则，P6 供唯一规格标准，P8 做旧新读器兼容，P9 建任务标准新家，P16 持 run-phase 写集；本卡只改阶段写法正文、它的八个改造点（含执行面 run-phase 五处与审查侧三处），不改它们的其它产物。
- **主要风险**：最大风险是"加了新节没人用"——现有机器面不会因为缺使用场景拒卡，作者会退回填字段。替代走法有两条：只加节不改强制点（不选，那样新标准不生效）；八个改造点一起改（选中，代价是要动模板、契约数组、验收识别、两条冻结测试、审查合同第 1 问、覆盖判据与结果形状）。
- **下一步**：lead 按「每个文件由谁改」派实施者与独立子代理；缺件只停受影响面。
- **动手前必读**：见「开始前读什么？」。
- **未决事实**：八个改造点涉及的文件各有自己的 index 写入集 owner——`phase-template` 归 P8/P9/P14、`unit-card.md` 归 P10、`review-protocol.md` 归 P2/P10、`run-phase/SKILL.md` 归 P2/P16，`stage-content-contracts.mjs` 与 `check-phase-acceptance.mjs` 在 19 行里 0 命中；**P7 现行只在 `skills/phase-maker/SKILL.md`、`skills/spec-plan/SKILL.md` 两行里**。并入方式与授权见「让新标准真正生效」；未并入前只准备、不动字节。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次真实提交号；不把旧设计观察当实施提交 | 机器 | 未指派；lead 在 build-code 派发前指定唯一实施者 |
| `shasum -a 256 skills/spec-plan/SKILL.md skills/phase-maker/SKILL.md skills/spec-plan/templates/phase-template.md runtime/stage/stage-content-contracts.mjs tools/cli/check-phase-acceptance.mjs skills/wh-review/contracts/unit-card.md skills/unit-kernel/references/review-protocol.md skills/run-phase/SKILL.md` | 0 | 八个被改文件改前字节读数；只证读到当前字节 | 机器 | 同一实施者提供；独立子代理复读 |
| `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P7-phase-writing.md` | 0 | 本卡验收节能被现有读器读出；不证新标准已生效 | 机器 | 实施者跑；独立子代理读回 |
| 真实待做 phase 一张（从 index 取未开工的卡） | 卡片存在且未实施 | 该卡路径与当前字节 | 人 | 计划负责人指定 |
| 独立子代理名单与派发记录 | 判者未参与写卡与实施 | 派发 brief 与回传原件 | 人 | lead 指定判者 |

## 本卡开工顺序（实施者视角，照序做）

1. 读「开始前读什么」表里的原件，取当前字节并记 SHA；缺件写缺口与 owner，不开工。
2. 改计划方法正文：写第 1 节分工线与第 2 节八块骨架（含开工就绪表），替换原「Phase 写法判据（唯一）」。
3. 改原入口八步第 6 步与回读契约：只留动作与指针，完整写法指回计划方法；删掉卡里教方法的部分。
4. 改模板：按第 2 节重排节序，验收节移到任务卡之后并改成使用回放；预算降为可选读数。
5. 改机器点与审查侧：必填字段加"使用场景"（四槽字段、缺则**进 errors 让 `ok:false`**），验收识别**只换位置不放行空**（`0 rows` 仍退 2），任务卡兜底判据加"谁在何时用"；审查合同第 1 问改成逐条意图对齐的强制产出，覆盖判据要求 `intent_translation` 已读，结果卡每条 finding 带需求或意图锚。
6. 删限制性校验（不是迁就）：冻结测试里按条数或按字面锁死的断言删掉或改成实质断言，改前留原断言、原字节与红的结果；真正护住"抓假绿"的断言保留。
7. 改 run-phase 五处（改造点 8）：测试环境检查、测试 brief、回报形状、证据规范唯一一处、验收 = 下游接受＋下游角色。
8. 拿真实待做 phase 试写一张，交独立子代理走完第一步、交产物、由下游接受；记卡在第几行。
9. 交回：业务件、证据、判者原件、未闭环缺口带 owner。

## 这件事怎么干

### 1 先把分工线定死：什么进卡，什么进 run-phase

原则一句：**同一个知识只写一处。每个 Phase 都做、做法一样的，写 run-phase；只有这件事才成立的，写阶段卡。**

卡 = 这一件事的工作上下文（只此一次，不可复用）。
run-phase = 怎么做任何一件事的执行方法（跨 Phase 复用，与内容无关）。

| 内容类 | 放哪 | 理由 |
| --- | --- | --- |
| 背景与目标（为什么现在做） | 卡 | 只有这件事的缺口是这些 |
| 原始需求与意图（逐条、带使用场景） | 卡 | 只有这件事承接这几条 |
| 改动范围：写集、文件/符号、边界与禁止改动、依赖 | 卡 | 只有这件事写这些路径 |
| 使用场景（真实使用者、触发时点、真实输入、看到什么变化） | 卡 | 只有这件事的使用者是这些人 |
| 验收标准（每条 = 一次真实使用回放 + 证据要证明哪几条需求） | 卡 | 只有这件事的通过长这样 |
| 下游消费者（谁在这之后接手、拿什么） | 卡 | 只有这件事的下一位是这个人 |
| 怎么开工、怎么先证目标失败、怎么最小实现 | run-phase | 每个 Phase 一样 |
| 怎么检查测试环境、怎么选测试面、怎么派测试子代理、测试发现问题怎么回修与复测 | run-phase | 每个 Phase 一样 |
| 怎么派审查、findings 怎么处置、怎么复测 | run-phase | 每个 Phase 一样 |
| 证据文件的**命名规则与字段格式**、判者怎么保独立、什么算假绿 | run-phase **唯一一处** | 每个 Phase 一样；卡里不重复写文件名与字段 |
| 怎么向主会话回报、怎么收尾复盘 | run-phase | 每个 Phase 一样 |
| 角色边界与独立性要求 | run-phase | 每个 Phase 一样 |
| **证据（分层）** | 两边都要，**但只各写一半** | 卡只写三件：这条 AC 要留哪一类证据、它证明哪几条需求、落点目录；**文件名规则与字段格式只写在 run-phase 一处**，卡里出现文件名即放错位置 |
| **RED/GREEN（分层）** | 两边都要 | 卡写"这条目标断言是什么、oracle 编号、失败长什么样"；run-phase 写"怎么跑、怎么分辨装置失败与目标失败、怎么保存" |
| **停手与恢复（分层）** | 两边都要 | 卡写"本 Phase 特有的停手条件与回谁"；run-phase 写通用失败分诊与恢复动作 |
| **派发（分层）** | 两边都要 | 卡写"本 Phase 派谁、依赖谁先交"；run-phase 写"怎么派、brief 带什么、回执放哪" |
| **谁判（分层）** | 两边都要 | 卡写"本 Phase 的判者不能是谁、判什么"；run-phase 写独立性规则、署名与原件格式 |

**「下游」是谁**（用户 2026-12-01：没有人选限制）：下游 = 实际接收并使用这份产物的下一个角色或子代理，**可以是同一个实施父代理派出的子代理**，也可是下一个 Phase 的执行者、独立判者或真实用户。唯一硬约束：**不能是写下这份产物的人**。接受记录必须有具体动作与产物路径（他拿它做了什么、产出落在哪），只写一句"已接受"不算。

卡里出现下列句子即放错位置，应改成一句指针（指 run-phase 对应节）："改完由同一测试者复测""按 R1 的审查周期""findings 按四态处置""证据放 `quality/tests/` 带日期编号""同源与异源并行派发"。

#### run-phase 已够的和还缺的

对照 `skills/run-phase/SKILL.md` 现有节读，逐条给结论（只点节名，不改它的正文；写权归 run-phase owner）：

| 用户要的执行能力 | 现状 | 结论 |
| --- | --- | --- |
| 怎么开工 | 「实现就绪后开发者做什么？」＋「第 2 步：先证目标失败」 | 够了 |
| 怎么先证目标失败 | 「第 2 步：先证目标失败」有输入/首动作/交付/拒认 | 够了 |
| 怎么最小实现 | 「第 3 步：最小实现」 | 够了 |
| 怎么选测试面 | 「第 4 步：按实际差异选测试面」 | 够了 |
| **怎么检查测试环境** | 只在「第 4 步」的输入里提到"真实环境与输入"，没有独立的开工前检查 | **缺**：补进「第 4 步：按实际差异选测试面」的开头一段——先核 runner 可执行、依赖已装、真实输入可读、失败能区分为环境失败；缺一项就停该面，不拿环境失败当目标失败 |
| **怎么派测试子代理** | 「角色：开发者、独立审查者、独立测试者」有角色与独立性，但没有 brief 内容要求 | **缺**：补进「角色：开发者、独立审查者、独立测试者」的角色表下一段——测试 brief 必须带受影响 file/case 集合、字面命令、真实输入路径、该 Phase 的验收条目、回执落点；缺任一项不许派 |
| 测试发现问题怎么回、改完怎么复测 | 「第 6 步」有"改完由同一个测试子代理复测受影响验收" | 够了（第 5 步可加一句同款指针，避免只在第 6 步成立） |
| 怎么派审查 | 「第 8 步：独立审查当前差异」 | 够了 |
| 怎么处置 findings | 「第 9 步：处置 findings」 | 够了 |
| 怎么向主会话回报 | 「第 9 步」的"两方回报"说了汇合条件，没写回报的形状 | **缺**：补进「第 9 步：处置 findings」末段——回报固定三行：做成了什么（可指认产物）、证据索引在哪（`acceptance/index.json`）、未闭环几条带 owner |
| **怎么留证据、证据长什么样** | 各步各自写"位置：`quality/evidence/step-evidence/...`"，没有统一规范；命名与类型分散 | **缺**：新增一节「证据：放哪、叫什么、证明什么」，正文只写一句指针指向本卡第 5 节的目录与命名规则，再补执行侧特有的两件——step-evidence 摘要与 `acceptance/index.json` 的关系、谁写 `verdict.md` |
| 判者独立性规则 | 「角色」表有独立性一列 | 够了 |
| 怎么收尾复盘 | 「收尾：单元复盘记录」 | 够了 |

结论一句：run-phase 现有 12 节覆盖了 2–9 步的动作面，缺的是**测试环境检查、测试 brief 内容、回报形状、证据规范**四处；前两处并进现有节，第三处并进第 9 步，第四处新增一节。这四处都不需要新步骤号，也不改 `steps.json`。

### 2 新的阶段卡骨架：八个模块

一张卡就是这八块，顺序固定；每块只写它那一列的东西。

| 模块 | 只写什么 | 不写什么 |
| --- | --- | --- |
| 背景与目标 | 谁的什么缺口、不做的后果、这件事成什么样 | 业界综述、方案比选全文 |
| 原始需求与意图 | 逐条原句（逐字）+ 意图翻译 + 使用场景 + 这条不承接时归谁 | 第二张意图总表、编号代替原句 |
| 改动范围 | 精确路径与符号、NEW/MODIFY/DO NOT TOUCH、前后写主、依赖 | 目录级或通配写集、发布流程 |
| 使用场景 | 谁、什么时候触发、手里有什么真实输入、看到什么变化、不做什么 | 读者名单、"未来的实现者"这类通称 |
| 验收标准 | 每条 = 一次真实使用回放（第 4 节的六件）+ 证据落点 + 证明哪几条需求 | 六件的操作说明、审查轮次、findings 处置 |
| 依赖与下游消费者 | 开工要谁先交什么、做完谁接手、拿什么继续 | 第二份进度、任务级执行状态 |
| 任务卡 | 本 Phase 的可观察增量：动作、文件、输出与失败、边界、RED/GREEN | 把同一交付横切成实现、测试、文档假独立票 |
| 开工就绪表 | 五列：命令、期望、证据、机器或人判、负责人 | 只列背景说明、不写可跑命令；缺表时 `stage-runtime.mjs` 直接抛 `ORACLE-PHASE-READINESS`，build-code 无法开工 |

机读部分不放正文：`## 机器字段（校验器用，人可跳过）` 仍是十项，位置与字段名不改。

### 3 每条需求和行为条目必须写"使用场景"（机器可判字段，不是散文）

使用场景**是字段，不是一段话**。写成散文等于没写：散文没法被判"缺了哪一格"，也没法被下游读器取出来用。

**需求承接表**里它是固定一格：第 5 列 `使用场景`，列内容按固定四槽写，槽间用 `｜` 分隔：

```
谁（具名角色或唯一 id）｜什么时候触发（真实时刻）｜手里有什么真实输入（路径或原件）｜看到什么变化（可观察结果）
```

再补一格 `不做什么`（这条需求明确不覆盖的相邻事项，以及不做的交给谁），可以是第 5 列里第五个槽，也可以紧跟一行。

**任务卡**里它也是字段，不是正文段落：`- **使用场景**：<谁>｜<时点>｜<真实输入>｜<看到的变化>｜<不做什么>`，紧跟在 `- **动作**` 之后。字段值缺任一槽即判该卡缺使用场景，不按写了算。

四槽的判法：

1. **谁**用：具名角色或唯一 id（`p16-phase-runner`、`spec-plan 作者`）；"未来的实现者""后续 agent""下一位作者"这类通称直接判缺。
2. **什么时候触发**：一个真实时刻（开工前、收到退回件后、每包收尾时）；"需要的时候"判缺。
3. **他手里有什么**：真实输入（路径、上游原件、当前字节）；"相关材料"判缺。
4. **看到什么变化**：他能观察到的结果（多出一个文件、一条命令的输出变了、下游直接拿去用了）；"效果更好"判缺。

允许正式写"没有外部使用者"，但必须同时写清"谁在什么情况下会读到它"：例如纯内部准备卡写 `没有外部使用者：本卡只产出构建脚本｜会读到它的人｜下一次构建失败时的排查者｜改动该脚本的下一位作者`。这一条合法，不判不合格；写成"暂无使用者"就不是这一条。

三条禁令，出现即不算写了使用场景：写成通称；一张卡写两个以上互不相干的使用时刻（该拆卡）；把使用场景写成散文段落或做成覆盖矩阵打分（散文不可判，矩阵是把使用又做成了检查清单）。

机器侧怎么读：`runtime/stage/stage-content-contracts.mjs` 的卡内必填字段表加 `使用场景`（改造点 3），缺字段或槽不足即报具名缺口；判据只认四槽是否齐与是否通称，不认措辞好坏——措辞好坏由第 6 节的人判断。

### 4 验收 = 一次真实使用回放（六件套保留并重定义）

一条验收只有一种形状：**开发完成后，由一个没参与实现的子代理，拿着改完的真实代码或真实产物，按使用场景实际用一遍（真实输入、真实命令、真实页面），拿到真实结果，并且这个结果被真实下游接受。**
验收通过 = 用起来了并被接受；不是判据写得齐，不是命令退 0，不是字段存在。

六件套**全部保留**，一件不砍；只把每一件的问题从"记录怎么写"换成"真实使用怎么发生"：

| 件 | 优化后要回答 | 为什么不能砍 |
| --- | --- | --- |
| 怎么验 | 谁在什么时点真实用一次；他实际做了什么动作 | 没有这一件，"验"就退回成读文档 |
| 测试数据从哪来 | 真实输入从哪来：真实件路径、真实命令、真实页面 URL、真实消费者 | 没有真实输入，结果不可信 |
| 怎样算通过 | 什么真实结果算通过：可指认的输出、下游接受的动作 | 这一件是"意图兑现"的落点 |
| 证据是哪一份 | 结构化证据文件路径（按第 5 节），不是目录、不是"已截图" | 没有这一件，完成后无人能复查 |
| 谁判 | 独立子代理，未参与实现与写卡；判的是"这份证据能否证明这几条需求被实现" | 判者与实现者同人，等于没判 |
| 什么条件停手 | 失败回谁修、修完复测哪一条、出现什么就停这条路径；**并写清两条反假绿的停手线**：命令退出 0 但输出为空即停、拿旧一轮证据顶这一轮即停 | 没有这一件，失败会被"下次再说"吞掉 |

六件里两件是**措辞优化**（怎么验、测试数据从哪来：原来就要求真实动作与真实数据，只是写成了"哪一种验法/哪种规模"）；四件是**实质加强**（怎样算通过加入"下游接受"；证据是哪一份从"一个文件路径"改为"结构化证据集"；谁判从"具名角色"改为"未参与实现的独立子代理且判意图"；什么条件停手从"回哪修"改为"复测同一条并向上下游交代"）。

写"人工检查""确认无误""符合预期""表现正常"一律不合格：它们没有被指认的对象，也没有可复查的原件。

旧模板（`skills/spec-plan/templates/phase-template.md` 的「哪些答案一律不算通过？」）有两条反假绿禁令在重写时被漏掉，这里补回来，且强度不降：
1. **命令退出 0 但没有任何输出、或输出是空文件**：不算通过，记真实现象并停该条。
2. **拿旧一轮的证据顶这一轮**：不算通过；每条证据必须能对上本次运行的 commit 与时间。
另两条同源禁令一并保留：只判产物文件存在不判它是不是这次产生的、拿实现者自述当证据。

**纯文档/纯方法类 Phase 的出口**（本任务大量属于这一类）：没有可运行产物时，验收 = 把产物交给一个没参与写的人，**照着这份产物真做一次**（按新标准写一张卡、按新方法跑一次流程、按新技能执行一个单元），交出的产物由下游接受。禁止退回成"检查条款齐不齐"。文档类证据必须含 `consumer-run/`（他做出来的东西）；没有它不算证据。

### 5 验收证据规范（卡的证据节只写三件；文件名与字段格式归 run-phase 唯一一处）

卡里只写三件：**这条 AC 要留哪一类证据、它证明哪几条需求、落点目录**。文件名与字段格式不写在卡里（那归 run-phase 一节，见改造点 8），避免同一规则两处写、两处漂移。

**一个 AC 一个目录，类型做子目录**（不造新 AC 编号——`spec.md` Appendix A 只有 `AC-ROUTE-007` 一个编号，拆出 `-A/-B/-C` 会造出 Appendix A 之外的 id，`--final` 会报 `ac-duplicate`）：

```
quality/evidence/<阶段>/<P编号>/acceptance/AC-ROUTE-007/
  doc-1/            这一条 AC 的第一份文档类证据
  flow-2/           这一条 AC 的流程类证据
```

一份索引，位置只有一个：`quality/evidence/<阶段>/<P编号>/acceptance/index.json`（**不是每条 AC 一个索引**），一条 AC 的每一类证据各一行：

`{ac, type, requirements:[], intent_refs:[], evidence_dir, verdict, run_at, commit}`

定位方式只有一条：给 AC 编号，查索引里该编号的全部行，按 `type` 进对应子目录。不许多套命名、不许把证据塞进评审报告、不许一个 AC 建一份索引。

**目录末段带 AC 编号与类型**（`AC-ROUTE-007/doc-1`），不带日期、不带执行者名字——日期与执行者只写在 `use.json` 与 `verdict.md` 的字段里。这样 `spec-analyze` 用 AC 编号就能落到确定目录。

**本次性对每一类都要求**（不只命令类）：每个证据子目录必须有 `use.json`，写明谁、何时、拿了什么真实输入（ref＋SHA）、做了什么、起止时间；`verdict.md` 写判者 id、独立性声明、判了什么、结论、限制、未覆盖。命令类另加 `receipt.json`（argv、cwd、exit、signal、timeout、运行身份），界面/接口/数据/文档/流程类按 run-phase 的类型表补齐各自必需件。没有 `use.json` 的证据一律不算本次产生。

**按验收类型留什么**：

| 类型 | 必须有的件 | 判"用起来了"看哪件 |
| --- | --- | --- |
| 命令/CLI | `receipt.json`＋`stdout.txt`＋`stderr.txt` | 真实 argv 与实际输出行；不只看退出码；空输出不算通过 |
| 界面 | 两尺寸截图＋`console.txt`＋`dom.txt` | 页面上能看到的变化，控制台无错 |
| 接口/API | `request.http`＋`response.json`＋`headers.txt` | 真实请求的真实响应，含错误分支 |
| 数据 | `before.json`＋`after.json`＋`delta.json` | 前后差异可复算 |
| **技能/Markdown/文档** | `before.md`＋`after.md`＋`diff.md`＋`consumer-run/` | 下一位只读 `after.md` 真做出东西；没有 `consumer-run/` 不算 |
| 流程/方法 | `trace.jsonl`＋`result.json`＋`consumer-run/` | 照方法跑完一轮，产物可指认 |

**需求反查链**：索引行必须声明这条证据证明了哪几条原始需求与意图（`requirements`、`intent_refs`，取自卡的需求承接表）。反查用一次性只读查询完成，不新增检查器；查不出对应行的 AC 记断链，断链的 Phase 不算完成。
这条链就是"每个验收能证明若干原始需求被实现"的落地形态：原始需求 → 意图 → AC → 证据目录，四段都能点开。

### 6 完成判据改成证据驱动

Phase 完成 = 下面五条同时成立：

1. 该 Phase 每条 AC 在 `acceptance/index.json` 有行；
2. 每行的 `evidence_dir` 有本条类型的必需件（按第 5 节表），且这些件由本次运行产生（`receipt.json` 的 commit 与时间对得上本次）；
3. 每行 `verdict` 为通过，且 `verdict.md` 的判者是未参与实现的独立子代理；
4. 需求反查无断链；
5. 没有 `planned`／`incomplete`／`unavailable` 未处置，或已写清 owner 与恢复条件。

同时保留一条人判，不许机械化：**这份证据能证明哪几条原始需求被实现了**——要具名回答，答不出按未完成。

明确禁止四种退化：文件存在即完成；目录非空即完成；`verdict.md` 由实现者自己写；把"没发生"写成"已完成"。

### 7 让新标准真正生效：八个改造点与 owner

| 改造点 | 改成什么 | owner | 生效判据 | 对 19 卡一致性的影响 |
| --- | --- | --- | --- | --- |
| `skills/spec-plan/templates/phase-template.md` | 按第 2 节重排节序：八块在前；验收节**保留原节名、只换内容与位置**（移到任务卡之后、改成使用回放，供 `spec-analyze` 块 A 继续读）；186 行验收节里 57 行工时预算降为可选读数，不进验收主体 | 本卡（模板是阶段写法的一部分） | 新写的卡照模板自然长出使用场景；`spec-analyze` 块 A 仍能按节名找到验收 | 旧卡过渡期只读兼容；门槛满足后整批重产（见「旧卡怎么办」） |
| `runtime/stage/stage-content-contracts.mjs` 必填字段 **（唯一强制点，必须进 `errors` 而不是 `field_gaps`）** | 卡内必填字段表新增"使用场景"（`Scenario / usage`）为**机器可判字段**：值必须含四槽（谁｜触发时点｜真实输入｜看到的变化），缺槽或出现通称即报错；不许退成散文段落。同时把动作缺失的兜底判据从"路径＋读写动词"改为"路径＋读写动词＋谁在何时用"。**关键**：现在的 `field_gaps` 不是强制点——它唯一的生产点是 `stage-content-contracts.mjs` 的 `facts.field_gaps`，而 `tools/cli/run-checks.mjs` 与 `tools/cli/stage-runtime.mjs` 对它 0 命中，`ok` 只由 `errors.length` 决定。所以缺使用场景必须 `errors.push(...)`，让 `validatePostPhaseContract` 返回 `ok:false`、调用方退出码非零 | 本卡 | 缺字段或槽不足时 `validatePostPhaseContract` 返回 `ok:false` 且调用方非零退出；实施时**必须拿一张缺该字段的真实卡跑出红**再改绿 | 旧卡按原判据只读；新字段只对新形状卡强制 |
| `tools/cli/check-phase-acceptance.mjs` 验收识别 | **只换位置，不放行空**：读器接受 `### 验收` 出现在任务卡之后（原实现从 `##` 起截断，需按新位置继续读），**`0 rows` 在任何模式都继续判死**，不做"没有验收节也通过"的放宽。撤掉上一版"phase 模式 `0 rows` 不判死"的写法——那会给"整段验收删掉"开门，与本卡"六件一件不砍"自相矛盾 | 本卡 | 移走验收节的卡仍退 2；换位置但不删节的卡正常读出六件 | 19 卡现有 6 件全部继续可读，不重写 |
| `tests/contract/phase-author-first-card.test.mjs`<br>`tests/contract/p8-method-readback.test.mjs` | **删掉限制性校验**：把"18 个卡内字段""六件固定六个名字"这类按条数/按字面锁死的断言删掉，改成"字段表含使用场景且非空""验收节可读且六件齐即可"的实质断言。不再走 TCR 迁就固定条数 | 本卡 | 加字段不再撞固定条数；断言仍能抓住"字段全缺" | 断言减少的是条数锁，不是抓假绿的能力 |
| `skills/wh-review/contracts/unit-card.md`＋共用十一问第 1 问 | 第 1 问从**问句**改成**强制产出**：必须逐条列"本卡承接的意图 → 卡里哪一行兑现 → 哪一行没兑现"；缺这一节不判已审。同时把 `tests/contract/review-materials-contract.test.mjs:247` 与 `tests/contract/ui-stage-review.test.mjs:130` 按条数锁死十一问字面的断言改成"第 1 问存在强制产出形状"的实质断言（删限制性校验，不迁就） | 本卡（P7 扩容） | 任一审查原件里能找到逐条意图对齐表（三列：意图／兑现行／未兑现行） | 旧审查原件只读保留、不回溯重开；新审查按新形状 |
| `skills/unit-kernel/references/review-protocol.md` 覆盖判据 | 现只写"没有覆盖的空发现，不判已审"，没定义"只读卡没读意图"算不算覆盖。改成：**`intent_translation` 未读的审查不判已审**；覆盖必须逐份材料自报 read/unread，不许只报聚合 | 本卡（P7 扩容） | 只读卡的审查不能标"已审"；覆盖行缺逐份读数即判未覆盖 | 十九张卡已过的审查不回溯重开，只影响新审查 |
| 审查结果形状（`skills/wh-review/contracts/unit-card.md` 的结果卡） | 每条 finding 必须带 `requirement_ref` 或 `intent_ref`，指回它伤的是哪条需求或哪条意图；在结果卡里加一行，不新增公共命令、不新增 schema | 本卡（P7 扩容） | 审查原件里出现无需求/意图锚的 finding 判不合格 | 旧原件只读保留 |
| **8 `skills/run-phase/SKILL.md` 的五处缺口（执行面，本卡写集内）** | 补五处：①「第 4 步」开头加**测试环境检查**（runner 可执行、依赖已装、真实输入可读、环境失败与目标失败可区分，缺一项停该面）；②「角色」表下加**测试 brief 内容**（受影响 file/case 集合、字面命令、真实输入路径、该 Phase 的验收条目、回执落点，缺一项不许派）；③「第 9 步」末加**回报形状三行**（做成了什么／证据索引在哪／未闭环几条带 owner）；④新增一节**证据：放哪、叫什么、证明什么**（文件名规则与字段格式的**唯一一处**，卡里只留指针）；⑤「第 5、6 步」加 **验收 = 下游接受**与**下游角色**（下游可以是同父派出的子代理，但不能是写产物的人；接受记录要有具体动作与产物路径） | 本卡（P7 扩容；正文由 run-phase owner 只读消费） | 执行子代理只拿卡＋run-phase 就能做完并交回被下游接受的产物与证据；五处任一缺失即判未接 | P2/P16 的既有写入集不变，本卡只在其中补这五处；不改步骤号、不改 `steps.json` |

写集问题（必须正面回答，不许回避）：
- 现状是这八个改造点涉及的文件各有自己的 index 写入集 owner（`phase-template` 归 P8/P9/P14、`unit-card.md` 归 P10、`review-protocol.md` 归 P2/P10、`run-phase/SKILL.md` 归 P2/P16），`stage-content-contracts.mjs` 与 `check-phase-acceptance.mjs` 在 19 行里 0 命中；P7 现行只有 `skills/phase-maker/SKILL.md`、`skills/spec-plan/SKILL.md` 两行。且 `P8-reader-compatibility.md:285` 与 `P9-task-standard-and-planning-chain.md:318` 明文禁止改 `stage-content-contracts` 与 `check-phase-acceptance`。
- 三条路：新开一个 owner Phase（另起一张卡，代价是多一个阶段与一条依赖边）；改 P8/P9 的边界句（代价是动两张已审查过的卡的边界，需要它们原 writer 同批改一行）；P7 扩容（代价是 P7 从"改两份方法"变成"改两份方法＋八个改造点"）。
- 选 **P7 扩容**，并做两件配套：① 本卡「改动前」明文废掉原文"不改模板、步骤表、检查器、索引模板或冻结测试"这句禁令（替换为"改模板与八个改造点，按需删掉限制性校验，改前留原字节与失败原件"）；② 由 lead 出一行裁决，授权 P8/P9/P10/P16 各把禁改句或边界句改成"由 P7 改，本卡只消费"，各自的原 writer 执行，本卡不改它们的正文。**执行面必须进写集**：用户要的是"执行子代理拿卡＋run-phase 就能做完"，run-phase 不改这条就永远不成立，所以 run-phase 五处缺口是本卡目标的一部分，不是别人的活。
- 对旧卡的一致性影响写清：**旧卡不是永久保留**。旧卡在新标准生效前按原判据只读兼容（不改字节、不改节序、不重取审查），但这只是过渡；验证通过后整批移除旧卡、按新标准逐张重跑 phase-maker 重新产出（门槛与执行者见「旧卡怎么办」）。

**授权原文一行（可追溯，来源是 lead 2026-12-01 的决定，不是仓内既有原文）**：

> lead 2026-12-01（**唯一有效版；此前卡内与机制方案里出现的其它授权措辞一律作废**，作废原因：那些版本少列了 run-phase 执行面与审查三处，按旧版实施会达不到"拿卡＋run-phase 就能做完"）：P7 扩容覆盖 `phase-template.md`、`stage-content-contracts.mjs` 必填字段（且缺字段必须进 `errors` 让 `ok:false`）、`check-phase-acceptance.mjs` 验收识别（只换位置，不放行空）、冻结测试里的限制性断言、`wh-review` 合同与共用十一问第 1 问、`review-protocol` 覆盖判据、审查结果形状、`run-phase/SKILL.md` 五处执行面缺口；凡是为迁就固定条数而妥协设计的限制性校验，一律删掉而不是迁就；P8/P9/P10/P16 只做"由 P7 改、本卡只消费"的边界句替换，各自写集与 AC 不变。

依据是项目规则"跨 Phase 只核本 Phase 声明写集"：P7 单方面改 P8/P9 的卡会越界，所以那两行由各卡原 writer 做必要 hunk；本卡只消费那两行被改成的结果。这一行随卡交回时必须保留原文，后续任何实施者按它判断这次扩容是否被授权，不用回头猜。

用户 2026-12-01 已明确：这一轮改完 P7 **不再重审**。所以本卡不再要求为本次改动另开审查轮，也不把"再审一次"写进任何完成条件；审查侧的三处改造（改造点 5–7）由本卡的实施内容承担，不靠追加审查来确认。

### 7a 改造点 5–7 解决的是哪个已实测缺陷

**缺陷**：审查者拿到意图材料却没读，只挑"卡写得好不好"，不判"有没有对齐用户意图"。

依据是 lead 2026-12-01 实测的一组数字，直接引用：

| 项 | 实测值 |
| --- | --- |
| 本轮新 P7 真实五源外审收回意见 | 34 条（3 blocking / 25 major / 6 minor） |
| 锚在 `01-unit_material.md`（卡正文） | 32 条 |
| 锚在 `04-context_packet.md` | 1 条 |
| 锚在 `03-source_refs.md` | 1 条 |
| **锚在 `02-intent_translation.md`** | **0 条** |
| 四路 completed 源 coverage 里 `intent_translation` | **全部 undetermined** |
| 34 条意见里有**结构化需求锚**（`requirement_ref`／`intent_ref` 字段）的 | **0 条**（其中 9 条正文里提到过 AC/FR 编号，但不是结构化锚） |

这组数字同时说明三件事，正对应改造点 5、6、7：

1. 意见全部聚在"卡正文"，意图材料 0 条命中 → 第 1 问是问句，可以被跳过。**改造点 5** 把它改成逐条强制产出（意图 → 兑现哪一行 → 哪一行没兑现），缺这节不判已审。
2. `intent_translation` 在四路 coverage 里全是 undetermined，但审查仍出了结论 → "覆盖"没有定义到"只读卡算不算覆盖"。**改造点 6** 把 `intent_translation` 未读定为不判已审，并要求逐份自报 read/unread。
3. 34 条意见里有结构化需求锚的是 0 条（9 条只在正文提到编号）→ findings 无法反查。**改造点 7** 要求每条 finding 带 `requirement_ref` 或 `intent_ref`。

为什么这三条不能只靠"写得更好"解决：它们都是**产出形状**问题。问句可以答一句"兑现了"，强制产出答不了；聚合覆盖可以写"已覆盖全部材料"，逐份 read/unread 写不了假；无锚 finding 只能描述现象，带锚 finding 必须指出伤了哪条需求。形状比措辞更难糊过去。

与第 4、5 节的关系：卡侧的"验收 = 一次真实使用回放"管的是**做出来有没有用**，审查侧这三条管的是**审的时候有没有判意图**。两件事都要有，缺一件就回到"检查全过、业务没实现"。

### 7b 旧卡怎么办：验证通过后整批移除、按新标准重跑

旧卡不是永久保留，也不是逐张手改。用户 2026-12-01 已明确：**P7 开发完成，并且重写 P12 后能明确说质量非常高，就可以移除所有旧卡，然后重新执行每个 phase 的 phase-maker 逐张产出。**

| 项 | 内容 |
| --- | --- |
| 验证门槛（两个都要满足） | ① 本卡（P7）开发完成：八个改造点全部落地、四条验收各有真实证据；② 用新标准重写 P12，并由独立子代理照重写后的卡真做完第一步、产物被下游接受，判者写"质量非常高" |
| 门槛满足后做什么 | 移除 `phases/` 下全部旧卡（P1–P19），按新标准**逐张重跑 phase-maker** 重新产出，产出顺序按 `phases/index.md` 的依赖列 |
| 谁触发 | lead 在门槛两条都满足后触发；不由实施者自行判断提前移除 |
| 移除前必须留什么 | 每张旧卡的原字节、SHA、原审查原件、原首判结论一并留在任务库（`quality/reviews/`、`quality/evidence/`），旧卡正文不留第二份工作副本 |
| 不得怎么做 | 门槛未满足就删旧卡；边删边改（应按新标准整张重产，不修补）；把"旧卡删了"当成本 Phase 完成的证据 |
| 过渡期怎么读 | 门槛未满足前，旧卡按原判据只读兼容：不改字节、不改节序、不重取审查；新强制点只影响新形状卡 |

为什么可以整批重产而不是逐张补：19 张卡都是同一套旧标准长出来的，逐张补会留下 19 套"半新半旧"的形状，比整批重产更难维护；且旧卡的审查原件与首判结论已经留存，事实基础不因删卡丢失。

### 8 原 P7 的真要求逐条落点

重写不丢原要求；下表每条都能在新卡找到落点，删掉或降级的在最后一列写明真实作用被谁接走。

| 原要求（旧卡位置） | 新落点 | 处理 |
| --- | --- | --- |
| 唯一写法归口在计划方法 | 第 1、2 节 + 计划方法正文 | 保留 |
| 原入口八步仍可执行 | 「原八步与唯一归口怎样保持」 | 保留（压缩） |
| 首读符号、首改路径可定位 | 「第一次用走哪条路」三步 | 保留（从写给判者改为写给使用者） |
| 首卡回读六项与三账 | 「原八步」末段 + 任务卡「动作」 | 保留（六项作回读，不再当卡的主干） |
| 本地去重、N-013 | 任务卡「动作」与「测试层级」；原结论复用 | 保留 |
| 索引纯指针、写入集只由索引行声明 | 「机器字段」写入集指针；不改索引 | 保留 |
| 写集与依赖、前后写主 | 「每个文件由谁改」表 | 保留 |
| 轻档保全（small 目录与内部结果） | 「每个文件由谁改」的 DO NOT TOUCH 行 | 保留 |
| 原需分母 26 条 | 「设计必须逐条有源」+ 需求承接表 | 保留 |
| 077 的承接项（P7 相关 4 处：P7 只写"不删 phase-maker"缺关闭依据、步骤表无人改、边界缺依据） | 「每个文件由谁改」写明本卡改 `workflows/build-plan/steps.json` 的归属，并在需求承接表写"不承接：归 Px" | 保留并补齐 |
| 四个受控坏例 | 「要抓住的四件坏例」 | 压到 4 行 |
| 五类坏返回 | 删除 | 作用由「验收 = 使用回放」接走：坏返回只会表现成"照卡做不出来" |
| 活动分钟估算与预算字段 | 删除硬性要求 | 作用由 P14 估算消费者接走；卡里留可选读数 |
| 八类影响面 | 删除 | 作用由「每个文件由谁改」的边界列与依赖列接走 |
| 实物供件四要素 | 压到「开始前读什么」的时点列 | 保留（压缩） |
| 回读最小六项同义正文留入口 | 只在计划方法写一次 | 保留（去重） |

## 原八步与唯一归口怎样保持

原锚 `八步` 与标题仍在，八个编号连排，每步只写动作、产物、失败、下一步：
读输入、定全局设计、切 Phase、写契约头、写写集、写任务卡、渲染索引、回读。

第 6 步（写任务卡）改成先写"这件事怎么干"，再写验收回放；回读一步改成"给没参与写的人一张真实卡，让他照卡做完第一步并交产物"，答不出就补卡或补输入。

唯一归口：完整的阶段写法正文只住 `skills/spec-plan/SKILL.md`；`skills/phase-maker/SKILL.md` 只留八步动作、角色与指针，不再留第二份同义规则。两处同义即缺陷，按原判据处理。

**要抓住的四件坏例**（各一行，判者照此指认）：

- 删掉实际动作只留字段 → 卡里第一处改动无法成立。
- 只留卡不登记索引行 → 下游拿不到权威。
- 把真实依赖改成不存在的编号 → 缺供件与首个受损调用可点名。
- 把"没有外部使用者"写成"暂无使用者" → 按编造场景判不合格。

## 开始前读什么？

| 原件或锚点 | 本卡用途 | 读取时点 |
| --- | --- | --- |
| [正式背景](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-023-p7-background-build-plan-inputs.md)、[正式 context](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-contexts/artifacts/2026-11-30-024-p7-context-build-plan-inputs.json)、[执行契约](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/2026-11-30-005-execution-contract-five-designers.md) | 原需、角色与写权限 | 接手 |
| [使用导向调研](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/usage-audit/2026-12-01-p7-usage-oriented-redesign-research.md)、[条款抽取](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/usage-audit/2026-12-01-p7-clause-extract.json)、[标准审计](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/usage-audit/2026-12-01-usage-standard-audit.md) | 现状实测、57 条条款取舍、三处最小修改点 | 写卡前 |
| [计划方法](../../../skills/spec-plan/SKILL.md)、[原入口](../../../skills/phase-maker/SKILL.md#八步) | 要改的两份正文与现状缺口 | 动笔前 |
| [Phase 模板](../../../skills/spec-plan/templates/phase-template.md)、[索引模板](../../../skills/spec-plan/templates/index-template.md)、[run-phase](../../../skills/run-phase/SKILL.md) | 模板节序基线、run-phase 缺口、写入集规则 | 改模板前 |
| [材料契约](../../../runtime/stage/stage-content-contracts.mjs)、[验收读器](../../../tools/cli/check-phase-acceptance.mjs) | 必填字段、prose 兜底、验收识别、0 rows 判死 | 改机器点前 |
| [首卡冻结测试](../../../tests/contract/phase-author-first-card.test.mjs)、[六件读回测试](../../../tests/contract/p8-method-readback.test.mjs) | 原字面与断言 | 改测试前 |
| [产品原则·验收](../../../specs/Principles/acceptance.md)、[意图](../../../specs/Principles/intent.md)、[强制点](../../../specs/Principles/enforcement.md) | 假绿、逐字进设计、机制必须有强制点 | 全程 |
| [规格](../../spec.md#实现设计全局权威)、[索引](../index.md#execution-index)、[决策日志](../decision-log.md) | 全局目标、写入集权威、需求正本 | 开工与交回 |
| 前序供件：[P3](P3-kernel-consumers.md#这一-phase-交出什么)、[P6](P6-spec-writing.md#下一消费者拿什么继续) | 共用规则与已判规格标准的当前字节 | 当前设计；未来实交后复读 |

## 每个文件由谁改，先做什么？

机器写入集仍以 `phases/index.md` 的 P7 行为唯一权威（现为 `skills/phase-maker/SKILL.md`、`skills/spec-plan/SKILL.md`）。下表是本次扩容后逐文件的责任与顺序；未并入 index 行前只准备、不动字节。

| 文件 | 改动及消费者 | 前后写主与依据 |
| --- | --- | --- |
| [计划方法](../../../skills/spec-plan/SKILL.md) | 八块骨架、分工线、使用场景、验收回放、证据与完成判据；阶段作者与普通规格作者消费 | 阶段六先交规格归口后的当前字节，本卡后写；阶段九建任务标准新家后写最窄指针 |
| [原入口](../../../skills/phase-maker/SKILL.md) | 八步动作、角色自派、首卡回读编排；只留指针 | 阶段三先交最小新规，本卡后改本地表达 |
| [Phase 模板](../../../skills/spec-plan/templates/phase-template.md) | 节序重排、验收降为附节、预算降为可选读数 | 本卡改；P8 只做读兼容，P14 只消费估算段 |
| [材料契约](../../../runtime/stage/stage-content-contracts.mjs) | 必填字段加"使用场景"且**缺字段进 `errors`（不是 `field_gaps`）**；prose 兜底加"谁在何时用" | 本卡改（扩容）；P8、P9 只消费，不写 |
| [验收读器](../../../tools/cli/check-phase-acceptance.mjs) | 只接受附节位置（任务卡之后的 `### 验收` 继续读）；**`0 rows` 任何模式仍判死** | 本卡改（扩容）；P8、P9 只消费 |
| [首卡冻结测试](../../../tests/contract/phase-author-first-card.test.mjs) | 删掉按数量/次序/字面锁定的断言，保留能抓假绿的行为断言 | 本卡改；删前留原字节与原断言 |
| [六件读回测试](../../../tests/contract/p8-method-readback.test.mjs) | 六件到五问的映射；删掉按条数锁死的断言 | 本卡改；P8 只读消费 |
| [审查合同](../../../skills/wh-review/contracts/unit-card.md)＋共用十一问第 1 问 | 第 1 问改成逐条意图对齐的强制产出；结果卡每条 finding 带需求或意图锚 | 本卡扩容改；wh-review owner 只读消费 |
| [审查协议](../../../skills/unit-kernel/references/review-protocol.md) | 覆盖判据：`intent_translation` 未读不判已审，需逐份自报 read/unread | 本卡扩容改；内核 owner 只读消费 |
| [十一问条数测试](../../../tests/contract/review-materials-contract.test.mjs)、[UI 面条数测试](../../../tests/contract/ui-stage-review.test.mjs) | 删掉按条数锁死十一问的断言，改成第 1 问强制产出形状的实质断言 | 本卡改；只读消费方不变 |
| [临时资源生命周期测试](../../../tests/contract/phase-scratch-lifecycle.test.mjs) | **删掉 `:168-171` 的 18 字段精确顺序锁**（`expectedFields` 数组 + `toEqual`）及其对 HEAD 基线的同构比对；保留同文件其它行为断言（scratch 只回收 scratch、外部 capture 保留） | 本卡改；删前留原断言与原字节 |
| [run-phase 执行方法](../../../skills/run-phase/SKILL.md) | **五处缺口**：测试环境检查、测试 brief 内容、回报形状、证据规范唯一一处、验收 = 下游接受＋下游角色 | 本卡扩容改（改造点 8）；P2/P16 写集不变，只读消费 |
| [步骤表](../../../workflows/build-plan/steps.json) | 第 6 步声明的技能锚不变；若文档形状变化影响读取，只在原地改一行指针 | 077 原归属未定，本卡只声明"由本卡改"并写依据，不改其它步骤 |
| **DO NOT TOUCH** | `workflows/make-decision/flows/small` 全部字节与相同输入内部结果；`spec.md`、`phases/index.md`、`workflows/build-plan/steps.json` 除第 6 步指针外的行 | 共享冲突回 lead 与原 writer；不静默回退 |
| **删锁原则（不是禁止改动）** | 删除**按数量、按次序、按字面锁定**的断言（18 字段精确顺序、十一问恰好 11 条、六件固定六个名字、开工五列字面等）；保留**能抓假绿的行为断言**（空输出不算通过、旧证据不能顶新一轮、缺件必须具名失败） | 删前留原断言、原字节与红的结果；不许为迁就限制性断言去改设计 |

## 怎么验证？

只跑受影响最小集，并把"结构事实"与"被用起来"分开判断。

| 面 | 具名命令或观察 | 只证什么 |
| --- | --- | --- |
| 本卡仍可被读器消费 | `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P7-phase-writing.md` | 验收节可读；不证新标准生效 |
| 首卡冻结字面 | `node --test --test-name-pattern='ORACLE-PLAN-FIRST 首卡方法' tests/contract/phase-author-first-card.test.mjs` | 首卡词与五列；现基线本来通过 |
| 六件读回 | `node --test tests/contract/p8-method-readback.test.mjs` | 六件读取与拒绝仍成立 |
| 材料契约 | `node tools/cli/run-checks.mjs --material-root specs/delivery-quality-routing-cost-20261130` | 任务卡字段与 prose 形状 |
| **必填字段真有强制力（B1）** | 拿一张缺 `使用场景` 的真实卡跑 `validatePostPhaseContract`：改前 `ok:true` 只多 `field_gaps`，改后必须 `ok:false` 且 `errors` 里有具名项 | 只有 `ok:false` 才算强制点落实；`ok:true` 即判未完成 |
| **验收节只换位置不放行空（B2）** | 对一张只有 `## 机器字段` 的卡跑 `check-phase-acceptance --phase` | 必须退 2；退 0 说明又被放宽，撤掉 |
| **新标准更好（主判）** | 见「新标准更好的验证方案」 | 只有这一行能支持"更好"，其余只作前置 |

## 新标准更好的验证方案

做法固定，三次对照，禁止用字数、节数或关键词比例当判据：

1. **取真卡**：从 `phases/index.md` 取一张最小、未开工的卡（建议 P12），保留原字节。
2. **新标准重写**：由没参与本卡写作的人按新骨架重写这张卡；写下他每一处"卡住"（第几行、缺什么）。
3. **陌生人真做**：再派一个没参与写卡与重写的子代理，只给重写后的卡与 run-phase，让他**实际做完第一步并交出产物**（不要求做完整个 Phase）。记录三件：卡在第几行、缺什么、产物被下游接受还是退回。
4. **旧卡对照**：同一任务、同一输入，让另一个同条件子代理照原卡做第一步，同样记录三件。
5. **判据**：新版能做完且产物被接受、旧版做不完或产物被退回，才算新标准更好；两版都做不完则新标准未达标，回本卡改。一次样本不构成统计，但足以证伪——按 P-010 一条验收只要能抓住"根本没做"就够。

禁止的替代判法：数新卡有几个"谁用"、比两版字数、查关键词出现次数、看节标题是否齐全。这些都属于"只能靠数数或比例判"，不是验收。

## 失败了怎样恢复？

- 独立子代理照新卡做不出第一步：停该卡的标准改动，回本卡 writer 补同对象，保原缺口原文与卡在的行号。
- 模板改完旧卡读不动：停模板改动，回原字节；旧形状按原判据只读兼容，不静默放宽。
- 机器点改完全仓红：先分清"旧形状兼容"与"新字段强制"两条路径，恢复旧路径原判据，只让新形状走新判据。
- run-phase 五处没改完就想收工：判未接。用户要的是"拿卡＋run-phase 就能做完"，执行面不改这条永远不成立，不许把五处留给下一张卡。
- 冻结测试因加字段或加问而红：**先判断红的是不是限制性校验**。按数量、按次序、按字面锁死的断言（"18 个卡内字段及其精确顺序""十一问恰好十一条""六件固定六个名字"）属于为迁就测试而限制设计的校验，按用户 2026-12-01 指令直接删掉或改成实质断言；删之前留原断言、原字节与红的结果。只有真正护住"抓假绿"能力的断言才保留。
- 必填字段只进 `field_gaps` 不进 `errors`：等于没有强制点（`run-checks` 与 `stage-runtime` 对 `field_gaps` 0 命中，`ok` 只由 `errors.length` 决定）。发现只多 gaps 而 `ok` 仍 true，即判该改造点未完成，回契约改 `errors.push` 并用缺字段真卡跑红。
- 验收读器被放宽成"没有验收节也通过"：立刻撤掉。`0 rows` 在任何模式都退 2；换位置可以，放行空不可以。
- 共享字节冲突（他人同时改同文件）：只停共享路径，回 lead 与原 writer；不整份 checkout 覆盖别人的工作。
- 需要改 AC、范围或验收判据：交原决定人，本卡不改 `spec.md` 的产品承诺。

## 下一消费者拿什么继续？

下一位取四件：新标准正文当前字节、模板与八个改造点的当前字节、一次真实试写的产物与判者原件、一批按新形状复核的真实审查原件。
P8 消费模板供件做读兼容；P9 接方法主文件的指针；P10 普通规格作者直接用新骨架交卡；P14 取估算段（预算已是可选读数）；P19 只汇各阶段原判。
未闭环项（八个改造点的 index 归属、P8/P9/P10/P16 边界句那一行裁决、旧卡整批重产的门槛）随交接写清 owner 与恢复条件，不由下一位补功能。

## 每张任务卡怎么写？

本卡只有一个可观察增量：让新标准真的生效并被用起来。

本卡按**开发范围与验收范围**切成 7 个任务，一个任务 = 一个能独立开发并独立验收的增量：做完一个就跑它自己的验收，过了再进下一个。
本卡四个改造点验收（`AC-ROUTE-007` 那四条）覆盖全部任务；每个任务的「验收范围」是那四条的**子集**，不凭空多出 AC。审查与终末验收仍按 Phase 一次，不因拆任务加轮次。

**首次执行特例（如实记录，不是常规）**：本阶段的实际实施在 2026-12-01 一次连续执行里走完了下面七个任务的全部开发，未按任务逐个停下等验收；这是本卡第一次执行时的做法，**不是**后续执行的标准。后续按本卡执行时必须逐个任务做、逐个验收、逐个交回。按任务回填的实际结果见每个任务「完成」字段与 `quality/evidence/build-plan/P7/acceptance/index.json`。

本卡按**开发范围与验收范围**切成 7 个任务，一个任务 = 一个能独立开发并独立验收的增量：做完一个就跑它自己的验收，过了再进下一个。
本卡四条改造点验收（`AC-ROUTE-007`）覆盖全部任务；每个任务的「验收范围」是那四条的**子集**，不凭空多出 AC。审查与终末验收仍按 Phase 一次，不因拆任务加轮次。

**首次执行特例（如实记录，不是常规）**：本阶段的实际实施在 2026-12-01 一次连续执行里走完了 7 个任务的全部开发，未按任务逐个停下等验收；这是本卡第一次执行时的做法，**不是**后续执行的标准。后续按本卡执行时必须逐个任务做、逐个验收、逐个交回。按任务回填的实际结果见每个任务「完成」字段与 `quality/evidence/build-plan/P7/acceptance/index.json`。

### 任务 1：标准正文写成八块骨架与分工线，写卡人照它能排出一张卡

为什么做：现在写卡人只会填可检查的字段，卡长成结构完整、语义空洞；标准里交付与检查混写，八步第 6 步的顺序 8 项里 5 项是检查件。
谁在什么时候用：`p7-next-phase-author`｜build-plan 第 6 步动笔写下一张阶段卡之前｜`skills/spec-plan/SKILL.md` 与 `skills/phase-maker/SKILL.md`｜看到八块骨架与分工线，能照它排出下一张卡｜不改产品代码、不改其它阶段卡
交付什么：一份使用导向的阶段写法标准：八块骨架、分工线、使用场景四槽字段、验收=一次真实使用回放六件、证据三件、完成判据五条、任务怎么切；外加原入口八步只留动作与指针。
不做什么：不改产品代码；不重写其它 18 张旧卡；不新增检查器；不重排别的 Phase 的 Task 编号。
前置：P3 共用规则与 P6 唯一规格标准的实际交回字节；缺件只停相应面。
怎么做：在计划方法里建立「阶段卡八块骨架与分工线（唯一写法）」一至七节；把 phase-maker 八步第 6 步与回读改成动作加指针，完整写法指回 spec-plan。
怎么验收：人读核：`skills/spec-plan/SKILL.md` 的七节逐节可读、每节只讲一件事；`skills/phase-maker/SKILL.md` 八步仍 8 条且第 6 步只有动作与指针。机器核：`node --test tests/contract/four-skill-wiring.test.mjs` 与 `phase-contract-prose`。
证据：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/flow-1/trace.jsonl` 里「改造点 7／7b」两行，含文件 sha256 与行号。
下游（含何时停）：P8 取模板供件做读兼容、P9 接指针、P10 直接用新骨架；缺件回原提供者。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-WP03、CARD-WP10；N-007、N-010；FR-ROUTE-017、FR-ROUTE-020；AC-ROUTE-007。
- **输入**：P3/T001 供共用规则与通用导航当前字节；P6/T001 供唯一规格标准。缺件回原提供者，不编超时默认。
- **文件 / 符号**：owner=未指派，lead 在 build-code 前指派；`skills/spec-plan/SKILL.md`、`skills/phase-maker/SKILL.md`；符号为 `## 阶段卡八块骨架与分工线（唯一写法）` 与 `## 八步` 两个节标题。
- **动作**：本任务开发范围：只改这两个文件。在计划方法建立八块骨架（含开工就绪表）、分工线与 run-phase 的分工表、使用场景四槽字段与三条禁令、验收六件与两条反假绿停手线、证据三件、完成判据五条、任务怎么切一节；把 phase-maker 第 6 步改成动作加指针，第 8 步读回加四槽。
- **使用场景**：`p7-next-phase-author`｜build-plan 第 6 步动笔前｜`skills/spec-plan/SKILL.md` 与 `skills/phase-maker/SKILL.md`｜看到八块骨架与分工线，能照它排出下一张卡｜不改产品代码、不改其它阶段卡
- **输出 / 失败**：写卡人照标准能排出八块并按序落；phase-maker 不再有第二份同义规则。失败信号：两处仍各写一份完整规则、或指针指向不存在的节。
- **边界 / 禁止改动**：`skills/run-phase/SKILL.md` 正文归任务 5，本任务不碰；DO NOT TOUCH `workflows/make-decision/flows/small` 全部字节；`spec.md` 除追踪表 6 行外不改、`phases/index.md` 不改。
- **依赖**：P3、P6
- **测试层级 / 技能**：材料方法消费；主方法 testing-system-blueprint，按 backend-testing 的行为证伪设计；无页面或真实库操作。
- **场景 / 夹具或服务**：两份方法正文的真实字节；坏例：phase-maker 恢复成写完整规则（应红）、spec-plan 指针指向不存在的节（应红）。无外网。
- **RED/GREEN 门禁命令**：node --test tests/contract/four-skill-wiring.test.mjs
- **预期退出码**：RED nonzero（改前：phase-maker 恢复成写完整规则时 `four-skill-wiring` 的节结构断言失败）；GREEN 0（同一测试通过）。
- **RED 目标失败**：ORACLE-ROUTE-007；目标断言「七节可读且 phase-maker 第 6 步只有指针」在改前失败；改前读数 19 卡正文 10982 行、17 个卡内字段里只有「动作」在讲做什么（11639 字节 / 1112117 = 1.05%）。
- **GREEN 判定器**：ORACLE-ROUTE-007；同一测试退出 0 且七节逐节可读、phase-maker 第 6 步只有指针。
- **证据**：`flow-1/trace.jsonl` 的「改造点 7」「改造点 7b」两行（含文件 sha256 与行号）；`command-1/after-test-matrix.txt` 的 `four-skill-wiring` 与 `phase-contract-prose` 两行。
- **覆盖上限**：不证明模板或机器点生效（那是任务 2、3）；不证明旧卡已重产。
- **停止 / 恢复**：指针指向不存在的节回本卡 writer 补同对象；范围或判据变动交 lead 回原 owner。
- **完成**：前置（不作完成条件）：两份方法正文可读。完成条件（只写效果）：写卡人照 `skills/spec-plan/SKILL.md` 七节能排出八块；`four-skill-wiring` 8 pass / 0 fail、`phase-contract-prose` 49 passed。**本次已作为连续执行完成**。

### 任务 2：模板按八块节序重排，验收节改成一次真实使用回放

为什么做：模板是作者真正打开的那份；它现在的验收节 186 行里有 70 行在讲工时预算，写卡人照着写出来的卡只能被检查，不能被使用。
谁在什么时候用：`p7-next-phase-author`｜打开模板照着写下一张卡时｜`skills/spec-plan/templates/phase-template.md` 与 `skills/run-phase/SKILL.md`｜看到八块按序、验收节在任务卡之后且是一条回放｜不改读器、不改验收节名字
交付什么：一份按八块节序排好的模板：交付背景在前、需求承接表带使用场景列、使用场景独立一节、任务卡 9 问含使用场景字段、验收节保留原节名并改成一次真实使用回放、预算降为可选读数。
不做什么：不改验收节的名字（`spec-analyze` 块 A 与读器都按名字读）；不删掉碰页面六项与开工就绪表五列；不把可选读数写成 `### 验收…` 标题。
前置：任务 1 已建立的八块骨架；缺它只停本任务。
怎么做：按八块顺序重排节；验收节移到任务卡之后并把内容换成回放六件＋「证明哪几条需求」；预算小节降为四级可选读数；任务卡字段表加使用场景行；选节表与必填节数按新形状改准；加「每条 AC 一个小节」与切任务三条禁令。
怎么验收：人读核：模板从上到下节序与八块一致；验收节名字是 `## 这一 Phase 怎么验收？` 且每条 AC 是 `### 验收 <N>：…`。机器核：`phase-scratch-lifecycle` 24 passed、`n11-plan-quality` 19 passed；对模板自身跑读器应为 `0 rows` 退 2（模板不含真 AC，不是通过）。
证据：`flow-1/trace.jsonl` 的「改造点 1」各行，含 `### 验收 <N>` 与使用场景字段行号；`command-1/checker-b2-probe.txt` 的模板那一段。
下游（含何时停）：P8 取模板供件做读兼容；P9 接指针。缺件回本任务。

**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-WP03、CARD-WP10；N-007、N-010；FR-ROUTE-017；AC-ROUTE-007。
- **输入**：任务 1 交回的 `skills/spec-plan/SKILL.md` 八块骨架；模板现有字节与各节行位。
- **文件 / 符号**：owner=未指派；`skills/spec-plan/templates/phase-template.md`；符号为节标题 `## 这一 Phase 怎么验收？` 与 `### 开工就绪表`。
- **动作**：本任务开发范围：只改模板。按八块顺序重排二级节；把验收节移到任务卡之后、内容换成一次真实使用回放；把 70 行工时预算降成四级可选读数；任务卡字段表加 `使用场景` 行；每个任务卡加「开发范围＋验收范围」判据与切任务三条禁令。
- **使用场景**：`p7-next-phase-author`｜打开模板照着写下一张卡时｜`skills/spec-plan/templates/phase-template.md`｜看到八块按序、验收节在任务卡之后｜不改读器、不改验收节名字
- **输出 / 失败**：作者照模板能长出使用导向的卡；验收节名字不变、位置在任务卡之后。失败信号：读器对模板读成 1 行（把预算当 AC）、或新卡读成 0 行。
- **边界 / 禁止改动**：不改模板里 `card05-author-example:*`、`scratch-lifecycle-example`、`authoring-sample:*` 三组机器标记的字节；`### 开工就绪表` 五列与 `首卡公开入口`／`读回` 两处 tokens 保留（缺表 `stage-runtime` 抛 `ORACLE-PHASE-READINESS`）。
- **依赖**：T001
- **测试层级 / 技能**：材料方法消费；主方法 testing-system-blueprint；无页面操作。
- **场景 / 夹具或服务**：模板真实字节；坏例：把预算小节写回 `### 验收…`（读器应把它当 AC 并报缺六件）、删掉开工就绪表（`stage-runtime` 应抛 `ORACLE-PHASE-READINESS`）。
- **RED/GREEN 门禁命令**：node ../node_modules/vitest/vitest.mjs run tests/contract/phase-scratch-lifecycle.test.mjs
- **预期退出码**：RED nonzero（改前：模板使用场景字段行断言失败）；GREEN 0（同一测试通过）。
- **RED 目标失败**：ORACLE-ROUTE-007-TEMPLATE；目标断言「模板任务卡字段含使用场景且四槽非占位」在改前失败；改前模板验收节 186 行、预算占 70 行。
- **GREEN 判定器**：ORACLE-ROUTE-007-TEMPLATE；同一测试 24 passed；模板自身跑读器为 `0 rows` 退 2（正确：模板不含真 AC）。
- **证据**：`command-1/checker-b2-probe.txt`（模板段）与 `flow-1/trace.jsonl`「改造点 1」；`after-test-matrix.txt` 的 `phase-scratch-lifecycle`、`n11-plan-quality` 两行。
- **覆盖上限**：不证明机器强制点生效（任务 3）；不证明旧卡按新骨架重写。
- **停止 / 恢复**：模板读器读成 1 行或新卡读成 0 行时停下修模板，不迁就读器；缺八块骨架回任务 1。
- **完成**：前置（不作完成条件）：模板与读器可读。完成条件（只写效果）：作者照模板能长出八块按序的卡、验收节名字不变且在任务卡之后；`phase-scratch-lifecycle` 24 passed、`n11-plan-quality` 19 passed；19 张原卡 `check-phase-acceptance --phase` 19/19 exit=0。**本次已作为连续执行完成**。

### 任务 3：缺使用场景的卡被机器判死，不是只记一条 field_gap

为什么做：现在 `field_gaps` 没有任何消费者，`ok` 只由 `errors.length` 决定；所以「缺使用场景」如果只进 `field_gaps`，等于没有强制点，标准仍然可以被绕过。
谁在什么时候用：`p7-next-phase-author`｜交回一张声明新形状的卡时｜`runtime/stage/stage-content-contracts.mjs` 与 `quality/evidence/build-plan/P7/acceptance/index.json`｜缺使用场景时读到具名报错与 `ok:false`，不是一条 advisory｜不改旧卡判读、不加检查器
交付什么：一份把「使用场景」变成唯一强制点的材料契约：声明新形状的卡缺字段或槽不足时进 `errors`，`ok:false`、调用方非零退出；旧卡与归档材料仍按原读法。
不做什么：不加检查器、不加 schema；不改旧卡判读字节；不把旧卡也拉进新字段。
前置：任务 1 的使用场景四槽定义；任务 2 的模板字段行。
怎么做：在 `FIELD_LABEL_ALIASES` 加使用场景的三个别名；加 `usageSlots` 判四槽与通称、反引号真实输入指针；按内容判新形状（标题前缀／`卡版本` 标记／任务卡已带该字段）；缺字段或槽不足 `errors.push`；归档诊断模式改记 `field_gaps` 不硬红；删掉未被调用的死函数。
怎么验收：机器核：对真按新标准重写的 P12 卡跑契约应 `ok:true`，删掉它的使用场景字段后应 `ok:false` 且 errors 具名；对归档路径跑诊断模式应 `ok:true` 且只进 `field_gaps`。
证据：`command-1/contracts-b1-realcard.txt`、`contracts-b1-archive.txt`、`contracts-b1-probe.txt`、`checker-b2-probe.txt`。
下游（含何时停）：P8 读器兼容按本任务结果核；P16 取 run-phase 执行面。缺件回本任务。

**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-WP10；N-013；FR-ROUTE-020；AC-ROUTE-007。
- **输入**：任务 1 交回的使用场景四槽与三条禁令；任务 2 交回的模板字段行；材料契约当前字节。
- **文件 / 符号**：owner=未指派；`runtime/stage/stage-content-contracts.mjs`、`tools/cli/check-phase-acceptance.mjs`；符号为 `validatePostPhaseContract`、`usageSlots`、`phaseTaskCards`、`fieldValue`。
- **动作**：本任务开发范围：改材料契约的字段表与判据。加使用场景别名与 `usageSlots`；新形状按内容判；缺字段或槽不足 `errors.push` 让 `ok:false`；归档诊断模式只记 `field_gaps`；删掉未被调用的 `hasAffirmativeChangeAction`。读器 `check-phase-acceptance.mjs` 实测无需改动，保持与 HEAD 逐字相同。
- **使用场景**：`p7-next-phase-author`｜交回一张声明新形状的卡时｜`runtime/stage/stage-content-contracts.mjs`｜缺使用场景时读到具名报错与 `ok:false`｜不改旧卡判读、不加检查器
- **输出 / 失败**：真卡绿、删字段红、归档不硬红；19 张原卡回归逐卡 exit=0。失败信号：缺字段只进 `field_gaps` 而 `ok` 仍 true；或旧卡因新字段变红。
- **边界 / 禁止改动**：不改 `check-phase-acceptance.mjs` 的字节（改造点 3 授权只是「只换位置、不放行空」，实测 HEAD 已满足，改动即超出授权）；不把旧卡拉进新字段；不改 `spec.md` 除追踪表 6 行外的字节与 `phases/index.md`。
- **依赖**：T001、T002
- **测试层级 / 技能**：材料接口与契约回归；主方法 testing-system-blueprint；无页面操作。
- **场景 / 夹具或服务**：19 张真实卡 + 一张真按新标准重写的 P12 卡；坏例三组（删使用场景字段、四槽不足、用通称）；归档路径一份；探针脚本与探针卡归档在 `command-1/`。
- **RED/GREEN 门禁命令**：node tools/cli/run-checks.mjs --material-root <材料绝对路径>
- **预期退出码**：RED nonzero（改前：缺使用场景的卡 `ok` 仍 true，断言失败）；GREEN 0（改后同一输入 `ok:false` 且 errors 具名）。
- **RED 目标失败**：ORACLE-ROUTE-007-CONTRACT；目标断言「声明新形状的卡缺使用场景时 `ok:false` 且 errors 具名」在改前失败：同一输入 `ok:true`、`usage_errors:[]`、`field_gaps:0`。
- **GREEN 判定器**：ORACLE-ROUTE-007-CONTRACT；改后同一输入 `ok:false` 且 errors 含 `task card 「使用场景」is missing`；归档诊断模式 `ok:true` 且只进 `field_gaps`；`run-checks` `errors=0`。
- **证据**：`command-1/contracts-b1-realcard.txt`（真卡红绿）、`contracts-b1-archive.txt`（归档例外）、`checker-b2-probe.txt`（换位置 exit=0 / 整段删 exit=2）、`raw-tester/` 下 19 卡原始输出。
- **覆盖上限**：不证明活动语义（槽内容好不好由判者判）；不证明旧卡已重产；不证明读器新增了内容闸（它没有，也不该有）。
- **停止 / 恢复**：缺字段仍只进 `field_gaps` 时停本任务，把 `errors.push` 补上；旧卡变红时先查新形状判据是否误伤。
- **完成**：前置（不作完成条件）：契约与 19 卡可读。完成条件（只写效果）：缺使用场景的卡 `ok:false` 且具名；删字段红、真卡绿、归档不硬红；`run-checks` → `errors=0` + `ALL CHECKS PASSED`；19 卡逐卡 exit=0。**本次已作为连续执行完成**。

### 任务 4：审查者不再只判卡写得对不对，而要先判意图兑现

为什么做：一轮真实五源外审 34 条意见里锚在意图材料的是 0 条、有结构化需求锚的是 0 条；审查者只挑卡写得对不对，没人判「这条需求被实现了没有」。
谁在什么时候用：`p7-review-shape-reader`｜读到一份新形状审查原件时｜`skills/wh-review/contracts/unit-card.md` 与 `skills/unit-kernel/references/review-protocol.md`｜看到三列意图对齐表、逐份 read/unread、每条 finding 带锚｜不加第十二问、不回溯重开旧审查
交付什么：审查合同第 1 问从问句变成强制产出（意图→兑现行→没兑现行三列）；覆盖判据写明 `intent_translation` 未读不判已审；结果卡每条 finding 带 `requirement_ref` 或 `intent_ref`。
不做什么：不加第十二问（十一问是上限）；不回溯重开已过的 19 卡审查；不新增公共命令或 schema。
前置：任务 1 的交与判分工；缺它只停本任务。
怎么做：在 `unit-card.md` 第 1 问处写三列表与「缺表不判已审」；在 `review-protocol.md` 写 `intent_translation` 未读不判已审与逐份自报；结果卡加 finding 锚；`wh-review/SKILL.md` 只留一句指针。
怎么验收：人读核：三处各自只讲一件事、无近逐字重复。机器核：`review-materials-contract` 54 passed、`ui-stage-review` 19 passed；负控：删掉三列表 → 红、删掉 `requirement_ref` → 红。
证据：`command-1/after-test-matrix.txt` 的 `review-materials-contract`、`ui-stage-review` 两行；负控结论记 `flow-1/trace.jsonl`「改造点 5／5b／6」。
下游（含何时停）：P10、P12 直接消费新审查形状；旧原件只读保留。缺件回本任务。

**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-WP10；N-010、N-014；FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-007。
- **输入**：既有 34 条意见那组真实审查原件作为改前对照组；三份审查材料的当前字节。
- **文件 / 符号**：owner=未指派；`skills/wh-review/contracts/unit-card.md`、`skills/wh-review/SKILL.md`、`skills/unit-kernel/references/review-protocol.md`、`tests/contract/review-materials-contract.test.mjs`、`tests/contract/ui-stage-review.test.mjs`；符号为 `readsNumberedQuestion`、`countsNumberedQuestions`、`checkMethod`、`INTENT_TABLE_HEADERS`。
- **动作**：本任务开发范围：改审查侧三处文字与两条测试断言。`unit-card.md` 第 1 问写成三列表强制产出并加 finding 锚；`review-protocol.md` 写 `intent_translation` 未读不判已审与逐份自报；`wh-review/SKILL.md` 只留指针；两个测试文件把「≥1 条编号问句」补成「三列表在、锚名在」的实质断言。
- **使用场景**：`p7-review-shape-reader`｜读到一份新形状审查原件时｜`skills/wh-review/contracts/unit-card.md`｜看到三列意图对齐表与带锚 finding｜不加第十二问、不回溯重开旧审查
- **输出 / 失败**：审查原件里能找到三列意图对齐表、逐份 read/unread 与带锚 finding。失败信号：三处出现近逐字重复；或测试删掉三列表仍全绿。
- **边界 / 禁止改动**：不加第十二问（`wh-review/SKILL.md` 仍写「十一问是上限」）；不改已过的 19 卡审查原件；不新增公共命令或 schema。
- **依赖**：T001
- **测试层级 / 技能**：审查方法消费与契约回归；主方法 testing-system-blueprint。
- **场景 / 夹具或服务**：一轮真跑出来的新形状审查原件 + 34 条意见那组改前对照组；坏例：删掉三列表（应红）、删掉锚名（应红）、清空共用十一问（应红）。
- **RED/GREEN 门禁命令**：node ../node_modules/vitest/vitest.mjs run tests/contract/review-materials-contract.test.mjs
- **预期退出码**：RED nonzero（改前：「三列意图对齐表在」断言失败）；GREEN 0（补上后同一测试通过）。
- **RED 目标失败**：ORACLE-ROUTE-007-REVIEW；目标断言「三列意图对齐表在」在改前失败：`unit-card.md` 第 1 问只是问句，34 条真实意见中带需求锚 0 条。
- **GREEN 判定器**：ORACLE-ROUTE-007-REVIEW；同一测试 54 passed、`ui-stage-review` 19 passed；负控下删三列表与删锚名各红一条。
- **证据**：`after-test-matrix.txt` 的 `review-materials-contract`、`ui-stage-review` 两行；新形状原件是 `flow-2/review-findings.md`、`flow-2/intent-alignment.md`、`flow-2/review-coverage.json`。
- **覆盖上限**：不证明审查者真的按新形状审得更好（那是 `flow-2` 的判者结论）；不证明旧原件被重开。
- **停止 / 恢复**：三处出现重复时停下改指针、不复制第二份；测试删掉三列表仍绿时先补断言、不迁就。
- **完成**：前置（不作完成条件）：三份审查材料与两条测试可读。完成条件（只写效果）：新形状审查原件里三列意图对齐表、逐份 read/unread、带锚 finding 三项齐全；`review-materials-contract` 54 passed、`ui-stage-review` 19 passed，且删掉三列表或锚名会红。**本次已作为连续执行完成**。

### 任务 5：执行子代理只拿卡加 run-phase 就能做完一个任务

为什么做：run-phase 现在缺测试环境检查、测试 brief 内容、回报形状、证据文件规范，也缺「验收 = 下游接受」；而且它现在是「整 Phase 一遍」，一个 Phase 里好几个任务时，验证迟迟不发生。
谁在什么时候用：`p7-task-runner`｜拿着卡上某个任务开工时｜`skills/run-phase/SKILL.md` 与 `quality/evidence/<phase>/acceptance/index.json`｜看到按任务逐个跑的九步、五处缺口都在｜不改步骤号、不给每个任务各派审查
交付什么：run-phase 补五处缺口，并把第 2–6 步改成按任务逐个跑：任务里跑 RED→实现→测试→逐条验收，Phase 层只留跨任务的 diff 扫描、独立审查、findings 处置与终末验收。
不做什么：不改步骤号、不改 `steps.json`、不新增步骤；不改成每个任务各派一次审查。
前置：任务 1 的分工线（什么进卡、什么进 run-phase）。
怎么做：第 4 步加测试环境四项检查；角色表下加测试 brief 五件；第 9 步末加回报三行；新增「证据：放哪、叫什么、证明什么」一节作为唯一规范；第 5、6 步加「验收 = 下游接受」与下游角色；加「粒度」一节把第 2–6 步写成任务内循环。
怎么验收：人读核：五处缺口逐处可读、粒度一节写清「任务里跑第 2–6 步、Phase 里只跑跨任务三件」。机器核：`p4-unit-roles`、`phase-independent-convergence`、`phase-public-demo`。
证据：`after-test-matrix.txt` 的 `p4-unit-roles`、`phase-independent-convergence`、`phase-public-demo` 三行；五处行号记 `flow-1/trace.jsonl`「改造点 8」。
下游（含何时停）：P2、P16 的既有写入集不变，只补这五处与粒度一节；下一 Phase 执行者直接消费。缺件回本任务。

**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：CARD-WP10 与用户 2026-12-01「phase 里按 task 逐个开发和验收」指令；N-014、N-013；FR-ROUTE-024；AC-ROUTE-007。
- **输入**：任务 1 交回的分工线与四槽；`skills/run-phase/SKILL.md` 当前字节与九步锚点。
- **文件 / 符号**：owner=未指派；`skills/run-phase/SKILL.md`；符号为节标题 `## 证据：放哪、叫什么、证明什么` 与 `## 粒度：任务是最小开发与验收单位`。
- **动作**：本任务开发范围：只改 run-phase。第 4 步开头加测试环境四项；角色表下加测试 brief 五件；第 9 步末加回报三行；新增证据一节；第 5、6 步加「验收＝下游接受」与下游角色；新增「粒度」一节写明任务内跑第 2–6 步、Phase 只跑第 7–9 步，且「再切任务、不拆 Phase」。
- **使用场景**：`p7-task-runner`｜拿着卡上某个任务开工时｜`skills/run-phase/SKILL.md`｜看到按任务逐个跑的九步与五处缺口｜不改步骤号、不给每个任务各派审查
- **输出 / 失败**：执行子代理只拿卡加 run-phase 就能做完一个任务并交回被下游接受的证据；每个任务有自己的 RED 与可观察产物。失败信号：仍写成整 Phase 一遍、或按任务跑就省掉 RED。
- **边界 / 禁止改动**：不改步骤编号与 `steps.json`；不改角色表的三角色定义；不新增证据类型或第二套路径（`<phase>` 只一处定义，其余处引用它）。
- **依赖**：T001
- **测试层级 / 技能**：执行面方法消费与契约回归；主方法 testing-system-blueprint。
- **场景 / 夹具或服务**：五个缺口各一条真实场景；坏例：把「按任务逐个」写回「整 Phase 一遍」（应与人读判据冲突）。
- **RED/GREEN 门禁命令**：node --test tests/contract/p4-unit-roles.test.mjs
- **预期退出码**：RED nonzero（改前：「证据路径与按任务逐个执行」断言失败）；GREEN 0（五处补齐后同一测试通过）。
- **RED 目标失败**：ORACLE-ROUTE-007-RUNPHASE；目标断言「第 5/6 步证据路径与按任务逐个执行」在改前失败：HEAD 的 run-phase 178 行里无证据节、无测试 brief 五件、无回报三行、无环境检查、无下游接受。
- **GREEN 判定器**：ORACLE-ROUTE-007-RUNPHASE；改后五处逐处可读、粒度一节写明任务是最小单位；`p4-unit-roles` 12 pass / 2 fail（两条改前就红，隔离树 HEAD 同结论）、`phase-independent-convergence` 9/9、`phase-public-demo` 7/7。
- **证据**：`after-test-matrix.txt` 三行；`raw-tester/head-tree-runs/` 的隔离树对照；改动前后 sha 在 `after-sha.txt`。
- **覆盖上限**：不证明真有执行子代理按它做完（那是任务 7 的试写）；不证明步骤号或 `steps.json` 变更（不改）。
- **停止 / 恢复**：五处任一缺失即判未接，回本任务补；粒度写成整 Phase 一遍时停下改，不迁就读者。
- **完成**：前置（不作完成条件）：run-phase 与两个测试可读。完成条件（只写效果）：执行子代理只拿卡加 run-phase 能做完一个任务并交回被下游接受的证据；五处缺口逐处可读；粒度一节写明任务是最小单位；`p4-unit-roles` 12 pass / 2 fail（两条改前就红）、`phase-independent-convergence` 9/9、`phase-public-demo` 7/7。**本次已作为连续执行完成**。

### 任务 6：按条数、次序与字面锁死的断言被删掉，抓假绿的断言留住

为什么做：冻结测试里有一批按条数或按字面锁死的断言：加一个字段、重排一格、把 11 条问句改写一条就撞红。于是有人为了过测试去改设计，而不是改问。
谁在什么时候用：`p7-next-phase-author`｜给阶段卡加字段或改问句时｜`tests/contract/phase-scratch-lifecycle.test.mjs` 与 `tests/contract/review-materials-contract.test.mjs`｜看到测试不再因条数或次序撞红，但整节清空仍红｜不删抓假绿的行为断言
交付什么：四条冻结测试里的条数锁、顺序锁与逐条字面锁删掉，换成能抓「整节被清空」与「形状被删」的实质断言。
不做什么：不删能抓假绿的行为断言；不放走「整节清空仍绿」。
前置：任务 1 的删锁授权与「不许让设计迁就校验」；缺它只停本任务。
怎么做：删 18 字段精确顺序锁与同构比对；删十一问逐条字面表与条数锁；补「三列表在、锚名在、使用场景字段行在且四槽非占位」的实质断言；每条删锁前留原断言与原字节。
怎么验收：机器核：四个测试文件全绿；负控：清空共用十一问 → 红、删掉三列表 → 红、删掉使用场景字段行 → 红。
证据：`after-test-matrix.txt` 的四个测试行；负控命令与输出记 `flow-1/trace.jsonl`「改造点 4a／4b」。
下游（含何时停）：下一 Phase 作者加字段不再撞锁；独立审查者按实质断言核。缺件回本任务。

**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**：CARD-WP03 与用户 2026-12-01「不许让设计迁就校验」指令；N-007；FR-ROUTE-017；AC-ROUTE-007。
- **输入**：四个冻结测试的当前字节；原断言与改写前字节（`command-1/contracts-HEAD-before.mjs` 与 `raw-tester/head-tree-runs/`）。
- **文件 / 符号**：owner=未指派；`tests/contract/phase-scratch-lifecycle.test.mjs`、`tests/contract/phase-author-first-card.test.mjs`、`tests/contract/review-materials-contract.test.mjs`、`tests/contract/ui-stage-review.test.mjs`；符号为 `expectedFields`（本次删掉）、`readsNumberedQuestion`、`checkMethod`、`INTENT_TABLE_HEADERS`。
- **动作**：本任务开发范围：只改这四个测试文件。删掉按条数与按字面锁死的断言（18 字段精确顺序、十一问逐条字面、条数下限）；改成实质断言：三列表在、两个锚名在、使用场景字段行在且四槽非占位；每条删锁留原断言与原字节。
- **使用场景**：`p7-next-phase-author`｜给阶段卡加字段或改问句时｜`tests/contract/phase-scratch-lifecycle.test.mjs`｜看到不再因条数或次序撞红、但整节清空仍红｜不删抓假绿的行为断言
- **输出 / 失败**：删锁后四个测试全绿，且三种坏例各红一条。失败信号：删锁删到只剩「标题在」这类空断言。
- **边界 / 禁止改动**：不删抓假绿的行为断言（scratch 回收、外部 capture 保留、断链检测）；不放走「整节清空仍绿」；不改测试之外的产品代码。
- **依赖**：T001
- **测试层级 / 技能**：契约测试回归；主方法 testing-system-blueprint。
- **场景 / 夹具或服务**：四个测试文件真实字节；三组负控（清空十一问、删三列表、删使用场景行）；隔离树 HEAD 对照。
- **RED/GREEN 门禁命令**：node ../node_modules/vitest/vitest.mjs run tests/contract/phase-scratch-lifecycle.test.mjs
- **预期退出码**：RED nonzero（改前：条数锁下加字段即断言失败）；GREEN 0（删锁并补实质断言后同一测试通过）。
- **RED 目标失败**：ORACLE-ROUTE-007-LOCKS；目标断言「加字段不再失败、整节清空仍失败」在改前失败：`expectedFields` 精确顺序与 `ELEVEN` 逐条字面使任何加字段都撞红。
- **GREEN 判定器**：ORACLE-ROUTE-007-LOCKS；改后四个测试全绿，且三种坏例各红一条。
- **证据**：`after-test-matrix.txt` 四个测试行；负控与隔离树对照在 `raw-tester/` 与 `flow-1/trace.jsonl`「改造点 4a／4b」。
- **覆盖上限**：不证明每个原有断言都被正确分类（由独立审查逐条核）；不证明旧卡重产。
- **停止 / 恢复**：删锁后整节清空仍绿时先补实质断言、不回退；删到只剩标题时判过度删锁，回本任务补。
- **完成**：前置（不作完成条件）：四个测试可读。完成条件（只写效果）：四个测试全绿；三种坏例各红一条；`expectedFields` 与 `ELEVEN` 两处条数锁不再存在。**本次已作为连续执行完成**。

### 任务 7：一张真实卡被重写，并由陌生人照它做完第一步

为什么做：标准写得再齐，没人用它做出东西就是没生效；现在没有任何一张按新标准写出来的真实卡被陌生人用过。
谁在什么时候用：`p7-usage-reader`｜本阶段执行交回后核这条验收时｜`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1/consumer-run/step1.patch` 与 `doc-1/use.json`｜看到陌生人照新卡交出真产物并被下游接住，旧卡同条件下卡住｜不改 P12 范围、不拿合成探针顶真实试写
交付什么：一张按新标准重写的真实待做卡（P12）、一个没参与写卡与重写的子代理照它做完第一步交出的产物、一份下游接着做第二步的接受记录，以及同条件下照旧卡做不完的对照。
不做什么：不改 P12 的范围与事实；不把合成探针当真实试写；不重做已完成的实施工作。
前置：任务 1、任务 2、任务 5 的交回字节；P12 原卡当前字节与 SHA。
怎么做：取 P12 原卡按新八块骨架与验收回放重写；派没参与写卡与重写的子代理只拿新卡与 run-phase 做完第一步并交 patch；再派另一个子代理接着做第二步并写接受记录；同条件下另派一个子代理只拿旧卡与旧 run-phase，如实记它卡在哪。
怎么验收：人读核：`doc-1/use.json` 的 `blocked_at` 为空、`consumer-run/` 里有真 patch 与下游接受记录；`doc-2/use.json` 的 `blocked_at` 有具名行号与缺失项；两组执行者不同上下文。
证据：`doc-1/`（`use.json`、`rewrite/`、`consumer-run/`）与 `doc-2/`（`use.json`、`old-card-attempt.md`、`verdict.md`）。
下游（含何时停）：P8 读兼容、P12 正式实施、整任务验收者取这条对照；试写产物被退回则停标准改动回 writer。缺真实待做卡只停这一条。

**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**：CARD-WP10 与用户 2026-12-01「卡要只拿卡加 run-phase 就能做完」指令；N-010、N-013；FR-ROUTE-023；AC-ROUTE-007。
- **输入**：P12 原卡真实字节（431 行，sha256 记 `doc-1/use.json`）；`phases/index.md` 里未开工行；`skills/run-phase/SKILL.md` 当前与 HEAD 两个版本。
- **文件 / 符号**：owner=未指派；N/A — 本任务不写产品文件，只产证据：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1|doc-2/`；符号锚点为证据目录 `doc-1/rewrite/P12-planning-artifact-review.rewrite.md`。
- **动作**：本任务开发范围：不写产品代码，只产证据。取 P12 原卡按新骨架重写（`doc-1/rewrite/`）；派陌生人只拿新卡与 run-phase 做完第一步并交真 patch（`doc-1/consumer-run/step1.patch`）；派另一个子代理接着做第二步并写接受（`doc-1/consumer-run/downstream-acceptance.md`）；同条件下派旧卡对照组（`doc-2/`）。
- **使用场景**：`p7-usage-reader`｜本阶段执行交回后核这条验收时｜`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1/use.json`｜看到陌生人照新卡交出真产物并被下游接住｜不改 P12 范围、不拿合成探针顶真实试写
- **输出 / 失败**：新卡能被陌生人做完第一步并交出被下游接受的产物；旧卡同条件下做不完且能指出具体行号。失败信号：新卡也被卡住；或旧卡意外做得很顺（先查是不是新卡没写清）。
- **边界 / 禁止改动**：不改 P12 的范围、事实与 AC；不改 `spec.md` 除追踪表 6 行外的字节与 `phases/index.md`；不拿 `/tmp` 合成探针顶替真实试写。
- **依赖**：T001、T002、T005
- **测试层级 / 技能**：人读语义判定与真实执行回放；主方法 testing-system-blueprint。
- **场景 / 夹具或服务**：P12 原卡与重写稿；两个互不可见的执行子代理；一个下游消费者；旧卡对照组。无外网、无真实库。
- **RED/GREEN 门禁命令**：node tools/cli/check-phase-acceptance.mjs --phase=<重写稿绝对路径>
- **预期退出码**：RED nonzero（改前：照旧卡做第一步的执行者卡住，`blocked_at` 非空断言成立）；GREEN 0（新卡组 `blocked_at` 为空）。读器 `2 rows; 0 failed` 只作前置，不作通过。
- **RED 目标失败**：ORACLE-ROUTE-007-USAGE；目标断言「照旧卡做第一步的执行者卡住」在改前成立：`doc-2/use.json` 的 `blocked_at` 有 5 处具名缺失。这不是要修的失败，是对照组要证明的预期。
- **GREEN 判定器**：ORACLE-ROUTE-007-USAGE；新卡组 `blocked_at` 为空、`consumer-run/` 有真 patch 与下游接受记录；旧卡组卡住且指明行号。
- **证据**：`doc-1/use.json`、`doc-1/rewrite/`、`doc-1/consumer-run/`、`doc-2/use.json`、`doc-2/old-card-attempt.md`、`doc-2/verdict.md`。
- **覆盖上限**：不证明 P12 的正式实施已完成（那归 P12）；不证明所有旧卡都做不完（只这一张对照）；不把读器 `0 failed` 当通过。
- **停止 / 恢复**：新卡也被卡住时先查卡里缺哪一行，回 writer 补同对象；旧卡意外做顺时先查新卡是否没写清，再回标准。
- **完成**：前置（不作完成条件）：读器可跑、真实卡可读。完成条件（只写效果）：陌生人照新卡做完第一步、交出真 patch 并被下游接住；旧卡同条件下卡住且指明行号；读器 `2 rows; 0 failed` 只作前置。**本次已作为连续执行完成，下游接受记录见 `doc-1/consumer-run/downstream-acceptance.md`**。

## 这一 Phase 怎么验收？

本卡示范新形状：节名保持原样（`spec-analyze` 块 A 与本卡读器按这个节名读），内容换成一次真实使用回放，位置在任务卡之后，不是判据堆叠。
四条验收各一次回放；判者都是未参与写卡与实施的独立子代理。

### 验收 1：新标准写出的卡能被陌生人做完第一步并交出产物

- **怎么验**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1/use.json` 记录的那次回放——取一张真实待做 phase，按新标准重写，再派没参与写卡与重写的子代理只拿这张卡与 run-phase，实际做完第一步并交出产物。
- **测试数据从哪来**：卡取自 `phases/index.md` 的未开工行，原字节与 SHA 记在 `use.json`；输入是真实仓内材料，不用合成件。
- **怎样算通过**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1/consumer-run/downstream-acceptance.md` 里写明下游用它做了哪一步；`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-1/use.json` 的 `blocked_at` 为空；能做完但产物被退回算不通过。
- **证据是哪一份**：`quality/evidence/build-plan/P7/acceptance/index.json` 里 `AC-ROUTE-007` 的 `doc` 行与其指向的 `AC-ROUTE-007/doc-1/`（含 `use.json`、`consumer-run/`、`verdict.md`）。
- **谁判**：`p7-usage-reader`，未参与写卡与实施，只读产物与原件。
- **什么条件停手**：做不完就停该卡的标准改动，回 writer 补同对象；缺真实待做卡只停这一条，其余三条继续。

### 验收 2：旧卡同条件下做不完（对照，证明差别不是运气）

- **怎么验**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-2/use.json` 记录同一任务、同一输入下另一个同条件子代理照旧卡做第一步的全过程。
- **测试数据从哪来**：同一张真实卡的原始字节；执行者不与上一组共享上下文。
- **怎样算通过**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-2/use.json` 的 `blocked_at` 有具名行号与缺失项；`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/doc-2/verdict.md` 与新卡组逐条对照，两组执行者不同上下文。
- **证据是哪一份**：`quality/evidence/build-plan/P7/acceptance/index.json` 里 `AC-ROUTE-007` 的第二个 `doc` 行与其指向的 `AC-ROUTE-007/doc-2/`。
- **谁判**：`p7-usage-reader`，同一判者，两组互不可见。
- **什么条件停手**：两组都由同一人完成则作废重派；旧卡意外做得很顺时，先查是不是新卡没写清，再回写标准。

### 验收 3：证据链能反查原始需求且无断链

- **怎么验**：`quality/evidence/build-plan/P7/acceptance/index.json` 里 `AC-ROUTE-007` 的每一行都声明 requirements 与 intent_refs；用一次性只读查询沿行点回需求承接表与 decision-log 原句。
- **测试数据从哪来**：本卡需求承接表与 decision-log 对应包条目的真实字节。
- **怎样算通过**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/flow-1/trace.jsonl` 每行都有 `requirements` 与 `intent_refs` 指向本卡需求承接表与 decision-log 原句；任一行点不开即断链，判不通过。
- **证据是哪一份**：`quality/evidence/build-plan/P7/acceptance/index.json` 与查询输原件。
- **谁判**：`p7-usage-reader`，只读索引与需求原句。
- **什么条件停手**：需求承接表本身缺行时停该条，回本卡 writer 补表，不用编号代替原句。

### 验收 4："意图对齐"这一节真的被审出来（否则标准写了等于没写）

- **怎么验**：`quality/evidence/build-plan/P7/acceptance/index.json` 里 `AC-ROUTE-007` 的 `flow` 行记录的那次复核——取一批**真实的审查结果原件**（本轮已有的 `quality/reviews/` 原件，含新 P7 那组的 34 条意见作为已知反例），按改造点 5–7 的新形状逐份核：第 1 问的逐条意图对齐表在不在、`intent_translation` 的 read/unread 有没有逐份写、每条 finding 有没有需求或意图锚。
- **测试数据从哪来**：`quality/reviews/` 下已有的真实原件，不改动、不回溯重开；本轮 34 条意见那组作为"改前"对照组（0 条锚在意图、0 条带需求编号）。
- **怎样算通过**：`quality/evidence/build-plan/P7/acceptance/AC-ROUTE-007/flow-2/review-coverage.json` 逐份列出"意图对齐表 有/无""intent_translation read/unread""带锚 finding 数"；新形状的审查原件三项齐全，对照组三项全缺且缺得与实测数字一致；任一份审查原件缺意图对齐表却标了"已审"，判不通过。
- **证据是哪一份**：`quality/evidence/build-plan/P7/acceptance/index.json` 里 `AC-ROUTE-007` 的第二个 `flow` 行与其指向的 `AC-ROUTE-007/flow-2/`（含 `review-coverage.json`、`verdict.md`、`consumer-run/`）。
- **谁判**：`p7-review-shape-reader`，未参与写卡与实施，只读审查原件。
- **什么条件停手**：没有新形状的审查原件可核时，先按改造点 5–7 让一份审查实际跑一遍；跑不出来说明标准不可执行，回 writer 改标准，不用旧原件冒充新形状。

## 设计必须逐条有源（保留，压缩）

本节是设计有源与删除测试的唯一判据，随卡保留，不放进可选节；与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：每个机制、字段、门、脚本、模板节都能指到一条原始需求或意图（写需求编号或意图行位）。指不到的记 `无源增量`，不设计；宪法条与产品原则是约束，不是源。
2. **删除测试必答一问**："把它删掉，哪条原始需求会受损？"答得出带编号的具体损失就保留并写进设计；答不出就删。用"更稳""更清楚""以后可能需要"回答的按答不出处理。
3. **派发前先做内部调研**：已有什么（路径:行位）、缺什么（逐条需求编号）、为什么不能复用。三件缺一件记 `调研不足`，不许派发。新增门、字段或脚本前，逐条对照宪法 F5/F8/F10/F11 各写一句结论。
4. **明令禁止的形态**：为跑通工具增设的字段；为让检查器读到而新增的 schema 或中间层；与任何原始需求都对不上的"质量基础设施"；同义的第二套判据。
5. **本卡无源增量自查**（指不到需求编号的产出物不进写集）：

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 八块骨架与分工线 | N-007、N-010；包三/十最终决定 | 删掉后写卡人继续在两处拼写法，卡不能独立开工 | 保留 |
| 使用场景四槽字段与 A 方案出口 | N-010；用户 2026-12-01 指令 | 删掉后卡退回只写检查面，使用者缺席 | 保留 |
| 验收 = 一次真实使用回放 | N-010、N-013；规格验收七 | 删掉后判据齐而业务没实现的旧形态重演 | 保留 |
| 证据规范与需求反查链 | 用户 2026-12-01「证据文件判断完成」指令；N-014 | 删掉后完成判据回到口头声明 | 保留 |
| 模板与八个改造点 | N-007、N-010；P7 原禁令 | 删掉后新标准不生效，写出来还是旧形状 | 保留 |
| 审查侧三处改造（第 1 问强制产出、覆盖须读意图、finding 带锚） | 用户 2026-12-01「审查者不判意图」实测缺陷；N-010 | 删掉后审查继续只挑卡写得对不对，34 条意见里 0 条挂需求 | 保留 |

反向同样必答：本卡承接的每条原始需求逐条对回上表；对不上的记 `漏源`，补产出物或在承接表写"不承接：归 Px 或理由"。

## 机器追踪怎样回到真实原句

下表 Source 是原包卡源标识，事件与原需身份按上文真实原件读取。

| Source | FR | AC | Phase/Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-WP03；N-007；seq592 第 7 条 | FR-ROUTE-017 | AC-ROUTE-007 | P7/T001 | ORACLE-ROUTE-007 |
| CARD-WP10；N-010；seq753/1808 | FR-ROUTE-020 | AC-ROUTE-007 | P7/T001 | ORACLE-ROUTE-007 |
| CARD-WP10；N-013；题 2397/答 2404 | FR-ROUTE-023 | AC-ROUTE-007 | P7/T001 | ORACLE-ROUTE-007 |
| CARD-WP10；N-014；题 2633/答 2640 及 seq2303 | FR-ROUTE-024 | AC-ROUTE-007 | P7/T001 | ORACLE-ROUTE-007 |

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段七 | P7 |
| 任务 1 | T001 |
| 验收一（规格验收七） | AC-ROUTE-007 |

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 |
| --- | --- | --- | --- | --- |
| N-007 | phase 设计能力统一到 spec-plan | [原翻译件意图表同号行](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md)；当前日志工作包三 | phase 设计只有一个家。 | 写卡人在 build-plan 第 6 步只打开一处标准；他手里是已确认方向与已判规格；他看到的是一份能直接照着写的骨架。 |
| N-010 | 核心技能按 writing-for-agents 重写 | 当前日志工作包十；[原翻译件同号节](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md) | 14 份核心技能按「读者读完能照着走完」重写，每步有完成状态和失败信号，用两个子代理跑旧版与新版对比后直接替换，不并存。 | 执行卡的子代理在 build-code 开工前读卡与 run-phase 就能动手；他手里是真实仓内材料；他看到的是产物被下游接受而不是"字段填满"。 |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | 当前日志工作包十；[原翻译件同号节](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md) | 五支单元技能按三条提速，各去掉一处重复阅读，不砍判断质量。 | 阶段作者与执行者在同一包里第二、三次用到同一结论时直接引用；他看到的是读取次数少了而判断项没少。 |
| N-014 | 单元交付统一三件：聊天方案卡、审查原件、业务产物 | 当前日志工作包十；[原翻译件同号节](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-requirement-translation-merged.md) | 输出统一三件，各技能只改第三件，不让专用格式绑住所有技能。 | 下一位接手者按固定路径取件；他手里是聊天卡、审查原件与业务产物；他看到的是三件都在且能直接用。 |

本卡承接范围逐条限定，原意图全文与 FR/AC 映射不变：
N-007 由本卡收完整阶段写法与它的八个改造点；N-010 只承接阶段写法与执行入口的本地改写及各自前后消费，其余方法归规格阶段地图原作者；N-013 落本地重复读取的删除与同输入活动原件，不重做共用规则；N-014 落阶段作者的三件实物，不承接规划独立 task 文件链（归阶段九）与普通文件链（归阶段十、十一）。
不承接：旧卡逐张改写成新形状，归下一次整卡重写；run-phase 正文补节，归 run-phase owner。

## 派发预算

一位执行父上下文完成研究、取舍、具体设计、七类文件改写（阶段写法正文、入口、模板、机器契约与验收读器、审查合同与协议、测试断言），再派独立子代理试写一次、取一批真实审查原件复核一次。本轮用户已明确改完不再重审，所以本卡不要求另开审查轮，也不把追加审查写进任何完成条件。
独立子代理分两组并行：新标准组与旧卡对照组，互不可见；试写执行者与判者不是同一人。
外源按现 R1 保本次实际全配置组及失败与覆盖缺面；不开第二外源轮。
共享文件（计划方法、模板、机器契约、验收读器、审查合同与协议、测试）由本卡唯一 writer 串行写，读者只读。
七步流程指针为[原方法流程](../../../skills/phase-maker/SKILL.md#流程从上下文到可回读的产出)，原锚有正文，不造第三套顺序。
工时估算与 `phase_budget`/`acceptance_cost_total` 不再是本卡的必填内容；需要时作可选读数交 P14 消费。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=1c875716b682e1c029fabfcdae22f513032665c8ac5b04b99950ad17c39d8519
- **依赖**：P3、P6
- **消费者**：P8材料兼容作者、P10普通规格作者、P14估算作者与P19最终汇合
- **gate_cmd**：node --test --test-name-pattern='ORACLE-PLAN-FIRST 首卡方法' tests/contract/phase-author-first-card.test.mjs
- **oracle**：ORACLE-ROUTE-007
- **evidence_path**：planned: quality/evidence/build-plan/P7/acceptance/index.json；实际 append ref 由执行交回
- **STOP**：缺源只停相关试写面；坏正文、坏指针或断链回原 writer 补同对象；判据或范围变化回原 owner；保他人字节与原失败，不靠 P8／P19 补本 Phase 功能。
- **覆盖 AC**：AC-ROUTE-007
- **Done**：前置（不作完成条件）：读器可消费、冻结测试与材料契约命令可读；完成条件（只写效果）：四条 AC 各有真实执行者、真实输入、结构化证据与独立判者结论，试写产物被下游实际接受，旧卡对照有结论，finding 已处置，下一消费者取得实际 refs；当前只是设计，不预填未来已实施或已通过。
