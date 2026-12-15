# Phase P21 — 让「我们有这个能力」这句话当场可验

读者：本 Phase 的执行者（run-phase）、独立审查与测试、下一位接手 P1 包的人。
本卡只写本 Phase 的实现增量；P1 的全局目标与规格增量由主会话用 spec-specify 写入 `spec.md`，本卡不写 spec。
编号说明：G1 已占用 `P1`，主会话 2026-12-13 把本包改为 `P21`；本卡不覆盖 `phases/P1-skill-prune.md`，不改 `phases/index.md`。

**路径根（先看这一行）**：本卡的仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`specs/…`、`skills/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…` 相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。任务根下已有 `quality/evidence/research/`；`quality/evidence/verify/`、`quality/evidence/build-code/P21/` 由本 Phase 执行者新建，建目录算本 Phase 证据写集。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R01–R05 六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 逐路径写主 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–5，排在任务卡之后 |
| 怎么验证？ | written | 测试面、RED/GREEN、回滚 |
| 下一消费者拿什么继续？ | written | 交主会话与 P4 后写者 |
| 验收 Phase 才能做的检查 | not-applicable | 本卡不是唯一末验收 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导与原始输出在证据根，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：规划任务的调研步结束时，三张表（现状运行证据、未验证假设、历史故障账）必须同时在场；缺一张就停在第 3 步并点名缺哪张；每条「已具备」后面挂着当次命令、输入、真实根、读数与捕获回执；一个没参与写方案的人跑一次最小链并留回执；每条假设有 owner 与最晚关闭步骤，到期未验退出承诺；至少一条历史「已具备」被旧坏样本推翻。
- **非目标**：不改规划第 2 步的四行展示与逐条答复（R12，归 P4）；不改第 5 步确认（归 P4）；不改 checker 与命令捕获实现（归 P3/P4/P9）；不改 decision-log 模板（归 P2）；不写 spec 与 AC 终稿（归主会话）；不新增第二套控制面、脚本或 schema。
- **与其它 Phase 的区别**：P21 只把「调研完成」的判据接在规划第 3 步出口与第 4 步入口；P4 管第 2–5 步的展示/答复/确认门；P9 管需求发现闸的八动作；P10 管 solution-research 的质量门。P21 不重做它们的门，只补「三张表＋回执＋独立链＋假设到期＋坏样本」这一面。
- **依据**：
  - 用户复盘原句：「因为调研证明的是『东西存在』，不是『东西能用』。」（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md#L22`）
  - R01–R05 的意图翻译与四件（同文件 `#L13-L71`；`quality/evidence/requirements/consolidated-42.md#L289-L293`）。
  - 拆包结果：P1 覆盖 R01–R05，任务 T01–T04，验收「抽 3 条能力复跑」（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md#L1287`、`#L1337-L1340`）。
  - 现状：`grep -rn "三张表" tools runtime` → 0 处判定；`steps.json` 第 3 步证据位是目录；检查器已支持 `path#anchor` 章节读法（`tools/cli/check-stage-steps.mjs:245-L267`（`sectionAfterHeading`）、`:377-L471`（`readDeclaredEvidence`））。

## 本 Phase 服务哪些需求与意图？

格式偏离已记：决策日志尚无 P1 包条目，无法用 `包N-行M`；本表用需求编号 R01–R05，来源给展示件行号，由主会话并入 spec 时改指包表。原句与意图翻译逐字取自展示件与合并需求。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R01 | 调研交三样：现在真跑得起来的证据、未验证假设、历史故障账；缺一不算完成 | `...display.md#L16-L23`；`consolidated-42.md#L289` | 把「调研做完了」拆成三张能查的表；缺一张这次调研就不算完成 | `p21-planning-runner`｜规划任务调研收尾、准备进大纲修订前｜`quality/evidence/research/planning-current-capability.md`｜看到第 3 步出口点名缺哪张并停住｜不做什么：不改第 2 步四行展示 | 本卡 T001 的出口文字；T002/T004 的三份表 |
| R02 | 每条「我们已经有这个能力」都配一次真跑和读数 | `...display.md#L25-L35`；`consolidated-42.md#L290` | 凡是说已有能力，都要当场演一遍命令、输入、真实根、读数；跑不了写未验证＋谁补 | `p21-capability-reader`｜方向拍板前复核现状能力表｜`quality/evidence/research/planning-current-capability.md`｜看到每条能力后跟一条可点的回执，拿不出回执的写未验证｜不做什么：不把「代码在、测试有引用」当能力 | 本卡 T002 的表与回执 |
| R03 | 方向拍板前，找没参与写方案的人用真实输入跑通最小一步 | `...display.md#L37-L47`；`consolidated-42.md#L291` | 独立执行者用真实输入跑最小链并留回执；作者自己跑不算独立 | `p21-independent-runner`｜方向定稿前、本 Phase 验收前｜`quality/evidence/verify/planning-minimal-chain.md`｜看到回执能指认谁跑的、跑了什么输入｜不做什么：不拿「应该能跑」顶，缺环境记 incomplete | 本卡 T003 的记录与回执 |
| R04 | 每条「还不知道」写明谁补、最晚何时补；到点没补不许再许诺 | `...display.md#L49-L59`；`consolidated-42.md#L292` | 未验证从形容词变成有名字、有期限的欠账；到期未验退出当前承诺 | `p21-planning-runner`｜大纲修订前读假设表时｜`quality/evidence/research/planning-assumptions.md`｜看到到期未验的假设被标「已退出」并写 owner｜不做什么：不把 unknown 留在方案里继续撑承诺 | 本卡 T004 的假设表与第 4 步入口规则 |
| R05 | 用历史「看到有就当能用」的坏例子验结论，至少推翻一条 | `...display.md#L61-L71`；`consolidated-42.md#L293` | 拿旧错推断和这次原输出一起复算；删一条关键调用原件，看方向还敢不敢宣称成立 | `p21-replay-reader`｜调研回放阶段、方向确认前｜`quality/evidence/research/planning-history-faults.md`｜看到至少一条「已具备」被改写为「被推翻」并给现值｜不做什么：不只写「复核了历史，结论一致」 | 本卡 T004 的故障表与回放记录 |

**R02 范围决定（2026-12-15）**：原句「每条」正式收窄为**抽样 3 条能力**（当前能力表三行）；其余能力不进 AC-P1-002 分母，保持「未验证」；owner＝主会话，最晚在下一次真实规划任务第 3 步出口前决定扩样或补跑并落回执。判据正文与范围见 `spec.md` 的 FR-PROOF-002，决定与理由见 `quality/evidence/close-p1.md`。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

- 五件证据（三张表＋独立最小链＋坏样本回放）与 `steps.json` 的五条章节证据位 → R01、R03、R04、R05（`...display.md#L16-L71`）。
- 能力表五列与捕获回执 → R02（`#L25-L35`）。
- 最小链记录与 `runner` 行 → R03（`#L37-L47`）。
- 假设表六列（含「影响的承诺」）与第 4 步到期处置 → R04（`#L49-L59`）。
- 历史故障表与删原件回放 → R05（`#L61-L71`）。
- 固定文件名与章节锚 → 现有 checker 的声明机制（`tools/cli/check-stage-steps.mjs:245-L267`），不是新需求；它只承接 R01 的「缺哪张要读得出」。

指不到的：不设计。本卡没有为跑通工具而加的字段、schema、门或脚本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删五条章节证据位 → R01/R03/R05 的「缺一不算完成」没有出口判据，受损。
- 删能力表的「读数与回执」列 → R02 退回「有记录」而不是「能复跑」，受损。
- 删最小链的 `runner` 行 → R03 的「谁跑的、是否独立」读不出，受损。
- 删假设表的「最晚关闭步骤」列 → R04 的「最晚何时补」没有落点，受损。
- 删第 4 步入口的到期消费 → R04 的「到点没补不许再许诺」没有执行点，受损。
- 删历史故障表的「被推翻的现值」列 → R05 的「至少推翻一条」读不出，受损。

删不掉的都不是设计；答不出的不保留。

### 三、派发前先做内部调研

- **已有什么**：
  - 检查器的章节证据读法：`tools/cli/check-stage-steps.mjs` 的 `readDeclaredEvidence` 支持 `path#anchor`，章节缺失时返回具名原因（`sectionAfterHeading` 在 `:245-L267`；`readDeclaredEvidence` 在 `:377-L471`）。
  - 命令捕获：`runtime/interface/run-command.mjs#L323-L470`；生产入口 `tools/cli/stage-runtime.mjs` 的 `verify --action=execute`（约 `:2871-L2908`）。
  - 假设台账：`skills/decision-log/templates/decision-log-template-v2.md#L126-L133`（假设、依赖来源、推翻条件、谁负责）。
  - 既有调研三节素材：`quality/evidence/research/2026-12-12-001-requirements-research.md#L255-L258`（C1/C3/C4）。
- **缺什么**：出口的显式通过条件（R01）；每能力的回执列（R02）；独立执行者与回执身份（R03）；最晚关闭步骤与到期退出（R04）；坏样本复算动作（R05）。
- **为什么不能复用**：checker 的章节读法能点名，但不判内容；捕获能出回执，但没接到调研出口；假设台账有 owner，但没有期限与到期动作。所以只接线、不新造：文件与章节用现有读法，回执用现有捕获，期限列加在调研三表里。
- 宪法对照：F5（gate 谨慎添加）——不新增 gate，复用步骤出口的证据位；F8（简单优先）——零新脚本；F10（自动化按真实收益）——回执复用现有捕获；F11（控制面受限）——不加第二套进度或表。

### 四、明令禁止的形态

- 不为跑通检查器新增 evidence kind、schema、bridge 或中间件。
- 不把「三张表」做成第四种进度对象；它们只是调研步的证据文件。
- 不复制第二套 AC 或判据；AC 号由主会话在 spec 里定稿，本卡只留提案。
- 不把「行数够」「表头齐」当通过条件；通过靠回执、独立链与回放。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `flows/planning/SKILL.md` 第 3 步出口段 | R01、R04（`...display.md#L16-L23`、`#L49-L59`） | 删掉则三张表与到期消费没有执行点，R01/R04 受损 | 保留 |
| `flows/planning/steps.json` 第 3 步五条章节证据位＋第 4 步到期处置位 | R01、R03、R04、R05（`#L16-L71`） | 删掉则缺件与到期消费不能在出口被点名，四条需求受损 | 保留 |
| `quality/evidence/research/planning-current-capability.md` | R02（`#L25-L35`） | 删掉则三条能力没有可复跑记录，R02 受损 | 保留 |
| `quality/evidence/research/planning-assumptions.md` | R04（`#L49-L59`） | 删掉则假设没有 owner 与最晚点，R04 受损 | 保留 |
| `quality/evidence/research/planning-history-faults.md` | R05（`#L61-L71`） | 删掉则坏样本没有复算对象，R05 受损 | 保留 |
| `quality/evidence/verify/planning-minimal-chain.md` | R03（`#L37-L47`） | 删掉则独立回执没有身份与输入，R03 受损 | 保留 |
| `.../planning-history-replay.md` | R05（`#L61-L71`） | 删掉则「删一条原件后还敢不敢宣称」没有记录，R05 受损 | 保留 |

反向核对：R01–R05 每条都能指到上表至少一行；没有漏源。

## 这一 Phase 交出什么？

- **本 Phase 结果**：规划调研出口从「有一份报告」变成「三张表齐＋每条能力有回执＋一次独立最小链＋假设到期退出＋至少一条旧推断被推翻」；对应原问题：调研证明「东西存在」，不是「东西能用」。
- **非目标**：不改第 2 步四行展示与逐条答复（R12）；不改第 5 步确认；不改 checker 与捕获实现；不改 decision-log 模板；不写 spec 与 AC 终稿；不新增脚本、schema 或第二套控制面。
- **改动前**：`steps.json` 第 3 步证据位是 `quality/evidence/research/` 目录，目录只作导航、永不算完成；规划正文第 3 步只要求「方向调研」；能力结论没有回执列；假设台账没有最晚关闭步骤；坏样本没有被复算的动作。
- **改动后**：第 3 步出口点名五件并停住；五份文件各有固定章节；能力行带 `receipt_ref`；独立执行者的回执与身份可读；假设表有最晚关闭步骤，第 4 步入口把到期未验项退出承诺；历史故障表至少一条「已具备」被推翻。
- **与相邻 Phase 的边界**：上游无（P21 无前置）；下游设计包 4（Phase P24）在同一 SKILL 第 2 步加四行展示时重读本包字节；设计包 8（Phase P28）的十处口径补丁落进本包的完成门；设计包 9／10（Phase P29／P30）不重做三张表，只在自己的门里引用。同一 `flows/planning/{SKILL.md,steps.json}` 的后写者是设计包 4、5、16、20（Phase P24、P25、P36、P40）：写序按 `phases/index.md`「热文件 → 写序」，开工前重读本包当前字节，谁先写谁交回该路径的已核实状态。
- **主要风险**：最可能返工的是「独立执行者找不到」——R03 永远待证。若因它返工，替代走法是：把 R03 降为 `incomplete`＋owner，保留 T001/T002/T004 的成果，不阻塞其余包；不选的另一条路是「作者自己跑一次算独立」，代价是 R03 的独立性归零、整包退回「自证」，所以不选。
- **被否的更简做法（三槽）**：① 更简做法＝不单开 Phase，把 R01–R05 并进 P4，或少改一件（只写 SKILL 正文、不改 `steps.json`）。② 为什么不用：并进 P4 会让 P4 的验收依赖 P2 与 R03 的独立执行者，P4 的第 2–5 步门还没开工；只写正文则没有下一个动作的必需输入，违反 P-002（缺了下一步照走）。③ 代价：本 Phase 与 P4 串行写同一 `flows/planning/`，多一次审查与一次串行等待；接受这个代价，换 R01/R03/R05 能独立验收。
- **可推翻整张卡的隐藏假设**：`check-stage-steps` 的 `sectionAfterHeading` 能按中文标题解析 `planning-*.md#章节`，且 `evidenceRootFor` 把 `quality/` 解析到**任务根**而不是仓库根。若不成立，五条章节证据位的核心机制失效，返工下游＝P4（同一 SKILL/steps.json 的后写者）与主会话（spec 并入）；验证＝AC-P1-001 的检查器正负夹具。
- **下一步**：主会话把 P1 规格增量并入 `spec.md` 并加索引行；P4 在本包字节上接第 2 步门。
- **动手前必读**：
  1. `flows/planning/SKILL.md#L47-L57`（第 3 步现状）
  2. `flows/planning/steps.json`（step 3 的 `completion_evidence`）
  3. `tools/cli/check-stage-steps.mjs:245-L267`（`sectionAfterHeading`）、`:377-L471`（`readDeclaredEvidence`）（章节证据读法）
  4. `runtime/interface/run-command.mjs#L323-L470`（回执字段）
  5. `tools/cli/stage-runtime.mjs` 的 `verify --action=execute`（约 `:2871-L2908`）
  6. `skills/decision-log/templates/decision-log-template-v2.md#L126-L133`（假设台账现状）
  7. `quality/evidence/research/2026-12-12-001-requirements-research.md#L255-L258`、`#L365-L377`（三张表素材与坏样本）
- **未决事实**：① 出口位置已定在第 3 步：第 2 步是方向大纲（研究之前），R01 的「任何方案之前」指第 4 步起的拆包/大纲修订；上下文包「第 1／2 步」的字面差记在这里，若主会话裁决改第 2 步，只移动 `steps.json` 五条证据位，T001 其余内容不变。② 独立执行者身份：回执本身无身份字段，本卡要求独立执行者本人写记录并附身份/会话原件；拿不到就 `incomplete`，不靠自填 `runner` 行，机器可判性归 P3。③ P1 的 spec 增量尚未并入，本卡机器字段的「全局规格」只能指当前 `spec.md#需求到阶段追踪`（G1 内容）——owner＝主会话。

### 开工就绪表

**已生成**：前五条由写卡人真跑过，退出码与首行输出已在证据列路径；**计划落点**：最后一行 `capability-probes.md` 尚未生成，记 planned，owner＝T002 执行者，T002 开工时补。机器项都是只读 allowlist。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-030-readiness-p21-1.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/2026-12-13-031-readiness-p21-2.output` | 机器 | 计划负责人 |
| `test -f workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-033-readiness-p21.json` | 人判 | 计划负责人 |
| `test -d /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/research` | 0 | `quality/tests/2026-12-13-033-readiness-p21.json` | 人判 | 计划负责人 |
| `shasum -a 256 workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-032-readiness-p21-5.output` | 机器 | 计划负责人 |
| 人工核对三条候选能力在本 Phase 基线可跑（**planned，未生成**） | 三条命令都在当前根退出 0 | `quality/tests/2026-12-13-033-readiness-p21.json` | 人 | T002 执行者 |

## 这一 Phase 给谁用，什么时候用？

`p21-planning-runner`｜规划任务的调研收尾、准备进第 4 步大纲修订之前｜`quality/evidence/research/planning-current-capability.md` 与同目录两张表、`quality/evidence/verify/planning-minimal-chain.md`｜看到出口点名缺哪件并停在第 3 步，或五件齐后进第 4 步｜不做什么：不改第 2 步四行展示、不改第 5 步确认。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `flows/planning/SKILL.md#L47-L57` | 读第 3 步现状与第 4 步入口，写出口段与到期消费 | 开工前 |
| `flows/planning/steps.json` | 读 step 3/4 的 `completion_evidence`，改五条章节证据位并加第 4 步到期处置位 | 开工前 |
| `tools/cli/check-stage-steps.mjs:245-L267`（`sectionAfterHeading`）、`:377-L471`（`readDeclaredEvidence`） | 核 `path#anchor` 章节读法真能把缺表点名 | 写 T001 前 |
| `runtime/interface/run-command.mjs#L323-L470` | 核回执字段（argv/cwd/exit/output_ref/receipt_ref） | 写 T002/T003 前 |
| `tools/cli/stage-runtime.mjs`（`verify --action=execute` 段，约 `:2871-L2908`） | 核回执生产入口与 output_ref 形状 | 写 T002/T003 前 |
| `skills/decision-log/templates/decision-log-template-v2.md#L126-L133` | 核假设台账现状，决定两列加在调研三表而不是模板 | 写 T004 前 |
| `quality/evidence/research/2026-12-12-001-requirements-research.md#L255-L258`、`#L365-L377` | 取三张表素材、F1/F6 坏样本与旧读数 | 写 T002/T004 前 |
| `specs/acceptance/acceptance.md#L13-L16` | 核「原输出/回执/审查保唯一真实原件」的现行口径 | 写 T003 前 |

## 每个文件由谁改，先做什么？

- **新增**：
  - `quality/evidence/research/planning-current-capability.md`（T002；表头 `## 现状运行证据`）
  - `quality/evidence/research/planning-assumptions.md`（T004；表头 `## 未验证假设`）
  - `quality/evidence/research/planning-history-faults.md`（T004；表头 `## 历史故障账`）
  - `quality/evidence/research/planning-history-replay.md`（T004；回放记录）
  - `quality/evidence/verify/planning-minimal-chain.md`（T003；独立链记录）
  - 上述文件引用的 `quality/tests/*.json|*.output`（由 `verify --action=execute` 生成，不手写）
- **修改**：
  - `workflows/make-decision/flows/planning/SKILL.md`（T001：第 3 步出口段＋第 4 步入口一句）
  - `workflows/make-decision/flows/planning/steps.json`（T001：step 3 的 `completion_evidence` 五条章节位；step 4 加一条到期处置位）
- **禁止改动**：
  - `phases/P1-skill-prune.md`（G1 的既有 Phase，历史只读）
  - `phases/index.md`（共享索引，主会话单写主）
  - `spec.md`、`decision-log.md`（主会话写）
  - `tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`（P3/P4/P9 等写集）
  - `skills/decision-log/**`（P2 写集）
  - 归档材料与历史证据原件（只读引用）
- **读集**：上面「开始前读什么」全表；另读 `AGENTS.md#干活的规矩`、`specs/acceptance/acceptance.md`、`CONSTITUTION.md` 的 F5/F8/F10/F11。
- **定序写主**：T001 先写 `flows/planning/` 两文件；T002 写能力表；T004 写假设表、故障表与回放；T003 写独立链。T002/T003/T004 都依赖 T001 的格式；T004 依赖 T002 的能力行（要删一条原件做回放）。同一文件只有一个写者：三份证据文件各归一个任务；`flows/planning/` 两文件只由 T001 写。
- **接口符号清单**：N/A — 无共享函数或导出符号；只改步骤表 JSON 与 Markdown。
- **合并责任**：T001 的 diff 与证据文件同批提交；冲突回本卡写者，不重建第二份计划。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本卡不保存进度值。

## 每张任务卡怎么写？

### 任务 1：把三张表接进规划调研出口

为什么做：规划第 3 步只要求「方向调研」，证据位是目录，目录永不算完成；缺表不会被点名，读者只能靠人读报告判断。
谁在什么时候用：`p21-planning-runner`｜规划任务调研收尾、准备进第 4 步前｜`quality/evidence/research/planning-current-capability.md`｜看到出口点名缺哪张并停住｜不做什么：不改第 2 步四行展示与第 5 步确认。
交付什么：第 3 步出口段（三张表＋假设六列/故障四列要求＋缺件点名）与 `steps.json` 的五条章节证据位（三张表＋独立最小链＋坏样本回放）；第 4 步入口的到期消费句与一条 `到期处置` 证据位。缺任一件时，检查器或出口读者能读出缺的是哪一件。
不做什么：不写 checker、不新增 evidence kind、不改第 2 步与第 5 步、不改 decision-log 模板。
前置：本卡「开始前读什么」第 1–3 项；`git rev-parse HEAD` 与 `steps.json` 基线 sha256 已记。
怎么做：首读符号是 `sectionAfterHeading` 与 `readDeclaredEvidence`（只读，`tools/cli/check-stage-steps.mjs`）；首改路径是 `flows/planning/SKILL.md` 第 3 步「本步出口」后。先加「三张表出口」段（三条表＋两条证据）；再把 `steps.json` step 3 的 `research_report` 目录声明换成五条 `path#章节` 声明，同批把 step 3 的 `observable_result` 补上「五件证据齐才进第 4 步」；最后在第 4 步入口加「先读假设表，到期未验项退出承诺」，并在 step 4 的 `completion_evidence` 加 `planning-assumptions.md#到期处置`。
怎么验收：声明断言＋`check-stage-steps` 夹具（缺表负例必须点名）；见 AC-P1-001。
证据：`quality/evidence/build-code/P21/acceptance/AC-P1-001/`。
下游（含何时停）：先主会话收口，后 P4/P5/P16/P20 在同一 `flows/planning/{SKILL.md,steps.json}` 上写之前重读本包当前字节；若 `steps.json` 声明与文件章节名不一致，停回 T001 改声明，不另造第四种写法。

**完工空档（要知道）**：T001 改完声明后，真实规划第 3 步的检查会先变红，直到 T002/T003/T004 把五份文件与 `到期处置` 段写出来。T001 的完成只算「声明已改＋缺表夹具能被检查器点名」，不等于第 3 步已通过；第 3 步的真判由 T002/T003/T004 落地后跑同一出口。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-01「调研交三样……缺一不算完成」；R-03「方向拍板前独立最小链」；R-04「每条还不知道写明谁补、最晚何时补」；R-05「坏样本至少推翻一条」；FR-PROOF-001、FR-PROOF-003、FR-PROOF-004、FR-PROOF-005；AC-P1-001。来源：`...display.md#L16-L23`、`#L37-L71`。
- **输入**: 现有 `flows/planning/SKILL.md#L47-L57`；`flows/planning/steps.json` 的 step 3/4 声明；`tools/cli/check-stage-steps.mjs:245-L267`（`sectionAfterHeading`）、`:377-L471`（`readDeclaredEvidence`） 的章节读法；本卡基线 `55dc65c1…`。提供者：仓库；执行 owner：T001 执行者；时点：开工后第一件。
- **文件 / 符号**: `workflows/make-decision/flows/planning/SKILL.md`（第 3 步出口段、第 4 步入口一句）；`workflows/make-decision/flows/planning/steps.json`（step 3 的 `completion_evidence` 五条、step 3 的 `observable_result`、step 4 加一条）。既有符号：`readDeclaredEvidence`、`sectionAfterHeading`（只读，不改）。
- **动作**: ① 在第 3 步「本步出口」后加「三张表出口」：三份表路径、假设六列/故障四列要求、最小链与回放路径、缺件停在本步并写缺件名/缺在哪份件/owner；② 把 step 3 的 `research_report` 目录声明换成五条 `path#章节` 声明（章节名逐字：现状运行证据、未验证假设、历史故障账、最小链、回放），同批把 step 3 的 `observable_result` 改成「五件证据齐才进第 4 步」；③ 第 4 步入口加「先读假设表，最晚关闭步骤已到仍未验的假设退出承诺」，step 4 的 `completion_evidence` 加 `planning-assumptions.md#到期处置`。开发范围止于这两文件与出口文字。
- **使用场景**: `p21-planning-runner`｜规划任务调研收尾、准备进第 4 步前｜`quality/evidence/research/planning-current-capability.md`｜看到出口点名缺哪件并停住｜不做什么：不改第 2 步四行展示与第 5 步确认。
- **输出 / 失败**: 输出：五件具名证据位与到期处置位；缺件时读出具名缺口。失败：声明仍指目录、章节名与文件不一致、缺件仍进第 4 步、到期未验假设仍撑承诺；失败信号是声明断言非零或检查器夹具不点名。
- **边界 / 禁止改动**: 不改 `tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、`skills/decision-log/**`、`phases/index.md`、`spec.md`、`P1-skill-prune.md`；不改第 2 步与第 5 步。理由：这些是别的包的写集或主会话共享文件。
- **依赖**: 无。
- **测试层级 / 技能**: 方法／结构面；理由：本任务只改步骤表与 Markdown，没有运行行为；关联 AC-P1-001；命令见下条。主技能：`skills/backend-testing` 的「行为测试与证伪」只用于读回执，不用于本任务。
- **场景 / 夹具或服务**: 正常用例：夹具任务根里由 T001 建五份最小骨架（三表＋最小链＋回放，每文件一个 `## 章节`＋一行占位），五件齐时第 3 步证据位可读；反向用例：删掉 `planning-history-faults.md`，检查器必须点名该路径。夹具用副本，不碰真实任务文件；落 `quality/evidence/build-code/P21/acceptance/AC-P1-001/fixture/`，用完保留（验收原件，不是临时 scratch）。
- **RED/GREEN 门禁命令**: `node -e "const f=require('fs');const s=JSON.parse(f.readFileSync('workflows/make-decision/flows/planning/steps.json','utf8'));const st=s.steps.find(x=>String(x.step_id)==='3');const e=new Set(st.completion_evidence.map(x=>x.uri_or_path));const want=['quality/evidence/research/planning-current-capability.md#现状运行证据','quality/evidence/research/planning-assumptions.md#未验证假设','quality/evidence/research/planning-history-faults.md#历史故障账','quality/evidence/verify/planning-minimal-chain.md#最小链','quality/evidence/research/planning-history-replay.md#回放'];const miss=want.filter(w=>!e.has(w));if(miss.length){console.error('缺件声明：'+miss.join('，'));process.exit(1)}console.log('五件声明齐')"`
- **预期退出码**: RED 1; GREEN 0（纯方法任务的声明断言；不是功能通过）。
- **RED 目标失败**: ORACLE-P21-THREE-TABLES；改动前同一条命令因 step 3 仍声明目录而报「缺件声明：…」并退 1，不是 setup 失败。
- **GREEN 判定器**: ORACLE-P21-THREE-TABLES；改动后同一条命令退 0 并打印「五件声明齐」；反向行为是删掉一条声明后重新报缺并退 1。另跑 `check-stage-steps.mjs` 夹具：缺一件时输出点名该路径并退非零；人读协议由 `p21-gate-reviewer` 按 AC-P1-001 复读。
- **证据**: `quality/evidence/build-code/P21/acceptance/AC-P1-001/declaration-check.output`（RED 与 GREEN 两次）、`checker-negative.output`、`checker-positive.output` 与 `reader-run.md`。
- **覆盖上限**: 声明断言只证「声明改了」；`check-stage-steps` 夹具证「步骤消费者会点名缺件」，仍不证真实规划任务已按新出口执行；真实任务未跑记 `unverified` 行（owner＝下一规划任务/P4），不阻塞本 AC。
- **停止 / 恢复**: 声明断言仍非零 → 停 T001，回本卡写者改 `steps.json`；章节名与文件不一致 → 停 T001，改声明或文件头，不另造第四种写法；检查器夹具不点名 → 停 T001，核 `sectionAfterHeading` 的中文标题解析；真实规划任务未跑 → 记一条 `unverified` 行（owner＝下一规划任务/P4），不阻塞 T001；检查器夹具已跑的那次是真实步骤消费者运行。
- **完成**: 前置（不作完成条件）：声明断言 RED→GREEN 两件原件在位；检查器夹具正负两次原件在位；出口段与第 4 步入口句可读。完成条件：`check-stage-steps.mjs` 在缺件夹具上退非零并点名 `planning-history-faults.md`，在五件齐夹具上不报该件缺失；T001 不依赖 T002/T004 的产物（夹具骨架由 T001 自建）。AC-P1-001 的读者复读在 T002/T003/T004 之后另判，不算 T001 完成；真实规划任务未跑记 `incomplete` 与 owner，不写 pass。

### 任务 2：给每条已有能力补命令、输入、真实根、读数与回执

为什么做：现状能力清单只有「代码在、测试有引用」这类弱证据；R02 要的是能当场复跑的一条记录。
谁在什么时候用：`p21-capability-reader`｜方向拍板前复核现状能力表｜`quality/evidence/research/planning-current-capability.md`｜看到每条能力后跟一条可点的回执｜不做什么：不把「测试里有引用」当能力。
交付什么：一张至少三行的现状能力表，每行五列（能力｜命令｜输入｜真实根｜读数与回执）；每行的回执来自 `verify --action=execute`；拿不出回执的行写「未验证」与 owner。
不做什么：不改运行代码、不改捕获实现、不把表做成 JSON schema、不新增检查器。
前置：T001 的文件名与章节名已定；本 Phase 基线 `55dc65c1…`；三条候选能力已由人工核对可跑（就绪表最后一行）。
怎么做：选三条与规划/审查/捕获有关的能力；逐条在真实根跑命令；用 `verify --action=execute` 捕获同一条命令，记 `receipt_ref` 与 `output_ref`；把命令、输入、真实根、读数与回执写进表；跑不出的行留空读数并写「未验证」＋owner。
怎么验收：抽三条命令当场复跑，回执可点；见 AC-P1-002。
证据：`quality/evidence/build-code/P21/acceptance/AC-P1-002/`。
下游（含何时停）：下游是 T003（独立链从中选一条）与 T004（删一条原件做回放）；若某条命令在真实根非零，停该行并写 owner，不伪造 0。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-02「每条我们已经有这个能力都配一次真跑和读数」；FR-PROOF-002；AC-P1-002。来源：`...display.md#L25-L35`。
- **输入**: 三条候选能力的真实命令与真实根（本 Phase 基线 `55dc65c1…` 的工作树）；`runtime/interface/run-command.mjs#L323-L470` 的回执字段；`stage-runtime.mjs` 的 `verify --action=execute`。提供者：仓库；执行 owner：T002 执行者；时点：T001 后。
- **文件 / 符号**: owner=documentation；`quality/evidence/research/planning-current-capability.md`（表头 `## 现状运行证据`）；只读锚点 `runtime/interface/run-command.mjs:323`、`tools/cli/stage-runtime.mjs:2871`。回执落 `quality/tests/`（生成物，不手写）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围：只写这一张表与它引用的回执，不改运行逻辑。选三条能力 → 逐条跑命令 → 用 `verify --action=execute` 捕获 → 把命令/输入/真实根/读数/`receipt_ref` 五行写进表 → 跑不出的行标「未验证＋owner」。
- **使用场景**: `p21-capability-reader`｜方向拍板前复核现状能力表｜`quality/evidence/research/planning-current-capability.md`｜看到每条能力后跟一条可点的回执｜不做什么：不把「测试里有引用」当能力。
- **输出 / 失败**: 输出：三行能力与回执；失败：某行只有结论没有回执、回执的 argv 与表里的命令不一致、退出码非零却写「已具备」。失败信号是读者点不开回执或命令复跑读数不同。
- **边界 / 禁止改动**: 不改 `runtime/`、`tools/`、`tests/`；不改 T001 的出口文字；不改其它两张表的文件。理由：本任务只产证据，不产代码。
- **依赖**: T001（文件名与章节名）。
- **测试层级 / 技能**: G-2 纯文档窄替代：owned 写路径只有 `.md`，回执是既有命令生成的证据；关联 AC-P1-002；独立文档审查按 G-2 的客观替代复跑三条命令。
- **场景 / 夹具或服务**: 正例：三条能力在真实根跑出 0；反例：把能力表与一条回执复制到 `.../AC-P1-002/fixture/` 副本，在副本里删掉回执文件，读者必须把该行标「未验证」而不是「已具备」；真实表与真实回执只读，验收后逐个算 sha256。
- **RED/GREEN 门禁命令**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P21-capability-proof.md`
- **预期退出码**: RED 1（人读负例：删回执后读者改判「未验证」，判不过；G-2 声明不执行目标 RED）；GREEN 0（结构检查，只证卡面六件在场；不宣称功能通过）。
- **RED 目标失败**: ORACLE-P21-CAPABILITY-RECEIPT；负例是副本里删掉回执文件后，独立读者把该行改判「未验证」；不是 setup 失败。
- **GREEN 判定器**: ORACLE-P21-CAPABILITY-RECEIPT；三条命令复跑读数与表一致、回执可点、删回执后读者改判「未验证」；判定位置＝`人读协议＋p21-capability-reader`。
- **证据**: `quality/evidence/build-code/P21/acceptance/AC-P1-002/replay.md` 与三条 `quality/tests/` 回执。
- **覆盖上限**: 三条能力是抽样，不证明全仓能力都可用；未跑的行保持未验证，不因本表存在而转「已具备」。正式范围与剩余能力 owner/时点见 `spec.md` 的 FR-PROOF-002（2026-12-15 收窄）与 `quality/evidence/close-p1.md`。
- **停止 / 恢复**: 命令在真实根非零 → 停该行，写真实退出码与 owner，不改成 0；回执生成失败 → 停该行，记 `unavailable` 与原因，恢复条件＝捕获入口可用。
- **完成**: 前置（不作完成条件）：表存在、三条回执在 `quality/tests/` 可读。完成条件：独立读者按表复跑三条、读数一致、删一条回执后能改判「未验证」，结论 `pass`；否则记 `incomplete` 与 owner。

### 任务 3：让没参与写作的人跑一次最小链并留回执

为什么做：方向审一直在问「要不要做」，没人问「做不做得成」；作者自己跑一次不算独立。
谁在什么时候用：`p21-independent-runner`｜方向定稿前、本 Phase 验收前｜`quality/evidence/verify/planning-minimal-chain.md`｜看到回执能指认谁跑的、跑了什么输入｜不做什么：不拿「应该能跑」顶，缺环境记 incomplete。
交付什么：一份**由独立执行者本人写**的最小链记录：执行者标识、与作者的独立性依据、真实输入、命令、回执 `receipt_ref`、退出码、目标效果，以及独立执行上下文的身份/会话原件；T003 执行者只提供模板与检查，不代写结论。缺环境或没有身份原件时写 `incomplete`＋owner＋恢复条件。
不做什么：不新增回执字段、不改捕获实现、不让作者自己扮演独立执行者。
前置：T001/T002 已给出格式与候选能力；已指定一个未参与写方案与实现的执行者。
怎么做：从 T002 的三条能力里选一条最小链；独立执行者用自己的上下文，在真实根跑同一命令；用 `verify --action=execute` 捕获；由独立执行者本人把执行者、独立性依据、输入、命令、回执、退出码、目标效果写进记录，并附身份/会话原件与回执的对应关系；T003 执行者只读、只检查，不改写结论。没有身份原件就记 incomplete，不拿记录字段代替。
怎么验收：回执能指认执行者与真实输入；见 AC-P1-003。
证据：`quality/evidence/build-code/P21/acceptance/AC-P1-003/`。
下游（含何时停）：下游是主会话与 P4；若找不到独立执行者或没有身份原件，停 T003 并记 `incomplete`＋owner，不阻塞 T001/T002/T004，也不把作者自跑算独立。T004 不依赖 T003。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-03「方向拍板前，找没参与写方案的人用真实输入跑通最小一步」；FR-PROOF-003；AC-P1-003。来源：`...display.md#L37-L47`。
- **输入**: T002 的三条能力命令之一；`quality/tests/` 的捕获入口；独立执行者的标识、独立性依据，以及一个独立执行上下文的身份/会话原件。提供者：T002 执行者与主会话；执行 owner：T003 执行者/独立执行者；时点：T001/T002 后、方向定稿前。
- **文件 / 符号**: owner=documentation；`quality/evidence/verify/planning-minimal-chain.md`；回执落 `quality/tests/`（生成物）。只读锚点 `runtime/interface/run-command.mjs:323`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围：只写这一份记录与它引用的回执。选一条最小链 → 独立执行者跑 → 捕获 → 写执行者/独立性/输入/命令/回执/退出码/目标效果；缺环境写 `incomplete`＋owner。
- **使用场景**: `p21-independent-runner`｜方向定稿前、本 Phase 验收前｜`quality/evidence/verify/planning-minimal-chain.md`｜看到回执能指认谁跑的、跑了什么输入｜不做什么：不拿「应该能跑」顶，缺环境记 incomplete。
- **输出 / 失败**: 输出：独立回执与记录；失败：回执来自作者本人或同一上下文、记录没有执行者标识、退出码非零却写「跑通」。失败信号是判者无法从记录与回执指认执行者。
- **边界 / 禁止改动**: 不改捕获实现、不改 T002 的表、不改 T001 的出口；不改其它包的文件。理由：本任务只产独立证据。
- **依赖**: T001、T002。
- **测试层级 / 技能**: G-2 纯文档窄替代：owned 写路径只有 `.md`；回执由既有捕获生成；关联 AC-P1-003；独立文档审查按 G-2 的客观替代复读执行者与回执。
- **场景 / 夹具或服务**: 正例：独立执行者在真实根跑一条命令并留回执；反例：作者自己在同一上下文跑同一条命令，再把记录写成独立执行者；判者必须按身份/会话原件与 authorship 判不成立，记回 T003，不许凭记录字段通过。不新增夹具；缺环境时记 `incomplete`。
- **RED/GREEN 门禁命令**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P21-capability-proof.md`
- **预期退出码**: RED 1（人读负例：作者自跑回执被当独立回执，判不过；G-2 声明不执行目标 RED）；GREEN 0（结构检查；功能由独立回执与判者证明）。
- **RED 目标失败**: ORACLE-P21-INDEPENDENT-CHAIN；负例是作者自跑的回执被当作独立回执时，判者必须指出执行者同一；不是 setup 失败。
- **GREEN 判定器**: ORACLE-P21-INDEPENDENT-CHAIN；独立执行者的标识、独立性依据、输入、命令、回执、退出码、目标效果七件齐，且回执 argv 与命令一致；判定位置＝`人读协议＋p21-independent-runner`。
- **证据**: `quality/evidence/build-code/P21/acceptance/AC-P1-003/readback.md` 与 `quality/tests/` 回执。
- **覆盖上限**: 一次最小链只证这一条链在当前环境可跑，不证整条业务链或线上并发；缺环境时保持 `incomplete`，不写成通过。
- **停止 / 恢复**: 找不到独立执行者 → 停 T003，记 `incomplete`＋owner（主会话/本 Phase 执行者）＋恢复条件（指定未参与写作的执行者）；回执生成失败 → 记 `unavailable`＋原因，不伪造回执。
- **完成**: 前置（不作完成条件）：记录存在、回执可读。完成条件：记录由独立执行者本人写、附身份/会话原件并与回执对应、输入真实、退出码与目标效果一致，判者据此指认独立，结论 `pass`；没有身份原件就 `incomplete` 与 owner，不写 pass。

### 任务 4：给假设装 owner 与关闭点，并用坏样本推翻一条

为什么做：未决项没有责任人与关闭点，方向审只能看文字；历史错误推断没被复演，结论只是把当年说法又抄一遍。
谁在什么时候用：`p21-planning-runner`｜大纲修订前读假设表、调研回放阶段｜`quality/evidence/research/planning-assumptions.md` 与 `planning-history-faults.md`｜看到到期未验假设被标「已退出」、至少一条「已具备」被改写为「被推翻」｜不做什么：不把 unknown 留在方案里继续撑承诺。
交付什么：假设表（六列：假设｜影响的承诺｜可推翻的观测｜验证方法｜提供者｜最晚关闭步骤）；`到期处置` 段（哪条假设到期、撤回了哪条承诺、owner）；历史故障表（四列：旧推断｜旧原件｜这次复算｜被推翻的现值）；回放记录（由 `p21-replay-reader` 独立写：副本删掉一条关键调用回执原件后，哪条「已具备」不再成立）；第 4 步入口的到期消费规则（T001 已加一句，本任务给它真数据）。
不做什么：不改 decision-log 模板、不改 checker、不新增假设台账副本。
前置：T001 的出口段与第 4 步入口句；T002 的能力行（回放要删其中一条原件）；一个真实或规划夹具方向文本，其中至少一行引用被删的那条能力/回执（没有引用就先在夹具里建立引用，或记 `incomplete`）。
怎么做：把 T002 的能力行逐条转成假设（哪些还没证）；补五列（含「影响的承诺」）；拿 `...research-001#L89`（或展示件 `#L34`）的「派发校验 644 行、生产代码调用 0 处、测试内有引用」旧推断与 `baseline-readout.json` 旧读数做一次复算；把能力表与一条回执复制到 `.../AC-P1-005/fixture/` 副本，在副本里删掉回执文件（不是只删引用），由 `p21-replay-reader` 独立重读方向并写回放记录；第 4 步入口按真实步骤号（第 3 步为最晚关闭步骤）把到期未验项标「已退出」，并在 `到期处置` 段写撤回的是哪条承诺。
怎么验收：到期未验项退出承诺；至少一条被推翻；见 AC-P1-004、AC-P1-005。
证据：`quality/evidence/build-code/P21/acceptance/AC-P1-004/`、`.../AC-P1-005/`。
下游（含何时停）：下游是主会话与 P4；若坏样本复算后没有任何一条被推翻，停 T004 并写「未推翻」＋owner，不硬凑一条；若假设表缺列，停该表回 T004 补。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-04「每条还不知道写明谁补、最晚何时补；到点没补不许再许诺」；R-05「用历史坏例子验结论，至少推翻一条」；FR-PROOF-004、FR-PROOF-005；AC-P1-004、AC-P1-005。来源：`...display.md#L49-L71`。
- **输入**: T002 的能力表与回执；`skills/decision-log/templates/decision-log-template-v2.md#L126-L133` 的假设台账现状；`...research-001#L255-L258`、`#L365-L377` 的三表素材与坏样本；归档旧读数 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-quality-plan-20261208/quality/evidence/build-prd/package-07/baseline-readout.json`（只读）。提供者：仓库/前序调研；执行 owner：T004 执行者；时点：T002 后。
- **文件 / 符号**: owner=documentation；`quality/evidence/research/planning-assumptions.md`（`## 未验证假设` 与 `## 到期处置`）、`planning-history-faults.md`（`## 历史故障账`）、`planning-history-replay.md`（`## 回放`）；只读锚点 `skills/decision-log/templates/decision-log-template-v2.md:126`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 开发范围：写两张表与回放记录，不改模板/检查器。① 把 T002 的能力行转成假设并补五列（含「影响的承诺」）；② 用旧坏样本复算，写故障表四列；③ 在副本里删掉一条回执文件，交 `p21-replay-reader` 独立重读方向并写回放记录，T004 只供样本与副本；④ 按真实步骤号（最晚关闭步骤＝第 3 步）把到期未验项标「已退出」，`到期处置` 段写撤回的承诺。
- **使用场景**: `p21-planning-runner`｜大纲修订前读假设表、调研回放阶段｜`quality/evidence/research/planning-assumptions.md`｜看到到期未验假设被标「已退出」、至少一条「已具备」被改写「被推翻」｜不做什么：不把 unknown 留在方案里继续撑承诺。
- **输出 / 失败**: 输出：假设表六列、`到期处置` 段、故障表四列、回放记录；失败：假设缺 owner 或最晚步骤、到期项仍挂、回放后「已具备」条数不变、删回执后方向仍宣称成立。失败信号是判者指不出被推翻的条目或到期退出项。
- **边界 / 禁止改动**: 不改 decision-log 模板、不改 T002 的表、不改 T001 的出口、不改 checker；不改归档原件。理由：模板归 P2，检查器归 P4/P9，归档只读。
- **依赖**: T001、T002。
- **测试层级 / 技能**: G-2 纯文档窄替代：owned 写路径只有 `.md`；关联 AC-P1-004/005；独立文档审查按 G-2 的客观替代复读两张表与回放记录。
- **场景 / 夹具或服务**: 正例：一条假设到期未验被标「已退出」，一条旧推断被推翻；反例：把回执删掉后仍在故障表里写「结论一致」，判者必须判不通过。不新增夹具；旧读数只读引用。
- **RED/GREEN 门禁命令**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P21-capability-proof.md`
- **预期退出码**: RED 1（人读负例：到期假设仍挂方向里、删回执后「已具备」条数不变，判不过；G-2 声明不执行目标 RED）；GREEN 0（结构检查；功能由判者按两张表复读）。
- **RED 目标失败**: ORACLE-P21-ASSUMPTION-EXPIRY、ORACLE-P21-BAD-SAMPLE；负例是到期假设仍挂在方向里、删回执后「已具备」条数不变；不是 setup 失败。
- **GREEN 判定器**: ORACLE-P21-ASSUMPTION-EXPIRY；到期未验项标「已退出」并有 owner。ORACLE-P21-BAD-SAMPLE；故障表至少一条「已具备」被改写「被推翻」并给现值，删一条回执后方向不宣称成立。判定位置＝`人读协议＋p21-gate-reviewer`。
- **证据**: `quality/evidence/build-code/P21/acceptance/AC-P1-004/readback.md`、`.../AC-P1-005/replay.md`。
- **覆盖上限**: 一次回放只证一条旧推断被推翻，不证全部历史；假设期限只覆盖本方向，不替代全任务未决清单。
- **停止 / 恢复**: 回放后无一条被推翻 → 停 T004，写「未推翻」＋owner，不硬凑；假设表缺列 → 停该表补列；到期消费规则与 T001 文字冲突 → 停 T004 回 T001 改一处，不在两处各写一套。
- **完成**: 前置（不作完成条件）：两张表与回放记录存在。完成条件：到期项锚到真实步骤号（第 3 步）并被标「已退出」；`p21-replay-reader` 独立写的回放记录里至少一条被推翻，且副本删回执后方向不再宣称成立；否则 `incomplete` 与 owner。

## 这一 Phase 怎么验收？

本节主体是五次真实使用回放；每条 AC 的六件、三句与两行时点/现场都在小节内。

### 验收 1：AC-P1-001 缺一件证据，规划调研出口点名并停住

- **怎么验**：`p21-planning-reader`（未参与写卡与实现的独立读者）在 T001 完成后，拿缺件夹具 `quality/evidence/build-code/P21/acceptance/AC-P1-001/fixture/missing-history-faults/` 与 `flows/planning/SKILL.md` 第 3 步出口段，按出口逐条核，写出停在哪一句、缺哪件、下一步该做什么。同批由执行者跑 `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=3 --card --task-path=<缺件夹具任务根> --material-root=<规划夹具材料根> --commit=55dc65c14644c4cf7ee1439189ede21ef23dfc84（开工时换成 git rev-parse HEAD 的全值）`：夹具材料根的 `decision-log.md#级别与路线` 改成 `用户选择：规划` 与原 ref，任务根是当前任务根的一份副本（task.json/facts.jsonl 照抄），副本里删掉 `quality/evidence/research/planning-history-faults.md`。
- **测试数据从哪来**：夹具是合成的负例，理由：真实的「缺一件证据」报告不会主动产生；夹具目录 `quality/evidence/build-code/P21/acceptance/AC-P1-001/fixture/missing-history-faults/`，是当前任务根与规划材料根的副本：任务根副本里由 T001 自建五份最小骨架，故意删掉 `quality/evidence/research/planning-history-faults.md`；材料根副本的 `decision-log.md#级别与路线` 改 `用户选择：规划` 与原 ref。
- **怎样算通过**：读者输出点名 `planning-history-faults.md`（历史故障账）并写「停在第 3 步，不进第 4 步」；`check-stage-steps.mjs` 在缺件夹具上退非零且输出含该路径，在五件齐夹具上不报该件缺失；同批 `node -e "…声明断言…"` 退 0 且打印「五件声明齐」；下游 `p21-gate-reviewer` 在 `quality/evidence/build-code/P21/acceptance/AC-P1-001/verdict.md` 写接受，附读者原答、两次检查器输出与正负夹具路径。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-P1-001/`（`reader-run.md` 与 `declaration-check.output` 都在这个目录）。
- **谁判**：`p21-gate-reviewer`（未参与写卡与实现的独立子代理），读 `quality/evidence/build-code/P21/acceptance/AC-P1-001/reader-run.md` 与声明输出。
- **什么条件停手**：读者说「缺表但可以继续」→ 停本 AC，回 T001 改出口文字；声明断言非零 → 回 T001 改 `steps.json`；命令退出 0 但输出为空 → 按假绿停，回 T001 补输出。
- **证明哪几条需求**：R-01、AC-P1-001。
- **真走一步**：读者只拿卡内 `flows/planning/SKILL.md` 第 3 步出口段与夹具，真走出「核五件→停住」这一步，说出首读的出口句、首查的夹具文件、要跑的那条声明命令与期望，以及他停在哪一句（抄原文）；原答落 `quality/evidence/build-code/P21/acceptance/AC-P1-001/reader-run.md`。
- **回放钉 sha**：读者对交付的 `flows/planning/SKILL.md` 与 `flows/planning/steps.json` 逐个算 `shasum -a 256` 并记进 `reader-run.md`；交付时再算一次同一批文件的 sha，两批逐文件相等。
- **下游角色**：`p21-gate-reviewer`｜未参与写卡与实现｜在 `verdict.md` 写接受/不接受与理由。
- **判据时点**：T001 完成后、Phase 审查前；不得晚于 P4 读本包字节之前。

### 验收 2：AC-P1-002 抽三条能力复跑，每条有回执

- **怎么验**：`p21-capability-reader`（未参与写能力表与实现的独立读者）在 T002 完成后，按 `quality/evidence/research/planning-current-capability.md` 的三行命令逐条复跑，点开每行 `receipt_ref`，把命令、退出码、读数与回执路径抄进记录。
- **测试数据从哪来**：表里的三条真实命令与真实根来自 `quality/evidence/research/planning-current-capability.md`；回执在 `quality/tests/`；夹具不需要合成。
- **怎样算通过**：三条命令复跑退出码与表一致、回执可点开、回执 argv 与表里的命令一致；读者把表与一条回执复制到副本、删掉副本里的回执文件后，该行必须改判「未验证」；真实表与回执的 sha256 不变；下游 `p21-gate-reviewer` 接受 `replay.md`。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-P1-002/`（`replay.md` 在这个目录；三份回执在 `quality/tests/`）。
- **谁判**：`p21-gate-reviewer`，读 `quality/evidence/build-code/P21/acceptance/AC-P1-002/replay.md` 与三份回执。
- **什么条件停手**：某条命令复跑非零 → 停该行，回 T002 写真实退出码与 owner；回执打不开 → 停该行，记 `unavailable`；读数与表不一致 → 回 T002 改表，不改命令凑数。
- **证明哪几条需求**：R-02、AC-P1-002。
- **真走一步**：读者只拿这张表与真实根，真跑第一条命令，说出首读的列名、首跑的命令、期望退出码与读数，以及他停在哪一句；原答落 `replay.md`。
- **回放钉 sha**：读者对 `quality/evidence/research/planning-current-capability.md` 与三份回执逐个算 sha256 并记录；交付时同批重算，逐文件相等。
- **下游角色**：`p21-gate-reviewer`｜未参与写表与实现｜接受/不接受与理由。
- **判据时点**：T002 完成后、Phase 审查前。

### 验收 3：AC-P1-003 独立执行者跑通最小一步并留回执

- **怎么验**：`p21-independent-runner`（未参与写方案与实现、由主会话或 T003 执行者指定的独立执行者）在 T003 完成后，用自己的上下文按 `quality/evidence/verify/planning-minimal-chain.md` 的命令跑一次，读者 `p21-gate-reviewer` 从记录与回执指认执行者是否独立。
- **测试数据从哪来**：记录里的真实输入与命令来自 `quality/evidence/verify/planning-minimal-chain.md`；回执在 `quality/tests/`；不需要合成数据。
- **怎样算通过**：记录由独立执行者本人写，含执行者标识、独立性依据、真实输入、命令、回执、退出码、目标效果七件，并附独立执行上下文的身份/会话原件与回执的对应关系；回执 argv 与命令一致；`p21-gate-reviewer` 能指出「执行者不是作者」并接受；没有身份原件或记录缺环境，必须写 `incomplete`＋owner＋恢复条件，不得写通过。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-P1-003/`（`readback.md` 在这个目录；独立回执在 `quality/tests/`）。
- **谁判**：`p21-gate-reviewer`，读 `readback.md` 与独立回执。
- **什么条件停手**：回执来自作者本人或同一上下文 → 停本 AC，回 T003 换独立执行者；记录缺执行者或独立性 → 回 T003 补；回执非零却写「跑通」→ 按假绿停。
- **证明哪几条需求**：R-03、AC-P1-003。
- **真走一步**：独立执行者只拿记录里的命令与真实根，真跑一次，说出首读的记录字段、首跑命令、期望退出码与目标效果，以及他停在哪一句；原答落 `readback.md`。
- **回放钉 sha**：读者对 `quality/evidence/verify/planning-minimal-chain.md` 与回执逐个算 sha256；交付时同批重算，逐文件相等。
- **下游角色**：`p21-gate-reviewer`｜未参与写作与实现｜接受/不接受与理由。
- **判据时点**：T003 完成后、方向定稿前、Phase 审查前。

### 验收 4：AC-P1-004 到期未验假设退出承诺

- **怎么验**：`p21-planning-reader`（未参与写卡与实现的独立读者）在 T004 完成后，只拿 `quality/evidence/research/planning-assumptions.md` 与 `flows/planning/SKILL.md` 第 4 步入口句，按最晚关闭步骤核每行，指出哪条到期未验、被标「已退出」、owner 是谁。
- **测试数据从哪来**：假设表 `quality/evidence/research/planning-assumptions.md`；第 4 步入口句在 `flows/planning/SKILL.md`；到期样例由 T004 写入，不合成第二份。
- **怎样算通过**：读者指出至少一条「最晚关闭步骤已到（步骤号＝真实规划第 3 步）、仍未验」的假设被标「已退出」并写 owner，并说出撤回的那条承诺；六列齐与 `到期处置` 段只作前置——缺列即停，齐不单独算通过；下游 `p21-gate-reviewer` 接受。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-P1-004/`（`readback.md` 在这个目录）。
- **谁判**：`p21-gate-reviewer`，读 `readback.md` 与假设表。
- **什么条件停手**：假设表缺列 → 停本 AC，回 T004 补列；到期项仍挂在方向里 → 回 T004 标退出；读者只能复述表头、说不出具体到期项 → 按没写算，停。
- **证明哪几条需求**：R-04、AC-P1-004。
- **真走一步**：读者只拿假设表与第 4 步入口句，真走出「找到期项→标退出」这一步，说出首读的列、首查的假设行、期望的退出标记，以及他停在哪一句；原答落 `readback.md`。
- **回放钉 sha**：读者对 `quality/evidence/research/planning-assumptions.md` 与 `flows/planning/SKILL.md` 逐个算 sha256；交付时同批重算，逐文件相等。
- **下游角色**：`p21-gate-reviewer`｜未参与写卡与实现｜接受/不接受与理由。
- **判据时点**：T004 完成后、Phase 审查前。

### 验收 5：AC-P1-005 历史坏样本至少推翻一条「已具备」

- **怎么验**：`p21-replay-reader`（未参与写卡与实现的独立读者）在 T004 完成后，拿 `quality/evidence/research/planning-history-faults.md`、`planning-history-replay.md` 与 T002 的能力表，复算一条旧推断，并核对「删掉一条关键调用原件后方向是否还敢宣称成立」。
- **测试数据从哪来**：旧推断来自 `quality/evidence/research/2026-12-12-001-requirements-research.md#L89`（派发校验 644 行、生产代码调用 0 处、测试内有引用；展示件 `#L34` 同句）与归档 `baseline-readout.json`；本次原输出来自 T002 的回执；删除动作只在副本上做，原件保留。F1/F6 只作口径辅助，不作「已具备被推翻」的来源。
- **怎样算通过**：故障表至少一条「已具备」被改写「被推翻」并给现值；副本里删掉该能力依赖的回执文件（不是只删表里的引用）后，重读方向不再宣称该条件成立；读者能说出被推翻的推断、旧值、新值；下游 `p21-gate-reviewer` 接受。
- **证据是哪一份**：`quality/evidence/build-code/P21/acceptance/AC-P1-005/`（`replay.md` 在这个目录）。
- **谁判**：`p21-gate-reviewer`，读 `p21-replay-reader` 独立写的 `replay.md` 与故障表；`replay.md` 的写者不是 T004。
- **什么条件停手**：回放后「已具备」条数不变 → 停本 AC，回 T004 写「未推翻」＋owner，不硬凑；删回执后方向仍宣称成立 → 按假绿停；旧原件被改写 → 停并保留失败原件。
- **证明哪几条需求**：R-05、AC-P1-005。
- **真走一步**：读者只拿故障表、回放记录与副本，真做一次「删回执→重读方向」，说出首读的旧推断、首删的回执、期望的改判结果，以及他停在哪一句；原答落 `replay.md`。
- **回放钉 sha**：读者对 `quality/evidence/research/planning-history-faults.md`、`planning-history-replay.md` 与副本逐个算 sha256；原件与副本分列；交付时同批重算，逐文件相等。
- **下游角色**：`p21-gate-reviewer`｜未参与写卡与实现｜接受/不接受与理由。
- **判据时点**：T004 完成后、方向确认前、Phase 审查前。

## 怎么验证？

- **测试面**：方法／结构面（`flows/planning/` 两文件）＋证据面（三份表、独立链、回放）＋读者复读面（五个 AC）。不跑全量测试；只跑声明的 `gate_cmd` 与三条能力命令。
- **RED/GREEN 表**：

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 三张表声明齐、缺表能点名 | T001 | RED | `node -e "…声明断言…"` 与 `1` | ORACLE-P21-THREE-TABLES 与 `.../AC-P1-001/declaration-check.output` |
| 同上 | T001 | GREEN | 同命令与 `0` | ORACLE-P21-THREE-TABLES 与同一路径第二次输出 |
| 三条能力有回执、删回执能改判（结构检查恒 0，不作判据；判据看负控） | T002 | GREEN | 三条能力命令（退出码 0）＋`node tools/cli/check-phase-acceptance.mjs --phase=…` 与 `0` | ORACLE-P21-CAPABILITY-RECEIPT 与 `.../AC-P1-002/replay.md`、`fixture/` 副本负控 |
| 独立链可指认执行者（结构检查恒 0，不作判据；判据看身份原件与负控） | T003 | GREEN | 独立执行者跑同一条命令＋`check-phase-acceptance` 与 `0` | ORACLE-P21-INDEPENDENT-CHAIN 与 `.../AC-P1-003/readback.md`、作者自跑负控 |
| 到期假设退出、坏样本推翻一条（结构检查恒 0，不作判据；判据看真实步骤号与独立回放） | T004 | GREEN | `check-phase-acceptance` 与 `0` | ORACLE-P21-ASSUMPTION-EXPIRY、ORACLE-P21-BAD-SAMPLE 与 `.../AC-P1-004/readback.md`、`.../AC-P1-005/replay.md` |

- **覆盖上限**：本 Phase 只证规划调研出口、三条抽样能力、一次独立最小链、一张假设表与一条坏样本；不证全仓能力、线上并发、所有规划任务、所有历史故障。
- **显式不覆盖**：第 2 步四行展示（R12）、第 5 步确认（R13）、checker 的内容判据（P4/P9）、decision-log 模板（P2）、业务链真实并发（unknown）。R01 的「用户在方向确认前拿三张表拍板」这一时点，本卡只把三张表放到第 3 步出口（第 4/5 步之前）；真实规划任务的第 5 步方向确认由 P4 的确认门承接，owner＝P4，本卡不把 P4 的门算进自己的 AC。
- **失败了怎么办**：T001 声明断言非零 → 回 T001 改声明；T002 命令非零 → 停该行写退出码与 owner；T003 无独立执行者 → 记 `incomplete`＋owner，不阻塞其它任务；T004 无推翻 → 写「未推翻」＋owner，不硬凑。
- **风险**：[可证伪的风险] T003 找不到独立执行者；触发条件＝主会话在 Phase 验收前未指定；影响＝R03 永远待证；缓解＝在 T001/T002 完成后就发起指定，不等 T004。
- **影响**：最坏后果是 R03 记 `incomplete`，P1 包的验收不能全绿；这是诚实状态，不是失败。
- **缓解**：把独立执行者的指定写进 T003 的前置；T003 与 T004 在 T002 之后可并行，不因等待阻塞假设表与坏样本。
- **回滚**：原 writer 只撤回 `flows/planning/` 两文件的本次 hunk，保留证据文件与回执；基准＝`55dc65c1` 的 `steps.json` sha256（就绪表已记）；最小可撤单元＝T001 的两文件改动；回滚时限＝10 分钟内完成并重跑声明断言；不可逆步骤＝无（仓库内文件新增/修改可逆）；预演结论＝档 A 走查（按基准字节逐行还原）；跨文件接缝＝SKILL 出口段与 steps.json 声明必须同撤，否则章节名与声明不一致；独立读者＝未写本卡、未做本卡改动的 P21 审查者。
- **持久状态恢复五问**：本 Phase 不写数据库、不迁移、不删持久数据；只新增任务证据文件与 `quality/tests/` 回执，均为可重建的原始证据。谁拥有写入：T002/T003/T004 执行者与捕获入口；旧数据保持：归档旧读数只读、不覆盖；失败信号：声明断言非零或回执打不开；恢复服务：按基准字节还原 `flows/planning/` 两文件，证据保留；证实回到可用状态：重跑声明断言 RED/GREEN 与 `check-phase-acceptance`。
- **补救与交接**：无法回滚时由本 Phase 原 writer 修 T001 两文件，输入是基准 sha256 与当前字节；承接人＝`p21-phase-writer`（本 Phase 执行父代理）；截止＝Phase 审查前。
- **触发条件**：声明断言在改动后仍非零、或缺表夹具仍被放行，触发回滚/回修。
- **预演失败**：① 假设 T001 改完声明断言仍报「缺表声明」——谁：`p21-phase-writer`；何时：T001 完成后、T002 开工前；看到什么：`declaration-check.output` 仍为 RED 且输出点名同一条。② 假设 T003 的回执被读者判为作者自跑——谁：`p21-gate-reviewer`；何时：Phase 审查时；看到什么：`readback.md` 里执行者与作者同名或同一上下文。③ 假设 T004 回放后「已具备」条数不变——谁：`p21-gate-reviewer`；何时：AC-P1-005 判定时；看到什么：故障表无「被推翻」行、回放记录仍写「结论一致」。

## 下一消费者拿什么继续？

- **下游**：先主会话拿三份表、独立回执、回放记录与两路审查原件，并入 P1 规格增量与索引行；后 P4 在同一 `flows/planning/SKILL.md` 加第 2 步四行展示前，先读本包当前字节与 `steps.json` 声明。下游读取：`quality/evidence/research/planning-current-capability.md`、`planning-assumptions.md`、`planning-history-faults.md`、`quality/evidence/verify/planning-minimal-chain.md`。
- **残余/未闭环**：R03 若找不到独立执行者，保持 `incomplete`＋owner（主会话/本 Phase 执行者），下一消费者是主会话；R01 的出口位置字面差保留在 `P1-clarify.md`，owner＝主会话；G1 与 P21 的 spec 增量已并入（`### P21 能力可证`＋`AC-P1-001…005`），本卡机器字段的全局规格指向 spec 本体，不再指 converge 或 G1 锚点。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P21 能力可证` 节的 `FR-PROOF-001…005` 与 Appendix A（续）的 `AC-P1-001…005`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `workflows/make-decision/flows/planning/SKILL.md`；`workflows/make-decision/flows/planning/steps.json`；`quality/evidence/research/planning-current-capability.md`；`quality/evidence/research/planning-assumptions.md`；`quality/evidence/research/planning-history-faults.md`；`quality/evidence/research/planning-history-replay.md`；`quality/evidence/verify/planning-minimal-chain.md`；`quality/tests/`（捕获生成物）
- **依赖**: none
- **消费者**: 主会话（P1 收口与 spec 并入）＋P24（同 SKILL 后写者）
- **gate_cmd**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P21-capability-proof.md`
- **oracle**: ORACLE-P21-THREE-TABLES；断言位置=`人读协议＋p21-gate-reviewer`；另三个任务级判定器 ORACLE-P21-CAPABILITY-RECEIPT、ORACLE-P21-INDEPENDENT-CHAIN、ORACLE-P21-ASSUMPTION-EXPIRY、ORACLE-P21-BAD-SAMPLE 都在本卡内可 grep 到
- **evidence_path**: planned: quality/evidence/build-code/P21/acceptance/index.json
- **STOP**: 声明断言仍非零、缺表夹具被放行、回执打不开、找不到独立执行者、回放后无一条被推翻——分别停 T001/T001/T002/T003/T004，找本 Phase 原 writer 或主会话，按「失败了怎么办」修。
- **覆盖 AC**: AC-P1-001、AC-P1-002、AC-P1-003、AC-P1-004、AC-P1-005
- **Done**: 前置（不作完成条件）：`gate_cmd` 退 0，五条 AC 的 `### 验收` 小节六件在场。完成条件：AC-P1-001 检查器夹具正负两次 + 读者点名缺件并停住；AC-P1-002 三条能力复跑回执可点、副本删回执能改判；AC-P1-003 独立执行者本人写的记录 + 身份原件；AC-P1-004 到期项锚真实步骤号并退出；AC-P1-005 独立回放至少一条被推翻且副本删回执后不再宣称成立；五条各自有独立判者 `verdict` 或 `incomplete`＋owner。真实规划任务未跑只记 `unverified` 行，不阻塞；未执行记 `incomplete`，不写 pass。

## 派发预算

- **各次派发做什么**：写卡阶段由本实例完成调研、发散、收敛与写卡，自派同源审查一份与异源 bundle 一次；执行阶段由 build-code 派一个开发父代理，开发者自派独立审查与独立测试各一个，测试只读跑三条能力命令与五条读者复读。
- **哪一段与谁并行**：T001 → T002 →（T003 ∥ T004）；T003 与 T004 都依赖 T002 的能力表与回执，不得在 T002 之前启动；T003 的独立执行者指定不等 T004；P4/P5/P16/P20 不得与本 Phase 并行写 `flows/planning/` 两文件；它们开工前重读本包当前字节，按内核 R2 串行。
- **超过预算写理由**：本卡没有额外派发；若 T003 需要第二个独立执行者，写理由与代价（多一个上下文，换 R03 可判）。
- **审查轮次**：本 Phase 的规格增量审查一次、Phase 首卡回读一次、执行阶段独立审查一次；不按任务加审。
- **七步流程指针**：`workflows/build-code/SKILL.md#Phase-三角色与七步顺序`（1–7 步）。
- **回读不属于派发预算**：首卡回读按 `skills/phase-maker/SKILL.md#回读契约` 单列。

## 补充材料

N/A — 推导、原始输出与被否方案都在证据根 `quality/evidence/converge/P1/` 与 `quality/evidence/research/`，本卡不复制。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P1-001**：pass；独立重判 pass；原判 fail 保留（证据：`quality/evidence/build-code/P21/acceptance/AC-P1-001/verdict-rejudge.md`）
- **AC-P1-002**：pass；2026-12-15 在终版能力表上补了负控 `AC-P1-002/negative-final.md`（`fixture-final/`，补充旧 fixture）（证据：`quality/evidence/build-code/P21/acceptance/AC-P1-002/verdict.md`）
- **AC-P1-003**：pass（证据：`quality/evidence/build-code/P21/acceptance/AC-P1-003/verdict.md`）
- **AC-P1-004**：pass；独立重判 pass；原判 incomplete 保留（2026-12-15 二轮 readback 绑 `371f9c67…` / `685cd20f…`）（证据：`quality/evidence/build-code/P21/acceptance/AC-P1-004/verdict-rejudge.md`）
- **AC-P1-005**：pass；独立重判 pass；原判 incomplete 保留（2026-12-15 二轮 replay 绑 `34d251ad…` / 故障表 `c2b8de10…`；AC 索引 `cade9c6d…`）（证据：`quality/evidence/build-code/P21/acceptance/AC-P1-005/verdict-rejudge.md`）
