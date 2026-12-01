---
name: spec-specify
description: Draft the post-cohort product specification and global implementation-design scaffold in spec.md from confirmed decisions. Also the single authority for writing agent methods.
---

# Spec Specify

读者：build-plan 的产品规格作者；读完要能定位本文件的责任、写作动作、来源与失败边界。

## 完整规格就绪后作者做什么？

本技能独立承担完整产物时，作者在交最终件前实际执行
`skills/wh-review/SKILL.md#author-review-dispatch`，以 `materials.unit=spec-specify`、`stage=build-plan` 选择本作者的单元。
合同为 `skills/wh-review/contracts/build-plan.md 的规格单元分支`；输入是完整当前 spec 正文（含唯一 Appendix A）、所属意图、确认决定与原始来源、真实供件上下文。
作者先按共用步骤同批发出审查，再逐来源打开原件、修复并交六项摘要，
主会话只收件；不可用与未覆盖照实披露，字段齐备、自查或阶段审查均不替单元审。
本技能仅为所属单元提供写法／局部增量时，交原作者随同一对象审查，不递归新开周期。
本次实际产物及调用身份须与共用映射相符，不能改名 phase-maker 审完整规格或整套计划。

## Post-cohort specification contract

写 spec 前，先读取 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
再读本文件 Q01–Q13 唯一正文，然后执行以下写作动作。
消费者是产品规格作者与下游实施、独立验收读者；规范不可读时如实 `unavailable`，不以模板骨架代替读取。

Post-cohort `spec.md` owns both product behavior and the global implementation design, and `build-plan` authors it.

For post-cohort authoring, `build-plan` invokes this skill. The output has a
readable narrative spine and one `Appendix A` contract appendix. Appendix A is
the exclusive authority for AC condition, behavior, measurable pass criterion,
failure condition, and expected evidence. The narrative follows the single-authority writing rules below. The four discoverable translations are
requirement explanation, acceptance flow, test standard, and architecture
boundary. The test standard names the project's own surfaces and, for each, applicability or a named exclusion reason, an oracle, evidence type and coverage limit; tested surfaces and covered ACs point to an executable command in the owning Phase. Browser-visible surfaces without browser end-to-end testing name the reason. Routing tiers do not define the surfaces. This changes no pre-cohort material reader. For post-cohort work,
`spec.md` is also the single global implementation design authority. The
`spec-specify` step records the accepted requirement translation and design
constraints; the later `spec-plan` step adds verified code anchors, chosen
solution, global dependencies, file boundaries, and verification strategy to
that same file before writing the independent Phase deltas. Neither step
replaces the PRD or `decision-log.md` as the product-goal authority.

Input is the current decision/scope and named source material supplied by build-plan. The caller supplies material contents and the authorized write target, not an implicit task identity or workspace discovery contract. Report an unknown `content_profile` explicitly as unsupported input; this is a content error, not a new schema or runtime gate. Use only the authorized spec.md write target; historical pre-cohort records remain read-only. Missing input or an unsafe target is a real error.

Read the caller-supplied current decision and necessary source material. Supplied packets are convenient reading subsets, not snapshot/hash authorization. Missing load-bearing source is unavailable with the specific gap; retain only source-supported direction. New spec.md includes a regenerable non-authoritative 材料导航 with section/summary/read timing pointers.

Use `templates/spec-template.md`. Its reader-question sections run from 这是什么，给谁用？ through 有什么风险和未决？, covering the one-page outcome, requirements, acceptance, solution, Phase order, open items, global design, acceptance criteria, test plan, and risk/handoff. Keep `## 实现设计（全局权威）`, its four literal H3 names, and the sole Appendix A alongside that narrative. Each section opens with its reader question. Each requirement states the actor/scenario, real inputs, observable result, failure, consumer and evidence type; do not replace those with an ID list. Recover omitted rollback, unresolved-input owner, sample boundary and final-acceptance handoff at their existing owners rather than creating another document.

Produce a testable, readable specification
covering user outcomes, urgency, scope, scenarios, edge states, requirements,
assumptions, risks, acceptance, business impact, regression paths, explicit
exclusions, and the global implementation-design section. Keep the quick-read
section short; put narrative before trace fields. Translate source requirements
into four discoverable surfaces: requirement explanation, acceptance flow,
test standard, and architecture boundary. Link each to source/decision IDs;
Reference the PRD goal and decision rationale in their original owners. Before choosing or retaining a solution shape, self-check with `skills/simplicity-guard/SKILL.md`'s core questions (has this layer earned its place; can an existing capability carry it instead) and write the conclusion into the existing solution trade-off and 非目标 text, not into a new artifact.

The template is the same content contract consumed by stage-end
`spec-analyze`. Generate canonical `PFACT-{NNN}` and `AC-{DOMAIN}-{NNN}`
records with explicit status, source/decision mapping, scenario, verification
method, oracle, and failure condition. A generated spec must explain its sources, criteria and failures without a downstream reader guessing them. The owning author repairs omissions; legacy material remains read-only background.

For every new AC, use four plain, unindented labels in this exact order:
`验证：`, `通过：`, `失败：`, `证据：`. Each label's body must be non-empty;
do not use bullet/bold legacy labels such as `- **验证方法**`. A line whose
entire content is `TBD`, `TODO`, or `待填写` is invalid. `证据：` declares the
expected evidence type or artifact only; build-code 终末 supplies execution facts.

## 叙事写作与读回

从已确认来源合成，不重新访谈或替用户选择方向。引用外部来源时写清版本与回原文的直达链接；版本/签名类事实须实读依赖文件并写出处，取不到写 `unverified` 与具体来源缺口。推断就地紧跟一句“这是推断”及依据，不分小节、不加新符号约定；不要求所有断言都外部引用。先说明真实角色面临的问题、目标与结果，再连起场景、机制、取舍、失败和显式非目标；追踪字段跟在叙事后，不以 ID 清单代替行为解释。User Stories 的详细格式由产品需求 owner 承接，本步骤保现 PRD/decision 的目标权威。

**验收对象**：在当前 `spec.md` 的「验收对象是什么？」填写模板对象及真实来源，不新建独立材料。按模板「验收对象是什么？」唯一合同实际读原始要求、当前库存和已接受计划或实际前端改动，核角色、理由、范围冲突；复用三源适用性和已读材料构成本次调用 context。只有真实三源已核非 UI 才用模板的嵌套 CLI 对象，其余保原 Web 五项与具体缺口，不用示例或标签代来源。owner 空缺/空白仍显式为“用户”，已有 owner 和原输入保留；S5 其余设计、代码/URL、数据、权限沿任务合同，不把最小对象当完整 S5。

需要对象检查时，读取 `skills/spec-specify/templates/spec-template.md` 内唯一 marker 后的完整可执行 `checkAcceptanceObject(input, context={})` JS 块，只移除该具名函数的 export 语法，在 Node VM 空上下文取得函数，传当前 spec 的真实对象与上述本次 context，保存对象输入、三源实际读取范围/引用/hash、返回及执行原件；已读材料复用原 ref，不复制大材料。checker 只留模板，不复制到生成 spec、本 Skill、workflow 或 test，不新增 runtime validator/command/schema/gate。marker 缺失/重复、无法导出或执行失败明确记录 source/producer、影响和原 owner；未执行不冒缺项已验证。`ok=false` 逐项报告 missing_fields 及取得条件；`ok=true` 只证明最小输入存在，配置服务/规定 viewport 不证明环境健康、UI或业务通过。写作完成以对象有实际来源或具名缺项、已有两个 workflow 能按原 producer 消费为准，实际方法/业务验证仍由其 owner 和最终验收者完成。

写作完成时，按原来源→场景/状态→FR/PFACT→唯一 Appendix A 读回：每个适用用户结果与失败都有落点，四个翻译表面可发现，全局实现设计 scaffold 为后续 spec-plan 留在同一 spec；缺口带 owner、影响与下一动作，不把草稿或可读文件说成已验通过。所有正文整理使用下节唯一规范；条件、顺序、权限和失败强度先保全，再修表达。

## Artifact responsibility

`spec.md` owns product behavior and global design, each Phase file owns its own delta, and execution facts stay with their Phase/task owners.

For post-cohort work, `spec.md` owns product behavior **and global
implementation design**: problem, scope, scenarios, PFACT, FR, AC,
architecture solution, verified code anchors, interfaces, global write
boundary, dependency graph, verification strategy, impact, risks, and open
questions. The PRD/decision remain stable pointers for product goals and
accepted choices. `phases/P<n>.md` owns each Phase's implementation delta;
`phases/index.md` is pure pointers. Pre-cohort `plan.md`/`tasks.md` remain
historical read-only material, not post-cohort output.

Give every scenario, PFACT, FR, AC, risk, and open question a stable ID. New
requirements use `FR-{DOMAIN}-{NNN}`; DOMAIN is one uppercase segment `[A-Z][A-Z0-9]*` and NNN is exactly three digits (the same rule applies to new AC IDs); accept `FR-{NNN}` only when reading legacy
material. Every FR links to at least one PFACT, scenario, and AC. For repeated counts and same-ID relationships, read `skills/decision-log/SKILL.md`'s 「编号写作规则」 and cite the original producer's anchor; do not recount the same fact in each section. Every AC names
its FR, verification method, pass condition, failure condition, and evidence
type. Consider default, empty, error, loading, cancellation, boundary,
permission, and race states; link each applicable state to a scenario or record
`N/A — reason`.

Use scenario cards, source mappings, FR/AC failure conditions and OPEN items with affected IDs, owner, impact and handling condition. These are the readable specification contract, not a typed publication or schema license. Historical formats remain read-only; the owning author repairs the actual content instead of expecting downstream readers to invent missing semantics.

PFACT uses exactly one status: `verified`, `inferred`, `unknown`, or
`not_applicable`. A verified PFACT names formal evidence. An inferred PFACT
names its source and limitations and is the only authoritative location for an
assumption. An unknown PFACT names its owner and impact. A not-applicable PFACT
names its reason. Every PFACT names affected FR and AC IDs.
In the new content profile, the selected status field is exclusive: a PFACT
must not retain evidence, inference, unknown, or not-applicable fields belonging
to another status. Every unknown PFACT is bound to a RISK or OPEN card.

Keep product behavior, global engineering decisions, and their source bindings
in distinct sections of `spec.md`. The global design section records verified
code paths/symbols, alternatives and chosen architecture, interfaces, state
and failure behavior, global dependencies, exact NEW/MODIFY/DO NOT TOUCH
boundary, and source → FR → AC → Phase/task → oracle trace. Apply the single-authority writing rules below. Phase files own exact gate commands and local STOP.

## Decision-log mapping and scope revision

Every new or changed FR/AC keeps a compact source binding to the current `decision-log.md` and its load-bearing `ADR-` decision.

For every new or changed FR/AC, preserve a compact source binding to the
current `decision-log.md`: only R-, U-, PRD-, or CARD- source IDs as the
original source, and the load-bearing `ADR-` decision that explains the choice. New bindings use the current decision-log producer IDs; `D-` IDs in pre/history records remain read-only provenance and are not rewritten into new ADR decisions.
The binding records `source_status` (`current`, `deferred`, `non-goal`, or
`unknown`) and affected user journey/state/acceptance IDs. Use compact source pointers as described in the single-authority writing rules below; an FR without a source binding is a new
requirement that must return to `make-decision`.

When make-decision authorizes a scope revision that changes product behavior,
the owning spec-authoring stage re-reads the current cohort materials and updates
only affected FR/AC/source bindings plus the revision note. Preserve old facts
as history; do not silently turn a task finding into an upstream decision or use
`build-spec` to invent the missing choice. Build-code and build-code 终末 report a
material gap to this owner; they do not rewrite `spec.md` themselves.

Include module, entity, data-lifecycle, and compatibility contracts at the
product boundary, then add verified implementation interfaces separately.
For each conditional subsection, write either the applicable
contract or one `N/A — reason` line. Risks name affected IDs, trigger,
consequence, mitigation or STOP, handling stage, and verification. Open
questions name affected IDs, owner, impact, handling stage, and close condition
or STOP. Ambiguity is marked; it is not guessed.

Before writing, remove authoring comments, placeholders, empty headings, empty
tables, and filler. Choose table columns for the actual comparison and keep
explanatory prose outside table cells; do not impose a column quota. Apply the
single-authority rules, the material-writing standard in
`skills/material-writing/SKILL.md`, and Q01–Q13 below.

Write only the named artifact `spec.md`. Return requirement count, ambiguity
count, and a short checklist as structured output. Do not run Git commands or
discover files. Missing input/callback fails loud.

写完材料，按 `skills/material-writing/SKILL.md` 的「写完自检」逐条核；核不过就改，不交出去。

## Single-authority writing rules

Write the conclusion before evidence and keep each meaning in its own authority, so a readable spec keeps its source meaning. 这是写作指引，不是质量门。

1. Write the conclusion before evidence and exceptions; keep one topic per paragraph and name actions directly.
2. Keep AC criteria only in Appendix A; point to them from the narrative and the decision-log handoff index.
3. Reference decision-log reasoning by source ID and anchor; do not repeat it as specification prose.
4. Keep each scenario, assumption, and exclusion in its own authority: scenario cards, PFACT, and the exclusions section; FRs reference them；上游已接受的 exclusion 继承一次，不重复。
5. Keep Phase procedures, exact commands, test evidence and execution status in their existing Phase/task owners; global design records interfaces and global choices.
6. Use original evidence paths instead of full output. Keep terminology consistent; preserve quantifiers, failure strength, order, and conditions.
7. Preserve locked wording, machine-read headings/labels and literal source declarations as allowed exceptions; compact writing never replaces actual content quality.

## 技能写作规范（WR001）

本节是 agent 文档写作的唯一规范层；本技能的 single-authority 规则是 spec 的具体落点，其它技能在创建或改写 agent 方法、写四类材料（decision-log、spec、Phase+index、PRD）或阶段报告/交接、阶段反思、PR/交付说明前指向这里，不复制本节或新建第四规范对象。规范指引写法，不产生质量 gate。检核以下 Q01–Q13，逐条给出真实范围、依据与未观测；原步骤与条件的保全表和实际方法消费分别记录，字面禁区按真实 source 正负断言/guard 原样保留。
材料形状另见 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；本节只管写作方法。

### 材料写作标准（唯一）

正文在 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；本节不留正文。

### 验收标准怎么写才可实现

设计前必答五问，另答第 6 问（效果）；答不齐，这条验收就不能写。

1. **谁做、做多久**：写执行者与预计工时。
   合计超过本 Phase 剩余预算的验收，不许写。
2. **靠什么资源**：写所需外部件与来源，再写缺了能否就地造、怎么造。
   造不出来的外部件，不许写成通过条件。
3. **范围是否只覆盖本 Phase 交付的东西**：写它证的是本 Phase 的哪个交付。
   别 Phase 的产出写成供件，不写成承接；长期指标不当本 Phase 判据。
   已验前置供件只作输入；供件不写成本包完成条件。外部依赖编号/owner/恢复条件按 decision-log 模板「验收面」节，本节不另列表。
4. **通过或不通过能不能在本次执行中真的观察到**：写观察方式、观察者与证据落点。
   写不出怎么观察的，就不是验收，是愿望。
5. **读者能不能照着做**：找未参与本包写作与实现的具名独立观察者读这条验收；不需要用户本人到场。
   问他三件事：下一步你要做什么、在哪做、跑什么。
   三问答不出，这条验收就没写完，补 task-id、文件路径或门禁命令。
   实验原件保留还是用完删，只许写一种；两处相反就是自相矛盾，先统一。
   这一问由作者自查，不是新增质量门；答不出就改材料。
6. **效果谁看**：写清用户实际看见什么；只跑通、只查合同或只看退出码不算效果。
   方法类交付没有下游使用原件，只能记 incomplete；区分“用户看见”与“用户裁判”，不把用户拉来手工验收。

硬规则：一条验收如果在当前任务、当前资源、当前预算下不可能被判为通过，
它就是错的验收，必须改写或删除；方法类交付缺下游使用原件时可按 `incomplete` 记录（不得写成通过），其余不可能判为通过的验收不许留着当 `incomplete` 的理由。

可判为通过：执行者、成本、资源来源、观察方式四项都写清，第五、六问也答得出；第 6 问要写可执行入口与真实结果证据，只写预期效果不算。
不可判为通过（禁止）：

- 依赖未取得且无法就地制造的样张。
- 需要无限次重跑。
- 需要别 Phase 的产出。
- 判据本身无法观察。

除验收明确要求命令退出码的项外，命令只作辅助，须说明证明哪个现象；AC 变更只重判受影响条目；spec 只引用同号 AC。

除上面六问，本节再要求读数一条：

- **读数**：每条验收的「失败」要带一个今天就能跑出来的读数：一条命令的退出码或计数、一份可打开原件里要读到的事实、或一位具名读者读同一份材料要复述出的内容；写清读什么、在哪读。
- **量原问题**：读数必须量原问题那个对象；「卡上写了」「文件里有这句话」「页面能打开」「读口是绿的」「旧记录写着完成」都不是读数。
- **读不出**：不许编——写清原因、最近的既有检查、缺的输入与谁补；档位按同节既有规则指过去（试过＝…、卡在＝…、谁提供＝…、恢复条件＝…的记 `incomplete`，只有外部条件不可用才记 `unavailable`），不写通过。
- **期望与因果**：期望不许由一个不存在的执行者产出，出现就记「判据不可执行」并改指一个存量读数；因果只能靠同期对照（同一输入的两份变体），否则写「同输入改前／改后」并写明时间因素限制；观察时点落到一个已有步骤上，不写「观察几周」。
- **相反原件**：同一对象有两份相反原件时两份都留，写清采信哪份、**复核人点名**（复核人 ≠ 判定者，用户只删了判定者）；没跑或打不开的记未取得，不算合格。
- **度量与时间窗**：每条验收写清度量方式（用哪条命令、数什么、从哪份原件读哪个量）与观察时间窗（窗的起点是最后一次变更提交）；窗还没到就记 `incomplete` 并写明补测时点，不写通过。来源：R-006。
- **七层验收**：按七层验收逐层过一遍——用户可见、系统行为、数据一致、性能、可维护、回归、回滚；只写适用的层，不适用的层当场写理由，某一层的读数不替另一层作证。来源：R-013。
- **类型与边界**：对象类型只决定看哪个面（数据、页面、性能、异步、并发、恢复、安装、集成、文档），判词仍从现有档位里选；性能要写怎么采数、省了什么（省略记不可比），异步要认同一作业从领取到完成读回、不认固定延时；**读数是观察量，不设阈值、不作通过条件**。

观察协议字段与 t09 案例按 decision-log 模板「验收面」节；本节保留写作六问、可判性禁止项与读数硬规则。

### 写作方法问题（Q01–Q13）

1. **Q01 — Load**：逐行区分 context load（description/常驻指针）与 cognitive load（人记材料/触发条件），说明该行为何值得；人作选择所需认知成本不是一概消除的目标。description 是常驻 context pointer：引领词前置，每真实分支一个触发，去身份复述；model-invoked 保可发现 description，只有确实仅人触发才用 user-invoked，router 只能提示其它 user-invoked，不能代调用。
2. **Q02 — Disclosure**：每分支都要的步骤内联，仅部分分支所需参考置于条件指针后。指针同时说明材料和到达条件；必需材料触发弱时先锐化指针再考虑内联。档内步骤、档内参考、外链参考按需分层，不把 live 步骤藏到无人会读的链接。
3. **Q03 — Co-location**：同概念的定义、规则和例外放同一标题下；每段一个主题。散落与重复分开处理，不因把片段搬近就声称去重。
4. **Q04 — Done**：每步骤给既清晰可判又穷尽的完成判据，强度落在所有受影响项而非只产一份列表。先锐化边界；只有本质模糊且已观察到抢跑才按序列拆到真实 handoff/子代理上下文，内联调用不声称清空后续步骤。
5. **Q05 — Leading word**：同一组三连条件反复出现时，以已定义、预训练中有行为含义的引领词承接；重复词，不重复整段意思。新词须定义，弱到不改变默认的词按 Q10 处理，不凭短词数量宣称效果。
6. **Q06 — Positive**：每条否定在字面禁区外检核能否改成正面行为目标，能改就改；保原条件、量词、次序、权限和失败强度。禁区原否定逐字保，不能为转正删冻结约束。
7. **Q07 — Guardrail**：确实无法正面表达的硬护栏保留，并邻接正面目标。区分实际安全边界与普通解释；护栏不会因正文缩短而消失，也不被解释扩成新许可链。
8. **Q08 — Single authority**：每个意思只在其 owner 处权威表述，其它位置用条件指针；spec 的 AC 在 Appendix A，场景/PFACT/非目标/Phase 程序仍各归原处。引领词的重复不成为第二权威。
9. **Q09 — Environment**：可从一个真实文件或命令发现的脚本/配置/目录事实留给环境；只缓存无法直接发现的约定、理由或坑。被锁字面、机器标题/标签及受保护依赖的实读声明是例外，保其真实来源，不把路径存在当完成。
10. **Q10 — No-op**：逐句问删除后相对当前模型默认行为会否变化。真正 no-op 删除整句而非修词，记录删除理由与含义保全落点；模型默认有争议就保留待相关真实 case 有/无句消费验证，不凭全文相似、行数或主观风格裁定。弱引领词先换更强且有行为锚的词。
11. **Q11 — Sediment**：核每句与当前行为相关性，清已过时、被替代或从未相关的层；来源、决定与失败原件留历史原ref，不覆写过去或把未知写已解决。
12. **Q12 — Sprawl**：即使每行活且唯一仍过长时，按真实分支/序列渐进披露，保执行链与到达条件。没有行数配额，也没有靠长度证明质量的自动 eval；手跑文档并用 duplication/sediment/no-op/sprawl/premature completion 词表定位失败。材料形状以「材料写作标准（唯一）」为准；字符数、行数、段数与材料数量不设人工质量门；行宽 80 字是作者要求，校验器只报读数、不作拒收或评分条件；表达整理逐核心保全与有限无回归，新行为用对应目标 case，不强求赢家。未测行为/真人量如实未观测，不采集或估算输出用量。

13. **Q13 — 读者可用**：作者开工前按下列十九条自查，记录真实例外；这是本地写作规则，不冒标准原文或自动评分。完整性、实际语义与真实消费决定材料是否可用；解释首现缩写，在节首回答读者问题，不设字数或材料数量配额；引用、命令与锁定合同保原字节并注明例外。读数只报告，实际语义由独立读者回读。
    - S1：一句只交代一个指令，连续动作按执行顺序分句。
    - S2：按真实含义组织句子，引用与精确命令保原义；行宽按材料写作标准第 5 条执行，不设句长拒收条件。
    - S3：一句围绕一个对象，复杂并列拆句或用表。
    - S4：先写谁做什么；强调受事时仍点明施动者。
    - S5：用具体动词表达动作，删不增加含义的名词化表达。
    - S6：同一概念使用同一称谓，不靠同义词轮换。
    - S7：拆开连续修饰的名词链，让对象与动作可定位。
    - S8：非通用缩写首现给全称，已有术语表时给直达指针。
    - S9：数字写单位及依据；机器编号和路径按原合同保留。
    - S10：未参与写作的人复述目标、理由、下一步与失败恢复，保原答。
    - I1：每节说明读者要用它完成什么决定或动作。
    - I2：不影响执行的说明按 Q10 删除；必要边界保留。
    - I3：每节标题就是读者的问题，开头第一句直接给答案。
    - I4：同一含义只在其 owner 处定义，别处给条件指针。
    - I5：真实冷读定位首改文件与命令；时间只报实际观察。
    - I6：高频专业词解释首现，核实际术语表缺口。
    - I7：句长与术语同义同时核，不能以一种读数代另一项。
    - I8：工程师按完整材料试写或执行实际命令，保输入、cwd、退出与原件；未执行明写。
    - I9：失败段写信号、回原谁修、什么条件可恢复。

跨语言写作先选本节实际用途（解释、操作或查阅），同一术语保持同义、指代可唯一回指，一次说清一个动作；逐句检查无依据的意义拔高、三段式凑齐、同义词轮换、破折号/冒号连接和加粗堆叠等表面痕迹，仅在不损含义时改写。痕迹是人读线索，不是禁词表、字数门或自动评分；润色逐条保决定、量词、限制、权限和失败条件，历史术语只解释，不批量清洗。

编辑保全：替换前保存本次涉及文件的原始字节，用该文件唯一原文串定位；替换范围止于小节标题行（`^#{1,6} `）之前。改后逐条核对原标题的数量、顺序和逐字文本，在当次普通编辑说明列实际文件与原标题清单。若标题受损，先从对应原始字节恢复被损坏的 hunk 再重新编辑，保留其它改动，不手工补标题、不整份 checkout；本规则只指导编辑，不新增运行时函数、CLI、pre-hook 或检查链。 <!-- markdownlint-disable-line MD038 -->

## 固定来源与本地偏离

来源权威：[catalog](../catalog.yaml#skills.spec-specify)；本便携小卡非权威；单技能副本缺catalog时向来源维护者取登记。
来源线索：Matt writing-for-agents、SKILL-MECHANICS与to-spec；WR001 Q01–Q13及用户叙事的逐源章节回catalog。本地保留当前完整 spec 模板、Appendix A 独占验收、canonical IDs、PFACT 四状态互斥、FR 来源映射、十维状态与全局设计/Phase 职责。来源是判据，不是已经改善的证据。

本地不采用外部 tracker、ready-for-agent 标签、setup/宿主 Skill 依赖或另根材料；上游「不写具体路径」不覆盖本地经实读的工程锚/精确写集，User Stories 细节仍由产品需求 owner 负责。方法接收调用者材料与允许写目标，缺源/不安全目标/未知 profile 明确报错，不绑定任务路径或账号。迭代时核这些固定子文件的更新与更优候选，写源差与本地偏离后决定采用，不自动追 HEAD。

## 补充材料

Source reasoning and examples come from the supplied current `decision-log.md`, source anchors and the existing template; historical material stays read-only.

## 同仓方法依赖

`skills/material-writing/SKILL.md` 是本方法唯一写作标准来源。
`skills/decision-log/SKILL.md` 与 `skills/simplicity-guard/SKILL.md` 按上文实际条件读取。
`skills/spec-plan/SKILL.md` 按自带模板「测试计划是什么？」的实际条件读取。
搬运时需同时提供或由调用者提供可读原件。
