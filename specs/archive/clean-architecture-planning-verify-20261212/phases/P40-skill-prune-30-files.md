# Phase P40 — 30 份技能逐份剪枝：每份都带可复核的四条读数

本文件写给本 Phase 的实施者（build-code）、独立审查与独立测试、以及收口人；读完要能按文件逐份动手、逐份判「改完是否比改前更好」，并说清哪几份明确不动、为什么。

> 编号说明：设计包名是 P20（`package-context-pack.md:863-915` 的 `## P20` 节，`…-breakdown.md:1487-1560` 的 §5.11），
> lead 2026-12-13 指定本卡编号为 **P40**。包与 Phase 不同名。
> 路线说明：本任务是 **planning** 路线下的技能改造包；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，文件末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`ORACLE-P20-FOUR-READINGS`（本卡「验收 2」的通过判据）；`PORTABLE_WORKFLOW_FILES`（`runtime/distribution/skill-bundle-release.mjs:20`，解释为什么 `workflows/build-prd` 不动结构）。
- 首改路径：先改 `skills/stage-close/SKILL.md`（T001 试点）的 **`:69` 一行**（「先跑三条现成命令」那一段；`:65`／`:67` 不动）与 **`:12` 那一条事故叙事**，其余字节不动。
- 判错动作：用 `npx --no-install vitest run tests/contract/stage-closeout-skill.test.mjs` 跑试点门，
  看到 `bundle.files` 变成非 `['SKILL.md','templates/AGENTS.md']` 就判**改坏了**（有人新建了 `references/`）；
  看到 `cannot find module` 是 runner 选错——该文件用 vitest，不用 `node --test`。


**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P20/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 20），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | 4 行；P20 的 4 条意图逐行给包锚点，验收面是 `FR-P40-001…003`／`AC-P40-001…006` |
| 设计必须逐条有源（唯一判据） | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 10 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集＋W 行＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T010 |
| 这一 Phase 怎么验收？ | written | 验收 1–6，排在任务卡之后 |
| 怎么验证？ | written | 四条读数与两层证明上限 |
| 下一消费者拿什么继续？ | written | 交收口、P20 包作者与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase，末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 设计正本与 10 份原件指针 |

## 为什么现在做，依据是什么？

- **结果**：一句话可判真假——「30 份技能逐份有一份可复核处置，按动作类型唯一计一次：**移 16 份、压 11 份、不动 3 份**（16＋11＋3＝30，名单见 `03-converge.md` §〇 第 1 条）；每份满足四条读数（前后 `wc`＋基线 sha、锚清单相等、该份测试 0 fail〔既有红走例外审批〕、读者复述），且全仓入站锚 0 破、`steps.json` 的 `method_anchor` 0 破；预计主文减 ≈100 KB（8.4%，区间 94–104 KB）；同时修好 25 处死锚与 1 处编号撞号」。
- **非目标**：不退役任何技能（计划表 D 的 4 份退役另案）；不改 `runtime/**`（所以 `workflows/build-prd` 不动结构）；不新增第二套剪枝方法或检查器；不跑 skill-prune 第 3 步的 A/B/C 三臂盲测（本 Phase 不声明「实际加载 token 下降」）；不写 spec、不改索引与决定日志。
- **与相邻 Phase 的区别**：P13（P33 卡）已交付 skill-prune 的回归绿与 18 条判词台账，本 Phase 只消费它、不改它；
  P4／P8／P16／P17 与本 Phase 有同文件写集冲突（`flows/planning/SKILL.md`、`make-decision/SKILL.md`、`spec-analyze/SKILL.md`），按包 §7 串行落盘；
  P11 的三条恒红、P14 的宿主检查点、P15–P19 的规范与诊断都不在本 Phase。
- **依据**（逐条一行）：
  - 包定义与逐份清单：`package-context-pack.md:863-915`、`…-breakdown.md:1487-1560`。
  - 全局分类：`tasks/skill-prune-20261213/quality/evidence/requirements/global-skill-plan.md`（表 A 23／B 4／C 3／D 4／E 41）。
  - 方法：`skills/skill-prune/SKILL.md` 75 行／sha256 `e5e16674…`；`references/{inventory,scorecard,core-retention}.md`。
  - 设计正本与原件：`quality/evidence/converge/P20/03-converge.md`（设计）、`01-intent-gate.md`、`02-intake.md`、`constraints.md`、`reference-start-build-task.md`、`notes/`（10 份逐份素材）。
  - 上游回归锚：`phases/P33-skill-prune-regression-green.md`（12 例合同、三件字节、18 条判词的分级）。

## 本 Phase 服务哪些需求与意图？

P20 不占 42 条需求分母（`package-context-pack.md:871`：无需求、无任务、无 AC），所以「需求编号」一列用包自己的行位，
不编 R 号；「不承接」的行也要列，写清归谁。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| P20-1 | 「把已交付的 skill-prune 方法用到全仓 30 份正文上：主文缩短、节名锚保留、每份测试 0 fail、交付质量不降；四条件逐份成立。」 | `package-context-pack.md:866` | 逐份改短，不是批量压字；每份都要能证明「锚没断、测试没红、读者读得懂」 | `p40-executor`｜本 Phase 开工后｜30 个真实路径与它们的直读测试｜看到每份一条回执（前后 `wc`／锚／红数／复述）｜不删判据 | T001–T010 |
| P20-2 | 「30 份各出前后 `wc -c` 与 `wc -l`、节名锚仍在、该份测试 0 fail；缺兜底的先补；独立读者按原使用场景复述通过；四条保留条件逐份成立。」 | `package-context-pack.md:868` | 验收＝四件读数（R1–R4），不是「文件变小了」；缺兜底的先补兜底再移文；**0 fail 是目标，既有红走例外审批** | `p40-judge`｜每份改完后｜该份改后正文与原件｜看到四条读数与一条失败形态｜不替执行者改字 | T001–T010 |
| P20-3 | 「以为『删字＝精简』（删掉判据不是水分）；以为『批量改字』能一次做完（锚点与测试兜底会一起坏）；以为『总字节降了＝每份都成立』。」 | `package-context-pack.md:870` | 三条错法各自有反例；本卡把它们写成禁令与失败信号 | `p40-judge`｜判一份是否合格时｜该份处置与回执｜看到 P-core 留正文、锚 0 破、逐份成立｜不拿总字节代替逐份 | 验收 2、3、4 |
| P20-4 | 「每份单独派一个子代理，按四步走；`make-decision` 父与 3 份 flow 的 `## 方法` 同名节同批；`spec-analyze` 先补测试；同文件只允许一个写主。」 | `package-context-pack.md:871`；`…-breakdown.md:1550-1556` | 同批与串行的理由要按实测重写：三份 flow 没有 `## 方法`，同批的是「三份 flow 的 `## 方法来源与失败`」 | `p40-executor`｜T002 开工前｜四份正文与 25 处死锚清单｜看到 runbook（先父后三份、每份 stop-and-report）｜不顺带改 `start-task` | T002 |

## 设计必须逐条有源（唯一判据）

本节是设计有源与删除测试的唯一判据，来自用户 2026-11-29 指令「发现的所有问题和设计的所有方案必须以原始需求和意图为核心」。
三份文件同文，任何一处改动必须三处同批改；其它材料与本判据不一致时以本节为准。

### 一、每条设计必须有源

本卡的每个任务、每条处置、每条读数都从 P20-1–P20-4 与设计正本 `03-converge.md` 派生，逐条指得回：

- 10 个任务 → P20-1 的「30 份逐份」与 `…-breakdown.md:1487-1560` 的 30 行清单。
- 四条保留条件 → P20-2 的四件读数。
- 禁令（不删判据、不批量、不同批误判）→ P20-3 的三条错法与 `reference-start-build-task.md` 四节的失败教训。
- T002 的 runbook 与「同批」改判 → P20-4 的意图 ＋ 实测（三份 flow 无 `## 方法`、25 处死锚）。

指不到上述任一行的设计不写。本卡没有「为工具好跑而加」的字段、gate 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删掉「四条读数」→ P20-2 的验收只剩一句「文件变小了」，R/意图全丢。
- 删掉「30 份逐份处置与冻结清单」→ 执行者会回到「按总字节一刀切」，正是 P20-3 点名的错法。
- 删掉「不动清单与解封条件」→ 4 份会被硬改（`build-prd` 打红发布闭包、`norm-sync` 用绿测试顶替检查），P20-1 的「交付质量不降」受损。
- 删掉「既有红登记」→ `acceptance-plan.test.mjs:513` 的 1 red 会被算成 P20 造成的，或反过来被当成「本来全绿」。
- 删掉「25 处死锚修复」→ 只交字节不交可读性，P20-1 的「流程不丢」看不出修了什么。

### 三、派发前先做内部调研

- **本来就有**：skill-prune 四步与 R/E/P/J（P13 已交付且绿）；30 份的真实字节与直读测试（本件复算）；
  10 份子代理逐份素材（`notes/`）；运输约束（`constraints.md` 的 C-1–C-6）。
- **缺什么**：`spec-analyze` 只有 1 条直读测试（F1 先补）；`workflows/build-code/references/` 目录不存在（C1 新建）；
  ≥11 个 `skill-bundle.json` 与 `workflows/build-code/skill-deps.yaml` 的 `files:` 需登记新文件（C-2、C-3）。
- **没接线**：`step-consumer-design.md` 有 25 处 `flows/*/SKILL.md#方法` 指向不存在的节（该死锚，无人看守）；
  `norm-sync` 的幂等只有原语层测试，没有一条跑本方法。
- **用错**：`build-plan` 的 31 行技能清单被当参考复制进 `planning`（`wh-review` 那行在规划路线不成立）；
  `build-prd` 的六类派发第 5、6 条占了步号 5、6；`task-breakdown` 的 `## 意图翻译判据` 名下 67% 是第 1–9 条方法。
- **为什么不能只跑一条命令**：只跑 `wc` 只能证明变短，证明不了流程没丢；只跑该份测试证明不了读者还能读懂；
  三件必须同批（字节、锚、测试）＋一条人读复述。

### 四、明令禁止的形态

- 不新增第二套剪枝方法、检查器、gate 或进度账本；本 Phase 只改正文、`references/` 与测试兜底。
- 不删判据：被测试逐字消费的文本不许移出正文（要移先补 `read()` 兜底，且同批）；P-core 不许移进 `references/` 只留指针。
- 不改节名或 `<a id>`（各块列了冻结清单）；不整节删 H2。
- 不改 `runtime/**`、`specs/**`（`answer-as-page` 组件表那处要设计域授权，未授权不做）、`lib/`、发布清单；
  `workflows/build-prd` 的结构不动（便携工作流闭包）。
- 不把 `norm-sync` 的原语层绿测试当幂等检查；不把「既有红」算进 P20 的红数，也不隐藏它。
- 不批量改字：一个任务内多份时也逐份 stop-and-report。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 30 份处置与冻结清单（`03-converge.md` §二） | P20-1、P20-4；`…-breakdown.md:1487-1560` | 删掉则执行者按总字节一刀切，P20-3 的错法复发 | 保留 |
| 四条保留条件（`03-converge.md` §三） | P20-2 | 删掉则验收无读数，P20-2 受损 | 保留 |
| 不动清单与解封条件（§六） | P20-1「交付质量不降」；`constraints.md` C-1–C-3 | 删掉则 4 份被硬改、发布闭包与 bundle 测试红 | 保留 |
| 既有红与基线登记（§七、C-5） | P20-2「测试 0 fail」的口径 | 删掉则红数归因不清 | 保留 |
| 死锚修复与撞号修正（§〇 第 3 条） | P20-1「流程不丢」 | 删掉则只交字节、可读性无改善 | 保留 |
| 收益对账（§七） | P20-1「主文缩短」＋`global-skill-plan.md:63` 的未测声明 | 删掉则 236–276 KB 的旧估算被当成目标 | 保留 |

反向：P20-1–P20-4 四条逐条对回上表，无「漏源」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：30 份技能逐份改完（或给出不动判词），每份一条回执；四条读数逐份成立；全仓入站锚 0 破、
  `steps.json` 的 `method_anchor` 0 破；主文减 ≈100–110 KB。对应原问题/FR：P20-1–P20-4；包 `:866-872`。
- **非目标**：不退役 4 份（表 D 另案）；不改 `runtime/**` 与发布清单；不跑 A/B/C 三臂盲测；不写 spec／索引／决定日志。
- **改动前**：30 份合计 1,211,810 B（1,183.4 KB）；无逐份回执；`step-consumer-design.md` 25 处死锚；
  `build-prd` 六类第 5、6 条撞号；`acceptance-plan.test.mjs` 有 1 条既有红；`norm-sync` 的幂等无方法级测试。
- **改动后**：14 份移节或整块搬迁（新 `references/` 逐个登记进 `skill-bundle.json` 或 `skill-deps.yaml` 的 `files:`）、
  9 份就地压、4 份零字节修正、3 份只删本文件内重复；每份一条回执落在任务证据根；25 处死锚全部改成有效锚或删除；
  `build-prd` 两处撞号改成「类 5／类 6」；既有红单独登记、红数不增。
- **与相邻 Phase 的边界**：P13 交回归锚，本卡只读；P4／P8／P16／P17 与本卡同文件，串行，谁先谁后按 `phases/index.md` 的依赖；
  收口 Phase 做末验，本卡不签终态。
- **主要风险**：最可能返工的是「移了判据却没人看守」——`spec-analyze` 只有 1 条直读测试、`wh-review` 与其它技能零逐字重复。
  **替代走法一**：只做零字节修与断行，不建 `references/`（收益降到 ≈20 KB，但零锚风险）。
  **替代走法二**：先补全部 28 个 `read()` 兜底再移（多一轮测试改动，换更小风险）；不选它是因为 build-code 的兜底必须与移文同批，分两批会出现中间态红。
  选中「同批移文＋兜底」，代价是 T003 要一次改 28 个测试文件的读取辅助函数，风险由「不新增红」这条读数兜住。
- **下一步**：T001 试点 → T002–T010 按依赖并行 → 独立审查／测试 → 收口带入「2 条不占分母的交付」与既有红登记。
- **动手前必读**：本卡「首读／首改／判错」三行；`03-converge.md` 第 2 节对应块；`constraints.md` C-1–C-6；`phases/P33-skill-prune-regression-green.md` 的开场检查句。
- **未决事实**：①`answer-as-page` 组件表移动需 `specs/design/README.md:9` 授权——owner＝设计域 owner；
  ②`spec-task` 四行验收的真检查需新 CLI——owner＝p9 规划链作者；
  ③`build-prd` 是否值得为「可移」改发布闭包——owner＝发布 owner；
  ④`p7-dispatch-routes.test.mjs:152`（要 normal 11 步）与另两份测试互斥——owner＝make-decision 方法维护者。
  四项都不阻塞本卡，但必须在对应任务卡与回执里具名。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P20/selfcheck/readiness.txt`，
基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-072-readiness-p40-1.output` | 机器 | P40 执行者 |
| `git status --porcelain -uall` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `wc -lc skills/stage-close/SKILL.md` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `test -f skills/stage-close/SKILL.md` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `test -f tests/contract/stage-closeout-skill.test.mjs` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-073-readiness-p40-6.output` | 机器 | P40 执行者 |
| `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P40-skill-prune-30-files.md` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `grep -c '<a id="step-' workflows/make-decision/SKILL.md` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| `grep -rl -F 'workflows/build-code/SKILL.md' tests/` | 0 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人判 | P40 执行者 |
| 人工核 30 份清单与本卡一致（23 剪枝＋4 删重复＋3 转检查；动作类型 16 移＋11 压＋3 不动） | 两组数各自合计 30，且与 `03-converge.md` §〇／§二逐条对得上 | `quality/tests/2026-12-13-074-readiness-p40.json` | 人 | P40 执行者 |

## 这一 Phase 给谁用，什么时候用？

一句主句：**build-code 的执行者不必再猜「这份该怎么剪」——他按 `03-converge.md` 第 2 节找到那一块，照冻结清单与保留条件动手，改完交四条读数；判者只按读数判。**

- 只在 P40 开工后使用；每份改完回头用一次；不在 P40 之外用它替代 skill-prune 的方法正文。
- 不用于为 4 份退役技能或 `runtime/**` 改动找依据。

## 开始前读什么？

本表 `quality/...` 均相对任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`；仓库路径写 `skills/...` 或 `workflows/...`。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `package-context-pack.md:863-915` | P20 的八项、四条件、A/B/C 三方案与边界 | 开工前 |
| `…-breakdown.md:1487-1560` | 30 行清单（类别、预计变化、测试三数、风险）与本包参考协议 | 开工前 |
| `quality/evidence/converge/P20/03-converge.md` | 设计正本：30 块处置、冻结清单、四条保留条件、收益对账 | 每份开工前读对应块 |
| `quality/evidence/converge/P20/constraints.md` | C-1 发布闭包、C-2 `files:` 键、C-3 bundle 清单、C-4 兜底样板、C-5 既有红、C-6 运行期锚 | 开工前 |
| `quality/evidence/converge/P20/reference-start-build-task.md` | T002／T003 必须引用的「借鉴 3 条／不借鉴 3 条」 | T002、T003 写方案前 |
| `skills/skill-prune/SKILL.md`（75 行）与三张 references | R/E/P/J、P-core／P-ref、先强制再移再删 | 每份分类前 |
| `phases/P33-skill-prune-regression-green.md` | 复跑命令、三件字节、18 条判词分级、`vitest` 假红负例 | 开工前 |
| `tests/contract/p5-phase-card.test.mjs:8-19` | `read()` 兜底的唯一合法形状（逐字样板） | T003、F1、F3 前 |
| `runtime/distribution/skill-bundle-release.mjs:20,236-239,396-400` | 为什么 `build-prd` 不动结构、为什么 workflow 要写 `files:` | T003、T004 前 |
| `tests/contract/acceptance-plan.test.mjs:513` | 既有红的原文与被断言句 | T003 前 |

## 每个文件由谁改，先做什么？

- **修改**：`skills/**/SKILL.md`（30 份中的 26 份会改；4 份只做零字节修正或不动）、`workflows/**/SKILL.md`（7 份中的 5 份会改）、
  `workflows/*/skill-deps.yaml`（T003 加 `files:` 键）、`skills/*/skill-bundle.json`（T005、T007、T008 里新建 `references/` 的份）、
  `tests/contract/*.mjs`（`read()` 兜底与 2 条新测试）。
- **新增**：`workflows/build-code/references/{phase-roles,same-source-axis,terminal-detail,n045-history}.md`；
  `skills/{spec-analyze,spec-plan,design-source-extraction,decision-maker,task-maker,stage-handoff,stage-reflection,talk-with-zhipeng,answer-as-page,phase-maker,knowledge-graph,unit-kernel}/references/*.md`（按块点名）；
  `tests/contract/spec-analyze-section-map.test.mjs`、`tests/contract/design-source-extraction-single-copy.test.mjs`。
- **禁止改动**：`runtime/**`、`specs/**`（`answer-as-page` 组件表那处未获授权）、`package.json`、`vitest.config.mjs`、
  `skills/skill-prune/**`、`phases/index.md`、`spec.md`、`decision-log.md`、`docs/architecture/move-map.json`、`repo-skills.manifest.json`。
  理由：本 Phase 是剪枝不是改机制；改发布/登记会把「正文变短」变成「第二套分配机制」。

| 任务 | 写什么（精确路径） | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| T001 | `skills/stage-close/SKILL.md` | `p40-executor` | 后续 9 个任务的样板、本 Phase 判者 | `03-converge.md` A1 块 |
| T002 | `workflows/make-decision/SKILL.md`、`flows/{normal,planning,small}/SKILL.md`、`step-consumer-design.md`（死锚）、`workflows/make-decision/references/step-update-timing.md` | 同 | T003 的参考、`steps.json` 读回 | A1 样板；`reference-start-build-task.md` |
| T003 | `workflows/build-code/SKILL.md`、`workflows/build-code/references/*.md`、`workflows/build-code/skill-deps.yaml`、`tests/contract/*.mjs`（28 个兜底） | 同 | 终末承接读者 | 同上 |
| T004 | `workflows/build-plan/SKILL.md`、`workflows/build-prd/SKILL.md` | 同 | 规划链作者 | `constraints.md` C-1 |
| T005 | `skills/{unit-kernel,wh-review,phase-maker,task-breakdown,knowledge-graph}/SKILL.md` 与新建 `references/`、对应 `skill-bundle.json` | 同 | 四阶段调用者 | A1 样板 |
| T006 | `skills/{spec-analyze,spec-plan}/SKILL.md`、新建 `references/`、`tests/contract/spec-analyze-section-map.test.mjs` | 同 | 收口分析读者 | A1 样板 |
| T007 | `skills/{design-source-extraction,decision-maker}/SKILL.md`、新建 `references/`、`tests/contract/design-source-extraction-contract.test.mjs`（读器）＋新测试 | 同 | 设计准备读者 | A1 样板 |
| T008 | `skills/{task-maker,spec-specify,stage-handoff,stage-reflection,talk-with-zhipeng,answer-as-page}/SKILL.md`、新建 `references/` | 同 | 各阶段收口者 | A1 样板 |
| T009 | `skills/{decision-log,spec-prd,spec-maker,isolated-browser-qa}/SKILL.md` | 同 | 材料作者 | A1 样板 |
| T010 | `skills/{project-norm-init,spec-task,norm-sync}/SKILL.md`、`tests/contract/rule-tables.test.mjs`（新增 1 例夹具） | 同 | 规范同步读者 | A1 样板 |

- **读集**：`03-converge.md`、`constraints.md`、`reference-start-build-task.md`、`notes/`、30 份正文与其直读测试、`steps.json`。
- **定序写主**：T001 先；T002–T010 的写集互斥，可并行，但每个 path 同时只有一个持笔者；
  同文件跨包冲突（P4／P8／P16／P17）按索引顺序串行，后写者开工前重读当前字节。
- **接口符号清单**：`ORACLE-P20-FOUR-READINGS`（本卡验收 2 的人读协议名）；`PORTABLE_WORKFLOW_FILES`、
  `resolvePortableStageFiles`（只读，解释约束）；`readPhaseSequence`（既有红的断言所在，不改）。
- **合并责任**：T001 的样板交给 T002–T010；冲突回 T001 的写者（样板不一致）或各自任务的写者（正文不同意见），不另起第二本账。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：试点 stage-close，交出「四条读数」的可复制样板

为什么做：30 份里 `stage-close` 跨文件锚最少（8 处，活锚 4），最适合先证「这套读数真能判」。
不先出样板，后面 9 个任务会各写一种回执，判者要读 10 种格式。
谁在什么时候用：`p40-executor`｜T001 完成后、T002 开工前｜拿 `skills/stage-close/SKILL.md` 与 `03-converge.md` A1 块｜
看到一份回执（前后 `wc`、锚、测试、复述四段）＋一份「样板说明」｜不改其它 29 份。
交付什么：改后的 `stage-close/SKILL.md`（预计 44,000–48,500 B）＋回执 `acceptance/T001/receipt.md`＋样板说明。
失败信号：新建了 `skills/stage-close/references/`（打红 bundle 清单）；`:63` 门句、`:90` 五条失败信号、`:65`／`:67`、`:88` 记录格式被改；`:12` 压完读不出「八项字段拒收」与「2026-12-04」；15 个测试新增红。
不做什么：不动 `templates/AGENTS.md`、不改节名、不碰 `docs/standard-workflow.md` 的 4 处活锚。
前置：无（本卡首个任务）。
怎么做：只改 `:69` 与 `:12` 两处（上条已给必留内容），其余原样；先跑一次基线
`npx --no-install vitest run tests/contract/stage-closeout-skill.test.mjs tests/contract/stage-close-rename.test.mjs` 并存输出。
怎么验收：本卡验收 1。
证据：`quality/evidence/converge/P20/acceptance/T001/`。
下游（含何时停）：T002–T010 只读样板；若 4 个活锚任一失效，停 T001 回滚该份，owner＝`p40-executor`。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`package-context-pack.md:866-868`）；包 A1 块（`03-converge.md` §二 A1）；spec 编号：FR-P40-001、FR-P40-002；AC-P40-001；本卡验收 1、2
- **输入**: `skills/stage-close/SKILL.md`（258 行／49,386 B，读数见 `selfcheck/readiness.txt`）；`tests/contract/stage-closeout-skill.test.mjs`、`stage-close-rename.test.mjs`；`03-converge.md` A1 块
- **文件 / 符号**: `skills/stage-close/SKILL.md`（只改 `:12`、`:64-69`）；符号：无（纯正文）；只读锚点 `tools/cli/verify-structure.mjs` 的 `ORACLE-AGENTS-LINK`
- **动作**: 开发范围＝一份正文两处，行号已核（`grep -n` 实测）：①`:69` 整段（「先跑三条现成命令……不写通过」）压成一句——必须保留三件：`node tools/cli/verify-structure.mjs`、`ORACLE-AGENTS-LINK` 为锚可达唯一口径、以及「整文件退出 0 不是分节证据」这句判据；`:65`（输入）与 `:67`（触发只定深度）原样不动。②`:12` 的事故叙事压两行——必须保留三件：报告正本路径 `quality/evidence/build-code/final-report.md`、误写 `quality/evidence/close/final-report.md` 会被当「收口意图标记」并按八项字段拒收、2026-12-04 实测踩过；不得只留一句「不要写错路径」。其余字节不动；先跑基线与 `git status` 再动手
- **使用场景**: `p40-executor`｜T001 完成后、T002 开工前｜`skills/stage-close/SKILL.md` 与 A1 块｜看到四段回执与样板说明｜不改其它 29 份
- **输出 / 失败**: 输出改后正文与 `acceptance/T001/receipt.md`；失败＝新建 `references/`、`:63` 门句或 `:90` 五条被改、15 个测试新增红
- **边界 / 禁止改动**: `skills/stage-close/templates/AGENTS.md`、节名、`docs/standard-workflow.md` 的 4 处活锚；理由：bundle 清单与活锚都在这些地方
- **依赖**: 无
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`stage-closeout-skill`＋`stage-close-rename`＋`p1-final-report-facts`＋`p2-authorization-time-order`＋`p2-recovery-five`
- **场景 / 夹具或服务**: 正常用例＝当前仓库真实字节；反向用例＝把 `:73-84` 十节表压成指针后，`:98` 提交前置门失去判据（人工看 `:90` 五条是否仍在）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/stage-closeout-skill.test.mjs`
- **预期退出码**: GREEN 0；RED 不适用——本任务不改行为，RED 由「bundle 清单断言」承担：新建 `references/` 即 exit nonzero（`toEqual(['SKILL.md','templates/AGENTS.md'])`）
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：在 `skills/stage-close/references/` 放一个空 `.md` 后跑 `stage-closeout-skill.test.mjs`，必须红（证明 bundle 清单这条门是活的）
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；同命令退 0 且 `bundle.files` 仍为两项；四段回执齐；断言位置=本卡「验收 2」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T001/receipt.md`、`baseline.out`、`after.out`
- **覆盖上限**: 只证试点这一份的四处读数；不证其它 29 份也能照做，不证实际加载 token 下降
- **停止 / 恢复**: 任一活锚失效或 bundle 清单变红即停，回滚该份 `git checkout -- skills/stage-close/SKILL.md`；恢复后只重跑本任务，不动 T002
- **完成**: 前置（不作完成条件）＝基线命令有真实输出、`git status -uall` 已记；完成条件（只写效果）＝四段回执齐、`bundle.files` 仍两项、15 个测试无新增红、读者能复述「提交齐→push→PR→merge→push→cleanup」

### 任务 2：改 make-decision 四份（父与三份 flow），并修 25 处死锚

为什么做：`## 方法` 97,253 B 被 31 个测试直读、24 个无兜底，直接移必红；三份 flow 从来没有 `## 方法`，
`step-consumer-design.md` 里 25 处 `flows/*/SKILL.md#方法` 是死锚且无测试看守。不修的后果：读者按指针找不到步骤正文。
谁在什么时候用：`p40-executor`｜T001 后｜拿四份正文、`steps.json`、`step-consumer-design.md`｜
看到四份各 0–1 KB 的小改与 25 处死锚改成有效锚｜不新建 `flows/*/references/`、不改 `start-task`。
交付什么：父去重 875 B＋移 1 KB；三份 flow 删 `## 方法来源与失败` 各留一行指针（≈−1.29 KB）；planning 改 3 行措辞；
`step-consumer-design.md` 25 处锚改成 `#步骤` 或删。合计约 −1.9 KB。另交 `reference-start-build-task.md` 的「借鉴 3 条／不借鉴 3 条」引用说明。
失败信号：改了 `## 方法` 标题或 15 个 `step-*` 锚；`steps.json` 的 15 条 `判定消费` 任一条不可解析；normal 出现 `id="six-class-dispatch"`；small 的 `^## 步骤$` 变动。
不做什么：不移 `## 方法`、不移 31 行技能清单、不改第 9 步内嵌细则、不碰 `start-task`／`build-task`。
前置：T001（样板）。
怎么做：先记基线（四份 `wc`＋`shasum`＋标题清单），按父→normal→planning→small 逐份 stop-and-report；
三份 `## 方法来源与失败` 同一次提交；死锚 25 处逐个改成 `#步骤` 或删，改完跑 `grep -c` 对账。
怎么验收：本卡验收 2、3、4。
证据：`quality/evidence/converge/P20/acceptance/T002/`。
下游（含何时停）：T003 引用 `reference-start-build-task.md`；若 `p7-dispatch-routes.test.mjs:152` 的红与基线不同，停 T002，owner＝make-decision 方法维护者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-4（`package-context-pack.md:866,871`；`…-breakdown.md:1550-1556`）；包 B1–B4 块；spec 编号：FR-P40-001、FR-P40-002；AC-P40-002、AC-P40-003、AC-P40-004；本卡验收 2、3、4
- **输入**: 四份正文（147,659／25,640／18,811／36,170 B）、`workflows/make-decision/steps.json`（15 条 `判定消费`）、`workflows/make-decision/step-consumer-design.md`（25 处死锚）、`reference-start-build-task.md`
- **文件 / 符号**: `workflows/make-decision/SKILL.md`、`flows/{normal,planning,small}/SKILL.md`、`step-consumer-design.md`、新建 `workflows/make-decision/references/step-update-timing.md`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围＝①父删 `155-158` 重复四条改指针、`685-692` 移 `references/step-update-timing.md`；②三份 flow 删 `## 方法来源与失败` 段留一行指针；③planning 改 31 行表里 `wh-review` 行与 3 行路径写法；④`step-consumer-design.md` 25 处死锚改成 `#步骤` 或删。先基线后动手，逐份 stop-and-report
- **使用场景**: `p40-executor`｜T001 后｜四份正文与 `steps.json`｜看到四份小改＋25 处死锚修复＋四段回执｜不新建 `flows/*/references/`
- **输出 / 失败**: 输出改后四份与回执；失败＝`## 方法` 标题或 15 个 `step-*` 锚变动、`判定消费` 不可解析、normal 出现 `id="six-class-dispatch"`、small `^## 步骤$` 变动
- **边界 / 禁止改动**: `## 方法` 整节、31 行技能清单、第 9 步内嵌细则、`start-task`／`build-task`；理由：31 个测试直读方法节、`make-decision-flows:433-443` 逐名冻结 31 行
- **依赖**: T001
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`make-decision-flow`、`make-decision-flows`、`make-decision-common-steps`、`requirements-discovery-gate`、`legacy-choice-gate`、`p7-dispatch-routes`、`p6-small-step-evidence`
- **场景 / 夹具或服务**: 正常用例＝四份真实字节与 `steps.json`；反向用例＝把 `## 方法` 标题改成 `## 方法（15 步）` 后 `make-decision-flow.test.mjs:15` 必红；清理＝无
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/make-decision-flow.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/make-decision-common-steps.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: ORACLE-P20-FOUR-READINGS 的负例：改 `## 方法` 标题一个字节后 `make-decision-flow.test.mjs:15` 必红；删 `step-closeout` 锚后 `grep -c '<a id="step-' = 14` 且步骤断言红
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；三份门禁命令退 0；`grep -c '^## 方法$'`＝1、`grep -c '<a id="step-'`＝15、`steps.json` 15 条 `判定消费` 各 1、死锚 0；断言位置=本卡「验收 3」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T002/`（四份 `wc`／`shasum`／标题 diff／`steps.json` 计数／死锚前后计数）
- **覆盖上限**: 只证四份的字节、锚与 `steps.json` 读回；不证盲评效果，不证 `p7:152` 的三方互斥已解
- **停止 / 恢复**: 任一门禁新增红即停该份，`git checkout -- <该份>`；`p7:152` 的红与基线不同即停，owner＝make-decision 方法维护者
- **完成**: 前置＝基线四份 `shasum` 已记；完成条件＝四段回执齐、锚计数逐项等于基线、死锚 0、三份门禁无新增红

### 任务 3：改 build-code，移四块进 `references/` 并同批加兜底

为什么做：`## 最后 Phase：终末承接` 31,246 B 里混着判据、叙述与历史元注释；41 个测试直读、28 个无兜底。
不移，每次加载都吃 84.7 KB；移了不同批补兜底，中间态必红。
谁在什么时候用：`p40-executor`｜T002 后｜拿 build-code 正文、41 个测试、`skill-deps.yaml`｜
看到四块搬进新建 `references/`、`files:` 键写齐、28 个测试的 `read()` 同批改、红数不增｜不改 `## 方法` 与 6 个冻结节名。
交付什么：`≤400 行／≤78,000 B`；4 个新 references（其中 `terminal-detail.md` 只装操作细节，判据留正文）；`skill-deps.yaml` 加 `files:`；28 个测试兜底；既有红登记。
失败信号：`terminal-chain.test.mjs` 的 9 个段名或 16 个 `| RP-xx |` 行缺失；`## OCR 能力与缺省记录`／`## 同源补充轴` 节名变动；既有红被算成新增红。
不做什么：不移 `## 方法`、不改 `## 长任务怎么控制？`、不动 `acceptance-plan.test.mjs:513` 那条既有红（只登记，owner＝build-code 方法维护者）。
前置：T002（样板与参考件引用）。
怎么做：先跑基线并存输出（含那条既有红）；建目录并搬四块；同批改 28 个测试的 `read()`（C-4 样板）；跑 41 个测试比对红数。
怎么验收：本卡验收 2、3、4。
证据：`quality/evidence/converge/P20/acceptance/T003/`。
下游（含何时停）：终末承接读者按新正文＋`references/` 复述；若 41 个测试红数增加即停，回滚该份与测试改动。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`:866-868`）；包 C1 块；`reference-start-build-task.md` 四节；spec 编号：FR-P40-001、FR-P40-002；AC-P40-002、AC-P40-003、AC-P40-004；本卡验收 2、3、4
- **输入**: `workflows/build-code/SKILL.md`（433 行／84,766 B）、41 个直读测试、`workflows/build-code/skill-deps.yaml`（无 `files:` 键）、`constraints.md` C-2／C-4／C-5
- **文件 / 符号**: `workflows/build-code/SKILL.md`；新增 `references/{phase-roles,same-source-axis,terminal-narrative,n045-history}.md`；`skill-deps.yaml`（加 `files:`）；`tests/contract/*.mjs`（28 个兜底）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围＝①搬 182–211、168–177、282–302、20–21 四块；②正文留 AC-BOUND-001/002 首判、三角色四句、补充轴三句；③`skill-deps.yaml` 加 `files:`（3 个必需＋4 个 references）；④28 个测试按 `p5-phase-card.test.mjs:8-19` 加 `read()`；⑤登记既有红。先基线后动手
- **使用场景**: `p40-executor`｜T002 后｜build-code 正文、41 个测试与 `skill-deps.yaml`｜看到 ≤78,000 B、三块已搬＋一块只移操作细节、兜底同批、红数不增｜不改 `## 方法`
- **输出 / 失败**: 输出改后正文、4 个 references、`files:` 键、28 个兜底与回执；失败＝9 个段名或 16 个 `RP-xx` 行缺失、两个节名变动、红数增加
- **边界 / 禁止改动**: `## 方法`、`## 长任务怎么控制？`、`acceptance-plan.test.mjs:513` 的既有红断言；理由：被逐字消费或属别人的修
- **依赖**: T002
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝41 个直读文件（重点 `terminal-chain`、`verify-architect-acceptance`、`acceptance-plan`、`release-tree`）
- **场景 / 夹具或服务**: 正常用例＝当前正文与 41 个测试；反向用例＝删任一 `| RP-xx |` 行后 `terminal-chain.test.mjs` 的 `toBeDefined()` 必红；清理＝无
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/terminal-chain.test.mjs tests/contract/acceptance-plan.test.mjs tests/contract/release-tree.test.mjs`
- **预期退出码**: GREEN 0（acceptance-plan 的既有红除外，按红数比）；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：删 `| RP-01 |` 行后 `terminal-chain.test.mjs` 必红；`skill-deps.yaml` 不写 `files:` 时 `resolvePortableStageFiles` 读不到新 references（本地包缺件）
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；三份门禁命令红数不增；`wc -lc` ≤400／≤78,000；6 个冻结节名各 ≥1；断言位置=本卡「验收 3」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T003/`（`baseline.out`、`after.out`、`wc`、`grep` 计数、`files:` 片段）
- **覆盖上限**: 只证 build-code 的字节、锚与红数；不证 28 个兜底对其它包的测试无副作用
- **停止 / 恢复**: 红数增加即停，`git checkout -- workflows/build-code tests/contract`；既有红变化即停，owner＝build-code 方法维护者
- **完成**: 前置＝基线 41 个测试输出已存；完成条件＝四块已搬且正文留句齐、`files:` 键在、红数不增、读者能复述交付面四项

### 任务 4：给 build-plan／build-prd 出「不动判词」并做零字节修正

为什么做：两份的可移上限（1,244 B／1,352 B）换不来运输与测试成本；`build-prd` 是唯一便携工作流，新增 `references/` 会打红发布闭包。
但两份各有一处真错：`build-prd` 六类第 5、6 条撞号被测试锁错对象；`build-plan` 三处自称「唯一一份」。
谁在什么时候用：`p40-executor`｜T003 后｜拿两份正文、`steps.json`、测试｜
看到两份各一条「不动判词」（含可移上限与成本）＋零字节修正｜不建 `references/`、不改 `## 方法`。
交付什么：`build-prd` 的 `:61`／`:62` 改成「类 5／类 6」、`:20-21` 压一行；`build-plan` 的 `:20-21` 压一行、`:163` 改措辞、`:156/178-179/183` 命令挪一句；两份不动判词。
失败信号：`build-prd` 新增文件；`## 方法` 标题或下一行变动（6 步读回）；`GLOSSARY.md:28` 行位锚指错内容。
不做什么：不建 `workflows/{build-plan,build-prd}/references/`、不改便携闭包、不改 `PHASE` 结构。
前置：T003。
怎么做：先按 `constraints.md` C-1／C-2 记下「为什么不动」的读数；改 `build-prd` 两处撞号与两行注记；改 `build-plan` 三处措辞；跑两份的测试。
怎么验收：本卡验收 6。
证据：`quality/evidence/converge/P20/acceptance/T004/`。
下游（含何时停）：规划链作者读判词；若 `ui-stage-build-prd.test.mjs` 的 `stepSection` 取到别的步，停 T004，owner＝build-prd 作者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-3（`:866,870`）；包 D1／D2 块；`constraints.md` C-1／C-2；spec 编号：FR-P40-003；AC-P40-006；本卡验收 6
- **输入**: `workflows/build-plan/SKILL.md`（417 行／67,820 B）、`workflows/build-prd/SKILL.md`（108 行／24,077 B）、两份 `steps.json`、`GLOSSARY.md:28`
- **文件 / 符号**: 两份 SKILL.md；符号：`stepSection`（`ui-stage-build-prd.test.mjs:36`）、`method_anchor`（两份 steps.json）
- **动作**: 开发范围＝①`build-prd` `:61`／`:62` 改「类 5／类 6」、`:20-21` 压一行；②`build-plan` `:20-21` 压一行、`:163` 改「与 build-prd 同一套的两次搬运」、三处命令挪一句；③两份写「不动判词」（可移上限、成本、解封条件）
- **使用场景**: `p40-executor`｜T003 后｜两份正文与测试（`ui-stage-build-prd.test.mjs:36`）｜看到零字节修正＋不动判词｜不建 references
- **输出 / 失败**: 输出两份改后正文与两份判词；失败＝新增文件、`## 方法` 变动、`GLOSSARY` 行位锚指错
- **边界 / 禁止改动**: 两份的 `## 方法` 节与 `steps.json`；`PORTABLE_WORKFLOW_FILES`；理由：6／12 个运行期锚与发布闭包
- **依赖**: T003
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`acceptance-plan`、`ui-stage-build-plan`、`ui-stage-build-prd`、`p8-method-readback`、`release-tree`
- **场景 / 夹具或服务**: 正常用例＝两份真实字节；反向用例＝在 `workflows/build-prd/references/` 放一个文件后跑 `release-tree`／发布校验必红；清理＝无
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/ui-stage-build-prd.test.mjs tests/contract/release-tree.test.mjs tests/contract/p8-method-readback.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：在 `workflows/build-prd/references/` 放任意文件后，便携工作流闭包校验必红（`portable workflow file closure is invalid`）
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；两份 `## 方法` 标题与下一行逐字不变；两份判词在场；断言位置=本卡「验收 6」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T004/`（两份 `wc`、判词、`method_anchor` 计数）
- **覆盖上限**: 只证两份不动与三处措辞修正；不证「未来若改发布闭包就能移多少」
- **停止 / 恢复**: `stepSection` 取错步或 `release-tree` 红即停，`git checkout -- <该份>`；恢复后只重跑本任务
- **完成**: 前置＝两份基线 `wc` 与 `stepSection` 现状已记；完成条件＝两处撞号已修、三处措辞已改、两份判词含解封条件、门禁无新增红

### 任务 5：改五份高锚技能（节名全冻结，只做 R 压缩与整块搬迁）

为什么做：`unit-kernel`（锚 116）、`wh-review`（84）、`phase-maker`（83）、`task-breakdown`（128）、`knowledge-graph`（23）
是全仓被锚引用最密的五份；它们的问题不是「字多」而是「同一事实写两遍」（R）与「参考当判据」。
谁在什么时候用：`p40-executor`｜T004 后｜拿五份正文、`<a id>` 清单、bundle 清单｜
看到五份各按块处置、24／15／23／6／9 个 H2 与全部 `<a id>` 一字不动｜不改节名、不整节删。
交付什么：`unit-kernel` −3.2 KB（R 五行压判据句＋字段人读目的表移 references）；`wh-review` −9.2 KB（八类病／helper／错法整块搬，判法四条内联）；
`phase-maker` −4.8 KB（回执与派发记录搬走、一处复述删）；`task-breakdown` H2 错位纠偏（0 字节＋插 `## 第 1 至 9 条`）＋−0.9 KB；`knowledge-graph` −2.3 KB。
失败信号：任一 H2 或 `<a id>` 变动；`wh-review` 的四条判法（A1 第五种／A3／A5／A8）随表搬走；`task-breakdown` 的 `#breakdown-package`／`#breakdown-phase` 断链；`knowledge-graph` 的「close 不跑图」整句消失。
不做什么：不改节名、不整节删 H2、不动 `Long-review host convention`／`现有接口`／`#模块知识卡`／`#意图翻译判据` 节名。
前置：T004。
怎么做：按 `03-converge.md` E1–E5 逐份；每份先跑基线测试；新建 `references/` 的份同批改 `skill-bundle.json`；`wh-review` 先把四条判法复制进正文再搬表。
怎么验收：本卡验收 2、3、4。
证据：`quality/evidence/converge/P20/acceptance/T005/`。
下游（含何时停）：四阶段调用者按原锚读；若任一入站锚失效即停该份，回滚并重跑。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`:866-868`）；包 E1–E5 块；spec 编号：FR-P40-001、FR-P40-002；AC-P40-002、AC-P40-003、AC-P40-004；本卡验收 2、3、4
- **输入**: 五份正文（58,761／61,777／34,446／30,621／29,074 B）、各自 `<a id>` 清单、`skill-bundle.json`
- **文件 / 符号**: 五份 SKILL.md；新增 `skills/unit-kernel/references/field-purposes.md`、`skills/wh-review/references/{known-diseases,helper-integration}.md`、`skills/phase-maker/references/{phase-dispatch,dispatch-record}.md`、`skills/knowledge-graph/references/update-recipe.md`；对应 bundle `files`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围＝逐份按块：unit-kernel R 五行压判据句＋字段表移出；wh-review 三块搬走并把四条判法内联；phase-maker 两节搬走＋一处复述删；task-breakdown 插 `## 第 1 至 9 条`＋删停止条件 3 副本；knowledge-graph 两块代码移出＋footer 收 2 行。逐份 stop-and-report
- **使用场景**: `p40-executor`｜T004 后｜五份正文与 bundle（`skills/unit-kernel/references/field-purposes.md`）｜看到五份按块处置、H2 与锚一字不动｜不改节名
- **输出 / 失败**: 输出五份改后正文与新建 references、bundle `files`；失败＝H2／锚变动、判法随表搬走、`#breakdown-package` 断链、「close 不跑图」消失
- **边界 / 禁止改动**: 五份的节名与 `<a id>`；`#author-review-dispatch`、`#输出和失败边界`、`#现有接口`、`#模块知识卡`、`#意图翻译判据`；理由：入站锚与测试锁
- **依赖**: T004
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`p4-unit-roles`、`p6-unit-minimum-line`、`n045-single-authority`、`verify-architect-acceptance`、`review-materials-contract`、`p7-phase-method-single-source`、`phase-author-first-card`、`p6-task-breakdown-mandatory`、`knowledge-graph-skill`
- **场景 / 夹具或服务**: 正常用例＝五份真实字节；反向用例＝改 `## 谁写谁判谁签` 标题一个字节后 `p4-unit-roles` 必红；清理＝无
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/verify-architect-acceptance.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/knowledge-graph-skill.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：改 `## 谁写谁判谁签` 一个字节 → `p4-unit-roles` 红；`wh-review` 把 A1 第五种随表搬走后无人执行（判者按「四条判法是否仍在正文」判红）
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；五份 H2 与 `<a id>` 计数逐项等于基线、入站锚 0 破；断言位置=本卡「验收 3」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T005/`（五份 `wc`、H2／锚计数、bundle diff、门禁输出）
- **覆盖上限**: 只证五份的字节、锚与测试；不证读者在只看 `references/` 时也能读懂（靠验收 5 抽一份）
- **停止 / 恢复**: 任一锚失效或 H2 变动即停该份，`git checkout -- <该份> <bundle>`；恢复后只重跑该份
- **完成**: 前置＝五份基线 `wc`／锚计数／门禁输出已记；完成条件＝五份回执齐、锚 0 破、bundle 与正文同批、门禁无新增红

### 任务 6：改 spec-analyze（先补测试）与 spec-plan

为什么做：`spec-analyze` 只有 1 条直读测试、不覆盖任何判词，移文前必须先补结构测试，否则「移了没人看守」；
`spec-plan` 的卡面四条与 `material-writing` 重复，且 7 处 `#L` 行号锚会因行位移失效。
谁在什么时候用：`p40-executor`｜T005 后｜拿两份正文、`spec-analyze-classes.test.mjs`、`check-authoring-budget.mjs`｜
看到 `spec-analyze` 先落新测试再移收口卡、`spec-plan` 删重复并改 7 处行号锚｜不改节名。
交付什么：新 `tests/contract/spec-analyze-section-map.test.mjs`（三条坏例真红）；`spec-analyze` −13.9 KB（收口卡移出）；
`spec-plan` −7.0 KB（卡面四条改指针＋改法史移出）＋7 处 `#L` 改节名锚。
失败信号：新测试只在精简版绿（自证）；`p8-method-readback` 的八个合成词被移出正文；`#L` 锚未改而正文已位移。
不做什么：不移 `spec-analyze` 的七环判词与块 A–C 取值域；不移 `spec-plan` 的八块骨架表与四之二／四之三；不改 `S`／`I` 清单。
前置：T005。
怎么做：先写新测试并对原版跑（坏例真红、好例真绿），再移 `354-419`；`spec-plan` 先删 `314-356` 改指针、再移 `165-263`，同批改 7 处 `#L`；用 `check-authoring-budget.mjs` 前后各量一次并记「它量不出跨文件重复」。
怎么验收：本卡验收 2、3、4、5。
证据：`quality/evidence/converge/P20/acceptance/T006/`。
下游（含何时停）：收口分析读者；若新测试的坏例不红，停 T006 修测试，不改正文。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`:866-868`）；包 F1／F2 块；spec 编号：FR-P40-001、FR-P40-002；AC-P40-004、AC-P40-005；本卡验收 2、3、4、5
- **输入**: `skills/spec-analyze/SKILL.md`（475 行／78,247 B，1 个直读测试）、`skills/spec-plan/SKILL.md`（552 行／70,894 B，7 个直读测试）、`skills/spec-plan/scripts/check-authoring-budget.mjs`
- **文件 / 符号**: 两份 SKILL.md；新增 `skills/spec-analyze/references/closeout-card.md`、`skills/spec-plan/references/{card-executable-properties,merge-rule-history}.md`；新测试 `tests/contract/spec-analyze-section-map.test.mjs`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围＝①先写 `section-map` 测试（6 组判词仍在正文、正文提到的每个 references 存在、卡第 4 节四阶段阻塞正则在），对原版跑坏例真红；②移 `354-419` 到 references，正文留四行阻塞判据；③`spec-plan` 删 `314-356` 改 8 行指针、移 `165-263`，同批把 7 处 `#L` 改节名锚；④记 `check-authoring-budget` 前后读数与「量不出跨文件重复」
- **使用场景**: `p40-executor`｜T005 后｜两份正文与测试（`skills/spec-analyze/references/closeout-card.md`）｜看到先补测试再移文、行号锚已改｜不改节名
- **输出 / 失败**: 输出两份改后正文、3 个 references、1 个新测试、bBudget 前后读数；失败＝新测试只在精简版绿、八个合成词被移出、行号锚未改
- **边界 / 禁止改动**: 七环判词、块 A–C 取值域、八块骨架表、四之二／四之三、`S`／`I` 清单；理由：判据与测试逐字消费
- **依赖**: T005
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝新 `section-map`、`spec-analyze-classes`、`p8-method-readback`、`p21-writing-skills-oracles`、`authoring-budget`、`phase-scratch-lifecycle`
- **场景 / 夹具或服务**: 正常用例＝两份真实字节；反向用例＝把 `L126`「任一答不出记未接」换成「见 references/」→ 新测试必红；references 改名 → 指针悬空必红
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/spec-analyze-section-map.test.mjs tests/contract/spec-analyze-classes.test.mjs tests/contract/p8-method-readback.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（新测试的坏例必须在原版上红，先红后绿）
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：把「任一答不出记未接」换成指针后新测试必红；`spec-plan` 移 `165-263` 时若迁走八个合成词，`p8-method-readback` 必红
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；新测试三条坏例在原版上红、精简版上绿；`spec-plan` 7 处行号锚已改节名锚；断言位置=本卡「验收 5」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T006/`（新测试红/绿两次输出、budget 前后读数、`wc`）
- **覆盖上限**: 只证两份的字节、锚与测试；不证块 E 的第二阶段搬迁
- **停止 / 恢复**: 坏例不红即停，先修测试；`#L` 锚未改即停；回滚 `git checkout -- <该份> tests/contract/spec-analyze-section-map.test.mjs`
- **完成**: 前置＝新测试在原版上的红、两份基线 `wc` 已记；完成条件＝收口卡已移且正文留四行判据、7 处行号锚已改、门禁无新增红

### 任务 7：改 design-source-extraction（改读器同批）与 decision-maker

为什么做：`design-source-extraction` 的 40% 是一块给机器吃的 JSON（单行 13,652 B），它是 oracle 输入不是判据；
`decision-maker` 的八步被四处测试按步骤字面切片，只能削 R，但同一模板长短两种写法并存会让读者打不开。
谁在什么时候用：`p40-executor`｜T006 后｜拿两份正文、`design-source-extraction-contract.test.mjs`｜
看到 JSON 移到 references 且读器同批改＋1 条新测试、`decision-maker` 只削 R｜不移八步、不改节名。
交付什么：JSON 移 `references/contract-examples.json`＋读器改＋新 `design-source-extraction-single-copy.test.mjs`（−14.2 KB）；
`decision-maker` 删 `:41` 重复行、统一 6 处路径写法、`485-502` 降指针、`512-522` 移 references（−2.0 KB）。
失败信号：marker 复制两份或 `examples()` 仍读 SKILL.md；`decision-maker` 的 10 条产物行变 9；`1. **接包` 字形被改。
不做什么：不改 `决策记录` 的返回格式、不动八步正文、不删 `485-502` 的判据句本身。
前置：T006。
怎么做：先建 `references/contract-examples.json` 搬 JSON，再改 `examples()` 读新文件，再补新测试；`decision-maker` 按 F4 块只改 R；两份各自跑门禁。
怎么验收：本卡验收 2、3、4。
证据：`quality/evidence/converge/P20/acceptance/T007/`。
下游（含何时停）：设计准备读者与复杂路线收敛者；若 `examples()` 读不到 JSON 即停，回滚该份与测试。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T007
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`:866-868`）；包 F3／F4 块；spec 编号：FR-P40-001、FR-P40-002；AC-P40-002、AC-P40-003、AC-P40-004；本卡验收 2、3、4
- **输入**: `skills/design-source-extraction/SKILL.md`（177 行／35,294 B）、`skills/decision-maker/SKILL.md`（529 行／42,595 B）、`tests/contract/design-source-extraction-contract.test.mjs`
- **文件 / 符号**: 两份 SKILL.md；新增 `references/contract-examples.json`、`references/principles-mapping.md`；改 `design-source-extraction-contract.test.mjs` 的 `examples()`；新增 `design-source-extraction-single-copy.test.mjs`；符号：`examples`
- **动作**: 开发范围＝①JSON 逐字搬出、正文留 marker＋一行指针；②`examples()` 改读新文件；③新测试断 marker 恰 1 次、指针在 marker 后 3 行内、JSON 五键齐；④`decision-maker` 删 `:41`、统一 6 处路径、`485-502` 降指针、`512-522` 移出
- **使用场景**: `p40-executor`｜T006 后｜两份正文与读器（`references/contract-examples.json`）｜看到 JSON 已搬、读器同批改、decision-maker 只削 R｜不移八步
- **输出 / 失败**: 输出两份改后正文、2 个 references、新测试、改后读器；失败＝marker 两份、`examples()` 仍读 SKILL.md、10 条产物行变 9
- **边界 / 禁止改动**: 八步正文（`121-474`）、`## 决策记录` 格式、`1. **接包` 等步骤字面；理由：四处测试按字面切片
- **依赖**: T006
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`design-source-extraction-{contract,flow,judgment,wiring}`、新 `single-copy`、`p7-dispatch-routes`、`p8-method-readback`、`p21-writing-skills-oracles`
- **场景 / 夹具或服务**: 正常用例＝真实 JSON 与两份正文；反向用例＝JSON 删 `blocks` 后新测试必红；marker 复制两份必红
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/design-source-extraction-contract.test.mjs tests/contract/design-source-extraction-single-copy.test.mjs tests/contract/p8-method-readback.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：JSON 删 `blocks` 后新测试必红；`decision-maker` 产物行变 9 条后 `p8-method-readback` 必红
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；marker 恰 1 次、`examples()` 读新文件、10 条产物行仍在；断言位置=本卡「验收 2」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T007/`（`wc`、marker 计数、读器 diff、门禁输出）
- **覆盖上限**: 只证两份的字节、锚与读器；不证 JSON 语义未变（靠逐字搬迁＋`git diff --color-moved`）
- **停止 / 恢复**: `examples()` 读不到即停，回滚该份与测试；产物行数变即停
- **完成**: 前置＝两份基线 `wc` 与读器现状已记；完成条件＝JSON 已搬且读器同批改、新测试三条坏例真红、10 条产物行仍在

### 任务 8：改六份中额技能（断行优先，移节其次）

为什么做：六份全部超过 `material-writing` 第 5 条的 80 字/行，最长行 1,792 B；但断行会打断按 `[^。\n]` 写死的测试正则，
所以「先跑该测试再断行」是这一步的核心。真正零引用的可移整节只有两处。
谁在什么时候用：`p40-executor`｜T007 后｜拿六份正文与各自测试｜
看到六份按块处置、断行未打断任何正则、`WR001` 与 `#用户可见的说话方式` 一字不动｜不改这两处。
交付什么：节名与各块处置见 `03-converge.md` G1–G6，合计约 −21 KB（其中 `answer-as-page` 的组件表要看授权）。
失败信号：`WR001` 或 `#用户可见的说话方式` 被移／改名／改字；`p4-unit-roles` 的 B7/B9 正则失配；`stage-handoff` 第 8 行被断成两行。
不做什么：不动 WR001、不动 talk 七条标准字面、不改 `## 用户选择后的归口`、未授权时不移 `answer-as-page` 组件表。
前置：T007。
怎么做：先跑各份门禁基线；按 G1–G6 逐份处理；断行处先确认没有 `[^。\n]` 正则；新建 references 的份同批改 bundle。
怎么验收：本卡验收 2、3、4、5。
证据：`quality/evidence/converge/P20/acceptance/T008/`。
下游（含何时停）：各阶段收口者；若 WR001 或 talk 节被改，停 T008 回滚。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T008
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-2（`:866-868`）；包 G1–G6 块；spec 编号：FR-P40-001、FR-P40-002；AC-P40-004、AC-P40-005；本卡验收 2、3、4、5
- **输入**: 六份正文（39,996／37,052／32,973／32,702／29,734／18,181 B）、各自测试、`specs/design/README.md:9`（授权检查点）
- **文件 / 符号**: 六份 SKILL.md；新增 `skills/{task-maker,stage-handoff,stage-reflection,talk-with-zhipeng,answer-as-page}/references/*.md`；对应 bundle `files`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围＝逐份：task-maker 角色七列表移出；spec-specify 删两处英文回声＋压两行；stage-handoff 图回执与码表移出；stage-reflection 先断行再移归口三段；talk 分层自述改事实句＋两处移出；answer-as-page 侧车去重＋历史段移出（组件表待授权）。断行前先核 `[^。\n]` 正则
- **使用场景**: `p40-executor`｜T007 后｜六份正文与测试（`skills/{task-maker,stage-handoff,stage-reflection,talk-with-zhipeng,answer-as-page}/references/*.md`）｜看到断行未破正则、WR001 与 talk 节不动｜不改这两处
- **输出 / 失败**: 输出六份改后正文、新建 references、bundle `files`；失败＝WR001／talk 节被改、B7/B9 正则失配、第 8 行断行
- **边界 / 禁止改动**: WR001（`332-427`）、`## 用户可见的说话方式`、`## 用户选择后的归口`、`stage-handoff` 第 8 行；理由：唯一规范层、双向硬链、测试取行
- **依赖**: T007
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`p4-unit-roles`、`p7-dispatch-routes`、`p8-method-readback`、`authoring-contract`、`p1-handoff-reference`、`p9-stage-reflection-handoff`、`n11-discussion-quality`、`answer-as-page-skill`
- **场景 / 夹具或服务**: 正常用例＝六份真实字节；反向用例＝改 talk 七条标准中任一条 → `n11` 必红；`stage-handoff` 第 8 行断行 → `p9` 必红
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/n11-discussion-quality.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：改 talk 七条标准一条 → `n11` 红；`stage-handoff` 第 8 行断行 → `p9` 红
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；WR001 与 talk 节字节不变；六份 H2 计数不变；断言位置=本卡「验收 5」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T008/`（六份 `wc`、最长期行长度、门禁输出、禁止区字节比对）
- **覆盖上限**: 只证六份的字节、锚与测试；不证断行后读者一定更易读（靠验收 5）
- **停止 / 恢复**: 任一禁改区被改即停，`git checkout -- <该份>`；正则失配即停，回滚该行 hunk
- **完成**: 前置＝六份基线 `wc` 与门禁输出已记；完成条件＝六份回执齐、禁改区字节不变、门禁无新增红、断行未破正则

### 任务 9：只删四份文件内重复

为什么做：四份的「重复」与计划说的不同——`spec-prd`、`spec-maker` 成立；`decision-log`、`isolated-browser-qa` 的计划依据
（与 `material-writing`／`design-source-extraction` 重复）LCS 只有 4／6／32，不承载原句。真重复是文件内副本。
谁在什么时候用：`p40-executor`｜T008 后｜拿四份正文与两个正本｜
看到 `spec-prd`／`spec-maker` 按块删、`decision-log`／`isolated-browser-qa` 只删本文件内副本并交「计划依据不成立」的判词｜不整节删。
交付什么：`spec-prd` −1.4 KB、`spec-maker` −0.63 KB、`decision-log` −0.3 KB（5 组文件内副本）、`isolated-browser-qa` −0.45 KB（168 三句改指针）。
失败信号：`prd-card-shape` 的 `skillIssues` 报缺 7 节／附录；`decision-log` 的 `370-386` 或 `isolated` 的 `162-172` 被整节删；`spec-maker` 的步骤标题被并。
不做什么：不删 `decision-log:370-386`、不删 `isolated:162-172`、不改 `spec-maker` 的 11 个步骤标题（测试消费）。
前置：T008。
怎么做：按 H1–H4 块逐份；每处删除先在正本 `grep -F` 到原句再删；`spec-maker` 的 9 条重复句删到 1 条并加一句总则。
怎么验收：本卡验收 2、3、6。
证据：`quality/evidence/converge/P20/acceptance/T009/`。
下游（含何时停）：材料作者；若正本 `grep` 不到原句即停，不删该句。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T009
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-3（`:866,870`）；包 H1–H4 块；spec 编号：FR-P40-001、FR-P40-002、FR-P40-003；AC-P40-002、AC-P40-003、AC-P40-006；本卡验收 2、3、6
- **输入**: 四份正文（25,134／16,887／23,609／17,273 B）、`skills/material-writing/SKILL.md`、`skills/design-source-extraction/SKILL.md`、`skills/spec-prd/templates/prd-template.md`
- **文件 / 符号**: 四份 SKILL.md；符号：`skillIssues`（`prd-card-shape.test.mjs`）、步骤标题正则（`p5-step-merge`）
- **动作**: 开发范围＝①`spec-prd` 8 句与 11 行表压两行并指模板；②`spec-maker` 9 条重复句删到 1 条＋总则、删 2 处同锚引用、改「12 条」为 11 条；③`decision-log` 删 5 组文件内副本；④`isolated-browser-qa` 删 168 三句改指针。每处先 `grep -F` 确认正本有原句
- **使用场景**: `p40-executor`｜T008 后｜四份正文与两个正本（`prd-card-shape.test.mjs`）｜看到成立的两份按块删、另两份交「计划依据不成立」判词｜不整节删
- **输出 / 失败**: 输出四份改后正文与回执；失败＝`skillIssues` 缺节、整节删、步骤标题被并
- **边界 / 禁止改动**: `decision-log:370-386`、`isolated:162-172`、`spec-maker` 11 个步骤标题；理由：正本不承载或测试逐字消费
- **依赖**: T008
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`prd-card-shape`、`p5-step-merge`、`p5-review-order`、`p21-writing-skills-oracles`、`browser-engine-selection`
- **场景 / 夹具或服务**: 正常用例＝四份真实字节；反向用例＝删 `decision-log:370-386` 后 `grep -F` 在正本 0 命中（证明会丢）；清理＝无
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/prd-card-shape.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs`
- **预期退出码**: GREEN 0；RED nonzero（负例见「RED 目标失败」）——本任务不改行为
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：`spec-prd` 把 11 行表压成纯指针后 `skillIssues` 报缺节必红；`spec-maker` 并步骤标题后 `p5-step-merge` 必红
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；门禁退 0；两个「不成立」判词在场且带 LCS 读数；断言位置=本卡「验收 6」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T009/`（四份 `wc`、`grep -F` 命中、门禁输出）
- **覆盖上限**: 只证四份的字节与测试；不证正本「逐字承载」在所有句子上都成立（逐句 `grep` 已做）
- **停止 / 恢复**: 正本 `grep` 不到即停，不删该句；`skillIssues` 报缺节即停，回滚该份
- **完成**: 前置＝四份基线 `wc` 与正本 `grep` 读数已记；完成条件＝成立两份按块删、另两份判词带 LCS、门禁无新增红

### 任务 10：转检查三份（只在该落的检查真存在时才删）

为什么做：skill-prune 的 E 类要求「先落检查、坏例真红、好例真绿，再删散文」。三份的替代物强弱不同：
`project-norm-init` 有真检查，`spec-task` 只到模板样例层，`norm-sync` 一条都没有。
谁在什么时候用：`p40-executor`｜T009 后｜拿三份正文、`rule-tables.mjs`、`rule-tables.test.mjs`、`prd-card-shape.test.mjs`｜
看到 `project-norm-init` 先落夹具检查再删两处、`spec-task` 只删 60 B、`norm-sync` 交「不动」判词｜不假装有幂等检查。
交付什么：`tests/contract/rule-tables.test.mjs` 新增 1 例夹具（坏例＝去掉 `:379` 的 `#` 跳过后必报 `TABLE_INVALID`）；`project-norm-init` −1.5 KB；
`spec-task` −60 B；`norm-sync` 不动判词（含「检查入口不存在」与 owner）。
失败信号：坏例只在精简版绿（自证）；把 `norm-sync` 的原语层幂等当方法级检查；全仓 `check` 的 `FAIL 17` 被当绿基线。
不做什么：不把 `rule_table absent` 写进工具（它不是工具输出）；不改 `init --root` 命令序；不改 `#规范职责`。
前置：T009。
怎么做：先写夹具并对 HEAD 版原文跑（好例绿、坏例红），两回执齐后删 `L59-61` 与 `L97-114`；`spec-task` 只删 `L64`；`norm-sync` 只写判词。
怎么验收：本卡验收 3、6。
证据：`quality/evidence/converge/P20/acceptance/T010/`。
下游（含何时停）：规范同步读者；若坏例不红，停 T010 修夹具，不改正文。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T010
- **来源 / FR / AC**: PRD-P20-1、PRD-P20-3（`:866,870`）；包 PRD-I1–PRD-I3 块；spec 编号：FR-P40-001、FR-P40-003；AC-P40-003、AC-P40-006；本卡验收 3、6
- **输入**: 三份正文（22,162／12,436／7,659 B）、`tools/cli/rule-tables.mjs`、`tests/contract/rule-tables.test.mjs`、`prd-card-shape.test.mjs`
- **文件 / 符号**: 三份 SKILL.md；`tests/contract/rule-tables.test.mjs`（新增 1 例）；符号：`TABLE_INVALID`、`agentsDeclarations`（`:379`）
- **动作**: 开发范围＝①在 `rule-tables.test.mjs` 加夹具：AGENTS 写 `[源码](specs/backend/architecture.md#模块边界)`，好例现码 exit 0 无 TABLE_INVALID，坏例去掉 `:379` 的 `#` 跳过必报；②删 `project-norm-init:59-61`、移 `:97-114`；③删 `spec-task:64`；④写 `norm-sync` 不动判词
- **使用场景**: `p40-executor`｜T009 后｜三份正文与检查（`tests/contract/rule-tables.test.mjs`）｜看到夹具先红后绿、只删已落检查的散文｜不假装有幂等检查
- **输出 / 失败**: 输出改后三份、夹具、判词；失败＝坏例只在精简版绿、把原语层幂等当方法级、`FAIL 17` 当绿
- **边界 / 禁止改动**: `init --root` 命令序、`#规范职责`、`rule_table absent` 词表；理由：被测试 pin 或工具输出与文档不一致
- **依赖**: T009
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`；测面＝`rule-tables`（27/1 既有红）、`p21-writing-skills-oracles`、`prd-card-shape`
- **场景 / 夹具或服务**: 正常用例＝`rule-tables.mjs` 的 tempProject 夹具；反向用例＝去掉 `:379` 的 `#` 跳过后同夹具必报 `TABLE_INVALID`；清理＝夹具自带 tmp 清理
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/rule-tables.test.mjs`
- **预期退出码**: GREEN 0（既有 1 red 除外，按红数比）；RED nonzero（坏例在原版代码上必须先红，改 :379 后）
- **RED 目标失败**: 失败断言：ORACLE-P20-FOUR-READINGS 的负例：去掉 `agentsDeclarations` 的 `target.includes("#")` 后，带 `#` 的 AGENTS 链接必报 `TABLE_INVALID`
- **GREEN 判定器**: ORACLE-P20-FOUR-READINGS；夹具好例绿、坏例红；门禁红数不增；`norm-sync` 判词在场；断言位置=本卡「验收 6」＋判者 `p40-judge`
- **证据**: `quality/evidence/converge/P20/acceptance/T010/`（夹具 red/green 两次输出、两份 `wc`、判词）
- **覆盖上限**: 只证三份与一条夹具；不证 `norm-sync` 的幂等（本任务明确不做）
- **停止 / 恢复**: 坏例不红即停，先修夹具；全仓 `check` 的 FAIL 17 不得当绿；回滚 `git checkout -- <该份> tests/contract/rule-tables.test.mjs`
- **完成**: 前置＝夹具在原版上的红、三份基线 `wc` 已记；完成条件＝夹具红绿两回执齐、两处散文已删、`norm-sync` 判词含 owner

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后、机器字段之前。主体只有一样：开发完成后的一次真实使用回放。
每条验收由没参与实现的独立子代理做，拿改完的真实字节，按使用场景用一遍，结果被下游接受。

### 验收 1：ORACLE-P20-FOUR-READINGS 试点回执能被第二个人照着复跑

- **怎么验**：`p40-judge` 在 T001 完成后，只读 `acceptance/T001/receipt.md` 与 `skills/stage-close/SKILL.md`，
  照回执里的四条命令各跑一次，并把与回执的差异写进 `acceptance/T001/judge-replay.md`。
- **测试数据从哪来**：`skills/stage-close/SKILL.md`（改后字节）、`acceptance/T001/baseline.out`、`acceptance/T001/after.out`、
  `npx --no-install vitest run tests/contract/stage-closeout-skill.test.mjs`。
- **怎样算通过**：四条命令都能跑，读数与回执逐项一致（`wc` 两个数、4 个活锚可解析、`bundle.files` 仍两项、测试无新增红）；
  下游接受动作＝`p40-judge` 把「样板可复制」结论写进 `acceptance/T001/judge-replay.md`，并被 T002 的写者引用一次。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/T001/judge-replay.md`（原件）与 `receipt.md`。
- **谁判**：未参与实现的独立子代理 `p40-judge`。
- **什么条件停手**：任一条命令读数与回执不符，停 T001 回 `p40-executor` 重做回执；不改样板定义去凑。
- 证明哪几条需求：P20-1、P20-2（`package-context-pack.md:866-868`）。
- 真走一步：`p40-judge` 只读回执，先说出「先跑 `wc`，再 `grep` 4 个活锚，再跑 vitest，最后看 bundle.files」，
  并按回执真跑一次；停在哪一句要抄原文（预期不会停）。
- 回放钉 sha：对 `skills/stage-close/SKILL.md`、`acceptance/T001/receipt.md` 各算 `shasum -a 256`，回放与交付两批逐文件相等。
- 下游角色：`p40-judge`｜与 `p40-executor` 不同上下文、未参与写卡与执行｜接受动作＝把复跑读数写进 `judge-replay.md`。
- 判据时点：T001 完成之后、T002 开工之前。
- 现场来源：本阶段 T001 产出的回执与改后正文。
- 根本没做：只把回执抄一遍而不跑命令——判不通过，因为没有本次运行输出。

### 验收 2：ORACLE-P20-FOUR-READINGS 30 份逐份回执与处置对得上

- **怎么验**：`p40-judge` 在 T010 完成后，打开 `acceptance/30-receipts/receipts.md` 与 `03-converge.md` 第 2 节，
  逐份核「处置写的动作」与「回执里的前后 `wc`／新增文件／锚计数」是否一致；**逐份核 30 行，不抽**。
- **测试数据从哪来**：30 份改后正文、`acceptance/30-receipts/receipts.md`、`git diff --name-only`（本轮提交范围）、
  `03-converge.md` §二 30 块。
- **怎样算通过**：30 行齐；每行的「处置」与 diff 对得上（移的份有新 `references/`、压的份只有删行、不动的份 diff 为空）；
  每行有四个读数；「不动」的 4 份各带依据（`constraints.md` C-1／C-2 或 LCS 读数）；合计减量落在 ≈100–110 KB；
  下游接受动作＝`p40-judge` 把逐行结论写进 `acceptance/30-receipts/judge-review.md`，收口人按它写交付说明。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/30-receipts/`（`receipts.md` 原件）。
- **谁判**：未参与实现的独立子代理 `p40-judge`。
- **什么条件停手**：某行的处置与 diff 不符（说移了却没有新文件、说不动却有删行），停该行回 `p40-executor`；
  减量落在区间外不判失败，但必须在回执里写「哪个原因变了」（第 7 节四条之一）。
- 证明哪几条需求：P20-1、P20-3。
- 真走一步：`p40-judge` 只读 30 行回执，随机挑一行能说出「这一份该看哪个文件、哪条命令、期望什么」。
- 回放钉 sha：对 `acceptance/30-receipts/receipts.md` 与 30 份正文各算 sha，两批逐文件相等（未改的份之间也相等）。
- 下游角色：`p40-judge`｜不同上下文｜接受动作＝逐行结论写进 `judge-review.md`。
- 判据时点：T010 完成之后、收口之前。
- 现场来源：本阶段 T001–T010 的回执。
- 根本没做：只数「30 行都在」——判不通过，因为没核处置与 diff 的一致。

### 验收 3：ORACLE-P20-FOUR-READINGS 全仓入站锚与运行期锚 0 破

- **怎么验**：`p40-judge` 在 T010 后跑三条只读命令，把输出与改动前的清单比对：①全仓 `path#锚` 逐个抽出，
  对每个目标文件核「同名标题或 `<a id>` 存在」；②`steps.json` 的 `method_anchor` 逐个核；③死锚清单（`flows/*/SKILL.md#方法`）前后计数。
- **测试数据从哪来**：`git show HEAD:...` 的改动前字节、当前工作树字节、`workflows/make-decision/steps.json`、
  `workflows/{build-plan,build-prd}/steps.json`、`acceptance/T002/dead-anchors.txt`。
- **怎样算通过**：破锚 0（改动前已有的破锚只许减少，不许新增）；`method_anchor` 解析 0 失败；死锚从 25 降到 0；
  下游接受动作＝`p40-judge` 把三份读数写进 `acceptance/anchors/judge-review.md`。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/anchors/`（`before.txt`／`after.txt`）。
- **谁判**：未参与实现的独立子代理 `p40-judge`。
- **什么条件停手**：新增 1 处破锚即停该份；若某破锚改动前就在，登记 `pre_existing` 并只要求不增。
- 证明哪几条需求：P20-1「节名锚保留」、P20-3「批量改字会一起坏」。
- 真走一步：`p40-judge` 只读死锚清单，能说出「25 处在哪个文件、改成什么」，并按命令真跑一次。
- 回放钉 sha：对 `after.txt` 与当前所有 30 份正文算 sha，两批相等。
- 下游角色：`p40-judge`｜不同上下文｜接受动作＝三份读数写进 `judge-review.md`。
- 判据时点：T010 完成之后。
- 现场来源：本阶段各任务的改后字节。
- 根本没做：只 `grep` 节名在不在、不核 `path#锚` 的解析——判不通过。

### 验收 4：ORACLE-P20-FOUR-READINGS 该份测试 0 fail（既有红走例外审批）

- **怎么验**：`p40-judge` 在 T010 后，按 `acceptance/baseline/` 里的基线清单逐个跑该份的直读测试文件，
  只判「新增红」；对 `acceptance-plan.test.mjs` 的既有 1 red（`:513`）单独核「仍在、未被算成新增」。
- **测试数据从哪来**：`acceptance/baseline/baseline.out`（每份改前输出）、改后输出、`constraints.md` C-5。
- **怎样算通过**：**每份 0 fail**。若该份改前已有红，必须同时满足三件：①登记进回执「既有红」表（文件:测试名、原因、owner、修复时点）；②取需求 owner（主会话）明确批准；③改后红集合只许缩小。三件缺一，该份不通过。`skipped` 不改写成 fail；
  下游接受动作＝`p40-judge` 把「红数前后与例外批准」写进 `acceptance/tests/judge-review.md`。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/tests/`（`baseline.out`、`after.out`）。
- **谁判**：未参与实现的独立子代理 `p40-judge`。
- **什么条件停手**：新增红 > 0 即停该份；既有红未登记或未获批即停；既有红的修属别人（owner 已具名），不在本 Phase 内偷偷修绿。
- 证明哪几条需求：P20-2「每份测试 0 fail（含既有红口径）」。
- 真走一步：`p40-judge` 只读基线清单，能说出「哪份有几条红、其中哪条是改造前的」，并真跑一次。
- 回放钉 sha：对两份输出文件算 sha，两批相等。
- 下游角色：`p40-judge`｜不同上下文｜接受动作＝红数前后写进 `judge-review.md`。
- 判据时点：T010 完成之后。
- 现场来源：各任务的测试输出。
- 根本没做：只跑 `npm test` 看总红数——判不通过，因为分不清新增与既有。

### 验收 5：ORACLE-P20-FOUR-READINGS 独立读者按原场景复述（每档抽一份）

- **怎么验**：`p40-reader`（未参与改、未读过本卡）在 T010 后，只读四份改后正文（抽 `stage-close`、`wh-review`、`spec-analyze`、`spec-maker`），
  按原使用场景各复述一次：先改哪、跑哪条命令、缺件停哪、哪条判据不能丢。
- **测试数据从哪来**：四份改后正文与它们的 `references/`；原场景写在 `03-converge.md` 对应块的「意图」行。
- **怎样算通过**：四份都能说出顺序、判据与失败信号，且与改前正文一致；有引用 `references/` 的份要能说清「去哪读」；
  下游接受动作＝`p40-reader` 的复述写进 `acceptance/readback/answers.md`，由 `p40-judge` 判「是否符合改前语义」。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/readback/`（内 `answers.md`，原答逐字，不改写）。
- **谁判**：`p40-judge`（判复述是否等价），`p40-reader` 只作被问者，不判自己。
- **什么条件停手**：任一份复述与改前语义不同，停该份回 `p40-executor`；不得用「它能说能开工」代替语义比对。
- 证明哪几条需求：P20-1「交付质量不降」、P20-2「读者复述通过」。
- 真走一步：读者只读正文，说出「首读符号、首改路径、要跑的命令、停在哪一句」，并抄一句他停住的原句（预期不会停）。
- 回放钉 sha：对四份正文与 `answers.md` 算 sha，两批相等。
- 下游角色：`p40-reader`｜与执行者不同上下文、未参与写卡｜接受动作＝原答落 `answers.md`，由 `p40-judge` 判等价。
- 判据时点：T010 完成之后。
- 现场来源：四份改后正文。
- 根本没做：读者只读 `references/` 不读正文，或只答「能开工」——判不通过。

### 验收 6：ORACLE-P20-FOUR-READINGS 三处缺陷与两份判词可当场复核

- **怎么验**：`p40-judge` 在 T010 后核三件：①25 处死锚已改成有效锚或删除（`grep` 前后计数）；②`build-prd` 的
  六类第 5、6 条不再占步号（`stepSection` 取到真步）；③`build-plan`／`build-prd`／`norm-sync`／`decision-log`／
  `isolated-browser-qa` 五份「不动判词」各带依据与解封条件。
- **测试数据从哪来**：`acceptance/T002/dead-anchors.txt`、`acceptance/T004/verdicts.md`、`acceptance/T009/verdicts.md`、
  `acceptance/T010/verdicts.md`、`ui-stage-build-prd.test.mjs`、`GLOSSARY.md:28`。
- **怎样算通过**：25→0；`stepSection` 取到步 1／3 且名字相符；五份判词各含「为什么不动／解封条件／owner」；
  下游接受动作＝`p40-judge` 把三件结论写进 `acceptance/defects/judge-review.md`，收口人按它写「修好了什么」。
- **证据是哪一份**：`quality/evidence/converge/P20/acceptance/defects/`。
- **谁判**：未参与实现的独立子代理 `p40-judge`。
- **什么条件停手**：死锚计数未降或撞号仍在，停对应任务；判词缺「解封条件」即停，补判词。
- 证明哪几条需求：P20-1「流程不丢」、P20-3「删字不等于精简」。
- 真走一步：`p40-judge` 只读死锚清单与五份判词，能说出「哪三处坏了、修成什么、哪五份不动、谁能解封」。
- 回放钉 sha：对 `dead-anchors.txt`、五份判词算 sha，两批相等。
- 下游角色：`p40-judge`｜不同上下文｜接受动作＝三件结论写进 `judge-review.md`。
- 判据时点：T010 完成之后、收口之前。
- 现场来源：T002／T004／T009／T010 的产物。
- 根本没做：只说「修了」不给前后计数与判词——判不通过。

## 怎么验证？

- **逐份统一命令（R1–R4 的执行时输入）**：`F=<该份路径>; wc -lc "$F"; shasum -a 256 "$F"; grep -o '<a id="[^"]*"' "$F" | sort | uniq -c; npx --no-install vitest run $(grep -rl -F "$F" tests/ | tr '\n' ' ')`。
  无直读测试的份（`spec-analyze` 改前只有 1 个）先按 T006 补测试；回执必须同时记基线 sha 与改后 sha。
- **强制点（P-002）**：每份 `receipt.md` 是该份任务「完成」字段的必需件，也是下一份开工前被读的输入；缺回执或四项读数不全，该份记未完成、下一份不启动。强制点落在 build-code 的任务完成条件与 Phase `Done`，不新增 gate。
- **同一判定器**：每条验收都用 `ORACLE-P20-FOUR-READINGS`（人读协议＋`p40-judge` 角色），
  判定对象是改后真实字节与回执，不是「文件存在」。这个标签在本卡「验收 1–6」逐条可 `grep` 到：
  `grep -c 'ORACLE-P20-FOUR-READINGS' specs/clean-architecture-planning-verify-20261212/phases/P40-skill-prune-30-files.md`。
- **目标 RED**：本 Phase 的「改动前必须失败」由两件承担——①`stage-closeout-skill.test.mjs` 在有人新建
  `skills/stage-close/references/` 时必红（证明 bundle 清单是活门）；②`spec-analyze-section-map.test.mjs` 的坏例
  （把判据换成指针必红）。两件都不依赖具体实现，可先跑。
- **证明上限分两层**：一层是「逐份读数」（字节、锚、测试、复述），能证「没改坏」；二层是「效果」（实际加载 token、成品分数），
  **本 Phase 不测**，按 skill-prune 第 3 步记 `unavailable`，不把字节当效果。
- **开工前四要素**：每条任务卡已写验证层（合同测试）、命令（`npx --no-install vitest run …`）、预期结果（退 0／红数不增）、
  失败条件（新增红、锚断、禁改区被动）。四项缺一即未开工。
- 环境：Node `v24.14.0`；测试跑在 verify worktree；`node --test` 只用于 `tests/contract` 外的 `node:test` 文件，
  `tests/contract/*.test.mjs` 用 vitest（用错 runner 会得到 `No test suite found` 假红，见 P33 卡原句）。

## 下一消费者拿什么继续？

- **交给收口人**：`acceptance/30-receipts/`、`acceptance/anchors/`、`acceptance/tests/`、`acceptance/readback/`、
  `acceptance/defects/` 五组原件，以及「2 条不占分母的交付」（25 死锚修复、撞号修正）与既有红登记。
- **交给 P20 包作者／主会话**：`03-converge.md` 第 7 节的收益对账（≈100–110 KB 与四条原因），
  用于决定下一轮要不要为 `build-prd` 改发布闭包、要不要补 `spec-task` 的新 CLI。
- **不交什么**：不交 spec、不交 AC 终稿、不改 `phases/index.md` 与 `decision-log.md`；这些归主会话单写主。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P40 skill-prune 30 份正文` 节的 `FR-P40-001…003` 与 Appendix A（续）的 `AC-P40-001…006`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `skills/**/SKILL.md`；`workflows/**/SKILL.md`；`workflows/*/skill-deps.yaml`；`skills/*/skill-bundle.json`；`skills/*/references/*`；`workflows/build-code/references/*`；`workflows/make-decision/references/*`；`skills/*/skill-bundle.json`（新 references 登记）；`workflows/build-code/skill-deps.yaml`（`files:` 键）；`workflows/make-decision/references/*`；`tests/contract/*.mjs`（兜底与 2 条新测试）
- **依赖**: P33（唯一前置：skill-prune 回归绿）
- **写序（不当前置）**: 与包 4（P24）／包 8（P28）／包 16（P36）／包 17（P37）同文件写集冲突，串行；按 `phases/index.md`「热文件 → 写序」总表落盘。
- **消费者**: G 组收口人（主会话）
- **gate_cmd**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P40-skill-prune-30-files.md`
- **oracle**: ORACLE-P20-FOUR-READINGS（断言位置=人读协议（本卡「验收 1–6」）＋判者角色 `p40-judge`／`p40-reader`；reads 30 份改后字节与 `acceptance/` 原件；不证实际加载 token 与成品分数）
- **evidence_path**: planned: quality/evidence/converge/P20/acceptance/index.json（其下 30-receipts、anchors、tests、readback、defects 五个子目录与 T001–T010 的具名原件由各任务各自落盘；owner＝p40-judge，恢复＝各任务交回后在该目录建 index.json）
- **STOP**: 新增红 > 0、锚断、禁改区被动、`examples()` 读不到、坏例不红——停该份回 `p40-executor`；
  既有红变化停 T003 回 build-code 方法维护者；`p7:152` 三方互斥停 T002 回 make-decision 方法维护者。
- **覆盖 AC**: AC-P40-001…006（判据在 spec 的 Appendix A（续），编号以 spec「20 包编号对照」为准）；承接 P20-1–P20-4 四条意图，逐条落在本卡「本 Phase 服务哪些需求与意图？」四行。
- **Done**: 前置（不作完成条件）＝开工就绪表 9 条有真实读数、`gate_cmd` 退 0 且 `rows=6`。完成条件（只写效果）＝
  验收 1–6 各有独立判者回件且 `verdict=pass`；30 行回执齐且与 diff 对得上；破锚 0、`method_anchor` 0 破、死锚 0；
  逐份 0 fail（既有红按例外审批：登记＋owner 批准＋集合只缩；判据原句仍在正文）；四份读者复述 5 问齐且与改前语义一致；五份不动判词带解封条件；新 references 全部进 bundle／`files:`。

## 派发预算

- **各次派发做什么**：①写卡阶段：本实例自己调研收敛（已由其派的 10 个只读子代理完成逐份素材）、自己写本卡与 `03-converge.md`、
  自派同源审查 1 份与外源 bundle 1 份（合同 `skills/wh-review/contracts/spec-maker.md`）、派首卡独立回读 1 份与陌生人首步回放 1 份。
  ②执行阶段：按 T001–T010 派开发；每个 Phase 派一次独立审查与一次独立测试（不按任务加派）；验收 1–6 各派 1 名判者。
- **哪一段与谁并行**：写卡阶段与外源 bundle 并行（同批发出、互不看发现）；T002–T010 的写集互斥，可并行，
  但 T001 必须先出样板；与 P4／P8／P16／P17 不并行（同文件）。
- **超过预算写理由**：本 Phase 有 30 个独立交付对象，但只切 10 个任务，不再按文件加派；若某份在实施中发现要拆，
  先回本卡改任务而不是现场加派。
- **审查轮次**：按 `skills/unit-kernel/SKILL.md` R1 与 `skills/wh-review/SKILL.md` 的任务级限制；
  有效审后只做受影响面的定向复验，不重派整卡首审。
- **回读不属于派发预算**：首卡六项回读与陌生人回放按 `skills/phase-maker/SKILL.md` 的「回读契约」单列，不计入本节。

## 补充材料

- 设计正本：`quality/evidence/converge/P20/03-converge.md`（30 块处置、四条保留条件、收益对账）。
- 逐份素材原件：`quality/evidence/converge/P20/notes/`（5 份：stage-close、build-code、batch-big-section、batch-kernel-review-md、batch-rest）。
- 约束与参考：`constraints.md`（C-1–C-6）、`reference-start-build-task.md`（借鉴 3 条／不借鉴 3 条）。
- 意图与接包：`01-intent-gate.md`、`02-intake.md`。
- 审查原件：`review/`（`same-source.md` 同源 14 条、`request.json`＋`quality/reviews/2026-12-13-083-make-decision-detail.json` 外源 24 条、`04-review-and-dispositions.md` 逐条处置与复验）。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；2026-12-15 `close-p40-partials` 已按当前字节重跑 AC-P40-004 的 16 文件直读面并更新该槽位；2026-12-15 `close-p40-5` 已按当前工作树字节重判 001/002/003/005/006（001/002/003/005 为 partial、006 为 pass；P40 提交 `d5c0be51` 的时点判词仍为历史 pass）。`incomplete`/`partial` 的原因与补证方案见各判词和 `quality/evidence/close-p40-5.md`（材料侧说明，不是判词）。

- **AC-P40-001**：partial；2026-12-15 当前字节重判：四条命令可跑，4 活锚、`bundle.files` 两项、测试无新增红成立；`wc` 为 243 行/42,385 B，与 T001 回执 258 行/48,499 B 不一致；当前 26/30 文件已不同于 P40 提交 `d5c0be51`（属实现变了）。P40 时点 pass 保留历史；owner＝P40 执行者/当前 stage-close 重写写主（证据：`quality/evidence/close-p40-5.md`）
- **AC-P40-002**：partial；2026-12-15 当前字节重判：30 行仍在，但当前 diff 是后续重写（11 个“压”均有新增、3 个“不动”均变），合计减量 −465,664 B（≈−454.7 KB）≠ P40 可归因 −79,085 B/设计 ≈100–110 KB；四读数只重算了字节面，16 文件直读 257/257 pass 只是样面。owner＝P40 执行者/当前 30 份重写写主/主会话（证据：`quality/evidence/close-p40-5.md`）
- **AC-P40-003**：partial；2026-12-15 当前字节重判：入站锚目标 253 条中 26 未解析＝25 条材料副本（P40 既有）＋1 条新增（`GLOSSARY.md`→`skills/stage-handoff/SKILL.md#p17-who-reads`，当前 stage-handoff 已无此锚）；产品面死锚 25→0 成立；`steps.json` 运行期解析 72/72（同目录旧口径 58/72，14 个父步骤锚已迁 `flows/complex`）；`verify-structure` PASS。新增 1 破锚→不满足“破锚 0”。owner＝当前 stage-handoff 重写写主/主会话（证据：`quality/evidence/close-p40-5.md`）
- **AC-P40-004**：pass；2026-12-15 当前字节重判：16 文件实跑 257/257 pass、exit 0（含 `acceptance-plan` 94/94，原 `acceptance-plan:513` 既有红现为绿）；覆盖限制：本轮是 close-p40-p28 的 16 文件直读面，未重跑 P40 原始 30 份的 134 文件全量面（证据：`quality/evidence/close-p40-partials/p40-direct-read-tests.output`、`quality/evidence/close-p40-partials.md`）
- **AC-P40-005**：partial；2026-12-15 当前字节重判：4 名新读者（快照 sha 已记）均作答五问（个别子项读不出）；`stage-close`/`spec-analyze` 与改前语义一致；`wh-review` 入口改为 `dispatch-review.mjs --request`、共用十二问/A1–A8 已移出正文；`spec-maker` 步骤 6/7 互换且第 5 步 `git status` 自核被删——2/4 与改前语义不同。owner＝当前 wh-review/spec-maker 重写写主/主会话（证据：`quality/evidence/close-p40-5.md`）
- **AC-P40-006**：pass；2026-12-15 当前字节重检：产品面 25 处死锚 0（25→0）；`build-prd` `stepSection(5)/(6)` 取到真步（类 5/类 6 不占步号）；五份判词（build-plan/build-prd/norm-sync/decision-log/isolated-browser-qa）均在且各含“为什么不动/解封条件/owner”；`ui-stage-build-prd` 3 failed/6 passed（同 P40 既有 3 红）。限制：五份判词是 P40 时点原件，字节依据对当前重写已过期，本次只复核 AC 原文三件；owner＝P40 执行者（如需按当前字节重立判词）（证据：`quality/evidence/close-p40-5.md`）
