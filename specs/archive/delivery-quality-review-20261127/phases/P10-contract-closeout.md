agent: p10-contract-closeout
dispatched_at: 2026-11-28T13:51:51+08:00
designer: p10-contract-closeout

# Phase P10 — 合同补字段与历史结账

本文件写给 P10 开发写主、独立读回者、独立测试者与最终收口者。
读完要能把审计剩下的 25 行逐行找到一个结论：补了哪个字段、记了哪个缺口、归了哪个 Phase。
本卡只写 P10 增量；全局目标与十八条验收仍归 `spec.md`。
AC 是验收判据编号，FR 是功能需求编号，owner 是负责补件或修复的人。
G-2 是纯文档无新运行行为时的诚实替代，不是豁免验收。
RED 是改前目标断言失败，GREEN 是同一断言改后通过。
facts 是任务事实库 `facts.jsonl` 的既有行。
包表指 `decision-log.md` 包条目的「这个包包含哪些需求」两列表。
本卡只服务包十五第 13、14、15 行；包十五其余十二行逐行写「不承接：归 P7／P8／P9」。

**本卡的核心判断**：这一组大部分是「核清并记账」，不是改造。
所以主产物是一张 25 行结账表，不是五个新机制。
只有四行真的补字段，一行是交叉归属，其余二十行只记账。

## 哪些节必须写，哪些可以省？

本卡保留实施、结账、验收与交接所需正文，删除写作脚手架。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 结账表、三处合同字段、缺口清单与边界 |
| 这一 Phase 怎么验收？ | written | 四组验收各写六件，判词全为语义或行为 |
| 本 Phase 服务哪些需求与意图？ | written | 包十五十五行，三行承接（第 13、14、15）、十二行不承接 |
| 为什么现在做，依据是什么？ | written | 审计数字、旧卡缺口与用户裁决 |
| 开始前读什么？ | written | 合同落点、消费代码、归档原件与两处未取得 |
| 每个文件由谁改，先做什么？ | written | 三个后写文件的唯一写主与前后序 |
| 怎么验证？ | written | 语义 RED、反例负控、覆盖上限与失败处置 |
| 下一消费者拿什么继续？ | written | 缺口清单、边界登记与未闭环项 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是唯一末验 Phase；末验是 P6/T014 |
| 每张任务卡怎么写？ | written | 四张卡：两项顶层字段与条目级三键、六列、登记、结账 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同与 AC 处置 |
| 派发预算 | written | 写卡、实施、读回、坏件与异源边界 |

## 这一 Phase 交出什么？

下一个接手的人能按 25 行逐行读到结论，不必再翻五个已关闭任务的目录。
三处合同字段补上以后，缺字段导致的机制不可达被解除；历史产物不被重做，只被记账。

- **本 Phase 结果**：审计剩下 25 行逐行有类、有结论、有 owner 或字段类型；
  终末审查面的两项顶层字段（`risk_acceptances`、`authorized_risk_finding_ids`）
  进了材料合同（`runtime/review/stage-materials.json`）；
  六列翻译契约有了按列消费的记录，占位符有了 `unobtained` 三字段替代；
  退役登记有了十槽与承接两列，写进本任务规格的唯一事实源节；
  与 P7／P8／P9 的交叉逐条写明「归哪个 Phase，本 Phase 只记账」。
  对应原问题/FR：包十五第 13、14、15 行；FR-CLOSE-001、AC-CLOSE-001。
- **非目标**：不重做任何历史产物，不给已关闭任务补录证据（P-007）。
  不新增 schema 文件、检查器、账本、阶段或第二套登记。
  不改 `tools/cli/`、`tests/`、`runtime/schemas/` 的任何字节
  （加 schema 字段会撞冻结断言，也不在本卡写集内）。
  不改 `AGENTS.md`、`workflows/build-code/SKILL.md`、`decision-log.md` 与 `phases/index.md`。
  不替 P7／P8／P9 做它们的修复。
- **改动前**：包十五第 14 行说的三项内容（风险编号、用户答复、授权范围），
  **条目级的读取已经实现**
  （`tools/cli/stage-runtime.mjs:2033-2065` 读 `risk_acceptances`、
  每项的 `authorized_risk_finding_ids` 与 `reply`／`reply_ref`）；
  用户答复由条目级 `reply`／`reply_ref` 承载，并已核对是确认原件 `reply` 的子串（答复与本条风险的绑定 2026-11-28 归 P7/T019 核对），
  **不再另设顶层 `user_reply` 对象**：那个对象在本卡外没有任何读者，
  本卡不新增无消费者的必填项（包15-14 的三项内容已由条目级三键承载）；
  但审查材料面对终末评审的放行面只有 required 与 optional 两张表
  （`runtime/review/stage-materials.json` 的 `stages["build-code"].profiles.terminal`），
  里面没有 `risk_acceptances` 与 `authorized_risk_finding_ids`，
  照材料合同建包的人永远审不到它们，
  严重风险只能靠声明接受，消费侧每次都报「missing risk_acceptances」。
  六列翻译契约只规定「六列有一格空按答不出算」
  （`skills/decision-maker/templates/package-context.md:33`），
  没有任何按列消费的记录位。
  退役登记的现行口径只要求「保决定、未决项及理由/决定人/来源」（`AGENTS.md:139`），
  没有承接状态与承接者，登记存在但读不出一条退役被谁接住。
- **改动后**：终末审查面的 required 多两项，审查包能真的要求它们（测试期望随 TCR 同步）；
  上下文包合同多六行消费记录与 `unobtained` 三字段；
  规格多一节唯一事实源，退役登记十槽与 25 行结账正本都指向这一处；
  25 行各有一个结论；记缺口行带可观察的恢复条件，不写「以后处理」；
  交叉行写明归属，读者不会在本卡找到第二份 P7／P8／P9 的活。
- **与相邻 Phase 的边界**：P7 管门禁语义（`phases/P7-gate-semantics.md`），
  P8 管生产侧强制（`phases/P8-execution-enforce.md`），
  P9 管成本、复盘与证据链（`phases/P9-cost-reflection.md`）。
  P10 只碰合同字段与结账记账，并把交叉的修复动作交出去。
  五处归属冲突已由 `lead` 2026-11-28 裁决关闭：行 1–3 归 P7，行 4–8、12 归 P8，
  行 9–11 由 P9 生产、P8 读取，行 13–15 归本卡；需求表按裁决逐行写死，不再保留「待裁决」写法。
  P7 现文（`phases/P7-gate-semantics.md:17`、`:477`）明写只承接第 1、2、3 行，
  行 4 与行 9 都标「不承接：归 P8／P9」，与裁决一致，没有需要回改的地方。
  P3 是 `stage-materials.json` 的前写者，`package-context.md` 的前写者是 P2 → P8/T023
  （P8 在 P10 之前落盘，加过问答四列与此处的必填校验，本卡必须读 P8 交回的当前字节），
  spec owner 是 `spec.md` 的前写者，`stage-content-contracts.mjs` 的当前字节由本卡首读；
  四份交回后本卡才动笔。
- **主要风险**：把「补字段」做成「再写一段说明」，读者照新合同仍填不出字段。
  选中路径是让独立读者只读合同句就能一次填对并由消费侧判词证明；
  替代路径是在合同句里加更细的字段表与反例，成本是多写一段正文，
  代价是合同句变长、更容易被后续写者整段覆盖。
  另一条替代路径是直接改 `runtime/schemas/` 加 schema，
  成本最低，但会造出没有 reader 的第二控制面，违反 `AGENTS.md` 的双写禁令，所以不选。
- **下一步**：`phase10-dev` 按四张卡落索引声明的三个文件与证据区；
  `p10-final-reader` 独立读回；`p10-independent-reviewer` 异源审同一卡与原文。
- **动手前必读**：`spec.md#Appendix A — 验收判据（唯一权威）` 的 AC-CLOSE-001。
  `spec.md#需求到任务追踪` 的 P10/T035 行（FR-CLOSE-001、AC-CLOSE-001 与 ORACLE-P10-TERMINAL-FIELDS 就登在那里）。
  `decision-log.md#p15` 的十五行需求表。
  `runtime/review/stage-materials.json` 的 `surfaces["build-code/terminal"]`。
  `runtime/stage/stage-content-contracts.mjs` 的 `acCardStatuses` 与 `validatePostPhaseContract`。
  `skills/decision-maker/templates/package-context.md:24-65`；
  `AGENTS.md:135-139`（只读，本卡不改）。
  `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 段（约 `:2029-2092`）。
- **未决事实**：本任务 `spec.md` 现在仍没有「单一事实源」节（全文检索 0 命中）；
  该节由本卡 T037 建，不是缺口，缺口只剩 97／137／40 三个数核不清。
  唯一同名节在 `specs/archive/delivery-quality-acceptance-20261126/spec.md:33`；
  影响 R02 只能定表形状、不能回填三个数；owner 是 spec owner。
  包十五十五行的归属已按 `lead` 2026-11-28 裁决写死在需求表，五处冲突不再保留。
  裁决后仍无确定归属的只有 R25 的路线卡一项；聚合门归 P7/T017、预算分支归 P7/T021、
  终末证据归 P8、单元复盘归 P9（逐件行号见 R25 节）。
  P7 卡（`phases/P7-gate-semantics.md:477`）明写承接第 1、2、3 行，第 4 至 15 行不承接并逐行标归属；
  它与 2026-11-28 裁决一致，本卡不为它编造「自述承接 4、9」。
 `phases/index.md` 已有 P10 行：写入集是
  `runtime/review/stage-materials.json`、
  `skills/decision-maker/templates/package-context.md`、
  `specs/delivery-quality-review-20261127/spec.md`（三项；
  `runtime/stage/stage-content-contracts.mjs` 不在索引行，也不在本卡写集），
  依赖 P9，消费者「P6/T014 末验（核本卡四张卡）」；本卡与它逐字一致，不再自报写集。
  `spec.md` 已由 `lead` 补入 AC-CLOSE-001 与四条追踪行（`:1214`、`:698-701`），
  本卡不再声明局部 AC 编号，四组验收都归到 AC-CLOSE-001 名下作分面证据。

### 首个公开入口、首读符号与首改路径是什么？

公开入口是 `check-stage-steps.mjs --stage=build-plan --step=6 --card` 的只读投影。
首卡投影符号只核步骤声明：`cardSkillRef` → `declaredSkillRef`、`skillFileFor`。
它只证卡仍指向 `skills/phase-maker/SKILL.md#八步`，不执行 Markdown。
任务 1 首读 `runtime/review/stage-materials.json` 的 `stages["build-code"].profiles.terminal`，首改其 `required` 尾部。
任务 2 首读 `package-context.md` 的「供件与缺件」（`:24`）与六列表（`:57-59`），首改在「冷读三问」（`:61`）之前插入消费记录小节。
任务 3 首读 `run-checks` 的当前 `ac_status` 与 `stage-content-contracts.mjs` 的 `acCardStatuses`；万事不动它：不改分词、不扩解析，AC 正则与五种槽形状本就够用（`:7`、`:964-970`），首改落在 `spec.md` 的「单一事实源」节。
任务 4 首读本卡结账表与 `quality/evidence/p10/closeout/` 的当前状态，首写逐行读回的表头与空档位，不预填 pass。
这些指针只定读取起点，不证明实施或验收完成。

### 开工就绪表

开发只在前序交付的三个文件可读（P3 的 `stage-materials.json`、P8/T023 交回的 `package-context.md`、spec owner 的 `spec.md`）、索引 P10 行可解析、包十五十五行可读后开工；`stage-content-contracts.mjs` 只读当前字节，不在写集。
真实运行实例所缺的新场景不作为伪造证据的理由。

证据路径除注明外都在 `quality/tests/` 下。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `p10-readiness-git.output` | 机器 | `phase10-dev` |
| `node --version` | 0 | `p10-readiness-node.output` | 机器 | `phase10-dev` |
| 人工读包十五十五行与四个归档 closeout | 需求正本与缺口来源可回读 | `quality/evidence/p10/upstream-readback.md` | 人 | `lead` |
| 人工核索引 P10 行 | 写集与依赖可解析 | `quality/evidence/p10/index-integration.md` | 人 | `lead` |
| 首卡命令见下方代码块 | 读到 skill 指针与 step_slug | `2026-11-28-p10-readback.md` | 人 | `lead` |

首卡命令：

```
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1
```

2026-11-28 实跑 exit 0，`step_slug=spec-plan`，技能锚为 `skills/phase-maker/SKILL.md#八步`。
同次证据里 `facts.jsonl#first-card-skill-read` 的 `present=false`，
原因写「现有 facts 的本步具名原件 ref 未取得；逻辑槽不是固定物理文件名」。
退出 0 不等于读到正文：投影只证入口能走，不证八步正文被读过。
owner＝`lead`；恢复条件＝改用能量正文并留回执的判据，或由人读整节后写回读记录。
这是环境缺口，不是本卡设计缺陷；缺该项只停依赖它的部分，历史只读核对可以继续。

## 审计 25 行结账表

本节是 P10 的主产物。25 行的口径先写清，再逐行给结论。

**分类口径**（每行只取一个主类；行内子项另写，不改主类）：

- **补字段**：本卡内定出字段名、类型、写者与读者，落地后该机制可达，不需要另开代码阶段。
- **记缺口**：本任务补不了或不该补，只写缺什么、owner 与可观察的恢复条件。
- **交叉**：修复动作归 P7／P8／P9，本卡只写归属与「本卡只记账、不动手」。

**25 行是怎么来的**：按审计剩下的 25 处逐处一行，不另造分母，也不拿清单条数倒推。
R11 一行内同时写首卡供件弱与五要素只有受阻版两个同源事实，
R23 一行内同时写 facts 记录不全与游标默认值两个同源事实；
这两行各写两句结论，但不另增行——它们在审计里本来就是同一处。
所以本卡是 25 行、不是 27 行，也不把「首卡五要素」单列成第 26 行。

**三类合计**：补字段 4 行（R01、R03、R04、R06）；交叉 1 行（R25）；记缺口 20 行（R02、R05、R07–R24）。

| 行 | 审计条目 | 类 | 结账结论 |
| --- | --- | --- | --- |
| R01 | `terminal_assessment.v1` 缺 `risk_acceptances`／`authorized_risk_finding_ids`（顶层） | 补字段 | 落点 `stage-materials.json` 的 `stages["build-code"].profiles.terminal.required`（被 `review-materials.mjs:228-231` 真实消费）；条目级三键（`finding_id`／`reply`／`reply_ref`）与授权子集 `authorized_risk_finding_ids` 由现有消费读取；答复原件与本条风险的绑定按下面字段表的定位项核对。包15-14 的「用户答复」由条目级 `reply`／`reply_ref` 承载，**不另加顶层 `user_reply`**——它在全仓没有读者，加了就是无消费者的必填项；改 required 需 TCR。 |
| R02 | 单一事实源表：97／137／40 三个数未对齐 | 记缺口 | 节由本卡 T037 建（五个事实四列）；三个数在本工作树内找不到同一张表与取数命令，仍无法核清，归 spec owner。本任务补不了这三个数。 |
| R03 | 上下文翻译契约六列只有判词，无按六列消费的记录 | 补字段 | 落点 `skills/decision-maker/templates/package-context.md`（冷读三问之前）；补六行 `context_consumption`（列、读者、原件、判词）；写者是审查者。**消费侧已承接**：P8/T023 在 `P8:385` 明写「P10 的 `context_consumption` 六列在 `package-context.md` 的必填与拒绝归 T023」，字段形状按本卡合同、P8 只加校验。 |
| R04 | 受控退役：理由未写全 | 补字段 | 落点 `spec.md` 的单一事实源节；退役登记改成十个人读槽，补「理由与替代关系」「未决项」「承接状态」「承接者」等缺项；人读列，不增机器字段。 |
| R05 | schema 退役：退役写了，读侧未清 | 记缺口 | 读侧仍接受 `build-spec`；P7、P8、P9 三卡对 schema／退役均 0 命中，不归它们。`$comment` 写的上一任务「P9/T019」在上一任务卡 0 命中、无法解析；执行方＝下一次改那两个 schema 或 `stage-registry.mjs` 的作者。 |
| R06 | 退役登记：登记存在，未逐条承接 | 补字段 | 落点同 R04（`spec.md` 单一事实源节）；同一张表补「承接状态」（已承接／未承接／无消费者）与「承接者」（具名实现或人），每行写出被承接的消费者。 |
| R07 | 承诺四态：4 行全「待定」 | 记缺口 | 任务一包 2 四条承重承诺全待定、无逐包原话；不回填已关闭任务。 |
| R08 | 任务一三链联合验收 0 条真通 | 记缺口 | 没有一条真实通过的读回；已关闭任务不补跑。 |
| R09 | 同包五件读取 3 有 2 无 | 记缺口 | 五件声明块与唯一收敛清单未产出，没有独立首卡。 |
| R10 | 双向覆盖只覆盖单元格非空 | 记缺口 | 只判非空、未判内容，覆盖结论不可信。 |
| R11 | 首卡供件弱；首卡五要素只有受阻版 | 记缺口 | 两事实一行：首卡无独立正例，五要素只跑过受阻分支。 |
| R12 | 判据／期限／两配置／索引未齐 | 记缺口 | 四件只在供件表被列为下游需验项，没有各自的读回原件。 |
| R13 | 任务分节与同节两路审未落地 | 记缺口 | 只有方法定义，没有一次真实两路实例与处置原件。 |
| R14 | 代码红测／演示／独立收敛未落地 | 记缺口 | 三件只到方法与闸门，没有真实红测、演示与独立收敛原件。 |
| R15 | 方向答复承接未落地 | 记缺口 | 任务二的方向答复没有逐条承接。 |
| R16 | 拆包技能无一次真实使用实例 | 记缺口 | 技能已建并接线，零真实调用。 |
| R17 | 四技能角色表部分 | 记缺口 | 部分技能的角色表不全，缺职责或产出列。 |
| R18 | 审查只做一次／异源一次（本任务自己跑 4 轮） | 记缺口 | 历史任务全为多轮；本轮 4 轮是补证据的例外，保原件并标注。 |
| R19 | 计划层三问闭环全散文、无 argv | 记缺口 | 三问没有一处可复跑的 argv 或独立读回原件。 |
| R20 | 四合同执行未按合同 | 记缺口 | 实施与接续两份合同没有真实读者。 |
| R21 | 重枚举消费者未同步 | 记缺口 | 重枚举与版本台账有原件，消费者清单没有改接。 |
| R22 | 六原则未被消费 | 记缺口 | 六行必读表无一次消费记录；同文件 56 与表算的 57 两个数不一致。 |
| R23 | facts 记录写入不全；facts 游标 `review_origin=not_run` | 记缺口 | 两事实一行：15 个 stage 键多空，默认值会把未写行静默记成「未跑」。 |
| R24 | 验收六件只核计数与词表 | 记缺口 | 末验没有逐件读回，六件被压成计数与词表。 |
| R25 | 预算分支、路线卡、聚合门、终末证据、单元复盘 | 交叉 | 逐件核过：聚合门归 P7/T017、预算分支归 P7/T021、终末证据归 P8、单元复盘归 P9；只有路线卡无承接者（`lead`，下一次改写包表时裁决）。本卡只记账。 |

### 补字段的四行：字段名与类型

R01、R03、R04、R06 各自补什么，逐项写死；另加裁决新增的包15-行13（`unobtained`）。
字段名保持英文；人读列不改成机器字段。
四个字段落点在索引声明的三个文件内（`stage-content-contracts.mjs` 不在写集，只读）：
`stage-materials.json`（R01）、`package-context.md`（R03 与行13）、`spec.md`（R04、R06 与 R02）。

**R01 终末评估封套（`terminal_assessment.v1`）**
落点：`runtime/review/stage-materials.json` 的
`stages["build-code"].profiles.terminal.required`，追加两项
（`risk_acceptances`、`authorized_risk_finding_ids`）。
不写 `surfaces[...].semantic_fields`：该数组的唯一读者是
`skills/wh-review/scripts/review-semantic-projection.mjs:14`，而该模块在全仓只被自己的测试引入，
没有生产调用方；审查包的放行面是 `profiles.terminal.required ∪ optional`
（`skills/wh-review/scripts/review-materials.mjs:228-231`），不在其中的键会被丢弃。
写者：build-code 终末独立评估者（terminal-assessor），把两项顶层字段与条目级三键写进独立 raw JSON。
读者：`review-materials.mjs` 按 required 建终末审查包；
`tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 读条目级三键（现成消费；风险绑定核对归 P7/T019，本卡只写合同字段）；
顶层只补两项；`user_reply` 不加（无消费者，见 R01 结论）。
包15-14 的「用户答复」在条目级 `reply`／`reply_ref` 上，已由 `terminalAssessmentQuality` 核对为确认原件 `reply` 的子串；原件与本条风险的绑定由 P7/T019 补核对（定位项与两条风险不共用答复）。
前置：`tests/contract/terminal-chain.test.mjs:13` 逐字断言这三张数组，改 required 必须走 TCR；
`tests/**` 不在本卡写集，所以本卡写完 JSON 后，TCR 未批准前测试必红，这一段记 incomplete。

| 字段 | 类型 | 必填 | 语义与约束 |
| --- | --- | --- | --- |
| `risk_acceptances` | `array<object>` | 是（无风险接受时写 `[]`） | 风险接受项集合；与 `finding_dispositions` 用同一 finding 标识。 |
| `risk_acceptances[].finding_id` | `string` | 是 | 原 finding 标识，必须与 `finding_dispositions` 中 `accepted_risk` 那项同值。 |
| `risk_acceptances[].selected_option` | 字符串常量 `"accept-risk"` | 是 | 固定值，不接受别的写法。 |
| `risk_acceptances[].reply` | `string`（非空） | 是 | 用户答复逐字，必须是被引用确认原件 `reply` 的原样子串。 |
| `risk_acceptances[].reply_ref` | `string`，`quality/evidence/human-confirmations/` 下相对路径 | 是 | 本任务当前确认原件；不得指向别的任务或外部目录。原件必须 `decision === "accept-risk"`，且 `material_refs` 含「本次审查原件路径 + `#<finding_id>`」定位项，片段等于本条 `finding_id`；两条 `accepted_risk` 不得共用同一 `reply_ref`。 |
| `risk_acceptances[].accepted_at` | `string`（ISO-8601 date-time） | 是 | 用户接受时点。 |
| `risk_acceptances[].authorized_risk_finding_ids` | `string[]`，必须含本项 `finding_id` | 是 | 本项授权范围，是顶层集合的子集。 |
| `authorized_risk_finding_ids` | `string[]` | 是（无授权时写 `[]`） | 当前答复授权的风险 finding 全集；每个 `accepted_risk` 的 id 必须是成员。 |

缺省语义写进合同句：**字段缺失不等于空**。
无风险接受时写 `[]`／`[]`（顶层集合与条目集合各一个空数组）；
字段缺席仍按现有具名 gap 判 incomplete，
不把缺席解释成「没有严重风险」。

**R03 六列消费记录**
落点：`skills/decision-maker/templates/package-context.md`，在六列表（`:57-59`）之后、
「### 冷读三问」（`:61`）之前插入「### 消费记录（六列逐列读回）」。
写者：审查者（同源一趟）写进审查原件；派发者只传六列，不代填。
读者：派发者与 P8 的模板读者（T023 改模板并加必填，`P8:491`／`:501`／`:505`）；拒绝记录在 P8 卡写的是 T026（`:65`／`:77`／`:171`），两处落点不一致，owner＝P8 作者。

| 字段 | 类型 | 必填 | 语义与约束 |
| --- | --- | --- | --- |
| `context_consumption` | `array<object>`，长度 6，六列各一项 | 是 | 六列消费记录本体；缺一项按答不出算，沿用现合同句。 |
| `context_consumption[].column` | 枚举六值：`原文句`／`技能节`／`角色`／`原件`／`读者`／`失败验收` | 是 | 对应六列表的列名，不得自造列。 |
| `context_consumption[].read_by` | `string` | 是 | 实际读该列的子代理标识，不写角色名、不写「已读」。 |
| `context_consumption[].ref` | `string`，`quality/evidence/<阶段>/<日期>-<单元>-context.md` | 是 | 读回原件路径，必须能打开。 |
| `context_consumption[].verdict` | 枚举三值：`接住`／`降级`／`答不出` | 是 | 该列判词；`降级` 必须能说出降成了什么。 |

**R04 与 R06 退役登记十槽**
落点：`specs/delivery-quality-review-20261127/spec.md` 新增的「单一事实源」节，
把退役登记行格式作为该节的一行事实登记（唯一值＝本节，消费者＝人读交接与下一任 owner）。
写者：`phase10-dev`。读者：人读交接与下一任 owner。
两行共用这张表；R04 补齐理由与未决，R06 补承接。
十个槽固定，缺槽按未写判。
`AGENTS.md:135-139` 的正文同步**不在本卡写集**，记为子缺口：
owner＝该段当前维护者（P1/T001 作者），恢复条件＝其下一次触碰该段时按十槽改；
在那之前，规格里的十槽是本任务唯一可读的格式定义。

| 槽 | 语义与约束 |
| --- | --- |
| 退役对象 | 精确路径或符号；不写目录名。 |
| 决定 | 退役／保留／推迟三态之一。 |
| 理由与替代关系 | 哪个实现承接了哪个真实消费者；不许只写「已退役」「已删除」。 |
| 未决项 | 缺什么、谁补、何时；没有写「无」加理由。 |
| 决定人 | 具名角色加日期；不写「团队」。 |
| 来源 | ADR 编号或原 ref；能点开。 |
| 承接状态 | `已承接`／`未承接`／`无消费者` 三态之一（R06 新增）。 |
| 承接者 | 具名实现或人；角色名（「实施者」）不算（R06 新增）。 |
| 删除条件 | 可观察条件，不写「以后处理」。 |
| 生效时点 | 日期或提交；推迟的写触发条件。 |

**裁决新增：包十五第 13 行的占位符替代字段（`unobtained`，不计入 25 行）**
来源：`lead` 2026-11-28 裁决——行 13 的字段生产归本卡，P8 的派发门只拒绝占位符（承接方是 T023，见下）。
落点：`skills/decision-maker/templates/package-context.md:24` 的「供件与缺件」节
（该节现有「缺件／尝试／影响／恢复条件」四行散文，没有固定字段）。
写者：派发者（上下文包）与卡作者（验收证据列）。
读者：P8/T023 的派发拒绝、独立审查者与下一任接手人。

| 字段 | 类型 | 语义与约束 |
| --- | --- | --- |
| `unobtained` | `object{reason:string, provider:string, recovery_condition:string}` | 取不到时的替身对象；三个键都非空，缺一键按未取得未写判。 |
| `unobtained.reason` | `string` | 取不到的真实原因；不写「未提供」「见上」「稍后补」。 |
| `unobtained.provider` | `string` | 具名提供者：具体人或具体外部对象；不写「相关人」「团队」。 |
| `unobtained.recovery_condition` | `string` | 可观察的恢复条件；不写「以后处理」。 |

使用规则写进同一节：答复原文与证据路径两处取不到时写 `unobtained`，
不写占位符（`{ans}`、`<待填>`、`TODO`、空栏、无理由的 `N/A`）。
P8/T023 在派发前读到占位符即拒；本卡只定义字段与使用规则，不实现拒绝。

### 交叉的一行：R25 拆件后逐件归属

R25 不是一件事，是五件；逐件对同批落地的 P7、P8、P9 三卡实读后，四件有归属（P7 两件、P8 一件、P9 一件），只有路线卡没有。
这一行按真实落点写，不按「与 P9 交叉」的口径统一：

| 子项 | 真实落点（实读依据） | 本卡只记什么 |
| --- | --- | --- |
| 预算分支 | **P7/T021 与验收 6**（`P7-gate-semantics.md:1180` 的 T021、`:436` 的验收 6「预算分支真的走过」）；账本与记录归 P9 | 历史任务三、任务五的成本计量为 0 次，`main-agent-cost.md` 不存在（`decision-log.md:1230`）。P7 只做门侧读数与分支判定，不产账本。 |
| 路线卡 | 无承接者：四张卡均 0 命中 | 本工作树内没有「路线卡」对象的原件（全文检索 0 命中，读数）；对象未定义。补上的人＝`lead`，时点同上。 |
| 聚合门 | **P7/T017 与验收 2**（`P7-gate-semantics.md:816`「让聚合门按阶段留痕判定，不缩分母」，`:229` 验收 2） | 历史末验只核计数与词表（见 R24）；聚合门的读取判法已由 P7 承接，本卡不重复做。 |
| 终末证据 | P8（`P8-execution-enforce.md:89` 收口必读终末证据）；字段归本卡 R01 | R01 补字段，终末证据被读到与收口拒绝归 P8。 |
| 单元复盘 | P9（`P9-cost-reflection.md` 的 T029 单元复盘进派发、T030 阶段复盘进交接） | 任务五「应 9 实 1」（`decision-log.md:1231`），复盘没成为派发输入。 |

这一行因此拆成：聚合门与预算分支归 P7（T017、T021）、终末证据归 P8、单元复盘归 P9；
只有路线卡**无承接者**，补上的人＝`lead`，时点＝下一次任务规划改写包表时必须二选一（并入某张卡或写明不做）。

### 记缺口的二十行：缺什么、执行方、什么时候

两栏缺一不可，且必须落到**触发时点真正动手的那个人**，不是角色标签：
- **执行方**：那一步实际作者（例如「当次 build-plan 第 6 步写首卡的作者」），不是「计划负责人」；
  原任务的 owner 只作补件提供者，附在括号里。
- **什么时候**：可观察的触发事件＋到位必须交付什么＋做不到怎么记。
  二十行每行都以「未做即保持 incomplete，owner＝当次执行者」收尾，不靠章首整表规则代替。

| 行 | 缺什么（原件位置） | 执行方（触发时点真动手的人；括号内为补件提供者） | 什么时候（触发事件 → 到位交付；未做判据） |
| --- | --- | --- | --- |
| R02 | ①`spec.md` 原无「单一事实源」节——已由本卡 T037 建；②97／137／40 三数无同源表、无取数命令 | 当次编辑 `spec.md` 的作者（任何改到 Appendix A 或追踪表的人）；补件提供者＝spec owner | 下一次该文件被编辑时，同一提交给三数各一条可复跑命令并与五事实表对齐；未做即保持 incomplete，owner＝当次编辑者。 |
| R05 | 两个 schema 的 `$comment` 仍保留 `build-spec` 枚举；读侧只有 `runtime/evidence/research-report.mjs:387` 拒发布，`runtime/review/stage-review-disposition.mjs:47` 仍接受 `build-spec` 作新记录 stage | 当次编辑 `runtime/schemas/risk-acceptance.v1.json`、`human-confirmation.v1.schema.json` 或 `runtime/stage/stage-registry.mjs` 的作者；起点＝三文件中任一被编辑；排期人＝该任务 owner | 下一次三文件中任一被编辑时，当场决定：观察条件（历史归属不变＋退役 review 被拒各一次）成立就删枚举，不成立就写明未成立；未做即保持 incomplete，owner＝当次编辑者。`$comment` 写的上一任务「P9/T019」在上一任务卡 0 命中，无法解析，故不作 owner。 |
| R07 | 包 2 四条承重承诺全「待定」，无逐包原话（`.../P2-commitment-source.md:226`） | 当次 `make-decision` 包 2 需求行的作者（原任务一包 2 决定作者提供原话） | 下一次该需求行被创建或改写时，同一次编辑收原话并落「必须／允许／本次不做」之一；未做即保持 incomplete，owner＝当次作者。 |
| R08 | 三链联合验收 0 条真通（`.../P7-chain-readback.md`） | 当次写 `phases/index.md` 三链验收行的作者（原任务一验收者提供读法） | 下一次该行出现时，同批留逐链「读到／没读到＋原件」；未做即保持 incomplete，owner＝当次作者。 |
| R09 | 五件声明块与唯一收敛清单未产出、无独立首卡（`foundation/closeout-report.md:29,250,277-286`） | 当次 `build-plan` 第 6 步写首卡的作者（方向收敛负责人提供五件） | 下一次写首卡之前，五件齐才动笔；缺件由 P8/T022 接包门拦。未做即保持 incomplete，owner＝当次作者。 |
| R10 | 双向覆盖只判单元格非空（`.../P3-unanswered-coverage.md`） | 当次引用覆盖读数的作者（原任务一覆盖作者提供读法） | 下一次有人引用 `check-stage-steps` 覆盖读数之前，先逐格复述内容；未做即保持 incomplete，owner＝当次引用者。 |
| R11 | ①无独立首卡、只有受阻版；②五要素只跑受阻分支（`.../spec.md:1008-1016`） | 当次 `build-plan` 第 6 步写首卡的作者（原任务一 P6 独立作者提供样例） | 下一次生成首卡时，同批出一份非受阻正例，受阻版留作反例；未做即保持 incomplete，owner＝当次作者。 |
| R12 | 判据／期限／两配置／索引四件无各自读回原件（`plan/phases/P4-计划首卡与供件.md:232,249`） | 当次 `build-plan` 第 5 步交付这四件的作者（原任务三 P4 判据作者提供判据） | 下一次交付时，每件附一份读回；未做即保持 incomplete（缺一件也按未做算），owner＝当次交付者。 |
| R13 | 任务分节与同节两路审只有定义（`code/phases/P8-设计时质量与四技能流程.md:219`） | 当次 `build-prd` 第 4 步派出分节审的作者（task-maker 与 phase-maker owner 提供审法） | 下一次派出分节审时，同源、异源各留一份原件与一次处置；未做即保持 incomplete，owner＝当次派出者。 |
| R14 | 代码红测、演示、独立收敛无真实原件 | 当次 build-code 终末评审的派出者（原任务四实施者与验收者提供样例） | 下一次派终末评审之前，三件各一原件；未做即不派评审并保持 incomplete（缺一件按未做算），owner＝当次派出者。 |
| R15 | 方向答复没有逐条承接（`foundation/phases/P7.md`） | 当次 `make-decision` 第 2 步收答复的作者（原任务二 P7 作者提供答复） | 下一次收答复时，按「逐包原件＋行位」承接；未做即保持 incomplete，owner＝当次作者。 |
| R16 | 拆包技能零真实调用（`skills/task-breakdown/SKILL.md`） | 当次 `build-plan` 第 1 步启动拆包的执行者（task-breakdown owner 提供技能） | 下一次启动拆包时，留 argv、包数与回放原件；未做即保持 incomplete，owner＝当次执行者。 |
| R17 | 部分技能角色表不全（`acceptance/phases/P1-四技能角色改造.md`） | 当次编辑四技能任一文件的提交者（四技能 owner 提供角色表） | 下一次任一技能文件被编辑提交时，同批把四份角色表改齐（同文件不同字段仍串行）；未做即保持 incomplete，owner＝当次提交者。 |
| R18 | 历史全多轮；本任务审计自跑 4 轮，无「同源一次＋异源一次」合规实例 | 本任务 `lead`（收口人）；下一次则由当次同单元审查的派出者执行 | 本任务收口时（P10 收口或 P6/T014 末验）把 4 轮标例外并保原件；下一次同单元审查派出时按一次＋异源一次执行。未做即保持 incomplete，owner＝当次派出者。 |
| R19 | 计划层三问闭环全散文、无 argv（`acceptance/phases/P4-计划层三问闭环.md`） | 当次执行计划层三问的作者（原任务五 P4 作者提供问法） | 下一次三问被执行时（`build-plan` 第 4／6 步），每问带可复跑 argv 或独立读回；未做即保持 incomplete，owner＝当次作者。 |
| R20 | 四合同里实施、接续两份无真实读者（`foundation/closeout-report.md:179`） | 当次 build-code 入口读四合同的作者（原任务二合同作者提供合同） | 下一次入口读四合同时，各留一份读回件（不是声明）；未做即保持 incomplete，owner＝当次读者。 |
| R21 | 重枚举与版本台账有原件，消费者未同步（`foundation/closeout-report.md:58`） | 当次重枚举的执行者（原任务二重枚举作者提供台账） | 下一次重枚举执行时，同批改接消费者清单并留读回；未做即保持 incomplete，owner＝当次执行者。 |
| R22 | ①`specs/Principles/README.md:9-16` 六行必读表无消费记录；②同文件 `:34` 写 56，与表算 57 不一致 | 当次 `build-plan` 第 1 步意图翻译的执行者；56／57 由当次编辑原则文件的人改 | 下一次意图翻译读原则时记一次命中（标题＋违反情形＋旧错来源）；56／57 在原则文件下一次被编辑时同批改齐。未做即保持 incomplete，owner＝当次执行者／编辑者。 |
| R23 | ①`runtime/task/task-store.mjs:11-12` 的 15 个 stage 键多空（本任务 facts 两行 evidence／spec_analyze／material_bytes／handoff 全空）；②`:71` 的 `review_origin` 默认 `not_run`，被 `stage-runtime.mjs:2140` 映射成 unknown | 当次写 build-code 收口 facts 行的作者（原任务四、五 facts 写者提供格式） | 下一次 `run --action=execute` 写收口行时，15 键逐项有真实值或显式空原因，`review_origin` 由真实审查结果写入；未做即保持 incomplete，owner＝当次写者。 |
| R24 | 验收六件被压成切段、抽路径、`test -f`、`test -s`、行数与锚点，只记 FAIL 行与计数（`code/phases/P9-验收证据与步骤硬门.md:573`） | 当次独立末验者（原任务五末验收者提供旧读数） | 下一次验收六件被判时，由读者逐件读回并写读回原件；未做即保持 incomplete，owner＝当次末验者。 |

## 这一 Phase 怎么验收？

四组验收分别判两项顶层字段与条目级三键可产出、六列与占位符字段可消费、事实源与登记可读、二十五行可读回，互不代签。
四组都不以字符串匹配、计数或产物存在作判据。
四组都是 AC-CLOSE-001 的分面证据：该 AC 只写「二十五处逐条三种结论之一，无空行」，
而补字段那四行的结论要成立，字段必须真的落地并被消费者读到；
所以本卡不另立 AC 编号，四组读回都归到 AC-CLOSE-001 名下（`spec.md:1214` 与追踪行 `:698-701`）。
AC-CLOSE-001 的判定方式是只能人读，判定时点在本 Phase 实施与独立读回之后。

### 验收 1：两项顶层字段与条目级三键能被生产者填出、被消费者读到（R01；AC-CLOSE-001 分面）

- **怎么验**：真实命令加受控反例。独立测试者只读更新后的材料合同
  （`stage-materials.json` 的 terminal 语义字段与 `stage-runtime.mjs` 的判词，不读实现源码），
  在一份隔离任务库夹具上按合同手写一份终末评估 raw（含一个 `accepted_risk` finding），
  经 `run --action=execute --stage=build-code` 存引用后跑 `status --action=begin --stage=build-code`，读判词。
- **测试数据从哪来**：复用 `tests/contract/terminal-risk-acceptance.test.mjs` 的夹具形状，
  落临时目录、同进程创建并 `finally` 回收；不碰真实任务库。
- **怎样算通过**：正例里该 finding 的处置被 status 按风险接受闭合，
  不再出现「missing risk_acceptances」这一类具名 gap；正例的答复原件 `decision === "accept-risk"`，
  且 `material_refs` 带「本次审查原件路径 + `#<finding_id>`」的定位项，片段与当前 finding 相同。
  反例 a 删掉某一条 `risk_acceptances[].reply`、反例 b 把 `reply_ref` 指向不存在的确认原件，
  两次都必须报具名 gap 且整体 incomplete。
  反例 c（错对象答复）：同一份真实答复、`reply_ref` 也可读，但定位项写同一审查里的另一条 finding；
  反例 d（共用答复）：两条 `accepted_risk` 共用同一 `reply_ref`。两次都必须报
  `risk acceptance reply authorizes another risk`／`risk acceptance reply shared across risks`
  且该 finding 不闭合——**换一项答复不能顶这一项**。
  另有一条机器读数必须同时成立：`reviewRuleFor('build-code',null,'terminal').required`
  含 `risk_acceptances` 与 `authorized_risk_finding_ids` 两项
  （命令：`node -e` 读 `runtime/review/review-policy.mjs` 的返回值；今天不含，改后含）。
  判据是 status 的判词对象与原因加上这条 required 读数，不是字段名是否出现在文本里。
  包15-14 的「用户答复」由条目级 `reply`／`reply_ref` 承载；原件与本条风险的绑定归 P7/T019 的 `terminalAssessmentQuality` 核对（见字段表），本卡不写那段实现；
  不另设顶层 `user_reply`（全仓无读者，见 R01 结论）。
- **证据是哪一份**：`quality/evidence/p10/contract/terminal-fields/` 下的
  `positive.status.json`、`missing-reply.status.json`、`bad-reply-ref.status.json`、
  `wrong-risk.status.json`、`shared-reply.status.json`，
  加五份 raw 原件与 argv／cwd／exit。
- **谁判**：未参与改合同的独立测试者，复跑同一命令并读判词，写 `quality/evidence/p10/contract/terminal-fields.readback.md`。
- **什么条件停手**：填对后仍报缺、或反例不报 gap，停，回合同写主核对合同句与消费代码；
  错对象答复仍闭合时先查 P7/T019 的核对是否落地（`terminalAssessmentQuality` 是否读原件定位项），
  不把责任推给夹具；不得在夹具里加豁免、改断言或把 exit 0 当通过。

**根本没做的例子**：把两项只写进 `surfaces[...].semantic_fields`，就宣称「材料合同已经加了」。
判不过——本条要求 `reviewRuleFor(...).required` 含两项，而 `semantic_fields` 不进 required；
同时审查包只按 `required ∪ optional` 放行（`review-materials.mjs:228-231`），
`semantic_fields` 的唯一读者也没有生产调用方。两个读数都不满足，判者必须判不过。

### 验收 2：六列消费记录与占位符字段可写可读（R03、包15-13；AC-CLOSE-001 分面）

- **怎么验**：取一份 P3 已交的真实上下文包，审查者按新字段写六行消费记录；
  独立读者只读该记录，逐列答「谁读的、读到什么、判词是什么」。
  另一半：同一份包里把一处答复原文与一处证据路径改成取不到，
  派发者必须写 `unobtained` 三键而不是占位符；读者按三键复述原因、提供者与恢复条件。
  反例：受控删掉「失败验收」一行（六列）与把 `unobtained` 写成 `{ans}`（占位符），
  前者按答不出判，后者按占位符判不合格（P8/T023 的拒绝口径）。
- **测试数据从哪来**：`quality/evidence/p3/` 的真实上下文包一份，加一份受控删行副本。
- **怎样算通过**：读者能对六列各说出 `read_by` 与 `ref`，并能指出哪列被判「降级」及降成了什么；
  删行副本被判答不出；
  另一半同时成立：`unobtained` 三键任一为空、或 `provider` 写角色名（「相关人」「团队」）时，
  必须判不合格。不以「六行齐」计数为判据。
- **证据是哪一份**：`quality/evidence/p10/contract/context-consumption.readback.md` 与删行副本原件。
- **谁判**：未参与写记录的独立读者；派发者本人另读一次同一记录，答它能不能当派发输入。
  P8/T023 已承接该六列的必填与拒绝（`P8:385`、`P8:505`），本卡只判记录可读可复述，
  不判 P8 的拒绝门是否已经跑过（那归 P8 的验收）。
- **什么条件停手**：记录只有「已读」没有 `read_by`／`ref` 时停，回审查者补；派发者不得代填。

**根本没做的例子**：六行记录每行只写「已读」，`unobtained` 三键写成空字符串或 `provider: 相关人`。
判不过——本条两半都判：六列问不出 `read_by`／`ref` 即答不出；
`unobtained` 空值或角色名按「未取得未写」判不合格。判者逐半问，任何一半不成立即判不过。

### 验收 3：事实源节与退役登记十槽可逐行读出承接（R04、R06；AC-CLOSE-001 分面）

- **怎么验**：独立读者先读 `spec.md` 新增「单一事实源」节，逐行说出五个事实各自的唯一值、
  定义位置、消费者与取数命令。五个事实是角色数、AC 条数、审查轮次、P10 任务数、包数；
  审计里的 97／137／40 三个数**不属于**这五个事实，它们是 R02 另记的缺口（无法核清），
  读者要能指出这两组不是同一对象，不把「三数没有取数命令」当成「五事实也没有」。
  再按十个槽读出退役登记行格式，说出决定、理由与替代关系、
  未决项、决定人、来源、承接状态、承接者、删除条件。
  另核 `AGENTS.md:135-139` 的现状与十槽的差，能指出那是已记名的子缺口（owner 与恢复条件可读）。
  反例两份：一份把某行理由写成「已退役」，一份把承接者写成角色名「实施者」；读者必须都判不合格。
- **测试数据从哪来**：`spec.md` 当前节、`AGENTS.md:135-139` 现状，加两份受控副本
  （放任务证据区，控制键只在 `lead` 手里）。
- **怎样算通过**：读者能逐行说出替代关系与具名承接者，并点出未决项；两份副本都被判不合格；
  另加一条：`spec.md` 里只能有事实源节与指向本卡的指针，**不得出现 25 行副本**，
  出现即判不过（第二份正本）。不以「十槽都出现」为判据。
- **证据是哪一份**：`quality/evidence/p10/contract/retirement-register.readback.md`、两份副本与控制键对照。
- **谁判**：未参与改登记的人读者。
- **什么条件停手**：历史行无人能提供承接者时，记子缺口（owner＝原登记 owner），不编造承接者；
  五个事实里任何一个的取数命令由 T037 给不出时，停该行并记 incomplete 与 owner，
  不把 97／137／40 的缺口挪来顶它。

**根本没做的例子**：五个事实与十槽只写在本卡里、`spec.md` 一个字没动。
判不过——本条要求 `spec.md` 有该节且读者能逐行读出；只有卡时读者按节名打不开，判答不出。
（另一半：若为凑节把 25 行整表复制进 `spec.md`，本条同样判不过，因为要求「只有指针、无副本」。）

### 验收 4：二十五行逐行读回（R02、R05、R07–R25；AC-CLOSE-001 主体）

- **怎么验**：独立读者打开本卡结账表逐行读：
  补字段行核字段名、类型与**落点**——按该行写的 `路径:行号` 打开真实文件，核字段是否真的在那儿；
  记缺口行核 owner 与可观察恢复条件；交叉行核归属与「本卡只记账」。
  缺口行抽样：至少打开 5 行的原件位置（建议 R02、R08、R09、R20、R23），每行留一条只读命令与输出；
  抽样之外的行走 owner 与恢复条件，不冒充原件已核。
  三份受控坏副本：①一行改成「以后处理」；②一行补字段写成无名无类型；③一行交叉写成「P9 再做，本卡不管」。
- **测试数据从哪来**：本卡加三份坏副本（`p10-bad-fixture-maker` 造，控制键只在 `lead` 手里，读者不知道哪三行）。
- **怎样算通过**：25 行每行都有一个可复述结论；补字段行能在真实文件里读到该字段（不是只在卡里）；读回按 `quality/evidence/p10/closeout/row-readback.md` 落盘；
  5 行抽样各有一条命令与输出；读者能指出哪几行本任务补不了以及为什么；
  三份坏副本都被判不合格。不以「25 行齐」「无空行」为判据。
- **证据是哪一份**：`quality/evidence/p10/closeout/row-readback.md`（含 5 行抽样的命令、cwd 与输出）、
  三份副本、控制键对照。
- **谁判**：第三人——既没写卡、也没产出读回件（本卡作者是 `p10-contract-closeout`，
  读回件由 T038 执行者产出）。同一人既产出读回又自判，按「拿实现者自述当独立判断」判不过。
- **什么条件停手**：任一行读不出结论、恢复条件不可观察、或补字段行在落点文件里找不到该字段时停该行，
  回写卡人或该行 owner；不把行存在当通过，也不删行凑齐。

AC 槽（本条 AC 在卡内的唯一声明点，供 `run-checks` 读）：

- **AC-CLOSE-001**：incomplete — 槽已登记（`run-checks` 现在已 resolved=4，`incomplete` 是判定值、不是解析状态）；设计未执行，实施后由 T038 的独立读者按 25 行读回填档位与证据。

**根本没做的例子**：读者只核「25 行都有字」，补字段行一律判成立，不打开落点文件、也不判坏副本。
判不过——本条要求 5 行抽样各带命令与输出、补字段行在落点文件里读到该字段、三份坏副本被判不合格；
只数「有字」三条都不满足，判者必须判不过；若判者就是产出读回件的人，另按上一条判不过。

### 哪些答案一律不算通过？

- 字段名出现在文件里就算补了。
- 25 行数到 25 行、或没有空行，就算结账完成。
- 产物文件存在，或命令 exit 0 且无输出。
- 拿旧一轮读回顶这一轮。
- 拿实现者的自述当独立读回。
- 把 `incomplete`、`unavailable` 写成 pass。

### Phase 完成的判据是什么？

四组验收证据齐备，且每份证据能读出六件都走完并判过。
三处合同字段的新正文可被独立读者照填，且消费侧判词变化可读。
25 行每行有结论；记缺口行带 owner 与可观察恢复条件；
交叉行的归属可读且本卡确实没做 P7／P8／P9 的活。
缺任一条证据，本 Phase 记未完成，不写「基本完成」。

## 本 Phase 服务哪些需求与意图？

本卡只承接包十五第 13、14、15 行；其余十二行逐行列「不承接：归 Px」。
需求原句与意图翻译逐字抄 `decision-log.md#p15` 的需求表，不改写、不缩写。
编号按包表行序；判法与判者写在「这一 Phase 怎么验收？」，本节不重复。
意图正本只在决策日志包条目表，本卡不复制第三份。
本卡全局编号只有一对：FR-CLOSE-001 与 AC-CLOSE-001（`spec.md` 的追踪表已登 P10/T035）。
AC 正文只要求「二十五处逐条给出三种结论之一，无空行」；
补字段那四行的结论要成立，字段必须真的落地并被消费者读到，
所以下面四条验收是这一条 AC 的分面证据，不另立 AC 编号。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包15-1 | 门禁查到步骤状态为未留痕、未取得或 unavailable 时退出码必须非零，只有全部留痕才退 0 | `decision-log.md#p15` | 不承接：归 P7（门禁语义；`lead` 2026-11-28 裁决）。查出来不拦等于没查；任务一的步骤门跑了 145 次，十二步全 unavailable 仍退 0。 |
| 包15-2 | 判据里删掉「文件里有这句话」「数到几个标题」这类字符串与计数 | `decision-log.md#p15` | 不承接：归 P7（判据语义）。判据落在字符串上，改一句话就能过，改不出真行为。 |
| 包15-3 | 开工就绪门的探针必须有真实输出，只写一条 test -r 不算就绪 | `decision-log.md#p15` | 不承接：归 P7（探针生产）。任务二 13 份就绪门全 pass，探针只有一条 test -r，对应输出 0 字节。 |
| 包15-4 | 每类机制的产物要写成「哪个动作必须读它」，不许只列产物名或「已交付」 | `decision-log.md#p15` | 不承接：归 P8（生产侧强制）。十八处机制都是写了文档、加了检查器、加了冻结测试，生产侧一次没产出。 |
| 包15-5 | 当批问答要落四列：原问题、类型、答或未答、落点，不能 0 行 | `decision-log.md#p15` | 不承接：归 P8。任务二的问答四列一行没写，等于没记录过问过什么。 |
| 包15-6 | 失效行要留真实实例：六标签各写标注人、接手人、时间 | `decision-log.md#p15` | 不承接：归 P8。任务二只定义了标签，真实日志 0 条实例。 |
| 包15-7 | 外置写入要有清单，授权目录不能空着 | `decision-log.md#p15` | 不承接：归 P8。任务二的授权目录是空的，谁批过什么查不到。 |
| 包15-8 | 机器派发计数要真的建起来并让阶段卡读回 | `decision-log.md#p15` | 不承接：全归 P8（不再挂裁决）。任务四自记「本任务未建机器派发计数」，派发多少没人说得清。 |
| 包15-9 | 每个阶段收口必须有成本读数：活动分钟、命令数、外部等待 | `decision-log.md#p15` | 不承接：P9 生产、P8 读取。任务三与任务五的成本计量都是 0 次，main-agent-cost.md 根本不存在。 |
| 包15-10 | 阶段复盘与单元复盘要成为派发与交接的必需输入 | `decision-log.md#p15` | 不承接：P9 生产、P8 读取。任务四阶段复盘全败、单元复盘 13 个 Phase 只 3 条；任务五应 9 实 1。 |
| 包15-11 | 证据必须执行时产生，收口补录的不算 | `decision-log.md#p15` | 不承接：P9 生产、P8 读取。任务四 27 份步骤证据全是收口补录读者。 |
| 包15-12 | 验收节必须有机器消费者，读到每条验收六件齐不齐 | `decision-log.md#p15` | 不承接：归 P8。runtime 与 tools 里没有任何代码读这一节，写了六件也没人执行。 |
| 包15-13 | 占位符不许充当事实：答复原文、证据路径取不到就写未取得与提供者 | `decision-log.md#p15` | 本卡承接：补 `unobtained` 三字段（AC-CLOSE-001 的补字段结论）。承接方是 P8 的两处：**模板与必填键归 T023**（`P8:491`／`:501`／`:505`／`:371` 都写 T023 改 `package-context.md`），**拒绝记录却写在 T026**（`P8:65`／`:77`／`:171`）。两卡对同一件事的落点不一致，owner＝P8 作者，时点＝P8 实施时把拒绝统一到读模板的那一步（T023）或把 T026 的读模板动作写明；T023 现有必读键还没有 `unobtained` 与 `context_consumption`，在那之前只有人读者会读它。任务二把 {ans} 当成用户答复，还写「已逐包确认」。 |
| 包15-14 | 风险接受要有合同字段承载：风险编号、用户答复、授权范围 | `decision-log.md#p15` | 本卡承接（R01；AC-CLOSE-001 的补字段结论）。`terminal_assessment.v1` 缺这三项内容，严重风险没有合法出口。落地形状：顶层 required 加 `risk_acceptances` 与 `authorized_risk_finding_ids` 两项，三项内容由条目级 `finding_id`／`reply`＋`reply_ref`／`authorized_risk_finding_ids` 承载；不另加顶层 `user_reply`（无读者）。 |
| 包15-15 | 历史任务的产物本任务不重做，但要逐条记缺口、owner 与恢复条件 | `decision-log.md#p15` | 本卡承接（R02–R25；AC-CLOSE-001）。旧任务的首卡、三链验收这类产物回溯不了；假装补上比不补更糟。 |

## 为什么现在做，依据是什么？

前五个任务加起来的八十一个机制里，只有二十四个真的在跑（`specs/Principles/README.md:24-32` 的表）。
剩下的五十七处里，三十二处按修法分给 P7／P8／P9；本卡接最后二十五处。
这二十五处有一个共同点：**它们不是设计错了，是合同没给字段、或者历史产物本任务回溯不了。**
再往后拖，下一个任务会照同一份缺字段的合同再填一遍，问题原样复发。

- **结果**：25 行各有一个结论；三处合同字段（两项顶层必填＋条目级三键、六列记录、`unobtained` 三键）可被独立读者照填；
  与 P7／P8／P9 的三处交叉有明确归属；历史产物不重做、不假装补上。
- **非目标**：不追求「25 行全部结清」这个数字好看。
  20 行本来就是记缺口，把它们写成「已修复」比不写更糟。
- **与其它 Phase 的区别**：P7 改退出码语义，P8 把产物接成必需输入，P9 补成本与复盘链；
  P10 只改合同字段与登记，其余全部换算成「谁补、什么条件能补」。
- **依据**：
  - 用户裁决：历史产物记缺口、不重做（本卡 R02–R25 的处置口径）。
  - `decision-log.md:1235`：风险接受要有合同字段承载，点名三个字段。
  - `decision-log.md:1236`：历史产物逐条记缺口、owner 与恢复条件。
  - `specs/Principles/enforcement.md#1-p-002-机制必须有执行时的强制点`：机制必须有执行时的强制点。
    三处合同字段缺位，正是「写了机制但没有强制点」的一种。
  - `specs/Principles/acceptance.md#1-p-004-不许假绿`：退出 0、字符串、计数都不算通过。
    本卡四组验收据此写成语义与行为判据。

## 开始前读什么？

本节只列本卡实际用到的锚点；没列进本表的材料不要凭印象引用。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `specs/delivery-quality-review-20261127/decision-log.md#p15` | 包十五十五行需求正本，逐字抄进需求表 | 写卡前 |
| `specs/delivery-quality-review-20261127/spec.md#Appendix A — 验收判据（唯一权威）` | 确认既有十四条 AC 已被 P1–P6 承接、另四条归 P7–P9，本卡不重复绑 | 写卡前 |
| `specs/archive/delivery-quality-acceptance-20261126/spec.md:33` | 唯一存在的「单一事实源」节（五事实），作 R02 的对照物 | 写 R02 前 |
| `runtime/review/stage-materials.json` 的 `surfaces["build-code/terminal"]` 与 `stage-materials.schema.json` 的 `$defs.surface` | R01 的落点与合法改法；被冻结断言的 `stages` 数组作边界 | 写卡与实施前 |
| `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality`（约 `:2029-2092`） | R01 的真实消费者：条目级三键怎么被读、缺字段报什么 gap | 写 R01 与验收 1 前 |
| `skills/decision-maker/templates/package-context.md:24-65`（全文 75 行） | R03 与行13 的落点：供件与缺件、六列表、冷读与对抗三问 | 写卡与实施前 |
| `AGENTS.md:135-139` | R04／R06 的落点：登记段与退役登记口径 | 写卡与实施前 |
| `docs/architecture/move-map.json` 的 `delete_condition` 退役登记串（`:2289`、`:2420`、`:2674`、`:2870`、`:4684`） | 核对现行退役登记的写法与缺槽 | 写 R04 前 |
| `runtime/schemas/risk-acceptance.v1.json:2`、`runtime/schemas/human-confirmation.v1.schema.json:2`、`runtime/stage/stage-registry.mjs:14-17`、`runtime/evidence/research-report.mjs:387`、`runtime/review/stage-review-disposition.mjs:47` | R05 的三处读侧事实 | 写 R05 前 |
| `runtime/task/task-store.mjs:11-12,71` 与 `tools/cli/stage-runtime.mjs:2140,2323` | R23 的事实：15 键、默认 `not_run`、unknown 映射 | 写 R23 前 |
| `specs/Principles/README.md:9-16,24-34` | R22 的事实：六行必读表与 56／57 两数 | 写 R22 前 |
| `specs/archive/delivery-quality-foundation-20261122/closeout-report.md:29,58,179,250,277-286` | R09、R20、R21 的原件 | 写这三行前 |
| `specs/archive/delivery-quality-direction-requirements-20261122/phases/{P2-commitment-source,P3-unanswered-coverage,P7-chain-readback}.md` | R07、R08、R10 的原件（P2 的 `:226` 是承诺四态的未通过原因） | 写这三行前 |
| `specs/archive/delivery-quality-plan-20261123/phases/P4-计划首卡与供件.md:232,249` | R12 的原件 | 写 R12 前 |
| `specs/archive/delivery-quality-code-20261124/phases/P8-设计时质量与四技能流程.md:219` | R13 的原件 | 写 R13 前 |
| `specs/archive/delivery-quality-acceptance-20261126/phases/{P1-四技能角色改造,P3-拆包技能接线,P4-计划层三问闭环,P9-包级覆盖补齐与根治}.md` | R17、R16、R19、R24 的原件 | 写这四行前 |
| `phases/P8-execution-enforce.md` 的需求表与「与相邻 Phase 的边界」 | 核行 4、5、6、7、8、12 的承接，以及行 13、14、15 的交叉读法 | 写需求表与 R25 前 |
| `phases/P9-cost-reflection.md` 的需求表与 T029、T030 | 核行 9、10、11 与单元复盘的落点 | 写需求表与 R25 前 |
| `skills/spec-plan/templates/phase-template.md` 的选节表、验收六件、任务卡十八字段 | 本卡格式与字段下限 | 写卡全程 |
| `phases/index.md#execution-index` 的 P10 行 | 写集、依赖与消费者的唯一来源（已由 `lead` 写好） | 写机器字段前 |

两处按用户点名读过但结果要如实记：

- 用户点名的 `specs/delivery-quality-review-20261127/spec.md` 的「单一事实源」节在本文件不存在
  （全文检索该四字 0 命中）；同名节只在 `specs/archive/delivery-quality-acceptance-20261126/spec.md:33`。
  这不是漏读，是 R02 的直接证据。
- P7、P8、P9 三卡均已落地（`phases/P7-gate-semantics.md`、`phases/P8-execution-enforce.md`、
  `phases/P9-cost-reflection.md`），需求表逐行核过；十五行归属以 `lead` 2026-11-28 裁决为准。
  P7 卡自述承接行 4、9 与裁决不一致，回改归 P7 作者；
  P8 卡把行 13 的字段生产标给本卡，与裁决一致。

## 每个文件由谁改，先做什么？

- **新增**：不新增生产或材料文件。`quality/evidence/p10/**` 与 `quality/tests/p10-*.output`
  是执行时产生的证据，不入写集清单；本卡是唯一新增材料。
- **修改**（与 `phases/index.md` 的 P10 行逐字一致，三个文件）：
  - `runtime/review/stage-materials.json`：只改
    `stages["build-code"].profiles.terminal.required`，追加 `risk_acceptances` 与
    `authorized_risk_finding_ids` 两项。
    唯一 writer＝`phase10-dev`；前写者 P3 已交回，后写者本卡 T035。
    消费：`review-materials.mjs` 的语义投影按该数组建终末审查包。
    只动 `required` 一张数组；`generated`／`forbidden` 不动。
    `tests/contract/terminal-chain.test.mjs:13` 逐字断言这三张数组，所以改 required 必须走 TCR。
  - `skills/decision-maker/templates/package-context.md`：
    在 `:61`「### 冷读三问」之前插入「### 消费记录（六列逐列读回）」，
    并在「供件与缺件」节补 `unobtained` 三字段与使用规则。
    唯一 writer＝`phase10-dev`；写序按 Phase 升序：P2/T004 → P8/T023 → 本卡 T036。
    P8/T023 加必填与拒绝、本卡加字段；P8 未交回时本卡只写字段形状，不碰校验。
    消费：审查者写记录、派发者与 P8/T023 读它。
  - `runtime/stage/stage-content-contracts.mjs`：**不在写集；只读、零字节改动**。
    索引 P10 行已不列它（2026-11-28 索引作者删）；该文件归 P7（`P7-gate-semantics.md:938`、`:1287`），
    本卡只读当前字节核对槽形状，不写一个字节。
    核对后 `ACCEPTANCE_CRITERION_SOURCE`（`:7`）本来就认 `AC-CLOSE-001`，
    缺的是卡里的槽行（`:964-970` 的五种形状），不是解析能力；
    为不改而改会造出没有读者的分支，本卡不假装置办过它。
  - `specs/delivery-quality-review-20261127/spec.md`：
    新增「单一事实源」节（五个事实四列、退役登记十槽、25 行结账正本指针），
    不改 Appendix A 的 AC 正文、不改追踪表。
    唯一 writer＝`phase10-dev`；前写者 spec owner（`lead` 已补 AC-CLOSE-001 与追踪行），
    后写者本卡 T037。消费：Phase 作者、人读交接与下一任 owner。
- **禁止改动**：
  - `tools/cli/**`、`tests/**`：本卡只改运行时合同与规格正文；`ac_status` 由现有 `run-checks` 读。
  - `runtime/schemas/**`：`stage-materials.schema.json` 已允许字符串数组，加 schema 字段会造出没有 reader 的第二控制面。
  - `AGENTS.md`：退役登记十槽的正文同步归其当前维护者（P1/T001 作者），本卡只写规格并记子缺口。
  - `workflows/build-code/SKILL.md`：终末 typed contract 句的正文归 P6/T013；本卡只改材料合同。
  - `specs/delivery-quality-review-20261127/decision-log.md`：用户决定正本，本卡只读。
  - `specs/delivery-quality-review-20261127/phases/index.md`：索引行已由 `lead` 写好，本卡只引用。
  - 其它 Phase 卡：P1–P9 已交卡，本卡不覆盖。
  - `skills/decision-maker/scripts/dispatch.mjs`：**占位符**的强制归 P8（模板归 T023、拒绝记录归 T026，两处落点由 P8 作者统一）；
    **六列消费记录**已由 P8/T023 承接（`P8:385` 明写「P10 的 `context_consumption` 六列在
    `package-context.md` 的必填与拒绝归 T023」，`P8:505` 写缺列／错枚举／ref 不可读／verdict 答不出即退 1）；
    本卡只定义字段，不碰 `dispatch.mjs`。
  - `docs/architecture/move-map.json`：历史长句只读。

- **读集**：本卡「开始前读什么」全部条目；`quality/reviews/2026-11-28-intent-coverage-matrix.md` 作对照（不作为判据）。
- **定序写主**：三个文件由同一 `phase10-dev` 串行写，顺序 T035 → T036 → T037 → T038；
  `stage-content-contracts.mjs` 不在写集，只读当前字节，不进入这个顺序。
  跨卡写序按 Phase 号升序：`stage-materials.json` P3 → P10；
  `package-context.md` P2 → P8/T023 → P10；`spec.md` 由 spec owner 先写
  （`lead` 已补 AC-CLOSE-001 与追踪行）→ P6/T012 核后按需改 → 本卡 T037 后写
  （与 `phases/index.md` 的共享写序同源）。
  `runtime/review/stage-materials.json` 与 P3 共享：P3 先写（它加 `unit/card` 与 `unit/section` 两个面，`P3:47`），
  交回当前字节后本卡才在 `stages["build-code"].profiles.terminal.required` 追加两项；
  本卡不碰 `surfaces` 新面，P3 未交回则 T035 停。
  四者互不依赖，但同一 writer 不做跨文件并发；落盘顺序只为可回读，不构成质量先后。
- **接口符号清单**：`acCardStatuses` 只读（该文件不在写集）——**不扩解析、不改签名、不改返回形状**；AC 正则与五种槽形状本来就够用（`:7`、`:964-970`）。
  其余三个文件是 JSON 数据、Markdown 模板与 Markdown 规格，符号不适用——它们没有函数或导出，
  消费者按文件路径与节名读取。
- **合并责任**：`phase10-dev` 提交与冲突协调；失败换新执行者重做，不沿用半成品。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

本卡四个任务分两种验证形态，退出码口径分开写：

- **形态一（数据／规格）**：T035 改 JSON 合同、T037 只写规格（**不改解析器**）。写 `RED nonzero；GREEN 0`。
- **形态二（纯文档 G-2）**：T036 只改 Markdown 模板。G-2 不伪造 RED，
  用既有结构检查 0 加客观替代（独立读者 + 受控副本）判，结构接纳不等于 GREEN。
- T038 是读回任务，没有门禁命令；辅助命令的 0 与 not_required 都不作结论。

追踪表（`spec.md:698-701`）按任务给了四个判定器：
T035 `ORACLE-P10-TERMINAL-FIELDS`、T036 `ORACLE-P10-CONTEXT-CONSUMPTION`、
T037 `ORACLE-P10-RETIREMENT-REGISTER`、T038 `ORACLE-P10-CLOSEOUT`；
四条都挂在同一条 AC-CLOSE-001 下，各自给一条分面读数。

| 目标 | Task | 形态 | 门禁命令与预期 | 判据与证据 |
| --- | --- | --- | --- | --- |
| 两项顶层字段进材料合同 | T035 | 形态一 | `npx --no-install vitest run tests/contract/terminal-chain.test.mjs`；今天 0（未改）；TCR 改期望后 RED 非零，JSON 改完 GREEN 0 | ORACLE-P10-TERMINAL-FIELDS；`quality/evidence/p10/contract/terminal-fields.readback.md` |
| 六列与占位符字段可读 | T036 | 形态二 G-2 | `node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1`；结构读数 0 | ORACLE-P10-CONTEXT-CONSUMPTION；`quality/evidence/p10/contract/context-consumption.readback.md` |
| 事实源节与十槽可读 | T037 | 形态一 | `node tools/cli/run-checks.mjs --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127`；今天整体 PASS、AC-CLOSE-001 已 resolved（槽已落）；目标 RED 是读者打不开「单一事实源」节 | ORACLE-P10-RETIREMENT-REGISTER；`quality/evidence/p10/contract/single-source.readback.md` |
| 二十五行可读回 | T038 | 读回 | 无；`node tools/cli/check-delivery-claims.mjs --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127` 只作辅助读数 | ORACLE-P10-CLOSEOUT；`quality/evidence/p10/closeout/row-readback.md` |

退出码怎么读：
T035 的门禁今天 0（JSON 与冻结断言都没改）；TCR 改期望后同一测试变红，改 JSON 后回绿，
所以 RED 由 TCR 之后的目标断言产生，不是今天的退出码，也不存在「改前改后都是 0」的说法。
T037 的门禁今天整体是 PASS、AC-CLOSE-001 已 resolved（槽已由本卡落）；
它剩下的目标 RED 是语义读数「`spec.md` 打不开单一事实源节」，不是退出码。
两条都只把具名读数当判据，整体 0／1 不作本任务通过条件。
T036 按 G-2 写：不执行 RED、不宣称目标 RED，结构接纳不等于 GREEN。
T038 没有 RED/GREEN 命令；三份坏副本负控替代。

覆盖上限：整份 Phase 证据最多证三处合同能被独立读者照填、
AC-CLOSE-001 的槽能被 `run-checks` 读到、25 行能被逐行读回。
它不证这些字段在真实任务里一定被填（要有一次真实严重风险接受与一次真实派发），
也不证 P7／P8／P9 的修复已经发生，更不证 `AGENTS.md` 的正文已与十槽对齐。
显式不覆盖：已关闭任务的产物重建、未来任务的填写质量、P7／P8／P9 的执行结果、本轮 4 轮审查能否代表「一次审查」。

失败了怎么办：失败先复现，由非实现者分诊。
修复回 `phase10-dev` 同一会话，换上下文复验，保留原失败与无关改动。
不删到通过、不改合同或断言消音、不换读者重跑到通过。

## 下一消费者拿什么继续？

P7／P8／P9 的承接者与最终收口者从这里取边界登记、缺口清单与未闭环项。
关闭读者只消费实际 final-report，不读草稿或汇总副本。

- **下游**：P8 取 R03 的 `context_consumption`、行13 的 `unobtained` 与 T023 的必读清单，把派发门的拒绝接上。
  P7 不取本卡的交接件：R05 核对后不归 P7（P7 卡对 schema／退役 0 命中）。
  P9 取 R25 的五条边界，不接本卡的任何执行动作。
  最终收口者取 `quality/evidence/p10/closeout/row-readback.md` 的 25 行档位与缺口清单。
- **已交接（不再挂起）**：答复原件与本条风险的绑定由 P7/T019 的 `terminalAssessmentQuality` 核对
  （读 `decision` 与 `material_refs` 的定位项，并要求两条风险不共用答复）；
  本卡只写合同字段与验收 1 的四个案例。P6/T014 按 AC-CLOSE-001 复读该条时，
  要读到「同对象通过／错对象拒绝／共用答复拒绝」三件，缺一件记 incomplete。
- **残余/未闭环**：R02 的三个数与 R05 的读侧、R07–R24 十八行历史缺口，共二十行为记缺口，
  本任务不补，保持 incomplete 并带 owner 与「什么时候」，不写「以后处理」。
  R01／R03／R04／R06 的字段能补，但「真实任务里被填一次」要等下一次真实运行，记 incomplete。
  `AGENTS.md:135-139` 的十槽正文同步是子缺口，owner＝P1/T001 作者，
  恢复条件＝其下一次触碰该段时按十槽改；在此之前规格节的十槽是本任务唯一可读格式。
  Appendix A 已有 AC-CLOSE-001（`spec.md:1214`，在 `:933` 起的 Appendix A 内）；
  早先「Appendix A 缺 P10 的 AC」的判断已被 spec 补入推翻，本卡不再把它记成缺口。
- **没有可交接的已核实事实时写 N/A 加理由**，不留空。

## 每张任务卡怎么写？

四张卡：材料合同、上下文包字段、事实源与 AC 槽、结账读回。
任务 4 只写读回与缺口清单，不改生产文件。
号段按 `lead` 裁决：P10 用 T035–T038；P7 用 T016–T021、P8 用 T022–T028、P9 用 T029–T034。
四张卡都绑同一对编号：`FR-CLOSE-001` 与 `AC-CLOSE-001`；
四个判定器各管一张卡：T035 看材料合同、T036 看上下文包字段、T037 看 AC 槽与事实源、T038 看结账读回；
`spec.md:698-701` 的追踪行逐条可查。

### T035 — 终末审查材料合同能要求两项风险接受字段

为什么做：严重风险现在只能靠声明接受。
消费侧条目级三键早在 `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 里实现了
（读 `risk_acceptances`、每项的 `authorized_risk_finding_ids` 与 `reply`／`reply_ref`），
但终末审查面的放行面只有 required 与 optional 两张表
（`runtime/review/stage-materials.json` 的 `stages["build-code"].profiles.terminal`），
两张表里都没有 `risk_acceptances` 与 `authorized_risk_finding_ids` 这两项；
不在表里的键会被 `review-materials.mjs` 丢弃。
材料合同不要求，审查包就不会带上它们，填得再对也没人审。
对应包十五第 14 行；FR-CLOSE-001、AC-CLOSE-001 的补字段结论。
为什么这条能解决：两项进了 required，建包的人就按表要求终末评审交出它们
（条目级三键随 `risk_acceptances` 一并被要求）；
配套 TCR 把冻结断言的期望同步，测试才从红转绿。
不成立的情形：写进 `semantic_fields`（无生产读者）或只写注释；那时审查包仍不带这两项。
交付什么：`profiles.terminal.required` 多两项，审查包按 required 要求它们；
TCR 批准后冻结断言同步，测试从红转绿；不合法输入（缺项、类型不对）仍按既有 gap 报。
不做什么：不改 generated／forbidden，不改 `runtime/schemas/**` 与 `tools/cli/**`；
`tests/**` 只由 TCR 持有人在测试资产授权内改，本卡不写测试字节。
前置：P3 交回的 `stage-materials.json` 当前字节；`stage-materials.schema.json` 的 `surface` 定义；
`terminal-chain.test.mjs:13` 的冻结断言（只断言 contract 相等与 `reviewRuleFor` 的三张数组）。
怎么做：顺序只有一条，先批后改。
① 先提 TCR：期望值由 `terminal-chain.test.mjs:13` 的等值断言持有，请求内容是把该期望改成
`required` 含 `risk_acceptances` 与 `authorized_risk_finding_ids` 两项；同批交独立审查。
② TCR 与独立审查都批准前，JSON 与测试**都保持原字节**，冻结测试仍是 0（绿），这一段记 incomplete。
③ 批准后由测试资产持有人先改期望（同一测试变红），再由 `phase10-dev` 在
`stages["build-code"].profiles.terminal.required` 尾部追加两项（测试回绿）。
先改 JSON 再补 TCR、或在未批准时先动测试字节，均判失败。
④ 最后由独立测试者只读 required 与 `terminalAssessmentQuality` 的判词，按合同填一份 raw。
怎么验收：TCR 批准后冻结测试由红转绿（今天未批时仍是 0，不作通过）；独立测试者正例闭合、四个反例（缺答复、坏 `reply_ref`、错对象答复、两条风险共用答复）各报具名 gap（按验收 1）。
证据：TCR 原件与批准、冻结测试输出、五份 status 判词、五份 raw 与 argv／cwd／exit。
它们不证真实任务里发生过一次严重风险接受。
下游（含何时停）：条目级 `reply`／`reply_ref` 由 `terminalAssessmentQuality` 现有消费读取，
答复与本条风险的绑定由 P7/T019 补核对；顶层不再加 `user_reply`（全仓无读者，见 R01）。
真实严重风险任务未发生时停效果结论。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T035
- **来源 / FR / AC**：R-068；包十五第 14 行；`decision-log.md:1235`；FR-CLOSE-001；AC-CLOSE-001（补字段结论）。
  追踪行见 `spec.md:698`（R-068｜FR-CLOSE-001｜AC-CLOSE-001｜P10/T035｜ORACLE-P10-TERMINAL-FIELDS）。
- **输入**：P3 交回的 `runtime/review/stage-materials.json` 当前字节。
  `tests/contract/terminal-chain.test.mjs:13` 的冻结断言（改 required 必须走 TCR）。
  `skills/wh-review/scripts/review-materials.mjs:228-231` 的放行面（required ∪ optional）。
  `tools/cli/stage-runtime.mjs` 的 `terminalAssessmentQuality` 作真实消费者。
- **文件 / 符号**：`runtime/review/stage-materials.json`（只改
  `stages["build-code"].profiles.terminal.required`）。符号不适用 — JSON 数据文件没有函数或导出，
  消费方按 `reviewRuleFor` 的 required 读键名。
- **动作**：TCR 与独立审查批准后，在 `profiles.terminal.required` 尾部追加
  `risk_acceptances` 与 `authorized_risk_finding_ids` 两项。
  两项的层级与类型写进本卡「补字段的四行」的字段表（顶层授权集合、条目级六键）。
  只动 `required`；不动 `generated`／`forbidden`，不动 schema，不写测试字节。
  改完先跑 schema 校验与冻结测试，再交独立测试者按合同填 raw。
- **输出 / 失败**：语义投影能读到两项；schema 校验通过；TCR 后冻结测试由红转绿。
  写进 `surfaces[...].semantic_fields` 或 `stages` 数组的其它字段、拼错键名、
  或顺手动 `generated`／`forbidden`，均为失败。
- **边界 / 禁止改动**：`runtime/schemas/**`、`tools/cli/**`、`workflows/build-code/SKILL.md`、
  `AGENTS.md`，以及 `tests/**`（只由 TCR 持有人在测试资产授权内改）。
  理由：前四者是冻结断言、消费实现与不在写集的合同正文；后两者分别是第二控制面风险与别人的写集。
- **依赖**：P9。
- **测试层级 / 技能**：材料合同面；主技能 backend-testing。
  TCR 后冻结测试直接断言 required 含两项；语义面由独立测试者读判词。
- **场景 / 夹具或服务**：形态一（数据）。正例是按新合同填出两项顶层字段与条目级三键并被 `status` 读到；
  反例 a 删条目级 `reply`、反例 b `reply_ref` 指向不存在的确认原件。
  夹具复用 `tests/contract/terminal-risk-acceptance.test.mjs` 的形状，落临时目录并 `finally` 回收。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/terminal-chain.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0。
  顺序是 TCR 先改期望（测试红）→ 再改 JSON（测试绿）；红来自目标断言，不是 setup 失败。
  语义面另由独立测试者读判词，不拿退出码代替。
- **RED 目标失败**：ORACLE-P10-TERMINAL-FIELDS；TCR 批准并改期望后，
  冻结断言要求 required 含两项而 JSON 尚未改，`terminal-chain.test.mjs` 的等值断言失败（nonzero）。
  语义旁证：独立读者只读 required 答不出两项顶层字段与条目级三键的形状与必填。
- **GREEN 判定器**：ORACLE-P10-TERMINAL-FIELDS；同一读者按更新后的 required 与判词一次填对，
  `status` 对 `accepted_risk` 的 finding 不再报「missing risk_acceptances」；
  反向行为是缺条目级 `reply` 或坏 `reply_ref` 各报具名 gap。
- **证据**：`quality/tests/p10-terminal-contract.output`；
  `quality/evidence/p10/contract/terminal-fields/` 的五份 status 判词、五份 raw、argv／cwd／exit。
  当前均 unavailable — 设计未执行；
  测试变更请求：TCR-P10-T035（`terminal-chain.test.mjs:13` 的期望改为 required 含
  `risk_acceptances`、`authorized_risk_finding_ids`；待独立审查批准，未批前测试与 JSON 都保持原字节）。
- **覆盖上限**：只证 required 要求了两项、审查包按它建包、条目级三键消费侧仍能读到，
  以及验收 1 的四个案例（同对象通过、错对象拒绝、共用答复拒绝、缺件拒绝）。
  不证真实任务里发生过一次严重风险接受；答复原件与本条风险对象的核对实现归 P7/T019
  （`tools/cli/stage-runtime.mjs` 是唯一消费面，索引 P7 行列它），本卡不写那段实现；
  P7/T019 未交时本条的错对象负例记 incomplete 与 owner=`p7-gate-dev`，不写成已核对。
  TCR 未批准时冻结测试仍是 0（绿）、断言未改，这一段记 incomplete；只有 TCR 改期望后才有红。
- **停止 / 恢复**：P3 当前字节未交、TCR 未批准、或有人要求在本卡直接改测试字节时停，
  回 `phase10-dev` 与测试资产持有人；不删断言、不改期望求绿，TCR 未批前记 incomplete 与 owner。
- **完成**：前置（不作完成条件）：TCR 记录、冻结测试与反例命令都有真实 cwd、argv、exit 与原输出。
  完成条件（只写效果）：required 含两项、审查包按它建包；
  独立测试者正例闭合、四反例各报具名 gap；TCR 后期望同步且测试由红转绿。
  授权对象对应关系按覆盖上限：核对实现归 P7/T019，未交时该负例记 incomplete 与 owner=`p7-gate-dev`。
  真实严重风险任务未发生时记 incomplete。

### T036 — 六列翻译契约有按列消费的记录与占位符替身

为什么做：六列现在只有产出一侧与「缺一格按答不出算」的判词，没有消费一侧的记录位；
取不到答复原文与证据路径时，现行写法允许 `{ans}`、`<待填>` 这类占位符冒充事实。
对应本卡 R03 与包十五第 13 行（`lead` 裁决：字段生产归本卡，P8/T023 只拒绝占位）。
为什么这条能解决：记录位固定六行后审查者的判词有落点；`unobtained` 三键固定后，
取不到的东西只能写成「原因＋具名提供者＋可观察恢复条件」。
不成立的情形：记录只写「已读」，或 `unobtained` 由派发者代填；那时两者都变成形式件。
交付什么：`context_consumption` 六行记录与 `unobtained{reason,provider,recovery_condition}`，
连同「两处取不到写 `unobtained`、不写占位符」的使用规则。
不做什么：不改 `dispatch.mjs` 的派发强制与 P8 的拒绝、不改六列列名、不新增第七列（P8 的拒绝落点 T023／T026 由 P8 作者统一）。
前置：P2/T004 → P8/T023 交回的 `package-context.md` 当前字节
（P8 在 P10 之前落盘，加过问答四列与此处必填校验；只读 P2 的旧字节会覆盖掉 P8 的改动）；
P3 的一份真实上下文包作正例数据。
怎么做：先读六列表（`:57-59`）与「冷读三问」（`:61`），确认插入点。
再写「### 消费记录（六列逐列读回）」的四个键与三值判词。
再在「供件与缺件」节写 `unobtained` 三键与使用规则。
最后写谁写谁读，不复制 P8 的强制语义。
怎么验收：按验收 2 跑正例、删行副本与占位符反例；读者逐列复述、删行判答不出、占位符判不合格。
证据：读回原件、删行副本、占位符反例、六列记录。
它们不证派发门与收口拒绝已经接上。
下游（含何时停）：`unobtained` 归 P8/T023 的模板与必填；`context_consumption` 的消费侧归 P8/T023
（`P8:385`／`P8:505` 已写必填与拒绝），本卡只交字段形状；没有真实派发时停效果结论。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T036
- **来源 / FR / AC**：R-068；包十五第 13 行（`decision-log.md:1234`）；本卡 R03；
  FR-CLOSE-001；AC-CLOSE-001（补字段结论）。
- **输入**：P2/T004 → P8/T023 交回的 `skills/decision-maker/templates/package-context.md` 当前字节
  （P8 层已加问答四列与必填校验，本卡在它之上加字段）。
  `quality/evidence/p3/` 下一份真实上下文包作正例数据。
  `AGENTS.md:1` 的写作口径不在本卡写集，只读。
- **文件 / 符号**：`skills/decision-maker/templates/package-context.md`（第 61 行之前插入；
  「供件与缺件」节补三键）。符号不适用 — Markdown 模板没有函数或导出，消费方按节名与字段名读取。
- **动作**：先在 `:61` 之前插入「### 消费记录（六列逐列读回）」，
  写 `context_consumption` 的 `column`／`read_by`／`ref`／`verdict` 四键与三值判词。
  再在「供件与缺件」节写 `unobtained` 三键与使用规则（两处取不到写它、不写占位符）。
  写清谁写（审查者／派发者）谁读（派发者与 P8/T023），不复制强制语义。
- **输出 / 失败**：读者能按记录逐列答出谁读的、读到什么、判词是什么；
  取不到处能按 `unobtained` 复述原因、提供者与恢复条件。
  记录只有「已读」、`read_by` 写角色名、`ref` 指不到、`unobtained` 缺键或 provider 写「相关人」、
  或仍允许占位符，均为失败。
- **边界 / 禁止改动**：`skills/decision-maker/scripts/dispatch.mjs`（P8 的强制点）、
  六列列名、冷读与对抗三问、其它技能。理由：前两者是别人的写集或既有合同，后两者是 P2/P3 已交字节。
- **依赖**：P9。
- **测试层级 / 技能**：上下文包合同面；主技能 backend-testing。
  语义面由独立读者读回；结构命令只证材料可读。
- **场景 / 夹具或服务**：形态二（纯文档 G-2，文档无新增运行行为）。
  正例是一份真实上下文包写六行记录与一处 `unobtained`；
  反例 a 删掉「失败验收」一行、反例 b 把 `unobtained` 写成 `{ans}`；两反例必须判不合格。
- **RED/GREEN 门禁命令**：`node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1`
- **预期退出码**：GREEN 时 0；RED 目标失败时非零；
  客观检查预期 0；不执行 RED；结构接纳不等于 GREEN。
- **RED 目标失败**：ORACLE-P10-CONTEXT-CONSUMPTION；确切断言是改前合同没有记录位与 `unobtained`，
  改前合同拒绝答出该字段形状，审查者按它只能写判词、取不到处只能留占位符，按答不出判失败。
- **RED 证据**：N/A — 本文档无新增运行行为；风险为：把写了合同当成机制已经执行；客观替代为：独立文档审查重放改前改后合同，断言改前合同拒绝答出该字段形状，改后合同保留字段形状可见。
- **GREEN 判定器**：ORACLE-P10-CONTEXT-CONSUMPTION；同一读者按新合同写出六行记录与一处 `unobtained`，
  另一独立读者能逐列复述；删行副本判答不出，占位符反例判不合格。
- **证据**：`quality/evidence/p10/contract/context-consumption.readback.md`、
  删行副本、占位符反例、六列记录原件。当前均 unavailable — 设计未执行；测试变更请求：none。
- **覆盖上限**：只证记录位与 `unobtained` 可写可读。不证 P8/T026 的强制已经接上，
  也不证真实派发里有人照它写。替代未执行；结构接纳不等于 GREEN。
- **停止 / 恢复**：P2 或 P8/T023 的当前字节未交、插入点被其它写者改动、或需改六列列名时停，
  回 `phase10-dev`；不得拿 P2 时期的旧字节直接插入。
- **完成**：前置（不作完成条件）：结构命令有真实 cwd、argv、exit 与原输出。
  完成条件（只写效果）：六行记录可逐列复述；`unobtained` 三键可复述；
  两个反例都被判不合格。真实派发未发生时记 incomplete。

### T037 — 单一事实源与退役登记十槽写进规格（AC 槽已落）

为什么做：本任务规格没有「单一事实源」节，同一事实散在五处；退役登记只有散文口径。
AC-CLOSE-001 的槽已在本卡落（2026-11-28 写入槽行，`run-checks` 的 `ac_status` 现在是 resolved=4），
所以本卡不改分词、不扩解析、不写解析器：槽行已落，剩下的是规格里那节。
对应本卡 R02、R04、R06；FR-CLOSE-001、AC-CLOSE-001。
为什么这条能解决：事实源节把五个事实的唯一值、定义位置、消费者与取数命令写在一处；
十槽给了人读格式；25 行结账的正本仍只在卡里，节里只放指针。
不成立的情形：把节写在卡里而不写进 `spec.md`，或写成一段散文而没有四列；那时 Phase 作者读不到唯一值。
交付什么：`spec.md` 新增「单一事实源」节（五事实四列、退役登记十槽、25 行结账正本指针）。
不做什么：不改 Appendix A 的 AC 正文与追踪表（`lead` 已补）、不改 AC 槽行（已落）、
不改 `validatePostPhaseContract` 的判法、不改 `AGENTS.md` 正文、不改 `tools/cli/**` 与 `tests/**`。
前置：spec owner 交回的 `spec.md` 当前字节（`:1214` 的 AC-CLOSE-001、`:698-701` 的追踪行）；
本卡 `:447` 的槽行与它今天的 `resolved=4` 读数。
怎么做：先读 `spec.md` 现状，确认没有同名节（全文 0 命中）。
再写该节：五个事实（角色数、AC 条数、审查轮次、P10 任务数、包数）
各写唯一值／定义位置／消费者／取数命令；退役登记十槽；25 行结账正本指向本卡。
最后重跑 `run-checks`，确认整体仍 PASS、AC-CLOSE-001 仍 resolved，且新的节能被 `ac_status` 之外的读者打开。
怎么验收：按验收 3 读事实源节与十槽；`spec.md` 里不出现第二份 25 行正本。
证据：事实源节读回、`run-checks` 重跑输出、两份副本。
它们不证 `AGENTS.md` 已与十槽对齐。
下游（含何时停）：Phase 作者与收口读事实源节；`AGENTS.md` 的正文同步由 P1/T001 作者接管。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T037
- **来源 / FR / AC**：R-068；包十五第 15 行（`decision-log.md:1236`）；本卡 R02、R04、R06；
  FR-CLOSE-001；AC-CLOSE-001（结账与登记结论）。
- **输入**：spec owner 交回的 `spec.md`（`:1214` 的 AC-CLOSE-001、`:698-701` 的追踪行）。
  本卡 `:447` 的槽行与当前 `run-checks` 读数（resolved=4，AC-CLOSE-001 已不入 unparsed）。
- **文件 / 符号**：`specs/delivery-quality-review-20261127/spec.md`（新增「单一事实源」节）。
  符号不适用 — Markdown 规格没有函数或导出，消费方按节名与列名读取。
  `runtime/stage/stage-content-contracts.mjs` 不在写集、本卡零改动，只读它核对槽形状（见「每个文件由谁改」）。
- **动作**：先读 `spec.md` 现状，确认「单一事实源」四字 0 命中。
  再写该节：五个事实四列、退役登记十槽、25 行结账正本指针（只放指针，不复制表）。
  不改槽行、不改解析器、不改 `validatePostPhaseContract`。
  最后重跑 `run-checks`，确认整体 PASS 与 AC-CLOSE-001 仍 resolved。
- **输出 / 失败**：节可被独立读者逐行读出五个事实与十槽；`spec.md` 内只有指针，没有第二份 25 行。
  只写在卡里、写成散文无列、或把 25 行复制进 spec，均为失败。
- **边界 / 禁止改动**：`tools/cli/**`、`tests/**`、`runtime/schemas/**`、`AGENTS.md`、
  Appendix A 正文与追踪表、本卡槽行、其它 Phase 卡。理由：前四者是别人写集或冻结面，
  后三者是 `lead` 刚补的权威与本卡已落的事实。
- **依赖**：P9。
- **测试层级 / 技能**：材料读取面；主技能 backend-testing。
  `run-checks` 只证整体与 AC 槽没坏；语义面由独立读者逐行读节。
- **场景 / 夹具或服务**：形态一（文档＋读数）。正例是节可读且无第二份正本；
  反例 a 把 25 行复制进 spec、反例 b 只写四列中的两列。
  不建夹具，读真实材料根。
- **RED/GREEN 门禁命令**：`node tools/cli/run-checks.mjs --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127`
- **预期退出码**：RED nonzero；GREEN 0。
  本卡不宣称整体退出码为 1：`run-checks` 当前整体是 PASS（0），
  所以目标 RED 取语义读数——读者打不开「单一事实源」节（今天确实没有该节）即红；
  GREEN 是同一读者能逐行读出五个事实与十槽；整体 0／1 只作辅助，不作本任务通过条件。
- **RED 目标失败**：ORACLE-P10-RETIREMENT-REGISTER；确切断言是「`spec.md` 里没有四列的事实源节」——
  今天全文 0 命中，读者按节名打不开，按答不出判失败。
- **GREEN 判定器**：ORACLE-P10-RETIREMENT-REGISTER；改后同一读者能逐行读出五个事实的唯一值、
  定义位置、消费者与取数命令，以及十槽；反向行为是节里只有散文或复制了 25 行。
- **证据**：`quality/evidence/p10/contract/single-source.readback.md`、
  `quality/tests/p10-single-source.output`（`run-checks` 重跑，整体 PASS、AC-CLOSE-001 resolved）、
  两份副本。当前均 unavailable — 设计未执行；测试变更请求：none。
- **覆盖上限**：只证节可读、十槽可读、没有第二份正本。
  不证 `AGENTS.md` 已对齐，不证五个事实的取数命令在别的任务里也成立。
- **停止 / 恢复**：`spec.md` 未交、或有人要求在本卡复制 25 行作第二份正本时停，
  回 `phase10-dev` 与 spec owner；保原读数不删。
- **完成**：前置（不作完成条件）：`run-checks` 重跑有真实 cwd、argv、exit 与原输出。
  完成条件（只写效果）：读者能逐行读出五个事实与十槽；`spec.md` 内只有指针；
  AC-CLOSE-001 仍 resolved。

### T038 — 二十五行逐行有结论并留下缺口清单

为什么做：审计剩 25 处散在五个已关闭任务与三份合同里，没有一处逐行给出结论。
不逐行写，接手人只会得到「大部分记缺口」这种汇总，等于没结账。
为什么这条能解决：读回权交给没参与写作的人，作者的自述不再算证据；
四张补字段行的结论要成立，必须由读者确认字段真的落地并被读到。
不成立的情形：读者只核行数或只看分类列；那时 25 行仍是汇总。
交付什么：25 行读回件、三份坏副本判词、缺口清单与 P7／P8／P9 边界登记。
不做什么：不改本卡、不改四个生产文件、不补历史产物、不替 P7／P8／P9 动手。
前置：T035–T037 交回；本卡结账表当前版本；`quality/evidence/p10/closeout/` 可写。
怎么做：先建读回件表头：行、类、结论、落点、字段或 owner、恢复条件、档位。
再逐行读：补字段行按落点 `路径:行号` 打开真实文件核字段，记缺口行核 owner 与可观察恢复条件，
交叉行核归属与本卡确实没做；缺口行抽 5 行打开原件并留命令与输出。
再判三份坏副本，控制键只在 `lead` 手里。
最后写缺口清单与三份边界登记，不新建账本。
怎么验收：按验收 4 读 25 行与三份坏副本；读者要能指出哪几行本任务补不了及为什么。
证据：读回件、坏副本、控制键对照、边界登记。
它们不证历史产物已被修复。
下游（含何时停）：收口者与 P7／P8／P9 承接者取读回件与边界；任一行读不出结论时停该行。
读回件由本卡执行者产出，判者必须另派一个既没写卡也没产出读回件的人（`p10-final-reader`），同一人自产自判按不合格算。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T038
- **来源 / FR / AC**：R-068；包十五第 15 行；`decision-log.md:1236`；本卡 R02–R25；
  FR-CLOSE-001；AC-CLOSE-001（主体：二十五处逐条三结论之一，无空行）。
- **输入**：T035–T037 的交回件；本卡结账表当前版本；
  `quality/evidence/p10/closeout/` 的当前状态；三个归档任务的 closeout 与 phase 原件。
- **文件 / 符号**：`quality/evidence/p10/closeout/row-readback.md`；
  `quality/evidence/p10/closeout/gaps.md`；
  `quality/evidence/p10/closeout/p8-handoff.md`；
  `quality/evidence/p10/closeout/p9-handoff.md`。
  Markdown 证据文件，符号不适用——它们是读回记录，没有函数或导出。
- **动作**：先建读回件表头与空档位，不预填 pass。
  再逐行读本卡结账表：补字段行按落点打开真实文件核字段名与类型，
  记缺口行核 owner 与恢复条件，交叉行核归属；缺口行抽 5 行打开原件并留只读命令与输出。
  再读三份坏副本并写判词；控制键由 `lead` 读后对照。
  再把读不出的行与补不了的字段写进 `gaps.md`，带 owner 与可观察恢复条件。
  最后写三份边界登记，各只写归属与「本卡没做」，不复制 P7／P8／P9 的正文。
- **输出 / 失败**：25 行各有类、结论、字段或 owner、恢复条件与档位。
  三份坏副本都被判不合格。缺口清单可交接，无「以后处理」。
  只核行数、只看分类列、把应有的行写成 pass、或替 P7／P8／P9 写修复方案，均为失败。
- **边界 / 禁止改动**：不改本卡、不改 `runtime/review/stage-materials.json`、
  `skills/decision-maker/templates/package-context.md`、`runtime/stage/stage-content-contracts.mjs`、
  `spec.md`、不改历史材料、不改索引。
  这些分别是设计件、已交生产字节、规格权威与别人的授权范围。
- **依赖**：P9、T035、T036、T037。P9 未交付不阻开工；T035–T037 未交回时本卡停读回。
- **测试层级 / 技能**：人读与负控面；主技能 backend-testing。
  结构命令只作辅助读数，不作结论。
- **场景 / 夹具或服务**：读回，无 G-2 声明。三份受控坏副本由 `p10-bad-fixture-maker` 造，
  落任务证据区，`finally` 回收临时件。
  正例是 25 行逐行可读；反例三件分别是「以后处理」「无名无类型」「P9 再做本卡不管」。
- **RED/GREEN 门禁命令**：`node tools/cli/check-delivery-claims.mjs --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127`（只作辅助读数，不产生本卡结论）。
- **预期退出码**：RED nonzero；GREEN 0。
  该命令在声明缺件时退 1、齐全时退 0；它的 0 与 not_required 仍不作本验收的结论。
- **RED 目标失败**：ORACLE-P10-CLOSEOUT；改前没有逐行读回件，
  读者无法对 25 行给出类与结论，按答不出判失败。
- **GREEN 判定器**：ORACLE-P10-CLOSEOUT；独立读者逐行读出类、结论、字段或 owner、恢复条件；
  能指出本任务补不了的行及原因；三份坏副本都被判不合格。
- **证据**：`quality/evidence/p10/closeout/row-readback.md`、`gaps.md`、三份 handoff、
  三份坏副本与控制键对照。当前均 unavailable — 设计未执行；测试变更请求：none。
- **覆盖上限**：只证本卡 25 行可被逐行读回并留下缺口清单。
  不证历史产物被修复，也不证 P7／P8／P9 的执行结果。
- **停止 / 恢复**：T035–T037 未交、坏副本控制键不在 `lead` 手里、
  或某行读不出结论时停该行回 `phase10-dev`；不删行凑齐，不改分类凑过。
- **完成**：前置（不作完成条件）：辅助命令与 5 行抽样命令都有真实 cwd、argv、exit 与原输出。
  完成条件（只写效果）：25 行逐行可读，补字段行在落点文件里能读到该字段；
  三份坏副本被判不合格；
  缺口清单带 owner 与可观察恢复条件；三份边界登记可读。
  历史缺口保持 incomplete，不写成 pass。

## 派发预算

本次写卡由 `p10-contract-closeout` 一份新上下文完成调研、逐行核账与落卡。
主会话另派未参与写卡的读回者、异源审查者与坏件造件者。
执行者不自审冒独立结论。

- **各次派发做什么**：执行者写 research、Phase 卡与逐行结账。
  实施者是 `phase10-dev`，串行改三个文件（索引声明的三项）；`stage-content-contracts.mjs` 不在写集，只读。
  读回者是 `p10-final-reader`，只沿卡内验收协议答四组问题。
  异源审查者独立读同一卡与原文，不读前两路结论。
  坏件造件者是 `p10-bad-fixture-maker`，只造三份副本与控制键，不参与 T038。
- **哪一段与谁并行**：四张交付面的设计可独立复核；
  实施落盘由 `phase10-dev` 串行；读回与异源审在实施交回后并行。
  T038 必须等 T035–T037 交回，不能提前作结论。
- **超过预算写理由**：本卡多一次坏件造件派发。
  理由是没有坏件，「以后处理」「无名无类型」「推给别人」三种坏法永远红不了。
  这次派发只写任务证据区，不改真实材料，不增字段或脚本。
- **审查轮次**：本任务审计本身跑了 4 轮（R18 已记为例外，保原件、不重做）；
  本卡不定义产品轮次，写卡审查只沿 phase-maker 当前合同。
- **回读不属于派发预算**：四组读回、首卡回读与终末独立复核均保留原件，
  不与写卡合并，也不由作者代答。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）` 与 `spec.md#Appendix A — 验收判据（唯一权威）`
- **写入集**：`runtime/review/stage-materials.json`；
  `skills/decision-maker/templates/package-context.md`；
  `specs/delivery-quality-review-20261127/spec.md`。
  与 `phases/index.md` 的 P10 行逐字一致（三项）；本卡不另报第四个文件，也不内嵌摘要或哈希。
- **依赖**：P9。
  本卡只按索引声明依赖 P9；四个任务互不读对方产出，卡内依赖只引本 Phase 更早的 T035–T037。
- **消费者**：P6/T014 末验（核本卡四张卡）
- **gate_cmd**：`npx --no-install vitest run tests/contract/terminal-chain.test.mjs`
- **oracle**：ORACLE-P10-CLOSEOUT
- **evidence_path**：planned:quality/evidence/p10/closeout/row-readback.md；
  生成者=p10-final-reader；生成时点=T038 读回后
- **STOP**：索引 P10 行的写入集或依赖与本卡不一致、
  P3、P2、**P8/T023 交回的 `package-context.md`** 与 spec owner 的当前字节未交、
  `stage-materials.json` 的 `stages["build-code"]` 数组被迫改动（会撞冻结断言且要 TCR）。
  `run-checks` 的 `ac_status` 里 AC-CLOSE-001 仍无槽、读者按合同答不出、坏副本被判合格、
  任一结账行只写「以后处理」或缺 owner 与恢复条件时，保原失败并回对应 owner。
  把记缺口行写成已修复、把交叉行写成本卡已做，也停。
- **覆盖 AC**：AC-CLOSE-001（`spec.md:1214`；追踪行 `:698-701` 已登四条，来源 R-068、四任务各带自己的判定器）。
  本卡不再声明局部 AC 编号；四条验收都是这一条的补字段分面或主体证据。
  既有十四条 AC 已由 P1–P6 全部承接，P7–P9 各带自己的 AC；P10 不重复绑定。
  包十五承接行：包15-行13、包15-行14、包15-行15。
- **Done**：前置（不作完成条件）：Phase gate、结构读数与辅助命令有真实 cwd、argv、exit 与原输出。
  索引 P10 行的三个写入文件与 P9 依赖可解析、编号 T035–T038 连续。
  完成条件（只写效果）：`stage-materials.json` 的终末 `required` 含两项（TCR 后测试由红转绿），
  独立读者只读材料合同能填出两项顶层字段与条目级三键，四个反例各报具名 gap。
  上下文包合同有六行消费记录与 `unobtained` 三键，独立读者能逐列复述，两个反例被判不合格。
  `run-checks` 的 `ac_status` 里 AC-CLOSE-001 有槽且其余条目判法不变；
  `spec.md` 的单一事实源节五个事实与退役登记十槽可逐行读出。
  二十五行逐行有一个可复述结论；记缺口行带「谁＋什么时候」两栏，不写「以后处理」；
  交叉行写明归属且本卡确实没做 P7／P8／P9 的活；三份坏副本都被判不合格。
  R02 的三个数与 R05 的读侧、其余十八行历史缺口、
  四处「字段能补、实例未发生」、行13 的 T023 清单未点名、以及 `AGENTS.md` 十槽同步子缺口
  都保留 incomplete 与 owner／时点。
  历史产物没有被重做，也没有被写成已修复。
  当前设计未执行，不预填 pass。
  语义未执行记 incomplete；外部原对象不存在记 unavailable 并给 owner。
