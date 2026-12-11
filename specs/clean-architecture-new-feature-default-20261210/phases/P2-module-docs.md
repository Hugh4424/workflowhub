# Phase P2 — 模块文档、索引与六场景都能被真实走通并被漂移检查守住

本文件写给本 Phase 的实施者、独立审查者与 P3 的新功能作者；读完要能找到本 Phase 的改动、依据、可重放判据与例外风险。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 全局产品契约与全局实现设计归 `spec.md`，本文件只写本 Phase 增量，不复制、不改写。

## 为什么现在做，依据是什么？

模块知识现在散在三处：`AGENTS.md` 的六行核心模块表、归档示范卡和代码本身；`AGENTS.md`/`GLOSSARY.md` 的模块指针还是断的（指向 `specs/clean-architecture-core-usage-20261210/modules/`，实际在 `specs/archive/` 下）。新功能作者查不到「这个模块的规则、入口、用例、合同分别住哪」，审查者也无法判断文档是不是过期。P1 把捕获输出复用链落成三层后，正好需要一张能被查、能被检查的模块文档来接住它。

- **结果**：`specs/modules/` 有一张总索引与一张真实模块文档（捕获输出复用）；四样各指到代码；一句业务词能走到模块再走到规则、合同、代码、测试；六个使用场景各有一次真实走法；代码或行为变了而文档没跟上时，一条现成检查变红。
- **非目标**：不改 `runtime/`、`tools/` 的运行时行为（三层迁移归 P1）；不给其它模块补文档、不做旧模块迁移（归 T005）；不改 `spec.md`、`phases/index.md`、`decision-log.md`（主会话单写主）；不新增公共命令或第二套审查轮。
- **与其它 Phase 的区别**：P1 交三层代码与合同；本 Phase 只交「文档＋索引＋六场景证据＋漂移检查」，不碰 P1 的代码写集；P3 从本 Phase 的文档取四样，不从本卡复制。
- **依据**：
  - 用户范围与文档写法：`quality/evidence/decision-log-refs/talk/2026-12-10-t004-scope-a-5packages.md` 的 S-07（四样指代码、不抄正文；`specs/modules` 每模块一份 + 总索引）。
  - 六场景加强：`quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:55`（§9）。
  - 合同消费与漂移：同件 `:94`（§16）。
  - 外部证据：`quality/evidence/research/2026-12-10-module-folder-and-docs-research.md:220`（官方模块文档不含业务规则）、`:258`（规则即代码命名对象）、`:416`（单文件冲突实测）、`:313`（生成式覆盖不到业务规则）。
  - 本包规格增量：`quality/evidence/spec-maker/P2-docs/spec-delta-P2.md` 的 FR-DOC-001..003 与 AC-DOC-001..003。

## 本 Phase 服务哪些需求与意图？

需求原句与意图翻译逐字取自需求全集与意图正本；`decision-log.md` 目前仍是旧三包结构，没有 v6 的包 2 行，本表按需求全集行号回指，差异记在 `quality/evidence/spec-maker/P2-docs/11-reconcile.md`（owner 主会话）。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包2-1（R-16） | 每个项目 AGENTS.md 沉淀整洁架构规范；每模块领域知识进 GLOSSARY 并能关联到规则/接口/用例。 | `quality/evidence/requirements/2026-12-10-full-requirement-inventory-v2.md:25`；`decision-log.md#p2`（待并入） | 模块知识要有固定位置、能查、能更新、能发现过期。 | 新功能作者｜开工查模块时｜`specs/modules/index.md`｜拿到四样指针并能打开｜不改运行时 | 任务 3 的回填与验收 1 的四样回读 |
| 包2-2（R-20） | 六场景：新功能调研、前期测试、依赖查询、组件使用/更新、行为验证；从业务问题定位模块/接口/用例。 | 同件 `:29`；`decision-log.md#p2`（待并入） | 从一句业务问题能查到模块并正确使用；六条都要能走，不能三项代表六项。 | 新功能作者｜任选一个场景时｜`specs/modules/capture-settlement.md`｜拿到输入、操作与可观察结果｜不改文档正文 | 任务 1 的六份场景证据＋验收 2 的索引走查 |
| 包2-3（R-21） | 每个模块唯一合同：身份、形状、语义、异常、状态；调用方和测试直接引用。 | 同件 `:30`；`decision-log.md#p2`（待并入） | 每模块一个合同正本，改字段知道影响谁；文档只放指针不复制。 | 审查者｜核合同是否唯一时｜`CAPTURE_SETTLEMENT_CONTRACT` 正本｜看到调用方与测试同引一个符号｜不重写合同 | 任务 2 的单锚检查＋验收 3 的漂移负控 |
| 包2-4（CARD-09/15/21） | AGENTS/GLOSSARY/受影响测试同步；六场景与已验证路径，缺件回写主；六场景输入合同七样与路径基线。 | `quality/evidence/breakdown/2026-12-10-t004/00c-all-requirements.md` 的 CARD-09、CARD-15、CARD-21 行 | 规范指针、业务词与唯一合同能读回；六场景有真实输入和路径。 | 审查者｜检查包收口时｜`AGENTS.md`、`GLOSSARY.md`、任务库证据｜看到指针可打开、六场景有原件｜不改归档 | 任务 1（证据）＋任务 3（回填）＋验收 2（指针） |

- 不承接的行：无。旧模块迁移（需求 14）与测试/回归/复用（需求 17）明确归 T005 与后续任务，不在本表。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句业务词能查到模块文档并拿到四样指针；六个使用场景各有一次真实走法；改了 `classifyCaptureOutput` 的判定而文档没跟上时，`node --test tests/contract/module-docs-contract.test.mjs` 变红并点名漂移的锚。对应原问题/FR：FR-DOC-001..003。
- **非目标**：不做三层迁移、不为其它模块建文档、不新建生成器、不改合同五要素。绕行：无。
- **改动前**：设计侧已先落两份文档草稿（`specs/modules/index.md`、`specs/modules/capture-settlement.md`）与一条基础漂移检查；AGENTS/GLOSSARY 的旧模块指针仍是断链；六场景证据、两条坏输入负控与 P1 交付后的真实锚回填都还没有。
- **改动后**：`specs/modules/index.md` 与 `specs/modules/capture-settlement.md` 可打开；四样各指到真实符号或标「计划」并带 owner 与回填点；漂移检查有五段锚指纹与三条 oracle；六场景证据落在任务库。
- **与相邻 Phase 的边界**：上游 P1 交三层代码与合同；本 Phase 只读它们并写文档/索引/证据；下游 P3 从本 Phase 文档取四样，不从本卡复制。
- **主要风险**：锚指纹的切片范围过宽（改注释也红，最后被关掉）或过窄（改判断不红）。若因此返工，替代走法是把锚缩到「合同对象＋分类器」两个锚，其余锚降为审查项；现在不选它的代价是：覆盖会漏掉用例与写保护两处，漂移发现更晚。
- **下一步**：P3 的新功能材料准备从 `specs/modules/index.md` 查模块、从模块文档取四样；P3 不重复本 Phase 的文档和义务。
- **动手前必读**：`specs/modules/capture-settlement.md`、`specs/modules/index.md`、`tests/contract/module-docs-contract.test.mjs`、`specs/api/contract.md` 的「捕获输出复用合同的正本」、`specs/backend/architecture.md:15`。
- **未决事实**：P1 三层迁移后的最终路径与符号名未定（owner P1，回填点＝P1 交付后任务 3）；本 Phase 的四个「计划住所」按 v6 §1 的包级目录写，具体文件名等 P1 卡。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/evidence/spec-maker/P2-docs/p2-readiness-head.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/evidence/spec-maker/P2-docs/p2-readiness-node.output` | 机器 | 计划负责人 |
| `node --test tests/contract/module-docs-contract.test.mjs` | 0 | `quality/evidence/spec-maker/P2-docs/p2-readiness-drift-test.output` | 人（计划负责人复核） | 计划负责人 |
| 人工核对：模块文档的四个锚与 `specs/api/contract.md` 指向同一合同符号 | 四处一致，无第二份合同 | `quality/evidence/spec-maker/P2-docs/p2-readiness-module-doc-sha.output` | 人 | 模块文档 owner |
| 人工核对：P1 是否已交付三层代码 | 已交付才开工任务 3；未交付则任务 3 记 `incomplete` 并保留 owner | `quality/evidence/spec-maker/P2-docs/02-intake.md` 的供件表 | 人 | P1 owner / 主会话 |

## 执行者的读序与回读者的首读

- 执行者读序：`specs/modules/index.md` → `specs/modules/capture-settlement.md` → `tests/contract/module-docs-contract.test.mjs`；首改路径按任务表（任务 2 先改测试，任务 1 只写证据，任务 3 改文档与索引一行）。
- 回读者的首读符号是 `classifyCaptureOutput`（验收 1 用它判文档可读），与执行者首读文件不是同一处；两处分开读，不互相替代。

## 这一 Phase 给谁用，什么时候用？

> `p3-new-feature-author`｜P3 开工前查模块材料时｜`specs/modules/index.md` 与 `specs/modules/capture-settlement.md`｜拿到四样指针、六场景走法与一条可跑测试命令｜不改本档正文、不重写合同

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `specs/modules/index.md` | 核四列结构与旧模块状态；任务 1 场景一的真实输入 | 开工前 |
| `specs/modules/capture-settlement.md` | 核四样指针、六场景、锚指纹与更新触发 | 开工前 |
| `tests/contract/module-docs-contract.test.mjs` | 任务 2 收紧负控的落点；三条 oracle 的断言位置 | 写任务 2 前 |
| `specs/api/contract.md` 的「捕获输出复用合同的正本」 | 核合同单锚与冲突判法，不复制字段 | 任务 2 前 |
| `specs/backend/architecture.md:15` | 核捕获输出复用样板链的四样行位 | 任务 2 前 |
| `quality/evidence/spec-maker/P2-docs/spec-delta-P2.md` | 本 Phase 承接的 FR/AC 与反例清单 | 开工前 |
| `quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md:55` | 六场景五件与条件交付口径 | 写任务 1 前 |
| `phases/P1-capture-settlement.md` 的「下一消费者拿什么继续」（P1 交付后才有） | 任务 3 按 P1 交付的真实路径回填四个锚 | 任务 3 前 |

## 每个文件由谁改，先做什么？

- **新增**：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/` 下六份场景证据（任务 1）；`quality/evidence/spec-maker/P2-docs/acceptance/` 下的红/绿与回读证据（任务 1、2、3）。
- **修改**：`tests/contract/module-docs-contract.test.mjs`（任务 2 收紧两条负控）；`specs/modules/capture-settlement.md` 的四个锚与状态（任务 3，P1 交付后）。
- **禁止改动**：`runtime/**`、`tools/**`、`src/**`（P1 写集）；`spec.md`、`phases/index.md`、`decision-log.md`（主会话单写主）；`specs/archive/**`（只读）；其它模块文档（不在本包范围）。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `tests/contract/module-docs-contract.test.mjs` | 加「索引第五列必须拒」「删四样小节必须拒」两条负控；不得放宽既有三条 oracle 的判定强度（任务 3 只允许把「状态：计划」断言按回填翻成「状态不得为计划」，同批在卡内声明） | 本 Phase 开发 | 审查者、CI、P3 | 现有三条 oracle 的断言位置 |
| `specs/modules/capture-settlement.md` 的「测试」第 4 行与「场景五」命令 | 从 `npx --no-install vitest run …` 改成 `node --test tests/contract/module-docs-contract.test.mjs`（该测试是 node:test 文件，vitest 收它必红） | 本 Phase 开发 | 六场景证据、P3 | 任务 2 同批；改后重跑一次 gate |
| `specs/modules/capture-settlement.md` | 任务 3 把四个「计划住所」改成真实路径、状态改「已标准化」、重算五段锚指纹 | 本 Phase 开发 | P3、审查者 | P1 交付的三层路径与符号 |
| `specs/modules/index.md` | 任务 3 只改本模块行的状态（迁移中 → 已标准化） | 本 Phase 开发 | P3、审查者 | P1 交付与模块文档回填 |
| `AGENTS.md`、`GLOSSARY.md` 的模块指针与两条术语 | 设计侧已落；本 Phase 只回读确认可打开，不改其它行 | 设计侧实例 `p2-converge`；确认由本 Phase 开发 | 新功能作者、审查者 | 索引路径 `specs/modules/index.md` |
| `quality/evidence/spec-maker/P2-docs/**` | 六场景、红绿、回读证据 | 本 Phase 开发 | 本 Phase 验收者、主会话 | 六条真实命令与模块文档 |
| `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-00*/judge.md`、`readback.md`、`mutation.md`、`replay.md` | 独立判者与独立测试者的原答与判定 | 各验收子代理（不是开发） | 主会话、审查者 | 验收 1–3 的真实回放 |

- **读集**：本表「开始前读什么？」全部条目；任务 1 额外读模块文档的「六场景怎么用」与「测试」两节。
- **定序写主**：`specs/modules/capture-settlement.md` 只有本 Phase 开发一个 writer；P1 交付前不动四个锚（避免与 P1 抢改同一内容）。`tests/contract/module-docs-contract.test.mjs` 在本 Phase 内也是单 writer，审查只读。
- **接口符号清单**：只读 `classifyCaptureOutput`、`isSameInvocation`、`isSameBytes`、`CAPTURE_SETTLEMENT_CONTRACT`、`captureOutputSettlement`；本 Phase 不新增导出符号。
- **合并责任**：本 Phase 产出直接提交；与 P1 的边界是「P1 交代码、本 Phase 交文档」，无共享文件。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

| 目标 | 任务 | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 六场景各走一遍且五件齐 | 任务 1 | GREEN | `node --test tests/contract/module-docs-contract.test.mjs` 与 `0` | `ORACLE-DOC-003` 与 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/` |
| 索引第五列或删四样小节必须被拒 | 任务 2 | RED | 同一条命令与 `nonzero`（把索引副本换成五列版、把文档副本删掉「业务规则」小节后跑） | `ORACLE-DOC-002`、`ORACLE-DOC-001` 与 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-002/` |
| 同两条坏输入被拒、正常文档仍绿 | 任务 2 | GREEN | 同一条命令与 `0` | 同两条 oracle 与同一证据目录 |
| 计划锚回填后四样全部真实存在 | 任务 3 | RED | 同一条命令与非零（P1 未交付时强行改「已标准化」） | `ORACLE-DOC-001` 与 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/` |
| 回填完成、状态转已标准化 | 任务 3 | GREEN | 同一条命令与 `0` | `ORACLE-DOC-001`、`ORACLE-DOC-003` 与同一证据目录 |

- **覆盖上限**：本 Phase 证据不证明 P3 消费后的实际效果，也不证明旧模块迁移；只证「本模块文档与索引能被真实走通、漂移会红」。另有三条机器管不到的：①把 `ORACLE-DOC-*` 的断言整段删掉后测试仍绿，防删只能靠任务 2 的两条坏输入负控、审查项与独立回读；②符号搬家但字节不变时锚指纹仍绿，文档里写死的行号会失效，只能靠任务 3 与独立回读核行号；③场景六的 `input.json` 与所跑用例的 fixture 同形但不被直接读取，消费关系由观察者比对，不由命令证明。
- **显式不覆盖**：不覆盖其它模块文档、不覆盖生成式方案、不覆盖运行时行为本身（归 P1 与既有测试）。
- **失败了怎么办**：锚指纹过宽或过窄时，先保留红原件，再按「主要风险」的替代走法缩锚；缩锚要同批改文档、测试与 spec 增量，不许只改测试让它绿。

- **风险**：锚指纹的切片标记被别的改动顺手改掉（例如有人重命名 `captureOutputSettlement` 后忘了改 `止` 正则）。
- **影响**：漂移检查从「必红」变成「静默跳过」（`sliceByMarkers` 返回 `null` 时当前实现计入 drift，够用；但若有人把 `null` 当通过，检查失效）。
- **缓解**：负控里包含「匹配不到起止标记」的分支；审查者按 `tests/contract/module-docs-contract.test.mjs` 的 `checkFingerprints` 逐行核。
- **回滚**：只撤本 Phase 对 `tests/contract/module-docs-contract.test.mjs` 与 `specs/modules/capture-settlement.md` 的 hunk，保留 P1 交付与其它改动；基准 `07b2edcfb0b21eb8c5bdf762a2786d8596606765`；回滚须在 10 分钟内完成（估计，含重跑一条命令）；无不可逆步骤。
- **持久状态恢复五问**：不适用 —— 本 Phase 不写库、不迁移数据、不发外部通知；只改仓库内 `.md` 与 `.mjs`，新增与修改均可逆。
- **补救与交接**：锚指纹失效由模块文档 owner 修；承接人＝本 Phase 开发实例名；截止＝本 Phase 收口前。
- **触发条件**：`node --test tests/contract/module-docs-contract.test.mjs` 出现「起止正则匹配不到」或「切片已变」而文档未同步时执行回滚或补文档。
- **预演失败**：①任务 1 执行者在把六场景写完前就看到 `ORACLE-DOC-003` 绿，误以为场景已覆盖——信号是证据目录只有 3 个场景子目录；②任务 2 执行者改坏索引负控后重跑仍绿——信号是坏输入副本与正常文档得到同一退出码；③任务 3 在 P1 未交付时回填——信号是 `ORACLE-DOC-001` 报「符号不存在」。

## 下一消费者拿什么继续？

- **下游**：P3 的新功能作者从 `specs/modules/index.md` 查模块、从 `specs/modules/capture-settlement.md` 取四样与测试命令；残余/未闭环：P1 计划锚（owner P1，任务 3 回填）、旧模块迁移（owner T005）、其它模块文档（后续任务）。
- 本 Phase 交出后，P3 不重新定义模块文档格式，也不复制四样正文。

## 每张任务卡怎么写？

### 任务 1：六个使用场景各留下一次真实走法与一条失败反例

为什么做：现在「模块文档能用」只是说法，没有一次真实走法证明；六场景里只要有一条没人真走过，就无法判断文档到底是能查还是只是写好了。
谁在什么时候用：`p2-acceptance-reader`｜P2 开发完成后｜`specs/modules/capture-settlement.md` 与 `specs/modules/index.md`｜看到六份场景证据各含输入、操作、结果、反例、观察者｜不改文档正文。
交付什么：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/` 下六份场景证据（新功能调研、前期测试、依赖查询、组件使用、组件更新、行为验证），每份五件齐；失败信号是任一场景只能写成结论、拿不出命令与输出。
不做什么：不改文档正文、不改测试、不写运行时行为；不用「三个场景通过」代表六个场景。
前置：`specs/modules/` 两份文档已可打开；六条命令见模块文档「六场景怎么用」。
怎么做：按模块文档「六场景怎么用」逐条执行命令，把输入、操作、可观察结果、失败反例、观察者逐项落盘；反例要真跑一次（例如索引里没有的业务词、错配的 `receipt_ref`），并记录真实输出。
怎么验收：本任务独立验收 AC-DOC-003 的场景面：六份证据齐、每份五件、反例有真实输出；`node --test tests/contract/module-docs-contract.test.mjs` 退出 0。
证据：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/` 六份；本任务不证明漂移检查是否有效（那是任务 2）。
下游（含何时停）：交给验收 3 的独立测试者；若某场景真实入口客观不可用，写具名 owner、最晚承接点（本 Phase 收口前）与用户范围确认，记未覆盖，不拿替代物冒充。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: 六场景使用（R-20）与六场景输入合同（CARD-15、CARD-21）；FR-DOC-002、FR-DOC-003；AC-DOC-003。
- **输入**: G-2 文档：无新增运行行为；六条场景命令与两份文档字节；无上游 Task 产出依赖（`none`，本任务自己产生证据）。
- **文件 / 符号**: `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/new-feature-research.md`、`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/early-testing.md`、`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/dependency-query.md`、`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/component-use.md`、`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/component-update.md`、`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/behavior-verification.md`；符号=N/A — 只写 Markdown 证据，无代码符号；只读 `specs/modules/capture-settlement.md` 与 `specs/modules/index.md`。
- **动作**: 开发范围＝六份场景证据 Markdown；按模块文档「六场景怎么用」逐条执行命令，把输入、操作、可观察结果、失败反例、观察者逐项落盘；不改仓库内任何文件。
- **使用场景**: `p2-acceptance-reader`｜P2 开发完成后｜`specs/modules/capture-settlement.md` 的「六场景怎么用」｜看到六份证据各五件齐、反例有真实输出｜不改文档正文。
- **输出 / 失败**: 输出六份证据文件；失败信号是某份缺输入或反例、或观察者是通称、或只有结论没有命令输出。
- **边界 / 禁止改动**: 不改 `specs/modules/**`、`tests/**`、`runtime/**`、`tools/**`；不改归档与其它模块文档。
- **依赖**: none
- **测试层级 / 技能**: 文档与运行证据面；不新增测试文件，复用模块文档列出的六条命令；主技能 `skills/backend-testing/SKILL.md` 的执行事实口径。
- **场景 / 夹具或服务**: G-2 文档无新增运行行为；六个正常场景加六条反例（索引无此业务词、只跑单测、0 命中当不存在、复制合同副本、只改代码不改文档、错配 receipt_ref）；不建临时夹具，命令自带真实输入。
- **RED/GREEN 门禁命令**: `node --test tests/contract/module-docs-contract.test.mjs`（既有检查；执行结果未知时保持 unavailable）。
- **预期退出码**: 客观检查预期0（改动后六份证据齐、每份五件全）；不执行RED；替代未执行，结构接纳不等于 GREEN 或阶段完成。
- **RED 目标失败**: ORACLE-DOC-003 断言：六份场景证据各含输入、操作、可观察结果、失败反例与观察者，且观察者具名；改动前读同一批字节时该类断言不成立，缺失项保持可见为未写入。
- **RED 证据**: N/A — 理由：本 Task 是纯文档证据任务，只写 Markdown 证据，无新增运行行为；风险为执行者误把「命令跑过」当作结果已被下游接受并把未跑场景当成已覆盖。客观替代为既有六条场景命令重放与独立逐步文档审查：按模块文档命令重跑，断言六份证据五件齐、反例有真实输出，判定未覆盖场景保持可见且不写通过。
- **GREEN 判定器**: ORACLE-DOC-003 六份场景证据齐、每份五件、观察者有具名角色、反例有真实输出；原失败保持可见。
- **证据**: 计划证据路径 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/`；替代未执行，不能当 GREEN；结构接纳不等于质量成功。
- **覆盖上限**: 不证明 P3 消费后的效果；不证明六场景之外的路径；替代未执行不算通过。
- **停止 / 恢复**: 某场景真实入口客观不可用时停该场景，写具名 owner、最晚承接点与用户范围确认；其余场景继续；不删原失败输出。
- **完成**: 前置（不作完成条件）：既有漂移检查有真实输出。完成条件（只写效果）：六份证据齐、每份五件、反例有真实输出、观察者具名，且证据被验收 3 的独立测试者读回。

### 任务 2：漂移检查同时容纳「计划」与「已标准化」，两条坏输入用整仓副本复现

为什么做：现在 `ORACLE-DOC-001` 只接受「状态：计划」，任务 3 回填后同一条断言必红，任务 3 的 GREEN 按卡不可达；另外两条坏输入断言虽然在场，但对临时目录副本不生效（断言绑定仓库根），照旧口径复现会得到假绿，让人误以为检查有效。
谁在什么时候用：`p2-drift-reviewer`｜P2 开发完成后｜`tests/contract/module-docs-contract.test.mjs` 与两份文档｜看到正常文档与「已标准化」副本都绿、五列索引与删四样小节的副本各自非零并点名｜不改文档正文。
交付什么：同一条检查在计划与已标准化两种合法状态下都绿；两条坏输入在整仓副本上各有一段真实非零输出并点名「索引列数」「四样小节」。
不做什么：不放宽既有三条 oracle 的判定强度、不改文档内容本身（任务 3 做）、不新增检查器或公共命令。
前置：`tests/contract/module-docs-contract.test.mjs` 现有三条 oracle 可跑；两份文档可打开。
怎么做：先把整仓副本里的模块文档改成「已标准化」并删掉计划住所，跑同一条命令，确认现在红（`planned anchors must be marked as planned`，这就是 RED）；再把状态断言改成双态（计划态要求 owner 与回填点，已标准化态要求无计划住所），重跑正常文档绿、标准化副本绿；最后在整仓副本上换五列索引、删「业务规则」小节，各跑一次，应非零并点名。
怎么验收：本任务独立验收 AC-DOC-001、AC-DOC-002 的状态与坏输入面：正常与标准化副本各绿，两条坏副本各非零并点名。
证据：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/` 与 `.../AC-DOC-002/` 的四段输出（两红两绿）；本任务不证明六场景是否走通（任务 1）。
下游（含何时停）：交给验收 1、2 的独立判者；改坏既有断言时停，只撤本任务 hunk，保留失败原件。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: 模块文档状态与四样（R-16、R-21）；合同与漂移（`breakdown-v6.md` §16）；FR-DOC-001、FR-DOC-003；AC-DOC-001、AC-DOC-002。
- **输入**: 现有 `tests/contract/module-docs-contract.test.mjs` 的三条 oracle；两份文档；无上游 Task（`none`）。
- **文件 / 符号**: `tests/contract/module-docs-contract.test.mjs`；符号 `ORACLE-DOC-001` 测试体内状态断言、`ORACLE-DOC-002` 索引列断言。
- **动作**: 开发范围＝同一测试文件；先把状态断言从单态改成双态（计划态要 owner 与回填点，已标准化态要无计划住所），再用整仓副本复现两条坏输入；不改文档正文。
- **使用场景**: `p2-drift-reviewer`｜P2 开发完成后｜`tests/contract/module-docs-contract.test.mjs`｜看到正常与标准化副本绿、两条坏副本非零并点名｜不改文档正文。
- **输出 / 失败**: 输出双态断言与四段真实退出码；失败信号是标准化副本仍红、或坏副本与正常文档得到同一退出码。
- **边界 / 禁止改动**: 不改 `specs/modules/**` 内容、不改 `runtime/**`、`tools/**`、`src/**`；不放宽既有断言。
- **依赖**: none
- **测试层级 / 技能**: 契约测试面；主技能 `skills/backend-testing/SKILL.md`；命令 `node --test tests/contract/module-docs-contract.test.mjs`。
- **场景 / 夹具或服务**: 整仓副本（`cp -R <worktree> <临时根>`，`finally` 删除）上造三种输入：已标准化文档、五列索引、删四样小节；不修改真实仓库字节。
- **RED/GREEN 门禁命令**: `node --test tests/contract/module-docs-contract.test.mjs`。
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-DOC-001 断言「状态：计划」必须存在；把副本改成已标准化后该断言失败（`planned anchors must be marked as planned`）。
- **RED 证据**: `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/p2-t002-red.output`（整仓副本红）；证据路径由执行者落盘，本卡只声明位置。
- **GREEN 判定器**: ORACLE-DOC-001、ORACLE-DOC-002；正常文档与已标准化副本各 `0`，五列索引副本与删四样小节副本各非零并点名「索引列数」「四样小节」。
- **证据**: `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/p2-t002-green.output` 与 `.../AC-DOC-002/p2-t002-bad-index.output`、`.../AC-DOC-001/p2-t002-bad-doc.output`。
- **覆盖上限**: 只证两种合法状态与两条坏输入；不证语义漂移（归锚指纹与独立回读）。
- **停止 / 恢复**: 既有断言被改坏时撤回本任务 hunk，回原 writer 修；不得为了让坏副本变红而放宽正常路径断言。
- **完成**: 前置（不作完成条件）：同一条命令能跑。完成条件（只写效果）：两绿两红的真实输出齐、标准化副本不再被误判、坏副本被点名，且被验收 1、2 的独立判者读回。

### 任务 3：P1 交付后回填四个计划锚，状态转「已标准化」

为什么做：四个锚现在写的是「计划住所」，因为 P1 的三层代码还没交付；不把计划锚回填成真实路径，文档就会一直是「迁移中」，P3 取四样时仍要猜。
谁在什么时候用：`p3-new-feature-author`｜P1 交付并验收之后、P3 开工前｜`specs/modules/capture-settlement.md` 的四个锚｜看到状态「已标准化」、四个锚全部真实存在｜不改 P1 代码。
交付什么：`specs/modules/capture-settlement.md` 的四个锚改成 P1 交付的真实路径与符号，状态从「迁移中」改成「已标准化」，五段锚指纹重算；同一条检查命令仍 `0`。
不做什么：不改 P1 的代码与合同、不改索引列结构、不迁旧模块。
前置：P1 的 `phases/P1-capture-settlement.md` 已交回，三层路径与符号名可读；任务 2 已完成（检查里已有「四列」「四样小节」断言）。
怎么做：按 P1 卡读到 `src/capture-settlement/{domain,ports,usecases}` 的真实文件与符号，逐行改四个锚；把「状态：计划」段替换为「状态：已标准化」并保留回填时点；重算五段锚指纹（若 P1 搬迁使当前住所消失，指纹锚改指新住所）。
怎么验收：本任务独立验收 AC-DOC-001：`node --test tests/contract/module-docs-contract.test.mjs` 退出 `0`，且 `ORACLE-DOC-001` 断言四个锚全部真实存在、文档状态与锚住所一致（计划态带 owner 与回填点；已标准化态无计划住所）。
证据：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/` 的回填前后两段输出与四样回读。
下游（含何时停）：交给验收 1 的独立判者与 P3；P1 交付缺失时停在本任务，记 `incomplete`、owner P1、恢复条件＝P1 卡落盘，不改成「已标准化」冒充。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: 模块文档四样与合同单锚（R-16、R-21）；FR-DOC-001、FR-DOC-003；AC-DOC-001。
- **输入**: P1 交付的 `P1-capture-settlement.md` 与三层真实路径；两份文档现状；任务 2 收紧后的检查。
- **文件 / 符号**: `specs/modules/capture-settlement.md` 的四个锚段与锚指纹表、`specs/modules/index.md` 的模块行状态；只读 P1 符号 `classifyCaptureOutput`、`captureOutputSettlement`、`CAPTURE_SETTLEMENT_CONTRACT` 的新住所。
- **动作**: 开发范围＝模块文档与索引一行；把「状态：计划」段改成「状态：已标准化」并写回填时点；四个锚改成 P1 真实路径；重算五段指纹；把索引里本模块行的状态从「迁移中」改成「已标准化」。
- **使用场景**: `p3-new-feature-author`｜P1 交付后、P3 开工前｜`specs/modules/capture-settlement.md`｜看到四个锚全部真实存在、状态已标准化｜不改 P1 代码。
- **输出 / 失败**: 输出是更新后的文档与重算后的指纹；失败信号是某个锚仍指旧住所、或状态改了但符号不存在。
- **边界 / 禁止改动**: 不改 `src/**`、`runtime/**`、`tools/**`（P1 写集）、不改 `specs/api/contract.md`、不迁旧模块。
- **依赖**: T002；另需 P1 交付（外部依赖）。
- **测试层级 / 技能**: 契约测试面；主技能 `skills/backend-testing/SKILL.md`；命令同任务 2。
- **场景 / 夹具或服务**: 正例＝P1 交付后的真实路径；反例＝P1 未交付时强行标「已标准化」（必须红），在副本上验证、`finally` 回收。
- **RED/GREEN 门禁命令**: `node --test tests/contract/module-docs-contract.test.mjs`。
- **预期退出码**: RED nonzero（未交付时强行回填）；GREEN `0`。
- **RED 目标失败**: `ORACLE-DOC-001`；P1 未交付时把状态改成「已标准化」，断言必须红（符号不存在）。
- **RED 证据**: `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/p2-t003-red.output`（由执行者落盘，本卡只声明位置）。
- **GREEN 判定器**: ORACLE-DOC-001、ORACLE-DOC-003；四个锚真实存在、状态无「计划」、五段指纹与代码一致。
- **证据**: `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/p2-t003-green.output` 与四样回读原件。
- **覆盖上限**: 只证本模块的四个锚；不证其它模块，也不证 P1 的三层收益。
- **停止 / 恢复**: P1 未交付时停本任务并记 `incomplete`（owner P1，恢复条件＝P1 卡落盘），不把状态改成已标准化；回填出错只撤本任务 hunk。
- **完成**: 前置（不作完成条件）：同一条命令能跑。完成条件（只写效果）：四个锚真实存在、状态已标准化、指纹一致、检查 `0`，且被验收 1 的独立判者读回。

## 这一 Phase 怎么验收？

本节主体是开发完成后的一次真实使用回放：没参与实现的子代理拿改完的真实产物按使用场景实际用一遍，结果被真实下游接受。成本账、档位与基线只留指针，不占验收主体。

### 验收 1：AC-DOC-001 独立读者只读模块文档就能说出四样并打开

- **怎么验**：`p2-doc-reader`（未参与实现与写卡的独立子代理）在开发完成后只读 `specs/modules/capture-settlement.md`，说出模块名、业务规则符号、入口命令、用例符号、合同锚各一处，并逐个打开核对。
- **测试数据从哪来**：`specs/modules/capture-settlement.md`、`specs/api/contract.md`、`runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs`。
- **怎样算通过**：四处全部打开且符号在场；文档不含合同内部字段（`semantics.reasons`、`exceptions.invalidInput`、`state.replay`、`shape.input`）；`AGENTS.md` 的模块行指向 `specs/modules/index.md`、`GLOSSARY.md` 的旧断链可打开且有「模块文档（specs/modules）」「锚指纹」两条术语；`node --test tests/contract/module-docs-contract.test.mjs` 退出 `0`；结果由独立读者在 P2 证据上验证为「能据此取四样」。
- **证据是哪一份**：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/readback.md` 与 `p2-t003-green.output`。
- **谁判**：未参与实现的独立子代理 `p2-doc-reader`，读回原件 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/judge.md`。
- **什么条件停手**：任一处打不开、文档抄了合同字段、或 AGENTS/GLOSSARY 任一指针/术语缺失，停本验收交模块文档 owner 修；P1 未交付则记 `incomplete` 并写 owner 与恢复条件。撤销 AGENTS 模块行或 GLOSSARY 两条术语后同一条命令必须红，这是本验收的负控。
- **真走一步**：`p2-doc-reader` 只拿本卡与文档，说出首读符号 `classifyCaptureOutput`、首改路径 `specs/modules/capture-settlement.md`、首跑命令 `node --test tests/contract/module-docs-contract.test.mjs`，以及卡住处原句；原答逐字落 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-001/face-1/`。
- **回放钉 sha**：对 `specs/modules/capture-settlement.md`、`specs/modules/index.md`、`tests/contract/module-docs-contract.test.mjs` 三个文件逐份 `shasum -a 256`，回放时与交付时两批逐文件相等。
- **下游角色**：另一子代理 `p3-new-feature-author`｜与实现者不同上下文｜按文档取四样写出一条计划四样并接受。
- **判据时点**：P2 收口前，早于 P3 开工。
- **现场来源**：本阶段任务 3 产生「回填后的模块文档与检查输出」。
- **证明哪几条需求**：R-16、R-21；AC-DOC-001。

### 验收 2：AC-DOC-002 从业务词走到模块，坏索引会被拒

- **怎么验**：`p2-index-walker`（未参与实现的独立子代理）在开发完成后只读 `specs/modules/index.md`，用业务词「捕获输出复用」走到模块文档、再走到四样与一条测试命令；另把索引副本改成五列，跑同一条检查，应非零。
- **测试数据从哪来**：`specs/modules/index.md`、`specs/modules/capture-settlement.md`、`tests/contract/module-docs-contract.test.mjs`。
- **怎样算通过**：`node --test tests/contract/module-docs-contract.test.mjs` 退出 `0`；索引四列；已标准化行的文档指针指向本目录模块文档，未标准化行的文档指针指向 `AGENTS.md#核心模块` 或归档示范卡（含义是「没有本目录文档」），两种都当场能打开；旧模块行有「未标准化」与 T005 入口；索引无命令与验收；五列副本非零并点名列数；由独立读者在 P2 证据上验证为「查模块的入口」，接受记录落 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-002/judge.md`。
- **证据是哪一份**：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-002/walkthrough.md` 与 `p2-t002-green.output`。
- **谁判**：未参与实现的独立子代理 `p2-index-walker`，读回原件 `.../AC-DOC-002/judge.md`。
- **什么条件停手**：索引多列、指针打不开或旧模块无状态时停，交索引 owner 修；不通过不算完成。
- **真走一步**：`p2-index-walker` 只拿本卡与索引，说出首读文件 `specs/modules/index.md`、首改路径（若发现问题）、首跑命令，以及卡住处原句；原答落 `.../AC-DOC-002/face-1/`。
- **回放钉 sha**：`specs/modules/index.md`、`specs/modules/capture-settlement.md`、`tests/contract/module-docs-contract.test.mjs` 三份逐文件 sha256 前后相等。
- **下游角色**：另一子代理 `p3-new-feature-author`｜不同上下文｜用索引查到模块并接受。
- **判据时点**：P2 收口前，早于 P3 开工。
- **现场来源**：本阶段任务 1 的场景一与任务 2 的负控输出。
- **证明哪几条需求**：R-16、R-20；AC-DOC-002。

### 验收 3：AC-DOC-003 六场景各走一遍，代码变而文档未同步必须红

- **怎么验**：`p2-independent-tester`（未参与实现）在开发完成后按六份场景证据逐条复跑命令，并独立造一次「改 `classifyCaptureOutput` 切片但不改文档」的变异，跑同一条检查，应非零并点名「分类器」。
- **测试数据从哪来**：`specs/modules/capture-settlement.md`、`tests/contract/module-docs-contract.test.mjs`、`runtime/interface/output-reuse.mjs`、六份场景证据 `quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/scenes/`。
- **怎样算通过**：六份证据各五件齐且复跑结果一致；合同正本五要素在场（`ORACLE-DOC-003` 静态断言 identity/shape/semantics/exceptions/state 五键）、文档只引指针不复制字段；变异后检查非零并点名锚；恢复后同一命令 `0`；结果由独立读者在 P2 证据上验证为「查模块与验行为的入口」。缺任一份场景证据即本验收未完成（除非有具名用户批准的范围例外并写 owner 与最晚承接点），不得只记「未覆盖」就过。
- **证据是哪一份**：`quality/evidence/spec-maker/P2-docs/acceptance/AC-DOC-003/mutation.md`、`replay.md` 与六份场景原件。
- **谁判**：未参与实现的独立测试子代理 `p2-independent-tester`，读回原件 `.../AC-DOC-003/judge.md`。
- **什么条件停手**：任一场景只有结论没有输出、变异后检查仍绿、合同五要素缺一、或复跑与证据不一致时停，交文档/测试 owner 修；修后只复验受影响场景。
- **真走一步**：`p2-independent-tester` 只拿本卡与模块文档，说出首读文件 `specs/modules/capture-settlement.md`、首改路径（变异只做在副本）、首跑命令 `node --test tests/contract/module-docs-contract.test.mjs`，以及卡住处原句；原答落 `.../AC-DOC-003/face-1/`。
- **回放钉 sha**：`specs/modules/capture-settlement.md`、`tests/contract/module-docs-contract.test.mjs`、`runtime/interface/output-reuse.mjs` 三份逐文件 sha256 前后相等（变异只在临时副本）。
- **下游角色**：另一子代理 `p3-new-feature-author`｜不同上下文｜按六场景之一真实用一次并接受。
- **判据时点**：P2 收口前，早于 P3 开工。
- **现场来源**：本阶段任务 1 的六场景证据与任务 2 的负控输出。
- **证明哪几条需求**：R-20、R-21；AC-DOC-003。

- **不适用 —— 本任务无页面、路由、组件或样式改动**（写集为 `.md` 与 `.mjs`，仓库无 `apps/`）。

## 派发预算

- **各次派发做什么**：调研与设计已由本实例完成并交卡；执行阶段派一开发（按任务 1–3 顺序，任务 3 等 P1 交付）、一独立审查、一独立测试；验收三次回放各派一个未参与实现的子代理。
- **哪一段与谁并行**：任务 1 与任务 2 可并行（写集互斥：任务库证据 vs 测试文件）；任务 3 必须等 P1 交付与任务 2 完成。
- **超过预算写理由**：无。
- **审查轮次**：按 `skills/wh-review/SKILL.md` 的任务级限制，本 Phase 不另设次数上限。
- **回读不属于派发预算**：三次回放按 `skills/phase-maker/SKILL.md` 的「回读契约」单列。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#本-phase-服务哪些需求与意图`
- **写入集**: `specs/modules/index.md`、`specs/modules/capture-settlement.md`、`AGENTS.md`、`GLOSSARY.md`、`tests/contract/module-docs-contract.test.mjs`
- **依赖**: P1
- **消费者**: 新功能作者、审查者
- **gate_cmd**: `node --test tests/contract/module-docs-contract.test.mjs`
- **oracle**: ORACLE-DOC-001、ORACLE-DOC-002、ORACLE-DOC-003；断言位置=`tests/contract/module-docs-contract.test.mjs:79`（ORACLE-DOC-001）、`:107`（ORACLE-DOC-002）、`:152`（ORACLE-DOC-003）
- **evidence_path**: `planned: quality/evidence/spec-maker/P2-docs/acceptance/index.json`
- **STOP**: 锚指纹匹配不到或四样锚指不到真实符号时停，找模块文档 owner 与 P1 owner；补文档或回填后重跑同一命令。
- **覆盖 AC**: AC-DOC-001、AC-DOC-002、AC-DOC-003
- **Done**: 完成条件（只写效果）＝三条 AC 各自的独立回放有原件、六场景证据齐、漂移负控红/绿可复算、四样与索引由独立读者在 P2 证据上验证；前置（不作完成条件）＝`node --test tests/contract/module-docs-contract.test.mjs` 退出 `0`、`node tools/cli/run-checks.mjs --material-root <材料根>` 可读。未达成项逐条写 `incomplete`／`unavailable`、owner 与恢复条件，不写成通过。

## 机器验收槽（实施证据）

- **AC-DOC-001**：pass（实施证据 `quality/evidence/build-code/P2/acceptance/AC-DOC-001/judge.md`）
- **AC-DOC-002**：pass（实施证据 `quality/evidence/build-code/P2/acceptance/AC-DOC-002/judge.md`）
- **AC-DOC-003**：pass（实施证据 `quality/evidence/build-code/P2/acceptance/AC-DOC-003/judge.md`）
