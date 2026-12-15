---
name: stage-close
description: 阶段已交付且交付面已由最后 Phase 同源审查签字后，只做提交、PR、合并、推送、归档、清理与授权核对；不写内容、不更新文档与图，最终删除前确认一次真实范围。
---

# Stage Closeout

build-code 终末、build-prd、make-decision 及独立宿主共用本方法。反思收口在前，物理交付在后。caller 保留方向与稿件确认、质量裁决、正式 task facts、reflection 和 stage-handoff；本方法只发布已交付字节并读回实际交付结果，不写内容、不更新文档与图，不生成第二套close plan、状态账本、public API 或 Git 执行器。内容修改判前面 Phase 未完成，回原 owner。make-decision 轻档在实施与适用审查完成后触发物理交付；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得。

## 1. 核输入与未完成范围

**报告原件**：复杂任务由 build-code caller 给唯一 final-report 的 ref/sha256，不猜最新文件；路径是 `quality/evidence/build-code/final-report.md`（`tests/contract/p5-report-reconciliation.test.mjs`）。**不要把报告写到 `quality/evidence/close/final-report.md`**——那是 `runtime/task/delivery-claims.mjs` 的收口意图标记，一旦有文件就要八项字段齐备，缺一项即拒绝收口（2026-12-04 实测被卡十几轮）。关闭 reader 逐项读任务与材料、HEAD 身份、各 AC 原档位、未完成项与真实尝试、独立终末原件和失败；缺 ref、错任务或有缺口却声称完成时点名缺口交原 owner，不宣称通过；status 的有限投影不替代此读取，也不是 Git 或清理授权。报告生成时的 BOUND002 pending 可由后置独立原件指同一精确字节闭合，原报告不覆写。

**四类事实表**：final-report 固定四行，表头 `事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）`，按序 `产品行为`、`代码质量`、`实际物理交付`、`实际运行启用`；缺行、乱序、空列或「未取得」无具名 owner 与恢复条件报 `FINAL_REPORT_FACTS_INCOMPLETE`，交报告作者补。安装成功不替产品行为或实际运行启用作证。每条未完成项另核四类之一、证据、owner 与关闭动作或恢复条件；只写「缺材料」按未分诊交原 owner 重写。

**交付面四项**（最后一轮 Phase 的同一份 verdict 由其同源审查者签字）：① 本 Phase 改到的 `AGENTS.md`、`GLOSSARY.md`、`specs/modules/index.md` 与代码图同在该改动提交；② final-report 四类事实随 Phase 更新；③ 本阶段（含上游 stage）的 stage 行与 step evidence 在位，缺则 owner 是该 stage 写主；④ 归档范围精确可读。缺任一项停本次 close，回原 Phase 或上游写主补，不在 close 补。

**写作与路线**：写 PR/交付说明前读 `skills/spec-specify/SKILL.md` 的「技能写作规范（WR001）」唯一正文，缺源记 `unavailable`。收口前读决策记录「级别与路线」，读不到按复杂路线处理并记缺口，不静默降档。四级任务先实际执行 `skills/norm-sync/SKILL.md`：已验证变化在产生它的 Phase 内写入唯一规范/索引并清理对应经验，close 只读回条目、索引与清理结果，未同步就停回原 Phase/owner 补。

**Improvements**：只写未解判断待办。节名用项目/模块名，禁止用任务编号或任务流水；写后读回必须核对节名；历史任务节标「待迁移」，下次写该模块时改模块节名，来源任务留条目括号、不删旧条目；无发现写具名依据（无发现、无新增或没有发现），越界记不可用，不回落工具仓。反思与经验先由 caller 收口。

**caller 提供**：当前 task 身份与外置 task 路径、认证 worktree/目标 repo、当前材料、质量与发现处置原件、真实授权原文/ref、当前分支/HEAD、目标分支/remote、允许写集、PR 状态、交付/归档/保留/清理精确范围；缺工具只停相应动作，不偷偷改用旧 close 控制面。

**工作区与主线**：按 `docs/standard-workflow.md`「当前路线」「stage 结束」与 caller 授权约定，用 `runtime/interface/workspace-check.mjs` 的 `inspectWorkspace({root: targetRepoRoot, target: worktreeRoot, baseline, expectBranch})` 核真实工作区，再读分支/HEAD、remote URL、目标分支状态与 dirty 归属；不在 dirty main 替任务树执行，不 stash 或覆盖未知改动，不从 cwd 猜 task、不伪造 TaskHandle、不改 task.json 求通过。有 remote 时用 `git ls-remote --heads <remote> refs/heads/<target-branch>` 核具名 tip，tracking ref OID 不同就只 fetch 该分支并读回，后续 `<target>` 用核实同 OID 的 ref 或 OID；读不到标 unavailable，不拿旧 ref 冒充。用 `git merge-base`、`git rev-list --left-right --count`、`git log --left-right --oneline` 找双方独有提交，`git diff --name-status <merge-base>..<target>` 只看目标独有路径，结合材料与真实 consumer 判是否影响本任务契约或集成基线；支持时用 `git merge-tree --write-tree` 预演冲突并留退出与冲突路径。不用两端 tip 的 tree diff 冒充一方独有变化，不只按 ahead/behind 计数。确有影响且 worktree 干净时把目标分支普通 merge 进任务分支，按 `skills/resolving-merge-conflicts/SKILL.md` 保留双方行为、跑受影响检查及独立复核；无关变更记独有提交/路径、预演结果与无需同步理由；冲突无法解释或超写集停该 merge 交原 owner。

**旧判据复判**：逐条判「仍适用」「已过时」「本身有缺陷」，写依据原件与一句理由。判「仍适用」必须当场故意打破一次：在任务库外临时副本取基线输出，删掉或改坏该判据所引的一条通过证据，证明破坏后输出新增点名该件的句子、恢复后与基线逐字节相同；只写「重跑仍绿」或读数面对该件不敏感都不算，做不出来记未取得并写谁补、补到什么算有效。另两种只点名缺口、owner 与恢复条件，不回改旧材料或锚点。

**前置任务联合复验（通用段）**：按当前任务收口材料声明的实际依赖，逐项复验前置的最终报告与独立判词，不重做前置、不改历史原件。每项五格：报告值／独立判词值／结论（`pass`／`incomplete`／`fail`／`unavailable` 四值之一）／原件指针／真实入口读数（命令、cwd、退出与原始输出，或能重放的只读读数）；每个前置任务另起一行总结论。任一项未过，停该项相关结论，写清「下游失效范围」与「修复 owner」；没有 owner 的未过项按未处置算，不拿其它项通过顶替。入口不可用记 `unavailable` 与恢复条件，不拿摘要顶替。名单只写当前任务收口材料。

**合并后复跑**：在最终版本上跑前四任务自己声明过的同一批检查，argv 与参数逐字照原声明；每条写命令、对象、cwd、最终提交号、退出码与用来判定的那一行（退出码不足以判定）。缺被忽略或已归档输入写「因缺输入跳过」并写缺什么、谁补；单卡绿不等于集成绿，既有红原样保留、不冲抵，差集非空或读数不一致就点名，不判整版通过。

实现、质量/验收、发布、Git 交付、物理清理各自说明；有效 finding 按 caller 合同处置，无法修复/未验证保持 incomplete，并逐条给类别、证据、owner、关闭动作或恢复条件。类别只是路由，不改档位、不放宽 AC；不自行 accepted_risk，也不把质量缺失单独当停止安全交付的许可证门。
完成：每个待执行动作有当前身份、实际目标、已授权范围或具体缺口，未完成质量/保留材料可定位。

## 2. 逐动作核授权，复用现有record/consume

build-prd 最终稿确认只批准内容，**不授权 commit/push/merge/archive/cleanup**；先查是否另有对应动作或范围的真实授权。build-code 已有任务授权持续覆盖范围内必要 commit/push/merge，不因阶段/新会话/HEAD 变化重复提问。授权未含新增动作、目标或范围时只停该动作并向执行主会话说明所缺决定，其余安全工作继续；审查结果、fixture 回复与机器默认值不能冒用户授权。

每次实际 Git 动作前，在**将执行该动作的仓库 cwd** 重新读 branch/HEAD，核授权原文/ref 与本次路径/远端范围，随后经已认证 TaskHandle 同进程调用已有 `runtime/interface/git-authorize.mjs`，使 task evidence 预算与真实 cwd 一起承接；不 process.chdir、不父进程 check 后 spawn 绕写：

```js
const task = openTask(taskRoot, { projectName, taskId });
const grant = await task.recordGitAuthorization({ cwd, operation, confirmationRef: userSourceRef, phase });
await task.consumeGitAuthorization({ cwd, operation, stepId: actualStepId, authorizationRef: grant.path, phase });
```

openTask 从已定位包的 `runtime/task/task-handle.mjs` 导入，taskRoot/projectName/taskId 来自当前认证材料。授权目录由 handle 绑定当前 task 外置 `quality/evidence/git-authorizations`，在可能删除的 worktree 之外。authorizationRef 用 record 实际返回的 grant.path，不猜名字；同一次步骤消费其唯一 step-id。动作只有 commit/push/merge/pr/archive/cleanup 六类，push-task 仍是 push 的具名步骤，不造新 operation。

**动作已开始才补授权**：`consumeGitAuthorization` 另接可选 `actionStartedAt`（ISO 字符串），取该动作入口用 `captureCommand` 写进 capture 回执的 `started_at`，不新增 capture 字段或时间账本。正常先 consume 再动作不传。动作已真正开始时把该 `started_at` 原样传入：报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 即拒绝，把 code、grant 路径、`created_at`、`action_started_at` 写进关闭证据后停该动作，不把已发生的动作说成没发生；合法消费只多一个 `action_started_at` 字段。没有动作开始记录时写「无法判定动作先做」记 `unverified`，不猜时间，也不拿消费时刻冒充动作开始时间。

普通非 scoped 授权绑当前 branch/HEAD，消费旧 HEAD 必须失败；HEAD/分支变化后授权仍覆盖时自动重新 record/consume，不问用户，不改原 grant、不把新 HEAD 写回旧件。只在 **build-code 的 commit** 同传 `phase: "build-code"`，其它 stage、旧无 phase 记录和 push/merge/pr 仍严格匹配原 HEAD。混合/不明记录用准确 authorization-ref，不凭最新文件名选择。

动作命令用已有 `runtime/interface/run-command.mjs` 的 `captureCommand({cwd, recordDir, slug, argv, timeoutMs})` 或 caller 现有公共 capture 路径保存真实 argv/cwd/exit/signal/超时取消/output_ref；优先 argv，外置 recordDir 在 worktree 清理后仍可读。每次失败保原件，不填 exit0，不复制 raw 镜像。
完成：实际动作前授权范围、人读来源、当时 branch/HEAD 和 consume 原件能对应；拒绝时没有发生该动作。

## 3. 只读核交付面（不写）

第 1 节四项由最后 Phase 同源审查者在同一份 verdict 签字，本节只读核、不在提交前更新文档、图或规范：`AGENTS.md`／`GLOSSARY.md`／模块索引／代码图必须在产生改动的 Phase 内完成并随该 Phase 提交；从该 Phase 的真实提交读回图路径字节、本次增量、真实 diff 与原件，不以 exit 0、旧图或缓存代替。图增量不在该提交或与交付字节不一致时停本次提交，回原 Phase/知识 owner 补；close 不跑代码图、不写回执、不新设 phase-graph、不写每工作树图副本。图的「非源码已知改动」只读回精确路径与文件数，图外越界仍按功能写集核；语义 cache 递归 namespace 按真实 allowlist 只读核，machine/未知 ignored 不盲目 stage 或删除；知识 owner 在 Phase 内列本次创建且具名可再生的临时物与清理结果，close 只读回，不把整个 graphify-out 视为缓存。close 步骤只保留 commit、push-task、pr、merge、archive、push、cleanup；任何内容修改即判前面 Phase 未完成。图事实不是质量 pass。

### AGENTS.md 十节维护检查点

提交前只读核 `AGENTS.md` 本身没变旧：逐节给状态并留证据，缺记录不得进入第 4 节；不更新节内容、不新增 steps.json 步骤、不另写检查器。

**输入**：`<merge-base>` 取 `git merge-base <target> <task>`，对照提交前任务分支 HEAD；改动清单＝`git diff --name-only <merge-base>..HEAD` **加上** `git status --porcelain`（含未跟踪，只看 HEAD 会漏本轮改动）。十节清单以 `skills/stage-close/templates/AGENTS.md` 的十个二级标题为唯一来源；`AGENTS.md` 用另一套标题时按开头「模板名 ↔ 实际标题」对照行找节。模板打不开：目标 repo 装了本技能却缺 `templates/AGENTS.md` 按缺件拒绝提交；宿主从包外提供、目标项目未采用十节模板时十行写 `不适用` 并写来源、谁决定采用与恢复条件。模板与对照行或节名对不上时停本节交模板 owner，不改清单或表。

**触发只定深度**：改动清单命中 `AGENTS.md`、`CLAUDE.md`、其链接的本地目标或任一域五列表时逐节查到底；没命中也要写十行，但状态不能默认 `未变`，`未变` 的证据必须是该节内容面的读数（读了哪份原件的哪一句、或哪条命令点名了什么），不是整文件退出码。

表内 `<该节标题>` 指该节在 `AGENTS.md` 的实际标题，按对照行取、没有时用模板名。**先跑 `node tools/cli/verify-structure.mjs`**，留 cwd、退出码与点名行；锚可达只认它的 `ORACLE-AGENTS-LINK` 结果（非 0 按点名文件与链接归属失败到节）。它只覆盖无空格内联链接与 `.md` 锚，其余链接人读、读不了记「未覆盖＋owner」，命令跑不了写「未跑＋原因＋owner」、不写「通过」；整文件退出 0 不是分节证据。

| 节 | 机器可判（节内信号） | 人读对象 | owner |
| --- | --- | --- | --- |
| 项目是什么 | 节标题在；节内链接与锚可达 | 定位段与 `README.md`、`CONSTITUTION.md` 一致 | 规范索引维护者 |
| 架构规则 | 节标题在；节内链接可达 | 对照 `specs/backend/architecture.md` **五条**规则 | 规范索引维护者 |
| 目录与核心模块 | 节标题在；点名路径 `test -e` 退 0；核心模块表每行路径同 | 每行「真实调用方」`git grep -n '<符号>' -- runtime tools workflows` 仍有生产命中 | 模块 owner |
| 从业务问题查模块 | 节标题在；`skills/knowledge-graph/SKILL.md` 锚可达 | 输入输出卡名与当前查询协议一致 | knowledge-graph owner |
| 路由表 | 节标题在；表内链接 `test -e` 退 0 | 每条实质源入口与读取时机仍对；新增或退役域同批改检查器域名单 | 规范索引维护者 |
| 新功能怎么做 | 节标题在；节内链接可达 | 步骤顺序与当前 build-code 步骤一致 | 流程 owner |
| 旧功能怎么改 | 节标题在；节内链接可达 | 先查四件与当前依赖查询方法一致 | 流程 owner |
| 铁律 | 节标题在；`kr-evid-001`、`kr-done-001` 锚可达；`kr-evid-001` ≥2 处、`kr-done-001` ≥1 处 | 条文与 `specs/acceptance/` 正文一致 | 验收域 owner |
| 干活规矩与停机 | 节标题在；分诊表由 `npx --no-install vitest run tests/contract/auto-recovery.test.mjs` 退 0 守住 | 三分类与四类分诊表一致；测试跑不了写未跑与原因再人读 | 规范索引维护者 |
| 沟通与更细文档 | 节标题在；节内链接可达 | 指针与 `GLOSSARY.md`、说话方式规范一致 | 沟通规范 owner |

**词表清理读回**（最终 Phase 交来实际清理原件时）：删除项证已无引用；合并项保主词且活引用已改；废弃项仍有历史读者并指向替代；错层且仍有用的内容已移回原模块。逐项核 before/after、理由、日期、状态、负责人与核对范围；无适用对象也写范围与理由。缺项或只写「已核对」退回原写主，close 不补写。

**记录**：`quality/evidence/close/agents-md-check.md`（相对任务根；不要落到 `quality/evidence/close/final-report.md`，那是收口意图标记）。四段：①头——任务、分支、HEAD、`<merge-base>`、三条命令的 cwd／退出码／点名行、十节对账（记录行数＝模板二级标题数）；②十行表——列固定 `节｜状态｜证据｜owner`，状态只用 `未变`／`已更新`／`不适用` 三词（`未变` 写「已核未变」＋该节内容面读数或原件指针；`已更新` 写改了哪句、依据原件路径与行位；`不适用` 写为什么没有这一节、谁补；命中触发的节与本仓采用模板却缺某节都不许写 `不适用`）；③失败与未决——命中失败信号逐条写节、原句、owner、停在哪一步；④结论一行——可提交或拒绝提交＋缺口；记录 owner 是本次写记录的执行者。主会话收口读者读 ②③④ 判能否进 §4。

**失败信号五条**：① 该更新未更新（命中原件而该节过期、或采用模板却缺节仍写 `未变`；命中但核过仍准确的 `未变` 允许，证据写命中哪件、为何不用改）；② 只写「已检查」没有证据；③ 链接或锚断——`verify-structure` 非 0 且点名锚点不可达仍写 `未变`；④ 同一事实两处说法不一致——AGENTS 摘要与它指的原件冲突且两处都留着不改；⑤ 把「没变化」写成「已通过」——状态词超出三态，或拿整文件退出码 0 代替该节判断。

**漂移即停**：命中且该改的节，停本次提交，把节、原句、owner 与停在哪一步写进「失败与未决」，回原 Phase 或节 owner 改完重核后写本次状态；close 不改内容。

完成：十行齐、状态在三态内、每行有该节内容面证据，命中失败信号的有节、原句与 owner；记录只证明这次逐节查过，不是质量通过。

## 4. 提交、推送任务分支与PR

**AGENTS.md 记录是提交前置**：本节第一动作是读 `quality/evidence/close/agents-md-check.md` 与第 3 节检查点，再谈 stage。文件不存在、十行不齐、状态词不在三态内、第 3 节三条前置命令任一非零而记录没把该失败写进「失败与未决」并给 owner，或任一行命中五条失败信号，就**停止本次提交**（不 stage、不 commit），缺口写回该记录交记录 owner。记录头的任务、HEAD、`<merge-base>` 与本次收尾不一致按「文件不存在」处理。这是技能读者门，机器不会替你拒绝（同第 6 节恢复答案读回），判定要落到节名与原句。已发生的动作不改写，只停本次提交。

**提交先行（用户 2026-11-26 要求，硬序）**：进入推送、PR、合并前，**所有**交付字节必须在任务分支提交完毕——代码、材料、归档移动（`archive_before_commit` 时的归档提交）、Phase 内产出的知识图 payload 一并落盘（close 不更新图），`git status --porcelain` 为空。本方法**不允许**在计划建好之前手工 `git push`：远端相对计划记录的 `remote_task_head` 会漂移，`push-task` 步骤将以 `REMOTE_TASK_DRIFT` 拒绝，计划失效且归档提交已发生、无法干净重放。推送只经本节及第 2 节授权的计划内 `push-task` 步骤执行，每次记录 consumed 原件。固定次序：**提交齐（含归档与 Phase 内图）→ push-task → PR → merge → 目标分支 push → cleanup**；提交齐之前的推送按流程偏差在原会话如实记录，不以「先推一下试试」绕过。

对照当前材料、真实 diff 和允许写集按具名路径 stage，再读回索引。提交授权 record/consume 后执行普通 commit；无改动保真实 no-change 原因，不造空提交冒实施。读回 commit/tree、branch/HEAD 与 clean 状态；提交后任何新字节回本步骤核，图变化必须已在 Phase 内提交。

无 PR 的普通路线在提交后、合并前单独推送任务分支：任务分支与目标分支各用自身 branch/HEAD 经 `runtime/interface/git-authorize.mjs` record/consume，各留 consumed 回执；不把目标推送授权冒充任务分支发布，也不重复已成功的第一次推送。

交付说明只在真正执行关闭的阶段生成。据真实 task/spec、已验 AC 与未验项、base 到 task HEAD 提交/diff、facts 及测试原 ref 成稿。

- **Default**：普通 PR 正文读当前 task 的 `spec.md`；未传 `delivery.pr` 或 body 时复用 close owner 的 `buildDefaultPrDescription`；来源、helper 或环境 probe 缺失/不可读写明缺口，不编内容或宣称已生成。默认稿同按下列合同读回补缺。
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

本地标题规则：`type(scope): summary`；type 取 feat、fix、docs、test、chore、refactor，scope 取真实模块或任务短名，summary 用 GLOSSARY.md 领域语言。`update stuff`、changes、misc 等标题不合格，交 producer 重写。不写前言，正文简短；缺 Before/After 或 Merge Danger、字段跑到该段之外同样报 `PR_DESCRIPTION_INCOMPLETE`。标题与拒绝规则是本地补充，不归因上游。

两问合同：`Change Path:`／`Recovery:` 只在 final-report 存在时生效——默认稿从 final-report 同名两行读取并写进 `## Summary` 末尾；显式稿必须复用同一对答案且与 final-report 两行逐字相同（不另造第二份、不新增 PR 第四段；JSON 报告取顶层 `change_path`／`recovery` 两键）。缺任一、空值、占位词或与报告不同文报 `PR_DESCRIPTION_INCOMPLETE`，默认稿取不到来源时以具名 `PR_DESCRIPTION_INCOMPLETE: no change-path source` 失败，不写模板。校验只在 close plan 生成时执行，旧 plan 执行期不重跑。

- **Environment**：支持时默认 PR，仅明确 `enabled: false` 主动退出；不支持保原因与描述退 commit。旧 stored plan 缺 pr 沿旧序兼容；生成描述不证明 push、PR 或读回，动作沿第 2 节授权。

三段承载：**范围**写关键变化和故意不做什么，title 来自真实任务与提交语义；**影响面**的 `Door:` 说明 commit 可回退及 merge／远端／销毁的不可逆边界，`Blast Radius:` 写 diff 影响域、消费者、相关已知红及代价，未核风险写 unknown，测试绿不冒发布；**验证**的 Before／After 引原内容、输出或失败／通过原 ref 与真实路径，未执行、unavailable 与覆盖上限分明，facts 空不编 GREEN。完成：内容逐项可回源、字段完整；稿件、未验与实际 PR 分列，缺项保缺口。

先确定唯一 PR 写入路由：caller 明确给出已有路由时沿用；否则对 GitHub remote 优先用本机已有 `gh` CLI，按已核 remote URL 确定 host 和 owner/repo，通过 `runtime/interface/run-command.mjs` 记录 `gh auth status --hostname <host>`，确认活动账号与 caller 声明一致，不读取或输出 token。没有可用 `gh` 登录时只用 caller 明确声明、且写前已核实可访问目标仓库及 PR 写权限的替代路由；不能只因 MCP/connector 在工具列表就选它，也不安装或扩大应用权限。没有已配置可用路由时保留实际读回并记 `PR unavailable`，沿本节退路继续。

使用 `gh` 时先完成 `push-task` 并读回远端同名分支 OID，本地 `HEAD` 须与该 OID 一致。然后用 `gh pr list --repo <owner/repo> --head <task branch> --base <target branch> --state all --json number,url,state,headRefName,baseRefName,headRefOid,baseRefOid` 查找精确 repo/head/base 的现有 PR。只复用唯一的open匹配项，把该项 `number` 或 `url` 明确传给 `gh pr view <number-or-URL> --repo <owner/repo> --json number,url,state,headRefName,baseRefName,headRefOid,baseRefOid`，只有读回仍为 open、repo/head/base 完全匹配且 `headRefOid` 等于已读回远端分支 OID 时才复用。若读回命令失败、状态变化、字段不符或OID不符，报告具体差异并停止PR路径，不转而新建或合并。存在多个open匹配项，或只有closed匹配项时，也停止并报告具体PR，不猜测或创建重复PR。没有匹配项时按当前 branch/HEAD 核 pr 授权，通过 `runtime/interface/run-command.mjs` 执行 `gh pr create --repo <owner/repo> --head <task branch> --base <target branch> --title <title> --body-file <prepared body>`，正文按本节合同生成并读回，保留原始命令、退出码和输出。

GitHub API/MCP 返回 `Resource not accessible by integration` 时保留原始失败并认定该 integration 权限不足；它不说明本机 `gh` 账号无权，也不构成安装或扩大 App 权限的理由。已选定的写入路由遇权限失败后不重试、不切换执行者，按 `PR unavailable` 处理并继续本节退路。

创建成功后**立即显示真实 PR URL** 并按宿主现有 artifact 连接能力附到当前聊天，随后读 PR/head/base/branch 实际状态。`until=pr` 只表示同次执行的一个可观察切片：先回 URL，再在**同一次执行流**沿已有授权继续合并及剩余收尾，不创建或消费旧 close plan/confirmation 执行对象。只有第 6 节最终物理范围确认尚未取得、且合并可能删除源任务分支时，才在合并前暂停；收到答复后沿同一任务流继续。这是唯一一次最终范围确认，不另加普通 PR 确认。PR 需外部审查或合并保护而不能继续时如实报告那个外部条件，不能制造合并成功。

PR 合并前读 PR 宿主的「合并后自动删除源分支」设置：已开启时合并会删除具名远端任务分支，先按第 6 节展示范围并取得那次确认再合并，该答复覆盖后续清理；已关闭时沿同流继续；设置读不到或没有等价字段时不假定关闭，先把「合并可能删除该远端分支」列进第 6 节范围，取得确认前不合并。合并后仍读回实际分支状态，已自动删除就不再发起删除。

PR 能力不可用/环境不支持时保真实错误，继续普通五步退路：commit → 归档已交付材料（仅最终范围确认后）→ merge → push → cleanup（仅确认范围内）。PR 路线已先 merge 的，后续归档在已交付目标分支单独提交/推送，重新按实际 HEAD 授权；不重做已完成动作，不借五步跳过最终确认。已授权可做动作继续，缺外部条件的路径零重试并按本项目规则说明选项，不改换目的地/执行者洗掉失败。
完成：commit、push-task、PR 分别有实际结果与原件；真实 URL 已回传或 PR unavailable 原因可定位，后续动作没有被内部切片伪装成停等门。

## 5. 合并与目标分支推送

合并前在目标 repo 重新核目标分支/HEAD、dirty 归属、任务 HEAD 已交付内容和 remote。按真实授权 record/consume merge，用普通 Git 或已授权 PR 合并入口；冲突回原 owner，图冲突只交 knowledge-graph 按原件/版本核，不拿两方 compose 当三方裁定；目标分支无关 dirty 先保范围，不能 checkout 覆盖或强推。本节是任务分支交付到目标分支，第 1 节判目标分支是否需先同步进任务分支，分别读回、不以一个合并替代另一个。

读回目标分支确含预期任务提交/内容，再对该分支当前 HEAD record/consume push 到目标远端；用真实 remote OID 与预期 HEAD 比较，不把本地 merge 当远端已发布。失败/部分成功分开报告；不 force、不回滚已发生事实、不用错误默认值补成功。后续归档提交只重复该新提交必要 push，不重复原合并或旧测试。完成：merge 与 push 各自可回读，实际目标 OID 和未交付项明确；最终清理与业务质量仍分别保留。

## 6. 最终归档和清理前一次真实范围确认

取得删除确认前先做一次恢复答案读回（技能读者门，不改 `core/task-close.mjs`／`tools/cli/task-close.mjs`）：按本次 close plan 的每一条持久状态变更动作（删除、迁移、清理、外部通知），在 `phases/index.md` 与各 Phase 卡找到声明该对象的 Phase 卡；多张全读，零张写 `unavailable` 并停该动作。五问齐且有原件才继续；第 5 层（删除持久数据、外部通知、真实迁移）另读隔离演练原件，未演练、「不适用」或「已演练」缺原件都算缺项。缺项只停该动作及下游依赖，记 `blocked_by`；关闭证据写停止项、`blocked_by`、所读卡与理由；不含持久变更的关闭写「不适用」＋理由。五问正文只在活技能模板一处，本节只留指针。本节动作的开始时间同取该动作入口 capture 的 `started_at`，消费晚于动作开始时按 §2 传 `actionStartedAt`，报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 就停该动作并把两个时刻写进关闭证据。

**归档、删除任务分支/worktree 及交付清理前**，caller 统一展示并取得一次覆盖该实际范围的真实用户答复（稿件确认、阶段事实、旧建议、当前默认策略都不算）：实际交付/PR/图状态与质量限制；待归档具名材料路径与目标；task-owned worktree 路径；本地任务分支；实际存在的同名远端分支及 PR 合并是否自动删除它；未知/私有/未交付/packet TTL 等具名例外及保管位置；main/existing workspace 明确保留。

先核具名当前消费者是否必须用材料现有路径：能在授权内安全迁接的 reader、技能链接与测试依赖随归档更新到目标路径并读回；确需原路径且不能同批迁接的逐项写消费者、用途与保留原因。只读历史引用、immutable 证据与图中历史 source_file 保留原文，不单独构成原位保留理由；图更新必须在 Phase 内完成，close 只按第 3 节读核，不在归档时补图。父材料仍被后续子任务消费时保留其路径与用途，不由子任务归档/移动/删除；已安全交付也不等于所有执行侧资料可弃。旧 worktree 备忘逐件核外置唯一原件保管位置或用户明确可弃范围，本次备忘经已认证 task.appendRecord({dir:"quality/evidence",slug,ext:"md",bytes}) 外置，不因目录名当可丢缓存。确认拒绝/缺失时，若因 PR 合并可能自动删除源任务分支（含宿主设置未知）而在 merge 前请求确认，则停该 merge 及 archive/删除/cleanup；其它场景只停 archive/删除/cleanup。已完成 commit/merge/push 事实不改写，保留实际路径与下一步条件；确认只授权列出的物理范围，不接受质量风险或让 incomplete 变完成。

归档用既有 task-close 入口，只保留前述确需原路径的具名例外；普通路线在 task worktree 内先移动整目录，再与交付字节同一提交，`archive` 步骤只读回已交付目标树。参数统一 `--key=value`，从真实返回取 plan-ref 与 confirmation-ref，不手造：

```bash
node tools/cli/task-close.mjs prepare --project=<项目> --task=<任务> --spec-source=<源> --spec-archive=<归档>
# 展示 prepare 实际范围，取得本节要求的用户真实答复；confirm 保存该原话
node tools/cli/task-close.mjs confirm --project=<项目> --task=<任务> --plan-ref=<计划原ref> --decision=confirmed --reply-text=<用户原话>
# 仅记录上述真实答复确认的操作；本例不授权 push 或 cleanup
node tools/cli/task-close.mjs manual-close --project=<项目> --task=<任务> --plan-ref=<计划原ref> --confirmation-ref=<确认原ref> --operations='["commit","merge","archive"]'
node tools/cli/task-close.mjs execute --project=<项目> --task=<任务> --plan-ref=<计划原ref> --confirmation-ref=<确认原ref> --until=archive
node tools/cli/task-close.mjs status --project=<项目> --task=<任务> --plan-ref=<计划原ref>
```

build-code 的 `final_report_ref` 不在 CLI 选项内：prepare 改用 `core/task-close.mjs` 的 `prepareDeliveryClosePlan({taskDir, delivery: {remote, target_branch, spec_source_path, spec_archive_path, final_report_ref}})`，其后的 confirm、manual-close、execute 仍按上表 CLI 跑。

execute 后读回输出的 archive 与 merge 事实，并核 `git ls-tree --name-only <实际目标commit> -- <归档路径>`；缺 --confirmation-ref 明确报错，不执行。只读材料对账用 `node tools/cli/check-specs-archive.mjs --task-path=<任务>`（缺省取该任务最近一份 close plan）或加 `--plan-ref=<计划原ref>`，读回归档完整性、两路推送与图事实，它不写状态。该入口承接归档动作与授权核对，不新增计划格式或恢复流程。只有授权缺失才降级为具名人工 `git mv` 步骤说明：只交回待执行命令，不实际移动、不提交、不声明归档完成。归档新字节仍核当前 archive/commit 授权并正常 merge/push；路径/HEAD/保留需求超出原确认范围时重新展示并取得新增答复，不靠时间或机器记录扩大授权。

完成：最终 scope 与真实答复原 ref 可读，归档/保留逐项结果可定位；拒绝或未答无对应副作用。

`core/task-close.mjs` 收口前重读两种交付声明：实施声明读 `quality/evidence/gate-results/` 的 gate 原件（argv、退出、输出字节与回执哈希、实施提交 diff、环境指纹），验证声明读同次 gate 退出 0 与捕获回执。gate 红、缺证据或实施字节与捕获时不一致时以 `DELIVERY_CLAIMS_REJECTED` 拒绝，留失败原件；计划、真实答复、授权和原件都不删。

## 7. 安全移除、分支删除与逐项读回

先证明任务交付已在目标分支，工作区是本 task-owned、已交付且无未交付或未知独有字节。已合入提交用真实 Git ancestry/内容读回；未合入、目标漂移、同名远端含独有提交时保留并报告，不能强删。读取 `runtime/task/workspace.mjs` 的 `inspectWorktreeCleanup(worktreeRoot)` 分类 tracked/untracked、execution_sidecars、ignored_generated、ignored_unknown。**ignored 不等于可丢**；graphify-out 不在该自动生成白名单内，按 knowledge-graph 已知创建事实处理具名临时物；未知项逐件保管或在最终确认中明确可弃，未解决就保留该 worktree。

复用 caller 已有认证 TaskHandle；独立宿主可用现 `runtime/task/task-handle.mjs` 的 `openTask(absoluteTaskPath, projectName, taskId)` 重新打开当前 post 任务，再由 `openCurrentTaskWorkspace` 核真实绑定。不能手工 brand 或改 immutable metadata。main 与 `workspace_mode=existing` 保留，不能因路径碰巧叫任务名就删除。删除动作在**worktree 之外、已核目标 repo cwd** 授权/采集，以免删掉正在执行的 cwd 和原件。

本节要删除的未知、私有或非 Git 字节，删除前引用 §6 的同一读回：先按声明该对象的 Phase 卡读恢复五问，缺项同样只停该删除及下游并记 `blocked_by`，不因「已读」放行，也不把五问正文复制到本节。删除动作的开始时间同取现有 capture 的 `started_at`，消费晚于动作开始时按 §2 传 `actionStartedAt`，报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 即停该删除。

在最终 cleanup 范围内 record/consume 后，使用现 owner 而非新删除器：

```javascript
const removal = createTaskWorktreeRemoval(taskHandle);
const before = await removal.probe();
if (!before.satisfied) await removal.execute();
const after = await removal.probe();
if (!await removal.verify(after)) throw new Error('worktree removal not verified');
```

函数来自已读 `runtime/task/workspace.mjs`，实际 API 按调用项目现版本窄核。`FORMAL_CLEANUP_UNSAFE`、身份/注册不匹配或未知字节时停止该删除，不扩白名单求绿；existing 返回 skipped 照实保留。执行前后分别读 worktree 列表、路径是否仍存在、错误和保留例外；仅方法返回不证明物理移除。

worktree 确认已移除后，在目标 repo 按独立 cleanup 步骤授权，普通 `git branch -d -- <实际任务分支>` 删除已合入本地任务分支，禁止 `-D`。删除同名远端任务分支前用 `git ls-remote --heads` 核真实存在/OID 和已交付范围，再按本次远端删除授权 record/consume 后普通 `git push <remote> --delete <实际任务分支>`；不存在记不存在，不造失败或删除成功。清理授权必须明确覆盖远端同名分支删除；范围不含则保留，不借 push 授权扩大。不得 force/强推、整树丢弃或删除 main/existing workspace。

交回 caller 逐项清单：实施/质量/业务验收/发布的真实状态；图已随 Phase 提交、close 未改动；commit/push-task/PR/merge/push；两路推送各自的 branch/HEAD 与 consumed 回执；归档/具名保留；worktree/本地分支/远端同名分支清理；交接「阶段复盘」行只核存在、行内路径以当前 task 根可打开、每条晋升带旧错 path#L 与失败读数，不复述条目、不判晋升对错；每项实际命令/退出/原件及未完成项类别/owner/恢复条件。caller 据此保存正式事实与 stage-handoff，报告不可变 handoff 绝对路径，本方法不另写第二进度对象；失败、unknown 或 skipped 保原样，不用总计绿填平。

完成：每项声明都与实际效果及原件对应，本次自建临时物只清具名且确定可再生项；历史 raw/review、未知/私有/未交付字节和父材料例外仍可读。真实 PR 服务、用户选择或外部平台未执行时明确未覆盖。

## 同仓方法依赖

`skills/knowledge-graph/SKILL.md`、`skills/spec-specify/SKILL.md`、`skills/resolving-merge-conflicts/SKILL.md`、`skills/norm-sync/SKILL.md`；按上文实际条件读取，搬运时需同时提供或由调用者提供可读原件。

## 保全来源与迭代

来源权威：[catalog](../catalog.yaml#skills.stage-close)；本便携小卡非权威；单技能副本缺 catalog 时向来源维护者取登记。

交付内容取 backnotprop/pstack 的 `skills/poteto-mode/playbooks/opening-a-pr.md`，2026-10-14 固定研究成员 SHA256 `931070f5674e81a191277253d4e02b1c45d091b223f93bf506d3896a428a5967`，commit unknown；只取三项含义，不搬强制 ready、提交格式、六段模板、自动盯 PR 及上游 reset/forge 策略。本方法抽取原 verify-code（历史）的授权/安全收口与 standard-workflow 当前默认安全收口，保 build-prd 稿件确认不授 Git 权；主线差异预检按本地用户要求补入，冲突处理复用 resolving-merge-conflicts。原文中的 same plan/confirmation 仅保「真实 PR 先回 URL、同流续跑」行为，由当前真实输入和窄工具消费承接，不恢复旧 plan/confirmation 执行对象；caller 的审查点、质量、交接与阶段正式事实保持原 owner，两 caller 接线由各 Phase 实施。

修改本方法时读项目 `skills/spec-specify/SKILL.md`「技能写作规范（WR001）」唯一规范，逐项核任务身份、质量限制、授权/HEAD、目标分支独有改动与同步决策、冲突处理、图只读核、PR、归档、push、worktree/本地远端分支清理和结果读回的保全。方法只接收真实项目输入与已有工具能力，不绑账号或任务绝对路径，不打包第二 Git executor，不新增控制面；工具不支持保 unavailable，回原 owner 修。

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
