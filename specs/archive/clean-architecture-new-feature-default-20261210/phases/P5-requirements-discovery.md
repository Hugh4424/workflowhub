# Phase P5 — make-decision 需求发现与需求交接包

本文件写给本 Phase 的实施者、独立审查者与下游 make-decision／task-breakdown 执行者；
读完要能说清先改哪个文件、先写哪条断言、在哪些输入上必须停、缺件找谁恢复。

## 为什么现在做，依据是什么？

这条 Phase 解决「拿到几句话或一张任务卡就进 task-breakdown，原始需求被漏掉」。
上一轮 T004 只拿任务卡的「主承接需求 13」当分母，20 条父需求只接了 1 条，
模块三层、文档、索引、查询与更新全部丢失；make-decision 本身没有需求发现步骤。

- **结果**：make-decision 第 1 步出口多一道闸，按来源清单、调研、歧义、只问用户、确认范围、交接包草案、独立分母七个发现动作走；task-breakdown 第 0 条做第八个动作（比对），同时读交接包与独立分母，S1–S8 任一命中就停；第 1 条逐项核报告 17 行与根因账；交接包正文 ≤200 行，必需回读 ≤20 个文件/80KB；闸的方法写在阶段主文件，四路线共用 task-breakdown 第 0 条这个强制点，轻档简写不免做。
- **非目标**：不改 15 步身份与编号；不改四份 flow 的 steps.json；不改 `tools/cli/check-stage-steps.mjs`；不新建检查器、公共命令、第二套需求账或进度对象；不改 `spec.md`、`phases/index.md`、`decision-log.md`；不动 P1–P4 文件。
- **与其它 Phase 的区别**：P1–P4 交代码结构、模块文档、材料准备与宿主接线；P5 只交流程方法与步骤证据，不写业务代码。
- **依据**：
  - 用户原话：`quality/evidence/decision-log-refs/talk/2026-12-10-t004-add-requirements-discovery-package.md:5-6`。
  - R-14 四件：`quality/evidence/breakdown/2026-12-10-t004/00-intent.md:50-55`。
  - 拆包 v6 §2/§6/§7/§8/§12/§17/§18/§19：`quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:14-18,36-53,76-79,99-105`。
  - 方向审 P5 发现 F6/F7/F14/F18/F22：`quality/reviews/2026-12-10-025-make-decision-direction.json`；处置：`quality/reviews/2026-12-10-t004-direction-review-v4-disposition.md:15-16,23-24,27,31`。
  - 上一轮根因：`quality/evidence/breakdown/2026-12-10-t004/03-root-cause.md:4`。
  - 报告覆盖：`quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md:7-31`。
  - 用户范围与 5 包：`quality/evidence/decision-log-refs/talk/2026-12-10-t004-scope-a-5packages.md:6-24`。
  - 规格增量：`quality/evidence/spec-maker/P5-req/spec-delta-P5.md`。

## 本 Phase 服务哪些需求与意图？

本卡对应索引 P5；当前 `decision-log.md` 仍是旧 4 包编号，本包对应其「包 4」，
来源锚写 `decision-log.md#p4`。主会话重写后同一内容迁到包 5，本卡不另造第二份。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包4-行1 | make-decision 在 task-breakdown 之前没有专门的需求发现与发散步骤；只拿用户最近几句话或一张任务卡就开始拆包，漏掉原始需求、调研结论和已做决定，最后只剩少数几条。 | `decision-log.md#p4`；`00-intent.md:50-55` | 拆包前先找全再翻译；闸在第 1 步出口，不是又加一句口号。 | make-decision 执行者｜第 1 步收口前｜`quality/evidence/requirements/` 与当前 decision-log｜看到闸节、七个动作与缺口清单｜不做 P1–P4 | 本卡任务 1 的验收 1 |
| 包4-行2 | task-breakdown 之前先做需求发现与发散：找全来源，列全歧义，能查的先查，只有用户能答的再问；产出交接包，包含原话、调研结论、决定、需求全集/意图/范围/影响/排除/覆盖差集。 | `decision-log.md#p4`；`00-intent.md:50-55` | 交接包是硬产物；另一个人独立建分母；少一条来源、删一条意图、等数量替换、分母缺失都停。 | task-breakdown 执行者｜第 0 条开工前｜`<task>-requirements-handoff.md` 与 `<task>-denominator.md`｜看到 S1–S8 停或放行｜不做意图翻译 | 本卡任务 2 的验收 2 |
| 包4-行3 | 以为「读了 PRD/任务卡=找全需求」；其实卡是规划产物，原始需求在用户原话、旧决策、前置任务、代码和外部实践里。以为「意图翻译=需求发现」；其实先要找全、发散、调研、问清，再翻译。 | `decision-log.md#p4`；`00-intent.md:50-55` | 任务卡不是分母；分母从来源原件独立枚举；覆盖逐条核，不核数量。 | 复核者｜覆盖检查时｜覆盖表与 `00c-all-requirements.md` 的 45 条分母｜看到 20 父需求＋24 CARD＋R-14 的差集｜不拿卡当分母 | 本卡任务 3 的验收 3 |
| 包4-行4 | 在 make-decision 第 1 步与第 2 步之间加需求发现与发散闸；task-breakdown 第 0 条只读交接包，第 1 条加「是否覆盖全部原始意图/调研结论/决定/影响范围」；不新建第二套需求账。 | `decision-log.md#p4`；`00-intent.md:50-55` | 用第 1 步出口闸与既有步骤证据落闸；第 0/1 条接双输入；不重编号、不造新控制面。 | 用户与主会话｜范围确认后｜交接包首页一页展示｜看到原始需求/意图/覆盖/未覆盖/下一步｜不新造需求账 | 本卡任务 3 的验收 3 |

## 设计必须逐条有源（唯一判据）

- **已有什么**：`workflows/make-decision/SKILL.md` 15 步，第 2 步已内含 task-breakdown 第 0 条翻译；`skills/task-breakdown/SKILL.md` 第 0/1 条；`tools/cli/check-stage-steps.mjs` 的步骤完成证据读取；报告覆盖表 17 行；上一轮根因账。
- **缺什么**：
  - `grep -c '需求发现\|交接包\|独立分母' workflows/make-decision/SKILL.md` = 0。
  - 第 0 条只写「拿到全部原始需求后」，没有交接包与分母（`skills/task-breakdown/SKILL.md:34-47`）。
  - 第 1 条八格没有覆盖行（`:81-87`）。
  - 上一轮分母只接 1/20 条父需求。
- **为什么不能复用**：现有步骤没有需求发现闸；现有第 0 条只从原始需求出发，没有第二份独立分母；现有覆盖表没有接到 step 证据。

无源增量自查：

| 本 Phase 产出 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `#requirements-discovery-gate` 节 | 包4-行1、行4；FR-REQ-001 | 删掉后第 1 步仍可空过，交接包可不存在 | 保留 |
| 第 1 步新完成证据 | 包4-行1；FR-REQ-001 | 删掉后步骤检查器看不到该节 | 保留 |
| 第 2 步开工前双输入核对 | 包4-行2；FR-REQ-002 | 删掉后翻译可先发生 | 保留 |
| task-breakdown 第 0 条 S1–S8 | 包4-行2；FR-REQ-002 | 删掉后少一条来源仍「差集为空」 | 保留 |
| 第 1 条覆盖行 | 包4-行3、行4；FR-REQ-003 | 删掉后只写八格即可过，报告与根因账无人核 | 保留 |
| 一页展示与读者复读 | 包4-行4；FR-REQ-003 | 删掉后用户看不到覆盖与未覆盖 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：make-decision 第 1 步出口与 task-breakdown 第 0/1 条接上同一道需求发现闸；交接包与独立分母两份原件，S1–S8 停点（S1 等数量替换、S2 删来源、S3 删同源意图、S4 分母缺失/不可读、S5 包与分母同源、S6 版本过期、S7 预算超限、S8 内容类/报告行/根因账无有效依据），200 行/20 文件/80KB 预算，报告 17 行与根因账逐项核，一页展示可被独立读者复读。对应原问题/FR：包4-行1 至行4；FR-REQ-001/002/003。
- **非目标**：不改 15 步编号；不改四份 flow；不新增检查器；不改共享 spec/index/decision-log；不重做 P1–P4。
- **改动前**：make-decision 没有需求发现节；task-breakdown 第 0 条没有双输入；第 1 条没有覆盖行；上一轮 20 条父需求只接 1 条。
- **改动后**：复杂路线在第 1 步出口走闸；四路线的共同强制点是 task-breakdown 第 0 条，普通/小改动/规划的步骤表不在本包写集，不声称其第 1 步有同一证据；第 2 步开工先核包与分母；S1–S8 任一命中停；报告 17 行与根因账逐项有处置；用户能看到一页覆盖与下一步。
- **与相邻 Phase 的边界**：上游无依赖；下游是所有后续 make-decision 任务，以及 P11 的独立文件审。
- **主要风险**：历史任务重跑步骤检查时缺新节被记未完成。两条替代走法：① 只对新任务生效，旧任务不追溯（代价：检查器要能按任务起始时间区分，或人工标不适用；本卡选 ①，代价是维护者要列旧任务清单）；② 所有旧任务回填一节（代价：改旧字节，违背只追加，且旧任务本来没做过发现）。选 ①，因为 ② 会把没做过的事写成做过。
  Phase 级另有两个被否方案：新增独立步骤（要把 15 步重编号，破翻译步合同，还要改检查器）；只加文档义务（没有停点，P-002）。本卡选第 1 步出口闸，代价是第 1 步变长、机器强制只到章节存在。
- **下一步**：T001 先落闸与证据，T002 接第 0 条，T003 接第 1 条与覆盖/展示；完成后交 P11 与后续任务。
- **动手前必读**：见「开始前读什么？」表。
- **未决事实**：
  - `decision-log.md` 仍是旧 4 包编号（owner 主会话，重写后迁包 5；不挡实现）。
  - 历史任务迁移口径（owner 主会话，最晚实施提交前给旧任务清单；未给则 Done 的旧任务只读回执记 incomplete 与 owner，不冒充通过）。
  - `tests/contract/make-decision-flow.test.mjs` 基线已红（23 failed，主因 `required_evidence` 键）；owner P6/T015–T017 维护者，不是本包引入。
  - 异源审查可用性（owner 本实例，已实测 available）。

### 开工就绪表

命令由写卡人本机真跑，原始输出在 `quality/evidence/spec-maker/P5-req/06-readiness.txt`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 机器 | 计划作者 |
| `node --version` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 机器 | 计划作者 |
| `wc -l workflows/make-decision/steps.json` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 人（计划作者复核） | 计划作者 |
| `wc -l skills/task-breakdown/SKILL.md` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 人（计划作者复核） | 计划作者 |
| `grep -c -e 需求发现 -e 交接包 -e 独立分母 workflows/make-decision/SKILL.md` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 人（计划作者复核） | 计划作者 |
| `grep -c 'outline-hypothesis-talk' workflows/make-decision/steps.json` | 0 | quality/evidence/spec-maker/P5-req/06-readiness.txt | 人（计划作者复核） | 计划作者 |

数字的前提是基线 `07b2edcf` 与 Node v24.14.0 的本机环境。
## 这一 Phase 给谁用，什么时候用？

> `p5-make-decision-runner`｜每次 make-decision 第 1 步准备收口时｜拿 `quality/evidence/requirements/` 的来源原件与当前 `decision-log.md`｜看到闸节、七个动作、S1–S8 与一页展示｜不做 P1–P4 的代码与文档

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `workflows/make-decision/SKILL.md:223-314` | 第 1、2 步现状与出口写法 | 写卡前 |
| `workflows/make-decision/steps.json` | 第 1 步证据与第 2 步翻译步合同 | 写卡前 |
| `skills/task-breakdown/SKILL.md:34-87` | 第 0/1 条现状与插入位置 | 写卡前 |
| `tests/contract/make-decision-flow.test.mjs:21-150` | 冻结的 15 步身份与 `syncEvidence[1]` | 写卡前 |
| `tools/cli/check-stage-steps.mjs:1597-1603,2635-2700` | 翻译步固定第 2 步、完成证据读取 | 写卡前 |
| `quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md:7-31` | 17 行覆盖表 | 写卡前 |
| `quality/evidence/breakdown/2026-12-10-t004/03-root-cause.md:4-18` | 上一轮根因账 | 写卡前 |
| `quality/evidence/spec-maker/P5-req/spec-delta-P5.md` | FR/AC 与 S1–S8 正本 | 开工前 |
| `specs/Principles/README.md` 的 P-002 | 闸必须有执行时强制点 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：
  - `tests/contract/requirements-discovery-gate.test.mjs`：T001 的 `ORACLE-REQ-001`。唯一 writer：T001；消费者：T001 验收。
  - `tests/contract/task-breakdown-requirements-handoff.test.mjs`：T002 的 `ORACLE-REQ-002`。唯一 writer：T002。
  - `tests/contract/requirements-coverage-page.test.mjs`：T003 的 `ORACLE-REQ-003`。唯一 writer：T003。
- **修改**：
  - `workflows/make-decision/SKILL.md`：T001 插入 `#requirements-discovery-gate` 节；T003 在该节补报告 17 行与一页展示。T001 先写，T003 开工前重读 T001 当前字节。
  - `workflows/make-decision/steps.json`：T001 改第 1 步 `observable_result`、新增完成证据 `decision-log.md#需求发现与交接`；改第 2 步开工前文字。唯一 writer：T001。
  - `skills/task-breakdown/SKILL.md`：T002 改第 0 条；T003 改第 1 条。T002 先写，T003 开工前重读 T002 当前字节。
  - `tests/contract/make-decision-flow.test.mjs`：T001 更新 `syncEvidence[1]` 并留 TCR；只加新证据，不放宽旧断言。
- **禁止改动**：`specs/clean-architecture-new-feature-default-20261210/spec.md`、同目录 `phases/index.md`、`decision-log.md`（主会话唯一写主）；`workflows/make-decision/flows/*/steps.json`（四份 flow 不在写集）；`tools/cli/check-stage-steps.mjs`（不改检查器）；P1–P4 的 Phase 卡与证据。
- **读集**：本卡「开始前读什么？」全部行。
- **定序写主**：T001 → T002 → T003 串行；共写 `SKILL.md` 与 `task-breakdown/SKILL.md` 时后写者先重读前写者字节。
- **接口符号清单**：`#requirements-discovery-gate` 节、`decision-log.md#需求发现与交接` 证据、S1–S8 停点编号、三份原件头字段（`producer_id`、`read_packet_conclusions`、`status`、`intent_scheme_version`）。
- **合并责任**：T003 负责三处文字与三份测试的一致性；冲突回 T001/T002；失败换新执行者重做。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：第 1 步出口闸与步骤证据

为什么做：make-decision 第 1 步现在只记「级别与路线」就能过，交接包可以不存在；
上一轮 20 条父需求只接 1 条（`00c` 45 行分母 vs 旧 4 条派生），对应 R-14、FR-REQ-001、AC-REQ-001。
谁在什么时候用：`p5-make-decision-runner`｜第 1 步收口前｜拿来源原件与当前 decision-log｜看到闸节与缺口清单｜不改 task-breakdown。
交付什么：`workflows/make-decision/SKILL.md` 多出 `#requirements-discovery-gate` 节与七个动作表；
`steps.json` 第 1 步出口条件与完成证据、第 2 步开工前双输入文字；一条新测试与一条冻结测试的 TCR。
失败信号：第 1 步仍可空过、步骤身份改变、或第 2 步不核包与分母。
不做什么：不重编号、不改四份 flow、不改检查器、不写 task-breakdown、不改共享 spec/index/decision-log。
前置：无更早 Task；真实输入是当前 SKILL/steps 与 R-14 四件。
怎么做：先创建 `tests/contract/requirements-discovery-gate.test.mjs` 并写 `ORACLE-REQ-001` 断言（文件不存在时 vitest 报 No test files found，属 setup 失败不算 RED）；再在 SKILL 的「方法」内、第 1 步之后用 `###` 级标题插入 `#requirements-discovery-gate`，不能写成 `##`（会切断冻结测试的「方法」段）；按 `spec-delta-P5.md` 的动作表写七个发现动作，第 8 行指向 task-breakdown 第 0 条；
在第 1 步 `observable_result` 原有句末追加「出口另见 `#requirements-discovery-gate`」，保留原有 `判定消费：…原件：…` 作为第一条匹配；再加完成证据 `decision-log.md#需求发现与交接`（该节由 make-decision 执行者在目标任务的 decision-log 运行时写；本 Phase 不改当前 decision-log，测试只断言 `steps.json` 有该证据条目，不断言运行时文件存在）；
在第 2 步 `observable_result` 原有文字前追加「先读包与分母、核版本、S1–S8 停」，保留原「大纲前真实提问与等待」文字。
怎么验收：本卡验收 1；门禁命令见下。
证据：`quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-001/`。
下游（含何时停）：T002、T003 取同一节与 S1–S8；出现步骤身份或编号变化时停手，回本卡作者。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-14（用户原话「绝对不能在我给了几句话原始需求之后就开始task-breakdown」）；FR-REQ-001；AC-REQ-001；`00-intent.md:50-55`；拆包 v6 §7/§8/§12/§17。
- **输入**: `quality/evidence/spec-maker/P5-req/spec-delta-P5.md`；`workflows/make-decision/SKILL.md` 第 1/2 步；`workflows/make-decision/steps.json`；`tests/contract/make-decision-flow.test.mjs`。
- **文件 / 符号**: 符号：`#requirements-discovery-gate`、`decision-log.md#需求发现与交接`；`workflows/make-decision/SKILL.md` 新增该节；`steps.json` 第 1 步 `observable_result` 与 `completion_evidence`、第 2 步 `observable_result`；新增 `tests/contract/requirements-discovery-gate.test.mjs`；改 `tests/contract/make-decision-flow.test.mjs` 的 `syncEvidence[1]`。
- **动作**: 先写测试断言 `ORACLE-REQ-001` 看到红；再插闸节并改步骤表；最后更新冻结证据并跑同一命令到绿。开发范围只到这三处文字与两份测试。
- **使用场景**: `p5-make-decision-runner`｜第 1 步收口前｜`quality/evidence/requirements/` 与 `decision-log.md`｜看到七个动作、五个检查点与缺口清单｜不改 task-breakdown。
- **输出 / 失败**: 输出＝闸节可读、第 1 步有两条完成证据、第 2 步先核双输入；失败＝步骤身份变更、章节空过、缺适用来源不报、轻档免闸。
- **边界 / 禁止改动**: 不改 `tools/cli/check-stage-steps.mjs`、四份 flow steps、`spec.md`、`index.md`、`decision-log.md`、P1–P4；理由是同批改动会破翻译步合同与共享写主。
- **依赖**: 无。
- **测试层级 / 技能**: 合同测试；`vitest`；断言文本与 JSON 结构，不跑真实 agent。
- **场景 / 夹具或服务**: fixture 任务根临时目录；正常＝包＋分母＋章节齐；反向＝缺适用来源、范围未确认、章节存在但包缺失、轻档空壳；`finally` 清理临时目录。
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-discovery-gate.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-REQ-001 断言「`SKILL.md` 有 `#requirements-discovery-gate`、第 1 步 completion_evidence 含 `decision-log.md#需求发现与交接`、第 2 步文字含 S1–S8」；在未改的当前字节上失败。
- **GREEN 判定器**: ORACLE-REQ-001 同一断言在改动后通过，另断言 15 步身份未变（直接读 `steps.json`，不依赖已红的冻结测试）、`completion_evidence` 含 `decision-log.md#需求发现与交接`、缺包时第 2 步文字拒入；断言位置=人读协议＋判者角色 id `p5-gate-judge`（实施后同位落到 `tests/contract/requirements-discovery-gate.test.mjs`）
- **证据**: `quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-001/`。
- **覆盖上限**: 只证结构、文字与步骤证据；不证真实用户答复质量、不证真实需求找全。
- **停止 / 恢复**: 若改步骤证据必须动 15 步身份或检查器，停手；回本卡作者改设计，不越界改检查器；保留红测试原文。
- **完成**: 前置（不作完成条件）：门禁命令有真实 RED/GREEN 四件。完成条件（只写效果）：章节与证据读回、缺包拒入的反例、冻结测试不新增失败（基线 23 条 owner P6/T015–T017）、TCR 原件可读。

### 任务 2：task-breakdown 第 0 条双输入与 S1–S8

为什么做：第 0 条现在只从原始需求出发，没有第二份独立分母；少一条来源或意图仍可写「差集为空」。
对应 FR-REQ-002、AC-REQ-002。
谁在什么时候用：`p5-task-breakdown-runner`｜第 0 条开工前｜拿交接包与独立分母｜看到 S1–S8 停或放行｜不做意图翻译。
交付什么：第 0 条多出双输入、生产者独立、版本核对、S1–S8 与四条反例；一条新测试。
失败信号：分母缺失仍翻译、等数量替换通过、同源放行、版本不核。
不做什么：不改第 1 条（T003）、不改流程外文件、不新建检查器。
前置：T001 的闸节与 S1–S8 编号。
怎么做：在第 0 条开头加「先读两份原件、核头字段与版本、S1–S8 任一命中停」，
把「拿到全部原始需求后」改为「两份原件都 active 后」；测试按五组变体断言。
怎么验收：本卡验收 2；门禁命令见下。
证据：`quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-002/`。
下游（含何时停）：T003 与后续 task-breakdown；出现包/分母同源或版本过期时停，回对应 owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-14；FR-REQ-002；AC-REQ-002；拆包 v6 §6/§7/§12；方向审 F6/F14/F18/F22。
- **输入**: T001 的闸节与 S1–S8；`skills/task-breakdown/SKILL.md:34-47`；`spec-delta-P5.md` 的 FR-REQ-002。
- **文件 / 符号**: 符号：第 0 条 S1–S8、`producer_id`；`skills/task-breakdown/SKILL.md` 第 0 条；新增 `tests/contract/task-breakdown-requirements-handoff.test.mjs`。
- **动作**: 先写 `ORACLE-REQ-002` 断言看到红；再改第 0 条；测试覆盖 S1–S8、轻档四组与不同生产者对照组。
- **使用场景**: `p5-task-breakdown-runner`｜第 0 条开工前｜`<task>-requirements-handoff.md` 与 `<task>-denominator.md`｜看到 S 编号与缺口｜不做意图翻译。
- **输出 / 失败**: 输出＝双输入与停点可读、coverage-check 记录形状；失败＝分母缺失仍翻译、同源放行、版本不核、只比条数。
- **边界 / 禁止改动**: 不改第 1 条、不改检查器、不改其它阶段；第 1 条归 T003。
- **依赖**: T001。
- **测试层级 / 技能**: 合同测试；`vitest`；fixture 两份原件与八组变体。
- **场景 / 夹具或服务**: 正常＝不同 producer、版本一致、八类齐；反向＝S1–S8 各一组，轻档 S1–S4 四组；`finally` 清理。
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-REQ-002 断言「第 0 条含两份原件、S1–S8、同源与版本核对」；当前字节失败。
- **GREEN 判定器**: ORACLE-REQ-002 同一断言在改动后通过；八组变体各非零停并点名；不同 producer 对照通过；断言位置=人读协议＋判者角色 id `p5-breakdown-judge`（实施后同位落到 `tests/contract/task-breakdown-requirements-handoff.test.mjs`）
- **证据**: `quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-002/`。
- **覆盖上限**: 只证方法与停点可执行；不证真实任务的需求找全。
- **停止 / 恢复**: 若停点需要新检查器才能执行，停手，回本卡作者改设计；不把测试当生产强制点。
- **完成**: 前置：门禁命令 RED/GREEN 四件。完成条件：八组变体回执、轻档四组、version/同源对照组、coverage-check 形状可读。

### 任务 3：第 1 条覆盖行与报告/一页展示

为什么做：第 1 条只要八格齐就能过，报告 17 行与根因账没人逐项核；用户也看不到覆盖与未覆盖。
对应 FR-REQ-003、AC-REQ-003。
谁在什么时候用：`p5-task-breakdown-runner` 与用户｜第 1 条问题陈述时、交接包完成时｜拿覆盖表与一页展示｜看到 17 行逐项与下一步｜不核数量。
交付什么：第 1 条加覆盖行与逐项表；SKILL 闸节补 17 行规则与一页展示/读者复读；一条新测试。
失败信号：只写「17 行都在」、排除写「后续再说」、读者只能复述标题、81KB 仍交付。
不做什么：不改第 0 条（T002）、不改共享 spec/index/decision-log。
前置：T001、T002。
怎么做：先写 `ORACLE-REQ-003` 断言看到红；再改第 1 条与闸节；测试用全覆盖与有排除两组 fixture、抽 3 行反查、81KB/201 行/21 文件/缺 L28 四组。
怎么验收：本卡验收 3。
证据：`quality/evidence/build-code/P5/acceptance/AC-REQ-003/`。
下游（含何时停）：P11 与后续任务；出现报告行无 ref 或证据打不开时停，回主会话补。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-14；FR-REQ-003；AC-REQ-003；覆盖表 17 行；拆包 v6 §2/§17。
- **输入**: T001 闸节、T002 第 0 条、覆盖表、根因账。
- **文件 / 符号**: 符号：第 1 条覆盖行、一页展示五件；`skills/task-breakdown/SKILL.md` 第 1 条；`workflows/make-decision/SKILL.md` 的闸节；新增 `tests/contract/requirements-coverage-page.test.mjs`。
- **动作**: 先写断言看到红；再改两处文字；测试覆盖 17 行、抽 3 行、读者两 fixture、四组超限/缺行。
- **使用场景**: `p5-task-breakdown-runner` 与 `p5-page-reader`｜交接包完成与第 1 条问题陈述时｜`quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md` 与一页展示｜看到 17 行逐项、未覆盖与下一步｜不核数量。
- **输出 / 失败**: 输出＝覆盖行与逐项表、一页展示规则；失败＝只核数量、排除无 ref、证据空路径、读者只能复述标题。
- **边界 / 禁止改动**: 不改第 0 条、不改共享 spec/index/decision-log、不改 P1–P4。
- **依赖**: T001、T002。
- **测试层级 / 技能**: 合同测试；`vitest`；文本与 fixture 回执。
- **场景 / 夹具或服务**: 全覆盖 fixture、有排除 fixture、缺 L28、81KB、201 行、21 文件；`finally` 清理。
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/requirements-coverage-page.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-REQ-003 断言「第 1 条含 17 行覆盖行、闸节含一页展示与读者两分支」；当前字节失败。
- **GREEN 判定器**: ORACLE-REQ-003 同一断言在改动后通过；四组超限/缺行各停；读者两分支原答可读；断言位置=人读协议＋判者角色 id `p5-coverage-judge`（实施后同位落到 `tests/contract/requirements-coverage-page.test.mjs`）
- **证据**: `quality/evidence/build-code/P5/acceptance/AC-REQ-003/`。
- **覆盖上限**: 只证覆盖与展示规则；不证真实报告结论正确。
- **停止 / 恢复**: 若读者复读需要真实用户到场，停手，改由独立子代理复读并记 owner；不把用户拉来手工验收。
- **完成**: 前置：门禁命令 RED/GREEN 四件。完成条件：17 行回执、抽 3 行反查、读者两分支、四组停点。

## 这一 Phase 怎么验收？

### 验收 1：AC-REQ-001 第 1 步出口闸让空过不再可能

- **怎么验**：开发完成后，由未参与实现与写卡的独立子代理 `p5-gate-judge` 按以下动作真做一次：用 fixture 任务根，分别扮演生产者 A（写交接包草案）与生产者 B（写独立分母），再由第三个执行者运行 task-breakdown 第 0 条。
- **测试数据从哪来**：fixture 在 `quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-001/` 下临时建；来源用 `quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md` 与 `00c-all-requirements.md` 的截取副本，包与分母按 `spec-delta-P5.md` 的八类内容写。
- **怎样算通过**：两份原件头 `producer_id` 不同、`read_packet_conclusions: no`；第 1 步完成证据含 `decision-log.md#需求发现与交接`；章节存在但包删除时第 2 步拒入；缺适用来源、范围未确认、轻档空壳三组各非零停并点名；下游 `p5-task-breakdown-runner` 读回该停点并记录接受。
- **证据是哪一份**：`quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-001/receipt.json`、`consumer-run/` 与三组停点输出。
- **谁判**：未参与实现与写卡的 `p5-gate-judge`。
- **什么条件停手**：第 1 步仍可空过、包与分母同源、或章节存在即放行时停，回 T001 修，修完只复测本条。
- **证明哪几条需求**：R-14、FR-REQ-001、AC-REQ-001。
- **陌生人首步回放**：陌生人只拿本卡与 fixture，说出首读 `#requirements-discovery-gate`、首改 `workflows/make-decision/SKILL.md`、首跑 `npx --no-install vitest run tests/contract/requirements-discovery-gate.test.mjs`、卡在哪一句；原答落 `acceptance/AC-REQ-001/face-1/`。
- **回放钉 sha**：对 `workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`tests/contract/requirements-discovery-gate.test.mjs` 逐文件 `shasum -a 256`，交付时再算一次比对。
- **下游角色**：`p5-task-breakdown-runner`｜与实现者不同上下文｜按第 0 条读回停点并写接受记录 `acceptance/AC-REQ-001/downstream-accept.md`。
- **判据时点**：T001 完成、T002 开工前。
- **现场来源**：本阶段第 1 步闸节与第 1 步完成证据产生。

### 验收 2：AC-REQ-002 四种反例与版本失效都真停

- **怎么验**：开发完成后，独立测试子代理 `p5-breakdown-judge` 用 fixture 两份原件跑 S1–S8 各一组，再在轻档路线重跑 S1–S4 四组；最后改一个来源字节与一个答复字节各跑一次。
- **测试数据从哪来**：fixture 在 `acceptance/AC-REQ-002/` 下；基准包与分母取验收 1 的副本，变体只改一处。
- **怎样算通过**：S1–S8 每组非零停并点名 S 编号与缺哪条/哪版；版本变化后包标 `voided` 并退回；同 producer 停；轻档四组也停；不同 producer 对照组放行。全部回执写入 `quality/evidence/spec-maker/P5-req/acceptance/AC-REQ-002/receipt.json`。
- **证据是哪一份**：`acceptance/AC-REQ-002/` 下每组 `receipt.json`、diff 读数与 coverage-check 输出。
- **谁判**：未参与实现的 `p5-breakdown-judge`。
- **什么条件停手**：任一组放行或停点不点名时停，回 T002 修，修完只复测该组与受影响组。
- **证明哪几条需求**：R-14、FR-REQ-002、AC-REQ-002。
- **陌生人首步回放**：陌生人只拿卡与 fixture，说出首改 `skills/task-breakdown/SKILL.md` 第 0 条、首跑 `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs`、卡在哪一句；原答落 `acceptance/AC-REQ-002/face-1/`。
- **回放钉 sha**：对 `skills/task-breakdown/SKILL.md` 与新测试逐文件 sha256，交付时比对。
- **下游角色**：`p5-task-breakdown-runner`｜不同上下文｜按 S1–S8 真跑一次并写 `downstream-accept.md`。
- **判据时点**：T002 完成、T003 开工前。
- **现场来源**：本阶段第 0 条双输入与 S1–S8 产生。

### 验收 3：AC-REQ-003 覆盖逐条核且用户能复读

- **怎么验**：开发完成后，`p5-coverage-judge` 逐行核 17 行并抽 3 行回原始报告反查；再让未参与写的读者 `p5-page-reader` 只读一页展示，全覆盖与有排除两组各一次；最后跑缺 L28、排除写「后续再说」、证据空路径、81KB 四组。
- **测试数据从哪来**：覆盖表用 `quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md`；一页展示用验收 1 包的首页；四组输入只改一处。
- **怎样算通过**：17 行每行有带 ref/行号的承接或排除与可打开证据；抽 3 行一致；有排除时读者说出一项与下一步，全覆盖时明确说无遗漏无排除与下一步；四组各非零停并点名。全部回执写入 `quality/evidence/build-code/P5/acceptance/AC-REQ-003/receipt.json`。
- **证据是哪一份**：`acceptance/AC-REQ-003/` 的覆盖回执、抽行反查、读者原答与四组停点。
- **谁判**：`p5-coverage-judge`（未参与实现）与 `p5-page-reader`（未参与写）。
- **什么条件停手**：任一行无 ref/空证据、读者只能复述标题、或 81KB 仍交付时停，回 T003 修，修完只复测该组。
- **证明哪几条需求**：R-14、FR-REQ-003、AC-REQ-003。
- **陌生人首步回放**：读者只拿一页展示，说出原始需求、意图、覆盖、未覆盖/排除、下一步五件；原答落 `acceptance/AC-REQ-003/face-1/`。
- **回放钉 sha**：对 `workflows/make-decision/SKILL.md`、`skills/task-breakdown/SKILL.md` 与新测试逐文件 sha256，交付时比对。
- **下游角色**：真实用户（看一页展示）或 `p5-page-reader`｜不同上下文｜写出能指到五件的原答。
- **判据时点**：T003 完成、本 Phase 收口前。
- **现场来源**：本阶段第 1 条覆盖行与闸节一页展示产生。

## 怎么验证？

- 三条新合同测试各跑一次：`npx --no-install vitest run tests/contract/requirements-discovery-gate.test.mjs`、
  `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs`、
  `npx --no-install vitest run tests/contract/requirements-coverage-page.test.mjs`。
- 冻结测试不在门禁内：`tests/contract/make-decision-flow.test.mjs` 在 HEAD `07b2edcf` 已红（23 failed/10 passed，首因 `steps.json` 每步多 `required_evidence` 键，测试按 6 键断言）；owner 是 P6/T015–T017 维护者。T001 只更新 `syncEvidence[1]`，不宣称该文件绿，也不修与本包无关的键断言。
- 结构自检：`node tools/cli/run-checks.mjs --material-root <材料根>`，期望
  `[run-checks][material] PASS … errors=0`。
- 行为面只到文字与步骤证据；真实 agent 是否按闸执行，由 consumer-run 与独立判者看，
  测试不能替代。

## 下一消费者拿什么继续？

- **下游**：后续所有 make-decision 任务拿本卡与 `spec-delta-P5.md` 的 S1–S8；
  P11 拿第 6 步双路审查原件与三份验收回执。
- **未闭环**：历史任务迁移口径（owner 主会话）；`decision-log.md` 包锚迁移（owner 主会话）；
  异源审查已实测 available，无缺口。
- **可复读锚点**：`workflows/make-decision/SKILL.md#requirements-discovery-gate`；
  `skills/task-breakdown/SKILL.md` 第 0/1 条；`quality/evidence/spec-maker/P5-req/`。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#需求到阶段追踪`（主会话重写后同一行迁到新节）
- **写入集**（推荐，不校验）: `workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、`skills/task-breakdown/SKILL.md`、`tests/contract/requirements-discovery-gate.test.mjs`、`tests/contract/task-breakdown-requirements-handoff.test.mjs`、`tests/contract/requirements-coverage-page.test.mjs`、`tests/contract/make-decision-flow.test.mjs`
- **依赖**: none
- **消费者**: 后续所有 make-decision 任务
- **gate_cmd**: `npx --no-install vitest run tests/contract/requirements-discovery-gate.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs tests/contract/requirements-coverage-page.test.mjs`
- **oracle**: ORACLE-REQ-001、ORACLE-REQ-002、ORACLE-REQ-003；断言位置=人读协议＋判者角色 id `p5-gate-judge`（实施后同位落到 `tests/contract/requirements-discovery-gate.test.mjs`）、`tests/contract/task-breakdown-requirements-handoff.test.mjs`、`tests/contract/requirements-coverage-page.test.mjs`（T001–T003 新建；实施前 `grep -c` 为 0）
- **evidence_path**: `quality/evidence/spec-maker/P5-req/acceptance/README.md`
- **STOP**: 步骤身份或编号变化、检查器被迫改动、包与分母同源、S1–S8 任一放行、81KB 或 201 行仍交付时停；`make-decision-flow.test.mjs` 基线 23 条红不修，若它挡住新测试 GREEN，停并回卡作者；回 T001/T002/T003 对应 owner，保留红测试与旧原件。
- **覆盖 AC**: AC-REQ-001、AC-REQ-002、AC-REQ-003
- **Done**: 前置（不作完成条件）：三条新测试与冻结测试的 RED/GREEN 四件、`run-checks` 结构读数。完成条件（只写效果）：三组 consumer-run 真跑、S1–S8 八组停点、轻档四组、读者两分支、历史任务只读回执；缺任一件按未完成。

## 派发预算

- 按 build-code 七步流程派 T001 → T002 → T003，串行；无并行组。
- 每个 Task 各一次实现、一次独立审查；Phase 级不另开整卡审。
- 独立测试与 consumer-run 由实现者自派，回传直接回实现者。
- 审查轮次与实例预算只读 `skills/unit-kernel/SKILL.md` 的 R1。

## 机器验收槽（实施证据）

- **AC-REQ-001**：pass（实施证据 `quality/evidence/build-code/P5/acceptance/AC-REQ-001/verdict-reverify.md`）
- **AC-REQ-002**：pass（实施证据 `quality/evidence/build-code/P5/acceptance/AC-REQ-002/verdict-reverify.md`）
- **AC-REQ-003**：pass（实施证据 `quality/evidence/build-code/P5/acceptance/AC-REQ-003/verdict-ac3-final.md`）
