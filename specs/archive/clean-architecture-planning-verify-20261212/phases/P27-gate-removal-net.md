# Phase P27 — 让四道门各有一条「摘掉它就没人拦」的读数

读者：本 Phase 的执行者（run-phase）、独立审查与独立测试、下一位接手回归网的包作者。
本卡只写本 Phase 的测试与证据增量；全局产品契约在任务证据根，本卡不复述。

> 编号说明：设计包名是 P7（`quality/evidence/breakdown/package-context-pack.md:323` 的 `## P7`），
> 但 Phase 编号已被 G 组占用，lead 2026-12-13 指定本卡编号为 **P27**。
> 路线说明：本任务路线是 **planning**（lead 2026-12-13 确认），
> 被测对象是 `workflows/make-decision/flows/planning/steps.json` 第 2–11 步的出口与
> 规划保存／确认／close 三类动作；不是 normal／small 流程。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的八块骨架原词保留。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`breakdownArtifactCheck`（`tools/cli/check-stage-steps.mjs:1742`）、
  `planningSave` 的 `declaredLevel(...)==="planning"`（`tools/cli/stage-runtime.mjs:2801`）、
  `assertNoSidecars`（定义 `core/task-close.mjs:268`）的抛错行 `CLOSE_EXECUTION_SIDECARS`（`:279`）。
- 首改路径：`tests/support/gate-removal-rows.json` → `tests/support/gate-removal.mjs`
  → `tests/contract/make-decision-flows.test.mjs`。理由：行定义先有，实验台才谈得上跑；
  文字合同的负例是唯一要改的既有测试文件。
- 判错动作：先在**临时树**里摘掉一行声明的门，看具名反例是否不再被拒；
  若摘门后反例仍被拒，说明门不在那一处或断言没测到它——停下记该行 `NO_EFFECT`，不改断言。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P7/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 7），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R23 的五件义务，六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋三槽 |
| 开始前读什么？ | written | 锚点表 9 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集＋串行表 |
| 每张任务卡怎么写？ | written | T001–T006 |
| 这一 Phase 怎么验收？ | written | 验收 1–7，排在任务卡之后 |
| 怎么验证？ | written | 三个测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 交 P11 与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由 P11 与收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 预演读数与失败原件都在 `quality/evidence/converge/P7/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：四道门各有一条可复算的「摘掉它就没人拦」读数，四个具名测试文件的正反两面
  各能打开；`human-confirm`／`authorize`／`git-authorize`／`task-close` 四个只读边界
  在本包零改动，且被拒动作之后字节、HEAD、远端 ref 都不变；20 问 1–11、六条检验、
  三个回放、7 条风险各有一行可打开的落点。
- **非目标**：不写 spec 与 AC 终稿；不改 `phases/index.md`；不改任何生产文件（一个字节都不改）；
  不补 P24／P25／P26 的门本体；不改 `skills/wh-review/` 合同；不把 20 问 12–20、
  检验 3/4/5、计划回放、审查回放揽成本包义务。
- **与相邻 Phase 的区别**：P24 装规划第 2–5 步的门，P25 装第 6–9 步的门，P26 装两个保存
  入口与旧宽门退役；**P27 只证明这些门在坏输入上真的会拦、拿掉就没人拦**。
  P11 把恒红变成有名字的基线；P27 只出红绿读数，不造基线。
- **依据**：
  - 需求 R23：`consolidated-42.md:311`；`merged:202-209`；`display:279-291`。
  - 包定义：`package-context-pack.md:323-362`；十格问题陈述 `breakdown:257`。
  - 四个文件与只读边界原句：归档任务卡 `T007:79`、`:81`。
  - 20 问正本 `2026-12-08-planning-gap-report.md:650-683`；六条检验
    `2026-12-08-delivery-quality-report.md:496-501`；三个回放
    `2026-12-08-planning-gap-report.md:502-521`；7 条风险 `T007:63-69`。
  - 代码现状（目标仓 HEAD `55dc65c1`，2026-12-13 读数）：
    `check-stage-steps.mjs:1826-1830` 的 `AMBIGUOUS_CURRENT_DRAFT` 分支；
    `stage-runtime.mjs:2800-2802` 的 `planningSave` 整句三条件；
    `core/task-close.mjs:279` 的 `CLOSE_EXECUTION_SIDECARS`。
    四个具名文件当前 4 文件／72 例全过（119.34 s）；四个只读边界的 5 个测试文件
    53 例全过（32.18 s）。读数见 `readiness/four-files-base.output`、
    `readiness/readonly-boundaries.output`。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表（R23 一条需求内含五件义务）。来源给意图翻译件的行号。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R23-a 四文件正负对照 | 「4 个测试文件补正负对照」（`merged:205`）；原句「保现有合法/错误形态，补正式动作前后效果和兼容对照，沿既有临时任务和捕获方法。」（`T007:79`） | `display:279-291`；`consolidated-42:311` | 让测试能证「正式动作前后的效果差」，不只是合法路径；正例与反例各一，坏输入必须具名被拒且不留副作用。 | `p27-net-author`｜四个文件各自判定时｜拿该文件与它的门｜看到正例绿、反例红并点名｜不新造夹具体系 | T002、T003 |
| R23-b 只读边界不动 | 「只读边界（human-confirm/authorize/git-authorize/task-close）不动」（`merged:205`）；原句「只读 …… 的原合同与真实调用方。本卡规划这些已有边界的负例。」（`T007:81`） | `display:282` | 不改它们的原合同与真实调用方；为它们补负例；「没被写」要有能当场重算的证据。 | `p27-boundary-reader`｜本包收口前｜拿 `git diff`、blob sha 与四个边界的拒绝用例｜看到零生产改动＋拒绝后字节/HEAD/ref 不变｜不改那些模块 | T004 |
| R23-c 20 问逐问有答 | 「20 问 1–11 逐问有回答」（`merged:205`） | 正本 `planning-gap-report:650-667`；分工 `T007:194` | 1–11 逐问给出**今日仍成立／已过期／待证**的结论与证据路径；12–20 只点名 owner。 | `p27-trace-reader`｜本包收口前｜拿 20 问正本与本仓当前字节｜看到 11 行各有结论＋证据路径｜不替 T008／T009 回答 12–20 | T005 |
| R23-d 回放与六条检验有落点 | 「调研回放与六条检验各有落点」（`merged:205`） | 六条 `delivery-quality-report:496-501`；回放 `planning-gap-report:502-521` | 调研回放要真跑一次并推翻至少一条历史「已具备」；六条检验 1/2/6 归本包，3/4/5 与计划／审查回放指到承接包。 | `p27-replay-runner`｜本包收口前｜拿真实绝对入口与历史错误推断｜看到一条历史结论被本次读数推翻｜不冒充宿主侧回放 | T005 |
| R23-e 7 条风险有 owner 与恢复条件 | 「风险 7 条有 owner/恢复条件」（`merged:205`） | `T007:63-69`（正 7 句） | 七句逐句给 owner、恢复条件、今日状态；不拿“已登记”当已处置。 | `p27-risk-reader`｜本包收口前｜拿 `T007:63-69` 与本包实际读数｜看到 7 行各有 owner 与恢复条件，未闭环的有编号 | T005 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

六件设计都指回 R23 的一句或 `T007` 的一行；指不到的不设计。
本卡没有“为工具好跑而加”的 flag、schema 版本或新账本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删 `tests/support/gate-removal.mjs` → 没有任何一处能证明门在起作用，R23-a 的“效果差”只剩断言，
  受损。
- 删三行摘门读数（`R-P6-AMBIGUOUS`／`R-SAVE-LEVEL`／`R-CLOSE-SIDECAR`）→
  三个文件的正例与反例都还在，但分不出“门在不在”，回归网给的是假绿，受损。
- 删 `make-decision-flows.test.mjs` 的变造文本负例 → 该文件的 33 条断言仍是“真文件上有这句”，
  把句子改成近似文本也照样绿，R23-a 的四文件之一退回无负例，受损。
- 删只读账（`git diff` 零生产改动＋四个边界的字节不变读数）→
  「没被写过」退回一句声明，R23-b 无证据，受损。
- 删四张落点表 → 20 问／检验／回放／风险回到“调研报告里有结论”，R23-c/d/e 无落点，受损。
- 删新门接网行 → P24／P25／P26 的门落盘后无人知道该补哪一行，P11 会拿“网已铺好”收口，受损。

### 三、派发前先做内部调研（结论在 `P7-converge.md`，此处只留判词）

- **本来就有**：临时任务与真入口捕获（`mkdtemp` ＋ `bootstrapTask` ＋ `execFileSync`／`spawnSync`）；
  三个行为文件已有坏输入反例；拒绝后字节不变断言（`originalFacts(f)).toEqual(before)`）；
  文字断言的纯函数形态（`has`／`section`／`blocks` 吃字符串）。
- **没接线**：全仓没有一处“临时摘门”读数；没有一处用 `git diff`＋blob sha 证明本包没动生产文件；
  20 问／检验／回放／风险只有调研报告的判词，没有本任务逐行落点。
- **用错**：`make-decision-flows.test.mjs` 被当成“行为门”的回归位，它其实只断文本在场；
  “正负对照”被理解成“多跑几条合法用例”（`display:286` 自记的误解）。
- **为什么不能只靠文字**：`check-stage-steps.mjs` 对纯声明只算导航，
  写“我们已覆盖”不会让任何动作停下来；三个门今天也没有任何摘除读数。
- **可行性已预演**：`git worktree add --detach` ＋ `ln -s node_modules` ＋ 单文件 `vitest`
  三次都跑通，目标树零 diff（`readiness/removal-rehearsal.output`）。

### 四、明令禁止的形态

- 不在目标树里打补丁：摘门只发生在临时 `git worktree`；结束必须 `git worktree remove --force`，
  并复跑 `git diff --stat` 三个生产文件为空。
- 不在测试里删生产代码：实验台是独立脚本，测试文件只断言，不写仓库。
- 不做“warning 一版”的中间态：一行读数只有 `proven`／`NO_EFFECT`／`ANCHOR_MISMATCH`／`unavailable`
  四态，没有“大概证明”。
- 不新造夹具：所有坏输入沿用被测文件已有的 `mkdtemp`／`bootstrapTask`／真 CLI 夹具。
- 不改四个只读边界的原合同与真实调用方；本包写集不含任何生产文件。
- 不把 P24／P25／P26 的门写成本包的实现；本包只加读数行。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `tests/support/gate-removal.mjs` | R23-a | 删掉则门在不在无从证明 | 保留 |
| `tests/support/gate-removal-rows.json`（6 行：3 已落盘＋3 待落盘） | R23-a | 删掉则每行靠口头约定 | 保留 |
| `make-decision-flows.test.mjs` 的变造文本负例 | R23-a | 删掉则四文件之一无负例 | 保留 |
| 只读账（`git diff`＋blob sha＋四边界字节不变） | R23-b | 删掉则“没被写过”是声明 | 保留 |
| `P7-twenty-questions.md` | R23-c | 删掉则 20 问无本任务落点 | 保留 |
| `P7-replay-*.output`＋检验表 | R23-d | 删掉则回放与检验无落点 | 保留 |
| `P7-risks.md` | R23-e | 删掉则 7 条风险无 owner | 保留 |
| 三行新门接网（T006） | R23-a | 删掉则新门落盘后无人补行 | 保留（可 `unavailable`，不冒充） |

反向：R23 五件逐件对回上表，无“漏源”。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一个能跑的实验台与六行行定义；三行已有读数（p6 门、规划保存门、close 门）；
  文字合同的一组变造文本负例；一份「本包零生产改动」的可复算账；
  四张落点表（20 问／六条检验与三回放／7 条风险／四文件正反对照）。
- **本 Phase 成立条件（一条总判）**：对今天已落盘的三行，把门摘掉，该行的具名反例必须不再被拒；
  把该行的反例断言改成恒真，该行必须报 `NO_EFFECT`。两件事都做不到，说明这张网没有牙。
  另三行（P24／P25／P26 的门）今天不存在，本条件**不要求**它们 `proven`，
  只要求它们的行状态为 `declared` 且 `unavailable`＋owner，不得冒充。
- **改动前**（可重算，前提：目标仓 HEAD `55dc65c1`，读数见 `readiness/`）：
  - 四个具名文件 4 文件／72 例全过（119.34 s）；无摘门读数。
  - 四个只读边界的 5 个测试文件 53 例全过（32.18 s）；本包零生产改动这一点没有账。
  - `tests/support/` 目录不存在；`grep -rn "worktree add" tests/` 0 命中。
- **改动后**：`tests/support/` 两个文件；`make-decision-flows.test.mjs` 多一组负例；
  `quality/evidence/converge/P7/` 多六份读数与四张表；生产代码零改动。
- **与相邻 Phase 的边界**：P24／P25／P26 交门，本包交读数；P11 交基线；
  收口 Phase 判整任务。跨 Phase 共享路径：`tests/contract/make-decision-flows.test.mjs`
  只有本包写；`tests/support/` 只有本包写；生产文件本包不写，因此与 P24–P26 无写冲突。
- **主要风险**：① 摘门实验误伤目标树。处置＝实验台启动先核 cwd ≠ 目标仓根，
  结束时强制 `worktree remove --force` 并复跑 `git diff --stat`；两处任一不成立即 `ABORTED`。
  ② 锚点漂移：P24–P26 改动被测文件后，逐字锚点会失配。处置＝实验台比对锚点出现次数，
  ≠1 即退出码 3 `ANCHOR_MISMATCH`，**不静默跳过、不改用模糊匹配**；锚点由 P24–P26 的
  写主在其落盘后重核一次，**重核即重跑该行读数，旧 `proven` 作废**——P11 只能读最近一次运行的原件。③ 三道新门今天不存在。处置＝行状态写 `declared`＋owner，
  读数写 `unavailable`，P11 不得据此收口。
- **下一步**：T001 先把实验台与一行跑通；T002 补两行读数；T003 补文字负例；
  T004 出只读账；T005 出四张表；T006 等三道新门落盘后补三行。
- **已知不修（必须随卡交付）**：20 问 12–20 与检验 3/4/5、计划回放、审查回放不属本包
  （`T007:194`、`research/2026-12-12-001:296-315`）；本包只点名 owner，
  不把它们写成已覆盖。owner：T008／T009／T010 与 P8／P9／P10。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数在 `quality/evidence/converge/P7/readiness/`，
基线 commit `55dc65c1`（目标仓 `/Users/Hugh/Hugh/Project/workflowhub`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `npx --no-install vitest run tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/close-sidecar-and-archive.test.mjs tests/e2e/stage-runtime-five-stage-e2e.test.mjs --reporter=dot` | 0 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/human-confirmation-v3.test.mjs tests/contract/confirmation-authorization.test.mjs tests/contract/narrow-tool-git-authorize.test.mjs tests/contract/task-close-cli-resolution.test.mjs tests/contract/cross-repo-git-authorize.test.mjs --reporter=dot` | 0 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人判 | 计划负责人 |
| `git -C <target> worktree add --detach <tmp> HEAD` ＋ `ln -s <target>/node_modules <tmp>/node_modules` | 临时树可用 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人 | 计划负责人 |
| 在临时树摘 `check-stage-steps.mjs:1826-1830` 后跑命令 1 的第 1 个文件 | 1 例失败 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人 | 计划负责人 |
| 在临时树把 `stage-runtime.mjs:2800-2802` 整句换成去掉 `declaredLevel` 的单行版（1 insertion／3 deletions）后跑 `-t "用户选择：复杂"` | 该例失败 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人 | 计划负责人 |
| 在临时树摘 `core/task-close.mjs:279` 后跑 close 文件 | 3 例失败 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人 | 计划负责人 |
| `git -C <target> diff --stat core/task-close.mjs tools/cli/stage-runtime.mjs tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人判 | 计划负责人 |
| `ls tests/support/ 2>/dev/null` | 非零 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人判 | 计划负责人 |
| `grep -rn "worktree add" tests/` | 1 | `quality/tests/2026-12-13-045-readiness-p27.json` | 人判 | 计划负责人 |
| `shasum -a 256 tests/contract/human-confirmation-v3.test.mjs tests/contract/confirmation-authorization.test.mjs tests/contract/narrow-tool-git-authorize.test.mjs tests/contract/task-close-cli-resolution.test.mjs tests/contract/cross-repo-git-authorize.test.mjs` | 0 | `quality/tests/2026-12-14-046-readiness-p27-10.output` | 机器 | 计划负责人 |

最后一条是 2026-12-15 为收口 readiness 补的只读机器探针：`shasum` 对只读边界五个测试文件取摘要，
证明本包声明零改动的只读边界文件仍在原字节；由 build-code 开工入口（`run --action=execute`）真跑并落 receipt/output。

## 这一 Phase 给谁用，什么时候用？

一句主句：**审计的人拿一行读数和一次复跑，就能判「这道门到底拦不拦」，不用信任何声明。**
`使用者｜时机｜拿什么｜期望看到`：`P11 基线作者`｜P27 收口后｜六行行定义与三行读数｜
看到三行 `proven`、三行 `declared`＋owner｜不据此写“已收口”；
`独立验收者`｜验收 1–7 时｜`readiness/*.output` 与四张表｜看到每条命令的退出码与失败句；
`下一位改这四个测试文件的作者`｜动这四个文件前｜`gate-removal-rows.json`｜
看到改了门就要重核对应行的锚点。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/breakdown/package-context-pack.md:323-362` | P7 的包定义、方案方向与验证口径 | 写卡前 |
| `quality/evidence/requirements/clean-architecture-planning-verify-20261212-display.md:279-291` | R23 的意图翻译与“理解错的样子” | 写卡前 |
| `specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md:79`、`:81` | 四个文件名与四个只读边界原句 | 写卡前 |
| `T007:63-69` | 7 条风险的分母（正 7 句） | T005 前 |
| `quality/evidence/raw-requirements/2026-12-08-planning-gap-report.md:650-683` | 20 问正本；本包只答 1–11 | T005 前 |
| `quality/evidence/raw-requirements/2026-12-08-delivery-quality-report.md:496-501` | 六条检验正本 | T005 前 |
| `quality/evidence/research/2026-12-12-001-requirements-research.md:296-315` | 六条检验与三个回放的归属、F9 口径差异 | T005 前 |
| `tests/contract/make-decision-flows.test.mjs:15-17` | `has`／`section`／`blocks` 的纯函数形态（负例要复用它） | T003 前 |
| `tests/contract/acceptance-execution-producer.mjs:1-60` | 既有捕获形状（只读，不复制实现） | T001 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/support/gate-removal.mjs`、`tests/support/gate-removal-rows.json`。
- **修改**：`tests/contract/make-decision-flows.test.mjs`（只加一组负例，不改既有断言）。
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P7/`；
  本卡所有读数相对这个绝对路径读，不相对工作树。
- **角色映射**：`p27-net-author`＝T001／T002 的唯一写者（同改两个新文件）；
  `p27-text-reviewer`＝T003 的写者；`p27-boundary-reader`＝T004 的读数作者；
  `p27-trace-reader`＝T005 的四张表作者；`p27-replay-runner`＝T005 的回放执行者；
  `p27-newgate-binder`＝T006 的补行者；`p27-net-reader`＝验收 1／3／6 的执行读者
  （只跑命令、只取读数，不改文件），与写者不同上下文。
- **禁止改动**：任何生产文件（`tools/`、`runtime/`、`core/`、`src/`、`skills/`、`workflows/`）、
  `phases/index.md`、`spec.md`、`tests/contract/` 里除 `make-decision-flows.test.mjs` 以外的文件。

| 路径 | 三态 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- | --- |
| `tests/support/gate-removal.mjs` | NEW | 建临时 worktree、逐字锚点替换、跑单文件 `vitest --reporter=json`、解析用例状态、复原与清理、输出一行 JSON 读数 | T001 | T002／T006、P11、CI 选择性调用 | `gate-removal-rows.json` |
| `tests/support/gate-removal-rows.json` | NEW | 六行：`id`／`oracle`／`file`／`anchor`／`replacement`／`test_file`／`test_title`／`owner`／`status` | T001（三行）→ T006（三行） | 实验台、P11 基线 | 三个门的真实字节 |
| `tests/contract/make-decision-flows.test.mjs` | MODIFY | 只加 `describe('P7 负对照：变造文本必须被同一断言拒绝')`，三例：删句、倒序、少一步 | T003 | 四文件正反对照表 | 既有 `has`／`ordered`／步数断言 |
| `quality/evidence/converge/P7/readiness/*.output` | NEW | 每次读数的原件（命令、退出码、关键行），含 `p7-baseline-dirty.txt` 与 `removal-assertion-mutation.output` | 各任务执行者 | 验收 1–7 | 本次运行 |
| `quality/evidence/converge/P7/P7-twenty-questions.md` | NEW | 20 问：1–11 今日结论＋证据路径；12–20 owner | T005 | 主会话并入 spec 附录 D | 20 问正本 |
| `quality/evidence/converge/P7/P7-six-checks-and-replays.md` | NEW | 六条检验与三个回放的承接表 | T005 | 主会话、P8／P9／P10 | 归属表 |
| `quality/evidence/converge/P7/P7-risks.md` | NEW | 7 条风险：owner、恢复条件、今日状态 | T005 | 主会话、P11 | `T007:63-69` |
| `quality/evidence/converge/P7/P7-four-files-matrix.md` | NEW | 四文件 ×（正例／反例／摘门行）对照表 | T002 | 验收 5 | 四文件当前字节 |
| `quality/evidence/converge/P7/P7-readonly-account.md` | NEW | 四边界 × 承接断言 × blob sha／写集判法 | T004 | 验收 4 | 三个冻结文件与五个边界测试文件 |

- **读集**：上文「开始前读什么？」九行，加四个被测文件全文字节与本卡验收 1–7。
- **定序写主**：`tests/support/` 两个文件同一时刻只有 `p27-net-author` 一位持笔者；
  T006 补行前必须重读 T001 落盘后的当前字节（同一文件的字段也算共享）。
- **接口符号清单**：`breakdownArtifactCheck`、`planningSave`（`stage-runtime` 内）、
  `assertNoSidecars`、`has`／`section`／`blocks`；本包不改任何签名，只读与调用。
- **合并责任**：T001 的行格式是 T002／T006 的共同前置；T001 未跑通前 T002 不写第二行。

## 每张任务卡怎么写？

### 任务 1：让「摘门」这件事有一条能跑的路

为什么做：今天全仓没有一处摘门读数（`grep -rn "worktree add" tests/` 0 命中），
所以“门在不在”只能靠嘴说；而造真实坏输入的成本又高，没有实验台就只能退化成多跑合法用例。
谁在什么时候用：`p27-net-author`｜T002 之前｜拿行定义与目标仓 HEAD｜
看到一行从 `declared` 跑到 `proven`／`NO_EFFECT`｜不改生产文件。
交付什么：`tests/support/gate-removal.mjs`（四段：建临时树 → 逐字替换 → 跑单文件
`vitest --reporter=json` → 复原并清理，输出一行 JSON）与
`tests/support/gate-removal-rows.json`（先落 `R-P6-AMBIGUOUS` 一行）。
不做什么：不在目标树打补丁；不用模糊匹配锚点；不在实验台里重写被测夹具。
前置：无（目标仓 HEAD `55dc65c1`）。
怎么做：先写行定义（锚点取该文件当前字节的连续 5 行，`replacement` 为空串）；
再写实验台：① `git worktree add --detach <tmp> HEAD`，`ln -s <target>/node_modules <tmp>/node_modules`；
② 读文件、统计 `anchor` 出现次数，≠1 即 `ANCHOR_MISMATCH`（退出码 3）；
③ 替换后写回；④ `npx --no-install vitest run <test_file> --reporter=json --outputFile=<tmp>/r.json`；
⑤ 解析 `assertionResults`，把 `test_title` 的 status 改前后对比；
⑥ `git checkout -- <file>`、`git worktree remove --force <tmp>`；
⑦ 输出 `{id, before, after, restored, verdict, target_diff, failure_matched}`。**任何一步失败都不得写成 `proven`。**
其中：`restored` 是复原后再跑一次的状态（缺它就没有“拿回来又被拒”）；
`failure_matched` 要求摘门后的失败消息**命中行定义里的 `expected_failure`**（对不上即 `NO_EFFECT`）；
`target_diff` 是**两个具名集合**，不是整树 diff：(a) 三个冻结文件与 HEAD 的 diff（必须空），
(b) 本包写集路径的 diff 摘要在实验前后相等（目标仓有 11 个脏文件，整树 diff 永远非空，不能拿它判）。
怎么验收：验收 3 的第一行；本任务的完成条件是**一行跑通**，不是六行。
证据：`readiness/removal-R-P6-AMBIGUOUS.output`。
下游（含何时停）：T002 依同一行格式加两行；锚点失配即停，不许改成正则。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-23-a；spec 编号：FR-P27-001、FR-P27-002；AC-P27-001、AC-P27-003；本卡验收 3
- **输入**: 目标仓 HEAD `55dc65c1`；`readiness/removal-rehearsal.output` 的三次预演读数
- **文件 / 符号**: 新建 `tests/support/gate-removal.mjs`、`tests/support/gate-removal-rows.json`；符号：行定义九字段 `id`／`oracle`／`file`／`anchor`／`replacement`／`test_file`／`test_title`／`expected_failure`／`owner`／`status`（共 10 项，`file` 与 `owner` 不可省）
- **动作**: 行定义 → 建临时树 → 逐字替换 → 跑单文件 → 解析 → 复原清理 → 输出 JSON
- **使用场景**: `p27-net-author`｜T002 之前｜行定义与目标仓 HEAD（`tests/support/gate-removal.mjs`）｜看到一行跑通且目标树零 diff｜不改生产文件
- **输出 / 失败**: 输出实验台与一行读数；失败信号是目标树出现 diff、锚点失配被跳过、或把 `NO_EFFECT` 写成 `proven`
- **边界 / 禁止改动**: 任何生产文件；`tests/contract/` 既有文件；`phases/index.md`
- **依赖**: 无
- **测试层级 / 技能**: 证据实验台（不是 vitest 收集项）；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 临时 `git worktree` ＋ `node_modules` 软链；被测文件沿用自身夹具
- **RED/GREEN 门禁命令**: `node tests/support/gate-removal.mjs --row=R-P6-AMBIGUOUS --json`
- **预期退出码**: RED nonzero（NO_EFFECT／ANCHOR_MISMATCH／ABORTED）；GREEN 0（该行 proven）
- **RED 目标失败**: 失败断言：ORACLE-P27-T001；摘门后 `AC-P6-007 同号两个文件都含人话卡 → AMBIGUOUS_CURRENT_DRAFT` 必须仍是 `passed`（说明实验台没真摘到门）
- **GREEN 判定器**: ORACLE-P27-T001；同一用例在摘门后 `failed`、复原后 `passed`，且 `target_diff` 为空
- **证据**: `readiness/removal-R-P6-AMBIGUOUS.output`
- **覆盖上限**: 只证明这一行的替换与读数；不证明其它门、不证明断言内容正确
- **停止 / 恢复**: 目标树出现 diff 或锚点失配即停；恢复＝`git checkout --` 复原、删临时树、重跑核对
- **完成**: 前置＝行定义可读；完成条件＝一行 `proven` 读数落盘＋目标树 `git diff --stat` 为空

### 任务 2：把两道已落盘的门的「摘掉就没人拦」跑出来

为什么做：规划保存门（`planningSave` 的 `declaredLevel` 条件）与 close 门
（`CLOSE_EXECUTION_SIDECARS`）今天都没有摘除读数；它们的反例已经存在，
但没人证明那些反例测的是门本身。
谁在什么时候用：`p27-net-author`｜T001 之后｜拿两行行定义与两个反例用例｜
看到摘门后反例不再被拒、复原后被拒｜不改断言。
交付什么：`R-SAVE-LEVEL`、`R-CLOSE-SIDECAR` 两行定义与两份读数；
`P7-four-files-matrix.md` 的摘门列；`readiness/removal-assertion-mutation.output`
（把 `R-P6-AMBIGUOUS` 那行的反例断言改成恒真后，该行必须从 `proven` 变 `NO_EFFECT`）。
不做什么：不改 `stage-runtime.mjs`／`core/task-close.mjs`；不改两文件的既有断言；
不把“反例消失”写成“测试通过”。
前置：T001。
怎么做：`R-SAVE-LEVEL` 的锚点取 `stage-runtime.mjs:2800-2802` 的**整句三行**
（`const planningSave = planningName && …;` 到 `… === "planning";`），
`replacement` 为「去掉 `declaredLevel` 那一行的单行版本」——
实测这样改出来是 `1 insertion / 3 deletions`，与 `readiness/removal-rehearsal.output` 一致；
测例标题取 `T004 e2e counterexample: 用户选择：复杂 is not a declared planning level`。
`R-CLOSE-SIDECAR` 的锚点取 `core/task-close.mjs:279` 整行，`replacement` 为空；
测例标题取三条 `rejects ... actual execution sidecars ...` 中任一条（三选一，写进行定义）。
两行都要跑“改前—摘门—复原”三次，读数含三次的用例状态与 `restored` 字段；
另在 `R-P6-AMBIGUOUS` 上跑一次**断言变异**（把 `expect(message).toContain("AMBIGUOUS_CURRENT_DRAFT")`
改成恒真），期望该行 `NO_EFFECT`——这一步回答“实验台比的是用例状态，不是有没有 diff”。
怎么验收：验收 3 的第二、三行。
证据：`readiness/removal-R-SAVE-LEVEL.output`、`readiness/removal-R-CLOSE-SIDECAR.output`。
下游（含何时停）：T004 用同一读数证明只读边界没被改动；锚点漂移即停并通知该文件写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-23-a；spec 编号：FR-P27-001；AC-P27-003、AC-P27-006；本卡验收 3
- **输入**: T001 的行格式；`stage-runtime.mjs:2800-2802`；`core/task-close.mjs:279`；`readiness/four-files-base.output`
- **文件 / 符号**: 追加 `tests/support/gate-removal-rows.json` 两行；新建两份读数与 `P7-four-files-matrix.md`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 两行定义 → 三次运行 → 读数落盘 → 矩阵表
- **使用场景**: `p27-net-author`｜T001 之后｜两行行定义（`tests/support/gate-removal-rows.json`）｜看到两行 `proven`｜不改断言
- **输出 / 失败**: 输出两行读数与矩阵；失败信号是摘门后反例仍被拒（`NO_EFFECT`）或目标树出现 diff
- **边界 / 禁止改动**: `tools/cli/stage-runtime.mjs`、`core/task-close.mjs` 及全部生产文件
- **依赖**: T001
- **测试层级 / 技能**: 证据实验台 ＋ 既有 e2e／合同夹具
- **场景 / 夹具或服务**: 沿用 `planningSaveFixture()` 与 close 文件自身的 `fixture()`
- **RED/GREEN 门禁命令**: `node tests/support/gate-removal.mjs --row=R-SAVE-LEVEL --json`；`--row=R-CLOSE-SIDECAR --json`；`node tests/support/gate-removal.mjs --row=R-P6-AMBIGUOUS --mutate-assertion --json`
- **预期退出码**: RED nonzero（任一行非 proven）；GREEN 0（两行都 proven）
- **RED 目标失败**: 失败断言：ORACLE-P27-T002；摘掉 `declaredLevel` 条件后 `用户选择：复杂` 仍非 0（说明摘的不是这道门）
- **GREEN 判定器**: ORACLE-P27-T002；摘门后该例 `failed`（退出码变 0）、复原后 `passed`；close 行同理
- **证据**: `readiness/removal-R-SAVE-LEVEL.output`、`readiness/removal-R-CLOSE-SIDECAR.output`、`readiness/removal-assertion-mutation.output`
- **覆盖上限**: 只证明这两处判据在起作用；不证明它们的判据设计是否够严（归 P24／P26）
- **停止 / 恢复**: `NO_EFFECT` 即停并通知该文件写主；不删断言、不改测试标题
- **完成**: 两行 `proven`＋矩阵表摘门列有值＋目标树零 diff

### 任务 3：给文字合同补一组「把文本改坏必须被拒」

为什么做：`make-decision-flows.test.mjs` 的 33 条断言全部是“读真文件后的在场／结构断言”
（有正则、有全等、有长度，如 `:423` 的 `toHaveLength(11)`），**没有一条对变造文本断言**；
把「第 5 步有确认」这类句子改掉，它照样绿——这个文件今天不证明任何门，
是四个文件里唯一真缺反例的。
谁在什么时候用：`p27-text-reviewer`｜T001–T002 之外可并行｜拿该文件的断言函数与真文件｜
看到三组变造文本各被同一断言拒绝｜不改既有 33 条。
交付什么：`describe('P7 负对照：变造文本必须被同一断言拒绝')` 三例，全部用内存字符串、不写盘。
**三例的变造都写成“把该断言目标字面的所有出现替换掉”**，因为同一字面在真文件里不止一处
（2026-12-13 实测，命令与读数见 `readiness/text-negative-baseline.output`：
第 5 步块（`:68-80`）里「确认」出现 4 次、全文匹配 `不产.{0,12}spec\s*[／/]\s*Phase` 的有 3 处；
只改一处不会让断言失败，这正是本任务要防的“负例自己没牙”）：
① 把第 5 步块里**所有**「确认」替换成「审阅」→ `has(b[4].body, /确认/, 'first confirmation at 5')` 抛错，消息是原 `why`；
② 从 11 步里删掉一条 → `expect(b).toHaveLength(11)` 抛错；
③ 把全文**所有**「不产 spec/Phase」改成「不产出规格」→ `has(doc, /不产.{0,12}spec\s*[／/]\s*Phase/)` 抛错。
**三例都要先跑一次实证**：替换后若断言不抛错，说明这一例选错了目标字面，改**变造**而不是改断言。
（注：该文件里 `ordered()` 只被三问意图门调用一次（`:248`），步骤面没有顺序断言，
所以本条**不**假装能测「颠倒步骤」；顺序在这份文件里今天没有断言位，属已登记的覆盖上限。）
不做什么：不改既有断言；不引新测试框架；不把“文字在场”冒充“行为有效”。
前置：无（可与其他任务并行）。
怎么做：从一个 `read()` 结果字符串出发，做最小变造；用
`expect(() => has(bad, re, '原 why')).toThrow(/原 why/)` 形式断言“断言会当场抛错”；
每例只改一处，并写明改的是哪一句的哪个字符。
怎么验收：验收 2。
证据：`readiness/text-negative.output`。
下游（含何时停）：T002 的矩阵表把该文件标为“正例有／反例本任务补”；若三例中任一不抛错，停并查断言是否失效。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-23-a；spec 编号：FR-P27-001；AC-P27-002；本卡验收 2
- **输入**: `tests/contract/make-decision-flows.test.mjs:15-17`（`has`／`section`／`blocks`）；`:334-358`、`:422-429` 的被断言句子
- **文件 / 符号**: `tests/contract/make-decision-flows.test.mjs`；新增 `describe` 与三例；标签 `ORACLE-P27-TEXT-NEGATIVE`；用到 `has`（`:15`）、`blocks`／`section`（`:16-17`）与步数断言（`:423`）；符号：`describe`、`blocks`、`section`
- **动作**: 取真文件字符串 → 三处最小变造 → 断言原断言抛错
- **使用场景**: `p27-text-reviewer`｜可并行｜断言函数与真文件（`tests/contract/make-decision-flows.test.mjs`）｜看到三例各抛错｜不改既有断言
- **输出 / 失败**: 输出负对照三例；失败信号是变造文本仍通过（断言无牙）
- **边界 / 禁止改动**: 既有 33 条断言、`skills/spec-maker/`、`workflows/make-decision/`
- **依赖**: 无
- **测试层级 / 技能**: 合同测试（vitest）；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 内存字符串，无夹具、无 IO
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/make-decision-flows.test.mjs -t "P7 负对照"`
- **预期退出码**: RED 1（三例中任一未「断言抛错成功」）；GREEN 0（三例都应「断言抛错成功」）
- **RED 目标失败**: ORACLE-P27-TEXT-NEGATIVE；把 `has()` 换成一个恒真函数后三例仍全过（说明负例没测到断言）
- **GREEN 判定器**: ORACLE-P27-TEXT-NEGATIVE；三例各捕获到原 `why` 消息；既有 33 例状态不变
- **证据**: `readiness/text-negative.output`
- **覆盖上限**: 只证明这些文本断言对“近似文本”有牙；不证明规划文档内容正确
- **停止 / 恢复**: 任一例不抛错即停；恢复＝先查该断言是否已被改弱，再补负例
- **完成**: 三例落盘且全绿＋既有 33 例状态不变

### 任务 4：把「只读边界没被写过」做成能当场重算的账

为什么做：R23 要求只读边界不动，并且要有“没被写过”的证据；今天没有任何一处
用 `git diff`＋blob sha 证明这一点，也没有逐边界的“拒绝后字节不变”读数。
谁在什么时候用：`p27-boundary-reader`｜本包收口前｜拿四个边界路径与五个既有测试文件｜
看到零生产改动＋每个边界一条字节不变读数｜不改那些模块。
交付什么：`readiness/readonly-baseline.output`（**三个冻结文件**的 `git hash-object` 与 HEAD blob sha；
`authorize` 住在 `stage-runtime.mjs` 里，该文件由 P24／P25／P26 改，故它**只按写集判**
“本包 diff 不含它”，不记 sha，也不假装能冻结）、
`readiness/readonly-after.output`（`git diff --quiet HEAD -- <4 paths>` 的退出码与
`git diff --name-only` 的全量清单）、`P7-readonly-account.md`（四边界 × 承接断言表）。
不做什么：不改四个边界；不新写断言去替代既有断言；不把“没红”当“没被写”。
前置：无（可并行）。
怎么做：开工先记三个冻结文件的 blob sha（`human-confirm.mjs`、`git-authorize.mjs`、
`core/task-close.mjs`）；`authorize` 入口在 `stage-runtime.mjs` 内，该文件由 P24／P25／P26 都改，
故只登记“本包写集不含它”，并给出按包切分的方法＝`git diff --name-only` 里该路径的改动
由谁的 commit／任务产生，用 `git log -1 --format=%H -- <path>` 与各包落盘记录对账，不靠猜；
收口前复跑同三条命令；每个边界在既有文件里指一条“拒绝后字节/HEAD/ref 不变”的断言，并重跑取读数。
怎么验收：验收 4。
证据：两份 output 与一张表。
下游（含何时停）：P11 读该账判“只读边界是否被越权改过”；出现意外 diff 即停并点名改它的包。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-23-b；spec 编号：FR-P27-002；AC-P27-004；本卡验收 4
- **输入**: `T007:81`；`readiness/readonly-boundaries.output`（今日 5 文件 53 例全过）
- **文件 / 符号**: 新建 `readiness/readonly-baseline.output`、`readiness/readonly-after.output`、`P7-readonly-account.md`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 记基线 blob sha → 指承接断言 → 重跑读数 → 复跑 diff
- **使用场景**: `p27-boundary-reader`｜收口前｜四边界路径与五个测试文件（`readiness/readonly-baseline.output`）｜看到零生产改动｜不改模块
- **输出 / 失败**: 输出两份读数与承接表；失败信号是四个路径出现 diff、或某边界找不到“字节不变”断言
- **边界 / 禁止改动**: `runtime/interface/human-confirm.mjs`、`runtime/interface/git-authorize.mjs`、`core/task-close.mjs`、`tools/cli/stage-runtime.mjs`
- **依赖**: 无
- **测试层级 / 技能**: 合同测试重跑 ＋ git 只读命令
- **场景 / 夹具或服务**: 目标仓真实 git 库；不建新夹具
- **RED/GREEN 门禁命令**: `git -C <target> diff --quiet HEAD -- runtime/interface/human-confirm.mjs runtime/interface/git-authorize.mjs core/task-close.mjs; echo $?`
- **预期退出码**: RED 1（三文件与 HEAD 不一致）；GREEN 0（三文件与 HEAD 一致）
- **RED 目标失败**: 失败断言：ORACLE-P27-T004；冻结文件出现 diff 而账里仍写“未改”
- **GREEN 判定器**: ORACLE-P27-T004；退出码 0、blob sha 与基线相等、四边界各有一条字节不变断言且本次重跑通过
- **证据**: `readiness/readonly-baseline.output`、`readiness/readonly-after.output`
- **覆盖上限**: 只证明本包没改这三个文件、且既有断言在本次重跑里通过；不证明别的包没改
- **停止 / 恢复**: 出现意外 diff 即停并点名；不自行回滚别人的改动
- **完成**: 两份读数与承接表落盘，四边界各有一条可打开的断言

### 任务 5：把 20 问、六条检验、三个回放、7 条风险各落成一张能打开的表

为什么做：这些今天只有调研报告的判词（“有落点”），没有本任务逐行落点；
验收人按目录读不到，就会各按自己那套判。
谁在什么时候用：`p27-trace-reader`｜收口前｜拿 20 问正本、六条检验正本、回放正本与 `T007:63-69`｜
看到 11 行有今日结论＋证据路径、7 行有 owner＋恢复条件｜不替别的包回答 12–20。
交付什么：`P7-twenty-questions.md`（Q1–Q11 逐问：今日结论／证据路径／是否过期；
Q12–Q20：owner）、`P7-six-checks-and-replays.md`（检验 1/2/6 本包、3/4/5 与两个回放指到承接包）、
`P7-risks.md`（7 行）、`readiness/replay-research.output`（调研回放真跑）。
不做什么：不回答 12–20；不伪造宿主侧回放；不把“表已写”当“已并入 spec”。
前置：无（可并行）。
怎么做：逐问回正本原句，再核本仓当前字节给“今日仍成立／已过期／待证”；
调研回放用真实绝对入口（`node tools/cli/check-stage-steps.mjs --stage=make-decision --step=… --task-path=<绝对任务根> --material-root=<绝对材料根> --json`）
跑一次，至少推翻一条历史“已具备”并写出现值；推不翻就照实写“未推翻”，不写通过。
怎么验收：验收 5。
证据：三张表＋一份回放 output。
下游（含何时停）：主会话把 20 问并入 spec 附录 D；P11 用风险表判哪些仍未闭环。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: R-23-c／R-23-d／R-23-e；spec 编号：FR-P27-003、FR-P27-004、FR-P27-005；AC-P27-005；本卡验收 5
- **输入**: `planning-gap-report:650-683`；`delivery-quality-report:496-501`；`planning-gap-report:502-521`；`T007:63-69`；`research/2026-12-12-001:296-315`
- **文件 / 符号**: 新建 `P7-twenty-questions.md`、`P7-six-checks-and-replays.md`、`P7-risks.md`、`readiness/replay-research.output`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 逐问回正本 → 核当前字节 → 三张表 → 回放真跑
- **使用场景**: `p27-trace-reader`｜收口前｜四份正本（`readiness/replay-research.output`）｜看到 11＋7 行各有落点｜不替别的包回答
- **输出 / 失败**: 输出三张表与回放读数；失败信号是某问只有“有落点”没有路径、或把 12–20 答成已覆盖
- **边界 / 禁止改动**: `spec.md`、`phases/index.md`、别人的 Phase 卡
- **依赖**: 无
- **测试层级 / 技能**: 人读追溯表 ＋ 一次真实 CLI 回放
- **场景 / 夹具或服务**: 真实任务根与真实材料根（只读）
- **RED/GREEN 门禁命令**: `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=3 --card --task-path=<绝对任务根> --material-root=<绝对材料根> --json`
- **预期退出码**: RED 1（回放未能推翻任何历史结论）；GREEN 0（至少一条历史结论被本次读数推翻）；本行不作通过条件，只作如实记录
- **RED 目标失败**: 失败断言：ORACLE-P27-T005；三张表任一行只有“有落点”而无路径或 owner
- **GREEN 判定器**: ORACLE-P27-T005；Q1–Q11 各有结论与路径；Q12–Q20 各有 owner；7 行各有 owner 与恢复条件
- **证据**: 三张表＋`readiness/replay-research.output`
- **覆盖上限**: 只覆盖本包承接的 1–11、检验 1/2/6 与调研回放；不覆盖 12–20 与另两个回放
- **停止 / 恢复**: 某问核不出即写 `unverified` 与 owner，不写“已问过”；回放推不翻历史结论时照实记
- **完成**: 三张表落盘＋回放读数落盘＋并入动作的 owner 已写明

### 任务 6：等三道新门落盘后，各补一行读数

为什么做：P24／P25／P26 的三道门今天不存在（`grep -rn "judgePrdFirstWrite\|planningSupplyGaps"` 0 命中）；
没有这三行，P11 会拿“网已铺好”收口，而新门其实从没被摘过。
谁在什么时候用：`p27-newgate-binder`｜P24／P25／P26 各自落盘之后｜拿三行的门位置与反例用例｜
看到每行 `proven` 或 `unavailable`＋owner｜不先编写一个假读数。
交付什么：三行行定义（`R-PRDFIRSTWRITE`、`R-PLANNINGBINDING`、`R-DISPATCHSUPPLY`）与三份读数；
未落盘时状态 `declared`、读数 `unavailable`＋owner＋恢复条件。
不做什么：不实现门；不改 P24–P26 的文件；不在门还没落盘时写 `proven`。
前置：T001（行格式）；P24／P25／P26 各自落盘。
怎么做：每行取该门的一个具名反例（P24 的 `ORACLE-P24-*`、P25 的 `ORACLE-P25-*`），
锚点取该门调用处连续行，`replacement` 为空；跑三步读数；门不存在时只写
`declared`＋`unavailable`＋owner＋恢复条件，`proven` 字段留空。
怎么验收：验收 7。
证据：`readiness/newgate-*.output`。
下游（含何时停）：P11 在收口前核三行状态；任一行 `unavailable` 时 P11 不得写“回归网已收口”。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T006
- **来源 / FR / AC**: R-23-a 延伸到新门；spec 编号：FR-P27-001；AC-P27-007；本卡验收 7
- **输入**: `tests/support/gate-removal-rows.json`（T001 的行格式）；P24／P25／P26 落盘后的门位置
- **文件 / 符号**: 追加 `tests/support/gate-removal-rows.json` 三行；新建三份读数；N/A — 非代码（本卡只写文档与证据）
- **动作**: 三行定义 → 门存在则跑三步读数，不存在则 `declared`＋`unavailable`
- **使用场景**: `p27-newgate-binder`｜三包落盘后｜行格式与门位置（`tests/support/gate-removal-rows.json`）｜看到三行状态｜不造假读数
- **输出 / 失败**: 输出三行状态；失败信号是门不存在却写 `proven`，或门存在却停在 `declared`
- **边界 / 禁止改动**: P24／P25／P26 的实现文件；任何生产文件
- **依赖**: T001；P24／P25／P26
- **测试层级 / 技能**: 证据实验台；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 临时 worktree；反例沿用各包的 `ORACLE-*` 用例
- **RED/GREEN 门禁命令**: `node tests/support/gate-removal.mjs --row=R-PRDFIRSTWRITE --json`（另两行同理）
- **预期退出码**: RED nonzero（declared／unavailable，不得当通过）；GREEN 0（proven）
- **RED 目标失败**: 失败断言：ORACLE-P27-T006；门未落盘时实验台却给出 `proven`
- **GREEN 判定器**: ORACLE-P27-T006；三行各为 `proven` 或 `declared`＋`unavailable`＋owner＋恢复条件
- **证据**: `readiness/newgate-*.output`
- **覆盖上限**: 只覆盖这三道门；不覆盖 P24–P26 的其它判据
- **停止 / 恢复**: 门不存在即写 `unavailable` 并停；恢复＝该包落盘后重跑同一行
- **完成**: 三行状态与读数落盘，且没有一行把未落盘写成 `proven`

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，
结果由下游接受。本 Phase 是测试与证据类，回放用隔离 `git worktree` 与真 CLI，
不拿当前任务的材料根当正控。唯一例外是验收 1：它必须在**改完之后**跑，
基线读数（`readiness/four-files-base.output`）只作对照，不作通过判据本身。

### 验收 1：改完之后四个具名文件与五个边界文件仍全绿（R23-a 的底）

- **怎么验**：`p27-net-reader` 在 T003 落盘之后，在目标仓跑就绪表第 1、2 条命令，
  与 `readiness/four-files-base.output`、`readiness/readonly-boundaries.output` 逐项对照。
- **测试数据从哪来**：目标仓真实文件；不加任何夹具。
- **怎样算通过**：退出码 0；第一段**不少于**基线 `4 passed／72 passed`、第二段**不少于**
  `5 passed／53 passed`；用例名集合必须包含基线全部用例名（新增的三例算增量，
  所以 T003 落盘后同一条命令读 `4 passed／75 passed` 也算通过）；两段用时如实记录，
  允许更慢。
- **证据是哪一份**：`quality/evidence/converge/P7/readiness/`（`four-files-base.output`、`readonly-boundaries.output`）。
- **谁判**：未参与实现的独立子代理 `p27-ac1-judge`。
- **什么条件停手**：出现新的失败名即停，先归因，不改断言。
- 证明哪几条需求：R23-a、R23-b。
- 根本没做：只跑新加的三例、不跑整文件——判不通过，因为读数里没有文件名与用例数。
- 现场来源：四个具名文件与五个边界测试文件的当前字节。
- 下游角色：`p27-boundary-reader`｜不同上下文｜接受动作＝拿两份 output 填只读账。
- 判据时点：T003 落盘之后（改后回放）；改前基线只作对照。

### 验收 2：变造文本必须被同一断言拒绝（R23-a 的文字面）

- **怎么验**：`p27-text-reviewer` 跑 `-t "P7 负对照"`；再人为把 `has()` 换成恒真函数跑一次。
- **测试数据从哪来**：真文件字符串的三处最小变造（删句／倒序／少一步）。
- **怎样算通过**：三例各捕获到原 `why` 消息；换恒真函数后三例由绿变红；两次运行读数落 `quality/evidence/converge/P7/readiness/text-negative.output`。
- **证据是哪一份**：`quality/evidence/converge/P7/readiness/`（`text-negative.output`，含两次运行）。
- **谁判**：未参与实现的独立子代理 `p27-ac2-judge`。
- **什么条件停手**：任一例在真断言下也绿 → 停，查断言是否已被改弱。
- 证明哪几条需求：R23-a。
- 根本没做：只加三例断言却不做“换恒真函数”的对照——判不通过，因为没证明负例测的是断言。
- 现场来源：T003 的负例与既有 33 条断言。
- 下游角色：`p27-net-author`｜不同上下文｜接受动作＝把该文件正反两面写进矩阵表。
- 判据时点：T003 完成之后。

### 验收 3：三行摘门读数（R23-a 的核心）

- **怎么验**：`p27-net-reader` 逐行跑实验台（计划件 `planned:tests/support/gate-removal.mjs`，owner `p27-net-author`）`--row=<id> --json`，
  每行三次（改前／摘门／复原），并核对 `target_diff` 为空。
- **测试数据从哪来**：临时 `git worktree`（HEAD `55dc65c1`）与 `node_modules` 软链。
- **怎样算通过**：三行都 `proven`，四件缺一不可：
  ① 改前该反例 `passed`；② 摘门后该反例 `failed` 且失败消息命中行定义的 `expected_failure`
  （保存／close 两行表现为**被拒动作的退出码**由非 0 变 0）；③ `restored` 显示复原后又 `passed`；
  ④ `target_diff` 的两个集合都成立——三个冻结文件与 HEAD 无 diff，且本包写集路径的 diff 摘要
  实验前后相等。`git worktree list` 里没有残留。
  注意两个退出码不是一回事：**实验台**的退出码判这一行结论，**被测动作**的退出码判坏输入是否被接受。
- **证据是哪一份**：`quality/evidence/converge/P7/readiness/`（`removal-R-P6-AMBIGUOUS.output`、
  `removal-R-SAVE-LEVEL.output`、`removal-R-CLOSE-SIDECAR.output`）。
- **谁判**：未参与实现的独立子代理 `p27-ac3-judge`。
- **什么条件停手**：某行 `NO_EFFECT`（摘门后反例仍被拒）或目标树出现 diff，立即停并点名。
- 证明哪几条需求：R23-a。
- 根本没做：只在纸面写“删门即绿”、不给三次读数——判不通过，因为 `verdict` 字段为空。
- 现场来源：T001／T002 的实验台与行定义。
- 下游角色：`p27-boundary-reader`｜不同上下文｜接受动作＝把三行读数并入只读账的“门没被改”部分。
- 判据时点：T002 完成之后、T004 开工之前。

### 验收 4：只读边界零改动，且拒绝后字节/HEAD/ref 不变（R23-b）

- **怎么验**：`p27-boundary-reader` 跑 `git diff --quiet HEAD --` 三个冻结文件；
  再重跑四个边界各自的一条“拒绝后不变”断言，取读数。
- **测试数据从哪来**：目标仓真实 git 库与既有测试夹具。
- **怎样算通过**：`git diff --quiet HEAD --` 三个冻结文件退出码 0、blob sha 与基线相等；
  **写集外的路径**在本包开工前后 diff 摘要不变（目标仓有 11 个脏文件，含生产文件，
  所以不能用“只出现 tests/”这种判法；基线快照存 `readiness/p7-baseline-dirty.txt`，
  含 `git status --short` 与每个脏文件的 blob sha）；
  四个边界各有一条可打开的“字节不变/HEAD 不变/ref 不变”断言且本次通过。
- **证据是哪一份**：`readiness/p7-baseline-dirty.txt`、`readiness/readonly-baseline.output`、
  `readiness/readonly-after.output`、`P7-readonly-account.md`。
- **谁判**：未参与实现的独立子代理 `p27-ac4-judge`。
- **什么条件停手**：任一冻结文件出现 diff；或某边界找不到“不变”断言（记缺口＋owner，不新造断言替代）。
- 证明哪几条需求：R23-b。
- 根本没做：只在卡里写“只读边界不动”，不给 blob sha——判不通过，因为账里没有可复算的量。
- 现场来源：T004 的只读账。
- 下游角色：`P11 基线作者`｜不同上下文｜接受动作＝把它当“哪些文件不该出现在 diff 里”的清单。
- 判据时点：T004 完成之后、收口之前。

### 验收 5：四张表各有真内容（R23-a 的矩阵＋R23-c/d/e）

- **怎么验**：`p27-trace-reader` 交三张表＋回放读数，另一个人按表里的路径逐条打开三条。
- **测试数据从哪来**：20 问、六条检验、三个回放的正本；`T007:63-69`；本仓当前字节。
- **怎样算通过**：读数落 `quality/evidence/converge/P7/acceptance/AC-P27-005/`；矩阵表四行齐（每个文件都有正例、反例、摘门行的三项指针，缺一项即红）；
  Q1–Q11 各有“今日结论＋证据路径”（结论取自三值：成立／已过期／待证）；
  Q12–Q20 各有 owner；六条检验 1/2/6 各有落点、3/4/5 各有承接包；
  7 行各有 owner 与恢复条件；回放读数里至少一条历史“已具备”被推翻，或如实写“未推翻”并给原因。
- **证据是哪一份**：`quality/evidence/converge/P7/readiness/`（`P7-four-files-matrix.md` 四文件 × 正例／反例／摘门行、
  `P7-twenty-questions.md`、`P7-six-checks-and-replays.md`、`P7-risks.md`、`replay-research.output`）。
- **谁判**：未参与实现的独立子代理 `p27-ac5-judge`。
- **什么条件停手**：任一行只有“有落点”没有路径；或 12–20 被答成已覆盖。
- 证明哪几条需求：R23-c、R23-d、R23-e。
- 根本没做：把 20 问原文抄一遍、不核当前字节——判不通过，因为“今日结论”列无三值。
- 现场来源：T005 的三张表与回放。
- 下游角色：`主会话`｜不同上下文｜接受动作＝把 20 问并入 spec 附录 D，并在并入后回填路径。
- 判据时点：T005 完成之后。

### 验收 6：这张网自己也要能被证伪

- **怎么验**：`p27-net-reader` 在临时树里做第二次变异：把某行的反例断言注释掉（不是删门），
  再跑该行实验；期望该行从 `proven` 变 `NO_EFFECT`。
- **测试数据从哪来**：`R-P6-AMBIGUOUS` 行与其反例断言（`p6-breakdown-current-draft.test.mjs` 的
  `expect(message).toContain("AMBIGUOUS_CURRENT_DRAFT")`）。
- **怎样算通过**：实验台报 `NO_EFFECT` 且退出码非 0；复原后重跑回 `proven`。
- **证据是哪一份**：`quality/evidence/converge/P7/readiness/`（`removal-assertion-mutation.output`，T002 产出）。
- **谁判**：未参与实现的独立子代理 `p27-ac6-judge`。
- **什么条件停手**：注释掉断言后该行仍 `proven` → 说明实验台比的是“有没有 diff”而不是“用例是否变”，停。
- 证明哪几条需求：R23-a（网无牙时自己能发现）。
- 根本没做：只证明“摘门会失败”，不证明“断言被拿掉会被发现”——判不通过。
- 现场来源：T001 的实验台与 T002 的断言变异读数（同一机制用两次；生产该读数是 T002 的交付）。
- 下游角色：`下一位改测试的作者`｜不同上下文｜接受动作＝改断言前先跑一次本验收。
- 判据时点：T002 完成之后。

### 验收 7：三道新门各有一行状态（R23-a 的延伸）

- **怎么验**：`p27-newgate-binder` 对三行各跑一次 `--row=<id> --json`，并核行状态与门是否落盘一致。
- **测试数据从哪来**：P24／P25／P26 落盘后的真实门位置与它们的 `ORACLE-*` 反例。
- **怎样算通过**：门已落盘 → 该行 `proven`；门未落盘 → `declared`＋`unavailable`＋owner＋恢复条件，
  且 `proven` 字段为空；`grep -c "judgePrdFirstWrite"` 等探针与行状态一致。
- **证据是哪一份**：`readiness/newgate-prdfirstwrite.output`、`newgate-binding.output`、
  `newgate-supply.output`。
- **谁判**：未参与实现的独立子代理 `p27-ac7-judge`。
- **什么条件停手**：门不存在却 `proven`；或门已存在（可 `grep` 到）却仍停在 `declared`。
- 证明哪几条需求：R23-a。
- 根本没做：三行都写成 `declared` 就当收口——判不通过，因为 P11 会据此误判网已铺好。
- 现场来源：T006 的三行与三种读数。
- 下游角色：`P11 基线作者`｜不同上下文｜接受动作＝任一行 `unavailable` 时不得写“回归网已收口”。
- 判据时点：P24／P25／P26 落盘后、P11 开工前。

## 怎么验证？

- **测试面一：四个具名文件**。`npx --no-install vitest run tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/close-sidecar-and-archive.test.mjs tests/e2e/stage-runtime-five-stage-e2e.test.mjs --reporter=dot`
  ；基线 4 passed／72 passed；新增三例后应为 75 passed。
- **测试面二：四个只读边界**。`npx --no-install vitest run tests/contract/human-confirmation-v3.test.mjs tests/contract/confirmation-authorization.test.mjs tests/contract/narrow-tool-git-authorize.test.mjs tests/contract/task-close-cli-resolution.test.mjs tests/contract/cross-repo-git-authorize.test.mjs --reporter=dot`
  ；基线 5 passed／53 passed。
- **测试面三：摘门实验台**。`node tests/support/gate-removal.mjs --row=<id> --json`；每次调用都应
  返回 `before`／`after`／`verdict`／`target_diff` 四个字段，缺一封为形状错误。
- **不用测试面**：20 问结论对不对、风险处置得好不好、规划文档写得好不好，属人判；
  按验收 5 的观察协议执行，不写成机器门。
- **证明上限**：机器面只证明“门在坏输入上会拦、拿掉就不拦”与“断言对变造文本有牙”；
  不证明门的判据设计足够严（归 P24–P26），也不证明宿主侧展示与派发（归 P8／P9／P10）。

## 下一消费者拿什么继续？

- **下游**：P11（基线）｜拿三行 `proven`、三行 `declared`、四张表与两份只读账｜
  动作是把恒红变成有名字的基线，并禁止在 `unavailable` 行上写“已收口”。
- **对手方**：P24／P25／P26 的写主｜拿各自门所在的行 id 与锚点｜动作是落盘后重核锚点并通知 T006 补行。
- **残余与未闭环**：三道新门未落盘，三行只能 `declared`；20 问 12–20 与检验 3/4/5、
  计划回放、审查回放不属本包；材料检出与目标仓在 `skills/spec-maker/SKILL.md` 上仍有一处字节差异。
- **未验证项**：宿主侧的展示与派发（发送、起动、收件）本包不验；记 `unavailable`＋owner＝P8／P9／P10。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P27 摘门回归网` 节的 `FR-P27-001…005` 与 Appendix A（续）的 `AC-P27-001…007`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `tests/support/gate-removal.mjs`、`tests/support/gate-removal-rows.json`、`tests/contract/make-decision-flows.test.mjs`；证据根 `quality/evidence/converge/P7/`（`readiness/*.output`、`P7-four-files-matrix.md`、`P7-twenty-questions.md`、`P7-six-checks-and-replays.md`、`P7-risks.md`、`P7-readonly-account.md`）
- **依赖**: P24／P25／P26（三道新门，用于 T006）；阶段内 T001→T002，T003／T004／T005 可与 T002 并行
- **消费者**: P31 基线作者、主会话、下一位改这四个测试文件的作者
- **gate_cmd**: `npx --no-install vitest run tests/contract/make-decision-flows.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/close-sidecar-and-archive.test.mjs tests/e2e/stage-runtime-five-stage-e2e.test.mjs`
- **oracle**: ORACLE-P27-P6-AMBIGUOUS、ORACLE-P27-SAVE-LEVEL、ORACLE-P27-CLOSE-SIDECAR（行 id 落在 `tests/support/gate-removal-rows.json`）；ORACLE-P27-TEXT-NEGATIVE（落在 `tests/contract/make-decision-flows.test.mjs` 的 `describe('P7 负对照…')`）；ORACLE-P27-PRDFIRSTWRITE／ORACLE-P27-PLANNINGBINDING／ORACLE-P27-DISPATCHSUPPLY（T006 补行后落在同一 JSON）。**未建前判法**：`gate-removal-rows.json` 尚未落盘时按 `--row=<id>` 的行 id 判；落盘后按 JSON 的 `oracle` 字段判；ORACLE-P27-TEXT-NEGATIVE 在 T003 之前按 `describe` 标题存在与否判，落盘后按标签判；ORACLE-P27-T001、ORACLE-P27-T002、ORACLE-P27-T004、ORACLE-P27-T005、ORACLE-P27-T006
- **evidence_path**: planned: quality/evidence/converge/P7/readiness/index.json（任务根；包 7 的就绪读数）＋`planned: quality/evidence/build-code/P27/acceptance/index.json`（任务根；Phase 27 的验收原件）
- **STOP**: 任一行 `NO_EFFECT`、目标树出现 diff、冻结文件出现 diff、或门未落盘却写 `proven` 时停对应任务；找该行 owner 修；基线红原件不删，其余安全工作继续
- **覆盖 AC**: AC-P27-001…007（判据在 spec 的 Appendix A（续）；R23-a…e 五件与之一一对应，编号以 spec「20 包编号对照」为准）
- **Done**: 前置＝就绪表 9 条有真实读数；完成条件＝验收 1–7 各有本次运行产生的原件与独立判词；
  行状态里，T001／T002 的三行必须是 `proven`，T006 的三行允许 `declared`（但不得写成 `proven`），
  没有第四种状态

## 派发预算

- **各次派发做什么**：T001 与 T002 由 `p27-net-author` 一人串行（同改 `tests/support/` 两个文件）；
  T003 由 `p27-text-reviewer` 写（另一文件，可与 T002 并行）；T004 由 `p27-boundary-reader` 出账
  （只读，可与 T002 并行）；T005 由 `p27-trace-reader` 出表、`p27-replay-runner` 跑回放
  （可与 T002–T004 并行）；T006 由 `p27-newgate-binder` 在三包落盘后补行（串行在最后）。
- **哪一段与谁并行**：T002／T003／T004／T005 四条互不写同一文件，可并行；T001 必须先完成；
  T006 不并行（要读三包落盘后的当前字节）。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P27-001**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-001/verdict.md`）
- **AC-P27-002**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-002/verdict.md`）
- **AC-P27-003**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-003/verdict.md`）
- **AC-P27-004**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-004/verdict.md`）
- **AC-P27-005**：pass；独立窄复判 pass；索引 residual 的旧 incomplete 已对账（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-005/verdict-independent-recheck.md`）
- **AC-P27-006**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-006/verdict.md`）
- **AC-P27-007**：pass（证据：`quality/evidence/build-code/P27/acceptance/AC-P27-007/verdict.md`）
