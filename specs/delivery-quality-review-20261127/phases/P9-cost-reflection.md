agent: p9-cost-reflection
dispatched_at: 2026-11-28T13:51:51+08:00
designer: p9-cost-reflection

# Phase P9 — 成本、复盘与证据链

本文件写给 P9 开发写主、独立审查者、独立测试者、阶段收口执行者与最终验收者。
读完要能按包十五逐行找到兑现它的 Task，按每条验收找到读者、原件和停手条件。
本卡只写任务六新增 P9 的增量；全局目标、十四包与既有 AC 仍归 `spec.md` 与 `decision-log.md`。
本卡是设计卡：本次只写本文件，不执行下文写集，也不改 `phases/index.md`、`spec.md` 或任何历史任务材料。
P9 的实施写集是后续 Task 的建议范围；实施时以真实需要为准，多改的文件在交付说明里点名。

本卡承接包十五里“记录没有产出，或产出了没人读”这一组。
十一个病位归成六件事：单元复盘进派发、阶段复盘进交接、成本账本可读、build-code 收口有交接、声明步只认执行时证据、作者写卡三原件与成对失败验收在写入时产生。
每条都写成“哪个动作必须读它”，没有下游读者的产物不算交付。

术语：FR 是功能需求编号，AC 是验收判据编号，CLI 是命令行入口，RED 是改前目标断言失败，GREEN 是同一断言改后通过，STOP 是停止与恢复条件。
T029–T034 是 `lead` 2026-11-28 裁决后的编号；P7 用 T016–T021，P8 用 T022–T028，P10 的号段由 `lead` 统一（P10 卡实际写 T035–T038）。
P9 从 T029 起；改号只改任务编号字段，不改依赖与验收语义。

包表指 `decision-log.md` 包十五的「这个包包含哪些需求」两列表。

## 哪些节必须写，哪些可以省？

本卡保留实施、交接与独立验收所需正文，删除写作脚手架。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 六件交付与消费者 |
| 这一 Phase 怎么验收？ | written | 六组验收各写六件，读者独立 |
| 本 Phase 服务哪些需求与意图？ | written | 包十五十五行，三行承接（9–11）、十二行不承接（1–8、12–15） |
| 为什么现在做，依据是什么？ | written | 五任务读数与真实失败 |
| 开始前读什么？ | written | 包表、两技能、成本工具、任务事实 |
| 每个文件由谁改，先做什么？ | written | 精确路径、唯一写主与共享定序 |
| 怎么验证？ | written | 六条 RED/GREEN 与失败恢复 |
| 下一消费者拿什么继续？ | written | 阶段收口、索引作者与终验者 |
| 验收 Phase 才能做的检查 | not-applicable | P9 不是唯一末验 Phase；本节不复制末验职责 |
| 每张任务卡怎么写？ | written | 六张卡：复盘派发、复盘交接、成本、收口、证据、写卡 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同与六条 AC |
| 派发预算 | written | 写卡、实施、独立读回边界 |

## 这一 Phase 交出什么？

包十五第 9–11 行：第 9 行成本可执行（T031 账本 + T032 四阶段收口指针）；第 10 行单元派发 P8/T023 已确认承接，阶段发布的拒绝面由 T030 在唯一收口入口先断言 `assertStageReflection` 再写，缺复盘不发布；第 11 行执行时证据的 `written_at` 由 store 写入时盖章、`receipt_kind` 只认 `capture`，`dispatch_id` 归 P8/T023；`skills/stage-handoff/SKILL.md` 第 8 行（文件行，不是包十五第 8 行；包十五第 8 行不承接、归 P8 机器派发计数）改成必需消费者。对应原问题/FR：包十五第 9、10、11 行；`FR-COST-001`；`AC-COST-001`（`spec.md` Appendix A）。

- **本 Phase 结果**：六件事各有生产动作与下游读者。
  一是单元完成即写复盘记录，下一次派发的步骤声明指向它；P8/T023 的 brief 拒绝面未交时子面 1 记 blocked，交回后判 pass/fail。
  二是阶段收口把单元记录聚合成 `spec_analyze.value`，交接第五行读同一份聚合，「下一步」行引用晋升落点。
  三是阶段成本账本可迁移旧摘要、可记录、可读回，交接成本行读同一行。
  四是 build-code 阶段收口发布一份可定位的交接，不再写“本阶段无交接”。
  五是声明步证据在写入时只认执行时捕获：收据四项加 `receipt_ref`、`receipt_kind=capture`、`dispatch_id`，`written_at` 由 store 盖章；readback 改标 capture 一律拒收，不靠下游门补判。
  六是写卡三原件与问题消失/就近失败成对件的记录格式、步骤声明与 store 校验；真实写卡现场在 P9 之后下一张真实 Phase 卡，P9 内记 incomplete，不用夹具冒充。
  每件都有可观察的失败处；第 10 行单元派发与第 11 行派发来源的跨 Phase 读取面未交时按 blocked 记，交回后判 pass/fail；本卡能交的拒绝面已是机器门，不再以「未闭环」当最终处置。
- **非目标**：不新增阶段、第二本进度账本、第二套派发器或第二个成本账本。
  不为历史任务补写复盘、重造交接或回填成本；历史只读作负例。
  不把验收压成字符串匹配、标题计数或“产物文件存在”。
  不改既有 AC、方向、质量门语义或用户独占确认。
  不新增公共 runtime 命令；P9 改 `measure-main-agent-cost.mjs`、`runtime/task/task-store.mjs`、两技能与四份根 `steps.json`，并写 `stage-runtime.mjs` 的收口发布分支与 `safe-write.appendRecord` 的交接拒收；`dispatch.mjs`、`check-stage-steps.mjs` 是 P8/P7 的读取面，不写。
- **改动前**：包十五审计读数先摆在这里，P9 的每个检查都对着这些真实缺口。
  任务一 build-code 行 `spec_analyze={value:null, reason:"a resume cursor does not run stage-end reflection"}`，build-plan 行只有一个路径值，不是可读的晋升/驳回/未执行结构；build-code 交接 0 份。
  任务四 13 个 Phase 只有 3 条 `quality/evidence/reflection/unit-*.md`；build-code 交接 0 份；审计读数 27 份步骤证据全是收口补录读者，本卡复读其 facts 行内可见 12 条 `kind=quality_evidence`，收据是 `2026-11-26-*-readback.json` 这类读回件，其余是命令捕获，两者不矛盾，都是收口补录/读回件。
  任务五 9 个 Phase 应 9 实 1；`main-agent-cost.md` 不存在；build-code 行 `spec_analyze={value:null, reason:"a resume cursor does not run stage-end reflection"}`；5 份交接全是 make-decision/build-plan，build-code 0 份。
  任务三 `main-agent-cost.md` 是 7 行人写摘要，首行 `# 主会话成本（近似）`；`node tools/cli/measure-main-agent-cost.mjs --project=<项目> --task=<任务> --stage=<阶段> --record` 直接退 1，stderr `ledger_format_invalid: header`。
  任务三 P05 卡自己写“现场三份回执只在 Phase 模板、只对代码阶段强制”；三份回执没有在写卡现场产生，事后按基线重跑回填。
  任务五的“问题消失验收”没有“修复前失败、修复后通过”的成对原件，也没有“就近失败”的同命令、同输入、同任务成对件；失败只能靠自述。
- **改动后**：同一批动作各自有下游读者。
  单元记录被 P8 的 dispatch 读取面读；阶段聚合被 `stage-handoff` 第五行读；成本行被交接成本行与收口读；build-code 收口步骤声明必需交接；声明步收据被 P7 的声明步门读；三原件与成对原件被 P8/T022 的写卡读取面读，P10 只读。
  读者读不到时给具名失败码与 owner，不静默退 0，不把“未执行”照发成成功。
- **与相邻 Phase 的边界**：P8 是 P9 的直接上游（索引 P9 行依赖 P8）；P9 读 P8 的派发读取面，不写 `dispatch.mjs` 或 `package-context.md`。
  P7 管包十五 1–3 的门禁语义与 `check-stage-steps.mjs`；P9 只产执行时证据来源，门读它并决定退出码，P9 不改退出语义。
  P8 管 4–8、12，并对 P9 的 9–11 只写“读不到就拒绝”的消费面；P9 是 9–11 的生产者。
  P10 管 13–15 的补字段与历史结账；P9 不代写 `stage-content-contracts.mjs`、`stage-materials.json` 或 `spec.md`。
  P6 是最终验收（P6/T014；索引 P9 行已统一为 P6/T014）；P9 的产出由 P6 末验逐条消费，P9 不替末验签收。
  P5/P2/P4 的既有字节只读：P5 的单元记录形状、P2 的派发指针、P4 的审查角色作为输入，不是 P9 写集。
- **主要风险**：旧账本迁移与交接强制可能让现有收口先红。
  选中路径是“缺输入就具名拒绝、保留旧字节、历史只读”，代价是短期内收口会多一次失败；替代路径是“只加提示、不拒绝”，代价是继续把“写了”当“读了”，正是包十五要修的病。
  若因拒绝范围返工，替代走法是先只对 post 新任务生效、把历史缺口记 incomplete 与 owner，不反向改判据，不伪造通过。
- **下一步**：T029–T034 按依赖实施；阶段收口用 P9 自己的交接验证第五行与成本行；独立读者按六组验收读回；`phases/index.md` 的 P9 行与 `spec.md` 的 AC-COST-001 已由 `lead` 补入，P6 末验（任务号以 P6 卡为准）按该行消费。
- **动手前必读**：`decision-log.md#p15` 的十五行；`skills/stage-reflection/SKILL.md#单元模式：单元复盘记录`；`skills/stage-handoff/SKILL.md:8` 与 `#交接必须写明什么`；`tools/cli/measure-main-agent-cost.mjs:674-680` 与 `:699-760`；`skills/decision-maker/scripts/dispatch.mjs` 的 `verifyUpstreamEvidence`；`workflows/build-code/SKILL.md:257` 与 `:336`；`skills/spec-plan/templates/phase-template.md` 的“一条验收必须写哪六件”与“每张任务卡怎么写”。
- **未决事实**：P8/T023 已承接单元派发四件；P7/P10 的读取面尚未交；P9 的真实执行证据尚未产生；任务三真实 `--start-ref` 未核；声明步集合以四份根步骤表（make-decision／build-plan／build-prd／build-code）为准。索引 P9 行与 AC-COST-001 已补，不再是缺口；`run-checks` 当前全绿，P9 0 条。
  P9 自己的真实单元完成事件在写卡时尚未发生；验收一、二、四必须用 P9 执行后的真实记录，不用模板冒充。
  任务三的真实 `--start-ref` 在 P9 环境是否可读未核；取不到时成本验收记 incomplete 与 owner，不伪造窗口。
  声明步集合以四份根 `steps.json` 为准，不在本卡写死条数；现有 11 条是审计读数，不是判据阈值。

### 首个公开入口、首读符号与首改路径是什么？

公开入口是 `check-stage-steps.mjs --stage=build-plan --step=6 --card` 的只读投影。
首读符号只核步骤声明：`cardSkillRef` → `declaredSkillRef`、`skillFileFor`。
它只证卡仍指向 `skills/phase-maker/SKILL.md#八步`，不执行 Markdown，也不证明 P9 实施完成。
T029 首读 `skills/stage-reflection/SKILL.md` 的“单元模式：单元复盘记录”，首改同节的单元记录必需字段。
T030 首读 `skills/stage-handoff/SKILL.md:8` 与第 60–83 行，首改第 8 行与第五行合同。
T031 首读 `tools/cli/measure-main-agent-cost.mjs:674-680` 的 `parseLedger`，首改 `recordMeasurement` 前的旧摘要分流。
T032 首读 `workflows/build-code/steps.json` 的收口步骤，首改同一步骤的 `required_outputs`。
T033 首读 `runtime/task/task-store.mjs` 的 `STEP_EVIDENCE_FIELDS` 与 `appendStepEvidence`，首改证据项字段与写入校验；`check-stage-steps.mjs` 只读，归 P7。
T034 首读 `workflows/build-plan/steps.json` 的写卡步骤，首改同一步骤的三原件/成对件必需输入；`phase-maker`/`phase-template` 只读；读取面归 P8/T022（已确认承接，2026-11-28）：build-plan 第 6 步写卡判定调这两个 store 函数，缺件、回填件、不同源成对件各给具名拒绝。
这些指针只定读取起点，不证明实施或验收完成。

### 开工就绪表

开发只在前序供件可读、共享写主明确且 P9 卡可解析后开工。
真实效果所缺的新消费场景不作为伪造证据的理由；缺某项只停依赖部分。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/p9-readiness-git.output` | 机器 | `phase9-dev` |
| `node --version` | 0 | `quality/tests/p9-readiness-node.output` | 机器 | `phase9-dev` |
| `shasum -a 256 skills/stage-reflection/SKILL.md skills/stage-handoff/SKILL.md tools/cli/measure-main-agent-cost.mjs runtime/task/task-store.mjs workflows/build-plan/steps.json workflows/build-code/steps.json` | 0 | `quality/tests/p9-readiness-baseline.sha256` | 机器 | `phase9-dev` |
| 人工读 P5/P6 交回的单元记录与交接当前字节 | 单元字段、第五行原句与写集可解析 | `quality/evidence/p9/upstream-readback.md` | 人 | `lead` |
| 人工读任务三旧账本、任务四/五 facts 与步骤证据 | 旧摘要首行、`spec_analyze` 值、收据类型可回读 | `quality/evidence/p9/prior-facts.md` | 人 | `lead` |
| 首卡命令：`node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127 --material-root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127/specs/delivery-quality-review-20261127 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1` | 0 | `quality/tests/p9-readiness-first-card.output` | 人 | `lead` |

退出 0 不等于读到正文；首卡命令只证入口能走、skill 指针与 step_slug 可读。
`reading_baseline` 只量到空锚时，由人读 `skills/phase-maker/SKILL.md:66-77` 并留回读记录，不把空锚当正文。
缺某项只停依赖部分；历史只读核对与安全材料准备可以继续。

## 本 Phase 服务哪些需求与意图？

只写四列。需求原句与意图翻译逐字抄 `decision-log.md` 包十五表；来源写 `decision-log.md#p15`。
承接行写意图翻译，并点名落在哪个 Task；不承接行写“不承接＋归处”。
不承接的行也列，避免把包十五的其它病位误算进 P9。

| 需求编号 | 需求原句 | 来源 | 意图翻译或承接边界 |
| --- | --- | --- | --- |
| 包15-1 | 门禁查到步骤状态为未留痕、未取得或 unavailable 时退出码必须非零，只有全部留痕才退 0 | `decision-log.md#p15` | 查出来不拦等于没查；任务一的步骤门跑了 145 次，十二步全 unavailable 仍退 0（不承接：归 P7 门禁语义；P9 不重写退出码） |
| 包15-2 | 判据里删掉「文件里有这句话」「数到几个标题」这类字符串与计数 | `decision-log.md#p15` | 判据落在字符串上，改一句话就能过，改不出真行为（不承接：归 P7 判据写作；P9 验收自身不用字符串、计数或产物存在） |
| 包15-3 | 开工就绪门的探针必须有真实输出，只写一条 test -r 不算就绪 | `decision-log.md#p15` | 任务二 13 份就绪门全 pass，探针只有一条 test -r，对应输出 0 字节（不承接：归 P7 开工就绪门；P9 就绪表不用单条 `test -r`） |
| 包15-4 | 每类机制的产物要写成「哪个动作必须读它」，不许只列产物名或「已交付」 | `decision-log.md#p15` | 十八处机制都是写了文档、加了检查器、加了冻结测试，生产侧一次没产出（不承接：归 P8；P9 的 9–11 行仍按“必须有下游读者”写） |
| 包15-5 | 当批问答要落四列：原问题、类型、答或未答、落点，不能 0 行 | `decision-log.md#p15` | 任务二的问答四列一行没写，等于没记录过问过什么（不承接：归 P8 问答四列与审查材料） |
| 包15-6 | 失效行要留真实实例：六标签各写标注人、接手人、时间 | `decision-log.md#p15` | 任务二只定义了标签，真实日志 0 条实例（不承接：归 P8 失效标签与实例） |
| 包15-7 | 外置写入要有清单，授权目录不能空着 | `decision-log.md#p15` | 任务二的授权目录是空的，谁批过什么查不到（不承接：归 P8 外置清单与授权记录） |
| 包15-8 | 机器派发计数要真的建起来并让阶段卡读回 | `decision-log.md#p15` | 任务四自记「本任务未建机器派发计数」，派发多少没人说得清（不承接：归 P8 机器派发计数；P9 只消费 `dispatch_id`） |
| 包15-9 | 每个阶段收口必须有成本读数：活动分钟、命令数、外部等待 | `decision-log.md#p15` | 任务三与任务五的成本计量都是 0 次；任务五的 main-agent-cost.md 根本不存在，任务三有 7 行人写摘要、没有账本；两者都没有账本行 |
| 包15-10 | 阶段复盘与单元复盘要成为派发与交接的必需输入 | `decision-log.md#p15` | 任务四阶段复盘全败、单元复盘 13 个 Phase 只 3 条；任务五应 9 实 1 |
| 包15-11 | 证据必须执行时产生，收口补录的不算 | `decision-log.md#p15` | 任务四 27 份步骤证据全是收口补录读者 |
| 包15-12 | 验收节必须有机器消费者，读到每条验收六件齐不齐 | `decision-log.md#p15` | runtime 与 tools 里没有任何代码读这一节，写了六件也没人执行（不承接：归 P8 验收节机器消费者） |
| 包15-13 | 占位符不许充当事实：答复原文、证据路径取不到就写未取得与提供者 | `decision-log.md#p15` | 任务二把 {ans} 当成用户答复，还写「已逐包确认」（不承接：归 P10 补字段、P8 拒绝） |
| 包15-14 | 风险接受要有合同字段承载：风险编号、用户答复、授权范围 | `decision-log.md#p15` | terminal_assessment.v1 缺这三个字段，严重风险没有合法出口（不承接：归 P10） |
| 包15-15 | 历史任务的产物本任务不重做，但要逐条记缺口、owner 与恢复条件 | `decision-log.md#p15` | 旧任务的首卡、三链验收这类产物回溯不了；假装补上比不补更糟（不承接：归 P10 历史产物结账） |

### 成本命令退 1 的修法（只讲这一条）

根因：`tools/cli/measure-main-agent-cost.mjs:674` 的 `parseLedger` 把任何已存在的 `main-agent-cost.md` 都当 27 列账本。
任务三的文件是 7 行人写摘要，首行 `# 主会话成本（近似）` 不是表头；`recordMeasurement` 在 `:699` 调 `parseLedger` 时抛 `ledger_format_invalid: header`，代码里没有旧摘要分流。

修法（T031，只改 `tools/cli/measure-main-agent-cost.mjs` 与测试）：

1. 在 `recordMeasurement` 读到 `old` 后、`parseLedger(old)` 前加 `classifyLedgerText(old)`。
   空串或首行以 `|` 开头 → `ledger`，仍走原 `parseLedger`；首行逐字等于 `# 主会话成本（近似）` 且文件是 7 行旧摘要形状、没有表格 → `legacy-summary`；其余非表格文件（含 BOM/前导空行/截断首行）→ `malformed`，仍抛 `ledger_format_invalid`。
2. `legacy-summary` 时 `--record` 退 1 `LEDGER_MIGRATION_REQUIRED`，打印 `--migrate` 命令，不写任何字节。
   `--migrate` 在同一 `task.withRecordLock("main-agent-cost")` 内把原字节 create-only 写 `main-agent-cost-notes.md`，`cmp`/sha256 相同后以临时文件＋rename 原子发布表头＋分隔行，读回；任一步失败停，不写数据行。
   中途重试：`notes` 已存在且与当前旧摘要逐字节相同时，视为迁移的已完成步骤，继续发布表头，不重写 notes；`notes` 存在但字节不同时停，报 `LEDGER_MIGRATION_CONFLICT`，两份原件都保留，不覆盖任一份。
3. 迁移后 `--record --start-ref` 走原路径追加首行；表头与数据行写失败不留半成品（临时文件＋rename）；`--read` 解析最新行，返回活动分钟、命令数、外部等待、输入/输出 token、步骤、子代理调用；`--phase-card` 可选，能解析 `phase_budget` 时附 budget，否则 `budget: not_reported` 与 owner，不编造。只有表头的账本返回 `COST_LEDGER_EMPTY` 与 owner；迁移只保全字节，历史读数不进入账本，历史阶段仍是 0。
4. 不改 27 列/表头/截断检查；以 `|` 开头但表头不符的坏账本仍退 `ledger_format_invalid`，既有冻结测试三例不动。

不修的理由不成立：这不是“已知问题”，是包十五第 9 行的生产入口；不修则成本读数永远 0 次。
若 T031 因真实 `--start-ref` 不可读无法完成首行，先完成迁移与 `--read` 的负例，首行记 incomplete 与 owner，不伪造窗口。

## 这一 Phase 怎么验收？

六组验收分别判“单元复盘进派发、阶段复盘进交接、成本账本、build-code 收口、声明步证据、写卡三原件与成对失败”。
每组按六件写：怎么验、测试数据从哪来、怎样算通过、证据是哪一份、谁判、什么条件停手。
本卡说“子面 1–6”是**卡内编号**，`spec.md` 的 `AC-COST-001` 本身没有子面编号。本卡能判的子面是 **2、3、4、5** 四行；子面 1（P8/T023 brief 读取面）与子面 6（P8/T022 写卡读取面）在对应 Task 交回前记 blocked，交回后并入同一末验。

**判定时点按 AC 原文**：`AC-COST-001` 由**末验 P6/T014 在 P10 之后**判，不是 P9 实施后就判。
理由：这条跨 P7（声明步证据）、P8（派发拒绝面与写卡读取面）、P9（记录与读函数），
P9 一家交不完。所以本卡的两条跨 Phase blocked **不构成「AC 永远过不了」**——
它们等对应 Phase 交付后，由末验合并判；在本 Phase 内如实记 blocked，owner 与恢复条件齐全。
验收活动总额按六组各 30–40 分钟估算，`acceptance_cost_total=210 active_min`；硬上限 `phase_budget={soft_min:210,hard_min:420,variance_threshold:1.5,source:provisional}`。这不是实测，也不设通过阈值。
非 UI 不适用：写集只有技能、模板、CLI、结算与 Markdown 记录，没有页面、路由、组件、样式或浏览器可见行为。
命令退出 0、文件存在、数标题个数都不单独作通过判据；每组结论由未参与实现的读者读回，命令只作前置。

### 验收 1：P9 的单元记录与读取可判；P8 派发拒绝面单列 blocked（AC-COST-001）

对应包十五第 10 行。验收分两半：**1A** 是 P9 自己产出的记录、步骤声明与 `readUnitReflection`；**1B** 是 P8/T023 的 brief 拒绝面。1A 判 pass/fail；1B 未交时 blocked，单列，不混进 1A 的通过判据。

- **怎么验（1A）**：真实任务夹具连续完成两个单元。第一单元写一条 `quality/evidence/reflection/unit-*.md`；`readUnitReflection` 读回同一字节；派发步骤声明含 `unit_reflection`。
  负例：一条记录都不写、`task_id` 不符、`observed_at` 晚于派发开始、三组只读行全空。
  **记录一条都没写时，`readUnitReflection` 必须抛 `UNIT_REFLECTION_MISSING`——1A 读数记 fail/没做；子面结论按「子面结论优先级」：B 未交 → blocked，B 已交 → 不通过。**
- **怎么验（1B）**：P8/T023 交回后，读 brief 的“上一单元复盘”节并逐项对照记录；P8/T023 未交时记 blocked owner=P8/T023，单列，不判 1A。
- **测试数据从哪来**：真实任务夹具，两个单元、真实完成回传；记录由真实完成路径产生，不手写、不拿模板冒充。负例只改临时副本，不改历史字节。P9 自己执行时已有两个单元就优先用 P9 的记录。
- **怎样算通过**：1A 独立读者读四件，缺一件 1A 记 fail；B 已交时验收 1 判**不通过**，B 未交按优先级记 blocked。
  V1-1：记录存在，`readUnitReflection` 读回同一字节；没有记录 → fail。
  V1-2：`task_id`、`observed_at`、三组只读行至少一组有实或“无＋理由”；字段缺/错 → fail。
  V1-3：派发步骤声明含 `unit_reflection`；缺 → fail。
  V1-4：错任务、过期、三组全空三个负例各退具名码；退 0 或返回成功 → fail。
  1B 单列：brief 有“上一单元复盘”节且逐项同义。
  **结论按「子面结论优先级」：B 未交 → 子面 1 blocked，1A 读数照记但不判 fail；B 已交后 1A fail → 验收 1 不通过。**
- **证据是哪一份**：`quality/evidence/p9/reflection/unit-dispatch-readback.md` 写记录与步骤声明逐项对照；`unit-step-declaration.md` 写声明原文；`unit-dispatch-negative.md` 一份文件写三种负例。三份都要本次执行产生；缺任一份验收 1 记 incomplete，不判 pass。
- **谁判**：`p9-reflection-reader`，未参与 T029；它读记录、步骤声明、`readUnitReflection` 输出与负例；P8/T023 brief 由同一读者在交回后另读，未交时 1B blocked。
- **什么条件停手**：B 未交 → 子面 1 blocked，1A 读数照记，不判 fail；B 已交后 1A 任一项 fail → 验收 1 不通过，回 `phase9-dev` 修 T029；没有真实单元完成事件 → 验收 1 记 incomplete，owner=`lead`。

### 验收 2：P9 的阶段聚合与读取可判；发布门缺复盘即拒发（AC-COST-001）

对应包十五第 10 行。验收分两半：**2A** 是 P9 的阶段行七项、`readStageReflection` 与交接合同文字；**2B** 是 T030 的发布门：缺复盘时发布入口拒发、不落交接件。两半都判 pass/fail，互不代签。

- **怎么验（2A）**：真实阶段收口。读 build-code 行的 `spec_analyze.value` 七项；`readStageReflection` 读回同一聚合；独立读者读 `stage-handoff` 第五行/「下一步」/成本行合同，能复述各自读什么。
  负例：没有 `spec_analyze`、没有单元记录、七项缺项、第五行占位、有记录写“未执行”。
  **没有 `spec_analyze`/没有记录时，`readStageReflection` 必须抛 `STAGE_REFLECTION_MISSING`——2A 读数记 fail/没做；2B 由同一读者另判发布门。**
- **怎么验（2B）**：走 T030 改后的唯一收口入口发布：缺复盘时 `assertStageReflection` 抛 `STAGE_REFLECTION_MISSING`，交接件与阶段行都不写；补齐后同一入口只发布一次；`safe-write.appendRecord` 对 `quality/evidence/handoff/` 目标要求同一次断言令牌，绕过时写具名 `bypass` record。
- **测试数据从哪来**：P9 执行后的真实单元记录与阶段行；没有就用受控真任务夹具。任务四/五的旧记录只作负例。
- **怎样算通过**：2A 独立读者读四件，缺一件 2A 记 fail；2B 读三次真实发布，缺一件 2B 记 fail。
  V2-1：`spec_analyze.value` 是真实阶段行产出的对象，七项齐、`record_refs` 可打开、`cost_ref` 指向账本行；空值、裸路径或仍为 null → fail（生产者归 T030，不再是跨 Phase 缺口）。
  V2-2：`readStageReflection` 读回同一七项；缺记录不抛 `STAGE_REFLECTION_MISSING` 或返回空成功 → fail。
  V2-3：第五行/「下一步」/成本行合同文字可复述，占位或只说“未执行” → fail。
  V2-4：没有 `spec_analyze`/没有记录时 `readStageReflection` 返回成功 → fail；七项缺项且生产者已交 → fail；有记录写“未执行” → fail。
  V2-5：缺复盘发布退 `STAGE_REFLECTION_MISSING` 且不落交接件、不写阶段行成功。
  V2-6：补齐后同一入口只发布一次；重复发布给 `HANDOFF_ALREADY_PUBLISHED`。
  V2-7：直写旁路无断言令牌或没有 `bypass` record → 退非零。
  **2A 与 2B 都判；任一项 fail → 验收 2 不通过。**
- **证据是哪一份**：`quality/evidence/p9/reflection/stage-row.json` 写七项；`handoff-fifth-line.md` 写合同文字与读回；`stage-negative.md` 写缺记录/缺项的 fail；`publish-gate.md` 写缺复盘拒发、补齐后一次发布与旁路 record。四份缺一验收 2 记 incomplete。
- **谁判**：`p9-handoff-reader`，未参与 T030；它读阶段行、`readStageReflection` 输出、合同文字、发布门与负例。
- **什么条件停手**：缺复盘仍发得出去、七项仍为 null、旁路无 record → 停 T030 并判 fail；合同或 reader 任一项 fail → 验收 2 不通过，回 `phase9-dev`；没有真实阶段收口 → 验收 2 记 incomplete，owner=`lead`。

### 验收 3：阶段成本账本可迁移、可记录、可读回（AC-COST-001）

对应包十五第 9 行，只证 T031 的旧摘要迁移、账本行与交接成本行。

- **怎么验**：真实任务副本。把任务三的 `main-agent-cost.md` 原字节复制到一个临时任务根，跑真实 `measure-main-agent-cost --record`。
  第一次必须退非零 `LEDGER_MIGRATION_REQUIRED`，旧文件字节不变；只有首行不以 `|` 开头的旧摘要走迁移，以 `|` 开头但表头不符的坏账本仍退 `ledger_format_invalid`。
  跑 `--migrate`：把旧字节原样写入 `main-agent-cost-notes.md`，`cmp` 与 sha256 相同；`main-agent-cost.md` 只写表头与分隔行，不写数据行。
  再跑 `--record --start-ref`：退 0，追加一行，`stage`、`from`、`until`、来源列与真实输入一致。
  跑 `--read`：返回该行的活动分钟、命令数、外部等待、输入/输出 token、步骤、子代理调用；`--phase-card` 可选，能解析 `phase_budget` 时附 budget，否则 `budget: not_reported` 与 owner；只有表头返回 `COST_LEDGER_EMPTY`。迁移只保全字节，历史读数不进入账本。
  再跑真实交接发布：成本行读回同一行；删掉账本再跑，必须退 `COST_LEDGER_MISSING` 且不发布新交接。
  最后跑既有冻结测试的 malformed header/truncated row/column mismatch 三例：仍退 `ledger_format_invalid`，不因迁移放宽完整性。
  再跑一次中途失败与同命令重试：在 notes 写成、表头发布前注入失败（进程非零退出），原件保留；同一 `--migrate` 重跑，notes 逐字节不变、表头写出、随后 `--record` 成功。
  反向负例：把 notes 改成与旧摘要不同的字节再跑 `--migrate`，必须停 `LEDGER_MIGRATION_CONFLICT`，不覆盖任何一份原件。
- **测试数据从哪来**：任务三 `main-agent-cost.md` 的真实 7 行副本（首行 `# 主会话成本（近似）`）；`tests/fixtures/main-agent-cost` 的真实会话夹具；P9 卡的 `phase_budget` 数字。
  真实 `--start-ref` 从夹具或本任务真实开工事件取；取不到记 incomplete，不伪造窗口。
  原任务三文件只读，不修改、不覆盖。
- **怎样算通过**：独立读者读出下面六件。
  V3-1：旧摘要原字节与 notes 文件逐字节相同；`main-agent-cost.md` 的旧摘要没有被覆盖或删除。
  V3-2：迁移后的账本首行是固定表头、第二行是 27 列分隔行；没有数据行。
  V3-3：`--record` 后的行阶段与真实调用一致，`from`/`until` 是真实窗口，`--read` 的六项数与行内同列一致；`budget` 缺来源时写 not_reported，不填 0。
  V3-4：交接成本行引用同一行，六项数与账本一致；缺账本负例退具名非零且无新交接。
  V3-5：malformed/truncated/column mismatch 三例、BOM/前导空行/截断首行三类非表格坏件都仍退 `ledger_format_invalid`；迁移不能把坏账本洗成好账本。
  V3-6：中途失败后同命令重试成功；notes 未重写且与旧摘要同字节；notes 不同的负例停 `LEDGER_MIGRATION_CONFLICT`，两份原件都在。
  只判文件存在、只判退出 0 或只给“成本正常”一句都不算。
- **证据是哪一份**：`quality/evidence/p9/cost/legacy-before.sha256`、`legacy-after-notes.sha256`、`record-readback.json`、`handoff-cost-line.md`、`cost-negative.md`、`migration-retry.json`。
  每份写真实路径、argv、cwd、exit 与原始输出；副本路径写清是临时任务根，不冒充原任务。
- **谁判**：`p9-cost-reader`，未参与 T031 写作与实现；它读旧文件、notes、账本、`--read` 输出、交接成本行与负例。
  结论写进 `record-readback.json`，按 AC-COST-001 记档。
- **什么条件停手**：旧字节不能原样复制 → 停 T031，恢复原文件并报 `lead`；notes 已存在且字节不同 → 停 `LEDGER_MIGRATION_CONFLICT`，两份都留；不得先写账本再补 notes。
  真实 start-ref 不可读 → incomplete，owner＝`lead`，恢复条件＝真实开工事件可读；不编造数字。
  迁移放宽了 malformed 检查 → 停 T031，回滚该 hunk，保留原失败原件。

### 验收 4：build-code 收口步骤的 completion_evidence 能被真实 reader 读到（AC-COST-001）

对应包十五第 9、10 行，只证 T032 的步骤声明与 T030 发布入口对 `completion_evidence` 的读取；交接内容由 T030 合同约束。

- **怎么验**：真实任务夹具。在四个阶段收口步骤声明 `completion_evidence` 指向 `quality/evidence/p9/<stage>-handoff.json`；指针含 `handoff_path`、`handoff_sha256`、`fifth_line_ref`、`cost_line_ref`、`spec_analyze_ref`。
  跑 T030 改后的收口发布入口：发布前读该步骤的 `completion_evidence` 指针，指针缺失、sha256 与 handoff 不符、或只给 `task_original_ref` 即拒发；`check-stage-steps` 的同名读回作为 P7 侧的交叉核对，不是唯一读者。
  三个负例：删指针、改指针 sha256、只留 `task_original_ref`，该步骤都必须失败。
- **测试数据从哪来**：P9 执行后的真实 build-code 阶段行、一份新交接与指针；make-decision/build-plan/build-prd 同形抽读；旧任务 0 份 build-code 交接只作历史负例，不作正例。指针与 handoff 在临时任务根，`finally` 清理。
- **怎样算通过**：独立读者读出下面四件。
  V4-1：发布入口在 `completion_evidence` 上读到指针并放行；只报“文件存在”或 `task_original_ref` 恒 `present:false` 不算。
  V4-2：指针五项与 handoff 文件的 sha256、第五行、成本行对得上；指针是本次写出的，不是旧件。
  V4-3：第二次收口更新指针且旧 handoff 字节不变（或新增不可变件）；覆盖旧件或只返回目录不算。
  V4-4：缺指针、坏 sha256、只给 `task_original_ref` 三个负例都被发布入口判失败并拒发，并点名该步骤；报 present 即合格不合格。
- **证据是哪一份**：`quality/evidence/p9/closeout/handoff-closeout.md` 写 `check-stage-steps` 原始输出、指针 JSON 与 handoff 路径。
  `quality/evidence/p9/closeout/handoff-negative.md` 写三个负例的 exit、stderr 与命中的步骤。
- **谁判**：`p9-closeout-reader`，未参与 T032；它读发布入口输出、指针、handoff 与负例。
  结论写进 `handoff-closeout.md`，按 AC-COST-001 记档。
- **什么条件停手**：没有真实 build-code 行 → incomplete，owner＝`lead`；发布入口不读 `completion_evidence` → 停 T032；缺指针/坏 sha 仍放行 → 停 T032；不得用 `task_original_ref` 冒充，不得用 make-decision/build-plan 交接顶。

### 验收 5：声明步证据在写入时只认执行时捕获（AC-COST-001）

对应包十五第 11 行；第 1 行的退出语义归 P7。P9 在写入侧判：收据四项加 `receipt_ref`、`receipt_kind`、`dispatch_id`；`written_at` 由 store 在写入时盖章，不接受调用方传值。

- **怎么验**：真实 `captureCommand` 收据。走 `runtime/interface/record-step-evidence.mjs` 写入：收据 `argv`/`cwd`/`exit_code`/`started_at` 四项齐且与证据项 `command`/`exit_code` 一致，且带 `receipt_ref`、`receipt_kind=capture`、`dispatch_id` → 通过；缺项或 `receipt_kind!=capture` 分别退 `STEP_EVIDENCE_RECEIPT_INCOMPLETE`／`STEP_EVIDENCE_NOT_AT_EXECUTION`。
  负例：只给 `ref`/`sha256` 没有收据 JSON；收据缺 `argv`；收据缺 `cwd`/`exit_code`；`started_at` 不是时间。
  改标负例：任务四的 readback 文件本来就带这四项，改标 `receipt_kind=capture` 后必须被拒 `STEP_EVIDENCE_NOT_AT_EXECUTION`；`dispatch_id` 对不上真实派发给 `STEP_EVIDENCE_DISPATCH_MISMATCH`；`written_at` 早于收据 `started_at`、晚于阶段收口或超出捕获窗口给 `STEP_EVIDENCE_BACKFILLED`／`STEP_EVIDENCE_STALE`。
- **测试数据从哪来**：真实 `captureCommand` 夹具；任务四 facts 里的 12 条可见 `quality_evidence` 复制到临时任务根作“改标必须被拒”的负例；历史原件只读、不迁移。
- **怎样算通过**：独立读者读出下面五件。
  V5-1（P9 能判）：收据四项齐且与证据项一致 → 通过；只给 ref/sha256 不算。
  V5-2（P9 能判）：缺 `argv`/`cwd`/`exit_code`/`started_at` 任一 → 退 `STEP_EVIDENCE_RECEIPT_INCOMPLETE`，点名该步骤。
  V5-3（改标必拒）：任务四 readback 改标 capture、四项齐，写入退 `STEP_EVIDENCE_NOT_AT_EXECUTION`，证据项不落盘。
  V5-4（对账）：`dispatch_id` 不在当前任务派发记录给 `STEP_EVIDENCE_DISPATCH_MISMATCH`；`written_at` 不在本次捕获窗口给 `STEP_EVIDENCE_BACKFILLED`。
  V5-5（历史只读）：历史 facts 与证据原字节不动，不被迁移或改写。
- **证据是哪一份**：`quality/evidence/p9/evidence/receipt-fields.md` 写四项齐/缺项的正反例与 `verifyStepEvidence` 输出。
  `quality/evidence/p9/evidence/relabeled-readback.md` 写改标被拒、派发不匹配与回填被拒三份负例。
  `quality/evidence/p9/evidence/receipt-readback.md` 写 store 盖章的 `written_at` 与写入前后字节。
- **谁判**：`p9-evidence-reader`，未参与 T033；它读收据、写入拒绝输出、改标 readback 与派发记录。
  结论写进 `receipt-fields.md`，按 AC-COST-001 记档。
- **什么条件停手**：没有真实捕获件 → incomplete，owner＝`lead`；`verifyStepEvidence` 只核存在或只核 ref/sha256 → 停 T033；改标 readback 仍被收下 → 停 T033 并判 fail；历史原字节被改 → 停并回滚。

### 验收 6：作者写卡三原件、问题消失与就近失败成对原件（AC-COST-001）

对应包十五第 11 行，只证 T034 的写卡步骤声明、记录格式与 store 校验；写卡读取面由 P8/T022 消费。

- **怎么验**：真实写卡。用 P9 之后下一张真实 Phase 卡的写卡现场（不是夹具卡）产生三份捕获原件；P9 写卡时该现场尚不存在，所以本条在 P9 内记 incomplete 与 owner=lead，不用夹具冒充“真实写卡”。
  一是目标原因的失败：跑目标断言/命令，记非零退出与原始失败签名，证明问题现在存在。
  二是样本真能读：打开验收要用的真实样本/输入，记路径、sha256 与一行“读到什么”，不是一条 `test -r`。
  三是写集与契约不冲突：跑真实写集/当前契约检查，记输出、冲突项与 owner。
  三份各带 `dispatch_id`、`observed_at`、`card_path`，且 `observed_at` 早于卡片提交时刻。
  写卡步骤在 `workflows/build-plan/steps.json` 声明三份与成对件为必需输入；`runtime/task/task-store.mjs` 的 `readAuthoringOriginals`/`verifyProblemPair` 读三份：三份齐、时间与派发对得上才放行；任务三那三份事后按基线重跑的回填件必须被拒 `AUTHORING_EVIDENCE_BACKFILLED`。写卡读取面归 P8/T022，按步骤声明消费并对回填件与不同源成对件具名拒绝；P9 不写 `phase-template.md`。
  再做问题消失成对验收：用成本账本的 `ledger_format_invalid: header` 作真实缺陷，改前捕获 RED（同一命令、同一输入、非零、原始签名），改后捕获 GREEN（同一命令、同一输入、0，原签名消失）。
  成对件带同一 `pair_id`、同 `command`、同 `cwd`、同 `input_sha256`；读回时命令能复放，RED 失败、GREEN 通过。
  负例：RED 取自历史基线重跑或输入 sha256 不同 → `PAIR_NOT_ADJACENT`。
- **测试数据从哪来**：P9 之后下一张真实 Phase 卡的写卡现场三份捕获（P9 内未发生，记 incomplete）；任务三 `quality/evidence/decision-maker/p05/card.md` 与事后回填件作负例；成本缺陷作真实 RED/GREEN；夹具会话与任务三旧账本副本作输入。
  不手写三原件，不用旧任务的失败当本次 RED，不用“文件存在”当样本可读。
- **怎样算通过**：独立读者读出下面四件。
  V6-1：三原件的 `dispatch_id`/`observed_at`/`card_path` 与写卡派发一致，时间早于卡片提交；缺一份或晚于提交判不合格。
  V6-2：任务三回填负例被拒 `AUTHORING_EVIDENCE_BACKFILLED`；只核文件名或存在不算。
  V6-3（问题消失）：RED/GREEN 的 command、argv、cwd、input_sha256 相同；RED 非零且带原始失败签名，GREEN 0 且该签名消失；命令能由读者复放。
  V6-4（就近失败）：RED 与 GREEN 在同一任务、同一命令、同一输入上前后相邻，`pair_id` 相同；历史基线 RED 或输入不同负例被拒 `PAIR_NOT_ADJACENT`。
  问题消失与就近失败两件不互相替代：前者判“原签名真的消失”，后者判“失败就发生在这次改动旁边”，缺一件该组不过。
- **证据是哪一份**：`quality/evidence/p9/authoring/three-originals.md` 写三份原件路径、时间、派发与读回。
  `quality/evidence/p9/authoring/backfill-negative.md` 写任务三回填件的拒收。
  `quality/evidence/p9/authoring/problem-disappearance-pair.md` 写成对件的命令、输入 sha256、RED/GREEN 原文与复放。
- **谁判**：`p9-authoring-reader`，未参与 T034；它读三原件、卡片、负例、成对件与成本缺陷原件。
  结论写进 `problem-disappearance-pair.md`，按 AC-COST-001 记档。
- **什么条件停手**：真实写卡现场没有捕获 → incomplete，owner＝`lead`；不得补写成“现场件”。
  RED 无法在改前取得 → incomplete，不用历史失败顶。
  成对件命令/输入不同或 GREEN 没让原签名消失 → 停 T034，回原作者补真实对；不改判据求绿。
  P8/T022 的写卡读取面未交 → 停端到端，记 blocked 与 owner=`p8-dev`，不代改 `phase-maker`/`phase-template`。

### 子面结论优先级

同一子面同时出现「A 判 fail」与「B 未交/未闭环」时，按下面写死：

- **B 未交或未闭环**：该子面整体记 **blocked**；A 的读数照记（pass/fail 都写进证据），但子面结论不判 pass，也不判 fail。
- **B 已交**：以 A 的结论定子面；A pass → 子面 pass，A fail → 子面 fail。

理由：B 没交，这一面的事没做完，不能替别人判“不通过”。子面 1 的 B=P8/T023 brief 读取面；子面 6 的 B=P8/T022 写卡读取面。其余子面的 B 面由本卡 T030/T033 自己交，不记 blocked。

### 每条验收的「根本没做」例子

每条验收都要能举一个“根本没做”的例子，并说明它为什么会被判不通过；举不出就是判据没写实。

| 验收 | 根本没做的例子 | 为什么会被判不通过 |
| --- | --- | --- |
| 验收 1 单元复盘 | 一个单元记录都没写，`readUnitReflection` 仍返回成功 | 必须抛 `UNIT_REFLECTION_MISSING`，1A 读数记 fail/没做；按优先级，B 未交 → 子面 1 blocked，B 已交 → 验收 1 不通过。P8 brief 端到端另列 blocked |
| 验收 2 阶段复盘 | 没有 `spec_analyze`、没有单元记录，`readStageReflection` 仍返回成功，或发布入口照样落交接件 | 必须抛 `STAGE_REFLECTION_MISSING`，2A/2B 读数记 fail；缺复盘仍发布即不合格 |
| 验收 3 成本账本 | 没有 `main-agent-cost.md`，`--record` 仍 exit 0 或写一行占位数字 | 缺账本应退 `COST_LEDGER_MISSING`；没有真实 `from`/`until` 与六项数字的成本行不算。写占位数字即不合格 |
| 验收 4 build-code 收口 | 收口步骤没有 `completion_evidence` 指针，`check-stage-steps` 仍报该步 present | 四阶段收口步骤必须读到 `quality/evidence/p9/<stage>-handoff.json`；读不到应具名失败。报 present 即不合格 |
| 验收 5 执行时证据 | 只给 `ref`/`sha256`，或 readback 改标 capture、`dispatch_id` 不匹配、`written_at` 回填，`appendStepEvidence` 仍收下 | 写入侧必须分别退 `STEP_EVIDENCE_RECEIPT_INCOMPLETE`／`STEP_EVIDENCE_NOT_AT_EXECUTION`／`STEP_EVIDENCE_DISPATCH_MISMATCH`／`STEP_EVIDENCE_BACKFILLED`；收下即不合格 |
| 验收 6 写卡三原件 | 一张卡没有目标失败、样本读取、写集冲突三份原件，也没有成对件，写卡门仍放行 | `readAuthoringOriginals`/`verifyProblemPair` 必须退 `AUTHORING_EVIDENCE_BACKFILLED`/`PAIR_NOT_ADJACENT`；没有真实写卡现场时记 incomplete，不能用夹具冒充 |

### 哪些答案一律不算通过？

下面几条出现即判该组不合格，不用再读别的：

- 只用“brief 里出现了某个词”判复盘进了派发；要看读者能否逐项复述并打开同一记录。
- 只数单元记录条数、只数声明步条数或只数交接份数判完成；条数只作观察，不作通过。
- 只判文件存在、只判命令退出 0、只判收据 sha256 对；要看收据类型、派发编号、写入时刻与原件语义。
- 拿旧一轮的 RED、旧任务交接、旧账本行或收口补录件顶这一轮。
- 拿实现者自述、模板占位或“未执行”照发当效果。
- 迁移时把坏账本洗成好账本，或用旧摘要覆盖新账本。

### Phase 完成的判据是什么？

本 Phase 的完成判据：P9 自己能交的四个子面（2、3、4、5）证据齐备且由具名读者判过；子面 1、6 的跨 Phase 读取面未交时记 blocked 并写明 owner 与恢复条件，交末验合并判。
`AC-COST-001` 由末验在 P10 后判，所以本卡不写“基本完成”，也不把跨 Phase 未交算成 P9 的未完成。
缺任一条证据，本 Phase 记未完成。
“产物文件都存在”不构成完成，只构成“可能做过”；证据文件存在但读不出六件流程的，按没有证据算。
每条 AC 未执行时记 incomplete；外部条件客观不存在记 unavailable 并给 owner 与恢复条件；不预填 pass。

## 为什么现在做，依据是什么？

五任务审计把问题说得很直接：八十一个机制只有二十四个真跑，五十七个没真跑；P9 负责包十五第 9–11 行，覆盖其中“记录一次没有，或留了没人读”的十一个病位。
这不是设计不好，是记录没有成为下一个动作的必需输入：复盘写在技能里，派发不读；交接写在技能里，却明写“不作 reflection 的消费者”；成本写在方法里，`--record` 直接退 1；证据在收口补录，声明步门照样放行。
P9 现在做，是因为这十一个病位正好挡住“这一轮凭什么说变好了”的证据链。再晚做，新 Phase 会继续用旧办法收口。

- **结果**：新任务的每次阶段收口都有可读的复盘、成本与交接；下一次派发读上一单元复盘；build-code 收口有交接；声明步与写卡现场只认执行时证据。
- **非目标**：不回溯补写历史任务，不重造旧交接，不把旧证据洗成新证据，不新增阶段或第二本账本。
- **与其它 Phase 的区别**：P5 管“单元总结怎么写”，P9 管“下一次派发必须读”；P6 管“交接怎么写”，P9 管“交接必须读复盘与成本”；任务四的声明步门管“退不退非零”，P9 管“证据是不是执行时产生”。
- **依据**：包十五第 9、10、11 行；任务一/三/四/五的真实 facts 与文件读数见“改动前”；`skills/stage-handoff/SKILL.md:8` 的原句；`tools/cli/measure-main-agent-cost.mjs:674` 的 `ledger_format_invalid: header`。

## 开始前读什么？

本节只列本 Phase 实际用到的锚点；没列进本表的材料不凭印象引用。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `decision-log.md#p15` | 逐行抄需求与意图，确定承接边界 | 写卡前 |
| `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录` | 读单元记录五问、三组只读行与头三行 | T029 前 |
| `skills/stage-handoff/SKILL.md:8`、`:60-83` | 读“不作 reflection 的消费者”原句与第五行格式 | T030 前 |
| `skills/decision-maker/scripts/dispatch.mjs` | 读 `verifyUpstreamEvidence` 与 brief 渲染 | T029 前 |
| `workflows/build-code/SKILL.md:257`、`:336` | 读 build-code 收口；`:336` 的“不再产出 stage-handoff”是 P7/T021 改写前的旧句，改写后按交接声明句读 | T032 前 |
| `tools/cli/measure-main-agent-cost.mjs:674-680`、`:699-760` | 读 `parseLedger` 与 `recordMeasurement` 的旧账本分流 | T031 前 |
| `runtime/task/task-store.mjs` 的 `STEP_EVIDENCE_FIELDS` | 读证据项字段与 `appendStepEvidence` | T033 前 |
| `skills/spec-plan/templates/phase-template.md` 的“一条验收必须写哪六件”“每张任务卡怎么写” | 读六件与 18 个卡内标签 | T034 前 |
| 任务三 `main-agent-cost.md`、任务四/五 `facts.jsonl`、步骤证据收据 | 作真实负例与改动前读数 | 写卡与验收前 |

## 每个文件由谁改，先做什么？

先说清每个具体路径改什么、由谁持笔、谁消费。
P9 写索引 P9 行声明的写集：`measure-main-agent-cost.mjs`、`task-store.mjs`、两技能、四份根 `steps.json`、`stage-runtime.mjs` 的收口发布分支、`safe-write.appendRecord` 的交接拒收、`record-step-evidence.mjs` 的字段补传；`dispatch.mjs`、`check-stage-steps.mjs`、`phase-template.md` 是 P8/P7/P10 的读取面；`build-code/SKILL.md` 由 P3/P4/P5/P6/P7 串行共享，P9 只读；`stage-runtime.mjs` 的 pre-dispatch 段归 P8/T022，P9 不写。

- **新增**：`tests/contract/p9-unit-reflection-dispatch.test.mjs`、`tests/contract/p9-stage-reflection-handoff.test.mjs`、`tests/integration/p9-cost-ledger-migration.node-test.mjs`、`tests/integration/p9-build-code-closeout-handoff.test.mjs`、`tests/contract/p9-step-evidence-provenance.test.mjs`、`tests/contract/p9-authoring-originals.test.mjs`。
  这些是验证件，随对应 Task 落在任务测试目录；它们不改变上面生产路径的归属。
- **修改**（与 `phases/index.md` P9 行逐字一致）：
  `skills/stage-reflection/SKILL.md`（T029 单元记录，T030 阶段聚合，T034 写卡三原件与成对件记录格式；同一文件串行）。
  `skills/stage-handoff/SKILL.md`（T030；只改第 8 行、第五行、「下一步」行与成本行合同；T032 只读）。
  `runtime/task/task-store.mjs`（T029 单元记录读写，T030 阶段 `spec_analyze` 读写，T033 证据项字段与校验，T034 三原件/成对件读取与校验；同一文件串行）。
  `tools/cli/measure-main-agent-cost.mjs`（T031；旧摘要迁移、`--read` 与严格账本保留）。
  `workflows/make-decision/steps.json`、`workflows/build-plan/steps.json`、`workflows/build-prd/steps.json`、`workflows/build-code/steps.json`（T029 单元派发步骤必需输入，T030 阶段收口步骤必需输出，T032 build-code 收口必需交接，T033 声明步证据字段，T034 build-plan 写卡三原件/成对件必需输入；同一组文件串行；轻档 `workflows/make-decision/flows/*/steps.json` 未列入写集，T029 若要改须先列具体路径并同批改索引行）。
- **禁止改动**：`skills/decision-maker/scripts/dispatch.mjs`、`skills/decision-maker/templates/package-context.md`、`tools/cli/check-stage-steps.mjs`、`workflows/build-code/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`specs/archive/**`、`docs/archive/**`、历史任务 facts/证据、`decision-log.md`、`spec.md`、`phases/index.md`、P1–P8/P10 的卡；`stage-runtime.mjs` 的 pre-dispatch 段归 P8/T022。
  这些是 P7/P8/P10 的写集或只读历史；P9 只读作来源与消费面，不代改、不重造。
  本次写卡只写本文件；上面的修改路径是 P9 实施时的写集，不是本次改动。

- **读集**：包十五、P7/P8/P10 卡与索引 P9 行、两技能当前字节、成本工具、task-store、四份根 `steps.json`、`dispatch.mjs`、`check-stage-steps.mjs`、`stage-runtime.mjs`、`safe-write.mjs`、`record-step-evidence.mjs`、`build-code/SKILL.md`、`phase-template.md`、任务三/四/五 facts 与证据。
- **定序写主**：T029 → T030 → T034 串行写 `skills/stage-reflection/SKILL.md`；T030 先写阶段节，T029 不覆盖阶段节，T034 最后加记录格式。
  T029 → T030 → T033 → T034 串行写 `runtime/task/task-store.mjs`；T031 独立写成本工具。
  T029 → T030 → T032 → T033 → T034 串行写四份根 `steps.json`（make-decision／build-plan／build-prd／build-code）；同一文件不同步骤仍共享，不并行。
  `tools/cli/stage-runtime.mjs` 的写序：P7/T018 → P8/T022（pre-dispatch）→ P9/T030（收口发布分支与七项写入）→ P10（只读）；P9 不碰 pre-dispatch 段。
  落盘仍各自唯一 writer；冲突回 `lead`，不新建第二协调账本。
- **接口符号清单**：`tools/cli/measure-main-agent-cost.mjs` 的 `classifyLedgerText`、`migrateLegacyLedger`、`readCostLedger`；`runtime/task/task-store.mjs` 的 `writeUnitReflection`、`readUnitReflection`、`writeStageReflection`、`readStageReflection`、`STEP_EVIDENCE_FIELDS`、`appendStepEvidence`、`readAuthoringOriginals`、`verifyProblemPair`。
  `skills/stage-reflection/SKILL.md`、`skills/stage-handoff/SKILL.md` 与四份根 `steps.json` 是 Markdown/JSON 合同：符号不适用，理由是它们只声明阅读顺序与必需输入，不导出可执行符号；读取面在 P8/P7/P10。
- **合并责任**：`phase9-dev` 为唯一开发写主；跨 Task 冲突回 `lead`，按 T029→T030→T032→T033→T034 的共享顺序串行；失败换新执行者重做，不覆盖旧失败。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 跨 Phase 拒绝面（P8/P7/P10 的具名交付）

P9 只产 9–11 的记录、合同与步骤声明；真正让“缺了就拒绝”的读取面属于 P8/P7/P10。下面每项都是具名文件、接口和测试，不是 owner 字符串。未交时 P9 对应子面记 **blocked**，不记 pass，也不把 incomplete 当完成。

| 子面 | 读取面 owner | 具名交付（文件/接口/测试） | P9 验收怎么消费 | 未交时 |
| --- | --- | --- | --- | --- |
| 单元复盘→派发 | P8/T023 承接，已确认 | `skills/decision-maker/scripts/dispatch.mjs`：`unit_reflection` 进 `REQUIRED`，生成 `dispatch_id` 并写 brief，`verifyUnitReflection`/`renderUnitReflection`；测试 `p8-unit-reflection-dispatch.test.mjs` 断言缺记录退 `UNIT_REFLECTION_MISSING`。P9 只产记录、步骤声明与 `readUnitReflection`，不替 P8 产校验与拒绝。 | 验收 1 调 P8/T023 的 brief 生成；记录/步骤声明/store 由 P9 证 | 子面 1 blocked，待 P8/T023 交回 |
| 阶段复盘→交接 | P9/T030（本卡） | `task-store` 的 `assertStageReflection`、`stage-runtime` 收口发布分支先断言再写、`spec_analyze` 七项生产者、`safe-write` 交接拒收与 bypass record、测试 `p9-stage-publish-gate.test.mjs` | 验收 2 的 2A 与 2B 都判 pass/fail | 无（本卡交） |
| build-code 收口 | P9 写 `steps.json`；`build-code/SKILL.md` 由 P3/P4/P5/P6/P7 串行共享，P9 只读；旧句改写归 P7/T021 | P9 的 `steps.json` `completion_evidence` 指向 `quality/evidence/p9/build-code-handoff.json`；`build-code/SKILL.md:336` 的「不再产出 stage-handoff」旧句由 P7/T021 在同一收口段改写成「收口产出并声明交接」，P9 不改、只读 | 验收 4 调 `check-stage-steps` 读 `completion_evidence`；改写后的收口段与步骤声明同源 | P7/T021 未交改写后的收口段时子面 4 记 blocked；已交则按验收 4 判 pass／fail |
| 声明步证据 | P9/T033（本卡）＋P8/T023 的 `dispatch_id` | `appendStepEvidence` 写入强制 `receipt_ref`/`receipt_kind=capture`/`dispatch_id`、store 盖 `written_at`；`verifyStepEvidence`、`verifyStepEvidenceProvenance`；`record-step-evidence.mjs` 补传字段；测试 `p9-step-evidence-provenance.test.mjs` | 验收 5 判写入拒绝与对账五件 | 无（P8/T023 已确认交 `dispatch_id`） |
| 写卡三原件 | P8/T022 承接，已确认（2026-11-28） | P9 交 `build-plan/steps.json` 必需输入、`stage-reflection` 记录格式、`task-store` 的 `readAuthoringOriginals`/`verifyProblemPair`；P8/T022 在 build-plan 第 6 步写卡判定里调这两个函数，并在 `p8-consumer-enforcement.test.mjs` 断言缺件、`AUTHORING_EVIDENCE_BACKFILLED` 与 `PAIR_NOT_ADJACENT`（`phase-template.md`、`phase-maker` 只读） | 验收 6 判 store 与步骤声明；端到端由 P8/T022 的读点判 | 子面 6 blocked，待 P8/T022 交回 |

P9 的 store 函数（`readUnitReflection`、`readStageReflection`、`assertStageReflection`、`verifyStepEvidence`、`verifyStepEvidenceProvenance`、`readAuthoringOriginals`、`verifyProblemPair`）只校验并抛出，不替代 P8 的入口。P8/T023 已确认承接单元派发四件，P8/T022 已确认承接写卡三原件读取面；两个 Task 交回前对应子面记 blocked，交回后按正反例判 pass／fail。
P9 的验收不能把跨 Phase 子面记成“incomplete 即完成”；子面 1 与 6 未交时记为 blocked 并移交末验，`AC-COST-001` 由末验在 P10 后合并判，不判 pass；本卡自己的四个子面必须逐项 pass/fail。

## 怎么验证？

先说清用什么真实输入和同一判定器判目标 RED 与 GREEN，怎样留下原始证据。
`gate_cmd` 是结构前置，只证明命令能跑、结构能读；它不产出验收结论。
本节只给形状；验收标准、读者与停手条件在“这一 Phase 怎么验收？”各组里。

开工前四要素清单：逐条需求与承接验收写明验证层、命令或数据、预期结果、失败条件。
四项缺一即未开工，不得用占位句补齐。
默认只跑本任务范围内受影响测试，不写全量重跑；跳过项写 unverified 加原因与影响面并留在分母。

下表是计划 RED/GREEN 形状，不是已执行事实；未采集时写 `unavailable — 原因`。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 单元复盘进入下一次派发 | T029 | RED | `node --test tests/contract/p9-unit-reflection-dispatch.test.mjs` 与 `1` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-unit-reflection-red.output` |
| 单元复盘进入下一次派发 | T029 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-unit-reflection-green.output` |
| 阶段复盘进入交接第五行 | T030 | RED | `node --test tests/contract/p9-stage-reflection-handoff.test.mjs` 与 `1` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-stage-reflection-red.output` |
| 阶段复盘进入交接第五行 | T030 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned green |
| 成本账本迁移与读数 | T031 | RED | `node --test tests/integration/p9-cost-ledger-migration.node-test.mjs` 与 `1`；当前真实 `--record` 对任务三旧摘要退 1 `ledger_format_invalid: header` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-cost-red.output` |
| 成本账本迁移与读数 | T031 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned green |
| build-code 收口有交接 | T032 | RED | `node --test tests/integration/p9-build-code-closeout-handoff.test.mjs` 与 `1` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-closeout-red.output` |
| build-code 收口有交接 | T032 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned green |
| 声明步只认执行时证据 | T033 | RED | `node --test tests/contract/p9-step-evidence-provenance.test.mjs` 与 `1` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-evidence-red.output` |
| 声明步只认执行时证据 | T033 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned green |
| 写卡三原件与成对失败 | T034 | RED | `node --test tests/contract/p9-authoring-originals.test.mjs` 与 `1` | ORACLE-P9-COST-READING 与 planned `quality/tests/p9-authoring-red.output` |
| 写卡三原件与成对失败 | T034 | GREEN | 同一命令与 `0` | ORACLE-P9-COST-READING 与 planned green |

RED 必须来自真实执行记录；取不到就写 `unavailable — 原因`，不得把草稿说成 RED。
每个 RED 写归因：目标行为失败、夹具/环境失败、本来就通过；只写命令与退出码不算写完。

### 失败了怎么办？

- **风险**：旧账本迁移写坏用户字节；触发是 notes 复制失败或未 `cmp` 就写账本。
- **影响**：任务三的人写成本摘要丢失，成本读数不可信。
- **缓解**：notes 只 create-only，先 `cmp`/sha256 再写账本表头；任一步失败停 T031，保留旧文件与失败原件。
- **回滚**：`phase9-dev` 只撤 T031 的 hunk；把 notes 原字节放回 `main-agent-cost.md`，删除只写表头的新账本；原失败与旧字节保留。
- **补救与交接**：无法回滚时由 `phase9-dev` 用 notes 重建旧文件，`lead` 复核；下游交接明写“成本迁移未完成”与恢复条件。
- **触发条件**：notes 与原文件 sha256 不同、账本覆盖旧摘要、或 malformed 检查被放宽时立即回滚。
- **预演失败**：
  一，`phase9-dev` 在 T031 迁移中看到 `COST_LEDGER_WRITE_FAILED`，在宣布完成前检查 notes 与旧文件 sha256 相同、原账本未生成，停 T031 报 `lead`，不用部分写入冒成功。
  二，`p9-handoff-reader` 在验收 2 看到 `STAGE_REFLECTION_MISSING` 且交接目录无新件，在接受“未执行”前核对阶段状态是 incomplete，停 T030 回单元作者补记录，不手写第五行。
  三，`p9-evidence-reader` 在验收 5 看到负例退 `STEP_EVIDENCE_BACKFILLED`、正例也退非零，在判门前先核对收据 `receipt_kind` 与 `dispatch_id`，停 T033 修门，不用“跑过一次”冒 GREEN。

## 下一消费者拿什么继续？

- **下游**：阶段收口执行者从 T030/T032 取阶段行、交接第五行与成本行；下一单元派发者从 T029 取 `unit_reflection` 与 brief；最终验收者从六组验收取证据与负例；`phases/index.md` 的 P9 行与 `spec.md` 的 AC-COST-001 已由 `lead` 补入；P6 末验（任务号以 P6 卡为准）消费。
  残余/未闭环：P8/T023 已承接单元派发，P8/T022 已承接写卡读取面（交回前子面 6 记 blocked，owner=`p8-dev`）；P9 真实执行证据未产生（owner=`phase9-dev`，恢复条件=P9 执行产生真实记录）。发布门与七项生产者已由 T030 进本卡写集，不再挂 `lead`。
  这些残余不阻止 P9 设计交付，但最终验收前必须逐条消掉或记 incomplete 与 owner。
- 没有可交接的已核实执行事实时写 `N/A — 理由`；本卡只有计划事实，执行事实在任务事实库。

## 每张任务卡怎么写？

本卡六张卡按模板的 18 个标签写：`任务编号` + 17 个内容字段。
用户口语里的“17 字段”指 `任务编号` 之后的 17 项；本卡不合并、不改名，逐字保留模板标签，便于现有 reader 定位。
每张卡先写 8 个问题，再写机器字段；卡片在文件末机器块之前。
任务编号全任务唯一；P9 从 T029 起，按 `lead` 裁决用 T029–T034。
六张卡都绑 `FR-COST-001`、`AC-COST-001` 与 `ORACLE-P9-COST-READING`；每张只判 AC 的一个子面。
每张卡的文件/符号只写索引 P9 行写集里的具体路径；`dispatch.mjs`、`check-stage-steps.mjs`、`phase-template.md` 是 P8/P7/P10 的读取面；`build-code/SKILL.md` 由 P3/P4/P5/P6/P7 串行共享，P9 只读；`stage-runtime.mjs` 只写收口发布分支与 `:1541` 七项写入，pre-dispatch 段只读（P8/T022）。
非 G-2：六张卡都改四份根 `steps.json` 或 `runtime/task/task-store.mjs` 的可执行面；若实施后某张只剩 Markdown，按 G-2 写全六件（怎么验、数据、通过、证据、谁判、停手），不制造 RED。

### T029 — 让单元复盘记录成为派发步骤的必需输入

为什么做：任务四 13 个 Phase 只有 3 条单元记录，任务五应 9 实 1；派发步骤不读复盘，下一单元继续犯同一类错。
这条能解决是因为单元完成时记录、派发步骤声明必需输入、task-store 可读同一记录；对应包15-10，承接 AC-COST-001 的“复盘成为派发必需输入”子面。
不修的后果是复盘继续是“文件里的记录”，不是“下一次动作的输入”。

交付什么：单元完成时写一条带头三行、五问一行、三组只读行、`task_id`、`unit_slug`、`dispatch_id`、`observed_at` 的记录；`workflows/build-plan/steps.json` 与 `workflows/build-code/steps.json` 的派发步骤声明 `unit_reflection` 为必需输入；`task-store` 能读同一记录。**派发拒绝面 P8/T023 承接，已确认**：P8/T023 做 `unit_reflection`、`verifyUnitReflection`、`renderUnitReflection` 与 `p8-unit-reflection-dispatch.test.mjs`，生成 `dispatch_id`，缺记录退 `UNIT_REFLECTION_MISSING`。P9 只产记录、步骤声明与 `readUnitReflection`，不替 P8 产校验与拒绝；P8/T023 交回前，子面 1 记 blocked，不判 pass。
失败信号是 `UNIT_REFLECTION_MISSING`、`UNIT_REFLECTION_TASK_MISMATCH`、`UNIT_REFLECTION_STALE`；P8/T023 读取面未交时本卡只证记录与步骤声明，brief 端到端记 blocked，待 P8/T023 交回。

不做什么：不写 `dispatch.mjs`、`package-context.md` 或其它 P8 读取面；不新增复盘账本、第二套派发器、单元类型或“至少几条”阈值；不重写历史记录。
不改 `skills/unit-kernel` 字段字典、`wh-review` 审查语义或 `check-stage-steps` 退出语义。

前置：P5 交回的单元模式节与单元记录当前字节；P2/P8 的 `dispatch.mjs` 读取面当前字节（只读）；任务四/五的真实记录作负例。
没有真实单元完成事件时只做机制与负例，不伪造正例。

怎么做：先读 `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录`，把记录头三行、五问一行与三组只读行写成必需字段；加 `dispatch_id`，发出时刻即 `observed_at`；晋升项带 `command` 与 `cwd`，供第五行复放旧失败/当前通过。
再在 `runtime/task/task-store.mjs` 加 `readUnitReflection`：读取时核 `task_id`、`observed_at` 与三组行至少一组有实或“无＋理由”；记录由单元完成方法当场写 Markdown，不新增 store writer。调用点：`skills/stage-reflection/SKILL.md` 单元模式第 3 步写完后调 `readUnitReflection` 读回；P8/T023 在 `dispatch.mjs` 派发前调同一函数（已确认）。
先列四份根 `steps.json` 的所有派发步骤；有派发语义的步骤加 `required_inputs` 指向 `unit_reflection`，`observable_result` 写“brief 带上一单元晋升/驳回/未执行项”。make-decision/build-prd 没有独立派发步骤时写“不适用＋理由”，不沉默。步骤声明是 P8/T023 读取面的输入，P9 不写 `dispatch.mjs`。
P8/T023 读取面未交时，本卡验收只读记录、步骤声明与 store 读回，brief 端到端记 blocked，待 P8/T023 交回；不代改。

怎么验收：验收 1 的四件；先跑 `node --test tests/contract/p9-unit-reflection-dispatch.test.mjs` 取 RED，再实现取 GREEN。
命令只作前置；记录、步骤声明与 store 是否同源由 `p9-reflection-reader` 读回；brief 端到端由 P8/T023 的读取面消费；未交时记 blocked。

证据：planned `quality/tests/p9-unit-reflection-red.output`、`quality/tests/p9-unit-reflection-green.output`、`quality/evidence/p9/reflection/unit-dispatch-readback.md`、`quality/evidence/p9/reflection/unit-step-declaration.md`、`quality/evidence/p9/reflection/unit-dispatch-negative.md`。
未执行前 unavailable。

下游（含何时停）：P8/T023 的派发读取面取 `unit_reflection` 与步骤声明；T030 读单元记录字段做阶段聚合。
记录读不到、`task_id` 不符、`observed_at` 晚于派发开始、步骤未声明或 store 读回不同时停该派发，回 `phase9-dev` 修 T029；P8/T023 读取面缺时停 brief 端到端，待 P8/T023 交回，不代改。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T029
- **来源 / FR / AC**：包15-10“阶段复盘与单元复盘要成为派发与交接的必需输入”（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；R-068；current。
- **输入**：P5 的 `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录`；P8/T023 的 `dispatch.mjs` 读取面（已确认，只读）；任务四/五的 `quality/evidence/reflection/unit-*.md` 作负例；真实单元完成回传与真实派发步骤。
- **文件 / 符号**：`skills/stage-reflection/SKILL.md`（Markdown 合同：符号不适用，理由是本卡只加记录字段与阅读顺序，不导出可执行符号）；`workflows/build-plan/steps.json`、`workflows/build-code/steps.json`（JSON 步骤声明：符号不适用，理由是它们只声明必需输入与可观察结果）；`runtime/task/task-store.mjs`（`readUnitReflection`；记录由方法写，不新增 writer）。
- **动作**：先写单元记录头三行、五问一行、三组只读行与 `dispatch_id`；再加 store `readUnitReflection` 与读回；再在派发步骤声明 `unit_reflection` 必需输入与观察结果；调用点为方法第 3 步；P8/T023 的 dispatch 读取面已确认，不代改。
- **输出 / 失败**：记录可读写；步骤声明可解析；缺记录/错任务/过期分别退 `UNIT_REFLECTION_MISSING`、`UNIT_REFLECTION_TASK_MISMATCH`、`UNIT_REFLECTION_STALE`；P8/T023 读取面未交时 brief 端到端 blocked。
- **边界 / 禁止改动**：`skills/decision-maker/scripts/dispatch.mjs`、`skills/decision-maker/templates/package-context.md`、`skills/unit-kernel/**`、`skills/wh-review/**`、历史 `quality/evidence/reflection/**`；原因是 P8 读取面、字段字典、审查语义与只读历史。
- **依赖**：P8
- **测试层级 / 技能**：契约测试、真实任务集成、独立人读；主技能 `skills/backend-testing/SKILL.md`。契约测记录/步骤/store，集成测两单元，人读测记录与 brief 的同义性。
- **场景 / 夹具或服务**：正例两单元真实完成；反例缺记录、错 `task_id`、`observed_at` 晚于派发、步骤未声明、store 读回不同；夹具在临时任务根，`finally` 清理，不改历史字节。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-unit-reflection-dispatch.test.mjs`
- **预期退出码**：RED `1`（目标断言 `unit-reflection-required` 失败，不是 setup/收集失败）；GREEN `0`。本卡非纯 G-2；若实施后只剩 Markdown，按 G-2 写全六件，不制造 RED。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `unit-reflection-required`；当前 `steps.json` 的派发步骤没有 `unit_reflection` 必需输入、`task-store` 没有 `readUnitReflection`，测试断言“步骤声明可读且 store 读回同一记录”失败。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`unit-reflection-required` 成立：记录三组只读项可读、步骤声明含 `unit_reflection`、store 读回同字节；三个负例各退具名码。P8/T023 brief 端到端已确认，未交时 blocked。
- **证据**：planned `quality/tests/p9-unit-reflection-red.output`、`quality/tests/p9-unit-reflection-green.output`、`quality/evidence/p9/reflection/unit-dispatch-readback.md`、`quality/evidence/p9/reflection/unit-step-declaration.md`、`quality/evidence/p9/reflection/unit-dispatch-negative.md`；未执行前 unavailable。
- **覆盖上限**：只证“记录→步骤声明→store”链；不证 P8 brief 一定带、不证每类单元都会完成、不证记录内容质量。
- **停止 / 恢复**：记录不可读、`task_id` 不符、`observed_at` 晚于派发、步骤未声明、store 读回不同时停该派发；回 `phase9-dev` 修 T029；P8/T023 读取面缺时停 brief 端到端，保留旧 brief 与失败原件。
- **完成**：前置（不作完成条件）：RED/GREEN 同一判定器有真实 cwd、argv、exit 与原输出；负例可读。完成条件（只写效果）：两单元真实完成，记录三组只读项可读；派发步骤声明 `unit_reflection`；store 读回同一记录；三个负例都具名拒绝。P8/T023 brief 端到端已确认；未交时子面 1 记 blocked，不判 pass。当前未执行，记 incomplete。

### T030 — 让阶段复盘进入交接，并在发布入口缺复盘时拒发

为什么做：任务一/四/五的 build-code `spec_analyze` 是 null，交接第 8 行明写“不作 reflection 的消费者”；复盘写了，交接不读，等于没写。
这条能解决两层：合同层把第 8 行改成必需消费者、第五行/「下一步」/成本行有固定读法；机器层把发布门收进唯一收口入口——缺复盘先抛 `STAGE_REFLECTION_MISSING`，不落交接件，`spec_analyze` 七项由阶段行生产者写，直写旁路有断言令牌或具名 `bypass` record。
对应包15-9/10，承接 AC-COST-001 的“复盘进交接”与“缺复盘不发布”两个子面。

交付什么：`skills/stage-handoff/SKILL.md:8` 改成“是阶段复盘与成本读数的必需消费者”；第 60–83 行写第五行读 `spec_analyze.value`、「下一步」行引用晋升落点、成本行读账本；`skills/stage-reflection/SKILL.md` 写七项聚合合同；`runtime/task/task-store.mjs` 加 `readStageReflection` 与自由函数 `assertStageReflection`，并让阶段行写入生产 `spec_analyze` 七项（替换 `stage-runtime.mjs:1541` 的 null）；`tools/cli/stage-runtime.mjs` 的收口发布分支改成先断言再 `appendRecord`；`runtime/interface/safe-write.mjs` 对 `quality/evidence/handoff/` 直写要求同一断言令牌，缺令牌时写具名 `bypass` record。零单元阶段的“未执行”形只在 `stage-reflection` 合同定义一次，发布门读同一处。

不做什么：不写 `tools/cli/check-stage-steps.mjs` 的退出语义、`workflows/build-code/SKILL.md`、`phase-template.md`；不新增公共 `run --action` 路由、第二本复盘账本或第二个发布入口；不改 `stage-runtime` 的 pre-dispatch 段（归 P8/T022）；不替历史阶段补写复盘。

前置：P6 的 `skills/stage-handoff/SKILL.md` 当前字节；`runtime/task/task-store.mjs` 的阶段行写入与 `appendRecord`；`stage-runtime.mjs` 收口发布分支与 `:1541` 的 null 写入；`runtime/interface/safe-write.mjs` 的 `appendRecord`；任务四/五的事实行作负例。
没有真实阶段收口时只做合同、store 与受控夹具。

怎么做：先改第 8 行与第 60–83 行的合同文字；第五行读 `spec_analyze.value` 七项，「下一步」行引用晋升落点，成本行读 T031 的账本行。
再在 `runtime/task/task-store.mjs` 加 `readStageReflection`：读当前阶段行七项与记录引用，缺记录抛 `STAGE_REFLECTION_MISSING`；不新增 writer，阶段行仍由既有 `writeStageRow` 写。
**五项落地（缺一不可）**：

1. `task-store` 新建 `assertStageReflection(taskRoot, stage)` 自由函数，不是 TaskHandle 方法；读七项与记录引用，缺任一抛 `STAGE_REFLECTION_MISSING`。
2. `stage-runtime.mjs` 的既有收口发布分支（`appendRecord` 前）调同一函数；不新增公共 action，`run --action=execute` 照旧。
3. `spec_analyze` 七项生产者替换 `stage-runtime.mjs:1541` 的 null。
4. `safe-write.appendRecord` 对 `quality/evidence/handoff/` 目标核断言令牌；无令牌的直写写 `quality/evidence/closeout/external-writes/` 具名 `bypass` record（谁、何时、为何），不静默放过。
5. 零单元阶段的“未执行”形只在 `stage-reflection` 合同定义一次；发布门读同一处，不另写一套。
owner=`phase9-dev`；五项都有真实代码与测试，`stage-handoff` 调用同一入口。

怎么验收：验收 2 的 2A 判已有阶段行七项、`readStageReflection` 与合同文字；2B 判缺复盘拒发、补齐后一次发布、旁路 record 三件。
先跑 `node --test tests/contract/p9-stage-reflection-handoff.test.mjs` 取 RED，再实现取 GREEN；命令只作合同/reader 前置。

证据：planned `quality/tests/p9-stage-reflection-red.output`、green、`quality/evidence/p9/reflection/stage-row.json`、`quality/evidence/p9/reflection/handoff-fifth-line.md`、`quality/evidence/p9/reflection/stage-negative.md`、`quality/evidence/p9/reflection/stage-blocked.md`、`quality/evidence/p9/reflection/publish-gate.md`。
未执行前 unavailable。

下游（含何时停）：T032 读第五行与成本行合同声明；P6 末验（任务号以 P6 卡为准）读阶段行与记录。
合同或 store 读不出、第五行不同义、缺记录仍发得出去、旁路无 record 时停 T030；回 `phase9-dev`，保留旧交接与失败原件；不拿合同说法冒机器门。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T030
- **来源 / FR / AC**：包15-9“每个阶段收口必须有成本读数”、包15-10“阶段复盘与单元复盘要成为派发与交接的必需输入”（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；R-068；current。
- **输入**：T029 的单元记录字段；T031 的成本行格式；P6 的 `skills/stage-handoff/SKILL.md` 当前字节；任务四/五阶段行作负例；真实阶段收口与真实单元记录。
- **文件 / 符号**：`skills/stage-handoff/SKILL.md`、`skills/stage-reflection/SKILL.md`（Markdown 合同：符号不适用，理由是它们只写阅读顺序、第五行与聚合格式，不导出可执行符号）；`runtime/task/task-store.mjs`（`readStageReflection`、`assertStageReflection`、阶段行七项生产者）；`tools/cli/stage-runtime.mjs`（收口发布分支、`:1541` 七项写入）；`runtime/interface/safe-write.mjs`（`appendRecord` 的交接拒收与 bypass record）。
- **动作**：改第 8 行与第 60–83 行；写七项合同；第五行逐项读聚合，「下一步」行引用晋升落点；成本行读账本；store 加 `readStageReflection`、`assertStageReflection` 与七项生产者；`stage-runtime` 收口分支先断言再写；`safe-write` 拒收无令牌交接并留 bypass record；五项落地写进 `publish-gate.md`。
- **输出 / 失败**：合同文字可读；`readStageReflection` 与 `assertStageReflection` 缺记录抛 `STAGE_REFLECTION_MISSING`；缺复盘发布退非零且无新交接件；旁路有具名 record。
- **边界 / 禁止改动**：`tools/cli/check-stage-steps.mjs` 的退出语义（P7）、`workflows/build-code/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`stage-runtime` 的 pre-dispatch 段（P8/T022）、P6 的十四包终验、历史交接、其它 Phase 卡；原因是写主分属、人读合同与只读历史。
- **依赖**：P8；本 Phase 更早 Task T029（成本行格式按接口约定并行，不阻塞本卡起步）
- **测试层级 / 技能**：契约测试、真实阶段收口集成、独立人读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例两单元真实收口后发布一次；反例删一条记录、空 `spec_analyze`、第五行占位、有记录写“未执行”、缺记录发布、重复发布、无令牌直写。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-stage-publish-gate.test.mjs`
- **预期退出码**：RED `1`（目标断言 `handoff-contract-consumer` 失败，不是 setup/收集失败）；GREEN `0`。发布门测试 RED 为「缺复盘仍发布退 0」，GREEN 为退非零且无新件。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `handoff-contract-consumer`；当前 `skills/stage-handoff/SKILL.md:8` 写“不作 reflection 的消费者”，测试断言“第 8 行是必需消费者、第五行读七项”失败；发布门断言“缺复盘不发布”当前也失败（可直写）。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`handoff-contract-consumer` 成立：第 8 行是消费者、第五行读七项、`readStageReflection` 可读；发布门拒发、一次发布、旁路 record 三件成立。
- **证据**：planned `quality/tests/p9-stage-reflection-red.output`、green、`quality/evidence/p9/reflection/stage-row.json`、`handoff-fifth-line.md`、`stage-negative.md`、`stage-blocked.md`、`publish-gate.md`。
- **覆盖上限**：只证合同、store reader、七项生产者与唯一收口发布入口；不证 `safe-write` 之外的所有直写调用点、不证零单元冲突在历史材料上已解、不证其它发布路径存在。
- **停止 / 恢复**：合同或 store 读不出、第五行不同义、缺记录仍发得出去、旁路无 record 时停 T030；回 `phase9-dev`；旧交接与失败原件保留。
- **完成**：前置：RED/GREEN 有真实捕获，合同/负例可读。完成条件：第 8 行是必需消费者；第五行/「下一步」/成本行合同可读；`readStageReflection` 缺记录抛具名码。发布门、七项生产者与旁路 record 都判；任一 fail → 子面 2 不通过。当前未执行，记 incomplete。

### T031 — 让成本账本从旧摘要迁移并可读回

为什么做：任务三 `main-agent-cost.md` 是 7 行人写摘要，`--record` 直接退 1 `ledger_format_invalid: header`；任务五根本没有账本。成本读数 0 次，预算读数也从未发生。
这条能解决是因为先原样保存旧摘要，再写一个严格账本，`--record` 与 `--read` 都有真实行；对应包15-9，承接 AC-COST-001 的“成本读数”子面。
不修的后果是每次 stage 末的成本入口都退 1，交接与收口永远拿不到成本行。

交付什么：旧摘要字节原样进 `main-agent-cost-notes.md`；`main-agent-cost.md` 是固定表头＋一条真实行；迁移可安全重试：notes 与旧摘要同字节视为已完成步骤，不同则停 `LEDGER_MIGRATION_CONFLICT`；表头原子发布；`--read` 返回活动分钟、命令数、外部等待、输入/输出 token、步骤、子代理调用，`--phase-card` 可选时附 budget，否则 not_reported；交接成本行读同一行；缺账本退 `COST_LEDGER_MISSING`，只有表头退 `COST_LEDGER_EMPTY`。迁移只保全旧摘要字节，历史读数不进入账本，历史阶段仍是 0。
失败信号是覆盖旧摘要、把坏账本洗成好账本、或用 0/占位补缺报。

不做什么：不覆盖旧摘要、不放宽 27 列/表头/截断检查、不新增第二个成本账本、不改既有冻结测试、不把缺报写成 0；不写 `stage-handoff`（T030 已写）。

前置：任务三 `main-agent-cost.md` 真实副本；任务一的有效账本作正例；`tests/fixtures/main-agent-cost` 会话夹具；P9 的 `phase_budget` 数字。
真实 `--start-ref` 不可读时只做迁移与负例，不伪造首行。

怎么做：先读 `parseLedger` 与 `recordMeasurement`；在 `parseArgs`（当前 `:451`）加 `--migrate`、`--read`、`--phase-card` 三个模式；在 `recordMeasurement` 前分流：首行逐字 `# 主会话成本（近似）`、7 行形状且无表格时退 `LEDGER_MIGRATION_REQUIRED`，打印 `--migrate` 命令，不写字节；其余非表格坏件与以 `|` 开头但表头不符的坏账本仍退 `ledger_format_invalid`。
加 `--migrate`：在同一 `task.withRecordLock("main-agent-cost")` 内 create-only 写 `main-agent-cost-notes.md`，`cmp`/sha256 相同后原子发布表头与分隔行；任一步失败停，不写账本数据行，不另建锁。重试时 notes 已存在且同字节就跳过写 notes，不同字节停 `LEDGER_MIGRATION_CONFLICT` 并保留两份。
加 `--read`：解析最新行，返回活动分钟、命令数、外部等待、输入/输出 token、步骤、子代理调用；`--phase-card` 可选，解析 `phase_budget` 时附 budget，否则 `budget: not_reported` 与 owner；只有表头返回 `COST_LEDGER_EMPTY`。迁移只保全字节，历史读数不进入账本。
保留现有 malformed/truncated/column 检查；只在首行逐字是 `# 主会话成本（近似）`、7 行旧摘要形状且无表格这一窄情况走迁移；BOM/前导空行/截断首行的非表格坏件仍走 `malformed`。
交接成本行读 `--read` 的同一次输出，不自己重算。

怎么验收：验收 3 的五件；先跑 `node --test tests/integration/p9-cost-ledger-migration.node-test.mjs` 取 RED，再实现取 GREEN。
当前真实 `--record` 对任务三旧摘要退 1 是 RED 的真实读数；命令只作前置，字节是否原样、行是否真实由 `p9-cost-reader` 读回。

证据：planned `quality/tests/p9-cost-red.output`、green、`quality/evidence/p9/cost/legacy-before.sha256`、`legacy-after-notes.sha256`、`record-readback.json`、`handoff-cost-line.md`、`cost-negative.md`、`migration-retry.json`。
未执行前 unavailable。

下游（含何时停）：T030 读成本行；T032 读收口成本声明；P6 末验（任务号以 P6 卡为准）读账本与交接。
旧字节不能原样复制、start-ref 不可读、malformed 检查被放宽时停 T031；回 `phase9-dev`，保留旧文件与失败原件。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T031
- **来源 / FR / AC**：包15-9“每个阶段收口必须有成本读数：活动分钟、命令数、外部等待”（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；R-068；current。
- **输入**：任务三 `main-agent-cost.md` 真实副本（首行 `# 主会话成本（近似）`）；任务一有效账本；`tests/fixtures/main-agent-cost` 会话夹具；P9 `phase_budget`；真实 start-ref。
- **文件 / 符号**：`tools/cli/measure-main-agent-cost.mjs`；符号：`classifyLedgerText`、`migrateLegacyLedger`、`readCostLedger`；只读 `parseLedger`、`recordMeasurement`、`LEDGER_HEADER`。
- **动作**：`parseArgs` 加 `--migrate`/`--read`/`--phase-card`；首行逐字是 `# 主会话成本（近似）`、7 行形状且无表格的旧摘要退 `LEDGER_MIGRATION_REQUIRED` 不动字节；`--migrate` 原样写 notes 再写表头；`--record` 追加真实行；`--read` 返回六项与预算；交接成本行读同一次输出；保留 malformed 检查。
- **输出 / 失败**：notes 字节等于旧摘要；账本表头＋真实行；`--read` 六项可读；缺账本 `COST_LEDGER_MISSING`；坏账本仍 `ledger_format_invalid`；迁移冲突 `LEDGER_MIGRATION_CONFLICT`；缺预算 incomplete。
- **边界 / 禁止改动**：既有冻结测试、`parseLedger` 的 27 列检查、`main-agent-cost.md` 旧字节、其它任务账本、`skills/stage-handoff`（T030）；原因是完整性与历史只读。
- **依赖**：P8
- **测试层级 / 技能**：集成测试、真实 CLI 复放、独立人读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例旧摘要副本→迁移→首行→读回；反例覆盖旧摘要、坏表头、截断行、列数不符、start-ref 缺失、缺账本；临时任务根 `finally` 清理。
- **RED/GREEN 门禁命令**：`node --test tests/integration/p9-cost-ledger-migration.node-test.mjs`
- **预期退出码**：RED `1`（目标断言 `legacy-ledger-migration` 失败，不是 setup/收集失败）；GREEN `0`。本卡非纯 G-2；若实施后只剩 Markdown，按 G-2 写全六件，不制造 RED。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `legacy-ledger-migration`；当前对任务三旧摘要的 `--record` 退 1 `ledger_format_invalid: header`，测试断言“迁移后 notes 原样、账本可记录、可读回”失败。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`legacy-ledger-migration` 成立：notes 字节相同、账本行真实、`--read` 六项与行一致、缺账本具名拒绝、坏账本仍拒。
- **证据**：planned `quality/tests/p9-cost-red.output`、green、`quality/evidence/p9/cost/legacy-before.sha256`、`legacy-after-notes.sha256`、`record-readback.json`、`handoff-cost-line.md`、`cost-negative.md`、`migration-retry.json`。
- **覆盖上限**：只证旧摘要迁移与读数；不证 token 绝对准确、不证所有会话来源、不证历史补账。
- **停止 / 恢复**：notes 与旧文件不同、账本覆盖旧摘要、start-ref 不可读、malformed 放宽时停 T031；回 `phase9-dev`；旧文件与失败原件保留，不伪造数字。
- **完成**：前置：RED/GREEN 有真实捕获，旧副本与夹具可读。完成条件：notes 字节相同；账本表头＋真实行；`--read` 六项与行一致；交接成本行同源；缺账本拒绝；中途失败后同命令重试成功且 notes 未重写；独立读者按 AC-COST-001 成本子面记 pass。当前未执行，记 incomplete。

### T032 — 让 build-code 收口步骤声明必需交接

为什么做：任务五 build-code 阶段 0 份交接；`workflows/build-code/SKILL.md:336` 在 P7/T021 改写前明写“不再产出 stage-handoff”。复盘与成本没有消费者，收口照样过。
这条能解决是因为 build-code 的收口步骤在 `steps.json` 里声明交接为必需输出，交接合同由 T030 定义；对应包15-9/10，承接 AC-COST-001 的“build-code 收口”子面。
不修的后果是 build-code 永远没有可定位的交接，下一读者只能从旧聊天或旧件猜。

交付什么：`workflows/make-decision/steps.json`、`workflows/build-plan/steps.json`、`workflows/build-prd/steps.json`、`workflows/build-code/steps.json` 四个收口步骤各加同一 `completion_evidence` 指针，指向固定 `quality/evidence/p9/<stage>-handoff.json`；指针含 `{handoff_path, handoff_sha256, fifth_line_ref, cost_line_ref, spec_analyze_ref}`。`check-stage-steps` 读到指针才算 present；不用恒为 false 的 `task_original_ref`。验收 4 先做 build-code 正例，另两个阶段同形同 reader 抽读；第二次收口新增不可变件；缺复盘/缺成本退具名非零、无新件、阶段状态不写 succeeded。
失败信号是 0 份交接、覆盖旧件、缺记录仍 succeeded。

不做什么：不写 `workflows/build-code/SKILL.md`、`stage-runtime.mjs` 或 `check-stage-steps.mjs`；不覆盖旧交接、不复用旧件、不改 P6 的十四包终验、不改 `stage-handoff` 的 13 区块人读合同。

前置：T030 的第五行/「下一步」/成本行合同；T031 的成本行；P6 的 `skills/stage-handoff/SKILL.md` 当前字节（只读）；真实 build-code 阶段行、单元记录与账本。
没有真实 build-code 收口时只做机制与负例。

怎么做：先读 `workflows/build-code/steps.json` 的收口步骤与 `skills/stage-handoff/SKILL.md` 的第五行/成本行合同。
在 `workflows/make-decision/steps.json`、`workflows/build-plan/steps.json`、`workflows/build-prd/steps.json`、`workflows/build-code/steps.json` 四个收口步骤各加 `completion_evidence`：固定指针 `quality/evidence/p9/<stage>-handoff.json`，内容五项 `{handoff_path, handoff_sha256, fifth_line_ref, cost_line_ref, spec_analyze_ref}`；`observable_result` 写“指针文件可读，第五行/「下一步」/成本行可回原件”。
步骤声明是待 P8/T022 确认的输入；`build-code/SKILL.md` 由 P3/P4/P5/P6/P7 串行共享，P9 只读，不写旧句，也不写 `stage-runtime.mjs`。
收口负例：缺记录/缺成本时步骤声明要求具名非零、无新件、阶段状态不写 succeeded；旧交接不得当本次成功。
交接端到端由 T030 的发布入口判；T030 未交时该半记 incomplete（前置未完成），不拿 P8 的读点顶。

怎么验收：验收 4 的四件；先跑 `node --test tests/integration/p9-build-code-closeout-handoff.test.mjs` 取 RED，再实现取 GREEN。
命令只作前置；步骤声明是否含必需输出、负例是否无新件由 `p9-closeout-reader` 读回；声明由 `check-stage-steps` 与 P6/T014 读，交接正文由 P8/T026 读（它读 envelope，不读步骤声明）。

证据：planned `quality/tests/p9-closeout-red.output`、green、`quality/evidence/p9/closeout/handoff-closeout.md`、`handoff-negative.md`、`quality/evidence/handoff/` 下收口返回的真实文件。
未执行前 unavailable。

下游（含何时停）：P6 末验（任务号以 P6 卡为准）取 build-code 交接与步骤声明；P8/T026 取交接正文（envelope）。
0 份交接、覆盖旧件、缺记录仍 succeeded、步骤声明缺必需输出时停 T032；回 `phase9-dev`，保留旧件与失败原件；T030 未交时停端到端，记 incomplete。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T032
- **来源 / FR / AC**：包15-9、包15-10（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；R-068；current。
- **输入**：T030 的第五行/「下一步」/成本行合同；T031 的成本行；P6 的 `skills/stage-handoff/SKILL.md`（只读）；真实 build-code 阶段行、单元记录、账本；旧任务 0 份 build-code 交接作负例。
- **文件 / 符号**：`workflows/make-decision/steps.json`、`workflows/build-plan/steps.json`、`workflows/build-prd/steps.json`、`workflows/build-code/steps.json`（JSON 步骤声明：符号不适用，理由是它们只声明收口 `completion_evidence`）；`skills/stage-handoff/SKILL.md`（Markdown 合同：符号不适用，理由是 T030 已写、T032 只读消费）。
- **动作**：在四个收口步骤各加 `completion_evidence` 固定指针（`build-code` 先做正例，另三个同形）；指针五项；观察结果写指针可读与三行可回原件；负例要求具名非零、无新件、不写 succeeded；声明由 `check-stage-steps` 与 P6/T014 只读消费，交接正文由 P8/T026 只读。
- **输出 / 失败**：步骤声明含交接必需输出；缺记录 `STAGE_REFLECTION_MISSING`、缺成本 `COST_LEDGER_MISSING`，均无新件；第二次收口新增不可变件。
- **边界 / 禁止改动**：`workflows/build-code/SKILL.md`、`tools/cli/check-stage-steps.mjs`、P6 十四包终验、旧交接、其它阶段收口；原因是 `build-code/SKILL.md` 由 P3/P4/P5/P6/P7 串行共享、P9 只读；另含 P8/P7/P10 读取面与只读历史；`stage-runtime.mjs` 的发布分支归 T030，T032 只读。
- **依赖**：P8；本 Phase 更早 Task T030、T031
- **测试层级 / 技能**：集成测试、真实阶段收口、独立人读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例真实 build-code 收口两次；反例缺记录、缺成本、旧件冒充、阶段写 succeeded 但无交接；临时任务根 `finally` 清理。
- **RED/GREEN 门禁命令**：`node --test tests/integration/p9-build-code-closeout-handoff.test.mjs`
- **预期退出码**：RED `1`（目标断言 `closeout-handoff-required` 失败，不是 setup/收集失败）；GREEN `0`。本卡非纯 G-2；若实施后只剩 Markdown，按 G-2 写全六件，不制造 RED。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `closeout-handoff-required`；当前 `workflows/build-code/steps.json` 收口步骤没有交接必需输出，测试断言“收口步骤声明交接与三行可读”失败。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`closeout-handoff-required` 成立：步骤声明含交接与 `spec_analyze`、负例无新件、阶段不写 succeeded；步骤声明另由 `check-stage-steps` 与 P6/T014 读，交接正文另由 T026 读。
- **证据**：planned `quality/tests/p9-closeout-red.output`、green、`quality/evidence/p9/closeout/handoff-closeout.md`、`handoff-negative.md`、`quality/evidence/handoff/` 下收口返回的真实文件。
- **覆盖上限**：只证 build-code 收口步骤声明；不证 P8/T026 与 P6/T014 的后续读取总在发生、不证其它阶段、不证历史件。
- **停止 / 恢复**：0 份、覆盖旧件、缺记录仍 succeeded、步骤声明缺必需输出时停 T032；回 `phase9-dev`；旧交接与失败原件保留；T030 未交时停端到端，记 incomplete。
- **完成**：前置：RED/GREEN 有真实捕获，阶段行/记录/账本可读。完成条件：收口步骤声明交接与 `spec_analyze`；负例具名拒绝且无新件；阶段状态不写 succeeded；`check-stage-steps` 与 P6/T014 有真实读回时才判该子面 pass，缺时记 incomplete 与 owner。当前未执行，记 incomplete。

### T033 — 让声明步证据在写入时只认执行时捕获

为什么做：任务四 27 份步骤证据（本卡复读 facts 内可见 12 条 `quality_evidence`）的收据都是 `2026-11-26-*-readback.json` 这类收口读回件；声明步门照样放行。11 个声明步形式齐备、实际没跑。
这条能解决是因为 `appendStepEvidence` 在写入时要求 `receipt_ref`、`receipt_kind=capture`、`dispatch_id`，并由 store 自己盖 `written_at`；读回件与改标件写不进去。P7 的退出语义仍归 P7，但“证据必须执行时产生”已在写入侧成立；对应包15-11，承接 AC-COST-001 的“执行时证据”子面。
不修的后果是“收口补录”继续冒充执行，下一轮还说不清哪步真跑。

交付什么：`task-store` 的 `appendStepEvidence` 在写入时强制 `receipt_ref`、`receipt_kind=capture`、`dispatch_id`，并由 store 盖章 `written_at`；`verifyStepEvidence` 核收据 `argv`/`cwd`/`exit_code`/`started_at` 与证据项 `command`/`exit_code` 一致；`verifyStepEvidenceProvenance` 核 `dispatch_id` 对真实派发、`written_at` 落在本次捕获窗口；`runtime/interface/record-step-evidence.mjs` 补传 `dispatch_id` 与 `receipt_kind`。读回件、改标件与回填件分别退 `STEP_EVIDENCE_NOT_AT_EXECUTION`、`STEP_EVIDENCE_DISPATCH_MISMATCH`、`STEP_EVIDENCE_BACKFILLED`。历史原字节只读、不迁移。
失败信号是 `STEP_EVIDENCE_BACKFILLED`、`STEP_EVIDENCE_RECEIPT_MISSING`、`STEP_EVIDENCE_DISPATCH_MISMATCH`、`STEP_EVIDENCE_STALE`。

不做什么：不写 `check-stage-steps.mjs` 的退出码或门语义（归 P7）；不新增第二道门、不建新账本、不改命令捕获本身、不把命令捕获当声明步证据、不写死 11 条。

前置：P8/T023 的 brief 提供 `dispatch_id`，已确认；任务四 facts 的收口读回件作负例；真实 `captureCommand` 夹具；四份根 `steps.json` 当前字节；`runtime/interface/record-step-evidence.mjs` 当前字节。
没有真实捕获件时只做负例与 store 校验，不伪造正例。

怎么做：先读 `runtime/task/task-store.mjs` 的 `STEP_EVIDENCE_FIELDS` 与 `appendStepEvidence`，加 `receipt_ref`、`receipt_kind`、`dispatch_id`、`written_at`、`brief_sha256` 字段；`written_at` 只由 store 在写入时生成，调用方传值即拒。写入时 `receipt_kind!=="capture"` 退 `STEP_EVIDENCE_NOT_AT_EXECUTION`，缺 `dispatch_id` 退 `STEP_EVIDENCE_DISPATCH_MISMATCH`。
加 `verifyStepEvidence`：加载 `receipt_ref`，核收据的 `argv`/`cwd`/`exit_code`/`started_at` 与证据项 `command`/`exit_code` 一致；缺任一抛 `STEP_EVIDENCE_RECEIPT_INCOMPLETE`。加 `verifyStepEvidenceProvenance`：`dispatch_id` 必须解析到当前任务真实派发记录，否则 `STEP_EVIDENCE_DISPATCH_MISMATCH`；`written_at` 必须不早于 `started_at`、不晚于阶段收口，超出捕获窗口给 `STEP_EVIDENCE_BACKFILLED` 或 `STEP_EVIDENCE_STALE`。
在四份根 `steps.json` 的声明步加 `required_evidence`：`receipt_ref`、`receipt_kind`、`dispatch_id`、`argv`、`cwd`、`exit_code`、`started_at`；`written_at` 由 store 生成，不列调用方必需字段。
`runtime/interface/record-step-evidence.mjs` 的写入路径补传 `dispatch_id` 与 `receipt_kind=capture`；旧调用不补即被拒，这是有意的破坏性收紧，不回填历史。P7 若要读更严数据，可调 `verifyStepEvidenceProvenance`，退出语义仍归 P7。

怎么验收：验收 5 的五件；先跑 `node --test tests/contract/p9-step-evidence-provenance.test.mjs` 取 RED，再实现取 GREEN。
命令只作前置；收据是否齐、改标与回填是否被拒由 `p9-evidence-reader` 读回。

证据：planned `quality/tests/p9-evidence-red.output`、green、`quality/evidence/p9/evidence/receipt-fields.md`、`relabeled-readback.md`、`receipt-readback.md`。
未执行前 unavailable。

下游（含何时停）：P7 的声明步门可读同一证据项；P6 末验（任务号以 P6 卡为准）读捕获收据。
store 只核存在、读回件放行、正例被误杀时停 T033；回 `phase9-dev`，保留原失败与旧证据；不改历史字节。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T033
- **来源 / FR / AC**：包15-11“证据必须执行时产生，收口补录的不算”（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；包15-1 的退出语义归 P7，本卡只补执行时证据来源；R-068；current。
- **输入**：P8/T023 的 brief 与 `dispatch_id`；任务四 facts 的 12 条可见 `quality_evidence`（审计 27 份）作负例；真实 `captureCommand` 夹具；四份根 `steps.json`；`runtime/interface/record-step-evidence.mjs`。
- **文件 / 符号**：`runtime/task/task-store.mjs`（`STEP_EVIDENCE_FIELDS`、`appendStepEvidence`、`verifyStepEvidence`、`verifyStepEvidenceProvenance`）；`runtime/interface/record-step-evidence.mjs`（写入时补传 `dispatch_id`、`receipt_kind`）；四份根 `steps.json`（JSON 步骤声明：符号不适用，理由是它只声明必需证据字段）。
- **动作**：证据项加强制字段 `receipt_ref`/`receipt_kind`/`dispatch_id` 与由 store 生成的 `written_at`；写入拒非 capture 与缺派发；`verifyStepEvidence` 核收据四项；`verifyStepEvidenceProvenance` 核真实派发与写入时刻窗口；`record-step-evidence.mjs` 补传字段；steps.json 声明必需证据；P9 不改 P7 退出码。
- **输出 / 失败**：收据四项齐且与证据项一致、`receipt_kind=capture`、`dispatch_id` 对上真实派发、`written_at` 在窗口内 → 通过；缺项 `STEP_EVIDENCE_RECEIPT_INCOMPLETE`；改标 `STEP_EVIDENCE_NOT_AT_EXECUTION`；派发不符 `STEP_EVIDENCE_DISPATCH_MISMATCH`；回填 `STEP_EVIDENCE_BACKFILLED`。
- **边界 / 禁止改动**：`tools/cli/check-stage-steps.mjs` 的退出语义、命令捕获本身、既有冻结测试、历史 facts、其它阶段证据；原因是 P7 写集与只读历史。
- **依赖**：P8；本 Phase 更早 Task T029、T030（task-store 串行）；`dispatch_id` 由 P8/T023 产出
- **测试层级 / 技能**：契约测试、真实捕获集成、独立人读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例真实捕获且字段齐；反例缺 `argv`/`cwd`/`exit_code`/`started_at`、只给 ref/sha256、readback 改标 capture、`dispatch_id` 不匹配、`written_at` 回填；临时任务根 `finally` 清理。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-step-evidence-provenance.test.mjs`
- **预期退出码**：RED `1`（目标断言 `execution-time-capture-only` 失败，不是 setup/收集失败）；GREEN `0`。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `execution-time-capture-only`；当前 `appendStepEvidence` 接受 readback 与改标件，测试断言“改标退 `STEP_EVIDENCE_NOT_AT_EXECUTION`、回填退 `STEP_EVIDENCE_BACKFILLED`”失败。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`execution-time-capture-only` 成立：真捕获通过，改标、派发不符与回填各退具名码；历史原字节不动。
- **证据**：planned `quality/tests/p9-evidence-red.output`、green、`quality/evidence/p9/evidence/receipt-fields.md`、`relabeled-readback.md`、`receipt-readback.md`。
- **覆盖上限**：只证声明步证据写入侧与 store 校验；不证所有旁路写入点、不证 P7 退出码、不证业务效果。
- **停止 / 恢复**：store 只核存在、读回件放行、正例被误杀时停 T033；回 `phase9-dev`；旧证据与失败原件保留，不改判据求绿。
- **完成**：前置：RED/GREEN 有真实捕获，负例/正例可读。完成条件：真捕获写入通过；改标、派发不符与回填各退具名码；steps.json 声明必需证据；历史原字节不动。发布门与七项生产者已由 T030 交，子面 5 可判 pass/fail。当前未执行，记 incomplete。

### T034 — 让写卡三原件与问题消失/就近失败成对件进入写卡步骤

为什么做：任务三的“目标原因失败、样本真能读、写集与契约不冲突”三份现场回执只在模板里，事后按基线重跑回填；任务五的“问题消失验收”没有“修复前失败、修复后通过”的成对原件，也没有“就近失败”的同命令、同输入、同任务成对件。
这条能解决是因为写卡步骤声明三原件与成对件为必需输入，task-store 读回并校验时间/派发/命令/输入；对应包15-11，承接 AC-COST-001 的“写卡现场与成对失败”子面。
不修的后果是“写卡时有真东西”和“问题真的消失”都只能靠自述。

交付什么：`workflows/build-plan/steps.json` 的写卡步骤声明三原件（目标失败、样本可读、写集/契约不冲突）与问题消失/就近失败成对件为必需输入；`skills/stage-reflection/SKILL.md` 写三原件与成对件的记录格式；`runtime/task/task-store.mjs` 的 `readAuthoringOriginals`/`verifyProblemPair` 读回并校验 `dispatch_id`、`observed_at`、`card_path`、`pair_id`、`command`、`argv`、`cwd`、`input_sha256`。**真实写卡读取面归 P8/T022，已确认**：build-plan 第 6 步写卡判定读 `steps.json` 必需输入并调这两个函数，正例放行、回填件与不同源成对件具名拒绝；P9 不写 `phase-maker`/`phase-template`，也不声称回填件已被真实写卡门拒绝（那一段由 P8/T022 证）。

不做什么：不写 `phase-maker/SKILL.md`、`spec-plan/SKILL.md`、`phase-template.md`（P8/T022 的读点与 P10 的写卡面）；不手写三原件、不用历史失败当本次 RED、不把“文件存在”当样本可读、不新增第二套验收账本、不改既有冻结断言。

前置：任务三 P05 卡与事后回填件作负例；成本缺陷作真实 RED/GREEN；`workflows/build-plan/steps.json`、`skills/stage-reflection/SKILL.md`、`runtime/task/task-store.mjs` 当前字节；P8/T022 的写卡读取面当前字节（只读）。
没有真实写卡现场时只做机制与负例。

怎么做：先读 `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录` 与 `workflows/build-plan/steps.json` 的写卡步骤，把三原件与成对件写成必需输入：目标失败、样本可读、写集/契约不冲突；问题消失 RED/GREEN 同 command/argv/cwd/input_sha256，就近失败同任务相邻且 `pair_id` 相同。
在 `skills/stage-reflection/SKILL.md` 加记录格式：三原件各带 `dispatch_id`、`observed_at`、`card_path`；成对件带 `pair_id`、RED/GREEN 结果与原始签名。
在 `runtime/task/task-store.mjs` 加 `readAuthoringOriginals`/`verifyProblemPair`：读回三原件与成对件，核时间早于卡片提交、派发对上、`command`/`argv`/`cwd`/`input_sha256` 相同；回填件抛 `AUTHORING_EVIDENCE_BACKFILLED`，历史基线/不同输入抛 `PAIR_NOT_ADJACENT`。调用点归 P8/T022（已确认）；P9 只提供 store 校验与步骤声明。
在 `workflows/build-plan/steps.json` 的写卡步骤加 `required_inputs` 指向三原件与成对件；步骤声明由 P9 自己落，读取面见上条缺口。
P8/T022 的读点未交时只证步骤声明、记录格式与 store，模板端到端记 blocked，待该 Task 交回；不代改。

怎么验收：验收 6 的四件；先跑 `node --test tests/contract/p9-authoring-originals.test.mjs` 取 RED，再实现取 GREEN。
命令只作前置；三原件是否现场、成对件是否同源由 `p9-authoring-reader` 读回；P8/T022 写卡读取面未交时端到端 blocked，owner=`p8-dev`。

证据：planned `quality/tests/p9-authoring-red.output`、green、`quality/evidence/p9/authoring/three-originals.md`、`backfill-negative.md`、`problem-disappearance-pair.md`。
未执行前 unavailable。

下游（含何时停）：写卡读取面由 P8/T022 承接（已确认）；P6 末验（任务号以 P6 卡为准）读两份原件。
三原件晚于卡片、样本只 `test -r`、成对件命令/输入不同、RED 来自历史基线、步骤未声明时停 T034；回 `phase9-dev`，保留旧失败与负例；P8/T022 读点未交时停端到端，记 blocked 与 owner=`p8-dev`。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T034
- **来源 / FR / AC**：包15-11“证据必须执行时产生，收口补录的不算”（`decision-log.md#p15`）；FR-COST-001；AC-COST-001；R-068；current。
- **输入**：任务三 P05 卡与事后回填件；成本缺陷真实 RED/GREEN；`workflows/build-plan/steps.json`、`skills/stage-reflection/SKILL.md`、`runtime/task/task-store.mjs` 当前字节；P8/T022 写卡读取面（只读）。
- **文件 / 符号**：`workflows/build-plan/steps.json`（JSON 步骤声明：符号不适用，理由是它只声明写卡必需输入）；`skills/stage-reflection/SKILL.md`（Markdown 记录格式：符号不适用，理由是它只写记录字段，不导出可执行符号）；`runtime/task/task-store.mjs`（`readAuthoringOriginals`、`verifyProblemPair`）；调用点归 P8/T022（已确认）。
- **动作**：写卡步骤声明三原件与成对件；stage-reflection 写记录格式；task-store 读回并核 dispatch/time/card/pair/command/argv/cwd/input；回填与历史基线具名拒绝；P8/T022 的写卡读点未交，交回后调用。
- **输出 / 失败**：store 对三原件/成对件可读并抛 `AUTHORING_EVIDENCE_BACKFILLED`/`PAIR_NOT_ADJACENT`；真实写卡门与模板读取面归 P8/T022，未交时端到端 blocked，不判 pass。
- **边界 / 禁止改动**：`skills/phase-maker/SKILL.md`、`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、既有六件、历史任务材料、其它 Phase 卡；原因是读取面未承接、模板合同与只读历史。
- **依赖**：P8；本 Phase 更早 Task T029、T031（task-store/steps 串行）
- **测试层级 / 技能**：契约测试、真实写卡现场、独立人读；主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：正例真实写卡三原件＋成本缺陷成对；反例任务三回填件、样本只 `test -r`、历史 RED、输入 sha256 不同、GREEN 原签名未消失；临时根 `finally` 清理。
- **RED/GREEN 门禁命令**：`node --test tests/contract/p9-authoring-originals.test.mjs`
- **预期退出码**：RED `1`（目标断言 `authoring-originals-required` 失败，不是 setup/收集失败）；GREEN `0`。本卡非纯 G-2；若实施后只剩 Markdown，按 G-2 写全六件，不制造 RED。
- **RED 目标失败**：ORACLE-P9-COST-READING 的断言 `authoring-originals-required`；当前 `workflows/build-plan/steps.json` 写卡步骤没有三原件/成对件必需输入，store 没有 `readAuthoringOriginals`/`verifyProblemPair`，测试断言“步骤声明可读、回填被拒、成对件同源”失败。
- **GREEN 判定器**：ORACLE-P9-COST-READING；同一命令通过，`authoring-originals-required` 成立：三原件时间/派发对上、回填被拒、问题消失同源、就近失败同任务相邻；P8/T022 模板面另由 T022 消费。
- **证据**：planned `quality/tests/p9-authoring-red.output`、green、`quality/evidence/p9/authoring/three-originals.md`、`backfill-negative.md`、`problem-disappearance-pair.md`。
- **覆盖上限**：只证写卡步骤声明、记录格式与 store 校验；不证 P8/T022 模板读者总在读、不证每张卡都有真实缺陷、不证样本代表生产。
- **停止 / 恢复**：三原件晚于卡片、样本只 `test -r`、成对件不同源、RED 来自历史基线、步骤未声明时停 T034；回 `phase9-dev`；旧失败与负例保留；P8/T022 读点未交时停端到端，记 blocked 与 owner=`p8-dev`。
- **完成**：前置：RED/GREEN 有真实捕获，负例可读。完成条件：store 能读三原件/成对件并抛具名码；真实写卡门、模板读取面与真实写卡现场归 P8/T022（已确认），未交时子面 6 记 blocked 并移交末验，不判 pass。当前未执行，记 incomplete。

## 派发预算

本节只描述写卡阶段的派发预算；执行阶段按内核 R2 的一开发一审查一测试另计。

- **各次派发做什么**：一次设计派发写本卡；一次独立读回核包十五对照、六组验收与写集；一次材料写作检查核模板形状；实施按 T029–T034 分组派发，每组一开发，审查与测试只读。
- **哪一段与谁并行**：T029 与 T031 写集互斥，可并行设计；T030 等 T029/T031 的字段约定，T032 等 T030/T031；T029 → T030 → T033 → T034 同写 `runtime/task/task-store.mjs`，四份根 `steps.json` 按 T029 → T030 → T032 → T033 → T034 串行。同一文件不并行写。
- **超过预算写理由**：若 T030 与 T032 合并，会同时改 `stage-reflection`、`stage-handoff`、`task-store`、`steps.json` 四个共享面，回修范围不可控；拆开是为独立验收与回修边界。代价是多一次派发；批准人 `lead`。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制，不写全仓上限；P9 每组一次独立审查，修复回原开发。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md` 的“回读契约”单列。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`；`AC-COST-001` 已由 `lead` 补入 `spec.md#Appendix A — 验收判据（唯一权威）`，追踪表 `R-068 | FR-COST-001 | AC-COST-001 | P9/T029 | ORACLE-P9-COST-READING`。
- **写入集**：`tools/cli/measure-main-agent-cost.mjs`；`skills/stage-reflection/SKILL.md`；`skills/stage-handoff/SKILL.md`；`runtime/task/task-store.mjs`；`workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；`workflows/build-prd/steps.json`；`workflows/build-code/steps.json`；`tools/cli/stage-runtime.mjs`（只写收口发布分支与 `:1541` 七项写入；pre-dispatch 段只读，归 P8/T022）；`runtime/interface/safe-write.mjs`（`appendRecord` 的交接拒收与 bypass record）；`runtime/interface/record-step-evidence.mjs`（写入补传 `dispatch_id`、`receipt_kind`）。
  六份验证件（四份 `tests/contract/p9-*.test.mjs`、两份 `tests/integration/p9-*.node-test.mjs`，逐份列名在索引 P9 行与「新增」清单）随对应 Task 落在任务测试目录，不改变上面生产路径的归属；`quality/evidence/p9/**` 是执行时证据，不预写。
  本卡编写只写本文件；上面路径是实施时的写集，不是本次改动。
- **依赖**：P8
- **消费者**：P6/T014 末验
- **gate_cmd**：`node --test tests/contract/p9-unit-reflection-dispatch.test.mjs tests/contract/p9-stage-reflection-handoff.test.mjs tests/contract/p9-stage-publish-gate.test.mjs tests/integration/p9-cost-ledger-migration.node-test.mjs tests/integration/p9-build-code-closeout-handoff.test.mjs tests/contract/p9-step-evidence-provenance.test.mjs tests/contract/p9-authoring-originals.test.mjs`
- **oracle**：ORACLE-P9-COST-READING
- **evidence_path**：planned: quality/evidence/p9/p9-ac-readback.md
- **STOP**：任一 Task 的 RED 不是目标断言、真实 start-ref 取不到、旧账本字节无法原样保留、迁移冲突被覆盖、交接缺复盘仍发布、声明步收据不是执行时捕获或 readback 改标被收下、作者三原件晚于卡片、成对原件命令或输入不同，停该 Task；回 `phase9-dev` 修，原始失败保留；不改判据求绿。
  历史任务只读，不补写、不重造、不拿旧件冒充；读不到 P8/T023 的读取面时只记该消费面 blocked，不代改 `dispatch.mjs`。
- **覆盖 AC**：AC-COST-001（`spec.md` Appendix A；追踪表 `R-068 | FR-COST-001 | AC-COST-001 | P9/T029 | ORACLE-P9-COST-READING`）。
- **Done**：前置（不作完成条件）：七条 gate_cmd 有真实 cwd、argv、exit 与原输出；结构检查与负例可读。
  完成条件（只写效果）：AC-COST-001 的六个子面各自由具名读者读回，正例与负例都成立。
  单元复盘记录与步骤必需输入可读；阶段行 `spec_analyze` 七项可读，交接第五行/「下一步」/成本行同源；旧摘要字节不变，账本可记录可读回；build-code 收口声明必需交接；声明步只认捕获收据；写卡三原件与问题消失/就近失败成对件在写入时产生、回填被拒。
  每个子面给现成档位与具名证据指针；未执行记 incomplete，缺外部条件记 unavailable 并给 owner 与恢复条件；不预填 pass，不用命令退出 0 代替读者结论。
  跨 Phase 子面（1、6）未交时记 blocked 并移交末验，不替别人判不通过；本卡自己的四个子面露败即 AC-COST-001 不判 pass；不把“设计交付”当 AC 兑现。
