# Phase P1 — 关键模块「执行验证并保存回执」三层样板

本文件写给本 Phase 的实施者、独立审查者与下游 P2/P3/P4 作者；读完要能说出首读符号、首改路径、目标失败、旧行为基线、写集边界、恢复方式与验收方式，不靠会话背景。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；本文件不复述标准，只说明自己的例外。
> 例外一：文件末「机器字段」块的标题与块内标签按原词逐字读取，不改名、不翻译。
> 例外二：任务卡末「校验器用，人可跳过」是固定标记，不删、不换字样。
> 验收标准写法：`docs/architecture/test-asset-governance-rules.md`；八值档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表；验收可判性六问见 `skills/spec-specify/SKILL.md` 的同名节。
> 必填/可选节按 `skills/spec-plan/templates/phase-template.md` 的选节表：本卡保留全部必填节，删除写作脚手架（三问、拆 Phase、模板用法、四问自检、示例）。

## 为什么现在做，依据是什么？

新功能默认走整洁架构，缺的不是一句规范，而是一个能被打开、能被改、能被验的真实模块样板。现在这条最有代表性的链只有一层：判断住在 `runtime/interface/output-reuse.mjs`，业务动作「结算这次运行的 output_ref 并给处置」住在 `tools/cli/stage-runtime.mjs#captureOutputSettlement`，而同一个文件又是唯一装配点——业务动作与装配同居，ports 只是两个内联闭包。所以它既不能像模块那样被查（没有 `src/<模块>/`），也不能在不起真实仓库的情况下被测。

- **结果**：`src/capture-settlement/{domain,ports,usecases}` 三层真实对象就位并由 `tools/cli/stage-runtime.mjs` 一处装配；用例决定写什么回执并经 `publishReceipt` 写回，fd 身份/祖先校验/原子发布仍在 capture owner 的写实现里；`verify --action=execute` 的退出码、处置文本、回执指针与旧行为不变；旧 import 路径仍可用；同一代表性业务变更的改前/改后读数不差于旧结构。
- **非目标**：不迁 `task-store`／`status` 等其它模块；不改 `run-command.mjs` 的导出签名与写保护不变量（只把发布能力作为写端口交给用例调用）；不改公共七类行为；不新建命令、审查轮、进度账；不改 `spec.md`、`phases/index.md`、`decision-log.md`；不写 P2–P5 的文档与流程文件。
- **与其它 Phase 的区别**：P2 写模块文档/索引/六场景（本 Phase 只交付被文档指向的代码锚）；P3 做复杂新功能材料准备与检查；P4 做普通/小改动宿主接线。本 Phase 不消费 P2–P4，也不替它们验收。
- **依据**：
  - 用户原话（三层、依赖朝里、纯查询豁免、L28 维护性收益）：任务库 `tasks/clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/2026-12-08-user-all-words.md:19-28`。
  - 已确认设计取舍（`src/<模块>/`、`domain/ports/usecases`、适配器在外）：任务根 `quality/evidence/requirements/2026-12-10-full-requirement-inventory-v2.md:105-114`；用户真答 S-05/S-06：任务根 `quality/evidence/decision-log-refs/talk/2026-12-10-t004-scope-a-5packages.md:12-13`。
  - 本包收益与整链要求：任务根 `quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:7-12`、`:20-24`、`:85-88`、`:94-97`。
  - 意图四件：任务根 `quality/evidence/breakdown/2026-12-10-t004/00-intent.md:8-13`、`:22-27`、`:43-48`。
  - 用户 2026-12-10 裁定（关闭 OPEN-MOD-002）：「写回执搬进用例，通过接口调用；fd 身份、祖先校验、原子发布仍由外面实现保住」。原始答复由主会话落 talk 原件（本卡只引该决定，不改 decision-log）。
  - 规格增量：任务根 `quality/evidence/spec-maker/P1-capture/spec-delta-P1.md`。

## 本 Phase 服务哪些需求与意图？

六列按 `skills/spec-plan/templates/phase-template.md` 写。**来源缺口（已登记）**：`decision-log.md` 仍是旧四包设计，没有 5 包的包表，本表不能逐字抄包表；下表「需求原句」逐字取 00-intent／00c 的原义句，来源列给原件锚。Owner＝主会话（decision-log 唯一写主），最晚点＝P1 收口前；主会话重写包表后由卡写主对齐本表，不改判据。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-12 | 「里面按业务模块分文件夹，每个模块三样：领域/接口/用例」「依赖只能朝里」「没有业务规则的纯查询，不硬凑分层」 | `decision-log.md#p1`（旧包表，待重写）；`00-intent.md:8-13`；用户原话 `2026-12-08-user-all-words.md:19-27` | 业务代码按 `src/<模块>/` 分文件夹，模块内 domain/ports/usecases，适配器在外，依赖朝里，纯查询豁免 | 新功能作者｜改一条判定时｜`src/capture-settlement/domain/reuse-rule.mjs` 与 `usecases/settle-capture-output.mjs`｜看到判断在一处、入口只装配｜不把纯查询搬进三层 | 任务 1 的验收 1 |
| R-15 | 「先做一个真实样板，再提炼通用方法和模板；不全仓重构」 | `00-intent.md:22-27`；用户原话 `2026-12-08-user-all-words.md:71-77` | 先用 output-reuse 这条链做完整样板，旧行为保持，只动这一处 | 维护者｜T001 交付后｜`node tools/cli/stage-runtime.mjs verify --action=execute` 两跑｜看到旧处置文本与旧退出码不变、新结构可用｜不迁其它模块 | 任务 1 的验收 1、验收 2 |
| R-21 | 「每个模块有唯一合同：身份、形状、语义、异常、状态；调用方和测试直接引用」 | `00-intent.md:43-48`；用户原话 `2026-12-08-user-all-words.md:127` | 合同五要素住模块入口一处；调用方、测试、文档锚指同一符号 | 调用方作者｜import 合同时｜`CAPTURE_SETTLEMENT_CONTRACT`｜从旧路径与新路径拿到同一实体｜不建第二份合同 | 任务 1 的验收 2 |
| CARD-18 | 「样板模块具名路径及证据；依赖不明回模块 owner」 | `00b-t004-card-requirements.md:52` | 样板＝output-reuse 链；证据落 `quality/evidence/build-code/P1/`；依赖不明回模块 owner | 审查者｜P1 收口｜本卡证据目录｜看到具名原件与依赖边｜不换样板、不拿摘要当证据 | 任务 1、任务 2 |
| CARD-23 | 「附录 E 真实样例与运行方法：first-red-replay、rule-tables lookup、共写规则、run-checks/stage-runtime 输入」 | `00b-t004-card-requirements.md:57` | 验收只用仓内当前可跑命令与真实 CLI；不引用已回收的临时原件 | 独立验收者｜收口｜本卡「怎么验证？」与 `baseline/` 原件｜能照命令重放｜不改判据 | 任务 1、任务 2 |
| 用户 L28（维护性收益） | 「希望你调研一下这种整洁架构是不是更好维护开发」 | `2026-12-08-user-all-words.md:28`；覆盖表 `2026-12-10-report-to-requirement-coverage.md:25` | 同一代表性变更改前/改后对照；读数不差于旧结构才继续 | 主会话与用户｜P1 收口｜`benefit-comparison.md` 与两份补丁｜看到两侧同一变更的读数｜不硬推三层 | 任务 2 的验收 3 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本 Phase 的每个产出物在下表逐个指到需求编号；指不到的记 `无源增量` 并删除。

### 二、删除测试（必答问句）

对每个产出物问：把它删掉，哪条原始需求会受损？

### 三、派发前先做内部调研

- **已有什么**：`runtime/interface/output-reuse.mjs`（零 import 判断 + 五要素合同，`:32-76`）、`tools/cli/stage-runtime.mjs#captureOutputSettlement`（用例，`:1179-1220`）、`runtime/interface/run-command.mjs#settleOutputReference`（写保护，`:240-271`）、四个既有测试套件、`specs/backend/architecture.md:15-71` 的五条规则与 `specs/api/contract.md:15-24` 的合同正本锚。
- **缺什么**：`src/` 目录与模块三层（R-12、R-15）；ports 声明（R-12）；可脱离 CLI 测的用例（R-12/R-21）；`src/**` 的 move-map 登记（AGENTS「新增文件先登记」）；文档锚指向新家（v6 §16）。
- **为什么不能复用**：判断层已可复用（整体搬，不重写）；用例不能复用为对象，因为它与装配同居在一个 CLI 文件里（`stage-runtime.mjs` 3002 行），没有可注入的取数接口；ports 不能复用内联闭包，因为闭包没有名字、没有入出形状，测试无法替换。
- **宪法对照**：F5（gate 谨慎添加）——本 Phase 不加 gate，只加测试与结构；F8（简单优先）——不新增命令/配置/状态，搬已有的判断，只补两个缺失层；F10（自动化按真实收益）——收益由任务 2 实测，差不差于旧结构决定是否继续；F11（控制面受限）——唯一装配点不变，装配点仍在 CLI。

### 四、明令禁止的形态

- 为跑通检查而新增字段、开关、schema、中间件：本 Phase 不新增。
- 与原始需求对不上的「质量基础设施」：不新增；本 Phase 的每个文件在下表有需求编号。
- 同义第二套判据：不建；判断只在本模块 domain 一处，旧路径只是 re-export。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `src/capture-settlement/domain/reuse-rule.mjs` | R-12、R-15、R-21 | 删掉它，判断无处安放，R-12 的「领域只做判断」与新功能作者按模块找代码都没了落点 | 保留 |
| `src/capture-settlement/ports/capture-settlement-port.mjs` | R-12（「接口：里面要外面办的事」） | 删掉它，用例只能读真实文件，R-12 的「接口」层不存在，测试无法注入假实现 | 保留 |
| `src/capture-settlement/usecases/settle-capture-output.mjs` | R-12（「用例：一个业务动作」）、R-21 | 删掉它，业务动作回到 CLI，R-12 的用例层不存在，且改判定输入要动入口 | 保留 |
| `runtime/interface/capture-settlement-receipts.mjs`（读侧适配器） | R-12（外面实现、入口选实现） | 删掉它，ports 没有读实现，用例只能自己读文件，依赖方向反转 | 保留 |
| `run-command.mjs` 的写端口 `publishReceipt` | R-12（「经接口存回」）、用户 2026-12-10 裁定 | 删掉它，用例无法写回，「经接口存回」落空，用户裁定不成立 | 保留 |
| `runtime/interface/output-reuse.mjs` 转兼容桶 | R-21、v6 §14（旧 import 兼容） | 删掉/直接删文件，既有调用方与测试断链，R-21 的「调用方直接引用」与旧行为保持都受损 | 保留（带删除票，见非目标） |
| `tools/cli/stage-runtime.mjs#captureOutputSettlement` 改为装配 | R-12（「用哪个实现只在入口一处决定」） | 不改它，端口没有装配处，`src/**` 只能自己 new 适配器，违反依赖朝里 | 保留（只改该段） |
| `tests/contract/clean-architecture-capture-layers.test.mjs` | R-12、CARD-18 | 删掉它，层越界与装配重复没有机器判据，AC-MOD-001 不可判 | 保留 |
| `tests/contract/clean-architecture-capture-usecase.test.mjs` | R-12、R-15 | 删掉它，「用例可脱离 CLI 测」这一收益无法证明 | 保留 |
| `tests/contract/clean-architecture-capture-compat.test.mjs` | R-21、v6 §14 | 删掉它，删旧导出或改签名不会有任何红，负例失效 | 保留 |
| 三个既有测试文件的迁移 | R-12、R-21 | 不迁移，测试指向旧住所，结构迁移后必然假红或漏判 | 保留 |
| `docs/architecture/move-map.json` 四条登记 | AGENTS「新增文件先登记」 | 不登记，新增 `src/` 目录没有职责/owner/删除条件 | 保留 |
| `specs/backend/architecture.md`／`specs/api/contract.md` 锚点更新 | v6 §16（合同消费与漂移） | 不更新，五条规则与合同正本指向旧住所，代码变了文档没变 | 保留（只改锚点，规则正文归 T002 owner） |

反向核对（漏源）：本 Phase 承接的 R-12、R-15、R-21、CARD-18、CARD-23、用户 L28 全部在上表有产出物；不承接的（R-13/R-16/R-20/R-14 与 CARD 的其它条目）归 P2/P3/P4/P5，不在本卡声明。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`src/capture-settlement/` 三层真实对象 + 外层适配器 + 唯一装配，`verify --action=execute` 行为与旧 import 路径不变；对应原问题：R-12/R-15/R-21，用户 L28。（谁受益、何时用，只写在「这一 Phase 给谁用」一节。）
- **非目标**：本可以顺手做、但本 Phase 不选——迁移 `task-store`／`status`（它们的规则是锁与原子写，搬三层会拆散不变量）；把写保护搬进用例（代价见「主要风险」）；改回执 schema（属产品变更，另开需求）；改 P2–P5 文件。
  绕行（唯一删除票）：绕行＝留 `runtime/interface/output-reuse.mjs` 兼容桶给 `runtime/interface/run-command.mjs:10` 与既有测试，用 `src/capture-settlement/domain/reuse-rule.mjs` 承接判断；删除条件＝全仓对旧路径的 import 归零且 `specs/api/contract.md`／`specs/backend/architecture.md`／P2 模块文档全部改指新锚；决定人＝P1 审查者与 P2 文档 owner；结束条件＝删除该文件的提交通过 `node --test tests/contract/clean-architecture-*.test.mjs` 与 `npm run check`。
- **改动前**：判断一层 + 用例住在 CLI（`stage-runtime.mjs:1179-1220` 与 `:2757` 同文件）；ports 是两个内联闭包（`:1181-1193`）；写回执与撤新输出在 `run-command.mjs` 的 `captureCommand`／`settleOutputReference` 里由 CLI 的返回值驱动（`:316-347`、`:240-271`）；没有 `src/`；改一条判定输入要同时动 CLI 与 `run-command.mjs:240-271`；用例测试必须造 git 仓库与 task/storage（`clean-architecture-rules.test.mjs:177-207`，本机本次 2.52 s）；公开链套件单次 19.66 s（`baseline/stage-evidence-contract.output` 的 `Duration 19.66s`，2026-12-10 本工作树）。
- **改动后**：三层文件各就位，`src/**` 对 `runtime/**`／`tools/**`／`node:` 零边；入口一段只做装配；用例在假 ports 下可测，且决定并触发写回（恰一次）；写实现仍独占 fd 身份/祖先校验/原子发布；旧路径仍导出原四符号；四个既有套件仍全绿，回执逐字段等价。
- **与相邻 Phase 的边界**：上游无（本 Phase 是 5 包第一个）；交给 P2 四个新符号的真实路径与合同锚；交给 P3 一个可被引用的模块代码样板；交给 P4 同样的可查模块。
- **主要风险**：写回移位把发布时序改到用例里，最可能坏在两处——①用例已决定、写实现未发布完成时被 SIGINT/SIGTERM 打断，回执半写或 `receipt_saved` 判定失真；②写实现为迁就端口而放松祖先/单链/原子不变量。若因它返工，替代走法有两条：保留「用例只决定、发布仍由 captureCommand 驱动」的旧时序（代价＝退回只读用例，与用户本次裁定冲突，须再交用户）；或把写端口缩到只做「写什么」、发布仍原子整段交给 writer，并在测试里加并发/中断用例（选中这条）。
- **下一步**：P2 文档写主把 `specs/modules/capture-settlement.md` 的「计划住所」行回填为真实路径并重跑漂移检查；P3 把本模块当「新功能材料准备」的样例模块消费。
- **动手前必读**：`runtime/interface/output-reuse.mjs:32-76`（合同五要素）、`:144-170`（分类器与两谓词）；`tools/cli/stage-runtime.mjs:26`、`:1179-1220`、`:2757`；`runtime/interface/run-command.mjs:10`、`:240-271`、`:316-352`；`tests/contract/clean-architecture-contract.test.mjs:89-210`；`tests/contract/clean-architecture-sample.node-test.mjs:55-75`；`tests/contract/clean-architecture-rules.test.mjs:257-327`；`specs/backend/architecture.md:15-71`；`specs/api/contract.md:9-24`。
- **未决事实**：改后收益读数未取得（PFACT-MOD-003 unknown；owner＝任务 2 实施者 T002；最晚 P1 收口前）；R-12「经接口存回」已按用户 2026-12-10 裁定落实（OPEN-MOD-002 关闭）：用例经 `publishReceipt` 写回，写实现独占 fd/祖先/原子；剩余风险见 RISK-MOD-003（中断路径）；`decision-log.md` 5 包包表未重写（owner 主会话，最晚 P1 收口前）；T002 `AC-CONTRACT-002` 仍 incomplete（owner T002；最晚 P2 开工前，不影响本 Phase 判定）。U1／U2 是共享骨架与前置供件缺口，不是本包需求，故不绑 FR/AC；落点与 owner 见 `reconcile.md` 第三节。

### 开工就绪表

每条命令写卡时在本机真跑过一次，原输出在任务根 `quality/tests/p1-readiness-20261210-1850.output`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/p1-readiness-20261210-1850.output | 机器 | 计划负责人 |
| `git rev-parse --show-toplevel` | 0 | quality/tests/p1-readiness-20261210-1850.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/tests/p1-readiness-20261210-1850.output | 机器 | 计划负责人 |
| `shasum -a 256 runtime/interface/output-reuse.mjs tools/cli/stage-runtime.mjs runtime/interface/run-command.mjs` | 0 | quality/tests/p1-readiness-20261210-1850.output | 机器 | 计划负责人 |
| `test -f runtime/interface/output-reuse.mjs` | 0 | quality/tests/p1-readiness-20261210-1850.output | 人（计划负责人复核） | 计划负责人 |
| `test -f src/capture-settlement/domain/reuse-rule.mjs` | 0 | quality/tests/p1-readiness-20261210-1850.output | 人（计划负责人复核） | 计划负责人 |
| `git status --short` | 0 | quality/tests/p1-readiness-20261210-1850.output | 人（计划负责人复核） | 计划负责人 |
| 人工核对四个基线套件原件全绿（19／5／6／6） | 四份原件与读数一致 | quality/evidence/spec-maker/P1-capture/baseline/clean-architecture-sample.output | 人（计划负责人复核） | 计划负责人 |

退出码 0 时首行读数（写表时实跑，供复核；不是通过判据）：`HEAD=07b2edcfb0b21eb8c5bdf762a2786d8596606765`；`root=<本工作树根>`；`node=v24.14.0`；三行指纹 `b411e9e4…`（`output-reuse.mjs`）、`fb9c386f…`（`stage-runtime.mjs`）、`75b4c9fe…`（`run-command.mjs`）；`test -f src/capture-settlement/domain/reuse-rule.mjs` 退出 1；`git status --short` 输出 10 行他人改动，见 `05-spec-check.md` 第四节。
## 这一 Phase 给谁用，什么时候用？

> `p2-doc-writer`｜T001 交付后（本 Phase 的 T001 任务完成、四个新符号已落盘）｜拿本卡「接口符号清单」的四条路径与符号｜把 `specs/modules/capture-settlement.md` 的「计划住所」三行回填成真实路径并重跑漂移检查｜不改模块代码、不改本卡判据。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `runtime/interface/output-reuse.mjs:32-170` | 逐段搬判断与合同；确认 `identity.subject`／`caller` 固定串与加载期校验不可改 | 写卡前、开工前 |
| `tools/cli/stage-runtime.mjs:1179-1220`、`:2757` | 读出「用例＋装配」现状，拆出要搬走的部分与要留下的装配 | 开工前 |
| `runtime/interface/run-command.mjs:240-271`、`:317-320` | 确认写保护与注入接缝不改；确认处置文本的来源 | 开工前 |
| `tests/contract/clean-architecture-contract.test.mjs`、`tests/contract/clean-architecture-rules.test.mjs`、`tests/contract/clean-architecture-sample.node-test.mjs` | 逐条读会被迁移影响的断言（同源、键集、wiring、内层零 import） | 开工前 |
| `tests/contract/stage-evidence-contract.test.mjs:70-238` | 旧行为基线：退出码与三条处置文本 | 开工前 |
| `specs/backend/architecture.md:15-71` | 五条规则与样板行；本 Phase 交付后只更新锚点 | 写卡前、交付后 |
| `specs/api/contract.md:9-24` | 合同正本锚与冲突判法 | 写卡前、交付后 |
| `docs/architecture/move-map.json` | 登记新增 `src/capture-settlement/**` 条目 | 交付前 |
| 任务根 `quality/evidence/spec-maker/P1-capture/spec-delta-P1.md` | FR/AC 与反例的唯一来源 | 开工前 |
| 任务根 `quality/evidence/spec-maker/P1-capture/benefit-comparison.md` | 任务 2 的改前读数与同一变更定义 | 任务 2 开工前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/capture-settlement/domain/reuse-rule.mjs`、`src/capture-settlement/ports/capture-settlement-port.mjs`、`src/capture-settlement/usecases/settle-capture-output.mjs`、`runtime/interface/capture-settlement-receipts.mjs`、`tests/contract/clean-architecture-capture-layers.test.mjs`、`tests/contract/clean-architecture-capture-usecase.test.mjs`、`tests/contract/clean-architecture-capture-compat.test.mjs`。
- **修改**：`runtime/interface/output-reuse.mjs`（转兼容桶）、`runtime/interface/run-command.mjs`（`captureCommand` 内建写端口：把 `settleOutputReference` 与新发布封装为 `publishReceipt`，并把该端口作为第二参数交给 resolver；不变量与导出签名不变）、`tools/cli/stage-runtime.mjs`（仅 `:26` import 与 `:1179-1220` 的 `captureOutputSettlement` 段）、`tests/contract/clean-architecture-contract.test.mjs`、`tests/contract/clean-architecture-sample.node-test.mjs`、`tests/contract/clean-architecture-rules.test.mjs`、`docs/architecture/move-map.json`、`specs/backend/architecture.md`（五规则节样板行锚点与「内层/用例/写保护住哪」指代句）、`specs/api/contract.md`（合同正本锚与「调用方与测试引用同一符号」句）。
- **禁止改动**：`runtime/interface/run-command.mjs` 的导出签名与四条写保护不变量（祖先校验、单链、`O_NOFOLLOW`、原子 create-only 发布）——它们可改的只有「把发布包成写端口交给 resolver」与「resolver 调用后不再重复发布」两处；`specs/backend/architecture.md` 与 `specs/api/contract.md` 的五条规则判据条文（可改的只有指代句与锚点，改判据属前置任务 T002 的规则 owner（与本 Phase 的任务 T002 同名不同人））；`runtime/interface/runtime-facade.mjs` 与公共七类行为；`specs/modules/**`、`AGENTS.md`、`GLOSSARY.md`（P2 写集）；`specs/clean-architecture-new-feature-default-20261210/spec.md`、`phases/index.md`、`decision-log.md`（主会话写集）；P2–P5 的 Phase 文件；`tests/contract/stage-evidence-contract.test.mjs` 与 `narrow-tool-run-command.test.mjs`（旧行为判据，只跑不改）；`src/` 下除本模块外的路径。

逐文件责任：

| 路径 | 本卡的改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `src/capture-settlement/domain/reuse-rule.mjs` | 原判断整体迁入 + 新增 `selectCandidateRef` | P1 实施者 | usecase、兼容桶、contract/sample/rules 测试、P2 文档 | `output-reuse.mjs` 当前字节 |
| `src/capture-settlement/ports/capture-settlement-port.mjs` | 新声明 + `assertCaptureSettlementPort` | P1 实施者 | usecase、适配器、usecase 测试 | `output-reuse.mjs` 不涉；`stage-runtime` 取数形状 |
| `src/capture-settlement/usecases/settle-capture-output.mjs` | 新用例（ref 推导、候选选择、处置映射、错误映射） | P1 实施者 | `stage-runtime`、usecase 测试 | 适配器合同、domain 合同 |
| `runtime/interface/capture-settlement-receipts.mjs` | 新适配器（搬 `read`/`ref` 与路径安全） | P1 实施者 | `stage-runtime` 装配 | 现 `stage-runtime:1181-1193` |
| `runtime/interface/run-command.mjs` | 把发布包成写端口 `publishReceipt` 并交给 resolver；resolver 已发布时跳过自身发布 | P1 实施者 | 用例（每运行一次）与 `captureCommand` | 现 `:90-120`（发布）、`:240-271`（复用应用）、`:316-352`（结算与发布顺序） |
| `runtime/interface/output-reuse.mjs` | 改为四行 re-export 兼容桶 | P1 实施者 | `run-command.mjs:10`、既有测试 | domain 导出 |
| `tools/cli/stage-runtime.mjs` | import 换成 usecase/适配器；函数体改装配 | P1 实施者 | 真实入口 | 适配器 + usecase |
| 三个既有测试文件 | 同源/键集/wiring/内层路径迁移 | P1 实施者 | 后续审查与回归 | 新符号路径 |
| 三个新测试文件 | 结构、用例、兼容三面判定器 | P1 实施者 | 独立审查与 P2/P3 | 本卡验收节 |
| `docs/architecture/move-map.json` | 四条 `src/capture-settlement/**` 登记 | P1 实施者 | 目录职责读者 | 新文件职责 |
| `specs/backend/architecture.md`、`specs/api/contract.md` | 改四类指代句与锚点：内层住哪、用例住哪、合同正本在哪、调用方与测试引用哪；五条规则的判据条文不改 | P1 实施者（指代句与锚点）；前置任务 T002 的规则/合同 owner（五条规则作者）保留规则条文权 | 审查者、P2 文档 | 新符号路径 |
| `tests/contract/clean-architecture-contract.test.mjs`、`…-rules.test.mjs`、`…-sample.node-test.mjs` | 按下面「测试迁移清单」迁移断言 | P1 实施者 | 独立审查与回归 | 新符号路径与接线 |

- **读集**：上面「开始前读什么？」全部；三个既有测试文件全文；`docs/architecture/move-map.json` 的条目形状（`source`/`destination`/`status`/`role`/`responsibility`/`owner`/`consumer`/`module_consumers`/`named_data_readers`/`delete_condition`）。
- **定序写主**：T001 单写主，无并行组；T002 只读 T001 交付并在两个临时工作树里写实验件，不写主工作树产品文件；两者串行。
- **接口符号清单**：`CAPTURE_SETTLEMENT_CONTRACT`、`classifyCaptureOutput`、`isSameInvocation`、`isSameBytes`、`selectCandidateRef`（domain）；`CAPTURE_SETTLEMENT_PORT`、`assertCaptureSettlementPort`（ports，四个能力：`resolveRef(value) → 绝对路径或 null`、`readReceipt(path) → 普通对象`、`readBytes(path) → Uint8Array`、`publishReceipt({ output_ref, disposition }) → 回执 ref`）；`createSettleCaptureOutput`（usecase）；`createReceiptFilePort`（adapter，读侧）；`createReceiptPublisher`（写侧，由 `run-command.mjs` 在每次运行时创建）。
- **合并责任**：P1 实施者提交；冲突回原 writer；失败换新执行者重做，保原件。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 测试迁移清单（AC-MOD-002 的判据面）

| 测试文件 | 现在断言什么 | 迁移后断言什么 | 为什么必须改 |
| --- | --- | --- | --- |
| `tests/contract/clean-architecture-contract.test.mjs` | `REAL_MODULE=runtime/interface/output-reuse.mjs`；`ORACLE-CAPTURE-CONTRACT-SAME-SOURCE`（`:199-212`）要求 CLI 从旧路径 import 分类器；`identity.module_url` 指旧文件 | `REAL_MODULE=src/capture-settlement/domain/reuse-rule.mjs`；同源断言改为「CLI→usecase→domain 与测试→domain 解析同一文件」；`identity.module_url` 指 domain | 判断换家；同源锚必须指新正本 |
| `tests/contract/clean-architecture-sample.node-test.mjs` | `:57-75` 的 wiring 要求 CLI 直接 import 分类器、`settleOutputReference` 从 `./output-reuse.mjs` import；`:149-164` 的 `ORACLE-CAPTURE-WIRING` 判同一件事 | 键集断言保留在旧路径（作为兼容证据）；`SUBJECT` 指 domain；wiring 改为「CLI 只 import usecase＋adapter，不直接调分类器或谓词」 | 旧断言会让「CLI 不再直接判断」这一正确改动判红 |
| `tests/contract/clean-architecture-rules.test.mjs` | `INNER` 指旧文件；谓词从旧路径 import；`:257-267` 的 `wiringViolations` 断言 CLI 直接调分类器 | `INNER` 指 domain；谓词从 domain import；`D2③b` 改为断言 CLI→usecase→domain 的调用链存在，删 usecase import 或删 domain import 都红 | 内层反向边与真实调用方判据随层迁移 |
| `tests/contract/stage-evidence-contract.test.mjs` | 公开 CLI 行为（退出码、处置文本、指针、游标） | 不改；必须继续全绿 | 旧行为基线与 AC-MOD-002 的判据 |
| `tests/contract/narrow-tool-run-command.test.mjs` | `run-command` 的采集子链、发布与磁盘预算 | 默认不改、必须继续全绿；仅当写端口改变了内部调用形状才允许等价改写，且须逐条说明「旧写法为什么在移位后必红」，并单独交独立审查 | 写回移位动了发布时序，必须先证明行为等价；不许用放宽断言换绿 |

迁移的判定：每条旧断言只有两种合法去留——原样保留（针对旧行为／旧路径的）或等价改写并说明为什么旧写法在迁移后必红（针对旧接线的）。任何靠放宽、删除或跳过换来的绿，按 AC-MOD-002 的失败条件处理。

## 怎么验证？

用同一判定器判目标 RED 与 GREEN；`gate_cmd` 是结构前置，只证明命令能跑、结构能读，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 三层就位、层与依赖不越界、装配唯一、纯查询未迁 | 任务 1 | RED | `node --test tests/contract/clean-architecture-capture-layers.test.mjs` 与 `nonzero` | ORACLE-MOD-001 与 `quality/evidence/build-code/P1/acceptance/AC-MOD-001/red.output`（写测试时文件未建，具名断言 `ORACLE-MOD-001 … must exist at src/…` 失败） |
| 同上 | 任务 1 | GREEN | 同一条命令与 `0` | ORACLE-MOD-001 与同目录 `green.output` |
| 旧路径兼容、旧四符号同引用、旧行为不变 | 任务 1 | RED→GREEN | `node --test tests/contract/clean-architecture-capture-compat.test.mjs` 与 `nonzero`→`0` | ORACLE-MOD-002 与 `.../AC-MOD-002/{red,green}.output` |
| 写保护四条不变量与生产装配仍被真调用 | 任务 1 | RED→GREEN | `node --test tests/contract/clean-architecture-capture-layers.test.mjs` 与 `nonzero`→`0`；`npx --no-install vitest run tests/contract/narrow-tool-run-command.test.mjs` 期望 0 | ORACLE-MOD-002（装配断言与不变量负例）与 `.../AC-MOD-002/`（符号链接、祖先替换、EEXIST、字节不同、装配断开、中断、发布抛错七类原件） |
| 收益对照读数不差于改前 | 任务 2 | RED→GREEN | 实验工作树内 `node --test tests/contract/capture-settlement-sha.test.mjs` 与 `nonzero`→`0` | ORACLE-MOD-003 与 `quality/evidence/build-code/P1/acceptance/AC-MOD-003/{before,after}/`（测试副本、red/green、patch 与 `--stat`）＋上级 `benefit-comparison.md`／`reviewer-answer.md`／`judge.md` |

- 覆盖上限：只证明本链的三层结构、旧路径兼容与收益读数；不证明其它模块能照搬、不证明 provider transport、不证明性能或并发。
- 显式不覆盖：P2 模块文档正确性（归 P2）、P3 材料检查（归 P3）、P4 宿主接线（归 P4）、回执 schema 变更（不在本卡）。
- 失败了怎么办：旧套件任一条红 → 回本卡实施者定位，先判是本 Phase 改动还是基线；合同文本漂移 → 停，回主会话；`run-command` 需改 → 停，回主会话；收益更差 → 停任务 2 并回主会话决定保留旧结构。

- **风险**：兼容桶被当成第二份合同（有人只改桶不改 domain）。**影响**：判断出现两个正本，漂移后行为不一致。**缓解**：桶只允许 `export { … } from`，AC-MOD-002 断言桶内没有合同字面量；P2 文档与合同锚只指 domain。
- **回滚**：单包单提交，`git revert <本包提交>` 回具名基准 `07b2edcf`；只撤本卡 hunk，保留他人未提交改动（`AGENTS.md`、`GLOSSARY.md`、`specs/modules/`、wh-review 相关文件）与失败原件；最小可撤单元＝本包一个提交；回滚时限＝30 分钟内完成含验证（估计值，实施者回填实测）；不可逆步骤＝无（只有文件改动，运行证据另存任务根）；预演结论＝档 A 走查（`git revert --no-commit` 走查不提交，原件留任务根）。
- **持久状态恢复五问**：本 Phase 不写、不删、不迁移任何持久对象（回执由既有 capture owner 写，本卡不改其形状）。逐项：谁拥有写入＝`run-command.mjs`（不变）；旧数据与引用＝不变；失败信号＝旧套件红或账本字段缺；如何恢复服务＝revert 本包提交；怎样证实回到可用状态＝四个基线套件重跑与原读数一致。故第 5 层不适用（无删除/外部通知/真实迁移）。
- **补救与交接**：无法回滚时由 P1 实施者修本卡写集内文件；承接人＝本 Phase 实施者（子代理名在派发 brief 写死）；截止＝P1 审查前。
- **触发条件**：旧套件红、处置文本变化、`git status` 出现写集外改动、收益读数更差。
- **预演失败**：①实施者在改 `stage-runtime` 装配时误把 `:2757` 的构造条件删掉（本卡差异：这段在 T001 写集内，且旧基线 `stage-evidence-contract` 的「无 refs 不出现 output_disposition」会红）；②实施者把兼容桶写成 `export *` 后桶里出现合同字面量（本卡差异：AC-MOD-002 断言桶内无合同字符串，红点在该测试）；③任务 2 实验工作树删错路径把主工作树未提交改动带进实验（本卡差异：`git worktree add` 指定基线提交，且实验前先跑 `git status --short` 记录，不以工作树脏状态为基线）。

## 下一消费者拿什么继续？

- **下游**：P2 文档写主取五个真实符号路径（`src/capture-settlement/domain/reuse-rule.mjs` 三符号、`usecases/settle-capture-output.mjs` 的 `createSettleCaptureOutput`、`src/.../ports/capture-settlement-port.mjs` 的 `CAPTURE_SETTLEMENT_PORT`）回填「计划住所」；P3 取本模块作新功能材料准备的样例；P4 取同一可查模块。残余／未闭环：改后收益读数的判者结论（owner＝任务 2 实施者，落在 `benefit-comparison.md`）；`decision-log.md` 5 包包表（owner 主会话）；T002 `AC-CONTRACT-002`（owner T002）；P2 文档锚回填（owner P2 文档写主，最晚 P2 收口前）。

## 每张任务卡怎么写？

### 任务 1：三层真实对象与唯一装配，旧行为与旧路径不变

为什么做：现在这条链只有判断一层，业务动作与装配同居在 `tools/cli/stage-runtime.mjs`，改一条判定输入要同时动入口和写保护；新功能作者也没有 `src/<模块>/` 可查（R-12、R-15、R-21、CARD-18）。
谁在什么时候用：`p2-doc-writer`｜T001 完成后｜拿本卡「接口符号清单」的四条路径｜把模块文档的「计划住所」行改成真实路径并跑漂移检查｜不改模块代码。
交付什么：`src/capture-settlement/{domain,ports,usecases}` 三层 + `runtime/interface/capture-settlement-receipts.mjs` 适配器 + `stage-runtime` 一处装配 + 旧路径兼容桶；失败信号：任一层 import 越界、装配出现第二处、旧套件红、旧导出缺失。
不做什么：不改 `run-command.mjs`、不改公共七类行为、不新建命令/审查轮/进度账、不迁纯查询、不改 P2–P5 与 spec/index/decision-log。
前置：`output-reuse.mjs` 当前 170 行字节（`b411e9e4…`）、`stage-runtime.mjs`（`fb9c386f…`）、`run-command.mjs`（`75b4c9fe…`）与四个基线套件原件；无更早 Task 依赖。
怎么做：先写三个测试（layers／compat／usecase，首条断言是目标文件与符号在场）并看它们红；再建 domain（把 `:9-170` 整体搬入，`identity` 与加载期校验逐字保留，新增 `selectCandidateRef`）；再建 ports 声明；再写 usecase（ref 推导、候选选择、处置文本、错误→unknown）；再把 `read`/`ref` 与路径安全搬进适配器（错误消息逐字保留）；再把旧文件改四行 re-export；最后改 `stage-runtime` 的 import 与函数体为装配，同批迁移三个既有测试、跑三个新测试转 GREEN、登记 move-map、更新两份规则的指代句与锚点。
怎么验收：本卡「怎么验证？」表前两行；RED 由 `ORACLE-MOD-001` 的具名断言产生，GREEN 为同命令退出 0；旧套件四条同批跑。
证据：`quality/evidence/build-code/P1/acceptance/AC-MOD-001/`、`AC-MOD-002/`（命令、cwd、退出码、原始输出、副本）。
下游（含何时停）：P2 文档写主与 P3 样例消费者取本卡符号清单；旧套件红就停手回本卡实施者，`run-command` 需改就停并回主会话。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-12（`00-intent.md:8-13`）／R-21（`:43-48`）／CARD-18（`00b:52`）→ FR-MOD-001、FR-MOD-002 → AC-MOD-001、AC-MOD-002；方案理由：判断已有且正确，缺的是 ports 与用例两层，所以搬判断、补两层、留兼容桶，不重写规则；**范围（用户 2026-12-10 裁定）**：R-12 的「经接口存回」按裁定落实——用例经 `publishReceipt` 写回，写实现独占 fd 身份/祖先校验/原子发布；本卡声称 R-12 的完整链路。
- **输入**：`runtime/interface/output-reuse.mjs` 当前字节（`b411e9e4…`，170 行）；`tools/cli/stage-runtime.mjs:26`、`:1179-1220`、`:2757`；`runtime/interface/run-command.mjs:10`、`:90-120`（原子发布）、`:240-271`（复用应用）、`:316-352`（结算与发布顺序，本次要改成写端口）；四个基线套件原件 `quality/evidence/spec-maker/P1-capture/baseline/*.output`；生产者＝上一轮 T001/T002 已合入代码，执行 owner＝本卡实施者，时点＝开工前重读字节。
- **文件 / 符号**：symbol：新增 `src/capture-settlement/domain/reuse-rule.mjs`（`CAPTURE_SETTLEMENT_CONTRACT`、`classifyCaptureOutput`、`isSameInvocation`、`isSameBytes`、`selectCandidateRef`）；`src/capture-settlement/ports/capture-settlement-port.mjs`（`CAPTURE_SETTLEMENT_PORT`、`assertCaptureSettlementPort`）；`src/capture-settlement/usecases/settle-capture-output.mjs`（`createSettleCaptureOutput`）；`runtime/interface/capture-settlement-receipts.mjs`（`createReceiptFilePort`，读侧）；`runtime/interface/run-command.mjs`（symbol：`createReceiptPublisher`、`publishReceipt`、`published` 标记）；`tests/contract/clean-architecture-capture-layers.test.mjs`、`…-capture-usecase.test.mjs`、`…-capture-compat.test.mjs`（N/A — 测试文件，判定器标签 ORACLE-MOD-001／002）；修改 `runtime/interface/output-reuse.mjs`（symbol：四行 re-export）、`tools/cli/stage-runtime.mjs`（symbol：`:26` import 与 `captureOutputSettlement` 函数体）、三个既有测试、`docs/architecture/move-map.json`、`specs/backend/architecture.md`、`specs/api/contract.md`（锚点，symbol：五规则样板行与合同正本锚）。
- **动作**：按顺序：①先写三个测试（layers／compat／usecase）并跑出 RED（目标断言失败，不是 import 崩溃：测试先断言目标文件存在与符号在场，再动态 import）；②搬 domain（逐字保留合同与谓词；新增 `selectCandidateRef({explicitOutput, priorOutputRef})`；`identity.caller` 仍写 `tools/cli/stage-runtime.mjs#captureOutputSettlement`）；③写 ports 声明与断言（零 import；三个能力名字与入出：`resolveRef(value) → 绝对路径或 null`、`readReceipt(path) → 普通对象`、`readBytes(path) → Uint8Array`）；④写 usecase（`deriveReceiptRef`；候选＝显式优先；处置文本 `reused: <ref> (same bytes)`／`deduplication: unknown (<reason>)`／`unknown (<message>)`；构造时校验 port）；⑤写适配器（读侧；搬 `read` 的路径/单链/祖先校验与 `ref` 解析，错误消息逐字保留：`candidate outside current task tests`、`candidate is not a canonical single-link original`、`candidate replaced`、`candidate changed`）；⑥旧文件改 `export { CAPTURE_SETTLEMENT_CONTRACT, classifyCaptureOutput, isSameInvocation, isSameBytes } from "../../src/capture-settlement/domain/reuse-rule.mjs";`；⑦`run-command` 加写端口 `createReceiptPublisher`（封装 `settleOutputReference` 与原子发布，保留全部不变量；发布成功即记 `published`，`captureCommand` 不再重复发布），并把端口作为 `resolveOutputRef(observed, publisher)` 的第二参数传入；不调端口的旧 resolver 仍走原路径（兼容）；⑧`stage-runtime` 的 `captureOutputSettlement` 改成构造读适配器 + usecase，返回 `{ resolveOutputRef: (observed, publisher) => settle({ observed, outputRef, receiptRef, publisher }) }`，`input` 的 `output_ref`/`receipt_ref` 透传，保持 `:2757` 构造条件；⑨迁移三个既有测试的 subject/同源/wiring（usecase 测试含 `ORACLE-MOD-003` 的反纯转发静态断言：必须出现 ref 推导、候选选择、处置映射、写回四处规则标记，以及「恰一次发布」的调用序列断言）；⑩跑三个新测试转 GREEN；⑪`narrow-tool-run-command` 与 `stage-evidence-contract` 全绿（行为等价）；⑫move-map 五条登记（含 run-command 的新职责）；⑬两份规则的指代句与锚点更新（判据条文不改）。兼容边界：`captureCommand`／`settleOutputReference` 签名与行为不变。
- **使用场景**：`p2-doc-writer`｜T001 完成后｜`src/capture-settlement/**` 四个符号路径｜把模块文档「计划住所」行回填为真实路径并跑漂移检查｜不改模块代码与判据。
- **输出 / 失败**：导出形状如上；失败＝层越界未点名、装配第二处、旧套件红、兼容桶缺符号、合同字面量出现在桶里、用例发布零次/两次/先写后判、写实现放松任一不变量、回执字段或 `output_ref` 与基线不等价；回滚＝revert 本包提交，旧路径保留使行为立即回到基线。
- **边界 / 禁止改动**：上节「禁止改动」全列；特别是 `runtime/interface/run-command.mjs` 只读、`specs/modules/**` 与 P2–P5 文件不碰、`spec.md`／`index.md`／`decision-log.md` 不碰。
- **依赖**：none。
- **测试层级 / 技能**：contract（`node --test`）为主，公开入口回归与 `run-command` 子链用 vitest（既有 `stage-evidence-contract`、`narrow-tool-run-command`）；主测试技能 `skills/backend-testing/SKILL.md`；不设 UI/数据库/网络面（N/A — 本卡写集无页面、无持久 schema 变更）。
- **场景 / 夹具或服务**：正例＝真实三层文件与真实 CLI 两跑、无 refs 跑、采集错误跑（后两者证明不构造结算）；反向用例＝临时目录里的隔离副本（域注入 `node:fs`、usecase 注入适配器、adapter 注入 usecase、第二处装配、纯转发的 `readTaskFacts`、移走 domain、usecase 删写回/写两次/先写后判/自己写文件、假写端口返回错误）；不变量负例＝符号链接候选、祖先被替换、候选字节不同、回执已存在（EEXIST）、中断发生在发布前；真实 CLI 夹具沿用 `clean-architecture-rules.test.mjs` 的 `makeFixture`；临时目录用 `mkdtempSync` 创建、`finally` 删除。
- **RED/GREEN 门禁命令**：`node --test tests/contract/clean-architecture-capture-layers.test.mjs tests/contract/clean-architecture-capture-usecase.test.mjs tests/contract/clean-architecture-capture-compat.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0；RED 由 `ORACLE-MOD-001`／`ORACLE-MOD-002` 的具名断言产生（文件未建时的存在性断言与符号断言），不是 setup 崩溃。
- **RED 目标失败**：ORACLE-MOD-001 断言 `src/capture-settlement/domain/reuse-rule.mjs` 存在且零 import，改动前该断言失败并打印路径；ORACLE-MOD-002 断言旧路径导出四符号且与 domain 同引用，改动前失败并打印缺失符号。
- **GREEN 判定器**：ORACLE-MOD-001 与 ORACLE-MOD-002；层与依赖、装配唯一、纯查询未迁、用例恰一次写回且顺序正确、旧路径四符号同引用、旧四套件不改判据仍绿、回执逐字段等价、写实现四条不变量负例仍红；断言位置=`tests/contract/clean-architecture-capture-layers.test.mjs`、`tests/contract/clean-architecture-capture-compat.test.mjs`（两个标签各自 grep 得到）；反向行为：删兼容桶任一导出必须红、域注入 `node:fs` 必须红。
- **证据**：`quality/evidence/build-code/P1/acceptance/AC-MOD-001/`、`.../AC-MOD-002/`（RED 与 GREEN 原件、副本、假端口调用序列、四条不变量负例、四个旧套件与 `narrow-tool-run-command` 输出）。
- **覆盖上限**：只证本链结构与兼容；不证性能、并发、provider transport、其它模块可照搬。
- **停止 / 恢复**：旧套件红→停在本卡 T001（不进入 T002），回本卡实施者定位并保原件；`run-command` 需改→停在写集边界、回主会话；合同字面量出现两份→停在本卡 T001、回主会话；越界或目标结构无法成立→停在本卡 T001 的「动作⑨之前」，交主会话重定，不改判据。不得静默放宽断言。
- **完成**：前置（不作完成条件）：gate 命令、四套件与 `narrow-tool-run-command` 真实输出留档，cwd 与退出码齐。完成条件（只写效果）：独立审查者与 P2 文档写主能在真实字节上指出六个新符号（含 `publishReceipt`／`createReceiptPublisher`）、旧路径导出同一实体、用例恰一次写回且顺序正确、回执逐字段等价、四条写保护不变量负例仍红、旧套件全绿且未放宽断言；未知项逐条保留，不预填通过。

### 任务 2：同一业务变更（回执 sha ＋ 读策略）的改前/改后收益对照与继续/回退结论

为什么做：用户问的是「这种架构是不是更好维护开发」（L28）；不实测就推三层，等于用目录名冒充收益。变更是「回执加 `output_sha256`＋判定优先按 sha、旧回执回退字节＋有 sha 时不读 fresh 输出字节」，同时压到判断、取数与文本三处，能公平对照两种结构。
谁在什么时候用：`p1-benefit-reviewer`｜任务 2 收口前｜两份补丁、两侧 RED/GREEN 原件与两轮维护者原答｜判「改后是否不差于改前」并给继续/回退结论｜不改产品代码。
交付什么：`benefit-comparison.md`（两侧读数表＋判者结论）＋两份补丁与 `--stat`＋两侧实验测试与输出＋两轮独立维护者五问原答；失败信号：任一项读数更差、两侧不是同一变更、改后仍必须起真实 CLI 夹具。
不做什么：不在主工作树写变更 D 的产品代码；不删/改任务根既有文件；不动 P2 已写的模块文档；不把实验结果冒充已上线能力。
前置：任务 1 交付（三层与兼容桶）；基线 `07b2edcf`；`benefit-comparison.md` 里已落的改前冷读原答（本次已取得，见该文件）。
怎么做：`git worktree add <tmp-before> 07b2edcf` 与 `git worktree add <tmp-after> <T001 提交>`；两侧各先写 `tests/contract/capture-settlement-sha.test.mjs`（同一文件、同一断言：两侧都有 sha 时按 sha 判、旧回执缺 sha 回退字节、sha 可用且候选缺失时按 sha 结论、旧三文本与退出码不变）跑出 RED；各实现变更 D 跑出 GREEN；`git diff > benefit/{before,after}.patch`、`git apply --stat` 记读数；把测试与输出复制到任务根；派一个没参与实现的维护者按同一五问读改后结构；`git worktree remove` 两侧；写对照表与结论。
怎么验收：AC-MOD-003；判者按人读协议核读数与结论，`git apply --stat` 可复算改动面。
证据：`quality/evidence/build-code/P1/acceptance/AC-MOD-003/`。
下游（含何时停）：主会话拿结论决定继续推广或保留旧结构；读数更差就停并回报，不改判据求绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：v6 §1（`breakdown-v6.md:7-12`）／用户 L28（`2026-12-08-user-all-words.md:28`）／CARD-23（`00b:57`）→ FR-MOD-003 → AC-MOD-003；方案理由：只有同一变更在两种结构上各做一次，读数才可比；纯规则变更两侧都只改判断，已在本次两轮冷读中证实无差异（各 2 文件、0 调用方），所以代表性变更必须同时压到判断、取数（读策略）与文本；判据用 `benefit-comparison.md` 的决策表（各维 ≤ 改前；全等记「不差于、无增益」；至少一项严格更好记「更好」；任一项更差则保留旧结构）。
- **输入**：任务 1 交付提交与基线 `07b2edcf`；本包 `benefit-comparison.md` 的改前冷读原答；两侧实验测试源；生产者＝本卡实施者，执行 owner＝本卡实施者，时点＝任务 1 完成后。
- **文件 / 符号**：symbol：只在两个临时工作树里写 `tests/contract/capture-settlement-sha.test.mjs` 与变更 D（`runtime/interface/output-reuse.mjs` 或 `src/capture-settlement/domain/reuse-rule.mjs` 的合同与分类器、`runtime/interface/run-command.mjs` 回执的 `output_sha256`、改前侧另加 `tools/cli/stage-runtime.mjs:1181-1193` 读流程、改后侧加 `src/capture-settlement/usecases/settle-capture-output.mjs` 读策略）；交付件全落 `quality/evidence/build-code/P1/acceptance/AC-MOD-003/`：`before/` 与 `after/` 各放 `capture-settlement-sha.test.mjs` 副本、`red.output`、`green.output`、`{before,after}.patch`、`{before,after}.stat.output`；上级放 `benefit-comparison.md`、`reviewer-answer.md`、`judge.md`；两侧都要记生产文件数与改动符号数；符号：`output_sha256`、`classifyCaptureOutput`、`readBytes`。
- **动作**：按「怎么做」顺序；每侧先 RED 后 GREEN；实验完 `git worktree remove --force` 两侧并 `git worktree list` 复核；主工作树 `git status --short` 前后一致（除本卡的证据文件不在工作树）。
- **使用场景**：`p1-benefit-reviewer`｜任务 2 收口前｜`quality/evidence/spec-maker/P1-capture/benefit-comparison.md` 的两侧读数与两份补丁｜判「不差于改前」并给结论｜不改产品代码、不改判据。
- **输出 / 失败**：`benefit-comparison.md` 两侧表＋结论（继续/回退）；失败＝任一项更差、非同一变更、仍需 CLI 夹具、维护者答不出首改文件或符号。
- **边界 / 禁止改动**：主工作树产品文件、任务根既有文件、P2–P5 文件、`spec.md`／`index.md`／`decision-log.md`；临时工作树必须删净。
- **依赖**：T001（三层与兼容桶落地后才能做改后侧）。
- **测试层级 / 技能**：contract（实验，两侧各一）；主测试技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：两侧临时 git 工作树；改前侧另需真实 CLI 夹具（沿用 `makeFixture`）证明新文本；改后侧用假 ports 证明同一文本；临时工作树用完删除，删除失败只上报不掩盖业务失败。
- **RED/GREEN 门禁命令**：`node --test tests/contract/capture-settlement-sha.test.mjs`（cwd＝各实验工作树，两条记录分别落 `before`/`after`）
- **预期退出码**：RED nonzero; GREEN 0；RED 由 `ORACLE-MOD-003` 具名断言产生（两侧都有 sha 仍按字节判／sha 分支仍读 fresh 字节），不是 setup 失败。
- **RED 目标失败**：ORACLE-MOD-003 断言「两侧都有 `output_sha256` 时按 sha 判同字节、旧回执缺该字段回退字节、sha 可用且候选 output 缺失时不给 `ENOENT` 类文本」；实现前该断言失败。
- **GREEN 判定器**：ORACLE-MOD-003；两侧同断言通过，且改后侧不读文件系统即可证明该分支；断言位置=人读协议＋判者 `p1-benefit-reviewer`，实验断言在 `quality/evidence/build-code/P1/acceptance/AC-MOD-003/before/capture-settlement-sha.test.mjs` 与 `after/` 同名副本（可 grep）；反向行为：把改后调用方数改成不小于改前必须被判者拒。
- **证据**：`quality/evidence/build-code/P1/acceptance/AC-MOD-003/`（两侧 RED/GREEN、补丁与 `--stat`、测试副本、两轮原答、判者结论）。
- **覆盖上限**：只证这一条变更的可维护性读数；不证长期维护成本、不证其它类型变更、不证性能。
- **停止 / 恢复**：读数更差→停并回主会话；实验工作树删不掉→记 `incomplete` 与 owner，不冒充删除；主工作树出现意外改动→停并保留原样。
- **完成**：前置（不作完成条件）：两侧 RED/GREEN 与补丁 `--stat` 留档，工作树已清理。完成条件（只写效果）：判者按协议给出「改后不差于改前」或「更差、保留旧结构」的明确结论，并能复算两侧读数；未知部分（长期成本）具名保留。

## 这一 Phase 怎么验收？

### 验收 1：AC-MOD-001 三层与依赖可机器判、装配唯一、纯查询未迁

- **怎么验**：未参与实现的独立测试子代理，在本 Phase 开发完成后，于工作树根先跑现有判据 `node --test tests/contract/clean-architecture-contract.test.mjs`（现在可跑），再跑 `node --test tests/contract/clean-architecture-capture-layers.test.mjs` 与 `node --test tests/contract/clean-architecture-capture-usecase.test.mjs`，逐个打开副本、假端口调用序列与不变量负例的失败输出；后者是 T001 要创建的目标文件（现在 0 命中，由 T001 创建；补不上时停在 T001 不交；例外授权人＝P1 审查者）。
- **测试数据从哪来**：`src/capture-settlement/**` 与 `runtime/interface/capture-settlement-receipts.mjs` 的当前字节；`runtime/task/task-store.mjs` 的 `readTaskFacts`（纯查询正例）；临时副本由测试用 `mkdtempSync` 生成。
- **怎样算通过**：`node --test tests/contract/clean-architecture-capture-layers.test.mjs tests/contract/clean-architecture-capture-usecase.test.mjs` 退出 0；反例各自非零并打印 `文件:行` 或缺件路径；假端口序列显示「先判后写」，成功发布恰一次（复用写旧 ref、不复用写本次 ref），复用分支重校验抛错时序列为「复用尝试失败→本次提交成功」且回执不含旧 ref；无结算的两种运行（无 refs、采集错误）不调用写端口且仍产出回执、无 `output_disposition`；`src/**` 对 `runtime/`、`tools/`、`node:` 零边；`readTaskFacts` 仍单层；P2 文档写主按本卡符号清单能打开五个符号。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-MOD-001/`（`gate.output`、`green.output`、六个 `negative-*.output`、`usecase.output`）。
- **谁判**：未参与实现与写卡的独立子代理，判「这份证据能否证明三层与依赖成立」，不判格式。
- **什么条件停手**：任一层越界未被点名、装配第二处、纯查询被搬、写回次数/顺序不对、写实现放松不变量；失败回本卡实施者修，修后只复验该条；同一原因两次失败停并报主会话。
- 证明哪几条需求：R-12、R-15、CARD-18。
- 下游角色：`p2-doc-writer`（同父兄弟，与实施者不同上下文）｜T001 交付后按符号清单回填模块文档「计划住所」三行并跑漂移检查，结果落 `specs/modules/capture-settlement.md` 与 P2 证据目录。
- 判据时点：T001 完成、独立审查后判，早于 P2 开工。
- 现场来源：本阶段 T001 步骤产生「三层文件与两个新测试」这一现场。
- 陌生人首步回放与钉 sha：本卡第 9 步派 `p1-stranger`（首跑，卡在动作顺序，原答 `08-stranger-replay/answer.md`）与 `p1-stranger2`（改卡后复跑，原答 `answer-2.md`、判定 `judgement.md`），只读本卡与 `spec-delta-P1.md`，答「先写测试还是先建文件、首跑命令与期望、卡在哪一句」；回放时对 `src/capture-settlement/domain/reuse-rule.mjs`、`src/capture-settlement/ports/capture-settlement-port.mjs`、`src/capture-settlement/usecases/settle-capture-output.mjs`、`runtime/interface/capture-settlement-receipts.mjs` 逐个 `shasum -a 256`，交付时再算一次并要求逐文件相等（原件落 `AC-MOD-001/`）。

### 验收 2：AC-MOD-002 旧路径、旧四符号、旧行为与旧退出码不变

- **怎么验**：独立测试子代理在开发完成后跑 `node --test tests/contract/clean-architecture-contract.test.mjs`（现在可跑，作为旧行为基线），再跑 `node --test tests/contract/clean-architecture-capture-compat.test.mjs`（T001 创建的目标文件，现在 0 命中；补不上时停在 T001 不交；例外授权人＝P1 审查者），四个既有套件里 `stage-evidence-contract` 与 `narrow-tool-run-command` 用 vitest，最后跑一次真实 `verify --action=execute` 三情形（正常、复用、错配）并逐字段比对回执。
- **测试数据从哪来**：`runtime/interface/output-reuse.mjs` 兼容桶当前字节；`tests/contract/stage-evidence-contract.test.mjs:70-238` 的既有夹具；真实 CLI 一条 `node -e` 命令与 `receipt_ref`／`output_ref` 回填。
- **怎样算通过**：兼容桶恰导出四符号且 `===` domain 同名导出；`run-command.mjs:10` 仍从旧路径 import；四个套件全绿（19／5／6／6）且断言未被放宽；`narrow-tool-run-command` 全绿（发布与中断子链）；生产装配正例：`stage-runtime` 的 resolver 收写端口、用例用它发布；不调写端口的旧 resolver 仍按原路径发布（兼容边正例，既有 `evidence-manifest` 与 `rules` 夹具）；**「谁写了回执」负控**：把 `captureCommand` 的兜底发布短路成「未收到已发布标记就抛 `SETTLEMENT_NOT_PUBLISHED`」，真实 CLI 两跑与三情形仍成功（证明回执确实由用例经端口写出）；同一运行的回执把两个时间戳归一化后逐字节与基线原件一致；`architecture.md` 与 `contract.md` 的指代句改完后，独立读者 `p1-doc-reader` 按三处句子能打开新路径；真实三情形给出 `reused: <ref> (same bytes)`、`deduplication: unknown (candidate receipt/ref mismatch)`、`deduplication: unknown (different invocation outcome)`，退出码与原基线一致。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-MOD-002/`（`compat.output`、四个套件与 `narrow-tool-run-command` 输出、CLI 三情形 stdout/stderr 与 `receipt_ref`、`baseline-receipt.json` 与归一化对照、装配正负例分布、兜底短路负控原件、四不变量逐条负例、SIGINT/SIGTERM 与发布抛错原件、文档读回原答）。
- **未测（具名限制，owner P1 实施者）**：两份 sha 相等且候选 output 已删的 equal-sha 缺候选分支未覆盖；已测路径的退出码/文本不变，不把「所有分支」写成已证。
- **谁判**：未参与实现的独立子代理。
- **什么条件停手**：任一旧断言靠放宽才绿、删导出仍绿、文本变化无红、生产装配断开仍绿、兜底短路后仍绿、中断/发布失败与基线不等、文档指代句未改；回本卡实施者，必要时回主会话。
- 证明哪几条需求：R-21、CARD-18。
- 下游角色：真实调用方 `runtime/interface/run-command.mjs`（既有生产消费者，不是本卡写者）｜它仍从旧路径 import 且测试断言该 import 在场，证明旧入口对真实调用方可用。
- 判据时点：T001 完成、独立审查后判。
- 现场来源：本阶段 T001 步骤产生「兼容桶与迁移后的三个既有测试全绿」这一现场。
- 陌生人首步回放：同 `08-stranger-replay/answer.md`（同一条卡的首步；本验收不重复派第二次，回放覆盖首建兼容桶与首跑兼容测试）。

### 验收 3：AC-MOD-003 收益对照不差于改前（含读策略），整链段负例红

- **怎么验**：判者 `p1-benefit-reviewer`（未参与实现与写卡）在任务 2 收口前，读 `quality/evidence/spec-maker/P1-capture/benefit-comparison.md` 的两侧读数与五问，再用 `git apply --stat` 复核两份补丁、读两侧 RED/GREEN 原件与两轮维护者原答，按该文件决策表给结论；独立测试子代理跑 `node --test tests/contract/clean-architecture-contract.test.mjs`（现在可跑）与 `node --test tests/contract/clean-architecture-capture-usecase.test.mjs`（含 `ORACLE-MOD-003` 反纯转发断言；T001 创建，现在 0 命中；补不上时停在 T001 不交；例外授权人＝P1 审查者），再跑「移走 domain 模块」的整链段负例。
- **测试数据从哪来**：`quality/evidence/spec-maker/P1-capture/benefit/{before,after}.patch` 与 `benefit-comparison.md`；两份五问原答；移走 domain 的隔离副本。
- **怎样算通过**：两侧同一变更；两侧都记生产文件数、改动符号数、必须改代码的调用方数；按决策表各维改后 ≤ 改前即通过（全部相等记「不差于、无增益」也通过并如实记录；预期至少一项更好：调用方 1→0、`fixture_required=false`）；usecase 测试含三处规则标记且反纯转发断言在场；维护者能指首改文件与符号；移走 domain 后 gate 非零并点名缺件；上游未到的段有 owner 与最晚点且未被写成已通过。
- **证据是哪一份**：`quality/evidence/build-code/P1/acceptance/AC-MOD-003/`（补丁与 `--stat`、两侧 RED/GREEN、两轮原答、判者结论、整链段负例输出）。
- **谁判**：`p1-benefit-reviewer` 判收益结论；独立测试子代理判整链段负例。
- **什么条件停手**：任一维度读数更差、或维护者答不出首改文件/符号→停，按决策表把「保留旧结构」的建议交主会话，AC-MOD-001 记「不适用（未实施）」；不得改判据求绿。
- 证明哪几条需求：用户 L28、R-15、CARD-23。
- 下游角色：主会话与用户（用户本人裁决「是否继续推广三层」；本验收只给读数与建议，不替用户决定）。
- 判据时点：任务 2 完成、P1 收口前；不晚于主会话决定是否推进 P3。
- 现场来源：本阶段任务 2 产生两侧实验补丁与读数这一现场。
- 陌生人首步回放：任务 2 的「首步」是开两个实验工作树并写同一实验测试；由 `p1-benefit-reviewer` 只读 `benefit-comparison.md` 复述该首步与判据（原答落 `AC-MOD-003/reviewer-answer.md`）。

## 派发预算

- **各次派发做什么**：①写卡前调研（本次已做，含两次冷读与基线跑）；②T001 实施一次；③T001 完成后独立测试一次（AC-MOD-001/002）；④T002 实验两侧各一次实现；⑤T002 收口判者一次；⑥P1 审查一次；⑦陌生人回放一次。
- **哪一段与谁并行**：不并行。T001 与 T002 串行：改后侧实验必须等 T001 提交；改前侧虽只动临时工作树的基线提交、与 T001 写集互斥，但同一份读数要与改后侧同一版实验测试对照，提前跑会把两侧测试写成两版。
- **超过预算写理由**：本卡按「一个实施 + 一次独立测试 + 一次实验 + 一次判者 + 一次审查 + 一次回放」派；若需第二次实施，写清为什么第一次失败与谁批准。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制，本卡不另设上限。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`src/capture-settlement/domain/reuse-rule.mjs`、`src/capture-settlement/ports/capture-settlement-port.mjs`、`src/capture-settlement/usecases/settle-capture-output.mjs`、`runtime/interface/capture-settlement-receipts.mjs`、`runtime/interface/output-reuse.mjs`、`runtime/interface/run-command.mjs`、`tools/cli/stage-runtime.mjs`、`tests/contract/clean-architecture-capture-layers.test.mjs`、`tests/contract/clean-architecture-capture-usecase.test.mjs`、`tests/contract/clean-architecture-capture-compat.test.mjs`、`tests/contract/clean-architecture-contract.test.mjs`、`tests/contract/clean-architecture-sample.node-test.mjs`、`tests/contract/clean-architecture-rules.test.mjs`、`docs/architecture/move-map.json`、`specs/backend/architecture.md`、`specs/api/contract.md`
- **依赖**：none
- **消费者**：开发者、P2/P3/P4
- **gate_cmd**：`node --test tests/contract/clean-architecture-capture-layers.test.mjs`（单文件；现在该文件 0 命中、命令非零，T001 创建后转 0；七文件全量命令写在 Done，不作为 gate）
- **oracle**：ORACLE-MOD-001（层与依赖）；配对标签 ORACLE-MOD-002（旧路径兼容与旧行为）与 ORACLE-MOD-003（收益对照）；断言位置=`tests/contract/clean-architecture-capture-layers.test.mjs`、`tests/contract/clean-architecture-capture-compat.test.mjs`、人读协议＋判者 `p1-benefit-reviewer`；三个标签各自按本卡「RED 目标失败／GREEN 判定器」声明的位置 grep 得到（现在 0 命中，由 T001／T002 同批写入断言；补不上时停在对应任务不交；例外授权人＝P1 审查者）。
- **evidence_path**：planned: `quality/evidence/build-code/P1/acceptance/index.json`（三个 AC 子目录：AC-MOD-001、AC-MOD-002、AC-MOD-003；索引与原件在 build-code 执行时生成）
- **STOP**：旧套件红、合同两份、装配第二处、收益更差即停；回本卡实施者定位，必要时回主会话；不得放宽断言求绿。
- **覆盖 AC**：AC-MOD-001、AC-MOD-002、AC-MOD-003
- **Done**：前置（不作完成条件）：gate 命令与四个旧套件真实输出留档，cwd 与退出码齐。完成条件（只写效果）：AC-MOD-001 的层/依赖/装配/纯查询由独立测试判过；AC-MOD-002 的旧路径、旧四符号、旧行为与旧退出码由独立测试判过且旧断言未放宽；AC-MOD-003 的判者结论与两份补丁可复算；P2 文档写主已能打开五个新符号。未执行项记 `incomplete` 并写判定者、协议与证据落点；不写「基本完成」。

## 补充材料

- 收益对照的两侧读数与两轮维护者原答：任务根 `quality/evidence/spec-maker/P1-capture/benefit-comparison.md`。
- 改前基线原件（四个套件）：任务根 `quality/evidence/spec-maker/P1-capture/baseline/`。
- 规格增量与反例：任务根 `quality/evidence/spec-maker/P1-capture/spec-delta-P1.md`。
- P2 已用「计划住所」两列写好的模块文档：`specs/modules/capture-settlement.md`（并行写主，P1 交付后由其回填；本卡不写该文件）。

## 机器验收槽（实施证据）

- **AC-MOD-001**：pass（实施证据 `quality/evidence/build-code/P1/acceptance/AC-MOD-001/independent-verdict.md`）
- **AC-MOD-002**：pass（实施证据 `quality/evidence/build-code/P1/acceptance/AC-MOD-002/negative-controls.md`）
- **AC-MOD-003**：pass（实施证据 `quality/evidence/build-code/P1/acceptance/AC-MOD-003/judge.md`）
