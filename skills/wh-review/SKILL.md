---
name: wh-review
description: 作者产物就绪时自派同源独立审查和配置全源并行 bundle，原件直接回作者；代码保留风险分级、OCR 与独立测试适配，真实失败不冒通过。
---

# wh-review

## 分工与真实消费者

wh-review 执行 make-decision 方向/细节、build-plan 合并及 build-prd 文档审查。复杂任务 build-code 每 Phase 一次独立代码审查，按 `docs/standard-workflow.md`「三审查点与结论真实性」的 U-020 授权与 `runtime/review/review-policy.mjs` 的 `reviewTierFor` 选择执行者；低风险独立子代理，高风险或影响说不清外部 OCR，build-code 终末整卡按同一具名风险事实分流。小改动与普通任务共用同一套审查规范，细节读各自的 flow：普通读 `workflows/make-decision/flows/normal/SKILL.md`，小改动读 `workflows/make-decision/flows/small/SKILL.md`，规划读 `workflows/make-decision/flows/planning/SKILL.md`。每次代码调用读取本文件 Long-review 等待方法，不因此改用 wh-review 执行。OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。architect-code-review 是同源补充轴，独立执行，与 OCR 可用性无关；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。具体 Phase/终末审查范围与补充派发读取当前 `workflows/build-code/SKILL.md` 或 `workflows/build-code/SKILL.md#最后-phase终末承接`。

镜头沿现 `stage-skill-plan.json`：build-plan 合并审查的三个 lens 为 review、simplicity-guard、plan-eng-review，UI 条件另取 plan-design-review；build-code 取其自身登记的 simplicity-guard/review，终末取 review，不把计划三镜头搬成新的代码审查点。每 Phase 同源 Standards/Spec 两面必派互不继承上下文的独立执行者；只消费 `workflows/build-code/SKILL.md`「同源补充轴」与「Phase 三角色与七步顺序」的唯一派发规则，不能用一人两栏或实施者自审替代。review_host 只做 OCR 长等待宿主；真实失败与覆盖仍按本文件原合同保存。任务用户明确的轮次限制只约束该任务，已返回意见后修复与定向复验不新派正常审查；不因修后未重审宣称通过。

stage-skill-plan.json 仍在本技能原路径提供 required_skills/optional_skills：文档组包读者和 OCR 合同/lens 适配读者复用这些声明。它是选材，不是另一个调度器或审查点；不会把它搬入 runtime/review。历史 build-spec 登记退出当前调用，旧集成审查不恢复为正常节点。

<a id="author-review-dispatch"></a>

## 作者在产物就绪后怎样派审并收回结果？

作者亲自用当前宿主可用的委托工具执行本节，主会话只给作者 brief 和原件指针。
这是可搬运的方法动作，不依赖某个宿主的专有 API；次数与实例预算只读内核 R1。
单元审查不借阶段审查补签，不因文档 helper 被调用就递归派另一轮审查。

1. **核对象与输入**：作者按下表选真实 unit、合同与 stage 路由，实际打开当前完整产物、
   所属意图、原始来源、上下文包与适用专业规则。记录对象版本、输入引用、允许范围及
   原件接收者。只读本次原件，不交整段父会话、作者自评或胜利摘要。
   表中的完整产物不能被统一的“不得读整份 spec/Phase”禁令删掉；禁读的是无关对象。
2. **同批发出**：作者在等待任何审查结果前，向同源独立角色和外源 bundle 执行角色
   同时提交 brief。两者读取同版产物与合同，互不读取对方发现、不继承作者上下文。
   brief 给目标、边界、输入引用、可检查结果；回传固定六项，直接回作者。
   同源角色交冷读／对抗并排原件；phase-maker 的首卡回读仍另件且只沿卡内指针。
   实现就绪的代码另派独立测试，审查不代跑测试、开发不自签测试。
3. **执行外源 bundle**：外源执行者必须走**唯一审查入口** `node tools/cli/stage-runtime.mjs review --action=record`。
   input 用外壳 `{request: {stage, surface, materials}}`，`review_track` 只在当前阶段需要分轨时给；request 的 stage 与 `--stage` 一致。
   材料可以给顶层 `{ref, sha256}`，由这条入口在认证 worktree 内读成正文并核 hash；也可内联完整字节。
   旧裸入口 `node skills/wh-review/scripts/wh-review-cli.mjs run` 已删除，调用即报 `REVIEW_ENTRY_RETIRED`。
   由工具自动读取可信配置的 initial，保留所有启用 provider，不取首项、不按同 adapter 合并、不写死 provider 名。
   沿这条唯一入口提交同一个 group 请求，内部各 provider 独立上下文并行，
   不等一个来源结束再派下一个，不给 provider 同源发现或其它 provider 的意见。
   用宿主子代理工具起一个「审查者」不等于外源审查；同族子代理只记 `same_source_degraded`。
   **具体错法（2026-12-06 实测，六张 Phase 卡因此 0 次真外源）**：
   拿 `list_subagent_models` 去查「有几家 provider」，看见只有一家就记 `unavailable`。
   那个工具查的是**宿主给我派子代理的路由**，不是本入口的审查 provider；
   审查 provider 由 3rd-review 配置决定，与本单元的子代理路由无关。
   两者混用会得出「只有一家、只能同族」的假结论，而配置里可能十几家都 enabled。
   **判「provider 不可用」只能看本入口返回的 `provider_results[]` 的真实终态**，
   不看自己那一侧的工具能起几个子代理。
   文档 unit 的完整材料、顶层 ref 解析和单一原件 producer 沿本文件“现有接口”。
   代码按下方适配边界执行，不能为了共用编排改走文档 runner。
4. **逐源保真**：沿工具返回的实际 adapter/source/model 和可信身份事实，分开标明异族、同族补充、
   unknown；无需手工 profile、版本或远端型号认证作为开审前置，配置声明不构成远端实际型号证明，缺可信身份就记 unknown。同家族外源只记 same_source_degraded 补充、不计异族；普通同族子代理不冒异源。全部配置项都须有本次实际结果、真实不可用，
   或基于适用原规则的跳过理由；disabled、缺模型等保原路由诊断，不伪造执行尝试。
   执行者守到全组真实 settled，保每路原文、终态、解析、覆盖、失败与取消原件。
   部分成功不抹其它来源，空 findings、成功路数量和发送成功都不是质量通过。
5. **原件回作者并消费**：外源执行者将 group 原件及逐路引用直接交原作者，
   同源角色也直接交自己的原件；主会话不代派、不转述、不代审。
   作者逐来源实际打开回件；等待其它来源时可做已证安全修复。本批同源及各应派配置来源均有实际结果、真实不可用／失败事实，未启用或配置不可用保原路由诊断，不伪造尝试；低风险主审选择不免本次外源补盲，再按位置、根因、后果最终归并，逐项保原发现及四态处置理由，
   不按品牌或多数票消掉有效单源发现。普通修复回自己，影响方向／验收的歧义才交主会话
   按既有 talk 原答处理；需要接受具体风险时仍只认该问题的真实用户答复。
6. **汇合与完成陈述**：作者在本批适用结果汇合后按 R1 处理修后定向复验；后到的有效事实只交原作者和原首审上下文核新增受影响严重面，保旧已闭原件。按原测试合同复测受影响 AC，
   再回主会话六项摘要与原件指针。逐项披露未读、未跑、不可用及下一消费者。
   漏派不冒不可用；真实不可用保原主结论并继续安全工作，不声明覆盖全部或审查通过。
   作者自查不能代独立质量裁决，主会话的汇总也不代审。
7. **有效审后不追签**：有效审后只改解释字，**不追签**——不重派整卡首审、不回填指纹、不因改了一个字就判原件失效。
   原件里指向「审的是哪一版」只写 `target_commit`，它作人读参考、不作通过条件；改稿后只做受影响面的定向复验。
   缺署名、假原答、错包、破原件仍具名拒绝，不拿「已经审过」放过。

<a id="unit-artifact-routing"></a>

### 每种真实产物用哪个单元和合同？

本表只定义调用和材料归属；专业判断沿原合同，不复制十二问。
实际注册取 runtime/review/stage-materials.json 的 units；未知或跨 stage 身份拒绝，
不能把名字改成 phase-maker、card 或 section 绕过。
所有文档单元都提供 unit_material、intent_translation、source_refs、context_packet，
review_instructions 由原组包器生成；可选键仍按现注册声明。
card/section 旧别名只在其原作者的真实 stage 兼容，不作为跨 stage 的通用入口。
外源执行者读取本表 stage 的实际 initial；这里不缓存用户 provider 清单。

| 真实作者／完整对象 | materials.unit；结果 surface | stage 路由 | 复用合同与材料边界 |
| --- | --- | --- | --- |
| decision-maker：决策包卡 | decision-maker；unit/decision-maker | make-decision，review_track=detail | contracts/unit-card.md；完整包卡与其原需、意图、上下文 |
| phase-maker：本张 Phase 卡 | phase-maker；unit/phase-maker | build-plan | contracts/unit-card.md；完整本卡、必要索引行及卡内来源；首卡回读另件 |
| task-maker：本任务节 | task-maker；unit/task-maker | build-prd，review_kind=build_prd | contracts/unit-section.md；完整本节及地图对应行、真实答复，不冒整 PRD 审 |
| spec-specify：完整产品规格 | spec-specify；unit/spec-specify | build-plan | contracts/build-plan.md 的规格单元分支；unit_material 是完整 spec 字符串，含唯一 Appendix A；source_refs/context_packet 给确认决定、来源及真实供件 |
| spec-plan：全局设计与 Phase/index 整体 | spec-plan；unit/spec-plan | build-plan | 同合同的整体计划单元分支；unit_material 为 {spec, phase_authorities, phase_index}，spec 为完整当前正文，Phase map 每个路径给全文，index 为纯指针正文；索引与全文对应，不截断被审对象 |
| spec-prd：完整 PRD | spec-prd；unit/spec-prd | build-prd，review_kind=build_prd | contracts/build-prd.md 的作者单元分支；unit_material 为完整 PRD，含地图、卡节及覆盖表；source_refs/context_packet 含父决定、真实地图答复、适用设计事实和替换时旧件全文 |
| spec-maker：普通包规格增量、十一格卡与意图翻译 | spec-maker；unit/spec-maker | make-decision，review_track=detail | contracts/spec-maker.md；材料是 {spec_increment, convergence_card, intent_translation, route}；审查在规格定稿后、Phase 前，一次审整包增量 |
| run-phase：当前实现 diff 与承接 AC | run-phase；代码原 surface/phase 元组 | build-code，review_scope=phase；最后 Phase 合并终末时为 terminal | contracts/build-code.md；approved_spec、acceptance_criteria、test_evidence、真实 diff/消费者与原执行件，保原代码适配，不用 unit 文档白名单替代 |

**归属边界（一行）**：`unit=spec-maker` 用自己的 `contracts/spec-maker.md`，材料形状是规格增量包；旧 `{spec, phase_authorities, phase_index}` 只作历史兼容，不换 surface、不把身份与 stage 互换；规格／计划写法是它的内部 helper，不拆第二个审查周期。

同一作者只辅助所属单元写作时，把产物直接交该单元作者，随同一对象的周期消费；
独立承担表中的整体交付时，才以自己的真实 unit 调用。
spec-plan 的整体审查只核全局设计与跨卡连接，不补签各 phase-maker 的单卡审；
spec-prd 的整体审查只核整稿关系，不补签 task-maker 的任务节审。
各 unit 原件不覆盖阶段 row，不套整阶段 red/blue pair，也不宣称整个 stage 已审。
阶段层原有合并调度仍归阶段 caller，本节不重写或重跑该调度。

<a id="unit-helper-integration"></a>

### 辅助方法和计划新增作者在哪里接入？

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
真实发生地为 `stage=make-decision`、`review_track=detail`，仍用该地配置选源。
合同内容读本单元自己的 `contracts/spec-maker.md`，`unit_material` 为
`{spec_increment, convergence_card, intent_translation, route}`；审查在规格定稿后、Phase 前发生。
身份与 stage 不互换；本普通作者不产 PRD，不能混入规划 PRD 或要求额外产物。
旧 `{spec, phase_authorities, phase_index}` 只作历史兼容；代码登记未就绪时只停该调用回原接线 owner，
保真实错误，不冒已派。

未来 producer 开工先实际读本节并交依赖供件：真实 caller、完整产物形状、适用合同、
路由、回件作者与受影响验收。未注册只停该调用，交原接线 owner；不造空壳、
不声称未来技能已存在、不改原十九卡或原 spec/index 代其实现。

### 共用编排怎样保住代码审查？

run-phase 作者实际按上述同批动作派发同源与外源执行角色，不以低风险免掉本次外源补盲。
原代码主审仍由 reviewTierFor 和标准方法的具名风险事实选择独立子代理或外部 OCR；
该 helper 只选择／核普通主审记录，不会自动启动独立主审或拼接两份结果。
独立主审由作者自派隔离上下文，沿原 workflow 保存普通原件，不冒 OCR 或异族，
不把它塞进要求 provider provenance 的外源 record producer。
外源补盲实际调用合法代码 review 入口；新代码单元请求用 run-phase 身份，
经真实 OCR adapter 自动读取该 stage 配置的全部启用 initial，各 provider 独立并行。
本入口不按低风险省源；独立主审原件和实际 OCR 原件分别引用，不混身份。
若同批已启动同任务、stage、scope、phase 与完整同版对象的真实 OCR 组，
原外源执行者只持该同一请求到终态，实际原件同时供主审与补盲消费，不再次调 review。
这是调用者只发一次并保同一原件引用，不是接口已有 reuse-ref 免派或自动复用分支。
仅 HEAD 或 diff hash 相同不证明完整同包；材料、合同、manifest、来源与覆盖须实际相符。
原件原本是 stage 则保 stage 身份，本来是 unit 就保 unit／无阶段行，不借复用补阶段签。
代码 Standards/Spec 镜头、真实 diff、AC、原执行件和独立测试按 build-code 原合同；
开发者直接派发并接收专业原件，主会话只 brief，不递归让 reviewer 派 reviewer。
OCR 检测失败、缺源或实际不可用按原规则保源继续，不改用文档包审代码，
不由材料中存在 unit 键推断执行者或绕过代码适配。

## 共用十二问

各审查类型每次派发都问同一套共用十二问，不另起第二套。单元不拆院派或红蓝；阶段 caller 已有的 pair 是同问的独立来源组织，不是另一套问句，本次不改其调度。

1. 意图兑现了没有：这条需求或方案的意图兑现了没有，差在哪、谁吃亏？**必须指到产物里产生该用户结果的那一步**：「这条意图的用户结果」由卡或 diff 的哪一行、哪个函数、哪条命令产生；只说「已承接」「已对齐」而指不出产生步骤的，按未兑现记。填满三列表不等于兑现：表里每一行的「卡里哪一行兑现」必须落到真正产生结果的那一步，落到声明、标题或需求复述上按没兑现记。
2. 这一处要改什么，改完谁看见什么变化？
3. 为什么必须改，不改会怎样？
4. 边界在哪，什么不做、哪部分归别的阶段或单元？
5. 怎么验，看到什么算过、故意弄坏哪里必红、谁在何时跑？
6. 证据在哪，现状与调研够不够、有没有只看一面、哪里没看成？
7. 有没有更小、更简单、改动更少的做法，为什么不用？**这一问不是「答没有就算过」**，必须给三个槽，逐槽写出具体对象，任一槽写不出具体对象即按未答记：
   ①**被否的更简做法是什么**（写具体做法：少做哪一件、少改哪一个文件、少加哪一个机制；写「没有更简做法」不算答）；
   ②**为什么不用它**（写具体阻碍：撞哪条已确认方向、哪条验收会红、哪条依赖不允许，而不是「不适用」）；
   ③**不用它的代价是什么**（写代价：多改哪些文件、多担什么风险、哪个消费者要多等一轮；代价写成「没有代价」时，等于承认该做法可以更简，按未举证记）。
8. 藏了哪些没写出来的假设，哪条会推翻它？
9. 是不是做复杂了、过度兜底，或只做新功能漏了配套？
10. 配套要改、迁、删什么，谁受影响，跨单元接口谁先写、谁接收？
11. 还有什么没定、谁定、最晚何时，下游只读这一处能否接续？
12. **规范合规**：这个方案违反了十五条产品原则里的哪一条、违反了哪条代码规范、越了哪条边界？三件里**至少一件必须给具体对象**，否则按未答记：
    ①违反哪条产品原则：给编号（`P-001`–`P-015`）加原句，原句直接引包内 `principle_text` 里那一条——不要在包外打开 README（包里没有，包外也读不到），不凭记忆；`principle_text` 只由八个核心单元面生成，阶段面与非单元面没有它就记 `unavailable`；
    ②违反哪条代码规范：给规范文件的路径与行号（域规则表或 `specs/code-changes/` 的具体一行）；
    ③越了哪条边界：给边界的所有者（哪个单元、哪个阶段、哪位 owner），并说明这条越界该由谁批准。
    三件都对不上时写「无规范偏离」，并说明按哪几处原文核过；只写「符合规范」不给出核对对象，按未答记。

**第 1 问是强制产出，不是问句**：审查回件缺它不判已审，只写「已对齐」「意图兑现」也算缺。卡面（`unit/card`）的三列表是审查者写在回件里的答案，不是被审卡的必填项：卡里没有它不是缺陷，不因此判 `needs_revision`／`reject`；卡里作者自选附带也不免掉审查者自己产出。三列表形状、finding 必带 `requirement_ref`／`intent_ref` 的写法、以及「没有锚的 finding 判不合格」这条，全部只写在 `skills/wh-review/contracts/unit-card.md` 的「先看四条（十二问在本面的落点）」与「结果怎么写」两节，本文件不复述第二份。

**问句可扩，但每条必答必须有落点。** 原先那条「十一问是上限、加问要先合并或删旧问」的规则已整条替换掉：它是加问的硬阻碍，而第 12 问「规范合规」本来就不在旧十一条里，合并或删旧问都会丢一条现有义务。现在的规则是：**问句可以增加，新增的每一条必答必须在至少一个合同里有具名落点**（写明这一问在哪一节、判据是什么、答不出怎么记）；没有落点的必答不派发，因为查不到的问句等于没问。落点现状见五个合同各自的落点节，本文件不复述第二份。
各面「先看」的差异与 UI 六件只是十二问在本面的落点，不新增必答。
合计数现在是十二问；合同测试断言每面必答条目数不超过本节自称的条数，不锁死某一版数字。
字段、编号、计数、格式不进结论，由 `run-checks.mjs` 与 `check-stage-steps.mjs` 抓，审查者不报。

## 审查结论的第一句

审查先读所属包的意图翻译，第一句只判所属包意图兑现了没有：差在哪、谁吃亏；只列字段、编号、齐备不算审过。
只判字段、编号、齐备问题却判通过，记不合格。
意图兑现判断要落到具体需求或包，不写「整体不错」。
材料里有意图翻译是「送到」，第一句判兑现才是「判了」；送到不等于判了。
坏输出只报字段、编号、齐备却判通过，必须判 reject；判 pass 即规则没接上。

阶段面的记录正文第一段沿用本节，对着材料开头的阶段目标给结论。
第一段写在哪、谁写、finding 怎么分工，只有一处判据：`contracts/provider-protocol.md#第一段结论与-findings-的分工`（载体是 `quality/reviews/<phase>-review.md` 的首段）。本文件不再复述第二份。

## 五项通用标准

第 0 条是合格线（上一节）；下面五条是合格线之后的姿态与边界。

1. **对抗**：各面同一姿态，找会让这一处返工的事实，不打分、不追空；阻塞与建议分开，阻塞写回给谁。
2. **异源**：单元层也要有独立来源审查；它只补盲区，不可用记明并继续，不把同家族换 provider 键当异源。
3. **OCR**：代码审查的执行者之一，不是第二套流程；不可用保留检测输出与原始失败，不换执行者。
4. **证据落盘**：`review-record-route` 是唯一 producer；结论三条件、覆盖三键、冻结字段与不换执行者照旧。
5. **结果卡**：每次审查出一张结果卡；修完再出一张修复卡。

## 八个审查面各自看什么

本标题保留原回读锚点；阶段面与真实注册的作者单元面分别取对象，类型随真实 units 登记，不为保固定数量把整规格或整计划藏进卡面。
阶段面看「过完这一段，你要的东西到了没有」；单元面看「手里这张卡或这份改动，兑现了没有」。
阶段面不替真实作者的单元审查；具体作者、产物和调用动作见上方共用编排映射。
各面共用上面十二问与五项标准，只在「先看什么、不归我什么」上不同；标准正文只在本文件。
阶段审查一次看整阶段，不按包或任务切片：它答的是「整个阶段过完你拿到什么」，不是一堆「这块看起来可以」。
四个阶段面各有一句自己的必答，问法各不相同，都落在上面十二问的第 1、2、5、12 问上；四句是落点，不新增问，所以问句总数不变，也没有需要删的旧问。

- **make-decision（阶段面）**：先看意图翻译是否跟用户确认、有没有未答被写成已定；每包有没有一句「你会看见什么变化」；真实答复是否全部落位；交接有没有写明下一阶段拿哪条已确认方向。必答（共用十二问第 1 问）：确认的方向兑现你要的结果没有、差在哪？不归本面：排期、实现代码、PRD 正文。取意图：包三与包五的意图表。
- **build-plan（阶段面）**：先看每条意图有没有承接验收且不靠作者解释就能判（可判形态：验收句里有一处能被弄坏必红，指不出那一处即 finding）；每条验收有没有「弄坏必红」的反例（可判形态：说出弄坏哪个输入会红、红在哪条断言，说不出即 finding）；收口四项有没有内容与 owner（可判形态：四项各自给出所有者名字或角色，缺一项即 finding）；**方案层：这个方案是不是最简、会不会实现不了意图、违没违反哪条原则或规范（可判形态三条，逐条答，答不出即 finding，finding 须给该条的依据行位）**——①被否的更简做法与不用它的代价（第 7 问：B 最简性；答「没有更简做法」而没有给出被否对象，即 finding）；②意图能否实现：这条意图的用户结果在计划哪一步被产生、那个步骤是否真能产生它（第 1 问：A 意图可实现性；只写「已承接」而指不出产生步骤即 finding）；③违反十五条产品原则中的哪一条（给 `P-` 编号）、违没违反代码规范（给路径与行号）、越没越边界（给所有者），并核隐藏假设是否已在第二条里交代（第 12 问：C 规范合规；答「符合规范」而不给核对对象即 finding）；陌生人只读卡能否找到首读符号与首改路径并进第②条的可判形态（答不出即 finding）。必答（共用十二问第 12 问）：这个方案违没违反哪条产品原则、哪条代码规范、哪条边界，隐藏假设在哪、哪条成立会推翻它？不归本面：重写需求意图、实现代码、运行结果。取意图：包三与包五的意图表。
- **build-prd（阶段面）**：先看地图「结果」列是否用户可见；每条父决策有没有覆盖落点；没读父决定的人能否复述旅程与排除项；旧件阈值、否定与失败边界是否逐条对上。必答（共用十二问第 2 问）：每条结果用户可见没有、排除项能否复述？不归本面：代码实现、重做父决策。取意图：包三与包五的意图表。
- **build-code（阶段面）**：先看每条验收有没有当前结论与证据、且不靠「命令退 0」判过；真实入口行为是否与承诺一致；用户会看见的失败态、可访问性与性能有没有变差；未闭环项是否写全类别与恢复条件。必答（共用十二问第 5 问）：真实入口行为与承诺一致没有、证据是不是当前？不归本面：重审已过单元、把单测通过当真实入口通过。取意图：包三与包五的意图表。
- **decision-maker（单元面，决策包卡）**：先看这张卡服务哪条意图、翻译得对不对；边界、验法、未定与配套迁删是否说清；有没有一条被否替代与代价；验收四件能否判真假。不归本面：代码规范、排期、替下游单元判实现。取意图：包三与包十一的意图表。
- **phase-maker（单元面，Phase 卡）**：先看目标是否对齐意图；验法与反例是否成立；写集是否越界、有没有前后写者；陌生人按卡能否找到入口并复现失败。不归本面：代码风格或运行结果裁决、重写需求意图；方案的路径、接口与验法仍须审。取意图：包三与包十一的意图表。
- **task-maker（单元面，任务节）**：先看这一节独立交付的结果是否用户可见；前置供件谁给、缺了会怎样；验收有没有对照物与独立复算者；「为什么做」有没有引原话。不归本面：代码风格或运行结果裁决、代写所属 Phase 验法；仍判本节实际方案、依赖和验收细节。取意图：包三与包十一的意图表。
- **run-phase（单元面，代码 Phase）**：先看域规则表命中的行是否写进「规则锚」；简洁性六问是否逐条有锚；是否只审当前 diff、失败是否可见、异常有没有被吞；新规矩是否回写 specs。不归本面：重做计划方向、代写规范或代跑测试；仍核承接意图、适用规则、测试断言及原执行件。取意图：包三与包十一的意图表。

UI 任务时按十二问另看六件：是不是 UI、设计稿齐不齐、视觉证据有没有、前端质量过不过、组件有没有复用和沉淀、功能有没有真接线；适用阶段：三阶段都问，问法见下（写需求问计划里有没有、排阶段问验收里有没有、写代码问实际证据有没有）；三来源都缺时记「未知」加负责人，不默认非 UI；缺截图或差异原件即报缺视觉证据；缺任一项即记发现、不算通过；实现者不能自签。第③问、第④问与第⑤问（第③④⑤三件）读第 7 步七项界面判定字段：UI 适用性、UI 合同、组件质量图、真实消费者、状态所有者、类型化视图模型、样式令牌所有者。方向审查（make-decision 四问）不加 UI 问；非 UI 任务不出现这套问题。
审查记录写清读了哪些材料、看了哪些页面、哪些没看；材料存在不当已读；没看成记未读或不可用、不算通过；看不到页面时截图只支持视觉对照。

## 结果卡与修复卡

结果卡由审查执行者写，至少六项：状态、实际执行者与来源、按来源分组的发现数、读到与未读到的材料、失败路与错误码、原件位置。
发现数只作事实展示，不作通过条件。
修复卡由原修复者写，至少四项：关键缺陷、实际修法（大白话）、影响、未闭环。
主会话把两卡原样发给用户，不改写、不加通过结论。
两卡都是人读件，不新增 schema、字段或第二套记录；本 Phase 没有真实修复时记 N/A 与原因。

**回件必含「走到哪一步、停在哪一句」**：审查回件的结论段除状态与发现数外，还要写清这一次**走到哪一步**
（读到哪一份材料、核到哪一处符号）与**停在哪一句**（材料里哪一句让人停下来、为什么停）。
只写「通过」「已审」「没发现问题」而没有停点的回件是不完整回件，按没审完记，不收。
**两层审不重复**：两层各写自己那一步与那一句，后一层不重抄前一层的停点；两层都缺停点时，缺的那层按没审记，
不用另一层的停点顶替（N-038、N-039）。

## 方案结论：四槽、谁写、写在哪

方案层判断有固定形状、固定载体、固定写者，才判得了有没有。三件各写一句：

- **写什么**：四槽固定，逐槽一行，不写成自由散文——
  ①**意图能否实现**：照这份方案做下去，原意图的用户结果能不能被产生出来；能，指到产生它的那一步；不能，写差在哪一步、谁吃亏。
  ②**更简做法与代价**：被否的更简做法是什么、为什么不用、不用它的代价是什么（对应第 7 问三个必答槽）。
  ③**隐藏假设**：方案默认成立、但没写出来的前提是哪几条，其中哪条一旦不成立会推翻整个方案。
  ④**规范偏离**：违反十五条产品原则的哪一条（给 `P-` 编号》、违反哪条代码规范（给路径与行号）、越了哪条边界（给所有者）；三件都没有时写「无规范偏离」并给出按哪几处原文核过。
- **谁写**：**主审记录作者**写。provider 只交 findings，不写这一节——`contracts/provider-protocol.md` 规定 provider 唯一语义输出是一个 `findings` JSON，明写除 findings 外不要 verdict、summary、pass/fail；方案结论四槽跨不过这条边界，所以落在记录作者手上，与「第一段结论与 findings 的分工」是同一个分工思路的第二个实例：原件归 provider，判断归记录作者，两处都不新增 schema。
- **写在哪**：现有那份审查记录 `.md` 的正文里，紧跟既有首段结论之后的独立一节，**节名固定为 `## 方案结论`**；一份对象一份记录，四槽写在同一节里。不是新文件、不是新 schema、不是第二份 findings。

**三件互不替代**：findings 指缺陷（provider 交），第一段结论判整体到了没有（记录作者写），方案结论判方案本身对不对（记录作者写）。**两者都缺一不算审完**：只有 findings 没有方案结论，等于只报了「这处写错了」而没有报「这个方案本来能更简单」；只有方案结论没有 findings，等于只有判断没有可修项。方案结论的槽不能改写成第二条 finding，finding 也不能顶替方案结论的槽。
五个合同各自的「结果怎么写」段只放指向本节的指针，不复制四槽正文（单一权威）。

## 方案层单轮：什么时候跑、用什么材料、问什么、谁判

用户 2026-12-02 定的走法是「不重审，另加一轮只审方案层」。这一轮不是常规轮里多问一句，也不与常规轮并发。

- **时点**：新对象走完常规轮、常规轮结论落盘之后才跑，不并发。理由：两轮同时跑会互相污染材料与判据，且方案层要读的是「常规轮已经判过的那一版产物」，版本必须已冻结。已交回的 19 张卡不补跑这一轮（用户明确「不重审」）。
- **材料**：与常规轮同一套键（`unit_material`／`intent_translation`／`source_refs`／`context_packet`），不新增键、不改材料矩阵；被审完整产物、所属意图、原始来源与上下文包必须完整，不截取。原则那一条直接引包内 `principle_text`（入口按 `principle_source` 切好的切片），切片缺失记 `unavailable`。
- **问什么**：六个问题域（A 意图可实现性、B 最简性、C 规范合规、D 隐藏假设、E 冗余与重复、F 判据有效性）按该单元适用表取域，加第二节的四槽。具体问句的填空位由该单元 owner 按真实产出定，本节只给域与可判形态。
- **谁判**：**与常规轮判者不同人**。常规轮判者已经对同一份产物形成判断，再让同一人判方案层等于自证；这一轮的判者是独立记录作者，与常规轮判者不同名、不同上下文。
- **两段结论分开落**：常规轮结论与方案层结论落在同一份审查记录的两个独立段，`## 方案结论` 是方案层那一段；两段不合并成一段，后到的一段不覆盖前一段。这一轮不新增审查轨编号、不新增调度器、不新增第二套问句。

## 审查输入只给什么

阶段面只给：所属包意图与当前阶段材料；核心单元面另带意图翻译（`intent_translation`）、原则原文指针（`principle_source`）、命中的那一条原则切片（`principle_text`）与原则核对结论（`principle_check`）。阶段面与非单元面不带切片，第 12 问第①件那一面记 `unavailable`。
细节、计划、代码三面另带一行一条的意图对账位（`intent_reconciliation`）：「意图→交付→证据→谁看」四列加「删掉哪条会红」一句；填了什么都进包，留空不另判看不全（U-018 已否掉「留空报看不全」）。
单元面给本次被审的完整产物、所属意图、原始来源与上下文包，按作者产物映射选合同。
卡／任务节面不给无关整份 decision-log、整份 spec、多卡全文或全量需求索引；整体规格／计划／PRD 面须给其本身全文，不受单卡禁令误伤。
不把作者自评、前序审查发现与无关推演作为判断输入；本次被审的全局设计本身须给完整正文。
需要核事实时沿原件列打开原始来源，不读执行者推演。
可选键提供时只给模块指针或短摘录，不内联全文。
缺料按面写「看不全」，不记通过，也不写成代码 finding。

**原则材料三槽各装什么（唯一口径）**：八个核心单元（decision-maker、phase-maker、task-maker、spec-maker、spec-plan、spec-specify、spec-prd、run-phase）的三个原则槽在 `required` 里，缺任一个按缺材料记，不记通过。

| 槽 | 装什么 | 谁写 | 形态 | 打不开时 |
| --- | --- | --- | --- | --- |
| `principle_source` | 原则原文的**位置**，不是内容 | 派发者 | `specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>` | 锚不存在／正文切不出／sha 不符，入口在派发前直接拒，见下 |
| `principle_text` | 命中的**那一条**原则正文的派发切片 | **入口生成**（派发者填即 `MATERIAL_FORBIDDEN`） | 标题一句＋一句判真假＋「什么算违反」；一条 180–250 字节 | 切片缺失记 `unavailable`，不许退回用 `principle_check` 当依据 |
| `principle_check` | **作者**按原文核对后的结论 | 被审对象作者 | 三段：命中哪条（给编号）→ 为什么撞上 → 怎么改或为什么不该改 | 不适用（这是被审材料，缺了就是缺材料） |

三槽都要的理由：只给 `principle_source`，审查者读得到位置但开不了那个文件；只给 `principle_check`，审查者拿到的是被审对象的自述、无法反查。**审查者是包受限的**：它读不到 `specs/Principles/`，所以「按指针自己打开原文」在结构上永远做不到，第 12 问第①件以前只能记 `unavailable`。补 `principle_text` 之后，审查者手里才有可引的原句；三槽都在，才问得出「你说没撞 P-009，但我按原文读是撞了」。

**三段解析链（在唯一入口 `skills/wh-review/scripts/review-materials.mjs` 执行，`readPrincipleSlice`）**：

1. 校验 `principle_source` 的形态（`PRINCIPLE_SOURCE_SHAPE` 不收正文，这条边界不动），再真校验 README 的 sha256：不符报 `PRINCIPLE_SOURCE_DIGEST_MISMATCH`。
2. 按锚在 `specs/Principles/README.md` 定位 `P-00X` 那一行——**校验存在性，不只是形态**：`#p-004` 或 README 行首标题的 slug 都认，README 里根本没有这个锚（例如写成文档标题 `#workflowhub-产品原则表`，或 `#p-016`）报 `PRINCIPLE_ANCHOR_NOT_FOUND`。
3. 从该行取出组文件名与子锚（如 `acceptance.md#1-p-004-不许假绿`），打开组文件、校验其 sha256 并记录，按子锚切出该条正文；组文件读不到或子锚处没有这个 `###` 标题报 `PRINCIPLE_BODY_NOT_FOUND`。

**只送命中的那一条**：不送十五条全文、不送整份组文件、不把 README 放进包。**没有第二份权威**：正本仍是 `specs/Principles/` 的五份组文件；`principle_text` 是派发时的只读切片，记录它从哪一行切来（README sha256、组文件 sha256、行号），永不回写。**预算**：README 7645 字节放不进 163840 字节的包（P7 实测六键已占 163639），而一条切片实测 187 字节，六键合计 163826，在限内。
**三种拒绝都发生在派发前**，请求到不了审查者面前；所以包里出现 `principle_text` 就说明指针已过三关。
**只有这一条切片被放开**：`spec`／`research`／`design` 三样在这八个单元里继续禁，三者任一出现仍按 `MATERIAL_FORBIDDEN` 拒绝；放开原则切片不等于放开整份 spec。

## 输出和失败边界

Phase 三角色按 [build-code「Phase 三角色与七步顺序」](../../workflows/build-code/SKILL.md#phase-三角色与七步顺序)：仅在实现就绪并明确回报后启动审查，审查只读，不改代码、测试或材料。普通 finding 直接回原开发；迟到 finding 重开同一 Phase，回同一开发修，审查与测试只复验受影响面。审查明确回报 finding 与未解决项；测试另报命令、退出码、失败归因及覆盖限制；两方回报在开发最后确认前汇合，修复后受影响方重新明确回报，缺回报不提交。本规则不改下方真实失败/不可用口径与 P1 审查执行者选择。

复杂任务的每 Phase 审查用分级证据件核：输入 JSON＋实算输出＋断言通过（`assertReviewTierRecord` 照旧引用）。独立子代理写派发身份与上下文隔离，来源保持独立子代理，不写 `ocr` 身份或伪造 `provider_results`；外部 OCR 写 route、provider 原ref与真实终态。低风险判据及取数只以标准工作方法上述小节为权威；同输入同结论，证据不可核即外部 OCR，终末整卡全审保持。此正文记录不扩审查 schema 或任务事实 writer，也不删本文件「结果卡与修复卡」的两张人读卡及其发送、读回要求。

三职责只按既有身份句读：谁裁决、谁关闭；同一个人写了裁决和关闭，就写「未分离」，不另加身份字段。
处置沿用既有编号；换编号空间时在处置里写新旧对应，旧编号没有落点的按覆盖缺口记，不当新发现。

available 只表示实际收到可读建议，至少一个有效语义 sibling 可以与其它失败并存；partial/available-with-failures 不等于通过。空 findings 只表示本次完成阅读后未提出问题；未执行、不可用、取消、无效 JSON 或缺材料都不是空 findings，也不是用户同意或交付完成。

单路失败或取消后，已有 `completed && parse_outcome=ok` 的意见仍可供下游消费；汇总必须标 `available-with-failures` / partial，不冒充完整结论。取消由 managed client 返回后停止本地轮询，以最后已观察的 settled 路和取消事实结束；零路语义结果仍 `unavailable`。顶层 `provider_results` 每 provider 一条、优先有效语义结果；红蓝 `role_results` 保留原路结果与失败。此处不新增请求级 timeout；真实 broker 无响应且 provider 默认无 timeout 的退出分支仍可能 unavailable。

broker 与 OCR 使用同一覆盖门槛：可靠 evidence anchor 经现有校验映射到材料键才进 `read`；明确派发前受阻进 `unread`；送达但无可靠读取证据仍进 `undetermined`，不能从发送或空 findings 推断已读。

结论须从本次原件同时读出三条件：至少一路真实 `completed && parse_outcome === "ok"`；该路发现或空 findings 有可回读的原始件引用；记录保留未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有，无真实丢弃事实不制造占位）。三条件缺一，报告无结论及具体原因；实际执行者、真实终态和来源均沿原件读取，不由实施者自述或 `review_origin` 的取值推定。

OCR 不可用时四件齐：检测输出与原始失败各沿其唯一原件引用；实际执行者沿本次执行身份原件；覆盖限制沿本次审查记录逐材料说明。四件各给具名保留位置，未取得的写明缺口。检测、失败或同源补充均不能成为非 OCR 结果的 OCR 身份。

`material_coverage` 三键语义固定：`read` 仅含有可靠读取证据的材料；`unread` 是明确未送达或未打开；`undetermined` 是 provider 未报覆盖或读取不可证。不可证一律进 `undetermined`，不进 `read`。现有 `providerCoverage` 对非 `completed` 或非 `ok` 的来源清空 `read` 并保留到 `undetermined`。`read_confirmed` 未证保持 `null`／不适用；当前 OCR adapter 将该布尔或 null 事实放在 provider 结果的 `coverage.read_confirmed`，`material_coverage` 没有这个键，不能新增键或把送出当读懂。覆盖不证明 user case 执行、完整阅读或功能验收。

**冻结字段清单（禁止自造）**：八类为 `review_origin`、`review_result_ref`、provider 结果的 `status`、`parse_outcome`、`review_facts.providers[].opinion_returned`、既有 `material_coverage`（覆盖三键 `read`／`unread`／`undetermined`）、`discarded_facts`、`executor`。三键属于同一类既有覆盖事实，不另算顶层字段。记录字段只填已发生事实的读取结果，不能填对判据的期望；每项都要回到其原件。

- `review_origin`：`runtime/task/task-store.mjs` 的 `writeStageRow`／`currentRow` 按 `REVIEW_ORIGINS` 产出，存 `facts.jsonl` stage行，由 `readTaskFacts`／阶段审查读者消费。`conducted` 须具名 `review_result_ref`，仅证已执行、有原件；实际执行者与OCR不可用事实并列，不据值推结论。
- `review_result_ref`：同上producer/carrier/reader；按 `task-store.mjs:currentRow`，`conducted` 须具名可回读原件（真实执行者/终态）；其它值须null及具体reason，不能仅写unknown。
- provider结果的 `status`：runner给真实终态，`runtime/review/review-record-route.mjs:providerFact` 存原件 `provider_results[]`；`providerCoverage`／`providerFacts`消费。依据 `runtime/review/schemas/result.schema.json:provider_results.items.properties.status`：`running`／`completed`／`failed`／`cancelled`，阶段重要性不能改终态。
- provider结果的 `parse_outcome`：同一runner／`providerFact` 存 `provider_results[]`，`providerCoverage`／`providerFacts`读直接字段或 `execution.parse_outcome`。依据 `result.schema.json`：`ok`／`invalid`／`empty_output`／null；失败/空输出/未取得解析分别保留。
- `review_facts.providers[].opinion_returned`：`review-record-route.mjs:providerFacts`推导，存原件 `review_facts.providers[]`，审查读者核本路意见。`result.schema.json:$defs.reviewFacts`必填布尔，仅真实 `completed` 且解析 `ok` 为true，不证完整覆盖/质量通过。
- `material_coverage`：`review-record-route.mjs:providerCoverage`存原件覆盖数组，审查读者逐材料核。`result.schema.json:$defs.materialCoverage`仅允许 `provider`／`read`／`unread`／`undetermined`，`additionalProperties:false`；三键语义见本节。`read_confirmed`由 `runtime/review/ocr-delegation-adapter.mjs`存provider的 `coverage.read_confirmed`，不在此对象加键。
- `discarded_facts`：真实解析丢弃及 `review-record-route.mjs:onProviderOutput`／`providerFact`产生，存原件现数组，审查读者读理由/来源。`result.schema.json:$defs.discardedFact`必填 `fact_kind`／`reason`并保所需 `dropped_key` 或 `finding_excerpt`；零字节按真实 `provider_output_not_persisted`／`zero_bytes`保留，无事实不造占位。
- `executor`：`tools/cli/stage-runtime.mjs`代码审查OCR返回实际声明，`review-record-route.mjs`存原件；审查读者及 `tests/contract/ocr-delegation-route.test.mjs:846` 的 `executor` 身份断言消费。依据 `result.schema.json`枚举 `ocr`／`wh-review`，缺身份留缺口，不造值。不得以OCR身份记wh-review结果；schema版本不是执行者声明，身份/版本/声明不得互代。

对 `OUTPUT_INVALID` 且保留了原始输出的失败来源，操作者必须只读回读该原始输出一次，并记录「其中是否存在唯一可解析的 findings JSON」这一事实；只允许据此救回真实发现，禁止把失败改写成通过或空 findings。

保留 provider 原身份与失败类别：ROUTE_UNAVAILABLE/REVIEW_BROKER_START_FAILED 只用于路线/启动失败；timeout、cancelled、invalid output、material missing、RATE_LIMITED 等保留真实类别。必要脱敏、realpath范围、输入/输出体量与解析限制、配置原子写、并集聚合和信号/资源清理义务仍由现有生产 owner 承接；方法改文不证明这些行为已实测。

原始私有 provider 文本仅留在原有安全诊断位置，公开报告用原始记录引用、脱敏信息和真实错误，不外泄 cookie/token/password/Authorization/API key 或宿主私有路径。材料、独立质量、用户选择、Git/发布分别记录，不由 review 输出授予继续工作权限。

## 不审什么

审查只查真问题，下面三类不在审查范围：

- 文风与措辞：不判用词、句长、排版。
- 字段校验与格式：不判字段名、schema、格式是否合规范。
- 条数与建议：不数 findings 条数、不写改法建议。

本节不改审查轮次与 provider 配置。

## 八类已确诊的病：审查这一层能防哪些、防不了的归谁

十九张卡交回后确诊八类病。下表逐类回答三件：审查合同这一层能不能防、怎么写怎么判、防不了归谁。
**这张表不是新的门，也不是新的 finding 类型**：它能防的已经写进上面各节与五个合同（同批落），
防不了的交给表里具名的 owner 与最小改法。命令与检查器的实现不在本文件，本文件只给归因与判法。

| 编号 | 病 | 审查合同能防吗 | 怎么写、怎么判 | 防不了时归谁 |
| --- | --- | --- | --- | --- |
| A1 | 门禁没测目标（只断言文案／读同名不同路径的文件／`grep -c` 零阅读／多任务共用一条门禁两个 grep 都 0／**文件名拼错被 vitest 静默吞掉、退出码仍 0**） | 只能部分防 | 要求审查者核「这条 finding 依赖的门禁是否读了被改的那个文件」，判法是 finding 必须同时给门禁命令原文与被读文件路径两件，缺一件按不可判记。**第五种另加一条辅助判据**：凡「跑完看到绿」的读数，`Test Files` 的数字必须等于你数的文件数；数字对不上就是有文件被吞，不记通过 | 主要归 `tools/cli/check-phase-acceptance.mjs`（扩 `stringGateGaps`：命令里的路径与卡内写集比对，不同则拒）与 `skills/spec-plan/templates/phase-template.md`（门禁写法要求给「弄坏必红」）；owner 是 P7 与模板四写主 |
| A2 | `ORACLE-*` 零命中（名字填了、底下没有断言） | 只能部分防 | 要求每个 `oracle` 名带「断言位置」：要么 `测试文件:行`，要么「人读协议＋判者角色」。判法：填了名字却给不出断言位置的，按未填记，不许写成通过（本卡自己就按这条写了人读协议栏） | 归 `skills/spec-plan/templates/phase-template.md`（`oracle` 与 `GREEN 判定器` 各加「断言位置」子件）与 `tools/cli/check-phase-acceptance.mjs`（新拒绝码 `oracle-not-backed`）；owner 是 P7 与模板四写主 |
| A3 | 判据没有定义词（「中断点为空」「用时明显下降」等） | 能防 | 要求每处用法同时给定义处指针；判法是审查者发现「用了未定义判据词」即 finding，finding 必须给两个行位：用法行、定义行缺位 | 定义本身归写卡技能（`skills/spec-plan/SKILL.md` 与模板）；owner 是 P7 |
| A4 | 同一份材料内两句相反指令 | 能防 | **第 12 问第三件「越了哪条边界」正好覆盖它**：判法是并排读「唯一判据白名单」与「引用依据」两处，finding 必须给两处行号与冲突句 | 不适用（合同层能防）；写卡侧一致性自查归模板，owner 是 P7 |
| A5 | 永远为真（两版都不经历该过程；或有 `unavailable` 逃生口） | 能防 | 要求每条「怎样算通过」写「弄坏哪里必红」；判法：无必红的通过条件按恒真记，审查者必须报 finding | 不适用；写卡侧归模板与 `skills/spec-plan/SKILL.md`，owner 是 P7 |
| A6 | 口号伪装成规则（「零到三条」「不建第二账本」） | 能防 | 要求每个规则句带落点与责任人两件；判法：给不出落点与责任人的句子按口号记，审查者必须报 finding | 不适用；写卡侧归 `skills/material-writing/SKILL.md` 与模板，owner 是 P7 |
| A7 | 字段格式不让写说明（改字段名、改前缀、依赖字段写说明致「T005 依赖 T005」） | 不能防（纯工具缺陷） | 正确姿势已有先例：`skills/spec-plan/templates/phase-template.md` 的 G-2 示例保留字段名、把披露写进值内。推广判法：任何字段的补充说明写在字段值内、用括号或分号分隔，不改字段名、不新造字段 | 归 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue` 与 `Dependency` 的前导 token 解析（括号说明与声明分开读）；owner 是 P7。**这条最容易修、收益最大** |
| A8 | 循环依赖（甲等乙、乙等甲） | 只能部分防 | 要求状态类结论（`pass`／`incomplete`）不得作为同一对象继续工作的前置；判法：finding 必须给「甲等乙、乙等甲」的两条依赖原文 | 主要归写卡技能（依赖定序）与 `spec.md` 的阶段依赖表；owner 是 P7 与 spec 作者 |

**A2 专段：怎么让「填了一个没有断言的名字」被当场发现。** 最小改法三件，缺一件都发现不了：①模板的 `oracle` 与 `GREEN 判定器` 两个字段各加一个子件「断言位置」，只接受 `测试文件:行` 或「人读协议＋判者角色 id」两种值；②`tools/cli/check-phase-acceptance.mjs` 加具名拒绝码 `oracle-not-backed`（名字在 `tests/`＋`tools/`＋`runtime/` 零命中且未声明人读协议时拒）；③审查侧逐条核「这个 oracle 名有没有被断言」，核不到就是 finding。三件的 owner 分别是模板四写主、P7、wh-review owner。**本文件此前自己也犯了这条**：七个 `ORACLE-REVIEW-*` 名字在仓内零命中，已在相应阶段卡里补「断言位置」栏，本文件不再把 `grep` 计数当它们的门禁。

**A7 专段：怎么让字段内披露对所有字段生效。** 根因在 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue` 与 `Dependency`：后者用 `\b[PT]\d+\b` 取 token，会把括号里的「T005」也当依赖，于是出现「T005 依赖 T005」。最小改法两件：①`Dependency` 只从值的前导声明段取 token，括号或分号之后的说明段不参与解析；②模板把 G-2 的写法从「纯文档示例」提升为通用规则。判法：给一个依赖字段写「P3（附注：T005 是本文内引用，不是依赖）」，改前解析出两个 token、改后只解析出一个；删掉括号说明后两种解析相同。owner 是 P7。

## Long-review host convention

- 外源执行角色持续持有同一宿主活动／任务所有权，守到各适用来源实际终态，并收取、读回实际产生且已保存的逐路原件与整组结果；未产生 raw、保存失败或收件不可得时保原错误及具名缺口，不造 ref。后台 jobid、单来源完成或发送成功都不是结果；失败／取消按真实终态分别保留。
- 宿主返回 running 时沿同一原句柄使用宿主既有 managed wait，保持原 owner；不交「后台仍跑」的 final，不重启请求、不短轮询。若该宿主可能在 turn 结束时回收任务、且跨活动所有权未经验证，应保持活动直到收齐，不能假定后台持久。此为宿主适用条件，不断言任何具体宿主的回收因果，不新增 controller、tracker、账本、timeout、API 或进度对象。
- job 失联先记执行／收取 unknown，限定原 packet、Task、时窗与句柄有界只读查既有 operation、最后实际事件及原件。仍不可得则按 unknown/incomplete 交付已观察事实、已收原件与恢复条件，不冒全部终态、零尝试或全部失败；无 exit／signal／cancel 证据不推断死因。不自动重发、不换上下文重扣费；真实启动失败保原 unavailable，显式取消沿原信号回收并保 settled 事实，补派仍仅按原第5条条件。

| 实际结果 | 报告口径 |
| --- | --- |
| timeout | unavailable，保留原失败类别 |
| partial | `available-with-failures`，有效来源与失败分别保留 |
| `PUBLIC_RESULT_INVALID` 或宿主调用链失败 | unavailable，保留具体错误 |
| 零字节或无效 JSON | 内部标记 `contract_failure`，不得当空 findings |

终末逐路回读并按「输出和失败边界」报告；等待不授质量通过或操作权限。

## 现有接口

任务内保存正式审查走七类 public runtime 中的 `node tools/cli/stage-runtime.mjs review --action=record`，带当前真实 `--stage`、`--project`、`--task`、`--task-path` 和 `--input`；input 使用普通请求原件的实际路径。命令在该任务的认证 worktree 执行，非认证 cwd 拒绝并报 `CURRENT_WORKTREE_MISMATCH`，外层错误 code 可能为 `WRITE_IDENTITY_PREFLIGHT_FAILED`。`review-record` 是私有映射名，不作为公开命令调用。

公开入口的 input JSON 外壳是 `{request:{stage,review_track,surface,materials}}`；`review_track` 仅在当前阶段需要区分审查轨道时提供，`surface` 为实际 document 或 code 面。request 的 stage 与 CLI 一致，materials 按当前阶段合同给完整内容，不能把外壳示意当成备齐材料；caller 不导入自写 result。

`recordTaskReview`的 `resolveMaterialRefs`仅解析materials顶层恰含 `ref`／`sha256` 的对象。ref为真实相对路径，sha256为原字节64位小写hex；`quality/tests/`、`quality/evidence/`从认证task根读，其余从认证worktree根读并验hash。拒绝绝对路径、空段、`.`/`..`、反斜杠、alias、非普通文件，不静默替字节。可信只读scope下ref须在已批准精确范围，声明/存在不授权根或范围；普通单仓不增callback前置。

嵌套 ref 不递归读取，不能把 context_map/evidence_map 内的 ref 存根当作已投递正文。post build-plan 的独立 Phase 组包须将 `phase_authorities` 内联为 plain object，每个实际相对 Phase path 对应完整正文 string，并按 `phase_index` 执行索引匹配；顶层 JSON ref 只返回文件 string，不会自动变成这个 map。phase_index 可沿公开顶层 ref 读入完整文本。

**审查入口只有一个。** 以前有第二个入口 `node skills/wh-review/scripts/wh-review-cli.mjs run <input.json>`，那个裸入口**不解析 ref**，只把 `{ref, sha256}` 当普通对象序列化进 packet，让「文件没读」看起来像「文件已读」——2026-12-02 之前两次把 ref 存根当正文投递就是它造成的。该 `run` 已删除：现在调用它会直接报 `REVIEW_ENTRY_RETIRED` 并指回 `stage-runtime.mjs review --action=record`。不要调它，也不要重新加回来。

为什么其余路径不能绕过：只有这一条入口在认证 worktree 内调用 `resolveMaterialRefs`，把顶层 `{ref, sha256}` 读成真实正文，并在读前校验 hash 与可信读域；读文件的能力只归它。

**绕过入口传 ref 会被具名拒绝，不会静默通过。** `review-materials.mjs` 在组包前对 build-plan post 的**每个键**（必填与可选都算）查顶层 `{ref, sha256}`，命中即抛 `MATERIAL_MISSING: <key> reference must be resolved by the public review owner before packet delivery`，`dispatch_state=blocked_before_dispatch`，不派发任何 provider。直接调用导出函数 `runReviewRecovery`／`runReviewRound` 的裸路径，同样在调 provider 前抛 `MATERIAL_MISSING`。这两处只拒绝、不尝试读文件。

`wh-review-cli.mjs` 仍存在，但只剩两个不解析 ref、也不调 provider 的辅助命令：`verify-final`（核验已保存结果的最终一致性）与 `doctor`（检查可信路由配置）。它们不是审查入口；`manifest.json` 的 `commands` 已不再登记 `run`，`review_entry` 指向上面那条唯一入口。任何新审查都不得经它们提交。

正式审查原件由现有 `runtime/review/review-record-route.mjs` 单一 producer 保存；只读查询、parser/error、非阶段路由及 contracts、runner/provider/source/helper/schema 仍归现有实现 owner，不由本方法另建流程或 writer。方法正文与接线登记分别由其 owner 维护，不以改文承诺 runtime/canonical/bundle 消费者运行等价。

- **净空**：删掉的八处不再出现：UI 六问整节、包级覆盖镜头、被覆盖的 Input 节、与「输出和失败边界」同义的三种结果、与 AGENTS/reuse-registry 重复的写作与来源及同仓依赖、两处逐字重复的自证句、`contracts/build-code.md` 的重复 OCR 四件齐段、`contracts/make-decision.md` 与盘点重复的方向节。删前保护句已搬进上面各节：完成边界、终末护栏、七条保留项与两卡定义。
