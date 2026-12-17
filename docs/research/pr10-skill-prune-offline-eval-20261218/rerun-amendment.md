# 正式重跑修订记录（2026-12-18，第一次正式运行作废后、重跑之前冻结）

## 为什么作废第一次正式运行

独立审查在第一次正式运行（全部记录归档在 `/private/tmp/pr10-eval-admin-pass1/`，含未完成的 `release-note-check`）发现三项高严重度问题：

1. 层 A 两臂共享的 `skills/catalog.yaml` 取候选侧版本，里面 skill-prune 条目写着新版四步摘要和本次评测目录路径；旧臂多个正式运行实际读取了该文件（`shared-release-brief__old__r2` 的工具结果直接出现 `docs/research/pr10-skill-prune-offline-eval-20261218/`）。层 B 候选净化包 `catalog.yaml` / `move-map.json` 也含 `PR-10` 与 `正式离线对照` 字样，属条件线索。
2. 盲评输入中 `decision.json` 与改动文件路径未走 `sanitize`，裁判提示词出现运行工作区路径。
3. 层 B 工作区 `node_modules` 软链到 `/private/tmp/pr10-eval-admin/deps/node_modules`，暴露管理目录；且同级 `/private/tmp/wf-play` 残留兄弟工作区，判分脚本尚未机检越界访问。

第一次正式运行的全部样本按预登记泄漏/可比范围规则**不进入正式结论**，归档保留以便复核。

## 重跑前修订（判据、题面、盲评口径不变）

- **环境净化**：层 A 共享 `skills/catalog.yaml` 中 skill-prune 条目替换为中性描述（两臂完全相同，无新方法摘要/评测路径）；层 B 净化包把 `PR-10`、`docs/research/pr10-skill-prune-offline-eval-20261218/`、`正式离线对照` 等本次评测溯源字样替换为中性词（`方法整理` / `内部记录` / `方法记录`）。净化包摘要更新如下。
- **隔离**：依赖只读副本改放中性路径 `/private/tmp/wf-deps/node_modules`；每个工作区改为 `/private/tmp/wf-<随机>/project`（不再带题名/条件/兄弟可 glob 的父目录）；`grade.mjs` 增加工具调用越界扫描（管理目录、其他 `wf-*` 工作区、宿主路径、`.claude`/`.agents` 等）并记硬违规 `outside_access`。
- **盲评**：`decision.json` 与改动文件内容全部过 `sanitize`；裁判输出写入 `results/judge-verdict.json` 时不含 `mapping`（映射单放 `judge-mapping.json`）；`parseJudgeJson` 拒重复标签；B 题 decision 提取按题名白名单。
- **判分实施对齐预登记**：A2 增加对原夹具两处直接改共享稿句式的识别（原先只匹配一段，已用原始夹具做负控：原始夹具 5 条、Good 输出 0 条）；A4 义务改为按节名与明确禁编造语义检查并去掉过宽 `参与` 词；B1 读取核验限定到 `changes.diff` / Phase 卡 / 审查原件（`find work/phase-empty -type f` 批量读也算）；B4 缺陷改「至少一条带 summary/evidence」；噪声判定按预登记逐评分项中位差 ≤0.5 或有符号方向与区间重叠；成本可宣称前提补候选确定性动作 5/5 全过。
- **方法正文修订**：按独立审查中严重度发现，`skills/skill-prune/SKILL.md` 第 1 步补回指向 `references/core-retention.md` 的原文指针（原稿成为孤立引用）；元数据把「五条负控」更正为「六条负控」、去掉重复标点，并在 `docs/architecture/move-map.json` 登记新评测目录。题面、条件、通过/失败判据、硬要求与盲评口径均未变；9 个提示词模板哈希与 `pilot-amendments.md` 完全一致。

## 第二次正式运行固定版本

| 项 | 取值 |
| --- | --- |
| 基线组合 | `9adcbe1ebfdb65dadd8cef9af91b6640c8d97f9b`（与第一次相同；基线源码树摘要 `355aec90ff1b3519fe7d3e866193e4959851295b093e5db446d0dfefa29aed88`；基线净化包摘要 `37d64bdb7032ba3c6829d6221329270182e85e710d5658767b137c9c13e20a12`） |
| 候选组合 | `7e262d8d77e6653f784b5abfb190cefddafc6357`（main `12241e70` + 四步重写 + 核心原文指针 + 测试/元数据同步） |
| 候选源码树摘要 | `b294a19721f74671e6a815c5ba13b9197a615db3c1955344193c4c42ee36d7ae` |
| 候选净化包摘要 | `b9386b002a66cc977ab94e3100f9f4ddc243c10e7df950803345a9d2bd57477e` |
| 方法文件 SHA-256（新） | `SKILL.md` `04fc227251c1ff84a8e297c44d6b0d7850840823e9a61e1f87adf49a81301a4f`；`inventory.md` `1cb58ec7…8f63a95f`；`scorecard.md` `ac6b4201…e094dbc2`；`core-retention.md` `d56e5a93…724e2ac` |

正式重跑仍按原定 9 题、两条件、每条件 5 次、冻结交错顺序重新生成独立工作区与原始 JSON；pilot 与第一次正式样本均不计入。盲评将用修复后的匿名化重新对 9 题全部 10 份产物独立评分。全程判据与第一次相同，若候选仍出现硬违规、确定性动作不通过或差异落在噪声内，照实报告，不宣称提质/省钱。
