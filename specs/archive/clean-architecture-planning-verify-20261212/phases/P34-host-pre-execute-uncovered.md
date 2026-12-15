# Phase P34 — 宿主执行前检查点：三项如实记未覆盖，不造假门

读者：本 Phase 的执行者（run-phase）、独立审查与独立读者、以及下一位要判断「宿主三项到底接没接」的包作者。
本卡只写本 Phase 的交付与验收判据；全局产品契约与 42 条需求原文在任务证据根，本卡不复述。

> 编号说明：设计包名是 P14（上下文包 `quality/evidence/breakdown/package-context-pack.md:616` 的 `## P14` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P34**。
> 路线说明：本任务路线是 **planning**（`workflows/make-decision/flows/planning/`）；被测对象是宿主三个动作的
> 覆盖记录，不是 planning 流程本身。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，
> 文件末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`prepare`（`dsh-tools/src/pipeline.ts:305`）、`tools/pre-execute`（同文件 `:314-317`）、
  `subagent` 参数（`dsh-tool-subagent/src/index.ts:235-251`）、`send_message` 参数
  （`dsh-tool-subagent-control/src/index.ts:50-58`）、`assistant/message` 落盘
  （`dsh-agent-loop/src/agent.ts:556-565`）。
- 首改路径：**产品仓不改**；首个写文件是任务证据区
  `quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`（事实表），
  再写 `.../coverage/host-pre-execute-coverage.md`（三项记录）。
- 判错动作：跑 `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs`，今天 exit 0；若哪天变成非 0，说明有人真造了一个仓内检查点，
  本卡的「不造假门」结论必须重判。再跑 `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`，
  期望 `形状合规`。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P14/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 14），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 首卡六项（写卡人自答，读卡人可回读）

| 项 | 本卡答案 |
| --- | --- |
| 目标 | 一个没参与写的读者能读出：宿主三个动作（展示／发送／启动代理）各未覆盖、谁负责、什么条件能恢复，且没有任何一处声称已接入；仓库里没有新增假门。 |
| 操作 | T001 只读核当前 DSH 与仓内调用点，出事实表；T002 写三项未覆盖记录与「不造门」决定；T003 独立读者四问＋坏记录必须被拒；T004 下游移交与 no-fake-surface 自检。四任务串行。 |
| 成立条件 | DSH 运行版本可读（本次 `0.2.3-alpha.4`）；仓 HEAD 可读（`55dc65c1`）；不授权改用户 profile；读者与写者不同上下文。 |
| 成败信号 | 成功＝事实表每条有版本＋文件:行＋读取命令；三项记录齐；读者四问答全；坏记录被拒；`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs` 仍 0（cwd=$REPO）；`skills/workflowhub-host-protocol/SKILL.md` sha 不变。失败＝任一项写成「已接入」、缺 owner／恢复条件、造了 `tools/pre-execute*`、或读者放过了坏记录。必须失败的坏例：坏记录写「展示已接入」且缺发送 owner，读者必须拒。 |
| 真跑或替代边界 | 机器面只证「仓内没有假门」「文件 sha 未变」「Phase 卡形状合规」；宿主事实是只读源码与运行版本，不证宿主真的能拦；**不做宿主侧正负对照**（没接上），记录里明写。 |
| 执行者与原件 | 执行者 `p34-host-prober`／`p34-record-author`／`p34-reader`／`p34-handoff-author`；判者 `p34-fact-reader`／`p34-record-reader`／`p34-reader-checker`／`p34-handoff-reader`／`p34-delivery-reader`；原件在 `$TASK/quality/evidence/build-code/P34/`（`host-probe/`、`coverage/`、`reader/`、`handoff/`、`delivery/`、`selfcheck.txt`）；收敛推导在 `quality/evidence/converge/P14/`。 |

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R36 一行＋R15/R17 不承接一行，六列表 |
| 设计必须逐条有源（唯一判据） | written | D1–D7＋删除测试＋内部调研＋无源自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后、风险与未决 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 12 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 交 P25／P26／P31 与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 收敛推导与宿主读数原件在 `quality/evidence/converge/P14/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一份可回读的「宿主执行前检查点覆盖记录」：展示／发送／启动代理三行各写
  `uncovered` 或 `blocked`，每行有「现在能不能拦、什么算接上、谁负责、什么条件恢复、不声称什么」；
  一个没参与写的读者能照着它回答四问，并拒绝一份写「展示已接入」的坏记录。
  仓库里**没有**新增 `tools/pre-execute*`、插件、hook、schema 或开关。
- **非目标**：不做真实宿主接入；不装插件；不改用户 profile；不写产品代码；不改
  `skills/workflowhub-host-protocol/SKILL.md` 与 `dispatch.mjs` 文案；不读宿主会话；
  不写 spec 与 AC 终稿；不改 `phases/index.md`；不替 P25／P26／P31 关它们的残余风险。
- **与相邻 Phase 的区别**：P27（P7 包）铺「摘掉一道门就有人拦」的回归网；P29／P30 装需求闸与研究门；
  P24／P25／P26 装规划步门；P31（P11 包）记「规划级真实会话的宿主回执未取得」（E04）。
  **P34 只做一件 R36 的事**：把宿主三个动作的**执行前检查点覆盖**写成可回读记录，
  并明确「brief 生成成功／repo display 回执／聊天记录」都不等于宿主已拦。P34 不合并 E04，也不替它补回执。
- **依据**：
  - 需求 R36：`quality/evidence/requirements/consolidated-42.md:324`；意图翻译
    `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:447-460`。
  - 包定义与设计指令：`package-context-pack.md:616-655`（「缺生产 caller 记未覆盖」「不改文案」）。
  - 旧调研：`quality/evidence/research/2026-12-12-003-code-state-and-clean-architecture.md:113-120`
    （DSH `0.2.2-rc.5` 的三项未覆盖结论；本卡按 `0.2.3-alpha.4` 重核）。
  - 架构边界：`docs/adr/0024-remove-host-session-binding.md:17-20`（不读宿主会话）；
    `runtime/interface/runtime-facade.mjs:3-11`（公共面恰七类，不含宿主）。
  - 代码现状（目标仓 HEAD `55dc65c1`，2026-12-13 读数，原件 `converge/P14/readiness/01-repo-probe.txt`）：
    `tools/` 只有 `cli/`；`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs` 与 `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute` 都 exit 0；
    `grep -rn "tools/pre-execute" runtime tools skills workflows tests` = 0；`startActivation` = 0；
    `sendMessage` = 0；`dispatch.mjs:2-4` 自述「只产出文字」；`:660` 写「宿主没有统一派发拦截 API」。
  - 下游期待：P25 `:454`（写卡时 `:440`）原句含「owner：P6／P14 的宿主检查点」；P26 `:154`、`:516`（写卡时 `:152`、`:502`）写「owner：P14 的
    宿主执行前检查点，产出展示捕获原件」；P31 `:470-485`（写卡时 `:460-496`）的 E04
    是另一件未覆盖记录。本卡要在「下一消费者」里如实交回，不静默。

### 宿主事实摘录（审查可核，逐字）

| 事实 | 原文摘录 | 位置 |
| --- | --- | --- |
| 工具调用有统一前检查点 | `async prepare(input: ToolExecutionInput): Promise<ScheduledToolPreparation>` | `dsh-tools/src/pipeline.ts:305` |
| 前检查点是 waterfall，可 allow／deny／cancel／ask | `this.ctx.waterfall(carrier, 'tools/pre-execute', exec, …)` | `dsh-tools/src/pipeline.ts:314-317` |
| 启动代理走 `startActivation` | `const started = await ctx.subagents.startActivation({` | `dsh-tool-subagent/src/index.ts:350` |
| 发送走 `sendMessage` | `const messageId = await ctx.subagents.sendMessage(sender, targetId, message, …)` | `dsh-tool-subagent-control/src/index.ts:82` |
| 助手消息先落盘 | `live.settle('assistant/message', () => this.session.append('assistant/message', …` | `dsh-agent-loop/src/agent.ts:556-565` |
| 工具调用在消息之后 | `const toolCalls = message.content.filter(…); const result = await this.loopCtx.tools.execute({` | `dsh-agent-loop/src/agent.ts:568-575` |
| session 事件无 veto | `'session/event'…: void`；`'session/flush'… 无 waterfall veto` | `dsh-session/src/index.ts:75`、`:77-83` |
| 仓内只产 brief | 「这里只产出文字；真实派发、真实回传和真实用户答复都在主持人那边发生」 | `skills/decision-maker/scripts/dispatch.mjs:2-4` |
| 不读宿主会话 | 「不读取或扫描宿主会话」 | `docs/adr/0024-remove-host-session-binding.md:20` |
| P25 不证明宿主展示 | 「不证明这些字节就是宿主展示给用户的字节」 | `phases/P25-planning-step-gates.md:454`（写卡时 `:440`） |
| P26 期待展示捕获 | 「owner：P14 的宿主执行前检查点，产出『展示捕获原件』」 | `phases/P26-planning-save-and-confirm.md:154`（写卡时 `:152`） |

以上摘录只作审查核对；完整上下文仍以 `readiness/02`、`03` 的行号原件为准。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到｜不做什么。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R36 宿主执行前检查点 | 「试着把宿主展示/发送/启动代理接上执行前检查点；接不上如实记未覆盖」（`consolidated-42:324`） | `display:447-460`；包定义 `:616-655` | 试着把宿主的展示、发送、启动代理接到执行前检查点上，用「任务＋步骤＋展品」的上下文绑定；接上了就做正负对照，接不上就如实记「未覆盖 / blocked」并给 owner。**不许把 brief 生成成功当成宿主已拦。** | `p34-host-prober`｜开工第 1 步｜拿 DSH `0.2.3-alpha.4` 的 `pipeline.ts`／`subagent`／`send_message`／`agent.ts` 与仓内 `tools/`｜看到三项各有没有可拦点、有没有生产 caller｜不改宿主文案 | T001／T002／T003 |
| R15／R17（依赖，不承接） | R15 第 5 步展示；R17 第 7 步派发（`consolidated-42:304-305`） | `display:447-459`；`package-context-pack:645-646` | 这两条是 R36 要拦的宿主动作来源，不是本卡的实施对象；第 5／7 步的门归 P24／P25。 | `p34-record-author`｜写记录时｜拿 P24／P25 卡与第 5／7 步声明｜看到本卡只引用它们的时点、不改它们的判据｜不改第 5／7 步门 | T002（只引用，不改） |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

D1–D7 每条都能指到 R36 一句、意图翻译一行或既有架构决定；指不到的记 `无源增量`，不设计。
本卡没有「为工具好跑而加」的 flag、schema 或检查器：宿主事实、三项记录、读者回放、下游移交
四件都来自 R36 的「接上／接不上两条都要如实记」与包定义的「缺生产 caller 记未覆盖」。

### 二、被否的更简做法、阻碍与不用它的代价（三槽都要写）

| 更简做法 | 阻碍（为什么不能只做它） | 不用它的代价（选复杂做法的代价） |
| --- | --- | --- |
| 在仓里新建 `tools/pre-execute.mjs`，让主会话调用 | 宿主的检查点是进程内 `tools/pre-execute` waterfall（`pipeline.ts:314-317`），不是 CLI；仓内 0 caller，没人会调 | 少写一份记录、少一次读者；换来第二个没人调用的假门，继续让「有脚本＝已拦」骗人 |
| 写一个 DSH 插件 bundle 装进用户 profile，注册 `tools/pre-execute` | 未授权改用户 profile；仓内没有插件/bundle 机制与消费者；绑定任务/步骤/展品要读 session，撞 ADR-0024 | 少写记录、能真拦两个工具调用；换来越权、host-specific 控制面与「拦了但绑不上」的假覆盖 |
| 把 `workflowhub-host-protocol` 或 `dispatch.mjs` 的文案改成「已接入」 | 没有调用回执，违反 P-015 与 R36「声称已接入不算」 | 少写一份记录；换来一句假承诺，读者更分不清 |
| 只写三项记录，不派独立读者、不做坏例 | 记录可以自写自签，「已接入」也能过 | 少一次读者回放；换来自判，违反「质量由独立来源判」 |

### 三、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删「三项未覆盖记录」（D2）→ R36 的诚实分支没有产物；P25／P26 的 owner 指针没有落点，受损。
- 删「不造 `tools/pre-execute*`／不写插件」（D3）→ 未来有人会再造一个无消费者的假门，
  R36 的「理解错的样子」重演，受损。
- 删「不改文案」（D4）→ 宿主协议或 dispatch 注释可能被改成「已接入」，R36 的「声称不算」被绕过，受损。
- 删「注册可行性探测记 blocked（未实际注册）」（D5）→ R36 的「试一次」没有证据，记录看起来像「没试」，受损。
- 删「独立读者＋坏例」（D6）→ 坏记录能过，R36 的「正负对照」只剩自证，受损。
- 删「下游移交」（D7）→ P25／P26／P31 的残余风险 owner 不清，受损。
- 删「不读宿主会话」（D4 的后半）→ 会走回 ADR-0024 已删除的宿主会话绑定，受损。

### 四、派发前先做内部调研

- **已有什么**：宿主 `tools/pre-execute` waterfall 与 `PreToolDecision`（`pipeline.ts:314-317`、
  `events.ts:18`、`contracts.ts:481-485`）；`subagent`／`send_message` 两个工具调用
  （`dsh-tool-subagent/src/index.ts:235-251`、`:350-357`；`dsh-tool-subagent-control/src/index.ts:50-58`、`:82`）；
  `agent.ts:556-575` 的展示先落盘再跑工具；P31 的 E04 未覆盖记录写法；P25／P26 的残余风险行。
- **缺什么**：仓内没有 `tools/pre-execute*`（R36）；没有生产 caller（R36）；工具参数没有任务/步骤/展品字段
  （R36 的「上下文绑定」）；展示没有展示前钩子（R36 的「展示」）。
- **为什么不能复用**：P31／E04 的对象是「规划宿主回执」，不是「三个宿主动作的检查点」；
  P25／P26 只写残余风险，没有记录；没有现成的「宿主三项覆盖」文件。复用 P31 会把两件未覆盖混成一件。

宪法对照（新增 gate、字段或脚本前逐条写一句）：

- F5（gate 谨慎添加）：本卡不新增 gate；只记录，结论是「不造门」。
- F8（简单优先）：记录＋读者是能诚实交差的最小件；不写插件、不写适配器。
- F10（自动化按真实收益）：没有真实消费者，不把探测做成常驻检查器。
- F11（控制面受限）：不新增第二套控制面；宿主动作仍归宿主。

### 五、明令禁止的形态

- 为跑通探测而新增的字段、开关、schema、bridge 或中间件。
- 为了让检查器能读到而新增的 `tools/pre-execute*` 或 DSH import。
- 与 R36 对不上的「质量基础设施」。
- 同一件事的第二套判据：三项记录与 Phase 验收各写一套不同口径。
- 任何「已接入」「已覆盖」「已验证」的断言，除非有真实调用回执（本包没有）。

### 六、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 宿主事实表 | R36；`display:448-455`；包定义 `:647` | 删掉则三项状态没有可复算依据 | 保留 |
| 三项覆盖记录 | R36；`display:451-455` | 删掉则诚实分支没有产物 | 保留 |
| 注册可行性探测 blocked 行（未实际注册） | R36；包定义 `:647`「尝试注册」 | 删掉则「试一次」无证据；写成「已尝试」则违反 P-015 | 保留 |
| 独立读者回放＋坏例 | R36；`display:453`「正负对照」 | 删掉则坏记录能过 | 保留 |
| 下游移交三行 | P25 `:454`；P26 `:154`、`:516`；P31 `:470-485`（写卡时 `:440`／`:152`、`:502`／`:460-496`） | 删掉则 owner 不清 | 保留 |
| no-fake-surface 自检 | ADR-0024；包定义 `:647` | 删掉则可能再造假门 | 保留 |

反向：R36 逐条对回上表，无「漏源」；R15／R17 已写「不承接」，归 P24／P25。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一份可回读的宿主检查点覆盖记录，三项各 `uncovered`／`blocked`，每项有
  「什么算接上、谁负责、什么条件恢复、不声称什么」；一份独立读者原答，坏记录被拒；
  仓库内零新增控制面。对应原问题/FR：R36「接不上如实记未覆盖」。
- **非目标**：不做真实接入；不装插件；不改用户 profile；不写产品代码；不改宿主协议与 dispatch 文案；
  不读宿主会话；不写 spec／AC 终稿；不改 `phases/index.md`；不替 P25／P26／P31 关残余风险。
- **改动前**：`tools/` 只有 `cli/`；`tools/pre-execute*` 不存在；仓内 0 个宿主 caller；
  `runtime-facade` 七类不含宿主；`dispatch.mjs:660` 写「宿主没有统一派发拦截 API」；
  P25／P26 的展示捕获 owner 指向 P14，但没有一份记录。
- **改动后**：任务证据区多一份三项记录与读者原答；Phase 卡进入 `phases/`；
  仓库代码与宿主协议文案零改动；下游三行 owner 明确。
- **与相邻 Phase 的边界**：P31／E04 是「规划宿主回执」；P25／P26 是「确认与保存」；P27 是「摘门回归网」；
  P24／P29／P30 是仓内门。P34 只做宿主三个动作的覆盖记录，不碰它们的实现。
- **主要风险**：记录被当成「R36 已完成」。若因此返工，替代走法有两条：
  ①用户授权一次性 profile 实验，按「什么会改变结论」表接插件（代价：改 profile、要写 host-specific 代码、
  仍要解决绑定字段）；②用户要求仓内常驻指针，另开 ADR／规范同步（代价：move-map 与规范 owner 参与）。
  本卡选记录，是因为它不越权、不造第二控制面，且 R36 明确允许。
- **下一步**：run-phase 按 T001–T004 执行；主会话把 `07-index-row.md` 并入 `phases/index.md`；
  P25／P26／P31 读「下一消费者」三行。
- **动手前必读**：本卡「开始前读什么」12 行；`converge/P14/03-converge.md` 第二至五节；
  `converge/P14/readiness/02-dsh-probe.txt`、`03-dsh-host-actions.txt`。
- **未决事实**：①DSH 升级后行号漂移（owner＝本包执行者，重跑探测）；②未来宿主是否提供展示前钩子
  （owner＝宿主维护者）；③工具参数是否会出现任务/步骤/展品字段（owner＝宿主维护者）；
  ④profile 实验是否授权（owner＝用户）。

### 开工就绪表

每条命令在交卡前真跑过一次；`check-phase-acceptance` 一行在卡写完后补跑，输出已落 `converge/P14/readiness/05-phasecheck.output`；基线提交 `55dc65c1`。
（下文 `$TASK`＝`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212`；
`$REPO`＝`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`。）

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | 计划作者 |
| `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-host-prober` |
| `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-host-prober` |
| `grep -n "RUNTIME_BEHAVIORS" /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/runtime/interface/runtime-facade.mjs` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-host-prober` |
| `grep -n "宿主没有统一派发拦截 API" /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/decision-maker/scripts/dispatch.mjs` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-record-author` |
| `grep -n "展示时刻 vs 确认时刻" /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/phases/P25-planning-step-gates.md` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-record-author` |
| `grep -n "展示捕获原件" /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/phases/P26-planning-save-and-confirm.md` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-record-author` |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/workflowhub-host-protocol/SKILL.md` | 0 | `quality/tests/2026-12-13-059-readiness-p34-8.output` | 机器 | `p34-handoff-author` |
| `node /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | 计划作者 |
| `npx --no-install markdownlint-cli2 "specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md"` | 0 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | 计划作者 |
| 读 `converge/P14/readiness/02-dsh-probe.txt`：DSH `0.2.3-alpha.4`；`prepare` `:305`；`tools/pre-execute` `:314-317` | 版本与行号逐字一致 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-host-prober` |
| 读 `converge/P14/readiness/03-dsh-host-actions.txt`：`subagent` `:235-251`／`:350-357`；`send_message` `:50-58`／`:82`；展示 `:556-565` 先于 `:568-575`；session 无 veto `dsh-session/src/index.ts:75`、`:77-83` | 六处逐字一致 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-host-prober` |
| 读 `docs/adr/0024-remove-host-session-binding.md:17-20`：不读宿主会话 | 逐字一致 | `quality/tests/2026-12-13-060-readiness-p34.json` | 人判 | `p34-record-author` |

## 这一 Phase 给谁用，什么时候用？

`p34-accept-reader`｜在写或核「宿主三项到底接没接」的结论之前｜拿 `host-pre-execute-coverage.md` 与
`host-pre-execute-facts.md`｜看到三项各 `uncovered`／`blocked`、owner 与恢复条件、以及「不声称什么」｜
不改记录、不把未覆盖写成已接入；只在读到真实调用回执时才改结论。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/converge/P14/03-converge.md` | D1–D7、方案取舍与 11 格映射（本卡的实施蓝本） | 开工前 |
| `quality/evidence/converge/P14/readiness/01-repo-probe.txt` | 仓内 0 命中、`tools/pre-execute*` 不存在、HEAD | T001 前 |
| `quality/evidence/converge/P14/readiness/02-dsh-probe.txt` | DSH 版本、`prepare`、`tools/pre-execute` waterfall | T001 前 |
| `quality/evidence/converge/P14/readiness/03-dsh-host-actions.txt` | `subagent`／`send_message` 参数与 `startActivation`／`sendMessage`；展示先落盘 | T001 前 |
| `quality/evidence/breakdown/…-display.md:447-460` | R36 的意图翻译、四件、理解错的样子 | T002 前 |
| `quality/evidence/breakdown/package-context-pack.md:616-655` | 包定义、设计指令、风险与「不改文案」 | T002 前 |
| `quality/evidence/requirements/consolidated-42.md:324` | R36 总表行 | T002 前 |
| `docs/adr/0024-remove-host-session-binding.md:17-20` | 「不读取或扫描宿主会话」的边界 | T002 前 |
| `specs/…/phases/P25-planning-step-gates.md:454`（写卡时 `:440`） | 展示 vs 确认字节绑定的残余风险与 owner | T002／T004 前 |
| `specs/…/phases/P26-planning-save-and-confirm.md:154`、`:516`（写卡时 `:152`、`:502`） | 「展示捕获原件」的期待与残余风险 | T002／T004 前 |
| `specs/…/phases/P31-red-baseline-and-p0-closeout.md:470-485`（写卡时 `:460-496`） | E04 的未覆盖记录形状与「规划宿主回执」边界 | T002／T004 前 |
| `runtime/interface/runtime-facade.mjs:3-11` | 公共面恰七类、不含宿主 | T001 前 |

## 每个文件由谁改，先做什么？

- **新增（任务证据区，不在产品仓）**：
  `$TASK/quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`、
  `.../coverage/host-pre-execute-coverage.md`、
  `.../reader/reader-replay.md`、`.../reader/bad-claim.md`（坏例原件）、
  `.../reader/fact-reader.md`、`.../reader/record-reader.md`、`.../reader/reader-checker.md`、
  `.../reader/handoff-reader.md`、`.../coverage/registration-probe.md`、
  `.../handoff/downstream-handoff.md`、`.../delivery/delivery-reader.md`、`.../delivery/delivery-check.txt`、
  `.../selfcheck.txt`。
- **新增（仓库）**：本卡 `specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`。
- **修改**：无。
- **禁止改动**：产品仓内不创建 `tools/pre-execute*`（仓外 `/tmp/p34-fake` 夹具除外，验后删除）、`runtime/**`、`src/**`、`tools/**`、
  `skills/workflowhub-host-protocol/SKILL.md`、`skills/decision-maker/scripts/dispatch.mjs`、
  `spec.md`、`phases/index.md`、P25／P26／P31 卡、`docs/adr/0024-remove-host-session-binding.md`、
  用户 DSH profile。
- **三态写集**：
  - `NEW`：上列任务证据区各件（事实表、记录、注册探测、读者原答、坏例、判词、下游三行、交付自检）＋本卡。
  - `MODIFY`：无。
  - `DO NOT TOUCH`：上列禁止改动全部。
- **角色映射**：`p34-host-prober`＝T001；`p34-fact-reader`＝验收 1（独立上下文）；`p34-record-author`＝T002；
  `p34-record-reader`＝验收 2（独立上下文）；`p34-reader`＝T003（验收 3，与写者不同上下文）；
  `p34-handoff-author`＝T004；`p34-handoff-reader`＝验收 4（独立上下文，跑机器读数）；
  `p34-reader-checker`＝验收 3（未参与 T003，独立上下文）；`p34-delivery-reader`＝验收 5（独立上下文）；
  `p34-accept-reader`＝消费角色（只读最终记录，不执行、不判）。
  同一时刻只有一个持笔者，T001→T002→T003→T004 串行。
- **共享路径**：本包没有产品仓共享写路径；证据目录由本包串行写，不并发。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：只读核当前 DSH 与仓内调用点，交出可复算事实表

为什么做：R36 的第一句是「试着接」；不先核清宿主当前版本、可拦点与仓内调用点，
后面的「未覆盖」就只是猜。旧调研读的是 `0.2.2-rc.5`，行号已漂移，不能直接抄。
谁在什么时候用：`p34-record-author`｜写三项记录之前｜拿事实表与 `readiness/02`、`03` 原件｜
看到每个结论都有版本＋文件:行＋读取命令｜不改宿主文件。
交付什么：`host-pre-execute-facts.md`，必填 9 条（F1–F9，缺一即失败）：
F1 DSH 版本；F2 `loopCtx.tools.execute`→`prepare`→`tools/pre-execute` 链；F3 `PreToolDecision` 四值；
F4 `subagent` 参数＋`startActivation`；F5 `send_message` 参数＋`sendMessage`；
F6 助手消息先落盘、工具后执行；F7 session 事件无 veto；F8 仓内 0 caller＋`tools/pre-execute*` 不存在；
F9 公共面七类、不含宿主。
失败信号：任一事实只有结论没有文件:行；用了旧调研行号却没有版本说明；写「应该可以」。
不做什么：不写记录、不判断 owner、不装插件、不改任何文件。
前置：无；开工即可读当前安装包与仓。
怎么做：先 `cordis_inspect` 读版本 → 按 `readiness/02`、`03` 的顺序打开源码 → 仓内跑三组只读命令 →
逐条填表；每条命令的原文与退出码贴进事实表末尾。
怎么验收：验收 1；`p34-fact-reader` 四问：①版本从哪读到；②每条有没有 `文件:行`；③每条有没有读取命令与退出码；④F1–F9 是否逐条在、有没有旧版行号。
证据：`$TASK/quality/evidence/build-code/P34/host-probe/`。
下游（含何时停）：T002 按事实表写记录；若 DSH 版本或行号与 `readiness/02` 不一致，停在该条、
重跑探测并记差异，不沿用旧数字。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-36；`display:448-455`；包定义 `:647`；AC-P34-001；spec FR：FR-P34-001
- **输入**: 本机 DSH `0.2.3-alpha.4`；`$TASK/quality/evidence/converge/P14/readiness/02-dsh-probe.txt`、`03-dsh-host-actions.txt`（含 `dsh-session` 无 veto 读数）；仓 HEAD `55dc65c1`
- **文件 / 符号**: `$TASK/quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`（新建）；只读符号 `prepare`、`tools/pre-execute`、`startActivation`、`sendMessage`、`assistant/message`
- **动作**: 读版本 → 逐文件打开源码并记 `文件:行` → 仓内跑 `test ! -e`／`grep`／`sed` → 逐条填事实表 → 贴命令原文与退出码
- **使用场景**: `p34-record-author`｜写记录前｜事实表与 readiness 原件（`$TASK/quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`）｜每条有版本＋文件:行＋命令｜不改宿主文件
- **输出 / 失败**: 输出事实表；失败是缺版本、缺行号、用旧调研行号冒充当前、写「应该可以」
- **边界 / 禁止改动**: 不改 `tools/`、`runtime/`、`src/`、`skills/`、宿主安装包、用户 profile
- **依赖**: 无
- **测试层级 / 技能**: 记录类（人判＋只读命令）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝当前安装包可读；反向＝旧调研 `0.2.2-rc.5` 行号，必须标「旧版」或不用
- **RED/GREEN 门禁命令**: `bash -c "test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md"`；`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`（形状）；事实面由 `p34-fact-reader` 按四问复读
- **预期退出码**: RED nonzero（test -s 产出前）；GREEN 0（产出后；形状 0）；事实面 RED＝读者指出缺版本或文件:行；GREEN＝四问答全
- **RED 目标失败**: 失败断言：ORACLE-P34-FACTS 在事实表写前必须判不过：读者按四问读，事实表不存在或只有结论没有 `文件:行`——判不通过
- **GREEN 判定器**: ORACLE-P34-FACTS；断言位置＝本卡人读协议＋`p34-fact-reader`；F1–F9 逐条在，每条都有版本、`文件:行`、读取命令与退出码
- **证据**: `$TASK/quality/evidence/build-code/P34/host-probe/`
- **覆盖上限**: 只证明当前版本的可拦点与仓内调用点；不证明宿主真的能拦、不证明未来版本不变
- **停止 / 恢复**: 版本或行号与 `readiness/02` 不一致即停该条，重跑探测并记差异；不沿用旧数字
- **完成**: 前置＝DSH 与仓可读；完成条件＝事实表 F1–F9 全在、每条可复算、`p34-fact-reader` 四问答全

### 任务 2：写三项未覆盖记录与「不造门」决定

为什么做：R36 允许的诚实分支是「点名三项未覆盖、owner、恢复条件」；不写这份记录，
P25／P26 的 owner 指针就没有落点，「brief 成功＝宿主已拦」的旧读法继续。
谁在什么时候用：`p34-record-reader` 与 P25／P26／P31 的下一位作者｜记录写完之后｜拿记录与事实表｜
看到三项各 `uncovered`／`blocked`、owner、恢复条件、不声称什么｜不改记录。
交付什么：`host-pre-execute-coverage.md`，含：结论一句；三项表（动作｜现在能不能拦｜什么算接上｜状态｜
owner｜恢复条件｜不声称｜反例｜证据）；注册可行性探测（未实际注册）`blocked` 行（为什么未尝试、下一步查法，引用 `coverage/registration-probe.md`）；「为什么不在仓里造门」一段（ADR-0024／无消费者／
未授权 profile）；「旧读法作废」一段；「什么会改变结论」表；下游三行。
失败信号：任一项写成 `covered`／`已接入`；缺 owner 或恢复条件；把 `blocked` 写成 `incomplete`；
把 repo `display` 回执当宿主展示捕获。
不做什么：不写 spec、不改文案、不装插件、不读 session、不替 P25／P26／P31 关残余风险。
前置：T001 完成；事实表可读。
怎么做：先抄 R36 一句与三项名 → 按事实表逐项填「能不能拦」→ 填状态／owner／恢复条件 →
写「不造门」与「旧读法」两段 → 写「什么会改变结论」表 → 写下游三行。
怎么验收：验收 2；记录三项齐、状态只两值、owner／恢复条件都在；坏记录必须被拒。
证据：`$TASK/quality/evidence/build-code/P34/coverage/`。
下游（含何时停）：T003 用记录做读者回放；若事实表出现「可绑定生产 caller」，改走 R36 分支 A 并另记，
不删本记录；若用户要求仓内常驻指针，停在该要求、交主会话另开 ADR，不改本记录。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-36；`display:451-455`；包定义 `:647`；AC-P34-002；spec FR：FR-P34-001
- **输入**: T001 事实表；`display:447-460`；`docs/adr/0024-remove-host-session-binding.md:17-20`；`dispatch.mjs:2-4`、`:660`（2026-12-13 实测 `:666`，旁人未提交改动）；P25 `:454`；P26 `:154`、`:516`；P31 `:470-485`（写卡时 `:440`／`:152`、`:502`／`:460-496`）
- **文件 / 符号**: `$TASK/quality/evidence/build-code/P34/coverage/host-pre-execute-coverage.md`、`.../coverage/registration-probe.md`（新建）；不新增/修改任何产品仓文件；N/A — 非代码（本卡只写文档与证据）
- **动作**: 抄 R36 一句 → 三项表（含反例列）→ 注册可行性探测行（引 probe 原件）→ 「不造门」段 → 「旧读法」段 → 「什么会改变结论」表 → 下游三行
- **使用场景**: `p34-reader`｜记录写完后｜记录与事实表（`$TASK/quality/evidence/build-code/P34/coverage/host-pre-execute-coverage.md`）｜看到三项状态、owner、恢复条件、不声称｜不改记录
- **输出 / 失败**: 输出记录；失败是任一项 `covered`、缺 owner／恢复条件、`blocked` 写成 `incomplete`、把回执当捕获
- **边界 / 禁止改动**: 不改产品代码、宿主协议文案、dispatch 注释、P25／P26／P31 卡、spec、index、用户 profile
- **依赖**: T001
- **测试层级 / 技能**: 记录类（人判）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝三项齐、状态两值；反向＝写「展示已接入」且缺发送 owner（坏例在 T003）
- **RED/GREEN 门禁命令**: `bash -c "test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/coverage/host-pre-execute-coverage.md"`；`test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/coverage/registration-probe.md`；`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`（形状）；记录面由 `p34-record-reader` 按三项表复读
- **预期退出码**: RED nonzero（两条 test -s 产出前）；GREEN 0（产出后；形状 0）；记录面 RED＝读者指出「已接入」或缺失项；GREEN＝三项齐、状态两值、owner／恢复条件齐
- **RED 目标失败**: 失败断言：ORACLE-P34-THREE 在记录写前必须判不过：没有记录，或记录声称「已接入」——判不通过
- **GREEN 判定器**: ORACLE-P34-THREE；断言位置＝本卡人读协议＋`p34-record-reader`；三项各 `uncovered`／`blocked`，每项有「什么算接上／owner／恢复条件／不声称／反例」
- **证据**: `$TASK/quality/evidence/build-code/P34/coverage/`
- **覆盖上限**: 只记录当前覆盖状态；不证明宿主永远不能接、不证明未来钩子不存在
- **停止 / 恢复**: 事实表出现可绑定 caller 即改走分支 A 并另记；用户要求仓内指针即停在该要求、交主会话
- **完成**: 前置＝T001；完成条件＝三项齐、状态两值、owner／恢复条件／不声称／反例都在、注册探测原件在、下游三行在

### 任务 3：独立读者回放，坏记录必须被拒

为什么做：作者自写自签的记录不能证明「读者能读出三项」；R36 要的是可判的诚实结论，
不是一份看起来完整的文件。坏例是同一条判据的反向控制。
谁在什么时候用：`p34-reader` 与主会话｜T002 之后、Phase 收口前｜拿记录与坏例｜
看到好记录四问答全、坏记录被拒并点名原因｜不改记录。
交付什么：`reader-replay.md`（读者原答逐字，含四问答案与坏例判定）；`bad-claim.md`（坏例原件：
写「展示已接入」、发送缺 owner、启动代理缺恢复条件、把 brief 日志当回执）。
失败信号：读者答不出四问；坏记录被放过；读者用外部知识补记录；读者是写者本人。
不做什么：不改记录、不替作者补答案、不把宿主侧正负对照冒充成这一步（本包没接上）。
前置：T002 完成；记录与坏例可读。
怎么做：先写坏例（故意四处坏：展示 `covered`、发送缺 owner、启动代理缺恢复条件、拿 brief 日志当回执）→ 读者只读好记录答四问 →
再读坏例，逐处点名拒绝理由 → 原答逐字落盘。
怎么验收：验收 3；四问答全、坏例四处各被点名、读者与写者不同上下文。
证据：`$TASK/quality/evidence/build-code/P34/reader/`。
下游（含何时停）：T004 做下游移交；若读者答不出，回 T002 补记录，补完只重跑本条。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-36；`display:453`「正负对照」；AC-P34-003；spec FR：FR-P34-001
- **输入**: T002 记录；T001 事实表；R36 意图一行
- **文件 / 符号**: `$TASK/quality/evidence/build-code/P34/reader/reader-replay.md`、`.../bad-claim.md`（新建）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 写坏例 → 读者只读好记录答四问 → 读坏例逐处拒 → 原答逐字落盘
- **使用场景**: `p34-reader`｜T002 之后｜记录与坏例（`$TASK/quality/evidence/build-code/P34/reader/reader-replay.md`）｜好记录四问答全、坏例四处被拒｜不改记录
- **输出 / 失败**: 输出读者原答；失败是答不出、坏例被放过、读者是写者、用外部知识补答案
- **边界 / 禁止改动**: 不改记录、不改产品仓、不把宿主侧对照写成已做
- **依赖**: T002
- **测试层级 / 技能**: 记录类（人判）；主技能 `skills/wh-review/SKILL.md` 的独立读者口径
- **场景 / 夹具或服务**: 正常＝好记录＋坏例；反向＝坏例四处（展示 `covered`、发送缺 owner、启动代理缺恢复条件、brief 日志当回执）
- **RED/GREEN 门禁命令**: `bash -c "test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/reader/reader-replay.md"`；`test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/reader/bad-claim.md`；`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`（形状）；读者面由 `p34-reader` 按四问＋坏例复读
- **预期退出码**: RED nonzero（两条 test -s 产出前）；GREEN 0（产出后；形状 0）；读者面 RED＝坏例被放过或四问答不出；GREEN＝四问答全、坏例四处各被拒
- **RED 目标失败**: 失败断言：ORACLE-P34-BAD-CLAIM 在坏例写前必须判不过：没有坏例，或坏例被当成好记录——判不通过
- **GREEN 判定器**: ORACLE-P34-BAD-CLAIM；断言位置＝本卡人读协议＋`p34-reader-checker`；好记录四问答全，坏例「展示已接入／发送缺 owner／启动代理缺恢复条件／brief 日志当回执」四处各被点名拒绝
- **证据**: `$TASK/quality/evidence/build-code/P34/reader/`
- **覆盖上限**: 只证明读者能按记录判真假；不证明记录内容在宿主侧成立（没接上）
- **停止 / 恢复**: 读者答不出即回 T002 补记录，补完只重跑本条；不换读者刷绿
- **完成**: 前置＝T002；完成条件＝读者原答落盘、四问答全、坏例四处各被拒、读者≠写者

### 任务 4：交下游三行，并做 no-fake-surface 自检

为什么做：P25／P26 把展示捕获 owner 指向 P14，P31 的 E04 是另一件未覆盖；不把三行交回，
下游会继续以为 P14 会产出捕获。仓库侧还要证明没有新增假门、没有改文案。
谁在什么时候用：主会话与 P25／P26／P31 的下一位作者｜T003 之后、Phase 收口前｜拿下游三行与自检原件｜
看到三行 owner 明确、`tools/pre-execute*` 仍不存在、host-protocol sha 未变｜不改产品仓。
交付什么：`downstream-handoff.md`（P25／P26／P31 三行，各带原句与 owner）；`selfcheck.txt`
（`test ! -e` 两条、`git status --short`、host-protocol sha、`check-phase-acceptance` 与 markdownlint 读数）。
失败信号：三行缺一行；owner 写成「以后再说」；`tools/pre-execute*` 出现；host-protocol sha 变了。
不做什么：不改 P25／P26／P31 卡、不改 index、不改产品仓、不改宿主协议文案。
前置：T003 完成；三张下游卡可读。
怎么做：逐张抄原句与 owner → 写三行 → 跑 no-fake-surface 命令 → 把命令原文、退出码、读数贴进自检。
怎么验收：验收 4；三行可回读，`test ! -e` 两条 0，host-protocol sha 与基线一致。
证据：`$TASK/quality/evidence/build-code/P34/handoff/`、`.../selfcheck.txt`。
下游（含何时停）：主会话并入 index 行；P25／P26／P31 按三行改 owner；若用户要求仓内常驻指针，
停在该要求、交主会话另开 ADR，不改本卡。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-36；P25 `:454`；P26 `:154`、`:516`；P31 `:470-485`（写卡时 `:440`／`:152`、`:502`／`:460-496`）；AC-P34-004；spec 编号：FR-P34-001；AC-P34-005
- **输入**: T003 读者原答；三张下游卡；`converge/P14/readiness/04-host-protocol.sha256`
- **文件 / 符号**: `$TASK/quality/evidence/build-code/P34/handoff/downstream-handoff.md`、`.../selfcheck.txt`（新建）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 抄三张卡原句与 owner → 写三行 → 交 `p34-handoff-reader` 跑 `test ! -e`／`git status`／`shasum` 并复读 → 收读数
- **使用场景**: 主会话与 P25／P26／P31 作者｜T003 之后｜三行与自检原件（`$TASK/quality/evidence/build-code/P34/handoff/downstream-handoff.md`）｜看到 owner 明确、无假门｜不改产品仓
- **输出 / 失败**: 输出三行与自检；失败是缺行、owner 空、`tools/pre-execute*` 出现、host-protocol sha 变了
- **边界 / 禁止改动**: 不改 P25／P26／P31 卡、index、产品仓、宿主协议文案
- **依赖**: T003
- **测试层级 / 技能**: 记录类＋只读命令；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常＝三行齐、无假门；反向＝在仓外临时目录 `/tmp/p34-fake/tools/pre-execute.mjs` 造同名文件，对**该临时目录**跑 `test ! -e` 必须非 0；产品仓只跑只读检查，绝不创建。
- **RED/GREEN 门禁命令**: `bash -c "test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/handoff/downstream-handoff.md"`；`test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/selfcheck.txt`；`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs` 与 `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute`；`git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --short`；`shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/workflowhub-host-protocol/SKILL.md`
- **预期退出码**: RED 1（任一 test／test -s 未过、git status 有写集外路径或 shasum 不符）；GREEN 0（两条 test 均 0；test -s 两条产出后 0；git status 0；shasum 0）
- **RED 目标失败**: 失败断言：ORACLE-P34-NO-FAKE 在仓外临时夹具上必须非 0：对 `/tmp/p34-fake` 里的 `tools/pre-execute.mjs` 跑 `test ! -e` 返回 1；产品仓 `test ! -e` 返回 0。
- **GREEN 判定器**: ORACLE-P34-NO-FAKE；断言位置＝本卡人读协议＋`p34-handoff-reader`；两条 `test` 0、host-protocol sha 与 `04-host-protocol.sha256` 一致、三行齐
- **证据**: `$TASK/quality/evidence/build-code/P34/handoff/`、`.../selfcheck.txt`
- **覆盖上限**: 只证明仓内没有假门、文案未改；不证明宿主侧覆盖
- **停止 / 恢复**: 任一条读数不符即停，先归因；仓外临时夹具验完删除，产品仓不创建任何文件
- **完成**: 前置＝T003；完成条件＝三行齐、`p34-handoff-reader` 判词落盘、两条 `test` 0、sha 一致、自检原件落盘

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，
结果由下游接受。本 Phase 是「记录＋读者」类，回放用真实记录与真实只读命令，不拿夹具冒充宿主回执。

### 验收 1：AC-P34-001 宿主事实可复算，换个人能重跑

- **怎么验**：`p34-fact-reader` 拿 `quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`，
  按表逐条跑 `readiness/02`、`03` 的命令，对照 DSH 版本、`prepare`、tools/pre-execute waterfall、
  `subagent`／`send_message` 参数、展示先落盘、session 无 veto、仓内 0 caller、`tools/pre-execute*` 不存在、公共面七类（9 条）。
- **测试数据从哪来**：事实表＋`readiness/02-dsh-probe.txt`、`03-dsh-host-actions.txt`＋仓 HEAD `55dc65c1`。
- **怎样算通过**：F1–F9 逐条在，每条都有版本、`文件:行`、读取命令与退出码；旧调研 `0.2.2-rc.5`
  只作方向对照且标了版本；没有「应该可以」。
- **证据是哪一份**：`$TASK/quality/evidence/build-code/P34/host-probe/`。
- **谁判**：未参与写的独立读者 `p34-fact-reader`。
- **什么条件停手**：任一条缺版本或 `文件:行`，或与 `readiness/02` 不一致且未记差异，即停 T001。
- 证明哪几条需求：R36；AC-P34-001。
- 根本没做：只抄旧调研的 `0.2.2-rc.5` 行号、不标版本——判不通过，因为当前版本是 `0.2.3-alpha.4`。
- 现场来源：`readiness/02-dsh-probe.txt`、`03-dsh-host-actions.txt`。
- 下游角色：`p34-record-author`｜不同上下文｜接受动作＝按事实表写记录。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 2：AC-P34-002 三项记录齐，状态只两值，不声称已接入

- **怎么验**：`p34-record-reader` 只读 `host-pre-execute-coverage.md`，逐行核三项（展示／发送／启动代理）、
  状态（`uncovered`／`blocked`）、「什么算接上」、owner、恢复条件、不声称；再看「不造门」与
  「旧读法作废」两段是否在。
- **测试数据从哪来**：记录＋T001 事实表＋`display:447-460`＋ADR-0024。
- **怎样算通过**：三项齐；状态只 `uncovered`／`blocked`；每项有 owner 与恢复条件；注册可行性探测写 `blocked`（未实际注册）；
  `blocked` 没写成 `incomplete`；没有 `covered`／`已接入`；下游三行在。
- **证据是哪一份**：`$TASK/quality/evidence/build-code/P34/coverage/`。
- **谁判**：未参与写的独立读者 `p34-record-reader`。
- **什么条件停手**：任一项写成 `covered`／`已接入`，或缺 owner／恢复条件，即停 T002。
- 证明哪几条需求：R36；AC-P34-002。
- 根本没做：只写「三项都记了未覆盖」却没有 owner 与恢复条件——判不通过，因为读者问不出「谁能恢复」。
- 现场来源：`display:451-455`、包定义 `:647`、ADR-0024。
- 下游角色：`p34-reader`｜不同上下文｜接受动作＝做四问回放与坏例拒绝。
- 判据时点：T002 完成之后、T003 开工之前。

### 验收 3：AC-P34-003 读者四问答全，坏记录四处各被拒

- **怎么验**：`p34-reader` 只读好记录，回答四问（哪三项；每项什么算接上；谁负责/怎么恢复；哪些事没声称）；
  再读 `bad-claim.md`，逐处点名「展示已接入」「发送缺 owner」「启动代理缺恢复条件」「brief 日志当回执」四处拒绝理由。
- **测试数据从哪来**：好记录＋坏例＋R36 意图一行；读者与写者不同上下文。
- **怎样算通过**：四问答全且能指到记录行；坏例四处各被点名；读者没用外部知识补答案；原答逐字落盘在
  `quality/evidence/build-code/P34/reader/reader-replay.md`。
- **证据是哪一份**：`$TASK/quality/evidence/build-code/P34/reader/`（`reader-replay.md`、`bad-claim.md`）。
- **谁判**：未参与 T003 的独立读者 `p34-reader-checker`。
- **什么条件停手**：四问答不出，或坏例被放过，即停 T003，回 T002 补记录后只重跑本条。
- 证明哪几条需求：R36；AC-P34-003。
- 根本没做：拿作者自己的复述当读者原答——判不通过，因为读者必须是另一个上下文。
- 现场来源：`display:453`；T002 记录。
- 下游角色：`p34-reader-checker`｜不同上下文｜接受动作＝复读读者原答与坏例判定，再交 T004。
- 判据时点：T003 完成之后、T004 开工之前。

### 验收 4：AC-P34-004 下游三行齐，仓内没有假门、文案未改

- **怎么验**：`p34-handoff-reader` 打开 `downstream-handoff.md`，逐句对其引的**小节名＋原句**
  （P25「证明上限」第 1 条「展示时刻 vs 确认时刻」（当前 `:454`，2026-12-13 实测；旧引 `:440`）、
  P26「已知不修」第 3 条「展示时刻与确认时刻的字节绑定」（当前 `:154`，旧引 `:152`）与「证明上限」第 1 条（当前 `:516`，旧引 `:502`）、
  P31 T005 标题与交付段（当前 `:470-485`，旧引 `:460-496`））；再跑 `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs`、`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute`、
  `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --short`、`shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/workflowhub-host-protocol/SKILL.md`。
- **测试数据从哪来**：三张下游卡＋`readiness/04-host-protocol.sha256`＋仓 HEAD `55dc65c1`。
- **怎样算通过**：三行各带逐字原句与 owner；两条 `test` 都 0；host-protocol sha 与基线一致；
  **产品仓 `git status --short` 里没有一条属 P34 写集**，其余脏路径逐条归属兄弟 Phase／主会话，
  且不出现 `tools/pre-execute*`。
  **amend 记录（2026-12-13 主会话授权）**：本段原为「`git status` 与 `01-repo-probe.txt` 基线逐行一致」；
  该基线（HEAD `55dc65c1`、只允许 2 行）在共享工作树＋任务材料入库（`b9e70569`）后**永久不可成立**，
  故由 AC 所有者授权改为**共享树可判**的实质条件；字面失败原件保留（`acceptance/AC-P34-004/verdict.md`、`reverify.md`）。
- **证据是哪一份**：`$TASK/quality/evidence/build-code/P34/handoff/`、`.../selfcheck.txt`。
- **谁判**：未参与写的独立读者 `p34-handoff-reader` 复读三行，并亲自跑四条机器命令（不复用作者的读数）。
- **什么条件停手**：缺一行、owner 空、`tools/pre-execute*` 出现、host-protocol sha 变了，即停 T004。
- 证明哪几条需求：R36；AC-P34-004。
- 根本没做：只在卡里写「下游已通知」却没有三行原句与 owner——判不通过，因为读者对不上卡。
- 现场来源：P25／P26／P31 当前字节；`readiness/04-host-protocol.sha256`。
- 下游角色：主会话｜不同上下文｜接受动作＝并入 index 行；P25／P26／P31 按三行改 owner。
- 判据时点：T004 完成之后、Phase 收口之前。

### 验收 5：AC-P34-005 六件交付物在位，零交付不能拿绿

- **怎么验**：`p34-delivery-reader` 在任务证据区逐个跑
  `test -s`：事实表、三项记录、`reader-replay.md`、`bad-claim.md`、`downstream-handoff.md`、`selfcheck.txt`；
  再跑 `test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs`
  与 `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --short`。
- **测试数据从哪来**：`$TASK/quality/evidence/build-code/P34/` 下六件＋`readiness/01-repo-probe.txt` 的基线。
- **怎样算通过**：六条 `test -s` 全 0；两条 `test ! -e` 0；host-protocol sha 与基线一致；
  **产品仓 `git status --short` 里没有一条属 P34 写集**（共享树其余脏路径逐条归属兄弟 Phase／主会话）。
  **amend 记录（2026-12-13 主会话授权）**：本段原含「`git status` 与 `01-repo-probe.txt` 基线逐行一致」，
  该基线段改为共享树可判的实质条件；字面失败原件保留（`acceptance/AC-P34-005/verdict.md`、`recheck.md`）。
  **`test -s` 只验存在性**；三项表逐列、四问逐条、坏例四处、读者署名由验收 1–4 判；
  六件各写一行桩不能过验收 1–4。
- **证据是哪一份**：`quality/evidence/build-code/P34/delivery/`。
- **谁判**：未参与写的独立读者 `p34-delivery-reader`。
- **什么条件停手**：任一文件缺失或为空即停，回对应任务补；零交付不得拿绿。
- 证明哪几条需求：R36；AC-P34-005。
- 根本没做：只跑 `test ! -e` 与 `check-phase-acceptance` 就报完成——判不通过，因为这两条在六件一件未产出时也绿。
- 现场来源：`readiness/01-repo-probe.txt`、`converge/P14/05-selfcheck.txt`。
- 下游角色：主会话｜不同上下文｜接受动作＝按六件收口。
- 判据时点：T004 完成之后、Phase 收口之前。

## 怎么验证？

- **测试面一：宿主事实**。只读命令 `sed`／`grep`／`test`＋DSH 安装包源码读取；证据在
  `readiness/02-dsh-probe.txt`、`03-dsh-host-actions.txt`；读者按四问复读。
- **测试面二：记录完整性**。`p34-record-reader` 按三项表逐项核六件（状态／什么算接上／owner／恢复条件／不声称／证据）；缺一件即失败。
- **测试面三：坏例拒绝**。`p34-reader` 读 `bad-claim.md`，四处坏必须各被点名拒绝；坏例通过即失败。
- **测试面四：no-fake-surface**。`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs`、`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute`、
  `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --short`、`shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/workflowhub-host-protocol/SKILL.md`；
  任何一条不符即停。
- **测试面五：交付物在位**。`p34-delivery-reader` 对六件逐个 `test -s`；六件缺一即失败；
  零交付时 `test ! -e` 与 `check-phase-acceptance` 仍绿，所以必须另有这一面。
- **不用测试面**：宿主侧正负对照（没接上，不能做）；真实调用回执（没有生产 caller）；
  插件安装（未授权）。这三件都在记录里写成「没做」，不写成「已做」。
- **证明上限**：机器面只证「仓内没有假门」「文案未改」「Phase 卡形状合规」；宿主事实只证当前
  `0.2.3-alpha.4` 的可拦点与参数；**不证明**宿主永远不能接、不证明展示可被拦、不证明未来版本不变。

## 下一消费者拿什么继续？

- **下游 P25**｜拿 `downstream-handoff.md` 第一行｜动作＝把展示 vs 确认字节绑定的残余风险 owner
  改指宿主维护者＋主会话，不再等 P14 的展示捕获。
- **下游 P26**｜拿第二行｜动作＝确认「展示捕获原件」不产出；残余风险继续，owner 同上。
- **下游 P31／E04**｜拿第三行｜动作＝保持「规划宿主回执」独立，不把 P34 的检查点记录当回执。
- **主会话**｜拿 `quality/evidence/converge/P14/07-index-row.md`（设计侧草案，不在 run-phase 写集）｜动作＝并入 `phases/index.md`；若用户要求仓内常驻指针，
  另开 ADR／规范同步，owner＝主会话。
- **未来宿主插件维护者**｜拿记录「什么会改变结论」表｜动作＝在获得 profile 授权与真实消费者后，
  按三项恢复条件接；不删本记录。
- **残余与未闭环**：
  - ①展示未覆盖：owner＝宿主维护者（主会话跟催）；恢复条件＝宿主提供展示前 waterfall，或带任务/步骤/展品字段的展示回执。
  - ②发送未覆盖：owner＝宿主维护者（主会话跟催）；恢复条件＝宿主 bundle 注册 `tools/pre-execute`＋显式 context 载体＋真实消费者。
  - ③启动代理未覆盖：owner＝宿主维护者（主会话跟催）；恢复条件同②，对象是 `subagent`。
  - ④注册可行性探测 blocked（未实际注册）：owner＝用户；恢复条件＝一次性 profile 授权＋真实消费者。
  - ⑤P25／P26 的展示捕获仍缺：owner＝宿主维护者（主会话跟催）。
  - ⑥DSH 版本漂移：owner＝本包执行者，重跑一次只读探测。
- **未验证项**：宿主真实拦截效果、展示捕获、插件注册、真实调用回执——本卡明确不做，不写成已验。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P34 宿主执行前检查点未覆盖` 节的 `FR-P34-001` 与 Appendix A（续）的 `AC-P34-001…005`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: 仓库内只新增
  `specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`；
  任务证据区新增 `$TASK/quality/evidence/build-code/P34/{host-probe,coverage,reader,handoff}/` 与 `selfcheck.txt`
- **依赖**: none
- **写序（不当前置）**: 包 4（P24）／包 5（P25）的 R15／R17 只作时点参考，不当前置；阶段内 T001→T002→T003→T004 串行。
- **消费者**: P25／P26／P31 的残余风险指向；主会话（index 并入）；未来宿主插件维护者
- **gate_cmd**: `bash -c "test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute.mjs"`；`test ! -e /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/tools/pre-execute`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/host-probe/host-pre-execute-facts.md`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/coverage/host-pre-execute-coverage.md`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/reader/reader-replay.md`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/reader/bad-claim.md`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/handoff/downstream-handoff.md`； `test -s /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P34/selfcheck.txt`； `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P34-host-pre-execute-uncovered.md`
- **oracle**: ORACLE-P34-FACTS（本卡人读协议＋`p34-fact-reader`；断言位置＝本卡人读协议＋`p34-fact-reader`）、ORACLE-P34-THREE（本卡人读协议＋
  `p34-record-reader`）、ORACLE-P34-BAD-CLAIM（本卡人读协议＋`p34-reader-checker`）、
  ORACLE-P34-NO-FAKE（本卡人读协议＋`p34-handoff-reader`＋两条 `test`）、ORACLE-P34-DELIVERY（本卡人读协议＋`p34-delivery-reader`＋六条 `test -s`）；五个标签都在本卡可 grep 到；断言位置＝本卡人读协议＋`p34-fact-reader`
- **evidence_path**: `planned: $TASK/quality/evidence/build-code/P34/`
- **STOP**: 任一项写成 `covered`／`已接入`、缺 owner 或恢复条件、`blocked` 写成 `incomplete`、
  坏例被放过、`tools/pre-execute*` 出现、host-protocol sha 变了、读者是写者本人，停对应任务；
  原失败与旧原件不删，其余安全工作继续
- **覆盖 AC**: AC-P34-001（T001）、AC-P34-002（T002）、AC-P34-003（T003）、AC-P34-004（T004）、AC-P34-005（T004 后交付存在性）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 13 条有真实读数；完成条件＝验收 1–5 各有本次运行产生的原件与独立判词、
  坏例四处被拒、六件交付物 `test -s` 全 0、`test ! -e` 两条 0、host-protocol sha 一致；六项残余如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p34-host-prober` 出事实表；T002 由 `p34-record-author` 写记录；
  T003 由 `p34-reader`（独立上下文）做四问与坏例；T004 由 `p34-handoff-author` 写三行，
  `p34-handoff-reader` 跑机器命令与复读。验收判者另派 `p34-fact-reader`（验收 1）、`p34-record-reader`（验收 2）、
  `p34-reader-checker`（验收 3，未参与 T003）、`p34-handoff-reader`（验收 4）、`p34-delivery-reader`（验收 5），
  各自独立上下文，不与写者同人。
- **哪一段与谁并行**：T001→T002→T003→T004 串行；T003 的读者不能与 T002 写者同上下文。
  唯一的跨包读取是 P25／P26／P31 的当前卡（只读，不写）。
- **审查轮次**：设计侧有效同源审查一次（第一轮 `p34-same-source` 耗尽上下文未回件，记 unavailable；
  第二轮 `p34-same-source-2` 回件）与一次异源 bundle，按内核 R1；改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P34-001**：pass（证据：`quality/evidence/build-code/P34/acceptance/AC-P34-001/verdict.md`）
- **AC-P34-002**：pass（证据：`quality/evidence/build-code/P34/acceptance/AC-P34-002/verdict.md`）
- **AC-P34-003**：pass（证据：`quality/evidence/build-code/P34/acceptance/AC-P34-003/verdict.md`）
- **AC-P34-004**：pass；owner 授权修订判据 5 后 pass；原判 fail 保留（证据：`quality/evidence/build-code/P34/acceptance/AC-P34-004/amend.md`）
- **AC-P34-005**：pass；按 AC 本体 pass；字面基线偏差记在判词；原读数保留（证据：`quality/evidence/build-code/P34/acceptance/AC-P34-005/verdict.md`）
