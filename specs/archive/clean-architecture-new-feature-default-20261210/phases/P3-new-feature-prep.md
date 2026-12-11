# Phase P3 — 复杂新功能的材料准备与判定只对新功能生效

本文件写给本 Phase 的实施者、独立测试者、独立审查者，以及包 4 与新功能作者；读完要能说出先改哪个文件、先跑哪条命令、缺件停在哪一句、旧材料为什么不会变红。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 全局产品契约与全局实现设计归 `spec.md`，本文件只写本 Phase 增量，不复制、不改写。
> 验收写法：`docs/architecture/test-asset-governance-rules.md`；档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 机器字段块的标题与块内标签按原词逐字读取；「校验器用，人可跳过」是固定标记，不删不换。

## 为什么现在做，依据是什么？

现在「新功能默认走整洁架构」只写在规范里，没有一处程序事实在管它。材料检查（`validatePostPhaseContract`）只判结构齐全：spec/index/Phase 在不在、写集对不对、AC 有没有 Phase 承接；它不知道「这条功能有没有业务规则、业务规则的四样住在哪、规则在哪个副作用之前生效」。spec 模板也没有承载位：`## 实现设计（全局权威）` 只有代码锚点、接口与失败语义、需求到阶段追踪、全局验证策略四节。两份审查合同没有架构维度核对项。开工核对（`evaluateBuildCodeReadiness`）在 `:1473` 调完合同后，`:1501-1518` 同指纹旧 pass 直接复用、`:1838` 才写游标——任何放在复用之后的新判定都会被缓存跳过。

- **结果**：复杂新功能的计划材料里，每个承载新功能的模块一块四样（业务规则／调用入口／执行步骤／唯一合同），各指到 `specs/modules/<模块>.md#<节>`（未标准化模块写 `AGENTS.md#核心模块`＋T005 入口），且「调用入口」写清规则在哪个副作用之前生效；缺任一件、缺时点、把时点写到副作用之后，同一条入口非零并点名「哪个模块块的哪一行、哪个 Phase、owner」；不是新功能的材料与 archive 材料退出码不变；判定发生在缓存复用与写游标之前（`:1473` 的同一次解析，`:1475` 抛出）。
- **非目标**：不做全局材料检查（用户 S-01 范围 A 已否）；不改五条架构规则与合同正文（T002 写主）；不改普通/小改动流程与宿主接线（包 4）；不新建公共命令、CLI flag、第二套审查轮或进度账；不改 `spec.md`、`phases/index.md`、`decision-log.md`（主会话单写主）；不做全仓迁移。
- **与其它 Phase 的区别**：P1 交三层代码与合同；P2 交模块文档/索引/六场景（四样锚的提供方）；本 Phase 只交「判定＋承载位＋三处消费」，不替 P1/P2 验收模块内容，也不替包 4 验收宿主；P4 做普通/小改动宿主接线。
- **依据**：
  - 用户原话与范围：`quality/evidence/breakdown/2026-12-10-t004/00-intent.md:17-20`（R-13 四件）；`quality/evidence/decision-log-refs/talk/2026-12-10-t004-scope-a-5packages.md:8-18`（S-01 范围 A、S-02 五包、S-03 宿主这次补、S-07 四样指代码）。
  - 「不是全局检查」的三处原文：`quality/evidence/requirements/2026-12-10-full-requirement-inventory-v2.md:83`、`:113`、`:157`。
  - 拆包要求：`quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:20-24`（整链）、`:26-29`（时点）、`:31-34`（适用性）、`:66-74`（供件）、`:90-92`（8 处调用点）、`:94-97`（合同消费与漂移）。
  - 代码与夹具事实：`quality/evidence/research/2026-12-10-code-entry-survey.md:189-227`、`:284-303`、`:340-342`、`:501`；本包新增读数 `quality/evidence/spec-maker/P3-prep/p3-readiness-absence.output`、`p3-readiness-src-absent.output`。
  - 规格增量：`quality/evidence/spec-maker/P3-prep/spec-delta-P3.md` 的 FR-PREP-001..003 与 AC-PREP-001..003。

## 本 Phase 服务哪些需求与意图？

`decision-log.md` 仍是旧四包设计、没有 v6 的包 3 行；本表按需求全集与 00-intent 的行位回指，差异登记在 `quality/evidence/spec-maker/P3-prep/11-reconcile.md`（owner 主会话）。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-13 | 「新功能开工前先查索引找模块……计划里的四样从模块文档取……这是一步材料准备，不是给所有材料加全局检查，不影响旧任务和夹具」 | `00-intent.md:17-20`；`inventory-v2.md:21` | 新功能材料未备齐就别开工，但只挡住新功能 | 新功能作者｜写计划材料时｜`spec.md` 的四样节｜拿到四行锚与符号｜不改旧材料 | 任务 1 的四样承载位＋验收 1 |
| CARD-01 | 「缺必要边界时开工前收到可修诊断；逐件拿掉规则/接口/用例/合同……游标不动」 | `00c:35`；`00b` CARD-T004-01 | 缺件要能逐件点名，不是一句「材料不合格」 | 实施者｜开工前｜`run-checks` 输出｜看到缺哪件、哪个 Phase 行｜不放宽判据 | 任务 1 的判定＋验收 1 的四条负例 |
| CARD-02 | 「纯读取豁免、仍读回真实行；伪查询不能豁免」 | `00c:36` | 只读展示不硬凑边界；有业务判断的不能装纯查询 | 计划作者｜判断是否适用时｜`rule-tables lookup` 输出｜看到豁免理由与真实行｜不靠自报标签 | 任务 2 的适用性三源＋验收 2 |
| CARD-04 | 「spec 模板/代码锚点承载新增行为的依据、路径、引用」 | `00c:38` | 四样要有落点，不另造一套 | 模板读者｜写 spec 时｜`skills/spec-specify/templates/spec-template.md`｜照模板能填出四行｜不复制规则正文 | 任务 1 的模板节 |
| CARD-06 | 「`validatePostPhaseContract`/`runMaterialChecks` 复用一处适用性判定，不做全局默认」 | `00c:40` | 判定只有一处，旧材料不受影响 | 维护者｜改判定时｜`runtime/stage/new-feature-material.mjs`｜只改一处｜不在两个入口各写一份 | 任务 2 与任务 3 |
| CARD-07 | 「开工核对消费判定，失败非零、不落游标；判定先于缓存复用」 | `00c:41` | 判定必须在复用和写记录之前 | 开工核对者｜`run --action=execute` 时｜readiness 原件与 `facts.jsonl`｜坏材料非零且 facts 不变｜不让旧 pass 放行 | 任务 3 的 readiness 委托＋验收 3 |
| CARD-08 | 「wh-review 两份合同增补架构核对项」 | `00c:42` | 审查能追到规则执行点并质询坏输入 | 审查者｜审计划时｜两份合同｜能问出四样与时点｜不新增审查轮 | 任务 3 的合同核对项 |
| CARD-22 | 「范围与时点、四方向、试点/存量分开、8 处调用点、旧材料不误伤」 | `00c:56` | 适用范围写清，存量不动 | 主会话/审查者｜收口时｜本卡与 `03-converge.md`｜看到比较、清单、存量证据｜不把存量算进增量 | 任务 3 的 8 处表＋验收 2/3 |

- 不承接的行：CARD-05 的宿主侧（展示/确认/派工/首写）归包 4；R-12/R-15 归 P1；R-16/R-20/R-21 归 P2；R-14 归 P5；需求 14、17 明确排除（T005／后续任务）。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

判据同 `workflows/build-plan/SKILL.md#设计必须逐条有源唯一判据`：每个机制、字段、模板节都要指到需求编号或意图行位；指不到的记 `无源增量` 并删。

### 二、删除测试（必答问句）

对每个产出物问：把它删掉，哪条原始需求会受损？答不出的删。

### 三、派发前先做内部调研

- **已有什么**：`validatePostPhaseContract`（`runtime/stage/stage-content-contracts.mjs:1518-2190`，结构判定与 `facts`）；`runMaterialChecks`（`tools/cli/run-checks.mjs:973-1033`，材料检查与二次解析）；`evaluateBuildCodeReadiness`（`tools/cli/stage-runtime.mjs:1462`，就绪表＋合同＋缓存＋游标）；`readTaskTypeFromDecisionLog`（同包 `:33`，读决策日志任务身份）；`spec-template.md` 的设计四节；P2 的模块文档四样与漂移检查；P1 的零 import 判断样板。
- **缺什么**：适用性判定（`grep -rn "新功能\|业务规则\|模块文档" --include='*.mjs' runtime tools` → 0）；四样与执行时点的承载位（模板 `:116-164` 无）；两份审查合同的架构核对项；readiness 在缓存前的判定点；把「判定」与「缓存键」绑起来的字段。
- **为什么不能复用**：`validatePostPhaseContract` 的结构判定不能复用为架构判定——它的输入只有 spec/index/phases 三样文本，没有决策日志与 Task 来源，也没有「四样」这个概念；`readTaskTypeFromDecisionLog` 只能读「规划任务/普通任务」两种，**不能**扩成新功能类型（会给旧材料引入新枚举）；P2 的漂移检查判的是「代码切片 vs 文档字节」，判不了「计划材料有没有引用模块文档」；`evaluateBuildCodeReadiness` 的缓存复用不能直接复用为判定点——它在 `:1501` 就返回，所以判定必须进 `:1473` 的同一次解析。
- **宪法对照**：F5（gate 谨慎添加）——不新增 gate 类型，只在既有材料检查与开工核对里加一个具名判定，且有删除票（见「下一消费者」）；F8（简单优先）——一个零 IO 纯模块＋一处消费，不新建命令/flag/账本；F10（自动化按真实收益）——收益是「缺件在开工前被挡住」，反例可红；F11（控制面受限）——公共七类行为不变，装配点仍是 `stage-runtime`。

### 四、明令禁止的形态

- 为新判定新增 CLI flag、新公共命令、新状态账本或第二套审查轮：不新增。
- 让旧材料、archive 材料或 21 份内嵌「代码锚点」的夹具因为本判定变红：禁止；`applies=false` 时零 error、退出码不变。
- 同义第二套判据：四样只在一处判定（`new-feature-material.mjs`），模板与审查合同只写「怎么填／怎么问」，不再写一套判定逻辑。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `runtime/stage/new-feature-material.mjs`（适用性＋四样/时点 gap） | R-13、CARD-01/02/06、v6 §4/§5 | 删掉它，判定没有落点，缺件回到「没人判」，CARD-01 的「开工前可修诊断」消失 | 保留 |
| `stage-content-contracts.mjs` 末端消费（`require_new_feature`） | CARD-06、v6 §16 | 不接它，纯模块没有消费者，等于空转（交付质量 B 的原样复发） | 保留 |
| `run-checks.mjs` 材料检查传递与错误归并（含 `:1033` 二次解析） | CARD-06、CARD-23 | 不改它，材料检查入口看不见判定，验收命令跑不出红/绿 | 保留 |
| `stage-runtime.mjs` readiness 委托（`require_new_feature: true`） | CARD-07、v6 §5 | 不改它，判定仍会被旧 pass 复用绕过，坏材料能开工 | 保留（不新增缓存键字段，见 T003） |
| spec 模板 `### 新功能材料准备（模块四样）` | CARD-04、R-13、S-07 | 删掉它，材料没有承载位，判定只能判「缺件」而作者不知道填哪 | 保留 |
| `wh-review/contracts/spec-maker.md` 第 5 条、`build-plan.md` spec-maker 行第 5 条 | CARD-08 | 删掉它，审查仍只有泛化问句，审查看不出四样与时点 | 保留 |
| `docs/architecture/move-map.json` 一条登记 | AGENTS「新增机制先登记」 | 不登记，新模块没有职责/consumer/owner/删除条件 | 保留 |
| `tests/contract/new-feature-material-contract.node-test.mjs` | CARD-01/02、AC-PREP-001/002 | 删掉它，缺件与伪查询没有机器判据，AC 不可判 | 保留 |
| `tests/contract/new-feature-material-integration.test.mjs` | CARD-07/08、AC-PREP-003 | 删掉它，「判定先于缓存与游标」「8 处调用点」「整链」都不可判 | 保留 |

反向核对（漏源）：本卡承接的 R-13、CARD-01/02/04/06/07/08/22/23 全部在上表有产出物；不承接的 CARD-05 宿主侧、R-12/R-15、R-16/R-20/R-21、R-14 已在上一节写明归属。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`runtime/stage/new-feature-material.mjs` 一个零 IO 判定；`validatePostPhaseContract`／`runMaterialChecks`／`evaluateBuildCodeReadiness` 三处消费；spec 模板四样承载位；两份审查合同各一条核对项；两个测试文件。对应 FR-PREP-001..003。
- **非目标**：见上节。绕行（唯一删除票）：绕行＝判定先只在「材料检查」一个入口生效、readiness 暂不接；删除条件＝普通/小改动宿主（包 4）与 build-code 开工都接上同一判定后，若 readiness 侧无独立价值即可撤掉 readiness 侧的 `require_new_feature: true`（保留材料检查；判定自然仍先于缓存与游标）；决定人＝P3 审查者与包 4 owner；结束条件＝撤掉后 `npx --no-install vitest run tests/contract/build-code-readiness.test.mjs` 仍全绿且本 Phase 两个测试仍绿。
- **改动前**：适用性判定 0 处；模板无四样；两份合同无架构核对项；readiness 在 `:1501` 复用、`:1838` 写游标；`run-checks --material-root` 对本任务材料 78 errors（本卡写入前 55；旧 spec 未重写，owner 主会话）。
- **改动后**：判定在新功能材料上产生具名 gap；旧材料/archive 退出码不变；判定在 `:1475` 抛在缓存与游标之前（不加缓存键字段）；两份合同各有一条可判核对项（只补既有第 4 问的落点）。
- **与相邻 Phase 的边界**：上游 P1 交三层代码（四样里「业务规则/执行步骤」锚的真身）、P2 交模块文档与四样锚；本 Phase 只消费，不改它们；下游包 4 取同一判定接普通/小改动宿主。
- **主要风险**：判定过宽会把 21 份内嵌「代码锚点」的夹具与 archive 材料弄红（用户明确否掉的结果）；判定过窄会让伪查询靠自报标签过关。若因此返工，替代走法有两条：①把「适用性」收窄为「只看 spec 追踪行」并明写漏判面（代价＝决策日志声明被忽略）；②把判定从「必填四样」降为「只判时点与缺件点名」（代价＝四样回到模板义务）。现在不选：①会漏掉「决策日志要求业务判断而计划自报纯查询」，②会让 CARD-04 失去程序判据。
- **下一步**：包 4 取本 Phase 的判定接普通/小改动宿主；新功能作者按模板四样节写材料。
- **动手前必读**：`runtime/stage/stage-content-contracts.mjs:1518-1560`、`:2026-2065`；`tools/cli/run-checks.mjs:973-1060`；`tools/cli/stage-runtime.mjs:1462-1520`、`:1775-1845`；`skills/spec-specify/templates/spec-template.md:116-164`；`skills/wh-review/contracts/spec-maker.md:31-40`；`skills/wh-review/contracts/build-plan.md:75-87`；`specs/modules/capture-settlement.md:28-62`；`tests/contract/build-code-readiness.test.mjs` 的 33 例；`tests/contract/phase-contract-prose.test.mjs`（改合同会受影响）。
- **未决事实**：P1 三层代码已交付（提交 8eaa6251）；P2 模块文档已提交并标准化（dc0765a8）；**时点次序面**（真实调用确在副作用前）要等 P1 落地后的行号 oracle，未落地前记 `unavailable`＋owner P1，不写成通过；两份 wh-review 合同的写主与复核人（本包提交＋T002 合同 owner 复核，owner T002，最晚 P3 收口前）；普通/小改动宿主信号（owner 包 4）；`spec.md`/`index.md` 共享骨架未重写（owner 主会话；`p3-readiness-runchecks.output` 的 55→78 errors 不算本包验收）。

### 开工就绪表

每条命令写卡时在本机真跑过一次，原输出在任务库 `quality/evidence/spec-maker/P3-prep/p3-readiness-*.output`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-head.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-head.output | 机器 | 计划负责人 |
| `shasum -a 256 skills/spec-specify/templates/spec-template.md runtime/stage/stage-content-contracts.mjs tools/cli/run-checks.mjs tools/cli/stage-runtime.mjs skills/wh-review/contracts/spec-maker.md` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-bytes.output | 机器 | 计划负责人 |
| `node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-new-feature-default-20261210/specs/clean-architecture-new-feature-default-20261210` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-runchecks.output | 人（计划负责人复核；材料检查由 P4 门与 P3 测试覆盖） | 计划负责人 |
| `npx --no-install vitest run tests/contract/build-code-readiness.test.mjs tests/contract/phase-contract-prose.test.mjs tests/contract/run-checks-archive-prose.test.mjs` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-vitest.output | 人（计划负责人复核） | 计划负责人 |
| `test -f src/capture-settlement/domain/reuse-rule.mjs` | 0 | quality/evidence/spec-maker/P3-prep/p3-readiness-src-absent.output | 人（计划负责人复核） | P1 实施者 |
| `node --test tests/contract/new-feature-material-contract.node-test.mjs` | 0 | quality/evidence/build-code/P3/acceptance/AC-PREP-001/verdict.md | 人（计划负责人复核） | 本 Phase 实施者 |
| 人工核对：`specs/modules/capture-settlement.md` 的四样锚与索引可打开 | 全部可打开；已标准化 | `quality/evidence/build-code/P2/acceptance/AC-DOC-001/judge.md` | 人（计划负责人复核） | P2 写主 |

首行读数（写表时实跑，供复核；不是通过判据）：`HEAD` 以当前分支为准；`node=v24.14.0`；`run-checks --material-root` 现为 0、`errors=0`；`test -f src/capture-settlement/domain/reuse-rule.mjs` 现为 0；模板四样节已存在。
## 执行者的读序与回读者的首读

- 执行者读序：`spec-delta-P3.md` → 本卡「任务 1」→ `runtime/stage/stage-content-contracts.mjs:1518-1560` 与 `:2026-2065` → `run-checks.mjs:973-1060` → `stage-runtime.mjs:1462-1520`。**首改顺序一句话**：先写测试拿 RED，再建判定模块，再接合同末端，再改模板；任务 2 首改 `run-checks.mjs`；任务 3 首改 `stage-runtime.mjs`，再两份合同。
- 回读者的首读符号是 `validatePostPhaseContract` 的返回 `facts.new_feature`（验收 1 用它判四样），与执行者首读文件不是同一处；两处分开读，不互相替代。

## 这一 Phase 给谁用，什么时候用？

> `p4-host-writer`｜P3 任务 3 交付后（判定已在材料检查与 readiness 两处生效）｜拿本卡「8 处调用点」表与 `facts.new_feature` 的形状｜在普通/小改动的展示、确认、派工、首写前消费同一判定并留四类信号｜不改判定语义、不改本卡判据。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/spec-maker/P3-prep/spec-delta-P3.md` | FR/AC、PFACT、反例与证据路径的唯一来源 | 开工前 |
| `quality/evidence/spec-maker/P3-prep/03-converge.md` | 三方案比较、D1–D10 已定判断、8 处调用点与整链定义 | 开工前 |
| `runtime/stage/stage-content-contracts.mjs:1518-1560`、`:2026-2065` | 找到合同入口、错误数组与设计四节断言的位置（新判定接在末端，不改四节） | 任务 1 前 |
| `tools/cli/run-checks.mjs:973-1060` | 两次解析的位置与错误归并；`applies=false` 的打印点 | 任务 2 前 |
| `tools/cli/stage-runtime.mjs:1462-1520`、`:1775-1845` | readiness 的合同调用、缓存复用、游标写入三处真实次序 | 任务 3 前 |
| `skills/spec-specify/templates/spec-template.md:116-164` | 四样节插在哪、既有四节怎么不动 | 任务 1 前 |
| `skills/wh-review/contracts/spec-maker.md:31-40`、`build-plan.md:75-87` | 核对项并入哪一问、可判形态怎么写 | 任务 3 前 |
| `specs/modules/capture-settlement.md:28-62`、`specs/modules/index.md` | 四样锚的真实形状（当前仍是「计划住所」） | 任务 1 前 |
| `tests/contract/build-code-readiness.test.mjs` | 33 例的夹具与断言，判新判定接入会不会让它们红（预期不改断言） | 任务 3 前 |
| `tests/contract/phase-contract-prose.test.mjs`、`run-checks-archive-prose.test.mjs` | 改合同字段会受影响的既有面；archive 诊断模式 | 任务 2 前 |

## 每个文件由谁改，先做什么？

- **新增**：`runtime/stage/new-feature-material.mjs`、`tests/contract/new-feature-material-contract.node-test.mjs`、`tests/contract/new-feature-material-integration.test.mjs`。
- **修改**：`runtime/stage/stage-content-contracts.mjs`（只加消费与 facts，不动既有错误与四节断言）、`tools/cli/run-checks.mjs`（材料检查两处传参＋归并）、`tools/cli/stage-runtime.mjs`（readiness 委托 `require_new_feature`，不改复用条件）、`skills/spec-specify/templates/spec-template.md`（加一节）、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/contracts/build-plan.md`（各加一条）、`docs/architecture/move-map.json`（一条登记）。
- **禁止改动**：`specs/backend/architecture.md`、`specs/api/contract.md` 的规则与合同正文（T002 写主）；`specs/modules/**`（P2 写集）；`src/**` 与 `runtime/interface/**`（P1 写集）；普通/小改动流程文件（包 4）；`spec.md`、`phases/index.md`、`decision-log.md`（主会话）；`specs/archive/**`（只读）；`runtime/interface/runtime-facade.mjs` 与公共七类行为。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `runtime/stage/new-feature-material.mjs` | 新增纯判定：`resolveNewFeatureApplicability`、`newFeatureMaterialGaps` | T001（T002 只追加旧材料/纯查询分支） | `stage-content-contracts.mjs`、两个测试、包 4 | `decision-log`／spec／Phase 文本形状 |
| `runtime/stage/stage-content-contracts.mjs` | 末端消费：`require_new_feature` 时调用判定、错误并入 `errors`、`facts.new_feature`（含追溯字段 `new_feature_sha256`） | T001 接骨架，T002 补旧材料分支 | `run-checks`、`stage-runtime`、驾驶舱 | 判定模块 |
| `tools/cli/run-checks.mjs` | `runMaterialChecks` 两处解析带同一输入；`applies=false` 打印诊断行 | T002 | 材料检查入口 | 判定＋合同 |
| `tools/cli/stage-runtime.mjs` | `evaluateBuildCodeReadiness` 传 `require_new_feature: true`（判定在 `:1475` 抛出，早于复用与游标；不改复用条件） | T003 | build-code 开工入口 | 合同 facts |
| `skills/spec-specify/templates/spec-template.md` | 新增 `### 新功能材料准备（模块四样）`（按模块分块＋四行＋时点＋纯查询写法） | T001 | 计划作者、审查者 | `specs/modules` 锚形状（P2） |
| `skills/wh-review/contracts/spec-maker.md`、`build-plan.md` | 各加一条架构核对项（可判形态＋反例） | T003 | 审查者 | 判定 gap 代码 |
| `docs/architecture/move-map.json` | 一条登记（职责/consumer/owner/删除条件） | T001 | 目录职责读者 | 新模块事实 |
| 两个测试文件 | ORACLE-PREP-001/002（node:test）与 ORACLE-PREP-003（vitest） | T001 建 001/002，T003 建 003 | 独立测试、审查、包 4 | 本卡验收节 |

- **读集**：上表全部；`tests/contract/build-code-readiness.test.mjs` 全文（33 例）；`tests/contract/phase-contract-prose.test.mjs`；`tests/contract/run-checks-archive-prose.test.mjs`；`tests/contract/clean-architecture-rules.test.mjs` 的 `D2②`（反向边五变体，用于整链负例）。
- **定序写主**：T001 → T002 → T003 串行（T001 与 T002 同改 `stage-content-contracts.mjs`，T002 开工前重读 T001 当前字节）；T003 等 T001/T002 完成；`specs/modules/**` 由 P2 写主，本 Phase 只读。
- **接口符号清单**：`NEW_FEATURE_CODES`（gap 代码常量）、`resolveNewFeatureApplicability`、`newFeatureMaterialGaps`；合同侧只加 `require_new_feature` 入参与 `facts.new_feature`（内含追溯字段 `new_feature_sha256`）；复用条件不变。
- **合并责任**：本 Phase 实施者提交；与 P1/P2 无共享文件；冲突回原 writer。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

用同一判定器判目标 RED 与 GREEN；`gate_cmd` 是结构前置，只证明命令能跑，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 四样与执行时点：缺件/缺时点/时点置后各红 | T001 | RED | `node --test tests/contract/new-feature-material-contract.node-test.mjs` 与 `nonzero` | ORACLE-PREP-001 与 `quality/evidence/build-code/P3/acceptance/AC-PREP-001/{red,green}.output` |
| 同上（补齐后绿） | T001 | GREEN | 同一命令与 `0` | ORACLE-PREP-001 与同目录四条 `negative-*.output` |
| 适用性三源：伪查询红、纯查询放行、旧材料不假红 | T002 | RED→GREEN | 同一命令与 `nonzero`→`0` | ORACLE-PREP-002 与 `.../AC-PREP-002/` |
| 三入口与次序、清单逐项、整链删供件红 | T003 | RED→GREEN | `npx --no-install vitest run tests/contract/new-feature-material-integration.test.mjs` 与 `nonzero`→`0` | ORACLE-PREP-003 与 `.../AC-PREP-003/`（含 `facts-before.jsonl`／`facts-after.jsonl`、注入用例） |

- **覆盖上限**：只证本判定在材料检查与开工两个入口的行为、旧材料不变、整链能红；不证普通/小改动宿主真实信号（归包 4）、不证模块文档语义正确（归 P2）、不证 P1 三层收益。
- **显式不覆盖**：`validatePostPhaseContract` 的其它既有错误语义、审查 provider 传输、性能与并发。
- **失败了怎么办**：`build-code-readiness.test.mjs` 33 例因新字段红 → 先判是「必须升 v3」还是「绑定写错」，保留红原件，同批改断言并声明；旧材料出现新错误 → 停，回 T002 收窄 `applies`；判定被复用绕过 → 停 T003，回 `:1473`。

- **风险**：`applies` 的文本规则把「普通任务」误判为新功能，导致旧材料假红。**影响**：21 份内嵌夹具与 archive 材料。**缓解**：`applies` 只认显式声明行与追踪/Task 来源三处；`material_path` 含 archive 一律不适用；AC-PREP-002 用真实 archive 材料与三份夹具做前后逐字节对比。
- **回滚**：单包单提交，`git revert <本包提交>` 回基线 `07b2edcf`；只撤本卡 hunk，保留他人未提交改动与失败原件；最小可撤单元＝本包一个提交；回滚时限＝30 分钟内含验证（估计值，实施者回填实测）；不可逆步骤＝无（只有文件改动）。
- **持久状态恢复五问**：本 Phase 不写、不删、不迁移持久对象；`facts.jsonl` 只在判定通过后由既有游标写入。逐项：谁拥有写入＝`writeBuildCodePhaseProgressCursor`（不变）；旧数据与引用＝不变（旧 readiness 原件保留，只多一个 stale 原件）；失败信号＝入口非零且 facts 字节不变；如何恢复服务＝revert 本包提交；怎样证实回到可用状态＝`build-code-readiness.test.mjs` 33 例与 archive 测试重跑与原读数一致。
- **补救与交接**：无法回滚时由本 Phase 实施者修本卡写集内文件；承接人＝本 Phase 实施者（派发 brief 写死）；截止＝P3 审查前。
- **触发条件**：旧材料出现新错误、`facts.jsonl` 在失败路径被写过、`move-map` 未登记、两份合同核对项 grep 不到。
- **预演失败**：①T001 把四样节加成既有四个设计节之后的**第五个必填节**（未看 `:2026-2065` 的硬错误列表）→ `phase-contract-prose` 与 21 份夹具红；信号是「Code Anchors 之外的新节被当缺失」；②T002 只在 `:1030` 传输入、忘了 `:1033` → 带 `quality/` 证据缺件的材料错误集合变少（测试断言「两次解析错误集合一致」红）；③T003 把判定写在 `:1509` 的 `reused:true` 之后 → 「同指纹旧 pass ＋ 坏材料」用例仍绿（ORACLE-PREP-003 红）。

## 下一消费者拿什么继续？

- **下游**：包 4 取 `facts.new_feature` 形状与调用点清单接宿主；新功能作者按模板四样节写材料。残余／未闭环：P1 三层代码与「时点次序」代码 oracle（owner P1）、P2 四样回填（owner P2）、两份合同写主与复核（owner T002 合同 owner，本包提交）、包 4 宿主信号（owner 包 4）、`spec.md`/`index.md` 重写（owner 主会话）。

## 每张任务卡怎么写？

### 任务 1：四样承载位与「规则执行时点」判定

为什么做：现在材料里没有任何位置写「业务规则、调用入口、执行步骤、唯一合同在哪」，也没有位置写「规则在哪个副作用之前生效」；缺件只能靠人记得看，改一条规则要翻整份 spec（R-13、CARD-01、CARD-04）。
谁在什么时候用：`p3-new-feature-author`｜写复杂新功能的 `spec.md` 时｜拿模板的四样节｜填出四行锚与执行时点｜不复制规则正文。
交付什么：`runtime/stage/new-feature-material.mjs` 的适用性解析与四样/时点 gap；`stage-content-contracts.mjs` 末端消费；模板四样节；`ORACLE-PREP-001`。失败信号：缺件仍绿、缺时点仍绿、`after(...)` 仍绿、锚解析不到模块文档小节仍绿。
不做什么：不改既有四个设计节（21 份夹具依赖它们）；不改五条架构规则与合同正文；不判模块内容对错（归 P2）；不新增命令或 flag。
前置：无上游 Task；需读 `stage-content-contracts.mjs:2026-2065` 的硬错误列表与 `spec-template.md:116-164`。
怎么做：①先写 `tests/contract/new-feature-material-contract.node-test.mjs` 的首条断言（目标文件存在、三个导出符号在场：`NEW_FEATURE_CODES` 与两个函数）并看它红；②再建纯模块（零 import；`NEW_FEATURE_CODES` 本任务四个代码：`FOUR-CARRIERS-MISSING`／`CARRIER-UNRESOLVED`／`EXECUTION-POINT-MISSING`／`EXECUTION-POINT-AFTER-SIDE-EFFECT`，另加 `NEW-FEATURE-BASIS-INSUFFICIENT`（T002）；`resolveNewFeatureApplicability` 读三源并给 `applies/basis/conflicts/reason`；`newFeatureMaterialGaps` 判四样、锚白名单、时点两件）；③再在合同末端同一次解析里消费（适用且缺件/依据不足 push error；只有 archive 或已核实历史不适用、只留 facts）；④再补模板的「按模块分块」四样节；⑤补一条「查/建模块」路径：新功能先查 `specs/modules/index.md`，没有就建 `src/<模块>` 三层和 `specs/modules/<模块>.md`，功能改变模块时更新文档；⑥最后补齐五条负例与一条「绿而失诺」用例，登记 move-map。
怎么验收：本卡「怎么验证？」第一、二行；RED 由 `ORACLE-PREP-001` 的具名断言产生（文件与符号在场、四条缺件断言），GREEN 为同命令退出 0 且四条负例各自非零。
证据：`quality/evidence/build-code/P3/acceptance/AC-PREP-001/`（red/green/四条 negative、命令与退出码）。
下游（含何时停）：交给 T002（旧材料分支）与 T003（入口）；改既有四节或让旧夹具变红就停，回本卡实施者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-13（`00-intent.md:17-20`）／CARD-01（`00c:35`）／CARD-04（`00c:38`）→ FR-PREP-001 → AC-PREP-001；方案理由：判定必须是纯判断才能被全部调用点共用且不引入 IO，四样必须是固定标签才能被机器判；**范围披露**：本卡只判「四样与时点在不在、指不指得到」，不判模块内容是否正确（归 P2）。
- **输入**：`spec-template.md:116-164` 当前字节（`06399ad7…`）；`stage-content-contracts.mjs` 当前字节（`6402297e…`，2190 行）；`specs/modules/capture-settlement.md:28-62` 的四样锚形状；生产者＝本卡实施者，执行 owner＝本卡实施者，时点＝开工前重读字节。
- **文件 / 符号**：symbol：新增 `runtime/stage/new-feature-material.mjs`（`NEW_FEATURE_CODES`、`resolveNewFeatureApplicability`、`newFeatureMaterialGaps`）；修改 `runtime/stage/stage-content-contracts.mjs`（symbol：`validatePostPhaseContract` 的 `require_new_feature` 入参与 `facts.new_feature`）；`skills/spec-specify/templates/spec-template.md`（symbol：新节标题 `### 新功能材料准备（模块四样）`、模块块标题 `#### <模块>（<Phase>）` 与四个标签）；新增 `tests/contract/new-feature-material-contract.node-test.mjs`（判定器标签 ORACLE-PREP-001）；`docs/architecture/move-map.json`（symbol：一条登记）。
- **动作**：按「怎么做」顺序；①测试首断言＝目标文件存在且三符号可导入；②纯模块零 import（`grep -c "^import"` → 0）；③合同末端接入只加 `if (require_new_feature)` 分支，既有 `errors` 与四节断言逐字保留；④模板只加一节，既有四节标题与顺序不动；⑤五条注入负例：删「唯一合同」行、删 `执行时点`、`after(writeStageRow)`、锚指不存在文件、未标准化块删 `旧改入口：T005`；⑥一条「绿而失诺」用例：锚与符号字面在场但符号已被删，由 P2 锚指纹 oracle 红；⑦move-map 一条。
- **使用场景**：`p3-new-feature-author`｜写计划材料时｜`skills/spec-specify/templates/spec-template.md` 四样节｜填出四行锚与执行时点｜不复制规则正文。
- **输出 / 失败**：`facts.new_feature`＝`{applies, basis, conflicts, gaps, new_feature_sha256}`；失败＝缺件仍绿、锚不解析仍绿、`after(...)` 仍绿、纯模块出现 import。
- **边界 / 禁止改动**：既有四个设计节、五条规则与合同正文、`specs/modules/**`、`src/**`、普通/小改动流程、`spec.md`/`index.md`/`decision-log.md`。
- **依赖**：none。
- **测试层级 / 技能**：contract（`node --test`）；主测试技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：正例＝本包 P3 卡与 `spec.md` 本包增量（新材料根）；反例＝四条负例各在临时副本上改一处；临时目录 `mkdtempSync` 创建、`finally` 删除。
- **RED/GREEN 门禁命令**：`node --test tests/contract/new-feature-material-contract.node-test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-PREP-001 的具名断言产生（文件未建、四条缺件断言），不是 setup 崩溃。
- **RED 目标失败**：ORACLE-PREP-001 断言 `runtime/stage/new-feature-material.mjs` 存在且零 import、四行标签齐、缺任一件/缺时点/时点置后各非零；改动前该断言失败并打印缺失路径。
- **GREEN 判定器**：ORACLE-PREP-001；四样+时点正例 0、五条注入负例各自非零并点名行位与 Phase、一条「绿而失诺」用例由 P2 锚指纹 oracle 红；断言位置=`tests/contract/new-feature-material-contract.node-test.mjs`（`grep ORACLE-PREP-001` 得到）；反向行为：删任一行必须红、`after(...)` 必须红、删 `旧改入口：T005` 必须红。
- **证据**：`quality/evidence/build-code/P3/acceptance/AC-PREP-001/`。
- **覆盖上限**：只证四样与时点的判定；不证模块内容正确、不证入口接线（T003）。
- **停止 / 恢复**：改既有四节或旧夹具变红→停在本卡并回实施者；判定需要 IO→停并回主会话改 D1；不得放宽四条负例。
- **完成**：前置（不作完成条件）：gate 命令与五条负例真实输出留档。完成条件（只写效果）：独立测试者能在真实字节上指出纯模块、五条负例各自非零并点名、旧夹具与 archive 退出码不变；时点次序面记 `unavailable`＋owner P1，不写成通过。

### 任务 2：适用性三源、纯查询豁免与旧材料零影响

为什么做：判定如果对所有材料生效，就会把 21 份内嵌「代码锚点」的夹具与 archive 材料弄红——那正是用户否掉全局检查的原因；判定如果只看自报标签，伪查询（计划写「纯查询」而原决定要求业务判断）就能豁免（CARD-02、CARD-22）。
谁在什么时候用：`p3-material-reviewer`｜P3 任务 3 前｜拿三源判定表与旧材料前后对比｜确认旧材料零影响、伪查询必红｜不改判据。
交付什么：`resolveNewFeatureApplicability` 的三源分支与冲突拒绝；纯查询豁免分支（仍读回真实行）；archive 不适用；`ORACLE-PREP-002`；旧材料前后逐字节对比原件。失败信号：旧材料多出错误、伪查询被放行、纯查询被要求四样、同 Phase 双任务互相污染。
不做什么：不改四样/时点规则（T001）；不改入口（T003）；不把「未标准化模块」当免检许可证；不新增任务类型枚举。
前置：T001 交付；`tests/contract/phase-contract-prose.test.mjs` 与 `run-checks-archive-prose.test.mjs` 当前全绿（`p3-readiness-vitest.output` 的 83 passed）。
怎么做：先写 `ORACLE-PREP-002` 的六条断言并跑红；再在纯模块里加三源解析（决策日志声明行→spec 追踪行→Phase Task 来源行；冲突给 `NEW-FEATURE-MIXED`；启用范围内三源皆无/声明模糊/来源断链 → `NEW-FEATURE-BASIS-INSUFFICIENT` 非零；只有 `material_path` 含 archive 或已核实历史材料 → `applies=false` 且零 error；有声明但另两源缺依据只记 `facts.new_feature.basis.missing`，不新增错误码）、纯查询分支（依据行必须是一条真实可跑只读命令的输出行，输出含写操作即红）、archive 分支（沿用 `material_path` 含 archive 的既有事实）；再改 `run-checks.mjs` 两处解析带同一新判定入参（第二次另带 `task_record_root`）并在 `applies=false` 打印诊断行；最后跑**全量回归**（所有断言 `contract_ok` 的用例＋21 份内嵌「代码锚点」的夹具＋一份真实 archive 材料）做前后逐字节对比并留原件。
怎么验收：本卡「怎么验证？」第三行；`ORACLE-PREP-002` 绿、旧材料前后一致、伪查询与同 Phase 双任务两条负例非零。
证据：`quality/evidence/build-code/P3/acceptance/AC-PREP-002/`。
下游（含何时停）：交给 T003；旧材料出现任何新错误就停并在本卡收窄 `applies`，不放宽断言求绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-13／CARD-02（`00c:36`）／CARD-06（`00c:40`）／CARD-22（`00c:56`）→ FR-PREP-002 → AC-PREP-002；方案理由：适用性必须来自材料事实（三源）而不是自报标签，否则伪查询一定漏；旧材料零影响是用户范围 A 的硬条件。
- **输入**：T001 交付的判定模块与合同接入（当前字节）；`tests/contract/phase-contract-prose.test.mjs`、`run-checks-archive-prose.test.mjs` 全绿原件；`specs/archive/` 下一份真实材料；生产者＝T001 输出，执行 owner＝本卡实施者，时点＝T001 完成后。
- **文件 / 符号**：symbol：`resolveNewFeatureApplicability` 的三源与冲突分支、`NEW_FEATURE_CODES` 增 `NEW-FEATURE-MIXED`／`NEW-FEATURE-BASIS-MISSING`；`tools/cli/run-checks.mjs` 的 `runMaterialChecks`（symbol：两处解析传参与诊断行）；`tests/contract/new-feature-material-contract.node-test.mjs`（symbol：ORACLE-PREP-002）。
- **动作**：①先写六条断言（三源各一、冲突、纯查询、archive）跑红；②加三源解析与冲突拒绝；③加纯查询分支（依据行＝真实只读命令输出的一行；缺依据或输出含写操作→gap）；④加 archive 一律不适用（`material_path` 事实）；⑤`run-checks.mjs` 两处带同一新判定入参，`applies=false` 打印一行 `new-feature: not applicable (<reason>)`；⑥全量回归前后逐字节对比（错误数、退出码、stderr 全集）。
- **使用场景**：`p3-material-reviewer`｜T003 前｜`tests/contract/phase-contract-prose.test.mjs` 与旧材料对比原件｜确认零影响与伪查询必红｜不改判据。
- **输出 / 失败**：`facts.new_feature.basis` 三源标记；失败＝旧材料多错误、伪查询放行、纯查询被要求四样、双任务互相污染。
- **边界 / 禁止改动**：四样/时点规则、入口接线、`specs/modules/**`、既有任务类型枚举（`TASK_TYPES` 不动）、`spec.md`/`index.md`/`decision-log.md`。
- **依赖**：none。
- **前置 Task**：T001
- **测试层级 / 技能**：contract（`node --test`）＋既有 vitest 回归；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：真实 archive 材料一份；三份内嵌「代码锚点」的既有夹具；纯查询正例用 `node tools/cli/rule-tables.mjs lookup --domain backend --root <项目根>`；临时副本 `mkdtempSync`＋`finally` 删除。
- **RED/GREEN 门禁命令**：`node --test tests/contract/new-feature-material-contract.node-test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-PREP-002 的具名断言产生（伪查询未拒绝、archive 被判适用）。
- **RED 目标失败**：ORACLE-PREP-002 断言「伪查询非零并点名 `NEW-FEATURE-MIXED`」「archive 材料退出码与改动前一致」「纯查询输出含豁免理由与真实行」；改动前第一条失败。
- **GREEN 判定器**：ORACLE-PREP-002；六条断言全过且全量回归前后逐字节一致；断言位置=`tests/contract/new-feature-material-contract.node-test.mjs`（`grep ORACLE-PREP-002`）；反向行为：把纯查询依据行删掉必须红；把三源皆无的材料复制到非 archive 路径必须 `NEW-FEATURE-BASIS-INSUFFICIENT` 非零（定值断言）。
- **证据**：`quality/evidence/build-code/P3/acceptance/AC-PREP-002/`（含 `old-material-before/after` 对比）。
- **覆盖上限**：只证适用性三源与旧材料零影响；不证宿主信号（包 4）、不证模块内容。
- **停止 / 恢复**：旧材料出现新错误→停本卡，收窄 `applies`，不放宽断言；archive 豁免改成路径字符串豁免→停，改回材料事实豁免。
- **完成**：前置（不作完成条件）：T001 的 gate 绿、既有 83 例仍绿。完成条件（只写效果）：三源与冲突四条断言可复算、旧材料前后逐字节一致、伪查询与双任务负例非零。

### 任务 3：三入口接线、判定先于缓存与游标、两份审查合同

8 处调用点（以符号为准，行号随入口漂移）：`run-checks.mjs` 的 `runMaterialChecks` 两处解析、`stage-runtime.mjs` 的 `evaluateBuildCodeReadiness` 合同调用/readiness 委托/审查投影、`check-stage-quality.mjs`、`check-skill-consistency.mjs`、`build-page-data.mjs`（归档工具另 1 处单列）。

为什么做：判定再准，只要没接进真实入口就还是纸面；`evaluateBuildCodeReadiness` 的 `:1501` 缓存复用会直接跳过任何放在它之后的判定，`:1838` 才写游标——所以次序本身就是判据（CARD-07、CARD-08）。
谁在什么时候用：`p3-independent-tester`｜P3 收口前｜拿本卡 8 处调用点表与整链分段｜验证判定先于缓存与游标、8 处各有结论与测试、整链删供件必红｜不改判据。
交付什么：`stage-runtime.mjs` 的 readiness 委托（`require_new_feature: true`，不加缓存键字段）；两份审查合同各一条核对项（只补既有第 4 问落点）；调用点清单（生产 8 处＋归档工具 1 处）逐项结论与测试；整链五段与三条删供件负例；`ORACLE-PREP-003`。失败信号：只缺四样的坏材料被旧 pass 复用、判定写在游标之后、`:1033` 丢入参、清单有任一处未核、整链删供件仍绿。
不做什么：不改判定语义（T001/T002）；不改普通/小改动流程（包 4）；不新增审查轮；不放宽 33 例既有断言（确需改则同批声明并留原件）。
前置：T001、T002 交付；P1/P2 供件状态已知（`p3-readiness-src-absent.output`）；`tests/contract/build-code-readiness.test.mjs` 当前 33 例全绿。
怎么做：先写 `new-feature-material-integration.test.mjs` 的六组断言（只缺四样的坏材料＋同指纹旧 pass → 非零且 facts 字节不变；把消费行注释掉后同一夹具必须变绿；游标只在通过后；两次解析入参一致；两份合同可 grep；清单逐处用例；整链分段）并跑红；再改 `evaluateBuildCodeReadiness`（传 `require_new_feature: true`，判定在 `:1475` 抛出，早于 `:1501` 复用与 `:1838` 游标；**不新增缓存键字段**，只在 `facts.new_feature` 记 `new_feature_sha256` 供追溯）；再改 `run-checks.mjs` 的二次解析；再补两份合同（只补既有第 4 问落点与填空位，不换问题域）；再补清单逐处的测试（生产 8＋归档 1）；最后跑整链五段、三条删供件负例，以及一条反向依赖负例：把规则依赖指向 CLI/记录适配器，必须非零且 `facts.jsonl` 字节不变。
怎么验收：本卡「怎么验证？」第四行；`ORACLE-PREP-003` 绿；`facts.jsonl` 失败路径字节不变；8 处各有 `grep` 得到的用例名；整链删供件红并点名段。
证据：`quality/evidence/build-code/P3/acceptance/AC-PREP-003/`。
下游（含何时停）：交给包 4 与 P3 独立测试；33 例因新字段红时先判 v2/v3 并留原件，不许放宽。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-06／CARD-07（`00c:40-41`）／CARD-08（`00c:42`）／CARD-23（`00c:57`）／`breakdown-v6.md` §3、§15、§16 → FR-PREP-003 → AC-PREP-003；方案理由：次序是判据（见 `p3-readiness-absence.output` 第 4 段），8 处调用点必须逐项而非默认中性（v6 §15）。
- **输入**：T001/T002 交付（判定模块与材料检查）；`stage-runtime.mjs:1462-1520`、`:1775-1845` 当前字节（`fb9c386f…`）；`build-code-readiness.test.mjs` 33 例；两份合同当前字节（`7410a739…`、`b606f404…`）；生产者＝T002 输出，执行 owner＝本卡实施者，时点＝T002 完成后。
- **文件 / 符号**：symbol：`tools/cli/stage-runtime.mjs`（`evaluateBuildCodeReadiness` 的 `require_new_feature` 委托；`facts.new_feature` 的追溯字段 `new_feature_sha256`，**不进复用条件**）；`tools/cli/run-checks.mjs`（`:1030`、`:1033`）；`skills/wh-review/contracts/spec-maker.md`（既有第 4 问落点补一条）、`skills/wh-review/contracts/build-plan.md`（spec-maker 行既有第 4 问落点补一条）；`tests/contract/new-feature-material-integration.test.mjs`（ORACLE-PREP-003）。
- **动作**：①先写六组断言并跑红；②readiness 只加 `require_new_feature: true`（判定在 `:1475` 抛，早于复用与游标）；③`:1033` 带同一新判定入参；④两份合同各在既有第 4 问落点补一条可判形态与填空位（不换域）；⑤清单逐处用例（生产 8＋归档 1，每处一个 `it`/`test` 名含文件与行）；⑥整链五段＋三条删供件负例＋「注释掉消费行→变绿」的注入断言；⑦`build-code-readiness.test.mjs` 33 例同批跑并留原件。
- **使用场景**：`p3-independent-tester`｜P3 收口前｜`runtime/stage/stage-content-contracts.mjs:1518` 的 8 处调用点表与整链分段｜验证次序、逐项与删供件｜不改判据。
- **输出 / 失败**：readiness 只多 `require_new_feature` 的判定事实（`facts.new_feature` 追溯），不改复用条件与原件形状；失败＝只缺四样的坏材料被旧 pass 复用、游标先写、清单未核、整链绿。
- **边界 / 禁止改动**：判定语义、普通/小改动流程、`specs/modules/**`、`src/**`、`spec.md`/`index.md`/`decision-log.md`、既有 33 例的判定强度（只允许同批声明式改法）。
- **依赖**：none。
- **前置 Task**：T001、T002
- **测试层级 / 技能**：contract（vitest 真实 CLI）＋既有 node:test 回归；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：临时任务根＋`facts.jsonl` 前后副本；`mkdtempSync`＋`finally` 删除；整链用同一临时材料根与同一 phase 卡。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/new-feature-material-integration.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-PREP-003 的具名断言产生（坏材料被复用、8 处缺用例、整链删供件仍绿）。
- **RED 目标失败**：ORACLE-PREP-003 断言「同指纹旧 pass ＋ **只缺四样**的坏材料 → 非零且 facts 字节不变」「把消费行注释掉 → 同一夹具变绿」「删整链段 3 → 红并点名段」「清单每处有用例名」；改动前第一条失败。
- **GREEN 判定器**：ORACLE-PREP-003；断言位置=`tests/contract/new-feature-material-integration.test.mjs`（`grep ORACLE-PREP-003`）；反向行为：把判定挪到 `:1508` 的 `reused:true` 之后必须红（该夹具变绿）、注释掉消费行必须红（夹具变绿）、删一处调用点用例必须红；`contract_facts` 变化按「同步」断言而非中性。
- **证据**：`quality/evidence/build-code/P3/acceptance/AC-PREP-003/`（含 `facts-before/after.jsonl`、`chain-*.output`、33 例原件）。
- **覆盖上限**：只证三入口与次序、8 处逐项、整链；不证包 4 宿主信号、不证审查 provider。
- **停止 / 恢复**：33 例必须改断言→停，判 v2/v3 并同批声明；旧 pass 复用坏材料→停本卡并回 `:1473`；整链某段入口不可用→记 `unavailable`＋owner，不拿替代物冒充。
- **完成**：前置（不作完成条件）：gate 命令与 33 例真实输出留档。完成条件（只写效果）：独立测试者能复算出「判定先于缓存与游标」、8 处各有结论与用例、整链删供件红且点名段。

## 这一 Phase 怎么验收？

### 验收 1：AC-PREP-001 四样与时点：缺件、缺时点、时点置后都红

- **怎么验**：`p3-independent-tester`（未参与实现与写卡）在 T001 完成后，用**夹具材料根**（按四样填好的最小材料根；不用本任务当前 78 errors 的共享骨架（本卡写入后由 55 涨到 78））跑 `node tools/cli/run-checks.mjs --material-root <夹具根>`；再逐条造五个负例（删「唯一合同」行、删 `执行时点`、改 `after(writeStageRow)`、锚指不存在文件、未标准化块删 `旧改入口：T005`），每条各跑一次；另跑一条「绿而失诺」用例（锚与符号字面在场但符号已删，由 P2 锚指纹 oracle 红）。
- **测试数据从哪来**：`spec-delta-P3.md`、本卡的四样节、`specs/modules/capture-settlement.md:28-62`；夹具根由执行者在临时目录构造。
- **怎样算通过**：正例退出 0；五条负例各自非零且点名模块块、行位、Phase 与 owner；纯查询正例给可跑只读命令且输出不含写操作；`ORACLE-PREP-001` 在 `tests/contract/new-feature-material-contract.node-test.mjs` 里 grep 得到；`grep -c "^import" runtime/stage/new-feature-material.mjs` → 0；时点次序面记 `unavailable`＋owner P1（不写成通过）。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-PREP-001/`（`gate.output`、`red.output`、`green.output`、五条 `negative-*.output`、`green-but-false-claim.output`）。
- **谁判**：未参与实现的独立测试子代理，判「这份证据能否证明四样与时点可判」，不判格式。
- **什么条件停手**：任一负例仍绿、锚不解析仍绿、既有四节被改；回本卡实施者，同一原因两次失败停并报主会话。
- 证明哪几条需求：R-13、CARD-01、CARD-04。
- 下游角色：`p4-host-writer`（不同上下文）｜P3 任务 3 后｜按 `facts.new_feature` 形状接宿主。
- 判据时点：T001 完成、独立测试后，早于 T003。
- 现场来源：任务 1 产生「纯模块＋模板节＋四条负例输出」。

### 验收 2：AC-PREP-002 伪查询必红、旧材料与纯查询不假红

- **怎么验**：`p3-independent-tester` 在 T002 完成后，跑**全量回归**（所有断言 `contract_ok` 的用例＋21 份内嵌「代码锚点」的夹具＋一份真实 archive 材料），并各跑一次 `node tools/cli/run-checks.mjs --material-root <根>`；另跑纯查询正例（rule-tables lookup）、伪查询负例、同 Phase 双任务夹具，以及「三源皆无材料复制到非 archive 路径必须非零」的定值用例。
- **测试数据从哪来**：`specs/archive/` 一份真实材料；`tests/contract/` 三份含 `Code Anchors` 的夹具；`node tools/cli/rule-tables.mjs lookup --domain backend --root <项目根>` 的真实输出行。
- **怎样算通过**：全量回归前后逐字节一致（archive 与 21 份夹具的退出码与错误数一致）；伪查询非零并点名 `NEW-FEATURE-MIXED`；纯查询输出含「不适用（纯查询）：<依据行>」且真实行非空；三源皆无的旧材料复制到非 archive 路径仍判 `applies=false`；同 Phase 双任务里纯读任务不替含规则任务豁免、含规则任务缺件不影响纯读任务自身判定；`ORACLE-PREP-002` grep 得到。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-PREP-002/`（`full-suite-before/after.output`、`runner-before/after.output`、`pseudo-query.output`、`pure-query.output`、`green-but-false-claim.md`）。
- **谁判**：独立测试子代理。
- **什么条件停手**：旧材料出现任何新错误、或伪查询被放行；回本卡实施者收窄 `applies`，不放宽断言。
- 证明哪几条需求：R-13、CARD-02、CARD-06、CARD-22。
- 下游角色：`p4-host-writer`｜按同一三源判定接宿主，不改判定。
- 判据时点：T002 完成、独立测试后，早于 T003。
- 现场来源：任务 2 产生「三源分支＋前后对比原件」。

### 验收 3：AC-PREP-003 判定先于缓存与游标、8 处逐项、整链删供件红

- **怎么验**：`p3-independent-tester` 在 T003 完成后跑 `npx --no-install vitest run tests/contract/new-feature-material-integration.test.mjs` 与 33 例回归；再造一次「同指纹旧 pass ＋ **只缺四样**的坏材料」的真实入口回放，读 `facts.jsonl` 前后字节；再把消费行注释掉，确认同一夹具变绿；最后按整链五段跑一遍并删 `specs/modules/capture-settlement.md` 的「唯一合同」行与 spec 四样的「调用入口」行各一次。
- **测试数据从哪来**：`tests/contract/build-code-readiness.test.mjs` 的夹具；本卡 8 处调用点表；整链临时任务根与材料根。
- **怎样算通过**：只缺四样的坏材料非零、`facts.jsonl` 前后字节相等、无新 `phase_progress`、stderr 点名缺件；注释掉消费行后同一夹具变绿（证明测的是新机制）；无旧原件时补齐材料后退出 0 并写游标；两次解析入参一致、错误集合一致；两份合同各一条核对项可 grep 且未换问题域；清单每处有用例名且结论为中性或同步（第 4 处为「同步」）；整链五段跑通、删供件后红并点名失败段；33 例回归不因新字段放宽。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-PREP-003/`（`gate.output`、`stale-reuse.output`、`injection-consumer-removed.output`、`facts-before.jsonl`、`facts-after.jsonl`、`chain-*.output`、`call-sites.md`）。
- **谁判**：独立测试子代理；清单逐项结论另由未参与实现的审查子代理读回。
- **什么条件停手**：只缺四样的坏材料被旧 pass 放行、游标先于判定写入、33 例放宽、整链删供件仍绿；回本卡实施者，必要时回主会话。
- 证明哪几条需求：CARD-06、CARD-07、CARD-08、CARD-23。
- 下游角色：包 4 owner｜按清单表接宿主；接不上判包 4 不通过。
- 判据时点：T003 完成、独立测试后，P3 收口前。
- 现场来源：任务 3 产生「三入口回执＋整链分段输出」。

## 派发预算

- **各次派发做什么**：T001 实施一次；T002 实施一次；T003 实施一次；每次完成后各一次独立测试（AC-PREP-001/002/003）；8 处结论读回一次；P3 审查一次；陌生人首步回放一次（已在第 9 步做设计侧回放，实施侧另派）。
- **哪一段与谁并行**：T001 与 P2 的文档回填可并行（写集互斥）；T001→T002→T003 串行（同文件与依赖）；三份验收的独立测试可在对应任务完成后并行。
- **超过预算写理由**：本卡按「三次实施＋三次独立测试＋一次审查＋一次回放」派；若需第四次实施，写清哪一次失败与谁批准。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制，本卡不另设上限。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`runtime/stage/new-feature-material.mjs`、`runtime/stage/stage-content-contracts.mjs`、`tools/cli/run-checks.mjs`、`tools/cli/stage-runtime.mjs`、`skills/spec-specify/templates/spec-template.md`、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/contracts/build-plan.md`、`tests/contract/new-feature-material-contract.node-test.mjs`、`tests/contract/new-feature-material-integration.test.mjs`、`docs/architecture/move-map.json`
- **依赖**：P1、P2（T003 与验收 3 的整链与「四样真实可解析」用；T001/T002 可在 P2 收口前开工，但四条负例的锚形状以 P2 文档为准）
- **消费者**：复杂新功能作者、审查者
- **gate_cmd**：`node --test tests/contract/new-feature-material-contract.node-test.mjs`（单文件；当前 0 命中、命令非零，T001 创建后转 0；集成测试命令写在 Done，不作 gate）
- **oracle**：ORACLE-PREP-001（四样与时点）、ORACLE-PREP-002（适用性三源与旧材料零影响）；配对标签 ORACLE-PREP-003（三入口次序、调用点清单、整链）；断言位置=`tests/contract/new-feature-material-contract.node-test.mjs`（001/002）与 `tests/contract/new-feature-material-integration.test.mjs`（003）；三个标签各自按本卡「RED 目标失败／GREEN 判定器」声明的位置 grep 得到（现在 0 命中，由 T001/T003 同批写入断言；补不上时停在对应任务不交；例外授权人＝P3 审查者）。
- **evidence_path**：planned: `quality/evidence/build-code/P3/acceptance/index.json`（三个 AC 子目录：AC-PREP-001、AC-PREP-002、AC-PREP-003；索引与原件在 build-code 执行时生成）
- **STOP**：旧材料出现新错误、只缺四样的坏材料被复用绕过、`facts.jsonl` 在失败路径被写过、33 例需放宽、整链删供件仍绿即停；回本卡实施者，必要时回主会话。
- **覆盖 AC**：AC-PREP-001、AC-PREP-002、AC-PREP-003
- **Done**：前置（不作完成条件）：gate 命令、`npx --no-install vitest run tests/contract/new-feature-material-integration.test.mjs`、`build-code-readiness.test.mjs` 33 例、全量旧材料回归的真实输出留档，cwd 与退出码齐。完成条件（只写效果）：三条 AC 的独立测试各自给结论并有原件（每条含一条「绿而失诺」用例）；清单逐项结论可 grep；整链删供件红并点名段；旧材料前后逐字节一致；时点次序面记 `unavailable`＋owner P1。未执行项记 `incomplete` 并写判定者、协议与证据落点；不写「基本完成」。

- **不适用 —— 本 Phase 无页面、路由、组件或样式改动**（写集为 `.mjs`、`.md` 与 `.json`；仓库无 `apps/`）。

## 补充材料

- 规格增量与反例：任务根 `quality/evidence/spec-maker/P3-prep/spec-delta-P3.md`。
- 方案比较、D1–D10、8 处调用点与整链：任务根 `quality/evidence/spec-maker/P3-prep/03-converge.md`。
- 开工就绪读数：任务根 `quality/evidence/spec-maker/P3-prep/p3-readiness-*.output`。
- 双路审查原件与处置：任务根 `quality/evidence/spec-maker/P3-prep/review/`。
- 陌生人首步回放原答：任务根 `quality/evidence/spec-maker/P3-prep/09-stranger-replay/playback.md`。

## 机器验收槽（实施证据）

- **AC-PREP-001**：pass（实施证据 `quality/evidence/build-code/P3/acceptance/AC-PREP-001/verdict.md`）
- **AC-PREP-002**：pass（实施证据 `quality/evidence/build-code/P3/acceptance/AC-PREP-002/verdict.md`）
- **AC-PREP-003**：pass（实施证据 `quality/evidence/build-code/P3/acceptance/AC-PREP-003/verdict.md`）
