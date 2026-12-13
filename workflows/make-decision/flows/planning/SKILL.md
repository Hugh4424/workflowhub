---
name: make-decision-planning
description: 规划任务两次确认方向骨架与八字段任务卡，交写PRD阶段，不实施。
---

# 规划流程

## 边界与读取点

先只读根 SKILL「入口路由」和当前 decision-log.md「级别与路线」，按真实用户选择本流程。流程步骤、实施/审查、收口、验收各自到达时读同节；本流程实施不适用，审查/收口/验收仍独立读取，读不到按复杂并记缺口与owner。四动作调研、大纲、决策、收敛保持，深度随任务；不写死问题数或轮数，真实未决清零才收敛。跳过是不调用，未命中条件写理由，不空跑技能。只写 make-decision 阶段事实，不产 spec/Phase，不做实施或物理交付。接手者做首动作前，先读原提供者在执行首行写下的任务性质与所选路线：性质与档位分开，性质不明只保事实、影响范围与具名 owner，不补定值；规划仍只规划，不据性质实施，也不据性质自动升降档。

需求变化触发新一轮讨论：用户新增或修改需求、范围、验收或非目标时，必须新起一个 talk 批次，不得以「前一批已问完」或「当前 chat 消息」替代；新批次记录触发它的需求变化原 ref 与批号。零问题仍合法，但必须写明已问过什么、为什么无问题，不能只写「无问题」。进入逐任务卡收敛前先做一次 grill 检查：方向、范围、验收三项若有未答问题，必须问；三项都已答且无新问题，才可记「无问题」并写理由。

流程执行者选步骤前读取「级别与路线」；组装审查前读取「级别与路线」；反思与交接前读取「级别与路线」；逐 AC 对账前读取「级别与路线」。本路线实施不适用，物理交付也不适用。原 ref 缺失或不可回读、该节或关键事实缺失时记具体缺口与 owner，按复杂路线处理，不冒用户授权，不用另一节重复原值兜底。

## 步骤证据与退出

本节与普通流程逐字相同，见 `workflows/make-decision/flows/normal/SKILL.md#步骤证据与退出`。

## 中途重判

每次取得真实改动与影响证据、准备继续步骤或审查时，对照已选路线承诺的交付物、AC、独立用户故事是否变化；核跨层或层间影响，以及新增架构、迁移、权限、安全等未知风险。真实 diff 与影响证据用于说明变了什么，不凭 diff 大小或 Phase 数量改级或加审。

发现超出原判断的影响就暂停相关路径，按根 SKILL「入口路由」展示新增事实、再问一次类型、等真实答复、记新事实，不再生成新推荐；未答不得改级，保留原选择和待答，其余授权内安全工作继续。已有授权继续有效，分别核对当前授权是否涵盖改动、真实写集是否越界；新增方向或范围未获许可时回用户选择，只停该相关路径，审查建议不能代用户改级。

在同一决策记录 decision-log.md「级别与路线」追加变更，保留旧级别与旧判断，写新增事实、证据原 ref、用户真实选择或未答、理由、新范围与影响；入口取值沿唯一原 ref，不复制原始返回，不改写历史判断。

升级保留已完成的方向、方案、spec/Phase 与实施，只补未做步骤与适用审查，已写代码补一次代码审，不重做调研；按根 SKILL「升级到复杂流程与材料接管」逐项核已有输入和真实缺口后接续。只有用户明确选择才降级，并记录理由与新范围；代理只能建议，不得自动降级。风险未变保持原级别与原路线，风险未变不加审；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得，不因“看起来大”改判。

本路线仍只规划、不产 spec/Phase、不实施；若目标变为实施，先回用户确认目标与路线，再按接管清单补该路线未完成前置，不能把规划成果存在当实施授权。

## 步骤

### 1. `entry-route` — 入口与规划级别

**产物**：四档问法与真实原答（「- 用户选择：<档位>」紧跟「- 原 ref：<可回读 ref>」两行）只写 decision-log.md「级别与路线」；未答保持未选，规划只规划不改档。

**进入下一步条件**：入口把四档列全、问一次；有真实原答且原 ref 可回读才按所选档继续，缺原 ref/未答保持未选并记缺口，不按推荐开流程。

### 2. `direction-outline` — 方向大纲

**产物**：任务组方向大纲、目标、边界、可推翻依据与原始需求来源。本步出口按共用步骤 `requirements-discovery-gate`（声明面见根 `#common-steps`，闸正文见 `#requirements-discovery-gate`）：八动作与 S1–S8 停点只读该节。

**本档差异**：产物是方向大纲，只澄清路线、不切实施票；本档不复制闸正文，也不在此预读拆包方法。规划正文仍归规划路线维护者，闸方法与挂载点不在本档重写。

**本步出口真门（`step2-replies`）**：本步完成不看 `talk/` 目录在不在，看证据区有没有一份 `step2-replies.v1` 批次，由 `node tools/cli/record-planning-evidence.mjs --slug=step2-replies` 写入。批次必须有 `display` 展示回执（`id`／`sha256`／`displayed_at`／`host`／`version`；`rows` 首行恰为「来源｜原话｜意图｜判据」）、`source_index_ref` 与当前需求正本的 `sha256`、`source_set`（与正本解析出的 id 集合完全相等）、`answered_version`，以及每条需求一条 `replies`：`answer` 非空且不是「未确认」，`version` 等于 `answered_version`，`display_sha256` 等于展示字节，`reply_ref` 在 `quality/evidence/decision-log-refs/talk/` 下且文件名含批次 `id`、字节 sha 与 `reply_sha256` 相等，不同 id 不复用同一 `reply_ref`。缺一条就红并点名缺答复的 R 编号；组级答复、一句总话、只写目录都不算。判据只在 `src/planning-gate/domain/planning-reply-rule.mjs#judgeStep2Replies`，读取在 `runtime/stage/planning-evidence.mjs`。

**三问判据位（诊断三问）**：方向大纲前三行先答三问——①它原本应该怎样；②这个症状可能从哪来；③怎么证伪我的猜测。每问「算答过」的判据与答不出第二问时的停点只读正本 `specs/acceptance/acceptance.md#改法成立前先答三问（诊断）`；本节只给问句标签，不重写判法。答不出第二问时先读原调用与上下游原件、不写改法、不切任务票。

**进入下一步条件**：大纲仍为假设，不提前切实施票或承诺代码方案；方向大纲没有这三行，不得进第 3 步（三问都不适用时写一行理由，同样视为满足，判法只读正本同一节）。

### 3. `research` — 方向调研

**本步出口**：另挂共用步骤 `solution-research-gate`（声明面见根 `#common-steps`，正文见根 `#solution-research-exit`）：现状依据、候选取舍、具体草图与用户同版答复落 `decision-log.md#方案调研与确认`；未取得同版肯定答复即停在本步，不进入第 4 步拆规划任务。
**调研出口五件**：本步完成不看「有没有一份报告」，看下面五件证据（三张表＋独立最小链＋坏样本回放）是否齐；缺一件就停在本步、点名缺件与 owner，不进第 4 步。五件各有固定文件与章节，`steps.json` 第 3 步按 `path#章节` 声明，检查器按同一读法回读。

- 现状运行证据 `quality/evidence/research/planning-current-capability.md#现状运行证据`：每条「我们已经有这个能力」后跟命令、输入、真实根、读数与捕获回执；拿不出回执的行写「未验证」＋owner，不拿「代码在、测试有引用」当能力。
- 未验证假设 `quality/evidence/research/planning-assumptions.md#未验证假设`：六列（假设｜影响的承诺｜可推翻的观测｜验证方法｜提供者｜最晚关闭步骤）一行不缺；同文件还必须有 `#到期处置` 段（哪条到期、撤回哪条承诺、owner 是谁），那一段由第 4 步入口落，本步只核它在。
- 历史故障账 `quality/evidence/research/planning-history-faults.md#历史故障账`：四列（旧推断｜旧原件｜这次复算｜被推翻的现值）；至少一条旧「已具备」被改写「被推翻」并给现值，不只写「复核了历史，结论一致」。
- 独立最小链 `quality/evidence/verify/planning-minimal-chain.md#最小链`：由没参与写方案与实现的执行者本人写，七件齐（执行者标识｜独立性依据｜真实输入｜命令｜回执｜退出码｜目标效果）并附身份/会话原件；作者自己跑不算独立，缺身份原件记 `incomplete`＋owner。
- 坏样本回放 `quality/evidence/research/planning-history-replay.md#回放`：副本里删掉一条关键调用回执原件（不是只删表里的引用），由未参与写作的读者重读方向，写出哪条「已具备」不再成立。
缺件时的出口话逐字：「缺 <件名>（<路径>），停在第 3 步，不进第 4 步」；同时写 owner 与恢复条件，不用默认值、占位件或「差不多齐」补齐。

**开工门（`research_open`）**：本步第一个 `search`／`fetch` 之前、内部 brief 生成之前，先核第 2 步批次是不是当前展示的那一版。`runResearch` 调用时传 `planning: true` 与 `openGate: judgeResearchOpen({ batch, currentVersion })`；缺 `openGate`、批次版本与当前展示不同版、或有「未确认」条目时，返回 `state=blocked`，`external_calls=0`，不调任何检索／抓取，回执写到 `quality/evidence/research/` 并带 `input_gate` 与 `external_calls`。内部 brief 由 `skills/decision-maker/scripts/dispatch.mjs` 在写任何文件前调同一判定：上下文包必须显式带 `planning: true` 与 `input_gate.answered_version`（以及 `display_version`）；声明了规划却缺 `input_gate` 时同样 exit 1、`PLANNING_OPEN_GATE_MISSING`、不建输出目录；错版 exit 1。检查器第 3 步读回执时要求 `input_gate.answered_version` 等于当前批次 `answered_version` 且 `external_calls` 是整数；拒绝回执要求 `external_calls===0`。判据在 `src/planning-gate/domain/planning-reply-rule.mjs#judgeResearchOpen`。
**产物**：按真实方向未知执行内部先图后源及有界外部调研，候选、取舍、依据与实际未解项可读。

**进入下一步条件**：Talk消费唯一canonical报告；无具体外部缺口时写理由，跳过是不调用，不空跑。

**旧改对象**：调研出口按根 `#legacy-choice-gate` 出影响清单与二选一题，未答显示待答；不是旧对象写一行理由沿原路。

**旧改机检（本步出口）**：缺清单、九列或连续编号不对、题面五件不齐、题面 sha 与清单当前字节不符时本步判不完成，缺口码 `LEGACY_CHOICE_*`（`LIST_MISSING`／`LIST_SHAPE`／`QUESTION_INCOMPLETE`／`SHA_MISMATCH`）；判据在 `src/decision-chain/domain/legacy-choice-rule.mjs`，完成证据是本步 `legacy_choice` 声明的 `decision-log.md`。零信号任务（无题面句、无清单、无 `L-NN`＋sha 引用）放行，但声明了 `旧功能改造` 却零信号时红为 `LEGACY_CHOICE_DECLARED_NO_RECORD`。

### 4. `outline-revision` — 大纲修订与任务组拆分

**本步入口**：先消费 `decision-log.md#方案调研与确认` 的同版当稿认可，再必须按 `skills/task-breakdown/SKILL.md#breakdown-method` 读拆包并拆规划任务；未认可、否决、待答或答复属另一版时停在本步入口，不读拆包正文、不写正式意图、不派包作者。

**到期消费**：入口同时读 `quality/evidence/research/planning-assumptions.md#到期处置`；「最晚关闭步骤」已到（本路线＝第 3 步）仍未验的假设一律标「已退出」，撤掉它在方向骨架里撑的那条承诺并写 owner 与撤回的承诺，不再用 unknown 继续撑承诺。到期项仍挂在骨架里时停在本步入口，不回第 3 步重写整表。

**旧改消费**：先核本题原答与清单 `sha256` 同题面一致，再写受影响范围；缺原答或 sha 不符时停在本步、只写待答（判据见根 `#legacy-choice-gate`）。

**旧改机检（本步入口）**：缺原答或未答写了「受影响范围」时本步判不完成，缺口码 `LEGACY_CHOICE_ANSWER_MISSING`／`LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER`／`LEGACY_CHOICE_SHA_MISMATCH`；完成证据是本步 `legacy_choice` 声明的 `decision-log.md`，范围节只认 `decision-log.md` 里标题含「受影响范围」的那一节。

**产物**：研究修订后的方向骨架、各任务独立交付/验收单元、范围与依赖/共享路径次序。

**三问落到任务票**：任务票＝本步的各任务独立交付／验收单元，不是第 7 步的逐任务卡。每张任务票的验收要有一条能证伪②的检查：弄坏哪一处必红、看到什么算猜错（判法与停点只读正本 `specs/acceptance/acceptance.md#改法成立前先答三问（诊断）`）；任务票还要原样带上②「症状从哪来」那一句，缺这一句即该票不成立、退回本步、不派包作者。

**复算门（`breakdown_recompute`）**：本步出口解析拆包件现有的两张表（任务表「任务｜一句目的｜包｜需求｜写集｜验收一句｜依赖」与需求→AC 表「R｜…｜包｜任务｜AC」），不另建任务表。四项硬判：①依赖只能指向任务表里更早出现的任务，倒序或未知依赖各红并点名任务；②一条 AC 只能落一个任务，双落即红并点名 AC；③任务表需求集合、需求→AC 表需求集合与第 2 步同版 `source_set` 三向相等，缺项／重复各点名；④每个任务要有一条 `one_person` 判断，判 `two`（两人才能做完）必须写理由与复核人。独立复算回执 `breakdown-recompute.v1` 落 `quality/evidence/breakdown/<task-id>-breakdown-recompute.json`，由没参与写拆包的读者写：`reader_id`、`source_sha256`（当前拆包件字节 sha）、`mapping`、`dependencies`、`one_person`；`reader_id` 与检查器执行者相同即红。判据在 `src/planning-gate/domain/breakdown-recompute-rule.mjs#judgeBreakdownRecompute`。本步新增判据只减少既有 9 条基线红，不增加失败名。

**进入下一步条件**：完整需求各有落点或具名缺口，独立单元不拆一半给别任务，共享写主明确。

### 5. `approve-outline` — 第一次确认方向骨架

**首调用**：实际展示之前，由现主会话向指定的唯一内容作者发**第一次实际内容调用**。
该作者执行 `skills/task-maker/SKILL.md` 的规划分支并读 `skills/spec-prd/SKILL.md` 整体方法与
`skills/spec-prd/templates/planning-prd-template.md`；
输入是第四步方向骨架、全任务原需、已切包与共享定义，**不等第七步产首图**。
它交同一 `prd.md` 的整体骨架与首版三列地图，各包 `tasks/` 路径可标待建，不提前写任务详情。

**证据区地图（`prd-map`）**：三列薄地图先落证据区，不先写工作树。由 `node tools/cli/record-planning-evidence.mjs --slug=prd-map` 写一份 `prd-map.v1` 到 `quality/evidence/decision-log-refs/talk/`：`rows` 恰三列（任务｜一句话目的｜task 文件）、`map_sha256` 是三列行规范字节的 sha、`answered_version` 是建图时第 2 步被答的那一版（必须与所引第 2 步批次相等）、`display` 是主持人展示回执（`id`／`sha256`＝地图 sha／`displayed_at`／`host`／`version`）。展示之后才向用户问第一次确认；答复要引用本次展示 `id` 与地图 `version`。

**首写门（`approve-outline`）**：工作树 `prd.md` 与具名 `tasks/T<数字>-<任务名>.md` 的第一次写入，必须同时满足四件才有资格：①`decision-log.md#方案调研与确认` 的结论是「认可当稿」，且 `material_refs` 含地图、展示回执、第 2 步批次、第 4 步复算四件并都可读；②地图三列且 `display.sha256 === map.sha256`；③确认原件是任务根下最新一份 `make-decision-approve-outline`，`created_at` 不早于展示时刻，`reply` 含本次展示 `id` 与地图版本；④目标字节里的地图表与证据区地图逐行相等（写 `tasks/` 文件时该文件必须已在地图 `task 文件` 列）。缺任一条时两个保存入口（`artifact --stage=make-decision` 的规划首写、`artifact --stage=build-prd name=prd.md`）都拒绝且目标字节不变；`confirm --decision=approve-outline` 的 `materialRefs` 缺件或不可读时记不下来。判据在 `src/planning-gate/domain/prd-first-write-rule.mjs#judgePrdFirstWrite`，两个入口与 `runtime/interface/human-confirm.mjs` 只做字节读取与异常映射。

**产物**：整体骨架与首版三列地图（`任务｜一句话目的｜task 文件`，路径可待建）；
用户对当前方向骨架的真实第一次确认原件。

**保存与确认的同一判定（P26）**：`prd.md` 的保存走同一判定——确认前交齐五类供件（`prd-map.v1` 地图件、它的展示回执、第 2 步批次、第 4 步复算、最小链回执），缺件时 `PLANNING_CONFIRM_*` 不落记录；地图件由内容作者在展示前写入证据区（含 `version` 与 `display` 回执），主持人展示的就是它；保存时四件与展品地图必须同版，缺件或漂移 `PLANNING_SAVE_*` 且旧字节不动；具名 `tasks/T<n>-*.md` 的首次写入仍走原首写门（P24 的地图成员判定，不是这套四件）；便携 `run` 的 terminal 记录不构成保存授权。

**进入下一步条件**：骨架展示与答复绑定，未答保草稿；确认后才做方向审。
拒绝、要求修改、取消、未答或确认的是另一稿都仍是草稿，不进方向审与任务详情。

### 6. `direction-review` — 一次方向审

**产物**：骨架确认后沿wh-review方向轨做方向审一次，保盲审材料、provider事实、原始finding与处置。

**读回本次骨架与同版问答**：方向审请求必须给 `planning_binding: {confirmation_ref, outline_ref}`；`materials.convergence_outline` 的 `sha256` 必须等于确认记录里同 ref 那条绑定的 sha；通过后 `request.subject.planning_binding` 留确认 ref 与两个摘要，版本不符即 `PLANNING_REVIEW_VERSION_MISMATCH`、provider 调用为零，缺字段即 `PLANNING_REVIEW_INPUT_MISSING`。

**进入下一步条件**：真实来源与覆盖限制可读，不以建议代用户选择，不追空finding重复审查。

### 7. `task-convergence` — 逐任务卡收敛

**缺供件即停**：写派发件前先核第 5 步确认、第 6 步方向审回件（含两摘要）与全部 finding 的逐项处置；缺一件即 `PLANNING_SUPPLY_UNMET`、exit 1，且不建输出目录。

**第二持续调用**：第五步真答与第六步方向审处置交回后，在第七步入口发**第二次持续调用**；
这一次持续到全部包详情交回。该作者自派各包收敛、研究与审查执行者；
**包执行者只回本包草稿与两行增量，不写共享 `prd.md` 或 `tasks/`**。

**本路线派谁**：本路线派 task-maker 单元（`skills/task-maker/SKILL.md`）；它在写任何 PRD 增量之前派内部的**专职 prd 写者**（只读 `skills/spec-prd/SKILL.md`）：它只交 PRD 增量、不兼写 task，是 task-maker 内部的写者，不是第五个单元；本节的任务分节仍是 task-maker 本实例的活。

**逐包三处同批落**：每包完成后，由同一执笔重读当前 `prd.md`，同批写
①具名任务文件 `tasks/T<数字>-<任务名>.md`（七段形状读
`skills/spec-task/templates/task-template.md`，逐格判据读 `skills/spec-task/SKILL.md`）、
②`prd.md` 三列地图的该包行、③附录 B 的该包覆盖行；写完按下游读法回读同一对象。

**产物**：逐任务卡八字段：任务目标；范围与不做什么；调研与依据；方向与方案（含取舍）；依赖与顺序；验收标准；风险与未知；产出物与消费者。每卡保N6调研/发散/收敛/就地讨论/定验收的动作与来源。
**八字段写在具名任务文件的七段里，不写进 `prd.md` 的任务卡节**：`prd.md` 只留整体与导航。

**中途失败**：保已写草稿与原错误，点名缺哪一件（task、地图行、覆盖行），不声称多文件事务成功；
恢复时重读真实三处，只补受影响增量，不重写前包字节。

**进入下一步条件**：真实未决清零；零未决写来源理由，不写死问题数或轮数；任务卡方向可独立交付验收但不写实现代码；三处同批齐；逐任务卡沿用第 4 步的②原句与证伪检查，缺②的逐任务卡按未收敛记。

### 8. `detail-review` — 一次任务卡细节审

**审的对象**：决策层的调研、方向、方案、决定与顺序。第七步**不再把范围、依赖、验收、风险
写成任务正文副本**；本步只留决定与指向具名 `tasks/` 文件的指针。
任务正文只在具名 `tasks/` 文件里；两处不一致时**以具名任务文件为准**，回原执笔改同一稿。

**产物**：沿wh-review detail轨做细节审，审全部任务卡的调研、方向、方案、决策与顺序一次，保原始审查事实与处置。

第 8 步纳入：逐卡核对「谁／何时／失败信号」与 `skills/task-breakdown/SKILL.md#breakdown-method` 的五问；由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/` 的 detail 回件；材料未提供的写覆盖限制并点名该卡。

**进入下一步条件**：逐卡收敛完成，方向或验收分歧回真实用户，其余安全修复；不把结构检查冒质量通过。

### 9. `approve-details` — 第二次确认任务卡细节

**展示内容**：全 `prd.md`、全部 `tasks/` 文件、附录 B 覆盖表，与**「与第五步的差异」**
（无差异也要给一条来源理由）。旧地图答复不能替代本次最终答复。

**产物**：真实第二次确认当前任务卡细节、范围、风险与验收原件。

**不能用骨架答复代替，按展示字节摘要判同版**（实现只证明确认调用时读到的字节；展示时刻捕获见本包 Phase 卡「证明上限」）：确认记录逐条材料写 `{ref, bytes, sha256}`；材料根已有任一 `tasks/T*.md` 时必须覆盖工作树 `prd.md` 与每个已存在任务文件，缺一件即 `CONFIRMATION_MATERIAL_SCOPE`。

**进入下一步条件**：本次展示后的用户答复可读；未答保草稿，不能用骨架答复代替。

### 10. `reflect-and-handoff` — 一致性核对与反思收口

**产物**：验收者重读级别与路线，spec-analyze核最终决定和真实问答/审查；stage-reflection 写业务仓 specs/Improvements.md 经验或具名无发现依据，越界不可用；内部stage-handoff发布并读回唯一交接绝对路径。

**进入下一步条件**：真实阶段成本沿原窗口一次，失败/缺数据写本阶段无记录与原因；驾驶舱按下节更新，未产生与未验项不冒通过。

### 11. `closeout` — 交接写PRD阶段

**交什么**：把这些**完整材料**与**两答原件**交后续执行者：
整体 `prd.md`、全部 `tasks/T<数字>-<任务名>.md`、附录 B 覆盖表、
第五与第九步两次真实答复原件、来源与风险缺口、唯一交接原件；
**不再要求补跑 `build-prd`**。旧 `build-prd` 同稿入口仍可用，但不作为本路线的必需前置。

**产物**：把已确认方向、八字段任务卡、来源、风险/缺口及唯一交接原件交给**后续执行者**（下游接手的 PRD 作者或实施者）；接收者读取decision-log「级别与路线」。本路线不把补写 PRD 当必需前置，旧 `build-prd` 同稿入口仍可用。

**进入下一步条件**：本路线不产 spec/Phase，不做实施、不做物理交付；只交接，执行下一阶段仍沿真实用户授权，不自动启动后继工作。

## 技能清单

下表逐项承接父 PRD 原31共用技能分母，必需／按需／跳过写在各自流程，不建中央矩阵。除退役项外统一读取 skills/<name>/SKILL.md 的唯一原定义，条件未命中就在当前日志写具体未触发理由，不因表中有名字而加载或调用全部技能。

| 技能 | 适用 | 触发或未触发理由 |
| --- | --- | --- |
| `mini-task` | 跳过 | 原31分母保留其名；独立路线已退役，入口能力改由 workflows/make-decision/scripts/entry-evaluation.mjs 承接，不读已删技能。 |
| `talk-with-zhipeng` | 必需 | 大纲、模块或任务卡收敛中的真实问答消费原方法；未答保待答。 |
| `decision-log` | 必需 | 每次来源、决定与未决项写入当前唯一日志前读取原方法。 |
| `deep-research` | 必需 | 调研步骤按真实缺口读原 R0–R5 方法；内部必做，外部仅按缺口与授权。 |
| `anysearch` | 按需 | deep-research 的外部发现获准且有真实缺口才调用；否则写未触发理由。 |
| `grill-with-docs` | 按需 | 出现已解决领域术语/冲突或需要质询时读原 owner；无触发留有源 no change 理由。 |
| `spec-clarify` | 跳过 | 本阶段交方向/任务卡，不另跑规格阶段；到后续 build-plan 再按真实歧义消费。 |
| `spec-specify` | 跳过 | 本阶段不写实施 spec；后续实际作者消费原方法，不提前加载全文。 |
| `spec-prd` | 按需 | 第11步只把已确认任务卡交写PRD owner；真正进入 build-prd 才读，不在当前阶段空跑。 |
| `spec-analyze` | 必需 | 确认后及收口前按原方法核材料、真实答复与实际原件，一致性不冒验收。 |
| `testing-system-blueprint` | 跳过 | 本阶段无实现，后续实施设计/测试 owner 到达时再消费。 |
| `test-routing-advisor` | 跳过 | 本阶段只交决策材料，无实现测试路线需要重判。 |
| `backend-testing` | 跳过 | 无实现；后继实际后端测试者到达后消费。 |
| `frontend-testing` | 跳过 | 无前端实现；后继消费者按实际写集触发。 |
| `fullstack-slice-testing` | 跳过 | 本阶段不实施跨端链路，留后继真实消费者。 |
| `isolated-browser-qa` | 按需 | 产生页面或真实浏览器可见变更并需要验收才读；无页面/浏览器面写不适用，不冒截图通过。 |
| `project-norm-init` | 跳过 | 无UI工程实施，不预建未来项目。 |
| `design-source-readiness` | 按需 | 存在需消费的真实设计来源时读取；无来源或无UI设计面写未触发。 |
| `frontend-prototype-render` | 按需 | 需要真实原型帮助用户选择且在授权内才读；不靠原型替正式实现或验收。 |
| `frontend-component-quality` | 跳过 | 当前阶段无组件实现，后继组件 owner 按真实改动触发。 |
| `wh-review` | 必需 | 方向审与任务卡细节审各沿原 wh-review 方法；不可用与失败保原件，不冒通过。 |
| `intake-decision-review` | 按需 | 原 wh-review 选定 intake 镜头时消费，未选不另起审查。 |
| `plan-ceo-review` | 按需 | 方案/方向审查真实选中产品镜头才读，不额外发起审查轮。 |
| `review` | 按需 | 真实审查需要对应镜头时读；当前无实现diff不冒代码审。 |
| `simplicity-guard` | 必需 | 当前方案取舍或已有审查 packet 使用原 P0–P3/并发镜头；不单开审查。 |
| `plan-design-review` | 按需 | 存在实际设计面且当前方案审选择该镜头时消费；否则记录未触发。 |
| `architect-code-review` | 按需 | 仅后继真实代码审到达时消费；本阶段方向审不冒实现审。 |
| `diagnosing-bugs` | 按需 | 真实测试RED/失败或性能回退时读原紧反馈方法；第 2／4 步答②（症状从哪来）时读其 §2 复现缩小与 §3 竞争假设；无失败不空跑诊断。 |
| `stage-reflection` | 必需 | 阶段末一次归纳、经验、交接、真实成本；局部Phase不另开成本窗口。 |
| `stage-handoff` | 必需 | stage-reflection 内部发布并独立读回同一份交接，不重复发布。 |
| `resolving-merge-conflicts` | 跳过 | 本路线只交方向材料；有另行真实Git授权且冲突时才由交付owner消费，不自动物理交付。 |

本阶段不加载后继实施设计方法全文。 answer-as-page 与 stage-close 也不替换原31分母：前者按下节出页条件消费；本阶段无物理交付，不调用 stage-close。

## 驾驶舱

到达出页条件时调用 skills/answer-as-page/SKILL.md 原方法：三个以上相关概念、分支、多维对比或层级关系适合出页；没有这些信息形状时记录未触发理由。符合条件才由本流程主会话作为生成 owner 调用，不以示例数据或产物存在冒真实生成。

出页后四类更新时点为：骨架确认后、每细化完一包、方向/范围/验收实质变化、Phase 定稿或收口前；只改措辞或指针不生成。路径由调用者指定，默认任务库证据区 overview-<date>.html 与同名 .nodes.json；同一页面 owner 串行更新，先读旧页/侧车，安全原子写，中断保旧件与真实失败。

页面按skills/answer-as-page/SKILL.md 原 owner 的当前页面结构读取当前材料、task facts、测试、审查、真实改动；缺环标「缺」，未产生写「尚未产生＋到时会填什么」。顶部显示 decision-log 的 sha256/字节/行数指纹、时间与当前步骤。页面是只读派生，不新增进度账本，不反写任务事实；来源、比较基准或工具缺失如实记录。生成/QA 仍沿 answer-as-page 与 isolated-browser-qa 的真实场景；未生成不报页面通过。

## 方法来源与失败

方法写作与失败口径只读 `skills/spec-specify/SKILL.md#技能写作规范wr001`；本流程仅编排，表与正文只证明材料契约；执行/测试/审查/答复与成本按当前 spec 验收，失败与未取得写真实与 incomplete＋具名 owner。
