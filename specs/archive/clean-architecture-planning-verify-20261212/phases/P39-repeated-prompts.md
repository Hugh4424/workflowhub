# Phase P39 — 让开工门不再每个新任务重弹同一批只读报告

读者：本 Phase 的执行者（run-phase 派来的实现者与独立验证者）、独立审查者、以及下一位要改
`tools/cli/run-checks.mjs` 输出面的作者。
本卡只写本 Phase 的规范增量；N6 的全局规格与 AC 归主会话并入 `spec.md`，本卡不复述。

> 编号说明：设计包名是 P19（上下文包 `quality/evidence/breakdown/package-context-pack.md:822-859` 的 `## P19` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P39**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 例外只有一处：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，卡末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`function runChecker(checkerName, checkerArgs, localCheck)`（`tools/cli/run-checks.mjs:86`）
  与它里面的两句 `process.stdout.write(result.stdout)`／`process.stderr.write(result.stderr)`（`:116-117`）；
  函数体到 `:120`。
- 首改路径：`tools/cli/run-checks.mjs:86-120`（`runChecker` 的输出折叠；只对 `--material-root` 模式生效）、
  `:51-63`（`USAGE` 加 `--verbose`）、`:66-84`（`parseArguments` 接受布尔 `--verbose`）、
  `:1034`／`:1037`（make-decision 分支的 stdout 两个重复 errors 循环；`:1020` 的 stderr 循环与
  `:1149` 的通用单次循环**保留不动**）、`:336`／`:689`／`:734`／`:747`（逐条 `缺件结论` 打印点）。
- 判错动作：在最小夹具上跑两次同参数命令，`diff run1.out run2.out` 必须为空（改动前基线）；
  改动后同一命令仍为空，但 `grep -c 'report-only' run1.out` 从 **27** 变 **0**，
  且 `grep -c 'check-skill-consistency: WARN' run1.out` 为 **1**。看到 `report-only` 仍是 27，
  说明改动没生效或改错了层（不是 `runChecker` 的转发层），回首改路径重核。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P19/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 19），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节（结果、非目标、与相邻 Phase 的区别、依据） |
| 本 Phase 服务哪些需求与意图？ | written | N6 一行六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前／后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 9 行 |
| 每个文件由谁改，先做什么？ | written | 两处写入集＋禁止改动＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与六条证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话、P12（数据层）与后续改输出面的作者 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 推导、读数与被否选项在 `quality/evidence/converge/P19/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一个开新任务的人跑起 **`--material-root` 开工门**时，**不再逐条重看同一批与本次任务无关的只读报告**
  （用户原话那批若在别处，见「未决事实」与覆盖上限，本卡不冒充覆盖全部）：
  默认输出里只留一行摘要（检查器名＋OK／WARN＋被收拢的行数＋`--verbose` 指路）；
  会挡路的失败仍然全文逐条出现、退出码不变；需要细节时 `--verbose` 一次拿回改动前的全部行。
  同一次运行里，**材料段 errors 数组内**逐字相同的行只打印一次（跨 stdout／stderr 不合并，见验收 3）。这一结果可判真假，判据是同一夹具两次运行的完整 stdout／stderr：
  `report-only` 逐条行 27→0、`check-skill-consistency` 摘要行 0→1、两次输出 `diff` 为空；命令见「开工就绪表」。
- **非目标**：不改任何检查器的判据、不删检查器、不改退出码、不新增门/字段/账本/schema；
  不动 `tools/cli/check-stage-steps.mjs`（逐步门，见「与相邻 Phase 的区别」）；不动
  `tools/cli/stage-runtime.mjs`、`runtime/stage/new-feature-material.mjs`、
  `runtime/stage/stage-content-contracts.mjs` 的判定；不动 `skills/**`、`workflows/**`、
  `spec.md`、`phases/index.md`、`decision-log.md`。
- **与相邻 Phase 的区别**：P4/P9/P10/P18/P32 改的是 `check-stage-steps.mjs` 的门判据（哪一步算完成）；
  本卡只改**输出聚合层**（哪些行该在默认输出里）。P20 的 skill-prune 改技能正文；本卡一个技能字也不改。
  P12 修数据层（前置 P1 五件事），本卡只登记它的 owner，不代修。
- **依据**：
  - 需求与意图：`display:522-530`；`consolidated-42.md:127-139`；包 `:822-859`；原话
    `raw-requirements/2026-12-12-002-user-second-round.md:5-6`。
  - 当前字节（HEAD `55dc65c1`，读数原件 `05-readiness.txt`）：
    `tools/cli/run-checks.mjs` 1,377 行／81,394 B／`979c8420…`；
    `tools/cli/check-stage-steps.mjs` 4,766 行／316,577 B／`94ac1411…`；
    `tools/cli/stage-runtime.mjs` 3,118 行／220,238 B／`5cecb127…`；
    `runtime/stage/new-feature-material.mjs` 546 行／26,781 B／`a39c3e56…`；
    `runtime/stage/stage-content-contracts.mjs` 2,221 行／125,691 B／`82af3aa2…`；
    `docs/architecture/move-map.json` 11,929 行／791,290 B／`9cd4c440…`。
  - 改动前判据读数（两次同参数运行）：`diff run1.out run2.out` 空；
    `grep -c 'report-only' run1.out` ＝ `27`；`grep -c 'check-skill-consistency'` ＝ `29`；
    `grep -c 'run-checks\]\[material\]'` ＝ `2`；两次 `exit` 均 `0`。
  - 同一条错误重复打印的负例：畸形夹具上同一句 `… level.unreadable lines=1-4 …` 出现 **3** 次
    （`run-checks.mjs:1034` 与 `:1037` 两个循环，加 stderr 1 次）；`level.unreadable` 字样共 4 处。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。
本包不写 spec；「原句」取意图翻译行，用户原话见 `display:524`。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N6 | 「每开一个新任务，同一批『前置问题提示』又弹一遍。要么把根因修掉，要么按固定方式一次性处理干净，以后不再重复提醒。第一步是定位提示到底由哪段代码发出，不许跳过定位直接改文案。」 | `display:524`；`consolidated-42.md:131`；包 `:824` | 先指认 emit 点，再在“修根因／只真阻断时出现／移出开工路径”里选一条；只降级时写明剩余数据层缺口与 owner | `p39-task-opener`｜新任务第一次跑开工门｜`--material-root` 与 `--stage=make-decision`｜看到一行摘要而不是 27 行只读报告，失败仍全文｜不丢门 | T001、T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡的四类写入点只从 N6 与包 P19 的成功句派生，逐条指得回：

- 输出折叠（`runChecker` 退出 0 时只留一行）→ 包 `:829`「改完后新开任务不再重复出现同一批提示」＋
  `03-converge.md` §二的两轮同参数实测（27 行逐字相同）。
- `--verbose` 恢复原文 → 包 `:829`「若只降级不修根因，要写明剩下的数据层缺口与 owner」的**可回读**要求：
  降级不能变成信息消失，必须有一条可展开的退路。
- 同一次运行去重（`:1034`／`:1037`）→ 包内可核的实测负例：同一句 `level.unreadable` 打印 3 次（stdout 2＋stderr 1，`05-readiness.txt` 第 13 条）；不引未归档的聊天原话。
- 材料段只留合计行 → `run-checks.mjs:263-274` 已有的 `缺件结论` 汇总逻辑；合计行只给条数，逐条行另带 phase/path/reason；默认丢掉后三项是接受的代价，`--verbose` 取回。

指不到上述任一句的设计不写。本卡没有“为工具好跑而加”的字段、gate 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删输出折叠 → N6 的「新开任务不再重复出现同一批提示」不成立，27 行照旧，受损。
- 删 `--verbose` → 只读报告在默认视图中消失且无法展开，等于用户说的「关掉提示」，违背包 `:829`，受损。
- 删运行内去重 → 实测负例里同一句错误仍打印 3 次（stdout 2＋stderr 1），受损。
- 删材料段合计行（只删逐条行）→ 没有合计行时只读结论完全不可见；删合计行则逐条行失去汇总，受损。
- 删合同测试 → 折叠规则没有反例保护，下次有人把摘要写成「吞掉失败」不会被发现，受损。
- 保留 `check-stage-steps` 不动 → 不影响任何需求；它不在本批的 emit 点里（见 §三），属边界不属设计。

### 三、派发前先做内部调研

- **已有什么**（给 `路径:行位`）：
  - 聚合器原样转发子检查器输出：`tools/cli/run-checks.mjs:109-125`（`spawnSync` 后 `process.stdout.write`）。
  - 退出码归并：`run-checks.mjs:180-236`（`failures` 只在非 0 时收集；`check-decision-log-chain` 永远只警告）。
  - 材料段只读结论与折叠先例：`run-checks.mjs:263-274`（`logMaterialGapConclusions` 只打合计）、
    `:735`（`diagnostic only` 标注）、`:1062-1070`（`new-feature` 行）。
  - 重复打印：`run-checks.mjs:1034`、`:1037`。
  - 参数解析与用法：`run-checks.mjs:51-63`、`:66-84`。
  - 失败注入缝：`run-checks.mjs:87-92`（`RUN_CHECKS_FORCE_FAIL_CHECKER`）。
  - 既有一次性处置形状：`run-checks.mjs:1179-1201`（`deferred` 必须写责任卡/触发条件/受影响结果）；
    `skills/spec-prd/templates/prd-template.md:27`；`decision-log-template-v2.md:329`。
  - 候选排除证据：`check-stage-steps.mjs:2498`（五类 gap 进 step gate）、`:2550`（按 `required` 才判）、
    `:4733`（「下一步卡…仅同次回复提示」）；`stage-runtime.mjs:1546-1582`（开工核对抛错）；
    `new-feature-material.mjs:195-202`、`:349`、`:458`；`stage-content-contracts.mjs:2075`。
- **缺什么**（对 N6 的差距）：缺一个“这条输出该不该在默认视图重复”的判定；
  缺 `--verbose`；缺运行内逐字去重；缺把 27 行折叠后仍能展开的测试。
- **为什么不能复用**：现有的 `report-only`／`diagnostic only` 是**子检查器自己的标注**，聚合器只把它当
  “不影响退出码”，没有接到输出去；`deferred` 三字段只在材料校验里用，没接到输出判定。两件都差一层接线，
  不是缺能力。够用的部分（退出码、注入缝、合计行）直接引用，不重写。
- **宪法对照**：F5 不加 gate；F8 输出面可删可回退；F10 不新增自动检查；F11 不新增控制面。见 `03-converge.md` §七、§八。

### 四、明令禁止的形态

- 删除或改名任何子检查器、把 `check-skill-consistency` 的 `report-only` 改成不跑。
- 把退出非 0 的输出也折叠成一行（等于吞失败）。
- 把 `--verbose` 设成默认，或让默认输出只写「PASS／OK」不带检查器名与行数。
- 新增“已读提示”账本、`facts.jsonl` 新字段、`task.json` 新键、第二套进度记录。
- 在 `check-stage-steps.mjs`、`stage-runtime.mjs`、`new-feature-material.mjs`、
  `stage-content-contracts.mjs` 里加同一折叠逻辑（第二份判据）。
- 改任何检查器的退出码或判据；改 `spec.md`／`phases/index.md`／`decision-log.md`。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `run-checks.mjs` 的 `runChecker` 折叠 | N6（`display:524`；包 `:829`） | 删掉则 27 行照旧，N6 受损 | 保留 |
| `--verbose` 与用法行 | 包 `:829`（降级要可回读） | 删掉则细节不可展开，等于关提示 | 保留 |
| errors 循环去重（仅 stdout 数组内） | 实测负例：同一句 `level.unreadable` 3 次（`05-readiness.txt` 第 13 条） | 删掉则同一错误仍重复 | 保留 |
| 材料段只留合计行 | `run-checks.mjs:263-274` 既有汇总 | 删掉则只读结论不可见 | 保留 |
| `tests/contract/run-checks-output.test.mjs` | AC-P39-002/003/004 | 删掉则折叠规则与 CLI 行为无正反例 | 保留 |

反向：N6 一条逐条对回上表，无「漏源」；N6 没有不承接的部分（它只一条需求）。

## 数据层缺口登记（本包不修，只登记）

来源：`raw-requirements/2026-12-12-002-user-second-round.md:10-13`；`consolidated-42.md:134`；需求 R32 五项
（`…-breakdown.md` 的 R-32 节）。本包只修输出机制；下列五项仍会以阻断或数据提示出现，各自由 P12 关闭。

| # | 缺口 | 现状 | owner | 可打开产物 | 关闭判据 |
| --- | --- | --- | --- | --- | --- |
| 1 | 旧改题机检（影响清单存在性＋题面 sha＋第 3→4 步消费） | `legacy-choice-gate.test.mjs` 自述只判文本；`grep legacy-impact` 0 | P12 执行者 | `tests/contract/legacy-choice-gate.test.mjs` 新增断言与运行回执 | 正例过、删清单/改 sha 的负例红 |
| 2 | T003 五条路径各落一条断言或人读协议 | 核心路径只有一条有测试 | P12 执行者 | 五条路径各自的测试或人读协议原件 | 五条各能指出一条可跑断言或签署的人读协议 |
| 3 | AC-DOC-003 按当前字节重出判词 | 判词与当前字节脱节 | P12 执行者 | 新判词原件含当前 `sha256` | 判词指向的字节与当前文件一致 |
| 4 | vitest 白名单 | 缺项 | P12 执行者 | `vitest.config.mjs` 的白名单行 | 目标文件被收集且不误排 |
| 5 | T002 状态更正或重跑 | 状态与实物不一致 | P12 执行者 | 更正后的状态行或一次重跑回执 | 状态行能追到真实产物 |

关闭判据由 P12 的验收判，不由本卡自述；`03-converge.md` §六只留指针，不复制这张表（同一事实一个正本）。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句话可判真假——「在 HEAD `55dc65c1` 的字节上，最小夹具跑
  `run-checks --material-root … --stage=make-decision` 两次：默认输出里 `report-only` 逐条行为 `0`、
  摘要行为 `1`、退出码仍 `0`；同一命令加 `--verbose` 恢复改动前的 `27` 行逐条输出；
  `RUN_CHECKS_FORCE_FAIL_CHECKER=check-anti-host` 时退出 `1` 且失败行全文仍在；
  同一夹具上畸形决策日志的退出码与错误文本与改动前逐字相同（只去重、不折叠阻断）」。
  对应原问题/FR：N6；包 `:829`。
- **非目标**：不修数据层（前置 P1 五件事归 P12）；不改门判据；不改检查器；不删任何检查；
  不新增账本/字段/gate；不动 `check-stage-steps.mjs` 与三个 runtime 判定文件。
- **改动前**：默认输出 27 行 `report-only`＋5 行 `check-decision-log-chain`＋2 行材料段，
  两次运行 `diff` 为空；无 `--verbose`；`parseArguments` 只认带值参数；同一句 `level.unreadable` 打印 3 次（stdout 2＋stderr 1）。
- **改动后**（只对 `--material-root` 模式；无参聚合输出逐字不变）：每个子检查器仍有一行
  `[run-checks] running <name> ...`，它下面原本的输出正文折成**一行**摘要——
  原文含 `WARNING`／`warn`／`report-only`／`缺件` 的写
  `[run-checks] <name>: WARN (N 行只读；--verbose 展开)`，其余写
  `[run-checks] <name>: OK (N 行；--verbose 展开)`；
  材料段只留 `缺件结论合计=N 条（…）` 一行；`check-decision-log-chain` 的警告走 `WARN`，不用 `PASS` 盖掉；
  **材料段 errors 数组内**逐字相同的行只出现一次（跨流不合并）；`--verbose` 与 T001 保存的基线逐字 diff 为空；
  退出非 0 的子检查器仍全文、`FAILED` 汇总与退出码不变。
- **与相邻 Phase 的边界**：本卡不与 P23 共享写（不新增模块、不改 `move-map.json`）；不与 P4/P9/P10/P18/P32 争
  `check-stage-steps.mjs`（本卡不碰）；P12 拿本卡的「数据层缺口登记」继续修数据；P20 不碰本卡写集。
- **主要风险**：最可能返工的是「把只读报告折叠成一行 OK／WARN，顺手把一次真实失败也折没了」——那时用户
  看到的是更干净的绿，问题更大。
  **替代走法一**：只加 `--quiet` 让调用方自己选；代价是默认照旧 27 行，用户仍每次看到，N6 不成立。
  **替代走法二**：补齐 `skills/catalog.yaml` 的 source-registry 登记与模板句长，让 27 行自然归零；
  代价是逐条数据修复不阻止同类问题再出现（下次新增 skill 又长回来），且要改的是登记数据不是输出机制。
  **替代走法三**：在 `check-skill-consistency` 内部把 14 条 source-registry 报告合并成一条；代价是
  治了一个检查器，其余子检查器（material-authoring、catalog、decision-log-chain）照旧，且改的是检查器判据面。
  选中聚合层一处：所有子检查器共用同一出口，一处规则覆盖全部，且能按退出码严格区分“只读”与“阻断”。
  **接受的代价**：默认视图看不到只读细节与逐条 `缺件结论` 的 phase/path/reason（要 `--verbose` 取回）。
  **不并入 P12 的理由**：P12 修数据（前置五件事），本卡修输出机制；两者判据与回退单元不同，
  并成一个 Phase 会让“数据修完没有”和“输出还弹不弹”互相掩护，任一没做完都判不了另一个；代价是多一次交卡。
- **下一步**：T001 定位与基线 → T002 折叠实现 → T003 独立验证与回放；
  完成后交主会话并入 spec 与索引，并把数据层缺口登记交 P12。
- **动手前必读**：本卡「首读／首改／判错」三行；`05-readiness.txt` 的两轮读数；
  `03-converge.md` §二（观察）、§三（根因）、§四（取舍）。
- **未决事实**：
  1. 用户原话那批提示的聊天原文不在材料里——owner＝lead；恢复条件＝补
     `quality/evidence/raw-requirements/`；补齐前 T001 对“同一批”的对应结论记 `unverified`，不冒充。
  2. 数据层剩余项（前置 P1 五件事）——owner＝P12 执行者；逐项清单与关闭判据见本节后的
     「数据层缺口登记」；恢复条件＝R32 五项各有可打开产物。
  3. `check-stage-steps.mjs` 是否也在每次开工跑全量报告——owner＝T001；它若被证明是同一批的 emitter，
     **不在本卡改**（写入集不含该文件）：T002 停手，写“未定位在本卡写集内＋下一步查法”，由 lead 另开任务；
     否则写排除理由。
  4. 摘要行是否要带各检查器的 `--verbose` 子命令而不是全局开关——owner＝lead；默认取全局 `--verbose`，
     最晚时点＝T002 开工前；改它不影响三条主验收，只影响指路文案。
  5. 材料段的逐条 `缺件结论` 是否有人依赖——owner＝P5/C6 作者；本卡按“合计行已含 kind＋条数”折叠，
     若有人依赖逐条文本，用 `--verbose` 取回；最晚时点＝T002 开工前。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P19/05-readiness.txt`，
基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树
`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。
夹具＝临时目录，仅含 `decision-log.md`，记为 `$FIXTURE`；创建命令（逐字可抄，真跑过）：

```bash
FIXTURE=$(mktemp -d /tmp/p39-fixture-XXXX)
printf '# 决策日志\n\n## 级别与路线\n\n- 用户选择：普通\n' > "$FIXTURE/decision-log.md"
```

畸形夹具：`printf '# 决策日志\n\n- 用户选择：普通\n' > "$M/decision-log.md"`（4 行，`lines=1-4`）。
所有命令在**仓库根**执行（脚本路径 `tools/cli/run-checks.mjs`）；`out`／`err` 写进夹具目录，
不在仓库根留下未跟踪文件。基线绑定当前仓库的 `decision-log.md`（`87a0fc29…`，第 22 条）：
该文件一变，`check-decision-log-chain` 的行数与内容会变，重跑前先核这一条。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-022-readiness-p39-1.output` | 机器 | P39 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-023-readiness-p39-2.output` | 机器 | P39 执行者 |
| `wc -lc tools/cli/run-checks.mjs tools/cli/check-stage-steps.mjs tools/cli/stage-runtime.mjs runtime/stage/new-feature-material.mjs runtime/stage/stage-content-contracts.mjs docs/architecture/move-map.json` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `shasum -a 256` 同六个文件 | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'process.stdout.write(result.stdout)' tools/cli/run-checks.mjs` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'for (const error of errors) console.log' tools/cli/run-checks.mjs` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'RUN_CHECKS_FORCE_FAIL_CHECKER' tools/cli/run-checks.mjs` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c -- '--verbose' tools/cli/run-checks.mjs` | 1 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| 在 `$FIXTURE` 内两次跑 `node <工作树>/tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision > runN.out` 后 `diff run1.out run2.out` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'report-only' run1.out` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'check-skill-consistency' run1.out` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `grep -c 'run-checks\]\[material\]' run1.out` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| 畸形夹具（有 `- 用户选择：普通`、无 `## 级别与路线` 节）跑同一命令，数 `level.unreadable` 与退出码 | 1 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `RUN_CHECKS_FORCE_FAIL_CHECKER=check-anti-host node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision` | 1 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `RUN_CHECKS_FORCE_FAIL_CHECKER=check-skill-consistency node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision` | 1 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `test -f tests/contract/run-checks-output.test.mjs` | 1 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `node tools/cli/run-checks.mjs --help` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `npx --no-install markdownlint-cli2 "specs/clean-architecture-planning-verify-20261212/phases/P39-repeated-prompts.md"` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `git status --short` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `test -f skills/catalog.yaml` | 0 | `quality/tests/2026-12-13-025-readiness-p39.json` | 人判 | P39 执行者 |
| `shasum -a 256 specs/clean-architecture-planning-verify-20261212/decision-log.md` | 0 | `quality/tests/2026-12-13-024-readiness-p39-21.output` | 机器 | P39 执行者 |

负例读数（只作背景，不进表）：`ls tests/contract/run-checks-output.test.mjs` → `No such file or directory`，
退出 1；它是“改动前还没有折叠测试”的原件，不是开工条件。

## 这一 Phase 给谁用，什么时候用？

一句主句：**每个开新任务的人不必再逐条读同一批只读报告——开工门默认只报“哪些检查通过、收拢了几行、
要细节加 `--verbose`”，会挡路的失败仍然逐条在场。**

- 只在“新任务第一次跑开工门（`--material-root`＋`--stage=make-decision`）或收口前跑聚合自检”时用；
  子检查器自己的报告仍可直接运行查看。
- 不用于判定某个检查器该不该存在（那是各检查器 owner 的事）；不用于替代 `--json` 或审查原件；
  不用于把阻断失败藏起来。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `docs/adr/` 中与输出/门相关的条目（先读索引再按需打开） | 确认不新增 gate、不改判据 | T001 前 |
| `specs/clean-architecture-planning-verify-20261212/spec.md` | 已并入 N6 的 `FR-P39-001…004` 与 `AC-P39-001…004`（Appendix A（续））；「20 包编号对照」给编号权威 | T001 前 |
| `tools/cli/run-checks.mjs` 全文 1,377 行 | `runChecker`、材料段、errors 循环、参数解析、用法 | T001、T002 前 |
| `tools/cli/check-stage-steps.mjs:2498-2560`、`:4733` | 证明它是逐步门、不在本批 emit 点（排除证据） | T001 前 |
| `tools/cli/stage-runtime.mjs:1546-1582` | 开工核对的抛错面；确认本卡不改它 | T001 前 |
| `runtime/stage/new-feature-material.mjs:195-202`、`:349`、`:458` | 四样提示的产生条件；确认本任务 `not applicable` 的读数 | T001 前 |
| `runtime/stage/stage-content-contracts.mjs:2075` | `require_new_feature` 的唯一接入点 | T001 前 |
| `quality/evidence/converge/P19/03-converge.md` §二／§三／§四 | 观察、根因、取舍与排除理由 | T001、T002 前 |
| `skills/spec-plan/templates/phase-template.md` 的「方案可实现四问」 | 每张任务卡的四问自核 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/run-checks-output.test.mjs`——纯函数正反例＋CLI 集成（真跑 `run-checks`、
  只读夹具与注入失败）。唯一 writer＝T002 执行者。
- **修改**：`tools/cli/run-checks.mjs`——新增 `export function foldCheckerReport({name, code, stdout, stderr, verbose})`
  （纯函数、零 import）、`--verbose` 解析与用法、`runChecker` 折叠（仅 `--material-root` 模式）、
  stdout errors 去重、逐条 `缺件结论` 收进 `--verbose`。唯一 writer＝T002 执行者；
  consumer＝所有跑开工门的代理与主会话。
- **禁止改动**：`docs/architecture/move-map.json`（本卡不再新增模块）、`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、
  `runtime/stage/new-feature-material.mjs`、`runtime/stage/stage-content-contracts.mjs`、
  `runtime/interface/**`、`skills/**`、`workflows/**`、`tests/**` 里既有文件、`spec.md`、
  `phases/index.md`、`decision-log.md`、其它 `specs/` 域正文、G1 证据区。
  理由：本卡只改输出聚合层；上述任一处改动都会造第二份判据、改门判据或越过写集。
- **读集**：`03-converge.md`、`05-readiness.txt`、`tools/cli/run-checks.mjs`、
  `tools/cli/check-stage-steps.mjs:2498-2560`、`stage-runtime.mjs:1546-1582`、
  `new-feature-material.mjs` 的三个锚点、`stage-content-contracts.mjs:2075`。
- **定序写主**：`run-checks.mjs` 与 `tests/contract/run-checks-output.test.mjs` 由同一执行者串行写；
  先纯函数、后接线、再测试，不并行改同一文件。无跨 Phase 共享写。
- **接口符号清单**：共享符号只有两个——`foldCheckerReport`、`--verbose`。
  逐字形状见 T002；两处调用（`runChecker`、材料段）不得各写一份规则。
- **合并责任**：产出方交回时附 `git status --short` 与两个文件的 `shasum -a 256`；冲突回原 writer。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：指认 emit 点并留两轮基线

为什么做：包 `:828` 明写“候选不等于 emit 点，必须用一次真实新任务观察定位；未定位前不许改文案”。
不做的后果：把 27 行只读报告当成用户那批，改错地方，真正的重复源仍在。
谁在什么时候用：`p39-locator`｜T002 之前｜用户原话、候选文件、两次运行输出｜
看到一张“候选→排除理由→确认的 emit 点”的表｜不改任何代码。
交付什么：`quality/evidence/converge/P19/emit-map.md` 与 `before-after.txt`：

- 候选逐个一行（六个锚点）：`文件:行`、函数、调用链、本次是否实际产生输出、保留/排除理由；
  候选＝`stage-runtime.mjs:715-735`（`require_new_feature`／`newFeatureContextFor`）、`:1546-1582`、
  `check-stage-steps.mjs:2498-2560`、`:4733`、
  `new-feature-material.mjs:195-202`、`stage-content-contracts.mjs:2075`、`run-checks.mjs:86-125`。
- 用户原话（`raw-requirements/2026-12-12-002-user-second-round.md:6`）与两次运行输出的并置核对：
  哪几行能对上、哪几行对不上（对不上写 `unverified`＋原因，不猜）。
- 两轮同参数运行的完整 stdout/stderr 与 `diff` 退出码；夹具创建命令逐字。
- **真实材料根的改动前基线**：在 `specs/clean-architecture-planning-verify-20261212`（本任务材料根）
  跑默认与（用当前 `run-checks` 可得的最全输出）各一次，保存完整 stdout/stderr、退出码与文件 sha；
  这是 T003 真实回放的前态，不能只用最小夹具代替。
- 结论一行：本批的 emit 点是 `run-checks.mjs` 的 `runChecker` 转发层（若证据如此），
  或“未定位＋下一步查法＋owner＝lead”。
失败信号：把候选直接写成结论；只跑一次就说“每任务都弹”；把 `check-stage-steps` 的阻断门
当成只读报告；对不上用户原话却写“已确认”。
不做什么：不改代码、不改文案、不跑 T002 的实现。
前置：无（本卡首个任务）；基线 `05-readiness.txt`。
怎么做：先按「开工就绪表」重建夹具并跑两次；再**新开一个材料根**（空任务材料根或临时 `specs/<task>`，
只放最小 `decision-log.md`）跑一次 `check-stage-steps --stage=make-decision` 与一次
`stage-runtime status`，记录开工时到底哪些提示被打印、由 stdout 还是抛错；然后逐个打开候选文件，
把“谁调用它、在什么时点调用、输出到 stdout 还是抛错”写成调用链；最后把用户原话与输出逐行并置。
**限制**：本卡无法在仓库外启动一个已认证的新任务；用新材料根观察，并在 emit-map 里写明这一替代边界。
怎么验收：验收 1。
证据：`quality/evidence/converge/P19/emit-map.md`、`…/before-after.txt`。
下游（含何时停）：T002 只按 emit-map 的结论改；若结论是“未定位”，T002 不开工，停在本卡写恢复条件。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-N6（`display:524`；包 `:828-829`）；草案 FR-N6-01；AC-P39-001；spec FR：FR-P39-001；本卡验收 1
- **输入**: 用户原话；`package-context-pack.md:822-859`；候选文件的当前字节；`05-readiness.txt`；真实材料根
- **文件 / 符号**: 不改产品文件；只写 `quality/evidence/converge/P19/emit-map.md` 与 `before-after.txt`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 建最小夹具 → 两次同参数运行并 `diff` → 真实材料根留前态 → 逐个候选写调用链与“本次是否产生输出” → 与用户原话并置 → 写结论
- **使用场景**: `p39-locator`｜T002 之前｜原话＋候选＋两次输出（`quality/evidence/converge/P19/emit-map.md`）｜看到 emit-map｜不改代码
- **输出 / 失败**: 输出 emit-map 与 before-after；失败是把候选当结论、只跑一次、把阻断门当只读报告
- **边界 / 禁止改动**: 不改任何产品文件、不写 spec/索引/decision-log、不删旧证据
- **依赖**: 无
- **测试层级 / 技能**: G-2 窄替代（可复现命令＋两轮 diff）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝最小合法决策日志；反向＝畸形决策日志（有 `- 用户选择：普通`、无 `## 级别与路线` 节）产生重复错误负例；清理＝临时目录可删
- **RED/GREEN 门禁命令**: `bash -c "test -f quality/evidence/converge/P19/emit-map.md"`（RED 1 → GREEN 0）；`diff run1.out run2.out`（必须 0 且无输出）
- **预期退出码**: RED 1（emit-map 不存在）；GREEN 0（存在，且 `diff` 0／空）
- **RED 目标失败**: 失败断言：ORACLE-P39-MAP — 开工时 `test -f …/emit-map.md` 必须退出 1；若已存在说明别人先做过，停手重核
- **GREEN 判定器**: ORACLE-P39-MAP — emit-map 候选各一行、用户原话并置行在场、两轮 `diff` 退出 0 且为空；断言位置=`phases/P39-repeated-prompts.md`（人读协议）＋`p39-ac1-judge`
- **证据**: `quality/evidence/converge/P19/emit-map.md`、`…/before-after.txt`、`…/05-readiness.txt`
- **覆盖上限**: 只证明“本夹具上这 27 行逐字重复”、真实材料根的前态与候选的调用链；不证明用户原话指的就是这 27 行（记 `unverified`）
- **停止 / 恢复**: 结论为“未定位”即停 T002，写下一步查法与 owner；不猜第三个函数
- **完成**: 前置＝开工就绪表读数在场；完成条件＝候选表齐、并置核对行齐、两轮 diff 0/空、结论一行、`unverified` 项有原因

### 任务 2：在聚合层折叠只读报告，保留阻断

为什么做：27 行逐字相同的只读报告与 1 行真实失败在默认输出里同权；用户每次新任务都重看一遍。
不做的后果：N6 原话“别再出现这种类似的问题”不成立。
谁在什么时候用：`p39-implementer`｜T001 给出 emit 点之后｜`tools/cli/run-checks.mjs`｜
看到默认一行摘要、`--verbose` 全文、阻断全文｜不删检查、不改退出码。
交付什么：

1. `tools/cli/run-checks.mjs` 新增一个 **export 纯函数**（不新建文件，避免 `final-chain-runner` 的
   import 闭包缺件；`run-checks.mjs` 已有 `isMain` 守卫，测试可直接 import）：
   - `export function foldCheckerReport({name, code, stdout, stderr, verbose} = {})`
   - `verbose === true` 或 `code !== 0` → 返回原文（`stdout`／`stderr` 原样）。
   - `code === 0` 且原文为空 → `[run-checks] <name>: OK`（一行）。
   - `code === 0` 且原文非空 → **不写 `PASS`**：严重度取显式表（不靠猜文本）——
     `WARN_CHECKERS = new Set(["check-decision-log-chain", "check-skill-consistency"])`；
     名字在表里，或原文含 `WARNING`／`warn`／`report-only`／`缺件` 时写
     `[run-checks] <name>: WARN (N 行只读；--verbose 展开)`；否则写
     `[run-checks] <name>: OK (N 行；--verbose 展开)`。`N`＝原文非空行数；`name` 为空用 `"checker"`。
     摘要只替换逐条正文，不改退出码。**摘要格式与 `WARN_CHECKERS` 只在本条定义一次**，其余段落引用本条。
2. 接线（**只对 `--material-root` 模式生效**，无参聚合输出保持逐字不变，`final-chain-runner` 与
   `n10-source-registry` 两处既有断言因此不受影响）：
   - `parseArguments` 接受布尔 `--verbose`（不带值），与 `--material-root`／`--stage` 互不冲突；
     `USAGE` 增一行。
   - `runChecker` 在 `options.materialRoot` 存在时收集 `result.stdout`／`result.stderr` 交给
     `foldCheckerReport`；无 `--material-root` 时走原路径，逐字不变。
   - 材料段 make-decision 分支的两个 `for (const error of errors)` 只保留一次，同一数组内按行去重
     （`:1034`／`:1037`）；stderr 的 `:1020` 与通用分支的单次 `:1149` 保留（跨流不合并）。
     这一去重只作用于 make-decision 分支，通用分支输出不变。
   - 逐条 `缺件结论` 的四个打印点（`:336`／`:689`／`:734`／`:747`）收进 `--verbose`；
     合计行（`:273`）保留。**合计行不含 phase/path/reason**，默认视图会丢这三项，这是接受的代价；
     `--verbose` 逐条取回。
   - `check-decision-log-chain` 退出 0 时按第 1 条写 `WARN`（不写 `PASS`）；退出非 0 时全文。
3. `tests/contract/run-checks-output.test.mjs`：纯函数正反例（含 `WARN_CHECKERS` 显式表：
   `check-decision-log-chain` 即使原文无关键字也写 `WARN`）＋CLI 集成（T002 写，T003 独立复跑）。
失败信号：退出非 0 被折叠；带 `WARNING`／`report-only` 的退出 0 写成 `PASS`；摘要不带检查器名或行数；
`--verbose` 与基线不等；删掉某个检查器；材料段逐条行在默认输出仍出现；同一条错误仍打印两次；
无 `--material-root` 时输出被改动。
不做什么：不改任何检查器；不改 `check-stage-steps.mjs`；不加“已读”状态；不改 `--json` 面；
不新建模块、不改 `move-map.json`。
前置：T001 的 emit-map 必须同时给出两件：①本批 27 行的 emit 点＝`run-checks` 转发层；
②用户原话与这 27 行的对应结论（可回读＝confirmed，或 `unverified`＋原因）。

- ①不成立（emit 点不在本卡写集）→ **T002 不开工**，本 Phase 以 `incomplete` 收口，写下一步查法与 owner。
- ①成立、②为 `unverified` → T002 可修已证实的机制重复，但 **Done 只能记 `incomplete`＋`needs_human`**，
  由 lead 签收“这不是用户那批”的残余；不得以 `pass` 收口，也不写成“N6 已解决”。
怎么做：先写 `foldCheckerReport` 与单测（RED：函数不存在）→ 只在 material 模式接 `runChecker` →
接材料段与 errors → 加 `--verbose` → 跑默认／verbose／注入三组与无参回归。
怎么验收：验收 2、3、4。
证据：`quality/evidence/converge/P19/acceptance/AC-P39-002/`、`…/AC-P39-003/`、`…/AC-P39-004/`。
下游（含何时停）：T003 独立复跑；若默认输出仍有 `report-only` 逐条行，停 T002 重核折叠条件，不删检查器；
若无参聚合输出有任何变化，停 T002 收回作用域。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-N6（包 `:829`）；spec 编号：FR-P39-001、FR-P39-002、FR-P39-003、FR-P39-004；AC-P39-002、AC-P39-003、AC-P39-004；本卡验收 2、3、4
- **输入**: T001 的 emit-map；`tools/cli/run-checks.mjs`（1,377 行／`979c8420…`）
- **文件 / 符号**: 只改 `tools/cli/run-checks.mjs`（新增 `export function foldCheckerReport`、`runChecker`、 `parseArguments`、`USAGE`、material errors、逐条 `缺件结论`）；新增 `tests/contract/run-checks-output.test.mjs`；符号：`runChecker`、`parseArguments`、`USAGE`
- **动作**: 写 `foldCheckerReport` 与单测 → 只在 material 模式接 `runChecker` → 逐条 `缺件结论` 收进 verbose →
  stdout errors 去重 → `--verbose` 解析与用法 → 跑默认/verbose/注入/无参回归
- **使用场景**: `p39-implementer`｜T001 之后｜run-checks（`tools/cli/run-checks.mjs`）｜看到一行 WARN/OK 摘要与可展开全文｜不删检查
- **输出 / 失败**: 输出折叠后的 CLI；失败是阻断被折叠、摘要缺名、verbose 不等、删检查
- **边界 / 禁止改动**: 三个 runtime 判定文件、`check-stage-steps.mjs`、`stage-runtime.mjs`、`skills/**`、`workflows/**`、
  既有 `tests/**` 文件、`spec.md`、索引、`decision-log.md` 一律不动
- **依赖**: T001
- **测试层级 / 技能**: 纯函数单测＋CLI 集成（spawn 真命令）＋注入负例；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝最小合法夹具；反向＝畸形决策日志（exit 1、重复错误）与
  `RUN_CHECKS_FORCE_FAIL_CHECKER` 注入；清理＝临时目录
- **RED/GREEN 门禁命令**: `node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision > "$FIXTURE/out" 2> "$FIXTURE/err" && test "$(grep -c 'report-only' "$FIXTURE/out")" -eq 0 && test "$(grep -c 'check-skill-consistency:' "$FIXTURE/out")" -eq 1 && test "$(grep -c 'check-skill-consistency: WARN' "$FIXTURE/out")" -eq 1`（用显式捕获，不用裸管道；用 `&&` 聚合；输出写进夹具目录，不在仓库根留未跟踪文件）；verbose 同命令加 `--verbose` 并与 T001 保存的基线 `diff`；注入 `RUN_CHECKS_FORCE_FAIL_CHECKER=check-anti-host node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision > "$FIXTURE/inj.out" 2> "$FIXTURE/inj.err"`（另测 `check-skill-consistency`；必须带 material 参数；必红反例：把折叠删掉即回到 `27`，摘要吞空则 `WARN` 计数 0，注入被折叠则 `inj.out` 无全文）
- **预期退出码**: 每个 `test` 表达式 `0` 才算 GREEN；`run-checks` 自身默认 RED `0`（27 行）→ GREEN `0`；
  注入 GREEN `1` 且失败全文在场（`rc` 单独断言，不被管道吞掉）
- **RED 目标失败**: 失败断言：ORACLE-P39-FOLD — 改动前默认输出 `report-only` 计数必须是 `27`；若已 `0` 说明别人先改过，停手重核
- **GREEN 判定器**: ORACLE-P39-FOLD — 默认计数 `0`、摘要计数 `1`、`run-checks` 退出 `0`；verbose 与 T001 基线逐字 `diff` 为空；
  注入退出 `1` 且 `FORCED FAILURE`／`FAILED:` 行在场；三个夹具的退出码与改动前相同；断言位置=`phases/P39-repeated-prompts.md`（人读协议）＋`p39-ac2-judge`／`p39-ac3-judge`
- **证据**: `quality/evidence/converge/P19/acceptance/AC-P39-002/`、`…/AC-P39-003/`、`…/AC-P39-004/`
- **覆盖上限**: 只证明聚合层默认输出折叠与可展开；不证明子检查器本身的质量，也不证明用户原话那批已全部覆盖
- **停止 / 恢复**: 任一阻断输出被折叠即停，回 T002 改条件；`--verbose` 与改动前不等即停，回 T002 对齐原文
- **完成**: 前置＝T001 完成且结论指向本层；完成条件＝默认 0/1、verbose 与基线逐字 diff 空、注入 exit 1 全文、
  三夹具退出码不变、无参聚合输出不变、一个测试文件在场

### 任务 3：独立验证与真任务回放

为什么做：折叠规则最危险的失败是“看起来更干净，实际吞了失败”；必须由没写实现的人用真实命令复跑，
并在一个真实新任务上留下改动前后对照。
谁在什么时候用：`p39-verifier`｜T002 之后｜三个夹具、注入缝、真实任务材料根｜
看到四条验收的原件与一份回放记录｜不改实现。
交付什么：

- 四条验收（验收 1–4）的原件：命令、退出码、输出摘录、`shasum -a 256`。
- 回放两处：①**改后新建一个材料根**（空目录＋最小 `decision-log.md`，模拟“新开任务”的开工门）跑默认与
  `--verbose`，记录提示是否重复；②`specs/clean-architecture-planning-verify-20261212`（本任务材料根）跑同样两组，
  改动前用 T001 保存的真实材料根前态、改动后逐字 `diff`。**限制**：本卡不在仓库外启动已认证的新任务，
  用“新建材料根”作替代；若用户原话那批未确认，Done 记 `incomplete`。
- 一条“没做也会绿”的反例判定：把摘要写成 `PASS` 但把一次注入失败也折成一行——判者必须能判失败。
失败信号：只跑单测不跑 CLI；用同一人复跑自己写的实现还签“独立”；回放只贴摘要不贴命令；
把已知红（索引非升序、缺卡）算成本 Phase 的失败。
不做什么：不改实现、不改测试来迁就结果、不重跑全仓 30 份技能。
前置：T002 完成。
怎么做：按验收 1–4 逐条跑；每条留命令原文、退出码、关键行；回放两批之间对两个文件算 sha；
对已知红逐条标 owner，不冒充通过。
怎么验收：验收 2、3、4 的独立复跑；验收 1 的独立回读。
证据：`quality/evidence/converge/P19/acceptance/AC-P39-00N/` 与 `…/replay.txt`。
下游（含何时停）：主会话并入索引；任一验收失败停 T002 修受影响面，只复验那一面。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-N6；spec 编号：FR-P39-001、FR-P39-002、FR-P39-003、FR-P39-004；AC-P39-001、AC-P39-002、AC-P39-003、AC-P39-004；本卡验收 1–4
- **输入**: T002 的实现与测试；T001 的 before-after；三个夹具
- **文件 / 符号**: 不改实现；写 `quality/evidence/converge/P19/acceptance/` 与 `replay.txt`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 逐条跑验收 1–4 → 留命令/退出码/关键行/sha → 真实材料根两次回放 → 记录已知红与 owner
- **使用场景**: `p39-verifier`｜T002 之后｜夹具＋注入＋真实材料根（`quality/evidence/converge/P19/acceptance/`）｜看到四条原件与回放｜不改实现
- **输出 / 失败**: 输出验收原件；失败是只跑单测、自己签独立、回放无命令、把已知红算本卡
- **边界 / 禁止改动**: 不改实现与测试；不改其它 Phase 的卡与索引；不删旧证据
- **依赖**: T002
- **测试层级 / 技能**: 独立复跑（非作者）＋注入负例＋真实材料回放；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝最小合法夹具；反向＝畸形日志与注入失败；真实＝本任务材料根（已知红逐条记）
- **RED/GREEN 门禁命令**: `node --test tests/contract/run-checks-output.test.mjs`；三条 CLI 验法同 T002
- **预期退出码**: RED 1（注入）；GREEN 0（单测 pass 全绿；默认；verbose）
- **RED 目标失败**: 失败断言：ORACLE-P39-VERBOSE — verbose 输出必须包含改动前的 `27` 行；若少于 27，判 `--verbose` 未恢复原文
- **GREEN 判定器**: ORACLE-P39-VERBOSE — verbose stdout／stderr 与 T001 基线逐字 `diff` 为空（计数 ≥27 只作二次）；默认 0；注入 exit 1 且全文；
  三夹具退出码不变；断言位置=`phases/P39-repeated-prompts.md`（人读协议）＋`p39-ac3-judge`
- **证据**: `quality/evidence/converge/P19/acceptance/AC-P39-001…004/`、`…/replay.txt`
- **覆盖上限**: 只证明本卡四条验收；不证明所有“每任务都弹”的提示都被覆盖（用户原话那批仍 `unverified`）
- **停止 / 恢复**: 任一验收失败即停对应面，回 T002；已知红（索引非升序、缺卡）只登记 owner，不算本卡失败
- **完成**: 前置＝T002 完成；完成条件＝四条验收各有本次命令与退出码、回放两批 sha 相等、已知红逐条有 owner、反例判定在场

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡改的是 CLI 输出，所以「真实产物」是改完的 `run-checks.mjs` 字节与在夹具上真跑出的输出，不是代码 diff 的阅读。

### 验收 1：AC-P39-001 emit 点被指认且两轮一致

- **怎么验**：`p39-ac1-judge`（未参与写卡的独立子代理）只读 `emit-map.md`、`before-after.txt` 与用户原话，
  答四问：① 本批的 emit 点是哪个文件哪一行、调用链是什么？② 六个锚点各自为什么保留或排除？
  ③ 两次运行的 `diff` 退出码与输出是什么？④ 哪几行与用户原话对不上、记了什么？
  并当场重跑一次 `diff run1.out run2.out`（夹具按 `before-after.txt` 的命令重建）。
- **测试数据从哪来**：`emit-map.md`、`before-after.txt`、`05-readiness.txt`；
  `raw-requirements/2026-12-12-002-user-second-round.md:6`。
- **怎样算通过**：四问全答；emit 点给到文件＋行＋调用链；六个锚点逐条有理由；`diff` 退出 0 且空；
  真实材料根前态（stdout/stderr、退出码、sha）在场；`unverified` 项有原因与 owner；结论不是“候选即 emit 点”。下游 `p39-ac1-judge` 接受动作＝在
  `emit-map.md` 末签一行「同意/不同意该 emit 点」与理由。
- **证据是哪一份**：`quality/evidence/converge/P19/acceptance/AC-P39-001/`（`readback.md` 与 `rerun.diff`）。
- **谁判**：未参与实现的独立子代理 `p39-ac1-judge`。
- **什么条件停手**：任一问答不出，停 T001 补那一行；把候选写成结论也停。
- 证明哪几条需求：N6；AC-P39-001。
- 真走一步：读者按 emit-map 的命令重建夹具，跑出同一个 27 行。
- 回放钉 sha：两批对 `run-checks.mjs` 算 `shasum -a 256`，相等；回放必须在 T002 改完前做（T001 的基线），
  T002 之后只复验受影响面。
- 下游角色：`p39-ac1-judge`｜与写卡者不同上下文｜接受动作＝在 `readback.md` 末签判词。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 2：AC-P39-002 默认输出不再逐条重弹

- **怎么验**：`p39-ac2-judge` 在 T002 完成后，自己重建最小夹具，跑
  `run-checks --material-root "$PWD" --stage=make-decision > "$FIXTURE/out" 2> "$FIXTURE/err"`，分别记：
  `echo $?`、`grep -c 'report-only' "$FIXTURE/out"`、`grep -c 'check-skill-consistency:' "$FIXTURE/out"`；
  再跑一次同命令到 `"$FIXTURE/out2"`／`"$FIXTURE/err2"`，两次 `diff` 都必须为空（折叠不引入随机）。
- **测试数据从哪来**：夹具（`decision-log.md` 两行级别区）；改后的 `run-checks.mjs`；`acceptance/AC-P39-002/*.txt`。
- **怎样算通过**：`run-checks` 退出码 `0`（单独断言，不看管道）；stdout 与 stderr 的 `report-only` 计数都 `0`；
  `check-skill-consistency:` 摘要行计数 `1`；两次 stdout／stderr `diff` 均空；摘要行含检查器名与行数。
  **材料段另判**（夹具本身无 `缺件结论`，不能拿它判）：在真实材料根上，默认输出逐条 `缺件结论` 行 `0`、
  合计行 `1`；`--verbose` 下逐条行恢复。
  下游 `p39-ac2-judge` 接受动作＝在 `recompute.txt` 末尾签三个读数。
- **证据是哪一份**：`quality/evidence/converge/P19/acceptance/AC-P39-002/`（两次输出与计数）。
- **谁判**：未参与实现的独立子代理 `p39-ac2-judge`。
- **什么条件停手**：任一读数不符停 T002；摘要行缺检查器名也算失败。
- 证明哪几条需求：N6；AC-P39-002。
- 真走一步：读者自己跑一次，看到一行 `WARN` 与零条 `report-only`。
- 回放钉 sha：两批对 `run-checks.mjs` 算 sha，相等。
- 下游角色：`p39-ac2-judge`｜不同上下文｜接受动作＝三个读数签进 `recompute.txt`。
- 判据时点：T002 完成之后、T003 之前或同批。

### 验收 3：AC-P39-003 `--verbose` 可回读、阻断不折叠

- **怎么验**：`p39-ac3-judge` 跑四组（只数重复句、不数字样：`grep -c 'level.unreadable lines=' out` 与 `grep -c 'level.unreadable lines=' err`；
  `level basis` 那句含 `level.unreadable` 但不含 `lines=`，不计）：
  ① 夹具默认 → 0 条 `report-only`；② 同夹具 `--verbose` → stdout／stderr 与 T001 保存的改动前基线
  **逐字 diff 为空**（计数 ≥27 只作二次检查）；③ 两个注入各跑一次，**都带 `--material-root "$FIXTURE" --stage=make-decision`**：
  `RUN_CHECKS_FORCE_FAIL_CHECKER=check-anti-host` 与 `…=check-skill-consistency` → 都退出 `1`，
  输出含 `FORCED FAILURE` 与对应 `FAILED:` 行，且**没有被折成一行**；④ 默认输出里
  `check-decision-log-chain` 的问题以 `WARN` 行可见（不是 `PASS`）。
- **测试数据从哪来**：夹具；改后的 CLI；`acceptance/AC-P39-003/`。
- **怎样算通过**：四组读数全对；verbose 与基线逐字相等（不是只看计数）；两个注入都全文且退出 1；
  `WARN` 行在场；
  畸形夹具（有级别行、无级别节）退出码仍 `1`；stdout 中 `level.unreadable lines=` 的同一句去重后只出现 1 次，stderr 仍 1 次（跨流不合并，共 2 次）。
  下游 `p39-ac3-judge` 接受动作＝在 `verbose.txt` 末签四组读数。
- **证据是哪一份**：`quality/evidence/converge/P19/acceptance/AC-P39-003/`。
- **谁判**：未参与实现的独立子代理 `p39-ac3-judge`。
- **什么条件停手**：verbose 少于 27 行（信息丢失）或注入失败被折叠，停 T002。
- 证明哪几条需求：N6；AC-P39-003。
- 真走一步：读者先用默认、再加 `--verbose`，两次对比能指出“细节在哪”。
- 回放钉 sha：两批对 `run-checks.mjs` 算 sha，相等。
- 下游角色：`p39-ac3-judge`｜不同上下文｜接受动作＝签四组读数与一条“失败未被折叠”的判断。
- 判据时点：T002 完成之后。

### 验收 4：AC-P39-004 不新增门、不越写集

- **怎么验**：`p39-ac4-judge` 只看事实，不看自评：
  ① 产品写集：先跑**全量** `git status --short`，把每一行与开工基线（就绪表第 20 条）比对：
  基线已有的 `M tools/cli/check-requirements-table.mjs` 与 `?? specs/clean-architecture-planning-verify-20261212/`
  保持不动；新增/修改只允许 `tools/cli/run-checks.mjs`、计划件 `planned:tests/contract/run-checks-output.test.mjs`（owner `p39-test-author`）、
  `quality/evidence/converge/P19/**` 与本 Phase 的 `facts.jsonl` `phase_progress` 一行；
  清单外任何一行即判越界；再跑 path-scoped `git status --short -- <两个产品路径>` 作二次确认；
  ② `foldCheckerReport` 纯判断：函数体（`grep -n 'export function foldCheckerReport'` 到下一个顶层 `}`）
  不含 `readFile`／`writeFile`／`process.env`／`spawn`／`import(`；单测在无夹具目录调用也返回确定值；
  ③ 输出测试文件落盘后 `node planned:tests/contract/run-checks-output.test.mjs` 全绿；
  ④ 三夹具退出码与基线逐字相同：正常 `0`、畸形 `1`、注入 `1`（三条在就绪表第 9／13／18 条）；
  ⑤ `task.json` 未被改；`facts.jsonl` 只允许追加本 Phase 的 `phase_progress` 一行，不删改既有行、不新增字段。
- **测试数据从哪来**：`git diff`、`git status`（按产品写集过滤）、测试文件、`05-readiness.txt` 的基线退出码与第 20 条排除项。
- **怎样算通过**：五项全对；没有新增 gate、字段、账本；没有改任何检查器。
  下游 `p39-ac4-judge` 接受动作＝在 `boundary.txt` 末签五项结论。
- **证据是哪一份**：`quality/evidence/converge/P19/acceptance/AC-P39-004/`。
- **谁判**：未参与实现的独立子代理 `p39-ac4-judge`。
- **什么条件停手**：出现写入集外文件或改了检查器，停 T002 回滚那处。
- 证明哪几条需求：N6；AC-P39-004。
- 真走一步：读者打开 `git diff`，能一眼看出只动了输出面。
- 回放钉 sha：两批对两个写入集文件算 sha，相等。
- 下游角色：`p39-ac4-judge`｜不同上下文｜接受动作＝签五项结论。
- 判据时点：T002 完成之后。

## 怎么验证？

- **机器面一：默认折叠**。夹具默认输出 `grep -c 'report-only'` → `0`；
  `grep -c 'check-skill-consistency: WARN'` → `1`；退出码 `0`；两次 `diff` 空。
  材料段另判：真实材料根默认逐条 `缺件结论` `0`、合计 `1`；`--verbose` 逐条恢复。
- **机器面二：可回读**。同夹具 `--verbose` 的 stdout／stderr 与 T001 基线逐字 `diff` → 空；
  `grep -c 'report-only'` → `≥27` 只作二次检查。
- **机器面三：阻断不折叠、警告不被盖**。两个 `RUN_CHECKS_FORCE_FAIL_CHECKER` 注入（均带
  `--material-root "$FIXTURE" --stage=make-decision`）→ 各退出 `1`，
  输出含 `FORCED FAILURE` 与对应 `FAILED:` 行；畸形夹具 → 退出 `1`；stdout 的
  `level.unreadable lines=` 同一句只出现 1 次、stderr 1 次（跨流不合并）；默认输出含
  `check-decision-log-chain` 的 `WARN` 行。
- **机器面四：边界**。`git status --short -- tools/cli/run-checks.mjs tests/contract/run-checks-output.test.mjs`
  之外没有产品改动（证据区、`phase_progress` 与第 20 条基线排除项在允许清单内）；`foldCheckerReport`
  函数体内无 IO／env／动态 import；一个测试 `node --test` → 全绿。
- **机器面五：格式**。`npx --no-install markdownlint-cli2` 本卡 → `0 error(s)`，且不在 ignore 名单。
- **人读面一：emit 可指认**。独立读者答验收 1 的四问（验收 1）。
- **人读面二：失败可判**。判者能指出“把注入失败折成一行”这个反例错在哪（验收 3）。
- **不用测试面**：不跑全仓 30 份技能；不重跑其它 Phase 的合同测试；不补 `check-stage-steps` 的测试（本卡不碰）。
- **风险与回退**：
  - 风险：默认折叠把真失败吞了。影响：更干净的绿掩盖失败。
    缓解：只有退出码 0 才折叠；退出非 0 全文；注入负例进验收 3。
  - 回退：删 `tests/contract/run-checks-output.test.mjs`、还原 `run-checks.mjs` 的
    `runChecker`／`parseArguments`／`USAGE`／逐条 `缺件结论`／errors 循环；
    两件都撤后复核 `shasum -a 256 tools/cli/run-checks.mjs` 回 `979c8420…`。
    最小可撤单元＝`runChecker` 一处；无不可逆步骤（不改代码行为判据、不改历史证据）。
  - 触发条件：`--verbose` 输出少于 27 行；注入失败被折叠；写入集外文件出现。
- **证明上限**：只证明聚合层默认输出折叠、可展开、阻断不变；不证明用户原话那批提示全部被覆盖
  （聊天原文缺失，记 `unverified`），不证明子检查器的质量，不证明数据层缺口已修。

## 下一消费者拿什么继续？

- **主会话**：拿本卡与 `03-converge.md` 并入索引与规格；动作＝把 AC-P39-001…004 与 FR-N6-01…05
  并入 `spec.md` Appendix A，并按索引写主的顺序追加 P39 行。
- **P12（前置 P1 五件事）执行者**：拿本卡「数据层缺口登记」节；动作＝按 R32 五项各自产出可打开产物；
  残余：用户原话原文缺失（owner＝lead）。
- **后续改输出面的作者**：拿 `run-checks.mjs` 的 `foldCheckerReport` 与 `runChecker` 的折叠条件；
  动作＝新增子检查器时只登记名字，不改折叠规则；残余：`check-stage-steps` 若以后被证明每次开工都跑，
  另开任务接同一函数，不复制。
- **未验证项**：用户原话那批的逐字对应、所有“每任务都弹”的提示是否都被覆盖、数据层五项是否已修；
  三项都不在本卡证据面内。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P39 同一提示不重复弹` 节的 `FR-P39-001…004` 与 Appendix A（续）的 `AC-P39-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `tools/cli/run-checks.mjs`、`tests/contract/run-checks-output.test.mjs`
  （只两个文件；纯函数作为 `run-checks.mjs` 的 `export`，不新增模块、不改 `move-map.json`）
- **依赖**: none
- **写序（不当前置）**: 阶段内 T001→T002→T003 串行；无跨 Phase 共享写（本卡只写 `tools/cli/run-checks.mjs` 与 `tests/contract/run-checks-output.test.mjs`）。
- **消费者**: 主会话（并入 spec 与索引）、P32（数据层）、后续改输出面的作者与审查者
- **gate_cmd**: `node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision > "$FIXTURE/out" 2> "$FIXTURE/err" && test "$(grep -c 'report-only' "$FIXTURE/out")" -eq 0 && test "$(grep -c 'check-skill-consistency: WARN' "$FIXTURE/out")" -eq 1 && { RUN_CHECKS_FORCE_FAIL_CHECKER=check-anti-host node tools/cli/run-checks.mjs --material-root "$FIXTURE" --stage=make-decision > "$FIXTURE/inj.out" 2> "$FIXTURE/inj.err"; test "$?" -eq 1; }`（在仓库根执行；必红反例：把 `runChecker` 的折叠删掉即回到 `27`，把摘要吞空则 `WARN` 计数 0，注入被折叠则 `inj.out` 无全文）
- **oracle**: ORACLE-P39-MAP（emit 点被指认且两轮一致；断言位置＝本卡人读协议＋`p39-ac1-judge`）、ORACLE-P39-FOLD（默认折叠且阻断不折）、
  ORACLE-P39-VERBOSE（`--verbose` 恢复原文）、ORACLE-P39-BOUNDARY（不越写集、不新增门）；
  四者都落在本卡的人读协议（判者 `p39-ac1-judge`／`p39-ac2-judge`／`p39-ac3-judge`／`p39-ac4-judge`），断言位置＝本卡人读协议＋`p39-ac1-judge`，底层可跑断言是三条 CLI 命令与一个合同测试
- **evidence_path**: `planned: quality/evidence/converge/P19/acceptance/index.json`（T002 建 4 行 planned，各判者验收后改 verdict）
- **STOP**: 默认 `report-only` 不为 `0`、verbose 与基线 diff 不为空、注入失败被折叠、
  无参聚合输出被改、写入集外文件出现——任一出现即停对应任务，原始失败不删，其余安全工作继续
- **覆盖 AC**: AC-P39-001（验收 1）、AC-P39-002（验收 2）、AC-P39-003（验收 3）、AC-P39-004（验收 4）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 22 条有真实读数；用户原话对应为 `unverified` 时，Done 只能记 `incomplete`＋`needs_human`；
  完成条件＝验收 1–4 各有本次运行产生的原件与独立判词、默认/verbose/注入/无参回归四组读数在场、
  三夹具退出码与基线相同、两个写入集文件 sha 两批相等、全量 `git status --short` 与基线比对只多出
  两个写入集文件（证据区与 `phase_progress` 在允许清单内）；
  未决五项如实登记，不写成已覆盖

## 白话复述（3–5 句）

1. 现在每开一个新任务，开工门都会把同一批“只读报告”原样再打一遍；这批报告不改退出码，但很吵。
2. 这次不改任何检查器的判据，只改聚合器怎么显示：退出 0 的只读报告收成一行，会挡路的失败照旧全文。
3. 想细看就加 `--verbose`，输出回到改之前的样子；同一条错误在 stdout 里只打一次（stderr 不变）。
4. 这不是把提示关掉：删检查、改退出码、吞失败都被写成必须判失败的坏例。
5. 用户原话那批提示若不在这次折叠的范围里，本卡只登记缺口和 owner，以 `incomplete` 收口，不假装 N6 已全解。

## 派发预算

- **各次派发做什么**：T001 由 `p39-locator` 做；T002 由 `p39-implementer` 写；
  T003 由 `p39-verifier` 独立复跑；验收 1–4 各派 `p39-ac1-judge`…`p39-ac4-judge`。
- **哪一段与谁并行**：T001 必须先完成（emit 点决定 T002 改哪里）；T002 内部按
  纯函数→CLI→测试串行；验收 2、3、4 可在 T002 完成后并行，验收 1 在 T001 后即可做。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 补充材料

- 推导、两轮观察读数与选项取舍：`quality/evidence/converge/P19/03-converge.md`。
- 意图门、接包、澄清与就绪读数：同目录 `01-intent-gate.md`、`02-intake.md`、`04-clarify.md`、`05-readiness.txt`。
- 本卡不复制上述正文；审查与验收原件归 `quality/evidence/converge/P19/`。

## 审查原件（卡末两行）

- 同源审查原件：`quality/evidence/converge/P19/review-same-source.md`（结论 `needs_revision`，逐条处置见下）
- 异源审查原件：`quality/reviews/2026-12-13-078-build-plan-document.json`（第一轮 20 条）与
  `quality/reviews/2026-12-13-087-build-plan-document.json`（第二轮 18 条）；
  逐条处置：`quality/evidence/converge/P19/review-disposition.md`

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P39-001**：pass（证据：`quality/evidence/build-code/P39/acceptance/index.json`）
- **AC-P39-002**：pass（证据：`quality/evidence/build-code/P39/acceptance/index.json`）
- **AC-P39-003**：pass（证据：`quality/evidence/build-code/P39/acceptance/index.json`）
- **AC-P39-004**：pass（证据：`quality/evidence/build-code/P39/acceptance/index.json`）
