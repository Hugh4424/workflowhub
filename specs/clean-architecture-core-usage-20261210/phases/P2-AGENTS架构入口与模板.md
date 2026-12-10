# Phase P2 — AGENTS.md 成为项目架构入口，并留下可复用模板

本文件写给包 A 的实施者、独立审查者、独立测试者与下游的 B1/E 包作者；读完要能找到本 Phase 改哪些文件、每节写什么、怎么用真实使用回放判成不成、失败回哪一步。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；本文件不复述，只说明例外。
> 例外一：文件末「机器字段」块的标题与块内标签按原词逐字读取，不改名、不翻译。
> 例外二：任务卡里的 `使用场景`、`来源 / FR / AC` 等字段按原词逐字读取。
> 验收标准与档位不自造：写法见 `docs/architecture/test-asset-governance-rules.md`；八值档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。

## 为什么现在做，依据是什么？

读者今天打开 `AGENTS.md`（190 行、11 个二级节）只知道要守什么规矩，不知道这个项目长什么样、七个核心模块各管什么、一句业务问题该去哪个文件找模块。于是每个新 agent 都要靠人带或靠技能摸索，而这正是需求 12 的原话要解决的问题。

- **结果**：一个没读过本仓的人，只读 `AGENTS.md` 就能答对五问：架构朝哪、核心模块是哪几个、新功能按什么顺序做、改旧功能先查什么、一句业务问题从哪查。
- **同时**：`CLAUDE.md` 里三个点不到标题的链接变可达；`verify-structure.mjs` 以后能抓住同类断链；`skills/stage-close/templates/AGENTS.md` 让下一个项目不用从空白写。
- **不做**：不写 `spec.md`；不改 stage-close 检查点（B1 的事）；不写知识图协议正文（C 的事）；不补具体模块条目（E 的事）。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包A-1 | 「让任何agent只要读了这个AGENTS.md就知道整个项目的架构是怎样的，应该如何基于业务寻找对应模块的领域、接口、用例等！……agent完全不用技能也可以通过AGENTS.md文件了解查询整个系统的架构知识，知道去哪里搜索对应文档和代码。」 | `decision-log.md#p2`（需求 12）；原 ref `quality/evidence/decision-log-refs/talk/06-agents-md-expansion.json` | 根本问题：AGENTS 只是规矩与指针集合，读完不知道架构与去哪找。真解决：只读它能说出业务在内/技术在外/依赖朝里，并从句业务问题走到模块、规则、合同、用例、测试。理解错：复制全部文档进 AGENTS，或只加一行指针。 | `all-agents`｜每个会话开工前｜`AGENTS.md` 当前字节｜能说出五问答案｜不写实现代码 | 任务 2 的验收 1 |
| 包A-2 | 「我希望设计一份完美的AGENTS.md的模板，作为stage-close其中的一部分……需要即精简，又规范！不能太啰嗦了！」 | `decision-log.md#p2`（需求 14）；原 ref `talk/10` | 根本问题：没有统一模板，各项目各写各的，要么太薄要么太厚。真解决：十节、每节写什么/不写什么、新项目能直接套。理解错：空架子，或把所有可能内容都列上。 | `next-project-author`｜新项目第一次写 AGENTS 前｜`skills/stage-close/templates/AGENTS.md`｜照模板填出一份完整 AGENTS 并被读者接受｜不填 WorkflowHub 事实 | 任务 3 的验收 3 |
| 包A-3 | 「新增/改动模块随卡交 AGENTS/GLOSSARY 条目」 | `decision-log.md#p2`（需求 4） | 已选模块在开工页能找到规则、合同、用例和验证入口。本包只写 AGENTS 正文的目录、核心模块与路由；具体模块条目归 E 包串行补。 | `e-package-author`｜写模块条目时｜本卡第 3 节核心模块表｜知道每条该往哪补｜不写具体模块条目 | 任务 2 的验收 1 |
| 包A-4 | 「业务在里面，技术在外面，外面服从里面」「模块的身份、形状、语义、异常、状态……通过整洁性架构进行沉淀和调用」 | `decision-log.md#p2`（需求 6，消费 T002 定稿）；包 A 上下文把它编为「需求 9」，两套编号的对应关系以本行为准 | 本包只消费 `specs/backend/architecture.md` 的五条规则与 `specs/api/contract.md` 的七类公共面，在 AGENTS 架构一节写摘要并外链，不重写规则正文。 | `spec-writer`｜写接口与模块规格前｜`specs/backend/architecture.md`｜架构一节与规则正文不冲突｜不复制规则正文 | 任务 2 的验收 1、验收 4 |
| 包A-5 | 「同批必须改（否则新增断链）」：`CLAUDE.md:11,15` 三锚改成实际标题；`verify-structure.mjs` 加 AGENTS/CLAUDE 全部本地链接可达；`move-map.json` 登记新模板 | `decision-log.md#p3`（3.1.1 同批必须改，第 379–386 行）；承接需求 12 的「知道去哪里搜索对应文档和代码」 | 根本问题：改名没人验，链接断了读者到不了文档。真解决：断任一本地链接，检查器非 0 并点名；新模板在目录职责表有登记。理解错：只加一行自述「已检查」。 | `b1-close-owner`｜接 stage-close 检查点时｜`node tools/cli/verify-structure.mjs`｜断链被点名且非 0｜不改索引表判据 | 任务 1 的验收 2；任务 3 的登记 |
| 不承接 | 需求 13（维护进 stage-close） | `decision-log.md#p2` | 不承接：检查点归 B1；本包只交模板与检查器。 | — | — |
| 不承接 | 需求 15（模块知识卡正文） | `decision-log.md#p2` | 不承接：协议正文归 C；本包只留指针与输入/输出一句话。 | — | — |

## 这一 Phase 交出什么？

- **本 Phase 结果**：只读 `AGENTS.md` 能答对五问，且 `CLAUDE.md` 三锚可达、断任一本地链接检查器非 0；`skills/stage-close/templates/AGENTS.md` 能给具名新项目填出十节。对应原问题/FR：包A-1…包A-4，FR-A-001…FR-A-004。
- **非目标**：不写 `spec.md`（本任务材料由主会话并）；不实现 stage-close 十节三态检查（B1）；不写 `skills/knowledge-graph/SKILL.md` 的模块知识卡正文（C）；不补具体模块条目（E）；不改 `specs/code-changes/*.md`、`specs/backend/architecture.md` 里 7 行（分布在 4 个文件）指向旧锚的链接（域 owner）。不选它们的理由：都在别的包或别的 owner 的写集里，本包改就是越界，且会制造第二写主。
- **改动前**：`AGENTS.md` 190 行、无架构/模块/查法/新功能/旧改；`CLAUDE.md` 三锚 `#当前治理边界`、`#给-agent-的规则`、`#当前目录职责` 全部不可达（本实例用 `checkLink` 复算，3 条 `锚点不可达`）；`verify-structure.mjs` 只查索引表与 `kr-*` 锚，不查任何正文链接；`skills/stage-close/` 只有 `SKILL.md` 与 `skill-bundle.json`。
- **改动后**：`AGENTS.md` 十节，含三行目录、7 行 5 列核心模块表、5 行「找什么→只认这里」表、新功能 6 步、旧改 4 查；`CLAUDE.md` 三锚指向真实标题；`verify-structure.mjs` 多一段「AGENTS/CLAUDE 全部本地链接可达」；新模板十节全占位符；`move-map.json` 多一条模板登记。
- **与相邻 Phase 的边界**：C 包先落 `skills/knowledge-graph/SKILL.md#模块知识卡`（本卡第 4 节的指针目标）；B1 用本卡交付的检查器接 stage-close 检查点；E 用本卡第 3 节的核心模块表补条目。本卡不替任何一方写正文。
- **主要风险**：重写后冷读仍答不出（读者找不到句子，或十节写成目录）。若因此返工，替代走法是「只补第 2、3、4 三节，第 6、7 节改成指针表」；不选它的代价是：五问里的「新功能顺序」「旧改先查」就没有可读步骤，需求 12 的「怎么设计新功能」兑现不了，且下次还得再改一遍。
- **下一步**：B1 的 stage-close §3 检查点已落（未提交），等本卡的检查器与模板到位后即可对十节逐节给三态；E 按第 3 节核心模块表补已选模块条目。
- **动手前必读**：`AGENTS.md` 当前全文、`CLAUDE.md` 当前全文、`tools/cli/verify-structure.mjs:103-205`、`skills/spec-plan/SKILL.md#阶段卡八块骨架与分工线唯一写法`、`skills/material-writing/SKILL.md`。
- **未决事实**：① 包 C 的 `## 模块知识卡` 节尚不存在（`grep '模块知识卡' skills/knowledge-graph/SKILL.md` → 0 命中；探针读数见 `quality/evidence/convergence/A/12-c-probe.md`）；影响第 4 节链接与验收 1 的第⑤问；负责 C 包作者，最晚在本卡任务 2 开工前；补不上时停在「第 4 节只写输入/输出文字、不加链接」，不影响任务 1、3；授权例外人＝主会话（包序 owner），用户不参与这个技术排期。② Task 全局编号：本卡暂用 T001–T003，若 C 包已占号，主会话并 `phases/index.md` 时同批重排并改本卡引用；owner 主会话；补不上时停在索引行不合入，不影响 Phase 执行。③ 模板是否进 `skills/stage-close/skill-bundle.json`：B1 已在 `skills/stage-close/SKILL.md` 的「AGENTS.md 十节维护检查点」写明「模板不在可搬运 bundle 里，单技能副本缺模板时拒绝」，本卡按此事实记录，不改 bundle；owner B1，已在 2026-12-10 处置。

### 开工就绪表

命令由写卡人（本实例）在本机真跑过，退出码与首行见证据；纯文档改动没有运行行为，故不列假命令。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/evidence/convergence/A/readiness-git-head.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/evidence/convergence/A/readiness-node-version.output` | 机器 | 计划负责人 |
| `node -v` | 0 | `quality/evidence/convergence/A/readiness-node-version.output` | 机器 | 计划负责人 |
| `shasum docs/architecture/move-map.json` | 0 | `quality/evidence/convergence/A/readiness-files.output` | 机器 | 架构登记维护者 |
| `shasum skills/stage-close/SKILL.md` | 0 | `quality/evidence/build-code/P2/readiness/readiness.txt` | 机器 | stage-close 方法 owner |
| 人工核对包 C 的 `## 模块知识卡` 节已落在 `skills/knowledge-graph/SKILL.md` | 该节标题存在且可链 | `quality/evidence/convergence/A/12-c-probe.md` | 人 | C 包作者 |

- **数字带前提**：上面两个 0 与 `5d26676a` 都是 HEAD 5d26676a、2026-12-10 09:5x 的实读值；换提交要重跑同一命令。
- **C 未落时**：只停任务 2 的第 4 节链接，其余任务照做（见「未决事实」①）。

## 这一 Phase 给谁用，什么时候用？

`all-agents`｜每个会话开工前｜`AGENTS.md` 当前字节｜能说出架构、核心模块、新功能顺序、旧改四查与查法入口｜不写实现代码，也不替代域规则表。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `AGENTS.md` | 逐节改写对象；冻结面与既有可读内容都在这里 | 写卡前、开工前 |
| `CLAUDE.md` | 三个死锚的原字节与同批改法 | 任务 1 开工前 |
| `tools/cli/verify-structure.mjs:103-205` | 复用 `checkLink`、`headSlugs`、`collapse` 与索引检查 | 任务 1 开工前 |
| `skills/knowledge-graph/SKILL.md` | 第 4 节指针目标；现在无 `模块知识卡` 节 | 任务 2 开工前 |
| `docs/architecture/move-map.json` | 登记模板条目；看既有 `entries` 字段形状 | 任务 3 开工前 |
| `skills/stage-close/SKILL.md` §1–§3 | 模板将来被谁读、检查点落在哪（B1 的输入） | 任务 3 开工前 |
| `specs/backend/architecture.md`、`specs/api/contract.md` | 架构一节的规则与七类公共面来源 | 任务 2 写第 2 节前 |
| `docs/adr/0051-light-tasks-complete-inside-make-decision.md` | 判断它仍 `proposed`，本卡据此删掉现役依据 | 任务 2 写第 8 节前 |
| `quality/evidence/research/core-module-map.md` | 7 行核心模块表唯一事实源（本卡已抄成表，不再发明） | 任务 2 写第 3 节前 |

## 每个文件由谁改，先做什么？

- **新增**：`skills/stage-close/templates/AGENTS.md`（任务 3，唯一 writer：本 Phase 实施者）。
- **修改**：`AGENTS.md`（任务 2）；`CLAUDE.md`、`tools/cli/verify-structure.mjs`（任务 1）；`docs/architecture/move-map.json`（任务 3）。
- **禁止改动**：`specs/clean-architecture-core-usage-20261210/decision-log.md` 正文（只许主会话追加）；`skills/knowledge-graph/SKILL.md`（C 包写主）；`skills/stage-close/SKILL.md`（B1 写主）；`specs/code-changes/*.md`、`specs/backend/architecture.md`（域 owner）；`CONSTITUTION.md`、`constitution-checklist.md`（宪法）；任何 `tests/` 文件（独立测试与审查只读；改断言要另走 TCR）。

逐文件责任：

| 路径 | 改什么 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `tools/cli/verify-structure.mjs` | 加「AGENTS/CLAUDE 全部本地链接可达」约 15 行 | 实施者（任务 1） | `npm run check`、B1 的 stage-close 检查点、`rule-tables.test.mjs` 的退 0 断言 | `checkLink`/`headSlugs` 现有实现 |
| `CLAUDE.md` | 三锚改 `#现在守什么边界`、`#干活的规矩`、`#目录怎么分` | 实施者（任务 1） | 每个 Claude Code 会话、`delivery-closeout-charter-contract.test.mjs` | AGENTS 的标题逐字 |
| `AGENTS.md` | 十节重写；冻结面原字节保留 | 实施者（任务 2） | 所有 agent、CLAUDE、`auto-recovery`/`n11`/`p4-unit-roles`/`stage-materials` 等既有读者 | 任务 1 的检查器先绿 |
| `skills/stage-close/templates/AGENTS.md` | 十节模板，全占位符 | 实施者（任务 3） | B1 的检查点、后续项目作者 | 任务 2 的十节结构 |
| `docs/architecture/move-map.json` | 加模板条目（source/destination/status/role/responsibility/owner/consumer/delete_condition） | 实施者（任务 3） | `repository-inventory.test.mjs` 的登记读者、架构登记维护者 | 模板路径与消费者 |

- **读集**：`AGENTS.md`、`CLAUDE.md`、`tools/cli/verify-structure.mjs`、`skills/knowledge-graph/SKILL.md`、`skills/stage-close/SKILL.md`、`docs/architecture/move-map.json`、`specs/backend/architecture.md`、`specs/api/contract.md`、`docs/adr/0051-light-tasks-complete-inside-make-decision.md`、`quality/evidence/research/core-module-map.md`（任务根）。
- **定序写主**：任务 1 → 任务 2 → 任务 3 串行；三个任务都写不同文件，但任务 2 依赖任务 1 的检查器先绿（否则任务 2 的自检读数不敏感）。同一任务内同一文件只有一个持笔者。
- **接口符号清单**：N/A — 本 Phase 只改文档与一个 CLI 的检查段，无共享导出符号。
- **合并责任**：产出方（实施者）负责提交与冲突协调；任务失败换新执行者重做，不续用半写字节。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

### 设计必须逐条有源（唯一判据）

本节是设计有源与删除测试的唯一判据，来自用户 2026-11-29 指令「发现的所有问题和设计的所有方案必须以原始需求和意图为核心」。
三份文件同文，任何一处改动必须三处同批改，不一致按缺陷处理；其它材料与本判据不一致时以本节为准，差异记缺口交原 owner。本节随卡保留，不放进可选节。

#### 一、每条设计必须有源

方案里的每个机制、字段、gate、脚本、模板节，都必须能指到一条原始需求或意图：写需求编号（`R-…`、`包N-行M`）或意图行位（`decision-log.md#pN-行M`）。
指不到的记 `无源增量`；`无源增量` 不设计。已经写下的删掉，不改成「预留」或「以后可能用得上」。
宪法条与产品原则是约束，不是源：只有宪法条支撑、指不到需求编号的设计仍记 `无源增量`。

#### 二、删除测试（必答问句）

对每个准备保留的机制、字段、gate、脚本、模板节，逐条回答：

> 把它删掉，哪条原始需求会受损？

- 答得出带需求编号的具体损失：保留，并把编号写进这条设计。
- 答不出：删。不用「更稳」「更清楚」「以后可能需要」「业界都这么做」回答——这些不是损失。
- 只说明工具更好跑、检查器更省事、结构更整齐：按答不出处理。

#### 三、派发前先做内部调研

出方案、派发执行者之前，先调研并交出三件：

- **已有什么**：仓内现有技能、脚本、gate、模板里能承接这件事的等价能力，给 `路径:行位`。
- **缺什么**：对原始需求的差距，逐条给需求编号。
- **为什么不能复用**：对「已有什么」逐项说明为什么不够用；够用就直接复用，不新增。

三件缺一件即 `调研不足`，不许派发。
调研对象是原始需求与意图，以及 `specs/Principles/` 和 `CONSTITUTION.md` 的相关条，不是业界做法。
新增 gate、字段或脚本前，逐条对照 `CONSTITUTION.md` 的 F5（gate 谨慎添加）、F8（简单优先）、F10（自动化按真实收益）、F11（控制面受限），每条写一句结论。

#### 四、明令禁止的形态

- 为跑通工具而增设的字段：派发预算数字、回执引用、环境变量开关。
- 为了让检查器能读到而新增的 schema、bridge、中间件。
- 与任何原始需求都对不上的「质量基础设施」。
- 同义的第二套判据：两处各写一套同一件事。

前三条禁的是本文档工具链给自己增设的控制面：不论动机怎么写、写不写得出编号，都不新增；需求确需该能力时，用第一节的既有能力复用（见第三节）承接，不新造形态。
产品交付给用户的环境变量开关不属于本类，它要写产品需求编号并过第二节删除测试。

#### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 十节 AGENTS 正文 | 包A-1、包A-4 | 删掉任一节：五问至少一问答不出 | 保留 |
| 7 行核心模块表 | 包A-1、包A-3 | 删掉：读者说不出核心模块与去哪读细节 | 保留 |
| 三行目录＋move-map 链接 | 包A-1 | 删掉：目录清单继续漏 contracts/fixtures/metrics 且与 move-map 冲突 | 保留 |
| 5 行「找什么→只认这里」表 | 包A-1 | 删掉：读者知道有卡但不知道去哪 | 保留 |
| CLAUDE 三锚修复 | 包A-5、FR-A-003 | 删掉：CLAUDE 继续指向不存在的标题，读者到不了规矩 | 保留 |
| verify-structure 全链检查 | 包A-5、FR-A-003 | 删掉：下一次改名又静默断链，与今天的病同因 | 保留 |
| 模板文件 | 包A-2 | 删掉：需求 7 无实物，新项目回到空白 | 保留 |
| move-map 模板条目 | 包A-5（`decision-log.md:386` 同批登记） | 删掉：新增文件无职责/消费者/删除条件，目录职责表查不到它 | 保留 |

反向：上表覆盖包A-1…包A-4；「不承接」两行已写去向（B1、C、E），无 `漏源`。

## 每张任务卡怎么写？

### 任务 1：让检查器抓住断链，并修好 CLAUDE 三个死锚

为什么做：今天 `CLAUDE.md` 三个锚指向不存在的标题，没有任何检查器报错；同类断链在 4 个域文件的 7 行里也有。检查器只覆盖索引表，是这 6 处过期能一直 PASS 的直接原因（`03-converge.md` 第一节）。
谁在什么时候用：`b1-close-owner`｜接 stage-close 检查点时｜`node tools/cli/verify-structure.mjs` 的输出｜看到断链被点名、退出码非 0｜不新增第二步检查。
交付什么：`verify-structure.mjs` 多一段全链检查，`CLAUDE.md` 三锚可达；断任一本地链接时命令非 0 并点名文件与锚。
不做什么：不检查 `AGENTS.md`/`CLAUDE.md` 以外的文件；不校验外链（http/https/mailto）；不改索引表的既有判据。
前置：`AGENTS.md`/`CLAUDE.md` 当前字节；`checkLink`、`headSlugs`、`collapse` 已在同文件可用。三个目标标题在 HEAD 已存在（`## 干活的规矩`、`## 目录怎么分`、`## 现在守什么边界`），任务 2 承诺不改这三个标题，所以任务 1 的 GREEN 不依赖任务 2。
怎么做：先加检查（不改 CLAUDE），跑一次拿到 3 条 `锚点不可达` 的 RED；再把 CLAUDE 三个锚改成实际标题，跑同一条命令拿 GREEN；最后做断链演练。
怎么验收：本卡验收 2。
证据：RED/GREEN 输出落 `quality/evidence/convergence/A/acceptance/AC-A-002/`；本卡不自签。
下游（含何时停）：B1 拿走这段检查接检查点；检查器退非 0 或点名不到锚时停，回任务 1 修检查段，不绕过。

- **来源 / FR / AC**：R-12；FR-A-003；AC-A-002、AC-A-004；来源 `decision-log.md:383-384`、`internal-agents-md.md:42`。
- **输入**：`AGENTS.md`、`CLAUDE.md`、`tools/cli/verify-structure.mjs` 的当前字节（HEAD 5d26676a）。
- **文件 / 符号**：`tools/cli/verify-structure.mjs` 的 `checkLink`/`headSlugs`/`collapse` 三个既有函数；符号＝checkLink、headSlugs；N/A — 纯文档；`CLAUDE.md:11`、`:15`。
- **动作**：开发范围＝改一个 CLI 的检查段（约 15 行）＋改两个文件的三个链接。在既有 `checkLink` 之后加一段：对 `["AGENTS.md","CLAUDE.md"]` 逐个取 `\]\(([^)\s]+)\)`，跳过带 scheme 的外链；以 `#` 开头的只在本文件 `headSlugs` 里找；其余走 `checkLink(".", href)`；失败消息以 `ORACLE-AGENTS-LINK` 开头并带文件名与锚。CLAUDE 三处改成 `AGENTS.md#现在守什么边界`、`AGENTS.md#干活的规矩`、`AGENTS.md#目录怎么分`。
- **使用场景**：`b1-close-owner`｜接 stage-close 检查点时｜`node tools/cli/verify-structure.mjs`｜断链被点名且非 0｜不改索引表判据。
- **输出 / 失败**：输出为命令的退出码与 stderr 点名行；失败信号＝断链仍退 0，或消息不点名文件与锚。
- **边界 / 禁止改动**：不改 `verify-structure.mjs` 的宪法/checklist/README/索引表四段；不改 `AGENTS.md`（任务 2 才改）；不引入 `ghSlug`（`rule-tables.test.mjs:490` 要求源内 0 处）。
- **依赖**：无。
- **测试层级 / 技能**：合同测试（`rule-tables.test.mjs` 的「verify-structure 退 0」断言）；手工断链演练三次（断 CLAUDE 锚、断 AGENTS 路径、恢复）。
- **场景 / 夹具或服务**：正常＝全链可达退 0；反向＝把 `CLAUDE.md` 一个锚改成 `#不存在的标题`、把 `AGENTS.md` 一条链接改成 `docs/不存在.md`，各跑一次；恢复后重跑。
- **RED/GREEN 门禁命令**：`node tools/cli/verify-structure.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-AGENTS-LINK；加检查后、改 CLAUDE 前，命令必须退非 0 并点名 `AGENTS.md#当前治理边界` 等三处；setup 失败不算 RED。
- **GREEN 判定器**：ORACLE-AGENTS-LINK；同命令退 0 且首行 `结构验收 PASS`；再断任一锚必须重新非 0。断言位置＝人读协议＋判者角色 `p20-link-judge`（本卡「验收 2」逐条核四项退出码与点名行；实现后该标签也写在 `tools/cli/verify-structure.mjs` 的失败消息里）
- **证据**：`quality/evidence/convergence/A/acceptance/AC-A-002/` 下 RED、GREEN、两次断链、恢复共五份输出。
- **覆盖上限**：只证 AGENTS/CLAUDE 两个文件的本地链接与锚；不证域文件里 7 行旧锚，也不证外链可达。
- **停止 / 恢复**：断链不报或报错不点名 → 停任务 1，回本卡检查段修；若 `rule-tables.test.mjs` 因新增代码变红，停并把该测试读数与原输出交回实施者；不删该测试断言。
- **完成**：前置＝RED 真实出现、命令可重放；完成条件＝GREEN 退 0、断链演练两次都非 0 且点名、B1 能读走这段检查。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001

### 任务 2：把 AGENTS.md 写成十节架构入口

为什么做：`AGENTS.md` 现在没有架构、核心模块、查法、新功能顺序、旧改四查；读者读完只知道规矩。需求 12 要的是「只读它就知道」。
谁在什么时候用：`all-agents`｜每个会话开工前｜`AGENTS.md` 当前字节｜能答对五问｜不写实现代码。
交付什么：十节正文（下表逐节给写什么与外链），冻结面原字节保留，重复的 `## 专业规范在哪` 表删除，`schemas/` 行与归档 PRD 现役行删除。
不做什么：不复制域规则正文、ADR 正文、目录树全集；不写具体模块条目；不改域文件。
前置：任务 1 绿；包 C 的 `## 模块知识卡` 节存在（否则只停第 4 节链接）。
怎么做：按十节表逐节写；先写第 1–5 节（读者开局要用的），再写 6–8（做事步骤），最后 9–10（规矩与指针）；写完跑命令自检。
怎么验收：本卡验收 1。
证据：冷读两份答案单落 `quality/evidence/convergence/A/acceptance/AC-A-001/`；结构读数落验收 4。
下游（含何时停）：E 包按第 3 节补模块条目；冷读新版答错任一条就停，回本任务改正文，不降验收。

- **来源 / FR / AC**：R-12；FR-A-001、FR-A-004；AC-A-001、AC-A-004。
- **输入**：HEAD 的 `AGENTS.md`（190 行）；`core-module-map.md` 的 D 表；`specs/backend/architecture.md` 五条规则；`specs/api/contract.md` 七类面。
- **文件 / 符号**：`AGENTS.md` 全文；符号＝十节标题；N/A — 纯文档。
- **动作**：开发范围＝重写 `AGENTS.md` 的十个二级节与三个三级节（`### 核心模块`、`### 卡住与升级`、`### 更细的文档在哪`）。逐节落点见下表；每节只写「读者从代码推不出来的约束或路由」，可从代码推出的一律外链。
- **使用场景**：`all-agents`｜每个会话开工前｜`AGENTS.md`｜答对五问｜不写实现代码。
- **输出 / 失败**：输出为一份十节的 `AGENTS.md`；失败信号＝冷读答错、或断链检查非 0、或冻结面读数变化。
- **边界 / 禁止改动**：`### 卡住与升级` 整段（含四类表 6 行 3 列）原字节保留；`## 项目专业规范索引` 的表头与 7 行 3 列保留（只许改「外部引用」行的措辞）；`## 用户看得见的话怎么说` 标题逐字且七条表达与 Talk 指针保留；`kr-evid-001` ≥2、`kr-done-001` ≥1。三个标题 `## 干活的规矩`、`## 目录怎么分`、`## 现在守什么边界` 不改名（任务 1 的 CLAUDE 链接指向它们）；不改 CLAUDE、检查器（任务 1 的写集）。
- **依赖**：T001（检查器先绿）。
- **测试层级 / 技能**：纯文档（G-2 窄替代）＋独立冷读；`npx --no-install markdownlint-cli2 AGENTS.md`。
- **场景 / 夹具或服务**：正常＝新版答对五问；反向＝同一读者读 HEAD 字节（`git show 5d26676a:AGENTS.md`）至少答错 2 问。
- **RED/GREEN 门禁命令**：`npx markdownlint-cli2 AGENTS.md` 与 `node tools/cli/verify-structure.mjs`
- **预期退出码**：RED 1（HEAD 字节答错 ≥2）；GREEN 0
- **RED 目标失败**：ORACLE-AGENTS-COLD-READ；断言＝只读新版答对五问；HEAD 字节至少答错 2 问。
- **GREEN 判定器**：ORACLE-AGENTS-COLD-READ；同一读者只读新版能答对五问、读 HEAD 字节至少答错 2 问；两版答案单逐字落证据。断言位置＝人读协议＋判者角色 `p20-cold-reader`（本卡「验收 1」含该标签，可 `grep -c`）
- **证据**：`quality/evidence/convergence/A/acceptance/AC-A-001/` 两份答案单＋verdict；结构读数落 AC-A-004。
- **覆盖上限**：不证明读者真的会用这些入口完成任务；不证明七个模块表内容长期不过期（正文用文件与符号指代，不写行号；行号只在本卡事实记录里出现，且以 HEAD 5d26676a 为前提）。
- **停止 / 恢复**：冷读新版答错 → 回本任务改对应节，只重问受影响那一问；HEAD 字节答对 ≥4 问 → 方案前提（「缺的是写」）不成立，停并按四类分诊交主会话。
- **完成**：前置＝markdownlint 0、verify-structure 0；完成条件＝冷读五问全对且 HEAD 反例成立、冻结面读数不变、B1/E 能按第 3、4 节接活。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002

#### 十节逐节落点（任务 2 的写作表）

**两套节名的对照（B1 的收口检查以模板十个二级标题为唯一清单，所以模板必须逐字用左列；AGENTS 因冻结标题与 CLAUDE 锚不能全改，用右列，并在文件开头写同一行对照）。**

| 模板十节名（用户 2026-12-10 确认） | AGENTS 实际标题 | 写什么（句子落点） | 外链 / 事实来源 |
| --- | --- | --- | --- |
| 1 项目是什么 | `## 这是什么项目` | 一句话定位；不做什么（不新增第二套流程控制面、不做全仓迁移）；个人研究用途与日期 | `CONSTITUTION.md`、`constitution-checklist.md`、`specs/Principles/README.md`、`docs/standard-workflow.md`、`docs/delivery-closeout-charter.md` |
| 2 架构规则 | `## 架构规则` | 业务在内（规则与合同住 `specs/`，纯判断住 runtime 内层，样板是零 import 的 `output-reuse`）；技术在外（CLI、存储、命令采集、审查 provider）；依赖朝里；唯一装配点 `tools/cli/stage-runtime.mjs`；公共面恰七类见第 8 节；违反信号＝结构检查 | `specs/backend/architecture.md` |
| 3 目录与核心模块 | `## 目录怎么分` ＋ `### 核心模块` | 三行目录分组（生产与执行／规则文档与验证／历史兼容）＋一句「目录职责唯一事实是 move-map，新增文件先登记」；`### 核心模块` 7 行 5 列，每行只写一句不变量 | `docs/architecture/move-map.json` |
| 4 从业务问题查模块 | `## 从业务问题查模块` | 输入一句话（动作／对象／失败信号）；输出一张模块知识卡；指针指 C 的节；5 行「找什么→只认这里」；两句失败信号（grep 0 不等于不存在；图只作提示） | `skills/knowledge-graph/SKILL.md#模块知识卡`、`specs/api/contract.md`、`tests/`、`docs/adr/` |
| 5 路由表 | `## 项目专业规范索引`（冻结，标题不改） | 冻结面原样；只改「外部引用」行：采用卡 + 历史台账标只读 | 表内 7 行链接 |
| 6 新功能怎么做 | `## 新功能怎么做` | 六步，每步一句可检查物：定域读规则表→出模块知识卡→定合同→写测试先行→实现内层→接外层并自检 | 第 4 节、`specs/api/contract.md`、`tests/` |
| 7 旧功能怎么改 | `## 旧功能怎么改` | 先查四件：有没有测试、有没有 ADR 或域规则约束、谁在调用、会碰哪些边界；一句「历史实现不是许可证」 | `docs/adr/`、`specs/code-changes/README.md` |
| 8 铁律 | `## 现在守什么边界`（CLAUDE 锚） | 六条铁律：事实不是许可证、**public runtime 只有七类**、新增机制先登记、报告不可变、post 可写读、task 目录只留；`kr-evid-001` ≥2、`kr-done-001` ≥1 放本节；删掉 ADR-0051 现役依据（仍 proposed）；**不写「提交前跑结构检查」**（那是 B1 的收口检查点，本包不重复控制面） | `docs/architecture/control-plane-inventory.json`、`specs/acceptance/evidence.md#kr-evid-001...`、`specs/acceptance/done.md#kr-done-001...` |
| 9 干活规矩与停机 | `## 干活的规矩`（CLAUDE 锚）＋ `### 卡住与升级` | 重活交子代理；质量裁决由独立来源、独立上下文产出，禁止自判；执行者不直接找用户；主会话只给 brief、执行者自派审查与测试；派发四要素逐字保留；六项回传；单写主；按事件等待；写共享文件前核锁；跨 Phase 写集；交接只列用户独占；单元复盘触发点；`### 卡住与升级` 整段原字节 | `skills/unit-kernel/SKILL.md`、`workflows/build-code/SKILL.md`、`skills/simplicity-guard/SKILL.md`、`skills/stage-reflection/SKILL.md`、`skills/norm-sync/SKILL.md` |
| 10 沟通与更细文档 | `## 用户看得见的话怎么说`（冻结）＋ `### 更细的文档在哪` | 冻结原文；`### 更细的文档在哪` 三行（项目说明、术语、ADR 索引） | `skills/talk-with-zhipeng/SKILL.md#用户可见的说话方式`、`README.md`、`GLOSSARY.md` |

- **文件开头另起一行对照**：`十节：项目是什么→这是什么项目；架构规则→架构规则；目录与核心模块→目录怎么分；从业务问题查模块→从业务问题查模块；路由表→项目专业规范索引；新功能怎么做；旧功能怎么改；铁律→现在守什么边界；干活规矩与停机→干活的规矩；沟通与更细文档→用户看得见的话怎么说。` 这一行让 B1 的逐节检查能对上标题，不新增节。
- **不许改标题的五个**：`## 项目专业规范索引`、`## 用户看得见的话怎么说`（机器冻结）、`## 目录怎么分`、`## 干活的规矩`、`## 现在守什么边界`（CLAUDE 锚）。其余五个标题照左列写全会更好，但左列是模板名，不是 AGENTS 名。

**三个现存节的去向**：`## 专业规范在哪`（与冻结索引重复）删除，并入第 5 节；`## 入口文件` 删除，并入第 10 节的「更细的文档在哪」；`## 复盘：每个单元、每个阶段都要做` 整节压成第 9 节末尾两条（单元复盘触发点＋norm-sync/KR-DONE），正文细节留在 `skills/stage-reflection/SKILL.md`。压缩后 `kr-evid-001` 仍要有 2 处（第 8、9 节各一处），否则 verify-structure 会红。

三行目录（逐字）：

```text
`runtime/` 生产运行时；`tools/cli/` 人工/CI 入口；`workflows/` 阶段入口；`skills/` 可搬运技能。
`specs/` 七域规则与合同；`docs/` 方法、ADR 与架构登记；`tests/` 跨模块测试；`config/` 配置模板；`contracts/` 记录字段合同；`fixtures/` 检查器坏样例；`metrics/` 旧指标 schema。
`core/`、`scripts/` 是历史兼容区，保持原位；`graphify-out/` 是生成物不手改；目录职责唯一事实是 [move-map](docs/architecture/move-map.json)，新增文件先登记。
```

核心模块表（7 行 5 列，逐字；真实调用方用「文件 · 符号」，行号只在 HEAD 5d26676a 成立，故不进正文）：

```markdown
| 模块 | 业务用途 | 一条不能破的规则 | 真实调用方 | 细节去哪读 |
| --- | --- | --- | --- | --- |
| `runtime/interface/runtime-facade.mjs` | 七类公共行为的唯一公共面 | 非七类行为在委托前抛错，facade 只转交不写状态 | `tools/cli/stage-runtime.mjs` · `invokeRuntimeCommand` | `specs/api/contract.md` |
| `tools/cli/stage-runtime.mjs` | 唯一 CLI：解析行为与动作、装配任务上下文 | 一个公共行为只能带一个 `--action=` | `README.md` 的「跑一条真实命令」 | 运行 `--help` 与模块头注释 |
| `runtime/task/task-handle.mjs` | 认证打开任务、做受保护记录读写 | 历史任务只读，`task.json` 打开后不可变 | `runtime/stage/stage-context.mjs` · `bootstrapStage` | 模块头注释（无书面合同） |
| `runtime/interface/run-command.mjs` | 真实命令采集：先写输出再写回执 | 失败保留真实退出码，不伪造 0 | `runtime/task/task-handle.mjs` · `captureCommand` | `tests/contract/narrow-tool-run-command.test.mjs` |
| `runtime/interface/output-reuse.mjs` | 捕获输出能否复用的唯一判断 | 零 import、纯判断；失败/超时/取消永不判复用 | `tools/cli/stage-runtime.mjs` · `classifyCaptureOutput` | 模块合同 `CAPTURE_SETTLEMENT_CONTRACT` |
| `runtime/evidence/storage-root.mjs` | 全局存储根与配置路径的唯一 owner | 配置路径只有一条解析链，拒绝旧「项目 tasks 根」语义 | `tools/cli/stage-runtime.mjs` · `resolveStorageRootDetails` | `README.md` 的「配置」 |
| `runtime/task/task-store.mjs` | `facts.jsonl` 的唯一写入面 | 单写面、持锁，同一键替换而不是追加 | `tools/cli/stage-runtime.mjs` · `writeStageRow` | 模块头注释（无书面合同） |
```

第 4 节「找什么→只认这里」5 行（逐字）：

```markdown
| 找什么 | 只认这里 |
| --- | --- |
| 模块与入口 | 第 3 节的核心模块表；目录职责见同一节的 move-map |
| 领域规则 | 第 5 节七域索引 → 该域 `README.md` 的五列表 |
| 接口合同 | `specs/api/contract.md`（七类公共面与合同读法） |
| 真实用例 | `git grep -n '<符号>' -- runtime tools workflows tests`，逐条标生产/测试/动态未知 |
| 决策与理由 | `docs/adr/`，一条决策一个文件 |
```

第 4 节指针与输入输出（逐字，C 未落时先不写成链接）：

```text
输入：一句业务问题，写清动作（做什么）、对象（对哪个业务对象）、失败信号（做错时看到什么）。
输出：一张模块知识卡，字段与判据见 skills/knowledge-graph/SKILL.md 的「模块知识卡」节。
```

### 任务 3：给下一个项目一份十节模板，并登记

- **任务编号**：T003
- **来源 / FR / AC**：R-14；FR-A-002；AC-A-003。
- **文件 / 符号**：`skills/stage-close/templates/AGENTS.md`（新建）；符号＝十节标题。
- **RED/GREEN 门禁命令**：`npx --no-install markdownlint-cli2 skills/stage-close/templates/AGENTS.md`
- **预期退出码**：RED 1（缺节或占位符）；GREEN 0。
- **RED 目标失败**：ORACLE-AGENTS-TEMPLATE；断言＝十节齐且可读；缺节或只填占位符时失败。
- **GREEN 判定器**：ORACLE-AGENTS-TEMPLATE；同一命令退 0，且读者能照模板填出十节。

为什么做：没有模板，每个项目各写各的，要么太薄没信息、要么太厚没人读（需求 14 原话）。
谁在什么时候用：`next-project-author`｜新项目第一次写 AGENTS 前｜`skills/stage-close/templates/AGENTS.md`｜照填出一份完整 AGENTS｜不填 WorkflowHub 事实。
交付什么：一份十节全占位符模板；`move-map.json` 一条登记（职责、owner、consumer、删除条件）。
不做什么：不加 stage-close 检查点（B1）；不进 `skill-bundle.json`（B1 接线时定）；不写具体项目样例。
前置：任务 2 的十节结构定稿（模板与正文同构）。
怎么做：照任务 2 的十节表写占位符版；首行加一句「这是模板，不是本目录的 agent 指令」；写完登记 move-map。
怎么验收：本卡验收 3。
证据：试填件与判词落 `quality/evidence/convergence/A/acceptance/AC-A-003/`。
下游（含何时停）：B1 把模板接进收口检查；试填者填不出某节就停，回本任务补该节判据。

- **来源 / FR / AC**：R-14；FR-A-002；AC-A-003。
- **输入**：任务 2 的十节结构；`skills/material-writing/SKILL.md`；`docs/architecture/move-map.json` 的既有条目形状。
- **文件 / 符号**：新增 `skills/stage-close/templates/AGENTS.md`；修改 `docs/architecture/move-map.json` 的 `entries`。
- **动作**：开发范围＝新增一个纯 Markdown 模板＋一条 JSON 条目。十节与任务 2 同构，每节给 1–3 行占位符与「写什么/不写什么」；十节之外只保留三行头信息（owner、最后校验日、冲突优先级）。首行写 HTML 注释声明「模板，不是目录指令」。move-map 条目：`source`/`destination` 同路径，`status:"add"`（新文件；本图 112 条新增均用这个值），`role:"production"`，`responsibility` 写「AGENTS.md 十节模板，供新项目照填；不含本仓事实」，`owner` 写 stage-close 方法 owner，`consumer` 写 B1 检查点与后续项目作者，`module_consumers:[]`、`named_data_readers:["skills/stage-close/SKILL.md"]`（`reference-audit` 要求非 test_only 条目必须有这两个数组），`delete_condition` 写「十节结构退役且无项目再照填时，经独立验证后删」。
- **使用场景**：`next-project-author`｜新项目第一次写 AGENTS 前｜`skills/stage-close/templates/AGENTS.md`｜照填出一份十节 AGENTS｜不填 WorkflowHub 事实。
- **输出 / 失败**：输出为模板文件与 JSON 条目；失败信号＝试填者填不出某节、占位符残留、或 JSON 解析失败。
- **边界 / 禁止改动**：不改 `skills/stage-close/SKILL.md`、`skill-bundle.json`（B1 写集）；模板里不出现 WorkflowHub 的模块名、路径、ADR 号；不设行数硬门。
- **依赖**：T002。
- **测试层级 / 技能**：纯文档（G-2）＋独立试填；`npx --no-install markdownlint-cli2 skills/stage-close/templates/AGENTS.md`。
- **场景 / 夹具或服务**：正常＝独立试填者按简报填出十节；反向＝删掉模板某一节后试填者明确停在该处（证明该节有判据）。
- **RED/GREEN 门禁命令**：`npx markdownlint-cli2 skills/stage-close/templates/AGENTS.md`
- **预期退出码**：G-2：客观检查预期 0；不执行 RED、不宣称目标 RED。
- **RED 目标失败**：ORACLE-AGENTS-TEMPLATE；无代码 RED，按 G-2 用「删一节后试填者停在该处」作客观替代。
- **GREEN 判定器**：ORACLE-AGENTS-TEMPLATE；独立试填者只拿模板与简报能填出十节、无占位残留，独立判者逐节判「回答了该节的问题」。断言位置＝人读协议＋判者角色 `p20-template-judge`（本卡「验收 3」含该标签，可 `grep -c`）
- **证据**：`quality/evidence/convergence/A/acceptance/AC-A-003/` 的简报、`consumer-run/AGENTS.md`、判词。
- **覆盖上限**：不证明模板在真实项目长期可用；不证 `skill-bundle.json` 已含模板（缺口见未决事实③）。
- **停止 / 恢复**：试填卡住 → 回本任务补该节判据；JSON 条目字段缺 → 回本任务补，不跳过登记。
- **完成**：前置＝markdownlint 0、JSON 可解析；完成条件＝试填件十节齐、判者逐节通过、move-map 条目四字段非空。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-14；FR-A-002；AC-A-003。
- **输入**：`AGENTS.md` 十节结构；`skills/stage-close/templates/AGENTS.md` 目标路径；一份具名新项目简报。
- **文件 / 符号**：`skills/stage-close/templates/AGENTS.md`（新建）；符号＝十节标题。
- **动作**：写十节模板并登记 `move-map.json`；模板只放占位符与写法，不放 WorkflowHub 事实。
- **使用场景**：`next-project-author`｜新项目第一次写 AGENTS 前｜`skills/stage-close/templates/AGENTS.md`｜照模板填出十节。
- **输出 / 失败**：十节齐、可读；失败＝缺节、只填占位符、把 WorkflowHub 事实抄进去。
- **边界 / 禁止改动**：`AGENTS.md` 正文；`verify-structure.mjs`；`skill-bundle.json`。
- **依赖**：T001。
- **测试层级 / 技能**：纯文档（G-2）＋`markdownlint-cli2`。
- **场景 / 夹具或服务**：正常＝照模板填一份具名新项目；反向＝删一节或只留占位符。
- **RED/GREEN 门禁命令**：`npx --no-install markdownlint-cli2 skills/stage-close/templates/AGENTS.md`
- **预期退出码**：RED 1（缺节或占位符）；GREEN 0。
- **RED 目标失败**：ORACLE-AGENTS-TEMPLATE；断言＝十节齐且可读；缺节或只填占位符时失败。
- **GREEN 判定器**：ORACLE-AGENTS-TEMPLATE；同一命令退 0，且读者能照模板填出十节。
- **证据**：`quality/evidence/convergence/A/acceptance/AC-A-003/`。
- **覆盖上限**：只证明模板可用；不证明新项目实际采用。
- **停止 / 恢复**：模板缺节或含 WorkflowHub 事实时停，回本卡作者；不改 AGENTS 正文。
- **完成**：前置（不作完成条件）：`AGENTS.md` 十节可读。完成条件（只写效果）：模板十节齐、读者照填可用、`markdownlint` 退 0。

## 这一 Phase 怎么验收？

本节排在任务卡之后。四条验收，每个都是「开发完成后，一个没参与实现的子代理拿真实产物真用一遍」。

### 验收 1：AC-A-001 两个独立陌生人，只读新版答对五问并真走一条查询，只读 HEAD 至少答错两问

- **怎么验**：开发完成后，派两个互不通信、互不知道对方存在的上下文。`p20-cold-reader-new` 只读工作树新版 `AGENTS.md` 与五问；`p20-cold-reader-head` 只读 `git show 5d26676a:AGENTS.md` 导出的临时文件与同五问。两人都不许读其它文件，也不许被告知另一版存在。
  五问：①业务写在哪、技术写在哪、依赖朝哪边？②七个核心模块是什么，其中任意三个各说一条不能破的规则与一个真实调用方（判者核的是「这三行与文件原意一致」，不是「抄到某句」）？③一个新功能从开工到交付按什么顺序？④改旧功能之前先查哪四件事？⑤给一句具体业务问题（由写卡人预先写进证据目录的 `business-question.md`），你从哪个入口查、产出什么；并当场把这句话走到模块、领域规则、接口合同、真实用例或测试的入口，逐跳写出路径。
- **测试数据从哪来**：工作树 `AGENTS.md`；`git show 5d26676a:AGENTS.md` 导出的临时文件；写卡人事先写好的 `expected-trace.md`（预设四跳事实，只给判者、不给读者）。
- **怎样算通过**：新版五问全对；第⑤问的四跳路径逐跳可打开，且与 `expected-trace.md` 一致；HEAD 版至少 2 问答错或答「文件里没有」。两版答案单原样保存，读者之间无交叉。
- **证据是哪一份**：`quality/evidence/convergence/A/acceptance/AC-A-001/{cold-read-new.md,cold-read-head.md,business-question.md,expected-trace.md,verdict.md}`。
- **谁判**：`p20-cold-judge`，未参与实现与写卡；先在 `verdict.md` 记两个读者的上下文来源与「互不正看到、未被告知另一版」的声明；拿两版 `AGENTS.md` 的 sha256 与正文、两份答案单、五问定义、`business-question.md` 与 `expected-trace.md`，逐问记「答案→原文依据」，判「这份证据能否证明这几条需求被实现」，不判文风。
- **什么条件停手**：新版答错任一条或第⑤问有跳不通 → 回任务 2 改对应节，只重问受影响那一问；HEAD 版答对 ≥4 问 → 停，说明「缺的是写」不成立，按四类分诊交主会话。两条反假绿：答案单必须是本轮生成（带时间）；只判文件里有某句不判能不能复述，不算过；判者必须逐问引用原文行，不能只写「对」。
- **证明哪几条需求**：包A-1、包A-3、包A-4。
- **判据时点**：任务 2 完成后、Phase 审查之前。
- **现场来源**：本阶段任务 2 产出的新版 `AGENTS.md` 与 `git show` 的 HEAD 版。
- **下游角色**：`p20-cold-judge`｜与两个读者、实现者都不同上下文｜在 `verdict.md` 里逐问写「对/错＋原文依据」并落路径。
- **陌生人首步回放**：`p20-cold-reader-new` 第一步是打开新版第 1 节回答第 ① 问；`p20-cold-reader-head` 第一步是打开 HEAD 文件读第 1 节；两人各自停在哪一句都要抄原文（HEAD 预期停在「给 agent 的项目约定」之后，因为下面没有架构）。
- **回放钉 sha**：对新版 `AGENTS.md` 交付字节与 `git show` 导出的 HEAD 字节各算 `shasum -a 256`，写进 `verdict.md`；审查结束时对新版同一文件再算一次，两次必须相同；不同则逐条写差异与理由。

### 验收 2：AC-A-002 断任一本地链接检查器非 0 并点名

- **怎么验**：开发完成后，`p20-link-tester`（未参与实现）在干净工作树依次做四次，每次只改一处、用完恢复：① `CLAUDE.md` 一个锚改成 `#不存在的标题`；② 把 `AGENTS.md` 里指向交付总纲的那条链接改坏；③ 恢复后原样跑；④ 把 `CLAUDE.md` 三个锚改回旧名再跑一次（证明旧病会被抓）。
- **测试数据从哪来**：`tools/cli/verify-structure.mjs`、`AGENTS.md`、`CLAUDE.md` 的当前字节；改动用 `git diff` 留原件。
- **怎样算通过**：①②④ 退出码非 0，stderr 含 `ORACLE-AGENTS-LINK` 且点名被断的文件与锚；③ 退 0 且首行 `结构验收 PASS`。
- **证据是哪一份**：`quality/evidence/convergence/A/acceptance/AC-A-002/` 下按轮次命名：`r1-break-claude.output`、`r2-break-agents.output`、`r3-restored.output`、`r4-restore-old-anchors.output`，加 `verdict.md`；两轮演练各用独立轮次前缀，不覆盖旧件。
- **谁判**：`p20-link-judge`，未参与实现；判四次退出码与点名行是否与声明一致。
- **什么条件停手**：断链仍退 0 → 检查器没接上，回任务 1；恢复后非 0 → 检查器误报，回任务 1 收窄；不许为了绿删断言。
- **证明哪几条需求**：包A-3（本卡 FR-A-003）、包A-1。
- **判据时点**：任务 1 完成后、任务 2 开工前先跑一次（拿 RED/GREEN），Phase 审查前再跑一次断链演练。
- **现场来源**：本阶段任务 1 的新检查段。
- **下游角色**：`p20-link-judge`｜另一子代理、只看输出与 diff｜在 `verdict.md` 记四项实测与点名行。
- **陌生人首步回放**：`p20-link-tester` 第一步是打开 `CLAUDE.md` 找三个链接目标、抄下他第一眼看的那句；预期能直接看出 `#当前治理边界` 不是文件里的标题。
- **回放钉 sha**：对 `tools/cli/verify-structure.mjs` 与 `CLAUDE.md` 交付字节各算 sha256 写进 `verdict.md`，前后两次相同。

### 验收 3：AC-A-003 具名新项目照模板填出十节

- **怎么验**：开发完成后，`p20-template-filler`（未参与写模板、未读本仓其它材料）只拿任务 3 交付的模板文件与一份项目简报（具名新项目 `ledger-cli`：一句话定位、三个模块、两条铁律、四个目录），填出一份完整 `AGENTS.md`；填完交 `p20-template-judge` 逐节判。
- **测试数据从哪来**：模板路径与 `quality/evidence/convergence/A/acceptance/AC-A-003/project-brief.md`（由写卡人预先写好，不含 WorkflowHub 事实）。
- **怎样算通过**：填出件十节标题与模板一一对应；十个 `<>` 占位符全部替换或按模板写「不适用＋理由」；判者逐节说「这一节回答了它该回答的问题」，不能通过的是只有标题没有内容；判者另按三条判精简：每节只留完成该节所需的句子、不复制能从链接直接拿到的规则或命令清单、没有无信息量的套话。任一条不过即不通过（不设行数硬门，但「太啰嗦」是可判的不通过）。填出件落 `consumer-run/AGENTS.md`。
- **证据是哪一份**：`quality/evidence/convergence/A/acceptance/AC-A-003/{project-brief.md,consumer-run/AGENTS.md,verdict.md}`。
- **谁判**：`p20-template-judge`，未参与写模板与试填；判「这份填出件能不能被下一个项目直接用」。
- **什么条件停手**：某节填不出 → 模板该节缺判据，回任务 3 补；占位残留 → 模板没给「不适用」写法，回任务 3 补；判者说「能用但太啰嗦」→ 记录，不当作失败（不设行数硬门）。
- **证明哪几条需求**：包A-2。
- **判据时点**：任务 3 完成后、Phase 审查前。
- **现场来源**：本阶段任务 3 的模板字节。
- **下游角色**：`p20-template-judge`｜与模板作者不同上下文｜在 `verdict.md` 逐节写「通过/不通过＋理由」。
- **陌生人首步回放**：`p20-template-filler` 第一步是按简报填第 1 节；他停在哪一句抄原文（预期停在第一个 `<>` 占位符）。
- **回放钉 sha**：对模板与 `consumer-run/AGENTS.md` 各算 sha256 写进 `verdict.md`。

### 验收 4：AC-A-004 冻结面与既有绿测不变，既有红原样保留

- **怎么验**：开发完成后，`p20-regression-tester`（未参与实现）跑四条命令并逐条留输出：① `node tools/cli/verify-structure.mjs`；② `npx --no-install vitest run tests/contract/auto-recovery.test.mjs tests/contract/delivery-closeout-charter-contract.test.mjs tests/contract/stage-materials.test.mjs tests/contract/p4-unit-roles.test.mjs`，再跑 `npx --no-install vitest run tests/contract/rule-tables.test.mjs -t 'verify-structure 退 0'`（本任务改了检查器，这一条是它的具名回归断言；整文件另有 1 条既有红，不整跑）；③ `npx --no-install markdownlint-cli2 AGENTS.md CLAUDE.md skills/stage-close/templates/AGENTS.md`；④ 用一条只读脚本读 `AGENTS.md` 的结构读数并把脚本原文与输出一起留档（口径写死：索引表数据行＝表头与分隔行之外的 7 行；卡住表管道行＝含表头与分隔行的 6 行；`## 项目专业规范索引`、`## 用户看得见的话怎么说` 各 1 处；`kr-evid-001--…` ≥2、`kr-done-001--…` ≥1）。
- **测试数据从哪来**：工作树五个交付文件的当前字节；`git rev-parse HEAD` 的提交号写进证据。
- **怎样算通过**：①②③ 全部退 0（② 含具名断言那一条）；④ 另核 `docs/architecture/move-map.json` 新条目：`source`／`destination`／`responsibility`／`owner`／`consumer`／`delete_condition` 非空，`role` 为 `production`，`module_consumers` 与 `named_data_readers` 都是数组；⑤ 结构读数口径下：索引表数据行 7、卡住表管道行 6、两个冻结标题各 1 处、`kr-evid-001--…` ≥2、`kr-done-001--…` ≥1，脚本输出与口径一起留档。既有红（`dispatch-quality` 8 条、`n11` 3 条、`phase-team` 多条、`rule-tables` 整文件 1 条、`reference-audit` 1 条）在证据里另起一行记基线；开工前后各跑一次同一批命令，写清条数与失败签名，新增红即失败，不许只写「原样保留」。
- **证据是哪一份**：`quality/evidence/convergence/A/acceptance/AC-A-004/{verify-structure,vitest-green,markdownlint,structure}.output`、`baseline-red.md`、`verdict.md`。
- **谁判**：`p20-regression-judge`，未参与实现；逐条核退出码与读数，并核「既有红是否被误记成本次通过」。
- **什么条件停手**：任一条绿测变红 → 停，回对应任务；结构读数变化 → 停，回任务 2 恢复冻结面；把既有红写成绿 → 判未完成。
- **证明哪几条需求**：包A-1、包A-3、包A-4。
- **判据时点**：三个任务都完成后、Phase 审查前。
- **现场来源**：本阶段五个交付文件。
- **下游角色**：`p20-regression-judge`｜另一子代理、只看命令输出｜在 `verdict.md` 逐条记「期望/实际/结论」。
- **陌生人首步回放**：`p20-regression-tester` 第一步是跑 ① 并抄首行输出与退出码。
- **回放钉 sha**：对五个交付文件各算 sha256，与验收 1–3 的读数对齐。

### 哪些答案一律不算通过？

- 只跑 `verify-structure` PASS 就判本 Phase 完成（本轮反例正是「PASS 同时 6 处过期」）。
- 只判文件存在、只判标题数、只判 `grep` 命中，不判真实使用回放。
- 命令退 0 但输出为空；拿旧一轮答案单顶这一轮；拿实施者自述当证据。
- 把既有红（dispatch-quality/n11/phase-team）写成本次通过，或反过来归因本次。

### 碰页面的 Phase 另写哪六项？

不适用 —— 本 Phase 无页面、路由、组件或样式改动（写集无 `.tsx/.vue/.jsx`，仓库无 `apps/`）。

## 怎么验证？

`gate_cmd` 只作结构前置，不产验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 断链被检查器点名 | T001 | RED | `node tools/cli/verify-structure.mjs` 与 `1` | ORACLE-AGENTS-LINK 与 `AC-A-002/break-*.output` |
| 三锚可达、全链绿 | T001 | GREEN | 同一命令与 `0` | ORACLE-AGENTS-LINK 与 `AC-A-002/restored.output` |
| 只读新版答对五问 | T002 | GREEN | `npx markdownlint-cli2 AGENTS.md` 与 `0`；结构前置用 `node tools/cli/verify-structure.mjs` 与 `0` | ORACLE-AGENTS-COLD-READ 与 `AC-A-001/cold-read-*.md` |
| HEAD 字节至少答错两问 | T002 | 反向 | `quality/evidence/build-code/P2/readiness/readiness.txt` | ORACLE-AGENTS-COLD-READ 与 `AC-A-001/cold-read-head.md` |
| 新项目照模板填出十节 | T003 | GREEN | `npx markdownlint-cli2 skills/stage-close/templates/AGENTS.md` 与 `0` | ORACLE-AGENTS-TEMPLATE 与 `AC-A-003/consumer-run/AGENTS.md` |

- **覆盖上限**：本 Phase 证据最多证明「只读 AGENTS 能答对五问」「断链会被抓」「模板可试填」；不能证明真实项目长期不过期，也不能证明域文件 4 个文件的 7 行旧锚已修（不在写集）。
- **显式不覆盖**：`dispatch-quality` 8 条、`n11` 3 条、`phase-team` 多条既有红；`skills/knowledge-graph/SKILL.md` 的模块知识卡正文；stage-close 检查点接线（B1）。
- **风险**：冷读答不出（触发：新版任一问答错）。
- **影响**：读者仍要人带，需求 12 不成立。
- **缓解**：十节里的第 2、3、4、6、7 节各写「读者可当场复述」的短句，不写长段。
- **回滚**：原 writer 只撤回本卡受影响 hunk；最小可撤单元＝任务 3 的模板（独立文件）→ 任务 2 的 AGENTS → 任务 1 的检查器与 CLAUDE（一起撤，否则 CLAUDE 恢复旧锚后检查器立刻红）；回滚后跑 ①③ 两条命令确认回到基线。不可逆步骤：不适用——所有改动都是 Git 跟踪的仓内文件，仓库内文件的新增/修改/覆盖算可逆。预演结论：不适用＋理由同上；回滚五问在 `11-reconcile.md` 记实测。
- **持久状态恢复五问**：不适用 —— 本 Phase 会写的持久对象只有 Git 跟踪的仓内文件（按本卡回滚一行的定义算可逆），不删持久数据、不做外部通知、不做真实迁移，因此无第 5 层动作；恢复靠 `git checkout -- <path>` 回具名提交 5d26676a。
- **补救与交接**：无法回滚时由实施者修对应任务；承接人＝本 Phase 实施者（具名到执行单元），截止＝Phase 审查前；未指派写「未指派＋指派人＋指派时点」按缺口退回。
- **触发条件**：任一条 AC 判 `fail`，或 `verify-structure` 在交付字节上退非 0。
- **预演失败**：① 若 `p20-cold-reader` 在任务 2 完成后答错第 ③ 问（新功能顺序），实施者会看到答案单里「文件只写了要做合同，没写顺序」；在 Phase 审查前停，回任务 2 第 6 节补步骤。② 若 `p20-link-tester` 在断 `AGENTS.md` 链接后仍看到退 0，实施者会看到输出首行仍是 PASS；在 Phase 审查前停，回任务 1 检查段。

## 下一消费者拿什么继续？

- **下游**：B1 拿 `tools/cli/verify-structure.mjs` 的新检查段与 `skills/stage-close/templates/AGENTS.md` 接 stage-close 检查点；E 拿第 3 节 7 行核心模块表补已选模块条目；主会话拿本卡四项 AC 的通过条件并 spec。残余/未闭环：域文件 4 个文件的 7 行旧锚（owner 代码改动域/后端域）、模块知识卡节（C）、模板是否进技能包（B1）。
- **没有可交接的已核实事实时写 N/A**：本例有，见上。

## 派发预算

- **各次派发做什么**：写卡阶段（本实例）＝一次同源审查、一次外源审查、一次首卡六项回读、一次陌生人首步回放；执行阶段＝一个实施者＋一个独立测试者＋一个审查者（三角色），不在本卡计次。
- **哪一段与谁并行**：任务 1 与任务 3 的模板起草可并行（写集不重叠）；任务 2 必须等任务 1 的检查器绿。本卡与 C 包只共享「指针目标」，不共享写集。
- **超过预算写理由**：无超过；若外源审查不可用，记 `unavailable` 并继续，不增派同族冒充异源。
- **审查轮次**：一次整卡审（本 Phase 卡不进 make-decision 的规格审，按内核 R1 只做首卡回读与一次 Phase 审）。
- **回读不属于派发预算**：首卡六项回读按 `skills/phase-maker/SKILL.md` 的回读契约单列，不计入本节次数。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md`（本包不写 spec；主会话并 spec 时按包A 行登记 FR-A-001…FR-A-004）
- **写入集**（推荐，不校验）: `AGENTS.md`、`CLAUDE.md`、`tools/cli/verify-structure.mjs`、`skills/stage-close/templates/AGENTS.md`、`docs/architecture/move-map.json`
- **Dependency**: P1
- **依赖**: P1
- **Consumer**: 所有 agent、CLAUDE.md、B1（stage-close 检查点）、E（模块条目）、后续项目作者
- **消费者**: 所有 agent、CLAUDE.md、B1（stage-close 检查点）、E（模块条目）、后续项目作者
- **gate_cmd**: `node tools/cli/verify-structure.mjs`
- **oracle**: ORACLE-AGENTS-LINK；断言位置＝人读协议＋判者角色 p20-link-judge（本卡「验收 2」逐条核四项退出码与点名行）；另两条人读判定器 ORACLE-AGENTS-COLD-READ（判者 p20-cold-judge）与 ORACLE-AGENTS-TEMPLATE（判者 p20-template-judge）见验收 1、3
- **evidence_path**: planned: `quality/evidence/convergence/A/acceptance/index.json`
- **STOP**: 冷读新版答错、断链仍退 0、冻结面读数变化、或既有绿测变红时停对应任务，回本卡任务 1/2/3；承接人＝本 Phase 实施者；不绕过、不降验收。
- **覆盖 AC**: AC-A-001、AC-A-002、AC-A-003、AC-A-004（含包A-5 的链接与登记面）
- **Done**: 前置（不作完成条件）：`node tools/cli/verify-structure.mjs` 退 0、markdownlint 退 0、结构读数与冻结面一致。完成条件（只写效果）：AC-A-001 新版五问全对且 HEAD 反例成立；AC-A-002 四次断链/恢复读数与点名行齐；AC-A-003 试填件十节齐并被判者接受；AC-A-004 绿测不变、既有红原样保基线。任一未执行记 `incomplete` 并写判者、协议与证据落点；不得记 Done。

## AC 状态

- AC-A-001: pass — `quality/evidence/build-code/P2/acceptance/AC-A-001/verdict.md`
- AC-A-002: pass — `quality/evidence/build-code/P2/acceptance/AC-A-002/verdict.md`
- AC-A-003: pass — `quality/evidence/build-code/P2/acceptance/AC-A-003/verdict.md`
- AC-A-004: pass — `quality/evidence/build-code/P2/acceptance/AC-A-004/verdict.md`
