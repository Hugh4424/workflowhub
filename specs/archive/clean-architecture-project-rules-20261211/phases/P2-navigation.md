# Phase P2 — 从业务词或代码查到现行模块卡，识别过期说明

## L0 — 为什么现在做，依据是什么？

维护者打开捕获输出复用卡，卡给的是参数校验行，原有三条文档测试却全绿。拿分类器名字反查时，职责登记同时出现旧兼容导出和实际定义，却都没有可打开的卡路径。读者再问“子命令失败后去哪看原输出”，现有文档缺少把真实动作连回同一业务词和测试的用法。

## 这一 Phase 交出什么？

在既有模块卡、职责登记和文档测试中补当前关联。读者能从业务词或限定符号两跳找到同卡，区分没有现行卡的两种情形，指出入口、行号、合同字段分别在哪一步过期。代码和说明不一致时保错误原件；修复后复走同一路。

| 来源与原句 | 用户要的结果 | 承接 |
| --- | --- | --- |
| 原需求16，T006 正文与附录三，“代码变了，也能发现说明是否过期” | 真构造点、真实行号、入口切片与合同字段各可证伪 | R-05-01～03、R-07-01～04 → FR-RULES-005/007 → AC-RULES-005/007 |
| “应该如何从业务入口去调研文档和代码，以及如何从代码问题去调研模块知识或相关代码？” | 从限定名字或路径看到同作用域概念、卡、规则与合同 | R-06-01～03 → FR-RULES-006 → AC-RULES-006 |
| “如何通过整洁性架构进行测试、回归、复用？” | 两个人各自重走实际路径，证明真实结果，漏交边不能冒已选测 | R-08-01～07 → FR-RULES-008 → AC-RULES-008 |

## 这一 Phase 给谁用，什么时候用？

p2-reverse-reader｜旧改选测前｜一个真实 domain 符号或文件｜在职责登记选中定义行并打开业务卡，按实际消费者选到旧测试｜测试作者保有断言与合同。

## 开始前读什么？

先读 `tools/cli/stage-runtime.mjs` 的 `captureOutputSettlement`、`capture-tests`、`"verify:execute"`，再读 `specs/modules/capture-settlement.md` 的「四样指到代码」。公开 `verify` 经 facade 到协调分支，按是否有任一输出引用构造结算，认证 handle 注入受保护记录目录，私有采集器写原回执，分支把真实失败记入阶段并返回给调用方。

第一包执行者交项目入口「从业务问题查模块」、模块索引「索引／状态三态」和业务词锚 `GLOSSARY.md#capture-output-reuse`、`GLOSSARY.md#quality-facts-and-originals`。后者在第一包先指向当前可打开的捕获卡场景六，第二包在同一节增稳定别名 `verify-command-evidence`。此处演示公开回执的用法，命令采集的归属仍是 run-command。开工前当前任务 owner 给认证 worktree 与绝对任务根；执行者从 task.json 取 project/task 并以公开 status 核对。设计可先走，实施在第一包实物、实施授权到达后开始。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | quality/evidence/build-code/P2/readiness.json | 机器 | P2 作者 |
| `node --version` | 0 | quality/evidence/build-code/P2/readiness.json | 机器 | P2 作者 |
| `node tools/cli/rule-tables.mjs lookup --root . --domain backend` | 可打开实际 backend 五列表命中条款 | quality/evidence/build-code/P2/readiness.json | 人 | p2-forward-reader |
| `node tools/cli/rule-tables.mjs lookup --root . --domain api` | API 表给真实合同源 | quality/evidence/build-code/P2/readiness.json | 人 | p2-reverse-reader |
| `node tools/cli/check-stage-steps.mjs --stage=build-code --step=1 --card --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211 --material-root=specs/clean-architecture-project-rules-20261211 --commit=cdf79e1aa23e3e3cfa7889e0d8cdd67b976caffd` | 读到 read-current-task-documents 与工作流技能锚，实施时传当时 HEAD | quality/evidence/build-code/P2/readiness.json | 人 | P2 作者及独立读者 |

## 每个文件由谁改，先做什么？

| 精确范围 | 写序、符号及原 owner | 使用者 |
| --- | --- | --- |
| MODIFY `tests/contract/module-docs-contract.test.mjs` | P2 先在 DOC-001 加过期坐标的原失败，再同批补 DOC-003 的装配和字段；DOC-002 延用四列约束及登记关联核对 | 模块文档维护者、两名独立读者 |
| MODIFY `specs/modules/capture-settlement.md` | 捕获模块原 owner 交本包写主，先修入口与指纹，再在同张卡场景六接命令事实用法；更新最近核对和检查覆盖说明 | 业务查询者、旧改使用者 |
| MODIFY `docs/architecture/move-map.json` | P2 在两个 domain 条目加 module_doc，补捕获卡自有记录；run-command 原条目补直接消费边。P5接收后重读 | 模块 owner、旧改选测者 |
| DO NOT TOUCH `src/`、`runtime/`、`tools/cli/`、原业务测试、归档、项目根导航与词表 | 实现归原 owner；第一包先维护导航和词锚。隔离变体只写测试根，命令原件在任务存储 | 旧调用者、证据读者 |

## L1 — 每张任务卡怎么写？

### T001 — 能按卡打开真实入口，并看到三种漂移各自变红

先在既有 DOC-001 检查按文档取出的行，不正确时打印小节、文件、原行及期望角色。用现有卡跑到目标失败，再修卡及测试。

- **任务编号**：T001
- **来源 / FR / AC**：R-005、R-007 / FR-RULES-005、FR-RULES-007 / AC-RULES-005、AC-RULES-007。
- **输入**：第一包实际入口和词锚；当前卡四样各小节的文件/行及简写坐标，首读 captureOutputSettlement。固定原始观测见 anchor-lines.json。
- **文件 / 符号**：符号与路径：`tests/contract/module-docs-contract.test.mjs` 的 DOC-001、checkFingerprints、sliceByMarkers、DOC-003；`specs/modules/capture-settlement.md` 的四样、指纹表和维护提示。
- **动作**：按职责核坐标，修文档过期行；在 DOC-003 原锚名列表和隔离读面补同一入口切片，添加字段角色与单引用行为断言。详见下方验收一、三。
- **使用场景**：p2-forward-reader｜卡发布后｜`specs/modules/capture-settlement.md`｜点开有输入引用时的真正构造点｜不直接向私有函数传参数。
- **输出 / 失败**：错位、错入口守卫、合同变义各触发具名目标失败。恢复时同一输入重新可用。
- **边界 / 禁止改动**：不改生产路由或原合同；只在隔离副本制造错行、改字段和错误守卫。
- **依赖**：none
- **测试层级 / 技能**：本地文档契约与认证 CLI 局部集成，主技能 `skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：原仓读面和独立认证任务。三组一次改一个真实条件，再还原；原始回执不可变。
- **RED/GREEN 门禁命令**：`node --test tests/contract/module-docs-contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-DOC-001 读旧 2750 报 requireOptions 的确切行；安装失败与0测试不算。
- **RED 证据**：planned: `quality/tests/p2-anchor-red.output`。
- **GREEN 判定器**：ORACLE-DOC-001；断言位置=`tests/contract/module-docs-contract.test.mjs`；真实行及角色正确，单改负控必红。ORACLE-DOC-003 同文件断言装配/合同的行为。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/anchors.md`、`quality/evidence/build-code/P2/acceptance/drift.md` 及两态命令原件。
- **覆盖上限**：静态定位只说明受核小节；注释、截断词、兼容桶同名不能满足实际角色。
- **停止 / 恢复**：坐标未登记报未定义，原模块 owner 确认角色后修同一对象，保失败输出并重跑相同判据。
- **完成**：前置是用例运行。完成是维护者指出首错、各反例各自红且同输入恢复绿。

### T002 — 手里只有代码也能找到同一张卡及其业务词

从代码路径或名字进入现有职责登记。精确路径选 source；裸名查 responsibility，区分领域定义和旧路径的 re-export。读者从命中行取 module_doc，再开唯一对应卡。

- **任务编号**：T002
- **来源 / FR / AC**：R-006 / FR-RULES-006 / AC-RULES-006；R-008 的反向起点供件。
- **输入**：两个 domain 实际登记与两张卡、T001 的有效入口与真实身份。
- **文件 / 符号**：符号与路径：`docs/architecture/move-map.json` 的 capture/decision-chain domain、run-command、两卡 source；`tests/contract/module-docs-contract.test.mjs` 的 DOC-002。
- **动作**：补 module_doc 精确卡路径；捕获卡按决策链卡同形独立登记。消费者回源核 task-handle 的真实 import 与调用，保已有直接导入者。把断言放原 DOC-002 隔离读面，含 JSON 文件。
- **使用场景**：p2-reverse-reader｜收到定义符号时｜`docs/architecture/move-map.json`｜记下匹配值、正确 owner、目标卡及实得业务词｜不另建符号索引。
- **输出 / 失败**：两跳取卡；同名不分角色、错卡仍存在、缺登记五项或错消费边均报告具体不符。
- **边界 / 禁止改动**：不得扩索引列、兼容导出或 decision-chain 卡正文。
- **依赖**：T001
- **测试层级 / 技能**：现有文档契约与两跳独立读者回放，`skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：在隔离材料逐次删字段、交换两张真卡、给不可读登记，分别观察 missing、stale、unknown。
- **RED/GREEN 门禁命令**：`node --test tests/contract/module-docs-contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-DOC-002 断言对缺少 module_doc 的实际 domain 行报告无本卡指针。
- **RED 证据**：planned: `quality/tests/p2-reverse-red.output`。
- **GREEN 判定器**：ORACLE-DOC-002；断言位置=`tests/contract/module-docs-contract.test.mjs`；两行对应各自业务卡且正确认出错卡与 missing。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/reverse.md`、同一命令原回执。
- **覆盖上限**：只覆盖两张已标准化卡及已核实的实际消费者。
- **停止 / 恢复**：scope、原登记、直接使用者不符回职责登记维护者；缺上游供件时保原错误，修复后只复走断边。
- **完成**：前置是职责表可读；完成是读者仅拿限定输入能选到同卡与业务词，错卡和错角色均被拒。

### T003 — 读者从命令失败找回原件，辨出断链和漏交

把命令事实的相邻用法补在既有捕获卡场景六，明示该用法归运行时采集与认证 handle。读者在同一关联中找到原规则、真实 caller、用例和目标断言。

- **任务编号**：T003
- **来源 / FR / AC**：R-008 / FR-RULES-008 / AC-RULES-008；P1 的导航验收消费同一份正向回放，避免重复首判。
- **输入**：T001/002 实际卡与登记、P1 的两个词锚，T002～T005 历史包原始 diff、用法与具名命令。当前任务存储给本次身份和外置证据。
- **文件 / 符号**：符号与路径：`specs/modules/capture-settlement.md` 场景六现行关联，`tests/contract/module-docs-contract.test.mjs` 中 DOC-001 检查五个起点的当前条目存在且作用域相符。
- **动作**：补唯一用法和精确指针；两位独立读者按验收四取证。原规则/合同仅引用，原日志及原断言仅只读。
- **使用场景**：p2-forward-reader｜自检真实失败后｜`specs/modules/capture-settlement.md` 及当次 N1 输入｜能打开本次 exit 7 的原件，点名错角色与漏交影响｜不把当前样板当全部功能验收。
- **输出 / 失败**：完整关联能从五起点回到一个动作、同词与 N1；只删动作而 N1 绿仍报告 missing。上游原件不全保留未知影响。
- **边界 / 禁止改动**：当前产品只改本任务列明的卡和文档测试。隔离条件与原输出、运行事实进入单独认证任务，不修改原回执。
- **依赖**：T002
- **测试层级 / 技能**：文档契约、具名 CLI 集成、隔离目标根及业务读者回放；`skills/backend-testing/SKILL.md`。
- **场景 / 夹具或服务**：F/R/P/D/M/S/N 在本卡验收四逐项还原；采集时用真实身份、原 stdout/stderr 与阶段事实。
- **RED/GREEN 门禁命令**：`node --test tests/contract/module-docs-contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-DOC-001 断言在删去命令业务动作后找不到限定 capture-tests 关系，且 N1 单独可仍绿。
- **RED 证据**：planned: `quality/tests/p2-action-red.output`。
- **GREEN 判定器**：ORACLE-DOC-001；断言位置=`tests/contract/module-docs-contract.test.mjs`；恢复原动作坐标。业务效果由验收四两位独立读者及原 N1 独立判。
- **证据**：planned: `quality/evidence/build-code/P2/acceptance/readers.md`、`quality/evidence/build-code/P2/acceptance/adoption.md`、`quality/evidence/build-code/P2/acceptance/impact.md` 与 `quality/tests/`。
- **覆盖上限**：夹具内目标采用只证搬运。旧链仅已交生产读边，测试专用判断仍给末包。
- **停止 / 恢复**：指错角色、错根、漏项、错身份时保存首断点及剩余可跑面，原 owner 修供件后只复走该支。
- **完成**：前置是目标用例真正执行；完成是两位读者交双向原答、该次真实输出和负控恢复，对新旧实际供件各作同版比较。

## 这一 Phase 怎么验收？

### 验收 1：AC-RULES-005 说明指向真正入口

从本任务工作树根执行本节命令。以下 `E` 是本包设计时原件根，`A` 是保存了 118 次调用的附录根。正式实施时，新增的目标断言要先独立运行到红，随后只修对应输入并运行同一命令到绿。两个时期的原件分开保存。

```sh
E=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2
A="$E/appendix"
node --test --test-name-pattern=ORACLE-DOC-001 tests/contract/module-docs-contract.test.mjs
python3 "$E/probe.py" line broken
python3 "$E/probe.py" line restored
```

在基线 cdf79e1，第一条 Node 命令只选中 DOC-001，旧断言实际 exit 0。两个只读探针分别以卡所给第 2750 行与源码实际第 2849 行作输入，实得 exit 1（`requireOptions`）和 0（`captureOutputSettlement(input, recordDir)`）。原命令及输出在 `$E/semantic-probe.json`。在原 DOC-001 增加源码行角色判断后，保过期卡跑同一 Node 命令须非零且点名首错；修卡再跑须 0 且该用例执行。相邻分派负控用错行/正确行各一次，原行见 `$E/review/narrow.json` 的 `adjacent-router` 与 `correct-router`。本次实施的两次 CLI 回执和 `output_ref` 逐一记入 `acceptance/anchors.md`。

- **怎么验**：从 `specs/modules/capture-settlement.md` 开始。从捕获输出复用卡的四样小节分别取限定符号和坐标。定位正则按声明、import、re-export、调用表达式或引号行为名分派；排除注释、任意字符串及同名同文件不同方法。以当前源码中的完整声明/分派/调用定位，保留可直达的具体行。DOC-001 解析包括同文件简写的各项坐标，未定义期望、跑出文件和错误作用域均具名失败；先处理真实错位再推算新位置。旧 2750 只在历史证据豁免，留在活入口必须红。
- **测试数据从哪来**：本任务当前源码与阶段一交付，坏样本人为隔离。改前取任务库 `quality/evidence/build-code/P2/` 的同名原始研究。
- **怎样算通过**：从 `specs/modules/capture-settlement.md` 回核原文。规则 `classifyCaptureOutput`、用例 `createSettleCaptureOutput`、合同 `CAPTURE_SETTLEMENT_CONTRACT` 与公开 `verify --action=execute` 各得其位。打开所报行看到两个 import、`captureOutputSettlement` 装配、两种引用任一存在才构造的语句及 facade 的 `"verify"`。基线坐标分别为 domain 143/31、usecase 24、CLI 26/27、1181、2849 与 facade 8。在入口小节补公开分派 `"verify:execute": "capture-tests"`（CLI 当前 3038），改指相邻其它 action 时必须红。行号始终从卡取，禁止在断言固定这些数字。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/anchors.md` 与当次 `quality/tests/` 原回执，实施任务 `quality/evidence/build-code/P2/acceptance/anchors.md` 记文档行、源码原行、角色、负控与恢复输出；命令原件在 `quality/tests/`。
- **谁判**：未参与维护的独立读者 p2-forward-reader 及 p2-reverse-reader；后者判反查与漂移中间态。
- **什么条件停手**：删坐标、错指同名私有方法或把入口落在全局参数校验行均需点名，不得靠同文件其它行的命中补足。 零输出、旧证据或筛选未执行用例时停该项，查原 owner，恢复后同输入重跑。

### 验收 2：AC-RULES-006 从代码找回业务概念

目标命令是 `node --test --test-name-pattern=ORACLE-DOC-002 tests/contract/module-docs-contract.test.mjs`。用当前两条 domain 定义行的原字节作 RED 输入，新增断言要求精确 `source` 唯一且 `module_doc` 等于本业务卡路径；缺字段时预期非零并点名该 source。补目标卡后原命令须 0、命中 DOC-002。再仅交换两张真实存在的卡，必须非零且点名错配路径，恢复后仍须 0。基线的两个查找输入、实际匹配行与原业务词见 `$E/reverse-lookup.json`，可读缺项和不可读对照见 `$E/review/narrow.json`。两项实施回执的实际引用与错卡输出记入 `acceptance/reverse.md`。

交给 P5 的接口是 `src/decision-chain/domain/commitment-rule.mjs` 定义行 → `specs/modules/decision-chain.md` → 词“决策链承诺来源”，并附当前消费者和合同 `DECISION_CHAIN_CONTRACT`。P2/T002 判这条反查和卡的归属。P5 在迁移接线、改写该卡后，以 P5 当版公开检查器、真实 caller 和合同验证文档漂移：隔离错指同名调用或错误合同应红，恢复同一坐标再跑同一断言应绿，原输出及回执由 P5 交最终选测者。

- **怎么验**：从 `docs/architecture/move-map.json` 开始。分别独立给 `classifyCaptureOutput` 或 `src/decision-chain/domain/commitment-rule.mjs`。只查现有职责登记。给路径时精确匹配 source；裸符号时在 responsibility 匹配完整代码词，区分纯分类器定义与旧桶 re-export，按定义所在 source 取 module_doc。两处都自称定义则报歧义。开卡后写出实得业务词“捕获输出复用”或“决策链承诺来源”、模块边界与原合同，并留登记原行、匹配值、卡标题。正向同卡期望来自第一包索引业务词列。首次从输入打开登记算一跳，随后打开卡算一跳。同页定位不加跳；打开源码核语义的额外步骤另记。禁止用全仓 grep 猜落点。
- **测试数据从哪来**：本任务当前源码与阶段一交付，坏样本人为隔离。改前取任务库 `quality/evidence/build-code/P2/` 的同名原始研究。
- **怎样算通过**：从 `docs/architecture/move-map.json` 回核原文。两个 domain 主文件分别指向捕获卡及决策链卡。两卡各自拥有 source、destination、owner、consumer、删除条件的记录。原 run-command 条目包含生产直接导入者 task-handle，和经用例注入的间接调用区分清楚。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/reverse.md` 与当次 `quality/tests/` 原回执，`quality/evidence/build-code/P2/acceptance/reverse.md` 保存两张逐跳原答与错角色对照。对 run-command 同一记录并读原 import 与注入边，实际直接导入者同步写入 consumer 与 module_consumers，保留原有其它真实项。给末包 `module_consumers` 当前实边及两端源码引用。
- **谁判**：未参与维护的独立读者 p2-forward-reader 及 p2-reverse-reader；后者判反查与漂移中间态。
- **什么条件停手**：登记可读却缺唯一匹配时记 missing，登记不存在、读取被拒或 JSON 无法解析时记 unknown 并保原错误，分开恢复；把两张存在的卡互换、仅在 retention_basis 散文提另一张卡或将私有采集器当可接 `recordDir` 的公共 handle，名称和文件都在也须报错。 零输出、旧证据或筛选未执行用例时停该项，查原 owner，恢复后同输入重跑。

### 验收 3：AC-RULES-007 实际变化能暴露陈旧说明

目标命令是 `node --test --test-name-pattern=ORACLE-DOC-003 tests/contract/module-docs-contract.test.mjs`；错行单独跑验收一的 DOC-001 命令。基线 DOC-003 只检查旧切片。实施时用 `||` 改 `&&` 并同步重算指纹、或仅在 `semantics.reused` 把 `priorReceipt.output_ref` 改名并令旧词留在兼容文字，分别跑 DOC-003；各预期非零且点名“仅给一个引用”或所取字段角色。逐项恢复同一命令各得 0。读者在恢复前核旧 N1 的读键错误和新键的真实输出。

```sh
G="$E/review/guard-replay"
python3 "$G/oracle.py" "$G/run-xw6mpxaa/mutated.json"
python3 "$G/oracle.py" "$G/run-xw6mpxaa/restored.json"
python3 "$E/probe.py" field broken
python3 "$E/probe.py" field restored
```

前两条读取真实公开对象及各自的磁盘回执。四种输入依次为无引用、仅 `output_ref`、仅 `receipt_ref`、两者均给。每次要有新回执；后面三种应指向候选输出并有 `reused`。错守卫的两种单引用实得本次新输出，命令退出 1；恢复后四种都吻合，退出 0。`$G/run-xw6mpxaa/summary.json` 的 `all_receipts` 列出原回执。后两条重读合同片段的改名与恢复，实得 1/0；有意保留兼容词的额外对照读 `$E/review/narrow.json` 的 `compatibility-text-only`。公开返回键改名的冻结 N1 错态用 `$A/raw/S-frozen-N1/command.json` 与 `stderr`，恢复用 `$A/raw/S-restored-N1/command.json` 与 `stdout`；两次同名实际测试分别退出 1/0。`$A/outputs/S-new.receipt.json`、`S-new.output` 及 `S-new.facts.jsonl` 可合读同一失败 7。

- **怎么验**：从 `src/capture-settlement/domain/reuse-rule.mjs` 开始。复用 DOC-001/003，在现有隔离副本分别做三组单变量实验，再各自恢复。① 给指纹表补第十一项入口构造，切片从 `const settlement =` 至 `let captured;` 前，改守卫为两者都要并重算新指纹时仍必须红。取相同 argv，对无引用、仅 output_ref、仅 receipt_ref、两者四种真实公开输入核本次回执、候选输出与 disposition。单引用被忽略则断言失败；同步校验器的锚名列表与 scratch 复制范围。② 只把现行行号偏一行，指纹不变，按该小节及行内期望验证必须红。③ 在模块卡「管什么」明示的回执字段 `output_ref` 与合同对象本身（到 `function contractCode` 前）按完整字段和角色比较：读取导出的 CAPTURE_SETTLEMENT_CONTRACT.semantics.reused 内所指 priorReceipt.<字段>，不接受兼容文字、注释或同名返回值。旧字段只留在兼容说明也应红。只改名为 `command_output_ref`，同步所有受影响指纹，保旧卡字段必须红。CLI 的 `receipt_ref`、函数名和普通散文按所属源读，不能把所有代码字体当合同字段。
- **测试数据从哪来**：本任务当前源码与阶段一交付，坏样本人为隔离。改前取任务库 `quality/evidence/build-code/P2/` 的同名原始研究。
- **怎样算通过**：从 `src/capture-settlement/domain/reuse-rule.mjs` 回核原文。三组均有具名目标失败、同一命令恢复绿。另按旧卡附录三 S，隔离修改公开返回及同锚合同、保 exit 7 的原回执，冻结的 N1 红；同输入新字段可读真实输出、旧字段缺席，第二读者必须在恢复前用新合同自行读取字节，点名旧用法与其 owner。更新同一关联中的用法与断言指针后重走，再复原夹具与冻结 N1。只在文件内等长替换注释且坐标、公开结果不变，给原件和 `no-change`，无须改词。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/drift.md` 与当次 `quality/tests/` 原回执，`quality/evidence/build-code/P2/acceptance/drift.md` 各留改前、单项差异、原失败、恢复、原 owner；保留实际 `quality/tests/` 原件。第三组供需求八同次回读。
- **谁判**：未参与维护的独立读者 p2-forward-reader 及 p2-reverse-reader；后者判反查与漂移中间态。
- **什么条件停手**：仅重算指纹掩盖旧词、只比子串、只改断言期望以适配坏结果、等价变更被迫造词，任何一项均不成立。 零输出、旧证据或筛选未执行用例时停该项，查原 owner，恢复后同输入重跑。

### 验收 4：AC-RULES-008 用真实正反路径证明关联

在新建的认证夹具中，`python3 "$E/smokes/replay.py" public` 每次读取项目和任务身份，执行一次错身份和一次正确身份的公开调用，打印本轮隔离目录。实际被调用的命令如下。`WORK` 取本任务工作树绝对路径，`R` 取上述脚本本次打印的目录；调用必须在 `$R/repo-p2-smoke` 运行，`WORKFLOWHUB_TASK_DIR` 指本次夹具。保留历史样本原字节。输入 `n1.json` 的 argv 是 Node 执行 `process.stderr.write("owned target failure\n"); process.exit(7)`。

```sh
WORK=$(git rev-parse --show-toplevel)
replay_log=$(python3 "$E/smokes/replay.py" public) || exit 1
R=$(printf '%s\n' "$replay_log" | head -n 1)
(
  cd "$R/repo-p2-smoke" || exit 1
  export WORKFLOWHUB_TASK_DIR="$R/storage"
  node "$WORK/tools/cli/stage-runtime.mjs" verify --action=execute --stage=build-code --project=demo --task=demo-task --task-path="$R/storage/Projects/workflowhub/tasks/p2-smoke" --input="$R/inputs/n1.json"
  node "$WORK/tools/cli/stage-runtime.mjs" verify --action=execute --stage=build-code --project=workflowhub --task=p2-smoke --task-path="$R/storage/Projects/workflowhub/tasks/p2-smoke" --input="$R/inputs/n1.json"
)
```

错身份 exit 1 并报告 `identity conflict`，正确调用的 CLI、回执、对应阶段事实均为 7，`output_ref` 的字节为 `owned target failure` 加一个换行。具体基线回执在 `$E/smokes/public-paeebq46/storage/Projects/workflowhub/tasks/p2-smoke/quality/tests/2026-12-11-001-card05-owned-failure.json`，阶段读回在 `$E/smokes/public-paeebq46/logs/status-after-n1.stdout`。正式实施只把当次运行实际返回的引用记入 `acceptance/readers.md`。

下面三组分别把文档关系、漏交及用户用法的断言，与底层行为证据分开。前两组在保留的原输入上可直接重放。第三组用原测试自建认证夹具。每一条单独观察退出码。

```sh
grep -F '| 候选业务动作 |' "$A/inputs/D-action.after"
grep -F '| 候选业务动作 |' "$A/inputs/archive-table.md"
grep -F 'createSettleCaptureOutput' "$A/inputs/M-drop-item.after"
grep -F 'createSettleCaptureOutput' "$A/inputs/M-drop-item.before"
npm exec --offline -- vitest run tests/contract/card05-runtime-target-behavior.test.mjs -t '^N1 target: public verify preserves real nonzero receipt and summarizes it in stage evidence$'
```

只删动作及只漏真实用例各得 1，恢复各得 0。归档候选表是基线实验输入，正式验收在新写的场景六用当前动作行与 DOC-001 重演。N1 精确命中 1 个用例才算执行，删动作时仍绿；漏交用例的原 smoke 也仍 10/10。逐项原命令、退出及两个流在 `$A/raw/D-action-read/`、`D-action-N1/`、`M-countercheck/`、`M-smoke-complete-imports/`。其余正反见 `$A/runs.json` 中各具名行：F 由 F-backend/F-api/F-N1 到原输出；R1～5 按 R-rule/R-contract/R-interface-qualifier/R-action-qualifier/R-test 查同一关系；P-wrong-root-reader=1、P-restored-reader=0；同名角色 role-call-private=1、role-call-handle=0；同一词域 term-status-T1=1、term-seeded-status-two-scopes=0；等价注释 N-comment-N1=0、N-comment-public=7。每行给原 argv、实际 cwd、exit；完整原流和断言在同名 `raw/<case>/`；独立读者在正式实施版本重跑并实记结果。

- **怎么验**：从 `tests/contract/card05-runtime-target-behavior.test.mjs` 开始。阶段一交当前 AGENTS「从业务问题查模块」和索引的「索引／状态三态」。未参与维护的两位读者隔离拿题。第一人从业务问题找捕获卡四样，被给“任务状态”“命令回执”时均在两跳内停在无现行卡的裁决，前者有归档示范、后者归 run-command 核心模块行。第二人从符号回同卡，另从规则、合同、`openTask().captureCommand`、`capture-tests` 协调分支、具名 N1 测试各自独立起步，记录证实的业务动作、词条、同一合同及目标断言。在捕获卡既有「六场景怎么用」的行为验证场景增一处相邻用法，登记稳定锚 verify-command-evidence 下的原规则、原 API、限定 handle、capture-tests 从取参到 return captured、N1 完整标题和 GLOSSARY.md#quality-facts-and-originals。P1 给当前根词表对应条目加稳定锚，捕获复用概念另归 #capture-output-reuse。反查从前门定位当前卡，只在该现行关联中精确匹配，重复条目报歧义。此用法不给 run-command 宣称已有模块卡。正向到卡同一份记录交阶段一回填验收二，不重复首判。
- **测试数据从哪来**：本任务当前源码与阶段一交付，坏样本人为隔离。改前取任务库 `quality/evidence/build-code/P2/` 的同名原始研究。
- **怎样算通过**：从 `tests/contract/card05-runtime-target-behavior.test.mjs` 回核原文。用已认证工作树和真实身份先跑按域 lookup，再走公开 verify。按改前原样复用 Node 环境、项目、任务、cwd、输入、入口和断言。独立记录 `argv/cwd/exit/stdout/stderr` 与原生 JSON、可读 `output_ref`、阶段失败事实。T002 核原规则与唯一合同。T003 核状态样板的现行读点及归档边界。T002 用原 D6 输入核同字节新回执及错配 unknown；T004 新功能真跑「五段跑通」及「删 spec 四样的『调用入口』行」，前者游标写出，后者报 NEW-FEATURE-FOUR-CARRIERS-MISSING、游标未写。T005 核旧链实际选择后的生产读取用例（成功可读，缺原话报错），保其独立旧债。测试进程绿时还须证明目标场景实际运行。原输出/身份差异未解释，保受限及原 owner。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/readers.md` 与当次 `quality/tests/` 原回执，`quality/evidence/build-code/P2/acceptance/readers.md`、`acceptance/adoption.md`、`acceptance/impact.md` 与 `quality/tests/` 的前后同输入原件。每支给断点、实际结果、局限、收到者与修复后从哪继续。余下历史更正与旧链迁移交阶段五。
- **谁判**：未参与维护的独立读者 p2-forward-reader 及 p2-reverse-reader；后者判反查与漂移中间态。
- **什么条件停手**：分别切断最后一条导航、删除规则或合同指针、限定符号改 `captureCommandRemoved`、仅删业务动作坐标并保 N1 绿、把 handle 换底层同名函数、把运行任务错解成 Phase Task、独立复算若有两个真实应交项，删一项仍保同支 smoke；若只有一项，删唯一项仍保 smoke；没有可核样本写未覆盖并指前写主、将隔离根指回源根或用历史/错身份命令。逐组判首断。用同版实际 git diff（含本次新增）和原调用/合同独立重算应交项及影响。读者缺语境问 “Task” 时分出两个有源含义。隔离采用先在目标根看到缺表，init、空表、填原规则与词条、lookup、目标根变更及再次 F/R；错根必须失败。仅证明隔离搬运。 零输出、旧证据或筛选未执行用例时停该项，查原 owner，恢复后同输入重跑。

## L2 — 怎么验证？

首命令从认证工作树运行 `node --test tests/contract/module-docs-contract.test.mjs`。先保新增目标断言读到 requireOptions 的失败，再同一环境跑正确位。四样小节内按每个源码引用（含紧随路径的 `:行` 简写）解析，任何未分配角色都具名失败。基线逐行读数在 `quality/evidence/build-code/P2/anchor-lines.json`；行号以当时的 commit 为前提，实际实现再算。入口切片起止两行锚为 `^    const settlement = input` 到 `^    let captured;` 前，起始条件若重写需更新标记并核实际行为。

第二位独立读者在隔离 checkout 只改一个字段，用同样原命令分别读红与恢复；旧键留在另一字符串/注释时，核真正 `priorReceipt.<字段>` 及公开行为。旧源码坐标仍可打开时，先保存冻结 N1 第 116 行 `readFileSync(receipt.output_ref)` 的实际失败，再用改后合同读新键；核该次原 stderr、磁盘回执的原字段、阶段事实和退出 7，指出接口 owner 与旧用法 owner。恢复源码及用法后再跑冻结 N1。

“子命令失败后去哪找原输出”的实际关联只放在既有场景六。正向从项目入口经「质量事实与原件」到现行场景，再看原接口和真实输出。反向分别给① `specs/backend/architecture.md#专业规则与失败边界` ② `specs/api/contract.md#专业规则与失败边界` ③ `runtime/task/task-handle.mjs#openTask().captureCommand` ④ `tools/cli/stage-runtime.mjs` 的 `capture-tests`（验证输入→captureCommand→recordBuildCodeCommandEvidence→return captured）⑤ `tests/contract/card05-runtime-target-behavior.test.mjs` 的完整 N1 名。只在项目入口所指的现行关联精确查，不从归档候选偷看答案。域表缺最后一跳、限定名变更、只删动作三项分开记录；定位首断并恢复同一条。可读但丢行是 missing，文件读不出是 unknown，指向同名错职责或旧用法是 stale。

**可复制的改前与改后入口**。从本任务工作树执行下列四条，按实际 HEAD、环境、身份和输入区分两个时期。`public` 实际运行公开 verify，并从实际 task 根断言原回执/阶段/输出；`historical` 直接读取 T002 D6 原输入再重绑隔离绝对引用。`tests` 检查具名执行数、原合同与 N1；`branches` 产生 T004 五段和 T005 旧入口结果。具名的每条底层 argv、cwd、参数、环境及原输出另见本包 `commands.md`、`smokes/findings.md` 和原 logs JSON。控制命令自身的 0 不冒充业务 0。

```sh
S=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211/quality/evidence/build-code/P2/smokes
python3 "$S/replay.py" public
python3 "$S/replay.py" historical
python3 "$S/replay.py" tests
python3 "$S/replay.py" branches
```

正式实施还在本次已授权的认证工作树，以当前任务认证 project/task 和实际 input 跑公开 verify，记录命令、cwd、逐跳、CLI exit、子进程 exit、原回执和阶段事实。先取当前输入非零退出7与 `owned target failure`，错身份报冲突，再与成功复用输出的退出0正例比较。隔离研究与历史回执均不得替代该次。

| 上游真实供件 | 精确测试选择或入口与可观察差异 |
| --- | --- |
| T002 输出合同、原 D6 四个输入 | `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t ORACLE-CAPTURE-CONTRACT-PUBLIC`；每次新回执；同调用同字节共用原 output_ref；错配为 unknown，用本次新输出。 |
| T003 核心读取样板 | `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t 'public verify and status preserve current command evidence'`；验已公开保存的失败 7、原引用及原游标。 |
| T004 真实新功能材料供给 | `npm exec --offline -- vitest run tests/contract/new-feature-material-integration.test.mjs -t '五段跑通\|删 spec 四样的「调用入口」行'`；完整五段均0，删入口后1/1/0/1/1且不写游标。必须两条真实用例都执行。 |
| T005 旧链改架构并改功能已选读取边 | `node tools/cli/check-decision-log-chain.mjs --file specs/archive/n10-finite-check-wiring-20261020/decision-log.md`；原同输入20 warnings、exit 0。`branches` 下 S5 原件可读0，S6 缺原件1含 ANSWER_COMMITMENT_ANCHOR_MISMATCH。全文件历史归档路径红仍记独立缺口，旧判断接线由 P5 承担。 |

借原上游完整 diff 与当前实际差异（包括新增未跟踪交付）、选中路径和原 owner 的输入输出重算本次分母。给分类器和用例两项，只删用例并保留其10条测试，应点名漏项与下游选测未知；此处10为旧样本实测，以 smokes 原件重算。只有一个实际应交对象时删唯一项；没有能核的对象时写未覆盖。只改注释且同语义/坐标，保同一次 N1/回执给 no-change。

采用回放只用隔离目标根：缺域表 lookup=3，init=0，空表 lookup=4，填本根规则行后 lookup=0。读者验实际 realpath、词条、规则/用法与 owner 均属于本根；把链接改回源项目时 lookup 仍可0但根判必须失败。按现项目锁/delta 将一处指针换到新标题，逐件读回，再走 F/R，恢复前核旧消费者与仍等本次 after 的字节。归档原卡供源，范围内的现行数据及原测试保真实位置。样本只证目标隔离根，第二真实项目未验。

## 下一消费者拿什么继续？

P1 用本包一次真实两跳回放回填导航验收。P5 和旧测试选择者接 `quality/evidence/build-code/P2/acceptance/impact.md`，其中每条有领域词、原合同、限定路径、动作、具名测试、当次回执及旧调用方。P5 后改同一登记前重读当前 source/module_consumers，以真实 diff 重算，不能拿本包已绿代 P5 新版本。接口、图、配置与页面不在本包变更面；任何未核实的受影响支路保 unknown 和原 owner。

## 派发预算

实施由一位作者持相同写面依次完成三项。两个独立读者按方向分工，自主读取、测试、记录第一断点；复用同一组回放，修后仅复走受影响面。七步流程见 `workflows/build-code/SKILL.md#phase-delivery-done` 与 `skills/run-phase/SKILL.md`；本卡设计审只运行一次。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#实现设计全局权威`
- **写入集**: `phases/index.md#execution-index` sha256=404e4a48713aa5da145338c4ee9cb2f513b44d0c0cad65bc76752882cda62321
- **依赖**: P1
- **消费者**: 模块维护者、P1 导航读者、P5 旧改与更正作者
- **gate_cmd**: `node --test tests/contract/module-docs-contract.test.mjs`
- **oracle**: ORACLE-DOC-001；断言位置=`tests/contract/module-docs-contract.test.mjs`。同文件的 ORACLE-DOC-002 / ORACLE-DOC-003 分判登记、指纹与实际字段。人读协议见本卡验收四。
- **evidence_path**: `planned: quality/evidence/build-code/P2/acceptance/impact.md`
- **STOP**: 文档、登记或认领的样本错位，交原模块 owner；保留原失败，修当次断点后重走同一条。
- **覆盖 AC**: AC-RULES-005、AC-RULES-006、AC-RULES-007、AC-RULES-008
- **Done**: 前置为结构能读和命令能跑；完成条件为四条验收都取得独立效果、坏例与恢复原件。AC-RULES-005/006/007/008 当前均 incomplete，分别待受权实施后的 anchors.md、reverse.md、drift.md、readers.md 与 impact.md，不拿设计试验充抵。
