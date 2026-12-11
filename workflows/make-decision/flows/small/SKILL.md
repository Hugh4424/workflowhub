---
name: make-decision-small
description: 单点小改动在定方向内完成方案、逐 Phase 确认与交接、实施测试与交付；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得。
---

# 小改动流程

## 材料、身份与读取点

**先弄清你是谁，再往下走。**本文件写给三种人：跑这条路线的人（流程执行者）、主会话、以及只被叫来看这份文件的人。三种人手里的东西不一样，能写到哪一步也不一样——只被叫来看文件的人走不到第 1 步，因为第 1 步的产物是一次真实问答，不是一段文字。

**两份文件的根在哪。**本路线的一切相对路径都相对**任务根**，也就是 `task.json` 所在的那个目录（外置任务根，不在仓库里）。

**2026-12-06 补（`activation_cohort=post` 的路径差异）**：`post` 任务的材料不在任务根，
而在**认证 worktree 的 `specs/<task-id>/` 下**。判断方法只看一条：
**`task.json` 在任务根（外置任务根，不在仓库里），不在仓库根**——
所以「在仓库根找 `task.json`」是找不到的，那不代表文件缺失；
它和本文件说的「任务根」是同一个目录，第 12 行已写明「外置任务根，不在仓库里」。
拿到它之后看 `activation_cohort` 是不是 `post`——
`post` 就把下表的「任务根下」读成 `<worktree>/specs/<task-id>/`；否则读成任务根。
**本仓其它任务（如 `m11-build-spec-v1`）确实是任务根，所以原文对它们没错，只是 `post` 任务不同。**

下面这些名字都落在它下面：

| 名字 | 实际是哪个文件 | 谁写 |
| --- | --- | --- |
| 决策记录 | 任务根下 `decision-log.md`；本文件说的「级别与路线」是它的节；「收敛清单」**不是它的节，是独立文件**，落在 `quality/evidence/decision-log-refs/convergence-checklist.md`，`decision-log.md` 里只有一节「逐包收敛清单指针」指向它 | 主会话 |
| spec | 任务根下 `spec.md` | spec-maker 实例 |
| Phase 卡与索引 | 任务根下 `phases/P<n>-<名字>.md` 与纯指针 `phases/index.md` | spec-maker 实例 |
| 任务事实 | 任务根下 `facts.jsonl`；`steps.json` 里每一步的证据都点它 | 记录接口写 |
| 证据 | 任务根下 `quality/evidence/`、`quality/tests/`、`quality/reviews/` | 各自产生者 |
| 业务仓 | 本次改动要落的那个项目仓库，不是 WorkflowHub 工具仓 | 流程执行者 |

「根 SKILL」指 `workflows/make-decision/SKILL.md`（复杂路线那份），本文件是它下面 `flows/small/` 的一份。**这两个路径都是仓库相对路径**，从仓库根打开。

**几个本文档里反复出现的词，一次说清**（定义不在这里，这里只说它指什么、去哪读）：

- **N6**：本项目的调研与收敛方法编号。本文提到的「N6 五段动作」＝调研／发散／收敛／就地讨论／定验收；五段动作名与原件指针就是这五个名字本身，没有别的定义要读。
- **十一格卡与两路审**：十一格卡、两路审与方案卡人话标准只读 `skills/unit-kernel/SKILL.md` R6、`skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；本文件不复述。冷读六问的六问原文只读 `skills/decision-maker/templates/cold-read.md` 的「六问原文」节。
- **verdict**：每条 AC 的独立判者结论，落在该 AC 证据目录下的 `verdict.md`；判者是未参与实现与写卡的人。它由 run-phase 第 5、6 步产出，不是第 9 步的产物。
- **「可回读 ref」**：一个能再打开一次的指针——文件路径加节名（如 `decision-log.md#级别与路线`）或原件目录；不是一段聊天摘要，也不是「上面说过」。

**只被叫来看文件的人**：这份文件不能让你单独跑完。第 1 步要用户的真实选择，第 5 步要两路审与主会话派工，第 7 步要授权。你没有这些就停在相应那一步，把缺口与 owner 记下来即可——那不是你没读懂，是这一步本来就不由读者一个人做。

先只读根 SKILL「入口路由」及 decision-log.md「级别与路线」，选中本路线后执行以下步骤；不重跑复杂15步。流程步骤、实施/审查、收口、验收各在到达时重新读取同一节，缺失按复杂并记具体缺口与owner，不把推荐当用户授权。判级只认用户选择与它自己的原 ref，级别不写入新字段。

本路线所有方案、确认、实施、测试、适用审查与收口都在 make-decision 内完成，只写 make-decision 一行阶段事实；不写 build-code 阶段行。spec、独立 Phase 与纯指针 phases/index.md 是材料，不是阶段执行。复用 spec-specify/spec-plan 原方法；写入范围按 `AGENTS.md`「post 的 make-decision 可写读 `decision-log.md`、`spec.md`、纯指针 `phases/index.md` 与索引内独立 Phase」那一句——**它规定的是「写到哪些文件」，不是覆盖优先级**；覆盖冲突按 `skills/unit-kernel/SKILL.md` 的唯一写主与先后重读处理。不得新增运行时 Phase 数量 gate。**2026-12-06 修**：原写「按 AGENTS post 材料覆盖条款写入」，但 `AGENTS.md` 里没有「覆盖条款」，只有「可写读」清单，读者按原文去找会找不到。

不写死问题数或轮数，收敛以真实未决清零为准；零未决写来源与理由，跳过是不调用，不用空跑或复制技能充数。每项未知保实际缺口与下一owner。

需求变化触发新一轮讨论：用户新增或修改需求、范围、验收或非目标时，必须新起一个 talk 批次，不得以「前一批已问完」或「当前 chat 消息」替代；新批次记录触发它的需求变化原 ref 与批号。零问题仍合法，但必须写明已问过什么、为什么无问题，不能只写「无问题」。进入逐模块收敛前先做一次 grill 检查：方向、范围、验收三项若有未答问题，必须问；三项都已答且无新问题，才可记「无问题」并写理由。

流程执行者选步骤前读取「级别与路线」；确认后实施与组装审查前读取「级别与路线」；反思与物理交付前读取「级别与路线」；逐 AC 对账前读取「级别与路线」。原 ref 缺失或不可回读、该节或关键事实缺失时记具体缺口与 owner，按复杂路线处理，不冒用户授权，不用另一节重复原值兜底。

## 步骤证据与退出

轻档不重跑完整 15 步；步骤证据沿用根 SKILL 的检查器语义：状态列未收敛或证据类具名缺口非零，非零不是继续修复的许可证。
本路线当前未验证真实轻档步骤证据；两份旧 mini（按卡 P8:100 归属）只按需求回放作边界，不作通过证据。owner=下一轻档方法 owner；移除条件=取得真实轻档步骤证据并按同一检查器复跑通过。

## 中途重判

每次取得真实改动与影响证据、准备继续步骤或审查时，对照已选路线承诺的交付物、AC、独立用户故事是否变化；核跨层或层间影响，以及新增架构、迁移、权限、安全等未知风险。真实 diff 与影响证据用于说明变了什么，不凭 diff 大小或 Phase 数量改级或加审。

发现超出原判断的影响就暂停相关路径，按根 SKILL「入口路由」重新推荐并展示证据，回用户真实选择；未答不得改级，保留原选择和待答，其余授权内安全工作继续。已有授权继续有效，分别核对当前授权是否涵盖改动、真实写集是否越界；新增方向或范围未获许可时回用户选择，只停该相关路径，审查建议不能代用户改级。

在同一决策记录 decision-log.md「级别与路线」追加变更，保留旧级别与旧判断，写新推荐、证据原 ref、用户真实选择或未答、理由、新范围与影响；入口取值沿唯一原 ref，不复制原始返回，不改写历史判断。

升级保留已完成的方向、方案、spec/Phase 与实施，只补未做步骤与适用审查，已写代码补一次代码审，不重做调研；按根 SKILL「升级到复杂流程与材料接管」逐项核已有输入和真实缺口后接续。只有用户明确选择才降级，并记录理由与新范围；代理只能建议，不得自动降级。风险未变保持原级别与原路线，风险未变不加审；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得，不因“看起来大”改判。

## 并行能做到什么程度？

三条结论：每条先写这条路线怎么做，再给能读到判据的那一处。上限数字与写集判据的正本不在本文件，本文只指过去，不复制。

1. **设计并行**：写 Phase 卡的设计流可以同时推进多张未确认的卡，但同一张卡、同一份 spec 同时只有一个写手，同一文件的不同字段也算共享，后写者开工前重读前写者当前字节。判据只读 `skills/unit-kernel/SKILL.md` 的 R2 行；本文件不写数字。
2. **开发并行**：并行开发时写集相交的两张卡，由开工门在执行时成对拒绝，不靠读者自觉。判据读 `tools/cli/stage-runtime.mjs` 的 `P2/T009 — the one pair check` 那一段（从这一行读起）；测试与生成物依赖的共享文件同按内核 R2 判，不只比写集文件名。本文件不复述。
3. **设计与开发重叠（本路线自己的做法，写全，不指别处）**：主会话把一张 Phase 卡展示给用户，用户确认之后立刻派一个子代理用 `skills/run-phase/SKILL.md` 开工这个 Phase；设计流不等它开发完，继续写下一张卡、写就交、就等确认。即「一次确认 → 立刻开工 → 同时写下一张卡」。执行子代理按内核 R2 并行：写集不相交的 Phase 可同批开工，最多三包在途；写集相交才串行，后写者开工前重读前写者当前字节。设计流本身不停。

## 卡住了怎么办、找谁？

五条真实情形，每条写清什么情况、怎么办、找谁。找谁只写三类能指认的一处：具体角色、那份文件的写主、或能打开的一节；写「下一作者」「相关人」这类通称不算。

| 什么情况 | 怎么办 | 找谁 |
| --- | --- | --- |
| 缺件：这一步「产物」行点的哪一件不在 | 停在那一步，不往下走，也不拿默认件或占位件顶 | 交这件的一方，就写在同一步的「**谁补**」行开头：第一句就是主接手人；同一行还点名别的件时，角色写在那一件对应的分句里（「产物」行只说交什么、不说谁交）；每一步都有这一行，照它找人 |
| 写集相交：两处要改同一份文件，或同一文件的不同字段 | 按内核 R2 的写主规则串行，后写者开工前重读前写者当前字节，不拿开工前读的旧字节覆盖 | 原写主（判据读 `skills/unit-kernel/SKILL.md` 的 R2 行） |
| 要提问：出现会改变方向或验收的未决 | 按内核 R3 排队，一次只问一批，未答不代答，也不按推荐补档 | 主会话（判据读 `skills/unit-kernel/SKILL.md` 的 R3 行） |
| 审查未回件：本单元的审查或测试还没回来 | 不宣称完成，也不等下一棒补；自己派的审查与测试没回件，这个单元就是没做完 | 该单元自己派的审查与测试（入口读 `skills/wh-review/SKILL.md` 第 16 行的锚 `<a id="author-review-dispatch">`） |
| 材料提交后：正在开发的 Phase 的上游字节变了 | 重读自己的 Phase 卡与 spec 当前字节，核身份与写集没变；变了先停该路径 | 材料提交人（提交那次改动的写主） |

## 步骤

### 1. `entry-route` — 入口与级别

**产物**：四档问法与真实原答（「- 用户选择：<档位>」紧跟「- 原 ref：<可回读 ref>」两行）在决策记录同节可读；小改动理由可读。

**开工供件**：开工把 `workflows/make-decision/step-consumer-design.md` 原字节复制到当前任务材料根 `specs/<task-id>/step-consumer-design.md`（只复制、不改内容）；缺它各步方法标志未知，`completed` 不可达。

**进入下一步条件**：入口把四档列全、问一次，用户实际选择小改动；未答保持未选，不按推荐补档；缺原 ref 按复杂并记缺口。

**缺件停在哪**：缺决策记录同节里「- 用户选择：<档位>」与「- 原 ref：<可回读 ref>」这两行时停在本步，不按推荐补档、不往下走。

**谁补**：主会话补问一次四档；档位只能由用户自己选，别人不能代答。

### 2. `outline-hypothesis` — 一句话大纲

本步不产出、也不预读拆包方法；拆包留到第 4 步入口，先消费当稿认可再按根 `#solution-research-exit` 与拆包方法执行。

**产物**：目标、改动条目与可推翻依据组成一句话大纲，仍是假设。本步出口按共用步骤 `requirements-discovery-gate`（声明面见根 `#common-steps`，闸正文见 `#requirements-discovery-gate`）：拆包前先读交接包与独立分母两份原件，八动作与 S1–S8 停点只读该节，本档不复制。

**本档差异**：简写不减件——八动作、交接包八类、独立分母与 S1–S8 停点照跑，拆包前必停 S1–S4；只减篇幅，不跳件。拆包与方向审留到第 4 步入口：拆包按第 0–9 条，方向审按第 9 条在拆包结果展示后、交每包人话卡前完成，原件绑本次拆包快照的 `ref`＋`sha256`。

**进入下一步条件**：目标对应一个可观察交付结果，用户能据反例推翻。

**缺件停在哪**：缺决策记录同节里「目标、改动条目与可推翻依据」那句一句话大纲，或闸的两份原件与拆包前必停项未过时停在本步，不拿下一个任务的假设顶这个任务的大纲。

**谁补**：流程执行者补写这一句；用户据反例推翻的那一次答复原样留在决策记录同节；闸缺口回根 `#requirements-discovery-gate` 点名的 owner。

### 3. `bounded-research` — 有界调研

**本步出口**：另挂共用步骤 `solution-research-gate`（声明面见根 `#common-steps`，正文见根 `#solution-research-exit`）：现状依据、候选取舍、具体草图与用户同版答复落 `decision-log.md#方案调研与确认`；未取得同版肯定答复即停在本步，切包前不派包作者。
**产物**：会改变方向的具体未知有原文来源与结论；没有未知写具名跳过理由。

**进入下一步条件**：相关未知已查或明确缺口；跳过是不调用研究，不写空报告。

**旧改对象**：调研出口按根 `#legacy-choice-gate` 出影响清单与二选一题，未答显示待答；不是旧对象写一行理由沿原路。

**本路线派谁**：本路线派 spec-maker 实例（`skills/spec-maker/SKILL.md` 第 3 步调研收敛）；第 4 步拆包与方向审完成后才开工，同一实例续到第 4、5 步；谁写谁判只读 `skills/unit-kernel/SKILL.md#谁写谁判谁签`。

**缺件停在哪**：缺「会改变方向的具体未知」的来源与结论，或缺具名跳过理由时停在本步，不往下走、也不写空报告冒充已查。

**谁补**：第 3、4、5 步同一个 spec-maker 实例补（本步「本路线派谁」点名的那一个）；没有未知也要由它写下具名跳过理由。

### 4. `convergence` — 收敛出完整十一格卡

**本步入口**：先消费 `decision-log.md#方案调研与确认` 的同版当稿认可，再必须按 `skills/task-breakdown/SKILL.md#breakdown-method` 第 0–9 条读拆包；拆包结果展示后、交每包人话卡前按第 9 条完成方向审，原件绑本次拆包快照的 `ref`＋`sha256`。未认可、否决、待答或答复属另一版时停在本步入口，不读拆包正文、不写正式意图、不派包作者。

**旧改消费**：先核本题原答与清单 `sha256` 同题面一致，再写受影响范围；缺原答或 sha 不符时停在本步、只写待答（判据见根 `#legacy-choice-gate`）。

**产物**：每个未决项的方案、替代、验收、后果各一句；沿 N6 调研/发散/收敛/就地讨论/定验收五段动作名与原件指针。收敛出本包完整十一格卡（含配套与影响）与 11 行「格→FR→AC」映射表，每格至少一行并写明落哪条 FR、哪条 AC；没有映射的格按未收敛算。未定轴交第 5 步澄清。

**进入下一步条件**：真实未决清零；零未决写已知唯一合理方案与来源理由；十一格卡与 11 行映射可读回；收敛清单该包块写「### 包 N」与「- 当前方案卡：`<ref>`」，并把「- 当前冷读：`<ref>`」记为待第 5 步两路审后回填。该包在「当前冷读」回填前不记已收敛（状态留未收敛），第 5 步两路审并回填后记已收敛。

**缺件停在哪**：缺完整十一格卡，或映射不足 11 行、某格没有 FR/AC 时停在本步，不进入第 5 步。

**谁补**：第 3、4、5 步同一个 spec-maker 实例补十一格卡与映射；冷读随第 5 步同源审查原件交出，写卡的人不能自签。

### 5. `per-phase-pipeline` — 逐 Phase 流水（设计即派工）

**产物**：spec 含目标与范围、逐行POSIX写集、AC可观察结果、oracle/测试命令、风险与不做；每个 Phase 一张 Phase 卡，含目标/写集/oracle/命令/完成条件，phases/index.md 只列指针。Phase 数按拆包结果定，本文不写死数量，也不设数量门。 **共享文件是草案制**：每包只交自己的 spec 增量草案与索引行草案，主会话按包顺序串行并入 `spec.md` 与 `phases/index.md`（`skills/unit-kernel/SKILL.md#共享文件写主`）。

**怎么流水**：第 3、4 步的同一 spec-maker 实例接着写 spec 增量与逐张 Phase 卡。**先定稿规格增量并完成两路审，再写第一张 Phase 卡。**两路审完成后在收敛清单该包块回填「- 当前冷读：`<ref>`」，`<ref>` 是整文件路径、不带节锚；文件内冷读栏按 `skills/decision-maker/templates/cold-read.md` 的整份记录出（含读的卡、审查者与轮次），按 1.–6. 答六问并写「六问全答出」，指向第 6 步同源审查原件；同源审查者须写未参与本包写作。六问原文只读 `skills/decision-maker/templates/cold-read.md` 的「六问原文」节；不另做一次独立冷读。每写完一张卡就交主会话，主会话把它展示给用户；用户确认后，主会话立刻派一个子代理用 `skills/run-phase/SKILL.md` 开工这个 Phase。设计流不停，继续写下一张卡。先确认编号最小的那张 Phase 卡，不是任意一张。未确认不开工。

**交卡前的材料门（展示前）**：每张卡交主会话展示之前，主会话先把本包增量与索引行并入 `spec.md`、`phases/index.md`。以下命令的 `cwd` **一律为本次声明的材料根**（不按工作树根执行），依次跑前置三件 `test -f spec.md`、`test -f phases/index.md`、`test -f <本张 Phase 卡>`（三条都退出 0）、索引行可读（`grep -F '<本张 Phase 卡相对路径>' phases/index.md` 退出 0）与门 `node <工作树根>/tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision`（`cwd` 仍是材料根；脚本路径用工作树根绝对路径，`cwd=材料根` 下写相对 `tools/cli/run-checks.mjs` 会 `MODULE_NOT_FOUND`）；退出 0 且输出 `new-feature: applies=true gaps=0` 才交卡展示。非零落拒绝记录 `<任务根>/quality/tests/host-gate-<P#>-display-rejected.output`（含具名 gap 原文与 `exit=1`），不交卡、不展示、不派工；任一条前置 `test -f` 非零时命令的 0／`partial` 绿路径**该 0 不算通过**，记 `incomplete` 与 owner 并停在交卡前。通过落授权 receipt `<任务根>/quality/tests/host-gate-<P#>-display.output`（五件与前置三件输出，格式同普通路线第 6 步）。**确认前**：用户看卡后、取这次真实确认前，在材料根下按 `shasum -a 256 spec.md phases/index.md <本张 Phase 卡> decision-log.md` 重算四行，与 display receipt 逐字比对；不一致先重跑同一门再取确认；核对通过落 `<任务根>/quality/tests/host-gate-<P#>-confirm.output`（五件；未重跑首行注 `sha unchanged`）。没有 confirm receipt 不取确认。

**派工 brief 必交件**：派 run-phase 子代理的 brief 必带 `host_gate_ref`——display 与 confirm 两份授权 receipt 的路径、`exit=0` 与四行 `material_sha256`；缺任一份、`exit=1`、材料根或四行 sha 与当前输入不一致时都不派工。

**并发**：按内核 R2，写集不相交的 Phase 可同批派工，最多三包在途；写集相交的 Phase 串行，后写者开工前重读前写者当前字节。

**设计侧的两路审查（本路线同样要求）**：派去写 Phase 卡的 spec-maker 实例按
`skills/spec-maker/SKILL.md` 第 6 步**自派**同源对抗一份与异源一份，不等主会话代派。
方向审不在本路线另设，按 `skills/task-breakdown/SKILL.md` 第 9 条在拆包后执行；异源审按 `skills/spec-maker/SKILL.md` 第 6 步。
两条都不因小改动或任务类型增减。**没派齐两路，即该设计单元未完成**，不许记通过、不许用同源冒异源、不许写「跳过」把缺口洗成结论；
异源不可用记 `unavailable`，不记 pass、不省成同源、owner 与恢复条件写清。异源 `review --action=record` 的 JSON 原件落 `quality/reviews/`；两路收齐的原件按 spec-maker 的落点写进
`<证据根><P#>/<inst>/review/`，不覆盖旧报告。
**路线边界**：这条义务只管**设计侧**（写卡的 spec-maker 实例）。实施结果的独立审查不由本路线另开轴：小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得，
不在本路线另加审查步；此处不得据此新增审查步。

**实施与目标测试（随本步，原 `implement-and-test` 步整段搬入）**：确认后实施，跑目标测试留命令、cwd、退出与回执；用 git diff --name-only 对真实改动和声明写集逐条比对，越界路径、原因、影响与测试失败分别具名记录，不混进通过。小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得。发现越界暂停该路径并回用户，不能静默扩写集；目标测试失败暂停物理交付，按 diagnosing-bugs 修到通过，无法修复保原件回用户；仅真实用户明确接受具名剩余风险并记录责任人后可继续，未答不继续。证据形状只按 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一节交，本路线不另写一份。

**小改动首写门（首写前，复用 build-code 既有入口）**：派工后、首次写入业务文件之前，由 run-phase 执行者跑 `node <工作树根>/tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<任务根>/quality/tests/<P#>-phase-progress.input.json`（输入文件只含 `{"phase_progress":{"phase_id":"<P#>","task_id":"<T###>"}}`）。这是既有 build-code 首写门，不是第二套 gate：它在写 `phase_progress` 游标前按本步契约路径读 `host-gate-<P#>-display.output` 与 `host-gate-<P#>-confirm.output`，校验两份都存在、各自有独立 `exit=0` 行、display 的 `argv --material-root` 与本任务声明的材料根逐字相等、四行 `material_sha256` 与当前 `spec.md`、`phases/index.md`、本张 Phase 卡、`decision-log.md` 逐字一致；任一不符非零退出，**不写业务文件、不写也不推进 `phase_progress` 游标**，停在首写前，记 `incomplete` 与 owner 回派发者。通过后该入口记录本 Phase 的 `phase_progress`（`0→1`），再实施卡。程序门之外的流程停点仍按流程停点记，不冒充程序强制。

**首写前后 diff（随本步实施）**：实施卡时在首次写入业务文件之前与之后各跑一次 `git status --porcelain=v1 -uall`（`-uall` 把未跟踪目录展开到文件；覆盖未跟踪、已暂存与未暂存改动），落 `<任务根>/quality/tests/host-gate-<P#>-diff-before.output` 与 `<任务根>/quality/tests/host-gate-<P#>-diff-after.output`：首写前该 Phase 的声明写集无新增路径，首写后新增路径 ⊆ 声明写集；写集外路径即停并回用户。

**读取**：方案作者先实际读取 skills/spec-clarify/SKILL.md 原方法，提供当前 spec、已确认上游决策材料与受控 named-artifact callbacks，沿原输入合同核对，不自行发现项目路径，也不启动 build-plan。（补：受控 named-artifact callbacks ＝由调用方逐个点名的成品件，如已确认的方向、已定的 spec 增量；没给清单就不猜，缺清单按本步「缺件停在哪」停。）

**分类**：逐条区分 Locked upstream decision（已答/已定上游决定）、Upstream unresolved item（上游明确留给规格的未决项）、New ambiguity（草稿中新发现歧义）。继承真实已答与适用范围、原选项/顺序/推荐和语义，不给已定决定换名重问。

**十维核对**：对原始需求与当前事实逐项核 user journey、page/surface、data/state、success、failure、permissions/actors、integrations/external effects、non-goals、deferred handoff、acceptance/evidence。unknown/deferred 保真实缺口，写影响范围、具名 owner 与下一动作，不补造事实或决定；这只索引未决，不另建规格或账本。

**分支与续步**：无实质歧义时显式记录 trigger=false、具名原因和零开放方向问题，这是已执行核对的结果，不是免读原方法。有实质歧义时仅当前 frontier 中已具前提的独立轴批问，不提前问依赖轴；发布卡即归还控制，结束当前调用。未获真实回复不修改 spec、不启动审查、不推断或代答；真实回复后按原方法续当前第5步，仅续已具前提轴，部分未答仍留未决，已答不复问。环境事实由 agent 核实，冲突 locked 决定的候选不伪装新选择；无法在原决定内成立就报告具体矛盾与修复条件，不能让用户补造选项。此处澄清不新增方案确认点；逐卡确认顺序不变。

**进入下一步条件**：spec-specify/spec-plan 与 spec-clarify 原方法已实际消费，材料可读；每张 Phase 卡已按「交卡—确认—派工」循环走完，未确认的卡不停设计流但不派工；小改动不建驾驶舱页，例外见下节。证据到达条件：该 Phase 每条 AC 的 `verdict.md` 已落盘（由 run-phase 第 5、6 步产出、判者未参与实现）、`quality/reviews/<P#>-disposition.md` 已落盘（第 9 步的四态处置）、且该 AC 的 `acceptance/index.json` 有行之后；缺了本 Phase 不算做完，停在证据未交齐那一步。

**缺件停在哪**：缺 spec 增量、缺两路审原件、缺收敛清单的「当前冷读」回填，或缺任何一张 Phase 卡、交卡前门未过或缺授权 receipt／`host_gate_ref`、首写门未过或 `phase_progress` 未记录、缺首写前后 `git status --porcelain=v1 -uall`，或缺某张卡的确认原件时停在本步，不写第一张 Phase 卡、不派工，也不把未确认的卡当已确认。

**谁补**：spec-maker 实例补 spec 与卡；卡的用户确认归主会话取，别人不能代确认。

### 6. `reflect-and-handoff` — 一致性核对与反思收口

**产物**：先读级别与路线逐AC核实际原件；按 spec-analyze 核一致性并做反思收口，stage-reflection 写业务仓 specs/Improvements.md 经验或具名无发现依据，越界记不可用不回落工具仓；内部 stage-handoff 发布并读回唯一绝对路径。

**进入下一步条件**：归纳→分类→真实阶段成本→发布→报告沿原owner；同一真实窗口只测一次、缺数据写本阶段无记录与原因；无 Git 操作，**不拿局部材料冒真实验收**。

**缺件停在哪**：缺 AC 逐条读回、Improvements 经验或具名无发现依据、真实阶段成本、可读回的 handoff 原件任一件时停在本步，不做物理交付。

**谁补**：流程执行者补前两件；stage-reflection／stage-handoff 的原 owner 补后两件，交接由它发布并读回同一份。

### 7. `closeout` — 物理交付

**产物**：实施和目标测试完成且无未决失败/越界后，调用 stage-close，读当前spec组PR正文，按授权执行提交、PR、合并；最终归档/清理前展示实际范围并取得原方法要求的一次真实确认。

**进入下一步条件**：物理交付前再读级别与路线、spec和测试原件，确认stage随实际make-decision；反思交接已可独立读回，操作/失败/清理逐项保真，未授权或失败项保持未执行。

**缺件停在哪**：缺 Git 授权原件、最终一次真实确认，或还有未决失败／越界时停在本步，不提交、不合并、不清理。

**谁补**：主会话补授权与最终确认；越界与未决失败回原写主修完再来，未授权或失败项保持未执行。

## 技能清单

下表逐项承接父 PRD 原31共用技能分母，必需／按需／跳过写在各自流程，不建中央矩阵。除退役项外统一读取 skills/<name>/SKILL.md 的唯一原定义，条件未命中就在当前日志写具体未触发理由，不因表中有名字而加载或调用全部技能。

| 技能 | 适用 | 触发或未触发理由 |
| --- | --- | --- |
| `mini-task` | 跳过 | 原31分母保留其名；独立路线已退役，入口能力改由 workflows/make-decision/scripts/entry-evaluation.mjs 承接，不读已删技能。 |
| `talk-with-zhipeng` | 按需 | 有会改变方向的未决问题才读原问答方法；零未决写理由，不追加空轮次。 |
| `decision-log` | 必需 | 每次来源、决定与未决项写入当前唯一日志前读取原方法。 |
| `deep-research` | 按需 | 存在会改变方向的具体未知才研究；无未知写跳过理由。 |
| `anysearch` | 按需 | deep-research 的外部发现获准且有真实缺口才调用；否则写未触发理由。 |
| `grill-with-docs` | 按需 | 出现已解决领域术语/冲突或需要质询时读原 owner；无触发留有源 no change 理由。 |
| `spec-clarify` | 必需 | 第5步先消费原方法的三分类与十维核对，再判问答；无实质歧义显式 trigger=false、具名原因和零开放方向问题，已答不复问。 |
| `spec-specify` | 必需 | 写方案步骤复用原方法与 WR001，产本级 spec，不启动 build-plan。 |
| `spec-prd` | 跳过 | 当前路线不写PRD，已有真实需求材料直接消费。 |
| `spec-analyze` | 必需 | 确认后及收口前按原方法核材料、真实答复与实际原件，一致性不冒验收。 |
| `testing-system-blueprint` | 按需 | 需要确定新测试方案时消费；已有明确目标 oracle 则直接使用，不重建体系。 |
| `test-routing-advisor` | 必需 | 实施前按真实 changed files 选择 simple/feature/fullstack 与针对性测试路线。 |
| `backend-testing` | 按需 | 命中后端/合同面才实际读并执行目标正反例；无后端写集写不适用。 |
| `frontend-testing` | 按需 | 真实前端写集才读与执行；无前端改动不调用。 |
| `fullstack-slice-testing` | 按需 | 跨端真实调用链才读；超出本级风险先沿级别与路线回用户选择。 |
| `isolated-browser-qa` | 按需 | 产生页面或真实浏览器可见变更并需要验收才读；无页面/浏览器面写不适用，不冒截图通过。 |
| `project-norm-init` | 按需 | 已授权目标确需新UI工程时读；无新工程不调用，风险扩大先重判。 |
| `design-source-readiness` | 按需 | 存在需消费的真实设计来源时读取；无来源或无UI设计面写未触发。 |
| `frontend-prototype-render` | 按需 | 需要真实原型帮助用户选择且在授权内才读；不靠原型替正式实现或验收。 |
| `frontend-component-quality` | 按需 | 真实UI组件改动触发原质量检查；无组件写集不调用。 |
| `wh-review` | 必需 | 实施结果就绪后由 run-phase 第 8 步自派独立审查与独立测试，到达条件是实施相位内产出审查原件；本路线不另加审查步。 |
| `intake-decision-review` | 跳过 | 本级无方案审，不触发 intake 审查镜头；指方案卡层，不是代码审查（代码审查由 run-phase 第 8 步自派）。 |
| `plan-ceo-review` | 跳过 | 本级无方案审，跳过计划镜头；指方案卡层，不是代码审查。 |
| `review` | 按需 | 实施结果就绪后由 run-phase 第 8 步自派 Standards/Spec 两面；本路线不另开审查轴。 |
| `simplicity-guard` | 按需 | 有具体重复或不必要能力疑点时在写方案自检消费，不作为独立审查轴。 |
| `plan-design-review` | 跳过 | 无方案审，UI检查只按实际测试面；指方案卡层，不是代码审查。 |
| `architect-code-review` | 按需 | 架构风险出现时由 run-phase 第 8 步的审查按既有分级调用；本路线不另加审查轴。 |
| `diagnosing-bugs` | 按需 | 真实测试RED/失败或性能回退时读原紧反馈方法；无失败不空跑诊断。 |
| `stage-reflection` | 必需 | 阶段末一次归纳、经验、交接、真实成本；局部Phase不另开成本窗口。 |
| `stage-handoff` | 必需 | stage-reflection 内部发布并独立读回同一份交接，不重复发布。 |
| `resolving-merge-conflicts` | 按需 | 已授权物理交付遇真实merge/rebase冲突时读；无冲突不调用。 |

材料作者另须在写方案步骤读 skills/spec-plan/SKILL.md 原 Phase+纯指针索引方法；它不替换31分母。 answer-as-page 与 stage-close 也不替换原31分母：前者按下节出页条件消费；后者在最后一步物理交付消费 skills/stage-close/SKILL.md，授权与最终close确认沿原owner。

## 驾驶舱

到达出页条件时调用 skills/answer-as-page/SKILL.md 原方法：三个以上相关概念、分支、多维对比或层级关系适合出页；没有这些信息形状时记录未触发理由。小改动不建页是具名例外，理由引 N6「小聊、一句事实、纯文字不出页」；本路线跳过生成调用。

出页后四类更新时点为：骨架确认后、每细化完一包、方向/范围/验收实质变化、Phase 定稿或收口前；只改措辞或指针不生成。路径由调用者指定，默认任务库证据区 overview-<date>.html 与同名 .nodes.json；同一页面 owner 串行更新，先读旧页/侧车，安全原子写，中断保旧件与真实失败。

页面按skills/answer-as-page/SKILL.md 原 owner 的当前页面结构读取当前材料、task facts、测试、审查、真实改动；缺环标「缺」，未产生写「尚未产生＋到时会填什么」。顶部显示 decision-log 的 sha256/字节/行数指纹、时间与当前步骤。页面是只读派生，不新增进度账本，不反写任务事实；来源、比较基准或工具缺失如实记录。生成/QA 仍沿 answer-as-page 与 isolated-browser-qa 的真实场景；未生成不报页面通过。

## 方法来源与失败

方法写作指向 skills/spec-specify/SKILL.md「技能写作规范（WR001）」；本流程仅编排，不复制专业方法。原始执行、测试、审查与用户答复沿现有记录接口保单份，失败和未执行保持真实。表与正文通过只证明材料契约，真实调用/页面/同范围减负与成本必须按当前spec验收，未取得写 incomplete 与具体条件/owner。
