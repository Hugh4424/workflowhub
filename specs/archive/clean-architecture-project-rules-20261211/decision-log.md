# 决策日志

## 级别与路线

- 用户选择：普通
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/decision-log-refs/talk/2026-12-11-001-01-task-tier.json 的 answers[0].selected
- 范围扩大后仍选普通（2026-12-11）
- 原 ref：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/decision-log-refs/talk/2026-12-11-003-03-archive-and-tier.json 的 questions[1].selected
- 理由：范围扩大到「全部 7 个缺口修复 + decision-chain 重构」后按根 SKILL「中途重判」再问一次；用户明确保持普通，不自动升档。

## 1. 入口

### 这是什么任务

- **本阶段目标**：拿归档 PRD、T006 任务卡、原始用户原话和 T002–T005 实际交付，把 T006 的原始需求逐条整理、翻译、核对并调研；由用户确认真实范围与意图后，交出一份可直接拆包的任务材料，并停下等逐包收敛通知。
- **任务类型**：普通任务。
- **任务性质**：项目规则与领域知识入口的接通、过期处置、前置交付修复，以及 decision-chain 判断边的整洁架构重构。
- **一句话目标**：接手者能从项目入口用业务词找到实际规则、合同、真实用法和测试；代码或合同变了能发现说明过期并知道谁修；同时把 T002–T005 已交付的东西真实验收并修到可用，不留到最后。
- **基线**：`cdf79e1aa23e3e3cfa7889e0d8cdd67b976caffd`（本任务工作树创建时的 main HEAD）。
- **当前状态**：来源清单与现状核查完成；范围答复已取得；需求全集、交接包与独立分母未完成；拆包未开始。

### 本次执行约束

- 主会话不做大量阅读和调研，重活交独立子代理；主会话只收摘要与原件指针。
- 同一对象不重复送审：拆包方向审一次、全局方案细节审一次；回件后只处置发现，不把修复稿再送同一审查。
- 每张卡边做边验证，不把问题全部留到最后验收。
- 拆包全部完成后停下，等用户通知再进行逐包收敛。
- 本次任务涉及的功能模块要检查是否符合整洁架构；不符合时按用户答复重构。
- 要对照归档 PRD 与 T006 卡写清本次接通或退役什么，并用真实入口验证，不用文档自证。
- 归档文件、历史证据原件不改写；过期说明另留更正件，活指针、测试和命令改到可用。

### 问题陈述（八要素）

- **谁**：接手模块开发的人、规划与验收读者、项目规范的维护者。
- **什么场景与触发**：新任务开工找专业规则和业务词时；改代码、改接口或改合同后核对说明是否还成立时；下一位接手者只拿业务问题或代码位置要找到同一依据时。
- **现在怎么坏**：项目入口能查工程规则，词表能区分概念，但一条业务问题还缺能沿实际调用和测试回走的关联；说明是否过期只能靠人偶然发现；前置任务还留下了失效测试、死路径例子和未闭环验收。归档 T006 卡 L10、L101 已记录关联缺口；本轮核查又实测到 T005 契约测试 1 条变红、接口合同例子指向已删目录、词表条目无可解析锚点、move-map 缺真实消费者边。
- **证据**：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T006-项目规则与领域知识.md:10` 与 `:101`；`quality/evidence/research/2026-12-11-current-state-and-prior-deliveries.md` 的 A/B/C 三节与原始输出 `quality/evidence/research/raw/`。能证明上述断点当前存在，不能证明每个候选条目都已坏，需本轮逐条核。
- **影响**：每改一处要重新通读或靠检索；评审无法判断说明是否过期；下一位接手者可能照旧说明调用错角色；前置任务的失效测试会让后续回归继续红。
- **不修的后果**：文档与代码继续脱节，局部通过掩盖整链问题，最终又回到归档复盘里“开发了却没效果”的状态。
- **成功判据**：T006 卡「怎么验收」四组条件与归档 PRD 需求 16 逐条有真实入口回放、正反输入和原件；7 个已核实缺口有修复或更正件并复验；decision-chain 判断边完成整洁架构迁移并有回归。
- **边界**：不重定整洁架构五条规则与迁移名单（T002、T003 原结论）；不新增新功能默认检查或旧改选择（T004、T005 的既有机制不改语义）；不做完整整链验收与自动选测（T009、T011）；不新增公共接口、持久状态或第二套知识权威；不删旧入口和兼容文件。

### 存在性判定

- **存在性**：真实（本轮已实测到至少 5 个当前断点，见现状核查原件；其余候选待逐条复算）。
- **判定人**：独立方案审者（第 6 步指派，不由本日志作者自判）。
- **依据**：现状核查原件 A/B/C 节与 `raw/` 原输出；T006 卡 L10、L101。
- **频率**：每次新任务开工与每次代码/合同变更后都会触发。
- **时点**：普通路线逐模块收敛后写定。

## 2. 需求与确认

### 最初的七项范围记录（历史）

> 需求全集、逐条意图与覆盖对账由交接包、独立分母与覆盖比对产出后回填本节；此处先放索引，避免把未核结论写成已确认。

| 编号 | 原义 | 来源 | 状态 |
| --- | --- | --- | --- |
| 需求 1 | 每个项目的 `AGENTS.md` 沉淀整洁架构规范；每模块领域知识进 `GLOSSARY.md` 并能关联到规则、接口、用例；代码或合同改了能发现过期。 | 归档 PRD 需求 16；`tasks/T006-项目规则与领域知识.md` | 已确认在范围内 |
| 需求 2 | T006 卡四组验收：项目入口支持真实开工选择；业务问法与代码两头到同一依据；代码或合同改后能发现并处置过期；本包收尾保住当前链路。 | `tasks/T006-项目规则与领域知识.md`「怎么验收」 | 已确认在范围内 |
| 需求 3 | 3 个卡住 T006 的断点：接口合同死路径例子、词表条目无可解析锚点、move-map 缺真实消费者边。 | 本轮现状核查；用户 2026-12-11 范围答复 | 已确认要修 |
| 需求 4 | 4 个历史欠账：T005 契约测试失效路径、T001 交接命令失效、T002 验收未闭环、T003/T005 归档状态过期。 | 本轮现状核查；用户 2026-12-11 范围答复 | 已确认要修；归档不改原件，另留更正件 |
| 需求 5 | decision-chain 的判断边仍内联在命令行入口，按整洁架构重构进内层并保留行为。 | 本轮整洁架构核查；用户 2026-12-11 范围答复 | 已确认要做 |
| 需求 6 | 写清本次接通或退役什么；接通用真实入口验，退役只更正失效指针、不删旧件；无第二真实项目时用隔离目录做替代。 | 用户 2026-12-11 会话原话与答复 | 已确认；退役方式与替代方式已定 |
| 需求 7 | 原始需求不能遗漏：归档 PRD、T006 卡、原始用户原话逐条核对；每张卡边做边验证；拆包方向审与全局方案细节审各一次，不重复送审。 | 用户 2026-12-11 会话原话与答复 | 已确认 |

### 需求来源与确认状态

- 原始用户原话原件：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/2026-12-08-user-all-words.md`（来源清单已按 20 条索引）。
- 归档 PRD 与 T006 卡：只读，不回写。
- 来源清单：`quality/evidence/requirements/2026-12-11-source-inventory.md`。
- 现状与前置交付核查：`quality/evidence/research/2026-12-11-current-state-and-prior-deliveries.md`。
- 本轮范围答复：`.../talk/2026-12-11-002-02-scope-and-gaps.json`；归档与档位答复：`.../talk/2026-12-11-003-03-archive-and-tier.json`。

## 当前状态（2026-12-11 24:00）

- 第七次问答确认可用十二条需求和五包顺序作为拆包输入（`talk/07`）。
- task-breakdown 第 0–9 条完成：12 条需求、56 个子项、5 个包；逐需求表检查 `PASS`（56 节、11 列、0 空列、0 反证问题、56 个 INT）。
- 方向审只执行一次：10 条 findings（4 high）全部按“已修”处置，无第二次审查；处置记录在 `quality/evidence/breakdown/2026-12-11-direction-findings-disposition.md`。
- 五包：P1 领域知识与词表、P2 反查与漂移、P3 make-decision 共用出口、P4 skill-prune 与 A/B、P5 修路与收尾（P5a 修路/更正/覆盖、P5b decision-chain 迁移）。
- 依赖：P1→P2、P1→P4、P1→P5；P3→P4；P5 最后。共享写面已逐文件列在展示第 9 条。
- 下一步：按用户要求停下，等通知再逐包收敛；不进入 spec/Phase，不实施。

## 本轮设计依据

用户要求完成设计、整体审查、一致性核对、反思和交接，随后停下。
用户选择在聊天中逐张看卡，只有会改变使用结果的歧义才通过提问工具沟通。
该指令适用于设计阶段，不能据此登记用户看过某一版稿件或启动实施。
本轮直接指令原件：quality/evidence/decision-log-refs/2026-12-11-001-convergence-instruction.md。
前述七行保留原始整理时点；本轮依据是下面十二项及其五十六个子项。
真实答复是 talk/006、007。四种阶段共用同一处要求、原工作流保留、归档只读均继续适用。
方向、范围、验收已有答复与处置后的逐项表，开包时无须重新选择；
各包内尚待查证的事实由作者沿真实入口复算。

## 原始需求

| 来源编号 | 需求 | 已翻译原件（任务根） |
| --- | --- | --- |
| R-001 | 四层归属与写法规范 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L12 |
| R-002 | 业务词入口与无现行卡裁决 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L29 |
| R-003 | GLOSSARY 模板 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L45 |
| R-004 | GLOSSARY 更新与定期清理流程 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L61 |
| R-005 | 现有模块卡的入口锚与行号 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L78 |
| R-006 | 代码符号与路径的反查指针 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L94 |
| R-007 | 漂移检查的三条断言 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L110 |
| R-008 | 正例、反例、漂移与独立读者验证 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L127 |
| R-009 | make-decision 开头标准化（根共用出口） | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L147 |
| R-010 | skill-prune 技能（三层内容） | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L165 |
| R-011 | 两个大技能瘦身与 start-task／build-task A/B | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L184 |
| R-012 | 修路与原始需求覆盖 | quality/evidence/breakdown/2026-12-11-breakdown-display.md#L202 |

### P3 方案调研先于意图翻译与拆包 · 第 6 段证据索引

- 覆盖需求9、子项 R-09-01 至 R-09-05，对应既有 FR-RULES-009、AC-RULES-009、PFACT-009，未另增验收号。独立卡 `phases/P3-research-order.md`、包内 T001。
- 方向依据限于 talk/06 的本题确认。talk/07 只确认需求和拆包输入，逐项意图与实际推进入口沿各自原答；设计不作实施许可。
- 四档旧公开读点、错挂合法邻步的假绿与逐档命令见 `quality/evidence/build-code/P3/raw/independent-baseline.md`。双路审查一次，四条同源与十六条外源发现及裁决见 `quality/evidence/build-code/P3/review/disposition.md`。原件 `quality/evidence/build-code/P3/review/same.md` 和 `quality/reviews/2026-12-11-010-make-decision-detail-p3.json`。
- P4 读取 P1/P3 实施完同版及 `quality/evidence/build-code/P3/p4-input.md`；P5 接 P4 后最后复验现存 A2/A3。新流程效果未验。

### P1 领域知识与词表 · 第六段证据索引

本包由 phase-knowledge 按普通路线收敛。[P1 项目知识的写处与维护](phases/P1-knowledge.md) 的 T001 至 T004 分别承接 FR-RULES-001 至 FR-RULES-004，以及已有同号 AC。读约束从根规格四条同号条款和 Appendix A 进入。P1 更新后的“质量事实与原件”词锚由 P2 双向回放使用，P5 验其破坏/恢复并交一次有源清理。P4 以 P1 实施后的两个领域维护入口和 P3 的步骤字节作对照。

设计原件在任务根 `quality/evidence/build-code/P1/layout.md`。同源独立意见及四路外源意见均已逐条处置；一条原则摘录送达范围未知已交审查工具维护者。独立测试实际证明现行双绿检查放过同域重复和词表坏锚；独立首卡读者与新上下文陌生读者均从真实仓根定位到旧模块文档行。真实实施、联合验收、清理及关闭读回的状态为 incomplete。只在取得 P2/P5 运行原件后更新相应结论。

### P2 设计证据

- 第二包（普通规格收敛）：[P2 反查与漂移](phases/P2-navigation.md) 承接 R-005～008 的17个子项，需求/验收号 FR-RULES-005～008、AC-RULES-005～008。P2/T001 入口与漂移（DOC-001/003），T002 反查登记（DOC-002），T003 命令事实与独立回放（DOC-001及冻结N1）。第一包供入口和两个词锚，第二包的正向独立回放同次交还其导航验收；末包消费实边、当次回执及旧测红例。规格修后件 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2/spec-final.md`，同源 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2/review/same-source.md`，异源 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/reviews/2026-12-11-015-make-decision-detail-p2.json`，逐项处置 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2/review/disposition.md`，附录正反 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2/appendix/findings.md`。当前为设计、基线研究及首步回读，正式验收待授权实施。

### P5 设计证据

- 需求 12 对应 `phases/P5-repairs.md`，FR-RULES-012 与 AC-RULES-012 同号登记。R-12.01–.06 修路/更正/覆盖，.07–.09 接既有内层并保外观，包内四项分别验收回退。词表实际清理同一 P5 原件供 AC-RULES-001/004 在后续时点引用。
- 设计证据 `quality/evidence/build-code/P5/layout.md`。同源四项、外源四提供者17项已逐项处置，原审分组 `quality/reviews/2026-12-11-020-make-decision-detail.json`，采用及限制见 `quality/evidence/build-code/P5/review/disposition.md`。独立反查与首步回放见包内 `reverse-source.md`、`stranger.md`。Talk 002 已选重构，`legacy-impact.md` 是本次补核，历史题面与该清单无当时 SHA 绑定。实施、收口和历史未知不随设计登记变为通过。

### P4　技能精简与同题验证的设计已交回

需求10/11 当前有一张独立 Phase、两条验收和同源/外源一次审查。研究先后看真实事件，负控调成品检查，采用只绑定已测候选。旧模块卡两处陈旧而既有契约测试3/3绿，证据见 quality/evidence/build-code/P4/review/probe-check.md。原取舍：原文与采用两个比较各九格，条件共享通常十二例。适用新版未胜、失守或不可判，均保原版并区分原因。

正式质量原件：/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/reviews/2026-12-11-026-p4-spec-maker-same.md；quality/reviews/2026-12-11-025-make-decision-detail.json；quality/evidence/build-code/P4/review/disposition.md。首卡及陌生人独立回读见 quality/evidence/build-code/P4/review/first-read.md、quality/evidence/build-code/P4/review/stranger.md。两项实施判定均 incomplete，设计期间正式试验为0。

后续消费：P4 执行者在 P1/P3 实交后冻结条件。P5 读取版本绑定、采用/保旧、失败及覆盖上限，不代做裁决。

## 五包合并后的状态

较早“当前状态”记录了拆包完成时的判断。当时第七次问答只确认十二条需求与五包顺序可以作为拆包输入。后来用户明确要求发方案卡供读、完成设计后停止；本次展示没有逐包签收或最终实施授权。

五个阶段文件和纯索引均已发布。当前材料检查识别五个阶段、十四项实施任务，结构错误为零。实施的十二项验收留待实际运行。各包报告、现状回放和单元复盘由上列证据原件回读。

## 原话与答复索引

以下各行摘自本任务七次问答，每项仅适用于原件所列题面。第七项确认用十二条需求和五包顺序作拆包输入。整套方案签认没有发生。

| 来源编号 | 用户答复 | 原题面与位置 |
| --- | --- | --- |
| U-001 | 普通 | quality/evidence/decision-log-refs/talk/2026-12-11-001-01-task-tier.json |
| U-002 | 所有发现的缺口都在本任务修 / 顺手把 decision-chain 重构掉 / 只更正失效指针，不删旧件（推荐） / 接受隔离目录做替代（推荐） / 方向审查和全局方案细节审查只能执行一次。 | quality/evidence/decision-log-refs/talk/2026-12-11-002-02-scope-and-gaps.json |
| U-003 | 不改原件，另留更正件（推荐） / 保持普通 | quality/evidence/decision-log-refs/talk/2026-12-11-003-03-archive-and-tier.json |
| U-004 | 这些旧账需要你都检查一遍，有哪些是需要修的？如果是需要修的话，当前任务全部修复，不要再往后留了 | quality/evidence/decision-log-refs/talk/2026-12-11-004-04-old-debts.json |
| U-005 | 需求一有问题。你如果必须要沿入口→命中域表→词表→原规则走到合同、真实入口与具名用例，那么整个流程会特别得长，出现问题的可能性就特别的多。不太合适。  所有的意图翻译，我觉得都很不合理，因为它们全部都是抽象的概念，没有任何具体的方案，没有任何真实的业务，基于这些意图和需求进行的方案设计，我觉得是非常没有意义的。而且你拿出来给我看的，不要把所有字段都拿出来给我看，我要看的只有意图翻译，根本问题，什么才算解决？理解错了样子，预期方案这几个字段就够了，你没必要全部都拿出来给我看。  我觉得你整个任务的需求整理有问题，只有这10条吗？然后需求翻译也有问题，全部都是抽象的，没有任何方案吗？整个方案调研也有问题，应该如何从业务入口去调研文档和代码，以及如何从代码问题去调研模块知识或相关代码？  当前任务的核心是让人能从业务词找到代码规则、接口和测试；代码变了，也能发现说明是否过期。你的这些需求和意图真的让一个任务在开发过程中解决这些问题吗？ / 按这个方向重做吧，请你自己设计to do list，且开始执行 | quality/evidence/decision-log-refs/talk/2026-12-11-005-05-redesign.json |
| U-006 | 1：可以； / 2：可以 / 继续吧 | quality/evidence/decision-log-refs/talk/2026-12-11-006-06-r9r10-confirm.json |
| U-007 | 可以的，继续吧 | quality/evidence/decision-log-refs/talk/2026-12-11-007-07-breakdown-input-confirm.json |

### 跨包读写与历史来源校正

第一阶段交出本地可验证的知识维护方法，后续的实际清理只在第五阶段发生时追加引用。第三阶段交出可独立核对的同版底板，第四阶段自行建组。文件接写时点见总规格“谁先谁后”，阶段全体依赖另由纯索引标注。

两份旧来源表对归档后复跑的局部落点有出入。当前以质量报告原句、第五阶段第二项的真实样本及长期任务 T010 为准，见 `quality/evidence/make-decision/2026-12-11-004-report-topic-13-source-correction.md`。同表第16项的六种失败由原归档决定分工，本任务只验选定的读者、错指、漏动作和归档样本；第17项的使用、渐进改造及兼容问题沿独立分母原句分别归各原任务。

## 决定索引

| 编号 | 已确定的取舍与权威题面 |
| --- | --- |
| D-001 | 发现的前置缺口在当前任务承接，既有判断按原行为重构。见第二次范围答复。 |
| D-002 | 历史原件只读，另留更正，当前普通路线继续。见第三次答复。 |
| D-003 | 业务词找得到代码，代码变动也能让人发现说明过期。见第五次用户原话。 |
| D-004 | 四档共用调研出口，保留原版，在同一题目验证精简候选。见第六次答复与技能精简原文。 |
| D-005 | 十二项要求和五个包顺序可作拆包输入。见第七次答复。用户另在本轮要求完成设计，逐张展示。 |

### 早期范围如何进入本轮设计

| 当时的范围要求（第59至65行） | 当前承接与验证 |
| --- | --- |
| 1．规则与词表 | 需求1至4定归属，需求5至8从真实业务或代码反查并验证漂移。 |
| 2．原任务卡四组验收 | 需求1至8及12承接十六个原条件，独立分母与第五阶段向原话反查。 |
| 3．合同、词锚、消费者三处断点 | 第一阶段建词锚、第二阶段交付反查、第五阶段跑通合同示例并复核最后用户。 |
| 4．四个前置任务欠账 | 需求12承接，可用的归档样本与更正分别列证；T002 的 AC-CONTRACT-002 需回到当初的完整合同条件判，再留当次复验。 |
| 5．判断逻辑移入内层 | 需求12由第五阶段在相同输入上对照告警顺序、读源与退出。 |
| 6．接通、退役和无第二项目的替代 | 需求2、6、8、12分别验证去向、调用角色、独立读者和历史更正，隔离替代明确使用上限。 |
| 7．逐源、逐卡验证与一次审查 | 全包设计约束。来源与验收的双向对照由需求12承接，真实调查与审查原件由本轮交接引用。 |

后来增补的需求9至11以本轮补充原文、技能精简原文与第六次问答为依据。第七次接受分包顺序，未分别签认十二条的终稿。

当前采用的两处翻译更正：需求11的两种试验分别有九个条件位，复用合格对照后通常跑十二次，能并到九次的条件见总规格验收十一。需求12按第二次真实答复接住全部已发现的前置缺口，包括 T002 原合同欠账；旧译“只修挡路的”不再作裁剪依据。旧报告谈归档后复跑的全局效果由 T010 承接，本任务验证具体归档旧例。
