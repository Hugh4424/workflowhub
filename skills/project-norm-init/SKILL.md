---
name: project-norm-init
description: 规划、实施或验收需读取设计、前端、后端、接口、验收规范时，按真实起点定位唯一专业源与 owner，接线并显露各类缺口。
---

# Project Norm Init

build-plan 设计准备、build-code 每 Phase 开工及终末验收准备时，按本次职责读设计/前端/后端/接口/验收五类规范；UI 细分仍保八类职责。build-prd 作者经现有 readiness/render 方法消费本入口的来源指针。
本入口只做三件：定位当前唯一实质来源、接线原专业 owner、显露缺口。它是 no stage、no gate 的可搬运方法，不执行产品 UI，不打 quality score。

## 规则的建与读

- **规则表**：`specs/<域>/` 下含逐字五列表头（`| 规则 | 正文锚点 | 靠什么强制 | 状态 | 什么时候读 |`，由 `node <workflowhub 包根>/tools/cli/rule-tables.mjs init` 生成）的 `.md`。**声明**：`AGENTS.md` 里指向该文件的链接；带 `#` 的是正文引用，不是表指针。AGENTS 里任何 `specs/` 链接若既不是规则表、也不是任何已登记行的正文，检查器报 `TABLE_INVALID`；只按链接认，不按表头认。
- **读写**：先 `init --root <项目根> --domain <域>`（create-only、幂等），再 `lookup --root <项目根> --domain <域>` 取行。机械动作只跑一次：`check` 一次拿全部违规与行数，`lookup` 只对本次适用域；不逐类重复取行。读序固定为 AGENTS 指针 → `specs/<域>/` 五列表 → 命中行锚点 → 唯一正文，不按技能里的默认文件路径兜底读第二处。
- **三态**：写阶段（build-code 每 Phase、终末、reflection 前经 norm-sync）先建后读；缺表记 `结构不完整（rule_table incomplete）— <原始错误>` 与提供者，本类读结论记 `unavailable`，只停依赖该规则的选择，其余继续。只读阶段（build-plan、build-prd）不建：缺表记 `规则表未建（rule_table absent）` 并给 `init` 命令，表在而 0 行记 `no_registered_rule`；不写「找不到规范」。
- **写集**：结构只写最小集合（`specs/<域>/README.md` 与 AGENTS 指针行），不写任何规则正文；正文仍归原专业 owner 的真实写权限。
- 上述退出码与 `TABLE_INVALID` 由 `tools/cli/rule-tables.mjs` 与 `tests/contract/rule-tables.test.mjs` 强制，本技能不复述判据。

## 规范职责

先按上节确认该域规则表，再按本次职责取五类当前唯一实质来源；等价源优先，不机械生成五个文件。下表文件名只是缺同职责实质来源时的默认落点，有等价内容就复用原位置；八类 UI 正文由各事实原专业 owner 生成或维护。

| 类 | 当前唯一实质源 | 专业方法 | 原 owner | consumer |
| --- | --- | --- | --- | --- |
| ①领域语义 | 宿主自己的词义源；WH 与 PB 为 `GLOSSARY.md` | `skills/grill-with-docs/SKILL.md`；mattpocock/skills 的 domain-modeling 仅词义 lens | 项目领域 owner | 设计、组件、文案 |
| ②视觉设计系统 | `specs/design/design.md`；值引用现 token/主题/Figma 变量 | WenjiaWang/ui-designer 的 design-tokens；方向需要时其 frontend-design | 设计系统/token owner | Read Map、前端规范 reader、守卫 |
| ③组件及设计代码对应 | `specs/design/components.md`；工程独立内容确需时 `specs/frontend/components.md`，否则归 `frontend.md` | WenjiaWang/ui-designer 的 frontend-design + `skills/frontend-component-quality/SKILL.md` | 组件设计与前端 owner | 真实 wrapper/API/type、实现/测试 |
| ④布局与场景 | `specs/design/layouts.md`；独立工程内容确需时 `specs/frontend/layouts.md`，否则归 `frontend.md` | WenjiaWang/ui-designer 的 information-architecture + frontend-design | 布局/信息架构 owner | renderer、实际 DOM/CSS/滚动/浮层 |
| ⑤通用交互 | `specs/design/interaction.md`；控件内合同引用组件源 | WenjiaWang/ui-designer 的 ui-interaction-states | 交互/组件行为 owner | 规划、测试、verify reader |
| ⑥前端工程 | 先读 `specs/frontend/README.md` 入口，再读 `specs/frontend/frontend.md` 正文；引用配置/架构/ADR | WenjiaWang/spec-driven-production 分责/更新；现前端工程方法 | 前端工程 owner | 实现、构建、工程验证 |
| ⑦内容与设计工艺 | `specs/design/craft.md`；词义和值引用原源 | WenjiaWang/ui-designer 的 design-brief + frontend-design 文案方法 | 内容设计 owner | 组件、文案、专业 reader |
| ⑧质量判据 | 确需独立正文时 `specs/design/quality.md`；工程/运行共用 `specs/frontend/ui-quality.md` | `skills/frontend-testing/SKILL.md` + `skills/isolated-browser-qa/SKILL.md` | 设计/工程/运行质量原 owner | 独立设计、代码及运行验证 |
| ⑨后端 | `specs/backend/architecture.md`（按规则表取行） | 现后端域规则表与架构正文 | 后端架构 owner | 实现、代码审查 |
| ⑩接口 | `specs/api/contract.md`（按规则表取行） | 现接口域规则表与合同正文 | public contract owner | CLI/task 调用者、实现 |
| ⑪验收 | `specs/acceptance/acceptance.md`（按规则表取行） | 现验收域规则表与证据协议 | 质量/验收 owner | 独立测试、终末验收 |

来源记录每类写：实际路径或稳定 section/anchor、作用域、version、owner、真实 consumer、适用或冲突与影响；标题 slug 不能假装已有稳定 anchor。引用行只作指针，不复制正文；`check-norm-consumption.mjs` 按 `ref/owner/version/consumer` 四键核这类引用，缺源降未测。

写某类正文需要写法样张时，作者从 `templates/` 选对应模板：①[领域语义](templates/domain-semantics.md)、②[视觉设计系统](templates/visual-design-system.md)、③[组件及设计代码对应](templates/components.md)、④[布局与场景](templates/layouts.md)、⑤[通用交互](templates/interaction.md)、⑥[前端工程](templates/frontend-engineering.md)、⑦[内容与设计工艺](templates/craft.md)、⑧[质量判据](templates/quality.md)、⑨[后端架构](templates/backend-architecture.md)、⑩[接口合同](templates/api-contract.md)、⑪[验收](templates/acceptance.md)。模板只给节序、必填项、填写指引与反例，共用节义与来源写法见 [references/body-shape.md](references/body-shape.md)；不是强制十一个文件，正文、值和接口仍归上表原专业源。

各类边界（越界即第二正文）：组件保用途、variant/slot/组合与真实代码映射（可非一对一）；布局保内容增长、容器、响应式与 overflow，业务 flow 留 task spec；交互只保跨控件导航、反馈、焦点，本次业务步骤、状态、权限、取消/恢复归当前 task spec/API；工程保模块、类型、DTO/ViewModel、生命周期、错误与样式归属；质量保 oracle/反例与预算各一处，任务 AC 和实测另留原 owner。精确 token/CSS 数值、API、资产和上游原件留在原位，只引用；安全隐私、无障碍、国际化、响应式极值、性能及竞态横贯原专业 owner 和项目基础规范，不新增第九规范平台。旧 Design.md/Experience.md 只作具名历史或可信条款输入，不能恢复为必需的统一 active 规范，也不把本任务进度、截图结论写进专业正文。

## 本地整包怎样读取

已入库方法先从本地固定字节读取，原线上 URL 只作来源核对；每次仍记录实际输入、采用范围与未覆盖。只写某类正文时不用读参考件：用对应模板与 [references/body-shape.md](references/body-shape.md) 即可。只有派 expert、要读在线原文、或核对许可分层时，才读 [references/external-sources.md](references/external-sources.md)（本地固定路径、四类在线原文与版本、SDD/材料指针、许可与可执行边界）。这些是人工方法输入，不因 bundle 解析成功就称已运行或批准。

## 非UI规范与索引

- 非 UI 三类在上表 ⑨–⑪；按「规则的建与读」先取该域行，再按锚点读正文，默认正文分别是 `architecture.md`、`contract.md`、`acceptance.md`。
- 后端核模块职责、依赖/存储边界、并发与失败 owner，用当前架构与公开入口的实质源，不从 HTTP 存在推微服务。接口定位输入/输出原合同、校验、错误、版本/兼容及真实 caller；字段、状态和协议仍在唯一 public contract。验收核 oracle、实际输入/环境、证据原件与未覆盖；已有质量治理协议优先引用，不复制字段/schema/账本。
- 各类保用途、读取时机、实际路径/稳定节、version/作用域、owner、consumer 和最后更新。新正文作者按类选 ⑨⑩⑪ 模板；模板只是写法，runtime resolver 与发布器消费 `bundle.files`，不引入新 installer 或 control 面。

缺口只停依赖它的选择，不由单类缺口冻结其它适用类：

- `missing`：应有而无可读来源（例：本次需要组件合同却无来源可指），由该类原 owner 提供来源；接线者保具体缺件与影响，不用空骨架补齐。
- `stale`：来源存在但版本、作用域或内容与当前实现不符（例：布局来源仍描述已迁走的区域），由原 owner 核对依据并处置；接线者不从实现直接倒填应然规则。
- `unknown`：尚未核实（例：来源版本或真实 consumer 尚未回读），由接线者核实具体来源并联系原 owner，缺输入/权限时点名提供者；不把未观察当缺失或通过。

未核写 unknown，不把非 UI 当三类均 N/A。规范索引只维护指针，不另存规则/状态/测试结论；真实新项目输入仍须原 owner 提供，不能用模板完成冒实际规范已生成。缺表不等于缺规则：表在而 0 行记 `no_registered_rule`；表缺记 `rule_table absent` 并给要跑的命令，不写「找不到规范」；未登记段落不当规则。

## 方法

1. **定位范围**：沿原始需求、现路由/组件事实和已确认计划核 ui/non_ui/backend/fullstack；来源不足写 unknown，不凭调用者标签绕过实际 UI 范围；用现 workflow 的 UI 条件指针，不改其五个实际 trigger。完成时范围、依据及每项未读面可定位。
2. **按类取源**：对五类及适用 UI 八子类分别选当前内容起点，而非让一个技能实现三条生成入口。new 从用户/项目维护者已确认的真实目标、受众、方向、栈和范围取源；已有可信规范先核原条款、版本、适用、冲突及 consumer；已有实现读真实路由、组件、CSS、交互/工程证据，区分 verified/inferred/unknown，不从当前代码推出应然标准。完成时各类来源或具名缺口、影响与提供者可读；缺真实新项目输入保 design-incomplete，不用 fixture 充第三真实例，不重新索取已决定保留的缺口。可读但不足时，写明待决定问题、受影响选择与原专业 owner，沿下步补充；其余充分来源继续复用，不以文件齐全代内容充分。
3. **legacy — 只读盘点**：按 [references/inventory.md](references/inventory.md) 的十一方面核技术栈、路由、CSS 副作用、数据入口、组件候选、测试、基线、例外、首屏候选、耦合风险与最小缩小方案；沿用户现有选择限界，没有低耦合候选报 not_ready 和最小缩小方案，不自动全仓组件化或 reset CSS。完成时每个适用项有源或明确 unknown / N/A + reason。
4. **接线专家**：已有等价实质源充分支持当前选择时直接复用；仅来源缺失、失效、冲突或内容不足时，把待解决问题交原专业 owner。需要专业判断或维护正文时，沿上表原方法与 [references/external-sources.md](references/external-sources.md) 派独立 expert（inheritance=none），只交当前确认方向、该类精确输入 ref/hash、允许写集、真实 consumer 和停止条件；原技能不存在先核固定在线原文，不以缺同名本机目录判不可用；源不可读或方法缺失明确 unavailable。专家只核自己的类，输入/许可/冲突缺口只限制受影响动作。build-plan 本入口只读整理；build-code 中专业 owner 只在自己的已授权正文写集维护，不能把接线结果当已完成专业内容。完成时每类有实际采用/未执行的原方法、输出或具体失败及原 owner 下一动作。
5. **交接结果**：返回各类来源与版本、作用域、owner/consumer、原方法与实际执行情况、缺项/影响；保现模式、组件/样式边界、fixture 数据形状、viewport、Preview 计划、legacy_inventory、假设和用户实际选择。下游沿原件取本动作适用规则，不复制第二正文；未读、未执行、推断和真实结果分别说明。无 Preview 就没有视觉通过；源 HTTP200/hash 匹配不等于专家已调用或内容已生成。完成以全部适用来源、路由和失败边界可被现作者读回为准，不要求 runtime classifier/schema/proof 包装。

## 完成边界

全部适用类有真实来源、专业 owner、consumer 和路由，或明确缺项、影响与恢复；八类不是文件数。legacy_inventory 逐项说明扫描/人读范围和 unknown，不把人工判断覆盖机器事实。下游读回实际来源/适用规则和失败条件；实际专家未执行或只做部分内容就保原限制，不把接线清单当完整专业产物。完成还须结构可读：本次适用域的规则表存在或记录了 absent/incomplete 与提供者，表行数与锚点可逐行回读。未读代码、未跑 Preview、未测页面不宣通过；浏览器验证由 `skills/isolated-browser-qa/SKILL.md` 的隔离路线执行。

## 写作与来源

创建或改写 agent 方法时，读取 `skills/spec-specify/SKILL.md` 的「技能写作规范（WR001）」唯一规范，此处不复述。
来源权威：[catalog](../catalog.yaml#skills.project-norm-init)；本便携小卡非权威；单技能副本缺 catalog 时向来源维护者取登记。

## 同仓方法依赖

`skills/frontend-component-quality/SKILL.md`、`skills/frontend-testing/SKILL.md`、`skills/grill-with-docs/SKILL.md`、`skills/isolated-browser-qa/SKILL.md`、`skills/spec-specify/SKILL.md`；按上文实际条件读取，搬运时需同时提供或由调用者提供可读原件。
