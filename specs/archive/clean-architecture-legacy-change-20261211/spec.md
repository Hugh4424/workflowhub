# 功能规格：make-decision 流程收敛与 T005 旧功能改造选择

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 验收写法：`skills/spec-specify/SKILL.md` 的「怎样写唯一验收」；八值档位只引验收证据校验器词表。
> 本文件承载任务级产品行为与全局实现设计；每包方案细节在 `phases/P*.md`，本文件不复制。

- **来源**：`quality/evidence/requirements/2026-12-11-requirements-handoff.md`（v6，314 分母）；`2026-12-11-requirements-denominator.md`；`2026-12-11-requirements-coverage-check.md`；`quality/evidence/breakdown/2026-12-11-breakdown-v2.md`；`quality/reviews/2026-12-11-direction-review.md` 与处置表。
- **状态**：草稿（Phase 卡收敛中；落点与 AC 证据在卡回件后对齐）。
- **档位**：普通。

## 一页看懂：谁要什么结果，怎么算通过？

模块作者、流程维护者和旧改用户，要的是：改旧功能前先看清影响再选改法；普通与小改动拆包前真的做需求发现；make-decision 的共用改造默认对所有类型生效；拆包展示能读；旧改落点和新功能同一套整洁架构标准；模块按能独立运行/验收/回退拆。

- **需求组 1（R-14）**：旧改前查清相关功能、调用方、非整洁架构证据，让用户选「只改功能」或「改架构并改功能」；选改要有基线、调用点、切换和回退。
- **需求组 2（R-15）**：普通与小改动拆包前实际跑需求发现八动作、交接包、独立分母和 S1–S8；正文、步骤表、测试一致。
- **需求组 3（R-16）**：共用步骤/段落只在 make-decision 根一份；四档默认继承；flow 只记差异；步骤读取按「共用＋差异」合并。
- **需求组 4（R-17/R-18/R-19）**：闸失败修复；先展示意图翻译、再做第 1–9 条、最后展示拆包结果；意图翻译优先、Markdown 分段。
- **需求组 5（R-20/R-21）**：旧改落点对齐 T004 目录、合同、文档和测试位置；有一套按独立运行/验收/回退拆模块的方法。
- **需求组 6（R-22）**：task-breakdown 提供逐需求表模板、完整性检查、写死展示顺序、收拢重复判据。
- **最大影响面**：`workflows/make-decision/**`、`skills/task-breakdown/SKILL.md`、`tools/cli/check-stage-steps.mjs`、`tools/cli/check-decision-log-chain.mjs`、`src/capture-settlement/**`、`specs/modules/**`。
- **验收信号**：Appendix A 的 AC-SHARED/GATE/LEGACY/DEMO/MODULE/BREAKDOWN；每包另有 Phase 卡命令。
- **非目标**：新功能默认做法（T004）；自动选/跑回归（T011）；全仓所有旧功能迁移；规划档自身深度重排；重写归档 T005 卡；新增 stage 或第二套进度账。

## 为什么做，给谁用？

改旧功能时，依赖藏在调用、导入、发布和收口读取里；只看表面会弄坏别的功能，用户也没有机会在动手前选改法。普通与小改动是最常用的两档，但正文没有需求发现阶段，只有步骤表一句旧话；T004 的闸只接进复杂档。四档各写一套流程，加一点东西要改四处，已经抄出矛盾。拆包展示用密集表格，用户看不清。旧改落成第二套目录，和新功能分裂。模块按文件合并，互相影响的功能拆不开。task-breakdown 没有模板和完整性检查，执行质量随人波动。

### 需求组 1：旧功能改造选择（R-14）

改旧功能前，先用真实入口查清相关功能、调用方、非整洁架构证据、两路代价和未知；用户明确选一条；选改架构要有旧行为基线、调用点处置、切换和回退；选只改功能时旧入口照常工作；本链所有已知调用点现在就定，不后置。来源：`用户原话#L190`、T005 卡；意图四件见 `2026-12-11-requirement-intents.md#R-14`。

### 需求组 2：需求发现与整理标准化（R-15）

普通与小改动拆包前，复用 T004 已交付的闸：来源清单、内外部调研、歧义登记、只问用户能答的、确认范围、交接包、独立分母、S1–S8 比对；轻档简写不免做。正文、`steps.json`、测试三处一致。来源：用户新要求第一段；意图四件 `#R-15`。

### 需求组 3：默认全类型生效机制（R-16）

make-decision 的共用步骤/段落只在根一份；四档默认继承；flow 只写差异和显式例外；步骤读取按「共用＋差异」合并；漏接能被测试或检查器发现。来源：用户新要求第二、三段；意图四件 `#R-16`。

### 需求组 4：闸失败修复与展示（R-17/R-18/R-19）

交接包和展示保留完整需求集（组＋子项），每条有来源、意图、依赖；先展示意图翻译，再做第 1–9 条，最后展示拆包结果；意图翻译放最前、Markdown 分段、不用密集表格；展示标准写进技能。来源：`talk/05`、`talk/06`；意图四件 `#R-17`–`#R-19`。

### 需求组 5：T004 对齐与模块拆分（R-20/R-21）

旧改产出的模块目录、合同、模块文档、测试位置与 T004 交付的结构和 specs 规范一致；偏离写原因、影响、owner、恢复条件。另有一套类似 task-breakdown 的模块拆分方法：按可独立运行、独立验收、独立回退拆；互相影响的功能不合并；边界、接口、依赖、消费者写清；新旧功能统一按它。来源：`talk/06`；意图四件 `#R-20`、`#R-21`。

### 需求组 6：task-breakdown 改进（R-22）

references 提供逐需求表模板；加可复跑完整性检查；第 9 条写死「先展示结果再方向审」；判据收拢一处；用本任务演练。来源：`talk/07-r22-confirm.json`；意图四件 `#R-22`。

## 做成什么样？

六组验收分别判「共用改造是否四档生效」「两档是否真跑闸」「旧改是否先选后改」「真实旧链是否可切换可回退」「模块拆分是否按运行/验收边界」「拆包展示与检查器是否可读可跑」。正文只写场景与落点；判据在 Appendix A，Phase 卡给命令。

### 验收 1：共用改造默认四档生效

场景：在 make-decision 根加一条共用步骤或共用段落，四个 flow 不复制正文。落点：`phases/P1-shared-steps-gate.md`；判据 AC-SHARED-001/002。

### 验收 2：普通与小改动拆包前真跑闸

场景：用户选普通或小改动，准备 task-breakdown。落点：`phases/P1-shared-steps-gate.md`；判据 AC-GATE-001/002。

### 验收 3：旧改先查清再选

场景：用户要改一个旧功能，进 make-decision 调研。落点：`phases/P3-legacy-choice.md`；判据 AC-LEGACY-001/002。

### 验收 4：真实旧链可切换可回退

场景：在 `check-decision-log-chain` 承诺来源边上跑旧→新→旧。落点：`phases/P5-legacy-demo.md`；判据 AC-DEMO-001/002。

### 验收 5：模块按运行/验收边界拆

场景：模块作者给一个模块定边界。落点：`phases/P4-module-split.md`；判据 AC-MODULE-001。

### 验收 6：拆包展示与检查器可读可跑

场景：下一位拆包执行者按模板展示 57 条。落点：`phases/P2-breakdown-display.md`、`phases/P6-task-breakdown-simple.md`；判据 AC-BREAKDOWN-001/002。

## 打算怎么做？

- **共用步骤＋差异声明**：根定义共用步骤清单与共用段落；flow 只声明适用/覆盖/跳过与理由；读取器合并；结构测试断言默认全类型。
- **闸挂共用步骤**：两档在拆包前消费同一闸；轻档简写不减件。
- **旧改选点**：共用调研步骤末尾出题，绑定当次影响清单版本；四档只写消费点差异。
- **真实示范**：先冻结旧行为与调用点，再逐批切换、回退；相关功能回归；收工链先跑。
- **模块拆分**：写方法与拆并判据，用 T004 模块底座做样例；旧改按它落。
- **展示与技能简化**：四段意图展示、四样结果展示；模板、检查器、判据收拢。
- **被否替代**：只抽文档不建机制（无强制点）；四档合并（职责不同）；按文件数拆模块（假模块化）；继续用密集表格（用户已否）。

## 阶段大纲：几个阶段，各交什么？

| 阶段 | 交付 | 独立验收 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- |
| P1 | 共用步骤机制＋两档闸接入 | 加一处四档生效；两档拆包前跑闸 | 无 | 普通/小改动执行者、流程维护者 |
| P2 | 拆包展示与意图格式 | 57 条四段/四样/顺序 | P1 | 拆包执行者、用户 |
| P3 | 旧改识别与选择点 | 真实入口出影响清单与两题；删已证项须拒 | P1 | 旧改用户、主会话 |
| P4 | 模块拆分方法 | T004 模块拆并判定可判 | 无 | 模块作者、新旧功能实现者 |
| P5 | 真实旧链示范与 T004 对齐 | 旧→新→旧＋回退断言＋回归 | P3、P4、P-04 | T009、收口读方 |
| P6 | task-breakdown 模板与检查器 | 57 条按模板检查 exit 0 | P2 | 拆包执行者、方向审者 |

## FR 定义（已接受）

- **FR-P2-001** 第 0 条意图展示：`skills/task-breakdown/SKILL.md` 第 0 条写死一条一个小节、四段各一段、意图翻译第一段、每条带依赖、不用表格；执行者照正文能写出 57 条展示。
- **FR-P2-002** 第 9 条① 结果展示：第 9 条① 写死包清单、覆盖双向差集、依赖、每包人话卡四样的写法；执行者一次给全。
- **FR-P2-003** 交接包完整需求集：`workflows/make-decision/SKILL.md` 交接包八类内容④ 写死「组只作导航、逐条带来源/意图/依赖」；57 条子项逐条在。

- **FR-MODULE-001** 六步方法：`skills/module-split/SKILL.md` 给六步、12 字段拆并卡、八条反例、四条验收命令；模块作者按它出卡。
- **FR-MODULE-002** 三边界判据：拆并只按可独立运行、独立验收、独立回退三边界＋状态 owner；互相影响默认拆；合并须写共享状态、调用方向、拆开条件、owner。
- **FR-MODULE-003** 防按文件数拆：四道挡法——输入禁文件清单、判据表、检查器拒收、审查问句；只写文件数/目录数即退回。
- **FR-MODULE-004** T004 样例：`references/sample-t004.md` 覆盖 7 个模块（capture-settlement 并、task-handle/task-store 拆、run-command 拆、storage-root 并、status begin/runtime-facade/stage-runtime 例外），每个身份各一次。
- **FR-MODULE-005** 五处入口：`specs/modules/index.md`、`skills/spec-maker/SKILL.md` 第 5 步、`spec-specify/templates/spec-template.md`、`wh-review/contracts/spec-maker.md`、`contracts/build-plan.md` 各一行；缺卡不选落点、不写规格增量。

- **FR-P1-001** 根共用步骤声明面：`workflows/make-decision/steps.json` 顶层 `common_steps` 写 `common_id`、`section`、`evidence`、`required: true`、`attach_to` 四档、`excludes`（元素 `{level, reason, owner}`）。字段名为候选，定稿前不作为验收条件；G5 的 owner 是流程维护者，恢复条件＝字段名定稿＋读取器合并＋结构测试红绿各一处。
- **FR-P1-002** 读取器合并与缺档报错：`tools/cli/check-stage-steps.mjs` 新增 `resolveCommonSteps`，读取时把共用步骤合并进当前档；缺一档声明即具名缺口、`exit≠0`；不改旧断言。
- **FR-P1-003** flow 只写差异：四个 flow 只写挂点、消费点与差异，不复制八动作正文；共用内容只在根一份。
- **FR-P1-004** 两档拆包前带闸证据位：普通/小改动第 2 步出口带闸证据位；拆包前读交接包、独立分母、S1–S8。
- **FR-P1-005** 轻档简写不减件：小改动只减篇幅，八动作、交接包、独立分母、S1–S4 仍在。
- **FR-P1-006** 三处一致与四类矛盾修正：根四路线表普通 9 步、普通第 9 步引第 9 步、第 1/3 步 `requires_user_reply:true`、小改动 steps.json 不复制正文。
- **FR-LEGACY-001** 影响清单：每条含编号、功能/入口、调用方五格、读写边、违反规则或未命中、两路代价、授权需求、未知与 owner、证据。
- **FR-LEGACY-002** 非整洁判定：每条违规回指 `specs/backend/architecture.md` 规则一至五或 `CAPTURE_SETTLEMENT_CONTRACT`；判不了写未知＋owner，不按目录名判。
- **FR-LEGACY-003** 调研出口出题：题面五件（已证条目、两路代价、未知与 owner、推荐、不答后果），绑 `清单 ref + sha256`；未答待答，错题/过期不消费。
- **FR-LEGACY-004** 只改功能四件：旧入口同输入有实际行为、目标正反例可观察、相邻调用回归绿、独立复跑可重现；额外迁移写入判失败。
- **FR-LEGACY-005** 调用点五类分母：保留/迁移/删/不适用＋理由＋owner；漏一行即失败；不做全仓迁移。
- **FR-LEGACY-006** 风险动作授权：迁移切换、删旧码、写生产数据、发布四类各写授权/范围/身份/环境与未授权负例；删旧码有退出条件。
- **FR-LEGACY-007** 无旧对象与文档回写：入口先判有无真实旧对象；无则不出题沿原路；有则 AGENTS/GLOSSARY 同批回写符号、调用、合同、测试。
- **FR-LEGACY-008** 三条不做停点：不默认改、不全仓重写、不边改边发现各有停点与失败信号。

## 谁先谁后？

P1 → P2 → P6；P1 → P3；P3 → P5；P4 → P5；P-04 → P5。每条箭头写后包读前包什么，详见 `2026-12-11-breakdown-v2.md#§10.1`。同一文件写主：`skills/task-breakdown/SKILL.md` 由拆包技能维护者 P2→P6 串行写（P2 拥有第 0 条与第 9 条①，P6 拥有其余节与模板），后写者重读前写者当前字节；P1 不写该文件。

## 还有什么没定？

- G1：R-17.2、R-18.1、R-18.3、R-18.5、R-20.3 无 INT 目标；owner 覆盖记录者；影响 P2/P5 的逐条覆盖。
- G3：交接包 §7 仍写 309；以 314 为准；owner 主会话。
- G4：T002 下游读回 incomplete、T003 无 T005 专用供件；owner 原作者；未恢复前 P5 正式迁移停。
- G5：R-16 字段名与读取器合并未定；owner 流程维护者；未定前 P1 只交方法与包界。
- G7：某档真实入口 `source` 声明 unknown；owner 检查器维护者。
- G8：v1 审后改动与审查快照不一致；v2 按当前字节重做，不混算。

## 实现设计（全局权威）

### 代码锚点

- `workflows/make-decision/SKILL.md`：共用步骤、入口路由、需求发现闸；`workflows/make-decision/steps.json` 与四个 flow 的 `steps.json`。
- `tools/cli/check-stage-steps.mjs`：步骤读取与完成证据；`tools/cli/record-step-evidence.mjs`。
- `skills/task-breakdown/SKILL.md` 与 `references/`：模板、展示顺序、检查器。
- `tools/cli/check-decision-log-chain.mjs`：旧链示范的 `commitmentWarnings` 读写边界。
- `src/capture-settlement/**`、`specs/modules/**`：T004 结构与合同。

### 接口与失败语义

- 共用步骤合并失败：读取器报具名缺件，不静默回落单档。
- 闸未过：交接包/分母缺失、S1–S8 命中即停，不进入拆包。
- 旧改未答/错答：不产生已选范围，只停受影响范围。
- 旧链回退失败：不切下一批，保留失败回执。
- 模块拆分不可判：写未知与 owner，不硬拆。

### 需求到阶段追踪

| 需求组 | 阶段 | AC |
| --- | --- | --- |
| R-14.1–14.4、14.8、14.10、14.12、14.13 | P3 | AC-LEGACY-001/002 |
| R-14.5/6/7/9/11、R-20 | P5 | AC-DEMO-001/002 |
| R-15、R-16 | P1 | AC-SHARED-001/002、AC-GATE-001/002 |
| R-17、R-18、R-19 | P2 | AC-BREAKDOWN-001 |
| R-21 | P4 | AC-MODULE-001 |
| R-22 | P6 | AC-BREAKDOWN-002 |

### 全局验证策略

- 结构测试：`make-decision-flow`、`make-decision-flows`、`requirements-discovery-gate`、`task-breakdown-requirements-handoff`、`check-stage-steps`、`check-stage-steps-gate-exit`。
- 真实入口：`node tools/cli/check-decision-log-chain.mjs --file …`；`node tools/cli/stage-runtime.mjs run --action=execute …`；`node tools/cli/run-checks.mjs --material-root … --stage=make-decision`。
- 旧链：同输入旧→新→旧；回退身份断言；成功与缺源两组样本。
- 不用全量 vitest 代替受影响面。

- **FR-DEMO-001** 真实旧链旧→新→旧：先冻结旧行为基线与调用点五类分母，再逐批切换；每批同输入新旧对照、切换、回退；回退能断言旧版身份；收工读方引用本次回执。
- **FR-DEMO-002** 相关功能回归与 T004 对齐：相关功能回归绿；模块目录、合同、文档、测试位置与 T004 一致；偏离写原因/影响/owner/恢复条件。
- **FR-P6-001** 拆包模板与检查器：references 有 11 列逐需求表模板；检查器检查行数=需求数、列齐、空列、反证不是失败条件、覆盖目标含本节；第 9 条写死先展示结果再方向审。
### Requirement-to-Task Trace

| Source | FR | AC | Phase | Task | Oracle |
| --- | --- | --- | --- | --- | --- |
| R-17.2、R-17.3、R-18.2、R-18.5、R-19.1、R-19.2 | FR-P2-001 | AC-P2-01 | P2 | T201 | ORACLE-P2-INTENT-DISPLAY |
| R-18.1、R-18.3、R-18.4、R-19.3 | FR-P2-002 | AC-P2-02 | P2 | T202 | ORACLE-P2-RESULT-DISPLAY |
| R-17.1、R-17.4 | FR-P2-003 | AC-P2-03 | P2 | T203 | ORACLE-P2-HANDOFF-FULLSET |
| R-21.1 | FR-MODULE-001 | AC-MODULE-001 | P4 | T001 | ORACLE-MODULE-SPLIT-001 |
| R-21.2 | FR-MODULE-002 | AC-MODULE-001 | P4 | T001 | ORACLE-MODULE-SPLIT-001 |
| R-21.3 | FR-MODULE-003 | AC-MODULE-001 | P4 | T002 | ORACLE-MODULE-SPLIT-002 |
| R-21.4 | FR-MODULE-004 | AC-MODULE-001 | P4 | T002 | ORACLE-MODULE-SPLIT-002 |
| R-21.5 | FR-MODULE-005 | AC-MODULE-001 | P4 | T003 | ORACLE-MODULE-SPLIT-003 |
| R-16.1 | FR-P1-001、FR-P1-003 | AC-SHARED-001、AC-SHARED-002 | P1 | T005 | ORACLE-P1-SHARED-STEPS |
| R-16.2 | FR-P1-001 | AC-SHARED-001 | P1 | T001 | ORACLE-P1-SHARED-STEPS |
| R-16.3、R-16.4、R-16.6 | FR-P1-001 | AC-SHARED-001、AC-SHARED-002 | P1 | T001 | ORACLE-P1-SHARED-STEPS |
| R-15.5、R-15.3 | FR-P1-006 | AC-GATE-001、AC-GATE-002 | P1 | T002 | ORACLE-P1-SHARED-STEPS |
| R-16.3、R-16.4、R-15.2 | FR-P1-002 | AC-SHARED-001、AC-GATE-001 | P1 | T003 | ORACLE-P1-SHARED-STEPS |
| R-16.5、R-16.6、R-15.4 | FR-P1-003、FR-P1-005 | AC-SHARED-002、AC-GATE-002 | P1 | T004 | ORACLE-P1-SHARED-STEPS |
| R-15.2、R-15.3、R-15.4、R-16.7 | FR-P1-004、FR-P1-006 | AC-SHARED-001、AC-SHARED-002、AC-GATE-001、AC-GATE-002 | P1 | T005 | ORACLE-P1-SHARED-STEPS |
| R-14.1、R-14.2、R-14.3 | FR-LEGACY-001、FR-LEGACY-002、FR-LEGACY-003 | AC-LEGACY-001 | P3 | T301 | ORACLE-LEGACY-CHOICE |
| R-14.4、R-14.8 | FR-LEGACY-004、FR-LEGACY-005 | AC-LEGACY-002 | P3 | T302 | ORACLE-LEGACY-CHOICE |
| R-14.10、R-14.12 | FR-LEGACY-006、FR-LEGACY-007 | AC-LEGACY-003、AC-LEGACY-004 | P3 | T301 | ORACLE-LEGACY-CHOICE |
| R-14.13 | FR-LEGACY-008 | AC-LEGACY-005 | P3 | T303 | ORACLE-LEGACY-CHOICE |
| R-14.5、R-14.6、R-14.7、R-14.9、R-14.11 | FR-DEMO-001 | AC-DEMO-001 | P5 | T501 | ORACLE-DEMO-001 |
| R-20.1、R-20.2、R-20.3 | FR-DEMO-002 | AC-DEMO-002 | P5 | T502 | ORACLE-DEMO-002 |
| R-14.5、R-14.6 | FR-DEMO-001 | AC-DEMO-003 | P5 | T501 | ORACLE-DEMO-001 |
| R-14.7、R-20.1、R-20.2、R-20.3 | FR-DEMO-002 | AC-DEMO-005 | P5 | T502 | ORACLE-DEMO-002 |
| R-14.9、R-14.11 | FR-DEMO-001 | AC-DEMO-004 | P5 | T503 | ORACLE-DEMO-001 |
| R-20.1、R-20.2、R-20.3 | FR-DEMO-002 | AC-DEMO-004 | P5 | T504 | ORACLE-DEMO-002 |
| R-18.1、R-18.3 | FR-P2-002 | AC-BREAKDOWN-001 | P2 | T202 | ORACLE-P2-RESULT-DISPLAY |
| R-22.1、R-22.2、R-22.3、R-22.4、R-22.5 | FR-P6-001 | AC-BREAKDOWN-002 | P6 | T601 | ORACLE-BREAKDOWN-002 |
| R-22.2 | FR-P6-001 | AC-BREAKDOWN-002 | P6 | T602 | ORACLE-BREAKDOWN-002 |
| R-22.3 | FR-P6-001 | AC-BREAKDOWN-002 | P6 | T603 | ORACLE-BREAKDOWN-002 |
| R-22.4 | FR-P6-001 | AC-BREAKDOWN-002 | P6 | T604 | ORACLE-BREAKDOWN-002 |
| R-22.5 | FR-P6-001 | AC-BREAKDOWN-002 | P6 | T605 | ORACLE-BREAKDOWN-002 |
| R-15.1、R-16.3 | FR-P1-001 | AC-SHARED-003 | P1 | T001 | ORACLE-P1-SHARED-STEPS |
| R-15.5、R-16.3 | FR-P1-006 | AC-GATE-003 | P1 | T005 | ORACLE-P1-SHARED-STEPS |








## Appendix A：唯一验收

- **AC-SHARED-001** 共用改造默认四档生效

- **通过**：在根加一条共用步骤/段落，flow 不复制正文，四个 flow 的读取结果都包含它；结构测试绿。
- **失败**：只改根但某档读不到；或仍需在四处各写一遍。
- **反例**：只在复杂档加步骤，其他三档测试仍绿 → 判失败。
- **证据**：`tests/contract/make-decision-flows.test.mjs` 新增断言 + `check-stage-steps` 四档读取回执。

- **AC-SHARED-002** 共用改造只改一处

- **通过**：同一共用规则只改根一处；flow 只有差异声明；`git diff --name-only` 显示没有四份重复正文。
- **失败**：同一规则在四处重复；或 flow 复制正文。
- **反例**：删掉根的一条共用步骤，四档行为不变 → 判失败。
- **证据**：真实 diff + 结构测试。

- **AC-GATE-001** 两档拆包前真跑闸

- **通过**：普通与小改动在 task-breakdown 第 0 条前产出交接包、独立分母、覆盖核对；S1–S8 命中即停。
- **失败**：只有步骤表一句「按第 0 条」；或某档静默跳过。
- **反例**：删一条来源仍写「差集为空」→ 判失败。
- **证据**：两档流程回放回执 + `requirements-discovery-gate`/`task-breakdown-requirements-handoff` 测试。

- **AC-GATE-002** 轻档简写不免做

- **通过**：小改动只减篇幅，八动作、交接包、分母、S1–S4 仍在。
- **失败**：轻档只写标题或只写四类。
- **反例**：轻档删掉独立分母仍过 → 判失败。
- **证据**：轻档回放 + 覆盖核对读数。

- **AC-LEGACY-001** 旧改先查清再选（设计侧）
- **通过（设计侧）**：受控回放产出影响清单（每条含功能/入口、规则、owner、未知）、两路代价、题面五件与 `ref+sha256` 双绑定；未答显示待答，不产生已选范围。真实旧入口跑一次与真人明确选择归 P5，本任务记 `incomplete`＋owner P5；恢复条件＝真实任务样本。
- **失败**：漏展示已证不合规项；未答/错答产生已选范围；题面不绑 sha。
- **反例**：删掉清单一条已证项，后继仍定稿 → 判失败。
- **证据**：设计侧受控回放原件；实跑侧由 P5 停点表承接，当前不判 pass。

- **AC-LEGACY-002** 只改功能与改架构分流

- **通过**：只改功能时旧入口照常、目标正反例可观察；改架构时有基线、调用点、切换、回退。
- **失败**：两路混写；缺基线仍切。
- **反例**：只改功能却产生迁移写入 → 判失败。
- **证据**：两路回执 + diff。

- **AC-DEMO-001** 真实旧链可切换可回退

- **通过**：同输入旧→新→旧；回退能断言旧版身份；收工读方引用本次回执。
- **失败**：缺基线/漏调用方/回退未生效。
- **反例**：拿新版冒充旧版，身份断言仍绿 → 判失败。
- **证据**：`quality/tests/` 回执 + `final-chain-runner` 读回。

- **AC-DEMO-002** 相关功能仍正常且对齐 T004

- **通过**：相关功能回归绿；模块目录、合同、文档、测试位置与 T004 一致；偏离四件齐。
- **失败**：单测绿但链路断；另起目录；偏离无 owner。
- **反例**：把合同移到旧位置，审查仍过 → 判失败。
- **证据**：回归回执 + `specs/modules/` + 偏离清单。

- **AC-MODULE-001** 模块拆分可判

- **通过**：用 T004 模块底座做一次拆并判定，输出该拆/该并/需例外及依据；方法含判据、反例、验收、样例。
- **失败**：按文件数/目录数拆；互相影响的功能合并；判据不可判。
- **反例**：把两个互相调用的功能塞进一个模块，方法仍判「可」→ 判失败。
- **证据**：方法文件 + 样例判定 + 审查记录。

- **AC-BREAKDOWN-001** 展示可读且顺序对

- **通过**：先展示意图翻译（每条四段、意图优先），再做第 1–9 条，最后展示包清单＋双向差集＋依赖＋人话卡；用户能逐条确认。
- **失败**：用密集表格；顺序颠倒；结果缺件。
- **反例**：先做问题陈述再补意图展示 → 判失败。
- **证据**：展示原件 + 技能正文 + 测试。

- **AC-BREAKDOWN-002** 模板与检查器可跑

- **通过**：references 有逐需求表模板；检查器检查行数=需求数、列齐、空列、反证不是失败条件、覆盖目标含本节；exit 0。
- **失败**：模板缺列；检查器只数字段名；缺行仍过。
- **反例**：删一条需求，检查器仍 exit 0 → 判失败。
- **证据**：`check-requirements-table.mjs` 对 57 条重排件 PASS、六条反例各 exit 1、一条不等量替换反例 exit 1；`check-table-v2.py` 只留历史读数。


- **AC-P2-01** 第 0 条意图展示可照做

- **通过**：`skills/task-breakdown/SKILL.md` 第 0 条写死「一条一个小节、四段各一段、意图翻译第一段、每条带依赖、不用表格」；执行者照正文能写出 57 条展示。
- **失败**：仍用四列大表；意图翻译不在第一段；某条缺依赖或来源。
- **反例**：把 57 条压成 4 个顶层项，测试仍绿 → 判失败。
- **证据**：`tests/contract/p2-intent-display.test.mjs` + `quality/evidence/build-code/P2/acceptance/AC-P2-01/`。

- **AC-P2-02** 第 9 条① 结果展示可照做

- **通过**：第 9 条① 写死包清单、覆盖双向差集、依赖、每包人话卡四样的写法；执行者一次给全。
- **失败**：只报包名；缺依赖或人话卡；顺序颠倒（先问题陈述后意图展示）。
- **反例**：删掉依赖节仍算展示完成 → 判失败。
- **证据**：`tests/contract/p2-result-display.test.mjs` + `quality/evidence/build-code/P2/acceptance/AC-P2-02/`。

- **AC-P2-03** 交接包保留完整需求集

- **通过**：交接包八类内容④ 写死「组只作导航、逐条带来源/意图/依赖」；57 条子项逐条在。
- **失败**：只写组不写子项；把分组当压缩；缺依赖。
- **反例**：删一条子项，覆盖核对仍写「完整」→ 判失败。
- **证据**：`tests/contract/p2-handoff-fullset.test.mjs` + `workflows/make-decision/SKILL.md:284` 改后字节。

- **AC-SHARED-003** 本任务材料按共用＋差异切
  - **通过**：共用判断只在 P1 的 `03-converge.md` 一份；各包卡只写本包差异与消费点；`grep` 同一判断句在各包卡只出现在引用行。
  - **失败**：共用判断复制进两张以上包卡；或只改复杂档。
  - **反例**：把「根 `attach_to` 是唯一声明权威」整段抄进 P2 与 P3 卡 → 判失败。
  - **证据**：`03-converge.md`、相邻包卡、`11-reconcile.md` 的 `grep` 读数。

- **AC-GATE-003** 四类矛盾已修且被测试锁住
  - **通过**：普通档写 9 步、第 9 步引第 9 步、第 1/3 步答复位 `true`、小改动 steps.json 不复制正文、小改动第 2 步引用两份原件与 S1–S4；结构测试 exit 0。
  - **失败**：任一处回旧值而测试仍绿；只改正文不改步骤表；只改步骤表不改测试。
  - **反例**：普通第 1 步答复位改回 `false`，测试必须红。
  - **证据**：`tests/contract/make-decision-common-steps.test.mjs` 第 ⑫ 组 + `08-selfcheck.md` 四条 `grep`。

- **AC-LEGACY-003** 风险动作授权有负例
  - **通过**：四类风险动作各有一行授权/范围/身份/环境核对与一条未授权负例；删旧码有退出条件三件。
  - **失败**：只写「有授权」不写范围或身份；负例缺失；删旧码无退出条件。
  - **反例**：用任务级授权冒充本次动作授权仍判通过 → 判失败。
  - **证据**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-003/judgement.md`。

- **AC-LEGACY-004** 无旧对象沿原路、文档回写
  - **通过**：无真实旧对象不出题、写理由沿原路；有旧改时给四项文档回写判据。
  - **失败**：纯新功能被出题拦下；有旧改但判据缺项；回写只写「见某处」。
  - **反例**：纯新功能按旧改出题并停在待答 → 判失败。
  - **证据**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-004/judgement.md`。

- **AC-LEGACY-005** 三条不做的停点可判
  - **通过**：三条各有停点、失败信号与证据路径；独立复算者能判违反了哪条。
  - **失败**：任一条只有口号；三条共用一句失败信号；停点指不到证据。
  - **反例**：未答仍产出写集而判者判「正常」→ 判失败。
  - **证据**：`quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-005/judgement.md`。

- **AC-DEMO-003** 基线冻结与调用点分母齐
  - **通过**：六样本基线逐样本八项齐（ID、命令、退出码、`scanned` 三键、其余 stdout、`input_sha256`、检查器 `shasum`、构造说明或仓内路径）；五类分母逐类有命令与读数；源码 import、发布清单、收口读方、进程调用四类有处置与 owner；测试夹具一类未交付时记 `incomplete`＋owner。
  - **失败**：基线只有退出码；漏一类分母；数字无命令；样本无构造说明也不在仓内。
  - **反例**：把五类压成两类仍判齐 → 判失败。
  - **证据**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-003/{frozen-baseline.json,callsites.md,recount.txt,verdict.md}`。

- **AC-DEMO-004** 三个停点各有可检查信号与最晚时点
  - **通过**：P3、P4、G4 三种缺件各有只读探针命令与读数、owner、恢复条件、最晚决定时点，并写清停哪条路径、不停哪条。P3 缺件探针用 `grep -c 'not-run' quality/evidence/build-code/P3/i1/acceptance/00-acceptance-index.md`，读数 >0 即停正式迁移；不得用目录存在当已交付。
  - **失败**：把「正式迁移停」写成「整包停」；停点只有「待定」；恢复条件写「以后补」；缺最晚时点。
  - **反例**：G4 供件未清仍执行正式迁移 → 判失败。
  - **证据**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-004/{stops.md,probe-output.txt,counterexamples/,verdict.md}`。

- **AC-DEMO-005** T003 供件复用与「改造」场景
  - **通过**：三种供件各指到可打开原件；`specs/modules/decision-chain.md` 六场景含「改造」；「已核兼容」四件齐；缺件记 `incomplete`＋owner。
  - **失败**：六场景只有五节；供件只写「见 T003」；四件缺一；缺件却写「已复用」。
  - **反例**：删掉「改造」一节仍判通过 → 判失败。
  - **证据**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-005/{t003-reuse.md,scenarios.txt,verdict.md}`。
