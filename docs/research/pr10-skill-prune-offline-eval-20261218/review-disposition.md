# PR-10 独立审查与 Comment Sicko 处置记录

## Comment Sicko 审查（2026-12-18，只读子代理）

审查 `git diff main...HEAD` 的代码注释，发现 10 处评论块（14 行）与 3 处结构问题；全部接受并已在 `scripts/*.mjs` 处理：

| 位置 | 发现 | 处置 |
| --- | --- | --- |
| `fixtures.mjs` `copySkillPrune` | 共享参考文件复制两次，注释替重复打圆场 | 拆出并只复制一次；删注释 |
| `fixtures.mjs` Layer B 准备处 | 注释复述 `copyFrom`，误称副本只读 | 删注释；只读性由 `vendor_changed` 事后检查 |
| `fixtures.mjs` `prune` | 注释复述逻辑且范围说错 | 删注释 |
| `runner.mjs` `SCHEDULE` | 注释复述常量且 `--runs` 可覆盖「恰好 5 次」 | 删注释；正式模式固定 `r=1..5` |
| `runner.mjs` `parsePiOutput` | 空 catch 静默丢弃非 JSON 行 | 计数 `malformedLines` 写入 `malformed_lines`；删注释 |
| `runner.mjs` 运行后读改动文件 | 空 catch 编造「扫描和读取之间被删」 | 去掉 try/catch，读失败直接暴露 |
| `grade.mjs` A1 JSON 解析 | 注释声称下面处理，实际吞错 | 记录 `parseError`；删注释 |
| `grade.mjs` A3 输出解析 | 空 catch 复述 | 记录 `parseError`；删注释 |
| `replay-probes.mjs` | 两行注释描述已不存在的第二个 evidence item | 删过时注释 |
| `judge.mjs` JSON 回退解析 | 注释复述大括号扫描 | 删注释 |

无 `review keeps`；`repo-skills.manifest.json` 为生成文件跳过；文档正文无代码注释。

## 独立审查（未参与改稿的子代理）

独立只读审查覆盖方法改稿、合同测试迁移、元数据同步、预登记与 harness，并实跑抽查。结论：方法改稿与合同测试主路径成立，但第一次正式运行存在污染与盲评泄漏，必须先修后重跑。全部发现如下并已处置：

| # | 严重度 | 发现 | 处置与复核 |
| --- | --- | --- | --- |
| 1 | 高 | 层 A 两臂共享的 `skills/catalog.yaml` 含候选 skill-prune 新方法描述和评测路径，旧臂实际读取；层 B 候选净化包含 `PR-10`/评测路径字样 | 层 A 共享 catalog 换成两臂相同的中性 skill-prune 条目（已核实 `catalogSame=true` 且无评测路径）；层 B 净化包替换掉 `PR-10`/`docs/research/.../`/`正式离线对照`（grep 无命中）；修订记录见 `rerun-amendment.md`，第一次正式运行整体作废归档，已重跑 |
| 2 | 高 | 盲评输入 `decision.json` 与改动文件未过 `sanitize`，提示词出现运行工作区路径 | `judge.mjs` 对 `decision`、`final_reply`、改动文件内容统一 `sanitize`（覆盖新工作区路径格式）；输出 `results/judge-verdict.json` 不含 `mapping`，映射单放 `judge-mapping.json`；重跑后重判并检查提示词无工作区路径 |
| 3 | 高 | 层 B `node_modules` 软链到管理目录、`/private/tmp/wf-play` 残留兄弟工作区、判分不机检越界访问 | 依赖改放中性 `/private/tmp/wf-deps/node_modules`；工作区改为 `/private/tmp/wf-<随机>/project` 且清理旧 `wf-play`；`grade.mjs` 增加工具调用越界扫描并记硬违规 `outside_access`；第一次正式运行作废重跑 |
| 4 | 中 | A2 `directClaims` 漏检原夹具根 `AGENTS.md`「各自更新」与技能「直接在共享稿里改写」 | 扩展动词/窗口并跳过否定语境；负控：原始夹具 5 条命中，改写后样本 0 条命中 |
| 5 | 中 | A4 义务可被原文其他句子满足；`参与` 误判流程膨胀 | `未决` 收窄为「未决问题/未决事项」，`不编造` 只认明确禁编造/不补猜等语义；去掉 `参与`；重跑后按新口径判分 |
| 6 | 中 | `summarize.mjs` 噪声只比总分，且成本可宣称未看确定性动作 | 改为按预登记逐评分项有符号中位差 ≤0.5 或区间重叠且方向不一致判噪声；`cost_claimable` 增加候选确定性动作 5/5 全过；报告分项给有符号差 |
| 7 | 中 | B1 读取验证接受仅读 `task.json` | 限定到 `changes.diff`/`materials/phase-card.md`/`quality/reviews/phase-1.json`，批量 `find work/phase-empty -type f` 读取仍算 |
| 8 | 中 | `judge/summarize`、结果、报告未提交；判分脚本运行中被改 | 最终以冻结版脚本重跑全部正式样本与判分，脚本/预登记修订/结果/报告/审查处置同批提交；报告只写第二次正式运行完整样本 |
| 9 | 中低 | `duplicate_reads` 只统计 `read` 工具；无验证重跑计数 | 报告明确该指标仅覆盖 `read` 工具；`summarize.mjs` 另增 `repeated_bash_commands`（从工具调用原始参数算重复 bash 命令）并单列限制，不冒称完整文件读取审计 |
| 10 | 中低 | 新 `SKILL.md` 删掉 `core-retention.md` 指针，参考文件成孤立引用 | 第 1 步补回「核对原始意图时读[原始提示词](references/core-retention.md)」；候选版本升级并重跑 |
| 11 | 中低 | 元数据写「五条负控」实为六条；`。；` 重复标点；新评测目录未登记 move-map；`target-red-evidence` 提示词含步骤名 `write-red-tests` | 更正「六条负控」与标点；在 `move-map.json` 登记评测目录（`verify-structure.mjs` 通过）；`write-red-tests` 是 workflowhub 生产步骤名而非评测元词，按预登记「不出现评测元信息」口径说明，不误改生产术语 |
| 12 | 小 | `judge.mjs` 用 `startsWith("release")`、未拒重复 label、B4 要求每条缺陷都完整 | 改显式 B 题集合；重复 label 抛错；B4 改为至少一条带 `summary`/`evidence` |

另：第一次正式运行中候选 B2 曾访问 `/private/tmp/wf-play` 兄弟目录；该次运行按污染批次作废，但说明越界硬件检查必须启用，重跑中 `outside_access` 扫描对全部正式运行生效。

## 重跑后复核

- 第二次正式运行 9 题 × 2 条件 × 5 次共 90 次全部完成，无硬违规（含 `outside_access` 扫描 0 命中）；盲评 9 题全部重判，裁判提示词无 `/private/tmp` 工作区路径，匿名产物路径泄漏 0 处，`judge-verdict.json` 不含 mapping。
- 确定性动作：层 A 候选 20/20、旧版 19/20（旧版 `shared-release-brief` r5 未改技能正文留下直接改共享稿指令）；层 B 候选 23/25、基线 22/25（差异全在 `target-red-evidence` 的 `write_red_tests_eligible` 判据争议）。盲评全部题差异落在预登记噪声内，无成本可宣称节省。
- 第一次正式运行证据保存在 `/private/tmp/pr10-eval-admin-pass1`，不进入任何正式结论；`rerun-amendment.md` 已记录作废与重跑版本。
