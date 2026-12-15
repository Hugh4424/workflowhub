---
name: start-task
description: make-decision 的精简候选入口：四档同一次调研出口，先有现状与方案，再做意图翻译与拆包；试用时投影到 workflows/make-decision/SKILL.md。
---

# Start Task

这是 `make-decision` 的精简候选，原阶段身份不变；原版 `workflows/make-decision/SKILL.md` 与步骤表保留。
按新名试用：把本正文投影到试用根的 `workflows/make-decision/SKILL.md`，保留同次声明的 `steps.json`、四档 flow 与附件；命令仍传原阶段 ID `make-decision`，不向 CLI 传新名。

读者：拿到一个真实任务、要先确认方向再拆包的主会话。
拿它做什么：按四档之一走完调研、方案、确认、意图翻译与拆包；没有同版答复就停在调研出口。
读完第一件事：先读 `skills/unit-kernel/SKILL.md` 的同版条款，再读本任务 `decision-log.md` 与 `specs/<task-id>/phases/index.md`。

## 内核接线

本阶段按 `skills/unit-kernel/SKILL.md` 同一版本引用共用规则，条文只在核心里改。

- 入口版本：v1.4.0（与 `skills/unit-kernel/SKILL.md` 同版）
- 消费条款：R1、R3、R5、R6、R8、R11 与决策流水线；R1 用于第 7 步 `direction-advice` 与第 9 步 `module-convergence` 的审查周期，R3 用于第 9 步逐包提问门槛，R5 用于第 8 步发现处置与第 14 步展示，R6 用于第 9 步十一格卡与五段表，R8 用于第 9 步逐包角色的独立输入与同根归并；R11 用于本入口的阶段口径四项
- 阶段输出：用户确认的方向材料：`decision-log.md`、逐包十一格卡与五段表、冷读与对抗原件、finding 处置表
- 冲突回报：与本内核冲突时以内核为准；内核缺条或条号对不上记具名缺口，回报内核 owner（`skills/unit-kernel/SKILL.md` 的维护者），不就地改写正文
- 升版顺序：先改内核正文并升版本，再同批改接线指针，最后逐处核同版与条号

本阶段只做方向与材料，不代替实施、审查或验收；`run --action=execute` 不会自动执行本阶段。

## 入口路由（第一次真实问答）

1. 把四档就地列全：`小改动`、`普通`、`复杂`、`规划`，问一次：「这次是普通、小改动、复杂，还是规划？」不给推荐、不摆判级事实。
2. 只把真实原答写成两行：`- 用户选择：<档位>`，紧跟 `- 原 ref：<可回读 ref>`，只写当前 `decision-log.md` 的「级别与路线」。
3. 判级只认这两行；缺选择、缺原 ref、原 ref 读不到或不对应时，回落复杂并写具名原因。未答保持未选，不默认小改动。
4. 有真实原答后只开所选一条 flow；轻档不空跑复杂 15 步。重选时追加旧/新档位、证据与理由，保留旧记录。

| 用户选择 | 流程正文 | 步骤表 |
| --- | --- | --- |
| 复杂 | 本文件 | `workflows/make-decision/steps.json` |
| 小改动 | `flows/small/SKILL.md` | `flows/small/steps.json` |
| 普通 | `flows/normal/SKILL.md` | `flows/normal/steps.json` |
| 规划 | `flows/planning/SKILL.md` | `flows/planning/steps.json` |

规划路线第五步展示前与第七步逐包收敛，由同一执笔交出整体 `prd.md`、具名 `tasks/T<数字>-<任务名>.md` 与附录 B 覆盖行；两次展示各有真实答复。规划成果存在不等于实施授权。

## 开工：先读什么

- 先读 `specs/Principles/README.md` 的产品原则；材料只写进 `specs/<task-id>/` 与当前任务材料根，不写第二套进度权威。
- 读本任务 `decision-log.md` 的「级别与路线」、原始需求、当前未决项；读 `specs/<task-id>/spec.md` 与 `phases/index.md`。
- 把 `workflows/make-decision/step-consumer-design.md` 原字节复制到材料根 `specs/<task-id>/step-consumer-design.md`，只复制不改。
- 读四域规则表（`specs/backend/README.md`、`specs/api/README.md`、`specs/acceptance/README.md`、`specs/code-changes/README.md`），命中行写进 Phase 卡两行版本锚；写「已读规范」不算读。
- 领域术语按 `skills/grill-with-docs/SKILL.md` 的 `Domain Awareness`：已解决的就地最小写回 `GLOSSARY.md` 并读回；未变写有来源的 no change；未解交原 owner。

<a id="business-document-review"></a>
<a id="业务文档两段审"></a>
### 业务文档两段审（普通与规划）

本节只对普通与规划两条路线生效：每包业务文件落盘后先审本包，全部包收敛后再整体审一次；复杂路线只留第 10 步 detail 审，轻档不加这两段。两段都同批派同源一人与外源一个 bundle，两路读同版对象、互不看发现；派发、逐源保真与回件只读 `skills/wh-review/SKILL.md#author-review-dispatch`，轮次与实例预算只读 `skills/unit-kernel/SKILL.md` 的 R1。

**第一段：本包文件**

- 适用：规划路线任务节与其余业务文件；普通路线 `spec-maker` 包的两路审在作者第 6 步一次完成，Phase/index 落盘后只做首卡六项回读，不再开整包审。
- 四条判据：①意图与边界对得上原需、意图翻译、非目标与本包验收；②下游只读本包文件就能指出先改哪、跑哪条验证、缺件停哪；③与已完成包接口的供端/收端字段与共享事实同值；④每条 AC 有通过、失败、至少一个反例与可打开的验收原件。
- 身份：同源审者没写本包；不沿用前置方案卡审的上下文；普通路线 `spec-maker` 包的合法身份与材料只读 `skills/wh-review/contracts/spec-maker.md`。
- 证据：同源报告走 `openTask.appendRecord` 到 `quality/reviews`；外源保同次 group 与逐路 raw；报告头写 `agent`、`dispatched_at`、`origin`，正文写已读/未读、逐条判据、finding 两端、处置与未闭环恢复。

**第二段：全套文件**

- 全部包收敛后，另起一个没写任何包、也没参加第一段的人，在同一份最终全量上整体审一次；结论交第七步最终确认主持者，未收敛不进第七步。
- 五条判据：①原需每条能追到规格某节与某个 Phase 的承接位置；②跨包接口供端/收端字段与共享事实同值；③依赖无环、无孤儿、前置是真产物；④任取一张卡都能指出先改哪、跑哪条验证；⑤原需→规格→Phase→验收单向追到底。
- 输入是实际 spec、index 全文、作者保存并交回的全部 Phase 全文、原需与真实决定及共享定义；缺一件只判已读范围，写明「只能核已声明冲突、不能发现未声明冲突」。
- 处置：单包缺陷回该包原作者，跨包断点回两端写主，追溯断链回材料作者；修后原整体审者只定向复验影响面一次。

<a id="requirements-discovery-gate"></a>
### 需求发现与交接闸（第 1 步出口）

没过本节，第 1 步不算完成，第 2 步不开工；四档都读，根 `common_steps` 的 `attach_to` 是唯一声明面。

| # | 动作 | 输出/停点 |
| --- | --- | --- |
| 1 | 来源清单 | 交接包 §1：`SRC-<根>-<NNN>`、路径、类别、sha256、适用/不适用；缺类或读不到停在本动作 |
| 2 | 内外部调研 | 研究原件：结论、来源 ID、适用条件、排除理由、不可用原因；不可用记 `unavailable`＋owner |
| 3 | 歧义登记 | 能查先查；能查未查退回本动作；只有用户能答转动作 4 |
| 4 | 只问用户能答的 | Talk 答复、原 ref、sha256；未答保持待答，不补假设 |
| 5 | 用户确认范围 | 范围答复与 `S-` 条目；未确认，交接包保持 draft，不交拆包 |
| 6 | 交接包草案 | `quality/evidence/requirements/<task>-requirements-handoff.md`，≤200 行，八类内容 |
| 7 | 独立分母 | 独立枚举、不读包结论；不可用则拆包第 0 条不开工 |
| 8 | 比对覆盖 | 双输入路径与 sha256、差集、S1–S8；命中任一停点，点名退回动作 1/4/5/6/7 的 owner |

- 来源十类：全部用户原话、两份复盘报告、PRD、任务卡、旧决策与确认件、前置任务交付、代码与规范、知识图、外部调研、上一轮根因账/缺口交接件。
- 枚举根：`quality/evidence/raw-requirements/`、`decision-log-refs/`、`breakdown/`、`research/`、`requirements/`、`specs/archive/<前序任务>/`、工作树 `specs/<task>/`、`specs/backend/architecture.md`、`specs/api/contract.md`、`AGENTS.md`、`GLOSSARY.md`、`graphify-out/graph.json`；每个根记 `find <根> -type f | sort | shasum -a 256` 摘要。
- 交接包八类：①全部用户原话 ②调研结论 ③已确认决定/答复 ④需求全集与逐条意图 ⑤范围与影响 ⑥排除项与 owner/恢复 ⑦歧义与待答 ⑧覆盖双向差集。缺任一类不转 active。
- S1–S8 停点：来源缺、调研不可用、歧义未决、用户未答、范围未确认、交接包缺类、独立分母不可用、双向差集非空；任一命中停并点名 owner，不静默通过。
- 预算：复杂/规划 120 分钟、3 轮用户问答、12 次外部调用、3 次图查询；普通 90/3/8/2；小改动 30/1/0/1。超预算是停手报告点，不删内容换预算。

<a id="legacy-choice-gate"></a>
### 旧改识别与选择点（第 3 步出口）

- 旧改对象先固定旧行为、真实调用方与影响清单；不凭文件名、旧记录或调用次数猜。
- 给用户二选一：改旧行为，或保旧并加兼容；未答保持待答，不替用户选。
- 影响清单至少列调用方、合同字段、测试、回退；缺一项停该路径并写 owner。

<a id="solution-research-exit"></a>
### 方案调研与确认出口（第 3 步出口）

- 四档研究步：复杂 `research-and-diverge`、普通 `internal-research-talk`、小改动 `bounded-research`、规划 `research`；根 `common_steps` 的 `solution-research-gate` 按 `attach_to` 挂载。
- 方法正文只读 `skills/solution-research/SKILL.md#solution-research-gate`；证据位 `decision-log.md#方案调研与确认`。
- 四件：现状依据、候选取舍、具体草图、用户同版肯定答复；缺同版答复停在本步，不进第 4 步拆包。

## 方向地图、重判与交接

- 方向信息只写回同一 `decision-log.md`：Destination、Notes、Decisions so far、Not yet specified、Out of scope；不另建 map 或第二决策权威。
- 中途重判：每次取得真实改动或影响证据时，对照已选路线承诺的交付物、AC 与用户故事；超出原判断就停该路径、展示新事实、再问一次类型、等真实答复，未答不改级。
- 升级保留已完成的方向、方案、spec/Phase 与实施，只补未做步骤与适用审查；只有用户明确选择才降级。
- 业务文档两段审：先给本包文件与外部来源，再给全套文件与最终确认；两段各有真实答复，未答不合并。
- 交下一位：本包文件按 `quality/evidence/<phase>/` 原件与当前材料根交，指针只指向可回读原件；全套交最终确认时列未闭环项、owner 与恢复条件。
- 决策日志更新：每个已确认决定、真实答复与未决项写回同一 `decision-log.md` 对应节，不另存副本；历史只读。

<a id="方法"></a>
## 方法（复杂路线 15 步；轻档按 flow）

每步只认本步原件：`steps.json` 声明的 `decision-log.md` 节锚、`quality/` 原件、审查/确认/交接目录。目录与共用文件只作导航；检查器 exit 0、材料存在或显式跳过都不是完成。

1. <a id="step-load-context"></a>**load-context**：写清用户原话、痛点、任务类型、事实/假设、范围/非目标与未决项；缺格写 `unknown`＋owner。UI 任务按三源（raw_requirement、project_inventory、planned_or_changed_frontend_fact）识别，缺源保 unknown；设计源问题并进第一次真实提问。本步出口：`decision-log.md#需求发现与交接`。
2. <a id="step-outline-hypothesis-talk"></a>**outline-hypothesis-talk**：每块问题写来源五字段；先问调研范围（内部、内部加外部、跳过加理由），未答不产出大纲。
3. <a id="step-research-and-diverge"></a>**research-and-diverge**：按答复执行内部（knowledge-graph）与外部（deep-research）调研；旧改对象先固定旧行为与真实调用方，列影响清单，再给用户二选一（改/不改）；未答保持待答。出口是共用步骤 `solution-research-gate`：把现状依据、候选取舍、具体草图与用户同版肯定答复落 `decision-log.md#方案调研与确认`；**未取得同版答复就停在本步，不产出第 4 步拆包**。
4. <a id="step-outline-revision-check"></a>**outline-revision-check**：先消费第 3 步答复，再按 `skills/task-breakdown/SKILL.md#breakdown-method` 拆包；交意图翻译、覆盖、每包人话卡三节。未过需求发现闸或未读拆包方法，本步不完成。
5. <a id="step-outline-talk"></a>**outline-talk**：向用户展示大纲并取得真实答复；未答保持待答。
6. <a id="step-adversarial-direction-check"></a>**adversarial-direction-check**：对方向做一次对抗检查，留自查原件。
7. <a id="step-direction-advice"></a>**direction-advice**：发起一次独立方向审查；审查只判方向与发现，不改材料。
8. <a id="step-module-breadth-confirm"></a>**module-breadth-confirm**：核工作包广度、入口原 ref 与真实展示答复；至少一条可选拆分路线，建议不是许可。
9. <a id="step-module-convergence"></a>**module-convergence**：用 `skills/decision-maker/SKILL.md` 逐包收敛；每包交五行表与十一格卡，同源两路与独立异源审各一次，不重复送审。
10. <a id="step-detail-advice"></a>**detail-advice**：逐包细节审查；发现回原作者修，修后只复验受影响项。
11. <a id="step-grill-with-docs"></a>**grill-with-docs**：领域术语、边界或含义有变化时写回并读回；未变写来源充分的 no change；冲突交原 owner。
12. <a id="step-write-decision-draft"></a>**write-decision-draft**：写当前决定材料；R/U 原件、三个 checker 回执与未决项同批。
13. <a id="step-stage-end-spec-analyze"></a>**stage-end-spec-analyze**：按 `skills/spec-analyze/SKILL.md` 对照原需、材料与真实答复；缺件记 incomplete。
14. <a id="step-approve-decision"></a>**approve-decision**：取得真实用户批准；没有批准不进入 build-plan/build-code。
15. <a id="step-closeout"></a>**closeout**：单元复盘与交接；本阶段不提交、不 push、不归档。

<a id="common-steps"></a>
### 共用步骤与四档差异

- 唯一声明面是根 `workflows/make-decision/steps.json` 的 `common_steps`：一条写 `common_id`、`section`、`evidence`、`required`、`attach_to`、`excludes`。
- 四档按 `attach_to` 继承；flow 只写本档差异，不复制共用正文。
- 漏接（档位缺挂载、slug 不存在、`excludes` 缺 reason/owner）由 `check-stage-steps.mjs` 具名非零，不静默回落单档。

## 派发与质量

<a id="six-class-dispatch"></a>
### 六类派发口径（四单元唯一一份）

| 类 | 谁做 | 读什么 | 交什么 | 答不出退谁 |
| --- | --- | --- | --- | --- |
| 收敛 | decision-maker | 本包需求、研究、答复与决定 | 五行表、十一格卡、覆盖 | 原决定人 |
| 规格 | 复杂/普通/小改动用 phase-maker 或 spec-maker；规划第 5/7 步的 `prd`/`tasks` 作者是 task-maker | 已确认决定与本包卡 | spec 增量、验收、Phase 卡 | 原收敛作者 |
| 拆包 | task-breakdown 使用者 | 研究出口、原答与需求全集 | 意图翻译、覆盖、每包人话卡 | 原需求作者 |
| 审查 | 独立审查者 | 方向、材料与真实原件 | 一次审查与发现 | 原写主 |
| 领域 | grill-with-docs | 已解决术语或含义变化 | 写回读回或 no change | 领域 owner |
| 收口 | stage-close / stage-reflection | 材料、facts、测试与审查 | 交接与复盘 | 原主会话 |

- 复杂路线收敛由 `decision-maker` 做；普通与小改动规格由 `spec-maker`；规划路线由 `task-maker` 出 `prd`/`tasks`（规划第 5/7 步），复杂 Phase 由 `build-plan` 的 `phase-maker` 做。
- 技能清单与挂载点以 `workflows/make-decision/skill-deps.yaml` 为准，本文件不复制清单。
- 四项质量项与六类问答各答一次；不拿「已问」代替真实答复，不拿「已读」代替动作。
- 人为门：改方向、范围、验收或风险承担必须回真实用户；代理不替用户选、不代答、不把未答当同意。
- 执行策略：逐包收敛与最终确认时写入当前决定材料，写清任务形状、测试数据、测试选择、事件等待与证据指针；未答保持草稿，不进入 build-plan。
- 审查 provider 不可用、失败、超时或空 findings 按 `skills/wh-review/SKILL.md` 保原失败，不换执行者、不写通过。

## 坐标与指针变更（首次盲评后补）

本任务暴露过一类可机械抓的失败：主段落坐标改对了，同一份材料另一处（表格行、锚指纹说明、反例以外）仍留旧值；读者照样被带到错位置。

改任何坐标或指针时按同一动作：

1. `grep` 全文旧值（含 `文件:行号` 与简写 `:行号`），逐处标「现行指针」或「历史反例」。
2. 现行指针必须全部改成当前角色；历史反例必须写明旧值已失效，且不放在会被当作入口的段落。
3. 判定不了是反例还是漏改时按漏改处理，回原写主；不拿「它只是说明」当理由。
4. 把「全卡每个坐标都指向当前角色」写进成品检查；删改坐标后先跑这条，再跑原检查，两件都绿才算完成。

## 当前步怎么执行

主会话从本阶段步骤表投影当前卡，只读本步与必要前置；显式给任务根、材料根、阶段与当前步。

```text
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=N --card --task-path=<任务根> --material-root=<材料根> --phase=<当前Phase>
```

首次实际取技能正文前，按 `--card` 返回的 `skill.file#skill.anchor` 取本步技能，再把读取 argv 写成输入 JSON，交现有 `verify --action=execute` 捕获；同次 `receipt_ref` 是本次读取唯一身份。步骤检查追加 `--current-read-receipt=<receipt_ref>`；缺当次回执、路径或提交不符时本步记未判定。

显式跳过用 `--skip-with-gap=N --reason=<原因> --owner=<负责人> --recovery=<恢复条件>`；跳过后仍是第 N 步并带具名缺口。收口读同一报告的 `closeout.gaps`，逐项披露。

## 写作与驾驶舱

- 创建或改写 agent 方法时读 `skills/spec-specify/SKILL.md` 的「技能写作规范（WR001）」；本文件不复制规范。
- 出页条件、四类更新时点与只读派生规则归 `skills/answer-as-page/SKILL.md`；未出页不报页面通过。
- 历史来源与固定 pin 只解释方法依据，不证明本次行为效果。
