# Phase P1 — 完成与收口读面按路线重算

本文件写给本 Phase 的实施者、独立审查者与下游消费者；读完要能找到本 Phase
的改动、依据、可重放判据与例外风险。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 本文件只说明自己的例外。
> 例外一：文件末「机器字段」块的标题与块内标签按原词逐字读取。
> 例外二：验收标准只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 本文件是 P1 的独立 Phase；共享 `spec.md` 与 `phases/index.md` 已由主会话合并。

## 为什么现在做，依据是什么？

收口人从公开 status 看不到逐项完成、缺口和下一步；规划、轻档没有落到
既有 reader 的项表；复杂路线的物理结果和动作也没有进入同一读面。
本 Phase 把既有项表、读者和纯投影接到 status，给一条可复算、只读的完成读面；
它不新增完成账、不新造完成判法，也不改审查/测试/页面的职责边界。

- **结果**：公开 status 的 `current_close` 给出规划、轻档、复杂各自适用的
  项表逐项结果、缺口、`route_state` 与具名动作；`current_close.domains`
  仍由 `deriveCurrentCloseProjection` 产出；旧字段与旧读法不变。
- **非目标**：不新增完成账、公共命令、持久 schema、CI 门或第二控制面；
  不改审查/测试边界（P2）；不改页面、路线与交接显示（P3）。
- **与其它 Phase 的区别**：P2 管审查与测试各走各的判词；P3 管页面、三条路线
  与交接读回；P1 只交数据读面与物理投影接线。
- **依据**：`R-01.1`、`R-01.3`、`R-02.1`、`R-02.3`、`R-02.4`、`R-02.5`；
  `CARD-T008` L13、L33–38、L47–52、L70、L84、L87、L113–122、L134、L142–150；
  `decision-log.md#L107-L111`；拆包展示 sha256 `c3838e74…`。
- **决定输入**：`quality/evidence/build-code/P1/review/lead-decisions.md` 第 1–9 条；
  同源 `review/same-source-review.md`；异源 `review/hetero-summary.md`；
  逐条处置 `review/disposition.md`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包1-1 | 完成/通过要有真实运行证据；部分完成不算完成；设计写怎么用，不预留不完成出口。 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L104-L107` | 这条要我把“完成/通过”从文件齐、测试绿、口头说完成，拉回到真实运行过并且对得上人、时、输入、输出。做不到部分就承认未覆盖，不能用补录或设计缺省出口把它改成通过，这样用户和下游才能相信完成声明。 | `status-reader`｜每次交付前或接手前读当前 status 时｜`quality/evidence/recon/t008-code-recon.md`｜`current_close` 给出逐项结果、缺口与动作｜不改事实、不签验收 | T004 的公开 status 读回 |
| 包1-2 | 用户看到的进度、完成状态和下一步动作要和真实材料一致；不把没跑过的写成完成。 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md#L102-L107` | 这条要我让用户从公开状态和进度页看到的东西，和任务原件里的真实情况一致：做到哪、缺什么、现在能做哪一步。用户不该靠猜，也不该看到没有材料支撑的完成或不该出现的动作。 | `status-reader`｜用户决定下一步前｜`specs/clean-architecture-closeout-evidence-20261215/decision-log.md`｜status 状态与原件吻合，动作可执行或具名等待｜不新增页面、不新增强制点 | T004 的 status 输出与独立读回 |
| 包1-3 | 需求 4/8/19：假完成被拒、无运行证据的审查不过、状态与文件不一致被指出；完成/部分完成/阻塞三态各给预期下一步，用户实际看到且不能出现不该有的动作；只更新文件/退出码不算。 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L297` | 缺件、未覆盖、越权动作都要在同一读面暴露；三态各有下一步，不把只改文件或退出码当完成。 | `p1-acceptance-verifier`｜T004 交回后核三态｜`tests/contract/status-derivation.test.mjs`｜同一入口给三态与具名动作｜不代签验收 | T004 的三态动作与负例回放 |
| 包1-4 | 包 8 读包 2 的合同、包 7 的规划强制点输出；包 9 读包 8 的完成/审查口径，包 10 读包 8 判法与联合复判。 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L313-L314`；同文件 `#L539` | 上游缺件要写 owner 与恢复条件；T009/T010 读同一判法；本包不替上游代签。 | `t009-reader`｜接 P1 结果时｜`tools/cli/stage-runtime.mjs` 的 status｜读到同一 `current_close` 与缺口｜不补写 T002/T007 原件 | T004 的路线分档与缺件读回 |
| 包1-5 | 分存运行与并发背景：延后；现有运行原件仍须带同一时窗、同一资源域的可回查并发背景，取不到则留未覆盖；包 8 与运行负责人在第一次实际并发验收前复核是否需要单独保存。 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L369` | 当前证据要带同一时窗、同一资源域的并发依据；取不到就未覆盖；是否单独保存待第一次真实并发验收前再核，不新增制度。 | `run-owner`｜第一次真实并发验收前｜`quality/evidence/…/acceptance/`｜读回缺并发依据的项显示未覆盖｜不新增第二份留证制度 | T003/T004 的证据维度与未覆盖项 |
| 包1-6 | 六条检验中红交付由包 10 验证，包 8、9 使用同一可见失败信号；PRD L81 包 8 先交状态和证据判法，包 9 交整链与故障原件后由独立验收者复验包 8 状态和下一步。 | `specs/archive/clean-architecture-quality-plan-20261208/decision-log.md#L637`；`prd.md#L81` | 共享红交付失败信号与二次复验接口；T008 先交本地判法，不声称整链通过。 | `t009-reader`｜收到 P1 本地结果后｜`quality/evidence/build-code/P1/`｜拿到可复验的状态与证据｜不把组件绿当整链绿 | T004 的 status 输出与 T009 复验接口 |
| 包1-7 | 审查与测试各走各的判词，行为通过只由测试/验收产生。 | `quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md#L24`（v3 需求 2） | 不承接：审查/测试边界归 P2；本 Phase 只保 status 既有分列，不把审查结论当完成。 | `status-reader`｜读复杂终末状态时｜`tests/contract/status-derivation.test.mjs`｜审查与验收仍分列｜不改审查/测试输入 | 不承接：归 P2；本 Phase 在 T004 只保留既有的分列字段 |

## 设计必须逐条有源（唯一判据）

**一、每条设计必须有源**：本 Phase 的每个新字段、读法、测试都指到
`R-…`、`CARD-T008` 或 `decision-log.md#…`；指不到的记无源增量并删除。

**二、删除测试**：删掉 `current_close`，`R-01.1` 与 `R-01.3` 的用户
看不到逐项结果、缺口与动作；删掉动作结构，`R-02.1` 的三态下一步失去
执行主体、对象、来源与恢复条件；删掉行合并，当前行仍有两套规则。
答不出的不保留。

**三、派发前内部调研**：

- 已有什么：`terminalAssessmentQuality`、`thinQuality`、
  `readDeliveryClaims`、`readCloseoutConsumers`、`deriveCurrentCloseProjection`、
  `derivePhysicalDeliveryStatus`、`inspectDeliveryCloseState`、
  `currentBuildCodeStageRow`、`judgePlanningSteps`、`check-stage-steps` 步骤报告、
  `declaredLevel`、`readTaskTypeFromDecisionLog`、`human-confirmations` /
  `git-authorizations` 既有原件与 `acceptedConfirmation` / `authorizationForPlan`。
- 缺什么：status 不消费这些读面；物理动作被丢弃；当前行重复；
  规划/轻档没有落到既有 reader 的项表；`route_state` 无生产者；动作授权
  没有读既有原件。项表、字段、ref、结果条件以包 1 规格
  「三条路线的项表」为准，本 Phase 不另写判法。
- 为什么不能复用：读面本身可复用，所以不新造 reader 或完成判法；
  只新增路线分类纯函数、路线项读适配器与 status 接线。新建完成服务会形成
  第二账本，见 `CARD-T008` L22、L104。

**四、明令禁止的形态**：不新增完成服务、完成账、持久 schema、
公共命令、环境开关或第二套判据。读面只派生，不写回。

**五、本 Phase 的无源增量自查**：

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `current_close` 字段 | `R-01.1`、`R-01.3`、`R-02.1` | 删掉后用户看不到逐项结果与动作 | 保留 |
| `route_state` 与路线项 | `R-01.1`、`R-01.3`、`R-02.1` | 删掉后规划/轻档无既有项表可读 | 保留 |
| 缺口与动作结构 | `R-02.1`、`R-01.3` | 删掉后下一步无主、无来源、无恢复条件 | 保留 |
| `classifyRoute` 与 `readRouteCompletion` | `R-01.1`、`R-01.3` | 删掉后 status 只能靠文件存在猜测或默认轻档 | 保留 |
| 物理动作、投影输入与动作状态 | `R-01.1`、`R-02.1`、`R-02.3` | 删掉后物理下一步仍不可见，授权与动作不匹配 | 保留 |
| 当前行合并 | `decision-log.md#L108` | 删掉后同一规则仍有两份实现 | 保留 |
| 状态与投影测试 | `R-01.1`、`R-01.3`、`R-02.1` | 删掉后回归无法证伪 | 保留 |

**宪章逐条**：F5（gate 谨慎添加）— 本 Phase 不加门；F8（简单优先）—
复用现有 reader；F10（自动化按真实收益）— 不新增自动化命令；
F11（控制面受限）— 不新增控制面。四项均按当前范围判。

## 这一 Phase 交出什么？

- **本 Phase 结果**：公开 status 的 `current_close` 让规划、轻档、复杂各自
  按三项表给出既有 reader 的逐项结果、缺口、`route_state` 和具名动作；
  物理投影接真实消费者；当前 build-code 行只剩一份规则；
  旧字段、旧记录、旧读法不变。
  对应原问题/FR：`FR-STATUS-001`–`FR-STATUS-008`。
- **非目标**：不新增完成账、公共命令、持久 schema、CI 或第二控制面；
  不改审查/测试边界、页面、路线与交接；不重写旧原件。
  绕行＝留 `work_status`、`quality_status`、`quality` 给现有 status 消费者，
  用 `current_close` 承接新读；删除条件＝全部旧消费者迁接且独立正反回放
  证明新旧等效；决定人＝lead；结束条件＝后续任务独立验收通过后按原 owner 删除。
- **改动前**：status 只给材料就绪、质量词和 facts；物理投影无生产消费者；
  当前行有两份实现。
- **改动后**：status 增加只读 `current_close`（`domains` 仍由
  `deriveCurrentCloseProjection` 产出，顶层多 `route_state`）；复杂路线保留
  终末原件；物理失败步骤、动作与缺失输入缺口可读；动作状态由既有授权/
  确认原件决定；当前行一份规则。
- **与相邻 Phase 的边界**：上游 P2 的审查/测试判词与 P3 的显示不在本
  Phase 写集；本 Phase 交稳定数据面供它们消费。
- **主要风险**：status 增加只读物理/规划读面后变慢或抛错；
  路线分类或项表不符导致把复杂任务当轻档，或把缺件当完成；
  替代走法是只接复杂路线，留下规划/轻档未覆盖，但这不满足 `AC-STATUS-001`；
  不选替代的代价是 status 必须处理更多缺件与失败路径。
  另一条被否走法是新建完成服务，代价是第二账本与双写；
  不选代价是 status 读面仍需逐个接现有 reader。并发载体未确认时执行类项
  保持 unknown/uncovered，不伪造正例；并发正例归 T009。
- **下一步**：T009/T010 与 P3 以同一 `current_close` 读取状态、缺口与动作；
  共享 spec 与 index 已合并，按合并稿派实施。
- **动手前必读**：本 Phase、包 1 规格增量、T008 卡附录 A–D、侦察报告
  §1.1–1.5、§3、§4、§5、§7。
- **未决事实**：T002 合同与 T007 真实规划级供件缺；并发背景载体待确认；
  路线子档与复杂进入前判法已由 2026-12-15 lead 决定 3 关闭；
  T009 后复验在下游。见包 1 规格增量「未决」。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --verify HEAD` | 0 | `quality/evidence/build-code/P1/readiness.txt` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/evidence/build-code/P1/readiness.txt` | 机器 | 计划负责人 |
| `git rev-parse --show-toplevel` | 0 | `quality/evidence/build-code/P1/readiness.txt` | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/stage-runtime.mjs` | 0 | `quality/evidence/build-code/P1/readiness.txt` | 机器 | 计划负责人 |
| 核对 T002 合同与 T007 真实规划级供件是否已交（当前缺） | 缺件记录 owner 与恢复条件，不阻断本地实现 | `quality/evidence/recon/t008-code-recon.md` | 人 | lead |

## 交付面（Phase 完成前必须齐）

| 项 | 本 Phase 交什么 | 证据/命令 | owner | 谁判 | 怎么判 |
| --- | --- | --- | --- | --- | --- |
| 文档与图同批 | 不适用 — 本 Phase 无入口、术语、模块索引、目录或图登记变更；新增测试文件不属 move-map 登记对象 | 本 Phase diff | P1 写主 | 同源审查者 | 若实现中新增生产模块或目录，停并回 lead |
| final-report 事实 | build-code 终末 final-report 的产品行为、代码质量、实际物理交付、实际运行启用四类事实随批更新；本 Phase 不改物理交付 | `quality/evidence/build-code/final-report.md` | build-code 写主 | 同源审查者 | 四类事实与本 Phase diff 一致 |
| stage 事实在位 | 本 Phase 的 stage 行与声明步骤证据由 build-code 执行入口写入；本 Phase 不改写 | `facts.jsonl` 与步骤回执 | build-code stage 写主 | 同源审查者 | 在位；缺则本项缺并回 stage 写主 |
| 归档范围精确 | 本 Phase 不做归档/清理；close plan 前置由 lead/派发者给出精确范围 | close plan 前置原件 | lead | 同源审查者 | 范围精确可读；本 Phase 不改 |

## 这一 Phase 给谁用，什么时候用？

`p1-acceptance-verifier`｜T004 交回后核本 Phase 结果｜拿 `tools/cli/stage-runtime.mjs`
的 status 输出与当次原件｜看到 `current_close` 的逐项结果、缺口与动作，并核旧字段仍在｜
不写业务代码、不发外部动作、不代签验收。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/build-code/P1/spec-delta-P1.md`（任务根） | 包 1 的需求、接口、写集与验收判据 | 写卡前 |
| `quality/evidence/build-code/P1/review/lead-decisions.md`（任务根） | 第 1–9 条决定；三张项表、`route_state`、授权、并发、T002 输入的修订依据 | 写卡前 |
| `quality/evidence/build-code/P1/review/disposition.md`（任务根） | 同源/异源 findings 的四态处置与仍缺项 | 写卡前 |
| `specs/clean-architecture-closeout-evidence-20261215/decision-log.md#L107-L111` | 退役、合并与保留清单 | 写卡前 |
| `specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md#L33-L52,L70,L84-L87,L113-L122,L142-L150` | 四组验收、改动行、附录 C 与依赖 | 写卡前 |
| `quality/evidence/recon/t008-code-recon.md` 的 §1.1–1.5、§3、§4、§5、§7 | 现状、洁构判断、退役与测试面 | 写卡前 |
| `tools/cli/stage-runtime.mjs:3388-3407`、`:1277-1289`、`:2588-3064`、`:3118-3133` | 现状 status、当前行、质量读法 | 开工前 |
| `runtime/task/delivery-claims.mjs:861`、`:981`、`:990` | closeout、当前行、claims 读法 | 开工前 |
| `runtime/stage/current-close-projection.mjs:113`、`:263` | 物理判断与三域投影 | 开工前 |
| `runtime/stage/planning-evidence.mjs:217`、`tools/cli/check-stage-steps.mjs:123,199-266` | 规划步骤 2–5 判法与 6–11 步骤报告/通过集 | 开工前 |
| `core/task-close.mjs:817`、`:737-760`、`:588-593`、`tools/cli/task-close.mjs:40` | 物理读回、确认/授权原件读取、CLI 透传锚点 | 开工前 |
| `tools/cli/check-specs-archive.mjs:7-14`（只读） | 旧最近计划选择规则；不改其字节 | 开工前 |
| `runtime/interface/run-command.mjs:359-364`、`runtime/evidence/acceptance-evidence-validator.mjs:27-36`、`runtime/task/final-chain-runner.mjs:297-320` | 执行回执与验收证据既有字段 | 开工前 |
| `tests/contract/status-derivation.test.mjs`、`four-domain-close-status.test.mjs` | 既有夹具、旧字段断言与投影断言 | 开工前 |
| `specs/clean-architecture-closeout-evidence-20261215/phases/index.md` 的 P1 行 | 导航与消费者；实现前由 lead 核 | 开工前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/route-completion-reader.test.mjs`（T003）。
- **修改**：`tools/cli/stage-runtime.mjs`（T001 行合并；T004 status 接线）、
  `runtime/task/delivery-claims.mjs`（T003 路线分类纯函数与项读适配器）、
  `runtime/stage/current-close-projection.mjs`（T002 物理动作与动作状态纯函数）、
  `core/task-close.mjs`（T002 只读动作、投影输入、选择器与授权原件读法导出）、
  `tests/contract/status-derivation.test.mjs`（T001、T004）、
  `tests/contract/four-domain-close-status.test.mjs`（T002）。
- **禁止改动**：共享 `spec.md`、`phases/index.md` 与别的 Phase；
  `runtime/review/**`、`skills/wh-review/**`、`skills/run-phase/**`、
  `workflows/**`、`skills/answer-as-page/**`、`skills/stage-handoff/**`；
  `runtime/task/task-store.mjs`、facts 写面、旧原件与旧归档；
  任何新公共命令、持久 schema、CI、完成账。

逐文件责任：

- `tools/cli/stage-runtime.mjs`：T001 删本地 `currentBuildCodeRow` 实现并消费
  `currentBuildCodeStageRow`；T004 在 status 分支组合 `current_close`。
  消费者是 status 调用者。T001 交付后 T004 开工前重读当前字节。
- `runtime/task/delivery-claims.mjs`：T003 新增 `classifyRoute`（纯函数）与
  `readRouteCompletion`；`currentBuildCodeStageRow` 保留导出与行为，供 T001 消费。
  消费者是 status。
- `runtime/stage/current-close-projection.mjs`：T002 给物理结果加结构化动作、
  只读输入与 `resolveActionState` 纯函数（输入既有确认/授权原件的普通值），
  旧 `next_action` 字符串保留。消费者是 T002 的 T004 与 task-close。
- `core/task-close.mjs`：T002 给 `inspectDeliveryCloseState` 增补
  `physical_delivery` 与 `physical_input`，导出最近计划选择
  `latestDeliveryClosePlanRef` 与既有授权/确认原件的只读覆盖判定
  `readActionAuthorization`；消费者是 `tools/cli/task-close.mjs` 与 T004。
- `tools/cli/check-specs-archive.mjs`：**不改**；旧字节保留，只作旧选择规则参照。
- `tools/cli/task-close.mjs`：**不改**；`status` 原样返回 core 对象，
  T002/T004 用其输出做透传断言。
- 新增与修改的测试文件：T001 与 T004 串行；T002 独占
  `four-domain-close-status.test.mjs`；T003 独占新增测试文件。

- **读集**：`tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、
  `runtime/stage/current-close-projection.mjs`、`core/task-close.mjs`、
  `tools/cli/check-specs-archive.mjs`、`runtime/stage/planning-evidence.mjs`、
  `tools/cli/check-stage-steps.mjs`、`tools/cli/task-close.mjs`、
  `runtime/interface/run-command.mjs`、`runtime/evidence/acceptance-evidence-validator.mjs`、
  `tests/contract/status-derivation.test.mjs`、`tests/contract/four-domain-close-status.test.mjs`。
- **定序写主**：为免并行半成品污染门禁回执，T001 → T002 → T003 → T004
  串行执行；每条在前一条当前字节上开工。T004 必须最后，合并后重读全部当前字节。
  同一批中 `stage-runtime` 与状态测试只有一个持笔者（T001 先、T004 后）。
- **接口符号清单**：`currentBuildCodeStageRow`、`classifyRoute`（新）、
  `readRouteCompletion`（新）、`inspectDeliveryCloseState` 的新增字段与
  `physical_input`、`latestDeliveryClosePlanRef`（新）、
  `readActionAuthorization`（新，既有原件只读导出）、
  `resolveActionState`（新，既有纯投影 owner 内）、
  `deriveCurrentCloseProjection`、`derivePhysicalDeliveryStatus` 的新增动作；
  `current_close.domains.stage_quality` 冻结字段清单（见包 1 规格
  「`domains.stage_quality` 冻结字段（P3 可消费清单）」：`status`、
  `review_origin`、`review_result_ref`、`terminal_assessment_ref`、
  `terminal_assessment`、`gaps`，值取自既有 `quality`/`quality_status`）。
- **合并责任**：T004 执行者合并 T001–T003 的当前字节，跑 gate_cmd 与回归；
  冲突回原 writer；失败换新执行者重做。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不存值。

## 每张任务卡怎么写？

### T001：当前 build-code 行只留一份规则

为什么做：两份「按 cursor 时间取最近行」规则会漂移，收口人会读到不同 Phase。
谁在什么时候用：`status-reader`｜每次读 build-code 当前 Phase 前｜
`tools/cli/stage-runtime.mjs` 的 facts 行｜当前 Phase 一致｜不改 facts。
交付什么：先冻结两份规则在边界夹具的行标识与顺序，再删掉本地重复实现、
消费 `currentBuildCodeStageRow`；等效基线与单一来源测试在。
不做什么：不改规则、不改 facts 写入、不改其它 reader。
前置：本 Phase 的现有代码与测试夹具。
怎么做：先不改代码，跑两份旧实现并冻结行标识/顺序；再写等价断言与
单一来源断言；最后改为导入共享规则并按差异修。
怎么验收：跑 `npx --no-install vitest run tests/contract/status-derivation.test.mjs`。
证据：`quality/evidence/build-code/P1/evidence/T001-red.txt`、
`.../T001-green.txt`。
下游（含何时停）：T004 用同一行；若两规则不等价，停在原 writer。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：`R-01.1`、`decision-log.md#L108`（合并当前 build-code 行重复判定）；`FR-STATUS-003`；`AC-STATUS-005`。
- **输入**：`tools/cli/stage-runtime.mjs` 的 `currentBuildCodeRow` 与 `runtime/task/delivery-claims.mjs` 的 `currentBuildCodeStageRow` 现状；`tests/contract/status-derivation.test.mjs` 的 facts 夹具；改动前两份旧实现的冻结输出。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs` 的 `currentBuildCodeRow`；只读消费 `runtime/task/delivery-claims.mjs#currentBuildCodeStageRow`；`tests/contract/status-derivation.test.mjs`。符号：`currentBuildCodeRow`、`currentBuildCodeStageRow`。
- **动作**：先冻结无时间戳、替换行保留位置、多 Phase 行、两候选时间相同四类夹具下两份旧实现的行标识与顺序；再补等价断言与单一来源断言；把 `currentBuildCodeRow` 改为委托共享导出的包装或按原调用点直接使用共享导出；删除本地重复实现；合并后输出必须复现冻结基线；保留旧行读取语义。
- **使用场景**：`status-reader`｜每次读 build-code 当前 Phase 前｜`tools/cli/stage-runtime.mjs` 的 facts 行｜当前 Phase 一致｜不改 facts。
- **输出 / 失败**：同一 fixtures 的合并后结果与冻结基线一致；本地只留一份规则。两处结果不同或偏离基线则测试红，报原 writer，不静默选一份。
- **边界 / 禁止改动**：`runtime/task/delivery-claims.mjs` 的规则与其它导出不改；facts 与旧行不改；不改 status 输出字段。
- **依赖**：无。
- **测试层级 / 技能**：合同测试面；路由档 feature（单 Node 入口，无 UI/网络）；主技能 `backend-testing`。
- **场景 / 夹具或服务**：正常：有时间戳的多 Phase 行；反向：无时间戳行、替换行位置、两个候选时间相同；复用 `status-derivation.test.mjs` 的夹具，临时目录按现有 `afterEach` 清理。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/status-derivation.test.mjs`。
- **预期退出码**：RED nonzero; GREEN 0。
- **RED 目标失败**：`ORACLE-STATUS-SURFACE`（本卡任务判定器 `ORACLE-STATUS-ROW-SINGLE`）；行为断言先冻结旧实现，合并前单一来源断言看到两处实现或行为断言与原基线不一致；不是 setup/收集失败。冻结基线本身通过不算 RED；RED 是删本地实现后仍偏离或单一来源未成立。
- **GREEN 判定器**：ORACLE-STATUS-SURFACE（本卡任务判定器 ORACLE-STATUS-ROW-SINGLE）；同一命令退出 0，单一来源断言成立、所有 fixtures 与冻结基线一致；断言位置=`tests/contract/status-derivation.test.mjs` 新增用例（同批写入；行号由实现回读确定）。
- **证据**：`quality/evidence/build-code/P1/evidence/T001-red.txt`、`quality/evidence/build-code/P1/evidence/T001-green.txt`。
- **覆盖上限**：只证当前行选择与合并；不证 status 路线判法、物理或旧消费者全部行为。
- **停止 / 恢复**：两规则结果不同或缺少等价夹具时停，回 `runtime/task` owner 与 lead；保留失败原件，不改规则以求绿。
- **完成**：前置（不作完成条件）：门禁命令与单一来源断言能跑。完成条件：同一 fixture 的合并后结果与冻结基线一致并只剩一处实现、旧 status/phase 行为保持、证据落盘并经独立读回；未执行记 `incomplete` 并写判定者与协议。

### T002：物理投影接真实消费者并暴露动作

为什么做：物理 `next_action` 被 `inspectDeliveryCloseState` 丢弃，status 看不到；
`deriveCurrentCloseProjection` 仍无生产消费者。谁在什么时候用：`status-reader`｜
读物理交付状态时｜`core/task-close.mjs` 与 close plan｜看到失败步骤与下一步动作｜
不执行 close。交付什么：`physical_delivery` 与 `physical_input` 只读暴露；
物理动作一处产生；动作状态由既有确认/授权原件判定；新增最近计划选择器
`latestDeliveryClosePlanRef`（放 core，旧 `check-specs-archive` 字节不改）；
`deriveCurrentCloseProjection` 有真实消费者入口。不做什么：
不改 close 写入、plan 格式、Git 授权旧行为、`check-specs-archive`、
`task-close` CLI 与旧 `.status`；不新增授权制度。前置：无。
怎么做：在 `derivePhysicalDeliveryStatus` 的不成立分支加结构化 `action`，保留
`next_action`；`inspectDeliveryCloseState` 增补字段与只读输入；
`resolveActionState` 按既有原件标 allowed/waiting；导出选择器与授权原件读法。
怎么验收：跑 `npx --no-install vitest run tests/contract/four-domain-close-status.test.mjs`。
证据：`quality/evidence/build-code/P1/evidence/T002-red.txt` 与 `-green.txt`。
下游（含何时停）：T004 消费同一输入；若无法共享输入，停在原 owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：`R-01.1`、`R-02.1`、`R-02.3`；`FR-STATUS-002`、`FR-STATUS-004`；`AC-STATUS-002`、`AC-STATUS-004`；ADR-0029；`CARD-T008` L87、L113–122。
- **输入**：`runtime/stage/current-close-projection.mjs` 的三域与物理判断；`core/task-close.mjs` 的 `inspectDeliveryCloseState`、`acceptedConfirmation` / `authorizationForPlan` 与既有确认/授权原件；`tools/cli/check-specs-archive.mjs:7-14`（只读旧选择规则）；`tools/cli/task-close.mjs:40`（只读透传锚点）；`tests/contract/four-domain-close-status.test.mjs` 的 `PLAN` 与失败步骤夹具。
- **文件 / 符号**：`core/task-close.mjs#inspectDeliveryCloseState`、新增 `latestDeliveryClosePlanRef` 与 `readActionAuthorization`；`runtime/stage/current-close-projection.mjs#derivePhysicalDeliveryStatus`、新增 `resolveActionState`；`tests/contract/four-domain-close-status.test.mjs`。不改 `tools/cli/check-specs-archive.mjs`、`tools/cli/task-close.mjs`。符号：`inspectDeliveryCloseState`、`latestDeliveryClosePlanRef`、`readActionAuthorization`、`derivePhysicalDeliveryStatus`、`resolveActionState`。
- **动作**：物理判断失败/未完成分支加 `action`（状态、执行主体、对象、原件引用、恢复条件），保留 `next_action`；动作只读输入加 `plan_ref`、`source_ref`、`actor`，缺字段为 unknown + owner；`resolveActionState` 用既有确认/授权原件的普通值判 allowed/waiting，不新增授权制度；`inspectDeliveryCloseState` 返回增补 `physical_delivery` 与 `physical_input`，并用同一份输入派生一次；最近计划选择在 core 导出并补自己的测试（无/多/同时间候选）；`readActionAuthorization` 只读导出供 T004 使用；先写行为断言再实现。
- **使用场景**：`status-reader`｜读物理交付状态时｜`core/task-close.mjs`、`task-close status` 与 close plan 原件｜看到失败步骤、下一步动作与是否被授权挡住｜不执行 close。
- **输出 / 失败**：旧 `.physical_delivery_status`、旧字段、六态不变；新增动作与投影输入只读；动作缺 `actor/source_ref` 时为 unknown + owner + 恢复条件，不编造；授权原件缺失/收窄/读不到为 waiting。读失败为 `unavailable`；身份不足为 `unknown`；无 plan 为 `not_started`；`task-close status` 原样透传新增动作。
- **边界 / 禁止改动**：`core/task-close.mjs` 的写入/执行路径与 plan 格式不改；`runtime/interface/git-authorize.mjs` 不改；`tools/cli/check-specs-archive.mjs` 与 `tools/cli/task-close.mjs` 不改；不改状态输出与测试夹具外文件；不新增授权表、字段或持久 schema。
- **依赖**：无。
- **测试层级 / 技能**：合同测试面；路由档 feature；主技能 `backend-testing`。
- **场景 / 夹具或服务**：正常：失败步骤与恢复完成、动作带 `actor/source_ref/plan_ref`、既有授权原件覆盖时 allowed；反向：无 plan、读失败、身份不足、旧六态、缺 `actor/source_ref`、撤窄/删除授权原件、无/多/同时间计划候选；用 `four-domain-close-status.test.mjs` 的 `PLAN`、`COMPLETE_FACTS`、临时目录与 `afterEach` 清理。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/four-domain-close-status.test.mjs`。
- **预期退出码**：RED nonzero; GREEN 0。
- **RED 目标失败**：`ORACLE-STATUS-SURFACE`（本卡任务判定器 `ORACLE-CLOSE-ACTION`）；行为断言要求失败步骤的动作值、原件引用、恢复条件与缺输入时的 unknown+owner；实现前旧投影没有 `action`/`physical_input` 或动作值不成立，新增断言失败；不是只查字段/导出存在，setup 或收集失败不算 RED。
- **GREEN 判定器**：ORACLE-STATUS-SURFACE（本卡任务判定器 ORACLE-CLOSE-ACTION）；同一命令退出 0，失败步骤仍保留，动作字段与值齐，缺输入时 unknown+owner，授权原件撤/恢复时状态可观测地等待/允许，旧字段与透传不变；断言位置=`tests/contract/four-domain-close-status.test.mjs` 新增用例（同批写入；行号由实现回读确定）。
- **证据**：`quality/evidence/build-code/P1/evidence/T002-red.txt`、`quality/evidence/build-code/P1/evidence/T002-green.txt`。
- **覆盖上限**：只证物理判断、只读动作/输入、授权原件判定与选择器；不证 route_state、规划/轻档项或真实 Git 远端结果。
- **停止 / 恢复**：若必须复制物理判断才能拿到输入，停并回 `core/task-close.mjs` owner 与 lead；不把两套计算放行。保留失败原件。
- **完成**：前置（不作完成条件）：门禁命令与新增断言能跑。完成条件：失败/恢复/无 plan/读失败/身份不足/缺输入/授权撤恢复/多计划夹具都按既有六态、新增动作与选择器读回，旧字段与 `task-close status` 透传不变，证据落盘并经独立读回；未执行记 `incomplete`。

### T003：规划与轻档的适用路线项读取

为什么做：规划与轻档没有落到既有 reader 的项表，status 只能给材料齐不齐。
谁在什么时候用：`status-reader`｜读规划/轻档状态时｜当前任务原件与
`runtime/task/delivery-claims.mjs`｜看到逐项结果、缺口和动作｜不写事实。
交付什么：具名纯函数 `classifyRoute` 按任务类型/已声明级别/显式 `--stage`
分类；`readRouteCompletion` 只按包 1 三张项表读既有 reader 与字段/ref，
给规划/轻档项、缺口与动作；缺件带 owner；不强制 build-code envelope；
无既有生产者的项写 unknown/uncovered。不做什么：不判复杂终末、不新造规划/
轻档完成判法、不改规划门判法、不改审查/测试边界。前置：无（按串行门禁
在 T002 后开工）。怎么做：先写行为断言并保留导入/收集失败分类；按项表列项；
证据维度缺失成为缺口；再用既有夹具验证。怎么验收：跑
`npx --no-install vitest run tests/contract/route-completion-reader.test.mjs`。
证据：`quality/evidence/build-code/P1/evidence/T003-red.txt` 与 `-green.txt`。
下游（含何时停）：T004 消费；规划门/交接形状不清时停，回 planning owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：`R-01.1`、`R-01.3`、`R-02.1`、`R-02.4`；`FR-STATUS-001`、`FR-STATUS-002`、`FR-STATUS-007`、`FR-STATUS-008`；`AC-STATUS-001`、`AC-STATUS-002`、`AC-STATUS-006`。
- **输入**：`runtime/stage/planning-evidence.mjs#judgePlanningSteps`（2–5 步）与规划批次原件；`runFinalChainCheck` / `check-stage-steps` 报告 `steps[].judgment/state/gap`（T004 传入的当前步骤报告，6–11 步可读部分）；`readTaskTypeFromDecisionLog`、`declaredLevel` 与显式 `stage` 的值（T004 传入）；`quality/evidence/human-confirmations/` 原件；`fact`/步骤原件；`runtime/task/delivery-claims.mjs`。
- **文件 / 符号**：`runtime/task/delivery-claims.mjs` 新增 `classifyRoute`（纯函数）与 `readRouteCompletion`；`tests/contract/route-completion-reader.test.mjs`（新增）。符号：`classifyRoute`、`readRouteCompletion`。
- **动作**：`classifyRoute({taskType, declaredLevel, stage})` 按规格分类表输出 route/subroute/gaps；complex 不在 build-code 保持 complex；级别/stage 缺失不默认轻档；`readRouteCompletion` 按规划/轻档项表逐项读既有 reader 字段/ref，映射 complete/missing/partial/unavailable/unknown/not_applicable 与 coverage；`not_required` 只记 not_applicable；T007 缺失/无生产者的项记 unknown/uncovered + owner；动作对象给 state=unknown 待 T004 填，带 actor/object/source_ref/recovery_condition；不判复杂、不读授权状态。
- **使用场景**：`status-reader`｜读规划/轻档状态时｜当前任务原件与 `runtime/task/delivery-claims.mjs`｜看到逐项结果、缺口与动作｜不写事实、不产 build-code envelope。
- **输出 / 失败**：返回 route/subroute/stage、items、gaps、actions、source_refs 与路线状态（含 in_progress/blocked 所需项结果）；未知供件、身份不符或读失败不冒完成；缺件带 owner 与恢复条件；失败不写任何状态。
- **边界 / 禁止改动**：不改 `runtime/stage/planning-evidence.mjs` 的判法；不改 `runtime/review/**` 与审查/测试边界；不改 facts 写面、旧记录与归档；不新增持久字段或授权制度；保留 `currentBuildCodeStageRow` 等既有导出与行为；不判复杂终末。
- **依赖**：无。
- **测试层级 / 技能**：合同测试面；路由档 feature；主技能 `backend-testing`。
- **场景 / 夹具或服务**：正常：规划步骤 2–5、可读步骤 6–11 与确认原件；轻档普通/小改动执行回执与步骤证据；complex 不在 build-code 分类；反向：删交接、删回执、错版本、晚到、缺 T007 供件、缺并发依据、缺 stage、级别未声明、身份不符；复用 `status-derivation.test.mjs` 与 `light-close-confirm.test.mjs` 的既有夹具及最小内存夹具，`afterEach` 清理。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/route-completion-reader.test.mjs`。
- **预期退出码**：RED nonzero; GREEN 0。
- **RED 目标失败**：`ORACLE-STATUS-SURFACE`（本卡任务判定器 `ORACLE-ROUTE-ITEMS`）；用既有输入夹具（如只删交接/只删回执）动态导入既有模块命名空间，调用可选 `readRouteCompletion` 后断言预期项/缺口/owner/动作这些**行为值**；实现前可到达该断言并失败（得到 undefined/空项即断言失败）。模块缺失、导入或收集失败单列为 `unavailable`，不算 RED；不以“导出存在”检查作 RED。
- **GREEN 判定器**：ORACLE-STATUS-SURFACE（本卡任务判定器 ORACLE-ROUTE-ITEMS）；同一命令退出 0，三路线反向夹具给出预期缺口与 owner，complex 不在 build-code 不套轻档，规划不产 build-code envelope；断言位置=`tests/contract/route-completion-reader.test.mjs`（新增测试同批落笔；行号由实现回读确定）。
- **证据**：`quality/evidence/build-code/P1/evidence/T003-red.txt`、`quality/evidence/build-code/P1/evidence/T003-green.txt`。
- **覆盖上限**：只证规划/轻档路线项与缺口；不证复杂终末判法、status 顶层形状或页面显示。
- **停止 / 恢复**：规划门或交接原件没有稳定读法时，停在该项并回 planning owner/T007；不猜字段、不编原件。保留失败原件。
- **完成**：前置（不作完成条件）：门禁命令与行为断言能跑；导入/收集失败另记 unavailable。完成条件：项表正向与反向夹具的项、缺口、owner、动作读回，缺件不冒完成、复杂不在 build-code、未声明级别/stage 缺口读回，证据落盘并经独立读回；未执行记 `incomplete`。

### T004：公开 status 暴露 current_close

为什么做：现有 reader 与投影已具备，公开 status 未组合它们。
谁在什么时候用：`status-reader`｜每次读当前状态时｜公开 status 入口与
`current_close` 输出｜看到三路线逐项结果、缺口、动作与旧字段｜不写状态。
交付什么：status 返回 `current_close`；`current_close.domains` 由
`deriveCurrentCloseProjection` 产出，顶层 `route_state` 由 T003/T004 组合；
规划/轻档用项表，复杂用终末原件；物理用同一投影输入；路线动作按既有
授权/确认原件填 allowed/waiting；旧字段与旧语义不变。不做什么：不改审查/
测试/页面；不新增 action 或持久 schema；不改投影固定形状。前置：T001、
T002、T003。
怎么做：用 `readTaskTypeFromDecisionLog`、`declaredLevel` 与显式 `--stage`
调用 `classifyRoute`；比对 `--stage` 与 facts 最后 stage 行，冲突显示缺口；
调用 T003 项表 reader；用 T002 `physical_input` 与
`deriveCurrentCloseProjection` 得 domains；用 `readActionAuthorization` 与
`resolveActionState` 给路线动作定 allowed/waiting；把 T003 的路线项放入
`current_close.route_state`；保留旧字段；只把缺件/失败变为域状态或缺口。
怎么验收：跑三条路线正反 fixture 与旧字段回归。证据：
`quality/evidence/build-code/P1/evidence/T004-red.txt` 与 `-green.txt`。
下游（含何时停）：T009/T010 与 P3 读同一字段；若旧字段被改或出现完成账，停在 lead。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：`R-01.1`、`R-01.3`、`R-02.1`、`R-02.3`、`R-02.5`；`FR-STATUS-001`、`FR-STATUS-002`、`FR-STATUS-005`、`FR-STATUS-006`、`FR-STATUS-008`；`AC-STATUS-001`、`AC-STATUS-002`、`AC-STATUS-003`。
- **输入**：T001 的共享当前行；T002 的 `physical_delivery` 与 `physical_input`、`latestDeliveryClosePlanRef`、`readActionAuthorization`、`resolveActionState`；T003 的 `classifyRoute` 与 `readRouteCompletion`；`readTaskTypeFromDecisionLog`、`declaredLevel`、`values.stage`；`runFinalChainCheck`/步骤报告；`terminalAssessmentQuality`、`thinQuality`、`readDeliveryClaims`、`readCloseoutConsumers`；`context.artifacts` 与 facts。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs` 的 status 分支；`tests/contract/status-derivation.test.mjs`；导入 `readTaskTypeFromDecisionLog`、`classifyRoute`、`readRouteCompletion`、`deriveCurrentCloseProjection`、`inspectDeliveryCloseState`、`readDeliveryClaims`、`readCloseoutConsumers`、`readActionAuthorization`、`resolveActionState`。符号：status 分支的组合入口与 `classifyRoute`、`readRouteCompletion`、`deriveCurrentCloseProjection`。
- **动作**：先写行为断言（旧入口给不出项表结果/缺口；坏输入不得显示完成）；按任务类型/级别/显式 `--stage` 调 `classifyRoute`，`--stage` 与 facts 最后 stage 冲突加 `STATUS_STAGE_CONFLICT` 且不判完成；规划/轻档取 T003 项表；复杂取 `terminalAssessmentQuality` acceptance 与 gaps、`readDeliveryClaims` claims/closeout、T002 物理输入；对所有路线动作按既有授权/确认原件填 allowed/waiting；用 T002 `physical_input` 调 `deriveCurrentCloseProjection` 得 domains；把既有 `quality`/`quality_status` 原值传给 `domains.stage_quality`，只按规格冻结字段清单（`status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`）输出，不新增子字段、不改旧 `quality`；组装 `current_close = {...projection, route_state}`；保留全部旧字段；可选读失败转域状态或缺口，不吞必需事实损坏。
- **使用场景**：`status-reader`｜每次读当前状态时｜公开 status 入口与 `tools/cli/stage-runtime.mjs`｜看到 `current_close` 与旧字段｜不写事实、不执行外部动作。
- **输出 / 失败**：新增只读 `current_close`（domains 旧形状 + 顶层 route_state）；`stage_quality` 只含规格冻结字段，旧 `work_status`、`quality_status`、`quality`、`materials`、`facts` 不变；status 只读。内部错误沿用既有报错；可选读面失败报域 `unavailable`/`unknown`；路线不可判/读失败为 route_state unknown + 缺口，不默认轻档或完成；不把缺口降级为成功。
- **边界 / 禁止改动**：共享 spec/index、其它 Phase、审查/测试/页面/路线/handoff、facts 写面、旧原件、公共命令、持久 schema、CI；不改 `quality` 的既有形状；不改 `deriveCurrentCloseProjection` 固定形状；不改 `tools/cli/check-specs-archive.mjs`。
- **依赖**：T001、T002、T003。
- **测试层级 / 技能**：合同测试面；路由档 feature；主技能 `backend-testing`。
- **场景 / 夹具或服务**：正常：规划、轻档普通、轻档小改动、复杂四类状态；complex 不在 build-code；`stage_quality` 各冻结字段与旧 `quality` 同值映射；反向：缺规划供件、删交接、删执行回执、错版本/晚到/补录/跳过、缺终末、缺 stage/级别未声明、stage 与 facts 冲突、旧字段与旧记录、审查全绿但验收缺件、物理失败、缺并发依据、授权原件覆盖与撤窄；复用现有临时任务夹具与 `afterEach`。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/status-derivation.test.mjs`。
- **预期退出码**：RED nonzero; GREEN 0。
- **RED 目标失败**：`ORACLE-STATUS-SURFACE`；行为断言要求公开 status 给出三路线的项表结果、缺口与动作；实现前旧 status 没有 `current_close`、给不出逐项结果/缺口/动作，断言失败；不是只查属性存在，setup 失败不算 RED。
- **GREEN 判定器**：ORACLE-STATUS-SURFACE；同一命令退出 0，三路线项表正反、complex 不在 build-code、stage/级别缺口、旧字段回归、domains 来自投影且 route_state 独立、动作 allowed/waiting 可观测全过；断言位置=`tests/contract/status-derivation.test.mjs` 新增用例（同批写入；行号由实现回读确定）。
- **证据**：`quality/evidence/build-code/P1/evidence/T004-red.txt`、`quality/evidence/build-code/P1/evidence/T004-green.txt`。
- **覆盖上限**：只证公开 status 的本地读面与旧字段；不证页面显示、T009 整链、T010 下轮消费。
- **停止 / 恢复**：若旧字段、公共行为或完成事实必须变更才能通过，停并回 spec 作者/lead；保留旧字段与失败原件，不改 AC 或方向。
- **完成**：前置（不作完成条件）：门禁命令与新增断言能跑。完成条件：规划/轻档/复杂正反、旧字段与旧记录、审查/验收分列、物理不可用都按读回成立，证据落盘并经独立读回；未执行记 `incomplete`。

## 这一 Phase 怎么验收？

主体是一次真实使用回放：开发完成后，独立验收者用真实 status 入口、
真实任务夹具与当次原件读回，并让下游读者实际消费同一输出。
本 Phase 无界面改动：页面、路由、组件与样式六项不适用 — 写集无 UI 文件；
显示与路线归 P3。

AC、PFACT 与路线场景的绑定见包 1 规格增量「P1 FR/PFACT/场景绑定」；
本 Phase 的六条验收按该表追踪，不在本文件另写绑定。

### 验收 1：AC-STATUS-001 三条路线各按适用项表重算

- **怎么验**：独立验收者 `p1-acceptance-verifier` 在 T004 交回后，
  用规划、轻档、复杂夹具走公开 status，按包 1 三张项表逐项对既有 reader
  字段/ref，读回结果、缺口与动作。
- **测试数据从哪来**：既有仓库夹具（`tests/contract/status-derivation.test.mjs`、
  `tests/contract/light-close-confirm.test.mjs`、`tests/integration/vnext-delivery-close.test.mjs`、
  `tests/contract/planning-step-gates.test.mjs`）与独立验收者按原件自建的夹具；
  `tests/contract/route-completion-reader.test.mjs` 只作实现者夹具，验收另建同形输入；
  规划真实走查腿在 T007 供件到位前记 unknown/uncovered +
  `T007_PLANNING_WALKTHROUGH_UNCOVERED` + owner T007；
  验收运行本身读取失败才记 unavailable，与本缺件分开；真实命令为 status 入口。
- **怎样算通过**：按 `tools/cli/stage-runtime.mjs` 的 status 输出核；三条路线各按
  项表显示结果、缺口与 owner；规划不要求 build-code envelope；轻档 `not_required`
  不显示已验；复杂保留终末原件与物理投影；复杂不在 build-code 为
  `state=in_progress` + owner，不出现轻档项；缺 stage/级别未声明/stage 与 facts
  冲突显示缺口、不判完成；删除必需原件、错版本、晚到、补录、跳过或只留退出码时
  同一入口不显示完成；下游读者写读回并接受。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-001/status-routes/`。
- **谁判**：未参与写卡与实现的独立子代理 `p1-acceptance-verifier`。
- **什么条件停手**：某路线把缺件显示成完成，或把别的路线项表套上，或复杂不在
  build-code 被归轻档；回 T003/T004
  原 writer；上游 T002/T007 缺件保持未覆盖，不停其它路线。
- **证明哪几条需求**：`R-01.1`、`R-01.3`、`R-02.1`、`R-02.3`、`AC-STATUS-001`。
- **真走一步**：未写卡的读者只读本卡与 `quality/evidence/recon/t008-code-recon.md`，
  指出首读符号、首改路径、首条 status 命令与期望，停在卡住原句；
  原件落 `.../acceptance/AC-STATUS-001/face-1/`。
- **回放钉 sha**：对 T003/T004 实际交付文件逐个算 sha256，
  交付时复算同一批相等；记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-downstream-reader`｜独立上下文、不写实现｜
  读同一 `current_close` 并写 `quality/evidence/build-code/P1/acceptance/AC-STATUS-001/consumer-readback.md`。
- **判据时点**：T004 实现与独立验收改完后、Phase 收口前。
- **现场来源**：本阶段第 4 步 T004 的公开 status 输出与夹具运行。

### 验收 2：AC-STATUS-002 三态与具名动作

- **怎么验**：独立验收者用完成、部分完成、阻塞三态夹具读 status 的
  `route_state` 与动作；再用同一任务、同一 close plan 的既有夹具，
  通过正常入口或原件副本增加、撤窄、删除确认/授权原件后重读。
- **测试数据从哪来**：`tests/contract/status-derivation.test.mjs` 的三态夹具、
  `tests/contract/light-close-confirm.test.mjs` 的真实轻档入口、当次 status 输出。
- **怎样算通过**：按 `tests/contract/status-derivation.test.mjs` 与
  `quality/evidence/build-code/P1/acceptance/AC-STATUS-002/` 读回；
  三态各给具名下一步；动作含执行主体、对象、原件引用与恢复条件
  （缺输入为 unknown + owner，不编造）；既有原件覆盖时外部动作 allowed，缺失/
  收窄/读不到时 waiting 并写缺什么/owner/恢复条件；撤窄/删除/恢复原件后状态
  可观测地 allowed→waiting→allowed；只读动作不依赖该原件；未授权动作不显示可执行。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-002/status-states/`。
- **谁判**：未参与实现的 `p1-acceptance-verifier`。
- **什么条件停手**：任一态无下一步，或出现越权动作，或原件齐全仍恒 waiting、
  撤窄/删除原件不改变状态；回 T002/T004 原 writer；
  授权条件缺失保留等待，不自行补授权。
- **证明哪几条需求**：`R-01.3`、`R-02.1`、`AC-STATUS-002`。
- **真走一步**：陌生读者只读本卡与 `tests/contract/status-derivation.test.mjs`，
  指出首条状态命令、期望的三态与动作字段；停在卡住原句；
  原件落 `.../AC-STATUS-002/face-1/`。
- **回放钉 sha**：同验收 1 的交付文件清单，逐个 sha256 复算一致；
  记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-ui-reader`｜只读同一状态数据、不写实现｜
  写 `.../AC-STATUS-002/consumer-readback.md`，列可显示的三态与动作。
- **判据时点**：T004 与独立验收改完后。
- **现场来源**：本阶段第 4 步 T004 的三态与动作回放。

### 验收 3：AC-STATUS-003 旧读面兼容且不新增控制面

- **怎么验**：独立验收者跑公开 status 与现有合同测试，读旧字段、旧记录与
  `--help`；先冻结改动前旧字段值，再比较 facts 与任务根读前读后字节，
  并读审查全绿但验收缺件的终末夹具。
- **测试数据从哪来**：`tests/contract/status-derivation.test.mjs`、
  `tests/integration/vnext-delivery-close.test.mjs`、`tools/cli/stage-runtime.mjs` 的 help。
- **怎样算通过**：按 `tools/cli/stage-runtime.mjs` 的 help 与状态输出读回；旧字段
  与冻结值一致（只允许多 `current_close`）；旧字段禁用清单含 `planning_handoff`、
  `next_stage` 不回流；`current_close.domains.stage_quality` 的冻结字段
  （`status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`）
  与旧顶层 `quality`/`quality_status` 对应值一致，无新源记录字段或第二 reader；
  facts/任务根字节相同；审查与验收分列（`acceptance` 与
  `review_conclusion`/`review_result_ref` 各有字段）；审查全绿但验收缺件仍未完成；
  help 仍只有七类、status 仍只有 `begin`。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-003/status-legacy/`。
- **谁判**：未参与实现的 `p1-acceptance-verifier`。
- **什么条件停手**：旧字段被改名/删除/重定义，`stage_quality` 缺冻结字段/值另算/
  新增源记录字段，或新增公共命令/持久字段/完成账；
  停并回 T004 原 writer/lead，不改旧 AC。
- **证明哪几条需求**：`R-01.3`、`R-02.3`、`R-02.5`、`AC-STATUS-003`。
- **真走一步**：陌生读者只读本卡与 `tests/contract/status-derivation.test.mjs`，
  说出旧字段禁用清单与首个兼容断言；原件落 `.../AC-STATUS-003/face-1/`。
- **回放钉 sha**：T004 与旧文件摘要的 sha256 复算一致；记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-legacy-reader`｜独立上下文｜写
  `.../AC-STATUS-003/consumer-readback.md`，说明旧消费者如何忽略新字段。
- **判据时点**：T004 与独立验收改完后。
- **现场来源**：本阶段第 4 步 T004 的兼容与 help 读回。

### 验收 4：AC-STATUS-004 物理投影接真实消费者并暴露动作

- **怎么验**：独立验收者用有 close plan 的失败与完成夹具跑 status 与
  `task-close status`，对比两个入口的物理动作；并读
  `current_close.domains` 与投影固定形状、`route_state` 归属。
- **测试数据从哪来**：`tests/contract/four-domain-close-status.test.mjs`、
  `tests/contract/light-close-confirm.test.mjs` 的 close plan 夹具、
  `core/task-close.mjs` 的只读返回。
- **怎样算通过**：按 `core/task-close.mjs` 与 `tools/cli/stage-runtime.mjs` 的两处读回；
  `current_close.domains` 由 `deriveCurrentCloseProjection` 产出且固定形状/旧测试
  不变；`current_close.domains.stage_quality` 按规格冻结字段清单可读，值来自既有
  `quality`/`quality_status`；`route_state` 在顶层由 T003/T004 产生；
  T004 用 T002 同一 `physical_input`
  只派生一次；失败步骤与下一步动作可读且只在投影一个分支产生；`next_action`
  与 `action` 同源等价；`task-close status` 透传同一动作；缺 `plan_ref/source_ref/actor`
  时动作 unknown + owner，不编造；旧 `.status` 与六态不变；无 plan/读失败/身份不足
  各按三态回。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-004/physical-status/`。
- **谁判**：未参与实现的 `p1-acceptance-verifier`。
- **什么条件停手**：动作出现两个生产者、物理输入与旧六态漂移、投影仍无消费者、
  `route_state` 改投影固定形状、`stage_quality` 缺冻结字段/值另算或
  `task-close status` 丢字段；
  回 T002/T004 原 writer；不改旧六态。
- **证明哪几条需求**：`R-01.1`、`R-02.1`、`AC-STATUS-004`。
- **真走一步**：陌生读者只读本卡与 `tests/contract/four-domain-close-status.test.mjs`，
  说出首读符号、首条 close 命令与期望；原件落 `.../AC-STATUS-004/face-1/`。
- **回放钉 sha**：T002/T004 交付文件逐个 sha256 复算；记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-close-reader`｜独立上下文｜写
  `.../AC-STATUS-004/consumer-readback.md`，核两个入口的动作一致。
- **判据时点**：T002、T004 与独立验收改完后。
- **现场来源**：本阶段第 2 步 T002 与第 4 步 T004 的物理读回。

### 验收 5：AC-STATUS-005 当前 build-code 行只剩一份规则

- **怎么验**：独立验收者先读改动前冻结的两份旧实现基线（无时间戳、替换行、
  多 Phase 行、两候选时间相同），再跑
  `npx --no-install vitest run tests/contract/status-derivation.test.mjs`
  合并后同夹具并读当前行选择源码。
- **测试数据从哪来**：`tests/contract/status-derivation.test.mjs` 的 facts 夹具、
  `tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`。
- **怎样算通过**：按 `tests/contract/status-derivation.test.mjs` 读回；合并后结果与
  冻结基线一致（行标识与顺序）；本地重复实现删除或只留包装；旧 status/phase
  测试不变红；所选导出在基线已存在。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-005/row-reference/`。
- **谁判**：未参与实现的 `p1-acceptance-verifier`。
- **什么条件停手**：偏离冻结基线、两份规则结果不同，或拿不出合并前基线；
  回 T001 writer。
- **证明哪几条需求**：`decision-log.md#L108`、`FR-STATUS-003`、`AC-STATUS-005`。
- **真走一步**：陌生读者只读本卡与 `tests/contract/status-derivation.test.mjs`，
  说出首条当前行测试与期望；原件落 `.../AC-STATUS-005/face-1/`。
- **回放钉 sha**：T001 交付文件逐个 sha256 复算；记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-row-reader`｜独立上下文｜写
  `.../AC-STATUS-005/consumer-readback.md`，核单一规则。
- **判据时点**：T001 与独立验收改完后。
- **现场来源**：本阶段第 1 步 T001 的行选择测试。

### 验收 6：AC-STATUS-006 证据维度与并发背景缺失即未覆盖

- **怎么验**：独立验收者用同一执行证据夹具跑
  `npx --no-install vitest run tests/contract/status-derivation.test.mjs`
  与公开 status，逐项删除既有身份、位置、时刻、输入、输出与并发依据；
  P1 不构造“有并发背景”正例。
- **测试数据从哪来**：`tests/contract/status-derivation.test.mjs` 的执行证据夹具、
  `tests/integration/vnext-delivery-close.test.mjs` 的真实回执夹具、
  独立验收者按原件自建的缺维度样本、当次 status 输出。
- **怎样算通过**：按 `tests/contract/status-derivation.test.mjs` 与公开 status 读回；
  完成项能指出既有字段的身份、位置、时刻与
  输入输出；删任一既有维度或并发依据时项不成立并给 owner/恢复条件；并发载体
  未确认时执行类项为 unknown/uncovered，不显示 complete；task 锁或孤立开始时间
  不作证明；不新增字段或第二份留证制度。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-STATUS-006/evidence-dimensions/`。
- **谁判**：未参与实现的 `p1-acceptance-verifier`。
- **什么条件停手**：缺维度仍显示完成，或用 task 锁冒共享资源证明，或把 P1 未验证
  的并发正例写成通过；回 T003/T004 writer；并发载体未确认保持未覆盖并写
  T009/运行 owner。
- **证明哪几条需求**：`R-01.1`、`R-02.4`、`AC-STATUS-006`。
- **真走一步**：陌生读者只读本卡与 `quality/evidence/recon/t008-code-recon.md`
  的执行证据段，说出首条缺并发依据的夹具与期望；原件落 `.../AC-STATUS-006/face-1/`。
- **回放钉 sha**：T003/T004 与夹具文件逐个 sha256 复算；记录到本 AC 的 `shasum.txt`。
- **下游角色**：同父兄弟 `p1-evidence-reader`｜独立上下文｜写
  `.../AC-STATUS-006/consumer-readback.md`，核未覆盖与 owner。
- **判据时点**：T003、T004 与独立验收改完后。
- **现场来源**：本阶段第 3、4 步的路线项与证据维度读回。

## 怎么验证？

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 当前行只剩一份规则 | T001 | RED | `npx --no-install vitest run tests/contract/status-derivation.test.mjs` 与 `nonzero` | `ORACLE-STATUS-ROW-SINGLE` 与 `quality/evidence/build-code/P1/evidence/T001-red.txt` |
| 当前行只剩一份规则 | T001 | GREEN | 同一命令与 `0` | 同一判定器与 `quality/evidence/build-code/P1/evidence/T001-green.txt` |
| 物理动作与投影输入 | T002 | RED | `npx --no-install vitest run tests/contract/four-domain-close-status.test.mjs` 与 `nonzero` | `ORACLE-CLOSE-ACTION` 与 `quality/evidence/build-code/P1/evidence/T002-red.txt` |
| 物理动作与投影输入 | T002 | GREEN | 同一命令与 `0` | 同一判定器与 `quality/evidence/build-code/P1/evidence/T002-green.txt` |
| 路线项读取 | T003 | RED | `npx --no-install vitest run tests/contract/route-completion-reader.test.mjs` 与 `nonzero` | `ORACLE-ROUTE-ITEMS` 与 `quality/evidence/build-code/P1/evidence/T003-red.txt` |
| 路线项读取 | T003 | GREEN | 同一命令与 `0` | 同一判定器与 `quality/evidence/build-code/P1/evidence/T003-green.txt` |
| 公开 status 暴露 current_close | T004 | RED | `npx --no-install vitest run tests/contract/status-derivation.test.mjs` 与 `nonzero` | `ORACLE-STATUS-SURFACE` 与 `quality/evidence/build-code/P1/evidence/T004-red.txt` |
| 公开 status 暴露 current_close | T004 | GREEN | 同一命令与 `0` | 同一判定器与 `quality/evidence/build-code/P1/evidence/T004-green.txt` |

- **测试面**：合同测试面已列；回归面为
  `npx --no-install vitest run tests/integration/vnext-delivery-close.test.mjs tests/contract/p8-closeout-consumers.test.mjs tests/contract/p8-closeout-close-gate.test.mjs`。
  不测浏览器：本 Phase 无 UI 写集；不测真实远端：物理夹具只在本机临时仓库。
- **负控**：每张卡的 RED 先保既有输入/旧基线；在隔离副本摘掉 T003/T004 的读取调用
  或删一份必需原件，原缺口/不完成断言必须红，恢复字节复绿；不把导入/收集失败
  当 RED。实现者夹具与验收者独立夹具分目录记录。
- **覆盖上限**：本 Phase 证据最多证本地 status 数据面与投影接线；
  不证真实整链、页面显示、下轮消费与并发正例/双制度。
- **失败怎么办**：目标断言失败回对应 Task writer；旧字段/公共行为变更停路径回
  lead；T002/T007 供件缺失保持未覆盖，其余安全工作继续。
- **风险**：status 读面新增物理/规划读面后变慢或抛错；影响是用户读不到状态。
  缓解是每域独立读取、缺件变缺口、旧字段不替换。回滚见下。
- **回滚**：T004 合入后若要撤上游，先撤 T004 的消费接线，再撤 T002/T003
  （或成组撤受影响 hunk），最后复跑旧公开 status 与对应收口入口；
  原 writer 只撤回受影响 hunk，保留其它改动、原输入与失败原件；
  基准为 `2c13947809e664eb2be483f981693ca81879d823` 与实现提交。
  最小可撤单元按 Task；回滚时限估计 60 分钟（未实测，由 lead 首次回退时回填）；
  无不可逆步骤与数据补偿（不适用：只读派生、无持久写入）；
  预演结论 `unavailable` — 本卡未改代码，无法真退；owner=build-code 实施者；
  恢复条件=实现提交后按本卡 hunk 回退并复跑旧 status 夹具。
- **持久状态恢复五问**：不适用 — 本 Phase 不写持久状态，只读派生。
- **补救与交接**：无法回滚时由 T008 原 writer/lead 修；承接人=lead；
  截止=本 Phase 结束前。
- **触发条件**：旧 status 读数变、旧字段消失、出现新公共命令/持久字段时回滚。
- **预演失败**：① `p1-acceptance-verifier` 在 T004 后读到物理域为未知，
  但用户点过 close；信号是 `physical_delivery.status` 与旧 fixture 不一致，
  停在 T002 的输入共享。② `p1-evidence-reader` 在 T003 后读到缺 T007 供件
  仍显示规划完成；信号是 `route_state.state` 为 complete，
  停在 T003 的缺件读法。③ `p1-legacy-reader` 在 T004 后看到旧 `quality` 形状改变；
  信号是旧测试断言失败，停在 T004 回滚到旧字段。

## 下一消费者拿什么继续？

- **下游**：T009/T010 使用 `current_close.route_state`、三域项、缺口与动作，
  在真实整链与故障原件交回后经同一 status 复验；
  P3 消费同一状态、动作与审查/验收分列字段做页面、路线与交接显示。
  残余/未闭环：T002 合同、T007 真实规划级供件、并发背景载体、T009 整链复验
  （路线子档已由 2026-12-15 lead 决定 3 关闭）；
  owner 与恢复条件见包 1 规格增量「未决」。没有下游时本行不成立；
  本 Phase 的下游是 `p1-downstream-reader`、T009/T010 与 P3。

## 派发预算

- **各次派发做什么**：本 Phase 写卡阶段已由 spec-maker 完成设计、Phase 与
  双路审；实施阶段按 run-phase 由 build-code 派 T001–T004 实现者，
  再派独立测试与代码审。
- **哪一段与谁并行**：本 Phase 内 T001 → T002 → T003 → T004 串行，避免共享
  读模块半成品污染门禁回执；与 P2 并行，不共享写集；与 P3 有先后（P3 依赖本 Phase）。
- **超过预算写理由**：本 Phase 不设固定总时长；若因 T002/T007 缺件追加
  核验，只核缺件路径，不停其它路径。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制；
  Phase 代码审一次，终末 single_round；不因缺 findings 重开整审。
  回读不计入派发预算。

## 本 Phase 自带判据小结

- **自己验了什么**：P1 提交 `6d7140b7a7a6d0ca9862b4d3fc999144054c51d6`（7 路径）的最终 gate `quality/evidence/build-code/P1/evidence/phase-gate-final.txt` 3 files / 278 tests / exit 0；独立测试 `p1-test` 在最终字节复跑同一 gate（`quality/tests/2026-12-15-025-p1-phase-gate.txt`）、声明回归的 vnext+close-gate 组合 35 passed（`2026-12-15-026-p1-regression.txt`）与 p8 的 `node --test` 11 passed（`2026-12-15-039-p1-p8-closeout-consumers-node-test.json`）；独立验收 `quality/evidence/build-code/P1/acceptance/index.json`：AC-STATUS-001 `pass`、AC-STATUS-002 `incomplete`（仅 route_state=complete leg；owner=T007/T009/运行 owner/lead）、AC-STATUS-003 `pass`、AC-STATUS-004 `pass`、AC-STATUS-005 `pass`、AC-STATUS-006 `pass`（P1 负例范围；并发正例 incomplete，owner=T009/运行 owner）。两轴（Standards/Spec）与两轮 OCR 已收束，主审 `quality/reviews/2026-12-15-p1-build-code-phase-review.md` 记 `delivery_surface: pass`（第 3/4 项同周期补件复核），不签 AC 验收。
- **没验什么 / 未验项**（类别、条件、owner）：T002 五要素合同（上游/资源，owner=T002 作者）；T007 真实规划级供件与冷读（上游/资源，owner=T007 作者）；T009 真实整链/故障/并发正例（下游/资源，owner=T009/运行 owner）；T010 规范落点与下一轮读取（下游，owner=T010）；L-02 验收证据字段接入（实现，owner=T003/T004）；C-04 无 closeout envelope 时的真实使用者/时刻/输出维度（下游，owner=T009/关闭 owner）；P3 页面显示（下游，owner=P3）。均保持 `incomplete`/`unknown`/`uncovered` + 具名 owner 与恢复条件，未写成通过。
- **审查与处置**：Standards 11、Spec 8、OCR #1 材料 2、OCR #2 9 与独立测试发现逐条处置于 `quality/reviews/2026-12-15-p1-findings-disposition.md`；lead 11 项裁定见 `quality/evidence/build-code/P1/lead-rulings-2026-12-15.md`（F7/F10/F11、pass set、normal 10/11 漂移、aggregateRouteState、L-02、C-04、AC-006 非执行项、p8 node:test 跑法）；原两轴/OCR、首审缺项、交付面补件与 step 9 capture 拒绝原件均保留，不重开审查周期、不追签。
- **规范同步**：P1 提交只含代码与测试文件（`tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、`runtime/stage/current-close-projection.mjs`、`core/task-close.mjs`、`tests/contract/*.test.mjs`），无 AGENTS/GLOSSARY/模块索引/域规则表/技能文档/图变更；按 norm-sync「无适用新变化写具名无变化与来源」记无变化，未写专业源/索引/经验。执行者未单独留 norm-sync 记录，本行由 lead 在 P1 收口按 `git show --name-only 6d7140b7` 核；如后续要求独立记录，由 p1-dev 按原规约补。
- **规则锚**：`quality/evidence/build-code/P1/version-anchors.md`；材料变更影响：本小结只记 P1 收口结论与判据，不改 spec/AC/写集；当前绑定见 decision-log「规格合并与 Phase 合同（当前唯一绑定）」。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#实现设计（全局权威）`（已并入共享 spec；合并时快照 sha256 `343a9297…`，当前字节以 spec 定稿为准）。
- **写入集**：`tools/cli/stage-runtime.mjs`、`runtime/task/delivery-claims.mjs`、`runtime/stage/current-close-projection.mjs`、`core/task-close.mjs`、`tests/contract/status-derivation.test.mjs`、`tests/contract/four-domain-close-status.test.mjs`、`tests/contract/route-completion-reader.test.mjs`。
- **依赖**: none
- **消费者**: status/closeout 调用者、T009/T010、P3。
- **gate_cmd**: `npx --no-install vitest run tests/contract/status-derivation.test.mjs tests/contract/four-domain-close-status.test.mjs tests/contract/route-completion-reader.test.mjs`。
- **oracle**: ORACLE-STATUS-SURFACE（断言位置=人读协议＋判者 p1-acceptance-verifier：按「这一 Phase 怎么验收？」读公开 status 输出与测试回执，逐项核六条 AC）。
- **evidence_path**: planned: `quality/evidence/build-code/P1/phase-evidence.json`。
- **STOP**: 当公开 status 读面把缺证据、旧路或部分完成显示为完成，或新增公共命令、持久字段、完成账时，停该路径并回 P1 设计作者/lead；修好后只定向复验受影响 AC；T002/T007 供件缺失保持未覆盖，不停其它路径。
- **覆盖 AC**: AC-STATUS-001、AC-STATUS-002、AC-STATUS-003、AC-STATUS-004、AC-STATUS-005、AC-STATUS-006。
- **Done**: 2026-12-15 按 lead-rulings 带缺口交付：P1 提交 `6d7140b7a7a6d0ca9862b4d3fc999144054c51d6`；最终 gate `quality/evidence/build-code/P1/evidence/phase-gate-final.txt`（3 files / 278 tests / exit 0）；独立验收 `quality/evidence/build-code/P1/acceptance/index.json`：AC-STATUS-001 `pass`、002 `incomplete`（仅 route_state=complete leg；owner=T007/T009/运行 owner/lead）、003 `pass`、004 `pass`、005 `pass`、006 `pass`（P1 负例范围；并发正例 incomplete，owner=T009/运行 owner）；主审 `quality/reviews/2026-12-15-p1-build-code-phase-review.md` 记 `delivery_surface: pass`（第 3/4 项同周期补件复核）且不签 AC；T002/T007/T009/T010/P3 与 L-02/C-04 等按 lead-rulings 保留 incomplete/未覆盖，详见下「本 Phase 自带判据小结」；未写 pass 的项不得被下游或终末补签。
