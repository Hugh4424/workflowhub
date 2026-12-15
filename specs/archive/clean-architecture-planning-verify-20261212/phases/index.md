# Phase 索引

> 编号映射（本表与全部 Phase 卡共用一行公式）：**设计包 n = Phase P(n+20)**，n=1…20。`quality/evidence/converge/P<n>/`、`breakdown` 的 `## P<n>` 节用**设计包号**；本表、`phases/P*.md` 文件名、`quality/evidence/build-code/P<n>/` 用 **Phase 号**。两套号不可互换：写「包 4」时指的是 Phase P24，写「P4」时必须是 Phase P4（本任务只有 P1 是真实 Phase）。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-skill-prune.md` | `这一 Phase 交出什么？` | `skills/skill-prune/SKILL.md`；`skills/skill-prune/references/inventory.md`；`skills/skill-prune/references/scorecard.md`；`skills/skill-prune/skill-bundle.json`；`skills/catalog.yaml`；`repo-skills.manifest.json`；`docs/architecture/move-map.json`；`skills/reuse-registry.md`；`tests/contract/skill-prune-contract.test.mjs` | `none` | `G 组收口人（主会话）` |
| `P21` | `phases/P21-capability-proof.md` | `能力可证` | `workflows/make-decision/flows/planning/SKILL.md`；`workflows/make-decision/flows/planning/steps.json`；`quality/evidence/research/`；`quality/evidence/verify/`；`quality/tests/` | `none` | `主会话（P1 收口与 spec 并入）＋P24（同 SKILL 后写者）` |
| `P22` | `phases/P22-requirement-handoff.md` | `需求可接手` | `skills/decision-log/templates/decision-log-template-v2.md`；`skills/decision-log/SKILL.md`；`skills/task-breakdown/SKILL.md` | `none` | `P24（第 2 步门）、P29（交接包第④类）、P28（正文补丁）、task-breakdown 使用者` |
| `P23` | `phases/P23-gate-enforcement-and-boundary.md` | `这一 Phase 交出什么？` | `docs/architecture/move-map.json`；`package.json`；`tests/contract/p3-gate-wiring.test.mjs`；`tests/contract/p3-boundary-negatives.test.mjs` | `none` | `build-code 执行者与独立验收读者；主会话合并 spec 与 index` |
| `P24` | `phases/P24-planning-step-gates.md` | `第2–5步真门` | `tools/cli/check-stage-steps.mjs`；`tools/cli/stage-runtime.mjs`；`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`；`config/planning-gates.json`；`tests/contract/planning-step-gates.test.mjs` | `P22` | `P25 第 6–9 步作者、P26 保存入口作者、P27 回归网` |
| `P25` | `phases/P25-planning-step-gates.md` | `第6–9步真门` | `tools/cli/stage-runtime.mjs`；`runtime/interface/human-confirm.mjs`；`skills/decision-maker/scripts/dispatch.mjs`；`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`；`tests/contract/p25-planning-step-gates.test.mjs` | `P24` | `P27 回归网作者；主会话（spec 单写主）` |
| `P26` | `phases/P26-planning-save-and-confirm.md` | `这一 Phase 交出什么？` | `tools/cli/stage-runtime.mjs`；`workflows/make-decision/flows/planning/SKILL.md`；`workflows/build-prd/SKILL.md`；`tests/contract/p26-planning-save-gate.test.mjs` | `P24`、`P25` | `P27 回归网作者；主会话（spec 单写主，兼 P24 卡协调）` |
| `P27` | `phases/P27-gate-removal-net.md` | `门在不在` | `tests/support/gate-removal.mjs`；`tests/support/gate-removal-rows.json`；`tests/contract/make-decision-flows.test.mjs` | `P24`、`P25`、`P26` | `P31 基线作者、主会话、下一位改这四个测试文件的作者` |
| `P28` | `phases/P28-ten-clause-closeout.md` | `十处口径` | `workflows/make-decision/SKILL.md`；`specs/acceptance/`；`tests/contract/` | `P21`、`P24`、`P25`、`P27` | `run-phase、P36（同文件后写者）、P37（acceptance 后写者）、P29（④/⑥ 共写者）、独立验收读者` |
| `P29` | `phases/P29-requirements-discovery-gate.md` | `需求发现闸` | `tools/cli/check-stage-steps.mjs`；`skills/task-breakdown/`；`workflows/make-decision/`；`tests/contract/` | `P22`、`P24` | `主会话（spec 并入与索引行）、P27（回归网）、P30（第 3 步复用）` |
| `P30` | `phases/P30-solution-gate-and-research-quality.md` | `两个门各管各` | `tools/cli/check-stage-steps.mjs`；`tools/cli/stage-runtime.mjs`；`skills/solution-research/`；`skills/decision-maker/scripts/dispatch.mjs`；`tests/contract/` | `P24`、`P25`、`P26`、`P29` | `P27 回归网、P31 基线、主会话（并入 spec 与索引行）` |
| `P31` | `phases/P31-red-baseline-and-p0-closeout.md` | `基线可机判` | `tests/contract/host-chain-supply.contract.test.mjs`；`tests/contract/task-breakdown-requirements-handoff.test.mjs`；`tests/support/`；`quality/evidence/` | `none` | `P27 回归网、主会话（decision-log 并入）、下一任务执行者` |
| `P32` | `phases/P32-five-deferred-products.md` | `五件延后产物` | `tests/contract/legacy-choice-gate.test.mjs`；`vitest.config.mjs`；`tests/contract/four-skill-wiring.test.mjs`；`specs/archive/` | `none` | `P31（基线）；P27（回归网）；主会话（spec 单写主）` |
| `P33` | `phases/P33-skill-prune-regression-green.md` | `skill-prune 复跑` | `skills/skill-prune/`；`tests/contract/skill-prune-contract.test.mjs`；`quality/evidence/build-code/G1/` | `none` | `P40 作者、主会话（收口）、测试配置 owner（是否接线）` |
| `P34` | `phases/P34-host-pre-execute-uncovered.md` | `宿主检查点未覆盖` | 无产品代码改动（只证据与 Phase） | `none` | `P25／P26／P31 的残余风险指向；主会话（index 并入）；未来宿主插件维护者` |
| `P35` | `phases/P35-touch-module-judgment.md` | `碰模块先判` | `specs/backend/architecture.md`；`AGENTS.md`；`specs/backend/README.md` | `none` | `主会话（并入 spec 与索引；也是本 Phase 的级判者，核四条 AC 原件后决定并入）、P36 作者、后续碰模块的作者与审查者` |
| `P36` | `phases/P36-diagnostic-three-questions.md` | `诊断三问` | `workflows/make-decision/flows/planning/SKILL.md`；`skills/wh-review/contracts/unit-card.md`；`specs/acceptance/acceptance.md` | `none` | `P35 / 主会话` |
| `P37` | `phases/P37-whole-chain-and-fix-correctness.md` | `整链与改对` | `skills/spec-analyze/SKILL.md`；`specs/acceptance/acceptance.md`；`tests/contract/` | `none` | `主会话（并入 spec 与索引）、run-phase 执行者、独立测试与 build-code 终末执行者、验收域 owner` |
| `P38` | `phases/P38-checker-runtime-shared-facts.md` | `共享事实` | `specs/api/contract.md`；`tools/cli/check-stage-steps.mjs` | `P24`、`P25` | `P27 / 主会话` |
| `P39` | `phases/P39-repeated-prompts.md` | `不重复弹` | `tools/cli/run-checks.mjs`；`tests/contract/run-checks-output.test.mjs` | `none` | `主会话（并入 spec 与索引）、P32（数据层）、后续改输出面的作者与审查者` |
| `P40` | `phases/P40-skill-prune-30-files.md` | `30 份改造` | 30 份技能及其 `references/`、bundle、测试兜底（见卡 §写集） | `P33` | `G 组收口人（主会话）` |

## 热文件 → 写序（唯一总表）

写序只在本表写一份；各 Phase 卡只引用本表，不再各自复述一份。口径：**后写者开工前重读前写者当前字节**；同一文件的不同字段也算共享；冲突时后写者停手，找 lead 定先后。只列被 ≥2 个 Phase 写的文件。

| 热文件 | 写主（按写序先后） | 出处 |
| --- | --- | --- |
| `tools/cli/check-stage-steps.mjs` | P24 → P29 → P30 → P32 → P38 | P24/P29/P30/P32/P38 写入集 |
| `tools/cli/stage-runtime.mjs` | P24 → P25 → P26 → P30 | P24/P25/P26/P30 写入集 |
| `docs/architecture/move-map.json` | P1 → P23 → P24 → P29 → P30 → P32 → P37 | P1/P23/P24/P29/P30/P32/P37 写入集 |
| `workflows/make-decision/flows/planning/SKILL.md` | P21 → P24 → P25 → P26 → P32 → P36 | P21/P24/P25/P26/P32/P36 写入集 |
| `workflows/make-decision/flows/planning/steps.json` | P21 → P24 → P25 → P32 | P21/P24/P25/P32 写入集 |
| `specs/acceptance/acceptance.md` | P28 → P36 → P37 | P28/P36/P37 写入集 |
| `skills/task-breakdown/SKILL.md` | P22 → P29（P31 只受控临时写，写完按 sha 复原） | P22/P29 写入集；P31 卡 §受控临时写 |
| `skills/decision-maker/scripts/dispatch.mjs` | P24 → P25 → P30 | P24/P25/P30 写入集 |
| `runtime/interface/human-confirm.mjs` | P24 → P25 | P24/P25 写入集 |
| `skills/skill-prune/` | P1 → P33 → P40 | P1/P33/P40 写入集 |
| `tools/cli/run-checks.mjs` | 只有 P39（P39 卡声明「无跨 Phase 共享写」） | P39 写入集与 FR-P39-004 |

## 本表的读法

- **依赖**：只写真实前置 Phase；两列都不写设计包号。串行/共享文件不属于依赖，一律查上表。
- **消费者**：下游 Phase 与接手人；不列只读不写的读者。
- 修改本表或任何一列后必须复跑 `node tools/cli/run-checks.mjs --material-root <材料根> --stage=make-decision`：依赖集合与消费者字符串要与卡内机器字段逐字相等。
