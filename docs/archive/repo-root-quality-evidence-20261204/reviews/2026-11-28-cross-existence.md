# 跨卡核对：存在性与归属

核对对象：`specs/delivery-quality-review-20261127/phases/P1..P10-*.md` 十张卡。
仓库根：`/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`
执行日：2026-11-28。只记事实，不提建议；已正确处理项不列。

## 1. 总数

抽取方式：把十张卡里所有反引号片段抽出后按类分检，逐条在工作树里核。

| 类别 | 抽取数 | 存在 | 不存在 | 不存在但卡上标「新增／待建」且给了 Task | 不存在且卡上无人建 |
| --- | --- | --- | --- | --- | --- |
| 文件路径（字面，去重） | 493 | 194 | 299 | 292 | 7 |
| 其中 `quality/**` 证据落点 | 267 | 0 | 267 | 267（都是「证据是哪一份」的落点） | 0 |
| 其中 生产／方法／测试路径 | 226 | 194 | 32 | 25 | 7 |
| 函数／字段名（去重） | 190 | 131 | 59 | 53 | 6 |
| 命令／命令行 | 92 | 90（目标文件存在） | 2（目标文件为待建） | 已标待建 | 0（但 2 处命令写法跑不通，见下） |
| `path:行号` 引用 | 764 | 764（行号都在文件长度内） | 0 | — | — |
| `path#anchor` 引用 | 30 | 30（锚点均可解析） | 0 | — | — |

核实命令（代表）：
- 路径/函数：`python3` 抽 token + `os.path.exists`；函数用 `grep -rlF --exclude-dir=node_modules --exclude-dir=.git`。
- 行号：`wc -l` 与 `sed -n '<n>p'` 对照。
- 命令：读 `tools/cli/*.mjs` 的 argv 解析段（`parseArgs`／`parse(argv)`）与 `package.json` 的 scripts。

**结论：有几处点名了不存在的东西 = 13 处**（6 个符号名 + 7 个文件，分属 P0-1～P0-4 与 P1-1 五组），另有 2 处命令写法跑不通、2 处行号指错内容、1 处对 P7 现文的陈述不成立。**假归属 = 5 处。**

## 2. 问题清单

### P0-1（严重）P9 把 3 个符号与 1 个测试文件归给 P8，P8 卡 0 命中

- 卡与原文：`P9-cost-reflection.md:413`「`skills/decision-maker/scripts/dispatch.mjs`：`unit_reflection` 进 `REQUIRED`，生成 `dispatch_id` 并写 brief，加 `verifyUnitReflection`/`renderUnitReflection`；`tests/contract/p8-unit-reflection-dispatch.test.mjs` 断言缺记录退 `UNIT_REFLECTION_MISSING`」。
- 核实：`grep -rn "unit_reflection\|verifyUnitReflection\|renderUnitReflection" specs/delivery-quality-review-20261127/phases/` → 只在 P9 命中；`grep -c unit_reflection P8-execution-enforce.md` → 0；`ls tests/contract/p8-unit-reflection-dispatch.test.mjs` → No such file。
- 结果：4 个名字在 P8 卡、在仓库都 0 命中。P8 卡没有任何 Task 写它（T023 只列 `prior_qa`／`triage`／`reflection`／`method_refs`／`dispatch_budget`）。同一文件 `P9:414` 起各行把其它子面标了 blocked 与 owner，只这一行写成 P8 的「具名交付」。

### P0-2（严重）P9 把 `verifyStepEvidence` 的调用归给 P7 的 `check-stage-steps.mjs`，P7 卡 0 命中

- 卡与原文：`P9-cost-reflection.md:416`「P7 的 `check-stage-steps.mjs` 调 `verifyStepEvidence`」。
- 核实：`grep -n verifyStepEvidence P7-gate-semantics.md` → 无输出；`grep -n verifyStepEvidence tools/cli/check-stage-steps.mjs` → 无输出。
- 结果：函数与调用点都不存在。P9 自己在 `:402` 把 `verifyStepEvidence` 列为 P9 的 task-store 新函数，`:707` 又写「P7 的门在 check-stage-steps.mjs 调 verifyStepEvidence」，两处都与 P7 现文不符。

### P0-3（严重）P10 把 `context_consumption` 六列的强制归给 P8，P8 卡 0 命中

- 卡与原文：`P10-contract-closeout.md:177`「补六行 `context_consumption`（列、读者、原件、判词）；写者是审查者，派发处强制归 P8」；`:591`「六列与占位符的强制归 P8（模板归 T023、拒绝记录归 T026）」。
- 核实：`grep -rn context_consumption specs/.../phases/` → 只在 P10 命中；`grep -c 六列 P8-execution-enforce.md` → 0。
- 结果：P8 卡既无 `context_consumption`，也无六列；T023 的字段清单是 `prior_qa`／`triage`／`reflection`／`method_refs`／`dispatch_budget`。六列模板的现写主是 `P2-pointer-dispatch.md:504/545` 的 T004。

### P0-4（严重）6 个 P8 契约测试文件不存在，只写「独立测试作者」，没有 Task

- 卡与原文：`P8-execution-enforce.md:379`「`tests/contract/p8-consumer-enforcement.test.mjs`、`p8-dispatch-inputs.test.mjs`、`p8-invalidation-consumer.test.mjs`、`p8-phase-dispatch.test.mjs`、`p8-closeout-consumers.test.mjs`、`p8-method-readback.test.mjs`｜独立测试作者写并冻结；`p8-dev` 只读｜各 Task 开工前预写」。
- 核实：六个路径逐个 `ls` → 全部 No such file；`grep -n "p8-.*test.mjs" P8-execution-enforce.md` 的六处引用中无 Task 编号。
- 结果：角色写了，可核的 Task 没有。P8 的 `:382` 只交代索引写集把测试写成 `quality/tests/p8-*.test.mjs` 是笔误。

### P1-1（中）P9 同一张卡对 `assertStageReflection` 给出两种身份

- 卡与原文：`P9:419`「P9 的 store 函数是这些读取面的输入：`readUnitReflection`、`readStageReflection`、`assertStageReflection`、`verifyStepEvidence`…」。
- 对照：`P9:402` 的「接口符号清单」八项里没有它；`P9:539`「**不交** …`assertStageReflection` 调用者」；`P9:414`「恢复条件：…`assertStageReflection` 自由函数」且 owner=`lead`、子面 blocked；`P9:536` 自述「`assertStageReflection` 全仓 0 命中」。
- 核实：`grep -rn assertStageReflection .` → 只在 P9 卡 3 处；`grep -n assertStageReflection runtime/task/task-store.mjs` → 无。
- 结果：仓库 0 命中；卡内一处当 P9 函数、一处说不交、一处归 lead，三种说法并存。

### P1-2（中）2 处命令写法在真实 CLI 上跑不通

- `P8:280`「`node tools/cli/check-delivery-claims.mjs --task-path <任务根>`」。
  核实：`tools/cli/check-delivery-claims.mjs:15-24` 的 `parse()` 只接受 `--key=value`，遇到 `<任务根>` 抛 `invalid argument`。
  同工具在 `P7:411`、`P10:622` 都写成 `--task-path=<任务根>`，形式可用。
- `P8:280`「`node tools/cli/task-close.mjs`（受控副本，不写真实 close）」。
  核实：`tools/cli/task-close.mjs:22` 要求首个参数是 `prepare|confirm|execute|manual-close|complete|status|close` 并强制 `--project= --task=`；无参数抛 `usage:` 退 1。该句被写成「好变体必须收口通过」的一步，按现写法不可能退 0。

### P1-3（中）P10 引用的两个行号指错内容

- 卡与原文：`P10:300`「预算分支 **P7/T021 与验收 6**（`P7-gate-semantics.md:1095` 的 T021、`:420` 的验收 6「预算分支真的走过」）」。
- 核实：`sed -n '1095p' P7-gate-semantics.md` → 「17 条替代只证…」（属 T020 段）；`sed -n '420p'` → 「V5-1 夹具 I …`gate_coverage` 报 uncovered」（属验收 5）。
- 实际位置：T021 标题在 `P7:1180`，验收 6 标题在 `P7:436`，"预算分支真的走过" 句在 `P7:66/1183`。

### P1-4（中）P10 对 P7 现文的陈述与 P7 现文不符

- 卡与原文：`P10:78`「P7 卡自述承接行 4、9，与该裁决不一致，以裁决为准，由 P7 作者回改」；`P10:553` 同义。
- 核实：`grep -n 承接 P7-gate-semantics.md` → `:17` 与 `:477` 都写「承接第 1、2、3 行」；`:490`（行4）与 `:495`（行9）明写「不承接：归 P8／P9」。
- 结果：P10 说 P7「自述承接 4、9」在现文里找不到；「回改归 P7 作者」在 P7 卡也没有对应 Task（T016–T021 无一条改承接表）。

### P2-1（低）P3 的 build-prd 面指向 P6/T013，但 T013 不覆盖该面

- 卡与原文：`P3:176`「build-prd：本任务无 PRD，跑不了；未承接，待 P6/T013 加 Task 确认」。
- 核实：P6 的 T013 是 `P6:1012` 起「分级接上、三职责退回、指纹驳回、方向三段 unavailable、结论联动」的 wh-review 历史结账与回放；`grep -n build-prd P6-parallel-goals-and-closeout.md` → 只在卡头/边界提及，无 Task 承接审查面。
- 结果：Task 编号存在，内容不覆盖；「未承接」的事实仍成立，指错了确认对象。

### 线索复核（不计入问题数）

| 线索 | 复核结果 |
| --- | --- |
| P8 点过 `record-phase-dispatch.mjs`、`readPhaseDispatch`、`phaseDispatchGaps`，全仓 0 命中 | 全仓 0 命中成立；但十张卡也 0 命中这三个名字，无法复核「P8 点过」。P8 现文只写 `phase_dispatch`（`P8:143` 明写「全仓没有 writer/parser」、owner=T025）。 |
| P9 的 `assertStageReflection` 全仓 0 命中 | 成立（见 P1-1）。 |
| P3 六面改「未承接，待 X 确认」 | 成立：`P3:175-184`、`:311-320`，且 `:320` 把「未承接项仍写归 X 而没有 Task」定为失败。六面目标卡 P1／P4／P6 均无对应 Task，其中只有 build-prd 面的 Task 引用错（P2-1）。 |
| P7 的 `check-phase-acceptance.mjs` 归 P7/T019 | 成立：`P7:569` 列为新增（T019），`P7:1024` 写 `checkPhaseAcceptance` 与 `main`；文件当前不存在（待建）。 |

## 3. 假归属清单

判定口径：目标卡存在 → 查该卡是否有对应 Task 或验收；有则「落实」（不列），无则「假归属」；目标卡不存在则为「错引用」（本次 0 处，十张卡 P1–P10 全部存在）。

**假归属 5 处：**

| # | 出处 | 归属原文 | 目标卡实况 |
| --- | --- | --- | --- |
| 1 | `P9:413` | 单元复盘→派发，成果「`unit_reflection` 进 REQUIRED、`verifyUnitReflection`／`renderUnitReflection`、`p8-unit-reflection-dispatch.test.mjs`」归 P8 | P8 卡 0 命中这三个符号与该测试；T022–T028 无一条写复盘进派发。只有 `P8:328` 提 `dispatch_id`（作为 `verifyUpstreamEvidence` 已有模式）。 |
| 2 | `P9:416` | 声明步证据「P7 的 `check-stage-steps.mjs` 调 `verifyStepEvidence`」归 P7 | P7 卡 0 命中 `verifyStepEvidence`；T016–T021 无一条写 store 收据校验。 |
| 3 | `P10:177`、`P10:591` | `context_consumption` 六列「派发处强制归 P8」「模板归 T023」 | P8 卡 0 命中 `context_consumption` 与「六列」；T023 字段清单无此键。 |
| 4 | `P3:176` | build-prd 审查面「待 P6/T013 加 Task 确认」 | T013 存在，内容是 wh-review 分级结账与历史回放，不含 build-prd 面。 |
| 5 | `P10:78`、`P10:553` | 「P7 卡自述承接行 4、9…由 P7 作者回改」 | P7 现文只承接 1、2、3，行 4、9 明写不承接；P7 无改承接表的 Task。 |

**落实的归属（供对数，不逐条展开）**：包十五行 1–3→P7（T016／T018／T019；行 2 由 T019 判据语义覆盖）；行 4–8、12→P8（T022–T027，`P8:157-173` 有行→Task 表）；行 9–11→P9（T031／T029＋T030／T033）；行 13–15→P10（T036／T035／T038）；R25 的聚合门→P7/T017、预算分支→P7/T021、终末证据→P8/T026、单元复盘→P9/T029＋T030。R25 的「路线卡」写明无承接者（`lead`），不是假归属。

## 4. 已正确处理的不列

按约定，本节不列已正确标注「新增／待建／未建＋owner」的项：P2 的 `pointer-dispatch.test.mjs`、P3 的两份单元合同、P4 的两条契约测试、P7 的 3 个新文件与 6 条契约测试、P9 的 6 条验证件、`runtime/task/stage-cost.mjs` 与 `tools/cli/check-stage-cost.mjs`、`check-phase-acceptance.mjs`，以及 267 个 `quality/**` 证据落点。
