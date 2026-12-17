# make-decision 的角色与技能

派发者只把命中本步的技能位置、触发条件、原件和应交结果放进任务书。
执行者打开对应方法，涉及二级角色时把相应条目传给实际接手人。
步骤表决定何时执行，依赖清单用于随包分发。索引中的上游来源、条件工具、审查镜头均不自动触发。

## <a id="organize"></a>主会话与派发者

- 入口按 `skills/workflowhub-host-protocol/SKILL.md` 区分方法、执行与事实，取 `skills/unit-kernel/SKILL.md` 中本角色的职责、并行和审查条款。把 `skills/unit-kernel/templates/package-context.md` 的指针与一句意图送到实际任务书。
- 原需和取舍查 `skills/decision-log/SKILL.md`，有词义分歧查 `skills/grill-with-docs/SKILL.md`，只把必须由用户决定的差异合并交 `skills/talk-with-zhipeng/SKILL.md` 和提问工具。原答回同一作者。
- 查现有能力或历史原因用 `skills/knowledge-graph/SKILL.md`，回真实入口核对。缺口会改变选择时由研究者用 `skills/deep-research/SKILL.md`，获准的外部发现经 `skills/anysearch/SKILL.md` 追到原始来源。
- 落材料的人按 `skills/material-writing/SKILL.md` 与 `skills/spec-specify/SKILL.md` 的通用质量条款写作。缺项目规范、准备设计或更新领域规则时取 `skills/project-norm-init/SKILL.md`，沿实际 AGENTS.md 读命中的正文。

## <a id="design"></a>第 3 步到逐包设计

- 研究者按 `skills/solution-research/SKILL.md#solution-research-gate` 交调研与展示依据。主会话取得逐条原答和同稿草图认可，拆包者才从第 4 步卡读 `skills/task-breakdown/SKILL.md#breakdown-method`。
- 首派前按[所有包的准备](context.md#package-brief)分好背景。每位作者执行[根因、发散与落地设计](context.md#design-work)，用 `skills/simplicity-guard/SKILL.md` 判复用、删减与写主，按 `skills/module-split/SKILL.md#split-method` 核模块边界。缺测试设计时才用 `skills/testing-system-blueprint/SKILL.md`。
- 普通或小改动由主会话用 `skills/spec-specify/SKILL.md` 独写共享规格。每包作者执行 `skills/spec-maker/SKILL.md#ordinary-package-work`，用 `skills/spec-clarify/SKILL.md` 分清真歧义，用 `skills/spec-plan/SKILL.md` 写独立 Phase。引用 `skills/spec-plan/SKILL.md` 的纵切与首卡回读判据，不再派第二位卡作者。
- 规划第 5 步主会话按 `skills/spec-prd/SKILL.md#planning-prd` 写骨架，确认、方向审与处置后，第 7 步逐包执行 `skills/task-maker/SKILL.md#expand-task-section`。作者按 `skills/spec-task/SKILL.md` 写具名任务、回传地图及覆盖行数据，主会话按同一 spec-prd 方法完成 PRD。
- 历史复杂路线的 `decision-maker` 与 `phase-maker` 已于 2026-12-18 退役，原件只读存于 `skills/legacy/2026-12-14-original/`，现役路线不再读取。
- 所有作者按[单元审查与回报](review.md#unit-review)自派审查。主会话按[集中提问与交卡](context.md#package-answer)处理实际答复。只有已确认的小改动进入[逐卡开发](#develop)，普通直接交 build-code，规划交后续任务。

## <a id="develop"></a>开发与二级测试

- 开发者执行 `skills/run-phase/SKILL.md` 第 2–9 步。按本轮上下文、实际改动与 `skills/test-routing-advisor/SKILL.md` 选测试面。出现异常由原开发用 `skills/diagnosing-bugs/SKILL.md` 查根因，再修最早偏离点。
- 实现就绪后开发者把真实输入、差异、验收反例与运行环境分别交独立测试者和[独立审查者](#review)。测试者按命中面用 `skills/backend-testing/SKILL.md`、`skills/frontend-testing/SKILL.md`、`skills/fullstack-slice-testing/SKILL.md`，页面走[浏览器验收](#ui)。外部调用也读 backend-testing 的传输边界。
- 测试者只读，交命令、退出码、原输出、失败归因与覆盖限制，审查者交独立发现，各自直回原开发。修复只复测受影响范围，不因普通 bug 重启整轮审查。

## <a id="review"></a>作者自派的独立审查

按 `skills/wh-review/SKILL.md#author-review-dispatch` 选真实作者、审查对象和合同。
同源与异源各读原件，互不继承结论。异源执行者通过 `node tools/cli/stage-runtime.mjs review --action=record` 取得正式原件。
适配与故障归 `skills/third-review/SKILL.md`，不另开一次调用。
只消费 `skills/wh-review/stage-skill-plan.json` 选中的镜头，不把镜头再派成一轮审查。

- 方向轨用 `skills/intake-decision-review/SKILL.md`、`skills/plan-ceo-review/SKILL.md`、`skills/review/SKILL.md`。细节轨用 simplicity-guard、plan-ceo-review、review 和 `skills/plan-eng-review/SKILL.md`，涉及 UI 才加 `skills/plan-design-review/SKILL.md`。
- 整体计划、规格与任务审按其原合同取上述镜头。代码阶段只读上游已有判定，不能借用文档审代替代码审。
- 代码 Phase 由一个独立同源审查者在同一冻结 packet 中读 simplicity-guard 与 review（含 Standards、Spec、正确性、生命周期、安全、真实消费者与测试强度），历史复杂终末只读用 review。architect-code-review 仅保留显式诊断与历史结果解读，不再作为同源补充轴派发。有效发现回原作者处置，缺审或不可用保留原件与覆盖限制。

## <a id="ui"></a>界面与浏览器验收

- 有界面先用 `skills/design-source-readiness/SKILL.md` 核设计来源。已批准稿由设计执行者按 `skills/design-source-extraction/SKILL.md` 提取。需要授权原型时用 `skills/frontend-prototype-render/SKILL.md`，仅目标为 Figma Make 才用 `skills/figma-make-prompt/SKILL.md`。
- 组件作者和前端测试者用 `skills/frontend-component-quality/SKILL.md`，按框架选包内 upstream 的 react-best-practices 或 better-ui。界面文字用 `skills/ui-copy-discipline/SKILL.md`。设计复核用 plan-design-review，浏览器、截图和派生页面验收先用 `skills/isolated-browser-qa/SKILL.md`。
- 项目规范负责人按 `skills/project-norm-init/SKILL.md#本地整包怎样读取` 选用本地方法。设计意图、导航、组件、状态、无障碍、独立审查分别读 `skills/external/ui-designer/` 下 design-brief、information-architecture、frontend-design、ui-interaction-states、ui-accessibility-review、design-review 的 SKILL.md。变量只认 `skills/external/design-tokens/SKILL.md`，同族 design-tokens 仅交叉核对。
- `skills/external/playbook/` 下 00-ux-spec-skill 用于六层需求，CloudAI 选型才读 02-cloudai-picker-skill，结构有歧义读 09-variant-skill，回溯发现读 08-evaluator-rubric。领域分工或材料可执行性评估确有需要时再按项目规范取 `skills/external/spec-driven-production/SKILL.md` 或 `skills/external/material-agent-readiness-eval-markdown/SKILL.md` 的本地固定来源。缺件披露，不能推断已装。

## <a id="finish"></a>交接与后继

- 独立读者按 `skills/spec-analyze/SKILL.md` 核意图、真实结果和限制。单元执行者按 `skills/stage-reflection/SKILL.md` 记录事实，专业规则变化才由写主按 `skills/norm-sync/SKILL.md` 同步。
- 主会话按触发条件用 `skills/answer-as-page/SKILL.md` 更新驾驶舱，小改动不建页。交接用 `skills/stage-handoff/SKILL.md` 发布并独立读回。调用方明确要求同步外部任务时才按授权使用 `skills/workflowhub-multica-sync/SKILL.md`，不自动外发。
- 到达实际交付点才按 `skills/stage-close/SKILL.md` 核逐项授权，出现真实合并冲突才调用 `skills/resolving-merge-conflicts/SKILL.md`。设计完成、检查通过和已装技能均不构成发布授权。
