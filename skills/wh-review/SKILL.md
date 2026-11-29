---
name: wh-review
description: 文档审查保留真实发现与失败；代码调用读取 Long-review 等待方法，OCR 不可用如实记录，同源补充轴独立执行。
---

# wh-review

## 分工与真实消费者

wh-review 执行 make-decision 方向/细节、build-plan 合并及 build-prd 文档审查。复杂任务 build-code 每 Phase 一次独立代码审查，按 `docs/standard-workflow.md`「三审查点与结论真实性」的 U-020 授权与 `runtime/review/review-policy.mjs` 的 `reviewTierFor` 选择执行者；低风险独立子代理，高风险或影响说不清外部 OCR，build-code 终末整卡固定外部 OCR 全审。小改动与普通任务审查方式不变；每次代码调用读取本文件 Long-review 等待方法，不因此改用 wh-review 执行。OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。architect-code-review 是同源补充轴，独立执行，与 OCR 可用性无关；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。具体 Phase/终末审查范围与补充派发读取当前 `workflows/build-code/SKILL.md` 或 `workflows/build-code/SKILL.md#最后-phase终末承接`。

镜头沿现 `stage-skill-plan.json`：build-plan 合并审查的三个 lens 为 review、simplicity-guard、plan-eng-review，UI 条件另取 plan-design-review；build-code 取其自身登记的 simplicity-guard/review，终末取 review，不把计划三镜头搬成新的代码审查点。每 Phase 同源 Standards/Spec 两面必派互不继承上下文的独立执行者；只消费 `workflows/build-code/SKILL.md`「同源补充轴」与「Phase 三角色与七步顺序」的唯一派发规则，不能用一人两栏或实施者自审替代。review_host 只做 OCR 长等待宿主；真实失败与覆盖仍按本文件原合同保存。任务用户明确的轮次限制只约束该任务，已返回意见后修复与定向复验不新派正常审查；不因修后未重审宣称通过。

stage-skill-plan.json 仍在本技能原路径提供 required_skills/optional_skills：文档组包读者和 OCR 合同/lens 适配读者复用这些声明。它是选材，不是另一个调度器或审查点；不会把它搬入 runtime/review。历史 build-spec 登记退出当前调用，旧集成审查不恢复为正常节点。

## 共用十一问

八种审查每次派发都问同一套共用十一问，不另起第二套，也不分院派或红蓝两路。
1. 意图兑现了没有：这条需求或方案的意图兑现了没有，差在哪、谁吃亏？
2. 这一处要改什么，改完谁看见什么变化？
3. 为什么必须改，不改会怎样？
4. 边界在哪，什么不做、哪部分归别的阶段或单元？
5. 怎么验，看到什么算过、故意弄坏哪里必红、谁在何时跑？
6. 证据在哪，现状与调研够不够、有没有只看一面、哪里没看成？
7. 有没有更小、更简单、改动更少的做法，为什么不用？
8. 藏了哪些没写出来的假设，哪条会推翻它？
9. 是不是做复杂了、过度兜底，或只做新功能漏了配套？
10. 配套要改、迁、删什么，谁受影响，跨单元接口谁先写、谁接收？
11. 还有什么没定、谁定、最晚何时，下游只读这一处能否接续？

十一问是上限，也是唯一一套；新增必答先合并或删掉一条旧问。
八面「先看」各四条与 UI 六件只是十一问在本面的落点，不新增必答。
合计数仍十一问；合同测试断言每面必答条目数不超过十一。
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
1. **对抗**：八面同一姿态，找会让这一处返工的事实，不打分、不追空；阻塞与建议分开，阻塞写回给谁。
2. **异源**：单元层也要有独立来源审查；它只补盲区，不可用记明并继续，不把同家族换 provider 键当异源。
3. **OCR**：代码审查的执行者之一，不是第二套流程；不可用保留检测输出与原始失败，不换执行者。
4. **证据落盘**：`review-record-route` 是唯一 producer；结论三条件、覆盖三键、冻结字段与不换执行者照旧。
5. **结果卡**：每次审查出一张结果卡；修完再出一张修复卡。

## 八个审查面各自看什么

八面是四个阶段面加四个单元面。八处是八个调用点，八面是八种审查类型，一处对应一面。
阶段面看「过完这一段，你要的东西到了没有」；单元面看「手里这张卡或这份改动，兑现了没有」。
阶段面不替四支技能做逐包、逐任务、逐 Phase 的单元审查；单元审查只在四支技能里发生。
八面共用上面十一问与五项标准，只在「先看什么、不归我什么」上不同；标准正文只在本文件。
阶段审查一次看整阶段，不按包或任务切片：它答的是「整个阶段过完你拿到什么」，不是一堆「这块看起来可以」。
四个阶段面各有一句自己的必答，问法各不相同，都落在上面十一问的第 1、2、5、11 问上；四句是落点，不新增问，所以十一问总数不变，也没有需要删的旧问。

- **make-decision（阶段面）**：先看意图翻译是否跟用户确认、有没有未答被写成已定；每包有没有一句「你会看见什么变化」；真实答复是否全部落位；交接有没有写明下一阶段拿哪条已确认方向。必答（共用十一问第 1 问）：确认的方向兑现你要的结果没有、差在哪？不归本面：排期、实现代码、PRD 正文。取意图：包三与包五的意图表。
- **build-plan（阶段面）**：先看每条意图有没有承接验收且不靠作者解释就能判；每条验收有没有「弄坏必红」的反例；收口四项有没有内容与 owner。必答（共用十一问第 11 问）：陌生人只读卡，能否找到首读符号与首改路径？不归本面：重写需求意图、实现代码、运行结果。取意图：包三与包五的意图表。
- **build-prd（阶段面）**：先看地图「结果」列是否用户可见；每条父决策有没有覆盖落点；没读父决定的人能否复述旅程与排除项；旧件阈值、否定与失败边界是否逐条对上。必答（共用十一问第 2 问）：每条结果用户可见没有、排除项能否复述？不归本面：代码实现、重做父决策。取意图：包三与包五的意图表。
- **build-code（阶段面）**：先看每条验收有没有当前结论与证据、且不靠「命令退 0」判过；真实入口行为是否与承诺一致；用户会看见的失败态、可访问性与性能有没有变差；未闭环项是否写全类别与恢复条件。必答（共用十一问第 5 问）：真实入口行为与承诺一致没有、证据是不是当前？不归本面：重审已过单元、把单测通过当真实入口通过。取意图：包三与包五的意图表。
- **decision-maker（单元面，决策包卡）**：先看这张卡服务哪条意图、翻译得对不对；边界、验法、未定与配套迁删是否说清；有没有一条被否替代与代价；验收四件能否判真假。不归本面：代码规范、排期、替下游单元判实现。取意图：包三与包十一的意图表。
- **phase-maker（单元面，Phase 卡）**：先看目标是否对齐意图；验法与反例是否成立；写集是否越界、有没有前后写者；陌生人按卡能否找到入口并复现失败。不归本面：代码规范、实现细节、重写需求意图。取意图：包三与包十一的意图表。
- **task-maker（单元面，任务节）**：先看这一节独立交付的结果是否用户可见；前置供件谁给、缺了会怎样；验收有没有对照物与独立复算者；「为什么做」有没有引原话。不归本面：代码风格、实现细节、重写所属 Phase 的验法。取意图：包三与包十一的意图表。
- **run-phase（单元面，代码 Phase）**：先看域规则表命中的行是否写进「规则锚」；简洁性六问是否逐条有锚；是否只审当前 diff、失败是否可见、异常有没有被吞；新规矩是否回写 specs。不归本面：计划意图、规则正文、测试与材料。取意图：包三与包十一的意图表。

UI 任务时按十一问另看六件：是不是 UI、设计稿齐不齐、视觉证据有没有、前端质量过不过、组件有没有复用和沉淀、功能有没有真接线；适用阶段：三阶段都问，问法见下（写需求问计划里有没有、排阶段问验收里有没有、写代码问实际证据有没有）；三来源都缺时记「未知」加负责人，不默认非 UI；缺截图或差异原件即报缺视觉证据；缺任一项即记发现、不算通过；实现者不能自签。第③问、第④问与第⑤问（第③④⑤三件）读第 7 步七项界面判定字段：UI 适用性、UI 合同、组件质量图、真实消费者、状态所有者、类型化视图模型、样式令牌所有者。方向审查（make-decision 四问）不加 UI 问；非 UI 任务不出现这套问题。
审查记录写清读了哪些材料、看了哪些页面、哪些没看；材料存在不当已读；没看成记未读或不可用、不算通过；看不到页面时截图只支持视觉对照。

## 结果卡与修复卡

结果卡由审查执行者写，至少六项：状态、实际执行者与来源、按来源分组的发现数、读到与未读到的材料、失败路与错误码、原件位置。
发现数只作事实展示，不作通过条件。
修复卡由原修复者写，至少四项：关键缺陷、实际修法（大白话）、影响、未闭环。
主会话把两卡原样发给用户，不改写、不加通过结论。
两卡都是人读件，不新增 schema、字段或第二套记录；本 Phase 没有真实修复时记 N/A 与原因。

## 审查输入只给什么

阶段面只给：所属包意图与当前阶段材料；六面另带意图翻译（`intent_translation`）与原则核对结论（`principle_check`）。
细节、计划、代码三面另带一行一条的意图对账位（`intent_reconciliation`）：「意图→交付→证据→谁看」四列加「删掉哪条会红」一句；填了什么都进包，留空不另判看不全（U-018 已否掉「留空报看不全」）。
单元面只给：所属包意图、当前单元材料、卡、原文三件与六列、上下文包。
不给：整份 decision-log、整份 spec、六卡全文、全量需求索引。
不给执行者的调研、设计、自评与卡末推演。
需要核事实时沿原件列打开原始来源，不读执行者推演。
可选键提供时只给模块指针或短摘录，不内联全文。
缺料按面写「看不全」，不记通过，也不写成代码 finding。

## 输出和失败边界

Phase 三角色按 [build-code「Phase 三角色与七步顺序」](../../workflows/build-code/SKILL.md#phase-三角色与七步顺序)：仅在开发完成并明确回报后启动审查，审查只读，不改代码、测试或材料。普通 finding 直接回原开发；迟到 finding 重开同一 Phase，回同一开发修，审查与测试只复验受影响面。审查明确回报 finding 与未解决项；测试另报命令、退出码、失败归因及覆盖限制；两方回报在开发最后确认前汇合，修复后受影响方重新明确回报，缺回报不提交。本规则不改下方真实失败/不可用口径与 P1 审查执行者选择。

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

## Long-review host convention

- 由专用审查子代理在一个连续 activation 承接一个同步请求，守到整轮 settled：全部真实 provider 终态且正常已启动请求的正式记录可读，才 final 交付。单来源完成不算整轮完成；失败/取消也算终态。
- 宿主返回 running 时沿同一 job 使用宿主既有长等待，保持 owner 活动；不 final、重启请求或短轮询，不留待下次 activation 收尾。跨 activation 所有权持久性未经验证时保持同步 owner；不新增 tracker、状态、timeout、API 或进度对象。
- 启动失败或未知 job 使正式记录无法取得时，按真实失败/unavailable 交付；显式取消沿既有信号回收并保留 settled 来源事实，未知保持未知。补派仍仅按第5条。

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

裸 `wh-review-cli.mjs run` 不解析 ref：它接收审查请求本身，没有公开入口的 request 外壳，材料必须先内联完整字节；ref 对象只会被 packet 序列化，不能冒文件已读。该旧 CLI 仍保留 run、verify-final、doctor 三个真实接口，按实际脚本参数调用；它们与公开七类 runtime 的职责分别保留，不新增 flag/public command 或 legacy bridge。

正式审查原件由现有 `runtime/review/review-record-route.mjs` 单一 producer 保存；只读查询、parser/error、非阶段路由及 contracts、runner/provider/source/helper/schema 仍归现有实现 owner，不由本方法另建流程或 writer。方法正文与接线登记分别由其 owner 维护，不以改文承诺 runtime/canonical/bundle 消费者运行等价。

- **净空**：删掉的八处不再出现：UI 六问整节、包级覆盖镜头、被覆盖的 Input 节、与「输出和失败边界」同义的三种结果、与 AGENTS/reuse-registry 重复的写作与来源及同仓依赖、两处逐字重复的自证句、`contracts/build-code.md` 的重复 OCR 四件齐段、`contracts/make-decision.md` 与盘点重复的方向节。删前保护句已搬进上面各节：完成边界、终末护栏、七条保留项与两卡定义。
