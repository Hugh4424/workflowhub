# Phase P26 — 规划 prd 的唯一保存判定（首写与重写）与真确认

读者：本 Phase 的执行者（run-phase）、独立审查与测试、以及接手 `stage-runtime.mjs` 的包作者（P7/P19）。
本卡只写本 Phase 的实现增量；全局目标在 `spec.md` 与 `quality/evidence/converge/P6/P6-converge.md` 的十一格卡。
**编号说明**：本卡内「P4」指设计包、`P24` 指它的交付 Phase；P26 是包 P6 的交付 Phase；`phases/index.md` 已有 P1 行（G1/skill-prune）与 P21–P25 行，P26 行由主会话并入。本卡不改 `phases/index.md`，也不动 `P1-skill-prune.md`。
**跨包裁决（主会话 2026-12-13，选 B）**：P26 做**唯一保存判定**（首写＋重写同一套四件、同一套错误码、同一种地图规则）；P24 的 `judgePrdFirstWrite` 降为被本判定调用的纯组件，P24 卡里那一处适配层调用点与它自己的地图逐行相等判据在 P26 落地时移除（P24 卡的文字修改由主会话在 spec 合并时统一做，owner 记主会话协调；P26 不改 P24 卡文件）。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`stageRuntimeMain` 的 `artifact` 分支（`tools/cli/stage-runtime.mjs:2783`）与 `confirm` 分支（`:2902`）；唯一写入点是 `context.artifacts.writeAtomic`（`:2849`）。
- 第一动作与首改路径：**第一步是 T001（只写测试、先说红，不改实现）**；第一处实现改动是 `tools/cli/stage-runtime.mjs` 的 `confirm` 规划分支（五类供件，对应 R20 的四件判据；记录字段不变），接着同一文件的 artifact 分支（`writeAtomic` 前的唯一保存判定与旧授权删除），随后两处文本句。`runtime/interface/human-confirm.mjs` **不在本包写集**（本包不新增记录字段）。
- 判错动作：先跑 T001 的红读数（`acceptance/V0-red/`）；再按 T002–T003 把 oracle 逐条转绿；任何一条在改前就绿，停下写“该门可能已存在”，不删断言。收尾跑 `grep -n 'isPlanningSaveName' /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/cli/stage-runtime.mjs`，必须无输出（exit 1）。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P6/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 6），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R20–R22，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表＋与 P24 的合同 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后读数与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋四槽 |
| 开始前读什么？ | written | 锚点表（11 行） |
| 每个文件由谁改，先做什么？ | written | 写集三态＋共享文件串行表 |
| 每张任务卡怎么写？ | written | T001–T005（测试先行） |
| 这一 Phase 怎么验收？ | written | 验收 1–6，排在任务卡之后 |
| 怎么验证？ | written | 两个测试面与“证明上限” |
| 下一消费者拿什么继续？ | written | 交 P7 回归网作者与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 末验收 Phase 才填；P26 不是末验 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导、原答与原始读数都在 `quality/evidence/converge/P6/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：规划 `prd.md` 的**首写与换版重写第一次走同一道判定**——第 4 步拆包复算（当前稿成形、双向差集重算）、最小链回执（`verify` 捕获、可读、退出码 0）、第 5 步证据区展品（`prd-map.v1` 三列地图＋主持人展示回执）、同版真答（最新 `approve-outline` 确认的答复含展示 id 与地图版本）；缺一件即具名拒绝且旧稿字节不动。确认动作在 `recordConfirmation` 之前先核同一批供件，核不过就不落记录；**确认记录字段集不变**。旧的“类型标签＋文件名＋声明档位就放行”授权被删除；两条阶段名（`make-decision`、`build-prd`）走同一判定；P24 的两处首写门直接调用并入本判定。
- **非目标**：不改 `tools/cli/check-stage-steps.mjs`（P4/P9/P10/P18/P19 写集；`breakdownArtifactCheck` 只 import 复用）；不改 `skills/decision-maker/scripts/dispatch.mjs`；不改 `workflows/make-decision/flows/planning/steps.json`（第 5 步证据的循环属 P24）；不改 `runtime/task/portable-workflow-run.mjs`（它不写工作树，只加负例）；不改 P24 的 `judgePrdFirstWrite` 组件文件（P24 的卡文字与调用点由主会话同批改）；不改普通/小改动/根路线的确认记录形状与派发行为；不新增记录字段；不写 spec、不写 AC 终稿；不新增公共七类行为、不加 CLI 子命令。
- **与相邻 Phase 的区别**：P24（P4 卡）管规划第 2–5 步的入口门、证据区地图 `prd-map.v1`、`judgePrdFirstWrite` 组件与 checker 机械面（含 `talk_original`/完成证据目录的“形状像”判定——**R22 的 checker 那一半归 P24，不在本包删除面**）；P25（P5 卡）管第 6–9 步“读哪一版、缺件停不停、处置齐不齐”；**P26 接管第 5 步保存动作的唯一判定（首写＋重写）、第 5 步 confirm 的规划核件与 `stage-runtime` 旧授权删除**，并把 P24 的一处适配层调用收进本判定；P7 把本包的三类拒绝收进能红也能绿的回归网；P11 把恒红变成有名字的基线。
- **依据**：
  - 需求 R20–R22：`quality/evidence/requirements/consolidated-42.md:308-310`；扩写 E3：同件 `:166-174`；意图翻译：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:243-277`。
  - 归档任务卡原句：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md:109`（confirm 核件）、`:111`（两条保存入口、四件、地图一致、旧失败原件 `first-write-readout-02.json`）、`:203`（build-prd 只凭类型首写的失败原件）、`:220`（同 HEAD 不判同版）。
  - 用户选择“选 2”：`quality/evidence/raw-requirements/2026-12-12-002-user-second-round.md:19`；主会话 2026-12-13 判 A（旧宽门＝保存授权分支）、再判 B（P26 做唯一判定、P24 组件降为被调用）。
  - 包定义与两处纠正：`quality/evidence/breakdown/package-context-pack.md:280-322`；`P6-intent-gate.md`（第二入口不是 `runPortableWorkflow`）、`P6-converge.md` 第二节（`breakdownArtifactCheck` 不是只查形状）。
  - P24 的首写门与交接：`phases/P24-planning-step-gates.md`（T004 的 `judgePrdFirstWrite`、`prd-map.v1`、两处调用点、第 390 行“P6 只做换版重写”的交接）。
  - 现状三判与取舍：`quality/evidence/converge/P6/P6-converge.md` 第二、四、八节；两路审查与逐条处置：`quality/evidence/converge/P6/review/`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R20 | 「两个保存入口（规划档、便携 PRD）用同一道判定，首写重写都查［扩写 E3］」（`consolidated-42.md:308`） | 展示件 `:243-253`；merged `:178-185`；T007 `:111` | 同一个 `prd.md` 在 `writeAtomic` 之前走同一判定；首写和换版重写都查第 4 步复算、最小链、第 5 步展品展示与同版真答；拒绝时保旧稿字节 | 规划主持人或包作者｜第一次写 `prd.md` 骨架、或按真实范围重写骨架之前｜公共入口 `stage-runtime run --action=draft`，`--stage=make-decision` 或 `--stage=build-prd`，`--name=prd.md`｜四件缺一件即具名拒绝（`PLANNING_SAVE_*`）且文件不存在/字节不变；四件齐则写入｜不做什么：不要求第 7 步的合法续写也等于确认字节（只判地图键与目的不漂移） | T003 |
| R21 | 「confirm 加规划核件：展品、原答、两项供件在不在」（`consolidated-42.md:309`） | 展示件 `:255-265`；merged `:186-193`；T007 `:109` | 在 `recordConfirmation` 之前先核本次展品、原答与两项供件（拆包复算、最小链），再独立判当前版本算不算确认；缺件记不下来；**只接第 5 步骨架确认**，第 9 步细节确认归 P25 | 规划主持人｜第 5 步骨架确认之前｜公共入口 `stage-runtime confirm --action=decision --stage=make-decision`｜缺件时 `PLANNING_CONFIRM_*` 且确认目录无新 `.json`；齐时记录字段集与今天完全一致｜不做什么：不新增记录字段、不改非规划确认、不接第 9 步 | T002 |
| R22 | 「真删掉旧的“形状像就算过”宽松判定，删前证无他调用方」（`consolidated-42.md:310`） | 展示件 `:267-277`；merged `:194-199`；用户答复 `:19`；主会话判 A/B | 旧的“类型标签＋文件名＋声明档位就放行”授权被实际删除；P24 的两处首写门直接调用并入唯一判定；checker 侧的“形状像”判定（`talk_original`/完成证据目录）不在本包删除面，owner＝P24；删前清点消费者、删后定向回归绿，旧失败原件只读保留 | 读规划保存代码的人｜想知道“还有没有宽的边走”｜`tools/cli/stage-runtime.mjs` 的 artifact 分支｜`grep -n 'isPlanningSaveName' tools/cli/stage-runtime.mjs` 无输出、唯一判定只有一处调用、两路阶段名同一错误码、行为负例（验收 1）真红｜不做什么：不整体删除 `breakdownArtifactCheck`（4 个消费者无替代）；不改 checker（P24 写集） | T003、T004 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

下面六条设计各指回 R20–R22；指不到的一律不设计。本卡没有“为工具好跑而加”的 flag、schema 版本或新账本。

| 设计 | 指回 |
| --- | --- |
| 唯一判定 `planningSaveGaps({mode})` 接在 `writeAtomic` 前、两路阶段名之后 | R20（“同一处判定”“首写重写都查”） |
| 四件：第 4 步复算 / 最小链 / 展品（`prd-map.v1`） / 同版真答 | R20 原句逐项；T007`:111` |
| `confirm` 规划分支先核同一批供件再落记录（字段不变） | R21 原句“展品、原答及两项供件”“独立判定当前版本” |
| 地图键＋目的相等、task 文件列“待建→真名”可填 | R20“拟写地图必须与确认版本一致”（T007`:111`）＋ 第 7 步合法续写（`planning/SKILL.md:96-99`） |
| 调用 P24 的 `judgePrdFirstWrite` 纯组件、并入其两处调用点 | R20 单一判定；主会话 2026-12-13 裁决 B |
| 删旧授权（`isPlanningSaveName` 拆分、`:2804` 重复类型检查、confirm 直落） | R22“实际删除”“删前证无其他消费者” |

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删 `planningSaveGaps` 的四件里任意一件 → R20 的“首写重写都查四件”少一件，受损。
- 删 `confirm` 规划分支 → R21 的“确认前核展品、原答、两项供件”归零，受损。
- 删“地图键＋目的相等、task 文件可填” → 要么允许任意换版（R20 受损），要么误挡第 7 步合法续写（流程走不完）。
- 删对 P24 组件的调用 → 第 2 步批次与展示回执身份没人核，两套首写门并存（R20/R22 受损）。
- 删旧授权 → R22 的“旧门真退役”归零，新旧并存，正式发布仍可从宽边走，受损。
- 删 `tests/contract/p26-planning-save-gate.test.mjs` → 四类坏例没有可复跑的拒绝证据，R20–R22 的“真被解决”无法演示，受损。

### 三、派发前先做内部调研（结论在 `P6-converge.md`，此处只留判词）

- **本来就有**：唯一写入点 `writeAtomic`（`stage-runtime.mjs:2849`）；第 4 步复算 `breakdownArtifactCheck`（`check-stage-steps.mjs:1742`）；确认记录与字段白名单（`human-confirm.mjs:305-330`，未知键在 `:309` 即拒）；同版判法（`check-stage-steps.mjs:2688-2692` 的展示/当稿版本比较）；最小链回执（`task-handle.mjs:116` 把捕获写到任务 `quality/tests/`，`run-command.mjs:428` 返回 `receipt_ref`）；P24 的 `prd-map.v1` 与 `judgePrdFirstWrite`（P24 卡 T004）。
- **没接线**：上述零件没有一处接到“规划 `prd.md` 要落盘”这个动作上；`confirm` 没有规划分支；`recordConfirmation` 从不读 ref。
- **用错**：`verifyDraftSelfcheck` 用“文件已存在”当开关（首写豁免，`stage-runtime.mjs:107-128`）；`planningSave` 用“类型标签＋文件名＋声明档位”当保存资格（`:2798-2801`）；`:2804` 又读同一事实一遍；P24 的组件被一处适配层调用，Q 与 P26 会各造一套。
- **为什么不能只靠文字**：`planning/steps.json` 的第 4/5 步完成证据是目录/标题（`:85`、`:89`），checker 对目录只算导航；写判据句不会让任何一次写入停下来。

### 四、明令禁止的形态

- 不新增记录字段或第二套“供件账本”：本包不给 `recordConfirmation` 加键；供件就是 `material_refs` 里已有的 refs。
- 不做“字节全等”的换版比较：第 7 步会合法续写 `prd.md`；只判地图键与目的。
- 不设“warning 先跑一版”的中间态：一个门两套语义会留下第二套判法。
- 不把“加了新门”当“旧门退役”：旧授权必须删，P24 的一处适配层调用必须并，`grep` 必须为 0。
- 不整体删除 `breakdownArtifactCheck`，也不在 `stage-runtime` 里复制一份拆包判据。
- 不改 `recordConfirmation` 的字段集与未知键白名单（非规划调用行为完全不变）。
- 不按“路径像什么”猜供件角色：角色的唯一来源是 P24 的 `prd-map.v1` 与确认 `material_refs` 的既有命名合同（见下“与 P24 的合同”）。
- 不把便携 `run` 的 terminal 记录当授权：保存侧只读确认记录与地图。

### 五、与 P24 的合同（跨包接口，必须写死）

P26 的判定**消费** P24 的这三样，不再另造：

| 件 | 形状（P24 卡 T004） | P26 怎么用 |
| --- | --- | --- |
| `prd-map.v1` | 证据区地图件（含三列 `rows` 与主持人展示回执 `display`；`display.map_sha256 === map.map_sha256`） | 展品：读 `rows`、`display.id`、`display.displayed_at`、`display.map_sha256` |
| `display` 回执 | 主持人实际展示的字节与时刻；形状 `{ref, id, sha256, displayed_at}`（`ref` 指展示回执原件；P24 若用内嵌对象，`ref` 就是它的原件路径） | 同版：要求确认 `created_at >= display.displayed_at`，答复含 `display.id` 与地图版本 |
| `judgePrdFirstWrite` | 纯函数，P24 卡 T004 | 第 2 步批次、展示回执身份、第 4 步复算三项由它判；**地图逐行相等与一处适配层调用由 P26 接管**（P24 卡同批改，owner 主会话） |

- 若 P24 落地时形状变化（字段改名/换文件），P26 **重读 P24 当前合同并在调用点适配**，不另造第二份地图件；无法适配时停本卡问主会话。
- 若 P24 尚未落盘：P26 的 T002 停在该依赖上并回主会话排序；**测试夹具自带 `prd-map.v1` 与确认原件**，不依赖 P24 的行为，只依赖其文件格式。

### 六、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `stage-runtime.mjs` 的 `planningSaveGaps` 与调用点（`mode=first/rewrite`） | R20 | 删掉则首写/重写无判定 | 保留 |
| `stage-runtime.mjs` 的 `confirm` 规划分支 | R21 | 删掉则确认又不核供件 | 保留 |
| 地图键/目的相等 + task 文件待建可填 | R20 | 删掉则换版不受控或续写被误挡 | 保留 |
| 对 P24 `judgePrdFirstWrite` 的调用（并删一处适配层调用） | R20、R22 | 删掉则两套首写门并存 | 保留 |
| 旧授权删除（拆分 `isPlanningSaveName`、删 `:2804` 重复检查、删 confirm 直落） | R22 | 删掉则新旧并存 | 保留 |
| `planning/SKILL.md` 第 5 步一句、`build-prd/SKILL.md` 一句 | R20、R21 | 删掉则写者不知道要交哪四件、失败码叫什么 | 保留 |
| `tests/contract/p26-planning-save-gate.test.mjs` | R20–R22 | 删掉则无拒绝证据 | 保留 |

反向：R20–R22 逐条对回上表，无“漏源”。

## 这一 Phase 交出什么？

- **本 Phase 结果**：规划 `prd.md` 的首写与重写在同一位置（`writeAtomic` 前）被同一四件判定；确认在 `recordConfirmation` 前核同一批供件（记录字段集不变）；旧保存授权被删除；P24 的两处首写门直接调用并入本判定；两路阶段名以同一错误码拒绝同一坏输入；便携 terminal 记录不能授权。
- **本 Phase 成立条件（一条总判）**：把 `T002`–`T003` 的任何一处新增判定摘掉，对应的坏例必须恢复成“能写出去/能记成已确认”；补回去必须重新被拒；非规划路线与旧确认记录不变。
- **改动前**（可重算，前提：HEAD `55dc65c1`，读数见 `P6/readiness/identity.output`、`greps.output`）：
  - `stage-runtime.mjs` 3118 行；`artifact` 分支 `:2783-2852`，两路阶段名 `:2784`、`:2798-2801`，唯一写入 `:2849`；研究出口只在 `decision-log.md` 正式意图变化时跑 `:2829-2845`；`confirm` 只有 close-plan 特例 `:2902-2915`；便携 `run` `:2956-2963`。
  - `human-confirm.mjs` 363 行；`recordConfirmation` `:305` 只接受 `stage/decision/reply/materialRefs` 四个键，未知键在 `:309` 即拒；从不读 ref。
  - `check-stage-steps.mjs` 4766 行；`breakdownArtifactCheck` `:1742` 查意图四件、覆盖表、双向重算差集、当前稿；生产消费者 3 处（`:3066/:3090/:3107`）＋dispatch `:694`，测试 `p6-breakdown-current-draft.test.mjs`。
  - 规划 `steps.json` 217 行，第 5 步完成证据含 `quality/evidence/human-confirmations/`（`:85`）与 `prd.md#任务地图`（`:89`）；`planning/SKILL.md` 第 5 步 `:68-79`；`build-prd/SKILL.md` 108 行。
  - `grep -n '复算\|最小链\|展品\|供件' workflows/make-decision/flows/planning/steps.json workflows/make-decision/flows/planning/SKILL.md` → 0 行（exit 1）：四件今天没有机器形状。
  - `grep -rn 'isPlanningSaveName' --include='*.mjs' .` → 2 行（定义 `:74`＋使用 `:2799`），0 测试：旧授权可安全合并。
  - `grep -rn 'breakdownArtifactCheck' --include='*.mjs' .` → 8 行（定义＋3 checker＋2 测试＋import＋dispatch）。
  - 基线测试（改动前）：`human-confirmation-v3` 8 条、`p6-breakdown-current-draft` 5 条、`portable-workflow-run` 13 条，26 条全绿，exit 0（`readiness/baseline-tests.output`）。
  - 真实现状（异源审查实跑）：类型＝规划任务、档位未声明的任务，`run --action=draft --stage=build-prd --name=prd.md` 今天 exit 0 并写出 92 字节；`--stage=make-decision` 被 `unsupported make-decision artifact: prd.md` 拒。这是 R22 要退役的“只凭类型标签就能从便携路首写”的现场。
- **改动后**：两路 `prd.md` 保存在 `writeAtomic` 前调用同一 `planningSaveGaps`（`mode` 只区分首写/重写，不区分入口）；`confirm` 规划分支先核同一批供件（记录字段集不变）；P24 的一处适配层调用消失，组件由本判定调用；旧授权消失（`isPlanningSaveName` 0 命中）。
- **与相邻 Phase 的边界**：与 P24/P25 共享 `stage-runtime.mjs`；P26 是后写者，开工前重读 P24/P25 当前字节。P24 卡的两处调用点与地图逐行相等是**设计层改动**，由主会话同批改（不在 P26 的文件写集内）；P26 在自己的 Phase 里写明并要求回归断言。
- **主要风险与选中的走法**：
  - 第 7 步合法续写被误挡 → 地图只判“键（任务＋目的）相等”，task 文件列允许“待建→真名”；加正例（加详情行、加覆盖行、填真名必须通过）。
  - P24 未落盘 → 判定与测试夹具自带 `prd-map.v1`/确认原件，只依赖 P24 的文件格式；实现层若缺 `judgePrdFirstWrite`，T002 停在该依赖上回主会话排序，不造第二份。
  - 档位未声明的规划任务 → confirm 只要求“类型＝规划任务”，与 build-prd 保存资格对齐；`make-decision` 一路仍要 post＋planning 档位（它的旧资格不变），这类任务只能走便携路，且要过同一四件。
  - 旧规划确认记录没有 `prd-map.v1`/供件 → 首次保存要求重新确认；这是 R21/R22 要的，不迁移旧记录；在跑任务因此红时停该保存并让主持人重新确认。
- **下一步**：T001 先落红；T002 落确认侧；T003 落保存侧、调用 P24 组件并删旧授权；T004 做删除证明与旧回归；T005 落两句文本；再交 P7 收进回归网；主会话按本卡写 spec 增量、并入索引行，并同批改 P24 卡的两处调用点。
- **动手前必读**：本卡“开始前读什么？”11 行；`P6-converge.md` 第四、八节（选中的 B 与被否替代）。
- **已知不修（必须随卡交付）**：
  1. 规划第 5 步完成证据 `planning/steps.json:89` 的 `prd.md#任务地图` 与“确认后才首写”构成循环；它属 P24 写集，本包不改。owner：P24；接手动作：P24 把第 5 步证据改成 `prd-map.v1` 具名件与确认原件（P24 卡 T004 已计划）。本卡不把“保存被拒”写成“第 5 步变绿”。
  2. `tasks/T<n>-*.md` 的保存不过本判定（本包只判 `prd.md`）；owner：P25 的第 7 步门；残余记在 P25 的验收清单（`phases/P25-planning-step-gates.md` 的“已知不修”），P7 的回归网读该行。
  3. 展示时刻与确认时刻的字节绑定：本包只证明“确认绑的展示回执与地图 sha 一致”，不证明宿主真的展示了那一版；owner：P14 的宿主执行前检查点，产出“展示捕获原件”；P24 的 `display` 回执是它的输入。
  4. `step-consumer-design.md` 规划第 5 行的同句：owner 主会话（材料正本单写主）；T005 只交待插入原文。
  5. 旧规划确认记录不回填 `prd-map.v1`/供件；在跑任务的首次保存需重新确认，owner 主会话按 `stage-runtime status` 读出的在跑任务集逐项告知，告知记录落在该任务的 `facts.jsonl` 备注行。
  6. P24 卡的“一处适配层调用点与地图逐行相等”删除：owner 主会话在 spec 合并时同批改；本包只在 T004 交结构断言与原文。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数在 `quality/evidence/converge/P6/readiness/`，基线 commit `55dc65c1`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --porcelain` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `node --version` | 0 | `quality/tests/2026-12-13-043-readiness-p26-3.output` | 机器 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && wc -l tools/cli/stage-runtime.mjs runtime/interface/human-confirm.mjs tools/cli/check-stage-steps.mjs workflows/make-decision/flows/planning/SKILL.md workflows/make-decision/flows/planning/steps.json workflows/build-prd/SKILL.md` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && shasum -a 256 tools/cli/stage-runtime.mjs runtime/interface/human-confirm.mjs tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && grep -rn 'isPlanningSaveName' --include='*.mjs' . --exclude-dir=node_modules` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && grep -rn 'breakdownArtifactCheck' --include='*.mjs' . --exclude-dir=node_modules` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `grep -n -e '复算' -e '最小链' -e '展品' -e '供件' workflows/make-decision/flows/planning/steps.json workflows/make-decision/flows/planning/SKILL.md`（在目标工作树根执行） | 1 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && npx --no-install vitest run tests/contract/human-confirmation-v3.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/portable-workflow-run.test.mjs --reporter=dot` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && npx --no-install vitest run tests/e2e/card-10-current-contract-e2e.test.mjs -t "allows a planning task to draft prd.md" --reporter=dot` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |
| `cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212 --stage=make-decision` | 0 | `quality/tests/2026-12-13-044-readiness-p26.json` | 人判 | 计划负责人 |

**首条可跑命令**＝本表第 1 行（`git -C … rev-parse HEAD`，期望 exit 0）；T001 的门禁命令在测试文件建立之前跑不了，不能当首条。

## 这一 Phase 给谁用，什么时候用？

`p26-planning-save-runner`｜T002–T005 落盘后、规划主持人第一次保存 `prd.md` 骨架或重写骨架之前｜拿 `stage-runtime.mjs` 的两路阶段名与 `confirm` 规划分支、一份含 `prd-map.v1`/展示回执/第 2 步批次/第 4 步复算/最小链的确认｜四件缺一件即具名拒绝（`PLANNING_SAVE_*`）或确认记不下来（`PLANNING_CONFIRM_*`），齐了才写；第 7 步加详情行不触发漂移拒绝｜不改非规划确认、不改 checker/dispatch、不新增记录字段。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/converge/P6/P6-converge.md` | 能力现状三判、选中的 B、被否替代、十一格卡、审查后修订 | 开工前 |
| `quality/evidence/converge/P6/P6-intent-gate.md` | R20–R22 原句、两处指代纠正（第二入口、旧宽门） | 开工前 |
| `phases/P24-planning-step-gates.md` 的 T004 与“下一消费者” | `prd-map.v1`、`display`、`judgePrdFirstWrite` 的形状与两处调用点 | 开工前 |
| `tools/cli/stage-runtime.mjs:2783-2852`、`:2902-2915`、`:2956-2963` | 两路阶段名、唯一写入点、confirm 现状、便携 run 现状 | T001／T002／T003 前 |
| `runtime/interface/human-confirm.mjs:305-330` | 字段白名单（`:309`）、为什么本包不加字段 | T002 前 |
| `tools/cli/check-stage-steps.mjs:1742-1900`、`:2649-2700` | 第 4 步复算判据、同版 token 与 refs 可读的既有读法 | T003 前 |
| `tests/contract/human-confirmation-v3.test.mjs:20`、`tests/contract/narrow-tool-human-confirm.test.mjs` | 冻结字段集与旧调用形状 | T001／T002 前 |
| `tests/e2e/card-10-current-contract-e2e.test.mjs:30-75`、`:212-224` | 真实规划任务的夹具模型（bootstrapTask、材料根、public `run draft`） | T001 前 |
| `tests/contract/p6-breakdown-current-draft.test.mjs` | 拆包当前稿的夹具形状 | T001 前 |
| `tests/contract/portable-workflow-run.test.mjs` | 便携 terminal 记录的夹具与“不写工作树”的现断言 | T004 前 |
| `workflows/make-decision/flows/planning/SKILL.md:68-99`、`skills/spec-prd/templates/planning-prd-template.md:80-93` | 第 5 步展示→确认→首写顺序；真实任务地图三列模板 | T003／T005 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/p26-planning-save-gate.test.mjs`
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P26/`（**由 T001 建**；本卡所有 `acceptance/<V#>/…` 都相对这个绝对路径读，不相对工作树；`readiness/` 在 `quality/evidence/converge/P6/readiness/`，是设计期读数，不混用）。
- **角色映射**：`p26-test-writer`＝T001、T004；`p26-confirm-writer`＝T002；`p26-save-writer`＝T003（与 T002 同一位开发写者串行，同一文件 `stage-runtime.mjs`）；`p26-text-writer`＝T005；`p26-planning-save-runner`＝本卡“给谁用”里的使用者，不是写者。
- **修改**：`tools/cli/stage-runtime.mjs`、`workflows/make-decision/flows/planning/SKILL.md`（只第 5 步一句）、`workflows/build-prd/SKILL.md`（一句）。
- **禁止改动**：`runtime/interface/human-confirm.mjs`（本包不加字段）、`tools/cli/check-stage-steps.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/planning/steps.json`、`runtime/task/portable-workflow-run.mjs`、`workflows/make-decision/flows/{normal,small}/`、`workflows/make-decision/steps.json`、`runtime/interface/safe-write.mjs`、`core/task-close.mjs`、P24 的 `judgePrdFirstWrite` 组件文件（只调用，不改）、冻结测试、`phases/index.md`、`P1-skill-prune.md`、`specs/<task>/spec.md`、`specs/<task>/decision-log.md`、任何 `specs/archive/` 与历史证据。
- **配套调整（不由本 Phase 写）**：① P24 卡的一处适配层调用点与它自己的“地图逐行相等”判据——owner 主会话在 spec 合并时同批改；② `step-consumer-design.md` 规划第 5 行同句——owner 主会话；③ P24 的 `judgePrdFirstWrite` 若缺“可跳过地图”的入参，由 P24 持笔人加（P26 只调用）。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `tools/cli/stage-runtime.mjs`（confirm 分支） | 规划分支：唯一归一 helper、五类供件核验（地图/展示回执/第 2 步批次/第 4 步复算/最小链）、版本 token、批准词、三类具名拒绝；**记录字段不变** | T002 | 规划主持人、T003 的保存判定 | P24 的 `prd-map.v1` 格式 |
| `tools/cli/stage-runtime.mjs`（artifact 分支） | `planningSaveGaps({mode})` 四件判定、地图键相等、调用 P24 组件、`planningPrdName`/`planningTaskFileName` 拆分、删 `planningSave` 组合授权与 `:2804` 重复检查 | T003 | 规划主持人、T004 的删除证明 | T002 的确认记录 |
| `workflows/make-decision/flows/planning/SKILL.md` | 第 5 步补一句：确认要交四件供件、地图件由谁写、失败码 | T005 | 规划主持人、审查者 | T002 的实现 |
| `workflows/build-prd/SKILL.md` | 补一句：`prd.md` 保存走同一判定，便携 terminal 不能替代 | T005 | 便携 build-prd 作者 | T003 的实现 |
| `tests/contract/p26-planning-save-gate.test.mjs` | 六个 oracle 的正反例（**首写先红**） | T001 首写、T004 补结构断言与旧回归 | `npm run check`、P7 | T002–T003 的实现 |

- **共享文件串行表（后写者开工前重读前写者当前字节）**：

| 文件 | 前写者 | 本包（后写者）的分工 | 完工前必做 |
| --- | --- | --- | --- |
| `tools/cli/stage-runtime.mjs` | P24（artifact/confirm 门与两处首写调用）、P25（confirm/review-record 规划分支）、P19 | 只加 `confirm` 规划分支与 `artifact` 的唯一保存判定；把 P24 的一处适配层调用改成本判定内的一次组件调用 | 重读当前字节；若 P24 已落两处调用，先跑它的拒绝原件，再替换为单次调用，不删它的组件 |
| `workflows/make-decision/flows/planning/SKILL.md` | P24（第 5 步整段）、P25（第 6/8/9 步句） | 只改第 5 步段落一句（与 P24 同段，P26 后写） | 重读段落，按 P24 的新句接续，不删它的句子 |
| `workflows/build-prd/SKILL.md` | P18（合同面）等 | 只加一句保存判定说明 | 重读当前字节，不改既有步骤编号 |

- **读集**：上文“开始前读什么？”11 行，加三个被改文件的当前全文与 P24 的 T004。
- **定序写主**：T001（测试先行）→ T002 → T003 → T004 → T005；同一时刻一个持笔者；T002/T003 同一位开发写者串行。
- **接口符号清单**：`planningSaveGaps({taskPath, materialRoot, bytes, mode})`（stage-runtime 私有）、`planningConfirmGaps`（私有）、`readPlanningSupplyFacts`（私有纯函数：归一/读字节/sha/版本 token，confirm 与 save 共用，不在两处各写一遍）、`prdMapRows`（私有，解析 `## 任务地图` 三列，归一规则见 T003）、`planningPrdName`/`planningTaskFileName`（替代 `isPlanningSaveName`）、P24 的 `judgePrdFirstWrite`（只调用）。不改公共七类行为的名字与动作名。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本卡不存进度值。

## 每张任务卡怎么写？

### 任务 1：先把六个 oracle 写成红的

为什么做：没有坏例，分不清“门装上了”和“门从来没红过”；排期若把测试放在实现之后，首条验法在实现时根本跑不了。
谁在什么时候用：`p26-test-writer`｜本 Phase 第一件事｜拿新测试文件与六组夹具｜看到六条断言在改前实现上至少四条红，读数已落盘｜不改实现、不改冻结测试。
交付什么：`tests/contract/p26-planning-save-gate.test.mjs`：`ORACLE-P26-SAVE-ONE-GATE`、`ORACLE-P26-FIRST-WRITE`、`ORACLE-P26-REWRITE-DRIFT`、`ORACLE-P26-CONFIRM-SUPPLIES`、`ORACLE-P26-CONFIRM-VERSION`、`ORACLE-P26-PORTABLE-NOT-AUTHORITY` 的失败断言先落地。夹具（逐项写死，避免“红在别的门上”）：

- 工作树 `mkdtemp`＋`git init`＋一次提交；cwd＝工作树根；`HOME`/`WORKFLOWHUB_TASK_DIR` 指向临时目录（照 `tests/e2e/card-10-current-contract-e2e.test.mjs:30-75` 的 bootstrapTask 环境）。
- **材料根**：`<worktree>/specs/<taskId>/decision-log.md`；任务类型按 `runtime/stage/stage-content-contracts.mjs:35-70` 的合法形状写（`## 任务身份` 表内 `| 任务类型 | 规划任务 |`，或 `## 1. 入口`＋`### 这是什么任务` 的表/加粗行）；规划档位按 `runtime/task/final-chain.mjs:20-55` 写（`## 级别与路线` 内 `- 用户选择：规划`，紧跟 `- 原 ref：<可读文件>`）。
- **任务根**：`task.json` 含 `activation_cohort: "post"`、`target_repo_root`（绝对路径）、`schema_version`；`facts.jsonl`；`quality/evidence/breakdown/` 三节当前稿（照 `p6-breakdown-current-draft.test.mjs`）；`quality/tests/` 一份 `verify` 回执（`exit_code: 0`）；`quality/evidence/human-confirmations/` 空目录。
- **证据区**：`prd-map.v1`（三列 `rows`＋`display` 回执，`display.map_sha256 === map.map_sha256`）与确认原件（`material_refs` 含 map/display/第2步批次/第4步复算/最小链；`reply` 含 `display.id` 与地图版本；`decision: "approved"`）。
- **首写/重写夹具分开**：首写目标不存在；重写先放一份已知 `prd.md` 与它的 `selfcheck` 原件（`quality/evidence/build-prd/selfcheck/prd.md.selfcheck.json`，`material_sha256` 等于新字节的 sha），否则会先撞 `SELFCHECK_MISSING`（`stage-runtime.mjs:107-128`、调用点 `:2821`）。**门在自核之后**（`:2821` 之后、`:2849` 之前），所以重写正例必须先过自核。
- **真实地图归一夹具**：再用一份真实 `prd.md` 形状（归档 `specs/archive/clean-architecture-quality-plan-20261208/prd.md:50-51`：单元格含 `<a id>` 与 `[打开任务卡](tasks/...)` 链接）验证 `prdMapRows` 的归一，避免只测自己造的干净表格。
- **smoke 前置**：先跑一次 `run --action=draft --stage=make-decision --name=prd.md`，必须看到 `PLANNING_SAVE_*`（不是 `unsupported make-decision artifact`）；看不到说明夹具没到门前，先修夹具。
改前红读数存 `acceptance/V0-red/`。
不做什么：不改实现；不改冻结测试；不把测试写进 `run-checks` 白名单命令表；不用“文件存在”当断言（要断言错误码、退出码与 sha256）。
前置：无（改前 HEAD `55dc65c1`）。
怎么做：每个 oracle 先只写“期望的行为”断言（不看实现），跑一次留红；计数用 `*.json` 文件名快照，不用目录条目数。
怎么验收：验收 1–6 的机器面由本文件承担；本任务的完成条件是**红读数**，不是绿。
证据：`acceptance/V0-red/`。
下游（含何时停）：T002–T004 逐步把对应 oracle 转绿；某条在改前就绿 → 停下写清“该门可能已存在”，不删断言。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-20–R-22；spec 编号：FR-P26-001、FR-P26-002、FR-P26-003；AC-P26-001、AC-P26-002、AC-P26-003、AC-P26-004、AC-P26-005、AC-P26-006；本卡验收 1–6
- **输入**: HEAD `55dc65c1`；`tests/e2e/card-10-current-contract-e2e.test.mjs:30-75`、`:212-224`；`tests/contract/p6-breakdown-current-draft.test.mjs`；`human-confirmation-v3.test.mjs`；`portable-workflow-run.test.mjs`
- **文件 / 符号**: 新建 `tests/contract/p26-planning-save-gate.test.mjs`；六个 `ORACLE-P26-*` 标签；证据根目录 `quality/evidence/build-code/P26/`；符号：ORACLE-P26- 等标签
- **动作**: 建证据根 → 写六组失败断言 → 跑红 → 存读数
- **使用场景**: `p26-test-writer`｜开工第一件｜新测试文件（`tests/contract/p26-planning-save-gate.test.mjs`）｜看到至少四条红｜不改实现
- **输出 / 失败**: 输出测试与红读数；失败信号是六条都绿（说明断言跟着实现写）
- **边界 / 禁止改动**: 实现文件、冻结测试、`vitest.config.mjs`
- **依赖**: 无
- **测试层级 / 技能**: 合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 见上“交付什么”的六组夹具；所有夹具在临时目录，不写仓库
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs --reporter=dot`
- **预期退出码**: RED 1（红是交付物，本任务期望非 0）；GREEN 0（后续任务转绿后）
- **RED 目标失败**: 失败断言：至少 ORACLE-P26-SAVE-ONE-GATE、ORACLE-P26-FIRST-WRITE、ORACLE-P26-REWRITE-DRIFT、ORACLE-P26-CONFIRM-SUPPLIES 四条红
- **GREEN 判定器**: ORACLE-P26-SAVE-ONE-GATE；不在本任务；由 T002–T004 分别转绿
- **证据**: `acceptance/V0-red/`
- **覆盖上限**: 红断言只证明“现在的实现不做这件事”，不证明新判定设计正确
- **停止 / 恢复**: 某断言在改前已绿 → 记“该门可能已存在”并保读数，不删
- **完成**: 前置＝证据根已建；完成条件＝至少四条红读数落盘＋测试文件只 import 真实模块

### 任务 2：确认之前先核同一批供件（记录字段不变）

为什么做：`confirm` 没有规划分支，`recordConfirmation` 只存 `material_refs` 路径、从不读；于是“确认过”可以指向不存在、越界或别的任务的文件（R21 病根）。
谁在什么时候用：`p26-confirm-writer`｜T001 之后、第一次规划确认之前｜拿 `stage-runtime` confirm 分支｜缺件时是具名拒绝且确认目录无新 `.json`；齐时记录字段集与今天完全一致｜不改非规划调用、不加记录字段。
交付什么：`stage-runtime` confirm 规划分支（判定“规划路线”的唯一前置＝`readTaskTypeFromDecisionLog(...) === "规划任务"`；**不要求档位**——类型=规划任务、档位未声明的任务今天能从 `build-prd` 首写，确认侧必须能接住它）：

- **供件识别**（不猜角色，按 P24 的 `prd-map.v1` 与命名合同；五类文件对应 R20 的“四件”——第 2 步批次并入第 4 步复算那一件）：`fields.materialRefs` 里必须含 ① `schema_version === "prd-map.v1"` 的地图件、② 它的 `display.ref` 指向的展示回执、③ 第 2 步批次原件、④ 第 4 步复算回执、⑤ 任务根 `quality/tests/*.json` 的最小链回执；任一不可读/越界/符号链接/多链接/目录/空文件 → `PLANNING_CONFIRM_SUPPLY_UNREADABLE`；缺任一类 → `PLANNING_CONFIRM_SUPPLIES_REQUIRED`。
- **同版**：`display.map_sha256` 必须等于地图件当前三列行摘要；地图 `rows` 必须恰三列、非空；`fields.reply` 必须含 `display.id` 与地图 `version`（整词）→ 否则 `PLANNING_CONFIRM_VERSION_MISMATCH`；`display.displayed_at` 必须早于本次确认（不得为未来时刻）→ 否则 `PLANNING_CONFIRM_DISPLAY_TIME_INVALID`。
- **decision 不在这里拦**：`fields.decision` 是“批准 / 要求修改 / 拒绝”都照落记录（`planning/SKILL.md:79` 要求保留“要求修改/拒绝”的原答，T007`:111` 要求保留已发生的原答）；“只有批准词能授权保存”由保存判定在读取时判（`PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL`）。把 `stage-runtime.mjs:2945` 的 `approvedDecisions` 提到模块级复用，不另造第二套词表。
- **拆包复算供件**：`breakdownArtifactCheck({taskPath, materialRoot}).gaps` 必须为空 → 否则 `PLANNING_CONFIRM_BREAKDOWN_GAP`。
- 通过后照旧调 `recordConfirmation`（**字段集不变**；不新增 `planningSupplies`/`planning_supplies`）。
不做什么：不加 CLI 参数；不改记录文件名/目录；不改 close-plan 特例；不要求旧记录回填；不按扩展名/目录猜角色；不改 `human-confirm.mjs`。
前置：T001；`ORACLE-P26-CONFIRM-SUPPLIES`、`ORACLE-P26-CONFIRM-VERSION` 已红。
怎么做：把归一/读字节/供件识别/版本判定放进 `stage-runtime` confirm 分支（close-plan 特例之后、`recordConfirmation` 之前）；错误码写在抛出点；`approvedDecisions` 提到模块级时保持原 authorize 路径行为不变。**只对第 5 步骨架确认生效**：第 9 步细节确认不带 `prd-map.v1`，走旧路径（P25 的细节绑定），本分支不拦它——判据是“`material_refs` 里有没有 `prd-map.v1`”，没有就完全不进入本分支的核验。
怎么验收：验收 3。
证据：`acceptance/V3-confirm/`。
下游（含何时停）：T003 读同一批供件；非规划调用不带这些件时完全不变；若 P24 的 `prd-map.v1` 形状未定，停在本卡问主会话一次。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-21；`P6-converge.md` 第八节；spec 编号：FR-P26-001、FR-P26-002；AC-P26-003；本卡验收 3
- **输入**: `tools/cli/stage-runtime.mjs:2902-2915`、`:2945`；`phases/P24-planning-step-gates.md` T004 的 `prd-map.v1`/`display`；P24 的 `judgePrdFirstWrite`（只读形状）
- **文件 / 符号**: `stage-runtime` 私有 `planningConfirmGaps` 与归一 helper；模块级 `approvedDecisions`；符号：`planningConfirmGaps`、`approvedDecisions`；文件：`tools/cli/stage-runtime.mjs`
- **动作**: 归一 → 识别五类供件 → 读字节/判归属 → 展示 sha/版本/时间 → 批准词 → 拆包
- **使用场景**: `p26-confirm-writer`｜规划确认｜`stage-runtime confirm`（`tools/cli/stage-runtime.mjs`）｜看到具名拒绝或原字段记录｜不改非规划调用
- **输出 / 失败**: 输出确认记录；失败信号是缺件仍写记录、非规划记录多出字段、角色靠猜
- **边界 / 禁止改动**: `human-confirm.mjs`、`check-stage-steps.mjs`、`planning/steps.json`、`portable-workflow-run.mjs`、冻结测试、普通/小改动/根路线行为
- **依赖**: T001
- **测试层级 / 技能**: 合同测试
- **场景 / 夹具或服务**: 正常＝五类齐且版本一致；反向＝缺地图/缺展示回执/缺第2步批次/缺复算/缺最小链、ref 不存在/目录/越界/别任务、展示 sha 不符、答复不带 display.id 或版本、display 时刻在未来、拆包未成形；另两条正例：`decision=revision-requested` 仍落记录（保存侧另判不授权）、第 9 步细节确认（无 `prd-map.v1`）不被本分支拦
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P26-CONFIRM-SUPPLIES、ORACLE-P26-CONFIRM-VERSION（T001 已写红）
- **GREEN 判定器**: ORACLE-P26-CONFIRM-SUPPLIES；两条转绿；断言位置=同上
- **证据**: `acceptance/V3-confirm/`
- **覆盖上限**: 只证明“确认时五类供件在场且同一版本”；不证明用户真看过展品、不证明答复是用户本人
- **停止 / 恢复**: P24 形状未定或与 P24 的存在性校验冲突时停本卡，问主会话一次；恢复后只重跑受影响验收
- **完成**: 前置＝T001 红读数在；完成条件＝两条 oracle 绿＋V3 正反原件＋`human-confirmation-v3.test.mjs` 与 `narrow-tool-human-confirm.test.mjs` 仍绿

### 任务 3：唯一保存判定（首写＋重写）与旧授权删除

为什么做：两路阶段名都到 `:2849`，但之前没有任何一处读第 4/5 步证据；P24 的两处首写门又会在同一路径上另造一套；`planningSave` 只认“类型标签＋文件名＋声明档位”，首写从旁边过去（R20/R22 病根）。
谁在什么时候用：`p26-save-writer`｜T002 之后、第一次保存或重写 `prd.md` 之前｜拿 `stage-runtime` 的 artifact 分支与一份含五类供件的确认｜缺件/漂移时是具名拒绝且旧字节不动；四件齐时写入；第 7 步加详情行通过｜不改 checker/dispatch、不改非规划保存、不改记录字段。
交付什么：

1. **拆分旧授权**：删除 `isPlanningSaveName`（`:74-76`），拆成 `planningPrdName(name)`（仅 `"prd.md"`）与 `planningTaskFileName(name)`（原 `PLANNING_TASK_FILE` 测试，行为不变）；`planningSave` 拆成 `planningPrdSave` 与 `planningTaskFileSave` 两个具名条件；`:2803` 的放行式改为 `!prd && !normalFirstPhase && !planningTaskFileSave && !planningPrdSave && !isDesignArtifact(...)`。
2. **删除重复检查**：删 `:2804` 的 `if (prd && readTaskTypeFromDecisionLog(...) !== "规划任务")`；非规划类型的原文案拒绝移到唯一判定之前，由调用方原样抛出（`build-prd` 的 `portable build-prd writes require an explicit planning task type in the current decision-log`；`make-decision` 仍由 `:2803` 的 `unsupported make-decision artifact: prd.md` 拒绝）。
3. **唯一判定** `planningSaveGaps({taskPath, materialRoot, bytes, mode})`（私有；在 `:2849` 之前、两路阶段名都经过的位置调用一次；`mode = target 已存在且字节不同 ? "rewrite" : "first"`，只影响日志与证据目录，不影响判据）：
   **四件（同一份判据，`mode` 只写日志与证据目录，不改判据）**：
   - **第 4 步复算**：① 调用 P24 的 `judgePrdFirstWrite`（P24 卡 T004；P26 落盘时删掉 P24 的一处适配层调用）取它的“第 2 步批次 / 展示回执身份 / 第 4 步复算”三项判据，gap 包装成 `PLANNING_SAVE_PREREQUISITE`（保留原 gap 原文）；② `breakdownArtifactCheck({taskPath, materialRoot}).gaps.length === 0` → 否则 `PLANNING_SAVE_BREAKDOWN_GAP`。**breakdown 的真判据只认它自己算出的当前稿**，确认里不需要另指一份 breakdown ref。
   - **最小链**：从候选确认的 `material_refs` 里取任务根 `quality/tests/*.json`（`run-command.mjs:428` 的 `receipt_ref` 形状）：必须可读、单链接、非空，且 JSON 含 `exit_code: 0` → 否则 `PLANNING_SAVE_MINIMAL_CHAIN_MISSING` / `_UNREADABLE` / `_FAILED`。这不是“任意非空文件”；形状不符即 `_UNREADABLE`。
   - **展品与地图**：候选确认的 `material_refs` 必须含 `schema_version === "prd-map.v1"` 的地图件；它的 `rows` 恰三列且非空、`display.map_sha256` 等于地图件当前三列行摘要、`display.displayed_at` 不晚于确认 → 否则 `PLANNING_SAVE_EXHIBIT_DRIFT`。用 `prdMapRows` 解析拟写字节的 `## 任务地图` 三列，**键（任务名＋一句话目的）必须与展品 rows 逐键相等**（新增、删除、改名都拒），task 文件列只在展品给了具体 `tasks/*.md` 时要求不变，展品写“待建/—/空”时允许填真名 → 否则 `PLANNING_SAVE_MAP_DRIFT`；拟写没有任务地图 → `PLANNING_SAVE_MAP_MISSING`。
     - `prdMapRows` 的归一写死：剥掉单元格里的 `<a …>…</a>` 标签（保留可见文字）、把 markdown 链接 `[文字](路径)` 归成“文字｜路径”两个可比值（键只取显示文字，task 文件列取路径）、去反引号、trim、把连续空白折叠成一个空格；任务地图标题只认独占一行的 `## 任务地图`（允许行尾空白）；表格必须三列且第二行是分隔行。
   - **同版真答**：候选确认的 `reply` 必须含 `display.id` 与地图 `version`（整词，两侧非字母数字），`decision` 属批准词，`created_at >= display.displayed_at` → 否则 `PLANNING_SAVE_VERSION_MISMATCH` / `PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL`。
   - **选确认（不取“最近一条”）**：候选＝`stage=make-decision`、`material_refs` 含 `prd-map.v1`、且该地图 `rows` 的键集与拟写地图键集**相等**的确认；候选按 `created_at` 取最大；**同刻多条 → `PLANNING_SAVE_CONFIRMATION_AMBIGUOUS`**（不猜）；零条 → `PLANNING_SAVE_CONFIRMATION_MISSING`。
   - **插入点**：本判定放在 `:2849` 的 `writeAtomic` 之前、`verifyDraftSelfcheck`（调用点 `:2821`）之**后**；这样重写的自核缺失仍先报 `SELFCHECK_MISSING`（旧门不被绕过），四件漂移在自核通过后报 `PLANNING_SAVE_*`；两种红都可复跑，验收 2 的夹具必须带自核原件。
   - 全部通过才落到 `writeAtomic`；拒绝时消息写“四件里缺哪件/哪一行漂移”，不写文件。
4. **两路同一判定**：`make-decision` 与 `build-prd` 都走第 3 条；测试用同一夹具分别跑 `run --action=draft --stage=make-decision --name=prd.md` 与 `--stage=build-prd --name=prd.md`，期望同一错误码。
不做什么：不改 `check-stage-steps.mjs`（`breakdownArtifactCheck` 只 import 复用）；不改 `dispatch.mjs`；不改 `planning/steps.json`；不删 `verifyDraftSelfcheck`；不做字节全等比较；不给 `tasks/T<n>-*.md` 加本判定；不新增公共行为；不改记录字段。
前置：T002（确认侧要能生产五类供件）。
怎么做：先写 `prdMapRows`（纯解析，无 IO）与 `planningSaveGaps`，再在 artifact 分支 `:2849` 前插入调用，再接 P24 组件并删一处适配层调用，最后做 `isPlanningSaveName` 拆分与 `:2804` 删除；每步跑一次新测试的对应 oracle。
怎么验收：验收 1、2、3、5。
证据：`acceptance/V1-first/`、`acceptance/V2-rewrite/`、`acceptance/V5-portable/`。
下游（含何时停）：T004 做消费者清点与旧回归；若 `prdMapRows` 在真实 `prd.md` 上解析失败（表格/列名差异），停在本卡，用真实文件补一个夹具再改，不改判据口径；若 P24 组件签名与“可跳过地图”不符，停本卡，回主会话协调 P24 卡。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-20、R-22；`P6-converge.md` 第八节；spec 编号：FR-P26-001；AC-P26-001、AC-P26-002、AC-P26-005；本卡验收 1、2、3、5
- **输入**: `stage-runtime.mjs:2783-2852`；`check-stage-steps.mjs:1742-1900`；P24 T004 的 `prd-map.v1`/`judgePrdFirstWrite`；`planning/SKILL.md:96-99`
- **文件 / 符号**: `planningSaveGaps`、`prdMapRows`、`planningPrdName`、`planningTaskFileName`；删除 `isPlanningSaveName`、`planningSave`、`:2804` 检查；调用 `judgePrdFirstWrite`；符号：`planningSaveGaps`、`prdMapRows`、`planningPrdName`；文件：`tools/cli/stage-runtime.mjs`
- **动作**: 解析地图 → 找确认 → 核五类供件/版本 → 判地图键相等 → 调用组件 → 通过写 / 拒绝保字节
- **使用场景**: `p26-save-writer`｜规划 prd 保存｜`run --action=draft` 或测试内 `stageRuntimeMain(['artifact',…])`（`tools/cli/stage-runtime.mjs`）｜看到具名拒绝或写入｜不改 checker
- **输出 / 失败**: 输出写入或拒绝；失败信号是缺件仍写、漂移仍写、第 7 步续写被误挡、两套门并存
- **边界 / 禁止改动**: `check-stage-steps.mjs`、`dispatch.mjs`、`planning/steps.json`、`portable-workflow-run.mjs`、`verifyDraftSelfcheck`、非规划保存、P24 组件文件
- **依赖**: T002
- **测试层级 / 技能**: 合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 正例＝五类齐首写、已有 prd＋自核原件的重写、加详情/覆盖行、待建填真名、两路阶段名各一次；反例＝无确认、缺最小链、展品被改一字节、答复换版本、删/加/改地图键、拆包未成形、只有便携 terminal
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs --reporter=dot`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P26-FIRST-WRITE、ORACLE-P26-REWRITE-DRIFT、ORACLE-P26-SAVE-ONE-GATE（T001 已写红）
- **GREEN 判定器**: ORACLE-P26-FIRST-WRITE；三条转绿；断言位置=同上
- **证据**: `acceptance/V1-first/`、`acceptance/V2-rewrite/`、`acceptance/V5-portable/`
- **覆盖上限**: 只证明“五类供件在场、同一版本、地图键不漂移”；不证明展品是用户看过的那一版、不证明最小链内容真实
- **停止 / 恢复**: 真实 prd 解析失败、P24 组件签名不符、或与 P24/P25 的插入点冲突时停在本卡；恢复后只重跑受影响验收
- **完成**: 前置＝T002 绿；完成条件＝三条 oracle 绿＋V1/V2 正反原件＋旧授权 grep 0

### 任务 4：删除证明、消费者清点、旧失败原件与旧回归

为什么做：R22 要的是“真退役”，不是“加了新门”；删之前要证没有别的调用方，删之后要有能复跑的定向回归，还要保住旧失败原件。
谁在什么时候用：`p26-test-writer`｜T003 之后、交卡之前｜拿 `git diff`、grep 读数与四组旧测试｜看到删除项逐条有“删前消费者→删后读数→谁接手”三列，旧回归全绿｜不改实现、不改冻结测试。
交付什么：

1. `acceptance/V4-removal/consumers.md`：三个删除项各一行——`isPlanningSaveName`（删前 2 行：定义 `:74`＋使用 `:2799`，0 测试）、`:2804` 的 `prd` 类型检查（删前 1 处）、confirm 直落路径（删前 1 处）；另加一行“P24 一处适配层调用”：删前位置（P24 卡 T004 的 `artifact` 两分支）、删后由 `planningSaveGaps` 单次调用替代、owner 主会话；每行给 `grep` 命令与读数、删后读数、动态未知说明。
2. `acceptance/V4-removal/grep.txt`：只对**源文件**断言，不对测试目录做树级 grep（测试里会出现名字字面量）：`grep -n 'isPlanningSaveName' tools/cli/stage-runtime.mjs` → 0 行（exit 1）；`grep -n 'planningSave' tools/cli/stage-runtime.mjs` → 0 行；`grep -n 'planningSaveGaps' tools/cli/stage-runtime.mjs` → 2 行（1 定义＋1 调用）；`grep -n 'judgePrdFirstWrite' tools/cli/stage-runtime.mjs` → 1 行（单次调用）。
3. `acceptance/V4-removal/breakdown-kept.txt`：`grep -rn 'breakdownArtifactCheck' --include='*.mjs' . --exclude-dir=node_modules` → 改后 **10 行**（基线 8＋本包 1 import＋1 调用；定义、3 checker、2 测试、dispatch import＋调用不变），证明“保留并组合”不是口头。
4. `acceptance/V4-removal/old-failure-original.md`：点名旧失败原件 `first-write-readout-02.json` 的原位（归档 `specs/archive/clean-architecture-quality-plan-20261208/` 下，T007`:111`、`:203` 引用）与只读保留方式；说明“本包不覆盖它”。
5. `ORACLE-P26-SAVE-ONE-GATE` 的结构断言：测试用 `readFileSync` 读 `tools/cli/stage-runtime.mjs`，用 `"isPlanning" + "SaveName"` 这类非字面量拼接断言旧名不在、`planningSaveGaps` 恰两处、`judgePrdFirstWrite` 恰一处调用；再跑四组旧测试。
不做什么：不改实现（若删不干净，回 T003 改，不在测试里放宽）；不改冻结测试；不把“grep 0”当唯一证据（要配旧回归）；不删 P24 组件文件。
前置：T003。
怎么做：先跑删除前 grep 留原件，再在 T003 落盘后跑同一命令；旧回归用下面门禁命令。
怎么验收：验收 5、6。
证据：`acceptance/V4-removal/`、`acceptance/V6-regression/`。
下游（含何时停）：P7 把 `ORACLE-P26-SAVE-ONE-GATE` 收进回归网；若某删除项出现动态消费者（运行时拼接的名字），停在本卡，把它改成“保留并标注 owner”，不硬删。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-22；spec 编号：FR-P26-001、FR-P26-002、FR-P26-003；AC-P26-004、AC-P26-006；本卡验收 5、6
- **输入**: T003 的 diff；`readiness/greps.output`（删前读数）；四组旧测试；T007`:111`、`:203`
- **文件 / 符号**: `tests/contract/p26-planning-save-gate.test.mjs`（补结构断言与便携负例）；`acceptance/V4-removal/*`；符号：`ORACLE-P26-SAVE-ONE-GATE` 等断言标签
- **动作**: 删前 grep → 删后 grep → 结构断言 → 旧回归 → 旧失败原件登记
- **使用场景**: `p26-test-writer`｜删除证明｜grep 与旧测试（`tests/contract/p26-planning-save-gate.test.mjs`）｜看到三列清点与全绿｜不改实现
- **输出 / 失败**: 输出清点表与读数；失败信号是删后仍有命中、或旧回归红
- **边界 / 禁止改动**: 实现文件、冻结测试、`check-stage-steps.mjs`、P24 组件
- **依赖**: T003
- **测试层级 / 技能**: 结构断言＋旧回归；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 真实仓库文件（只读）＋四组旧测试
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs tests/contract/human-confirmation-v3.test.mjs tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/portable-workflow-run.test.mjs --reporter=dot`
- **预期退出码**: RED 1（旧回归或结构断言红）；GREEN 0（旧回归必须绿；结构断言在 T003 后绿）
- **RED 目标失败**: 失败断言：ORACLE-P26-SAVE-ONE-GATE（T001 已写红）
- **GREEN 判定器**: ORACLE-P26-SAVE-ONE-GATE；该 oracle 转绿＋四组旧测试绿
- **证据**: `acceptance/V4-removal/`、`acceptance/V6-regression/`
- **覆盖上限**: grep 只证明静态文本 0 命中，不证明没有动态消费者（动态未知要写明）
- **停止 / 恢复**: 出现动态消费者 → 停本卡，改“保留并标注 owner”，不硬删
- **完成**: 前置＝T003 绿；完成条件＝三列清点齐＋`breakdownArtifactCheck` 10 行读数＋旧失败原件登记＋旧回归四文件绿

### 任务 5：两处文本句与交主会话的待插入原文

为什么做：写者要知道“确认要交哪五类件、地图件由谁写、失败码叫什么”；读 `build-prd` 的人要知道便携不是替代路。没有这两句，门在跑，人不知道怎么过。
谁在什么时候用：`p26-text-writer`｜T004 之后｜拿 `planning/SKILL.md` 第 5 步、`build-prd/SKILL.md` 与 `step-consumer-design.md` 规划第 5 行｜看到三处同句、旧文不删｜不改步骤编号、不改其它步骤段落。
交付什么：同一句写进两处，并把第三处（消费者说明）的待插入原文交给主会话：

- `planning/SKILL.md` 第 5 步：确认前必须交五类供件（`prd-map.v1` 地图件、它的显示回执、第 2 步批次、第 4 步复算、最小链回执）；地图件由内容作者在展示前写入证据区（含 `version` 与 `display` 回执），主持人展示的就是它；缺件时 `PLANNING_CONFIRM_*` 不落记录；保存时四件与展品地图必须同版，缺件或漂移 `PLANNING_SAVE_*` 且旧字节不动。
- `build-prd/SKILL.md`：`prd.md` 保存走同一判定；便携 `run` 的 terminal 记录不构成保存授权。
- `step-consumer-design.md` 规划第 5 行：同句待插入原文（owner 主会话）。
不做什么：不改第 6–9 步段落（P25 写集）；不改 `steps.json`；不改 `step-consumer-design.md`（主会话单写主）；不写 spec；不改 P24 第 5 步整段（只在它后面接一句）。
前置：T004。
怎么做：先写一句能判的话（点名五类件、两个失败码族、便携不授权），再用 `grep -F` 复核两处同字；第三处只交原文。
怎么验收：验收 4 的文本面并入结构断言（同句可 grep）。
证据：`acceptance/V7-sentence/`。
下游（含何时停）：主会话按待插入原文更新消费者说明；若两处无法同字（格式约束）或与 P24 的第 5 步段落冲突，停在本卡把差异写清，不各写一版。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: R-20、R-21；spec 编号：FR-P26-003；AC-P26-004；本卡验收 4（文本面）
- **输入**: `planning/SKILL.md:68-79`；P24 T004 的第 5 步段落；`build-prd/SKILL.md`；`step-consumer-design.md` 规划第 5 行；T002/T003 的错误码
- **文件 / 符号**: 第 5 步段落、`build-prd` 正文；文件 `planning/SKILL.md`、`build-prd/SKILL.md`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 写一句 → 两处同字 → `grep -F` 复核 → 交第三处原文
- **使用场景**: `p26-text-writer`｜交卡前｜两份技能正文（`planning/SKILL.md`）｜看到同句与旧文不删｜不改别的段落
- **输出 / 失败**: 输出两处句子与待插入原文；失败信号是只改一处、或与 P25/P24 的段落冲突
- **边界 / 禁止改动**: `steps.json`、`step-consumer-design.md`、第 6–9 步段落、spec
- **依赖**: T004
- **测试层级 / 技能**: 文本断言；`skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝两处可 grep；反向＝删任一处
- **RED/GREEN 门禁命令**: `bash -c "grep -F '<同句片段>' workflows/make-decision/flows/planning/SKILL.md workflows/build-prd/SKILL.md"`
- **预期退出码**: RED 1（文本句未落或旧文被删）；GREEN 0（两处各 1 次）
- **RED 目标失败**: 失败断言：ORACLE-P26-T005；删任一处后该命令非 0
- **GREEN 判定器**: ORACLE-P26-T005；两处命中；断言位置=测试文件的文本断言（T004 补）
- **证据**: `acceptance/V7-sentence/`
- **覆盖上限**: 只证明句子在、同字；不证明写者按它执行
- **停止 / 恢复**: 与 P24/P25 段落冲突时停本卡，按它们的句子改本包的插入点
- **完成**: 前置＝T004 绿；完成条件＝两处 grep 读数＋待插入原文已交

## 这一 Phase 怎么验收？

每条只写本包可判的条件，不写 AC 终稿编号（AC 由主会话并入 spec 时定）。

### 验收 1（R20 首写）：没有确认，第一版也写不出去；两路同一码

- **怎么验**：`p26-ac1-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-001/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-001/`。
- **怎样算通过**：规划任务、拆包当前稿成形、无含 `prd-map.v1` 的确认 → 公共入口 `run --action=draft --stage=make-decision --name=prd.md` 退出非 0、错误 `PLANNING_SAVE_CONFIRMATION_MISSING`、目标 `prd.md` 不存在；同一夹具换 `--stage=build-prd` 得到同一错误码；补一份五类齐的确认 → 两路各写一次都 exit 0、字节等于输入。
- **什么条件停手**：无确认仍写出文件；或两路阶段名给出不同错误码/不同判据；或 `mode=first` 与 `rewrite` 用了两套判据。
- 反例：只写 `decision-log.md` 的研究出口与一份“便携 terminal succeeded”记录，不写确认 → 仍拒。
- **证据是哪一份**：`acceptance/V1-first/bad-no-confirm.make-decision.output`、`bad-no-confirm.build-prd.output`、`good-first.sha256`、`two-routes-same-code.output`；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-001/`。
- **谁判**：`p26-ac1-judge`（未参与实现的独立测试者）；证明哪条：R20。

### 验收 2（R20 重写）：键一漂移就拒，加详情不拒

- **怎么验**：`p26-ac2-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-002/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-002/`。
- **怎样算通过**：先首写一份 `prd.md`；造一份 `material_sha256` 等于新字节的自核原件（`verifyDraftSelfcheck` 合同）；只加详情/覆盖行、把展品里“待建”的 task 文件列填成真名 → 重写成功；删除展品里的一个任务键、改动某行的任务名/一句话目的、或新增一个确认外任务键 → `PLANNING_SAVE_MAP_DRIFT`，且 `prd.md` 的 sha256 前后相等；把展品给的具体 `tasks/T*.md` 改成另一个具体路径 → 同样拒绝。
- **什么条件停手**：删/改/加键仍写；或第 7 步式的加详情行被误挡；或重写先被 `SELFCHECK_MISSING` 挡住（说明夹具缺自核原件，不是判据失败）。
- 反例：不造自核原件直接重写 → 期望 `SELFCHECK_MISSING`，记录“该红不是新门的红”，补原件后重跑。
- **证据是哪一份**：`acceptance/V2-rewrite/good-detail.output`、`bad-delete-key.output`、`bad-rename-key.output`、`bad-add-key.output`、`sha-before-after.txt`；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-002/`。
- **谁判**：`p26-ac2-judge`（未参与实现的独立测试者）；证明哪条：R20。

### 验收 3（R20 四件与 R21 确认）：每类缺件各一条具名负例

- **怎么验**：`p26-ac3-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-003/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-003/`。
- **怎样算通过**：（保存侧）拆包未成形 → `PLANNING_SAVE_BREAKDOWN_GAP`；缺/坏最小链回执 → `PLANNING_SAVE_MINIMAL_CHAIN_MISSING`/`_UNREADABLE`/`_FAILED`；展品被改一字节或展示 sha 不符 → `PLANNING_SAVE_EXHIBIT_DRIFT`；答复换版本/缺 display.id → `PLANNING_SAVE_VERSION_MISMATCH`；拟写无任务地图 → `PLANNING_SAVE_MAP_MISSING`。每条都断言 `prd.md` 的 sha256 前后相等（首写则文件不存在）。
  - （确认侧）五类供件齐、版本一致 → 记录写出，且键集仍恰为 `stage/decision/reply/material_refs/head/created_at`；`decision=revision-requested`（不批准）同样落记录，但保存侧另报 `PLANNING_SAVE_CONFIRMATION_NOT_APPROVAL`、不写 `prd.md`；缺任一类 → `PLANNING_CONFIRM_*`，确认目录 `*.json` 文件名快照不变；第 9 步细节确认（`material_refs` 无 `prd-map.v1`）不被本分支拦，走旧路径；非规划确认（`--stage=build-code`）不带供件 → 记录字段集不变、无新字段。
- **什么条件停手**：缺件仍落记录/仍写；或非规划记录多出字段；或展示时刻在未来的确认被接受；或非批准确认能授权保存。
- 反例：① 把答复里的 `display.id` 改成另一个 → `PLANNING_CONFIRM_VERSION_MISMATCH`；② 供件 ref 指向另一个任务的证据区文件 → `PLANNING_CONFIRM_SUPPLY_UNREADABLE`；③ 地图 `rows` 删一行 → `PLANNING_CONFIRM_SUPPLIES_REQUIRED` 或 `PLANNING_CONFIRM_BREAKDOWN_GAP`（按缺的类）。
- **证据是哪一份**：`acceptance/V1-first/bad-breakdown.output`、`bad-minimal-chain.output`、`bad-exhibit-drift.output`、`bad-version.output`、`bad-map-missing.output`；`acceptance/V3-confirm/good-record.json`、`good-revision-requested.json`、`bad-version.output`、`bad-foreign-ref.output`、`bad-fieldset.json`、`step9-unaffected.output`；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-003/`。
- **谁判**：`p26-ac3-judge`（未参与实现的独立测试者）；证明哪条：R20、R21。

### 验收 4（R22）：旧授权被删，P24 两处调用并入，保留项有据

- **怎么验**：`p26-ac4-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-004/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-004/`。
- **怎样算通过**：**行为主证据**＝验收 1 的“规划类型＋planning 档位、无四件 → 具名拒绝且字节不变”与验收 2 的“漂移拒绝”；**结构辅助证据**＝`grep -n 'isPlanningSaveName' tools/cli/stage-runtime.mjs` 0 行（exit 1）；`grep -n 'planningSave' tools/cli/stage-runtime.mjs` 0 行；`grep -n 'planningSaveGaps' tools/cli/stage-runtime.mjs` 2 行（1 定义＋1 调用）；`grep -n 'judgePrdFirstWrite' tools/cli/stage-runtime.mjs` 1 行（单次调用，替代 P24 两处）；`grep -rn 'breakdownArtifactCheck' --include='*.mjs' .` 10 行；`first-write-readout-02.json` 原位登记且未被覆盖；四组旧测试绿。
- **什么条件停手**：仍有旧授权命中；或两套门并存（两处组件调用仍在）；或为删旧门改了 `check-stage-steps.mjs`/`dispatch.mjs`；或 `breakdownArtifactCheck` 被整体删除。
- 反例：把 `planningPrdSave` 又写回 `planningSave` 的旧组合式 → 结构断言红。
- **证据是哪一份**：`acceptance/V4-removal/grep.txt`、`consumers.md`、`breakdown-kept.txt`、`old-failure-original.md`；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-004/`。
- **谁判**：`p26-ac4-judge`（未参与实现的独立测试者）；证明哪条：R22。

### 验收 5（R20 便携）：terminal 记录不是授权

- **怎么验**：`p26-ac5-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-005/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-005/`。
- **怎样算通过**：只有便携 terminal `succeeded` 记录、没有规划确认时保存 `prd.md` → `PLANNING_SAVE_CONFIRMATION_MISSING`，且 `run --action=draft --stage=build-prd` 不产生任何工作树 `prd.md`（除非同时满足四件）。
- **什么条件停手**：terminal 记录被当授权；或便携 `run` 在无确认时写出了 `prd.md`。
- 反例：在 terminal 记录里伪造 `result_ref` 指向证据区展品 → 保存仍拒。
- **证据是哪一份**：`acceptance/V5-portable/bad-terminal-only.output`、`portable-no-prd.txt`；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-005/`。
- **谁判**：`p26-ac5-judge`（未参与实现的独立测试者）；证明哪条：R20/R22（“不得成为替代路”）。

### 验收 6（回归）：旧路线与保留判据不变

- **怎么验**：`p26-ac6-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P26/acceptance/AC-P26-006/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P26/acceptance/AC-P26-006/`。
- **怎样算通过**：`human-confirmation-v3`（旧字段集）、`narrow-tool-human-confirm`（相对/不存在 ref 的旧用法）、`p6-breakdown-current-draft`（拆包判据）、`portable-workflow-run`（terminal 语义）四组输出与基线一致（同命令、同退出码、同关键行）；`decision-log.md` 正式意图变化仍被 `solutionResearchGateGaps` 拦（`stage-runtime.mjs:2829-2845` 未动）；类型=规划任务、档位未声明的任务在 `build-prd` 一路仍被同一四件判（不再“只凭类型写出”），在 `make-decision` 一路仍被 `unsupported make-decision artifact` 拒。
- **什么条件停手**：普通路线被新门挡住；或 `recordConfirmation` 字段集变化；或“类型=规划任务、无档位”的旧路线行为与设计不符却未被点名。
- 反例：用普通任务上下文跑新 confirm → 不出现 `PLANNING_CONFIRM_*`；无供件的 `recordConfirmation` → 键集不变。
- **证据是哪一份**：`acceptance/V6-regression/`（四组测试输出、字段集断言、档位缺省场景输出）；目录 `quality/evidence/build-code/P26/acceptance/AC-P26-006/`。
- **谁判**：`p26-ac6-judge`（未参与实现的独立测试者）；证明哪条：R21/R22 的边界（只规划、不改记录）。

## 怎么验证？

- **测试面一：合同测试**。`npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs --reporter=dot` 必须 0；六个 oracle 各有一正一反；`acceptance/V0-red/` 保留实现前的红读数。
- **测试面二：旧回归**。`npx --no-install vitest run tests/contract/human-confirmation-v3.test.mjs tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/portable-workflow-run.test.mjs --reporter=dot` 必须 0；这四份覆盖旧字段集、旧确认形状、拆包判据与便携语义。
- **不用测试面**：真实规划任务上的一次完整“调研→确认→拆包→保存”（需要真实任务、真实用户答复与宿主展示）不在本卡证明；由收口读者按真实任务判。checker 的第 5 步“已完成”绿灯不在本卡（见“已知不修”）。
- **证明上限**（必须随卡说清）：
  1. **展示时刻 vs 确认时刻**：本包只证明“确认绑的展示回执与地图 sha 一致、答复含 display.id 与版本”，不证明宿主真的展示了那一版；展示与确认之间被改字节，需要宿主侧展示捕获才能发现（owner：P24/P6/P14 的宿主检查点）。残余风险：确认记录可能诚实地记下“用户没看过的展品”。
  2. **最小链只证身份**：机器核可读、单链接、非空、sha 未漂移、`exit_code` 为 0（若有），不核回执里的命令是否真跑了最小链；内容由确认人与独立读者判。
  3. **地图只证键不证语义**：键与目的不漂移不证明确认过的地图本身是对的。
  4. **P24 依赖**：本包调用 P24 的 `judgePrdFirstWrite` 与 `prd-map.v1` 格式；组件未落盘或形状变化时，本包停在该依赖上，不造第二份。
  5. **删除证明是静态的**：grep 0 命中不证明没有动态消费者；动态未知项在 `consumers.md` 具名。
  6. **只证拒绝与放行**：不证明用户被正确服务、不证明宿主派发已启动。

## 下一消费者拿什么继续？

- **下游**：P7 回归网作者｜拿本卡与新测试文件的六个 oracle｜动作是把三类拒绝并入能红也能绿的回归网（可扩展断言，不重写本文件），并显式断言“旧授权仍 0 命中、`breakdownArtifactCheck` 仍保留、P24 一处适配层调用不再出现”。
- **对手方**：主会话（spec 单写主）｜拿十一格卡、验收 1–6 与 `P6-index-row.md`｜动作是写本包 spec 增量、串行并入 `spec.md` 与 `phases/index.md`，并同批改 P24 卡的两处调用点与地图逐行相等判据。
- **残余与未闭环**：第 5 步完成证据的循环（owner P24）；`tasks/T<n>-*.md` 是否也过门（owner P25）；展示时刻的字节绑定（owner P24/P6/P14）；`step-consumer-design.md` 的同句（owner 主会话）；旧确认记录不回填（owner 主会话逐任务告知）；P24 卡改动（owner 主会话）。
- **未验证项**：真实规划任务上的端到端保存；`prd-map.v1` 的最终字段形状（以 P24 落盘字节为准）。

## 派发预算

- **各次派发做什么**：T001 测试先行（独立测试作者）；T002 与 T003 同一位开发写者串行（同一文件 `stage-runtime.mjs`）；T004 由测试作者续做并跑旧回归；T005 由文本写者做。
- **哪一段与谁并行**：T005 的“句子”可与 T002–T003 并行起草，但落盘要等错误码定稿；T001 的六组断言一次写完。
- **超过预算写理由**：本卡不设次数上限；四件各一条正反例是 R20–R22 的硬要求。
- **审查轮次**：本 Phase 只派一次独立审查与一次独立测试（核内核 R1），不重开。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P26 保存与确认` 节的 `FR-P26-001…003` 与 Appendix A（续）的 `AC-P26-001…006`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `tools/cli/stage-runtime.mjs`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/build-prd/SKILL.md`、`tests/contract/p26-planning-save-gate.test.mjs`
- **依赖**: P24（包 4：prd-map.v1、display、judgePrdFirstWrite 组件与两处调用点的移除）；P25（包 5：stage-runtime.mjs confirm/review-record 分支）
- **写序（不当前置）**: 同写 `stage-runtime.mjs` 的包 10（P30）是后写者：按 `phases/index.md`「热文件 → 写序」总表落盘并重读前写者字节。
- **消费者**: P27 回归网作者；主会话（spec 单写主，兼 P24 卡协调）
- **gate_cmd**: `npx --no-install vitest run tests/contract/p26-planning-save-gate.test.mjs tests/contract/human-confirmation-v3.test.mjs tests/contract/narrow-tool-human-confirm.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/portable-workflow-run.test.mjs --reporter=dot`
- **oracle**: ORACLE-P26-SAVE-ONE-GATE、ORACLE-P26-FIRST-WRITE、ORACLE-P26-REWRITE-DRIFT、ORACLE-P26-CONFIRM-SUPPLIES、ORACLE-P26-CONFIRM-VERSION、ORACLE-P26-PORTABLE-NOT-AUTHORITY；断言位置=`tests/contract/p26-planning-save-gate.test.mjs`（T001 新建并先写红；本卡写作时该文件尚不存在，属新建标签的同一批）；ORACLE-P26-T005
- **evidence_path**: `planned: quality/evidence/build-code/P26/acceptance/V0-red/`、`…/V1-first/`、`…/V2-rewrite/`、`…/V3-confirm/`、`…/V4-removal/`、`…/V5-portable/`、`…/V6-regression/`、`…/V7-sentence/`
- **STOP**: 真实 `prd.md` 地图解析失败、第 7 步续写被误挡、两路阶段名判据不一致、旧调用方形状无法兼容、P24 组件未落盘/签名不符、或与 P24/P25 的插入点冲突时停该条路径；找对应任务持有者修；其余门继续，原失败原件不删
- **覆盖需求**: R20、R21、R22
- **Done**: 前置＝本卡开工就绪表十一条命令真跑过且读数落盘（run-checks 那条是诊断读数，不作门）；完成条件＝验收 1–6 各有本次运行原件、六个 oracle 绿且 `V0-red` 有实现前红读数、旧回归四文件绿、`git status --short` 只含写集；只能人读的项未执行时记 `incomplete`，不记为 Done

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P26-001**：pass（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-001/verdict.md`）
- **AC-P26-002**：pass（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-002/verdict.md`）
- **AC-P26-003**：pass；AC 文字修订后重判 pass；原判 inconsistent 保留（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-003/verdict-rejudge.md`）
- **AC-P26-004**：pass；AC 文字修订后重判 pass；原判 inconsistent 保留（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-004/verdict-rejudge.md`）
- **AC-P26-005**：pass（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-005/verdict.md`）
- **AC-P26-006**：pass（证据：`quality/evidence/build-code/P26/acceptance/AC-P26-006/verdict.md`）
