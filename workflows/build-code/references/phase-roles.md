# Phase 开工和交付

## 预检

派发者在独占隔离根使用经认证的受控 post 任务、可再生 spec 输入及真实 HEAD。
记录输入绝对路径与再生来源，输入副本与写入目标分开。
只动受控副本，不试写当前任务或挪走真实供件。

1. 从安装根用支持 `spec.md` 的材料作者入口实跑一次。
   `node tools/cli/stage-runtime.mjs run --action=draft --stage=make-decision --project=<受控项目> --task=<受控任务> --task-path=<受控任务根> --name=spec.md --input=<受控输入绝对路径>`
   记录命令、cwd、退出码、原输出和目标前后字节及 inode，交未写本方法的接收者打开目标全文，核真实输入、规则锚、边界与恢复。
2. 留快照，只移走可再生输入，原 argv 重放应非零（ENOENT 或同类），目标字节和 inode 不变。
   缺件期间不派开发者、不写 README，不扩权限、并行或自动触发。
   若错误接受、目标变化或未能接收，留失败原件，停首派交原输入或入口负责人。
3. 恢复相同输入字节，原 argv 成功且接收者再次读回后，才能按[就绪入口](#就绪入口)安排首派。
   首派后记录执行者先读声明方法再交首个 diff 的事实，不能事后补作首派条件。

在任务 `quality/evidence/build-code/preflight/` 分列安装事实、宿主调用与实际业务结果。
保留 `receipt.json`、`stdout.txt`、`stderr.txt`、前后字节及 inode、接收与拒绝原件，形状及 `use.json`、`verdict.md` 沿 `skills/run-phase/SKILL.md#证据放哪叫什么证明什么`。
缺段记 incomplete、负责人和恢复条件，安装成功、模拟、旧报告不能证明业务结果。

## 就绪入口

派发者先核当前索引中的 Phase 与 Task 和真实已跟踪材料提交。
缺提交交材料写主，只有已有授权明确覆盖时才提交，授权外不改材料或 Git。
依据当前级别和材料带入上游回执。

- 小改动沿原首写门，不能用普通路线代替。
- 普通任务在**该 Phase 尚无游标**时，只有新功能判定适用、未声明纯查询且本 Phase 在作用域或有对应判定块，才消费 `quality/tests/host-gate-<P>-display.output` 和 `host-gate-<P>-confirm.output`。
  对这些适用交接，brief 按 `workflows/make-decision/references/materials.md#confirm` 交 `host_gate_ref` 的两份路径、退出状态、摘要及拒绝原件。
  由原入口核时序、真实材料根和 spec、索引、物理 Phase、决策日志四份当前字节，`HOST-GATE-RECEIPT-INVALID` 回原供件者。
  其他普通任务沿当前就绪表开工，不制造回执。

输入文件只含 `{"phase_progress":{"phase_id":"P1","task_id":"T001"}}`，两值取实际卡号，`--task` 仍为整项任务。

`node tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<输入文件>`

核返回的 `phase_progress`、`record_ref` 和写集结果，沿阶段行 source 读 `quality/tests/` 就绪原件及所引 receipt/output。
五列表按命令、期望、证据、机器或人判、负责人给出。
机器项由入口按 `runtime/stage/stage-content-contracts.mjs` 的 `READ_ONLY_PROBES` 与 `readinessProbeArgv` 限定，Git 只接收允许的 rev-parse，拒绝解释器执行代码和写删命令。
入口可复用同指纹通过件，人判项记未核实与提供者，不拦开工。
首个未完 Phase 缺辅助首卡只记事实，已有坏卡回实际作者，普通和小改动回原 spec-maker；历史复杂任务只读回放归档 phase-maker（`skills/legacy/2026-12-14-original/`）。

非零停相关派发，缺表、探针、权限或期望不符回表内负责人或计划作者。
stale 先读原件，查被判表行、探针目标或指纹版本变化，修后显式重走同一入口。
`PHASE_WRITE_SET_OVERLAP` 由计划作者在索引和 `Dependency` 同步先后，`PHASE_WRITE_SET_UNCHECKED` 先修索引或契约头。

材料侧 `run-checks --material-root` 仅读回，不重跑探针。
省略阶段时只对含决策日志和 Phase 的非归档任务材料诊断就绪缺口，打印 warning。
显式 `--stage=build-code` 时缺表、缺原件、stale、drift、证据列非法退 1。
该列只写相对任务根的 `quality/...` 计划路径，禁空值、绝对路径、反斜杠和 `..`。
planned 或 resolved 均不代实际回执。

## 开发上下文

主会话按 `skills/unit-kernel/templates/package-context.md`「原件指针与一句意图」准备本 Phase 的一页任务书和原件指针。
初排时逐个 Phase 梳理，实际派发前只更新变化的决定、前置结果和当前字节。
按[执行与测试](skill-routes.md#develop)、[专业审查](skill-routes.md#review)和[界面](skill-routes.md#ui)把实际依赖分给使用者。
同一回复涉及多个 Phase 时，每份只取本 Phase 的决定、适用范围和原答位置。

| 开发者要知道什么 | 主会话交什么 |
| --- | --- |
| 背景 | 用户要解决的实际问题，会话中已确认的取舍、未答与否决，每条需求的原话标题指针与一句意图，意图翻译表、相关内外部调研及限制，当前决策与 spec 的共用约束 |
| 改动 | 索引指向的物理 Phase、Task、实施方案、首改文件和符号、真实调用方与上下游合同、风险与回退、待退役路径，已满足的依赖与提交、认证工作区、基线、允许写集、唯一写主与共享资源顺序 |
| 不做 | 非目标、禁止写入和受保护对象、其他 Phase 的边界、不能改的判据、停止条件与缺件接手人 |
| 验收 | 本 Phase 承接的 AC、正常结果与至少一个失败反例、声明测试面、实际输入、冻结命令及 `gate_cmd`、期望、证据位置、交付四项与必要的独立判断 |
| 回报 | 何时通知就绪、谁接收审测原件、失败归因和未覆盖项、何时可提交、提交标识与下一消费者。按 `skills/run-phase/SKILL.md#step-analyze-review-findings` 回报实际结果、证据索引和未闭环项 |

随包交预检、就绪和适用的 `host_gate_ref` 展示、确认与拒绝记录，以及上一单元复盘的晋升、驳回和未执行项。
缺应有的复盘回原单元，首次按模板首派口径处理。
接线或外发改动带 `skills/backend-testing/SKILL.md#自动作业与对外传输`。
按模板命令先核可读性，指针或意图缺失、检查非零先补供件。

**发给开发者的实际消息**须指明本 Phase、上下文与原件定位、权限和[七步顺序](../SKILL.md#phase-三角色与七步顺序)。
明确要求先读 `skills/run-phase/SKILL.md#边界`、角色与任务粒度，再依第 2–9 步实际执行，核[写集与规则](#写集与规则)，就绪后自行派发二级审查和测试。
审测分工随本轮 brief 交付，不传父会话的质量结论。
各派发者按 `skills/run-phase/references/parallel-and-cursor.md` 同步留角色、目标提交和本轮 brief 回执。
只生成文件不能证明已实际派发，收到设计用任务书、对象不符或来源不明时，回原派发者修正，保留原件。

## 写集与规则

执行者开工核所依业务规则、接口、FR/AC、消费者、允许路径与符号、测试路线和停止条件。
实读项目受保护类别，未声明只查一次并存事实。
对授权是否包含此改动、是否超出写集分别以认证 `task.appendRecord` 留来源、路径或符号和原文锚。
未获覆盖的受保护改动或越界只停该处，说明缺什么授权。
已授权方向内的纯文档、注释、测试夹具越界照实登记，继续安全部分。

按 `skills/project-norm-init/SKILL.md` 的非 UI 规范与索引，对后端、接口、验收、代码改动四域依次初始化和取行。
同版同域只取一次。

```sh
node <workflowhub 包根>/tools/cli/rule-tables.mjs init --root <目标项目根> --domain <域>
node <workflowhub 包根>/tools/cli/rule-tables.mjs lookup --domain <域> --root <目标项目根>
```

在 `quality/evidence/build-code/<P#>/version-anchors.md` 交两行给本 Phase 独立审查者，不改原验收卡。

- **规则锚**　按触发条件记适用规则与路径、逐字章节标题或 FR/AC 编号和首句、版本、范围、owner/consumer，写因此改变的动作、位置或命令，已符合则给核对位置。
  无适用行写域、关键词、理由及 owner，缺失、冲突或过期只停依赖该规则的选择。
- **材料变更影响**　列预计改动的 spec、Phase 段落。
  所依段落改变才重核受影响实现、测试与审查，无关变化在交接说明。

按 `skills/knowledge-graph/SKILL.md` 在读实现前从职责、写集和消费者回源现行契约与独立历史决定、失败。
保留所选 source、完整 ID、query/god、真实退出及限制，缺图或歧义回原文，JSON/schema 直接读源，收费抽取须有范围、估算与许可。
新功能或改模块先出模块知识卡，缺卡不进实现。
新增机制须有真实消费者、owner、替代关系与删除条件。

**首次改动和每次故障修复都从原始意图开始。**
先从会话原答、需求、既有决定与合同还原应有行为，沿一个真实输入追到入口、参数、已有实现、实际消费者和可见结果。
查功能是否已有、是否接通、调用时机和参数是否正确，也查测试前提和观察方式是否失真。
用能推翻初判的证据定位最早偏离处，误用修调用，断接补接线，已有能力能满足就复用，确认确有缺口才新增。
已有同版依据就引用，存疑或真实故障沿 `skills/diagnosing-bugs/SKILL.md` 查证，不凭报错加兜底。

按目标项目 `AGENTS.md` 逐个看涉及的模块与代码。
要求整洁架构时，核业务判断是否独立于技术细节、外层依赖是否指向内层。
按业务能力、内聚与耦合、真实调用点、独立验收与回退判定 `src/` 的模块边界是否需要调整。
边界错误就在授权范围内修正，已满足时保留现有划分，沿实际调用核兼容、异常和上下游行为。
每次功能改动都检查可退役的旧入口、重复规则、模块和代码，替代已接通、存量消费者与兼容承诺已处理且有写权才删除。
在现有变更说明与验收原件中记录处置，暂留写依据和退出条件，越界交原作者。

## 协作与写入权

多写者、生成物或收尾清理按 `skills/design-source-extraction/references/collaboration.md`。
列同一运行根、快照、仓库目录和输出文件，声明前后写者。
一个 worktree 同时一个写者，同文件不同字段也串行，接手前重读当前字节。
工作区用 `runtime/interface/record-lock.mjs` 的 `withLock(worktreeRoot,name,fn,{waitMs})`，任务根 `withRecordLock` 不代工作区锁。
`node skills/design-source-extraction/scripts/check-write-set.mjs --dir <目录>` 核写者记录，另保双进程原件。
向已结束子代理发消息会重启，先核意图、授权与当前唯一写权。

## 交付四项

开发者在本 Phase 内备妥下列事实，独立同源审查者按同一份 `skills/wh-review/contracts/build-code.md` 与实际 diff 逐项判断。

1. 文档与图同批。涉及的 AGENTS 核心表、GLOSSARY、模块索引、目录登记、代码图和文档图与代码同次审后提交。
2. final-report 一致性。`final-report` 在末 Phase 收口第 8 段才生成，Phase 审查（含末 Phase 集成首验）时尚未生成时不算缺项、不预签；已生成时其中对应本 Phase／scope 的[四类事实](terminal-detail.md#报告)不得与本次冻结 diff 冲突。当前实际交付证据（冻结 S0、完整 diff、真实测试/AC 回件）缺失或伪造仍须拦下。
3. 上游 stage 事实在位。只核 make-decision 写主是否已交阶段行和逐步原件，缺时登记 owner 与缺口并回 make-decision；不要求、不等待收口时才写入的 build-code stage 行，不设开工门。
4. 归档范围精确。列源和归档路径、分支、worktree 与临时目录，供关闭只读核对。

每 Phase 提交前实际执行 `skills/norm-sync/SKILL.md`，只同步独立验证过的变化，核目标、权利、before、项目共同锁、delta 和读回。
词义、作用域、关系或来源变化按模板记 changed，仅移行或改别的条目记 no-change 并给原依据。
相同任务与条款复用已有结果，未就绪的早期项留待回核。
审后按 `docs/standard-workflow.md#当前路线` 对真实授权 record/consume，build-code commit 用 `runtime/interface/git-authorize.mjs` 时两次都显式传 `phase: "build-code"`，其他 Git 动作严格核 HEAD。
按 `docs/standard-workflow.md#每-phase-一份执行清单` 冻结原清单，记录实际读取与活动、墙钟、token 或缺报原因。
改方法时沿 `skills/spec-specify/SKILL.md` 的 WR001 与 `skills/material-writing/SKILL.md`，提交前按同一标准自核。

## 写作与固定来源

吸收 [mattpocock/skills](https://github.com/mattpocock/skills) 固定 commit `b0618bc436ad893b3c5e84e55fba86586d34a404` 的 `skills/engineering/implement-spec/SKILL.md`（task graph/context pointers）、`skills/engineering/tdd/SKILL.md`（纵切与独立 oracle）、`skills/engineering/code-review/SKILL.md`（Standards/Spec 分轴）及 `skills/engineering/pr/SKILL.md`（描述三段）。写作参考 `skills/productivity/writing-for-agents/SKILL.md`、`SKILL-MECHANICS.md` 与其 docs。

本地偏离：当前 spec/Phase 与 task facts 代替外部 tracker、setup 命令、integration/worktree 自动编排；原十二步、冻结 oracle、授权、真实失败及独立审查保留。补充同源不冒异源，PR 实现由既有 close owner 承接，回退政策仍按本文件现条款。迭代时核上述固定子文件与上游更新/更优候选，先说明实际差异与本地偏离，再决定采用；不自动追 HEAD。方法接收真实项目材料、允许写目标和宿主能力，不绑定本任务路径或账号。

## 本步读取和回执

外层命令从 WorkflowHub 安装根执行，任务根和材料根用认证绝对路径。

`node tools/cli/check-stage-steps.mjs --stage=build-code --step=N --card --json --task-path=<任务根> --material-root=<材料根> --phase=<当前Phase>`

按卡的进入、停止、答复要求与自查提示，只取本步所需输入。
第 12 步先按[收口读回](terminal-detail.md#收口读回)补齐 Phase、基线、实现提交和派发窗口参数。
首次读取时将 `card.skill.file` 与 `card.skill.anchor` 拼成实际位置，按下式写输入文件。
捕获的工作目录是业务工作树，脚本用安装根绝对路径，提交取该工作树真实 HEAD。

```json
{"slug":"p1-skill-read","argv":["node","<WorkflowHub安装根>/tools/cli/check-stage-steps.mjs","--read-step-skill=<file>#<anchor>","--stage=build-code","--step=N","--phase=<当前Phase>","--task-path=<任务根>","--material-root=<材料根>","--commit=<真实HEAD>"]}
```

`node tools/cli/stage-runtime.mjs verify --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<输入文件>`

将同次 `output_ref` 的 JSON 读作 payload，取 `payload.body` 小节与 `section`，`original_ref` 定位安装文件，宿主 `skill_original_ref` 指向完整原件。
检查本步时去掉 `--card`，传 `--phase=<当前Phase> --current-read-receipt=<当次 receipt_ref>`。
检查多步时按步重复传这个参数，每步每 Phase 一份，保留先前步骤本次已取得的回执；另一 Phase 的更晚读取不使本 Phase 回执失效。
缺回执、身份或材料不符保留未判定，检查器自读不能代当前读取。
后续代码提交本身不使同版方法回执过期，更晚同一步同方法成功捕获会使旧回执失效。
没有更晚件时单据不能区分会话，无法核实的新捕获按报告 limits 披露。

独立判者按卡中判定消费位置读原件。
`facts.jsonl#职责名` 是引用槽，沿 evidence 的 source、step_slug 和实际 ref 取本次唯一原件。
缺件、歧义或身份不明交原写主，不能用目录或状态行代证。
显式跳过加 `--skip-with-gap=N --reason=<原因> --owner=<负责人> --recovery=<恢复条件>` 与当前 Phase 或真实 HEAD，缺字段或身份不前进。
缺口跨 Phase、提交和运行持续披露，只有更晚的同身份有效完成原件才能解除。
