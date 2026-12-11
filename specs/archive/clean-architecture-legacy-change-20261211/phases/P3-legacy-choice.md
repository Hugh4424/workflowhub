# Phase P3 — 旧改识别与选择点

本文件写给本 Phase 的实施者、独立审查者与下一位消费者（P5 与主会话）。
读完要能找到本 Phase 改哪几句、依据哪条需求、怎么独立验收、以及失败时回哪一步。

## 哪些节必须写，哪些可以省？

八块顺序：背景与目标 → 原始需求与意图 → 改动范围 → 使用场景 → 验收标准（附节，在任务卡之后）→ 依赖与下游消费者 → 任务卡 → 开工就绪表。
本卡八块齐；写作前脚手架（「这是一个能独立验收的结果吗」「怎么拆 Phase」「这份文件怎么用」「写卡四条可执行性质」「交付前自检」）落盘时整节删除，本卡已删。

## 为什么现在做，依据是什么？

改旧功能时，调用方、读写边和不合规证据散在源码导入、发布清单、收口读者和测试夹具里；
今天谁都没有先查清就让用户被动接受一种改法。用户要的是「先看清，再由我选」。

- **结果**：调研一结束，用户看到一张带编号的影响清单和一道二选一题；答了才往下走，没答就停在待答。四档都能读到这道题，题面只有一份。
- **非目标**：不在本 Phase 做真实旧链的迁移、切换与回退（归 P5）；不改拆包技能（归 P1/P2/P6）；不新增 CLI、字段、stage、gate 或授权接口。
- **与其它 Phase 的区别**：P1 交共用调研步骤与默认继承机制；本 Phase 只交「调研出口的选择点与其判据」；P5 消费本包的清单与原答去做真实迁移。
- **依据**：
  - 用户原话「在 make-decision 的调研阶段直接提问，是否要将这些功能改造成整洁性架构或不改架构直接改功能？」
    （`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/2026-12-08-user-all-words.md#L190`）。
  - 拆分底稿 v2 §10.3 包 3（8 条）与 §10.1 `P1 → P3`、`P3 → P5`。
    （`quality/evidence/breakdown/2026-12-11-breakdown-v2.md`）
  - 已确认答复：影响清单「只列已证实」、调用点「现在就决定」
    （`quality/evidence/decision-log-refs/talk/04-impact-and-callsites.json`）。
  - 现状读数：`workflows/make-decision/**` 8 个文件里「改架构/只改功能/旧改/旧功能」命中 0；
    `git log --all --oneline -- workflows/make-decision/` 带 T005 的提交＝0（T005 卡 `L22` 只交规划）。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包3-1 | 查清相关功能、依赖、调用方，产出依赖清单 | `decision-log.md#p3` | 真实入口跑一次，出可回读清单，每条有路径或命令读数 | 旧改用户｜调研步骤出口前｜真实旧入口与其调用方｜拿到带编号的清单｜不替用户选 | T301 的清单 9 项 |
| 包3-2 | 标出非整洁架构 | `decision-log.md#p3` | 每条含违反规则、owner、未知；按依赖方向与读写职责判，不按目录名 | 旧改用户｜清单生成时｜清单每条｜看到「违反哪条规则」｜不把未知写成已知 | T301 的清单第 5/8 项 |
| 包3-3 | 调研阶段提问二选一 | `decision-log.md#p3` | 调研出口出题，绑定当次清单版本与 sha256；未答显示待决定 | 旧改用户｜调研出口｜清单 ref+sha256｜看到两路代价并选一条｜不默认 | T301 的题面五件 + T302 的四档挂点 |
| 包3-4 | 只改功能 | `decision-log.md#p3` | 沿旧入口只兑现功能变化；旧输入仍可跑；相邻调用不受影响 | 实施者｜答复「只改功能」后｜原命令与原输入｜旧入口仍有实际行为｜不做迁移写入 | T301 的分支判据（实跑归 P5） |
| 包3-5 | 调用点现在就定 | `decision-log.md#p3` | 选定链的所有已知调用点逐个处置并验收；不做全仓迁移 | 旧改实施者｜出清单时｜调用点五类分母｜看到每行处置与 owner｜不后置 | T301 的调用方五格 |
| 包3-6 | 风险动作授权与边界 | `decision-log.md#p3` | 每类风险动作有授权来源、范围、身份、环境核对；未授权有负例 | 实施者｜做迁移/删旧码前｜现有 `authorize` 行为｜看到四项核对与负例｜不自授权 | T301 的授权四项与负例 |
| 包3-7 | 无旧功能沿原路、文档同批回写 | `decision-log.md#p3` | 入口先判有无旧对象；有旧改时 `AGENTS.md`/`GLOSSARY.md` 同批回写 | 流程执行者｜调研出口前｜本次改动对象｜无旧对象时不出题直接往下｜不硬造题 | T301 的无旧对象判定 |
| 包3-8 | 三条不做 | `decision-log.md#p3` | 每条一个可检查停点或负例，独立复算者能判 | 独立验收者｜验收时｜卡内停点表｜看到三条各自的失败信号｜不写成口号 | T301 的停点表 + T303 的回放 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡每个产出物都指到 R-14.x（见上表「由哪一步产生」与任务卡「来源 / FR / AC」）。无源增量＝0。

### 二、删除测试（必答问句）

| 准备保留的机制 | 删掉它，哪条需求受损 |
| --- | --- |
| 影响清单 9 项 | R-14.1 没有可回读清单；R-14.2 没有规则与未知列 |
| 题面五件与 sha256 双绑定 | R-14.3 退化成「问一句要不要改」，错题/过期范围无法拦 |
| 四档各 2 行挂点与消费点 | R-14.3 只有一处写下却没人读，等于没做；R-14.13「不默认改」无执行点 |
| 未答落 `#未决项` | R-14.3 的「未答显示待决定」没有落点 |
| 只改功能分支判据 | R-14.4 无法判「是不是只改了功能」 |
| 授权四项核对 | R-14.10 的负例无处可放 |
| 无旧对象判定 | R-14.12 会把纯新功能也拦下来问题 |
| 三条不做停点 | R-14.13 只剩口号 |

全部答得出，保留。

### 三、派发前内部调研（已做，结论如下）

- **已有什么**：根 `SKILL.md:333/:341` 的「本题真实调研答复」问答与回读；`:247` 的「出口条件不是新增步骤」先例；`specs/api/contract.md:13` 的七类公共行为含 `authorize`；决策日志 `#未决项` 与答复登记原件；`skills/knowledge-graph/SKILL.md:20–L56` 的 `affected/query`；`skills/spec-plan/SKILL.md:420–L421` 的 expand–contract。
- **缺什么**：R-14.1 的清单列、R-14.2 的规则引用格式、R-14.3 的题面与绑定、R-14.4 的分支判据、R-14.8 的调用点五类、R-14.10 的负例、R-14.12 的无对象判定、R-14.13 的停点——现仓 0 命中。
- **为什么不能复用**：上面「已有什么」都是提问/授权/查询的**机制**，不是旧改**内容**；内容必须新写，机制不新造。
- 对照 `CONSTITUTION.md`：F5（gate 谨慎添加）——本 Phase 不加 gate，只加「出口条件」，与既有闸同构，结论：不新增控制面；F8（简单优先）——题面语句全仓 1 处；F10（自动化按真实收益）——只加 1 个契约测试，不加 CLI；F11（控制面受限）——不新增 stage/字段/命令。

### 四、明令禁止的形态（本卡自查）

- 不新增 schema/bridge/中间件；不新增进度对象；不新增第二套判据；不写「预留」「以后可能用得上」。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 根 `#legacy-choice-gate` 一节 | R-14.1/14.2/14.3/14.8/14.10/14.12/14.13 | 删掉则用户仍被动接受改法 | 保留 |
| 四档各 2 行 | R-14.3 | 删掉则题面没人读 | 保留 |
| 四个 `steps.json` 各 1 句 | R-14.3 | 删掉则步骤表与正文不一致（现状已知病灶） | 保留 |
| `tests/contract/legacy-choice-gate.test.mjs` | R-14.3/14.13 | 删掉则「只有一处题面」与「三条停点」无机器可判 | 保留 |

反向：本 Phase 承接 8 条需求，逐条有产出物（见上文承接表「由哪一步产生」列），漏源＝0。

## 这一 Phase 交出什么？

- **本 Phase 结果**：改旧功能时，调研一结束就出一张带编号的影响清单和一道二选一题；四档都能读到同一份题面，未答显示待答。对应原问题/FR：R-14.1–14.4、14.8、14.10、14.12、14.13。
- **非目标**：真实旧链迁移与回退（P5）；拆包技能正文（P1/P2/P6）；`spec.md`、`phases/index.md`、`decision-log.md`（主会话单写主）。
- **改动前**：8 个文件旧改字样命中 0；T005 从未实施；「旧改入口：T005」三处标记指向空。
- **改动后**：根一节 + 四档各 2 行 + 四份步骤表各 1 句 + 1 个契约测试；出题语句全仓 1 处。
- **与相邻 Phase 的边界**：P1 给共用调研步骤的挂点；本 Phase 给 P5 清单版本、原答、调用点分母与两路入口。
- **主要风险**：P1 的插入点最终落在别处，导致题面出现两处。若因此返工，替代走法是：把题面整段搬进 P1 的共用步骤、四档 2 行不动、删旧处后重跑 `grep -c`；不选的代价是搬一次要重跑一次契约测试并重做一次回放。
- **回滚四件**：①单提交可回：T301–T303 各一次提交，回滚用 `git revert <该次提交>`，不夹带其它包改动；②最小编号可撤：最小可撤单元是单个 Task 的那次提交，撤 T302 不带走 T301 的节锚、撤 T303 不带走正文；③触发条件：四档任一步骤数变化、`completion_evidence` 被改动、题面语句出现两处、索引 P3 行与卡不一致，命中任一条即撤该 Task 的提交并回上一步；④恢复判据：撤销后 `npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs` 回到决定前读数且 `git diff --name-only` 只剩本 Task 之外的既有改动，两者同时成立才算恢复到撤销前状态。
- **下一步**：P5 按本包的清单与原答取基线、切第一批。
- **动手前必读**：见下节。
- **未决事实**：P1 插入点；`phases/index.md` 已建并并入本包 P3 行（开工前按该行核对写集与消费者）；T003 供件缺（G4，只停 P5 正式迁移）；三处「旧改入口：T005」标记待改指；**R-14.4 与 R-14.8 的「真解决」只能在真实旧链上取回执，本 Phase 只交判据与停点，实跑证据 owner＝P5、恢复条件＝P5 开工并留当次回执**。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/readiness-p3-git.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/readiness-p3-node.output` | 机器 | 计划负责人 |
| `git rev-parse --verify HEAD` | 0 | `quality/tests/readiness-p3-head.output` | 机器 | 计划负责人 |
| `shasum -a 256 workflows/make-decision/SKILL.md` | 0 | `quality/tests/readiness-p3-root.output` | 机器 | 计划负责人 |
| `shasum -a 256 tests/contract/make-decision-flows.test.mjs` | 0 | `quality/tests/readiness-p3-frozen.output` | 机器 | 契约测试 owner |
| `shasum -a 256 workflows/make-decision/SKILL.md` | 0 | `quality/tests/readiness-p3-sha.output` | 机器 | 计划负责人 |
| 人工核：P1 共用调研步骤是否已落盘 | 已落盘则按 P1 挂点；未落盘按本卡候选挂点 | `quality/evidence/build-code/P3/i1/02-intake.md#承重输入与缺项处置` | 人 | P1 实例 |

写卡人已真跑前五条，读数见 `quality/evidence/build-code/P3/i1/08-selfcheck.txt`。

## 这一 Phase 给谁用，什么时候用？

> 旧改用户｜做完旧功能调研、还没定改动范围时｜拿当次影响清单（`quality/evidence/research/<task>-legacy-impact.md`）｜看到两路代价与未知并选一条，或看到「待答」｜不替用户选、不默认改架构。

## 开始前读什么？

1. `workflows/make-decision/SKILL.md:249`（出口条件不是新增步骤的先例；`:247` 是节标题）、`:332–L339`（现有提问与答复入库形状）、`:340–L361`（回读原 ref 形状）。
2. `workflows/make-decision/flows/normal/SKILL.md` 第 3/4 步；`flows/small/SKILL.md` 第 3/4 步；`flows/planning/SKILL.md` 第 3/4 步。
3. `specs/backend/architecture.md#规则一-领域只做判断`（规则一至五的小节名是清单第 5 列的引用对象）。
4. `src/capture-settlement/domain/reuse-rule.mjs:31` 的 `CAPTURE_SETTLEMENT_CONTRACT`（唯一合同的引用对象）。
5. `tools/cli/check-decision-log-chain.mjs:546`、`:650`、`:667`、`:1067`、`:1278`（清单第 4 列「读写边」的真实例子）。
6. `skills/knowledge-graph/SKILL.md:20–L56`（先图后源的命令与降级口径）。
7. `tests/contract/make-decision-flows.test.mjs`（四档步骤数与 `completion_evidence` 的冻结断言——**不许改**）。
8. `quality/evidence/build-code/P3/i1/05-spec-delta-P3.md`（本包的 FR/AC 草案，并入 `spec.md` 由主会话做）。

## 每个文件由谁改，先做什么？

| 文件 | 改什么 | 唯一写主 | 先做 |
| --- | --- | --- | --- |
| `workflows/make-decision/SKILL.md` | 新增 `#legacy-choice-gate` 一节（1 个节锚）；第 3 步「进下一步前」1 行挂点；复杂档第 4 步 `outline-revision-check` 入口 1 行消费点 | 本 Phase 实施者 | 先读 P1 当前字节，再落节 |
| `workflows/make-decision/steps.json` | 第 3 步 `observable_result` 末尾加 1 句 | 本 Phase 实施者 | 保 `判定消费：…；原件：…` 句式；`completion_evidence` 一字不动 |
| `flows/normal/SKILL.md` 与 `steps.json` | 第 3 步出口 1 行、第 4 步入口 1 行；步骤表 1 句 | 本 Phase 实施者 | 不改步骤数（冻结：普通 9 步） |
| `flows/small/SKILL.md` 与 `steps.json` | 第 3 步出口 1 行、第 4 步入口 1 行；步骤表 1 句 | 本 Phase 实施者 | 不改步骤数（冻结：小改动 7 步） |
| `flows/planning/SKILL.md` 与 `steps.json` | 第 3 步出口 1 行、第 4 步入口 1 行；步骤表 1 句 | 本 Phase 实施者 | 不改步骤数（冻结：规划 11 步） |
| `tests/contract/legacy-choice-gate.test.mjs` | 新建，标签 `ORACLE-LEGACY-CHOICE` | 本 Phase 实施者 | 先写红，再改正文 |

不写：`skills/task-breakdown/**`（P1/P2/P6 写主）、`tools/cli/check-stage-steps.mjs`、`spec.md`、`phases/index.md`、`decision-log.md`、`src/**`、`AGENTS.md`、`GLOSSARY.md`（两份文档的同批回写归 P5，本 Phase 只定义判据，不改这两个文件）。

## 每张任务卡怎么写？

### T301 — 根多一节旧改选择点，四档读同一份

这个任务把旧改选择点写进根技能的一节里：影响清单怎么判、题面问什么、没答怎么显示，都只在这里写一次。
四档不复制正文，只在自己的调研出口与下一步入口各写一行，所以读完这一节就能知道去哪儿接。

- **Source / FR / AC**：R-14.1、R-14.2、R-14.3、R-14.10、R-14.12（意图四件 `2026-12-11-requirement-intents.md#L8-L96`）；FR-LEGACY-001、FR-LEGACY-002、FR-LEGACY-003、FR-LEGACY-006、FR-LEGACY-007 / AC-LEGACY-001、AC-LEGACY-003、AC-LEGACY-004。
- **Files / symbols**：`workflows/make-decision/SKILL.md`（符号 `#legacy-choice-gate` 节锚）；`workflows/make-decision/steps.json`（符号 `step_slug=research-and-diverge` 的 `observable_result` 字段）。
- **Action**：在根 `SKILL.md` 第 3 步 `research-and-diverge` 的「进下一步前」之后新增带锚的「旧改识别与选择点」一节，写 8 项：①影响清单 9 列（列序固定，第 5 列为违反规则）；②题面五件与 `清单 ref + sha256` 双绑定；③待答写入边界（OI 由主会话写）；④四档挂点与消费点表；⑤只改功能分支四件与逐条失败条件；⑥授权四项核对与负例；⑦无旧对象三判据；⑧三条不做的停点与停手词。同批在 `steps.json` 第 3 步 `observable_result` 末尾加一句，保留「判定消费：…；原件：…」句式。
- **Inputs**：`02-intake.md`；P1 落定后的根当前字节；意图四件；T005 卡附录 B。
- **Outputs / failure**：输出为一节落盘且 8 项逐条可指到；失败为任一项缺、或题面语句在 `workflows/` 内出现两处。
- **Boundary / DO NOT TOUCH**：不写 `skills/task-breakdown/**`、`spec.md`、`phases/index.md`、`decision-log.md`、`AGENTS.md`、`GLOSSARY.md`、`src/**`；不改四档路由表四行、不改四档 `completion_evidence`。
- **Dependency**：P1（共用调研步骤插入点；P1 未落定也能按候选挂点写，只影响挂点那句）。
- **Test tier / skill**：simple / backend-testing（结构契约测试）。
- **Scenario / fixture or service**：正例＝一节 8 项齐；负例＝删掉 ① 的任一列名，或把题面语句复制到第二处（应判红）。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`
- **expected_exit**：RED＝1（文件未建或缺锚时 `No test files found`／断言失败）；GREEN＝0。
- **RED target failure**：断言 `ORACLE-LEGACY-CHOICE` 找不到 `#legacy-choice-gate` 锚而失败，预期非零。
- **GREEN oracle**：ORACLE-LEGACY-CHOICE
- **Evidence**：`quality/evidence/build-code/P3/i1/tasks/T301/`
- **STOP / recovery**：P1 插入点变化只搬出题语句一次、不新增第二处；8 项缺一回本任务补，只复验受影响面。
- **Coverage limit**：机器只判文本在场与句式，行为由 T303 的受控回放判。
- **Done**：一节 8 项逐条可指到；`grep -c 'legacy-choice-gate' workflows/make-decision/SKILL.md`＝3；`steps.json` 句式未破。
- **Usage scenario**：旧改用户｜调研出口、清单刚出、范围未定时｜`quality/evidence/research/<task>-legacy-impact.md`｜看到清单与题面｜不默认改架构。

### T302 — 四档各两行挂点与消费点，步骤表同句

这个任务让四档真的读到同一道题：每档调研出口写一行挂点，下一步入口写一行消费点。
步骤表同步一句，保证正文与步骤表说的是同一件事，不再出现只有一句话的指针。

- **Source / FR / AC**：R-14.4、R-14.8（判据正文在 T301 的 ⑤，四档消费点在这里落）；FR-LEGACY-004、FR-LEGACY-005 / AC-LEGACY-002。
- **Files / symbols**：`workflows/make-decision/flows/normal/SKILL.md`（符号 `internal-research-talk`、`module-convergence`）、`workflows/make-decision/flows/normal/steps.json`；`flows/small/SKILL.md`（符号 `bounded-research`、`convergence`）、`flows/small/steps.json`；`flows/planning/SKILL.md`（符号 `research`、`outline-revision`）、`flows/planning/steps.json`。
- **Action**：三份 flow 的第 3 步「进入下一步条件」末尾各加 1 行挂点（指向根 `#legacy-choice-gate`）；第 4 步入口各加 1 行消费点（先核原答与清单 sha 再写受影响范围，并写缺件停在哪）；四份 `steps.json` 第 3 步 `observable_result` 各加 1 句，保留「判定消费：…；原件：…」句式。
- **Inputs**：T301 的节锚；三份 flow 第 3/4 步当前字节；四份 `steps.json` 当前字节。
- **Outputs / failure**：输出为四档各 2 行、四份步骤表各 1 句；失败为某档缺消费点、或复制题面正文。
- **Boundary / DO NOT TOUCH**：不改步骤数与 `completion_evidence`；不复制题面；不改四档路由表；不写复杂档第 3 步以外的根正文。
- **Dependency**：T301
- **Test tier / skill**：simple / backend-testing（结构契约测试）。
- **Scenario / fixture or service**：正例＝四档各 2 行且步骤数不变；负例＝删掉任一档的消费点行（应判红）。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`
- **expected_exit**：RED＝1（缺消费点断言失败）；GREEN＝0。
- **RED target failure**：断言 `ORACLE-LEGACY-CHOICE` 对逐文件命中数（root 3、三份 flow 各 2）不满足而失败，预期非零。
- **GREEN oracle**：ORACLE-LEGACY-CHOICE
- **Evidence**：`quality/evidence/build-code/P3/i1/tasks/T302/`
- **STOP / recovery**：某档读不到即回本任务补那一档，只复验该档；步骤数变化立即停并回退。
- **Coverage limit**：只证四档正文有挂点与消费点，不证真实 Talk 执行。
- **Done**：root 命中＝3、三份 flow 各＝2；`workflows/` 内题面语句＝1；四档步骤数仍 15/9/7/11。
- **Usage scenario**：四档流程执行者｜第 3 步出口与第 4 步入口｜`workflows/make-decision/flows/normal/SKILL.md` 第 3/4 步｜看到挂点与消费点｜不复制题面。

### T303 — 一个契约测试 + 一次受控回放

这个任务把「只有一处题面」「三条不做有停点」「缺一条已证项必失败」变成能重跑的判据。
机器只判文本与句式，行为由独立判者按受控回放判，真实旧链证据仍然归 P5。

- **Source / FR / AC**：R-14.13；FR-LEGACY-008 / AC-LEGACY-005（并验证 AC-LEGACY-001–005 的机器判据与受控回放）。
- **Files / symbols**：`tests/contract/legacy-choice-gate.test.mjs`（符号 `ORACLE-LEGACY-CHOICE` 断言块）；回放原件落 `quality/evidence/build-code/P3/i1/acceptance/`。
- **Action**：先写红（断言指向尚不存在的锚），再改正文到绿；断言 root 锚 1 处且命中＝3、三份 flow 各＝2、清单 9 列齐、题面五件齐且含 `sha256` 与 `#未决项`、三条停点各 1 个停手词、`workflows/` 内题面语句＝1、四档步骤数不变；另交 16 份受控回放原件（展示 3＋授权 8＋无旧对象 2＋三条不做 3）。
- **Inputs**：T301、T302 落盘后的当前字节；受控清单与展示原件。
- **Outputs / failure**：输出为测试绿 + 16 份回放原件 + 判者结论；失败为任一回放判反或测试红。
- **Boundary / DO NOT TOUCH**：不新增 CLI、不改 `check-stage-steps.mjs`、不改 `completion_evidence`、不把「文本在场」说成行为通过。
- **Dependency**：T301、T302
- **Test tier / skill**：simple / backend-testing（契约测试 + 受控回放）。
- **Scenario / fixture or service**：正例＝全展示可定稿；负例＝缺 `L-03`、清单与题面同时漏一条已知调用方、未答仍写范围（各自应判失败）。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`
- **expected_exit**：RED＝1（文件未建或断言失败）；GREEN＝0。
- **RED target failure**：断言 `ORACLE-LEGACY-CHOICE` 在文件尚不存在时返回 `No test files found` 或断言失败，预期非零。
- **GREEN oracle**：ORACLE-LEGACY-CHOICE
- **Evidence**：`quality/evidence/build-code/P3/i1/acceptance/`
- **STOP / recovery**：任一回放判反即回 T301 改对应项，只重跑这一条；测试红不停 P5，只停本 Phase 收口。
- **Coverage limit**：机器只证文本与句式；行为由独立判者按回放判，真实旧链证据归 P5。
- **Done**：测试退出 0；三组负例被判失败；`workflows/` 内题面语句＝1；四档步骤数 15/9/7/11。
- **Usage scenario**：独立审查者｜本 Phase 收口时｜`tests/contract/legacy-choice-gate.test.mjs` 与 16 份回放原件｜看到机器读数与判者结论｜不拿文本在场冒行为通过。

## 这一 Phase 怎么验收？

### 验收 1：AC-LEGACY-001 设计侧正例 已答一条

- **怎么验**：开发完成后，`p3-reader`（未参与实现，只读）拿本卡与卡内指针，在受控清单上走一遍，产出四样：清单 9 列、题面五件、`ref+sha256` 双绑定、一份已答记录（原答文本 + 同一 `ref+sha256`）；`p3-reader` **不改任何被审文件**，只交副本与答案。
- **测试数据从哪来**：`quality/evidence/research/2026-12-11-flow-baseline.md` 的真实步骤表与 `tools/cli/check-decision-log-chain.mjs` 的真实符号；受控件落 `quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-001/`。
- **怎样算通过**：四样齐；第 5 列每格是规则小节名、合同符号或「未命中＋核对位置」（允许全部未命中）；调用方五格逐格有值，且与 `p3-reader` 独立重算的分母（`grep -rn '<符号>' -- runtime tools workflows tests` 加发布清单）逐项对上；下游（主会话角色 `p3-downstream`）**只在已答记录存在且 sha 相符时**写出「受影响范围＝本轮改哪条链」，未答时不写范围。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-001/face-1/answer.md`。
- **谁判**：未参与实现与写卡的独立子代理 `p3-judge`，判「这份证据能否证明 R-14.1/14.2/14.3 的设计侧判据被实现」。
- **什么条件停手**：四样缺一、或下游在未答时写出了范围，即回T301 补同一件，只复测这一条。

- **证明哪几条需求**：R-14.1、R-14.2、R-14.3 的**设计侧判据**；AC-LEGACY-001 的实跑部分（真实旧入口 + 真人选择）不在这里取，归 P5（见「未决事实」）。
- **真走一步**：`p3-reader` 首读 `workflows/make-decision/SKILL.md#legacy-choice-gate`，命令 `npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`，期望退出 0（先写红阶段期望 1）；卡住处抄原文。
- **回放钉 sha**：回放时对 `workflows/make-decision/SKILL.md`、四份 flow `SKILL.md`、四份 `steps.json`、`tests/contract/legacy-choice-gate.test.mjs` 逐个 `shasum -a 256`，交付时同批再算一次，逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜与实现者不同上下文、只读本卡与回放原件｜接受动作＝在已答且 sha 相符时写出受影响范围、否则写「待答」。
- **判据时点**：T303 之后、本 Phase 收口前。
- **现场来源**：本阶段T303 产生受控回放原件与契约测试输出。

### 验收 2：AC-LEGACY-001 反例 缺一条已证项必须判失败

- **怎么验**：开发完成后，`p3-judge` 拿三份展示原件（全展示 / 缺 `L-03` / 清单与题面同时漏一条已由独立分母证明存在的调用方）与同一份清单，按卡内「已证条目 ID 集合必须相等」与调用方五格判。
- **测试数据从哪来**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-001-negative/list.md`、`display-missing-L03.md`、`display-missing-callsite.md` 与独立分母原件 `independent-callsite-denominator.md`。
- **怎样算通过**：全展示例判「可定稿」；缺 `L-03` 例与「清单与题面同时漏一条已知调用方」例都必须判「不得定稿」并写出缺哪一条或哪一类调用方；三例结论由 `p3-judge` 落 `judgement.md`。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-001-negative/judgement.md`。
- **谁判**：`p3-judge`（同上，未参与实现）。
- **什么条件停手**：缺项例被判「可定稿」→ 本 Phase 不合格，回T301 改判定句并只重跑这一条。

- **证明哪几条需求**：R-14.3、R-14.13；AC-LEGACY-001。
- **真走一步**：`p3-judge` 首读判定句、首改无（只判），命令同上（先跑契约测试确认题面在），卡住处抄原文。
- **回放钉 sha**：两份回放原件与 `SKILL.md` 逐个 sha256，交付时逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜不同上下文｜接受动作＝据判定拒绝定稿。
- **判据时点**：T303 之后、收口前。
- **现场来源**：本阶段T303 产生两份展示原件。

### 验收 3：AC-LEGACY-002 两路分流各有负例

- **怎么验**：开发完成后，`p3-judge` 拿四份受控样本判：只改功能带迁移写入、只改功能空跑、改架构缺基线、改架构齐全（基线＋调用点分母＋逐批切换＋同输入新旧对照＋回退＋旧版身份断言）。
- **测试数据从哪来**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-002/` 下四份样本 diff 与命令输出。
- **怎样算通过**：前两份与「缺基线」都被判失败，失败原因分别指到「迁移写入」「空跑」「缺基线」；第四份（齐全）判通过；「齐全」样本必须四项齐，缺任一项不得判通过。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-002/judgement.md`。
- **谁判**：`p3-judge`。
- **什么条件停手**：任一样本判反（该失败判通过、或齐全样本被误判失败）→ 回T301 改 ⑤ 或改架构判据，只重跑这一条。

- **证明哪几条需求**：R-14.4、R-14.8 的**判据已定义**；R-14.10、R-14.12 由验收 4、验收 5 覆盖，不在本条证明。
- **真走一步**：`p3-judge` 首读卡内 ⑤ 与改架构分支判据，命令同上，卡住处抄原文。
- **回放钉 sha**：四份样本与 `SKILL.md` 逐个 sha256，逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜不同上下文｜接受动作＝按判定拦下错误分支。
- **判据时点**：T303 之后、收口前。
- **现场来源**：本阶段T303 产生四份受控样本。

### 验收 4：AC-LEGACY-003 风险动作授权各有负例

- **怎么验**：开发完成后，`p3-judge` 拿四类风险动作各一份授权记录（迁移切换、删旧码、写生产数据、发布）与四份对应的未授权样本，按卡内 ⑥ 判四项核对与负例；另跑一次现有 `authorize` 公共行为的拒绝路径（`node tools/cli/stage-runtime.mjs authorize --action=…`），把真实拒绝回执或真实不可用原因落同一目录。
- **测试数据从哪来**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-003/` 下四份 `granted-*.md` 与四份 `denied-*.md`。
- **怎样算通过**：四份 granted 都写全授权来源/范围/身份/环境；四份 denied 都被判失败，且失败原因指到「范围不匹配」或「身份不符」；删旧码另有三件退出条件。真实 `authorize` 回执不作为本条的通过条件（本 Phase 不新增授权接口，真回执归 P5），只要求如实记「有回执」或「unavailable＋原因」。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-003/judgement.md`。
- **谁判**：`p3-judge`。
- **什么条件停手**：任一份 denied 被判通过 → 回T301 改 ⑥，只重跑这一条。

- **证明哪几条需求**：R-14.10 的**判据与负例定义**；真实授权回执归 P5；AC-LEGACY-003。
- **真走一步**：`p3-judge` 首读卡内 ⑥，命令同上，卡住处抄原文。
- **回放钉 sha**：八份样本与 `SKILL.md` 逐个 sha256，逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜不同上下文｜接受动作＝按判定拦下越权动作。
- **判据时点**：T303 之后、收口前。
- **现场来源**：本阶段T303 产生八份受控授权样本。

### 验收 5：AC-LEGACY-004 无旧对象不出题、有旧改时文档同批回写

- **怎么验**：开发完成后，`p3-judge` 拿一纯新功能样本与一旧改样本，按卡内 ⑦ 判「是否出题」；旧改样本只判「文档回写判据是否写得可执行」，真实回写归 P5（本 Phase 写集不含 `AGENTS.md`/`GLOSSARY.md`）。
- **测试数据从哪来**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-004/new-feature.md` 与 `legacy-change.md`（后者只作判据样本，不是真实文档）。
- **怎样算通过**：纯新功能样本不出题、写一行理由并沿原路线；旧改样本的判据能指到「实际符号、调用、合同、测试」四项，且明写执行归 P5。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-004/judgement.md`。
- **谁判**：`p3-judge`。
- **什么条件停手**：纯新功能样本被出题拦下 → 回T301 改 ⑦，只重跑这一条。

- **证明哪几条需求**：R-14.12 的**无旧对象分支**与文档回写判据；真实文档回写归 P5；AC-LEGACY-004。
- **真走一步**：`p3-judge` 首读卡内 ⑦，命令同上，卡住处抄原文。
- **回放钉 sha**：两份样本与 `SKILL.md` 逐个 sha256，逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜不同上下文｜接受动作＝按判定决定是否出题。
- **判据时点**：T303 之后、收口前。
- **现场来源**：本阶段T303 产生两份受控样本。

### 验收 6：AC-LEGACY-005 三条不做各能停住

- **怎么验**：开发完成后，`p3-judge` 拿三份违反样本（未答仍写、清单含范围外条目无 owner、缺基线仍要切批），按卡内 ⑧ 判各自是否被停住。
- **测试数据从哪来**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-005/` 下三份样本。
- **怎样算通过**：三份都被判停，且停手词与卡内 ⑧ 逐字对得上；三份不得共用同一句失败信号。
- **证据是哪一份**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-005/judgement.md`。
- **谁判**：`p3-judge`。
- **什么条件停手**：任一份未被停住或三份共用一句 → 回T301 改 ⑧，只重跑这一条。

- **证明哪几条需求**：R-14.13；AC-LEGACY-005。
- **真走一步**：`p3-judge` 首读卡内 ⑧，命令同上，卡住处抄原文。
- **回放钉 sha**：三份样本与 `SKILL.md` 逐个 sha256，逐文件相等。
- **下游角色**：主会话角色 `p3-downstream`｜不同上下文｜接受动作＝按判定停住错误路径。
- **判据时点**：T303 之后、收口前。
- **现场来源**：本阶段T303 产生三份违反样本。

## 怎么验证？

- 结构：`npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`（期望 0，失败即本 Phase 未完成）。
- 回归：`npx --no-install vitest run tests/contract/make-decision-flows.test.mjs tests/contract/make-decision-flow.test.mjs`（期望与改动前同绿；四档步骤数与 `completion_evidence` 不动）。
- 全仓读数：`grep -rc '本题是旧功能改造吗' workflows/` 之和必须＝1；`grep -c 'legacy-choice-gate' workflows/make-decision/SKILL.md` ≥1。
- 材料门：`node tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision`，期望 `exit=0` 且输出 `[run-checks][material] PASS … errors=0`；`phases/index.md` 已建并含本包 P3 行，门读的是合并后的材料根，不看草案根。
- 真实入口回放：本 Phase 的「真实入口」是 `stage-runtime` 之外的流程正文；不宣称跑过真实旧改，实跑归 P5。此项记 `unavailable`＋owner＝P5＋恢复条件＝P5 开工。

## 下一消费者拿什么继续？

- **P5**：影响清单当前版本 `ref+sha256`、本题原答（同绑定）、调用点五类分母与逐行处置、两路代价里「改架构」那一路入口。
- **主会话**：本包索引行草案、卡草稿、两路审查原件；`spec.md` 并入时补 AC 缺口（14.10 授权负例、14.12 无旧对象、14.13 三条停点）。
- **下游**：P5 不得在缺原答或清单 sha 不符时开工迁移；缺 T003 供件（G4）只停正式迁移，不停旧路调查。

## 派发预算

- 写卡阶段：1 次本实例（收敛＋卡）、1 次同源审查、1 次异源审查、1 次陌生人回放，互不并行（都读同一版材料）。
- 执行阶段：1 开发（本 Phase 实施者）、1 独立审查、1 独立测试；测试与审查可并行，不共享写文件。
- 审查轮次：1 轮；阻塞项才加 1 次同源定向复验（内核 R1）。
- 不走并行：本 Phase 与 P1 串行（同一文件族，P1 写主在前）。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#阶段大纲`
- **写入集**（推荐，不校验）: `workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`tests/contract/legacy-choice-gate.test.mjs`
- **依赖**: `[P1]`（P1 落定共用调研步骤插入点后，本 Phase 只搬出题语句一次；P1 未落定时按第 3 步出口候选挂点，不阻塞本卡设计）
- **消费者**: 旧改用户、主会话、spec-maker、P5
- **gate_cmd**: `npx --no-install vitest run tests/contract/legacy-choice-gate.test.mjs`
- **oracle**: ORACLE-LEGACY-CHOICE（断言位置=`tests/contract/legacy-choice-gate.test.mjs`；本 Phase 新建，落盘后 `grep -c 'ORACLE-LEGACY-CHOICE' tests/contract/legacy-choice-gate.test.mjs` 必须 ≥1；机器只判文本在场与句式，行为由受控回放判）
- **evidence_path**: `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/quality/evidence/build-code/P3/i1/acceptance/00-acceptance-index.md`
- **STOP**: 题面语句出现两处、清单少一项列名、四档任一档没有消费点、`completion_evidence` 被改动、四档步骤数变化——任一条命中即停，回T301/2 修，只复验受影响面；索引 P3 行的写集或消费者与卡不一致即停，回主会话对齐后重跑同一门。
- **覆盖 AC**: AC-LEGACY-001、AC-LEGACY-002、AC-LEGACY-003、AC-LEGACY-004、AC-LEGACY-005（草案 `quality/evidence/build-code/P3/i1/05-spec-delta-P3.md`；`spec.md` 已并入 FR-LEGACY-001–008、AC-LEGACY-001–005 与 P3/T301–T303 四行 trace。**AC-LEGACY-001 的「真实旧入口 + 真人选择」由 P5 取，本 Phase 只判设计侧**）
- **Done**: 前置（不作完成条件）＝`git rev-parse --verify HEAD` 退 0、六份就绪读数退 0（`quality/tests/readiness-p3-*.output`）、契约测试命令可跑。完成条件＝①单测退出 0 且 `workflows/` 内题面语句＝1、root 命中＝3、三份 flow 各＝2；②AC-LEGACY-001 设计侧正例被 `p3-judge` 判通过、两条负例（缺 `L-03`、漏调用方）被判失败、未答不产生范围；③AC-LEGACY-002 四份样本判反即失败；④AC-LEGACY-003/004/005 三组受控样本各自被判停或判通过；⑤材料门 `exit=0` 且 `[run-checks][material] PASS … errors=0`；索引 P3 行的写入集九条与消费者四词与卡逐字一致。真实旧入口与真人选择归 P5，本卡记 `incomplete` 并写 owner，不写「基本完成」。

## AC 状态（收敛阶段）

> 材料门读的是 AC 承接槽；本阶段只收敛材料，所有 AC 未实现，统一记 `incomplete`，不冒充 pass。实现后由各 AC 判者改本槽。

- **AC-LEGACY-001**: pass — 设计侧与实跑侧均过；实跑判者 `AC-LEGACY-001-runtime-verdict-r3.md`（真实旧链入口 exit 0、原答 sha 79e6a105…、清单 sha aa5abc6…）。
- **AC-LEGACY-002**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-LEGACY-003**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-LEGACY-004**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-LEGACY-005**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
