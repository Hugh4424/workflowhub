# 审查交接

## 分级与材料

开发者在实现就绪时按 `skills/wh-review/SKILL.md#author-review-dispatch` 的代码分支和 `skills/wh-review/contracts/build-code.md` 发出同批审查。
按 `skills/run-phase/references/external-ocr.md` 在认证工作树通过 `node tools/cli/stage-runtime.mjs review --action=record` 发真实外源请求。
同一任务、阶段、范围、Phase 与完整同版对象已有同批请求时，主审与补盲共用原结果，保留真实身份。
同源审查子代理不能代替外源，生成任务书也不能证明已发送。
每次 OCR 前沿 `skills/wh-review/SKILL.md#long-review-host-convention` 安排专用等待宿主，宿主不实施也不裁定质量。

用同一基准的 `git diff --name-only` 和 `git diff --numstat`，纳入未提交和未跟踪交付物，实读直接消费者及关键路径。
按 `docs/standard-workflow.md#三审查点与结论真实性` 将路径、影响、分列增删和风险事实交 `runtime/review/review-policy.mjs`，留原输入、实算分级、断言与执行者来源。
影响说不清、三维有缺或不可核即外部 OCR。
文档用 wh-review，正式主审与补充来源分列。
各 Phase（含做集成首验与 `AC-BOUND-001/002` 最终字节首验的最后真实消费者 Phase）用 `stage=build-code`、`review_scope=phase` 与实际 Phase；历史复杂终末按[终末身份](terminal-detail.md#最后-phase终末承接)只读保留，现行普通与小改动不调用。

同一批共享当前范围、基线、真实 diff、承接 AC、三字段声明/判据、`execution_files` 实际结果通道、仓库规范、合同及 provider 协议。
按 `renderReviewInstructionsFor` 与 stageReviewFocus 送审查指令和所需 lens 全文，十二问只读 wh-review。
外发前核路径、范围和脱敏，无真实只读边界记不可用。
原始路由、执行者、覆盖、发现或失败逐路留存。
不因首路成功取消其他路，空 findings、未报告覆盖、无效输出均不单独证明通过。
依赖真实 OCR 的测试在未安装时显式 skip，保留检测与失败原件，不重复采集同一不可用事实。

## 分栏

开发者按[同源补充轴](../SKILL.md#同源补充轴)派一位独立同源审查者，在同一个冻结 packet 中一次读 `skills/review/SKILL.md` 与 `skills/simplicity-guard/SKILL.md`，只用实际材料与 diff 判断，不再拆成 Standards/Spec 两个执行者。

- Standards 对仓库规范和 Fowler baseline 指出违背的规则与真实差异，仓库规范优先、工具已强制项跳过。
- Spec 从原需求追到实现和真实消费者，说明哪些验收已兑现、缺失或范围外，并引需求来源；无规格写 `no spec available`。
- 同包核正确性、接口两端、状态机、生命周期、并发、取消、资源释放、错误传播、权限与安全边界、真实消费者、测试强度，以及 simplicity-guard 的 P0–P3 最小路径与删除/复用/缩小类发现。

一次回传唯一 `{ "findings": [...] }` JSON，不继承开发者结论，不输出 verdict 或 summary。
原件记范围、发现与不可用原因，空 findings 不冒成功。
同源原件进既有 evidence，阶段行保留真实 OCR 的 `review_origin`、`review_result_ref` 及各路失败。
普通发现回原开发查因修复，沿[原周期](../SKILL.md#phase-三角色与七步顺序)定向复测，不重发审查。
用户限定审查轮次时保原话与适用范围，继续授权内的修复、复测和只读回报。
