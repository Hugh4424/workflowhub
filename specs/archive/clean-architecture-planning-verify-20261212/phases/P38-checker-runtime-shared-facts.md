# Phase P38 — 把第 5/7 步的正控根与 checker/runtime 的共享事实写清

读者：本 Phase 的执行者（run-phase 派来的文档＋代码写者）、独立审查与独立测试、以及下一位要接 `tools/cli/check-stage-steps.mjs` 的包作者。
本卡只写本 Phase 的实现增量；N5 的全局 FR/AC 由主会话并入 `spec.md` 时定稿，本卡不复述。

> 编号说明：设计包名是 P18（上下文包 `quality/evidence/breakdown/package-context-pack.md:781-818` 的 `## P18` 节，按任务根读）。
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P38**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 例外只有一处：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，卡末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`materialRootOwnerGap`（`tools/cli/check-stage-steps.mjs:2619`）与它的唯一调用
  `solutionResearchGateGaps`（`:2656`）；四档共用的派包作者分支在 `DISPATCH_AUTHOR_STEPS`（`:2364`，planning 是 `[5,7]`，normal／small 是 `[4]`，根表是 `[9]`）
  与 `:3104` 取 `authorSteps`、`:3105` 的 `if (card && … authorSteps.includes(selectedStep))`；读缝是 `directionMaterialApi`（`:1553`）。
- 首改路径：`specs/api/contract.md` 第 30 行之后、`## 反例与核对` 之前插入新节
  `## checker 与 runtime 的共享事实`；`tools/cli/check-stage-steps.mjs` 第 3 行注释之后加一行指针，
  再把 `materialRootOwnerGap` 的 7 处字面前缀改成 `boundary` 参数，并在 `:3105` 的分支体内、`const approved` 之前加 planning 守卫后再调它（只改 5/7）。
- 判错动作：`grep -c 'check-stage-steps' specs/api/contract.md` 改动前必须是 `0`（`grep` 退 1），
  改动后必须 `≥1`（退 0）；`node --input-type=module -e` 拿归档根调 `solutionResearchGateGaps`，
  拒绝串必须仍以 `方案调研出口：` 开头（证明研究出口没被改口径）；
  第 5/7 步用归档形状的规划根跑卡，拒绝串必须含 `第 5 步`／`第 7 步` 与**两种根拒绝之一**：
  夹具任务（`task.json` 有 `workspace_root`）→ `材料根不属于当前任务`；遗留任务（无 `workspace_root`）→ `材料根不是 specs/<task_id> 形状`；
  且不再含 `方案调研出口：材料根`。
  判错的两条 argv 原样抄 `quality/evidence/converge/P18/05-readiness.txt` 第二节（任务根＝本任务根，真实材料根＝本任务材料根，
  归档根＝`specs/archive/clean-architecture-legacy-change-20261211`）；第 5/7 步卡片由 T003 的 `ORACLE-P38-ROOT` 跑，不靠手敲。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P18/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 18），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节（结果、非目标、与相邻 Phase 的区别、依据） |
| 本 Phase 服务哪些需求与意图？ | written | N5 一行六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前／后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 11 行 |
| 每个文件由谁改，先做什么？ | written | 三处写入集＋禁止改动＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 三个机器面、两个人读面与五条证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话、P24/P25 与后续接 checker 的作者 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 推导、读数与被否选项在 `quality/evidence/converge/P18/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一个要接 checker 或做第 5/7 步正负对照的人，能从 `specs/api/contract.md` 一页读出
  「哪些导出是运行时合同、每个失败时返回什么」，能用真实任务根或隔离夹具做正控、用归档根做负控，
  并在记录里写出根的四字段；第 5/7 步拒绝串自己点名步骤与根，别人不再把「根不对」误读成「研究出口没过」。
- **非目标**：不改 5/7 步的研究出口与拆包判据；不改 `tools/cli/stage-runtime.mjs`；不新增 gate、字段、
  CLI 参数、登记表或生成器；不列 23 个名单外导出；不动 `GLOSSARY.md`、`docs/architecture/move-map.json`、
  `spec.md`、`phases/index.md`、`decision-log.md`、`specs/archive/**`；
  根判定只对 planning 第 5/7 步生效（`:3105` 分支加 planning 守卫），normal／small／root 的第 4/9 步拒绝串保持旧样。
- **与相邻 Phase 的区别**：P24 管规划第 2–5 步的证据形状与首写门，P25 管第 6–9 步的确认/派发与
  `stage-runtime` 分支；本卡不碰那些判据，只在 5/7 派包分支前加一步材料根归属判定，并把共享事实写进接口合同。
  P29/P30 改需求闸与研究质量；本卡不碰。
- **依据**：
  - 意图与需求：`display:509-519`；`consolidated-42.md:114-123`、总表 `:329`；包 `quality/evidence/breakdown/package-context-pack.md:781-818`（任务根）。
  - 原始观察：`quality/evidence/research/2026-12-12-003-code-state-and-clean-architecture.md:123`（归档根不能做 5/7 步正控）、`:127`（隐式合同）。
  - lead 2026-12-13 派发 brief：P18、Phase P38、不写 spec、不改 index、导出名单只列真实调用的、
    落在 `specs/api/contract.md` 与检查器头注释、不要只写口号。
  - 当前字节（HEAD `55dc65c1`，读数原件 `05-readiness.txt`）：
    `tools/cli/check-stage-steps.mjs` 4766 行／`94ac1411…`；`specs/api/contract.md` 38 行／`4b51712d…`；
    `specs/api/README.md` 13 行／`f9d01c7f…`。
  - 改动前判据读数：`grep -c 'check-stage-steps' specs/api/contract.md` ＝ `0`（退 1）；
    `grep -c 'checker 与 runtime 的共享事实'` ＝ `0`（退 1）；`grep -c '^export '` ＝ `29`、`grep -c '^export function'` ＝ `23`。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。
本包不写 spec；「原句」取调研报告与意图翻译行，用户原话见 `display:519` 的两条报告原句。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N5 | 「做正负对照时不许拿归档材料当正控，只能用真实 `specs/<task_id>` 或隔离夹具，并写明用的哪个根；checker 与 stage-runtime 之间靠『约定俗成』共享的事实，要写出导出名单和失败语义，别再让人读代码猜。」 | `display:510`；`consolidated-42.md:114-123`；包 `:793` | 两件事：把「跑绿了」与「跑绿了但根不对」分开，把口耳相传变成书面名单；落点是合同一页＋5/7 步点名的拒绝串 | `p38-checker-consumer`｜接/改 checker 导出或做第 5/7 步正负对照前｜拿合同新节与 checker 头注释｜看到 6＋7 名单、失败语义、四字段与点名步骤的拒绝串｜不改研究/拆包判据 | T001、T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

| 设计件 | 落到哪条需求 | 具体来源 |
| --- | --- | --- |
| 合同新节的 6 个顶层导出＋7 个成员 | N5 第二半 | `display:513`（checker 合同靠猜）、`:514`（导出名单有书面位置）；`consolidated-42.md:121` |
| 失败语义（返回形态/退出码/TypeError 码） | N5 第二半 | `display:514`（失败语义）、`:515`（别再读代码猜） |
| 正控根判据（形状＋归属） | N5 第一半 | `display:513`（正控根选错）、`:514`（根合规）；`research/003:123` |
| 记录四字段 | N5 第一半 | `display:514`（记录里写着用的哪个根） |
| 5/7 步直接归属判定与「第 N 步」拒绝串 | N5 第一半 | `research/003:123`（5/7 步卡先被材料根挡住）；包 `:787`（守根能力覆盖面不够） |
| 头注释一行指针 | N5 第二半的可发现性 | 包 `:790`（A＋头注释只留指针）；P-001 |
| `specs/api/README.md` 一行导航 | N5 第二半的可发现性 | `specs/api/README.md:3` 的域入口职责；`AGENTS.md` 的「专业规范导航」写处 |
| 新合同测试 | N5 的「可判」与回归 | `skills/wh-review/contracts/spec-maker.md` 的验收可判；内核 R1 的复验要求 |

### 二、删除测试（必答问句）

| 准备保留的件 | 删掉它，哪条原始需求受损 |
| --- | --- |
| 合同里的 6＋7 名单 | N5「写出导出名单」失去唯一正本，调用方只能读代码猜 → 受损 |
| 合同里的失败语义 | N5「失败语义」不成立，调用方无法照它判 → 受损 |
| 合同里的正控根判据 | N5「不许拿归档材料当正控」没有可判条件 → 受损 |
| 记录四字段 | N5「记录里写着用的哪个根」不可判 → 受损 |
| 5/7 步直接归属判定 | 归档根被拒时仍归因到第 3 步，N5 的「正控根」在 5/7 步没有名字 → 受损 |
| 头注释一行指针 | 只损可发现性，不损需求本身；保留它是包 `:790` 的明确处置 → 保留，不计入需求 |
| `specs/api/README.md` 一行 | 同上；接口域 owner 若反对可撤，不影响名单与四字段 → 保留为导航 |
| 新合同测试 | 回归失守：5/7 分支或研究出口前缀被后续 Phase 改掉时无人发现 → 保留 |
| 「不列 23 个名单外导出」这句说明 | 删掉不影响需求；保留只为记录被否做法 → 不是设计件（记录） |

### 三、派发前先做内部调研

- **已有什么**：
  - `materialRootOwnerGap`（`:2619`）已能判形状、`workspace_root` 精确匹配与遗留任务的 Git common dir；
  - `DISPATCH_AUTHOR_STEPS`（`:2364`）已把规划 5/7 步收进同一分支（`:3104`）；
  - `solutionResearchGateGaps`（`:2649`）已在读 decision-log 前调归属判定（`:2656`）；
  - `directionMaterialApi`（`:1553`）已是 `run-checks`／`spec-plan` 的唯一读缝；
  - 隔离夹具样板（`tests/e2e/stage-runtime-five-stage-e2e.test.mjs:643-705`）已能造 planning 级临时任务；
  - 5/7 步既有断言（`tests/contract/task-breakdown-wiring.test.mjs:680-700`）已锁「拆包未成形时给派包前置」。
- **缺什么**：名单、失败语义、正控根规则、四字段、5/7 步点名的拒绝串（逐条对 N5，见第一节表）。
- **为什么不能复用**：
  - 现有归属判定不能直接当 5/7 步的判据：它的消息前缀写死「方案调研出口」，读者无法归因；
  - 现有一个 `directionMaterialApi` 不能当合同：它没有说明哪些成员是公共面、失败返回什么；
  - e2e 夹具只服务保存，不含「正控记录四字段」；记录规则仍需写进合同。

### 四、明令禁止的形态

- 在 checker 头注释复制名单或失败语义（第二份正本）。
- 把 29 个导出全列进合同（配额化，改测试缝也要动合同）。
- 为让合同可机读而新增生成器、schema、常数表或检查器。
- 把材料根归属做成新 gate、新 CLI 参数或新登记表。
- 把 `specs/archive/**` 写成「也可以当正控」或「归档件字节真实即合规」。
- 改 5/7 步的研究出口与拆包判据来「顺手统一」。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `specs/api/contract.md` 新节 | N5（`display:510`；`consolidated-42.md:114`） | 删掉则名单/失败语义/正控根都无正本 | 保留 |
| 同节的正控根四字段 | N5（`display:514`） | 删掉则「写明哪个根」不可判 | 保留 |
| `specs/api/README.md` 一行 | N5 的可发现性（`display:514`） | 删掉只损导航，不损需求 | 保留（导航，非规则） |
| `tools/cli/check-stage-steps.mjs` 头注释一行 | 包 `:790` 的处置（A＋指针） | 删掉只损代码读者到合同的通道 | 保留（导航） |
| `materialRootOwnerGap` 的 `boundary` 参数 | `research/003:123`（5/7 步点名） | 删掉则 5/7 步拒绝串仍归因第 3 步 | 保留 |
| 5/7 分支先判归属 | N5 第一半 | 删掉则归档根仍只经研究出口被拒 | 保留 |
| `tests/contract/material-root-positive-control.test.mjs` | N5 的可判与回归 | 删掉则 5/7 点名与旧前缀无自动证据 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：`specs/api/contract.md` 有一节能让读者复算出「运行时只调 6 个顶层导出＋7 个成员」并读出失败语义与正控根四字段；
  `check-stage-steps.mjs` 的 5/7 步卡对不合规根给出「第 N 步」＋两种根拒绝之一（`材料根不属于当前任务`／`材料根不是 specs/<task_id> 形状`），研究出口的旧拒绝串文本不变；
  一条新合同测试同时锁这两面。
  对应原问题/FR：N5；草案 FR-N5-001…05。
- **非目标**：不改 5/7 门的研究/拆包判据；不改 `stage-runtime`；不新增 gate、字段、CLI 参数、登记表、生成器；
  根判定只对 planning 第 5/7 步生效（`:3105` 分支加 planning 守卫），normal／small／root 的第 4/9 步拒绝串保持旧样；
  不列 23 个名单外导出；不动 `GLOSSARY.md`、`move-map.json`、`spec.md`、`phases/index.md`、`decision-log.md`、归档。
- **改动前**：合同 0 次提 checker；5/7 步的归档根拒绝串写「方案调研出口」；正控记录没有四字段；名单与失败语义只能读代码。
- **改动后**：合同一节＋API 入口一行；5/7 步拒绝串点名步骤与根；研究出口旧串不变；记录四字段有唯一写法；新测试锁回归。
- **与相邻 Phase 的边界**：P24/P25 交来的是 planning 第 2–9 步的判据与 `stage-runtime` 分支，本卡只在其后加材料根归属与合同；
  本卡交给后续接 checker 的作者的是名单、失败语义和正控根规则。
- **主要风险**：5/7 分支改动打断既有「派包前置」断言。**替代走法**：只改消息不改分支（在现有 `dispatchGaps` 前拼一句「第 N 步」），
  代价是归属判定仍由研究出口带进来，研究出口一改就静默丢失；所以选「先判根、根不过短路」。
- **下一步**：主会话并入 N5 的 FR/AC 后，run-phase 按 T001→T002→T003 执行；独立审查按本卡验收节派。
- **动手前必读**：`specs/api/contract.md:1-38`、`specs/api/README.md:1-13`、`tools/cli/check-stage-steps.mjs:1-120`、`:2619-2660`、`:3096-3120`、
  `tools/cli/stage-runtime.mjs:3`、`:1420-1435`、`:2828-2850`、`tools/cli/run-checks.mjs:380-440`、`:1260-1370`、
  `skills/decision-maker/scripts/dispatch.mjs:1-10`、`:685-700`、`skills/spec-plan/scripts/build-decision-baseline.mjs:360-440`、
  `tests/e2e/stage-runtime-five-stage-e2e.test.mjs:613-705`、`tests/contract/task-breakdown-wiring.test.mjs:680-700`。
- **未决事实**：① 返回对象的逐字段是否写进合同——本卡只写调用方要判的形态，逐字段归实现（owner＝checker owner，最晚时点＝交卡时）；
  ② `specs/api/README.md` 一行是否算域规则——本卡按导航行处理（owner＝接口域 owner，最晚时点＝并入索引时，可撤）；
  ③ 记录四字段的长期判者——已按「下一个 Phase 的验收判者接收前先读」写成接收规则（`FR-N5-003`），维护 owner＝接口域 owner；
  若 lead 要改回集中判，最晚时点＝并入索引时。

### 开工就绪表

开发开工前只跑一次这张表；期望与读数都来自 `05-readiness.txt`（写卡前 2026-12-13，HEAD `55dc65c1`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-068-readiness-p38-1.output` | 机器 | P38 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-069-readiness-p38-2.output` | 机器 | P38 执行者 |
| `wc -l tools/cli/check-stage-steps.mjs specs/api/contract.md specs/api/README.md` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `shasum -a 256 tools/cli/check-stage-steps.mjs specs/api/contract.md specs/api/README.md` | 0 | `quality/tests/2026-12-13-070-readiness-p38-4.output` | 机器 | P38 执行者 |
| `grep -c '^export ' tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -c '^export function' tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -c 'check-stage-steps' specs/api/contract.md` | 1 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -c 'checker 与 runtime 的共享事实' specs/api/contract.md` | 1 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -rn 'check-stage-steps.mjs' --include=*.mjs tools/cli/stage-runtime.mjs tools/cli/run-checks.mjs skills/decision-maker/scripts/dispatch.mjs skills/spec-plan/scripts/build-decision-baseline.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -n 'materialRootOwnerGap' tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -n 'DISPATCH_AUTHOR_STEPS' tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -c 'directionMaterialApi' tools/cli/check-stage-steps.mjs tools/cli/run-checks.mjs skills/spec-plan/scripts/build-decision-baseline.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `grep -c '材料根不属于当前任务' tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `test -f tests/contract/material-root-positive-control.test.mjs` | 1 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `test -f specs/api/contract.md` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |
| `git status --short` | 0 | `quality/tests/2026-12-13-071-readiness-p38.json` | 人判 | P38 执行者 |

## 这一 Phase 给谁用，什么时候用？

`p38-checker-consumer`｜在要接/改 checker 导出、或要给第 5/7 步做正负对照之前｜拿 `specs/api/contract.md` 的「checker 与 runtime 的共享事实」一节与 `check-stage-steps.mjs` 头注释的那行指针｜看到 6＋7 名单、失败语义、正控根四字段，以及带「第 N 步」的拒绝串｜不改研究出口与拆包判据。

限制两条：① 本卡只写调用方要判的返回形态，不逐个字段解释内部对象；② 记录四字段是文档判据，不是机器门，缺字段由独立判者判不过，不由检查器拦。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| 任务根 `quality/evidence/breakdown/package-context-pack.md:781-818` | P18 的包定义、现状、方案方向、验证与风险、交付 | 写卡前 |
| 任务根 `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:509-519` | N5 四件、原句、依赖 | 写卡前 |
| 任务根 `quality/evidence/requirements/consolidated-42.md:114-123` | 大白话含义、来源两条、落点现状、三条歧义 | 写卡前 |
| 任务根 `quality/evidence/research/2026-12-12-003-code-state-and-clean-architecture.md:123`、`:127` | 正控根与隐式合同的原始观察 | 写卡前 |
| `specs/api/contract.md` 全文 38 行 | 现有节序、语气、合同正本写法；新节插在第 30 行后 | T001 前 |
| `specs/api/README.md` 全文 13 行 | 五列表列名与「靠什么强制」取值；新行插在第 9 行后（`真实consumer与接缝` 行之后） | T001 前 |
| `tools/cli/check-stage-steps.mjs:1-40` | 头注释、import 与其后注释；指针插在第 3 行后 | T002 前 |
| 同文件 `:2619-2647` | `materialRootOwnerGap` 的 7 处消息与三种归属分支 | T003 前 |
| 同文件 `:3096-3120` | 5/7 步派包分支与既有 `派包前置未成立` 串 | T003 前 |
| `tests/e2e/stage-runtime-five-stage-e2e.test.mjs:613-705` | 隔离夹具：`planningDecisionLog` 的级别行、`createTask`／`initializeTaskStore`、临时 storage 与 worktree | T003 前 |
| `tests/contract/task-breakdown-wiring.test.mjs:680-700` | 既有 5/7 步「派包前置」断言；新改动不许打断 | T003 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/material-root-positive-control.test.mjs`（合同测试：正控、负控、旧前缀、头注释）。
- **修改**：`specs/api/contract.md`（新节）、`specs/api/README.md`（一行导航）、`tools/cli/check-stage-steps.mjs`（头注释＋`boundary` 参数＋5/7 分支）。
- **禁止改动**：`tools/cli/check-requirements-table.mjs`（lead 当前未提交改动，`git status` 已见 `M`）；
  `tools/cli/stage-runtime.mjs`（P24/P25 写集，本卡无需改）；`tools/cli/run-checks.mjs`（只读消费方，名单已覆盖）；
  `skills/**`、`workflows/**`（会命中 skill-prune 候选，且不是 N5 落点）；`specs/archive/**`、`spec.md`、
  `phases/index.md`、`decision-log.md`、`GLOSSARY.md`、`docs/architecture/move-map.json`（历史、正本、索引与登记不在本包写集）。

逐文件责任：

| 路径 | 本卡改动 | 唯一 writer | 后续 consumer | 依赖 |
| --- | --- | --- | --- | --- |
| `specs/api/contract.md` | 第 30 行后插入 `## checker 与 runtime 的共享事实`：6＋7 名单＋失败语义＋正控根四字段＋复算命令 | `p38-contract-author` | T002/T003 的指针与测试；后续接 checker 的作者 | 无 |
| `specs/api/README.md` | 第 9 行后加一行导航（指向新节） | 同上（同一 writer 串行） | 接口域读者 | T001 的节已存在 |
| `tools/cli/check-stage-steps.mjs` | 头注释一行指针；`materialRootOwnerGap` 加 `boundary`；5/7 分支先判根 | `p38-checker-author` | T003 的测试；run-checks/stage-runtime 的现有调用 | T001；T002 先改头注释，T003 同一 writer 续改 |
| `tests/contract/material-root-positive-control.test.mjs` | 新建：正控（隔离夹具）、负控（归档形状规划根）、旧前缀、头注释 | 同上（T003 内） | 验收 3、4 与后续回归 | T003 的代码改动（先写测试出 RED） |

- **读集**：上节锚点表 11 行；只读，不写。
- **定序写主**：`contract.md` 与 `README.md` 由一位 writer 顺序写；`check-stage-steps.mjs` 由另一位 writer 持笔，
  T002 头注释先落、T003 同文件续改，后写者开工前重读前写者当前字节；两份测试与代码在同一任务内由同一 writer 完成。
  `check-requirements-table.mjs` 有 lead 未提交改动，本卡任何 writer 不得碰；冲突时停手找 lead。
- **接口符号清单**：`materialRootOwnerGap`（私有，新增 `boundary` 参数）、`DISPATCH_AUTHOR_STEPS`（只读）、
  `solutionResearchGateGaps`（调用方，不改签名）、`directionMaterialApi`（只读，不改返回）、`runStageStepsCheck`（只读）。
- **合并责任**：T001/T002/T003 由同一位 Phase 执行者串行落盘；审查 findings 回该执行者；冲突回 lead。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：把运行时真实调用的导出、失败语义与正控根写进接口合同

为什么做：接 checker 的人今天只能读 4766 行代码猜「哪些导出算公共面、失败返回什么」；做正负对照的人没有一处能查到「正控只许真实根或隔离夹具」。
不写这一节，N5 的第二半没有落点，第一半的「根合规」也没有可判条件。
谁在什么时候用：`p38-checker-consumer`｜接/改 checker 导出或做 5/7 步正负对照前｜`specs/api/contract.md` 与 `specs/api/README.md`｜看到名单、失败形态、四字段与复算命令｜不改研究出口与拆包判据。
交付什么：合同新增一节，含 6 个顶层导出——`solutionResearchGateGaps`、`breakdownArtifactCheck`、`formalIntentChanges`、
`firstCardInput`、`runStageStepsCheck`、`directionMaterialApi`——与 `directionMaterialApi` 的 7 个生产成员——
`convergencePointerRefs`、`coldReadGaps`、`fiveMaterialDeclarationGaps`、`fiveMaterialHeading`、
`convergenceChecklistGaps`、`gapFailureCode`、`convergenceExitCode`（逐项真实调用点与返回/失败）；
失败语义必须逐个覆盖 13 项，至少写清：`breakdownArtifactCheck` 返回 `{gaps, sections, readout}`（`gaps` 是 `string[]`、`readout` 只作人读）、
`runStageStepsCheck` 返回报告对象（`errors`／`step_gate`；缺证据记 gap 不抛；定义不可读记 `definition:'unavailable'`）、
`fiveMaterialHeading` 是固定串 `五件同包原件`（不是函数、无失败分支）；再写四个 CLI 退出码、两个 `TypeError` 码、
正控根判据与记录四字段（含「下一 Phase 验收判者接收前先读记录」的接收规则）、名单口径与复算命令；API 域入口加一行导航。
失败信号：名单列了测试缝或全 29 个；头注释/README 复制整份名单；正控根规则写成口号（没有形状、归属或字段）。
不做什么：不改合同其它节；不新增文件、字段、检查器；不把 `specs/archive/**` 写成可当正控。
前置：无（合同现有 38 行已读）。
怎么做：先读 `specs/api/contract.md:28-34` 与 `specs/api/README.md:8-13`；在第 30 行后插入新节，节内先名单表（6 行顶层＋7 行成员，名字逐字取上格），
再失败语义（按返回形态分组），再正控根（形状／归属／四字段／归档根只作负控），最后复算命令；
节内只写复算命令，不写 HEAD 哈希或读数（合同页 `:26` 明写「本页不保存跨任务指纹」）；
README 第 9 行（`真实consumer与接缝` 行）之后加一行，指向 `contract.md#checker-与-runtime-的共享事实`，保持与正文节序一致。
怎么验收：验收 1、验收 2。
证据：`quality/evidence/build-code/P38/acceptance/AC-P38-001/` 与 `AC-P38-002/`。
下游（含何时停）：T002/T003 读这一节的锚点与名字；锚点写不出或名单复算不出 4 个 import 文件即停 T001，不改名单口径。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: CARD-T007（原任务卡）＋PRD-N5（`display:513-514`；`consolidated-42.md:114-121`）；草案 FR-N5-001、FR-N5-002、FR-N5-003；AC-P38-001、AC-P38-002；spec FR：FR-P38-001；本卡验收 1、2
- **输入**: `specs/api/contract.md:28-34`；`specs/api/README.md:8-13`；`05-readiness.txt` 第 9 条（4 个生产 import 文件、7 行）与第 5、6 条（29／23）
- **文件 / 符号**: `specs/api/contract.md`（新节，第 30 行后）；`specs/api/README.md`（第 9 行后一行）；符号：`solutionResearchGateGaps`、`breakdownArtifactCheck`、`formalIntentChanges`、`firstCardInput`、`runStageStepsCheck`、`directionMaterialApi` 及 7 个成员
- **动作**: 读现有两文件 → 插入新节（名单表→失败语义→正控根→复算命令）→ 加 README 导航行 → 逐项核对调用点行号 → 留 `grep` 与 `shasum` 读数
- **使用场景**: `p38-checker-consumer`｜接/改 checker 或做 5/7 正负对照前｜`specs/api/contract.md` 新节与 `specs/api/README.md`｜看到 6＋7 名单、失败形态、四字段与复算命令｜不改研究出口与拆包判据
- **输出 / 失败**: 输出新节与一行导航；失败是名单含测试缝、复制到第二处、正控根没有形状/归属/字段
- **边界 / 禁止改动**: 合同其它节、`specs/api/README.md` 其余行、`tools/cli/**`、`skills/**`、`workflows/**`、`spec.md`、索引、决策日志、归档
- **依赖**: none
- **测试层级 / 技能**: 文档＋合同复算；主技能 `skills/material-writing/SKILL.md`；测试面＝验收 1 的复算命令
- **场景 / 夹具或服务**: 正常用例＝本任务材料根与 4 个生产 import 文件；反向用例＝把测试缝（如 `pageTriggerGapFor`）写进名单（除 checker 自身外的生产 import 为零调用，必须判失败）
- **RED/GREEN 门禁命令**: `node -e "const s=require('fs').readFileSync('specs/api/contract.md','utf8');process.exit(s.includes('checker 与 runtime 的共享事实')?0:1)"`（必红反例：节标题少一个字即退 1）
- **预期退出码**: RED 1（改动前输出 `0`）；GREEN 0（输出 `≥1`）
- **RED 目标失败**: ORACLE-P38-CONTRACT — 断言：改动前合同没有该节且 `grep -c 'check-stage-steps'` 为 `0`（expected 非零／失败）；若已 ≥1 停手重核
- **GREEN 判定器**: ORACLE-P38-CONTRACT — 新节在场、6＋7 项各有调用点、名单口径与四字段可读；断言位置=本卡（人读协议）＋`p38-ac1-judge`
- **证据**: `quality/evidence/build-code/P38/acceptance/AC-P38-001/contract-readback.md`、`…/AC-P38-002/readback.md`
- **覆盖上限**: 只证明名单与失败语义可读、可复算；不证明每个返回字段都被解释，也不证明读者会按它写代码
- **停止 / 恢复**: 复算不出 4 个 import 文件或名单与调用点对不上即停 T001；不改口径绕过，回 `05-readiness.txt` 第 9 条重核
- **完成**: 前置＝开工就绪表读数在场；完成条件＝新节与 README 行在场、6＋7 项各能打开调用点、复算命令与读数在节内、`markdownlint` 0 error、`git status` 只出现本任务两文件

### 任务 2：让检查器头注释只留一行指针，并把过期描述改准

为什么做：头注释第一句写「Report-only consumer…」，与它实际做的具名步门与材料根归属判定不符；合同读者与代码读者之间也没有通道。
不修，读者会以为这个文件只产报告，或者把头注释当第二份合同。
谁在什么时候用：`p38-checker-maintainer`｜读到 checker 头或改导出前｜`tools/cli/check-stage-steps.mjs` 前 4 行｜看到一行合同锚点与准确的首句｜不复制名单。
交付什么：首行注释改成「步门判定＋报告」的准确描述；第 3 行后加一行 `// Runtime-facing exports and failure semantics: specs/api/contract.md#checker-与-runtime-的共享事实 (single source; do not copy).`
失败信号：复制名单或失败语义；指针指向不存在的锚；改到 import 或运行代码。
不做什么：不改 import、不改任何函数、不在头注释写符号清单。
前置：T001（锚点已存在）。
怎么做：读第 1–4 行；改首句；插指针；`grep -c 'checker-与-runtime-的共享事实'` 与 `grep -c 'directionMaterialApi'`（前 40 行）各跑一次。
怎么验收：验收 4。
证据：`quality/evidence/build-code/P38/acceptance/AC-P38-004/header.txt`。
下游（含何时停）：T003 在同一文件续改；指针指不到合同新节即停 T002，不改锚点绕过。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: CARD-T007＋PRD-N5（`display:514`）；包 `:790`（A＋头注释只留指针）；草案 FR-N5-005；AC-P38-004；spec FR：FR-P38-002；本卡验收 4
- **输入**: `tools/cli/check-stage-steps.mjs:1-4`；T001 的新节锚点
- **文件 / 符号**: 符号：文件头注释首句与 `Runtime-facing exports` 指针行；`tools/cli/check-stage-steps.mjs` 第 1–4 行；不碰 import 与函数符号
- **动作**: 改正首句 → 第 3 行后加一行指针 → 跑两条 `grep` → 留输出
- **使用场景**: `p38-checker-maintainer`｜读到 checker 头或改导出前｜`tools/cli/check-stage-steps.mjs` 前 4 行｜看到一行锚点与准确首句｜不复制名单
- **输出 / 失败**: 输出两行注释；失败是指针锚不存在、复制名单、或改到 import
- **边界 / 禁止改动**: 第 5 行起的 import 与正文；其它文件
- **依赖**: T001
- **测试层级 / 技能**: 纯注释＋`grep` 复核；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常用例＝第 1–4 行；反向用例＝把 `directionMaterialApi` 写进前 40 行（必须被 `grep` 判失败）
- **RED/GREEN 门禁命令**: `node -e "const s=require('fs').readFileSync('tools/cli/check-stage-steps.mjs','utf8').split(String.fromCharCode(10)).slice(0,40).join(String.fromCharCode(10));process.exit(s.includes('contract.md#checker-与-runtime-的共享事实')&&!s.includes('directionMaterialApi')?0:1)"`（必红反例：锚点少一个连字符或前 40 行多一个符号名即退 1）
- **预期退出码**: RED 1（改动前输出 `0`）；GREEN 0（输出 `1`）
- **RED 目标失败**: ORACLE-P38-HEADER — 断言：改动前头 40 行没有合同锚点（expected 非零／失败）；若已有停手重核
- **GREEN 判定器**: ORACLE-P38-HEADER — 前 40 行恰有 1 行锚点、无名单成员名、首句与行为一致；断言位置=`tests/contract/material-root-positive-control.test.mjs` 的 `ORACLE-P38-HEADER`
- **证据**: `quality/evidence/build-code/P38/acceptance/AC-P38-004/header.txt`
- **覆盖上限**: 只证明指针在场且未复制；不证明读者会沿指针去读合同
- **停止 / 恢复**: 锚点打不开即停 T002；不改合同节名去迁就注释
- **完成**: 前置＝T001 完成；完成条件＝首句准确、1 行锚点、前 40 行无名单成员、`eslint`／`node --check` 对该文件无语法错

### 任务 3：让第 5/7 步卡自己点名材料根，并用一条测试锁住正负对照

为什么做：归档根今天在 5/7 步会被拒，但拒绝串写「方案调研出口」，读者无法把「根不对」与「研究出口没过」分开；N5 要求正控根在 5/7 步有自己的名字。
谁在什么时候用：`p38-planning-gate-runner`｜规划第 5 步展示或第 7 步派包前｜隔离规划夹具或归档根＋`check-stage-steps.mjs --step=5/7 --card`｜看到「第 N 步：材料根不属于当前任务」或正常「派包前置」｜不改研究/拆包判据。
交付什么：`materialRootOwnerGap` 加 `boundary` 参数（默认 `'方案调研出口'`，研究出口 7 类消息文本不变）；
`:3105` 分支只在 planning 来源（`source === 'workflows/make-decision/flows/planning/steps.json'`）时先判根，根不过即用根专属消息短路；
normal／small／root 的 4/9 步走原逻辑；
新测试用隔离夹具做正控（先断言 level=planning 与 planning 步骤表）、归档形状规划根做负控，并断言研究出口两类前缀不变、
头注释只留指针、合同 13 项与生产实际 import 集合双向相等。
失败信号：研究出口的 7 处消息被改得与今天不同；5/7 分支在根不合规时仍报「方案出口」；测试用归档根当正控。
不做什么：不改 5/7 门的研究/拆包判据；不改 `stage-runtime`；不新增 gate 或 CLI 参数；不改名单外导出。
前置：T001、T002（同一合同锚点与头注释已在位）。
怎么做：先写测试（隔离夹具：临时 storage＋`createTask`＋`initializeTaskStore`＋临时 worktree 的 `specs/<task_id>`；级别行 `用户选择：规划`＋紧随可读 `原 ref`，用 `runFinalChainCheck(...).level.value === 'planning'` 先断言）→ 跑一次拿目标 RED →
给 `materialRootOwnerGap` 加 `boundary` 并把 7 处字面前缀改成 `${boundary}：` →
在 `:3105` 分支体内、`const approved` 之前加 planning 守卫（`source === 'workflows/make-decision/flows/planning/steps.json'`）再调它（仅当 `materialRoot` 是非空字符串）；
根不过时推 `派包前置未成立：第 ${selectedStep} 步：${ownerGap}；材料根必须是本任务的 specs/<task_id> 或隔离夹具`，不再调用研究出口与拆包 → 跑 GREEN。
测试另读合同新节与 4 个生产 import 文件，做 13 项双向相等。
怎么验收：验收 3。
证据：`quality/evidence/build-code/P38/acceptance/AC-P38-003/`（RED／GREEN 命令、退出码、原输出、正负对照记录四字段）。
下游（含何时停）：后续接 checker 的作者拿 `boundary` 默认值与 5/7 拒绝串；任一既有 H1 断言变红即停 T003，回分支改法，不改既有断言。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: CARD-T007＋PRD-N5（`display:513`；`research/003:123`；包 `:787`）；草案 FR-N5-003、FR-N5-004；AC-P38-003；spec FR：FR-P38-003、FR-P38-004；本卡验收 3
- **输入**: `check-stage-steps.mjs:2619-2647`、`:3096-3120`；`05-readiness.txt` 第 10、11、13 条；`tests/e2e/stage-runtime-five-stage-e2e.test.mjs:613-705`；`tests/contract/task-breakdown-wiring.test.mjs:680-700`
- **文件 / 符号**: 符号：`materialRootOwnerGap`、`DISPATCH_AUTHOR_STEPS`、`ORACLE-P38-ROOT`；文件：`tools/cli/check-stage-steps.mjs`（7 处消息＋`boundary`；`:3105` 分支）、`tests/contract/material-root-positive-control.test.mjs`（新建）
- **动作**: 先写测试并跑 RED → 加 `boundary` 并替换 7 处前缀 → `:3105` 分支加 planning 守卫后先判根（`materialRoot` 非空才判，空则落回既有「材料根未取得」；根不过用根专属消息短路）→ 跑 GREEN → 跑既有 `task-breakdown-wiring` 的 H1 段（四档 author 步）
- **使用场景**: `p38-planning-gate-runner`｜第 5/7 步展示或派包前｜隔离规划夹具或归档根＋`--step=5/7 --card`｜看到点名步骤的拒绝串或正常派包前置｜不改研究/拆包判据
- **输出 / 失败**: 输出新拒绝串与测试；失败是研究出口旧串被改、5/7 仍报「方案出口」、或测试把归档根当正控
- **边界 / 禁止改动**: `stage-runtime.mjs`、`run-checks.mjs`、`skills/**`、`workflows/**`、5/7 门的研究与拆包判据、既有测试文件
- **依赖**: T001、T002
- **测试层级 / 技能**: 合同测试（vitest）＋既有 node:test 回归；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 正常用例＝隔离规划夹具（真实 `specs/<task_id>`）；反向用例＝同形状但位于 `specs/archive/` 的规划根；清理在 `finally` 删临时根
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/material-root-positive-control.test.mjs`
- **预期退出码**: RED nonzero（目标断言：5/7 拒绝串不含「第 N 步」或仍含「方案调研出口：材料根」）；GREEN 0
- **RED 目标失败**: ORACLE-P38-ROOT — 断言：改动前归档形状规划根的输出（stdout+stderr）**含** `方案调研出口：材料根`、**不含** `第 5 步：材料根`（expected 非零／失败）；若已反过来停手重核
- **GREEN 判定器**: ORACLE-P38-ROOT — 正控（隔离夹具，level=planning）在 5/7 出现「派包前置」且不出现两种根拒绝；负控（归档形状规划根）exit 非零，输出（stdout+stderr）含 `第 N 步：材料根`（后接 `不属于当前任务` 或 `不是 specs/<task_id> 形状`）、
  不含 `方案调研出口：材料根`、不含 `研究出口未过`；`solutionResearchGateGaps` 对归档根仍以「方案调研出口：」开头（`ORACLE-P38-PREFIX`）；合同 13 项与生产实际 import 集合双向相等（`ORACLE-P38-LIST`）；头注释只留指针（`ORACLE-P38-HEADER`）；断言位置=`tests/contract/material-root-positive-control.test.mjs`
- **证据**: `quality/evidence/build-code/P38/acceptance/AC-P38-003/`（RED/GREEN 原件、`control-record.md` 四字段）
- **覆盖上限**: 只证明 planning 5/7 分支的归属判定与旧前缀不变；normal／small／root 的 4/9 步只由 planning 守卫保证旧样，未逐一实跑；不证明真实归档任务（非规划级）也会走 5/7 分支，不证明记录四字段的长期维护
- **停止 / 恢复**: 既有 H1 变红即停，回分支改法（不动既有断言）；研究出口旧串变化即回退 7 处前缀；测试夹具级别读不到 planning 即停，按 e2e 的 `planningDecisionLog` 重写级别行
- **完成**: 前置＝T001、T002 完成；完成条件＝新测试 GREEN、既有 H1 仍过、正负对照记录四字段齐、`node --check` 与 `git diff --stat` 只出现写集

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡改的是合同与一个判定位，所以「真实产物」是改完的合同字节、5/7 步的真实拒绝串与一份正负对照记录。

### 验收 1：AC-P38-001 名单可复算

- **怎么验**：`p38-ac1-judge`（未参与写卡的独立子代理）只读合同新节，按节内复算命令逐项核：
  6 个顶层导出与 7 个成员各能打开到所写调用点；用
  `grep -rn "^import .*check-stage-steps\|await import(.*check-stage-steps" --include=*.mjs tools runtime skills`
  重算生产 import 文件集合（期望 4 个文件、7 行）；按 `03-converge.md` 的 29 行分类逐一复算，
  把「合同 13 项」与「生产实际调用符号集合」做双向相等；名单外导出（29−6＝23；其中 3 个同时是 7 成员、只对顶层 import 零命中）逐个在生产目录（**除 `tools/cli/check-stage-steps.mjs` 自身外**）
  做 `grep -rn "^import .*<符号>\|await import(.*<符号>" --include=*.mjs tools runtime skills | grep -v 'tools/cli/check-stage-steps.mjs'`，期望 0 行（不抽查）。
- **测试数据从哪来**：合同新节当前字节（`shasum -a 256` 记录）；4 个生产文件的当前字节；`05-readiness.txt` 第 9 条。
- **怎样算通过**：6＋7 项逐项有调用点且能打开；生产 import 只有 4 个文件；13 项与生产实际集合双向相等；
  名单外导出生产零调用（29−6＝23：3 个成员只对顶层 import 零命中；其余 20 个 import 与成员解构零命中）；名单没有测试缝；节内复算命令与读数与本次重算一致。
  下游 `p38-ac1-judge` 接受动作＝在 `contract-readback.md` 末抄下 4 个文件名、13/13 集合相等与 29−6 口径的零调用。
- **证据是哪一份**：`quality/evidence/build-code/P38/acceptance/AC-P38-001/contract-readback.md`、`recompute.txt`。
- **谁判**：未参与实现的独立子代理 `p38-ac1-judge`。
- **什么条件停手**：任一调用点打不开、生产 import 多于 4 个文件、名单外导出有生产调用——任一出现停 T001，不把名单改成「全部导出」绕过。
- 证明哪几条需求：N5；AC-P38-001。
- 真走一步：读者从合同新节能重算出「运行时只调 6 个顶层导出」，并指到 `stage-runtime.mjs:3` 这一行。
- 回放钉 sha：回放与交付两批对 `specs/api/contract.md` 各算 `shasum -a 256`，两批相等。
- 下游角色：`p38-ac1-judge`｜与写卡者不同上下文｜接受动作＝把重算读数抄进 `recompute.txt`。
- 判据时点：T001 完成之后、交主会话之前。
- 现场来源：本阶段 T001 的合同新节。

### 验收 2：AC-P38-002 失败语义可判

- **怎么验**：`p38-ac2-judge`（未参与写卡的独立子代理）只读合同新节，按 13 项名单逐项答返回/失败形态；
  再答四问：① `string[]` 空数组是什么意思？② `firstCardInput` 的 `present:false` 与 `gaps` 分别什么时候出现？
  ③ CLI 四个退出码各是什么？④ `convergenceExitCode` 的两个 `TypeError` 码怎么触发？
  并真跑两次 `node --input-type=module -e`：传非数组、传未注册码，各拿一个 `TypeError.code`。
- **测试数据从哪来**：合同新节；`tools/cli/check-stage-steps.mjs` 的 `:1149`（两个 `TypeError` 码）与
  `:4602-4615`、`:4722-4724`（四个进程退出码）；两次 `node -e` 的原输出。
- **怎样算通过**：四问答对；两个 `TypeError.code` 实跑为 `GAP_CODES_INVALID` 与 `GAP_CODE_UNREGISTERED`；
  读者能说出「空数组不等于通过」「`UNCLASSIFIED` 只记录不拦」。下游 `p38-ac2-judge` 接受动作＝把两个码抄进 `readback.md` 末。
- **证据是哪一份**：`quality/evidence/build-code/P38/acceptance/AC-P38-002/readback.md`、`typeerror.txt`。
- **谁判**：未参与实现的独立子代理 `p38-ac2-judge`。
- **什么条件停手**：任一问在合同里答不出，停 T001 补那一句；或两个码实跑不符（先核合同写的是不是代码真实行为）。
- 证明哪几条需求：N5；AC-P38-002。
- 真走一步：读者只读合同新节能说出「空数组不是通过」，并复跑两个 `TypeError`。
- 回放钉 sha：两批对合同算 sha，相等。
- 下游角色：`p38-ac2-judge`｜不同上下文｜接受动作＝两个码抄进 `readback.md`。
- 判据时点：T001 完成之后、T003 之前。
- 现场来源：本阶段 T001 的失败语义段。

### 验收 3：AC-P38-003 第 5/7 步正负对照与记录四字段

- **怎么验**：`p38-gate-runner`（未参与实现的执行者）在 T003 完成后：
  ① 用隔离夹具（临时 storage、`createTask`、`initializeTaskStore`、临时 worktree 里的本任务材料根、级别行 `用户选择：规划`＋可读 `原 ref`）跑
  `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=5 --card --task-path=<夹具> --material-root=<夹具材料根> --commit=<夹具 HEAD> --json`，
  第 7 步同法；两次都不得出现两种根拒绝，且必须出现「派包前置」。
  ② 用同形状但位于归档目录（`specs/archive/` 下）的规划根跑同两条命令：exit 非零，输出（stdout+stderr）含 `第 5 步：材料根`／`第 7 步：材料根`
  （后接 `不属于当前任务` 或 `不是 specs/<task_id> 形状`），不含 `方案调研出口：材料根`，也不含 `研究出口未过`。
  正控前先断言夹具级别：`runFinalChainCheck(...).level.value === 'planning'` 且 `stages[0].source` 以 `workflows/make-decision/flows/planning/steps.json` 结尾。
  ③ 在 `control-record.md` 逐行写四字段：`root`、`kind`、`owner_task_id`、`command`（正控两行、负控两行）；
  `command` 必须含 `--material-root=<root>`、`--task-path` 指向 `owner_task_id` 的任务，退出码与 `kind` 同向（正控可非零但不得是根拒绝，负控必非零）。
- **测试数据从哪来**：隔离夹具的真实字节；归档形状规划根；`check-stage-steps.mjs` 当前字节；`05-readiness.txt` 第 10–13 条。
- **怎样算通过**：正控两次有派包前置（证明分支执行）且无根拒绝；负控两次非零，根缺口以 `第 N 步：材料根` 开头且无研究出口旧串；
  研究出口旧前缀仍以「方案调研出口：」开头（同一测试的 `ORACLE-P38-PREFIX`，抽「形状」与「归属」两类各一条）；
  合同 13 项与生产实际集合双向相等（同一测试的 `ORACLE-P38-LIST`）；
  记录四字段齐，且 `command` 的 `--material-root` 等于 `root`、`--task-path` 的 `task_id` 等于 `owner_task_id`、退出码与 `kind` 同向
  （`root=A`／`command=--material-root=B` 判不过；正控 `task-material-root`／`isolated-fixture`，负控 `negative`）。
  判者另打开测试文件 `material-root-positive-control.test.mjs`，确认 `ORACLE-P38-ROOT`／`PREFIX`／`LIST`／`HEADER` 四条断言在场；
  T003 的 RED 回执证明同一测试在当前代码上会红。
  下游 `p38-gate-runner` 接受动作＝把四行记录与两条命令原输出交主会话。
- **证据是哪一份**：`quality/evidence/build-code/P38/acceptance/AC-P38-003/`（RED/GREEN 原件、`control-record.md`）。
- **谁判**：未参与实现的 `p38-ac3-judge` 读记录、原件与测试文件，判「根合规、四字段与命令对得上、负控确实被拒、四条断言在场」。
- **什么条件停手**：正控出现根拒绝（说明夹具本身不合规，先修夹具，不改判据）；负控不进 5/7 分支（先核级别行是否读到 planning）；记录缺任一字段即停，补记录不改判据。
- 证明哪几条需求：N5；AC-P38-003。
- 真走一步：执行者能在隔离夹具上跑出「派包前置」、在归档形状根上跑出 `第 5 步：材料根…`；记录里 `root` 与 `command` 对得上。
- 回放钉 sha：两批对 `check-stage-steps.mjs` 算 sha，相等；回放必须在 T003 改完之后。
- 下游角色：`p38-gate-runner`｜不同上下文｜接受动作＝四行记录与两条原输出交主会话。
- 判据时点：T003 完成之后、交主会话之前。
- 现场来源：本阶段 T003 的分支改动与测试。

### 验收 4：AC-P38-004 头注释只留指针、不复制名单

- **怎么验**：`p38-header-reader`（未参与写卡与实现的独立子代理）只读 `tools/cli/check-stage-steps.mjs` 前 40 行，
  答三问：① 指针指向哪个节？② 首句说这个文件做什么？③ 前 40 行有没有第二个名单成员名？并跑
  `grep -c 'checker-与-runtime-的共享事实'` 与 `grep -c 'directionMaterialApi'`（前 40 行）。
- **测试数据从哪来**：该文件前 40 行当前字节；合同新节标题；`acceptance/AC-P38-004/header.txt`。
- **怎样算通过**：指针 1 行、锚点能在合同里打开；首句与「步门判定＋报告」一致；前 40 行名单成员名 `0`；
  下游 `p38-header-reader` 接受动作＝在 `header.txt` 末写「沿指针能到合同新节」。
- **证据是哪一份**：`quality/evidence/build-code/P38/acceptance/AC-P38-004/`（`header.txt`）。
- **谁判**：未参与实现的独立子代理 `p38-header-reader`。
- **什么条件停手**：指针打不开或前 40 行出现名单成员，停 T002；不把合同节名改成注释里的短名。
- 证明哪几条需求：N5；AC-P38-004。
- 真走一步：读者只读前 4 行就能找到合同新节，且不会把头注释当第二份合同。
- 回放钉 sha：两批各跑 `sed -n '1,40p' tools/cli/check-stage-steps.mjs | shasum -a 256`，前 40 行指纹相等（整文件在 T003 后会变，不作为回放条件）。
- 下游角色：`p38-header-reader`｜不同上下文｜接受动作＝`header.txt` 末签「沿指针能到」。
- 判据时点：T003 完成之后（T003 只改函数，不改头注释；回放只对前 40 行算 sha）。
- 现场来源：本阶段 T002 的头注释。

## 怎么验证？

- **机器面一：合同在场与复算**。`grep -c 'checker 与 runtime 的共享事实' specs/api/contract.md`（RED `0`／退 1 → GREEN ≥1）；
  `grep -c 'check-stage-steps' specs/api/contract.md` 同法；复算 import 文件集合与名单外零调用（验收 1）。
- **机器面二：5/7 分支、旧前缀、名单与头注释**。`npx --no-install vitest run tests/contract/material-root-positive-control.test.mjs`
  （RED nonzero → GREEN 0；含 `ORACLE-P38-ROOT`／`PREFIX`／`LIST`／`HEADER`）；同任务再跑 `node --test tests/contract/task-breakdown-wiring.test.mjs` 的 H1 段，必须仍绿。
- **机器面三：格式与语法**。`npx --no-install markdownlint-cli2 "specs/api/contract.md" "specs/api/README.md" "specs/clean-architecture-planning-verify-20261212/phases/P38-checker-runtime-shared-facts.md"`
  → `Linting: 3 file(s)`、`0 error(s)`（三文件都被 lint，不接受 2 个文件的绿）；`node --check tools/cli/check-stage-steps.mjs` → 0。
- **人读面一：合同可读**。读者答四问并复跑两个 `TypeError`（验收 2）；答不出即改 T001。
- **人读面二：正负对照可做**。执行者在隔离夹具与归档形状根上各跑一次并写四字段（验收 3）；判者判「根合规、字段齐、负控被拒」。
- **不用测试面**：不重跑全量 `check-stage-steps.test.mjs`（基线 9 红与本包无关，属 P24/P25 的已知基线）；不测 `stage-runtime`
  （本卡不改它）；不测 23 个名单外导出的行为；不测真实归档任务（非规划级，不进 5/7 分支，属覆盖上限）。
- **风险与回退**：
  - 风险一：5/7 分支短路后，既有 H1 的「拆包未成形」断言在根不合规夹具上不再触发；影响是既有测试若用归档根当夹具会红。
    缓解：新测试只用隔离夹具与归档形状根各一条；既有 H1 用真实根，不受影响。
  - 风险二：7 处前缀替换漏一处，研究出口串变化；影响是 `solutionResearchGateGaps` 的既有断言与 reader 归因。
    缓解：GREEN 判定器含 `ORACLE-P38-PREFIX`；复核 `sed -n '2619,2647p' | grep -c '方案调研出口：'` 改后为 0，
    全文件只剩 `:2651` 一处（1），不是 7。
  - 回退：撤合同新节、README 行、头注释两行、`boundary` 参数与 5/7 新增句、新测试文件；`shasum -a 256` 回
    `94ac1411…`（checker）与 `4b51712d…`（合同）；无数据迁移，无不可逆步骤。
- **证明上限**：不证明真实归档任务会被 5/7 分支拒（非规划级走不到）；不证明合同永不漂移（只给复算命令与「新增 import 同批登记」规则）；
  不证明记录四字段会被长期维护；不证明返回对象的每个字段都被解释；不证明读者会照合同写代码。

## 下一消费者拿什么继续？

- **主会话**：拿本卡与 `03-converge.md` 的 FR/AC 草案并入 `spec.md` 与索引；动作＝把 N5 的 FR-N5-001…05、AC-P38-001…004 定稿，
  并把「名单只列生产调用」「正控根四字段」带进收口清单。
- **P24／P25 作者**：拿本卡「5/7 分支只加一步归属判定、不改研究/拆包判据」的边界；动作＝在各自卡里确认不重复实现归属判定，
  后写 `check-stage-steps.mjs` 时重读本卡 T003 交回的当前字节。
- **后续接 checker 的作者**：拿合同新节的 6＋7 名单与失败语义；动作＝新增运行时 import 时同批登记本页，删改名单内符号时同批改调用点。
- **未验证项**：真实归档任务的 5/7 分支行为、合同长期不漂移、记录四字段的长期维护、返回对象逐字段——四项都在「证明上限」里，不冒充已覆盖。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P38 checker 与 runtime 共享事实` 节的 `FR-P38-001…004＋兼容锚 FR-N5-001…005` 与 Appendix A（续）的 `AC-P38-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `specs/api/contract.md`、`specs/api/README.md`、`tools/cli/check-stage-steps.mjs`、`tests/contract/material-root-positive-control.test.mjs`
- **依赖**: P24、P25
- **消费者**: P27 / 主会话
- **gate_cmd**: `npx --no-install vitest run tests/contract/material-root-positive-control.test.mjs`（必红反例：撤掉 `boundary` 参数或 5/7 先判根，负控串回到「方案调研出口：材料根」）
- **oracle**: ORACLE-P38-ROOT（5/7 正负对照；断言位置=人读协议＋p38-ac3-judge；自动断言在 `tests/contract/material-root-positive-control.test.mjs` 执行后落 `AC-P38-003`）、
  ORACLE-P38-PREFIX（研究出口旧前缀不变，同一测试）、ORACLE-P38-HEADER（头注释只留指针，同一测试）、
  ORACLE-P38-LIST（合同 13 项与生产 import 集合双向相等，同一测试）、
  ORACLE-P38-CONTRACT（合同名单与失败语义可读，由 `p38-ac1-judge`／`p38-ac2-judge` 读回）
- **evidence_path**: `quality/evidence/build-code/P38/acceptance/index.json`（已建 4 行 planned，各判者验收后改 verdict）
- **STOP**: 新测试 RED 不是目标断言（setup 失败）、既有 H1 变红、7 处前缀漏改、正控夹具读不到 planning、或名单复算不出 4 个 import 文件——
  任一出现即停对应任务，原始失败不删，其余安全工作继续；不改判据绕过
- **覆盖 AC**: AC-P38-001（验收 1）、AC-P38-002（验收 2）、AC-P38-003（验收 3）、AC-P38-004（验收 4）；编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 16 条有真实读数、`gate_cmd` 的 argv／cwd／退出码／原输出落在 `evidence_path`；
  完成条件＝验收 1–4 各有本次运行产生的原件与独立判词、合同新节与 API 入口行在场、5/7 正负对照记录四字段齐、
  研究出口旧前缀仍为 `方案调研出口：`、既有 H1 仍绿、三个文档 `markdownlint` 0 error、
  `git status --short` 只出现写集四个路径（`check-requirements-table.mjs` 的 `M` 与本任务未跟踪目录不算）；
  未决两项（返回字段细度、README 行是否算规则）＋一项已按 `FR-N5-003` 落为接收规则（记录侧），如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p38-contract-author` 写合同与 API 入口行；T002 由 `p38-checker-author` 改头注释；
  T003 同一位 writer 续改 `materialRootOwnerGap` 与 5/7 分支并写新测试；验收 1、2 各派一位 `p38-ac1-judge`／`p38-ac2-judge`；
  验收 3 派 `p38-gate-runner`（跑夹具与归档形状根）与 `p38-ac3-judge`（读记录）；验收 4 派 `p38-header-reader`。
- **哪一段与谁并行**：T001 必须先完成（锚点与名单）；T002 与 T003 同一文件串行，T002 先；验收 2、4 可在对应任务完成后并行；
  验收 1 与验收 3 可并行（不同写集）。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；改卡解释字不追签，只复验受影响面。

## 补充材料

- 推导与选项取舍：`quality/evidence/converge/P18/03-converge.md`。
- 守根判定的一对实跑读数与全部开工读数：`quality/evidence/converge/P18/05-readiness.txt`。
- 意图门、接包、澄清：同目录 `01-intent-gate.md`、`02-intake.md`、`04-clarify.md`。
- 两路审查与逐条处置：`quality/evidence/converge/P18/review/`。
- 本卡不复制上述正文；审查与验收原件归 `quality/evidence/converge/P18/` 与 `quality/evidence/build-code/P38/`。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P38-001**：pass（证据：`quality/evidence/build-code/P38/acceptance/AC-P38-001/verdict.md`）
- **AC-P38-002**：pass（证据：`quality/evidence/build-code/P38/acceptance/AC-P38-002/verdict.md`）
- **AC-P38-003**：pass（证据：`quality/evidence/build-code/P38/acceptance/AC-P38-003/verdict.md`）
- **AC-P38-004**：pass（证据：`quality/evidence/build-code/P38/acceptance/AC-P38-004/verdict.md`）
