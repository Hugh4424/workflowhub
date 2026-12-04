<a id="phase-P3"></a>

# Phase P3 — 现四类单元按新规交付，改卡不再追签

本文件写给这一 Phase 的实施者、独立审查者与下游接手者。
读完要能说清内核补了哪几条、四类单元各改哪里、改完谁在哪一刻真用一次、用不成停在哪。
本卡只改既有方法与既有读口，另新增一份概念导航。
改完以后，四类单元按同一版规则交业务，改卡后不再追签。
全局判据见[规格验收三](../spec.md#验收-3共用新规被现四支当次使用)，本文件只写自己的增量。
本卡是设计卡：读数都有真实取法，四支回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

四类单元共读同一本内核，内核把同一件事写成两套相反义务。
内核头写 v1.4.0，条款只有 R1–R9；`R10`、`R11`、`R12` 在正文命中 0 次（2026-12-02 实读）。
R6 把十一格写成本内核的通用格式、四阶段只留指针，读者会以为四支都该产十一格，
实际只有 decision-maker 的包卡用得上。
方案卡与七节总结卡是两张东西：`quality/evidence/decision-maker/p10/design.md`
第 3.7.5 节写清两张都要在聊天出现、R9 原句不动、不合并；
四支现文只有一句 R9 指针，缺 R10 那半句，作者说不清哪张在什么时候贴。
改卡方面，有效审查后只改一个解释字，就要原审查者重答整套问题。
三种相反义务同时在场时，作者照哪条做都能被另一条判错。

- **结果**：四支各拿一份真实输入交完整业务与三件；有效审后改卡解释字不追签；
  缺署名、假原答、错包与破原件仍被具名拒绝。
- **非目标**：不重写 P4/P5/P7/P9/P16 承接的全文表达；不建 spec-maker；
  不改 `flows/small` 与轻档行为；不改 runtime 生产代码；不新增 schema、stage 或 gate。
- **与其它 Phase 的区别**：P2 交意图拆包与 make-decision 入口；P4 交 decision-maker 全文；
  P5 交 talk 真实问答；P6 交规格写法；P7 交阶段卡写法；P9/P12 交新任务链与文件审；
  P16 交执行全文。本卡只交四支可用增量、内核这一版条款与该退役的读口。
- **依据**：[工作包十](../decision-log.md#工作包-10核心流程技能重写)的最终决定 D-3 至 D-8；
  恢复 001（seq2397/2404）、002（seq2633/2640）、003（seq2787/3895/3927）、
  004（seq753/1808）与 005（seq2303 贴卡不逐卡确认）。

### 三个候选，为什么只接第三个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 把「升到 v1.4.0」当本阶段动作 | 只核版本行与条号 | 当前头已同版；版本 token 相同只证明抄了版本号，相反义务一条没减 |
| 加通用交付对象与校验平台 | 新建一层交付对象校验与登记 | 现入口已能承接；新平台无当前消费者，维护代价无源 |
| 补齐 v1.4.0 既定条款并同批迁四支（选中） | 复用现技能、模板、校验器与登记表替换相反义务 | 一次改到四支可用，可逐 hunk 回退；代价是同批核锚与轻档对照 |

## 本 Phase 服务哪些需求与意图？

需求原句逐字取 `decision-log.md` 第 534 行，拆成三行。
意图与四槽逐字取 `spec.md` 的[需求 20](../spec.md#需求-20核心方法让新读者照着完成)、
[需求 23](../spec.md#需求-23减少重复审查两路并行)与
[需求 24](../spec.md#需求-24单元交付三件)段。
`使用场景` 是字段：四槽加「不做什么」，槽间用 `｜` 分隔。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-010 | 核心技能按 writing-for-agents 重写 | `decision-log.md#工作包-10核心流程技能重写`（第 534 行） | 各技能读者拿同一真实输入，按执行顺序交该技能的完整业务产物；用改前改后隔离消费核首动作/顺序/输出/恢复，行数与关键词只报读数 | `独立方法读者`（没写过该技能、按改前改后各跑一遍）｜技能改写完成、要判它能不能照着做完时｜改前与改后两份 `SKILL.md` 全文加同一份真实输入｜两份完整业务产物可比，首动作、顺序、输出与恢复逐项对得上，行数与关键词只作读数｜不重写该技能全文、不拿行数与关键词判过 | **T001/T002/T003/T004/T005** |
| N-013 | 单元执行技能统一提速 | `decision-log.md#工作包-10核心流程技能重写`（第 534 行） | 五支单元直接引用已知，已知错才展开；设计只写差异；卡成稿后同时发同源独立与异源；不是设计与审查并行、无 3KB 硬帽、必要复验与独立质量判断保留 | `五支单元作者`（本卡只覆盖 decision-maker/task-maker/phase-maker/run-phase）｜卡成稿、要发审查那一刻｜`skills/wh-review/SKILL.md#author-review-dispatch` 与已写好的卡｜同源独立与异源两路同时发出、彼此不看发现，已知处只引用，设计只写差异｜不是设计与审查并行、不设 3KB 硬帽、不同输入的复验与独立质量判断都保留 | **T001/T003/T004/T005** |
| N-014 | 输出规范统一三件 | `decision-log.md#工作包-10核心流程技能重写`（第 534 行） | 五支单元在聊天贴适合本技能的方案卡，交真实审查原件和业务产物；贴卡不等确认；十一格与日志十项仅 decision-maker；取消卡版本指纹，保独立署名、真原件与失败 | `五支单元作者`（本卡只覆盖现四支）｜单元交付那一刻、聊天贴方案卡的同时｜`skills/wh-review/SKILL.md` 与本次业务产物原件｜聊天里有方案卡、真实审查原件与业务产物三件，贴卡不等确认也不代独立质量｜十一格与日志十项只在 decision-maker 出、不强迫别支也写；贴卡不等确认、不拿卡版本指纹当有效条件 | **T001/T002/T004/T005** |

不承接：N-014 的独立任务文件链与整体 PRD 归 P9/T001—P9/T002，规划文件审归 P12；
N-010 的其余方法全文归 P4/P5/P7/P9/P16；N-013 的 spec-maker 支归 P10/P11。
本卡只首判现四支三件、内核这一版条款与退役读口。

### 每条意图在卡里哪一行兑现，哪一行没兑现？

审查合同 `skills/wh-review/contracts/unit-card.md#先看四条十一问在本面的落点` 把第 1 问定为强制产出：
三列一张表，一行一条意图。意图逐字取上表「意图翻译」列；第三列没有缺项写 `无` 并给兑现理由，
写不出理由按未兑现记。第四行是规格派生的导航，不属于三条原需，单列一行不冒用户原十三项。

| 意图（逐字取上表对应行） | 卡里哪一行兑现 | 哪一行没兑现 |
| --- | --- | --- |
| N-010 核心技能按 writing-for-agents 重写：各技能读者拿同一真实输入，按执行顺序交该技能的完整业务产物 | `## 怎么验证？` 的「同一真实 T001」「本卡改过的四支」两节给四支各一套真实输入与 before／after 取法；任务 1—4 的「完成」段各写「独立读者交完整业务」；`### 验收 1` 判首动作、顺序、输出与恢复，行数与关键词只作读数 | `无`：四支各一次完整业务回放，判据是可比的两份产物，不是字数或版本号 |
| N-013 单元执行技能统一提速：已知处只引用、两路同批发出、设计只写差异，判断项一个不少 | `### 两路可用时怎样验提速而不减判断？` 的四支逐行表与「三项不可混作并行」；`### 验收 1` 的「两路在可调用时同批发出」与用时读数 | `无`：四支各写一处去重、一次同批发出，判断项按原表逐项核，用时只作读数不作停止门 |
| N-014 输出规范统一三件：聊天方案卡、真实审查原件、业务产物；贴卡不等确认；十一格与日志十项只归 decision-maker | `## 这一 Phase 交出什么？` 的三件口径；任务 1—4 的「使用场景」与「输出/失败」；`### 验收 1` 的三件、贴卡不等确认与「十一格只在一支」 | `无`：四支各交三件，卡内明写十一格与日志十项只在 decision-maker 出，别支不套 |
| 概念导航（`spec.md`「通用概念导航由谁供件，谁维护？」节派生，不在三条原需内） | `### 通用概念索引怎样供下一位直接读取？` 的十五行四列；任务 5；`### 验收 1` 的导航行 | `无`：四列与锚逐条可读回，只证 N-010 的「按概念名直达」，不并入 AC-ROUTE-003 判读 |

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、条款、指针都能指到 N-010、N-013、N-014、
   D-3 至 D-8，或 `spec.md` 实现设计（全局权威）的对应节——规格把「通用概念导航」一节直接派给本卡，
   所以那两行导航有源；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」答得出带编号的具体损失才保留，
   答不出就删；「更稳」「更清楚」「以后可能需要」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用，缺一件记 `调研不足`，不许派发。
   已有：`#规则条款表`、`#十一格卡与五段逐包格式的权威归口`、
   `#单元总结卡的权威归口` 与 `review-protocol.md#独立输入`（均在内核目录下）。
   缺：R10 三件、R11 入口去重、R12 改卡不追签与四支消费。
   不能复用：R6 现文仍让读者以为四支都产十一格；`reviewed_card_sha256` 仍是必填摘要。
4. **明令禁止的形态**：为跑通工具增设字段，或为让检查器读到而新增 schema 与中间层；
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 内核 R6 分界、R10/R11/R12、八类影响面、两条流水线 2/4 步 | N-010/N-014；D-3/D-4/D-5/D-7 | 删后四支没有共同规则或照旧条款互判错 | 保留 |
| 四支最小迁移与四入口五行消费 | N-013/N-014；D-5/D-6/D-7 | 删后新条款没有当前消费者，AC 判不成立 | 保留 |
| 卡指纹退役与等价读口窄改 | 003 seq2787/3927；D-8 | 删后改卡仍追签，有效审查被卡字变化作废 | 保留 |
| 概念导航与 bundle/move-map/接线回归 | `spec.md` 第 582 至 599 行「通用概念导航由谁供件，谁维护？」节（原文把该文件派给本卡）；N-010；批次二 D07 与包十一 design 第十节只作十三概念来源 | 删后标准读者无通用直达原节，只能按技能名猜 | 保留 |
| 三条提速的规则与真实并行消费观察 | N-013；001 seq2397/2404 | 删后已知重查、两审串行或重复写设计仍能冒提速 | 保留 |
| 四支完整业务与独立判者原件 | N-010 seq1808；N-014（本卡只判三件部分）；AC-ROUTE-003 | 删后静态接线被误报成当次交付 | 保留 |
| 新 schema、新 gate、新 stage、第五支生产者、第二份覆盖表 | 无当前消费者，现模板与校验器已等价承接 | 只为工具方便，删掉不损原需 | 不建 |

F5 复用原判定入口、不加新门；F8 去掉重复绑定；F10 沿现自动化取证；F11 不扩公共面。

## 这一 Phase 交出什么？

一句话：四类单元照同一版内核各交一份业务与三件，改卡解释字不再重签。

- **本 Phase 结果**：五块；逐文件路径与前写者见「每个文件由谁改」的表，不在此重列。
  内核补 R6 一句「十一格只归 decision-maker 的包卡」，新增 R10 三件、R11 入口去重（删重复复述、保步骤编号与具名锚）、
  R12 改卡不追签与八类影响面；同批改 frontmatter 的「九条规则」为「十二条规则」、反例①「只有 R1–R9」；
  两条流水线与适用步骤按 D-1 每步写清完成状态、失败信号与下一步/恢复，当次人读重写；
  版本保持 v1.4.0（AC 与冻结清单一同），条款表扩到 R1–R12；
  内核「版本与升版」节按 lead 的书面答复加一句说明，写清这次为何不升版。
  R10 写清两张卡的分工：方案卡收敛后贴、七节卡单元完成时贴，R9 原句不动；
  三条提速落成可执行句：已知不重做、两路可用时同批发出、设计只写新增差异。
  协议同步独立输入、单父作者、无卡指纹与定向复验；四支各接 R10/R12；读口与三张模板同步；
  新增四列导航；登记投影同批更新。对应原问题 D-3 至 D-8。
- **非目标**：不把四支压成一张票，四支各消费自己的真实输入；不重写 P4/P5/P7/P9/P16 全文；
  不新增第三层确认；不改受保护路径（含 `flows/small` 与两份 steps，见「每个文件由谁改」）。
- **改动前**（2026-12-02 在 commit `51e9d98` 实读，可当场复跑）：
  `skills/unit-kernel/SKILL.md` 369 行，头 `内核版本：v1.4.0`，条款 R1–R9，
  `R10`/`R11`/`R12` 命中 0 次；`skills/unit-kernel/references/` 只有
  `review-protocol.md` 与 `unit-fields.json`，`pointer-index.md` 不存在。
  `reviewed_card_sha256` 在 `skills/`、`tests/`、`tools/` 合计 12 个文件命中
  （不含生成投影、spec 文本与其它 Phase 卡）：`skills/catalog.yaml`、
  `skills/decision-maker/SKILL.md`、`scripts/validate-card.mjs`、
  `templates/card.md`、`cold-read.md`、`adversarial.md`、
  `tests/contract/check-stage-steps.test.mjs`、`convergence-defaults.test.mjs`、
  `decision-evidence-consumption.test.mjs`、
  `direction-package-review-scope.test.mjs`、`pointer-dispatch.test.mjs`
  与 `tools/cli/check-stage-steps.mjs`。
  其中 `pointer-dispatch.test.mjs` 那一处是负控断言（审查原件里不得出现
  `reviewed_card_sha256`／`sha256`／`shasum`），退役后仍成立，故只读、不改、不进写集；
  另外 11 个文件逐条接上表改或按退役处理。
  五条命令的读数与逐例归因见「怎么验证？」的小节，这里只记结论：
  卡审契约 7 pass；字段字典侧一条既有差异、一条语法失败；门禁 6 例失败，
  其中 5 例夹具路径失效、1 例旧断言漂移。
  `node tools/cli/build-skill-manifests.mjs --check` 退出 0。
- **改动后**：四支各自照方法正文就能交完整业务与三件；有效审查后改卡解释字不再触发追签；
  缺署名、假原答、错包、破原件仍具名拒绝；标准读者按概念名可直达原节。
- **与相邻 Phase 的边界**：P2 交根入口与阶段检查器当前字节；P4/P5 接本卡内核改全文；
  P6/P7 接导航只读标准；P9/P12 接任务链与文件审；P16 接执行全文。
  本卡不替它们签首判，也不让 P19 倒补。
- **主要风险**：最大风险是「改了条款却没人真用」，四支仍按旧读口工作。
  替代走法只改内核正文、把四支留给后续 Phase，不选它，因为本阶段无法证明 AC 的四支当次使用；
  选中四支同批改，代价是保住 P1/P2 前写者字节并逐支核轻档同输入。
- **下一步**：lead 按「每个文件由谁改」指派唯一开发写主与五位独立回放读者（四支加导航），
  缺件只停受影响面。
- **未决事实**：三条各自带 owner 与恢复条件。
  一是版本口径：AC-ROUTE-003 与冻结 Gate 都写 v1.4.0，内核 R4 却要求「先改正文并升版」；
  本卡不自行改 AC、也不私改 v1.5，按 v1.4.0 补条款，谁让步交原决定人（lead）书面答，
  未答前该条记 `incomplete`，不冒完成；答复未到手前任务 1 不落「版本与升版」节的定稿句。
  二是规则数：本卡按 R1–R12 记 12，来源是 `spec.md` 第 496 行「末尾加 R10/R11/R12」
  与恢复 003 的 seq3895（用户 seq3927 已确认的第 11 条）；`decision-log.md` 第 578 行的「十条」
  是 D-3 当时口径，条数口径由内核维护者裁定，`skills/catalog.yaml` 登记投影只跟改，不自行改 decision-log。
  三是预写评分源 `fa679f5a…` 尚未物化为实施者可用的禁写供件，四项入口条件与恢复条件
  见「已审最低目标的只读输入怎样接手？」；四支回放与旧新比较均未执行，记 `incomplete`。

### 通用概念索引怎样供下一位直接读取？

新增文件只写四列，逐字为「概念名」「权威文件与节名」「什么时候读」「谁是 owner」。
十五行如下；落盘前每行按当时当前正文打开一次，打不开就改指现节，不写空锚。

| 概念名 | 权威文件与节名 | 什么时候读 | 谁是 owner |
| --- | --- | --- | --- |
| 材料写作形状 | `skills/material-writing/SKILL.md#材料写作标准唯一` | 写材料与自检前 | material-writing 维护者 |
| 技能写作规范 | `skills/spec-specify/SKILL.md#技能写作规范wr001` | 写技能动作与判断前 | spec-specify 维护者 |
| 交接方法 | `skills/stage-handoff/SKILL.md#信息来源`、`#回读结果`、`#结束条件与边界` | 发布或读取真实交接时 | stage-handoff 维护者 |
| 简洁三问 | `skills/simplicity-guard/SKILL.md#四阶梯决策树`、`#packet-lens-contract` | 新增机制、改共享路径前 | simplicity-guard 维护者 |
| 收尾与执行步骤 | `skills/run-phase/SKILL.md#流程调研与设计不适用`、`#收尾单元复盘记录` | 执行 Phase 与收尾时 | run-phase 维护者 |
| 编号与来源写法 | `skills/decision-log/SKILL.md#编号写作规则`、`#来源与未决问题写法` | 写决定编号和来源时 | decision-log 维护者 |
| 自动作业与对外传输 | `skills/backend-testing/SKILL.md#自动作业与对外传输` | 自动执行或传出数据前 | backend-testing 维护者 |
| 复盘与单元记录 | `skills/stage-reflection/SKILL.md#单元模式单元复盘记录` | 单元完成时 | stage-reflection 维护者 |
| 经验归口与同步 | `skills/norm-sync/SKILL.md#触发与路由`、`#交回与验证` | 变化独立验证后同步时 | norm-sync 维护者 |
| 领域术语与 ADR | `skills/grill-with-docs/SKILL.md#domain-awareness`、`#offer-adrs-sparingly` | 遇领域词或不可逆决定时 | grill-with-docs 维护者 |
| 缺陷诊断 | `skills/diagnosing-bugs/SKILL.md#1-建立反馈回路` | 故障复现与定位前 | diagnosing-bugs 维护者 |
| 代码波及面 | `skills/knowledge-graph/SKILL.md#查询先找知识再定向读源` | 查当前调用及影响面时 | knowledge-graph 维护者 |
| 测试路线选择 | `skills/test-routing-advisor/SKILL.md#判类` | 为当前变更声明测试路线时 | test-routing-advisor 维护者 |
| 规格写法 | `skills/spec-specify/SKILL.md#post-cohort-specification-contract`、`#artifact-responsibility` | 计划作者扩展全局规格前 | spec-specify 维护者 |
| 阶段卡写法 | `skills/spec-plan/SKILL.md#post-cohort-authoring-contract`、`#task-graph-与-tracer-bullet` | 阶段作者按独立结果切任务并写完整 Phase 前 | spec-plan 维护者 |

读者按概念名直达原节并说出首个实际动作；只命中 catalog 元数据不算可用。
原十三概念见任务根 `quality/evidence/decision-maker/p11/design.md` 第十节，
与批次二 D07 原答；「规格写法」「阶段卡写法」是由规格第 590 至 599 行派生的两行
（同一节第 584 至 589 行写清索引家、四列与「原十三概念」的来源），
不冒用户原十三项，也不新增规则正文权威、不复制正文。
删除条件：全部现标准引用已由另一单一导航承接且读者迁完，由内核维护者同批退 bundle 与登记。

### 开工就绪表

本表只写本 Phase 增量，机器行用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次捕获原输出；`51e9d98` 只是设计观察 | 机器 | lead 派发的唯一开发写主 |
| `shasum -a 256 skills/unit-kernel/SKILL.md skills/unit-kernel/references/review-protocol.md` | 0 | 当次捕获两件摘要；旧记录是 `quality/tests/` 下 `2026-11-30-544-bp-p3-sha-ready-current-kernel.json` 与 `2026-11-30-545-bp-p3-sha-ready-review-protocol.json` 及各自 `.output` | 机器 | 开发写主提供，独立读者核全文 |
| `shasum -a 256 /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/source-recovery/2026-11-30-003-authorization-and-final-confirmation.json` | 0 | `quality/tests/2026-11-30-543-bp-p3-sha-ready-source-d22.json` 及 `.output`；只证可读 | 机器 | 开发写主；缺源回原恢复 owner |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs` | 0 | `quality/tests/2026-11-30-546-bp-p3-sha-ready-local-vitest.json` 及 `.output`；只证 runner 可读 | 机器 | 开发写主；路径变化回现测试环境 owner，不自动安装 |
| 人工核 P2/T001 交回的一致组、当前入口与 checker 及先后 | 未核实；取得 P2 当前字节作 before 后才动依赖面 | `quality/evidence/build-plan/phase-design/P2/2026-11-30-010-p2-design-handback.md` 只证设计；真实交回 ref 待交 | 人 | lead 派发前指定 P2/T001 原 writer |
| 人工核四支业务输入与真答的适用范围、作者与下游 | 未核实；旧地图只按同输入重放，新真答不能借旧确认 | 本卡「怎么验证？」所指原问答与归档输入 | 人 | 执行父代理与独立测试者 |
| 人工核 225 语法失败、导入窄修范围与先交 P8 的顺序 | 未核实；重复导入仍在，按 setup 窄修，不把修后件当已有 | `quality/tests/2026-11-30-225-p8-test-plan-syntax-probe.json` 及 `.output` | 人 | 任务 4 写主先修导入，独立测试者核范围 |
| 人工核 lead 对「按 v1.4.0 补条款、不升版」的书面答复 | **已核实**（2026-12-03）：书面答复原件见任务根 `quality/evidence/build-code/P3/2026-12-03-001-lead-version-answer.md`；版本字面保持 `v1.4.0`，条款表后标明 R10–R12 属本批新增，窄例外两条边界写进「版本与升版」 | 该答复原件；内核「版本与升版」节 | 人 | lead（已答）；实施者已落 |

矩阵不要求开工前已有新导航、新版条款、四支新业务或 consumer 结果：那些是这次要创建与验证的。
225 的语法失败保 setup 原错，不冒目标 RED；`node --check` 只证语法前提。
机器项失败时保原错并只停依赖该物的面，回表内 owner 恢复。

## 这一 Phase 给谁用，什么时候用？

`p3-consumer-author`，现四类单元作者之一（decision-maker/task-maker/phase-maker/run-phase）。
触发：单元交付那一刻、聊天贴方案卡的同时。
真实输入：`skills/wh-review/SKILL.md` 与本次业务产物原件，加本卡改后的
`skills/unit-kernel/SKILL.md`。
看到的变化：聊天里有方案卡、真实审查原件与业务产物三件；有效审后改卡解释字不再触发追签。
不做什么：不重写后段全文、不改轻档与 runtime、不新增 schema 或 gate。

两条限制：本卡写者不是这个时刻的使用者，他只负责本节指针可读回；
这一时刻只覆盖交付与改卡复走，四支各自的完整业务回放写在验收 1。

## 开始前读什么？

先读真实前序交回，再读原题、规则与读写口。
材料根是 `specs/delivery-quality-routing-cost-20261130`；任务根是
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/` 下的
`delivery-quality-routing-cost-20261130`。

| 材料或锚 | 本 Phase 用它决定什么 | 读取时机 |
| --- | --- | --- |
| [规格验收三](../spec.md#验收-3共用新规被现四支当次使用)与[需求 20/23/24](../spec.md#需求-24单元交付三件) | 回放判据、四槽与不做什么 | 开工与判读 |
| [工作包十](../decision-log.md#工作包-10核心流程技能重写) D-3 至 D-8 | 原决定、条款号与配套登记 | 写卡与修复 |
| [内核](../../../skills/unit-kernel/SKILL.md)与[协议](../../../skills/unit-kernel/references/review-protocol.md)、[字段字典](../../../skills/unit-kernel/references/unit-fields.json) | 条款表现形、两处归口、角色与字段精度 | 首改前 |
| [决策](../../../skills/decision-maker/SKILL.md)、[任务](../../../skills/task-maker/SKILL.md)、[计划](../../../skills/phase-maker/SKILL.md)、[执行](../../../skills/run-phase/SKILL.md) | 四支现交付锚与要保留的正文 | 逐支首改前 |
| `skills/decision-maker/scripts/validate-card.mjs`、`status.mjs`、`dispatch.mjs`；`tools/cli/check-stage-steps.mjs` | 读口现实现、函数边界与错误文案 | 改读口前 |
| 任务根 `quality/evidence/build-plan/source-recovery/` 下 001—005 原问答 | 原题、真答与取消指纹原话 | 写卡与回放 |
| 任务根 `quality/evidence/decision-log-refs/2026-11-30-user-decisions-batch4.md` 的「D-22 的含义」 | 版本绑定取消的原话 | 改版本门前 |
| 任务根 `quality/evidence/decision-maker/p10/` 的 `research.md`、`design.md`、`handoff.md` | 包十调研、方案与交接 | 设计前 |
| 任务根 `quality/evidence/build-plan/phase-design/P3/2026-11-30-002-p3-source-findings-and-index-input.json` | 本卡来源与索引输入 | 开工前 |
| 旧改革任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/` 下的 `delivery-quality-reform-20261121` | 任务支原地图、原题与真答的根 | 任务支首改前 |
| 同根 `quality/evidence/build-prd/presented-task-map.md` 与 `map-questions-and-replies.json` | 任务七原地图行、原题与真答 | 任务支首改前 |
| 同根 `quality/evidence/human-confirmations/2026-11-22-001-build-prd-task-map-confirmed.json` | 旧地图的真实确认原件 | 任务支首改前 |
| 仓内 `specs/archive/delivery-quality-reform-20261121/decision-log.md` | 旧改革已定决定与任务背景 | 任务支首改前 |
| `specs/Principles/` 与 `CONSTITUTION.md` 的相关条 | 约束核对；它们不是需求源 | 写卡与修复 |
| 任务根 `quality/tests/2026-11-30-088-bp-p3-method-read.json` 与 `.output` | 入口方法读取原记录（退出 0） | 入口复跑前 |
| [真实 P2 卡](P2-intent-breakdown.md#下一消费者拿什么继续) | 上游交回的字段与失败语义 | 开工前 |

P2 的真实实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改。
锚或对象不符时回该路径原写主补真实接口，不另建同义标题兜底。

## 每个文件由谁改，先做什么？

- **新增**：`skills/unit-kernel/references/pointer-index.md`。
- **修改**：下表逐路径；完整路径集合仍由 `phases/index.md` 的本 P3 行持有。
- **禁止改动**：`workflows/*/flows/small/SKILL.md` 与 `steps.json`（逐份路径见下表注）、
  `runtime/` 全目录、历史质量原件与旧报告、别的 Phase 卡、`spec.md` 产品承诺、
  `decision-log.md`、`phases/index.md`、`tests/` 里本次未声明的用例。

| 文件 | 现字节 | 本卡修改 | 失败归属 |
| --- | --- | --- | --- |
| `skills/unit-kernel/SKILL.md` | 369 行，v1.4.0 | 交付第一块：R6 分界、R10/R11/R12、八类影响面、流水线 2/4 步；同批改 description、反例①与「版本与升版」节 | 条款冲突回内核维护者 |
| `skills/unit-kernel/references/review-protocol.md` | 74 行 | 独立输入、单父作者、无卡指纹、定向复验 | 协议冲突回内核维护者 |
| `skills/decision-maker/SKILL.md` | 474 行 | 接 R10/R12，删相反公共副本，保 `package-convergence`、`process-context-to-output` 与原答读法 | 缺交付回本卡写主 |
| `skills/decision-maker/scripts/validate-card.mjs`、`status.mjs`、`dispatch.mjs` | 488／75／786 行 | 撤卡版本门，保卡形、原件可读、身份与真答；保 `bind` 链与无卡错误；改角色候选漂移与卡版本措辞 | 读口冲突回脚本 owner |
| `skills/decision-maker/templates/card.md`、`cold-read.md`、`adversarial.md` | — | 真实署名、同报告两栏、指纹字段说明 | 模板冲突回模板 owner |
| `skills/task-maker/SKILL.md` | 186 行 | `expand-task-section`、`sectional-review`、`plan-threshold` 三锚接 R10/R12，保同作者与真地图答复 | 缺交付回本卡写主 |
| `skills/phase-maker/SKILL.md` | 234 行 | 八步与独立回读不动；接 R10/R12，写清三件与改卡不追签、摘要只作解析 | 同上 |
| `skills/run-phase/SKILL.md` | 240 行 | `process-not-applicable` 与第 2–9 步八锚、三职责、测试捕获，接 R11 | 同上 |
| `tools/cli/check-stage-steps.mjs` | 3622 行 | 按四函数与 `chatReceiptOk` 窄改，保 skill 读取与缺件错误 | 检查器冲突回其 owner |
| `workflows/make-decision/SKILL.md`、`build-prd/SKILL.md`、`build-plan/SKILL.md`、`build-code/SKILL.md` | — | 按 R11 去重：删去与内核重复的规则复述，开篇只留派谁、按什么走、何时停、阶段末如何收这四项；`steps.json` 与检查器消费的步骤编号、`phase-三角色与七步顺序` 等具名锚、各阶段专属方法正文一律不动（以内核「四份差异对照」表为准） | 冲突回 flow owner |
| `skills/spec-prd/SKILL.md` | — | 分节审查指针随 `task-maker:151` 同批改，不各写一份摘要算法 | 同上 |
| `skills/catalog.yaml`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`skills/unit-kernel/skill-bundle.json` | — | 版本/规则数/依赖说明、新导航登记、`build-skill-manifests` 投影 | 登记冲突回登记 owner |
| `tests/contract/direction-package-review-scope.test.mjs`、`prd-sectional-review.test.mjs` | 509／389 行 | 窄 TCR：指纹与两份原件旧假设换成两栏与有效审；摘要算法断言改成不要求卡节摘要 | 测试冲突回原冻结者 |
| `tests/contract/convergence-defaults.test.mjs`、`check-stage-steps.test.mjs`、`decision-evidence-consumption.test.mjs` | 205／—／2112 行 | 窄 TCR：改字追签反例改成不追签正常例，保缺原件/错身份/轻档坏例 | 同上 |
| `tests/contract/unit-kernel-wiring.test.mjs` | 393 行 | 只增导航读回与无效锚/空正文坏例 | 同上 |

注：受保护的 flows 文件是
`workflows/make-decision/flows/small/SKILL.md`、
`workflows/make-decision/flows/small/steps.json`，
以及 `flows/normal/`、`flows/planning/` 下同名两件。
轻档与两条 flow 的步骤语义不在本卡写集内，改它们会越过 P2 与 P9 的边界。

### 定序、共享路径与合并责任

P2/T001 先交根 make-decision 入口与阶段检查器当前字节，P3 接其后写。
P3 先交 `decision-evidence-consumption.test.mjs` 可语法收集的字节（任务 4 落），
P8 后写其新用例；去重只为恢复现能力，不改原断言、不冒目标 RED。
同一路径同一时间只有一个写者：实际开发串行，独立只读可并行。
任务 1 交内核当前字节后，任务 2/3/4 各写自己的技能文件；任务 5 接四者当前字节。
`catalog` 与 manifest 由 lead 指定同一 writer 串行提交，不用索引作者代写生产文件。
冲突回唯一开发写主，lead 只定共享写序；不覆盖无关 dirty。

- **读集**：上表被改文件、`spec.md`、`decision-log.md`、`phases/index.md`、P2 卡、
  两份 steps、`runtime/review/review-policy.mjs`。
- **接口符号清单**：无新增导出符号；只读引用 `validateCard`、`coldReadGaps`、
  `fiveMaterialDeclarationGaps`、`reviewIdentity`、
  `versionedReviewGaps`、`chatReceiptOk`、`projectRepoSkills`。
- **合并责任**：由唯一开发写主按任务号落，冲突回最先写该路径的前写者。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

结构前置不等于消费者效果；`gate_cmd` 只证命令能跑、结构能读，不产出验收结论。
主测试技能是 `skills/backend-testing/SKILL.md`；本卡是混合交付，不套纯文档 G-2 豁免。

Phase 级结构命令在工作树根运行，2026-12-02 实跑退出 0、`14 pass`：

```sh
node --test tests/contract/unit-kernel-wiring.test.mjs
```

公开首卡入口沿用 build-plan 第 6 步的真实声明（088 原记录用 `--commit=165b422`，复跑换成当次 HEAD）：

```sh
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/specs/delivery-quality-routing-cost-20261130 --commit=$(git rev-parse HEAD)
```

088 原记录当时的 HEAD 是 `165b422`；照抄旧值时会给旧 trace，须换成当次 HEAD。

装配符号是 `skillFileFor`/`declaredSkillRef`/`cardSkillRef`，应给 `phase-maker#八步`。

验收读器（只读，2026-12-02 实跑读到 `1 rows; 0 failed`、退出 0）：

```sh
node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P3-kernel-consumers.md
```

同一入口加 `--json` 给同一份读数；声明可读不是 AC 业务或目标 GREEN。
任务根 `quality/tests/2026-11-30-088-bp-p3-method-read.json` 与同名 `.output`
记录里 `--read-step-skill` 退出 0；直接 `--card` 因前置步骤 trace 未取得退出 1，保原失败，
不是目标 RED。独立回读者要实跑公开读取并读 capture，不把步骤投影当业务通过。
2026-12-02 本工作树按上面同一条命令复跑，`--card` 仍退出 1，且原因不止一条：
判级事实与前置步骤具名原件未取得、`baseline..HEAD` 写集外路径单列、研究原件未读回等。
这些缺件都不在本卡写集内，保原失败并记原 owner，不把命令绿当作读取口已通。

工作包十 D-6 的硬判据同批复跑，改前改后都应为 0：

```sh
grep -rn "见 phase-maker\|见 decision-maker\|见 task-maker" skills/ | wc -l
```

2026-12-02 实跑读数 `0`；改后复跑仍须 0，出现一条即判 D-6 未落地。

行为目标配对 RED/GREEN 用同一条范围命令，收窄到两个文件与两组模式，
它们覆盖全部六个卡摘要与追签用例：

```sh
node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/convergence-defaults.test.mjs tests/contract/decision-evidence-consumption.test.mjs -t "ORACLE-CONVERGENCE-VERSION|ORACLE-P3-ROLE-SOURCES"
```

原记录用绝对路径 `/Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs`；
从本工作树根用 `../workflowhub/node_modules/vitest/vitest.mjs` 指向同一文件，
换机或主检出改名时只改这一处，不写死绝对路径。
改前基线（2026-12-02，commit `51e9d98`，本工作树实跑）：
退出 1，`6 failed | 15 passed | 113 skipped`。
逐例归因如下，不把夹具失败当目标 RED：
五例在 `tests/contract/convergence-defaults.test.mjs`，都报
`ENOENT: specs/delivery-quality-foundation-20261122/spec.md`，
该目录已移到 `specs/archive/` 下，属夹具路径失效。
一例在 `decision-evidence-consumption.test.mjs`，是断言漂移：
用例仍期待 `--bind` 对「角色原件审过不同卡字节」退 1，实际已退 0。
这一例说明旧严格断言已经和实现脱节，不能当本卡目标 RED 的反向证据。
本卡的目标 RED 只有一条已具名取得的原件：`666` 的解释句目标（`actual 1` / `expected 0`），
其余行为目标在窄 TCR 与夹具修复后复跑，取得前记 `unavailable`。
更宽选择另有三例 P5 质询与顺序既有红，不归本卡，按原 ref 保原原因。

两份 `node:test` 契约同轮窄 TCR 后用原 runner 单独执行（二者 import `node:test`）：

```sh
node --test tests/contract/direction-package-review-scope.test.mjs tests/contract/prd-sectional-review.test.mjs
node tools/cli/build-skill-manifests.mjs --check
```

改前 `direction-package-review-scope` 退出 0、7 pass；
`prd-sectional-review` 退出 1，原因是 `workflows/build-prd/steps.json` 的
`required_evidence`/`completion_evidence` 与该测试期望不一致，属 P9 侧既有差异，
本卡只做摘要断言的窄 TCR，不为它改 steps 或期望。

第三个文件是阶段检查器自己的契约，只能用 vitest 跑（它 import vitest，用 `node --test` 会报内部状态错）：

```sh
node ../workflowhub/node_modules/vitest/vitest.mjs run tests/contract/check-stage-steps.test.mjs
```

改前基线（2026-12-02 实跑）：退出 0，`228 passed`，耗时约 31.6 秒。
其中的 `uses flows/small/steps.json when the decision declares 轻档` 是唯一覆盖轻档的既有用例，
轻档同输入对照就以它加一份轻档输入的前后 capture 为读数；不改 `flows/small` 与两份 steps。
`build-skill-manifests --check` 改前退出 0（52 仓库技能、5 外部条目）。
该脚本 `parseArguments` 已实读：无参数时生成、`--check` 只读核对、`--root` 只收绝对仓根。
本地 Node `v24.14.0`、Vitest `2.1.9` 已核；`command -v node` 实回 `/usr/local/bin/node`。

#### 验收活动预算怎么估？

四支人读约 35 活动分钟（规格估算），目标基线与反例约 15、并行准备约 10、重验预留 10，
合计约 70。补齐旧侧另估决策/任务/计划 20/20/25 共 65，独立者成对消费约 15，
匹配方法组冻结与实际路径核对约 25；若现完整 after 满足复用条件，新增约 105。
代码侧两主体各完整做同一真实 T001，成本是两次实际执行耗时，当前 unknown，
由未来执行父与两侧上下文按实际动作回填，不混进上述 105 或 70。
这些是资源安排，不是次数或时长停止门；并发只影响墙钟，活动账不虚减。

### 同一真实 T001 怎样取得旧新完整内核的消费结果？

由外层独立方法测试组织者安排一次，四支共用同一组真输入。
两执行上下文互不看产物、都未参与本方法写作，各只得本侧方法组、同一真输入与写边界。
产品起点是全部前写者交回后、首改前同一代码内容的两份副本，含未提交字节；
不给主生产结果、修后业务件或对方答案；两侧用同版卡与真答、原 29 写集、冻结评分。

| 实物 | 旧侧取得什么 | 新侧取得什么 |
| --- | --- | --- |
| 方法全文 | 首改前的 `skills/unit-kernel/SKILL.md` 全文 | 本任务最终全文，非新增条款或 diff |
| 必要方法组 | 同期 `review-protocol.md`、`unit-fields.json`、四技能与四个 workflow 真实 caller、模板与 validate/status/dispatch/check-stage 程序 | 最终相配的同逻辑路径全文；新导航只在新侧，不假造旧侧已有 |
| 业务副本 | 同一前写交回的真实代码起点，可写其私有副本中原允许的 29 集 | 从相同代码内容另起私有副本，目标与约束相同 |

原提供者把每侧方法根、依赖、调用链与逻辑路径逐一对应，原件保全文与实际执行路径；
不以单个 commit 或单一 HEAD 替前写交回的整组字节。四个 caller 作实际适用点核所读根，
不要求四文件各复制一遍项目。读方法、模板、审查程序落本侧方法组，
产品演示与目标测试落本侧业务副本；同名路径兼任两者时标明这次读哪一根，
不能静默混组或让旧方法跳新正文。现入口无法合法装配时回原提供者核支持与恢复条件，
只停该面，不发明包装器绕过。

各侧读完本侧全文与必读依赖，按真实已定任务判断适用流水线，记录所读路径与到达动作。
完整是适用动作真做完：从真实目标失败、最薄公开演示到独立审查与测试、发现处置、
交付与恢复逐项做，不只说照章、不只返回清单。原已定设计作真输入，不重开调研设计；
未触发分支写具体不适用理由，由独立判者核。每侧只有该上下文或原职责执行者写自己的副本，
主生产仍由唯一开发写主写。

旧侧本来失败照录，不为它变绿改评分或虚补能力；225 导入、缺依赖、路径组不相配
分别留原错，恢复相应版本供件后的受影响面，不当内核质量差或目标 RED。
旧版不支持的新能力单列新侧，不为旧侧补造新链。
两侧完成后，`p3-outcome-judge` 打开完整产物与动作原件，在各自业务副本按原公开验法核结果，
并依交付找到下一步与失败恢复；核漏步、靠猜、代签、丢原件与署名、真答、完整性、轻档边界。
不能只核字数、版本或两张表；比较只覆盖两版共同支持的范围。
原件与判词随 capture 落日期编号 ref，汇入验收 1 索引行，不建账本；
未取得两侧真实消费时该比较维持 `incomplete`，不由结构命令绿替代。

### 本卡改过的四支怎样各有完整旧新结果？

源为真 user1808 与规格全局验证策略；只用上文四组真实 case，不新增业务与评分。
before 取该文件首 hunk 前前写者交回的完整方法组，after 取全部 hunk 结束后的最终组；
两侧都含全内核、真实 caller 全文、规则/模板/脚本与调用路径，不只给被改句。
冻结引用与 hash 随原件保存；不把 P4/P7/P9/P16 后写版本混入 after。

| 被改方法 | 相同真实输入与业务起点 | before 怎样执行 | after 怎样取得 |
| --- | --- | --- | --- |
| decision-maker | 恢复 004 seq592 原题与 001/002/003 真答；相同未完成起稿 | 未写本方法的隔离上下文按旧完整方法交包十项、聊天与原件 | 新作者按最终完整方法交同一业务；只按复用条件才复用 |
| task-maker（配套本侧 spec-prd） | 旧改革任务七原地图与真答；不给归档完成任务节 | 独立旧上下文从同输入完成同稿任务节、地图与覆盖，保同一作者 | 新作者完成同样旧 build-prd 适用支；不以 P9 新链代旧支持面 |
| phase-maker | 归档 `delivery-quality-plan-20261123/spec.md` 与原验收四目标 | 独立旧上下文按本侧完整方法交完整 Phase、索引、首卡与回读 | 新作者交同输入完整产物；不给任何一侧现成答案 |
| run-phase（连同内核） | 同一真实 T001 卡与上节相同初始代码双副本 | 复用上节旧内核与真实 run-phase 的独立执行侧及全部业务 | 复用上节新内核与 run-phase 的独立执行侧；不用主生产冒独立 after |

每支的旧新执行者都未写该支本次方法、上下文隔离且互不见对侧产物；
除 run-phase 已由上节双主体覆盖外，不把一人填四行当四种完整执行。
文档业务取相同初始内容的各自副本，各侧执笔保持同一作者；
身份、源答与审批字节不为旧侧过关改写。
复用 after 仅限独立者确已完整执行同一真实业务：输入与起点同源、
方法与配套恰为本阶段最终版、有完整业务物与真实动作、聊天、原审查与下游消费，
且没看过 before 答案。只「有文件」、主生产结果与未完成新侧均不可复用；
缺一项只重做那支新侧，不改评分、真答或 Scope 造 before 成功。

### 两路可用时怎样验提速而不减判断？

除下述三条，还沿原 `efficiency-r2` 第 2/3 节核逐支去重与禁止误并行；
该原件在任务根 `quality/evidence/decision-log-refs/2026-11-30-efficiency-r2.md`，
包十 brief 87–93 亦有同文承接。

| 技能 | 本卡核的具体去重与等待 | 后续全文归属 |
| --- | --- | --- |
| decision-maker | 核 brief 已有清单，不重复前序同包调研；只查未覆盖或有新反证部分 | P4 |
| phase-maker | 同源角色一次读卡后另交首卡回读，不另派人重读同卡；不拿普通审报告代回读 | P7 |
| task-maker | 地图对齐与可执行性两焦点各判各的；同源一份并排原件，不叠两份同义全套；外源仍各拿完整四材 | P9/P12 |
| run-phase | 开发就绪后按专业合同同批派独立审查与测试，不把逐条验收等待串在审查返回后 | P16 |
| spec-maker | 新增支无旧重复读可删；P10 按确认已知、补细节、写产物；本卡不建第五支 | P10/P11 |

三项不可混作并行：卡未完成不审，先自检与聊天再派；同源与外源可同时发但不合并判断、
不互读发现，各配独立上下文；同一受影响 hunk 先修完，再由原独立测试者复测。
在既有旧新完整结果中逐支核读了什么、重复读与等待在哪里减少、判断项是否完整；
不另开对照或新计分器，当前基线本已做到就保「已成立」，不造 before 重复读。
同一真实输入的新旧两版各记一次实际用时（从人读开始到交付的墙钟）与等待点，
只作读数、不作停止门，也不与「验收活动预算」的活动分钟混算；用时下降且判断项一个不少才记提速效果。
只有真实减少浪费且判断项一个不少才记提速效果；资源差异造成的变快不冒收益。
只并行启动或估算活动分钟均不算效果证明。

### 已审最低目标的只读输入怎样接手？

本节只接 ORACLE-UNIT-RULES 的解释句接缝，不另立评分、不缩完整验收。
真实交回是任务根 `quality/evidence/build-plan/test-preparation/` 下的
`2026-11-30-034-t003-reviewed-red-six-item-handoff.md`；
同目录 `031-t003-independent-standards-review.md` 与
`032-t003-independent-spec-review.md` 给原 Standards/Spec 独立结论，
不把本作者读回当第二次审查。
`665`/`666`/`667` 三件在任务根 `quality/tests/`：
`665` 是旧十一格正文与真实 before/after，`666` 是控制与命名失败，
`667` 是完整 200 内容行传输 diff。
合法五件先使 `validate-card --bind` 与 `status --require-complete`
均退出 0 且 `evaluated 1`；
原件自身 sha 损坏时两 CLI 拒绝并可精确恢复。
`666` 到达时命名 `expected0/actual1`，两原生结果只含冷读与对抗的卡版本 gap；
四节点 `2pass/2fail` 含父聚合，仅一条是目标。

ReadonlyInputDNT：预写评分源、冻结正文与旧 reviewed sha、五件输入与预期断言只读；
实施者不得改、重生成或另造相似稿评分。
完整源见任务根 `quality/evidence/build-plan/worktree-consolidation/` 下的
`2026-12-01-009-s-preserved-source-and-reconstruction-index.json`
的 `source_items[3]`，唯一定位是
`2026-11-30-667-test-preparation-t003-fingerprint-target-diff.output`。
原相对名是 `tests/contract/kernel-fingerprint-consumption.test.mjs`，精确 12242 字节，
原稿 `sha256=fa679f5aceca9265e8ede778ccfb1c296af83ce6323fa99e575feab1f3451a36`。
该 diff 不是可执行 mjs；当前尚未物化为实施者可用的禁写供件，不依赖旧 support W 取回源码。
该新路径不是本阶段 29 写集成员，不合并主生产，不授权原 writer 写它。

未来原提供者按 009 所指单 hunk 剥首个 `+`、保 LF 与末 LF 恢复原 buffer，
核 12242 字节与原 sha，再用 `createTrackedTempDir` 的 owner scratch 物化同 basename 脚本，
脚本按 `{flag:'wx',mode:0o600}` 独占创建；不写工作树 tests、不建 worktree/branch、
不另存评分源。原独立 tester 在同一生命周期实读并 hash，用 `node --test` 消费其路径，
合法终态后 `dispose`；argv、cwd 与原输出随 capture 保留。
执行环境显式给 `WORKFLOWHUB_T003_SOURCE_ROOT`，值为当时真正实施根，由原提供者换成真实值。
本 case 直接读 source root 里的 `runtime/interface/temp-dir.mjs`、两个 CLI 与字段字典，
不以 clone 或 HEAD 重建源；评分源与 DNT 同被测产品字节分清，后者按原 29 集合法实施。
当前只说明供件导航，尚未恢复或执行，不把 `667.output` 当 mjs，不预填新回执。

### 夹具修正与失败时回哪修？

`decision-evidence-consumption.test.mjs` 第 8 与 1366 行重复导入 `realpathSync`，
`node --check` 退 1，`225` 探针报
`Identifier 'realpathSync' has already been declared`。
这是 setup 失败，不冒目标 RED：在已申报文件内窄去重，保 `existsSync` 与
`realpathSync` 绑定，不改原断言与业务夹具，由原独立者核范围。
`convergence-defaults.test.mjs` 的 `TASK_ROOT` 硬指旧 foundation 任务，
材料根又指已移走的 `specs/delivery-quality-foundation-20261122/`：
在该文件内把 scratch 改成本次受控临时根，材料改指 `specs/archive/` 下现路径，
沿现 `createTrackedTempDir` 与 `finally` 清理，历史原件只读。
两处都单列 setup 结果，不当目标 RED 或行为修复。

失败归属按岗位写；具名由 lead 在 brief 里给，卡内不预填人名，未指派记缺口。
只删直接字段而 status 或收敛摘要仍拒有效审，回写主补漏链；
少署名反而变绿，立即停该解绑 hunk 并恢复合法来源拒绝；
轻档相同输入改变，回写主按 level/source 分界缩窄共享修改；
方法错误在同任务修，只有验收或方向真变才回原决定人。

最小回退单元按任务算：本任务自己的 hunk 组先撤；只有内核条款与四支接线这类
跨任务相反义务才升为整组，按任务号倒序撤，不按单文件回退。
回退基准是 P2/T001 真实交回后、本任务首改前 capture 的当前字节；
保 P1/P2 增量、他人 dirty、原输入、审查发现与失败原件。
基准 capture 还没产生：任务 1 写主在 P2 交回后、首改前用同一 capture 入口落
`quality/tests/` 日期编号原件，落点写进执行事实；P2 未交回前任务 1 不开工。
估计 15 活动分钟内撤回与定向验证；无实测，独立测试者实施时回填。
不可逆步骤 N/A：只改仓内可逆字节，不发布、不改外部权限。
预演当前为 `unavailable`：计划只做源走查，未真退；未来独立测试者核基准恢复、
无补偿遗漏、他人不动、失败保留与耗时。
无法回滚由唯一开发写主修；未指派时 lead 在 build-code 派发前指定。

三个假设失败：一是独立测试者改卡后跑 status 仍见「卡版本不匹配」，
此时交回前停指纹链、读 status 与 validate-card，回写主修漏读口；
二是后写作者复跑轻档，首动作或原产物变了，此时停共享 checker hunk、
保当前差异、回写主补现分支对照；
三是消费者只拿到模板标题、没有任务节或真实 diff，此时记 `incomplete`，
回执行父代理补业务生产与真实读回。

## 下一消费者拿什么继续？

- **下游**：四支作者先拿同版内核、最小接线与退役读口；P4/P5/P7/P9/P16 只做各自表达重写，
  不补本卡缺的功能；P6 消费导航「规格写法」，P7 全文重排；P19 只读本卡首判。
  残余与未闭环：四支完整业务、旧新比较与目标 RED/GREEN 均未执行，
  owner 是未来执行父代理与独立测试者，恢复条件是 P2/T001 交回后按任务号推进。
- 原设计时点的路由不可达与 `provider_attempts=0` 只属
  `quality/evidence/build-plan/closeout-guide/` 下的
  `2026-11-30-003-unit-review-route-budget.md`
  只属历史失败，不代表当前无可用路由；旧对象后来的 Kimi 单源与三 major 修复照保。
  本轮对象由 Root 另开窗口，真实组 087 一次 `selected/attempts=5`、四路 completed、
  一条 `PROVIDER_HEALTH_FAILED` 且无 raw，整组 partial，同族 codex 只补充；
  `2026-11-30-017`、`-018` 两件 make-decision detail 原件直接回作者，
  作者保 15 条原发现逐项四态，修后只回原 peer 定向核，不另开外源；
  失败不补发、不换源，未覆盖保原原因与 owner。

## 每张任务卡怎么写？

本 Phase 按开发与验收范围切成五个任务：一个任务是能独立开发并独立验收的增量，
做完一个就在它自己最后一次改动落盘后跑那次回放，过了再进下一个；
四支回放各自独立，最后由同一位独立判者一起判，见验收 1。
切法不按文件、不按步骤：任务是四支各自的一次真实交付，加上登记与导航这一件；
同一个文件里为同一交付服务的改动留在同一张卡，同一交付的开发与它的测试也留在同一张卡。
五个任务的验收范围都是 AC-ROUTE-003 的子集，不凭空多出 AC；审查与终末验收仍按 Phase 一次；
任务编号本 Phase 内从 `T001` 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：decision-maker 作者交三件，有效审后改卡不再追签

为什么做：决策作者被两套相反条款同时约束，改一个解释字就要重答整套问题。
谁在什么时候用：`p3-decision-runner`，decision-maker 作者在单元交付、贴方案卡那一刻。
交付什么：内核条款这一版补齐、决策技能与三个脚本及模板接上新读口、改卡不再追签。
失败信号：仍需 `reviewed_card_sha256`、或去掉署名反而变绿、或 R6 仍要求每支写十一格。
不做什么：不重写 P4 的全文表达、不改轻档与 runtime、不碰另三支的技能文件。
前置：P2/T001 交回根入口与检查器当前字节；恢复 004/001/002/003 原问答在手；
lead 对「按 v1.4.0 补条款、不升版」的书面答复（未到前不落版本节定稿句，该条记 `incomplete`）。
怎么做：先取基线与目标失败，再改内核与决策侧，跑同一条配对命令，最后交独立回放。
怎么验收：验收范围是验收 1 决策支的文档与脚本面；有效审后改卡复走的读口行为面
按任务 4 与验收 1 合判，本任务不单独判该面。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-013、N-014、AC-ROUTE-003。
下游（含何时停）：任务 2/3/4 读本任务交回的内核当前字节；判据出第二份即停并改指针。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P10（本地追踪别名，指
  `quality/evidence/decision-maker/p10/card-human.md`，非用户原编号）；
  N-010、N-013、N-014；工作包十 D-3、D-4、D-7、D-8；恢复 004 seq753/1808、
  001 seq2397/2404、002 seq2633/2640、003 seq2787/3895/3927；
  FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024；AC-ROUTE-003；ORACLE-UNIT-RULES。
- **输入**：P2/T001 交回的根 make-decision 入口与 `tools/cli/check-stage-steps.mjs` 当前字节；
  恢复 001—004 原问答 JSON；内核、协议与 decision-maker 当前字节。
  producer 是决策作者，consumer 是下游计划读者；首改前交，缺件回各原 owner。
- **文件 / 符号**：`skills/unit-kernel/SKILL.md` 的条款表与 R6 分界、R10、R12、
  八类影响面、两条流水线第 2/4 步、description 与反例①、版本节说明；
  `skills/unit-kernel/references/review-protocol.md`；
  `skills/decision-maker/SKILL.md`；
  `tests/contract/direction-package-review-scope.test.mjs`；
  符号：`validateCard({cardPath, bind, packageDir})`、`status.mjs` 与
  `dispatch.mjs` 的既有入口，加三张模板；owner 是 P3 唯一开发写主。
- **动作**：先取基线，再按序改：内核条款与两处归口、协议、决策技能与脚本、模板；
  八类影响面的八类名与判据只读 `skills/decision-maker/scripts/dispatch.mjs`
  的 brief 第 2 条（唯一枚举处），卡内不复制第二份；
  撤卡版本门与 `reviewed_card_sha256` 必填，保卡形、原件可读、身份与真答匹配；
  最后跑同一条配对命令与轻档对照，交独立回放。
- **使用场景**：`decision-maker 作者`｜单元交付那一刻、聊天贴方案卡的同时｜
  `skills/wh-review/SKILL.md` 与本次业务产物原件｜
  聊天里有方案卡、真实审查原件与业务产物三件，改卡解释字不再重签｜
  不重写后段全文、不追指纹。
- **输出 / 失败**：有效审后改卡解释字仍可复核，坏来源拒绝口径见验收；
  非法输入与不可读原件保原错误文案；scratch 用现夹具 `finally` 回收。
- **边界 / 禁止改动**：不改另三支技能文件、`flows/small` 与 steps、`runtime/`、
  历史原件与别的 Phase 卡；不改 `spec.md` 与 `decision-log.md` 的产品承诺。
- **依赖**：P2/T001
- **测试层级 / 技能**：命令面＝`node --test` 的卡审契约（文本断言：两栏与无摘要要求）；
  方法面＝独立读者消费技能与模板；主技能 `skills/backend-testing/SKILL.md`；
  UI 与浏览器不适用，本卡无页面。两个公开 CLI 的行为断言归任务 4 的门禁与 `666` 同源。
- **场景 / 夹具或服务**：受控真包先做一次合法独立审查，再只改解释字；
  坏例去署名、假原答、错包、破原件自身摘要、严重 finding 未修；
  副本在同进程 scratch 建、用、`finally` 收，原件不删；
  SIGINT/TERM/SIGKILL、活 PID、符号链接与换 inode 的回收规则只读
  `skills/run-phase/SKILL.md` 的 scratch 节，不另建清理器。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/direction-package-review-scope.test.mjs`
- **预期退出码**：RED nonzero（窄 TCR 写入新断言后；TCR 前该文件 7 pass，不是 RED）；
  GREEN 0
- **RED 目标失败**：ORACLE-UNIT-RULES。目标是「有效审后只改卡解释字，两公开读器仍接受」；
  该断言已由 `666` 具名取得：解析源为 `667`（12242 字节、`fa679f5a…`），
  到达 `expected0/actual1`，失败点是冷读与对抗的卡版本 gap。
  本任务的文档断言面与三个读口脚本（`validate-card.mjs`／`status.mjs`／`dispatch.mjs`）同在本卡；
  窄 TCR 在 `direction-package-review-scope.test.mjs` 写入
  「两栏可读、无摘要要求」的文本断言后必须真失败；脚本行为面的复跑归任务 4，本卡只记 `incomplete`。
- **RED 证据**：已有原件 — 任务根 `quality/tests/` 下
  `2026-11-30-666-test-preparation-t003-fingerprint-target-red` 的 `.json`
  与 `.output`，退 1、`actual 1 / expected 0`，四节点 `2pass/2fail`。
  风险为决策作者误把模板里的摘要字段当成仍须一致，改卡后又被旧读口拒。
  客观替代为独立复放「合法审后只改解释字」并重放两个公开 CLI（validate-card 与 status），
  再加文档审查核两栏；判据是复放里出现一次具名追签即判未达成。
  本轮未物化 `667` 的 mjs，故只引用历史 RED，不冒本轮已复跑。
- **GREEN 判定器**：ORACLE-UNIT-RULES。同一命令转绿，且坏署名、假原答、错包、
  破原件四类仍具名失败；独立读者 `p3-decision-runner` 交出业务件与三件后被下游接住。
- **证据**：planned: `quality/evidence/build-code/P3/acceptance/index.json` 的
  `AC-ROUTE-003` 行；落点 `AC-ROUTE-003/consumer-run/decision-maker/`。
- **覆盖上限**：只证决策支与内核这一版条款，不证另三支回放、全文表达与 provider 可用。
- **停止 / 恢复**：判据出第二份即停改指针；少署名变绿先撤相应 hunk、保原拒绝面；
  缺 P2 交回或原问答只停本任务；lead 书面答复未到即停版本节定稿句、该条记 `incomplete`；
  方向或验收变化交原决定人。
- **完成**：前置（不作完成条件）：内核与决策侧正文、方向审契约的原输出可回读。
  完成条件（只写效果）：独立读者按改后方法交完整业务与三件，同源与外源同批发出、
  互不看发现，文档面断言转绿，且下游接住。
  读口行为面不在本任务完成条件内，按任务 4 的验收记录读；
  语义未判记 `incomplete` 并写判者与证据落点。

### 任务 2：任务作者在同稿 PRD 交任务节，分节审不再要求卡节摘要

为什么做：task-maker 既要写十一格，又被要求交卡节摘要，两处都照做才「有效」。
谁在什么时候用：`p3-task-runner`，task-maker 作者在旧 build-prd 同稿扩展任务节那一刻。
交付什么：接 R10/R12，保三锚、同作者与真地图答复；分节审两路不再要求摘要。
失败信号：任务节仍要求十一格、分节审靠摘要判有效、地图答复被冒成新确认。
不做什么：不建 P9 的独立任务文件链、不改 `spec-prd` 的 PRD 模板与 steps。
前置：任务 1 交回内核当前字节；旧改革任务七原地图与真答在手。
怎么做：只改 task-maker 与 spec-prd 的分节指针，再做摘要断言的窄 TCR，跑配对命令。
怎么验收：验收范围是验收 1 的任务支，本任务单独可判。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-014、AC-ROUTE-003。
下游（含何时停）：P9/P12 接同一任务标准与文件审；两路要求被拆到两处即停改回一处。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P10；N-010、N-014；工作包十 D-5、D-6、D-7；恢复 004 seq753/1808、
  002 seq2633/2640；FR-ROUTE-020、FR-ROUTE-024；AC-ROUTE-003；ORACLE-UNIT-RULES。
- **输入**：任务 1 交回的内核与协议当前字节；旧改革任务 `presented-task-map.md` 任务七、
  `map-questions-and-replies.json` 原题与真答、同任务决定原话。
  producer 是任务作者，consumer 是下游计划读者与 P9/P12；首改前交。
- **文件 / 符号**：`skills/task-maker/SKILL.md`
  （`expand-task-section`、`sectional-review`、阈值三锚）；
  `skills/spec-prd/SKILL.md` 的分节审指针；
  `tests/contract/prd-sectional-review.test.mjs` 的第一条用例；
  N/A — 非代码方法文字；owner 是 P3 唯一开发写主。
- **动作**：先在 task-maker 接 R10/R12，把 `skills/task-maker/SKILL.md:151`
  「同一卡节摘要」那一句改成「两路只要求同版卡与各自原件」，再改 `spec-prd` 指针，
  再窄改第一条用例的摘要断言，保两路与有效单源发现，最后跑配对命令。
- **使用场景**：`task-maker 作者`｜旧 build-prd 同稿扩展任务节那一刻｜
  `workflows/build-prd/SKILL.md` 与本次同稿 PRD、地图行｜
  任务节与地图、覆盖表一起交得出，分节审两路不再靠摘要判有效｜
  不建独立任务文件链、不删旧入口。
- **输出 / 失败**：同一作者在同稿交任务节、地图与覆盖；两路发现一次处置；
  摘要字段缺失不再单独使结论失效，身份与原件不足仍具名拒绝。
- **边界 / 禁止改动**：不改 `workflows/build-prd/steps.json` 与 `flows/*/steps.json`、
  不建 P9 的独立任务链、不改 PRD 模板与地图答复原件。
- **依赖**：T001
- **测试层级 / 技能**：契约面＝`node --test` 的分节审用例（用 `--test-name-pattern` 收窄到目标用例）；
  方法面＝独立任务作者交同稿产物；主技能 `skills/backend-testing/SKILL.md`；
  不跑全量，避免撞 `build-prd/steps.json` 的既有差异。
- **场景 / 夹具或服务**：正例是旧改革任务七原地图与真答；坏例是地图答复被冒新确认、
  两路要求拆两处、任务节套十一格；副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern=同节两路 tests/contract/prd-sectional-review.test.mjs > /tmp/p3-t002-gate.log 2>&1 && grep -q "✔ 同节两路在 task-maker 同一处定义两路要求与 sha256 摘要算法，且不各写一份" /tmp/p3-t002-gate.log`
  两步：第一步跑过滤式，第二步断言输出里出现**那条具名 `✔` 用例行**；两步都过才是绿。
- **预期退出码**：RED nonzero; GREEN 0（2026-12-02 两步命令实测 GREEN 为 **0**，RED 时为 **1**）。
  **为什么必须两步、不能只跑 `node --test --test-name-pattern=同节两路`**：
  `node --test` 的零命中和单条真命中**都报 `tests 1 / pass 1 / fail 0`、都退 0**
  （2026-12-02 实测：`--test-name-pattern='ZZZ-NO-SUCH'` 与真命中读数数值完全相同），
  所以「断言 tests == 1」完全无效；0 这个退出码必须由第二步真断言过才算绿，
  不是「tests 1 / pass 1」那种空 match。
  **反证测法**：把第二步 `grep -q "✔ 同节两路在 task-maker…"` 里的用例名改成任意错名
  （例如 `✔ 同节两路ZZZ-WRONG`），整条命令必退 **1**（2026-12-02 实测 1）。
  改错用例名后仍退 0，说明这条门禁没在断言具名行，按假绿处理。
  **整文件带出的既有红**：`node --test tests/contract/prd-sectional-review.test.mjs`
  整文件是 **5 passed / 1 failed、exit 1**，那 1 红是
  `不引入新的用户答复要求，不改冻结审查与 steps schema`（改前既有、属冻结 schema 面，不归本卡）。
  正因为有这 1 条与本卡无关的既有红，本任务保留过滤式，而不是改整文件。
  **不许改成整文件、不许把 `-t`/pattern 收得更窄、不许删第二步 `grep`**。
- **RED 目标失败**：ORACLE-UNIT-RULES。窄 TCR 后该用例断言：分节审两路只要求同版卡与
  两路原件，不要求卡节摘要 sha256。实现前该断言必须真失败，失败点是摘要要求仍在意，
  不是 `build-prd/steps.json` 的既有差异（那条不在本用例里）。
- **RED 证据**：N/A 现状 — 理由：目标断言要等窄 TCR 写入才存在。
  风险为任务作者误把「文件里还有摘要字段」当成仍须一致，交稿后结论被判无效。
  客观替代为独立复放一次同稿任务节并重放分节审判定器，再看两路原件是否各自可核。
  判据是复放里出现一次「缺摘要即判无效」即判未达成。
- **GREEN 判定器**：ORACLE-UNIT-RULES。同一命令转绿，两路与两条原发现仍在，
  有效单源发现保留，两路不全仍记未过；独立任务作者交稿后下游计划读者能说出四行验法。
- **证据**：planned: 同上索引 `AC-ROUTE-003` 行；
  落点 `AC-ROUTE-003/consumer-run/task-maker/`。
- **覆盖上限**：只证任务节与分节审，不证 P9 的独立任务链、PRD 整稿与规划文件审。
- **停止 / 恢复**：两路要求被拆两处即停改回一处；摘要断言改不动时停该用例回原冻结者；
  缺地图原件回旧改革任务提供者；方向变化交原决定人。
- **完成**：前置（不作完成条件）：两文件正文与该用例原输出可回读。
  完成条件（只写效果）：独立任务作者交同稿任务节、地图与覆盖，
  分节审在无摘要时仍给出两路结论，下游读者据此说出输入、四行验法与依赖；语义未判记 `incomplete`。

### 任务 3：计划作者照八步写出可开工的卡，并说清两张卡与摘要的边界

为什么做：phase-maker 现文只有 R9 的七节卡指针，没有 R10 的方案卡与三件，
作者说不清交付哪几件；索引写集摘要的解析失败也容易被读成审查失效。
谁在什么时候用：`p3-phase-runner`，phase-maker 作者写完一张卡、要交独立回读那一刻。
交付什么：八步与首卡回读不动；接 R10/R12，写清三件与改卡不追签；
摘要按 `skills/spec-plan/SKILL.md:354` 至 `356` 只作索引解析；
解析失败是导航缺，不等于审查失效。
失败信号：作者仍答不出三件、或把摘要不符当审查失效、或八步被压成一段。
不做什么：不改 `spec-plan` 正文与 `templates/index-template.md`、不碰别的 Phase 卡。
前置：任务 1 交回内核当前字节；归档计划规格与原验收四目标在手。
怎么做：只改 `skills/phase-maker/SKILL.md`，把摘要归到导航一栏，保八步与回读六项。
怎么验收：验收范围是验收 1 的计划支，本任务单独可判。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-013、AC-ROUTE-003。
下游（含何时停）：P7 接同一方法做全文重排；八步被压成一段即停该节回写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P10；N-010、N-013；工作包十 D-3、D-5、D-6、D-8；
  恢复 004 seq753/1808、003 seq3927；FR-ROUTE-020、FR-ROUTE-023；
  AC-ROUTE-003；ORACLE-UNIT-RULES。
- **输入**：G-2 文档无新行为。任务 1 交回的内核当前字节；
  归档 `delivery-quality-plan-20261123/spec.md` 与原验收四目标、原首卡与缺供件结果。
  consumer 是 P7 全文作者与独立回读者；首改前交。
- **文件 / 符号**：`skills/phase-maker/SKILL.md`；符号是八步、回读契约与摘要句；
  N/A — 非代码方法文字；owner 是 P3 唯一开发写主。
- **动作**：只改这一份：接 R10/R12，写清方案卡三件与改卡不追签；
  摘要只作索引解析（`spec-plan:354`–`356`），解析失败不等于审查失效；
  保八步、首卡回读六项与独立回读。
- **使用场景**：`phase-maker 作者`｜写完一张卡、要交独立回读那一刻｜
  `skills/phase-maker/SKILL.md` 与本次卡、索引行｜
  交出的卡能被没写卡的人照做，改卡不再把索引摘要当失效｜
  不改 spec-plan、不改索引模板。
- **输出 / 失败**：八步与回读六项可读，摘要退出审查判据；缺索引行仍具名报缺，
  摘要不符仍可报警但不单独使审查失效。
- **边界 / 禁止改动**：不改 `skills/spec-plan/SKILL.md`、`templates/index-template.md`、
  其它 Phase 卡与 `phases/index.md`。
- **依赖**：T001
- **测试层级 / 技能**：接线面＝`node --test tests/contract/four-skill-wiring.test.mjs`
  （核 phase-maker 被真实步骤声明、公开入口读到同一份技能、负例有效；
  2026-12-02 改前实跑退出 0、`8 pass`；该文件只读，不在本卡写集，本任务不改它）；
  方法面＝独立计划作者写一张新卡并交回读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是归档规格与原验收四目标；
  坏例是只套四块模板、给现成 Phase 答案、或只交大纲；副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test tests/contract/four-skill-wiring.test.mjs`
- **预期退出码**：客观检查预期 0；不执行 RED；替代未执行不能当 GREEN。
  既有接线与最终字节同范围复跑，现有红逐因披露；setup 与导入失败不作目标 RED。
- **RED 目标失败**：ORACLE-UNIT-RULES。断言：改后正文必须让独立计划作者读出
  交付哪三件、改卡不追签、摘要只作解析；现文缺这三句，复读答不出即拒绝通过。
- **RED 证据**：N/A — 理由：纯方法文档，无新增运行行为。
  风险为计划作者误把摘要不符当成审查失效，改一个字就重做首卡回读。
  客观替代为独立计划作者按同一归档规格真走一次的文档审查，
  判据是复读里出现一次「答不出三件」或「摘要不符即失效」即判未达成。
- **GREEN 判定器**：ORACLE-UNIT-RULES。同一命令退出 0，且独立计划作者交出的卡被
  执行读者照做成功、复读六项齐全；语义未判记 `incomplete`。
- **证据**：planned: 同上索引 `AC-ROUTE-003` 行；
  落点 `AC-ROUTE-003/consumer-run/phase-maker/`。
- **覆盖上限**：只证计划支与摘要退出审查判据，不证 spec-plan 全文、索引生成与其它卡。
- **停止 / 恢复**：八步被压成一段即停该节；摘要仍被当失效即改回解析口径；
  缺归档规格回原提供者；方向变化交原决定人。
- **完成**：前置（不作完成条件）：方法正文与接线命令原输出可回读。
  完成条件（只写效果）：独立计划作者按改后方法写出的卡被陌生人照做，六项复读齐全，
  摘要不再单独判失效；语义未判记 `incomplete`。

### 任务 4：执行阶段与阶段读取口收窄，改卡不追签在全链成立

为什么做：build-code 入口正文过宽，阶段读取口仍按摘要判有效性。
谁在什么时候用：`p3-run-phase-runner`，run-phase 作者按 build-code 开一次真实执行那一刻。
交付什么：四份阶段入口按 R11 去重（删重复复述、保步骤编号与具名锚），执行技能接 R10/R12，阶段检查器退役摘要判据。
失败信号：入口仍写整套方法、或检查器仍据摘要判失效、或轻档相同输入变了。
不做什么：不改 steps、不改 runtime 生产代码、不改 P9 的步骤语义与 P16 的全文表达。
前置：任务 1 交回内核当前字节；本卡任务 1 的落地卡与两份起点副本在手。
怎么做：先窄改检查器四函数与 `chatReceiptOk`，再收窄四份入口，再改 run-phase，最后跑配对命令。
怎么验收：验收范围是验收 1 的执行支，本任务单独可判。
证据：类型与落点见卡末「证据」字段，证明 N-010、N-013、N-014、AC-ROUTE-003。
下游（含何时停）：P16 接同一执行方法做全文；轻档同输入改变即停该 hunk 回写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P10；N-010、N-013、N-014；工作包十 D-5、D-6、D-8；
  恢复 004 seq753/1808、001 seq2397/2404、003 seq2787/3895/3927；
  FR-ROUTE-020、FR-ROUTE-023、FR-ROUTE-024；
  AC-ROUTE-003；ORACLE-UNIT-RULES。
- **输入**：任务 1 交回的内核当前字节；本卡「同一真实 T001 怎样取得旧新完整内核的消费结果？」
  所指的两份相同起点副本——由外层独立方法测试组织者在前写者交回后、首改前切出，
  任务 1 只交内核当前字节，不产出该副本，取不到回该组织者；
  三份测试的当前字节。producer 是执行作者与阶段检查器，consumer 是独立测试者与 P16；
  首改前交，缺件回原 owner。
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs`；
  符号：`coldReadGaps`、`fiveMaterialDeclarationGaps`、`reviewIdentity`、
  `versionedReviewGaps`、`chatReceiptOk`；
  `skills/run-phase/SKILL.md` 八锚；
  `workflows/make-decision/SKILL.md`、`build-prd/SKILL.md`、
  `build-plan/SKILL.md`、`build-code/SKILL.md` 的阶段入口；
  `tests/contract/convergence-defaults.test.mjs`、`check-stage-steps.test.mjs`、
  `decision-evidence-consumption.test.mjs`；owner 是 P3 唯一开发写主。
- **动作**：先修重复导入让测试可收集，再按 level/source 边界窄改四函数与 `chatReceiptOk`，
  四份入口只删与内核重复的复述、保步骤编号与具名锚，接 run-phase 八锚，
  最后跑配对命令与轻档对照。
- **使用场景**：`run-phase 作者`｜按 build-code 开一次真实执行那一刻｜
  `skills/run-phase/SKILL.md` 与本次 Phase 卡、真实 diff｜
  入口只留四项、阶段读取口不因卡字变化判失效，轻档同输入结果不变｜
  不改 steps、不改 runtime。
- **输出 / 失败**：阶段读取口对有效审的卡不再追签；坏来源四类仍具名拒绝；
  轻档同输入给同一结果；失败保原错误码与报告。
- **边界 / 禁止改动**：不改 `workflows/*/steps.json` 与 `flows/small`、`runtime/`、
  `runtime/review/review-policy.mjs`、历史原件、P9 与 P16 的步骤语义。
- **依赖**：T001
- **测试层级 / 技能**：命令面＝两组模式的 Vitest 选择；
  第三面＝`check-stage-steps.test.mjs` 用 vitest 跑（改前 228 passed、退出 0，
  其中 `uses flows/small/steps.json when the decision declares 轻档` 是轻档同输入对照的入口）；
  模块面＝`check-stage-steps` 与 `validate-card`／`status` 三条公开入口；
  结构面＝公开入口读技能；主技能 `skills/backend-testing/SKILL.md`；UI 不适用。
- **场景 / 夹具或服务**：正例是落地卡与真实 diff；坏例是改卡后仍判失效、缺署名仍通过、
  轻档首动作改变、第三方轮次被接受；副本在 scratch 做并 `finally` 回收。
  两处夹具修正单列 setup，见「夹具修正与失败时回哪修？」：材料根改指
  `specs/archive/` 下现路径，`TASK_ROOT` 改成本次受控临时根，历史原件只读。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run
  tests/contract/convergence-defaults.test.mjs
  tests/contract/decision-evidence-consumption.test.mjs
  -t "ORACLE-CONVERGENCE-VERSION|ORACLE-P3-ROLE-SOURCES"`
- **预期退出码**：RED nonzero; GREEN 0。
  **2026-12-02 本工作树本条命令实测真值：退出 1，6 failed / 15 passed / 113 skipped（共 134 条）**——
  RED 早已成立，但**不是本卡要的目标 RED**，也不是 0。这不是「预期非 0 就算通过」。
  **为什么现在是红的**：6 条失败分两类，归属不同、修法不同。
  - **5 条是 setup 失败，不是目标 RED**：`convergence-defaults.test.mjs` 的 fixture 读
    `specs/delivery-quality-foundation-20261122/spec.md`，该路径在 W 下不存在
    （`ls specs/ | grep foundation` 空，2026-12-02 实读；原件在 `specs/archive/` 同名目录下），
    五条 `ORACLE-CONVERGENCE-VERSION` 用例全部 `ENOENT` 抛在 `:78` 的 `readFileSync`。
    按本卡自己的规矩，setup 失败不计目标 RED，也不记通过。
  - **1 条是真目标红**：`decision-evidence-consumption.test.mjs` 的
    `ORACLE-P3-ROLE-SOURCES bound card, wrong source and wrong bytes > rejects role originals that reviewed different card bytes`，
    `expected +0 to be 1`，正是本任务要改的那处追签判断。
  **谁修、最晚何时**：`P3/T004` 的唯一开发写主。两处夹具按下方「夹具修正与失败时回哪修？」
  窄修（材料根改指 `specs/archive/` 现路径、`TASK_ROOT` 改本次受控临时根），
  最晚在本 Phase 交回前同范围复跑一次；`decision-evidence-consumption.test.mjs`
  第 8 与 1366 行的重复导入也由同一写主在首产品 hunk 前窄去重，当前 `node --check` 退 1。
  **绿了之后这个字段该变成什么**：夹具修好 + 窄 TCR 写入后，本条命令应为
  **退出 0、0 failed，passed / skipped 按当次实跑记**；若届时仍红，
  逐条按「目标是哪一条、归谁」写清，不许把残余红含进「预期 1」蒙过去。
  追求退出 0 不得靠删断言、放宽过滤器或把 `-t` 改成更窄的 selector。
- **RED 目标失败**：ORACLE-UNIT-RULES。窄 TCR 改两处：
  `convergence-defaults.test.mjs` 的材料根改指 `specs/archive/` 下现路径，
  `decision-evidence-consumption.test.mjs:1174` 的「退 1」改成「改卡不追签后退 0」。
  改后断言：有效审后只改卡解释字，
  `check-stage-steps` 的四函数与 `chatReceiptOk` 不再判失效，
  `validate-card --bind` 与 `status --require-complete` 仍退 0。
  已具名取得的原件是 `666`（解释句目标，`actual 1` / `expected 0`，源 `667`／`fa679f5a…`）；
  其余目标在夹具修好、窄 TCR 写入后复跑，取得前记 `unavailable`。
  三个 `P5 stage-steps evidence gaps` 用例属既有红，不列入本任务目标；
  本来就通过的目标用例原样记「本来通过」，不为造红回退原件。
- **RED 证据**：已有原件加缺面 — 任务根 `quality/tests/` 下 `666` 的 `.json` 与 `.output`
  给出具名 RED（退 1、`actual 1 / expected 0`）；`667` 的 mjs 本轮未物化，未复跑。
  风险为执行作者误把命令转绿当成读取口已退役，轻档被打坏没人记账。
  客观替代为独立测试者按夹具修正后复放六例，重放 `check-stage-steps`、
  `validate-card`、`status` 三条入口，加轻档前后对照与文档审查；
  判据是复放里出现一次追签或一次轻档差异即判未达成。
- **GREEN 判定器**：ORACLE-UNIT-RULES。同一命令六例转绿，坏来源四类仍拒，
  轻档相同输入结果一致；独立测试者据真实 diff 与 AC 判过。
- **证据**：planned: 同上索引 `AC-ROUTE-003` 行；
  落点 `AC-ROUTE-003/consumer-run/run-phase/`。
- **覆盖上限**：只证执行支与读取口，不证 P16 全文、steps 语义与 provider。
- **停止 / 恢复**：轻档同输入改变即停该 hunk；坏来源变绿先撤解绑 hunk；
  `node --check` 仍失败即停该测试路径；方向变化交原决定人。
- **完成**：前置（不作完成条件）：测试可收集、夹具修正后六例有真实输出、轻档对照有读数。
  完成条件（只写效果）：目标用例转绿（本来通过的原样记）、坏来源四类仍拒、轻档一致；
  四份阶段入口开篇各只剩四项（派谁、按什么走、何时停、阶段末如何收），
  与内核重复的规则复述为 0；`steps.json` 与检查器消费的步骤编号、
  `phase-三角色与七步顺序` 等具名锚、各阶段专属方法正文仍在（以内核「四份差异对照」表为准），
  由独立读者逐份读出这四项；D-6 的 grep 判据仍为 0；
  独立测试者与下游接住；语义未判或目标 RED 未取得时记 `incomplete` 并写恢复条件。

### 任务 5：概念导航与登记同批落地，读者按概念名直达现标准

为什么做：标准散在九个技能里，读者按技能名猜，找不到「规格写法」这类现正文。
谁在什么时候用：`p6-spec-writing-reader`，P6 写规格前要定位现标准那一刻。
交付什么：四列导航落地，登记与 bundle 同批更新，读者按概念名直达原节。
失败信号：导航写了不存在的锚、只留空标题、或规则正文被复制进索引。
不做什么：不写规则正文、不改 catalog 之外的历史登记、不建第二个索引家。
前置：任务 2/3/4 交回当前字节；真实原节锚在手。
怎么做：按现正文逐条核锚，落四列导航，同批改 bundle、move-map、catalog 与 manifest。
怎么验收：验收范围是验收 1 的导航面，本任务单独可判。
证据：类型与落点见卡末「证据」字段，证明 N-010、AC-ROUTE-003。
下游（含何时停）：P6/P7 按导航读标准；任一锚打不开即判该行不可用并回写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：CARD-P10；N-010；批次二 D07 原答与包十一 design 第十节；
  FR-ROUTE-020；AC-ROUTE-003；ORACLE-UNIT-RULES。
- **输入**：任务 2/3/4 交回的技能当前字节与真实锚；
  `skills/catalog.yaml`、`docs/architecture/move-map.json`、
  `skills/unit-kernel/skill-bundle.json` 与 manifest 投影的当前字节。
  consumer 是 P6/T001 与 P7 的标准读者；首改前交，缺件回原 owner。
- **文件 / 符号**：新增 `skills/unit-kernel/references/pointer-index.md`；
  修改 `skills/unit-kernel/skill-bundle.json`、`docs/architecture/move-map.json`、
  `skills/catalog.yaml`、`repo-skills.manifest.json` 与
  `tests/contract/unit-kernel-wiring.test.mjs`；符号 N/A — 方法文字；
  owner 是 P3 唯一开发写主。
- **动作**：四列逐字为「概念名」「权威文件与节名」「什么时候读」「谁是 owner」；
  按现正文逐条核锚后落盘，登记职责与消费者，`--check` 核对投影，再加导航读回用例。
- **使用场景**：`p6-spec-writing-reader`｜写规格前要定位现标准那一刻｜
  `skills/unit-kernel/references/pointer-index.md` 与
  `skills/spec-specify/SKILL.md`｜
  按概念名直达现原节并说出首个实际动作，不再按技能名猜｜
  不复制规则正文、不建第二个索引家。
- **输出 / 失败**：每行指到现节且能读回；无效锚或空正文判该行不可用；
  缺登记时 `build-skill-manifests --check` 具名失败。
- **边界 / 禁止改动**：不改被导航各技能的正文、不改历史登记与归档、
  不改 `phases/index.md` 与别的 Phase 卡。
- **依赖**：T002、T003、T004
- **测试层级 / 技能**：接线面＝`node --test tests/contract/unit-kernel-wiring.test.mjs`；
  登记面＝`node tools/cli/build-skill-manifests.mjs --check`；
  方法面＝独立读者按导航读回；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例是现正文的真实锚；坏例是无效锚、空正文、只留标题、
  把正文抄进索引；副本在 scratch 做并 `finally` 回收。
- **RED/GREEN 门禁命令**：`node --test tests/contract/unit-kernel-wiring.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-UNIT-RULES。窄 TCR 后新增用例断言：导航文件存在、每行锚可读、
  空正文与无效锚被点名。实现前该用例必须真失败，失败点是导航文件不存在，不是导入错误。
- **RED 证据**：N/A 现状 — 理由：目标用例要等窄 TCR 写入才存在，现 14 例只核内核条款与调用边。
  风险为标准读者误把 catalog 元数据命中当成读到正文，导航写空锚也没人发现。
  客观替代为独立读者按导航逐行走一遍并重放 `unit-kernel-wiring` 与 `--check`。
  判据是复读里出现一次打不开的锚或空正文即判未达成。
- **GREEN 判定器**：ORACLE-UNIT-RULES。同一命令转绿，`--check` 退出 0，
  独立读者按概念名读出原节与首个实际动作。
- **证据**：planned: 同上索引 `AC-ROUTE-003` 行；
  落点 `AC-ROUTE-003/consumer-run/navigation/`。
- **覆盖上限**：只证导航与登记，不证被导航正文的质量与 P6/P7 的首判。
- **停止 / 恢复**：任一锚打不开即判该行不可用；投影与 catalog 不一致即停该行；
  move-map 冲突回登记 owner；方向变化交原决定人。
- **完成**：前置（不作完成条件）：导航与登记字节、两条命令原输出可回读。
  完成条件（只写效果）：独立读者按导航读出原节与首个实际动作，`--check` 与接线用例均过；
  语义未判记 `incomplete`。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。主体只有一件事：开发完成后，五个没参与写卡与实施的人
（四支读者加一个导航读者），各拿改完的真实方法与一份原真输入真用一次，结果被接住。
验收通过 = 用起来了并被接受；不是六件写齐，不是命令退 0，也不是字段在场。
五份回放各出各的原件，互不代替；本卡没有页面、组件或样式交付。
「根本没做」长什么样：只改条款版本、贴了规则却没产业务件、只交清单或只有主生产结果。
即使命令退 0、条款与登记标题都在，仍判该支没发生。

不适用 —— 本卡无页面、路由、组件或样式改动：写集是 `.md`、`.mjs` 与契约测试，
仓库根无 `apps/` 目录，依据是全局非 UI 判断。

### 验收 1：AC-ROUTE-003 四支各用一次并交出三件，导航与改卡复走也被接住

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P10 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：五个没参与写卡与实施的读者各用一次：`p3-decision-runner`、
  `p3-task-runner`、`p3-phase-runner`、`p3-run-phase-runner` 与
  `p6-spec-writing-reader`（最后一个只读导航）。
  每支在自己那个任务最后一次改动落盘后当场回放业务与三件，不等别的支；
  回放各自独立、各出原件，最后一起交给同一位独立判者。
  每支只拿改后技能与真实输入，交一份完整业务与三件，再只改卡解释字复走一次。
  三件就地列全：聊天方案卡、真实审查原件、本次业务产物。
  改卡复走各走四条读取口：`validate-card --bind`、`status --require-complete`、
  `check-stage-steps --card` 与 `run-checks` 聚合。
  这四条读取口与四份阶段入口都由 T004 落盘，所以「改卡复走」与「内核 v1.4.0 与四入口同版」
  只在 T004 之后统一复走一次；T001—T003 那三支在那之前把这两项记 `incomplete`，
  不据此判该支失败，也不拿旧读口的结果冒改后通过。
  决策支与执行支另按「同一真实 T001 怎样取得旧新完整内核的消费结果？」做改前改后隔离消费，
  任务支与计划支按同节四行表取各自 before／after；
  四支都按「两路可用时怎样验提速而不减判断？」观察同源与异源是否同批发出、互不读发现。
- **测试数据从哪来**：决策支取任务根
  `quality/evidence/build-plan/source-recovery/` 下四件：
  `2026-11-30-001-n013-question-and-reply.json`、
  `2026-11-30-002-n014-question-and-reply.json`、
  `2026-11-30-003-authorization-and-final-confirmation.json`、
  `2026-11-30-004-initial-product-choices.json` 的原题与真答；
  任务支取旧改革任务根（见「开始前读什么？」）的 `presented-task-map.md` 任务七、
  `map-questions-and-replies.json` 与
  `2026-11-22-001-build-prd-task-map-confirmed.json`；
  计划支取归档 `delivery-quality-plan-20261123/spec.md` 与原验收四目标；
  执行支取本阶段真实 T001 卡与两份相同起点副本；
  导航支取 `skills/unit-kernel/references/pointer-index.md` 与它指向的两节现正文。
  引用与 sha256 由各读者写进 `quality/evidence/build-code/P3/acceptance/`
  `AC-ROUTE-003/consumer-run/` 的本次使用记录。
- **怎样算通过**：五份使用记录的中断点为空，且能读出三件口径一致、十一格与十项只在
  decision-maker 出、内核 v1.4.0 与四入口同版、两组卡（方案卡与七节卡）各按各的时机贴；
  方案卡贴出后不待用户确认就按原流程继续，聊天展示 ref 能读出这个先后；
  出现一次「贴卡后停下等确认」即该支不通过；
  导航支按概念名读出「规格写法」「阶段卡写法」所指原节与首个动作，
  只命中元数据或空标题算不通过；导航支只证 N-010 的「按概念名直达」，
  不并入 AC-ROUTE-003 的四支判读，导航支不过只停导航面；
  改卡复走后 `check-stage-steps` 与 `validate-card`／`status` 仍通过
  （只在 T004 后复走，见上条），缺署名、假原答、错包、破原件四类仍具名失败。
  每支改前改后的完整产物可比，首动作、顺序、输出与恢复逐项对得上，行数与关键词只作读数；
  两路在可调用时同批发出、各自判断，未并发的原 owner 照实写；
  并用「两路可用时怎样验提速」要求的实际用时读数佐证判断项一个不少。
  下游接受记录写清 `p3-next-plan-reader` 与 P16 各拿哪份结论、做了什么、产物落在哪；
  被下游接受才算通过，做出但被退回算不通过。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/index.json`
  的 `AC-ROUTE-003` 行，
  每支一行，落点
  `quality/evidence/build-code/P3/acceptance/AC-ROUTE-003/consumer-run/`，
  四支各一子目录：`decision-maker/`、`task-maker/`、`phase-maker/`、
  `run-phase/`，导航读回在 `navigation/`。
  四支每行的必需件含聊天展示 ref、审查原件与业务产物，缺这份 ref 的行不算齐；
  导航行不要求三件，只交读回原件与所指原节，缺读回原件的行不算齐。
  文件名与字段格式只读 `skills/run-phase/SKILL.md` 的证据节。
- **谁判**：`p3-outcome-judge`，未参与写卡与五次实施的独立判者；
  只读上述原件与方法正文，判这份证据能否证明四支当次被用起来。
- **什么条件停手**：做不出业务件或指不到正文时停该支改动，回本卡写主补对象；
  缺真实输入回原提供者；下游退回则记该支不通过，其它支照常回放。
  `check-stage-steps --card` 的前置步骤具名原件若仍缺（现在确缺，2026-12-02 复跑退 1），
  该读取口记 `incomplete` 并写 owner（build-plan 执行父代理），不判该支通过、也不判该支失败。
  两条反假绿线：命令退 0 但输出为空即停，拿旧一轮证据顶这一轮即停。
  夹具未修好（`convergence-defaults` 仍 ENOENT）时，执行支记 `incomplete` 并写 owner，
  不拿夹具失败当通过。
- **证明哪几条需求**：N-010、N-013、N-014、FR-ROUTE-020、FR-ROUTE-023、
  FR-ROUTE-024、AC-ROUTE-003。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡；卡与索引可读后自派一位
  未参与写作的同源冷读与对抗者，并与外源 bundle 同批发出、互不看发现；
  实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其它 Phase 的落卡并行；共享内核与四入口要与 P2 实际字节对齐。
  任务 1 交内核后，任务 2/3/4 各写自己的技能文件，可只读并行；任务 5 接四者当前字节。
- **五次回放怎么派**：由 lead 按 `skills/wh-review/SKILL.md#author-review-dispatch`
  指定五个未参与实现的读者与一个独立判者；预算只读
  `skills/unit-kernel/SKILL.md#审查周期与实例预算`，本卡不重抄人数或 provider 上限。
- **超过预算写理由**：某支要重开一轮时由 lead 按同一预算节判并写理由与原 owner；
  本卡不设全仓轮次上限。
- **审查轮次**：回放各按同一预算节一个周期；审查按 Phase 派一次，不按任务各派。
- **执行阶段怎么派**：沿 `workflows/build-code/SKILL.md#phase-三角色与七步顺序` 与内核
  R1/R2，一开发者自派独立审查与测试，报告直接回开发者，主会话不代判。
  设计阶段不另写单元完成复盘，切法信号留给未来 run-phase 同一条记录。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P2
- **消费者**：当前四类单元作者与P4/P5/P6/P7/P9/P16后续作者
- **gate_cmd**：node --test tests/contract/unit-kernel-wiring.test.mjs
- **oracle**：ORACLE-UNIT-RULES
- **evidence_path**：planned:
  `quality/evidence/build-code/P3/acceptance/index.json`；
  实际原件由未来 append 交回；旧名 `quality/evidence/build-code/P3/consumer-results.md`
  已被本形状取代
- **STOP**：卡变字仍被 reader 追签、缺署名冒通过或轻档同输入改变时停受影响 hunk，
  回本卡写主；保失败原件与他人字节，定向修复后独立复验。
- **覆盖 AC**：AC-ROUTE-003
- **Done**：前置（不作完成条件）：技能正文、四入口接线、两条命令与测试原输出可读回。
  完成条件（只写效果）：四支各自那次回放被独立判者判过，三件口径一致、十一格只在一支、
  改卡复走通过且坏来源仍拒；当前设计不预填未来通过，异源不可用如实披露。
- **AC-ROUTE-003**：incomplete `quality/evidence/build-code/P3/acceptance/index.json`
  （产品字节与读口已落地并复跑；四支当次回放与导航读者回放未执行，consumer-run 只到 `blocked_at`，
  判者 verdict 与 owner 见同目录 `AC-ROUTE-003/` 与 `quality/evidence/build-code/execution-checklist-P3.md`）
