# Phase P3 — 页面、三条路线与交接读回同一状态

本文件写给 P3 实施者、独立审查/验收者、页面/路线/交接读者与 T009/T010；读完要能按精确写集把既有页面的显示面、三条 make-decision 路线与 `stage-handoff` 接到同一个公开状态，并知道审查与测试不能互相冒充。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；不复述。
> 例外一：文件末「机器字段」块的标题与块内标签按原词逐字读取。
> 例外二：任务卡末「校验器用，人可跳过」之后按固定字段写。
> 例外三：本 Phase 碰已有页面的显示数据与模板，按模板写「页面六项」；无新页面、新路由或新视觉组件。
> 验收档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。

## 为什么现在做，依据是什么？

页面、三条 make-decision 路线和 `stage-handoff` 现在各读各的：页面只在 build-code 有终末引用时读公开状态；路线与交接只读材料与任务事实。用户和接手人因此看不到同一份完成、部分、阻塞、下一步与缺口，审查与测试也没有在显示面分开。

用户已确认的范围：只改已有页面的路线；无页路线沿 CLI 与 handoff，不新增页面；页面沿现有发布命令由原发布者更新；扩大范围回原决定人。用户已确认的显示方案：页面消费同一个公开状态与动作，不造第二套进度账（`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L46`；`quality/evidence/breakdown/2026-12-15-direction-review-disposition.md#F8`）。

- **结果**：已有页面、三条 make-decision 路线与 `stage-handoff` 都消费 P1 冻结的 `current_close`（`route_state` 与 `domains.stage_quality`）；审查/测试分列按 P2 冻结的判词边界，不读第二数据源；页面、路线与交接显示同一三态、具名动作、依据与缺口；缺件给 owner 与下一步。
- **非目标**：不新建页面、第二进度账、第二完成判法、公共命令、持久 schema、CI、角色或审查轮次；不改 P1 的 status/投影/P2 的边界；不写规范落点或下一轮读取（T010）；不执行 T009 真实整链。
- **与其它 Phase 的区别**：P1 判完成/缺口/动作的数据读面；P2 判审查与测试各走各的判词；P3 只把现有显示与读回接到 P1 冻结的 `current_close`，并遵守 P2 冻结的审查/测试判词边界，不重判它们。
- **依据**：需求 3（原需求 19）、需求 2 的显示面、需求 5 的 T008 侧；`R-01.3`、`R-01.2`、`R-01.5`、`R-02.1`、`R-02.3`、`R-02.5`；T008 卡 L13、L47–52、L61–64、L70–73、L122、L129、L134–136、L142–150、L152；决策日志「拆包与方向审」与「退役与不建清单」；拆包展示包 3。
- **决定输入**：`quality/evidence/build-code/P1/spec-delta-P1.md` 的「公开 status 多给一个派生字段」「接口与失败语义」与 `P1-completion-read-surface.md` 的 T004；`quality/evidence/build-code/P2/spec-delta-P2.md` 的「审查材料接口」与 `P2-review-test-boundary.md` 的 AC；`quality/evidence/build-code/P3/review/lead-decisions.md`（14 条）；`quality/evidence/build-code/P3/review/same-source.md`（同源 14 条）；`quality/evidence/build-code/P3/spec-delta-P3.md`。

## 本 Phase 服务哪些需求与意图？

包表状态：**已并入**（`decision-log.md#包-3-页面路线与交接`、共享 `spec.md` 与 `phases/index.md`）。本表需求原句与意图按 v3 展示/原 decision-log 的可回读原件逐字抄录；来源已按当前合并稿固定为可回读原件行锚与 `decision-log.md#原始需求` 节锚（需求 2 旁注），不使用待定包锚。效果型行的读数为实施/验收后产生的 AC 证据件或命令；未产生时写 `incomplete` + owner，不写成通过。表内 `.../` 均指 `quality/evidence/build-code/P3/acceptance/`；`P3/evidence/T00N/` 指 `quality/evidence/build-code/P3/evidence/T00N/`。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包3-行1 | 用户看到的进度、完成状态和下一步动作要和真实材料一致；不把没跑过的写成完成。 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L50`；`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L80`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.3` | 这条要我让用户从公开状态和进度页看到的东西，和任务原件里的真实情况一致：做到哪、缺什么、现在能做哪一步。用户不该靠猜，也不该看到没有材料支撑的完成或不该出现的动作。 | `p3-page-reader`｜已有页面/路线/交接读回时｜`skills/answer-as-page/scripts/build-page-data.mjs`、`workflows/make-decision/flows/*/SKILL.md`、`skills/stage-handoff/SKILL.md` 与公开 `status`｜看到同一三态、动作、依据、缺口与分列｜不新增页面、数据源或门 | T001 页面读回（`npx --no-install vitest run tests/contract/page-display-surface.test.mjs` 的 `ORACLE-DISP-PAGE` 红/绿；`quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`）；T002 路线读回（`.../AC-DISP-002/route-readback.md`）；T003 交接读回（`.../AC-DISP-003/handoff-readback.md`） |
| 包3-行2 | 需求 8：审查与测试分开；文档/方案审不读测试结果；build-code 每 Phase 先测试后代码审，代码审可读结果/diff 但不签验收 | `specs/clean-architecture-closeout-evidence-20261215/decision-log.md#原始需求`（需求 2，原需求 8；2026-12-15 当前行 L39）；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L113-L114`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L24-L28`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.2` | 这条要我把“行为有没有真发生”从审查判词里拿出来，交给会实际运行并留证的测试、验收与可执行检查；文档/方案审不读测试结果；build-code 每 Phase 先完成独立测试再代码审，代码审可读结果与 diff 但只交 findings、不签验收。 | `p3-review-test-reader`｜看页面/路线/交接前｜P1 `current_close.route_state` 分列项与 `domains.stage_quality`｜看到审查与测试两列，缺一件不冒完成｜不把审查当验收，不读第二数据源 | T001/T002/T003 分列显示：`npx --no-install vitest run tests/contract/page-display-surface.test.mjs tests/contract/route-display-surface.test.mjs tests/contract/handoff-display-surface.test.mjs`；`.../AC-DISP-004/split-readback.md` |
| 包3-行3 | 这次的根因写进规范了吗？还是只留在会话里？ | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L74`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L123`；`quality/evidence/requirements/2026-12-15-003-t008-requirement-recheck.md` §1–2；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.5`；`specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md#L136` | 这条要我在收口时把这次失败的根因放到可被下一轮真的读到的地方，而不是只留在会话或报告里；没有规范变化就留下具名待办、负责人和恢复条件。 | `p3-handoff-reader`｜发布前回读或接手读交接时｜`skills/stage-handoff/SKILL.md` 与当次公开 `status`｜能打开一条缺口及其 owner/恢复条件｜不写规范或下轮读取 | T003 交接读回（`.../AC-DISP-003/handoff-readback.md`、`gap-open.md`）；T010 下轮读取未交，owner=T010 |
| 包3-行4 | 需求 4/8/19：假完成被拒、无运行证据的审查不过、状态与文件不一致被指出；完成/部分完成/阻塞三态各给预期下一步，用户实际看到且不能出现不该有的动作；只更新文件/退出码不算 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L297`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-02.1` | 用户和接手人从正常状态、页面或交接入口看到同一份真实材料派生的三态（完成/部分/阻塞）和一个具名下一步；动作带执行主体、对象、来源与恢复条件；撤掉授权时显示等待，不露越权动作。 | `p3-page-reader`｜读页面/交接决定下一步前｜公开 `status` 与页面读回｜看到三态、下一步与等待原因｜不出现越权动作 | T001/T002/T003 的三态/动作：`.../AC-DISP-001/page-readback.md`、`.../AC-DISP-002/route-readback.md`、`.../AC-DISP-003/handoff-readback.md` 的等待/缺字段样本 |
| 包3-行5 | 包 2 的边界合同；包 8 的判法和联合复判；包 9 经同一来源交当次运行、故障与恢复原件 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L313-L314`、`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L539`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-02.3` | spec 写明上游/下游接口、缺件 owner/恢复条件；T009/10 读同一判法；T008 不替 T002/T007 补签或声称其完成。 | `p3-route-reader`｜收口读回前｜`quality/evidence/build-code/P1/spec-delta-P1.md` 与 `quality/evidence/build-code/P2/spec-delta-P2.md`｜读到同一接口与缺口｜不代 T002/T007/T009/T010 完成 | T001/T002/T003 的接口与未决：`.../AC-DISP-005/verdict.md`、`quality/evidence/build-code/P3/review/status.md` 的未决缺口表 |
| 包3-行6 | 包 8 先交状态和证据判法，未取得运行证据的状态保留未覆盖。包 9 交同次整链与故障原件后，由独立验收者从正常入口复验包 8 的状态和下一步。 | `specs/archive/clean-architecture-quality-plan-20261208/prd.md#L81`；`specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L637`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-02.5` | spec 明确 T008 先交状态/证据判法、T009 交整链/故障后独立复验；红交付失败信号共享；T008 不声称整链通过。 | `t009-reader`｜消费 P3 本地显示结果时｜`quality/evidence/build-code/P3/acceptance/index.json` 与公开 `status`｜读到本地显示映射与正反缺口｜不把本地绿当整链绿 | T001/T003 与下一消费者节：`.../AC-DISP-001/page-readback.md` 的红交付缺口样本、`.../AC-DISP-005/verdict.md`、`quality/evidence/build-code/P3/review/status.md`；T009 未交 |
| 包3-行7 | 只改已有页面的路线；无页路线沿 CLI 与 handoff，不新增页面；页面沿现有发布命令由原发布者更新。 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L121-L122`；`quality/evidence/breakdown/2026-12-15-direction-review-disposition.md#F8`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L46`；`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.3` | 已有页面路线沿现有发布命令更新，无页路线沿 CLI 与 handoff。 | `p3-page-reader`｜消费已有页面时｜`skills/answer-as-page/scripts/render-answer-page.mjs` 与公开 `status`｜同一状态在已有页面上可读｜不新增页面/发布者 | T001 页面、T002 无页路线、验收 5：`.../AC-DISP-005/legacy-readback.md`、`.../AC-DISP-002/route-readback.md` |

## 设计必须逐条有源（唯一判据）

**一、每条设计必须有源**：本 Phase 的新字段、读法、显示、文案与测试都指回 `R-01.3`、`R-01.2`、`R-01.5`、`R-02.1`、`R-02.3`、`R-02.5` 或用户已确认的页面范围；指不到的记无源增量并删除。宪法条与产品原则只作约束，不是源。

**二、删除测试**：

- 删掉页面消费 `current_close`：页面仍只在 build-code 终末读状态，规划/轻档看不到同一三态与下一步（`R-01.3`）。
- 删掉路线读回：三条路线各说各话，接手人读不到同一条缺口与下一步（`R-01.3`、T008 卡 L72–73）。
- 删掉 `stage-handoff` 读回：交接仍只从材料与事实写四类信息，缺口无法交给 T010（`R-01.5`）。
- 删掉审查/测试分列：审查与测试再次互相冒充（`R-01.2`）。
- 删掉旧页面/旧读法保留：旧页、旧字段与旧交接读方失效；或为统一新增页面/第二账（`R-02.1`、`R-02.3`）。

**三、派发前内部调研**：

- **已有什么**：公开 `status` 的 `current_close`（P1 冻结；`route_state` 与 `domains.stage_quality`）；路线项 `L-02/L-03/C-01/C-02` 与规划项表 `P-01`–`P-08`（P1；规划项表无审查/测试项）；P2 的审查/测试判词边界；页面 `buildPageData` 与 `overview-template.html` 的终末状态视图；`answer-as-page` 的发布命令与事件；三条路线的交接步骤；`stage-handoff` 的 13 区块、四类信息、七个阶段值、发布令牌与接手三句。
- **缺什么**：页面读取规划/轻档 `current_close` 与三态/动作/缺口/分列的映射；三条路线收口时读同一状态的句子；交接读同一状态与缺口 owner/恢复条件的句子；相应合同测试与反例。
- **为什么不能复用现有写法**：页面 `stageStatus` 只有终末质量标签与字符串缺口，不含三态、动作、owner/恢复条件，且入口只在 terminal 引用时触发；路线与交接文字把「人读回」与「事实来源」分开，尚未读公开状态。只改字面或只加提醒，页面与状态仍会漂移。
- **宪法 F5/F8/F10/F11**：不新增门（F5）；复用现有 status、页面派生、路线与 handoff（F8）；合同测试只固定可判边界，不判文案好坏（F10）；不扩控制面、不改 P1/P2 接口与 schema（F11）。

**四、明令禁止的形态**：不新增页面、发布者、第二进度账、公共命令、持久 schema、CI、角色或审查轮次；不为跑通显示新增源记录字段或第二套判据；不改 P1/P2 的 DTO、记录字段与顺序；不用旧页面/旧标签掩盖当前缺口；历史/兼容标记只作页面只读显示，不写回 facts/review/acceptance、不是后端 schema 字段。

**五、本 Phase 的无源增量自查**：

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 页面 `routeStatusView` 与状态块 | R-01.3、R-02.1 | 删掉后页面仍只看终末质量，规划/轻档看不到三态与下一步 | 保留 |
| 三条路线收口读回同一状态 | R-01.3、R-02.3 | 删掉后各路线各说各话，缺件无 owner/下一步 | 保留 |
| 交接读回同一状态与缺口 | R-01.3、R-01.5 | 删掉后缺口只在会话或材料里，不能交给 T010 | 保留 |
| 审查/测试分列显示 | R-01.2 | 删掉后审查与测试再次冒充 | 保留 |
| 旧页面/旧读法兼容与无新控制面 | R-02.1、R-02.3、R-02.5 | 删掉后旧页失效或新增页面/第二账 | 保留 |
| 新合同测试 | R-01.3、R-01.2、R-02.1 | 删掉后显示与读回无回归与反例 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：已有页面、三条 make-decision 路线和 `stage-handoff` 都消费同一份公开 `current_close`（`route_state` 与 `domains.stage_quality`）；审查/测试分列按 P2 冻结判词边界，不读第二数据源；页面显示三态、具名动作、依据、缺口（owner/恢复条件）与审查/测试分列；路线与交接读回同一状态与缺口；旧页面、旧字段、旧读法保留。对应原问题/FR：需求 3、需求 2 显示面、需求 5 的 T008 侧；`FR-DISP-001`–`FR-DISP-005`。
- **非目标**：不新建页面、发布者、第二进度账、公共命令、持久 schema、CI、角色或审查轮次；不改 P1/P2 的数据接口与审查/测试边界；不写规范落点、stage-reflection 或下一轮读取（T010）；不做 T009 真实整链/并发。绕行＝保留旧页面 P5/终末视图与旧路线/交接文字给旧读方，用新状态块与新读回句承接；删除条件＝旧消费者迁接且独立正反证明新旧等效；决定人＝lead；结束条件＝T009/T010 联合复验后按原 owner 处理。
- **改动前**：页面只在 build-code `terminal_assessment_ref` 时读公开状态，`stageStatus` 无三态、动作与 owner；规划/轻档页面不读；三条路线与 `stage-handoff` 不从公开状态读三态/动作/缺口；审查与测试未在显示面分列。
- **改动后**：已有页面按页面 stage 上下文读公开 `status`，从 `current_close.route_state` 的项与 `current_close.domains.stage_quality` 显示三态、质量摘要、项、动作、缺口与审查/测试；旧顶层 `quality`/`terminal_assessment` 只作历史/兼容显示；旧页无 `current_close` 时保留旧读法；三条路线在既有收口步骤读同一状态；`stage-handoff` 在步骤 2/3/4/7 读同一状态并写发布时投影快照与缺口 owner/恢复条件；不新增页面或门。
- **与相邻 Phase 的边界**：P1 交出 `current_close`、路线项与动作；P2 交出审查/测试判词边界（不交第二数据源）；P3 只显示与读回。T009 接本地显示正反原件做真实整链，T010 接可打开缺口与下轮读取；二者未交项不计本包通过。
- **主要风险**：页面每次读状态可能改变旧页行为或让旧测试变红。选中走法是保留旧字段/旧回退、只在有 `current_close` 时新增状态块，并在非终末状态读取失败时显示缺口而不打断旧页。若因它返工，替代走法是「页面不读规划/轻档，只在终末继续读旧状态」；代价是规划/轻档页面仍看不到同一状态与下一步，`R-01.3` 的显示面落空，所以不选。
- **下一步**：由 build-code 在本 Phase 写集内实施并做独立测试；P1/P2 代码交付后重读其当前字节；完成后交 T009 整链复验、交 T010 读缺口与恢复条件。
- **动手前必读**：本 Phase；`quality/evidence/build-code/P3/spec-delta-P3.md`；P1 规格/Phase 的 `current_close` 与 `route_state` 接口；P2 规格/Phase 的审查/测试接口；T008 卡 L13、L47–52、L61–64、L70–73、L122、L129、L134–136、L142–150、L152；侦察 §1.7–1.8、§4、§5、§7；当前页面/路线/交接文件与既有测试。
- **未决事实**：P1/P2 当前仅在规格与 Phase 中，代码未在 2c139478 出现；T009 真实整链/并发、T010 规范落点/下轮读取未交；T007 真实规划级供件、T002 合同缺件。影响、owner 与恢复条件见本卡风险与验收。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --verify HEAD` | 0 | `quality/evidence/build-code/P3/readiness.md` | 机器 | 计划负责人 |
| `git rev-parse --show-toplevel` | 0 | `quality/evidence/build-code/P3/readiness.md` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/evidence/build-code/P3/readiness.md` | 机器 | 计划负责人 |
| `shasum -a 256 skills/answer-as-page/scripts/build-page-data.mjs skills/answer-as-page/templates/overview-template.html skills/answer-as-page/SKILL.md workflows/make-decision/flows/planning/SKILL.md workflows/make-decision/flows/normal/SKILL.md workflows/make-decision/flows/small/SKILL.md skills/stage-handoff/SKILL.md` | 0 | `quality/evidence/build-code/P3/readiness.md` | 机器 | 计划负责人 |
| 人工核对当前工作树状态（`git status --short`；该 git 子命令不在就绪只读探针白名单，不能用机器探针执行） | 与基线一致、无未跟踪残留，读数写入 `quality/evidence/build-code/P3/readiness.md` | `quality/evidence/build-code/P3/readiness.md` | 人 | 计划负责人 |
| 人工核对 P1/P2 冻结接口可读、P3 实施前重读当前字节 | P1/P2 已交付（P1 提交 `6d7140b7`、P2 提交 `a80c5a25`），接口可读；P3 按当前字节开工 | `quality/evidence/build-code/P3/readiness.md` | 人 | lead / P1、P2 作者 |

- 期望列只填整数退出码（人判行按人读期望）；基线提交 `2c13947809e664eb2be483f981693ca81879d823`、本工作树、Node 版本 `v24.14.0`、七份基线摘要由机器行执行者写入 `quality/evidence/build-code/P3/readiness.md` 作证据说明；当前工作树状态与 P1/P2 接口可读由人判行核对并写入同一原件。

## 这一 Phase 给谁用，什么时候用？

`p3-handoff-reader`（接手人）｜收口后读回同一状态、决定下一步时｜`skills/stage-handoff/SKILL.md`、已有页面读回与公开 `status`｜从页面/路线/交接看到同一三态、动作、依据、缺口与审查/测试分列｜不新增页面、数据源或门，不写规范或下轮读取。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/build-code/P1/spec-delta-P1.md`（任务根）的「公开 status 多给一个派生字段」「接口与失败语义」「Appendix A」 | 读冻结的 `current_close.route_state`、项表 `L-02/L-03/C-01/C-02`、动作与缺口形状 | 写卡前、开工前 |
| `specs/clean-architecture-closeout-evidence-20261215/phases/P1-completion-read-surface.md` 的 T004、验收 1–3、机器字段 | 读公开 status 的组合、旧字段保留与审查/验收分列 | 写卡前、开工前 |
| `quality/evidence/build-code/P2/spec-delta-P2.md`（任务根）的「审查材料接口」「失败语义」「验收判据」 | 读审查/测试分列边界与旧记录读法 | 写卡前、开工前 |
| `specs/clean-architecture-closeout-evidence-20261215/phases/P2-review-test-boundary.md` 的 AC-RTB-001–003 | 读显示面只能消费的分列输入，不扩审查记录 | 写卡前、开工前 |
| `specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md#L13,L47-L52,L61-L64,L70-L73,L122,L129,L134-L136,L142-L150,L152` | 四组验收、改动行、页面范围、第 20 问与 T009/T010 边界 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L46`（任务根） | 用户确认的显示方案与页面范围 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L119-L123`（任务根） | 包 3 结果、人话卡与依赖 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-requirements-table.md#R-01.3,R-01.5,R-02.1,R-02.3,R-02.5`（任务根） | 逐需求成功判据、失败反例与原始落点 | 写卡前 |
| `quality/evidence/requirements/2026-12-15-003-t008-requirement-recheck.md`（任务根） | 第 20 问、5 项原始落点与 T008/T010 边界 | 写卡前 |
| `quality/evidence/recon/t008-code-recon.md` §1.7–1.8、§4、§5、§7（任务根） | 页面/路线/交接现状、退役/保留与建议测试面 | 写卡前 |
| `skills/answer-as-page/scripts/build-page-data.mjs:684-713`、`templates/overview-template.html:1054-1058,1113`、`skills/answer-as-page/SKILL.md:99` | 页面现状、状态视图与页面合同 | 写卡前 |
| `workflows/make-decision/flows/planning/SKILL.md:157-171`、`normal/SKILL.md:118-128`、`small/SKILL.md:110-127` | 三条路线现有收口/交接文字 | 写卡前 |
| `skills/stage-handoff/SKILL.md:39-53,91-97,166` | 交接现状、非质量门与字段边界 | 写卡前 |
| `tests/contract/cockpit-autogen.test.mjs`、`cockpit-event.test.mjs`、`answer-as-page-skill.test.mjs`、`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs` | 旧页面/旧终末/旧路线/旧交接回归与旧断言 | 写卡前、开工前 |
| `skills/frontend-testing/SKILL.md` | 页面审计与浏览器验收的方法（T001 页面任务） | T001 开工前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/page-display-surface.test.mjs`（T001）；`tests/contract/route-display-surface.test.mjs`（T002）；`tests/contract/handoff-display-surface.test.mjs`（T003）。三个测试文件各归一个任务，不并行写同一文件。
- **修改**：`skills/answer-as-page/scripts/build-page-data.mjs`、`skills/answer-as-page/templates/overview-template.html`、`skills/answer-as-page/SKILL.md`（T001）；`workflows/make-decision/flows/planning/SKILL.md`、`normal/SKILL.md`、`small/SKILL.md`（T002）；`skills/stage-handoff/SKILL.md`（T003）。
- **禁止改动**：P1 的 `tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、`runtime/stage/current-close-projection.mjs`、`core/task-close.mjs`、P1 测试；P2 的 `runtime/review/**`、`skills/wh-review/**`、`skills/run-phase/**`、`workflows/build-code/**`、P2 测试；共享 `spec.md`、`phases/index.md`、决策日志、其他 Phase、旧归档字节；`skills/stage-handoff` 的 facts 写入、schema、发布令牌、13 区块与七个阶段值；`answer-as-page` 的页面事件与发布入口。理由：本包只做显示与读回，越界会形成第二套状态或与 P1/P2 双写。
- **读集**：本文件「开始前读什么？」表与三任务 `输入` 字段。
- **定序写主**：T001、T002、T003 写集与测试文件互不重叠，可并行；同一任务内代码/模板/文字与其合同测试同批。每个任务只写任务独占证据 `quality/evidence/build-code/P3/evidence/T001|T002|T003/`；共享 `quality/evidence/build-code/P3/acceptance/<AC-id>/` 与 `acceptance/index.json` 由未参与实现的 `p3-acceptance-verifier` 在三任务汇合后统一写，T001–T003 不并行写这些共享原件。P1/P2 的当前字节必须先重读；如果它们尚未实现，本 Phase 不开工，按未决事实回报。
- **接口符号清单**：`buildPageData`（既有入口）、`stageRuntimeCliMain`（既有公开 status 调用）、`stageStatus`（既有页面 DTO）、`routeStatusView`（T001 在页面模块新增的纯映射，供页面与合同测试使用，不是公共命令）、P1 `current_close.route_state`（含 `stage_source`）与 `domains.stage_quality`、项 `L-02/L-03/C-01/C-02`；P2 审查/测试判词边界（不提供数据字段）；不改 status 动作、P1/P2 字段名或函数签名。
- **合并责任**：T001–T003 由同一 Phase 开发写主合并当前字节；冲突回原 writer；失败保原件。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：让已有页面消费公开状态并显示同一状态

为什么做：页面现在只在 build-code 终末读公开状态，规划/轻档页面看不到三态与下一步；模板也只显示标签、字符串缺口与来源，不能显示动作、owner/恢复条件与审查/测试分列。
谁在什么时候用：`p3-page-reader`｜规划第 11 步刷新或读取已有页面时｜`skills/answer-as-page/scripts/build-page-data.mjs` 与公开 `status`｜页面状态块显示三态、动作、依据、缺口与审查/测试分列｜不新增页面或数据源。
交付什么：`buildPageData` 在页面已有 stage 上下文时读公开 status，按 `current_close.route_state` 的项 `L-02/L-03/C-01/C-02` 与 `current_close.domains.stage_quality` 生成页面状态块；旧顶层 `quality`/`terminal_assessment` 只标历史/兼容，不填当前缺项；保留旧 `stageStatus` 旧字段、旧 P5 投影与终末旧标签；模板在已有状态块/头部/进度路径显示新字段与只读历史/兼容标记（旧标签原值同时可见）；`answer-as-page` 合同从「仅终末」改为「已有页面路线」，页面仍由原发布者沿既有命令与事件更新。
不做什么：不新增页面、事件、发布者、数据源或公共命令；不改 P1 status DTO/路线项/P2 审查与测试字段；不新增审查/测试源记录字段、不写回 facts/review/acceptance、不改 P1/P2 记录/合同；不把历史/兼容标记写回源记录或做成后端 schema 字段；不直接读 facts/claims/旧顶层 quality 重算完成；不改旧页面字段名、旧标签或旧测试断言；不写 facts。
前置：P1 的 `current_close` 与 P2 的审查/测试判词边界已在当前代码可读；当前页面七份基线摘要；用户已确认的页面范围。P1/P2 未交付时停在本卡，按未决事实回报。
怎么做：

1. 先写 `tests/contract/page-display-surface.test.mjs` 的目标断言：**必须经现有 `buildPageData` 导出驱动**（ORACLE-DISP-PAGE 至少一个断言经 `buildPageData`；纯 `routeStatusView` 单测只作补充，不能成为唯一门禁），RED 必须落在 ORACLE-DISP-PAGE 的具体断言上，不得因静态导入缺失符号成为模块加载/收集失败；P1 形状的规划/轻档/复杂三态 DTO 得到三态、项表逐项结果、动作、质量摘要（只取 `domains.stage_quality`）、缺口（source_refs、影响、owner、恢复条件）、审查/测试分列；有 `current_close` 时页面 DTO 新增状态块；有 stage 但缺 `current_close`、status 调用失败/身份不符、`route_state` 畸形、故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）均显示具名缺口与 owner，旧投影只标历史；无 stage 上下文的旧页保留旧映射；旧终末页面旧字段不变；有当前状态时旧标签原值仍可见并有独立历史/兼容标记；等待/未知动作不显示为可执行；缺字段动作显示 unknown+owner；项表逐项结果缺失显示缺口；缺 owner/source_refs 时不编造；规划路线审查/测试列标 `not_applicable` 并引 P1 规划项表；红交付缺口保留原失败信号；写入前后的 facts/任务根字节不变。
2. 在 `build-page-data.mjs` 增加纯映射 `routeStatusView(currentClose, legacy)`：只从 `current_close.route_state`（项 `L-02/L-03/C-01/C-02`、`state/items/gaps/actions/source_refs`）与 `current_close.domains.stage_quality` 取值；旧顶层 `quality`/`terminal_assessment` 只标历史/兼容；生成 `route_state`、`route_label`、`items`、`actions`、`gap_details`（含 source_refs、影响、owner、恢复条件）、`quality_summary`、`review`、`test` 与只读历史标记；`gaps` 保持旧字符串数组（可带 owner/恢复条件文本）。`review`/`test`/`items`/`actions`/`gap_details`/`history`/`quality_summary` 都是页面只读派生显示字段，不写回 facts/review/acceptance 或 P1/P2 记录。`buildPageData` 用页面已有 `positionRow.stage` 作为显式 `--stage` 调 `stageRuntimeCliMain`；无 stage 上下文不新增调用；终末读取路径保留并按同一次 DTO 补路线状态；有 stage 上下文但缺 `current_close` 时显示 `STATUS_CURRENT_CLOSE_MISSING`/当前状态 unavailable 与 owner，不抛错；status 调用失败/身份不符（非终末）显示 `STATUS_UNAVAILABLE` 与 owner；有 `current_close` 但 route_state 畸形显示 `ROUTE_UNKNOWN`/`ROUTE_READER_UNAVAILABLE` 与 owner；`STATUS_STAGE_CONFLICT` 缺口标非同源、不判完成；旧投影只标历史。终末身份/质量错误保留原报错。
3. 改 `overview-template.html` 的 `stageStatusHtml` 及头部/进度调用：在既有 `.report-status`/`.report-details`/`tag` 样式内显示新状态块；三态、质量摘要、项表逐项结果、动作（按 P1 实际字段；缺字段 unknown + owner）、缺口（source_refs、影响、owner、恢复条件，缺 source_refs 写 GAP_SOURCE_UNKNOWN）、红交付缺口、审查与测试两列分开展示；旧顶层 quality/terminal 与旧 `stageStatus.label` 保留原值并按旧名可读，放在独立「历史/兼容」区域并同时显示只读历史标记；阶段冲突标非同源；不新增 CSS/组件、不改旧文本布局；所有值沿用既有转义。
4. 改 `skills/answer-as-page/SKILL.md:99`：公开状态读取覆盖已有页面路线；旧 P5/终末回退保留；无新页面/发布者；原发布者沿现有命令更新。
5. 跑新测试与现有页面回归，保 RED/GREEN 与原输出；按 T008 L129–L132 原发布命令产出当次页面并实际打开；隔离副本只撤生产发布调用时，本次页面对/实际打开断言必须红；本次无真实规划页可跑时记 pending、owner=T007/T009，不写通过。
怎么验收：`npx --no-install vitest run tests/contract/page-display-surface.test.mjs` 与页面回归；RED 由 `ORACLE-DISP-PAGE` 的经 `buildPageData` 具名断言产生，GREEN 退出 0；独立读者打开页面 DTO/模板与当次公开 status 读回，复述三态、质量摘要、动作、缺口与审查/测试分列；按 T008 L129–L132 原发布命令实际发布并打开当次页；只撤生产发布调用时断言红。
证据：任务实现/测试原件写 `quality/evidence/build-code/P3/evidence/T001/red.txt`、`green.txt`、`page-dto.json`、`page-readback.md`、`legacy-regression.txt`；共享验收原件为 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`、`AC-DISP-001/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 与 `acceptance/index.json`，只由独立验收者在三任务汇合后写，不在本任务并行写。
下游（含何时停）：P3 验收读者与 T009/T010 读同一页面 DTO 与旧回退；P1/P2 接口不符、旧页/旧测试因新触发变红、或需要新增页面/数据源时停本卡，保失败原件，回 P1/P2 owner 或 lead。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-01.3、R-01.2、R-02.1、R-02.3、R-02.5、用户页面范围；FR-DISP-001、FR-DISP-004、FR-DISP-005；AC-DISP-001、AC-DISP-004、AC-DISP-005。
- **输入**：P1 `current_close.route_state`（含 `stage_source` 与项 `L-02/L-03/C-01/C-02`）与 `current_close.domains.stage_quality`；P2 冻结的审查/测试判词边界（不提供数据字段）；`skills/answer-as-page/scripts/build-page-data.mjs:684-713`、`templates/overview-template.html:1054-1058,1113`、`skills/answer-as-page/SKILL.md:99`；既有页面夹具与旧测试；P1 动作对象实际字段与 C-04 红交付缺口/ref。
- **文件 / 符号**：`skills/answer-as-page/scripts/build-page-data.mjs#buildPageData`、新增 `routeStatusView`；`skills/answer-as-page/templates/overview-template.html#stageStatusHtml`；`skills/answer-as-page/SKILL.md:99`；新增 `tests/contract/page-display-surface.test.mjs`。不改 P1/P2 文件、status 动作、旧页面事件/发布者。符号：`buildPageData`、`routeStatusView`、`stageStatusHtml`。
- **动作**：先写目标测试（必须经现有 `buildPageData` 导出；纯 `routeStatusView` 只补充）并证明当前页面无 `current_close` 消费；增加纯映射与页面读取；保留旧字段/旧回退；模板显示三态/质量摘要/项表结果/动作/缺口（含 source_refs）/红信号/审查/测试分列与只读历史/兼容标记；合同从仅终末改为已有页面路线；按原发布命令实际发布并打开当次页；跑新测试与旧页面回归并保 RED/GREEN。
- **使用场景**：`p3-page-reader`｜规划第 11 步刷新或读取已有页面时｜`skills/answer-as-page/scripts/build-page-data.mjs` 与公开 `status`｜页面状态块显示三态、动作、依据、缺口与审查/测试分列｜不新增页面或数据源。
- **输出 / 失败**：有 `current_close` 时页面 DTO 带路线状态、质量摘要（只取 `domains.stage_quality`）、项、动作、缺口详情（source_refs/影响/owner/恢复条件）与审查/测试分列，`review`/`test`/`items`/`actions`/`gap_details`/`quality_summary` 为只读派生显示字段、不写回源记录；无 stage 上下文的旧页保持旧 P5/终末映射；有当前状态时旧顶层 quality/terminal 与旧标签原值可读并有独立只读历史/兼容标记；有 stage 上下文但缺 `current_close`/status 不可读/身份不符/route_state 畸形时显示具名缺口与 owner、旧投影只标历史；`STATUS_STAGE_CONFLICT` 标非同源；动作缺字段显示 unknown+owner、等待/未知不显示为可执行、项表逐项结果缺失显示缺口；红交付缺口保留原失败信号；终末身份/质量错误保留原报错；不写 facts 或任务根。
- **边界 / 禁止改动**：不改 `tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、`runtime/stage/current-close-projection.mjs`、`core/task-close.mjs`、`runtime/review/**`、`skills/wh-review/**`、`skills/run-phase/**`、`workflows/build-code/**`；不改共享 spec/index、P1/P2/T009 写集；不新增页面、数据源、命令、schema、CI。
- **依赖**：无内部依赖；上游 P1、P2 已实现并可读。
- **测试层级 / 技能**：页面数据/模板合同测试与页面读回；主技能 `skills/frontend-testing/SKILL.md`（页面审计/浏览器验收）与 `skills/backend-testing/SKILL.md` 的合同测试面；无外部服务。
- **场景 / 夹具或服务**：P1 形状的规划/轻档/复杂三态 DTO（含缺件、缺字段动作、等待/未知动作、逐项结果缺失、审查/测试单缺、当前缺件+旧终末通过、红交付缺口、同任务两阶段、故意传错阶段且 facts 最后 stage 不同）；P2 判词边界（不作数据源）；既有 `cockpit-autogen`/`cockpit-event` 页面夹具；测试经现有任务夹具构造 `positionRow.stage` 与公开 status 输入；纯 `routeStatusView` 只在 `buildPageData` 断言之外作补充；不新增测试专用生产参数；无网络；临时任务夹具按既有 afterEach 清理。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/page-display-surface.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-DISP-PAGE` 断言页面从 `current_close` 得到三态、质量摘要、项表逐项结果、动作、缺口与审查/测试分列；测试必须经现有 `buildPageData`，实现前页面仍只在终末读状态且无这些字段，故该断言失败；删除 `buildPageData` 的状态消费/映射调用时同一断言必须红；不是模块加载/setup/收集失败，不新增测试专用生产参数。
- **GREEN 判定器**：ORACLE-DISP-PAGE 同一命令退出 0；页面 DTO/模板显示三态、质量摘要、项表逐项结果、动作、缺口 source_refs/owner/恢复条件与审查/测试分列；旧字段/旧回退保持；旧标签原值可见并有只读历史/兼容标记；等待/未知不显示为可执行、缺字段 unknown+owner、逐项结果缺失显示缺口；移除 `current_close` 消费、删除 `buildPageData` 状态消费/映射调用或并入审查/测试时同一断言红；只撤生产发布调用时本次页面对/实际打开断言红。
- **证据**：`quality/evidence/build-code/P3/evidence/T001/red.txt`、`green.txt`、`page-dto.json`、`page-readback.md`、`legacy-regression.txt`；共享 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`、`AC-DISP-001/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 由独立验收者汇合后写；未产生时写 `incomplete`/`unavailable` + owner。
- **覆盖上限**：只证已有页面显示与旧回退；不证真实整链、T010 下轮读取、P1/P2 的聚合与审查/测试输入实现、浏览器以外的真实业务效果。
- **停止 / 恢复**：P1/P2 接口不符、页面必须新增数据源/页面、或旧页/旧测试变红无法归因时停本卡；保失败原件，回 P1/P2 owner 或 lead；不得用删旧断言或改旧标签替代。恢复条件：接口与当前字节一致、旧回归通过、目标断言通过。
- **完成**：前置（不作完成条件）：P1/P2 接口在当前代码可读，页面基线可读，命令有真实退出码与输出。完成条件（只写效果）：任务证据在 `quality/evidence/build-code/P3/evidence/T001/red.txt`、`green.txt`、`page-dto.json`、`page-readback.md`、`legacy-regression.txt`；独立验收后在 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/verdict.md`、`AC-DISP-001/page-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-005/verdict.md`、`AC-DISP-005/legacy-readback.md` 在场、`p3-acceptance-verifier` 判通过、真实发布入口产生当次页面并打开（无真实规划页则记 pending/owner=T007/T009）、下游读回接受；未达成写 `incomplete`/`unavailable` 与 owner/恢复条件，不写通过。

### 任务 2：让三条 make-decision 路线收口读回同一状态

为什么做：规划、普通与小改动的收口步骤都要求人读回和交接，但没有从公开状态读同一三态、动作与缺口；各路线因此可能各说各话。
谁在什么时候用：`p3-route-reader`｜规划第 10/11 步、普通第 9 步或小改动第 6/7 步收口读回时｜`workflows/make-decision/flows/planning/SKILL.md`（或 normal/small）与公开 `status`｜路线读回同一三态、动作与缺口｜不新增步骤、页面或门。
交付什么：三条路线的现有收口/交接步骤补上读取公开 `status`（显式 `--stage=make-decision`）与 `current_close.route_state` 的同一状态、项表逐项结果、质量摘要（只取 `domains.stage_quality`）、动作与缺口；同任务同阶段只是必要条件，是否同源以 P1 `STATUS_STAGE_CONFLICT` 为准，`stage_source` 按 P1 语义显示、不单独自证；缺口带 source_refs、影响、owner、恢复条件与红交付失败信号；规划路线审查/测试列按 P1 规划项表标 `not_applicable`；无页路线沿 CLI + handoff；已有页面按原发布者沿现有发布命令更新；路线不新增步骤、角色、机器门或完成回执。
不做什么：不改现有确认、步骤证据、验收义务与暂停/退回条件；不新增页面或发布者；不写第二套判法；不把路线步骤留痕、exit 0 或材料就绪当完成；不改 P1/P2 文件；不新增/写回审查/测试源记录字段；旧顶层 quality/terminal 只作历史/兼容显示，不当当前输入。
前置：P1/P2 已实现可读；本路线当前文件基线摘要；规划/轻档已有三态夹具或 P1 冻结形状的受控 DTO。
怎么做：

1. 先写 `tests/contract/route-display-surface.test.mjs` 断言：规划第 10/11 步、普通第 9 步、小改动第 6/7 步都写读取公开 status 的 `current_close`（`--stage=make-decision`）、三态/项表逐项结果/质量摘要/动作（四字段，缺字段 unknown+owner，等待不显示可执行）/缺口 source_refs+影响+owner/恢复条件/红信号/审查与测试分列；同任务同阶段只是必要条件，故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）显示非同源；规划路线审查/测试列 `not_applicable` 并引 P1 规划项表；无页路线沿 CLI + handoff；不新增步骤/角色/门/页面；现有步骤数与暂停条件不变。
2. 在 `planning/SKILL.md` 第 10/11 步、`normal/SKILL.md` 第 9 步、`small/SKILL.md` 第 6/7 步的既有文字内加入同一读回：按公开 status 的 `current_close.route_state` 读三态、质量摘要（`domains.stage_quality`）、项表逐项结果、动作、缺口 source_refs/影响/owner/恢复条件、红交付信号；缺件把 owner、恢复条件、下一步写进现有交接/读回；审查与测试分列；规划路线分列标 `not_applicable` 并引 P1 规划项表；旧标签原值保留并按只读历史/兼容块显示；规划已出页时按 T008 L129–L132 原发布命令由原发布者更新，无页路线不新增页面。
3. 不新增步骤编号、角色、机器 gate、回执字段或第二份路由表；不改现有确认、证据与暂停条件。
4. 跑新测试与 `make-decision-flows.test.mjs` 等既有回归，保 RED/GREEN 与原输出；规划第 10/11 步按 T008 L129–L132 原发布命令产出当次页面并实际打开；隔离副本只撤生产发布调用时断言红；无真实规划页时记 pending、owner=T007/T009，不写通过。
怎么验收：`npx --no-install vitest run tests/contract/route-display-surface.test.mjs tests/contract/make-decision-flows.test.mjs`；RED 由 `ORACLE-DISP-ROUTE` 的具名断言产生，GREEN 退出 0；独立读者按三条路线读回同一状态、质量摘要、项表逐项结果、动作与缺口；按原发布命令实际发布并打开当次页；只撤生产发布调用时断言红。
证据：任务实现/测试原件写 `quality/evidence/build-code/P3/evidence/T002/red.txt`、`green.txt`、`route-readback.md`、`wrong-stage.txt`；共享验收原件为 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/route-readback.md`、`AC-DISP-002/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 与 `acceptance/index.json`，只由独立验收者在三任务汇合后写。
下游（含何时停）：收口者、接手人、T009/T010 读同一状态与缺口；若路线文字被读成新门、新增步骤/页面，或旧路线测试冲突，停本卡，保失败原件，回路线 owner/lead。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-01.3、R-01.2、R-02.1、R-02.3、R-02.5、用户页面范围；FR-DISP-002、FR-DISP-004、FR-DISP-005；AC-DISP-002、AC-DISP-004、AC-DISP-005。
- **输入**：`workflows/make-decision/flows/planning/SKILL.md:157-171`、`normal/SKILL.md:118-128`、`small/SKILL.md:110-127`；P1 `current_close.route_state` 与 `domains.stage_quality`；P2 审查/测试判词边界（不提供数据字段）；现有 `make-decision-flows.test.mjs` 等。
- **文件 / 符号**：三条路线 `SKILL.md`；新增 `tests/contract/route-display-surface.test.mjs`。不改步骤编号、确认/证据义务、P1/P2 文件、页面/发布者。符号：三条路线收口步骤的 `current_close` 读回（`planning/SKILL.md`、`normal/SKILL.md`、`small/SKILL.md`）。
- **动作**：先写目标测试并证明当前三条路线不读 `current_close`；在现有收口/交接步骤内补读同一状态、三态、质量摘要、项表逐项结果、动作、缺口 source_refs/owner/下一步与审查/测试分列；同任务同阶段只是必要条件、以 `STATUS_STAGE_CONFLICT` 判同源；无页路线沿 CLI + handoff；规划真实页按原发布命令发布并打开；不新增步骤/角色/门/页面；跑测试并保 RED/GREEN。
- **使用场景**：`p3-route-reader`｜规划第 10/11 步、普通第 9 步或小改动第 6/7 步收口读回时｜`workflows/make-decision/flows/planning/SKILL.md` 与公开 `status`｜路线读回同一状态、动作与缺口｜不新增步骤、页面或门。
- **输出 / 失败**：三条路线都读同一 `current_close` 与缺口；同任务同阶段只是必要条件，`STATUS_STAGE_CONFLICT` 判非同源；缺件带 source_refs/owner/恢复条件；动作四字段、等待/缺字段、项表逐项结果按规则显示；规划路线分列 `not_applicable` 并引表；不新增步骤/角色/门/页面；旧路线文字与测试保持；若状态缺失或阶段不一致，按缺件写 owner，不写完成；真实发布入口产出当次页面并打开，只撤生产发布调用时断言红。
- **边界 / 禁止改动**：不改 P1/P2 文件；不改共享 spec/index、其他 Phase、旧归档；不改页面事件/发布者；不新增页面、步骤、角色、gate、schema、CI。
- **依赖**：无内部依赖；上游 P1、P2 已实现并可读。
- **测试层级 / 技能**：合同测试与路线文本读回；主技能 `skills/backend-testing/SKILL.md`；无 UI/网络面。
- **场景 / 夹具或服务**：P1 形状的三路线状态 DTO 与缺口 fixture（含故意传错阶段、缺字段动作、等待动作、逐项结果缺失、规划路线无分列项）；既有 `make-decision-flows.test.mjs` 文本/步骤夹具；无外部服务；测试只读/内存构造。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/route-display-surface.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-DISP-ROUTE` 断言三条路线收口步骤读 `current_close` 并写出三态、质量摘要、项表逐项结果、动作/缺口与 source_refs；实现前三条路线均未提到该读回，故断言失败；不是 setup/收集失败。
- **GREEN 判定器**：ORACLE-DISP-ROUTE 同一命令退出 0；三条路线都读同一状态并写质量摘要、项表逐项结果、缺口 source_refs/owner/下一步；同任务同阶段只是必要条件、`STATUS_STAGE_CONFLICT` 判非同源；动作四字段/缺字段/等待/逐项缺失按规则；规划路线分列 `not_applicable`；不新增步骤/角色/门/页面；旧路线测试通过；移除任一路线读回、改回各写一套或新增页面/门时同一断言红。
- **证据**：`quality/evidence/build-code/P3/evidence/T002/red.txt`、`green.txt`、`route-readback.md`、`wrong-stage.txt`；共享 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/route-readback.md`、`AC-DISP-002/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 由独立验收者汇合后写；未产生时写 `incomplete`/`unavailable` + owner。
- **覆盖上限**：只证三条路线收口/读回文字与本地夹具；不证真实整链、T010 下轮读取、规划真实走查（T007 缺口）。
- **停止 / 恢复**：三条路线必须新增步骤/角色/门、出现新页面、旧路线测试冲突或 P1/P2 接口不符时停本卡；保失败原件，回路线 owner/lead；不得删旧断言求绿。
- **完成**：前置（不作完成条件）：P1/P2 接口与当前路线基线可读，命令有真实退出码与输出。完成条件（只写效果）：任务证据在 `quality/evidence/build-code/P3/evidence/T002/red.txt`、`green.txt`、`route-readback.md`、`wrong-stage.txt`；三任务汇合后独立 `p3-acceptance-verifier` 在 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/verdict.md`、`AC-DISP-002/route-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-005/verdict.md`、`AC-DISP-005/legacy-readback.md` 判通过、真实发布入口产生当次页面并打开（无真实规划页则记 pending/owner=T007/T009）、下游读回接受；未达成写 `incomplete`/`unavailable` 与 owner/恢复条件。

### 任务 3：让 stage-handoff 读回同一状态与缺口

为什么做：`stage-handoff` 的四类信息与接手三句只从材料与事实派生，不能读公开状态，也不能把缺口的 owner 与恢复条件交给 T010。
谁在什么时候用：`p3-handoff-reader`｜发布前回读或接手者读交接时｜`skills/stage-handoff/SKILL.md` 与公开 `status`｜交接显示同一三态、动作、缺口 owner/恢复条件与审查/测试分列｜不新增字段、门、命令或下轮读取。
交付什么：`stage-handoff` 步骤 2、3、4、7 用既有任务身份与本次交接阶段（显式 `--stage`）读公开 `status` 的 `current_close`，把三态、质量摘要、项表逐项结果、动作四字段、缺口 source_refs/影响/owner/恢复条件、红交付失败信号写进交接；交接发布者把发布时投影快照（`task_id`、`stage`、`route_state.state`、item result、gap code/owner/source_refs、`route_state.source_refs`、发布时 status ref/sha）写入既有区块或同批只读原件；审查与测试分列；步骤 7 以发布时快照为基准，当前同任务同阶段状态只作「发布后进展」对照，变化标「发布后进展」不判不一致，快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）；同任务同阶段只是必要条件，`STATUS_STAGE_CONFLICT` 判非同源；状态不可读、任务/阶段上下文缺失、阶段不符、`current_close` 缺失或缺口无 owner/source_refs 时写 `incomplete`/`unavailable` 与 owner；保留七个阶段值、13 区块、发布令牌、写后确认、接手三句与非质量门边界；真实规划页按 T008 L129–L132 原发布命令由原发布者更新；T008 侧只交可打开缺口，T010 另判规范与下轮。
不做什么：不新增 facts 字段、写入器、schema、公共命令、解析器或门；不改 stage-handoff 的七个阶段值、13 区块、发布/确认流程；不写规范落点、stage-reflection 或执行下一轮开工读取；不改 P1/P2 文件。
前置：P1/P2 已实现可读；`skills/stage-handoff/SKILL.md` 基线；P1 形状的三态/缺口 fixture；现有交接测试。
怎么做：

1. 先写 `tests/contract/handoff-display-surface.test.mjs` 断言：`stage-handoff` 步骤 2/3/4/7 使用既有任务身份与本次交接阶段（显式 `--stage`）读取公开 status 的 `current_close`、三态、质量摘要、项表逐项结果、动作四字段（缺字段 unknown+owner，等待不显示可执行）、缺口 source_refs/owner/恢复条件、红交付信号与审查/测试分列；发布时投影快照写入既有区块或同批只读原件；步骤 7 以快照为基准，正例为同投影，发布后状态变化标「发布后进展」不判不一致，快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=publisher；故意传错阶段/阶段不符写 `STATUS_STAGE_CONFLICT`/缺口；状态不可读/缺件写 `incomplete`/`unavailable` 与 owner；保留七个阶段值、13 区块、非质量门与无新增字段/命令；T010 规范/下轮读取不在本卡完成。
2. 在 `stage-handoff/SKILL.md` 的既有步骤 2/3/4/7 加入同一读回与写入要求；在四类信息/现有区块内写质量摘要、项表逐项结果、动作、缺口（source_refs、影响、owner、恢复条件）、红交付信号与发布时投影快照；审查与测试分列；步骤 7 按快照基准写发布后进展；旧顶层 quality/terminal 旧标签按只读历史/兼容块显示；不新增区块、字段、阶段值或门。
3. 不触碰 facts/schema/发布令牌/13 区块/发布与确认流程；不写规范落点或下轮读取。
4. 跑新测试与 `p9-stage-reflection-handoff.test.mjs` 等回归，保 RED/GREEN 与原输出。
怎么验收：`npx --no-install vitest run tests/contract/handoff-display-surface.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs`；RED 由 `ORACLE-DISP-HANDOFF` 的具名断言产生，GREEN 退出 0；独立接手者只拿交接与当次公开状态，说清三句并打开一条缺口与 owner/恢复条件；发布时快照正例与发布后变化样本成立。
证据：任务实现/测试原件写 `quality/evidence/build-code/P3/evidence/T003/red.txt`、`green.txt`、`handoff-readback.md`、`three-sentences.md`；共享验收原件为 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/handoff-readback.md`、`AC-DISP-003/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 与 `acceptance/index.json`，只由独立验收者在三任务汇合后写。
下游（含何时停）：接手者、T010 与用户从同一交接读缺口与恢复条件；若交接被读成质量门/完成账、要新增字段或命令、或把 T010 下轮读取写成本卡通过，停本卡，保失败原件，回 stage-handoff owner/lead。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-01.3、R-01.5、R-02.1、R-02.3、R-02.5；FR-DISP-003、FR-DISP-004、FR-DISP-005；AC-DISP-003、AC-DISP-004、AC-DISP-005。
- **输入**：`skills/stage-handoff/SKILL.md:39-53,91-97,166`；P1 `current_close.route_state` 与 `domains.stage_quality`；P2 审查/测试判词边界（不提供数据字段）；既有 `p9-stage-reflection-handoff.test.mjs`；T008 卡 L136、L145、L148；`2026-12-15-003-t008-requirement-recheck.md`。
- **文件 / 符号**：`skills/stage-handoff/SKILL.md` 步骤 2/3/4/7；新增 `tests/contract/handoff-display-surface.test.mjs`。不改 13 区块、七个阶段值、发布令牌/确认、facts/schema/命令、P1/P2 文件。符号：`stage-handoff` 步骤 2/3/4/7 与发布时快照读回。
- **动作**：先写目标测试并证明当前交接不读 `current_close`；在既有步骤/区块内补同一状态、三态、质量摘要、项表逐项结果、动作、缺口 source_refs/owner/恢复条件、红交付信号、审查/测试分列；写发布时投影快照，步骤 7 以快照为基准并标「发布后进展」，快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=publisher；显式任务/阶段与阶段冲突核对；缺件/不可读/阶段不符写 `incomplete`/`unavailable` 与 owner；保持非质量门与 T010 边界；跑测试并保 RED/GREEN。
- **使用场景**：`p3-handoff-reader`｜发布前回读或接手者读交接时｜`skills/stage-handoff/SKILL.md` 与公开 `status`｜交接显示同一三态、动作、缺口 owner/恢复条件与审查/测试分列｜不新增字段、门、命令或下轮读取。
- **输出 / 失败**：交接在既有区块与四类信息中读到同任务同阶段状态、质量摘要、项表逐项结果与缺口，缺口带 source_refs/影响/owner/恢复条件，动作四字段（缺字段/等待按规则）；发布时投影快照在场，步骤 7 以快照为基准、发布后变化标「发布后进展」，快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=publisher；故意传错阶段/阶段不符写 `STATUS_STAGE_CONFLICT`；缺件/不可读写 `incomplete`/`unavailable` 与 owner；七个阶段值与非质量门保持；T008 侧缺口可打开；不写规范或下轮读取。
- **边界 / 禁止改动**：不改 facts 写入、schema、13 区块、七个阶段值、发布令牌/确认流程、公共命令；不改 P1/P2、共享 spec/index、其他 Phase、旧归档；不新增角色/gate。
- **依赖**：无内部依赖；上游 P1、P2 已实现并可读。
- **测试层级 / 技能**：交接文本与读回合同测试；主技能 `skills/backend-testing/SKILL.md`；无网络/外部服务。
- **场景 / 夹具或服务**：P1 形状的三态、缺字段动作、等待动作、逐项结果缺失、阶段冲突与缺口 fixture；发布时快照正例、发布后状态变化样本、快照缺失样本；审查/测试单缺样本；既有交接测试夹具；无外部服务；测试只读/内存构造。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/handoff-display-surface.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-DISP-HANDOFF` 断言 `stage-handoff` 步骤 2/3/4/7 读 `current_close` 并写三态、质量摘要、项表逐项结果、动作/缺口 source_refs/owner/恢复条件与审查/测试分列；实现前交接不读公开状态，故断言失败；不是 setup/收集失败。
- **GREEN 判定器**：ORACLE-DISP-HANDOFF 同一命令退出 0；交接读同一状态、质量摘要、项表逐项结果、动作四字段、缺口 source_refs/owner/恢复条件、审查/测试分列；发布时快照正例、发布后变化标「发布后进展」、快照缺失写 `HANDOFF_SNAPSHOT_MISSING` + owner=publisher；步骤 7 以快照为基准；故意传错阶段/阶段不符、缺件/不可读写对应缺口与 owner；非质量门/无新增字段/命令；移除读回或新增门/字段时同一断言红。
- **证据**：`quality/evidence/build-code/P3/evidence/T003/red.txt`、`green.txt`、`handoff-readback.md`、`three-sentences.md`；共享 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/handoff-readback.md`、`AC-DISP-003/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-005/legacy-readback.md`、`AC-DISP-005/verdict.md` 由独立验收者汇合后写；未产生时写 `incomplete`/`unavailable` + owner。
- **覆盖上限**：只证交接读回与非质量门；不证规范落点、stage-reflection 写入、T010 下轮读取、T009 整链。
- **停止 / 恢复**：交接必须新增字段/命令/门、被读成质量门/完成账、或把 T010 下轮读取写成 T008 通过时停本卡；保失败原件，回 stage-handoff owner/lead。
- **完成**：前置（不作完成条件）：P1/P2 接口与当前交接基线可读，命令有真实退出码与输出。完成条件（只写效果）：任务证据在 `quality/evidence/build-code/P3/evidence/T003/red.txt`、`green.txt`、`handoff-readback.md`、`three-sentences.md`；三任务汇合后独立 `p3-acceptance-verifier` 在 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/verdict.md`、`AC-DISP-003/handoff-readback.md`、`AC-DISP-004/verdict.md`、`AC-DISP-004/split-readback.md`、`AC-DISP-005/verdict.md`、`AC-DISP-005/legacy-readback.md` 判通过、接手者读回接受；未达成写 `incomplete`/`unavailable` 与 owner/恢复条件。

## 这一 Phase 怎么验收？

本 Phase 的验收不是只判文本齐；每条 AC 由未参与实现的独立执行单元按真实输入与真实命令走一次，并接受下游读取。本 Phase 独立验收以 P1 冻结的 `current_close` 状态接口为准，审查/测试分列按 P2 冻结的判词边界，不读第二数据源；T009 真实整链与 T010 规范落点/下轮读取是下游，不计入本包通过。

### 页面六项（本 Phase 碰已有页面，按模板写）

1. **设计源引用**：无独立设计稿；对照既有 `skills/answer-as-page/templates/overview-template.html` 的 `stageStatusHtml`、`.report-status`/`.report-details` 与页面六环结构（基线 sha256 `47e1f3f5af1a614563ee943623a88ebd62365b771a9721dd72439124c48ef99e`，2026-12-15 读取）；新状态块沿用既有布局，不改旧区域。
2. **页面 / 路由 / 组件与状态 × 视口**：已有任务页面的进度总览、头部阶段栏与状态块；状态为规划完成/部分/阻塞、三态未知、审查/测试单缺、无 `current_close` 旧页回退、旧标签+只读历史/兼容标记、阶段冲突、缺字段/等待动作、逐项结果缺失；视口 1440×900 与 390×844；无新页面/新路由。
3. **视觉对照项**：与旧页面对照，新增状态块只增加信息，不替换旧终末/P5 区域；沿用既有 `.report-status`/`.report-details`/`tag` 样式；无用户已接受的偏差；如出现非预期视觉差异，记 finding 回 T001。
4. **前端质量门**：复用既有组件；两个尺寸能打开、无控制台错误；无横向滚动、390 宽主操作可达；键盘可达、焦点可见、可访问名非空、200% 缩放主操作可达不裁切；屏幕阅读器做一次并记录，做不了记不可用、owner 与恢复条件。性能阈值：`not_applicable` —— T008 卡未设性能门，仅记录读数；按 `skills/spec-plan/templates/phase-template.md` 的页面六项保留 LCP/CLS/INP 字段、理由与 owner，基线取旧页面，超标记 finding 回 T001，不可测记 `unavailable` 与 owner；若源出现阈值按源写；本 Phase 无 CSS 改动，读数不作 AC-DISP-001 的通过条件；若缺既有适用合同，不新增门。
5. **组件复用与沉淀**：复用 `.report-status`、`.report-details`、`tag` 与既有 `stageStatusHtml` 外壳；不新增组件/CSS；无组件回写目标（不适用＋理由：只改既有状态块内容，无新组件规范落点）。
6. **独立设计审查与证据**：未参与实现的独立子代理 `p3-page-reviewer` 按 `skills/frontend-testing/SKILL.md` 做页面审计/浏览器验收，读实际页面与旧基线；原件落 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-review/report.md`。

### 验收 1：AC-DISP-001 已有页面消费同一状态并显示三态、动作与缺口

- **怎么验**：实现完成后，现有独立测试/验收子代理（记作 `p3-acceptance-verifier`，不新增角色）用 P1 冻结形状的规划/轻档/复杂 `current_close` 夹具（含 `route_state` 与 `domains.stage_quality`）、红交付缺口/ref、缺字段动作/等待动作/逐项结果缺失样本与同任务两阶段样本，走 `skills/answer-as-page/scripts/build-page-data.mjs` 的 `buildPageData`（ORACLE-DISP-PAGE 至少一个断言经 `buildPageData`；纯 `routeStatusView` 只作补充；删除 `buildPageData` 的状态消费/映射调用时同一断言必须红）；打开生成页面，对照同任务同阶段公开 `status` 的 `current_close` 读三态、质量摘要（只取 `domains.stage_quality`）、动作、依据、缺口 source_refs/owner/恢复条件；按 T008 L129–L132 原发布路径（规划第 11 步/原发布者、`skills/answer-as-page/scripts/render-answer-page.mjs`、`planning-close-page-publication` 回执）产出当次页面并实际打开；隔离副本只撤生产发布调用（健康收口与命令仍产生当次原件；旧页可打开也须红）时，本次页面对/实际打开断言必须红；本次无真实规划页可跑时记 pending、owner=T007/T009，不写通过；再打开无 stage 上下文的旧页、有 stage 但缺 `current_close`、status 调用失败/身份不符、route_state 畸形、故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）与旧终末页做回退/缺口。
- **测试数据从哪来**：`tests/contract/page-display-surface.test.mjs` 的受控 P1 形状 DTO（含 `domains.stage_quality`）、P2 判词边界（不作数据源）、既有 `tests/contract/cockpit-autogen.test.mjs` 与 `cockpit-event.test.mjs` 页面夹具、`skills/answer-as-page/scripts/build-page-data.mjs`；真实 P1 状态夹具在交付后从 `quality/evidence/build-code/P1/acceptance/` 取，P2 只作判词对照；未交前按未覆盖；真实规划页发布回件未交时记 pending、owner=T007/T009。
- **怎样算通过**：页面状态块显示完成/部分完成/阻塞/未证明/进行中与项表逐项结果；质量摘要只取 `current_close.domains.stage_quality`，旧顶层 `quality`/`terminal_assessment` 不当当前输入；动作按 P1 实际字段带执行主体、对象、来源、恢复条件，缺字段显示 unknown + owner，项表逐项结果缺失显示缺口；等待/未知动作不显示为可执行；缺口带 source_refs、owner/恢复条件，红交付缺口保留原失败信号；旧终末 `stageStatus` 与 P5 投影仍可读，旧字段仍按旧名可读；无 stage 的旧页回退旧读法；有当前状态时页面同时看到旧标签与只读历史/兼容标记，旧标签原值不变；有 stage 但缺当前状态/status 不可读/身份不符/route_state 畸形时页面可打开、当前状态不冒完成、旧投影只标历史并显示具名缺口与 owner；故意传错阶段且 facts 最后 stage 不同时 `STATUS_STAGE_CONFLICT` 标非同源与阶段冲突，不以同任务同阶段或 `route_state.stage` 回显自证；规划路线分列 `not_applicable` 并引 P1 规划项表；页面不新增、发布者沿现有入口；真实发布入口产出当次页面并实际打开、只撤生产发布调用时断言红；独立读者写出读回并接受。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-DISP-001/page-readback.md`、`status-fixture.json`、`wrong-stage-fixture.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`、`consumer-run/publication-receipt.json`、`consumer-run/publication-open.md`、`page-review/report.md`、`generated/planning-close.html`、`generated/planning-close.nodes.json`；未产生时写 `incomplete`/`unavailable` + owner；无真实规划页时另落 `consumer-run/publication-pending.md`（owner=T007/T009）。
- **谁判**：未参与实现的 `p3-acceptance-verifier`；页面设计面另由 `p3-page-reviewer` 判。
- **什么条件停手**：页面仍只在终末读状态、显示完成但状态缺件、动作无主或无恢复条件、等待/缺字段/逐项缺失处理错、同阶段相等却误判同源、旧标签或历史标记不可见、旧页打不开、真实发布调用缺失（本次无规划页却写通过）、直接读 facts 重算或新增页面/数据源时停该条；回 T001/P1/P2 owner，保失败原件，不把部分结果记通过。
- **证明哪几条需求**：R-01.3、R-02.1、R-02.3、R-02.5、AC-DISP-001。
- **真走一步**：未参与写卡/实现的 `p3-stranger-reader` 只拿本卡与卡内指针，先指出首读 `skills/answer-as-page/scripts/build-page-data.mjs` 的 `buildPageData`/`stageStatus`、首个要改的页面读取与模板入口、首条命令 `npx --no-install vitest run tests/contract/page-display-surface.test.mjs` 与预期失败判据、停在哪一句；原答落 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/face-1/readback.md`。
- **回放钉 sha**：对实际交付的 `skills/answer-as-page/scripts/build-page-data.mjs`、`skills/answer-as-page/templates/overview-template.html`、`skills/answer-as-page/SKILL.md`、`tests/contract/page-display-surface.test.mjs` 逐个 `shasum -a 256`，交付时复算同一批相等；不用 HEAD 代替；结果写 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/sha256.txt`。
- **下游角色**：同父兄弟 `p3-page-consumer`｜独立上下文、不写实现｜用现有页面发布/派生入口与公开 `status` 读回同一状态与当次页面，写 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/consumer-run/readback.md`。
- **判据时点**：T001 实现与独立验收改完后、Phase 收口前；不晚于页面验收门。
- **现场来源**：本阶段任务 1 的 `page-display-surface` 测试、现有页面渲染与真实打开读回。
- **consumer-run**：`p3-page-consumer` 经现有发布入口打开当次生成页与同任务同阶段公开 `status`，读回三态/质量摘要/动作/缺口并接受；并实际执行 T008 L129–L132 原发布命令产出当次页、记录 `planning-close-page-publication` 回执与实际打开结果；隔离副本只撤生产发布调用时断言红；只做纯映射断言或只查文本不得通过；原件落 `.../AC-DISP-001/consumer-run/readback.md`、`.../AC-DISP-001/consumer-run/publication-receipt.json`、`.../AC-DISP-001/consumer-run/publication-open.md`。

### 验收 2：AC-DISP-002 三条路线收口与读回同一状态且不新增门

- **怎么验**：`p3-acceptance-verifier` 跑本 Phase 任务 2 的 RED/GREEN 合同测试（命令见任务 2 的门禁命令）与既有 `tests/contract/make-decision-flows.test.mjs`；打开规划第 10/11 步、普通第 9 步、小改动第 6/7 步，用同一 P1 状态夹具与缺口读回三态、质量摘要、项表逐项结果、动作、owner 与下一步；再用故意传错阶段且 facts 最后 stage 不同（有 `STATUS_STAGE_CONFLICT`）、缺字段动作、等待动作、逐项结果缺失样本；无页路线按公开 CLI 与 `stage-handoff` 读回。规划第 10/11 步按 T008 L129–L132 原发布命令由原发布者产出当次页面并实际打开；隔离副本只撤生产发布调用（健康收口与命令仍产生当次原件；旧页可打开也须红）时断言必须红；本次无真实规划页可跑时记 pending、owner=T007/T009，不写通过。
- **测试数据从哪来**：`tests/contract/route-display-surface.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、三份路线 `SKILL.md`、P1 形状的三路线状态 DTO 与缺口 fixture（含 `domains.stage_quality`、阶段冲突、缺字段/等待动作、逐项结果缺失、规划路线无分列项）；规划真实走查或真实规划页发布回件缺件时记未覆盖或 pending，owner=T007/T009。
- **怎样算通过**：三条路线各自在原有收口/交接步骤读 `--stage=make-decision` 的 `current_close`；同任务同阶段只是必要条件，`STATUS_STAGE_CONFLICT` 缺口可核、不以 `route_state.stage`/`stage_source` 自证；质量摘要只取 `current_close.domains.stage_quality`；显示项表逐项结果；动作四字段（缺字段 unknown + owner，等待/未知不显示可执行，项表逐项结果缺失不显示完成）；规划路线审查/测试列标 `not_applicable` 并引 P1 规划项表；缺件带 source_refs/owner/恢复条件/下一步，红交付缺口保留原失败信号；不新增步骤、角色、机器门、完成回执或页面；无页路线不出现新页面；现有确认、步骤证据与验收义务保持；真实发布入口产出当次页面并实际打开、只撤生产发布调用时断言红；独立读者写出读回并接受。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-DISP-002/route-readback.md`、`wrong-stage-fixture.json`、`action-gap-fixture.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`、`consumer-run/publication-receipt.json`、`consumer-run/publication-open.md`；未产生时写 `incomplete`/`unavailable` + owner；无真实规划页时另落 `consumer-run/publication-pending.md`（owner=T007/T009）。
- **谁判**：未参与实现的 `p3-acceptance-verifier`。
- **什么条件停手**：任一收口步骤不读同一状态、各写一套三态、同阶段相等被当同源证明、动作四字段/等待/逐项结果缺失处理错、真实发布调用缺失（本次无规划页却写通过）、把路线留痕/exit 0 当完成、新增步骤/角色/门/页面或旧路线测试冲突时停该条；回 T002/路线 owner，保失败原件。
- **证明哪几条需求**：R-01.3、R-01.2、R-02.1、R-02.3、AC-DISP-002。
- **真走一步**：未参与写卡/实现的 `p3-stranger-reader` 只拿本卡与卡内指针，先指出首读 `workflows/make-decision/flows/planning/SKILL.md` 第 10/11 步、首个要改的路线收口句、首条命令 `npx --no-install vitest run tests/contract/route-display-surface.test.mjs` 与预期失败判据、停在哪一句；原答落 `.../AC-DISP-002/face-1/readback.md`。
- **回放钉 sha**：对 `workflows/make-decision/flows/planning/SKILL.md`、`normal/SKILL.md`、`small/SKILL.md` 与 `tests/contract/route-display-surface.test.mjs` 逐个 `shasum -a 256`，交付时复算同一批相等；不用 HEAD 代替；结果写 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/sha256.txt`。
- **下游角色**：同父兄弟 `p3-route-consumer`｜独立上下文、不写实现｜按规划、普通、小改动三条路线逐条读回同一状态与缺口，写 `.../AC-DISP-002/consumer-run/readback.md`。
- **判据时点**：T002 实现与独立验收改完后、Phase 收口前。
- **现场来源**：本阶段任务 2 的路线文本、合同测试与 CLI+handoff 读回。
- **consumer-run**：`p3-route-consumer` 对规划、普通、小改动三条路线各走一次原有收口步骤并用公开 CLI/交接读回同一三态、动作与缺口；规划路线实际执行原发布命令、记录 `planning-close-page-publication` 回执并打开当次页；隔离副本只撤生产发布调用时断言红；原件落 `.../AC-DISP-002/consumer-run/readback.md`、`.../AC-DISP-002/consumer-run/publication-receipt.json`、`.../AC-DISP-002/consumer-run/publication-open.md`；只跑一条不得通过；无真实规划页时记 pending、owner=T007/T009。

### 验收 3：AC-DISP-003 stage-handoff 读回同一状态、缺口 owner 与下一步但不成为质量门

- **怎么验**：`p3-acceptance-verifier` 跑本 Phase 任务 3 的 RED/GREEN 合同测试（命令见任务 3 的门禁命令）与既有 `tests/contract/p9-stage-reflection-handoff.test.mjs`；独立读者按 `stage-handoff` 步骤 2/3/4/7 用公开状态夹具生成/读回交接，只拿交接与公开状态打开缺口、影响、owner、恢复条件，并说清三句；用发布时快照正例、发布后状态变化样本、快照缺失/读不到样本、故意传错阶段（`STATUS_STAGE_CONFLICT`）样本、缺字段动作、等待动作与逐项结果缺失样本；再做独立接手人第一次使用读回：未参与写卡/实现的接手者只拿同版 T008 卡与卡内明示供件，按 T008 卡首项使用动作与附录 C 的公开状态命令从正常入口打开当次交接、核对同一任务身份与阶段、打开第一项后续依据，拿到可核下一步/缺口/owner；规划冷读以 T008 任务根既有冷读原件为准，读者须指出从哪开工、先跑什么、该看到什么、拿到什么原件、缺什么；隔离文稿副本移去首项使用动作、只留检查句时，独立读者必须判不足并指出失去的动作与卡内位置；确认 T010 规范/下轮读取不在本次判据内。
- **测试数据从哪来**：`tests/contract/handoff-display-surface.test.mjs`、`skills/stage-handoff/SKILL.md`、P1 形状的 `current_close`（含 `domains.stage_quality`）三态/缺口 fixture、P2 判词边界（不作数据源）、发布时快照正例、发布后状态变化与快照缺失样本、既有 `p9-stage-reflection-handoff.test.mjs`；T008 卡 L54–59、L123–124（附录 C 两次判定）的同版卡与卡内具名供件、规划冷读原件、移去首项使用动作只留检查句的隔离副本；T010 规范/下轮未交项记未覆盖。
- **怎样算通过**：按 `skills/stage-handoff/SKILL.md` 与具体证据件读回，交接在用既有任务身份与本次交接阶段显式 `--stage` 的公开状态中读到同任务同阶段三态、质量摘要、项表逐项结果、动作与缺口；动作四字段（缺字段 unknown + owner，等待/未知不显示可执行，逐项结果缺失不显示完成）；缺口带 P1 source_refs、影响、owner、恢复条件可打开，红交付缺口保留原失败信号；发布时投影快照最小集合写入既有区块或同批只读原件；步骤 7 以发布时快照为权威（不是当前 status），当前同任务同阶段状态变化标「发布后进展」，不判不一致、不覆盖旧交接；快照缺失/读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）；同任务同阶段只是必要条件，`STATUS_STAGE_CONFLICT` 判非同源；七个阶段值与非质量门/非许可证/非正式材料替身保持；不新增 facts 字段、写入器、schema、公共命令或门；缺件/任务或阶段上下文缺失/阶段不符/不可读写 `incomplete`/`unavailable` 与 owner；独立接手者只凭交接与当次状态写出三句并接受；独立接手人（未参与写卡/实现）照 T008 卡/附录 C 从正常入口完成第一次交接读回：规划冷读能指导第一次使用；实施照卡读回在合格输入上读到规划已交接、当前许可的一步与可复核原件，拿到可核下一步/缺口/owner；只撤同次接手读回原件的隔离样本显示该项未覆盖并按缺件给下一步；移去首项使用动作、只留检查句的副本被独立读者判不足；规划冷读原件未交时不写通过。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-DISP-003/handoff-readback.md`、`three-sentences.md`、`gap-open.md`、`snapshot-before.json`、`post-publication-change.json`、`snapshot-missing.json`、`verdict.md`、`face-1/readback.md`（独立照卡读回）、`consumer-run/readback.md`（正常入口首次使用、只撤读回原件的隔离样本与只留检查句负例判读）；规划冷读以 T008 任务根既有冷读原件为准（当前未交时写 `incomplete` + owner=T007/T009，lead 代管时 owner=lead，恢复条件=原件交回后按同版卡与附录 C 重判）；未产生时写 `incomplete`/`unavailable` + owner。
- **谁判**：未参与实现的 `p3-acceptance-verifier`。
- **什么条件停手**：交接不读同一状态、缺口无 owner、只在会话说已更新、用当前 status 覆盖快照或把发布后进展判为不一致、快照缺失不写缺口、动作四字段/等待/逐项缺失处理错、同阶段相等误判同源、交接被读成质量门/完成账、新增字段/命令/schema、首次使用读回只留检查句/移去首项使用动作仍判可照用、拿不到可核下一步/缺口/owner、规划冷读原件未交却写通过、或把 T010 下轮读取写成 T008 通过时停该条；回 T003/stage-handoff owner，保失败原件。
- **证明哪几条需求**：R-01.3、R-01.5、R-02.3、T008 卡第四组（L54–59）、AC-DISP-003。
- **真走一步**：未参与写卡/实现的 `p3-stranger-reader` 只拿本卡与卡内指针，先指出首读 `skills/stage-handoff/SKILL.md` 步骤 2/3/4/7、首个要改的交接读回句、首条命令 `npx --no-install vitest run tests/contract/handoff-display-surface.test.mjs` 与预期失败判据、停在哪一句；原答落 `.../AC-DISP-003/face-1/readback.md`。
- **回放钉 sha**：对 `skills/stage-handoff/SKILL.md` 与 `tests/contract/handoff-display-surface.test.mjs` 逐个 `shasum -a 256`，交付时复算同一批相等；不用 HEAD 代替；结果写 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/sha256.txt`。
- **下游角色**：同父兄弟 `p3-handoff-consumer`｜独立上下文、不写实现｜只拿交接与当次公开状态说三句并打开一条缺口，写 `.../AC-DISP-003/consumer-run/readback.md`。
- **判据时点**：T003 实现与独立验收改完后、Phase 收口前。
- **现场来源**：本阶段任务 3 的交接读回、三句消费与缺口打开原件。
- **consumer-run**：`p3-handoff-consumer` 按既有步骤 7 以发布时快照为基准读交接，打开缺口与 owner/恢复条件，并读发布后状态变化为「发布后进展」、快照缺失样本为 `HANDOFF_SNAPSHOT_MISSING` + owner=publisher；再按 T008 卡首项使用动作与附录 C 从正常入口完成第一次交接读回，拿到可核下一步/缺口/owner；在隔离副本移去首项使用动作、只留检查句时，由独立读者判不足并指出失去的动作与卡内位置；规划冷读原件按 T008 任务根既有件。原件落 `.../AC-DISP-003/consumer-run/readback.md`。

### 验收 4：AC-DISP-004 审查与测试分列显示，缺件不互相替代

- **怎么验**：`p3-acceptance-verifier` 以 P2 冻结判词边界为准，只从 P1 `current_close.route_state` 项 `L-02/L-03/C-01/C-02` 与 `current_close.domains.stage_quality` 构造正例与两个单缺样本（审查有/测试缺；测试通过/审查缺），分别走页面、路线读回与交接；再用规划路线（P1 规划项表 `P-01`–`P-08` 无分列项）、轻档/复杂项缺失、旧顶层 quality 有值但当前项缺、P1 已冻结 `domains.stage_quality` 字段（`status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`）等样本；显示面不直接读 `quality/reviews`/`quality/tests` 或 P2 记录；读者打开显示与文本原件，对照 P1/P2 冻结输入，确认审查与测试各列、缺件带 owner，不互代。
- **测试数据从哪来**：`tests/contract/{page,route,handoff}-display-surface.test.mjs`、P1 `current_close` 的受控分列样本与 `domains.stage_quality`、P2 判词边界（不作数据源）；任务根 `quality/evidence/build-code/P3/acceptance/AC-DISP-004/gap-review-missing-test.json`、`gap-test-pass-review-missing.json`、`planning-not-applicable.json` 的受控样本；真实 T007/T009 输入未交时记未覆盖。
- **怎样算通过**：页面、路线读回与交接都分列审查与测试/验收；当前分列以 P1 `route_state` 项 `L-02/L-03/C-01/C-02` 为准，质量摘要另读 `current_close.domains.stage_quality`（P1 冻结字段清单 `status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`），不读清单外字段补列；规划路线审查/测试列标 `not_applicable` 并引 P1 规划项表；轻档/复杂应有项缺失/不可读显示 `unavailable`/`incomplete`/`unknown` + owner，不冒不适用；旧 `quality`/`terminal_assessment` 只标历史/兼容，不填当前缺项、不覆盖当前缺口；审查空 findings、provider 成功或测试绿不生成另一类通过；缺一类显示 `unavailable`/`incomplete`/`unknown` + owner/恢复条件，不用另一类替代；当前缺件 + 旧终末通过的矛盾样本仍显示当前缺口与历史标注，不显示当前通过；`DISPLAY_INPUT_CONFLICT` 只作显示缺口码，不复用验收词 `inconsistent`；旧审查/测试原件与旧字段仍可读。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-DISP-004/split-readback.md`、`gap-review-missing-test.json`、`gap-test-pass-review-missing.json`、`planning-not-applicable.json`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生时写 `incomplete`/`unavailable` + owner。
- **谁判**：未参与实现的 `p3-acceptance-verifier`。
- **什么条件停手**：合并成一个通过标签、审查结论当测试通过、测试绿当审查通过、缺一件仍显示完成、规划路线伪造成缺口/从别处补数据、把轻档/复杂缺失写成 not_applicable、读 `domains.stage_quality` 冻结字段清单（`status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`）之外的字段、复用验收词 `inconsistent`、为显示改审查/测试记录时停该条；回 T001/T002/T003 与 P1/P2 owner，保失败原件。
- **证明哪几条需求**：R-01.2、R-01.3、R-02.1、AC-DISP-004。
- **真走一步**：未参与写卡/实现的 `p3-stranger-reader` 只拿本卡与 P1/P2 指针，先指出审查（`L-03/C-02`）与测试（`L-02/C-01`）各来自哪个字段、质量摘要来自 `domains.stage_quality`、规划路线 `not_applicable` 的理由与表锚、旧字段只标历史的边界、首个要跑的合同测试与预期失败判据、缺件如何显示、停在哪一句；原答落 `.../AC-DISP-004/face-1/readback.md`。
- **回放钉 sha**：对 `skills/answer-as-page/scripts/build-page-data.mjs`、`skills/answer-as-page/templates/overview-template.html`、`workflows/make-decision/flows/planning/SKILL.md`、`normal/SKILL.md`、`small/SKILL.md`、`skills/stage-handoff/SKILL.md` 与三个合同测试文件逐个 `shasum -a 256`，交付时复算同一批相等；不用 HEAD 代替；结果写 `quality/evidence/build-code/P3/acceptance/AC-DISP-004/sha256.txt`。
- **下游角色**：同父兄弟 `p3-review-test-consumer`｜独立上下文、不写实现｜逐面读回页面、路线、交接的分列显示与两个单缺/矛盾样本，写 `.../AC-DISP-004/consumer-run/readback.md`。
- **判据时点**：T001–T003 实现与独立验收改完后、Phase 收口前。
- **现场来源**：本阶段任务 1–3 的审查/测试分列显示与单缺样本读回。
- **consumer-run**：`p3-review-test-consumer` 对页面、路线读回、交接三个显示面逐一用 P1 `current_close` 原件与 P2 判词边界复核分列与矛盾样本、规划路线 `not_applicable`，原件落 `.../AC-DISP-004/consumer-run/readback.md`；只复核页面和交接不得通过。

### 验收 5：AC-DISP-005 旧页面/旧读法保留且不新增数据源或控制面

- **怎么验**：`p3-acceptance-verifier` 跑新测试与既有页面/路线/交接回归，核对 `git diff --name-only` 只含本包写集；打开无 stage 上下文的旧页、旧终末页、有 stage 但缺 `current_close` 的当前页与无页轻档，用公开入口读回；在有当前状态的旧终末页同时检查旧标签、历史标记与旧字段名；核对 help/命令集与文件清单，确认未新增页面/数据源/命令/schema/CI/第二账；T009/T010 未交项按未覆盖记录。
- **测试数据从哪来**：`tests/contract/{page,route,handoff}-display-surface.test.mjs`、`tests/contract/cockpit-autogen.test.mjs`、`cockpit-event.test.mjs`、`answer-as-page-skill.test.mjs`、`make-decision-flows.test.mjs`、`p9-stage-reflection-handoff.test.mjs`、本 Phase 写集与 `git diff --name-only`；任务根 `quality/evidence/build-code/P3/readiness.md`。
- **怎样算通过**：无 stage 上下文的旧页面/旧终末 `stageStatus` 保持，旧字段/旧标签/旧测试通过；有当前状态时旧顶层 quality/terminal 与旧标签保留原值并按旧名可读，页面同时看到旧标签与只读历史/兼容标记，标记不写回源记录、不是后端 schema 字段；有 stage 但缺当前状态的页面可打开、当前状态不冒完成、旧投影只标历史并给 owner；无页路线没有新页面；未新增数据源、公共命令、持久 schema、CI、角色、门或第二进度账；缺口/影响/source_refs/owner/恢复条件可打开；T009/T010 未交项按 `unavailable`/`incomplete` 记 owner，不计本包通过。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-DISP-005/legacy-readback.md`、`history-marker-readback.md`、`diff-files.txt`、`verdict.md`、`face-1/readback.md`、`consumer-run/readback.md`；未产生时写 `incomplete`/`unavailable` + owner。
- **谁判**：未参与实现的 `p3-acceptance-verifier`。
- **什么条件停手**：旧字段改名/删除/重定义、旧标签原值被改/删或历史标记不可见、历史标记写回源记录或做成 schema 字段、旧页打不开、新增页面/数据源/命令/schema/CI/第二账、旧测试被删或放宽、或把 T009/T010 未交项写成通过时停该条；回原 writer/lead，保失败原件。
- **证明哪几条需求**：R-02.1、R-02.3、R-02.5、AC-DISP-005。
- **真走一步**：未参与写卡/实现的 `p3-stranger-reader` 只拿本卡与卡内指针，先指出首个旧页面/旧字段与首个兼容断言、旧标签+历史标记检查、首条回归命令与预期结果、停在哪一句；原答落 `.../AC-DISP-005/face-1/readback.md`。
- **回放钉 sha**：对 `skills/answer-as-page/scripts/build-page-data.mjs`、`skills/answer-as-page/templates/overview-template.html`、`skills/answer-as-page/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`、`normal/SKILL.md`、`small/SKILL.md`、`skills/stage-handoff/SKILL.md`、三个新合同测试与回放原件逐个 `shasum -a 256`，交付时复算同一批相等；不用 HEAD 代替；结果写 `quality/evidence/build-code/P3/acceptance/AC-DISP-005/sha256.txt`。
- **下游角色**：同父兄弟 `p3-legacy-consumer`｜独立上下文、不写实现｜读旧页/旧终末/无页轻档并写 `.../AC-DISP-005/consumer-run/readback.md`；`p3-no-new-surface-reader` 只读 diff/命令清单核对无新页面/控制面。
- **判据时点**：T001–T003 实现与独立验收改完后、Phase 收口前。
- **现场来源**：本阶段任务 1–3 的旧页面回归、diff 清单与公开入口读回。
- **consumer-run**：`p3-legacy-consumer` 打开旧页面与旧终末页读回旧字段、旧标签与历史标记，`p3-no-new-surface-reader` 读 diff/help 核对无新页面/数据源/命令，原件落 `.../AC-DISP-005/consumer-run/readback.md`。

## 怎么验证？

本 Phase 用页面数据/模板合同测试、路线与交接文本读回、既有页面/路线/交接回归验证；不新增机器门。行为面通过由独立验收读面产生，不由审查签。

开工前四要素：验证层为合同测试、页面渲染/读回与文本读回；命令见下；预期退出码 RED nonzero、GREEN 0；失败条件为页面不消费 `current_close`、旧页/旧字段坏、路线/交接不读同一状态、审查/测试合并、新增页面/数据源/命令/schema/CI/门。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 页面同一状态 | T001 | RED | `npx --no-install vitest run tests/contract/page-display-surface.test.mjs` 与 nonzero | ORACLE-DISP-PAGE（经 `buildPageData`）与 `quality/evidence/build-code/P3/evidence/T001/red.txt` |
| 页面同一状态 | T001 | GREEN | 同上与 0 | ORACLE-DISP-PAGE 与 `quality/evidence/build-code/P3/acceptance/AC-DISP-001/verdict.md`（含 `page-readback.md`） |
| 三条路线读回 | T002 | RED | `npx --no-install vitest run tests/contract/route-display-surface.test.mjs` 与 nonzero | ORACLE-DISP-ROUTE 与 `quality/evidence/build-code/P3/evidence/T002/red.txt` |
| 三条路线读回 | T002 | GREEN | 同上与 0 | ORACLE-DISP-ROUTE 与 `quality/evidence/build-code/P3/acceptance/AC-DISP-002/verdict.md`（含 `route-readback.md`） |
| 交接读回 | T003 | RED | `npx --no-install vitest run tests/contract/handoff-display-surface.test.mjs` 与 nonzero | ORACLE-DISP-HANDOFF 与 `quality/evidence/build-code/P3/evidence/T003/red.txt` |
| 交接读回 | T003 | GREEN | 同上与 0 | ORACLE-DISP-HANDOFF 与 `quality/evidence/build-code/P3/acceptance/AC-DISP-003/verdict.md`（含 `handoff-readback.md`） |
| 旧页面/旧路线/旧交接回归 | T001–T003 | GREEN | `npx --no-install vitest run tests/contract/cockpit-autogen.test.mjs tests/contract/cockpit-event.test.mjs tests/contract/answer-as-page-skill.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs` 与 0 | 旧字段/旧投影/旧文字保持；`quality/evidence/build-code/P3/acceptance/AC-DISP-005/legacy-readback.md` |

覆盖上限：只证本地页面/路线/交接显示与读回、旧读法、审查/测试分列与无新控制面；不证真实整链、真实并发（T009）、规范落点/下轮读取（T010）、规划真实走查（T007 缺件）、P1/P2 的内部聚合或真实 provider 可用性。
显式不覆盖：T009 真实整链/并发与 T010 下轮/规范落点在原件未交时记 `incomplete`/`unavailable` 与 owner，不写通过；T007 真实规划级供件/真实规划页发布回件未交时 AC-DISP-001/002 的真实发布验收记 pending、owner=T007/T009，不写通过；P1/P2 接口代码未交时本 Phase 不开工。

失败了怎么办：页面仍只读终末或旧页坏，回 T001；路线仍不读同一状态或新增门/页面，回 T002；交接不读状态或变成质量门，回 T003；审查/测试合并，回对应显示任务并对照 P1/P2 冻结输入；旧字段/旧测试坏，停对应改动并回原 owner；P1/P2 接口不符，停并回 P1/P2 作者/lead；保失败原件，不删旧断言/不改旧标签/不新增控制面求绿。

- **风险**：页面新读取改变旧页行为；P1/P2 接口/代码未交付；同阶段相等被误当同源；旧标签/历史标记不可见；发布后进展被误判为不一致；路线/交接文字被读成新门；审查/测试被合并。影响：旧页/旧读方失效，或用户仍看不到真实状态与缺口。缓解：保留旧回退与旧字段、只在 `current_close` 存在时新增块、合同测试固定阶段冲突/单缺/快照/历史标记负例、实施前重读 P1/P2 当前字节。
- **回滚**：原 writer 只撤本包写集内受影响的 hunk；保留其他包、旧页面、旧输入与失败原件；最小可撤单元是 T001 页面映射/模板、T002 路线文字、T003 交接文字；无可复位持久数据，不适用数据补偿；预演结论：未真退，回滚走查按本卡写集与旧测试原件核对（不是已演练）。
- **持久状态恢复五问**：本 Phase 不写/删/迁移持久任务数据，只改显示代码/模板与流程文字；不适用持久状态恢复五问。
- **补救与交接**：未满足项由原任务 writer 修；承接人 `P3 开发写主`（build-code 派发的执行子代理名）；截止在本 Phase 交付审查前；下一消费者 T009/T010 与页面/路线/交接读者。
- **触发条件**：P1/P2 接口未交付或形状不符、页面/旧页回归失败、路线/交接新增门或字段、审查/测试合并、出现新增页面/数据源/命令/schema/CI。
- **预演失败**：
  1. T001 实施者在映射时发现 P1 代码没有 `current_close`；此时停页面读回，不造第二状态；记 `unavailable` + owner=P1，保旧页回退。
  2. T002 实施者在路线文字中写入新的 `--stage` 步骤/门；此时合同测试红，停并改回既有步骤内读回，不新增步骤。
  3. T003 实施者被要求把规范落点写进交接；此时停该要求，只交可打开缺口与 owner，规范/下轮读取归 T010，原失败/缺口原件保留。

## 下一消费者拿什么继续？

- **下游**：T009 拿本 Phase 的页面/路线/交接显示映射、旧读法回归与 P1/P2 冻结接口的正反样例，做真实整链/故障/并发复验；T010 从同一页面/交接读取可打开的缺口、影响、owner 与恢复条件，另判规范落点与下一轮实际开工动作。页面/路线/交接读者按同一状态与缺口继续。T009/T010 的未交项不计本包通过。
- **共享失败信号**：T008/T009 共用 P1 status/closeout 与 T008/T009 验收原件的红交付失败信号；本 Phase 只显示同一 `current_close` 与缺口，不新造失败信号，T009 从既有原件读取。
- **T010 边界**：本 Phase 只交可打开缺口/影响/owner/恢复条件，不写规范、不做 stage-reflection、不执行下一轮开工读取；这些是 T010 的后续动作。
- **残余/未闭环**：P1/P2 实现尚未在当前代码；T009 整链/并发、T010 规范/下轮、T007/T002 上游缺件、真实规划页发布回件未交、P1 `domains.stage_quality` 冻结字段清单（`status`/`review_origin`/`review_result_ref`/`terminal_assessment_ref`/`terminal_assessment`/`gaps`）已定、尚待 P1 实现；owner 与恢复条件见本卡未决事实与验收。
- 没有可交接已核实事实时写 `N/A — 理由`；本 Phase 有上述交接件。

### 消费者与上下游

- **页面读者（`p3-page-reader`）**：已有页面刷新或收口后读回时；见 T001 使用场景、验收 1。
- **三条路线收口者（`p3-route-reader`）**：规划第 10/11 步、普通第 9 步、小改动第 6/7 步收口读回时；见 T002 使用场景、验收 2。
- **交接发布者**：发布交接时写入发布时投影快照；见 T003、验收 3。
- **T009**：本地结果汇出后做真实整链/故障/并发复验；**T010**：下一轮开工经正常 handoff 读取缺口。均不计本包通过。

## 交付面（Phase 完成前必须齐）

| 项 | 本 Phase 交什么 | 证据/命令 | owner | 谁判 | 怎么判 |
| --- | --- | --- | --- | --- | --- |
| 文档与图同批 | 本 Phase 改到的 `answer-as-page`、三条 make-decision 路线与 `stage-handoff` 文档/模板；不涉及 AGENTS 核心表、GLOSSARY、模块索引或代码图 | 本 Phase 提交路径与 diff | 模块/技能 owner | 同源审查者 | 文档与代码同批；无文档/图缺口即 pass |
| final-report 事实 | 本 Phase 的页面显示、路线/交接读回行为与旧回退；不代 P1 status 或 T009 终末判行为通过 | `quality/evidence/build-code/final-report.md` 或本任务交付记录 | Phase 写主 | 同源审查者（既有 `delivery_surface` 槽） | 只核四类事实与 diff 一致、是否写旧值；不替 P1/T009 判行为通过 |
| stage 事实在位 | 本 Phase 所属 stage 行与声明步骤 step evidence 已在位 | `facts.jsonl` / step evidence 回执 | 阶段写主 | 同源审查者（既有 `delivery_surface` 槽） | 只核在位；缺则 needs_revision，回写主补；不判业务 |
| 归档范围精确 | 本 Phase 涉及的源路径、分支、工作树与临时目录精确可读 | close plan 前置原件 | 派发者/lead | 同源审查者 | 范围精确可读；本 Phase 不做归档 |

以上四项只沿用既有 `delivery_surface` 的文档/事实在位判词，不是行为验收。provider 只交 findings；同源审查者只读不补；行为与测试通过由测试/验收读面和 P1 status/closeout 判断。

## 派发预算

- **各次派发做什么**：写卡阶段由 spec-maker 一次写完本 Phase 与本包规格增量；审查同批派同源独立子代理与异源 third-review 文档面；实施阶段由 build-code 按 Phase 三角色派 dev/review/test 各一次，Phase 内三任务、同一审查周期。
- **七步流程**：实施按 `workflows/build-code/SKILL.md#phase-三角色与七步顺序` 的七步顺序；P3 不新增步骤、角色或轮次；Phase 代码审一次，终末 `single_round` 保留。
- **哪一段与谁并行**：T001、T002、T003 写集与测试文件互不重叠，可并行；P3 整体依赖 P1、P2 已实现并冻结接口；与 P1/P2 不共享写集；P3 是 P1/P2 之后的显示面。
- **验收判者**：`p3-acceptance-verifier` 与 `p3-page-reviewer` 是现有独立测试/验收与页面审查子代理的记法，不新增角色或第四次派发；判词计入对应验收回件。
- **超过预算写理由**：本卡不预设超预算；需要多派时写原因、代价与批准人。
- **审查轮次**：一个 Phase 一次代码审周期；普通修复不重派；阻塞 finding 按内核 R1 一次定向复验；不因空 findings 追加轮次。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md#回读契约` 单列。

## 本 Phase 自带判据小结

- **自己验了什么**：P3 提交 `6e2d889b`（12 路径，父 `7469de95`）的最终字节上，独立验收 `quality/evidence/build-code/P3/acceptance/index.json` 实跑主套件 `91/91`（3 个新显示合同测试 + `make-decision-flows` + `answer-as-page-skill` + `cockpit-event` 等旧回归）、`node --test p9-stage-reflection-handoff.test.mjs` 5/5、`cockpit-autogen`（不提交临时 config）119/119；独立 `p3-acceptance-verifier` 产出五份 `AC-DISP-001..005` verdict、`face-1`、`consumer-run` 与统一 `acceptance/index.json`；页面第五轮 `p3-page-reviewer`（20 页对象 ×2 视口 40 次打开，console/滚动/键盘/焦点/可访问名/390 主操作/200% 等效视口通过，F-01/F-02/F-04 关闭、overall incomplete）；同源 Standards 最终 `open findings: []`（F-1..F-5 关闭，残余 minor 为既有行文长行）、Spec `SP3-SPEC-01..05` 全部处置；官方 OCR `quality/reviews/2026-12-15-022-build-code-phase-p3.json`（kimi/flash、codex/medium 均 completed/parse_outcome ok，10 findings 逐条在 `quality/reviews/2026-12-15-p3-findings-disposition.md` 四态处置）；合并主结果卡 `quality/reviews/2026-12-15-p3-build-code-phase-review.md` 的 `delivery_surface`：1 pass / 2 N/A（终末统一写）/ 3 pass / 4 pass。
- **没验什么 / 未验项**（类别、条件、owner）：真实规划页发布/实际打开与 `planning-close-page-publication` 回执（上游/资源，owner=T007/T009）；规划冷读原件与真实交接发布/发布时快照/发布后变化（上游/资源，owner=T007/T009）；T009 真实整链/故障/并发（下游，owner=T009）；T010 规范落点与下轮读取（下游，owner=T010，不属本包）；页面审查 F-03 既有 `tag-unk` 对比度 4.22:1（基线样式，owner=既有样式/answer-as-page owner；lead 裁定为本 Phase 不修 CSS 的具名接受缺口，退出条件=样式 owner 修 token 或书面接受）；屏幕阅读器一次 unavailable（owner=页面审查环境/宿主）；原生真机 200% 与非 Chrome 未做；OCR 未在最终字节重发（findings 由后续合同测试/同源复核/独立验收复测覆盖，不冒重审）；P2 AC-RTB-001 等既有 incomplete 不补签。以上按 5 个 AC 的独立判词均为 `incomplete`（本地判据 pass），不写成通过。
- **审查与处置**：可改 finding（Standards F-1..F-5、Spec SP3-SPEC-01..05、OCR 10 条、页面 F-01/F-02/F-04、消费者低 finding）已修复并由最终字节测试/同源复核/独立验收读回覆盖；无未处置可改 finding；原两轴/OCR/页面历史（v1–v4）/失败原件（含原 p3-dev 运行中 OCR 106/016/017 与原接手误报记录）保留，不重开整轮、不追签。
- **规范同步**：norm-sync 已执行，delta `quality/evidence/norm-deltas/2026-12-15-002-2026-12-15-p3-page-route-handoff.json`，`quality/evidence/build-code/P3/norm-sync.md` 记写集内读回；P3 改到的 answer-as-page / 三条路线 / stage-handoff 文档与代码同批提交，无 AGENTS/GLOSSARY/模块索引/目录/图变更。
- **规则锚**：`quality/evidence/build-code/P3/version-anchors.md`；材料变更影响：本小结只记 P3 收口判据与缺口，不改 spec/AC/写集；当前绑定见 decision-log「规格合并与 Phase 合同（当前唯一绑定）」。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`
- **写入集**：`skills/answer-as-page/scripts/build-page-data.mjs`；`skills/answer-as-page/templates/overview-template.html`；`skills/answer-as-page/SKILL.md`；`workflows/make-decision/flows/planning/SKILL.md`；`workflows/make-decision/flows/normal/SKILL.md`；`workflows/make-decision/flows/small/SKILL.md`；`skills/stage-handoff/SKILL.md`；`tests/contract/page-display-surface.test.mjs`；`tests/contract/route-display-surface.test.mjs`；`tests/contract/handoff-display-surface.test.mjs`；`tests/contract/answer-as-page-skill.test.mjs`；`tests/contract/cockpit-autogen.test.mjs`
- **依赖**：P1、P2
- **消费者**：页面/路线/handoff 读者、用户、T009/T010
- **gate_cmd**：`npx --no-install vitest run tests/contract/page-display-surface.test.mjs tests/contract/route-display-surface.test.mjs tests/contract/handoff-display-surface.test.mjs`
- **oracle**：ORACLE-DISP-PAGE（至少一个断言经现有 `buildPageData`，纯 `routeStatusView` 只作补充，删除 `buildPageData` 的状态消费/映射调用时同一断言必须红）；ORACLE-DISP-ROUTE；ORACLE-DISP-HANDOFF；断言位置=人读协议＋p3-acceptance-verifier（新建测试与目标断言在实现批同批写出；未写出时按未填记）
- **evidence_path**：planned: `quality/evidence/build-code/P3/acceptance/index.json`
- **STOP**：P1/P2 接口未交付或形状不符、旧页/旧字段/旧测试被改坏、同阶段相等被当同源证明、旧标签/历史标记不可见、发布后进展被误判为不一致、快照缺失不写缺口、任一路线/交接不读同一状态、审查与测试合并、出现新增页面/数据源/公共命令/schema/CI/第二账或把 T009/T010 未交项写成通过时停对应任务；回原 owner；保失败原件；不删旧断言/不改旧标签/不降低判据求绿。
- **覆盖 AC**：AC-DISP-001、AC-DISP-002、AC-DISP-003、AC-DISP-004、AC-DISP-005
- **Done**：2026-12-15 交付（带具名缺口）：P3 提交 `6e2d889b`（12 路径，父 `7469de95`）；独立验收 `quality/evidence/build-code/P3/acceptance/index.json`：AC-DISP-001..005 全部 `incomplete`（本地页面/路线/交接映射、合同、旧读法与分列判据通过；真实规划页发布/打开、规划冷读与真实交接快照 pending owner=T007/T009；T009/T010 不在本包；页面审查 F-03 既有 `tag-unk` 对比度 4.22:1 为 needs_human/lead 接受缺口，owner=既有样式/answer-as-page owner）；主套件 91/91、p9 5/5、cockpit-autogen 119/119；同源 Standards 最终 open findings=[]、Spec SP3-SPEC-01..05 处置；OCR 022（10 findings）逐条处置；页面第五轮 F-01/F-02/F-04 关闭、overall incomplete；主结果卡 `quality/reviews/2026-12-15-p3-build-code-phase-review.md` 的 `delivery_surface` 1 pass / 2 N/A / 3 pass / 4 pass；不签 AC、不写通过；步骤证据 8 条、norm-sync 已做；详见下「本 Phase 自带判据小结」。

## 补充材料

推导、原始输出与被否方案只供核对；正文按具名原件路径与节锚点回读。本 Phase 不新增字段、schema、页面、数据源或第二套记录。
