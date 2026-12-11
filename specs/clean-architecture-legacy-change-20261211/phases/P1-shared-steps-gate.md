# Phase P1 — 共用步骤默认四档生效，普通与小改动拆包前读到需求发现闸

本文件写给本 Phase 的实施者、独立审查者与下游消费者（P2 与主会话）。
读完要能找到本 Phase 改哪几个文件与字段、依据哪条需求、怎么独立验收、失败时回哪一步。

## 哪些节必须写，哪些可以省？

八块顺序：背景与目标 → 原始需求与意图 → 改动范围 → 使用场景 → 验收标准（附节，在任务卡之后）→ 依赖与下游消费者 → 任务卡 → 开工就绪表。
本卡八块齐；写作前脚手架（「这是一个能独立验收的结果吗」「怎么拆 Phase」「这份文件怎么用」「写卡四条可执行性质」「交付前自检」）落盘时删除，本卡已删。

## 为什么现在做，依据是什么？

普通与小改动是最常用的两档，但两档正文 0 次出现闸（`grep -c '交接包\|独立分母\|S1–S8\|需求发现'` 三份 flow 均为 0，2026-12-11 实测）；T004 交付的闸只接进复杂档，已经发生「只影响复杂档」的兼容事故。四档各写一套，加一条要求要改四处，还抄出三种说法。

- **结果**：在根只声明一次共用步骤后，复杂/普通/小改动/规划四档的检查器解析结果都含它、正文都能发现它；普通与小改动拆包前的第 2 步带闸的证据位；缺一档继承时检查器退出非 0。
- **非目标**：不改闸正文（八动作、十类来源、检查点与预算、交接包八类、独立分母、八类停点）；不写拆包展示（P2）；不做旧改选择题（P3）；不写模块拆分（P4）；不改 `skills/task-breakdown/SKILL.md`（P2/P6 写主）。
- **与其它 Phase 的区别**：本 Phase 只交「机制与两档消费点」；展示格式归 P2，旧改选择点归 P3，task-breakdown 模板与检查器归 P6。
- **依据**：用户 2026-12-11 新需求第一、二、三段（`decision-log.md#L40`）；R-15/R-16 意图四件 `quality/evidence/requirements/2026-12-11-requirement-intents.md#L99-L193`；拆包底稿包 1 卡 `quality/evidence/breakdown/2026-12-11-breakdown-v2.md#L340-L352`；现状 `quality/evidence/research/2026-12-11-flow-baseline.md#L33`。

## 本 Phase 服务哪些需求与意图？

`decision-log.md` 尚无 p1 包表（owner 主会话并入）；本表逐字源改用意图四件同名条目，来源列写 `intent.md#R-x.y`，这是具名缺口，不冒充 pN 表。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包1-1 | T004 已经交付了闸，但只接在复杂档；普通/小改动没入口，重做一套会分叉。 | `intent.md#R-15.1` | 把闸挂到 R-16 的共用步骤上。 | 普通档执行者｜拆包前第 2 步出口｜`workflows/make-decision/flows/normal/steps.json`｜看到共用步骤证据位｜不另写一套闸 | 任务 1 的第③项 |
| 包1-2 | 两档拆包前没有来源清单、调研、歧义、确认范围、交接包、分母和比对，需求会漏。 | `intent.md#R-15.2` | 共用步骤＋第 0 条强制点；两档测试覆盖。 | 普通档执行者｜拆包前第 2 步出口｜`workflows/make-decision/flows/normal/steps.json`｜看到闸证据位与拆包阻断｜不另写一套闸 | 任务 3 的负例 |
| 包1-3 | 正文、`steps.json`、测试各说一套，执行者不知道信哪个。 | `intent.md#R-15.3` | 先定唯一正本，再同步镜像；加结构测试。 | 普通档执行者｜开工核对时｜`workflows/make-decision/steps.json`｜看到三处同值｜不改第二套 | 任务 5 的第⑫组 |
| 包1-4 | 轻档容易以「小」为名跳过发现；未答/错答容易被当成已选。 | `intent.md#R-15.4` | 规模表写清必做/简写；负例测试。 | 小改动档执行者｜拆包前第 2 步出口｜`workflows/make-decision/flows/small/SKILL.md`｜看到简写不减件｜不跳过 | 任务 4 的第⑦组 |
| 包1-5 | 11 vs 9、步号错引、答复位相反、复制段落，已经让流程不可信。 | `intent.md#R-15.5` | 列清单逐条修；加断言。 | 普通档执行者｜开工核对时｜`workflows/make-decision/flows/normal/steps.json`｜看到 9 步与第 9 步引用｜不靠人记 | 任务 2 与任务 5 的第⑫组 |
| 包1-6 | 四档各写一套，加一点东西要考虑四档适配，成本四倍。 | `intent.md#R-16.1` | 共用步骤清单＋差异声明。 | 流程维护者｜加共用规则时｜`workflows/make-decision/steps.json`｜只改根一处｜不改四份 flow | 任务 5 的第⑧组 |
| 包1-7 | T004 的闸只落复杂档，最常用的普通/小改动没生效，这是已经发生的兼容事故。 | `intent.md#R-16.2` | 默认继承＋漏接测试。 | 普通档执行者｜开工核对时｜`workflows/make-decision/steps.json`｜看到四档都在 `attach_to`｜不靠人记 | 任务 1 与任务 5 的第④组 |
| 包1-8 | 没有机制保证「默认生效」，每次靠人记得改四份。 | `intent.md#R-16.3` | 共用清单＋差异文件＋合并读取＋结构测试。 | 流程维护者｜加共用规则时｜`workflows/make-decision/steps.json`｜看到缺口即 exit≠0｜不静默通过 | 任务 3 |
| 包1-9 | 执行者只能去 flow 读 step，根里的共用步骤读不到。 | `intent.md#R-16.4` | 读取器合并；文档写清读取顺序。 | 普通档执行者｜读步骤时｜`tools/cli/check-stage-steps.mjs`｜看到合并后的证据位｜不回落单档 | 任务 3 |
| 包1-10 | flow 里复制全部内容，改一处要改四份，已经抄出矛盾。 | `intent.md#R-16.5` | 四档 flow 重写为差异表/短指针。 | 小改动档执行者｜读第 2 步时｜`workflows/make-decision/flows/small/steps.json`｜看到指针而非复制段｜不复制正文 | 任务 2 与任务 4 |
| 包1-11 | 公用内容散在四个 flow，找不到唯一正本。 | `intent.md#R-16.6` | 根保留共用节；flow 短指针。 | 流程维护者｜改共用节时｜`workflows/make-decision/SKILL.md`｜只改根一节｜不在 flow 里重写 | 任务 1 的第②项 |
| 包1-12 | 每次加东西都要想四档兼容，心智负担大。 | `intent.md#R-16.7` | 机制＋测试。 | 流程维护者｜加共用规则时｜`tests/contract/make-decision-common-steps.test.mjs`｜加一条假想共用项各档读到｜不改 flow | 任务 5 的第⑧组 |
| 包1-13 | 如果本任务自己又按四档各写一遍，就自相矛盾。 | `intent.md#R-16.8` | 本任务包设计按共用/差异切；审查按此判。 | 主会话｜并入本包材料时｜`quality/evidence/build-code/P1/p1-converge-1/03-converge.md`｜看到共用判断只一处｜不复制进包卡 | 本卡与 03-converge 的自应用 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本节每个产出物都指到一条需求；指不到的记 `无源增量`，不设计。宪法条与原则是约束，不是源。

### 二、删除测试（必答问句）

> 把它删掉，哪条原始需求会受损？

逐条答案见下表「删除测试答案」列；答不出的产出物删掉。

### 三、派发前内部调研（已做，结论如下）

- **已有什么**：根 `steps.json` 已有 `flows` 映射（`workflows/make-decision/steps.json` 末段）给检查器切源；`check-stage-steps.mjs` 的 `flowSourceFor` 按它取表；`record-step-evidence.mjs` 的 `ownerRefFor` 已解析「判定消费」句式；闸正文已在根 `#requirements-discovery-gate`。
- **缺什么**：无共用步骤声明面、无读取时合并、无四档差异指针、无两档测试（R-15.1–15.4、R-16.1–16.7）。
- **为什么不能复用**：闸正文可复用，但「谁消费、证据在哪」没有机器可读的声明面；现有 `flows` 映射只解决「读哪张表」，不解决「四档默认读到同一段」，所以必须在同一处新增声明面并让读取器合并，不另造第二套流程。

### 四、明令禁止的形态（本卡自查）

不新增 stage、不新增第二套进度账、不新增 CLI 参数、不为跑通工具加字段；`common_steps` 是**候选字段名**的读取合同，不是控制面；字段名未定稿前本 Phase 只交方法与包界，不声称机制已落。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 根 `common_steps`（候选字段名）声明面 | R-16.3、R-16.4 | 删掉后四档读不到共用步骤，漏接不再报错 | 保留 |
| `resolveCommonSteps` 合并与缺口 | R-16.3、R-15.1 | 删掉后两档回到「自觉去读别处」 | 保留 |
| 四档 flow 差异句与去重 | R-16.5、R-15.3 | 删掉后同句仍在 4 处 3 种写法 | 保留 |
| 结构测试 12 组 | R-15.2、R-15.4、R-16.7 | 删掉后「漏接会红」没有判据 | 保留 |
| 四类矛盾修正 | R-15.5 | 删掉后执行者与检查器继续各信一套 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：根 `workflows/make-decision/steps.json` 声明一条共用步骤 `requirements-discovery-gate` 后，复杂/普通/小改动/规划四档的步骤解析都带上闸的证据位，四档正文都能发现它；缺一档继承时 `check-stage-steps.mjs` 退出非 0。对应原问题/FR：R-16.3「默认全类型生效」、R-15.1「正确消费已交付的闸」。
- **非目标**：不改闸的八动作/十类来源/预算/交接包八类/独立分母/八类停点正文；不改 `skills/task-breakdown/SKILL.md`；不做 P2 的展示模板与 P3 的旧改选择题。
- **改动前**：四档正文闸指针 0；同句 4 处 3 写法；检查器只切源不合并；两档无测试；四类矛盾（11 vs 9、第10步、两处答复位 false、小改动 7 段复制）在册。
- **改动后**：四档 `attach_to` 有声明；缺档即 `exit≠0`；flow 只留差异；四类矛盾归零；新增 12 组结构测试。
- **与相邻 Phase 的边界**：上游无；下游 P2 读「共用步骤清单＋闸挂载点」与「差异声明格式」，P3 读「共用步骤插入点」。
- **主要风险**：共享读取器回归（改 `check-stage-steps.mjs` 让既有 262 例出现新红）。若返工，替代走法有两条：①只回退读取器、声明面保留并记 `incomplete`（代价：有声明没合并，两档仍读不到，等于本 Phase 只交了一半）；②整批 revert（代价：本 Phase 全部成果回退，P2/P3 的挂载点与差异格式要重写）。
- **回滚四件**：①**单提交 revert**＝本 Phase 12 个写集文件同一提交，`git revert <sha>` 回基线，不逐文件手改；②**最小可撤单元**＝`tools/cli/check-stage-steps.mjs` 单独一个单元（只回退它可保声明面，但本 Phase 记 `incomplete`）、其余 11 个文件为整批单元；③**触发条件**＝读取器回归（`check-stage-steps.test.mjs` 失败用例名集合与基线不同）、或四档任一档读不到共用步骤且 30 分钟内不能定位、或闸正文被连带改动；④**恢复判据**＝回退后 `check-stage-steps.test.mjs` 的失败用例名集合与基线 `9 failed/253 passed` 逐条相同，且 `git status --short` 只剩任务材料目录。
- **下一步**：P2 读本卡的声明面与差异格式；主会话并入索引行与 spec 增量。
- **动手前必读**：`workflows/make-decision/steps.json`（末段 `flows` 映射与第 2 步）、`tools/cli/check-stage-steps.mjs` 的 `flowSourceFor`、`workflows/make-decision/SKILL.md#requirements-discovery-gate`、`quality/evidence/build-code/P1/p1-converge-1/03-converge.md` 的具名改动台账。
- **未决事实**：G5 字段名（`common_steps`／`common_id`／`section`／`evidence`／`required`／`attach_to`／`excludes`）仍是候选，owner＝流程维护者；恢复条件＝字段名定稿＋读取器合并＋结构测试红绿各一处；未定稿则本 Phase 只交方法与包界，不声称机制已落。G7 某档真实入口的 `source` 声明仍 unknown（owner 检查器维护者，恢复条件＝任务字段合同或 CLI 参数文档补上）；G9「拆包副作用前」的执行时点在 `skills/task-breakdown/SKILL.md` 第 0 条（owner 拆包技能维护者）；G10 未答/错答真回放属 consumer-run（owner P2/P6 与 T009）。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --verify HEAD` | 0 | quality/tests/readiness-p1-git.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/tests/readiness-p1-node.output | 机器 | 计划负责人 |
| `pwd` | 0 | quality/tests/readiness-p1-pwd.output | 机器 | 计划负责人 |
| `date -u` | 0 | quality/tests/readiness-p1-date.output | 机器 | 计划负责人 |
| `uname -s` | 0 | quality/tests/readiness-p1-uname.output | 机器 | 计划负责人 |
| 人工核对：本卡写集 12 条与 `phases/index.md` 的 P1 行逐条一致 | 一致或具名差异 | quality/evidence/build-code/P1/p1-converge-1/10-index-row.md | 人 | 计划负责人 |

## 这一 Phase 给谁用，什么时候用？

普通与小改动执行者｜拆包前第 2 步出口｜`workflows/make-decision/flows/normal/steps.json`｜看到闸的证据位与「未过闸不得开始拆包」｜不另写一套闸。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `workflows/make-decision/SKILL.md#requirements-discovery-gate` | 读闸正文与八类停点，确认本卡只加消费点不改正文 | 写卡前、改根前各一次 |
| `workflows/make-decision/steps.json` 末段 `flows` 映射 | 确认检查器按档切源的现状 | 写 T1 前 |
| `tools/cli/check-stage-steps.mjs` 的 `flowSourceFor` | 确认合并点位置与既有行为 | 写 T3 前 |
| `runtime/interface/record-step-evidence.mjs` 的 `ownerRefFor` | 确认「判定消费」句式必须保留 | 写 T2/T4 前 |
| `quality/evidence/build-code/P1/p1-converge-1/03-converge.md` | 读具名改动台账（E1–E12）与 FR 映射 | 开工前 |
| `tests/contract/make-decision-flows.test.mjs#L230` | 读冻结期望 3 条与当前 4 条的差 | 写 T5 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/make-decision-common-steps.test.mjs`（12 组结构断言）。
- **修改**：`workflows/make-decision/steps.json`（顶层 `common_steps`、第 2 步文本）；`workflows/make-decision/SKILL.md`（新增 `#common-steps` 节、闸节首段可达性句、四路线表普通 9 步）；`workflows/make-decision/flows/{normal,small,planning}/SKILL.md`（第 2 步差异句）；`workflows/make-decision/flows/{normal,small,planning}/steps.json`（第 2 步文本与去重、普通答复位与步号）；`tools/cli/check-stage-steps.mjs`（`resolveCommonSteps`、报告字段、拆包读回阻断）；`tests/contract/make-decision-flows.test.mjs`（冻结期望 3→4＋四档声明面断言）；`tests/contract/requirements-discovery-gate.test.mjs`（两句可达性断言随新真实态同步）。
- **禁止改动**：`skills/task-breakdown/SKILL.md`（P2/P6 写主）；`spec.md`、`phases/index.md`、`decision-log.md`（主会话写主）；`phase` 之外的流程阶段文件（不在本卡边界）。

逐文件责任：每个文件由本 Phase 实施者唯一持笔；`workflows/make-decision/SKILL.md` 与 `steps.json` 先 T1/T2，再 T3/T4；`tools/cli/check-stage-steps.mjs` 最后 T5。P2/P3 要读本卡的声明面与差异格式，但不得在本 Phase 落定前写同一文件。

- **读集**：见「开始前读什么？」六行。
- **定序写主**：本 Phase 内按 T001→T005 串行；与 P2 共享 `workflows/make-decision/SKILL.md` 时本 Phase 先写、P2 重读后写。
- **接口符号清单**：`resolveCommonSteps`（新导出）、`flowSourceFor`（复用）；`common_steps`／`common_id`／`section`／`evidence`／`required`／`attach_to`／`excludes` 均为**候选字段名**（owner 流程维护者；未定稿则本 Phase 只交方法与包界，不声称机制已落）。
- **合并责任**：本 Phase 实施者负责提交与冲突回读；失败换新执行者重做，不并行写同一文件。
- **progress_cursor**：只指 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### T001 — 根声明面与共用步骤节

这一任务把共用步骤写进根声明面，让四档有同一条可读声明；做完后，四档解析都能指到它。

- **Source / FR / AC**：R-16.3、R-16.4、R-16.6、R-16.8 → FR-P1-001 → AC-SHARED-001、AC-SHARED-002、AC-SHARED-003。
- **Files / symbols**：`workflows/make-decision/steps.json` 顶层 `common_steps`（候选字段名；符号：`common_id`、`section`、`evidence`、`required`、`attach_to`、`excludes`，名称以定稿为准）；`workflows/make-decision/SKILL.md` 新增 `#common-steps` 节（符号：节锚）。
- **Action**：在根写一条共用步骤声明（四档 `attach_to`），并在根 SKILL 加一节「共用步骤与差异声明」；同批把根第 2 步的重复长句换成指针。
- **Inputs**：`quality/evidence/build-code/P1/p1-converge-1/03-converge.md` 的 E1/E2 样张；现有四档 slug。
- **Outputs / failure**：`common_steps` 一条、`#common-steps` 一节、根第 2 步去重；失败＝JSON 不可解析、缺 `attach_to` 键、或根第 2 步仍留长句。
- **Boundary / DO NOT TOUCH**：不改根 `steps[*].step_id/slug/completion_evidence`；不改闸八动作/预算/停点；不改 `skills/task-breakdown/SKILL.md`。
- **Dependency**：none。
- **Test tier / skill**：结构测试；`skills/spec-plan/SKILL.md` 的任务卡写法。
- **Scenario / fixture or service**：直接用仓库当前 `steps.json` 与 SKILL 字节，不需要服务或夹具。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`。
- **expected_exit**：GREEN 0；RED nonzero（删档或回退旧值时）。
- **RED target failure**：删掉 `attach_to.normal` 后 ORACLE-P1-SHARED-STEPS 断言失败（expected gap 报「normal 缺继承声明」）。
- **GREEN oracle**：ORACLE-P1-SHARED-STEPS（断言位置=`tests/contract/make-decision-common-steps.test.mjs`，落盘后 `grep -c 'ORACLE-P1-SHARED-STEPS'` ≥1）。
- **Evidence**：`quality/evidence/build-code/P1/p1-converge-1/08-selfcheck.md`。
- **STOP / recovery**：JSON 解析失败或缺键即停；恢复＝`git show HEAD:workflows/make-decision/steps.json` 对齐后重写该文件。
- **Coverage limit**：只证声明面与根节在场，不证四档合并（归 T003）、不证行为（归 T005）。
- **Usage scenario**：流程维护者｜加共用规则时｜`workflows/make-decision/steps.json`｜只改根一处即四档继承｜不改四份 flow。
- **Done**：T001 两条产出都在；`grep -c 'common-steps' workflows/make-decision/SKILL.md` ≥1；根第 2 步无「开工先按」长句。

### T002 — 四类矛盾与普通档答复位、步号

这一任务把已发生的四类矛盾按当前字节修正，并用测试锁住；做完后，正文、步骤表与测试说同一件事。

- **Source / FR / AC**：R-15.5、R-15.3 → FR-P1-006 → AC-GATE-001、AC-GATE-002。
- **Files / symbols**：`workflows/make-decision/SKILL.md` 四路线表的「普通 11 步」；`workflows/make-decision/flows/normal/steps.json`（符号：`requires_user_reply`、`observable_result`）；`workflows/make-decision/flows/small/steps.json`（符号：7 个 `observable_result`）。
- **Action**：把普通档改 9 步、第 9 步引用改「第9步」、第 1/3 步答复位改 true；把小改动 7 个步骤里从正文整段复制的四段换成一句指针。
- **Inputs**：`quality/evidence/research/2026-12-11-flow-baseline.md` §D 的矛盾清单；`grep -c '^### [0-9]\.' flows/normal/SKILL.md` = 9。
- **Outputs / failure**：四面旧值归零；失败＝任一旧值仍在或小改动仍有「谁补：」复制段。
- **Boundary / DO NOT TOUCH**：不改任何 `completion_evidence`；不改步骤数与 slug；不改第 6/8 步时点重叠（另记 owner）。
- **Dependency**：T001。
- **Test tier / skill**：结构测试；`skills/backend-testing/SKILL.md` 的结构断言口径。
- **Scenario / fixture or service**：仓库当前四份文件；不需要外部服务。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`。
- **expected_exit**：GREEN 0；RED nonzero（删档或回退旧值时）。
- **RED target failure**：把普通第 1 步答复位改回 false 时 ORACLE-P1-SHARED-STEPS 断言失败（expected true）。
- **GREEN oracle**：ORACLE-P1-SHARED-STEPS（同一断言文件与标签）。
- **Evidence**：`quality/evidence/build-code/P1/p1-converge-1/08-selfcheck.md` 的**逐值读回**——同一 `step_id` 在正文、`steps.json`、测试断言三处的 `requires_user_reply` 与步数逐条相同（9 步；第 1、3 步 true；第 9 步引用第 9 步）；`grep` 计数只作辅助，不单独判过。
- **STOP / recovery**：出现第三处根 SKILL diff 或任一旧值残留即停；恢复＝按 `git diff` 只留两处可改面后重跑。
- **Coverage limit**：只修 R-15.5 四类；第 6/8 步重叠与其它历史矛盾不在本任务。
- **Usage scenario**：普通档执行者｜开工核对时｜`workflows/make-decision/flows/normal/steps.json`｜看到 9 步与第 9 步引用｜不靠人记。
- **Done**：三处逐值读回一致（9 步、第 1/3 步答复位 true、第 9 步引用第 9 步）；`grep` 读数 `普通 | 11 步`=0、`第10步`=0、`谁补：`=0 只作辅助证据。

### T003 — 读取器合并与拆包阻断

这一任务让检查器在读到步骤定义后合并共用步骤，并在缺档时拒绝放行；做完后，漏接会在检查输出里具名报出。

- **Source / FR / AC**：R-16.3、R-16.4、R-15.2 → FR-P1-002 → AC-SHARED-001、AC-GATE-001。
- **Files / symbols**：`tools/cli/check-stage-steps.mjs`（符号：新增导出 `resolveCommonSteps`、`runStageStepsCheck` 的调用点、`breakdownArtifactCheck` 的拆包读回）。
- **Action**：按根 `attach_to` 合并证据位；`gaps` 非空即 `errors.push` 让检查 exit≠0；闸证据缺或 `voided` 时拆包三节齐也不判完成。
- **Inputs**：T001 的声明面；T002 的步骤表；`03-converge.md` E9。
- **Outputs / failure**：合并结果与 `common_steps` 报告行；失败＝缺档不报错、或既有测试新红。
- **Boundary / DO NOT TOUCH**：不改既有字段语义与旧断言；不新增 CLI 参数；不改 `record-step-evidence.mjs`。
- **Dependency**：T001、T002。
- **Test tier / skill**：结构测试＋CLI 回归；`skills/backend-testing/SKILL.md`。
- **Scenario / fixture or service**：临时材料根（decision-log 缺「需求发现与交接」）与仓库真实材料根各一次。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`。
- **expected_exit**：GREEN 0；RED nonzero（删档或回退旧值时）。
- **RED target failure**：删 `attach_to.small` 后 ORACLE-P1-SHARED-STEPS 断言失败（expected nonzero 与具名 gap）。
- **GREEN oracle**：ORACLE-P1-SHARED-STEPS（同一文件与标签）。
- **Evidence**：`quality/evidence/build-code/P1/p1-converge-1/08-real-checker-run.txt`。
- **STOP / recovery**：`check-stage-steps.test.mjs` 失败用例名集合与基线不同即停；恢复＝回退本文件并记 `incomplete`。
- **Coverage limit**：只证合并与阻断；小改动/规划真实任务回放不在本任务（G7）。
- **Usage scenario**：普通档执行者｜读步骤时｜`tools/cli/check-stage-steps.mjs`｜看到合并后的证据位｜不回落单档。
- **Done**：`resolveCommonSteps` 导出且被调用；缺档检查 exit≠0；262 例失败集合不变。

### T004 — 四档差异正文与规划指针

这一任务把四档 flow 收缩成差异与消费点，不再复制共用正文；做完后，三份正文都能发现闸。

- **Source / FR / AC**：R-16.5、R-16.6、R-15.4 → FR-P1-003、FR-P1-005 → AC-SHARED-002、AC-GATE-002。
- **Files / symbols**：`workflows/make-decision/flows/{normal,small,planning}/SKILL.md`（符号：第 2 步节）；`workflows/make-decision/flows/{normal,small,planning}/steps.json`（符号：第 2 步 `observable_result`）。
- **Action**：三份正文各写一句消费点与差异；三份步骤表第 2 步去重加指针；小改动写简写不减件的正向件清单；规划补共用步骤/闸指针。
- **Inputs**：T001 的节锚；T003 的合并行为；根「轻档简写」节。
- **Outputs / failure**：三份正文各含 `requirements-discovery-gate`；四份步骤表第 2 步不再复制；失败＝任一档仍无指针或出现八动作表格。
- **Boundary / DO NOT TOUCH**：不复制八动作/停点/预算正文；不改步骤数与 slug；不改 `completion_evidence` 的 kind 集合。
- **Dependency**：T001。
- **Test tier / skill**：结构测试；`skills/spec-plan/SKILL.md`。
- **Scenario / fixture or service**：仓库当前三份 flow 正文与步骤表。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`。
- **expected_exit**：GREEN 0；RED nonzero（删档或回退旧值时）。
- **RED target failure**：在小改动第 2 步写「本档可跳过独立分母」时 ORACLE-P1-SHARED-STEPS 断言失败（expected 无免做字样）。
- **GREEN oracle**：ORACLE-P1-SHARED-STEPS（同一文件与标签）。
- **Evidence**：`quality/evidence/build-code/P1/p1-converge-1/09-stranger.md` 的卡点回放。
- **STOP / recovery**：任一档差异写不清或需要复制表格即停；恢复＝把差异缩成一句并向 P2 移交展示细节。
- **Coverage limit**：只证正文可发现与不复制；不证真实执行闸（P2/P3/T009）。
- **Usage scenario**：小改动档执行者｜读第 2 步时｜`workflows/make-decision/flows/small/SKILL.md`｜看到简写不减件与闸指针｜不跳过。
- **Done**：三份正文 `grep -c 'requirements-discovery-gate'` ≥1；三份步骤表第 2 步无重复长句；小改动仍挂同一共用 ID。

### T005 — 结构测试与冻结期望同步

这一任务用 12 组结构断言锁住前四个任务的结论，并同步两处过期期望；做完后，机制有可重跑的判据。

- **Source / FR / AC**：R-15.2、R-15.3、R-15.4、R-15.5、R-16.7 → FR-P1-004、FR-P1-006 → AC-SHARED-001、AC-SHARED-002、AC-GATE-001、AC-GATE-002、AC-GATE-003。
- **Files / symbols**：`tests/contract/make-decision-common-steps.test.mjs`（新建；符号：`ORACLE-P1-SHARED-STEPS`、12 组断言）；`tests/contract/make-decision-flows.test.mjs`（符号：`complexBaseline`）；`tests/contract/requirements-discovery-gate.test.mjs`（符号：两处可达性断言，位置 L166-L173）。
- **Action**：写 12 组断言；把根第 1 步冻结期望 3→4 并加归因注释；把 T004 可达性断言同步为四档经声明面默认继承、规划正文有短指针。
- **Inputs**：T001–T004 的落盘字节；`03-converge.md` E10/E11/E12。
- **Outputs / failure**：新测试 12 组全绿、`make-decision-flows` 32 例全绿、闸测试 23 例全绿；失败＝任一红或断言被删。
- **Boundary / DO NOT TOUCH**：不删既有断言、不弱化 oracle；不改其它测试文件。
- **Dependency**：T001、T002、T003、T004。
- **Test tier / skill**：结构测试；`skills/backend-testing/SKILL.md`。
- **Scenario / fixture or service**：仓库真实字节＋临时材料根（缺闸证据的负例）。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`。
- **expected_exit**：GREEN 0；RED nonzero（删档或回退旧值时）。
- **RED target failure**：删一条 `attach_to` 键或回退四路线表数字时 ORACLE-P1-SHARED-STEPS 断言失败（expected 红）。
- **GREEN oracle**：ORACLE-P1-SHARED-STEPS（同一文件与标签）。
- **Evidence**：`quality/evidence/build-code/P1/p1-converge-1/08-selfcheck.md` 的**逐组读值**——12 组断言各自的 expected/actual；其中「同一 `step_id` 三处同值（步数 9、答复位 true、第 9 步）」为读值断言，`grep` 计数只作辅助。
- **STOP / recovery**：任一测试红即停；恢复＝只修受影响面，不回退已过的任务。
- **Coverage limit**：只证结构面；行为面（真实对话执行闸、小改动/规划真跑）记 `unavailable`＋owner。
- **Usage scenario**：独立审查者｜验收时｜`tests/contract/make-decision-common-steps.test.mjs`｜看到 12 组断言与 oracle｜不靠人读正文。
- **Done**：三份测试各自退出 0；`grep -c 'ORACLE-P1-SHARED-STEPS'` ≥1；冻结期望 4 条。

## 这一 Phase 怎么验收？

### 验收 1：AC-SHARED-001 共用改造默认四档生效

- **通过**：四档解析都含 `requirements-discovery-gate`；缺一档 `attach_to` 时检查器 `exit≠0` 并报具名缺口；新测试退出 0。
- **失败**：任一档解析不到、只有复杂档生效、或 flow 靠再抄一份正文「生效」。
- **反例**：只写 `attach_to.complex` 一行，其余三档不动；测试必须红，否则判失败。
- **证据**：`quality/evidence/build-code/P1/p1-converge-1/08-selfcheck.md`；`tests/contract/make-decision-common-steps.test.mjs` 的第 1、2、4 组。
- **判者**：独立审查者（未参与写卡）。
- **观测协议**：跑一次新测试＋按本卡删 `attach_to.normal` 跑一次，记两次退出码。

### 验收 2：AC-SHARED-002 共用改造只改一处

- **通过**：4 处重复长句计数为 0；加第二条共用步骤只改根 `steps.json` 一处、三份 flow 零 diff（测试第 8 组）；flow 无八动作正文。
- **失败**：同句仍在两处以上、或加规则要改两份以上 flow。
- **反例**：在 `flows/normal/SKILL.md` 或 `flows/normal/steps.json` 粘回一行八动作表格；测试必须红。
- **证据**：`08-selfcheck.md` 的 `grep` 读数；新测试第 6、8 组。
- **判者**：独立审查者。
- **观测协议**：`git diff --name-only` 与两次 `grep` 对照。

### 验收 3：AC-GATE-001 两档拆包前真跑闸

- **通过**：普通与小改动第 2 步合并后带闸节指针与 `decision-log.md#需求发现与交接` 证据位；真实检查器的 `source` 读数与该档声明一致（本任务声明普通时指向 `flows/normal/steps.json`）；**若 `source` 声明仍 unknown 或无法声明，记 `incomplete`＋owner＝检查器维护者，不算通过**；闸证据缺或 `voided` 时拆包三节齐也不判完成；三处同值（9 步、答复位 true、第 9 步）。
- **失败**：闸只在根、某档静默跳过、三处仍不同值，或把 unknown 的 `source` 声明写成「已通过」。
- **反例**：拆包三节齐、decision-log 缺全会话节，第 2 步必须仍「未判定」（测试第 11 组）。
- **证据**：`08-real-checker-run.txt`；新测试第 3、11 组。
- **判者**：独立审查者＋`check-stage-steps.mjs`。
- **观测协议**：跑真实 CLI 一次记 `source` 与 exit，并对照该档声明：一致记读数，unknown 记 `incomplete`＋owner（G7）；跑测试记 11 组结果。

### 验收 4：AC-GATE-002 轻档简写不免做

- **通过**：小改动挂同一 ID；第 2 步正向列出八动作/交接包八类/独立分母/S1–S4；无「免做」字样；根轻档节仍是「八动作照跑、只减篇幅」；三种停句仍在。
- **失败**：轻档只写标题或只写四类；删独立分母仍过。
- **反例**：在小改动第 2 步写「本档可跳过独立分母」；测试必须红。
- **证据**：新测试第 7、10 组；`requirements-discovery-gate.test.mjs` 的轻档断言。
- **判者**：独立审查者。
- **观测协议**：跑新测试与根闸测试各一次。

### 验收 5：AC-SHARED-003 本任务材料按共用＋差异切

- **通过**：共用判断只在 `03-converge.md` 一份；包卡只写差异与引用；读相邻包卡能指出引用哪条判断与自己的差异。
- **失败**：同一判断抄进两张以上包卡。
- **反例**：把「根 `attach_to` 是唯一声明权威」整段抄进 P2 与 P3 卡；检查判失败。
- **证据**：`03-converge.md` 与相邻包卡的 `grep` 读数；原答落 `quality/evidence/build-code/P1/p1-converge-1/review/13-cross-card-readback.md`。
- **判者**：独立子代理 `p1-cross-card-judge`（未参与写作；不是主会话、不是本卡作者）。
- **观测协议**：只给该判者 `03-converge.md` 与两张相邻包卡，让它逐条指出「引用哪条共用判断、自己的差异是什么」；答不出即判失败。

### 验收 6：AC-GATE-003 四类矛盾已修且被测试锁住

- **通过**：`普通 | 11 步`=0、`第10步`=0、第 1/3 步答复位 true、小改动 7 步无复制段、小改动第 2 步含「两份原件」与「S1–S4」。
- **失败**：任一旧值仍在而测试绿。
- **反例**：把普通第 1 步答复位改回 false；测试必须红。
- **证据**：`08-selfcheck.md` 四条 `grep`；新测试第 12 组。
- **判者**：独立审查者。
- **观测协议**：跑四条 `grep` 与第 12 组断言。

## 怎么验证？

- 结构：`npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`（期望 0）。
- 回归：`npx --no-install vitest run tests/contract/make-decision-flows.test.mjs tests/contract/requirements-discovery-gate.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`（期望与改动前同绿；`make-decision-flows` 由 1 failed 转全绿）。
- 读取器回归：`npx --no-install vitest run tests/contract/check-stage-steps.test.mjs`（失败用例名集合与基线 `9 failed/253 passed` 相同）。
- 真实入口：`node tools/cli/check-stage-steps.mjs --stage=make-decision --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211`（本任务声明普通，应切到 `flows/normal/steps.json`）。
- 材料门：`node tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision`（当前仍有兄弟包材料未落定，读数照实记，不写成通过）。

## 下一消费者拿什么继续？

- **P2**：共用步骤清单（`common_steps` 一条）、闸挂载点（四档 `attach_to`）、差异声明格式（`attach_to`／`excludes`）。
- **P3**：共用步骤插入点（第 2 步出口）与「未过闸不得开始拆包」句。
- **主会话**：索引行草案、spec 增量（两条提议 AC）、两路审查原件；并入时按 `phases/index.md` 的 P1 行核对 consumer 与 write set。
- **下游**：P2/P3 不得在本 Phase 落定前写 `workflows/make-decision/SKILL.md`；缺 G9 时只停 `task-breakdown` 第 0 条的副作用前时点，不停本 Phase 机制。

## 派发预算

- 写卡阶段：1 次本实例（收敛＋卡）、1 次同源审查、1 次异源审查、1 次陌生人回放；同源/异源读同一版材料。
- 执行阶段：1 开发（本 Phase 实施者）、1 独立审查、1 独立测试；测试与审查可并行，不共享写文件。
- 审查轮次：1 轮；阻塞项才加 1 次同源定向复验（内核 R1）。
- 不走并行：本 Phase 与 P2 串行（同一文件族，本 Phase 写主在前）。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md`（Appendix A 的 AC-SHARED-001/002/003、AC-GATE-001/002/003）
- **写入集**: `workflows/make-decision/steps.json`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/small/SKILL.md`、`workflows/make-decision/flows/small/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`tools/cli/check-stage-steps.mjs`、`tests/contract/make-decision-common-steps.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`tests/contract/requirements-discovery-gate.test.mjs`
- **依赖**: none
- **消费者**: 普通/小改动执行者、P2/P3/P6
- **gate_cmd**: `npx --no-install vitest run tests/contract/make-decision-common-steps.test.mjs`
- **oracle**: ORACLE-P1-SHARED-STEPS（断言位置=`tests/contract/make-decision-common-steps.test.mjs`；本 Phase 新建，落盘后 `grep -c 'ORACLE-P1-SHARED-STEPS'` 必须 ≥1；机器只判文本在场与句式，行为由测试判）
- **evidence_path**: `phases/index.md`
- **STOP**: 四档任一档缺 `attach_to`、检查器缺档不报错、闸正文被改（八动作/预算/停点任一 diff 非空）、flow 出现八动作表格、第三处根 SKILL diff、`check-stage-steps` 失败用例名集合变化——任一条命中即停，回对应任务只复验受影响面。
- **Done**: 运行证据在任务根 `quality/evidence/build-code/P1/p1-converge-1/`（材料检查只核本仓可读文件，故上方 evidence_path 指向索引文件作可读锚）。前置（不作完成条件）=`git rev-parse --verify HEAD` 退 0、五条就绪读数退 0、新测试可跑。完成条件＝①新测试 12 组退出 0 且 `ORACLE-P1-SHARED-STEPS` 在场；②四档解析都含 `requirements-discovery-gate`、缺档检查 exit≠0；③`make-decision-flows` 32 例全绿、闸测试 23 例全绿、`check-stage-steps` 失败集合与基线相同；④四类矛盾读数归零；⑤材料门读数照实记（兄弟包未落定时记 `incomplete` 与 owner）。真实对话执行闸与小改动/规划真跑归 P2/P3/T009，本卡记 `incomplete` 并写 owner。

## AC 状态（收敛阶段）

> 材料门读的是 AC 承接槽；本阶段只收敛材料，所有 AC 未实现，统一记 `incomplete`，不冒充 pass。实现后由各 AC 判者改本槽。

- **AC-SHARED-001**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-SHARED-002**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-SHARED-003**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-GATE-001**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-GATE-002**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-GATE-003**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
