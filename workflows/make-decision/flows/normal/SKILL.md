---
name: make-decision-normal
description: 普通任务在定方向内完成方案审、一次确认、一致性核对与交接；实施、测试、提交与收口交 build-code。
---

# 普通流程

## 材料、身份与读取点

先只读根 SKILL「入口路由」及 decision-log.md「级别与路线」，选中本路线后执行以下步骤；不重跑复杂15步。流程步骤、实施/审查、收口、验收各在到达时重新读取同一节，缺失按复杂并记具体缺口与owner，不把未答当授权。判级只认用户选择与它自己的原 ref，级别不写入新字段。接手者做首动作前，先读原提供者在执行首行写下的任务性质与所选路线：性质与档位分开，性质只由原提供者按原需或原答 ref 写，性质不明时只保事实、影响范围与具名 owner，不凭标题或模型名补定值。新功能先追真实调用与数据形状；故障先在原入口稳定复现再一次缩一个输入；重构先固定旧行为再迁 caller。

本路线在 make-decision 内完成方案、确认、逐包收敛、整体方案审、一致性核对、反思与交接；实施、测试、提交与收口交 build-code，本阶段不写 build-code 阶段行，也不做实施或 Git 交付。spec、独立 Phase 与纯指针 phases/index.md 是材料，不是阶段执行。复用 spec-specify/spec-plan 原方法，按 AGENTS post 材料覆盖条款写入；不得新增运行时 Phase 数量 gate。

不写死问题数或轮数，收敛以真实未决清零为准；零未决写来源与理由，跳过是不调用，不用空跑或复制技能充数。每项未知保实际缺口与下一owner。

需求变化触发新一轮讨论：用户新增或修改需求、范围、验收或非目标时，必须新起一个 talk 批次，不得以「前一批已问完」或「当前 chat 消息」替代；新批次记录触发它的需求变化原 ref 与批号。零问题仍合法，但必须写明已问过什么、为什么无问题，不能只写「无问题」。进入逐模块收敛前先做一次 grill 检查：方向、范围、验收三项若有未答问题，必须问；三项都已答且无新问题，才可记「无问题」并写理由。

流程执行者选步骤前读取「级别与路线」；确认后实施与组装审查前读取「级别与路线」；反思与物理交付前读取「级别与路线」；逐 AC 对账前读取「级别与路线」。原 ref 缺失或不可回读、该节或关键事实缺失时记具体缺口与 owner，按复杂路线处理，不冒用户授权，不用另一节重复原值兜底。

## 步骤证据与退出

完整路线的步骤证据沿用根 SKILL 检查器：状态列未收敛或证据类具名缺口影响退出，格式/命名缺口只报告；合法旧形状不因非零被误拒。
本路线保留正向对照，不把两份旧 mini（同卡 P8:100）或格式通过当作步骤完成。

## 中途重判

每次取得真实改动与影响证据、准备继续步骤或审查时，对照已选路线承诺的交付物、AC、独立用户故事是否变化；核跨层或层间影响，以及新增架构、迁移、权限、安全等未知风险。真实 diff 与影响证据用于说明变了什么，不凭 diff 大小或 Phase 数量改级或加审。普通续步遇到持续失败或长耗时，先找新事实、改假设或换方法；耗时与失败次数不撤销授权，原失败保留，不自动停，也不因此把普通任务改判。

发现超出原判断的影响就暂停相关路径，按根 SKILL「入口路由」展示新增事实、再问一次类型、等真实答复、记新事实，不再生成新推荐；未答不得改级，保留原选择和待答，其余授权内安全工作继续。已有授权继续有效，分别核对当前授权是否涵盖改动、真实写集是否越界；新增方向或范围未获许可时回用户选择，只停该相关路径，审查建议不能代用户改级。

在同一决策记录 decision-log.md「级别与路线」追加变更，保留旧级别与旧判断，写新增事实、证据原 ref、用户真实选择或未答、理由、新范围与影响；入口取值沿唯一原 ref，不复制原始返回，不改写历史判断。

升级保留已完成的方向、方案、spec/Phase 与实施，只补未做步骤与适用审查，已写代码补一次代码审，不重做调研；按根 SKILL「升级到复杂流程与材料接管」逐项核已有输入和真实缺口后接续。只有用户明确选择才降级，并记录理由与新范围；代理只能建议，不得自动降级。风险未变保持原级别与原路线，风险未变不加审；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得，不因“看起来大”改判。

## 步骤

### 1. `entry-route` — 入口与级别

**产物**：四档问法与真实原答（「- 用户选择：<档位>」紧跟「- 原 ref：<可回读 ref>」两行）只写在决策记录「级别与路线」同节；未答保持未选。

**进入下一步条件**：接手者先读「级别与路线」的真实原答并按这一档执行；原 ref 可回读；缺原 ref 或未答记缺口并停该路径，不把推荐当已选、不按推荐开流程。

### 2. `outline-hypothesis` — 完整大纲

**产物**：目标、边界、模块方向假设、验收与推翻依据可读。本步出口按共用步骤 `requirements-discovery-gate`（声明面见根 `#common-steps`，闸正文见 `#requirements-discovery-gate`）：八动作与 S1–S8 停点只读该节，本档不复制。

**本档差异**：产物是完整大纲（不是一句话）；拆包前先读交接包与独立分母两份原件；拆包留到第 4 步入口并在那里消费当稿认可，拆包三节产物仍必需。

**进入下一步条件**：模块与独立交付结果能对应，假设不冒已定方案。

### 3. `internal-research-talk` — 内部调研与真实问答

**本步出口**：另挂共用步骤 `solution-research-gate`（声明面见根 `#common-steps`，正文见根 `#solution-research-exit`）：现状依据、候选取舍、具体草图与用户同版答复落 `decision-log.md#方案调研与确认`；未取得同版肯定答复即停在本步，不进入第 4 步拆包。
**产物**：实际执行内部调研，按 knowledge-graph 先图后源，再用 talk-with-zhipeng 消费结论、候选与真实答复；外部仅按会改变方向的缺口。

**进入下一步条件**：真实内部原文/结论与未决可定位，不用空skipped代替；未答不当已选。

**旧改对象**：调研出口按根 `#legacy-choice-gate` 出影响清单与二选一题，未答显示待答；不是旧对象写一行理由沿原路。

### 4. `module-convergence` — 逐模块收敛

**本步入口**：先消费 `decision-log.md#方案调研与确认` 的同版当稿认可，再必须按 `skills/task-breakdown/SKILL.md#breakdown-method` 读拆包；未认可、否决、待答或答复属另一版时停在本步入口，不读拆包正文、不写正式意图、不派包作者。

**旧改消费**：先核本题原答与清单 `sha256` 同题面一致，再写受影响范围；缺原答或 sha 不符时停在本步、只写待答（判据见根 `#legacy-choice-gate`）。

**产物**：拆包（task-breakdown）完成后逐包派，每包一个实例：派遣子代理执行 spec-maker 技能逐包收敛并当次交出本包三处文件。这一包由第四步派出的 spec-maker 自己收敛出完整十一格卡、一次方案审与一次冷读（卡形状与归属按内核 R6 的普通路线判据），不派 decision-maker 收敛，也不另立第二套收敛清单：接包、只核真未知、收敛方向并写已定判断，逐格转成「格→FR→AC」映射表；未定轴留第五步澄清。每包交出的终点是规格增量、独立 Phase 与索引行三处同时存在。深度随模块。方案可实现的四问与三件取舍只读 `skills/wh-review/contracts/unit-card.md#方案可实现四问`，本步不另写判据。

**在途与提问**：在途上限读内核 R2（一包收敛后立即补一个就绪包；数字只在 R2，本处不复写）；提问排队读内核 R3（问答串行、一次一批、未答不代答）。

**进入下一步条件**：本包真实未决清零，零未决写来源与理由；包边界、已答与未答都能指到原件；同一实例已经持笔，第五步由它续写，不另派作者重读整包调研。

### 5. `write-light-materials` — 写方案与Phase

**本路线派谁**：本路线派 spec-maker 单元（`skills/spec-maker/SKILL.md`）；本步由第四步的同一实例续写，不再另派规格作者。它自己读 `skills/spec-specify/SKILL.md` 写规格增量，再自己写 Phase；写规格与写 Phase 是同一个人做。

**六类派发口径**：唯一正本在 `workflows/make-decision/SKILL.md#six-class-dispatch`；本路线只留差异，不复述判据正文。

本路线差异一句话：**派几个**与**什么时候派**都是第 4、5 步同一 spec-maker 实例，同一实例写规格与 Phase、走完 9 步，接包即派、续写不另派；**能不能并行**按内核 R2；**上下文谁准备**由派发者给需求与意图翻译表、`spec.md` 当前材料与写集边界；**审查谁触发**由 spec-maker 第 6 步自派同源对抗与外源 bundle，主会话只收原件；**谁向用户提问**归主会话，spec-maker 不直接找用户，真歧义交派发者转 talk。

**产物**：由第四步同一 spec-maker 实例续写，不另派规格作者重读整包调研；spec 在极简五类节基础上加现状、备选与依赖；逐行POSIX写集、AC、oracle/测试命令与风险齐备；Phase 文件与纯指针 phases/index.md（Phase 数量按拆包结果定）。**共享文件是草案制**：每包只交自己的 spec 增量草案与索引行草案，主会话按包顺序串行并入 `spec.md` 与 `phases/index.md`（`skills/unit-kernel/SKILL.md#共享文件写主`）。

**并入先于展示**：本包的 spec 增量与索引行由主会话按包顺序串行并入共享材料之后才算材料就位；材料门只吃合并后的材料根（只有决定日志或草案根时命令走 `partial` 绿路径，那个 0 不是通过），所以并入必须早于第 7 步展示，不在展示后补并。规格增量已在 spec-maker 第 6 步两路审（合同 `skills/wh-review/contracts/spec-maker.md`）；Phase 与索引落盘后只做首卡六项回读，不再另开同对象整包审；审查原件、回读原答与三物一起交下一依赖包作者。

**读取**：方案作者先实际读取 skills/spec-clarify/SKILL.md 原方法，提供当前 spec、已确认上游决策材料与受控 named-artifact callbacks，沿原输入合同核对，不自行发现项目路径，也不启动 build-plan。

**分类**：逐条区分 Locked upstream decision（已答/已定上游决定）、Upstream unresolved item（上游明确留给规格的未决项）、New ambiguity（草稿中新发现歧义）。继承真实已答与适用范围、原选项/顺序/推荐和语义，不给已定决定换名重问。

**十维核对**：对原始需求与当前事实逐项核 user journey、page/surface、data/state、success、failure、permissions/actors、integrations/external effects、non-goals、deferred handoff、acceptance/evidence。unknown/deferred 保真实缺口，写影响范围、具名 owner 与下一动作，不补造事实或决定；这只索引未决，不另建规格或账本。

**分支与续步**：无实质歧义时显式记录 trigger=false、具名原因和零开放方向问题，这是已执行核对的结果，不是免读原方法。有实质歧义时仅当前 frontier 中已具前提的独立轴批问，不提前问依赖轴；发布卡即归还控制，结束当前调用。未获真实回复不修改 spec、不启动审查、不推断或代答；真实回复后按原方法续当前第5步，仅续已具前提轴，部分未答仍留未决，已答不复问。环境事实由 agent 核实，冲突 locked 决定的候选不伪装新选择；无法在原决定内成立就报告具体矛盾与修复条件，不能让用户补造选项。此处澄清不新增方案确认点；原一次确认顺序不变。

**进入下一步条件**：本包已审且未被退回；Phase 数量按拆包结果定，按 `skills/task-breakdown/SKILL.md#breakdown-phase` 的拆并判据，不设数量上限，不新增 runtime gate。spec-specify/spec-plan 与 spec-clarify 原方法实际消费完，有驾驶舱则按下节更新。本包未收敛不得启动下一包或先落其文件；最后一包也先审再进第六步。卡由 spec-maker 随回传交出；主会话收到包收口通知后原样贴卡，再取确认；单元自己贴的不算交付。

### 6. `detail-review` — 一次方案审

**产物**：沿 wh-review 现有 detail 细节轨做整体方案审一次，完整材料、真实provider终态、原始finding/失败及处置可回读。另由没写任何包、也没参加第一层本包审的人按根节 `business-document-review` 第二小节做一次全套文件审；两路同批可发，但对象、原件与结论各一份，两路的原结论与处置都读回。

**展示前材料门（第 7 步展示之前，不新增步骤、不新增审批门）**：主会话先把本包增量与索引行并入共享材料。以下命令的 `cwd` **一律为本次声明的材料根**（不按工作树根执行），依次跑前置三件 `test -f spec.md`、`test -f phases/index.md`、`test -f <本包 Phase 卡>`（三条都退出 0）、索引行可读（`grep -F '<本包 Phase 卡相对路径>' phases/index.md` 退出 0）与门 `node <工作树根>/tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision`（`cwd` 仍是材料根；脚本路径用工作树根绝对路径，`cwd=材料根` 下写相对 `tools/cli/run-checks.mjs` 会 `MODULE_NOT_FOUND`）；退出 0 且输出 `new-feature: applies=true gaps=0`（本包 `facts.new_feature` 无 gap）才进第 7 步。非零落拒绝记录 `<任务根>/quality/tests/host-gate-<P#>-display-rejected.output`（含具名 gap 原文与 `exit=1`），不展示、不确认、不派工。任一条前置 `test -f` 非零时该命令可能返回 0／`partial`，**该 0 不算通过**：记 `incomplete` 与 owner 并停在展示前。通过落授权 receipt `<任务根>/quality/tests/host-gate-<P#>-display.output`，五件与前置输出固定为：

```text
argv: node <工作树根>/tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision
cwd: <材料根绝对路径>
exit=0
test -f spec.md: exit=0
test -f phases/index.md: exit=0
test -f phases/<本包 Phase 卡>: exit=0
material_sha256:
<sha>  spec.md
<sha>  phases/index.md
<sha>  phases/<本包 Phase 卡>
<sha>  decision-log.md
started_at: <ISO 时间>
```

`material_sha256` 四行固定顺序、不合成单值；回执由主会话在门通过后按原输出保存，不改写数字。

**进入下一步条件**：已完成逐模块收敛；不新增逐模块的方案卡重审；spec-maker 包的两路审已在第 5 步（其第 6 步）完成，本步不重开每包文件审；审查失败/不可用保持真实，方向与验收分歧交用户，不伪造通过。detail 读完整 decision-log，不以业务文件冒日志对象；整体核读真实全套，不以 detail 结论冒整套；两路都无未处置阻塞才进第七步。第 7 步前按 `skills/spec-analyze/SKILL.md` 原方法对本次草稿与真实原件做一次只读一致性核对（这是第 10 步同一方法在确认前的确认准备，不新增步骤、不建审批门），其结论与两层原件一并交第七步确认主持者；实施后第 10 步的同一核对仍照原样执行。

### 7. `approve-solution` — 一次确认

**产物**：用户对方向＋方案的真实一次确认。确认前同批展示本包审与整套审两份原件、各自结论与未闭环，再取这一次真实答复。

**确认前 sha 比对**：在材料根下（`cwd` 同上）用 `shasum -a 256 spec.md phases/index.md <本包 Phase 卡> decision-log.md` 重算四行「文件＋摘要」（固定顺序、不合成单值），与展示前授权 receipt 的 `material_sha256` 四行**逐字**比对；任一字节不一致（包括只改 Phase 卡或只改 `decision-log.md`）先**重跑**同一门命令、落新的授权 receipt，再取确认。无论是否重跑，核对通过后都落 `<任务根>/quality/tests/host-gate-<P#>-confirm.output`：五件同 display receipt；未重跑时 `argv` 记本次 `shasum` 命令、首行注 `sha unchanged`、`started_at` 记核对时间，重跑时记重跑的门命令与新的四行（`started_at` 记门运行时间）。没有 confirm receipt 不取确认；取的是这一次过门材料对应的那次真实答复。

**进入下一步条件**：对 N6 两次确认的降级：跳过单独骨架确认，理由是方案审前已收敛，确认方案即确认骨架；未答停草稿，确认后才实施。展示对象与两层原件对不上时不取确认；原真答不由实施者代签。

### 8. `spec-analyze-consistency` — 一致性核对

**产物**：对最终方案、真实问答、审查处置与已产生证据做一次只读一致性核对；缺口逐条写谁补、补之前哪条不成立。材料与真实来源不一致的，先修材料再交确认；改变已确认方向、范围或验收的，回用户一次。

**进入下一步条件**：核对结论可回读，无未处置阻断；实施相关的事项只写进交接，不在本步动手。

### 9. `reflect-and-handoff` — 反思与交接

**产物**：再读级别与路线；stage-reflection 写业务仓 specs/Improvements.md 经验或具名无发现依据；stage-handoff 发布并读回唯一绝对路径；交接写明交给 build-code 的输入（spec、Phase、写集、验收判据与证据落点、未决）与不做的部分。

**交接附授权 receipt**：交接把 `<任务根>/quality/tests/host-gate-<P#>-display.output` 与 `host-gate-<P#>-confirm.output` 两次授权 receipt 的五件（`argv`、`cwd`、`exit=0`、`material_sha256` 四行、`started_at`）与拒绝记录（如有）一并交给 build-code；brief 用 `host_gate_ref` 指到同一组 receipt。缺失或 sha 与当前四份输入不一致不交下一阶段。首写前由 build-code 首步 `run --action=execute` 的 readiness 再消费同一判定（P3 的 `require_new_feature`），失败非零、`facts.jsonl` 字节不变、不写 `phase_progress`。

**进入下一步条件**：归纳→分类→阶段成本→发布→报告沿原 owner，同一窗口只测一次；本阶段无实施、无 Git 操作；交接可独立读回，失败与未执行分别写明，不催下一阶段。

在原出页条件已触发或已有当前驾驶舱时，逐 AC 结论形成后按 skills/answer-as-page/SKILL.md 共同接口核对并刷新页面与同名侧车；未触发具名说明，不强制出页。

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
| `spec-clarify` | 必需 | 第5步先消费原方法的三分类与十维核对，再判问答；无实质歧义显式 trigger=false、具名原因和零开放方向问题，已答不复问。 |
| `spec-specify` | 必需 | 写方案步骤复用原方法与 WR001，产本级 spec，不启动 build-plan。 |
| `spec-prd` | 跳过 | 当前路线不写PRD，已有真实需求材料直接消费。 |
| `spec-analyze` | 必需 | 第 7 步确认前、确认后及收口前各按原方法核材料、真实答复与实际原件，一致性不冒验收。 |
| `testing-system-blueprint` | 按需 | 需要确定新测试方案时消费；已有明确目标 oracle 则直接使用，不重建体系。 |
| `test-routing-advisor` | 跳过 | 测试路线的选择与执行归 build-code；本阶段只写测试计划。 |
| `backend-testing` | 跳过 | 目标正反例的执行归 build-code；本阶段只写测试计划。 |
| `frontend-testing` | 跳过 | 前端测试的执行归 build-code。 |
| `fullstack-slice-testing` | 跳过 | 跨端实测归 build-code；本阶段只在规格里写测试面。 |
| `isolated-browser-qa` | 跳过 | 浏览器验收归 build-code；本阶段不冒截图通过。 |
| `project-norm-init` | 按需 | 已授权目标确需新UI工程时读；无新工程不调用，风险扩大先重判。 |
| `design-source-readiness` | 按需 | 存在需消费的真实设计来源时读取；无来源或无UI设计面写未触发。 |
| `frontend-prototype-render` | 按需 | 需要真实原型帮助用户选择且在授权内才读；不靠原型替正式实现或验收。 |
| `frontend-component-quality` | 按需 | 真实UI组件改动触发原质量检查；无组件写集不调用。 |
| `wh-review` | 必需 | 方案审沿 detail 轨一次；整次实施一次代码审沿 build-code 面/provider。 |
| `intake-decision-review` | 跳过 | 普通不另开方向审查点；不把 intake 方向 lens 塞进 detail 包。 |
| `plan-ceo-review` | 按需 | 方案/方向审查真实选中产品镜头才读，不额外发起审查轮。 |
| `review` | 跳过 | 整次代码审归 build-code。 |
| `simplicity-guard` | 必需 | 当前方案取舍或已有审查 packet 使用原 P0–P3/并发镜头；不单开审查。 |
| `plan-design-review` | 按需 | 存在实际设计面且当前方案审选择该镜头时消费；否则记录未触发。 |
| `architect-code-review` | 跳过 | 代码审的补充轴归 build-code。 |
| `diagnosing-bugs` | 跳过 | 实施期失败诊断归 build-code。 |
| `stage-reflection` | 必需 | 阶段末一次归纳、经验、交接、真实成本；局部Phase不另开成本窗口。 |
| `stage-handoff` | 必需 | stage-reflection 内部发布并独立读回同一份交接，不重复发布。 |
| `resolving-merge-conflicts` | 按需 | 已授权物理交付遇真实merge/rebase冲突时读；无冲突不调用。 |

材料作者另须在写方案步骤读 skills/spec-plan/SKILL.md 原 Phase+纯指针索引方法；它不替换31分母。 answer-as-page 与 stage-close 也不替换原31分母：前者按下节出页条件消费；后者在最后一步物理交付消费 skills/stage-close/SKILL.md，授权与最终close确认沿原owner。

## 驾驶舱

刷新时点：骨架确认后、每细化完一包、方向/范围/验收发生实质变化、Phase定稿收口前；使用同一页面owner串行刷新。

到达出页条件时调用 skills/answer-as-page/SKILL.md 原方法：三个以上相关概念、分支、多维对比或层级关系适合出页；没有这些信息形状时记录未触发理由。符合条件才由本流程主会话作为生成 owner 调用，不以示例数据或产物存在冒真实生成。

出页后骨架确认用 `skeleton-confirmed`，每包进入 decision-log 收敛后用 `package-converged`，用户确认的方向/范围/验收实变与 Phase 定稿实变用 `direction-scope-acceptance-changed`；Phase 卡定稿后用 `package-converged`；Phase 审后提交与 `phase-closed` 归 build-code。由本流程主会话在真实时点调用 answer-as-page 同一事件入口，不手拼 pageData；只改措辞或指针不生成。路径由调用者指定，默认任务库证据区 overview-<date>.html 与同名 .nodes.json；同一页面 owner 串行更新，先读旧页/侧车，安全原子写，中断保旧件与真实失败。

页面按skills/answer-as-page/SKILL.md 原 owner 的当前页面结构读取当前材料、task facts、测试、审查、真实改动；缺环标「缺」，未产生写「尚未产生＋到时会填什么」。顶部显示 decision-log 的 sha256/字节/行数指纹、时间与当前步骤。页面是只读派生，不新增进度账本，不反写任务事实；来源、比较基准或工具缺失如实记录。生成/QA 仍沿 answer-as-page 与 isolated-browser-qa 的真实场景；未生成不报页面通过。

## 方法来源与失败

方法写作指向 skills/spec-specify/SKILL.md「技能写作规范（WR001）」；本流程仅编排，不复制专业方法。原始执行、测试、审查与用户答复沿现有记录接口保单份，失败和未执行保持真实。表与正文通过只证明材料契约，真实调用/页面/同范围减负与成本必须按当前spec验收，未取得写 incomplete 与具体条件/owner。
