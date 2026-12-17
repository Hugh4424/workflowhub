# 轻档在 make-decision 内完成方案、实施与审查

## Status

proposed（2026-10-19，任务 `n8-four-level-route-20261019`，make-decision 草稿；待用户最终确认）。
本 ADR 记录方向取舍，不证明实现、验收或质量通过。
2026-12-10 修订：1–2 个 Phase 的数量限制已删除；Phase 数量按 `skills/task-breakdown/SKILL.md#breakdown-phase` 的拆包结果定，不设上限。原文保留作历史记录。

## Context

父 PRD 与 ADR-0041 把级别差异表达为「阶段跳过＋阶段内矩阵」，并把小改动/普通任务的实施与测试放在
`build-code` 轻档。用户在 N8 开工阶段明确改口：小改动与普通任务不要任何阶段流转，直接在
`make-decision` 内完成方案、实施、测试与适用审查；同时要求产 spec 与 Phase、合并 mini-task、
普通任务保留一次实现审查并沿用 build-code 的质量与 provider。

N6 已把 `make-decision` 改成三段式（立骨架→逐模块五段→收口）15 步，并明确把四级定义/选择/路由/
技能矩阵留给 N8。N6 同时规定该阶段材料只有 `decision-log.md`，spec/Phase 归 `build-plan`。

## Decision

- `make-decision` 入口变成路由器，按级别选用四套流程：小改动、普通、复杂、规划。
- 复杂流程沿用 N6 交付后的三段式 15 步。
- 小改动/普通流程在阶段内产 spec 与 1–2 个 Phase，确认后实施、跑目标测试；普通再做一次整次实施的
  代码审（材料与 provider 同 build-code）；小改动不做独立审，用目标测试＋真实 diff 与声明写集比对。
- 规划流程细化到每张任务卡（8 字段），方向审＋细节审，两次确认，不产 spec/Phase，不做实施。
- 四级都消费 N6 的调研、大纲、决策、收敛动作；深度可减，动作不可无。
- mini-task 独立路线退役；入口评估函数迁入 `make-decision` 并改名；历史 `mini_task.*` 审查身份
  按用户选择直接删除（明确承担历史校验可能断的后果）。
- 驾驶舱（answer-as-page）普通/复杂/规划使用；小改动不建页，作为具名例外。

## Considered Options

- **沿用 build-code 轻档**：改动小，但用户明确不要阶段流转。
- **新增一个轻量 stage**：宪法禁止新增 stage。
- **轻档只在 make-decision 里写文字、不产材料**：无法满足文件流转与审查材料。
- **单阶段内组合三个后续阶段的高质量核心**（选择）：减少阶段切换，但把材料、审查身份、
  收口与阶段事实的复杂度集中到一个阶段。

## 三项判据

1. **难以反转**：真——一旦 stage 语义、审查身份、材料边界与收口路径按此实现，回退会牵动
   运行时、测试与历史审查身份。
2. **无背景会意外**：真——读者会问「为什么定方向阶段在写代码」「为什么审查记录在 make-decision」。
3. **存在真实取舍**：真——用「单阶段变大、材料边界被覆盖、审查身份要放宽」换「无阶段流转、交付更快」。

## Consequences

- 材料边界覆盖 N6 的「只许 decision-log」：轻档可写 spec/Phase，需在材料合同与验收显式登记。
- 审查身份放宽：允许 make-decision 的实现审；不改 build-code 质量门槛；历史 mini 枚举按用户选择删除，
  历史审查文件可能无法再校验，作为已接受的后果记录。
- 阶段事实仍只有一行 make-decision；不伪造 build-code/verify-code。
- 单阶段收口需参数化确认 stage、接 stage-closeout、PR 正文读 spec。
- 小改动不建驾驶舱页，是「每类都能用」的具名例外，必须在验收里写清。
- N6 未交付前不得实施或最终验收；N6 合入后按 N6→N8 串行读回。

---

## 变更记录（2026-12-06）：本 ADR 的「小改动不做独立审」已被需求 5 覆盖

### 事实

本 ADR 的 Decision 段写着：

> 小改动/普通流程在阶段内产 spec 与 1–2 个 Phase，确认后实施、跑目标测试；
> 普通再做一次整次实施的代码审（材料与 provider 同 build-code）；
> **小改动不做独立审**，用目标测试＋真实 diff 与声明写集比对。

任务 `workflowhub-small-flow-phase-pipeline-20261204` 的需求 5 明确要求：

> 保证开发质量和普通任务一样高。

据此，该任务的 `AC-QUAL-004` 把**环 9（独立审查）改成 `required` 并计入分母**，
九处免审逐字句全部清除。

### 后果：两处冲突，一处已解，一处未解

**已解**：需求 5 是用户明示的要求，本 ADR 的状态是 `proposed`（**从未最终确认**），
所以它不是需要推翻的既成决定。按需求 5 执行、不再保留「小改动不做独立审」是对的。

**未解（记作 F4）**：机制层面还有一条真矛盾——

- `runtime/task/final-chain.mjs:7` 把 small 的环 9 读成 `required`，且
  `:231` 对非 normal 档要求 `final === true && phase_reviews_verified === true`；
- 而 `phase_reviews_verified` 只从 `-build-code-phase-pN.json` 数（`final-chain-runner.mjs:564-566`、`:627`），
  每个 Phase 都要真；
- 而审查记录器录 Phase 审查前要求**先有该 Phase 的 build-code 行**
  （`stage-runtime.mjs:2507-2516` 与 `:2620-2630` 两次 `REVIEW_PHASE_ROW_MISSING`）；
- 而轻档「只写 make-decision 一行阶段事实；不写 build-code 阶段行」
  （`workflows/make-decision/flows/small/SKILL.md:38`）。

→ **多 Phase 小改动的逐 Phase 审查永远发不出来 → 环 9 恒 `unavailable` → 收口恒不可用。**

### 三条待选路（需 AC owner 定，本记录不预选）

| 方案 | 做法 | 代价 |
| --- | --- | --- |
| A | 给环 9 加 make-decision 兼容读取路径 | 动四层机器；轻档无 Phase 游标导致 diff 范围只能记未知；新增第二套审查身份；要改 AC-QUAL-004 证据定义 |
| B | 允许轻档每 Phase 写 build-code 行 | 与本 ADR 原 Decision 的「只在 make-decision 内完成」冲突（但本 ADR 已 `proposed`）；状态投影与升级读数要重算；**零新增读取路径，与普通档同源** |
| C | small 环 9 只要求一份整实现终末审查，去掉 `phase_reviews_verified` | 最便宜最弱；逐 Phase 审查证据退出收口，与需求 5「质量一样高」相抵；仍要改 AC-QUAL-004 通过条件 |

**本记录只固化事实与代价，不替 owner 选路。**
未定档前，不得把「环 9 已收口」写进任何完成声明。

---

## F4 处置记录（2026-12-18，PR-5）

PR-5 按上表 **Option B** 处置：允许小改动每个 Phase 复用既有 `materials.md#small-write` 入口（`stage-runtime run --action=execute --stage=build-code`，输入 `phase_progress: {phase_id, task_id}`）写入本 Phase 的 `build-code` 游标行，实施前与记录本 Phase 审查前该行须在 `facts.jsonl` 可读。
小改动仍在 `make-decision` 内交付，不另跑 build-code 阶段；环 9 继续读既有 `-build-code-phase-pN.json` 路径，零新增审查读取路径，未写游标行的 Phase 仍以 `REVIEW_PHASE_ROW_MISSING` 拒绝。
本条取代原 Consequences 的「阶段事实仍只有一行 make-decision；不写 build-code 阶段行」对小改动逐 Phase 游标的限制；Option A 与 Option C 未采用。
