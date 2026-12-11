# Phase P2 — 拆包两次展示有固定格式，意图翻译一眼可见

本文件写给本 Phase 的实施者、独立审查者与下一位拆包执行者；读完要能说清改哪两段技能正文、怎么证明新格式可照做，以及哪三条事实还没接上。

> 写作标准只读 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；本文件不复述。
> 验收写法与档位只读 `docs/architecture/test-asset-governance-rules.md` 与 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 卡内编号第一次出现就带人话名：R-17.1 是「交接包不把完整需求压成少数顶层项」，R-18.2 是「意图展示四段模板」，R-19.1 是「意图翻译放最前」，R-14–R-22 是九组需求（旧改选择、需求发现、共用机制、闸失败、展示模板、意图格式、T004 对齐、模块拆分、拆包简化），P1 是「共用机制与两档需求发现」包、P6 是「改进与简化拆包」包，AC 是验收编号，T 是任务编号，U 是未决轴，G1 是「5 条需求没有覆盖目标」的缺口编号，INT 是覆盖核对里的意图条目编号，S1–S8 是交接闸的八个停点编号。

## 为什么现在做，依据是什么？

用户两次否决拆包展示：第一次把 57 条需求子项压成 4 个顶层项，被判「需求发现与交接闸彻底失败」；第二次是四列大表，被判「那么多文字，根本看不清」。
原话在 `quality/evidence/raw-requirements/2026-12-11-user-feedback-gate-failure.md` 与 `…-format-and-modules.md`，答复原件在 `quality/evidence/decision-log-refs/talk/05-intent-rejected.json`、`06-format-and-modules.json`。
现在做不到的是：技能正文把「意图翻译」排在四行最后（`skills/task-breakdown/SKILL.md:82`），第 9 条①的四样只有一句、没有写法与落盘位置（同文件 `:163`）；交接包只写「需求全集」，没写「组只作导航、逐条带来源/意图/依赖」（`workflows/make-decision/SKILL.md:284`）。
不修的后果：下一次拆包仍靠临场发挥，用户第三次读不清，闸第三次失效。
做成什么样：下一位执行者照技能正文就能写出两份展示，一条需求一个小节、意图翻译第一段、每条带依赖、不用表格；拆包结果一次给全四样，且写进现有读器认的三节。

## 本 Phase 服务哪些需求与意图？

> 说明：本任务 `decision-log.md` 还没有包条目（74 行，停在需求发现与交接），六列表的「需求原句」与「意图翻译」暂从意图四件与交接包同段抄，主会话并入包表后改指针（缺口 U0，owner 主会话）。编号按本包 12 条子项的行序写。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包2-1（R-17.1–17.4） | 「交接包保留完整需求集（组＋子项），每条有来源、意图、依赖；不把分组当压缩」；「按组分节，每条用「需求｜来源｜原句｜意图翻译」四段一行；一次展示全部；不用密集表格」 | `quality/evidence/requirements/2026-12-11-requirement-intents.md:196-222` | 交接包与展示都保留全部子项；组只作导航；每条带来源与依赖；展示可读、可逐条确认 | 拆包执行者｜接包后第一次写交接包或展示时｜`…-requirements-handoff.md` 与意图四件｜看到 57 条子项逐条在、每条有来源与依赖｜不做：不改来源清单与分母 | 本卡「任务 3」与「任务 1」 |
| 包2-2（R-18.1–18.5） | 「第 0 条先展示全部意图并逐条确认；确认后才走第 1–9 条；拆包完成后再展示结果」；「一次展示包清单、覆盖双向差集、依赖、每包人话卡四样」 | 同上 `:226-259` | 两个展示点固定，顺序固定；两个模板写进正文并配反例 | 拆包执行者｜第 0 条确认前与第 9 条① 交卡前｜意图四件与拆包包清单｜看到意图展示在前、结果展示四样齐｜不做：不把展示挪到方向审之后 | 本卡「任务 1」与「任务 2」 |
| 包2-3（R-19.1–19.3） | 「每条先给意图翻译（加粗或引用块，2–4 句），来源和原句作为依据放后面」；「只在本条规定的展示点按模板展示」 | 同上 `:263-282` | 意图翻译是视觉重心；来源与原句退到依据位；展示点之外不贴原始需求 | 拆包执行者｜写每条展示时｜意图四件结论｜看到每条第一段就是「这条要我做什么」｜不做：不随手贴原始需求或摘要 | 本卡「任务 1」 |

**版式口径两读（不遮掩）**：R-17.2 的原句含「四段一行」，交接包 `:103` 却写「每条一个小节，不用密集表格或一行四段」，R-19.1（时间在后，10:28 用户答复后新增）写「标题→意图翻译引用块→来源→原句」。
本卡取后者：一条一个小节、四个字段各成一段，「四段」指四个字段而不是四条挤在一行；原句「四段一行」按「一条需求内四段齐全」读，不按字面单行读。这条读法写进 T201 的正文与反例，不留口头约定。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`skills/task-breakdown/SKILL.md` 的第 0 条展示段与第 9 条① 各有一套可照做的模板，逐条核对得出「四段齐、结果四样齐、顺序对」；对应原问题＝用户两次否决的展示失败（R-17.2、R-18.1、R-18.3、R-19.1）。
- **非目标**：不新增生产检查器（R-22.2 的完整性检查器归 P6）；不改第 9 条②–④与「未展示不得送审」句（P6）；不改 `#package-cards` 四样；不改逐需求表模板与规模表（P6）；不写 spec、不写索引、不改决策日志、不改其他包文件。
- **改动前**：四行模板存在但意图排最后（`SKILL.md:82`）；第 9 条① 四样只有一句（`:163`）；反例附件没有展示形状反例；交接包④ 不写「组只作导航」。
- **改动后**：第 0 条写死「一条一个小节、四段各一段、意图翻译第一段、每条带依赖、不用表格」与完成信号；第 9 条① 在保留原句后写死四样各自的写法与「只报包名即没展示」；方法开头写死两个展示点的顺序；反例附件补展示反例；交接包④ 写死组只作导航与逐条三样。
- **与相邻 Phase 的边界**：读 P1 的共用步骤清单与第 0 条闸挂载点（P1 未落地时只写现有位置，不称已接线）；交给 P6 两套模板定稿与「未展示不得送审」的强制点；本卡只交顺序描述，不交强制点。
- **主要风险**：改了正文但三份既有测试被撞红。替代走法：先按各任务的硬字符串清单逐条保留，再写新句；代价是多花一轮对照，换来不同批修测试。
- **回退四件**：
  - 单提交 revert：本 Phase 每个任务各交一个提交（T201、T202、T203），整 Phase 回退按反向顺序 `git revert <T203 提交> <T202 提交> <T201 提交>`；若主会话把三个任务合成一个提交，则 `git revert <该提交>` 一条命令撤完。
  - 最小可撤单元：一个任务提交＝一个可单独撤的单元；只撤 T203 时交接包④ 回到旧句，只撤 T202 时第 9 条① 与方法开头顺序句回旧，前序任务的展示段不受影响。
  - 触发条件：改后三份既有测试任一份红且照硬字符串清单补不回；或展示记录过不了现有读器的三个题头且无法在本次改内修好；或 P1 落地后与本卡展示段冲突、重读字节后仍不能并存。
  - 恢复判据：revert 后 `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 与 `node --test tests/contract/task-breakdown-wiring.test.mjs` 全部退出 0；`git diff` 只剩本卡与证据文件；材料检查 errors 不比回退前多。
- **下一步**：P6 读本卡定稿的两套模板，写逐需求表模板、检查器与第 9 条②–④。
- **动手前必读**：本卡「开始前读什么？」表。
- **未决事实**：U0 决策日志包条目未写（owner 主会话）；U1 P1 挂载点未落地（owner 主会话/P1）；U2 普通路线意图正本与包目录不在 `decision-log.md`，现有读器读不到（owner 主会话/检查器维护者；恢复时若补 `需求意图表`，它就是唯一正本，`…-requirement-intents.md` 退回「来源原件」，两处冲突以 `decision-log.md` 为准，不并存两个权威）；U3 R-17.2、R-18.1、R-18.3、R-18.5 在覆盖核对附录 A 无 INT 目标（owner 覆盖核对记录者）；G3 交接包 §7 仍写「独立分母 309 条」，与当前 314 冲突（owner 主会话；恢复条件＝改为 314、写明 57 条子项与 R-22 已入分母、重跑 S1–S8 并把读数落盘；恢复前不写「S1–S8 全过」）。U0/U1/U2 不阻写正文，阻「已接线」声明；U3 只影响这 4 条的验收写法；G3 不阻本卡，但卡与验收都不引旧数、不声称 S1–S8 全过。

### 开工就绪表

每条命令写卡前真跑过（2026-12-11，工作树 `c08ee2bd`）；读数与退出码见「证据」列。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --short HEAD` | 0 | `quality/tests/P2-baseline-sha256.output` | 机器 | 计划负责人 |
| `shasum -a 256 skills/task-breakdown/SKILL.md` | 0 | `quality/tests/P2-baseline-sha256.output` | 机器 | 计划负责人 |
| `shasum -a 256 skills/task-breakdown/references/拆包第0至9条正反例.md workflows/make-decision/SKILL.md` | 0 | `quality/tests/P2-baseline-sha256.output`（改前 `14c4a4e1…`／`65c2921…`，改后重算并记差异） | 机器 | 计划负责人 |
| `shasum -a 256 specs/clean-architecture-legacy-change-20261211/phases/index.md` | 0 | `quality/tests/P2-baseline-sha256.output`（索引已由主会话落盘，材料检查 exit 0） | 机器 | 计划负责人 |
| 人判：P1 供件是否落地（共用步骤清单＋第 0 条闸挂载点） | 读到 P1 卡与当前字节 | `quality/evidence/build-code/P1/` 为空（本卡写卡时） | 人 | 主会话 |

行改动（2026-12-11，实施者，与 P4 同法）：原第 2 行 `test -f` 无输出被空输出门拒绝，改等价可读探针 `shasum`；原第 4 行 `run-checks.mjs` 不在只读允许表且期望与当时读数不符，改为只读 `shasum`。真实材料检查命令仍在「怎么验证？」节，就绪表只做只读探针。

## 这一 Phase 给谁用，什么时候用？

> `p2-phase-runner`（本 Phase 实施者）｜开发完成后第一次照新正文写展示时｜拿 `skills/task-breakdown/SKILL.md` 改后字节与 `…-requirement-intents.md` 的真实需求｜看到一份每条意图翻译第一段、四段齐、带依赖、无表格的展示记录｜不做什么：不改分母、不改来源清单。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/task-breakdown/SKILL.md:42-44`、`:82-85`、`:163` | 确认四行模板与第 9 条① 的现有位置与要保留的原句 | 改前、改后各一次 |
| `skills/task-breakdown/references/拆包第0至9条正反例.md:11-18`、`:60-63` | 在第 0 条与第 9 条两段补形状反例，不新建文件 | 改前 |
| `workflows/make-decision/SKILL.md:281-285` | 只改交接包八类内容④，保 200 行预算与其余七类不动 | 改前 |
| `tools/cli/check-stage-steps.mjs:1610-1988` | 现有读器要的三节标题与子结构、四件、①②③④；本卡不新增检查器 | 设计前 |
| 三份既有测试（见 T201/T202 的「怎么做」） | 抄下硬字符串，改后保持绿 | 改前、改后 |
| `quality/evidence/requirements/2026-12-11-requirement-intents.md:194-282` | 12 条需求的四件与两条版式口径 | 写卡与验收前 |
| `quality/evidence/build-code/P2/p2/03-converge.md` | 十一格卡、J1–J8 已定判断、U1–U3 未定轴 | 开工前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/p2-intent-display.test.mjs`、`tests/contract/p2-result-display.test.mjs`、`tests/contract/p2-handoff-fullset.test.mjs`。
- **修改**：`skills/task-breakdown/SKILL.md`、`skills/task-breakdown/references/拆包第0至9条正反例.md`、`workflows/make-decision/SKILL.md`（只第 284 行那一类）。
- **禁止改动**：`skills/task-breakdown/references/问题陈述模板.md` 等其余四份附件（P6 的逐需求表模板另立新文件）；`#package-cards` 与规模表节（P6）；第 9 条②–④ 与前置编排（P6）；`tools/cli/check-stage-steps.mjs`、`tools/cli/run-checks.mjs`（读器归检查器维护者）；`spec.md`、`phases/index.md`、`decision-log.md`（写主＝主会话）；其他包目录与材料。

逐文件责任：

- `skills/task-breakdown/SKILL.md`：唯一 writer 本 Phase 实施者；consumer 是下一位拆包执行者与现有读器；依赖输入是改前字节与三份测试的硬字符串。T201 写第 0 条与四行段，T202 写方法开头顺序句与第 9 条①，同一文件串行。
- `skills/task-breakdown/references/拆包第0至9条正反例.md`：唯一 writer 本 Phase 实施者；T201 改第 0 条段（含替换原来那条「一条压成一行」的正例），T202 补第 9 条段；串行，后写者先读前写者字节。
- `workflows/make-decision/SKILL.md`：唯一 writer 本 Phase 实施者（只第 284 行）；改前重读 P1 在该文件的当前字节，不碰 P1 的共用步骤节。
- 三份测试：各自 writer 是写对应任务的人；只读被测文件，不写仓库其它位置。

- **读集**：本卡、`03-converge.md`、`01-intent-gate.md`、上面「开始前读什么？」表里的全部路径。
- **定序写主**：`skills/task-breakdown/SKILL.md` 与反例附件由本 Phase 实施者一人串行；与 P1、P6 的交接按 v2 §10.2（P1→P2→P6），本 Phase 开工前重读 P1 字节。
- **接口符号清单**：N/A — 无共享符号；对外只有 Markdown 锚点 `#breakdown-method`、`#intent-translation` 与测试断言字符串。
- **合并责任**：本 Phase 实施者提交；冲突回原 writer 串行，不建第二协调账本。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不存进度。

## 展示记录的形状（T201/T202 共用，写给执行者与读器）

文件：`quality/evidence/breakdown/<task>-display.md`。标题树固定如下（现有读器 `check-stage-steps.mjs:1610-1988` 按这三个题头找节，缺一节即记缺）：

```text
# <task> 展示记录
## 意图翻译（第 0 条）
### 组：R-17 …
#### 需求 13：R-17.1 交接包不压缩完整需求集
> **意图翻译**：2–4 句，写「这条要我做什么」
- **根本问题**：…
- **什么才算真被解决**：…
- **理解错的样子**：…
- **预期方案**：…
- 来源：`<原件路径#行>`
- 原句：「…」
- 依赖：<前置需求序号或前置任务>，没有写「无」与理由
## 拆包结果展示（第 9 条）
### 包清单
### 覆盖（双向差集）
#### 覆盖表
#### 方向一：源 − 覆盖
差集 = ∅
#### 方向二：覆盖 − 源
差集 = ∅
### 依赖
### 每包人话卡
#### 包 1：<一句人话名>
① … ② … ③ … ④ …
```

三条硬约束：`需求` 后必须是**纯数字序号**（读器按 `需求 (\d+)` 取号，全展示连续编号，编号放标题里），序号要与意图正本一致；`组` 只作导航标题，组下列全部子项，不写「共 N 条」；意图翻译引用块写 2–4 句，少于 2 句判没写。
**四件写两处、只认一处正本**：四件的正本仍是 `requirements.source` 指向的意图原件（`SKILL.md:80` 的机器契约），展示记录里按四标签再写一遍只是让现有读器与读者能逐条核，不拿展示记录当正本；两处不一致时以正本为准。

## 每张任务卡怎么写？

### T201：第 0 条能照新模板写出意图展示

为什么做：四行模板把意图翻译排在最后，用户看不清「这条要我做什么」；第 0 条也没有落盘位置，展示完没证。
谁在什么时候用：`p2-intent-writer`（未参与实现的独立子代理）｜开发完成后第一次写展示时｜拿 `…-requirement-intents.md` 的 51 条入包需求＋6 条跨包过程约束｜看到一份每条意图第一段、四段齐、带依赖、无表格的展示记录｜不做什么：不改分母与来源清单。
交付什么：第 0 条展示段改成固定块模板，并写死展示记录路径 `quality/evidence/breakdown/<task>-display.md`、题头「## 意图翻译（第 0 条）」与完成信号；反例附件补三条展示反例（表格、压缩、意图排后）。失败信号：展示里仍出现表格行、意图翻译排在来源后、缺依赖行。
不做什么：不碰第 9 条、不改 `check-stage-steps.mjs`、不新增检查器。
前置：本卡「展示记录的形状」与 `03-converge.md` 的 J1–J3、J7、J8 已定；改前先跑基线：`npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 与 `node --test tests/contract/task-breakdown-wiring.test.mjs`，期望两份都退出 0 并记原输出。
怎么做：把 `SKILL.md:42-44` 换成块模板（标题树按上节；`>` 引用块写意图翻译 2–4 句；四件作 `- **根本问题**` 四行，正本仍在意图原件、记录里是副本；`- 来源`／`- 原句`／`- 依赖` 三行）；把 `:82-85` 改成「四行是四个字段，不是四列表」＋排布顺序＋「四段一行」按「一条需求内四段齐全」读＋两组「四种…直接判失败」；反例附件 `:14` 换成分段块正例并加反例五/六/七。
先落 `tests/contract/p2-intent-display.test.mjs` 再跑 RED：RED 必须是**断言失败**（新模板字符串与块形状不存在），不许拿「测试文件还不存在」当 RED。
硬字符串（三份既有测试，改后必须仍在）：`一次展示全部需求四行`、`逐条确认`、`完成信号（两条）`、`全部需求的四行齐`、`用户确认原答`、`未确认…不进第 1 条`、`开工先读两份原件`、`两份原件都 active 后`、`核头字段与版本`、`requirements-discovery-gate`、`判法只读正本`、`不复述`、`coverage-check.md`、`登记不是放行`、`不开工`、`S1`–`S4` 名、`四种反例必须停`、`轻档`、`S1–S4`、`不减件`、`S1–S8`、四问（`要达成什么`／`谁受益`／`怎么算达成`／`什么不算达成`）、`约束`＋`假设`、`decision-log`＋`需求`、`六列`＋`不进`、`package-context.md` 与「原始需求翻译契约」同段。
怎么验收：AC-P2-01；门禁两条一起跑。① `npx vitest run tests/contract/p2-intent-display.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`：RED 时新测试断言 nonzero，GREEN 0。② `node --test tests/contract/task-breakdown-wiring.test.mjs`：改前与改后都必须 0（它是 node:test，装不进 vitest 命令；A8 的四问／`约束`+`假设`／`六列`+`不进` 由它看着）。两条都绿才算 GREEN。
证据：`quality/evidence/build-code/P2/acceptance/AC-P2-01/`（consumer-run 展示记录、shape 读数、verdict）。
下游（含何时停）：T202 读 T201 改后的第 0 条字节；形状断言不过或既有测试红时停 T201，回本任务修，不往下走。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T201
- **来源 / FR / AC**：第 0 条展示块可照做；来源 R-17.2、R-17.3、R-18.2、R-18.5、R-19.1、R-19.2（`…-requirement-intents.md:203-215`、`:233-259`、`:263-275`）；FR-P2-001（已在 `spec.md` 的 FR/AC 定义与需求追踪表落盘；三位编号是检查器认的写法，等价派发口径的 FR-P2-01）；AC-P2-01
- **Inputs**：`skills/task-breakdown/SKILL.md` 改前字节（`8684848f…`）、反例附件改前字节（`14c4a4e1…`）、三份既有测试、意图四件；producer＝本卡，consumer＝T202 与下一位拆包执行者
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`（第 0 条与 `#intent-translation` 的四行段）、`skills/task-breakdown/references/拆包第0至9条正反例.md`（第 0 条段）、新增 `tests/contract/p2-intent-display.test.mjs`；不改代码符号（N/A — 纯 Markdown 与契约测试，无运行符号）
- **Action**：按「怎么做」替换两段正文、补三条反例、写一份形状断言测试（正例块通过；表格块、意图排后块、缺依赖块判红）
- **Usage scenario**：`p2-intent-writer`｜开发完成后第一次写展示时｜`…-requirement-intents.md` 的 51 条入包需求＋6 条跨包过程约束｜看到每条意图第一段、四段齐、带依赖、无表格的展示记录｜不改分母与来源清单
- **Outputs / failure**：输出＝可照做的块模板与一份通过的展示记录；失败＝表格行、意图排后、缺依赖、既有测试红
- **Boundary / DO NOT TOUCH**：第 9 条与②–④、`#package-cards`、规模表、`check-stage-steps.mjs`、spec/index/decision-log、其他包
- **依赖**：P1（只影响挂载点声明，不阻本任务正文；P1 缺件记 incomplete，不自行补写）
- **Test tier / skill**：contract（静态断言＋形状判定）；技能 `skills/backend-testing/SKILL.md`
- **Scenario / fixture or service**：正例＝57 条真实需求写成的块；反向用例＝四列密表、意图翻译排最后、缺依赖行三条
- **RED/GREEN gate_cmd**：`npx vitest run tests/contract/p2-intent-display.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`；同批 `node --test tests/contract/task-breakdown-wiring.test.mjs`（改前改后都须 0）
- **expected_exit**：RED nonzero；GREEN 0
- **RED target failure**：ORACLE-P2-INTENT-DISPLAY 断言失败：改前字节上缺少新模板字符串与块形状（断言失败，不是测试文件缺失）
- **GREEN oracle**：ORACLE-P2-INTENT-DISPLAY；断言位置＝`tests/contract/p2-intent-display.test.mjs`（本任务新建，标签与断言同批落盘）＋人读协议＋判者 `p2-display-judge`
- **Evidence**：`quality/evidence/build-code/P2/acceptance/AC-P2-01/`（RED 与 GREEN 原件、consumer-run、verdict）
- **Coverage limit**：不判「用户逐条确认真发生过」；那是人读，由 AC-P2-01 的下游判者判
- **STOP / recovery**：既有测试红即停，按硬字符串清单补回；找不到原句时保真实错误与改前字节，回本任务修
- **Done**：前置＝门禁命令真跑、退出码与首行输出留证；完成条件＝57 条按模板写出且形状断言 0 问题、独立判者接受、既有三份测试绿；未验项＝U1 挂载点、U2 正本

### T202：顺序写死、第 9 条① 能写出结果展示

为什么做：第 9 条① 只有一句，执行者只贴包名；顺序没有写在方法开头，方向审又先于展示发生。
谁在什么时候用：`p2-result-writer`（未参与实现的独立子代理）｜开发完成后第一次交拆包结果时｜拿 T201 的展示记录与 6 个包的清单｜看到包清单、覆盖双向差集、依赖、每包人话卡一次给全｜不做什么：不重算分母。
交付什么：方法开头写死两个展示点顺序；第 9 条① 在保留原句后写四样写法与落盘节；反例附件补第 9 条结果展示正反例。
不做什么：不改第 9 条②–④（P6）、不写「未展示不得送审」句（P6）、不改前置编排。
前置：T201 改后字节。
怎么做：在 `SKILL.md:30-32` 后加顺序段（第 0 条展示→第 1–9 条→第 9 条①展示；两个点之外不贴）；把 `:163` 扩成四样写法，四样作①的子项、不占用②–④段号，展示记录指向「拆包结果展示（第 9 条）」节下的 `覆盖（双向差集）`、`每包人话卡` 两个读器认的题头；反例附件 `:60-63` 补正例与两条反例（只报包名、先送审后展示）。
硬字符串（改后必须仍在）：`一次完整展示拆包结果`（原句保留在①开头）、`①`–`④` 四段号、`自派独立上下文`、`ref`、`sha256`、`四态`、`停手项与交卡`、`sha256[^。]*不匹配[^。]*不交`；②③④ 原文一字不动。
怎么验收：AC-P2-02；命令 `npx vitest run tests/contract/p2-result-display.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs`，RED nonzero → GREEN 0。
证据：`quality/evidence/build-code/P2/acceptance/AC-P2-02/`。
下游（含何时停）：P6 读本卡两套模板定稿；第 9 条②–④ 未写前不改它们，发现需改时停并交 P6。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T202
- **来源 / FR / AC**：顺序与结果四样；来源 R-18.1、R-18.3、R-18.4、R-19.3（`:226-231`、`:240-252`、`:277-282`）；FR-P2-002；AC-P2-02、AC-BREAKDOWN-001
- **Inputs**：T201 改后 `SKILL.md` 与反例附件字节；T201 的 57 条展示记录；producer＝T201 与本卡，consumer＝P6 与用户
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`（方法开头、第 9 条①）、反例附件（第 9 条段）、新增 `tests/contract/p2-result-display.test.mjs`；不改代码符号（N/A — 纯 Markdown 与契约测试，无运行符号）
- **Action**：加顺序段；扩第 9 条① 为四样写法（不占②–④段号）；补结果展示正反例；写形状与顺序断言
- **Usage scenario**：`p2-result-writer`｜开发完成后第一次交拆包结果时｜`quality/evidence/breakdown/2026-12-11-breakdown-v2.md` 的包清单与 T201 的展示记录｜看到四样一次给全｜不重算分母
- **Outputs / failure**：输出＝四样写法与通过的展示记录；失败＝只报包名、缺差集、缺依赖、缺人话卡、顺序倒置、既有测试红
- **Boundary / DO NOT TOUCH**：第 9 条②–④、前置编排、检查器、`#package-cards`、spec/index/decision-log、其他包
- **依赖**：T201
- **Test tier / skill**：contract；技能 `skills/backend-testing/SKILL.md`
- **Scenario / fixture or service**：正例＝2 包 3 需求的结果展示；反向用例＝只报包名、先送审后展示
- **RED/GREEN gate_cmd**：`npx vitest run tests/contract/p2-result-display.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs`
- **expected_exit**：RED nonzero；GREEN 0
- **RED target failure**：ORACLE-P2-RESULT-DISPLAY 断言失败：T201 字节上缺少四样写法与节名（断言失败，不是测试文件缺失）
- **GREEN oracle**：ORACLE-P2-RESULT-DISPLAY；断言位置＝`tests/contract/p2-result-display.test.mjs`＋人读协议＋判者 `p2-display-judge`
- **Evidence**：`quality/evidence/build-code/P2/acceptance/AC-P2-02/`
- **Coverage limit**：不判「方向审被拦住」；那是 P6 的强制点，见 AC-P2-02 的未验行
- **STOP / recovery**：P6 未写②–④ 时不停本任务；若发现必须改②–④ 才成立，停并交 P6
- **Done**：前置＝门禁命令留证；完成条件＝四样写法在正文、结果展示按模板写出、独立判者接受、既有测试绿；未验项＝U1/U2 与 P6 强制点

### T203：交接包不再把完整需求集压成几个顶层项

为什么做：第一版交接包把 302 条压成 4 个顶层项，用户判「闸彻底失败」；正文只写「需求全集」，没写组只作导航与逐条三样。
谁在什么时候用：`p2-handoff-writer`（未参与实现的独立子代理）｜开发完成后第一次写交接包时｜拿 12 条需求子项与当前 173 行交接包｜看到组标题下逐条子项、每条带来源锚点、意图四件行锚、依赖｜不做什么：不改来源清单与分母、不重写当前交接包。
交付什么：`workflows/make-decision/SKILL.md` 交接包八类内容④ 写死「组只作导航、组下列全部子项、每条一行带来源锚点、意图四件行锚、依赖」＋一句反例判定；新增契约测试。
不做什么：不改其余七类、不改 200 行预算、不改 S1–S8、不重写当前交接包（主会话的写主动作）。
前置：无（可与 T201/T202 并行；若 P1 已改该文件，先重读字节）。
怎么做：把 `:284` 的④ 扩写为「组只作导航，组下列全部子项；每条子项一行，带来源锚点、意图四件所在行锚（不重复四件正文）、依赖（前置需求编号或前置任务，没有写「无」与理由）」；在 `:285` 后加一句「把一组写成共 N 条而不逐条列，按缺第④类记，不转 active」；测试断言这段文字与一条反例（组压缩）判红。行数算式：57 条一行＋现有 173 行结构里被逐条列出的子项，仍在 200 行预算内（当前交接包 173 行已含 57 条）。
怎么验收：AC-P2-03；命令 `npx vitest run tests/contract/p2-handoff-fullset.test.mjs`，RED nonzero → GREEN 0。
证据：`quality/evidence/build-code/P2/acceptance/AC-P2-03/`。
下游（含何时停）：主会话按新④重写或复核交接包；P1 字节未落地且需要同时改该文件时停，先重读。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T203
- **来源 / FR / AC**：交接包不压缩；来源 R-17.1、R-17.4（`:196-201`、`:217-222`）；FR-P2-003；AC-P2-03
- **Inputs**：`workflows/make-decision/SKILL.md` 改前字节（`6d1502e7…`）、当前交接包 173 行、失败原件 `talk/05-intent-rejected.json`
- **文件 / 符号**：`workflows/make-decision/SKILL.md`（交接包八类内容④ 与其后一句）、新增 `tests/contract/p2-handoff-fullset.test.mjs`；不改代码符号（N/A — 纯 Markdown 与契约测试，无运行符号）
- **Action**：扩写④、加反例判定句、写断言测试
- **Usage scenario**：`p2-handoff-writer`｜开发完成后第一次写交接包时｜`quality/evidence/requirements/2026-12-11-requirements-handoff.md` 与 `…-requirement-intents.md` 的 12 条子项｜看到组标题下逐条子项、每条带来源/意图四件行锚/依赖｜不改来源清单与分母
- **Outputs / failure**：输出＝④ 新判据与通过样例；失败＝出现「共 N 条」式压缩、缺依赖、仍把组当全集
- **Boundary / DO NOT TOUCH**：交接包其余七类、200 行预算、S1–S8、当前交接包正文、spec/index/decision-log
- **Dependency**：无（与 T201/T202 无共享文件；同文件先后重读写在 STOP 里）
- **Test tier / skill**：contract；技能 `skills/backend-testing/SKILL.md`
- **Scenario / fixture or service**：正例＝57 条逐条一行；反向用例＝把一组写成「共 8 条」
- **RED/GREEN gate_cmd**：`npx vitest run tests/contract/p2-handoff-fullset.test.mjs`
- **expected_exit**：RED nonzero；GREEN 0
- **RED target failure**：ORACLE-P2-HANDOFF-FULLSET 断言失败：改前字节上缺少新④ 文字（断言失败，不是测试文件缺失）
- **GREEN oracle**：ORACLE-P2-HANDOFF-FULLSET；断言位置＝`tests/contract/p2-handoff-fullset.test.mjs`＋人读协议＋判者 `p2-handoff-judge`
- **Evidence**：`quality/evidence/build-code/P2/acceptance/AC-P2-03/`
- **Coverage limit**：不判当前交接包是否已按新④重写；那是主会话的写主动作（AC-P2-03 的未验行）
- **STOP / recovery**：与 P1 同文件冲突时停，先重读 P1 字节；预算装不下 57 条时停，交主会话改判据，不悄悄删子项
- **Done**：前置＝门禁命令留证；完成条件＝④ 新判据在正文、反例可判红、样例逐条在、独立判者接受；未验项＝U3 与 57 条全量重写

## 这一 Phase 怎么验收？

### 验收 1：AC-P2-01 陌生人照第 0 条写出全套意图展示

- **怎么验**：开发完成后，未参与实现的 `p2-intent-writer` 只拿改后的 `skills/task-breakdown/SKILL.md` 第 0 条与真实需求原件（`…-requirement-intents.md` 的 51 条入包子项＋`breakdown-v2.md §10.4` 的 6 条跨包过程约束），照新模板写本任务的展示记录。
- **测试数据从哪来**：`quality/evidence/requirements/2026-12-11-requirement-intents.md` 与 `quality/evidence/breakdown/2026-12-11-breakdown-v2.md` 的真实条目；`quality/evidence/decision-log-refs/talk/06-format-and-modules.json` 的用户原话。不合成数据。
- **怎样算通过**：57 条逐条一个小节，且按 R-14–R-22 与 P 组（10 组）分节有组标题；每条四段齐、意图翻译第一段且 2–4 句、依赖行在、无表格行；`p2-display-judge` 读完写 `verdict.md`＝pass 并接受这份记录作下游输入。
- **失败长什么样**：任一条缺意图翻译/来源/原句/依赖；出现四列密表；意图翻译排在来源或原句之后；条数少于 57；组被压成「共 N 条」。
- **反例**：把 R-17.2 写成一条四列表格行，形状断言必须判红并指出缺「意图翻译第一段」。
- **证据是哪一份**：目录 `quality/evidence/build-code/P2/acceptance/AC-P2-01/consumer-run/`（内含 `display.md`、`shape.txt`），判定件 `verdict.md`。
- **谁判**：`p2-display-judge`（未参与实现与写卡的独立子代理）。
- **什么条件停手**：形状断言失败回 T201 修并复测本条；既有测试红同样回 T201。
- **证明哪几条需求**：R-17.2、R-17.3、R-17.4（只证「R-17 已进需求集」与「失败原件仍可读」两件：`grep -c 'R-17' …-requirement-intents.md` 与打开 `talk/05-intent-rejected.json`）、R-18.2、R-18.5、R-19.1、R-19.2。
- **判据时点**：T201 GREEN 后、T202 完成前即可判（不晚于 Phase 收口）。
- **现场来源**：本阶段 T201 产生的第 0 条正文与 consumer-run 展示记录。
- **陌生人首步回放**：`quality/evidence/build-code/P2/acceptance/AC-P2-01/face-1/`；答五件：首读 `#intent-translation` 四行段、首改第 0 条展示段、先跑 `npx vitest run tests/contract/p2-intent-display.test.mjs`、期望 GREEN 0、卡住原句照抄。
- **回放钉 sha**：对 `skills/task-breakdown/SKILL.md` 与反例附件逐个 `shasum -a 256`，回放与交付两批逐文件相等。
- **下游角色**：另一子代理 `p2-display-judge`｜与实现者不同上下文｜接受动作＝读 `display.md` 与 `shape.txt` 写 `verdict.md`，产物落 `…/AC-P2-01/verdict.md`。

### 验收 2：AC-P2-02 照第 9 条① 写出四样齐的结果展示，且不碰 P6 的节

- **怎么验**：开发完成后，未参与实现的 `p2-result-writer` 拿 T201 的 57 条展示记录与 6 个包的清单，照新第 9 条① 写结果展示；再用只读命令核写集没越界。
- **测试数据从哪来**：T201 的 `consumer-run/display.md`（真实件）与 `breakdown-v2.md §10.3` 的 6 张包卡（真实件）；包清单取其中 2 包做最小结果展示。
- **怎样算通过**：展示里包清单、覆盖双向差集、依赖、每包人话卡四样齐；差集两方向各一行、空写 `∅`；题头与「展示记录的形状」一节逐字一致；`git diff --name-only` 只含本卡写入集 6 个文件，且第 9 条②–④ 与 `#package-cards` 字节未变；`p2-display-judge` 接受。
- **失败长什么样**：只报包名；差集只算一个方向或写「非空」不列编号；缺依赖或缺人话卡；展示被挪到方向审之后；改到②–④ 或 `#package-cards`。
- **反例**：只贴「包 1…包 6」六行名字的版本，形状断言必须判红并指出缺覆盖双向差集与每包人话卡。
- **证据是哪一份**：目录 `quality/evidence/build-code/P2/acceptance/AC-P2-02/consumer-run/`（内含 `result-display.md`、`shape.txt`、`scope.txt`；`git diff --name-only` 与两段字节比对），判定件 `verdict.md`。
- **谁判**：`p2-display-judge`。
- **什么条件停手**：四样缺一、越界改动或既有测试红，回 T202 修并复测本条。
- **证明哪几条需求**：R-18.3、R-18.4、R-19.3；R-18.5 的结果展示反例段由本条一并证；R-18.1 只由正文顺序句部分兑现，运行时不判，见未验行。
- **判据时点**：T202 GREEN 后、Phase 收口前。
- **现场来源**：本阶段 T202 产生的第 9 条① 正文、`consumer-run/result-display.md` 与 `scope.txt`。
- **陌生人首步回放**：`…/AC-P2-02/face-1/`；答五件，卡住原句照抄。
- **回放钉 sha**：同验收 1 的两个文件逐文件 sha 两批相等。
- **下游角色**：另一子代理 `p2-display-judge`｜不同上下文｜接受动作＝写 `verdict.md`。
- **未验行**：R-18.1 的运行时顺序（未确认不得进第 1–9 条、结果展示先于方向审、展示点之外不展示）没有运行门禁，归 P6 的强制点（owner P6）；本条只判顺序写在正文与展示记录节序对，记 incomplete。

### 验收 3：AC-P2-03 交接包④ 写死「组只作导航」并给出可判反例

- **怎么验**：开发完成后，未参与实现的 `p2-handoff-writer` 按新④ 写一份 3 条子项的最小交接包样例，并对当前 173 行交接包做一次只读核对（数子项、看组标题能不能当全集）。
- **测试数据从哪来**：`…-requirement-intents.md` 的三条子项；当前 `…-requirements-handoff.md`（173 行、57 子项）。
- **怎样算通过**：分两类证据。① 当前交接包只读核对：57 条子项逐条在，每条有来源锚、意图四件行锚、依赖（核对记录写命令与读数）；② 3 条子项的最小格式样例（可选，用于证明④ 可照做）：每条三样齐、无「共 N 条」压缩、`wc -l` 不超 200 行。新④ 正文含「组只作导航、组下列全部子项、每条一行带来源锚点、意图四件行锚、依赖」；`p2-handoff-judge` 接受。
- **失败长什么样**：④ 仍只写「需求全集」；样例出现「共 N 条」；缺依赖；样例超 200 行；把四件正文抄进交接包导致超行。
- **反例**：把一组 8 条写成「本组共 8 条，见下表」的样例，断言必须判红并指出缺第④类。
- **证据是哪一份**：目录 `quality/evidence/build-code/P2/acceptance/AC-P2-03/consumer-run/`（内含 `handoff-audit.txt` 57 条只读核对、`handoff-sample.md` 3 条最小样例、`check.txt`），判定件 `verdict.md`。
- **谁判**：`p2-handoff-judge`（未参与实现）。
- **什么条件停手**：样例超 200 行或子项缺三样，回 T203 修；预算装不下时停并交主会话改判据，不删子项。
- **证明哪几条需求**：R-17.1、R-17.4。
- **判据时点**：T203 GREEN 后、Phase 收口前。
- **现场来源**：本阶段 T203 产生的④ 正文与 `consumer-run/` 样例。
- **陌生人首步回放**：`…/AC-P2-03/face-1/`；答五件，卡住原句照抄。
- **回放钉 sha**：对 `workflows/make-decision/SKILL.md` 逐文件 sha 两批相等。
- **下游角色**：另一子代理 `p2-handoff-judge`｜不同上下文｜接受动作＝写 `verdict.md`。
- **未验行**：当前 173 行交接包按新④ 全量重写、以及「交接包 57 条 ↔ 独立分母 314 条」的双向比对，都是主会话与覆盖记录者的动作（owner 主会话/覆盖核对记录者）；本条只判正文判据、57 条只读核对与 3 条样例，记 incomplete。

**不适用项**：本 Phase 不碰页面、路由、组件与样式，UI 六项不适用（写集无前端文件）。

## 怎么验证？

- RED：三份新测试在改前字节上必须失败，命令、退出码与原输出留 `…/acceptance/AC-P2-0*/red.*`。
- GREEN：三条门禁命令各自退出 0；既有三份测试同批退出 0：`npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 与 `node --test tests/contract/task-breakdown-wiring.test.mjs`。
- 形状判定：测试内自写判定（正例通过、反例判红），不是新生产检查器；运行时不判顺序的缺口写进 Done 的未验行。
- 读器实证：用夹具材料根（含 `decision-log.md#需求意图表` 与包目录、`需求 <序号>` 小节）跑 `breakdownArtifactCheck`，gaps 为空；正式任务上因 U2 未恢复不声称已过（见 `p6-breakdown-current-draft.test.mjs` 的夹具写法）。
- 预算复核：`wc -l` 样例 ≤200 行；读数与前提（哪份字节）同格写。
- 写集复核：`git diff --name-only` 只含本卡写入集 6 个文件。

## 下一消费者拿什么继续？

- **下游**：P6 执行者｜拿本卡定稿的两套模板与反例段，写逐需求表模板、完整性检查器与第 9 条②–④；不重写本卡的展示段。
- **残余与未闭环**：U0 包条目、U1 挂载点、U2 普通路线正本与包目录、U3 G1 的 4 条无 INT、P6 强制点未落地、57 条真实交接包未按新④重写；各带 owner 与恢复条件，未恢复前不写「已接线」、不写「已展示给用户」。
- **停手**：三份新测试或既有测试红、预算装不下 57 条、P1 字节冲突未读时停，回原 writer 修。

## 机器字段（校验器用，人可跳过）

- **Global spec**：`spec.md#实现设计全局权威`（spec 已落盘；本卡的 FR-P2-001/002/003 与 AC-P2-01/02/03 已在该文件定义）
- **Write set**（推荐，不校验）：`[skills/task-breakdown/SKILL.md, skills/task-breakdown/references/拆包第0至9条正反例.md, workflows/make-decision/SKILL.md, tests/contract/p2-intent-display.test.mjs, tests/contract/p2-result-display.test.mjs, tests/contract/p2-handoff-fullset.test.mjs]`
- **Dependency**：`P1`（挂载点，未落地时只写现有位置）
- **Consumer**：下一位拆包执行者、用户、P6
- **gate_cmd**：`npx vitest run tests/contract/p2-intent-display.test.mjs tests/contract/p2-result-display.test.mjs tests/contract/p2-handoff-fullset.test.mjs`
- **oracle**：ORACLE-P2-INTENT-DISPLAY；断言位置=tests/contract/p2-intent-display.test.mjs:1 与人读协议＋判者 p2-display-judge（标签与断言由 T201 同批落盘，不得先写标签）
- **evidence_path**：`quality/evidence/build-code/P2/p2/gate/output.txt`（已存在：卡阶段材料检查真实读数；实现时把 gate_cmd 的 argv/cwd/exit/原输出写入同件）
- **STOP**：三份新测试或既有三份测试红、样例超 200 行、P1 字节未读时停；回原 writer 修，不删子项、不弱化断言。
- **覆盖 AC**：AC-P2-01、AC-P2-02、AC-P2-03
- **Done**：前置（不作完成条件）：三条门禁命令真跑并留 argv、cwd、退出码与原始输出；改后三份文件 `shasum` 与改前基线并列。完成条件（只写效果）：三条 AC 各有独立判者 `verdict.md`＝pass；反例（四列密表、只报包名、组压缩）各判红一次；57 条逐条在且样例不超 200 行；展示记录题头与读器认的三节一致。未验项：U1 挂载点（owner 主会话/P1）、U2 普通路线意图正本与包目录（owner 主会话/检查器维护者）、U3 G1 的 4 条无 INT（owner 覆盖核对记录者）、R-18.1 运行时顺序（owner P6）、R-17.4 的「交接包/展示/覆盖核对按修复后重做」剩余面（owner 主会话/覆盖核对记录者）、57 条真实交接包重写（owner 主会话）。六项记 `incomplete` 并写恢复条件；不写通过。

## AC 状态（收敛阶段）

> 材料门读的是 AC 承接槽；本阶段只收敛材料，所有 AC 未实现，统一记 `incomplete`，不冒充 pass。实现后由各 AC 判者改本槽。

- **AC-P2-01**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-P2-02**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
- **AC-P2-03**: pass — 交接包已重写为 57 条逐项（96 行），独立判者 `verdict-r5.md`：来源 57/57、意图四件行锚 57/57、依赖理由 57/57。
- **AC-BREAKDOWN-001**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
