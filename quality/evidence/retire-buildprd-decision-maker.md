# build-prd 工作流退役证据

- 日期：2026-12-15（Asia/Shanghai）
- 范围：**仅退役 `workflows/build-prd`**。按用户口径，`decision-maker`、`phase-maker` 与任何条件技能不退役，本次未改动其目录、登记或正文。
- 状态：在主仓工作树完成，未提交、未推送；main 历史未改。
- 原件：本报告由本次执行者在工作树生成；引用产物均为当前工作树字节。

## 一、退役清单

| 原路径 | 现路径 | 说明 |
| --- | --- | --- |
| `workflows/build-prd/SKILL.md` | `skills/legacy/2026-12-14-original/workflows/retired/build-prd/SKILL.md` | 原字节归档 |
| `workflows/build-prd/skill-deps.yaml` | `skills/legacy/2026-12-14-original/workflows/retired/build-prd/skill-deps.yaml` | 原字节归档 |
| `workflows/build-prd/steps.json` | `skills/legacy/2026-12-14-original/workflows/retired/build-prd/steps.json` | 原字节归档 |

`skills/legacy/2026-12-14-original/manifest.json` 的 `workflows[build-prd]` 追加 `retired: true`、`retired_date: 2026-12-15`、`retired_archived_path`、`retained_active: false` 与三份文件 sha256；`replaced_by: null`（规划路线已并入 make-decision planning flow，不声称同形直接替换）。

## 二、引用改动

### 登记与导航

- `skills/catalog.yaml`：删除所有 `used_by_stages` 中的 `build-prd`；`spec-prd` 改记 `[make-decision]`，`task-maker` 改记 `[]`（仍保留，作为规划任务审查与历史材料口径）；同步 `spec-prd`/`spec-task`/`task-maker` 的 purpose 与 update_policy 中“build-prd 唯一/在役 consumer”的表述；重命名两个带 `prd` 的 YAML 锚。
- `skills/reuse-registry.md`：阶段入口表删除 build-prd，在“已退役入口”追加 build-prd 行；task-maker 的用途描述去掉在役 build-prd 入口。
- `docs/architecture/move-map.json`：删除 `workflows/build-prd/{SKILL.md,skill-deps.yaml,steps.json}` 三个活动条目与引用字段；更新 `portable-workflow-run`、`step-consumer-design`、`spec-prd`、`stage-handoff`、`task-maker`、`spec-task`、`project-norm-init` 等条目的 build-prd consumer 表述；删除已退役 e2e 测试条目。`skills/wh-review/contracts/build-prd.md` 历史入口与 build_prd 审查身份条目保留。
- `repo-skills.manifest.json`：用 `node tools/cli/build-skill-manifests.mjs` 重生成。
- `AGENTS.md`、`README.md`、`GLOSSARY.md`、`docs/delivery-closeout-charter.md`、`workflows/make-decision/step-consumer-design.md`：改为当前三个 workflow；GLOSSARY 保留旧词名并注明 2026-12-15 退役；step-consumer-design 删除 build-prd 6 步一节并把总数 72 改为 66。

### 运行面

- `runtime/stage/stage-registry.mjs`：`STAGE` 与 `WORKFLOW_STAGES` 移除 build-prd；新增被动常量 `RETIRED_STAGE_BUILD_PRD`。
- `runtime/stage/stage-context.mjs`：`bootstrapStage` 仅在显式 `allowRetiredReview` 时允许 build-prd 的审查上下文；其余调用按未知阶段拒绝。
- `tools/cli/stage-runtime.mjs`：不再接受 stage=build-prd 的 status/run/artifact 等入口；删除 portable run/status/doctor 与 `prd` artifact 分支；保留 `review --action=record --stage=build-prd`（规划任务审查身份）并在该命令显式传入 `allowRetiredReview`。
- `runtime/task/portable-workflow-run.mjs`：删除 build-prd 写入器与 terminal/status 投影；保留 `loadPortableWorkflowManifest`、`validateStepResults`、`validateStepResultEvidence`、`stateForStepResults` 供当前 final-chain 校验。默认 workflow 参数已删除，调用方必须显式传入当前 workflow。
- `runtime/task/final-chain-runner.mjs`／`final-chain.mjs`：历史 build-prd terminal 只读并只记为 limit，不再加入当前阶段分母/步骤；build-prd 步骤不再进入当前 workflow 候选。
- `runtime/distribution/skill-bundle-release.mjs` 与 `runtime/schemas/skill-bundle.schema.json`：移除 build-prd portable workflow 必需声明与 build-prd 常量约束；发布包 `portable_workflows` 为空数组；旧声明仍可由通用校验读取。
- `tools/cli/check-stage-steps.mjs`：删除 build-prd 指定步骤映射与 build-prd 第 4 步 PRD card 投影（相应旧测试退役）。
- `tools/cli/check-skill-consistency.mjs`：build_prd 审查合同的 required_skills 只作为审查身份校验，不计入当前 workflow 的 `used_by_stages` 实测集合。
- `core/task-close.mjs`：规划收口的归档声明 workflow 改为 `make-decision`；历史 build-prd 事实仍可被动读为 close confirmation stage。
- `runtime/interface/safe-write.mjs`、`tools/cli/run-checks.mjs`、`tools/cli/measure-main-agent-cost.mjs`、`runtime/task/task-store.mjs`：删除或收窄已无活动的 build-prd 分支/注释。
- `docs/contracts/card-01-stage-material-interface.md`：改记 build-prd portable 分支退役与历史只读边界。
- `skills/unit-kernel/scripts/check-unit-kernel.mjs`、`skills/stage-handoff/references/workflow-consumers.md`、`skills/task-maker/SKILL.md`、`docs/ui-frontend-capabilities.md`：清理失效的活动路径引用或改指 legacy 历史件。

### 保留的 build-prd 身份

- `stage=build-prd`、`review_kind=build_prd` 的**规划任务审查身份**继续存在：`review-policy`、`stage-materials`/schema、`precheck`、`wh-review` 的 `task-maker` 合同与运行时 `review --action=record` 均未删除；这是 make-decision planning flow 当前仍使用的审查入口，不属于被退役的 workflow 执行面。
- `workflows/build-prd/*` 已不存在；活动登记、portable 包、CLI workflow stage、check-stage-steps 阶段清单与构建包均不再把它当现役 workflow。

## 三、测试读数

### 结构与清单

- `node tools/cli/verify-structure.mjs` → `结构验收 PASS...`，exit 0。
- `node tools/cli/build-skill-manifests.mjs --check` → `manifest check passed: 57 repository skills, 5 external entries`，exit 0。

### 定向 Vitest（当前工作树）

- `npx --no-install vitest run tests/contract/build-prd-retirement.test.mjs tests/contract/build-prd-review-contract.test.mjs tests/contract/p26-planning-save-gate.test.mjs tests/contract/planning-step-gates.test.mjs tests/contract/delivery-closeout-charter-contract.test.mjs` → **5 files / 78 tests passed**。
- `tests/contract/build-prd-retirement.test.mjs` 新增 6 条退役契约检查：工作流目录消失、legacy manifest sha 绑定、运行入口拒绝、portable 包空声明、review 身份仍可解析、登记清理。
- 质量文档/阶段清单相关旧测试已按当前阶段集合更新（`check-stage-steps`、`stage-registry`、`stage-mechanism`、`stage-id-removal`、`phase-index-write-authority`、`stage-closeout-*`、`p4-*`、`four-skill-wiring`、`skill-usage-negative`、`n2-skill-catalog-portability`、`final-chain-*`、`design-port-flow`、`p26-planning-save-gate`、`planning-step-gates`、`delivery-closeout-charter-contract`、`close-contract` 等）。

### 与 HEAD 基线比较

- 相关 node:test 套件（`n045`、`task-breakdown-wiring`、`four-skill-wiring`、`unit-kernel-wiring`、`skill-usage-negative`、`p9-step-evidence-provenance`、`p37-whole-chain-and-fix-correctness`、`phase-index-write-authority`）：HEAD 基线 **109 tests / 90 pass / 13 fail**；当前 **106 tests / 87 pass / 13 fail**。失败数持平，差异来自被退役的 build-prd 用例移除及一条测试名从“四个入口”改为“三个入口”，没有新增失败断言。
- 在已对照的相关 Vitest 批次中（`final-chain-runner`、`final-chain-negatives`、`close-contract`、`check-stage-steps`、`stage-id-removal`、`stage-registry`、`c09-family-distribution`、`design-source-extraction-wiring`、`light-close-confirm`、`wh-review-public-entry-and-ref-resolution`、`ui-stage-review`、`host-independence`、`n10-source-registry`、`review-materials-contract`、`ocr-delegation-route`、`terminal-chain` 等），与 HEAD 基线比较没有新增失败集合；`design-port-flow` 从基线 5 fail 降为 3 fail，`knowledge-graph-stage-wiring` 从 3 降为 2，`unit-reflection-wiring` 从 4 降为 2。
- 仍有既有失败（与本次退役无关，基线同样失败），例如 `close-contract` 的 `delivery.final_report_ref` 系列、`ui-stage-review` 的缺失检查器文本、`host-independence` 缺少外部 bundle、`ocr-delegation-route`/`wh-review-public` 的既有路由断言、`n2` 的既有活跃技能 frontmatter 断言等。本次没有把它们记为通过，也没有通过放宽断言来换取绿色。

### 已退役的测试文件

删除的测试只覆盖被退役 build-prd 执行面：
- `tests/contract/portable-workflow-run.test.mjs`
- `tests/contract/prd-sectional-review.test.mjs`
- `tests/contract/ui-stage-build-prd.test.mjs`
- `tests/e2e/card-10-current-consumer-e2e.test.mjs`
- `tests/e2e/card-10-current-contract-e2e.test.mjs`
- `tests/integration/card-01-dual-journey.test.mjs`

其退休边界由新增 `tests/contract/build-prd-retirement.test.mjs` 覆盖；其余测试只删去 build-prd 专属断言/用例，保留共用检查。

## 四、未闭合与边界

1. **未提交、未 push**；以上均为工作树改动，等 lead 决定提交/合并。
2. **没有运行全量测试套件**；上述结论限于实际执行过的相关套件及 HEAD 基线对比。仓库在 HEAD 已有多个既有红测试，本次没有全部修复。
3. **历史验收脚本仍含旧测试名**：`tests/acceptance/build-prd-current.mjs`、`tests/acceptance/card-01-current.mjs` 等历史 CARD-01 记录仍引用已删的 portable 测试文件。它们不是当前 `*.test.mjs` 套件，且属于既有验收记录；本次保留为历史证据，不做伪造更新。若后续要重新运行这些历史脚本，需另立任务把它们迁到新的退休契约。
4. **技能正文中的历史/条件表述保留**：`spec-prd`、`task-maker`、`spec-task`、`unit-kernel`、`build-plan` 等正文仍保留旧 build-prd 同稿/审查语境的说明；关键的现役路径引用已改指 legacy 或删除，任务卡与规划审查仍需要其中部分口径。没有把全部历史语境清空。
5. **phase-maker 结论**：仍被 `workflows/build-plan` 与 make-decision 规划审查/拆卡路线实名使用，保留现役；不退役。
6. **decision-maker 结论**：按用户口径保留现役；本次未改其文件与登记。
7. **build_prd 审查身份**：保留 `stage=build-prd` 的审查上下文能力（仅 `review --action=record`），它用于规划任务审查；若未来也退役该审查身份，应另立变更处理 `review-policy`、`stage-materials`、`precheck`、`wh-review` 合同与相关测试。
