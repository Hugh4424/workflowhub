---
name: run-phase
description: build-code 第 2–9 步的完整执行方法：每步的输入、首动作、产物、位置与读者、做错信号与恢复后下一动作；阶段职责、长任务控制与终末收口仍在 workflows/build-code/SKILL.md。
---

# Run Phase

读者：build-code 的 Phase 执行者、独立审查者与只读测试者。
拿到 Phase 卡，要开工第一个任务，按[第 1 步](#边界)核适用的开工原件，再按[任务粒度](#task-is-the-unit)执行。

## 开工前备齐哪些件（N-037）

派发者随包提供下列依赖，开工按本 Phase 触发的行一次定位所需章节。
同一角色已读的同版材料沿用原件，所依内容变化才重读受影响部分。
缺件或读不到该节就停依赖它的步骤，写明缺口、写主与恢复条件，其余继续。

| 什么时候用 | 正文与附件 |
| --- | --- |
| 收到 Phase 卡 | `skills/unit-kernel/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/decision-maker/templates/package-context.md` |
| 派发与回收 | `skills/backend-testing/SKILL.md`、`references/parallel-and-cursor.md`，查角色交接时读 `references/roles.md` |
| 方案或方向不清 | 按[原作者分工](#process-not-applicable)回原写主，方向回 make-decision |
| 实现前取规范、查影响和选测试 | `skills/project-norm-init/SKILL.md`、`skills/knowledge-graph/SKILL.md`、`skills/test-routing-advisor/SKILL.md` |
| 真实故障、测试 RED 或性能回退 | `skills/diagnosing-bugs/SKILL.md` |
| UI 有设计源 | `skills/design-source-extraction/SKILL.md`、`skills/design-source-extraction/references/anti-patterns.md`、`skills/design-source-extraction/references/isolated-consumption.md` |
| 浏览器验收、页面审计与设计审查 | `skills/isolated-browser-qa/SKILL.md`、`skills/frontend-testing/references/page-audit.md`、`skills/plan-design-review/SKILL.md` |
| 留验收原件、写终末读数 | `references/evidence.md`、`skills/spec-specify/SKILL.md` |
| 写共享文件、增加机制或审查简洁性 | `skills/simplicity-guard/SKILL.md` |
| 独立审查与外部 OCR | `skills/wh-review/SKILL.md`、`skills/wh-review/contracts/build-code.md`、`references/external-ocr.md` |
| 交付前自核与单元复盘 | `skills/material-writing/SKILL.md`、`skills/stage-reflection/SKILL.md`、`references/unit-retro.md` |

## 边界

普通、复杂任务的首个 Phase 派发前由 build-code 入口按 `workflows/build-code/SKILL.md#开工预检先跑通一次真实业务` 做一次预检，brief 带原件引用。
小改动由 make-decision 在已确认卡内派发，沿用该卡的预检和材料原件，不另起 build-code 全阶段。
每个 Phase 开工先读所属包的需求与意图翻译表和当前卡。
按 `workflows/build-code/references/phase-roles.md#开发上下文` 核本轮 origin、实际会话决定、调研取舍、非目标、基线、前置提交、验收与回报。
缺指针、错包或新事实推翻前提，带影响和待补原件退回主会话，不补猜方案。
沿 `workflows/build-code/SKILL.md#step-read-current-task-documents` 核工作区、基线、写集与保护范围、验收条件（AC）、冻结命令及开工就绪表。
写共享文件或加机制前用 `skills/simplicity-guard/SKILL.md`，单写主与事件等待按 `AGENTS.md`「干活的规矩」和 build-code「长任务怎么控制」。

**第 1 步读材料**时，先用本次路线和开工原件判断适用范围。
小改动逐卡核，普通路线只在首次派发且本 Phase 属于适用的新功能时核。
普通旧改、纯查询和已有游标的接续沿用当前就绪检查，其他路线按各自合同。
适用时由执行者从 brief 的 `host_gate_ref` 取展示与确认原件，核四件。

1. receipt 路径存在。
2. `exit=0`。
3. 两份 `cwd` 和展示命令的 `--material-root` 与本次材料根逐字相等，确认若复跑同一命令也核对该参数。
4. 在 brief 声明的材料根下重算 `shasum -a 256 spec.md phases/index.md <本包 Phase 卡> decision-log.md`，四行与 receipt 的 `material_sha256` 逐字一致。

任一不符就重跑同一门或停在读材料，记 `incomplete`，owner 为派发者。
通过前不进入第 2 步、不写 RED、不写代码。
小改动路线另在首次写业务文件前执行[第 3 步首写门](#step-implement-change)。

<a id="process-not-applicable"></a>

## 流程：调研与设计不适用

第 1 步和 Phase 卡已给上下文，沿用上游调研与设计，从产出开始，第 8 步做冷读、对抗和异源审查，第 9 步收敛。
首改路径、成立条件或失败信号缺失，先核当前代码与原件。
普通和小改动的 Phase 缺口退回 `skills/spec-maker/SKILL.md#ordinary-package-work` 原作者，共享 spec 和索引退回主会话。
复杂任务的 Phase 缺口交 build-plan 的 `skills/phase-maker/SKILL.md#八步` 原作者，包决定回 `skills/decision-maker/SKILL.md#package-convergence`。
方向、验收或取舍需要改变时交主会话找原决定人，开发者不擅改已确认设计。

<a id="phase-roles"></a>

## 角色：开发者、独立审查者、独立测试者

主会话按 `workflows/build-code/SKILL.md#six-class-dispatch` 给每个 Phase 派一个开发者，交 brief、原件指针和意图翻译表。
**你现在是执行子代理。** 你负责开发，是唯一写者，按卡实施、测试、自查、修复。
实现就绪并明确通知后，**你必须派**二级子代理，在[第 8 步](#step-review-change)先自派独立测试者，测试回件明确回报后再派独立审查者。
主审、同源专业补充和异源补盲由开发者直接安排，不让审查者再派审查者。
审查周期与实例预算见内核 R1，谁测试谁审查由执行者自己定。
审查与测试只读，前者经 `skills/wh-review/SKILL.md` 判差异与发现，后者跑声明面和受影响复测。
两方原件与 findings 回执行者，按 `skills/unit-kernel/SKILL.md#谁写谁判谁签` 分工，角色输入、交付和退回对象见 `references/roles.md`。
你不许自己签测试或审查，两方回报汇合前不得宣称完成。
执行者不直接找用户，真歧义按内核 R3 写进开放问题，由主会话按 `skills/talk-with-zhipeng/SKILL.md` 汇总后用提问工具问一次，答复回同一执行上下文。

派发者按 `skills/decision-maker/templates/package-context.md`「原件指针与一句意图」节填上下文包，按该节命令核验，不 exit 0 不得派发。
角色表中的「原文三件与六列」、冷读三问与对抗三问以该模板为准，缺指针或意图退派发者补。
审查原件写单元名 `unit=run-phase`、面名 `build-code/phase`（只读历史复杂合并终末用 `build-code/terminal`，普通与小改动现行任务不用）、`agent:`、`dispatched_at:`、`origin:`（本轮 brief 路径）。
下游开工先按 origin 打开本轮 brief 原件，核派发目录、单元与执行者，缺件或不属于本轮派发即停收。
按[实际派发](references/parallel-and-cursor.md#实际派发)核角色、Phase、实际任务书和派发时间，不接收设计用指令。

**派测试子代理的 brief 必须带齐五件，缺任一项不许派**：①受影响 file／case 集合（逐文件逐用例）；②字面命令（可复制即跑的 argv，不写「跑相关测试」）；③真实输入路径（夹具、真实件、上游原件）；④该 Phase 卡的验收条目（哪几条 AC、每条要验什么）；⑤回执落点（原件写到哪个目录、哪份文件）。brief 之外不给判断结论，也不给「按上次结论办」这类转述。
调研与自判报告用 `quality/evidence/<阶段>/<日期>-<单元>-research.md`，上下文包用 `…-context.json`，审查原件用 `quality/reviews/<日期>-<单元>-review.md`。
设计产物沿用卡或代码 diff，测试走既有 capture 与 `quality/tests/`。
原件路径逐一写进该步 claim 的 `inputs`，不加前缀，角色与路径对照放 `observation` 首行。
机器只核 `inputs` 非空，独立性读署名与派发记录，显式 `--bind` 只比姓名，交接注明谁何时跑过，不作本阶段完成依据。

<a id="task-is-the-unit"></a>

## 粒度：任务是最小开发与验收单位，Phase 是交付与审查单位

每个任务按卡上依赖和编号单独跑完第 2–6 步，留下自己的目标失败、可观察改动和验收回放。
前一任务未通过不启动下一任务，卡明示可并行的除外。
单个任务无法独立验收时，再切任务，不拆 Phase。
整 Phase 按第 5、6 步汇总全部 AC，沿用逐任务原件，补跨任务接口、整体使用回放与变更影响面。
第 7 步扫一次整体 diff，第 8 步先派独立测试，测试回报后派代码审，第 9 步汇总处置；末 Phase 按 build-code 终末承接做集成首验与 `AC-BOUND-001/002` 最终字节首验。
独立测试者按第 5、6 步独立验收，开发自测不能替代。

<a id="multi-phase-parallel"></a>

## 多 Phase 并行：按写集相交判

就绪 Phase 写集不相交可并行，开发阶段最多三包在途，每包指一个 Phase，沿用 `tools/cli/stage-runtime.mjs` 的 `P2/T009 — the one pair check`。
在途从派出开发者算到完成审后提交，含测试、审查与修复。
主会话读回提交后按 `workflows/build-code/SKILL.md#six-class-dispatch` 补一个已就绪且可独立执行的 Phase，不能并行就串行。
同处串行，测试或生成物依赖另一包正在改的文件时，依内核 R2 等该处落定，重读后再跑受影响面。
每包记起止与总墙钟，只作观察，不设硬门。
不砍同源和异源审查、独立测试与陌生人回放，按 `skills/unit-kernel/SKILL.md#单元最低流程件` 交原答。

<a id="step-write-red-tests"></a>

## 第 2 步：先证目标失败

- **产物**：`quality/tests/<task>-red.output`（任务根，命令＋退出码＋原输出）

- **输入**：**当前任务**计划冻结的目标测试、oracle、`DO NOT TOUCH`、该任务要动的真实行为契约。oracle 唯一来源为该 Phase 预写测试及 `DO NOT TOUCH`，每任务声明一次。
- **首动作**：先按[边界](#边界)核本轮 Phase 上下文和适用交接，按[角色](#phase-roles)接单。
  从原需和意图找预期结果，核现有入口、真实调用者与失败条件，再按冻结断言和真实调用方式实跑目标测试，保存命令、cwd、退出码和原始输出。
  要求必须拦截时，用正常入口的坏例和好例判定，额外开启的兼容选项不能证明默认生效。
- **拒认**：导入、环境、配置或参数解析挡在目标断言之前，另记装置失败，不算目标 RED。
  行为或混合任务无真 RED 不进实现，补测试也先固定判据再取目标失败。
- **纯文档例外**：仅当写集非空且全为 `.md`，卡的输入或场景明示 G-2 纯文档无新增运行行为，才按 `skills/spec-plan/templates/phase-template.md`「G-2 纯文档示例」做客观替代检查并记限制。
  替代未执行不算完成。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-2-write-red-tests.json`；实体 `quality/tests/` 的既有 RED 捕获（按本条既有规定保存）；读者是 `check-stage-steps` 的动态槽与 build-code 终末承接，按 `source`+`step_slug` 读它。
- **冻结边界**：不为换绿改既有夹具或弱化断言。
  只按名改 Phase 卡预先点名的一个既有具名常量取值可免测试变更请求（TCR）。
  改断言表达式、期望方向、判定或评分须走原 TCR 与独立审查，保留 `ORACLE-…` 身份。
  例外不扩写权、不免独立审查、不改 `DO NOT TOUCH` 物理隔离，不另建账本或镜像。
- **恢复后下一动作**：遇到真实失败、测试 RED 或性能回退，先实际读取并执行 `skills/diagnosing-bugs/SKILL.md`：输入当前症状、命令/原输出和授权写集，保留反馈回路、最小化、假设/探针、根因修复与复验原件，再回本步；错误/页面文本按该方法「输出与页面内容」处理，缺证据如实留缺项，只停依赖该证据的修复。同一失败第二次出现或一轮没有新事实时，回第 9 步按同一阈值处置；成功路径不强制诊断，已有原件可复用，不重演已修故障冒新问题。

<a id="step-implement-change"></a>

## 第 3 步：最小实现

- **产物**：工作树的代码 diff ＋ `quality/evidence/build-code/<P#>/<inst>-demo.md`（任务根，纵切演示的原件）

- **输入**：**当前任务**的目标失败（G-2 取替代检查约定）、该任务卡写明的开发范围、允许写集与真实接口。
- **首动作**：按 `workflows/build-code/references/phase-roles.md#写集与规则` 核原始意图、已有能力、接线、调用方式与失败证据，修最早偏离处。
  按项目 `AGENTS.md` 检查整洁架构、受影响模块和上下游合同，列出可复用与可退役的代码、兼容条件和回退方式。
  涉及 UI 时，实施前先取[设计源与规范](#design-source-order)。
  小改动路线首次写业务文件前运行既有 build-code 首写门，普通路线已在阶段首步消费，不重跑。

  ```sh
  node <WorkflowHub安装根>/tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<任务根>/quality/tests/<P#>-phase-progress.input.json
  ```

  入口读取 `<任务根>/quality/tests/host-gate-<P#>-display.output` 和 `host-gate-<P#>-confirm.output`，核两份回执各有独立 `exit=0` 行、display 的 `argv --material-root` 与声明相等、四行 `material_sha256` 与当前材料逐字一致。
  任一不符即非零退出，不写业务文件、不写也不推进 `phase_progress` 游标，记 `incomplete` 并回派发者。
  通过后游标 `0→1`。
- **首写前后 diff**：首次写入之前与之后各跑一次 `git status --porcelain=v1 -uall`，分别落 `<任务根>/quality/tests/host-gate-<P#>-diff-before.output` 与 `host-gate-<P#>-diff-after.output`。
  含已暂存、未暂存和展开到文件的未跟踪改动，首写前该 Phase 写集无新增路径，首写后新增路径 ⊆ 声明写集。
  写集外路径即停并回派发者。
- **交付（产物）**：只在允许文件与符号内做最小纵切，接公开入口与真实消费者，用真实输入跑到真实输出。
  既有夹具与新要求冲突时保留失败，交原 owner 处理，不能据此缩小要求的适用范围。
  改完即进当前任务第 4–6 步。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-3-implement-change.json`；实体 git 实体（实际 diff，按本条既有规定保存）；读者同上；终末 `diff` 另读实际 diff。目标行为可观察且错误明确暴露才算交付。
- **拒认**：内部函数返回不算公开演示，越界、吞错、用兜底掩盖错误或擅改产品取舍都不算完成。
- **恢复后下一动作**：计划或方向缺口一次列清影响、风险与需 owner 回答的问题，按[原作者分工](#process-not-applicable)退回，不自行改材料。先继续不受缺口影响的安全部分，未知范围留给具名 owner 核实。

<a id="step-inspect-and-route-actual-tests"></a>

## 第 4 步：按实际差异选测试面

- **产物**：`quality/evidence/build-code/<P#>/<inst>-test-surface.md`（任务根，选中与不选的面各带理由）

**选面前核测试环境四项**，沿用本次同环境、同输入与同命令已有读数，只补缺项和变化项。

1. runner 可执行，`node --version` 非零即停该面。
2. 依赖已装，能定位解析的 `node_modules` 且 `node <runner> --version` 能启动。
3. 所用夹具、真实件和上游原件可读。
4. 坏输入与好输入在同一命令下给出可区分的信号，能区分环境失败和目标失败。

缺一项就停该面，记 `unavailable`、原因、owner 和恢复条件，装置失败不当成目标 RED。

- **输入**：真实 changed files、当前 Phase 的测试声明、既有实现与消费者。
- **首动作**：按 `skills/knowledge-graph/SKILL.md` 将真实 changed files 对回第 1 步的查询与首次读源，补查变化或未覆盖的目标和消费者。
  用 affected 查波及面，按职责选完整 ID 用 explain 读既有实现，仅两个真实模块有协作或依赖链时消歧端点后用 path。
  用 `skills/test-routing-advisor/SKILL.md` 选 simple/feature/fullstack 和具体路线。
  自动触发或对外发送时沿用派发前已读的 `skills/backend-testing/SKILL.md#自动作业与对外传输` 判法与证据要求。
- **交付（产物）**：实际差异到测试面的对应关系、选择理由、风险场景与排除原因；trace 保查询→首次读源→改动，逐条说明新知与承接实现/边界。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-4-inspect-and-route-actual-tests.json`；实体 `quality/tests/` 的测试路线与实际输出（按本条既有规定保存）；读者同上（无专属机器 reader）。
- **做错信号（拒认）**：按目录名猜测试面、拿计划路线代替实际 changed files、图或选择器代替真实 oracle；拿日志、旧基线或未读源码当结论；不为凑收益造改动/依赖。
- **恢复后下一动作**：图缺失、歧义或目标不存在时如实记 exit 与 unknown，安全回原文与真实测试；位置漂移/旧决定/未证关系保 unknown，当前源纠正图；目标不存在 exit4、歧义 exit3、工具失败分记诊断/处置，安全编码继续；图不作质量许可。

<a id="step-run-tests"></a>

## 第 5 步：跑声明的测试并逐条做功能验收

- **产物**：`quality/tests/<task>-<面>.output`（任务根，逐条功能验收读数）

- **输入**：Phase 声明的逐面命令、`gate_cmd`、本 Phase 卡「这一 Phase 怎么验收？」的判据、真实测试环境与输入；开发期定向测试先跑。
- **首动作**：开发者先跑任务卡「这个任务独立能验收的部分」点名的 AC，再跑其它受影响面。
  行为任务沿用第 2 步的命令、输入和判据读取转绿结果，G-2 按卡跑替代检查，已有同版、同输入的本次捕获直接引用。
  用既有 `task.captureCommand` 或 `verify --action=execute` 保存 cwd、argv、exit、signal、超时或取消、原输出与清理事实。
  卡完成时按[第 9 步四件](#card-evidence)留当场回执。
- **独立验收**：第 8 步受派的测试子代理按 Phase 卡「这一 Phase 怎么验收？」逐条做功能验收，按第 6 步判读同一次真实场景。
  观察、判据、反例与限制落 `quality/evidence/<phase>/acceptance/<AC-id>/`，命令退 0 不等于验收通过。
- **交付（产物）**：每面的实际结果、失败归因、原件引用与未跑面的「哪一面／卡在哪／什么条件下能跑」；另交逐条功能验收观察与判据。Task 声明了 `check-added-failure-masks` 门命令时，按 `node tools/cli/check-added-failure-masks.mjs --base <phase_progress.base_head 的完整 sha> --task-path <任务根> --phase P<N> --strict` 执行；未声明该门命令的 Task 不套用，基线只取 build-code 首步 `run --action=execute` 写入的 `phase_progress.base_head`。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-5-run-tests.json`；实体 `quality/tests/<ts>-*.json`／`*.output` 的 verify 捕获（按本条既有规定保存）；读者同上；终末 `actualCommands` 读命令捕获原件。
- **做错信号（拒认）**：无范围全量回归、环境或收集失败冒充目标 RED、exit 0 自动当业务通过、重复保存同字节输出；**第 4 步测试环境检查没过的那一面不跑**，停该面记 `unavailable` 与 owner 与恢复条件，不把装置失败报成目标 RED。
- **恢复后下一动作**：外部不可重试失败第一次即零重试，停该外部路径并记恢复条件；其余安全面继续，证据沿既有 capture。失败信号按 `AGENTS.md`「卡住与升级」的适用范围分类，属于外部不可重试时按第 9 步四类分诊落位。
- **验收 = 下游接受**：一条 AC 只有「真实用了一遍」还不够，必须有真实下游接下这个结果并做了具体动作（他拿它做了什么、产出落在哪）。**下游角色**：可以是同一个实施父代理派出的子代理，也可以是下一个 Phase 的执行者、独立判者或真实用户；**唯一硬约束是不能是写下这份产物的人**。接受记录写进该 AC 的 `verdict.md` 与 `use.json`，只写一句「已接受」不算。

<a id="step-inspect-acceptance-and-ui"></a>

## 第 6 步：核验收与 UI（发现问题回开发，改完同一测试者复测）

- **产物**：`quality/evidence/build-code/<P#>/acceptance/<AC-id>/`（任务根，逐条验收观察）

- **输入**：适用 AC、真实命令或服务、实际入口、第 5 步的逐条观察、UI 任务的两尺寸截图与真实消费者。
- **首动作**：按第 5 步逐条做功能验收时，对每条 AC 用实际入口跑真实场景，对照 oracle、可观察效果和失败反例，已有同版同场景的本角色实测沿用原件。
  观察与判据落 `quality/evidence/<phase>/acceptance/<AC-id>/`，命令退 0 不等于验收通过。
  测试子代理发现问题先写清根因（哪条 AC、什么现象、哪个文件或入口），通知开发子代理修。
  改完由同一个测试子代理复测受影响验收，不换人、不跳过复测。
- **交付（产物）**：每条 AC 的实际结果、原始输出、输入/环境、覆盖限制；UI 另留通过、差异、用户接受偏差与不可用项。验收证据人读词表为 pass/fail/inconclusive/deferred/missing/inconsistent/incomplete/unavailable，来源 `runtime/evidence/acceptance-evidence-validator.mjs:6`；未达成如实记为未达成并进失败事实清单。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-6-inspect-acceptance-and-ui.json`；实体 `quality/evidence/p<N>/` 的截图与差异（按本条既有规定保存）；读者同上；第 8 步独立审查者按 `skills/wh-review/SKILL.md` 的输入逐条读，build-code 终末承接写进 final-report 的逐条承接、读数或未观察原因（口径见 `skills/spec-specify/SKILL.md` 的验收写作节，不在此复述）。
- **做错信号（拒认）**：只拿内部函数或模拟效果冒真实结果、缺截图或差异说通过、把功能测试通过当视觉通过、实现者自签偏差、把没有读数的合格当完成、把还没观察写成通过。
- **恢复后下一动作**：真实服务缺失、未执行、部分或不可用保持原样并记负责人与恢复条件，不补默认通过。
- **下游接受同第 5 步**：复测通过后仍要写谁接下这个结果、拿它做了什么、产出在哪；没有下游接受就还没被用起来，这条 AC 不算通过。下游角色边界见第 5 步，不另立第二套。
- **UI 任务时**：按 1440×900 与 390×844 两种视口各截图一张，两张并排看；固定浏览器、系统默认字体、缩放 100%、固定数据；逐项写通过、差异与用户接受的偏差，偏差由用户确认，不由实现者自签。前端质量最低判据照决策记录工作包 4「前端质量的最小判据」：1440×900 与 390×844 都能打开、无控制台错误、无横向滚动；390 宽下主操作不被裁切、能到达；主操作可键盘到达、焦点可见、可访问名非空；本地静态、1440×900、冷缓存下 LCP 不超过 2.5 秒、CLS 不超过 0.1、INP 不超过 200 毫秒；200% 缩放下主操作可达、不裁切、无横向滚动；物理读屏做一次真实读屏并记录结论，做不了记不可用、写负责人与恢复条件，不写通过。测不到的质量项记不可用，不写通过；不用功能测试通过代替视觉验收。非 UI 跳过。

<a id="step-scan-diff"></a>

## 第 7 步：扫实际 diff

- **产物**：`quality/evidence/build-code/<P#>/<inst>-diff.md`（任务根，实际 diff 扫描）

- **输入**：当前真实 diff、声明写集、真实消费者、接口两端、状态与资源生命周期。
- **首动作**：由原 diff 所有人继续运行原扫描，逐项核对写集、消费者、错误传播、并发原子性与资源释放。UI 适用时按组件质量地图与真实页面验证状态和 DTO→ViewModel：浏览器 QA 先读取并执行 `skills/isolated-browser-qa/SKILL.md`，保留隔离、取消和自建资源清理事实；页面审计按 `skills/frontend-testing/references/page-audit.md`；适用性不确定时按适用处理。
- **交付（产物）**：实际收敛用的具名差异、疑点、真实消费者与边界观察；UI 任务时页面审计另写组件复用与沉淀结论：复用哪些既有组件、改动或新增组件、它们的真实消费者；写回目标项目根下的组件规范，演练时目标项目是演练副本，写清回写路径与读的人；没有可复用组件时写「无沉淀」及理由。同时产出七项界面判定字段交第 8 步审查读：UI 适用性、UI 合同、组件质量图、真实消费者、状态所有者、类型化视图模型、样式令牌所有者；七项中缺任一项证据即未通过，实现者不能自签。UI 页面审计另留通过、差异、用户接受偏差与不可用项。
- **失败掩码回执**：读第 5 步同一份 `check-added-failure-masks` 回执（同一 `receipt_ref`/`output_ref`，不重跑捕获），逐条候选写处置：修、留理由注释、或确认为绕行时写 finding 并交 build-plan 补票（本步与审查都不在卡上写票）；没有处置的候选不许留白。确要重跑用同一 `--base` 与 `--task-path`，不在本步另起捕获。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-7-scan-diff.json`；实体 `quality/evidence/` 的 diff 扫描记录（按本条既有规定保存）；读者同上（无专属机器 reader）。
- **做错信号（拒认）**：只有空自述、只给目录或文件清单、把扫描写权转给审查者、缺证据说 UI 完成；来源、样本、场景、浏览器或截图缺失不宣称 UI 完成；非 UI 却无理由跳过页面审计。
- **恢复后下一动作**：工具、浏览器或截图不可用记 unavailable 与真实原因；来源、样本或场景缺失不宣称 UI 完成；仅声明写集没有任何浏览器可见面时，记 `N/A — 理由` 并引用写集。UI 规范读取先按 `skills/project-norm-init/SKILL.md` 的「规范职责」表取适用来源，逐类保实际路径/稳定节、version/作用域、owner/consumer、适用规则及 missing/stale/unknown 的影响与承接者，不把当前代码反推为应然标准。

<a id="design-source-order"></a>

### 第 7 步补充：设计源实施顺序与更新同步

UI 任务按 `skills/design-source-extraction/SKILL.md` 的「新页面八步流程」实施。
实施前读`skills/design-source-extraction/references/anti-patterns.md`，实施中复现的坑按该表处理。
设计源或规范变化时沿同技能「设计稿更新后怎么同步」重新提炼，不沿用旧读数。
本 Phase 涉及 UI 且有合法可读设计源时，在实施前读取 `skills/design-source-extraction/SKILL.md` 与任务原 ref 的 `design-source-extraction.json`，以 `items` 原值和证据、`pending_review` 待议与 `low_fidelity.blocked_scope` 作为实施输入，按 `skills/design-source-extraction/references/isolated-consumption.md` 保初始 missing、独立实测与回填，不把待议当批准。
按实际当前上下文核 `freshness`：unknown 不补默认 current，stale 通过已有 `node skills/design-source-extraction/scripts/collect-design-source.mjs --plan <已认证冻结plan>` 重提炼，依赖项未补齐保影响、无关项继续。非 UI 保原专业源流程，不强制提炼。

<a id="step-review-change"></a>

## 第 8 步：独立审查当前差异

- **产物**：任务根 `quality/reviews/` 下 `result_ref` 指向的审查原件，按入口返回路径读取。

- **输入**：已就绪的实际差异、当前 Phase 承接 AC、声明测试面、实际执行原件与审查重点、Phase 卡「交付面」四项与交付材料（文档与图、final-report、stage facts、归档范围）。

### 实现就绪后开发者做什么？

- **首动作**：实施、目标测试与自查完成后明确通知主会话，按 `skills/wh-review/SKILL.md#author-review-dispatch` 代码分支与标准工作方法先派独立测试，测试回件明确回报后再派独立审查。
  开发者亲自按[角色](#phase-roles)和[派发回执](references/parallel-and-cursor.md)派二级子代理，分别交原件与方法，不传自己的通过判断。
  测试者收到五件输入后，按第 5、6 步独立跑声明面和真实验收，审查者按 `workflows/build-code/references/same-source-axis.md#分级与材料` 判断差异和风险。
  同一份审查 brief 带交付面四项及 `workflows/build-code/SKILL.md#phase-delivery-done` 判据，由同一审查者在同一份结果卡判 `delivery_surface`，不另派检查者。
  同源补充轴 Standards 与 Spec 各由不同上下文的执行者完成并各留原件，并排保留，不合并排名。
- **审查范围**：按 `skills/wh-review/contracts/build-code-phase.md`（只读历史复杂合并终末读 `contracts/build-code-terminal.md`）交完整当前 diff、真实消费者、`approved_spec`、`acceptance_criteria`、三字段声明/判据与 `execution_files` 实际结果通道（单个顶层 `{ref, sha256}`），首句判意图兑现，共用十二问按该面落点回答。
  独立测试与同源/异源审查读同一实现冻结点 S0（同一 diff 与材料字节）；实现字节在两次派发间变化时重新冻结并只复测受影响面，不新增机器门或字段。
  声明 `materials.unit=run-phase`、`stage=build-code` 与 `review_scope=phase`。最后真实消费者 Phase 按 `workflows/build-code/SKILL.md#最后-phase终末承接` 在同一 Phase 审内对真实组合结果做集成首验与 `AC-BOUND-001/002` 最终字节首验，不另跑整树终末审或先后双审；`review_scope=terminal` 仅供只读历史复杂任务。
  严重发现按 `accepted_risk` 处置时必须绑定该 finding 的真实用户决定，`needs_human` 不得关闭。
- **异源补盲**：每个实际单元同批发外部 OCR，按该 stage 全部启用配置源并行，低风险主审不免补盲。
  同批同任务、阶段、scope、Phase 与完整同版对象已有真实 OCR 请求时只取该请求及结果，不另发一组。
  按共用代码分支保留原单元或阶段身份，单元原件不补阶段签。
  异源须不同来源家族与独立上下文，同族只记 `same_source_degraded`，独立主审原件不冒 OCR。
  真实不可用记原原因与覆盖缺口并继续，不因异源缺失停安全工作，漏派不算不可用。
  三段式判据读 `skills/unit-kernel/SKILL.md#三段式判据`，硬指标读 `skills/phase-maker/SKILL.md#three-part`。

<a id="run-phase-external-ocr"></a>

发外源请求时按[外部 OCR](references/external-ocr.md) 用 `node tools/cli/stage-runtime.mjs review --action=record`，按原请求身份读回各路真实原件。
所有二级结果直接回开发者，普通修复按[第 9 步](#step-analyze-review-findings)处置，不重新派发第 8 步。

- **交付（产物）**：审查执行者、来源、三维读数、真实终态、原件与覆盖限制；同一份 Phase verdict 的结果卡另写 `delivery_surface: pass|needs_revision`：四项全齐才 `pass`，任一缺、读不到或读不全即 `needs_revision`，并逐项写缺项、owner 与回谁（stage 事实项回 make-decision 写主）；不可用保留检测输出与原始失败。另按 `skills/simplicity-guard/SKILL.md` 的默认值与假成功两问、接口深度四问逐问写结论，每条带可解析的锚（`<a id="…">` 全等或 `路径:起行-止行`）；六问里有任何一问没有结论、或锚在目标文件里解析不到，本次审查工作即未完成，不能以「findings 0 条」当作完成。UI 任务另加设计审查角度：读第 6 步两尺寸截图与逐项差异、第 7 步组件沉淀结论与七项界面判定字段，按 `skills/plan-design-review/SKILL.md` 的八维看真实截图；截图、差异或证据缺失记未测，不把功能测试通过当视觉通过。非 UI 跳过。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-8-review-change.json`；实体 `quality/reviews/` 的审查原件（按本条既有规定保存）；读者同上；`stage-runtime` 终末评估读 `quality/reviews/` 原件。
- **做错信号（拒认）**：拿同源意见冒异源、缺覆盖或空 findings 当通过、用成功轴覆盖失败轴、审查者与实现者同人、另派交付面检查者、把交付面留到 stage-close 或拿文件存在与命令退 0 当交付完成。
- **恢复后下一动作**：`delivery_surface: needs_revision` 回本 Phase 开发者修（stage 事实项回 make-decision 写主），修后由原审查者只核未过的交付项，不能重复整份审查。交付面与代码同批提交，缺项不得进入依赖它的下一 Phase、不得留到 close 补。provider 不可用、失败、超时、取消或无效输出按既有 wh-review 口径保原失败，不换执行者、不写通过；其余安全修复继续。两方回报列 finding 与未解决项、命令与退出码与失败归因与覆盖限制，须在开发最后确认之前汇合；开发确认只表示写主无待改项，不替代两方回报。

<a id="step-analyze-review-findings"></a>

## 第 9 步：处置 findings

- **产物**：`quality/reviews/<P#>-disposition.md`（任务根，逐条四态处置）

- **输入**：审查与测试两方实际回件、原 finding 原文、当前 Phase 的受影响 file/case。
- **首动作**：修 bug 先沿第 3 步回查原意、实际路径和证据，按 `skills/diagnosing-bugs/SKILL.md` 区分实现缺陷、未接线、调用错误与检查失真。
  逐条保留原文并按内核 R5 四态（已修／无效／接受风险／需人，机器标签 fixed／rejected_invalid／accepted_risk／needs_human）处置，每条写理由、带原文；有效问题回原实施会话，先列受影响 file/case，再只跑该集合并写实际结果。发现按根因合并重复问题，保留不同消费者或后果所需的具体证据；每条 finding 给包内相对路径、真实行号、问题、后果与可执行建议；严重问题另给 root_cause、evidence_kind 与可核对源码证据。
- **同一 Phase 只审一次**。普通 bug 修复由原开发改，同一测试者只复测受影响用例并回报，不重派同源、异源或全量审查，不追签新提交。
  只在内核 R1 允许的阻塞情形下由原首审者加一次定向复验，迟到发现仅核新增严重影响，不重开已闭问题。
  末 Phase 集成首验核真实组合结果与跨 Phase 风险，已有问题沿用处置原件；普通与小改动不再另跑整树终末审查。
- **交付（产物）**：每条 finding 的处置与理由、受影响复验原件、Phase Done 的缺口清单；残余即该缺口清单（剩余失败、owner、下一 Phase），不另写；`failures` 按现有执行清单五要素追加。
- **位置与读者**：摘要 `quality/evidence/step-evidence/build-code-9-analyze-review-findings.json`；实体 `quality/evidence/build-code/execution-checklist-<phase>.md`（按本条既有规定保存）；读者同上；`runFailureRecordChecks`（`tools/cli/run-checks.mjs:534-570`）只对带 P6 那两条清单检查项的 Phase 读清单 failures 段，其余 Phase 只由动态槽与终末承接读 facts 条目与摘要。
- **做错信号（拒认）**：只改处置状态、只改行号或夹具当新事实、拿未绑定的答复记接受风险、两方未回报就宣布完成；同一问题审两三轮、findings 只改状态不写处置、把需人项自行记成接受风险。
- **恢复后下一动作**：
  每次修复与验收后，在本 Phase 执行清单 `failures` 追加一行，固定五要素：轮次、新事实、严重度、结果、选择。执行清单落任务 `quality/evidence/build-code/execution-checklist-<phase>.md`；`run-checks --material-root --stage=build-code` 读该文件的 `failures` 段做最小可执行记录校验：五要素缺一、写空、只写「未取得」、缺两轮锚、连续两轮新事实「无」仍选继续修、或把只改行号/只换夹具/改断言当新事实，都具名失败。
  轮次写本 Phase 连续第几轮；新事实写这轮改变了哪个继续条件，没有就写「无」；同因＝同目标行为＋同归因＋同入口，不是错误字符串或运行级签名。
  只改报错行号、只换夹具、改断言冒通过都不算新事实：它们没改目标行为或归因，或绕过冻结与测试变更请求。
  严重度分阻塞、高风险、普通，高风险按 `AGENTS.md`「卡住与升级」的用户独占阻塞资源、不可逆动作与严重超授权风险判定；阻塞或高风险立即分诊、不等两轮；结果写同一验证的实际退出与结论；
  选择写继续修、换方法、查根因、交原 owner 或停该路径，停时给恢复条件。
  每两轮修复加验收后回看这一段：逐行核五要素、成本读数和受保护字节，再定下一步；回看只触发分诊，不阻断工作、不新增门或产物，也不设固定轮数上限。
  同一失败再次出现或一轮没有新事实时，先停重复动作并只记一行，单轮先换假设，不直接停该路径；恢复前自述一行并写进本 Phase 的 task facts：「自上次以来我改了什么：<一句话>；失败信号：与上次相同／已变」。
  三检查沿 `AGENTS.md`「卡住与升级」执行，完成检查后选择恢复方法，禁止猜测修复。
  换路径可自动深研、换假设、换方法、换独立上下文，或修正本 Phase 内任务拆分、顺序、依赖、实现路线、测试路线与证据补齐并继续；不改 AC、FR、oracle、写集、方向与验收对象，不新建任务、不建第二个账本、不覆盖原失败原件，失败命令、cwd、退出码与原始输出沿唯一原 ref 保留，旧分诊行与旧失败只读、新轮只追加不改写。
  连续两轮同因、新事实都写「无」时，停无效路径，重新核根因与验收是否过度复杂，再定换法、交原 owner 或停在缺口；新可复现事实、受影响验证与后续动作接回原实施会话，原会话不可用按上文披露并保留原失败。
  停机分诊只按 `AGENTS.md`「卡住与升级」的四类分诊同一张表落位（它只决定停哪条路径）；每条分诊行写清谁接手、从哪一步继续，只写「已处理」不算处置；收口时每条缺口的归属四类（设计／实现／验收标准／资源）见本步末与 build-code 第 12 步 `<a id="step-closeout">` 收口段，两张表各管各的，不互相替代、不做映射。三类停只停相应路径，其余安全工作继续。非阻塞缺资源记 `incomplete` 继续，不中途弹选项；需改承诺交原 owner，不自行改 AC 求绿。
  分诊只留证据、严重度与建议：验收字节、审查 provider、任务事实模型与风险承担各归原 owner，不代改判据、不换审查执行者、不代接受风险。
  外部不可重试失败第一次即零重试，记录原因与恢复条件并停该外部失败路径，问人条件及用户新答复复位仍以该表及适用范围为准，时间不构成复位条件。审查 provider 的不可用、失败、超时、取消、无效输出、零成功路或空 findings 沿同节排除行及既有 wh-review 口径处理，原始失败保留，其余安全工作继续。
  自动恢复不设次数或时长上限，审查等待按该节排除行处理，不因此增加审查周期。无新事实不是完成，不能据此声明 Phase 完成或质量通过。
  每段成本记实际活动分钟与墙钟、token 真实读数或缺报和原因，取自现有 capture 与会话读数，不另建每段账本；整 stage 末只按 build-code 第 12 步记一次，不提前 `--record`。
  确实无法在当前任务范围内解决时，写清影响、证据、原因和剩余选项，继续不受影响的工作；严重风险交按既有授权链有权承担该风险的人（不一定就是用户），不自行接受。
  晚发现即迟到有效发现，回原 Phase、由原开发修复，不另开 Phase、不丢弃、不得只带到期终审；改断言走原请求，oracle 身份不换。审后只做一次正常提交，记 commit sha 与 author 并绑定两方回报 ref，末段据此核同一开发。
  迟到发现按补提交单列。交回真实提交后才由主会话按[并行条件](#multi-phase-parallel)补位。普通与小改动无整树终末单审，历史复杂终末只读；push、merge、归档与删除归 stage-close，本段不执行。
- **UI 任务时**：把视觉问题与功能问题同修同复验；设计或视觉 finding 回有权改动的实施者，修完按原两尺寸与状态复验同一问题，只复验受影响项；未修项保持 incomplete，不以请求用户承担风险代替修复。非 UI 跳过。
- **契约头承接**：本 Phase 收口时，契约头 `Done` 逐条承接 AC：每条写 AC 编号、一个上述现成 8 值档位和一条具名证据指针，并在现有正文写「本 Phase 自带判据小结」：自己验了什么（附本 Phase `gate_cmd` 原件）、没验什么（逐条带档位）、未验项逐条写类别（四类之一）、所需条件与具名 owner。逐条记录、实际审查事实和本 Phase 提交分别可定位，才完成本 Phase 的收口工作；档位不要求全部为 pass。AC 的判定归属由 spec 的 AC 正文决定，未参与该 AC 判定的 Phase 不得为该条写 pass，下游不得替上游补签。
<a id="card-evidence"></a>

- **每卡完成当场留四件**：**卡完成时**当场跑该卡 `gate_cmd`（或该任务声明的 `N/A — 理由`；`N/A` 须由卡作者在卡面写明 owner 与恢复条件，并记进该卡 `evidence_path`），把逐字 `argv`、绝对 `cwd`、退出码、原始输出写到该卡 `evidence_path`；Phase Done 前**只逐任务核**这四件，不把「阶段末统一重跑」当卡完成证据；补跑件标补跑时点与原因，不冒「当场」。这里的「只」只限定这四件不重跑，不取消 Done 逐条承接 AC 与整 Phase 汇总核对。四件齐不等于通过：退出 0 且原输出满足该卡通过判据才算完成；非零、失败签名、空输出或缺件都不得记 Done。

**向主会话回报固定三行，不写第四种形状**。沿用这三行承载六项交接，首行带任务、已做、状态及实际提交，第二行给证据，末行含未做、失败限制与下一消费者动作。
①做成了什么（可指认的产物路径，不写「已按计划完成」）；②证据索引在哪（`quality/evidence/<phase>/acceptance/index.json` 的路径，不是目录名）；③未闭环几条带 owner（每条一句：缺什么、归谁、恢复条件）。三行之外的口头补充不进回执。

三条共用规约：① 同一步一份，文件名与 `workflows/build-code/steps.json` 的 `step_slug` 同源，不改名、不加日期前缀、不按执行者分叉；② 登记走既有写入口 `runtime/interface/record-step-evidence.mjs`（`--ref`／`--command`／`--exit-code`／`--receipt`），它写进 facts 的 `quality_evidence` 条目，这就是「本次运行」的事实来源；③ `step-evidence` JSON 的 `reader` 字段是本步**读回执行者身份**，不是消费者；消费者只写「读者：」一段，不得借读者栏把它洗成执行者。

<a id="evidence-where-and-what"></a>

## 证据：放哪、叫什么、证明什么

阶段卡里只写三件（这条 AC 留哪一类证据、证明哪几条需求、落点目录），不重复文件名与字段。

**只此一种写法：目录式**，卡、回填与索引写 `quality/evidence/<phase>/acceptance/<AC-id>/<类型>/`，文件式指针按没落算。
历史指针迁移只在下次重跑该 AC 时做，缺件写 owner 与恢复条件。
**两类证据分目录**，真跑过的痕迹与步骤说明分开留，混放或只留说明不能判通过。
每条 AC 的共同件、按类型另要什么、`consumer-run/` 与索引关系见 `references/evidence.md`。

## 效率条款

有效审查后只改解释字，依内核 R12 不绑版本、不追签、不重派。
修复沿第 9 步处置，不重开整轮审查。

## 收尾：单元复盘记录

单元交付固定三件：聊天方案卡、审查原件、业务产物；定义与各自第三件见 `skills/unit-kernel/SKILL.md#单元交付三件`。十一格卡按内核 R6 的路线判据归属，本技能不产，日志十项不写。
业务产物为代码 diff、测试原件与 findings 处置。
交付前按 `skills/material-writing/SKILL.md`「交付前自核」与 `skills/unit-kernel/SKILL.md#方案卡人话标准` 自核。
第 9 步处置完并列清缺口后，按 `skills/stage-reflection/SKILL.md`「单元模式：单元复盘记录」当场合记设计和执行，合并与回传细节见 `references/unit-retro.md`。

单元四个必做动作：机械自检、贴卡要点、同源＋异源两路审、落正本；正文与产物路径见 `skills/unit-kernel/SKILL.md#四个必做动作`，本技能不另写一份。

## 派发前必读方法节

派发单元 brief 前读 `skills/backend-testing/SKILL.md#自动作业与对外传输`，brief 里带该指针；接线或对外发送类改动另带四段（分诊、实际处理、发布、原使用方读回），审查与测试 brief 能答「证到哪段／拒了什么／接收侧有没有收到」。

## 三角色派发回执

派发 dev、review、test 时按 `references/parallel-and-cursor.md` 留回执，收口读三份原件，缺一份不收口。

## 游标：只记最近一次，收口读回执，不当基线

沿用同一份派发说明，按 `phase_id` 读本 Phase 最近落点，多 Phase 并存时显式给 `--phase=<P#>`。

## 与阶段职责的关系

- 本技能第 2–9 步的正文是唯一执行方法；`workflows/build-code/SKILL.md` 只保阶段职责、长任务控制、三角色派发、OCR 与同源轴、人为门与终末收口，并在步骤表处留一跳导航。
- 步骤编号、写权与阶段门仍以 `workflows/build-code/steps.json` 与阶段正文为准；本技能不新增步骤、状态或第二进度。两份 `steps.json` 的 `step_id`、`step_slug`、`method_anchor` 与 `requires_user_reply` 不以本技能为改动对象。
- 冲突时以 `steps.json` 的步骤身份与阶段职责为准，具体执行细节以本技能为准；两边对不上记具名缺口交原 owner，不现场补设计。
- 单目录复制本技能时，调用者仍需同时提供 `workflows/build-code/SKILL.md` 的阶段职责与长任务段；缺该件时明确报缺失，不拿本技能冒整阶段入口。
