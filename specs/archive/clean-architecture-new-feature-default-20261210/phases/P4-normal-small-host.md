# Phase P4 — 普通/小改动宿主接线

本文件写给本 Phase 的实施者、独立测试者、独立审查者，以及普通/小改动两位路线执行者；读完要能说出先改哪份流程文件的哪一步、先跑哪条门命令、缺件停在哪一句、两条路线为什么必须分开验收。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 全局产品契约与全局实现设计归 `spec.md`，本文件只写本 Phase 增量，不复制、不改写。
> 验收写法：`docs/architecture/test-asset-governance-rules.md`；档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 机器字段块的标题与块内标签按原词逐字读取；「校验器用，人可跳过」是固定标记，不删不换。

## 为什么现在做，依据是什么？

现在「新功能默认走整洁架构」的判定即使做出来（P3），普通与小改动两条路线在**给用户看方案、让用户确认、派人开工之前**都没有人跑它。普通路线第 7 步只展示两份审原件并取确认，第 9 步只交接；小改动路线第 5 步每写完一张卡就交主会话展示，用户确认后立刻派 run-phase。小改动唯一一次 `run-checks` 在 spec-maker 第 8 步（`skills/spec-maker/SKILL.md:256`），**晚于第 7 步的交卡**（`:247` 原句「每写完一张卡就交主会话」）；也就是说现有检查既晚又不是门。整个仓里唯一由程序退出码拦住的点，是复杂/普通任务在 build-code 的开工入口（`tools/cli/stage-runtime.mjs:1473`），那时用户已经看过并确认了缺件材料。

- **结果**：普通与小改动两条路线在**展示前、确认前、派工前**都跑同一条材料门 `node <工作树根>/tools/cli/run-checks.mjs --material-root <本任务材料根绝对路径> --stage=make-decision`，并留证据：非零时落**拒绝记录** `quality/tests/host-gate-<P#>-<point>-rejected.output`（含具名 gap 与 `exit=1`），通过时落**授权 receipt** `quality/tests/host-gate-<P#>-<point>.output`（含 `argv`、`cwd`、`exit=0`、`material_sha256`、`started_at` 与前置三件输出）；`material_sha256` 由 `shasum -a 256 spec.md phases/index.md <本包卡> decision-log.md` 产生四行「文件＋摘要」，固定顺序、不合成单值。**门成立有前置**：材料根必须已含 `spec.md`、`phases/index.md` 与本包卡（三条 `test -f` 退出 0）；缺任一件时 `run-checks --stage=make-decision` 会走 `partial` 绿路径（`:997`、`:1006-1008`），**该 0 不算通过**。缺件时不展示、不确认、不派工。普通路线在首写前另有 build-code readiness 的程序门（P3 接 `require_new_feature`），失败非零、`facts.jsonl` 字节不变、不写 `phase_progress`。小改动路线复用同一 build-code 首写门（`run --action=execute`）：首写前按 `host_gate_ref` 读 display/confirm 两份 receipt，校验存在、`exit=0`、`argv --material-root` 逐字相等与四行 `material_sha256` 一致；不符非零、不写业务文件、不写或推进 `phase_progress`。两条路线分开验收，不共用一个总判据。
- **非目标**：不改 P3 的判定语义与 `facts.new_feature` 形状；不改 `runtime/**`、`tools/**`、`src/**`（超出本包写集）；不新增公共命令、CLI flag、第二套审查轮或进度账；不改 `spec.md`、`phases/index.md`、`decision-log.md`（主会话单写主）；不改 P1/P2/P5 的交付；不做全仓回归以外的存量迁移。
- **与其它 Phase 的区别**：P3 交判定与三处消费（材料检查、readiness、审查合同）；P1 交三层代码、P2 交模块文档（整链段 3 的供件）；P5 交需求发现。本 Phase 只交「宿主四个接点＋receipt＋两路线分开验收」，不替 P3 判判定对不对，也不替 P1/P2 验收模块内容。
- **依据**：
  - 用户范围与宿主决定：`quality/evidence/decision-log-refs/talk/2026-12-10-t004-scope-a-5packages.md:10`（S-03「这次把宿主接线补上」）、`:26`（接不上判包 4 不通过，由用户重定范围）。
  - 原始要求：`quality/evidence/breakdown/2026-12-10-t004/00c-all-requirements.md:37`（CARD-03 三条入口按实际派发或首写边界判、未实证动作留未覆盖）、`:39`（CARD-05 展示/确认/派工前消费同一结果）、`:51`（CARD-17 真实执行者与真实信号）、`:56`（CARD-22 宿主勘验）。
  - 拆包要求：`quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:20-24`（整链）、`:60-64`（宿主前置勘验：四接点、输入、失败信号、负责文件、缺件负例）、`:66-74`（供件表）。
  - 代码与流程事实：`quality/evidence/research/2026-12-10-code-entry-survey.md:132-180`（三处无调用、程序强制点唯一、小档自检在交卡后）、`:177-180`（`--stage` 省略只诊断）；本包读数 `quality/evidence/spec-maker/P4-host/p4-readiness-*.output`。
  - 规格增量：`quality/evidence/spec-maker/P4-host/spec-delta-P4.md` 的 FR-HOST-001..003 与 AC-HOST-001..003。

## 本 Phase 服务哪些需求与意图？

`decision-log.md` 仍是旧四包设计（包 4 = 需求发现，即 v6 的 P5），没有 v6 的 P4 行；本表按需求全集与 00-intent 的行位回指，差异登记在 `quality/evidence/spec-maker/P4-host/11-reconcile.md`（owner 主会话）。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| CARD-03 | 「复杂路线须明确拒绝且开工记录不变，补齐后继续；普通和小改动各以实际派发或首写的已接入边界判，未实证动作留未覆盖」 | `00c:37` | 两条路线都要在真正动手前挡住缺件；没实证的动作不许写成覆盖 | 路线执行者｜展示/派工/首写前｜材料根与 receipt｜看到缺件被点名或放行｜不改判定 | 任务 1/2 的门与停点＋验收 1/2 |
| CARD-05 | 「计划作者把材料检查结果带到原展示和交接；展示、确认、派工前消费同一结果」 | `00c:39` | 同一份结果在三个动作前各用一次，不是三份结论 | 主会话｜每包收口后｜合并后的材料根｜同一 receipt 被三处引用｜不各写一份 | 任务 1/2 的 receipt＋验收 1/2 |
| CARD-06 | 「复用一处适用性与架构判定，点名缺件和非法边；不做全局默认」 | `00c:40` | 宿主不另造判定，只跑同一条命令 | 维护者｜改门时｜`run-checks` 与 P3 判定｜只改一处｜不在两条路线各写一套 | 任务 1/2 的门命令＋验收 3 |
| CARD-17 | 「普通与小档由原路线负责人配合，按附录 D 查实并复验真正执行者；缺消费者时保持未全覆盖；接线超授权时交原决定人」 | `00c:51` | 真实信号缺失即不通过，不静默记 unknown | 独立测试者｜收口前｜两条路线原答与原件｜看到真实信号或具名缺口｜不拿复杂路线绿替代 | 任务 3 的路线归属＋验收 3 |
| CARD-22 | 「四方向、试点范围、增量与存量分开、8 处调用点、宿主入口勘验」 | `00c:56` | 宿主勘验要具名接点、输入、失败信号与负责文件 | 审查者｜审本卡时｜四接点比较表与调用链｜能指出最早不可旁路点与程序后盾｜不把文档义务当程序强制 | 任务 1/2 的调用链＋任务 3 的整链 |
| S-03 | 「普通/小改动宿主现在证明不了真拦截，怎么处理？——这次把宿主接线补上」 | `talk…:10`；`breakdown-v6.md:61-64` | 这次必须有真实入口在目标动作前检查并拦住 | 用户/主会话｜P4 验收时｜两条路线的 receipt 与停点｜看到真拦截或包 4 不通过｜不静默记未覆盖 | 全部任务＋验收 3 |

- 不承接的行：R-13/CARD-01/02/04/06 的判定本体归 P3；R-12/R-15 归 P1；R-16/R-20/R-21 归 P2；R-14 归 P5；需求 14、17 明确排除（T005／后续任务）。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

判据同 `workflows/build-plan/SKILL.md#设计必须逐条有源唯一判据`：每个停点、字段、receipt 项都要指到需求编号或意图行位；指不到的记 `无源增量` 并删。

### 二、删除测试（必答问句）

对每个产出物问：把它删掉，哪条原始需求会受损？答不出的删。

### 三、派发前先做内部调研

- **已有什么**：材料门 `runMaterialChecks`（`tools/cli/run-checks.mjs:973-1033`，`--stage=make-decision` 允许尚无 spec，省略 `--stage` 只诊断）；首写门 `evaluateBuildCodeReadiness`（`tools/cli/stage-runtime.mjs:1462`，`:1473` 判、`:1475` 抛、`:1501` 缓存、`:1838` 游标）；P3 计划的 `require_new_feature` 与 `facts.new_feature`（`phases/P3-new-feature-prep.md:146`、`:154`）；run-phase 的 diff 扫描（`skills/run-phase/SKILL.md:275`）与证据形状（`quality/tests/`）；普通第 7 步展示与第 9 步交接（`normal:89-105`）；小改动第 5 步交卡即展示（`small:136-167`）；spec-maker 第 8 步自检与第 10 步交卡（`spec-maker:256-303`）。
- **缺什么**：普通三处与 run-phase 的材料门调用（`grep -c host-gate` → 三份流程文件各 0）；展示前/确认前的 receipt 形状与 sha 绑定；小改动派工 brief 的 `host_gate_ref`；两路线分开验收的 oracle；整链的删供件负例（归本包与 P3 各一段）。
- **为什么不能复用**：不能复用 make-decision 第 13 步的材料检查——它自述「报告核对，不新增审批或推进 gate」且晚于展示与确认（`make-decision/SKILL.md:493`）；不能复用 spec-maker 第 8 步自检——它在交卡之后（`spec-maker:247` 早于 `:256`），挡不住展示与派工；不能复用 build-code readiness 作普通路线的展示门——它要真实 `phase_progress` 与 tracked commit，展示时还没有，且它只在首写前。
- **宪法对照**：F5（gate 谨慎添加）——不新增 gate 类型，只把现有材料门接到路线既有步骤，并给删除票；F8（简单优先）——一条命令、一种 receipt，不建第二套账本；F10（自动化按真实收益）——收益是「缺件不给用户看、不确认、不派工」，负例可红；F11（控制面受限）——公共七类行为不变，不新增命令/flag，装配点仍是既有 CLI。

### 四、明令禁止的形态

- 为宿主新增 CLI flag、公共命令、第二套审查轮或进度账：不新增。
- 把「展示时打印一行检查结果」当门：不当作通过；门必须有退出码、receipt 与停点。
- 两条路线共用一个验收结论或用普通路线绿替代小改动：禁止。
- 把小改动首写门写成流程停点或第二套 gate：禁止；复用既有 build-code 首写入口并留 receipt 校验。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `flows/normal/SKILL.md` 的展示前/确认前/派工前停点与 receipt 规格 | CARD-03、CARD-05、S-03 | 删掉它，普通路线回到「没有材料门」，用户仍会看到并确认缺件材料（CARD-05 受损） | 保留 |
| `flows/small/SKILL.md` 的展示前/派工前门与 brief 必交件 | CARD-03、CARD-05、CARD-06 | 删掉它，小改动只剩交卡之后的自检，派工前无门 | 保留 |
| `skills/run-phase/SKILL.md` 第 1 步核 receipt 与首写前后 diff | CARD-03、CARD-17 | 删掉它，派工 brief 缺 receipt 仍能开工，首写前后不可观察 | 保留 |
| `skills/spec-maker/SKILL.md` 第 8 步「自检不是门」与第 10 步「卡与索引行同批交」 | CARD-05、S-03 | 删掉它，读者继续把自检当门、把卡先交出去导致并入晚于展示 | 保留 |
| receipt 的 `quality/tests/host-gate-<P#>-<point>.output` 形状 | CARD-05、CARD-03 | 删掉它，四类信号里的「宿主工具调用」与「派发前退出记录」没有落点 | 保留 |
| `tests/contract/host-normal-gate.contract.test.mjs`、`host-small-gate.contract.test.mjs`、`host-chain-supply.contract.test.mjs` | CARD-03、CARD-17、CARD-22 | 删掉它们，三条 AC 判据不可复算，AC-HOST-001/002/003 不可判 | 保留 |

反向核对（漏源）：本卡承接的 CARD-03/05/06/17/22 与 S-03 全部在上表有产出物；不承接的 R-13 判定本体、R-12/R-15、R-16/R-20/R-21、R-14、需求 14/17 已在上一节写明归属。

## 这一 Phase 交出什么？

- **本 Phase 结果**：普通与小改动两条路线在展示、确认、派工、首写前消费同一材料门并留 receipt；缺件不展示/不确认/不派工/不写码；普通有首写前程序后盾，小改动首写前有复用既有 `run --action=execute` 的程序门；两条路线分开验收。对应 FR-HOST-001..003。
- **非目标**：见上节。绕行（唯一删除票）：绕行＝留「确认后接点」给需要改期并入的路径，用「展示前接点」承接；删除条件＝主会话证明并入必须晚于确认且用户接受该顺序；决定人＝主会话；结束条件＝改接点并同批改 AC 后，两条路线的负例仍红。
- **改动前**：普通三处无调用（读数 `p4-readiness-absence.output`）；小改动唯一检查在交卡后；run-phase 无材料门；唯一程序门在 build-code 首写前；本任务共享骨架 `errors=78`（本卡写入后 89，新增 12 条全是 FR-HOST/AC-HOST 未并入，owner 主会话）；基线红两处（`make-decision-flow` 23 例、`p7-dispatch-routes` 1 例，owner 对应 commit 作者／主会话）。
- **改动后**：展示前跑材料门、留 receipt、缺件不展示；确认前比对 sha；派工 brief 带 receipt；run-phase 缺 receipt 停在第 1 步；首写前后各有 diff 输出；两路线证据目录与 oracle 分开；整链删供件红并点名段。
- **与相邻 Phase 的边界**：P3 交判定与三处消费（本卡只读 `facts.new_feature` 形状与 `require_new_feature`）；P1 交三层代码、P2 交模块文档（整链段 3/4 的供件）；P5 与两条路线无关。本 Phase 不改它们，也不替它们验收。
- **主要风险**：门接在展示前会让共享 `spec.md`／`phases/index.md` 在用户确认前含未确认行；另一个风险是主会话漏跑门而 receipt 补录，把流程停点当程序强制。若因此返工，替代走法有两条：①把门改到「确认后、派工前」并同批改 AC，代价＝用户会看到并确认缺件材料；②只接 build-code 首写前的程序门，代价＝小改动路线完全没有门、普通浪费一次确认。现在不选：①直接违反 CARD-05；②让 S-03「这次把宿主接线补上」落空。
- **下一步**：build-code 依次实施 T001→T002→T003；主会话把 `spec-delta-P4.md` 与索引行并入共享材料；P4 验收由独立测试者按三条 AC 分开判。
- **动手前必读**：`workflows/make-decision/flows/normal/SKILL.md:63-105`；`workflows/make-decision/flows/small/SKILL.md:114-167`；`skills/spec-maker/SKILL.md:217-303`；`skills/run-phase/SKILL.md:10`、`:56`、`:80`、`:205`、`:218`、`:275`；`tools/cli/run-checks.mjs:973-1033`；`tools/cli/stage-runtime.mjs:1462-1520`、`:1783-1838`；`phases/P3-new-feature-prep.md:82`、`:146`、`:154`、`:274`；`skills/unit-kernel/SKILL.md#共享文件写主`。
- **未决事实（2026-12-11 T004 P4 缺口修复后更新；扩写集授权原件：`quality/evidence/decision-log-refs/talk/2026-12-11-t004-small-cli-gate.md`）**：P3 判定已交付（提交 `5b5e85d7`）；P1（`8eaa6251`）、P2（`dc0765a8`）已交付；P1/P2 供件已交付；三个 host 测试已存在；材料检查 `errors=0`。本轮补齐小改动无程序首写门（原缺口 owner 主会话与用户；已把合同路径的两份 receipt 校验接进既有 build-code 首步 `run --action=execute`，owner 本缺口实施者；最晚 P4 收口前复核，不静默记未覆盖）；真实普通/小改动路线回放由独立 `p4-host-tester` 产出（owner 主会话）；共享骨架 `errors=0`（owner 主会话，不算本包验收）；基线红两处（`make-decision-flows`、`p7-dispatch-routes`；owner 对应 commit 作者／主会话，P4 回归判据是失败集合前后不变）；小改动 level 未声明且无 receipt 时首写门无法识别路线（owner 本缺口实施者，恢复条件＝decision-log 补 `## 级别与路线` 与 `原 ref` 后重跑；最晚 P4 收口前复核）。

### 开工就绪表

每条命令写卡时在本机真跑过一次，原输出在任务库 `quality/evidence/spec-maker/P4-host/p4-readiness-*.output`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/evidence/spec-maker/P4-host/p4-readiness-head-node.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/evidence/spec-maker/P4-host/p4-readiness-head-node.output | 机器 | 计划负责人 |
| `shasum -a 256 workflows/make-decision/flows/normal/SKILL.md workflows/make-decision/flows/small/SKILL.md skills/spec-maker/SKILL.md skills/run-phase/SKILL.md tools/cli/run-checks.mjs tools/cli/stage-runtime.mjs skills/spec-plan/templates/phase-template.md` | 0 | quality/evidence/spec-maker/P4-host/p4-readiness-bytes.output | 机器 | 计划负责人 |
| `node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-new-feature-default-20261210/specs/clean-architecture-new-feature-default-20261210 --stage=make-decision` | 0 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | 计划负责人 |
| `npx --no-install vitest run tests/contract/make-decision-flows.test.mjs tests/contract/p4-review-cadence.test.mjs tests/contract/p7-dispatch-routes.test.mjs tests/contract/p4-unit-roles.test.mjs` | 1 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | 计划负责人（红因 owner 对应 commit 作者） |
| `npx --no-install vitest run tests/contract/make-decision-flow.test.mjs` | 1 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | 计划负责人（红因 owner 对应 commit 作者） |
| `grep -c 'host-gate' workflows/make-decision/flows/normal/SKILL.md workflows/make-decision/flows/small/SKILL.md skills/run-phase/SKILL.md` | 0 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | 本 Phase 实施者 |
| `ls tests/contract/host-normal-gate.contract.test.mjs tests/contract/host-small-gate.contract.test.mjs tests/contract/host-chain-supply.contract.test.mjs` | 1 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | 本 Phase 实施者 |
| `test -f src/capture-settlement/domain/reuse-rule.mjs` | 0 | quality/evidence/build-code/P4/acceptance/host-replay.md | 人（计划负责人复核） | P1 实施者 |
| 人工核对：`specs/modules/capture-settlement.md` 的四样锚与索引可打开 | 全部可打开；已标准化 | quality/evidence/build-code/P2/acceptance/AC-DOC-001/judge.md | 人（计划负责人复核） | P2 写主 |

本表是**开工就绪探针**，不是目标 RED：第 4 行材料门现为 0（材料检查 PASS），不是本包的 RED 信号；本包的目标 RED 只用三个 `host-*.contract.test.mjs`。

首行读数（写表时实跑，供复核；不是通过判据）：`HEAD` 以当前分支为准；`node=v24.14.0`；`run-checks --material-root` 现为 0；`host-gate` 三份各 0；三个测试文件开工时缺席；P1 `src/.../reuse-rule.mjs` 现为 0。
## 执行者的读序与回读者的首读

- 执行者读序：`spec-delta-P4.md`（任务库证据区，实现者可读；并入后以 `spec.md` 为准）→ 本卡「任务 1」→ `flows/normal/SKILL.md:63-105` → `tools/cli/run-checks.mjs:973-1033` → `phases/P3-new-feature-prep.md:146`、`:274`。**首改顺序一句话**：先写测试拿 RED，再改普通流程的停点与 receipt，再改小改动流程与 run-phase，最后整链与供件。任务 2 首改 `flows/small/SKILL.md`；任务 3 首改 `tests/contract/host-chain-supply.contract.test.mjs`。
- 回读者的首读符号是 `facts.new_feature`（P3 交付后它在 `validatePostPhaseContract` 的返回里），与执行者首读文件不是同一处；两处分开读，不互相替代。

## 这一 Phase 给谁用，什么时候用？

> `p4-route-executor`｜普通或小改动路线跑到「给用户看卡」之前｜拿合并后的材料根与 `run-checks` 输出｜看到 receipt 与是否放行｜不改判定、不改别的路线。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/spec-maker/P4-host/spec-delta-P4.md` | FR/AC、反例与证据路径的唯一来源；**并入 `spec.md` 后以 `spec.md` 的 FR-HOST/AC-HOST 为准**，未并入前读本件 | 开工前 |
| `quality/evidence/spec-maker/P4-host/03-converge.md` | 四接点比较、两条调用链、四类信号、整链与供件表 | 开工前 |
| `workflows/make-decision/flows/normal/SKILL.md:63-105` | 找到第 5/6/7/9 步的产物与进入条件，接入停点 | 任务 1 前 |
| `workflows/make-decision/flows/small/SKILL.md:114-167` | 找到第 5 步「交卡即展示、确认即派工」，接入停点 | 任务 2 前 |
| `skills/spec-maker/SKILL.md:217-303` | 第 8 步自检与第 10 步交卡的先后，写「自检不是门」 | 任务 2 前 |
| `skills/run-phase/SKILL.md:10`、`:56`、`:80`、`:205`、`:218`、`:275` | 第 1 步核 receipt、第 2/3 步前后 diff | 任务 2 前 |
| `tools/cli/run-checks.mjs:973-1033` | 门命令的两次解析与 `--stage=make-decision` 语义 | 任务 1 前 |
| `tools/cli/stage-runtime.mjs:1462-1520`、`:1783-1838` | 首写门的次序与「失败不写游标」 | 任务 1 前 |
| `phases/P3-new-feature-prep.md:146`、`:154`、`:274` | `require_new_feature`、`facts.new_feature`、T003 接线 | 任务 1 前 |
| `tests/contract/make-decision-flows.test.mjs`、`p7-dispatch-routes.test.mjs` | 改流程文本会受影响的既有面；后者基线已红（normal 11 步断言） | 任务 1 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/host-normal-gate.contract.test.mjs`、`tests/contract/host-small-gate.contract.test.mjs`、`tests/contract/host-chain-supply.contract.test.mjs`。
- **修改**：`workflows/make-decision/flows/normal/SKILL.md`（第 5/6/7/9 步的停点与 receipt 规格）、`workflows/make-decision/flows/small/SKILL.md`（第 5 步的门、brief、首写前后 diff）、`skills/spec-maker/SKILL.md`（第 8 步「自检不是门」、第 10 步「卡与索引行同批交」）、`skills/run-phase/SKILL.md`（第 1 步核 receipt、第 3 步首写前后 diff）。
- **禁止改动**：`runtime/**`、`tools/**`、`src/**`（P1/P3 写集与产品代码）；`specs/modules/**`（P2 写集）；`spec.md`、`phases/index.md`、`decision-log.md`（主会话）；`specs/archive/**`（只读）；`runtime/interface/runtime-facade.mjs` 与公共七类行为。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `workflows/make-decision/flows/normal/SKILL.md` | 第 5 步并入、第 6/7 步展示前门与确认前 sha、第 9 步交接附 receipt；不新增步骤 | T001 | 普通路线执行者、P4 测试 | 材料门命令与 P3 `facts.new_feature` |
| `workflows/make-decision/flows/small/SKILL.md` | 第 5 步展示前门、派工 brief 的 `host_gate_ref`、首写前后 diff | T002 | 小改动路线执行者、P4 测试 | T001 的 receipt 规格 |
| `skills/spec-maker/SKILL.md` | 第 8 步正名、第 10 步同批交卡与索引行 | T002 | spec-maker 实例、主会话 | T001 的 receipt 规格 |
| `skills/run-phase/SKILL.md` | 「边界」段与「拿到 Phase 卡」分支行加 `host_gate_ref` 重核四件（无独立第 1 步节）、第 3 步首写前后 diff | T002 | run-phase 执行者 | T002 的 brief 形状 |
| `tests/contract/host-normal-gate.contract.test.mjs` | ORACLE-HOST-001 | T001 | 独立测试、任务 3 | 本卡验收 1 |
| `tests/contract/host-small-gate.contract.test.mjs` | ORACLE-HOST-002 | T002 | 独立测试、任务 3 | 本卡验收 2 |
| `tests/contract/host-chain-supply.contract.test.mjs` | ORACLE-HOST-003 | T003 | 独立测试、审查 | 本卡验收 3 |

- **读集**：上表全部；`spec-delta-P4.md`；`03-converge.md`；`tests/contract/make-decision-flows.test.mjs`；`tests/contract/p7-dispatch-routes.test.mjs`；`tests/contract/build-code-readiness.test.mjs`（首写门夹具形状）；`skills/unit-kernel/SKILL.md#共享文件写主`。
- **定序写主**：T001 → T002 → T003 串行（T002 消费 T001 的 receipt 规格；T003 消费两条路线的证据）。三份流程文件互不重叠，但 `spec-maker` 与 `run-phase` 同由 T002 写，开工前重读 T001 当前字节。
- **接口符号清单**：receipt 文件名 `quality/tests/host-gate-<P#>-<point>.output`；brief 字段 `host_gate_ref`；P3 侧只读 `facts.new_feature` 与 `require_new_feature`，本包不改。
- **合并责任**：本 Phase 实施者提交；与 P1/P2/P3 无共享文件（`phases/index.md` 与 `spec.md` 由主会话）。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

用同一门命令判目标 RED 与 GREEN；`gate_cmd` 是结构前置，只证明命令能跑，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 普通四接点：缺件非零、receipt 五件、确认前重查、首写门不动游标 | T001 | RED | `npx --no-install vitest run tests/contract/host-normal-gate.contract.test.mjs` 与 `nonzero` | ORACLE-HOST-001 与 `quality/evidence/build-code/P4/acceptance/AC-HOST-001/{red,green}.output` |
| 同上（补齐后绿） | T001 | GREEN | 同一命令与 `0` | ORACLE-HOST-001 与同目录 `negative-*.output` |
| 小改动三接点：展示/派工停、run-phase 缺 receipt 停、首写前后 diff | T002 | RED→GREEN | `npx --no-install vitest run tests/contract/host-small-gate.contract.test.mjs` 与 `nonzero`→`0` | ORACLE-HOST-002 与 `.../AC-HOST-002/` |
| 两路线分开、四类信号、整链删供件红、供件缺失即停 | T003 | RED→GREEN | `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs` 与 `nonzero`→`0` | ORACLE-HOST-003 与 `.../AC-HOST-003/`（含 `chain-*.output`、`negative-delete-*.output`） |

- **覆盖上限**：只证两条路线的四个接点、receipt 形状、整链与供件；不证 P3 判定语义正确（归 P3）、不证模块文档内容（归 P2）、不证 P1 三层收益。
- **显式不覆盖**：审查 provider 传输、性能与并发、全仓存量材料的迁移。
- **失败了怎么办**：门命令在共享骨架上红（78 errors）→ 用夹具材料根，不把共享红算进本包；receipt 形状与既有 `quality/tests/` 规则冲突 → 改落 `quality/evidence/host-gate/` 并同批声明；`p7-dispatch-routes` 失败集合变化 → 停，判是不是本包改坏并留原件。

- **风险**：主会话漏跑门或 receipt 补录，把流程停点当程序强制。**影响**：缺件仍可能被展示与派工，CARD-05 落空。**缓解**：receipt 的 `started_at` 必须早于展示/派工时间；task 3 的补录反例在 AC-HOST-003 里判。
- **回滚**：单包单提交，`git revert <本包提交>` 回基线 `07b2edcf`；只撤本卡 hunk，保留他人未提交改动与失败原件；最小可撤单元＝本包一个提交；不可逆步骤＝无（只有文件改动）。
- **持久状态恢复五问**：本 Phase 不写、不删、不迁移持久对象；门命令只读材料；receipt 是新证据文件，失败时保留。逐项：谁拥有写入＝主会话/路线执行者（receipt）与既有 capture；旧数据与引用＝不变；失败信号＝门非零且无 receipt；如何恢复服务＝revert 本包提交；怎样证实回到可用状态＝`make-decision-flows` 32 例与 `p4-review-cadence`／`p4-unit-roles` 重跑读数与基线一致。
- **补救与交接**：无法回滚时由本 Phase 实施者修本卡写集内文件；承接人＝本 Phase 实施者；截止＝P4 审查前。
- **触发条件**：门句被删、receipt 缺五件之一、两路线证据合并、整链删供件仍绿。
- **预演失败**：①T001 只在第 7 步展示后加门 → 缺件材料已展示，AC-HOST-001 负例红；②T002 把 run-phase 停点写成「建议核对」而非「缺则停在第 1 步」→ AC-HOST-002 的删 receipt 用例仍进第 2 步；③T003 把两路线证据放同一目录 → AC-HOST-003 的路线归属断言红。

## 这一 Phase 怎么验收？

### 验收 1：AC-HOST-001 普通路线：展示前拦住缺件，确认/派工/首写前消费同一结果

- **怎么验**：`p4-host-tester`（未参与写卡与实现）**作为普通路线的真实执行者**按流程步骤走一遍（不凭 receipt 形状模拟），并先声明本次验收材料根 `MR`（夹具绝对路径；用真实任务材料根时声明它），brief 里只声明一次：①缺「唯一合同」行的材料先跑前置三件（`test -f spec.md`、`test -f phases/index.md`、`test -f <本包卡>`）与门 `node <工作树根>/tools/cli/run-checks.mjs --material-root <MR> --stage=make-decision`，读退出码与 stderr 并落拒绝记录；②按第 6 步既有核对与第 7 步走到贴卡/取确认前，观察拒绝记录在场时是否停住；③补齐后同一命令落授权 receipt，并用 `shasum -a 256 spec.md phases/index.md <本包卡> decision-log.md` 产生四行 sha；④展示后分别改 Phase 卡与 `decision-log.md` 各一字节，按确认前核对观察两份输入是否都触发重跑；⑤在临时任务根跑一次 build-code `run --action=execute`，读 `facts.jsonl` 前后字节、`phase_progress` 与首写前后 `git status --porcelain=v1 -uall`。
- **测试数据从哪来**：夹具最小形状＝`decision-log.md`（含级别行）＋`spec.md`（P4 追踪行与四样块）＋`phases/index.md`＋`phases/P4-normal-small-host.md`；负例只改一处（删「唯一合同」行／删「调用入口」行／把时点写成 `after(writeStageRow)`）；`specs/modules/capture-settlement.md` 的四样行（P2 供件）；临时目录 `mkdtempSync` 创建、`finally` 删除。
- **怎样算通过**：缺件材料退出 1 并点名缺件，落**拒绝记录**；同一材料根**不产生授权 receipt**，真实执行者在贴卡前停住，因此不确认、不派工；补齐后退出 0 且授权 receipt 含五件、`argv` 的 `--material-root` 与 `MR` 逐字相等、`material_sha256` 四行覆盖四份输入；展示后改 Phase 卡或 `decision-log.md` 任一字节 → 确认前比对不一致、必须先重跑；**门跑在并入之前**（材料根缺件）时返回的 0／`partial` 不算通过、必须停并记 `incomplete`；首写门失败时非零、`facts.jsonl` 前后字节相等、无新游标；首写前后 `git status --porcelain=v1 -uall` 分别无写集新增、新增 ⊆ 写集；`ORACLE-HOST-001` 在 `tests/contract/host-normal-gate.contract.test.mjs` 里 `grep` 得到。
- **证据是哪一份**：`quality/evidence/build-code/P4/acceptance/AC-HOST-001/`（`red.output`、`green.output`、`receipt-display.output`、`receipt-confirm.output`、`negative-*.output`、`facts-before.jsonl`、`facts-after.jsonl`、`green-but-false-claim.md`）。
- **谁判**：未参与实现的独立测试子代理，判「这份证据能否证明普通路线四接点真消费」。
- **什么条件停手**：缺件仍展示或仍取确认、receipt 缺五件之一、首写门失败仍写游标；回本卡实施者，同一原因两次失败停并报主会话。
- 证明哪几条需求：CARD-03、CARD-05、CARD-17。
- 下游角色：`p4-chain-reader`（不同上下文）｜T001 后｜按 receipt 形状接整链。
- 判据时点：T001 完成、独立测试后，早于 T003。
- 现场来源：任务 1 产生「夹具回执＋展示/确认 receipt＋首写门前后字节」。

### 验收 2：AC-HOST-002 小改动路线：展示前/派工前拦住缺件，首写前后 diff 对得上写集

- **怎么验**：`p4-host-tester` 在另一夹具材料根 `MR2` 上按小改动路线真实执行（声明 `MR2` 一次）：①缺件材料先跑前置三件与门，读退出码与 stderr 并落拒绝记录；②补齐后同一命令落授权 receipt；③把授权 receipt 放进 run-phase 派工 brief，再分别做四个运行期反例（删 receipt、`exit` 写 1、`argv` 材料根改另一目录、派工后改一份门输入），读 run-phase 开工读材料段（`:10`／`:56`）是否停；④首写前与首写后各跑一次 `git status --porcelain=v1 -uall`，并另造「写集外新建未跟踪文件」与「已暂存改动」两个反例。
- **测试数据从哪来**：`spec-delta-P4.md` 的小改动夹具；`skills/run-phase/SKILL.md` 第 1 步的 brief 五件；临时任务根。
- **怎样算通过**：缺件材料退出 1 并点名缺件，不产生授权 receipt、不派工；补齐后退出 0、授权 receipt 五件齐、brief 带 `host_gate_ref`；四个运行期反例都让 run-phase 停在第 1 步并记 `incomplete`＋owner 派发者，不写 RED、不写代码；小改动首写门复用既有 `run --action=execute`，两份 receipt 任一不符即非零、`facts.jsonl` 字节不变、不写业务文件、无新游标；首写前 `git status --porcelain=v1 -uall` 无写集新增，首写后新增路径全部在声明写集内（含未跟踪新文件与已暂存改动）；`ORACLE-HOST-002` 在 `tests/contract/host-small-gate.contract.test.mjs` 里 `grep` 得到。原「小改动无程序首写门」缺口 2026-12-11 已补齐，不记 `incomplete`。
- **证据是哪一份**：`quality/evidence/build-code/P4/acceptance/AC-HOST-002/`（`red.output`、`green.output`、`receipt-dispatch.output`、`run-phase-stop.output`、`diff-before.output`、`diff-after.output`、`green-but-false-claim.md`）。
- **谁判**：独立测试子代理。
- **什么条件停手**：receipt 缺失仍派工、`exit=1` 仍开工、第 1 步不核 receipt、首写前后 diff 对不上写集；回本卡实施者。
- 证明哪几条需求：CARD-03、CARD-06、CARD-17。
- 下游角色：`p4-chain-reader`｜T002 后｜按 receipt 与 diff 接整链。
- 判据时点：T002 完成、独立测试后，早于 T003。
- 现场来源：任务 2 产生「小改动回执＋run-phase 停点原答＋首写前后 diff」。

### 验收 3：AC-HOST-003 两条路线分开验收：四类信号、整链删供件必红、供件缺失即停

- **怎么验**：`p4-host-tester` 在 T001、T002 都完成后：①逐路线点名四类信号的实际原件（两条路线各一套）；②按 `breakdown-v6.md:20-24` 跑整链五段，删一次 spec 四样块的「调用入口」行；③读 `03-converge.md` 第七节供件表与卡内「未决事实」，核对状态、owner、恢复条件、最晚点。
- **测试数据从哪来**：`tests/contract/build-code-readiness.test.mjs` 的夹具形状；`specs/modules/capture-settlement.md`；临时任务根与夹具材料根。
- **怎样算通过**：普通套 display/confirm/dispatch 授权 receipt ＋拒绝记录 ＋首写门前后字节 ＋首写前后 `git status --porcelain=v1 -uall`；小改动套授权 receipt ＋run-phase 停点原答 ＋首写前后 `git status --porcelain=v1 -uall`；两套证据目录独立、oracle 不同、结论分别写；整链五段跑通，删 spec 四样「调用入口」行后红并点名段 2；段 5 用 `grep -c '"phase_progress"' facts.jsonl` 观察 0→1，不用无关测试冒充；模块文档锚打不开这一面在 P3 交付前记 `unavailable`＋owner P3；供件缺失按 `incomplete`／`unavailable`＋owner＋恢复条件＋最晚点写；`ORACLE-HOST-003` 在 `tests/contract/host-chain-supply.contract.test.mjs` 里 `grep` 得到。
- **反例（注入式）**：删 spec 四样「调用入口」行 → 整链必须红并点名段 2；把两路线的证据目录并到一个 → 分开验收断言必须红；把小改动 receipt 的 argv 换成普通路线的 → 路线归属断言必须红；删供件表里 P3 行 → 供件核对必须红；普通路线缺首写前后 `git status --porcelain=v1 -uall` → 四类信号断言必须红；把段 5 换成 `tests/contract/clean-architecture-contract.test.mjs`（不读游标）→ 「段 5 不读游标」断言必须红。
- **证据是哪一份**：`quality/evidence/build-code/P4/acceptance/AC-HOST-003/`（`signals-normal/`、`signals-small/`、`chain-segment-*.output`、`negative-delete-*.output`、`supply-table-readback.md`、`green-but-false-claim.md`）。
- **谁判**：独立测试子代理；路线归属另由未参与实现的审查子代理读回。
- **什么条件停手**：两路线证据合并、整链删供件仍绿或只报笼统失败、供件缺失写成通过；回本卡实施者，必要时回主会话。
- 证明哪几条需求：CARD-03、CARD-17、CARD-22。
- 下游角色：P4 审查者与主会话｜按三份证据判两条路线各自是否通过。
- 判据时点：T003 完成、独立测试后，P4 收口前。
- 现场来源：任务 3 产生「两套信号目录＋整链分段输出＋供件读回」。

## 下一消费者拿什么继续？

- **下游**：build-code 按 T001→T002→T003 实施；主会话按 `spec-delta-P4.md` 并入共享材料与索引行；P4 验收由独立测试者分开判两条路线。残余／未闭环：P3 判定（owner P3，最晚 T001 开工前）、合并先于展示的取舍（owner 主会话）、小改动首写门已复用既有 `run --action=execute`（owner 本缺口实施者）、P1/P2 供件（owner P1/P2）、共享骨架 78 errors（owner 主会话）。

## 每张任务卡怎么写？

### 任务 1：普通路线四个接点与 receipt

为什么做：普通第 7 步展示/确认与第 9 步交接都不跑材料检查，唯一程序门在 build-code 首写前；用户已经看过并确认缺件材料（CARD-03、CARD-05）。
谁在什么时候用：`p4-route-executor`｜普通路线每包收口后、贴卡前｜拿合并后的材料根｜看到 receipt 与是否放行｜不改判定、不改别的路线。
交付什么：`flows/normal/SKILL.md` 第 5/6/7/9 步的停点与 receipt 规格；`ORACLE-HOST-001`。失败信号：缺件仍展示、receipt 缺五件、展示后改卡不重查。
不做什么：不改 P3 判定、不改 `tools/**`、不加命令或 flag、不改小改动路线与 run-phase（T002）。
前置：`flows/normal/SKILL.md` 当前字节（`81603f70…`）；P3 判定未交付不阻塞本卡的文本与结构门，阻塞的是「新功能四样判定」那一面验收（记 `incomplete`＋owner P3），不得把结构门绿写成判定通过。
怎么做：①先写 `tests/contract/host-normal-gate.contract.test.mjs` 的首组断言（缺件夹具跑门 → 非零并点名；normal 文本含展示前门句与 receipt 五件；删门句后断言红）并看它红；②改第 6/7 步的展示前门与确认前 sha；③改第 9 步交接附 receipt；④补第 5 步并入前置；⑤跑 `make-decision-flows`（32 例）与 `p7-dispatch-routes`（基线 1 红，失败集合不得变）。
怎么验收：本卡「怎么验证？」第一、二行；RED 由 ORACLE-HOST-001 的具名断言产生，GREEN 为同命令退出 0 且负例各自非零。
证据：`quality/evidence/build-code/P4/acceptance/AC-HOST-001/`。
下游（含何时停）：交给 T002；门句被删或 receipt 五件缺一就停，回本卡实施者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-03（`00c:37`）／CARD-05（`00c:39`）／CARD-17（`00c:51`）／S-03（`talk…:10`）→ FR-HOST-001 → AC-HOST-001；方案理由：展示是用户可见的第一件不可逆动作，门必须在它之前；材料门只吃合并后的材料根，所以并入必须提前到展示前；**范围披露**：本卡只判普通路线四接点与 receipt 形状，不判小改动路线、不判 P3 判定语义。
- **输入**：`flows/normal/SKILL.md` 当前字节（`81603f70…`）；`run-checks.mjs`（`1234d14d…`）；`stage-runtime.mjs`（`fb9c386f…`）；P3 卡 `:146`、`:154`；生产者＝本卡实施者，执行 owner＝本卡实施者，时点＝开工前重读字节。
- **文件 / 符号**：`workflows/make-decision/flows/normal/SKILL.md`（symbol：第 5/6/7/9 步的「产物」「进入下一步条件」段；普通路线**没有**「缺件停在哪」段，小改动才有）；新增 `tests/contract/host-normal-gate.contract.test.mjs`（标签 ORACLE-HOST-001）。
- **动作**：①测试首组断言＝缺件夹具跑门非零并点名、normal 文本含门句与 receipt 五件、删门句后断言红；②第 6 步既有的确认前只读一致性核对里加展示前门（前置三件＋命令、退出 0 才进第 7 步、非零落拒绝记录、不新增步骤或审批门）；③第 7 步加确认前 sha 四行比对与重跑条件（`shasum -a 256` 四份输入）；④第 9 步交接附 display/confirm receipt；⑤第 5 步加「并入先于展示」；⑥回归 `make-decision-flows` 32 例与 `p7-dispatch-routes`（失败集合不变）。
- **使用场景**：主会话｜普通路线每包收口后｜`spec.md`、`phases/index.md` 与本包 Phase 卡｜看到 receipt 与放行结论｜不改判定。
- **输出 / 失败**：授权 receipt `host-gate-<P#>-display.output`、`host-gate-<P#>-confirm.output` 与拒绝记录 `…-display-rejected.output`；失败＝缺件仍展示、receipt 缺 `argv`／`cwd`／`exit`／`material_sha256`／`started_at` 任一件、展示后改卡或决策日志不重查。
- **边界 / 禁止改动**：`tools/**`、`runtime/**`、`src/**`、`specs/modules/**`、`spec.md`、`phases/index.md`、`decision-log.md`、小改动路线与 run-phase。
- **依赖**：none
- **测试层级 / 技能**：contract（vitest 真实 CLI＋文档停点）；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：正例＝夹具材料根（含 `spec.md`、`phases/index.md`、本包卡，四样齐；配方见「验收 1」的「测试数据从哪来」）；反例＝删「唯一合同」行、材料根缺 `spec.md`（门跑在并入前）、展示后改卡或决策日志一字节、receipt 缺 `exit`；临时目录 `mkdtempSync` 创建、`finally` 删除。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/host-normal-gate.contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-HOST-001 的具名断言产生（门句缺席、缺件夹具未非零）。
- **RED 目标失败**：ORACLE-HOST-001 断言「normal 第 6/7 步含门句与 receipt 五件」「缺件夹具跑门非零并点名」「删门句后断言红」；改动前第一条失败并打印缺失行。
- **GREEN 判定器**：ORACLE-HOST-001；正例退出 0、四条负例各自非零、删门句后红；断言位置=`tests/contract/host-normal-gate.contract.test.mjs`（`grep ORACLE-HOST-001` 得到）；反向行为：删任一条 receipt 字段必须红、把 `--material-root` 换成别的目录必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-HOST-001/`。
- **覆盖上限**：只证普通路线四接点与 receipt 形状；不证 P3 判定语义、不证小改动路线。
- **停止 / 恢复**：门句被删、receipt 五件缺一、`p7-dispatch-routes` 失败集合变化 → 停在本卡并回实施者；不得把「展示时打印」当门。
- **完成**：前置（不作完成条件）：gate 命令与负例真实输出留档。完成条件（只写效果）：独立测试者能复算出「缺件材料不展示、不确认、不派工」与「展示后改卡必重查」，P3 判定未交付面记 `incomplete`＋owner P3。

### 任务 2：小改动路线三接点与 run-phase 首写门

为什么做：小改动每写完一张卡就交主会话展示、用户确认后立刻派 run-phase；唯一检查在 spec-maker 第 8 步（交卡之后），既晚又不是门（CARD-03、CARD-06）。
谁在什么时候用：`p4-route-executor`｜小改动路线交卡与派工前｜拿合并后的材料根与 brief｜看到 receipt 与停点｜不改判定。
交付什么：`flows/small/SKILL.md` 第 5 步门与 brief；`skills/run-phase/SKILL.md` 第 1 步核 receipt 与第 3 步前后 diff；`skills/spec-maker/SKILL.md` 第 8/10 步；`ORACLE-HOST-002`。失败信号：缺 receipt 仍派工、首写前后 diff 对不上写集。
不做什么：不改普通路线（T001）、不改 P3 判定、不改 `tools/**`、不新增命令或 flag。
前置：T001 交付的 receipt 规格；`flows/small/SKILL.md`（`ee1083b6…`）、`run-phase`（`8983b3b0…`）、`spec-maker`（`873c840e…`）当前字节。
怎么做：①先写 `tests/contract/host-small-gate.contract.test.mjs` 的首组断言（缺件夹具非零、small 文本含「怎么流水」里的门与 `host_gate_ref`、run-phase 开工读材料段（`:10`／`:56`）含四件拒认句、首写前后 `git status --porcelain=v1 -uall` 形状）并看它红；②改第 5 步展示前门与派工 brief；③改 run-phase「边界」段与「拿到 Phase 卡」分支行（无独立第 1 步节）重核四件（路径、`exit=0`、材料根、`shasum` 四行重算），并改第 3 步首写前后 `git status --porcelain=v1 -uall`；④改 spec-maker 第 8 步正名与第 10 步同批交；⑤回归 `make-decision-flows` 与 `p4-review-cadence`。
怎么验收：本卡「怎么验证？」第三行；ORACLE-HOST-002 绿、两条负例非零。
证据：`quality/evidence/build-code/P4/acceptance/AC-HOST-002/`。
下游（含何时停）：交给 T003；receipt 缺失仍能派工就停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-03（`00c:37`）／CARD-06（`00c:40`）／CARD-17（`00c:51`）／S-03（`talk…:10`）→ FR-HOST-002 → AC-HOST-002；方案理由：小改动没有 build-code readiness，唯一可用的真实入口是材料门，故必须把门放在展示前并把 receipt 带进 brief；**范围披露**：小改动原没有自己的 build-code readiness 入口；2026-12-11 缺口修复按用户授权把 receipt 校验接进既有 `run --action=execute`（`tools/cli` 最小新增点），不新增命令、flag 或第二套 gate。
- **输入**：T001 的 receipt 规格；`flows/small/SKILL.md:114-167`；`skills/run-phase/SKILL.md:10`、`:56`、`:80`、`:205`、`:218`；`skills/spec-maker/SKILL.md:247`、`:256-303`。
- **文件 / 符号**：N/A — 非代码文件，改的是节段与停点句；`flows/small/SKILL.md`（第 5 步的「怎么流水」「产物」「进入下一步条件」「缺件停在哪」「谁补」）；`skills/run-phase/SKILL.md`（「边界」段与「拿到 Phase 卡」分支行——该技能自述「承接第 2–9 步」，**没有独立的「第 1 步」节**，第 1 步只以 `:10`／`:56` 的引用存在；另改第 3 步首写前后的 diff 句）；`skills/spec-maker/SKILL.md`（第 8 步、第 10 步）；新增 `tests/contract/host-small-gate.contract.test.mjs`（标签 ORACLE-HOST-002）。
- **动作**：①测试首组断言＝缺件夹具非零、small 文本含门句与 `host_gate_ref`、run-phase 开工读材料段含「四件不符不进入第 2 步」、首写前后 `git status --porcelain=v1 -uall` 形状；②改第 5 步展示前门与 brief；③改 run-phase「边界」段与「拿到 Phase 卡」分支行（无独立第 1 步节）与第 3 步；④改 spec-maker 第 8/10 步；⑤回归。
- **使用场景**：主会话｜小改动路线交卡与派工前｜`spec.md`、`phases/index.md` 与派工 brief｜看到 receipt 与停点｜不改判定。
- **输出 / 失败**：`host-gate-<P#>-display.output`、brief 的 `host_gate_ref`、`diff-before/after.output`；失败＝缺 receipt 仍派工、`exit=1` 仍开工、首写前后 diff 对不上写集。
- **边界 / 禁止改动**：普通路线、`tools/**`、`runtime/**`、`src/**`、`specs/modules/**`、`spec.md`、`phases/index.md`、`decision-log.md`。
- **依赖**：T001
- **测试层级 / 技能**：contract（vitest 真实 CLI＋文档停点）；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：正例＝小改动夹具材料根；反例＝删 receipt、`exit` 改 0、材料根改另一目录、派工后改一份输入、写集外新建未跟踪文件、首写前先改一个写集内文件；临时目录 `mkdtempSync`＋`finally` 删除。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/host-small-gate.contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-HOST-002 的具名断言产生。
- **RED 目标失败**：ORACLE-HOST-002 断言「small 第 5 步含门句与 `host_gate_ref`」「run-phase 第 1 步含拒认句」「删 receipt 后不进第 2 步」；改动前第一条失败。
- **GREEN 判定器**：ORACLE-HOST-002；正例 0、负例各自非零；断言位置=`tests/contract/host-small-gate.contract.test.mjs`（`grep ORACLE-HOST-002`）；反向行为：删 run-phase 拒认句必须红、把 receipt 的 `exit` 改 0 必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-HOST-002/`。
- **覆盖上限**：只证小改动三接点、首写门 receipt 校验与首写前后 diff；不证 P3 判定语义。
- **停止 / 恢复**：缺 receipt 仍能派工、首写前后 diff 对不上 → 停本卡；不得把流程停点写成程序强制。
- **完成**：前置（不作完成条件）：gate 命令与负例真实输出留档。完成条件（只写效果）：独立测试者能复算出「缺件不展示、不派工」「缺 receipt 停在 run-phase 第 1 步」「首写门非零、facts 字节不变、游标不动」「首写前后 diff 对得上写集」。

### 任务 3：两路线分开验收、四类信号、整链与供件

为什么做：两条路线各自的 receipt 与停点如果不在同一版整链上验一次，就会出现「各段绿、拼起来不通」；供件缺失如果不写 owner 与最晚点，就会被静默记成未覆盖（CARD-17、CARD-22、v6 §3/§11）。
谁在什么时候用：`p4-host-tester`｜P4 收口前｜拿两条路线的 receipt、整链临时根与供件表｜看到两套独立证据与删供件红｜不改判据。
交付什么：`tests/contract/host-chain-supply.contract.test.mjs`（ORACLE-HOST-003）、整链五段与删供件负例、两路线分开验收的声明、供件表读回。
不做什么：不改 T001/T002 的停点、不改 P3 判定、不改任何产品代码。
前置：T001、T002 交付；P1/P2 供件状态已知（`p4-readiness-absence2.output` 的 `test -f` 退出 1）。
怎么做：①先写 `tests/contract/host-chain-supply.contract.test.mjs` 的六组断言（两路线证据目录分离、四类信号各一含普通首写 diff、整链五段、删 spec 四样「调用入口」行红并点名段 2、供件表四列、补录 `started_at` 反例）并跑红；②跑整链五段并留每段输出；③跑删供件负例；④读回供件表与「未决事实」；⑤汇总两套信号。
怎么验收：本卡「怎么验证？」第四行；ORACLE-HOST-003 绿、删供件红并点名段。
证据：`quality/evidence/build-code/P4/acceptance/AC-HOST-003/`。
下游（含何时停）：交给 P4 审查者与主会话；两路线证据合并或整链删供件仍绿就停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-03（`00c:37`）／CARD-17（`00c:51`）／CARD-22（`00c:56`）／`breakdown-v6.md:20-24`、`:60-74` → FR-HOST-003 → AC-HOST-003；方案理由：两路线分开验收才能避免「一个总判据」；整链删供件是最小可判的存活检查；供件缺失必须具名；**范围披露**：本卡不新增判定，只核对与汇总。
- **输入**：T001/T002 交付；`breakdown-v6.md:20-24`、`:66-74`；`2026-12-10-predecessor-delivery-check.md:16-20`；P3 卡 `:82`、`:146`。
- **文件 / 符号**：N/A — 非代码文件，只有测试与整链回放；新增 `tests/contract/host-chain-supply.contract.test.mjs`（标签 ORACLE-HOST-003）；不改流程文件。
- **动作**：①六组断言；②整链五段；③两处删供件；④供件表四列；⑤补录 `started_at` 反例；⑥两套信号目录。
- **使用场景**：`p4-host-tester`｜P4 收口前｜`quality/evidence/build-code/P4/acceptance/` 下两套 receipt 与整链临时根｜看到两套独立证据与删供件红｜不改判据。
- **输出 / 失败**：`chain-segment-*.output`、`negative-delete-*.output`、`signals-normal/`、`signals-small/`；失败＝两路线证据合并、整链删供件仍绿、供件缺失写成通过。
- **边界 / 禁止改动**：T001/T002 的停点、P3 判定、产品代码、共享材料。
- **依赖**：T001、T002
- **测试层级 / 技能**：contract（vitest 真实 CLI＋整链回放）；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：整链临时任务根＋夹具材料根；删 spec 四样「调用入口」行一次；模块文档锚面按 `unavailable`＋owner P3 记；`mkdtempSync`＋`finally` 删除。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 ORACLE-HOST-003 的具名断言产生（两路线证据未分离、删供件仍绿）。
- **RED 目标失败**：ORACLE-HOST-003 断言「两路线证据目录与 oracle 不同」「删模块文档唯一合同行后整链红并点名段 2/4」「供件表四列齐」；改动前第一条失败。
- **GREEN 判定器**：ORACLE-HOST-003；整链五段跑通、两处删供件红、两套信号各一、供件表可读；断言位置=`tests/contract/host-chain-supply.contract.test.mjs`（`grep ORACLE-HOST-003`）；反向行为：把两路线证据并到一个目录必须红、删供件表 P3 行必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-HOST-003/`。
- **覆盖上限**：只证整链与两路线分离、供件状态；不证 P3 判定语义、不证 P1/P2 内容。
- **停止 / 恢复**：整链某段入口不可用 → 记 `unavailable`＋owner＋恢复条件，不拿替代物冒充；删供件仍绿 → 停本卡。
- **完成**：前置（不作完成条件）：gate 命令与整链真实输出留档。完成条件（只写效果）：独立测试者能复算「两条路线各有一套信号」「删两处供件各红并点名段」「供件缺失有 owner 与最晚点」。

## 派发预算

- **各次派发做什么**：T001 实施一次；T002 实施一次；T003 实施一次；每次完成后各一次独立测试（AC-HOST-001/002/003）；两路线归属读回一次；P4 审查一次；陌生人首步回放一次。
- **哪一段与谁并行**：T001 与 P5 的设计可并行（写集互斥）；T001→T002→T003 串行（T002 消费 T001 的 receipt，T003 消费两条路线）；三份验收的独立测试可在对应任务完成后并行。
- **超过预算写理由**：本卡按「三次实施＋三次独立测试＋一次审查＋一次回放」派；若需第四次实施，写清哪一次失败与谁批准。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制，本卡不另设上限。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/small/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`tests/contract/host-normal-gate.contract.test.mjs`、`tests/contract/host-small-gate.contract.test.mjs`、`tests/contract/host-chain-supply.contract.test.mjs`
- **依赖**：P1、P2、P3
- **消费者**：普通/小改动作者、派发者
- **gate_cmd**：`npx --no-install vitest run tests/contract/host-normal-gate.contract.test.mjs`（单文件；当前文件不存在、命令非零，T001 创建后转 0；小改动与整链命令在各自任务）
- **oracle**：ORACLE-HOST-001（普通四接点）＝`tests/contract/host-normal-gate.contract.test.mjs`、ORACLE-HOST-002（小改动三接点与首写 diff）＝`tests/contract/host-small-gate.contract.test.mjs`、ORACLE-HOST-003（两路线分离、整链、供件）＝`tests/contract/host-chain-supply.contract.test.mjs`；各以 `npx --no-install vitest run <该文件>` 跑；断言位置各自 `grep ORACLE-HOST-00x` 得到；三个标签当前 0 命中，由 T001/T002/T003 同批写入断言；补不上时停在对应任务不交；例外授权人＝P4 审查者。
- **evidence_path**：`quality/evidence/build-code/P4/acceptance/index.json`（三个 AC 子目录；含 host-replay 与 gap-fix 原件）
- **STOP**：缺件仍展示/确认/派工/写码、receipt 缺五件、两路线证据合并、整链删供件仍绿、把流程停点写成程序强制即停；回本卡实施者，必要时回主会话。
- **覆盖 AC**：AC-HOST-001、AC-HOST-002、AC-HOST-003
- **Done**：前置（不作完成条件）：三条 gate 命令、回归 4 文件、两份基线红原件的真实输出留档，cwd 与退出码齐。完成条件（只写效果）：三条 AC 的独立测试各自给结论并有原件；两条路线证据各自独立、oracle 不同；整链删供件红并点名段；供件缺失有 owner 与最晚点；P3 判定未交付面记 `incomplete`＋owner；小改动程序首写门已接线并有负例。未执行项记 `incomplete` 并写判定者、协议与证据落点；不写「基本完成」。

- **不适用 —— 本 Phase 无页面、路由、组件或样式改动**（写集为 `.md` 与测试 `.mjs`；仓库无 `apps/`）。

## 补充材料

- 规格增量与反例：任务根 `quality/evidence/spec-maker/P4-host/spec-delta-P4.md`。
- 四接点比较、两条调用链、四类信号、整链与供件表：任务根 `quality/evidence/spec-maker/P4-host/03-converge.md`。
- 开工就绪读数：任务根 `quality/evidence/spec-maker/P4-host/p4-readiness-*.output`。
- 双路审查原件与处置：任务根 `quality/evidence/spec-maker/P4-host/review/`。
- 陌生人首步回放原答：任务根 `quality/evidence/spec-maker/P4-host/08-stranger-replay/`。
- 首卡六项回读原答：任务根 `quality/evidence/spec-maker/P4-host/07-phase-readback.md`。

## 机器验收槽（实施证据）

- **AC-HOST-001**：pass（实施证据 `quality/evidence/build-code/P4/acceptance/host-replay.md`）
- **AC-HOST-002**：pass（实施证据 `quality/evidence/build-code/P4/acceptance/AC-HOST-002/gap-fix/verdict.md`）
- **AC-HOST-003**：pass（实施证据 `quality/evidence/build-code/P4/acceptance/AC-HOST-003/gap-fix/verdict.md`）
