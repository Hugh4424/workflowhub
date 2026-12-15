# Phase P25 — 规划第 6–9 步的真门

读者：本 Phase 的执行者（run-phase）、独立审查与测试、以及下一位接手 `stage-runtime.mjs` 的包作者。
本卡只写本 Phase 的实现增量；全局目标在 `spec.md`。**编号说明**：本卡内“P5”只指 20 包里的设计包，“P25”指交付 Phase；P1 已被 G1/skill-prune 占用。本卡不改 `phases/index.md`，也不动 `P1-skill-prune.md`。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`recordConfirmation`（`runtime/interface/human-confirm.mjs:305`）与 `enforceMakeDecisionDispatchGate`（`skills/decision-maker/scripts/dispatch.mjs:674`）。
- 首改路径：`runtime/interface/human-confirm.mjs` → `tools/cli/stage-runtime.mjs`（confirm 分支先，review-record 分支后）→ `skills/decision-maker/scripts/dispatch.mjs`；理由：后两道门都要读第一步写下的摘要。
- 判错动作：先跑 T001 的红读数（`acceptance/V0-red/`）；再按 T002–T005 逐条把对应 oracle 转绿；任何一条在改前就绿，停下写“该门可能已存在”，不删断言。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P5/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 5），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R16–R19，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句 |
| 开始前读什么？ | written | 锚点表（8 行） |
| 每个文件由谁改，先做什么？ | written | 九条路径＋共享文件串行表 |
| 每张任务卡怎么写？ | written | T001–T005（测试先行） |
| 这一 Phase 怎么验收？ | written | 验收 1–6，排在任务卡之后 |
| 怎么验证？ | written | 两个测试面与“证明上限” |
| 下一消费者拿什么继续？ | written | 交 P7 回归网作者与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 末验收 Phase 才填；P25 不是末验 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导、原答与原始读数都在 `quality/evidence/converge/P5/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：规划第 6–9 步第一次有“缺件就停”的真实拒绝——确认时由调用方读并记下每条材料的字节摘要；方向审只能对“这次确认过的那版骨架”开审，记录里两个摘要可回读；写派发件前必读那份确认与那份方向审回件（含全部 finding 的逐项处置），缺一件即 `exit 1` 且不建输出目录；第 8 步（细节审）写明“纳入”，并点名消费哪几项判据。
- **非目标**：不改 `tools/cli/check-stage-steps.mjs`（P4/P9/P10/P18/P19 写集）；不改 `runtime/review/review-record-route.mjs`；不新增 wh-review 材料键或改动方向审的 reveal 顺序；不改普通/小改动/根路线的派发与确认**行为**（规划确认的新字段只在规划分支出现）；不写 spec、不写 AC 终稿；不修复“规划步骤已完成”通道（见“已知不修”）。
- **与相邻 Phase 的区别**：P4（P24 卡）管规划第 2–5 步的门与 checker 机械面，并已计划给 `recordConfirmation` 加 refs 存在性校验；P6 管两个保存入口与确认入口的统一判定；**P25 只管第 6–9 步“读哪一版、缺件停不停、处置齐不齐”**；P7 把本包的四道拒绝收进能红也能绿的回归网；P11 把恒红变成有名字的基线。
- **依据**：
  - 包定义与写集：`quality/evidence/breakdown/package-context-pack.md:236-277`。
  - 需求 R16–R19：`quality/evidence/requirements/consolidated-42.md:304-307`；意图翻译 `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:195-241`。
  - 归档任务卡原句：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md:110`、`:112`、`:220`。
  - 现状三判与方案取舍：`quality/evidence/converge/P5/P5-converge.md` 第二节与第四节；两路审查与逐条处置：`quality/evidence/converge/P5/review/`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R16 | 「第 6 步方向审读这次骨架和问答原件，审失败如实记」（`consolidated-42.md:304`） | 展示件 `:195-205`；T007 `:220` | 方向审的输入与记录必须绑定“这次确认过的那版骨架＋同版问答原件（记录里可回读）”；审不了就写审不了，不拿建议替用户选择 | 规划主持人｜骨架确认后要跑方向审｜`stage-runtime review --action=record` 的规划方向分支｜看到记录里 `request.subject.planning_binding` 的确认 ref 与两个摘要；版本不符时是具名拒绝｜不做什么：不改 wh-review 材料键与 reveal 顺序（见“覆盖上限”第 1 条） | T003 |
| R17 | 「第 7 步写派发件前核第 5、6 步供件齐不齐」（`consolidated-42.md:305`） | 展示件 `:207-217`；T007 `:110` | 写 brief 之前先看：第 5 步骨架有没有真答、第 6 步回件/限制与**每一条** finding 的处置在不在；缺一件就不落正本、不建输出目录 | 规划主持人｜准备把包派给包作者之前｜`skills/decision-maker/scripts/dispatch.mjs`｜缺料时 `PLANNING_SUPPLY_UNMET`＋exit 1 且 `--out` 目录不存在；齐了 brief 首段带两份供件｜不做什么：不把“brief 生成成功”当“宿主已启动” | T004 |
| R18 | 「第 8 步细节审要么一起改，要么写明为什么排除、谁在哪核」（`consolidated-42.md:306`；答复原件缺失，见 `P5-clarify.md` Q1） | 展示件 `:219-229`；merged `:163-169` 记“用户已选纳入” | 按已登记的“纳入”写：细节审逐卡对照“谁/何时/失败信号”与 `skills/task-breakdown/SKILL.md#breakdown-method` 的五问；未提供的写覆盖限制并点名该卡；并写明“谁在哪核” | 读规划材料的人｜想知道第 8 步到底管不管新判据｜`steps.json` 第 8 步与 `planning/SKILL.md` 第 8 步｜看到同一句处置，不再靠猜｜不做什么：不改 detail 轨的五问与镜头 | T005 |
| R19 | 「第 9 步细节答复必须对当次细节，不能拿骨架那次顶替」（`consolidated-42.md:307`） | 展示件 `:231-241`；T007 `:112`、`:220` | 确认记录要说出“确认的是哪一版字节”；同版按展示字节的摘要判，不看 HEAD；骨架那次的答复不能顶细节（细节确认必须覆盖当次已存在的任务文件） | 规划主持人｜第二次确认细节之前｜`stage-runtime confirm` 的规划分支｜看到记录里每条材料的 `sha256`；缺覆盖时是具名拒绝｜不做什么：不加新 CLI 参数、不改 `head` 字段语义、不给非规划确认加必填 | T002 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

四道拒绝与三处句子都指回 R16–R19；指不到的一律不设计。本卡没有“为工具好跑而加”的 flag、schema 版本或新账本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删确认记录的 `material_bindings` → R19 的“按展示字节判同版”没有数据，退回看 HEAD，受损。
- 删 confirm 规划分支的覆盖拒绝 → “骨架答复顶细节”无判据，R19 只剩一句提醒，受损。
- 删 review 规划分支的 `planning_binding` → 记录说不出审了哪版，R16 只剩文字，受损。
- 删 `planningSupplyGaps` → 缺件仍能派出去，R17 不受任何阻拦，受损。
- 删第 8 步三处同句 → R18 回到“既没纳入也没排除”，受损。
- 删 `tests/contract/p25-planning-step-gates.test.mjs` → 四条坏例没有可复跑的拒绝证据，R16–R19 的“真被解决”无法演示，受损。

### 三、派发前先做内部调研（结论在 `P5-converge.md`，此处只留判词）

- **本来就有**：`{ref, sha256}` 材料解析与核验（`stage-runtime.mjs:1009`，注意只收相对 ref）、审查包的 `material_id`（`review-packet-identity.mjs`）、逐项处置校验器（`stage-review-disposition.mjs:16`，全仓 0 生产消费者）、stage 行的 `review_result_ref`（`stage-runtime.mjs:2733`）、`dispatch.mjs` 的上游证据门**已接受** `wh-review-result.v1` 的 `runtime_id`（`:99-131`）。
- **没接线**：上述零件没有一处接到规划第 6–9 步的出口；`review_result_ref` 写对了没人读；`section9_review`/`dispatch_authorization` 只核“文件存在”。
- **用错**：确认记录用 `head` 当版本信息，正是 R19 明说不能用的判法。
- **为什么不能只靠文字**：`check-stage-steps.mjs:420-427` 对目录声明只算导航（规划 `steps.json:107`、`:145` 声明的是 `quality/reviews/` 目录，第 9 步 `:166` 同理），写判据句不会让任何动作停下来。

### 四、明令禁止的形态

- 不新增材料键、不改方向审 reveal 顺序（确认答复属于“已定选择”，提前进包会破盲审）。
- 不新增第二套版本台账（不造 `material_revision`、不造快照对象、不新增确认 schema 文件）。
- 不设“warning 先跑一版”的中间态：一个门两套语义会留下第二套判法且无法证明“缺件真拦住”。
- 不把 checker 的绿灯当本包成果：本包只证明“坏例被拒、好例放行”。
- 不改普通/小改动/根路线的既有**记录形状**：`material_bindings` 只在规划分支写入；无绑定的调用保持原字段集（`human-confirmation-v3.test.mjs:20` 断言的就是原字段集）。
- 不在 `recordConfirmation` 里读文件：读字节、归一 ref、拒绝不可读一律放在 `stage-runtime` 的规划分支（P24 若已加存在性校验，本包只在其后加“摘要与版本”，不重复实现）。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `stage-runtime.mjs` confirm 规划分支（读字节、写 bindings、覆盖拒绝） | R19 | 删掉则同版无数据 | 保留 |
| `human-confirm.mjs` 接受调用方给的 `materialBindings`（条件写入） | R19 | 删掉则记录无处落摘要 | 保留 |
| `stage-runtime.mjs` review-record 规划分支（`planning_binding`） | R16 | 删掉则记录说不出审了哪版 | 保留 |
| `dispatch.mjs` 的 `planningSupplyGaps` | R17 | 删掉则缺件可派发 | 保留 |
| 第 8 步三处同句 | R18 | 删掉则第 8 步无处置 | 保留 |
| `tests/contract/p25-planning-step-gates.test.mjs` | R16–R19 | 删掉则无可复跑拒绝证据 | 保留 |

反向：R16–R19 逐条对回上表，无“漏源”。

## 这一 Phase 交出什么？

- **本 Phase 结果**：确认记录能说出“哪一版字节”（只在规划分支）；规划方向审只能对那一版开审，并在记录里留下确认 ref 与两个摘要；规划任务的 brief 前置门在缺确认、缺方向审、缺任一条 finding 的处置时 `exit 1` 且不建输出目录；第 8 步在方法、步骤表、消费者说明三处写同一句“纳入”。
- **本 Phase 成立条件（一条总判）**：把 `T002`–`T004` 的任何一处新增分支摘掉，对应的坏例必须恢复成“能派出去/能审下去/能写成已确认”；补回去必须重新被拒；普通路线旧夹具不变。
- **改动前**（可重算，前提：HEAD `55dc65c1`，读数见 `readiness/files.output`）：
  - `human-confirm.mjs` 363 行；`recordConfirmation` 只接受 `stage/decision/reply/materialRefs`，落 `material_refs`/`head`/`created_at`，从不读 ref；记录字段集被 `human-confirmation-v3.test.mjs:20` 精确断言。
  - `stage-runtime.mjs` 3118 行；`confirm` 分支只有 close-plan 特例（`:2902`）；`review-record` 分支不读确认记录，只把 `review_result_ref` 写进 stage 行（`:2733`）。
  - `dispatch.mjs` 942 行；`enforceMakeDecisionDispatchGate`（`:674`）核调研出口、拆包、`section9_review`、`dispatch_authorization` 的存在性，**不读**第 5/6 步供件；`verifyUpstreamEvidence`（`:68`）核“能读、有 `dispatch_id` 或 `wh-review-result.v1` 的 `runtime_id`、有 `observed_at`”。
  - 规划 `steps.json` 217 行；第 6/8 步证据声明是 `quality/reviews/` 目录（`:107`、`:145`），第 5/9 步是 `quality/evidence/human-confirmations/` 目录（`:85`、`:166`）；第 8 步无“纳入/排除”句（`grep '纳入\|排除'` 在 `steps.json` 与 `SKILL.md` 均为 0）。
- **改动后**：规划确认记录多一个条件字段（无绑定时不出现，旧字段集不变）；规划 confirm 多三道具名拒绝；规划方向审多一道版本门；规划 dispatch 多一道供件门（含未知路线 fail-closed）；第 8 步三处一句。
- **与相邻 Phase 的边界**：设计包 4（Phase P24）、设计包 6（Phase P26）、设计包 10（Phase P30）与 P25 共享文件，写序见 `phases/index.md`「热文件 → 写序」总表（本卡不复述一份）。串行口径：本包按总表顺序排在 Phase P24 **之后**，开工前重读前写者当前字节；若前写者尚未落盘，本包可以先落，但它们落盘的同一轮必须重跑本卡的受影响验收（先落不等于不必重读）。
- **主要风险与选中的走法**：
  - 旧调用方按旧形状调用规划确认/方向审 → 会红。处置不是加宽门：开工先跑三组旧夹具（普通 confirm、普通 dispatch `--check`、规划 dispatch 缺料）保原输出；规划路线的调用形状同步写进 `package-context.md` 与 `planning/SKILL.md`；红就是真实失败，不降级成 warning。
  - 任务类型读不到（`unknown`）时若默认放行，规划任务会被静默跳过；但一律 fail-closed 又会误伤没有类型声明的普通任务。处置：规划路线由“类型＝规划任务／显式 `flow: planning`／两个存在性字段同时给出”三者任一成立来判定；声明与已知类型冲突才 gap（`PLANNING_ROUTE_CONFLICT`），三者都不成立保持旧行为。
  - 第 7 步会续写 `prd.md` 与 `tasks/`，所以派发门**不以“当前工作树字节等于确认字节”为条件**；它只认三样不变的东西：确认文件本身、确认里记的骨架摘要、方向审记录里的同版声明。否则第 7 步第一包返回后就会自锁。
- **下一步**：T001 先落红；T002–T004 落门；T005 落句子与旧回归；再交 P7 收进回归网；主会话按本卡写 spec 增量。
- **动手前必读**：本卡“开始前读什么？”8 行；`P5-converge.md` 第四节（选中的 C 与被否替代）。
- **已知不修（必须随卡交付）**：规划第 6/8/9 步的 `completion_evidence` 仍指向目录，`check-stage-steps.mjs` 只认具名原件或唯一动态 ref（`:420-427`），因此这几步的“已完成”投影今天不可达。本包**不修**：修它要动 checker（P4/P9/P10/P18/P19 写集）并需要具名生产者。owner：主会话＋P7（回归网）／P11（基线）；P7 的接手动作是“回归里显式断言目录声明仍不可完成”，P11 的接手动作是“基线列出这三步”。本卡不把“门拒绝生效”写成“步骤变绿”。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数在 `quality/evidence/converge/P5/readiness/`，基线 commit `55dc65c1`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |
| `git -C <工作树> status --porcelain` | 0 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |
| `node --version` | 0 | `quality/tests/2026-12-13-040-readiness-p25-3.output` | 机器 | 计划负责人 |
| `wc -l skills/decision-maker/scripts/dispatch.mjs tools/cli/stage-runtime.mjs runtime/interface/human-confirm.mjs tools/cli/check-stage-steps.mjs workflows/make-decision/flows/planning/SKILL.md workflows/make-decision/flows/planning/steps.json runtime/review/stage-materials.json` | 0 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |
| `shasum -a 256 skills/decision-maker/scripts/dispatch.mjs tools/cli/stage-runtime.mjs runtime/interface/human-confirm.mjs workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-041-readiness-p25-5.output` | 机器 | 计划负责人 |
| `grep -n 'quality/reviews/' workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |
| `node tools/cli/check-stage-steps.mjs --stage=make-decision --task-path=<任务根> --material-root=<材料根>` | 1 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |
| `grep -rn 'validateReportableFindingDispositions' --include='*.mjs' . --exclude-dir=node_modules` | 0 | `quality/tests/2026-12-13-042-readiness-p25.json` | 人判 | 计划负责人 |

## 这一 Phase 给谁用，什么时候用？

`p25-planning-gate-runner`｜T002–T004 落盘后、准备把包交给包作者之前｜拿 `dispatch.mjs`、`stage-runtime.mjs` 两个分支与规划 `steps.json`｜缺确认/缺回件/缺处置/走错路线都会被具名拒绝，齐了才写出三份 brief｜不改 checker、不改普通路线的派发与确认记录形状。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/converge/P5/P5-converge.md` | 能力现状三判、选中的 C、被否替代、十一格卡、审查后修订 | 开工前 |
| `quality/evidence/converge/P5/P5-intent-gate.md` | R16–R19 的原句、来源与 R18 缺件 | 开工前 |
| `runtime/interface/human-confirm.mjs:305-330`（含 `ensureStorage` 在 `:208-250`） | 现有字段集、写记录顺序、目录先建的事实 | T001／T002 前 |
| `tools/cli/stage-runtime.mjs:1009-1100`、`:2598-2760`、`:2902-2915` | `{ref,sha256}` 解析（只收相对 ref）、`review-record` 分支与 stage 行写入、`confirm` 分支 | T002–T004 前 |
| `skills/decision-maker/scripts/dispatch.mjs:68-132`、`:674-705`、`:711-770`、`:897` | 上游证据门（已接受 `wh-review-result.v1`）、规划前置门、调用次序、写 brief 的时点 | T004 前 |
| `runtime/review/stage-review-disposition.mjs:16-33` | 逐项处置的四态、`accepted_risk` 需要真实答复、缺项口径 | T004 前 |
| `skills/wh-review/contracts/make-decision.md:23`、`:35` | 方向包“被审大纲 ref＋sha”的合同句；detail 的可选投影 | T003／T005 前 |
| `specs/clean-architecture-planning-verify-20261212/step-consumer-design.md:52-65` | 规划 11 步的“可判完成／失败反例”现状行（T005 要交同句，由主会话写） | T005 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/p25-planning-step-gates.test.mjs`
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P25/`（**由 T001 建**；本卡所有 `acceptance/<V#>/…` 都相对这个绝对路径读，不相对工作树；`readiness/` 在 `quality/evidence/converge/P5/readiness/`，是设计期读数，不混用）。
- **角色映射**：`p25-test-writer`＝T001、T005；`p25-confirm-writer`＝T002；`p25-review-writer`＝T003；`p25-dispatch-writer`＝T004；`p25-planning-gate-runner`＝本卡“给谁用”里的使用者（规划主持人在 T004 之后按新形状调用），不是写者。
- **修改**：`runtime/interface/human-confirm.mjs`、`tools/cli/stage-runtime.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`skills/wh-review/contracts/make-decision.md`、`skills/decision-maker/templates/package-context.md`
- **禁止改动**：`tools/cli/check-stage-steps.mjs`、`runtime/review/review-record-route.mjs`、`runtime/review/stage-materials.json`、`runtime/review/review-materials.mjs`、`workflows/make-decision/flows/{normal,small}/`、`workflows/make-decision/steps.json`、`core/task-close.mjs`、`tests/contract/human-confirmation-v3.test.mjs`、`tests/contract/narrow-tool-human-confirm.test.mjs`、`phases/index.md`、`P1-skill-prune.md`、`specs/<task>/spec.md`、任何 `specs/archive/` 与历史证据。
- **配套调整（不由本 Phase 写）**：`specs/<task>/step-consumer-design.md` 规划第 8 步行同句——owner 主会话（材料正本单写主），T005 交出待插入的原文。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `runtime/interface/human-confirm.mjs` | `recordConfirmation` 接受可选 `materialBindings`（形状校验，**有才写**，无则保持原字段集） | T002 | `stage-runtime` confirm 分支 | 现有字段集与冻结测试 |
| `tools/cli/stage-runtime.mjs`（confirm 分支） | 规划确认：唯一归一 helper、读字节、写 bindings、至少一条、覆盖（只对已存在任务文件）、三类具名拒绝 | T002 | 规划主持人、T004 的门 | T002 的 bindings |
| `tools/cli/stage-runtime.mjs`（review-record 分支） | 规划方向审：`planning_binding` 必填、骨架摘要与确认一致、`request.subject.planning_binding` 注入 | T003 | 规划主持人、T004 的门 | T002 的确认记录 |
| `skills/decision-maker/scripts/dispatch.mjs` | `planningSupplyGaps`：按确认 ref 选确认、审记录版本、全部 finding 处置、未知路线 fail-closed；早于写 brief | T004 | 规划主持人、P7 回归网 | T002／T003 的记录形状 |
| `workflows/make-decision/flows/planning/steps.json` | 第 6/7/8/9 步 `observable_result` 补判据句 | T005 | checker 的 `result` 面、读者 | R16–R19 原句 |
| `workflows/make-decision/flows/planning/SKILL.md` | 第 6/8/9 步各补一句（含第 8 步“纳入”） | T005 | 规划主持人、审查者 | 同上 |
| `skills/wh-review/contracts/make-decision.md` | 一句：规划方向审记录必须带 `request.subject.planning_binding` | T003 | 审查者、P7 | T003 的实现 |
| `skills/decision-maker/templates/package-context.md` | 增加可选 `review_dispositions`（形状与路径见 T004；缺则只对“有 findings”的情形报缺） | T004 | 规划主持人 | T004 的门 |
| `tests/contract/p25-planning-step-gates.test.mjs` | 五个 oracle 的正反例（**首写先红**） | T001 首写、T005 补旧回归 | `npm run check`、P7 | T002–T005 的实现 |

- **共享文件串行表（后写者开工前重读前写者当前字节）**：

| 文件 | 前写者 | 本包（后写者）的分工 | 完工前必做 |
| --- | --- | --- | --- |
| `tools/cli/stage-runtime.mjs` | P4（P24 卡）、P6、P19 | 只加 confirm 与 review-record 的规划分支 | 重读当前字节，按函数边界插入 |
| `runtime/interface/human-confirm.mjs` | P4（P24 T004 计划加 refs 存在性校验） | 只加条件字段 `materialBindings` 与形状校验；存在性由 P24 的分支负责，本包不重复 | 若 P24 已落存在性校验，本包只在其后加摘要 |
| `workflows/make-decision/flows/planning/steps.json` | P2、P4、P16 | 只改第 6/7/8/9 步 `observable_result` | 重读四步当前文本，不删别人的字段 |
| `workflows/make-decision/flows/planning/SKILL.md` | P4（P24 T001–T004） | 只改第 6/8/9 步段落各一句 | 重读段落，按原句式插入 |
| `skills/wh-review/contracts/make-decision.md` | P18（合同面） | 只加一句记录形状 | 重读合同，不改既有条款编号 |

- **读集**：上文“开始前读什么？”8 行，加七个被改文件的当前全文。
- **定序写主**：T001（测试先行）→ T002 → T003 → T004 → T005；同一时刻一个持笔者。
- **接口符号清单**：`recordConfirmation`（签名不变，可选 `materialBindings`）、`enforceMakeDecisionDispatchGate`（内部追加）、`readTaskTypeFromDecisionLog`（只读复用）、`validateReportableFindingDispositions`（只读复用）。不改公共七类行为的名字与动作名。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本卡不存进度值。

## 每张任务卡怎么写？

### 任务 1：先把五条坏例写成红的

为什么做：没有坏例，分不清“门装上了”和“门从来没红过”；现在的排期把测试放在实现之后，首条验法在实现时根本跑不了。
谁在什么时候用：`p25-test-writer`｜本 Phase 第一件事｜拿新测试文件与五组夹具｜看到五条断言在改前实现上至少三条红，读数已落盘｜不改实现、不改冻结测试。
交付什么：`tests/contract/p25-planning-step-gates.test.mjs`：`ORACLE-P25-CONFIRM-BINDING`、`ORACLE-P25-CONFIRM-SCOPE`、`ORACLE-P25-REVIEW-VERSION`、`ORACLE-P25-DISPATCH-SUPPLY`、`ORACLE-P25-STEP8-SENTENCE` 的失败断言先落地；夹具用 `mkdtemp` 造任务根（含 `task.json`、`facts.jsonl`、`quality/evidence/`）与工作树；改前红读数存 `acceptance/V0-red/`。
不做什么：不改实现文件；不改 `narrow-tool-human-confirm.test.mjs`／`human-confirmation-v3.test.mjs`（冻结）；不把测试写进 `run-checks` 白名单命令表。
前置：无（改前 HEAD `55dc65c1`）。
怎么做：每个 oracle 先只写“期望的行为”断言（不看实现），跑一次留红；夹具里预建确认目录，避免目录创建干扰计数。
怎么验收：验收 1–6 的机器面由本文件承担；本任务的完成条件是**红读数**，不是绿；某条在改前已绿，另记一条“该门可能已存在”并把读数留档，不删断言。
证据：`acceptance/V0-red/`。
下游（含何时停）：T002–T005 逐步把对应 oracle 转绿；某条在改前就绿 → 停下写清“该门可能已存在”，不删断言。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-16–R-19；spec 编号：FR-P25-001、FR-P25-002、FR-P25-003、FR-P25-004；AC-P25-001、AC-P25-002、AC-P25-003、AC-P25-004、AC-P25-005、AC-P25-006；本卡验收 1–6
- **输入**: HEAD `55dc65c1`；`tests/contract/narrow-tool-human-confirm.test.mjs` 与 `human-confirmation-v3.test.mjs` 的夹具形状；本卡验收 1–6
- **文件 / 符号**: 新建 `tests/contract/p25-planning-step-gates.test.mjs`；五个 `ORACLE-P25-*` 标签；证据根目录 `quality/evidence/build-code/P25/`；符号：ORACLE-P25- 等标签
- **动作**: 建证据根 → 写五组失败断言 → 跑红 → 存读数
- **使用场景**: `p25-test-writer`｜开工第一件｜新测试文件（`tests/contract/p25-planning-step-gates.test.mjs`）｜看到至少三条红｜不改实现
- **输出 / 失败**: 输出测试与红读数；失败信号是五条都绿（说明断言跟着实现写）
- **边界 / 禁止改动**: 实现文件、冻结测试、`vitest.config.mjs`
- **依赖**: 无
- **测试层级 / 技能**: 合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: `mkdtemp` 任务根＋工作树；夹具含一条确认记录、一条方向审记录、`prd.md` 与 `tasks/T001-a.md`
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs --reporter=dot`
- **预期退出码**: RED 1（红是交付物，本任务期望非 0）；GREEN 0（T002 转绿后）
- **RED 目标失败**: 失败断言：至少 ORACLE-P25-CONFIRM-BINDING、ORACLE-P25-REVIEW-VERSION、ORACLE-P25-DISPATCH-SUPPLY 三条红
- **GREEN 判定器**: ORACLE-P25-CONFIRM-BINDING；不在本任务；由 T002–T005 分别转绿
- **证据**: `acceptance/V0-red/`
- **覆盖上限**: 红断言只证明“现在的实现不做这件事”，不证明新门设计正确
- **停止 / 恢复**: 某断言在改前已绿 → 记“该门可能已存在”并保读数，不删
- **完成**: 前置＝证据根已建；完成条件＝至少三条红读数落盘＋测试文件只 import 真实模块

### 任务 2：确认时由调用方读并记下“你看到的那一版”

为什么做：`recordConfirmation` 只存 `material_refs` 与 `head`，路径从不读；`head` 恰是 R19 禁止的判法；但**不能**在 `recordConfirmation` 里对所有调用读 ref——冻结测试与 close 授权传的是相对/带片段的 ref。
谁在什么时候用：`p25-confirm-writer`｜T001 之后、第一次规划确认之前｜拿 `human-confirm.mjs` 与 `stage-runtime` confirm 分支｜看到规划确认记录里多了 `material_bindings`；缺覆盖时是具名拒绝｜不改非规划调用的字段集与行为。
交付什么：

1. `recordConfirmation` 接受可选 `materialBindings`（数组，元素 `{ref: 绝对路径, bytes: 非负整数, sha256: 64 位小写十六进制}`）：把它加进 `fields` 的允许键表（现在只允许 `stage/decision/reply/materialRefs`），在**入参校验段**做形状校验，形状错即 `INVALID_MATERIAL_BINDINGS`，在任何目录创建与 `currentHead` 之前拒；**有才写**记录键，无则记录字段集与今天完全一致。
2. `stage-runtime` confirm 规划分支（`stage === "make-decision"`）：
   - 唯一归一 helper `resolveMaterialRefPath({ref, taskRoot, worktreeRoot})`（从 `runtime/interface/human-confirm.mjs` 导出，T004 共用）：`quality/**` → 任务根，其余 → 工作树根；拒 `..`、NUL 与归一后越界；归一结果写进 `materialBindings.ref`（绝对）；
   - 规划确认至少一条绑定 → 否则 `CONFIRMATION_MATERIAL_REQUIRED`；
   - 每条 ref 必须能读、普通文件、单链接 → 否则 `CONFIRMATION_MATERIAL_UNREADABLE`；
   - **覆盖规则的触发条件只有一条：材料根里已经有 `tasks/T*.md`**（不解析地图，免得两人各读一套）。
     - 没有任务文件 → 是第 5 步骨架周期，只要求“至少一条绑定＋能读”；地图里标“待建”的路径不影响。
     - 已有任务文件 → 是细节周期，本次确认必须绑定**工作树 `prd.md` ＋ 每个已存在的 `tasks/T*.md`**；缺任一 → `CONFIRMATION_MATERIAL_SCOPE`（列出缺的文件）。
     - 这样“把骨架那次的证据区 refs 原样再提一次”会被挡住，也不依赖地图格式。
不做什么：不加 CLI 参数；不改记录文件名/目录；不改 `git-authorize` 与 `core/task-close.mjs` 的读法；不要求旧记录回填；不在 `recordConfirmation` 里读文件（P24 若已加存在性校验，本包不重复）。
前置：T001。
怎么做：先把字段形状校验放进 `recordConfirmation` 的入参校验段（与现有 `INVALID_MATERIAL_REFS` 并列，且在 `currentHead` 与 `ensureStorage` 之前），再把归一/读字节/覆盖判定放进 `stage-runtime` confirm 分支（close-plan 特例之前不拦截它），错误码写在抛出点。
怎么验收：验收 1、2。
证据：`acceptance/V1-binding/`、`acceptance/V2-scope/`。
下游（含何时停）：T003 读确认记录的绑定；旧调用方给相对/不存在 ref 时**不报错**（保持旧行为），只有规划分支归一失败才停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-19；`P5-converge.md` C.1；spec 编号：FR-P25-004；AC-P25-001、AC-P25-002；本卡验收 1、2
- **输入**: `runtime/interface/human-confirm.mjs:305-330`；`tools/cli/stage-runtime.mjs:2902-2915`；`human-confirmation-v3.test.mjs:20`（字段集断言）
- **文件 / 符号**: `recordConfirmation`（可选 `materialBindings`）；`stage-runtime` 私有归一 helper 与规划 confirm 分支；文件 `runtime/interface/human-confirm.mjs`、`tools/cli/stage-runtime.mjs`；符号：`recordConfirmation`、`materialBindings`
- **动作**: 形状校验（写前）→ 归一 → 读字节 → 覆盖判定 → 条件写字段
- **使用场景**: `p25-confirm-writer`｜规划确认｜`stage-runtime confirm`（`runtime/interface/human-confirm.mjs`）｜看到绑定摘要或具名拒绝｜不改非规划字段集
- **输出 / 失败**: 输出确认记录；失败信号是 ref 读不到仍写记录、缺覆盖仍放行、非规划记录多出字段
- **边界 / 禁止改动**: `check-stage-steps.mjs`、`review-record-route.mjs`、`core/task-close.mjs`、冻结测试、普通/小改动/根路线行为
- **依赖**: T001
- **测试层级 / 技能**: 合同测试
- **场景 / 夹具或服务**: 正常＝证据区展品 1 条＋工作树 1 条；反向＝不存在路径、目录、越界、细节确认缺任务文件、只给工作树 prd 无任务文件、第 5 步骨架含“待建”路径（应通过）
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P25-CONFIRM-BINDING 与 ORACLE-P25-CONFIRM-SCOPE（T001 已写红）
- **GREEN 判定器**: ORACLE-P25-CONFIRM-BINDING；上述两条转绿；断言位置=`tests/contract/p25-planning-step-gates.test.mjs`
- **证据**: `acceptance/V1-binding/`、`acceptance/V2-scope/`
- **覆盖上限**: 只证明“确认时读到的字节被记下”；**不证明这些字节就是宿主展示给用户的字节**（展示发生在宿主，没有捕获；见“证明上限”与 `P5-converge.md` 的残余风险）
- **停止 / 恢复**: 旧调用方形状无法归一、或 P24 已落的存在性校验与本包冲突时停在本卡，先与 P24 持笔人对齐错误码；恢复后只重跑受影响验收
- **完成**: 前置＝T001 红读数在；完成条件＝两个 oracle 绿＋V1/V2 各有原件＋`human-confirmation-v3.test.mjs` 与 `narrow-tool-human-confirm.test.mjs` 仍绿

### 任务 3：方向审只能对那一版开审

为什么做：`steps.json` 第 6 步没有“读回本次骨架与同版问答”的判据；审查记录的 `subject` 能保留，但没人往里写“审的是哪一版、对着哪次确认”。
谁在什么时候用：`p25-review-writer`｜T002 之后、跑方向审之前｜拿 `stage-runtime review --action=record` 的规划方向分支｜看到版本不符时是具名拒绝、版本相符时记录里确认 ref 与两个摘要可回读｜不改材料键与 reveal 顺序。
交付什么：规划方向审请求必须给 `planning_binding: {confirmation_ref, outline_ref}`（均为任务根相对路径）；读该确认记录，要求它的 `material_bindings` 含 `outline_ref`（同一归一 helper 转绝对后比较）且 `materials.convergence_outline` 为 `{ref: outline_ref, sha256: 该绑定的 sha}`；不符即 `PLANNING_REVIEW_VERSION_MISMATCH`（声明值不符）或 `PLANNING_REVIEW_INPUT_MISSING`（缺字段/确认读不到），不派 provider、不落记录；通过后在 `request.subject.planning_binding` 写 `{confirmation_ref, confirmation_sha256, outline_ref, outline_sha256}`；`skills/wh-review/contracts/make-decision.md` 加一句记录形状。
不做什么：不新增材料键（确认答复不进包）；不改 reveal 顺序；不改 `recordSimpleReviewRequest` 的 schema；不在请求里剥离前就派发。
前置：T002；T001 的 `ORACLE-P25-REVIEW-VERSION`。
怎么做：在 `recordTaskReview` 的 `request.materials` 解析之后、调用 `recordSimpleReviewRequest` 之前插入判定；`planning_binding` 在调 runner 前从 `request` 上剥离，只让 `subject` 进记录；错误码分两类：输入缺失 vs 版本不符。
怎么验收：验收 3（两个坏例：声明值差一字符；真改文件字节由既有解析器拒，期望码如实写 `TASK_FILE_INVALID`）。
证据：`acceptance/V3-version/`。
下游（含何时停）：T004 从记录里读 `planning_binding`；审查真的不可用时记录 `status=unavailable` 照落，T004 允许放行但必须带限制行。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-16；`P5-converge.md` C.2；spec 编号：FR-P25-001；AC-P25-003；本卡验收 3
- **输入**: `stage-runtime.mjs:2598-2760`；`review-record-route.mjs:331`；`skills/wh-review/contracts/make-decision.md:23`
- **文件 / 符号**: `recordTaskReview` 私有判定；文件 `tools/cli/stage-runtime.mjs`、`skills/wh-review/contracts/make-decision.md`；符号：`recordTaskReview`
- **动作**: 读确认 → 比骨架摘要 → 注入 `subject` → 不符即拒
- **使用场景**: `p25-review-writer`｜规划方向审｜`review --action=record`（`tools/cli/stage-runtime.mjs`）｜看到版本拒绝或可回读的两摘要｜不改材料键
- **输出 / 失败**: 输出审查记录；失败信号是版本不符仍派 provider、记录里没有规划绑定
- **边界 / 禁止改动**: `review-record-route.mjs`、`stage-materials.json`、`review-materials.mjs`
- **依赖**: T002
- **测试层级 / 技能**: 合同测试；`skills/wh-review/SKILL.md` 的入口形状
- **场景 / 夹具或服务**: 正常＝骨架摘要一致；反向＝声明值差一字符、真改文件字节（旧解析器拒）、缺 `planning_binding`、确认属另一任务
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P25-REVIEW-VERSION
- **GREEN 判定器**: ORACLE-P25-REVIEW-VERSION 转绿；断言位置=同上
- **证据**: `acceptance/V3-version/`
- **覆盖上限**: 只证明“审的字节＝确认的字节”；不证明审查者读过问答原件（见“证明上限”第 1 条），也不证明审查质量
- **停止 / 恢复**: provider 不可用时记录 `unavailable` 并保留真实原因，不停本卡
- **完成**: 前置＝T002 绿；完成条件＝oracle 绿＋V3 四条原件＋合同句可 grep

### 任务 4：派发前读两份供件与全部处置

为什么做：`enforceMakeDecisionDispatchGate` 只核调研出口、拆包与两个文件存在性，不读第 5 步确认与第 6 步回件，所以缺料也能把包派出去；任务类型读不到时还会被默认放行。
谁在什么时候用：`p25-dispatch-writer`｜T003 之后、规划任务写 brief 之前｜拿 `dispatch.mjs`｜缺料时 `PLANNING_SUPPLY_UNMET`＋exit 1、`--out` 目录不存在；齐了 brief 首段带两份供件｜不改非规划路线的派发。
交付什么（只对 make-decision 上下文、且任务类型为“规划任务”或不可判时）：

1. **路线判定**（三条并列，任一成立即规划路线）：① 任务类型经 `readTaskTypeFromDecisionLog` 读到 `"规划任务"`；② 上下文包显式声明 `planning` 为真（推荐新形状 `flow: "planning"`，写进 `package-context.md`）；③ `ctx.section9_review` 与 `ctx.dispatch_authorization` 同时给出。冲突规则：任务类型是**其它已知类型**却又声明了规划 → `PLANNING_ROUTE_CONFLICT`；任务类型 `unknown` 但声明了规划 → 按声明跑门（不因声明缺失把规划任务放过去）；三者都不成立 → 不跑本门、保持旧行为（**普通任务即使没有任务类型声明也不会被挡**，验收 6 有该夹具）。
2. **确认选择**：不取“最近一条”，而是取方向审记录 `request.subject.planning_binding.confirmation_ref` 指定的那一条；该确认必须 `stage=make-decision`、`reply` 非空、`material_bindings` 含 `outline_ref`。路径比较走**共享归一 helper**（由 `runtime/interface/human-confirm.mjs` 导出 `resolveMaterialRefPath({ref, taskRoot, worktreeRoot})`，`stage-runtime` 与 `dispatch.mjs` 共用，不各写一套）；两个摘要逐字比较：`confirmation_sha256 === sha256(确认文件当前字节)`、`outline_sha256 === 该确认里 outline_ref 那条绑定的 sha`，不等即 `PLANNING_SUPPLY_CONFIRM_DRIFT`。
3. **回件选择**：从 `quality/reviews/*.json` 里找 `version=wh-review-result.v1`、`task_id` 相符、`review_track=direction`、`request.subject.planning_binding` 与确认对得上的记录；多条候选 → `PLANNING_SUPPLY_REVIEW_AMBIGUOUS`（不取最新也不取第一份）；一条都没有 → `PLANNING_SUPPLY_UNMET`。
4. **逐项处置**：该记录 `findings` 非空时，`ctx.review_dispositions` 必须给一份处置原件，形状 `{review_ref, items:[{finding_id, status, original_fact, source, consequence, next_action}], authorized_risk_finding_ids?, user_reply?:{finding_id, reply, reply_ref}}`。调用点做字段映射（原件 snake_case → 校验器 camelCase：`items→dispositions`、`authorized_risk_finding_ids→authorizedRiskFindingIds`、`user_reply→userReply`），再交既有 `validateReportableFindingDispositions` 判；`missing_items` 非空即 gap（含 minor；`accepted_risk` 缺真实答复同样 gap）。
5. **审不了的情形**：方向审 `status ∈ {unavailable, incomplete}` 允许放行，但 executor brief 首段必须写 `第 6 步方向审：<status>（<error.code>）；覆盖限制见 <ref>`；不得写成通过。
6. **brief 首段两行**：`第 5 步确认：<ref>（sha256 <…>）`、`第 6 步方向审：<ref>（<status>）`。
7. **执行次数**：门在每次写 brief 前都跑，但只认上面三样**版本固定**的事实；**不比较工作树 `prd.md`/`tasks/` 的当前字节**（第 7 步会合法续写），因此不会自锁。
8. `package-context.md` 增加可选 `review_dispositions` 字段与上述形状示例。
不做什么：不改 `verifyUpstreamEvidence` 的既有判据；不给非规划任务加要求；不引入“只 warning”开关；不新增处置账本（处置原件是这一道门的输入，正本由主会话写）；不扩大原 `frontmatter-consumption` 的其余证据——它们今天由既有两个存在性检查（`section9_review`、`dispatch_authorization`）承担，本包保持原样（owner：P4／P2 若日后要加判据）。
前置：T002、T003；T001 的 `ORACLE-P25-DISPATCH-SUPPLY`。
怎么做：复用 `readTaskTypeFromDecisionLog`、`readTaskFacts`（只用于读 stage 行作诊断，不作版本判据）、`validateReportableFindingDispositions`；所有 gap 在 `publishBriefs` 之前抛出；brief 渲染处只加两行。
怎么验收：验收 4（五种坏例＋两种正例：齐料；确认后 prd 被续写仍可派）。
证据：`acceptance/V4-dispatch/`。
下游（含何时停）：P7 收进回归网；若 `review_dispositions` 的路径约定与主会话不一致，停在本卡问主会话一次（本卡推荐：任务根相对路径 `quality/evidence/reviews/<slug>-dispositions.json`）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-17；`P5-converge.md` C.3；spec 编号：FR-P25-002；AC-P25-004；本卡验收 4
- **输入**: `dispatch.mjs:674-705`、`:711-770`、`:897`；`stage-review-disposition.mjs:16-33`；`stage-runtime.mjs:2733`；`stage-content-contracts.mjs:35`
- **文件 / 符号**: `enforceMakeDecisionDispatchGate` 内新增 `planningSupplyGaps`；文件 `dispatch.mjs`、`skills/decision-maker/templates/package-context.md`；符号：`enforceMakeDecisionDispatchGate`、`planningSupplyGaps`
- **动作**: 判路线 → 按确认 ref 选确认 → 选方向审记录 → 判全量处置 → 抛 gap 或渲染两行
- **使用场景**: `p25-dispatch-writer`｜规划派发前｜`dispatch.mjs`｜看到 `PLANNING_SUPPLY_UNMET` 与 `--out` 不存在｜不改其它路线
- **输出 / 失败**: 输出三份 brief 或拒绝；失败信号是缺料仍写 brief/建目录、未知路线静默放行、minor finding 无处置仍过
- **边界 / 禁止改动**: `check-stage-steps.mjs`、`stage-materials.json`、普通/小改动/根路线的上下文形状
- **依赖**: T003
- **测试层级 / 技能**: 合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 正例＝齐料、确认后 prd 续写；反例＝缺确认、缺回件、确认文件被改、缺一条 minor 处置、accepted_risk 缺答复、任务类型 unknown、多条方向审记录
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P25-DISPATCH-SUPPLY
- **GREEN 判定器**: ORACLE-P25-DISPATCH-SUPPLY；同上转绿
- **证据**: `acceptance/V4-dispatch/`
- **覆盖上限**: 只证明“缺件不写 brief”；不证明包作者真的开工（宿主派发不在本包）
- **停止 / 恢复**: 旧夹具（普通任务）被误挡时停在本卡改判定条件并保原输出
- **完成**: 前置＝T003 绿；完成条件＝oracle 绿＋V4 七种情形各一份原件＋普通路线三组旧夹具无回归

### 任务 5：第 8 步写一句能判的“纳入”，并跑旧回归

为什么做：T007 的改动点写“第 2–7、9 步”，第 8 步既没纳入也没写排除，读者只能猜；`steps.json` 第 8 步也没有“消费哪几项判据、谁在哪核”的句子。
谁在什么时候用：`p25-text-writer`｜T004 之后｜拿三份材料与两组旧夹具｜看到同一句处置、旧路线不变｜不改细节审的五问与镜头。
交付什么：同一句写进三处（第 8 步“纳入”，点名消费“谁/何时/失败信号”与 `skills/task-breakdown/SKILL.md#breakdown-method` 的五问，写明“由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/` 的 detail 回件；材料未提供的写覆盖限制并点名该卡”）：`planning/steps.json` 第 8 步 `observable_result`、`planning/SKILL.md` 第 8 步、以及交主会话同批写入 `step-consumer-design.md` 规划第 8 行的**待插入原文**；同时给第 6/7/9 步补判据句（第 6 步“读回本次骨架与同版问答”、第 7 步“缺供件即停”、第 9 步“不能用骨架答复代替，按展示字节摘要判同版”）。
不做什么：不改第 8 步的审查轨、五问、镜头；不改 `step-consumer-design.md`（主会话单写主）；不动冻结测试。
前置：T004。
怎么做：先写一句能判的话，再逐处落到同字；三处用 `grep -F` 复核同句；同时跑三组旧夹具（普通 confirm、普通 dispatch `--check`、`stage-risk-acceptance`）保原输出。
怎么验收：验收 5、6。
证据：`acceptance/V5-sentence/`、`acceptance/V6-regression/`。
下游（含何时停）：主会话按待插入原文更新消费者说明；若三处无法同字（格式约束），停在本卡并把差异写清，不各写一版。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: R-18、R-17 的边界；`P5-clarify.md` Q1 选项 A；spec 编号：FR-P25-003、FR-P25-002、FR-P25-004；AC-P25-005、AC-P25-006；本卡验收 5、6
- **输入**: `planning/steps.json:138-156`；`planning/SKILL.md:109-117`；`step-consumer-design.md:63`；`tests/contract/narrow-tool-human-confirm.test.mjs`、`tests/contract/p7-dispatch-routes.test.mjs`、`tests/stage-risk-acceptance.test.mjs`
- **文件 / 符号**: 第 8 步 `observable_result` 与 SKILL 正文；文件 `planning/steps.json`、`planning/SKILL.md`；符号：`observable_result`
- **动作**: 写一句 → 三处同字 → `grep -F` 复核 → 跑旧回归
- **使用场景**: `p25-text-writer`｜第 8 步处置｜三份材料（`planning/steps.json`）｜看到同一句、旧夹具不变｜不改五问
- **输出 / 失败**: 输出三处同句与旧回归输出；失败信号是只改一处、或旧路线被误挡
- **边界 / 禁止改动**: detail 轨合同、`check-stage-steps.mjs`、`step-consumer-design.md`、冻结测试
- **依赖**: T004
- **测试层级 / 技能**: 文本断言＋旧回归；`skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝三处可 grep；反向＝删任一处
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/stage-risk-acceptance.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P25-STEP8-SENTENCE 必须先红
- **GREEN 判定器**: ORACLE-P25-STEP8-SENTENCE；该 oracle 转绿＋三份旧测试绿
- **证据**: `acceptance/V5-sentence/`、`acceptance/V6-regression/`
- **覆盖上限**: 只证明“句子在、同字、旧路线不变”；不证明细节审真的按它审
- **停止 / 恢复**: 用户答复改成“排除”时停在本卡，只改本条与验收 5
- **完成**: 前置＝T004 绿；完成条件＝oracle 绿＋三处 grep 读数＋旧回归三命令绿

## 这一 Phase 怎么验收？

每条只写本包可判的条件，不写 AC 终稿编号（AC 由主会话并入 spec 时定）。

### 验收 1（R19 记录侧）：确认时记下字节身份

- **怎么验**：`p25-ac1-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-001/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-001/`。
- **怎样算通过**：规划确认记录含 `material_bindings`，每条 `{ref, bytes, sha256}` 与 `shasum -a 256 <ref>` 一致；非规划确认记录的字段集仍恰为 `stage/decision/reply/material_refs/head/created_at`。
- **什么条件停手**：ref 不存在仍写出记录；或非规划记录多出字段；或 `material_bindings` 形状错却落盘。
- 反例：给一条不存在路径作 `materialRefs` 跑规划分支 → 退出非 0、错误码 `CONFIRMATION_MATERIAL_UNREADABLE`，且确认目录内 `*.json` 文件名前后快照相等（不是目录条目数）。
- **证据是哪一份**：`acceptance/V1-binding/bad-missing-ref.output`、`acceptance/V1-binding/bad-fieldset.json`、`acceptance/V1-binding/good-bindings.json`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-001/`。
- **谁判**：`p25-ac1-judge`（未参与实现的独立测试者）；证明哪条：R19。

### 验收 2（R19 规划侧）：细节答复不能拿骨架那次顶

- **怎么验**：`p25-ac2-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-002/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-002/`。
- **怎样算通过**：材料根只有证据区展品、没有 `tasks/T*.md` 时（第 5 步骨架周期）给两条证据区 ref → 通过；材料根已有一个 `tasks/T001-a.md` 时给 `prd.md`＋该任务文件 → 通过。
- **什么条件停手**：已有任务文件但只给证据区展品（骨架那次 refs 原样重提）仍通过；或只给 `prd.md` 缺任务文件仍通过。
- 反例两条：① 已有 `tasks/T001-a.md`，把第 5 步的 `materialRefs` 原样再提交一次 → `CONFIRMATION_MATERIAL_SCOPE`；② 已有 `tasks/T001-a.md`，只给工作树 `prd.md` → 同上，错误信息列出 `tasks/T001-a.md`。
- **证据是哪一份**：`acceptance/V2-scope/bad-reused-outline-refs.output`、`acceptance/V2-scope/bad-missing-task.output`、`acceptance/V2-scope/good-outline-cycle.json`、`acceptance/V2-scope/good-detail.json`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-002/`。
- **谁判**：`p25-ac2-judge`（未参与实现的独立测试者）；证明哪条：R19。

### 验收 3（R16）：方向审只能对那一版

- **怎么验**：`p25-ac3-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-003/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-003/`。
- **怎样算通过**：`convergence_outline` 的 `sha256` 与确认记录里同 ref 的绑定 sha 相等 → 通过；记录的 `request.subject.planning_binding.confirmation_sha256` 等于 `shasum -a 256 <确认文件>`，`outline_sha256` 等于骨架摘要。
- **什么条件停手**：声明值差一个字符仍派 provider；或缺 `planning_binding` 仍落记录。
- 反例两条（每条都要给出三个观察点：错误码、provider 调用数、`quality/reviews/` 新文件数）：① 请求里声明的 sha 末位改 `0` → `PLANNING_REVIEW_VERSION_MISMATCH`、provider 0、新文件 0；② 真改骨架文件一个字节而请求仍带确认时 sha → 既有解析器拒，期望码如实写 `TASK_FILE_INVALID`、provider 0、新文件 0（本卡不把它包装成规划码，免得两套语义）。
- **证据是哪一份**：`acceptance/V3-version/bad-declared-sha.output`、`acceptance/V3-version/bad-file-drift.output`、`acceptance/V3-version/good-subject.json`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-003/`。
- **谁判**：`p25-ac3-judge`（未参与实现的独立测试者）；证明哪条：R16。

### 验收 4（R17）：缺一件就不写 brief

- **怎么验**：`p25-ac4-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-004/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-004/`。
- **怎样算通过**：确认＋方向审（含两摘要）＋全部 finding 的处置齐 → 三份 brief 写出，executor brief 首段含“第 5 步确认：`<ref>`（sha256 `<…>`）”与“第 6 步方向审：`<ref>`（`status`）”两行；确认后 `prd.md` 被第 7 步续写，再派第二个包 → 仍通过。
- **什么条件停手**：缺任一供件仍写出 brief 或仍创建 `--out` 目录；声明了规划却走别的已知任务类型仍放行；minor finding 无处置仍过。
- 反例：删掉确认记录 → `PLANNING_SUPPLY_UNMET`＋exit 1，且 `--out` 目录不存在（`test -d` 退出非 0）；上下文声明 `flow: "planning"` 而任务类型写“普通任务” → `PLANNING_ROUTE_CONFLICT`。
- 正例补充：普通任务且 decision-log **没有**任务类型声明、上下文也不声明 planning → 不跑本门、旧行为不变（与验收 6 同一夹具）。
- **证据是哪一份**：`acceptance/V4-dispatch/bad-no-confirm.output`、`bad-no-review.output`、`bad-confirm-drift.output`、`bad-missing-minor-disposition.output`、`bad-route-conflict.output`、`bad-ambiguous-review.output`、`good-brief.md`、`good-after-prd-rewrite.md`、`good-normal-no-declaration.output`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-004/`。
- **谁判**：`p25-ac4-judge`（未参与实现的独立测试者）；证明哪条：R17。

### 验收 5（R18）：第 8 步有一句能判的处置

- **怎么验**：`p25-ac5-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-005/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-005/`。
- **怎样算通过**：三处同句可 `grep -F` 命中各 1 次；句子点名“谁/何时/失败信号”与 `#breakdown-method` 的五问，写明“由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/` 的 detail 回件”，并写“未提供的写覆盖限制并点名该卡”。
- **什么条件停手**：只改一处；或写成“默认不碰”。
- 反例：临时删 `planning/SKILL.md` 的那句 → 测试红（`ORACLE-P25-STEP8-SENTENCE`）。
- **证据是哪一份**：`acceptance/V5-sentence/grep.txt`、`acceptance/V5-sentence/bad-missing-sentence.output`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-005/`。
- **谁判**：`p25-ac5-judge`（未参与实现的独立测试者）；证明哪条：R18（含“答复原件缺失”的限制，见 `P5-intent-gate.md`）。

### 验收 6（回归）：旧路线不被误伤

- **怎么验**：`p25-ac6-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P25/acceptance/AC-P25-006/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P25/acceptance/AC-P25-006/`。
- **怎样算通过**：普通任务与根 make-decision 的 `dispatch --check` 旧夹具、`confirm` 旧夹具（含相对/不存在 ref 的既有用法）、`stage-risk-acceptance` 的处置校验，输出与基线一致（同命令、同退出码、同关键行）。
- **什么条件停手**：普通路线被新门挡住；或 `recordConfirmation` 对无绑定调用多写字段/改字段集。
- 反例：用普通任务上下文（含“decision-log 无任务类型声明”这一种）跑新 dispatch → 不出现 `PLANNING_SUPPLY_UNMET`、也不出现 `PLANNING_ROUTE_CONFLICT`；无绑定的 `recordConfirmation` → 记录键集不变。
- **证据是哪一份**：`acceptance/V6-regression/`；目录 `quality/evidence/build-code/P25/acceptance/AC-P25-006/`。
- **谁判**：`p25-ac6-judge`（未参与实现的独立测试者）；证明哪条：R17/R19 的边界（只规划、条件字段）。

## 怎么验证？

- **测试面一：合同测试**。`npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs --reporter=dot` 必须 0；五个 oracle 各有一正一反；`acceptance/V0-red/` 保留实现前的红读数。
- **测试面二：旧回归**。`npx --no-install vitest run tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/human-confirmation-v3.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/stage-risk-acceptance.test.mjs --reporter=dot` 必须 0；这四份覆盖确认记录旧字段集、旧派发路线表与处置校验器。
- **不用测试面**：`dispatch` 变严后的真实规划派发（需要真实规划任务与用户答复）不在本卡证明；由收口读者按真实任务判。checker 的“已完成”绿灯不在本卡。
- **证明上限**（必须随卡说清）：
  1. **展示时刻 vs 确认时刻**：本包只证明确认调用时读到的字节，不证明这些字节就是宿主展示给用户的字节；展示与确认之间被改字节，需要宿主侧展示捕获才能发现（owner：P6／P14 的宿主检查点）。残余风险：确认记录可能诚实地记下“用户没看过的那一版”。
  2. **问答原件只进记录不进包**：方向审的材料包不新增键，审查者看不到用户答复原文；本包只保证“审的骨架＝确认的骨架”且记录指得回问答原件。理由有两条：其一，R16 在包定义里的验收口径就是“第 6 步回件带本次骨架与同版问答的 ref＋sha，审不了如实记”（`package-context-pack.md:243`），不是“provider 读答复”；其二，确认答复属于 reveal 材料，进包要改 reveal 顺序与材料白名单。残余风险：审查者无法自己判断“骨架是否偏离用户已答方向”，这一条由第 7 步的门与主会话读答原件承担。
  3. **只证拒绝与放行**：不证明审查质量、不证明用户被正确服务、不证明宿主派发已启动。

## 下一消费者拿什么继续？

- **下游**：P7 回归网作者｜拿本卡与新测试文件的五个 oracle｜动作是把四道拒绝并入能红也能绿的回归网（可扩展断言，不重写本文件），并显式断言“规划第 6/8/9 步的目录声明仍不可完成”。
- **对手方**：主会话（spec 单写主）｜拿十一格卡、验收 1–6 与 `P5-clarify.md` Q1 的答复｜动作是写本包 spec 增量并串行并入 `spec.md`。
- **残余与未闭环**：R18 的答复原件（owner 主会话）；规划第 6/8/9 步的“已完成”通道（owner P7/P11）；`step-consumer-design.md` 的同句（owner 主会话）；展示时刻的字节绑定（owner P6/P14）。
- **未验证项**：真实规划任务上的端到端派发；`review_dispositions` 的路径约定（本卡推荐 `quality/evidence/reviews/<slug>-dispositions.json`）。

## 派发预算

- **各次派发做什么**：T001 测试先行（独立测试作者）；T002 与 T003 同一位开发写者串行（同一文件 `stage-runtime.mjs`）；T004 由同一写者续做；T005 由文本写者做并跑旧回归。
- **哪一段与谁并行**：T005 的“句子”部分可与 T002–T004 并行起草，但落盘要等字段名定稿；测试断言可在 T001 一次写完。
- **超过预算写理由**：本卡不设次数上限；四道门各一条正反例是 R16–R19 的硬要求。
- **审查轮次**：本 Phase 只派一次独立审查与一次独立测试（核内核 R1），不重开。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P25 第 6–9 步真门` 节的 `FR-P25-001…004` 与 Appendix A（续）的 `AC-P25-001…006`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `runtime/interface/human-confirm.mjs`、`tools/cli/stage-runtime.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`skills/wh-review/contracts/make-decision.md`、`skills/decision-maker/templates/package-context.md`、`tests/contract/p25-planning-step-gates.test.mjs`
- **依赖**: P24（包 4：第 2–5 步门与 human-confirm.mjs 前四个文件）；阶段内 T001→T002→T003 串行
- **写序（不当前置）**: 同写 `stage-runtime.mjs` 的包 6（P26）与包 10（P30）是后写者：按 `phases/index.md`「热文件 → 写序」总表落盘，开工前重读前写者当前字节。
- **消费者**: P27 回归网作者；主会话（spec 单写主）
- **gate_cmd**: `npx --no-install vitest run tests/contract/p25-planning-step-gates.test.mjs tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/human-confirmation-v3.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/stage-risk-acceptance.test.mjs --reporter=dot`
- **oracle**: ORACLE-P25-CONFIRM-BINDING、ORACLE-P25-CONFIRM-SCOPE、ORACLE-P25-REVIEW-VERSION、ORACLE-P25-DISPATCH-SUPPLY、ORACLE-P25-STEP8-SENTENCE；断言位置=`tests/contract/p25-planning-step-gates.test.mjs`（T001 新建并先写红；本卡写作时该文件尚不存在，属新建标签的同一批）
- **evidence_path**: `planned: quality/evidence/build-code/P25/acceptance/V0-red/`、`…/V1-binding/`、`…/V2-scope/`、`…/V3-version/`、`…/V4-dispatch/`、`…/V5-sentence/`、`…/V6-regression/`
- **STOP**: 旧调用方形状无法归一、普通路线被误挡、坏例红不下来、或 P24 已落校验与本包冲突时停该条路径；找对应任务持有者修；其余门继续，原失败原件不删
- **覆盖需求**: R16、R17、R18、R19
- **Done**: 前置＝本卡开工就绪表八条命令真跑过且读数落盘（checker 那条是基线读数，不作门）；完成条件＝验收 1–6 各有本次运行原件、五个 oracle 绿且 `V0-red` 有实现前红读数、旧回归四命令绿、`git status --short` 只含写集；只能人读的项未执行时记 `incomplete`，不记为 Done

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P25-001**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-001/verdict-final.md`）
- **AC-P25-002**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-002/verdict-final.md`）
- **AC-P25-003**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-003/verdict-final.md`）
- **AC-P25-004**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-004/verdict-final.md`）
- **AC-P25-005**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-005/verdict-final.md`）
- **AC-P25-006**：pass（证据：`quality/evidence/build-code/P25/acceptance/AC-P25-006/verdict-final.md`）
