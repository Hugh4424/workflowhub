# Phase P29 — 让需求发现闸真读八动作、分母身份、逐条确认与 17 行报告

读者：本 Phase 的执行者（run-phase）、独立审查与测试、下一位接手 `tools/cli/check-stage-steps.mjs` 的包作者。
本卡只写本 Phase 的实现增量；全局目标在 `spec.md`。**编号说明**：本卡内「包 9」指 20 包里的设计包（＝Phase P29），「P29」指交付 Phase；映射公式是**设计包 n = Phase P(n+20)**；P1 已被 G1/skill-prune 占用；Phase P24／P25 是同一批在途设计（P24 尚未落盘），本卡在它们之后落盘。本卡不改 `phases/index.md`，也不动既有 Phase 文件。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：步出口包装器 `requirementsGateReadbackGaps`（`tools/cli/check-stage-steps.mjs:2550`，带 `required` 挂载开关）→ 判据 `requirementsDiscoveryGateGaps`（`:2498`）；另有 `solutionResearchGateGaps`（`:2649`）是“先意图后草图”的拦截点。闸是否生效先看它有没有被声明成共用步骤并挂到当前档的步上。
- 首改路径：新增 `src/requirements-gate/domain/requirements-gate-rule.mjs` 与 `runtime/stage/requirements-gate-evidence.mjs` 后，再接 `tools/cli/check-stage-steps.mjs` 的两个函数；最后改 `workflows/make-decision/SKILL.md` 的闸节与 `skills/task-breakdown/SKILL.md` 第 0 条。理由：判定先落在纯函数，再接文件读取，最后才接方法正文；反序会让方法先承诺一个不存在的判据。
- 判错动作：先跑 T001 的坏例（删一个动作的产物，输出必须点名“闸动作 N”）；任何一条坏例在改前就绿，停下写“该判据可能已存在”，不删坏例、不把绿当通过。

**修订记录**：2026-12-13 主会话授权 amend（BC-04）。档位判据由 `requirementsDiscoveryGateGaps` 的 `intent_confirmation` 在声明步出口判（无用户选择／下一行无「原 ref」／问题缺四档即红）；`levelAuthority` 与路由默认保持不变（无选择时仍按 complex 选路，好让第 1 步闸能执行并报红）；生效边界只对新任务、旧四件都过之后、`--step/--card` 模式。原因：全局改级别分支会新增既有基线失败名、违反 AC-P29-007 只减不增；用户可见结果（没问档位→第 1 步红并点名）已由 `--step=1` 产生。原文 283/288/300/313/392 行按此改写，其余设计期描述保留为历史读数。2026-12-13 主会话再授权一处字面限定（AC-P29-002）：验收 2 的「真实包展开 13 键退 0」只指 `expandConstraintKeys` 对真实正文的展开读数，不代表整包退 0；整包按 AC-P29-006 仍红。AC-002 判词固定为「展开能力 pass、整包 pass 不成立」。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P9/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 9），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 首卡六项（写卡人自答，读卡人可回读）

| 项 | 本卡答案 |
| --- | --- |
| 目标 | 需求发现闸的八动作、分母身份、逐条确认、17 行报告与 S1–S8 结论都变成可机器读的判据；缺一件时步出口报红并点名动作号或 S 编号，而不是“四个文件齐＝闸过”。 |
| 操作 | T001 八动作产物读取与缺口；T002 分母身份、13 条约束与预算例外；T003 逐条确认、四件意图、档位四档与先意图后草图；T004 17 行、S1–S8 与四类假动作回归。四任务按序串行，后写者先读前写者当前字节。 |
| 成立条件 | 开工就绪表十一条命令有真实读数（九条开工前＋两条 T001 首笔后复读）；T001 首笔先落 `config/requirements-gate.json` 与含四个标签的最小测试骨架，落盘后再复读这两件（它们不是开工前提）；既有 262 例的 9 个基线红不增加。 |
| 成败信号 | 成功＝每个新增判据在对应坏例上退非 0 并点名，好夹具退 0；失败＝删掉一个动作的产物仍退 0、组级答复仍能推进、17 行缺一行仍绿。必须失败的坏例：一份只有 4 条需求但 N/M/K 数字自洽的交接包，在“切片数=实际条目数”上必须红。 |
| 真跑或替代边界 | 机器面只证“读文件＋解析＋返回具名缺口”；不证八动作真的由人做过、不证答复内容正确、不证用户真的答过。人做层面的覆盖上限逐条写在任务卡与验收里。 |
| 执行者与原件 | 写者：`p29-gate-author`（T001–T003 同一持笔）与 `p29-coverage-author`（T004）；测试：`p29-test-reader`；独立回读：`p29-card-reader`；审查：同源 `unit/phase-maker` 一份＋异源 bundle 一次。原件落 `quality/evidence/build-code/P29/acceptance/` 与 `quality/evidence/converge/P9/`。 |

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | 承接 R26–R28，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋四槽 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 写集三态与前后写者 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–7，排在任务卡之后 |
| 怎么验证？ | written | 测试面、基线红、全局门 |
| 回滚单元与恢复路径 | written | 生产期误伤时的退路 |
| 下一消费者拿什么继续？ | written | 交主会话、P7 与 P10 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由 P7 与收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导、原答与原始读数都在证据根，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：需求发现闸从“四个文件在不在”变成“八动作各有可读产物、分母与包不同源、13 条执行约束进分母、一条需求一个问答、四件意图先于草图、17 行逐行有承接或排除、S1–S8 有机器读结论”；缺一件时 `runStageStepsCheck` 的闸读回退非 0，并在缺口里点名动作号或 S 编号。
- **非目标**：不新增第二个判定函数或第二套进度账；判定仍由 `requirementsDiscoveryGateGaps` 一个函数出，除既有第 4 步读回外，声明步出口（复杂第 1 步、普通/小改动/规划第 2 步）也调用同一函数，不再只等拆包前；不改 `skills/wh-review/` 合同；不改 `skills/task-breakdown/` 的拆包第 1–9 条方法（只改第 0 条与闸的接口）；不重写 P10 的 solution-research 质量门（只加“先意图后草图”一个拦截）；不写 spec、不写 AC 终稿。
- **与其它 Phase 的区别**：P24 管规划第 2–5 步的展示/答复/首写门；P25 管第 6–9 步的换版与派发门；P21 管调研三张表；**P29 只管需求发现闸的内容判据**，不重做上述任一门。P10 在本 Phase 之后接同一 `check-stage-steps.mjs`，会重写 `solutionResearchGateGaps` 的内部，但必须保留本卡 T003 加的“先意图后草图”调用。
- **依据**：
  - 包定义与设计指令：`quality/evidence/breakdown/package-context-pack.md#L406-L448`（P9 节）。
  - 需求 R26–R28：`quality/evidence/requirements/consolidated-42.md#L314-L316`；意图翻译 `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md#L319-L354`。
  - 调研根因：`quality/evidence/research/2026-12-12-004-make-decision-frontend-and-solution-research.md#L201`（上游切片被当全局分母）、`#L235`（分组确认代替逐条确认）、`#L600`（四类假动作负例建议）。
  - 代码现状：`tools/cli/check-stage-steps.mjs:2498` 的 `requirementsDiscoveryGateGaps` 只查“节标题＋active 交接包＋active 分母＋coverage 文件”四件；`:3067`、`:3091` 是它仅有的两处读回；`:2649` 的 `solutionResearchGateGaps` 已有“草图展示不可读即红”，但没有“逐条确认未完成”这一条。
  - 本任务自己的材料：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md` 有 42 条意图（四件各 42 条），`quality/evidence/requirements/clean-architecture-planning-verify-20261212-coverage-check.md` 有 S1–S8 行但无 17 行表，`...-requirements-handoff.md` 正文 223 行且没有“全局分母/本包切片”账——这三件是第一条负例的真实来源。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表（R26–R28）。来源给意图翻译件的行号；意图翻译逐字取自该件，不用本卡复述代替。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R26 | 「需求发现闸的八个动作要在声明的步出口真执行；交接包必须带全局分母和本包切片；13 条执行约束也要进分母，不能当成『不是需求』就丢掉。」 | `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:319-330`；`consolidated-42.md:314` | 让“分母完整”被真算过，而不是看补了几个文件；八动作各自有产物，缺一件就点名；13 条约束在分母里有位置。 | `p29-gate-author`｜声明步出口、第 4 步拆包读回与卡模式｜拿 `decision-log.md`、`quality/evidence/requirements/`、`quality/evidence/research/`、`quality/evidence/decision-log-refs/talk/`｜看到缺口点名“闸动作 N”｜不改拆包正文 | T001、T002 |
| R27 | 「一条需求一个问答，不许用『这组都准确』覆盖四条；需求四件意图和逐条确认都要在方案草图之前完成。」（含 E2：第一步先问档位四档列全；调研→确认→拆包顺序要有步出口拦） | `…display.md:331-342`；扩写 `consolidated-42.md:156` | 一条需求一条答，组级答复不能推进；四件意图逐条认过；没问档位或四档没列全，第 1 步红；调研完成前不确认、确认完成前不拆包、逐条确认没完成前第 3 步不得认可草图。 | `p29-gate-author`｜第 1 步出口、第 2–3 步之间、第 3 步出口｜拿 `decision-log.md#级别与路线`、`talk/` 批次、`display.md`、research 原件｜看到缺一条答复/四件缺件/档位缺档/顺序颠倒即红并点名｜不改展示与确认方法 | T003 |
| R28 | 「闸要能挡住四种假动作：交 4 条卡、组级答复、空草图、自造答复。17 行报告要逐行有承接或排除，S1–S8 要能被机器读。」 | `…display.md:343-354`；`consolidated-42.md:316` | 四条假动作各有一条能红的负例；4 条卡即使 N/M/K 数字自洽也红；17 行缺一行即停并点名；S1–S8 的结论不是形容词，是可解析的行。 | `p29-coverage-author`｜第 4 步读回与独立判者复读｜拿 `…-coverage-check.md`、交接包与四类坏夹具｜看到缺 L28、S7 命中无例外、4 条卡仍绿各红｜不改 S1–S8 的语义 | T004 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

- 八动作逐项读产物 → R26（`…display.md:319-330`）。
- 分母身份与 13 条约束进分母 → R26（同上）；S5/S7 字段来自 `workflows/make-decision/SKILL.md#requirements-discovery-gate` 的「独立分母与比对键」「五个检查点与预算」。
- 一条需求一个问答、四件意图、档位四档与“先意图后草图” → R27（`…display.md:331-342`）；E2 的顺序与档位两件来自 `consolidated-42.md:156-165`。
- 17 行与 S1–S8 机器读 → R28（`…display.md:343-354`）；四类假动作负例来自 `research-004.md:600`。
- 启用日与历史任务不追溯不是新需求，是现有 `config/planning-gates.json` 过渡先例的复用（`phases/P24-planning-step-gates.md` 的「主要风险」①）。

指不到的：不设计。本卡没有为跑通工具新增 evidence kind、公共命令或第二套账本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删八动作逐项读取 → R26 的“八动作真执行”退回“四个文件齐”，受损。
- 删分母身份（producer 不同、`read_denominator: no`、`read_packet_conclusions: no`、版本一致）→ S5 无法被判，受损。
- 删 13 条约束的双向集合检查 → R26 的“约束也要进分母”可以被两份产物同时漏掉，受损。
- 删逐条确认批次与组级拒绝 → R27 退回组级确认，受损。
- 删四件意图逐条核 → R27 的“四件意图在草图之前完成”没有落点，受损。
- 删档位四档检查 → R27/E2 的“四档列全”没有落点，受损。
- 删“调研→确认→拆包”的顺序拦截 → R27 的顺序判据没有执行点，受损。
- 删 17 行与 S1–S8 机器读 → R28 退回形容词，受损。
- 删四类假动作负例 → 无法证明闸挡得住，R28 的“挡住”不可判，受损。

删不掉的都不是设计；答不出的不保留。

### 三、派发前先做内部调研

- **已有什么**：
  - `requirementsDiscoveryGateGaps` 已有“decision-log 节＋active 交接包＋active 分母＋coverage 文件”四件判据（`tools/cli/check-stage-steps.mjs:2498-2546`），且已被 `runStageStepsCheck` 的两处读回调用（`:3067`、`:3091`）。
  - `solutionResearchGateGaps` 已有八字段、版本绑定、否决词与“草图展示不可读即红”（`:2649-2727`）；“空草图”负例不需要新逻辑。
  - `task-breakdown-requirements-handoff.test.mjs` 已有一份 test-only 的 S1–S8 判定与 16 个停止夹具；它证明“判据写得出来”，但生产函数没接这份判定。
  - `levelAuthority`（`:583-593`）只把「用户选择／推荐级别」收集成 `choices`/`recommendations`；真正的多档冲突检测与“没有选择行时默认 complex”在 `runStageStepsCheck` 的 `:2893-2915`（尤其 `:2910`/`:2914`）。缺的是“没有选择行或四档不齐即未判”。
- **缺什么**：八动作逐项产物读取；分母身份；13 条约束的双向集合；逐条确认批次与四件意图；档位四档；17 行表；S1–S8 结论解析；四类假动作的产品级负例；声明步出口的调用。
- **为什么不能复用**：现有 test-only judge 是断言夹具，不是生产函数；`levelAuthority` 只解析、不判冲突；`runStageStepsCheck` 的 `else` 分支才默认 complex，所以“没问档位/四档没列全”要改那里；`requirementsDiscoveryGateGaps` 只证明文件在场，不读内容。
- **宪法对照**：F5（gate 谨慎添加）——不新增步骤，只加深既有闸；F8（简单优先）——一个纯判断文件＋一个读取器，不加脚本；F10（自动化按真实收益）——八动作与 S1–S8 是既有正本，只是把它们接到机器；F11（控制面受限）——不加第二套进度或表。P-002（机制必须有强制点）——本卡把方法正文的判据接到声明步出口与拆包前读回；P-004（不许假绿）——每条新判据都先有坏例；P-009（规则不是配额）——不设条数上限，只判“该有的有没有”。

### 四、明令禁止的形态

- 不把“文件存在”当任何一条动作的通过条件；每个动作都有内容判据。
- 不新增 evidence kind、`steps.json` 字段或第二个进度账本。
- 不让检查器自己写方法或补缺口；它只读。
- 不用“组级答复＋抽样复核”代替逐条确认。
- 不把 17 行做成“数行数＝通过”；缺哪行点名哪行，缺 L28 点名 L28。
- 不把 S1–S6/S8 的“命中”当自动失败给绕道：S1–S6、S8 命中一律硬停并点名 S 编号；只有 S7 在 `budget_exception_ref` 可读且用户批准时可继续。S3 的差集写进 §三 的差异清单，不作为结论词；S3 结论只能是 `未命中` 或 `命中，已停`。
- 不用“缺 `task.json` 就走旧判据”放行真实任务；缺清单即红，只有显式旧任务（可读 `task.json` 且 `created_at` 早于启用日）走旧判据。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `src/requirements-gate/domain/requirements-gate-rule.mjs` | R26、R27、R28（`…display.md:319-354`） | 删掉则四条判据退回形容词，R26–R28 受损 | 保留 |
| `runtime/stage/requirements-gate-evidence.mjs` | R26（八动作各要读产物） | 删掉则检查器无法把文件读成判据 | 保留 |
| `config/requirements-gate.json` | 过渡决策（P24 先例） | 删掉则旧任务被追溯判红；不是需求，是过渡条件 | 保留，带删除条件与回滚路径 |
| `tools/cli/check-stage-steps.mjs` 的三处调用（声明步出口、第 4 步、solution 出口） | R26、R27（`…display.md:319-342`） | 删掉则判据没有步出口 | 保留 |
| `workflows/make-decision/SKILL.md` 闸节的机器读法表 | R26、R28 | 删掉则方法正文与检查器两处不一致 | 保留 |
| `skills/task-breakdown/SKILL.md` 第 0 条 | R27（`…display.md:331-342`） | 删掉则逐条确认在拆包正文没有入口 | 保留 |
| `tests/contract/requirements-discovery-gate-content.test.mjs` | R28（四类假动作） | 删掉则“挡住”不可判 | 保留 |

反向核对：R26–R28 每条都能指到上表至少一行；没有漏源。

## 这一 Phase 交出什么？

- **本 Phase 结果**：需求发现闸的判据从“四件产物”扩到“八动作＋分母身份＋约束双向账＋逐条确认＋四件意图＋档位四档＋17 行＋S1–S8”，且每条新判据都有一条会红的坏例；新任务在声明步出口与第 4 步读回时按新判据判，旧任务按启用日不追溯；缺 `task.json` 或 `created_at` 的真实任务按红处理，不再静默退回旧判据。
- **非目标**：不做 P10 的 solution-research 质量门；不改第 2 步四行展示（P24）；不改第 5 步首写（P24）；不做 P11 的恒红修复；不写 spec 与 AC 终稿。
- **改动前**：`requirementsDiscoveryGateGaps` 只查四件产物；`solutionResearchGateGaps` 不检查逐条确认；`runStageStepsCheck` 在没有任何「用户选择」行时默认 complex；交接包没有“全局分母/本包切片”账；coverage-check 没有 17 行与可解析的 S1–S8 结论；声明步出口不读闸内容。
- **改动后**：八动作逐项有读取与点名；分母与包不同源、版本一致、13 条约束与权威源双向相等；逐条确认批次 `intent-confirmations.v1` 一条需求一条答并绑定真实提问文件；四件意图逐条核；档位必须“用户选择＋原 ref”两行且问题里四档齐；顺序固定为“调研→确认→拆包”，第 3 步在逐条确认未完成时不得认可草图；17 行缺一行即停；S1–S8 的命中必须有停止/处置 ref。
- **与相邻 Phase 的边界**：P24 的第 2 步逐条答复是“步骤级答复批次”（`step2-replies.v1`），本卡的逐条确认是“需求级意图确认批次”（`intent-confirmations.v1`）——两者不是同一对象，T003 不替换 P24 的批次，只要求它在场；P10 可以复用本卡导出的 `intentConfirmationGaps`，但不得删掉第 3 步的调用；P7 把本卡的四个 `ORACLE-P29-*` 收进回归网。
- **主要风险**：① 闸变严会挡住本任务自己的材料。处置：本卡不追改历史任务（启用日 `2026-12-14T00:00:00+08:00`，本任务 `created_at=2026-12-12` 不追溯），但验收 6 用严格模式直接读本任务材料，必须红并点名四处真实缺口；红是真事实，不写成“已通过”。② P1 的 `make-decision-common-steps.test.mjs` 用三件最小产物断言“不应造缺口”。处置：只给该测试夹具补一个 `created_at` 早于启用日的 `task.json`，断言一字不改；真实任务缺 `task.json` 走红，不再用“文件缺失”当夹具身份。③ 设计包 P24/P10 同写 `check-stage-steps.mjs`（P25 不写 checker）。处置：本卡在 P24/P10 之后落盘；P24 落盘后重跑本卡开工就绪表再开工；后写者开工前重读当前字节。
- **方案取舍与被否替代**：① 被否的更简做法＝只加 4 条负例测试，不改生产函数。阻碍：负例证明不了“闸真执行”；不用它的代价＝R28 的“挡住”仍不可判，下一包还要再开一次生产改动。② 被否的合并做法＝把 P9 与 P10 并成一个 Phase。阻碍：P10 的验收对象是 solution-research 的质量门，与本卡的闸内容判据不是同一交付；不用它的代价＝两个门的学生产判据与消费者混在一张卡，返工时无法只退一个，协调成本反而更高。③ 被否的替代＝把八动作拆成独立脚本。阻碍：多一个入口要登记 consumer，且与“不新增第二套控制面”冲突；不用它的代价＝少一个可单测入口，但省下一次 consumer 登记与退出码到具名缺口的映射。
- **可推翻假设**：假设「`runStageStepsCheck` 的两处 `requirementsGateReadbackGaps` 调用加上声明步出口后，覆盖所有生产读回」；若另有第三条调用，T001 的新判据会漏一处。验证方式：`grep -rn "requirementsGateReadbackGaps\|requirementsDiscoveryGateGaps" tools runtime` 清点，并在 T001 记录结果。
- **下一步**：T004 通过后由主会话并入 spec 的 FR/AC 终稿，并在 `phases/index.md` 加索引行；P7 收四个 oracle；P10 读 T003 的导出并在第 3 步接线。

### 开工就绪表

每条命令在写进本表前真跑过一次；以下命令在任务工作树根 `/Users/Hugh/Hugh/Project/workflowhub` 执行；基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`，读数原件 `quality/evidence/converge/P9/00-readiness.txt`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-047-readiness-p29-1.output` | 机器 | 计划负责人 |
| `git status --porcelain` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `grep -n "export function requirementsDiscoveryGateGaps" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `grep -n "export function solutionResearchGateGaps" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `grep -n "function levelAuthority" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `test -f config/planning-gates.json` | 非零 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs` | 1 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/requirements-discovery-gate.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs tests/contract/make-decision-common-steps.test.mjs` | 1 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| `npx --no-install markdownlint-cli2 "/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/phases/P29-requirements-discovery-gate.md"` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | 计划负责人 |
| T001 首笔后：`test -f config/requirements-gate.json` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | T001 执行者 |
| T001 首笔后：`grep -c "ORACLE-P29-ACTIONS" tests/contract/requirements-discovery-gate-content.test.mjs` | 0 | `quality/tests/2026-12-13-048-readiness-p29.json` | 人判 | T001 执行者 |

## 这一 Phase 给谁用，什么时候用？

`p29-card-reader`｜make-decision 声明步出口、第 1/4 步读回、第 3 步出口与卡模式判者复读｜拿 `decision-log.md`、`quality/evidence/requirements/`、`quality/evidence/research/`、`quality/evidence/decision-log-refs/talk/`、`config/requirements-gate.json`｜看到缺口点名“闸动作 N”或“S N”｜不改拆包正文、不改方法正文。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/breakdown/package-context-pack.md#L406-L448` | P9 的原始意图、现状、方案选项与设计指令 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:319-354` | R26–R28 的意图翻译与原句 | 写卡前 |
| `quality/evidence/requirements/consolidated-42.md:314-316` | 42 条总表的 R26–R28 行 | 写卡前 |
| `workflows/make-decision/SKILL.md:255-338` | 闸的八动作、十类来源、八类内容、S1–S8、17 行、预算（按小节锚读，不逐行抄） | T001/T002/T004 前 |
| `skills/task-breakdown/SKILL.md` 第 0 条 | 逐条翻译与确认的现有写法；本卡把顺序改成“调研→确认→拆包” | T003 前 |
| `tools/cli/check-stage-steps.mjs:2498-2546`（`requirementsDiscoveryGateGaps`） | 现有四件判据与返回形状 | T001 前 |
| `tools/cli/check-stage-steps.mjs:2649-2727`（`solutionResearchGateGaps`） | “空草图”已有判据与“先意图后草图”的插入点 | T003 前 |
| `tools/cli/check-stage-steps.mjs:583-593`（`levelAuthority`）与 `:2893-2915`（`runStageStepsCheck` 的级别默认分支） | 档位解析与“没问档位/四档不齐”的未判点 | T003 前 |
| `tools/cli/check-stage-steps.mjs:3067`、`:3091` | 两处既有闸读回的插入点与声明步出口的扩展位置 | T001 前 |
| `tests/contract/make-decision-common-steps.test.mjs:220-280` | 最小夹具的断言；本卡只给夹具补 `task.json`，不改断言 | T001 前 |
| `tests/contract/task-breakdown-requirements-handoff.test.mjs` | S1–S8 的 test-only 判定与 16 个夹具；本卡把它搬进生产函数 | T002/T004 前 |
| `quality/evidence/requirements/clean-architecture-planning-verify-20261212-requirements-handoff.md`、`...-denominator.md`、`...-coverage-check.md` | 本任务真实材料，验收 6 的第一条负例 | 验收 6 前 |
| `phases/P24-planning-step-gates.md#开工就绪表` | 启用日/历史任务不追溯的先例 | T001 前 |
| `specs/backend/architecture.md`、`specs/api/contract.md` | 新模块的依赖方向与公共面边界 | 写 T001 前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`config/requirements-gate.json`、`tests/contract/requirements-discovery-gate-content.test.mjs`。
- **修改**：`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`skills/task-breakdown/SKILL.md`、`docs/architecture/move-map.json`、`tests/contract/make-decision-common-steps.test.mjs`（只补夹具的 `task.json`，断言不改）。
- **证据根**：`quality/evidence/build-code/P29/`（相对任务根；实际任务根由调用方给出，不在卡里写死）与 `quality/evidence/converge/P9/`。
- **角色映射**：`p29-gate-author`＝T001/T002/T003 的唯一写者（同一文件串行）；`p29-coverage-author`＝T004 的唯一写者；`p29-test-reader`＝T001–T004 的红绿执行者；`p29-card-reader`＝首卡六项回读；`p29-actions-judge`、`p29-identity-judge`、`p29-confirmation-judge`、`p29-coverage-judge`、`p29-regression-judge`＝各验收的独立判者。
- **禁止改动**：`tools/cli/check-requirements-table.mjs`（lead 当前修改中）、`skills/wh-review/`、`skills/task-breakdown/` 第 1–9 条、`specs/archive/`、`phases/index.md`、既有 `phases/P*.md`、`spec.md`、`decision-log.md`。`tests/contract/make-decision-common-steps.test.mjs` 只准补夹具 `task.json`，不准改任何断言。

| 路径 | 三态 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- | --- |
| `src/requirements-gate/domain/requirements-gate-rule.mjs` | NEW | 纯判断：八动作产物、分母身份、约束双向账、逐条确认、四件意图、档位四档、17 行、S1–S8；零 import | T001→T002→T003→T004 串行 | `runtime/stage/requirements-gate-evidence.mjs` | R26–R28 |
| `runtime/stage/requirements-gate-evidence.mjs` | NEW | 读任务根文件、解析成纯判断输入、返回 `{gaps, report}`；不写 | 串行写者（T001→T004） | `check-stage-steps.mjs` | 纯判断 |
| `config/requirements-gate.json` | NEW | 启用日 `activated_at=2026-12-14T00:00:00+08:00`、`owner`、`delete_condition`、`previous_protocol`、`rollback` | T001 | 读取器 | P24 先例 |
| `tools/cli/check-stage-steps.mjs` | MODIFY | `requirementsDiscoveryGateGaps` 先跑旧四件再跑新判据，并在声明步出口调用；`solutionResearchGateGaps` 加“先意图后草图”；`runStageStepsCheck` 的级别 `else` 分支加“没问档位/四档没列全”未判；`levelAuthority` 保持纯解析 | T001→T002→T003→T004 串行 | 步读回、卡模式、P7 | 读取器 |
| `workflows/make-decision/SKILL.md` | MODIFY | 闸节加“机器读法”表、分母/切片账、约束双向账、逐条确认批次与四件意图、档位四档、17 行表与 S1–S8 结论词表；solution 出口加一句“先意图后草图” | T001→T002→T003→T004 分段接力 | 规划执行者与判者 | 同上 |
| `skills/task-breakdown/SKILL.md` | MODIFY | 第 0 条改为“调研→确认→拆包”：保留 `:34`「不得用一句总答复代替逐条确认」与 `:72`「没认过的写未确认」两句原文，只加 `intent-confirmations.v1` 的文件路径与“未确认不得进第 1 条”的机器指针 | T003 | 拆包执行者 | R27 |
| `docs/architecture/move-map.json` | MODIFY | 新增两个文件的职责、owner、consumer、删除条件 | T004 | `verify-structure` | 文件定稿 |
| `tests/contract/requirements-discovery-gate-content.test.mjs` | NEW | 四组坏例、好夹具、S1–S8 与 17 行；标签 `ORACLE-P29-*`；含 `strict` 模式 | T001–T004 同批追加（同一文件串行） | P7 回归网 | 各任务定稿 |
| `tests/contract/make-decision-common-steps.test.mjs` | MODIFY（仅夹具） | 给 `fixture()` 补一个 `created_at` 早于启用日的 `task.json`；断言一字不改 | T001 | P1 的 oracle 与回归 | 启用日 |

- **定序写主**：`requirements-gate-rule.mjs` 与读取器同一时刻只有一位持笔者（T001→T002→T003→T004 串行）；`check-stage-steps.mjs` 同一时刻只有一位持笔者；`workflows/make-decision/SKILL.md` 按任务顺序逐段接力，后写者开工前重读前写者当前字节；`skills/task-breakdown/SKILL.md` 只由 T003 写；`tests/contract/make-decision-common-steps.test.mjs` 只由 T001 写夹具。
- **共享文件与前后写者**：`check-stage-steps.mjs` 的写主是 Phase P24、P29、P30、P32、P38（即设计包 4、9、10、12、18），写序见 `phases/index.md`「热文件 → 写序」总表；本卡在 P24 之后落盘，T001 开工前先读 P24 交回的当前字节；P30 后写，开工前重读本卡当前字节。`workflows/make-decision/SKILL.md` 同时被本卡与 Phase P30 写；P30 的重写范围是 solution 出口的内部结构，不删本卡加的调用。`skills/task-breakdown/SKILL.md` 第 0 条同时被 Phase P22 写（P22 写展示/答复记录）；本卡 T003 在其后，开工前重读 P22 当前字节；两句原文保留。`docs/architecture/move-map.json` 的写主是 Phase P1、P23、P24、P29、P30、P32、P37；T004 在其后，先读当前字节再追加两条。
- **接口符号清单**：`requirementsDiscoveryGateGaps`、`requirementsGateReadbackGaps`、`solutionResearchGateGaps`、`levelAuthority`、`judgeGateActions`、`judgeDenominatorIdentity`、`judgeIntentConfirmations`、`judgeCoverageReport`、`intentConfirmationGaps`、`requirementsGateEvidence`、`runStageStepsCheck`（仅级别分支）；`requirementsDiscoveryGateGaps` 与 `requirementsGateEvidence` 各加 `{strict: true}` 选项（绕过启用日，只供验收 6 与坏例测试）。
- **合并责任**：T001 的纯判断与读取器是 T002/T003/T004 的共同前置；T001 未完成前 T002/T003 不写检查器；T003 未完成前 T004 不加“组级答复”负例。T004 的 `move-map` 条目必须与两个新文件同批落盘。

## 每张任务卡怎么写？

### 任务 1：八动作逐项读取、声明步出口与具名缺口

为什么做：现版只查“节标题＋active 交接包＋active 分母＋coverage 文件”，四个文件齐就过；八动作是否各做了、来源清单有没有十类、交接包八类齐不齐、talk 里有没有真答复、scope 答复的 sha 对不对，全都不读；而且只在第 4 步读回判，声明步出口不判。用户说的是“八个动作要在声明的步出口真执行”，不是“补三个文件、等到拆包前再看”。
谁在什么时候用：`p29-gate-author`｜声明步出口（复杂第 1 步、普通/小改动/规划第 2 步）、第 4 步拆包读回与卡模式｜拿 `decision-log.md`、`quality/evidence/requirements/`、`quality/evidence/research/`、`quality/evidence/decision-log-refs/talk/`｜看到缺口点名“闸动作 N”｜不改拆包正文。
交付什么：一个纯判断 `judgeGateActions`、一个读取器 `requirementsGateEvidence`、`requirementsDiscoveryGateGaps` 的新调用、声明步出口的调用、闸节“机器读法”表的前六行、启用日配置（fail-closed）、`strict` 选项、第一组坏例测试。
不做什么：不做分母身份（T002）、不做逐条确认/四件意图/档位（T003）、不做 17 行/S1–S8（T004）；不改方法正文的动作定义，只加“机器读哪件”；不把“文件存在”当通过。
前置：开工就绪表十一条读数（九条开工前＋两条 T001 首笔后）；`config/requirements-gate.json` 的启用日已定；P1 的 `make-decision-common-steps.test.mjs` 断言已读（只补夹具 `task.json`，不改断言）。
怎么做：首笔先落 `config/requirements-gate.json`（启用日、owner、delete_condition、previous_protocol、rollback）与含四个 `ORACLE-P29-*` 标签的最小测试骨架；第二笔再写坏例——在隔离任务根里放一份完整的交接包、分母、coverage、research、talk，再逐个删掉一个动作的产物：动作 1 删 §1 来源表；动作 2 清空 research；动作 3 删 §5；动作 4 删 talk 里所有答复；动作 5 把 `scope_answer_ref` 指向不存在文件或改 sha；动作 6 把交接包 status 改 draft；动作 1 的十类里删一类；另外放一份缺 `task.json` 的真实任务，必须红并点名“任务清单不可读”；再放一份缺 `config/requirements-gate.json` 的真实任务，必须红并点名“闸配置不可读”。跑 `requirementsDiscoveryGateGaps` 必须退非 0 并点名对应动作号；再写纯判断：输入是已解析的字符串/对象，输出 `[{action, code, detail}]`，动作 1 判 §1 行、动作 2 判 research 结论与排除、动作 3 判 §5 的 Q 行与待答 owner、动作 4 判 talk 的 `source/answers` 或 `## 用户答复原文`、动作 5 判 `scope_answer_ref` 与 sha、动作 6 判八类内容与 200 行预算；再写读取器：只读任务根，文件缺失返回 null 而不是抛，解析失败返回具名缺口；再在 `requirementsDiscoveryGateGaps` 里先保留旧四件检查，旧四件都过之后再跑新判据（旧测试的四个具名串必须原样保留）；再补全 `config/requirements-gate.json` 的读取：可读 `task.json` 且 `created_at >= activated_at` 的任务走新判据；`created_at < activated_at` 的旧任务走旧判据并记 `legacy: true`；`task.json` 缺失、不可读或没有 `created_at` 一律红；`config/requirements-gate.json` 缺失、不可读或 `activated_at` 不可解析也一律红（不静默退回旧判据）；`{strict: true}` 绕过启用日，只给验收 6 与坏例测试；再在 `runStageStepsCheck` 的声明步出口与第 4 步读回各调同一函数；最后在闸节的“八个动作”表后加“机器读法”前六行，逐行写“动作｜机器读哪件｜读到什么算有｜缺了报什么”，并给 `tests/contract/make-decision-common-steps.test.mjs` 的夹具补 `task.json`（`created_at: "2026-12-01T00:00:00.000Z"`），断言不改。
怎么验收：验收 1、7；七个动作坏例＋缺 `task.json` 坏例各留退出码与首行输出，好夹具留一次退 0，声明步出口留一次真实 `--step=1` 与 `--step=4` 读数。
证据：`quality/evidence/build-code/P29/acceptance/AC-P29-001/`。
下游（含何时停）：T002 在同一读取器上加分母身份；若动作 1 的十类解析需要改交接包格式，停回 T001 先写格式表，不在读取器里猜格式。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-26；AC-P29-001；spec FR：FR-P29-001；本卡验收 1、7
- **输入**: `tools/cli/check-stage-steps.mjs:2498`（旧四件判据）、`:3067`/`:3091`（两处读回）、`workflows/make-decision/SKILL.md:261`（八动作表）、`:274`（十类来源）、`:289`（八类内容）、`:302`（S1–S8）；`config/requirements-gate.json`（本任务新建）
- **文件 / 符号**: 文件：`src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`config/requirements-gate.json`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`tests/contract/requirements-discovery-gate-content.test.mjs`、`tests/contract/make-decision-common-steps.test.mjs`（仅夹具）；符号：`judgeGateActions`、`requirementsGateEvidence`、`requirementsDiscoveryGateGaps`
- **动作**: 七个动作坏例＋缺清单坏例红 → 纯判断（动作 1–6）→ 读取器 → 旧四件之后接新判据 → 声明步出口调用 → 启用日 fail-closed → `strict` 选项 → 闸节机器读法前六行 → P1 夹具补 `task.json`
- **使用场景**: `p29-gate-author`｜声明步出口、第 4 步读回与卡模式｜任务根五类产物（`src/requirements-gate/domain/requirements-gate-rule.mjs`）｜看到缺口点名动作号｜不改拆包正文
- **输出 / 失败**: 输出 `[{action, code, detail}]` 与点名缺口；失败是删一个动作仍退 0、十类缺一类仍绿、交接包 draft 仍绿、缺 `task.json` 静默走旧判据
- **边界 / 禁止改动**: `skills/wh-review/`、`skills/task-breakdown/` 第 1–9 条、`specs/archive/`、`phases/index.md`、`tools/cli/check-requirements-table.mjs`；不改旧四件的具名串；P1 测试只补夹具，不改断言
- **依赖**: 无（本卡首个任务）；P24 的 `config/planning-gates.json` 只作先例，不依赖其存在
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`tests/contract/requirements-discovery-gate-content.test.mjs` 与 `check-stage-steps.test.mjs` 的基线比对
- **场景 / 夹具或服务**: 正常＝完整夹具（十类来源、八类内容、research、talk、scope sha 齐、可读 `task.json` 且 `created_at` 晚于启用日）；反向＝删动作 1/2/3/4/5/6 各一、十类缺一类、交接包 201 行、缺 `task.json`、`created_at` 早于启用日（走旧判据）
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs -t ORACLE-P29-ACTIONS`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P29-ACTIONS 必须失败：删动作 3 的 §5、动作 4 的 talk 答复或改坏 scope sha 时，`requirementsDiscoveryGateGaps` 仍返回 `[]` 或缺口不点名动作号；缺 `task.json` 仍走旧判据
- **GREEN 判定器**: ORACLE-P29-ACTIONS 转绿（七个动作坏例各点名动作号，缺清单坏例点名，完整夹具退 0，P1 最小夹具不新增失败名，声明步出口真实 `--step=1` 也判）；断言位置=`tests/contract/requirements-discovery-gate-content.test.mjs`
- **证据**: `quality/evidence/build-code/P29/acceptance/AC-P29-001/`
- **覆盖上限**: 只证明“产物被读到并按动作点名”；不证明动作真由人做过、不证明来源清单内容真实；动作 4 的 `source: ask_user_question` 可被伪造，这一层由 T003 的批次与 talk 原件绑定分担，仍不证明用户真的答过
- **停止 / 恢复**: 任一坏例仍绿即停 T001 补判据，不删坏例；缺 `task.json` 仍走旧判据即停；P1 最小夹具新增失败名即停，先查 `created_at` 是否已补
- **完成**: 前置＝七个动作坏例＋缺清单坏例红读数；完成条件＝坏例全红、完整夹具绿、P1 最小夹具不新增失败名、声明步出口与第 4 步各有一份真实读数、闸节前六行可读

### 任务 2：分母身份、13 条约束双向账与预算例外

为什么做：现版分母只判 `status: active`；S5 的 `producer_id` 不同、`read_denominator: no`、`read_packet_conclusions: no`、`intent_scheme_version` 一致全都没读；13 条执行约束只在交接包 §4.1 写了一句“进入分母”，而“只查交接包出现的 C 编号在分母有同名条目”是单向的——两份产物同时漏掉 C-07 仍会通过；全局分母/本包切片/引用账只校验 N=M+K，没把 M、K 绑定到实际条目；交接包 223 行超 200 行预算，coverage-check 写了“已报告”却没有 `budget_exception_ref`。
谁在什么时候用：`p29-gate-author`｜声明步出口与第 4 步读回前｜拿交接包头、分母头、交接包 §4、coverage-check、`constraint_source`｜看到 S5/S7/S8 与动作 7 具名缺口｜不改 S1–S8 的语义。
交付什么：`judgeDenominatorIdentity`、读取器的头字段与计数、`requirementsDiscoveryGateGaps` 的动作 7 与 S5/S6/S7/S8 缺口、闸节的“分母/切片/约束双向账”与“预算例外”段、第二组坏例。
不做什么：不判 17 行（T004）；不判逐条确认（T003）；不改 `config/requirements-gate.json` 的启用日；不把“条数多”当质量。
前置：T001 的读取器与动作 1–6。
怎么做：先写坏例——同一 `producer_id`、`read_packet_conclusions: yes`、`intent_scheme_version` 不同、201 行交接包无例外 ref、交接包与分母同时删掉 C-07、`全局分母 100 / 本包切片 80 / 引用 30`（100 ≠ 80+30）、交接包只列 4 条需求但 N/M/K 填得自洽（分母仍是 244/313、coverage 仍能算出差集）、M 声明 80 而实际只有 79 行，各一份，跑 `requirementsDiscoveryGateGaps` 必须分别点名 S5/S6/S7/S8/动作 7；其中 4 条卡必须点名动作 8/需求全集；再写纯判断：解析交接包与分母的头部键值、`INT-` 去重计数、`constraint_source` 指向的权威约束清单里的 `C-\d+` 集合（`C-01–C-13` 这类范围必须展开成 13 个键）、交接包 §4 的需求行数（M）与 §7 的排除/引用行数（K）、声明的 `全局分母/本包切片/引用或不承接` 三数；规则是“producer 必须不同、两个 no、版本相等、两个 active、N=M+K、N=分母 INT 数、M=§4 实际行数、K=§7 实际行数、交接包与分母的 C 集合都等于 `constraint_source` 展开后的 C 集合（双向）、超预算必须有可读的 `budget_exception_ref`”；再写读取器：头字段缺失返回 `S5`/`S6` 具名缺口而不是抛；再在 `requirementsDiscoveryGateGaps` 里追加动作 7 与 S5/S7/S8；再在闸节的「交接包八类内容」④ 加“全局分母/本包切片/引用或不承接”三行、C 编号逐条账与 `constraint_source`，在「五个检查点与预算」加 `budget_exception_ref` 的可读要求。
怎么验收：验收 2、7；八份坏例与一份带例外 ref 的好例各留原件。
证据：`quality/evidence/build-code/P29/acceptance/AC-P29-002/`。
下游（含何时停）：T004 在 coverage-check 里消费同一组数字；若分母 INT 计数与 coverage-check 的 244/313 不一致，或真实交接包只写 `C-01–C-13` 范围而展开不出 13 个键，停回 T002 写清“以当前字节为准”的读数，不在两处各算一套。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-26；AC-P29-002；spec FR：FR-P29-001；本卡验收 2、7
- **输入**: `workflows/make-decision/SKILL.md:295-302`（独立分母与比对键、S1–S8）、`:282-286`（预算）；`quality/evidence/requirements/clean-architecture-planning-verify-20261212-requirements-handoff.md`（223 行、头字段）、`...-denominator.md`（313 个 INT）、`...-coverage-check.md`（S7 部分命中）；归档决策日志 `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md`（C-01–C-13 权威源）
- **文件 / 符号**: 文件：`src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`tests/contract/requirements-discovery-gate-content.test.mjs`；符号：`judgeDenominatorIdentity`
- **动作**: 八个身份/预算/约束坏例红 → 纯判断（S5/S6/S7/S8＋动作 7）→ 读取器头字段 → 检查器动作 7 → 闸节分母账、约束双向账与预算例外
- **使用场景**: `p29-gate-author`｜声明步出口与第 4 步读回前｜交接包头、分母头、§4、coverage-check、`constraint_source`（`src/requirements-gate/domain/requirements-gate-rule.mjs`）｜看到 S5/S7/S8 具名缺口｜不改 S1–S8 语义
- **输出 / 失败**: 输出身份、约束与预算缺口；失败是同一 producer 仍绿、版本不同仍绿、超预算无 ref 仍绿、两份产物同时漏 C-07 仍绿、M/K 与实际条目不相等仍绿
- **边界 / 禁止改动**: 不改 S1–S8 的语义与正本；不改外包与分母的既有字节；不改 `config/requirements-gate.json` 的启用日
- **依赖**: T001
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝身份/预算/约束八坏例
- **场景 / 夹具或服务**: 正常＝不同 producer、两个 no、同版本、N=M+K 且 M/K 等于实际条目、C 集合双向等于 `constraint_source` 展开后的 13 个键、带例外 ref 的 201 行交接包；反向＝同 producer、`read_packet_conclusions: yes`、版本不同、无例外 ref、两份同时漏 C-07、N≠M+K、4 条需求但账自洽、M 与实际不符
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs -t ORACLE-P29-IDENTITY`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P29-IDENTITY 必须失败：同 producer、超预算无 ref、两份同时漏 C-07、或 4 条需求但账自洽时，检查器仍返回 `[]`
- **GREEN 判定器**: ORACLE-P29-IDENTITY 转绿（八坏例各点名 S5/S6/S7/S8/动作 7；带例外 ref 的好例退 0）；断言位置=`tests/contract/requirements-discovery-gate-content.test.mjs`
- **证据**: `quality/evidence/build-code/P29/acceptance/AC-P29-002/`
- **覆盖上限**: 只证明头字段、约束集合与切片账的机器可读；不证明 13 条约束的处置内容正确、不证明预算例外真的由用户批过（后者由 talk 原件与人读承担）
- **停止 / 恢复**: 同一 producer 仍绿即停 T002；两份同时漏 C-07 仍绿即停；分母 INT 计数与 coverage-check 读数不一致即停，写“当前字节读数＋差异”并交主会话，不在两处各算一套
- **完成**: 前置＝八坏例红读数；完成条件＝八坏例红、好例绿、闸节分母账/约束双向账/预算例外段可读

### 任务 3：一条需求一个问答、四件意图、档位四档与先意图后草图

为什么做：现版没有任何“逐条确认”的机器读；组级答复可以推进到草图；`runStageStepsCheck` 在没有任何「用户选择」行时默认 complex（`:2910`），没问档位也能开工，四档是否列全也没判。本卡 2026-12-13 修订后：档位判据由 `requirementsDiscoveryGateGaps` 的 `intent_confirmation` 在声明步出口判（无用户选择／下一行无「原 ref」／问题缺四档即红）；`levelAuthority` 与路由默认保持不变（无选择时仍按 complex 选路，好让第 1 步闸执行并报红）。第 3 步的 `solutionResearchGateGaps` 只判草图字段，不判“四件意图与逐条确认是否已完成”，也不判“调研是否先于确认”。
谁在什么时候用：`p29-gate-author`｜第 1 步出口、第 2–3 步之间、第 3 步出口｜拿 `decision-log.md#级别与路线`、`quality/evidence/decision-log-refs/talk/`、`display.md`、research 原件｜看到缺一条答复/四件缺件/档位缺档/没调研先确认/先草图后确认各红并点名｜不改展示与确认方法。
交付什么：`judgeIntentConfirmations`、`intentConfirmationGaps`、`requirementsDiscoveryGateGaps` 的 `intent_confirmation` 缺口（独立码，不占八动作编号）、`solutionResearchGateGaps` 的“先意图后草图”与“未调研先确认”、`runStageStepsCheck` 的“没问档位/四档没列全”未判、逐条确认批次 `intent-confirmations.v1` 的形状与真实提问绑定、`skills/task-breakdown/SKILL.md` 第 0 条的“调研→确认→拆包”顺序、第三组坏例。
不做什么：不替换 P24 的 `step2-replies.v1`；不改 talk 工具的提问方法；不判答复内容是否正确；不把“组级答复＋抽样”当逐条；不重写 `solutionResearchGateGaps` 的八字段。
前置：T001 的读取器与动作 4；T002 的动作 7。
怎么做：先写坏例——① 42 条 display、确认批次只有 4 条（或一条 `requirements:[1,2,3,4]`），`intent_confirmation` 必须红并点名缺的 1–4；② 两条需求复用同一个 `answer_ref`，必须红；③ 确认批次 `source` 不是 `ask_user_question` 或没有 `questionItemId`，必须红；④ 某条需求缺四件里的「理解错的样子」，必须红并点名需求号与该件；⑤ `decision-log.md#级别与路线` 没有「用户选择」行，第 1 步必须未判；⑥ 有「用户选择」但下一行不是「原 ref：」，必须红；⑦ 档位 ref 的问题只列「普通、复杂」两档，必须红并点名缺的两档；⑧ 没有任何 research 报告但有确认批次，必须红并写“未调研先确认”；⑨ 逐条确认未完成但 `方案调研与确认` 的结论是「认可当稿」，`solutionResearchGateGaps` 必须红并写“先意图后草图”；⑩ 确认批次的 `question_ref` 指向不存在的文件、或 `answer_ref` 指向另一条需求，必须红。再写纯判断：display 的 `#### 需求 <n>` 解析与四件标签逐条核；批次 JSON 的 `requirement`、`question_ref`（必须可读、`questionItemId` 匹配、问题目标需求匹配）、`answer_ref`（必须可读、sha 匹配）、`source`、`answered_at` 一对一校验；档位两行、ref 可读、问题四档齐；research 报告在场；输出按需求号与件名点名。再写读取器：批次文件固定名 `quality/evidence/decision-log-refs/talk/<task>-intent-confirmations.json`，缺失返回 `intent_confirmation` 缺口而不是抛；该缺口只在新判据（非 `legacy: true`）块内产生，legacy 路径不产生它，以免 `make-decision-common-steps.test.mjs` 的 present 夹具（无 `task.json`、断言 `[]`）变红；级别未判由 `intent_confirmation` 在声明步出口给具名红（不改 `levelAuthority` 与路由默认）；sha 用真实字节计算。再接 `requirementsDiscoveryGateGaps` 的 `intent_confirmation` 缺口、`solutionResearchGateGaps` 的两个调用（“未调研先确认”与“先意图后草图”）、声明步出口的“无选择行/四档不齐即红”（经 `intent_confirmation`）。最后改闸节的 scope 产物与 `skills/task-breakdown/SKILL.md` 第 0 条：保留 `:34`/`:72` 两句原文，只加 `intent-confirmations.v1` 路径与“未确认不得进第 1 条”的机器指针，并把顺序写成“调研→确认→拆包”（未确认不进拆包，不是不进调研）。
怎么验收：验收 3、7；T003 的十个单测坏例与验收 3 的五组产品回放各留原件（组级、四件、档位、顺序、坏引用各一组；复用 answer_ref/自造 source/缺件/缺档/先草图的单测由 ORACLE 证明）；一条完整的 42 条批次也留原件。
证据：`quality/evidence/build-code/P29/acceptance/AC-P29-003/`。
下游（含何时停）：P10 复用 `intentConfirmationGaps`；若 P10 重写 `solutionResearchGateGaps` 时删掉本调用，停 P10 的 T00x 并回 T003 的当前字节，不两处各写一套。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-27；AC-P29-003；spec FR：FR-P29-002；本卡验收 3、7
- **输入**: `workflows/make-decision/SKILL.md:268`（动作 4）、`:269`（动作 5，只判 scope）；`skills/task-breakdown/SKILL.md` 第 0 条；`tools/cli/check-stage-steps.mjs:583-593`（`levelAuthority`，只读）、`:2893-2915`（`runStageStepsCheck` 的级别默认分支）、`:2649`（`solutionResearchGateGaps`）；`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md`（42 条、四件各 42 条）
- **文件 / 符号**: 文件：`src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`skills/task-breakdown/SKILL.md`、`tests/contract/requirements-discovery-gate-content.test.mjs`；符号：`judgeIntentConfirmations`、`intentConfirmationGaps`、`runStageStepsCheck`（仅级别分支）；`levelAuthority` 只读不改
- **动作**: 十个坏例红 → 纯判断（逐条/四件/档位/顺序/绑定）→ 读取器批次 → 检查器 `intent_confirmation` 与第 3 步 → 方法正文与第 0 条；档位判据在 `intent_confirmation` 的声明步出口（只新任务、旧四件过后、`--step/--card` 模式），`levelAuthority` 与路由默认不改
- **使用场景**: `p29-gate-author`｜第 1 步出口、第 3 步出口｜`talk/` 批次、`display.md`、`decision-log.md`、research 原件｜看到缺答复/四件缺件/档位缺档/顺序颠倒各红｜不改展示方法
- **输出 / 失败**: 输出按需求号与件名的缺口；失败是 4 条卡仍推进、组级答复仍绿、四件缺件仍绿、档位缺档仍绿、没调研先确认仍绿、先草图后确认仍绿
- **边界 / 禁止改动**: 不替换 P24 的 `step2-replies.v1`；不改 talk 工具方法；不改 solution gate 的八字段语义
- **依赖**: T001、T002
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝逐条/四件/档位/顺序/绑定十坏例
- **场景 / 夹具或服务**: 正常＝42 条 display＋42 条一条一问且 `question_ref`/`answer_ref` 唯一可读＋四件齐＋档位两行可读且四档齐＋research 报告在场；反向＝只有 4 条、`requirements:[1,2,3,4]`、复用 answer_ref、自造 source、缺一件意图、无档位行、档位缺档、无 research 先确认、逐条未完成但结论认可当稿、question_ref 不存在/answer_ref 指向另一需求
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs -t ORACLE-P29-CONFIRMATION`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P29-CONFIRMATION 必须失败：4 条卡或组级答复仍让 `intent_confirmation` 退 0；四件缺件仍绿；档位缺档仍绿；没调研先确认或先草图后确认仍放行
- **GREEN 判定器**: ORACLE-P29-CONFIRMATION 转绿（十坏例各点名；42 条一条一问、四件齐、四档齐、research 先于确认退 0）；断言位置=`tests/contract/requirements-discovery-gate-content.test.mjs`
- **证据**: `quality/evidence/build-code/P29/acceptance/AC-P29-003/`
- **覆盖上限**: 只证明“记录形状、四件、档位与绑定”可判；不证明答复内容正确、不证明答复来自用户；自造答复只能靠 `question_ref`/`answer_ref` 指向真实 talk 文件削弱，机器不冒充已证明
- **停止 / 恢复**: 组级答复仍推进即停 T003 修 `intent_confirmation`；四件或档位缺件仍绿即停；没档位/缺档仍不红即停 T003 修 `intent_confirmation`（不改路由默认）；P10 已重写 `solutionResearchGateGaps` 时停，先重读当前字节
- **完成**: 前置＝十坏例红读数；完成条件＝十坏例红、42 条好例绿、第 1/3 步各有一个真实退出码原件、`task-breakdown` 第 0 条顺序已改

### 任务 4：17 行、S1–S8 机器读与四类假动作回归

为什么做：coverage-check 有 S1–S8 行，但结论是形容词（“主承接未命中；引用前置有差集”“部分命中，已报告”），机器读不出“命中是否已处置”；17 行报告在交接包正文里只写了规则，coverage-check 没有 17 行表；四类假动作没有产品级负例。
谁在什么时候用：`p29-coverage-author`｜第 4 步读回与独立判者复读｜拿 `coverage-check.md`、交接包、四类坏夹具｜看到缺 L28、S7 命中无例外、4 条卡仍绿各红｜不改 S1–S8 的语义。
交付什么：`judgeCoverageReport`、读取器的 coverage 解析、`requirementsDiscoveryGateGaps` 的动作 8 与 S1–S8 缺口、闸节的 17 行表与结论词表、四类假动作的负例测试、`docs/architecture/move-map.json` 的两个新文件条目。
不做什么：不改 S1–S8 的判据语义；不把“行数＝17”当通过；不把“命中”一律判失败（有 stop/exception ref 的按既有规则继续）；不重写 T001–T003 的判据。
前置：T001–T003 的动作 1–7、逐条确认、四件意图与分母账。
怎么做：先写坏例——① coverage-check 没有 17 行表；② 17 行缺 L28；③ L28 行有承接但证据是空路径；④ S1–S8 只有 4 行；⑤ S7 写“部分命中，已报告”但没有 `budget_exception_ref`；⑤b S1 命中并随手写一个 ref、S3 差集带一个随便 ref，都必须仍红；⑥ 交接包只列 4 条需求、N/M/K 自洽，但分母仍是 244/313、coverage 仍能算出 240 条差集；⑦ 确认批次一条 `requirements:[1,2,3,4]`；⑧ 草图展示字段为空；⑨ 确认批次 `source` 是自造。再写纯判断：17 行的 17 个键逐字定为 `规划缺口 1`…`规划缺口 8`、`交付质量 A`…`交付质量 H`、`L28`，表头固定「承接/排除｜证据路径」；逐行核“承接/排除＋可打开证据”；S 结论词表：S1–S6/S8 只有 `未命中` 或 `命中，已停：<S>`；S3 的差集写 §三，不进结论词；只有 S7 可写 `命中，已处置：<budget_exception_ref>`；任何其他词、S1–S6/S8 的“已处置”或命中无 ref 都点名 S 编号；动作 8 把 coverage-check 的双输入 sha、差集、S 结论三件接起来，并独立核对 T002 的 M/K/N 与差集集合。再把四类假动作落成测试：4 条卡、组级答复、空草图、自造答复；空草图复用 `solutionResearchGateGaps` 的现有判据，不新写。最后在闸节的「报告覆盖、根因账与一页展示」加 17 行键表与结论词表，在「S1–S8 统一停点」加“机器读法”一句；在 `docs/architecture/move-map.json` 加两个新文件的条目。
怎么验收：验收 4、5、7；九份坏例与一份完整好夹具各留原件。
证据：`quality/evidence/build-code/P29/acceptance/AC-P29-004/`、`.../AC-P29-005/`。
下游（含何时停）：主会话把 17 行与 S 结论词表并入 spec 的验收；P7 把四个 `ORACLE-P29-*` 收进回归网；P11 的恒红修复不动本卡的四个 oracle。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-28；AC-P29-004、AC-P29-005；spec 编号：FR-P29-001、FR-P29-002、FR-P29-003；AC-P29-006、AC-P29-007；本卡验收 4、5、7
- **输入**: `workflows/make-decision/SKILL.md:302-338`（S1–S8、17 行、判者）；`tests/contract/task-breakdown-requirements-handoff.test.mjs`（test-only S1–S8 夹具）；`quality/evidence/requirements/clean-architecture-planning-verify-20261212-coverage-check.md`（当前 S 结论的形容词形态）
- **文件 / 符号**: 文件：`src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`tests/contract/requirements-discovery-gate-content.test.mjs`、`docs/architecture/move-map.json`；符号：`judgeCoverageReport`
- **动作**: 九坏例红 → 纯判断（17 行＋S 结论＋M/K 交叉核对）→ 读取器 coverage 解析 → 检查器动作 8 → 闸节表与词表 → move-map
- **使用场景**: `p29-coverage-author`｜第 4 步读回与独立判者复读｜coverage-check、交接包、四类坏夹具（`src/requirements-gate/domain/requirements-gate-rule.mjs`）｜看到缺行/无 ref/4 条卡各红｜不改 S1–S8 语义
- **输出 / 失败**: 输出 17 行与 S 结论缺口；失败是缺 L28 仍绿、S7 命中无 ref 仍绿、4 条卡自洽账仍推进、空草图/自造答复仍绿
- **边界 / 禁止改动**: 不改 S1–S8 的语义；不改 `skills/wh-review/`；不改 `specs/` 归档；不改 `phases/index.md`
- **依赖**: T001、T002、T003
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝17 行/S 结论/四类假动作
- **场景 / 夹具或服务**: 正常＝17 行齐且证据可读、S1–S8 八行且未命中，S7 若命中则带 `budget_exception_ref`、完整确认批次、M/K/N 与差集一致；反向＝缺 L28、空证据、S 只 4 行、S7 无例外 ref、4 条卡自洽账、组级答复、空草图、自造答复
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs -t ORACLE-P29-COVERAGE`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P29-COVERAGE 必须失败：缺 L28 或 S7 无例外 ref 仍退 0；4 条卡自洽账、组级答复、空草图、自造答复任一仍推进
- **GREEN 判定器**: ORACLE-P29-COVERAGE 转绿（九坏例各点名；完整好夹具退 0）；断言位置=`tests/contract/requirements-discovery-gate-content.test.mjs`
- **证据**: `quality/evidence/build-code/P29/acceptance/AC-P29-004/`、`.../AC-P29-005/`
- **覆盖上限**: 只证明“17 个键与 8 个 S 结论可解析、命中必须有 ref、M/K/N 与差集交叉一致”；不证明 17 行的承接内容正确、不证明 S 结论真的由独立分母记录者判过
- **停止 / 恢复**: 缺 L28 仍绿即停 T004；4 条卡自洽账仍绿即停；`make-decision-common-steps.test.mjs` 新增失败名即停，先查夹具 `task.json`；P10 的当前字节与 T003 冲突即停，先重读再改
- **完成**: 前置＝九坏例红读数；完成条件＝九坏例红、完整好夹具绿、既有基线失败名不增加、move-map 两条可读

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。本 Phase 是代码类，回放用隔离任务根与真实 CLI，不用当前任务的材料根当正控（N5）。

### 验收 1：AC-P29-001 删一个动作的产物即红并点名动作号，声明步出口也判

- **怎么验**：`p29-test-reader` 用测试文件里的 `ORACLE-P29-ACTIONS` 夹具直接调 `requirementsDiscoveryGateGaps({taskPath, materialRoot})`，把 gaps 映射成退出码（有 gap 退 1，空退 0），逐个删掉动作 1/2/3/4/5/6 的产物各跑一次；声明步出口另用 `node tools/cli/check-stage-steps.mjs --card --commit=$(git rev-parse HEAD) --stage=make-decision --step=1 --task-path=<隔离根> --material-root=<隔离材料根>` 与 `--step=4` 各复核一次接线；普通/小改动/规划档另用 `--card --commit=$(git rev-parse HEAD) --stage=make-decision --step=2` 各跑一次（需要本次读取回执时按既有 `--current-read-receipt` 给）。隔离材料根必须在 git worktree 内（`git rev-parse --show-toplevel` 可读），否则身份门会先抛、把“闸动作 N”顶掉；再放一份缺 `task.json` 的真实任务跑一次。
- **测试数据从哪来**：隔离根由测试夹具生成，`task.json.created_at` 晚于 `config/requirements-gate.json` 的 `activated_at`；真实输入是当前交接包的 §1/§5、research 文件、talk 批次与 scope sha 的副本。
- **怎样算通过**：七个动作坏例都退出非 0，输出点名对应动作号；声明步出口 `--step=1` 也退非 0 并点名；缺 `task.json` 的坏例点名“任务清单不可读”；完整夹具退出 0；P1 最小夹具（补了旧 `created_at`）仍退 0。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-001/`（`action-1.output` … `action-6.output`、`scope-sha.output`、`missing-task-json.output`、`step1-exit.output`、`good.output`、`p1-fixture.output`）。
- **谁判**：未参与实现的独立子代理 `p29-actions-judge`。
- **什么条件停手**：任一坏例退出 0 或缺口不点名动作号即停 T001；退出 0 但输出为空也算停手。
- 证明哪几条需求：R26、AC-P29-001。
- 根本没做：把交接包、分母、coverage 三个文件放齐就判闸过——若这样，本次运行后 `action-3.output` 必须缺「动作 3」、`step1-exit.output` 仍投影完成；出现任一条即判不通过。
- 现场来源：T001 的纯判断、读取器、声明步出口与检查器动作 1–6。
- 下游角色：`p29-identity-judge`｜与 T001 不同上下文｜接受动作＝在同一夹具上加分母身份坏例并跑 T002。
- 判据时点：T001 完成之后、T002 开工之前。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出首读符号 `requirementsGateReadbackGaps`、首跑命令与期望输出、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 2：AC-P29-002 同 producer、双向漏约束或超预算无例外即红

- **怎么验**：`p29-test-reader` 在完整夹具上把分母 `producer_id` 改成与交接包相同、把 `read_packet_conclusions` 改成 `yes`、把 `intent_scheme_version` 改一版、把交接包加到 201 行且不加 `budget_exception_ref`、在交接包与分母同时删掉 C-07、把 N/M/K 改成 100/80/30、把交接包只留 4 条需求但 N/M/K 填自洽（分母仍是 244/313、coverage 仍能算出差集）、把 M 声明 80 而实际 79 行，各用 `ORACLE-P29-IDENTITY` 夹具直接调 `requirementsDiscoveryGateGaps` 一次；再放一份带可读 `budget_exception_ref` 的 201 行交接包跑一次；再拿真实交接包（只写 `C-01–C-13` 范围）跑一次，必须展开出 13 个键并退 0，展开不出即停。「真实包展开 13 键退 0」指 `expandConstraintKeys` 对真实正文的展开读数，不代表整包退 0；整包按 AC-P29-006 仍红。
- **测试数据从哪来**：完整夹具的交接包/分母/coverage 副本；`constraint_source` 用归档决策日志的 C-01–C-13 清单；例外 ref 用一份可读的 talk 文件冒充“用户批准预算”的指针（内容真实性由主会话人读承担，机器只判可读）。
- **怎样算通过**：八份坏例都退出非 0，分别点名 S5、S5、S6、S7、S8、动作 7、动作 8/需求全集、动作 7；带例外 ref 的好例退出 0；判据读数落 `quality/evidence/build-code/P29/acceptance/AC-P29-002/verdict.txt`。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-002/`（`same-producer.output`、`packet-read.output`、`version.output`、`budget-no-ref.output`、`constraint-both-missing.output`、`n-m-k.output`、`four-cards-consistent.output`、`m-mismatch.output`、`budget-with-ref.output`）。
- **谁判**：未参与实现的独立子代理 `p29-identity-judge`。
- **什么条件停手**：同 producer、双向漏 C-07 或超预算无 ref 仍退 0 即停 T002；例外 ref 不可读却当通过也停。
- 证明哪几条需求：R26、AC-P29-002。
- 根本没做：只把分母 `status` 写成 active 就判身份合格——若这样，本次运行后 `same-producer.output` 必须缺 S5；缺 S5 即判不通过。
- 现场来源：T002 的分母身份、约束双向账、切片账与预算例外。
- 下游角色：`p29-confirmation-judge`｜与 T002 不同上下文｜接受动作＝在分子/分母夹具上接逐条确认批次。
- 判据时点：T002 完成之后、T003 开工之前。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出 `judgeDenominatorIdentity` 的输入、首跑命令与期望缺口、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 3：AC-P29-003 组级答复不推进、四件缺件红、档位缺档红、顺序颠倒红

- **怎么验**：`p29-test-reader` 用 `ORACLE-P29-CONFIRMATION` 夹具直接调 `requirementsDiscoveryGateGaps`：① 42 条 display＋确认批次只有 4 条（或一条 `requirements:[1,2,3,4]`）；② 某条需求缺一件意图；⑤ 确认批次的 `question_ref` 不存在或 `answer_ref` 指向另一需求。档位与顺序另用 `node tools/cli/check-stage-steps.mjs --card --commit=$(git rev-parse HEAD) --stage=make-decision --step=1`（③ 没档位/缺档）与 `--step=3`（④ 没调研先确认/先草图后确认）复核。再跑一份 42 条一条一问、四件齐、四档齐、research 在前的完整批次。
- **测试数据从哪来**：完整夹具的 `display.md` 42 条标题与四件、talk 批次副本；档位两行与问题四档来自当前 `decision-log.md` 与 `2026-12-12-001-01-task-tier.json` 的副本；research 报告用一份可读的 `quality/evidence/research/*.md` 副本。
- **怎样算通过**：① 第 4 步退非 0 并点名缺的 1–4；② 点名缺件的需求号与件名；③ 第 1 步未判并写“没问档位”或“四档不齐”；④ 第 3 步退非 0 并写“未调研先确认”或“先意图后草图”；⑤ 点名坏引用；完整批次第 4 步退 0；判据读数落 `quality/evidence/build-code/P29/acceptance/AC-P29-003/verdict.txt`。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-003/`（`four-cards.output`、`group-reply.output`、`missing-intent-piece.output`、`tier-missing.output`、`tier-two-options.output`、`research-after-confirm.output`、`sketch-before-confirm.output`、`bad-question-ref.output`、`good.output`）。
- **谁判**：未参与实现的独立子代理 `p29-confirmation-judge`。
- **什么条件停手**：4 条卡仍推进、四件缺件仍绿、没档位/缺档仍不红、没调研先确认或先草图仍放行，任一即停 T003。
- 证明哪几条需求：R27、AC-P29-003。
- 根本没做：用一句“这组都准确”覆盖四条——若这样，本次运行后 `group-reply.output` 必须缺需求 1–4 的点名；缺点名即判不通过。
- 现场来源：T003 的逐条确认、四件意图、档位四档与第 3 步拦截。
- 下游角色：P10 第 3 步出口作者｜与 T003 不同上下文｜接受动作＝复用 `intentConfirmationGaps` 并保留第 3 步调用。
- 判据时点：T003 完成之后、T004 开工之前。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出 `judgeIntentConfirmations` 的输入、首跑命令与期望缺口、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 4：AC-P29-004 17 行缺一行即停并点名，S 结论可解析

- **怎么验**：`p29-test-reader` 用 `ORACLE-P29-COVERAGE` 夹具直接调 `requirementsDiscoveryGateGaps`：在 coverage-check 里删掉 L28、把一行证据改成空路径、把 S1–S8 只留 4 行、把 S7 改成“部分命中，已报告”且不加例外 ref、把 S1 命中并随手写一个 ref（必须仍红），各跑一次；再放一份 17 行齐且 S 结论带 ref 的好例。
- **测试数据从哪来**：完整夹具的 coverage-check 副本；17 行的 17 个键来自 `workflows/make-decision/SKILL.md:324-338`。
- **怎样算通过**：四份坏例都退出非 0，分别点名 L28、空证据、缺 S 编号、S7；好例退 0；判据读数落 `quality/evidence/build-code/P29/acceptance/AC-P29-004/verdict.txt`。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-004/`（`missing-l28.output`、`empty-evidence.output`、`four-s-rows.output`、`s7-no-ref.output`、`good.output`）。
- **谁判**：未参与实现的独立子代理 `p29-coverage-judge`。
- **什么条件停手**：缺 L28 仍退 0、S7 无 ref 仍退 0 即停 T004。
- 证明哪几条需求：R28、AC-P29-004。
- 根本没做：只数 17 行、不看每行有没有承接或排除——若这样，本次运行后 `empty-evidence.output` 必须缺空路径点名；缺点名即判不通过。
- 现场来源：T004 的 17 行与 S 结论解析。
- 下游角色：`p29-regression-judge`｜与 T004 不同上下文｜接受动作＝把四类假动作与 17 行/S 结论纳入回归。
- 判据时点：T004 完成之后、验收 5 之前。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出 `judgeCoverageReport` 的 17 个键与 S 词表、首跑命令与期望缺口、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 5：AC-P29-005 四类假动作各有一条能红的负例

- **怎么验**：`p29-test-reader` 用四份坏夹具直接调函数各跑一次：① 交接包只列 4 条需求但 N/M/K 自洽，分母仍是 244/313、coverage 仍能算出差集；② 确认批次一条 `requirements:[1,2,3,4]`；③ `方案调研与确认` 的 `草图展示` 为空（调 `solutionResearchGateGaps`）；④ 确认批次 `source` 是 `self` 或没有 `questionItemId`。
- **测试数据从哪来**：完整夹具的交接包/确认批次/`decision-log.md` 副本；空草图复用 `solutionResearchGateGaps` 的现有字段。
- **怎样算通过**：四份坏例都退出非 0，分别点名“动作 8/需求全集”“`intent_confirmation`”“草图展示空缺”“`intent_confirmation`/自造答复”；同一夹具补全后退 0；判据读数落 `quality/evidence/build-code/P29/acceptance/AC-P29-005/verdict.txt`。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-005/`（`four-cards.output`、`group-reply.output`、`empty-sketch.output`、`self-authored.output`、`good.output`）。
- **谁判**：未参与实现的独立子代理 `p29-coverage-judge`。
- **什么条件停手**：任一假动作仍推进即停 T004；4 条卡自洽账仍绿即停；空草图不红即停，先查 `solutionResearchGateGaps` 是否被 P10 改掉。
- 证明哪几条需求：R28、AC-P29-005。
- 根本没做：把“4 条卡”当成“需求全集”的一条注释、只删掉 N/M/K 账——若这样，本次运行后 `four-cards.output` 必须缺动作 8 点名；缺点名或自洽账仍绿即判不通过。
- 现场来源：T004 的四类假动作负例与 T003 的逐条确认。
- 下游角色：`p29-regression-judge`｜与 T004 不同上下文｜接受动作＝把四类负例收进 P7 的回归表。
- 判据时点：T004 完成之后、验收 6 之前。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出四类假动作各自的坏夹具、首跑命令与期望缺口、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 6：AC-P29-006 本任务材料当第一条负例，严格模式必须红且点名四处真实缺口

- **怎么验**：`p29-test-reader` 用 `requirementsDiscoveryGateGaps({strict: true, taskPath: "/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212", materialRoot: "/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212"})` 直接读当前任务材料（两个根都要给：`taskPath` 读 requirements/talk/display，`materialRoot` 读 decision-log）；再对一份完整好夹具跑同一调用。
- **测试数据从哪来**：当前任务材料根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212` 的只读副本；好夹具由测试生成。
- **怎样算通过**：严格模式对当前材料退非 0，缺口至少点名：① 缺逐条确认批次（`intent_confirmation`，不占八动作编号）；② 交接包 223 行超预算且无例外 ref（S7）；③ coverage-check 无 17 行表（动作 8）；④ S3/S7 结论不可解析（S3/S7）。好夹具退 0。只与本次 `own-material-strict.output` 比对；`06-own-material-negative.md` 只作设计期预测，不作证据；`diff.txt` 写“本次运行 vs 预测”的差异；判据读数落 `quality/evidence/build-code/P29/acceptance/AC-P29-006/verdict.txt`。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-006/`（`own-material-strict.output`、`good-fixture.output`、`diff.txt`）。
- **谁判**：未参与实现的独立子代理 `p29-regression-judge`。
- **什么条件停手**：严格模式对当前材料退 0 → 停，说明闸没变严或 `strict` 被启用日绕过；四处缺口少于四处 → 停，先查读取器是否漏读。
- 证明哪几条需求：R26、R27、R28（本任务材料是三条的真实反例）。
- 根本没做：把当前材料当“好例”证明闸没挡死自己——若当好例，严格模式会退 0 且不点名；本次运行必须退非 0 并在 `own-material-strict.output` 里点名 `intent_confirmation`、S7、动作 8。
- 现场来源：T001–T004 的 `strict` 模式与当前任务材料。
- 下游角色：主会话｜与测试读者不同上下文｜接受动作＝把四处缺口写进本任务的缺口账并决定是否另开修复包，不在本 Phase 内伪造通过。
- 判据时点：T004 完成之后、Phase 收口之前；不得用启用日把这条验收绕成绿。
- **真走一步／回放钉 sha**：读者只拿卡与卡内指针，说出 `strict:true` 的两个根、首跑命令与期望四处缺口、停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

### 验收 7：AC-P29-007 既有基线不新增失败名

- **怎么验**：`p29-test-reader` 在 T001–T004 完成后跑 `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/requirements-discovery-gate.test.mjs tests/contract/make-decision-common-steps.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs tests/contract/requirements-discovery-gate-content.test.mjs`，把失败名与基线 9＋1 个逐名比对。
- **测试数据从哪来**：基线 `00-readiness.txt` 的 `9 failed / 253 passed` 与 `1 failed / 71 passed`；本次运行输出。
- **怎样算通过**：`check-stage-steps.test.mjs` 的失败名集合是基线集合的子集；`task-breakdown-requirements-handoff.test.mjs` 仍是那 1 个已登记失败；`make-decision-common-steps.test.mjs`、`requirements-discovery-gate.test.mjs` 全绿；新测试文件全绿；基线只减不增。
- **证据是哪一份**：`quality/evidence/build-code/P29/acceptance/AC-P29-REGRESSION/`（`baseline-names.txt`、`after-names.txt`、`diff.txt`）。
- **谁判**：未参与实现的独立子代理 `p29-regression-judge`。
- **什么条件停手**：出现新失败名即停 T003/T004，先归因再改；不把基线红算成通过。
- 证明哪几条需求：R26–R28（不得以破坏既有行为换新判据）。
- 根本没做：只跑新测试文件、不跑既有 262 例——若这样，`diff.txt` 必须没有既有失败名对照；缺对照即判不通过。
- 现场来源：T001–T004 的改动与基线读数。
- 下游角色：P7 回归网｜与实现者不同上下文｜接受动作＝把 9＋1 基线名与四个新 oracle 收进 P7 的对照表。
- 判据时点：T004 完成之后、P7 开工之前。
- **真走一步／回放钉 sha**：读者只拿卡与基线读数，说出首跑命令、期望失败名集合与停句；对本次交付文件逐个 `shasum -a 256`，回放与交付两批逐文件相等。

## 怎么验证？

- **测试面一：八动作与声明步出口**。`npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs -t ORACLE-P29-ACTIONS`；七个动作坏例＋缺清单坏例各点名，好夹具退 0，`--step=1` 与 `--step=4` 都判。
- **测试面二：分母身份**。同文件 `-t ORACLE-P29-IDENTITY`；S5/S6/S7/S8 与动作 7 各红，带例外 ref 的好例绿。
- **测试面三：逐条确认**。同文件 `-t ORACLE-P29-CONFIRMATION`；4 条卡、组级答复、四件缺件、档位缺档、顺序颠倒各红，42 条好例绿。
- **测试面四：17 行与 S 结论**。同文件 `-t ORACLE-P29-COVERAGE`；缺 L28、空证据、S 缺行、S7 无 ref、4 条卡自洽账各红，好例绿。
- **测试面五：既有回归**。`npx --no-install vitest run tests/contract/check-stage-steps.test.mjs`；基线 9 个失败名只减不增；另三个既有文件 1 failed / 71 passed 基线不变。
- **不用测试面**：八动作是否真由人做过、答复内容是否正确、17 行承接内容是否合理，属人判；按验收 1–6 的观察协议执行，不写成机器门。
- **证明上限**：机器面只证明“读文件＋解析＋返回具名缺口”；不证明用户真的答过、不证明来源清单内容真实、不证明 S 结论由独立分母记录者判过。

## 回滚单元与恢复路径

- **回滚单元**：`config/requirements-gate.json` 的 `activated_at` 置回未来时间（例如 `2099-01-01T00:00:00+08:00`），读取器恢复 `previous_protocol` 的旧四件判据；不删代码、不删测试、不改方法正文。
- **触发条件**：严格模式判定误伤合法材料（新判据对一个按要求做全的任务仍红），或新判据让既有门无法开工；由 `p29-gate-author` 或主会话任一人触发，触发时保留原失败原件。
- **恢复动作**：改 `activated_at` → 重跑验收 1–7 中受影响的两条 → 把误伤材料的 id、缺口、判定人与恢复时间写进 `quality/evidence/converge/P9/rollback.md`。
- **恢复后要重算**：受影响的验收读数、`config` 的 `rollback_ref`、P7 的回归名；不重跑整卡审查（R1），只复验受影响面。
- **存量任务边界**：启用日只让新任务走严格判据；存量任务的生产读回仍走旧四件。回滚 `activated_at` 只影响新任务，不改变存量任务的旧判据；若要让存量任务也走严格判据，属另一次改动，不在本卡。
- **回滚失败的后果**：若新判据已写进 `check-stage-steps.mjs` 无法只靠配置关闭，由 `p29-gate-author` 撤回对应调用行并保留纯判断与读取器；责任人是本 Phase 写者，后果是 P10 要重读当前字节后再接第 3 步。

## 下一消费者拿什么继续？

- **下游**：主会话拿四个 `ORACLE-P29-*`、七条验收原件与两路审查原件，并入 spec 的 FR/AC 终稿，并在 `phases/index.md` 加本行；P7 把四个 oracle 收进回归网；P10 读 `intentConfirmationGaps` 并在第 3 步保留调用。
- **对手方**：P10 的 solution-research 作者｜拿 `solutionResearchGateGaps` 当前字节与 T003 的调用｜动作是重写内部字段时不删“先意图后草图”与“未调研先确认”。
- **残余与未闭环**：本任务材料在严格模式下有四处真实缺口（缺逐条确认、S7 无例外 ref、无 17 行表、S3/S7 结论不可解析）；本卡不追改历史任务，缺口 owner＝主会话，恢复条件＝另开包补材料或用户确认接受现状。启用日配置是过渡件：存量任务的生产读回仍走旧四件，新判据只对 `created_at >= 2026-12-14` 的新任务生效；这是明确的过渡上限，不是“闸已对存量变严”。到期日 `2026-12-31` 或所有存量任务收口后，由 `requirements-gate` owner 删除 `activated_at` 并强制 strict；删除前若要对存量任务的新动作生效，另开改动，不在本卡偷加。
- **未验证项**：八动作的“人真做过”与答复“用户真答过”不在机器面；`intent-confirmations.v1` 的 42 条真实批次尚未产生，T003 只能证明形状、四件、档位与引用绑定可判；这两项写进验收 3/6 的覆盖上限，不冒充已覆盖。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P29 需求发现闸` 节的 `FR-P29-001…003` 与 Appendix A（续）的 `AC-P29-001…007`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `src/requirements-gate/domain/requirements-gate-rule.mjs`、`runtime/stage/requirements-gate-evidence.mjs`、`config/requirements-gate.json`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`skills/task-breakdown/SKILL.md`、`docs/architecture/move-map.json`、`tests/contract/requirements-discovery-gate-content.test.mjs`、`tests/contract/make-decision-common-steps.test.mjs`（仅夹具）
- **依赖**: P24（同写 check-stage-steps.mjs，本卡在其后落盘）；P22（同写 skills/task-breakdown/SKILL.md 第 0 条）；阶段内 T001→T002→T003→T004 串行
- **写序（不当前置）**: 相邻的第 6–9 步门（包 5，P25）不写 checker，只作参考；checker 的写序 P24→P29→P30→P32→P38 见 `phases/index.md`「热文件 → 写序」。
- **消费者**: 主会话（spec 并入与索引行）、P27（回归网）、P30（第 3 步复用）
- **gate_cmd**: `npx --no-install vitest run tests/contract/requirements-discovery-gate-content.test.mjs`
- **oracle**: ORACLE-P29-ACTIONS；ORACLE-P29-IDENTITY；ORACLE-P29-CONFIRMATION；ORACLE-P29-COVERAGE；断言位置=人读协议＋p29-actions-judge（仅过渡、不作完成证据）；最终=`tests/contract/requirements-discovery-gate-content.test.mjs`（含 `{strict:true}` 入口）（T001 第一笔先落含四个标签的最小测试骨架，断言先红；未建前不得用「人读协议」冒充坏例真红）
- **evidence_path**: `planned: quality/evidence/build-code/P29/acceptance/index.json`
- **STOP**: 七个动作坏例任一仍绿、缺 `task.json` 仍走旧判据、同 producer/双向漏约束/超预算无 ref 仍绿、4 条卡或组级答复或四件缺件或档位缺档或顺序颠倒任一仍推进、缺 L28 或 S7 无 ref 仍绿、或既有 9＋1 基线新增失败名时，停对应任务；找该任务执行者修；基线红原件不删，其余安全工作继续
- **覆盖 AC**: AC-P29-001、AC-P29-002、AC-P29-003、AC-P29-004、AC-P29-005、AC-P29-006、AC-P29-007（七条）
- **Done**: 前置＝开工就绪表十一条机器命令有真实读数（九条开工前＋两条 T001 首笔后；基线测试按 `9 failed / 253 passed` 与 `1 failed / 71 passed` 记，不冒充 0）；`config/requirements-gate.json` 与四个 `ORACLE-P29-*` 由 T001 首笔落盘后复读，不作开工前提；完成条件＝验收 1–7 各有本次运行产生的原件与独立判词；验收 6 的当前材料严格模式必须红并点名四处缺口，不许用启用日绕成绿；人读项未执行时记 `incomplete`，不记为 Done

## 派发预算

- **各次派发做什么**：T001 由 `p29-gate-author` 写；T002/T003 由同一写者续做（同改 `requirements-gate-rule.mjs`、读取器与 `check-stage-steps.mjs`，串行）；T004 由 `p29-coverage-author` 写（同改纯判断与测试，并在 `move-map` 登记）；T001–T004 的坏例与好例由 `p29-test-reader` 跑；首卡六项由 `p29-card-reader` 回读。
- **哪一段与谁并行**：T002 与 T003 不并行（同文件）；T004 的 `move-map` 条目与测试可与 T003 的解释文字并行，但 T004 的判据要等 T003 落定；P10 不得与本 Phase 并行写 `check-stage-steps.mjs`。
- **超过预算写理由**：本卡不设次数上限；四组坏例是 R26–R28 的硬要求，不是加派。
- **审查材料**：外源 bundle 的 `source_refs` 必须给 `{ref, sha256}` 而不是裸字符串，否则审查者只能读 `unit_material`，本任务第一轮异源已因此把“来源不可核”列为覆盖限制；下一轮外源或复验必须带字节或可核 ref。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P29-001**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-001/verdict.p29-test-reader-3.md`）
- **AC-P29-002**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-002/verdict.p29-test-reader-3.md`）
- **AC-P29-003**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-003/verdict.p29-test-reader-3.md`）
- **AC-P29-004**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-004/verdict.p29-test-reader-3.md`）
- **AC-P29-005**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-005/verdict.p29-test-reader-3.md`）
- **AC-P29-006**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-006/verdict.p29-test-reader-3.md`）
- **AC-P29-007**：pass（证据：`quality/evidence/build-code/P29/acceptance/AC-P29-007/verdict.p29-test-reader-3.md`）
