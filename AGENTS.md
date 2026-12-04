# AGENTS.md

给 agent 的项目约定。开工前读一遍；细节都在指针后面，不在本文件。

## 这是什么项目

- workflowhub：供命令行 AI 助手复用的开发工作流编排工具。
- 构建基准是宪法 [CONSTITUTION.md](CONSTITUTION.md)，
  改动逐条对照 [constitution-checklist.md](constitution-checklist.md)。
- 个人研究用途，2026-10-28 已定。
  权利、版本与归档绑定沿
  [KR-EVID-001](specs/acceptance/evidence.md#kr-evid-001--分开版本事实归档绑定与权利)。

## 开工前必读这三份

1. **产品原则**：`specs/Principles/README.md` —— 十五条，从真实失败里长出来的。
   README 是五列表，只导航；正文按类别分在组文件里（与 `specs/code-changes` 同形）。
   调研和设计前必读。不读就会重复已犯过的错：2026-11-28 审计五个已完成任务，
   81 个新增机制里只有 24 个真在跑，当时没人知道。
   把一条需求翻成意图之前，逐条看这条意图会不会违反；命中哪条、为什么，就说在那句话里。
   文件读不到时写「无原则可查」加 owner，不假装查过。
2. **[标准工作方法](docs/standard-workflow.md)** —— 当前路线、持续授权、
   测试与质量、证据只留原始件、收口边界。
3. **[交付与收口总纲](docs/delivery-closeout-charter.md)** —— 五件正文入口与读取时机。

## 干活的规矩

- 重活交子代理，主上下文只收摘要与原件指针。
- 质量裁决由独立来源、独立上下文产出，禁止自判。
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

## 用户看得见的话怎么说

先给结论、短句、主动语态、一次一个动作、不用术语与内部编号；
非用不可当场解释。默认读者是没读过本项目、注意力有限的人。
完整写法见 [Talk 的用户可见说话方式](skills/talk-with-zhipeng/SKILL.md#用户可见的说话方式)。

## 什么时候停、什么时候问人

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

## 专业规范在哪

七个域，每个域一张五列规则表；**做该域的活之前读那张表**。

| 域 | 入口 | 什么时候读 |
| --- | --- | --- |
| 设计 | [设计域](specs/design/README.md) | 出页、设计准备、独立设计审查前 |
| 前端 | [前端域](specs/frontend/README.md) | 前端交互准备、实现、验收前 |
| 后端 | [后端域](specs/backend/README.md) | 选模块、依赖、存储、并发前 |
| 接口 | [接口域](specs/api/README.md) | public 调用、校验、错误、兼容前 |
| 验收 | [验收域](specs/acceptance/README.md) | 定 oracle、用例、证据、完成判读前 |
| 代码改动 | [代码改动域](specs/code-changes/README.md) | 动代码、改接口、加技能前 |
| 外部引用 | [外部引用](skills/external/README.md) | 新增或变更外部内容前 |

索引页在 [项目专业规范索引](#项目专业规范索引)，一域一行，只放指针。

## 目录怎么分

`runtime/` 生产运行时；`tools/cli/` 命令行工具；`skills/` 可搬运技能；
`workflows/` 阶段入口；`tests/` 跨模块测试；`config/` 配置。

`core/`、`scripts/`、顶层 `schemas/` 是历史兼容区，保持原位。
新增文件先在 `docs/architecture/move-map.json` 登记职责与消费者。

## 现在守什么边界

- **事实不是许可证**：审查、测试、证据、历史都是事实；`unknown`／`unavailable`／
  `incomplete` 不挡同任务修复，但质量缺失不能声称为完成。
- **public runtime 只有七类**：`doctor`、`status`、`run`、`review`、`verify`、
  `confirm`、`authorize`。其余只能是私有实现，不当公共流程节点。
- **新增机制先登记**：职责、真实 consumer、owner、测试、删除条件。
  没有当前消费者的重复控制面不新增。
- **报告不可变**：保留 provenance 与失败原件；摘要不覆盖来源，provider 失败不冒质量通过。
- **post 的 make-decision 可写读** `decision-log.md`、`spec.md`、纯指针
  `phases/index.md` 与索引内独立 Phase；
  轻档理由见 [ADR-0051](docs/adr/0051-light-tasks-complete-inside-make-decision.md)。
- **task 目录只留** `task.json`、`facts.jsonl`、`quality/reviews/`、`quality/tests/`、
  `index.json` 与必要证据；不建第二套进度权威。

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
| 外部引用 | [整包记录样张](skills/external/README.md)、[逐项台账](specs/archive/workflowhub-ui-frontend-release-20261020/prd.md#外部引用逐项台账) | 新增或变更外部内容前；采用卡与登记 owner、后续卡与独立 reader |

## 入口文件

- 项目说明：[README.md](README.md)
- 设计宪法：[CONSTITUTION.md](CONSTITUTION.md) · [检查清单](constitution-checklist.md)
- 术语表：[GLOSSARY.md](GLOSSARY.md)
- 唯一进度来源：认证 worktree 的 `specs/<task-id>/` 当前材料与外置 task facts。
  `docs/archive/retired-root-progress/` 只读保留旧过程文件，不当进度来源。

## 复盘：每个单元、每个阶段都要做

复盘不是可选项。**单元完成和阶段结束各有一个固定触发点**，
都跑 [stage-reflection](skills/stage-reflection/SKILL.md)。

### 单元完成时：当场记一条

**触发点只有一个：单元完成那一刻。** 单元只有三类，各由自己的收尾写：

| 单元 | 谁写 |
| --- | --- |
| 一个任务分节完成 | task-maker 收尾 |
| 一个包完成 | 该包的收尾者 |
| 一个 Phase 的设计与执行完成 | run-phase 收尾（设计侧不单独发记录，信号并进同一条） |

**阶段不是单元**：阶段末只汇总，不另记一条。
**Phase 执行完也是单元完成**，不因为它是“执行的”就跳过。

作者当场写，不等到阶段末，顺序不跳步：

1. **先发摘要**：聊天里发不超过五条，每条一句、结论先行，末尾给记录路径。
2. **再写五问**：一条记录落在任务根 `quality/evidence/reflection/`，
   五问一行写全（问题｜以前有没有｜实际改了什么｜为什么不用更高层｜怎么证明）。
3. **按指针读回**：写完当场打开「怎么证明」里的路径读一次；
   读不到就把该条判未完成，并保留真实失败。

记录另答三句：哪条读数变了（原读数→现读数）、哪个候选被驳回、下次改什么。
前两句至少一句给实，另一句确实没有写「无」加具名理由。

**缺一条记录只让该单元判未完成，不拦后续工作。**

### 阶段结束时：跑完整收口

主会话按 [stage-reflection](skills/stage-reflection/SKILL.md) 的五步走：

1. 归纳本次会话里真实发生的事（不可见或截断的写 `unknown`，不推断）。
2. 分类归口：检查候选、经验、待办四类各自处理，不互相替代。
3. 记录阶段成本：整个 stage 末一次，首笔带 `--start-ref`；每 Phase 不触发。
4. 按 [stage-handoff](skills/stage-handoff/SKILL.md) 发布交接并读回真实路径。
5. 报告：逐条列真实尝试、阻塞、提供者和恢复条件；不宣称完成。

### 规范与经验怎么沉淀

- build-code 每 Phase 收口、verify 终末、写经验前、任务收口前，
  以及任一域 README 五列表的规则状态或锚点变更后，执行
  [norm-sync](skills/norm-sync/SKILL.md)：已独立验证的变化进原专业源或索引；
  未解判断保原待办，partial 缺口不冒完成。
- 经验规则退役或完成声明前，先读
  [KR-DONE-001](specs/acceptance/done.md#kr-done-001--只退出已承接的对应规则)。
- 引用版本、归档绑定、权利或失败证据前，先读
  [KR-EVID-001](specs/acceptance/evidence.md#kr-evid-001--分开版本事实归档绑定与权利)，
  由验收域 owner 维护。
- 检查器与交付事实的字段登记（`gap_codes`、`gate_unbound`、`claim_codes` 等）
  不进本文件：定义在代码里，用 `grep` 查。
