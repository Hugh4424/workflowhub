<a id="phase-P12"></a>

# Phase P12 — 规划文件逐包审过，全套关系另审清

本文件写给这一 Phase 的实施者、独立审查者与下游接手者。
读完要能说清四处方法或合同各改哪一段、改完谁在哪一刻真用一次、用不成停在哪一步。
本卡只改四处既有方法或合同的文字，不新增文件、不新增轨。
改完以后，规划路线每一包任务文件有本包审的结论，全部包齐后另有整套审的结论。
两次原确认与原作者修复责任都不变。
全局唯一判据见[规格验收十三](../spec.md#验收-13规划文件审与分节审各有对象)，本文件只写自己的增量。
本卡是设计卡：读数都有真实取法，回放尚未发生，没发生的层按 `incomplete` 记。

## 为什么现在做，依据是什么？

规划路线现在只有两种审查，都不看落盘后的独立任务文件本身。
分节审看同一稿 PRD 里当前任务卡的一节，detail 审看完整日志与真实回答的跨包一致性。
结果是下游会拿到「有地图、有标题、没有可用正文」的规划件。
两包接口互相冲突时，也没有任何一层被要求对这份文件本身出结论。

- **结果**：每包落盘后，一个没写这包的读者拿真实 task 全文、prd 本包增量、地图与附录B 覆盖行做一次本包审；
  全部包收敛后，另一个没写任何包的读者拿完整 prd、全部 task、唯一附录B 与接口正文做一次整套审。
  两次处置分别能推进下一依赖包与原最终确认。
- **非目标**：不改任务生产标准，归阶段九；不改 detail 审与旧分节审的现有对象。
  不新增审查轨、schema 或状态字段；不改第五与第九两次真确认的语义与位置，不改根复杂十五步身份，不改运行代码。
- **与其它 Phase 的区别**：P11 交普通路线的同一两层审与共享根节、合同入口。
  P9 交规划真件的生产方式与共用的任务标准；P13 交分型核对块，P19 汇合最终字节。
  本卡只接规划这一侧的两层文件审，把四处方法或合同的对象与续步写清。
- **依据**：[工作包十二](../decision-log.md#工作包-12普通与规划任务的审查流)第 5 段 D-1 至 D-6，六条分别定：
  每包四条判据（D-1）、整套五条判据（D-2）、两层派发（D-3）、detail 保留（D-4）、普通全流程（D-5）、规划全流程（D-6）。
  原用户 seq3106，需求 N-015。
  意图原句见任务根
  `quality/evidence/decision-log-refs/` 下的
  `2026-11-30-requirement-translation-merged.md` 第 93 行。

### 三个候选，为什么只接第一个？

| 候选 | 做法 | 为什么选或不选 |
| --- | --- | --- |
| 在现正文接真实文件审（选中） | 在既有方法或合同里补对象、判据与续步，复用现 wh-review 入口 | 只加文字、改动最小、可逐 hunk 回滚，不新增控制面 |
| 把全文件正文放进 detail 草案 | 让 detail 审顺带读 task 全文 | detail 的对象是日志跨包一致性；装得下只解决容量，不等于有人实读，也不取得独立身份 |
| 新增 document 轨 | 在 `REVIEW_TRACKS` 加一条轨 | 现轨只有 direction 与 detail；新轨要连带改材料矩阵、caller 注册与 schema，且没有当前消费者 |

## 本 Phase 服务哪些需求与意图？

当前 `decision-log.md` 没有旧模板所写「包N-行M」四列表，本表用真实 N 号与包锚，不造包行身份。
需求原句逐字取 `decision-log.md` 第 61、62 行左列（这两行确是逐字，已复核）。
意图翻译一列**不是逐字摘录**：N-015 的原句在转译原件**第 94 行**（第 93 行是「原件指针」行），
N-016 的原句在**第 103 行**（第 102 行是「原件指针」行）。
本表该列是**压缩复述**，有意省去「spec-maker 和 task-maker」「所以『产出了文件』不等于『文件能用』」
等字样；完整原句以本卡「本 Phase 服务哪些需求与意图？」节引的四问与验收 1 为准。
旧版写「逐字取」并给错行号，已按 findings 修正为「压缩复述＋正确行号」。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-015 | 普通与规划任务补两层审查：每包审产物、全部完成后整体审一次 | `decision-log.md#工作包-12普通与规划任务的审查流`（第 61 行） | 现在两类任务每包产出业务文档，却没定义谁来审；全部包做完也没有整体审查；要补两层，让任务能从开工走到产出可用文件 | `p12-planning-chain-runner`｜阶段九 P9/T002 交回真实 prd、tasks、附录B、某一包刚落盘要决定「这份文件交给谁审」的那一刻｜`specs/delivery-quality-routing-cost-20261130/phases/P9-task-standard-and-planning-chain.md` 指到的当次 prd 本包增量与该任务全文｜他看到「本包文件交谁审？」入口，能派一个没写本包的人并按四条判据收到结论｜不重做任务卡内容审、不写业务正文、不替代整套审 | **T001/T002/T003/T004** |
| N-016 | spec-analyze 按任务类型分叉：复杂核阶段、普通核阶段与索引、规划核任务与覆盖表 | `decision-log.md#工作包-12普通与规划任务的审查流`（第 62 行） | 不承接：归 P13。本卡只把同一批真件留给 P13 当输入，不替它判分型 | 不承接：归 P13｜P13 分型核对开工时｜`specs/delivery-quality-routing-cost-20261130/phases/P13-type-aware-analysis.md`｜P13 自己写那一刻｜本卡不写分型判据 | **T001/T002** |

普通路线的同一需求由 P11 承接；对象混用按缺口记，不按「同一需求」放行。

## 设计必须逐条有源（唯一判据）

本节随卡保留，与其它材料不一致时以本节为准，差异记缺口交原 owner。

1. **每条设计必须有源**：本卡每个机制、节、指针都能指到 N-015 或
   D-1 至 D-6 的某一项；指不到的记 `无源增量`，不设计。
   宪法条与产品原则是约束，不是源。
2. **删除测试（必答一问）**：「把它删掉，哪条原始需求会受损？」答得出带编号的具体损失才保留，答不出就删；「更稳」「更清楚」「以后可能需要」按答不出处理。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用，缺一件记
   `调研不足`，不许派发。
   已有分节审在 `skills/task-maker/SKILL.md#分节审查`，
   detail 审在 `skills/wh-review/contracts/make-decision.md#detail核对完整方案与真实回答`；
   已有两轨在 `REVIEW_TRACKS`，只 direction 与 detail，缺本包与整套两个对象。
   不能复用：前者是同一 prd 的一节，后者是日志一致性，都不读落盘后的独立 task 文件。
4. **明令禁止的形态**：为跑通工具增设字段，或为让检查器读到而新增 schema 与中间层。
   与原始需求对不上的「质量基础设施」；同义的第二套判据。
5. **本卡无源增量自查**：见下表。

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 规划包文件审交接（task-maker 入口） | N-015（D-1、D-6） | 删后只剩旧分节与 detail，独立 task 正文无人审 | 保留 |
| 全套审与独立身份 | N-015（D-2、D-3、D-6） | 删后只能逐包，漏需、断链、环与孤儿都发现不了 | 保留 |
| 原作者处置、窄复验、原第五与第九确认位 | N-015（D-3、D-4） | 删后发现不回实际材料，流程走不完 | 保留 |
| 规划第七、八、九步对象与续步分开 | N-015（D-1、D-2、D-4、D-6） | 删后第八步仍拿 detail 结论冒文件审 | 保留 |
| 合同里 detail 与文件审的边界 | N-015（D-4） | 删后两路对象在合同层不可读，会混成一路 | 保留 |
| 同输入整法消费与单点坏例 | N-010 原 seq1808；N-015 | 删后只能看词面与退出码，不知方法是否漏步 | 保留 |
| 新轨、新 schema、新状态、新脚本、第二份覆盖表 | 无当前消费者，现有 read、append 与唯一附录B 已等价承接 | 只为工具方便，删掉不损原需 | 不建 |

F5 不加新门；F8 直接复用独立全文读；F10 用既有窄合同回归辅证；F11 不建控制面。
N-015 的规划部分落在上表前五行，普通归 P11，N-016 归 P13。

## 这一 Phase 交出什么？

一句话：规划路线每一包的文件都有自己的审结论，全部包齐后另有跨包结论。
两次结论各出自没写这个或那些包的人，原第五与第九确认、原作者修复责任都不动。

- **本 Phase 结果**：已交回支下交这四处；未交回支只交第一处（task-maker 入口）。
  `skills/task-maker/SKILL.md` 多一个「本包文件交谁审？」入口。
  `workflows/make-decision/SKILL.md` 的共同根节写两小节：
  「本包文件怎样交给下一位？」（四条判据，名单见任务 1「交付什么」）与
  「全套文件怎样交最终确认？」（五条判据，名单见任务 2「交付什么」），
  各写一份、互不复制。
  `workflows/make-decision/flows/planning/SKILL.md` 第七、八、九步写清两层对象与续步。
  `skills/wh-review/contracts/make-decision.md` 的边界小节把规划三物与根节接上。对应原问题 D-1 至 D-6。
- **非目标**：不把逐包与整套拆成两张各自不能交接的票，两层消费同一真实任务链，所以并成一张卡。
  不重写 P11 的普通对象，不新增第三层确认，不改受保护路径（含两份 `steps.json`，全路径见「每个文件由谁改」）。
- **改动前**（2026-12-01 实读，可当场复跑）：
  `skills/task-maker/SKILL.md` 186 行，只写 build-prd 第 4 步的同作者分节
  与地图供件，没有一处写独立 task 文件交给谁审。
  `workflows/make-decision/flows/planning/SKILL.md` 151 行：
  第 7 步只写逐卡八字段收敛，第 8 步只写「沿 wh-review detail 轨做细节审」，
  第 9 步只写第二次确认。
  根 `workflows/make-decision/SKILL.md` 551 行与合同 66 行里，
  `business-document` 各命中 0 次。
- **改动后**：没写某包的读者只照方法正文就能找到「这一包谁审、审哪几件、结论交谁」；没写任何包的读者能找到「整套审读哪几份、审五条判据、断链指两端」；
  规划执行者分得清三种对象。
- **与相邻 Phase 的边界**：P9 交真实新规划链与任务标准，P11 交共享根节与合同小节的普通含义。
  本卡只写规划增量并保普通含义；P13 取同一批真件做分型核对，P19 汇合最终字节。
- **主要风险**：最大风险是把「审过了」写成「有报告标题」。
  替代走法只改 task-maker 一处、不碰根节与规划步骤，不选它，因为第八步仍会拿 detail 冒文件审；
  选中四处一起改，代价是保住 P9 与 P11 的前写者字节并逐处核锚。
- **下一步**：lead 按「每个文件由谁改」指派唯一实施者与独立判者，缺件只停受影响面。
- **未决事实**：规划 prd 与独立 task 的文件审没有已注册的合法外源入口；四项入口条件与恢复条件见「规划文件审的合法外源入口谁交？」。

### 开工就绪表

本表只写本 Phase 的增量，机器行只用只读、argv 形式、可重复的命令。
人判行在当前 runtime 保持未核实，不阻断派发。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | 当次捕获原输出；`165b422` 只是设计观察 | 机器 | lead 派发的唯一实施者 |
| 人工读回 `node_modules` 顶层目录名，确认没有 `vitest` | 顶层只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录 | 当次读回的目录名清单；只证本树没有本地 vitest，不证测试能否跑 | 人 | 依赖 owner 提供，实施者核 |
| `shasum -a 256 ../workflowhub/node_modules/vitest/package.json` | 0 | 当次捕获兄弟检出 vitest 包的摘要；只证该文件在且读到字节，不证版本可跑。**兄弟检出是外部依赖、不是本仓保证**；缺失退非零按 `unavailable` 记，写恢复条件（装 `vitest 2.1.9` 或放回兄弟位置）。版本与 node 版本按本卡「怎么验证？」的 runner 段实读句（`vitest/2.1.9 darwin-arm64 node-v24.14.0`）读回 | 机器 | 依赖 owner 提供，实施者核 |
| `shasum -a 256 skills/task-maker/SKILL.md skills/wh-review/contracts/make-decision.md workflows/make-decision/SKILL.md workflows/make-decision/flows/planning/SKILL.md` | 0 | 当次捕获四个文件的改前摘要；只证读到当前字节 | 机器 | 实施者提供，独立读者核全文 |
| `shasum -a 256 workflows/make-decision/flows/small/SKILL.md workflows/make-decision/flows/small/steps.json` | 0 | 当次捕获报轻档两件摘要；是否保全部字节另核 | 机器 | 实施者，审查者核原语义 |
| 人工读回 P9/T002 交回的真实 prd、全部 task、附录B、原需、真答与方法全文 | 五份供件可打开且属同一轮 | 当次认证捕获与原件 | 人 | P9/T002 同一规划执笔提供 |
| 人工核 task-maker 入口与规划第七、八、九步的对象、续步 | 三处正文能指到真实材料，不是只有标题 | 当次独立读回原件 | 人 | 实施者，独立读者复核 |
| 人工核本阶段 diff 只含声明的四处增量，轻档全字节未变 | 只撤本阶段增量可复原 | 当次捕获的 diff 与独立读回 | 人 | 实施者与独立审查者 |

机器行的非空输出不补文件审、方法消费或原确认事实；人判行未核实只记缺口。

## 这一 Phase 给谁用，什么时候用？

`p12-planning-chain-runner`，规划路线第七到九步的执行者。
触发：阶段九 P9/T002 交回真实件、某一包刚落盘要决定「这份文件交给谁审」的那一刻。
真实输入：`specs/delivery-quality-routing-cost-20261130/phases/` 下的
  `P9-task-standard-and-planning-chain.md#下一消费者拿什么继续` 指到的
  prd 本包增量、该任务全文与附录B 覆盖行。
看到的变化：task-maker 多出入口，根节与规划第七、八、九步写清两层对象与续步。
于是他能派一个没写这个包的人，并把结论交给下一个依赖包。
不做什么：不重做任务卡内容审、不拿日志 detail 结论当文件审、不替整套审。

两条限制：本卡写者不是这个时刻的使用者，他只负责本节指针可读回；这一时刻只覆盖本包那一层，整套与合同边界两层写在验收 2 与验收 4 的回放里。

## 开始前读什么？

未来实施先按当前字节读前写者，再按锚定位；下列行位只是 2026-12-01 的快照。

| 材料或锚 | 本卡用来决定什么 | 读取时机 |
| --- | --- | --- |
| [规格的两层定义与全局比较](../spec.md#两层文件审分别看什么)及[验收十三](../spec.md#验收-13规划文件审与分节审各有对象) | 四条判据与五条判据、身份、最终确认与首判归属 | 开工与独立判读 |
| [工作包十二](../decision-log.md#工作包-12普通与规划任务的审查流)第 5 段 D-1 至 D-6 | 原决定、对象边界、不新增复杂层 | 写卡与修复 |
| `skills/task-maker/SKILL.md#expand-task-section`（「展开任务分节：同作者、地图供件」）、`#sectional-review`（「分节审查」） | 现旧对象是同一 prd 的任务节，不是日志节 | 改规划分支前 |
| `workflows/make-decision/flows/planning/SKILL.md#步骤` 第 7、8、9 与 `steps.json` | 原十一 slug 与第五、九真确认；只改正文续步 | 接两层时 |
| `skills/wh-review/contracts/make-decision.md#detail核对完整方案与真实回答` 与 `stage-materials.json` 的 detail 面 | 日志必填、可选逻辑草案与材料边界 | 写边界指针前 |
| `review-materials.mjs` 的 `materialBytes`、`assertInlineBudget`；`stage-runtime.mjs` 的 `resolveMaterialRefs` | 序列化能力不等于全文已读，也不等于取得文件审身份 | 发现「容量够等于审过」时 |
| 阶段十一卡「这一 Phase 怎么验收？」与它的两个任务 | 共享根节与合同小节的精确设计锚 | 实际重读后改，P11 未交回前不声称锚已存在 |
| 阶段九卡「下一消费者拿什么继续」 | 同一执笔、真实文件、覆盖、两答与当前方法 | 首改前，原件未来提供 |

已按当前字节读过 P11 卡全文 619 行：两个任务只交普通三物与根、合同的设计锚。P11 的实现是未来开始条件，不是本轮设计的等待门；交回后先实际重读再改。
届时锚或对象不符，回该路径原写主补真实接口，不另建同义标题兜底。

## 每个文件由谁改，先做什么？

- **新增**：N/A，本卡只改既有方法或合同文字。
- **修改**：下表四处；完整路径集合与索引写入集以文件末机器字段的指针为准。
- **禁止改动**：根 `workflows/make-decision/steps.json`（15 步）与
  规划 flow `workflows/make-decision/flows/planning/steps.json`（11 slug）这两份；
  `runtime/` 全目录、`review-materials.mjs`、`stage-runtime.mjs`。
  现有 `tests/` 与 oracle、`spec.md`、`phases/index.md`、
  `skills/spec-analyze/`、`skills/spec-maker/`。
  normal 与 small 全目录、旧模板与历史材料、宿主配置。

| 文件与锚 | 前写者 | 本卡修改（只加文字，不删既有对象） | 失败归属 |
| --- | --- | --- | --- |
| `skills/task-maker/SKILL.md`（186 行） | P9/T002；旧同稿标准 P9/T001 先交 | 在「### 供件与拒认」节之后、锚行 `<a id="sectional-review"></a>` 之前加入口：派谁（未写本包、未审本包卡）、交哪五份供件（含已完包接口与共享事实正文）、结论交谁、判据在哪；保两处锚 | 缺生产分支回 P9 原作者 |
| `workflows/make-decision/SKILL.md`（`business-document-review`，现命中 0 次） | P9 后由 P11 两任务先写 | 四条判据（唯一一份，名单与身份规则见任务 1「交付什么」）加处置归属；五条判据（唯一一份，名单见任务 2「交付什么」）加整套另起实例、附录B 唯一覆盖、未收敛不进第九步 | 共享冲突回前写者与 lead |
| `workflows/make-decision/flows/planning/SKILL.md`（151 行） | P9/T002 | 第七步落三件、派本包审、阻塞先修、未收敛不产下一包；第八步分开 detail 与整套；第九步展示两层原件后取原第二真答 | 步骤选择不符回 flow owner |
| `skills/wh-review/contracts/make-decision.md`（66 行，命中 0 次） | P11/T004 先写 | 边界小节点规划三物与根节 id；保完整日志必填、可选草案与原五问 | 合同冲突回原 owner |

两处锚的目标位置、当前状态、补件 owner、停点与例外授权人只在任务 1「怎么做」第二处写全，本节不复述。
合同小节 id `business-document-boundary` 位于现 detail 三段之后（未来落点，四项状态同上一条）。

### 三类对象分开，谁都不能替谁

| 对象 | 实际读取内容 | 原件与结论 | 不能替代什么 |
| --- | --- | --- | --- |
| 旧 build-prd 分节审 | 同一 prd 内当前任务卡一节、必要原需与地图答复 | 沿原 unit 与 section 的独立发现与处置 | 不能证明独立 tasks 或整套新规划文件已审 |
| 规划第八步 detail | 完整 `decision-log.md` 与真实回答，可选逻辑草案只作补充 | 沿现协议与原 provider 事实 | 不能冒两层文件审的实读范围与角色结论 |
| 新规划文件审 | 本包读 task 全文、prd 增量、地图、覆盖；整套读 prd、全部 task、附录B 与接口全文 | 两层分别派发、实际全文阅读、各自结论与原作者处置 | 不能由一份报告改名，也不替分节、detail 或真人确认 |

「单份草案」是逻辑对象，不是物理文件的强制限制：
detail 面允许 `draft_spec_or_acceptance` 序列化多个正文对象；
单键与合计上限是 163840 字节，见 `UNIT_INLINE_LIMIT_BYTES`，拆键不绕总量。
公开 refs 只解顶层恰含 `ref` 与 `sha256` 的值，不递归嵌套；
当前 `decision-log.md` 实读 51501 字节，不能引用旧注释说它必然超限。
装得下也不等于全文被实际读完，更不自动取得问句、独立身份或结论。

### 八类影响各是什么？

| 面 | 本卡增量与实际边界 |
| --- | --- |
| 接口 | 原 brief 交真实路径、来源与全文；原七行为与两个 review track 保持 |
| 数据 | 原 prd、tasks、附录B 只读供审，覆盖只一份；原件不可变、只追加 |
| 权限 | 审者只读业务物、只写本人原件；修正文仍归原 task-maker 作者 |
| 运行时 | 没有新入口、新状态、新字段、新执行器；方法文字由现消费者实际使用 |
| 测试 | 指定两个现合同文件作窄辅证；完整文件与方法消费判效果，不改 oracle |
| 文档 | 两小节判据只在共同根节各写一次，其余三处只写条件指针 |
| 迁移 | 旧同 prd 分节与 detail 保原对象；第五与第九真确认、旧模板不迁移 |
| 成本与恢复 | 合格的原文件审可明确复用，整套另判跨包；原作者修、原审者窄复验 |

### 受保护的现读数（2026-12-01 实读，不是上游摘要）

`workflows/make-decision/flows/planning/steps.json` 的
`stage_slug=make-decision`、`schema_version=2.0.0`。
十一 slug 依次是 `entry-route`、`direction-outline`、`research`、
`outline-revision`、`approve-outline`、`direction-review`、`task-convergence`、
`detail-review`、`approve-details`、`reflect-and-handoff`、`closeout`。
第 5 步 `approve-outline` 与第 9 步 `approve-details` 的
`requires_user_reply=true`。根 `steps.json` 仍 15 步；
`REVIEW_TRACKS` 只有 `direction` 与 `detail`，`unit` 与 `section` 仍是当前单节。
这些 steps、运行代码、材料矩阵、schema、原测试 oracle 与本阶段之外的历史都只读；
轻档 `small/` 全字节与相同输入结果保原；
本卡不接 provider、不改宿主配置、不新增许可链。

### 定序、读集与合并责任

- **读集**：上表四处被改文件、`spec.md`、`phases/index.md`、P9 与 P11 两卡、
  两份 steps 与 `review-policy.mjs`。
- **定序写主**：阶段九先交 task-maker、planning 与根节里的规划归属；阶段十一再交根节两小节与合同小节。
  本卡接当前四处完整字节后只写规划增量，不回退到任务初始文件盖掉前写者。
  同一路径同一时间只有一个写者：实际开发串行，独立只读可并行。
  任务 1 与任务 2 同写根文件两个不同小节，按任务号串行，任务 2 接任务 1 交回的当前字节。
- **接口符号清单**：无新增导出符号。
  被引用的既有符号是 `validatePostPhaseContract`、`resolveMaterialRefs`、`materialBytes`、
  `assertInlineBudget`、`REVIEW_TRACKS`，只读。
- **合并责任**：四处改动由唯一实施者按上表顺序落；冲突回最先写该路径的前写者，lead 只定共享写序。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先给同一条命令、同一判定对象的改前基线，再给正反例矩阵与整法消费。
这是本卡唯一的语义边界：`gate_cmd` 只是结构前置，不产出验收结论；语义只能由人读，命令退 0 不能替。

命令只有一条，本卡与四张任务卡共用，在工作树根运行：
```sh
node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose \
  tests/contract/make-decision-flows.test.mjs \
  tests/contract/review-materials-contract.test.mjs \
  tests/contract/ui-stage-review.test.mjs
```

**为什么换掉原命令（2026-12-02 实测，不是推测）**
原命令是 `pnpm exec` 调 `vitest run …`。在本树实跑原命令（`pnpm exec` 调 `vitest run` 那两份文件，末尾 `; echo EXIT=$?` 取真实退出码）
→ **EXIT=254**，`ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL Command "vitest" not found`。
本树 `node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录，**没有 `node_modules/.bin`**。
即：原命令**一次都没跑到测试**，五处门禁全是空转。这与 P16 原病同形，改法也照 P16。

**改后是真跑的，读数如下（2026-12-02 实测）**
上表那条命令本树实跑 **EXIT=1**，`Test Files 1 failed | 2 passed (3)`、`Tests 1 failed | 102 passed (103)`，
`--reporter=verbose` 逐用例打印：`102` 条 `✓`、`1` 条 `×`。
唯一那条红是既有红，具名并冻结在此：
`ORACLE-FLOW-STEPS: preserved complex and explicit route contracts > root keeps N6 15 slugs and artifact identities, including closeout`
（断言在 `tests/contract/make-decision-flows.test.mjs:222`；差异是 `steps.json` 三步的 `completion_evidence`
与测试基线不同：`load-context`、`outline-hypothesis-talk`、`module-convergence`）。
**这条红不属本卡、不由本卡修**：同步 owner 是根 `workflows/make-decision/steps.json` 与其测试的 owner，
最晚在本卡实施开始前修，或由 lead 书面判为可继续。
它修绿之后，本条命令的 `expected_exit` 应变成 **0**，`Tests 103 passed (103)`。
不许把「退出 1 且只有这条红」写成「预期非 0 即通过」——那是把既有红洗成绿灯。

**`--reporter=verbose` 不是装饰**
`vitest` 默认 reporter 只打文件级 `✓`（如 `✓ tests/xxx.mjs (30 tests)`），**不是用例级**。
要看到具名用例与它为什么红，必须加 `--reporter=verbose`；这也是上面 `102 ✓ / 1 ×` 的来源。
另注：`node --test` 的 `✔` 才是用例级，`vitest` 默认 `✓` 是文件级，两者不可互读。

**`-t` 过滤一律禁用**
`vitest -t` 零命中时报 `N skipped` 且**退出 0**，会把「一条都没跑」伪装成绿。
所以本卡所有门禁都是**整文件、无 `-t`**。

**兄弟检出是外部依赖，不是本仓保证**
`../workflowhub/node_modules/vitest/vitest.mjs` 是兄弟主检出的相对路径（本树实测 `vitest/2.1.9 darwin-arm64`，`--version` 退 0），
**不是本仓 `package.json` 的已装依赖**：换机、改名、兄弟检出缺失时这条命令会退非零。
缺失时按「**环境失败不是目标 RED**」记 `unavailable`，写恢复条件
（依赖 owner 按 `package-lock.json` 装好 `vitest 2.1.9`，或把兄弟检出放回同一相对位置），
**不许改断言求绿，也不许把兄弟检出缺失说成 ORACLE-PRD-REVIEW 已红**。
恢复后本条命令改写回 `pnpm exec` 调 `vitest run …`（四条同改），两处写法都进证据的 argv 原件。

**负控（2026-12-02 实跑，证明它真会变红并报具名原因）**
在受控副本（真实 `tests/`、真实 git 基线，副本 finally 回收）里逐项破坏再跑同一条命令：
1. **改错一个测试文件名**（`make-decision-flows` → `make-decision-flowss`，另两个仍写对）→
   **EXIT=0、`Test Files 2 passed (2)`、`Tests 73 passed (73)`**。
   这不是通过：`vitest` 静默丢掉了不存在的那个文件、只跑了剩下两个。
   **所以本条命令的判读必须同时核 `Test Files … (3)` 的份数**，份数少于 3 即判 `unavailable`，不读退出码。
   单文件写错名时则真红：`No test files found, exiting with code 1`，EXIT=1。
2. **改坏根 `workflows/make-decision/SKILL.md` 的 `## 入口路由` 标题** → **EXIT=1**，
   比基线**新增 3 条具名红**：`entry order uses only entry facts, shows recommendation with first question and explicit choice`、
   `root and D-0xx use one entry fact writer while preserving return/failure contracts`、
   `complex: each consumer reads canonical route at its own action boundary`。
3. **改 `workflows/make-decision/flows/planning/SKILL.md` 第 7 步标题**
   （`### 7. \`task-convergence\`` → 乱写）→ **EXIT=1**，比基线**新增 1 条具名红**：
   `planning: every numbered step has a result and a next-step condition`。
4. **删 `skills/wh-review/contracts/make-decision.md` 的 `缺反例`** → **EXIT=1**，
   比基线**新增 2 条具名红**：`内存副本删掉 detail 设计镜头的「缺反例」，断言必须变红`、
   `细节审查合同登记设计镜头，方向审查段与基线逐字相同`。
四条负控都报出**用例全名**，不是只报一个非零退出码；判定口径是「基线失败集合之外的**新增**具名失败」，
不是「退出码从 0 变 1」（本条基线本就 1）。

**覆盖上限（必须连读，不许只读「预期 0」）**
上面那条三文件命令**一份都不读 `skills/task-maker/SKILL.md`**：2026-12-02 实测三份测试文件对该路径
`grep -c "task-maker/SKILL.md"` 均为 **0**。任务 1 的产物（`skills/task-maker/SKILL.md` 的新入口节）
**因此不由这条命令校验**；它由任务 1 自己那条 `node --test` 门禁校验（见任务 1「RED/GREEN 门禁命令」）。
本条命令只作结构前置，不产出验收结论；语义只由人读，退 0 不能替。

改前基线（2026-12-01，commit `c8cefb48d1a585474f820695c44b12892fd79f5e`，**原两条文件的旧命令**）：
  退出 1，`Test Files 1 failed | 1 passed (2)`、`Tests 1 failed | 83 passed (84)`。
失败用例是 `ORACLE-FLOW-STEPS` 里那条 `root keeps N6 15 slugs and artifact identities, including closeout`。
2026-12-02 复核（同一命令、同一 runner）：差异不止一处，实际有**三步**的
  `completion_evidence` 与测试基线不同：`load-context`（多 `task_original_ref`／`ui_source_reply`）、
  `outline-hypothesis-talk`（多 `task_original_ref`／`facts.jsonl#breakdown-method`）、
  `module-convergence`（`talk_original` 被换成 `task_original_ref`／`facts.jsonl#package-convergence`）。
  三层差异归属同一 owner：根 `steps.json` 与其测试的同步 owner。
**改后命令的基线是 103 条里的同一条红**（见上「改后是真跑的」）：条数从 84 变 103，是因为本条命令
新增读取了第三份文件 `tests/contract/ui-stage-review.test.mjs`（19 条全过），**不是**放宽或换 oracle。
这是改前既有红，不属本卡目标，也不由 P12 改该测试或 `steps.json`。实施前保基线、最终字节同范围复跑；仍红逐因披露，不为凑绿改 oracle。
本条命令只核原路线身份、确认位与材料合同，不替语义审签通过。

**四个 ORACLE 名不是测试 id，不能当可执行判定器（按 findings 修正）**
`ORACLE-PRD-REVIEW`、`-OVERALL`、`-FLOW`、`-BOUNDARY` 在 `spec.md` 的 oracle 登记表（第 826 行）里确有四个名字，
但全仓 `*.mjs` 测试对它们**0 命中**：没有任何可执行用例断言它们（`-OVERALL`/`-FLOW`/`-BOUNDARY`
只出现在 spec 登记表与本卡，不在 spec 正文的 AC-ROUTE-013 段里）。
本卡又禁改 `tests/`，所以这四个名字**只能是「语义判据的代号」，不是「跑一下会红的用例」**。
四张任务卡的 RED/GREEN 字段据此改写为：判定器＝独立读者按验收 1—4 做的人读回放原件，
上面那条 vitest 命令**只作结构前置辅证**。任何把「命令退 0」或「有报告标题」当这些 ORACLE 通过的读法，一律按假绿判。

**runner 现状与判法（2026-12-02 实读，不是推测）**
本工作树的 `node_modules` 没有 `vitest`：`ls node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录，
且**没有 `node_modules/.bin`**。在工作树根实跑 `pnpm exec` 调 `vitest --version` →
`ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL  Command "vitest" not found`，**退出码 254**。
即：`pnpm exec` 调的 `vitest` 在本树**一次都跑不起来**，必须先换 runner。
**2026-12-02 已换成兄弟相对入口** `node ../workflowhub/node_modules/vitest/vitest.mjs`（相对路径，非绝对路径），
理由有两条：一是让门禁**真的跑**而不是记 `unavailable` 了事；二是它与 P8、P13、P14、P16 四卡同一入口。
本树实读该入口 `--version` → `vitest/2.1.9 darwin-arm64 node-v24.14.0`，退 0。
它是**外部依赖、不是本仓保证**（细则见上「兄弟检出是外部依赖」）。
依赖 owner 按 `package-lock.json` 装好 `vitest 2.1.9` 后，本条改回 `pnpm exec` 调 `vitest run`。
仍不 `npx` 联网下载。

判者按下面的表判，不自行解释（表里的条数是**本条命令**的 103 条，不是旧两条命令的 84 条）：

| 实跑结局 | 判法 | 归属与恢复 |
| --- | --- | --- |
| 退出 0，且 `Test Files … (3)`、`Tests 103 passed (103)` | 结构前置**满足**；仍不产出验收结论 | 语义仍只由人读 |
| **兄弟入口不存在**（`Cannot find module …/vitest.mjs`，退非零） | 该面记 **`unavailable`**，不是目标 RED、不是目标 GREEN | owner＝依赖 owner；恢复条件＝装好 `vitest 2.1.9` 或把兄弟检出放回同一相对位置 |
| 退出 1，且失败集合**恰为**已披露的 `root keeps N6 15 slugs and artifact identities, including closeout` 一条 | 结构前置**按「与基线一致」判可继续**；记「既有红 1 条」 | 同步 owner＝根 `steps.json` 与其测试的 owner；不属本卡 |
| 退出 1，且出现上述以外的**新增**失败 | 结构前置**不满足**，停该面 | 归属＝引入该失败的本次改动，不写通过 |
| `Test Files` 份数**少于 3** | 结构前置**不满足**：有文件被写错名而静默丢弃，退 0 也不算跑过 | 归属＝写错命令的这次改动，改回三份再跑 |

四张任务卡仍写「客观检查预期 0；不执行 RED」（对应机器字段形态），
但那个 0 **只是既有红修绿之后的目标值**，不是现在可宣称的读数。
读「预期 0」时必须连读本表：现状 exit 1（既有红 1 条）＝与基线一致可继续；
兄弟入口缺失 = `unavailable`；新增失败或份数不足 = 不满足。
写成「0 已经达到」会把既有红算成本卡失败、或诱使实施者改 oracle 凑绿。
四张任务卡与机器字段统一引用本表，不各写一套判法。
`../workflowhub/node_modules/vitest` **现在是本条命令的执行路径**（不再是「只用于取源复核」）：
这句在 2026-12-02 随 runner 更换一起改了，旧句「不是本卡命令的执行路径，也不写进 `gate_cmd`」已作废。

### 同输入正反例怎样判？

期望来自原需求、附录A 与已确定义，不由实施者自报结论生成。
副本由测试者在同进程受控 scratch 建、用、finally 收，原业务与历史只读。
复用现 temp-dir 唯一 owner 的前缀、身份、信号与残留回收规则，不新造清理器。

| 输入与单点变化 | 读哪个实际结果 | 失败恢复 |
| --- | --- | --- |
| 真实新规划全链 | 每包四条判据与整套五条判据各指到正文，两层身份与处置可读 | 缺件回执笔或原派发者 |
| 移去一个 task 或换假路径 | 地图确切行、缺失路径与首个用不了的动作 | 原作者修引用与正文 |
| task 只有标题或旧节指针 | 读不出首改、输入、成败与恢复 | 原作者补真实正文 |
| 附录B 删行、落点空、只写「见 prd」 | 点名源需求、决定与真实验收落点 | 同一执笔修唯一覆盖 |
| 两包接口不一致或同事实两值 | 两端位置、实际供件、使用方与失败归属 | 相关原作者修 |
| 依赖环或前置指向不存在任务 | 环两端或孤儿路径与被阻的首动作 | 原 task 作者修已定依赖 |
| 作者自审或审者兼任 | 真实参与与派发记录里的职责重叠 | 派发者换未参与实例 |
| 只有 detail 或分节绿报告 | 实际未读 task 的那层判未发生 | 原作者补真实对象 |
| 阻塞未闭仍推进 | 原阻塞、处置、窄复验与后续动作 | 同会话修，复验一次 |
| 先看同源再派外源 | 提交顺序与双方材料里的独立性缺口 | 保真实未覆盖 |
| 两层原件俱全却沿用旧最终答 | 原答对象与该侧展示稿的差异 | 原确认点重新展示 |

只收到接口声明清单时，结论写明「只能核声明，不能发现未声明冲突」；没有所需全文，不能把该面写成已完成。
复用已有文件审时必须明确同对象范围、四条判据、实读正文与合格身份；旧分节、detail 或 producer 自查不自动满足。

### 完整方法改前改后怎样消费？

before 取前写者交回后、首改前的四处完整方法，after 取最终完整字节。
**归属先说清（旧版悬空，按 findings 修正）**：这一节的改前/改后整法消费**不是 Phase Done 条件**，
也不新增第五次回放、不新增证据目录、不占派发预算。
它是四个任务各自回放时的**取源方法**：任务 1—4 的实施者在做自己那次回放时，
按本节取 before 与 after，同一真实输入各跑一次；不另派 6 个隔离子代理做独立的一整轮。
四份证据落点仍是 `AC-ROUTE-013/doc-1/`、`doc-2/`、`flow-3/`、`doc-4/`，
改前/改后对照记录并入各自的 `doc-*/use.json`（记 before／after 摘要与 sha256）。
合同（第四处）作匹配依赖全文供给，不单独成对。
不拿「两人读过四处路径」的总评冒各方法都实际执行；root 作者按真实规划分支消费。
原真实选择与两答可作历史输入，不因此成为两侧新稿的本次确认；范围、验收或依赖一变，或无法证明覆盖，就保原确认点待答与原 owner，该侧终点只报草稿。
产物作者只得原需、真实答复、已定地图与相配规则；另一独立读者读两侧完整产物，核顺序、遗漏与恢复。
改前本来通过保其完整结果；旧版不支持的新分支另列新版首判，缺资源保持具体未测。

### 自动作业与对外传输怎样判？

本卡不新增无人逐步调用的入口，也不新增出网或远端发布入口，只改现方法文字。
分诊与处理由实际文件审者读真对象、形成结论；发布是本人把原件 append 到任务库；读回由原作者与独立测试者实际打开并据此修复或判断，四段各留真证。
「拒了什么」要点名具体坏输入和在哪一层不能继续，不能只写「未发送」。
没有接收侧或获批隔离原件时，对外有没有收到保 `unknown`，不用 `calls=0` 推「没收到」。
历史入口原输出在任务库 `quality/tests/` 下的
`2026-11-30-070-bp-p1-public-unit-review-attempt.output`，
与失败原记录 `quality/reviews/` 下的
`2026-11-30-025-build-plan-document.json`，
只说明那次发送侧 `blocked_before_dispatch`、`provider_attempts=0`。
它们不能证明本次外源已审；本次真实尝试、终态与覆盖各读本次原件。

### 失败与回滚

文件缺失或空正文回阶段九原 task 作者，读口不符回其原 owner，相关面暂不判完成。
方法插入冲突回阶段九或十一前写者与派发者，保当前全部字节，不另造新节回避。
有效业务发现由原 task-maker 作者同会话修，审者不写业务正文，lead 不兼裁判。需要变更范围、验收或判据时交原决定人，只停相应决定路径。
原审者一次窄复验后仍有阻塞，保未收敛、原 owner 与具体恢复条件，不开新整轮。回滚由唯一实施者只撤本阶段规划增量，逐 hunk 核保阶段九与十一已交字节。
不整份 checkout，不删真实 prd、tasks、覆盖或旧报告，原分节、detail 与两答保原。
撤回增量后交付保持未完成，不能靠回滚后的旧合同绿称验收十三通过。
不可逆步骤 N/A：本卡只改仓库内文本，没有写库、发布、改权限或删版本控制之外内容的动作。

## 下一消费者拿什么继续？

- **下游**：P13 拿同一份 prd、全部 tasks 与唯一附录B，不重新生成第二套任务或覆盖，也不拿本卡结论替它判分型。
  P19 只读本卡 AC-ROUTE-013 的首判与最终字节相容性，不补前面没审的层。
  未来规划执行者拿可实际读取的方法、两层独立结论、原 finding 处置与未决恢复。
- **残余与未闭环**：规划文件审的合法外源入口未交回，四项入口条件与恢复条件见「规划文件审的合法外源入口谁交？」。
  四次回放与整法前后消费尚未执行，记 `incomplete`，时点是本阶段实施交回前。
  指定合同命令在改前基线上有 1 个既有失败用例，归属是根 `steps.json` 与其测试的同步 owner。

## 每张任务卡怎么写？

本 Phase 按开发范围与验收范围切成四个任务：一个任务是能独立开发并独立验收的增量，做完一个就跑它自己那次回放，过了再进下一个。
切法不按文件、不按步骤：任务 1 与任务 2 改同一根文件的同两个小节，因为它们是两层互不相干的交付、各有一次回放；任务 3、4 各改一份文件里的一件事。
四个任务的验收范围都是 `AC-ROUTE-013` 那四次的子集，不凭空多出 AC；
审查与终末验收仍按 Phase 一次；
任务编号本 Phase 内从 `T001` 连续分配，跨 Phase 引用写全 `Pn/Tnnn`。

### 任务 1：规划每包落盘后有「本包文件交谁审？」入口，四条判据只写一处

为什么做：接手者拿到的是「有地图、有标题、没有可用正文」的规划件。
分节审看同一 prd 的一节，detail 审看日志跨包一致性，都不读落盘的独立 task 文件。
谁在什么时候用：`p12-planning-chain-runner`，某一包刚落盘、要决定「交给谁审」的那一刻。
真实输入：`specs/delivery-quality-routing-cost-20261130/phases/` 下的
  `P9-task-standard-and-planning-chain.md` 指到的 prd 本包增量、
  该任务全文与附录B 覆盖行。
交付什么：task-maker 多一个可派的入口，根节有唯一一份四条判据。
  四条判据名单就地列全、只这一处，逐字对齐规格「两层文件审分别看什么？」：
  ①**意图/边界/非目标/验收落到正文**（四项缺一不可，不是只写「意图与边界」）；
  ②**下一位能首改并验证**；
  ③**与已完包接口/共享事实不冲突**（接口与共享事实两端都要，不是只看接口）；
  ④**每条验收有失败、反例和可读原件**。
  处置归属是同源一人、异源至多一人、同批互不看、只做一次、处置回原作者。
失败信号：四条判据在两处各写一份，或入口要求审任务卡内容，或入口形态（层级、标题原文、位置）与「怎么做」写死的三样不符；
「入口指向不存在的节」只在 P11 已交回时算失败，未交回时按四项状态指针写缺件不算。
不做什么：不写整套那一层（任务 2）、不改 planning 步骤（任务 3）、不碰合同（任务 4）；其余受保护路径同 Phase 清单。
前置：P9/T002 交回 task-maker 当前字节，P11 两任务交回根节与合同当前字节；缺件只停受影响面。
怎么做：只改这两处、只加文字，按下面两支二选一执行，不自加第三支。
第一处：在 `skills/task-maker/SKILL.md` 的「### 供件与拒认」节之后、
  锚行 `<a id="sectional-review"></a>` 之前加入口，形态三样照抄：
  层级 `###`；标题原文 `### 本包文件交谁审？`（问号收尾，不加编号或后缀）；
  位置是「### 供件与拒认」整节最后一条之后、锚行之前，
  作为所属 `##` 节的最后一个子节，不嵌进前一节、不放到 `## 分节审查` 之后。
节内正文写派谁（未写本包、未审本包卡）、结论交下一依赖包作者、
  判据在哪只给根节指针；交以下**五份**供件，按此名照抄、不反推：
  `prd 本包增量`、`该任务全文`、`地图本包行`、`附录B 覆盖行`、
  **`已完包接口与共享事实正文`**。
  第五份是判据③的比对另一端：没有它，「与已完包接口/共享事实不冲突」无法判，
  只能判「只能核已声明冲突」并记覆盖限制，不得记「冲突已排除」。
  旧版只列四份，按 findings 补此一份。
第二处：根节 `business-document-review` 下的第一小节。
  四项状态写进入口（第一处），作为指向该根节的状态指针；第二处正文不写。
  写卡时四项状态按序如下，一次读全：
  ①现在状态：P11 未交回，根节与合同小节 `business-document-boundary` 都不存在，
  写卡时 `business-document` 在根文件与合同各命中 0 次；
  ②谁补：P11 原写主（P11/T001 交根节、P11/T004 交合同小节）；
  ③补不上时停在哪：本轮只交第一处（四项状态写在入口），第二处正文不写、
  不留占位节；入口按①的目标位置写成带状态的指针：
  `workflows/make-decision/SKILL.md#business-document-review`（标「尚未存在」）。
  ④谁能授权例外：lead 书面授权，未授权不先建该节。
  这一形态是本分支的合法形态，不构成「入口指向不存在的节」这一失败。
  入口那段状态要自带到期声明：P11 交回后由写主删除本段状态。
已交回支：接当前字节在其下写四条判据（名单见「交付什么」）与处置归属，不新建同义节；入口指针改指真实节名，这时指向不到真实节才算失败。
实施者自检只查自己能验的部分，不替独立读者：三样形态、所走那一支的形态、五份供件名照抄。
三样齐可确认「我这一支写完了」；语义通过与否则由独立读者与 `p12-outcome-judge` 判，不得拿自检当验收。
怎么验收：验收范围是验收 1，本任务单独可判；供件、坏例、判者与原件落点
  见验收 1 全文，锚是 `<a id="ac-route-013-package-replay"></a>`。
证据：类型与落点见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-013。
下游（含何时停）：任务 2 写同一根节第二小节，任务 3 引用这两层，任务 4 指回该节。
四条判据出现第二份即停并改成指针；缺真实规划件回 P9/T002。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-1、D-3、D-6；FR-ROUTE-025；AC-ROUTE-013。
  普通侧归 P11，N-016 归 P13。
- **输入**：G-2 文档无新行为。
  P9/T002 供真实 prd、全部 task、附录B 与真答；P11 两任务供根节与合同当前字节。
  consumer 是独立本包审者与下一依赖包作者；首改前交，缺件回各原 owner。
- **文件 / 符号**：`skills/task-maker/SKILL.md`、
  `workflows/make-decision/SKILL.md`；符号 N/A — 非代码方法文字；
  owner 是 P12 唯一方法写主。
- **动作**：只改这两处、只加文字。先 task-maker 入口
  （三级小节 `### 本包文件交谁审？`，形态照 prose 写死），
  再根节四条判据与处置归属；P11 未交回时只交第一处与四项状态指针；
  不改两处锚。
- **使用场景**：`p12-planning-chain-runner`｜某一包真实落盘、要决定派给谁审的那一刻｜
  `specs/delivery-quality-routing-cost-20261130/phases/` 下的
  `P9-task-standard-and-planning-chain.md` 指到的 prd 增量与该任务全文｜
  看到可用入口与唯一一份四条判据｜不重做任务卡内容审、不替整套审。
- **输出 / 失败**：入口可被照做，四条判据只在根节出现一次；失败信号同 prose「失败信号」行。
- **边界 / 禁止改动**：不写 planning 与合同（归任务 3、4）；
  不改受保护路径（见「每个文件由谁改」，含两份 `steps.json`）、
  schema、现 tests、normal 与 small。
- **依赖**：P9/T002、P11/T004
- **测试层级 / 技能**：文档消费与契约回归；无页面、无网络、无真实库，理由是本卡只改 `.md`。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是同一批真实 prd、tasks、附录B。
  反向用例六类：移 task、删覆盖、换假路径、空正文、旧节冒文件、身份重叠；副本在 scratch 做并 finally 回收。
- **RED/GREEN 门禁命令**：`node --test
  tests/contract/prd-task-section-consumption.test.mjs
  tests/contract/prd-sectional-review.test.mjs`
  另加本卡共用那条结构前置：`node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose
  tests/contract/make-decision-flows.test.mjs tests/contract/review-materials-contract.test.mjs
  tests/contract/ui-stage-review.test.mjs`（见「怎么验证？」）。
  **这两条都替换了原来的 `pnpm exec` 调 `vitest run`**：原命令在本树退 254、一次没跑（实测见「怎么验证？」）。
- **预期退出码**：客观检查预期 0；不执行 RED；替代未执行不能当 GREEN。
  **那个 0 是既有红修绿之后的目标值，不是现在可宣称的读数**；现状两条都实测为红，如实写在下面。
  `node --test` 那条**实测退出 1**，`tests 13 / pass 12 / fail 1`；
  共用结构前置那条**实测退出 1**，`Tests 1 failed | 102 passed (103)`。
  两条都不是 0，**都不许洗成「预期非 0 即通过」**：
  ① 共用前置的 1 条红是 `root keeps N6 15 slugs and artifact identities, including closeout`（`steps.json` 三步差异，见「怎么验证？」）；
  ② `prd-sectional-review` 的 1 条红是 `不引入新的用户答复要求，不改冻结审查与 steps schema`，
  原因是 `workflows/build-prd/steps.json` 的 `required_evidence`／`completion_evidence` 与该测试期望不一致
  （与 P3 卡 `:375` 披露的是同一条，属 P9 侧既有差异）。**这条绿的条件**：P9 侧把 `build-prd/steps.json`
  改回该测试期望的形状；最晚在本卡 T001 实施开始前，或由 lead 书面判为可继续。
  ①②都修绿后本行应变成 `tests 13 / pass 13 / fail 0`、退出 0，共用前置应为 0 与 `Tests 103 passed (103)`。
  同一树另有**已通过**的窄门禁：`node --test tests/contract/prd-task-section-consumption.test.mjs` 单独跑
  实测 `tests 7 / pass 7`、退出 0，它正是本次新增入口节所在文件的契约。
  setup 与导入失败不作目标 RED；四种结局只读「怎么验证？」的 runner 表。
  **兄弟检出是外部依赖、不是本仓保证**：`../workflowhub/node_modules/vitest/vitest.mjs` 缺失时退非零，
  按「环境失败不是目标 RED」记 `unavailable`，写恢复条件（装 `vitest 2.1.9` 或放回兄弟位置），不改断言求绿。
- **负控（2026-12-02 实测，真会变红并报具名原因）**
  在受控副本里把 `skills/task-maker/SKILL.md` 的 `prd-template.md` 引用改成 `prd-templateX.md`，
  再跑 `node --test tests/contract/prd-task-section-consumption.test.mjs` → **退出 1、`pass 6 / fail 1`**，
  报具名失败 `模板与 task-maker 互相引用同一处（模板任务卡节 ↔ 展开任务分节）`，
  原因行 `skills/task-maker/SKILL.md：没有引用模板 skills/spec-prd/templates/prd-template.md`。
  另一条负控：把该文件的分节两路标记 `两路只读返回` 改成 `两路可写返回` → `prd-sectional-review` 仍报红，
  但**该红与基线同名**（基线本就那一条），所以这一项不作有效判别，
  **有效判别只看上面那条 `prd-task-section-consumption` 的具名新增失败**。
  **注意 `node --test` 的零命中陷阱**：它与单条真命中都报 `tests 1 / pass 1`、都退 0，
  所以「断言 tests == N」无效，判读必须核**具名用例**是否真跑过。
- **RED 目标失败**：ORACLE-PRD-REVIEW（语义判据代号，不是可执行用例；见「怎么验证？」的 ORACLE 说明）。
  断言（由人读回放判，不由 vitest 判）：规划件缺任务或缺覆盖时必须拒绝进入下一依赖包；
  detail 与旧分节结论不得冒本包文件审结论。
- **RED 证据**：N/A — 理由：文档无新增运行行为。风险为接手者误把只有标题的规划件当成已审。客观替代为独立文档审查真实 prd 与附录B。
- **GREEN 判定器**：ORACLE-PRD-REVIEW。
  判定物是独立本包审者按验收 1 实读真文件后交出结论、坏例准确暴露阻塞续步的**人读回放原件**；
  `gate_cmd` 不作判定器，只作结构前置；判定口径见「怎么验证？」首段。
  （该名是语义判据代号：全仓 *.mjs 0 命中，没有可执行用例；见「怎么验证？」的 ORACLE 说明。）
- **证据**：planned: `quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第一条 `doc` 行，落点 `AC-ROUTE-013/doc-1/`。
- **覆盖上限**：只证本包那一层与入口可被照做，不证整套、续步、合同边界与 provider 可用。
- **停止 / 恢复**：判据出第二份即停改指针；已交回后入口指不到根节时回本 Task 写主补对象。
  缺真实规划件回 P9/T002；共享冲突回前写者与 lead；方向或验收变化交原决定人。
- **完成**：只有一个完成的定义——**任务完成＝验收 1 整条通过**。
  面（入口可被照做／四条判据实审）是**同一验收的两个必过面**，不是两种完成。
  P11 交回与否只决定**先后顺序**，不改变完成门槛：
  已交回支：两处都落（入口 + 四条判据）＋验收 1 两回放面齐全，才可宣称任务完成；
  回放含真件五份供件各指到正文、独立读者 `p12-package-files-reader` 真读、
  下游 `p12-next-package-reader` 写清据此做了什么与产物落点。
  未交回支：**任务状态是 `incomplete`（未完成），不是「完成」**；可如实报的只有
  「入口已落盘、入口面已验证，四条判据那一面因 P11 未交回而 blocked」。
  禁止把这句报成「未交回支完成」——本卡旧版曾把「只判一面」写成「即完成」，
  与验收 1「两面都齐才判通过」直接相反，已按 findings 修正。
  续步影响：本任务未通过前，任务 2 前置不成立、不启动；下一依赖包不因入口存在而开工。
  前置（不作完成条件）：已落的那处正文与根节或四项状态指针可回读。
  恢复路径：P11 交回后由唯一方法写主在任务 1 内补写第二处，
  并把该面改为按已交回支判；不另开任务、不另建同义节，
  任务 2 的前置到这一刻才成立。语义未判一律记 `incomplete`。

### 任务 2：整套审在根节有唯一载体与五条判据，另一个读者据此交原最终确认

为什么做：全部包齐后没有任何一层看跨包关系。
漏需、两包一事两值、依赖成环或孤儿、某张卡执行不了、追溯链断开，都只能等实施时撞上。
谁在什么时候用：`p12-overall-artifacts-reader`，本包审收敛后、原第九步第二次确认之前。
真实输入：`specs/delivery-quality-routing-cost-20261130/phases/` 下的
  `P9-task-standard-and-planning-chain.md` 指到的完整 prd、全部 task 与唯一附录B。
交付什么：根节第二小节「全套文件怎样交最终确认？」写整套身份、附录B 唯一覆盖、未收敛不进第九步。
  五条判据名单就地列全、只这一处：需求覆盖、跨包一事一值、依赖无环无孤儿、任取一张卡能执行、原需到规格与任务与验收的链不断；标「只核跨包、不重审所有卡正文」。
失败信号：五条判据与四条判据混写在一段、整套由包审者兼任、或拿第一层报告改名当整套结论。
不做什么：不改第一小节四条判据（任务 1）、不改 planning 步骤（任务 3）、不碰合同（任务 4）；不新增第三层确认。
前置：任务 1 已交回第一小节与该文件当前字节，P11 两任务交回根节与合同当前字节；缺件只停本任务。
怎么做：只改根节 `business-document-review` 第二小节，写五条判据、整套身份（另起未写任何包、未参加本包审）、唯一覆盖与断链两端。
  只有声明清单时写明「不能发现未声明冲突」；写未收敛不进最终确认，改判据回原决定人。
怎么验收：验收范围是验收 2，本任务单独可判，回放见验收 2。
证据：类型与落点见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-013。
下游（含何时停）：任务 3 在第八、九步引用这一层，任务 4 指回该节，P19 只读本卡首判。
五条判据写成第二份或整套身份放宽时停并改回唯一一处。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-2、D-3、D-6；FR-ROUTE-025；AC-ROUTE-013。
  普通侧整套审归 P11/T002，N-016 归 P13。
- **输入**：G-2 文档无新行为。
  任务 1 交回的第一小节与同文件当前字节；P9/T002 供真实全件。
  consumer 是整套审者、原最终确认主持者与 P13；首改前交，缺件回各原 owner。
- **文件 / 符号**：`workflows/make-decision/SKILL.md`；
  符号是第二小节「全套文件怎样交最终确认？」，N/A — 非代码方法文字；
  owner 是 P12 唯一方法写主。
- **动作**：只改第二小节，只加文字、不动第一小节与普通含义；写什么见 prose「交付什么」。
- **使用场景**：`p12-overall-artifacts-reader`｜本包审收敛后、原第九步第二次确认之前｜
  `specs/delivery-quality-routing-cost-20261130/phases/` 下的
  `P9-task-standard-and-planning-chain.md` 指到的完整 prd、全部 task 与附录B｜
  看到五条判据与整套身份写在一处，据此交出独立结论｜
  不重审所有任务卡正文、不替原第二真答。
- **输出 / 失败**：五条判据各有落点，断链指两端，未收敛不进最终确认；失败信号同 prose「失败信号」行。
- **边界 / 禁止改动**：不改第一小节与普通侧对象，不改 planning 与合同（归任务 3、4）；
  不改受保护路径（同「每个文件由谁改」）、schema、现 tests、normal 与 small。
- **依赖**：T001
- **测试层级 / 技能**：文档消费与契约回归；无页面、无网络、无真实库，理由同上。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是同一批真实全件。
  反向用例五类：删一行覆盖、改一端接口、造环、造孤儿、让包审者兼整套审；副本在 scratch 做并 finally 回收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose
  tests/contract/make-decision-flows.test.mjs tests/contract/review-materials-contract.test.mjs
  tests/contract/ui-stage-review.test.mjs`
  （即本卡共用那条结构前置，见「怎么验证？」。**替换了原来的 `pnpm exec` 调 `vitest run`**：原命令在本树退 254、一次没跑。）
- **预期退出码**：  负控（实测）：删根 `workflows/make-decision/SKILL.md` 的 `## 入口路由` 标题 → 退 1，
  比基线新增 3 条具名红（`entry order uses only entry facts…` 等）；该文件正是 T002 要改的同一份文件，判别力真实。
  客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；现有红逐因披露，细则同任务 1。
  **实测读数（2026-12-02）**：退出 1，`Test Files 1 failed | 2 passed (3)`、`Tests 1 failed | 102 passed (103)`，
  `--reporter=verbose` 逐用例 102 `✓` / 1 `×`。
  唯一那条红是 `root keeps N6 15 slugs and artifact identities, including closeout`（`steps.json` 三步差异），
  是**改前既有红**，不属本卡、不由本卡修；同步 owner 是根 `steps.json` 与其测试的 owner，
  最晚在本任务实施开始前修，或由 lead 书面判为可继续；修绿后本行应为 0、`Tests 103 passed (103)`。
  **这条红不许洗成「预期非 0 即通过」。**
  改错文件名时 `vitest` 会静默丢文件并退 0，故**必须核 `Test Files … (3)` 份数**，份数不足即判未跑过。
  **兄弟检出是外部依赖、不是本仓保证**：缺失退非零按「环境失败不是目标 RED」记 `unavailable`，写恢复条件
  （装 `vitest 2.1.9` 或放回同一相对位置），不改断言求绿；四种结局读同一张 runner 表。
- **RED 目标失败**：ORACLE-PRD-REVIEW（语义判据代号；全仓 *.mjs 0 命中，见「怎么验证？」说明）。
  断言（人读回放判）：整套未收敛时必须拒绝进入原第九步第二次确认；包审报告改名不得充当整套结论；断链必须指到两端。
- **RED 证据**：N/A — 理由：文档无新增运行行为。
  风险为主持者误把没真派的整套审或改名报告当成整套结论。
  客观替代为独立整套审者实读完整 prd、全部 task 与附录B的文档审查。
  判据看断链是否指到两端。
- **GREEN 判定器**：ORACLE-PRD-REVIEW。
  判定物是独立整套审者按验收 2 实读全件后交出五条判据结论、坏例准确指到两端的**人读回放原件**；
  `gate_cmd` 不作判定器。判定口径见「怎么验证？」首段。
  （语义判据代号，全仓 *.mjs 0 命中。）
- **证据**：planned: `quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第二条 `doc` 行，落点 `AC-ROUTE-013/doc-2/`。
- **覆盖上限**：只证整套那一层，不证本包入口、规划续步、合同边界与 provider 可用。
- **停止 / 恢复**：判据混写时拆成两小节；整套身份放宽时改回未写包未参审。
  缺真实全件回 P9/T002；共享冲突回前写者与 lead；方向或验收变化交原决定人。
- **完成**：前置（不作完成条件）：根节与命令原输出可回读。
  完成条件（只写效果）：没写任何包的独立读者只照这一节就能写出五条判据结论并指到断链两端，主持者据此继续；语义未判记 `incomplete`。

### 任务 3：规划第七、八、九步分清两层对象与续步，原第二次确认看到正确对象

为什么做：现在第八步只写「沿 wh-review detail 轨做细节审」，第九步只写第二次确认。
若不在续步里把 detail、本包、整套分开，执行者仍会拿 detail 绿报告当文件审通过。
谁在什么时候用：`p12-planning-flow-operator`，第七步落盘、第八步派审、第九步取第二真答时。
真实输入：`workflows/make-decision/flows/planning/SKILL.md` 的第 7、8、9 节
  当前字节，与阶段九交回的真实全件。
交付什么：第七步落真实三件、派本包审、阻塞先修、未收敛不产下一包。
  第八步把 detail 与整套文件审的对象、结论分开写，同批可派但原件与结论分开；第九步展示两层原件后取原第二真答。
看到的变化：三步的输入、产物与进入条件写清，能按序派两层审。
失败信号：三步仍是一段话、第八步两种对象混成一份、或第九步展示的对象与结论对不上。
不做什么：不改步骤编号与两份 `steps.json`（路径见「每个文件由谁改」）、不改第五与第九确认语义、不新增第三确认、不改根节判据与合同。
前置：任务 1 与任务 2 交回的根节当前字节，P9/T002 交回 planning 当前字节；缺件只停本任务。
怎么做：只改第 7、8、9 三节，只在既有节内加对象、续步与停手句，不新增节、不改步骤号。
  第七步加三件落地后再派本包审、阻塞先修；第八步加两路对象与原件结论分开；第九步加按原规则取第二真答、未收敛不进。
怎么验收：验收范围是验收 3，本任务单独可判，回放见验收 3；真答取不到只记 `incomplete`，不伪造。
证据：类型与落点见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-013。
下游（含何时停）：原最终确认主持者与 P13 消费这两层结论；第八步仍写成一件事或第九步展示错对象时停该步回本卡写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-1、D-2、D-4、D-6；FR-ROUTE-025；
  AC-ROUTE-013。
- **输入**：G-2 文档无新行为。
  任务 1 与 2 交回的根节当前字节；P9/T002 交回的三节当前字节与真实全件。
  consumer 是规划执行者、主持者与 P13；首改前交，缺件回各原 owner。
- **文件 / 符号**：`workflows/make-decision/flows/planning/SKILL.md`；
  符号是三节标题 7. task-convergence、8. detail-review、9. approve-details，
  N/A — 非代码方法文字；owner 是 P12 唯一方法写主。
- **动作**：只改这三节，只在既有节内加句，不新增节、
  不改步骤号与两份 `steps.json`（路径见「每个文件由谁改」）；
  三处增量见 prose「怎么做」。
- **使用场景**：`p12-planning-flow-operator`｜第七步落盘、第八步派审、
  第九步取第二真答时｜`workflows/make-decision/flows/planning/SKILL.md`
  的三节当前字节与阶段九交回的真实全件｜
  看到三步的输入、产物与进入条件写清，据此按序派两层审｜
  不改步骤编号、不改 `steps.json`。
- **输出 / 失败**：三步对象与续步各自可读，两层结论不互相冒名；失败信号同 prose「失败信号」行。
- **边界 / 禁止改动**：不改步骤编号与两份 `steps.json`
  （路径见「每个文件由谁改」）；不改第五与第九确认语义、
  不新增第三确认；不改根节两小节与合同。
- **依赖**：T002
- **测试层级 / 技能**：流程方法消费与契约回归；无页面、无网络、无真实库，理由同上。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是按 7→8→9 走完一次真实规划链。
  反向用例四类：拿 detail 结论当文件审、未收敛仍推下一包、第八步只写一份、第九步展示错对象；副本在 scratch 做并 finally 回收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose
  tests/contract/make-decision-flows.test.mjs tests/contract/review-materials-contract.test.mjs
  tests/contract/ui-stage-review.test.mjs`
  （即本卡共用那条结构前置，见「怎么验证？」。**替换了原来的 `pnpm exec` 调 `vitest run`**：原命令在本树退 254、一次没跑。）
- **预期退出码**：  负控（实测）：改 `workflows/make-decision/flows/planning/SKILL.md` 第 7 步标题
  （`### 7. `task-convergence`` → 乱写）→ 退 1，比基线新增 1 条具名红
  `planning: every numbered step has a result and a next-step condition`；该文件正是 T003 要改的同一份文件。
  客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；现有红逐因披露，细则同任务 1。
  **实测读数（2026-12-02）**：退出 1，`Test Files 1 failed | 2 passed (3)`、`Tests 1 failed | 102 passed (103)`，
  `--reporter=verbose` 逐用例 102 `✓` / 1 `×`。
  唯一那条红是 `root keeps N6 15 slugs and artifact identities, including closeout`（`steps.json` 三步差异），
  是**改前既有红**，不属本卡、不由本卡修；同步 owner 是根 `steps.json` 与其测试的 owner，
  最晚在本任务实施开始前修，或由 lead 书面判为可继续；修绿后本行应为 0、`Tests 103 passed (103)`。
  **这条红不许洗成「预期非 0 即通过」。**
  改错文件名时 `vitest` 会静默丢文件并退 0，故**必须核 `Test Files … (3)` 份数**，份数不足即判未跑过。
  **兄弟检出是外部依赖、不是本仓保证**：缺失退非零按「环境失败不是目标 RED」记 `unavailable`，写恢复条件
  （装 `vitest 2.1.9` 或放回同一相对位置），不改断言求绿；四种结局读同一张 runner 表。
- **RED 目标失败**：ORACLE-PRD-REVIEW（语义判据代号；全仓 *.mjs 0 命中）。
  断言（人读回放判）：第八步必须拒绝把 detail 结论与整套文件审结论合成一份；本包未收敛时第七步不得产出下一依赖包。
- **RED 证据**：N/A — 理由：文档无新增运行行为。
  风险为执行者误把第八步 detail 与文件审混成一份结论，
  第九步展示的对象与第八步对不上。
  客观替代为独立执行者按 7→8→9 真走一次的文档审查。
  判据看两份对象不同的结论。
- **GREEN 判定器**：ORACLE-PRD-REVIEW。
  判定物是执行者按改后方法走完三步、第八步交出两份对象不同的结论、第九步展示与之一致的**人读回放原件**；
  `gate_cmd` 不作判定器。判定口径见「怎么验证？」首段。
  （语义判据代号，全仓 *.mjs 0 命中。）
- **证据**：planned: `quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` `flow` 行，落点 `AC-ROUTE-013/flow-3/`。
- **覆盖上限**：只证三步对象与续步可被执行者照做，不证两层判据、合同边界与真答已取到。
- **停止 / 恢复**：第八步仍是一件事时停该步回本卡写主拆开；第九步展示错对象时改指两层原件。
  真答未取到只记 `incomplete` 与 owner；步骤选择不符回原 flow owner。
- **完成**：前置（不作完成条件）：三节正文与命令原输出可回读。
  完成条件（只写效果）：执行者按改后方法走完三步，两层结论对象不同且被主持者接下；语义未判记 `incomplete`，不伪造答复。

### 任务 4：合同把 detail 与文件审的对象边界写清，两个 caller 不互相冒名

为什么做：合同现在只写 detail 要哪些材料、五问怎么问；
不点出对象边界，detail caller 会以为可选草案等于文件审已读全文，文件审者也会拿 detail 结论冒文件审结论。
谁在什么时候用：`p12-contract-caller`，派 detail 审或规划文件审、选材料前判断「算不算文件审」的那一刻。
真实输入：`skills/wh-review/contracts/make-decision.md` 与
  根节 `workflows/make-decision/SKILL.md` 的当前字节。
交付什么：合同「业务文件审与 detail 怎样分开？」小节写清三件事。
  一是 detail 读完整日志与真答，可选草案只作补充；二是文件审读 prd、tasks、附录B 与根节判据；三是结论不能互相冒名。
  同时保完整日志必填与原五问，不复制 provider 问句。
看到的变化：合同写清两路对象与落点，于是只派自己那一路、不拿一路结论替另一路。
失败信号：合同仍只写 detail、或把文件审写成 detail 的可选附件。
不做什么：不改根节两小节与 planning 步骤；不改 provider 问句、五问、材料矩阵，不捏新轨、不新增 schema。
前置：任务 2 交回的根节当前字节，P11/T004 交回合同当前字节；缺件只停本任务。
怎么做：只改边界小节，只加指针与边界句：两路对象各一行、结论不能互替、落点由根节规定、装得下不等于已读。
保完整日志必填与原五问原文。
怎么验收：验收范围是验收 4，本任务单独可判，回放见验收 4。
证据：类型与落点见卡末「证据」字段，证明 N-015、FR-ROUTE-025、AC-ROUTE-013。
下游（含何时停）：原 detail caller 与两层文件审者按此派发，P13 不读本小节；合同仍只写 detail 时停并回本卡写主补边界。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P12；N-015；工作包十二 D-4、D-1、D-2；FR-ROUTE-025；AC-ROUTE-013。
- **输入**：G-2 文档无新行为。
  任务 2 交回的根节当前字节；P11/T004 交回的合同当前字节。
  consumer 是原 detail caller 与两层文件审者；首改前交，缺件回原 owner。
- **文件 / 符号**：`skills/wh-review/contracts/make-decision.md`；
  符号是边界小节 business-document-boundary 与既有 detail 核对节，
  N/A — 非代码方法文字；owner 是 P12 唯一方法写主。
- **动作**：只改边界小节，只加边界句与指针；三件事与落点见 prose「交付什么」；保原五问与完整日志必填逐字不动。
- **使用场景**：`p12-contract-caller`｜按合同派一次 detail 审或规划文件审、
  选材料前判断「算不算文件审」的那一刻｜
  `skills/wh-review/contracts/make-decision.md` 与根节当前字节｜
  看到两路对象与落点写清，只派自己那一路｜
  不改 provider 问句、不新增审查轨。
- **输出 / 失败**：两路对象与落点在合同层可读、结论不能互替；失败信号同 prose「失败信号」行。
- **边界 / 禁止改动**：不改根节两小节与 planning 步骤；不改 provider 问句与五问原文、不捏新轨、不新增 schema；不改材料矩阵。
- **依赖**：T002
- **测试层级 / 技能**：文档消费与契约回归；无页面、无网络、无真实库，理由同上。
- **场景 / 夹具或服务**：G-2 文档无新行为；正例是同一批真实全件与完整 `decision-log.md`。
  反向用例三类：把可选草案当文件审已读全文、拿文件审结论替 detail 答复、把两路写成一份报告；副本在 scratch 做并 finally 回收。
- **RED/GREEN 门禁命令**：`node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose
  tests/contract/make-decision-flows.test.mjs tests/contract/review-materials-contract.test.mjs
  tests/contract/ui-stage-review.test.mjs`
  （即本卡共用那条结构前置，见「怎么验证？」。**替换了原来的 `pnpm exec` 调 `vitest run`**：原命令在本树退 254、一次没跑。）
- **预期退出码**：  负控（实测）：删 `skills/wh-review/contracts/make-decision.md` 的 `缺反例` → 退 1，
  比基线新增 2 条具名红（`内存副本删掉 detail 设计镜头的「缺反例」，断言必须变红`、
  `细节审查合同登记设计镜头，方向审查段与基线逐字相同`）；该文件正是 T004 要改的同一份文件。
  客观检查预期 0；不执行 RED；替代未执行不能当 GREEN；现有红逐因披露，细则同任务 1。
  **实测读数（2026-12-02）**：退出 1，`Test Files 1 failed | 2 passed (3)`、`Tests 1 failed | 102 passed (103)`，
  `--reporter=verbose` 逐用例 102 `✓` / 1 `×`。
  唯一那条红是 `root keeps N6 15 slugs and artifact identities, including closeout`（`steps.json` 三步差异），
  是**改前既有红**，不属本卡、不由本卡修；同步 owner 是根 `steps.json` 与其测试的 owner，
  最晚在本任务实施开始前修，或由 lead 书面判为可继续；修绿后本行应为 0、`Tests 103 passed (103)`。
  **这条红不许洗成「预期非 0 即通过」。**
  改错文件名时 `vitest` 会静默丢文件并退 0，故**必须核 `Test Files … (3)` 份数**，份数不足即判未跑过。
  **兄弟检出是外部依赖、不是本仓保证**：缺失退非零按「环境失败不是目标 RED」记 `unavailable`，写恢复条件
  （装 `vitest 2.1.9` 或放回同一相对位置），不改断言求绿；四种结局读同一张 runner 表。
- **RED 目标失败**：ORACLE-PRD-REVIEW（语义判据代号；全仓 *.mjs 0 命中）。
  断言（人读回放判）：合同里两路对象必须各写一行，两者结论必须拒绝互相冒名，可选草案不得充当文件审已读全文。
- **RED 证据**：N/A — 理由：文档无新增运行行为。
  风险为两个 caller 误把彼此对象互相当成自己那路，
  detail caller 拿到文件审的对象。
  客观替代为独立复放两个 caller 各按合同派一次的文档审查。
  判据看各读出自己那路的对象与落点。
- **GREEN 判定器**：ORACLE-PRD-REVIEW。
  判定物是两个 caller 各读出自己那路的对象与落点、混成一路时被点名、原 detail caller 按合同实际派发的**人读回放原件**；
  `gate_cmd` 不作判定器。判定口径见「怎么验证？」首段。
  （语义判据代号，全仓 *.mjs 0 命中。）
- **证据**：planned: `quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第三条 `doc` 行，落点 `AC-ROUTE-013/doc-4/`。
- **覆盖上限**：只证合同层对象边界可读，不证两层判据、规划续步与 provider 行为。
- **停止 / 恢复**：合同仍只写 detail 时补边界；五问或完整日志必填被改动时回原 owner；两路写成一份报告时拆回两段。
- **完成**：前置（不作完成条件）：合同与命令原输出可回读。
  完成条件（只写效果）：两个 caller 各读出自己那路的对象与落点、
  原 detail caller 按合同实际派发且下游接住；语义未判记 `incomplete`。

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。
主体只有一件事：开发完成后，一个没参与写卡与实施的人，拿改完的方法或合同与阶段九交回的真实规划件，按使用场景真用一次，结果被真实下游接住。
判据不是六件写齐，不是命令退 0，也不是字段在场；口径同「怎么验证？」首段。
四次回放各出各的原件：本包、整套、规划续步、合同边界各一次，互不代替。
**旧分节审不是第五次回放，但它必须有可判结论**：AC-ROUTE-013 原文要求「另核原分节审」，
所以验收 1 同批读一份原分节审原件，只判三件——对象仍是同一 PRD 的当前任务节、
结论与处置仍归原 unit/section、没有被拿去冒本包或整套文件审。
判者与落点：`p12-outcome-judge` 判，记录并入 `AC-ROUTE-013/doc-1/` 的本次使用记录
（不另设第五个证据目录，因为它不是本卡新增的一层）。
负例：把旧分节审结论改名当本包结论时，必须被点名拦住；拦不住则该条不通过。
日志 detail 的原件同批另读原对象，只核它没被冒用，不另判它是否合格。
**证据分型按回放面算，不按 AC 算**：AC-ROUTE-013 一条下面有四类证据
（`doc-1/`、`doc-2/`、`flow-3/`、`doc-4/`，见 `skills/run-phase/SKILL.md` 的证据节）。
同一 AC 的多类证据是**该节的正常形态**，不是冲突；索引里这四条各一行、`ac` 字段同为 `AC-ROUTE-013`、
`type` 各异，判者按 `type` 判，不要求一个 AC 只有一行。
证据的文件名与字段格式只读 `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」一处。
**复杂任务不加这两层（N-015 默认约束原句「复杂任务不加这两层」）**：
本卡四处增量只服务普通与规划两条路；复杂路线仍走根 `steps.json` 十五步，
不读 `business-document-review` 两小节，也不被要求派本包审或整套审。
负例：拿复杂路线跑一遍，步骤数、确认点与审查对象应与改前一致；
若复杂线出现两层文件审要求，判本卡越界（交原决定人，不自行增补）。
「根本没做」长什么样：只写审查说明、只交 detail 的空发现、没打开真实 task 或没派文件审。
即使命令退 0、地图与覆盖标题都在，仍判对应层没发生。

不适用 —— 本卡没有页面、组件、布局或交互交付。
判定依据：全局规格「验收对象是什么？」引的 `quality/evidence/build-plan/2026-11-30-015-conditional-ui-applicability.md`（sha256 `f365f387af5e55b096c1f846e207c821882014ffb35499d3b2dfbd2c767cba13`，第 18—21 行：本次十九项无前端写集；出现前端写集须回该件重判）；本卡写集是四处 `.md` 文件，仓库根无 `apps/` 目录（`ls -d apps` 退出 1，2026-12-01 实读）。若本卡写集出现页面／组件，按该件重判，不沿用 N/A。

<a id="ac-route-013-package-replay"></a>

### 验收 1：AC-ROUTE-013 本包真实文件被独立读者审过一次，下一依赖包据此开工

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p12-package-files-reader` 没写本卡、没参与任务 1 实施，也没写被审这一包。
  在本阶段最后变更落盘后，他只拿改完的 `skills/task-maker/SKILL.md` 与
  `workflows/make-decision/SKILL.md` 当前字节，再加阶段九交回的真实
  prd 本包增量、该任务全文、地图与附录B 覆盖行，
  实际做一次本包审并写下结论。
- **测试数据从哪来**：P9/T002 交回的真实 prd、独立 task 与唯一附录B 原字节；
  引用与 sha256 由测试者写进
  `quality/evidence/build-code/P12/acceptance/AC-ROUTE-013/doc-1/` 的本次使用记录。
  坏例只在他自己的同进程 scratch 里对副本做单点变体，**必须覆盖任务 1 列的全部六类**：
  移 task、删覆盖行、换假路径、写空正文、旧节冒文件、身份重叠（不是只做前四类）。
  每一类都必须被对应的拒认或停手拦住；有一类拦不住，该条不通过。
- **怎样算通过**：本次使用记录的中断点为空，以下结论各指到具体正文或覆盖行：意图与边界落到正文、下一位能首改并验证、与已完成包不冲突、
  每条验收有失败与反例与原件。
  **处置闭环也要判**：使用记录里出现阻塞发现时，必须能读出它回到了**原 task 作者**同会话修、
  由**原审者只复验受影响面一次**；修复后仍阻塞则保未收敛与原 owner。
  只写「已提出阻塞」而没有回原作者的路径与复验结果的，该条不通过。
  同目录的下游接受记录写清 `p12-next-package-reader` 拿这条结论实际做了什么、
  产物落在哪；被下游接受才算通过，做得出但被退回算不通过；
  指定合同命令**退 0 只作前置，且退 0 不是必要的**：按「怎么验证？」的 runner 表，
  兄弟入口缺失（`Cannot find module …/vitest.mjs`）时该面记 `unavailable`、不阻断语义回放；
  退出 1 且新增失败**只限**已披露的 `root keeps N6 15 slugs and artifact identities, including closeout` 一条时
  按「与基线一致」可继续；`Test Files` 份数不足 3 时按「未真跑」判，不读退出码。
  四种结局的判法只读那张表，本处不复述。
- **P11 未交回时这条验收不给通过**：根节 `business-document-review` 不存在时，
  可先判的只有一面——`p12-package-files-reader` 照三级入口与
  「怎么做」①至④的四项状态指针，写出「这一包交给谁审」并指到正文。
  这一面的结论记「入口面：可照做」（或不可照做）；**整条验收记 `incomplete`，不记通过**：
  四条判据那一面没有根节正文可读，记 blocked（原因、owner、恢复条件同上）。
  两面都齐才判通过——「只判一面」不等于通过，也不等于任务完成。
- **证据是哪一份**：`quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第一条 `doc` 行，落点 `AC-ROUTE-013/doc-1/`。
- **谁判**：`p12-outcome-judge`，未参与写卡与实施的独立判者；只读上述原件与两处方法正文，判这份证据能否证明本包那一层需求被实现。
- **什么条件停手**：做不完或指不到具体正文时停该处方法改动，回本卡写主补对象。
  缺真实规划件回 P9/T002；下游退回则该条记不通过。
  两条反假绿线：命令退 0 但输出为空即停，拿旧一轮证据顶这一轮即停。
- **外源入口未交回时怎样披露（四条验收同一条件，不各写一套）**：
  规划 prd／独立 task 两层审的合法外源 unit 当前**未注册**（见「规划文件审的合法外源入口谁交？」）。
  未交回时：**同源原文全文审照常做、照常判**；外源那一路记「未派／接口未决」，
  不写成「已尝试且不可用」，也不写成「两路完成」。此时该条可以按同源结论通过，
  但 `verdict.md` 必须同时写「异源覆盖＝未覆盖（接口未决）」及 owner 与恢复条件。
  外源入口交回后，外源与同源同批独立派发，两路互不看发现；此时不得再用「未派」通过。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-013。

### 验收 2：AC-ROUTE-013 全套真实关系被另一个独立读者另审一次，原最终确认据此继续

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p12-overall-artifacts-reader` 没写任何一包，也没参加验收 1 那一层。
  **先做一次前置核对**：拿任务地图逐包核本轮每一包的文件审结论与阻塞处置
  （不是抽样）——任一包缺结论或阻塞未闭时，整套审**不得开始**，该条记 `incomplete`
  并写缺哪一包、缺什么、owner。前置满足后，他只拿改完的
  `workflows/make-decision/SKILL.md` 当前字节，再实读完整 prd、全部 task、
  唯一附录B 与相关接口正文，按五条判据做一次整套审，处置交原第九步第二次确认的主持者。
  负例：故意留一包无结论或留一个未闭阻塞，整套审必须停在该包之前；
  停不住则该条不通过。
- **测试数据从哪来**：同一批 P9/T002 真实件，加验收 1 已收敛的本包审原件
  `quality/evidence/build-code/P12/acceptance/AC-ROUTE-013/doc-1/`，
  只读引用、不复制改名。
  整套坏例只在受控副本里删一行覆盖、改一端接口、造环或孤儿；独立预期来自原需与实际接口原值。
- **怎样算通过**：本次使用记录的中断点为空，五条判据结论各指到具体跨包位置与断链两端，缺一端不算；未收敛不进入原第九步第二次确认，被下游接受才算通过。
  同目录的下游接受记录只写**本阶段可交付**的两件：
  `p12-final-confirmer` 拿这条结论在原第九步做了什么（展示了哪些对象、答复取到或仍待答）；
  以及**面向上游 P13 的输入已可读**（P13 自己要读的 prd、tasks、附录B 路径与 sha256 可打开）。
  不要求 P13 已经开工产出——P13 是下游消费者，它的产物不能成为 P12 的通过条件。
- **证据是哪一份**：`quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第二条 `doc` 行，落点 `AC-ROUTE-013/doc-2/`。
- **谁判**：`p12-outcome-judge`，与验收 1 同一判者，两次回放互不可见。
  只读原件，判这份证据能否证明整套那一层需求被实现。
- **什么条件停手**：缺任一全文、断链指不到两端或角色重叠时，只停整套与最终确认这一面。
  回相关两包原写主或原派发者恢复；方向或判据变化交原决定人，不重做已适用的独立结论。
  该层外源入口未交回时按「未派／接口未决」披露，不把同源结论写成两路完成。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-013。

### 验收 3：AC-ROUTE-013 规划执行者照第七、八、九步做，两层对象不混

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p12-planning-flow-operator` 是规划路线第七到九步的执行者，没写本卡、没参与任务 3 实施。
  在本阶段最后变更落盘后，他只拿
  `workflows/make-decision/flows/planning/SKILL.md` 的当前字节与阶段九交回的真实全件。
  按第七步落三件并派本包审，按第八步把 detail 结论与整套审结论分成两份原件，按第九步把两层原件与风险交给原第二次确认的主持者。
- **测试数据从哪来**：真实 prd、tasks、附录B 原字节，引用与 sha256 由他写进本次使用记录。
  反向用例是只拿 detail 结论去当文件审结论，以及在本包未收敛时推进下一依赖包，两种都必须让他停手并指到具体正文。
- **怎样算通过**：本次使用记录的中断点为空，三步各自的输入与产物能逐一读出；待答照记，不伪造答复。
  同目录的下游接受记录由 `p12-final-confirmer` 写清它据此在原第九步展示了
  哪些对象、答复取到或仍待答；拿 detail 冒文件审、或未收敛仍推进时该条不通过。
- **证据是哪一份**：`quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` `flow` 行，落点 `AC-ROUTE-013/flow-3/`。
- **谁判**：`p12-outcome-judge`，同一判者，三次回放互不可见，只读原件与 planning 三节正文。
- **什么条件停手**：第八步仍写成一件事、或第九步展示错对象时停该步改动回本卡写主。
  真答未取到只记 `incomplete` 与 owner，不写成通过；两条反假绿线同上。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-013。

### 验收 4：AC-ROUTE-013 合同把 detail 与文件审分开，两个 caller 各拿到自己的对象

- **判据时点**：本 Phase 三面全部落盘后由独立判者判；**不晚于 P19 开工**。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p12-contract-caller` 要按合同派一次 detail 审或一次规划文件审，没写本卡、没参与任务 4 实施。
  在本阶段最后变更落盘后，他只拿 `skills/wh-review/contracts/make-decision.md`
  与根节 `workflows/make-decision/SKILL.md` 的当前字节；
  先说出自己那一路读哪份材料、结论落在哪、哪些不是自己的对象，
  再按这个判断实际派一次。
- **测试数据从哪来**：合同与根节的当前字节；真实全件与完整 `decision-log.md`
  作两路各自的真实材料。反向用例是把 detail 的可选草案当文件审已读全文，
  以及拿文件审结论替 detail 答复。
- **怎样算通过**：本次使用记录的中断点为空，且记录里能读出他这一路的对象与落点；两路混成一路时该条不通过。
  **两条路分开判，不要求调用不存在的 unit**：
  detail 路——按合同**实际派发**一次 detail 审，落点与合同写的一致；
  规划文件审路——外源 unit 未注册前，只判「他能否按合同说清这一路读哪几份、
  结论落哪、哪些不是自己对象、能不能拒绝被混成一路」，**不要求他真派一次**
  （无合法 unit 时强行派发本身就是违规）。
  外源入口交回后，规划文件审路才改为要求实际派发并留原件。
  同目录的下游接受记录由 `p12-detail-caller` 写清他照合同只派了自己那一路、实际派发材料与合同写的一致。
- **证据是哪一份**：`quality/evidence/build-code/P12/acceptance/index.json` 的
  `AC-ROUTE-013` 第三条 `doc` 行，落点 `AC-ROUTE-013/doc-4/`。
- **谁判**：`p12-outcome-judge`，同一判者，四次回放互不可见，只读原件与合同小节正文。
- **什么条件停手**：合同仍只写 detail 时停并回本卡写主补边界。
  五问或完整日志必填被改动时回原 owner；两路写成一份报告时拆回两段。
- **证明哪几条需求**：N-015、FR-ROUTE-025、AC-ROUTE-013。

## 本次审查的材料切片限制（记限制，不改卡结论）

本卡做多源异源审查时，四键合计 **84,627 字节 / 163,840 上限**，已内联本卡全文、
N-015 转译原文、spec 的「两层文件审分别看什么？」与 AC-ROUTE-013 正文、工作包 12 的 D-1 至 D-7。
**未内联、审者只能核卡内转述的**：P9/T002 交回的真实 prd／tasks／附录B 原件、P11 两任务交回的根节与合同当前字节
（这两处本来就尚未存在，见「规划文件审的合法外源入口谁交？」与任务 1 的①至④）、
以及 163,840 上限之外的长引用。
后果与 owner：审者对这三类的判断只到「卡内转述是否自洽」，不能独立核实原件；
owner 是 P9/T002 与 P11 的原写主，取件位置见「开始前读什么？」表。
本限制不改变已处置的 findings 结论，也不把未核项写成已核。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研与落卡，测试计划独立自派并已读回原件；
  卡与索引可读后自派一位未参与写作的同源冷读与对抗者，实质 finding 由原作者修，原审者只复验一次。
- **哪一段与谁并行**：本卡设计不与其他 Phase 的落卡并行，共享根节与合同小节要与 P11 实际字节对齐。
  P9、P11 交回后，本卡实施可与 P13 的设计并行，只共用只读真件，写集不重叠。
  任务 1 与任务 2 同写一份根文件的不同小节，串行；任务 3、4 各写一份文件，可与只读复核并行。
- **未来两层怎么派**：本包与整套均由产物作者按
  `skills/wh-review/SKILL.md#author-review-dispatch` 同批发给独立同源角色
  与外源 bundle，互不读对方或其它 provider 的发现。
  预算只读 `skills/unit-kernel/SKILL.md#审查周期与实例预算`，不在本卡重抄人数或 provider 上限。
- **超过预算写理由**：若某包因真实变更需要重开一轮，由 lead 按内核 R1 判并写理由与原 owner；本卡不设全仓轮次上限。
- **审查轮次**：四次回放各按内核 R1 一个周期；审查按 Phase 派一次，不按任务各派；修复回原实施会话。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的回读契约单列。

### 规划文件审的合法外源入口谁交？

当前没有对规划 prd 与独立 task 两层审的已注册合法 unit；
旧 task-maker 只覆盖 build-prd 任务节，spec-prd 只覆盖完整 PRD，phase-maker 只覆盖 Phase 卡，
三者不能互相冒名，也不能用 detail 的绿报告替文件审。
该缺口保持未决，owner 是本卡原规划审查接线 owner，与 P9、P11 同步；
该 owner 须在该层外源派发前交回真实 caller、注册 stage、材料边界与合法入口。
本卡四处文字不实现登记、不改 allowlist、不加轨；例外只能由 lead 书面授权，未授权不建新轨。
未交回时同源全文审可继续；该层外源按「未派／接口未决」记，不能写成「已尝试且不可用」或覆盖完成。真实尝试失败才保实际错误与恢复条件；未决随原最终确认与下游交接。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；
  sha256=aab3854d7a02b0c09926fa68dacba0d7f72f49f903b99e84981e1d4666cab0a2
  （2026-12-02 快照；复跑 `shasum -a 256 phases/index.md`，对不上时按当前值重算，
  本字段只作指针不作校验）
- **依赖**：P9、P11
- **消费者**：P13分型核对者、P19最终汇合与未来规划执行者
- **gate_cmd**：node ../workflowhub/node_modules/vitest/vitest.mjs run --reporter=verbose
  tests/contract/make-decision-flows.test.mjs
  tests/contract/review-materials-contract.test.mjs
  tests/contract/ui-stage-review.test.mjs
- **gate_cmd 实读**（2026-12-02）：退出 1，Test Files 1 failed | 2 passed (3)、Tests 1 failed | 102 passed (103)；
  唯一红是既有那条 root keeps N6 15 slugs and artifact identities, including closeout。
  兄弟检出是外部依赖、不是本仓保证：缺失按「环境失败不是目标 RED」记 `unavailable`，不改断言求绿。
  判读须核 Test Files 份数为 3，份数不足即判未跑过。细则见「怎么验证？」。
- **oracle**：ORACLE-PRD-REVIEW
- **evidence_path**：planned:
  `quality/evidence/build-code/P12/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：真文件、覆盖或接口未交回原作者，身份或对象不符回原派发者；共享路径冲突先保当前字节，方向或验收变化交原决定人。
- **覆盖 AC**：AC-ROUTE-013
- **Done**：前置（不作完成条件）：方法、供件与指定命令的原输出可读回。
  完成条件（只写效果）：四个任务各自那次回放被独立判者判过，两层文件审与对象边界各出独立结论并被真实下游接下，最终确认仍取原真答；
  当前设计不预填未来通过，异源不可用如实披露。
- **AC-ROUTE-013**：incomplete `quality/evidence/build-code/P12/acceptance/index.json`
- **本 Phase 自带判据小结**：自己验了入口三样形态、五份供件名逐字、四项状态①-④与到期声明、两条门禁（原件 `quality/evidence/build-code/P12/{baseline,commands,checks,negative-control}/`；共用 gate_cmd 实跑 exit=1，唯一红为已披露既有红，`Test Files (3)`）；没验四条判据正文、整套审、规划第 7/8/9 步续步、合同边界（四条均 `incomplete`）。未验项类别均为**资源**：①P11/T001 根节、②P11/T002 根节第二小节与 P9/T002 真实全件、③P9/T002 交回的 planning 当前字节、④P11/T004 合同小节；恢复条件与卡在哪逐条见 `quality/evidence/build-code/P12/blocked/`。
