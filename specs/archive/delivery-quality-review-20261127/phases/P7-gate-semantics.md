agent: p7-gate-semantics
dispatched_at: 2026-11-28T13:51:38+08:00
designer: p7-gate-semantics

# Phase P7 — 门禁只认执行事实：查见未留痕就退非零，判据读行为差异

本文件写给 P7 开发写主 `p7-gate-dev`、独立审查者、独立测试者与末验读者。
读完要能对六处机制各自指出：改哪个真实文件、改前退什么、改后退什么、谁用真实输入判。
本卡只写 P7 增量；全局目标与十八条验收仍归 `spec.md`。
RED 是改前目标断言失败，GREEN 是同一断言改后通过。
FR 是功能需求编号，AC 是验收判据编号；本卡只挂 `FR-GATE-001` 与唯一注册的 `AC-GATE-001`，六组读数都在这一条下。
G-2 是纯文档无新行为时的诚实替代，不是豁免验收或伪造 RED。
TCR 是测试变更请求：旧断言、新断言、此前 RED 证据与独立审查引用缺一不可。
unavailable 是外部条件客观不存在，必须写谁能提供与何时能给。
incomplete 是本可做但本轮没排上，必须写约定时点。
包表指 `decision-log.md` 包条目里「这个包包含哪些需求」两列表。
本卡列出包十五全部 15 行：承接第 1、2、3 行，其余 12 行逐行标归属（P8／P9／P10）。

## 哪些节必须写，哪些可以省？

本卡保留实施、六处改动与独立验收所需正文，删除写作脚手架。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 六处机制的改前/改后与开工就绪表 |
| 这一 Phase 怎么验收？ | written | 六组验收各写六件，逐组有反向行为 |
| 本 Phase 服务哪些需求与意图？ | written | 包表 15 行四列，逐行抄原文与意图 |
| 为什么现在做，依据是什么？ | written | 六处现状代码行、P6 只设计未落码、用户原话 |
| 开始前读什么？ | written | 包表、规格、既有卡与六处代码锚 |
| 每个文件由谁改，先做什么？ | written | 精确路径、唯一写主与跨 Phase 写序 |
| 怎么验证？ | written | 六组 RED/GREEN、夹具来源、负控与恢复 |
| 下一消费者拿什么继续？ | written | 读取器、具名退出原因与未闭环项 |
| 验收 Phase 才能做的检查 | 删除 | 本 Phase 不是末验 Phase；末验归属见「未决事实」 |
| 每张任务卡怎么写？ | written | 六张卡：退出码、聚合、就绪、末门、差集、预算 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同与覆盖 AC |
| 派发预算 | written | 写卡、夹具、实现、审查与测试的派发边界 |

## 这一 Phase 交出什么？

任何人跑一道门，都能从退出码与 stdout 读出「查到了什么、为什么非零」；
不再出现查见未留痕、未取得、unavailable 或空输出却退 0 的情况。

- **本 Phase 结果**：六处机制各有一处真实代码改动与一条具名非零退出原因。
  改前同一输入退 0 的两处，改后退非零；本该退 0 的全留痕输入仍退 0。
  门禁的通过判据不再由字符串包含、标题计数或文件存在产生。
  对应原问题/FR：`FR-GATE-001`；`decision-log.md:1223-1226`、`:1231`。
- **非目标**：不改产品承诺、不改 `spec.md` Appendix A、不改索引、不改其它 Phase 卡。
  不新建第二套步骤账本、证据权威或调度器。
  不重做其它任务的历史产物；历史原件只读保留，缺口逐条记。
  不把预算改成硬杀上限：预算仍是观察信号，超限要留下具名决定，不自动判死。
- **改动前**：`check-stage-steps.mjs` 的退出码只读 `gap_codes` 与 `skill_binding`
  （`:999-1016`、`:2832`、`:2837`），步骤判断为未留痕、未判定或 unavailable 时仍可退 0；
  任务一那类输入跑了 145 次，输出写着十二步全 unavailable，退出码 0（`decision-log.md:1223`）。
  `step-coverage.mjs` 算出了 `steps_unattested`（`:138-142`）却不用它挡
  （`:157` 的 `blocked` 只读 `declaredMissing`），而 `declared` 只收带 `skill` 的行（`:133`），
  表复制时丢一列就把分母缩成零。`run-checks.mjs` 的就绪门只 `existsSync` 收据与输出
  （`:752-772`），不读输出内容；录制侧 `stage-runtime.mjs:1391-1475` 也不看 stdout 字节。
  `delivery-claims.mjs` 的 `declaredGateCoverage` 注释逐字写着
  「A non-empty difference is a reported fact; it never becomes a failure gate and never
  changes an exit code」（`:689-691`），门覆盖差集算了但从不拦。
  末道门禁在归档卡里是 17 条中文字符串与计数
  （`specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`），
  002/003 两份输出是 0 字节仍退 0。
  `main-agent-cost.md` 只写不读：`tools/cli/measure-main-agent-cost.mjs:703-758` 写账本，
  `runtime/` 与 `tools/` 里没有读 `phase_budget`、`acceptance_cost_total` 或该账本的消费者，
  预算分支写了没有真实走过。
- **改动后**：六道门各自满足同一句话——查到就非零，通过要有非空行为读数。
  一处退出码（步骤声明门）、一处聚合判定（阶段留痕）、一处录入门（就绪探针）、
  一处末门（验收读回）、一处差集（门覆盖）、一处分支（阶段成本）。
  每道门的 stdout 都打印逐项结果与具名原因，空输出不再可能被当成通过。
- **与相邻 Phase 的边界**：P1 交回 `check-stage-steps.mjs` 当前字节与声明技能增量；
  P6/T014 交回 `check-phase-acceptance.mjs` 与末验消费位的设计。
  本 Phase 是这两处的写主：退出码语义与六件读取器都由本卡实现，
  P6 卡相应条目改为消费，改卡由 lead 另派、不在本卡写集。
  P2–P5 交回派发、审查、角色与总结方法；本 Phase 不改它们的正文。
  P8–P10 读本卡的 `step_gate`、具名退出原因与读取器命令，不另建门。
- **主要风险**：把「查到就非零」做成对所有历史材料也非零，导致首卡入口与就绪探针全线失败。
  选中路径是按真实范围判：`--step=N` 只判该阶段第 1 至 N 步，阶段级判定只由不带 `--step`
  的运行给出；历史原件只读不重判。替代路径是全报告一刀切非零，实现更简单，
  但会让开工就绪与首卡读取在开工第一天就不可用，等于把门改成墙。
- **下一步**：`p7-gate-reader` 与 `p7-cost-reader` 按六组验收逐组判；
  `p7-gate-dev` 按六张卡落盘；末验读者按本卡「下一消费者拿什么继续？」接手。
- **动手前必读**：`decision-log.md:1200-1233` 的包十五全文（含 15 行表）；
  `decision-log.md:509-544` 的包七（同义旧行与 145 次记录）；
  `spec.md#Appendix A — 验收判据（唯一权威）`；
  `phases/P6-parallel-goals-and-closeout.md:315-320` 的 V4-8/V4-9；
  `tools/cli/check-stage-steps.mjs:1995-2075` 与 `:2825-2845`；
  `runtime/task/step-coverage.mjs:110-176`；
  `tools/cli/run-checks.mjs:616-790`；
  `tools/cli/stage-runtime.mjs:1391-1475`；
  `runtime/task/delivery-claims.mjs:689-760`；
  `specs/Principles/enforcement.md#1-p-002-机制必须有执行时的强制点`、`specs/Principles/acceptance.md#1-p-004-不许假绿`、
  `specs/Principles/acceptance.md#2-p-005-验收必须写六件`、`specs/Principles/enforcement.md#2-p-007-不许补录`。
- **未决事实**：`spec.md:1193-1199` 的 `AC-GATE-001` 与 `:679` 的追踪行是本卡唯一注册的验收与判定器；
  六组读数都写在同一 `AC-GATE-001` 下，不另立 AC 编号。
  `phases/index.md` 的 P7 行已写：依赖 P6、consumer `P6/T014 末验`，写入集逐条取自本卡写入集字段。
  本卡机器字段与索引行逐字对齐依赖与 consumer；索引行由索引作者按本卡重排，本卡不自改索引。
  P6 卡的末验声明是 T014 在 P10 交付之后读 P7–P10 的交付（索引 P6 行同此）；本卡只按该声明对齐，不改 P6。
  任务一、二、五的真实原件都可读，根是
  `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/`（注意路径是 Hugh/Hugh，不是单层 Hugh）：
  任务二 13 份 readiness.v1 在 `delivery-quality-code-20261124/quality/tests/`，
  任务五 002/003 在 `delivery-quality-acceptance-20261126/quality/evidence/gate-results/`。
  夹具只是同形复制，原件与夹具分列并各自标路径，不再记 unavailable。
  步骤判断为「不适用」不算留痕：默认阻塞并单列 `not_applicable`；
  **全 N/A 阶段一律退非零，不设退 0 出口。**
  理由：要求原文是「只有全部步骤有留痕才允许退 0」，全 N/A 显然不是全部留痕；
  给它开一个退 0 的口子，就是让进程门禁在「没留痕」的情况下放行，与要求直接冲突。
  真出现全 N/A 的 Phase 时：记 `not_applicable_stage`、退非零、在报告里点名，
  由 `lead` 与用户决定这个 Phase 算不算完成——**判定权在人，不在退出码**。
  `lead` 具名 `not_applicable_decision_ref` 只改报告里的原因码与措辞，不改退出码。
  本任务当前没有全 N/A 的 Phase，这条分支暂时用不上，代码里只留判定。
  不得把 `not_applicable` 改写成已留痕或 completed 过关，发现即停并回 `lead`。
  T017 的 `every` 会翻掉两份既有用例，按 TCR 走；两文件不在 AC-INTENT-002 已获批清单，
  若被判定冻结则停 T017 并回 `lead`。
  `stage_gate_ref` 的存放位置＝既有 capture 文件（`quality/tests/<id>-stage-gate.json/.output`）
  加 `report.step_gate.stage_gate_ref` 字段；不新增账本、不扩 facts 字段。

### 开工就绪表

开发只在前序供件可读、索引 P7 行已写、六份改前原件可取时开工。
两条机器项都必须是会产出非空 stdout 的只读命令；本卡不接受 `test -r` 一类无输出探针。

证据路径除注明外都在 `quality/tests/` 下。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `p7-readiness-git.output` | 机器 | `p7-gate-dev` |
| `node --version` | 0 | `p7-readiness-node.output` | 机器 | `p7-gate-dev` |
| 人工读六处改前原件并抄行号 | 六份行号与「改动前」逐条一致 | `quality/evidence/p7/baseline/readback.md` | 人 | `lead` |
| 人工核任务根与索引 P7 行 | 任务根可读、索引行 consumer 与依赖逐字一致 | `quality/evidence/p7/index-integration.md` | 人 | `lead` |
| 首卡命令见下方代码块 | 读到 skill 指针、step_slug，且 `step_gate` 行可读 | `quality/evidence/p7/readiness-first-card.md` | 人 | `lead` |

首卡命令：

```
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=<任务根> --material-root=<材料根> --commit=<真实 HEAD>
```

这条命令在改后仍是读取动作，但退出码同时受步门约束：
它只判 build-plan 第 1 至 6 步，前五步没有留痕时退非零并点名。
退出 0 只证这六步留痕齐全，不证阶段留痕，也不证步骤语义正确。
证不出时记 unavailable 与 owner，不拿读取成功冒门通过。

### 首个公开入口、首读符号与首改路径是什么？

公开入口仍是 `check-stage-steps.mjs --stage=<阶段> --step=<步> --card` 的只读投影。
首读符号是 `runStageStepsCheck` 返回的 `stages[].steps[].judgment`，
本卡新增的机器投影是 `step_gate`；两者同源，不另算一遍。
首改路径是 `tools/cli/check-stage-steps.mjs` 的退出段（`:2825-2845`），
首加断言是 `step_gate.exit_code`；改前只读 `gap_codes`。
这些指针只定读取起点，不证明实施或验收完成。

## 这一 Phase 怎么验收？

六组验收分别判六处机制，互不代签；每组按六件写。
AC-GATE-001 的判决是六组全部通过才通过：任一组 fail 或 incomplete，AC 记 fail 或 incomplete，
并写进 `quality/evidence/p7/gate-semantics/summary.json` 的 `groups[].verdict` 与 `ac_verdict`。
六组统一：改前基线或改前读数取不到时，该组记 incomplete（不记 pass），owner 与恢复条件写证据表。
验收活动总额 175 活动分钟：六组 20+25+25+30+20+25＝145，共享准备 15，重试预留 15。
外部审查与真实任务根等待另列，不混进活动总额。

- `acceptance_cost_total=175 active_min`
- `phase_budget={soft_min:175,hard_min:350,variance_threshold:1.5,source:provisional}`

非 UI 不适用：写集只有 CLI、runtime 模块、方法正文与测试，没有页面、路由、组件或样式。
命令退出 0、文件存在、数标题或字段个数都不作通过判据。

### 验收 1：步骤声明门查到就退非零（包十五第 1 行）

对应 `AC-GATE-001` 的第一组读数，只证任务 1 的退出码语义与范围规则。

- **怎么验**：真实命令，同一夹具两次运行。
  改前件用 `git show <基线提交>:tools/cli/check-stage-steps.mjs` 落一份只读副本，
  改后件用工作树当前文件；两次都跑同一份夹具与同一 argv。
- **测试数据从哪来**：十一份受控夹具由 `p7-fixture-maker` 造，落
  `quality/evidence/p7/fixtures/`，每份都带来源行号。
  夹具 A 抄任务一形状：同一阶段 12 步全 `state=unavailable`、0 完成。
  形状来源是 `decision-log.md:1223` 与 `phases/P6-parallel-goals-and-closeout.md:319`。
  任务一根目录可读：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-foundation-20261122`；
  但那次 145 次运行的具体捕获不在根内，按 `decision-log.md:1223` 的记录形状造夹具 A，
  夹具与原件分列，不拿夹具冒原件。
  夹具 B 是 12 步全留痕：6 步已完成、6 步已留痕。
  夹具 C 是同阶段第 1 至 3 步已留痕、第 4 步未留痕，用于判范围。
  夹具 A2 是 1 步 completed＋11 步 unavailable（skill 列有值），用于判「部分未留痕」也不放行。
  夹具 A3 是 11 步 completed＋1 步 `not_applicable`，用于判不适用不算留痕。
  夹具 A4 的步骤表读不到定义（阶段 `definition=unavailable`），用于判整阶段读不到定义。
  夹具 C2 在夹具 B（build-code 12 步全留痕、第 12 步是 closeout）上只跑
  `--stage=build-code --step=6 --card` 一次，不留无 `--step` 的全阶段回执，用于判收口。
  夹具 A5 是**全 N/A 阶段**（每步 `not_applicable`），带 `lead` 的
  `not_applicable_decision_ref`；夹具 A6 同形但没有 ref。两份成对，给 V1-14 用。
  夹具 E1 是一份**没有 `step_gate` 字段**的捕获 JSON（由改前件产出，原样保留）；
  夹具 E2 是同形捕获但带 `step_gate`。两份给 V1-13 的消费端判法用。
- **怎样算通过**：下面十四个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V1-1：夹具 A 在改前件（旧二进制）上退 0，且报告里没有 `step_gate`——这是**改前对照读数**，
  允许退 0，但不作为门通过证据；改后件必须产出该字段（见 V1-13）。
  V1-2：夹具 A 在改后件上退非零，`--json` 的 `step_gate.blocking` 逐条含这 12 步的
  `stage／step_id／step_slug／judgment`；只读 stdout 文字判不合格。
  V1-3：夹具 B 在改后件上退 0，`step_gate.pass_set` 等于 `["已完成","已留痕"]` 这个集合，
  `step_gate.blocking` 为空；不读 stdout 子串。
  V1-4：夹具 C 用 `--step=3` 退 0、用 `--step=4` 退非零；两次的 `step_gate.in_scope`
  分别等于 1..3 与 1..4 的步号集合，且 `step_gate.stage_level_judged=false`。
  V1-5：把 `--step=3` 的退 0 当阶段通过证据，判不合格；阶段通过只能来自无 `--step` 的运行。
  V1-6：夹具 C2 上 `closeout` 步判未留痕并点名 `stage_gate_ref` 缺失；
  补一份无 `--step` 的全阶段回执后转通过。件：`v1-6-c2-closeout.json`。
  现在跑不了的原因与等什么：C2 要先从夹具 B 造出「只有 `--step=6` 回执」的形态，
  回执必须由真实入口产生；任务根未 bootstrap 时记 incomplete，等任务根可用后录一次再判。
  V1-7：夹具 A2 退非零，`step_gate.blocking` 含那 11 步；只 1 步完成不足以放行。
  V1-8：夹具 A3 退非零，`step_gate.not_applicable` 点名那一步；不适用不算留痕。
  V1-9：夹具 A4 退非零，`step_gate.definition_unavailable` 含该阶段与 `definition_error`；
  四条定义不可用路径（`:1877`、`:1894`、`:1941`、`:2072`）各造一份，四份都要点名，
  只抓一支判不合格。
  V1-10：`--stage=nope` 与 `--bogus-flag` 各跑一次，改后都退 2 并具名
  （`未知阶段`／`不支持参数`）；改前实测退 0，是这组要复现的假绿。
  件：`v1-10-invalid-args.json`（两份 argv 与两个 exit 都在里面）。
  V1-11：`workflow_steps: []` 与「所选阶段无步」两种空报告退非零，
  `step_gate.empty_scope` 非空；空报告不得退 0。件：`v1-11-empty-scope.json`。
  V1-12：`closeout` 的 `stage_gate_ref` 指向既有 capture（`quality/tests/<id>-stage-gate.json`），
  可读、`argv` 不含 `--step`、材料摘要与当前一致；三项缺一判未留痕。
  件：`v1-12-stage-gate-ref.json`（三项各一负例）。
  V1-13：把改前件的捕获（无 `step_gate`）当**当前门输入**喂给 closeout／消费端，退非零并点名
  `missing-step-gate`；「同输入」指同一个消费端命令与同一份材料，改后件产出的报告带
  `step_gate`，在**同一消费端**下通过——不是拿无字段旧件重跑一遍。
    V1-14：全 N/A 阶段两份对照——有 `lead` 的 `not_applicable_decision_ref` 时**仍退非零**（只在报告里点名 `not_applicable_stage`），缺 ref 也退非零；
  `step_gate.not_applicable_stage` 非空且不进 `pass_set`；缺 ref 时退非零。
  全 N/A 与「已留痕」是两种状态，都不进 `pass_set`；退出码一律非零，不另开口子。
  根本没做：没人跑、把**改前件**（无 `step_gate`）当门输入 → 判 fail（V1-13，`missing-step-gate`）；
  没人留痕、12 步全 unavailable → 判 fail（V1-2）；空报告 → 判 fail（V1-11）；
  传错参数 → 判 fail（V1-10，退 2）。
  改前件退 0 只是 V1-1 的对照，不是「缺字段也算过」。
  反向行为三条：只改输出文本不改退出码，判不合格；
  把「已留痕」也判成失败，判不合格；把 `--step` 缩到 1 绕过前面的暗步，判不合格。
- **证据是哪一份**：`quality/evidence/p7/gate-exit/` 下**十四份，与 V1-1 至 V1-14 一一对应**：
  `v1-1-before.json`、`v1-2-after.json`、`v1-3-all-traced.json`、`v1-4-scope.json`、
  `v1-5-stage-from-step.json`、`v1-6-c2-closeout.json`、`v1-7-partial.json`、
  `v1-8-not-applicable.json`、`v1-9-definition-unavailable.json`、
  `v1-10-invalid-args.json`、`v1-11-empty-scope.json`、`v1-12-stage-gate-ref.json`、
  `v1-13-missing-step-gate.json`、`v1-14-all-na.json`。
  夹具 A…E2 是这些读数的输入，单独放 `fixtures/`，不与读数混。
  每份含 argv、cwd、exit、stdout、stderr、执行时点与执行者；
  由判定者执行时产生，实现者补录的不算（`specs/Principles/enforcement.md#2-p-007-不许补录`）。
- **谁判**：`p7-gate-reader`，由 `lead` 指定，未参与 T016 与夹具制作。
  它按上面同一组命令重放，结论写进十四份原件与一张逐条表。
- **什么条件停手**：基线提交不可读 → 该读数记 unavailable 并写 owner。
  同一夹具两次退出不同 → 停该条，先查环境与夹具身份。
  要改 `convergenceExitCode` 的 `gap_codes` 语义才能实现 → 停，那属 P3 已裁决面，
  回 `lead` 另裁，不顺手改冻结表。

### 验收 2：聚合门读每阶段留痕，不缩分母（包十五第 2 行）

对应 `AC-GATE-001` 的第二组读数，只证任务 2 的 `declaredStepCoverage` 判定。

- **怎么验**：真实模块加真实报告输入。用夹具 D 跑
  `node tools/cli/run-checks.mjs --task-path=<夹具任务根>`，读退出码与 `coverage.declared` 行名；
  再直接调 `declaredStepCoverage` 读四个字段：`declared`、`steps_unattested`、`exit_code`、
  分母 `declared_steps`。
- **测试数据从哪来**：夹具 D 由 `p7-fixture-maker` 造：一个阶段 12 行全部
  `state=unavailable`，且这些行的 `skill` 字段为空（模拟步骤表复制时丢列）。
  夹具 D2 同 D 但 1 步 completed＋11 步 unavailable（skill 为空），用于判「1 步完成」也不能把阶段算留痕。
  夹具 D3 是 11 步 completed＋1 步 `not_applicable`（skill 有值），用于判不适用不算留痕。
  夹具 E 每行有 `skill` 且 12 步全 `completed`。
  两份都落 `quality/evidence/p7/fixtures/`，来源是 `step-coverage.mjs:133`、`:138-142`、`:146-157`。
  真实件取本任务 `facts.jsonl` 与当前材料根，只读。
- **怎样算通过**：下面九个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V2-1 夹具 D 在改前件上退 0；改后件退非零。
  V2-2 改后的 `declared` 逐行列出这 12 步的 `source#step_slug（state）`，
  不只给一句「未取得具名缺步原因」。
  V2-3 `steps_unattested` 含该阶段与步数，且 `exit_code=1`。
  V2-4 分母不缩水：丢 `skill` 前后 `declared` 里的步骤身份集合（`stage`＋`step_slug`）相等，不是只比计数；少一项判不合格。
  V2-5 夹具 E 退 0，`steps_unattested` 为空。
  V2-7 夹具 D2 退非零：`attested` 必须是整阶段每步 completed，不能 `some`；
  「1 步完成＋11 步暗」不进留痕，`blocking` 点名 11 步。
  V2-8 夹具 D3 退非零：`not_applicable` 单列进 `not_applicable_steps` 并进阻塞；
  它不算留痕，也不许改写成已留痕。
  V2-9 阶段 `definition_status==="unreadable"` 时 `definition_unavailable` 非空且 blocked，
  不允许「读不到定义」空过。
  V2-6 `run-checks` 与 `core/task-close.mjs:1318-1352` 读同一个
  `declaredStepCoverage`；close 面未在真实任务根上跑时该条记 incomplete 并写 owner，
  不拿单元断言冒 close 已拒绝。
  反向行为：把 `skill` 缺失当「无声明步骤」；只加计数不进 `blocked`；
  把 `attested` 写回 `some`；把 `not_applicable` 当 completed；用第二处实现算同一事实。
  根本没做：没人跑 coverage、报告没有 `workflow_steps` → 判 fail（输入错误，不是 pass）；
  有报告但 scope 为空 → 判 fail（空 scope 不放行）。
- **证据是哪一份**：`quality/evidence/p7/aggregate/` 下
  `fixture-d-before.txt`、`fixture-d-after.txt`、`fixture-e-after.txt`、
  `denominator-readback.json`；每份含 argv、exit 与相关字段原文。
- **谁判**：`p7-gate-reader`，未参与 T017。
- **什么条件停手**：`run-checks` 读不到夹具任务根 → 记 unavailable 与 owner。
  需要改 `core/task-close.mjs` 才能让消息点名 → 停；
  `declared` 直接换成阻塞集后现有 close 消息就能点名，先按这条走，改 core 回 `lead` 另裁。

### 验收 3：就绪门探针必须真输出（包十五第 3 行）

对应 `AC-GATE-001` 的第三组读数，只证任务 3 的录制与读取两侧。

- **怎么验**：两侧各跑一次真实入口。
  录制侧用 build-code 入口对夹具 R1 跑一次就绪录制；
  读取侧用 `node tools/cli/run-checks.mjs --material-root=<夹具材料根> --stage=build-code`
  读同一份原件。
- **测试数据从哪来**：夹具 R1 由 `p7-fixture-maker` 造一份 `readiness.v2` 原件：
  1 条探针 `test -r README.md`、expected 0、exit 0、`status=pass`，
  `output_ref` 指向一份 0 字节输出，收据齐全。
  形状来源是 `decision-log.md:1225`（任务二 13 份全 pass、探针只有 test -r、输出 0 字节）。
  真实原件可读：任务二 `delivery-quality-code-20261124` 的 13 份 readiness.v1，
  路径 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-code-20261124/quality/tests/2026-11-26-008-readiness-p13.json` 等；
  其中 `test -r` 探针的 `.output` 都是 0 字节，status 仍是 pass。夹具 R1 只抄这份真实形状，不另造。
  夹具 R2 是同形状但探针为 `git rev-parse --show-toplevel`、stdout 非空，且输出内容
  含探针读到的真实路径（绑定探针主张，不只是非空白）。
  夹具 R3 是一张就绪表，唯一机器行是 `date +%s`：它在只读允许清单内、有非空输出、
  但整表没有任何探针读声明目标（`echo ok` 会被允许清单先拒，到不了判据）。
  这样 R3 能走到 `readiness.no-target` 这一步。
- **怎样算通过**：下面六个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V3-1 夹具 R1 在改前件读取侧退 0；改后件退非零，
  点名 `readiness.empty-output` 与该阶段。
  V3-2 录制侧对夹具 R1 拒绝写 pass 原件，错误里带探针、阶段与 owner。
  V3-3 夹具 R2 录制与读取都退 0，且原件里能看到输出字节数与内容摘要。
  V3-4 读取侧读的是输出文件内容，不是 `existsSync`：把输出改成只剩空白字符也要非零。
  V3-5 夹具 R3 在改后件上退非零并点名 `readiness.no-target`：每张就绪表的机器项至少
  一条要读一个声明目标（路径或 git 仓库事实），整表零目标不算就绪；单行是否带目标不逐个强制。
  V3-6 用任务二真实 13 份 readiness.v1（路径见「测试数据」）在归档材料只读副本上跑：
  它们缺 `output_sha256`，记 `unavailable`（只读、不重判）；
  再把其中一份复制到本任务材料根并删掉摘要，同一命令给 `readiness.missing-digest` 并非零。
  两份输入都要有，二者不得混写。
  现在跑不了的原因与等什么：任务二材料根当前可读，但「只读副本材料根」要先建出来；
  建不出时只跑本任务材料根那一半，归档那一半记 incomplete，等只读副本目录可用。
  反向行为：用「命令里含 test -r」的字符串黑名单来拒；只查文件存在；把输出字节数写进
  判据却不读内容；只要求非空白而整表零目标。四条都判不合格。
  根本没做：探针没跑、`output_ref` 不存在或 0 字节 → 判 fail（`empty-output` / 缺回执）；
  整表一条机器项都没有 → 判 fail（`readiness.no-machine-row`）。
- **证据是哪一份**：`quality/evidence/p7/readiness/` 下
  `before.txt`、`after.txt`、`record-refusal.txt`、`good-probe.txt`、`blank-output.txt`；
  0 字节被测件放 `quality/evidence/p7/fixtures/readiness-empty.output` 并标注「被测对象，不是证据」。
- **谁判**：`p7-readiness-reader`，未参与 T018。
- **什么条件停手**：真实 build-code 入口在当前任务根不可跑（任务根未 bootstrap）→ 记 unavailable，
  owner＝`lead`，恢复条件＝任务根可用后重放同一夹具。
  需要改 `phaseReadinessRows` 的列表形（表仍是五列）→ 停，回 `lead`。

### 验收 4：末道门禁读内容，不读字符串与计数（包十五第 2 行）

对应 `AC-GATE-001` 的第四组读数，只证任务 4 的两面读取器：单卡六件与全 AC 读回。

- **怎么验**：先跑改前件：把归档卡
  `specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`
  的 `gate_cmd` 原文落成证据区里的只读副本，对夹具 G 运行。
  改前件不再依赖归档卡可执行：原文将由 T019 第一步存为 `retired-17-gate.txt`，改前读数用它；
  副本写出前该读数记 incomplete。
  再跑改后件 `node tools/cli/check-phase-acceptance.mjs --final --ac=<夹具读回表>`。
  `--final` 面分两种行判法：机器验收行读回执（argv、exit_code、stdout_ref、executed_at），
  人读验收行读独立判者、原始读回与具体反例，不套 pass↔退出 0。
  应验 AC 集合由读取器当场从 `spec.md` Appendix A 取得，`--ac` 表只作证据表，不得缩集合。
  最后跑单卡面：`node tools/cli/check-phase-acceptance.mjs --phase=phases/P7-gate-semantics.md`。
  另跑终末风险接受面：对 `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality`，用一条真实答复原件跑三次——答复与该 finding 的定位项同源（放行）、答复真实但定位项是同一审查里的另一条 finding（拒绝）、两条 `accepted_risk` 共用同一 `reply_ref`（拒绝）。
- **测试数据从哪来**：夹具 G 抄任务五末道门禁的 17 条判据形状，改成一张 17 行 AC 读回表：
  其中 002、003 两行的证据指向 0 字节文件，其余行只有编号与链接、没有回执与判者。
  形状来源是 `decision-log.md:1224` 与归档卡 `:918`。
  真实原件可读：任务五 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-acceptance-20261126/quality/evidence/gate-results/2026-11-27-002-build-code-p9.json`
  与 `2026-11-27-003-build-code-p9.json`；两份 `exit_code=0`、`output_bytes=0`，
  对应 `quality/tests/2026-11-27-110-build-code-p9-gate.output` 与 `…-111-…-gate-final.output`
  都是 0 字节。夹具 G 抄这两份真实形状；G2、H 是受控件，标明派生。
  夹具 G2 同 17 行，每行都有回执 JSON，但 2 行 `exit_code=1` 却写档位 pass，用来判判决与行为不符。
  夹具 H 同 17 行，回执齐全、档位与退出码一致、判者具名、`executed_at` 在本阶段窗口内。
  夹具 H2 把其中一行换成「只能人读」的 AC（如 `AC-CLOSE-001`）：只给独立判者、原始读回与
  具体反例，没有 argv 与退出码；用于 V4-7 与 V4-8。
  夹具 G3 在夹具 H 上删掉一行未通过的 AC，用于 V4-9 的缺项负例。
  单卡负控两份：P7 本卡副本删掉「谁判」一件；另一份把「怎么验」的指针换成不可执行句子。
- **怎样算通过**：下面十一个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V4-1 夹具 G 在改前件上退 0（复现假绿）；改前件就是删除动作保存的 `retired-17-gate.txt`
  只读副本，用 `node` 直接跑，不依赖归档卡还能不能执行。
  现在跑不了的原因与等什么：这份副本要先由 T019 第一步写出并核 sha256；
  写出前 V4-1 记 incomplete，不拿归档卡现场顶替。
  V4-2 夹具 G 在改后件上退非零，`--json.rows[]` 逐行给 `id／verdict／reason`：
  002、003 为 `empty-output`，无回执行 `no-receipt`；只读 stdout 文字判不合格。
  V4-3 夹具 G2 退非零，那 2 行为 `verdict-mismatch`（档位与退出码不符），其余行通过。
  V4-4 夹具 H 退 0，`rows[]` 每行有 `argv、exit_code、output_ref、executed_at、judge`；
  任一行 `executed_at` 早于本阶段开工给 `stale-receipt` 并退非零。
  V4-5 单卡面：P7 本卡退 0；删「谁判」副本给 `no-judge`；指针换成不可执行句子的副本给
  `no-pointer:怎样算通过` 一类具名原因并退非零。
  V4-6 读取器 stdout 为空或只有汇总一行时退 2，不冒通过。
  V4-7 夹具 H2 的人读行通过：只给独立判者、原始读回与具体反例，没有 argv 与退出码；
  把它按机器行要求回执、或给机器行只填判者结论，都判不合格。
  V4-8 人读行缺独立判者（判者是实现者、只有「已确认」一句、或没有可回读原件）时给
  `human-judge-missing` 并退非零。
  V4-9 夹具 G3 缺一行未通过的 AC 时，读取器按 Appendix A 的应验集合给 `ac-missing:<编号>`
  并退非零；多出未注册编号给 `ac-unknown`；同一编号两行给 `ac-duplicate`。
  V4-10 终末风险接受的同对象正例：`risk_acceptances[]` 里的答复原件 `decision === "accept-risk"`，
  且 `material_refs` 含一条「本次审查原件路径 + `#<finding_id>`」的定位项，片段与当前 finding 一致；
  `terminalAssessmentQuality` 不再报风险 gap，该 finding 以 `accepted_risk` 闭合。
  V4-11 错对象负例：一份真实答复、`reply_ref` 也可读，但定位项的 `#<finding_id>` 是同一审查里的
  另一条 finding；另一份两条 `accepted_risk` 共用同一 `reply_ref`。两次都必须报具名 gap
  `risk acceptance reply authorizes another risk`／`risk acceptance reply shared across risks`，
  且该 finding 不闭合。只核答复子串与授权集合含本 finding 就放行，判不合格。
  另两条反向行为：把 `terminalAssessmentQuality` 的答复子串比对留下、只额外加一句「已核对」文字；
  或让错对象答复照旧闭合——两条都判不合格。
  其余反向行为：保留 `includes()` 或行数当通过；把非空正文当行为；把 `not_required` 或退出 0
  当结论；用汇总替代逐行读回；对只能人读的 AC 套 pass↔exit 0；用 `--ac` 子集代替 Appendix A。
  六条都判不合格。
  根本没做：没有 AC 读回表、或表在但没有任何回执 → 判 fail（`no-receipt`）；
  读回表为空表 → 判 fail（空表不是 vacuous pass）。
- **证据是哪一份**：`quality/evidence/p7/final-gate/` 下
  `before-17.txt`、`after.txt`、`verdict-mismatch.txt`、`stale-receipt.txt`、`good.txt`、`six-piece-pass.txt`、`six-piece-missing.txt`、`no-pointer.txt`、`human-read.txt`、`ac-set.txt`；
  `quality/tests/p7/terminal-risk.same-object.output`、`terminal-risk.wrong-object.output`、`terminal-risk.shared-reply.output`；
  夹具 G 与 H 同目录只读保存，原件与夹具分列，不互相冒名。
- **谁判**：`p7-gate-reader`，未参与 T019。
- **什么条件停手**：`check-phase-acceptance.mjs` 的 P6 设计件未交 → 先按本卡实现，
  但 P6 卡归属冲突未裁决时停 T019 落盘，回 `lead` 裁写主；风险接受面的测试变更未拿到 TCR 时记 incomplete，不改期望求绿。
  归档卡不可读 → 改前件记 unavailable，改前读数保留缺口，不造原型。
  错对象答复仍闭合、或两条风险共用答复仍通过 → 停该消费者，不改判据求绿；
  确认原件缺定位项由原写卡会话补，本卡不手写答复。

### 那 17 条字符串判据逐条换成了什么？

旧末道门禁是归档卡 `specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`
的一行 `node -e`：17 条判据里 4 条是计数、13 条是字面命中。审查者逐字运行过：
在仓库根退 1，把路径改到归档后**退 0**——它确实能在真实材料上命中并放行。
所以本卡不保留它：旧门退休（不再可用），归档卡字节不动。
17 条里第 1–13 条只判历史任务，删去逐条复刻（finding 69，simplicity-guard P0）；
它们的机器可判部分由通用回执校验与 `--reject-string-gates` 承接。
只留 4 条与当前承诺直接对应的判据：下表左列逐字抄旧门，右列每条都必须读一份回执、
一个字段或两处原件的值。

| # | 原判据（逐字） | 它为什么能假绿 | 换成什么判据（读行为） | 落点 |
| --- | --- | --- | --- | --- |
| 14 | `bp.includes("package-coverage-ledger.md")` | 名字出现即过，下游不读 | 读 build-plan 的产出声明有没有下游调用点／消费者字段；只有名字 `no-consumer` | 验收 5（T020） |
| 15 | `bp.includes("不得记完成")` | 句子出现即过，无人执行 | 读该句约束的动作有无对应机器判据（`step_gate.blocking` 或 close 拒绝）；无判据 `no-enforcement` | 验收 1（T016） |
| 16 | `wr.includes("## 包级覆盖镜头")` | 标题存在即过，节体可空 | 读**共用第十一问的覆盖判据**节体非空（P3/T005 已删「包级覆盖镜头」，本节改为核第十一问），且用其判一份漏包反例；判不出 `section-empty` | 验收 4（T019） |
| 17 | `wr.includes("## 不审什么")` | 标题存在即过，内容可空 | 读该节列出的不审项，并对一份越界反例判「不该审」；判不出 `section-empty` | 验收 4（T019） |

退休动作（T019 执行；归档卡不删、不改字节）：

1. 先把旧门原文（含 17 条与 `node -e` 外壳）存
   `quality/evidence/p7/final-gate/retired-17-gate.txt`，同目录写 `retired-17-gate.sha256`；
   这份副本是改前失败原件，只读，不得再作为门运行。
2. 归档卡保持不动：删历史原件违反「保留 provenance 与失败」的规矩，本卡不删、不改它的字节。
   旧门的「不可用」由两件事保证：证据区存原文与 sha256 记它已退休；读取器拒收字符串／计数门。
3. 新读取器默认开 `--reject-string-gates`，但**只拒「把字符串在场当质量结论」那一类**，
   不拒「读文件内容做具体断言」。判据分两层：

   - **拒（`string-gate` 退 2）**：门命令里只有 `includes(`／`grep -c`／`wc -l`／标题数，
     **且没有任何配套的行为断言或「弄坏必红」反例**——这就是拿在场当通过。
   - **允许**：`includes(...)` 作为断言的一部分，且同时有一条「把这段删掉必须红」的反例。
     例：P5 的两条门禁读收敛段与复盘段原文并断言其存在，配套删段必红的负控，**属于允许类**。

   旧门里真正该拒的是「文件里有这句话就过、弄坏了也不红」那几条；见表内逐条。
   复制旧门到别处同样按这两层判，不搞一律拒收。
4. 自检：全仓再搜 `方法正文在哪`、`packs===10`，只允许命中本卡、证据副本与归档卡这一处历史原件；
   在其它可执行门里命中即回 T019 补拒，不改历史字节。

### 验收 5：门覆盖差集非空即拦（包十五第 4 行）

对应 `AC-GATE-001` 的第五组读数，只证任务 5 的差集判定与真实退出。

- **怎么验**：真实 CLI 加受控任务根。
  `node tools/cli/check-delivery-claims.mjs --task-path=<夹具任务根>` 跑三次：
  缺声明、有占位声明、补齐声明。
- **测试数据从哪来**：夹具 I 是本任务材料根的只读副本，六张 Phase 卡中
  1 张删掉 `gate_cmd` 行、1 张写成 `<任务根>` 占位、其余保留真实命令；
  该副本的 facts 与 `quality/evidence/gate-results/` 只放入两份真实捕获，其余留空。
  形状来源：`runtime/task/delivery-claims.mjs:689-760` 与
  `tests/contract/p5-gate-coverage.test.mjs:1-5` 的旧口径（非空差集从不失败）。
- **怎样算通过**：下面六个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V5-1 夹具 I 在改前件上：`gate_coverage` 报 `uncovered` 与 `unexecutable`，
  但 CLI 退 0（复现「算了不拦」）。
  V5-2 改后件退出非零，stdout 逐项点名 `uncovered` 的阶段、`unexecutable` 的行号与理由、
  以及「有卡零声明」的具名失败。
  V5-3 夹具 J 退 0，差集三项都空。
  V5-4 差集里每一项都能指到卡上的行号或捕获 ref；只有计数没有名字，判不合格。
  V5-5 本组只判门覆盖；把「产物已被下游动作读」当本组结论，判不合格（那条归 P8）。
  V5-6 无卡轻档（任务根没有 Phase 卡、也没有 gate 声明）退 0，stdout 记 `not-applicable` 且
  不产差集；有卡零声明必须退非零并点名 `undeclared`，两者不得混判。
  根本没做：没有声明任何 gate、也没有捕获 → 判 fail（`undeclared` 非空）；
  任务根没有 Phase 卡且没有声明 → 记 `not-applicable` 并说明，不记 pass。
  反向行为：保留「非空差集从不失败」；有卡零声明当闭合；把 `not_required` 当覆盖通过；
  无卡轻档被误判成失败。四条都判不合格。
- **证据是哪一份**：`quality/evidence/p7/gate-coverage/` 下
  `before.json`、`after.json`、`closed.json`、`light-not-applicable.json`，含 argv、exit、差集字段原文。
- **谁判**：`p7-gate-reader`，未参与 T020。
- **什么条件停手**：夹具副本缺 `task.json` 或 facts → 记 unavailable 与 owner。
  要把「轻档无 Phase 卡」也判失败 → 停，回 `lead` 裁：无卡不产差集，不失败。

### 验收 6：预算分支真的走过（包十五第 9 行）

对应 `AC-GATE-001` 的第六组读数，只证任务 6 的读数与四支分支。

- **怎么验**：一条真实读数跑 `under`，两支受控件跑 `between` 与 `over`；再加一份缺账本夹具跑 `unrecorded`。
  四支都从 `node tools/cli/check-stage-steps.mjs --stage=<阶段> --json` 的 `step_gate.cost`
  读 `branch` 与三项读数；`closeout` 步的判词同一次输出里读。
- **测试数据从哪来**：真实件是本任务当前阶段的 `main-agent-cost.md` 记录与
  Phase 卡里的 `acceptance_cost_total` 与 `phase_budget`；任务根未 bootstrap 时记 unavailable，owner＝`lead`。
  受控件由同一真实行派生，只改活动分钟一个数：一份跨过 soft、一份跨过 hard；
  派生记录写明「受控派生，只改一列」，且只用于 between 与 over，不得替代 V6-1 的真实 under。
  真实读数取不到时本组记 incomplete，不拿派生冒真实。
  缺账本夹具是同一任务根去掉账本。
- **怎样算通过**：下面五个读数由独立读者逐条重放，缺一条该组记 incomplete。
  V6-1 真实阶段读数走 `under`，退 0；`step_gate.cost.branch==="under"`，
  `readings` 三项（`active_minutes`、`command_calls`、`external_wait`）都有值与来源，
  且 `external_wait.source==="ledger"`；替代来源只进 `reasons`，不作 available。
  真实读数取不到时 V6-1 记 incomplete，不拿派生行替代。
  V6-2 派生 `between` 退 0 且 `step_gate.cost.branch==="between"` 并带 `reason_ref`；
  无理由时 `branch==="between"`、退出非零、`reason==="no-split-reason"`。
  V6-3 派生 `over` 的 `human-confirm` ref 必须同时绑当前阶段与超限窗口，
  `branch==="over"` 且 `decision_ref` 可解析时退 0；缺 ref 或 ref 未绑阶段/窗口给
  `decision-unbound` 并退非零。
  V6-4 `unrecorded` 退非零，`branch==="unrecorded"` 且 `missing[]` 点名缺项与提供者；
  同一夹具上 `closeout` 步判未留痕并点名，不是静默通过。
  V6-5 四支的 `branch` 字段互不相同，靠 `step_gate.cost.branch` 分辨走了哪一支，不靠 stdout 文字。
  根本没做：没人跑成本、`main-agent-cost.md` 不存在 → 判 fail（`unrecorded`）；
  `closeout` 步同时判未留痕，不因「没有读数」静默通过。
  反向行为：把预算做成超限自动判死（不读决定）；只读账本不读卡上预算；
  把 0 或空值当读数；拿派生行替代真实 under。四条都判不合格。
- **证据是哪一份**：`quality/evidence/p7/cost/` 下
  `under.txt`、`between.txt`、`between-no-reason.txt`、`over-with-decision.txt`、
  `over-without-decision.txt`、`unrecorded.txt`、`closeout-step.txt`。
- **谁判**：`p7-cost-reader`，未参与 T021。
- **什么条件停手**：真实账本不可读且无 session 可测 → 该组记 unavailable，
  owner＝`lead`，恢复条件＝账本或会话可读。
  发现要改 `main-agent-cost.md` 的列数 → 停，回 `lead`，那是账本合同面。
  上线前已关闭的阶段按 `pre-gate` 记 incomplete 并留在分母，不冒充通过。

## 本 Phase 服务哪些需求与意图？

本卡列出包十五全部 15 行：承接第 1、2、3 行；第 4 至 15 行不承接，逐行标归属。
归属按 `lead` 的裁决：第 4、5、6、7、8、12 行归 P8；第 9、10、11 行归 P9；第 13、14、15 行归 P10。
第 4、9 行虽标归 P8、P9，本卡 T020、T021 只做它们在门禁侧的差集判定与读数分支，
不接管生产侧、记录侧、账本与写主；那两处仍由 P8、P9 持笔。
需求原句与意图翻译逐字抄 `decision-log.md` 包十五表，不改写、不缩写。
编号按包表行序；判法与判者写在「这一 Phase 怎么验收？」，本节不重复。
意图正本只在决策日志包条目表，本卡不复制第三份。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包15-行1 | 门禁查到步骤状态为未留痕、未取得或 unavailable 时退出码必须非零，只有全部留痕才退 0 | `decision-log.md:1223` | 查出来不拦等于没查；任务一的步骤门跑了 145 次，十二步全 unavailable 仍退 0 |
| 包15-行2 | 判据里删掉「文件里有这句话」「数到几个标题」这类字符串与计数 | `decision-log.md:1224` | 判据落在字符串上，改一句话就能过，改不出真行为 |
| 包15-行3 | 开工就绪门的探针必须有真实输出，只写一条 test -r 不算就绪 | `decision-log.md:1225` | 任务二 13 份就绪门全 pass，探针只有一条 test -r，对应输出 0 字节 |
| 包15-行4 | 每类机制的产物要写成「哪个动作必须读它」，不许只列产物名或「已交付」 | `decision-log.md:1226` | 十八处机制都是写了文档、加了检查器、加了冻结测试，生产侧一次没产出（不承接：归 P8；本卡 T020 只做门侧差集判定） |
| 包15-行5 | 当批问答要落四列：原问题、类型、答或未答、落点，不能 0 行 | `decision-log.md:1227` | 任务二的问答四列一行没写，等于没记录过问过什么（不承接：归 P8） |
| 包15-行6 | 失效行要留真实实例：六标签各写标注人、接手人、时间 | `decision-log.md:1228` | 任务二只定义了标签，真实日志 0 条实例（不承接：归 P8） |
| 包15-行7 | 外置写入要有清单，授权目录不能空着 | `decision-log.md:1229` | 任务二的授权目录是空的，谁批过什么查不到（不承接：归 P8） |
| 包15-行8 | 机器派发计数要真的建起来并让阶段卡读回 | `decision-log.md:1230` | 任务四自记「本任务未建机器派发计数」，派发多少没人说得清（不承接：归 P8） |
| 包15-行9 | 每个阶段收口必须有成本读数：活动分钟、命令数、外部等待 | `decision-log.md:1231` | 任务三与任务五的成本计量都是 0 次，main-agent-cost.md 根本不存在（不承接：归 P9；本卡 T021 只做门侧读数与分支判定） |
| 包15-行10 | 阶段复盘与单元复盘要成为派发与交接的必需输入 | `decision-log.md:1232` | 任务四阶段复盘全败、单元复盘 13 个 Phase 只 3 条；任务五应 9 实 1（不承接：归 P9） |
| 包15-行11 | 证据必须执行时产生，收口补录的不算 | `decision-log.md:1233` | 任务四 27 份步骤证据全是收口补录读者（不承接：归 P9） |
| 包15-行12 | 验收节必须有机器消费者，读到每条验收六件齐不齐 | `decision-log.md:1234` | runtime 与 tools 里没有任何代码读这一节，写了六件也没人执行（不承接：归 P8；P6 包七第 13 行已接同一正本，本卡 T019 只做读取器） |
| 包15-行13 | 占位符不许充当事实：答复原文、证据路径取不到就写未取得与提供者 | `decision-log.md:1235` | 任务二把 {ans} 当成用户答复，还写「已逐包确认」（不承接：归 P10） |
| 包15-行14 | 风险接受要有合同字段承载：风险编号、用户答复、授权范围 | `decision-log.md:1236` | terminal_assessment.v1 缺这三个字段，严重风险没有合法出口（不承接：归 P10） |
| 包15-行15 | 历史任务的产物本任务不重做，但要逐条记缺口、owner 与恢复条件 | `decision-log.md:1237` | 旧任务的首卡、三链验收这类产物回溯不了；假装补上比不补更糟（不承接：归 P10） |

逐行落点：

- 包15-行1 → T016，验收 1（`AC-GATE-001` 第一组读数）；包七第 15 行同义旧行（`decision-log.md:537`）。
- 包15-行2 → T017、T019，验收 2 与验收 4（第二、四组读数）。
- 包15-行3 → T018，验收 3（第三组读数）。
- 包15-行4 → 归 P8（生产侧与记录侧）；本卡 T020 只做门侧差集，验收 5（第五组读数）；包七第 7 行同义旧行（`decision-log.md:529`）。
- 包15-行9 → 归 P9（账本与记录）；本卡 T021 只做门侧读数与分支，验收 6（第六组读数）；包七第 14 行同义旧行（`decision-log.md:536`）。
- 包15-行5、6、7、8、12 → 不承接，归 P8；第 12 行与 P6 包七第 13 行同源，本卡 T019 只做读取器，不接该行正本。
- 包15-行10、11 → 不承接，归 P9。
- 包15-行13、14、15 → 不承接，归 P10。

列全不等于承接：承接只在验收里有本组读数的那三行；其余行写清归谁，
读者一眼能看到这行有人管，也能看到本卡不为它背书。

## 为什么现在做，依据是什么？

用户点出的是同一个病：门禁查出了问题，退出码仍是 0，或者判据根本是字符串与计数。
这一轮前五个任务审计出的五十七处里，有六处属这一种；
不修这六处，末验拿到的仍然是假绿，后面 P8–P10 生产侧强制也没有可信的门可挂。

- **结果**：六道门各自有具名非零原因与非空输出，判据读行为差异。
- **非目标**：不改产品承诺与既有验收编号；不重做历史任务产物；不把预算做成硬杀。
- **与其它 Phase 的区别**：P6 设计的是验收流程与末验组织方式；本 Phase 设计的是门本身
  怎么判、怎么退。P8–P10 管产物被谁读、记录与结账；本 Phase 只管门。
- **依据**：`decision-log.md:1200-1233` 包十五正文与表，用户原话「剩下五十七个」。
- **依据**：`decision-log.md:509-544` 包七，同义旧行与 145 次记录。
- **依据**：`phases/P6-parallel-goals-and-closeout.md:315-320` 的 V4-8/V4-9，
  只写判法未落代码；本卡把写主收到 P7。
- **依据**：`specs/Principles/enforcement.md#1-p-002-机制必须有执行时的强制点`、
  `specs/Principles/acceptance.md#1-p-004-不许假绿`（六种不算通过的答案）、`specs/Principles/acceptance.md#2-p-005-验收必须写六件`、
  `specs/Principles/enforcement.md#2-p-007-不许补录`。
- **依据**：`tools/cli/check-stage-steps.mjs:999-1016`、`:2832`、`:2837`；
  `runtime/task/step-coverage.mjs:133`、`:138-142`、`:157`；
  `tools/cli/run-checks.mjs:752-772`；`tools/cli/stage-runtime.mjs:1391-1475`；
  `runtime/task/delivery-claims.mjs:689-691`；
  `specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`。
- **依据**：`test -r` 不是判据这件事在 `decision-log.md:1225` 有用户原话；
  末道门禁 17 条字符串在归档卡 `:918` 有原文。

为什么这条能解决：六处都不是设计缺失，是设计完没有在执行时被强制。
把退出码、分母、输出字节、逐行内容、差集与分支各自接到一个真实动作上，
门才第一次真的会拦。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `decision-log.md:1200-1233` | 逐行读包十五 15 行需求与意图，核对本卡承接三行 | 开工前 |
| `decision-log.md:509-544` | 读包七同义旧行与「145 次」原始记录 | 写卡前 |
| `spec.md#Appendix A — 验收判据（唯一权威）` | 核本卡不冒用既有 AC 编号 | 写卡前 |
| `phases/P6-parallel-goals-and-closeout.md:315-320` | 读 V4-8/V4-9 的判法与写主冲突 | 开工前 |
| `tools/cli/check-stage-steps.mjs:1995-2075`、`:2825-2845` | 读五种判断与退出段现状 | T016 首改前 |
| `runtime/task/step-coverage.mjs:110-176` | 读 `declared`、`steps_unattested`、`blocked` | T017 首改前 |
| `tools/cli/run-checks.mjs:616-790` | 读就绪门读取侧的 `existsSync` 判法 | T018 首改前 |
| `tools/cli/stage-runtime.mjs:1391-1475` | 读就绪原件录制侧与 `output_ref` | T018 首改前 |
| `runtime/task/delivery-claims.mjs:689-760` | 读差集字段与「从不失败」注释 | T020 首改前 |
| `tools/cli/measure-main-agent-cost.mjs:193-198`、`:703-758` | 读三读数与账本写入 | T021 首改前 |
| `specs/Principles/P-002`、`P-004`、`P-005`、`P-007` | 判据写法与证据边界 | 写卡与判卡时 |
| `skills/spec-plan/templates/phase-template.md` 的六件与黑名单四节 | 核本卡验收写法 | 写卡时 |

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主 `p7-gate-dev`；独立审查、独立测试与夹具制作只读。
主会话派发时把该标识绑定到真实子代理会话，不能用角色名代替身份。
夹具由 `p7-fixture-maker` 单独造，它不写生产文件、不判自己的件。

- **新增**：`tools/cli/check-phase-acceptance.mjs`（六件与全 AC 读回，T019）。
  `runtime/task/stage-cost.mjs`（成本读数与分支求值，T021；不建第二个成本 CLI）。
  `tests/contract/check-stage-steps-gate-exit.test.mjs`（T016）。
  `tests/contract/step-coverage-attestation.test.mjs`（T017）。
  `tests/contract/readiness-probe-output.test.mjs`（T018）。
  `tests/contract/phase-acceptance-readback.test.mjs`（T019）。
  `tests/contract/gate-coverage-difference.test.mjs`（T020）。
  `tests/contract/stage-cost-branch.test.mjs`（T021）。
  证据与夹具只落 `quality/evidence/p7/` 与 `quality/tests/`，不落生产路径。
- **修改**：`tools/cli/check-stage-steps.mjs`（T016 退出段；T021 closeout 步接线）。
  `runtime/task/step-coverage.mjs`（T017 的 `declared`、`blocked`、`steps_unattested`）。
  `tools/cli/run-checks.mjs`（T018 读取侧）。
  `tools/cli/stage-runtime.mjs`（T018 录制侧）。
  `runtime/task/delivery-claims.mjs`（T020 差集判定）。
  `tools/cli/check-delivery-claims.mjs`（T020 退出）。
  `workflows/build-code/SKILL.md` 的收口段（T021 一句接线）。
  `skills/stage-reflection/SKILL.md` 的方法第 3 步（T021 一句接线）。
  `tests/contract/check-stage-steps.test.mjs`（T016 旧退出断言迁移）。
  `tests/contract/build-code-readiness.test.mjs`（T018 补真输出用例）。
  `tests/contract/p5-gate-coverage.test.mjs`（T020 把输入换成夹具 I、J，不再依赖任务四现场路径）。
  `docs/standard-workflow.md`（T019 在质量段加一句门禁语义规则，指本卡读取器）。
  **不写 `CONSTITUTION.md`**：宪法只由 P4/T007 按 R-024 改判 F4／Q3，本卡只读、不加条。
- **禁止改动**：`spec.md`、`decision-log.md`、`phases/index.md`、其它 Phase 卡。
  它们分别归规格 owner、日志 owner、索引作者与各卡写主；本卡只写指针与请求。
  `AGENTS.md`：全局规则，归其 owner，本卡不改；`docs/standard-workflow.md` 只由 T019 加一句门禁语义。
  `CONSTITUTION.md` **只由 P4/T007 写**，本卡只读、不加条——宪法改动要用户单独授权。
  `skills/spec-plan/templates/phase-template.md`：P6/T012 写集，本卡不碰。
  `workflows/*/steps.json`：P1、P4 写集；T021 用 closeout 步名接线，不改步骤表。
  `runtime/task/final-chain.mjs`：末链判据，本卡只消费。
  `specs/archive/**` 与其它任务目录：历史原件只读。
  测试断言：只走测试变更请求（TCR），未获准前只加新用例、不改旧断言。
  冻结断言处置（R-067）：本卡触达五份既有测试——T016 `tests/contract/check-stage-steps.test.mjs`；
  T017 `tests/contract/run-checks-zero-attestation.test.mjs` 与 `tests/contract/n11-discussion-quality.test.mjs`；
  T018 `tests/contract/build-code-readiness.test.mjs`；T020 `tests/contract/p5-gate-coverage.test.mjs`。
  五份都不在已获批清单内；未取得 TCR 批准前旧断言保持原字节，只加新用例，
  并在 `quality/evidence/p7/test-change-requests/` 登记漂移与真实 RED；该读数记 incomplete，
  不判 pass。批准后才改断言，每条写旧断言、新断言、RED 原件 ref 与批准引用。
- **读集**：上节「开始前读什么？」全部锚点；六份改前代码原件；每份夹具的形状来源行号；
  `tests/contract/check-stage-steps.test.mjs` 的现有退出断言（`:57-104`、`:163-164`、`:209`、
  `:358-359`、`:382-447`）；`tests/contract/build-code-readiness.test.mjs:280-373` 的探针用例。
- **定序写主**：六处改动落盘串行，顺序 T016 → T017 → T018 → T019 → T020 → T021。
  卡间无交付依赖，可并行设计；落盘由同一写主串行，因为 `check-stage-steps.mjs` 被 T016 与 T021 同写。
  跨 Phase 共享：`tools/cli/check-stage-steps.mjs` 由 P1/T002–T003 先写、P4/T007 再写、
  P7 重读当前字节后写退出段、P8/T022、T024、T025 最后写；本卡不自定全序；
  `workflows/build-code/SKILL.md` 由 P4 → P5 → P6/T012 → P6/T013 → P7/T021 串行；
  `skills/stage-reflection/SKILL.md` 由 P1 → P5/T010 → P7/T021 → P9/T029、T030、T034 串行；
  后写者落盘前重读当前字节，全序同时登记在 `phases/index.md` 的共享文件写序注。
  先写者交回当前字节；读不到时写 unknown 与影响，不凭记忆改。
- **接口符号清单**：`runStageStepsCheck`、`convergenceExitCode`、`declaredStepCoverage`、
  `declaredGateCoverage`、`readDeliveryClaims`、`readinessProbeArgv`、`readinessFingerprint`、
  `phaseReadinessRows`；新增 `evaluateStageCost`、`checkPhaseAcceptance`。
  符号签名只在 T016 加 `report.step_gate`，其余不扩公共面。
- **合并责任**：`p7-gate-dev` 提交并处理冲突；它不可用时换新执行者重做同一卡，
  不沿用其未读回的口头结论。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

六组各有一条可执行命令，RED 与 GREEN 共用同一条；
RED 由新用例里的目标断言产生，不是 setup 失败。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 12 步全 unavailable 退非零 | 任务 1 | RED | `npx vitest run tests/contract/check-stage-steps-gate-exit.test.mjs` 与 `1` | ORACLE-P7-GATE-EXIT 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 1 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/gate-exit/ |
| 全不可用阶段进阻塞集 | 任务 2 | RED | `npx vitest run tests/contract/step-coverage-attestation.test.mjs` 与 `1` | ORACLE-P7-GATE-EXIT 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 2 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/aggregate/ |
| 空输出探针不算 pass | 任务 3 | RED | `npx vitest run tests/contract/readiness-probe-output.test.mjs` 与 `1` | ORACLE-PHASE-READINESS 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 3 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/readiness/ |
| 0 字节证据与标签行判失败 | 任务 4 | RED | `npx vitest run tests/contract/phase-acceptance-readback.test.mjs` 与 `1` | ORACLE-P7-GATE-EXIT 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 4 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/final-gate/ |
| 非空差集退非零 | 任务 5 | RED | `npx vitest run tests/contract/gate-coverage-difference.test.mjs` 与 `1` | ORACLE-P7-GATE-EXIT 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 5 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/gate-coverage/ |
| 缺读数不收口 | 任务 6 | RED | `npx vitest run tests/contract/stage-cost-branch.test.mjs` 与 `1` | ORACLE-P7-GATE-EXIT 与 unavailable — 本卡未执行 |
| 同上，改后通过 | 任务 6 | GREEN | 同一命令与 `0` | 同上；证据 planned:quality/evidence/p7/cost/ |

开工前四要素清单：每条需求与承接验收都写明验证层（真实 CLI、模块断言或命令输出）、
命令与数据、预期结果（退出码加要读到的行）、失败条件（哪种输出算失败）。
四项缺一即未开工，不用占位句补齐。

逐面写测什么：退出码面、模块判定面、录制面、读取面、差集面、分支面各一条本 Phase 可执行命令。
不测浏览器与页面：本 Phase 写集没有 `.tsx/.vue/.jsx/.css`，也没有路由；
浏览器端到端不适用，理由是本卡只改 CLI、runtime 模块与方法正文。
不测服务与迁移：无网络服务、无数据迁移，不适用。

覆盖上限：整份 Phase 证据最多确立六道门在夹具与真实读数上真的会拦；
它不能确立产品承诺已兑现、不能确立上游 P1–P6 的实现正确、
也不能确立其它任务历史原件的行为。
显式不覆盖：历史任务一根目录、任务二 13 份就绪原件、任务五 002/003 的 0 字节原件的
逐字回放（原件可读，本 Phase 不排逐字回放，记 incomplete）；末验的整任务通过结论（归末验 Phase）。

失败了怎么办：同一读数两次不一致，先查夹具身份与 `git show` 基线提交是否存在；
断言失败且原因是实现未落，回 `p7-gate-dev` 同一会话修；
判据本身不可执行（例如命令需要不存在的任务根），改夹具或记 unavailable 并写 owner，
不把门改成只数文件存在。

- **风险**：改后退出码让既有卡片里的就绪探针期望失效，P1–P6 的实测门槛在开工时变红。
- **影响**：最坏情况是新语义上线当天，其它 Phase 的就绪行与首卡读取普遍非零，任务停摆。
- **缓解**：范围按 `--step=N` 收到该阶段第 1 至 N 步；阶段级判定只由不带 `--step` 的运行给出；
  历史原件只读；上线前用真实任务根跑一次首卡命令并在卡上记录读数。
- **回滚**：按卡撤回本卡 hunk，保留其它改动、原输入与失败原件。
  最小可撤单元：T016、T017、T018、T019、T020、T021 各一处，按逆序撤；
  `check-stage-steps.mjs` 上 T016 与 T021 两处 hunk 只撤本卡各自改的行，不整文件回退。
  回滚须在 30 分钟内完成并含验证；这是估计，由 `lead` 在首次真退后回填实数。
  不可逆步骤：不适用 —— 本卡不写库、不发布产物、不改权限或凭据。
  预演结论：档 A 走查 —— 六处分属不同文件，只有 `check-stage-steps.mjs` 一处两卡同写；
  真退未执行，记 unavailable 与 owner＝`lead`。
- **补救与交接**：无法回滚时由 `p7-gate-dev` 在下一提交修正；输入是六份改前原件与失败读数；
  下一消费者是末验读者。具名承接人＝`p7-gate-dev`；未指派时写未指派＋指派人 `lead`＋派发时点。
  截止＝本 Phase 收口前。
- **触发条件**：任一验收读数与「改动前」不符且原因不明；或改后出现非本卡预期的第三方断言失败。
- **预演失败**：三种假设失败，各写本卡差异。
  情形一：`p7-gate-reader` 在 T016 落盘后跑夹具 A，看到改后仍退 0，同时 stdout 有 `步门` 行
  —— 说明退出没接到 `process.exitCode`，不是判据错；回 T016 补一行，不重写判据。
  情形二：`p7-readiness-reader` 在 T018 后跑夹具 R2，录制与读取都退 0，
  但原件里没有输出摘要 —— 说明录制侧只存了 ref 没存字节信息；回 T018 补字段，
  不把「有 ref」当输出。
  情形三：`p7-cost-reader` 在 T021 后跑缺账本夹具，`closeout` 步仍判已完成
  —— 说明接线只接在 CLI 没接在步判；回 T021 补步判分支，不用 CLI 退非零冒步已拦。

## 下一消费者拿什么继续？

- **下游**：末验读者与 P8–P10 写主从这里取四样已核事实。
  第一样是 `step_gate` 的字段与退出契约：`scope`、`pass_set`、`blocking`、`counts`、`exit_code`；
  退出 0 只表示范围内没有未留痕／未取得／unavailable（不阻塞），
  不表示完成，也不表示全 N/A 阶段算留痕。
  第二样是 `check-phase-acceptance.mjs` 的两条命令与逐行输出形状。
  第三样是 `check-delivery-claims` 在差集非空时的具名退出原因。
  第四样是 `step_gate.cost` 的四支读数与 `pre-gate` 例外清单；成本账本只由
  `measure-main-agent-cost --read` 读，不另建 CLI。
  残余/未闭环：索引 P7 行与 `spec.md` 的 AC 同步、P6 卡写主归属、历史原件不可读、
  `not_applicable` 是否算留痕的裁决；分别写 owner 与恢复条件，交 `lead`。
- 没有可交接的已核实事实时写 `N/A — 理由`；本卡当前全部读数为 planned 或 unavailable，
  交接时只交契约与判据，不交「已通过」。

执行建议：六张卡由 `p7-gate-dev` 按 T016 → T021 串行落盘；
夹具可先于实现由 `p7-fixture-maker` 一次造好，造件不判件。

## 每张任务卡怎么写？

六张卡各交一处机制的一个可独立验收增量；卡间无交付依赖，落盘串行。
每张卡先按 8 问写正文，再写 17 个机器字段加任务编号；机器块在正文之后。

### T016 — 让步骤声明门查到未留痕就退非零

为什么做：任务一的步骤门跑了 145 次，某次输出写着十二步全 unavailable，退出码 0。
退出只读 `gap_codes` 与 `skill_binding`，步骤自己的判断从不影响退出。
这对应包十五第 1 行、包七第 15 行与验收 1；不修则后面的门都会照这个形状假绿。
为什么这条能解决：把五种判断收成一份机器投影 `step_gate`，退出直接读它；
已完成与已留痕不进 `blocking`，其余全进；范围按 `--step=N` 收到该阶段第 1 至 N 步。
交付什么：同一夹具改前退 0、改后退非零；全留痕输入仍退 0，并打印 `步门：留痕齐全`。
失败信号是 stdout 有缺口但退出 0，或 `step_gate.exit_code` 与进程码不一致。
不做什么：不改 `convergenceExitCode` 与冻结 gap 表；不改 gap 文本与 33 行既有断言；
不改步骤表与技能声明；不动末链判据。
前置：P1 已落声明技能增量后的 `check-stage-steps.mjs` 当前字节；
十一份夹具 A、A2、A3、A4、A5、A6、B、C、C2、E1、E2；改前基线提交可 `git show`。
怎么做：先加 `step_gate` 投影，接 `process.exitCode`；再把范围规则写进同一处；
最后跑既有退出断言并逐条迁移。首改是 `runStageStepsCheck` 返回处与退出段，
首读符号是 `stages[].steps[].judgment`。
怎么验收：跑新用例 `check-stage-steps-gate-exit.test.mjs`，RED 非零、GREEN 0；
再按验收 1 的十四个读数重放。证据：十四份 json（每读数一份，含 E1／E2／A5／A6 的读数件）与一张逐条表。
下游（含何时停）：T017 与 T021 读同一投影；发现要改 gap 表语义即停，回 `lead` 另裁。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T016
- **来源 / FR / AC**：包十五第 1 行逐字：门禁查到步骤状态为未留痕、未取得或 unavailable 时；R-068。
  退出码必须非零，只有全部留痕才退 0（`decision-log.md:1223`）。
  包七第 15 行同义（`decision-log.md:537`）。P6 V4-9 判法（`P6 卡:317-320`）。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1223`。
- **输入**：`tools/cli/check-stage-steps.mjs` 当前字节（P1 落盘后重读）；
  `phases/P6-parallel-goals-and-closeout.md:315-320` 的判法；
  夹具 A、A2、A3、A4、A5、A6、B、C、C2、E1、E2 与形状来源行号；
  改前基线提交。夹具由 `p7-fixture-maker` 提供，执行 owner＝`p7-gate-dev`，时点＝首改前。
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs` 的 `runStageStepsCheck` 返回与退出段
  （`:1995-2075`、`:2825-2845`），新增 `step_gate`；
  `tests/contract/check-stage-steps-gate-exit.test.mjs`（新增）；
  `tests/contract/check-stage-steps.test.mjs`（旧退出断言迁移，走 TCR）。
  符号：`runStageStepsCheck`、`step_gate`、`process.exitCode`、`convergenceExitCode`（只读不改）。
- **动作**：先在 `runStageStepsCheck` 的阶段循环结束后（现 `:2070-2075` 组装 `reports` 处）加
  `step_gate = {scope, in_scope, pass_set, blocking, definition_unavailable, not_applicable,
  empty_scope, counts, exit_code, stage_level_judged, stage_gate_ref}`。
  `definition_unavailable` 必须从组装好的 `reports` 里取
  `reports.filter(r => r.definition === 'unavailable')`，不要只看 `:2072` 一支：
  现 `:1877`（make-decision 级别未判）、`:1894`（步骤定义读不到）、`:1941`（轻档 facts-only）
  三条 `continue` 也会跳过 `:2073` 的推入，只按一支实现会漏掉这三种。
  阻塞集 `blocking` 收四类并带 stage 与步身份：
  一是步骤判断为 `未留痕／未判定／未收敛／待重做／映射未配置`；
  二是判断为 `不适用`——它不是留痕，进 `not_applicable` 同时进 `blocking`；
  三是上面四条定义不可用路径进 `definition_unavailable`；
  四是 `stage_level_judged=false` 的收口（见下）。
  `empty_scope`：范围内一个阶段、一个步骤都没有（`reports` 为空或所选阶段无步）也进阻塞，
  给 `no-scope`，不允许「没东西可判」空过。
  `pass_set` 只认 `已完成` 与 `已留痕`，其余一律进 `blocking`（退出码非零）。
  全 N/A 阶段没有退 0 出口：阶段在步骤表里声明的每一步都是 `not_applicable` 时，
  记 `not_applicable_stage`、进 `blocking`、`step_gate.exit_code=1`；
  `lead` 的 `not_applicable_decision_ref` 只改报告里的原因码与措辞，不改退出码。
  全文统一说法：**退出码 0 只表示范围内没有未留痕／未取得／unavailable；
  全 N/A 与「已留痕」是两种状态，都不进 `pass_set`，都不算完成。**
  范围规则：无 `--step` 时该 `--stage` 的全部步骤（无 `--stage` 则全部阶段）；
  有 `--step=N` 时该阶段第 1 至 N 步，并置 `stage_level_judged=false`。
  `closeout` 步另要一份本阶段无 `--step` 的 `step_gate` 回执：该回执就是既有 capture
  （`quality/tests/<id>-stage-gate.json/.output`，由现有 `captureCommand` 写，不新增账本）。
  判定时用 `--stage-gate-ref=<该 capture 的 .json>` 传入，要求可读、`argv` 不含 `--step`、
  其 `material_sha256`／`head` 与当前一致；`report.step_gate.stage_gate_ref` 记该 ref。
  缺 ref、ref 不可读、argv 含 `--step`，或**捕获里没有 `step_gate` 字段**时，
  closeout 判未留痕并点名：前三项点 `stage_gate_ref`，缺字段点 `missing-step-gate`；
  旧捕获只按前三项会漏过，这一支必须单列。
  退出段改成「先算后赋、2 优先、最后一次赋值」，放在现 `:2832`／`:2837` 之后、输出之前：
  `const inputExit = report.errors.some(e => /不支持参数|参数缺值|未知阶段/.test(e)) ? 2 : 0;`
  `const gateExit = (!report.step_gate || report.step_gate.exit_code === 1) ? 1 : 0;`
  `if (inputExit === 2) process.exitCode = 2; else if (gateExit === 1) process.exitCode = 1;`
  —— 2 优先，且这是最后一条赋值，不会被 `:2832`／`:2837` 的 1 覆盖；
  缺 `step_gate` 只可能是改后代码没接上，按 1 处理并点名 `missing-step-gate`。
  三种状态因此都退非零：整阶段读不到步骤定义（四条路径）、部分步骤未留痕（含 1 完成＋11 暗）、
  `not_applicable` 被当留痕；空范围退非零，非法参数退 2 且优先于 1。
  第 17 条替换（旧 `bp.includes("不得记完成")`）落在本卡：build-plan 该句约束的动作必须有
  机器判据——本卡产出的 `step_gate.blocking` 或 close 拒绝；两处都读不到时给
  `no-enforcement` 并退非零，不再靠句子存在。
  stdout 在既有判定行后必须有一行 `步门：…（留痕齐全|未通过：…）`；
  `--json` 模式也要求 stdout 非空（至少这一行），零输出不得退 0。
  再跑既有 `check-stage-steps.test.mjs`，逐条列出旧退出期望：只允许两类改法，
  改成全留痕夹具保原意，或把期望改为非零；后者必须先取得 TCR 批准，
  未获批时旧断言保持原字节、该条记 incomplete，不许改断言求绿。
- **输出 / 失败**：`step_gate` 十一个字段可读且 `exit_code` 与进程码一致；
  `blocking` 逐条带身份，`in_scope` 是步号集合，`empty_scope`／`stage_gate_ref` 可读。
  非法输入（未知阶段、未知参数、参数缺值）退 2 并具名；stdout 不得为空，空输出不得退 0。
  失败信号：查到未留痕仍退 0；`--step=3` 退 0 被当阶段通过；已留痕被判失败；
  把 `not_applicable` 改写成已留痕过关；空范围退 0；非法参数退 0；
  捕获缺 `step_gate` 却没点 `missing-step-gate`。

- **边界 / 禁止改动**：不改 `convergenceExitCode`、`GAP_CODE`、`GAP_CODE_EXIT` 与 gap 文本；
  不改 `workflows/*/steps.json`、`skills/catalog.yaml`、`repo-skills.manifest.json`；
  不改其它 Phase 卡、`spec.md`、`decision-log.md`、索引。
  它们分别是 P3 已裁决面、P1/P4 写集与全局权威。
- **依赖**：无。P1 是跨 Phase 写序，不是本卡 blocked_by；落盘前重读其当前字节。
- **测试层级 / 技能**：模块断言与真实 CLI 两面；另跑既有合同用例证未坏。
  主技能 backend-testing。浏览器与服务不适用（写集无页面、无网络）。
  每面理由与关联验收写在验收 1；同 Phase 可执行命令是上面的 vitest 命令。
- **场景 / 夹具或服务**：正例是夹具 A 改后非零、B 退 0、C 按范围分别 0 与非零、
  A5 带 ref 仍退非零、E2 在消费端通过。
  反例是只改文本、已留痕误判、`--step` 绕前序、A6 无 ref、E1 缺 `step_gate`。
  搭建与清理：夹具落 `quality/evidence/p7/fixtures/`，只读保存；
  临时输入由现有 Node owner 同进程创建、消费并在 `finally` 回收。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/check-stage-steps-gate-exit.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-P7-GATE-EXIT；目标断言是「夹具 A 退出非零且 `step_gate.exit_code=1`」；
  改前该断言失败（退出只读 gap 表），改后同一断言通过。
- **GREEN 判定器**：ORACLE-P7-GATE-EXIT；同一用例改后通过，且夹具 B 退 0、
  夹具 C 的 `--step=3` 退 0、`--step=4` 非零、两次的 `in_scope` 集合分别正确；
  夹具 C2 的 closeout 判未留痕、补回执后转通过；
  反向行为是只改文本、已留痕误判、`--step` 绕前序、`not_applicable` 改标签都探不出通过。
- **证据**：planned:quality/evidence/p7/gate-exit/ 一张逐条表加十四份读数件（每读数一份）：
  `v1-1-before.json`、`v1-2-after.json`、`v1-3-all-traced.json`、`v1-4-scope.json`、
  `v1-5-stage-from-step.json`、`v1-6-c2-closeout.json`、`v1-7-partial.json`、
  `v1-8-not-applicable.json`、`v1-9-definition-unavailable.json`、
  `v1-10-invalid-args.json`、`v1-11-empty-scope.json`、`v1-12-stage-gate-ref.json`、
  `v1-13-missing-step-gate.json`、`v1-14-all-na.json`。
  输入夹具 A、A2、A3、A4、A5、A6、B、C、C2、E1、E2 单列 `fixtures/`，不混进读数件。
  RED 与 GREEN 分别落件；真实结果属于任务事实库。
- **覆盖上限**：只证本 CLI 的退出与范围规则；不证步骤语义正确、不证 producer 判据正确、
  不证其它任务历史输入。
- **停止 / 恢复**：基线提交不可读 → 该读数记 unavailable，owner＝`lead`；
  同一夹具两次退出不同 → 停该条查环境；需要改 gap 表 → 停，回 `lead`。
  不得静默把 `step_gate` 降成只打印不退出。
- **完成**：前置（不作完成条件）：新用例与既有用例有真实 argv、cwd、exit 与原输出。
  完成条件（只写效果）：验收 1 的十四个读数由独立读者重放且一致；
  夹具 A 改前 0、改后非零；夹具 B 退 0 且 `pass_set` 集合相等；
  范围两读数的 `in_scope` 集合正确；C2 的 closeout 未留痕可读；
  旧断言迁移登记了 TCR 并经独立审查。
  语义判定未执行记 incomplete 并写判定者与协议。

### T017 — 让聚合门按阶段留痕判定，不缩分母

为什么做：`declaredStepCoverage` 算出了 `steps_unattested` 却不拿它挡，
而 `declared` 只收带 `skill` 的行；步骤表复制时丢一列，分母就缩成零，十二步全暗也退 0。
这对应包十五第 2 行与验收 2。不修则「数了计数」继续冒充覆盖。
为什么这条能解决：阻塞集改成「声明步骤缺口 + 每阶段无任何留痕」，
并让 `declared` 直接承载阻塞行，`core/task-close.mjs` 与 `run-checks` 两个消费者不改也能点名。
交付什么：夹具 D 改前退 0、改后退非零并逐行点名；夹具 E 退 0；丢 `skill` 前后分母一致。
失败信号是退回一句「未取得具名缺步原因」，或分母随声明列变化。
不做什么：不加第二套覆盖账本；不改 close 的其它判据；不改末链与 AC 状态。
前置：`step-coverage.mjs` 当前字节、夹具 D 与 E、两份消费者调用点行号。
怎么做：先改 `blocked` 纳入 `steps_unattested`；再把未留痕阶段的每行并入 `declared`
（带 source、step_slug、state），保持 `steps_unattested` 作阶段级摘要；
最后核对分母只由行数决定，与 `skill` 列无关。首改是 `:146-157`。
怎么验收：新用例 RED 非零、GREEN 0；再按验收 2 的九个读数重放。
下游（含何时停）：T021 不依赖本卡；close 面未在真实任务根跑时记 incomplete，不冒已拒绝。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T017
- **来源 / FR / AC**：包十五第 2 行逐字：判据里删掉「文件里有这句话」「数到几个标题」这类；R-068。
  字符串与计数（`decision-log.md:1224`）。验收 2 的六件。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1224`。
- **输入**：`runtime/task/step-coverage.mjs` 当前字节；`tools/cli/run-checks.mjs:952-960` 与
  `core/task-close.mjs:1318-1352` 的调用形状；夹具 D、E 与形状来源 `:133`、`:138-142`、`:146-157`。
  producer＝`p7-fixture-maker`，consumer＝`p7-gate-dev`，时点＝首改前。
- **文件 / 符号**：`runtime/task/step-coverage.mjs` 的 `declaredStepCoverage`、`declared`、
  `steps_unattested`、`blocked`；`tests/contract/step-coverage-attestation.test.mjs`（新增）；
  `tests/contract/run-checks-zero-attestation.test.mjs`（TCR，见动作）；
  `tests/contract/n11-discussion-quality.test.mjs`（TCR，见动作）。
  符号：`declaredStepCoverage`、`declared`、`steps_unattested`、`blocked`。
- **动作**：先改 `blocked`：`namedEvidenceGap || declaredMissing.length > 0 ||
  steps_unattested.length > 0 || (failClosed && definition_unavailable.length > 0)`。
  把 `attested` 从 `rows.some(completed || not_applicable)` 改为
  `rows.length > 0 && rows.every(row => row.state === "completed")`；
  空范围单列：`workflow_steps` 为空数组、或过滤后零行时给 `NO_STEPS` 并进 `blocked`
  （实测现在 `declaredStepCoverage({workflow_steps: []})` 退 0，本卡要堵的就是这个口）；
  全 N/A 阶段不设退 0：阶段每步在步骤表声明 `not_applicable` 时记 `not_applicable_stage`、
  进 `blocked`、`exit_code=1`；`lead` 的 `not_applicable_decision_ref` 只改原因措辞，
  不改退出码，也不得改写成 completed；
  `not_applicable` 单列进 `not_applicable_steps`（stage、step_slug）并进 `blocked`，
  永不计入完成或留痕。再让所有未留痕阶段的每行进入 `declared`，
  带 `{source, step_slug, state, skill: null}`，使 close 的既有消息直接点名；
  `steps_unattested` 保留阶段与步数，只有「每步 completed」才算 attested。
  再核分母：`declared_steps` 由 `stages` 里的行数产生，与 `skill` 列无关；
  给夹具 D 断言行数前后一致。
  最后跑 `run-checks` 真实入口读退出与 `coverage.declared`。
  测试变更请求（TCR，状态＝未获批，不自行当已批）：`every` 会翻掉四处既有断言——
  `tests/contract/run-checks-zero-attestation.test.mjs:9` 与 `:80`（partial/zero attestation 现在期望 0）、
  `tests/contract/n11-discussion-quality.test.mjs:97` 与 `:109`（completed+unavailable 现在期望 0）。
  流程按项目规则走，不因未获批停 T017：
  ① 先按新语义写实现（`attested` 改 every、`not_applicable` 单列、空报告 `NO_STEPS`、全 N/A 出口）。
  ② 实现落盘后立刻跑这四处旧断言，把真实 RED 留成原件：
  `quality/evidence/p7/test-change-requests/` 下每条断言一份
  `<文件>-<行>.red.txt`（含执行者、命令、cwd、exit、原输出逐字）与一份 `tcr.md` 汇总，
  同目录写 sha256；不补录、不改写原输出。
  ③ 派一个不看本卡的独立读者，只读四处断言、新语义规则与相关源码，逐条判「该不该翻」。
  ④ 它判该翻，才提交 TCR；TCR 获批后才动断言，每条写旧断言、新断言、RED 原件 ref 与批准引用。
  ⑤ 未获批或独立审查说「不该翻」：旧断言原字节不动，保留真实红，该条记 incomplete 并回 `lead`。
  两文件不在 AC-INTENT-002 已获批清单内，未获批就按 ⑤ 处理；冻结判定有争议时同样停该条回 `lead`。
- **输出 / 失败**：`exit_code`、`declared`、`steps_unattested`、`named_evidence_gap` 四个字段可读；
  stdout 逐行点名。失败信号：全暗阶段仍 0；分母缩水；只加计数不进 `blocked`。
- **边界 / 禁止改动**：不改 `core/task-close.mjs` 与 `tools/cli/run-checks.mjs`；
  不改 `final-chain.mjs`；不改 `record` 模型排除条件（`recordModelExcluded`）。
  它们分别是既有消费者、末链判据与已裁决的历史边界。
- **依赖**：无。
- **测试层级 / 技能**：模块断言 + 真实 CLI 两面；主技能 backend-testing。
  服务、迁移、浏览器不适用。
- **场景 / 夹具或服务**：正例是夹具 D 非零、E 退 0、分母一致。
  反例是丢 `skill` 当无声明、只改计数、把 `attested` 写回 `some`、
  空报告当无问题、用第二处实现。
  另外两份既有用例会因 `every` 翻红，按 TCR 改断言：
  `tests/contract/run-checks-zero-attestation.test.mjs:9`、`:80`；
  `tests/contract/n11-discussion-quality.test.mjs:97`、`:109`。
  搭建与清理：夹具只读；临时输入同进程创建并在 `finally` 回收。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/step-coverage-attestation.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-P7-GATE-EXIT；目标断言是「夹具 D 的 `exit_code=1` 且
  `declared` 含 12 行」；改前该断言失败（`blocked` 不读 `steps_unattested`），改后通过。
- **GREEN 判定器**：ORACLE-P7-GATE-EXIT；同一用例改后通过；
  反向行为是分母缩水、仅计数、第二处实现三种都探不出通过。
- **证据**：planned:quality/evidence/p7/aggregate/ 三份读数与 `denominator-readback.json`；
  planned:quality/evidence/p7/test-change-requests/ 四处 RED 原件与 `tcr.md`（含 sha256）。
- **覆盖上限**：只证本模块与 run-checks 面；close 面要在真实任务根上才算，未跑记 incomplete。
- **停止 / 恢复**：改 core 才能点名 → 停，先走 `declared` 承载；
  夹具任务根读不到 → unavailable 与 owner；不静默跳过未留痕阶段。
- **完成**：前置：新用例与 run-checks 有真实 argv、exit 与原输出。
  完成条件：验收 2 九个读数由独立读者重放；close 面未执行时那一项记 incomplete 并写 owner；
  分母前后一致可读；反向三例都被判不合格。语义未执行记 incomplete。

### T018 — 让就绪门探针必须有真输出

为什么做：读取侧只 `existsSync` 收据与输出，录制侧也只存 ref；一条 `test -r` 加 0 字节输出
就能录成 pass。任务二 13 份就绪门全 pass 而对应输出 0 字节（`decision-log.md:1225`）。
这对应包十五第 3 行与验收 3。不修则「开工就绪」永远是形式。
为什么这条能解决：判据改成读输出内容——非空白字符数大于零；
录制侧拒绝空输出写成 pass；读取侧读字节而不只读存在；摘要进指纹，输出被清空即失效。
交付什么：夹具 R1 录制即被拒、读取改前退 0、改后退非零并点名；
夹具 R2 两向都退 0 且原件有输出摘要。
失败信号是空输出仍 pass，或判据用命令名黑名单代替读内容。
不做什么：不把 `test` 从允许清单里删掉（它仍是合法只读命令，只是没有输出就不能算证据）；
不改五列表形；不重写历史 13 份原件。
前置：`run-checks.mjs:398-415`、`:616-790`、`stage-runtime.mjs:1391-1475`、
`stage-content-contracts.mjs:1293` 与 `readinessFingerprint`；夹具 R1、R2。
怎么做：先在录制侧算 stdout 非空白字节数，为零即抛具名错误，不写 pass 原件；
在原件探针里加 `output_bytes` 与 `output_sha256`；再在读取侧读输出文件内容，
空白即 `readiness.empty-output`；最后把输出摘要并入 `readinessFingerprint`。首改是录制侧。
怎么验收：新用例 RED 非零、GREEN 0；再按验收 3 的六个读数与四条反向重放。
下游（含何时停）：P1–P6 的就绪行期望由各自写主复核；本卡只改语义与读取器。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T018
- **来源 / FR / AC**：包十五第 3 行逐字：开工就绪门的探针必须有真实输出，只写一条 test -r；R-068。
  不算就绪（`decision-log.md:1225`）。验收 3 的六件。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1225`。
- **输入**：三份代码当前字节；`phaseReadinessRows` 与 `readinessProbeArgv` 的现状；
  夹具 R1、R2、R3 与形状来源行号；任务二 13 份原件可读：
  `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-code-20261124/quality/tests/2026-11-26-008-readiness-p13.json`
  等；夹具只抄形状，原件与夹具分列。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs` 的就绪录制段；
  `tools/cli/run-checks.mjs` 的 `runReadinessChecks` 与 `readinessEvidenceStatus`；
  `runtime/stage/stage-content-contracts.mjs` 的 `readinessFingerprint`；
  `tests/contract/readiness-probe-output.test.mjs`（新增）；
  符号：`runReadinessChecks`、`readinessEvidenceStatus`、`readinessFingerprint`、`output_sha256`。
  `tests/contract/build-code-readiness.test.mjs`（补真输出用例，走 TCR）。
- **动作**：录制侧在 `captured` 之后算 `stdout` 的非空白字节数，为零即抛
  `ORACLE-PHASE-READINESS: … empty-output`，不写 pass 原件；
  原件探针加 `output_bytes`、`output_sha256` 与 `targets`（本次读到的路径或仓库事实）。
  读取侧把 `outputReadable` 从 `existsSync` 改成读文件内容、算非空白字节、汇总 `targets`：
  单条为零给 `readiness.empty-output`；整张表所有机器探针 `targets` 都为空给
  `readiness.no-target`（表级，不逐条强制，避免把 `git rev-parse`、`node --version` 误杀）。
  缺 `output_sha256` 时：本任务材料根内给 `readiness.missing-digest` 并拒绝；
  归档或历史材料根记 `unavailable`（历史只读、不重判），两者不得混写。
  指纹把输出摘要与 `targets` 并入，使清空输出或换掉读取对象后原件失效。
  既有 `test` 允许项不动：拒的是空输出与零对象，不是命令名；`test -r` 因无 stdout 被拒。
- **输出 / 失败**：`readiness.empty-output`、`readiness.no-target`、`readiness.missing-digest`、
  `readiness.drift` 四种具名原因；pass 原件必带输出字节数、摘要与 `targets`。
  失败信号：零字节仍 pass；`echo ok` 这类零对象仍 pass；用命令名黑名单；只读存在。
- **边界 / 禁止改动**：不改五列表头与行形；不改 `readinessProbeArgv` 的只读允许清单语义；
  不改 `readiness.v2` 的既有字段名；不重写历史原件。
  它们分别是计划作者材料、只读安全边界、既有记录消费者与历史事实。
- **依赖**：无。
- **测试层级 / 技能**：录制面与读取面各一条真实入口；模块断言补指纹；主技能 backend-testing。
  浏览器、服务、迁移不适用。
- **场景 / 夹具或服务**：正例是夹具 R2 两向退 0 且有摘要。
  反例是夹具 R1 的 0 字节、只剩空白、缺摘要字段，以及夹具 R3 的零读取对象。
  搭建与清理：0 字节被测件落 fixtures 并标注；临时输入同进程创建并在 `finally` 回收。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/readiness-probe-output.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-PHASE-READINESS；目标断言是「夹具 R1 读取退非零并点名
  `readiness.empty-output`」；改前该断言失败（只查存在），改后通过。
- **GREEN 判定器**：ORACLE-PHASE-READINESS；同一用例改后通过；
  反向行为是黑名单、只查存在、把字节数写进判据却不读内容、零对象四种都不通过。
- **证据**：planned:quality/evidence/p7/readiness/ 六份读数（每读数一份）：
  `before.txt`、`after.txt`、`record-refusal.txt`、`no-target.txt`、
  `good-probe.txt`、`blank-output.txt`；
  0 字节被测件单列，不当证据。
- **覆盖上限**：只证就绪门的录制与读取能拒空输出与零对象；不证探针输出与它就绪主张的
  语义相关性（那要读者按就绪表逐行判，未读记 incomplete），不证历史 13 份原件的真实性
  （只读保留、不重写）。
- **停止 / 恢复**：真实 build-code 入口不可跑 → 记 unavailable 与 owner；
  要改五列行形 → 停，回 `lead`；不把空输出例外成「人判项」。
- **完成**：前置：录制与读取两面有真实 argv、exit 与原输出。
  完成条件：验收 3 六个读数与四条反向由独立读者重放；夹具 R1 两向读数齐；
  夹具 R2 原件有输出字节数、摘要与 `targets`；夹具 R3 零对象被拒；
  历史原件未被重写。语义未执行记 incomplete。

### T019 — 让末道门禁读内容，不读字符串与计数

为什么做：任务五末道门禁是 17 条中文字符串与计数（`includes("方法正文在哪")`、`packs===10`），
002/003 两份输出 0 字节仍退 0（归档卡 `P9-…md:918`）。这对应包十五第 2 行与验收 4。
不修则最终门禁继续用「文件里有这句话」冒充验收。
为什么这条能解决：读取器只认执行事实——每行证据必须是一份本次窗口内的回执
（argv、exit_code、stdout_ref、executed_at），档位必须与退出码语义一致，输出要非空；
正文原句只打印，不作通过条件。六件面里「怎么验」「怎样算通过」必须指向同一份回执。
交付什么：夹具 G 改前退 0、改后退非零并逐行点名 `empty-output`、`no-receipt`；
夹具 G2 的判决与行为不符行点名 `verdict-mismatch`；夹具 H 退 0；
P7 本卡六件面退 0，删一件或换坏指针的副本退非零并点名。
失败信号是空 stdout、汇总替代逐行、`not_required` 或退出 0 当结论。
不做什么：不回改归档卡与历史门禁；不新增第二套 AC 权威；
不改 `spec.md` Appendix A（同步归 lead）；不把门做成只数六件标签。
前置：P6 V4-8/V4-9 判法与 `check-phase-acceptance.mjs` 设计位；
归档卡 `:918` 可读；夹具 G、G2、H 与两份单卡负控副本；`ACCEPTANCE_RESULTS` 词表；
本阶段开工时点（判 `stale-receipt` 用）。
怎么做：先实现 `--final --ac=<表>` 面：逐行把证据解析成回执
`{argv,cwd,exit_code,stdout_ref,executed_at}`，读 `stdout_ref` 内容；
档位与退出码语义比对（pass↔0，fail↔非零），`executed_at` 必须不早于本阶段开工。
缺回执给 `no-receipt`，输出为空给 `empty-output`，语义不符给 `verdict-mismatch`，
早于窗口给 `stale-receipt`。正文原句只打印，不进通过条件。
再实现 `--phase=<卡>` 面：六件各要指针；「怎么验」「怎样算通过」两件必须指向一份回执，
其余四件指向路径或编号；证据件解析非空；谁判非空且不是实现者；缺指针给 `no-pointer:<件名>`。
两面都输出 `rows[]`／`items[]` 与汇总；stdout 空或只有汇总一行即内部错误退 2。
首改是新文件骨架。
怎么验收：新用例 RED 非零、GREEN 0；再按验收 4 的十一个读数与六条反向重放；风险接受面另跑 `npx --no-install vitest run tests/contract/terminal-risk-acceptance.test.mjs`。
下游（含何时停）：末验读者用这两条命令；P6 卡写主归属未裁决时停落盘，回 `lead`。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T019
- **来源 / FR / AC**：包十五第 2 行逐字（`decision-log.md:1224`）；归档卡 `:918` 的 17 条原文；R-068。
  P6 V4-8/V4-9（`P6 卡:315-320`）。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1224`。
- **输入**：归档卡 gate_cmd 原文；`acceptance-evidence-validator.mjs` 的 `ACCEPTANCE_RESULTS` 词表；
  `phases/P6-parallel-goals-and-closeout.md` 的末验读回表设计；
  夹具 G、G2、H、H2、G3 与两份单卡负控；002/003 原件可读：
  `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-acceptance-20261126/quality/evidence/gate-results/` 的 002（exit 0、`output_bytes=0`、文件 0 字节）与 003（同样 exit 0、`output_bytes=0`、文件 0 字节）两份都是零输出通过；
  归档卡 `specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`
  与 17 条原文；本阶段开工时点。
- **文件 / 符号**：`tools/cli/check-phase-acceptance.mjs` 新增 `checkPhaseAcceptance` 与 `main`；
  `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 风险接受段（答复原件与本条风险的绑定）；
  `tests/contract/phase-acceptance-readback.test.mjs` 新增；
  `tests/contract/terminal-risk-acceptance.test.mjs`（补同对象通过、错对象拒绝、共用答复拒绝三例；既有 accepted-risk 夹具要按新绑定改答复原件，属行为变化，先提 TCR、保留改前输出）；
  `docs/standard-workflow.md` 一句规则；`CONSTITUTION.md` 不动（宪法只由 P4/T007 改）；
  归档卡只读引用（不改字节）：`specs/archive/delivery-quality-acceptance-20261126/phases/P9-包级覆盖补齐与根治.md:918`；
  `quality/evidence/p7/final-gate/retired-17-gate.txt` 与 `.sha256`。
  符号：`checkPhaseAcceptance`、`main`、`terminalAssessmentQuality`、`risk_acceptances`、`authorized_risk_finding_ids`；文档侧符号不适用 — 原因是两句规则是正文，不是可调用符号。
- **动作**：`--final` 面先取应验集合：逐条读 `spec.md#Appendix A — 验收判据（唯一权威）` 的
  `- [ ] **AC-…**` 行，得到全部 AC 编号；`--ac` 表只作证据表，不得缩集合。
  每行按判定方式选一条路：机器行把证据解析为执行回执
  `{argv,cwd,exit_code,stdout_ref,executed_at}` 并读 `stdout_ref` 内容；
  人读行读独立判者、原始读回与具体反例，不要求 argv 与退出码。
  档位与退出码语义比对（pass↔0、fail↔非零）只对机器行；`executed_at` 不早于本阶段开工。
  缺回执给 `no-receipt`、输出为空给 `empty-output`、语义不符给 `verdict-mismatch`、
  早于窗口给 `stale-receipt`、人读行缺独立判者给 `human-judge-missing`；
  表里缺应验 AC 给 `ac-missing:<编号>`、多出未注册编号给 `ac-unknown`、
  同一编号两行给 `ac-duplicate`；任一命中退 1。正文原句只打印，不作通过条件。
  `--phase` 面逐件读六件：每件至少一个可回读指针；「怎么验」「怎样算通过」必须指向一份回执，
  其余四件指向路径或编号；证据件解析非空；谁判非空且不是实现者；缺指针给
  `no-pointer:<件名>` 并退 1。
  两面都输出 `rows[]`／`items[]` 与汇总；stdout 空或只有汇总一行退 2。
  非法输入也退 2：未知参数、重复参数、缺值、`--phase` 指到不存在的卡、
  `--ac` 指到不存在的表，各给具名错误，不得退 0。
  不使用 `includes()` 命中、标题计数或文件存在作为通过条件。
  风险接受面改在 `terminalAssessmentQuality`：读 `reply_ref` 原件的 `decision` 与 `material_refs`，
  要求 `decision === "accept-risk"` 且定位项（审查原件路径 + `#<finding_id>`）的片段等于当前 finding；
  同一 raw 内两条 `accepted_risk` 不得共用同一 `reply_ref`。缺定位项或片段不符给
  `risk acceptance reply authorizes another risk`，答复共用给
  `risk acceptance reply shared across risks`，不再以「答复是原件子串 + 授权集合含本 finding」判闭合。
  本读取器只保留 4 条与当前承诺直接对应的判据（#16、#17 在本读取器，#14 在 T020、
  #15 在 T016）。旧门第 1–13 条只判历史任务（包清单、覆盖表、角色名、
  `package-coverage-ledger.md`、`direction-to-phase-checklist` 等），不再逐条复刻；
  它们的机器可判部分由通用回执校验与 `--reject-string-gates` 承接。
  每条写清输入与判负条件，缺一条即该检查不存在：

  16 `section-empty`：**共用第十一问的覆盖判据**节体为空，或用它判漏包反例判不出即负。
    原对象「`## 包级覆盖镜头`」已被 P3/T005 删除（零消费者，覆盖并入第十一问），
    本卡不再要求那一节——否则 P3 正确落地后 P7 的终门必然报错，跨 Phase 验收无法同时通过。
  17 `section-empty`：`## 不审什么` 节体为空，或对越界反例判不出「不该审」即负。

  每条检查只认输入与判负条件，不认句子是否存在；误杀只会多拦，不会放行。

  同一任务里执行退休动作：先存 `retired-17-gate.txt` 与 sha256；归档卡保持不动
  （不删历史、不改字节）；再开 `--reject-string-gates`，对 `node -e` 里含
  `includes(`／`=== 数字`／`>= 数字`／中文字面正则的门判 `string-gate` 退 2。
  全仓搜 `方法正文在哪`、`packs===10`，只允许命中本卡、证据副本与归档卡历史原件。
  在 `docs/standard-workflow.md` 的质量检查段加一句（不碰 `CONSTITUTION.md`）：
  门禁查到未留痕、未取得或 unavailable 时必须退非零；判据读命令输出、退出码与内容比对，
  不读字符串包含与标题计数。两句都指本卡读取器与 `AC-GATE-001`，不新增第二个权威。
- **输出 / 失败**：`rows[]`／`items[]` 逐行具名原因与汇总；退 0 只表示每行都有本次窗口内、
  与档位一致的回执且输出非空；人读行退 0 只表示独立判者、原始读回与反例齐备。
  失败信号：空输出退 0；汇总替代逐行；`not_required`/退出 0 当结论；只数标签；
  用非空正文代替回执；对只能人读的 AC 套 pass↔exit 0；缺应验 AC 仍退 0。
- **边界 / 禁止改动**：不改归档卡与历史门禁脚本；不改 `spec.md`、`decision-log.md`、索引；
  不改 `acceptance-evidence-validator.mjs` 的词表；不改 P6 卡。
  它们分别是历史原件、全局权威、既有词表与另一写主。
- **依赖**：无。P6 设计位是输入；写主冲突由 lead 裁，未裁前停落盘。
- **测试层级 / 技能**：CLI 真实入口 + 负控副本；主技能 backend-testing。
  浏览器、服务、迁移不适用。
- **场景 / 夹具或服务**：正例是夹具 H 与 P7 本卡通过。
  反例是 002/003 的 0 字节、无回执的标签行、无判者、档位与退出码不符、回执早于本阶段、
  人读行缺独立判者、删掉一行未通过的 AC。
  搭建与清理：夹具只读；负控副本落 `quality/evidence/p7/final-gate/`，不写回真实卡。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/phase-acceptance-readback.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-P7-GATE-EXIT；目标断言是「夹具 G 退非零且 `rows[]` 点名
  `empty-output` 或 `no-receipt`」；改前该断言失败（读取器不存在，归档脚本对同一夹具退 0），改后通过。
  风险接受面的目标断言是「同一审查另一条 finding 的答复仍让本 finding 闭合」——改前通过（假绿），
  改后必须报 `risk acceptance reply authorizes another risk`。
- **GREEN 判定器**：ORACLE-P7-GATE-EXIT；同一用例改后通过；
  反向行为是空输出、汇总替代、`not_required` 当通过、非空正文代替回执四种都不通过。
- **证据**：planned:quality/evidence/p7/final-gate/ 八份读数与夹具 G、G2、H；
  `human-read.txt`、`ac-set.txt`（人读正例与应验集合负例）；
  `retired-17-gate.txt` 与 `retired-17-gate.sha256`（改前失败原件，只读）；
  归档卡当前该行原文（未改，只读引用）。
- **覆盖上限**：只证读取器两面能拒无回执、空输出、判决与行为不符、过期回执与缺指针，以及风险接受面能拒错对象答复与共用答复；不证用户答复本身的真实性（只核原件链与绑定）；
  不证每条 AC 的业务结论正确，不证判者的真实独立性（只核名字与声明）；
  17 条替代只证「旧门被删、新判据能判失败」，不证每条新判据在真实材料上都不误杀
  （误杀只会多拦，不会放行）。`string-gate` 只拒不放，不当作通过判据。
- **停止 / 恢复**：P6 写主冲突未裁 → 停落盘，回 `lead`；
  归档卡不可读 → 改前读数记 unavailable；不造原型冒改前。
- **完成**：前置：两面各有真实 argv、exit 与原输出；负控副本可复放。
  完成条件：验收 4 十一个读数与六条反向由独立读者重放；
  夹具 G 改前 0、改后 1 且逐行点名；夹具 G2 的 `verdict-mismatch` 可读；
  夹具 H 与 P7 本卡退 0；夹具 H2 的人读行通过、缺独立判者负例退非零；
  夹具 G3 缺 AC 行退非零并点名；删一件与坏指针两份副本各自退非零并点名。
  语义未执行记 incomplete。

### T020 — 让门覆盖差集非空即拦

为什么做：`declaredGateCoverage` 的注释逐字写着非空差集只是报告、从不改退出码
（`delivery-claims.mjs:689-691`）；`p5-gate-coverage.test.mjs` 还把这条写成了断言。
这对应包十五第 4 行（该行正本归 P8，本卡不承接）与验收 5；本卡只判「声明了哪些门、
哪些被捕获、哪些不可执行」，不判产物被哪个动作读。不修则差集永远只是表上一句话。
为什么这条能解决：差集算完就判——有卡零声明、有卡没被捕获覆盖、有占位命令、
有不可读声明，任一非空即退非零并逐项点名；轻档无卡不产差集、不失败。
「产物被下游动作读」不在本卡判据内，那条正本在 P8，本卡只保证门覆盖这一侧不假绿。
交付什么：夹具 I 改前退 0、改后退非零并点名；夹具 J 退 0；每项能指到卡行或捕获 ref。
失败信号还包括把「有捕获」当「被消费」——本卡不产这个结论。
失败信号是差集只打印、有卡零声明当闭合、`not_required` 当覆盖。
不做什么：不新增覆盖账本；不改 `p5` 的旧断言去求绿（走 TCR）；
不改轻档材料形；不改捕获写出面。
前置：`delivery-claims.mjs:692-760` 当前字节；`check-delivery-claims.mjs:40` 的退出；
夹具 I、J；旧断言原文（`p5-gate-coverage.test.mjs:1-5`）。
怎么做：先在 `declaredGateCoverage` 返回值加 `difference` 与 `exit_code`：
`uncovered`、`unreadable`、`unexecutable`、`orphan`、`undeclared`（有卡零声明）任一非空即 1；
再把 `gate_coverage.exit_code` 接进 `readDeliveryClaims` 与 CLI 退出；
CLI 退 0 只当 claims 通过且差集为 0；`not_required`（任务根没有 Phase 卡）记 `not-applicable` 并退 0，
有卡零声明进 `undeclared` 并退非零。
最后重写 `p5-gate-coverage.test.mjs` 的输入为夹具 I、J，不再依赖任务四现场路径（路径存在，但夹具隔离更稳），
旧断言按 TCR 登记。
怎么验收：新用例 RED 非零、GREEN 0；再按验收 5 的六个读数与四条反向重放。
下游（含何时停）：末验读者与关闭读者读同一退出；轻档判失败的口径未裁时停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T020
- **来源 / FR / AC**：包十五第 4 行逐字：每类机制的产物要写成「哪个动作必须读它」，；R-068。
  不许只列产物名或「已交付」（`decision-log.md:1226`）；包七第 7 行同义（`decision-log.md:495`）。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1226`。
- **输入**：`delivery-claims.mjs` 当前字节；`check-delivery-claims.mjs` 的退出段；
  `p5-gate-coverage.test.mjs` 的旧断言与旧输入路径；夹具 I、J；
  任务四原目录可读：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-code-20261124`。
- **文件 / 符号**：`runtime/task/delivery-claims.mjs` 的 `declaredGateCoverage` 与
  `readDeliveryClaims`；`tools/cli/check-delivery-claims.mjs` 的退出；
  `tests/contract/gate-coverage-difference.test.mjs`（新增）；
  `tests/contract/p5-gate-coverage.test.mjs`（输入换夹具，走 TCR）。
  符号：`declaredGateCoverage`、`readDeliveryClaims`、`difference`、`exit_code`。
- **动作**：`declaredGateCoverage` 加 `difference`
  {uncovered, unreadable, unexecutable, orphan, undeclared} 与 `exit_code`
  （有 Phase 卡且声明为零时 `undeclared` 非空；无卡时全空、不失败）。
  `readDeliveryClaims` 把该 `exit_code` 放进 `gate_coverage`；
  CLI 退 0 条件改为 claims 通过且差集为 0；无卡轻档 `not_required` 记 `not-applicable` 并退 0，
  有卡零声明进 `undeclared` 并退非零。
  `unexecutable` 逐项带卡行号与命令原文；`uncovered` 逐项带阶段号与声明行号。
  重写 `p5` 用例输入为夹具 I、J，旧断言「非空差集从不失败」按 TCR 删除并附改前 RED。
  第 14 条替换落在本卡：读 build-plan 产出声明（如 `package-coverage-ledger.md`）有没有
  下游调用点或消费者字段；只有名字没有调用点给 `no-consumer` 并进差集，不只打印。
- **输出 / 失败**：`gate_coverage.exit_code`、五类差集逐项、具名退出原因。
  失败信号：差集非空仍 0；有卡零声明当闭合；只打印不判；计数无名字。
- **边界 / 禁止改动**：不改捕获写出与 `gate-results.v1` 形；
  不改 `spec.md`、`decision-log.md`、索引与其它卡；不改轻档材料形。
  它们分别是既有 producer、全局权威与轻档已定边界。
- **依赖**：无。
- **测试层级 / 技能**：CLI 真实入口 + 模块断言；主技能 backend-testing。
  浏览器、服务、迁移不适用。
- **场景 / 夹具或服务**：正例夹具 J 退 0；反例是缺声明、占位命令、零声明、孤儿捕获，以及把「有捕获」当「被消费」。
  搭建与清理：夹具副本只读；不写真实任务根。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/gate-coverage-difference.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-P7-GATE-EXIT；目标断言是「夹具 I 退非零且
  `difference.unexecutable` 非空」；改前该断言失败（差集从不改退出），改后通过。
- **GREEN 判定器**：ORACLE-P7-GATE-EXIT；同一用例改后通过；
  反向行为是只打印、有卡零声明闭合、`not_required` 当覆盖、有捕获当被消费、
  无卡轻档误判失败五种都不通过。
- **证据**：planned:quality/evidence/p7/gate-coverage/ 四份读数与旧断言 TCR。
- **覆盖上限**：只证差集判定与 CLI 退出；不证每张卡的 gate_cmd 本身有效，
  不证捕获产物真实（另有 owner）。
- **停止 / 恢复**：夹具缺 facts → unavailable 与 owner；
  轻档无卡要判失败 → 停，回 `lead` 裁；不改旧断言求绿。
- **完成**：前置：CLI 与模块有真实 argv、exit 与原输出；TCR 有旧断言、新断言与改前 RED。
  完成条件：验收 5 六个读数与四条反向由独立读者重放；
  夹具 I 改前 0、改后非零并逐项点名；夹具 J 退 0；旧断言有 TCR 与独立审查引用。
  语义未执行记 incomplete。

### T021 — 让预算分支真的走过

为什么做：`main-agent-cost.md` 只写不读，`phase_budget` 与 `acceptance_cost_total` 没有任何消费者，
预算分支写了没有真实走过；任务三与任务五的成本计量是 0 次（`decision-log.md:1231`）。
这对应包十五第 9 行与验收 6。不修则「收口成本」永远是一句话。
为什么这条能解决：把两处接起来——卡上的预算与账本里的真实读数——
求值出 under/between/over/unrecorded 四支，每支有不同输出与退出；
缺读数或分支未决就不让收口步判完成。
交付什么：真实读数走 under 退 0；受控件走 between 与 over 各有可辨输出与退出；
缺账本夹具退非零且 `closeout` 步判未留痕；build-code 收口段不再写「不再产出 stage-handoff」，
旧句改写后与 P9/T032 的交接声明同源。
失败信号是 0 或空值当读数、预算做成自动判死、只读账本不读卡。
不做什么：不改账本列数与写入方法；不新增预算账本；不把预算变硬杀；
不重做上线前已关闭阶段的产物（按 `pre-gate` 记 incomplete）；不改交接第五行的格式（归 P9/T030），
只把旧句改成指向该合同的短句。
前置：`measure-main-agent-cost.mjs:193-198`、`:703-758` 当前字节；
Phase 卡的 `acceptance_cost_total` 与 `phase_budget` 字段；
closeout 步在 `steps.json` 的 step_slug；真实账本或会话读数。
怎么做：先写 `runtime/task/stage-cost.mjs` 的 `evaluateStageCost`：
读卡预算、读账本行、取活动分钟（`activeUnionMs`）、命令数（`commandCalls`）、
外部等待（`waitingMs`，必须 `source==="ledger"`；`reviewProviderUsage` 只进 reasons），
任一非 available 即 `unrecorded` 并给提供者；再按阈值求四支。
不新建第二个成本 CLI：分支与读数由 `check-stage-steps.mjs --json` 的 `step_gate.cost` 暴露，
P9/T031 的 `measure-main-agent-cost --read` 复用同一 `evaluateStageCost`，账本只有一个读入口。
`unrecorded` 或分支未决时该步判未留痕并点名，不改 steps.json。
最后在 `workflows/build-code/SKILL.md` 收口段与 `skills/stage-reflection/SKILL.md` 第 3 步
各加一句：先 record 再 check，读回三读数与分支；同批在该收口段把 `:336` 的
「不再产出 stage-handoff」旧句改写成「收口产出并声明交接（第五行、下一步与成本行按
`skills/stage-handoff/SKILL.md`）」，指向 P9/T032 的 `completion_evidence` 声明，使 P9 只读
该段也读不到与交接相反的旧句。
怎么验收：新用例 RED 非零、GREEN 0；再按验收 6 的五个读数与四条反向重放。
下游（含何时停）：末验读者读四支读数与 `pre-gate` 清单；要改账本列数即停，回 `lead`。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T021
- **来源 / FR / AC**：包十五第 9 行逐字：每个阶段收口必须有成本读数：活动分钟、命令数、；R-068。
  外部等待（`decision-log.md:1231`）；包七第 14 行同义（`decision-log.md:535`）。
  R-068（`decision-log.md:99`）；FR-GATE-001；AC-GATE-001（`spec.md:1193-1199`）；源行 `decision-log.md:1231`。
- **输入**：`measure-main-agent-cost.mjs` 与账本行的当前形状；Phase 卡预算字段；
  `step-consumer-design.md:106` 的 closeout 完成判据；真实账本或会话；缺账本夹具。
  producer＝`p7-fixture-maker`（受控派生行），consumer＝`p7-gate-dev`。
- **文件 / 符号**：`runtime/task/stage-cost.mjs` 新增 `evaluateStageCost`；
  `tools/cli/check-stage-steps.mjs` 的 closeout 步分支与 `step_gate.cost` 投影；
  `workflows/build-code/SKILL.md` 收口段；`skills/stage-reflection/SKILL.md` 第 3 步；
  `tests/contract/stage-cost-branch.test.mjs` 新增。
  符号：`evaluateStageCost`、`step_gate.cost`、`step_slug=closeout` 分支；文档侧符号不适用 — 原因同上。
- **动作**：`evaluateStageCost({phaseCard, ledger, stage})` 返回
  {branch, readings:{active_minutes, command_calls, external_wait}, reasons, exit_code}。
  阈值取卡上 `phase_budget.soft_min` 与 `hard_min`；缺字段即 `unrecorded`。
  under → 0；between → 需具名拆分或缩减理由，缺则 1 且 `reason="no-split-reason"`；
  over → 需 human-confirm ref，且 ref 同时绑当前阶段与超限窗口，缺或未绑给 `decision-unbound` 并退 1；
  unrecorded → 1 并给提供者。`step_gate.cost` 输出 `{branch, readings, reasons, exit_code}`，非空；
  `readings.external_wait.source` 必须是 `ledger`。
  `check-stage-steps.mjs` 对 `step_slug === 'closeout'` 的步骤调同一求值：
  非 0 时该步 `judgment='未留痕'`、`state='incomplete'`，gap 写分支与缺项。
  两处方法各加一句接线，写明先 record 再 check、读回三读数与分支；build-code 收口段的
`不再产出 stage-handoff` 旧句同批改写成交接声明句，不再保留与 P9/T032 相反的文本。
  上线前已关闭阶段按 `pre-gate` 记 incomplete，owner＝`lead`，
  恢复＝用 `measure-main-agent-cost --from/--until` 补记窗口；最终报告逐条列。
- **输出 / 失败**：四支各有不同 `branch` 字段与退出；closeout 步判词可读。
  失败信号：0 当读数；预算自动判死；只读账本不读卡；缺读数静默通过；
  派生行替代真实 under；旧 human-confirm ref 未绑阶段或窗口。
- **边界 / 禁止改动**：不改 `main-agent-cost.md` 的列数与写入方法；
  不改 `workflows/*/steps.json`；不改 `phase-template.md` 的预算字段说明；
  不改末链与 AC 状态。它们分别是账本 owner、步骤表 owner、P6 写集与末验判据。
- **依赖**：T016（复用同一 `step_gate` 的步判入口，且同文件串行）。
- **测试层级 / 技能**：真实读数 + 受控派生 + 真实步判三面；主技能 backend-testing。
  浏览器、服务、迁移不适用。
- **场景 / 夹具或服务**：正例是真实 under、派生 between/over、缺账本 unrecorded。
  反例是 0 值、无理由、无决定 ref。
  搭建与清理：派生行写明只改一列；临时输入同进程创建并在 `finally` 回收。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/stage-cost-branch.test.mjs`
- **预期退出码**：RED 目标失败时非零（本组目标断言失败，退出 1）；GREEN 时 0。
- **RED 目标失败**：ORACLE-P7-GATE-EXIT；目标断言是「缺账本夹具退非零且 closeout 步判未留痕」；
  改前该断言失败（没有任何消费者读账本与预算），改后通过。
- **GREEN 判定器**：ORACLE-P7-GATE-EXIT；同一用例改后通过；
  反向行为是 0 值、自动判死、只读账本三种都不通过。
- **证据**：planned:quality/evidence/p7/cost/ 七份读数。
- **覆盖上限**：只证读数求值与两处接线，能拒缺读数、零值、未绑决定与派生替代；
  不证会话日志完整，不证上线前已关闭阶段的真实成本（记 incomplete），
  不证 human-confirm ref 的真实性（只核阶段与窗口绑定）。
- **停止 / 恢复**：真实账本与会话都不可读 → unavailable 与 owner；
  要改账本列数 → 停，回 `lead`；`pre-gate` 之外不得留例外；
  build-code 收口段仍留「不再产出 stage-handoff」旧句或 P9/T032 声明未交时，P9 的子面 4 记 blocked
  与 owner=`phase9-dev`，不把旧句读成已完成。
- **完成**：前置：四支读数各有真实 argv、exit 与原输出；派生行写明只改一列。
  完成条件：验收 6 五个读数与四条反向由独立读者重放；
  under 用真实读数且 `external_wait.source==="ledger"`；between/over 的 `branch` 与
  失败原因各自可读；缺账本时 CLI 与步判都非通过；`pre-gate` 清单进最终报告。
  语义未执行记 incomplete。

## 派发预算

- **各次派发做什么**：写卡一次（本卡，`p7-gate-semantics`）。
  造夹具一次（`p7-fixture-maker`，只造件不判件，五类夹具一次交）。
  实现一次（`p7-gate-dev`，六张卡同一会话串行，不拆六个写主）。
  独立审查一次（未参与实现的审查者，按六组验收的判据读 diff 与读数）。
  独立测试一次（`p7-gate-reader` 与 `p7-cost-reader`，只读执行，不改代码与夹具）。
  末验读者一次（消费本卡交接）。
- **哪一段与谁并行**：六张卡的设计可并行；夹具制作与实现可并行（夹具先交）。
  落盘串行，因为 `check-stage-steps.mjs` 被 T016 与 T021 同写，且
  `workflows/build-code/SKILL.md` 与 `skills/stage-reflection/SKILL.md` 有前序写主。
- **超过预算写理由**：本卡不额外多派；若六组验收需要分开读者，
  多派的那一次由 `lead` 批准并写下代价与范围。
- **审查轮次**：按本卡与 `skills/wh-review/SKILL.md` 的任务级限制写，不写成全仓上限。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的「回读契约」单列。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`
- **写入集**：只作推荐，不校验。`tools/cli/check-stage-steps.mjs`；
  `runtime/task/step-coverage.mjs`；`tools/cli/run-checks.mjs`；
  `tools/cli/stage-runtime.mjs`；`runtime/stage/stage-content-contracts.mjs`；
  `runtime/task/delivery-claims.mjs`；`tools/cli/check-delivery-claims.mjs`；
  `tools/cli/check-phase-acceptance.mjs`；`runtime/task/stage-cost.mjs`；
  `workflows/build-code/SKILL.md`；
  `skills/stage-reflection/SKILL.md`；
  `docs/standard-workflow.md`；
  `tests/contract/check-stage-steps.test.mjs`；
  `tests/contract/check-stage-steps-gate-exit.test.mjs`；
  `tests/contract/step-coverage-attestation.test.mjs`；
  `tests/contract/run-checks-zero-attestation.test.mjs`；
  `tests/contract/n11-discussion-quality.test.mjs`；
  `tests/contract/build-code-readiness.test.mjs`；
  `tests/contract/readiness-probe-output.test.mjs`；
  `tests/contract/phase-acceptance-readback.test.mjs`；
  `tests/contract/p5-gate-coverage.test.mjs`；
  `tests/contract/gate-coverage-difference.test.mjs`；
  `tests/contract/stage-cost-branch.test.mjs`；
  `tests/contract/terminal-risk-acceptance.test.mjs`（T019 补风险绑定正反例）；
  `quality/evidence/p7/final-gate/retired-17-gate.txt` 与 `retired-17-gate.sha256`。
  本卡自身是写卡产物，不进写集与跨 Phase 写序。
  索引 P7 行已在 `phases/index.md` 的 Execution Index，本卡不复写该行，只按该行对齐依赖与 consumer。
- **依赖**：`P6`。
  具体只依赖 **P6/T011–T013**（设计前置）；**不依赖 P6/T014 末验**——
  末验在 P10 之后运行、只读本卡交付，那是消费者关系，不是依赖边。
  与更早阶段同写 `check-stage-steps.mjs` 的部分是落盘写序，不是 blocked_by；
  落盘前重读两者当前字节。
- **消费者**：P6/T014 末验
- **gate_cmd**：`node tools/cli/verify-structure.mjs && npx vitest run tests/contract/check-stage-steps-gate-exit.test.mjs tests/contract/step-coverage-attestation.test.mjs tests/contract/readiness-probe-output.test.mjs tests/contract/phase-acceptance-readback.test.mjs tests/contract/gate-coverage-difference.test.mjs tests/contract/stage-cost-branch.test.mjs`
- **oracle**：ORACLE-P7-GATE-EXIT
- **evidence_path**：planned:quality/evidence/p7/gate-semantics/summary.json
- **STOP**：六组里任一组的改前读数取不到、改后读数与改前无差异、
  把 `not_applicable` 改写成已留痕、或拿派生行替代真实 under、
  或需要改 gap 表、账本列数、规格 AC、索引与其它卡的写主时停。
  只改输出不改退出码、用字符串或计数当通过、把空输出当通过，也停。
  任一处停都回 `lead`，保原失败原件与读数，不静默降级判据。
- **覆盖 AC**：AC-GATE-001（唯一注册，`spec.md:1193-1199`；六组读数见验收 1 至 6）；
  AC-ACCEPT-001（只作末验消费关系，不冒承接）。
- **Done**：前置（不作完成条件）：六组 gate 命令、结构检查与既有用例有真实 cwd、argv、exit
  与原输出；索引 P7 行与卡上写入集、依赖、consumer 一致。
  完成条件（只写效果）：验收 1 至 6 的读数由 `p7-gate-reader` 与 `p7-cost-reader` 重放并一致；
  夹具 A 改前 0、改后非零；夹具 B 退 0 且 `pass_set` 只含已完成与已留痕；
  夹具 D 改前 0、改后非零且逐行点名；夹具 R1 录制被拒、读取改后非零；
  夹具 G 改前 0、改后非零且满输出逐行点名；P7 本卡六件面退 0、删一件副本退非零；
  夹具 I 改前 0、改后非零并逐项点名；夹具 J 退 0；
  缺账本时 CLI 与 closeout 步都非通过；四支预算读数各有可辨输出。
  历史原件未被重写；`pre-gate` 阶段逐条列进最终报告。
  `summary.json` 有六组 `groups[].verdict` 与 `ac_verdict`：六组全 pass 才 pass，
  任一组 fail/incomplete 时 ac_verdict 不为 pass。
  语义未执行记 incomplete 并写判定者、观察协议与证据落点；
  外部原件不可读记 unavailable 并给提供者与恢复条件。
