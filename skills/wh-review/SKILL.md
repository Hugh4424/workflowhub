---
name: wh-review
description: 作者产物就绪时自派同源独立审查与异源执行者，原件直接回作者；文档异源走 third-review，代码异源走 OCR；测试归 run-phase 单派，真实失败不冒通过。
---

# wh-review

读者：产物作者（执行子代理）、同源审查者、异源执行角色、审查记录作者。
本文件只做路由：一屏回答「这是哪种审查、用哪份合同、同源派谁、异源走哪条、怎么算完」。判断正文、十二问、结果形状与失败口径在合同与 `references/`，本文件不复制第二份；缺件停在依赖它的步骤，写明缺口、写主与恢复条件。

## 五问一屏

| 问题 | 答法 |
| --- | --- |
| 1 这是哪种审查？ | 先按路线看「审查点矩阵」，再按产物定方向／细节／单元／代码／终末 |
| 2 用哪份合同？ | 按「合同选择表」取那一行；身份、材料形状与判据都在该合同里 |
| 3 同源派谁？ | 独立子代理、不同上下文；派发动作给固定模板，执行者只填 brief；代码审由一位独立审查者在同一冻结 packet 读 review 与 simplicity-guard |
| 4 异源走哪条？ | 文档面 third-review；代码面 OCR；两族不可互换 |
| 5 怎么算完？ | 本批每路有真实终态与可回读原件；回传六项；findings 有四态处置；缺件写覆盖限制 |

## 审查点矩阵（唯一权威）

| 类型 | 方向审 | 细节审 | 单元审 | 代码审 | 终末审 |
| --- | --- | --- | --- | --- | --- |
| 小改动（make-decision small） | 有 | 有 | spec-maker 规格审 | run-phase 每 Phase | 无 |
| 普通（make-decision normal） | 有 | 有 | spec-maker 规格审 | run-phase 每 Phase | 无 |
| 规划（make-decision planning） | 有 | 有 | task-maker 任务审 | 不进 build-code | 无 |

没有 spec-specify、spec-plan、spec-prd 的单元审；复杂路线的 decision-maker、phase-maker、build-plan 不在本入口展开。普通与小改动取消整树终末审（`review_scope=terminal`）与 build-code 对外 stage-handoff；跨包需求绑定最后真实消费者 Phase，由该 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验，严重发现（`accepted_risk`）须绑定该 finding 的真实用户决定，`needs_human` 不得关闭。`build-code/terminal` 合同与配置仅供只读历史复杂任务兼容。

## 合同选择表

| 审查 | 合同 | 镜头／材料 | 异源 |
| --- | --- | --- | --- |
| 方向审 | `contracts/make-decision-direction.md` | intake-decision-review、plan-ceo-review、review | third-review |
| 细节审 | `contracts/make-decision-detail.md` | simplicity-guard、plan-ceo-review、review、plan-eng-review（UI 加 plan-design-review） | third-review |
| spec-maker 规格审 | `contracts/phase.md`（spec-maker 单元分支） | 本包增量＋本次 Phase 全文＋index 本包行 | third-review |
| task-maker 任务审 | `contracts/task.md`（task-maker 单元分支） | 任务节＋地图行＋真实答复 | third-review |
| run-phase 代码审 | `contracts/build-code-phase.md` | diff、AC、test_evidence、消费者、执行件 | OCR |
| 终末审 | `contracts/build-code-terminal.md` | 整卡、逐条承接 | OCR |

每行的取件、必读、禁读与「缺一算什么」在 `references/review-points.md`；单元身份与材料边界在 `references/unit-routing.md`。`contracts/spec-maker.md` 与 `contracts/unit-section.md` 只作历史兼容，不作主合同。

## 两条异源路径

派发动作按产物自动选路，执行者不用自己记分步：

1. **文档审**（方向、细节、spec-maker、task-maker）：**third-review** + 阶段合同镜头（`stage-skill-plan.json`）；动作备 prompt、材料、合同与附件 `manifest.json`，用 `--attachments-root` ＋ `--attachment-delivery=file_only` 提交，provider 取该审查点合同的 `wh_review.stages.<合同名>.initial`，同一 group 并发。
2. **代码审**（run-phase 各 Phase，含末 Phase 集成首验与最终字节首验）：按风险选独立子代理或 **OCR**（`node tools/cli/stage-runtime.mjs review --action=record`，读该 stage 全部启用 initial，全源并行）；同源为一位独立审查者在同一冻结 packet 一次读 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md`（含 Standards、Spec、正确性、生命周期、安全、消费者与测试强度）。

测试不在这两条路径里：**由 run-phase 单独派测试子代理，wh-review 不代跑、不重复**。
不得用 OCR 冒充文档审，不得用 third-review 冒充代码审；同族来源只记 `same_source_degraded`，不计异源。判 provider 不可用只看返回的逐路真实终态，不看自己那侧能起几个子代理。

## 材料分面：声明/判据与结果通道

文档/方案审（方向、细节、spec-maker、task-maker）不读测试结果：测试结果键与 `execution_files` 不在其材料 allowlist，入口返回 `MATERIAL_FORBIDDEN`。build-code 代码审（run-phase、终末）的三字段 `test_evidence`、`test_context`、`acceptance_evidence` 只装声明/判据；实际命令回执、原始输出与验收结果只经 `execution_files` 的单个顶层 `{ref, sha256}`，解析后的实际 bytes 进入 provider packet；结果文件须带冻结 S0 身份（`fixed_s0`/`frozen_s0`：`head_commit`、`base_commit`、`files`/`changed_files`、`file_sha256`），入口组包前与捕获的变更集双向对账并核对基线、HEAD、声明 diff 与冻结源字节，缺失或不一致按 `MATERIAL_INCOMPLETE` 具名缺口。公开原始请求只接受单个顶层 `{ref, sha256}`（裸字符串、数组、嵌套 ref、空值或缺键在解析前 `MATERIAL_INCOMPLETE`）；已解析文本只走内部预检，不是 caller 可填形状。代码审读这些结果只作判断上下文，只交 findings、不签验收；记录字段、`providerCoverage` 与审查结论四值不因该通道扩展。build-code 的 phase 代码审在测试回件交回后开始；只读历史复杂终末保持 `single_round`。

## 每审一次

每个审查点只做一次：异源是取建议，不是清 finding。不为清 finding 重审，不因 findings 数量或严重度追加同源/异源轮次，也不把「重审到没有 finding」当完成判据。

<a id="autodispatch"></a>

## 派发动作（只调这一个）

`node {skill-root}/scripts/dispatch-review.mjs --request <request.json>`：第一次调用就完成材料预检、按面自动跑异源并给出同源固定模板；执行者只填模板里的 brief。收回同源原件后带 `same_source.result_refs` 与 `hetero.recorded_ref` 再调同一动作收口，不重跑异源。缺同源或缺异源任一路返回 `blocked` 并列出缺项，不写通过。请求形状、失败码与一次调用口径只读 `references/dispatch-and-records.md#autodispatch`。

## 怎么算完

- **备料**：按合同备齐材料后调上面的派发动作；缺必填键动作直接阻塞，不建包、不派。记对象版本、输入引用、允许范围与原件接收者。
- **同批**：同源与异源同批、读同版、互不继承结论；回传固定六项，直接回作者。主会话不代派、不转述、不代审。
- **消费**：作者逐来源打开回件，按位置、根因、后果归并，逐项保原发现与四态处置；修后只做受影响面的定向复验。
- **算完**：本批每路有真实终态与可回读原件；失败、不可用、空 findings 与发送成功都不是通过；缺件写「看不全」、owner 与恢复条件。
- **不追签**：有效审后只改解释字，不重派整卡首审、不回填指纹；`target_commit` 只作人读参考。

<a id="author-review-dispatch"></a>

## 派审与回收

派发动作一次完成预检、异源执行与同源模板；回件后按七步消费。七步展开、结果卡与修复卡、回件「走到哪一步、停在哪一句」只读 `references/dispatch-and-records.md#author-review-dispatch`。

## 方案结论：四槽、谁写、写在哪

四槽（意图能否实现｜更简做法与代价｜隐藏假设｜规范偏离）、谁写与固定节名 `## 方案结论` 只读 `references/dispatch-and-records.md#plan-conclusion`。provider 只交 findings，不写这一节。

## Long-review host convention

<a id="long-review-host-convention"></a>
代码审查异源守候、job 失联与逐路报告口径只读 `references/code-entry-and-long-review.md#long-review-host-convention`；等待不授质量通过或操作权限。

## 细节去哪读

| 要判什么 | 读哪里 |
| --- | --- |
| 十二问、第一句判意图兑现、五项标准、六种对象各自看什么 | `references/questions-and-faces.md` |
| 每个审查点的四件（上下文、合同、派发、完成判据） | `references/review-points.md` |
| 单元身份、材料边界、辅助方法接入 | `references/unit-routing.md`、`references/helper-integration.md` |
| 派审七步、结果卡、修复卡、方案结论、方案层单轮 | `references/dispatch-and-records.md` |
| 材料只给什么、原则三槽、输出与失败边界、不审什么 | `references/materials-and-failure.md` |
| 代码入口、ref 解析、Long-review 等待 | `references/code-entry-and-long-review.md` |
| 八类已确诊的病与 A1–A8 判法 | `references/known-diseases.md` |
| provider 边界、第一段结论分工、lens 声明 | `contracts/provider-protocol.md` |
| 风险分级与执行者选择 | `docs/standard-workflow.md`「三审查点与结论真实性」的 U-020、`runtime/review/review-policy.mjs` 的 `reviewTierFor` |
| 三路线步骤、build-code 范围 | `workflows/make-decision/flows/{small,normal,planning}/SKILL.md`、`workflows/build-code/SKILL.md` |
| 文档异源 CLI 的调用与失败 | `skills/third-review/SKILL.md` |

## 配置与入口

- 按审查点合同取 `~/.config/workflowhub/config.json` 的 `wh_review.stages`：`direction`、`detail`、`spec-maker`、`task-maker`、`code-phase`、`terminal`（只读历史兼容）各自列 provider；文档异源走 `third_review.command/config`，代码审走 OCR 同一配置。选路与回执字段见 `references/dispatch-and-records.md#autodispatch`；本文件不复述 provider 列表。
- 代码审查唯一记录入口是 `stage-runtime review --action=record`；文档异源是 `third-review` 的 `run`。入口形状、ref 解析、`REVIEW_ENTRY_RETIRED` 与旧裸入口拒绝见 `references/code-entry-and-long-review.md`。
