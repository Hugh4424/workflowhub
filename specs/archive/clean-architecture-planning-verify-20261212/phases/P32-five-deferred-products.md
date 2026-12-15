# Phase P32 — 把「以后再说」的五件旁路各做一个能打开、能复跑或能照做的产物

读者：本 Phase 的执行者（run-phase 派来的开发、测试、文本写者）、独立审查者与测试者，以及要接手这五处的下一位包作者。
本卡只写本 Phase 的实现增量；全局目标在 `spec.md` 与 `quality/evidence/converge/P12/03-converge.md` 的十一格卡。
**编号说明**：本卡内「P12」指设计包、「P32」指它的交付 Phase；`phases/index.md` 已含 `P1` 与 `P21`–`P40` 全部行（依赖与消费者两列已改为 Phase 号，热文件写序见该文件「热文件 → 写序」）；本卡不改索引、不覆盖 `P1-skill-prune.md`。
**与上游的关系**：本包不写 spec、不写 AC 终稿；卡内 `AC-P32-00n` 是暂定号，主会话并入 `spec.md` 时定稿。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`kindSpecificGap`（`tools/cli/check-stage-steps.mjs:332`）与同文件 `:273` 的 `DECLARED_EVIDENCE_KINDS`（距比较器 59 行，不是相邻几行）；`kind` 词表正本在 `runtime/task/final-chain-runner.mjs:828` 的 `EVIDENCE_KINDS`。
- 第一动作与首改路径：**第一步是 T001（只写测试、先说红，不改实现）**；第一处实现改动是新增 `src/decision-chain/domain/legacy-choice-rule.mjs`（纯函数、零 import），第二处是 `tools/cli/check-stage-steps.mjs` 的 `kindSpecificGap` 新分支与 `runtime/task/final-chain-runner.mjs:828` 的词表加一项。
- 判错动作：先跑 T001 的红读数（`acceptance/V1-legacy/red/`）；再按 T002/T003 把 oracle 逐条转绿；某条在改前就绿 → 停下写「该门可能已存在」，不删断言。收尾跑 `node --test tests/contract/four-skill-wiring.test.mjs`，失败数必须仍是**基线 2 条**（`:231` 公开读取、`:380` catalog 挂载阶段），多一条就是本包把 kind 镜像改错了。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P12/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 12），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节（结果、非目标、与相邻 Phase 的区别、依据） |
| 本 Phase 服务哪些需求与意图？ | written | I1–I5 五行六列表 |
| 设计必须逐条有源 | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后读数、开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋四槽 |
| 开始前读什么？ | written | 锚点表 12 行 |
| 每个文件由谁改，先做什么？ | written | 写集三态＋共享文件串行表＋接口符号清单 |
| 每张任务卡怎么写？ | written | T001–T006（测试先行；五件按四种病分派） |
| 这一 Phase 怎么验收？ | written | 验收 1–7，排在任务卡之后 |
| 怎么验证？ | written | 三个测试面＋六条证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话与 P11/P27 的读者 |
| 验收 Phase 才能做的检查 | not-applicable | 末验收 Phase 才填；P32 不是末验 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导、选项与被否理由在 `quality/evidence/converge/P12/03-converge.md`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：五件「以后再说」的事各有一个能打开、能复跑或能照做的产物——
  1. **旧改选择点第一次有机器判据**：规划第 3 步出口与第 4 步入口各有一条真判据，读本题的旧改记录（影响清单存在性＋清单 sha256 与题面绑定＋未答不得写范围），缺件时步骤判不完成并点名缺哪一件；
  2. **T003 的另外五条路径各有可判形式**：E（跨版读回）与 F（两次 `status` 对账）各一条能在仓库里跑红的合同断言，A／B／C 各一份具名判者的人读协议（写清看什么、什么算过），并逐条写明哪条是机器、哪条是人读；
  3. **AC-DOC-003 有一份按当前字节判的判词**：带所判字节 sha256、带按当前字节真实复跑的六场景读数，旧判词标 `superseded` 且原件保留；
  4. **node:test 文件不再被 vitest 当空套件收**：33 个文件补进 `exclude`，并有一条能点名的防漂检查（再漏一个就红）；
  5. **T002 的状态与实物对齐**：一份更正件写清机器面 pass、下游读回已发生但带方法偏差、旧状态行的 owner，并附「重跑在当前权限下不可执行」的原输出。
- **非目标**：不写 spec、不写 AC 终稿、不改需求原文；不改 `phases/index.md`、`spec.md`、`decision-log.md`；不改任何 `specs/archive/**` 与历史证据文件（只新增更正件）；不改公共七类行为、不加 CLI 子命令、不改 `stage-runtime.mjs` 的动作名；不把四档全部接上（只接规划档；其余三档的同一句交主会话作待插入原文）；不改 P11 的三条恒红基线；不修 `four-skill-wiring.test.mjs` 的两条既有红（那是 P4/P9 面的旧债，本卡只要求不增加）。
- **与相邻 Phase 的区别**：`P24`／`P25` 管规划第 2–5 步／第 6–9 步的入口门与完成证据；`P27` 管「门在不在」的回归网；`P11` 管三条恒红基线化。**P32 不新增第二个判定对象、不改 `buildStepGate`、不改任何既有错误码**，只把一条已经写满的判据接成既有完成证据的一种 kind；但它确实会让规划第 3/4 步在旧改记录缺件时判不完成——这就是机检的本意，不许写成「不新增门」来掩盖（同源审查 S-F1 点名过这处措辞矛盾）。
- **依据**：
  - 需求 R32：`quality/evidence/requirements/consolidated-42.md:320`；意图翻译：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:395-405`；包定义：`quality/evidence/breakdown/package-context-pack.md:532-570`。
  - 审计一手结论：`quality/evidence/research/2026-12-12-005-phase-level-quality-audit.md:139`（T003 六条路径只有 1 条有机器测试）、`:161-164`（§④ P1 第 6/7/8 项）、`:176`（白名单缺口）；`quality/evidence/research/2026-12-12-002-prior-deliveries-audit.md:80-90`（B3 T002 状态、B4 白名单 28 个）、`:117-119`（三件另开的建议）。
  - 现状字节：`tests/contract/legacy-choice-gate.test.mjs:1-5`（自述只判文本）；`vitest.config.mjs:26-66`（逐个 exclude）；`runtime/task/final-chain-runner.mjs:828`（kind 词表正本）；`workflows/make-decision/flows/planning/steps.json:40-70`（第 3/4 步完成证据）。
  - 设计收敛与三条被否选项：`quality/evidence/converge/P12/03-converge.md` 第三节；两路审查与逐条处置：`quality/evidence/converge/P12/review/`。

## 本 Phase 服务哪些需求与意图？

| 子件 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| I1 | 「旧改题加机检（影响清单存在性＋题面 sha＋第 3→4 步消费）」（展示件 `:398`） | `consolidated-42.md:320`；审计 `:161`；`make-decision/SKILL.md:381-430` | 把已经写在技能正文里的八项判据接上机器：规划第 3 步出口判「清单在不在、题面 sha 是不是这张清单」，第 4 步入口判「有没有原答、未答有没有偷写范围」；缺件给具名缺口，不静默通过 | 规划任务的主持人｜第 3 步调研出口与第 4 步大纲入口｜`check-stage-steps.mjs --stage=make-decision --step=3 与 --step=4`｜缺件时步骤判不完成并点名 `LEGACY_CHOICE_*`；非旧改任务写一行理由即通过｜不做什么：不判清单内容对不对、不判答复是不是用户本人 | T001、T002 |
| I2 | 「T003 五条路径各落一条断言或人读协议」（展示件 `:398`） | 审计 `:139`；`specs/archive/clean-architecture-core-usage-20261210/spec.md:204-248`（AC-USE-001…006 的验证/通过/失败/证据四件） | 六条使用路径里只有 D 有回归；这次把 E、F 补成能在仓库跑红的断言，A、B、C 各立一份具名判者的人读协议，并逐条写明哪条是机器覆盖、哪条不是 | 接手 T003 交付的读者｜想知道「这条路径今天有人看吗」｜`tests/contract/stage-evidence-contract.test.mjs` 与 P32 证据区的三份协议｜E/F 删掉对账或多字段拒绝即红；A/B/C 协议缺「看什么/什么算过/谁判」三件即红｜不做什么：不给 A/B/C 造机器覆盖的假象 | T003 |
| I3 | 「AC-DOC-003 按当前字节重出判词」（展示件 `:398`） | 审计 `:27`；`…/clean-architecture-new-feature-default-20261210/…/AC-DOC-003/judge.md:18`；`recheck-scene1.md` 第 7 节 | 旧判词判的是 `051648bc…`，当前文档是 `56a770f7…`；按当前字节重采六场景读数、重出一份带 sha 的判词，旧判词标 `superseded` 不覆盖 | 读 AC-DOC-003 结论的人｜想知道「这条 AC 今天算不算过」｜更正件目录｜新判词的 sha 与当前字节不等即假；旧判词字节被动过即假｜不做什么：不改归档任务任何旧文件、不改 `spec.md:271` 的自证状态行（owner 主会话） | T004 |
| I4 | 「补 vitest 白名单」（展示件 `:398`） | 审计 `:176`；`002` 审计 B4；`readiness/greps.output` 第 4 节 | node:test 文件被整树 vitest 当空套件收（同一文件 `vitest` exit 1、`node --test` exit 0）；把 33 个漏项补进 `exclude`，再加一条「再漏一个就红」的检查 | 跑 `npm run test:contract` 的人｜整树收集测试之前｜`vitest.config.mjs` 与防漂检查｜漏项被点名；把真 vitest 测试也排掉会被反向断言点名｜不做什么：不改 include、不做目录级大排除 | T005 |
| I5 | 「更正或重跑 T002 状态」（展示件 `:398`） | 审计 `:80-84`；`specs/archive/clean-architecture-module-boundary-20261209/spec.md:22`；`…/AC-E-004/verdict.md` | 归档状态行写「下游读回未发生」，实物是「读回发生了但带方法偏差、原件自述不是闭环」；出更正件写清现在算到哪一步，并附「重跑在当前权限下不可执行」的原输出 | 引用 T002 状态的人｜要用「T002 已验收」这句话之前｜更正件＋`rerun-unavailable.output`｜更正件把机器面与读回面混成一句话即假｜不做什么：不改归档 spec 的那一行、不用 AC-E-004 的 pass 冒充闭环 | T006 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

下面九条设计各指回 I1–I5；指不到的一律不设计。本卡没有「为工具好跑而加」的 flag、版本号或新账本。

| 设计 | 指回 |
| --- | --- |
| 新纯规则 `src/decision-chain/domain/legacy-choice-rule.mjs`（零 import，只吃字符串与 sha 值） | I1「机检」＋`AGENTS.md` 架构规则二（纯判断住内层） |
| `EVIDENCE_KINDS` 加一项 `legacy_choice`，`kindSpecificGap` 加一个比较器 | I1「机检」；J1（落在已有判据链） |
| 规划 `steps.json` 第 3 步与第 4 步各加一条 `legacy_choice` 完成证据 | I1「第 3→4 步消费」 |
| `planning/SKILL.md` 第 3/4 步各一句：缺口码叫什么、缺件停在哪 | I1「缺件给具名缺口」（写者要知道失败名） |
| `stage-evidence-contract.test.mjs` 追加 E、F 两条断言 | I2（E＝跨版读回、F＝两次 `status` 对账） |
| 三份人读协议（A/B/C）＋三个具名判者 | I2（「或人读协议」这一支） |
| AC-DOC-003 更正件与六场景复跑 | I3（按当前字节重出） |
| `vitest.config.mjs` 补 33 条 exclude ＋ 防漂检查 | I4（白名单＋防再漏） |
| T002 状态更正件＋重跑不可执行原输出 | I5（更正 vs 重跑二选一） |

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删纯规则 `legacy-choice-rule.mjs` → I1 回到「只有文本判据」，`grep legacy-impact` 又是 0，受损。
- 删 `kindSpecificGap` 的新分支 → 词表里有 kind、没比较器，声明会被当成「文件非空」就过，比不加更坏（假绿），受损。
- 删规划 `steps.json` 的两条声明 → 机器判据没有挂点，步骤出口照旧不看清单，I1 的「第 3→4 步消费」归零，受损。
- 删 `planning/SKILL.md` 那两句 → 写者不知道失败码与停点，门在跑但人不知道怎么过，I1 的可操作性受损。
- 删 E/F 两条断言 → 六条路径回到 1/6 有回归，I2 的机器面归零，受损。
- 删 A/B/C 三份协议 → 三条路径连人读判据都没有，I2 只剩两条机器覆盖却声称「五条都有着落」，受损。
- 删 AC-DOC-003 更正件 → 读者只能看到「不通过」与「15 条 pass」两句相反的话，I3 归零，受损。
- 删 33 条 exclude 中任意一条 → 该文件又会被整树 vitest 当空套件收，`npm run test:contract` 红，I4 受损。
- 删防漂检查 → 下一批 node:test 文件再漏无人发现，I4 只修了当下，受损。
- 删 T002 更正件 → 状态字段继续与实物相反，I5 归零，受损。

### 三、派发前先做内部调研（本来就有／没接线／用错）

- **本来就有**：kind 词表与派发点（`runtime/task/final-chain-runner.mjs:828`、`check-stage-steps.mjs:273`）；每种 kind 的比较器（`kindSpecificGap` `:332`、`commandReceiptGap` `:277`、`reviewRecordGap` `:313`）；证据读取与越界防护（`readDeclaredEvidence` `:377`，含符号链接、越界、目录、空文件四类拒绝）；E/F 两条路径的公开入口与夹具（`stage-evidence-contract.test.mjs` 的 `fixture()` 与 `invoke('verify'|'status'|'run')`）；旧改八项判据全文（`make-decision/SKILL.md:381-430`）；六场景的 `command.txt`（`AC-DOC-003/scenes/*/command.txt`）。
- **没接线**：旧改判据没有任何生产消费者（`grep legacy-impact` 在 `tools/ runtime/ tests/` 0 行）；`dispatch.mjs` 里 `旧改` 0 行；AC-USE-001/002/003/005/006 在 `tests/*.mjs` 0 命中；`vitest.config.mjs` 的 exclude 名单没跟上 node:test 文件增长。
- **用错**：`legacy-choice-gate.test.mjs` 用「文本在场＋句式」当行为判据（文件头自述）；`recheck-scene1.md` 的「受影响面通过」被读成整卡通过；归档 `spec.md:22` 的 `incomplete` 与 AC-E-004 的 `pass` 被并列引用而没人改；同一份 node:test 文件被两条命令给相反终态（`vitest` exit 1／`node --test` exit 0）。
- **为什么不能只靠文字**：把判据句写进 `SKILL.md` 不会让任何一次步骤判定停下来；`steps.json` 的 `completion_evidence` 是唯一机器读取面，它今天第 3 步只声明 `research_report`（目录，仅导航）与 `facts.jsonl`，第 4 步只声明需求索引与 facts。

### 四、明令禁止的形态

- 不新增第二个检查器或第二套流程控制面：判据必须挂进 `check-stage-steps.mjs` 的既有 kind 派发，不新起 `check-legacy-*.mjs`。
- 不把「文本断言变多」叫机检：`legacy-choice-gate.test.mjs` 一条都不改（它判的文本仍在），新判据另落。
- 不在内层读环境、发 IO、引路径：纯规则只吃字符串与 64 位十六进制 sha 值。
- 不给 `kindSpecificGap` 传「先读文件再判」的隐式副作用：文件由调用方读，规则只判内容。
- 不做目录级大排除、不改 `include`、不动 `poolOptions`。
- 不覆盖任何历史原件：更正件另建目录，旧判词与旧 `observer.md` 字节不动。
- 不改归档 `spec.md`、不改本任务 `spec.md`／`decision-log.md`／`phases/index.md`。
- 不把「四档都接了」写成结果：只接规划档，其余三档只交待插入原文。
- 不修 `four-skill-wiring.test.mjs` 的两条既有红：本包只加一行 kind 镜像，红数必须仍是 2。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应子件 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `src/decision-chain/domain/legacy-choice-rule.mjs` | I1 | 删掉则回到纯文本判据 | 保留 |
| `check-stage-steps.mjs` 的 `legacy_choice` 比较器 | I1 | 删掉则声明变假绿 | 保留 |
| `runtime/task/final-chain-runner.mjs` 词表 +1 | I1 | 删掉则 kind 被拒，声明无效 | 保留 |
| `planning/steps.json` 第 3/4 步各一条声明 | I1 | 删掉则机器判据无挂点 | 保留 |
| `planning/SKILL.md` 两句 | I1 | 删掉则写者不知失败码与停点 | 保留 |
| `stage-evidence-contract.test.mjs` 追加 E/F | I2 | 删掉则只剩 1/6 回归 | 保留 |
| 三份人读协议＋三个判者结论 | I2 | 删掉则三条路径无人读判据 | 保留 |
| AC-DOC-003 更正件与复跑原件 | I3 | 删掉则读者只见两句相反的话 | 保留 |
| `vitest.config.mjs` 33 条 exclude | I4 | 删掉则整树收集红 | 保留 |
| `vitest-exclude-drift.test.mjs` | I4 | 删掉则下次再漏无人发现 | 保留 |
| T002 更正件＋不可重跑原输出 | I5 | 删掉则状态继续与实物相反 | 保留 |
| `docs/architecture/move-map.json` 登记新文件 | 全部（架构台账要求） | 删掉则新文件未登记，`npm run check` 的结构检查会点名 | 保留 |
| `four-skill-wiring.test.mjs` 镜像 +1 行 | I1 | 删掉则新 kind 被当不可取得证据，该测试仍 2 红但含义变了 | 保留 |

反向：I1–I5 逐条对回上表，无漏源。

## 这一 Phase 交出什么？

- **本 Phase 结果**：上表十三项产物齐，且「五个子件各有一个能打开、能复跑或能照做的产物」这一句能被第三方按验收 1–7 判真假。
- **本 Phase 成立条件（一条总判）**：把 T002 的 kind 比较器摘掉，验收 1 的三条坏例必须恢复成「步骤判完成」；把 E/F 断言里那一行比较逻辑删掉（不是改成恒真），验收 3 必须红；把任一 `exclude` 条目退回，验收 5 必须红。三处都能恢复，才算门真装上而不是被绕开。
- **改动前**（可重算；前提：HEAD `55dc65c1`，读数在 `quality/evidence/converge/P12/readiness/`）：

  | 读数 | 值 | 命令／原件 |
  | --- | --- | --- |
  | 旧改判据的生产消费点 | **0**（`tools/ runtime/ tests/` 全 0） | `grep -rn "legacy-impact\|legacy_impact" tools/ runtime/ tests/ \| wc -l` → `readiness/greps.output` 第 1 节 |
  | `dispatch.mjs` 的旧改字样 | 0 行 | 同上第 1 节 |
  | `legacy-choice-gate.test.mjs` | 14 passed / 237 行 | `readiness/baseline-tests.output` |
  | AC-USE 在 `tests/*.mjs` 的命中 | 001:0、002:0、003:0、004:1、005:0、006:0 | `readiness/greps.output` 第 2 节 |
  | `vitest.config.mjs` | 66 行；exclude 17 条；include 根内 `*.test.mjs` 454 个、import `node:test` 50 个、**未列 exclude 33 个** | `readiness/greps.output` 第 4 节（扫描脚本随文件） |
  | 同一 node:test 文件的两种终态 | `vitest` exit 1「No test suite found」；`node --test` exit 0（5/5） | `readiness/baseline-tests.output` |
  | `stage-evidence-contract.test.mjs` | 6 passed / 278 行 | 同上 |
  | `four-skill-wiring.test.mjs` | **6 passed / 2 failed**（`:231` 公开读取、`:380` catalog 挂载阶段）——本包基线 | 同上 |
  | `module-docs-contract.test.mjs` | 3 passed | 同上 |
  | `specs/modules/capture-settlement.md` | 195 行，sha256 `56a770f7…`；旧判词所判 `051648bc…`（175 行） | `readiness/greps.output` 第 3 节 |
  | T002 归档状态行 | `spec.md:22` 写 AC-CONTRACT-002 `incomplete`（读回未发生） | `readiness/greps.output` 第 5 节 |
  | T002 重跑可行性 | **不可执行**：`WorkflowHub identity conflict: explicit …module-boundary… does not match authenticated worktree …planning-verify…` | 同上第 5 节（原输出已存） |

- **改动后**：第 3/4 步的完成证据里各有 `kind=legacy_choice` 一条，判据由纯规则给，缺口码 `LEGACY_CHOICE_*`；E/F 两条断言在 `stage-evidence-contract.test.mjs` 内；A/B/C 三份协议有具名判者结论；AC-DOC-003 有按 `56a770f7…`（或其后续当前字节）判的新判词；`exclude` 33 条补齐并有防漂检查；T002 更正件给出机器面与读回面的分层结论。
- **与相邻 Phase 的边界**：与 P4／P9／P10／P18／P19 共享 `tools/cli/check-stage-steps.mjs`；与 P2／P4／P5／P16 共享 `workflows/make-decision/flows/planning/steps.json`；与 P15／P23 共享 `docs/architecture/move-map.json`。P32 是三处的**后写者**：开工前重读前写者当前字节，只加不改别人的判据。
- **主要风险与选中的走法**：
  - 新 kind 让普通任务在第 3 步假红 → 判据按**信号**判、不按「有没有写一行理由」判：零信号（无题面句、无影响清单文件、无 `L-NN`＋sha 引用）一律放行、不加缺口；有信号才严格判。**`ORACLE-P32-LEGACY-NO-SIGNAL` 与验收 2 第一条就是「零信号不红」**（同源审查 S-F1：原文要求「一行非旧改理由」，而本任务 decision-log `:15` 只有 `- **任务类型**：普通任务。`、又在禁改清单里，会把自己判红）。
  - 锚点猜错（`decision-log.md` 没有可锚的旧改块）→ T001 先红：用真实 `decision-log.md` 校准两处锚（`未决项（OI）`／`方案调研与确认`），校准记录写进 `acceptance/V1-legacy/anchor-calibration.md`；校准失败则停本卡问主会话一次，不硬造段名。
  - 更正件被读成「原判作废」→ 更正件头三行固定写 `supersedes`、被取代原件路径与「原件保留」；反驳证据是旧文件 sha256 与改前一致。
  - `exclude` 补多了把真 vitest 测试排掉 → 防漂检查反向断言「每条 exclude 必须在盘上存在且确实 import `node:test`」，补多即点名。
- **下一步**：T001 先落红 → T002 落旧改机检 → T003 落 T003 两断言与三协议 → T004 落 AC-DOC-003 更正件 → T005 落白名单与防漂检查 → T006 落 T002 更正件；再交 P11（基线）与 P27（回归网）各读一行；主会话按本卡写 spec 增量、并入索引行，并把其余三档的待插入原文并入 P4/P5 的 steps.json。
- **动手前必读**：本卡「开始前读什么？」12 行；`03-converge.md` 第二节 J1–J6（已定判断与被推翻条件）。
- **已知不修（必须随卡交付）**：
  1. `four-skill-wiring.test.mjs:231`（公开读取 `module-convergence` 技能位置）与 `:380`（`task-breakdown` 的 catalog 挂载阶段不一致）两条既有红：owner＝P4／P9 的持笔者；本卡只要求红数不增加，恢复条件＝那两个包把声明与 catalog 同批改。
  2. `spec.md:271` 的「15 条 AC 已登记 pass」与 AC-DOC-003 原判相反：owner＝主会话（材料正本单写主）；本卡只交更正件与指针，不改该行。
  3. `observer.md` 的四处旧行号（`recheck-scene1.md` 第 7 节）：本包按「重采＋新件」处理，不改旧件；改动旧件的权限在归档任务 owner。
  4. 其余三档（复杂／普通／小改动）的 `steps.json` 未接 `legacy_choice`：owner＝P4／P5 的持笔者；本卡交出同一句待插入原文（两处声明＋一句 SKILL 文本），不擅自扩写集。
  5. T002 的重跑：owner＝主会话；恢复条件＝在 T002 的认证工作树里能拿到 `verify` 四条原件时，更正件降为指针。
  6. I2 的 A/B/C 只有人读协议、没有机器覆盖：本卡在验收 4 里写明这是**人读面**，不冒充机器面（owner＝三条路径各自的下一位判者）。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数在 `quality/evidence/converge/P12/readiness/`，基线 commit `55dc65c1`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `git -C … status --porcelain` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node --version` | 0 | `quality/tests/2026-12-13-052-readiness-p32-3.output` | 机器 | 计划负责人 |
| `wc -l tests/contract/legacy-choice-gate.test.mjs vitest.config.mjs tools/cli/check-stage-steps.mjs runtime/task/final-chain-runner.mjs workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `shasum -a 256 vitest.config.mjs tests/contract/legacy-choice-gate.test.mjs tools/cli/check-stage-steps.mjs runtime/task/final-chain-runner.mjs workflows/make-decision/flows/planning/steps.json` | 0 | `quality/tests/2026-12-13-053-readiness-p32-5.output` | 机器 | 计划负责人 |
| `grep -rn -e "legacy-impact" -e "legacy_impact" tools/ runtime/ tests/` | 1 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `grep -rl "AC-USE-001" --include="*.mjs" tests/`（对 N=1…6 逐条跑） | 0,0,0,1,0,0（N=1…6 逐条；N=4 命中 1 行） | `quality/tests/2026-12-13-054-readiness-p32.json` | 人 | 计划负责人 |
| `shasum -a 256 specs/modules/capture-settlement.md && wc -l specs/modules/capture-settlement.md` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node /tmp/p32-count.cjs`（扫描 include 根内 `*.test.mjs`，匹配 `from "node:test"`／`from 'node:test'`／`require("node:test")`，减去 exclude 名单） | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/clean-architecture-rules.test.mjs --reporter=dot` | 1 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node --test tests/contract/clean-architecture-rules.test.mjs` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/{legacy-choice-gate,stage-evidence-contract}.test.mjs --reporter=dot` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node --test tests/contract/four-skill-wiring.test.mjs` | 1 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=workflowhub --task=clean-architecture-module-boundary-20261209` | 非零 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |
| `node tools/cli/run-checks.mjs --material-root …/specs/clean-architecture-planning-verify-20261212 --stage=make-decision` | 0 | `quality/tests/2026-12-13-054-readiness-p32.json` | 人判 | 计划负责人 |

**首条可跑命令**＝本表第 1 行（`git rev-parse HEAD`，期望 exit 0）；T001 的门禁命令在新测试文件建立之前跑不了，不能当首条。

## 这一 Phase 给谁用，什么时候用？

`p32-five-products-runner`｜T002–T006 落盘后、有人要引用「旧改判据／六路径／AC-DOC-003／白名单／T002 状态」这五句之前｜拿 `check-stage-steps.mjs` 的新 kind 与比较器、规划两步声明、E/F 两条断言、三份协议、AC-DOC-003 更正件、33 条 exclude 与防漂检查、T002 更正件｜旧改缺件时步骤判不完成并点名 `LEGACY_CHOICE_*`；非旧改任务一行理由即过；E/F 断言删逻辑即红；漏项被防漂检查点名｜不改公共七类行为、不改四档全文、不改任何历史原件。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/converge/P12/03-converge.md` | 四种病、J1–J6、被否三选项、十一格卡 | 开工前 |
| `quality/evidence/converge/P12/01-intent-gate.md` | R32 五子件的判据与条数对账 | 开工前 |
| `tools/cli/check-stage-steps.mjs:151-275`、`:273-444`、`:377-470` | `buildStepGate`、kind 词表、`kindSpecificGap`、`readDeclaredEvidence` 的拒绝面 | T001／T002 前 |
| `runtime/task/final-chain-runner.mjs:828-832` | `EVIDENCE_KINDS` 词表（正本） | T002 前 |
| `tests/contract/four-skill-wiring.test.mjs:90-95`、`:190-215` | kind 镜像表与「可取得证据」判法（为什么必须同批加一行） | T002 前 |
| `workflows/make-decision/SKILL.md:381-430` | 旧改八项判据原文（清单九列、题面五件、待答边界、四档挂点） | T001／T002 前 |
| `workflows/make-decision/flows/planning/steps.json:40-70` | 第 3/4 步现有完成证据与 `observable_result` 原文 | T002 前 |
| `tests/contract/legacy-choice-gate.test.mjs` | 它判什么、不判什么（本包一条都不改） | T001 前 |
| `tests/contract/stage-evidence-contract.test.mjs:200-278` | E/F 要复用的夹具形态（`fixture()`、`invoke('verify'\|'status')`、双字段拒绝负例） | T003 前 |
| `vitest.config.mjs:17-66` | include／exclude 语义与现有注释写法 | T005 前 |
| `…/build-code/P2/acceptance/AC-DOC-003/{judge.md,recheck-scene1.md,scenes/*/command.txt}` | 旧判词阻断项、六场景命令、旧行号清单 | T004 前 |
| `tools/cli/stage-runtime.mjs:160-177`（身份解析与冲突拒绝） | T006 为什么「重跑」在本工作树被拒；`--project/--task` 与已认证工作树不一致即报错 | T006 前 |
| `AGENTS.md` 架构规则（纯判断住内层）与 `src/capture-settlement/domain/reuse-rule.mjs`（零 import 样板） | 新纯规则为什么落 `src/decision-chain/domain/`、为什么零 import | T002 前 |
| `specs/modules/capture-settlement.md`（195 行，sha `56a770f7…`）与 `specs/modules/index.md` | T004 的所判字节（行号与 sha 都在变，必须现读） | T004 前 |
| `specs/archive/clean-architecture-module-boundary-20261209/spec.md:22` 与 `…/AC-E-004/verdict.md` | T002 状态行与下游读回原件的反差 | T006 前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/decision-chain/domain/legacy-choice-rule.mjs`、`tests/contract/p32-legacy-choice-machine.test.mjs`、`tests/contract/vitest-exclude-drift.test.mjs`。
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/P32/`（**由 T001 建**；本卡所有 `acceptance/<…>` 都相对这个绝对路径读，不相对工作树；设计期读数在 `quality/evidence/converge/P12/readiness/`，两者不混用）。
- **角色映射**：`p32-test-writer`＝T001、T003 的断言与 T005 的防漂检查；`p32-legacy-writer`＝T002；`p32-path-writer`＝T003 的三份协议（人读，不是代码）；`p32-verdict-writer`＝T004；`p32-config-writer`＝T005 的 `vitest.config.mjs`；`p32-state-writer`＝T006；`p32-five-products-runner`＝本卡「给谁用」里的使用者，不是写者。
- **修改**：`tools/cli/check-stage-steps.mjs`、`runtime/task/final-chain-runner.mjs`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`tests/contract/stage-evidence-contract.test.mjs`（只追加）、`tests/contract/four-skill-wiring.test.mjs`（只加一行）、`vitest.config.mjs`、`docs/architecture/move-map.json`（只加一条登记）。
- **禁止改动**：`specs/archive/**`（含 `…module-boundary-20261209/spec.md` 与 `…core-usage-20261210/`、`…new-feature-default-20261210/` 下的历史证据）、任何 `…/AC-DOC-003/` 旧文件与 `AC-E-004/verdict.md`、`spec.md`、`decision-log.md`、`phases/index.md`、`P1-skill-prune.md`、`P21`–`P30` 卡、`tools/cli/stage-runtime.mjs`、`runtime/interface/*`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/steps.json` 与其它三档 `flows/*/steps.json`、`package.json`、`tests/contract/legacy-choice-gate.test.mjs`、任何冻结测试。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `src/decision-chain/domain/legacy-choice-rule.mjs`（新） | 三个纯函数：`impactListGaps(text)`、`legacyQuestionGaps({questionBlock, listSha256})`、`legacyAnswerGaps({answerBlock, listSha256, scopeWritten})`；零 import | T002 | `check-stage-steps.mjs` 的新比较器；`tests/contract/p32-legacy-choice-machine.test.mjs` | 八项判据原文 |
| `tools/cli/check-stage-steps.mjs` | `kindSpecificGap` 加 `legacy_choice` 分支（按 `stepSlug` 分派出题／消费两面），把 `taskPath`／`materialRoot`／`stepSlug` 传进比较器；不改其它 kind 的判法 | T002 | 规划第 3/4 步的步骤判定 | 纯规则；`decision-log.md` 与清单的当前字节 |
| `runtime/task/final-chain-runner.mjs` | `EVIDENCE_KINDS` 数组加 `'legacy_choice'` 一项（只加，不改顺序语义） | T002 | `check-stage-steps.mjs:273` 的词表；`four-skill-wiring.test.mjs` 的镜像 | 同上 |
| `workflows/make-decision/flows/planning/steps.json` | 第 3 步与第 4 步 `completion_evidence` 各加 `{kind:"legacy_choice", uri_or_path:"decision-log.md"}` 一条 | T002 | `check-stage-steps.mjs` 的步骤报告 | 词表；锚点校准记录 |
| `workflows/make-decision/flows/planning/SKILL.md` | 第 3 步与第 4 步各一句：缺口码 `LEGACY_CHOICE_*`、缺件停在本步 | T002 | 规划主持人、审查者 | T002 的实现 |
| `tests/contract/p32-legacy-choice-machine.test.mjs`（新） | 纯规则正反例＋checker 端到端两例（非旧改通过、旧改缺件拒） | T001 首写红、T002 转绿 | `npm run check`、P27 | 词表与规则 |
| `tests/contract/stage-evidence-contract.test.mjs` | **只追加**两条：`ORACLE-P32-USE-E`、`ORACLE-P32-USE-F` | T003 | 六路径读者、P27 | 既有夹具 |
| `tests/contract/vitest-exclude-drift.test.mjs`（新） | 双向断言：每个 import `node:test` 的 `*.test.mjs` 必须在 exclude；每条 exclude 必须在盘上存在且确实 import `node:test` | T005 | 跑整树 vitest 的人、CI | `vitest.config.mjs` |
| `vitest.config.mjs` | 补 33 条 exclude（按 T005 的扫描清单逐条），一句注释写「凡是 node:test 文件必须同批进本名单」 | T005 | `npm run test:contract` | 扫描清单 |
| `tests/contract/four-skill-wiring.test.mjs` | `REGISTERED_EVIDENCE_KINDS` 加 `"legacy_choice"` 一行 | T002 | 该测试的隔离夹具（**不是生产消费者**：它只用夹具材料校验声明可否取得，同源审查 S-F12 指出原文把它写成 consumer 会误导） | 词表 |
| `docs/architecture/move-map.json` | 加一条 `status:"add"` 登记（职责／owner／consumer／delete_condition／retention_basis） | T002 | `node tools/cli/verify-structure.mjs` | 新文件的真实消费者 |
| 证据区 `quality/evidence/build-code/P32/**` | V1 红读数、锚点校准、E/F 原件、三份协议与判者结论、AC-DOC-003 更正件与复跑、白名单清单、T002 更正件与原输出 | 各任务 writer | 审查者、独立测试、主会话 | 各自的真实入口 |

- **共享文件串行表（后写者开工前重读前写者当前字节）**——表内**设计包号写在括号里、Phase 号写在行内**，避免上一版把两者混用；「在途」指该 Phase 卡存在但文件尚未落盘：

| 文件 | 前写者 | 本包（后写者）的分工 | 完工前必做 |
| --- | --- | --- | --- |
| `tools/cli/check-stage-steps.mjs` | P4（第 2–5 步门）、P9（需求发现闸）、P10（研究门）、P18（头注释）、P19（提示） | 只加 `legacy_choice` 分支与一次参数透传；不改他们的 gap 函数、不改 `buildStepGate` | 重读当前字节；跑他们的既有测试（`readiness` 之外的当前红要逐条记）；**P32 落盘后由 P18／P19 的重跑者重读本文件**（它们在自己卡里要重跑同一文件的门禁命令），owner＝那两个包的持笔者 |
| `workflows/make-decision/flows/planning/steps.json` | P2（第 1 步）、P4（第 2–5 步）、P5（第 6–9 步）、P16（排障句） | 只在第 3/4 步 `completion_evidence` 各加一条；不改别人加的条目 | 重读第 3/4 步当前 JSON；若别人已加 `legacy_choice`，改为复用不重复声明；**P32 落盘后由 P4／P5 的收口者重读**（它们的卡要先落盘才能核第 3/4 步证据），owner＝那两个包的持笔者 |
| `docs/architecture/move-map.json` | P15／P23（Phase P23 在途） | 只加一条登记 | 重读 entries 末尾；按现有字段形状写全；**P32 落盘后由 P23 的收口者重读**（它要跑 `verify-structure`），owner＝P23 持笔者 |
| `tests/contract/stage-evidence-contract.test.mjs` | 冻结测试（AC-USE-004/D） | **只追加**，不动既有 6 条 | 追加后跑全文件，仍 6+2 条 |
| `vitest.config.mjs` | 本包首个写者 | 全量补名单 | 补完跑 `npx vitest run tests/contract --reporter=dot` 的收集面（只核不再报 `No test suite found`） |

- **在途事实（同源审查 S-F5）**：`P29-requirements-discovery-gate.md` 的编号说明写「设计包 P24/P25 是同一批在途设计（P24 尚未落盘）」；`config/planning-gates.json` 当前**不存在**（P24 落盘后才有）。所以「P32 是后写者」不是当然事实：若 P24／P25／P29／P30／P31／P33 在本包之后落盘，**它们**开工前重读本包的 `legacy_choice` 分支与两条声明（owner＝各自的持笔者）；反之本包重读它们的当前字节。两个方向都写在本表，谁先谁后不预设。
- **读集**：上文「开始前读什么？」12 行；加三处被改文件的当前全文、`four-skill-wiring.test.mjs:90-95`、`move-map.json` 末尾 3 条。
- **定序写主**：T001（测试先行）→ T002 → 并行安全期里 T003／T004／T005／T006 四件写集互斥（不同文件），但同一时刻一个持笔者写共享文件；T005 必须在 T003 之后跑一次整树收集确认 E/F 不被新 exclude 误排。**「P32 是后写者」不是当然事实**：若 P4／P5／P15／P23／P18／P19 在本包落盘后才落它们的新版，则改由**它们**重读本包字节（上表三行已写明各自的 owner），本包不追改。
- **接口符号清单**：`impactListGaps(text)`、`legacyQuestionGaps({questionBlock, listSha256})`、`legacyAnswerGaps({answerBlock, listSha256, scopeWritten})`（三者纯函数，返回 `string[]` 缺口）、`kindSpecificGap` 的 `legacy_choice` 分支、`EVIDENCE_KINDS` 的新项。不改公共七类行为的名字与动作名，不加 CLI 子命令。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本卡不存进度值。

## 每张任务卡怎么写？

### 任务 1：先把旧改机检的红写出来（不改实现）

为什么做：没有坏例，分不清「门装上了」和「门从来没红过」；而且 I1 的锚点要先拿真实 `decision-log.md` 校准，红读数就是校准证据。
谁在什么时候用：`p32-test-writer`｜本 Phase 第一件事｜拿新测试文件与三组夹具｜看到三条坏例在改前实现上全绿（＝病在）｜不改实现、不改 `legacy-choice-gate.test.mjs`。
交付什么：`tests/contract/p32-legacy-choice-machine.test.mjs`，先只写断言：

- **ORACLE-P32-LEGACY-LIST**：规划任务、`decision-log.md` 有旧改题面但没有清单文件（或清单为空／不足九列／编号不连续）→ 期望 `LEGACY_CHOICE_LIST_MISSING` 或 `_LIST_SHAPE`，步骤判 `不完成`；改前实际是「步骤完成」（红）。
- **ORACLE-P32-LEGACY-SHA**：清单在、题面带的 `sha256` 与清单当前字节不等 → 期望 `LEGACY_CHOICE_SHA_MISMATCH`；改前是完成（红）。
- **ORACLE-P32-LEGACY-CONSUME**：未答（无原答）但第 4 步写了「受影响范围」→ 期望 `LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER`；改前是完成（红）。
- **ORACLE-P32-LEGACY-NO-SIGNAL**：`decision-log.md` 无题面句、任务根也没有 `-legacy-impact.md`、也没有 `L-NN`＋sha 引用 → 步骤判**完成**（零信号放行）。改前该 kind 未注册，步骤判不完成 → **改前红**；T002 接线后转绿。这条是「普通任务不假红」的护栏（N4：不再要求改前绿，也不要求 warning）。
- 夹具：临时目录 `mkdtemp`＋`git init`＋一次提交当材料根；任务根用现有 `tests/contract/*.test.mjs` 里 bootstrap 同形（`task.json`＋`facts.jsonl`＋`quality/evidence/research/`），不写真实任务库。**材料根 `decision-log.md` 的「级别与路线」节必须写成 `- 用户选择：规划` 紧跟 `- 原 ref：<可读文件>` 两行**——否则 `check-stage-steps.mjs` 解析到的档位不是规划，会去读 `flows/normal/steps.json`，本包的声明根本不生效（实测：本任务当前写「普通」，同名命令读的是 normal 表；证据 `readiness/greps.output` 第 6 节）。
- 形态校准（同源审查 S-F2 已证三个候选锚在真实日志里全不成立）：逐份记录三份**真实** `decision-log.md` 的实际形态——①本任务：有 `## 方案调研与确认`（`:77`）但内容是 skill-prune 题面，无题面句、无旧改块，`:15` 是 `- **任务类型**：普通任务。`；②`clean-architecture-core-usage-20261210:123`：旧改内容在 `### 2.2 需求全集` 下的 `#### 需求 8｜旧功能改造选择`；③`clean-architecture-project-rules-20261211:41`：只有一句边界「不新增……旧改选择」。把三份形态与各自命中的信号写进 `acceptance/V1-legacy/anchor-calibration.md`，确认「按信号判」能覆盖三种形态；出现第四种（题面与清单分处两节）就补夹具再实现，不改判据方向。
- 改前红读数存 `acceptance/V1-legacy/red/`。
  不做什么：不改实现；不改冻结测试；不把测试写进 `run-checks` 命令表；不用「文件存在」当断言（要断言缺口码与步骤判定）。
  前置：无（HEAD `55dc65c1`）。
  怎么做：每个 oracle 先只写「期望的行为」，跑一次留红；清单 sha 用 `createHash("sha256")` 现算，不抄常量。
  怎么验收：验收 1、2 的机器面由本文件承担；本任务的完成条件是**红读数＋锚点校准记录**，不是绿。
  证据：`acceptance/V1-legacy/red/`、`acceptance/V1-legacy/anchor-calibration.md`。
  下游（含何时停）：T002 逐条转绿；某条在改前就绿 → 停下写「该门可能已存在」，不删断言；锚点三份都对不上 → 停本卡问主会话一次。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-I1；FR-P32-01／03；spec 编号：FR-P32-001；AC-P32-001、AC-P32-002；本卡验收 1、2
- **输入**: HEAD `55dc65c1`；`workflows/make-decision/SKILL.md:381-430`；`workflows/make-decision/flows/planning/steps.json:40-70`；三份真实 `decision-log.md`
- **文件 / 符号**: 新建 `tests/contract/p32-legacy-choice-machine.test.mjs`；`ORACLE-P32-LEGACY-LIST`、`ORACLE-P32-LEGACY-SHA`、`ORACLE-P32-LEGACY-CONSUME`、`ORACLE-P32-LEGACY-NO-SIGNAL` 四个标签；证据根 `quality/evidence/build-code/P32/`；符号：ORACLE-P32-LEGACY-LIST 等标签
- **动作**: 建证据根 → 校准锚点 → 写四组断言 → 跑红 → 存读数
- **使用场景**: `p32-test-writer`｜开工第一件｜新测试文件（`tests/contract/p32-legacy-choice-machine.test.mjs`）｜看到三条红＋一条护栏绿｜不改实现
- **输出 / 失败**: 输出测试与红读数；失败信号是四条都绿（说明断言跟着实现写）
- **边界 / 禁止改动**: 实现文件、`legacy-choice-gate.test.mjs`、`vitest.config.mjs`
- **依赖**: 无
- **测试层级 / 技能**: 合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 见上「交付什么」；材料根与任务根都在临时目录，不写仓库与真实任务库
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p32-legacy-choice-machine.test.mjs --reporter=dot`
- **预期退出码**: RED 1（红是交付物，本任务期望非 0）；GREEN 0（T002 转绿后）
- **RED 目标失败**: 失败断言：至少 ORACLE-P32-LEGACY-LIST、ORACLE-P32-LEGACY-SHA、ORACLE-P32-LEGACY-CONSUME、ORACLE-P32-LEGACY-NO-SIGNAL 四条红（NO-SIGNAL 因 kind 未注册而红，N4）
- **GREEN 判定器**: ORACLE-P32-LEGACY-LIST；不在本任务；由 T002 转绿
- **证据**: `acceptance/V1-legacy/red/`、`acceptance/V1-legacy/anchor-calibration.md`
- **覆盖上限**: 红断言只证明「现在的实现不做这件事」，不证明新判据设计正确；锚点校准只覆盖三份真实日志
- **停止 / 恢复**: 某断言改前已绿 → 记「该门可能已存在」并保读数；锚点对不上 → 停本卡问主会话一次，恢复后只重跑受影响断言
- **完成**: 前置＝证据根已建；完成条件＝四条红读数落盘＋三份真实日志的形态校准记录齐

### 任务 2：把旧改机的判据接进已有检查器

为什么做：八项判据只写在技能正文里，`grep legacy-impact` 在 `tools/ runtime/ tests/` 是 0 行——判据没有消费者就等于没有门（I1 病根）。
谁在什么时候用：`p32-legacy-writer`｜T001 之后、任何一次规划第 3 步判定之前｜拿 `check-stage-steps.mjs` 的 kind 派发面与一条 `legacy_choice` 声明｜缺件时步骤判不完成并点名 `LEGACY_CHOICE_*`；非旧改任务一行理由即过｜不改其它 kind 的判法、不改公共行为。
交付什么：

1. **纯规则** `src/decision-chain/domain/legacy-choice-rule.mjs`（零 import、零 IO、只吃字符串与 sha 值）：
   - `impactListGaps(text)`：`≥1` 行 `L-NN` 且编号从 `L-01` 连续；每行九列（编号｜功能与入口｜调用方五格｜读写边｜违反规则｜两路代价｜授权需求｜未知与 owner｜证据）；缺列/跳号/空行各给一条具名缺口。
   - `legacyQuestionGaps({questionBlock, listSha256})`：题面五件（已证条目／两路代价／未知与 owner／推荐与理由／不答后果）齐；题面出现「本题是旧功能改造吗」；题面带的 `清单 ref + sha256=<64hex>` 与传入的 `listSha256` 相等。
   - `legacyAnswerGaps({answerBlock, listSha256, scopeWritten})`：原答存在；原答带的 sha 与 `listSha256` 相等；`scopeWritten === true && !answerBlock` → 「未答仍写范围」缺口。
2. **词表**：`runtime/task/final-chain-runner.mjs:828` 的 `EVIDENCE_KINDS` 加 `'legacy_choice'`；`tests/contract/four-skill-wiring.test.mjs:92-95` 的镜像同批加 `"legacy_choice"`。
3. **比较器**：`kindSpecificGap(kind, body, { taskId, taskPath, materialRoot, stepSlug })` 的 `legacy_choice` 分支：
   - **唯一放行规则（N1：一套，不是三套）**——信号三个，任一成立即严格判：①`decision-log.md`（**材料根**）出现题面句「本题是旧功能改造吗」；②**任务根**存在 `quality/evidence/research/<task>-legacy-impact.md`；③`decision-log.md` 出现 `L-NN` 编号加 `sha256=<64hex>` 的引用。
     - **有信号 → 严格判**：题面五件齐、清单存在且九列、题面 sha 与清单当前字节相等、第 4 步有原答且未答不写范围；缺一件给具名缺口（`LEGACY_CHOICE_*`）。
     - **零信号 → 放行、不产缺口、不加 warning**（机器判不了「新功能」还是「漏做旧改」；人读判据在根 `#legacy-choice-gate` ⑦）。**不许把零信号判红**；检查器没有 warning 通道，本判据也不要求新增通道（N3）。
     - **声明只作辅助**：`decision-log.md` 声明「旧功能改造」但零信号 → 红，码 `LEGACY_CHOICE_DECLARED_NO_RECORD`（声明了旧改却没有任何记录）；声明「新功能」但有信号 → 仍按有信号严格判（声明压不过实物）。其余情形不按任务类型分支判，也不要求「一行非旧改理由」。
     - **路径归属写死（N2）**：`decision-log.md` 读**材料根**（`specs/<task>/`）；`quality/evidence/research/…` 读**任务根**（`check-stage-steps.mjs:351-354` 的 `evidenceRootFor` 把 `quality/` 一律解析到任务根）。两处不许混。

   - **旧改块的提取规则（同源审查 S-F3：不写清就实现不了）**：`questionBlock` ＝ `decision-log.md` 里**含题面句（`本题是旧功能改造吗`）或含 `清单 ref`＋`sha256=<64hex>` 的连续段落**（以空行为界，最多向上/向下各扩一行）；`answerBlock` ＝ 同一节内以 `用户答复`／`- 答复：`／`- 用户选择：` 之一开头的连续行；`scopeWritten` ＝ `decision-log.md`（材料根）里出现标题含`受影响范围`的节且其正文非空——**只认这一处**；若真实任务把范围写在别处（例如大纲文件），本判据看不到，按「证明上限」第 10 条记覆盖缺口，不另读第二个文件（N5）。三者都由比较器从已读字节算出，不读环境。
   - `stepSlug === 'research'`（第 3 步出题）→ 调 `impactListGaps` ＋ `legacyQuestionGaps`；`stepSlug === 'outline-revision'`（第 4 步消费）→ 调 `legacyAnswerGaps`；其它 slug → `LEGACY_CHOICE_UNKNOWN_STEP`（不静默通过）。
   - 清单文件从题面的 `ref` 解析，必须在**任务根**内、非符号链接、非目录、非空；sha 现算比对（N2：`quality/` 读任务根，不读材料根）。
   - 比较器**不读环境、不写文件**；读文件由 `readDeclaredEvidence` 已有的越界防护负责。
4. **声明**：`planning/steps.json` 第 3 步与第 4 步 `completion_evidence` 各加 `{ "kind": "legacy_choice", "uri_or_path": "decision-log.md" }`（不带锚：旧改块落在哪一节由 T001 校准，比较器自己找；带死锚会在旧日志上直接判 `原件不存在`）。
5. **文本**：`planning/SKILL.md` 第 3 步「旧改对象」句后加「缺清单或 sha 不符时本步判不完成，缺口码 `LEGACY_CHOICE_*`」；第 4 步「旧改消费」句后加「缺原答或未答写了范围时本步判不完成」。
6. **登记**：`docs/architecture/move-map.json` 加一条 `status:"add"`：职责＝旧改记录的纯判据；consumer＝`check-stage-steps.mjs` 的 `legacy_choice` 分支与 `p32-legacy-choice-machine.test.mjs`；owner＝decision-chain 模块 owner；delete_condition＝当根 `#legacy-choice-gate` 判据被整体并入其它 kind 时删除本条并同批改词表。
   不做什么：不新增 CLI 子命令或第二检查器；不改其它 kind 的判法；不改 `stage-runtime.mjs`；不改四档根 `SKILL.md` 的八项正文（只加两句指针句）；不把清单内容判对错（只判存在性、形状、sha 绑定与未答边界）。
   前置：T001（四条红——LIST／SHA／CONSUME／NO-SIGNAL——＋三份真实日志的形态校准）。
   怎么做：先写纯规则与其单元测（T001 文件里已写断言），再接词表与比较器，最后加两步声明与两句文本；每步只跑受影响 oracle。
   怎么验收：验收 1、2、7。
   证据：`acceptance/V1-legacy/`（绿读数、缺口码原输出）、`acceptance/V7-write-set/`（move-map 与镜像行的结构断言）。
   下游（含何时停）：P27 把三条拒绝收进回归网；其余三档的同一句交主会话（`acceptance/V7-write-set/other-flows-sentence.md`）；若真实 `decision-log.md` 出现第三种旧改块形态，停本卡补夹具再改判据，不改口径迎合样本。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-I1；FR-P32-01／03／06／09；spec 编号：FR-P32-001、FR-P32-005；AC-P32-001、AC-P32-002、AC-P32-007；本卡验收 1、2、7
- **输入**: T001 的红读数与锚点校准；`check-stage-steps.mjs:273-444`；`final-chain-runner.mjs:828`；`four-skill-wiring.test.mjs:90-95`
- **文件 / 符号**: 新 `src/decision-chain/domain/legacy-choice-rule.mjs`；`kindSpecificGap` 新分支；`EVIDENCE_KINDS` +1；`steps.json` 两条；`planning/SKILL.md` 两句；`move-map.json` 一条；符号：`kindSpecificGap`、`EVIDENCE_KINDS`
- **动作**: 纯规则 → 词表与镜像 → 比较器 → 两步声明 → 两句文本 → 登记
- **使用场景**: `p32-legacy-writer`｜规划第 3/4 步判定｜`check-stage-steps.mjs --stage=make-decision --step=3 与 --step=4`｜看到具名缺口或放行｜不改其他 kind
- **输出 / 失败**: 输出缺口码或完成；失败信号是非旧改被误挡、缺件仍判完成、其它 kind 行为变化
- **边界 / 禁止改动**: 其它 kind 判法、`buildStepGate`、`stage-runtime.mjs`、四档根 SKILL 八项正文、冻结测试
- **依赖**: T001
- **测试层级 / 技能**: 合同测试＋结构断言；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 临时材料根＋任务根（T001 夹具）；三份真实 `decision-log.md` 只读校准
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p32-legacy-choice-machine.test.mjs --reporter=dot`
- **预期退出码**: RED 1（三条未转绿）；GREEN 0（绿）
- **RED 目标失败**: 失败断言：ORACLE-P32-LEGACY-LIST；三条（T001 已写红）
- **GREEN 判定器**: ORACLE-P32-LEGACY-LIST；三条转绿＋护栏仍绿；断言位置＝同文件
- **证据**: `acceptance/V1-legacy/`、`acceptance/V7-write-set/`
- **覆盖上限**: 只证「清单在、形状对、sha 对得上、未答不写范围」；不证明清单内容真实、不证明答复是用户本人
- **停止 / 恢复**: 真实日志出现第三种形态或与 P4/P5 的插入点冲突时停本卡；恢复后只重跑受影响验收
- **完成**: 前置＝T001 红与锚点校准在；完成条件＝三条 oracle 绿＋五行结构断言（词表 1 项、镜像 1 行、**三处 kind 词表相等**：`EVIDENCE_KINDS` 与本文件 import 的 `DECLARED_EVIDENCE_KINDS` 同源、`four-skill-wiring` 镜像与它逐项相等，异源审查 H-F9 点名三处维护会漂移，故用一条断言钉住、声明 2 条、move-map 1 条）＋`four-skill-wiring` 红数仍 2

### 任务 3：给 E、F 两条路径各写一条能红的断言，给 A、B、C 各立一份人读协议

为什么做：六条使用路径只有 D 有回归（`grep` 读数 0/0/0/1/0/0）；写「路径都验过」而没有可判形式，就是「以为写文档＝修好」。
谁在什么时候用：`p32-test-writer` 与 `p32-path-writer`｜T002 之后、有人要引用六路径覆盖率之前｜拿 `stage-evidence-contract.test.mjs` 的追加段与三份协议｜E/F 删对账即红；三份协议缺三件即红｜不给 A/B/C 造机器覆盖的假象。
交付什么：

1. **E（跨版读回）`ORACLE-P32-USE-E`**（追加进 `stage-evidence-contract.test.mjs`）：在隔离树里用 `verify` 产生旧 `receipt_ref`／`output_ref`；施加窄差异（改一份无关文件、不改回执所指输出），仍能用旧 `receipt_ref` 读回旧原件；`exit_code=7` 的失败**不得**被映射成成功；把旧输出文件删掉后读回必须报 `ENOENT` 且不被冒充成功。
2. **F（两次 `status` 对账）`ORACLE-P32-USE-F`**：`status --action=begin`（无本次事实）→ `verify`（`exit_code=7`）→ `status`；对账 `facts` 行、`receipt_ref`、`output_ref` 三件同源；把 `facts` 行里的 `receipt_ref` 抽掉后对账必须失败（负控，证不是字符串在场检查）。
3. **A／B／C 三份人读协议**（各一份，放 `acceptance/AC-USE-{A,B,C}/protocol.md`）：每份写四件——这条路径的动作（照 AC-USE-001/002/003 原文的验证句）、看什么（可打开的清单）、什么算过、什么算不过；并指定判者 `p32-path-{a,b,c}-judge`，判者按协议判一次并写 `verdict.md`。协议里必须有一行明写「本路径只有人读覆盖，没有机器断言」。
   不做什么：不改既有 6 条断言；不给 A/B/C 写文本在场型断言冒充机器覆盖；不把协议写成方法散文（四件缺一件即红）。
   前置：T002（避免与 `legacy_choice` 的改动在同一文件同一批冲突；两者文件不同，串行只为叙述清楚）。
   怎么做：先写 E，跑红（删对账逻辑即红），再写 F；三份协议按 AC 原文逐句对，判者结论独立写。
   怎么验收：验收 3、4。
   证据：`acceptance/AC-USE-E/`、`acceptance/AC-USE-F/`、`acceptance/AC-USE-{A,B,C}/`。
   下游（含何时停）：P27 把 E/F 两条并入回归网；若某条在现有夹具下跑不出红（说明 D 的夹具已覆盖它），停本卡写清「已覆盖」并改成更强的负控，不删断言。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-I2；FR-P32-01；spec 编号：FR-P32-002；AC-P32-003、AC-P32-004；本卡验收 3、4
- **输入**: `specs/archive/clean-architecture-core-usage-20261210/spec.md:204-248`；`stage-evidence-contract.test.mjs:200-278`；`…/P5/acceptance/AC-USE-00{1,2,3,5,6}/verdict.md`
- **文件 / 符号**: `tests/contract/stage-evidence-contract.test.mjs`（只追加）；`acceptance/AC-USE-{A,B,C}/protocol.md` 与 `verdict.md`；符号：`ORACLE-P32-USE-E`、`ORACLE-P32-USE-F`
- **动作**: 写 E 红 → 写 F 红 → 补绿 → 三份协议 → 三位判者结论
- **使用场景**: `p32-test-writer`／`p32-path-writer`｜六路径覆盖率｜`npx vitest run tests/contract/stage-evidence-contract.test.mjs`｜看到 6+2 条与三份结论｜不改既有断言
- **输出 / 失败**: 输出断言与协议；失败信号是 E/F 删逻辑仍绿、协议缺件仍算完成
- **边界 / 禁止改动**: 既有 6 条断言、`stage-runtime.mjs`、归档证据
- **依赖**: T002（叙述顺序；文件不共享）
- **测试层级 / 技能**: 合同测试＋人读协议；`skills/backend-testing/SKILL.md`、`skills/wh-review/contracts/unit-card.md`
- **场景 / 夹具或服务**: 复用既有 `fixture()`；协议用归档任务根的真实判词与回执作样本
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --reporter=dot`
- **预期退出码**: RED 1（任一断言未过）；GREEN 0（8 条全绿）
- **RED 目标失败**: 失败断言：ORACLE-P32-USE-E、ORACLE-P32-USE-F
- **GREEN 判定器**: ORACLE-P32-USE-E；两条转绿；协议由三位具名判者各判一次
- **证据**: `acceptance/AC-USE-{E,F,A,B,C}/`
- **覆盖上限**: E/F 只证公开入口的读回与对账语义，不证真实旧任务里的历史回执；A/B/C 只有人读覆盖
- **停止 / 恢复**: 某条在既有夹具下无红 → 停本卡改更强负控并写清；协议与原 AC 措辞冲突 → 以 AC 原文为准并记缺口
- **完成**: 前置＝T002 绿；完成条件＝E/F 各有正反例原件＋三份协议四件齐＋三位判者结论齐

### 任务 4：按当前字节重出 AC-DOC-003 的判词（更正件，不覆盖旧件）

为什么做：旧判词判的是 `051648bc…`，当前是 `56a770f7…`；`recheck-scene1.md` 只判受影响面；`spec.md:271` 又写「15 条 AC pass」。三种说法并存，读者无法判。
谁在什么时候用：`p32-verdict-writer`｜T003 之后、有人要引用 AC-DOC-003 结论之前｜拿六场景 `command.txt` 与当前字节｜看到新判词带 sha、六场景读数可复现、旧判词被标 superseded 且字节未变｜不改旧判词、不改归档 spec。
交付什么：

1. `acceptance/AC-DOC-003-reissue/replay/`：六场景逐条按各 `command.txt` 复跑，存 stdout／stderr／退出码／cwd／`git rev-parse HEAD`，并在 `replay/manifest.json` 里逐场景写 `{scene, argv, exit_code, judged_sha256}`——**每条都要带它所跑时的字节 sha**，这样「六场景在判词字节上可复现」是可判的而不是靠说（异源审查 H-F12）；命令含 `--test`／`vitest` 的要分 runner 记（`node --test` 与 `npx vitest` 各记终态，避免 I4 那种相反终态再被混记）。
2. `acceptance/AC-DOC-003-reissue/input-sha.txt`：所判字节的 sha256 与行数（`specs/modules/capture-settlement.md`、`specs/modules/index.md`、`src/capture-settlement/domain/reuse-rule.mjs`），与判词第三行 `judged_sha256` 引用同一组值。
3. `acceptance/AC-DOC-003-reissue/observer-current.md`：按当前字节重采**场景一**的观察者原答（含 `### 场景一` 当前行号、`:143` 所在行、入口装配行号），**不改旧 `observer.md`**；并在文件头写一行覆盖声明：「其余五场景的 `observer.md` 是旧时点原件，其行号未重采；若判词引用它们，按旧时点读」（同源审查 S-F10：只重采一份不等于六份都新鲜）。
4. `acceptance/AC-DOC-003-reissue/verdict.md`：头四行固定为 `supersedes: …/AC-DOC-003/judge.md`、`superseded_sha256: <被取代原件的 sha>`、`judged_sha256: <所判字节的 sha>`、`原件保留`；正文写「判了什么／没判什么／六场景读数／与 `recheck-scene1.md` 的关系」；结论只能取 `通过`／`不通过`＋一条以上阻断项（照旧判词的写法），不得写「部分通过」。**首行是 `supersedes`，sha 在第三行**——两者不放同一行，避免「首行既是 supersedes 又是 sha」的自相矛盾（异源审查 H-F4）。
5. `acceptance/AC-DOC-003-reissue/superseded.md`：列出被取代的原件清单与它们的当前 sha256（证明未改动）。
   不做什么：不改旧判词、旧 `observer.md`、旧 `input.md`／`output.txt`；不改归档 `spec.md`；不把 `recheck-scene1.md` 的「受影响面通过」写成整卡通过。
   前置：T003（同一批证据区结构）。
   怎么做：先固定所判字节（sha＋行数），再逐场景复跑，再写新观察者，最后写判词；判词里每个数字旁边写它的命令。
   怎么验收：验收 6。
   证据：`acceptance/AC-DOC-003-reissue/`。
   下游（含何时停）：主会话把新判词指针写进 spec 与收口材料；若当前字节在复跑期间又变（sha 与 `input-sha.txt` 不等），停在重采一步，不写判词。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: PRD-I3；FR-P32-01／06；spec 编号：FR-P32-003；AC-P32-006；本卡验收 6
- **输入**: `…/AC-DOC-003/{judge.md,recheck-scene1.md,scenes/*/command.txt}`；`specs/modules/{capture-settlement.md,index.md}`；`src/capture-settlement/domain/reuse-rule.mjs`
- **文件 / 符号**: `acceptance/AC-DOC-003-reissue/{replay/,input-sha.txt,observer-current.md,verdict.md,superseded.md}`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 固定字节 → 六场景复跑 → 重采观察者 → 写判词 → 记 superseded
- **使用场景**: `p32-verdict-writer`｜引用 AC-DOC-003 之前｜更正件目录（`acceptance/AC-DOC-003-reissue/{replay/,input-sha.txt,observer-current.md,verdict.md,superseded.md}`）｜看到 sha 与当前字节相等、六场景读数齐｜不改旧件
- **输出 / 失败**: 输出更正件；失败信号是判词 sha 与当前字节不等、旧件 sha 变了、结论写成「部分通过」
- **边界 / 禁止改动**: 归档任务根任何旧文件、归档 `spec.md`、本任务 `spec.md`
- **依赖**: T003（叙述顺序）
- **测试层级 / 技能**: 复跑＋人读判词；`skills/backend-testing/SKILL.md`、`skills/wh-review/contracts/spec-maker.md`
- **场景 / 夹具或服务**: 真实仓库字节；命令逐字取各 `command.txt`
- **RED/GREEN 门禁命令**: `bash -c "cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 && shasum -a 256 specs/modules/capture-settlement.md"`（与判词首行比对）
- **预期退出码**: RED 1（判词首行 sha 与命令输出不等）；GREEN 0（相等）
- **RED 目标失败**: 失败断言：ORACLE-P32-T004；判词首行 sha 与命令输出不等即假
- **GREEN 判定器**: ORACLE-P32-T004；独立读者按 `verdict.md` 四件核
- **证据**: `acceptance/AC-DOC-003-reissue/`
- **覆盖上限**: 只覆盖六场景声明的命令；不覆盖文档「测试」节未在六场景出现的命令，也不证明文档语义正确
- **停止 / 恢复**: 复跑期间字节变化 → 停在重采一步；命令在本仓跑不动（缺依赖） → 记 `unavailable`＋原因，不伪造输出
- **完成**: 前置＝T003 绿；完成条件＝`input-sha.txt` 与判词首行一致＋六场景各有一份读数＋旧件 sha 未变（`superseded.md` 逐条列）

### 任务 5：补齐 vitest 白名单并加一条防漂检查

为什么做：同一 node:test 文件在两条 runner 下终态相反；`exclude` 是逐个文件的名单，33 个漏项没人发现（I4 病根）。
谁在什么时候用：`p32-config-writer`／`p32-test-writer`｜最后一个改测试配置的包｜拿 `vitest.config.mjs` 与扫描清单｜看到漏项为 0、防漂检查能点名新漏项｜不改 include、不做目录级排除。
交付什么：

1. `acceptance/V5-vitest/scan.txt`：扫描脚本原输出（454／50／17／33），逐条列 33 个文件。
2. `vitest.config.mjs`：33 条 exclude（按路径字母序并入现有段落，每段一句注释写「本批 node:test 文件，证据命令用 `node --test` 直接调用」）；不动 include 与 `poolOptions`。
3. `tests/contract/vitest-exclude-drift.test.mjs`：双向断言——(a) include 根内每个 import `node:test` 的 `*.test.mjs` 必须出现在 `exclude`，否则点名文件；(b) `exclude` 里每条 `*.test.mjs` 必须在盘上存在且确实 import `node:test`，否则点名「多排」；两向都读 `vitest.config.mjs` 的当前字节，不抄常量。
4. `acceptance/V5-vitest/collect.output`：`npx --no-install vitest run tests/contract --reporter=dot` 的收集面读数（本卡只要求不再出现 `No test suite found`；该命令的其它红若存在，逐条记基线，不当本包失败）。
   不做什么：不改 include；不把整个 `tests/**` 排除；不改 `poolOptions`；不修 `four-skill-wiring` 的两条红。
   前置：T003（E/F 写进 `tests/contract` 后才扫，避免漏掉新文件）。
   怎么做：先跑扫描存清单 → 改配置 → 写防漂检查 → 跑一次整树收集面 → 存读数。
   怎么验收：验收 5。
   证据：`acceptance/V5-vitest/`。
   下游（含何时停）：CI 与 `npm run test:contract` 的读者；若整树收集面出现与 `No test suite found` 无关的新红，逐条记基线并交主会话，不当本包失败、也不假装绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: PRD-I4；FR-P32-01／08；spec 编号：FR-P32-004；AC-P32-005；本卡验收 5
- **输入**: `readiness/greps.output` 第 4 节的扫描方法；`vitest.config.mjs:17-66`
- **文件 / 符号**: `vitest.config.mjs`；新 `tests/contract/vitest-exclude-drift.test.mjs`；符号：`exclude` 名单与双向断言标签
- **动作**: 扫描 → 补 33 条 → 写双向断言 → 跑收集面
- **使用场景**: `p32-config-writer`｜整树收集｜`npx vitest run tests/contract`｜看到无 `No test suite found`｜不改 include
- **输出 / 失败**: 输出配置与断言；失败信号是仍有漏项、或把真 vitest 测试排掉
- **边界 / 禁止改动**: include、`poolOptions`、`four-skill-wiring.test.mjs` 的红
- **依赖**: T003
- **测试层级 / 技能**: 配置检查＋合同测试；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 真实仓库文件
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/vitest-exclude-drift.test.mjs --reporter=dot`
- **预期退出码**: RED 1（双向断言任一失败）；GREEN 0（全绿）
- **RED 目标失败**: 失败断言：ORACLE-P32-T005；从 exclude 删任一 `node:test` 文件 → 该测试点名红；多加一条（非 node:test）→ 也红
- **GREEN 判定器**: ORACLE-P32-T005；该测试双向断言绿
- **证据**: `acceptance/V5-vitest/`
- **覆盖上限**: 只覆盖 include 根内 `*.test.mjs`；不覆盖 `.mjs` 之外的测试扩展名，也不证明被排除文件的测试质量
- **停止 / 恢复**: 整树收集面出现无关新红 → 记基线交主会话，不改本包判据
- **完成**: 前置＝T003 绿；完成条件＝扫描清单 33 条逐条进名单＋双向断言绿＋收集面无 `No test suite found`

### 任务 6：出 T002 状态更正件，附「重跑不可执行」的原输出

为什么做：归档状态行写「下游读回未发生」，实物是「读回发生了但带方法偏差、原件自述不是闭环」；两句话并存，引用「T002 已验收」的人会落到与原件冲突的位置（I5 病根）。
谁在什么时候用：`p32-state-writer`｜T005 之后、有人引用 T002 状态之前｜拿 `spec.md:22`、`AC-E-004/verdict.md` 与身份冲突原输出｜看到更正件把三件事分层写清｜不改归档 spec、不冒充闭环。
交付什么：

1. `acceptance/AC-CONTRACT-002-state/correction.md`：头两行固定 `supersedes: specs/archive/clean-architecture-module-boundary-20261209/spec.md:22（只读，本包不改）` 与 `supersedes_sha256: <该行所在文件的 sha256>`（同源审查 S-F11：更正件要有与 I3 同规格的锚）；正文四段——**读者入口**（开头一段写清「读到归档 `spec.md:22` 那行的人应把本件当作它的更正；该行仍写旧值，改它的权限在归档 owner，本包不改」＋本件被谁引用，异源审查 H-F6）；**机器面**（`clean-architecture-contract.test.mjs` 19/19、gate 25/25 在当前字节复跑的真实读数与退出码）；**读回面**（AC-E-004 判 pass，但四次 `verify` 用 `--task=p6-t002-readback-20261210` 与 `/Users/Hugh/Hugh/Project/p6-t002-fixture/`，原件自述「不是 T002 的闭环」）；**状态面**（归档 `spec.md:22` 写 `incomplete` 的真正含义是「未在 T002 任务根闭环」，owner 只有一处写 `t003 执行者`——主会话并入 spec 时同批引用本件，不得另立第二个 owner）。
2. `acceptance/AC-CONTRACT-002-state/rerun-unavailable.output`：`node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=workflowhub --task=clean-architecture-module-boundary-20261209` 的原输出（`WorkflowHub identity conflict`）与恢复条件（在 T002 的认证工作树里重跑）。
3. `acceptance/AC-CONTRACT-002-state/readback.txt`：`AC-E-004/verdict.md` 里「方法偏差」「它不是 T002 的闭环」「owner＝T002」三处原文摘录与行号。
   不做什么：不改归档 `spec.md:22`；不用 AC-E-004 的 pass 写「闭环」；不重跑（不可执行，原输出已留）。
   前置：T005（叙述顺序；文件不共享）。
   怎么做：先复跑机器面读数，再摘读回面原文，最后写更正件与恢复条件。
   怎么验收：验收 7。
   证据：`acceptance/AC-CONTRACT-002-state/`。
   下游（含何时停）：主会话决定是否在 T002 认证工作树里重跑（能拿到四条 `verify` 原件时，本更正件降为指针）；若 `AC-E-004` 原件字节与摘录不符，停本卡重读，不改摘录。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**: PRD-I5；FR-P32-01／06；spec 编号：FR-P32-005；AC-P32-007；本卡验收 7
- **输入**: `specs/archive/…module-boundary-20261209/spec.md:22`；`…/AC-E-004/verdict.md`；`readiness/greps.output` 第 5 节
- **文件 / 符号**: `acceptance/AC-CONTRACT-002-state/{correction.md,rerun-unavailable.output,readback.txt}`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 复跑机器面 → 摘读回面原文 → 写更正件 → 记恢复条件
- **使用场景**: `p32-state-writer`｜引用 T002 状态之前｜更正件目录（`acceptance/AC-CONTRACT-002-state/{correction.md,rerun-unavailable.output,readback.txt}`）｜看到三层分开写｜不改归档行
- **输出 / 失败**: 输出更正件与原输出；失败信号是把 pass 写成闭环、或改了归档 spec
- **边界 / 禁止改动**: 归档 `spec.md`、`AC-E-004/verdict.md`、本任务 `spec.md`
- **依赖**: T005（叙述顺序）
- **测试层级 / 技能**: 复跑＋人读更正；`skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 真实仓库字节＋真实 CLI 原输出
- **RED/GREEN 门禁命令**: `node --test tests/contract/clean-architecture-contract.test.mjs`（19/19）；`node --test tests/contract/clean-architecture-contract.test.mjs tests/contract/clean-architecture-sample.node-test.mjs`（25/25，即 T002 归档卡声明的 `gate_cmd`，同源审查 S-F7 要求点名）；`node tools/cli/stage-runtime.mjs status --action=begin --stage=build-code --project=workflowhub --task=clean-architecture-module-boundary-20261209`（不可执行原输出）
- **预期退出码**: RED 1（前者非 0；或后者能跑通＝重跑可行）；GREEN 0（前者 19/19；后者按身份冲突非 0，正是要留档的原输出）
- **RED 目标失败**: 失败断言：ORACLE-P32-T006；若后者能跑通，说明重跑可行，更正件应改为指针
- **GREEN 判定器**: ORACLE-P32-T006；独立读者按三段核
- **证据**: `acceptance/AC-CONTRACT-002-state/`
- **覆盖上限**: 只更正记录，不重跑读回；不证明合同内容正确
- **停止 / 恢复**: 摘录与原件不符 → 停本卡重读；主会话拿到 T002 工作树 → 本件降为指针
- **完成**: 前置＝T005 绿；完成条件＝**四段**齐（读者入口／机器面／读回面／状态面）＋不可执行原输出在＋摘录可逐字回查（N6）

## 这一 Phase 怎么验收？

每条只写本包可判的条件，不写 AC 终稿编号（AC 由主会话并入 spec 时定）。

### 验收 1（I1 出口）：清单缺、sha 错、题面缺件，第 3 步都判不完成

- **怎么验**：`p32-ac1-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-001/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-001/`。
- **怎样算通过**：规划任务、`decision-log.md` 有旧改题面，材料根 `quality/evidence/research/<task>-legacy-impact.md` ①不存在 → 步骤判 `不完成`、缺口含 `LEGACY_CHOICE_LIST_MISSING`；②存在但某行不足九列或编号跳号 → `LEGACY_CHOICE_LIST_SHAPE`；③题面 `sha256` 与清单当前字节不等 → `LEGACY_CHOICE_SHA_MISMATCH`；④题面五件缺一件 → `LEGACY_CHOICE_QUESTION_INCOMPLETE`；四件齐且 sha 相符 → 判 `完成`。
- **什么条件停手**：缺件仍判完成；或错误码不点名是哪一件；或**零信号任务被挡**（护栏）；或「声明旧功能改造但零信号」被放行（应红 `LEGACY_CHOICE_DECLARED_NO_RECORD`）。
- 反例：把清单内容写成「见某节」的一行占位（无 `L-NN` 行）→ 仍判不完成。
- **证据是哪一份**：`acceptance/V1-legacy/good.output`、`bad-list-missing.output`、`bad-list-shape.output`、`bad-sha.output`、`bad-question.output`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-001/`。
- **谁判**：`p32-ac1-judge`（未参与实现的独立测试者）；证明哪条：I1。

### 验收 2（I1 消费与零信号）：未答不写范围；零信号放行、声明与实物冲突必红

- **怎么验**：`p32-ac2-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-002/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-002/`。
- **怎样算通过**：有旧改信号且第 4 步未答而写了「受影响范围」→ `LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER` 且步骤判不完成；有原答且 sha 与清单一致 → 判完成；**零信号任务**（无题面句、无清单、无 `L-NN`＋sha）→ 第 3／4 步都判完成且无缺口码；**声明「旧功能改造」却零信号** → `LEGACY_CHOICE_DECLARED_NO_RECORD`、判不完成。
- **什么条件停手**：有信号时未答写范围仍完成；或零信号被误挡；或「声明旧功能改造却零信号」被放行。
- 反例：`decision-log.md` 声明「新功能」但材料根里存在 `-legacy-impact.md` → **仍按有信号严格判**（声明压不过实物信号，堵 F8 的绕行路径）。
- **证据是哪一份**：`acceptance/V1-legacy/good-consume.output`、`bad-scope.output`、`zero-signal-pass.output`、`bad-claim-new-but-evidence.output`、`bad-declared-no-record.output`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-002/`。
- **谁判**：`p32-ac2-judge`（未参与实现的独立测试者）；证明哪条：I1。

### 验收 3（I2 E/F）：删对账或多字段拒绝，断言必须红

- **怎么验**：`p32-ac3-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-003/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-003/`。
- **怎样算通过**：`npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --reporter=dot` → 8 条绿（既有 6＋新增 2）；**真删实现里的比较**而不是改断言——把 F 用例里「`facts` 行 `receipt_ref` 与回执 `receipt_ref` 相等」那一行比较去掉、保留其余，重跑必须红（`acceptance/AC-USE-F/red-after-delete.output`）；把 E 的失败映射（`exit 7` 当成功）恢复，重跑必须红（`acceptance/AC-USE-E/red-after-restore.output`）。同源审查 S-F9／异源审查 H-F10 点名「把条件改成恒真」不算负控，本条按它的修法写成「删比较」。
- **什么条件停手**：E/F 在删掉那一行比较后仍绿（说明判的是字符串在场）；或既有 6 条被改动后语义变化。
- 反例：把 E 的判据改成「输出文件存在」→ 删文件后仍绿，判红。
- **证据是哪一份**：`acceptance/AC-USE-E/{green.output,red-after-removal.output}`、`acceptance/AC-USE-F/{green.output,red-control.output}`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-003/`。
- **谁判**：`p32-ac3-judge`（未参与实现的独立测试者）；证明哪条：I2。

### 验收 4（I2 A/B/C）：三份协议能被人照做，且明写没有人读以外的覆盖

- **怎么验**：`p32-ac4-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-004/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-004/`。
- **怎样算通过**：三份 `protocol.md` 各有四件（动作／看什么／什么算过／什么算不过）＋一行「本路径只有人读覆盖」；三位判者 `p32-path-{a,b,c}-judge` 各交 `verdict.md`，且每份必须写四件：判者身份（谁、什么上下文）、判时、实际打开的原件路径、结论（照协议四件逐条给）——同源审查 ③ 指出原文没要求这些，独立性不可核（同源审查 ③ 附注）。**本条的判据是人读，没有机器承载**：E/F 两条断言不读 `protocol.md`，所以「删一份协议就变红」这句不成立（同源审查 S-F6）；缺件靠一位独立读者复读三份并给 `acceptance/AC-USE-A/coverage-reader.md` 判结论。
- **什么条件停手**：协议缺件；或把「有人读协议」写进「机器覆盖数」；或判者结论由作者代写。
- 反例：协议只写「按 AC-USE-001 执行」而不写看什么 → 判红（无法照做）。
- **证据是哪一份**：`acceptance/AC-USE-{A,B,C}/{protocol.md,verdict.md}`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-004/`。
- **谁判**：独立读者（三位判者之一复核另两份）；证明哪条：I2。

### 验收 5（I4）：漏项归零，且再漏一个会被点名

- **怎么验**：`p32-ac5-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-005/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-005/`。
- **怎样算通过**：`acceptance/V5-vitest/scan.txt` 的 33 条逐条出现在 `vitest.config.mjs`；防漂检查（计划件 `planned:tests/contract/vitest-exclude-drift.test.mjs`，owner `p32-test-author`）→ 0；从 exclude 删任一 `node:test` 文件 → 该测试点名红；往 exclude 加一条非 `node:test` 文件 → 点名「多排」红；`npx vitest run tests/contract` 的收集面不再出现 `No test suite found`。
- **什么条件停手**：仍有漏项；或防漂检查只做单向；或把真 vitest 测试排掉。
- 反例：把 `tests/contract/stage-evidence-contract.test.mjs`（vitest 形态）写进 exclude → 反向断言点名，判红。
- **证据是哪一份**：`acceptance/V5-vitest/{scan.txt,collect.output,drift-green.output,drift-red.output}`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-005/`。
- **谁判**：`p32-ac5-judge`（未参与实现的独立测试者）；证明哪条：I4。

### 验收 6（I3）：新判词绑当前字节，旧件一字未动

- **怎么验**：`p32-ac6-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-006/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-006/`。
- **怎样算通过**：`acceptance/AC-DOC-003-reissue/verdict.md` 首行的 sha256 与 `shasum -a 256 specs/modules/capture-settlement.md` 当前输出相等；`input-sha.txt` 三个文件与当前字节相等；六场景各有 stdout／退出码；`superseded.md` 列的旧件 sha256 与改前一致；旧 `judge.md` 仍写「不通过」（未被改）。
- **什么条件停手**：判词 sha 与当前字节不等；或旧件被改；或结论写成「部分通过」；或六场景只跑了一部分还写「全过」。
- 反例：把 `observer.md` 原地改成新行号 → `superseded.md` 的 sha 比对失败，判红。
- **证据是哪一份**：`acceptance/AC-DOC-003-reissue/{verdict.md,input-sha.txt,replay/,observer-current.md,superseded.md}`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-006/`。
- **谁判**：独立读者；证明哪条：I3。

### 验收 7（I5＋写集）：状态分层写清，写集不越界

- **怎么验**：`p32-ac7-judge` 在隔离任务根按本节「反例」逐条跑真实入口，读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-007/`。
- **测试数据从哪来**：本节「反例」列出的坏例与正例夹具；读数目录 `quality/evidence/build-code/P32/acceptance/AC-P32-007/`。
- **怎样算通过**：`acceptance/AC-CONTRACT-002-state/correction.md` **四段**齐（读者入口／机器面／读回面／状态面），机器面与读回面两段的读数各带命令；`rerun-unavailable.output` 是 `WorkflowHub identity conflict` 的原文；**写集面按基线比对而不是要求工作树干净**——`git status --short` 与基线（`readiness/identity.output` 的两行：别人改的 `tools/cli/check-requirements-table.mjs`＋未跟踪的本任务材料目录）相减后，剩下的路径必须 ⊆ 本卡写集（新增 3 个、修改 8 个、证据区新增目录），且不出现 `specs/archive/**` 与历史证据文件（同源审查 S-F8／异源审查 H-F5：基线本身不干净，要求「只含写集」会诱导执行者清理别人的文件）；`node --test tests/contract/four-skill-wiring.test.mjs` 仍 6 passed / 2 failed（不增加）。
- **什么条件停手**：把 pass 写成闭环；或改了归档 `spec.md`／旧判词；或**与基线相减后**仍有写集外路径（本条不因别人的文件而红）；或 `four-skill-wiring` 红数从 2 变多。
- 反例：为了让 `four-skill-wiring` 变绿去改它的两条旧断言 → 越界，判红。
- **证据是哪一份**：`acceptance/AC-CONTRACT-002-state/`、`acceptance/V7-write-set/git-status.output`、`acceptance/V7-write-set/four-skill-wiring.output`；目录 `quality/evidence/build-code/P32/acceptance/AC-P32-007/`。
- **谁判**：`p32-ac7-judge`（未参与实现的独立测试者）＋独立审查；证明哪条：I5＋边界。

## 怎么验证？

- **测试面一：新合同测试**。`npx --no-install vitest run tests/contract/p32-legacy-choice-machine.test.mjs tests/contract/vitest-exclude-drift.test.mjs --reporter=dot` 必须 0；每条 oracle 有正反例；`acceptance/V1-legacy/red/` 保留实现前红读数。
- **测试面二：追加与既有**。`npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --reporter=dot` 必须 0（8 条）；`node --test tests/contract/four-skill-wiring.test.mjs` 必须仍是 6/2（`acceptance/V7-write-set/four-skill-wiring.output` 记基线对照）；`node --test tests/contract/module-docs-contract.test.mjs` 必须 3/3。
- **测试面三：收集面**。`npx --no-install vitest run tests/contract --reporter=dot` 不再出现 `No test suite found`；该命令其它红逐条记基线（`acceptance/V5-vitest/collect.output`），不当本包失败、不写成本包通过。
- **不用测试面**：真实规划任务上走完一次「出清单→出题→答复→写范围」的全链（需要真人答复）不在本卡证明；由收口读者按真实任务判。
- **证明上限**（必须随卡说清）：
  1. **只证形状与绑定**：机检只判清单存在、九列、编号连续、sha 绑定、未答不写范围；不判清单内容是否真实、是否漏了调用点。
  2. **不证明答复是用户本人**：`legacyAnswerGaps` 只判「有原答且 sha 一致」。
  3. **A/B/C 是人读面**：三份协议没有机器断言，不冒充覆盖率；六条路径的机器覆盖是 D＋E＋F＝3/6。
  4. **AC-DOC-003 只覆盖六场景声明的命令**：文档「测试」节未在六场景出现的命令未逐条复跑。
  5. **exclude 只覆盖 `*.test.mjs`**：其它扩展名的 node:test 文件不在本包判据内。
  6. **T002 只更正记录**：不动归档 spec，也不在 T002 真实任务根重跑；「闭环」仍待主会话按权限决定。
  7. **规划档才生效**：`check-stage-steps.mjs` 按 `decision-log.md`「级别与路线」选 `workflows/make-decision/steps.json` 的 flows 表；声明「普通」「小改动」的任务读的是另一张表，本包的两条声明对它们不存在（实测见 `readiness/greps.output` 第 6 节）。这不是缺陷，是范围：其余三档的同一句交 P4／P5 的持笔者。
  8. **审查交付层的覆盖缺口**：异源审查按唯一入口派出 4 个 provider（kimi/codex/pi/antigravity，均 completed），但其中一个 provider 读不到 `unit_material` 里那 77.7KB 的单行字符串（单行 50KB 上限），只回了「读不到材料」；这是本单元交付形状的缺口，不是本 Phase 设计的缺口（异源审查 H-F12）。owner＝本单元派发者；恢复条件＝下一次派发把 Phase 卡分段或改用 ref＋分段摘要，再补一次窄派发。
  9. **零信号不等于不是旧改（覆盖上限，不是已解决）**：机器只判「有信号就必须齐」；一个真做了旧改却既没写题面句、没建清单、也没写 `L-NN`＋sha 的任务，会被放行、且**没有任何警告**（检查器没有 warning 通道，本包也不新增）。这是为防「普通任务假红」（N1）付的代价，人读判据仍在根 `#legacy-choice-gate` ⑦，owner＝独立判者。**本条在窄复验 N8 里被再次点名，按覆盖上限记，不当已修。**
  10. **范围句只认一处**：`scopeWritten` 只读 `decision-log.md`；若真实任务把「受影响范围」写在别处（大纲文件），`SCOPE_WITHOUT_ANSWER` 不会触发，属未覆盖（N5），owner＝独立判者；T001 的形态校准记录里要写实际落点。

## 下一消费者拿什么继续？

- **下游一**：P11（恒红基线）｜拿 `acceptance/V7-write-set/four-skill-wiring.output` 与 `acceptance/V5-vitest/collect.output`｜动作是把两条既有红与收集面红按「命令＋失败名＋退出码」写进基线，不改本包判据。
- **下游二**：P27（回归网）｜拿 `p32-legacy-choice-machine.test.mjs`、`stage-evidence-contract.test.mjs` 的两条新断言、`vitest-exclude-drift.test.mjs` 三个文件｜动作是把三类拒绝与双向断言并入能红也能绿的回归网，不改本文件。
- **对手方**：主会话（spec 单写主）｜拿十一格卡、验收 1–7、`09-index-row-draft.md`｜动作是写 P32 的 spec 增量、并入 `phases/index.md` 与本卡索引行，并把其余三档的待插入原文并入 P4/P5 的 `steps.json`。
- **残余与未闭环**：`four-skill-wiring` 两条旧红（owner P4/P9）；`spec.md:271` 自证状态行（owner 主会话）；`observer.md` 旧行号（owner 归档任务）；其余三档未接 `legacy_choice`（owner P4/P5）；T002 重跑（owner 主会话）；A/B/C 的人读覆盖（owner 三位判者）。
- **未验证项**：真实规划任务上的旧改全链；`CONSTITUTION` 相关的结构检查（`node tools/cli/verify-structure.mjs`）在加新文件后的完整读数（T002 完成后跑一次，读数进 `acceptance/V7-write-set/verify-structure.output`）。

## 派发预算

- **各次派发做什么**：T001 测试先行（测试作者）；T002 旧改机检（开发写者，独占三处共享文件）；T003 两条断言＋三份协议（测试作者写断言、方法作者写协议）；T004 更正件（判词写者）；T005 配置与防漂检查（配置写者）；T006 状态更正（记录写者）。
- **哪一段与谁并行**：T003 的 E/F 与 T004 的复跑可并行（文件与证据目录互斥）；T005 必须在 T003 之后（要扫到新文件）；T006 与 T002 无共享文件，可与 T003 并行；三处共享文件（`check-stage-steps.mjs`、`planning/steps.json`、`move-map.json`）只由 T002 一个持笔者串行写。
- **超过预算写理由**：本卡不设次数上限；五个子件各自要一个能被第三方判的产物，少一件就回到「只有两件」的降级方案（已被否）。
- **审查轮次**：本 Phase 只派一次独立审查与一次独立测试（按内核 R1），不重开。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P32 五件延后产物` 节的 `FR-P32-001…005` 与 Appendix A（续）的 `AC-P32-001…007`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `src/decision-chain/domain/legacy-choice-rule.mjs`、`tools/cli/check-stage-steps.mjs`、`runtime/task/final-chain-runner.mjs`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`tests/contract/p32-legacy-choice-machine.test.mjs`、`tests/contract/stage-evidence-contract.test.mjs`、`tests/contract/vitest-exclude-drift.test.mjs`、`tests/contract/four-skill-wiring.test.mjs`、`vitest.config.mjs`、`docs/architecture/move-map.json`
- **依赖**: none
- **写序（不当前置）**: 与包 3（P23）／4（P24）／5（P25）／9（P29）／10（P30）／15（P35）／18（P38）／19（P39）共享文件，按 `phases/index.md`「热文件 → 写序」总表后写；本包不改它们的判据。
- **消费者**: P31（基线）；P27（回归网）；主会话（spec 单写主）
- **gate_cmd**: `npx --no-install vitest run tests/contract/p32-legacy-choice-machine.test.mjs tests/contract/stage-evidence-contract.test.mjs tests/contract/vitest-exclude-drift.test.mjs --reporter=dot`
- **oracle**: ORACLE-P32-LEGACY-LIST、ORACLE-P32-LEGACY-SHA、ORACLE-P32-LEGACY-CONSUME、ORACLE-P32-LEGACY-NO-SIGNAL、ORACLE-P32-USE-E、ORACLE-P32-USE-F；断言位置＝`tests/contract/p32-legacy-choice-machine.test.mjs`（T001 新建并先写红，本卡写作时该文件尚不存在）与 `tests/contract/stage-evidence-contract.test.mjs`（T003 追加）；人读协议标签 ORACLE-P32-USE-A、ORACLE-P32-USE-B、ORACLE-P32-USE-C 的断言位置＝判者 `p32-path-{a,b,c}-judge` 的 `verdict.md`（人读，不是机器）；ORACLE-P32-T004、ORACLE-P32-T005、ORACLE-P32-T006
- **evidence_path**: `planned: quality/evidence/build-code/P32/acceptance/V0-readiness/`、`…/V1-legacy/`、`…/AC-USE-E/`、`…/AC-USE-F/`、`…/AC-USE-A/`、`…/AC-USE-B/`、`…/AC-USE-C/`、`…/AC-DOC-003-reissue/`、`…/V5-vitest/`、`…/AC-CONTRACT-002-state/`、`…/V7-write-set/`
- **STOP**: 真实 `decision-log.md` 出现第三种旧改块形态、锚点三份都对不上、非旧改被误挡、`four-skill-wiring` 红数增加、复跑期间文档字节变化、T002 重跑意外可行（更正件应降为指针）时停该条路径；找对应任务持有者修；其余任务继续，原失败原件不删
- **覆盖需求**: R32（I1–I5）
- **Done**: 前置＝本卡开工就绪表十五条命令真跑过且读数落盘（`run-checks` 那条是诊断读数，不作门）；完成条件＝验收 1–7 各有本次运行原件、六个 oracle 绿且 `V1-legacy/red/` 有实现前红读数、三份人读协议的判者结论齐、`four-skill-wiring` 仍 6/2、`git status --short` 只含写集；只能人读的项未执行时记 `incomplete`，不记为 Done

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P32-001**：pass（证据：`quality/evidence/build-code/P32/acceptance/AC-P32-001/verdict.md`）
- **AC-P32-002**：pass（证据：`quality/evidence/build-code/P32/acceptance/AC-P32-002/verdict.md`）
- **AC-P32-003**：pass（证据：`quality/evidence/build-code/P32/acceptance/index.json`）
- **AC-P32-004**：pass（证据：`quality/evidence/build-code/P32/acceptance/index.json`）
- **AC-P32-005**：pass（证据：`quality/evidence/build-code/P32/acceptance/AC-P32-005/verdict-collect.md`）
- **AC-P32-006**：pass（证据：`quality/evidence/build-code/P32/acceptance/index.json`）
- **AC-P32-007**：pass（证据：`quality/evidence/build-code/P32/acceptance/AC-P32-007/verdict.md`）
