agent: p8-execution-enforce
dispatched_at: 2026-11-28T13:51:00+08:00
designer: p8-execution-enforce

# Phase P8 — 生产侧强制：每类机制产物都是下一个动作的必读输入

本文件写给 P8 实施者、独立审查者、独立测试者与 P9／P10 作者。
读完要能找到十五处机制各自的 producer、下一个必须读它的动作、读不到时拒绝什么、以及本 Phase 的验收与停止边界。
本文件只写待实施增量，不记录实施、测试或审查状态。
图例：producer 是产出该机制产物的动作；consumer 是下一个必须读它的动作；拒绝是 consumer 在缺件、错件或只有声明时的真实失败信号。

工作树根是 `/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`。
材料根是其下 `specs/delivery-quality-review-20261127`。
任务根是 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127`。
下文 `quality/` 证据路径相对任务根，仓库路径相对工作树根。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 文件末机器标签与任务字段按模板原词保留，不为行宽改名。
> 全局判据只在 `spec.md#Appendix A — 验收判据（唯一权威）`；本卡使用已登记的 AC-ENFORCE-001 与 FR-ENFORCE-001，不新增局部 AC。
> 本卡不另建第二份验收权威，也不复制包表原文之外的意图。

## 哪些节必须写，哪些可以省？

本卡保留模板必填节；意图节按四列表逐字抄包十五；验收节七条各写齐六件。
条件节都有本 Phase 的真实内容；界面专用节按非界面理由省略。

| 节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 本 Phase 服务哪些需求与意图？ | written | 包十五 15 行四列；承接判定写第四列；逐行 Task 与验收落点见同节末段 |
| 这一 Phase 交出什么？ | written | 十五处机制→consumer 对照、边界、风险与首动作 |
| 这一 Phase 怎么验收？ | written | 验收 1 至 7，各写六件、负控与停手 |
| 为什么现在做，依据是什么？ | written | 包十五、前五任务审计读数、P-002 与现行代码锚点 |
| 开始前读什么？ | written | 当前材料、代码符号与真实原件 |
| 每个文件由谁改，先做什么？ | written | 精确路径、唯一写主与前后顺序 |
| 怎么验证？ | written | 目标红绿、负控、跨 Phase 边界与恢复 |
| 下一消费者拿什么继续？ | written | P9／P10 的供件、残余与停止 |
| 每张任务卡怎么写？ | written | T022 至 T028 的完整卡 |
| 机器字段（校验器用，人可跳过） | written | 文件级既有合同 |
| 派发预算 | written | 写卡与执行派发边界 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡不是唯一末验 Phase；整任务末验归最终 Phase，P8 只判本 Phase 的十五处 |

## 本 Phase 服务哪些需求与意图？

本表逐字抄 `decision-log.md` 包十五「这个包包含哪些需求」表的 15 行。
左列是需求原句、第四列是意图翻译；两列都不改写、不缩写、不换说法。
需求编号按包表行序，格式 `包15-行N`；来源写包锚 `decision-log.md#p15`。
第四列在意图原文之后用分号追加承接判定；承接判定不是意图原文的一部分，不改写原文。
不承接的行也列，写明归哪个 Phase 或为什么本任务补不了。
判法与判者写进「这一 Phase 怎么验收？」，本节不重复。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包15-行1 | 门禁查到步骤状态为未留痕、未取得或 unavailable 时退出码必须非零，只有全部留痕才退 0 | `decision-log.md#p15` | 查出来不拦等于没查；任务一的步骤门跑了 145 次，十二步全 unavailable 仍退 0。承接判定：不承接，归 P7 门禁语义；P8 只读其退出码，不生产该门。 |
| 包15-行2 | 判据里删掉「文件里有这句话」「数到几个标题」这类字符串与计数 | `decision-log.md#p15` | 判据落在字符串上，改一句话就能过，改不出真行为。承接判定：不承接，归 P7 判据语义；P8 的验收按 consumer 拒绝行为判，不用字符串或计数。 |
| 包15-行3 | 开工就绪门的探针必须有真实输出，只写一条 test -r 不算就绪 | `decision-log.md#p15` | 任务二 13 份就绪门全 pass，探针只有一条 test -r，对应输出 0 字节。承接判定：探针生产归 P7；P8 的 T022 只读真实探针输出并拒绝空输出。 |
| 包15-行4 | 每类机制的产物要写成「哪个动作必须读它」，不许只列产物名或「已交付」 | `decision-log.md#p15` | 十八处机制都是写了文档、加了检查器、加了冻结测试，生产侧一次没产出。承接判定：承接，T022 至 T028 的公共原则；本卡「机制→必需读取动作对照」逐处写 consumer 与拒绝。 |
| 包15-行5 | 当批问答要落四列：原问题、类型、答或未答、落点，不能 0 行 | `decision-log.md#p15` | 任务二的问答四列一行没写，等于没记录过问过什么。承接判定：承接，T023；下一次 dispatch 缺四列即退出 1。 |
| 包15-行6 | 失效行要留真实实例：六标签各写标注人、接手人、时间 | `decision-log.md#p15` | 任务二只定义了标签，真实日志 0 条实例。承接判定：承接，T024；build-plan 第 1 步读不到 active 失效行即停受影响包。 |
| 包15-行7 | 外置写入要有清单，授权目录不能空着 | `decision-log.md#p15` | 任务二的授权目录是空的，谁批过什么查不到。承接判定：承接，T026；收口未读清单即范围 unknown、不收口。 |
| 包15-行8 | 机器派发计数要真的建起来并让阶段卡读回 | `decision-log.md#p15` | 任务四自记「本任务未建机器派发计数」，派发多少没人说得清。承接判定：承接，T025；P8 全责：阶段卡读回、阶段收口强制与三次派发回执都归 P8。 |
| 包15-行9 | 每个阶段收口必须有成本读数：活动分钟、命令数、外部等待 | `decision-log.md#p15` | 任务三与任务五的成本计量都是 0 次，main-agent-cost.md 根本不存在。承接判定：生产归 P9；P8 的 T026 收口必须读到它，读不到不收口（只承接消费侧）。 |
| 包15-行10 | 阶段复盘与单元复盘要成为派发与交接的必需输入 | `decision-log.md#p15` | 任务四阶段复盘全败、单元复盘 13 个 Phase 只 3 条；任务五应 9 实 1。承接判定：生产归 P9；P8 的 T023、T026 把它当派发与交接输入，缺了拒绝（只承接消费侧）。 |
| 包15-行11 | 证据必须执行时产生，收口补录的不算 | `decision-log.md#p15` | 任务四 27 份步骤证据全是收口补录读者。承接判定：生产时点归 P9；P8 的 T026 只读执行时原件，补录件不收（只承接消费侧）。 |
| 包15-行12 | 验收节必须有机器消费者，读到每条验收六件齐不齐 | `decision-log.md#p15` | runtime 与 tools 里没有任何代码读这一节，写了六件也没人执行。承接判定：承接，T027 消费 P7/T019 的 `check-phase-acceptance.mjs`，T028 用同一读取器判本卡。 |
| 包15-行13 | 占位符不许充当事实：答复原文、证据路径取不到就写未取得与提供者 | `decision-log.md#p15` | 任务二把 {ans} 当成用户答复，还写「已逐包确认」。承接判定：消费拒绝归 P8（T026）；字段生产归 P10；P8 只承接消费侧。 |
| 包15-行14 | 风险接受要有合同字段承载：风险编号、用户答复、授权范围 | `decision-log.md#p15` | terminal_assessment.v1 缺这三个字段，严重风险没有合法出口。承接判定：字段生产归 P10；P8 的 T026 收口必须读到该字段，读不到按严重风险未接受处理（只承接消费侧）。 |
| 包15-行15 | 历史任务的产物本任务不重做，但要逐条记缺口、owner 与恢复条件 | `decision-log.md#p15` | 旧任务的首卡、三链验收这类产物回溯不了；假装补上比不补更糟。承接判定：历史结账归 P10；P8 的 T028 只重写当前任务四份设计件，不补旧账（只承接当前任务这一半）。 |

承接行的 Task 与验收落点如下，不另建第二张表。
包15-行4 是 T022 至 T028 的公共原则，逐处落在「机制→必需读取动作对照」和验收 1 至 7。
包15-行5 落 T023，判验收 2。
包15-行6 落 T024，判验收 3。
包15-行7 落 T026，判验收 5。
包15-行8 落 T025，判验收 4；三次派发回执也归 P8。
包15-行12 落 T027，判验收 6 与 7。
包15-行9 至 11 的消费侧分别落 T026 的收口、T023 的派发输入、T026 的证据原件读取，判验收 2 与 5；生产侧不在本卡判。
包15-行13、14 的消费侧落 T026 的收口拒绝，判验收 5；行13、14 字段生产都归 P10，均不在本卡判；P8 只拒绝占位。
包15-行15 的当前任务一半落 T028，判验收 7；历史结账不在本卡判。
包15-行1 至 3 归 P7，本卡只在验收 1、4 读其真实退出码与探针输出，不判其生产。

## 这一 Phase 交出什么？

P8 交出的是「十五处机制各自的 consumer 与拒绝」，不是十五份新文件。
每处机制都写成一句可执行的话：谁产出、哪个动作必须读、读不到时下一步怎么走不下去。
结果有三句：

- 接包的人没有唯一收敛清单、本包五件或首卡，就写不出首卡、也开不了 build-code Phase。
- 派发的人没有上一批问答四列、真取舍分诊、复盘或派发预算，就生成不了 brief。
- 收口的人没有终末证据原件、四类事实、外置写入清单或真实使用者动作，就不收口、不发交接。

对应原问题：机制写进文档、加了检查器、加了冻结测试，生产侧一次没产出；检查允许写一句「未执行」然后继续。
FR 与 AC：FR-ENFORCE-001、AC-ENFORCE-001（spec Appendix A／B 已登记）。

- **本 Phase 结果**：十五处机制各自有一个具名 consumer；consumer 在缺件、错件或只有声明时给出具名拒绝并停止当前动作；拒绝不是一个「未执行」记录，而是下一步开不了工。对应原问题/FR：包15-行4；FR-ENFORCE-001。
- **非目标**：把十五处机制合并成一个新的总检查器，可做但本次不选，理由是总检查器会变成第二个控制面，改一处要动十五个判据，且容易把「字段齐」重新当成通过。选中路径是复用现有 `check-stage-steps`、`dispatch.mjs`、`stage-runtime`、`check-delivery-claims` 四个入口，各加自己的必读字段与拒绝；T025 在 dispatch 入口写派发回执，不另建账本。
- **非目标**：替 P7 改门禁退出码、替 P9 生产成本／复盘／证据、替 P10 补合同字段与历史结账，可做但本次不选，理由是四组修法不同；P8 只做「产物必须被下一个动作读到」，生产与字段归各自 Phase。跨 Phase 的边界在「与相邻 Phase 的边界」写清。
- **非目标**：把当前任务四份设计件在写卡时就改完，可做但本次不选，理由是写卡只交 P8 一张卡；重写当前任务归 T028，和 spec／index 的 P8 登记同批做，避免写卡时改到别的 owner 的正文。
- **改动前**：`workflows/build-plan/SKILL.md` 第 1 步已写「沿唯一收敛清单读五件」，但 `steps.json` 第 1 步的 completion evidence 只有 `facts.jsonl`，没有清单或首读回执，步骤仍可完成；
  `tools/cli/check-stage-steps.mjs` 有五件与收敛清单缺口，但缺「这一步真读过」的拒绝；
  `skills/decision-maker/scripts/dispatch.mjs` 只要求 `upstream_evidence` 三件，不要求上一批问答四列与真取舍分诊；
  `runtime/stage/stage-content-contracts.mjs` 有开工就绪五列，没有首卡五要素的 consumer；
  `runtime/task/delivery-claims.mjs` 有 implemented／verified 两条 claim，没有终末证据、四类事实、外置写入清单与真实使用者动作的必读；
  `tests/acceptance/card-09-session-ledger.mjs` 能数 `subagent_dispatches`，但阶段卡与阶段收口没有读它。
- **改动后**：构建计划第 1 步缺清单或五件时非零且不写首卡；
  build-code Phase 开工缺首卡或五要素不齐时 pre-dispatch 拒绝；
  dispatch 有前序却缺问答四列、真取舍分诊、复盘、方法指针或派发预算时退出 1 且不生成 brief；首派与无提问按事实放行；
  build-plan 第 1 步缺 active 失效行或不改受影响首卡时停受影响包；
  阶段收口缺三份派发回执、角色集合不全或 commit 对不上时不收口；
  收口缺终末证据原件、四类事实、外置写入清单、真实使用者动作、成本读数或风险字段时不收口；
  `check-phase-acceptance.mjs` 读到六件不齐时退出非零。
- **与相邻 Phase 的边界**：P7 交门禁退出码与真实探针，P9 交成本读数、复盘记录与执行时证据，P10 交合同字段与历史结账。P8 消费这些产物，不生产它们；P8 交出的 consumer 与拒绝，反过来是 P9／P10 验收自己的产物是否真被读到的入口。P8 不改 P7 的退出码、不改 P9 的成本记录格式、不改 P10 的字段定义。
- **主要风险**：把「强制」做成新的字符串门或字段齐备门，又回到「写了但没人读」。
  选中路径是复用四个既有入口，只在入口加「必须带哪一件、缺了拒绝」；拒绝信号是命令非零、brief 不生成、首卡不写、交接不发，不是一条记录。
  替代走法 A：十五处各新增一个独立检查器；代价是多十五个维护面，且每个检查器仍可被「写一句未执行」绕过，正是这次审计要避免的。
  替代走法 B：只改文档、靠人读；代价是生产侧仍可跳过，任务二到任务五的旧病会原样复发，门禁查出来也仍然退 0 或只记录。
  选中路径的代价是四个入口都要动、要串行改，短期比「只改文档」慢；但不选的代价是再重复一次「写了不跑」。
- **下一步**：T028 重写当前任务三份设计件并提供 P8 行内容；索引作者写 `phases/index.md`，AC-ENFORCE-001、FR-ENFORCE-001 与索引行一致；P9 作者在写成本、复盘、证据时先读本卡的 consumer 表；P10 作者在写合同字段与历史结账时先读本卡的收口拒绝；整任务末验者按本卡验收 7 读一次端到端。
- **动手前必读**：按「开始前读什么？」的读序；先读包十五与模板，再读四个既有入口的当前字节，最后读十五处机制的旧卡与旧失败原件。
- **未决事实**：`tools/cli/check-phase-acceptance.mjs` 由 P7/T019 设计并交付，当前工作树尚未实现；未交付前 T027、T028 的该条验收记 `incomplete`，owner＝P7/T019 写主，不另造第二读取器。
- **未决事实**：P9 的成本读数、复盘记录与执行时证据，P10 的风险字段与历史结账，当前都还没有生产；P8 只能把「读不到就拒绝」写死，不能替它们生产。对应验收 2、5 的消费侧可判，生产侧保持 `incomplete` 并写 owner。
- **未决事实**：本卡使用 P8 号段 T022 至 T028；任务编号只按本卡字段读，不改依赖与验收语义。
- **未决事实**：索引 P8 行 consumer 已改为 `P6/T014 末验`，与本卡一致；不再混用 P10 任务号。
- **未决事实**：`phases/index.md` 已有 P8／P9／P10 行；本卡写入集按「每个文件由谁改」逐行重算为 25 项并已同步索引 P8 行与 `spec.md` 全局写集（2026-11-28），不再保留「机器写入集 6 项」与「实际触达、索引待补」的第二口径；`phases/index.md` 不写，本卡自身不进写集。
- **未决事实**：包十五归属：行1 至 3 归 P7；行4、5、6、7、12 与行8 全归 P8；行9、10、11 生产归 P9，P8 只写「读不到就拒绝」；行13、14、15 归 P10，P8 只拒绝占位、读字段、重写当前任务。本卡按此执行。

### 机制→必需读取动作对照（十五处）

本表是本 Phase 的核心。每一行必须能回答「哪个动作必须读它」；只写「已交付」「有文件」「加了检查器」不算。
「产物」列写 producer 与当前真实位置；「下一个动作必须读」列写 consumer 与读的时点；「读不到时拒绝」列写真实失败信号，不是记录。
分母声明：本卡分母＝**15 处机制**，逐条编号 1–15，表内可数；包十五第4行原句的「十八处」是审计原始计数，不是本卡分母，也不做 15＋3＝18 的换算。三个数分开读：15 处＝本卡机制分母；15 行＝包表行数；18＝审计原句背景。十五处之外的审计项（成本、复盘、风险）按包表行9/10/14单列，归 P9／P10，不混入本卡 15 处。十五处与包十五不是一一对应：处1、2、9 落行4；处4、5 落行5；处6 落行6；处8 落行7；处10、15 落行8；处3 落行11；处7 落行10；处11、12 落行4；处13 落行13；处14 落行4 与行15。

| 处 | 机制 | 产物（producer 与当前真实位置） | 下一个动作必须读它 | 读不到时拒绝什么 | Task |
| --- | --- | --- | --- | --- | --- |
| 1 | 同包五件声明块＋唯一收敛清单 | make-decision 第 9 步产 `quality/evidence/decision-log-refs/convergence-checklist.md`，每包写 `### 包 N 五件同包原件`：方案卡、质询、冷读、对抗、真实答复五件指针；当前任务没有该文件，决策日志也没有本包五件声明块；生产侧从未产出 | build-plan 第 1 步接包动作（`workflows/build-plan/SKILL.md#step-read-current-materials`，`steps.json` step 1）在写首卡前必须读清单与本包五件；读的时点是接包第一动作，不是收口 | 清单不可读、本包缺五件块、五件换包或换批次、只有总确认代卡：第 1 步非零，不写首卡，缺口写回方向 owner | T022 |
| 2 | 首卡 | build-plan 第 6 步的独立首卡作者写任务根 `quality/evidence/build-plan/first-card.md`，五要素齐；本任务当前没有接包首卡；旧任务只有受阻版，不是接包卡 | build-code Phase 开工派发前（`stage-runtime` pre-dispatch readiness）必须读首卡原件；读的时点是 Phase 派发前，不是阶段末 | 没有首卡、只有受阻版、首卡写的是设计稿而不是接包卡：pre-dispatch 拒绝，不派发开发 | T022 |
| 3 | 终末证据 | build-code 最后 Phase 产终末证据原件：命令、cwd、argv、exit、原始输出、执行时刻；当前有声明无原始件 | stage-close 收口动作必须读终末证据原件，再读 final-report；读的时点是收口判定前 | 只有「已验」声明、摘要、同名文件或收口补录：收口拒绝，记 `incomplete` 与提供者，不写 `pass` | T026 |
| 4 | 「只问真取舍」分诊条款 | make-decision 提问卡与 Talk 批次记录分诊结果：仓库能答／能定向运行／要外部供件／只有用户能答；当前条款在，一次没执行 | 下一次提问与派发动作（`dispatch.mjs` 生成 brief 前、`ask_user_question` 提交前）必须先读分诊；读的时点是问题进卡前 | 问题没有四类去向分诊、或分诊后被判「仓库能答」却仍问用户：不进问题卡、不派发 | T023 |
| 5 | 当批问答四列 | make-decision 问答批次原件逐题写原问题、类型、答或未答、具体落点；当前格式定了，0 行 | 下一次 `dispatch.mjs` 派发必须读上一批问答四列并写进 brief；首次单元按 `steps.json` 现有步骤声明与真实派发记录判定，免上一单元复盘，确无提问写 `no_questions` 事实；读的时点是生成 brief 前 | 缺列、落点不可读、用错批次、占位符、有提问却 0 行、有前序却缺问答或复盘：dispatch 退出 1，不生成 brief；首派与 `no_questions` 批不算缺件 | T023 |
| 6 | 失效行真实记录 | make-decision supersede 时在同一日志写失效行：六标签＝标注人、时间、理由、新依据、受影响位置、接手人；修改权另写但不计入六标签；另写步骤与阶段；当前六标签实例 0 条 | build-plan 第 1 步必须读当前 active 失效行，并据此调整受影响首卡；读的时点是接包第一动作 | 缺六标签（含时间）、新依据不可读、接手人不存在、受影响首卡未改：停受影响包，第 1 步非零，不写首卡 | T024 |
| 7 | 整链四类事实＋抽件负控 | stage-handoff 写四类事实：真实验过、只是缺件、没有做、下一步；每类带可打开原件；独立验证者做抽件负控；当前无一份按新写法产出的交接 | 下一阶段交接读者与最终验收者必须读四类事实与抽件记录；读的时点是接交时与末验时 | 四类揉成一句「已完成」、某类无原件、抽件后仍判通过：交接不收，整链保持未完成 | T026 |
| 8 | 外置写入清单 | 目录 `quality/evidence/closeout/external-writes/*.json`：每次外置写入用 `runtime/interface/safe-write.mjs` 的 `appendRecord` 新建一条不可变记录（路径、原写者、动作、Phase、出处、授权 ref）；空写 `none.json` 且 `external_writes: []`；当前目录空 | stage-close 范围判定必须读清单与回执；读的时点是收口范围核对前 | 目录不存在、无任何 record、`none.json` 与其它 record 并存、缺路径或无授权：范围 `unknown`，不收口 | T026 |
| 9 | 首卡五要素 | 首卡写改什么、不做什么、怎样验、依赖谁、失败怎么退；当前只有受阻版，五要素不齐 | build-code 开工必须读五要素，并据此派开发；读的时点是 Phase 派发前 | 缺一要素、五要素是设计稿口径、写「依赖谁」却无可打开依赖：开工卡不成立，pre-dispatch 拒绝 | T022 |
| 10 | 机器派发计数 | T025 在既有 `dispatch.mjs` 派发入口写 `dispatch-receipt.json`：带 role 时每次派发一个角色，记 `role`（dev／review／test）、`target_commit`、`dispatch_id`、`observed_at`、`brief_ref`；回执随 brief 落在同一次派发，不新建中央账本。当前未建，T025 建。 | 阶段卡与阶段收口读三份回执：角色集合、`target_commit` 与角色匹配（review／test 对实现提交，dev 对开工基线提交）、`dispatch_id`／`observed_at` 可读；`tests/acceptance/card-09-session-ledger.mjs` 的 `subagent_dispatches` 总数只作交叉核对 | 缺回执、三角色不全、错角色、角色与 commit 不匹配、`observed_at` 晚于派发窗口、手写数字与 ledger 总数不符：阶段收口拒绝，不写通过 | T025 |
| 11 | 自动作业／对外传输方法节 | `skills/backend-testing/SKILL.md` 的「自动作业与对外传输」节：分诊、实际处理、发布、原使用方读回四段；`workflows/build-code/SKILL.md` 第 4 步、`skills/run-phase/SKILL.md` 第 4 步、`skills/simplicity-guard/SKILL.md` 末节各一句指针；当前文本在，读者读回弱 | build-code 第 4 步派发 brief 与 review／test brief 必须读该节；读的时点是派发前与审查前 | brief 没有方法指针、审查答不出「证到哪段／拒了什么／接收侧有没有收到」、只写「已调用」：派发拒绝或审查无效 | T027 |
| 12 | 设计时质量＋四技能流程＋派发预算 | `skills/decision-maker/templates/card.md` 与 `skills/spec-plan/templates/phase-template.md` 的三句；四技能各一节七步流程；Phase 卡「派发预算」节；当前文本在，`grep` 事后判 | Phase 设计派发与 build-code Phase 派发必须读三句、七步与预算；读的时点是写卡前与派发前 | Phase 卡缺派发预算、brief 不附七步、`check-phase-acceptance.mjs` 读不到预算：不派发或验收非零 | T027 |
| 13 | 真实使用者具名动作 | stage-handoff 在「成功与失败边界」末尾写「真实使用者动作：谁、做了什么、留下什么」；当前三条 `incomplete` | 交接发布与下一消费者必须读这一行；读的时点是发布前与接交时 | 只写「已通知／已说明」、写替身、写只复述、没有真实下游：交接不收，记 `incomplete` 与恢复条件 | T026 |
| 14 | 当前任务按新标准重写 | 当前任务三份设计件：`decision-log.md`、`spec.md`、`phases/*.md`；P8 索引行由索引作者写；当前材料在，无实施 | build-code 打开当前任务材料时必须读重写后的三份设计件与索引行；读的时点是开工前 | 仍是旧标准、P8 行与 AC 未登记、材料互相矛盾：开工门拒绝 | T028 |
| 15 | Phase 三角色三次派发 | 每个 build-code Phase 的开发、独立审查、独立测试三次派发回执（T025 在既有 `dispatch.mjs` 入口写 `dispatch-receipt.json`）：角色、对象 commit、dispatch_id、observed_at；审查对象必须是实现 diff，不是设计稿 | Phase 收口必须读三次回执；读的时点是收口判定前 | 只有设计稿审查、缺测试回执、审查对象不是实现 commit、三角色互相顶替：收口拒绝 | T025 |

上表每一行的「拒绝」都要在验收 1 至 7 里有真实负控；没有负控的行不算接上。

### 包十五逐行覆盖（审查用）

本表按包十五 15 行逐行给消费者与负控；「十五处」表按机制列，本表按包表行列，两者交叉核对。
行1 至 3 归 P7，P8 只读其退出码/探针，不生产、不判；其余行的 Task 与验收如下。

| 包十五行 | 机制（处号或新补） | Task | 验收 | 负控 | 两端接通 |
| --- | --- | --- | --- | --- | --- |
| 行1 门禁非零 | P7，P8 只读 | 不承接 | 验收 1、4 只读退出码 | 无（P7 判） | 不适用（P7） |
| 行2 去字符串/计数 | P7，P8 只读 | 不承接 | 验收 1–7 不用字符串/计数当判据 | 无（P7 判） | 不适用（P7） |
| 行3 探针真输出 | P7 产，T022 读 | T022 | 验收 1 读真实探针输出 | 空输出仍放行即拒绝 | 部分（生产归 P7） |
| 行4 产物必须被下一个动作读 | 跨行公共原则（不重复计入处号） | T022–T028 | 验收 1–7 | 各条负控 | 分母口径（15 处）；不是单链 |
| 行5 问答四列 | 处4、5 | T023 | 验收 2 | 缺列/错批/有提问却 0 行/未分诊/有前序缺复盘；首派与 `no_questions` 批合法 | 只有消费端（P1 产；T023 读） |
| 行6 失效行六标签 | 处6 | T024 | 验收 3 | 缺标签/依据不可读/接手人不存在/首卡未改 | 只有生产端（检查器非零未实现） |
| 行7 外置写入清单 | 处8 | T026 | 验收 5 | 无 record/漏路径/路径无授权 | 卡面两端（safe-write 产逐条记录；claims/task-close 读；未跑） |
| 行8 机器派发计数 | 处10、15 | T025 | 验收 4 | 缺回执/同角色顶替/角色与 commit 不匹配/缺测试/补录回执/卡上数字不符 | 两端（T025 写回执；阶段卡与阶段收口读回） |
| 行9 成本读数 | 新补：收口读成本 | T026 | 验收 5 | 坏变体⑥缺成本读数 | 只有一端（P9 产；P8 读） |
| 行10 复盘必需输入 | 处7＋新补：派发/交接读复盘 | T023、T026 | 验收 2、5 | 坏变体⑤缺复盘；交接缺复盘 | 只有一端（P9 产；P8 读） |
| 行11 执行时证据 | 处3＋新补：补录件拒收 | T026 | 验收 5 | 坏变体①声明-only、⑨补录件 | 只有一端（P9 产；P8 读） |
| 行12 验收机器消费者 | 处12 | T027、T028 | 验收 6、7 | 六件缺件/AC 无 slot | 只有消费端（P7/T019 读取器未交付） |
| 行13 占位符 | 处13＋新补：占位符拒收 | T026 | 验收 5 | 坏变体④通知式、⑧`{ans}`/`<待填>` | 只有一端（P10 产；P8 读） |
| 行14 风险接受字段 | 新补：收口读风险三字段 | T026 | 验收 5 | 坏变体⑦缺风险字段 | 只有一端（P10 产；P8 读） |
| 行15 历史缺口 | 处14（当前任务半） | T028 | 验收 7 | 四份材料不一致；历史半归 P10 | 只有一端（P10 产；P8 只重写当前任务） |

### 开工就绪表

开发只在前序供件可读、唯一写主明确、四个既有入口当前字节可读后开工。
真实效果所缺的新消费场景不作为伪造证据的理由。

证据路径除注明外都在 `quality/tests/` 下。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/p8-readiness-git.output` | 机器 | `p8-dev` |
| `node --version` | 0 | `quality/tests/p8-readiness-node.output` | 机器 | `p8-dev` |
| `shasum -a 256 workflows/build-plan/SKILL.md` | 0 | `quality/tests/p8-readiness-build-plan.output`（含真实 sha256） | 机器 | `p8-dev` |
| `shasum -a 256 tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/p8-readiness-steps.output`（含真实 sha256） | 机器 | `p8-dev` |
| `shasum -a 256 skills/decision-maker/scripts/dispatch.mjs` | 0 | `quality/tests/p8-readiness-dispatch.output`（含真实 sha256） | 机器 | `p8-dev` |
| `shasum -a 256 runtime/task/delivery-claims.mjs` | 0 | `quality/tests/p8-readiness-claims.output`（含真实 sha256） | 机器 | `p8-dev` |
| 人工核 P7/T019 的 `check-phase-acceptance.mjs` 是否已交付 | 已交付可读；未交付记 `incomplete` 与 owner，不造假件 | `quality/tests/p8-readiness-reader.md` | 人 | `lead` |
| 人工核 P1、P2 当前字节与 P8 写集无冲突 | 共享文件有唯一写主与前后序 | `quality/tests/p8-readiness-write-order.md` | 人 | `lead` |
| 首卡命令见下方代码块 | 读到 skill 指针与 step_slug；不把退出 0 当正文读完 | `quality/tests/p8-readiness-first-card.md` | 人 | `lead` |

机器行必须留下非空 stdout；stdout 为空、只有退出 0 的，按未取得，不算就绪，负责人补真实输出或改人判。

首卡命令：

```sh
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card \
  --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 \
  --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 \
  --commit=d148b0b2a7325a430bdff280de9b1991d06115b1
```

退出 0 不等于读到正文。
P6 卡已实测该命令 `step_slug` 对、技能锚对，但 `reading_baseline` 只量到空锚，未覆盖八步正文；缺口在取节基线，不在正文。
本 Phase 开工前由人读整节并留回读记录，不用退出 0 冒充。
缺某项只停依赖部分；历史只读核对与安全材料准备可以继续。

## 这一 Phase 怎么验收？

七条验收分别判接包输入门、派发输入门、变更输入门、阶段输入门、收口输入门、方法输入门、当前任务重写与端到端。
每条按六件写：怎么验、测试数据从哪来、怎样算通过、证据是哪一份、谁判、什么条件停手。
每条都带负控；负控是「拿掉或伪造一件，consumer 必须拒绝」，不是「文件不存在」。
判据不是字符串匹配、不是计数、不是产物存在；判据是 consumer 的真实拒绝与独立读者能复述产物内容。
命令退出 0、文件存在、数标题个数都不作通过判据。
今天没有一条能跑到通过：验收 3 的 `check-decision-log-chain` 对失效缺口当前只报告退 0；验收 1 的 build-plan 第 1 步实测缺清单仍 exit 0；其余缺真实 producer 或 P7/T019 读取器。七条全部记 `incomplete`，不把夹具绿或退出 0 当成判据通过。

验收活动总额为 370 活动分钟，来自验收 1 至 7 的 60、55、40、50、60、35、70 分钟估算。
硬上限合计 740 分钟；外部审查与真实环境等待另列，不混进活动总额。

- `acceptance_cost_total=370 active_min`
- `phase_budget={soft_min:370,hard_min:740,source:provisional}`

非 UI 不适用：写集只有工作流方法、技能正文、CLI 拒绝逻辑、任务事实读取与 Markdown 记录。
没有页面、路由、组件、样式或浏览器可见行为。
本 Phase 不是唯一末验 Phase，整任务末验归最终 Phase；本卡不写「验收 Phase 才能做的检查」一节，验收 7 只判本 Phase 的十五处与当前任务重写，不判整任务全部 AC。

### 验收 1：接包输入门（T022，机制 1、2、9）

- **怎么验**：在受控任务夹具里跑完整接包链：make-decision 产收敛清单与本包五件声明块，build-plan 第 1 步读清单与五件并留读回，第 6 步独立首卡作者写任务根 `first-card.md`，build-code pre-dispatch 读首卡并放行。
  再用四个坏变体各跑一次：①删掉收敛清单；②清单在但本包 `### 包 N 五件同包原件` 缺一件；③五件指针换成占位符或别的批次；④首卡只有受阻版或缺五要素中的一项。
  坏变体必须让对应 consumer 拒绝：第 1 步非零且不写首卡，或 pre-dispatch 拒绝且不派发开发。
  好变体必须写出首卡，且首卡五要素逐项能追到清单与五件。
  另跑写卡三原件面：现场三原件与同源成对件放行；事后回填件与不同源成对件必须在第 6 步被拒（`AUTHORING_EVIDENCE_BACKFILLED`／`PAIR_NOT_ADJACENT`），且不写首卡。
- **测试数据从哪来**：当前任务真实材料与任务根 `quality/evidence/build-plan/first-card.md` 为主；受控缺件只复制到任务根 `quality/tests/p8/fixtures/` 下，用同进程创建、消费、`finally` 回收，不写生产目录、不改历史原件。五件内容用当前任务已有的方案卡、质询、冷读、对抗、真实答复真件；没有真件时写 `incomplete` 与提供者，不造替身。写卡面用 P9 之后下一张真实卡的三原件与成对件作正例，任务三那条事后回填件与不同源成对件作负例，只复制到受控副本。
- **怎样算通过**：好变体第 1 步退出 0 且读回能追到清单，第 6 步产出首卡，pre-dispatch 放行；独立读者能从首卡读到五要素，且每要素有可打开的来源；四个坏变体各自在应该拒绝的那一步非零或 pre-dispatch 拒绝，拒绝消息点名缺的是清单、哪一件、哪个批次或哪个要素；坏变体没有写出首卡。独立读者只看首卡与清单，能复述改什么、不做什么、怎样验、依赖谁、失败怎么退，并能指出每一句来自清单哪一行。写卡面：回填件或不同源成对件仍放行即判失败（判定走 P9/T034 的 `readAuthoringOriginals`／`verifyProblemPair`，P8 不自己重算）。只判「文件在」「标签在」不算通过；五要素内容与清单对不上算失败。根本没做例：只在任务根放一个空壳 `first-card.md` 和空清单，make-decision/build-plan 的生产动作一次没跑；为什么不过：第 1 步读不到真实五件、pre-dispatch 读不到首卡，两处 consumer 直接拒绝，空壳不能写成通过。
- **证据是哪一份**：`quality/tests/p8/handoff-input.good.output`、`handoff-input.missing-checklist.output`、`handoff-input.missing-piece.output`、`handoff-input.wrong-batch.output`、`handoff-input.blocked-first-card.output`、`authoring-originals.good.output`、`authoring-originals.backfilled.output`、`authoring-originals.pair-mismatch.output`，以及 `quality/tests/p8/first-card-readback.md`（独立读者复述与逐项来源）。
  每条证据是这一次真实执行产生的原件，不拿旧一轮顶替。
- **谁判**：未参与 P8 实现与首卡写作的独立接包读者；它读清单、五件、首卡、写卡三原件与各次命令原件，判「consumer 是否在正确时点拒绝」与「首卡五要素是否能追到清单」。开发者不自判。
- **什么条件停手**：清单缺失时先停 build-plan 第 1 步，回 make-decision 生产者补清单与五件，不跳过、不写空首卡；首卡缺失时停 build-code pre-dispatch，回 build-plan 作者补首卡，不用设计稿代卡；写卡面的 store 函数未交时记 `incomplete` 与 owner=`phase9-dev`，不改用文本比对代判；consumer 仍放行坏变体时停该 consumer 的实现，回原写主修拒绝逻辑，不改验收求绿。修复后只重跑受影响正反例，不重跑全量。

### 验收 2：派发输入门（T023，机制 4、5、12）

- **怎么验**：用真实上下文包跑 `node skills/decision-maker/scripts/dispatch.mjs <context.json> --out <dir>` 十二次：①上一批问答四列齐、每题有真取舍分诊、有复盘、有 `unit_reflection`、`context_consumption` 六列、有派发预算与方法指针；②删掉问答四列中的「落点」；③落点写成占位符或用错批次；④某题没有四类去向分诊，或分诊为「仓库能答」却仍进问题卡；⑤删掉复盘；⑥删掉派发预算或七步流程指针；⑦有提问却整批问答 0 行（批次文件为空）；⑧已有前序单元时删掉 `unit_reflection` 或 steps 声明；⑨`context_consumption` 缺列、列名错、ref 不可读或 verdict 答不出；⑩合法首次派发：`steps.json` 现有步骤声明与真实派发记录显示本轮无前序单元，允许没有上一单元复盘，brief 标「首次单元」；⑪确无提问：分诊四类都不由用户答、依据可读，写 `no_questions` 事实而不建空问答批次；⑫已有前序批次或上一单元，却删掉问答批次或复盘（隐瞒缺件）。
  ②至⑨、⑫必须退出非零且不生成 brief；①、⑩、⑪必须退出 0 并生成 brief，brief 里能读到上一批问答四列、每题分诊、复盘、`unit_reflection` 的「上一单元复盘」节、`context_consumption` 六列、预算与七步；⑩的 brief 还要写明「首次单元，无上一单元复盘」，⑪的 brief 写明「本批无提问」及依据。
  再跑一次「问题未分诊」的提问卡，确认它不进 `ask_user_question`；宿主工具没有仓库 hook，分诊回执由提问卡留。
- **测试数据从哪来**：当前任务真实问答批次、真实上下文包、`steps.json` 现有步骤声明与真实派发记录为主；受控坏变体复制到任务根 `quality/tests/p8/fixtures/dispatch/`，逐次只改一个输入，`finally` 回收。没有真实问答批次时用当前任务已有批次原件；仍没有就记 `incomplete` 与提供者，不拿 `{ans}` 或编造答复充当。首派以受控上下文里没有前序派发记录为准；无提问用真实分诊原文；隐瞒缺件变体保留一条前序派发记录，只在上下文或 brief 里写「首次单元」。
- **怎样算通过**：①退出 0，独立读者能从 brief 读出「上一批问了什么、每题去了哪、哪些没答、落点在哪、本 Phase 预算多少、七步怎么走」；⑩也退出 0，brief 写「首次单元，无上一单元复盘」且不伪造复盘；⑪退出 0，brief 写「本批无提问」与四类分诊依据，不含空四列；九个坏变体各自退出 1、不生成 brief、错误消息点名缺的列、错批、有提问却 0 行、未分诊、缺复盘、缺预算、缺 `unit_reflection`、`context_consumption` 不合法或隐瞒前序缺件。brief 生成后不能靠再跑一次 grep 判内容；由独立读者复述才算。只判「brief 文件在」或「有预算字样」不算通过。根本没做例：已有前序单元却在上下文写「首次单元」躲过复盘；为什么不过：dispatch 按真实派发记录判定非首次，⑫退出 1，不生成 brief，隐瞒缺件不被接受。
- **证据是哪一份**：`quality/tests/p8/dispatch.good.output`、`dispatch.missing-column.output`、`dispatch.wrong-batch.output`、`dispatch.untriaged.output`、`dispatch.missing-reflection.output`、`dispatch.missing-budget.output`、`dispatch.empty-batch.output`、`dispatch.first-unit.output`、`dispatch.no-questions.output`、`dispatch.hidden-missing.output`、`dispatch.missing-unit-reflection.output`、`dispatch.bad-context-consumption.output`、`quality/tests/p8/dispatch-readback.md` 与三份 brief 原件。
  命令原件带 argv、cwd、exit、原始 stderr；brief 原件带真实生成时刻。
- **谁判**：未参与 dispatch 实现的独立派发读者；它读十二次命令、三份 brief 与真实问答批次，判 consumer 是否在派发前拒绝、brief 是否真的把上一批问答与分诊带到执行者手上。审查者不替开发者判。
- **什么条件停手**：真实问答批次缺失且有前序单元时停 T023 的该条，回 make-decision 问答生产者补四列，不用占位符代答；现有步骤声明与真实派发记录都读不到或互相矛盾时停派发，回 `steps.json` owner 补声明，不用手写「首次单元」代替真实记录；无提问批没有四类分诊依据时停该批，回 Talk owner 补分诊；分诊条款与 Talk 冲突时停该题，回 `skills/talk-with-zhipeng/SKILL.md` owner 对齐同一门槛；dispatch 仍放行坏变体时停实现，回原写主修，不放宽断言。修复后只重跑受影响输入。

### 验收 3：变更输入门（T024，机制 6）

- **怎么验**：在受控日志里做一次真实 supersede：写一条完整失效行（六标签＝标注人、时间、理由、新依据、受影响位置、接手人；修改权另写；另写步骤、阶段、重做范围），再跑 `node tools/cli/check-decision-log-chain.mjs --file <日志> --source-root <任务根>` 与 build-plan 第 1 步。
  再做四个坏变体：①缺一个责任标签；②新依据路径不可读；③接手人不存在；④build-plan 第 1 步没读失效行，或读了但受影响首卡未改。
  坏变体必须让检查器非零或第 1 步停在受影响包；好变体必须让检查器退出 0、第 1 步读到该行并把受影响首卡改到新依据。
- **测试数据从哪来**：当前决策日志与当前任务真实变更为主；坏变体复制到任务根 `quality/tests/p8/fixtures/invalidation/`，逐次只改一处，`finally` 回收。没有真实变更时用当前任务已发生的真实 supersede 记录；仍没有就记 `incomplete` 与提供者，不编造失效行。
- **怎样算通过**：好变体检查器退出 0、第 1 步读到 active 失效行、受影响首卡有实际改文且改文指向新依据；四个坏变体各自在应该拒绝的位置非零或停在受影响包（当前实测检查器对坏变体仍 exit 0，T024 改退出码前本验收记 `incomplete`），消息点名缺的标签、不可读的依据、不存在的接手人或未改的首卡。独立读者能复述「谁依据什么改了哪项承诺、哪些旧卡失效、谁去改」；只判「有失效行字样」不算通过。根本没做例：只写一条「已失效」声明，不标步骤、不写时间、不改受影响首卡；为什么不过：检查器缺六标签（含时间）非零，第 1 步读不到 active 行或首卡未改，停在受影响包。
 读回与实测按 `quality/evidence/p8/acceptance/invalidation-readback.md` 落盘。
- **证据是哪一份**：`quality/tests/p8/invalidation.good.output`、`invalidation.missing-label.output`、`invalidation.unreadable-basis.output`、`invalidation.missing-owner.output`、`invalidation.first-card-unchanged.output`，以及 `quality/tests/p8/invalidation-readback.md` 与受影响首卡的新旧字节引用。
  原件是这次真实执行产生的，不拿历史失效行顶替。
- **谁判**：未参与变更写作的独立计划读者；它读失效行、检查器输出、受影响首卡与新旧依据，判「下游是否真的按失效行改了卡」。变更作者不自判。
- **什么条件停手**：缺六标签（含时间）或新依据不可读时停该变更路径，回 make-decision 变更写主补，不把缺字段记成「已知」；受影响首卡未改时停 build-plan 第 1 步，回首卡作者改，不用汇总说明代改；检查器仍放行坏变体时停实现，回原写主修。修复后只重跑受影响日志与卡。

### 验收 4：阶段输入门（T025，机制 10、15）

- **怎么验**：在受控 Phase 夹具里跑六次阶段收口：①三次派发回执齐，`role` 分别为 dev、review、test，`target_commit` 与角色匹配（review／test 对实现提交，dev 对开工基线提交），`dispatch_id` 与 `observed_at` 可读，阶段卡总数与真实 session ledger 的 `subagent_dispatches` 一致；②总数一致但三次都由 dev 角色发起，没有独立 review 与 test；③审查对象是设计稿或另一提交的 commit，不是本 Phase 实现 diff；④缺独立测试回执；⑤回执是补录：`dispatch_id` 不在 ledger 派发窗口内，或 `observed_at` 晚于该次派发；⑥阶段卡手写数字与 ledger 总数不符。
  ②至⑥必须让阶段收口非零并点名同角色顶替、错 commit、缺测试回执、补录回执或手写数字不符；①必须退出 0，并让独立读者从三份回执读出每个角色派发了什么、审查的是哪份实现。
- **测试数据从哪来**：当前任务真实 Phase 派发记录、三份 `dispatch-receipt.json` 与真实 session 日志为主；受控坏变体复制到任务根 `quality/tests/p8/fixtures/phase/`，用同进程创建、消费、`finally` 回收。真实 session 日志不存在时记 `unavailable` 与提供者，不拿手写数字冒充机器计数；回执字段缺失时记 `incomplete` 与提供者，不手写补。
- **怎样算通过**：好变体阶段收口退出 0：三份回执的 `role` 集合是 {dev, review, test}，`target_commit` 与角色匹配（review／test 对实现提交，dev 对开工基线提交），`dispatch_id`／`observed_at` 可读，阶段卡总数与 `node tests/acceptance/card-09-session-ledger.mjs --session <dir> --since <ms> --until <ms>` 的 `subagent_dispatches` 一致。五个坏变体各自退出 1，消息点名缺的角色、角色与 commit 不匹配、缺测试回执、补录回执或手写数字不符；只有总数一致、角色/commit 读不到时不得判通过。独立读者能复述三次派发各做了什么、审查的是哪份实现；只判「有三次记录」或只看总数不算通过。根本没做例：阶段卡手写「开发 1 次／审查 1 次／测试 1 次」，没有 `dispatch-receipt.json`；为什么不过：收口读不到三份回执，按缺回执拒绝，不能用手写次数冒充。
- **证据是哪一份**：`quality/tests/p8/phase.good.output`、`phase.same-role.output`、`phase.wrong-commit.output`、`phase.missing-test.output`、`phase.backfilled-receipt.output`、`phase.count-mismatch.output`、`quality/tests/p8/phase-dispatch-readback.md`、三份 `dispatch-receipt.json`、阶段卡当前字节与 session ledger JSON 原件。
  session ledger 只作交叉核对，不写任务事实；阶段卡计数是消费者读回，不是第二账本；回执随派发件落，不建中央账本。
- **谁判**：未参与该 Phase 实现的独立阶段读者；它读三份派发回执、阶段卡、session ledger 与收口输出，判「三角色是否真的各自派发、审查对象是否是实现 commit、回执是否执行时写入」。主会话或开发者不自判。
- **什么条件停手**：缺独立审查或独立测试时停该 Phase 收口，回主会话补派发，不用开发自述代回执；三角色由同一角色顶替时停该 Phase，回主会话按 build-code 三角色重派；审查对象是设计稿或错 commit 时停该 Phase，回主会话按实现 ready 后重派；回执 `dispatch_id`／`observed_at` 读不到或晚于派发时按补录记 `incomplete`，回该次派发 owner 重写；计数来源不可读时停该条，记 `unavailable` 与提供者，不手写数字补。修复后只重跑受影响 Phase。

### 验收 5：收口输入门（T026，机制 3、7、8、13）

- **怎么验**：在受控任务副本里跑一次完整收口：终末证据原件（命令、cwd、argv、exit、原始输出、执行时刻）、成本读数（活动分钟、命令数、外部等待）、风险接受三字段（风险编号、用户答复、授权范围）、四类事实 envelope（真实验过、只是缺件、没有做、下一步，各带可打开 ref）、外置写入清单（逐路径原写者、动作、Phase、出处、授权）、真实使用者动作 ref（谁、做了什么、留下什么），再跑 `node tools/cli/check-delivery-claims.mjs --task-path <任务根>` 与 `node tools/cli/task-close.mjs`（受控副本，不写真实 close）。
  再做九个坏变体：①终末证据只有「已验」声明或摘要；②四类事实揉成一句「已完成」；③外置写入目录不存在、没有任何 record（连 `none.json` 都没有）、或漏一条实际写入；④真实使用者动作只写「已通知／已说明」或用替身；⑤抽掉任意一类事实或终末证据后整链仍判通过；⑥删掉成本读数；⑦删掉风险接受三字段；⑧答复原文或证据路径写成 `{ans}`／`<待填>`；⑨收口补录件（`observed_at` 晚于执行窗口或晚于 close 时刻）。
  坏变体必须让 `check-delivery-claims` 或真实 `task-close` 拒绝，或整链保持未完成；好变体必须收口通过并留下可读交接。
- **测试数据从哪来**：当前任务真实收口材料与真实终末证据为主；坏变体复制到任务根 `quality/tests/p8/fixtures/closeout/`，逐次只改一处，`finally` 回收。真实使用者没发生时记 `incomplete` 与恢复条件，不用「已通知」代动作；终末证据未产生时记 `incomplete` 与执行 owner，不补录；真实 close 只在受控任务副本跑，不写真实任务。
- **怎样算通过**：好变体收口退出 0，交接里四类事实各一段、各有可打开原件，成本读数与风险三字段可读，真实使用者动作能被独立读者复述出「谁、做了什么、留下什么」，外置写入清单逐路径对得上真实写入；九个坏变体各自在应该拒绝的位置非零或整链未完成，消息点名缺的是终末证据、成本、风险字段、占位符、补录件、哪类事实、哪条外置写入或真实使用者动作。独立读者读交接后能分清「真实验过／只是缺件／没有做／下一步」，不把缺件读成已验。只判「有交接文件」不算通过。根本没做例：只写一份「已完成」交接，终末证据、成本、风险字段、外置写入清单、真实使用者动作都没有；为什么不过：claims 缺六个必读字段、`task-close` 拒绝，整链保持未完成。
- **证据是哪一份**：`quality/tests/p8/closeout.good.output`、`closeout.declaration-only.output`、`closeout.four-facts-merged.output`、`closeout.empty-external-writes.output`、`closeout.notification-only.output`、`closeout.chain-still-pass.output`、`closeout.missing-cost.output`、`closeout.missing-risk.output`、`closeout.placeholder.output`、`closeout.backfilled.output`、`quality/tests/p8/closeout-readback.md`、终末证据原件、成本读数、风险字段、四类事实交接、外置写入清单与真实使用者动作原件。
  每条是这次真实执行产生的，不拿旧交接顶替。
- **谁判**：未参与收口写作的独立关闭读者；它读终末证据、成本读数、风险字段、四类事实、外置写入清单、真实使用者动作与十次命令，判「收口是否在正确时点拒绝」与「四类事实是否能分清」。收口作者不自判。
- **什么条件停手**：终末证据缺失时停收口，回 build-code 最后 Phase 执行者产生原件，不拿声明补；成本或风险字段缺失时停该条，回 P9／P10 owner 补；四类事实缺一类时停交接发布，回交接作者补，不用一句「已完成」代；外置写入目录无 record 时范围记 `unknown`，回主会话补逐条回执；真实使用者没发生时记 `incomplete` 与恢复条件，不用「已通知」代；占位符或补录件出现时按未取得处理，不写 `pass`；抽件后整链仍通过时停末验结论，回读取器修，不改抽件求绿。修复后只重跑受影响收口。

### 验收 6：方法输入门（T027，机制 11、12）

- **怎么验**：跑一次 Phase 设计与一次 build-code Phase 派发：Phase 卡有「派发预算」节、验收每条六件齐；build-code brief 附「自动作业与对外传输」方法节指针、四技能七步流程与派发预算；review／test brief 能答「证到哪段、拒了什么、接收侧有没有收到」。
  再跑四个坏变体：①Phase 卡缺派发预算；②brief 缺方法节指针；③review 答不出接收侧；④验收节只有「通过」两字、六件不齐。
  坏变体必须让 `node tools/cli/check-phase-acceptance.mjs --phase=<Phase 卡>` 非零、brief 不生成或审查无效；好变体必须退出 0 且独立读者能从卡与 brief 读出六件、方法节与预算。
- **测试数据从哪来**：当前任务真实 Phase 卡与真实 brief 为主；坏变体复制到任务根 `quality/tests/p8/fixtures/method/`，逐次只改一处，`finally` 回收。`check-phase-acceptance.mjs` 未交付时记 `incomplete` 与 owner＝P7/T019，不用 grep 代读；真实 review 未发生时用受控 review 回执判方法节是否被要求，不冒充真实 provider。
- **怎样算通过**：好变体 `check-phase-acceptance.mjs` 退出 0，Phase 卡每条验收六件齐、有派发预算，brief 有方法节指针与七步，review 三问有答；四个坏变体各自非零或不生成 brief，消息点名缺的预算、方法节、接收侧或六件中的哪一件。独立读者能复述「这条验收怎么验、数据从哪来、怎样算通过、证据是哪份、谁判、什么条件停手」，并能说出自动作业四段与三问。只判「有方法节标题」不算通过。根本没做例：Phase 卡只贴一句「验收通过」，brief 没有方法节指针，review 不答接收侧；为什么不过：`check-phase-acceptance.mjs` 六件不齐非零，dispatch 拒绝生成 brief。
- **证据是哪一份**：`quality/tests/p8/method.good.output`、`method.no-budget.output`、`method.no-method-ref.output`、`method.review-weak.output`、`method.six-parts-missing.output`，以及 `quality/tests/p8/method-readback.md`、Phase 卡当前字节、brief 与 review 回执。
  原件是这次真实执行产生的，不拿旧卡顶替。
- **谁判**：未参与 Phase 卡与方法写作的独立读者；它读 Phase 卡、brief、review 回执与五次命令，判「六件是否真齐」「方法节是否真被要求」「预算是否真被读」。方法作者不自判。
- **什么条件停手**：`check-phase-acceptance.mjs` 未交付时停 T027 的该条，记 `incomplete` 与 owner，不另造读取器；Phase 卡缺预算时停该 Phase 派发，回计划作者补；brief 缺方法节时停派发，回派发者补；review 答不出接收侧时停该审查，回审查者按三问重答，不把「已调用」算过。修复后只重跑受影响卡与 brief。

### 验收 7：当前任务重写与端到端（T028，机制 14 与十五处合判）

- **怎么验**：T028 实际重写当前任务三份设计件：`decision-log.md` 的包十五承接段、`spec.md` 的 P8 Appendix A／B 登记、`phases/P8-execution-enforce.md`；`phases/index.md` 的 P8 行由索引作者写，T028 只提供该行内容。
  重写后跑全部 P8 门：`node tools/cli/run-checks.mjs --material-root "$PWD/specs/delivery-quality-review-20261127" --stage=build-code`、`node tools/cli/check-phase-acceptance.mjs --phase=phases/P8-execution-enforce.md`、七个 `p8-*.test.mjs`。
  再抽一处机制做端到端穿行：从 producer 产物出发，到 consumer 读它，到拿掉它 consumer 拒绝，到放回它 consumer 通过；另抽一处做「只有声明没有产物」的负控。
  最后由未参与 P8 实现的独立读者按四份设计件复述 P8 的十五处 consumer 与七条验收。
- **测试数据从哪来**：当前任务真实四份设计件与真实命令环境为主；受控缺失只复制到任务根 `quality/tests/p8/fixtures/e2e/`，`finally` 回收。真实下游未发生时，验收 7 只判「当前任务四份设计件与门禁」，真实使用者与端到端业务效果记 `incomplete` 与 owner；不拿受控夹具冒真实下游。
- **怎样算通过**：四份设计件语义一致：AC-ENFORCE-001 在 Appendix A、FR-ENFORCE-001 在 Appendix B 有登记；用 `git diff --name-only` 列出本 Phase 实际改动，与本卡写入集（25 项，与索引 P8 行逐条同源）逐条比对，差集必须为零；多出的文件先回索引作者与卡改齐再判通过，不留「实际触达、索引待补」；全部门禁退出 0；端到端穿行能指出 producer、consumer、拒绝与恢复；负控放置声明-only 件时 consumer 拒绝；独立读者能复述十五处 consumer、七条验收与四份材料的对应关系，并能指出哪些是 `incomplete` 及 owner。根本没做例：四份设计件照旧，P8 行、AC-ENFORCE-001、FR-ENFORCE-001 都没登记，端到端用受控夹具跑绿；为什么不过：`git diff --name-only` 对不上写入集、声明-only 负控仍通过，run-checks 非零。
  只判「四份文件在」或「门禁退出 0」不算通过。
- **证据是哪一份**：`quality/tests/p8/e2e-run-checks.output`、`e2e-phase-acceptance.output`、`e2e-consumer-trace.md`、`e2e-negative-control.output`、`e2e-readback.md`，以及四份设计件的真实 diff 与当前字节。原件是这次真实执行产生的，不拿旧版材料顶替。
- **谁判**：未参与 P8 写作与实现的独立端到端读者；它读四份设计件、全部门禁输出、端到端穿行与负控，判「十五处是否都有 consumer」「七条验收是否都能被独立重放」「当前任务是否真的按新标准重写」。P8 作者不自判。
- **什么条件停手**：P8 行或 AC 未登记时停 T028 收口，回 spec／index 作者同批补；门禁仍绿但负控不拒绝时停该 consumer，回原写主修；端到端只能走到 producer、consumer 读不到时停该链，回 producer 或 consumer owner；真实下游未发生时记 `incomplete` 与恢复条件，不写成完成。修复后只重跑受影响材料与门禁。

## 为什么现在做，依据是什么？

前五个任务审计出 81 个机制里只有 24 个真在跑。
剩下 57 个的共同病是「设计了却没有在正确的时刻被强制」：写在文档里、加在收口检查里，生产侧从不产出，检查也就永远查不到。
包十五把 57 个分四组修；P8 是第二组「生产侧强制」。
如果只做 P7 的门禁退出码，查出来会拦，但生产侧仍然可以不产出；如果只做 P9 的成本／复盘／证据，记录会有，但没人读；如果只做 P10 的字段与历史，字段会有，但机制仍不跑。
P8 把这三组已经产出的东西接到下一个动作上：缺了就走不下去。
这正是 `specs/Principles/enforcement.md#1-p-002-机制必须有执行时的强制点` 写的三件：谁消费它、在什么时刻消费、拿不到会怎样。

现行代码锚点：

- `workflows/build-plan/SKILL.md#step-read-current-materials` 与 `workflows/build-plan/steps.json` 第 1 步：已写「沿唯一收敛清单读五件」，但 completion evidence 只有 `facts.jsonl`，没有「真读过」的消费者。
- `tools/cli/check-stage-steps.mjs` 的五件与收敛清单缺口：能报缺件，但缺「这一步因此不能完成」的拒绝；部分缺口只在方向阶段退 1。
- `skills/decision-maker/scripts/dispatch.mjs` 的 `verifyUpstreamEvidence`：已经示范了「文件能读＋dispatch_id＋observed_at」三件，缺任一件退 1、不生成 brief；P8 把同一模式扩到问答四列、真取舍、复盘与预算。
- `runtime/stage/stage-content-contracts.mjs` 的 `phaseReadinessRows`／`phaseReadinessContract`：已有开工就绪五列，缺首卡五要素的 consumer。
- `runtime/task/delivery-claims.mjs` 的 implemented／verified 两条 claim：已能把声明绑到 gate 原件，缺终末证据、四类事实、外置写入清单与真实使用者动作的必读。
- `tests/acceptance/card-09-session-ledger.mjs` 的 `subagent_dispatches`：能从真实 session 元数据数派发，缺阶段卡与阶段收口来读它。
- `skills/stage-handoff/SKILL.md` 的四类事实与「真实使用者动作」：写法已在，缺 `delivery-claims` 对它的必读与拒绝。

## 开始前读什么？

先读包十五与模板，再读四个既有入口的当前字节，最后读十五处机制的旧卡与旧失败原件。
每条都写真实锚点；读不到写 `unknown` 与影响，不拿会话摘要替代。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `specs/delivery-quality-review-20261127/decision-log.md#p15` | 取十五行需求原句与意图，逐字抄 | 写卡前 |
| `specs/delivery-quality-review-20261127/spec.md#Appendix A — 验收判据（唯一权威）` | 核全局 AC 形态与 P8 登记缺口 | 写卡前、T028 前 |
| `skills/spec-plan/templates/phase-template.md` 的「本 Phase 服务哪些需求与意图」「一条验收必须写哪六件」「机器字段」 | 卡形状、六件与文件级字段 | 写卡前 |
| `specs/delivery-quality-review-20261127/phases/P6-parallel-goals-and-closeout.md` 的 `check-phase-acceptance.mjs` 设计 | 取 P7/T019 的六件读取器合同 | 写 T027 前 |
| `specs/delivery-quality-review-20261127/phases/index.md` | 索引写集格式与 P8 行缺口 | 写卡前、T028 前 |
| `workflows/build-plan/SKILL.md#step-read-current-materials` 与 `workflows/build-plan/steps.json` 第 1 步 | 接包 consumer 的当前字节与 completion evidence | T022 首改前 |
| `tools/cli/check-stage-steps.mjs` 的 `fiveMaterialDeclarationGaps`、`convergencePointerRefs`、`GAP_CODE_EXIT` | 五件、收敛清单与退出码现状 | T022、T024 首改前 |
| `skills/decision-maker/scripts/dispatch.mjs` 的 `verifyUpstreamEvidence` 与 `REQUIRED` | 派发拒绝的现有模型 | T023 首改前 |
| `runtime/stage/stage-content-contracts.mjs` 的 `phaseReadinessRows`、`phaseReadinessContract`、`phaseTaskCards` | 开工就绪与首卡解析现状 | T022、T025 首改前 |
| `runtime/task/delivery-claims.mjs` 与 `tools/cli/check-delivery-claims.mjs` | 收口 claim 的现有模型 | T026 首改前 |
| `skills/stage-handoff/SKILL.md#交接必须写明什么` | 四类事实与真实使用者动作的现写法 | T026 首改前 |
| `tests/acceptance/card-09-session-ledger.mjs` 的 `subagent_dispatches` | 机器派发计数与三次派发回执的交叉核对来源 | T025 首改前 |
| `workflows/build-code/SKILL.md#phase-三角色与七步顺序` | 三角色三次派发的现规则 | T025 首改前 |
| `skills/backend-testing/SKILL.md` 的「自动作业与对外传输」节 | 方法节四段与读者三问 | T027 首改前 |
| `skills/spec-plan/templates/phase-template.md#派发预算` | 派发预算的现写法与消费者 | T027 首改前 |
| `specs/archive/delivery-quality-direction-requirements-20261122/phases/P5-package-discussion.md`、`P6-first-card.md`、`P7-chain-readback.md` | 五件、首卡、整链与抽件的旧失败原件 | 写卡前、T022／T026 设计复核前 |
| `specs/archive/delivery-quality-code-20261124/phases/P4-自动作业方法接线.md`、`P8-设计时质量与四技能流程.md`、`P10-真实使用者.md`、`P13-重写设计.md` | 方法节、四技能、真实使用者、当前任务重写的旧失败原件 | 写卡前、T027／T028 设计复核前 |

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主 `p8-dev`；独立审查与独立测试只读。
主会话派发时把该标识绑定到真实子代理会话，不能用角色名代替身份。
首改均为既有入口的拒绝逻辑或方法正文，先保留当前字节和改前坏例。
测试文件由独立测试作者写，开发只读，不改断言求绿。

| 精确路径 | 改动与唯一写主 | 消费者与前后顺序 |
| --- | --- | --- |
| `workflows/make-decision/SKILL.md` | `p8-dev`：第 9 步补收敛清单与五件 producer；问答四列补「下一批必读」；supersede 补六标签与接手人 | T022、T023、T024 的 producer；先于 T022 首改 |
| `workflows/build-plan/SKILL.md`、`workflows/build-plan/steps.json` | `p8-dev`：第 1 步补收敛清单、五件、首卡、失效行的必读，completion evidence 加真实读回；第 6 步读三原件与成对件并调 P9 的 store 函数 | T022、T024 的 consumer；在 make-decision producer 之后 |
| `tools/cli/check-stage-steps.mjs` | `p8-dev`：第 1 步缺清单／五件／失效行读回时非零；build-code 开工缺首卡时 pre-dispatch 拒绝；阶段收口读三次派发 | T022、T024、T025；在 build-plan 改动之后 |
| `skills/decision-maker/scripts/dispatch.mjs`、`skills/decision-maker/templates/package-context.md` | `p8-dev`：加 `prior_qa`、`triage`、`reflection`、`method_refs`、`dispatch_budget` 必填与拒绝；T025 在同一入口写三份 `dispatch-receipt.json` | T023、T025、T027；T025 与 T023 同写主串行，在 make-decision 问答 producer 之后 |
| `skills/talk-with-zhipeng/SKILL.md` | `p8-dev`：把四类去向分诊写成问题进卡前的必读 | T023；与 dispatch 同批 |
| `runtime/stage/stage-content-contracts.mjs` | 只读 P7/T018；P8 不改，首卡五要素需求回 P7/T018 | T022、T025 |
| `tools/cli/stage-runtime.mjs` | `p8-dev`：pre-dispatch 只读调用；派发计数只读 ledger 总数 | T022、T025 |
| `runtime/task/delivery-claims.mjs`、`tools/cli/check-delivery-claims.mjs` | `p8-dev`：终末证据、四类事实、外置写入清单、真实使用者动作、成本读数、风险字段的必读与拒绝；只读 P9 产的交接正文，不改其 producer | T026；按 Phase 号 P7 先写、P8 后写 |
| `skills/stage-handoff/SKILL.md` | 只读：P9 卡写四类事实与真实使用者动作的 producer；P8 不改它，不参与写序 | T026；只读 P9 产内容 |
| `workflows/build-code/SKILL.md` | 只读 P6/P7 链；P8 不改，方法节/三角色只读引用 | T025、T027 |
| `skills/run-phase/SKILL.md`、`skills/backend-testing/SKILL.md`、`skills/simplicity-guard/SKILL.md` | `p8-dev`：方法节指针与三问进 brief | T027 |
| `skills/spec-plan/templates/phase-template.md`、`skills/phase-maker/SKILL.md` | `p8-dev`：派发预算、六件与七步的 consumer 写法 | T027；与 build-code 同批 |
| `tools/cli/check-phase-acceptance.mjs` | 只读该文件、不修改它；用它读六件与预算（文件由 P7/T019 交付） | T027、T028；未交付时记 `incomplete` |
| `tests/contract/p8-consumer-enforcement.test.mjs`、`p8-dispatch-inputs.test.mjs`、`p8-invalidation-consumer.test.mjs`、`p8-phase-dispatch.test.mjs`、`p8-closeout-consumers.test.mjs`、`p8-method-readback.test.mjs` | 独立测试作者写并冻结；`p8-dev` 只读 | 各 Task 开工前预写，RED 先于实现 |
| `specs/delivery-quality-review-20261127/decision-log.md`、`spec.md`、`phases/P8-execution-enforce.md` | T028 唯一写主 `p8-task-rewriter`：重写三份设计件并登记 P8 AC；`phases/index.md` 由索引作者维护，T028 只提供 P8 行内容，不写 index | T028；在前六个 Task 的 consumer 落地之后 |

写集只有一份：上表中写主为 `p8-dev` 的路径、七个 `p8-*` 测试件（独立测试作者写）、T028 重写的 `decision-log.md` 与 `spec.md`，合计 25 项；索引 P8 行与 `spec.md` 的 P8 写集与本清单逐条同源，任一处变动三处同批改。`phases/index.md` 不写；`quality/tests/`、`quality/evidence/` 是执行时证据，不进写集；本卡自身是写卡产物，不进写集与跨 Phase 写序。T028 用 `git diff --name-only` 对账时以这 25 项为准；多出的文件记 `incomplete` 并回索引作者补列或改归 P7／P9／P10，不再单列「实际触达、索引待补」。
跨卡承接（A）：P9 的 `unit_reflection` 进 `dispatch.mjs` REQUIRED、`dispatch_id` 生成、`verifyUnitReflection`/`renderUnitReflection` 与 `p8-unit-reflection-dispatch.test.mjs` 归 T023；P10 的 `context_consumption` 六列在 `package-context.md` 的必填与拒绝归 T023。P9/P10 分别产复盘记录与六列合同；P8 只在派发处读并拒绝，不替 P9/P10 产记录或定义字段，`package-context.md` 的字段形状按 P10 合同，P8 只加校验。

测试文件归属：下列文件不是无主件，各由表中 Task 的独立测试作者建，`p8-dev` 只读；T028 不新建测试文件，只跑它们。

| 测试文件 | 归属 Task | 覆盖 |
| --- | --- | --- |
| `tests/contract/p8-consumer-enforcement.test.mjs` | T022 | 清单/五件/首卡/五要素/pre-dispatch |
| `tests/contract/p8-dispatch-inputs.test.mjs` | T023 | 问答四列、分诊、复盘、预算、`context_consumption` 六列 |
| `tests/contract/p8-unit-reflection-dispatch.test.mjs` | T023 | P9 的 `unit_reflection`、`dispatch_id`、brief 上一单元复盘节 |
| `tests/contract/p8-invalidation-consumer.test.mjs` | T024 | 失效行六标签与第 1 步改卡 |
| `tests/contract/p8-phase-dispatch.test.mjs` | T025 | 三份回执、角色集合、commit 绑定与补录拒绝 |
| `tests/contract/p8-closeout-consumers.test.mjs` | T026 | 终末证据、四类 envelope、外置写入、真实使用者、成本/风险 |
| `tests/contract/p8-method-readback.test.mjs` | T027 | 六件、方法节、派发预算 |

禁止改 `CONSTITUTION.md`、P7 的退出码实现、P9 的成本／复盘记录格式、P10 的合同字段定义、其它 Phase 卡、历史审查与历史任务、`facts.jsonl` 历史行。
它们分别归全局作者、P7、P9、P10 或历史原件；P8 只加 consumer，不改它们的 producer 语义。

前后共享只按实际交回字节串行；找不到前写者版本先保 `unknown`，回原写主。
本卡写集内同一文件不同字段仍算共享，仍由 `p8-dev` 串行处理；写集外的共享文件只读，不改。

## 怎么验证？

先跑目标红绿，再跑跨 consumer 的负控，最后跑当前任务端到端。
每个命令都有明确范围；退出 0 只证明该命令通过，不证明整条机制接上。
目标 RED 必须是「consumer 仍放行缺件」的具名断言失败，不是 setup、夹具或环境失败。
目标 GREEN 必须是同一 consumer 在好变体上放行、在坏变体上拒绝。

```sh
node --test tests/contract/p8-consumer-enforcement.test.mjs
node --test tests/contract/p8-dispatch-inputs.test.mjs
node --test tests/contract/p8-invalidation-consumer.test.mjs
node --test tests/contract/p8-phase-dispatch.test.mjs
node --test tests/contract/p8-closeout-consumers.test.mjs
node --test tests/contract/p8-method-readback.test.mjs
node tools/cli/check-phase-acceptance.mjs --phase=phases/P8-execution-enforce.md
node tools/cli/run-checks.mjs --material-root specs/delivery-quality-review-20261127
```

跨 consumer 的负控至少包括：

- 删收敛清单／五件／首卡：build-plan 第 1 步非零、不写首卡；build-code pre-dispatch 拒绝。
- 删问答四列／分诊／预算：dispatch 退出 1、不生成 brief。
- 删失效标签／新依据／接手人：检查器非零；第 1 步停在受影响包。
- 只有设计稿审查／缺测试回执／同角色顶替／角色与 commit 不匹配／补录回执：阶段收口非零。
- 只有终末声明／四类揉一句／外置写入目录无 record／真实使用者写「已通知」：收口拒绝或整链未完成。
- Phase 卡缺预算／brief 缺方法节／review 答不出接收侧：`check-phase-acceptance.mjs` 非零或派发拒绝。
- 当前任务四份设计件仍旧标准：开工门拒绝。

每条负控的原始 stdout／stderr、argv、cwd、exit 与时间落 `quality/tests/p8/`；不贴进回传正文。
人读复述落 `quality/tests/p8/*-readback.md`；独立读者签字与读的范围写在同一原件。
真实下游未发生时，对应条记 `incomplete` 与 owner／恢复条件；外部条件不可用记 `unavailable` 并给原因。
不把「命令退出 0」写成「机制已接上」；不把「有文件」写成「consumer 已读」。

## 下一消费者拿什么继续？

P9 作者拿本卡的「机制→必需读取动作对照」中第 3、7、10、13 处的 consumer，写成本、复盘、证据时必须让收口读得到；P9 的生产侧记录不被 P8 代写。
P10 作者拿第 13、14 处的 consumer 与包15-行13 至 15 的消费侧，写合同字段与历史结账时保证收口能读到；P10 的字段定义与历史台账不被 P8 代写。
整任务末验者拿本卡验收 7 的端到端穿行、负控与当前任务四份设计件，判本 Phase 的十五处是否都有 consumer，不判整任务全部 AC。
索引作者拿本卡的消费者字段补 `phases/index.md` 的 P8 行；补之前本卡不冒充索引已登记。
T028 交回后，下一消费者按实际 P8 卡与 index 行读；本卡与索引不一致时以索引为准并回索引作者改齐。

未完成项与残余：

- `check-phase-acceptance.mjs` 未交付前，T027、T028 的该条验收 `incomplete`，owner＝P7/T019 写主。
- P9 的成本／复盘／证据、P10 的风险字段／历史结账未生产前，验收 2、5 的消费侧可判，生产侧 `incomplete` 并写 owner。
- 真实下游使用者动作未发生时，验收 5、7 的该条 `incomplete`，owner＝下一消费者，恢复条件＝首次真实接交。
- P8 使用 T022 至 T028 号段；任务编号只按字段读，不改依赖与验收语义。

## 每张任务卡怎么写？

七张卡都按 8 问正文＋18 个卡内字段写；正文在机器块之前。
8 问按序：为什么做、交付什么、不做什么、前置、怎么做、怎么验收、证据、下游（含何时停）。
18 个字段是模板当前口径（用户口径的 17 项不含标题行的任务编号；本卡按模板全写，不删项）。
每张卡的「来源 / FR / AC」写 R-006、包十五行号、FR-ENFORCE-001 与 AC-ENFORCE-001；全局判据只在 spec。

### T022 — 让接包与写卡动作先读收敛清单、五件、首卡与三原件

为什么做：build-plan 第 1 步现在能在没有唯一收敛清单、没有本包五件、没有接包首卡时完成，生产侧因此一次没产出；这正是包15-行4 的病。
交付什么：当前实测 build-plan 第 1 步缺清单仍 exit 0；T022 必须先加非零出口，未加前验收 1 记 `incomplete`。第 1 步缺清单或五件时非零、不进入第 6 步；第 6 步未产出首卡不得标完成；build-code pre-dispatch 缺首卡或五要素不齐时拒绝派发。另承接 P9 子面 6 的写卡三原件读取面（已确认）：第 6 步写卡判定调 P9/T034 的 `readAuthoringOriginals`／`verifyProblemPair`，缺一份、回填件、成对件不同源分别退 `AUTHORING_EVIDENCE_BACKFILLED`／`PAIR_NOT_ADJACENT`，不放行、不写首卡。
不做什么：不改 P7 的退出码，不新建第二份收敛清单，不替 build-plan 作者写首卡内容，不改 P6 的 `check-phase-acceptance.mjs`。
前置：P1 的决策日志与包条目、P2 的 dispatch、P7/T019 的验收读取器、当前任务真实材料与任务根 `quality/evidence/build-plan/first-card.md`；P9/T034 的 `readAuthoringOriginals`／`verifyProblemPair` 按阅读交回取用，不是依赖边，未交时写卡面记 `incomplete` 与 owner=`phase9-dev`。
怎么做：先在 make-decision 第 9 步把清单与五件写成 producer；再改 build-plan 第 1 步/`check-stage-steps` 的退出码，缺清单或五件时非零（当前实测仍 exit 0）；再加「读清单、五件并留读回」的 completion evidence；第 6 步加首卡产出与回读；最后在 stage-runtime pre-dispatch 加五要素检查。
怎么验收：按验收 1 跑好变体与四个坏变体，判 consumer 是否在正确时点拒绝。
证据：`quality/tests/p8/handoff-input.*.output`、`first-card-readback.md`、真实首卡与清单原件。
下游（含何时停）：build-code Phase 作者与 P9 作者拿首卡与清单；清单缺失停第 1 步不写卡，首卡缺失停 pre-dispatch 不派发。

**校验器用，人可跳过**

- **任务编号**：T022
- **来源 / FR / AC**：R-006；包15-行4、包15-行5；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：P1 的 `specs/delivery-quality-review-20261127/decision-log.md` 与包条目；
  P7/T019 的 `tools/cli/check-phase-acceptance.mjs` 设计；
  当前 `workflows/build-plan/SKILL.md`、`workflows/build-plan/steps.json`、`tools/cli/check-stage-steps.mjs`、`runtime/stage/stage-content-contracts.mjs` 当前字节；
  当前任务任务根 `quality/evidence/build-plan/first-card.md`（未产出时记 `incomplete` 与提供者）。
- **文件 / 符号**：`workflows/make-decision/SKILL.md` 第 9 步；
  `workflows/build-plan/SKILL.md#step-read-current-materials`；
  `workflows/build-plan/steps.json` 第 1 步 `completion_evidence` 与第 6 步 `required_inputs`（只读声明）；
  `tools/cli/check-stage-steps.mjs` 的五件、第 1 步与第 6 步判定；
  `runtime/task/task-store.mjs` 的 `readAuthoringOriginals`／`verifyProblemPair`（只读调用，不写该文件）；
  `runtime/stage/stage-content-contracts.mjs` 的 `phaseReadinessContract`／`phaseTaskCards`（只读，归 P7）；
  `tools/cli/stage-runtime.mjs` 的 pre-dispatch；
  `tests/contract/p8-consumer-enforcement.test.mjs`（本卡建）。
  符号：`convergencePointerRefs`、`fiveMaterialDeclarationGaps`、`verifyUpstreamEvidence`、`phaseReadinessContract`、`readAuthoringOriginals`、`verifyProblemPair`。
- **动作**：先在 make-decision 第 9 步写清单与五件 producer，保留一个当前版本；再在 build-plan 第 1 步的 completion evidence 加清单、五件、首卡读回，并让 `check-stage-steps` 在缺件时非零；最后在 pre-dispatch 加首卡五要素检查，并在第 6 步判定里调 P9 的两个 store 函数：三原件齐、时间早于卡片提交、派发对上、成对件同命令同输入才放行，回填件与不同源成对件具名拒绝且不写首卡。顺序不能倒：先有 producer，再有 consumer，最后才是 pre-dispatch；store 函数未交时该面记 `incomplete`，不改成文本检查。
- **输出 / 失败**：好变体第 1 步 0、首卡写出、pre-dispatch 放行；坏变体在对应入口非零或拒绝，消息点名缺的清单、五件、批次、要素、`AUTHORING_EVIDENCE_BACKFILLED` 或 `PAIR_NOT_ADJACENT`；坏变体没有副作用（不写首卡、不生成派发单）。
- **边界 / 禁止改动**：`CONSTITUTION.md`、P7 的退出码实现、P9／P10 的 producer、P7/T019 读取器、其它 Phase 卡、历史原件、`facts.jsonl` 历史行。它们分别归全局作者、P7、P9、P10、P6 或历史原件。
- **依赖**：P1、P2、P6、P7。P7/T019 未交付时，读取器相关项记 `incomplete`，本卡的 producer／consumer 仍可先做。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实 CLI 与真实材料，UI、数据库、网络不涉及。测的理由是拒绝行为跨 CLI 与材料两层；不测 UI 的理由是本 Phase 无页面。
- **场景 / 夹具或服务**：好变体用当前任务真实材料与任务根 `quality/evidence/build-plan/first-card.md`；四个坏变体复制到 `quality/tests/p8/fixtures/`，逐次只改一处；写卡面另用真实三原件与成对件作正例、任务三那条事后回填件与不同源成对件作负例（受控副本）；同进程创建、消费、`finally` 回收，不写生产目录。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-consumer-enforcement.test.mjs -t "handoff input gate"`；写卡面跑同一文件的 `-t "authoring originals gate"`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「缺清单仍写首卡」的具名断言产生，不是 setup 失败。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：缺少收敛清单时 build-plan 第 1 步仍退出 0；缺少五件时同样放行；第 6 步未产出首卡或 pre-dispatch 缺首卡仍放行（改前该断言失败，不是 setup 失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：缺清单／五件时第 1 步非零且不写首卡，缺首卡时 pre-dispatch 拒绝，好变体写首卡且五要素可追到清单；写卡面三原件齐、时间早于提交、派发对上、成对件同源时第 6 步放行，回填件与不同源成对件被拒。
- **证据**：`quality/tests/p8/handoff-input.good.output`、`handoff-input.missing-checklist.output`、`handoff-input.missing-piece.output`、`handoff-input.wrong-batch.output`、`handoff-input.blocked-first-card.output`、`authoring-originals.good.output`、`authoring-originals.backfilled.output`、`authoring-originals.pair-mismatch.output`、`quality/tests/p8/first-card-readback.md`。
- **覆盖上限**：只证 build-plan 第 1、6 步与 build-code pre-dispatch 三个 consumer；不证 P9／P10 的生产，不证整任务全部 AC。
- **停止 / 恢复**：清单缺失停第 1 步、回 make-decision producer；首卡缺失停 pre-dispatch、回 build-plan 作者；consumer 仍放行坏变体停实现、回原写主修；P9/T034 的 store 函数未交时写卡面记 `incomplete` 与 owner=`phase9-dev`，不代写函数、不改成文本检查。修复后只重跑受影响正反例。
- **完成**：前置（不作完成条件）：七个 `p8-*.test.mjs` 中本卡的 RED／GREEN 有真实 argv、cwd、exit 与原输出。完成条件（只写效果）：build-plan 第 1 步在缺清单／五件时非零且不进入第 6 步；第 6 步未产出首卡不得标完成；build-code pre-dispatch 在缺首卡或五要素不齐时拒绝；写卡面在回填件与不同源成对件上具名拒绝；独立接包读者能复述首卡五要素与清单来源；未观察项具名 `incomplete`。

### T023 — 让派发动作先读问答四列、真取舍分诊与预算

为什么做：`dispatch.mjs` 只要求 upstream evidence，不要求上一批问答四列与真取舍分诊，任务二的问答四列 0 行、分诊一次没执行也能派发；对应包15-行4、行5。
交付什么：T023 不产问答四列；四列由 P1 的 make-decision 问答批次产，T023 只读 `batch_ref` 原批并拒绝缺列、错批、占位；T023 同时接 P9 的 `unit_reflection`（读 `steps.json` 声明、生成 `dispatch_id`、brief 加「上一单元复盘」节、有前序单元却缺记录退 `UNIT_REFLECTION_MISSING`）和 P10 的 `context_consumption` 六列（缺列/错枚举/ref 不可读/verdict 答不出即退 1）；首次单元按 `steps.json` 现有步骤声明与真实派发记录判定，免上一单元复盘并在 brief 记事实，确无提问写 `no_questions` 事实而不建空四列；有前序批次或上一单元时，缺四列、错批、占位、未分诊、缺复盘、缺 `unit_reflection`、`context_consumption` 不合法、缺预算或七步仍退出 1 且不生成 brief；好变体生成 brief，执行者能读到上一批问答、分诊、复盘、上一单元复盘与六列消费记录。
不做什么：不改 Talk 的问答工具本身，不改 make-decision 的答复登记七列，不替执行者回答开放问题，不新增第二套派发器；不把首派或无提问当缺件放行，也不把有前序缺件当首派放过。
前置：make-decision 的问答批次与四列；`skills/talk-with-zhipeng/SKILL.md` 的四类去向分诊；`skills/decision-maker/templates/package-context.md`；当前实上下文包。
怎么做：先读 `steps.json` 现有步骤声明与真实派发记录，再在包上下文模板加 `prior_qa`、`triage`、`reflection`、`method_refs`、`dispatch_budget` 与 `first_unit`／`no_questions` 事实位；再在 `dispatch.mjs` 加必填与拒绝，非首次才要求上一单元复盘，无提问要求四类分诊依据；最后在 Talk 提问卡前加「不分诊不进卡」。
怎么验收：按验收 2 跑三个好变体（①、⑩、⑪）与九个坏变体，判 dispatch 是否在生成 brief 前拒绝，并判首派与无提问是否被正确放行。
证据：`quality/tests/p8/dispatch.*.output`、三份 brief、`dispatch-readback.md`。
下游（含何时停）：四支单元执行者拿 brief；有前序却缺四列停派发回问答 producer，首派声明读不到停 `steps.json` owner，无提问无分诊依据停该批回 Talk owner。

**校验器用，人可跳过**

- **任务编号**：T023
- **来源 / FR / AC**：R-006；包15-行4、包15-行5、包15-行12；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：当前 `skills/decision-maker/scripts/dispatch.mjs`、`skills/decision-maker/templates/package-context.md`、`skills/talk-with-zhipeng/SKILL.md`、`workflows/make-decision/SKILL.md` 当前字节；
  当前任务真实问答批次与上下文包；
  `skills/phase-maker/SKILL.md` 与 `skills/spec-plan/templates/phase-template.md` 的派发预算节。
- **文件 / 符号**：`skills/decision-maker/scripts/dispatch.mjs` 的 `REQUIRED`、`normaliseRequirements`、`verifyUpstreamEvidence`、`main`；
  `skills/decision-maker/templates/package-context.md`；
  `skills/talk-with-zhipeng/SKILL.md` 的「建立本轮候选队列」；
  `workflows/make-decision/SKILL.md` 的四列段；
  `tests/contract/p8-dispatch-inputs.test.mjs`（本卡建）；`tests/contract/p8-unit-reflection-dispatch.test.mjs`（本卡建，接 P9）。
  符号：`prior_qa`、`triage`、`reflection`、`unit_reflection`、`first_unit`、`no_questions`、`verifyUnitReflection`、`renderUnitReflection`、`dispatch_id`、`context_consumption`、`method_refs`、`dispatch_budget`。
- **动作**：T023 不写问答原批，只读 P1 的问答批次；先读 `steps.json` 现有步骤声明与真实派发记录；再扩模板字段，`prior_qa` 必须带 `batch_ref` 指向原批，首派写 `first_unit` 事实，无提问写 `no_questions` 与四类分诊依据；再让 `dispatch.mjs` 在任何 brief 生成前校验四列、批次、分诊、复盘、预算与方法指针，非首次或已有前序时缺一退出 1，首派与无提问按事实放行；最后在 Talk 提问卡加 `triage` 必填并留回执。宿主 `ask_user_question` 没有仓库 hook；未进 dispatch 的直接提问由主会话在卡上填 `triage` 并留回执，做不到就记人读，不算机器拒绝。校验顺序是先校验后建目录，坏输入不留空目录。
- **输出 / 失败**：好变体退出 0、brief 生成且含上一批问答、分诊、预算、七步；首次单元 brief 写「首次单元，无上一单元复盘」，无提问 brief 写「本批无提问」及依据；坏变体退出 1、不生成 brief、错误点名缺列／错批／有提问却 0 行／未分诊／缺预算／隐瞒前序缺件；占位符与空行按缺件处理。
- **边界 / 禁止改动**：答复登记七列、Talk 工具 IO、其它阶段派发、P3 审查材料合同、历史问答原件。它们归原 owner。
- **依赖**：P1（意图与问答）、P2（dispatch 现有入口）、P5（复盘记录）。P5 复盘未发生时：已有前序单元则 dispatch 拒绝生成 brief（`reflection` 是必需输入）；首次单元按现有步骤声明与派发记录免复盘并写事实，不记 `incomplete` 放行；无提问另写 `no_questions` 事实。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实 CLI 与真实上下文包，无 UI；本卡建 `p8-dispatch-inputs.test.mjs` 与 `p8-unit-reflection-dispatch.test.mjs`。
- **场景 / 夹具或服务**：真实上下文包、真实问答批次与当前 `steps.json` 现有步骤声明与真实派发记录；首派变体不带前序派发记录，无提问变体写 `no_questions` 与分诊依据；坏变体复制到 `quality/tests/p8/fixtures/dispatch/`，逐次只改一处；同进程清理。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-dispatch-inputs.test.mjs -t "prior qa and triage"` 与 `node --test tests/contract/p8-unit-reflection-dispatch.test.mjs`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「缺四列仍生成 brief」或「首派被误拒」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：缺少上一批问答四列、真取舍分诊、复盘或派发预算时 dispatch 仍退出 0 并生成 brief，或合法首次单元被误拒（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：九个坏变体退出 1 且不生成 brief，①、⑩、⑪生成 brief，独立读者能复述上一批问答、分诊与复盘，并指出首派与无提问的依据。
- **证据**：`quality/tests/p8/dispatch.good.output`、`dispatch.missing-column.output`、`dispatch.wrong-batch.output`、`dispatch.untriaged.output`、`dispatch.missing-budget.output`、`dispatch.missing-unit-reflection.output`、`dispatch.bad-context-consumption.output`、`dispatch.first-unit.output`、`dispatch.no-questions.output`、`dispatch.hidden-missing.output`、`quality/tests/p8/dispatch-readback.md`。
- **覆盖上限**：只证 dispatch 与 Talk 提问前的 consumer；不证用户真实答复的生产，不证四支技能的全部派发面，也不证「无提问」判断本身一定对，只证四类分诊依据可读。
- **停止 / 恢复**：有前序却缺问答停 T023 该条、回问答 producer；首派声明读不到停派发、回 `steps.json` owner；无提问无分诊依据停该批、回 Talk owner；dispatch 仍放行坏变体停实现、回原写主修。修复后只重跑受影响输入。
- **完成**：前置（不作完成条件）：本卡 RED／GREEN 有真实命令、cwd、exit 与原输出。完成条件（只写效果）：有前序时 dispatch 在缺四列／错批／未分诊／缺复盘／缺 `unit_reflection`／`context_consumption` 不合法／缺预算时退出 1 且不生成 brief；首次单元与无提问按事实放行，brief 写明依据；隐瞒前序缺件仍被拒；好变体 brief 能被执行者读出上一批问答、分诊、复盘、上一单元复盘与六列消费记录；独立派发读者能复述；未观察项具名 `incomplete`。

### T024 — 让失效行成为下游改卡与改计划的必读输入

为什么做：失效行六标签只在方法里定义，真实日志 0 条实例；变更后下游仍能按旧卡干活，对应包15-行6。
交付什么：每条 supersede 有六标签（含时间）失效行；现有 `check-decision-log-chain.mjs` 对失效缺口只报告退 0，T024 必须先给它加非零出口（缺标签、依据不可读、接手人不存在时 exit 1）；未加前本行只有生产端，不判接通。
不做什么：不改失效语义与步骤重做判定，不新建第二份失效台账，不替变更作者决定改哪张卡。
前置：make-decision 的 supersede 段；`tools/cli/check-decision-log-chain.mjs`；build-plan 第 1 步；当前任务真实变更。
怎么做：先补 producer 的六标签要求；再改 `check-decision-log-chain.mjs` 的退出码，缺标签/依据不可读/接手人不存在时非零；再扩必填与可读性；最后在第 1 步加「读 active 失效行并留改卡证据」。当前实测该检查器对坏变体仍 exit 0，改退出码前不算接通。
怎么验收：按验收 3 跑好变体与四个坏变体。
证据：`quality/tests/p8/invalidation.*.output`、受影响首卡新旧字节、`invalidation-readback.md`。
下游（含何时停）：build-plan 作者与受影响 Phase 作者拿失效行与改卡；缺标签停变更，未改卡停第 1 步。

**校验器用，人可跳过**

- **任务编号**：T024
- **来源 / FR / AC**：R-006；包15-行6；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：当前 `workflows/make-decision/SKILL.md` 的 supersede 段；`tools/cli/check-decision-log-chain.mjs`；`workflows/build-plan/SKILL.md` 第 1 步；当前任务真实变更日志与受影响首卡。
- **文件 / 符号**：`workflows/make-decision/SKILL.md` 的失效行写法；`tools/cli/check-decision-log-chain.mjs`；`workflows/build-plan/SKILL.md#step-read-current-materials`；`tools/cli/check-stage-steps.mjs` 第 1 步；`tests/contract/p8-invalidation-consumer.test.mjs`（本卡建）。
  符号：`check-decision-log-chain`、`失效步骤`、`接手人`、`新依据`。
- **动作**：先让 producer 写全六标签（标注人、时间、理由、新依据、受影响位置、接手人）与修改权；再让检查器校验标签、依据可读、接手人存在；最后让第 1 步留「读了哪条、改了哪张卡」的证据并在未改时非零。
- **输出 / 失败**：好变体检查器 0、第 1 步改卡；坏变体非零或停在受影响包，消息点名缺的标签、依据、接手人或未改卡；不改失效范围求绿。
- **边界 / 禁止改动**：失效语义、步骤重做判定、历史日志字节、其它 Phase 卡；它们归原 owner。
- **依赖**：P1（日志与包条目）、P6（阶段目标与收口）。P1 的日志结构变动时先重读当前字节。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实日志与真实首卡，无 UI。
- **场景 / 夹具或服务**：真实变更日志；坏变体复制到 `quality/tests/p8/fixtures/invalidation/`，逐次只改一处；同进程清理。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-invalidation-consumer.test.mjs -t "invalidation consumer"`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「缺标签仍通过」或「首卡未改仍继续」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：失效行缺六标签（含时间）、新依据不可读或受影响首卡未改时 build-plan 第 1 步仍退出 0（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：四个坏变体在对应入口拒绝，好变体改卡并留证据，拒绝「只有失效行没有改卡」。
- **证据**：`quality/tests/p8/invalidation.good.output`、`invalidation.missing-label.output`、`invalidation.unreadable-basis.output`、`invalidation.missing-owner.output`、`invalidation.first-card-unchanged.output`、`quality/tests/p8/invalidation-readback.md`。
- **覆盖上限**：只证一次真实变更与受影响首卡；不证所有历史失效行，不证未发生的变更。
- **停止 / 恢复**：缺标签停变更、回 make-decision 写主；首卡未改停第 1 步、回首卡作者；检查器仍放行停实现、回原写主。修复后只重跑受影响日志与卡。
- **完成**：前置（不作完成条件）：本卡 RED／GREEN 有真实命令、cwd、exit 与原输出。完成条件（只写效果）：失效行六标签（含时间）齐且依据可读；第 1 步读到 active 行并把受影响首卡改到新依据；独立读者能复述谁依据什么改了什么；未观察项具名 `incomplete`。

### T025 — 让机器派发计数与三角色三次派发进入阶段收口

为什么做：阶段卡自记「本任务未建机器派发计数」，审查 14 份是设计稿审查；对应包15-行8 与「Phase 三角色三次派发」。
交付什么：T025 在既有 `dispatch.mjs` 派发入口写执行时回执：加可选 `--role` 与 `--target-commit`，带 role 时同一次调用在 brief 同目录写 `dispatch-receipt.json`，字段 `role`（dev／review／test）、`target_commit`、`dispatch_id`、`observed_at`、`brief_ref`；不带 role 时保留现有 brief 生成行为。`check-stage-steps.mjs` 的阶段收口读三份回执，校验角色集合、`target_commit` 与角色匹配（review／test 对实现提交，dev 对开工基线提交）、`dispatch_id`／`observed_at` 可读，并与 session ledger 的 `subagent_dispatches` 总数交叉核对；缺回执、同角色顶替、角色与 commit 不匹配、缺测试回执或补录回执时拒绝，不写通过。回执随派发件落，不建中央账本。
不做什么：不重派正常审查，不改审查分级与失败口径，不新建第二套计数账本，不把 session ledger 写进任务事实，不以另立 Task 代替本任务交付。
前置：现有 `dispatch.mjs` 派发入口；`workflows/build-code/SKILL.md#phase-三角色与七步顺序`；`tools/cli/check-stage-steps.mjs` 的阶段判定；现有 session ledger；`tests/acceptance/card-09-session-ledger.mjs` 只在可读时作交叉核对。
怎么做：先在 `dispatch.mjs` 加可选 `--role` 与 `--target-commit`；带 role 时每角色一次调用并同目录写 `dispatch-receipt.json`，不带 role 时保留现有 brief 生成行为；再在 `check-stage-steps.mjs` 的阶段收口读三份回执并校验角色集合、commit、`dispatch_id`、`observed_at`；最后用 ledger 总数作交叉核对，不回写任务事实。校验顺序是先读回执再判收口，缺件不留空收口。
怎么验收：按验收 4 跑一个好变体与五个坏变体，判阶段收口是否读回三份执行时回执并在错角色、错 commit、缺测试、补录或数字不符时拒绝。
证据：`quality/tests/p8/phase.*.output`、三份 `dispatch-receipt.json`、阶段卡、session ledger JSON、`phase-dispatch-readback.md`。
下游（含何时停）：阶段收口与交接读者拿三份回执；缺角色停收口，审查对象错停该 Phase，补录回执按未取得处理。

**校验器用，人可跳过**

- **任务编号**：T025
- **来源 / FR / AC**：R-006；包15-行8、包15-行12；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：当前 `skills/decision-maker/scripts/dispatch.mjs` 与 `tools/cli/check-stage-steps.mjs` 当前字节；当前任务真实 session ledger 与三份派发 brief；`workflows/build-code/SKILL.md#phase-三角色与七步顺序`；`tests/acceptance/card-09-session-ledger.mjs` 只在可读时作交叉核对。
- **文件 / 符号**：`skills/decision-maker/scripts/dispatch.mjs` 的派发入口与 brief 写入；`tools/cli/check-stage-steps.mjs` 的阶段判定；`tools/cli/stage-runtime.mjs` 的 pre-dispatch 调用；`skills/phase-maker/SKILL.md` 的「本卡实际派发」；`tests/acceptance/card-09-session-ledger.mjs` 的 `subagent_dispatches`；`tests/contract/p8-phase-dispatch.test.mjs`（本卡建）。
  符号：`role`、`target_commit`、`dispatch_id`、`observed_at`、`brief_ref`、`dispatch-receipt.json`、`subagent_dispatches`。
- **动作**：先在 `dispatch.mjs` 加可选 `--role` 与 `--target-commit`；带 role 时每角色一次调用并同目录写 `dispatch-receipt.json`，不带 role 时保留现有 brief 生成行为；再在 `check-stage-steps.mjs` 的阶段收口读三份回执，校验角色集合 {dev, review, test}、`target_commit` 与角色匹配（review／test 对实现提交，dev 对开工基线提交）、`dispatch_id` 与 `observed_at` 可读；最后用 ledger 总数作交叉核对，不回写任务事实。不建中央账本，不手写数字补。
- **输出 / 失败**：三份回执齐且角色、commit、`dispatch_id`、`observed_at` 对得上时收口 0；缺回执、同角色顶替、角色与 commit 不匹配、缺测试回执、补录回执或卡上手写数字与 ledger 不符时拒绝并点名；回执字段读不到时记 `incomplete` 与提供者，不写成通过。
- **边界 / 禁止改动**：审查分级、失败口径、历史 facts、P7 的退出码、其它 Phase 的派发合同；它们归原 owner。session ledger 只读，不写任务事实；回执随派发件落，不新增中央账本。
- **依赖**：P2（派发入口）、P4（三角色与轮次）、P5（复盘）。P5 复盘未发生时，首派按 T023 的首次单元语义放行；有前序单元时 `reflection` 仍必需，不挡三角色的三次派发回执。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实 CLI、session 日志、三份回执与 Phase 卡，无 UI。
- **场景 / 夹具或服务**：真实 Phase 派发记录与三份回执；坏变体复制到 `quality/tests/p8/fixtures/phase/`，逐次只改一处；session 日志用真实文件，缺失记 `unavailable` 与提供者。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-phase-dispatch.test.mjs -t "phase dispatch receipt"`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「卡上手写数字与 ledger 总数不符仍通过」或「三次同角色仍通过」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：卡上手写数字与 ledger 总数不符、三次都由 dev 角色发起、审查对象是设计稿或错 commit、缺测试回执、或回执 `observed_at` 晚于派发时，阶段收口仍退出 0（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：五个坏变体各自拒绝，好变体三份回执角色齐、commit 对、`dispatch_id` 与 `observed_at` 可读时收口 0，独立读者能复述三次派发各做了什么。
- **证据**：`quality/tests/p8/phase.good.output`、`phase.same-role.output`、`phase.wrong-commit.output`、`phase.missing-test.output`、`phase.backfilled-receipt.output`、`phase.count-mismatch.output`、`quality/tests/p8/phase-dispatch-readback.md`、三份 `dispatch-receipt.json`、阶段卡与 session ledger JSON。
- **覆盖上限**：只证一个 Phase 的三次派发与三份回执；不证所有 Phase，不证真实 provider 质量，不证回执之外的人工判断。
- **停止 / 恢复**：缺回执停收口、回主会话补派发；同角色顶替或错 commit 停该 Phase、回主会话重派；回执补录或时点不读停该条、回该次派发 owner；计数不可读停该条、记 `unavailable` 与提供者。修复后只重跑受影响 Phase。
- **完成**：前置（不作完成条件）：本卡 RED／GREEN 有真实命令、cwd、exit、三份回执、session ledger 与原输出。完成条件（只写效果）：三份 `dispatch-receipt.json` 由同一 dispatch 入口的三次真实派发写出；阶段收口读回 `role`、`target_commit`、`dispatch_id`、`observed_at` 并在同角色顶替、角色与 commit 不匹配、缺测试、补录或数字不符时拒绝；好变体收口 0；独立阶段读者能复述三次派发与审查对象；未观察项具名 `incomplete`。

### T026 — 让外置写入清单在 T026 被生产，并让收口证据被读回

为什么做：终末证据有声明无原始件，整链四类事实没有一份按新写法产出的交接，外置写入授权目录空，真实使用者三条 `incomplete`；行7 的清单此前只有消费者、没有 producer，P7/P9/P10 都推给 P8，所以 T026 必须同时是清单的生产者与消费者；对应包15-行7、行4、行9 至 11、行13 至 15。
交付什么：T026 先产外置写入目录 `quality/evidence/closeout/external-writes/`（每次外置写入用 `safe-write.appendRecord` 新建一条 JSON：路径、原写者、动作、Phase、出处、授权 ref；空写 `none.json` 且 `external_writes: []`）；再读回它；收口缺终末证据原件、四类事实 envelope、外置写入清单、真实使用者动作 ref、成本读数或风险字段时拒绝；占位符与补录件按未取得处理；抽掉任一件整链保持未完成；坏变体在受控副本跑真实 `task-close`，不写真实 close。
不做什么：不替 P9 产成本／复盘／证据，不替 P10 产合同字段与历史结账，不改四类事实的定义，不新建第二份交接。
前置：`runtime/task/delivery-claims.mjs`、`tools/cli/check-delivery-claims.mjs`、P8 产的外置写入清单、P9 产的 handoff envelope（`quality/evidence/handoff/<stage>-handoff-envelope.json`，含四类 ref、真实使用者 ref、成本读数、风险字段）、只读 P9 的 `skills/stage-handoff/SKILL.md`、`workflows/build-code/SKILL.md#最后-phase终末承接`、当前任务真实收口材料。
怎么做：先建清单 producer：每次外置写入用 `runtime/interface/safe-write.mjs` 的 `appendRecord` 在 `external-writes/` 新建一条 JSON，授权来源写 `git-authorize` 记录或用户授权 ref；空写 `none.json`；再在 claims 加必读字段；再让 claims 读 P9 产的 handoff envelope（不读自由文本）并对缺件、占位、通知式动作、补录件拒绝；最后在受控副本的真实 `task-close` 入口加拒绝与抽件负控。
怎么验收：按验收 5 跑好变体与九个坏变体，含受控副本的真实 `task-close` 拒绝路径。
证据：`quality/tests/p8/closeout.*.output`、终末证据、四类事实、外置写入清单、`closeout-readback.md`。
下游（含何时停）：下一阶段读者与整任务末验者拿四类事实与收口结论；P9／P10 未生产时消费侧可判、生产侧记 `incomplete`，不挡本卡；缺终末证据停收口，缺真实使用者记 `incomplete`。

**校验器用，人可跳过**

- **任务编号**：T026
- **来源 / FR / AC**：R-006；包15-行7、包15-行9、包15-行10、包15-行11、包15-行13、包15-行14、包15-行4；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：当前 `runtime/task/delivery-claims.mjs`、`tools/cli/check-delivery-claims.mjs`、只读 P9 的 `skills/stage-handoff/SKILL.md`、`workflows/build-code/SKILL.md#最后-phase终末承接`；P9 的成本／复盘／证据（未生产时记 `incomplete`）；P10 的风险字段（未生产时记 `incomplete`）；当前任务真实收口材料。
- **文件 / 符号**：`runtime/task/delivery-claims.mjs`；`tools/cli/check-delivery-claims.mjs`；`tools/cli/task-close.mjs`（受控副本的拒绝路径）；`quality/evidence/closeout/external-writes/`（T026 产，`appendRecord` 逐条 JSON）；`runtime/interface/safe-write.mjs` 的 `appendRecord`；`quality/evidence/handoff/<stage>-handoff-envelope.json`（P9 产，P8 只读）；只读 P9 的 `skills/stage-handoff/SKILL.md#交接必须写明什么`；`workflows/build-code/SKILL.md#最后-phase终末承接` 只读 P6/P7 链，P8 不改该节；`tests/contract/p8-closeout-consumers.test.mjs`（本卡建）。
  符号：`appendRecord`、`final_evidence`、`four_facts`、`external_writes`、`real_user_action`、`cost_readings`、`risk_acceptance`。
- **动作**：先在 claims 加六个必读字段与「缺就拒绝」；再让 claims 读 P9 产的 handoff 正文并对缺件、占位、通知式动作、补录件拒绝；最后在受控副本的真实 `task-close` 入口加拒绝路径与抽件负控。
- **输出 / 失败**：T026 产出的目录必须每条 JSON 逐路径有授权 ref；目录不存在、无任何 record、`none.json` 与其它 record 并存、漏路径或无授权 → 范围 `unknown`，不收口；好变体收口 0、交接四类分明、清单逐路径对得上、真实使用者可复述；坏变体拒绝或整链未完成，消息点名缺的终末证据、成本、风险字段、占位符、补录件、哪类事实、哪条外置写入或真实使用者动作；真实 close 坏变体非零且不写 close 记录。
- **边界 / 禁止改动**：P9 的成本／复盘／证据生产与 `skills/stage-handoff/SKILL.md` 正文、P10 的字段与历史台账、四类事实定义、历史交接；它们归原 owner。P8 只改 `delivery-claims` 的 consumer。
- **依赖**：P5（复盘）、P6（末验与 final-report）。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实收口材料与真实命令，无 UI。
- **场景 / 夹具或服务**：真实收口材料；坏变体复制到 `quality/tests/p8/fixtures/closeout/`，逐次只改一处；抽件只屏蔽观察输入，不删文件、不向真实目录造坏材料。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-closeout-consumers.test.mjs -t "closeout consumers"`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「只有声明仍收口」或「抽件后整链仍通过」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：终末证据只有声明、四类事实揉成一句、外置写入目录无 record、真实使用者写「已通知」、缺成本/风险字段、占位符或补录件时收口仍退出 0（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：九个坏变体在 claims 或受控 `task-close` 拒绝、或整链未完成，好变体收口且四类可读，拒绝补录件与替身。
- **证据**：`quality/tests/p8/closeout.good.output`、`closeout.declaration-only.output`、`closeout.four-facts-merged.output`、`closeout.empty-external-writes.output`、`closeout.notification-only.output`、`closeout.chain-still-pass.output`、`closeout.missing-cost.output`、`closeout.missing-risk.output`、`closeout.placeholder.output`、`closeout.backfilled.output`、`quality/tests/p8/closeout-readback.md`、终末证据原件、成本读数、风险字段、四类事实交接、外置写入清单与真实使用者动作原件。
- **覆盖上限**：只证一次收口与一次抽件；不证 P9／P10 的生产，不证整任务所有 AC。
- **停止 / 恢复**：终末证据缺失停收口、回 build-code 最后 Phase；四类缺一类停交接、回交接作者；外置目录无 record 范围 `unknown`、回主会话补回执；真实使用者未发生记 `incomplete` 与恢复条件；抽件仍通过停末验、回读取器。修复后只重跑受影响收口。
- **完成**：前置（不作完成条件）：本卡 RED／GREEN 有真实命令、cwd、exit 与原输出。完成条件（只写效果）：`external-writes/` 由 T026 的 producer 真实产生（不是手写），空写 `none.json` 且 `external_writes: []`；收口在缺终末证据／成本／风险字段／四类／清单／真实使用者／占位符／补录件时拒绝，受控 `task-close` 坏变体非零且不写 close 记录；好变体交接四类分明、清单逐路径对得上；独立关闭读者能复述真实使用者动作；未观察项具名 `incomplete`。

### T027 — 让方法节、四技能流程与派发预算进入派发与验收

为什么做：自动作业／对外传输方法节文本在，读者读回弱；设计时质量、四技能流程与派发预算文本在，`grep` 事后判；对应包15-行12 与「方法节」机制。
交付什么：Phase 卡缺派发预算或六件不齐时 `check-phase-acceptance.mjs` 非零；brief 缺方法节指针或七步时派发拒绝；review 答不出接收侧时审查无效。
不做什么：不重写方法节正文，不新增第二套审查问法，不替 P7/T019 写 `check-phase-acceptance.mjs`，不改四技能内部步骤。
前置：P7/T019 的读取器；`skills/backend-testing/SKILL.md` 的方法节；四技能七步；Phase 模板的派发预算节。
怎么做：先在 Phase 卡与 brief 加方法节指针、七步、预算的必读；再让它（只读）读六件与预算；文件由 P7/T019 交付；最后在 review brief 加三问。
怎么验收：按验收 6 跑好变体与四个坏变体。
证据：`quality/tests/p8/method.*.output`、Phase 卡、brief、review 回执、`method-readback.md`。
下游（含何时停）：Phase 作者、审查者与测试者拿方法节与预算；读取器未交付记 `incomplete`，不另造。

**校验器用，人可跳过**

- **任务编号**：T027
- **来源 / FR / AC**：R-006；包15-行12、包15-行4；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：P7/T019 的 `tools/cli/check-phase-acceptance.mjs` 设计；
  `skills/backend-testing/SKILL.md` 的「自动作业与对外传输」；
  `workflows/build-code/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/simplicity-guard/SKILL.md`；
  `skills/spec-plan/templates/phase-template.md#派发预算`；
  `skills/phase-maker/SKILL.md`；
  当前真实 Phase 卡与 brief。
- **文件 / 符号**：`skills/backend-testing/SKILL.md`；
  `workflows/build-code/SKILL.md`（只读 P6/P7 链）；
  `skills/run-phase/SKILL.md`；
  `skills/simplicity-guard/SKILL.md`；
  `skills/spec-plan/templates/phase-template.md`；
  `skills/phase-maker/SKILL.md`；
  `skills/decision-maker/scripts/dispatch.mjs` 的 `method_refs`／`dispatch_budget`；
  `tests/contract/p8-method-readback.test.mjs`（本卡建）。
  符号不适用 — 理由：写集全是 Markdown 方法/模板与既有读取器的调用说明，不新增可执行符号；`method_refs`、`dispatch_budget` 是既有上下文字段名。
- **动作**：先在 Phase 卡与 brief 加方法节、七步、预算的必读；再让它（只读）读六件与预算，文件由 P7/T019 交付；最后在 review brief 加「证到哪段／拒了什么／接收侧有没有收到」三问。
- **输出 / 失败**：好变体读取器 0、brief 有方法节与预算、review 三问有答；坏变体非零或派发拒绝，消息点名缺的预算、方法节、接收侧或六件中的哪一件。
- **边界 / 禁止改动**：方法节正文、四技能内部步骤、P6 读取器判据、审查分级；它们归原 owner。
- **依赖**：P3（审查材料）、P4（角色与轮次）、P6、P7（读取器）。读取器未交付时本卡该条 `incomplete`。
- **测试层级 / 技能**：feature／contract；`backend-testing`；真实卡、brief 与 review 回执，无 UI。
- **场景 / 夹具或服务**：真实 Phase 卡与 brief；坏变体复制到 `quality/tests/p8/fixtures/method/`，逐次只改一处；同进程清理。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs -t "method and budget readback"`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「缺预算仍派发」或「六件不齐仍通过」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：Phase 卡缺派发预算、brief 缺方法节或验收六件不齐时 check-phase-acceptance 仍退出 0（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：四个坏变体非零或派发拒绝，好变体读取器 0、brief 与方法节可读，拒绝只有节标题没有内容。
- **证据**：`quality/tests/p8/method.good.output`、`method.no-budget.output`、`method.no-method-ref.output`、`method.review-weak.output`、`method.six-parts-missing.output`、`quality/tests/p8/method-readback.md`、Phase 卡当前字节与 brief。
- **覆盖上限**：只证一次 Phase 卡与一次 brief；不证所有 Phase，不证方法节语义质量。
- **停止 / 恢复**：读取器未交付停该条、记 `incomplete` 与 P6 owner；卡缺预算停派发、回计划作者；review 答不出接收侧停审查、回审查者。修复后只重跑受影响卡与 brief。
- **完成**：前置（不作完成条件）：本卡 RED／GREEN 有真实命令、cwd、exit 与原输出。完成条件（只写效果）：Phase 卡六件与预算可读；brief 有方法节与七步；review 三问有答；独立读者能复述六件与三问；未观察项具名 `incomplete`。

### T028 — 让当前任务按新标准重写并做端到端穿行

为什么做：当前任务四份设计件在，但没有按 P8 的新标准登记 P8、AC 与索引；十五处 consumer 没有一次端到端穿行；对应「当前任务按新标准重写」与包15-行15 的当前任务一半。
交付什么：当前任务三份设计件重写并互相一致，并提供 P8 行内容给索引作者；AC-ENFORCE-001、FR-ENFORCE-001、写入集、依赖、消费者与索引行一致；端到端穿行与负控可复读。
不做什么：不补历史旧账，不改 P7／P9／P10 的生产，不新建第二份进度，不把受控夹具冒真实下游。
前置：T022 至 T027 的 consumer 已落地；P7/T019 读取器已交付；当前任务四份设计件当前字节。
怎么做：先重写 `decision-log.md` 的 P8 承接段；再重写 `spec.md` 的 Appendix A／B 登记；再重写本卡；把 P8 行内容交给索引作者，不写 `phases/index.md`；最后跑全部门禁与端到端。
怎么验收：按验收 7 跑全部门禁、端到端穿行、声明-only 负控与独立读者复读。
证据：`quality/tests/p8/e2e-*.output`、四份设计件 diff、`e2e-readback.md`。
下游（含何时停）：P9／P10 与整任务末验者拿重写后的四份材料；P8 行或 AC 未登记停收口，门禁绿但负控不拒绝停 consumer。

**校验器用，人可跳过**

- **任务编号**：T028
- **来源 / FR / AC**：R-006；包15-行4、包15-行15；FR-ENFORCE-001；AC-ENFORCE-001；R-068。
- **输入**：T022 至 T027 的 consumer 与当前字节；`specs/delivery-quality-review-20261127/decision-log.md`、`spec.md`、`phases/P8-execution-enforce.md`、`phases/index.md` 当前字节；P7/T019 读取器；真实命令环境。
- **文件 / 符号**：`specs/delivery-quality-review-20261127/decision-log.md` 的 P8 承接段；`spec.md` 的 Appendix A／B；本卡自身（写卡产物，不进写集与跨 Phase 写序）；`quality/tests/p8/e2e-*`（执行时证据）。`phases/index.md` 由索引作者维护，本卡只提供 P8 行内容，不写 index。符号不适用 — 理由：只重写当前任务四份设计件与 AC-ENFORCE-001 登记，不改运行代码。
- **动作**：先重写日志承接段，再重写 spec 登记，再重写本卡；把 P8 行内容交给索引作者；四份材料语义对齐后用 `git diff --name-only` 对账写入集，跑 `run-checks --stage=build-code`、`check-phase-acceptance` 与七个 `p8-*.test.mjs`；最后做端到端穿行与声明-only 负控。
- **输出 / 失败**：四份材料互相一致、门禁 0、端到端能指出 producer／consumer／拒绝／恢复；负控声明-only 件被拒绝；不一致或门禁绿但负控不拒绝时非零并点名。
- **边界 / 禁止改动**：P7／P9／P10 的生产文件、历史任务产物、旧交接、`facts.jsonl` 历史行；它们归原 owner。
- **依赖**：P6、T022、T023、T024、T025、T026、T027。P6 读取器未交付时本卡该条 `incomplete`，不另造读取器。
- **测试层级 / 技能**：feature／contract＋人读；`backend-testing`；真实命令与真实材料，无 UI。
- **场景 / 夹具或服务**：当前任务真实四份设计件；受控声明-only 件放 `quality/tests/p8/fixtures/e2e/`；真实下游未发生时只判材料与门禁，业务效果 `incomplete`。
- **RED/GREEN 门禁命令**：`node tools/cli/run-checks.mjs --material-root "$PWD/specs/delivery-quality-review-20261127" --stage=build-code` 与 `node tools/cli/check-phase-acceptance.mjs --phase=phases/P8-execution-enforce.md`。
- **预期退出码**：RED nonzero; GREEN 0。RED 由「四份材料不一致」或「负控仍通过」的具名断言产生。
- **RED 目标失败**：ORACLE-P8-CONSUMER-INPUT 断言：当前任务四份设计件缺 P8 行、AC-ENFORCE-001 未登记或端到端负控仍通过时 run-checks 仍退出 0（改前该断言失败）。
- **GREEN 判定器**：ORACLE-P8-CONSUMER-INPUT；改后同一断言：四份材料一致、全部门禁 0、端到端能指出四处节点、声明-only 件被拒绝，拒绝「门禁绿但负控不拒绝」。
- **证据**：`quality/tests/p8/e2e-run-checks.output`、`e2e-phase-acceptance.output`、`e2e-consumer-trace.md`、`e2e-negative-control.output`、`e2e-readback.md`、`git diff --name-only` 原件、四份设计件真实 diff。
- **覆盖上限**：只证当前任务四份材料与 P8 十五处；不证整任务全部 AC，不证真实下游业务效果。
- **停止 / 恢复**：P8 行或 AC 未登记停收口、回 spec／index 作者；门禁绿但负控不拒绝停 consumer、回原写主；端到端断链停该链、回 producer 或 consumer；真实下游未发生记 `incomplete` 与恢复条件。修复后只重跑受影响材料与门禁。
- **完成**：前置（不作完成条件）：全部门禁有真实 argv、cwd、exit 与原输出。完成条件（只写效果）：四份设计件语义一致；`git diff --name-only` 与机器字段写入集对账，额外触达单列；十五处 consumer 表可读；端到端穿行与声明-only 负控都能被独立读者复述；P8 行与 AC 已登记；至少一条真实 producer 链（清单/首卡/失效行/交接之一）跑通，否则整卡记 `incomplete`。`AC-ENFORCE-001：incomplete — 设计期未执行；判定者=独立末验读者；观察协议=按验收 7 复读；证据落点=quality/tests/p8/e2e-readback.md；恢复条件=实现后重跑同一协议；未观察项具名 incomplete。`
- **AC-ENFORCE-001**：incomplete — 设计期未执行；判定者=独立末验读者；观察协议=按验收 7 复读；证据落点=quality/tests/p8/e2e-readback.md；恢复条件=实现后重跑同一协议；未观察项具名 incomplete。

## 派发预算

本节只描述写卡阶段的派发预算；执行阶段按内核 R2 的三角色另外计，不混入本节。

- **各次派发做什么**：第一次派研究／设计执行者，读包十五、P6 卡、四个既有入口与十五处旧失败原件，给出十五处 consumer 与拒绝的候选、写集与风险；第二次同一执行者落卡并自检六件与机器字段；第三次派独立审查者，做冷读与对抗，只读卡与原件，不改卡。
- **哪一段与谁并行**：P8 的写卡可与 P7 的门禁语义设计并行，但 `tools/cli/check-stage-steps.mjs` **与 P1、P4、P7 串行共享写面**：P1/T002–T003 → P4/T007 → P7/T016 → P7/T021 → P8/T022、T024、T025，本卡在 P7/T021 之后写。P8 与 P9／P10 的生产设计串行，因为 P8 的 consumer 要读 P9／P10 的产物定义，P9／P10 也要读 P8 的 consumer。
  共享文件写序一律按 Phase 号升序，本卡不自定：`check-stage-steps.mjs` P1→P4→P7→P8（P8 在 P7/T021 后）；`stage-runtime.mjs` P7→P8→P9；`package-context.md` P2→P8→P10；`dispatch.mjs` P2→P3→P4→P8；`make-decision/SKILL.md`、`build-plan/SKILL.md` 与 `build-plan/steps.json` P1→P3→P4→P5→P8；`phase-template.md` P6→P8；`delivery-claims` 两个文件 P7→P8（P7 先写、P8 后写）；`build-code/SKILL.md` P3→P7，P8 只读；`stage-content-contracts.mjs` P7 写、P8 只读；`spec.md` P6→P8→P10；`decision-log.md` P1→P6→P8；`phases/index.md` 索引作者写，P8 不写。
- **超过预算写理由**：本卡不需要超过三次写卡派发。若审查发现十五处中有 consumer 找不到真实入口，最多加一次定向研究派发，理由、代价与批准人写在当次 brief；不加全仓次数或轮次上限。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制写，本卡只要求一次独立审查；改完不交审查者再看，finding 回原写主修，受影响方只复验受影响面。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的「回读契约」单列，不计入本节次数；本卡的回读是 T028 的端到端穿行与独立读者复读，单列在验收 7。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`；验收判据见 `spec.md#Appendix A — 验收判据（唯一权威）`，P8 用 AC-ENFORCE-001。
- **写入集**（推荐，不校验；25 项，与索引 P8 行逐条同源）：`workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；`workflows/build-plan/steps.json`；`tools/cli/check-stage-steps.mjs`；`tools/cli/check-decision-log-chain.mjs`；`tools/cli/stage-runtime.mjs`；`runtime/task/delivery-claims.mjs`；`tools/cli/check-delivery-claims.mjs`；`skills/decision-maker/scripts/dispatch.mjs`；`skills/decision-maker/templates/package-context.md`；`skills/talk-with-zhipeng/SKILL.md`；`skills/phase-maker/SKILL.md`；`skills/run-phase/SKILL.md`；`skills/backend-testing/SKILL.md`；`skills/simplicity-guard/SKILL.md`；`skills/spec-plan/templates/phase-template.md`；`tests/contract/p8-consumer-enforcement.test.mjs`；`tests/contract/p8-dispatch-inputs.test.mjs`；`tests/contract/p8-unit-reflection-dispatch.test.mjs`；`tests/contract/p8-invalidation-consumer.test.mjs`；`tests/contract/p8-phase-dispatch.test.mjs`；`tests/contract/p8-closeout-consumers.test.mjs`；`tests/contract/p8-method-readback.test.mjs`；`specs/delivery-quality-review-20261127/decision-log.md`；`specs/delivery-quality-review-20261127/spec.md`。`phases/index.md` 不写，本卡自身不进写集。
- **依赖**：P7。
- **消费者**：P6/T014 末验。
- **gate_cmd**：`node --test tests/contract/p8-consumer-enforcement.test.mjs`；
  完整 Phase 级另跑 `node --test tests/contract/p8-dispatch-inputs.test.mjs`、`p8-invalidation-consumer.test.mjs`、`p8-phase-dispatch.test.mjs`、`p8-closeout-consumers.test.mjs`、`p8-method-readback.test.mjs` 与 `node tools/cli/check-phase-acceptance.mjs --phase=phases/P8-execution-enforce.md`。
- **oracle**：ORACLE-P8-CONSUMER-INPUT。
- **evidence_path**：`planned:quality/evidence/p8/consumer-enforcement/readback.md`（生成者=p8 独立读者；生成时点=T022–T028 的负控与独立复读后；未生成时保持 planned，不冒充已生成）。
- **STOP**：前序 P6 读取器未交付、消费侧生产未发生、真实下游未出现时，对应条记 `incomplete` 并写 owner，不造假件；consumer 仍放行坏变体时停该 consumer、回原写主修；P9／P10 生产未完成时只停其消费侧，不挡 P8 其它 consumer；清单、首卡、终末证据、外置写入清单或真实使用者动作缺失时停对应收口路径，不静默回退。
- **覆盖 AC**：AC-ENFORCE-001（spec Appendix A 已登记；FR-ENFORCE-001 在 Appendix B 已登记）。包十五承接行：包15-行4、行5、行6、行7、行8、行12 承接；行8 含阶段卡读回、阶段收口与三次派发回执。其余读法：行9、行10、行11 生产归 P9，P8 只写拒绝；行13、行14、行15 生产/字段/历史归 P10，P8 只写拒绝或重写当前任务。
- **Done**：前置（不作完成条件）：七个 `p8-*.test.mjs`、`check-phase-acceptance.mjs`、`run-checks.mjs` 有真实 argv、cwd、exit 与原输出；索引 P8 行、spec AC 登记、当前任务四份设计件可读。
  完成条件（只写效果）：十五处机制各有一个具名 consumer；consumer 在缺件、错件或只有声明时拒绝，拒绝信号是下一步开不了工；七条验收的负控都被独立读者判过；当前任务四份设计件按新标准重写且互相一致；P9／P10 的消费侧能读、生产侧未完成项有 `incomplete` 与 owner；整任务末验者能按验收 7 复读端到端与负控，不把命令退出 0 或文件存在当机制已接上。
