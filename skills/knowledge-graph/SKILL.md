---
name: knowledge-graph
description: 阶段开工调研、模块影响定位或阶段内更新图时，查询现有知识图谱并回原文；无图时建代码图，文档更新先核缓存与费用；工具或图不可用时明确降级。
---

# Knowledge Graph

图动作与来源、费用、版本和冲突处置归本方法；caller 保留本阶段需求、质量裁决、授权和正式事实。
输入是当前项目/worktree、阶段职责、精确涉及路径、真实问题和本次授权；更新另需旧/新内容版本、抽取 prompt 文件、mode 及成本许可。
输出是带原文来源的少数结论，或代码图/文档图分别真实的更新、无变化、未更新、歧义、无匹配、unavailable 事实。
图只导航，不作质量许可；与当前源码冲突时以源码为准。

## 入口：定位与选择动作

1. 在调用者给出的项目中取 realpath 作为 `root`，图只在该 worktree 的 `graphify-out/`。
   Git 项目先读 branch/HEAD 与实际 worktree，不向 main 或仓库外共享可变图写入；非 Git 项目使用显式 root。
   新 worktree 继承已提交图与语义缓存；原 worktree 本机解释器/路径 sidecar 不可直接复用执行。
2. 检查 `graphify` 命令与顶级 `graphify --help`，从实际安装解析能 `import graphify` 的 Python 解释器。
   只读可解析图的 nodes 与 links/edges、端点和必要元数据；可解析即消费，不加版本/HEAD 相等门。
   版本较旧时提示能力或新鲜度限制，检查本次所需函数/参数；缺所需能力仅该动作 unavailable。
   `query --help` 可能被当成查询，子命令语法从顶级 help 或安装源码读取。
3. 现图可读且问知识，直接走查询，不先 detect/更新；现图没有且需要知识，走建图。
   现图坏 JSON/端点异常，保错误与原件走降级，不覆盖坏图。
   明确请求更新或本 Phase 确实需要更新，走更新；不得因普通查询顺手触发付费抽取。
4. 开工读规范时，宿主若提供规范索引（如 `AGENTS.md` 的域规则表索引）则按它取本阶段适用域的命中行，否则按调用者提供的原文读。
   规则表只导航，不复制正文；本技能不假定宿主路径。

完成：root、当前分支、图真实状态和本次动作可定位。
缺解释器或 CLI 如实 unavailable，继续普通阅读，不自动安装、升级、注册 API key、hook 或 driver。

## 查询：先找知识，再定向读源

任务开工或准备设计依据，需要由规范、案例、业务知识或已验证经验决定采用什么时，先读取并实际执行[任务检索与采用判断](references/knowledge-reuse.md)。
它以 caller 给出的真实问题/范围准备证据、读全文、比较并作四判，把采用或缺口写回原任务及具体影响位置。
附件负责适用性与权利判断，不新增搜索工具或规范 writer。
内部问题由本技能查图与读项目文件，外部来源与检索交 `skills/deep-research/SKILL.md`。
单点事实可直接读调用者给出的精确文件；跨文件关系、历史决定或影响面先查现图，再回原文。
无图时免费代码建图按下节执行，付费文档语义抽取仍先核范围、成本与真实许可；未答只停付费路径。

- **搜前声明**：写明要核的内部问题、可能支持或推翻它的项目事实、拟查的图问题词／文件范围，以及什么原文与条件算找到。
  当前契约与历史失败分开找，读不到的范围当场列明。
- **相关性判据**：逐条核节点／关系的 `source_file`、`origin` 原文是否回答该问题、条件是否适用当前 consumer。
  按现有已证实、未定或重复／补强口径返回；标签命中、连线或缓存同条只能引路，不能单独证明命题，也不为它新增评分或字段。
- **零结果写法**：实际跑过而没找到时，写哪个问题、实际查询／文件与退出、为什么未找到可用原文、是否影响当前方向或仍需补什么。
  无匹配、歧义、工具失败分别保原事实；未运行明确写未执行，不能称零结果。

散文输出交调研子代理；主会话只收少数结论、真实 `source_file`/位置、如何改变当次做法、未定/无信号和原执行 ref。
每阶段尝试找 `specs/archive/` 相关历史决定/失败，再回原文核实其适用条件；确无相关历史可写「本次无历史经验可挖」，不拿查询次数冒真实收益。
指定历史正例的验收要求仍由 caller 保留。

先按当前任务职责、允许写集、实际 consumer 与问题选可能的 `source_file`。
在图内存中分「当前契约/实现」与「独立历史决定/失败」两通道，不硬把 archive 排前，不只凭 source 命中认相关。
候选只投影完整 id、label、`source_file`/`source_location`，按职责语义选完整 ID。
意译词只辅助发现，不用 seed 并集、序列前 25 或高连接数排相关；候选未排序时不称 top relevant。
每批候选 20—30 项、每字段限长、整批 ≤8000 字符，超限在工具内先筛并记真实裁剪/未覆盖；禁止打印整 node、全 label 词汇或复制全图。

入口已核验的 realpath root 赋给进程变量 `KG_ROOT`；图路径固定为 `"$KG_ROOT/graphify-out/graph.json"`，切 cwd 不重算。
正常路径先 query、god-nodes 发现，再按完整 ID explain。
命令由执行者用 subprocess capture 或宿主有界采集器执行，不能直接打印无限 stdout。

```bash
: "${KG_ROOT:?set KG_ROOT to the caller-verified realpath root}"
graphify query '职责相关且来自有界候选的真实问题词' --graph "$KG_ROOT/graphify-out/graph.json" --budget 1500
graphify god-nodes --graph "$KG_ROOT/graphify-out/graph.json" --top 10 --json
graphify explain '已按职责语义选定的完整节点ID' --graph "$KG_ROOT/graphify-out/graph.json"
```

query 仅作发现；god-nodes 保规定调用，但通用测试/import 枢纽不自动重要，无新命题就不拓展。
query 的 `--budget` 不是字符硬上限；query/explain 返回体各只消费 ≤8000 字符并记实际长度/截断，explain 只输出与问题相关的节点/关系字段。
god JSON 在工具内投影 ≤10 个 id/label/source/degree、≤4000 字符。
保真实 exit/stderr，不把工具截断当完整阅读或用截取序列冒相关性。
需要协作链才用 path，端点用已消歧完整 ID。
精确 source/consumer 筛后的跨社区关系 20—30 条，投影两端完整 id/label、relation、confidence、origin `source_file`/`source_location`，
再按命题独立性与职责选；共享端点标签不等于独立知识。
筛选规则和实际计数可读；无新信号及时转原文，不为凑 20 条扩读。
surprises 不作入口，questions/gods 按需有界取值，不整份读 sidecar。

按实际问题选后续命令，不把不适用命令都硬跑：

```bash
graphify affected '真实路径或符号' --graph "$KG_ROOT/graphify-out/graph.json" --depth 2
graphify path '已消歧的完整起点ID' '已消歧的完整终点ID' --graph "$KG_ROOT/graphify-out/graph.json"
```

`path` 只用于实际模块协作/依赖链问题。
保真实 exit/stdout/stderr：0 只说明有结果；3 按返回候选消歧后再查，不称工具失败；4 明确无匹配，转原文检索，不编边。
其它失败按降级处理，不把异常称无匹配；不存在目标或命令不适用写具体原因。

结论只引用 `source_file` 对应的真实文件；**绝不把节点 id 当文件路径**。
label 可能是意译，不当逐字引用；每条对方案有影响的结论都读 origin 上下文。
关系来源是关系来自的文档，可以不同于端点定义文件；先读关系 origin，再按需读端点来源。
外部 import 和 ArgumentParser 这类 source-less stub 可合法存在。
沿 import/annotation 的引用出处解释，不伪造本库定义。
`Community N` 是占位；JSON data/schema 覆盖不得推定，问契约/governance 直接读原文件。
repo ignore 与 dot-directory 能力分开核实，不能声称所有隐藏目录不受支持。

遇到当前图已有质量报告时消费原件限制。
已知误边、关系方向/强度未定、source 位置漂移或缓存不可复现时，保真实未定，回 origin 核命题。
缓存有同条不等于原文支持，raw ID/label 未见也不等于知识丢失。
完成：每条使用中的结论有原文支撑，明确「具体多知道什么、改变哪条建议/内容」；与原已知或无图来源等价就标重复/补强，不编新增收益；未支撑项未被当成事实。

<a id="模块知识卡"></a>

## 从业务问题查模块（模块知识卡）

本节是「一句业务问题 → 一张模块知识卡」的使用协议；输出按上节「查询」的有界采集与「降级与交回」口径执行，不另写一份。
卡是文档产物、不是机器 gate。
强制点是 `workflows/build-code/SKILL.md` 第 1 步与 `workflows/make-decision/SKILL.md` 第 1 步的同一句前置：缺卡不进入实现。
「缺卡」按不合格卡执行：卡在，但十段不齐或四个核心段没有可复核证据，一样不进入实现；两个开工步都在本步生效，不留给下游。

### 标准输入三件

| 件 | 写什么 | 缺了怎么办 |
| --- | --- | --- |
| 动作 | 要做什么：新增、修改或运行哪个行为 | 写不出就停，先问清业务，不出卡 |
| 对象 | 对哪个业务对象、路径或符号 | 同上 |
| 失败信号 | 做错时看到什么：退出码、stdout/stderr 原文、落盘位置或页面现象 | 同上 |

可选项：已知模块路径或符号、限制范围（目录／域）。
三件缺一不出卡；可选缺了照常出卡，在「未证与 owner」记范围未限。

### 十段卡

每个字段必须带 `文件:行` 或「命令 + 退出码」；证不出写「未证」并给具名 owner 与下一步，不写空栏。

| 字段 | 写什么与证据要求 | 来源命令 | 没有时怎么写 |
| --- | --- | --- | --- |
| 业务句 | 动作／对象／失败信号三件，照录原问句 | 七步 1 | 写不出就停 |
| 模块 | 模块路径与关键符号；候选与排除理由 | 七步 2、3 | 未证：写查了什么、0 命中只证明当前工作树无此字面 |
| 业务规范 | 服务哪条用户可见行为、禁止做什么 | `specs/api/contract.md`、模块 spec | 未证：无当前消费者 |
| 领域规则 | 不碰 IO 的业务判断函数，记 `文件:行` | 七步 4 | 未证：无书面规则 |
| 接口合同 | 合同符号与五要素锚；没有合同就写「缺合同」并给 0 命中命令 | 七步 5 | 缺合同（0 命中命令＋退出码＋owner） |
| 上下游依赖 | 依赖谁、谁依赖它；标 public 面 | 七步 3、6 | 图过期／动态未证 |
| 输入输出标准 | 入参键集、返回形状、错误码、产物路径 | 合同正本或 `grep -n '^export' '<模块文件>'` | 未证：仅有实现 |
| 影响范围 | 直接下游 + 测试选择器选中项 | 七步 3、6；`workflows/build-code/case-selection.mjs` 的选择口径 | 该路径不在选择口径内就写「catalog 无此路径」 |
| 验证方式 | 单测命令 + 真实入口 e2e 命令 + 退出码 + 日期；端到端单列一栏 | 七步 7 | 未跑写「未跑」，不写通过 |
| 未证与 owner | 以上未证项逐条汇总，每条带具名 owner 与下一步 | — | 必填 |

验证方式至少一条 `tests/e2e/` 或真实 CLI 链命令，不能用单元测试代替；记退出码与覆盖范围（选了多少 case、跳过几条）。
既有失败与本次引入分列：`card-04` exit 1、`card-10` exit 1 是基线，不能算本次通过。

接口合同段有两种合格写法：有合同就写合同符号与五要素锚；根本没有合同就写「缺合同」，并给 0 命中的 `git grep` 命令与退出码＋具名 owner。
两种都算该段有证据。
合同符号在场但缺五要素任一项，写「合同不完整」＋owner；缺合同或合同不完整，都不能判「可正确调用」，缺合同只说明该段有证据。

### 七步

| 步 | 目标 | 命令 | 产出字段 | 失败判定 |
| --- | --- | --- | --- | --- |
| 1 | 拆业务句 | 无命令：先问清动作／对象／失败信号 | 业务句 | 三件缺一就停，不出卡 |
| 2 | 术语落地 | `git grep -n '<业务词>' -- '*.mjs' '*.md'`；再 `graphify query '<业务词>' --graph graphify-out/graph.json --budget 1200` | 模块（候选） | grep 0 只证明当前工作树无此字面；中文召回差时以 `git grep` 为准，图只作提示 |
| 3 | 取候选模块 | `graphify affected '<路径或符号>' --graph graphify-out/graph.json --depth 2` | 模块、上下游依赖 | 非 0 退出保真实 exit；4＝无匹配，回原文检索，不编边 |
| 4 | 找领域规则 | 打开候选模块，找不碰数据库、不调外部、只做判断的函数 | 领域规则 | 找不到写未证：无书面规则 |
| 5 | 找接口合同 | 读合同符号（如 `runtime/interface/output-reuse.mjs` 的 `CAPTURE_SETTLEMENT_CONTRACT`）或 `specs/api/contract.md#专业规则与失败边界` | 接口合同、输入输出标准 | 有合同但缺五要素任一项写「合同不完整」；根本没有合同写「缺合同」；两者都不能判「可正确调用」，并回模块 owner |
| 6 | 找真实用例 | `git grep -n '<符号>' -- runtime tools workflows tests` | 影响范围 | 逐条标 生产调用／测试调用／动态未知／历史文本；只在测试出现 ＝ 生产调用未证；动态 import、字符串拼接、运行时注册 ＝ 静态图未证 |
| 7 | 找测试入口并实跑 | `npm exec --offline -- vitest run <测试路径> -t '<测试名>'`；真实入口 e2e 按 `tests/e2e/` 的实际命令跑 | 验证方式 | 筛不到写「未覆盖」；未跑写「未跑」，不写通过 |

### 六条失败信号

- `git grep` 0 结果不等于不存在；只证明「当前工作树没有这个字面」。
- `graphify` 中文召回差、图可能过期；图只提示查哪里，当前源码与运行回执作准。
- 只在测试出现 ＝ 生产调用未证。
- 动态 import、字符串拼接、运行时注册 ＝ 静态图未证。
- 合同缺五要素任一项 ＝ 该模块不能判「可正确调用」。
- 验证段只有单测、没有真实入口 e2e ＝ 端到端未证；既有失败单列基线，不算本次通过。

### 可复制骨架

与十段同名、逐行照填，不另写调用示例：

```text
业务句：
模块：
业务规范：
领域规则：
接口合同：
上下游依赖：
输入输出标准：
影响范围：
验证方式：
未证与 owner：
```

### 卡落点与合格判据

- 落点：`quality/evidence/build-code/<P#>/module-card.md`。
  make-decision 用本步材料所在任务证据目录，同名为 `module-card.md`。
- 合格：十段齐，且模块、接口合同、上下游依赖、验证方式四个核心段各有可复核证据（`文件:行` 或「命令 + 退出码」）。
- 非核心段可以未证（业务句除外：三件写不出就停，不出卡），但每条未证都要有具名 owner 与下一步。
- 不合格：空栏、只有路径没有规范、四个核心段全为未证、把既有失败算成本次通过。
- 图命中只作提示：`specs/archive/` 卡片标签、`Community N`、只在 `tests/` 的命中都不是模块证据。
- 图缺失时停在第 2 步，记「图未建」＋owner（图维护者），回退只用 `git grep`，卡上标「图未证」。

## 建图：代码自动，文档先算再问

图确实不存在时，先取检测总量与代码/文档份数，不读整库正文到主会话；代码用本地 AST，可自动执行：

```bash
graphify extract . --code-only --no-cluster
graphify cluster-only . --no-label --no-viz
```

以上命令从认证 root 执行；`--code-only` 使 extract 不派文档 LLM，`--no-cluster` 先分离命名。
所有可能社区命名的调用**强制 `--no-label`**，大图不生成 HTML；使用已装版本实际支持的语法。
`update` 不接受 `--no-label`，不要向它塞无效 flag，后续命名只用上面 cluster-only 命令。
命令前检查并移除本次调用环境中意外的 `GRAPHIFY_FORCE` 覆盖，不能继承 force 跳过保护。

代码图成功也不代表文档已建：检查代码命令后的真实图、manifest 和退出，不因 exit 0 就宣布两层齐备。
检测出的文档（包括历史 specs）按「更新」节核当前 prompt 缓存。
仅对 miss 且确需抽取的精确文件估本次成本，说明数量、内容规模、固定 prompt/宿主输入、dispatch/批次、输出/重试区间与不确定性，再取得真实范围许可。
拒绝或未答只停该付费路径，代码图与只读查询继续，文档明确未更新；不得悄悄省掉历史文档来凑便宜。

host 子代理按实际 prompt 抽取文档；不为此配置通用 API key 或调用 headless 默认语义后端。
**禁止 `--mcp`**（可能隐式全量建图）、`--force`/`GRAPHIFY_FORCE`、隐式付费 label、`save-result`/`reflect` 记忆回写。
不启 watch/global/外部数据库或导出支路。
JSON 扩面、忽略目录扩面另取真实选择，本动作不授予。

完成：代码与文档分别给出已建/未建/部分/失败、精确来源、实际命令/退出和成本原件；未批准文档仍未建，不制造完整图。

## 更新：比较真实版本，正常局部重放

由一个知识 owner 串行写当前 worktree；caller 给候选路径的旧/新版本与授权。
先消费已有质量报告；现图贡献可能比当前 cache 丰富时保持现图为基底，不用全 cache 重建覆盖。
候选应取**内容变化集合 ∪ 当前 prompt/mode 缓存未命中集合**，包括内容没变但 prompt 改了的文档。
只向用户展示当前需要新增语义工作的精确文件/份数、可复用缓存、估算口径和未知项；获批准前不 dispatch。
代码图与文档图的更新只在产生改动的 Phase 内执行，并随该 Phase 一并提交。
`close 不跑图`：不执行 update、不写图回执、不生成每工作树图副本，只读核该 Phase 提交里已有的图字节。
交接边界的文档图回执走 `skills/stage-handoff/SKILL.md`，不重跑代码图。

保存候选、manifest、缓存键、写前核贡献与冲突处置的签名和读回规则见[更新配方](references/update-recipe.md)。
本节只留决定与完成条件。

完成：每个实际写入来源的内容版本、正常缓存与图贡献可对应；未跑/失败/未批准逐项保原样，不声称全图一致。

## Git交付与冲突

图变化作为「非源码已知改动」单列精确路径与实际文件数，不计功能写集；graphify-out 之外仍按功能写集核对。
仓内只跟踪 graph/manifest/analysis 与 `cache/semantic/` 的递归真实条目。
允许清单、忽略规则与 `.gitattributes` 的 `merge=graphify` 由 `tests/contract/knowledge-graph-skill.test.mjs` 核（E 回执）。

真正发生冲突时，把 base/current/other 三方原件放本次具名临时路径，用 `graphify merge-driver` 取两方结构并集候选。
该工具不读取 base 作三方语义裁定，也不保证删除语义；先用三方原文及 hash 逐项裁定双改、删除与旧关系回流，再按正常局部更新生成最终图。
逐来源核 manifest、语义缓存与 analysis 的读回、清理边界见[更新配方](references/update-recipe.md#git-交付与冲突)。

## 降级与交回

缺工具、能力不支持、坏图/输出、权限/凭据失败、缓存错位或付费未批准，写明哪一动作、实际错误/退出、哪些来源未覆盖及恢复条件。
停止失败写入路径，其余原文检索/阅读和安全工作继续。
无图代码构建失败也可普通阅读，不借图恢复新建阶段门。
`query` 可用不等于全图新鲜、cache 完整或真实知识效果通过；图不替代测试、OCR、用户决定。

交回 caller：少数有源结论及对当前产出的影响；代码/文档各自实际状态；实际成本与 unknown。
图变化单列；未定/错误/没验及 owner、所需条件；原执行 ref 与本次临时物清理状态。
其它阶段继续按自身材料和质量合同工作。

## 方法来源与迭代

来源权威 [catalog](../catalog.yaml#skills.knowledge-graph)；本卡非权威，单技能副本缺 catalog 时向来源维护者取登记。
包可移植性与 bundle 完整性由 `tests/contract/knowledge-graph-skill.test.mjs` 与
`tests/contract/knowledge-graph-stage-wiring.test.mjs` 核（E 回执）。
`references/knowledge-reuse.md` 的交付由 `tests/contract/knowledge-reuse-norm-wiring.test.mjs` 核。

## 同仓方法依赖

按上文条件读 `skills/spec-specify/SKILL.md` 的「技能写作规范（WR001）」唯一规范，保步骤/条件/权限/失败强度。
不复制规范，不只凭文件存在或字面测试绿冒实际消费；搬运需同时提供或由调用者提供可读原件。
