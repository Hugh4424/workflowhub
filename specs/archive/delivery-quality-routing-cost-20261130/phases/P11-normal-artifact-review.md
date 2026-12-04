<a id="phase-P11"></a>

# Phase P11 — 普通文件逐包审过，全包齐后另审跨包

写给实施者、独立审查者与下游接手者。
读完要说清四处各改哪段、谁在哪刻真用一次、用不成停在哪步。
本卡只改四处既有方法或合同的文字，不新增文件、不新增轨。
第七步原确认与原作者修复责任不变。
全局唯一判据见[规格验收十二](../spec.md#验收-12普通文件本包与全套各有审)，本文件只写增量。
本卡是设计卡：读数有真实取法，回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

普通路线第五步产出规格增量、独立 Phase 全文与索引行，第六步只声明 detail 方案审。
detail 审看完整日志与真答的跨包一致性，不读落盘后的规格、Phase 与索引本身。
下游因此拿到「有地图、有标题、没有可用正文」的实施计划。
两包接口冲突时，也没有任何一层要对这份文件本身出结论。
需求原句要求：普通与规划作者落完文件后审本包，全包齐再核跨包关系，阻塞回同一作者。
detail 和分节审不能冒业务文件审。

- **结果**：每包保存后，一个没写这包的读者拿真实三物与上游全文做一次本包审；
  全部包收敛后，另一个没写任何包的读者拿完整全套做一次整体审。
  两次处置分别推进下一依赖包与原最终确认。
- **非目标**：普通路线的生产方法与三物写法归 P10；
  复杂路线只留原第 10 步 detail，轻档不加这两层；
  detail 审与旧分节审的对象不变；不新增审查轨、schema 或状态字段；
  第七步一次真确认的语义与位置不变，不改运行代码。
- **与相邻 Phase 的边界**：P3 交共用内核与四支消费者，
  P10 交普通三物、方法与所属单元审供件；本卡接 P10 当前字节。
  P9 交规划文件链；P12 在本卡根节与合同上补规划对象；
  P19 只读本卡首判并核最终装配，不补前面没审的层。
  本卡只接普通这一侧的两层文件审。
- **依据**：[工作包十二](../decision-log.md#工作包-12普通与规划任务的审查流)第 5 段 D-1 至 D-6。
  六条分别定：每包四条判据（D-1）、整套五条判据（D-2）、两层派发（D-3）、
  detail 保留（D-4）、普通全流程（D-5）、规划全流程（D-6）。
  当前日志第 61 行是 N-015；原用户事件 3106 见任务根
  `quality/evidence/build-plan/source-recovery/` 下的
  `2026-11-30-004-initial-product-choices.json`。
  原始条件细化见任务根 `quality/evidence/decision-maker/p12/` 下的 `design.md` 第 16 至 69 行。
  最终题面与真答见任务根
  `quality/evidence/build-plan/source-recovery/` 下的
  `2026-11-30-003-authorization-and-final-confirmation.json`
  事件 3895、3927。
  时间修正见任务根
  `quality/evidence/build-plan/phase-contexts/quality/` 下的
  `2026-11-30-017-quality-design-timing-correction.md`。
  这三份只说明当前可按原需、现码与已定规格设计；未来新方法与业务样本实施时才须实读。
  意图原句见任务根
  `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 第 91 至 97 行
  （整节是 N-015；「一句意图」在 :94，「原件指针」在 :93）。
  本卡设计读的三份调研原件在同任务根 `quality/evidence/build-plan/phase-design/P11/` 下：
  `2026-11-30-002-p11-material-seam-independent.md`、
  `2026-11-30-003-p11-design-research.md`、
  `2026-11-30-004-p11-verification-recovery-design.md`；
  保三候选、源层级、真实读取回执与验证恢复细目，不是目标验收报告。
  根节拆分、两个锚与单元审复用的最终判据见同目录
  `2026-12-01-001-p11-unit-stage-actual-scope-reuse-candidate.md` 与
  `2026-12-01-002-p11-normal6-producer-boundary-correction.md`。
  design §5 的「不取 provider 终态」已被后续单元标准统一修取代；
  owner 是原 P11 审查接线 owner，恢复条件是该 owner 交回最终供件。

### 三个候选，为什么只接第一个？

只接「在现正文接真实文件审」：只加文字、改动最小、可逐 hunk 回滚，不新增控制面。
另两个候选（把全文件正文装进 detail 可选草案、新增 document 轨）的做法与否决理由，
以及 detail 只解决容量、不等于有人实读的判据，见任务根
`quality/evidence/build-plan/phase-design/P11/` 下的
`2026-11-30-003-p11-design-research.md`。

## 本 Phase 服务哪些需求与意图？

`decision-log.md` 没有旧模板所写「包N-行M」四列表，本表用真实 N 号与包锚。
需求原句逐字取 `decision-log.md` 第 61 行左列，来源写包锚。
意图翻译取转译原件「一句意图」的普通侧摘要，逐字原句见 N-015 第 93 行。
使用场景四槽按 `spec.md` 需求 25 段取，普通侧限定角色与三类文件。
槽间用 `｜` 分隔，第五槽写不做什么；本卡不建第二张意图总表，正本在决策日志与转译原件。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-015 | 普通与规划任务补两层审查：每包审产物、全部完成后整体审一次 | `decision-log.md#工作包-12普通与规划任务的审查流`（第 61 行） | 现在两类任务每包产出业务文档，却没定义谁来审；全部包做完也没有整体审查；要补两层，让任务能从开工走到产出可用文件 | `普通文件作者（spec-maker）`｜本包文件落完、全包齐要核跨包关系时｜`skills/wh-review/SKILL.md` 的合同与 `spec.md`、Phase 全文、`phases/index.md` 三处文件｜本包结论与跨包结论各有独立原件，阻塞回同一作者｜不做什么：规划路线的 prd、task、覆盖表归 P12 | **T001/T002/T003/T004** |

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、节、指针都能指到 N-015 或 D-1 至 D-6
   的某一项；指不到的记 `无源增量`，不设计。宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；
   「更稳」「更清楚」「以后可能需要」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用；
   缺一件记 `调研不足`，不许派发。
   已有：`skills/wh-review/SKILL.md:104` 的 spec-maker 身份与合同分支、
   `runtime/review/stage-materials.json:729` 的材料登记，逐项读数见「受保护的现读数」；
   两轨只有 direction 与 detail。
   缺：普通第五、六步没有对真实三物的调用；根节没有两层判据；
   合同没有 detail 与文件审的对象边界。
   不能复用：detail 只读完整日志，旧分节审只读同一 prd 的一节，
   两者都不读落盘后的独立 Phase 与索引。
4. **明令禁止的形态**：为跑通工具增设字段，或为让检查器读到而新增 schema 与中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 根流程唯一两层业务审正文 | N-015（D-1、D-2、D-3） | 本包和全套没有独立对象、身份和结论，仍以日志审冒文件审 | 保留 |
| spec-maker 保存后送审与 normal 第五步消费 | N-015（D-1、D-5） | 实际三物从未受审便交下一依赖包 | 保留 |
| normal 第六步全套审与原最终确认续步 | N-015（D-2、D-4、D-5） | 本包报告无法抓跨包接口断链，确认拿不到全套判断 | 保留 |
| wh-review 合同边界指针 | N-015（D-4） | detail 草案或日志结果会被误当两层业务审，原对象丢失 | 保留 |
| 新轨、新 schema、新 gate、新状态、第二套判据 | 无当前消费者，现有 read、append 与两轨已等价承接 | 只为工具方便，删掉不损原需 | 不建 |

F5 不加新门；F8 直接复用现 read、append 与独立全文读。
F10 用既有窄合同回归辅证；F11 不建控制面。
N-015 的普通部分落在上表前四行；规划归 P12，N-016 归 P13。

## 这一 Phase 交出什么？

普通路线每包文件都有自己的审结论，全包齐后另有跨包结论。
两次结论各出自没写这个或那些包的人，第七步原确认、原作者修复责任不动。
四处只加文字，不删既有对象，对应原问题 D-1 至 D-6。

- **本 Phase 结果**：`workflows/make-decision/SKILL.md` 新增根节
  `business-document-review`，标题逐字 `## 业务文档两段审（普通与规划）`，内含两小节。
  第一小节标题逐字 `### 本包文件怎样交给下一位？`，写四条判据；
  第二小节标题逐字 `### 全套文件怎样交最终确认？`，写五条判据。
  两小节各写一份、互不复制；任务 1 交第一小节，任务 2 交第二小节。
  `skills/spec-maker/SKILL.md` 多一个「本包产物谁审、审完谁接？」入口，
  接根节第一小节，该文件由 P10 先创建。
  `workflows/make-decision/flows/normal/SKILL.md` 第五、六、七步写清两层对象与续步。
  `skills/wh-review/contracts/make-decision.md` 加锚
  `business-document-boundary` 与「业务文件审与 detail 怎样分开？」小节，由任务 4 交。
- **何时交、什么形态**：任务 1 完成时第一小节可读，P12 任务 1 第二处即可引用；
  任务 2 完成时第二小节也齐，根节才完整；任务 4 完成时合同小节可读，
  P12 任务 4 才能在其上补规划三物。
  形态是 `##` 节加两 `###` 小节与锚 `<a id="business-document-review"></a>`；
  不另建同义节，不拆成两份文件；交回时点见「定序、读集与合并责任」。
- **非目标**：两层不拆成两张各自不能交接的票，两层消费同一真实任务链；
  不重写 P10 生产方法，不写 P12 规划对象，不新增第三层确认；
  不改受保护路径（含两份 `steps.json`，全路径见「每个文件由谁改」）。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `workflows/make-decision/SKILL.md` 551 行，`business-document` 命中 0 次；
  插入点在 `## 升级到复杂流程与材料接管`（`:105`）之后、`## 方法`（`:117`）之前。
  `skills/wh-review/contracts/make-decision.md` 66 行，`business-document` 命中 0 次；
  detail 节从 `:27` 起，之后是 `:46` 的 `## 方向判定`。
  `workflows/make-decision/flows/normal/SKILL.md` 167 行：
  第 5 步 `write-light-materials` 在 `:61`，第 6 步 `detail-review` 在 `:75`，
  第 7 步 `approve-solution` 在 `:81`。
  `skills/spec-maker/SKILL.md` 当前不存在，`wc` 报 No such file，P10 创建。
- **改动后**：没写某包的读者只照方法正文就能找到「这包谁审、审哪几件、结论交谁」；
  没写任何包的读者能找到「整套审读哪几份、五条判据、断链指两端」。
  普通执行者第五步接本包审、第六步分开 detail 与整套、第七步只据两层原件确认。
- **主要风险**：把「审过了」写成「有报告标题」，或让 detail 的绿报告冒两层文件审。
  替代走法只改根节一处、不接 spec-maker、normal 与合同；不选它，
  因为保存后的真实三物没人读，detail 仍会冒名。
  四处一起改的代价是保住 P10 与 P3 前写者字节并逐处核锚。
- **下一步**：lead 按「每个文件由谁改」指派唯一实施者与独立判者，缺件只停受影响面。
- **外源入口的当前真读数（2026-12-02 实跑，不是推断）**：
  `unit=spec-maker` 已注册在 `make-decision`、`review_track=detail`，
  该地的可信路由 `initial` 是 kimi/pro、antigravity/medium、codex/medium、antigravity/sonnet。
  本次用探针请求实派过一次，四路各回真实终态（三路 completed、sonnet 报 `PROVIDER_HEALTH_FAILED`），
  原件在任务根 `quality/tests/2026-12-02-045-bp-p11-specmaker-entry-probe.stdout.json`。
  所以两层里的**外源一路现在就能派**，D-3 的「两路同时发」可执行；
  `source_bundle=none` 指这面没有 diff 取源包，不指没有外源路由，两者不要混读。
  仍然欠的是**另起一个文档专用面的登记**；本卡不建它，
  复用现 unit 面即可承接，细则见「普通文件审的合法外源入口在哪？」。

### P11 与 P12 的分工边界

| 面 | P11 普通路线 | P12 规划路线 |
| --- | --- | --- |
| 本包对象 | 规格本包增量、Phase 全文、index 本包行 | prd 本包增量、独立 task 全文、地图、附录B 覆盖行 |
| 全套对象 | 规格全文、index 全文、全部 Phase 全文 | 完整 prd、全部 task、唯一附录B、接口正文 |
| 生产者 | P10 的 spec-maker 同一实例 | P9 的 task-maker 同一执笔 |
| 消费点 | 普通第五、六、七步 | 规划第七、八、九步 |
| 共用 | 同一个根节 `business-document-review`、同一个合同小节 `business-document-boundary`、同一套两层身份与窄复验；判据正文由 P11 唯一持有，P12 只增规划对象行 | 同左 |
| 不共用 | 文件对象、生产者、确认点 | 同左 |

对象混用按缺口记，不按「同一需求」放行。
四条与五条判据正文由本卡任务 1、2 唯一持有；P12 只增规划对象行并指回判据，不重写第二份。
P12 卡现文若写「写四条判据」，按本卡读作「补规划对象并指回本卡判据」；
差异记缺口，owner 是 P12 写主，与本卡交回同批修。

### 开工就绪表

本表只写本 Phase 的增量，机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | 当次捕获原输出；旧 planned 路径 `quality/tests/p11-readiness-root.output` | 机器 | 本阶段执行父代理 |
| `shasum -a 256 skills/wh-review/contracts/make-decision.md workflows/make-decision/SKILL.md workflows/make-decision/flows/normal/SKILL.md` | 0 | 当次捕获三文件改前摘要；只证读到当前字节；旧 planned 路径 `quality/tests/p11-readiness-review-contract.output` | 机器 | 实施者提供，独立读者核全文 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次捕获轻档两件摘要；是否保全部字节另核 | 机器 | 实施者，审查者核原语义 |
| 首卡公开投影：`node tools/cli/check-stage-steps.mjs --stage=make-decision --step=5 --card --json --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=165b422b44063fbefac469425277c7648dc28498` | 未核实 | planned: `quality/tests/p11-first-entry.output` | 人 | 独立回读者；未来执行换当时 HEAD 及真实普通任务根 |
| 人工读回 P10 验收 1 的 `p10-after-reader` 交回的真实普通三物、原需、意图、已答决定与上游全文 | 四份供件可打开且属同一轮 | planned: `quality/evidence/build-code/P11/business-input-map.json` | 人 | P10 原作者与原任务主持提供；本阶段独立测试者接收 |
| 人工核本阶段 diff 只含声明的四处增量，轻档全字节未变 | 只撤本阶段增量可复原 | 当次捕获的 diff 与独立读回 | 人 | 实施者与独立审查者 |

机器行的非空输出不补文件审、方法消费或原确认事实；人判行未核实只记缺口。
`165b422` 只是 2026-11-30 的设计观察，不是本轮执行提交。
旧探针 `quality/tests/` 下的
`2026-11-30-312-p11-test-plan-local-readonly-probe.json` 只证 runner 能力；
本卡方法读取见 `quality/tests/` 下的
`2026-11-30-258-p11-phase-maker-declared-read.json`。
两者退 0 只证声明与探针可读，不是就绪通过，也不冒普通业务正例。

## 这一 Phase 给谁用，什么时候用？

`spec-maker 普通包作者`，普通路线第五步保存三物的那个人。
触发：本包三物刚保存、要决定「这份文件交给谁审」的那一刻。
真实输入：[P10 卡](P10-normal-spec-maker.md#下一消费者拿什么继续)
  指到的 spec-maker 当前字节，与本次 `spec.md` 增量、Phase 全文、`phases/index.md` 本包行。
看到的变化：多出「本包产物谁审、审完谁接？」入口与唯一一份四面判据，
  于是他能派一个没写这个包的人，并把结论交给下一个依赖包。
不做什么：不重做任务卡内容审、不拿日志 detail 结论当文件审、不替整套审。

两条限制：本卡写者不是这个时刻的使用者，他只负责本节指针可读回；
这一时刻只覆盖本包那一层，整套与合同边界两层写在验收 2 与验收 4 的回放里。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；下列行位只是 2026-12-02 的快照。

| 材料或锚 | 本卡用来决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收十二](../spec.md#验收-12普通文件本包与全套各有审)与[实现设计](../spec.md#实现设计全局权威) | 四条判据、五条判据、身份、最终确认与首判归属 | 开工与独立判读 |
| [工作包十二](../decision-log.md#工作包-12普通与规划任务的审查流)第 5 段 D-1 至 D-6 | 原决定、对象边界、不新增复杂层 | 写卡与修复 |
| [P12 卡](P12-planning-artifact-review.md#phase-P12) | P12 任务 1 第二处依赖本卡根节；核实它引用的锚与编号 | 写根节前 |
| [P10 卡](P10-normal-spec-maker.md#phase-P10) 的「下一消费者拿什么继续？」 | 普通三物、spec-maker 当前字节与普通第五步续步 | 首改前 |
| `workflows/make-decision/SKILL.md` 的「升级到复杂流程与材料接管」与「方法」 | 根节插入点与既有方法边界 | 改根节前 |
| `workflows/make-decision/flows/normal/SKILL.md#步骤` 第 5、6、7 | 三物的保存点、detail 对象与确认续步 | 改普通步骤前 |
| `skills/wh-review/contracts/make-decision.md#detail核对完整方案与真实回答` | detail 读什么、可选草案与原五问 | 写边界前 |
| `skills/wh-review/SKILL.md:107`–`:111` 与 `skills/wh-review/contracts/build-plan.md` | spec-maker 的合法身份、合同分支与输入形状（:104 只是接入表里那一行，身份句在 :107 起） | 写身份前 |
| `runtime/review/stage-materials.json:729` | spec-maker 的材料集、`source_bundle` 与 forbidden 项 | 派外源前 |
| `review-materials.mjs` 的 `materialBytes`、`assertInlineBudget`；`stage-runtime.mjs` 的 `resolveMaterialRefs` | 序列化能力不等于全文已读，也不等于取得文件审身份 | 发现「容量够等于审过」时 |
| 任务根 `quality/evidence/build-plan/phase-design/P11/` 的三份调研原件 | 已有接缝、三候选、验证与恢复细目 | 写卡前 |
| 任务根 `quality/evidence/build-plan/source-recovery/` 的 004、003 | 原用户事件 3106 与最终确认事件 3895、3927 | 核对依据时 |

已按当前字节读过 P12 卡全文 786 行（`wc -l` 实测；旧写 785 是偏一行）：它把根节两小节与合同小节当成本卡后写对象。
P12 卡与索引行里的旧编号映射见「下一消费者拿什么继续？」；本卡只登记，不改那两处。
P12 的实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改。
届时锚或对象不符，回该路径原写主补真实接口，不另建同义标题兜底。

## 每个文件由谁改，先做什么？

- **新增**：N/A，本卡只改既有方法或合同文字。
- **修改**：下表四处；完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：根 `workflows/make-decision/steps.json`（15 步）与
  普通 `workflows/make-decision/flows/normal/steps.json`（11 步）两份；
  `runtime/` 全目录、`review-materials.mjs`、`stage-runtime.mjs`；
  现有 `tests/` 与 oracle、`spec.md`、`phases/index.md`、`decision-log.md`；
  `skills/spec-analyze/` 全目录；`skills/spec-maker/` 只许 T001 指定的入口；
  其余普通生产正文与 P12 的规划对象；planning 与 small 全目录、
  旧模板与历史材料、宿主配置。

| 文件与锚 | 前写者 | 本卡修改（只加文字，不删既有对象） | 失败归属 |
| --- | --- | --- | --- |
| `workflows/make-decision/SKILL.md`（551 行） | P3 共用规则、P9 根规划与接管作者 | 加 `business-document-review` 根节与两小节；第一小节归任务 1、第二小节归任务 2；插入点与形态见任务 1「怎么做」 | 共享冲突回前写者与 lead |
| `skills/spec-maker/SKILL.md`（P10 创建） | P10 写主 | 在逐包三物保存及回读段之后加「本包产物谁审、审完谁接？」节；指根节 `business-document-review`；不复制四面判据 | 缺生产分支回 P10 原作者 |
| `workflows/make-decision/flows/normal/SKILL.md`（167 行） | P10 写主与 P9 前写者 | 第五步三物保存后加真实调用；第六步分开 detail 与整体文件审、两结论都消费；第七步展示两层原件后才确认 | 步骤选择不符回 flow owner |
| `skills/wh-review/contracts/make-decision.md`（66 行） | P11/T004 先写；P12/T004 后补规划 | 在 detail 既有草案与完整日志段后加 `business-document-boundary` 锚与「业务文件审与 detail 怎样分开？」小节；保原五问与完整日志必填逐字不动 | 合同冲突回原 owner |

根节与合同锚都由本批任务 1、2、4 建立，不存在待补的未来节。
P12 任务 1 第二处依赖任务 1 交的第一小节；任务 2 依赖任务 2 的第二小节；
任务 4 依赖任务 4 交的合同小节；三处锚的插入点与形态见各任务「怎么做」。

### 两层对象与 detail 各看什么？

| 对象 | 判据落点与实际读取 | 原件与结论 | 不能替代什么 |
| --- | --- | --- | --- |
| detail 审 | 完整 `decision-log.md` 与真实回答；可选规格或验收草案只作补充 | 沿现协议与原 provider 事实 | 不能证明真实三物已审，不能冒两层文件审的实读范围与角色结论 |
| 本包文件审 | 载体是整包；判据只看本包增量、本次 Phase 与 index 本包行，已完包只核接口一致 | 独立同源一人、异源按可用入口；各留原件 | 不能替代整套审，也不能只审方案卡 |
| 全套文件审 | 载体是同一份最终全量；判据只看跨包关系、原需覆盖与追溯链 | 另起未写任何包、未参加第一层的整体审者 | 不能由一份报告改名，也不替原确认 |
| 旧 build-prd 分节审 | 同一 prd 内当前任务卡一节、必要原需与地图答复 | 沿原 unit 与 section 的独立发现与处置 | 不能证明独立 Phase 或整套文件已审 |

「单份草案」是逻辑对象，不是物理文件的强制限制：
detail 面允许 `draft_spec_or_acceptance` 序列化多个正文对象。
装得下也不等于全文被实际读完，更不自动取得问句、独立身份或结论。
两层载体都是整包，区别在判据落点、身份与时点；不能把同一份整包审两次改名。

### 受保护的现读数（2026-12-02 实读，不是上游摘要）

`workflows/make-decision/steps.json` 仍 15 步；slug 依次是
`load-context`、`outline-hypothesis-talk`、`research-and-diverge`、
`outline-revision-check`、`outline-talk`、`adversarial-direction-check`、
`direction-advice`、`module-breadth-confirm`、`module-convergence`、
`detail-advice`、`grill-with-docs`、`write-decision-draft`、
`stage-end-spec-analyze`、`approve-decision`、`closeout`。
普通 `flows/normal/steps.json` 11 步；slug 依次是 `entry-route`、
`outline-hypothesis`、`internal-research-talk`、`module-convergence`、
`write-light-materials`、`detail-review`、`approve-solution`、
`implement-and-test`、`implementation-review`、`reflect-and-handoff`、`closeout`。
`REVIEW_TRACKS` 只有 `direction` 与 `detail`，
见 `runtime/review/review-policy.mjs:6`。
`runtime/review/stage-materials.json:729` 的 `spec-maker` 块实读：
`surface=unit/spec-maker`、`contract=contracts/build-plan.md`、
`source_bundle=none`、`stages=[make-decision]`、`artifact_shape=plan`。
`required` 五项是 `unit_material`、`intent_translation`、`source_refs`、
`context_packet`、`review_instructions`。
`forbidden` 十项是 `decision_log`、`spec`、`phase_authorities`、`requirement_index`、
`research`、`design`、`self_assessment`、`execution_research`、`execution_design`、
`phase_cards`。
`skills/wh-review/SKILL.md:107`–`:111` 写：身份是 `materials.unit=spec-maker`、
`surface=unit/spec-maker`，真实发生地是 `stage=make-decision`、`review_track=detail`，
合同复用 `contracts/build-plan.md` 的整体计划分支，输入形状与 spec-plan 相同。
同一块的 `forbidden` 十项是 `decision_log`、`spec`、`phase_authorities`、`requirement_index`、
`research`、`design`、`self_assessment`、`execution_research`、`execution_design`、`phase_cards`——
禁的是**顶层键**，不禁 `unit_material` 里的 `artifact_shape=plan` 三件载体。
2026-12-02 实测：把 `{spec, phase_authorities, phase_index}` 嵌进 `unit_material` 后
`validateBuildPlanRequest` 无异常、真派发四路回终态；把 `spec` 放顶层则报
`MATERIAL_FORBIDDEN: spec is not allowed for this review`。
所以「本层装不下 spec 与 Phase 全文」是错读，正文键只能嵌在 `unit_material` 里交，不能平铺。
这些 steps、运行代码、材料矩阵、schema、原测试 oracle 与本阶段之外的历史都只读。
轻档 `small/` 全字节与相同输入结果保原；本卡不接 provider、不改宿主配置、不新增许可链。

### 定序、读集与合并责任

- **读集**：上表四处被改文件、`spec.md`、`phases/index.md`、P3、P10 与 P12 三卡、
  两份 steps、`review-policy.mjs`、`stage-materials.json`、
  `skills/wh-review/SKILL.md`。
- **定序写主**：P3 与 P9 先交根节插入点；P10 创建 spec-maker 正文。
  本卡按任务 1 至 4 的顺序落四处增量，归属见「这一 Phase 交出什么？」。
  P12 在本卡交回完整根节与合同后补规划对象，不回退到任务初始文件盖掉前写者。
  同一路径同一时间只有一个写者：实际开发串行，独立只读可并行。
  任务 1 与任务 2 同写根文件两个不同小节，按任务号串行，任务 2 接任务 1 的当前字节。
- **接口符号清单**：无新增导出符号。被引用的既有符号是 `validatePostPhaseContract`、
  `resolveMaterialRefs`、`materialBytes`、`assertInlineBudget`、`REVIEW_TRACKS`、
  `openTask`、`appendRecord`，只读。
- **合并责任**：四处改动由唯一实施者按上表顺序落；冲突回最先写该路径的前写者，
  lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先给同一命令、同一判定对象的改前基线，再给正反例矩阵与各次回放的取源方法。
本卡唯一的语义边界：`gate_cmd` 只是**兼容回归**，不产出验收结论；语义只能由人读，退 0 不能替。
三条命令读的都是 `flows/normal`、`flows/small`、`flows/planning` 与合同/镜头，
**没有一条读根 `workflows/make-decision/SKILL.md` 或 `skills/spec-maker/SKILL.md`**
（2026-12-02 实读 `tests/contract/make-decision-flows.test.mjs` 的 `text(level)`：
`normal` 读 `flows/normal/SKILL.md`，`complex` 才读根文件，而本卡两条 pattern 命中的都是 normal 参数化用例）。
**改前基线（2026-12-02 实读，可当场复跑）**：
`grep -rn "business-document" workflows/make-decision skills/wh-review/contracts/make-decision.md` 命中 0；
`skills/spec-maker/SKILL.md` 不存在（`ls` 报 No such file）。
所以本卡动手的四处增量在命令里本来就不被观察；这三条命令**不可能是本卡的 RED**，
只能当「没把既有路线改坏」的回归。四张任务卡的 RED/GREEN 栏同批改口径，见下。

命令只有三条，本卡与四张任务卡共用，在工作树根运行：
node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'
node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/make-decision-flows.test.mjs -t 'normal: every numbered step'
node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/wh-review-detail-incomplete.test.mjs tests/contract/ui-stage-review.test.mjs

改前基线：2026-12-02 在本工作树实读，`node_modules` 存在但没有 `vitest`，
只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录。
同一相对位置的主检出 `../workflowhub/node_modules/vitest/vitest.mjs` 存在，
所以三条用兄弟主检出的绝对路径；换机时按同一相对位置改这一处，不写死别的绝对路径。
本卡只核现路线身份、确认位与材料合同，不替语义审签通过。
只在本阶段改动实际影响这些面时执行，引用已验前置原件，不机械重跑。
实施前保基线、最终字节同范围复跑；仍红逐因披露，不为凑绿改 oracle。
保 P10 已定窄 TCR 与新旧语义，新增不符回本阶段原作者，不改冻结断言消音。

### 同输入正反例怎样判？

期望来自原需求、附录A 与已确定义，不由实施者自报结论生成。
副本由测试者在同进程受控 scratch 建、用、finally 收，原业务与历史只读；
复用现 temp-dir 唯一 owner 的前缀、身份、信号与残留回收规则，不新造清理器。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 真实普通一包三物 | 四条判据各指到正文，下一依赖包接住 | 缺件回执笔或原派发者 |
| 只给包卡或只给 detail 结论 | 真实三物没有被打开，判本包未发生 | 原作者补真实对象 |
| 缺一个 Phase 或换假路径 | 缺件路径与首个用不了的动作 | 原作者补正文与引用 |
| Phase 存在但 index 漏行 | 双向核对点出漏行，不由被破坏的 index 自举集合 | 同一执笔修索引行 |
| 只缺本包 AC 或验收空 | 本包验收的落点与缺口 | 原 spec-maker 补本包 AC |
| 两包接口一端被改坏 | 供收两端位置、实际写主与失败归属 | 相关原作者修 |
| 依赖环或前置指向不存在的 Phase | 环两端或孤儿 Phase 路径与被阻的首动作 | 原 spec-maker 作者修已定依赖 |
| 包审者兼任整套审或作者自审 | 真实参与与派发记录里的职责重叠 | 派发者换未参与实例 |
| 拿第一层报告改名当整套 | 另一对象的实读范围与身份对不上 | 原整体审者重做 |
| 阻塞未闭仍进第七步 | 原阻塞、处置、窄复验与后续动作 | 同会话修，复验一次 |
| 先看同源发现再派外源 | 提交顺序与双方材料里的独立性缺口 | 保真实未覆盖 |

只收到接口声明清单时，结论写明「只能核声明，不能发现未声明冲突」；
没有所需全文，不能把该面写成已完成。

### 假绿门禁怎么处理的？

前五张卡各踩过一处，本卡把四处都已实测复现的真形态列在此，四张任务卡一并不再看退出码：

1. **`vitest -t` 零命中退 0**：`-t 'ZZZ_NO_MATCH_9999'` 实测 `30 skipped`、
   `Test Files 1 skipped`、exit **0**。只看退出码会读成通过。
2. **pattern 命中他题也是「通过」**：`-t 'normal: plan review'` 实测 `1 passed | 29 skipped`，
   命中的是 `normal: plan review, one confirmation, implementation and whole-diff review are ordered`，
   读的是 `flows/normal/SKILL.md`——**不是本卡要改的根文件**。
   `-t 'normal: every numbered step'` 同理命中的是 flows 三档的参数化用例。
3. **`node --test --test-name-pattern` 零命中被报成文件级通过**：实测
   `node --test --test-name-pattern='ZZZ_NO_MATCH' tests/contract/p4-unit-roles.test.mjs`
   报 `tests 1 / pass 1 / fail 0`、exit **0**。本卡不用 `node --test`，但读者换成别的命令时会撞同一形态。
4. **`check-phase-acceptance` 只认形状**：`4 rows; 0 failed` 只证四条验收小节六件齐、指针可读，
   不证明回放真发生过。

纪律一句：凡带 pattern 的机器行，必须核实输出里出现**与目标同名**的具名用例行
（`✔ <用例名>`／`✓ <文件> (N tests | M skipped)` 且 M 的用例名对得上），
只剩文件级行、或命中他题、或 `0 matched`，一律按「没跑」记，不看退出码。
本卡三条命令都属第 2 类：它们**只作兼容回归**，不作为任何任务的 RED/GREEN 或证据。
复用已有文件审时须明确同对象范围、四条判据、实读正文与合格身份；
旧分节、detail 或 producer 自查不自动满足。

### 完整方法改前改后怎样消费？

本卡只承接 N-015 与 D-1 至 D-6，这六条都没有要求「两版方法各派隔离作者整轮实跑」。
那一形态是 N-010 的标准，本卡不承接它；原样照搬就会把本卡 Done 扩成
「再跑一遍完整普通流程含实施、代码审与交接」，那是 P19 的事，不是本卡的裁决面。
故本节只作**四次回放的取源方法**，不是第五次回放，也不是 Done 条件：
四张任务卡的实施者做自己那次回放时，按本节取 before 与 after，同一真实输入各用一次，
对照记录并入各自 `AC-ROUTE-012/doc-*/use.json`（记 before／after 摘要与 sha256），
不另派整轮隔离子代理、不新增证据目录、不占派发预算。
合同（第四处）作匹配依赖全文供给，不单独成对。
若将来确要整法两版对照，先由原决定人补一条具名需求与验收，本卡不预支。

before 取前写者交回后、首改前的四处完整方法，after 取最终完整字节。
不拿「两人读过四处路径」的总评冒各方法都实际执行；root 作者按真实普通分支消费。

每次回放要自己带出的东西（不是两版方法整轮实跑，是这一次回放的取源与产物）：

- **本包那一层（验收 1）**：`p11-package-files-reader` 取本包改动前后的
  `workflows/make-decision/SKILL.md` 第一小节与 `skills/spec-maker/SKILL.md` 的
  「本包产物谁审、审完谁接？」节两版全文，同一份真实普通三物各用一次；
  产物是四条判据逐条结论、下游接受记录与本次 `use.json`。
  改前两处都不存在（`grep business-document` 命中 0），所以 before 记 `no-old`，
  不伪造旧版红，也不因此把本条改成两版对照。
- **整套那一层（验收 2）**：`p11-overall-artifacts-reader` 取根节第二小节两版，
  同一份完整全套各用一次；产物是五条判据结论、断链两端与 `use.json`。
- **普通续步（验收 3）**：执行者取 normal 第 5 至 7 节两版，同一份真实三物各走一次；
  产物是三节各自的输入与产物、`use.json` 与确认输入。
- **合同边界（验收 4）**：两个 caller 取合同小节两版，各自真实派一次；
  产物是两份派发记录与 `use.json`。

改前基线由测试者在全部前写者交回后、本 Phase 首次修改前一次性捕获，
落 `quality/evidence/build-code/P11/` 下的 `before-method-map.json`；
after 由各任务在**自己最后改动后**捕获，落同名 `after-method-map.json`，
不另造第二账。不拿初始 HEAD 代前写交回；相依文件按一致组取版本，
组内多文件变化只解释本阶段组效果，不声称某个文件或某个词单独改善质量。
每份快照记摘要与 sha256；实际正文仍以工作树当前字节为准，快照只作对照。

同一合法真实普通输入由 P10 原作者与原任务主持在派发执行前交给各次回放：
普通选择原 ref、原需、已答决定及相关上游全文。
不把本任务复杂身份改标普通，不拿受控 fixture 或历史 C08 冒真实普通正例。
P10 既成三物可供文件审正例，回放者仍须自己做那一次审，
既成三物和旧审查结论不能充当新执行输出。
原主持给回放者合法隔离工作副本与材料映射，保真实任务身份与各自原始作品；
不并写同一权威，也不把证据另存成功冒公开发布成功。
普通样本的实施与交付只在该样本原授权和写集内，不扩大本 P11 四 MD 写集。
需要本次新答复或确认时由原主持按原确认点展示实际对象并取得适用真实答复，
回放者据真实来源续步；不能拿历史选择或推荐冒本次新稿确认。

独立测试者在实施派发前具名方法作者与各次回放的接收者；原主持负责合法输入、真实答复及映射；
前写者负责匹配版本。缺任一物只停该执行面，保缺件与 owner 与恢复条件，
回原提供者补同一物后续原上下文，不把 setup 或待答判方法质量差。
旧方法能做的如实执行，本来通过保原产物；旧无两层文件审明确 `no-old`，
新分支单列新版结果，不伪造旧红，也不减弱改后两个真实文件审对象要求。

每次回放保完整方法与依赖、真实输入 ref、执行动作与完整原始产物、实际终点、
接收者实际动作和原答，以及测试者的对应结论；经现 `appendRecord` 与 capture 留日期编号原 ref。
before／after 对照并入该次 `AC-ROUTE-012/doc-*/use.json`，
逻辑目录仍为 `quality/evidence/build-code/P11/method-comparison/`（历史路径，不搬家），
不造新 schema 或第二账。
这套取源随各任务自己那次回放发生，不集中安排在 T004 之后；
T001 本包首判先交 T002，结果回填对应原引用，不倒置依赖，不重派已完成的本包文件审。
某次回放缺 before 或 after 原件时，只把该次回放的「改前改后可对照」记 `incomplete`，
不影响该条验收对其它事实的判定，也不写成本 Phase 整法未验证。

必失败反例：只列文件名却没产完整三物、只审既成 P10 文件就称回放执行、
跳过未答确认、用第一层报告改名顶全套、从未消费交接却说接收完成。
接收者须指出缺失动作与正文与受影响续步，不能因兼容命令 0 判成功。
文件审负例仍保原业务件只读，在显式受控副本中依同一逻辑路径映射变更；
原作者同一上下文修坏端，保坏件、修法及原审一次窄复验原件。
相关上游或共享定义缺全文披露只能核已读范围，未来未取得不冒当前已通过。

### 自动作业与对外传输怎样判？

本卡不新增无人逐步调用的入口，也不新增出网或远端发布入口，只改现方法文字。
分诊与处理由实际文件审者读真对象后形成结论；发布是本人把原件 append 到任务库。
读回由原作者与独立测试者实际打开并据此修复或判断，四段各留真证。
「拒了什么」要点名具体坏输入与在哪一层不能继续，不能只写「未发送」。
没有接收侧或获批隔离原件时，对外收到与否保 `unknown`，不用 `calls=0` 推「没收到」。

历史入口原输出在任务库 `quality/tests/` 下的
`2026-11-30-070-bp-p1-public-unit-review-attempt.output`，
与失败原记录 `quality/reviews/` 下的 `2026-11-30-025-build-plan-document.json`，
只说明那次发送侧 `blocked_before_dispatch`、`provider_attempts=0`。
它们不能证明本次外源已审；本次真实尝试、终态与覆盖各读本次原件。

### 失败与回滚

缺件、接口冲突、身份冲突与方向变化的处置见各任务「停止 / 恢复」，
本节只写它们没说的面：不让读者裁新产品值，不换键伪异源，主会话只问真实未定轴。
历史失败只按其当时原件解释，不能用过去派发前受阻推当前机制仍不可用。
每次来源实际终态、读取与覆盖沿当次 group 与逐源原件；
不重试非法输入、改 host 或伪 provider 键；不以同源替异源，
也不从本地未调用推接收侧没收到。

按首次本 Phase 改前的前写者交回版本，撤回本阶段受影响 hunk，
保 P10 产物、共用内核、其他根修改、全部旧失败及原始输入。
最小可撤单元是根业务审节与 spec-maker 与 normal 调用的成组接缝；
合同指针可单独撤，但不能因此声称 provider 已承接文件审。
跨文件互依须档 B 受控真退，由没写回退步骤、没做本卡改动的独立读者判。
恢复五问为回到基准、补偿做到、他人改动未动、失败原件保留、耗时符合约定。
估计回退 10 分钟含验证，执行时回填实际；不是产品执行停止时长。
无数据库、权限或外部发布，仓内 MD 可逆，不可逆数据补偿不适用。

若无法安全撤 hunk，保当前输入，交本阶段唯一开发写手局部修，
lead 在实施派发时指名该写手及独立复验者；最晚本 Phase 审查前补齐身份。
当前设计不把泛称「owner」冒成已指派的未来实例。

预演一二三（保存前误派审查、P12 后写盖掉普通对象、全套审拿第一层报告或缺共享全文）
的处置与恢复路径见同目录 `2026-11-30-004-p11-verification-recovery-design.md`。
以上是未来预演计划，当前未真退，不宣称恢复演练已过。

## 下一消费者拿什么继续？

- **下游**：P12 拿本卡交回的根节与合同当前字节，在同一节补规划对象并保普通语义，
  不另开产品轴；交回时点见「这一 Phase 交出什么？」。
  下一依赖包拿本包真实三物、四面原件与未闭环；原最终确认拿全套五面及日志原结论。
  P19 只读本卡首判原件并核最终装配，不替本卡补首判。
  P12 卡与索引行里对 P11 的引用，2026-12-02 实读出来的真实缺口如下。
  **先记事实，再记该怎么读**（旧版本卡把编号写反了，本次核后更正）：

| 位置 | 真实字节（2026-12-02 实读） | 本卡读作 |
| --- | --- | --- |
| `P12-planning-artifact-review.md:183` | 「`skills/wh-review/contracts/make-decision.md`（66 行，命中 0 次）」前写者列 = `P11/T002 先写` | `P11/T004`（合同小节） |
| 同上 `:371` | 「②谁补：P11 原写主（P11/T001 交根节、P11/T002 交合同小节）」 | 前半句对、后半句应为 `P11/T004` |
| 同上 `:458`、`:589`、`:602`、`:609`（任务 2 的依赖） | 依赖写 `P9/T002、P11/T002` | 应为 `P11/T004` |
| 同上 `:311`、`:324` | 「四条判据…见任务 1」 | P12 自己就是 4 任务，**没有「两任务」旧形**；旧卡这一句已废 |
| `phases/index.md:49`（导航表 P12 行） | 「依赖P9/P11；Task接P9/T002、P11/T002」 | 「Task接P11/T002」应为 `P11/T004` |
| `phases/index.md:23`（Execution Index P12 行） | 依赖列只写 `P9、P11`，**没有 Task 级编号** | 不需要迁移 |

  结论：**只有「P11/T002 指合同小节」这一处是真的编号错**，它出现在 P12 卡的 4 个行位与
  索引导航表那一行；P12 本来就已是 4 任务，旧版本的「P12 仍按两任务写」是错判，本次删掉。
  这 5 个行位由 P12 写主与索引 owner 同批改；本卡只登记，不改那两处。
- **跨卡未同步**：上表那 5 个行位仍未改；owner 是 P12 写主与索引 owner。
  未改前只读 P12 的人必须把「`P11/T002` 交合同小节」读成 `P11/T004`，不得按字面开工。
  本卡不代改那两处。
- **残余与未闭环**：外源一路已可派且已实跑过一次探针；
  仍欠的是「文档专用审查面」的登记，见「普通文件审的合法外源入口在哪？」。
  四次回放与各次回放的 before／after 取源尚未执行，记 `incomplete`，时点是本阶段实施交回前。
  跨卡未同步的 owner 与恢复条件见上一条，不在本行重复。
  当前所有未来业务原件均未产生，路径带 planned 前缀；设计质量另有独立原件。
  未收敛的具体对象、提供者与恢复条件随原件交，不以 future 路径代当前产物。
  旧 planned 汇总件 `quality/evidence/build-code/P11/independent-acceptance.md`
  保留为汇总指针，不替代本卡的 acceptance 索引。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切四张卡：一张卡能独立开发并独立验收。
切法不按文件、不按步骤：任务 1 与 2 改同一根文件的同两个小节，是两层互不相干的交付、
各有一次回放；任务 3、4 各改一组文件里的一件事。

时点分两层，不要混：
- **任务交接只看入口与供件可用**（不跑验收回放）：任务 2 只需任务 1 交回的根节当前字节在手；
  任务 3 需 1、2 的当前字节；任务 4 需 2 的当前字节。缺件只停该任务的开发面。
- **四次验收回放统一在本阶段最后一次变更落盘之后**跑，由同一个 `p11-outcome-judge` 判，
  互不可见。这是本节与「这一 Phase 怎么验收？」首段同一口径。
- 旧写法「做完就跑它自己那次回放，过了再进下一张」与上面第二条冲突，已删；
  任务 Done 里「本任务单独可判」只指**该次回放可独立成条**，不指它必须在下一任务开始前跑完。
四张卡的验收范围都是 `AC-ROUTE-012` 那四次的子集，不凭空多出 AC。
审查与终末验收仍按 Phase 一次。任务编号本 Phase 内从 `T001` 连续分配，
跨 Phase 引用写全 `Pn/Tnnn`。

四张卡共用两条，各卡只写差异：
测试层级是文档消费与契约回归，主技能 testing-system-blueprint；
无页面、无网络、无真实库，因为只改 `.md`。
反向用例副本在 scratch 做，同进程建、用、finally 收，原业务与历史只读；
owner 是 P11 唯一方法写主，缺件回各原 owner。

### 任务 1：普通每包保存后有「本包产物谁审、审完谁接？」入口，四条判据只写一处

为什么做：接手者拿到的是「有地图、有标题、没有可用正文」的实施计划。
分节审看同一 prd 的一节，detail 审看日志跨包一致性，都不读落盘的独立 Phase 与索引。
谁在什么时候用：`spec-maker 普通包作者`，某包刚保存、要决定「交给谁审」的那一刻。
真实输入：`skills/spec-maker/SKILL.md`（P10 交）与本包 `spec.md` 增量、
  Phase 全文、`phases/index.md` 本包行。
交付什么：spec-maker 多一个可派入口，根节第一小节有唯一一份四条判据。
  名单就地列全、只这一处：意图与边界、下游能首改并验证、
  与已完成包接口不冲突、每条验收有失败与反例与原件。
  处置归属是同源一人、异源按可用入口、同批互不看、只做一次、处置回原作者。
失败信号：四条判据在两处各写一份；入口要求审任务卡内容；
  入口形态（层级、标题原文、位置）与「怎么做」写死的三样不符；入口指向不存在的节；
  把 spec 或 phase_authorities 当顶层键去派（必报 `MATERIAL_FORBIDDEN`）；
  把已完包塞进 `phase_authorities` 当本包必审对象。
  根节由本任务建立，不写状态占位。
不做什么：不写整套那一层（任务 2）、不改 normal 步骤（任务 3）、不碰合同（任务 4）；
  其余受保护路径同 Phase 清单。
前置：P10 写主交回 spec-maker 当前字节；P10 验收 1 交回真实普通三物；
  P3 交回共用规则；缺件只停受影响面。
怎么做：只改这两处、只加文字，不自加第三处。
（2026-12-03 lead 书面授权第三处：根 `## 人为门与审查点` 加一行指针，用于消掉同文件旧枚举与本节的冲突；
只加指针，不删旧枚举、不加新判据。裁定消息见任务根 `quality/evidence/build-code/P11/diff-scan.md` 追加段。）
第一处：在 `workflows/make-decision/SKILL.md` 的「## 升级到复杂流程与材料接管」之后、
  「## 方法」之前加入根节，标题逐字 `## 业务文档两段审（普通与规划）`，
  锚 `<a id="business-document-review"></a>`。
  其下第一小节标题逐字 `### 本包文件怎样交给下一位？`，作根节第一个子节，
  不嵌进前一节、不放到 `## 方法` 之后。
  首句写适用范围：只对普通与规划生效，复杂路线只留原第 10 步 detail，轻档不加。
  节内写四条判据（名单见「交付什么」）、身份、处置归属与证据规则。
  身份写：本包同源审者未写本包；真有独立前置聊天方案卡审，也不复用其上下文；
  业务 Phase 不因叫「卡」被误当前置方案卡，实际整包审也不是聊天卡审。
  合法身份是 `unit=spec-maker`、`make-decision/detail`、`surface=unit/spec-maker`，
  沿 wh-review 现整体计划合同一次提交完整 spec、Phase 全文 map 与 index；
  载体是整包，本层只看本包增量、本次 Phase 与 index 本包行。
  **请求怎么构造（本卡写死，不留实施者自猜）**：键必须是
  `unit`、`unit_material`、`intent_translation`、`source_refs`、`context_packet`，其中
  `unit_material` 是对象 `{spec, phase_authorities, phase_index}` 三件——
  `spec` 是当前完整规格字符串，`phase_authorities` 是 `{Phase 路径: 全文}`，
  `phase_index` 是索引正文（`artifact_shape=plan`）。
  **这三件只能嵌在 `unit_material` 里，不能平铺成顶层键**：
  顶层 `spec`／`phase_authorities` 在 spec-maker 块属 `forbidden`，
  2026-12-02 实测报 `MATERIAL_FORBIDDEN: spec is not allowed for this review`；
  嵌进去则 `validateBuildPlanRequest` 通过、真派发四路回终态（探针原件
  `quality/tests/2026-12-02-045-bp-p11-specmaker-entry-probe.stdout.json`）。
  本包之外还有已完包时，已完包只作「相关上游」按只读引用交给审者，
  **不塞进 `phase_authorities` 当成必审对象**——那是整套那一层的事。
  两层都有外源：该 unit 面已注册并在 `make-decision/detail` 下有可信路由（本段上方「外源入口的当前真读数」）。
  同源与一个外源 bundle 同批、同版、互不看发现；
  外源实际未取得终态时才记未覆盖，理由按当次原件写。
  可复用件就是本包的真实单元审查原件：同源原件及外源 group 与逐源 raw；
  已有合规身份和四面实读覆盖时直接读同一原 ref，不再发同对象正常周期；
  按原件实际所读正文及此后真实改动核当前对象，有影响变化或缺面回原作者和原审，
  只核受影响面，不以旧报告顶新内容，不追 hash 求许可。
  证据写：两层同源审者各用认证 `openTask.appendRecord` 保存普通报告，
  dir 为 `quality/reviews`；外源沿既有 review producer 保同次 group 与逐源 raw，
  不由普通报告伪造 provider 终态。
  头写 `agent`、`dispatched_at`、`origin`；正文给实际已读与未读与不确定对象及路径锚、
  意图首判、逐面结论、finding 双端位置、严重性、原作者处置和未闭环恢复。
  原作者另 append 处置与原审窄复验原 ref，不覆盖旧报告，也不写 provider 终态；
  下一消费者 read 同一真实 ref，自己保存后读回不冒下一消费者的实际接收。
第二处：在 `skills/spec-maker/SKILL.md` 的逐包三物保存及回读段之后，
  加节标题逐字 `### 本包产物谁审、审完谁接？`，指根节 `business-document-review`；
  P10 已在该保存点做了现单元审调用时，只接其同一次原 ref，不加第二派审。
  该节传本包身份、同一作者实例、源需求与意图与已答决定指针、spec 局部锚、
  完整 Phase 路径、index 路径及行、相关上游全文入口、
  写者与前置方案卡与聊天方案卡审者身份和原件，作为现 brief 正文；不加字段或 schema。
  缺任一实际物保原读取错误，原作者补同一物后重读，不能空结果成功。
  本节保 P10 原编排与唯一写法，不复制四面判据。
自检只查自己能验的部分，不替独立读者：两处都落、根节形态三样、brief 项照抄。
语义通过与否由独立读者与 `p11-outcome-judge` 判，自检不当验收。
怎么验收：验收 1，本任务单独可判；供件、坏例、判者与原件落点见验收 1，
  锚是 `<a id="ac-route-012-package-replay"></a>`。
证据：类型与落点见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-012。
下游（含何时停）：任务 2 写根节第二小节，任务 3 引用这两层，任务 4 指回该节。
  四条判据出现第二份即停并改成指针；缺真实普通三物回 P10 验收 1 的原件提供者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-1、D-3、D-5；
  FR-ROUTE-025；AC-ROUTE-012；ORACLE-P3-REVIEW-CONTRACT。规划侧归 P12，N-016 归 P13。
- **输入**：见 prose「前置」与「真实输入」；G-2 文档无新行为。
  consumer 是独立本包审者与下一依赖包作者；首改前交，缺件回各原 owner。
- **文件 / 符号**：`workflows/make-decision/SKILL.md`、
  `skills/spec-maker/SKILL.md`（P10 先创建）。
  符号是根节锚 business-document-review、第一小节标题「本包文件怎样交给下一位？」、
  spec-maker 入口「本包产物谁审、审完谁接？」；N/A — 非代码方法文字；owner 见共用行。
- **动作**：见 prose「怎么做」两处；只加文字，不改两处锚、既有对象、normal、合同与受保护路径。
- **使用场景**：`spec-maker 普通包作者`｜某普通包三物刚落盘、要决定交给谁审的那一刻｜
  `workflows/make-decision/SKILL.md` 的根节第一小节与本次真实 `spec.md` 增量、
  Phase 全文、`phases/index.md` 本包行｜
  看到唯一入口与唯一一份四面判据，能派出没写本包的读者｜不重做任务卡内容审、不替整套审。
- **输出 / 失败**：见 prose「交付什么」「失败信号」；四条判据只在根节出现一次。
- **边界 / 禁止改动**：见 prose「不做什么」与「每个文件由谁改」的禁止改动
  （含两份 `steps.json`）。
- **依赖**：P3、P10
- **测试层级 / 技能**：同共用行。
- **场景 / 夹具或服务**：正例是同一批真实普通三物与上游；反向用例六类：
  缺 Phase、缺本包 AC、缺 index 行、只给包卡、身份复用、只给声明。
- **RED/GREEN 门禁命令**：node
  /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs
  run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'
- **预期退出码**：既有客观检查预期 0；不执行 RED；替代未执行不能当 GREEN。
  并须在输出里看到具名用例行
  `✔ … normal: plan review, one confirmation, implementation and whole-diff review are ordered`
  与其命中数 ≥1。零命中、命中他题、只剩文件级行都按「没跑」记（见「假绿门禁怎么处理的？」）。
  旧本来过保过，旧无本层业务文件审记 no-old；setup 与导入失败不作目标 RED。
- **这条命令不是本任务的目标门禁（必须一起读）**：该用例只读
  `workflows/make-decision/flows/normal/SKILL.md` 与 `flows/normal/steps.json`；
  本任务改的是根 `workflows/make-decision/SKILL.md` 第一小节与 `skills/spec-maker/SKILL.md`。
  2026-12-02 实测：本卡四处增量尚未落地时这条命令已 `1 passed`、exit 0，改与不改都恒绿。
  本任务真正要证的东西由验收 1 的独立回放判；命令只作兼容回归。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT。
  断言：本包缺件审查拒绝将未齐三物交下一依赖包；
  只审方案或 detail 从未读三物、任一物缺失、身份冲突仍称四面已审，独立判者判本包未成立；
  未运行不写已红。
- **RED 证据**：N/A — 理由：G-2 纯文档无新增运行行为，不修改执行逻辑。
  风险为普通接手者误把包卡或日志结论当成真实三物文件审，漏掉缺件。
  客观替代为同一命令复放与独立完整方法文档审查，逐件复读真实 spec 增量、
  Phase 与 index 与缺件、身份负例；判据看本包缺件审查拒绝将未齐三物交下一依赖包；
  替代未执行。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT。
  非作者且未审前置方案卡或聊天方案卡的审者实读真实三物与相关上游，
  四面结论逐处落正文，原作者处置与原审窄复验可读；
  缺件与身份坏例得到具名未收敛且不交下一依赖包。
- **证据**：planned: `quality/evidence/build-code/P11/acceptance/index.json` 的
  `AC-ROUTE-012` 第一条 `doc` 行，落点 `AC-ROUTE-012/doc-1/`，含 `consumer-run/`；
  本包审查与独立判定另保 `quality/reviews/p11-package-artifact-review.md` 与
  `quality/evidence/build-code/P11/package-independent-assessment.md`；
  兼容读数另保 `quality/tests/p11-package-compat.output`。
- **覆盖上限**：只证本包对象、真实读取与独立性、回修与下一依赖消费；
  不证全套跨包、provider 真实处理、接收侧，也不证本 Phase 已实施。
- **停止 / 恢复**：缺任一物回 P10 原作者补，同一作者续写；身份冲突回 lead 重派合规读者；
  方向或验收要变回原决定人；不可重试外部失败保 unavailable 且不重发；
  修复本任务的合法工作继续。
- **完成**：前置（不作完成条件）：根节与 spec-maker 入口可回读，兼容命令有真实输出。
  完成条件（只写效果）：非作者独立读者照入口实读真实三物，四面结论逐处落正文，
  下一依赖包实际接下；缺件与身份坏例被点名且不交下一包；
  语义未判记 `incomplete`，判者由 lead 实施派发时具名，时点为本 Phase 交回前。

### 任务 2：全套文件另审后交原最终确认，五条判据只写一处

为什么做：各包单独可用仍可能接口互相矛盾。
原日志审不能发现未读的文件断链，第一层报告也抓不到跨包关系。
谁在什么时候用：`p11-overall-artifacts-reader`，本包审收敛后、原第七步确认之前。
真实输入：`workflows/make-decision/SKILL.md` 的根节第二小节与本次完整 `spec.md`、
  `phases/index.md`、全部 Phase 全文与上游。
交付什么：根节第二小节 `### 全套文件怎样交最终确认？` 写整体身份、index 双向核对、
  未收敛不进第七步。
  五条判据名单就地列全、只这一处：原需每条有承接、双端接口与共享事实一致、
  依赖无环无孤儿且前置是真产物、非挑易卡可首改验收、来源链不断；
  标「只核跨包、不重审所有卡正文」。
失败信号：五条判据与四条判据混写一段；整套由包审者兼任；拿第一层报告改名当整套。
不做什么：不改第一小节（任务 1）、不改普通三节（任务 3）、不碰合同（任务 4）；
  不新增第三层确认。
前置：任务 1 已交回第一小节与该文件当前字节；P10 验收 1 交回真实全套；缺件只停本任务。
怎么做：只改根节第二小节，写五条判据、整体身份（另起、未写任何包、未参加第一层）、
  index 双向核对与断链两端。
  输入是实际 spec、index 全文、作者实际保存并交回的全部 Phase 全文、
  原需与真实决定及共享定义。
  用作者原件里的实际 Phase 路径与 index 双向核对，不只从 index 自举集合；
  索引漏行、有行无全文、孤儿、重复、断锚各点实物位置；不另建清单或进度账。
  同源与外源执行角色也同批读同版完整对象，配置与失败规则沿任务 1 的唯一规则。
  它读本包同次原件，核最终原需总分母、跨包关系与真实未覆盖及变动面，
  不逐卡重做已判内容；同次原件已覆盖当前全套及五面时，
  核对复用依据后交独立读回，不因改 stage 名再开同范围周期，不把单元报告改名顶整体。
  缺全文只判已读范围，披露不能查未声明冲突，不报全套已审。
  单包缺陷回该包原作者，跨包断点回两端写主，追溯断链回材料作者；
  修后原整体审者只定向复验影响面一次，仍阻塞保未收敛与恢复。
  最后判结论的是该独立审者，主会话只转原件、不自签。
  只有声明清单时写明「不能发现未声明冲突」；未收敛不进最终确认，改判据回原决定人。
怎么验收：验收 2，本任务单独可判，回放见验收 2。
证据：见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-012。
下游（含何时停）：任务 3 在第六步引用这一层，任务 4 指回该节；
  五条判据写成第二份或整套身份放宽时停并改回唯一一处。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-2、D-3、D-4、D-5；
  FR-ROUTE-025；AC-ROUTE-012；ORACLE-P3-REVIEW-CONTRACT。
  规划侧整套审归 P12/T002，N-016 归 P13。
- **输入**：见 prose「前置」与「真实输入」；G-2 文档无新行为。
  consumer 是整套审者、原最终确认主持者与根节后写者；P12 只消费根节，不消费本条结论；
  首改前交，缺件回各原 owner。
- **文件 / 符号**：`workflows/make-decision/SKILL.md`；
  符号是第二小节标题「全套文件怎样交最终确认？」；N/A — 非代码方法文字；owner 见共用行。
- **动作**：见 prose「怎么做」；只改第二小节、只加文字，不动第一小节与普通含义。
- **使用场景**：`p11-overall-artifacts-reader`｜本包审收敛后、原第七步确认之前｜
  `workflows/make-decision/SKILL.md` 的根节第二小节与完整 `spec.md`、`phases/index.md`、
  全部 Phase 全文｜看到五条判据与另起身份写在一处，据此交出独立结论｜
  不重审所有 Phase 正文、不替原确认。
- **输出 / 失败**：见 prose「交付什么」「失败信号」；五条判据各有落点，断链指两端。
- **边界 / 禁止改动**：见 prose「不做什么」与「每个文件由谁改」的禁止改动
  （不改第一小节、normal、合同、受保护路径、schema、现 tests、planning 与 small）。
- **依赖**：T001
- **测试层级 / 技能**：同共用行。
- **场景 / 夹具或服务**：正例是同一批真实全套；反向用例五类：
  删一行 index、改一端接口、造环、造孤儿、让包审者兼整套审。
- **RED/GREEN 门禁命令**：node
  /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs
  run tests/contract/make-decision-flows.test.mjs
  -t 'normal: every numbered step'
- **预期退出码**：既有客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；
  并须在输出里看到具名用例行
  `✔ … normal: every numbered step has a result and a next-step condition`。零命中按「没跑」记。
  现有红逐因披露，细则同任务 1。
- **这条命令不是本任务的目标门禁**：该用例断言的是 normal 三档步块的
  「产物／进入下一步条件」两句话仍在，本任务只改根文件第二小节，它读不到。
  本任务要证的是跨包五面，由验收 2 的独立回放判；命令只作兼容回归。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT。
  断言：全套断链审查拒绝将未收敛接口交原最终确认；
  只拿 detail 或第一层原件改名、漏全文、双端接口冲突未处置仍进最终确认，判全套未成立。
- **RED 证据**：N/A — 理由：G-2 纯文档无新增运行行为，不修改执行逻辑。
  风险为最终确认组织者误把第一层报告改名当成全套审，遗漏跨包接口断链。
  客观替代为同一命令重放与独立全套方法文档审查，实读全套 spec、index、Phase
  与相关共享全文；判据看断链是否指到两端；替代未执行。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT。
  独立整体审者实读完整对象与源，五面跨包可复读，接口负例点两端并回原作者同上下文修
  与原审窄复验；与 detail 原件分开、未收敛不进原确认，不按报告数量或退出码判。
- **证据**：planned: `quality/evidence/build-code/P11/acceptance/index.json` 的
  `AC-ROUTE-012` 第二条 `doc` 行，落点 `AC-ROUTE-012/doc-2/`，含 `consumer-run/`；
  全套审查与独立判定另保 `quality/reviews/p11-overall-artifact-review.md` 与
  `quality/evidence/build-code/P11/overall-independent-assessment.md`；
  日志 detail 原件另保 `quality/reviews/p11-detail-original-ref.md`，只指原件不复制；
  兼容读数另保 `quality/tests/p11-overall-compat.output`。
- **覆盖上限**：只证本套业务文件跨包判断及原确认续步，不替代第一层内容审、
  真实 provider 接收、产品实现效果；P12 规划对象不在本卡代判。
- **停止 / 恢复**：单包问题回该包原作者，跨包问题回两端写主；
  方向或验收变化回原决定人，写主冲突交 lead；
  原整体审者只定向核一次，仍阻塞保未收敛与具名 owner 与恢复，不开始原最终确认。
- **完成**：前置（不作完成条件）：根节与命令原输出可回读。
  完成条件（只写效果）：未写任包且未审第一层的执行单元核真实五面对象、
  断链负例与原作者处置与窄复验、日志 detail 分离与最终确认续步；
  未执行记 `incomplete`，具名判者由 lead 实施派发时安排，本 Phase 交回前判断。

### 任务 3：普通第五、六、七步分开两层对象与续步，原确认看到正确对象

为什么做：现在第五步只保存三物，第六步只写「沿 wh-review detail 轨做细节审」，
第七步只写一次确认。续步里不把 detail、本包、整套分开，
执行者仍会拿 detail 绿报告当文件审通过。
谁在什么时候用：`p11-normal-flow-operator`，第五步保存、第六步派审、第七步取确认时。
真实输入：`workflows/make-decision/flows/normal/SKILL.md` 的第 5、6、7 节当前字节，
  与 P10 验收 1 交回的真实三物。
交付什么：第五步三物保存后接本包审与根节第一小节；
第六步把 detail 与整体文件审的对象、结论分开写，同批可派但原件与结论分开；
第七步展示两层原件后取原一次确认。
失败信号：三步仍是一段话；第六步两种对象混成一份；第七步展示的对象与两层原件对不上。
不做什么：不改步骤编号与两份 `steps.json`、不改第七步确认语义、
  不新增第三确认、不改根节判据与合同。
前置：任务 1 与 2 交回的根节当前字节，P10 写主交回 normal 当前字节；缺件只停本任务。
怎么做：只改第 5、6、7 三节，只在既有节内加对象、续步与停手句，不新增节、不改步骤号。
  插入点按当前真实字节定位，不用「三物保存后」这句话——normal 第 5 步正文里没有这个词
  （2026-12-02 实读：第 5 节只有 `**产物**`「spec…1–2 个 Phase 与纯指针 phases/index.md」与
  `**进入下一步条件**` 两段）。所以本任务写在第 5 节 `**产物**` 段末，
  紧跟「1–2 个 Phase 与纯指针 phases/index.md」那句之后再起一句，
  并在 `**进入下一步条件**` 段首补「本包已审且未被退回」；
  两处都不动 `**读取**`、`**分类**`、`**十维核对**`、`**分支与续步**` 四段原文。
  第五步加对该 spec-maker 节与根节第一小节本包审的真实调用；
  同一 spec-maker 实例接回原发现；保原 spec-clarify 读取、三类歧义、
  十维核对及真实回复续步语义；保 P10 的第四步启动与第五步续同一实例，
  不再另调 decision-maker 收敛。
  第五步「进入下一步条件」明确消费本包真实结果，未收敛不得启动下一包或先落其文件；
  最后一包同样先审再进第六步。
  第六步在产物段补全套关联核的真实消费，与现 detail 可并行。
  第六步 `**进入下一步条件**` 里那句「不增加逐模块审」**必须就地收窄**，
  写成「不新增逐模块的方案卡重审；每包业务文件的文件审仍按第五步派」。
  这不是「保原语义」：原句字面上就是拦住逐包审，留着不动会让执行者读到两句相反的指令
  （第五步要求每包必审、第六步禁止逐包审）。因为它是既有冻结句，
  这处收窄要由原决定人在改前确认一次，确认原件随本任务交回；未确认前不落笔。
  第五步没有这句，只补一句「本包已审且未被退回」即可。
  第六步正文及「进入下一步条件」显式区分：detail 读完整 decision-log，
  不以业务文件冒日志对象；整体核读真实全套，两者原结论与处置都消费，
  无未处置阻塞才进原第七步。
  **D-5 的「草稿与核对」也要有落点**：工作包十二 D-5 的全流程是
  「…→整体审→**草稿与核对**→最终确认→收口」，本卡原稿漏了这一段。
  现字节里它对应 normal 第 10 步 `reflect-and-handoff` 的「按 spec-analyze 对照真实原件与缺口」
  与第 7 步前的确认准备；本任务在第 6 步进入条件里补一句
  「草稿与核对按第 10 步原有动作执行，其结论与两层原件一并交第七步确认主持者」，
  只加这一句指针，不新写核对方法、不改第 10 步。
  （2026-12-03 执行勘误：该句按 OCR 审查 P11-REV-01 与 `spec.md` 的「整体审→草稿与核对→最终确认」顺序改为
  「第 7 步前按 `skills/spec-analyze/SKILL.md` 原方法核对，实施后第 10 步照原样」；
  原句指到第 10 步，而第 10 步在第 7 步之后，结论交不回第七步。原件 `quality/evidence/build-code/P11/findings.md`。）
  detail 保可选草案原语义；本包或全套文件审不能代该对象，detail 原件也不能代两个文件对象。
  第六步结束时分别读取 detail 与整体文件审的原结论和处置。
  未处置阻塞不得进入第七步原最终确认，不移动、重建或取消确认。
  provider 不可用保原失败与覆盖，不假通过，也不为此冻结合法修复。
  不得新增 step、确认点、阶段事实行或完成证据槽。
怎么验收：验收 3，本任务单独可判，回放见验收 3；真答取不到只记 `incomplete`，不伪造。
证据：见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-012。
下游（含何时停）：原最终确认主持者与下一依赖包消费这两层结论；
  P12 只消费根节与合同，不消费普通续步结论。
  第六步仍写成一件事或第七步展示错对象时停该步回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-1、D-2、D-4、D-5；FR-ROUTE-025；
  AC-ROUTE-012；ORACLE-P3-REVIEW-CONTRACT。
- **输入**：见 prose「前置」与「真实输入」；G-2 文档无新行为。
  consumer 是普通执行者、原最终确认主持者与下一依赖包；P12 只消费根节与合同，
  不消费普通续步结论；首改前交，缺件回各原 owner。
- **文件 / 符号**：`workflows/make-decision/flows/normal/SKILL.md`；
  符号是三节标题 5. write-light-materials、6. detail-review、7. approve-solution；
  N/A — 非代码方法文字；owner 见共用行。
- **动作**：见 prose「怎么做」；只改这三节、只在既有节内加句，不新增节、不改步骤号
  与两份 `steps.json`。
- **使用场景**：`p11-normal-flow-operator`｜第五步保存三物、第六步派审、第七步取确认时｜
  `workflows/make-decision/flows/normal/SKILL.md` 的第 5 至 7 节当前字节与
  P10 验收 1 交回的真实三物｜
  看到第五步接本包审、第六步两对象分开读、未收敛不进第七步｜
  不改步骤号与确认语义、不碰 `steps.json`。
- **输出 / 失败**：见 prose「交付什么」「失败信号」；两层结论不互相冒名。
- **边界 / 禁止改动**：见 prose「不做什么」与「每个文件由谁改」的禁止改动
  （含两份 `steps.json`、`runtime/`、材料矩阵、现 tests 与 small）。
- **依赖**：T001、T002
- **测试层级 / 技能**：同共用行。
- **场景 / 夹具或服务**：正例是按 5→6→7 走完一次真实普通链；反向用例四类：
  拿 detail 结论当文件审、未收敛仍进第七步、第六步只读一个对象、第七步展示错对象。
- **RED/GREEN 门禁命令**：node
  /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs
  run tests/contract/make-decision-flows.test.mjs
  -t 'normal: every numbered step'
- **预期退出码**：既有客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；
  具名用例行须出现，零命中按「没跑」记。现有红逐因披露，细则同任务 1。
- **这条命令不是本任务的目标门禁**：它断言「每步有产物与进入条件」仍成立，
  **不断言第 5、6 步区分了 detail 与文件审两对象**；本任务要证的是对象分离，
  而现有用例里没有这条断言。本任务的语义正反结果只由验收 3 的独立执行者回放判。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT。
  断言：第五步未收敛不得启动下一包或先落其文件；
  第六步 detail 与整体结论必须分开读，未处置阻塞不得进第七步；
  第七步展示的对象与两层原件对不上时必须拒绝确认。
- **RED 证据**：N/A — 理由：G-2 纯文档无新增运行行为，不修改执行逻辑。
  风险为普通执行者误把 detail 绿报告当成两层文件审通过。
  客观替代为同一命令复放与独立执行者按 5→6→7 真走一次的文档审查；
  判据看未收敛不进第七步、两对象结论分开；替代未执行。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT。
  执行者按改后方法走完 5→6→7：第五步接本包审、第六步两对象分开、
  第七步只据两层原件确认；反向行为被点名。
- **证据**：planned: `quality/evidence/build-code/P11/acceptance/index.json` 的
  `AC-ROUTE-012` `flow` 行，落点 `AC-ROUTE-012/flow-3/`，含 `consumer-run/`；
  兼容读数另保 `quality/tests/p11-normal-flow-compat.output`。
- **覆盖上限**：只证三步对象与续步可被执行者照做，不证两层判据、合同边界与真答已取到。
- **停止 / 恢复**：第六步两对象混写时停该步回本卡写主拆开；第七步展示错对象时改指两层原件；
  真答未取到只记 `incomplete` 与 owner；步骤选择不符回原 flow owner。
- **完成**：前置（不作完成条件）：三节正文与命令原输出可回读。
  完成条件（只写效果）：执行者按改后方法走完 5→6→7，两层结论对象不同且被主持者接下；
  语义未判记 `incomplete`，不伪造答复。

### 任务 4：合同把 detail 与文件审的对象边界写清，两个 caller 不互相冒名

为什么做：合同现在只写 detail 要哪些材料、五问怎么问。
不点出对象边界，detail caller 会以为可选草案等于文件审已读全文，
文件审者也会拿 detail 结论冒文件审结论。
谁在什么时候用：`p11-file-review-caller` 与 `p11-detail-caller`，
  各派一次、选材料前判断「算不算文件审」的那一刻。
真实输入：`skills/wh-review/contracts/make-decision.md` 与
  根节 `workflows/make-decision/SKILL.md` 的当前字节。
交付什么：合同「业务文件审与 detail 怎样分开？」小节写清三件事：
  一是 detail 读完整日志与真答，可选草案只作补充；
  二是文件审读规格本包增量、Phase 全文、index 与根节判据；
  三是结论不能互相冒名。同时保完整日志必填与原五问，不复制 provider 问句。
失败信号：合同仍只写 detail，或把文件审写成 detail 的可选附件。
不做什么：不改根节两小节与 normal 步骤；不改 provider 问句、五问、材料矩阵；
  不捏新轨、不新增 schema。
前置：任务 2 交回的根节当前字节；P10 交回 spec-maker 当前字节；缺件只停本任务。
怎么做：只改边界小节，只加指针与边界句：两路对象各一行、结论不能互替、
  落点由根节规定、装得下不等于已读。保完整日志必填与原五问原文。
  边界句明确：普通的实际规格增量、实施计划与索引和全套文件分别审，
  对象、身份与处置取根节 `business-document-review`；
  两路同批及同次原件复用沿同一方法。
  带真实 `unit=spec-maker` 的 detail 是现整包合同；
  普通 stage 日志 detail 是另一对象，不能只看同名枚举互相顶替。
  不新增 wh-review 面、provider 轨、可信 route、宿主策略或运行时字段。
  保 direction 揭示顺序、detail 完整日志、可选规格与验收草案、现 lens 和失败语义。
  `draft_spec_or_acceptance` 是逻辑草案槽，不按物理文件数判合法性；
  `draft_variant` 不是现字段；顶层未知 key 不能借缺 key 随意造。
  顶层 ref 只解析一个完整原值；嵌套 ref 不递归，不能冒正文已送达；
  可选映射只辅助片段定位，不暗改成上游全文包。
  spec-maker 整包已有合法载体，本阶段只消费，不重复登记或重发同 scope。
  其他整体对象没有合法完整载体时，交原合同维护者补 producer 与 consumer 与投递，
  保该面未覆盖；不从局部已注册推所有整体入口或未来业务已经实现。
怎么验收：验收 4，本任务单独可判，回放见验收 4。
证据：见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-012。
下游（含何时停）：原 detail caller 与两层文件审者按此派发，P12 在其上补规划对象；
  合同仍只写 detail 时停并回本卡写主补边界。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-3、D-4、D-5；FR-ROUTE-025；
  AC-ROUTE-012；ORACLE-P3-REVIEW-CONTRACT。
- **输入**：见 prose「前置」与「真实输入」；G-2 文档无新行为。
  consumer 是原 detail caller 与两层文件审者；首改前交，缺件回原 owner。
- **文件 / 符号**：`skills/wh-review/contracts/make-decision.md`；
  符号是边界小节 business-document-boundary 与既有 detail 核对节；
  N/A — 非代码方法文字；owner 见共用行。
- **动作**：见 prose「怎么做」；只改边界小节，只加边界句与指针，
  保原五问与完整日志必填逐字不动。
- **使用场景**：`p11-file-review-caller` 与 `p11-detail-caller`｜按合同各派一次、
  选材料前判断「算不算文件审」的那一刻｜
  `skills/wh-review/contracts/make-decision.md` 与根节当前字节｜
  看到两路对象与落点写清，只派自己那一路｜不改 provider 问句、不新增审查轨。
- **输出 / 失败**：见 prose「交付什么」「失败信号」；两路结论不能互替。
- **边界 / 禁止改动**：见 prose「不做什么」与「每个文件由谁改」的禁止改动
  （含 provider 问句与五问原文、材料矩阵、`runtime/`、现 tests 与 small）。
- **依赖**：T002
- **测试层级 / 技能**：同共用行。
- **场景 / 夹具或服务**：正例是同一批真实全件与完整 `decision-log.md`；反向用例三类：
  把可选草案当文件审已读全文、拿文件审结论替 detail 答复、把两路写成一份报告。
- **RED/GREEN 门禁命令**：node
  /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs
  run tests/contract/wh-review-detail-incomplete.test.mjs
  tests/contract/ui-stage-review.test.mjs
- **预期退出码**：既有客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；
  2026-12-02 实测 `24 passed`。现有红逐因披露，细则同任务 1。
- **这条命令不是本任务的目标门禁**：`wh-review-detail-incomplete` 断的是 detail 缺料的错误码；
  `ui-stage-review` 的 `checkContract` 只核「detail 设计镜头四词 + direction 段与 `998614bd` 基线逐字相同」，
  **一个字都不读 `business-document-boundary`**（`grep -rln "business-document" tests/` 实测 0 命中）。
  所以合同小节写错、写漏、写成 detail 的附件，这条命令照样全绿。
  本任务要证的是两路 caller 各拿自己对象，由验收 4 的独立回放判；命令只作兼容回归。
- **RED 目标失败**：ORACLE-P3-REVIEW-CONTRACT。
  断言：合同里两路对象必须各写一行，结论必须拒绝互相冒名，
  可选草案不得充当文件审已读全文；普通 stage 日志 detail 不得冒整包结论。
- **RED 证据**：N/A — 理由：G-2 纯文档无新增运行行为，不修改执行逻辑。
  风险为两个 caller 误把彼此对象当成自己那路，detail caller 拿到文件审的对象。
  客观替代为独立复放两个 caller 各按合同派一次的文档审查；
  判据看各读出自己那路的对象与落点；替代未执行。
- **GREEN 判定器**：ORACLE-P3-REVIEW-CONTRACT。
  两个 caller 各读出自己那路的对象与落点、混成一路时被点名，
  原 detail caller 按合同实际派发；判定口径见「怎么验证？」首段。
- **证据**：planned: `quality/evidence/build-code/P11/acceptance/index.json` 的
  `AC-ROUTE-012` 第四条 `doc` 行，落点 `AC-ROUTE-012/doc-4/`，含 `consumer-run/`；
  合同边界独立审查另保 `quality/reviews/p11-contract-boundary-review.md`。
- **覆盖上限**：只证合同层对象边界可读，不证两层判据、普通续步与 provider 行为。
- **停止 / 恢复**：合同仍只写 detail 时补边界；五问或完整日志必填被改动时回原 owner；
  两路写成一份报告时拆回两段。
- **完成**：前置（不作完成条件）：合同与命令原输出可读回。
  完成条件（只写效果）：两个 caller 各派一次、各读出自己那路的对象与落点，
  两路下游都接住；语义未判记 `incomplete`。


## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，拿改完的方法或合同与
P10 交回的真实普通件，按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场；口径同「怎么验证？」首段。
四次回放各出各的原件：本包、整套、普通续步、合同边界各一次，互不代替；
旧分节与日志 detail 的原件也另读原对象。
四次的共性固定如下，各条只写自己的差异（下面六件与反查键按
`skills/spec-plan/templates/phase-template.md#这一-phase-怎么验收` 与
`tools/cli/check-phase-acceptance.mjs --phase` 的实际要求写）：

先统一两个词，后面四条都用这两个定义，不再各自发挥：
- **`use.json` 的「中断点」**：这次回放**没走完**的那一步。写法是一个对象
  `{"step":"<第几步或哪个动作>","blocked_by":"<缺哪件物>","owner":"<谁补>"}`。
  `中断点` 为**空数组** `[]` 才算走到底。**预期拒绝与真实待答不算中断点**：
  负例被正确拒绝记在 `negative_hits`，待答记在 `pending_answers`，两者都从 `[]` 里排除。
- **「下游接受」**：不只是「看过了」。要写清三件：谁（具名角色 id）、
  拿这条结论做了什么具体动作、产物落在哪个路径。
  只写「已接受」「确认无误」按没接受记。
本卡 acceptance 索引统一在 `quality/evidence/build-code/P11/` 的
`acceptance/index.json`，同一 AC 每次回放一行；
同类证据按件名分目录，四次回放落同一索引。
旧 review、assessment 与 method-comparison 原件仍在
`quality/evidence/build-code/P11/`，是历史路径，不搬家。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处；skill 与 MD 类证据必须有 `consumer-run/`，
没有他做出来的东西不算证据。
四次都由同一个 `p11-outcome-judge` 判，互不可见，只读原件；
四次同证 N-015、FR-ROUTE-025、AC-ROUTE-012。
四次的时点都是「本阶段最后变更落盘后」，角色都没写本卡、没参与对应任务的实施。
「根本没做」长什么样：只写审查说明、只交 detail 的空发现、没打开真实三物或没派文件审；
即使命令退 0、地图与索引标题都在，仍判对应层没发生。
两条反假绿线：命令退 0 但输出为空即停；拿旧一轮证据顶这一轮即停。
第三条（本卡新增）：带 pattern 的命令即使退 0 也要核具名用例行，
命中他题或零命中即停，见「假绿门禁怎么处理的？」。

「不是六件写齐」说的是**六件不构成通过**，不是说可以不写六件。两条分开记：
- **形状**：四条验收各小节按六件写全（怎么验／测试数据从哪来／怎样算通过／证据是哪一份／谁判／什么条件停手）。
  `node tools/cli/check-phase-acceptance.mjs --phase=<本卡>` 只认这个形状；
  六件缺一件它就报该条不通过。**实测**：本卡改前改后都是 `4 rows; 0 failed`，
  说明形状本来就在——这条命令从来不是本卡的问题所在，别拿它当通过证据。
- **反查键**：四条小节末各有一行 `- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-012`。
  `check-phase-acceptance` **不查这一行**（实测该脚本里 `证明哪几条需求` 命中 0），
  查它的是 `skills/spec-plan/templates/phase-template.md` 的「Phase 完成判据」第 ④ 条「需求反查无断链」。
  本卡改前这一行命中 0 次，即模板口径下四条反查全断，本次逐条补上。
  这两件都不是通过判据；通过只由四条各自的「怎样算通过」判。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是四处 `.md` 文件，仓库根无 `apps/` 目录（`ls -d apps` 退出 1，2026-12-02 实读），
依据是全局非 UI 判断。

<a id="ac-route-012-package-replay"></a>

### 验收 1：AC-ROUTE-012 本包真实三物被独立读者审过一次，下一依赖包据此开工

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P12 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p11-package-files-reader` 没写本卡、没参与任务 1 实施，也没写被审这一包。
  他只拿改完的 `workflows/make-decision/SKILL.md`、`skills/wh-review/SKILL.md` 当前字节、
  P10 交回的 spec-maker 当前字节（路径 skills/spec-maker/SKILL.md，本卡实施时由 P10 创建），
  加 P10 验收 1 交回的真实规格本包增量、Phase 全文、索引本包行与相关上游，
  实际做一次本包审并写下结论。
  这次回放是新做一次审，不复用产品路径的单元审原件；复用规则只适用于实施后的真实业务。
- **测试数据从哪来**：P10 验收 1 的 `p10-after-reader` 交回的真实规格、
  独立 Phase 与唯一索引原字节；原件目录
  `quality/evidence/build-code/P10/acceptance/AC-ROUTE-011/doc-1/`；
  引用与 sha256 由测试者写进 `AC-ROUTE-012/doc-1/` 的本次使用记录。
  坏例只在他自己的同进程 scratch 里对副本做单点变体：
  缺 Phase、缺本包 AC、删 index 行、换假路径、只给包卡；
  复杂材料被套两层也判不通过，应在原第 10 步 detail 停住。
- **怎样算通过**：三件事同时成立。
  ①**正例走到底**：`AC-ROUTE-012/doc-1/use.json` 的「中断点」为空数组 `[]`，
  按任务 1 的四条判据逐条给结论，每条都指到具体正文或索引行。
  ②**负例各被点名**：六个坏例（缺 Phase、缺本包 AC、删 index 行、换假路径、只给包卡、
  复杂材料被套两层）逐个记进 `use.json` 的 `negative_hits`，
  每个写明「被拒绝在哪一条判据上」；有一个没被拒就本条不通过。
  ③**原作修过一轮**：发现回原作者（P10 的 spec-maker 写主）后，
  原审者只对受影响面**窄复验一次**；`use.json` 的 `author_fix` 记原作者改了什么、
  `narrow_reverify` 记复验了哪一面、结果如何。缺这段或没复验，本条不通过。
  下游接受：同目录 `consumer-run/` 里写清下游是谁、拿这条结论做了什么、产物落在哪；
  被下游接受才算通过，做得出但被退回算不通过。
  有真实第二包时下游是 `p11-next-package-reader`，产物是 `next-package-plan.md`；
  没有时由 `p11-final-confirmer` 核全包交回，产物是 `final-handoff.md`，不假造包数。
  **这两个文件名按实际分支择一**，`证据是哪一份` 两行都列，不预设哪一种。
  指定合同命令退 0 只作前置（且那三条命令读不到本任务改的字节，见「假绿门禁怎么处理的？」）。
- **根本没做**：只拿包卡或日志结论、没打开真实三物；使用记录里没有三物的实际读取行。
- **证据是哪一份**：落点 `quality/evidence/build-code/P11/acceptance/AC-ROUTE-012/doc-1/`，
  含 `consumer-run/`；使用记录是该目录下 `use.json`；
  下游产物按实际分支是 `consumer-run/next-package-plan.md`（有第二包）
  或 `consumer-run/final-handoff.md`（没有第二包）。
- **谁判**：`p11-outcome-judge`（见本节首段），只读上述原件与两处方法正文，
  判这份证据能否证明本包那一层需求被实现。
- **什么条件停手**：做不完或指不到具体正文时停该处方法改动，回本卡写主补对象；
  缺真实普通件回 P10 验收 1 的原件提供者；下游退回则该条记不通过。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-012

### 验收 2：AC-ROUTE-012 全套真实关系被另一个独立读者另审一次，原最终确认据此继续

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P12 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p11-overall-artifacts-reader` 没写任何一包，也没参加验收 1 那一层。
  他只拿改完的 `workflows/make-decision/SKILL.md` 当前字节，
  实读完整规格、索引全文、全部 Phase 全文与相关共享定义，
  **加原需与已答决定全文**（`intent_translation` 的 N-015 四槽与
  `source_refs` 的 decision-log 工作包 12 D-1 至 D-6）；没有这两件，
  五条判据的第 1 条「原需每条有承接」与第 5 条「来源链不断」判不了。
  按五条判据做一次整套审，处置交原第七步确认的主持者。
- **测试数据从哪来**：**至少两个包的真实供件**，不是同一包的同一份字节。
  具体三件：①规格全文与索引全文；②两个以上 Phase 的完整全文（`phase_authorities` 形状）；
  ③这两个包各自的已收敛本包审原件（验收 1 那一轮或 P10 交回的真件）。
  两个包之间要有**一对真实供收接口**（前一包的产物是后一包的输入），
  且这一对被正常审过一次，再在受控副本里把它改坏造断链。
  另加原需与已答决定全文（`intent_translation` 与 `source_refs` 里给），
  否则五条判据的第 1 条「原需每条有承接」与第 5 条「来源链不断」无从判。
  验收 1 的 doc-1 原件只读引用、不复制改名。
  整套坏例只在受控副本里删一行索引、改一端接口、造环或孤儿；独立预期来自原需与实际接口原值。
  **只有一包时本条只能记 `incomplete`，不能记通过**——
  单包下「全套」与「本包」是同一份字节，跨包五面会空转，
  这正是卡自己写的「不能把同一份整包审两次改名」。
- **怎样算通过**：三件事同时成立。
  ①**正例走到底**：`AC-ROUTE-012/doc-2/use.json` 的「中断点」为空数组 `[]`，
  五条判据结论各指到**至少两个包**的具体跨包位置；只在一个包里转的不算。
  ②**断链指到两端**：`negative_hits` 逐条记四个坏例（删索引行、改一端接口、造环、造孤儿），
  每条都点名**供端与收端两个位置**与实际写主；只指一端的按没发现记。
  ③**原作修过一轮**：跨包断点回两端写主同上下文修，原整体审者只定向复验影响面一次，
  `use.json` 的 `author_fix` 与 `narrow_reverify` 各记一段；缺这段本条不通过。
  未收敛不进入原第七步确认，被下游接受才算通过。
  同目录的下游接受记录写清 `p11-final-confirmer` 与原最终确认组织者各拿这条结论做了什么、
  产物落在哪里；P12 只消费根节与合同，不在本条接受记录里。
- **根本没做**：只拿第一层报告改名、没读完整全套；断链两端读不到。
- **证据是哪一份**：本套这一行落点 `AC-ROUTE-012/doc-2/`，含 `consumer-run/`；
  使用记录是 `AC-ROUTE-012/doc-2/use.json`，下游产物是
  `AC-ROUTE-012/doc-2/consumer-run/final-confirmation.md`。
- **谁判**：`p11-outcome-judge`（见本节首段），只读原件，
  判这份证据能否证明整套那一层需求被实现。
- **什么条件停手**：缺任一全文、断链指不到两端或角色重叠时，只停整套与确认这一面；
  回相关两包原写主或原派发者恢复；方向或判据变化交原决定人，不重做已适用的独立结论。
  该层外源按真终态记：取得就写实际 provider 与模型，未取得就保错误码与恢复条件，
  不把同源结论写成两路完成。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-012

### 验收 3：AC-ROUTE-012 普通执行者照第五、六、七步做，两层对象不混

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P12 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p11-normal-flow-operator` 是普通路线第五到七步的执行者，没写本卡、
  没参与任务 3 实施。他只拿
  `workflows/make-decision/flows/normal/SKILL.md`、根节
  `workflows/make-decision/SKILL.md` 的当前字节、
  P10 交回的 spec-maker 当前字节（路径 skills/spec-maker/SKILL.md），
  与 P10 验收 1 交回的真实三物；
  按第五步保存并派本包审，按第六步把 detail 结论与整套审结论分成两份原件，
  按第七步把两层原件与风险交给原一次确认的主持者。
- **测试数据从哪来**：真实规格、Phase、索引原字节，引用与 sha256 由他写进本次使用记录。
  反向用例是只拿 detail 结论去当文件审结论，以及在本包未收敛时推进下一依赖包，
  两种都必须让他停手并指到具体正文。
- **怎样算通过**：`AC-ROUTE-012/flow-3/use.json` 的「中断点」为空数组 `[]`，
  三步各自的输入与产物能逐一读出。
  **真实待答不算中断点**：把待答记进 `pending_answers`（谁答、问的是什么、卡在哪一步），
  它与 `[]` 并存；但拿「待答」当跳过第六步对象分离的借口不算，
  三步该做出来的原件一件都不能少。不伪造答复。
  同目录的下游接受记录由 `p11-final-confirmer` 写清它据此在原第七步展示了哪些对象、
  答复取到或仍待答；拿 detail 冒文件审、或未收敛仍推进时该条不通过。
- **根本没做**：只读方法、没按 5→6→7 走；三份原件没有逐步产出。
- **证据是哪一份**：本行落点 `AC-ROUTE-012/flow-3/`，含 `consumer-run/`；
  使用记录是 `AC-ROUTE-012/flow-3/use.json`，下游产物是
  `AC-ROUTE-012/flow-3/consumer-run/confirmation-input.md`。
- **谁判**：`p11-outcome-judge`（见本节首段），只读原件与 normal 三节正文。
- **什么条件停手**：第六步仍写成一件事、或第七步展示错对象时停该步改动回本卡写主；
  真答未取到只记 `incomplete` 与 owner，不写成通过；两条反假绿线同本节首段。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-012

### 验收 4：AC-ROUTE-012 合同把 detail 与文件审分开，两个 caller 各拿到自己的对象

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P12 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p11-file-review-caller` 与 `p11-detail-caller` 各派一次，
  两人都没写本卡、没参与任务 4 实施。
  两人各拿 `skills/wh-review/contracts/make-decision.md` 与根节
  `workflows/make-decision/SKILL.md` 的当前字节；
  先说出自己那一路读哪份材料、结论落在哪、哪些不是自己的对象，再按这个判断实际派一次；
  两路各派一次，不许只派一路。
- **测试数据从哪来**：合同与根节的当前字节；真实三物与完整 `decision-log.md`
  作两路各自的真实材料。反向用例是把 detail 的可选草案当文件审已读全文，
  以及拿文件审结论替 detail 答复。
- **怎样算通过**：三件事同时成立。
  ①**两路各派一次**：`AC-ROUTE-012/doc-4/use.json` 同时记两路，两路「中断点」都是 `[]`，
  且每路都能读出自己的对象与落点。
  ②**负例各被点名**：`negative_hits` 记三类（把 detail 的可选草案当文件审已读全文、
  拿文件审结论替 detail 答复、把两路写成一份报告），每类写明被哪一句合同边界挡住；
  只记「混用会出错」但指不到合同具体那句，按没发现记。
  ③**合同被改坏时被判出**：实施者或原 owner 在受控副本里删掉边界小节其中一句，
  两个 caller 之一必须停手并点名缺哪一句；说不出就本条不通过。
  两路混成一路或只派一路时该条不通过。
  同目录两份下游记录各写清一路：`file-review-dispatch.md` 记文件审材料，
  `detail-dispatch.md` 记 detail 材料，都与合同写的一致。
- **根本没做**：只写合同摘要、没实际派两路；两份派发记录缺一份。
- **证据是哪一份**：本行落点 `AC-ROUTE-012/doc-4/`，含 `consumer-run/`；
  使用记录是 `AC-ROUTE-012/doc-4/use.json`，下游产物是
  `AC-ROUTE-012/doc-4/consumer-run/file-review-dispatch.md` 与
  `AC-ROUTE-012/doc-4/consumer-run/detail-dispatch.md`。
- **谁判**：`p11-outcome-judge`（见本节首段），只读原件与合同小节正文。
- **什么条件停手**：合同仍只写 detail 时停并回本卡写主补边界；
  五问或完整日志必填被改动时回原 owner；两路写成一份报告时拆回两段。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-012

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡，测试计划独立自派并已读回原件；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，
  原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行，
  共享根节与合同小节要与 P10、P12 实际字节对齐。
  P10 交回后，本卡实施可与 P3 的只读复核并行，只共用只读真件，写集不重叠。
  任务 1 与任务 2 同写一份根文件的不同小节，串行；任务 3、4 各改一组文件，可与只读复核并行。
- **未来两层怎么派**：本包与整套均由产物作者按
  `skills/wh-review/SKILL.md#author-review-dispatch` 同批发给独立同源角色
  与外源 bundle，互不读对方或其它 provider 的发现。
  预算只读 `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不在本卡重抄人数或 provider 上限。
  **但 D-3 的「异源至多一人」是本需求自己的上限，不被通用预算覆盖**：
  内核 R1 说「provider 数随真实配置、不按二级执行角色数裁剪」，
  那是说一次 bundle 内可并多个 provider；D-3 说的是**二级执行角色**只一个。
  两者不冲突，但执行者容易读混。所以本层写死：
  **同源角色一个、外源 bundle 角色一个**；bundle 内 provider 数随配置，
  provider 的结果按 R8 归并成「这一路」的结论，**不报成 N 份独立审查**。
  外源入口实际跑了几路 provider 如实列在审查记录里，但不改「异源至多一人」这条。
- **超过预算写理由**：若某包因真实变更需要重开一轮，由 lead 按内核 R1 判并写理由与
  原 owner；本卡不设全仓轮次上限。
- **审查轮次**：四次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；
  修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **不设硬门**：不设数字派发预算、3KB、文件数、时长或重复次数硬门；
  缺质量不冻合法修复，方向或验收变化仍交原决定人。

### 普通文件审的合法外源入口在哪？

**结论（2026-12-02 实跑更正）**：外源一路**现在就能派**，不需要等任何人交回登记。
`runtime/review/stage-materials.json:729` 的 `spec-maker` 块已注册在 `make-decision`、`track=detail`，
该地的可信路由 `initial` 是 kimi/pro、antigravity/medium、codex/medium、antigravity/sonnet；
本次用一份探针请求真派过一次，四路各回真实终态（kimi/pro、antigravity/medium、codex/medium
completed，antigravity/sonnet `PROVIDER_HEALTH_FAILED`），
原件在任务根 `quality/tests/2026-12-02-045-bp-p11-specmaker-entry-probe.stdout.json`。

旧版本卡把「`source_bundle` 是 `none`」读成「没有外源入口」，这是错读：
`source_bundle` 的取值在 `review-materials.mjs` 与 `simple-review-runner.mjs` 里只用于区分
`diff`（代码面，走 run-phase 的既有代码审查 owner）与其它；`none` 表示这面没有 diff 取源包，
**不表示没有 provider 路由**。文档 unit 的四条全部走 `unit_material` 内联，与 `source_bundle` 无关。

仍然欠的是**另起一个文档专用审查面的登记**（`unit=spec-maker` 借用的是「整包计划」这一面的语义）。
本卡不建它：四处文字不改 allowlist、不加轨、不新增 surface。
若将来确要专用面，owner 是本卡原审查接线 owner，与 P10、P12 同步，
须交回真实 caller、注册 stage、材料边界与合法入口；例外只能由 lead 书面授权。

可执行口径：
- 两层都要真派外源一路（一个 bundle 角色，内含该 stage 配置的全部 provider 并行）；
  未取得终态时保实际错误与恢复条件，记 unavailable 或未覆盖，**不写成「已审过」**。
- 旧 task-maker 只覆盖 build-prd 任务节，spec-prd 只覆盖完整 PRD，phase-maker 只覆盖 Phase 卡，
  三者不能互相冒名，也不能用 detail 的绿报告替文件审。
- 同源一路照旧走 `openTask.appendRecord` 存普通报告，`dir` 为 `quality/reviews`。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P3、P10
- **消费者**：P12规划文件审、普通下一依赖包作者、原最终确认组织者与P19最终汇合
- **gate_cmd**：node
  /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs
  run tests/contract/make-decision-flows.test.mjs -t 'normal: plan review'
- **oracle**：ORACLE-P3-REVIEW-CONTRACT
- **evidence_path**：planned:
  `quality/evidence/build-code/P11/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：缺源、缺物、身份冲突或断链未处置只停该依赖消费；
  原作者同上下文修，原审仅窄复验；范围或验收回原决定人，
  不以 provider 失败冻合法修复。
- **覆盖 AC**：AC-ROUTE-012
- **Done**：前置（不作完成条件）：方法、供件与指定命令的原输出可读回。
  完成条件（只写效果）：四个任务各自那次回放被独立判者判过，
  两层文件审与对象边界各出独立结论并被真实下游接下，原确认仍取原真答；
  当前设计不预填未来通过，异源不可用如实披露。
  四次回放各自的 before／after 取源按「完整方法改前改后怎样消费？」并入该次 `use.json`，
  不作独立 Done 条件、不另派整轮；未取得只把该次的改前改后可对照记 `incomplete`。
- **AC-ROUTE-012**：incomplete `quality/evidence/build-code/P11/acceptance/index.json`
- **本 Phase 自带判据小结**：
  自己验了：根节两小节与合同小节的实际字节、两个锚、四条/五条判据各只一处、合同原五问与完整日志必填逐字未动（diff 只有新增）、
  normal 第 5/6/7 步的对象与续步句；spec-maker 的 `### 本包产物谁审、审完谁接？`（145-163 行，只给指针与特有供件，不复制判据）；
  三条声明门禁改前改后同读数（`gate1`/`gate2` `1 passed | 29 skipped (30)` 且具名用例在，
  `gate3` `24 passed`；原件 `quality/evidence/build-code/P11/gate{1,2,3}-{before,after-*}.stdout.txt`），
  改前全文件 `1 failed | 29 passed` 唯一红为既有 `root keeps N6 15 slugs…`（非本组）。
  没验：四条验收回放（本包审、整套审、普通续步、合同边界两 caller），档位均 `incomplete`。
  未验项类别逐项记：P10 验收 1 的真实普通三物尚未产出（P10 仍停在 T001，`P10/acceptance/` 为空）属**资源**（owner＝P10 写主）；
  `skills/spec-maker/SKILL.md` 已由 P10 `e4f706d8` 交回、本 Phase 已在其上补 T001 第二处，不再是阻断。
  已闭环两条：普通第 6 步冻结句收窄经用户 2026-12-03 确认「改成新写法」后已落（原件
  `quality/evidence/build-code/P11/2026-12-03-002-user-confirmation.md`）；根 `workflows/make-decision/SKILL.md:517`
  一行指针经 lead 2026-12-03 书面授权后已落（第三处，只加指针不删旧枚举）。
  定向复验（2026-12-03T06:27）：gate1/gate2 `1 passed | 29 skipped (30)`、全文件同一既有红、
  `make-decision-flow` 23 failed 同数、prose 49 passed（原件 `quality/evidence/build-code/P11/reverify2-*.stdout.txt`）。
  仍开一条：P12 卡与索引仍写「P11 交四条判据」，P12 只许加规划对象行并指回根节，owner＝P12 写主。所需条件与 owner 逐条见
  `quality/evidence/build-code/P11/acceptance/index.json` 各行与
  `quality/evidence/build-code/execution-checklist-P11.md` 的 `failures` 段；
  恢复条件：P10 交回当前字节与真件后，由本 Phase 写主补 T001 第二处并按验收 1–4 重跑。

### 编号怎样对应？

| 正文 | 机器编号 | 来源到判定 |
| --- | --- | --- |
| 任务 1 | T001 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-P3-REVIEW-CONTRACT |
| 任务 2 | T002 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-P3-REVIEW-CONTRACT |
| 任务 3 | T003 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-P3-REVIEW-CONTRACT |
| 任务 4 | T004 | N-015 / CARD-P12 / FR-ROUTE-025 / AC-ROUTE-012 / ORACLE-P3-REVIEW-CONTRACT |
| 验收 1 至 4 | AC-ROUTE-012 | 四次回放各判本 AC 的一个面，四面齐才判通过 |
