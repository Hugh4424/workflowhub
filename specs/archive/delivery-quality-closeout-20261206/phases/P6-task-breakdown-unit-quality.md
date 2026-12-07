# Phase P6 — task-breakdown 与单元质量（R8、R12、R13、R15）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 本卡只覆盖包 6；包 4 的小改动整链、包 5 的 spec-maker 正文、包 7 的其它三单元不在本卡写集。

本文件写给本 Phase 的实施者、独立审查者与下一位读流程的人。

**路径基准**：本卡与 `spec.md` 里的 `quality/...` 都是任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206` 下的路径；仓库根下没有这些文件。`skills/`、`runtime/`、`tools/`、`workflows/`、`tests/`、`specs/` 才是仓库根相对路径。
读完要能指出：先改哪一处、按什么命令判、哪里会红、红后回哪里、谁先写谁接手。

## 为什么现在做，依据是什么？

task-breakdown 是四种类型的必经步骤，但它的十步在真实任务里只走两步：没有按规模说明哪些必做、简写时写什么；意图翻译逐条挤、拆包结果碎片化、方向审只是别处交来的供件。同时本任务已复现四个机械缺陷：发布包缺 small 正文与完成义务声明；small 步骤证据回落根表；历史拆包稿让人话卡出现 24 个缺口；七个步骤的方法标志全部未知。索引只列部分 Phase 时，解析器要求连号，让每个包都红。六份技能正文里历史留痕、重复指针与元讨论占 8.3%；P6 只删本包三份的可删三类（带 owner 行保留），三份合计 ≤2%。

- **结果**：十步每步有必做或简写且写清写什么；意图一次展示逐条确认；拆包结果一次展示；方向审成为第 9 条必做门；四缺陷各有真实修复读数；索引按实际已设计的 Phase 判；P6 三份技能删后逐文件 ≤1%（六份合计交包 7）。
- **非目标**：不改包 4 的小改动整链与 R14 异源归属；不改包 5 的 spec-maker 路线判据与 11 步结构（只加第 5 步完成信号一句「下游可开工实证」，补 R8）；不改包 7 的其它三单元正文；不改 decision-log 正文；不改历史原件；不新增检查器、负例、阶段或第二套账。
- **与其它 Phase 的区别**：P5 改 spec-maker 与路线归属；P6 改 task-breakdown、共用内核最低线、四缺陷与索引；P7 改其它三单元与 make-decision 派发节；P4 做小改动整链验收。
- **依据**：`decision-log.md:216-219`（包 6 原始需求）、`:223-245`（意图表）、`:86`（包目录）；`020-outline-skeleton.md:15,20,33`（包 6 边界与验收草案）；`research/2026-12-06-003-small-flow-facts-code.md` E1、E2、E4、E5、S1；`research/2026-12-06-005-small-flow-facts-method.md` F03、F06、F12；`spec.md#appendix-c`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-008 | 派发准备契约与四单元最低流程件统一，专项修 spec-maker | `decision-log.md:216` | 一份覆盖四单元的派发准备契约；五项最低流程件写在内核一处；四单元只加专业判据 | 四单元执行者｜接包与交卡时｜内核新节与 task-breakdown 到达条件｜能说出五项最低线｜不合并技能、不删专业判据 | T002、T009 的验收 |
| R-012 | task-breakdown 必须完整执行：意图翻译给用户看、拆包结果一次完整展示、方向审查 | `decision-log.md:217` | 十步逐条有产出；意图一次展示逐条确认；拆包结果一次展示；方向审真实执行 | 所有类型任务主会话｜拆包时｜task-breakdown 第 0、9 条｜能按十步交出全套产物｜不只走两步 | T001 的验收 |
| R-013 | task-breakdown 本身要修，它是所有类型任务的必经步骤 | `decision-log.md:218` | 按规模定必做与简写；简写写清写什么；所有类型质量一致；四缺陷逐项修 | 流程维护者｜改技能时｜规模表、四缺陷与索引｜能按档执行且质量项不减｜不新增检查器 | T001、T003–T007 的验收 |
| R-015 | 调研单元技能质量差的原因，用减法删废话 | `decision-log.md:219` | 量出六份技能四类比例；给可删清单；删历史、重复指针、元讨论；正常路径更短 | 六份技能读者｜每步找指令时｜`09-noise.md` 与删除后的正文｜能在更短正文里找到同一规则｜不只删字、不改矛盾成第二条规则 | T008、T009 的验收 |

## 本 Phase 交出什么？

- **本 Phase 结果**：一份带规模表、一次展示与方向审必做位的 task-breakdown；内核一节单元最低流程件；四缺陷的修复与真实读数；两处索引解析器改为已设计集合；六份技能的噪音测量、可删清单与删除；本卡、spec 增量、索引行与双路审原件。
- **改动前**：十步无规模规则；方向审是供件；人话卡按全部历史稿累积；发布包缺 small 两文件；small claim 被拒、`--check` 回落根表；七步 flags 未知；索引强制连号；六技能噪音 8.3%。
- **改动后**：十步每步有必做或简写；第 9 条四段含方向审；当前稿判据与同行正文可读；发布包含两文件；small 证据落 small 表；七步 flags 可读；索引按集合判；P6 三份可删噪音删尽、三份合计 ≤2%（六份合计交包 7）。
- **与相邻 Phase 的边界**：P5 未交付前不开工（共享 `unit-kernel`、`spec-maker`）；P6 不改 small 路线第 3/4 步；包 7 消费内核最低线与噪音清单；包 4 消费方向审必做位与索引修复。
- **主要风险**：索引放宽后漏卡；发布闭包重复或漏登记；删噪音删掉真实判据；P1/P2 旧卡在索引修好后暴露内容红。
- **下一步**：用户确认本卡后，由 run-phase 按依赖序 T001→T002→T003→T004→T005→T006→T007→T008→T009 实施；T001 先改 task-breakdown，T002 再改内核与到达条件指针。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `skills/task-breakdown/SKILL.md` | MODIFY | T001（规模表、第 0/9 条、`:39`） | T002（到达条件指针）、T008（删 2 行）；同文件不同字段，后写者开工前重读前写者字节 | FR-P6-001/002/003/004/010 |
| `skills/unit-kernel/SKILL.md` | MODIFY | T002（新增最低流程件节） | T008（删迁移/差异对照）；**P5 先写 R6/R10/归属段**，T002 开工前重读 P5 当前字节 | FR-P6-004/010 |
| `skills/spec-maker/SKILL.md` | MODIFY | T002（第 5 步完成信号加「下游可开工实证」） | T008（删历史块与重复句）；**P5 先交付 11 步正文**，两者开工前重读 P5 当前字节 | FR-P6-004、FR-P6-010 |
| `runtime/distribution/runner-release.mjs` | MODIFY | T003 | 无 | FR-P6-005 |
| `runtime/distribution/skill-bundle-release.mjs` | MODIFY | T003 | 无 | FR-P6-005 |
| `runtime/interface/record-step-evidence.mjs` | MODIFY | T004 | 无 | FR-P6-006 |
| `tools/cli/check-stage-steps.mjs` | MODIFY | T005 | 无 | FR-P6-007 |
| `workflows/make-decision/flows/small/SKILL.md` | MODIFY | T006 | 无 | FR-P6-008 |
| `workflows/make-decision/flows/small/steps.json` | MODIFY | T006 | 无 | FR-P6-008 |
| `runtime/task/material-workspace.mjs` | MODIFY | T007 | 无 | FR-P6-009 |
| `runtime/stage/stage-content-contracts.mjs` | MODIFY | T007 | 无 | FR-P6-009 |
| `runtime/review/provider-material-projection.mjs` | MODIFY | T007 | 无 | FR-P6-009（第三处连号） |
| `tests/contract/p6-task-breakdown-mandatory.test.mjs` | **NEW** | T001 | 无 | AC-P6-001/002/003 |
| `tests/contract/p6-unit-minimum-line.test.mjs` | **NEW** | T002 | 无 | AC-P6-004 |
| `tests/contract/p6-release-closure.test.mjs` | **NEW** | T003 | 无 | AC-P6-005 |
| `tests/contract/p6-small-step-evidence.test.mjs` | **NEW** | T004 | 无 | AC-P6-006 |
| `tests/contract/p6-breakdown-current-draft.test.mjs` | **NEW** | T005 | 无 | AC-P6-007 |
| `tests/contract/p6-small-method-flags.test.mjs` | **NEW** | T006 | 无 | AC-P6-008 |
| `tests/contract/p6-index-designed-set.test.mjs` | **NEW** | T007 | 无 | AC-P6-009 |
| `tests/contract/card05-provider-named-phase.test.mjs` | MODIFY | T007 | 无 | AC-P6-009 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 已由本卡作者写包 6 增量 | 后续包追加各自节 | 本卡不改规格正文 |
| `specs/delivery-quality-closeout-20261206/phases/P6-task-breakdown-unit-quality.md` | **DO NOT TOUCH** | 本卡 | 无 | 卡本身 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **DO NOT TOUCH** | 本卡作者已写 P6 行 | T007 只读核对，不改行 | 索引行与卡头写集一致 |
| `skills/decision-maker/SKILL.md`、`phase-maker`、`task-maker` | **DO NOT TOUCH** | 交 P7 | 包 7 按其写集删噪音 | 本卡只交清单 |
| `workflows/make-decision/flows/small/SKILL.md` 的第 3/4 步 | **DO NOT TOUCH** | 包 4 | 包 4 | 小改动路线去留归包 4 |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读，不改正文 |
| `specs/delivery-quality-closeout-20261206/phases/P1-*.md`、`P2-*.md` | **DO NOT TOUCH** | 旧方向草稿 | 无 | 只读保留，不进本包验收 |

共享路径：`skills/task-breakdown/SKILL.md` 由 T001→T002→T008 串行；`skills/unit-kernel/SKILL.md` 由 P5→T002→T008 串行；`skills/spec-maker/SKILL.md` 由 P5→T002→T008 串行（T002 加第 5 步完成信号，T008 删历史块）。后写者开工前重读前写者当前字节，不拿旧字节覆盖。

## 任务卡

### T001 — 十步必做与简写、一次展示、方向审必做位

本卡先把 task-breakdown 从「十条只有问句」改成「每步每档都有必做或简写」，再把意图与拆包结果各收成一次完整展示，并把方向审放进第 9 条。先做这一步，因为 T005 的拆包产物判据与 T008 的删减都以新正文为参照。

- **Source / FR / AC**：`R-012`、`R-013`；`FR-P6-001`、`FR-P6-002`、`FR-P6-003`；`AC-P6-001`、`AC-P6-002`、`AC-P6-003`
- **Files / symbols**：`skills/task-breakdown/SKILL.md` 第 0 条（`:36-80`）、第 7–9 条（`:130-153`）、前置编排第 4 段（`:238`）、停止条件（`:245-254`）、`:13`、`:39-42`、`:51`；新增 `tests/contract/p6-task-breakdown-mandatory.test.mjs`（`:13` 归本任务，T008 不再认领）；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：在第 9 条之后、`### 三型拆法与子锚` 之前新增 `<a id="scale-required"></a>` 节「按规模的必做与简写」，表头逐字 `步骤 | 轻档/小改动 | 普通 | 复杂 | 规划`，10 行 × 4 档，每格「必做」或「简写：<最小产物>」，简写格按该步字段断言（第 0 条四行、第 1 条八格、第 2 条三态、第 6 条四件、第 8 条双向差集、第 9 条四段），五类质量项任何档不减件；第 0 条加「一次展示全部需求四行」与「逐条确认」两句与两个完成信号；第 9 条改名「停止条件与方向审」，写四段（一次完整展示拆包结果 → 自派方向审、原件带 ref＋sha256 → findings 四态处置 → 停手与交卡）；前置编排第 4 段改为「读第 9 条产出的方向审 ref，缺件或 sha 不匹配即停」；`:39` 改为「派发包两件与六列读该模板；四件判据读本节」，删 `:13` 与旧名括注。
- **Inputs**：R12/R13 四件；当前 task-breakdown 全文；任务根 `quality/evidence/breakdown/2026-12-06-020-outline-skeleton.md` 一次展示样张；任务根 `quality/reviews/2026-12-06-014-make-decision-direction.json`、`2026-12-06-019-make-decision-direction.json` 方向审原件作样张。
- **Outputs / failure**：输出 10×4 规模表、第 0/9 条新句与指针；失败是某档写「可跳过」、简写格没写产物、方向审仍在供件段、或第 9 条缺一段。
- **Boundary / DO NOT TOUCH**：只改 task-breakdown 与新增测试；不改 unit-kernel、不改 small 路线、不改 decision-log、不新增检查器；不把四件判据复制成第二份。
- **Dependency**：`none`（文件与本包其它任务不重叠；实施顺序仍在 P5 之后）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读 task-breakdown 的规模表、第 0 条两句、第 9 条四段；用 `grep` 与 `p6-task-breakdown-mandatory` 对照「轻档/普通/复杂/规划」四档读法。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先创建测试，在当前正文上跑：读不到规模表，断言「10 行 × 4 档」失败，退出非零。创建文件前的「no test files found」不算 RED（对应 ORACLE-P6-MANDATORY 失败）。
- **GREEN oracle**：ORACLE-P6-MANDATORY、ORACLE-P6-INTENT-DISPLAY、ORACLE-P6-BREAKDOWN-DISPLAY
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`（实施后由 run-phase 追加）
- **STOP / recovery**：任一档写「可跳过」、方向审仍在 `:238` 作供件、或第 9 条缺段，停 T001，回本卡作者改判据；不跳过直接做 T002。
- **Coverage limit**：只证正文有表与四段，不证真实任务按表执行；执行证据在 T009 的 run-checks 与本卡外的真实任务。
- **Done**：规模表 10×4；五类质量项零「可跳过」；第 0 条两句与两个完成信号；第 9 条四段；测试绿；`git diff --name-only` 只含本任务写集。

### T002 — 内核单元最低流程件与派发准备契约

本卡把 R8 的五项最低线写在内核一处，四单元只留指针。这样 spec-maker 的自写、task-maker 的分节、phase-maker 的卡与 decision-maker 的包不会各写一套「完成信号」。本卡必须在 P5 交付后开工，因为 P5 先写同一内核文件的 R6/R10/归属段。

- **Source / FR / AC**：`R-008`；`FR-P6-004`；`AC-P6-004`
- **Files / symbols**：`skills/unit-kernel/SKILL.md` 新增「单元最低流程件」节（放在「单元四个必做动作」之后）；`skills/task-breakdown/SKILL.md` 的 `#frontmatter-consumption`（`:228-243`）；`skills/spec-maker/SKILL.md` 第 5 步「完成信号」；新增 `tests/contract/p6-unit-minimum-line.test.mjs`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：写五项（派发前准备、流程、完成信号、双路审、陌生人首步回放），每项给最低线并指向已有正文；陌生人回放写五问（先改哪个文件与符号、先跑哪条命令与期望、卡在哪一句、够不够开工、读了哪些卡外文件）与原件要求；「完成信号」项引用 spec-maker 第 5 步四件（增量可打开、11 格都有 FR/AC、AC 四件齐、下游可开工实证）；在 `skills/spec-maker/SKILL.md` 第 5 步完成信号加「下游可开工实证：一个没参与写规格的读者只读增量与意图，能说出首个实现动作、首条验法与一处未定；原答落证据根，答不出补规格」；task-breakdown 四段到达条件标为唯一派发准备契约并指向该节。P6 交付面只有三处（内核五项、task-breakdown 契约、spec-maker 第 5 步）；其它三支指针是包 7 接口，不作本包通过条件。
- **Inputs**：R8 四件；内核现有「四个必做动作」「三段式判据」「R9」；spec-maker 第 8 步的陌生人回放原文；task-breakdown 前置编排。
- **Outputs / failure**：输出五项与指针；失败是五项缺一、内核复制四单元专业判据、或派发准备出现第二份。
- **Boundary / DO NOT TOUCH**：不改 P5 已写的 R6/R10/归属段与 11 步结构；只在 spec-maker 第 5 步完成信号加一句；不改 small/normal 路线；不改四个单元的专业判据正文；不新增文件。
- **Dependency**：`T001`（同写 `skills/task-breakdown/SKILL.md`；T001 先写）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读内核新节与 task-breakdown 到达条件；用 `p6-unit-minimum-line` 断五项与四单元指针；人工核「陌生人回放五问」在 spec-maker 第 8 步有对应。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-unit-minimum-line.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先建测试，在当前内核上跑：读不到「单元最低流程件」，断言五项失败，退出非零（对应 ORACLE-P6-MINIMUM-LINE 失败）。
- **GREEN oracle**：ORACLE-P6-MINIMUM-LINE
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`
- **STOP / recovery**：五项缺一或出现第二份派发准备，停 T002，回本卡作者补指针；不复制判据。
- **Coverage limit**：只证内核有项与指针；不证四单元真实执行；执行归 T009 与各单元。
- **Done**：五项齐且各指已有正文；task-breakdown 到达条件标为唯一契约；spec-maker 第 5 步完成信号含「下游可开工实证」；测试绿；diff 只含本任务写集。

### T003 — 发布闭包含 small 正文与完成义务声明

本卡修 E5：真实联合发布包当前缺 `workflows/make-decision/flows/small/SKILL.md` 与 `workflows/make-decision/step-consumer-design.md`。根因在两个 collector 各自的所有权边界，不在安装脚本。

- **Source / FR / AC**：`R-013`；`FR-P6-005`；`AC-P6-005`
- **Files / symbols**：`runtime/distribution/runner-release.mjs` 的 `collectRunnerReleaseFiles`（`:132-165`）；`runtime/distribution/skill-bundle-release.mjs` 的 public release（`:390-415`）；新增 `tests/contract/p6-release-closure.test.mjs`；符号：collectRunnerReleaseFiles、buildRunnerRelease、buildSkillBundleRelease、resolvePortableStageFiles。
- **Action**：runner 取每个 flow 的 `skill` 与 `steps`（同源、同越界校验），并纳入 `step-consumer-design.md`（安装位跑 small 第 1 步要复制它）；bundle 的 make-decision public release 纳入 `flows/small/SKILL.md` 与 `step-consumer-design.md`；真实构建后联合清单含两文件且 sha 与源一致，runner 安装位能读到 `step-consumer-design.md`；从 runner 包删该文件后 `validateRunnerRelease` 或安装位 small 第 1 步读取非零并报具名缺件。
- **Inputs**：E5 的真实构建读数（runner 450、bundle 350、两文件不在联合清单）；`steps.json` 的 flows 声明；`skill-deps.yaml` 的既有声明。
- **Outputs / failure**：输出两文件在联合清单与 sha 一致；失败是只在源码 checkout 可读、联合包缺一、或无负向断言。
- **Boundary / DO NOT TOUCH**：不改安装脚本；不把 `step-consumer-design.md` 复制进 small 目录；不改 `skill-deps.yaml` 的既有依赖；不改 small 正文（T006 才写供件动作）。
- **Dependency**：`none`
- **Test tier / skill**：`contract` + 真实构建
- **Scenario / fixture or service**：临时目录调用 `buildRunnerRelease` 与 `buildSkillBundleRelease`，读联合清单与 sha；构造删文件包跑 `validateRunnerRelease` 与安装位 small 第 1 步读取；若两个入口都不读该文件，测试直接断言安装目录缺文件并注明清单级。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-release-closure.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试先读当前联合清单，断言两文件存在；当前构建缺两文件，退出非零（本卡已实测 runner 450/bundle 350、两文件 union=false）（对应 ORACLE-P6-RELEASE 失败）。
- **GREEN oracle**：ORACLE-P6-RELEASE
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-release-before.txt`（本卡实测）＋实施后的构建清单
- **STOP / recovery**：任一文件仍缺或只在 checkout 可读，停 T003；不靠源码补件；重复登记先读既有闭包再补缺口。
- **Coverage limit**：只证联合清单与字节；不证安装后真实 small 七步跑通（归 clean-host，任务级未验证）。
- **Done**：联合清单含两文件；sha 一致；runner 安装位可读 `step-consumer-design.md`；负向断言具名失败；测试绿；diff 只含本任务写集。

### T004 — small 步骤证据落 small 表

本卡修 E1 与 S1：small 的真实 claim 被 writer 与根 `workflows/make-decision/steps.json` 比较后拒绝（退出 2）；无 claimSource 的 `--check` 才回落根表；且 `ownerRefFor` 与 producer 的 `criterionRef` 不同源。只改 definition 不改 ownerRefFor，写入→producer→read→check 仍对不上。

- **Source / FR / AC**：`R-013`；`FR-P6-006`；`AC-P6-006`
- **Files / symbols**：`runtime/interface/record-step-evidence.mjs` 的 `flowOf`（`:148-157`）、`definition`（`:190-207`）、`ownerRefFor`（`:127-137`）、criterion 比较（`:342-343`）；新增 `tests/contract/p6-small-step-evidence.test.mjs`；符号：flowOf、definition、ownerRefFor。
- **Action**：`definition` 对 `small` 按该 flow 的 `steps.json` 解析，保留 normal 第 4 步无 claimSource 的限制；`ownerRefFor` 接收当前 source，按 source 相对解析 `#步骤`，与 producer 同值；三类破坏对照非零且 facts 不变。planning 不改（无真实失败原件），记 owner 与恢复条件。
- **Inputs**：E1/S1 原件；`flows/small/steps.json` 的 7 步；producer 的 `criterionRef` 行为。
- **Outputs / failure**：输出 small claim 绑 small 表、三者同值；失败是仍回落根表、ownerRef 仍用根 `#步骤`、或破坏对照被接受。
- **Boundary / DO NOT TOUCH**：不改 normal 的既有第 4 步限制；不改 planning 的解析；不改 small steps 内容（T006 才改第 1 步）；不改 producer；不复活历史 014 claim。
- **Dependency**：`none`
- **Test tier / skill**：`contract` + 真实入口
- **Scenario / fixture or service**：small 真实选择下写一条 claim → producer → current read → checker；再跑 root source + small stage、small source + 错 slug、normal 冒 small 三类破坏对照。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-small-step-evidence.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：两条断言：① writer 对 small claim 必须绑定 small source（当前被拒，非零）；② 无 claimSource 的 `--check` 当前回落根表（证明缺陷在 definition 的 flow 选择）。测试对两条分别断言，不把「回落」当 writer 的行为（对应 ORACLE-P6-SMALL-EVIDENCE 失败）。
- **GREEN oracle**：ORACLE-P6-SMALL-EVIDENCE
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`（含真实命令回执）
- **STOP / recovery**：一圈仍不通或破坏对照通过，停 T004；不改 producer 求绿；不改历史 claim。
- **Coverage limit**：只证一条 claim 的一圈与三类破坏；不证 small 全七步（归任务级 clean-host）。
- **Done**：source 解析到 small 表；ownerRef 与 producer 同值；一圈通过；三类破坏非零；facts 不变；测试绿；diff 只含本任务写集。

### T005 — 拆包当前稿与同行正文

本卡修 E2：人话卡按全部历史稿累积，24 个缺口来自 001–003 旧稿；`① 根本问题：正文` 的同行正文被丢。只改「当前稿优先覆盖」会让旧好稿永久遮蔽后来坏稿，必须按当前稿判。

- **Source / FR / AC**：`R-013`；`FR-P6-007`；`AC-P6-007`
- **Files / symbols**：`tools/cli/check-stage-steps.mjs` 的 `breakdownArtifactCheck`（`:1715-1919`），人话卡循环（`:1881-1911`），同行读取（`:1891-1907`）；新增 `tests/contract/p6-breakdown-current-draft.test.mjs`；符号：breakdownArtifactCheck、BREAKDOWN_SECTION_RULES、PACKAGE_CARD_MARKS。
- **Action**：对每一节（意图/覆盖/每包人话卡）分别取「目录内含该节的全部 .md 中编号最大的文件」为当前稿，只判当前稿；三节可来自不同文件；同一最大编号有两个文件都含该节时报 `AMBIGUOUS_CURRENT_DRAFT`；人话卡包号与 `decision-log.md` 包目录双向核，缺包/多包具名报出；`① 正文` 的同行与下一行都读；旧稿字节不改，删旧稿不改变判定。
- **Inputs**：E2 的 A/B 复现（001–004 旧稿 24 gap；只留 004 三节成形）；当前 breakdown 目录；`BREAKDOWN_SECTION_RULES`、`PACKAGE_CARD_MARKS`。
- **Outputs / failure**：输出当前稿判定与同行正文读取；失败是仍遍历全稿、同行仍丢、当前坏稿被旧好稿遮蔽、或删旧稿才绿。
- **Boundary / DO NOT TOUCH**：不改任务根历史稿字节；不新增检查器；不改三节标签；不放宽「当前稿缺包 3④ / 占位」的失败。
- **Dependency**：`T001`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：fixture 组合 001–003 旧坏稿 + 004 当前好稿 → 旧稿重复 24 缺口归零；当前坏稿（缺 ④/占位）→ 具名失败；同行写法 → 可读；删旧稿 → 判定不变；两个同号文件都含人话卡 → 报歧义；7 包只有 4 卡 → 报 3 个缺包。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-breakdown-current-draft.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试先跑当前实现：旧坏稿 + 当前好稿仍报 24 gap，退出非零（对应 ORACLE-P6-CURRENT-DRAFT 失败）。
- **GREEN oracle**：ORACLE-P6-CURRENT-DRAFT
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`
- **STOP / recovery**：当前稿选择不确定或旧稿被删才绿，停 T005；不改历史稿求绿。
- **Coverage limit**：只证当前稿选择与同行读取；不证所有历史稿的语义质量。
- **Done**：旧坏稿 + 当前好稿时旧稿重复 24 缺口归零；当前坏稿具名失败；同号歧义与缺包都报；同行可读；删旧稿不变；测试绿；diff 只含本任务写集。

### T006 — 七个步骤方法标志可识别

本卡修 E4：七步 producer 全为 `method_flags_unknown=true`，因为材料根没有 `step-consumer-design.md`，small 正文没有开工复制动作。声明正本仍是根文件，不另造 small 副本。

- **Source / FR / AC**：`R-013`；`FR-P6-008`；`AC-P6-008`
- **Files / symbols**：`workflows/make-decision/flows/small/SKILL.md` 第 1 步；`workflows/make-decision/flows/small/steps.json` 第 1 步 `observable_result`；新增 `tests/contract/p6-small-method-flags.test.mjs`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：small 第 1 步加「开工把 `workflows/make-decision/step-consumer-design.md` 原字节复制到当前任务材料根 `specs/<task-id>/step-consumer-design.md`（只复制、不改内容）」；steps 第 1 步可观察结果写同一句；发布包按 T003 纳入该文件；producer 七步 flags 可读。
- **Inputs**：E4 的 `method_flags_unknown` 输出；根 make-decision 第 1 步的复制句；`final-chain-runner.mjs:834-865`。
- **Outputs / failure**：输出供件动作与七步 flags；失败是仍 unknown、只有文档没有 producer 可读原件、或另造副本。
- **Boundary / DO NOT TOUCH**：不改 `step-consumer-design.md` 内容；不改其它 flow；不新增 flags 副本；不改 producer 的读取路径。
- **Dependency**：`T003`（发布包必须先含该文件）
- **Test tier / skill**：`contract` + 真实 producer
- **Scenario / fixture or service**：small 开工 → 材料根出现同字节文件 → producer 读七步 flags；再跑缺文件、重复冲突行、非法形状三类破坏。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-small-method-flags.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试先跑当前 small：七步 `method_flags_unknown=true`，断言 flags 可读失败，退出非零（对应 ORACLE-P6-METHOD-FLAGS 失败）。
- **GREEN oracle**：ORACLE-P6-METHOD-FLAGS
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`（含 producer 原始输出）
- **STOP / recovery**：仍 unknown 或需另造副本，停 T006；先查 T003 是否已把文件放进包。
- **Coverage limit**：只证七步 flags 与三类破坏；不证 small 全链完成（归 clean-host，任务级未验证）。
- **Done**：材料根文件 sha 与根一致；七步 flags 可读；三类破坏仍 unavailable；测试绿；diff 只含本任务写集。

### T007 — 索引按实际已设计 Phase 判

本卡修索引连号：三处都要求 `P{position}`（解析器、验证器、审查材料投影）；本索引只列 P1/P2/P5/P6 时每个包都红。改成「已设计集合」后，漏写与错配仍被拒，漏行且 FR/AC 无落点时 coverage 红。

- **Source / FR / AC**：R-013；`FR-P6-009`；`AC-P6-009`
- **Files / symbols**：`runtime/task/material-workspace.mjs` 的 `phaseFilesFromIndex`（`:12-40`，连号 `:38`）；`runtime/stage/stage-content-contracts.mjs` 的 `executionIndexRows`（`:478-501`，连号 `:498-501`）；`runtime/review/provider-material-projection.mjs` 的 `providerMaterialEntries`（`:250`）；新增 `tests/contract/p6-index-designed-set.test.mjs`；`tests/contract/card05-provider-named-phase.test.mjs` 的 `:45,48`；符号：phaseFilesFromIndex、executionIndexRows、providerMaterialEntries。
- **Action**：三处同判据（`phaseFilesFromIndex`、`executionIndexRows`、`providerMaterialEntries`）改为「行按 Phase 号严格升序、无重复、label 与 authority ref 的 P 号一致、每个索引 ref 真实存在、未入索引的 Phase 文件仍拒绝」；`position` 仍作序数；`card05` 的 `nonconsecutive IDs` 期望从拒绝改为接受，并断言仍拒重复/错配/未索引；`run-checks` 复跑不再出现 contiguous，漏一行且 FR/AC 无落点时 coverage 红。
- **Inputs**：本索引 P1/P2/P5/P6；`material-workspace.mjs:12-40`；`stage-content-contracts.mjs:478-501`；`card05` 基线。
- **Outputs / failure**：输出集合判据与三处同改；失败是仍要求连号、只改一处或两处、漏写卡不再被拒、FR/AC 无落点仍绿。
- **Boundary / DO NOT TOUCH**：不改索引正文与 P6 行；不删 P1/P2 旧卡；不放宽 ref 存在与 label 一致；不改其它消费方的排序。
- **Dependency**：`none`
- **Test tier / skill**：`contract` + material
- **Scenario / fixture or service**：三处单测都接受 P1,P2,P5,P6；拒重复/错配/未索引/降序；`run-checks` 读真实材料根；漏 P6 行且 FR-P6 无落点时 coverage 红；`card05` 基线翻转。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-index-designed-set.test.mjs tests/contract/card05-provider-named-phase.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：测试先跑当前解析器：P1,P2,P5,P6 抛「must list consecutive」，退出非零（对应 ORACLE-P6-INDEX-SET 失败）。
- **GREEN oracle**：ORACLE-P6-INDEX-SET
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`（含 `run-checks` 原输出）
- **STOP / recovery**：仍要求连号或漏写不再被拒，停 T007；不删索引行求绿。
- **Coverage limit**：只证解析器与一次 run-checks；P1/P2 旧卡内容若有红按具名缺口记 owner，不在本任务修。
- **Done**：两处同判据；P1,P2,P5,P6 可解析；四类拒绝仍在；`run-checks` 无 contiguous；测试绿；diff 只含本任务写集。

### T008 — 噪音测量与删减

本卡按 `09-noise.md` 的清单删历史、重复指针与元讨论，并留下删前删后读数。只删，不加规则；矛盾句改写成一句。

- **Source / FR / AC**：`R-015`；`FR-P6-010`；`AC-P6-010`
- **Files / symbols**：`skills/task-breakdown/SKILL.md`（`:40`；`:13` 归 T001）；`skills/unit-kernel/SKILL.md`（`:49-50` 只压成一条指向记录、保留 `:447/:449` 与 `:521-524` 的 owner/恢复条件行；`:454-501` 整节删）；`skills/spec-maker/SKILL.md`（`:16`、`:32`、`:61`、`:90-98`、`:109`、`:116-120`；`:30` 只删历史半句、保留「打不开就停」；`:60` 不动）；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：按清单逐段删/压三份（task-breakdown、unit-kernel、spec-maker）；每条删前在它声称的第 N 步 `grep` 到同一规则，grep 不到改写成一句指针；带 owner/恢复条件的行（unit-kernel `:447/:449/:521-524`）不删，只压重复表述；删后跑 `markdownlint` 与 `check-skill-consistency`；留删前删后 `wc` 与 `grep` 读数，逐文件判 ≤1%；六份合计 ≤1% 交包 7 联收。
- **Inputs**：`09-noise.md` 测量表与清单；六份技能当前字节；被引用步骤正文。
- **Outputs / failure**：输出删后正文与读数；失败是锚断、删掉真实判据、或新增检查器/负例。
- **Boundary / DO NOT TOUCH**：不删 references/templates/tests；不删带 owner 与恢复条件的未完成行（unit-kernel `:447/:449/:521-524`）；不改 decision-maker/phase-maker/task-maker（交 P7）；不改 P5 刚写的 11 步正文与 `:60` 的谁写谁判谁签句。
- **Dependency**：`T002`
- **Test tier / skill**：`text` + 人工核锚
- **Scenario / fixture or service**：逐文件删后 `grep` 被删节声称的规则仍在第 N 步；跑 `npx --no-install markdownlint-cli2` 与 `node tools/cli/check-skill-consistency.mjs`（若入口可跑）。
- **RED/GREEN gate_cmd**：`npx --no-install markdownlint-cli2 "skills/task-breakdown/SKILL.md" "skills/unit-kernel/SKILL.md" "skills/spec-maker/SKILL.md"`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：本卡无自动 RED；删减本身不改变判据。若删后锚断，`check-skill-consistency` 或人工回读红，按 STOP 处理（对应 ORACLE-P6-NOISE 失败）。
- **GREEN oracle**：ORACLE-P6-NOISE
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/09-noise.md` ＋ `08-selfcheck.txt` 的删前删后读数
- **STOP / recovery**：任一被删规则在第 N 步 grep 不到，停 T008，改写成一句指针；不硬删、不新增规则。
- **Coverage limit**：只证六份技能的删减与锚；不证 decision-maker/phase-maker/task-maker（归 P7）。
- **Done**：三份可删三类删尽、带 owner 行保留；删后 task-breakdown 0、spec-maker ≤1.5%、unit-kernel ≤3%，三份合计 ≤2%；被删历史块 grep=0；markdownlint 0；锚仍在；六份合计与包 7 联收条件已写明；diff 只含本任务写集。

### T009 — 收口：全量回归、双路审与交付

本卡把前八张的修复收成一次可复验的交付：全量测试、材料检查、文本检查、双路审原件、陌生人回放与复盘。任何一项红都按具名缺口记，不冒充完成。

- **Source / FR / AC**：`R-008`、`R-012`、`R-013`、`R-015`；`FR-P6-011`；`AC-P6-011`
- **Files / symbols**：任务根 `quality/evidence/make-decision/P6/spec-maker-p6/`（selfcheck、review、stranger-replay、reflection）；不改生产文件；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：跑全量合同测试、`run-checks`、`markdownlint`；同源 + 异源 `review --action=record`；逐条 findings 四态处置（改／不改加理由／交 owner／只复验受影响面）；陌生人回放；人话卡四件 + 3–5 句白话；十一格收敛卡；单元复盘五问；核对 `git diff --name-only` 只含写集。
- **Inputs**：T001–T008 的产物；本卡；spec 增量；索引行。
- **Outputs / failure**：输出全量读数与原件；失败是任一测试红、run-checks 有未归因红、异源 unavailable 却记 pass、缺复盘。
- **Boundary / DO NOT TOUCH**：不改 decision-log；不改 P1/P2；不改包 4/5/7 正文；不为绿改验收。
- **Dependency**：`T001`、`T002`、`T003`、`T004`、`T005`、`T006`、`T007`、`T008`
- **Test tier / skill**：`contract` + `material` + 真实审查 + 人读回放
- **Scenario / fixture or service**：全量命令；真实审查入口；陌生人只给卡与输入。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/p6-unit-minimum-line.test.mjs tests/contract/p6-release-closure.test.mjs tests/contract/p6-small-step-evidence.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/p6-index-designed-set.test.mjs tests/contract/card05-provider-named-phase.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：任一 T001–T008 未落地时对应测试红；不是本任务另造 RED（对应 ORACLE-P6-DELIVERY 失败）。
- **GREEN oracle**：ORACLE-P6-DELIVERY
- **Evidence**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`、`review/`、`stranger-replay/`、`quality/evidence/reflection/`
- **STOP / recovery**：任一红未归因或原件缺，停 T009；按具名缺口写 owner 与恢复条件；不改验收。
- **Coverage limit**：只证本包写集与读数；不证包 4 整链、clean-host 安装与真实业务启用。
- **Done**：八组测试绿；run-checks 有真实读数（P1/P2 内容红按具名缺口记）；markdownlint 0；双路审原件；陌生人原答；人话卡；复盘；diff 只含写集。

## 开工就绪表（五列，开工前真跑）

本表命令于 2026-12-06T21:29+08:00 在仓库根实际运行；读数为当前字节，实施后按同名命令复跑。21:38 复核：P5 实施已在工作树（spec-maker 11 步、0 处「专职 spec 写者」、内核旧归属句 0），P6 依赖已满足。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `grep -c '^### 第 [0-9] 条' skills/task-breakdown/SKILL.md` | 0 | 本表下方原输出 | 机器 | T001 实施者；独立审查者复读 |
| `grep -c -e '按规模' -e '规模档' -e '必做步骤' -e '简写' skills/task-breakdown/SKILL.md` | 0 | 本表下方原输出 | 机器 | T001 实施者；独立审查者复读 |
| `grep -c '本节只留这一行指针' skills/decision-maker/SKILL.md` | 1 | 本表下方原输出 | 机器 | T008 实施者 |
| `grep -c '2026-12-04' skills/spec-maker/SKILL.md` | 1 | 本表下方原输出 | 机器 | T008 实施者 |
| `node --input-type=module -e "<构建 runner 与 bundle，读联合清单>"` | 0 | 本表下方原输出 | 机器 | T003 实施者；独立审查者复读 |
| `node tools/cli/run-checks.mjs --material-root <绝对材料根> --stage=make-decision` | 1 | 本表下方原输出 | 机器 | T007/T009 实施者 |
| `grep -c 'phases/P[0-9]' specs/delivery-quality-closeout-20261206/phases/index.md` | 0 | 本表下方原输出 | 机器 | T007 实施者；独立审查者复读 |
| `grep -c 'phases/P6' specs/delivery-quality-closeout-20261206/phases/index.md` | 0 | 本表下方原输出 | 机器 | T007 实施者；独立审查者复读 |
| `npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/p6-unit-minimum-line.test.mjs tests/contract/p6-release-closure.test.mjs tests/contract/p6-small-step-evidence.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/p6-index-designed-set.test.mjs tests/contract/card05-provider-named-phase.test.mjs` | 0 | 本表下方说明 | 机器 | T001–T009 实施者 |
| `npx --no-install markdownlint-cli2 "specs/delivery-quality-closeout-20261206/spec.md" "specs/delivery-quality-closeout-20261206/phases/P6-task-breakdown-unit-quality.md" "specs/delivery-quality-closeout-20261206/phases/index.md"` | 1 | 退出码与原输出 | 机器 | T009 实施者 |

### 原输出（2026-12-06T21:29）

```text
$ grep -c '^### 第 [0-9] 条' skills/task-breakdown/SKILL.md
10
$ grep -c '按规模\|规模档\|必做步骤\|简写' skills/task-breakdown/SKILL.md
0
$ grep -c '本节只留这一行指针' skills/decision-maker/SKILL.md
25
$ grep -c '2026-12-04' skills/spec-maker/SKILL.md
6

$ node --input-type=module -e "<buildRunnerRelease + buildSkillBundleRelease>"
workflows/make-decision/flows/small/SKILL.md runner=false bundle=false union=false
workflows/make-decision/step-consumer-design.md runner=false bundle=false union=false
workflows/make-decision/flows/small/steps.json runner=true bundle=false union=true
runner_files= 450 bundle_files= 350

$ grep -c '^| `P' phases/index.md
5
$ grep -c '^| `P6`' phases/index.md
1

$ node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206/specs/delivery-quality-closeout-20261206 --stage=make-decision
[run-checks][material] phases/index.md:post Phase index must list consecutive ordered Phases
[run-checks][material] phases/index.md:13 P5 (phases/P5-spec-maker-fusion.md) Phase index must declare contiguous P1..Pn; expected P3
[run-checks][material] phases/index.md:14 P6 (phases/P6-task-breakdown-unit-quality.md) Phase index must declare contiguous P1..Pn; expected P4
[run-checks][material] phases/index.md:15 P7 (phases/P7-other-units-and-make-decision.md) Phase index must declare contiguous P1..Pn; expected P5
[run-checks][material] phases/P1-facts-and-handoff.md is missing or empty
[run-checks][material] phases/P2-authorization-recovery.md is missing or empty
[run-checks][material] FR has no executable Phase task coverage: FR-P5-001 ... FR-P5-009
[run-checks][material] AC has no executable Phase task coverage: AC-P5-001 ... AC-P5-009
[run-checks][material] errors=24
[run-checks] FAILED: material-contract (exit 1)
EXIT:1
```

- 连号 3 条（P5/P6/P7；P7 行由并行作者追加）与 P1/P2 空、FR/AC 覆盖 18 条同源：索引解析在连号处抛错，`phases` map 为空，验证器把 P1/P2 当缺件、把任务覆盖当 0。这是**已知结构红**，owner＝T007；恢复条件＝三处解析器改为已设计集合后复跑。
- 测试命令当前 `no test files found`，不算 RED；实施时先建测试再跑。
- 发布构建是真实临时构建，不是源码清单推断；两文件缺失与 E5 一致。

## 首卡纵切

**公开入口**：`specs/delivery-quality-closeout-20261206/phases/P6-task-breakdown-unit-quality.md` 与它所引的 `spec.md#appendix-c`。
**装配点**：`skills/task-breakdown/SKILL.md` 的规模表与第 9 条；`skills/unit-kernel/SKILL.md` 的最低流程件节；两处索引解析器；两个发布 collector。
**调用者**：所有类型任务的主会话在拆包时读 task-breakdown；四单元执行者读内核最低线；run-phase 在安装位置读发布包。
**可见结果**：十步每步有必做或简写；意图与拆包各一次展示；方向审真实执行；四缺陷有真实读数；索引不再每包红；六技能更短。
**失败信号**：某档「可跳过」；方向审仍是供件；发布联合清单缺两文件；small claim 被拒/`--check` 回落根表；24 缺口仍在；七步 flags unknown；`run-checks` 仍报 contiguous；删后锚断。

首卡六项：

1. **目标**：见「本 Phase 交出什么」。
2. **操作**：T001 改 task-breakdown → T002 内核最低线 → T003 发布闭包 → T004 small 证据 → T005 当前稿 → T006 七步 flags → T007 索引 → T008 删噪音 → T009 收口。
3. **成立条件**：P5 已交付（共享内核与 spec-maker）；基线 `af4dd907`；R8/R12/R13/R15 意图可读；材料根可写；测试可跑。
4. **成败信号**：见「开工就绪表」六行；含一条必须失败的坏例——故意保留 `phase === P{position}`，`p6-index-designed-set` 必须红；故意保留旧稿分母，`p6-breakdown-current-draft` 必须红。
5. **真跑或替代边界**：本卡的真跑是六条 grep/构建/run-checks/markdownlint；真实审查与陌生人回放另交原件；未跑真实实施，不宣称实施通过；clean-host 安装与 small 全链本任务未验证。
6. **执行者与原件**：T001–T009 实施者；原件落 `quality/evidence/make-decision/P6/spec-maker-p6/` 与本卡。

## 回读契约

回读者只沿卡内指针读，不翻会话、不猜符号。最小输出六项：

1. 这一 Phase 独立交付什么结果：十步必做与简写 + 一次展示 + 方向审必做 + 内核最低线 + 四缺陷 + 索引集合 + 噪音删减。
2. 第一处要读的文件与符号：`skills/task-breakdown/SKILL.md` 的第 0–9 条；第一处要改的路径：第 0 条与第 9 条。
3. 目标测试在实现前为什么必须失败：`p6-task-breakdown-mandatory` 现在读不到规模表，必须先红；失败信号是 `grep` 规模规则为 0。
4. 写集边界：见「写集与文件归属」；共享路径按 T001→T002→T008 与 P5→T002/T008 串行；越界停在 `git diff --name-only` 多出的路径。
5. 缺什么输入、谁补、恢复条件：R8 包号冲突归 decision-log 写主；包 4 整链归包 4；P7 三份删减归包 7；provider 不可用归审查执行者。
6. 回退时保留哪些无关工作和原始失败：旧正文在 git 历史；旧审查原件不覆盖；只 revert 本次写集。

三句：

- **为什么这条能解决**：把「十步只走两步」变成每步每档都有产物；把方向审从别处供件变成第 9 条必做；四缺陷各改一处根因并同批加断言；索引从连号改成已设计集合；噪音先量后删。
- **对应原问题/FR**：R12 四件、R13 规模与四缺陷、R8 最低线、R15 噪音；FR-P6-001 至 011。
- **残余/未闭环**：包 4 整链与 R14 异源归属；包 7 三份噪音删减；clean-host 安装与 small 全链；P1/P2 旧卡内容。

**真实消费者读回**：下一消费者＝包 4 作者（读方向审必做位与索引修复）与包 7 作者（读内核最低线与噪音清单）；用的动作＝`grep -n '方向审' skills/task-breakdown/SKILL.md` 与 `sed -n '/单元最低流程件/,/^## /p' skills/unit-kernel/SKILL.md`；读回的原件＝本卡「写集与文件归属」与 `09-noise.md`。**当前未实际读回**（包 4、7 作者尚未接手）；owner＝包 4/7 作者；恢复条件＝他们接手时按上述命令读回并在各自卡里记原答。记 incomplete，不写「已说明」。

## 审查分工

- **规格增量 + 拆包判据 + 四缺陷修法**：T009 同批派同源一份与异源一份，读同一版完整材料（spec 增量、P6 卡、拆包现状）；合同用 P5 已交付的 `skills/wh-review/contracts/spec-maker.md`（该合同明确不借 build-plan 整体计划分支）；身份 `stage=make-decision`、`review_track=detail`、`surface=unit/spec-maker`、`unit=spec-maker`。
- **Phase 卡**：本轮已由同源对抗（`review/same-source.md`）与陌生人首步回放（`stranger-replay/`）各审一次；T009 不再开第二轮整卡审。若用户要求第二轮属改方向，交用户。残余风险：Phase 间写集连接问题由首卡回读与 T009 测试发现。
- **索引行**：本卡作者只做指针与一致性检查，不新增审查轮次。
- **四缺陷**：每个缺陷的真实读数（构建清单、producer 输出、A/B、run-checks）就是该任务的审查证据；不另开第二轴。

## 验收：每条 AC 四件

| AC | 状态 | 通过 | 失败 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P6-001 | pass | 规模表 10×4；每格「必做」或「简写：<最小产物>」，简写格按该步字段断言；五类质量项零「可跳过」；全表同一句必须红；测试绿 | 某档写不做/可跳过/按需；简写格空；质量项消失；表少于 10 行；全表同一句仍绿 | 第 2 条轻档写「可跳过」→ 测试红；全表「简写：一句」→ 字段断言红 | 表；字段断言；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-002 | pass | 第 0 条含「一次展示全部需求四行」与「逐条确认」；完成信号两项；测试断两句 | 只写逐条展示；一句总答复合法；未确认进第 1 条 | 删「一次完整展示」→ 测试红 | `grep`；测试；`01-intent-gate.md` 样张 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-003 | pass | 第 9 条四段齐；方向审自派、原件带 ref＋sha256；未回件/sha 不匹配不交卡；前置编排读该 ref | 方向审仍在供件段；无完整展示；未处置仍交卡；原件无 ref/sha | 删「四态处置」或 sha 不匹配未拒 → 测试红 | `grep`；测试；合成样张；旧方向审只作反例 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-004 | pass | 内核五项齐且各指已有正文；task-breakdown 四段为唯一派发准备；spec-maker 第 5 步完成信号含「下游可开工实证」；P6 交付面仅这三处；测试绿 | 五项缺一；内核复制专业判据；第二份派发准备；第 5 步仍只到文件能打开；把包 7 三支当本包通过条件 | 删「陌生人回放」或删「下游可开工实证」→ 测试红 | 内核新节；spec-maker 第 5 步；`grep`；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-005 | pass | 联合清单含两文件、sha 一致；runner 安装位可读 step-consumer；删 runner 文件后具名失败；测试绿 | 只在 checkout 可读；缺一；runner 位读不到；无负向 | 只改 bundle 不改 runner → runner 位仍缺 → 测试红 | 构建清单；sha；负向错误码；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-006 | pass（受限） | small 选择下 source 解析到 small 表；三者同值；一圈通过；三类破坏非零；planning 未改；测试绿 | 仍回落；ownerRef 仍用根；破坏被接受；顺手改坏 planning | 只改 definition → 一圈仍不同 → 测试红；planning 被改而无测 → 判超范围 | 命令回执；测试；facts；planning diff `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-007 | pass | 每节取含该节的最大编号；旧坏稿+当前好稿→旧稿重复 24 gap 归零；当前坏稿具名失败；同号报歧义；包号与 decision-log 双向核报缺包；同行可读；删旧稿不变；测试绿 | 全稿累积；同行丢；旧好稿遮蔽；删旧稿才绿；同号静默选一个；缺包不报 | 只留 001–004 → 24 gap → 测试红；7 包 4 卡 → 必须报 3 缺包 | A/B 输出；双向核输出；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-008 | pass（实现；本任务未回填） | 材料根文件 sha 一致；七步 flags 可读；三类破坏仍 unavailable；测试绿 | 仍 unknown；只有文档；另造副本 | 删供件动作 → unknown → 测试红 | producer 输出；sha；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-009 | pass | 三处同判据（解析器/验证器/审查材料投影）；接受 P1,P2,P5,P6；拒重复/错配/未索引/降序；漏一行且 FR/AC 无落点 coverage 红；`card05` 翻转；测试绿 | 仍连号；只改一处或两处；漏写不拒；coverage 仍绿 | 保留 `phase === P{position}` → P6 报错 → 测试红 | 三处单测；run-checks；测试 `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-010 | pass | 测量表与清单；三份可删三类删尽；task-breakdown 0、spec-maker ≤1.5%、unit-kernel ≤3%、三份合计 ≤2%；带 owner/恢复条件的行仍在；被删历史 grep=0；无新检查器/负例/文件；markdownlint 0；锚仍在；六份合计记包 7 联收 | 只有比例；锚断；新增检查器；删真实判据或 owner 行；用包 7 三份判本包红或绿 | 删「角色」强制定位句或删 `:447` owner 行 → 判失败；用六份总比例当本包通过条件 → 判超范围 | 测量表；逐文件 `wc`；`grep`；markdownlint `quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt` |
| AC-P6-011 | fail（锚已补齐：`2026-12-06-077` 2 路带 P-001/2 路 unavailable；仅剩 diff 无法按包归因） | spec/卡/十一格收敛卡/索引可解析；双路审原件含 provider_results 与逐路状态；每条 finding 四态处置；陌生人原答；selfcheck；人话卡四件+白话；复盘；diff 只含写集 | 任一件缺；异源 unavailable 记 pass；同源冒异源；findings 未处置；卡面无四件；复盘缺 | 只写「审查通过」不给原件 → 判失败 | 路径；review JSON；disposition；原答；selfcheck；reflection |

## 风险与回退

- **风险 1**：索引放宽后漏卡。恢复＝保留「未入索引的 Phase 文件拒绝」与 `p6-index-designed-set` 的 unindexed 断言；回退点＝三处解析器各自独立提交。
- **风险 2**：发布闭包重复或漏登记。恢复＝先跑真实构建读联合清单；只补缺口；回退＝两 collector 各自提交。
- **风险 3**：删噪音删掉真实判据。恢复＝每条删前在第 N 步 grep；grep 不到改写为一句指针；回退＝按 git diff 恢复被删段落。
- **风险 4**：P1/P2 旧卡在索引修好后暴露内容红。恢复＝按具名缺口记 owner（P1/P2 作者）与恢复条件；不改旧卡求绿。
- **回退点**：T001–T009 各自独立提交；旧正文在 git 历史；旧审查原件不覆盖。

## 下一消费者

包 4 作者：读第 9 条方向审必做位与索引修复，做小改动整链验收；发现 task-breakdown 问题只交变更清单，不改同一文件。
包 7 作者：读内核「单元最低流程件」五项与 `09-noise.md` 的三份清单，给 decision-maker/phase-maker/task-maker 留指针并删噪音；不另写第二套。
主会话：用户确认本卡后再派 run-phase；未确认不派工。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#appendix-c`
- **写入集**：`skills/task-breakdown/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/spec-maker/SKILL.md`、`runtime/distribution/runner-release.mjs`、`runtime/distribution/skill-bundle-release.mjs`、`runtime/interface/record-step-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`runtime/task/material-workspace.mjs`、`runtime/stage/stage-content-contracts.mjs`、`runtime/review/provider-material-projection.mjs`、`tests/contract/p6-task-breakdown-mandatory.test.mjs`、`tests/contract/p6-unit-minimum-line.test.mjs`、`tests/contract/p6-release-closure.test.mjs`、`tests/contract/p6-small-step-evidence.test.mjs`、`tests/contract/p6-breakdown-current-draft.test.mjs`、`tests/contract/p6-small-method-flags.test.mjs`、`tests/contract/p6-index-designed-set.test.mjs`、`tests/contract/card05-provider-named-phase.test.mjs`
- **依赖**：`P5`（共享内核与 spec-maker；P5 交付后才开工）
- **消费者**：包 4 作者、包 7 作者、所有类型任务的执行者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/p6-unit-minimum-line.test.mjs tests/contract/p6-release-closure.test.mjs tests/contract/p6-small-step-evidence.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/p6-index-designed-set.test.mjs tests/contract/card05-provider-named-phase.test.mjs`
- **oracle**：ORACLE-P6-MANDATORY
- **evidence_path**：`quality/evidence/make-decision/P6/spec-maker-p6/08-selfcheck.txt`
- **STOP**：某档「可跳过」、方向审仍是供件、发布包缺两文件、small claim 被拒/`--check` 回落根表、24 缺口仍在、七步 flags unknown、索引仍连号、删后锚断、测试未同批更新时停对应任务；不改判据求绿。
- **覆盖 AC**：AC-P6-001、AC-P6-002、AC-P6-003、AC-P6-004、AC-P6-005、AC-P6-006、AC-P6-007、AC-P6-008、AC-P6-009、AC-P6-010、AC-P6-011
- **Done**：十步每档有必做/简写、一次展示、方向审必做、内核五项、四缺陷有真实读数、索引集合判、P6 三份可删噪音删尽（三份合计 ≤2%）、八组测试绿、双路审与复盘原件齐；未取得项按 STOP 记 owner。
