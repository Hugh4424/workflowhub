# Phase P5 — 旧改真实示范与 T004 对齐

本文件写给本 Phase 的实施者、独立审查者、下游的整链验收者（T009）与收工读方；读完要能说清先冻结什么、先改哪个符号、怎么跑旧→新→旧、回退凭什么断言、缺哪三件时只做调查不做切换。

## 哪些节必须写，哪些可以省？

八块顺序：为什么现在做 → 服务哪些需求与意图 → 交出什么（含开工就绪表）→ 给谁用 → 开始前读什么 → 每个文件由谁改 → 每张任务卡 → 怎么验收 → 怎么验证 → 下一消费者 → 派发预算 → 机器字段。本卡八块齐；写作前脚手架整节删除。

## 为什么现在做，依据是什么？

旧改最容易死在两件事上：旧行为没冻住，出问题回不去；调用点没列全，改一处坏一片。本仓已经有一条**真在用的旧链**可以把这两件事一次做实——`tools/cli/check-decision-log-chain.mjs` 里「承诺来源」这条边：判断函数自己在判定过程里调端口去读原话字节、切片、比对（`:650-680`），同一段读序列在 `answerSourceWarnings` 里又抄了一遍（`:503-522`）。它同时被三类生产调用点（自检劝告、收工读方、发布清单）和 12 个测试读着，切一刀就当场知道断没断。

- **结果**：改旧功能的人拿到一条真的走过旧→新→旧 的示范：取数搬进 `src/decision-chain/**`，判断只判断；回退用字节哈希认身份；缺基线、漏调用方、回退未生效当场停批。
- **非目标**：不做全仓旧功能迁移；不改外部身份合同（`scanned` 三行契约与退出码语义）；不新增 CLI、公共行为、stage、gate；不改 `runtime/task/final-chain-runner.mjs`、`runtime/distribution/runner-release.mjs`、`specs/backend/architecture.md`、`specs/api/contract.md` 正文；不修旧账红；不写 `spec.md`、`phases/index.md`、`decision-log.md`。
- **与其它 Phase 的区别**：P3 交「旧改影响清单与二选一题」；P4 交「模块拆分判据与样例」；本 Phase 只在一条真实旧链上做切换、回退、回归与 T004 落点，不重写 P3／P4 的判据，也不替 T009 做整链验收。
- **依据**：
  - 需求意图：`quality/evidence/requirements/2026-12-11-requirement-intents.md:36-41`（R-14.5）、`:43-48`（R-14.6）、`:50-55`（R-14.7）、`:64-69`（R-14.9）、`:78-83`（R-14.11）、`:286-291`／`:293-298`／`:300-305`（R-20.1–20.3）。
  - 包界与独立验收：`quality/evidence/breakdown/2026-12-11-breakdown-v2.md:367-371`（包 5 人话卡）、`:325-330`（P3→P5、P4→P5、P-04→P5、T002／T003 供件边）。
  - 共用背景与缺口：`quality/evidence/convergence/context-pack.md:80`（候选旧链与真实读数）、`:95`（G4）。
  - 上游已交回的卡：`phases/P3-legacy-choice.md:147`（影响清单 9 列与调用方五格定义）、`:297-301`（P5 拿什么）；`phases/P4-module-split.md:156-173`（拆并判据与 12 字段）。
  - 本包现场读数（2026-12-11，HEAD `c08ee2bda867289e988f62bc7d12aa6faeded77f`）：`quality/evidence/build-code/P5/p5/raw/baseline-s1.txt`…`s6-missing.txt`、`raw/callsite-denominator.txt`、`raw/regression-baseline-*.txt`、`raw/readiness.txt`。

### 这条旧链本来给谁什么（先问，再定切哪里）

| 调用方 | 它本来拿到什么 | 现在怎么满足 | 切这一刀会碰到它吗 |
| --- | --- | --- | --- |
| `tools/cli/run-checks.mjs:216-220` | 装好后自检里的一条**劝告**（永不作门，失败只打印不加入 failures） | 按文件名 `spawnSync` 调 `check-decision-log-chain.mjs`，无参数扫仓 | 会。必须保住「退出码非 0 也不阻断聚合」的语义 |
| `runtime/task/final-chain-runner.mjs:483-540` | 一次**执行的身份证**：恰好一行 `scanned {input_path,input_sha256,checker_sha256}`、一行 `advisory complete: N warning(s), non-blocking, exit 0`、以及绑定到当前字节的退出码 | 读 receipt 里的命令与输出，逐字段比对 `checker_sha256 === sha256(检查器字节)` | 会。三键名、行数、正则、退出码语义一个字都不能动 |
| `runtime/distribution/runner-release.mjs:85`＋`:37-59` | 发布清单里这个检查器，以及它**静态 import 闭包**里的所有文件 | 入口显式列名，依赖由 `import`／字面量 `import()` 自动带 | 会。新模块必须被字面量静态 import 带进闭包，用计算路径的动态 import 会被静默漏掉 |
| 12 个测试（见 `raw/callsite-denominator.txt` 类 4） | 具名错误码与 `scanned` 契约的行为断言 | 9 个静态 import 具名导出（`checkDecisionLogChain`／`createGitBlobReader`／`stripLeadingMarker`／`fenceStep`）＋进程调用 30 处 | 会。四个具名导出必须继续可用 |

**结论**：这不是「没接线」，是「用错」——端口注入本来就有（`read_source` 是入参，`main()` 里 `:1645` 由 `createSourceReader` 现造），错在判断函数自己拿着端口在判定里取数。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句（节录） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-14.5 | 「先冻结旧行为基线和调用点分母，再逐批切换；每批有同输入新旧对照、切换和回退」 | `2026-12-11-requirement-intents.md:36-41` | 六样本行为先冻成可复算的基线；切一刀能同输入三跑，回退用哈希认身份 | 旧改实施者｜切第一批前｜冻结基线件｜拿到六样本读数与指纹｜不边改边发现 | T501、T503 |
| R-14.6 | 「改完相关功能有回归证据；迁移期间该模块仍被真实调用方使用」 | 同件 `:43-48` | 回归按 12 个引用本链的文件逐文件读数，另跑一条真实入口与收工链 | 审查者｜切换后｜回归原件与收工回执｜看到「不新增失败＋真实被用」｜不拿单测绿代替整链 | T503、T504 |
| R-14.7 | 「本次改到的模块有旧行为基线、回归和回退；其余模块不承诺」 | 同件 `:50-55` | 写集只含 `src/decision-chain/**` 与该链一处调用，其余模块列清单给 owner | 主会话｜划范围时｜偏离与未覆盖清单｜看到承诺边界｜不顺手改别的模块 | T502、T504 |
| R-14.9 | 「旧改场景能复用 T003 的使用路径、模块合同、依赖查询回执；六场景加『改造』」 | 同件 `:64-69` | 模块文档按 T003 模板写，显式加「改造」场景；缺件记 `incomplete` 并写 owner | 模块作者｜写模块文档时｜`specs/modules/decision-chain.md`｜拿到六场景含改造｜不假装六场景已够 | T504 |
| R-14.11 | 「两路各自先跑收工链／链路冒烟，再汇总局部测试；断链停本包验收」 | 同件 `:78-83` | 先跑 `run-checks` 与收工读方读回，再跑局部测试 | 实施者｜收工前｜冒烟原件｜看到链通再谈绿｜不先跑单测 | T503 |
| R-20.1 | 「旧改产出的模块目录与 T004 交付的整洁架构文件夹结构一致」 | 同件 `:286-291` | 与 `src/capture-settlement/**` 同形三层 | 实施者｜定落点时｜`src/decision-chain/**`｜看到 domain/ports/usecases｜不另起目录 | T502 |
| R-20.2 | 「模块合同、模块文档、测试位置按 specs 规范落」 | 同件 `:293-298` | 合同符号在 domain、文档在 `specs/modules/`、契约测试在 `tests/contract/` | 审查者｜核对齐时｜四处路径｜逐个能打开｜不以后补 | T502、T504 |
| R-20.3 | 「每处偏离有原因、影响、owner 和恢复条件」 | 同件 `:300-305` | 偏离清单随模块交，逐条四件 | 审查者｜收口时｜偏离清单｜看到四件齐｜不把妥协写进标准 | T504 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：`src/decision-chain/{domain,ports,usecases}` 三个文件＋唯一合同符号；`check-decision-log-chain.mjs` 的承诺来源读取边改为调用例（只一处）；六样本旧→新→旧三跑与哈希身份断言；相关回归与收工链冒烟读数；`specs/modules/decision-chain.md` 与索引一行；`tests/contract/decision-chain-module.test.mjs`；偏离清单四件齐。
- **改动前**：`ls src/decision-chain` 退出 1；`shasum -a 256 tools/cli/check-decision-log-chain.mjs` ＝ `1d78fe73e6317170f2949d21554edd8ec13aa33616633a85a731482b3d4e512e`；相关回归 4 绿 3 红（红为旧账）；`specs/modules/` 只有 `capture-settlement.md` 与 `index.md`。
- **改动后**：三层文件可打开、domain 零 import；同一六样本三跑退出码与除 `scanned` 外的 stdout 逐字相同；两次旧跑 `checker_sha256` 回到冻结值；发布清单闭包含新文件；模块文档与索引行可 `grep` 到；契约测试在 RED 阶段真红过一次。
- **与相邻 Phase 的边界**：上游 P3 交清单与原答（未到则停切换）；P4 交判据与样例（未到则停「已按判据判过」的声明）；T004 交代码底座与模块文档（只读）；T009 做整链验收（本卡不替它判）。本 Phase 不写 P3／P4 的卡，不写 `runtime/**`。
- **主要风险**：切换后收工读方认不出身份（`scanned` 行被加键、被拆行、被改正则），整链验收只能记 `unavailable`。若真发生，回退按批 `git revert` 单提交；恢复判据是六样本 `checker_sha256` 回到冻结值且 `decisionOriginal` 返回 `readable: true`。
- **下一步**：T009 拿本卡的回执做整链验收；收工读方按当次 `scanned`＋`advisory` 行读回。
- **执行时强制点**：不新增运行时 gate。强制点是三条既有读方式——①`decision-chain-module.test.mjs` 的 ORACLE 断言；②`final-chain-runner` 的 `checker_sha256` 绑定（切歪了就 `unavailable`，绕不过）；③`runner-release.mjs` 的静态闭包（漏文件即 `runner dependency is missing`，发布前就失败）。机器只判这三处，不证执行者真按批切换。
- **未决事实**：
  1. **基线回归有红**：`p8-invalidation-consumer`（无测试套件）、`decision-evidence-consumption`（5 条，含本链自己的 `ORACLE-MD-007`）、`n11-review-channel`（3 条）。「回归绿」按哪种口径判＝待答（主会话），处置见 `quality/evidence/build-code/P5/p5/04-clarify.md`；owner 主会话；恢复条件＝答复「不新增失败」或「本轮修 ORACLE-MD-007」。
  2. **P3 产物未交付**（影响清单 `ref+sha256`、用户原答、逐行处置表）：判据＝`grep -c 'not-run' quality/evidence/build-code/P3/i1/acceptance/00-acceptance-index.md`，2026-12-11 12:29 复算读数 **7**（6 条 AC 行＋1 处说明文字，会随 P3 索引件变动），判据只看 **读数 >0 即停正式迁移**（该索引件里六条 AC 全为 `not-run`，且它自述「设计阶段已交的原件不在此目录」，所以清单与原答确实未产出）。owner P3 实例转主会话；停「以用户已选改架构为前提的切换」，不停基线／分母／演练。
  3. **P4 产物未交付**（`skills/module-split/SKILL.md`、`references/sample-t004.md`）：owner P4 实例；停「落点已按 P4 判据判过」的声明，不停目录同形核对。
  4. **G4 供件未清**：T002 下游读回仍 `incomplete：尚不存在`（owner `t003-module-selector`）、T003 无 T005 专用供件（owner T003 原作者）；停正式迁移，不停旧路调查。
  5. 发布闭包是否真带上新文件，须在 T503 真跑一次 `runner-release.mjs` 后 `grep` 生成清单，不靠推断。
  6. **AC-LEGACY-001 的实跑部分归本 Phase，记 `incomplete`，不判 pass**：`spec.md` 已把 AC-LEGACY-001 降为设计侧（P3 只判「影响清单＋两题＋未答不产生范围」），它的**真实旧入口跑一次＋真人选择**由本 Phase 取。本包只在六样本与受控样本上跑真实入口，只取到「谁在什么时候答了什么」的形式证据；没有真人原答之前，该条记 `incomplete`＋owner **P5**（本 Phase 实施者），恢复条件＝用户在 P3 出口真的选了「改架构并改功能」并落原答 `ref+sha256`。**不得把 P3 的设计侧判据当 AC-LEGACY-001 已通过。**

### 三方停点表（缺哪件停哪条，其余照做）

| 缺件 | 可检查信号（现在就能跑） | 停哪条路径 | 不停哪条 | owner | 恢复条件 |
| --- | --- | --- | --- | --- | --- |
| P3 清单与原答 | `grep -c 'not-run' quality/evidence/build-code/P3/i1/acceptance/00-acceptance-index.md`（**2026-12-11 12:29 复算读数 7——6 条 AC 行＋1 处说明文字；数值会随 P3 索引件变动，判据只看 >0，读数 >0 即停正式迁移**）；旁证：`ls quality/evidence/build-code/P3/i1/acceptance/AC-LEGACY-001/` 仍退非 0。**不要再用 `ls …/P3/i1/acceptance/` 退出码当探针**——该目录已存在且含索引件，会退 0，挡不住开工 | 「以已选改架构为前提的正式切换」 | 基线、五类分母、假端口演练 | P3 实例→主会话 | P3 收口并落清单与原答，且索引件里六条 AC 不再为 `not-run` |
| P4 判据与样例 | `ls skills/module-split` 退出 1 | 「落点已按 P4 判据判过」的声明 | 目录同形、模块文档、契约测试 | P4 实例 | P4 收口落盘 |
| G4 供件 | T002 读回记录仍为 `incomplete` | 正式迁移（改生产调用点） | 旧路调查、受控演练、T004 文档对齐 | `t003-module-selector`、T003 原作者 | 补件或具名转交 |

### 实施停点与已做（2026-12-11 回填，不改上表原字节）

- **P3：已解除。** 用户在 P3 出口选「改架构并改功能」，原答落 `quality/evidence/decision-log-refs/talk/08-p3-legacy-choice.json`（字节自算 sha256 `0fb48628…`；文件内 `ref_sha256` 写 TBD、无旁置 `.sha256`，本卡按字节复算不冒充文件自带绑定）。当次影响清单由 T501 的 `AC-DEMO-003/{callsites.md,identity-contract.md}` 承担并与原答 `scope` 对齐；前置件整理见 `quality/evidence/build-code/P5/acceptance/preconditions.md`。卡面探针按字面恒 ≥1 的缺陷仍登记给本卡作者（下一批改卡）。
- **P4：已解除。** `ls skills/module-split` 退出 0，`node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md` 打印 `OK 7 card(s)`；本包按 P4 三边界出 decision-chain 拆并卡（验收证据 `AC-DEMO-005/decision-chain-split.md`，检查器 `OK 1 card(s)`）。
- **G4：部分缺，只停依赖它的那一步。** T002 读回仍 `incomplete：尚不存在`（读数 1），T003 面向 T005 的依赖查询回执缺（原 `package-03/` 证据目录已空）。该缺件只挡 AC-DEMO-005 的「T003 已核兼容四件」与第三供件；正式切换的调用点影响面由 T501 五类分母与身份合同承担，不因它停整包。owner＝`t003-module-selector`/T003 原作者。
- **已做（不停的部分）**：六样本基线重冻（`AC-DEMO-003/frozen-baseline.json`，S2 输入漂移已记）、五类调用点分母（`callsites.md`）、身份合同（`identity-contract.md`）、六样本旧→新→旧演练（`AC-DEMO-001/identity.txt`，42 项断言 0 失败、三条反例 RED、回退 sha 回 `1d78fe73…`）、三层与契约测试（RED 17 failed→GREEN 18 passed）、T004 模块文档与索引行、偏离清单、三停点探针与反例。
- **正式切换已做（2026-12-11 16:09）**：`tools/cli/check-decision-log-chain.mjs` 的 `commitmentWarnings` 读取边改调 `assertOriginalSourcePort` + `resolveOriginalLine`，紧邻原话比对改 `judgeQuoteMatch`；新字节 sha `a83a3cd2…`（提交前以 `shasum` 为准），旧冻结值 `1d78fe73…`；六样本旧→新→旧 48 项断言 0 失败、三条反例 RED、回退 sha 回冻结值；发布闭包 3 个新文件；收口读方真实 receipt 通过。模块状态改「已标准化」，判断边下一批的偏离仍显式。

### 开工就绪表

每条命令写卡时在本机真跑过一次（2026-12-11，工作树 `c08ee2bd`）；原输出见 `quality/evidence/build-code/P5/p5/raw/readiness.txt`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `raw/readiness.txt` 第 1 段（读数 `c08ee2bda867289e988f62bc7d12aa6faeded77f`） | 机器 | 计划负责人 |
| `node --version` | 0 | `raw/readiness.txt` 第 2 段（读数 `v24.14.0`） | 机器 | 计划负责人 |
| `shasum -a 256 src/decision-chain/domain/commitment-rule.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 skills/module-split/SKILL.md` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | `raw/readiness.txt` 第 5 段（读数 `1d78fe73…4e512e`，等于基线里每个 `scanned.checker_sha256`） | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/run-checks.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |

### 路径按哪个根读（卡内所有路径都按这一节读）

| 写法 | 按哪个根读 | 例子 |
| --- | --- | --- |
| `quality/evidence/build-code/P5/…` | **任务材料根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/`（不在工作树内） | 证据件、验收判定件、`raw/` 现场原件 |
| `src/…`、`tools/…`、`tests/…`、`specs/…`、`docs/…`、`skills/…` | **工作树** `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-legacy-change-20261211`（HEAD `c08ee2bd`） | 代码、合同、模块文档、契约测试 |
| `phases/P5-legacy-demo.md` | **任务材料根下的 `specs/clean-architecture-legacy-change-20261211/`** | 本卡自身 |

- 卡内不写 `P5/acceptance/…` 这类短写法：一律写全 `quality/evidence/build-code/P5/acceptance/…`，因为材料检查的 `--material-root` 模式只搜工作树与材料根，写短的会解析不到。
- `evidence_path` 用**绝对路径**并指向一个存在的普通文件（目录不算），理由见卡末机器字段。
- 依据读数：`ls` 该任务根 `quality/evidence/build-code/P5/acceptance/` 有 `README.md`；`shasum -a 256 tools/cli/check-decision-log-chain.mjs` ＝ `1d78fe73…4e512e`（工作树那份）。

### oracle 名与断言位置（一名一处）

| oracle 名 | 唯一断言位置 | 判据形态 | 判者 | 用它的卡 |
| --- | --- | --- | --- | --- |
| `ORACLE-DEMO-001` | `quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md` | 人读协议：六样本旧→新→旧三跑六项（退出码、除 `scanned` 外逐字、`input_path`、`input_sha256`、新旧 `checker_sha256`、`shasum` 绑定）＋三条反例 | `p5-judge`（未参与实现） | T501、T503 |
| `shasum -a 256 tools/cli/check-decision-log-chain.mjs` | 0 | 只读哈希有输出 | 机器 | 计划负责人 |

- 一个名字只给一处断言位置：`ORACLE-DEMO-001` 的原始件（`recount.txt`、`identity.txt`、`counterexamples/`）与 `ORACLE-DEMO-002` 的人读复核件都**从属**于上表的唯一位置，不再各自算一个 oracle。
- 改名历史：首稿用过自造的 `ORACLE-DECISION-CHAIN-001/002`，与 `spec.md` 的 Trace 不一致，已全部按 `ORACLE-DEMO-001/002` 统一；卡内 `grep -c 'ORACLE-DECISION'` 现在＝0。

## 这一 Phase 给谁用，什么时候用？

> `p5-legacy-demo-writer`｜准备把一条旧判断搬进整洁架构、还没定落点时｜`specs/clean-architecture-legacy-change-20261211/phases/P5-legacy-demo.md` 的「每张任务卡」与 `P5/p5/raw/` 六样本｜拿到六样本基线、五类分母与三跑判据｜不改 `runtime/**`，不把示范结论当整链验收。

## 开始前读什么？

| 材料或锚点 | 用它做什么 | 读取时机 |
| --- | --- | --- |
| `tools/cli/check-decision-log-chain.mjs:546-689` | 要切的那一刀：`commitmentWarnings` 里的读序列 | T502 前 |
| 同件 `:375-525` | 被复制的那一段（`answerSourceWarnings`），判断两处是否同形 | T502 前 |
| 同件 `:1067`、`:1591-1723` | 纯判断入口与 `main()` 装配点（端口从这里注入） | T503 前 |
| `runtime/task/final-chain-runner.mjs:483-540` | 身份合同：三键、行数、正则、退出码语义 | T501 前 |
| `tools/cli/run-checks.mjs:200-240` | 劝告语义（非 0 不阻断）与 `runChecker` 的 spawn 方式 | T501 前 |
| `runtime/distribution/runner-release.mjs:37-59`、`:85` | 静态闭包的取法与被漏掉的失败信号 | T503 前 |
| `src/capture-settlement/domain/reuse-rule.mjs`、`ports/capture-settlement-port.mjs`、`usecases/settle-capture-output.mjs` | 三层同形的样板与「唯一合同符号在 domain」的写法 | T502 前 |
| `specs/modules/capture-settlement.md`、`specs/modules/index.md` | 模块文档四样与索引一行的写法、三态定义 | T504 前 |
| `specs/backend/architecture.md`（规则一至五） | 判「取数该不该在判断里」的规则原文 | 全程 |
| `specs/api/contract.md` | 七类公共面，确认本模块不进公共面 | T504 前 |
| `tests/contract/module-docs-contract.test.mjs` | 模块文档漂移检查（当前 `pass 3`），改索引后要复跑 | T504 前 |
| `P5/p5/raw/baseline-s*.txt`、`raw/callsite-denominator.txt`、`raw/fixture-recipe.txt` | 六样本基线、五类分母、成功／缺源样本的建法 | T501 前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/decision-chain/domain/commitment-rule.mjs`、`src/decision-chain/ports/original-source-port.mjs`、`src/decision-chain/usecases/resolve-original-line.mjs`、`specs/modules/decision-chain.md`、`tests/contract/decision-chain-module.test.mjs`。
- **修改**：`tools/cli/check-decision-log-chain.mjs`（只改 `commitmentWarnings` 内 `:650-680` 一处，改为调用例；`answerSourceWarnings` 的第二段复制**本卡不动**，留作下一批）、`specs/modules/index.md`（追加本模块一行）、`docs/architecture/move-map.json`（5 条 retain 登记）。
- **禁止改动**：`runtime/task/final-chain-runner.mjs`、`runtime/distribution/runner-release.mjs`、`tools/cli/run-checks.mjs`、`specs/backend/architecture.md`、`specs/api/contract.md`、`specs/modules/capture-settlement.md`（T004 owner）、其它 6 个未标准化模块、`spec.md`／`phases/index.md`／`decision-log.md`、其它包的卡与证据目录、`specs/archive/**`。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `src/decision-chain/domain/commitment-rule.mjs` | 零 import 纯判断：`judgeCommitmentSegments(segments)`、`judgeQuoteMatch(observed, quote)`、`judgeTone(state, originalTone)`；导出唯一合同符号 `DECISION_CHAIN_CONTRACT` | T502 | 用例、契约测试、审查 | 现有 `:546` 的分支顺序与 `quoteMatches`（`:362`）语义 |
| `src/decision-chain/ports/original-source-port.mjs` | 端口形状声明＋`assertOriginalSourcePort(candidate)`（同步 `resolve(ref)`、`read(ref)`）；零 IO | T502 | 用例、CLI 适配 | 现有 `read_source` 的调用方式（`:650-680`） |
| `src/decision-chain/usecases/resolve-original-line.mjs` | `resolveOriginalLine({port, ref, identity})` → `{status:"observed",text}`／`{status:"self_reference"}`／`{status:"derived"}`／`{status:"unreadable",code,message}`；顺序固定：resolve → 自引／派生 → read → 同步检查 → 切片 | T502 | CLI 一处调用、契约测试 | 端口与 domain 判断 |
| `specs/modules/decision-chain.md` | 模块文档四样（规则、唯一合同、代码符号、测试）× 六场景（含新增「改造」场景）＋状态／owner／更新触发 | T504 | `specs/modules/index.md`、审查者 | T003 模板（缺件则记 `incomplete`＋owner） |
| `tests/contract/decision-chain-module.test.mjs` | `ORACLE-DEMO-002`（唯一断言位置见「oracle 名与断言位置」表）：domain 零 import；端口四负例；用例六路假端口；与旧函数在六样本上的读取结果一致 | T502 | 独立测试、CI | 三层文件与六样本 |
| `tools/cli/check-decision-log-chain.mjs` | `:650-680` 一段改调 `resolveOriginalLine`；端口由现有 `read_source` 适配成 `{resolve, read}`；其余一字不动 | T503 | `run-checks`、`final-chain-runner`、12 个测试 | 三层产物、冻结基线 |
| `specs/modules/index.md` | 表尾追加一行（模块名、业务词、文档指针、状态） | T504 | 模块索引读者、新功能作者 | P4 若同写此文件，本卡后写者，开工前重读 |

- **读集**：上表全部；另读 `tests/contract/final-chain-runner.test.mjs:1612-1660`（身份绑定的四条反向断言）、`tests/contract/n10-check-core.test.mjs`（`--root` 语义）、`quality/evidence/build-code/P5/p5/raw/fixture-recipe.txt`。
- **定序写主**：T501 → T502 →（停点判定）→ T503 → T504。T503 与 T504 不改同一文件；T504 若与 P4 同写 `specs/modules/index.md`，按「P4 先、本 Phase 后」串行，后写者开工前重读并记 `shasum`。
- **接口符号清单**：`DECISION_CHAIN_CONTRACT`；`assertOriginalSourcePort(port)` → 抛错或返回端口；`resolveOriginalLine({port,ref,identity})` → 上述四态；CLI 侧不改任何导出名——该文件现有 **8 个**具名导出，全部保留：`fenceStep`、`normalizeQuote`、`stripLeadingMarker`、`checkDecisionLogChain`、`requirementIndexPointers`、`createGitBlobReader`、`invalidationRowGaps`、`main`（`grep -c '^export ' tools/cli/check-decision-log-chain.mjs` ＝8）。
- **合并责任**：本 Phase 实施者提交。共享文件 `specs/modules/index.md` 上一写主是 T004（基线 `c08ee2bd` 已交付）、可能有 P4；本卡是后写者，开工前重读当前字节。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

用同一批命令判目标 RED 与 GREEN；`gate_cmd` 是结构前置，只证明命令能跑，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 六样本行为与指纹冻住、五类分母逐行有处置 | T501 | 人判＋复算 | `shasum -a 256 tools/cli/check-decision-log-chain.mjs`（0，等于六份基线里的 `checker_sha256`）；`node tools/cli/check-decision-log-chain.mjs --file <样本>` × 6（退出码与基线逐样本相同） | AC-DEMO-003 与 `quality/evidence/build-code/P5/acceptance/AC-DEMO-003/` |
| 三层文件可打开、domain 零 import、假端口六路可判 | T502 | RED→GREEN | `npx --no-install vitest run tests/contract/decision-chain-module.test.mjs` 非零 → 0 | ORACLE-DEMO-002 与 `quality/evidence/build-code/P5/acceptance/AC-DEMO-002/structure.txt` |
| 切换后旧→新→旧 三跑一致、回退哈希回到冻结值 | T503 | RED→GREEN | 六样本 ×（旧,新,旧）；`shasum` 复算；`node tools/cli/run-checks.mjs` 退出码与改动前同 | AC-DEMO-001 与 `quality/evidence/build-code/P5/acceptance/AC-DEMO-001/` |
| T004 四件对齐、偏离四件齐、模块文档不漂移 | T504 | 人判＋机器 | `ls src/decision-chain/{domain,ports,usecases}` 全 0；`grep -c 'decision-chain' specs/modules/index.md` ≥1；`node --test tests/contract/module-docs-contract.test.mjs` 0（`pass 3`） | AC-DEMO-002/AC-DEMO-004 与 `quality/evidence/build-code/P5/acceptance/AC-DEMO-002/`、`…/AC-DEMO-004/` |
| 旧行为不变（相关回归） | T503 | GREEN | 12 个测试文件逐文件跑，与 `raw/regression-baseline-*.txt` 比「不新增失败」 | 同目录 `regression.txt` |

- **覆盖上限**：只证这一条链的承诺来源读取边、它的五类调用点、T004 四件对齐与偏离四件；不证整链验收（归 T009）、不证其它 6 个未标准化模块迁移、不证审查 provider 传输。
- **显式不覆盖**：`answerSourceWarnings` 的第二段复制（`:503-522`）本卡不动；旧账红不修；发布件不装不升。
- **失败了怎么办**：`scanned` 行数≠1 或三键变了 → 停 T503，先把身份合同改回去再切；三跑不一致 → 停 T503，按样本定位是读取顺序还是切片差异；发布闭包漏文件 → 把动态 import 改成字面量静态 import 再跑一次；模块文档漂移检查红 → 停 T504，按 `module-docs-contract` 报的位置补；分母漏类 → 回 T501 补，不切批。

- **风险**：身份合同被无意改宽（例如 `scanned` 加了第四个键）。**影响**：收工读方 `decisionOriginal` 判 `unavailable`，整链验收无法完成。**缓解**：三键名与行数写进 T501 的身份合同件，T503 每批跑六样本并 `grep -c '^\[check-decision-log-chain\] scanned '` ＝1。**回滚**：单提交 `git revert`；最小可撤单元＝一批一个提交；不可逆步骤＝无（不写持久数据）。
- **持久状态恢复五问**：本 Phase 不写、不删、不迁持久对象；`facts.jsonl` 只在既有流程写。谁拥有写入＝原流程（不变）；旧数据与引用＝不变；失败信号＝六样本退出码或哈希变化、契约测试非零；如何恢复＝`git revert` 本批提交；怎样证实回到可用状态＝六样本 `checker_sha256` 等于 `1d78fe73…` 且 `decisionOriginal` 返回 `readable: true`。
- **触发条件**：`scanned` 行数≠1；`advisory complete` 行被改写；8 个具名导出任一消失；`runner-release` 报 `runner dependency is missing`；`module-docs-contract` 非 0。
- **预演失败**：①新用例把 `read_source` 的同步检查挪走，异步端口的负例测试变绿 → 契约测试的 `ASYNC_PORT_REJECTED` 必须红；②切片区间改成 0-based → S6 样本的 `ANSWER_COMMITMENT_ANCHOR_MISMATCH` 消失、S5 仍绿 → 三跑对照会发现输出不同；③新文件用**计算路径**的动态 import（`import(someVar)`）→ 闭包正则匹配不到，文件被静默漏掉、**不报错**；只有「字面量相对路径 import 却解析不到文件」才报 `runner dependency is missing`。判法是切完跑一次 `node runtime/distribution/runner-release.mjs <worktree> <tmp>` 后 `grep -c 'src/decision-chain/' <tmp>/runner-release.json`，应＝3。

## 每张任务卡怎么写？

### T501 — 冻结六样本基线与五类调用点分母（现在就能做）

为什么做：R-14.5 的第一句是「先冻结旧行为基线和调用点分母」，而今天这两件都不存在——没有一份可复算的基线，也没有一张分好五类的分母表。没有它们，后面任何「切换成功」「回退生效」都只是说法。

谁在什么时候用：本 Phase 实施者｜动第一行代码前｜`quality/evidence/build-code/P5/acceptance/AC-DEMO-003/`｜按六样本建基线、按五类列分母｜不边改边发现。

交付什么：
① `frozen-baseline.json`：六样本逐条 `{id, argv, exit_code, stdout_full, scanned:{input_path,input_sha256,checker_sha256}, checker_file_sha256}`；六样本＝S1 归档日志（劝告期）、S2 本任务规划日志（`no_decision_entries`）、S3 T004 归档日志、S4 归档日志缺需求索引（退出 1）、S5 受控成功样本（退出 0、0 warning）、S6 受控缺源样本（退出 1、两个具名码）。
② `callsites.md`：五类逐行 `{类, 位置(path:line), 该行现在做什么, 处置（改／不改＋理由）, owner}`，每类附命令与读数。
③ `identity-contract.md`：`scanned` 三键与「恰 1 行」、`advisory complete` 行正则、退出码语义、四个具名导出的名字、冻结的检查器 `shasum`，逐条写「哪条测试或哪个读方依赖它」。

不做什么：不改任何代码；不新增样本目录以外的东西；不把「基线」写成摘要。

前置：无上游 Task；读 `raw/` 六样本与 `raw/callsite-denominator.txt`（已是真跑读数，可按同样命令重跑复算）。

怎么做：①六样本逐个跑并存 stdout 全文（含 stderr），把退出码与 `scanned` 行解析进 JSON；②五类分母逐类跑命令并把命中行抄进 `callsites.md`，漏一类即停；③身份合同从 `final-chain-runner.mjs:519-524` 与 `final-chain-runner.test.mjs:1612-1660` 反向抄，抄完用 `grep` 证明每条都在代码里；④`recount.txt` 里把每个数字配命令与读数。

怎么验收：`shasum` 等于六份基线里的 `checker_sha256`；六样本按基线命令重跑，退出码逐样本相同；`callsites.md` 五类齐全、每行有处置与 owner；`grep -c` 复算与表内数字一致。

证据：`quality/evidence/build-code/P5/acceptance/AC-DEMO-003/{frozen-baseline.json,callsites.md,identity-contract.md,recount.txt}`。

下游（含何时停）：T502 与 T503 都读它；基线缺一档或分母缺一类，就停本卡补，不放行 T503。

使用场景：实施者｜动代码前｜六样本与五类分母｜拿到可复算基线｜不靠记忆。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **Source / FR / AC**：R-14.5（意图件 `:36-41`）、R-14.8 的调用点口径经 P3 卡 `:147` → **FR-DEMO-001** → **AC-DEMO-001、AC-DEMO-003、AC-DEMO-004**。
- **Usage scenario**：`p5-legacy-demo-writer`｜动第一行代码前｜读六份 `raw/baseline-*.txt` 与五类分母读数｜产出一份可复算的基线件与一张分好五类的分母表｜不边改边发现。
- **Inputs**：`raw/baseline-s{1,2,3,4,5-success,6-missing}.txt`（六样本原样 stdout 与退出码）、`raw/callsite-denominator.txt`（五类读数）、`raw/fixture-recipe.txt`（S5／S6 建法）、`runtime/task/final-chain-runner.mjs:483-540`（身份合同来源）。生产者＝本实例，执行 owner＝本卡实施者，时点＝开工前重跑一遍核对。
- **Files / symbols**：新增 `quality/evidence/build-code/P5/acceptance/AC-DEMO-003/{frozen-baseline.json,callsites.md,identity-contract.md,recount.txt}`；判据符号 `checker_sha256`、`input_sha256`、`input_path` 三个来自 `scanned` 行的字段名（`runtime/task/final-chain-runner.mjs:519`）。不改仓内代码。
- **Action**：按「怎么做」①–④：六样本逐个跑并存 stdout 全文；五类分母逐类跑命令并把命中行抄进 `callsites.md`；身份合同从 `final-chain-runner.mjs:519-524` 与 `final-chain-runner.test.mjs:1612-1660` 反向抄；`recount.txt` 给每个数字配命令与读数。
- **Outputs / failure**：四份证据件；失败＝基线只有退出码没有 stdout、分母漏一类、数字无命令、身份合同三条里任一在代码里 grep 不到。
- **Boundary / DO NOT TOUCH**：不改任何 `src/`、`runtime/`、`tools/`、`specs/` 文件；不改 `spec.md`／`phases/index.md`／`decision-log.md`；不新增样本目录以外的东西。
- **Dependency**：none
- **Test tier / skill**：无自动测试（人判＋复算）；主技能 `skills/backend-testing/SKILL.md`；无 UI／数据库／网络面。
- **Scenario / fixture or service**：六个真实或受控样本；S1／S2／S3／S4 是仓内现成归档日志，S5／S6 按 `raw/fixture-recipe.txt` 在临时目录造，不写仓内文件。
- **RED/GREEN gate_cmd**：`node tools/cli/check-decision-log-chain.mjs --file specs/archive/n10-finite-check-wiring-20261020/decision-log.md`
- **expected_exit**：RED 非 0（nonzero：把基线件的 `checker_sha256` 改成别的值时，`recount.txt` 的比对断言失败）；GREEN 0（S1 退出 0 且与 `raw/baseline-s1.txt` 逐字相同）。
- **RED target failure**：把 `raw/baseline-s1.txt` 里的 `checker_sha256` 改一个字符，`recount` 的 assert 必须失败并打印「指纹与基线不符」，ORACLE-DEMO-001 未满足（退出非 0）。
- **GREEN oracle**：ORACLE-DEMO-001；断言位置＝`quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md`（唯一位置，人读协议：六样本三跑六项＋反例；判者 `p5-judge`），本卡的 `recount.txt` 只是它的基线输入。
- **Evidence**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-003/`。
- **STOP / recovery**：任一数字复算不上→停本卡补；样本命令跑不通→记 `unavailable`＋原因＋owner，不改成「差不多一样」。
- **Coverage limit**：只证六样本基线与五类分母；不证切换、不证回退。
- **Done**：前置（不作完成条件）＝`raw/` 六份原件可打开。完成条件＝六样本退出码与基线逐样本相同、五类分母齐且每个数字有命令、身份合同三条可在代码里 `grep` 到。

### T502 — 三层落点与假端口契约测试（现在就能做，生产仍走旧判断）

为什么做：R-20.1／R-20.2 要落点与 T004 同形，R-14.7 要只动本次模块。先建新模块并用假端口把它测通，可以在**不碰生产调用点**的前提下证明「取数搬得出去、判断还判得对」；这一步做完，切换只剩一处调用。

谁在什么时候用：模块作者／实施者｜建新模块时｜`src/decision-chain/**`｜按三层写并跑契约测试｜不重写整个检查器。

交付什么：
① `domain/commitment-rule.mjs`：零 import，导出 `DECISION_CHAIN_CONTRACT`、`judgeCommitmentSegments`、`judgeQuoteMatch`、`judgeTone`；
② `ports/original-source-port.mjs`：`assertOriginalSourcePort(candidate)`，只校验形状（同步 `resolve`／`read`），零 IO；
③ `usecases/resolve-original-line.mjs`：`resolveOriginalLine({port, ref, identity})` 四态返回，顺序固定；
④ `tests/contract/decision-chain-module.test.mjs`：`ORACLE-DEMO-002`（domain 零 import、端口四负例：缺 `resolve`／缺 `read`／异步实现／非函数＋用例六路：成功、自引、派生、读失败、异步、空文本）。

不做什么：不改 `tools/cli/check-decision-log-chain.mjs`；不改 `runtime/**`；不复制 `answerSourceWarnings` 那段；不新增 CLI 或公共行为。

前置：T501 的六样本基线（用例的对照要用它）。

怎么做：①先建三个空壳文件（domain 返回固定判定、端口直接放过、用例返回 `{status:"unreadable"}`），写契约测试首条断言并跑，期望红且**不是** `ERR_MODULE_NOT_FOUND`；②按 `:546-689` 的分支顺序把判断搬进 domain（状态词、三段 待定、指针、引用比对、语气），把读序列搬进用例；③用假端口跑六路；④把六样本的「读取输入」（ref、identity、原文字节）喂给用例，与旧函数同一输入下的判定结果逐条比，必须相同；⑤`grep -c '^import' domain/commitment-rule.mjs` 必须为 0。

怎么验收：`npx --no-install vitest run tests/contract/decision-chain-module.test.mjs` 退出 0；首条断言在空壳阶段真红过一次；`grep -c '^import' src/decision-chain/domain/commitment-rule.mjs` ＝0；六路用例各有断言。

证据：`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/{structure.txt,contract-red.txt,contract-green.txt}`。

下游（含何时停）：T503 读它做切换；用例行为与旧函数不一致就停本卡改判据，不放行切换。

使用场景：实施者｜建新模块时｜三层文件｜拿到可单测的取数层｜不碰生产调用点。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **Source / FR / AC**：R-14.5（`:36-41`）、R-14.7（`:50-55`）、R-20.1、R-20.2（`:286-298`）→ **FR-DEMO-001** → **AC-DEMO-002、AC-DEMO-005**。
- **Usage scenario**：模块作者／实施者｜建新模块时｜现有 `tools/cli/check-decision-log-chain.mjs:546-689` 的分支顺序与 `src/capture-settlement/**` 三层样板｜产出可零 IO 单测的三层与一份契约测试｜不碰生产调用点。
- **Inputs**：`check-decision-log-chain.mjs:546-689`（要搬的判断与读序列）、`:375-525`（被复制的第二段）、`:362`（`quoteMatches`）、`:29`（`executionHash`）；`src/capture-settlement/{domain,ports,usecases}` 样板；`raw/baseline-s*.txt`（对照用）。生产者＝T501，执行 owner＝本卡实施者，时点＝T501 完成后。
- **Files / symbols**：新增 `src/decision-chain/domain/commitment-rule.mjs`（符号 `DECISION_CHAIN_CONTRACT`、`judgeCommitmentSegments`、`judgeQuoteMatch`、`judgeTone`）、`src/decision-chain/ports/original-source-port.mjs`（符号 `assertOriginalSourcePort`）、`src/decision-chain/usecases/resolve-original-line.mjs`（符号 `resolveOriginalLine`）、`tests/contract/decision-chain-module.test.mjs`（标签 `ORACLE-DEMO-002`）。
- **Action**：按「怎么做」①–⑤：先建三个空壳并写契约测试首条断言跑红（不是 `ERR_MODULE_NOT_FOUND`）；把状态词、三段待定、指针、引用比对、语气搬进 domain；读序列搬进用例；用假端口跑六路；六样本读取输入喂用例与旧函数逐条对照。
- **Outputs / failure**：三层文件＋契约测试；失败＝domain 有 import、端口四负例任一变绿、用例六路缺路、与旧函数判定不一致。
- **Boundary / DO NOT TOUCH**：不改 `tools/cli/check-decision-log-chain.mjs`、`runtime/**`、`specs/backend/architecture.md`、`specs/api/contract.md`、`specs/modules/capture-settlement.md`、其它 6 个未标准化模块。
- **Dependency**：`T501`（基线件与六样本读数）。
- **Test tier / skill**：contract（vitest）；主技能 `skills/backend-testing/SKILL.md`；无 UI／数据库／网络面。
- **Scenario / fixture or service**：假端口（同步 `resolve`／`read`）＋六样本读取输入；不建真实文件、不发 IO。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`
- **expected_exit**：RED 非 0（nonzero，空壳阶段首条断言失败）；GREEN 0（六路用例与四负例全过）。
- **RED target failure**：首条断言「自引用应返回 `self_reference`」在空壳阶段 assert 失败（实际返回 `unreadable`），ORACLE-DEMO-002 未满足；`ERR_MODULE_NOT_FOUND` 明确不接受。
- **GREEN oracle**：ORACLE-DEMO-002；断言位置＝`tests/contract/decision-chain-module.test.mjs`（唯一位置；`grep -c 'ORACLE-DEMO-002'` ≥2），人读复核件 `quality/evidence/build-code/P5/acceptance/AC-DEMO-002/verdict.md` 由判者 `p5-judge` 出。
- **Evidence**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/{structure.txt,contract-red.txt,contract-green.txt}`。
- **STOP / recovery**：判定与旧函数不一致→停本卡按样本定位；要 IO 才能测→说明端口没抽干净，改端口形状而不是在测试里造文件。
- **Coverage limit**：只证三层形状与假端口行为；不证生产切换、不证模块文档。
- **Done**：前置（不作完成条件）＝T501 基线可读。完成条件＝契约测试 0、domain 零 import（`grep -c '^import'` ＝0）、六路用例齐、与旧函数对照一致。

### T503 — 正式切换与旧→新→旧（停点：G4、P3、P4 三件未清时不开工）

为什么做：R-14.5 要「每批有同输入新旧对照、切换和回退」，R-14.11 要「先跑收工链再汇总局部测试」。这条链有三类生产调用点，切换后**身份断言**是唯一能证明「退回了旧版」的东西。

谁在什么时候用：实施者｜三件前置到位后｜`tools/cli/check-decision-log-chain.mjs` 一处｜按批切、按批退｜不一次切完。

交付什么：一处改动（`:650-680` 改调 `resolveOriginalLine`，端口由现有 `read_source` 适配）、六样本三跑原件、身份断言件、相关回归读数、收工链冒烟读数、发布闭包核对读数。

不做什么：不改 `answerSourceWarnings`；不改 `scanned` 行与 `advisory` 行；不改退出码语义；不改 `run-checks`／`final-chain-runner`／`runner-release`。

前置：T501、T502 交付；**P3 清单与原答、P4 判据与样例、G4 供件三件到位**（缺任一件本卡不开工，按卡内停点表处理）。

怎么做：
①`git switch -c p5-batch-1`；②改一处，`node tools/cli/check-decision-log-chain.mjs --file <六样本>` 跑「新」，逐个存 stdout 与退出码；③比：退出码相同？除 `scanned` 行外逐字相同？`input_sha256` 相同？新跑 `checker_sha256` ≠ 冻结值？④回退：`git stash` 或 `git checkout -- tools/cli/check-decision-log-chain.mjs`，再跑「旧 2」，两个旧跑 `checker_sha256` 必须都等于 `1d78fe73…` 且 `shasum` 与之一致；⑤反例：把新跑 stdout 的 `checker_sha256` 改成冻结值，身份断言必须红；⑥收工链：`node tools/cli/run-checks.mjs` 记退出码与 `advisory complete` 行；用 `captureCommand` 造 receipt 喂收工读方（照 `final-chain-runner.test.mjs:862` 的写法），确认 `readable: true`；⑦相关回归：12 个文件逐跑，与 `raw/regression-baseline-*.txt` 比「不新增失败」；⑧发布闭包：`node runtime/distribution/runner-release.mjs <worktree> <tmpdir>` 后 `grep -c 'src/decision-chain/' <tmpdir>/runner-release.json` 应为 3。

怎么验收：本卡「怎么验证？」第三、四行；六样本三跑一致；身份断言四条全过且反例真红；`run-checks` 退出码与改动前同；收工读方 `readable: true`；回归不新增失败；闭包 3 个文件。

证据：`quality/evidence/build-code/P5/acceptance/AC-DEMO-001/{baseline.json,run-old-1/,run-new/,run-old-2/,identity.txt,counterexample.txt,verdict.md}`、`…/AC-DEMO-002/{regression.txt,sloppy.txt}`。

下游（含何时停）：T504 与 T009 读它；任一身份断言红，停本卡回退并重跑，不进 T504。

使用场景：实施者｜前置到位后｜六样本与收工读方｜拿到三跑与身份断言｜不一次切完。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **Source / FR / AC**：R-14.5、R-14.6、R-14.11（`:36-48`、`:78-83`）→ **FR-DEMO-002** → **AC-DEMO-001、AC-DEMO-003、AC-DEMO-004**。
- **Usage scenario**：实施者｜三件前置到位后｜`tools/cli/check-decision-log-chain.mjs:650-680` 一处读序列与六样本基线｜产出一处切换＋三跑原件＋身份断言件｜不一次切完、不动身份合同。
- **Inputs**：T501 基线（六样本与冻结 `checker_sha256`）、T502 三层、`final-chain-runner.test.mjs:862`（receipt 造法）、`run-checks.mjs:216-220`（劝告语义）。执行 owner＝本卡实施者，时点＝P3 清单与原答、P4 判据与样例、G4 供件三件到位后。
- **Files / symbols**：改 `tools/cli/check-decision-log-chain.mjs` 的 `commitmentWarnings` 内 `:650-680` 一段，改为调用 `resolveOriginalLine`（符号）与 `assertOriginalSourcePort`（符号）；端口由现有 `read_source` 适配成 `{resolve,read}`。
- **Action**：按「怎么做」①–⑧：切分支、跑新、比对四项、回退跑旧、做反例、跑收工链、跑相关回归、核发布闭包。
- **Outputs / failure**：三跑原件、身份断言件、回归读数、冒烟读数、闭包读数；失败＝任一断言红、回归新增失败、闭包漏文件。
- **Boundary / DO NOT TOUCH**：不改 `scanned`／`advisory` 两行与退出码语义；不改 `run-checks.mjs`、`final-chain-runner.mjs`、`runner-release.mjs`；不改 `answerSourceWarnings` 第二段。
- **Dependency**：`T501`、`T502`（前置产物）。
- **Test tier / skill**：contract＋真实入口冒烟；主技能 `skills/backend-testing/SKILL.md`。
- **Scenario / fixture or service**：六样本（S1–S6，含 S5／S6 受控样本）；每批一个 git 分支；receipt 由 `captureCommand` 造后喂收工读方。
- **RED/GREEN gate_cmd**：`node tools/cli/check-decision-log-chain.mjs --file specs/archive/n10-finite-check-wiring-20261020/decision-log.md`
- **expected_exit**：RED 非 0（nonzero，回退后 `checker_sha256` 不等于冻结值时身份断言失败）；GREEN 0（该样本在新旧两种字节下都退出 0 且除 `scanned` 行外输出逐字相同）。
- **RED target failure**：故意把用例切片改成 0-based，S6 的第二个具名码消失而 S5 仍绿——三跑对照的 assert 必须失败并打印不一致样本，ORACLE-DEMO-001 未满足（退出非 0）。
- **GREEN oracle**：ORACLE-DEMO-001；断言位置＝`quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md`（同一处；人读协议＝六样本三跑六项＋三条反例，判者 `p5-judge`），`identity.txt` 与 `counterexamples/` 是它的原始件。
- **Evidence**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-001/{baseline.json,run-old-1,run-new,run-old-2,identity.txt,counterexamples/,verdict.md}`。
- **STOP / recovery**：任一断言红→停本卡回退并重跑；前置缺件→按卡内停点表停本卡，不停基线／分母／演练。
- **Coverage limit**：只证这一条边与它的调用点；不证整链验收（T009）、不证其它模块。
- **Done**：前置（不作完成条件）＝三件前置到位。完成条件＝六样本三跑一致、身份四条全过、反例真红、收工读方 `readable: true`、回归不新增失败、闭包 3 文件。

### T504 — T004 四件对齐、模块文档与偏离清单

为什么做：R-20.1–20.3 要旧改落点与 T004 同标准，且偏离要显式。代码落对了但文档、索引、合同位置不齐，下一位读者找不到依据，等于没对齐。

谁在什么时候用：模块作者／审查者｜收口时｜`specs/modules/decision-chain.md` 与索引行｜拿到四件与偏离四件｜不把妥协写成标准。

交付什么：`specs/modules/decision-chain.md`（四样＋六场景含「改造」＋状态／owner／更新触发）；`specs/modules/index.md` 追加一行；`deviation-list.md`（至少两处可预见偏离各四件）；状态三态与实际情况一致（T503 未做则只能写「迁移中」）。

不做什么：不改 `specs/modules/capture-settlement.md`；不改其它 6 个未标准化模块的行；不改 `specs/backend/architecture.md`、`specs/api/contract.md`。

前置：T502 交付；T503 决定状态写「迁移中」还是「已标准化」。

怎么做：①按 `specs/modules/capture-settlement.md` 的四样结构写新文档；②「六场景」按 T003 模板写，显式加「改造」场景；T003 供件缺（G4）时该场景按 T003 卡的「下游交接」结构自写并在文内标 `incomplete`＋owner；③索引追加一行，状态与实际一致；④偏离清单写两处：`tools/cli/check-decision-log-chain.mjs` 仍是唯一 CLI（T004 无 CLI 层）、收口读方仍按 `checker_sha256` 认身份（模块不接管该身份）；每处写原因、影响、owner、恢复条件；⑤跑 `node --test tests/contract/module-docs-contract.test.mjs` 复跑漂移检查。

怎么验收：`ls src/decision-chain/{domain,ports,usecases}` 全 0；`grep -c 'decision-chain' specs/modules/index.md` ≥1；`module-docs-contract` 仍 `pass 3`；偏离清单每条四件齐；文档里「改造」场景在。

证据：`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/{structure.txt,deviation-list.md}`、`…/AC-DEMO-004/{stops.md,probe-output.txt,verdict.md}`。

下游（含何时停）：T009 与下一位模块作者；索引状态与实际不符就停本卡改状态，不写成已标准化。

使用场景：审查者｜收口时｜模块文档与索引行｜拿到四件与偏离四件｜不把妥协写成标准。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **Source / FR / AC**：R-14.7、R-14.9、R-20.1–20.3（`:50-55`、`:64-69`、`:286-305`）→ **FR-DEMO-002** → **AC-DEMO-002、AC-DEMO-005**。
- **Usage scenario**：模块作者／审查者｜收口时｜`specs/modules/capture-settlement.md` 四样与 `specs/modules/index.md:15-25` 三态｜产出模块文档、索引一行、偏离与未覆盖清单｜不把妥协写成标准。
- **Inputs**：`specs/modules/capture-settlement.md`（四样结构）、`specs/modules/index.md:15-25`（三态定义）、`tests/contract/module-docs-contract.test.mjs`（漂移检查，当前 `pass 3`）、T003 卡的「下游交接」节（缺件记 `incomplete`）。执行 owner＝本卡实施者，时点＝T502 后、T503 状态确定时。
- **Files / symbols**：新增 `specs/modules/decision-chain.md`（锚 `#四样指到代码`、`#六场景`）、`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/deviation-list.md`；改 `specs/modules/index.md` 追加一行；符号 `DECISION_CHAIN_CONTRACT` 作为唯一合同符号写进文档「唯一合同」节。
- **Action**：按「怎么做」①–⑤：写四样与六场景（含「改造」）；索引追加一行且状态与实际一致；偏离清单写两处各四件；未覆盖清单列 6 个模块名＋owner；跑漂移检查。
- **Outputs / failure**：模块文档＋索引行＋偏离清单＋未覆盖清单；失败＝四件缺一、状态写错、偏离无 owner、漂移检查红。
- **Boundary / DO NOT TOUCH**：不改 `specs/modules/capture-settlement.md`、其它 6 个模块行、`specs/backend/architecture.md`、`specs/api/contract.md`、`spec.md`／`phases/index.md`／`decision-log.md`。
- **Dependency**：`T502`（三层与契约测试落盘）。
- **Test tier / skill**：模块文档漂移检查（`node --test`）＋人读；主技能 `skills/backend-testing/SKILL.md`。
- **Scenario / fixture or service**：真实模块文档与索引字节；T003 供件缺失时用 `incomplete`＋owner 占位，不造件。
- **RED/GREEN gate_cmd**：`node --test tests/contract/module-docs-contract.test.mjs`
- **expected_exit**：RED 非 0（nonzero，索引行缺失或文档四样缺项时漂移检查失败）；GREEN 0（`pass 3`，且 `grep -c 'decision-chain' specs/modules/index.md` ≥1）。
- **RED target failure**：删掉 `specs/modules/index.md` 的 `decision-chain` 行后，`module-docs-contract` 的 assert 失败（文档存在但索引无行），ORACLE-DEMO-002 未满足（退出非 0）。
- **GREEN oracle**：ORACLE-DEMO-002；断言位置＝`tests/contract/decision-chain-module.test.mjs`（同一处；人读复核件 `quality/evidence/build-code/P5/acceptance/AC-DEMO-002/verdict.md`，判者 `p5-judge`）。
- **Evidence**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/{structure.txt,deviation-list.md}`、`…/AC-DEMO-005/{t003-reuse.md,scenarios.txt,verdict.md}`。
- **STOP / recovery**：漂移检查红→按报的位置补，不删既有断言求绿；T003 供件缺→标 `incomplete`＋owner，不冒充已复用。
- **Coverage limit**：只证四件对齐、偏离与未覆盖清单、T003 供件；不证文档内容正确、不证执行者真读过。
- **Done**：前置（不作完成条件）＝T502 落盘。完成条件＝四处可逐个打开、漂移检查 `pass 3`、偏离与未覆盖清单四件齐、索引状态与实际一致。

### 验收 1：AC-DEMO-001 正例 同输入旧→新→旧 三跑一致

- **怎么验**：开发完成后，`p5-judge`（未参与实现，只读）取六样本基线件，按卡内「怎么做」②–⑤复跑一遍，逐样本核六项（退出码、除 `scanned` 外 stdout、`input_sha256`、两次旧跑 `checker_sha256`、新跑 `checker_sha256` 不等于冻结值、`shasum` 与 `scanned` 相等）。
- **测试数据从哪来**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-003/frozen-baseline.json` 的六样本；样本建法见 `P5/p5/raw/fixture-recipe.txt`；受控件落 `quality/evidence/build-code/P5/acceptance/AC-DEMO-001/`。
- **怎样算通过**：六样本 × 六项全过；反例件（改 sha 冒充旧跑）被判红；收工读方 `decisionOriginal` 返回 `readable: true`。
- **证据是哪一份**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md`。
- **谁判**：未参与实现与写卡的独立子代理 `p5-judge`。
- **什么条件停手**：任一断言不过或反例被判绿 → 回 T503 改，只重跑这一条。

- **证明哪几条需求**：R-14.5、R-14.11。
- **真走一步**：`p5-judge` 首读 `frozen-baseline.json`，首条命令 `shasum -a 256 tools/cli/check-decision-log-chain.mjs`，期望等于六份基线里的 `checker_sha256`；卡住处抄原文。
- **回放钉 sha**：回放时对 `tools/cli/check-decision-log-chain.mjs`、三个新模块文件逐个 `shasum -a 256`，交付时同批再算。
- **下游角色**：T009 整链验收｜不同上下文｜接受动作＝据身份断言判「可进整链/不可进」。
- **判据时点**：T503 之后、收口前。

### 验收 2：AC-DEMO-002 相关功能与 T004 对齐

- **怎么验**：`p5-judge` 拿 12 个测试文件的改动前后读数、三层目录 `ls` 读数、`specs/modules/index.md` 的 `grep` 读数、偏离清单，逐项判。
- **测试数据从哪来**：`raw/regression-baseline-*.txt`（改动前）与 `quality/evidence/build-code/P5/acceptance/AC-DEMO-002/regression.txt`（改动后）。
- **怎样算通过**：不新增失败（基线 3 红逐条具名且未变多）；目录同形；合同在 domain；文档与索引行可打开；偏离四件齐。
- **证据是哪一份**：`quality/evidence/build-code/P5/acceptance/AC-DEMO-002/verdict.md`。
- **谁判**：`p5-judge`。
- **什么条件停手**：新增一条红，或合同不在 domain，即回 T502／T504 修，只重跑这一条。

- **证明哪几条需求**：R-14.6、R-14.7、R-14.9、R-20.1、R-20.2、R-20.3。
- **真走一步**：`p5-judge` 首读 `deviation-list.md`，首条命令 `node --test tests/contract/module-docs-contract.test.mjs`，期望 `pass 3`。
- **回放钉 sha**：`specs/modules/decision-chain.md`、`specs/modules/index.md`、`tests/contract/decision-chain-module.test.mjs` 逐个 `shasum`。
- **下游角色**：T009｜不同上下文｜接受动作＝据对齐结论判可否收口。
- **判据时点**：T504 之后、收口前。
- **现场来源**：本阶段 T501–T504 产生。

## 下一消费者拿什么继续？

- **T009（整链验收）**：六样本三跑原件、身份断言件、收工读方回执、相关回归读数、偏离清单与模块文档。
- **收工读方**：当次 `scanned` 行与 `advisory complete` 行（由 T503 的回执提供）。
- **下一位模块作者**：`specs/modules/decision-chain.md` 四样与「改造」场景、`skills/module-split` 的判据（P4 交付后）。
- **残余**：`answerSourceWarnings` 的第二段复制留给下一批（删除条件＝下一批切换该段并跑同样六样本）；基线 3 处旧账红的 owner 在主会话；P3／P4／G4 三件恢复条件见停点表。

## 派发预算

- 写卡阶段：1 次本实例（收敛＋卡）、1 次同源审查、1 次异源审查、1 次陌生人回放，互不并行（都读同一版材料）。
- 执行阶段：1 开发（本 Phase 实施者）、1 独立审查、1 独立测试；测试与审查可并行，不共享写文件。
- 审查轮次：1 轮；阻塞项才加 1 次同源定向复验（内核 R1）。
- 不走并行：本 Phase 与 P3／P4 串行（同一批前置供件，P3/P4 写主在前）。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#阶段大纲`
- **写入集**（推荐，不校验）: `src/decision-chain/domain/commitment-rule.mjs`、`src/decision-chain/ports/original-source-port.mjs`、`src/decision-chain/usecases/resolve-original-line.mjs`、`specs/modules/decision-chain.md`、`specs/modules/index.md`、`tests/contract/decision-chain-module.test.mjs`、`tools/cli/check-decision-log-chain.mjs`、`docs/architecture/move-map.json`
- **依赖**: `[P3, P4, P-04]`（P3 交清单与原答；P4 交判据与样例；P-04 交 T002/T003 供件；三件未到按停点表只做调查与演练）
- **消费者**: T009 整链验收、收工读方、模块作者、旧改实施者
- **gate_cmd**: `npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`
- **oracle**: ORACLE-DEMO-001、ORACLE-DEMO-002（一名一处，见卡内「oracle 名与断言位置（一名一处）」表；落盘后 `grep -c 'ORACLE-DEMO-002' tests/contract/decision-chain-module.test.mjs` 必须 ≥2；机器只判文本在场与句式，三跑一致性由 `quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md` 的人判件判）
- **evidence_path**: `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/quality/evidence/build-code/P5/acceptance/README.md`
- **证据索引说明（人读）**：`evidence_path` 指验收证据索引件；各 AC 的实际件落同目录下的子目录并在索引件登记。检查器要求该字段是一个存在的普通文件，目录不算。
- **STOP**: `scanned` 行数≠1、三键名变化、`advisory complete` 行被改写、8 个具名导出任一消失、发布闭包报 `runner dependency is missing`、六样本三跑不一致、回退后 `checker_sha256` 不等于冻结值、回归新增失败——任一命中即停该批，回退后只复验受影响面；P3／P4／G4 缺件只停对应路径，不停基线与演练。
- **覆盖 AC**: AC-DEMO-001、AC-DEMO-002（`spec.md` 已有）；**AC-LEGACY-001 的实跑部分**（真实旧入口＋真人选择）也归本包，记 `incomplete`＋owner P5，不判 pass——`spec.md` 已把它的设计侧归 P3；AC-DEMO-003、AC-DEMO-004（草案见 `quality/evidence/build-code/P5/p5/05-spec-delta.md`，并入由主会话做）。**AC-DEMO-001 的「正式切换」部分在 P3／P4／G4 三件到位前记 `incomplete`＋owner，不写「基本完成」**。
- **Done**: 前置（不作完成条件）＝`git rev-parse HEAD` 等十项就绪读数退 0／记录缺口、六样本基线已冻结、五类分母已列。完成条件＝①六样本旧→新→旧三跑一致且身份四条全过、反例真红；②`decision-chain-module.test.mjs` 退出 0 且 domain 零 import；③相关回归不新增失败、收工读方 `readable: true`、发布闭包含三个新文件；④`specs/modules/decision-chain.md` 与索引行可打开、偏离清单四件齐；⑤三件前置缺一时，对应验收项记 `incomplete`＋owner，不冒充完成。

## AC 状态（实施后回填，判者 `p5-judge`）

> 材料门读的是 AC 承接槽；档位由未参与实现的判者写在各 `verdict.md`。本表只回填判者结论，不冒充 pass。

- **AC-DEMO-001**: pass — 正式切换后六样本旧→新→旧 48 项断言 0 失败、三条反例 RED、回退 sha 回 `1d78fe73…`、收口读方真实 receipt 通过；残余：三条反例是脚本内联判据、未端到端喂 `decisionOriginal`。判者件 `quality/evidence/build-code/P5/acceptance/AC-DEMO-001/verdict.md`。
- **AC-DEMO-002**: pass — 生产调用点已接（`resolveOriginalLine`=2、`judgeQuoteMatch`=2、函数体 `read_source(`=0）、T004 四件、偏离六条、发布闭包 3、契约测试 22 passed、module-docs pass 3；回归按本卡操作口径「不新增失败」成立，字面「回归绿」仍是 18 条旧账红（owner 主会话），不冒充为绿。判者件 `…/AC-DEMO-002/verdict.md`。
- **AC-DEMO-003**: pass — 六样本八项、五类分母九个读数按当前字节逐条复算一致。判者件 `…/AC-DEMO-003/verdict.md`。
- **AC-DEMO-004**: pass — P3 由原答 `08-p3-legacy-choice.json`（`0fb48628…`）解除、P4 已解除；G4 仍缺，按主会话 16:07 指令重定为只停 AC-DEMO-005 第三供件，重定记录在 `stops.md`/`probe-output.txt`。残余：`decision-log.md` 的 G4 行待主会话回写。判者件 `…/AC-DEMO-004/verdict.md`。
- **AC-DEMO-005**: incomplete — 三供件 2/3；T003 四件现在都成立，但面向 T005 的依赖查询回执仍缺（T002 读回 `incomplete：尚不存在`）；owner=T003 原作者/`t003-module-selector`。判者件 `…/AC-DEMO-005/verdict.md`。
- **AC-LEGACY-001 的实跑部分（归本包）**：incomplete — 用户已在 P3 出口选「改架构并改功能」（`08-p3-legacy-choice.json`），真实入口已跑；但该原答文件内 `ref_sha256` 写 `TBD`、未把当次影响清单 `ref+sha256` 绑进原答，owner=主会话；不把 P3 设计侧判据当已通过。
