---
name: design-source-extraction
description: 设计源准备后、实施前提炼一份可回读的 design-source-extraction.json；五类输入缺项只停 blocks 点名的步骤，声明与实测分开，规范按四态对账；并承载移植、数据接线、四类机器校验、目视与协作的私有入口，来源或结构变化时重提炼。
---

# Design Source Extraction

这里只服务 UI 任务：build-prd 有稿前置、build-plan 设计源读者、build-code 实施者与独立检查者。
输入是 `skills/design-source-readiness/SKILL.md` 的实际来源与缺口、当前 task、已确认范围与适用规范。
产物是任务证据区单份 `design-source-extraction.json`；不生成人读视图，不建第二份派生文件，要回看就只读查它。
判断允许移植后才有实施消费面；没有判断结论不进入移植。

## 开工前备齐哪些件（N-037）

用到哪行读哪份，同版已读内容沿用；打不开就停在依赖它的步骤，交该件 owner 补。
表里每一行同时是入口导航：条件成立才读，不把整包当必读。

| 何时用 | 方法与命令 |
| --- | --- |
| 准备采集 plan、冻结与正式采集 | `references/collection-plan.md` 计划字段、探测冻结与退出解释；`templates/collection-plan.example.json` 形状样例；`scripts/collect-design-source.mjs` 按 `--plan` 采集、`--validate --current` 验新鲜度 |
| 规范逐条对账 | `references/norm-alignment.md` 八类规范四态对账与规范待修记录 |
| 实施消费与回填 | `references/isolated-consumption.md` 派生对照、隔离实施、独立测量与回填 |
| 移植 | `references/port-method.md` 移植单元、逐文件登记与样式闭合 |
| 数据与状态 | `references/data-and-state.md` 真实与样例分层、读失败分档与写回执 |
| 既有功能接线 | `references/wiring.md` 三链找回、断开反例与具名缺口 |
| 机器校验 | `references/verification.md` 四类校验的配置与三态判据；`scripts/check-geometry.mjs` 几何 0.5px 容差；`scripts/check-dom-parity.mjs` 结构比对；`scripts/check-port-parity.mjs` 来源与生成物覆盖；`scripts/check-feature-keep.mjs` 功能保留 |
| 目视审查 | `references/visual-review.md` 固定视口、设计对与差异处置；`scripts/check-visual-review.mjs` 目视审查报告合规 |
| 判断与移植登记 | `scripts/check-judgment.mjs` judgment.md 三链六项三档；`scripts/check-port-manifest.mjs` 移植登记与样式闭合 |
| 数据、接线与写者 | `scripts/check-data-discipline.mjs` 样例标注、读失败与冲突台账；`scripts/check-wiring.mjs` 三链与真实回执；`scripts/check-write-set.mjs` 写者记录、锁证明与清理 |
| 多写者与共享文件 | `references/collaboration.md` 协作与写入权、workspace 锁与中断清理 |
| 已踩过的坑 | `references/anti-patterns.md` 反模式四列清单；有门禁给命令，无门禁给 owner |
| 契约样例 | `references/contract-examples.json` 文档 oracle 输入，只在改契约时读 |

## 执行与边界

1. 设计源准备后、实施开工前执行一次，先消费 readiness 的实际来源与缺口，不重复生成 Screen Read Map。
   沿 `skills/project-norm-init/SKILL.md` 的规范职责取八类来源：领域、视觉、组件、布局、交互、工程、内容、质量；每类记实际路径或稳定锚、版本、作用域、owner、consumer，不适用写具体理由，缺源写影响与提供者。现有专业源优先，不把旧 Design.md 当必需文件。
2. 浏览器采集只从 `skills/isolated-browser-qa/SKILL.md` 的隔离入口执行已登记的固定脚本标识；未登记标识执行前拒绝。页面只读，页面写入与网络请求尝试必须被拒且留负向原件。隔离链失败停该路径、保原错误、不换直连；默认复用已开 ego 工作区，获取失败明确报错，不启动其它浏览器、不隐式回退。caller 显式选择其它引擎时才沿该入口原生命周期合同执行。
3. 探测不计覆盖：正式采集前冻结页×状态×视口×元素集×规范类别清单、关键项与冲突率阈值（见字段表的 `scope`）；冻结后范围变化记原因并重新冻结，不靠缩分母凑比例。
4. 事实与推断、渲染值与源码声明分列。不存在、未渲染、受限 iframe 或工具失败留原错误与影响；不默认填值，不从类名猜像素，不用截图补 DOM。
5. 完成条件是冻结清单每项有观察或具名缺口、原命令与证据能回读，不是文件存在或 exit 0。
6. 下游先检查 `freshness`、五类输入与低保真裁决，只停止被 `blocks` 或 `blocked_scope` 点名的实施步骤，其余继续。

## 唯一 JSON 字段契约

`validateExtraction(doc)` 由采集器提供；本方法只定义字段与语义，不建第二套 validator。
下列 15 个顶层字段必需；空数组只表达确实无项，未观察写明确 unknown 与原因，不用空字符串、0、null 冒实测值。

| 字段 | 内容 |
| --- | --- |
| `source` | 来源 `type`、`ref`、`version`、`scope`、`owner`、`consumer`；多来源放 `sources[]` 分列，未知版本明写 unknown |
| `scope` | `pages`、`states`、`viewports`、`elements`、`norm_categories`、`checklist[]`、`critical[]`、`frozen_at`、`conflict_threshold`；scope.checklist 是正式分母 |
| `norm_basis` | 规范集 `id`、`version` 与逐类 `entries[]`：category、ref、anchor 或 section、version、scope、owner、consumer，或具名不适用原因 |
| `inputs` | 五类必要输入，路径与缺项规则见下节 |
| `items` | 元素与属性事实、四态与证据，见下节 |
| `comparison` | 从 items 派生的逐项对照：item_ref、design_value、implementation_value、state、evidence_ref；初始未实现保持 missing，不报通过 |
| `gaps` | 逐缺项的 input/item、reason、blocks、provider；输入缺口的汇总，原输入仍是权威 |
| `norm_defects` | 规范自身缺失、矛盾或过期：norm_ref、reason、affected_items、owner、next_action；无项写空数组 |
| `coverage` | denominator、collected、missing、critical_missing、ratio、scope_ref；只按冻结 scope.checklist 复算，探测不计入 |
| `commands` | 每条 cwd、argv 或原始 shell、exit_code、signal、timeout/cancel、output_ref；保实际失败，ref 必须可回读 |
| `freshness` | generated_at、source_versions、norm_versions、structure_ref、status、reasons；比较规则见「设计稿更新后怎么同步」 |
| `failures` | category、original_error、command_ref、affected_scope；工具失败与低保真分列，不返回伪空成功 |
| `low_fidelity` | triggered、reasons、ruling、blocked_scope；具体行为见下节 |
| `scoring` | 固定 `status=unavailable` 与原因；不因评分缺失阻塞输入齐全的实施 |
| `pending_review` | 待规范 owner 判断的 item/norm 引用、问题与 owner；不自动晋升规范 |

### 五类输入与定向阻断

五个固定键是 `design_source`、`target_elements`、`properties`、`states`、`acceptance_points`。
每项都有 `status`、`value` 或 `reason`、`source_ref` 与 `blocks`；具体路径为 `inputs.design_source.status`、`inputs.design_source.blocks`，其它四键同法。
旧需求短写的 `missing.blocks` 就是这个 blocks，不是另一个顶层 missing 对象。

| status | 写什么 | blocks |
| --- | --- | --- |
| `present` | value 与 source_ref 有实际内容 | 可为空 |
| `missing` | reason 必填，value 不填伪默认值 | 必须非空，用稳定元素、状态或实施步骤 ID 点名，如 `implement:hero:mobile` |
| `conflict` | 双方 source_ref、值、原因与受影响 blocks | 非空，交原 owner |
| `pending_review` | 问题、owner 与 blocks | 非空，不能当批准 |

缺 states 只影响依赖该状态的步骤；缺 acceptance_points 点名对应验收与实施步骤；不能因一个缺口停止无关步骤。

### items 与四态

每项含 `id`、`page`、`state`、`viewport`、`locator`（tree_ref＋business_attributes 身份）、`property`、`norm_anchor`、`structure`、`rendered`、`declared`、`inference`、`norm_state`、`evidence_kind`、`evidence_ref`、`reason`。
`items.state` 只是页面状态；四态只用 `items.norm_state`，唯一集合 `present | missing | conflict | pending_review`，不是质量分数或规范批准；`comparison.state` 是另一字段。
同一元素同属性的结构事实、声明值与渲染值分别回读，差异写原因。`evidence_kind` 为 `rendered | declared | screenshot`：截图只提供视觉辅助，不得填 rendered 实测值，写 `{"status":"unknown","reason":"仅截图，无渲染测量"}`；源码声明只进 declared。
Figma 无合法源时同时写 `source.figma.status="unavailable"`、`source.figma.unavailable=true` 与非空 reason；缺一或矛盾即契约无效。两字段是同一不可用事实，没有各自生命周期、优先级或独立裁决。
合法导出、图片辅助输入与授权主张不默认合法，规则见 `references/collection-plan.md#legal-export-and-image-inputs`；出现 figma_export 或 screenshot 时读。

### 低保真裁决

`low_fidelity.triggered` 为 boolean；任一必要输入缺失且无源补证、关键项缺失、或冲突率超过采集前冻结阈值为 true，reasons 点名真实条件。工具失败只进 failures，不以失败计算低保真。
`low_fidelity.ruling` 只取 `approved | pending | rejected | no_response`。触发后取本次设计 owner 的真实答复：approved 沿答复批准范围实施；pending 等待裁决；rejected 停被拒范围；no_response 保未答。后三种的 `blocked_scope` 必须非空，所列实施不得启动；未答、拒绝都不是同意。未触发时可记 approved 并注明不适用原因，不伪称收到人类批准。评分始终 unavailable，与本非数值裁决分开。

## 移植消费入口是什么？

判断允许移植后，实施者从同一 `design-source-extraction.json` 和设计源进入移植；本节只加消费面，不改旧 JSON 字段。

1. 先读 `judgment.md` 的结论与去向；只有直接套用或适配后套用才进入移植，不能用时按去向回原 owner。
2. 在 `port/manifest.json` 写移植登记：来源与目标角色、逐文件模式、允许的导入变化、直接改动、使用类名、宿主外壳归属、特异性来源与手改文件；字段与写法见 `references/port-method.md`。
3. 生成前运行 `node skills/design-source-extraction/scripts/check-port-manifest.mjs --manifest <manifest> --design-root <设计源>`；退出 0 只表示登记与样式闭合，不表示真实项目可用。
4. 需要真实生成时加 `--mode=generate --output <临时目录>`；重跑保留手改哨兵。
5. 移植登记是新增消费产物，不替代旧 JSON，也不成为第二份提炼事实。

## 新页面八步流程

1. 取设计源与适用规范：固定路径或章节、版本、作用域、owner 与 consumer，缺源写 unknown 与影响。
2. 判有无设计稿与旧页去向：产出 `judgment.md`，三档结论带下一步与负责人。
3. 提炼设计源：按唯一字段契约生成 `design-source-extraction.json`，冻结 scope。
4. 移植外壳与内容：沿 `references/port-method.md` 逐文件登记，生成物唯一写者。
5. 接数据与状态：沿 `references/data-and-state.md` 区分真实、样例与读失败。
6. 接回旧功能：沿 `references/wiring.md` 逐项找回三链，接不上给具名缺口。
7. 跑机器校验：沿 `references/verification.md` 跑几何、结构、来源覆盖与功能保留四类。
8. 独立目视与反模式复查：沿 `references/visual-review.md` 逐条处置差异，再对照 `references/anti-patterns.md` 收口。

## 设计稿更新后怎么同步

`freshness.source_versions` 按来源 ref 逐一记版本；`norm_versions` 按规范 ref 分列；`structure_ref` 指向本次结构事实。
当前来源版本、规范版本或页面结构与生成时任一变化，`status=stale`，reasons 点名变化来源与受影响项，停止依赖这些旧值的步骤，从本方法第1步重新提炼。缺当前比较材料写 unknown，缺应有来源写 missing，不声称 current；来源可核且未变才记 current。

1. 冻结变化范围与受影响页面、状态、视口，记变化来源和原因。
2. 按原冻结 plan 重新提炼，生成新的 `design-source-extraction.json`，不复用旧明细。
3. 重新冻结 scope 与对照清单，旧分母不删，缺口和新项分列。
4. 更新移植登记与差异表，只改受影响的文件与条目。
5. 复跑受影响的机器校验与目视审查，读数与原件各留一份。
6. 未变来源和步骤继续沿用，并在 `freshness.reasons` 写明判断依据。

可重放过期案例：保持 JSON 不动，把同一来源当前 version 从 v1 改为 v2，比较应为 stale 且触发重提炼；规范版本变化、结构变化同理，无关步骤继续。

## 原件、引用与规范边界

产物进入当前任务证据区，由宿主现有安全写入与任务接口保存；宿主路径由认证 task 决定，不把示例 specs 路径当第二事实库。spec 验收对象引用产物，Phase 材料导航指原件，机读依赖登记归现有 owner。可复用事实只在规范 owner 确认后由其写进项目规范；本技能不晋升规范、不改项目规范正文。
oracle、证据与完成解释读目标项目验收源，本项目为 `specs/acceptance/acceptance.md`、`evidence.md`、`done.md`，保留 fixture、静态检查与真实执行的覆盖区别。脚本参数与错误沿目标项目接口源（本项目 `specs/api/contract.md` 和实际 task/runtime API），不新增 CLI 参数，原始错误不吞成默认成功。

## 外部工具与维护

| 工具 | 固定参考版本 | 采用边界 |
| --- | --- | --- |
| ego lite | 0.6.0.16 | 默认复用已开 ego；缺装或获取失败明确报错且不隐式回退；原工具维护者持权，许可与操作能力沿入口原件，未核部分 unknown |
| agent-browser | 0.36.0 | caller 显式选择的已有隔离入口引擎；不是默认复用失败的自动备用 |
| style-ref-gen | 未采用 | 许可未声明，不复制、安装或分发；需真实权利 owner 提供许可后重新决策 |

维护检查由采用登记 owner（当前维护者用户）在采用前、上游相关变更或维护到期时，沿原 reuse-registry/catalog 入口取本机 version 与官方 release/changelog，比较同轴候选与具体适用差异，留原命令、URL、日期、原始失败与不升级理由。查询失败保持候选 unknown，不写「无更新」或自动切工具。升级先报告差异并取得用户决定，不静默升级。本表记录计划固定参考，不证明当前安装版本、归档绑定或许可已核。

## 写作与同仓方法依赖

修改本方法先读 `skills/spec-specify/SKILL.md`「技能写作规范（WR001）」。本技能依赖 `skills/project-norm-init`、`skills/design-source-readiness`、`skills/isolated-browser-qa`、`skills/spec-specify`；搬运时一起提供或由宿主提供可读等价源。来源权威回 `skills/catalog.yaml` 同名条目，不复制外部工具原文或引入新状态平台。

## 文档契约样例

下面唯一标识行之后只留指针，是文档 oracle 输入，不是采集证据或生产 validator；完整产物仍须上表全部顶层字段。

<!-- c04-contract-examples -->
契约样例 JSON 唯一正本：`references/contract-examples.json`（原块逐字搬迁，此处不再复制）。
