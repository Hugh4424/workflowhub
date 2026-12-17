# 标准工作方法

## 当前路线

领域术语读根 [GLOSSARY.md](../GLOSSARY.md)；新增或调整领域词前读 [领域格式附件的 Rules](../skills/grill-with-docs/GLOSSARY-FORMAT.md#rules)。旧术语来源、历史 ADR 引用只读保留。

WorkflowHub 主会话按认证工作区当前材料执行。post 材料为 decision-log.md、spec.md、独立 phases/P<n>.md 与纯指针 index；旧四材料与旧执行记录只读保留。七类公共工具是 doctor/status/run/review/verify/confirm/authorize；run:execute 只更新导航游标，不恢复旧官方 stage pipeline。质量缺失如实 unknown/unavailable/incomplete，不锁修复，也不证明完成。

方向与计划按用户真实答复执行，已有授权有效。主会话组织交互、按工作类型派重活到独立上下文，修复回原实施者，不整份继承父上下文；实现者不自判独立审查或人把关，普通小修不重复全范围审查。

已授权任务进入 build-code 后，自动实施、验证、审查、修复及交付必要的 commit/push/merge；切阶段/会话/handoff 不重置授权，不重问本地提交、日常技术验收或风险承担确认。Phase 实施、针对性测试、独立审查及 finding 修复全完成后，本 Phase 审后提交一次；最后真实消费者 Phase 完成集成首验与 `AC-BOUND-001/002` 最终字节首验及修复后，build-code 收口进入 stage-close 完成全部提交与合并。authorize 复用真实授权来源，操作前核范围/分支/当前 HEAD 并 record/consume；build-code commit 显式同传 phase=build-code，绑当前 task、分支和阶段，同阶段共用授权；实际 HEAD/每次消费保在既有 consumed 原件，授权原件不改。其它阶段、旧无 phase 记录及 push/merge/pr 仍严格匹配原 HEAD。真正执行关闭时，先按下节核工作区与任务范围，再读 [关闭方法](../skills/stage-close/SKILL.md)第6节「最终归档和清理前一次真实范围确认」与第7节「安全移除、分支删除与逐项读回」；只有取得其要求的最终范围确认才执行归档/删除/交付清理。无法修复/验证的事项如实保留，继续可执行部分，不自行 accepted_risk 或伪造通过。

确有用户批准的外仓提交时，可信操作者先核原始问答与确认、被确认的当前任务 Phase 材料，以及唯一注册工作树、分支和 HEAD，以 `task.recordGitAuthorization` 的 `externalScope: { phaseId, materialRef, worktreeRoot, branch, head }` 和该确认原件显式记录 `build-code` 的 `commit`。精确目标及来源直接绑定现有 grant，不另设必需的持久授权对象。确认 decision 为 `cross-repo-auth` 或以 `-cross-repo-auth` 结尾，须真实对应用户同意；确认引用同一任务的一个原始问答和在确认 HEAD 上已索引的 Phase 材料。Phase 机器写入集中所有绝对路径须规范且属于该唯一外仓工作树，材料须有唯一的分支和 HEAD 声明与目标一致；有第二外仓、不规范路径或对账不明即拒绝。材料中的分散文本不是身份签名，具体目标与用户决定的关联由可信操作者核定。消费必须指定原 grant 的 `authorizationRef`，复核来源字节、仓库 common-dir、注册工作树、分支和 HEAD；HEAD 未变时同一动作可幂等重试；HEAD 变化（包括提交后）拒绝重新消费，另一动作不得复用。任务入口统一使用任务根锁，低层直接调用不得另选锁域。来源或身份漂移停止，不将外仓权限扩到 push、merge 或其他仓。此检查沿现有可信操作者如实记录模型；哈希用于发现记录后变化，不是人类身份签名，也不防同权限主体伪造。

make-decision 最终确认＝阶段收口，具体动作沿其方法与决策日志模板；下一阶段由用户决定，不催下一阶段。

## 工作区与任务

建任务用 `tools/cli/task-bootstrap.mjs` 的 `--project`、`--task`、`--target-repo`。task id 默认决定同级 `<repo>-<task-id>` 工作区与 `task/<project>/<task-id>` 分支；路径和分支须同时不存在才从目标仓当前 HEAD 创建，同时存在则核绑定，单边存在报冲突。显式 `--workspace-root` 或目标本身已是注册 linked worktree 时沿 existing 工作区及真实分支，不另建或改分支。按返回的 `task_path`、`workspace` 核实际路径/分支/基线；接续用 `--task-path` 打开原任务，核 manifest 身份、cohort 与真实绑定。pre/history 只读，不按 cwd 猜身份或改元数据求通过。

动手前在当前 Phase/Task 申报具体路径/必要符号、写主和允许范围，核认证工作区、真实分支与当前字节；共享文件交唯一写主串行。范围与受保护类别按 [build-code「方法」第1步](../workflows/build-code/SKILL.md#方法)核，审查逐项比对声明与真实 `git diff --name-only`，越界或声明不实照实处置。

收尾按「当前路线」的持续授权及关闭方法第6/7节执行。默认收口已交付任务材料与 task-owned 工作区/任务分支；main 与 existing workspace 保留。未知、私有、未交付字节及旧备忘逐件按该方法保管或确认可弃，保护具名例外，不惯例保留整个已安全交付 worktree；本次执行备忘从创建即用已认证 task.appendRecord({dir,slug,ext,bytes}) 外置任务库（底层复用现有 appendRecord）。默认策略不代当前删除确认，也不解除另有来源的 packet TTL 延期。安全移除、普通分支删除、`--force`／`-D`／强推禁项与失败读回均以该方法第7节为正文，不另设删除器或许可。

真正执行关闭并生成交付说明时，读 [关闭方法第4节「提交、推送任务分支与PR」](../skills/stage-close/SKILL.md#4-提交推送任务分支与pr)的交付说明内容合同；本处只给调用条件。

## build-code 测试与质量

### Phase 三角色与提交点

复杂任务每 Phase 的开发是唯一 writer，审查与测试只读代码、测试与材料；测试经既有 capture 保存回执。主会话只派执行者；执行者自派二级审查与独立测试，回传直接回执行者，主会话不代派、不转述。完整顺序只以 [build-code「Phase 三角色与七步顺序」](../workflows/build-code/SKILL.md#phase-三角色与七步顺序) 为准：实现就绪并明确通知后才派审查与测试；实现就绪不等于开发完成，完成语义见「专业质量」，两方明确回报在开发最后确认前汇合，普通 finding 回原开发，修复后受影响方重报。主会话只核无 open finding、无未解释测试失败、Phase Done、AC 齐四项；每轮审后由开发提交一次，迟到 finding 重开同一 Phase、回同一开发，只复验受影响面。最终 Phase 提交在末 Phase 集成首验、最终字节首验与修复之后，push/merge/PR/归档/清理归 stage-close；普通与小改动不再跑整树终末审查，历史复杂终末只读保留。

只运行受影响针对性测试，禁止无范围全量 vitest/npm test/test:safe；例外须用户或 CI 明确要求。源与测试应验证真实效果、失败和取消，假 transport 不能证明实际模型或硬隔离。成功范围只因新变化、失败或未解疑点重跑，不按文件机械增审。

文档作者在产物就绪时实际执行 [wh-review 共用派发](../skills/wh-review/SKILL.md#author-review-dispatch)，真实产物与 unit/合同映射沿同处；共用问句合计数现在是十二问，问句与各面落点只读同一入口；主会话不代派。文档面用 wh-review；各 Phase（含承担集成首验与最终字节首验的最后真实消费者 Phase）代码面按下节选择一次独立审查执行者，历史复杂路线的终末整卡也曾按同一具名风险事实选执行者，现仅只读兼容；小改动与普通任务共用同一套审查规范，细节读各自的 flow：普通读 `workflows/make-decision/flows/normal/SKILL.md`，小改动读 `workflows/make-decision/flows/small/SKILL.md`，规划读 `workflows/make-decision/flows/planning/SKILL.md`。外部 OCR OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。同源审查者（同一冻结 packet 读 review 与 simplicity-guard）独立执行，与 OCR 可用性无关；architect-code-review 仅作显式诊断与历史结果解读；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。普通与小改动取消整树终末审与 build-code 对外 stage-handoff，真实未执行或不足独立数量保持 unavailable/incomplete，有效单源发现原来源照留。原始失败、晚 raw、取消与来源不被摘要覆盖。

### 长任务与证据边界

执行策略沿 make-decision 已确认答复；execution_budget 仅可选人读，retry_reserve 并入可选执行策略。
操作细则唯一读 [长任务怎么控制](../workflows/build-code/SKILL.md#长任务怎么控制)：
检查点覆盖 Phase 边界、长命令前后和阻塞；等待用事件通知，不 sleep/轮询。
墙钟、活动、用户等待、provider 审查等待和真实环境纯等待分别记录。
预算 1.5 倍停扩、两倍或连续无新增验收事实停当前路径复盘，只作观察；
不新增自动全任务硬上限，不按命令数硬杀合法修复或测试。
审查 provider/broker 保 wh-review 排除域，通用超时/轮数/回收不改其等待或执行者。
判据变更须请求、成本影响、独立批准与用户重新确认，合法缺陷修复继续。
S/M 快速反馈不替代最终完整数据与验收；独立测试面按各自 oracle 并行，
主会话合并结果并保冲突，不让多个代理写共享文件。

大件证据留哈希、外部指针和摘要，磁盘压力不授权删除不同事实。
来源原件与真实回执共同定位 task_id、run_id、step_slug、artifact_sha、created_at；
缺身份不当当前执行，不增 run 对象、native schema 或证据账本。
同运行同字节复用并保 provenance；旧运行同字节不能冒当前证据。
空间检查消费当前策略及原 task handle 预算，不恢复历史库大小倍数门。
保存、比较与保留仍以本文件「证据只留原始件」为唯一执行底座。

### 安装态发布检查

真实装好的运行器根（`runner/`）用 `node tools/cli/run-checks.mjs` 做聚合自检：
逐项报告跑过、具名未跑与失败；成功只证明这些检查真实跑过，不证明业务或发布通过。
裸 `runner` + `skill-bundle` 安装根缺 `skills/catalog.yaml` 时，两项源码登记检查打印具名 `NOT RUN`，命令仍 exit 0；
完整 `buildRelease` 根会把 catalog 复制进 `runner/`，两项真实运行。
删除任一随包门禁检查器后同一命令必须 exit 1 并点名该检查器，恢复同字节后回到 exit 0。
advisory 的 `check-decision-log-chain` 只打印警告，不进失败清单。
检查器清单、数据依赖与七类入口的当前覆盖唯一读 [发布支持矩阵](release-support-matrix.md)「安装态覆盖域」，
本文件不复制第二份清单。

### 三审查点与结论真实性

审查投入按真实范围/大小/影响说明：认证工作区同一具名基准用 `git diff --name-only` 列路径、`git diff --numstat` 分列增删，逐项纳入未提交/未跟踪交付物；二进制等不可量化项记不可核，+100/-100不以净0抵消。按目录职责实读直接 caller/显式 reader，列路径/符号/依据；move-map仅导航，目录名/传递猜测不证影响。

挑审前主会话给三维原读数、直接 consumer 依据及投入理由。原 Phase 主审例外据 U-020（`specs/archive/workflowhub-build-code-efficiency-verify-merge-20261026/decision-log.md#f2--wp1-规则例外`）；历史复杂终末后继答复据 `specs/archive/delivery-quality-review-20261127/decision-log.md`「原话与答复索引」U-006，11-27 原句为「终末也改成按风险补异源」。该日志「外置事实索引」所引 utterances/raw_requirement 将此问答记为 U-005 第3问；两处编号各保原值，不改旧 U-020 的「终末整卡外部全审」历史。普通与小改动已取消整树终末审，跨包需求绑定最后真实消费者 Phase 做集成首验与 `AC-BOUND-001/002` 最终字节首验；历史复杂路线的终末按同一具名风险事实选执行者的口径仅作只读历史保留。各 Phase 与末 Phase 主审仍按同一具名风险事实选执行者：低风险独立子代理，高风险或影响说不清外部 OCR，并列声明写集／实际 diff，沿途挑审不替代。低风险须逐面实读并记录：权限/安全面为无、数据迁移/不可逆面为无、共享状态/并发面为无、公开合同/关键路径面为无、真实外部依赖面为无；同时改动局限单一模块且直接消费者已知有限。三维证据由同一具名基准的 `git diff --name-only` 取路径、直接调用方与关键路径的定向读源取影响、`git diff --numstat` 取分列增删；未跟踪交付物逐项纳入，二进制记不可核，+100/-100不以净0抵消。任一面或范围条件不满足、任一维缺失/不可读/不可核即外部 OCR。其余输入相同时任一维扩增不得更轻，内容类型不免审，同输入同结论；不设数字阈值，不增选择表、动态评分器或 selector。本次统一标准要求所有实际单元自动按共用动作同批发出同源与外源补盲，低风险主审不免外源；代码外源仍走真实 OCR 和该 stage 全部启用配置源，同对象同批已有实际 OCR 不再发第二组。独立主审原件与外源原件分别保真，不借补盲原件冒正式阶段签；完整派发及同包边界只读 `skills/wh-review/SKILL.md#author-review-dispatch` 的代码适配分支。选择与记录复用 `runtime/review/review-policy.mjs` 的 `reviewTierFor`、`assertReviewTierRecord`，执行者字样复用 `REVIEW_EXECUTORS`；既有阶段身份校验仍是唯一入口。分级核对对象是分级证据件：输入 JSON＋实算输出＋断言通过，不是普通记录正文。每次审查正文记录执行者、来源与三维读数：独立子代理给派发身份与隔离上下文，外部 OCR 给 route/provider 原ref和真实终态；子代理不写 `ocr` 身份、不伪造 `provider_results`，OCR 不可用仍保检测输出、原始失败及原执行者。

保各 Phase 独立审测与末 Phase 集成首验。审查有结论须从原件同时读出：至少一路真实 `completed && parse_outcome === "ok"`、该路发现或空 findings 的原始件引用、未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有；无真实丢弃事实不制造占位）。缺一则报告无结论与原因，三条件齐不表示质量通过。OCR 不可用须同时引用检测输出、原始失败、实际执行者、覆盖限制四项唯一原件及保留位置。`material_coverage.read` 只记可靠已读，`unread` 记明确未送达/未打开；未报覆盖或不可证一律 `undetermined`，不记 `read`。`read_confirmed` 未证保持 `null`／不适用，不新增 `material_coverage` 键。不得以 OCR 身份记 wh-review 结果；schema 版本不是执行者声明。代码 Phase 同源审查由一位独立审查者在同一冻结 packet 读 `review` + `simplicity-guard`，独立执行，与 OCR 可用性无关；`architect-code-review` 仅供显式诊断与历史结果解读。字段依据、原件与覆盖事实读 `skills/wh-review/SKILL.md` 输出/失败边界，不增字段/门禁/校验器。

### 专业质量

门禁语义：查到未留痕、未取得或 unavailable 时必须退非零；判据读命令输出、退出码与内容比对，不读字符串包含与标题计数。读取器与判定见 [P7 门禁语义卡](../specs/archive/delivery-quality-review-20261127/phases/P7-gate-semantics.md) 与 `AC-GATE-001`，不新增第二个权威。

每个行为风险须有可执行任务与真实 oracle；数量、文件列表、命令字符串不代设计质量。**完成声明的上限 = 独立来源的结论**；adverse/unavailable 时不把未验证部分说成完成；此限制只约束声明，不阻断同任务修复及后续安全工作。

承接 AC 未达成可「带欠账完成」：在 Phase 契约头及 `Done` 显著列每项缺口、所需条件、具名 owner，按 spec 判法与实际缺口记 unavailable/incomplete，不写 pass。这是现有 `Done` 的人读正文，不增状态/字段，不阻断收口、同任务修复及后续安全工作。

完成语义（全阶段）：实现就绪只表示开发子代理完成实施、目标测试与自查并明确通知，可启动独立审查与测试；它不等于开发完成。开发完成要求本阶段适用的验收标准已有当前结论：独立审查与测试回报汇合、AC 逐条有当前适用结论或显式缺口、受影响复验完成；只有满足适用验收才称完成。带缺口交付可在 `Done`/契约头列明缺口、条件、具名 owner 与恢复条件，按 spec 记 unavailable/incomplete，不写 pass；它不等于完成，也不阻止同任务安全修复、独立审测与后续工作。审查 provider 取消、不可用或失败保原检测与失败事实，不是继续修复或审测的门。

失败处置的五要素、每两轮回看、唯一停止阈值与同因判据只以 build-code 方法第 9 步为正文，这里不复制；只改行号、只换夹具、改断言三类伪新事实的判词也在那里。

每个 Phase 自带开发、针对性测试、独立审查，按本 Phase 承接 AC 与声明测试面核对，收口时审后提交。判断不了影响面时用最小可证伪集合，并记具名缺口：谁补、最晚裁决点、补之前哪条验收暂不成立，代价上限从时间上限／返工上限／影响面上限三选一写；四格格名与条文见决策日志模板第 2 段的「根因与影响面」，不写孤词 unknown。全局重跑仅在改动对象是流程本身且局部无法证明时执行一次，事先说明范围与理由。末 Phase 完整端到端串演只复核沿途逐条结论、补必要未闭环 case，不新增全量重跑；业务、实现与效果 AC 首判归 spec 指定承接 Phase；跨包需求绑定最后真实消费者 Phase 做集成首验，仅 AC-BOUND-001/002 因依赖完整最终字节在该 Phase 独立首判，其余不得拖延。沿用既有授权与各 Phase 审查点，不增 stage/审查点。

### 证据只留原始件（同字节即同一事实）

正常任务先以当前绝对task根及真实project/task identity调用 `openTask`，通过该handle的 `createRecord`、`writeRecordAtomic`、`appendRecord({dir,slug,ext,bytes})` 保存quality原件；命令经 `task.captureCommand`（底层唯一 `runtime/interface/run-command.mjs`）采集，确认/Git经 `task.recordConfirmation`、`recordGitAuthorization`、`consumeGitAuthorization`，都显式传实际cwd。三quality组的每次真实写在现record-lock叶子锁内核实际usage/峰值并发布；不持锁等child，不另建计数账本。通用safe-write/CLI仍可独立搬运，但当前task的方法不以裸工具绕过预算；先证实同字节才复用原ref。超hard保旧件与真实执行/prefix，receipt写不成明确未保存，不造ref、不删旧件凑绿。

raw 测试输出、正式回执和审查原件各一份；同一事实＝字节相同，必要证据区只保存不同字节的事实原件/引用。先做内容比较、确立相等后复用已有唯一原 ref；重跑得到相同字节时不再新写物理副本，裁剪、脱敏或 exit 等使字节不同才新写并说明变化。无法确立内容相等时保留新件并如实记 `deduplication: unknown`，不能用命令相同与字节数一致代替内容比较。禁止复制镜像、整棵目录/工作树快照、tar、git archive 或全树清单；目录保存判据按 `AGENTS.md`「证据硬规则」，各文件各为真实事实原件不算快照。证明范围只写 `路径 + hash` 一行，原始字节留在工作树；例外仅三类：该文件随后会被改动或删除、外部服务返回体、一次性环境读数，逐条说明保存字节的原因。历史原件不重写。需要前后历史字节检查时内存比较，只落实际摘要，不保存目录清单。

复用输出还须命令、退出事实一致；两者不一致、内容改变或候选原件不可读，保本次新件、真实原因及 `deduplication: unknown`。仅用户明确授权该次窄例外，才可处理本次新产、尚未对外引用的临时重复 `.output`：同任务、同目录的 canonical 原件真实可读，命令、退出事实及字节相同，返回仍引用既有原 ref；保留既有原件、历史/已引用输出及每次真实 immutable 原始回执，不删不覆写、不留悬空引用。其它对象按当前任务已确认删件规则处理，扩写受保护实现须另有真实范围授权。正常 reused／unknown 诊断留在现有 CLI 回复与既有 source/evidence；磁盘 native 原始回执保留完整真实执行字段和正确 output_ref，不新增持久字段或 schema。仅真实结算失败进入既有 native error；正常复用/未知不冒失败，不改已发布回执、历史原件、create-only 算法。

#### 每 Phase 一份执行清单

每个 Phase 只多一份人读执行清单，保存于当前任务 `quality/evidence`，Phase 收口原子写、审后冻结；后续用原 ref，不改历史清单。清单投影现有 facts、native 回执与原件，不能成为续跑读取的第二进度或第二账本。

清单字段固定为 `phase_id`、`task_ids`、`cursor_ref`、`commands`、`failures`、`diffs`、`evidence_refs`、`materials`、`reviews`、`acceptance`、`cost`、`final_chain_ref`。`commands` 列实际 argv、cwd、exit_code、started_at、ended_at、duration_ms；`failures` 列 failure_signature 与 original_output_ref，并按 build-code 方法第 9 步同源写轮次、新事实、严重度、结果与选择，旧行只读追加；`diffs` 列真实 git diff --name-only 路径、--numstat 分列增删及原件 ref；`evidence_refs` 列原 ref、bytes、sha256 与保留原因。`materials` 只列实际打开的路径/锚点及用途，缺件写用途与提供者；`reviews` 指向真实独立原件；`acceptance` 逐条回原 AC 档位及缺口。独立审查按实际 diff 和材料读取记录逐项核写集，未取得不猜。

原始字节沿上文三类例外和证据规则保存。相同调用再次运行且退出事实一致时，用既有 `resolveOutputRef` 实际比较字节，相等才指回首次原件；native immutable receipt 保留正确 output_ref，不能删已引用原件。字节不同或候选不可读则保新件，记 `deduplication: unknown` 与原因。成功且无保留必要的输出不额外放进清单证据指针；不为每个命令再写一份人读清单或复制 native 输出。

`cursor_ref` 只指向 facts.jsonl 现 build-code 行的 phase_progress；五字段及合法原位覆盖沿原 task-store，CLI 同 Phase base_head 继续沿原 caller 规则，不新建历史序列。`cost` 只引用真实 stage 末那笔账本行与窗口，Phase 中尚未发生写 incomplete、原 owner 和恢复条件，不提前 --record。`final_chain_ref` 由最后 Phase 引用一份真实十环报告；尚未产生保未取得，不预填通过。

每段另记一行实际活动分钟与墙钟、token 真实读数或缺报及原因，取自现有 capture 与会话读数，不另建每段账本；`cost` 仍只引 stage 末唯一账本行与窗口。这只是清单注记，stage 末唯一 `--record` 账本不变。

### stage 结束

主会话复用已有记录接口、安全写入普通 stage facts，不恢复 run:execute 完整官方门；stage 行与 step evidence 由该 stage 写主自担，post 阶段即 make-decision 在 closeout 前经 `runtime/task/task-store.mjs` 的既有单写面写本阶段 `facts.jsonl` 行，并按 `steps.json` 的 `completion_evidence` 逐条声明实际原件；缺件回原写主补，build-code、close 与下游都不代补，不以补说明或补检查代替（正文读 [make-decision closeout](../workflows/make-decision/SKILL.md#step-closeout)）。分别读回实施、质量、Git交付、物理清理；局部 GREEN 不冒全任务完成。

Phase Done 含代码面与交付面，两者成立才算完成；交付面由本 Phase 同源审查者写在同一份 verdict 的 `delivery_surface` 栏，任一缺项即 `needs_revision`、回原 Phase 开发者修（stage 事实项回 make-decision 写主），不得留到 close 发现或补。四项判据、槽与修复回谁只读 owner 节：[build-code「Phase 交付完成」](../workflows/build-code/SKILL.md#phase-delivery-done)、[run-phase 第 8 步](../skills/run-phase/SKILL.md#step-review-change)、[wh-review 交付面审查项](../skills/wh-review/contracts/build-code.md#交付面审查项四项与-deliverysurface-槽)，此处不复制第二套正文。

最终 spec-analyze 只聚合跨 Phase 结论：消费各 Phase 已产生的 AC 结论、交付面 verdict 与原件，做跨 Phase 对账与必要未闭环 case 补查，不重跑全量、不重新发现已由 Phase 审查覆盖的缺失；某 Phase 交付面缺失即判该 Phase 审查失效，回原 Phase／原审查者，不在终末补。同一口径读 [build-code 终末承接](../workflows/build-code/SKILL.md#最后-phase终末承接)。

close 只发布 commit、push、PR、merge、archive、cleanup：按 [stage-close 第 1 节交付面输入](../skills/stage-close/SKILL.md#1-核输入与未完成范围) 只读核交付面四项与 Git 动作，不更新文档、图、final-report 或阶段事实，不改内容；代码图在 Phase 内提交，close 不跑图、不写回执，不新增 phase-graph；任何内容修改即判前面 Phase 未完成，回原 owner 修。逐 AC 据实际交付与证据判断、保缺项；make-decision 的唯一新的人读 handoff MD 给绝对 ref 与实际下一阶段，build-code 收口只聚合各 Phase 结论与 final-report ref 进入 stage-close，不发布对外 stage-handoff 或 terminal 报告，旧原件 immutable。最终 close 依「工作区与任务」及关闭方法第6/7节回读各项实际结果；质量 incomplete 的声明与清理范围授权分别保真。

同一失败再次出现或一轮没有新事实时，按 build-code 方法第 9 步的同一阈值处置，并按 `AGENTS.md`「卡住与升级」的四类分诊与三检查恢复；无新事实不是完成，不设次数或时长上限。该节是三类停与外部不可重试零重试的唯一处置来源；只有其中用户独占阻塞才问一次，其余缺资源记 `incomplete` 并继续安全工作。需用户决定时说清阻塞、原因、路线及代价，避免用内部编号作为唯一说明。新事实须改变继续条件，包括新答复/输入、新可取结果、不同失败信号或写集/依赖变化；同失败信号多写一份不算。未取得的答复、provider失败或许可不能靠时间流逝当同意。用户给新答复即复位，按当前材料续跑；时长本身永远不构成停止条件，时间不构成复位条件。审查 provider 各轴仍按该节排除行继续既有审查工作。
