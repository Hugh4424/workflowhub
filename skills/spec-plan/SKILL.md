---
name: spec-plan
description: Author implementation design in spec.md and independent Phase files for post-cohort build-plan.
---

# Spec Plan

读者：build-plan 的工程设计与 Phase 作者；读完要能定位本文件的责任、写作动作、来源与失败边界。

## 全局设计与索引就绪后作者做什么？

本技能独立承担完整产物时，作者在交最终件前实际执行
`skills/wh-review/SKILL.md#author-review-dispatch`，以 `materials.unit=spec-plan`、`stage=build-plan` 选择本作者的单元。
合同为 `skills/wh-review/contracts/build-plan.md 的整体计划单元分支`；输入是完整 `{spec, phase_authorities, phase_index}` 对象；spec 是当前完整正文，Phase map 每路径为本次完整卡正文，index 为纯指针正文，另给所属意图、确认决定、原始来源及真实代码上下文。
作者先按共用步骤同批发出审查，再逐来源打开原件、修复并交六项摘要，
主会话只收件；不可用与未覆盖照实披露，字段齐备、自查或阶段审查均不替单元审。
本技能仅为所属单元提供写法／局部增量时，交原作者随同一对象审查，不递归新开周期。
本次实际产物及调用身份须与共用映射相符，不能改名 phase-maker 审完整规格或整套计划。

## Post-cohort authoring contract

写全局实现设计、Phase 或 index 前，先读取 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
再读 `skills/spec-specify/SKILL.md` 的 Q01–Q13 唯一正文，然后执行以下写作动作。
消费者是计划作者与下游实施、独立验收读者；缺源如实 `unavailable`，不复制规范。

Write one global implementation design in `spec.md`, then one independent Phase delta file per Phase, each pointing back to that global goal.

Read the confirmed `decision-log.md`, current `spec.md`, and verified current code facts. `spec.md` owns the global product contract **and implementation design**: code anchors, chosen solution, interfaces, global file boundary, dependency graph, source → FR → AC → Phase → oracle trace, risks, rollback, and testing strategy. Extend its implementation design section in place; preserve its product narrative and acceptance criteria.

This skill is the sole Phase engineering author. Write one independent `phases/P<n>-<结果短名>.md` file per Phase using `templates/phase-template.md`. Choose an independently deliverable and verifiable outcome, not a module count; explain any split beyond the work packages in the global spec. Historical bare `P<n>.md` files remain read-only compatible input. A Phase contains only its implementation delta and a stable pointer to the global goal in `spec.md`, not a copy of the global design or another Phase.

A superseded full-text body does not stay in this file either; the superseded text is carried by git and the existing archives, not by rewriting the live file in place. This skill also renders the pure pointer index after authoring the independent Phases; use the index method below. No post-cohort `plan.md` or `tasks.md` writer exists; pre-cohort and archived files are read-only.

Each Phase owns a reader-facing outcome, an executable human-readable contract, removable reference material, exact write set, dependency, test design and oracle, coverage limit, STOP condition, done evidence, and rollback. Every Phase also carries the pre-dispatch readiness table from `templates/phase-template.md` (命令、期望、证据、机器或人判、负责人): the spec owns global conditions once, each Phase adds only its delta, machine rows are argv-only read-only commands with an expected exit, and human rows name the owner and stay unverified until evidenced. Missing rows, a removed read-only condition, an exit mismatch, or a stale material fingerprint must fail by name at the existing entry rather than be discovered after implementation starts.

Use the template's reader-question sections: 写完之前先回答：这是一个能独立验收的结果吗？, 这份文件怎么用？, 这一 Phase 交出什么？, 为什么现在做，依据是什么？, 开始前读什么？, 每个文件由谁改，先做什么？, 怎么验证？, 下一消费者拿什么继续？, 验收 Phase 才能做的检查, and 每张任务卡怎么写？; 机器字段（校验器用，人可跳过） carries the literal field block, and 补充材料/完整作者材料示例 carry removable reference. Each section answers its reader question in prose before the necessary fields. Per exact path, explain the change, sole writer, real consumer and dependency; distinguish writable, read-only, prohibited and pending-authority surfaces. At a shared-path boundary name earlier and later writers, the handed-back current state, the real dependency and conflict owner. Give an actual rollback or repair route that preserves unrelated work and original failures. The final Phase consumes prior originals and handles unresolved cases; it must not replace a local first acceptance with a later signature.

Within the task-card section, write an executable card for **every** Task using `templates/phase-template.md`. One Task is one user-perceivable delivery increment: consecutive steps of the same deliverable belong in one card's step sequence, not in separate cards. A one-line task list or Phase-level command is not a substitute for task inputs, exact code anchors/actions, outputs, paired RED/GREEN, failure oracle, evidence, and recovery. Keep actual execution status in task facts; authored cards describe intent, not invented completion.

Task IDs are unique across the entire task, not per Phase. Assign `T001`, `T002`, … in `phases/index.md` Phase order and within-Phase execution order; the next Phase continues after the previous Phase's last ID. A Task dependency may name only an earlier Phase or already-defined Task. Continue the global sequence in every Phase.

## 设计必须逐条有源（唯一判据）

本节是设计有源与删除测试的唯一判据，来自用户 2026-11-29 指令「发现的所有问题和设计的所有方案必须以原始需求和意图为核心」。
三份文件同文，任何一处改动必须三处同批改，不一致按缺陷处理；其它材料与本判据不一致时以本节为准，差异记缺口交原 owner。本节随卡保留，不放进可选节。

### 一、每条设计必须有源

方案里的每个机制、字段、gate、脚本、模板节，都必须能指到一条原始需求或意图：写需求编号（`R-…`、`包N-行M`）或意图行位（`decision-log.md#pN-行M`）。
指不到的记 `无源增量`；`无源增量` 不设计。已经写下的删掉，不改成「预留」或「以后可能用得上」。
宪法条与产品原则是约束，不是源：只有宪法条支撑、指不到需求编号的设计仍记 `无源增量`。

### 二、删除测试（必答问句）

对每个准备保留的机制、字段、gate、脚本、模板节，逐条回答：

> 把它删掉，哪条原始需求会受损？

- 答得出带需求编号的具体损失：保留，并把编号写进这条设计。
- 答不出：删。不用「更稳」「更清楚」「以后可能需要」「业界都这么做」回答——这些不是损失。
- 只说明工具更好跑、检查器更省事、结构更整齐：按答不出处理。

### 三、派发前先做内部调研

出方案、派发执行者之前，先调研并交出三件：

- **已有什么**：仓内现有技能、脚本、gate、模板里能承接这件事的等价能力，给 `路径:行位`。
- **缺什么**：对原始需求的差距，逐条给需求编号。
- **为什么不能复用**：对「已有什么」逐项说明为什么不够用；够用就直接复用，不新增。

三件缺一件即 `调研不足`，不许派发。
调研对象是原始需求与意图，以及 `specs/Principles/` 和 `CONSTITUTION.md` 的相关条，不是业界做法。
新增 gate、字段或脚本前，逐条对照 `CONSTITUTION.md` 的 F5（gate 谨慎添加）、F8（简单优先）、F10（自动化按真实收益）、F11（控制面受限），每条写一句结论。

### 四、明令禁止的形态

- 为跑通工具而增设的字段：派发预算数字、回执引用、环境变量开关。
- 为了让检查器能读到而新增的 schema、bridge、中间件。
- 与任何原始需求都对不上的「质量基础设施」。
- 同义的第二套判据：两处各写一套同一件事。

前三条禁的是本文档工具链给自己增设的控制面：不论动机怎么写、写不写得出编号，都不新增；需求确需该能力时，用第一节的既有能力复用（见第三节）承接，不新造形态。
产品交付给用户的环境变量开关不属于本类，它要写产品需求编号并过第二节删除测试。

### 五、本 Phase 的无源增量自查

本 Phase 的每个产出物逐行填下表；指不到需求编号的产出物不进写集，已经写下的删掉，由写这张卡的人删。`无源增量` 与 `漏源` 是否成立由写卡人自填、独立审查者复核，不新增检查器。

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| <产出物> | <R-… 或 decision-log.md#pN-行M> | <带编号的具体损失；答不出写「答不出」> | 保留／删 |

「答不出」的产出物必须删；删后仍缺的，回原需求 owner 补需求，不自己造一项设计顶上。

反向同样必答：本 Phase 承接的每条原始需求逐条对回上表，对不上任何产出物的记 `漏源`，补产出物，或在「本 Phase 服务哪些需求与意图？」写「不承接：归 Px 或理由」。`漏源` 没写去向的，本 Phase 不算完成。

既有节与本节冲突时，按本节判据记 `无源增量` 或 `漏源` 缺口，写 owner 与恢复条件，交原 owner 处理；本节不改写既有节，缺口未清前该既有节不得作为新设计的依据。

## Task graph 与 tracer bullet

Task 卡描述 task graph：每张卡在现有依赖字段明确写 `blocked_by` 的含义——哪些较早 Phase/Task 必须完成后才能开始；无阻塞写明「无，可立即开始」。阻塞边必须对应真实输入或交付依赖，不因编号相邻就制造依赖。frontier 是阻塞已满足的 Task；共享写集仍串行，不新增机器字段或调度器。

- **tracer bullet**：一张卡切穿本交付实际涉及的 schema / API / UI / tests，形成窄但完整、可独立演示或验证的用户可见增量。不存在的层说明不适用，方法文档也沿真实输入→产物→消费者切片。每个增量先固定一个真实入口与正反结果，完成实现、核验和下游读回再开始下一增量；只交某层而无消费者闭环不能冒完整纵切。规模以新独立上下文能完成为准，不按层横切；同一交付的连续步骤不拆成假独立票。
- **prefactor**：真实代码事实证明某准备改动能让实施更简单时，先交付这项准备；给明确输出、消费者与阻塞边，不为未来假设加基础设施。
- **expand–contract**：结构改动前先用真实旧行为的特征测试或等价对照钉住行为契约，类型检查与 lint 不算 pin；该对照沿当前 oracle 与冻结测试，不另立第二判据。机械宽重构无法逐纵切独立落绿时，先并存新旧形态，再按 blast radius 分批迁真实调用者；各迁移依赖 expand，最后 contract 依赖全部迁移，仅零当前调用后删除。若连批次也不能各自落绿，写清同一 integration 分支及最终整合验证的实际范围，不能把中间态说成全绿；保现 Phase/Task 形态，不建 tracker 或第二工件根。

在既有计划确认展示 Task 标题、blocked_by、用户可见结果、粒度与真实接缝；已接受的计划不重复询问。每候选 seam 一行说明能抓到什么、漏掉什么；先复用现有最高行为接缝，按当前已接受材料核对真实接缝确认与测试范围；确认记录只作来源线索，不是独立测试许可，记录不可得时如实披露缺口并继续范围明确的安全测试。只有接缝、接口形状或产品选择确实未定时，才交现 owner 确认，不自答。期望值来自独立真相源，禁从实施重算期望；执行一条纵切 test → 最小实现 → 下一条，horizontal slicing 不替行为循环。refactor 属于 review 阶段，不属于 red–green 循环。

## Design and boundary

Choose reuse before narrow extension before new mechanism, and declare verified interfaces plus exact NEW, MODIFY and DO NOT TOUCH paths.

Choose reuse, then narrow extension, then new mechanism with stated consumer, owner, test, and removal condition. Record verified interfaces and failure behavior. Unknown facts stay `unknown` with owner and next action. Declare suggested NEW, MODIFY, and DO NOT TOUCH paths in `spec.md` as a recommendation; 2026-11-25 用户裁决取消写集校验，阶段可改范围以实际需要为准，不再强制落在该边界内。 Phase boundaries must follow independently deliverable and verifiable units, not physical file ownership or technical layers; the write set declares the result of that decomposition. Order producers before consumers. Parallel work within one batch still needs independent inputs; 可能冲突的阶段不要并行，由计划作者在卡里用文字点名，不靠写集判定。 Name the earlier writer, later writer and dependency basis at each shared-path Phase boundary; the earlier writer hands back the verified current state, or records unknown with the reason when it cannot be read, without blocking work. Declare individual paths, not directory-wide or glob write sets.

Apply both halves of the granularity rules in `templates/phase-template.md`: when to split and when to merge. The template owns those predicates; explain each candidate boundary with its delivery, verifier and real consumer, then declare the write set and ordered writers.

When authoring each Phase's scope and write set, run the same self-check with `skills/simplicity-guard/SKILL.md`'s core questions — has this layer earned its place, and can an existing capability carry it — record any shrink, retire, or reuse decision in that Phase's existing 非目标 line, and let the existing `plan-eng-review` reading report the deletion-class count (count only; no quota).

凡写入 DO NOT TOUCH、或依赖「外部尚未改动」的受保护文件，计划里必须留下核实那一刻的实读结果：文件路径、读到的字段/签名/版本项**逐字清单**、读取所用的命令或工具、日期。字段个数、必填项、版本项这类断言只能来自实读，不能来自记忆、推断或上游摘要——上游摘要是线索，不是证据。引用外部来源时写清版本与回原文的直达链接；版本/签名取不到写 `unverified` 与具体缺口，不以摘要代实读。实读结果与已有断言不一致时，先改断言再继续；本轮无法实读就写 `unknown`，并写明 owner 与下次核实动作。计划里出现「恰含 N 个字段」「签名未变」「只依赖既有接口」这类句子而没有实读记录时，按未核实处理。

Trace every current source requirement, FR, and AC to a Phase, Task, and objective oracle. Read the original requirement as well as the decision: a compact decision summary is not proof that every requested behavior reached the plan. Check both directions: every in-scope source has implementation and a failure oracle, and every task has an authorized source. A mere ID occurrence is not coverage. Resolve an omitted source before calling the plan executable. A direction-changing gap returns to `make-decision`; a product-detail gap returns to the owning `spec-specify`/`spec-clarify` step. Continue unaffected planning and same-task repair.

## Test design and quality

Author a real target test that fails before implementation, freeze it, then make the same assertion GREEN and keep both facts.

For each applicable behavior change, build-plan authors a real executable test before implementation, runs its scoped `gate_cmd`, and preserves actual RED evidence. RED is valid only when the named target assertion fails, not setup/environment/configuration; a planned command or unrelated nonzero is not RED. Freeze that test and any scoring logic in DO NOT TOUCH. A later test change needs an explicit change request, reason, previous evidence, and independent review; build-code changes implementation to make the same test/oracle GREEN without silently relaxing assertions.

Every behavior Task records project-declared testing surfaces, a reason for testing or excluding each surface, one executable Phase command for every tested surface and covered AC, a main concrete testing skill, scenario/input, fixture or service, expected exit, oracle, test path, actual RED ref or honest unavailable, GREEN evidence path, coverage limit, and STOP. Surfaces may be multiple; routing tiers are only a technical forecast, not the project's surface list. A browser-visible surface without browser end-to-end testing needs a named reason.

按原 AC 的每个适用条件安排验收：在既有验收正文与 Task 的 Inputs / Scenario 中写清结果对象、真实 producer/consumer、具体输入及其提供者、执行 owner 和取得结果的时点。技术接线可在当前任务通过真实入口或具名受控反例核；自然语言质量由独立读者消费完整实际材料；真实用户效果仍需要其实际旅程和输入。同一个 AC 的技术子条件与整体效果分别给证据，全部适用条件满足才判该 AC 通过；来源送达、工具读取或结构检查不额外要求证明 provider 理解，也不能代替真实效果。验收判据不写比例、计数或零值；只能靠数数或比例判的不是验收。不设通过阈值、不写读数为零。

每条验收先算成本、资源与范围三笔账；写不出谁做、多久、靠什么、怎么观察的验收不进 Phase 文件，细则见 `workflows/build-plan/SKILL.md` 的「设计每个 Phase 的验收」。

计划确认前逐条展示本次无法闭环的具体条件、输入提供者与执行时点，同时保留当前能完成的技术和独立人读验收。未知落在缺输入的条件，不因部分真实效果要等后续任务而整批推迟。以下末 Phase 规则保原适用范围：可执行或混合交付除消费上游原件，还要执行必要未闭环 case；只读聚合只报告读回，不称端到端执行。纯文档/纯方法工作流沿下文 G-2 的具名豁免与风险、客观替代；不把此义务扩成所有任务一律实跑，不新增字段、状态或推进门。

G-2 for pure documentation or exploratory work permits N/A only with a concrete reason, risk, objective alternative (prefer a falsifiable check), and acceptance disclosure; do not manufacture a failure. For an executable artifact, plan exactly one final acceptance Phase covering all task ACs, using the existing acceptance section in `templates/phase-template.md`. Its inputs are earlier Phase originals; it consumes them once and executes only necessary unresolved cases. A pure-document task may exempt this final acceptance Phase only by declaring the exemption and a named reason in an actual Phase’s existing contract or testing-strategy section, with a pointer to the risk and falsifiable alternative in the global testing design; mixed or executable-artifact tasks remain outside this exemption. This is an output obligation, not a runtime gate; missing or incomplete facts do not freeze same-task repair.

计划里每一条红测都必须同时写下归因：目标行为失败 / 夹具或环境失败 / 本来就通过；只写命令与期望退出码不算写完。

Cross-check the original requirement, decision, `spec.md`, every `phases/P<n>.md`, and generated `phases/index.md` for omissions, contradictions, cycles, duplicated bodies, boundary widening, and two-way traceability. Perform an execution dry-run on each Task card: can an implementer using only current spec, index, and that Phase identify the first symbol to inspect, the first edit, target RED, GREEN, negative case, and recovery without inventing a product choice? Repair any no. Independent findings review and final `spec-analyze` are quality facts, not work permits. Preserve partial and unavailable facts honestly; repair valid findings in this task.

核模板改造效果的完整作者消费时，由未参与实现的作者取得调用者提供的真实受控需求、来源与运行原件，直接使用 spec 模板的读者问题节（「这是什么，给谁用？」到「有什么风险和未决？」，含「实现设计（全局权威）」原词）、Phase 模板的读者问题节（「写完之前先回答：这是一个能独立验收的结果吗？」到「每张任务卡怎么写？」，含「机器字段（校验器用，人可跳过）」原词）和 index 模板创作完整产物；涉及的状态、验收对象、材料导航、逐文件责任、共享写主/并行、风险/回滚与未决均实际填写，确实不适用则给来源与理由。试写保留独立作者身份、每份唯一原件和逻辑材料引用映射，再交现 reader；读者按当前 AC 回答首改、输入、判定和失败恢复，工程师执行其中一条有实际断言且无生产副作用的命令。既有四块示例只测 reader 兼容，替换其路径/符号不能证明新版完整结构被消费。原输入已经满足目标时记本来通过，不回退原件造 RED；目标值错误、类型错误与导入失败分开记录。此处落实原 Task 的消费义务，不新增阶段、运行入口或审查轮。

作者收口实际消费既有无状态 `validatePostPhaseContract({spec,index,phases})` 与 `checkSkillConsistency(root)`：前者按原 `{ok,errors,facts}` 返回机械合同缺项，后者只沿现 `reports` 报告可判缺例/占位、不可判散文保持 unknown；缺验收例先定位真实 Task 与原文，不用编号或模板在场冒完整。缺例用占位明示时应在现报告可见，整段语义缺失而工具不能判时由独立读者报告该缺口；不新增校验器、状态或持久报告对象，不改变任何原退出语义，也不把 reports 升为许可。开头仍让读者能定位交付结果与真实依赖。

Return the actual spec/Phase paths and the design/verification limits. Read current required materials directly; missing input is unavailable with impact and next action, not empty content. No packet hash, snapshot or actual independent review receipt is a prerequisite.

## Scratch lifetime and original-evidence boundary

This boundary applies to temporary work commands: commands or probes that create regenerable temporary paths during a Task (fixtures, one-off probes, validation runs). The shipped executable form is Node; non-Node commands must use an existing equivalent owner, or be run under the Node owner with completion awaited; when neither is possible, stop that temporary work path instead of running it unowned. Every such Task classifies each path before creating it and delivers creation, consumption and reaping as one increment. This is an author obligation; it adds no runtime gate, cleanup owner or second mechanism.

Classify first, then create:

- regenerable scratch: created through `createTrackedTempDir` from `runtime/interface/temp-dir.mjs`; disposable because the same recorded input rebuilds it;
- delivery package: bytes shipped to a real consumer; written outside scratch and never reaped by scratch cleanup;
- original evidence: captured command output, failures and task-library records; written outside scratch from before the work starts and never reaped with scratch;
- provider packet with its own TTL: retained by the provider owner; this method neither deletes nor extends that TTL.

The prefix is derived from the certified task identity and purpose — `task.json`'s task_id plus a purpose slug — never a generic `wh-` or an old `/tmp`. Record the canonical root and exact prefix in the live capture record (`cwd` and `argv` on the receipt plus the captured real path in `output_ref`), and pass only those values to later `cleanupStaleTempDirs` calls. This section is the single authority for that record location; the template points here instead of restating it.

The same Node process creates, consumes and reaps scratch; `templates/phase-template.md` carries the executable example (marker `scratch-lifecycle-example`). Run it with `node --input-type=module -e` from the worktree root so its relative import resolves; when it is saved as a file under `tests/` or the task root, rewrite the import to the module's absolute URL. Start it through the existing capture producer (`task.captureCommand`, or `captureCommand` from `runtime/interface/run-command.mjs` for a record directory) before creation, and read stdout/stderr and the exit code back from disk. Do not print the path and let a later shell command consume it: a post-exit consumer cannot protect the capture or reap after failure. `dispose()` runs in `finally`, so a failing target assertion still reaps only regenerable work and keeps its own failure signal. Await the application-owned drain or provider settle before `dispose()`, so a cancellation never deletes scratch a running drain still uses. Report a cleanup or `dispose()` failure separately and never let it replace the business failure; when the work succeeded, that cleanup failure is a real failure, not a silent pass. Preserve a business nonzero `process.exitCode` when cleanup fails: report the cleanup failure separately instead of replacing that code.

SIGINT/SIGTERM keep the process signal and exit semantics; the existing owner defers cleanup until an application-owned drain ends. SIGKILL cannot be trapped: a later run may only call `cleanupStaleTempDirs` with this task's recorded exact prefix, and reaps only a directory whose marker owner, prefix, UID, dev/ino identity, age and dead-PID probe all match. A live PID, EPERM/unknown PID, symbolic link, replaced inode or mismatched marker stays retained. Never sweep another task, a generic `wh-` prefix or an unknown directory. Do not create a second cleanup mechanism, control plane or lock ledger; `runtime/interface/temp-dir.mjs` stays the only lifetime owner.

## 纯指针索引（Pure pointer index）

独立 Phase 写完后，读取当前 decision-log、spec 与每个实际具名 `phases/P<n>-<结果短名>.md` 的契约头，渲染 `phases/index.md`。模板使用一次预置的条件指针：`templates/index-template.md` 已实际存在且已登记在本技能 `skill-bundle.json` 时使用该附件；附件不满足条件时如实报告具体缺口。所需附件不可读时报告 unavailable、具名 owner 与下一动作，不凭未来路径捏模板。

每个连续有序的 Phase 恰一行；保 `## Execution Index` 与现行 `阶段` / `权威引用` 列，引用形如 `P1` → `phases/P1-配置错误定位.md`，指向实际文件；旧裸 P 路径只作兼容读入。每行的 stable authority path、semantic anchor、Phase dependency 与真实 downstream consumer 从契约头取；写入集列保留已有权威路径声明，不从卡头或局部 Task 列表反推整集，也不在重生成时覆盖写集列。它是可再生导航，不承载人读正文、命令、oracle、证据路径、Task 程序、执行状态或完成权威；这些留原 owner。

新同仓卡不再重复整份路径清单：Phase 契约的「写入集」字段只写 `phases/index.md#execution-index` 指针与同源 `sha256=<64 位小写十六进制>` 摘要，指向该任务/Phase 的有效索引行；解析时按原字段词位识别，摘要按第 185 行字节序规则重算。重生成导航时只更新导航字段并保留已有权威路径列（写入集列），不得覆盖写集列本身，也不得从卡头或局部 Task 列表反推整集；生成只发生一次，之后只回核指针可解析、摘要匹配与依赖无环。指针错、摘要不符或索引列破损时具名失败且不留可用写集，不拿旧卡、空集或整仓临时充当，交原索引作者修同一对象；合法 `none` 只读段仍解析为可区分的只读空集。

完成时核 index 与独立 Phase 一一对应、连续顺序、依赖可解析无环、各写集与其头一致，并返回行数和缺权威清单。可执行产物的末行指向「Test design and quality」所定唯一全 AC 验收 Phase；缺失时如实说明，纯文档按该节具名豁免。索引只引用实际 Phase，不承载验收正文，不把此义务写入校验器。缺失或歧义报 unavailable 与原 Phase owner，保现历史 pre/tasks 只读；不生成 fallback 正文或双写 tasks.md。

写完材料，按 `skills/material-writing/SKILL.md` 的「写完自检」逐条核；核不过就改，不交出去。

## Writing rules

Each Phase card carries only its own increment and points to shared definitions and the global design by anchor. 这是写作指引，不是质量门。

1. Each Task card writes only its own increment; reference shared definitions and global design by anchor.
2. For agent-document writing, read the sole 「技能写作规范（WR001）」 section in `skills/spec-specify/SKILL.md` when present. Until that section is available, retain the current writing rules and supplied sources. Write the conclusion, then evidence, then exceptions and risks; use one topic per paragraph and name actions directly.
3. Preserve conditions, quantifiers, negations and failure meaning; concise writing never replaces a full executable Task card.
4. Use original evidence paths instead of copying output; keep actual execution facts in task facts.
5. Treat literal lists as exceptions only for DO NOT TOUCH or dependencies on external files that are still unchanged, as required by the verified boundary paragraph above; keep locked wording and machine-read headings/labels unchanged.

## 补充材料

The shared specification and authoring examples are the current `spec.md` and the existing phase template; use only verified source anchors.

## 固定来源与本地偏离

来源权威：[catalog](../catalog.yaml#skills.spec-plan)；本便携小卡非权威；单技能副本缺catalog时向来源维护者取登记。
来源线索：Spec Kit plan、Superpowers writing-plans、Matt to-tickets/tdd/codebase-design与writing-for-agents。采用tracer bullet、依赖分类、纵切与可测试窄接口；逐源章节回catalog。

本地保全独立 Phase、全局递增 Task、单 spec 设计、冻结 RED/GREEN、逐字边界实读与全部失败/覆盖/回退条件；只吸收方法，不采用外部 tracker、ready-for-agent 标签、.scratch 票文件或宿主 setup/Skill 硬依赖。索引原职责由本技能承接，旧调用与附件按各自 owner 迁完再删。迭代时核上述固定子文件的更新与更优候选，记录源差和本地偏离后决定采用，不自动追 HEAD。输入是实际项目材料和允许写目标，缺宿主能力返回 unavailable，不绑定本任务路径/账号。

## 同仓方法依赖

`skills/material-writing/SKILL.md` 是本方法唯一写作标准来源。
`skills/simplicity-guard/SKILL.md`、`skills/spec-specify/SKILL.md` 按上文实际条件读取。
搬运时需同时提供或由调用者提供可读原件。
