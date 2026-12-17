---
name: make-decision
description: 用真实问答、调研和独立判断定方向。按用户选择交付普通方案、小改动或规划。
version: 3.3.0
---

# Make Decision

## 内核接线

- 入口版本：v1.4.0（`skills/unit-kernel/SKILL.md`）
- 消费条款：普通与小改动第 4–5 步、规划第 7 步的决策流水线、审查周期与实例预算见内核 R1，唯一写主见 R2，能定不问见 R3，十一格卡归属见 R6，单元总结卡见 R9。
- 阶段输出：已确认决策、规格、独立 Phase 或规划 PRD 与具名任务、审查原件与交接。
- 冲突回报：以内核为准，缺条或条号不符报内核 owner。
- 升版顺序：先升内核版本，再同批改两处接线并核同版与条号。

## 入口路由

主会话负责用户选择、授权、派发、依赖和交接。
接续先核认证任务、工作区与当前 `decision-log.md#级别与路线`，复用仍适用的原答和授权。
首次问前按 `skills/talk-with-zhipeng/SKILL.md` 的问答工具 IO 契约和每答重排核宿主能力。
工具不可用就发同内容文本卡，记「本轮降级为文本提问」和原因，保留真实原件。

1. 先看原需 `raw_requirement`、项目实际页面与组件 `project_inventory`、计划或已改前端 `planned_or_changed_frontend_fact`。
   任一命中 UI，第一批首题问设计源（内部稿、外部稿、沿用现页、无稿）、谁提供、何时可用，按[设计源答复](references/context.md#ui-source)绑定问题和答复。
   三源都缺记未知与负责人，有据判非 UI 则记理由，不问设计源。
2. 就地列全三档，只问一次「这次是普通、小改动，还是规划？」
   不运行入口评估、不摆判级事实、不推荐档位。
   未答、拒答或取消保持未选，记录待答与负责人，停在选路。
3. 用户原答只写入当前日志「级别与路线」，该节用 `### 级别与路线` 标题写在 `## 1. 入口` 内；两行相邻，原 ref 指向可回读的本题原件。

```text
- 用户选择：<档位>
- 原 ref：<可回读 ref>
```

写回后只打开所选路线的当前步。
接手续步、组装审查、确认后实施、逐项验收、反思与物理交付前，各消费者都读该节最新选择与它自己的原件。
已记选择缺项、引用不通、答非所问或有 `conflict` / `invalidatedByRisk` 时，点名缺口与负责人，保持待决，不进入任何路线分支，不默认复杂。
这不能代替用户选择，未取真答不得启动依赖它的工作。

| 档位 | 本阶段交到哪里 |
| --- | --- |
| 普通 | [普通流程](flows/normal/SKILL.md)交规格、独立 Phase 和纯指针索引，一次方向与方案确认，实施交 build-code |
| 小改动 | [小改动流程](flows/small/SKILL.md)逐卡确认，随卡实施、验证、审查并按授权物理交付 |
| 规划 | [规划流程](flows/planning/SKILL.md)交 PRD、具名任务与附录 B，骨架和细节各确认一次 |

## 当前步怎么执行？

根表 [steps.json](steps.json) 只声明普通、小改动、规划三条路由与 `common_steps` 共用步骤。
步骤清单取自所选路线的 `flows/<档位>/steps.json`，阶段始终为 `make-decision`；缺档或冲突时不加载任何分表。
末环 runner 直接读取安装包的 [step-consumer-design.md](step-consumer-design.md)；安装件不可读时完成判定未知。
`post` 材料根是认证工作区 `specs/<task-id>/`，外置任务根存 `task.json`、`facts.jsonl` 与 `quality/` 原件，历史任务只读。

1. 按[取当前卡和读取回执](references/step-reader.md#read-current)取当前步。
   主会话只取所选流程 `#step-<step_slug>` 的组织条件与回件要求。
   卡指向独立单元时，把原方法位置和输入交该单元实际读取，主会话不重读其手册。
   首次建日志和交接上下文按[材料与来源](references/context.md#materials)，每步有变化才按[更新时间](references/step-update-timing.md)并入同一日志。
2. 当前步产物、真人答复、独立结论与原件齐备才交下一位。
   `completion_evidence` 定位本步原件，目录、历史通过、检查器退出 0 或 `run --action=execute` 都不能证明完成。
   跳过按[具名缺口](references/step-reader.md#gap)登记，当前步不前移。
3. 新增或修改需求、范围、验收、非目标时，由主会话用变化原 ref 起新 Talk 批次，记批号。
   把已回答、待询问和无法精确提问的未知分开，已定决定不换名重问。
   进逐包收敛前核方向、范围、验收，仍有未答先问，零问题也写已问内容和依据。
   一次只问当前有前提的独立问题，一批一答，答后重排，未答不代答。

## <a id="common-steps"></a>共用步骤

只在根表 `common_steps.attach_to` 指定的步骤出口消费 `section` 和 `evidence`。
除非声明明确列出豁免档位、理由与负责人，普通、小改动、规划三路线均执行。
缺挂载、错步骤或缺原件，报告具名缺口，回原执行者。

- <a id="requirements-discovery-gate"></a>发现者和独立记录者按[需求发现与交接](references/requirements.md#requirements-discovery-gate)分别准备交接包与独立分母，覆盖核对有未解差异就停。
- <a id="solution-research-exit"></a>研究者按[调研出口](references/research.md#research-exit)交证据与草图，主会话先取逐条意图原答，再取用户对同版草图的肯定答复。
  缺认可、否决、仍待答、条件未落实或版本不同，停在调研，不读拆包方法、不派包作者。
- <a id="legacy-choice-gate"></a>涉及已有对象时，先交[旧改影响清单](references/research.md#legacy-choice-gate)，用户选择须绑定同一清单。
- 第四步按[分两次取方法](references/step-reader.md#breakdown)先拆包再取本步主方法。
  确认过草图不等于完成拆包、确认方向或授权实施。

## <a id="six-class-dispatch"></a>派谁，什么时候派？

派发前按[主会话](references/skill-routes.md#organize)、[设计作者](references/skill-routes.md#design)、[开发和测试](references/skill-routes.md#develop)、[审查](references/skill-routes.md#review)、[界面](references/skill-routes.md#ui)、[交接](references/skill-routes.md#finish)选出本步直接和间接依赖。
只把相关方法、输入和交件要求随任务书传给实际使用者，二级角色同样执行。

按产物选唯一作者，主会话给目标、边界、原文和意图翻译表、已答与未决、写集、依赖、可检查结果和交给谁。
拆包展示和方向审处置后，先为所有包[备齐上下文](references/context.md#package-brief)，再派首包。
每包一个独立设计子代理，给会话中的相关原答、原需、意图翻译和调研原件，不能只给大纲。
执行者实际读所派单元技能，按[收敛方法](references/context.md#design-work)完成研究、取舍、根因、整洁架构、退役与验收设计。

| 产物 | 调用时机与执行者 | 回件 |
| --- | --- | --- |
| 一份独立 Phase | 普通、小改动拆包及方向审后，每包一个 spec-maker，第四、五步同一实例 | 十一格与 FR/AC 映射、规格审原件、独立卡与首卡回读 |
| 一份具名任务 | 规划骨架确认和方向审处置后，每包一个 task-maker | 具名任务、地图行与覆盖行数据、分节审原件 |

共享文件写主唯一：普通与小改动由主会话派出一名**受托共享稿编写者**独写 `decision-log.md`、`spec.md` 与 `phases/index.md`，用 `skills/spec-specify/SKILL.md` 预写共享骨架、按包序合并各包增量并维护纯指针索引，按[共享材料与交卡](references/materials.md#spec-work)交接；主会话只组织、备齐包上下文、派发、用 talk 问用户、展示卡并记录用户确认，不写也不分笔共享稿。规划仍由主会话用 `skills/spec-prd/SKILL.md` 写整体 PRD、地图与附录 B。
方案细节放各自 Phase 或任务；单元作者不改共享 `decision-log.md`、`spec.md`、索引、PRD 或另交共享文稿，spec-maker 只交 `spec-delta-<包>.md` 草案、一份独立 Phase、审查原件、索引行数据与日志数据，由受托共享稿编写者按[共享文件写主](../../skills/unit-kernel/SKILL.md#共享文件写主)在每次合并前重读磁盘当前字节、按包序并入、保留前包索引行并回读，不加锁文件或第二进度账本。

执行 `skills/unit-kernel/SKILL.md` 的 R1、R2、R3、R5、R6、R8、R9、R11 和决策流水线。
谁写、谁判、谁签只读 `skills/unit-kernel/SKILL.md#谁写谁判谁签`，本阶段不复述。
依赖就绪且写集互斥才并行，按 R2 保持唯一写主。
共享路径、测试或生成物由唯一写主串行，后写者重读当前字节。
**最多同时收敛 5 个包**，以宿主实际容量为限，独立包就绪即派。
在审、待修和待确认的包仍占位，每确认一包就立即补派一个就绪包，不等整批。
普通和规划由主会话据完整回件确认本包交付，整稿确认仍按原路线，用户明确要求逐包确认时等该包原答。
小改动按用户逐卡确认释放设计名额，开发另按最多 3 个 Phase 调度。

作者在产物就绪后按 `skills/wh-review/SKILL.md#author-review-dispatch` 自派同源与异源二级审查，适用的独立测试也由执行者派发。
异源执行者走 `node tools/cli/stage-runtime.mjs review --action=record`，按[单元审查与回报](references/review.md#unit-review)保留原件。
未参与写卡的人按内核五问回放，原答留证。
失败或不可用按实记覆盖限制，不把同源算异源。
真歧义由主会话问一次，原答回同一实例，按[集中提问与交卡](references/context.md#package-answer)用 talk-with-zhipeng 和提问工具处理。
无未解问题且已审才交六项完成回件与原件指针，主会话在聊天中展示人话方案卡，不出现内部编号和未解释的黑话。

六类派发口径逐条答：

1. **派几个**：按上表每包一个独立执行子代理，同一产物只派一个单元；普通、小改动与规划各按本路线派一个，复杂按包派。
2. **什么时候派**：拆包展示与方向审处置后；规划在骨架确认和方向审处置后；复杂在包清单与上下文就绪后。
3. **能不能并行**：依赖就绪且写集互斥才并行，按内核 R2 保持唯一写主，最多同时收敛 5 个包。
4. **上下文谁准备**：主会话先按[全包上下文](references/context.md#package-brief)备齐所有包上下文。
5. **审查谁触发**：作者在产物就绪后自派同源与异源二级审查，适用的独立测试也由执行者派发。
6. **谁向用户提问**：真歧义由主会话用 talk 问一次，原答回同一实例。

**主会话给什么、执行子代理怎么开工（阶段可执行正文）**：主会话给执行子代理本包需求与意图翻译表、`spec.md` 当前材料、写集边界与上下文指针，只发 brief 与原件路径。执行子代理开工先读所属包需求与意图翻译表，再读上下文包、`decision-log.md` 与仓内实现，不重做调研。它自派二级：同源审查、异源补盲与适用的独立测试；开发不兼审，审查与测试只读。产物落 `quality/evidence/` 下本阶段证据根；回传固定六项直接回执行者。

## 中途重判

新事实出现时，对照原交付、验收、独立故事、跨层影响与架构、迁移、权限、安全风险。
风险不变不改级、不加审，差异大小、耗时、失败次数和 Phase 数量都不决定档位。
超出原范围只暂停相关路径，展示变化、来源和影响，让用户重选。
同节追加旧档、新档、理由、范围、影响与本次原答来源，保留历史。
未答保留原选择与待答，降级须用户明选。
授权内其余安全工作继续，重复失败或无新事实按项目受阻规则换方法，保留失败原件。

## 升级到复杂流程与材料接管

历史复杂任务只读接管，入口不再接受新的复杂选档；新任务只在普通、小改动、规划三档中选择。
接手者读原需、方向确认、已有规格与卡、实际写集、测试审查和任务事实，规划另取 PRD、任务文件及两次答复。
逐项交代可复用项、缺口、负责人和下一动作，只补实际缺项。
方向前置未齐先补；历史 build-plan 阶段已退役，已有规格与 Phase 直接复用现稿，由 make-decision 受托共享稿编写者补齐澄清与确认，已写代码保留，补缺失的代码审后再从 build-code 已满足依赖处续。
无游标或游标过期按当前材料与实物判断，记依据，不补造阶段行。
规划和复杂只规划，未另获实施授权不动代码。

## 方法

<a id="business-document-review"></a>普通与规划按[业务文档两段审](references/review.md#business-document-review)分别交本包与整套原件。
<a id="ten-clauses"></a>规划验收按[十项口径](references/review.md#ten-clauses)。
<a id="step-closeout"></a>复杂安排见[复杂路线](flows/complex/SKILL.md)，[末步](flows/complex/SKILL.md#step-closeout)只反思与交接。

各路线阶段末按[阶段事实与交接](references/step-reader.md#finish)收一次。
用户确认只绑定展示稿，审查、后继阶段、不可逆操作分别核适用授权。
没有授权不自动开始下一阶段。
