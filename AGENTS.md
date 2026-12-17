# AGENTS.md

十节：项目是什么→这是什么项目；架构规则→架构规则；目录与核心模块→目录怎么分；从业务问题查模块→从业务问题查模块；路由表→项目专业规范索引；新功能怎么做；旧功能怎么改；铁律→现在守什么边界；干活规矩与停机→干活的规矩；沟通与更细文档→用户看得见的话怎么说。

## 这是什么项目

- workflowhub：供命令行 AI 助手复用的开发工作流编排工具。
- 不做什么：不新增第二套流程控制面，不做全仓迁移；构建基准是[宪法](CONSTITUTION.md)，改动逐条对照[检查清单](constitution-checklist.md)。
- 个人研究用途，2026-10-28 已定。

开工前三份必读：产品原则 [specs/Principles/README.md](specs/Principles/README.md)（十五条，从真实失败里长出来）；[标准工作方法](docs/standard-workflow.md)（当前路线、持续授权、测试与质量、收口边界）；[交付与收口总纲](docs/delivery-closeout-charter.md)（五件正文入口与读取时机）。

## 架构规则

业务在内，技术在外，依赖朝里。

- 业务在内：规则与合同住 `specs/`，纯判断住模块 domain 内层；样板是零 import 的 [reuse-rule](src/capture-settlement/domain/reuse-rule.mjs)，旧 [output-reuse](runtime/interface/output-reuse.mjs) 只是兼容桶。
- 技术在外：CLI、存储、命令采集、审查 provider 都是外层；内层不 import 它们，不读环境，不发 IO。
- 依赖朝里：外层 → 内层，内层不知道外层存在；唯一装配点是 [stage-runtime](tools/cli/stage-runtime.mjs)。
- 公共面恰七类（第 8 节）；违反信号＝内层出现路径、回执或框架 import，结构审查当场能看见。
- 五条规则正文见 [specs/backend/architecture.md](specs/backend/architecture.md)；七类公共面与合同读法见 [specs/api/contract.md](specs/api/contract.md)。
- 碰模块先写三行、三问看答案：[碰一个模块先判（三行记录）](specs/backend/architecture.md#碰一个模块先判三行记录)与[维护性三问：这一次的答案](specs/backend/architecture.md#维护性三问这一次的答案)；字段与判法只在正文写一次，本行只指路。

## 目录怎么分

`src/` 业务模块三层（domain/ports/usecases）；`runtime/` 生产运行时与适配器；`tools/cli/` 人工/CI 入口；`workflows/` 阶段入口（make-decision、build-code）；`skills/` 可搬运技能。
`specs/` 七域规则与合同；`docs/` 方法、ADR 与架构登记；`tests/` 跨模块测试；`config/` 配置模板；`contracts/` 记录字段合同；`fixtures/` 检查器坏样例；`metrics/` 旧指标 schema。
`core/`、`scripts/` 是历史兼容区，保持原位；`graphify-out/` 是生成物不手改；`skills/legacy/` 是只读历史归档，不是活动技能；`skills/legacy/2026-12-14-original/` 保存转正前全量原件与逐文件 manifest，`workflows/start-task`、`workflows/build-task`、`workflows/build-prd` 已退役、原件在 `skills/legacy/2026-12-14-original/workflows/retired/` 下，`workflows/build-plan`、`skills/decision-maker`、`skills/phase-maker` 已于 2026-12-18 退役、原件在 `skills/legacy/2026-12-14-original/` 下；目录职责唯一事实是 [move-map](docs/architecture/move-map.json)，新增文件先登记。

### 核心模块

| 模块 | 业务用途 | 一条不能破的规则 | 真实调用方 | 细节去哪读 |
| --- | --- | --- | --- | --- |
| `runtime/interface/runtime-facade.mjs` | 七类公共行为的唯一公共面 | 非七类行为在委托前抛错，facade 只转交不写状态 | `tools/cli/stage-runtime.mjs` · `invokeRuntimeCommand` | `specs/api/contract.md` |
| `tools/cli/stage-runtime.mjs` | 唯一 CLI：解析行为与动作、装配任务上下文 | 一个公共行为只能带一个 `--action=` | `README.md` 的「跑一条真实命令」 | 运行 `--help` 与模块头注释 |
| `runtime/task/task-handle.mjs` | 认证打开任务、做受保护记录读写 | 历史任务只读，`task.json` 打开后不可变 | `runtime/stage/stage-context.mjs` · `bootstrapStage` | 模块头注释（无书面合同） |
| `runtime/interface/run-command.mjs` | 真实命令采集：先写输出再写回执 | 失败保留真实退出码，不伪造 0 | `runtime/task/task-handle.mjs` · `captureCommand` | `tests/contract/narrow-tool-run-command.test.mjs` |
| `src/capture-settlement/domain/reuse-rule.mjs` | 捕获输出能否复用的唯一判断 | 零 import、纯判断；失败/超时/取消永不判复用 | `tools/cli/stage-runtime.mjs` · `captureOutputSettlement` | 模块合同 `CAPTURE_SETTLEMENT_CONTRACT`；旧 `runtime/interface/output-reuse.mjs` 仅兼容桶 |
| `src/decision-chain/domain/commitment-rule.mjs` | 旧链承诺来源的纯判断 | 零 import、纯判断；顺序编排归用例，读取归端口 | `src/decision-chain/usecases/check-commitment.mjs` · `checkCommitment`（生产入口 `tools/cli/check-decision-log-chain.mjs` 只做 warning 映射） | `specs/modules/decision-chain.md`；合同 `DECISION_CHAIN_CONTRACT` |
| `runtime/evidence/storage-root.mjs` | 全局存储根与配置路径的唯一 owner | 配置路径只有一条解析链，拒绝旧「项目 tasks 根」语义 | `tools/cli/stage-runtime.mjs` · `resolveStorageRootDetails` | `README.md` 的「配置」 |
| `runtime/task/task-store.mjs` | `facts.jsonl` 的唯一写入面 | 单写面、持锁，同一键替换而不是追加 | `tools/cli/stage-runtime.mjs` · `writeStageRow` | 模块头注释（无书面合同） |

## 从业务问题查模块

输入：一句业务问题，写清动作（做什么）、对象（对哪个业务对象）、失败信号（做错时看到什么）。
输出：一张模块知识卡，字段与判据见[模块知识卡](skills/knowledge-graph/SKILL.md#模块知识卡)。

| 找什么 | 只认这里 |
| --- | --- |
| 模块与入口 | 第 3 节的核心模块表；目录职责见同一节的 move-map |
| 领域规则 | 第 5 节七域索引 → 该域 `README.md` 的五列表 |
| 接口合同 | [specs/api/contract.md](specs/api/contract.md)（七类公共面与合同读法） |
| 真实用例 | `git grep -n '<符号>' -- runtime tools workflows tests`，逐条标生产/测试/动态未知 |
| 决策与理由 | `docs/adr/`，一条决策一个文件 |
| 模块文档 | [模块文档索引](specs/modules/index.md)：现行卡见索引：[捕获输出复用](specs/modules/capture-settlement.md)与[决策链承诺来源](specs/modules/decision-chain.md)（以索引为准）；状态读取只有[归档示范卡](specs/archive/clean-architecture-core-usage-20261210/modules/task-draft-status-projection.md)（只读），命令回执只有模块表，均按索引状态三态判「当前无现行卡」；新增或改动模块时同批补索引行与 `GLOSSARY.md` 术语 |

### 四种写处（先定归属，再动笔）

面对一个没标分类的变更，先按对象选唯一写处；同一处只有一个写主，别用另一层代写。

| 变更对象 | 唯一写处 | owner | 更新触发与退出条件 |
| --- | --- | --- | --- |
| **词义**、作用域、边界 | `GLOSSARY.md` 的当前词条，写法见 [词表 Rules](skills/grill-with-docs/GLOSSARY-FORMAT.md#rules) | 该业务上下文领域负责人 | 含义确有变化才改；无引用且已失效才删旧词；替代词可用后才退旧指针 |
| **模块**用法、入口、用例、四样 | `specs/modules/` 里的原卡（文件名按模块名） | 模块 owner | 真实入口、用例或合同变化时同批改卡；替代卡可打开后才退旧指针 |
| **项目规范**导航、索引、归档范围 | 本节与[模块文档索引](specs/modules/index.md) | 项目规范负责人 | 现行卡增减时同批核索引与导航；归档只保历史入口，不承担现行职责 |
| **专业**规则、公共约定 | 域表指向的原规范（第 5 节索引 → 该域 README → 正文） | 专业事实负责人 | 规则或公共约定变化时改原规范；精确约定由代码合同 owner 就地修；当前调用者切换后才退旧约定 |

任一层缺失时，独立读者必须点出缺哪一层和它的 owner，不能拿另一层的正确内容补足。

- `grep` 0 命中不等于不存在：换符号名、路径与测试再查，仍 0 才记 unknown。
- 图只作提示，不作质量许可；与源码冲突时以当前源码为准。

## 项目专业规范索引

各域 owner 维护本域 README 的五列表（外部引用行只放实质源指针）。
本表一域一行、只放指针，不写规则正文。

| 域 | 实质源入口 | 何时读 / 谁读 |
| --- | --- | --- |
| 设计 | [设计域规则表](specs/design/README.md) | 出页、设计准备与独立设计审查前；规划/实现 agent、design-review caller |
| 前端 | [前端域规则表](specs/frontend/README.md) → [前端工程正文](specs/frontend/frontend.md) | 前端交互准备、实现与验收前；实现/审查 agent；导航不改 HTML/renderer |
| 后端 | [后端域规则表](specs/backend/README.md) | 模块/依赖/存储/并发选择前；实现与代码审查者 |
| 接口 | [接口域规则表](specs/api/README.md) | public 调用、校验、错误与兼容选择前；CLI/task 调用者 |
| 验收 | [验收域规则表](specs/acceptance/README.md) | oracle、用例、证据与完成判读前；独立测试/OCR/build-code 终末 |
| 代码改动 | [代码改动域规则表](specs/code-changes/README.md) | 动代码、改接口、加技能或交记录前；实现/审查 agent |
| 外部引用 | [整包记录样张](skills/external/README.md)（采用卡；逐项台账已随任务归档，只读） | 新增或变更外部内容前；采用卡与登记 owner、后续卡与独立 reader |

审查点、合同与配置路由：先读 [wh-review 五问一屏](skills/wh-review/SKILL.md#五问一屏) 与[配置与入口](skills/wh-review/SKILL.md#配置与入口)。

## 新功能怎么做

1. 定域：读第 5 节，逐条核适用域的规则表，写下命中的规则与因此改了什么。
2. 出卡：按第 4 节出一张模块知识卡；缺段写「未证」与 owner，不进入实现。
3. 定合同：写清调用方、输入、错误与兼容策略，落在 `specs/api/contract.md` 或该模块合同的同一处。
4. 先写测试：先拿真实失败的目标测试（命令、退出码、原输出），再动实现。
5. 实现内层：只改允许写集里的最小纵切，错误明确暴露，不吞异常。
6. 接外层并自检：接公开入口与真实消费者，跑声明的测试面，贴原始输出。

## 旧功能怎么改

先查四件：

1. 有没有测试？没有，先补一条能复现当前行为的测试。
2. 有没有 ADR 或域规则约束？读 `docs/adr/` 与第 5 节的规则表，再动手。
3. 谁在调用？`git grep -n '<符号>' -- runtime tools workflows tests`，逐条标生产/测试/动态未知。
4. 会碰哪些边界？列出接口、状态、资源生命周期与兼容期。

历史实现不是许可证；照抄旧模式前先确认它现在还成立。改动的规则与审查问句见 [specs/code-changes/README.md](specs/code-changes/README.md)。

## 现在守什么边界

- **事实不是许可证**：审查、测试、证据、历史都是事实；`unknown`／`unavailable`／`incomplete` 不挡同任务修复，但质量缺失不能声称为完成。
- **public runtime 只有七类**：`doctor`、`status`、`run`、`review`、`verify`、`confirm`、`authorize`。其余只能是私有实现，不当公共流程节点。
- **新增机制先登记**：职责、真实 consumer、owner、测试、删除条件。没有当前消费者的重复控制面不新增。
- **报告不可变**：保留 provenance 与失败原件；摘要不覆盖来源，provider 失败不冒质量通过。
- **post 的 make-decision 可写读** `decision-log.md`、`spec.md`、`prd.md`、`tasks/T*.md`、纯指针 `phases/index.md` 与索引内独立 Phase；路线终点：小改动在 make-decision 内交付，普通由 make-decision 写规格与 Phase 后交 build-code，规划交 PRD 与具名任务；复杂路线不再接受新选档，历史复杂任务只读接管。
- **转正与退役**：2026-12-14 转正 33 个技能与 make-decision、build-code 两个工作流；`start-task`、`build-task` 退役；2026-12-15 `build-prd` 退役，规划路线走 make-decision 的 planning flow；2026-12-18 `build-plan`、`decision-maker`、`phase-maker` 退役，现役规格/Phase 归 spec-maker 与 spec-plan，派发/冷读模板归 unit-kernel；现役代码 Phase 同源审查合并为一位独立审查者在同一冻结 packet 读 `review` + `simplicity-guard`（含 Standards、Spec、正确性、生命周期、安全、消费者与测试强度），`architect-code-review` 仅供显式诊断与历史结果解读。
- **审查配置按合同名**：`wh_review.stages` 只认 `direction`、`detail`、`spec-maker`、`task-maker`、`code-phase`、`terminal` 六个合同名，不接受阶段名、`mode` 或 `non_stage`；其中 `terminal` 仅供只读历史复杂任务兼容。
- **普通与小改动无整树终末审**：取消 `review_scope=terminal` 与 build-code 对外 `stage-handoff`；跨包需求绑定最后真实消费者 Phase 做集成首验与 `AC-BOUND-001/002` 最终字节首验，build-code 收口聚合各 Phase 结论后直接进 `stage-close`。
- **task 目录只留** `task.json`、`facts.jsonl`、`quality/reviews/`、`quality/tests/`、`index.json` 与必要证据；不建第二套进度权威。
- **版本、归档与权利**：引用版本、归档绑定、权利或失败证据前，先读 [KR-EVID-001](specs/acceptance/evidence.md#kr-evid-001--分开版本事实归档绑定与权利)；经验规则退役或完成声明前，先读 [KR-DONE-001](specs/acceptance/done.md#kr-done-001--只退出已承接的对应规则)。

## 干活的规矩

- 重活交子代理，主上下文只收摘要与原件指针。
- 质量裁决由独立来源、独立上下文产出，禁止自判。
- 审查点按 [wh-review](skills/wh-review/SKILL.md) 的合同选路：文档异源走 third-review，代码异源走 OCR，两族不互换；测试由 run-phase 单派；同一审查点只做一次，测试与代码审读同一冻结 S0，修复后只复测受影响面，不重开整轮审查。
- 主会话只给执行者 brief；执行者自派二级审查与测试，回传直接回执行者，主会话不代派、不转述。
- 执行者不直接找用户；真歧义交主会话用 talk 问一次，答复回同一执行上下文。
- 派发写四要素：目标、边界、输入引用、可检查结果。格式见
  [build-code 的 Task graph 段](workflows/build-code/SKILL.md#task-graph-与-context-pointers)
  写明它的形状。
- 同一处只有一个写主：派发前写清这一处谁写、谁是接手人、接手从哪一步继续，
  并列出这次派发的共享资源（同一运行根、同一快照、同一仓库目录、同一输出文件）；
  同一文件的不同字段也算共享，由原持笔人串行，后写者开工前重读前写者当前字节。
  规则正文见 [unit-kernel 的 R2](skills/unit-kernel/SKILL.md)。
- 等外部结果按事件：不重复同一参数的查询，不 sleep 空等；
  等待期间只做不写共享资源的活，拿到结果才继续。
  规则正文见 [build-code 长任务段](workflows/build-code/SKILL.md#长任务怎么控制)。
- 子代理回传固定六项：任务；结论与状态；已做与未做；产物或原件引用；
  失败与限制；下一消费者动作。
- 写共享文件前核真实状态、前后写者与现有锁，见
  [simplicity-guard](skills/simplicity-guard/SKILL.md)。
- 跨 Phase 只核本 Phase 声明写集；独立审查按真实 `git diff --name-only` 比对。
- 交给用户的交接只列用户独占的决定、授权、不可逆动作，或只有用户能给的凭证；
  逐项给推荐、理由和不答后果。其余授权内的活自己继续。
- 单元复盘：一个任务分节、一个包、一个 Phase 的设计与执行完成时，当场按
  [stage-reflection](skills/stage-reflection/SKILL.md) 记一条；阶段末只汇总。
  规范沉淀跑 [norm-sync](skills/norm-sync/SKILL.md)；引用版本、归档绑定、权利或失败证据前，
  先读 [KR-EVID-001](specs/acceptance/evidence.md#kr-evid-001--分开版本事实归档绑定与权利)。

### 卡住与升级

- 按下表确需用户决定时，先用日常语言写清「现在卡在哪、为什么不能继续、有几条路、每条路的代价与风险」，并给出可以直接回复的选项；不把非阻塞缺资源升级成问人。
- 阶段缩写、AC 编号、内部值等需材料背景的术语不能作为唯一说明。
- 同一失败反复或一轮没有新事实时，先停重复动作，再做三检查：查根因、看验收或测试是否过度复杂、给更简单替代；仍有解就自动深研、换假设或方法或独立上下文、修正 Phase 内任务并继续，原失败原件保留；耗时与失败次数本身都不撤销授权，无新事实不是完成。不设次数或时长上限。
- 四类分诊只以下表为准；只有改 AC 或方向、用户独占的阻塞资源、必须由人承担严重风险三类才停相应路径，其余安全工作继续。每类处置写清谁接手、从哪一步继续；只写「已处理」或只写「停了」不算处置。

| 分类 | 判定条件 | 处置 |
| --- | --- | --- |
| 非阻塞缺资源 | 非阻塞缺资源，不阻塞整任务声明交付与 AC 判定 | 先停重复动作，完成上文三检查后换假设或方法或独立上下文，记 `incomplete` 继续；不问人、不弹三选项；保留原失败原件；接手人是本 Phase 原执行者，继续点是本 Phase 还没跑完的那一面 |
| 用户独占阻塞资源 | 资源用户独占，且阻塞整任务声明交付或 AC 判定 | 完成上文三检查后，问一次并给可直接回复的选项；停该路径等答复，其余安全工作继续；保留原失败原件；接手人是主会话，继续点是收到答复后回同一执行上下文 |
| 改 AC 或方向 | 根因表明必须改 AC 或方向 | 停该 AC 路径，把简化验收或改方向的选项交原 owner；保留原失败原件；接手人是原决定人，继续点是该 owner 重定验收之后 |
| 严重风险 | 修复需要人承担超出既有授权的严重风险 | 停该路径，等人承担风险或改走低风险路径；保留原失败原件；接手人是按既有授权链有权承担该风险的人（不一定就是用户），继续点是风险被承担或改走低风险路径之后 |

- 适用范围：本条只适用于外部依赖的不可重试失败与非受控反馈路径；不可重试类为许可或授权被拒绝、权限不足、密钥或登录失效、输入非法、真实资源或真环境不存在。不可重试失败第一次出现即零重试，立即记 `unavailable`／`incomplete`、原因与恢复条件并停该外部失败路径，其余安全工作继续；只有表中用户独占且阻塞整任务声明交付或 AC 判定时才问一次，其余在 Phase 记录里报告，不中途问人。用户给新答复即复位，时间不构成复位条件。
- 排除与前置：审查 provider 不可用、失败、超时、取消、无效输出、零成功路或空 findings 不属于上述停机范围，继续按 wh-review 与 `docs/standard-workflow.md` 既有口径处理：如实记 unavailable／incomplete、不换执行者、保留检测输出与原始失败、其余安全工作继续；不因此限制审查并发或轮次，也不按任何时长停止审查；同一不可用事实记录一次即可。

## 用户看得见的话怎么说

先给结论、短句、主动语态、一次一个动作、不用术语与内部编号；
非用不可当场解释。默认读者是没读过本项目、注意力有限的人。
完整写法见 [Talk 的用户可见说话方式](skills/talk-with-zhipeng/SKILL.md#用户可见的说话方式)。

### 更细的文档在哪

| 要看的 | 入口 | 什么时候读 |
| --- | --- | --- |
| 项目说明 | [README.md](README.md) | 安装、接入、发布边界前 |
| 术语 | [GLOSSARY.md](GLOSSARY.md) | 命名与沟通前 |
| 决策与理由 | `docs/adr/`（一条决策一个文件） | 改旧功能、动边界前 |

唯一进度来源是认证 worktree 的 `specs/<task-id>/` 当前材料与外置 task facts；
`docs/archive/retired-root-progress/` 只读保留旧过程文件，不当进度来源。
