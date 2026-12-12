---
name: stage-close
description: 阶段已交付且交付面已由最后 Phase 同源审查签字后，只做提交、PR、合并、推送、归档、清理与授权核对；不写内容、不更新文档与图，最终删除前确认一次真实范围。
---

# Stage Closeout

共享收尾方法供build-code 终末、build-prd、make-decision及独立宿主直接调用。make-decision 的轻档在实施与适用审查完成后触发物理交付；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得。反思收口在前、物理交付在后。caller保留方向/稿件确认、质量裁决、正式task facts、reflection和stage-handoff；本方法只发布已交付字节并回实际交付结果，不写内容、不更新文档与图，任何内容修改判前面 Phase 未完成，不生成第二套close plan、状态账本、public API或Git执行器。

## 1. 核输入与未完成范围

复杂任务的 build-code caller 提供唯一实际 final-report 的 ref/sha256，不猜最新文件。**报告原件的路径是 `quality/evidence/build-code/final-report.md`**（P5 报告对账读的就是它，见 `tests/contract/p5-report-reconciliation.test.mjs`）。**不要把报告写到 `quality/evidence/close/final-report.md`**——那个同名路径不是报告位置，它是 `runtime/task/delivery-claims.mjs` 里「收口仪式已开始」的意图标记：一旦那里有文件，收口消费者就要求 envelope／四类事实／真实使用者动作／成本读数／风险接受等八项齐备，缺一项即拒绝收口。2026-12-04 有一次实战就踩在这里：报告放错了路径，等于自己宣告要办收口仪式，然后被那些字段卡住十几轮，而本技能从头到尾并不要求它们。关闭 reader 先逐项读任务/材料/HEAD 身份、各 AC 原档位、未完成项与真实尝试、独立终末原件和失败；缺 ref、错任务或有缺口却声称全部完成时，明确缺口并交原 owner 修正，不宣称通过。报告生成时的 BOUND002 pending 可由后置独立原件指同一报告精确字节闭合，原报告不覆写。status 的有限投影不替代此读取，也不是 Git 或清理授权。每条未完成项另核类别属四类之一、证据、owner 与关闭动作或恢复条件；只写「缺材料」不分四类按未分诊算，交原 owner 重写。关闭 reader 另逐行核 final-report 的**固定四类事实表**：表头 `事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）`，四行按序 `产品行为`、`代码质量`、`实际物理交付`、`实际运行启用`；缺行、乱序、空列或 `未取得` 无具名 owner/恢复条件时报 `FINAL_REPORT_FACTS_INCOMPLETE`，交报告作者补齐；安装成功不替产品行为或实际运行启用作证。

**交付面输入**：关闭 reader 还要读最后一轮 Phase 的同一份 verdict，确认它已由该 Phase 同源审查者签字并覆盖交付面四项：① 本 Phase 改到的 `AGENTS.md`／`GLOSSARY.md`／`specs/modules/index.md`／代码图与改动同一提交；② final-report 四类事实随 Phase 更新；③ 本 Phase 所属 stage（含所依赖上游 stage，如 make-decision）的 stage 行与声明步骤的 step evidence 已在位，缺则 owner 是该 stage 写主，不是 close；④ 归档范围（源/归档路径/分支/worktree/临时目录）精确可读。缺任一项即停本次 close：回原 Phase 或上游 stage 写主补，不在 close 补，不以补说明、补检查或新检查器代替。

写PR/交付说明前，先读取 `skills/spec-specify/SKILL.md` 的「技能写作规范（WR001）」唯一正文，再执行本方法的写作动作；消费者是PR 读者与交付验收者。缺源如实 `unavailable`，此处只落实到达条件，不复制规范或改变原授权、失败与收口步骤。

收口前读当前决策记录的「级别与路线」，读不到按复杂路线处理并记缺口，不静默降档。四级任务收口前先实际读取并执行 `skills/norm-sync/SKILL.md`：已验证变化应在产生它的 Phase 内写入唯一规范/索引并核对应经验清理，close 只读回条目、索引与清理结果；未同步就停，回原 Phase/owner 补，不在 close 新写。未解判断待办才写业务仓 `Improvements`，沿 stage-reflection 的同一规则：节名用项目/模块名，禁止用任务编号或任务流水；写后读回必须核对节名，历史任务节保条目标「待迁移」，下次写该模块时改模块节名，来源任务留条目括号、不删旧条目；无发现写具名依据，越界记不可用，不回落工具仓。反思与经验先由 caller 收口，物理交付随后消费其真实原件。

调用者提供当前task身份和外置task路径、认证worktree/目标repo、当前材料、质量与发现处置原件、真实授权原文/ref、当前分支/HEAD、目标分支/remote、允许写集、PR状态、需交付/归档/保留/清理的精确范围。按实际项目能力读取现有窄工具；缺工具只停相应动作，不能偷偷改用旧close控制面。

先读本项目`docs/standard-workflow.md`的「当前路线」与「stage 结束」及caller现有授权约定。用`runtime/interface/workspace-check.mjs`的`inspectWorkspace({root: targetRepoRoot, target: worktreeRoot, baseline, expectBranch})`核真实工作区，再用Git读分支/HEAD、remote URL、目标分支状态与dirty归属。不能在dirty main替任务树执行，不能stash或覆盖未知改动。以caller提供的真实task上下文核身份，不能从cwd猜task、伪造TaskHandle或修改task.json求通过。

主线同步预检：在PR及任务合并前，以caller声明的实际目标分支（通常`main`）、任务分支和remote为准；有remote时用`git ls-remote --heads <remote> refs/heads/<target-branch>`核具名目标分支tip。tracking ref OID与该tip不同时只fetch该具名分支并读回；后续`<target>`统一使用已核实同OID的tracking ref或OID。远端不可读或ref仍不一致就标unavailable，不拿旧ref冒充当前。用`git merge-base <target> <task>`、`git rev-list --left-right --count <target>...<task>`和`git log --left-right --oneline <target>...<task>`找双方独有提交；用`git diff --name-status <merge-base>..<target>`只看目标分支独有路径，再结合当前task材料和真实consumer判断是否影响本任务依赖的契约、同一消费者或集成基线。支持时用`git merge-tree --write-tree <target> <task>`预演冲突并保留退出和冲突路径；不要用两端tip的tree diff冒充一方独有变化，也不要只按ahead/behind计数决定合并。目标独有变更确实影响本任务或集成要求同步时，确认任务worktree干净后把目标分支普通merge进任务分支，并按`skills/resolving-merge-conflicts/SKILL.md`逐项保留双方行为、跑受影响检查及独立复核；无关变更且无依赖时记录独有提交/路径、预演结果和无需同步理由，不为分叉强行merge。冲突无法解释或超出授权写集时停该merge并交原owner。目标tip变化时重新核差异；该预检是事实判断，不新增gate或状态对象。

实现、质量/验收、发布、Git交付、物理清理各自说明。有效finding按caller合同处置，无法修复/未验证保持incomplete，并逐条给类别、证据、owner、关闭动作或恢复条件；类别只是路由，不改档位、不放宽 AC；不自行accepted_risk，也不把质量缺失单独当停止安全交付的许可证门。只读历史证据不改。完成：每个待执行动作有当前身份、实际目标、已授权范围或具体缺口，未完成质量/保留材料可定位。
收口前把本次材料与执行时引用过的旧判据逐条判一次，结论只能是「仍适用」「已过时」「本身有缺陷」三者之一，并写清判定所依据的当前原件与一句话理由；判「仍适用」的必须当场故意打破一次：在任务库外的临时副本上先取基线输出，再删掉或改坏该判据所引的一条通过证据，证明破坏后输出新增了点名该件（或该判据）的句子、恢复后输出与基线逐字节相同；只写「重跑仍是绿的」不算证明，读数面对该件不敏感（删件前后输出无差异）也不许当证明，做不出来就记未取得并写谁补、补到什么算有效，不许写成已证。除「仍适用」外的两种只点名缺口、写 owner 与恢复条件，不回改旧任务材料、不改其锚点，也不拿它给当前交付签字。

**前置任务联合复验（通用段）**：按当前任务收口材料声明的实际依赖，逐项复验前置的最终报告与独立判词，不重做前置、不改历史原件。每项记录五格：报告值／独立判词值／结论（`pass`／`incomplete`／`fail`／`unavailable` 四值之一）／原件指针／真实入口读数（命令、cwd、退出与原始输出，或能重放的只读读数）。每个前置任务另起一行总结论；任一项未过，停该项相关结论，写清「下游失效范围」（哪条交付结论、哪条 AC、哪条成本结论不得再用）与「修复 owner」；没有 owner 的未过项按未处置算，不拿其它项通过顶替。入口不可用记 `unavailable` 与恢复条件，不拿摘要顶替。具体前置任务名单只写当前任务收口材料，本通用段不写死任何任务编号。

合并后、收尾前在最终交付版本上跑前四任务自己声明过的同一批检查：argv 与参数逐字照原声明，不改命令、不加参数、不换退出码；每条写清命令、对象、运行目录、最终版本提交号、退出码，以及输出里用来判定的那一行（退出码不足以判定：命令写错时也可能退一或退零，必须同时看输出点名了什么）；缺被忽略或已归档的输入时写「因缺输入跳过」并写缺什么、谁补，不得静默跳过；单卡通过不等于集成通过：各任务自报的绿与既有红并排记录，既有红原样保留、不冲抵，差集非空或读数不一致就点名，不判整版通过。

## 2. 逐动作核授权，复用现有record/consume

build-prd最终稿确认只批准内容，**不授权commit/push/merge/archive/cleanup**；先查是否另有对应动作/范围真实授权。build-code已有任务授权持续覆盖范围内必要commit/push/merge，不因阶段/新会话/HEAD变化重复提问。授权未含新增动作、目标或范围时只停该动作并向执行主会话说明所缺决定，其余安全工作继续。审查结果、fixture回复与机器默认值不能冒用户授权。

每次实际Git动作前，在**将执行该动作的仓库cwd**重新读branch/HEAD，核真实授权原文/ref和本次路径/远端范围，随后经已认证TaskHandle同进程调用已有 `runtime/interface/git-authorize.mjs`，使task evidence预算与真实cwd一起承接；不process.chdir、不父进程check后spawn绕写。形状如下，变量均来自上述真实输入，不拼入待执行shell代码：

```js
const task = openTask(taskRoot, { projectName, taskId });
const grant = await task.recordGitAuthorization({ cwd, operation, confirmationRef: userSourceRef, phase });
await task.consumeGitAuthorization({ cwd, operation, stepId: actualStepId, authorizationRef: grant.path, phase });
```

openTask从已定位包的runtime/task/task-handle.mjs导入，taskRoot/projectName/taskId来自当前认证材料。授权目录由handle绑定当前task外置quality/evidence/git-authorizations，存储在可能删除的worktree之外。authorizationRef使用record实际返回的grant.path原件路径，不猜名字；同一次实际步骤消费其唯一step-id，不能借重复消费跳过新动作核对。动作只有现有commit/push/merge/pr/archive/cleanup六类，push-task仍是push的具名步骤，不造新operation。

**动作已开始才补授权时怎么传时间**：`consumeGitAuthorization` 另接可选 `actionStartedAt`（ISO 字符串），值取本次动作入口已用 `captureCommand` 写进 capture 回执的 `started_at`；不新增 capture 字段、不新建动作时间账本。正常「先 consume 再动作」没有动作开始时间可传，不传，只由消费时刻判。动作已经真正开始时（入口已记 `started_at` 才发现授权还没消费）把该 capture 的 `started_at` 原样传入：`consume` 报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 即拒绝，把 code、grant 路径、`created_at`、`action_started_at` 写进本次关闭证据后停该动作，不把已发生的动作说成没发生；合法消费的 consumed 回执只多一个 `action_started_at` 字段。没有动作开始记录时写「无法判定动作先做」记 `unverified`，不猜时间，也不拿消费时刻冒充动作开始时间。

普通非scoped授权绑定当前branch/HEAD；消费旧HEAD记录必须失败。实际HEAD/分支变化后，已有用户授权仍覆盖时自动重新record/consume，无需再问用户；不修改原grant，也不把新HEAD写回旧件。只在**build-code的commit**沿现实现同传`phase: "build-code"` record/consume，以同task/分支/阶段复用授权，实际每次HEAD仍记在consumed原件；其它stage、旧无phase记录和push/merge/pr保持原HEAD严格匹配。混合/不明记录用准确authorization-ref，不凭最新文件名选择。

动作命令用已有`runtime/interface/run-command.mjs`的`captureCommand({cwd, recordDir, slug, argv, timeoutMs})`或caller现有公共capture路径保存真实argv/cwd/exit/signal/超时取消/output_ref；优先argv，外置recordDir在worktree清理后仍可读。每次失败保原件，不填exit0，不复制raw镜像。完成：实际动作前授权范围、人读来源、当时branch/HEAD和consume原件能对应；拒绝时没有发生该动作。

## 3. 只读核交付面（不写）

第 1 节列的交付面四项由最后 Phase 同源审查者在同一份 verdict 签字；本节只读核，不在提交前更新文档、图或规范。`AGENTS.md`／`GLOSSARY.md`／模块索引／代码图必须在产生改动的 Phase 内完成并随该 Phase 提交；close 只读核该 Phase 提交里的图与文档、真实 diff 与原件，不委派知识 owner、不跑代码图或文档图增量更新、不改任何内容。读到缺项或漂移就停本次提交，把缺口回原 Phase 或节 owner 补，不在 close 补。close 步骤只保留 commit、push-task、pr、merge、archive、push、cleanup；任何内容修改即判前面 Phase 未完成。

代码图与文档图只读核“图已在该 Phase 提交”：从该 Phase 的真实提交读回图路径字节，本次改动带来的图/文档增量已在该提交内，没有增量的不动图；不以命令 exit 0、旧图或缓存代替。图增量不在该 Phase 的提交里或与当前交付字节不一致时停本次提交，回原 Phase/知识 owner 补，不在 close 补写。close 不跑图、不写回执、不新设 phase-graph，也不写每工作树图副本、不把旧图或缓存当覆盖。

该 Phase 提交里图的“非源码已知改动”只读回精确路径与文件数；图外越界仍按功能写集核。语义 cache 递归 namespace 按真实 allowlist 只读核，machine/未知 ignored 不盲目 stage 或删除。知识 owner 在 Phase 内列本次创建且具名可再生的临时物与清理结果；close 只读回，不在 close 新建临时物；不把整个 graphify-out 视为缓存。完成：图与文档的本次增量在该 Phase 提交内（无增量则不动，不写回执）、Phase 内记录的费用事实、图 payload 写集及仍会生成的交付字节都已读回；图事实不是质量 pass。

### AGENTS.md 十节维护检查点

提交前只读核 `AGENTS.md` 本身没变旧：本节对十节逐节给状态并留证据，缺记录不得进入第 4 节；不更新任何节内容、不新增 steps.json 步骤、不另写检查器。

**输入**：第 1 节 `git merge-base <target> <task>` 算出的 `<merge-base>` 与提交前任务分支 HEAD；改动清单＝`git diff --name-only <merge-base>..HEAD` **加上**尚未提交、即将 stage 的改动（`git status --porcelain`，含未跟踪）——只看 HEAD 会把本轮要提交的改动漏掉。十节清单以 `skills/stage-close/templates/AGENTS.md` 的十个二级标题为唯一来源；`AGENTS.md` 用另一套标题时，按它开头那行「模板名 ↔ 实际标题」的对照找到对应节。模板打不开时分两种：目标 repo 装了 `skills/stage-close/` 却没有 `templates/AGENTS.md`，按缺件拒绝提交；技能由宿主从包外提供、目标项目未采用十节模板（可搬运副本不含模板），十行写 `不适用` 并写模板来源、谁决定采用与恢复条件，不拒提交，也不把缺模板当「十节都过」。模板与对照行对不上时，停本节并交模板 owner，不自行改清单；模板的二级标题与本表行名对不上时，同样停本节并交模板 owner，不自行改表——本表只是查法索引，节名以模板为准。

**触发只定深度，不定写不写**：改动清单命中 `AGENTS.md`、`CLAUDE.md`、它们链接的本地目标或任一域五列表时，逐节查到底；没命中也要写十行记录，但**状态不能默认 `未变`**：每节都要按下表人读列真读一遍，`未变` 的证据必须是该节内容面的读数（读了哪份原件的哪一句、或哪条命令点名了什么），不是整文件退出码。

**先跑三条现成命令**，逐条留 cwd、退出码与点名行：`node tools/cli/verify-structure.mjs`（索引表、冻结锚；当前 repo 的检查器已含「AGENTS/CLAUDE 全部本地链接与锚可达」时，同读它点名的文件与锚）；`npx --no-install markdownlint-cli2 AGENTS.md CLAUDE.md`（期望 0 error）；`git diff --name-only <merge-base>..HEAD`。这三条是**辅助读数**，不是分节证据：整文件退出 0 不能证明任何一节的内容没变。`rule-tables.mjs check` 有既有红，只作告警，不进本节结论。锚可达一律以 `verify-structure` 的 `ORACLE-AGENTS-LINK` 结果为准：它把连续连字符归一再比，PASS 即全文件本地锚可达（PASS 只有一行总结，没有逐锚点名行），非 0 时读它点名的文件与链接把失败归属到节；不自己另算 GitHub 锚。该检查器只覆盖无空格内联链接（`](...)`）与 `.md` 目标锚；引用式、标题式、带空格或指向非 `.md` 的链接要人读，读不了记「未覆盖＋owner」，不写通过。

**逐节怎么查**（机器列只证明节存在与节内链接可达；内容每节都人读，机器绿不能替人读；命令跑不了写「未跑＋原因＋owner」，不写「通过」；节名按模板，表里的 `<该节标题>` 指该节在 `AGENTS.md` 的实际标题，按对照行取、没有对照行时用模板名）：

| 节 | 机器可判（节内信号，不是整文件退出码） | 人读对象（每节都要读） | owner |
| --- | --- | --- | --- |
| 项目是什么 | 节标题在：`grep -n '^## .*<该节标题>' AGENTS.md` 有命中；节内本地链接与锚可达 | 定位段与 `README.md`、`CONSTITUTION.md` 是否仍一致 | 规范索引维护者 |
| 架构规则 | 节标题在；节内链接可达 | 逐条对照 `specs/backend/architecture.md` 的**五条**规则 | 规范索引维护者 |
| 目录与核心模块 | 节标题在；目录节里点名的每个真实路径 `test -e <路径>` 退 0；核心模块表每行路径同 | 每行「真实调用方」用 `git grep -n '<符号>' -- runtime tools workflows` 仍有生产命中 | 模块 owner |
| 从业务问题查模块 | 节标题在；指 `skills/knowledge-graph/SKILL.md` 的锚可达 | 一句输入与输出卡名与当前查询协议一致 | knowledge-graph owner |
| 路由表 | 节标题在；表内每个链接目标 `test -e` 退 0 | 每条路由的实质源入口与读取时机仍对；新增或退役域时，检查器里的域名单同批改 | 规范索引维护者 |
| 新功能怎么做 | 节标题在；节内链接可达 | 步骤顺序与当前 build-code 步骤一致 | 流程 owner |
| 旧功能怎么改 | 节标题在；节内链接可达 | 先查的四件与当前依赖查询方法一致 | 流程 owner |
| 铁律 | 节标题在；`kr-evid-001` 与 `kr-done-001` 锚可达；`kr-evid-001` 全文件 ≥2 处、`kr-done-001` ≥1 处（计全文件，不是本节行数） | 条文与 `specs/acceptance/` 正文一致 | 验收域 owner |
| 干活规矩与停机 | 节标题在；分诊表形状由 `npx --no-install vitest run tests/contract/auto-recovery.test.mjs` 退 0 守住 | 三分类与四类分诊表一致；测试跑不了写未跑与原因，再人读 | 规范索引维护者 |
| 沟通与更细文档 | 节标题在；节内链接可达 | 指针与 `GLOSSARY.md`、说话方式规范一致 | 沟通规范 owner |

**词表清理读回**：最终 Phase 交来一次实际清理原件（`quality/evidence/build-code/P5/glossary-cleanup.md` 或同事实的追加原件）时，本节只读核该原件，不补写：删除项须证已无引用；合并项须保留主词且活引用已改到主词；废弃项须仍有历史读者并指向替代；错层且仍有当前用处的内容须已移回原模块或专业源。逐项核 before/after、理由、日期、状态与负责人，并核本次核对范围；无适用对象时也要写核对范围与理由，不能只写「已核对」。缺项或只写「已核对」时退回原写主（最终 Phase 作者），close 不补写、不改词表。

**记录写到哪、长什么样**：`quality/evidence/close/agents-md-check.md`（相对任务根；不要落到 `quality/evidence/close/final-report.md`，那是收口意图标记）。记录 owner 是本次写记录的执行者；主会话收口读者读 ②十行表（行数与状态词）、③失败与未决与 ④结论，据此判本次交付能不能进 §4。四段：①头——任务、分支、HEAD、`<merge-base>`、三条命令的 cwd／退出码／点名行、十节对账（记录行数＝模板二级标题数）；②十行表——列固定 `节｜状态｜证据｜owner`，状态只用 `未变`／`已更新`／`不适用` 三词：`未变` 写「已核未变」＋该节内容面的读数或原件指针（不是整文件退出码），`已更新` 写该 Phase 改了哪句、依据哪个原件（路径与行位），close 只读回，`不适用` 写为什么没有这一节、谁补，且**命中触发的节不许写 `不适用`**，**本仓采用十节模板却缺某节时也不许用 `不适用` 放行**（按失败信号①处理）；③失败与未决——下表命中的逐条写节、原句、owner、停在哪一步；④结论一行——可以提交，或拒绝提交＋缺口。

**失败信号五条**（命中即不合格）：① 该更新未更新——改动清单（含未提交改动）命中某节声明的原件而该节内容因此过期（或本仓采用模板却缺某节），该节仍写 `未变`；命中但核过该节仍准确的，`未变` 允许，证据里要写出「命中的是哪件、为什么该节不用改」的读数；② 只写「已检查」没有证据——证据列没有该节内容面的读数或原件指针；③ 链接或锚断——`verify-structure` 非 0 且点名「锚点不可达／目标不存在」，记录仍写 `未变`；④ 同一事实两处说法不一致——AGENTS 摘要与它指的原件冲突，两处都留着不改；⑤ 把「没变化」写成「已通过」——状态词出现三态以外的词，或拿整文件退出码 0 代替该节内容判断。

**发现漂移就停并回 owner**：命中且该改的节，停本次提交，把节、原句、owner 和停在哪一步写进记录的「失败与未决」段；回原 Phase 或该节 owner 改完并重核后，再写本次状态。close 不改内容；发现漂移却写成 `未变` 或只在记录里记一笔的，按失败信号①拒绝提交，不把「记了一笔」当「已经更新」。

完成：十行齐、状态都在三态内、每行有该节内容面的证据，命中失败信号的有节、原句与 owner；记录只证明这次逐节查过并留了依据，不是质量通过。

## 4. 提交、推送任务分支与PR

**AGENTS.md 记录是提交前置**：本节的第一动作是读 `quality/evidence/close/agents-md-check.md` 与第 3 节检查点，再谈 stage。文件不存在、十行不齐、状态词不在三态内、第 3 节三条前置命令任一非零而记录没把该失败写进「失败与未决」段并给 owner，或任一行命中第 3 节五条失败信号，就**停止本次提交**（不 stage、不 commit），把缺口写回该记录并交记录 owner。记录头段的任务、HEAD、`<merge-base>` 必须与本次收尾一致：路径上有旧记录或别的任务的记录，按「文件不存在」处理，不拿它顶这次。这是技能读者门，机器不会替你拒绝（同第 6 节恢复答案读回），所以判定要落到节名与原句，不写「已检查」。已发生的动作不改写，只停本次提交。

**提交先行（用户 2026-11-26 要求，硬序）**：进入本节的推送、PR、合并之前，**所有**交付字节必须已在任务分支提交完毕——代码、材料、归档移动（`archive_before_commit` 时的归档提交）、Phase 内产出的知识图 payload 一并落盘（close 不更新图），`git status --porcelain` 为空。

本方法**不允许**在计划建好之前手工 `git push`：远端相对计划记录的 `remote_task_head` 会漂移，`push-task` 步骤将以 `REMOTE_TASK_DRIFT` 拒绝，计划失效且归档提交已发生、无法干净重放。推送只经由本节及第 2 节授权的计划内 `push-task` 步骤执行，每次记录 consumed 原件。
固定次序：**提交齐（含归档与 Phase 内图）→ push-task → PR → merge → 目标分支 push → cleanup**。任何在提交齐之前发生的推送都算流程偏差，须在原会话如实记录，不得以「先推一下试试」绕过。

对照当前材料、真实diff和允许写集，按具名路径stage，再读回索引。提交授权record/consume后执行普通commit；若无改动保真实no-change原因，不造空提交冒实施。读回commit/tree、branch/HEAD和clean状态。提交后任何新字节回本步骤核，不漏掉当前材料；图变化必须已在 Phase 内提交，close 不再生成图。

无 PR 的普通路线在提交后、合并前单独推送任务分支：任务分支与目标分支各用自身 branch/HEAD 经 `runtime/interface/git-authorize.mjs` record/consume，各留 consumed 回执；不把目标推送授权冒充任务分支发布，也不重复已成功的第一次推送。

交付说明只在真正执行关闭的阶段生成。据真实task/spec、已验AC与未验项、base到task HEAD提交/diff、facts及测试原ref成稿。

- **Default**：普通 PR 正文读当前 task 的 `spec.md`；未传`delivery.pr`或body时复用close owner的`buildDefaultPrDescription`；来源、helper或环境probe缺失/不可读写明缺口，不编内容或宣称已生成。默认稿同按下列合同读回补缺。
- **Explicit**：正文须按下列三个标题组织，缺段或缺字段报 `PR_DESCRIPTION_INCOMPLETE`，交 producer 补齐；Default 同一合同。

```markdown
## Summary

<用最小视图说明关键变化：伪代码、调用树、组件树、文件树或 diff 草图>
Change Path: <以后改这里：改动入口与命令>
Recovery: <坏了怎么退：回退动作与验证>

## Evidence

- Before: <一条具体改前输出、失败或原件 ref>
- After: <一条具体改后输出、通过或原件 ref>

## Merge Danger

Door: <one-way 或 two-way>
Blast Radius: <一个词说明影响面>

<可选：合并影响与未核风险>
```

本地标题规则：`type(scope): summary`；type 取 feat、fix、docs、test、chore、refactor，scope 取真实模块或任务短名，summary 用 GLOSSARY.md 领域语言。`update stuff`、changes、misc 等无具体变化的标题不合格，交 producer 重写。不写前言，正文简短；缺 Before/After 或 Merge Danger、字段跑到该段之外同样报 PR_DESCRIPTION_INCOMPLETE。上述标题与拒绝规则是本地补充，不归因上游。

两问合同：`Change Path:`／`Recovery:` 只在 final-report 存在时生效——默认稿从 final-report 的同名两行读取并写进 `## Summary` 末尾；显式稿必须复用同一对答案且与 final-report 两行逐字相同（不另造第二份、不新增 PR 第四段；JSON 报告取顶层 `change_path`／`recovery` 两键）。缺任一、空值、占位词或与报告不同文都报 `PR_DESCRIPTION_INCOMPLETE`，默认稿取不到来源时以具名 `PR_DESCRIPTION_INCOMPLETE: no change-path source` 失败，不写模板。校验只在 close plan 生成时执行，旧 plan 执行期不重跑。
- **Environment**：支持时默认PR，仅明确`enabled: false`主动退出；不支持保原因与描述退commit。旧stored plan缺pr沿旧序兼容；生成描述不证明push、PR或读回，动作沿第2节授权。

沿Summary／Evidence／Merge Danger承载：

- **范围（Scope）**：Summary写关键变化和故意不做什么；title来自真实任务与提交语义。
- **影响面**：Merge Danger保`Door:`独立非空行，说明commit可回退及merge／远端／销毁的不可逆边界；`Blast Radius:`另行说明diff影响域、消费者、相关已知红及代价，明说其余不在本卡范围，未核风险写unknown；测试绿不冒发布。
- **验证（Verification）**：Evidence的Before／After引原内容、输出或失败／通过原ref，没有写未知。每条验证给真实路径与结果；未执行、unavailable和覆盖上限分明，facts空不编GREEN，模拟不冒外部效果。

完成：内容逐项可回源、字段完整；稿件、未验与实际PR分列，缺项保缺口。

先确定唯一PR写入路由。caller明确给出已有路由时沿用；否则，对GitHub remote优先用本机已有`gh` CLI。按已核的remote URL确定host和owner/repo，通过`runtime/interface/run-command.mjs`记录`gh auth status --hostname <host>`，确认活动账号与caller声明一致，不读取或输出token。没有可用的`gh`登录时，只使用caller明确声明、且写前已核实可访问目标仓库及PR写权限的替代路由；不能只因MCP/connector出现在工具列表就选它，也不安装或扩大应用权限。没有已配置可用路由时，保留实际读回并记`PR unavailable`，沿本节退路继续。

使用`gh`时，先完成本节前述`push-task`并读回远端同名分支OID；本地`HEAD`须与该OID一致。然后用`gh pr list --repo <owner/repo> --head <task branch> --base <target branch> --state all --json number,url,state,headRefName,baseRefName,headRefOid,baseRefOid`查找精确repo/head/base的现有PR。只复用唯一的open匹配项；把该项的`number`或`url`明确传给`gh pr view <number-or-URL> --repo <owner/repo> --json number,url,state,headRefName,baseRefName,headRefOid,baseRefOid`。只有读回仍为open、repo/head/base完全匹配，且`headRefOid`等于已读回的远端分支OID时才复用。若读回命令失败、状态变化、字段不符或OID不符，报告具体差异并停止PR路径，不转而新建或合并。存在多个open匹配项，或只有closed匹配项时，也停止并报告具体PR，不猜测或创建重复PR。没有匹配项时，按当前branch/HEAD核pr授权，通过`runtime/interface/run-command.mjs`执行`gh pr create --repo <owner/repo> --head <task branch> --base <target branch> --title <title> --body-file <prepared body>`。正文按本节内容合同生成并读回。保留原始命令、退出码和输出。

GitHub API/MCP返回`Resource not accessible by integration`时，保留原始失败并认定该integration的权限不足；它不说明本机`gh`账号无权，也不构成安装或扩大App权限的理由。已选定的写入路由遇到权限失败后不重试、不切换执行者；按`PR unavailable`处理并继续本节规定的退路。

创建成功后**立即显示真实PR URL**；使用本宿主现有artifact连接能力附到当前聊天，随后读PR/head/base/branch实际状态。`until=pr`只表示同次执行的一个可观察切片：先回URL，再在**同一次执行流**沿已有授权继续合并及剩余收尾，不创建或消费旧close plan/confirmation执行对象。只有第6节规定的最终物理范围确认尚未取得、且合并可能删除源任务分支时，才在合并前暂停；收到答复后沿同一任务流继续。这是唯一一次最终范围确认，不另加普通PR确认。PR需外部审查或合并保护而不能继续时如实报告那个外部条件，不能制造合并成功。

PR合并前读取PR宿主的“合并后自动删除源分支”设置。已开启时，合并会删除具名远端任务分支：先按第6节展示范围并取得那一次最终范围确认，再合并；该答复也覆盖后续清理，不重复询问。已关闭时沿同流继续；若设置无法读取或没有等价字段，不假定关闭，先把“合并可能删除该远端分支”列进第6节范围，在取得同一次确认前不合并。合并后仍读回实际分支状态，已自动删除就不再发起删除。

PR能力不可用/环境不支持时保真实错误，继续可执行的普通五步退路：commit → 归档已交付材料（仅最终范围确认后）→ merge → push → cleanup（仅确认范围内）。如果PR路线已先merge，后续归档在已交付目标分支单独提交/推送，重新按实际HEAD授权；不重做已完成动作，不借五步跳过最终确认。已授权可做动作继续，缺外部条件的路径零重试按本项目规则说明选项，不改换目的地/执行者洗掉失败。

完成：commit、push-task、PR分别有实际结果与原件；真实URL已回传或PR unavailable原因可定位，后续动作没有被内部切片伪装成停等门。

## 5. 合并与目标分支推送

合并前在目标repo重新核目标分支/HEAD、dirty归属、任务HEAD已交付内容和remote。按真实授权record/consume merge，用普通Git或已授权PR合并入口；冲突回原owner处理，图冲突仅交knowledge-graph方法按原件/版本核，不拿两方compose当三方裁定。目标分支有无关dirty时先保范围，不能checkout覆盖或强推。

本节是任务分支交付到目标分支；第1节判断的是目标分支是否需要先同步进任务分支，方向不同、分别读回，不以其中一个合并替代另一个。

读回目标分支确含预期任务提交/内容，再对该分支当前HEAD record/consume push，正常推送目标远端。用真实remote OID与预期HEAD比较，不把本地merge当远端已发布。失败/部分成功分开报告；不force、不回滚已发生事实，不用错误默认值补成功。后续若还有归档提交，重复的是该新提交必要push，不重复原合并或旧测试。完成：merge与push各自可回读，实际目标OID和未交付项明确；尚待最终清理与业务质量仍分别保留。

## 6. 最终归档和清理前一次真实范围确认

取得本节删除确认之前，先做一次恢复答案读回（这是技能读者门，不改 `core/task-close.mjs`／`tools/cli/task-close.mjs`，机器不会替你拒绝）：按本次 close plan 的每一条持久状态变更动作（删除、迁移、清理、外部通知），在 `phases/index.md` 与各 Phase 卡里找到声明该对象的 Phase 卡；多张全读，零张写 `unavailable` 并停该动作。五问齐且有原件才继续；第 5 层（删除持久数据、外部通知、真实迁移）另读隔离演练原件，未演练、「不适用」或「已演练」缺原件都算缺项。缺项只停该动作及其下游依赖，记 `blocked_by`；已完成 commit／PR／push 事实不改写。关闭证据写停止项、`blocked_by`、所读卡与理由；完全不含持久变更的关闭写「不适用」＋理由。五问正文只在活技能模板一处，本节只留指针。本节删除、迁移与外部通知的动作开始时间同样取该动作入口 capture 的 `started_at`；消费晚于动作开始时把它作为 `actionStartedAt` 传入，报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 就停该动作并把两个时刻写进关闭证据。

**归档、删除任务分支/worktree及交付清理前**，caller统一展示：实际交付/PR/图状态与质量限制；待归档的具名材料路径与目标；task-owned worktree路径；本地任务分支；实际存在的同名远端分支及PR合并是否会自动删除它；未知/私有/未交付/packet TTL等具名例外及保管位置；main/existing workspace明确保留。取得一次覆盖该实际范围的真实用户答复，不能把稿件确认、阶段事实、旧建议或当前默认策略当删除确认。

先核具名当前消费者是否必须使用材料的现有路径：能在本次授权范围内安全迁接的reader、技能链接和测试依赖，随归档更新到目标路径并读回；确需原路径且不能同批安全迁接的，逐项写明消费者、用途和保留原因。只读历史引用、immutable证据与图中历史source_file保留原文，不单独构成材料必须原位保留的理由；图更新必须在 Phase 内完成，close 只按第 3 节读核该 Phase 提交里的图；未更新如实说明并回原 Phase/知识 owner，不在归档时补图。父规划材料仍被后续子任务消费时，保留其具体路径和用途，不由子任务归档/移动/删除父/兄弟材料；已安全交付也不等于所有执行侧资料可弃。旧worktree备忘逐件核外置唯一原件保管位置或用户明确可弃范围，本次备忘从创建就经已认证task.appendRecord({dir:"quality/evidence",slug,ext:"md",bytes})外置（底层复用appendRecord），不因目录名当可丢缓存。确认拒绝/缺失时，若因PR合并可能自动删除源任务分支（包括宿主设置未知）而在merge前请求确认，则停该merge以及archive/删除/cleanup；其它场景只停archive/删除/cleanup。已完成commit/merge/push事实不改写，保留实际路径和下一步条件。确认只授权列出的物理范围，不接受质量风险或让incomplete变完成。

归档使用既有 task-close 入口；仅保留前述确需原路径且不能安全迁接的具名例外。普通路线在 task-close 的任务 worktree 内先移动整目录，再把它与交付字节同一提交；`archive` 步骤只读回已交付目标树，不另作归档提交。参数统一 `--key=value`，从真实返回取 plan-ref 与 confirmation-ref，不手造：

```bash
node tools/cli/task-close.mjs prepare --project=<项目> --task=<任务> --spec-source=<源> --spec-archive=<归档>
# 展示 prepare 实际范围，取得本节要求的用户真实答复；confirm 保存该原话
node tools/cli/task-close.mjs confirm --project=<项目> --task=<任务> --plan-ref=<计划原ref> --decision=confirmed --reply-text=<用户原话>
# 仅记录上述真实答复确认的操作；本例不授权 push 或 cleanup
node tools/cli/task-close.mjs manual-close --project=<项目> --task=<任务> --plan-ref=<计划原ref> --confirmation-ref=<确认原ref> --operations='["commit","merge","archive"]'
node tools/cli/task-close.mjs execute --project=<项目> --task=<任务> --plan-ref=<计划原ref> --confirmation-ref=<确认原ref> --until=archive
node tools/cli/task-close.mjs status --project=<项目> --task=<任务> --plan-ref=<计划原ref>
```

execute 后读回输出的 archive 与 merge 事实，并核 `git ls-tree --name-only <实际目标commit> -- <归档路径>`；缺 --confirmation-ref 明确报错，不执行。需要只读材料对账时用 `node tools/cli/check-specs-archive.mjs --task-path=<任务>`（缺省取该任务最近一份 close plan）或追加 `--plan-ref=<计划原ref>`，读回归档完整性、两路推送与图事实，它不写状态。该入口承接现有归档动作及授权核对，不新增计划格式或恢复流程。只有授权缺失才降级为具名人工 `git mv` 步骤说明；授权缺失时只交回待执行命令，不实际移动、不提交、不声明归档完成。获确认后的归档新字节仍核当前 archive/commit 授权并正常 merge/push；不跳过本节最终范围确认。若路径/HEAD/保留需求变化超原确认范围，先重新展示变化并取得新增范围答复；不靠时间或先前机器记录扩大授权。

完成：最终scope和真实答复原ref可读，归档/保留逐项实际结果可定位；拒绝或未答无对应副作用。

收口执行前，`core/task-close.mjs` 从当前任务原件重读两种交付声明：实施声明读 `quality/evidence/gate-results/` 的 gate 原件（实际 argv、退出、输出字节与回执哈希、实施提交 diff、环境指纹），验证声明读同次 gate 退出 0 与捕获回执。gate 红、缺证据、实施字节与捕获时不一致时，关闭以 `DELIVERY_CLAIMS_REJECTED` 拒绝本次收口并在 close 证据区留失败原件；已显示计划、真实答复、授权和原件都不删。

## 7. 安全移除、分支删除与逐项读回

先证明任务交付已在目标分支，工作区是本task-owned、已交付且无未交付或未知独有字节。已合入提交用真实Git ancestry/内容读回；未合入、目标漂移、同名远端包含独有提交时保留并报告，不能强删。读取 `runtime/task/workspace.mjs` 的 `inspectWorktreeCleanup(worktreeRoot)` 分类tracked/untracked、execution_sidecars、ignored_generated、ignored_unknown。**ignored不等于可丢**；graphify-out不在该自动生成白名单内，按knowledge-graph已知创建事实处理具名临时物；未知项逐件保管或在最终确认中明确可弃，未解决就保留该worktree。

复用caller已有认证TaskHandle；独立宿主可用现 `runtime/task/task-handle.mjs` 的 `openTask(absoluteTaskPath, projectName, taskId)`重新打开当前post任务，再由 `openCurrentTaskWorkspace`核真实绑定。不能手工brand或改immutable metadata。main与`workspace_mode=existing`保留，不能因为其路径碰巧叫任务名就删除。删除动作在**worktree之外、已核目标repo cwd**授权/采集，以免删掉正在执行的cwd和原件。

本节要删除的未知、私有或非 Git 字节，删除前引用 §6 的同一读回：先按声明该对象的 Phase 卡读恢复五问，缺项同样只停该删除及下游并记 `blocked_by`，不因「已读」放行，也不把五问正文复制到本节。

删除动作的动作开始时间同取现有 capture 的 `started_at`，消费晚于动作开始时按 §2 传 `actionStartedAt`，报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 即停该删除。

在最终cleanup范围内record/consume后，使用现owner而非新删除器：

```javascript
const removal = createTaskWorktreeRemoval(taskHandle);
const before = await removal.probe();
if (!before.satisfied) await removal.execute();
const after = await removal.probe();
if (!await removal.verify(after)) throw new Error('worktree removal not verified');
```

函数来自已读`runtime/task/workspace.mjs`，实际API需按调用项目现版本窄核。`FORMAL_CLEANUP_UNSAFE`、身份/注册不匹配或未知字节时停止该删除，不扩白名单求绿；existing返回skipped照实保留。执行前后分别读worktree列表、路径是否仍存在、错误和保留例外；仅方法返回不证明物理移除。

worktree确认已移除后，在目标repo按独立cleanup步骤授权，普通`git branch -d -- <实际任务分支>`删除已合入本地任务分支，禁止`-D`。删除同名远端任务分支前用`git ls-remote --heads`核真实存在/OID和已交付范围，再按本次远端删除授权record/consume后普通`git push <remote> --delete <实际任务分支>`；不存在记不存在，不造失败或删除成功。清理授权必须明确覆盖远端同名分支删除；范围不含则保留，不借push授权扩大。不得force/强推、整树丢弃或删除main/existing workspace。

交回caller逐项清单：实施/质量/业务验收/发布的真实状态；代码图、文档图已随 Phase 提交、close 未改动（close 只读核，不更新）；commit/push-task/PR/merge/push；两路推送各自的 branch/HEAD 与 consumed 回执；归档/具名保留；worktree/本地分支/远端同名分支清理；交接「阶段复盘」行：只核该行存在、行内路径以当前 task 根可打开、每条晋升带旧错 path#L 与失败读数；不复述条目、不判晋升对错；每项实际命令/退出/原件及未完成项类别/owner/恢复条件。caller据此保存已有正式事实与stage-handoff，报告实际不可变handoff绝对路径，本方法不另写第二进度对象。动作失败、unknown或skipped保原样，不用总计绿填平。

完成：每项声明都与实际效果及原件对应，本次自建临时物只清具名且确定可再生项；历史raw/review、未知/私有/未交付字节和父材料例外仍可读。真实PR服务、用户选择或外部平台未执行时明确未覆盖。

## 保全来源与迭代

来源权威：[catalog](../catalog.yaml#skills.stage-close)；本便携小卡非权威；单技能副本缺catalog时向来源维护者取登记。
交付内容取backnotprop/pstack的`skills/poteto-mode/playbooks/opening-a-pr.md`，2026-10-14固定研究成员SHA256 `931070f5674e81a191277253d4e02b1c45d091b223f93bf506d3896a428a5967`，commit unknown；只取三项含义，不搬强制ready、提交格式、六段模板、自动盯PR及上游reset/forge策略。

本方法抽取原 verify-code（历史）的授权/安全收口与standard-workflow当前默认安全收口，保build-prd稿件确认不授Git权；主线差异预检按本地用户要求补入，冲突处理复用`skills/resolving-merge-conflicts/SKILL.md`已有方法。原文中的same plan/confirmation仅保其“真实PR先回URL、同流续跑”行为，由当前真实输入和窄工具消费承接，不恢复旧plan/confirmation执行对象。caller的审查点、质量、交接、真实最终选择及阶段正式事实保持原owner；两caller接线由各Phase实施。

修改本方法时读取项目`skills/spec-specify/SKILL.md`的「技能写作规范（WR001）」唯一规范，逐项核任务身份、质量限制、授权/HEAD、目标分支独有改动与同步决策、冲突处理、图只读核、PR、归档、push、worktree/本地远端分支清理和结果读回的保全。方法接收真实项目输入与已有工具能力，不绑定账号/任务绝对路径，不打包第二Git executor；工具不支持保unavailable，回原owner修，不新增控制面。

## 同仓方法依赖

`skills/knowledge-graph/SKILL.md`、`skills/spec-specify/SKILL.md`、`skills/resolving-merge-conflicts/SKILL.md`、`skills/norm-sync/SKILL.md`；按上文实际条件读取，搬运时需同时提供或由调用者提供可读原件。

本次 PR 正文结构来源：mattpocock/skills 固定 commit `b0618bc436ad893b3c5e84e55fba86586d34a404` 的 `skills/engineering/pr/SKILL.md`，2026-10-27 读取固定 URL 全文；只取三段及两条 Merge Danger 字段与简短领域表达，截图偏好不成为硬要求。来源 metadata 保留 show-me、Dex Horthy、Humanlayer 与 https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md。该文件同固定 URL 的 MIT License：Copyright (c) 2026 Matt Pocock；复制或实质采用部分保留版权和许可声明，使用、复制、修改、合并、发布、分发、再许可及出售权限按其 MIT 原文，按原文 AS IS、无担保及责任条件。当前归档是完整 web response；raw Git blob hash 与整包历史归档绑定 unknown，不外推历史包权利。

本次所采用正文的 MIT notice（仅上述固定文件本次采用范围）：

```text
Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
