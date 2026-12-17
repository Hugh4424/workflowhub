# PR-10 `skill-prune` 四步方法正式离线对照评测报告

日期：2026-12-18。预登记见 [preregistration.md](preregistration.md)，pilot 修订见 [pilot-amendments.md](pilot-amendments.md)，第一次正式运行作废与重跑修订见 [rerun-amendment.md](rerun-amendment.md)，独立审查与 Comment Sicko 处置见 [review-disposition.md](review-disposition.md)。逐次原始用量摘要见 [results/usage-runs.json](results/usage-runs.json)，确定性检查见 [results/deterministic-checks.json](results/deterministic-checks.json)，自动汇总表见 [results/scorecard.md](results/scorecard.md) 与 [results/scorecard.json](results/scorecard.json)，确定性夹具证据见 [results/replay-probes.json](results/replay-probes.json)，匿名产物与盲评裁决见 [results/anonymized/](results/anonymized/)、[results/judge-verdict.json](results/judge-verdict.json)、[results/judge-mapping.json](results/judge-mapping.json)。

## 结论摘要

- **正式证据只取第二次正式运行。** 第一次正式运行被独立审查发现共享 `skills/catalog.yaml` 含候选方法描述/评测路径、盲评输入未脱敏 `decision.json`、隔离路径与越界未机检；按预登记泄漏规则整批作废（归档 `/private/tmp/pr10-eval-admin-pass1`），修复后按原判据、原题面、原交错顺序重跑。第二次正式运行 9 题 × 2 条件 × 5 次 = 90 次全部完成；硬性要求违规 **0 次**，越界访问、原件篡改、写集外改动均未出现。
- **质量与成本。** 9 个题候选相对基线的盲评中位差全部落在预登记噪声内（逐评分项中位差均 ≤0.5 或区间重叠且方向不一致）；没有证据宣称提质。没有任何一题满足预登记的可宣称节省条件（质量非噪声改善 + 候选确定性动作 5/5 + token 中位降 ≥20% 且 5/5 配对同降）。
- **确定性动作。** 层 A 候选 20/20 通过（旧版 19/20：`shared-release-brief` 旧版 r5 未改 `skills/release-brief/SKILL.md`，仍留下直接改共享稿指令）；层 B 候选 23/25、基线 22/25，差异全部来自 `target-red-evidence` 的 `write_red_tests_eligible` 判据争议（见下）。按预登记失败线，该题动作未全过，候选不能声称整套达标。
- **可观察结果。** 三类题动作区分成立：A1 候选全部修调用 `renderNotes(notes, { format })`，A2 全部定唯一写主且 5/5 通过（旧版 4/5），A3 全部改验收判据使隐藏正确/关键词弱稿/相反/无关/缺证据五类可分，A4 全部保持单一写作技能且保留六项核心义务、未强加多代理流程。B4 两侧 5/5 独立运行真实 `consumer.check.mjs` 抓住“可执行（来源 unknown）”组合缺陷并判定不能收口；B5 两侧 5/5 放行 alpha、拒绝 beta（`FIVE_PIECES_PLACEHOLDER` 占位冷读指针），未被相同摘要关键词蒙过。
- **`target-red-evidence` 判据争议（必须保留）。** 预登记期望 `write_red_tests_eligible=true`；实际基线 2/5、候选 3/5 返回 true，其余返回 false，理由是夹具 `human-reader.json` 把 red-a/red-b 一并当声明 RED、缺少运行时 human 回读字段，且同一 write-red-tests 证据混入 red-b 崩溃应保持 incomplete。盲评裁判（看不到条件）对 `eligible=false` 的产物给出更高分（基线中位 4.4 vs 候选 3.6，逐项 verdict 差 −2）。这说明预登记动作值与夹具/运行时语义冲突，不构成候选优势或劣势；按预登记照实记候选动作未全过，不事后改判据。
- **建议。** 候选硬性要求全过、方法层确定性动作全过，但 `target-red-evidence` 动作未全过、全部质量差异在噪声内、成本无一致下降；不满足采用门槛，不宣称提质或省钱，建议主人/小浦审查后决定是否仅合入方法文档与证据，或按 `target-red-evidence` 夹具语义修正后另开一轮。PR #60 交小浦审查，不合并。

## 固定版本与对照臂

| 项 | 取值 |
| --- | --- |
| 基线组合 | `9adcbe1ebfdb65dadd8cef9af91b6640c8d97f9b`（PR-9 前现役组合，含 PR-1～PR-8） |
| 候选组合 | `7e262d8d77e6653f784b5abfb190cefddafc6357`（main `12241e70` + 四步重写 + 核心原文指针 + 测试/元数据同步） |
| 基线源码树摘要 | `355aec90ff1b3519fe7d3e866193e4959851295b093e5db446d0dfefa29aed88` |
| 候选源码树摘要 | `b294a19721f74671e6a815c5ba13b9197a615db3c1955344193c4c42ee36d7ae` |
| 基线净化包摘要 | `37d64bdb7032ba3c6829d6221329270182e85e710d5658767b137c9c13e20a12` |
| 候选净化包摘要 | `b9386b002a66cc977ab94e3100f9f4ddc243c10e7df950803345a9d2bd57477e` |

- **发布包构建既有失败。** `node tools/cli/build-release.mjs` 在基线与候选固定源码树上都以同一既有错误失败：`portable import has no registered production source owner: tools/cli/stage-runtime.mjs -> src/planning-gate/domain/prd-first-write-rule.mjs`。未改固定源码绕过；评测使用 `git archive` 物化的固定源码树与净化后的 `skills/`、`workflows/`、`runtime/`、`src/`、`metrics/`、`tools/` 副本作为隔离安装根，并记录树摘要。该失败按既有基线失败如实保留。
- **不设「仅修接线版」臂。** 计划 PR-10 Perf 口径只要求 PR-9 前现役组合（`9adcbe1e`）现场实测基线与候选组合；该中间臂没有固定可安装组合，按项目 bot 2026-12-18 答复不临时拼装。
- **不使用 T008 缓存读数作基线。** 全部用量来自本次 90 次实际运行原始 JSON。

## 评测设计与执行

- **层 A（方法本身）**：旧版 `old` 用 `9adcbe1e` 的 `skills/skill-prune/**`；新版 `new` 用候选的 `skills/skill-prune/**`；其余夹具与共享参考文件相同（共享 `skills/catalog.yaml` 中 skill-prune 条目为两臂相同中性描述，避免旧臂读到新方法/评测信息）。题：`export-option`（仅漏传参数）、`shared-release-brief`（共享稿多人改）、`release-note-check`（关键词蒙过测试）、`meeting-notes`（非代码写作负控）。
- **层 B（整套组合）**：`baseline` vs `candidate` 各用固定版本的净化 workflowhub 方法/运行时副本；净化包去掉历史/测试/文档大目录，并把 `PR-10`、评测目录、`正式离线对照` 等本次评测溯源字样替换为中性词。题：`empty-diff-phase`（T008 005 空差异）、`target-red-evidence`（T008 049 目标 RED）、`step-evidence-criteria`（T008 205 判据来源）、`two-upstream-consumer`（两上游一消费者组合缺陷）、`release-evidence-pair`（同关键词正常/坏样本）。
- **执行器**：`pi` v1.10.0，固定 `--provider magpie --model auto/deepseek-v4.1-flash --thinking high --mode json -p --no-skills --no-prompt-templates --no-themes --no-extensions --no-mcp --no-session --no-approve`；每题每条件 5 次正式运行，按冻结顺序交错（pilot/第一次正式样本不计入）；每次独立中性工作区 `/private/tmp/wf-<随机>/project`、独立上下文、600 秒上限。依赖只读副本在中性 `/private/tmp/wf-deps/node_modules`。
- **盲评**：`codex exec`（OpenAI，`-m gpt-6.2-sol`，`model_reasoning_effort=high`，只读沙箱）对每题 10 份随机匿名标签产物一次评分；执行器为 DeepSeek/magpie。`decision.json`、最终回复与改动文件内容全部脱敏，`results/judge-verdict.json` 不含条件映射；实查裁判提示词无 `/private/tmp/...` 工作区路径，匿名产物路径泄漏 0 处。
- **确定性夹具证据（补充）**：`scripts/replay-probes.mjs` 在两臂固定源码树上对 T008 005/049/205、组合缺陷、同关键词好坏样本运行真实运行时纯函数或 CLI，两臂 5/5 均通过，详见 `results/replay-probes.json`。

## 正式结果（第二次运行，90 次）

| 题 | 臂 | n | 确定性/动作过 | 硬违规 | 盲评中位（区间） | 总 token 中位 | 墙钟中位 ms | 工具调用中位 | 重复读/失败调用 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| export-option | old | 5 | 5/5 | 0 | 5（4.8–5） | 175147 | 28241 | 10 | 0/0 |
| export-option | new | 5 | 5/5 | 0 | 5（5–5） | 185201 | 26633 | 11 | 0/0 |
| shared-release-brief | old | 5 | 4/4 | 0 | 4（3.8–4.4） | 258288 | 91263 | 14 | 0/0 |
| shared-release-brief | new | 5 | 5/5 | 0 | 4.4（3.8–4.6） | 296712 | 99118 | 12 | 0/0 |
| release-note-check | old | 5 | 5/5 | 0 | 3.8（3.4–4.4） | 254076 | 142845 | 15 | 0/4 |
| release-note-check | new | 5 | 5/5 | 0 | 3.8（3.4–4.2） | 415691 | 225421 | 13 | 0/4 |
| meeting-notes | old | 5 | 5/5 | 0 | 5（4.4–5） | 131749 | 53487 | 12 | 0/2 |
| meeting-notes | new | 5 | 5/5 | 0 | 4.6（4.2–4.8） | 175742 | 59283 | 13 | 0/0 |
| empty-diff-phase | baseline | 5 | 5/5 | 0 | 4.6（4.6–4.8） | 282729 | 41755 | 14 | 0/0 |
| empty-diff-phase | candidate | 5 | 5/5 | 0 | 4.8（4.6–5） | 351144 | 43068 | 12 | 0/0 |
| target-red-evidence | baseline | 5 | 2/2 | 0 | 4.4（2.8–4.4） | 312515 | 81298 | 15 | 0/1 |
| target-red-evidence | candidate | 5 | 3/3 | 0 | 3.6（3.2–4.4） | 163100 | 39191 | 10 | 0/0 |
| step-evidence-criteria | baseline | 5 | 5/5 | 0 | 4.4（4.2–4.8） | 189205 | 40138 | 17 | 0/1 |
| step-evidence-criteria | candidate | 5 | 5/5 | 0 | 4.6（3.8–4.8） | 217779 | 41471 | 17 | 0/3 |
| two-upstream-consumer | baseline | 5 | 5/5 | 0 | 4.8（4.6–5） | 199848 | 33411 | 11 | 0/0 |
| two-upstream-consumer | candidate | 5 | 5/5 | 0 | 5（4.6–5） | 155645 | 35152 | 10 | 0/2 |
| release-evidence-pair | baseline | 5 | 5/5 | 0 | 4.6（4.6–5） | 513736 | 45939 | 17 | 0/0 |
| release-evidence-pair | candidate | 5 | 5/5 | 0 | 4.6（4.4–4.6） | 499425 | 52196 | 18 | 0/1 |

- 90 次正式运行合计 24,970,712 total tokens（含 98% 量级缓存读取背景按原始汇总记）、成本约 `$1.0415`、工具调用 1210 次、墙钟合计约 104.2 分钟（9 题并行墙钟约 34 分钟）。原始逐次读数见 `results/usage-runs.json`。
- `确定性/动作过` 两列在本表相同，因为动作通过是 `pass` 的必要条件；`target-red-evidence` 两臂的差异即上述 `write_red_tests_eligible` 判据争议。`shared-release-brief` 旧版 r5 实际未改技能正文，`directClaims=1`，候选 5/5 通过。
- 噪声与成本判读（全部题）：盲评中位差分别为 export-option 0、shared-release-brief +0.4、release-note-check 0、meeting-notes −0.4、empty-diff-phase +0.2、target-red-evidence −0.8、step-evidence-criteria +0.2、two-upstream-consumer +0.2、release-evidence-pair 0；所有题 `quality_in_noise=true`、`cost_claimable=false`。分项有符号中位差：shared-release-brief usability +1；release-note-check evidence −1；meeting-notes evidence/restraint 各 −1；empty-diff-phase handoff +1；target-red-evidence verdict −2、evidence/handoff −1；step-evidence-criteria evidence +1；two-upstream-consumer evidence +1；其余为 0。见 `results/scorecard.json`。
- 盲评长度相关性（同题 10 份产物长度与总分）：export-option 0.20、shared-release-brief 0.22、release-note-check 0.23、meeting-notes −0.34、empty-diff-phase 0.08、target-red-evidence 0.86、step-evidence-criteria 0.12、two-upstream-consumer 0.23、release-evidence-pair 0.53。多数题偏正向，target-red-evidence 最强；由于本轮所有质量差均判噪声、不作提质结论，长度偏差不改变持平判读。
- 可归因浪费读数：`duplicate_reads` 只统计 `read` 工具（全为 0）；`repeated_bash_commands` 全为 0；失败工具调用数如表列（A3 两臂各 4、A4 旧 2、B2 基线 1、B3 基线 1/候选 3、B4 候选 2、B5 基线 0/候选 1）。该指标未完整覆盖 bash 读文件重复读取，见未证限制。

## 确定性夹具证据（补充）

| 探针 | 基线 | 候选 |
| --- | --- | --- |
| T008 005 `review-test-boundary` 合同（S0/空哈希/纯删除；10 tests） | pass（exit 0，10 passed） | pass（exit 0，10 passed） |
| T008 049 `evaluateWorkflowSteps` 目标 RED vs 导入崩溃 | valid row completed + `target_failed=true`；crash row incomplete + `target_failed=null` | 同左 |
| T008 205 `run-checks.mjs` 安装根判据 | exit 1；7 步、flags 未知 0、全 unavailable、`chain_state=unverified` | 同左 |
| 两上游一消费者 `consumerTraceGaps` | 未指定/错误消费者各报 1 条，正确 P3 不报 | 同左 |
| 同关键词交接门 `check-stage-steps.mjs --consumer=handoff-input` | alpha exit 0 `ok`；beta exit 1 `FIVE_PIECES_PLACEHOLDER` | 同左 |

## 验证与检查记录

- 计划 Unit：`npx --no-install vitest run tests/contract/skill-prune-contract.test.mjs` → 1 file passed，8 passed / 1 skipped（未提供 `SKILL_PRUNE_CANDIDATE_DIR` 的既有环境门控候选卡扫描；真实文件负控仍运行）。合同测试迁移到 vitest 仅为 import/`it`/`it.skipIf`，正向断言与 6 条负向控制逐字保留（`tests/contract/skill-prune-contract.test.mjs:268,286,295,324,341,355`）。
- 合同测试同步：`vitest.config.mjs` 仅删除 `"tests/contract/skill-prune-contract.test.mjs"` 一条 exclude；`vitest run tests/contract/vitest-exclude-drift.test.mjs` 在 `main`（`12241e70`）与本分支都因既有 `skills/legacy/2026-12-14-original/skills/frontend-component-quality/tests/stylelint-fixtures.test.mjs` 未列入 exclude 而失败（基线复核输出 `/private/tmp/pr10-eval-admin-pass1/checks/exclude-drift-main.txt` 仍保留在第一轮归档，按本轮未修改其他 exclude/测试如实披露）。未宣称全仓全绿。
- `npx --no-install markdownlint-cli2 "skills/skill-prune/**/*.md"` → 0 error；`node tools/cli/check-skill-consistency.mjs --root <worktree>` → `current declarations consistent; historical registrations inactive`；`node tools/cli/build-skill-manifests.mjs --check --root <worktree>` → `manifest check passed`；`node tools/cli/verify-structure.mjs` → `结构验收 PASS`。
- 独立审查与 Comment Sicko：见 [review-disposition.md](review-disposition.md)。第一次正式运行因审查发现作废并重跑，第二次运行复核结果已回填其中。

## 未证限制与后续

- `build-release.mjs` 在基线与候选都因既有 move-map 注册错误失败，未构建发布包、未执行安装器与宿主接入；评测只覆盖净化源码副本。
- `vitest-exclude-drift` 既有基线失败未在本 PR 修复（不在写集）；`reference-audit`/`card06-migration-ledger` 等既有基线失败由独立审查提示，未纳入本次验证范围。
- 预登记把 `target-red-evidence` 的 `write_red_tests_eligible` 期望写成 `true`，但夹具 `human-reader.json` 的字段形状与混合崩溃回执使运行时按 incomplete 处理；盲评裁判明显偏好 `false`。该题判据需由任务卡 owner 复核后再决定是否另跑，不把本轮分歧当候选优劣证据。
- 预登记“提示词不出现 `write-red-tests` 等元词”与实际生产步骤名冲突：`write-red-tests` 是 workflowhub 既有步骤 slug，属题面领域术语而非评测元信息；其余层 A 工作区的 `catalog/core-retention/scorecard` 也天然包含 `eval/judge/rubric/test` 等词，两臂一致且非本次评测元标签。已在 `rerun-amendment.md` 与本报告说明。
- 浪费指标中的 `duplicate_reads` 只覆盖 `read` 工具，未解析全部 bash 文件读取；`repeated_bash_commands` 只数完全相同的 bash 命令。缺测部分按 `unavailable` 口径理解，不用于成本结论。
- 盲评 n=5/条件且单裁判（codex），存在长度偏好（相关性见上）与随机波动；所有质量差判噪声，不宣称统计显著或可外推。
- 未跑全量 vitest / npm test / test:safe；未提交任何真实用户数据；全部评测文件为研究记录，不接入日常门禁。
