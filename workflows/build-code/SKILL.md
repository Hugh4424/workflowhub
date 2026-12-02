---
name: build-code
description: 按当前 Phase 合同实施限定改动，保留真实验证结果并处置独立审查发现。
version: 2.3.0
---

# Build Code

## 内核接线

本阶段按 `skills/unit-kernel/SKILL.md` 同一版本引用共用规则，条文只在核心里改。

- 入口版本：v1.4.0（与 `skills/unit-kernel/SKILL.md` 同版）
- 消费条款：R1、R2、R5、R8 与执行流水线；R1 用于第 8 步 `review-change` 的单周期审查，R2 用于第 3 步唯一开发写手与共享文件串行，R5 用于第 9 步 `analyze-review-findings` 的四态处置，R8 用于第 8 步按同一具名代码风险政策选择终末执行者与代码四职责分界；R9 用于单元总结卡：四个单元完成时都交七节卡，主会话原样贴到聊天，没贴按该单元未完成记
- 阶段输出：当前 Phase 的最小正确改动、目标测试与验证原件、finding 处置表、终末承接报告
- 冲突回报：与本内核冲突时以内核为准；内核缺条或条号对不上记具名缺口，回报内核 owner（`skills/unit-kernel/SKILL.md` 的维护者），不就地改写正文
- 升版顺序：先改内核正文并升版本，再同批改四处接线指针，最后逐处核四处同版与条号

方法条款：本阶段第 2–9 步消费 `skills/run-phase/SKILL.md` 的 `#step-write-red-tests`、`#step-implement-change`、`#step-inspect-and-route-actual-tests`、`#step-run-tests`、`#step-inspect-acceptance-and-ui`、`#step-scan-diff`、`#step-review-change`、`#step-analyze-review-findings` 的方法与产物判据；本阶段正文只留步骤编号与产物，不另立第二套方法。

## 目标与材料

按当前任务的 spec、独立 `phases/P<n>.md` 和纯指针索引实施最小正确改动；decision-log 给出已确认方向。读取 Phase 正文和当前任务事实选择下一项，游标只是续跑定位，缺失或过期时按实际材料与交付判断。历史材料、旧审查和旧记录只作背景，不重启 pre 工作流或整阶段重跑。

本阶段不另写阶段目标句：它的目标就是前面所有阶段目标的总和，直接对全部验收与真实入口行为负责。
另写一句会变成空话，还会让人误读成可以独立成一段的东西。
需要判本阶段目标是否达到时，读 spec 与 Phase 卡的验收正文与真实入口行为，不另立一句目标。

## Task graph 与 context pointers

Phase 内的 Task 是 task graph，不是可任意跳过依赖的步骤表。选任务只从阻塞边已满足的 frontier 取：同一交付的连续步骤仍在一张 Task 卡内完成。生产者先于消费者，独立输入与写集才可并行，共享文件由原持笔者串行处理。

派发按「## Task graph 与 context pointers」的 context pointers 义务执行，指向当前 spec、Phase/Task、研究原件与已有提交；摘要只补本次目标、允许写集、完成与停止条件，不复制指针已有的全文。重活在独立上下文完成，主会话收实际结果与原ref；修复回原实施会话。缺材料或宿主能力明确 unavailable，不凭指针存在猜内容。

## 长任务怎么控制？

沿 make-decision 已确认的执行策略开工；build-plan 与本阶段只消费，不补默认方向。
`execution_budget` 只作可选人读参考：window_minutes、command_cap、wait_cap 三个观察量
按实际来源与单位记，retry_reserve 并入可选执行策略，不逐项强制成必填对象。
观察墙钟、活动、命令、轮询、阻塞及测试代理；缺观察就写未观察，不补默认值。
用户等待、provider 审查等待、真实环境纯等待分账；真实环境操作仍算活动。
缺值回原 owner，保 unknown；不用命令数量、代理数量或固定轮次作机器质量门。

每三十分钟或五十命令对照一次预算与新增验收事实；数字只触发对照，不硬杀长测试。
达到计划 1.5 倍先停扩，不新增任务或重复命令，先整理已有证据和下一动作。
达到计划两倍或连续一个检查窗无新增验收事实，停当前空转路径并复盘：
查根因、检查验收是否过度复杂、给最小替代，再按既有方向修复或拆分。
不自动判失败，也不新增全任务硬上限；安全工作继续。
只有改变验收或范围、用户独占阻塞的外部原件/凭证、不可逆动作或严重超授权风险才找人。
普通测试失败、代理冲突与可修环境问题由主会话和原执行者处理。
用户独占审批路径十五分钟未答记人读 awaiting_user，等待真实回复；
其它路径不套审批等待上限，时间本身不是授权。

在 Phase 边界、长命令前后与阻塞时，向既有事实/原件写检查点：
目标、已完成、未完成、实际命令、证据指针、下一动作。
检查点是可续接说明，不新增状态对象、历史游标或推进门。
等待用事件通知与宿主完成回报，禁止 sleep/轮询空转。
等待期间做不写共享资源的活；同一参数的查询只做一次，再查要有新事实。
阻塞立即说明具体原因与恢复条件并通知主会话，不隔夜空等，不新建 blocked 状态。
长步骤子代理每十五分钟回报阶段、预计完成和新工作事实；
空心跳不能续命，两次无回报停该轴、核任务拥有的进程与资源，其它安全轴继续。
宿主无事件或回收能力时记 unavailable，说明哪条路径未观察与恢复条件。
两路并行前先列共享资源清单（同一运行根、同一快照、同一仓库目录、同一输出文件），同一处只有一个写主；两个活要写同一处时先定谁写，另一个改只读或等；定为后写的那一个，开工前先重读当前字节并在其上写，不得拿自己开工前读的旧字节覆盖前写。

普通命令显式 timeoutMs，通常三十分钟，真实环境命令通常九十分钟；
真实输入需要更久时先沿已确认预算说明理由，不把建议时长变成全任务闸。
超时、取消、输出与清理复用 task.captureCommand；
只回收本任务拥有的 POSIX 进程组，观察真实子孙 PID、124/130 与延迟副作用。
不新写看门狗或回收器，不碰他人进程；无回收能力保 unavailable。
不可重试失败首次停该外部路径；失败修复的停止与恢复只按方法第 9 步的同一阈值，
不设固定轮数上限，合法缺陷修复仍继续。
以上通用超时、停止、心跳及回收规则不适用于审查 provider/broker：
其不可用、失败、超时、取消、无效输出及空 findings 均按 wh-review 原合同，
保原失败与执行者，不换执行者，不按上述时长或轮数停止审查。

判据与 gate_cmd 冻结；变更先给请求、成本影响、独立批准及用户重新确认。
不触碰判据/门禁的合法 bug 修复不受冻结挡住；测试变更仍沿第2步 TCR。
按已确认 S/M/L 数据和真实影响选测，S/M 是快速反馈，
最终声明的完整数据与全部验收覆盖仍须执行，不拿小样替代。
开发期目标测试完成并明确就绪后，执行者按「Phase 三角色与七步顺序」自派二级审查与只读测试，两者可并行；首次派发不等待审查或第9步完成。
执行者按独立 oracle 验收面派只读测试：
有两个以上可独立并行面至少两个代理，不足两个一个并写明理由。
代理不共享写文件，结论直接回执行者，冲突保留，修复回原开发并定向复验；主会话只发路径、不转述。

证据先减少重复采集；大件只留内容哈希、外部指针和摘要，不重复落同型快照。
磁盘压力先指针化/归档建议，不删除不同哈希或未经授权归档，不按份数凑数。
采集空间检查沿当前已确认策略与既有 task handle 预算，不恢复历史库大小倍数门。
同运行同字节且命令/退出一致才复用一个原件，并保全部 provenance；
旧运行同字节不得冒当前执行，无法确定相等保新件与 unknown。
每条证据由既有回执及其来源原件一起定位
task_id、run_id（本次真实执行身份）、step_slug、artifact_sha、created_at；
缺任一不得当当前证据，不改 native receipt/schema、不新增 run 对象或证据账本。
具体保存与内容比较沿标准工作方法「证据只留原始件（同字节即同一事实）」。

## 方法

UI 实施先消费当前真实答复所批准原型与设计基准：沿build-plan交回的源码、展示范围、组件/token/布局映射、源缺陷与批准偏差定位本次改动；未答不代批准，不无据重画或把另一稿答复搬来。基准缺项只限制依赖范围，其余安全工作继续；需要变更方向/AC交原owner。实现后的UI终验沿下文第7步、`skills/frontend-prototype-render/SKILL.md`及`skills/plan-design-review/SKILL.md`，不以原型批准冒最终业务验收。

1. <a id="step-read-current-task-documents"></a>核真实工作区/分支/状态、当前Phase与写集。接续时实际按 `skills/stage-handoff/SKILL.md` 回读交接路径、当前材料/task facts、有源工作陈述、四类信息、证据及未完事项；同task沿原授权续跑，缺失/错task如实说明，旧对象只读。记录所依业务规则、接口、FR/AC、consumer、范围、测试路线与停止条件。动手前实读引用项目受保护类别；未声明只查一次并存事实。依真实授权分别核“包含此改动”与“超出写集”，各用已认证task.appendRecord({dir,slug,ext,bytes})存一原件（复用现appendRecord原子底座），列来源、具体路径/符号、原文锚，不增字段/账本。受保护且授权未含或越界只停该处并指出缺确认，其它安全工作继续；纯文档/注释/测试夹具越界沿已授权方向继续并登记。来源和写集均可定位才完成范围核对；完成只据本Phase实际交付/执行原件。开工就绪按 Phase 卡「开工就绪表」五列在派发前由同一入口跑一次，实际退出与原件决定相关派发是否继续；人判项只记未核实。
   Phase Card 里再写两行版本锚（给人看的绑定，不是 machine gate）：
   - 规则锚：本 Phase 依赖的业务规则，逐条写「文件 + 章节标题逐字」或「FR/AC 编号 + 该段首句逐字」。锚只绑定所依段落；其它段落变化不构成本 Phase 事实作废的理由。
   - 材料变更影响：本次实施预计会改动 spec 与本 Phase 材料的哪些段落；不会改动的段落不在本 Phase 的审查与实现范围内。
   材料变化时按两行定位实际影响：无关变化继续并在 handoff 说明；所依段落变化才把受影响实施/测试/审查事实读为 stale 并重新核对。两行是人读解释，不作机器门。
   身份/材料/范围核对后，读前先跑 `node <workflowhub 包根>/tools/cli/rule-tables.mjs init --root <目标项目根> --domain <本Phase适用域>`（create-only、幂等），取行沿下一行的同一处 `lookup` 命令（不再重复第二套取行指令）；在每Phase开工、选择实现接口与测试路线前，实际按 `skills/project-norm-init/SKILL.md` 的“非UI规范与索引”读取适用后端/接口/验收源；保存路径/稳定节、version/作用域、owner/consumer及适用规则。缺源/过期/冲突只停依赖该规则的选择，其余继续；unknown不当N/A。随后独立执行者实际按 `skills/knowledge-graph/SKILL.md` 用本Phase职责/写集/consumer研究领域、历史决定/失败，再定向读源码。依该方法有界选source/完整ID、当前契约和独立历史两通道，保query/god及覆盖限制；主会话只收已回源少数结论、落点或重复/无信号。禁止先广读/实现再补查询伪装顺序；缺图/失败/无匹配/歧义保真实exit并安全回原文，图不作门。JSON/schema直接读源、不因未覆盖扩图；收费抽取仍须精确范围/估算及真实许可。
   本步开工先读后端、接口、验收、代码改动四域的规则表（`specs/backend/README.md`、`specs/api/README.md`、`specs/acceptance/README.md`、`specs/code-changes/README.md`，见 `AGENTS.md#项目专业规范索引`），规则行用 `node <workflowhub 包根>/tools/cli/rule-tables.mjs lookup --domain <域> --root <项目根>` 取（与索引同口径，一处只留这一套，不重复执行），逐行核触发条件，把命中的规则名与正文锚点写进当前 Phase 卡的两行版本锚（「规则锚」「材料变更影响」；由独立审查者读，Phase 关闭时随卡归档）。每条命中写因此改了什么——动作、产物位置或命令；确实无可改的写「已符合」并给核对位置；写不出这条按未读处理。没有适用行时写查过的域与关键词、不适用理由与 owner；只写「已读规范」不算读。
   UI 改动在写代码前实际执行 `skills/frontend-component-quality/SKILL.md` 的「触发与实现前就绪」，读取其参考并按短表判断；记录缺失先补记录，依处置补缺口或只停受影响路径。非 UI 记理由，不建空表。
   UI 任务时，第 1 步另读第 5 段交回的 UI 六项：设计源引用、
   页面／路由／组件与状态乘视口、视觉对照项、前端质量门、组件复用与沉淀、
   独立设计审查与证据；与上文已批准原型、设计基准一起作为本次实施输入。
   缺设计源写未知与补问对象，不自行重画；六项互相矛盾时停该处并回原 owner。
   非 UI 跳过。
    有稿任务在第 1 步先以公共 `status:begin` 取真实任务上下文，再执行判断前置。
    公共身份命令是 `node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=<项目> --task=<任务> --task-path=<任务库>`；
    status 只核真实任务与材料，不冒判断结果。
    随后运行 `node skills/design-source-extraction/scripts/check-judgment.mjs --input <judgment.md>`；
    退出非零即停在施工前：缺三链、缺旧页处置或理由、缺去向、缺负责人、等待确认或来源冒名都拒绝施工。
    退出 0 只表示判断有效；仍要读 `allowed_for_construction` 与 `verdict`，不能用（`route=stop_construction`）时按两条去向停，不进入写集与实现。
    判断合法（直接套用或适配后套用，且有下一步与负责人）才继续读写集与实现。
    等待确认只在有真实确认原件时用 `--confirmation-ref` 重放；原件必须带 `design-judgment-confirmation` 机器块，写明 `decision: approved`、本判断的 `judgment_ref` 与 `verdict`；拒绝、纯文本、未答、对象不符或时间流逝都不恢复写入。
    判断只给去向，不改本 Phase 写集、判据或验收。
2. <a id="step-write-red-tests"></a>消费计划冻结目标测试/RED并保原失败。补行为测试先定明确oracle、实跑目标断言失败再实施；纯材料按G-2说明检查或真实不适用。改冻结断言先TCR（test change request）和独立审查，不弱化换绿。仅按名改Phase卡预先点名的一个既有具名常量取值免TCR；断言表达式/期望方向/判定/评分仍须原TCR+独立审查。oracle唯一来源为该Phase预写测试及 `DO NOT TOUCH`，每任务声明一次；每次测试变更以同卡「测试变更请求」加独立审查原件为源，变后 `ORACLE-…` 身份不变，不另建账本/镜像/每oracle记账。免TCR只分期望值来源和断言变更，不扩写权/授权、不降强度、不免独立审查、不改 `DO NOT TOUCH` 物理隔离。
   遇真实失败、测试 RED 或性能回退，先实际读取并执行 `skills/diagnosing-bugs/SKILL.md`：输入当前症状、命令/原输出和授权写集，保留反馈回路、最小化、假设/探针、根因修复与复验原件，再回本步骤。错误/页面文本按该方法「输出与页面内容」处理；缺证据如实留缺项，只停依赖该证据的修复。成功路径不强制诊断，已有原件可复用，不重演已修故障冒新问题。同一失败第二次出现或一轮没有新事实时，先回第 9 步按同一阈值处置。复现先留原始命令、cwd、退出码与原始输出（同一原 ref）；同因看目标行为、归因与入口组成的失败锚，不用运行级签名或错误字符串，旧失败不改写。
3. <a id="step-implement-change"></a>在允许文件/符号内做最小实现（唯一开发写手归内核 R2），错误明确暴露。计划缺口一次列清影响、风险与需 owner 回答的问题，规格/Phase 交 build-plan，方向交 make-decision；不自行改材料。先继续不受缺口影响的安全部分，未知范围留给具名 owner 核实。 本步完成以改动全部落在允许写集内且无吞掉的错误为准，越界或吞错即本步未完成；对应 Task 的目标行为交付也是本步完成条件，未交付即本步未完成。
4. <a id="step-inspect-and-route-actual-tests"></a>在 `inspect-and-route-actual-tests` 原职责及实现前，独立执行者按 `skills/knowledge-graph/SKILL.md`：真实目标affected查波及面，按职责选完整ID explain既有实现；仅两个真实模块协作/依赖链才path，先消歧端点。随后首次定向读source_file/origin源码、标准/consumer，核图年龄/原命题；位置漂移/旧决定/未证关系保unknown，当前源纠正图。trace保查询→首次读源→改动，逐条说明新知与承接实现/边界；重复定位/无信号据实，不为凑收益造改动/依赖、不按前25冒相关。目标不存在exit4、歧义exit3、工具失败分记诊断/处置，安全编码继续；图不代oracle/测试/独立质量。
   对真实 changed files 用 test-routing-advisor 选择 simple/feature/fullstack，记录与计划相同或改变的理由。选择 backend-testing、frontend-testing 或 fullstack-slice-testing 中适用的一条具体路线，研究真实入口、权限、数据、并发、超时、取消和恢复边界。路线含自动触发或对外发送时，同读 [backend-testing「自动作业与对外传输」](../../skills/backend-testing/SKILL.md#自动作业与对外传输)。
5. <a id="step-run-tests"></a>本 Phase 只多一份清单，实际按 `docs/standard-workflow.md`「每 Phase 一份执行清单」记录命令、失败、真实 diff、原件与材料指针，清单不是第二进度。开发先跑开发期定向测试；独立测试按唯一七步顺序在实现就绪并明确通知后派发，可与审查并行。测试子代理按当前 Phase 及 Task 声明的面，逐面把 `gate_cmd` 与 `RED/GREEN gate_cmd` 的字面命令提交现有 `verify --action=execute`，不能从 Phase 文本自动抓命令运行。跑声明的针对性命令和必要相邻检查，用已认证 `task.captureCommand`（底层唯一 `runtime/interface/run-command.mjs`）保存实际 cwd、argv、exit、signal、timeout/cancel、输出和清理事实，原始输出只存单份。证据去重与临时输出处理，实际读取并执行 `docs/standard-workflow.md`「证据只留原始件（同字节即同一事实）」；保本次真实immutable回执与正确output_ref。build-code 的实际整数回执由运行时汇总进现有 stage evidence；保已有非空事实与游标，更新游标也不把 evidence 回落为 null。未执行或无整数退出保原回执与具体原因，不捏 exit0；契约校验的 contract_ok、contract_error_count、errors 片段、AC/FR 覆盖与 command_oracle_checks 随现 source.json 送审，只记录事实、不作失败门。每个未跑面明写“哪一面／卡在哪／什么条件下能跑”，不能只有 unavailable 或 incomplete。只跑受影响测试，不用无范围全量回归代替；环境、收集和配置失败不当成目标 RED，exit0 不自动证明业务通过。 按 `AGENTS.md`「卡住与升级」的适用范围分类该失败信号；属于外部不可重试时第一次即零重试，按第 9 步的四类分诊落位，停该外部失败路径并记原因与恢复条件，其余安全工作继续。
   Task 声明了 `check-added-failure-masks` 门命令时，按 `node tools/cli/check-added-failure-masks.mjs --base <phase_progress.base_head 的完整 sha> --task-path <任务根> --phase P<N> --strict` 执行；未声明该门命令的 Task 不套用。基线只取 build-code 首步 `run --action=execute` 写入的 `phase_progress.base_head`，不取卡上开工就绪表的 HEAD。由本步 `verify --action=execute` 捕获实际 argv/cwd/exit/output_ref 与回执，回执只挂本步；不带 `--strict` 退 0 只打印候选、不当作通过；退 2 是输入/环境错，记 unavailable 与原因、恢复条件，不记 finding。
6. <a id="step-inspect-acceptance-and-ui"></a>对声明的 command/service 验收执行真实场景，逐项对照 oracle、可观察效果与失败反例。记录每条 AC 的实际结果、原始输出、输入/环境和覆盖限制；真实服务缺失、未执行、部分或不可用保持原样，模拟效果不冒充外部效果。
   验收证据人读词表为 pass/fail/inconclusive/deferred/missing/inconsistent/incomplete/unavailable，来源 `runtime/evidence/acceptance-evidence-validator.mjs:6`；本词表只约束人读措辞，不改变现有 writer。未达成如实记为未达成并进失败事实清单，这一条不新增任何推进前置。
   UI 任务时，第 6 步按 1440×900 与 390×844 两种视口各截图一张，两张并排看：
   固定浏览器、系统默认字体、缩放 100%、固定数据；
   逐项写通过、差异与用户接受的偏差，偏差由用户确认，不由实现者自签。
   前端质量最低判据照决策记录工作包 4「前端质量的最小判据」：
   1440×900 与 390×844 都能打开、无控制台错误、无横向滚动；
   390 宽下主操作不被裁切、能到达；主操作可键盘到达、焦点可见、可访问名非空；
   本地静态、1440×900、冷缓存下 LCP 不超过 2.5 秒、CLS 不超过 0.1、
   INP 不超过 200 毫秒；200% 缩放下主操作可达、不裁切、无横向滚动；
   物理读屏做一次真实读屏并记录结论，做不了记不可用、
   写负责人与恢复条件，不写通过。
   测不到的质量项记不可用，不写通过；不用功能测试通过代替视觉验收。非 UI 跳过。
7. <a id="step-scan-diff"></a>检查实际 diff 与声明写集、真实消费者、接口两端、状态、错误传播、并发原子性和资源释放。UI 按组件质量地图与真实页面验证状态和 DTO→ViewModel，浏览器 QA 先读取并执行 `skills/isolated-browser-qa/SKILL.md`，保留隔离、取消和自建资源清理事实。 仅声明写集没有任何浏览器可见面时，记 `N/A — 理由` 并引用写集；已声明适用而缺工具时记 unavailable。QA engine、route/场景、截图路径或 not_observed 的真实原因保在唯一原 ref，不伪造浏览器通过。来源、样本、场景、浏览器或截图缺失不宣称 UI 完成。
   读第 5 步同一份 check-added-failure-masks 回执（同一 `receipt_ref`/`output_ref`，不重跑捕获），逐条候选写处置：修、留理由注释、或确认为绕行时写 finding 并交 build-plan 补票（本步与审查都不在卡上写票）；没有处置的候选不许留白。确要重跑用同一 `--base` 与 `--task-path`，不在本步另起捕获。
   凡页面、路由、组件、样式改动或声明 UI 交付，冻结前必须执行页面审计；适用性不确定时按适用处理。
   UI 适用时，先读 `skills/project-norm-init/SKILL.md` 的「规范职责」，再取本步适用的具体来源：③组件读 `specs/design/components.md`，独立工程正文确需时另读 `specs/frontend/components.md`，否则读 `specs/frontend/frontend.md`；④布局读 `specs/design/layouts.md`，独立工程正文确需时另读 `specs/frontend/layouts.md`，否则读 `specs/frontend/frontend.md`；⑤通用交互读 `specs/design/interaction.md`，控件内合同引用组件源；⑧质量判据确需独立正文时读 `specs/design/quality.md`，工程/运行共用 `specs/frontend/ui-quality.md`。路径相对目标项目根，同职责等价实质源优先，八类不是强制八文件。以该「规范职责」表为准，本处路径随表更新；逐类保实际路径/稳定节、version/作用域、owner/consumer、适用规则及 missing/stale/unknown 的影响与承接者，不把当前代码反推为应然标准，不把读取冒成方法调用或实际页面验证。先按「规则的建与读」取该域规则表行与锚点；本句列出的 `specs/design/…` 等路径只是建表后该行的默认锚点，表内未登记该类写 `no_registered_rule`，不从默认路径直读。
   本步开工先读设计、前端两域的规则表（`specs/design/README.md`、`specs/frontend/README.md`，见 `AGENTS.md#项目专业规范索引`），规则行用 `node <workflowhub 包根>/tools/cli/rule-tables.mjs lookup --domain <域> --root <项目根>` 取（与索引同口径，一处只留这一套，不重复执行），逐行核触发条件，把命中的规则名与正文锚点写进当前 Phase 卡的两行版本锚（「规则锚」「材料变更影响」；由独立审查者读，Phase 关闭时随卡归档）。每条命中写因此改了什么——动作、产物位置或命令；确实无可改的写「已符合」并给核对位置；写不出这条按未读处理。没有适用行时写查过的域与关键词、不适用理由与 owner；只写「已读规范」不算读。
   本 Phase 涉及 UI 且有合法可读设计源时，在实施前读取 `skills/design-source-extraction/SKILL.md` 与任务原 ref 的 `design-source-extraction.json`；以 `items` 原值和证据、`pending_review` 待议与 `low_fidelity.blocked_scope` 作为实施输入，按 `references/isolated-consumption.md` 保初始 missing、独立实测与回填，不把待议当批准。按实际当前上下文核 `freshness`：unknown 不补默认 current，stale 通过已有 `node skills/design-source-extraction/scripts/collect-design-source.mjs --plan <已认证冻结plan>` 重提炼，依赖项未补齐保影响、无关项继续。仅消费已核 source 与范围；默认 ego 复用模式失败明确报错，不隐式启动备用浏览器/窗口，显式引擎沿原 isolated-browser-qa 合同。非 UI 保原专业源流程，不强制提炼。
   需构造采集plan时读 `skills/design-source-extraction/references/collection-plan.md` 与同目录模板，使用真实任务输入与probe回执。
   UI 任务时，第 7 步页面审计另写组件复用与沉淀结论：
   复用哪些既有组件、改动或新增组件、它们的真实消费者；
   写回目标项目根下的组件规范，演练时目标项目是演练副本，
   写清回写路径与读的人；没有可复用组件时写「无沉淀」及理由。
   同时产出七项界面判定字段交第 7 段审查读：UI 适用性、UI 合同、
   组件质量图、真实消费者、状态所有者、类型化视图模型、样式令牌所有者；
   七项中缺任一项证据即未通过，实现者不能自签。
   设计源实施顺序、坑对照与更新同步见「第 7 步补充：设计源实施顺序与更新同步」一节。非 UI 跳过。
8. <a id="step-review-change"></a>每次挑审先实际消费 `docs/standard-workflow.md` 的「三审查点与结论真实性」，主会话提交其要求的三维原始依据并记录应用与缺料回退。每个 Phase 对当前 diff、本 Phase 承接 AC 与声明测试面、实际执行原件和审查重点发起一次独立代码审查（审查周期与实例预算见内核 R1）：原主审按标准方法所引 Phase U-020 与后继终末答复，用 `reviewTierFor` 选择低风险独立子代理或高风险／影响说不清的外部 OCR；本次每个单元仍实际执行共用派发动作，同批保同源与全部配置外源补盲，主审分级不免外源。已有同批同范围完整同版实际 OCR 请求只持同一请求及原件，不再次发组；具体入口与原件身份只读共用代码适配分支。先读取 `skills/wh-review/SKILL.md` 的「Long-review host convention」。审查用分级证据件核执行者、来源与三维读数（输入 JSON＋实算输出＋断言通过，`assertReviewTierRecord` 照旧引用）；独立子代理留派发身份与上下文隔离，不写 `ocr` 身份或伪造 `provider_results`；外部 OCR 留 route/provider 原ref与真实终态，不可用时仍保检测输出、原始失败与原执行者，口径见下节。同时显式派一次独立上下文的同源补充审查，方法见「同源补充轴」。各轴真实终态、原件与覆盖限制可定位才算完成本次审查工作；没有额外全 Phase 集成审查点，不为追空 findings 重派未变范围。
   本次代码审查必须同时消费 `skills/simplicity-guard/SKILL.md` 的默认值与假成功两问、接口深度四问：逐问在本次审查的人读件（文件名由当前 Phase 卡指定）的对应节写结论，每条带可解析的锚——`<a id="…">` 全等或 `路径:起行-止行` 行锚；六问里有任何一问没有结论、或锚在目标文件里解析不到，本次审查工作即未完成，不能以「findings 0 条」当作完成。二问四问的结论是审查工作的人读部分，不向 provider 结果 JSON 加字段。
   UI 任务时，第 8 步另加设计审查角度：审查者读第 6 步两尺寸截图与逐项差异、
   第 7 步组件沉淀结论与七项界面判定字段，
   按 `skills/plan-design-review/SKILL.md` 的八维看真实截图；
   截图、差异或证据缺失记未测，不把功能测试通过当视觉通过。非 UI 跳过。
9. <a id="step-analyze-review-findings"></a>主会话保留每条 finding 原文和真实处置。有效问题回原实施会话自动修复，先列受影响 file/case，再只跑该集合并写实际结果；严重问题优先修复，不以请求用户承担风险代替修复。确实无法在当前任务范围内解决时，写清影响、证据、原因和剩余选项，继续不受影响的工作；未处理保持 incomplete。只有已有绑定该 finding 的用户真实决定才可记 accepted_risk，不能自行接受风险或伪造通过（四态与接受风险判据归 `skills/unit-kernel/SKILL.md` R5）。本步只消费本段真 RED、演示、写入与读回，不重复实现；后段消费本段原件，不重新证明一遍。
   每次修复与验收后，在本 Phase 执行清单 `failures` 追加一行，固定五要素：轮次、新事实、严重度、结果、选择。执行清单落任务 `quality/evidence/build-code/execution-checklist-<phase>.md`；`run-checks --material-root --stage=build-code` 读该文件的 `failures` 段做最小可执行记录校验：五要素缺一、写空、只写「未取得」、缺两轮锚、连续两轮新事实「无」仍选继续修、或把只改行号/只换夹具/改断言当新事实，都具名失败。
   轮次写本 Phase 连续第几轮；新事实写这轮改变了哪个继续条件，没有就写「无」；同因＝同目标行为＋同归因＋同入口，不是错误字符串或运行级签名。
   只改报错行号、只换夹具、改断言冒通过都不算新事实：它们没改目标行为或归因，或绕过冻结与测试变更请求。
   严重度分阻塞、高风险、普通，高风险按 `AGENTS.md`「卡住与升级」的用户独占阻塞资源、不可逆动作与严重超授权风险判定；阻塞或高风险立即分诊、不等两轮；结果写同一验证的实际退出与结论；
   选择写继续修、换方法、查根因、交原 owner 或停该路径，停时给恢复条件。
   每两轮修复加验收后回看这一段：逐行核五要素、成本读数和受保护字节，再定下一步；回看只触发分诊，不阻断工作、不新增门或产物，也不设固定轮数上限。
   同一失败再次出现或一轮没有新事实时，先停重复动作并只记一行，单轮先换假设，不直接停该路径；恢复前自述一行并写进本 Phase 的 task facts：「自上次以来我改了什么：<一句话>；失败信号：与上次相同／已变」。
   三检查沿 `AGENTS.md`「卡住与升级」执行，完成检查后选择恢复方法，禁止猜测修复。
   换路径可自动深研、换假设、换方法、换独立上下文，或修正本 Phase 内任务拆分、顺序、依赖、实现路线、测试路线与证据补齐并继续；不改 AC、FR、oracle、写集、方向与验收对象，不新建任务、不建第二个账本、不覆盖原失败原件，失败命令、cwd、退出码与原始输出沿唯一原 ref 保留，旧分诊行与旧失败只读、新轮只追加不改写。
   连续两轮同因、新事实都写「无」时，才停该路径并转查根因与验收是否过度复杂，再定换法、交原 owner 或停在缺口；新可复现事实、受影响验证与后续动作接回原实施会话，原会话不可用按上文披露并保留原失败。
   停机分诊只按 `AGENTS.md`「卡住与升级」的四类分诊同一张表落位（它只决定停哪条路径）；每条分诊行写清谁接手、从哪一步继续，只写「已处理」不算处置；收口时每条缺口的归属四类（设计／实现／验收标准／资源）见本步末与第 12 步 `<a id="step-closeout">` 收口段，两张表各管各的，不互相替代、不做映射。三类停只停相应路径，其余安全工作继续。非阻塞缺资源记 `incomplete` 继续，不中途弹选项；需改承诺交原 owner，不自行改 AC 求绿。
   分诊只留证据、严重度与建议：验收字节、审查 provider、任务事实模型与风险承担各归原 owner，不代改判据、不换审查执行者、不代接受风险。
   外部不可重试失败第一次即零重试，记录原因与恢复条件并停该外部失败路径，问人条件及用户新答复复位仍以该表及适用范围为准，时间不构成复位条件。审查 provider 的不可用、失败、超时、取消、无效输出、零成功路或空 findings 沿同节排除行及既有 wh-review 口径处理，原始失败保留，其余安全工作继续。
   自动恢复不设次数或时长上限；审查并发、轮次和时长仍受该节排除行保护。无新事实不是完成，不能据此声明 Phase 完成或质量通过。
   每段成本记实际活动分钟与墙钟、token 真实读数或缺报和原因，取自现有 capture 与会话读数，不另建每段账本；整 stage 末只按第 12 步记一次，不提前 --record。
   本 Phase 收口时，契约头 `Done` 逐条承接 AC：每条写 AC 编号、一个上述现成 8 值档位和一条具名证据指针，并在现有正文写「本 Phase 自带判据小结」：自己验了什么（附本 Phase `gate_cmd` 原件）、没验什么（逐条带档位）、未验项逐条写类别（四类之一）、所需条件与具名 owner。逐条记录、实际审查事实和本 Phase 提交分别可定位，才完成本 Phase 的收口工作；档位不要求全部为 pass。
   AC 的判定归属由 spec 的 AC 正文决定：实读判定方式、时点、执行 owner、所需条件和成功失败信号，不由依赖链位置决定。未参与该 AC 判定的 Phase 不得为该条写 pass，下游不得替上游补签。承接 AC 未达成时，按 `docs/standard-workflow.md`「专业质量」的「带欠账完成」口径显著标注、逐条保留缺口；继续同任务修复与后续安全部分。
   UI 任务时，第 9 步把视觉问题与功能问题同修同复验：
   设计或视觉 finding 回有权改动的实施者，
   修完按原两尺寸与状态复验同一问题，只复验受影响项；
   未修项保持 incomplete，不以请求用户承担风险代替修复。非 UI 跳过。
10. <a id="step-run-final-aggregate-and-ac-trace"></a>所有实施任务结束后，按计划执行一次最终聚合，逐 AC 消费沿途已产生的结论原件，对账实现、真实效果、测试和未覆盖项。末 Phase 保留完整端到端串演，只作复核与必要未闭环 case 补充，业务、实现与效果 AC 的首次结论仍按 spec 正文归属承接 Phase；仅需完整最终产物才能检查的 AC-BOUND-001/002 在最终边界首次独立判定，其余 AC 不得延期。默认只跑本任务范围内与本次改动相关的测试；判断不了影响面时按 `docs/standard-workflow.md#专业质量` 的同一句记具名缺口，四格格名与待证三件见决策日志模板第 2 段的「根因与影响面」。全局重跑仅在改动对象是流程本身且局部无法证明时执行一次，事先说明范围与理由。没有新改动、失败或疑点时不重复运行。最终聚合不证明 review pass，也不替代独立审查。 最后 Phase 实际运行 `node tools/cli/run-checks.mjs --task-path <当前认证任务根>`，保存一份 stdout 原件供十环对账；环1–9取真实状态，环10在build-code记 `skipped`，stage-close后由原调用方补终态。exit 0 不证明步骤齐全，逐项读取报告的 `missing_steps`，不改 final-chain 原职责。
     对账由独立上下文实跑一次项目声明的会话用量命令，当场展示时间窗/分账/计数，不落派生文件；finding修复仅复验受影响file/case并说明理由。
11. <a id="step-stage-end-spec-analyze"></a>用 spec-analyze 对照原始需求、当前材料、实现、测试、发现处置与用户可见结果。原需回读供件与失败语义按 `skills/spec-analyze/SKILL.md`「真实效果回读」；本 caller 只增：实施 diff、测试与质量原件；上游原话摘要不能替全文，缺件记 incomplete。实施/事实问题在本阶段修，方向和作者材料仍交对应 owner。缺项明确写未启动、未执行、失败、不适用、unknown 或 unavailable，不用产物存在代替完成条件。 另按 `skills/spec-analyze/SKILL.md` 的〈意图链核对〉节，对本阶段交付物逐环判定，输出成立／部分成立／不成立。
12. <a id="step-closeout"></a>整个 stage 末由当前主会话按 `skills/stage-reflection/SKILL.md`「方法」「用户选择后的归口」「判断词表与完成检查」执行阶段收口，保存并读回最终报告，说明交付行为、实际测试/AC限制、原始发现与处置、风险及关闭方法下一步。局部 Phase 摘要不触发 stage-end 或固定复盘。结束时按 spec 模板验收流程统一提醒每条 incomplete 的真实尝试 ref、阻塞条件、提供者与恢复条件；最终报告缺口表逐条列「类别｜真实尝试 ref｜阻塞｜提供者｜恢复条件」，一个 AC 含两类拆两行；某类为 0 时写为什么没有，不宣称完成。
    人读结论用达成／未达成（写明下一步）／退役；退役须有真实退出决定，不用模糊延期替代。

阶段收口中的成本：执行 `skills/stage-reflection/SKILL.md`「方法」第 3 步的 measure-main-agent-cost 入口及完整来源、窗口、失败和删除前留账边界；本阶段只在整个 stage 末触发一次 `measure-main-agent-cost --record`，首笔带 `--start-ref` 指向真实开工事件；同一计量窗口不重复，不每 Phase 触发。Phase 收口尚看不到完整墙钟与等待，不能切碎窗口重复记成本。受控 old/new 比较只读复算原生会话，不追加账本；真实 stage 末成本与未闭环 AC 仍由原 owner 回核。

## OCR 能力与缺省记录

先检查 `ocr` 命令与 `ocr --version`。OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。architect-code-review 是同源补充轴，独立执行，与 OCR 可用性无关；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。依赖真实 OCR 的测试在未安装时显式 skip 并披露；不把不可用写成空 findings。 同一不可用事实不再重复采集，由执行者自行停机并报告；此处只停止重复采集路径，审查 provider 各轴继续按上述既有口径执行，保留各轴终态与原失败，其余安全工作继续。

代码审查输入保留 build-code 合同、provider 协议、stageReviewFocus 与所需 lens 正文、当前 diff、本 Phase 承接 AC 及实际执行原件；只搬方法合同，不能重建旧执行流程。审查指令由 `renderReviewInstructionsFor` 生成，其首句与共用十一问只读 `skills/wh-review/SKILL.md`，本文件不复制第二份问句。材料外发前核范围、路径边界并脱敏私有路径/secret；没有真实只读边界的执行者记不可用。取消、单路失败、迟到 findings 与其它成功路的 provenance 分别保留，不能由首个结果取消其它路或把失败写成通过。

## 同源补充轴

每Phase的review-change与正式审查使用相同scope、当前artifact/基线/diff、本 Phase 承接 AC、执行原ref、阶段合同、provider协议、审查重点、所需lens全文和仓库规范；开发者按下段直接派出独立Standards/Spec专业执行者，分别接收原件并列展示，两个执行者消费 `skills/review/SKILL.md` 的对应镜头。补充原文直接回开发者，由开发者沿认证 task handle 按 `docs/standard-workflow.md`「证据只留原始件（同字节即同一事实）」比较后用已认证task.appendRecord保存唯一原件或复用同字节原ref。

开发者按 `skills/wh-review/SKILL.md#author-review-dispatch` 同批启动适用审查角色和独立测试；开发者向互不继承对方上下文的 Standards/Spec 专业执行者同时提供上述共同材料，并分别给 Standards 规范/baseline 或 Spec 来源。执行者只返回原文，不写文件；各执行者将原件分别直接回开发者，由开发者按当前 workflow 保存，在 Standards / Spec 两栏分别展示发现、范围和不可用原因，只汇总各栏数量及各栏最严重问题，不合并、不重排名、不选跨轴赢家。同源补充标为 same_source_degraded，不替代 OCR、不计异源 quorum；OCR 与补充也并排保留，各路失败、取消与迟到有效发现不被成功路覆盖。

Standards 与 Spec 是由开发者直接派发的专业补充面，分别有独立上下文，不能用一人两栏或开发自审替代；执行角色与实际模型上下文预算只读内核 R1。三角色描述职责；review_host 只做 OCR 长等待宿主，不裁决质量、不实施、不替代两个补充面。brief 八节和六项回传只取 `AGENTS.md`「派发与回传」；不在这里复制第二份派发合同。

现 stage row 保留真实 OCR 的 `review_origin`、失败及 `review_result_ref`；补充引用放既有 evidence/普通说明，不覆盖 OCR identity、不新增字段。单独读回补充事实时，`review_origin: same_source_degraded` 的 `review_result_ref.value` 为 `null` 且有 reason，原件仍由普通引用定位。已装 OCR 失败、超时或取消不被补充轴洗成通过；补充缺失、失败、取消、迟到 finding 各保原事实，继续安全修复，未测来源或空 findings 不冒成功。

## PR 描述方法

本阶段不生成交付说明；交付说明在真正执行关闭的阶段（目前是规划收尾与终末验证）生成；本阶段只备 Evidence 与真实 diff 事实。

### Phase 三角色与七步顺序

**每一个** build-code Phase 都固定开发者、独立审查者、独立测试者三个角色；开发者是唯一 writer（唯一写主、未就绪只补就绪空位归内核 R2），独立审查者与独立测试者不改代码、测试或材料。执行 Phase **必须走** `skills/run-phase/SKILL.md` 的八个锚（`#step-write-red-tests` 到 `#step-analyze-review-findings`，该技能「角色」节）：主会话只做上下文设计、调研落盘与派遣，备好 Phase packet 后、开工前派一个执行父代理（开发者），**执行者自派**独立审查者（判 diff 与 findings）与独立测试者（只读跑声明的测试面；两份原件分开，可并行），finding 回原开发者修。审查与测试的 brief 由执行者发，主会话只发执行者 brief。单元总结卡由主会话发送，卡形状指内核 R9（P5/T009 已落）；本 Phase 不冒充闭环。主会话只派发、落盘、核原件；**主会话不得自己写代码、不得自己跑测试、不得自己写审查结论、不得自己判 Phase 完成**。审查周期与适用阻塞定向复验只读内核 R1，普通改稿不重开整轮；**测试与审查分开**：开发者改完必须重测受影响验收，独立测试者按声明测试面复跑**受影响的 file／case**（不是全量重跑），未重跑不得记该条验收成立；审查不复核测试，测试不替代审查。审查与测试原件直接回开发者，由开发者沿原 workflow 保存并消费；主会话只收摘要与原件引用，不中转结论、不替开发者判断改不改。低风险 Phase 要省其中一角，必须在 Phase 契约头写缺口四件（本应由谁做、为什么没做、谁补、补之前哪条验收不成立）。**三角色与审查分级、失败来源口径互不改变**（原句唯一承载，删了就没有第二处）。

**主会话给什么、执行子代理怎么开工（本阶段可执行正文）**：主会话给执行子代理 Phase 卡（含写集、声明测试面、AC 与 `gate_cmd`）、上下文指针、开工就绪表与当前材料，只发执行者 brief 与原件路径，不自己写代码、不自己跑测试。执行子代理开工先读所属包需求与意图翻译表，再按第 1 步读当前 spec/Phase 与写集，之后按第 2–9 步走。它自派二级：独立审查者一个（只判差异与发现）、独立测试者一个（只读跑声明面并逐条做功能验收，发现问题回开发者修、改完同一人复测受影响验收）；开发不兼审、测试不判 findings。产物落 `quality/evidence/<phase>/`（验收观察落 `acceptance/`）、`quality/tests/` 与 `quality/reviews/`；每件写产物头 `origin`。回传固定六项直接回执行者，主会话只发路径、不代派、不转述。

1. 主会话备 Phase packet，含 spec、Phase 卡、AC、写集、测试命令、上下文指针与基线，交开发子代理。派发前先跑一次现有开工入口——`node tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务库>` 的首步——实际执行 Phase 卡「开工就绪表」的机器项并读回原件：正常输入真跑只读探针，结果落任务 `quality/tests/` 的原始回执，阶段行只留一条事实引用。机器项只接受只读 allowlist（`git rev-parse`——仅此一个 git 子命令，`status/log/show/diff` 会刷新索引或调用外部 diff 驱动而被入口拒绝；`node --version`/`node -v`、`shasum`、`sha256sum`、`uname`、`sw_vers`、`pwd`、`whoami`、`id`、`date`、`test`），解释器 `-c/-e` 与 `rm` 等写删命令一律拒绝；精确白名单以实现 `runtime/stage/stage-content-contracts.mjs` 的 `READ_ONLY_PROBES` 为准，本文只列可用项。入口非零即停相关派发，按报出的具名失败（缺就绪表、缺探针、期望不符、权限探不到、旧材料指纹 stale）回原输入负责人修，修完重走同一入口；stale 需先看同名 stale 原件再显式重跑，材料侧只读回入口原件、不另跑探针。人判项只记未核实与提供者，不阻断。就绪调用只是派发前的一次检查，不改游标职责、不设第二进度权威、不新增门。材料侧 `run-checks --material-root` 只读回该入口原件：省略 `--stage` 时只诊断，任何就绪缺口只打印 warning、退出码不变；其中只有非 archive、根为 `.../specs/<task>`、有 `phases/P*.md` 且有 `decision-log.md` 的材料才按 build-code 面读取；显式 `--stage=build-code` 才把缺表/缺原件/stale/drift/证据列不合法当失败（exit 1）。五列表「证据」列是**计划路径**语义：写任务证据根相对的 `quality/...`，真正原件由入口落成并由上面 stored original 的 receipt/output 引用；材料侧校验它非空、非绝对路径、无反斜杠或 `..`，已存在则记 `resolved`，未生成则记 `planned`，形状不合法即具名失败。派发门仍是上面的入口，不是这个只读检查器。
2. 开发实施、写测试、跑目标测试到通过，确认无待修项后通知主会话。
3. 执行者在 `skills/run-phase/SKILL.md` 的实现就绪动作执行共用派发，适用同源／外源角色与独立测试同批发出，不得早于实现就绪并明确通知。实现就绪只表示开发子代理完成实施、目标测试与自查，可进入独立审测；它不等于开发完成。
4. 普通 finding 回同一开发子代理；开发修完只复验受影响 file/case，审查与测试只复验受影响面。
5. 开发在两方明确回报后，最后确认无待改项，再通知主会话。
6. 主会话只核对四项：无 open finding、无未解释测试失败、Phase Done（按当前适用 AC 与缺口结论，不把带缺口冒完成）、AC 齐，然后推进。
7. 只有改 AC 或方向、用户独占阻塞资源、必须有人承担严重风险，才回主会话按自动恢复方法处理，其余继续回原开发修复。

两方回报须在开发最后确认之前汇合：审查回报列 finding 与未解决项；测试回报列命令、退出码、失败归因与覆盖限制。开发确认仅表示写主无待改项，不能替代两方回报。任一未回、仍有 open finding 或未解释测试失败，继续等该回报或回原开发修复，不提交本轮；无新消息不等于无问题。普通或迟到 finding 修复后，测试者重报受影响验收；审查仅按 R1 适用阻塞条件定向复验，开发再作最后确认。

完成语义：实现就绪可启动独立审查与测试，不是开发完成；开发完成要等两方回报汇合、本 Phase 适用 AC 有当前结论或显式缺口、受影响复验完成。unknown/incomplete 或缺缺口记录不阻止同任务安全修复与审测，但不能写成完成；带缺口交付可在 `Done`/契约头列明缺口、条件、owner 与恢复条件，按 spec 记 unavailable/incomplete，不写 pass。审查 provider 取消、不可用或失败保原检测与失败事实，不是继续修复或审测的门。

每轮审后一次提交：开发子代理无待改项、审查与测试回报无进一步 finding、目标测试与证据齐后，由开发子代理在本 Phase 提交一次；最终 Phase 的最终提交在终末审查与修复之后；push/merge/PR/归档/清理归 stage-close。

迟到 finding：重开同一 Phase，回同一开发子代理修，审查与测试只复验受影响面；不得丢弃，也不得只带到期终审。该轮同样先取得两方适用回报、开发最后确认及四项核对，再追加一次审后提交。同一 Phase 保持同一开发上下文；原会话不可用须披露，沿当前材料重核受影响范围并保留原失败，不静默换写主。

一张 brief、一次收尾沿 `AGENTS.md`：同一范围已返回建议后，修复回原开发，受影响方按既有断言和实际差异复验，不以重派正常审查追空 findings。具体任务用户明确限定轮次时保存该原话与范围并遵守，不扩成其它任务的永久上限；修复、定向测试及只读事实回报继续，不把一轮限制写成质量通过。迟到有效 finding 仍按上段回同一开发处理。

## 人为门与审查点

执行纪律：缺失即未完成；跨包不合批；确认与推进分开问，分诊、骨架与最终确认分别问；少打扰不等于跳过步骤。步骤证据位置以本阶段 `steps.json` 为指针，研究、审查、确认、测试和问答原件仍放既有位置，不在决策日志新增步骤节；问答原件开头写明批次类型。收口前运行 `node tools/cli/check-stage-steps.mjs --stage=build-code --task-path=<任务目录> --material-root=<材料根>`，逐项消费判定与缺口；检查器只报告、退出 0，不证明完成。入口推荐行使用可解析字面，如 `- 推荐级别：复杂`；既有日志不回改，未命中就报“未读到级别事实”。

全阶段报告（无 `--step`）会把没有当次技能读取回执的步骤如实列为未判定；收口按 `closeout.gaps` 与报告缺口逐项消费，不据此阻断阶段，也不把未判定当失败。需要某步完成态时，对该步传 `--current-read-receipt=<当次回执>`。

用户授权进入实施或选定方向与实施计划后，持续覆盖本task实施、验证、独立审查、修复及交付必要commit/push/merge；阶段切换/新会话/handoff不重置。直接执行，不再要日常确认/本地提交授权/技术验收确认/用户承担严重风险；不借此扩方向/范围。真实平台限制、方向无法解决或外部条件缺失据实报告，继续可执行部分，不加人工gate。

一个 Phase 的实施、针对性测试、独立审查与 finding 修复全部完成后，在本 Phase 提交一次；审查在提交前进行。build-code 终末结束时完成全部提交与合并，最终 close 仍只确认一次。

authorize只记录/消费已有授权。每次Git前用 `runtime/interface/git-authorize.mjs` 按真实原话/来源、动作/范围、分支/HEAD record/consume；build-code commit两步显式同传 `phase: "build-code"`（CLI `--phase build-code`），绑当前task/分支/整阶段，同阶段共用grant，既有consumed保实际HEAD/次数，grant不改。其它阶段、旧无phase、push/merge/pr严格匹配HEAD，变化须重核记录、不消费旧HEAD。仅最终close（归档/分支与worktree删除/交付清理）前展示实际结果、质量限制和范围，取得一次确认后按范围执行；持续授权不含整树丢弃、强推、任务外改动。

三审查点是 build-plan 的 wh-review 合并、每 Phase 按风险选择执行者的独立代码审查、build-code 终末按同一具名风险事实分流的独立审查；文档建议仍按 wh-review 分工。
代码审查在第 8 步与终末节声明 `stage=build-code` 与真实 `review_scope=phase|terminal`，指向 `skills/wh-review/contracts/build-code.md`；共用十一问、第一句判意图兑现与五项通用标准只读 `skills/wh-review/SKILL.md`。OCR 的操作口径见本文件「OCR 能力与缺省记录」，判据与失败保留只读 wh-review。
不归本面：逐包／逐任务／逐 Phase 的单元审查；本面只判当前 Phase 或整份交付的代码差异。review/test/history 是质量事实，缺失不能冒充完成，也不禁止同任务安全修复。实施者不自审自判质量。

## 使用技能与收口

按 `skill-deps.yaml` 读取所需方法，重实施、定向验证和独立审查按项目分工委派，修 finding 回原实施会话；主会话裁定范围、记录真实用户选择并汇总。新文件/机制必须有实际消费者、owner、替代关系与删除条件。写入用安全原子写，共享冲突用记录锁，工作区核对和 Git 授权分别负责各自边界；失败原样披露。

### 协作与写入权

多写者、共享文件、生成物或收尾清理时读 `skills/design-source-extraction/references/collaboration.md`；本节只留条件指针与硬边界，不复制正文。

硬边界只有四条：
- 一个 worktree 同一时刻一个写者；同文件不同字段仍算共享，由原持笔者串行处理。
- 工作区写入用 `runtime/interface/record-lock.mjs` 的 `withLock(worktreeRoot,name,fn,{waitMs})`；任务根 `withRecordLock` 不冒充工作区锁。
- 写者记录与双进程回执不能互相代替；记录用 `node skills/design-source-extraction/scripts/check-write-set.mjs --dir <目录>` 核，失败码以脚本输出为准。
- 向已结束子代理发消息等于重启；发送前确认重启意图、原授权与当前唯一写权。
冻结、稳定取数、中断隔离、清理清单与双进程取证细节见该 reference，本节不复述。

整个 stage 末按第 12 步执行阶段收口；交接内容与独立读取沿 `skills/stage-handoff/SKILL.md`「信息来源」「回读结果」「结束条件与边界」，报告实际不可变路径。缺失与未执行给原因及影响，披露不代完成。正式事实仍由既有公共流程发布，不增机器认证、第二账本或推进许可。

在每个Phase收口、审后提交前，实际读取并执行 `skills/norm-sync/SKILL.md`，处理本Phase已独立验证变化，核目标/权利/before及项目共同锁、delta和逐件读回；不延迟至整stage末。无适用变化给具名原ref；重复触发核task＋条款ID，首次建设尚未就绪的早期Phase只记真实晚期回核，不倒称已执行。

### 第 7 步补充：设计源实施顺序与更新同步

UI 任务在第 7 步实施设计源时，实施顺序沿 `skills/design-source-extraction/SKILL.md` 的「新页面八步流程」；实施中复现的坑对照同技能 `references/anti-patterns.md`；设计源或规范变化时沿同技能「设计稿更新后怎么同步」重新提炼，不沿用旧读数。

## 写作与固定来源

改写 agent 方法时，若 `skills/spec-specify/SKILL.md` 已有「技能写作规范（WR001）」节，读取该唯一规范并逐项保全；规范尚未到位时保留当前方法与调用者提供的写作源，不猜新规则。
本阶段写出的材料（Phase 正文、审查与测试事实、交接、最终报告）形状按同一标准。
该标准正文在 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；此处不复述。

吸收 [mattpocock/skills](https://github.com/mattpocock/skills) 固定 commit `b0618bc436ad893b3c5e84e55fba86586d34a404` 的 `skills/engineering/implement-spec/SKILL.md`（task graph/context pointers）、`skills/engineering/tdd/SKILL.md`（纵切与独立 oracle）、`skills/engineering/code-review/SKILL.md`（Standards/Spec 分轴）及 `skills/engineering/pr/SKILL.md`（描述三段）。写作参考 `skills/productivity/writing-for-agents/SKILL.md`、`SKILL-MECHANICS.md` 与其 docs。

本地偏离：当前 spec/Phase 与 task facts 代替外部 tracker、setup 命令、integration/worktree 自动编排；原十二步、冻结 oracle、授权、真实失败及独立审查保留。补充同源不冒异源，PR 实现由既有 close owner 承接，回退政策仍按本文件现条款。迭代时核上述固定子文件与上游更新/更优候选，先说明实际差异与本地偏离，再决定采用；不自动追 HEAD。方法接收真实项目材料、允许写目标和宿主能力，不绑定本任务路径或账号。

## 驾驶舱刷新

每 Phase 审后提交与 norm-sync 后，由本阶段主会话在同一事件现场调用 answer-as-page 的共同入口，event 为 `phase-closed`；使用当前认证任务根、实际 run-checks stdout 原件和同名任务库输出页。无需 caller 手拼 pageData，失败保原件与「未自动打开」真实原因。尚未到真实时点就保 incomplete 与负责主会话，不能用手动预演冒事件触发。

最后 Phase 收口后同入口用 `build-code-ended` 刷新环 1–9，环 10 只取报告 skipped；stage-close 完成后由原调用方用 `stage-closed` 与新报告补终态。六事件、派生/比较与旧件保全规则只在 skills/answer-as-page/SKILL.md「驾驶舱自动派生与事件」维护；页面不写 task facts，不代当前阶段事实。

## 最后 Phase：终末承接

复杂任务最后 Phase 使用本节覆盖方法8、10、12的终末执行：本 Phase 常规审查与整 stage 终末审查合为同一轮，原主审按具名风险事实选执行者；本次同批同源与外源全配置补盲均须实际发出，低风险不免外源。同范围完整同版已发 OCR 只保该同一次请求与原件，不先 phase 再 terminal 双审；其它 Phase 原方法保持。最后 Phase 对账沿途结论；仅 AC-BOUND-001/002 因依赖完整最终字节，在此作最终边界首次独立判定。冻结仅固定审查对象，允许有效 finding 修复及定向复验，不重派正常审查。

冻结前，开发必须按 `skills/frontend-testing/references/page-audit.md` 完成页面审计并回读报告原件。
用 `node skills/frontend-testing/scripts/check-page-audit.mjs --input <report.json>` 校验形状；退出 0 仅证明形状。
逐项核四态、真实 `{ref, sha256}` 证据和 `coverage_limits[]`，不以校验退出代替页面判断。
身份块 `object` 逐项核 `workspace`、`service`、`route`、`state`、`viewport`、`engine`、`engine_session`、`object_version`。
缺项具名保留，适用项缺证据或覆盖不得写通过。
`summary.overall` 非通过时按 finding 处置；冻结只固定审查对象。

开发先定位页面、元素、状态、视口、身份、根因与 owner，再路由、最小修复、独立复验。
设计问题回设计 owner，代码问题回有权写的副本；同一独立角色复验原问题与受影响回归，开发者不自签。
局部按预算观察，不设固定轮数上限；一轮无新增通过项即停重复审计，保原因、缺口与下一路径。
预算停止不当通过或失败；任务恢复按方法 9 分诊、换路继续，不由此新增整个任务的次数或时长上限。

终末只复核四项：审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量。
沿途未闭环项逐条保留并定向复验，不把终末复核用作首次页面审计。
UI 任务时，终末在四项之外另复核第 6 步的对照结论与第 7 步的组件沉淀记录：
两尺寸对照项、用户接受的偏差、质量判据与写回路径逐项仍在，
缺项记 finding 交原实施者；只复核已有原件，不重跑全量，非 UI 跳过。

1. 冻结实现
2. spec-analyze
3. AC/证据对账表
4. 终末独立审查
5. 修 finding 并定向复验
6. 测试充分性与验收对象
7. UI/浏览器终验
8. 最终 AC 对账和报告
9. norm-sync/reflection/成本/页面

第4段调用 stage=build-code、review_scope=terminal、subject_kind=worktree、phase_id=null；base 为任务起点提交，head 为冻结实现，审查整份交付 diff。路由 single_round；旧 verify-code 记录只读保留，当前调用只用终末身份。每路原件/实际执行者/失败/覆盖限制分别保存；finding 回原实施会话，独立同源补充不冒异源。缺材料保 unknown/unavailable/incomplete，不作继续工作的许可证。

| 编号（原判据） | 并入位置 | 执行者 | 证据 | 验收 |
| --- | --- | --- | --- | --- |
| RP-01 来源与架构机会（原判据：方法 1 首句按 project-norm-init 读适用源并核 owner/版本/consumer；「一次架构机会」只引既有原件、无则记未知） | 段 1 冻结实现 | 主会话读源，独立执行者复核 | 规范源读回（路径/稳定节/version/owner/consumer）；架构评估原件引用或 unknown | 每类有真实来源；缺源只停依赖该规则的判断；不出现第二次架构评估 |
| RP-02 冻结实现（原判据：方法 1 核真实 worktree/branch/HEAD、写集与来源，真实命令留回执，按 stage-handoff 回读交接、材料疑点交原作者、旧对象只读） | 段 1 冻结实现 | 主会话；开发子代理提供交付 diff | 冻结 HEAD 与交付 base/head 读回、写集清单、captureCommand 回执、handoff 回读件 | 冻结审查对象后不扩大范围；有效 finding 修复保新 diff 和定向复验；diff 边界可回读；疑点有 owner；旧原件未改写 |
| RP-03 执行事实核对（原判据：方法 1 读真实入口/消费者/diff/完整 AC/build-code 原件，分清已跑、未跑、失败、不可用与覆盖限制） | 段 2 spec-analyze | 主会话；测试子代理供原件 | 五态清单（AC → 原件 → 状态 → 覆盖率限制） | 每条有状态与原因；未跑不写成通过；缺原件保持 incomplete/unavailable |
| RP-04 理由与约束回源（原判据：方法 1 追问 why 时沿 git blame/log 与原决定逐环读理由与反证；按 knowledge-graph 有界回源领域与历史约束） | 段 2 spec-analyze | 独立执行者 | blame/log 读回与图查询原件；事实、竞争假设与 unknown 分栏 | 读不到写缺口与原因；不拿最新提交或自报轨迹当理由 |
| RP-05 需求链抽查（原判据：方法 1 从原始需求→decision-log 裁决→spec FR/AC→phases 索引与物理Phase正文→实现与测试/质量原件逐项打开） | 段 2 spec-analyze | 主会话 | 抽查清单（每环真实路径与读回结果） | 每一环实际打开；缺索引/正文留 unknown/unavailable，不猜路径 |
| RP-06 终末独立审查（原判据：方法 2 按 wh-review Long-review 发起一次终末独立代码审查；每路原始 findings 或真实失败/取消/unavailable 均可定位） | 段 4 终末独立审查 | 原主审按具名风险事实选执行者；作者另按共用动作确保同批外源全配置，同对象已有 OCR 不重复发组 | 每路终态/失败原件、实际执行者、覆盖限制、含整份交付 diff 的调用参数 | 身份 `build-code/terminal` 可调用；范围是整份交付 diff；路由为 single_round；至少一路终态或如实记 unavailable |
| RP-07 审查原件保全（原判据：方法 3 保留每路 findings、执行者、错误、取消与覆盖限制，迟到 findings 交同一回调，build-code Phase 审查不得充当终末第二次独立审查） | 段 4 终末独立审查 | 主会话 | provider 原始件、迟到 finding 记录、来源标注 | 各终态分别可定位；失败不被成功路漂白；Phase 审查不被冒记为终末审查 |
| RP-08 测试面与检查可信度（原判据：方法 4 每 Phase 一行「声明面→原件 path/cwd/argv/exit/原始输出→已跑/未跑」；测试充分性节核断言/替身、缺 RED、受控变异与 diff 五类削弱） | 段 6 测试充分性与验收对象 | 测试子代理 | 逐 Phase 测试面表；削弱清单与原始读数 | 每个未跑面写阻碍、可跑条件与 owner；缺表保持 incomplete/inadequate |
| RP-09 风险选样与三值结论（原判据：方法 4 按金钱、隐私权限、不可逆后果、外部副作用、跨 Phase 旅程、失败恢复风险独立选样，分别给 business_effect、semantic_test_adequacy、code_review） | 段 6 测试充分性与验收对象 | 独立执行者 | 选样表与逐 case/AC 的已查/未查理由 | 三类结论各有证据；缺数据/权限保持 unknown/unavailable，不按 provider coverage 推导 |
| RP-10 验收对象检查（原判据：方法 4 按 spec 唯一 checkAcceptanceObject 与 check-acceptance-object.mjs 实跑，exit 0、1、2 分开记） | 段 6 测试充分性与验收对象 | 主会话 | 命令 argv/cwd/exit 原件、解析对象与来源文件 | exit 0 只证结构与来源文件存在；exit 1/2 分开记，不冒业务效果 |
| RP-11 AC/证据对账表（原判据：方法 4 逐 Phase 核 Done 承接 AC 的编号、runtime/evidence/acceptance-evidence-validator.mjs 现成 8 值档位与具名 ref；AC 归属按 spec 正文） | 段 3 AC/证据对账表 | 主会话 | 对账表（AC → 承接 Phase → 8 值档位 → 具名 ref）→ 读数或还没观察（口径见 `skills/spec-specify/SKILL.md` 的验收写作节） | 每条 AC 有编号、档位与 ref；缺首判的 AC 记缺口并回 owner，不补签 |
| RP-12 finding 处置（原判据：方法 5 与 7 逐条判断 finding，有效问题回原实施会话，无法解决列影响/证据/owner/选项，accepted_risk 需已有用户真实决定，不改写原 review） | 段 5 修 finding 并定向复验 | 主会话；修复回原实施会话 | finding 原文与处置表（fixed、rejected_invalid、accepted_risk、needs_human） | 每条有原文与处置；不改写原 review；严重问题不留给用户承担 |
| RP-13 定向复验（原判据：方法 6 对新修复和真实疑点只做必要定向复验，先列 file/case 集合，记录实际 command/exit/raw，不重派第二次正常审查） | 段 5 修 finding 并定向复验 | 原实施会话修复，独立执行者复验 | 复验命令原件与恢复结果 | 只跑受影响集合；无改动或无疑点有说明；不重做全量上游 |
| RP-14 UI/浏览器终验（原判据：方法 8 之后的 UI 段按专业源与设计源核对，按 isolated-browser-qa 消费页面、console 与 a11y；缺工具或入口记 unknown/unavailable） | 段 7 UI/浏览器终验 | 独立执行者（浏览器 QA） | 页面、console、a11y、截图与 not_observed 原因 | 非 UI 写集给 N/A 理由；缺工具/入口记 unavailable；不把未观察当视觉通过；终末只复核四项：审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量 |
| RP-15 最终 AC 对账与报告（原判据：方法 4 末段完整串演只复核沿途结论并补必要未闭环 case、不新增全量重跑、不作任何 AC 首次判定点；方法 7 逐 AC 结果保留处置） | 段 8 最终 AC 对账和报告 | 主会话 | 逐 AC 结论表与未闭环 case 清单、读数或还没观察（口径见 `skills/spec-specify/SKILL.md` 的验收写作节）；十环报告消费记录 | 每条 AC 指向承接 Phase 的原始结论；缺口逐条列；仅 AC-BOUND-001/002 在最终边界首判，其余引用各 Phase 原首判 |
| RP-16 收口与成本页面（原判据：方法 7 尾按 answer-as-page 刷新页面，环 1–9 真实结论、环 10 记 skipped；方法 8 按 stage-reflection 阶段收口、内部发布并读回最终报告；成本在 stage 末只记一次；收口前执行 norm-sync） | 段 9 norm-sync/reflection/成本/页面 | 主会话；独立上下文核成本读数 | 收口与最终报告读回件、成本读数、页面与同名侧车、norm-sync 回执 | 成本同窗口只记一次；环 10 为 skipped；norm-sync 有真实回执；缺口如实保留 |

终末第8段由当前主会话经认证 task.appendRecord 保存一个不可变普通 final-report 原件（纯 JSON，或 Markdown 内唯一机验 JSON 数据段；扩展名与实际内容一致，含人读六项结论，以实际 ref 为准），交回关闭 reader；不要求双格式或双报告，同字节复用。报告包含任务/材料/HEAD身份、逐 AC 档位与原件 ref、六项结论、未完成项的真实尝试/owner/恢复条件、终末审查原件和失败。功能验收记录、代码审查回执、独立人读功能判断分别引用；business_effect、semantic_test_adequacy、code_review 不互相推导。缺口不得写成完成，缺证据 ref 明列未知。报告里的逐条判据计数必须自加得回总数；报告只作对账对象，卡面逐条状态与三处读取以同一份合同事实为准，分项和与总数不等时点名差值，不把报告自述当基线。逐条 AC 结论与 RP-11 同一格：带读数或『还没观察＋等什么＋谁在什么步骤重跑』；口径见 `skills/spec-specify/SKILL.md` 的验收写作节，本段不复述。

本节覆盖旧步骤12的最后阶段输出：收口产出并声明交接（第五行、下一步与成本行按 `skills/stage-handoff/SKILL.md`），不引导进入 verify-code 下一阶段；最终报告承担人读关闭记录。收口前先 `measure-main-agent-cost --record` 再 `check-stage-steps --json` 读回 `step_gate.cost` 的三项读数与 under／between／over／unrecorded 分支：缺读数或分支未决时 `closeout` 步判未留痕并点名，预算不自动判死。第9段保存成本、页面、交付等实际后置独立事实与十环检查报告，不机械生成第二份整体 final-report；仅整体报告有实质内容错误时，沿既有递增命名保存修订的新不可变原件并保留旧件。成本只在整个 stage 末记一次，norm-sync/reflection 沿既有方法；关闭/PR后按实际结果刷新页面与侧车，交付前环10为 skipped。用户额外要求的人读续接指针不变为默认产品流程、机器门或新增 stage。

第8段报告与第9段 norm-sync/reflection/成本/页面完成后再进入物理收尾：反思收口在前、物理交付在后，交付前环10 仍记 skipped，页面 `stage-closed` 事件在关闭后由原调用方按实际结果补终态。第8段保存的 final-report 原始 ref/sha256 即终末物理收尾的唯一入口；不猜最新文件，不新建第二套关闭系统、关闭状态或脚本执行器。当前主会话在同一授权任务上下文实际加载并执行 `skills/stage-close/SKILL.md` 全部七节，逐动作消费其返回原件：先按其第1节核真实任务/材料/HEAD、各 AC 缺口与未完成项，再按其第2节在每个真实 Git 动作前于将执行的仓库 cwd 重读 branch/HEAD/remote，经 `runtime/interface/git-authorize.mjs` 同进程 record/consume 原授权。正式 task facts、reflection 与 stage-handoff 仍归 caller；push/merge/PR/归档/清理只经该共享方法执行，关闭自身产生的后置字节回本步骤核。

普通路线由 task-close 在任务 worktree 内先移动整目录、再与交付字节同一提交；任务分支与目标分支各用自身 branch/HEAD 授权并各留推送回执。关闭入口只对代码图作一次增量更新，按真实输出与图 payload 字节变化把 updated／unchanged／failed／timeout／not_applicable 记入 `close-graph` 回执；exit 0 也可能是 unchanged，图失败或超时保留诊断且不阻断合法收口，晚到图结果不改已留回执。交接边界只读文档图回执，不用每工作树图副本或旧图/缓存代读当前材料。

提交前按第3节委派知识owner：代码图与文档图分别读回真实状态、原件/退出与未覆盖。先核本次内容变化集合与当前 prompt/mode 语义缓存，缓存命中优先免费重放；新增付费语义抽取须先有本次精确文档范围、成本依据与真实许可，未取得时保文档未更新并具名披露，不把代码图 exit0 冒成文档语义完成。图返回的精确 allowlist 与图外字节分开核，归档后新产生的交付字节回核精确变化再补图与提交；图自身不是语义源，同一无变化集合不重复 update-commit，也不替质量裁决。

物理交付按已选路线逐动作读回：PR 路线先核任务远端同名分支 OID，再按精确 repo/head/base 查现有 PR——零匹配时按原 pr 授权新建并立即读回真实 URL 与状态；唯一匹配且状态/字段/OID 相符时复用，不重复新建；多个 open 匹配或仅有 closed 匹配时停该路径并报告具体 PR，不猜测、不新建；查询失败、状态变化或权限拒绝时保留原始失败并停该路径，不切写路由、不重试。无 PR 时走 commit → 归档 → merge → push → cleanup 普通退路。图、Git 与物理动作分别回实际结果，未执行的动作保持未执行。归档、工作区/本地分支/同名远端分支删除及 PR 合并隐含删除，由第6节统一展示精确实际范围并取得一次真实答复（最终范围确认）；不隐含源分支删除的 commit/push/merge 按各自真实授权执行，不被该确认前置；会因合并自动删除源分支的情形仍须先确认再合并。已有同范围答复直接用，未答只停破坏动作，其余安全工作继续。重入时先读回既有 commit/PR/merge/push/归档事实：已创建则复用，已合入或已不存在记事实，不重复 PR、merge 或删除。

写完材料，按 `skills/material-writing/SKILL.md` 的「写完自检」逐条核；核不过就改，不交出去。

### 测试充分性与检查可信度

执行验收对象检查时，读取 `skills/spec-specify/templates/spec-template.md` 的唯一 `checkAcceptanceObject(input, context={})` producer，不在本方法复制checker。将当前spec的真实「验收对象」与本次实际context交给既有CLI运行：

```bash
node tools/cli/check-acceptance-object.mjs --spec specs/<task-id>/spec.md --context <本次实际context.json> --check-sources
```

`--spec` 指当前认证工作树的实际规格；`--context` 指本次真实sources及UI适用性/CLI来源映射，按已读spec与实际输入生成，不能用示例替代。没有context时不伪造文件；按实际条件省略可选参数并披露未检查的来源。`--check-sources` 仅核已选择本地源文件，不证明浏览器、服务健康或业务效果。保存实际argv/cwd、验收对象/context原ref、原始输出与退出码：0只证最小对象/所查来源通过，1记录具名缺项或缺源，2记录输入/节/producer等执行错误；未执行保持未验证，不用该检查作为继续修复的许可证。

核断言/替身、缺RED与原件时，读[backend-testing「行为测试与证伪」](../../skills/backend-testing/SKILL.md#行为测试与证伪)及同文件「执行事实」，沿其TCR/冻结保护与失败分类执行。新增/扩展检查用同判据：合法pass→仅受控违规改变后目标fail→恢复同合法输入pass，核argv/cwd/raw、exit/signal/timeout及恢复字节；同字节复用原件。违规仍绿报具名遗漏case，恢复未通过incomplete；不以方法读回冒检查器接线。适用代码改动做受控行为变异（如取反新增条件），目标断言须fail再恢复，不拿字符串变异充数；无新增/扩展检查按真实diff写N/A，只免执行，仍消费完整正反输入。

接线或外发改动的证据另按 [backend-testing「自动作业与对外传输」](../../skills/backend-testing/SKILL.md#自动作业与对外传输) 写。

错在范围修：检查错时修检查本身或收窄其范围，不绕过检查、不在上下游加豁免。通过太易时先查观察方法：核断言、替身与夹具是否真能失败，再动实现。检查可信度的三值结论分为已验证/未验证/无法判断，不把未知写成通过；不替换 AC 的既有结果档位。同一修正复发时，把教训落为具名检查，先在有源真实历史错误上失败，再验证当前修复。

门命令经 `verify --action=execute` 捕获时，同一次真实回执另落 `quality/evidence/gate-results/` 普通原件（实际 argv、退出/取消、输出字节与回执哈希、实施提交 diff、材料与环境指纹、时点），facts 证据仍只保留 command/exit/failure_signature，gate 指针写在 build-code source；不另建门状态账本。终末用 `node tools/cli/check-delivery-claims.mjs --task-path=<任务>` 读 implemented/verified/accepted 三声明各自绑定的原件：缺原件、门红、签字人是实施作者、签后换字节或无实际收口读回即 exit 1，不得写成完成。历史回放用 `node tools/cli/check-replay.mjs --cases=<冻结案例>`，只认环境可比且命中预先命名的目标失败；环境不符记不可比、夹具被换记夹具失配、目标本来通过记未观察到红，都不算通过。真实签字身份与任何 Git 动作不在这些检查内。

本仓的 check-added-failure-masks 分两证：`--self-test` 只证两类模式会触发、且不读历史行；真实面必须按本 Phase 的 `--base` 真跑一次并核对 `path:line` 指向被改行。只跑干净输入退 0 不算验证；门命令带 `--strict`，逐条候选要有处置。两条通道分工：本检查器只看本次新增行的空 catch/空返回；阈值、skip、静音与 stub 等五类削弱仍由人读削弱清单覆盖，两者不互相替代。

依赖升级先读changelog，major另读migration notes；逐项或具理由关联小组升级，同一受影响行为前后验证。核直接/传递lockfile diff，包管理器生成、不手改；安装成功、缺notes/lockfile/前后行为不能当完成。无升级给实际diff依据，不凑依赖。

逐项报告diff五类削弱的路径/来源/理由：阈值/严重级降低；新增.skip、删case/唯一结果断言；@ts-ignore/eslint-disable/istanbul ignore等静音；抛错stub/空catch/TODO代实现；无真实决定的新allow/exception。等价重构/收紧不误报，旧有源例外按原范围；exit0不盖无源削弱。

读producer原报告、输入数/范围：exit0或ALL CHECKS PASSED不盖report-only漂移，零输入不证覆盖；exit2、null/缺件、未跑/环境失败保exit/signal/timeout、未达断言、owner/恢复条件，不写clean。历史target存在不证行为，step方法非命令，validator事实非自动阻断；合法advisory不当故障。不改工具退出语义/加Block或质量对象。

### 终末独立原件的保存与公共 status 消费

最终报告先保存生成时事实；AC-BOUND-002 的后置检查尚未发生时明确 pending。fresh 独立 reader 用 none 上下文读取该唯一报告、当前材料/实施字节、每 AC 原始结论、真实业务效果、测试/断言与执行回执、原 provider raw 和每条 finding 的独立修复复验。原报告不因后置检查重写，不为追验生产 report2；报告本身有实质错误时保 finding 并正常修新原件。原 AC 首判格式和旧原件不改。

先产独立 raw JSON，最低事实沿当前 Phase 的 typed contract：task_id/stage、final_report、materials/implementation 的实际路径与 hash、acceptance 的完整 AC 分母和原件、business_effect/semantic_test_adequacy、原 review、finding_dispositions、boundary_checks。两维各列 covered_ac_ids、result、refs、coverage_limits 与 proofs；proofs 中 receipt/output 是同一次真实 capture 的原件引用，inputs 为实际源/输入路径和 hash，semantic 另给该真实命令消费的 test_sources 断言源路径/hash。exit0、任意文本、文件在场、空 findings 或 fixed 字符串均不代语义判断；语义归独立 raw，机器只核来源、身份、范围和字节链。

caller 随后机械保存 provenance 封套，只含 task_id、stage、raw_ref 与 reader，不复制 raw 结论。reader.identity 是实际 agent thread，reader.source_ref 指已合法归档的公开绑定原件；绑定列 dispatch/final/delivery 三个 ref/hash。dispatch 原件列 task_id、stage=build-code、role=terminal-assessor、agent_thread_id、context_mode=none 与实际 implementation_authors，reader 不得属于实施作者。final/delivery 的 agent_thread_id 一致，public_text 两处逐字一致，内容为独立 raw 原始字节，或真实产物回执 JSON（task_id、stage、agent_thread_id、artifact_ref 精确指封套 raw_ref 的 ref/sha256）；raw 原件仍须实际读取并核 sha256 与全部语义，不接受仅路径或摘要；不依赖用户目录私有 session 或导出 analysis。独立 finding verifier 用 role=finding-verifier 的实际派发来源，结论指原 finding ID、原 review ref/hash、实际受影响路径、当前实现 hash 和执行 proof refs。来源未产生或不可证保持 unknown/incomplete，不伪造公开绑定。

主会话通过现 run --action=execute --stage=build-code 的输入 terminal_assessment_ref:{ref,sha256} 保存封套引用；它与 phase_progress 输入互斥，同一 build-code-row 锁保原 cursor、evidence、review 和非空字段。原 public status --action=begin 只读计算；无新引用沿旧 readiness/quality，坏引用、坏 JSON/I/O 明确暴露。质量闭合只在独立原件、当前全写集和全部必要面严格相符时投影 pass，原 review 的 needs_revision/inconclusive 及失败、覆盖限制分列，不被改成通过。同字节审后 commit 不导致 stale；新增或变化字节缺独立 proof 不冒 current。status 不保存完成对象，也不成为修复、Git 或 close 许可证。

页面 producer 仅调用同一个 public status，使用 manifest 身份、绝对 task-path 和认证 cwd，stageStatus 是内存 DTO。顶部、阶段栏、主对象视图显示同一有限结论和原件；Task 自己的交付与验收独立呈现。无新引用保持原页面投影，调用错误明确显示，不用十环 completed 猜终末 pass。

首判来源与当前适用分开：acceptance 的原 refs 保其当时快照/版本与 immutable verdict，不将历史方法全文件 hash 强等当前。当前终末 raw 每条 current_applicability 写 basis 与 refs，说明原判据现在为何仍适用、已做哪些必要补充；当前 materials/implementation、真实修复范围与 proof 源字节才须对应当前。无关段落演进不抹原首判，真正功能规则改变而缺适用或独立补证仍 incomplete。删除实现路径以 deleted:true、sha256:null、base_sha256 保存已认证基线原字节与当前真实缺席事实，不伪造现存文件。旧判据三态与集成态读数见 `skills/stage-close/SKILL.md` 第 1 节；本段不复述。

有效 finding 的 fixed 须有实际 fix 与独立复验；rejected_invalid 须有同原 finding/review 的独立无效性解释和来源，不造修复。两者都保原发现字节，accepted_risk 不能由本投影自动推导。终末独立 reader 同次核修复可复用自己真实 terminal-assessor 的 pre-dispatch 身份作为 proof 来源；已验证公开 raw 必须在 finding_verification_attestations 中逐条列 finding_id 与准确 proof_ref:{ref,sha256}，不能只靠身份相同。不为同次判断另造一次 dispatch、审查或自引用 hash 循环。

原 canonical provider 的 path-only raw/evidence_refs 仍保旧字节；fresh 独立 raw 用 provider_raw_refs 的 ref/sha256 明确所读每份原始字节，不能只证路径存在或忽略同 provider 的补充流。status 返回逐 AC 已核结果、原件与当前适用说明供页面按显式 ac_ids/工作包映射展示；汇总 pass 不填未关联对象，已关联对象也不永久停留旧卡未判定。

AC-BOUND-002 无环顺序：唯一 final-report 先保生成时 pending → fresh reader 实读该报告与本任务额外 continuation 精确字节，先保存本来必需的 BOUND002 独立首判原件（不回指未来 assessment）→ 同一 reader 的整体 raw 在 acceptance 引用该原件 → caller 归档实际公开派发/child final/parent delivery，再机械封套 → run 保存引用，status 读回。只有 AC-BOUND-001/002 允许在最终边界首判，业务 AC 不借后置检查延期或补签。

BOUND001 首判可在报告前形成，不要求它回填未来 final-report hash；BOUND002 后置原件必须指实际 final_report，额外 continuation 用 continuation:{ref,sha256} 指定并校字节。两项都保真实 typed verdict 与当前适用说明，不要求补签旧首判。

不同 finding verifier 的 proof 原件保持不变。独立 raw 在 finding_verification_completions 逐项列 proof_ref、reader_identity、source_ref；外侧 source_ref 指 dispatch/final/delivery 的 ref/hash，dispatch 必须与 proof.reader.source_ref 的实际派发一致。公开 final/delivery 的同一 public_text 必须是该 proof 精确原字节，或真实产物回执 JSON（task_id、stage、agent_thread_id、artifact_ref 精确指该 proof ref/hash）。只有 dispatch 不证明实际复验完成；外侧绑定由 raw 引用，proof 不回指后产绑定，避免自 hash 循环。

原审查 inconclusive、逐 provider 未读/undetermined 材料或失败路均保原件和限制。独立 raw 的 review_coverage_closure 须明确 result、review_ref、basis、covered_gaps 和 refs；covered_gaps 逐项对应 review:<原结论>、coverage:<provider>:<原材料路径>、provider:<原失败 provider ID> 的真实缺口分母，不漏项、不加异源项。refs 必须绑定当前业务与语义 proof 已实际捕获并核验的 receipts；独立 reader 说明这些原件为何闭合对应范围，不能用笼统 pass、exit0 或无关文本替代。缺闭合时整体 incomplete，原 review 结论及限制不变。

既有 JSON 首判按同对象精确 AC 读 id/acceptance_criterion_id/criterion_id/ac/ac_id 或 task 的明确 AC 分词，typed 结果读 result/conclusion/tier/independent_status；同对象显式身份或结果冲突按不一致保留，不把顶层 pass 扩散到子 AC，也不解释 Markdown 为机器 verdict。历史原件不重写。

## 当前步怎么执行？

主会话从本阶段步骤表投影当前卡，只读本步和必要前置。
调用检查器时显式给任务根、材料根、阶段和当前步；跳过使用可核当前 Phase 或真实 HEAD。

`node tools/cli/check-stage-steps.mjs --stage=build-code --step=N --card --task-path=<任务根> --material-root=<材料根> --phase=<当前Phase>`

本步首次实际取技能正文前，指定步骤先取 `--card` 返回的 `skill.file#skill.anchor`，非指定步骤才用 `workflows/build-code/SKILL.md#<method_anchor>`；再按该实值把读取 argv 写成输入文件（JSON：`{"slug":"p1-skill-read","argv":["<node>","tools/cli/check-stage-steps.mjs","--read-step-skill=<按上一句取得的技能位置>","--stage=build-code","--step=N","--task-path=<任务根>","--material-root=<材料根>","--commit=<真实 HEAD>"]}`），再交现有 `verify --action=execute`：`node tools/cli/stage-runtime.mjs verify --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<输入文件>`。同次返回的 `receipt_ref` 是本次读取唯一身份，正文取同次返回的原输出；检查器只认该引用，不把自己回读的字节当当前会话读取。步骤检查追加 `--current-read-receipt=<receipt_ref>`；缺当次回执、路径或提交不符时本步记未判定，不报完成。旧回执只在存在更晚同步骤的成功捕获时才被拒；超过 512KB 的捕获按块扫描读取标记，命中即记无法核对（unresolved→unknown），不当作「没有更晚读取」；没有更晚件时会话不可区分，按报告 limits 记为能力边界。

卡给结果、进入与停止条件、最多三个读取位置、具名证据、自查命令和答复要求。
步骤表的稳定锚直达本步正文；前置原件可读只表示留痕，完成仍按本步原判据。
显式跳过用 `--skip-with-gap=N --reason=<原因> --owner=<负责人> --recovery=<恢复条件>`。
检查器经现有任务句柄保存普通原件；缺字段或当前身份不可读时不记录、不前进。
Phase 沿现有当前游标、索引、物理任务和材料提交核对；提交必须等于真实工作区 HEAD。
运行编号当前没有可认证的现役权威，写跳过时改用上述身份，不猜默认编号。
当前原件沿 facts 的本阶段 source、step_slug、实际 ref 逐件读回；目录只作导航。
收口读同一报告的 `closeout.gaps`，逐项披露未清缺口和恢复条件，记未完成。
缺口跨 Phase、提交和运行编号持续披露；只有既有完成生产者所引的本步同身份原件可解除。
解除原件还须晚于缺口，当前方向未把本步列为失效；缺证明就保留缺口。
检查器保持退出 0，只报事实，不建立步骤账本、游标或通用退出门。

阅读基线：记录路径、字节、跳步、返工、Phase 时长的前后原始读数；只建立基线，不宣称改善。

七个只记事实步骤读取步骤表中的具名原件；目录存在和 facts 行不能代替。
首步读决策、规格及当前索引所指的物理 Phase；没有当前身份就记未取得。
其余 facts.jsonl#职责名 是本步原件引用槽，不是固定文件或 Markdown 节锚。
检查器沿既有 evidence 的 source、step_slug 和实际 ref 读取 appendRecord 唯一原件，
再核任务、步骤和当前执行身份；缺引用或身份保未取得，不复制成固定名。
末步的 handoff 只沿本阶段终末报告合同定位交回原件，不新增默认阶段交接。
