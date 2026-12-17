# wh-review 引用件：辅助方法和计划新增作者在哪里接入

本件是 `skills/wh-review/SKILL.md`「辅助方法和计划新增作者在哪里接入？」节的按需加载件：以下为该节正文（逐字搬入）。正文只保留 `<a id="unit-helper-integration">`、节标题、指针与 `spec-task 当前未创建` 一行当前状态。

下列方法在交回其所属作者前，实际核对本表的产物接收者和审查动作指针。
辅助方法只交供件，不能代作者审；已经属于同一对象的供件不另开审查周期。

| 实际方法 | 产物接收者／本轮审查归属 |
| --- | --- |
| decision-log、task-breakdown、deep-research、anysearch、knowledge-graph、talk-with-zhipeng、grill-with-docs | 原来源／答复／拆包供件回决策包或规格作者；原样整理不再生成独立决定，实际改变方案由所属单元作者交审 |
| material-writing、unit-kernel、simplicity-guard、project-norm-init、norm-sync、ui-copy-discipline | 写法与规则是输入；实际材料由对应作者交审，规则更新仍按规范同步的独立验证合同 |
| spec-clarify | 真实答复后的修订交 spec 作者；发题后未答分支立即返回，不提前改稿或启动审查 |
| testing-system-blueprint、test-routing-advisor | 测试设计回 spec-plan／Phase 作者；执行时测试路线回 run-phase，判类不代测试 |
| backend-testing、frontend-testing、fullstack-slice-testing、isolated-browser-qa | 原独立测试角色交真实命令／页面结果回开发；不为测试报告再递归派质量角色 |
| design-source-readiness、design-source-extraction、figma-make-prompt、frontend-component-quality、frontend-prototype-render及 external 设计参考 | 设计供件回实际原型／产品作者；原型保 plan-design-review 独立设计审、浏览器验收及真实展示确认，代码仍走 run-phase |
| answer-as-page、stage-handoff、stage-reflection、stage-close、workflowhub-host-protocol、workflowhub-multica-sync、resolving-merge-conflicts、diagnosing-bugs | 派生件／事实／修复交所属真实作者，保各自读回、独立测试与授权边界；不建新进度权威 |
| review、architect-code-review、plan-ceo-review、plan-eng-review、plan-design-review、intake-decision-review、spec-analyze、third-review | 审查镜头／分析／执行适配供本次审查角色，原件回作者；reviewer 不递归自派 reviewer |
| spec-maker（ordinary-package-work） | 在真实 make-decision/detail 内交本包规格增量、完整十一格卡与意图翻译，以自身 spec-maker 身份一次审整包增量；规格／计划写法是其内部 helper，不拆多个审查周期，也不假标 phase-maker。合法接入参数见下段 |
| 计划新增 spec-task（当前未创建） | P9 的唯一任务细节标准，由 task-maker/spec-prd/spec-plan 实际消费；它不是第二作者或派发器，任务节回节面、工程 Task 回所属计划／代码面 |

spec-maker 的接入身份为 `materials.unit=spec-maker`、`surface=unit/spec-maker`，
真实发生地为 `stage=make-decision`、`review_track=detail`，按单元身份路由 `wh_review.stages.spec-maker` 选源。
合同内容读本单元自己的 `contracts/phase.md`（spec-maker 单元分支），`unit_material` 为
`{spec_increment, convergence_card, intent_translation, route}`；审查在规格定稿后、Phase 前发生。
身份与 stage 不互换；本普通作者不产 PRD，不能混入规划 PRD 或要求额外产物。
旧 `{spec, phase_authorities, phase_index}` 只作历史兼容；代码登记未就绪时只停该调用回原接线 owner，
保真实错误，不冒已派。

未来 producer 开工先实际读本节并交依赖供件：真实 caller、完整产物形状、适用合同、
路由、回件作者与受影响验收。未注册只停该调用，交原接线 owner；不造空壳、
不声称未来技能已存在、不改原十九卡或原 spec/index 代其实现。
