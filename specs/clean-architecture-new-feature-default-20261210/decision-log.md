# 决策日志

## 1. 入口

### 这是什么任务

- **本阶段目标**：主会话拿归档 PRD、T004 任务卡、决策日志与原始用户原话，把 T004 的原始需求逐条整理、翻译、核对和调研，过拆包方法与方向审；做完由用户看到一份完整的原始需求对账、现状调研和分包结果，并能判断有没有漏项。
- **任务类型**：普通任务。
- **一句话目标**：让新功能开工前先读项目架构规则和模块地图，再检查业务规则、调用入口、执行步骤、对外承诺四样；缺件或反向依赖在写开工记录前挡住，纯查询照常继续。
- **级别与路线**：
- 用户选择：普通
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-new-feature-default-20261210/quality/evidence/decision-log-refs/2026-12-10-route-choice.md
- **级别选择与用户答复**：2026-12-10 首次问答，用户在四档中手动选择「普通」；原答复保存在上述原件。按普通路线执行，不重跑复杂 15 步。
- **当前状态**：逐包收敛已开始；用户纠正方向：先做「每个模块一份固定文档 + 索引 + 新功能材料准备」的模块底座，旧三包设计作废；代码文件夹位置待外部调研后由用户定。

### 本次执行约束

- 主会话不做大量阅读和调研，重活交独立子代理；主会话只收摘要与原件指针。
- 审查只执行一次；方向审完成后不再重复送审。
- 每张卡边做边验证，不把问题全部留到最后验收。
- 拆包全部完成后停下，等用户通知再进行逐包收敛。

## 2. 需求与确认

### 原始需求（范围 A，用户确认）

原始 PRD 共 20 条父需求（2–21）；T004 卡另有 24 条具体要求（原文与逐条意图见 `quality/evidence/breakdown/2026-12-10-t004/00b-t004-card-requirements.md`，本节不重复抄录）；本轮用户新增 R-14。用户确认范围 A：T004 承接 R-12、R-13、R-15、R-16、R-20、R-21、R-14；需求 14（旧改）归 T005，需求 17（测试/回归/复用）归 T011；过程约束 2–11、18、19 继承。旧「只承接第 13 条」的说法作废。

| 编号 | 原义 | 意图 | 来源 | 落到哪个包 |
| --- | --- | --- | --- | --- |
| R-12 | 业务在内、技术在外、依赖朝里；模块按领域/接口/用例组织；纯查询不硬凑。 | `src/<模块>/{domain,ports,usecases}`；适配器在外；依赖朝里。 | 用户原话 L19-28；需求 12 | P1、P2、P3 |
| R-13 | 新功能默认走整洁架构，有模板/检查/审查问句等真实强制点。 | 新功能查/建模块、四样从模块文档取、缺件挡住；不做全局检查。 | 用户原话 L190；需求 13 | P3 |
| R-15 | 先做真实样板，再提炼方法；不全仓重构。 | output-reuse 整条链先跑通，旧行为保持。 | 用户原话 L71-77、L124；需求 15 | P1 |
| R-16 | 每项目 AGENTS.md 沉淀规范；每模块领域知识进 GLOSSARY 并关联规则/接口/用例。 | 每模块一份 `specs/modules/<模块>.md`+总索引；四样指代码；能查能更新。 | 用户原话 L28、L126、L127；需求 16 | P2 |
| R-20 | 六场景：新功能调研、前期测试、依赖查询、组件使用/更新、行为验证。 | 业务词→模块→规则/合同/代码/测试；六场景各有证据。 | 用户原话 L125、L190；需求 20 | P2、P3 |
| R-21 | 每模块唯一合同：身份、形状、语义、异常、状态。 | 合同放模块入口一处；调用方/测试引用同一锚。 | 用户原话 L127；需求 21 | P1、P2 |
| R-14 | make-decision 在 task-breakdown 前做需求发现与发散，交需求交接包。 | 找全来源/列全歧义/内外调研/问清用户；交接包+独立分母+停点。 | 用户本轮原话；新增需求 | P5 |

#### 意图四件（R-13 骨架）

- **根本问题**：只在 AGENTS.md 写「要用整洁架构」，开发时没人检查，最后又堆回老样子。
- **什么才算真被解决**：新功能先查/建模块，计划四样指到模块文档；缺件/缺时点/伪查询在展示/派工/首写前被挡住；纯查询豁免；旧任务/归档/夹具不受影响。
- **理解错的样子**：加一个全局材料检查就算默认走整洁架构；或把纯查询硬塞进四样。
- **预期方案**：先做模块三层样板+文档/索引，再把材料准备接进复杂/普通/小改动三条入口；make-decision 拆包前加需求发现与交接包。

#### 问题陈述（十格）

- **需求**：R-13 新功能开工前自动检查业务规则边界。
- **意图翻译**：先读项目架构规则、模块地图和依赖，再检查这个功能有没有写清四样；缺件就停，纯查询不硬凑。
- **谁**：模块作者、计划作者、规格作者、独立审查者、普通与小改动路线的派发者。
- **什么场景**：准备开始一个新功能，已经写完计划或规格，准备确认、派工或写第一行代码之前。
- **现在怎么坏**：`validatePostPhaseContract` 与 `runMaterialChecks` 只做结构校验，没有业务规则缺边界或反向依赖判定；复杂开工能过、普通与小改动没有程序强制点；本轮最小复现里，缺合同引用的输入仍 exit 0 并写开工记录。
- **边界**：只包新功能入口；旧功能改造归 T005；全量文档和术语归 T006；不新建公共命令、平行审查轮、第二套合同或进度账。
- **成功判据**：适用新功能缺任一样或出现反向依赖时非零并点名；纯读取明确豁免且仍读回真实行；复杂开工游标不动；普通和小改动在展示、派工、首写前被挡住；坏输入越过已接入开工点即判失败。
- **影响**：不修则新功能继续绕过架构，后面变成旧代码再迁移；修复后作者多写四样，审查者多问一次，开工前多跑一次检查。
- **证据**：原始原话 L190；决策日志 L165-168、L275、L293；T004 卡；本轮最小复现 `quality/evidence/research/2026-12-10-first-red-replay.json`；代码调查 `quality/evidence/research/2026-12-10-code-entry-survey.md`。
- **不修的后果**：架构规则只停在文档，新功能继续长出反向依赖和没有合同的模块，下一轮迁移成本更高。

#### 存在性判定

- **存在性**：真实。
- **判定人**：主会话（本轮实际运行最小复现；代码调查由独立子代理复核）。
- **依据**：`node .../first-red-replay.mjs` 在隔离夹具里实跑，齐全与缺合同两个输入都 exit 0，且都写开工记录；`runtime/stage/stage-content-contracts.mjs` 与 `tools/cli/run-checks.mjs` 的现状代码没有对应判定；复杂开工只在 `evaluateBuildCodeReadiness` 前有一个结构门。
- **频率**：普通与小改动两个入口当前没有程序强制点；复杂入口每次新功能都会经过该门，但门里没有本项判定。
- **时点**：第 9 步逐包收敛写定。

#### 根因与影响面

- **根因状态**：已定主因。
- **主因**：现有材料合同和开工核对只校验结构与就绪，没有「这项新功能是否接上项目架构」的适用性判定；文档、模板和审查问句也没有一个在真实开工前被消费的强制点。
- **排除解释**：不是「项目没有架构规则」——T002 已交付五条规则和模块合同；也不是「检查器存在但没调用」——现状根本没有这项检查器。两个排除都有源码和本轮实跑读数。
- **证伪条件**：若在 `validatePostPhaseContract` 或 `runMaterialChecks` 里已经存在按功能判定业务规则边界的逻辑，或在普通/小改动宿主里已有真实拦截，则主因不成立。
- **影响面四格**：
  - **调用方**：`runMaterialChecks`（计划侧）、`evaluateBuildCodeReadiness` 与游标写入（复杂开工）、build-plan 与普通/小改动宿主、spec-maker 首卡与首写、wh-review 两个合同、AGENTS/GLOSSARY 读者。
  - **数据兼容**：不新建持久数据；已有历史材料和旧通过回执必须仍可读；新判定只对当前进程和当前材料生效。
  - **回滚半径**：撤掉新增判定与两处消费，恢复原材料检查和开工行为；保留原失败回执；不迁移数据。
  - **影响量级**：新功能开工每次多一次当前材料判定；具体频次未统计，owner 为后续维护者，最晚在首个试点验收时补读数。

#### 修复选项

- **选项 A（选定）**：在现有材料检查里加一处适用性判定，复杂开工在写游标前消费；普通和小改动在各自展示、派工、首写前消费同一结果。复用现有入口，不新建控制面。
- **选项 B（被否）**：只升级规范索引、模板和审查问句。改动最小，但没有程序强制点，缺边界仍可能进入实现，满足不了「自动」；只有在没有可接宿主、只能人工判断时才适用。
- **选项 C（被否）**：只在提交或 CI 扫 imports 或靠全仓门。能看见真实代码，但发现太晚，读不到业务语义，扫描空目录或只对新目录仍会假绿。
- **选项 D（被否）**：把架构合格写入人答或授权。能阻止部分错误登记，但把人答原件变成自动质量许可，轻档仍可手写，不能用。
- **选定代价**：增加同一判定的一处实现和三个入口的消费点；普通与小改动要补真实宿主观察证据，不能把文档义务当程序强制。

#### 已确认的用户答复

| 编号 | 答复 | 原件 |
| --- | --- | --- |
| U-101 | 普通 | `quality/evidence/decision-log-refs/2026-12-10-route-choice.md` |
| U-102 | 先读架构，再查四样 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-intent-confirmation.md` |
| U-103 | 四样就是规则、入口、步骤、对外承诺 | 同上 |
| U-104 | 纯查询按确认的界线豁免 | 同上 |
| U-105 | 三个入口都接通、都验 | 同上 |
| U-106 | 首个真实样板用回执链 | 同上 |
| U-107 | 要做模块底座；模块按业务分文件夹，每个模块三层：领域/接口/用例；原始需求不能被遗失 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-module-base-correction.md` |
| U-108 | 先做外部调研，再定模块文件夹与文档形态；文档放 `specs/modules/` | 同上 |
| U-109 | 新增需求：make-decision 在 task-breakdown 之前加需求调研与发散步骤；当前任务的错误和原话作为原始需求；新增一个包来做；现在不要直接改 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-add-requirements-discovery-package.md` |

### 原话与答复索引

| 编号 | 来源分级 | 答复原文 | 语气 | 原件位置 | 时点 | 所属包 |
| --- | --- | --- | --- | --- | --- | --- |
| U-001 | 明确选项采纳 | 我希望先把整洁性架构相关内容做好，保证开始新功能开发的时候可以自动进行整洁性架构 | 要求 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/2026-12-08-user-all-words.md` L190 | 2026-12-08 | T004 |
| U-101 | 明确选项采纳 | 普通 | 要求 | `quality/evidence/decision-log-refs/2026-12-10-route-choice.md` | 2026-12-10 | T004 |
| U-102 | 明确选项采纳 | 先读架构，再查四样 | 要求 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-intent-confirmation.md` | 2026-12-10 | T004 |
| U-103 | 明确选项采纳 | 对，就这四样 | 要求 | 同上 | 2026-12-10 | T004 |
| U-104 | 明确选项采纳 | 行 | 允许 | 同上 | 2026-12-10 | T004 |
| U-105 | 明确选项采纳 | 认，三个都验 | 要求 | 同上 | 2026-12-10 | T004 |
| U-106 | 明确选项采纳 | 用回执链 | 要求 | 同上 | 2026-12-10 | T004 |
| U-107 | 明确选项采纳 | 要做；按业务模块分文件夹，每个模块领域/接口/用例三层；原始需求不能遗失 | 要求 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-module-base-correction.md` | 2026-12-10 | T004 |
| U-108 | 明确选项采纳 | 先做外部调研；文档放 specs/modules/ | 要求 | 同上 | 2026-12-10 | T004 |
| U-109 | 明确选项采纳 | 新增需求：task-breakdown 前加需求调研与发散步骤；当前任务错误和原话作为原始需求；新增一个包来做；现在不要直接改 | 要求 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-add-requirements-discovery-package.md` | 2026-12-10 | T004 |

### 后来改了什么

- 变更 1：T004 按普通路线执行；受影响 T004 全部步骤；原件 `quality/evidence/decision-log-refs/2026-12-10-route-choice.md`。
- 变更 2：检查方式定为「先读架构，再查四样」；四样为规则、入口、步骤、对外承诺；纯查询按确认界线豁免；三个入口都接通；样板用回执链。原件 `quality/evidence/decision-log-refs/talk/2026-12-10-t004-intent-confirmation.md`。
- 变更 3（方向纠正）：旧三包把四样做成全局检查，丢了原始需求 12/15/20/21 的模块三层结构；用户要求先做「按业务模块分文件夹 + 每模块领域/接口/用例三层 + specs/modules 文档 + 索引 + 新功能材料准备」，旧三包设计作废，先外部调研再定最终形态。原件 `quality/evidence/decision-log-refs/talk/2026-12-10-t004-module-base-correction.md`。
- 变更 4（新增需求 R-14 与包 4）：make-decision 在 task-breakdown 之前必须有需求调研与发散步骤；先把当前任务的全部原始需求、歧义、内外部调研和用户确认做全，再过覆盖闸；task-breakdown 第 0/1 条必须检查当前需求条目是否覆盖全部原始意图和影响范围。现在仍在 make-decision，不直接改流程文件；由包 4 承接实施。原件 `quality/evidence/decision-log-refs/talk/2026-12-10-t004-add-requirements-discovery-package.md`。

### 调研结论与假设

- **结论 1**：用户确认范围 A：T004 承接 R-12、R-13、R-15、R-16、R-20、R-21、R-14；T004 卡 24 条具体要求全部进分母；需求 14/17 后续。此前「只承接第 13 条」的说法作废。报告：`quality/evidence/research/2026-12-10-t004-requirements-audit.md`。
- **结论 2**：前置任务 T001/T002/T003 已合入主仓，但都有缺口：T001 样板交接第二条命令 cwd 已删；T002 `AC-CONTRACT-002` 在 main 仍 incomplete；T003 的 E 路径原件已回收，`AGENTS.md:53` 与 `GLOSSARY.md:144` 两条指针打不开。报告：`quality/evidence/research/2026-12-10-predecessor-delivery-check.md`。
- **结论 3**：现状材料检查和开工核对只做结构校验，没有业务规则缺边界或反向依赖判定；复杂入口只有一个结构门，普通与小改动没有程序强制点；wh-review 两个合同没有架构核对项；T003 没有实际新功能样板，T001 的 `output-reuse` 是旧改/复用样板。报告：`quality/evidence/research/2026-12-10-code-entry-survey.md`。
- **结论 4**：Cockburn 原文强调「没有检测机制」导致架构腐化，补救是自动化功能回归测试；ArchUnit 的可执行规则、冻结新增量、空匹配失败可借鉴，但 JS 侧没有现成统一工具；T004 保留针对性反向 import oracle，不引入全仓新工具。报告：`quality/evidence/research/2026-12-10-external-clean-architecture-research.md`。
- **假设**：T001 的「执行验证并保存回执」链可作为首个真实样板，且能承载三层/合同/旧行为；推翻条件：P1 前置验证发现该链主要是技术编排、无稳定业务判断，则停在 P1 并回用户重选样板，不造空壳。

## 3. 包目录（v6，5 包）

| 包 | 名字 | 一句话结果 | 覆盖需求 | 依赖 | 下游谁读 |
| --- | --- | --- | --- | --- | --- |
| P1 | 关键模块三层样板 | `src/capture-settlement/{domain,ports,usecases}` 三层真实对象，适配器在外，旧行为/旧 import 保持，收益对照有读数。 | R-12、R-15、R-21、CARD-18、CARD-23 | none | 开发者、P2/P3/P4 |
| P2 | 模块文档、索引与六场景 | `specs/modules/capture-settlement.md` + 总索引；四样指代码；六场景有证据；漂移会红。 | R-16、R-20、R-21、CARD-09、CARD-15、CARD-21 | P1 | 新功能作者、审查者、T003/T006 |
| P3 | 复杂新功能材料准备 | 复杂新功能四样+执行时点+三源适用性+三入口+8 处调用点；缺件/伪查询/反向依赖挡住。 | R-13、CARD-01/02/04/05/06/07/08/22/23 | P1、P2 | 复杂新功能作者、审查者 |
| P4 | 普通/小改动宿主接线 | 展示/确认/派工/首写前过同一道材料门；真实宿主信号齐；接不上判 P4 不通过。 | CARD-03/05/17/22 | P1、P2、P3 | 普通/小改动作者、派发者 |
| P5 | 需求发现与交接包 | task-breakdown 前找全来源/列全歧义/做内外调研/问清用户；交接包+独立分母+失效+预算。 | R-14、CARD-19/20 | none | 后续所有 make-decision 任务 |

## 4. 每包设计（v6）

> 旧三包与旧包 4 的卡片作废，保留在历史；以下为 v6 五包的人话卡，详细设计在对应 Phase 文件。

### P1：关键模块三层样板

1. 解决什么根本问题：业务代码没有按业务模块分文件夹，判断/用例/装配混在 3000 行命令行文件里。
2. 为什么这么解决：先拿「执行验证并保存回执」整条链做真实样板；被否替代是只建空目录、只搬 domain、或只写文档。
3. 包含哪些需求：R-12、R-15、R-21、CARD-18、CARD-23；Phase `P1-capture-settlement.md`。
4. 为什么能放一个包：同一模块、同一批旧行为对照、同一套合同/测试。

### P2：模块文档、索引与六场景

1. 解决什么根本问题：模块知识散在聊天/一次性示范卡，没固定位置、索引、查询和更新。
2. 为什么这么解决：每模块一份文档+总索引，四样指代码；被否替代是一个大文件或生成式（本仓无生成器）。
3. 包含哪些需求：R-16、R-20、R-21、CARD-09/15/21；Phase `P2-module-docs.md`。
4. 为什么能放一个包：同一份文档/索引、同一批查询路径、同一消费者。

### P3：复杂新功能材料准备

1. 解决什么根本问题：复杂新功能缺四样/缺执行时点/伪查询仍能开工。
2. 为什么这么解决：新功能专用判定+模板承载位+三入口消费；被否替代是全局材料检查或只改文档。
3. 包含哪些需求：R-13、CARD-01/02/04/05/06/07/08/22/23；Phase `P3-new-feature-prep.md`。
4. 为什么能放一个包：同一个新功能判定、同一批材料/开工入口、同一套负例。

### P4：普通/小改动宿主接线

1. 解决什么根本问题：普通/小改动在展示/确认/派工/首写前没有门，缺件材料仍能前进。
2. 为什么这么解决：复用现有 `run-checks --material-root`；被否替代是只写流程文字或只做复杂入口。
3. 包含哪些需求：CARD-03/05/17/22；Phase `P4-normal-small-host.md`。
4. 为什么能放一个包：同一道门、两条路线分开验收、同一批真实宿主信号。

### P5：需求发现与交接包

1. 解决什么根本问题：make-decision 拆包前没有需求发现，只拿几句话/一张卡就拆，漏原始需求。
2. 为什么这么解决：来源清单→调研→消歧→用户确认→交接包→独立分母比对；被否替代是只靠 PRD/任务卡或只加文档义务。
3. 包含哪些需求：R-14、CARD-19/20；Phase `P5-requirements-discovery.md`。
4. 为什么能放一个包：同一个流程步骤、同一份交接包/分母、同一套停点。

## 5. 跨包共享

- **依赖**：P1→P2→P3→P4；P5 独立，可并行。
- **写集**：P1 `src/capture-settlement/**`、`runtime/interface/output-reuse.mjs`、`run-command.mjs`、`tools/cli/stage-runtime.mjs` capture 段；P2 `specs/modules/**`、AGENTS/GLOSSARY；P3 spec 模板/build-plan/材料检查/readiness/审查合同/8 处调用点；P4 普通/小改动流程、spec-maker、run-phase；P5 make-decision/`steps.json`/task-breakdown 第 0/1 条。后写者开工前重读前写者当前字节。
- **回退**：P4→P3→P2→P1；P5 独立。每包回退后该包验收退回未覆盖，不宣布通过；旧回执/旧任务不重写。

## 6. 证据索引

| 用途 | ref | sha256 |
| --- | --- | --- |
| 路线答复 | `quality/evidence/decision-log-refs/2026-12-10-route-choice.md` | dbe0fe01cfcebca4182ec12dcfae6e6d7a28cacc1f13bd061290055a98fadb2b |
| 意图确认答复 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-intent-confirmation.md` | 18ee0388e6405638e63daca565d1008dff4de33d4b5c7c9d2a3131fdabcc1628 |
| 原始需求审计 | `quality/evidence/research/2026-12-10-t004-requirements-audit.md` | 99fff47826fdb046d1d571d97368c39c9b572214e7bb5c1a6144047f6d6f8eb4 |
| 前置交付核验 | `quality/evidence/research/2026-12-10-predecessor-delivery-check.md` | a1b9c6950362a9afafeae24b22ec3ddc42e9a3edec09988d5d18e3a6d1c5580d |
| 现状代码调查 | `quality/evidence/research/2026-12-10-code-entry-survey.md` | 16d0379f06049d8b01baefe028035ad6c588a910304cb46898d595ebf0e2b110 |
| 外部方法调研 | `quality/evidence/research/2026-12-10-external-clean-architecture-research.md` | 4e6c2597b531c18785241127689520613e69a996684c8dc7a13585a57e08db5a |
| 最小复现 | `quality/evidence/research/2026-12-10-first-red-replay.json` | b7c293e7de7713bf09cab828b8532ea4870a62598d5aca8c30f571679abaff13 |
| 拆包件（第一版，被审） | `quality/evidence/breakdown/2026-12-10-t004-breakdown.md` | 1dda0dc3b43802b84264015c716d3436ec945d2f62cd9dfe3ce4046e89067e2f |
| 拆包件（修订版） | `quality/evidence/breakdown/2026-12-10-t004-breakdown-v2.md` | 56432089cb6b72888f0bfef95385550345126f2aaaba65e22cec69c953a627d0 |
| 方向审原件 | `quality/reviews/2026-12-10-t004-direction-review.md` | 72ff4cf976a7ed9d37749e075a59d90b29e4a6451738f5d4dce0ecf63b50d5b3 |
| 方向审 finding 处置 | `quality/reviews/2026-12-10-t004-direction-review-disposition.md` | e46059bc03ebb9c25215fc58c7d9cc2ba0f434c73d840da0b565c275fff678ac |
| 模块底座方向纠正 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-module-base-correction.md` | b32e278a9ccfa27283e431b5114c5adbb946da05d3c19fe34f1be6bfbaad601d |
| 新增 R-14 与包 4 | `quality/evidence/decision-log-refs/talk/2026-12-10-t004-add-requirements-discovery-package.md` | a50a4b61a30550ea096671b22abaee9d7c343123a221a50be349df65b6021e0a |
| 需求发现与覆盖闸 | `quality/evidence/requirements/2026-12-10-requirements-discovery.md` | 7970df8687b1027849539645426cf8d375f0947e7a1f89a643e1bf68594449da |
