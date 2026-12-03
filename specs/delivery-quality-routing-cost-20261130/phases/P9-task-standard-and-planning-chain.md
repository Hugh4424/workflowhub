<a id="phase-P9"></a>

# Phase P9 — 旧入口用唯一任务标准，新规划交完整文件链

本文件写给这一 Phase 的唯一实现者、独立测试者与下游接手者。
读完要能说清两件事各改哪些文件、谁在哪一刻真用一次、用不成停在哪一步。
第一件：旧 build-prd 入口在同一份规划书里真正用上新任务标准。
第二件：新规划路线当次交出规划书、具名任务文件与覆盖行三处。
唯一判据在[规格验收九](../spec.md#验收-9旧入口真实消费新任务标准)
与[规格验收十](../spec.md#验收-10新规划逐包交独立任务链)。
本卡只设计未来变更；生产 RED/GREEN、两次真答与独立判读尚未发生，
未发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

旧[步骤四](../../../workflows/build-prd/steps.json)仍指
[展开方法](../../../skills/task-maker/SKILL.md#expand-task-section)。
该方法第 98 行（`#task-section-checks` 节内）以
`skills/spec-prd/templates/prd-template.md#task-section-fields`
为字段正文，新任务标准尚不存在。
[规划流程](../../../workflows/make-decision/flows/planning/SKILL.md)第七步
尚未产出独立任务，第十一步仍转交旧阶段。
结果是下一位拿到「有地图、有标题、没有可用正文」的文件，只能补跑旧阶段。
只加指针会让下一位读空文件；只换模板会把仍需保留的旧入口当场拆断。
[材料保存](../../../tools/cli/stage-runtime.mjs)的 artifact 分支先检查允许名；
[原材料目录](../../../runtime/evidence/artifact-dir.mjs)已有安全原子写，
但 make-decision 现允许名不含规划书与独立任务。

- **结果**：旧入口在同一份规划书内交出真实任务节、五列地图与覆盖行；
  新规划当次交出整体规划书、具名任务文件与覆盖行，
  独立下游只按地图就能开工，第十一步不再补跑 build-prd。
- **非目标**：不造调度器、预算硬门或第三套路线；不改复杂十五步身份；
  不新增保存以外的运行状态或字段；不把规划交付当实施授权；
  不做包六延期的第二趟模板删除。
- **与其它 Phase 的区别**：P3 交内核与四支最小消费，P8 交新旧正文读取；
  P10 交普通任务文件链，P12 交规划文件逐包与整套审，P13 交分型核对。
  本卡只交任务标准的唯一家、旧入口的真实消费与新规划的文件链。
- **依据**：[工作包三](../decision-log.md#工作包-3设计能力各归一家) D-2、D-5；
  [工作包五](../decision-log.md#工作包-5规划任务一次出规划书和任务卡)
  D-1 至 D-6；
  [工作包十](../decision-log.md#工作包-10核心流程技能重写) D-1 至 D-8。
  原用户 seq952、seq1808、seq2685 与 seq2692；
  需求 12、16、18、20、22、23、24。

### 三个候选，为什么只接第一个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 新建唯一任务标准家，旧入口换指针（选中） | 任务标准进 `skills/spec-task/`，旧模板保形只换内容判据指针，规划另加专用模板 | 只加必要文件与窄允许面，旧入口同稿交付与五列地图都不破 |
| 把任务标准留在 spec-prd 正文 | 不建新家，六字段与四行判据仍写进 spec-prd | 与「prd 只管整体与导航」冲突，规划书又会塞任务细节 |
| 直接换新三列模板 | 把旧模板替成三列地图与新任务卡 | 旧入口同稿交付与五列地图当场断，旧合同按字节钉住 |

接受一个模板的登记成本；不增加模式字段、第三路线或第二份任务索引。
两份模板正文由同一 spec-prd 作者持有：
规划模板只在真与旧模板不同的节写正文（三列地图、任务卡节只导航），
相同节保与旧模板同义。
改结构时先改旧模板，再改规划模板的差异；
同步判据是逐节比对两份是否同义，不是数文件数。
旧模板内容本卡不退役：等旧入口不再真实消费时，
由 spec-prd 方法 owner 按删除测试把两份收成一份；
本卡不先删旧节，也不让规划模板自称第二正文家。

## 本 Phase 服务哪些需求与意图？

本表「需求原句」列逐字取 `decision-log.md` 的「原始需求」表第二列「一句意图」
（第 48、52、54、56、58、59、60 行）；该表自述只留编号、一句意图与落点，
没有逐字原话列，所以这一列按原表逐字取，不冒充用户原话。
意图翻译取转译原件的「一句意图」：N-002 第 25 行、N-006 第 29 行、
N-008 第 31 行、N-012 第 33 行、N-010 第 45 行、N-013 第 76 行、N-014 第 85 行
（2026-12-02 逐行实读；旧版卡把 N-010／N-013／N-014 记成 44／75／84，
那是它们上面一行「原件指针」的行号，已按真实行改）；
N-014 的三件定义另见任务根
`quality/evidence/decision-log-refs/2026-11-30-output-standard.md`。
N-012 在该转译件第 33 行有完整一行（含四问列），本卡逐字取它，
不另拟收紧句，也不冒充用户原话。
使用场景四槽按 `spec.md` 对应需求段摘取：角色名、时刻与输入路径逐字保留，
只省说明性同位语；槽间用 `｜` 分隔，第五槽写不做什么。
本卡不建第二张意图总表：意图正本仍在决策日志与上述转译原件。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-002 | 规划任务每谈完一个包，当场写出任务卡并补规划书 | `decision-log.md#2-需求与确认`（第 48 行）；需求 12 | 规划同一执笔逐包更新整体 prd、每任务一个文件与覆盖行，两次展示各有真实答复 | `task-maker 作者`，规划包里同一执笔的人｜首版地图确认之后、逐包写任务文件时｜`workflows/make-decision/flows/planning/SKILL.md` 的确认位与 `workflows/build-prd/SKILL.md` 的同稿入口｜整体 prd 增量、一个任务一个文件、覆盖行三样齐，两次确认各有真实答复，缺正文或覆盖仍保草稿｜不做什么：文件审与分型核对归 P12、P13 | T002/T004 |
| N-006 | prd 怎么写只在 spec-prd 一处 | `decision-log.md#2-需求与确认`（第 52 行）；需求 16 | 规划书只写整体、边界、共享定义、地图与覆盖写法，细节从新家取 | `spec-prd 作者`，写整体 prd 与任务地图的人｜规划包要交整体 prd 与地图时｜`skills/spec-prd/SKILL.md` 与 `workflows/build-prd/SKILL.md` 的同稿入口｜prd 只有整体、边界、共享定义、地图与覆盖，细节仍从 task 取，旧 build-prd 同稿继续消费同一标准｜不做什么：任务细节标准归需求 22 的新家，不把任务正文塞回 prd | T001/T002 |
| N-008 | 五类文件各放各的，能沿决策记录单向追溯 | `decision-log.md#2-需求与确认`（第 54 行）；需求 18 | 旧模板换指针后旧读法仍读得通，任务细节回新家一层；第二趟模板删除仍延期 | `build-prd 第 4 步作者`，读旧模板写同稿任务节的人｜旧模板换内容判据指针之后、仍要用旧同稿入口写任务节时｜`skills/spec-prd/templates/prd-template.md#task-section-fields` 与 `skills/task-maker/SKILL.md#expand-task-section`｜旧模板七节、五列图、六字段名与 UI 三段仍读得通，第二趟删除仍延期｜不做什么：reader 对旧材料与新指针报真缺项归 P8，本卡不改 reader | T001/T004 |
| N-010 | 核心技能按读者能执行的标准重写 | `decision-log.md#2-需求与确认`（第 56 行）；需求 20 | 每份技能一条顺序，每一步有完成状态与失败信号，改前改后各跑一遍可比较 | `独立方法读者`，没写过该技能、按改前改后各跑一遍的人｜技能改写完成、要判它能不能照着做完时｜改前与改后两份 `SKILL.md` 全文，以及同一份真实输入｜两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上，行数与关键词只作读数｜不做什么：不判产品方向；本卡只覆盖 task-maker 一份，spec-prd 整篇归 P6 与 P10 | T001/T003 |
| N-012 | spec-prd 只写需求，任务细节归新 spec-task | `decision-log.md#2-需求与确认`（第 58 行）；需求 22 | 新家承接独立结果、用户可见、前置供件、验收、风险与具体改动点，旧入口先消费 | `spec-task 作者`，本任务新增的任务标准家，尚未落地｜要先用旧 build-prd 同稿消费新标准、再交新规划文件链时｜`workflows/build-prd/SKILL.md` 的同稿与 `skills/task-maker/SKILL.md#expand-task-section`｜同一标准被旧入口与新文件链各消费一次，新家不可读时不先删旧家｜不做什么：不删旧家，也不把 spec-task 扩成编排者 | T001/T004 |
| N-013 | 五支单元技能统一提速：不重复已知、审查并行、设计只写差异 | `decision-log.md#2-需求与确认`（第 59 行）；需求 23 | 已知处只引用、设计只写差异，同源独立与异源同批发出且互不看发现 | `task-maker 作者`，本卡只接五支里的这一支｜卡成稿、要发审查那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch` 与已写好的卡｜task-maker 的已知处只引用、设计只写差异，同源与异源同批发出且互不看发现｜不做什么：其余四支归 P10 与 P11，本卡不代签 | T003 |
| N-014 | 单元交付统一三件：聊天方案卡、审查原件、业务产物 | `decision-log.md#2-需求与确认`（第 60 行）；需求 24 | 三件同时在聊天与原件里可见，贴卡不等确认，也不代独立质量 | `task-maker 作者`，本卡只接五支里的这一支｜卡成稿、要交单元那一刻｜`skills/wh-review/SKILL.md` 与本次业务产物原件｜聊天里有方案卡、真实审查原件与业务产物三件，贴卡不等确认，也不代独立质量｜不做什么：其余四支归 P10 与 P11；十一格卡与日志十项只归 decision-maker | T003 |

不承接的行也写明去向：N-015 的规划文件审归 P12，N-016 的分型核对归 P13，
N-001 与 N-000 归 P10 与入口卡，五类边界的其它读器首判归 P8。
其余十九条只作约束，各有原承接 Phase 与 Task，
对应关系见[规格的需求到阶段追踪](../spec.md#需求到阶段追踪)；
本包不逐条另立验收，也不把七项当整份日志的分母。

### 每条意图在卡里哪一行兑现，哪一行没兑现？

审查合同 `skills/wh-review/contracts/unit-card.md#先看四条十一问在本面的落点`
把第 1 问定为强制产出：三列一张表，一行一条意图。意图逐字取上表「意图翻译」列；
第三列完整兑现写 `无` 并给兑现理由，写不出理由按未兑现记。
本表只列本卡承接的七条；其余十九条按上表末段去向，不算本卡分母。

| 意图（逐字取上表对应行） | 卡里哪一行兑现 | 哪一行没兑现 |
| --- | --- | --- |
| N-002 规划任务每谈完一个包，当场写出任务卡并补规划书 | T002「动作」第一件给 task-maker 规划分支两节（首版三列地图、逐包具名 task 与覆盖行）；`## 怎么验证？` 与验收 2 第一面按第五、七、九、十一步回放；T002 建规划专用模板 | `无`：三处文件与两真答各有回放面；两次答复未取得这部分记 `incomplete`，不冒已发生 |
| N-006 prd 怎么写只在 spec-prd 一处 | 「每个文件改什么」表把 `prd-template.md` 的判据正文收成指针；T001「怎么做」第五处按列切分（字段名与写作预算留、写什么／不写什么改指新家）；T002 只加规划模板选择句 | `无`：prd 整体与地图判据仍只在 spec-prd，任务细节正文只在 `spec-task` |
| N-008 五类文件各放各的，能沿决策记录单向追溯 | T001 保旧模板七节、五列图、六字段名与 UI 三段；「受保护的现读数」逐条给当前字节；附录追踪每行有 Source→FR→AC→Task | `无`：旧读法仍读得通；本卡不改 reader，真缺项报错归 P8 |
| N-010 核心技能按读者能执行的标准重写 | T003 整篇重写；「完整方法改前改后怎样消费？」给 before/after 与隔离作者取法；验收 2 第三面判首动作、顺序、输出、恢复 | **部分未兑现**：本卡只覆盖 `task-maker` 一份；`spec-prd` 整篇份额按 spec 追踪归 P6 与 P10，本卡只改它的指针（见「未决事实」六） |
| N-012 spec-prd 只写需求，任务细节归新 spec-task | T001 建 `skills/spec-task/` 三件、四处登记、第 98 行读点与 spec-prd 纯指针；旧模板判据正文改指新家 | `无`：新家不可读时不先删旧家；`spec-task` 不扩成编排者（「设计必须逐条有源」表最后一行） |
| N-013 五支单元统一提速：不重复已知、审查并行、设计只写差异 | T003「怎么做」给两处重复读的原位置、复用结论与允许重读条件；验收 2「怎样算通过」新增 N-013 两件读数（去重三件齐、同批两路互不含对方发现） | **部分未兑现**：本卡只接五支里的 `task-maker` 一支；其余四支归 P10 与 P11（「这一 Phase 交出什么？」非目标） |
| N-014 单元交付统一三件 | T003 把三件交付写成内核指针；验收 2「怎样算通过」新增 N-014 两件读数（三件同批可见、贴卡不待确认、不套十一格与十项） | **部分未兑现**：本卡只接 `task-maker` 一支；其余四支归 P10 与 P11；十一格卡与日志十项只归 decision-maker |

三行「部分未兑现」都是本卡自己声明的不接份额，各有原承接 Phase，
不是本卡漏做；判者按本表可直接看出哪条意图被完整兑现、哪条只做了一支。

## 设计必须逐条有源（唯一判据）

本卡沿 spec-plan 唯一标准做删除测试，不另造产品判据或新强制字段。

1. **每条设计必须有源**：本卡每个机制、字段、节点都能指到七项需求之一；
   指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」
   答得出带编号的具体损失才保留，答不出就删；
   「更稳」「更清楚」「以后可能需要」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用，
   缺一件记 `调研不足`，不许派发。
   已有旧展开方法在 `skills/task-maker/SKILL.md#expand-task-section`，
   旧字段正文在 `skills/spec-prd/templates/prd-template.md#task-section-fields`，
   两处都只覆盖旧同稿；缺独立任务标准、规划专用模板与规划文件的保存面。
4. **明令禁止的形态**：为跑通工具增设字段、schema 或中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `spec-task` 正文、任务模板与旧读点接线 | N-012、N-006；seq952 | 删后旧作者读不到唯一任务标准，只能继续猜 | 保留 |
| 旧模板保形与新规划模板、bundle | N-002、N-006、N-008 | 删后新需求与旧入口互相破坏，两份主体不同步时改一处漏一处 | 保留 |
| spec-prd 纯指针与规划专用模板 | N-006；seq592 | 删后 prd 又会塞任务细节，规划书也没有三列地图 | 保留 |
| planning 四步与根两句 | N-002、N-012 | 删后谈完没有交付点，两真答也无处落 | 保留 |
| 公开保存窄允许面 | N-008；seq815 | 删后三处文件存不进业务根，下游拿不到原字节 | 保留 |
| 本卡自身交付的三件同批可见 | N-014；seq2621/2633/2640 | 删后贴卡等确认，审查原件与业务产物不同批可见 | 保留 |
| 两真答、差异与串写回读 | N-002 | 删后旧图批准冒最终稿，覆盖前包也没人拦 | 保留 |
| 模板 v2 判级读点对齐（不改写法） | 用户 2026-12-02 决定「模板 v2 归 P9」；N-010；P18/T004 两处读点 | 删后新写法没有读点认得出的形状，按新模板写的日志读不到级别，只能人工补报；该路径也继续无卡承接 | 保留 |
| 最终中文整法、同尺前后消费 | N-010、N-013 | 删后只改字无法证明读者能走完，跳步与靠猜看不出来 | 保留 |
| 各去掉一处重复读与同输入前后效果 | N-013；原题 2397/真答 2404；包十、包十一 | 删后重复阅读仍可冒提速，用时与判断项都无对照 | 保留 |
| 四合同窄 TCR 与真实正反首判 | N-008、N-012；用户批次 3 | 删后新模板能绿但旧 UI 与同稿真实能力损坏 | 保留 |
| 新 mode、状态机、通用新 reader、第二清理器 | 无本卡必要 consumer | 只为工具方便，删掉不损原需 | 删 |

F5 复用现检查器不加门；F8 只补原 artifact 允许分支；
F10 复用最近接缝并保业务语义首判；F11 不加字段、调度或预算许可。

## 这一 Phase 交出什么？

一句话：旧入口在同一份规划书内真实消费唯一任务标准，
新规划当次交出整体规划书、具名任务文件与覆盖行，两次展示各有真实答复。

- **本 Phase 结果**：`skills/spec-task/` 成为任务细节的唯一家；
  旧入口第 98 行换读它的实质节，旧模板按任务 1 的保形规则处理；
  规划路线第五、七、九、十一步当次交出三处文件，第十一步直接交下游。
  对应原问题 N-002、N-006、N-008、N-010、N-012、N-013、N-014。
- **非目标**：不把逐包与整体文件审并进本卡（归 P12），不做分型核对（归 P13）；
  不改复杂十五步身份、两阶段确认布尔与轻档全字节；
  不新增模式字段、第三路线或第二份任务索引。
- **改动前**（2026-12-02 实读，可当场复跑）：
  `skills/spec-task/` 不存在（`ls` 退出 1）；
  `skills/task-maker/SKILL.md` 186 行，第 98 行仍指旧字段正文；
  `skills/spec-prd/SKILL.md` 143 行，任务节判据仍写在本文，没有独立任务标准家；
  `workflows/make-decision/flows/planning/SKILL.md` 151 行，
  第七步只收敛逐卡八字段，第十一步只转交旧阶段；
  `tools/cli/stage-runtime.mjs` 2456 行的
  `unsupported ... artifact` 分支不含规划书与独立任务。
- **改动后**：一个没参与的实施者只照本卡交出的方法与模板，
  就能在旧入口交同稿任务节，在新规划交整体、具名任务与覆盖；
  两处出口都有真实答复与原字节，下游按地图能开工。
- **与相邻 Phase 的边界**：P3 交内核与四支最小消费，P8 交新旧正文读取；
  P10 拿本卡的任务标准写普通链，P12 拿同一批真件做两层文件审，
  P13 读同一批真件做分型核对，P19 只汇合最终字节。
- **主要风险**：最大风险是「同一判据写三处、旧模板被替成新三列」。
  替代走法只换旧模板、不建新家，不选它，因为旧入口同稿交付与五列地图当场断；
  选中新建新家加旧模板只换指针，代价是两份模板要逐节比对同义。
- **下一步**：lead 按「每个文件由谁改，先做什么？」指派唯一实施者与独立判者；
  缺件只停受影响面，其余安全准备继续。
- **动手前必读**：先读 P8 交回的读取分支，
  再读 `skills/task-maker/SKILL.md` 第 98 行与旧模板 `task-section-fields`，
  然后读 planning 第五、七、九、十一步；按这个读序开工。
- **未决事实**：
  一是 `phases/index.md` **第 46 行**（同一行同时是 Execution Index 的 P9 行）
  的第四列仍是旧切法的「两任务按卡内先旧链首判再新链」，
  与本卡四个任务的切法不符；`phases/index.md` 全域只有 46 行这一处写 P9 切法，
  不存在第二处旧编号句（旧版卡把 44／45 行写成两处，那是行号算错，已改）。
  现在状态是旧切法读数，谁补是索引作者下次重生成，
  补不上时只停该列语义、不停本卡执行，谁能授权例外是 lead。
  二是几处他卡或规格的旧编号说法不在本卡写集，owner 各自原写主：
  P10 卡把登记面归 P9/T001、stage-runtime 归 P9/T004 与本卡一致；
  P10 卡另把 skill-deps 整体归 P9/T004，本卡按真实读用拆开：
  `workflows/build-prd/skill-deps.yaml` 随 T001（旧入口登记新家），
  `workflows/make-decision/skill-deps.yaml` 随 T002（规划链读新家），
  两处都在各自任务的「文件 / 符号」逐条列出，不再只在共享表里提一句；
  P12 三处写「P9/T002 交回 task-maker 当前字节」，按本卡切法
  task-maker 的最终字节来自 T003，T002 只换读点前的当前字节；
  `spec.md` 的实现设计把窄接写在「阶段九任务 2」，
  本卡按 P10 的依赖把保存面单列为 T004；
  （原上一句就此结束；旧版卡另列的「第 45 行」已随上面第一条并入 46 行，
  不是第二处待修对象。）
  P3 卡第 57 行的 P9/T001 到 P9/T002 指法与本卡相容，不列缺口。
  以上各自下次重生成时同步；补不上时只停该句语义，不停本卡执行。
  三是任务 2 与任务 4 各等一位独立 owner 先交件：
  `prd-task-section-consumption` 的模板目录断言窄迁（T002 的 GREEN 前置）、
  e2e 的真实规划保存 case（只挂 T004 的开工前置，不挂 T002/T003）。
  两者都没排期；补不上时只停对应任务：窄迁只停 T002 的 GREEN，不停其开工；
  e2e 只停 T004，不停 T001 到 T003。
  四是规划 prd 与独立 task 的文件审合法外源入口尚未注册，
  归 P12 的未决项，本卡不实现登记。
  五是两次真答未取得，取不到的层按 `incomplete` 记，不伪造答复。
  六是 N-010 的 spec-prd 整篇份额不在本卡：本卡只改它的指针，
  整篇重写按 spec 追踪归 P6 与 P10，本卡不代签。
  七是**模板 v2 的归属已不再是「无人承接」**：此前
  `skills/decision-log/templates/decision-log-template-v2.md` 不在 19 张卡
  任何一张的写入集里（2026-12-02 `grep -c` 全卡为 0，P4、P8、P18 三张卡
  把它列进「禁止改动」），而它第 36 行是 P18/T004 新判级写法的唯一来源，
  新写法没有判级读点认得出的形状时 T004 读不到级别。
  依据是用户 2026-12-02 决定「模板 v2 归 P9」：**由本卡 T001 承接**，
  `phases/index.md` 的 P9 行写入集已同批补进该路径（`grep -c` 由 0 变 1）。
  改的内容只有读点对齐，写法语义不动：级别词在冒号后首位、不再另起推荐级别行、
  四要素顺序写死，行位与行数、六段与十项原样（见 T001「怎么做」第七处）。
  现在状态是**已承接、未实施**：T001 尚未开工，模板仍是 395 行原字节；
  谁补是 T001 的开发写主，补不上时只停 T004 与 T001 第七处的语义面，
  不停本卡其余任务，谁能授权例外是 lead。
  依赖链已核**通**：P18/T004 的「输入」与「依赖」都写 `P9/T001`，
  T004 只读模板当前字节、不改模板（它自己「边界 / 禁止改动」也写着
  「两份模板只读」），而本卡 T001 只产输出、不要求 T004 反向供件，
  所以 P9/T001 → P18/T004 这条依赖没有环、没有缺环；
  唯一的软点写在 T004 自己那张卡里——「若 P9/T001 未改它则保持原字节」，
  即 T001 没开工时 T004 仍可用当前 395 行跑，读得出旧写法。
  这条软点**不改依赖链成立**，但也不许被读成「模板已对齐」。

### 开工就绪表

本表只写本 Phase 的增量，机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | planned: `quality/tests/p9-readiness-root.output` | 机器 | 执行父代理 |
| `git rev-parse HEAD` | 0 | planned: `quality/tests/p9-readiness-head.output`；`165b422` 只是 2026-11-30 的设计观察 | 机器 | 执行父代理 |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs` | 0 | planned: `quality/tests/p9-readiness-runner.output` | 机器 | 本地测试环境 owner |
| `node --version` | 0 | planned: `quality/tests/p9-readiness-node.output` | 机器 | 本地测试环境 owner |
| 人工读回前写者交回的内核、兼容读器与共享方法当时字节 | 未核实 | planned: `quality/evidence/build-code/P9/before-method-map.json` | 人 | 唯一开发写手；独立测试者复读 |
| 首卡公开读取：`node tools/cli/check-stage-steps.mjs --stage=build-prd --step=4 --card --json --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=<开工时 git rev-parse HEAD 的真实值>` | skill 指针、step_slug 与缺材料原因可读；不当业务件 | planned: `quality/tests/p9-first-entry.output` | 人 | 独立回读者；`165b422` 只是 2026-11-30 的设计观察 |

本次设计的方法读取回执是
`quality/tests/2026-11-30-239-p9-step6-method-read.json`（任务根），
它不是上述未来业务就绪或首判的替代。
机器行只观察真实仓根、HEAD 与现测试 runner 字节，必须输出非空；
前写方法版本、实际 diff 与语义仍由人判并经 capture 保存，不用 hash 替代质量。
原 `test -r` 虽可解析，成功却无 stdout，无法满足现 runtime 空输出保护，
所以本表不列它，也不把本轮设计探测写成 runtime 就绪 pass。

## 这一 Phase 给谁用，什么时候用？

`p9-planning-chain-author`，规划路线第五到十一步的同一内容执笔。
触发：第五步展示前要发第一次内容调用、而下一包任务还是空的这一刻。
真实输入：`workflows/make-decision/flows/planning/SKILL.md` 的第五、七、九、十一步
与 `skills/task-maker/SKILL.md#expand-task-section` 的当前字节，
加执行父代理提供的真实任务七原需、地图与历史真答。
看到的变化：同一执笔能在同一份规划书内交出整体、具名任务与覆盖，
两次展示各有真实答复，第十一步直接交下游。
不做什么：不重做任务卡内容审、不代规划文件审与分型核对、不把规划当实施授权。

两条限制：本卡写者不是这个时刻的使用者，他只负责本节指针可读回；
这一时刻只覆盖规划执笔那一层，旧入口那一层写在验收 1 的回放里。

## 开始前读什么？

未来实施从前写者真实交回字节开始，不拿本次观察 HEAD 当固定执行基线。
下列行位只是 2026-12-02 的快照，会漂移；按符号与标题重定位。

| 材料或锚 | 本卡用它决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收九](../spec.md#验收-9旧入口真实消费新任务标准)、[验收十](../spec.md#验收-10新规划逐包交独立任务链) | 两条唯一判据、正反例与判者时点 | 开工与独立判读 |
| [工作包三](../decision-log.md#工作包-3设计能力各归一家)、[工作包五](../decision-log.md#工作包-5规划任务一次出规划书和任务卡)、[工作包十](../decision-log.md#工作包-10核心流程技能重写) | D-2/D-5、D-1 至 D-6、D-1 至 D-8 与原决定边界 | 写卡与修复 |
| [全局验证策略](../spec.md#全局验证策略)（第 841—877 行） | 改前改后隔离消费的口径与限制 | 任务 3 与验收 2 |
| `skills/task-maker/SKILL.md#expand-task-section` 与其 `#task-section-checks` 节 | 首读符号与第 98 行的当前指向 | 首改前 |
| `skills/spec-prd/SKILL.md#任务卡与子任务`、`skills/spec-prd/templates/prd-template.md#task-section-fields` | 旧内容判据与旧模板形状的当前字节 | 任务 2 前 |
| `workflows/make-decision/flows/planning/SKILL.md` 第 5、7、8、9、11 节与 `steps.json` | 四个确认位与十一步身份 | 任务 2 前 |
| `runtime/task/final-chain-runner.mjs:226`（`levelInput`）、`:1036`（`runFinalChainCheck`）与 `runtime/task/final-chain.mjs:18`（`resolveLevel`） | 现 level 读口与身份相容条件 | 任务 2 前 |
| `tests/contract/prd-task-section-consumption.test.mjs:213—216` | 「模板目录恰一文件」断言的当前字节 | 任务 3 前 |
| [共用规则卡](P3-kernel-consumers.md)、[兼容卡](P8-reader-compatibility.md) | 取消审查指纹、同版内核、四支最小消费与新旧正文读取 | 开工前 |
| 任务根 `quality/evidence/build-plan/phase-design/P9/2026-11-30-003-p9-research.md`；`phase-contexts/artifacts/2026-11-30-027-p9-background-build-plan-inputs.md`；`2026-11-30-028-p9-context-build-plan-inputs.json` | 完整现源、原用户题答、三候选与历史失败归因 | 设计与回修 |
| `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-reform-20261121` | 旧改革任务根：任务七原需、地图与真答的所在 | 开工前 |

首读旧步骤四的 skill 声明，再读 task-maker 的三个现锚，
沿 spec-prd 与旧模板核当前字段、地图、四行及 UI 三段。
新规划读实际十一步声明，核第五、第七、第九、第十一步。
原题真答读任务根
`quality/tests/2026-11-30-046-test-preparation-fixed-contract-source.output`，
它恢复题 seq2685 与用户 seq2692「一：B 二：A 三：B」，不冒四文件名的逐字授权。
真实业务输入由执行父代理提供旧改革任务的
`quality/evidence/build-prd/presented-task-map.md` 任务七、
`quality/evidence/build-prd/map-questions-and-replies.json` 及其决定原话，
根是上表的旧改革任务根，绝对路径与用途见该表末行；
父 PRD 观察对照为[归档任务七](../../archive/delivery-quality-reform-20261121/prd.md)。
现成任务七详情只给独立判者，不给待创作作者作答案；
历史地图答复证明历史范围，不伪称用户确认了本次新稿。
登记闭包首读 `runtime/distribution/skill-bundle-release.mjs` 的
`resolvePortableStageFiles`、`collectDeclaredClosure`、`addSkillClosure`，
只用于 make-decision；旧 build-prd 用
`runtime/stage/stage-skill-runtime.mjs` 的
`resolveStageSkillPackages({packageRoot,stage})`，读 dependencies 与 payloads，
再逐项打开 `payload.resolved_bundle_paths`，不能向前一函数传 build-prd。
清单投影首读 `tools/cli/build-skill-manifests.mjs` 的 `projectRepoSkills`；
依赖来源是 catalog 与 reuse，不手写投影；一致性报告不能证明技能被实际装载。

## 每个文件由谁改，先做什么？

完整有效路径集合只由索引本行声明；本节说明局部增量，不另立写集权威。
同一开发写手串行改共享路径；四冻结测试只由独立合同 owner 在受让时段写。

- **新增**：`skills/spec-task/SKILL.md`、
  `skills/spec-task/skill-bundle.json`、
  `skills/spec-task/templates/task-template.md`、
  `skills/spec-prd/templates/planning-prd-template.md`。
- **修改**：`skills/task-maker/SKILL.md`、`skills/spec-prd/SKILL.md`、
  `skills/spec-prd/skill-bundle.json`、
  `skills/spec-prd/templates/prd-template.md`、
  `skills/spec-plan/SKILL.md`、
  `skills/spec-plan/templates/phase-template.md`、
  `skills/decision-log/SKILL.md`、
  `skills/decision-log/templates/decision-log-template-v2.md`、
  `tools/cli/stage-runtime.mjs`、
  `workflows/make-decision/SKILL.md`、
  `workflows/make-decision/flows/planning/SKILL.md`、
  `workflows/make-decision/flows/planning/steps.json`、
  `workflows/make-decision/skill-deps.yaml`、
  `workflows/build-prd/skill-deps.yaml`；
  `skills/catalog.yaml`、`skills/reuse-registry.md`、
  `docs/architecture/move-map.json`、`repo-skills.manifest.json`。
  四冻结测试的窄迁只由原合同 owner 写：
  `tests/contract/prd-task-section-consumption.test.mjs`、
  `tests/contract/prd-card-shape.test.mjs`、
  `tests/contract/ui-stage-build-prd.test.mjs`、
  `tests/contract/make-decision-flow.test.mjs`；
  `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 加真实新 case 也在同一受让面。
- **禁止改动**：`workflows/make-decision/flows/small/` 全目录与其同输入结果；
  `runtime/evidence/artifact-dir.mjs` 与
  `runtime/task/material-workspace.mjs` 安全实现；
  `runtime/stage/stage-content-contracts.mjs` 与
  `tools/cli/check-phase-acceptance.mjs`（由 P7 改，本卡只消费当前字节）；
  `tools/cli/check-stage-steps.mjs` 与其它 P8 五 reader 的其它分支；
  历史报告、复数 `spec-tasks`、宿主配置与事实 schema；
  包六延期的第二趟模板删除。

### 每个文件改什么、交谁？

| 文件 | 前写者 | 本卡改动 | 消费者与失败归属 |
| --- | --- | --- | --- |
| `skills/spec-task/SKILL.md`（新建） | 无；P3 已交内核与写法分工 | 管一个用户可见结果的任务细节；独立结果四要素、六字段、四行验收、前置供件读法 | 旧入口作者与新规划执笔；缺实质回本卡写主 |
| `skills/spec-task/templates/task-template.md`（新建） | 无 | 七段：为什么做、交付什么、不做什么、前置依赖、怎么验收、风险与没定、具体改动点 | 同稿作者；成了第四种卡即回本卡写主 |
| `skills/task-maker/SKILL.md` | P3/T001 交当前全文；P12 后加两层文件审 | 第 98 行保留对 `prd-template.md#task-section-fields` 的引用（合同第 2 项要这一对互引不断），把该行的判据正文换成指新家实质节；任务 3 再按 N-010 重写全文 | 旧入口作者与规划执笔；锚名与节标题不动 |
| `skills/spec-prd/SKILL.md` | P3 交当前全文 | 任务内容判据换纯指针；加规划模板选择一句 | 规划书作者；整体旅程与结构不给本卡 |
| `skills/spec-prd/templates/prd-template.md` | P3 交当前全文 | 保头部、七节、附录 B/C、五列图、同稿任务节与 UI 结构；六字段表的**字段名与写作预算两列留原处**，**「写什么／不写什么」两列判据正文改成指新家** | 旧入口同稿作者；`task-section-fields` 锚不动；判据正文残留即失败 |
| `skills/spec-prd/templates/planning-prd-template.md`（新建） | 无 | 规划专用模板：地图仅三列、任务卡节只导航、附录 B 逐包回填 | 规划执笔；第四列或抄任务正文即失败 |
| `skills/spec-prd/skill-bundle.json` | P3 交当前集合 | 并入规划专用模板一行 | 装载器；集合与目录不一致即失败 |
| `skills/spec-plan/SKILL.md` 与 `templates/phase-template.md` | P7 交最终写法；P14 后加估算 | 只加新家分工一句与同构一句，不复制对方正文 | 阶段作者；越界写判据回本卡写主 |
| `skills/decision-log/SKILL.md` | P8 交当前全文；P18 最后表达 | 加新家一句内容分工，不复制判据 | 日志作者；指南针句不得改写成第二份标准 |
| `skills/decision-log/templates/decision-log-template-v2.md` | 原有；P4/P8/P18 逐卡点名**只读**（三张卡的「禁止改动」列已列该路径），此前 19 张卡无人承接写入（2026-12-02 `grep -c` = 0）；用户 2026-12-02 决定「模板 v2 归 P9」后由本卡 T001 承接 | T001 只做**读点对齐**，不改写法：写法「`- **级别选择与用户答复**：…`」已定，本卡不动它的语义。改三类，都在既有行内：①把该行占位提示里「级别词在哪个位置」写死——级别词（`轻档`/`普通`/`复杂`/`规划`）必须在冒号后**第一个位置**同段出现，其后才写理由、用户实际选择、来源；②写明**只留这一行**，不得再加一条 `- **推荐级别**：…`，推荐意见写进本行而不是另起一行；③把四要素先后顺序写成 级别→推荐理由→用户实际选择→来源，并注明「判级读点只读本行」。**行位与行数一律不动**：第 36 行仍是「级别选择与用户答复」、`### 全局未决` 仍在第 326 行、全文仍 395 行（新增说明并入既有行，不新增行）；六段与每包十项原样 | 真实消费者与失败归属：P18/T004 的两处判级读点（`tools/cli/run-checks.mjs` 的 `decideLevel` 与 `runMaterialChecks` 级别事实行）按本行读数；`tests/contract/task-topology-projection.test.mjs` 只改模板类型占位、`runtime/distribution/skill-bundle-release.mjs` 要两模板同发。该行写成读点认不出的形状（级别词不在冒号后首位、或另起一条推荐级别行）回本卡 T001 写主；六段、十项、第 326 行节名或行位被挪动即失败 |
| `workflows/make-decision/SKILL.md` | P11 后写，P12 再写 | 路由表行逐字保留，表下补新交付句；第 105 行读已有 PRD/tasks | 规划执笔与跨级接管者；复杂十五步身份不动 |
| `workflows/make-decision/flows/planning/SKILL.md` | P12/T003 后写 | 第五步首调用、第七步持续调用、第八步对象、第九步展示与差异、第十一步交回 | 规划执行者；步骤号与确认语义不动 |
| `workflows/make-decision/flows/planning/steps.json` | P1 交当前 11 slug | 同步四步的实际结果与读取指针，形状不变 | 现 runtime；step_slug 与确认布尔不动 |
| `tools/cli/stage-runtime.mjs` | P8 交读取分支；P10 后写普通面 | 只在现 artifact 分支加窄允许面，复用 `isDesignArtifact` 与身份读口 | 公开保存调用者；安全实现只读 |
| `skills/catalog.yaml`、`skills/reuse-registry.md` | 前写者当前登记 | 登记新家的 native 来源、版本、两真实 consumer 阶段与可读入口 | generator 与装载器；指向不存在的 consumer 即失败 |
| `docs/architecture/move-map.json`、`repo-skills.manifest.json` | 前写者当前登记 | move-map 列职责、owner、consumer、原合同测试与删除条件；manifest 由现 generator 重生成 | 后续搬移作者；手写投影即失败 |
| `workflows/build-prd/skill-deps.yaml`、`workflows/make-decision/skill-deps.yaml` | 前写者当前依赖 | 显式登记真实读用，不声明未读的技能 | 两阶段装配；多声明或少声明都回本卡写主 |

### 共享路径由谁先交，谁再接？

| 对象 | 前写者交回 | 本卡接手与后写者 |
| --- | --- | --- |
| 内核、task-maker、两阶段登记与根入口 | 阶段三同版规则与实际最小消费 | 本卡顺序接手；根复杂十五步与轻档仍保。P11、P12 只加各自认领面 |
| spec-plan 及阶段模板 | 阶段七最终方法，阶段八两句搬位 | 本卡只加新家分工及同构一句；阶段十四后按当前字节加估算 |
| decision-log 方法 | 阶段八非新家纯指针 | 本卡加新家句；阶段十八最后中文表达，保真实来源 |
| stage-runtime | 阶段八 terminalAssessmentQuality 窄读取 | P9 只接规划 artifact 允许面；P10 后写普通允许面前重读 |
| catalog、reuse、move-map、manifest | 前写者当前登记 | P9 同一 writer 串行先交实际登记与生成 manifest；P10 后增前重读 |
| make-decision skill-deps 与五阶段 e2e | 前写者当前依赖与认证装配 | P9 先交规划依赖与 e2e 当前完整文件；P10 后加普通依赖 |
| 四冻结合同 | 独立原合同 owner 保存旧断言与当前失败 | 同批 TCR 窄迁断言对象；开发不自批，不借已有红删有效断言 |

这七条共享路径由本卡按任务序交回：登记面随 T001，
根与 planning 随 T002，stage-runtime 随 T004，再由 P10/T001 后写；
P10 的 Task 与 Phase 前置及索引由原作者与唯一全局写手同步补这条执行边，
继而通过 P10 到 P11 保证根方法后写前能取得 P9 交回全文，
不靠临时排队代替依赖。
交回包含当时真实路径与版本、完整字节、对应原保护、实际验证和未验面原件；
后写者首次改前实际重读，不从初始 165b、目录声明或旧摘要构造同版基线。
这是共享写序，不把设计期独立读源、研究或测试准备改成等待未来生产件，
也不新增锁、许可、业务验收、Task 或互等机制。
冲突只停共享该路径，回 lead 及原写手协调，保前写者与他人 dirty 字节。

### 八类影响各是什么？

| 面 | 本卡增量与实际边界 |
| --- | --- |
| 接口 | 旧入口第 98 行与新家实质节的读法；根路由表行逐字保留，只加表下交付句 |
| 数据 | 规划书、具名任务与覆盖行按原 artifact 目录原子写；原件不可变、只追加 |
| 权限 | 公开保存需现 level 与身份两个必要条件同时成立；调用者自报不算 |
| 运行时 | 不新增入口、状态或字段；只在现 artifact 分支加窄允许面 |
| 测试 | 两套门禁各跑整文件；四合同窄 TCR 由独立 owner 写，开发不自批 |
| 文档 | 任务标准只在 `skills/spec-task/` 写一份正文，其余三处只写指针 |
| 迁移 | 旧模板保形、旧入口同稿交付、历史材料只读；不追改旧判词 |
| 成本与恢复 | 旧链约 20 分钟、新链约 35 分钟；失败回原 owner，独立者窄复验 |

### 受保护的现读数（2026-12-02 实读，不是上游摘要）

`workflows/build-prd/steps.json` 第 4 步 `skill` 声明是
`skills/task-maker/SKILL.md#expand-task-section`。
`skills/task-maker/SKILL.md` 186 行：`#expand-task-section` 在 83 行，
`#task-section-checks` 在 94 行，第 98 行是字段定义指向。
`workflows/make-decision/flows/planning/SKILL.md` 151 行、11 步；
第 5 步 `approve-outline` 与第 9 步 `approve-details` 的
`requires_user_reply=true`；第 7、8、9、11 步是 `task-convergence`、
`detail-review`、`approve-details`、`closeout`。
`workflows/make-decision/SKILL.md` 551 行：第 105 行是
「升级到复杂流程与材料接管」，142 行与 144 行规定类型问题与换类型重处理。
`tools/cli/stage-runtime.mjs` 51 行是 `isDesignArtifact`，
2456 行是 `unsupported ... artifact`。
`runtime/task/final-chain-runner.mjs` 226 行是 `levelInput`、
1036 行是 `runFinalChainCheck`；
`runtime/task/final-chain.mjs` 18 行是 `resolveLevel`。
`skills/decision-log/templates/decision-log-template.md` 第 82 行是
「任务身份：这是什么任务？」；`skills/decision-log/SKILL.md` 第 24 行记录任务类型。
`tests/contract/prd-task-section-consumption.test.mjs` 213—216 行是
`readdirSync` 后的「恰一文件」断言。
`skills/decision-log/templates/decision-log-template-v2.md` 395 行：
「级别选择与用户答复」在**第 36 行**，占位原文是
`- **级别选择与用户答复**：`<推荐级别、理由、用户实际选择、来源>`。；
`### 全局未决` 在第 326 行，四列表头在 327 行；六段标题 1—6 段齐全。
同一目录的旧模板 `decision-log-template.md` 与本卡无关，本卡不碰。
`phases/index.md` 的 sha256 是
`aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2`
（2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值
重算，本字段只作指针不作校验）。
这些读数是快照，改后按符号与标题重新定位，不拿本段当固定执行基线。

## 怎么验证？

先保当前字节与真实失败，再预写目标断言，最后实施与同命令复验。
四个任务含 JSON/YAML 与公开入口，是混合写集，不用纯文档 G-2 豁免。
完整目标组与业务 GREEN 尚未取得；任务 2 保存面的单 SAVE 技术目标已有下述真实 RED，
不能冒全部组已收集；setup、导入、环境与收集失败仍不算目标 RED。

两套门禁各跑整文件，不使用 `--test-name-pattern`，也不跑不存在的标签：

```sh
node --test tests/contract/prd-task-section-consumption.test.mjs
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/e2e/stage-runtime-five-stage-e2e.test.mjs
```

改前基线（2026-12-02 在本工作树逐文件实跑，读数按文件记）：
第一条 `node --test tests/contract/prd-task-section-consumption.test.mjs`
退出 0，`tests 7`、`pass 7`、`fail 0`。
第二条 `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 退出 0，13 项全过。
两条门禁都从绿基线出发；旧卡那条按标签过滤的门禁在现仓**两种失败同时存在**，
本卡把两份读数都留在这里，因为它们指向同一结论（这条门禁恒不执行目标断言）：
①本机 Node v24.14.0 实跑 `node --test -t ORACLE-PRD-CARD …` → `node: bad option: -t`，
退出 9，一条测试都没跑（Node 24 已无 `-t` 这个别名）；
②历史读数记「43 项全 skipped、退出 0」，那是能解析该 flag 的运行时下的形状。
两份都不构成任何 RED 或 GREEN。另注：`--test-name-pattern ORACLE-PRD-CARD`
同样危险——该名字在 `tests/` 下零命中，实跑仍退 0 且报 `tests 1 / pass 1`，
属空匹配假绿；所以本卡门禁只跑**整文件**，不加任何过滤参数。
四个影子文件不在门禁里，但同范围复跑要逐个记读数：
`tests/contract/prd-card-shape.test.mjs` 改前 1 failed｜20 passed（21）；
`tests/contract/ui-stage-build-prd.test.mjs` 改前 3 failed｜6 passed（9）；
`tests/contract/make-decision-flow.test.mjs` 改前 23 failed｜10 passed（33）；
`tests/contract/make-decision-flows.test.mjs` 改前 1 failed｜29 passed（30）。
前两个红归属 spec-prd 与 build-prd 当前正文的同步 owner；
后两个红归属根 `steps.json` 与其测试的同步 owner。
工作包五 D-6 说的「四条合同改动」本卡**只做一条窄迁**，其余三条不作迁移，
这是与 D-6 字面的实际差异，写在这里不藏：
唯一窄迁的是 `prd-task-section-consumption` 的「模板目录恰一文件」断言
（第 213—216 行 `readdirSync` 比对文件名，规划专用模板一落盘它必红，
归 T002 的 RED 与独立合同 owner 的窄迁）。
另三条不迁的理由各是：`prd-card-shape` 与 `ui-stage-build-prd` 的红来自
spec-prd 与 build-prd 当前正文未同步（上两行已归因），本卡的模板改动不碰
它们的断言对象；`make-decision-flow` 的红来自根 `steps.json` 多了
`required_evidence` 键（本卡不改根 `steps.json`，只改 planning 的 `steps.json`
且形状不变）。三条改后必须断言的期望本卡不写，因为本卡不迁它们——
写一份不落地的期望等于造第二套判据。
本卡不以它们的绿为门禁，也不改这些 oracle 凑绿；
任务交回后同范围复跑只判「无新增红」；影子文件出现新增红即停该任务，
把该红归因写进原件，再回本卡写主。
本工作树的 `node_modules` 没有 vitest，只有缓存目录；
所以第二条写相对路径 `../workflowhub/node_modules/vitest/vitest.mjs`，
从本工作树根指向兄弟主检出 `workflowhub` 的 vitest。
换机或主检出改名时按同一相对位置改这一处，不写死绝对路径。

任务 1、2、3 沿第一条，任务 4 沿第二条；
只跑其中一条不代表另一组验过，机器字段只列第一条也不改变这条义务。
重验结论落验收 1 与验收 2 的末态判词；
任务 2 的窄迁首判与任务 4 的新 case 首判都保持不动，不互相替换。

### 同输入正反例怎样判？

期望来自原需、规格验收九与十的原文，不由实施者自报结论生成。
副本由测试者在同进程受控 scratch 建、用、`finally` 收，原业务与历史只读。
复用现 temp-dir 唯一 owner 的前缀、身份、信号与残留回收规则，不新造清理器。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 真实任务七按旧入口的新完整同稿 | 任务节、五列地图与覆盖行各指到正文；读回四行与供件 | 缺件回同一旧 PRD 作者 |
| 移走新家或把第 98 行换回旧字段正文 | 旧入口读不到唯一标准，首动作落空 | 新家写主补实质，读点写主改回指针 |
| 任务节只有标题或只剩旧节指针 | 读不出独立结果、供件、四行与恢复 | 原作者补真实正文 |
| 新规划三处缺 task、覆盖空、只有路径 | 下游按地图打不开，或覆盖对不上 | 同一执笔补受影响增量 |
| 用首答冒最终答，或任一答是拒绝、改稿、另一稿 | 两次确认只剩一份，或展示稿与答复不同 | 在原确认点重新展示后取答 |
| 专用模板落盘但合同未迁 | `prd-task-section-consumption` 的目录恰一文件断言红 | 独立合同 owner 同批窄 TCR |
| 公开保存缺人选或选 complex，或原 ref 不可读 | `unsupported make-decision artifact` 或拒绝，目标外字节不变 | 本开发修原分支，不放宽安全实现 |
| 越界路径、symlink、硬链接或多链接文件 | 现 `nlink===1` 保护报错，目标外字节不变 | 只复用现 `ArtifactDir`，不改安全 owner |
| 旧版没有新规划分支 | 旧版只判其原支持面，不记伪 RED | 新版分支单列交付，不为旧版补造能力 |

只收到接口声明清单时，结论写明「只能核声明，不能发现未声明冲突」；
没有所需全文，不能把该面写成已完成。

### 完整方法改前改后怎样消费？

口径按[全局验证策略](../spec.md#全局验证策略)（第 841—877 行）：
before 取全部前写者交回后、本卡首改前的完整方法；after 取本卡最终完整方法。
不强制 165b 版本，不让旧法读新家，不让新法误读旧模板。
规则、模板与脚本按各自相配版本成组供给。
对整篇改写的 task-maker 派两个空继承作者，各只取一版完整方法，
同一真实原需输入，保存完整业务产物、作者身份、逻辑路径映射与实际读取调用原件。
新旧都支持的旧入口比较顺序、漏项、靠猜、输出与恢复；
旧版无新规划分支不算目标 RED，新规划只在新版单列真实交付。
planning 与根现有完整方法按同一口径入各自相配供件：
旧版只判其原支持面，新版新增文件链的完整交付由验收 2 整链单列判。
本卡对 planning 只做局部功能接入（展示前首调用、第七步持续调用、第九与十一步结果交回），
不另立 planning 的完整前后对照；完整对照归 P1 原有承接。
若 P1 实际未承接该完整对照，这一项记未来范围缺口，owner 是 P1 原父，
本卡不代签，也不把它压成已闭。
独立判者读原需与完整产物，不拿作者摘要或脚本字数读数当质量结论。

成本沿规格两条估算：旧链 20 活动分钟，新链 35 活动分钟，非历史实测。
共享准备 10 分钟、技术反例 10 分钟、受影响重验预留 10 分钟，
整法两个隔离作者各估 20 分钟，可在分离材料根并行，取并行最大 20。
按串并行调度的活动关键路径是 20＋35＋20＋10＋10＋10＝105 分钟；
两作者活动投入合计 40 分钟，全部执行者投入合计 125 分钟。
只派两个作者的口径与「完整方法改前改后怎样消费？」和验收 2 第三面一致：
本卡只对 task-maker 派隔离前后两作者，planning 不另立完整前后对照。
两者都是计划估算，前者不是全部成本总和，也不作预算硬帽。
真实任务输入属 M 档真实子集，坏例属 S 档受控变体，不代末阶段 L 档联合链。
实际工作与可控等待随本次原件记录，不拿估算当真实成本；
用户答复等待、审查等待与环境纯等待分别记，不当硬停手时限。

### 失败与回滚

新家不可读回 `spec-task` 作者修；旧模板或同作者损坏回本开发修同一对象；
合同 setup 失败回测试 owner，不改目标求绿；缺真新稿答复回原主会话，不代答。
共享路径插入冲突回前写者与 lead，保当前全部字节，不另造新节回避。
需要变更范围、验收或判据时交原决定人，只停相应决定路径。
回滚由唯一实施者只撤本卡增量，逐 hunk 核保前写者已交字节；
不整份 checkout，不删真实 PRD、tasks、覆盖或旧报告。
撤回增量后交付保持未完成，不能靠回滚后的旧合同绿称验收九或十通过。
不可逆步骤 N/A：本卡只改仓库内文本与窄允许面，没有写库、发布或改权限动作。

## 下一消费者拿什么继续？

- **下游**：P10 拿本卡的任务标准与旧入口真实消费面写普通链；
  P12 拿同一份真实 PRD、全部 tasks 与唯一附录 B 做两层文件审，
  不重新生成第二套任务或覆盖；
  P13 拿同一批真件做分型核对，不拿本卡结论替它判分型；
  P18 只加两句指针后最后整理来源表达；P19 只读本卡两条首判与最终字节。
- **残余与未闭环**：两次真答未取得，记 `incomplete`（事实与恢复条件见「未决事实」）；
  规划文件审的合法外源入口未注册，归 P12；
  影子文件改前共 28 个既有失败（1＋3＋23＋1），四份读数见「怎么验证？」；
  归属是 spec-prd、build-prd 正文与根 `steps.json` 的同步 owner；
  索引说明列仍写「两任务」，归索引作者。
- **供件期限**：对应下游开工当场；未到不拿目录、历史绿或摘要代，只停受影响调用。

P8 交的 `readDeclaredEvidence` 安全读取、七段四行、PRD 实际写入者与附录 B 对应覆盖
只证明原读口事实；P9 不改它的实现或自签它的验收。
真实新产物交给该现入口再读；读口不符回原 owner，产物不符回本卡作者。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成四个任务：
一个任务是能独立开发并独立验收的增量，做完一个就跑它自己那次回放，
过了再进下一个。
切法不按文件、不按步骤：任务 1 交「旧入口用上新标准」这一整条链，
新家、模板、登记与读点缺一就交不出同稿任务节，所以并成一卡；
任务 2 交规划方法与模板，任务 3 交整篇重写，任务 4 交公开保存，
四者各有自己的门禁与回放面。
四个任务的验收范围都是两条 AC 那几次回放的子集，不凭空多出 AC；
审查与终末验收仍按 Phase 一次；任务编号本 Phase 内从 `T001` 连续分配，
跨 Phase 引用写全 `Pn/Tnnn`。
编号沿用 P10 与 P12 已引用的身份：T001 仍是旧入口与任务标准，
T002 仍是新规划文件链，新增的保存与重写排在其后，不改前两号的含义。

### 任务 1：旧入口在一份真实规划书内用上唯一任务标准，旧模板只换指针

为什么这条能解决：旧入口第 98 行指向旧字段正文，新标准不存在；
只建新家不换读点，新标准就没有真实消费者；
只换读点不保旧模板，旧入口的同稿交付与五列地图会当场断。
真实输入：`workflows/build-prd/steps.json` 第 4 步声明、
`skills/task-maker/SKILL.md#expand-task-section` 与
`skills/spec-prd/templates/prd-template.md#task-section-fields` 的当前字节，
加执行父代理提供的任务七原需、五列地图与历史真答。
交付什么：`skills/spec-task/` 成为任务细节的唯一家，旧入口同稿消费它。
失败信号：模板成第四种卡；四行少对照物或丢故意弄坏；五列地图被改；
其余见卡末「输出 / 失败」。
不做什么：不接规划文件链与保存面（归任务 2），不重写 task-maker 全文（归任务 3）。
前置：P3/T001 交回内核与写法分工，P8/T001 交回读取分支；缺件只停本任务。
怎么做：
第一处写 `skills/spec-task/SKILL.md`：
先回答管什么、独立结果四要素、六字段内容、四行验收、前置供件读法。
六字段保为什么做、交付什么、不做什么、前置与依赖、怎么验收、风险与没定。
四行按目标、怎么操作、什么条件、怎样算通过，保对照物、独立复算与故意弄坏；
第四行保原证据落点整句，条件、否定、默认值与失败强度不缩短。
第二处写 `skills/spec-task/templates/task-template.md`：
一个具名文件，七段为为什么做、交付什么、不做什么、前置依赖、怎么验收、
风险与没定、具体改动点；前六段承接六字段语义，第七段写该任务的具体改点。
每个独立结果实际写四行；UI 条件命中仍写接线、视觉、组件三段。
不另建证据清单、工程 RED/GREEN 字段或假进度对象。
第三处登记：catalog 写 native 来源、版本与两真实 consumer 阶段；
bundle 列 `SKILL.md` 与 `templates/task-template.md`；reuse 加可读入口；
move-map 列职责、owner、consumer、原合同测试与删除条件；
manifest 只由现 generator 重生成，不手写投影。
新标准目录与模板不是已退役 `spec-tasks` 的复活，禁止改复数历史条目。
第四处改读点：第 98 行**保留**对 `prd-template.md#task-section-fields` 的引用
（合同第 2 项「模板与 task-maker 互相引用同一处」要这一对互引不断，删任一侧当场红），
只把该行的判据正文换成指新家实质节；原句的同稿与四要素要求不删，
也不把引用目标整个改成新家——改目标会同时打断互引与旧读法；
`skills/spec-prd/SKILL.md#任务卡与子任务` 的任务内容判据换纯指针，
整体旅程与结构仍归 spec-prd。
第五处保旧模板：头部、七节、附录 B/C、五列图、同稿任务节、空卡与样例、
UI 结构逐项保留。`每卡六个字段的内容要求固定如下` 段按列分开处理：
**字段名**与**写作预算**两列逐条留原处（旧合同与旧读者要这两列在场）；
**写什么／不写什么**两列是逐字段判据正文，改成一句指新家实质节，
不留在旧模板里（N-006／N-012 的唯一家要求）。
`task-section-fields` 锚与反向展开入口不动。
两条并列判据，缺一不算完成：一是模板消费区仍出现六字段名与四行四个词；
二是**六字段表的每行只剩「字段名｜写作预算」两列，写什么／不写什么两列在场即失败**。
第二条是表结构判据，由独立读者逐行读该表点名列残留；
不给字符串计数命令，因为「写作预算」列按上一条必须保留，
任何按关键词计数的写法都会把要留的那列算成残留，属自相矛盾的读数。
删掉任一项由独立读者报缺，不靠合同绿掩过去。
第六处加两句指针：`skills/spec-plan/SKILL.md` 写 Phase 工程任务与规划任务的
分工并指向新家；`skills/decision-log/SKILL.md` 写规划任务细节去新家，
不复制内容判据。
这两句 P8 已明确留本卡，不声称本来已有待替换的精确句。
第七处对齐模板 v2 的判级读点，**不改写法**：
依据是用户 2026-12-02 决定「模板 v2 归 P9」（此前该路径不在 19 张卡任何写入集里，
`grep -c` = 0；P4、P8、P18 三张卡都在「禁止改动」列点名它只读）。
写法「`- **级别选择与用户答复**：<…>`」已经定了，本卡不重写它、不改它的语义，
只把模板改成 P18/T004 的读点认得出的形状。T004 的两处读点按
`^\s*-?\s*(?:\*\*)?级别选择与用户答复(?:\*\*)?[:：]\s*(轻档|…)/m` 取级别，
所以要做三件，缺一即 T004 读不到：
①级别词必须在冒号后**第一个位置**同段出现，理由、用户实际选择、来源排在它后面；
占位提示照这个顺序写死，删掉「推荐级别、理由、用户实际选择、来源」这种不交待先后的并列；
②**只留这一行**，不得再出现一条 `- **推荐级别**：…`：推荐意见写进本行，
不另起第二行，否则 T004 抽出的两种写法会在同一份日志里冲突；
③在行内补一句「判级读点只读本行」的指向说明。
**行位、行数、节名一律不动**：第 36 行仍是「级别选择与用户答复」，
`### 全局未决` 仍在第 326 行，全文仍 395 行——新增说明并入既有行，不新增行；
六段结构、每包十项、四列表头原样保留。
判据（三件并列，缺一不算完成）：一是独立读者拿 T004 的命令
跑按新模板写的一份轻档日志，`level basis` 读得出「轻档」；
二是在该日志里再补一条 `- **推荐级别**：复杂` 后，读者按 T004 第⑤条看到
「不一致」并停该面，而不是静默取一；
三是模板仍 395 行、第 36 行与第 326 行仍在原位、六段与十项逐条在场。
把写法改义、把推荐级别另起一行、挪动行位或动六段与十项，都判 T001 未完成。
怎么验收：验收范围是验收 1，本任务单独可判，回放见验收 1。
证据：类型与落点见卡末「证据」字段，证明 N-006、N-008、N-012、AC-ROUTE-009。
下游（含何时停）：任务 2 用新家写规划任务与规划分支，任务 3 重写全文，
T004 判公开保存（不归任务 1 或 2）；
新家出现第二份判据即停并改成指针；旧模板形状被改动即停并回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P3；N-006、N-008、N-012；原 seq952 要求 spec-task 专写子任务细节；
  FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-022；AC-ROUTE-009。
- **输入**：P3/T001 当前内核与四支最小消费；P8/T001 兼容读器当前字节；
  真实任务七原需、已展示地图与历史答复由执行父代理提供，详情答案只给独立判者。
  producer 是同一旧 PRD 作者，consumer 是独立下游；
  在首判前交真实完整 PRD、标准读取与内容调用原件，缺件回各原 owner。
- **文件 / 符号**：`skills/spec-task/SKILL.md`、
  `skills/spec-task/skill-bundle.json`、
  `skills/spec-task/templates/task-template.md` 新建；
  `skills/task-maker/SKILL.md`、
  `skills/spec-prd/SKILL.md`、
  `skills/spec-prd/templates/prd-template.md`、
  `skills/spec-plan/SKILL.md`、`skills/decision-log/SKILL.md`、
  `skills/decision-log/templates/decision-log-template-v2.md` 修改；
  `skills/catalog.yaml`、`skills/reuse-registry.md`、
  `docs/architecture/move-map.json`、`repo-skills.manifest.json` 登记；
  `workflows/build-prd/skill-deps.yaml` 登记本阶段真实读用新家（不声明未读的技能）；
  符号是锚 `expand-task-section`、`task-section-checks`、
  `task-section-fields`；N/A — 方法与数据结构，无共享导出符号；
  只读符号 `projectRepoSkills`、`resolvePortableStageFiles`。
- **动作**：按上文七处顺序落：新家正文、七段模板、四处登记、第 98 行读点与
  spec-prd 纯指针、旧模板保形、两句新家指针、模板 v2 判级读点对齐；
  改到旧作者能只读新家写出一个任务、旧入口能交出同稿任务节、
  按本卡交回的模板 v2 写的日志能被 P18/T004 读出级别为止。
- **使用场景**：`build-prd 第 4 步作者`，在同一份 PRD 里写任务节的人｜
  第 4 步交出真实同稿任务节的那一刻｜`workflows/build-prd/steps.json` 第 4 步声明
  与旧模板 `task-section-fields` 一节｜看到读点落在新家实质节，
  同稿任务节、五列地图与覆盖行能交出来｜不做什么：不替规划链、不删旧任务节。
- **输出 / 失败**：旧入口在同一份 PRD 内读新标准；
  按本卡交回的模板 v2 写的轻档日志能被 P18/T004 的读点读出「轻档」；
  失败信号是新家只有节名、六字段并段、旧模板被替成三列、旧任务节先删、
  指针指空或 UI 三段改动；模板 v2 侧另有三条：级别词不在冒号后首位、
  推荐级别另起一行、或行位与六段十项被挪动。
- **边界 / 禁止改动**：不改 `workflows/make-decision/flows/small/` 全目录与同输入结果；
  不改 `runtime/stage/stage-content-contracts.mjs` 与
  `tools/cli/check-phase-acceptance.mjs`（由 P7 改）；
  不改 `tools/cli/check-stage-steps.mjs` 与其它 P8 reader；
  不改历史报告、复数 `spec-tasks`、宿主与事实 schema。
- **依赖**：P3/T001、P8/T001
- **测试层级 / 技能**：主技能 backend-testing；同稿消费面由独立读者读完整 PRD；
  合同面用下条 node:test；登记面另用
  `node tools/cli/build-skill-manifests.mjs --check` 复核，不作本卡门禁；
  无页面与服务面，理由是无该改动。
- **场景 / 夹具或服务**：正例是任务七按旧入口的新完整同稿；
  坏例是新家空标题、任务节只有标题、地图孤儿、指针指到旧节、旧模板被替成三列；
  副本在受控 scratch 建并 `finally` 收。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/prd-task-section-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；改前基线是 7 项全过、退出 0；
  RED 由「删掉旧模板任务卡节与第 98 行的互相引用」或「读点指向不存在的节」
  的单点状态产生，不是 setup 或导入失败。
- **RED 目标失败**：ORACLE-PRD-CARD；断言：把旧模板任务卡节与第 98 行的互相引用
  删掉一处，或把任务节四要素换成空指针时，合同第 2 项
  「模板与 task-maker 互相引用同一处」必须点名；断言须实际执行到达。
- **RED 证据**：理由是本任务改的是既有方法文字、模板与登记，无新增运行行为；
  风险为接手者误把「新家目录在场」当成标准已被旧入口真实消费；
  客观替代为独立读者按同稿 PRD 真读一遍任务节，并复放该合同；
  判据看四行、五列地图与覆盖是否各指到正文。
- **GREEN 判定器**：ORACLE-PRD-CARD；同命令 7 项全过，
  独立读者按验收 1 读出首动作、供件、四行与恢复。
  反向行为分两条，各由自己的判定器核，不混成一条：
  ①**机器可红**（合同第 2 项 `crossReferenceIssues` 真读
  `task-maker/SKILL.md` 与 `prd-template.md` 的互引）：删掉第 98 行对
  `#task-section-fields` 的引用、或删掉模板里对 `task-maker/SKILL.md`
  「展开任务分节」的反引，同一断言必红。
  ②**机器不可红、只由独立读者判**：整目录移走 `skills/spec-task/` 时，
  合同只读那三份文件、不读新家目录，7 项仍可全绿——
  所以「新家被实质消费」不得写成「同一断言必红」，它的判定器是
  验收 1 的独立读者与 §「同输入正反例」第 2、3 行，不是本命令。
- **证据**：planned: `quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-009` `doc` 行，落点 `AC-ROUTE-009/doc-1/`，含 `consumer-run/`。
- **覆盖上限**：只证旧入口真实消费新标准与登记一致；
  不证新规划文件链、保存面、外部审查与整篇重写。
- **停止 / 恢复**：新家出现第二份判据即停改指针；旧模板形状被改动即停并回本卡写主；
  读点指空即停；登记缺条即停，不先引用；合同 setup 失败回测试 owner；
  缺原需回原提供者；共享冲突回 P3 与 lead。
- **完成**：前置（不作完成条件）：新家、模板、五处正文、四处登记与
  模板 v2 判级读点对齐可回读，门禁有真实输出。完成条件（只写效果）：
  独立读者从真实同稿读出任务节、五列地图与覆盖，四行与供件可执行，
  且被下游接住；按交回模板写的日志被 P18/T004 读出级别；语义未判记 `incomplete`。

### 任务 2：新规划当次交出整体、具名任务与覆盖，两次展示各有真答

为什么这条能解决：规划要交独立任务，prd 只该留整体与导航；
没有专用模板与四个交付点，执笔只能把任务正文塞回 prd，
谈完仍没有可交下游的三处文件。
真实输入：`workflows/make-decision/flows/planning/SKILL.md` 与
`workflows/make-decision/SKILL.md` 的当前字节，加任务七原需与已切包。
交付什么：三处文件与两真答，加根路由表补句；
四步交付点的逐步写法见下「怎么做」。
失败信号：同一执笔之外的人写共享 PRD；task-maker 规划分支只写节名、
逐包不落具名 task 或覆盖行空；地图出现第四列或抄任务正文；
第九步拿首答冒最终答；steps 的 `step_slug`／`requires_user_reply` 形状被改。
公开保存的失败信号（缺人选、选 complex、越界、链接与历史）归 T004，不在本任务判。
不做什么：不改模板正文（归任务 1）、不重写 task-maker 全文（归任务 3）、
不接文件审与分型核对。
前置：任务 1 交回新家、旧模板与读点；P7 已交回阶段模板当前字节
（P7 是 P8 的登记依赖，P8 又是本 Phase 依赖，故索引 `依赖：P3、P8` 已含 P7 闭包；
本任务首次改 P7 交的字节前仍按共享表实际重读，不凭闭包推定）。
**本任务不等待任何 e2e 保存 case**：那条 case 是 T004 的开工前置，只挂 T004。
窄迁的时点是任务内的事件，不是开工前置，按序发生：
①专用模板先落盘 → ②合同第 6 项按旧断言必红（这正是本任务的 RED 目标，
是 T002 自己的 RED，不是 T004 的）→ ③独立合同 owner 交回窄迁 →
④同一命令复跑退 0。窄迁交不回时只停 ③④ 的 GREEN，不停 ①② 的 RED 取证。
怎么做：
先新建 `skills/spec-prd/templates/planning-prd-template.md`：
头部、七节与附录 B/C 与旧模板同义，只在真不同的节写正文。
地图节只写三列 `任务 | 一句话目的 | task 文件`，
并写清「路径可标待建」与最终双向无孤儿且覆盖有落点。
任务卡节只导航到具名 task 与覆盖行，不写任务详细版。
附录 B 保持四列，逐包回填真实落点。
并入 `skills/spec-prd/skill-bundle.json` 一行，集合与目录一致；
`skills/spec-prd/SKILL.md` 补一句模板选择：规划包用专用模板，
普通与旧入口用旧模板，由真实 caller 选择。
再在 `skills/spec-plan/templates/phase-template.md` 补同构一句：
任务文件与阶段文件都使下游按输入、交付、验法与失败恢复接手，
不复制任务细节标准正文。
再接 planning 与根：第五步开始、实际展示之前，
由现主会话向指定的唯一内容作者发第一次实际内容调用；
该作者执行 task-maker 规划分支并读 spec-prd 整体方法与规划模板；
输入是第四步方向骨架、全任务原需、已切包与共享定义，不等第七步产首图。
它交同一 PRD 的整体骨架与首版三列地图，各包路径可待建，不提前写任务详情。
未获真实答复只保草稿，不进方向审与任务详情；
拒绝、要求修改、取消、未答或确认的是另一稿都仍是草稿。
第五步真答与第六步方向审处置交回后，在第七步入口发第二次持续调用；
这一次持续到全部包详情交回，该作者自派各包收敛、研究与审查执行者，
包执行者只回本包草稿与两行增量，不写共享 PRD 或 tasks。
每包完成后由同一执笔重读当前 PRD，同批写具名 task、地图行与覆盖行，
再按下游读法回读同一对象。
中途失败保已写草稿与原错误，点名缺哪一件，不声称多文件事务成功；
恢复时重读真实三处，只补受影响增量，不重写前包字节。
第八步的既有决策细节审保对象是决策层调研、方向、方案、决定与顺序；
第七步不再把范围、依赖、验收、风险写成任务正文副本，
只留决定与指向具名 task 的指针；
任务正文只在具名 task 里，两处不一致时以具名 task 为准。
第九步展示全 PRD、全部 task、覆盖表与「与第五步的差异」，无差异也给来源理由；
旧地图答复不能替代本次最终答复。
第十一步把这些完整材料与两答原件交后续执行者，不再要求补跑 build-prd。
planning 的三处「不产 spec/Phase」保原句并加 PRD/task 例外，仍不实施。
steps 同步第五步展示前首调用、第七步第二持续调用与逐包三处结果，
以及第九、十一步实际结果与必要读取指针；
stage、step_id、step_slug、requires_user_reply 与 completion_evidence 形状不变。
根路由表行逐字保留，在表下补新交付句；跨级接管第 105 行读已有 PRD、tasks、
两真答与未完成项，保仅规划不授权实施，复杂十五步身份不动。
怎么验收：验收范围是验收 2 的第一面，本任务单独可判，回放见验收 2。
证据：类型与落点见卡末「证据」字段，证明 N-002、N-006、AC-ROUTE-010。
下游（含何时停）：任务 3 只重写 task-maker 全文并保形本任务加的规划分支两节，
不再动规划步骤；公开保存面（本任务交出的 prd 与 tasks 能不能存进业务根）归 T004。
地图出现第四列或模板成第二份索引即停并回本卡写主；
窄迁未交回只停本任务的 GREEN，不停其 RED 取证与开工。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P5；N-002、N-006；原 seq2685 题与 seq2692 真答；
  FR-ROUTE-012、FR-ROUTE-016；AC-ROUTE-010。
- **输入**：任务 1 交回的新家、旧模板与 spec-prd 当前字节；P7 交回阶段模板；
  独立合同 owner 交回的窄迁断言字节；
  任务七原需与已切包由执行父代理提供。
  producer 是同一规划执笔，consumer 是独立下游读者与规划文件审；
  首改前交，缺件回各原 owner。
- **文件 / 符号**：`skills/spec-prd/templates/planning-prd-template.md` 新建；
  `skills/spec-prd/skill-bundle.json`、
  `skills/spec-prd/templates/prd-template.md`、
  `skills/spec-plan/SKILL.md`、
  `skills/spec-plan/templates/phase-template.md`、
  `workflows/make-decision/SKILL.md`、
  `workflows/make-decision/flows/planning/SKILL.md`、
  `workflows/make-decision/flows/planning/steps.json`、
  `workflows/make-decision/skill-deps.yaml` 修改；
  **`skills/task-maker/SKILL.md` 在本任务加规划分支两节**（见「动作」第一件）；
  符号是步骤 slug `approve-outline`、`task-convergence`、`detail-review`、
  `approve-details`、`closeout`；owner 是 P9 唯一开发写手。
  分工边界：`prd-template.md` 只由 T001 改形状（本任务不碰它的模板正文，
  只在中列校验分支已落）；`spec-plan/SKILL.md` 与 `phase-template.md`
  的「新家分工一句／同构一句」归 T001 写、本任务只读回；本任务自己新增的是
  规划专用模板、bundle 一行、spec-prd 模板选择句、planning 四步、根两句、
  steps 同步与 make-decision skill-deps 一行。
- **动作**：第一件先给 `skills/task-maker/SKILL.md` 加规划分支两节
  （工作包五 D-1 的「与共用内核的关系」「逐包落盘」）：第五步展示前产首版三列地图
  与整体骨架、第七步逐包写具名 `tasks/T<数字>-<任务名>.md`、地图行与覆盖行，
  缺件时保草稿并点名缺哪一件；两节只写规划分支增量，与旧入口同稿分支并列、
  不复制旧同稿正文，锚名与节标题不动。
  第二件新建规划模板并并入 bundle 与模板选择句，再补阶段模板同构一句，
  再接 planning 第五、七、八、九、十一步与根两句，
  最后同步 steps 的形状不变项；旧模板全字节保留。
  规划分支的正文由本任务交，T003 重写全文时只许保形、不许删或改名这两节。
- **使用场景**：`p9-planning-chain-author`，规划路线第五到十一步的同一内容执笔｜
  第五步展示前要发第一次内容调用、而下一包任务还是空的这一刻｜
  `workflows/make-decision/flows/planning/SKILL.md` 与任务七原需、已切包｜
  看到三列地图、只导航的任务卡节与四列附录 B 可照写，两答各有原件｜
  不做什么：不改公开保存、不重写 task-maker 全文。
- **输出 / 失败**：规划当次交出整体、具名任务与覆盖；
  失败信号是第四列地图、抄任务正文、附录 B 不回填、确认位少一个、
  第九步展示过期稿或 steps 形状被改。
- **边界 / 禁止改动**：不改 `workflows/make-decision/flows/small/`；
  不改复杂十五步与 planning 11 slug 身份、`requires_user_reply` 布尔；
  不改 `tools/cli/stage-runtime.mjs`（归任务 4）；
  P7 阶段模板既有节名与顺序不动。
- **依赖**：T001
- **测试层级 / 技能**：主技能 backend-testing；合同面用下条 node:test；
  模板与方法语义面由独立执笔照模板写一份地图与一个任务；
  planning 文本与 steps 改动由验收 2 第一面人判，机器门禁只证模板一侧；
  无页面与服务面，理由是无该改动。
- **场景 / 夹具或服务**：正例是任务七已切包与一个真实包；
  坏例是第四列地图、抄任务正文、附录 B 空覆盖、专用模板当索引、
  第九步拿首答冒最终答；副本在受控 scratch 建并 `finally` 收。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/prd-task-section-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；改前基线是 7 项全过、退出 0；
  RED 由「专用模板已落盘、窄迁未交回」的单点状态产生，
  即合同「交付不新增第三次内容调用或第二份索引」必红，不是 setup 失败；
  窄迁交回后同一命令复跑退 0。
- **RED 目标失败**：ORACLE-PRD-CARD；断言：专用模板落盘后，合同
  「交付不新增第三次内容调用或第二份索引」必须点名模板目录出现第二份模板；
  断言须实际执行到达，空组不算。
- **RED 证据**：理由是本任务改方法文字与模板、无新增运行行为；
  风险为接手者误把「目录里多一个文件」当成合同已迁移；
  客观替代为独立执笔按新模板写一份地图与一个任务，并复放该合同；
  判据看三列地图、只导航的任务卡节与四列附录 B。
- **GREEN 判定器**：ORACLE-PRD-CARD；同命令经窄迁后 7 项全过，
  独立执笔按验收 2 交出首版地图、一个任务骨架与两答。
  反向行为拆两条：**模板目录再增第二份模板**时合同第 6 项必红（机器可红，
  它读的是 `readdirSync` 的文件名与文件数）；**地图加第四列**机器不可红
  ——目录断言只读文件名，不读表头，所以三列地图与「任务卡节只导航」
  改由验收 2 第一面的独立执笔与独立下游判，不写成「同一断言必红」。
- **证据**：planned: `quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-010` 第一条 `doc` 行，落点 `AC-ROUTE-010/doc-1/`，含 `consumer-run/`。
- **覆盖上限**：只证规划模板、三列地图与四步交付可照做；
  不证公开保存、整篇重写与内容质量。
- **停止 / 恢复**：地图出现第四列即停改回三列；模板成第二份索引即停；
  合同未窄迁回独立合同 owner；缺已切包回原提供者；
  steps 形状被改回原 flow owner。
- **完成**：前置（不作完成条件）：模板、bundle、方法正文与门禁原输出可回读。
  完成条件（只写效果）：独立执笔照新模板与四步交出三处文件与两答，
  附录 B 覆盖回填被下游接住；语义未判记 `incomplete`。

### 任务 3：task-maker 全文按读者可执行重写，改前改后各跑一遍

为什么这条能解决：只改读点与登记，读者仍要跨三套顺序猜下一步；
跳步与靠猜只有整篇重写加改前改后同输入消费才看得出来。
真实输入：`skills/task-maker/SKILL.md` 的改前与改后两份全文，
与 `../spec.md#全局验证策略` 记的真实业务输入。
交付什么：全篇一条顺序，每步三件；审查指纹保持取消，署名与发现保留。
逐步写法与三处指针判据见下「怎么做」。
失败信号见卡末「输出 / 失败」。
不做什么：不重选方向、不改步骤表与确认语义、不删角色或独立性、
不把共用定义复制回本技能、不改 spec-prd 全文（其份额按 spec 追踪归 P6 与 P10）。
前置：任务 1 交回的读点与任务 2 交回的根字节；改前改后两份全文可保存；
缺件只停本任务。
怎么做：
先保存改前完整方法作为 after 的配对版本，再按一条顺序重写：
每一步写清动作、做完长什么样、做错会看到什么，以及下一步从哪进；
角色与独立性、三个现锚、同稿旧义、两次内容调用、四行顺序、
全部否定与恢复条件原义保留。
共用工作顺序、八类影响面与三件交付只写一句指针，指当前内核，不复制也不互指。
再处理两处重复读，二选一或都做并写明原位置、复用的已定结论与允许重读的条件：
一是分节审查里两个审查者各答全套同一组问题，
现分工是一个只判与地图对不对得上，一个只判自己能不能执行；
二是展开动作重读当前决定、来源、地图与真实答复时，
重复取出同稿里已经读过的同一段（现方法第 108 行那一步）。
写不出原位置与复用结论就按未达成记，不另猜一处凑判据。
再核跨技能互指：原包十 D-6 的冻结句是不带 `-E` 的
`grep "见 phase-maker|见 decision-maker|见 task-maker" skills/`，
该句原字在 D-6 里不动。
这句原字不能直接当判据跑，两处缺陷都要说明：
它没有 `-r`，对目录直接报错（`grep: skills/: Is a directory`，退出码 2），
那个 0 是一条都没扫的空读；它也没有 `-E`，
基本正则把竖线当字面，读到 0 不等于三句都不在。
所以本卡判据是更严的同义命令
`grep -rEn "见 phase-maker|见 decision-maker|见 task-maker" skills/` 计数须为 0；
这是对 D-6 判据的可执行化，不改 D-6 冻结句本身，也不声称原命令字面可跑。
本次设计实跑：`-rEn` 那条为 0；不带 `-r` 的原句实跑退出 2 且 stderr 报目录错误，
读数作废。
两数都只作当前读数，不代改写后的判定。
最后用最终字节重验任务 1 的旧链与四合同，保中途首判原件。
怎么验收：验收范围是验收 2 的第三面，本任务单独可判，回放见验收 2。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-013、AC-ROUTE-010。
下游（含何时停）：P10 与 P12 读同一份最终方法；
三处复制回流或锚名被改即停并回本卡写主；旧链被重写破坏即停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P10；N-010、N-013、N-014；原 seq1808 双版本执行、
  原题 2397 与真答 2404；FR-ROUTE-020、FR-ROUTE-022、FR-ROUTE-023、FR-ROUTE-024；
  AC-ROUTE-009、AC-ROUTE-010。
- **输入**：任务 1 交回的读点、任务 2 交回的根字节；
  同一真实任务七原需与答复由执行父代理提供；
  before 是全部前写者交回后、本卡首改前的完整方法，after 是本任务最终完整方法。
  consumer 是两个隔离作者与独立读者；首改前交，缺件回各原 owner。
- **文件 / 符号**：`skills/task-maker/SKILL.md`；
  符号是三个现锚 `expand-task-section`、`task-section-checks`、`sectional-review`
  与节标题，锚名与标题不动，锚下必须非空正文；owner 是 P9 唯一开发写手。
- **动作**：按一条顺序整篇重写，每步三件；共用定义只指内核；
  两处重复读写明原位置、复用结论与允许重读条件；改前改后各留完整全文。
- **使用场景**：`独立方法读者`，拿到新旧两版全文、按同一真实输入各跑一遍的人｜
  技能改写完成、要判它能不能照着做完时｜
  `skills/task-maker/SKILL.md` 的改前与改后两份全文，加同一份真实输入｜
  看到首动作、顺序、输出与恢复两份可比，跳步与靠猜为零｜
  不做什么：不重选方向、不改步骤表与确认语义。
- **输出 / 失败**：全篇一条顺序、每步三件；
  失败信号是只改措辞、仍有三套顺序、三处指针改回正文、
  `-rEn` 计数不为 0 或锚名被改名。
- **边界 / 禁止改动**：不改 `workflows/make-decision/flows/small/` 全字节与同输入结果；
  不改 `workflows/build-prd/steps.json` 与 planning 的 `steps.json`；
  不改 P3 内核正文、`skills/phase-maker/SKILL.md` 与其它四支单元技能；
  不改 `skills/spec-prd/SKILL.md` 的语义面；不改或删已有原失败与历史报告。
- **依赖**：T001、T002
- **测试层级 / 技能**：主技能 backend-testing；同输入新旧隔离消费；
  合同面用下条 node:test；无页面、服务与浏览器面，理由是无该改动。
- **场景 / 夹具或服务**：正例是同一真实任务七原需与答复；
  坏例是只改措辞、三套顺序并存、指针改回正文、锚名改名；
  两个隔离作者各只读一版，副本在受控 scratch 建并 `finally` 收。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/prd-task-section-consumption.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；改前基线是 7 项全过、退出 0；
  RED 由「把四行验收或供件定义删成三行、或把共用顺序复制回本技能」
  的单点状态产生，不是 setup 或导入失败。
- **RED 目标失败**：ORACLE-PRD-CARD；断言：把 task-maker 的**四行验收或
  供件定义删成三行**时，合同第 1 项 `fourPartIssues`
  「模板与 task-maker 同处定义…四行验收」必须点名；断言须实际执行到达。
  另一类单点状态**不由本命令触发、本卡不写成必红**：把共用顺序复制回本技能、
  或删掉一步的失败信号，合同第 6 项 `limitIssues` 读的是
  「第三次内容调用」「第二份地图」「模板目录恰一文件」三件，
  不读顺序复制与失败信号——这两项改由 §「同输入正反例」第 2、3 行与
  独立读者判，不冒充机器门禁。
- **RED 证据**：理由是本任务只改方法文字、无新增运行行为；
  风险为接手者误把行数变短、字段填满当成读者已能照着走完；
  客观替代为两个隔离作者按改前改后各跑同一真实输入，
  再由独立读者复放顺序、漏项、输出与恢复；
  判据看两份完整产物与三处指针计数。
- **GREEN 判定器**：ORACLE-PRD-CARD；同命令 7 项全过，
  两个隔离作者各交完整产物，独立读者判新版跳步与靠猜为零。
  反向行为只写机器真能红的那条：把四行验收或供件定义删成三行，
  合同第 1 项必红。顺序复制回流与失败信号缺失由独立读者判，
  不写成「同一断言必红」。
- **证据**：planned: `quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-010` 第三条 `doc` 行，落点 `AC-ROUTE-010/doc-3/`，含 `consumer-run/`。
- **覆盖上限**：只证 task-maker 一份可照着走完；
  不证 spec-prd 全文、规划四步、公开保存与 provider 可用。
- **停止 / 恢复**：三处复制回流即停改指针；锚名或标题被改即停改回；
  旧链被破坏即停并回任务 1 写主；缺真输入回原提供者。
- **完成**：前置（不作完成条件）：改前改后两份全文与门禁原输出可回读。
  完成条件（只写效果）：两个隔离作者的完整产物被独立读者判过，
  新版跳步与靠猜为零、三处指针计数为 0；语义未判记 `incomplete`。

### 任务 4：认证规划任务的公开保存只放行规划书与独立任务

为什么这条能解决：规划谈完的文件现在存不进去；
只有身份与级别两个条件都成立才放行，才能既存得住又不放开别的路线。
真实输入：`tools/cli/stage-runtime.mjs` 的现 artifact 分支、
`runtime/task/final-chain-runner.mjs` 与 `runtime/task/final-chain.mjs` 的当前字节，
加一个认证规划任务的材料根。
交付什么与失败信号见卡末「输出 / 失败」与「动作」；
不改规划步骤与根（归任务 2）、不改模板（归任务 1、2），
其余禁改范围见卡末「边界 / 禁止改动」。
前置：任务 2 交回的四步、根与规划分支；原测试 owner 在本任务开工前，
在 `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 加一条真实规划保存 case
并交回字节（补不上时停本任务，不停任务 1 到 3）。
第二条门禁的 runner 也是本任务前置：本工作树 `node_modules` 无 vitest，
须能从本工作树根按 `../workflowhub/node_modules/vitest/vitest.mjs` 取到；
取不到时记 `unavailable` 并停本任务第二条门禁，不把取不到 runner 记成被审改动不成立。
怎么做：
只在 `tools/cli/stage-runtime.mjs` 现 artifact 分支加窄允许面；
身份、级别与拒绝面的完整设计以
[实现设计（全局权威）](../spec.md#实现设计全局权威) 的保存面为准，
本卡不复制第二份，只落四件。
一是只对 post 且 stage 为 make-decision 的新增规划 PRD 与 tasks 面放行，
放行 `prd.md` 与根内 `tasks/T<数字>-<任务名>.md`。
二是保 `readTaskTypeFromDecisionLog` 的规划身份，与
`runFinalChainCheck` 的 `level.declared=true` 且 `value=planning`，
两个必要条件同时成立才放行。
三是复用 `ArtifactDir` 与 `material-workspace` 的安全 I/O，
不改 `nlink===1`、别名拒绝、历史只读与目标外字节不变；
负例按 spec 保存面清单执行，本卡不再抄一遍。
四是身份依据沿 `skills/decision-log/templates/decision-log-template.md`
第 82—96 行与 `skills/decision-log/SKILL.md` 第 24 行；
用户 seq815 与四档原 A 决定人选，身份 planning 与有效 level planning
为分别必要条件，不因根选择、本文或旧冻结负控倒推用户。
未消歧材料回原来源 owner 读原答处置，保未选与未验证；
不另造 entry 字段、路线分类器或许可对象。
此窄 producer 分支由 lead 实际回信确认归本卡；此前无别 Phase 认领；
P8 先交同文件读取分支，本卡后接写允许面，安全实现只读。
这只证明实际能存业务文件，`status` 未投影这些文件，不作业务完成依据。
怎么验收：验收范围是验收 2 的第二面，本任务单独可判，回放见验收 2。
证据：类型与落点见卡末「证据」字段，证明 N-002、N-008、AC-ROUTE-010。
下游（含何时停）：P12 与 P13 拿落盘原字节做后续审；
公开面拒绝回本开发修原分支，安全保护不放宽；三处不同步回任务 2 执笔。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P5、CARD-P10；N-002、N-008；
  原 seq2685 题、seq2692 真答与用户 seq815 人选；
  FR-ROUTE-012、FR-ROUTE-016、FR-ROUTE-018；AC-ROUTE-010。
- **输入**：任务 2 交回的步骤、根与模板；独立合同 owner 交回的新 e2e case；
  `tools/cli/stage-runtime.mjs` 与两个 level 读器的当前字节；
  认证规划任务的材料根由原主会话提供。consumer 是公开保存调用者与下游读者；
  首改前交，缺件回原 owner。
- **文件 / 符号**：`tools/cli/stage-runtime.mjs`、
  `tests/e2e/stage-runtime-five-stage-e2e.test.mjs`（受让面，由独立合同 owner 写）；
  符号是 `isDesignArtifact`、`readTaskTypeFromDecisionLog`、
  `runFinalChainCheck`、`levelInput`、`resolveLevel`；
  只读后三者，不改其实现。
- **动作**：只在现 artifact 分支加窄允许面与拒绝面；
  身份与 level 两个必要条件同时成立才放行；安全实现与 level 读器只读。
- **使用场景**：`p9-public-save-caller`，要保存规划 PRD 与 tasks 的那个调用者｜
  认证规划任务落到要保存 `prd.md` 或 `tasks/T1-*.md` 的那一刻｜
  `tools/cli/stage-runtime.mjs` 与认证规划任务材料根｜
  看到原字节进根、拒绝面点名且目标外字节不变｜
  不做什么：不改规划步骤、不改模板、不改安全实现。
- **输出 / 失败**：认证规划任务当次落 `prd.md` 与具名 tasks；
  失败信号是缺人选或选 complex 也放行、越界或链接被写、解析错误被回退成 planning。
- **边界 / 禁止改动**：不改 `runtime/evidence/artifact-dir.mjs`、
  `runtime/task/material-workspace.mjs`、`runtime/task/final-chain-runner.mjs`
  与 `runtime/task/final-chain.mjs` 的实现；不改复杂十五步与 planning 11 身份、
  确认布尔、`flows/small/` 全字节与同输入结果；不接文件审与分型核对实现。
- **依赖**：T002
- **测试层级 / 技能**：主技能 backend-testing；公开行为面用下条整文件 e2e；
  无 UI 与浏览器面，理由是无该改动。
- **场景 / 夹具或服务**：正例是认证规划任务的 post 落盘；
  负例是缺人选、选 complex、原 ref 不可读、跨根同 ref 不同字节、声明 hash 不符、
  越界路径、symlink、硬链接、多链接与 pre 或 history；
  隔离认证 task 由测试 owner 同进程管理，`finally` 只收自有 scratch。
- **RED/GREEN 门禁命令**：`node
  ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/e2e/stage-runtime-five-stage-e2e.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；改前基线是 13 项全过、退出 0；
  新 case 加入后，窄允许面未接通时它必须 nonzero；
  RED 由该 case 的 unsupported 断言产生，不是 setup 失败。
- **RED 目标失败**：ORACLE-PRD-CARD；断言：认证规划任务保存 `prd.md` 或
  `tasks/T<数字>-<任务名>.md` 时，窄允许面未接通必须报
  `unsupported make-decision artifact` 并保目标外字节不变；
  接通后同一命令退 0；断言须实际执行到达。
- **RED 证据**：理由是本任务只改既有方法与一个只读保存分支；
  风险为接手者误把保存成功当成内容质量与两真答都已发生；
  客观替代为独立执笔按第五到九步真走一次，并复放落盘与拒绝面；
  判据看原字节、两真答与目标外字节不变。
- **GREEN 判定器**：ORACLE-PRD-CARD；同命令退 0 且原字节可读；
  独立执笔按验收 2 交出三处文件与两真答，独立下游据此开工；
  反向行为：去掉人选或改成 complex，同一断言必红。
- **证据**：planned: `quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-010` `flow` 行，落点 `AC-ROUTE-010/flow-2/`，含 `consumer-run/`。
- **覆盖上限**：只证公开保存与拒绝面；不证方法文本、内容质量、文件审与分型核对。
- **停止 / 恢复**：公开面拒绝回本开发修原分支，安全保护不放宽；
  缺新 case 只停本任务；级别未消歧回原来源 owner，不以模型判断代；
  共享冲突回任务 2 与 lead。
- **完成**：前置（不作完成条件）：分支正文、新 case 与门禁原输出可回读。
  完成条件（只写效果）：认证规划任务真落两处原字节，
  拒绝面点名且目标外字节不变；语义未判记 `incomplete`。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，
拿改完的方法或模板与真实规划件，按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场。
两次回放各出各的原件，互不代替；旧入口与规划链各一次，
规划链那次再分三面，各面落自己的目录。
每条 AC 按面各留一类证据、各落一个目录；同一 AC 的多面在同一份
`index.json` 里各占一行，不合并成一行。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的
「证据：放哪、叫什么、证明什么」一处。
文档与方法类证据必须含 `consumer-run/`：那是没参与写的人照产物做出来的东西。
「根本没做」长什么样：只写审查说明、只交空任务节、没打开真实 PRD、
没派文件审、拿旧一轮证据顶这一轮。
即使命令退 0、地图与覆盖标题都在，仍判对应层没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
写集是方法、模板与一个窄保存分支，仓库根无 `apps/` 目录
（`ls -d apps` 退出 1，2026-12-02 实读），依据是全局非 UI 判断。

<a id="ac-route-009-old-entry-replay"></a>

### 验收 1：AC-ROUTE-009 旧入口在一份真实规划书里真的用了新标准

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：分两段，**两段都要**，任一段不做即不通过。
  第一段是**同作者生产回放**（AC 要的「原同一作者在同一 prd 内完成」）：
  由原 build-prd 作者本人，按旧入口重走第 2 步画地图 → 取得**当前稿**真实答复 →
  第 4 步在同一份 `prd.md` 展开任务节，两次内容调用各有回执；
  这一段证明同作者与两次调用保全，历史答复只用于恢复输入范围、
  不替代当前稿答复（若原作者不可取得，此段记 `incomplete` 并写明恢复条件，
  不得用第二段冒充）。
  第二段是**独立读者复现**：`p9-old-entry-reader` 没写本卡、没参与任务 1 的实施，
  在本阶段最后变更落盘后，只拿任务 1「文件 / 符号」里新建的**三件全部**
  （整个 `skills/spec-task/*` 目录：`SKILL.md`、`skill-bundle.json` 与
  `templates/task-template.md`，不挑其中两件）、
  `skills/task-maker/SKILL.md` 第 98 行与
  `skills/spec-prd/templates/prd-template.md#task-section-fields`，
  按旧入口第 4 步写一次同稿任务节，读回四行与供件；
  这一段证明标准对新读者可执行，不证明同作者链。
- **测试数据从哪来**：执行父代理提供任务七完整原需、`presented-task-map.md`、
  `map-questions-and-replies.json` 与历史真答；
  模板 v2 一侧取 `skills/decision-log/templates/decision-log-template-v2.md`
  的交回字节，按它写一份轻档日志副本给 P18/T004 的判级读点跑；
  引用与 sha256 由测试者写进
  `quality/evidence/build-code/P9/acceptance/AC-ROUTE-009/use.json`。
  坏例只在他自己的同进程 scratch 里对副本做单点变体：
  移走新家、任务节只留标题、地图孤儿、指针指回旧节。
- **怎样算通过**：`use.json` 的中断点为空，且结论各指到具体正文或覆盖行：
  新家被实质消费、独立结果与供件可执行、四行有对照物、独立复算与故意弄坏；
  第一段有**同一作者**从地图到任务节的两份回执与当前稿答复，
  第二段有独立读者写出的任务节；两段缺一即不通过。
  只做第二段（陌生人仿写）不算证明「同作者与两次内容调用保全」。
  同目录的 `consumer-run/` 里是他真写出的任务节、地图与覆盖；
  `consumer-run/receipt.json` 写清下游 `p9-old-entry-consumer` 拿它做了什么、
  产物落在哪；被下游接住才算通过，做得出但被退回算不通过。
  **模板 v2 这一面另判，不许并进上面那句「被下游接住」**：
  下游是 `p18-level-reader`（P18/T004 的判级读点），它在「新日志刚写完、
  要跑材料检查判轻档能不能跳过整套材料」那一刻拿这份模板产出的轻档日志，
  真实动作是**跑一次 `node tools/cli/run-checks.mjs --material-root=<那份日志所在材料根>`
  并读出 `level basis` 行里的级别词**，不是只打开模板看行在不在。
  产物落 `AC-ROUTE-009/consumer-run/`：那份按新模板写的轻档日志、
  该次运行的原始输出、以及读者据此写下的「读出的级别／读不出时的具名缺口」三件。
  三件齐且读出「轻档」才算这一面过；读者打不出级别、或只贴模板原文、
  或拿 T004 尚未实现的脚本来跑却记成已读出，均判这一面没发生。
  第一条门禁命令退 0 只作前置。
- **证据是哪一份**：`quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-009` `doc` 行，落点 `AC-ROUTE-009/doc-1/`。
- **谁判**：`p9-outcome-judge`，未参与写卡与实施的独立判者；
  只读上述原件与三处方法正文，判这份证据能否证明旧入口真的消费了新标准。
- **什么条件停手**：写不出任务节或指不到具体正文时停该处方法改动，
  回本卡写主补对象；缺真实 PRD 回执行父代理；
  下游退回则该条记不通过。
  两条反假绿线：命令退 0 但输出为空即停，拿旧一轮证据顶这一轮即停。
- **证明哪几条需求**：N-006、N-008、N-012；
  FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-022；AC-ROUTE-009。
- **根本没做**：只交空任务节或只改目录名——判不通过，因为 `consumer-run/`
  里读不到他写出的四行与覆盖行。

### 验收 2：AC-ROUTE-010 新规划当次交出可接手的三处文件

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：三面各由一位没参与实施的人真用一次，均在本阶段最后变更落盘后。
  第一面 `p9-planning-chain-consumer`：拿改完的
  `workflows/make-decision/flows/planning/SKILL.md`、规划专用模板，
  以及**实际生产任务所需的其余方法**：
  `skills/task-maker/SKILL.md` 的规划分支两节、整个 `skills/spec-task/*`
  （标准正文与任务模板）、`skills/spec-prd/SKILL.md` 的整体方法；
  按第五步展示首版地图、第七步逐包写三处、第九步展示全部与差异、
  第十一步交下游；三处文件在受控材料根直写，不经公开保存面，
  公开保存由第二面单独判；两次答复由原主会话真实取得。
  供件只给 planning 与模板、不给 task-maker 规划分支与 spec-task，
  等于让陌生人猜任务正文从哪来，本面即不成立。
  第二面 `p9-public-save-caller`：在受控认证任务里按第二条门禁的 e2e
  真走一次落盘并重读原字节。
  第三面 `p9-method-reader`：两个隔离作者各只读改前或改后
  `skills/task-maker/SKILL.md`，按同一真实输入各跑一遍。
- **测试数据从哪来**：同一真实任务七输入映射到已定规划包；
  唯一执笔交本次 PRD、task 与覆盖；原主会话交第五与第九步展示后的真实答复；
  第三面的改前与改后 `skills/task-maker/SKILL.md` 全文与同一真实任务七输入，
  各存一份到 `AC-ROUTE-010/doc-3/` 的本次使用记录；
  引用与 sha256 写进
  `quality/evidence/build-code/P9/acceptance/AC-ROUTE-010/use.json`。
  坏例在受控副本上做：删一个 task、清空对应覆盖、改成只有路径、
  用首答代最终答、任一答复是拒绝或确认的是另一稿。
- **怎样算通过**：`use.json` 的中断点为空，且三面各指到自己的产物与覆盖行；
  两次答复都核到「明确同意当次展示稿」，不只核两份答复存在；
  独立下游只按地图打开真实任务，复述并执行首动作、依赖、验法与缺件恢复；
  公开保存的原字节与拒绝面各点名；
  两个隔离作者的完整产物可比：新版跳步与靠猜皆为零，
  且**其余已定比较项一项不差于旧版**（首动作、顺序、输出、恢复四项逐项对；
  任一项退化即不通过，不只看两个零值）。
  第三面还要各留两件可判读数，缺一即该意图未兑现：
  **N-013**——新版 `task-maker` 里点名了哪一处重复读被去掉
  （原位置、复用的已定结论、允许重读的条件三件齐），
  且作者在本次真实单元里同批发出同源独立与异源两路、两路回件互不含对方发现；
  **N-014**——本次真实单元交付里聊天方案卡、真实审查原件与固定路径业务产物
  三件同批可见，且贴卡后不待确认即继续，未把十一格卡或日志十项套到 task-maker 上。
  这两件是行为读数，不由「指针写在卡里」代替。
  各面自己的落点目录里各有 `consumer-run/`
  （`AC-ROUTE-010/doc-1/`、`doc-3/`、`flow-2/`），不是共用顶层一份；
  第一面那份是下游据此开工的第一步产物与 `receipt.json`，
  写清 `p9-next-package-consumer` 拿它做了什么、落在哪；
  被接受才算通过；三面任一面不成立即不通过。
  第二条门禁只作结构前置；影子文件的既有红逐因披露，不作本 AC 依据。
- **证据是哪一份**：`quality/evidence/build-code/P9/acceptance/index.json` 的
  `AC-ROUTE-010` `doc` 行与 `flow` 行；
  落点 `AC-ROUTE-010/doc-1/`、`AC-ROUTE-010/flow-2/`、`AC-ROUTE-010/doc-3/`，
  三面各写各的 `verdict.md`，同一判者判、三面互不可见。
- **谁判**：`p9-outcome-judge`，同一判者；两次回放互不可见按可执行的方式落：
  三面各写各的 `verdict.md`，判者按面序作答，每面作答前不读另两面的
  `verdict.md` 与 `consumer-run/`，只读该面原件与四处方法正文，
  判完一面落盘再开下一面；「互不可见」是**不读另两面裁决与产物**这一条，
  不是要求判者忘掉自己上一面的记忆——后者做不到，写成做不到的判据等于没有判据。
  上一面结论可作本面偏差的提示写进 `verdict.md`，但不改写本面读数。
- **什么条件停手**：三处缺件回同一执笔补受影响增量；两真答缺失回原主会话，
  不由代理代答；任务类型为规划但缺人选、选 complex，
  或原 ref 不可读、跨根字节歧义、声明 hash 不符，以及越界、链接与历史，
  均保新增写面拒绝且目标外字节不变；公开分支失败回本开发按原保护修。
  两条反假绿线同上；答复未到只保相关路径草稿，其它安全准备继续。
- **证明哪几条需求**：N-002、N-006、N-008、N-010、N-013、N-014；
  FR-ROUTE-012、FR-ROUTE-016、FR-ROUTE-018、FR-ROUTE-020、FR-ROUTE-022、
  FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-010。
- **根本没做**：只谈完方向而没有本次 PRD、task 与覆盖——
  判不通过，因为 `consumer-run/` 里没有可开工的任务，也没有两答原件。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；
  卡与索引可读后，同批同时发出同源冷读与对抗、异源独立判断两路，
  两路互不看对方发现，各自回原件给本执行者；
  实质 finding 由原作者修，原审者只复验受影响面一次。
- **三件同批可见**：本卡每次单元交付同批贴聊天方案卡、交审查原件与业务产物；
  贴卡不等确认，也不代独立质量；十一格卡与日志十项不在此列。
- **哪一段与谁并行**：本卡设计不与其它 Phase 的落卡并行；
  任务 1 交回后任务 2 才能开工；任务 3 依赖任务 1 与任务 2；
  任务 4 依赖任务 2；
  四个任务串行，只读复核与独立判读可并行。
- **未来两层怎么派**：每个任务由唯一实施者按序做，
  独立测试者与独立判者各拿原件判，不由实施者兼。
  预算只读 `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不在本卡重抄人数上限。
- **超过预算写理由**：若某任务因真实变更需要重开一轮，
  由 lead 按内核 R1 判并写理由与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：两次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；
  修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **异源当前状态**：沿 003 路线指南与 070 到 025 的原记录，
  派发前 `blocked_before_dispatch`，`provider_attempts=0`；
  没有合法单路时不重试、不改宿主，保真实 `unavailable`，
  不称外部已审或全面 PASS。

### 单 SAVE 预写目标读哪一份？

先读下表四件，其余数字编号都是历史追溯。

| 原件 | 读法与用途 |
| --- | --- |
| 保全索引 009 | [原件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/worktree-consolidation/2026-12-01-009-s-preserved-source-and-reconstruction-index.json#L103) 的 `source_items[5]` 是定位入口 |
| 793 原始差异 | [原件](/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/tests/2026-11-30-793-test-preparation-t010-declared-plan-source-diff.output)，完整当前源 |
| 048 交回件 | 任务根 `quality/evidence/build-plan/test-preparation/2026-11-30-048-t010-declared-input-reviewed-handoff.md`；本源的使用边界与交回人 |
| 792 目标红 | 任务根 `quality/tests/2026-11-30-792-test-preparation-t010-declared-plan-target-red.json` 及 `.output`；最小 SAVE RED |

当前唯一源是 793 差异及其 a746 摘要。
原测试作者的当前候选源码沿上表保全索引 009 的 `source_items[5]` 定位。
登记 13652 字节、218 内容行，
sha256=a746178242a31a8fe4b955b812d1b1689d46529219b6f11807a58ddc2529f193；
源可恢复，不要求旧 S 目录继续作为当前可执行文件位置。
沿原 051，a746 只是授权隔离预写候选，正式用户采用答复待完整计划最终确认；
技术审查、保全及导航迁移不代该答复，也不授产品实施。
它是本卡任务 2 公开保存技术子目标的独立入口，沿 ORACLE-PRD-CARD；
原业务门禁、旧 e2e、Vitest 与四合同保留；新 test 不进 26 实施写集。
793 完整当前源 diff 只作同稿传输，不产生第二评分权威；
旧 622 保前版本历史，实现者不得改当前冻结评分源或传输副本。
当前版本与实际审查沿任务根
`quality/evidence/build-plan/test-preparation/`：
045 登记 current a746 与 prior beaae；046 是实际工程 bounded pass；
047 接受当前稿加 792 一个最小 SAVE RED；048 交当前唯一源与未达范围。
043 原独立 Spec 与 044 原独立 Standards 只保预应用批准；
随后原唯一 test owner 精确应用 041 的 B，不以预应用批准或 773 替代实际稿审查。
B 只增真实受控 entry 与 choice 原件、七 facts、native level 读回与诊断，
不手填 verified 类布尔；原 loop、名字、给定表达式、expectedType、拒写 bytes 与评分尾段保字节。
ordinary 继承 planning 后给定全集确变，043 按身份真源允许保拒写评分，
不能以 assert 同字自证整个输入未变；039 与 040 候选 A 未准、未应用。
旧 beaae、621、622 与 025、026、027 均保旧 type-only 时点，
旧稿无 level 不作修后正例，不追改历史判词。
当前实际原件是上表的 792 目标红，同目录 793 为完整当前源传输。
792 实际 planning 身份、native level planning 与 declared true、
受控 ref 与七 facts 可读；认证 status 与旧 build-prd 完整 PRD 控制通过，
仍不冒真人选路或业务 producer。
具名 SAVE 第 192 行 expected 0 与 actual 1，
原 CLI 第 2449 行报 unsupported make-decision artifact；
3 个 Node 节点中的另一个 fail 为父聚合，仅一个目标失败。
194 至 214 的 Task 成功 ref、精确 bytes、不造 index、同阶段 PRD 及
ordinary 与 no-type 拒写全未达；ordinary 虽继承有效 planning 选择，
尚未实际执行拒写，不宣 AND 拒绝已实证。
planning 身份缺 choice、选 complex、坏 ref、语义歧义、路径、链接、history 与旧面矩阵仍未验，
不泛称 native 自动检测冲突，不报 077 全面闭合、安全 GREEN 或业务 AC 通过。
792 的历史 observedSourceRoot 是
`/Users/Hugh/Hugh/Project/workflowhub` 同 base 165b 干净源码，
历史执行 cwd 是 `/Users/Hugh/Hugh/Project/workflowhub-build-plan-test-prep-20261130`，
仅原 792 观察，其原 cwd 与 argv 不追改，也不作未来实际 cwd。
165b 只保历史基线，不冒验当前工作树或未来 GREEN。
未来仍须原 provider 核当时实际实施 SourceRoot、依赖与 fixture HEAD 数据，
只读原件与首产品 hunk 前实际禁写保护仍按原供件责任物化。
未参与实现的独立测试者执行并读回实际 argv、cwd、source_root 与 head。
显式 currentSourceRoot 必须是当时合法实际实施工作树的绝对路径，
不能沿 621 或 792 设计 main 求未来 GREEN，也不能省略 SOURCE_ROOT 误读临时源默认仓根。
未来先由原 provider 从 009[5] 所指 793 的 new-file 单 hunk 取 N 条新增行，
各剥首个 `+`，按 LF 且保末 LF 还原 Buffer，核 13652 字节和上述 sha；
原始 diff 本身不能作为 mjs 运行。
用现 `createTrackedTempDir` 在工作树 `tests/` 外 scratch 临时物化同 basename 的
`planning-artifact-consumption.test.mjs`；
实际 mjs 脚本文件自身以 `flag: 'wx'`、`mode: 0o600` 独占创建，
helper 的 marker 不能替代脚本自身的该创建；
同生命周期交原独立 tester 读与 hash，并在合法消费终态由原 owner 回收；
不落仓库 `tests/`、不新归档六稿，也不为源码恢复另建 worktree 或 branch。
原 provider 须核显式 SOURCE_ROOT 对应真实实施工作树的
SDK、CLI、defs、template、data 与依赖完整组，
不以一个 CLI hash 或保全可恢复冒组匹配已验；原生 fixture 的 clone main 与 HEAD 语义不改。
未提交定义不自动进入该 clone；错配回原 owner 最窄 setup 或 TCR，不 overlay 凑 commit。
原 tester 在实际核过的工作目录 capture 并记真实 cwd，参数用以下模板，填实际绝对路径；
用 argv 调用而非交 shell 解释，不加 `-t` 或其它过滤：

```text
/usr/bin/env
WORKFLOWHUB_T010_SOURCE_ROOT=<当时已核完整组的真实实施工作树绝对路径>
/usr/local/bin/node
--test
<原 provider 同 scratch 生命周期已核字节的 planning-artifact-consumption.test.mjs 绝对路径>
```

当前源码 12 至 20 行从 currentSourceRoot 导入现 SDK 与 level reader 并取 CLI，
33 至 50 行从真实旧 PRD 模板构造 Task，83 至 105 行保存受控 entry 与 choice
并 native 读回 level；这不是未来真实规划作者作品或两真答，
受控原件不认证真人身份。
fixture 取该根 HEAD，由其 main ref 起共享 clone，再以实际 baseline 建工作树；
可测非 main 分支或当前未提交 CLI、parser 与模板，不要求先 merge 或提交产品。
供件须有 main ref 且 HEAD 对象可达；fixture 只带 HEAD 树和受控输入，
其它未提交 defs 与 config 不自动进入临时仓库，不能凭 HEAD 加 CLI hash 冒整组适用。
若行为依赖这些字节，由原供件者比对并向原 owner 恢复最窄装配或必要 setup TCR；
不自动 overlay，不改评分求绿，不先提交产品求绿。
首个产品 hunk 前，原测试作者负责物化并核实只读供件、依赖与 SourceRoot 适用性，
交实际测试禁写保护的证据；实现者不获评分改写权。
045 明确 mode 600 非强制、readonly copy 尚未物化；实施工作树禁写采集未取得，
不能以 DNT 文字或本次输入审查冒物理保护已建。
超出原测试作者权限的实际环境安排由 root 实施组织者承接，
原作者核实证据，不自行扩权。
若供另处同稿，由原 owner 先核实际路径、hash 和唯一评分归口；缺件回原 owner 恢复。
完整 T001 旧标准消费与 T002 新 PRD、task、覆盖、两调用、两真答及下游实用
仍分别按原判据首判，不因本节的技术入口自增分母。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P3、P8
- **消费者**：P12规划文件审、P13分型核对、P18日志后写者、P19最终汇合及未来build-code执行与独立下游读者
- **gate_cmd**：node --test tests/contract/prd-task-section-consumption.test.mjs
  任务 4 另沿 `tests/e2e/stage-runtime-five-stage-e2e.test.mjs` 整文件跑，
  两条都在「怎么验证？」写全，不合并成一条
- **oracle**：ORACLE-PRD-CARD
- **evidence_path**：planned:
  `quality/evidence/build-code/P9/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：缺标准、正文、覆盖或真答只停依赖路径并回原 owner；
  旧入口或旧模板受损回同一开发修；合同 setup 失败不作 RED；
  不越界改读器、历史、宿主或延期删节。
- **覆盖 AC**：AC-ROUTE-009、AC-ROUTE-010
- **Done**：前置（不作完成条件）：前写者供件、四处方法与两条门禁原输出可读。
  完成条件（只写效果）：四个任务各自那次回放被独立判者判过，
  旧入口真实消费新标准、新规划当次交出三处文件并取到两真答，
  完整方法改前改后被两个隔离作者消费且独立读者判过，四合同由独立原 owner 审；
  模板 v2 交回字节写的日志被 P18/T004 的判级读点读出级别（见验收 1 末段）；
  当前设计不预填未来通过，异源不可用如实披露。
- **AC-ROUTE-009**：incomplete `quality/evidence/build-code/P9/acceptance/AC-ROUTE-009/doc-1/consumer-run/blocked_at.json`
- **AC-ROUTE-010**：incomplete `quality/evidence/build-code/P9/acceptance/AC-ROUTE-010/doc-1/blocked_at.json`

## 附录：追踪与编号怎样对应？

每个当前来源都到同一完整任务与唯一验收，反向每项增量也有其原需。

| Source | FR | AC | Task | oracle |
| --- | --- | --- | --- | --- |
| CARD-P3；N-012、N-006；原 seq952 | FR-ROUTE-016、FR-ROUTE-022 | AC-ROUTE-009 | T001 | ORACLE-PRD-CARD |
| CARD-P3；N-006、N-008；原 seq952 | FR-ROUTE-016、FR-ROUTE-018 | AC-ROUTE-009 | T001 | ORACLE-PRD-CARD |
| CARD-P5；N-002、N-006；原 seq2685/2692 | FR-ROUTE-012、FR-ROUTE-016 | AC-ROUTE-010 | T002 | ORACLE-PRD-CARD |
| CARD-P5；N-002、N-008；seq815 | FR-ROUTE-012、FR-ROUTE-018 | AC-ROUTE-010 | T004 | ORACLE-PRD-CARD |
| CARD-P10；N-010、N-013、N-014；seq1808/2397/2404 | FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024 | AC-ROUTE-010 | T003 | ORACLE-PRD-CARD |
| CARD-P9；N-008、N-012；需求 18 五类分工 | FR-ROUTE-018、FR-ROUTE-022 | AC-ROUTE-009、AC-ROUTE-010 | T004 | ORACLE-PRD-CARD |
| 用户 2026-12-02 决定「模板 v2 归 P9」；N-010；模板 v2 第 36 行 | FR-ROUTE-020 | AC-ROUTE-009 | T001 | ORACLE-PRD-CARD |

FR-ROUTE-020（核心方法让新读者照着完成）在规格里同时挂 AC-ROUTE-009 与 AC-ROUTE-010；
本卡只在 AC-ROUTE-010 的第三面（task-maker 改前改后隔离消费）首判它的
task-maker 一份，AC-ROUTE-009 那一份不在本卡首判：验收 1 是旧入口回放，
证明清单不含 FR-ROUTE-020，规格该行的 AC-ROUTE-009 份额由 P6 与 P10 的整篇承接。
判者不得据附录在 AC-ROUTE-009 名下找本卡的 FR-ROUTE-020 证据行——
本卡没有这一行，也不该有。

| 正文编号 | 机器编号 |
| --- | --- |
| 阶段九 | P9 |
| 任务 1 至 4 | T001 至 T004 |
| 规格验收九 | AC-ROUTE-009 |
| 规格验收十 | AC-ROUTE-010 |
| 验收 1 | AC-ROUTE-009 |
| 验收 2 | AC-ROUTE-010 |
