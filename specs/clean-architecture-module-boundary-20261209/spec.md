# 功能规格：模块边界与共同规则

本文件写给模块作者、实施者与独立验收读者；读完要能定位 T002 的目标、五条规则、五要素合同与唯一验收判据。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准。
> 本文件不复述标准，只说明自己的例外。
> 例外：`## 实现设计（全局权威）` 与四个小节名逐字读取，保留原词。
> 验收标准与档位不自造：写法见 `docs/architecture/test-asset-governance-rules.md`；
> 八值档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。

本阶段目标：在 T001 已选定的「执行验证并保存回执」链上，把五条架构规则写成可判标准，并在该链入口落一份五要素合同，让真实调用方与针对性测试引用同一份声明；做完由独立验收者按 Appendix A 判定。

本文件承载产品行为与全局实现设计；Phase 文件只写各包差异，索引只存指针。
引用决策日志的稳定目标与裁决时给指针，不在本文件重写第二份产品目标。

## 这是什么，给谁用？

给模块作者一份能当场判断「这段代码合不合规矩」的标准，并给调用方和测试一份共同的模块使用说明书。

- **功能名**：模块边界与共同规则
- **来源**：`specs/clean-architecture-module-boundary-20261209/decision-log.md` 第 2 段（需求 12、21、报告 A/B/C）；归档 T002 卡；T001 交接节
- **状态**：两 Phase 已实施——P1 实现 `5a53f94a`、P2 实现 `15b59f49`、页锚与判词回写 `1fa46b2a`；AC-ARCH-001 pass（判者 `p1-judge`）；AC-CONTRACT-002 incomplete（判者 `p2-acceptance-reader`；机器面 pass，未闭环项是 t003-module-selector 下游读回未发生，owner＝t003 执行者）；判词见 `phases/P1-规则与反例.md`、`phases/P2-合同与同源.md`。`decision-log.md` 文首「当前状态」停在本任务入口时点、未随实施回写；状态以两 Phase 卡判词为准。

## 一页看懂：谁要什么结果，怎么算通过？

开发者拿五条规则判一段真实代码；模块维护者在入口找到唯一合同，调用方和测试读同一份。

- **需求 1**：五条架构规则写成可判标准，开发者能指出真实代码里哪行是业务、哪行是技术、哪行是装配、哪行是纯查询。
- **需求 2**：选中模块入口有一份五要素合同，真实调用方与针对性测试引用同一份声明；冲突副本被拒认。
- **最大影响面**：`specs/backend/architecture.md`、`specs/api/contract.md`、`runtime/interface/output-reuse.mjs`、`tools/cli/stage-runtime.mjs` 的捕获结算、两个既有契约测试、新增 `tests/contract/clean-architecture-contract.test.mjs`、`docs/architecture/move-map.json`。
- **验收信号**：判据见 Appendix A 的 AC-ARCH-001 与 AC-CONTRACT-002。
- **非目标**：不全仓迁移；不新建 domain/application/infrastructure 目录体系；不新增生成链；不改七类公共命令、用户配置、task 格式和历史原件；不做 T003–T011 的活。

## 为什么做，给谁用？

墙上只有一句「业务在里面、技术在外面」，开发者拿它判不了一段真实代码；模块怎么用写在三个地方，三份说法不一致。

### 需求 1：五条规则可判

现在 `specs/backend/architecture.md` 的「专业规则与失败边界」只有一句窄接口约束；T001 只留下五条试行规则，没有标准正文；四个反例没有固定判据。开发者改一处业务判断，仍要翻好几个文件；换一个实现，仍要在全仓找调用点。

需求 1 要求把五条规则写成能判真假的条款，用 T001 那条真实链和一处独立调用对照验证，并用四个反例证明规则真的会拦住人。来源是需求 12、报告 A/B/C 与 T002 卡附录 C/D。

- **FR-ARCH-001**：五条架构规则写成可判标准，开发者能指出真实代码里哪行是业务、哪行是技术、哪行是装配、哪行是纯查询。
- **FR-ARCH-002**：依赖复验三面各给结论，四个反例各自红在具名断言。

### 需求 2：五要素合同同源

现在 `captureOutputSettlement` 一边读回执和输出字节，一边在同一个 `try/catch` 里判断「复用/错配/未知」；`output-reuse.mjs` 只有两个纯谓词；测试只 import 两个谓词，没有 import「谁决定复用」的声明。改一个字段，调用方和测试可能各改各的。

需求 2 要求在选中模块入口落一份五要素合同，写清身份、形状、语义、异常、状态；真实调用方和针对性测试直接 import 同一份；另造一份冲突副本必须被拒认。来源是需求 21、报告 A 与 T002 卡附录 D。

- **FR-CONTRACT-001**：选中模块入口持五要素合同（身份/形状/语义/异常/状态）。
- **FR-CONTRACT-002**：真实调用方与测试引用同一合同；冲突副本被拒认。
- **FR-CONTRACT-003**：正常/复用/错配三情形可执行例子。

### 背景是什么？

T001 已选定「执行验证并保存回执」链，公开入口是 `verify --action=execute`，结算在 `captureOutputSettlement`，纯判断在 `output-reuse.mjs`。T001 的交接节、改前基线、五条试行规则与成本读数已可读；T002 只消费，不重选链、不重做样板。

## 做成什么样？

两条验收分别判规则和合同；正文只写场景与落点，判据见 Appendix A。

### 验收 1：架构规则可判

场景 1：一个没参与写规则的开发者，只读 `architecture.md#专业规则与失败边界`，对捕获链的真实代码指出内层判断、外层读写、装配点、纯查询，并说出四个反例各违反哪条。
落点：P1 与 `phases/P1-规则与反例.md`；门禁命令由该 Phase 卡给出。
判据：见 Appendix A 的 AC-ARCH-001；通过、失败与证据只在那里写。

### 验收 2：合同五要素可判

场景 2：一个调用方和一个测试作者，只看 `output-reuse.mjs` 的合同声明，能正确调用并判出复用、错配、未知；另造一份冲突副本必须被拒认。
落点：P2 与 `phases/P2-合同与同源.md`；门禁命令由该 Phase 卡给出。
判据：见 Appendix A 的 AC-CONTRACT-002；通过、失败与证据只在那里写。

## 打算怎么做？

复用 T001 的捕获链与两个纯谓词，在选中模块入口收拢合同；不建全仓目录，不换技术栈。

### 方案 1：模块入口持合同，沿已有装配窄改

做什么：`output-reuse.mjs` 增加纯分类判断与合同声明；`captureOutputSettlement` 只保留读文件、路径/安全校验和字符串格式化；两个既有测试改为引用同一份声明；`architecture.md` 与 `api/contract.md` 写标准正文。
为什么这样：判断能单测，调用方和测试同源，旧行为不变；比新建生成链轻。
怎么验：T001 基线仍绿，旧测试仍绿，四个反例和五正五负按 Appendix A 红/绿。
失败怎样：若两处真实调用无法共享同一份声明，回退方案 C（只补入口导航）并缩范围；不把文档副本冒充合同。

## 阶段大纲：几个阶段，各交什么？

两阶段，按交付与验收切；每包对应一个 Phase，包内差异写 Phase 文件。

- **P1 规则与反例**：交 AC-ARCH-001。改 `architecture.md` 规则正文与指针；新增规则测试与四反例；依赖三面结论。详见 `phases/P1-规则与反例.md`。
- **P2 合同与同源**：交 AC-CONTRACT-002。改 `api/contract.md` 合同判法；在 `output-reuse.mjs` 落合同与分类器；改 `captureOutputSettlement` 调用；同步两个既有测试；交可执行例子。详见 `phases/P2-合同与同源.md`。

## 谁先谁后？

P1 → P2。P2 的合同说明引用 P1 的规则锚；P1 不碰 P2 的模块与测试。两包写集不重叠，可由两个执行者串行落盘，后写者开工前重读前写者当前字节。

## 还有什么没定？

- （已消解）分类器的精确入参形状与合同对象字段值已由 P2 定稿，见 `phases/P2-合同与同源.md` 的「T001 — 合同对象与分类器落在内层模块」节；本行只留去向，不再当未定项。
- T001 交接第二条命令的入口路径已失效，改用主仓入口并核三文件摘要；缺件回 T001 原执行者。
- T001 两份审查原件是 `authoritative:false`，018 有 major finding；只作背景，不作 T002 的通过证据。

## 实现设计（全局权威）

### 代码锚点

- `tools/cli/stage-runtime.mjs:1179` `captureOutputSettlement`（判断体见 `:1200-1208`）：当前把读文件、判断 ref/调用/字节、拼 disposition 混在一起。
- `runtime/interface/output-reuse.mjs:18-34`：`isSameInvocation`、`isSameBytes` 两个纯谓词，零 import。
- `runtime/interface/run-command.mjs:240-270`：`settleOutputReference` 字节不变量；`:330` `OUTPUT_SETTLEMENT_FAILED`。
- `tests/contract/clean-architecture-sample.node-test.mjs:59-65,96,148-160`：接线/导出/内存负例。
- `tests/contract/stage-evidence-contract.test.mjs:131-159`：复用/错配/等价。
- `specs/backend/architecture.md:13`、`specs/api/contract.md:13`：当前各只有一句窄接口约束。

### 接口与失败语义

- 合同入口：`runtime/interface/output-reuse.mjs` 的 `CAPTURE_SETTLEMENT_CONTRACT` 与 `classifyCaptureOutput`；调用方与测试 import 同一符号。
- 五要素：身份（回执+输出+调用）、形状（先收/可空/缺键）、语义（复用/无候选/回执不可读/调用不同/字节不同）、异常（`OUTPUT_SETTLEMENT_CONTRACT_INVALID`、`OUTPUT_REUSE_*`、`OUTPUT_SETTLEMENT_FAILED`）、状态（不写文件；复用不改字节；每次运行新回执）。
- 旧行为保留：`verify --action=execute` 的退出码、`output_ref`/`receipt_ref`、`output_disposition` 语义不变，**唯一例外**是「显式 `output_ref` 与回执不同且候选不可读」这一边界——改后先取字节，disposition 从 `candidate receipt/ref mismatch` 变成读取错误文案；该边界要在 D6 或冻结用例旁补一条期望文案；`run-command.mjs` 的写保护不削弱。

### 需求到阶段追踪

| 来源 | 需求 | Phase/Task | 验收 | Oracle |
| --- | --- | --- | --- | --- |
| R-12 | FR-ARCH-001 | P1/T001 | AC-ARCH-001 | ORACLE-RULES-D5 |
| R-12 | FR-ARCH-002 | P1/T002 | AC-ARCH-001 | ORACLE-RULES-D2 |
| R-12 | FR-ARCH-002 | P1/T003 | AC-ARCH-001 | ORACLE-RULES-EDGES |
| R-21 | FR-CONTRACT-001 | P2/T001 | AC-CONTRACT-002 | ORACLE-CAPTURE-CONTRACT |
| R-21 | FR-CONTRACT-002 | P2/T002 | AC-CONTRACT-002 | ORACLE-CAPTURE-CONTRACT |
| R-21 | FR-CONTRACT-003 | P2/T002 | AC-CONTRACT-002 | ORACLE-CAPTURE-WIRING |

### 全局验证策略

先跑 T001 基线：`cd <T001 任务根> && shasum -a 256 -c quality/evidence/t001-baseline-9936960ccb7bfdb27bf52586788ae060aa1407a50e95dacd25e9f158a7c80018/SHA256SUMS`，期望 20 行 OK、退出 0；再跑 `node --test tests/contract/clean-architecture-sample.node-test.mjs` 与 `npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --api=false`；再跑新规则/新合同测试；最后跑公开入口三情形。精确输入、RED/GREEN oracle 与门禁由各 Phase 卡给，不在此复制第二份。

## 怎么算通过？

判据只在 Appendix A。正文与决策日志只给指针。

### 验收判据在哪里？

Appendix A。

### 判定对象怎么与需求对齐？

Appendix B 给中文需求与机器编号的对照。

### 验收对象是什么？

两条 AC 的判定对象是同一候选版本的真实命令输出、测试原件和公开入口输出；不拿格式通过或文档存在冒充验收。

## 测试计划是什么？

| 层 | 命令 | 期望 |
| --- | --- | --- |
| T001 基线 | `shasum -a 256 -c .../SHA256SUMS` | 20 行 OK，退出 0 |
| 旧内层 | `node --test tests/contract/clean-architecture-sample.node-test.mjs` | 6/6 通过 |
| 旧公开 | `npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --api=false` | 4/4 通过；基线读数用的是带 `--api=false` 的同一条命令 |
| 新规则 | `node --test tests/contract/clean-architecture-rules.test.mjs` | 正例绿；四反例各自红 |
| 新合同 | `node --test tests/contract/clean-architecture-contract.test.mjs` | 5 正绿；5 负各自红 |
| 公开入口 | `verify --action=execute` 正常/复用/错配 | 退出码与 disposition 符合 Appendix A |

## 有什么风险和未决？

- 规则写成口号，开发者仍判不了代码；D5 读者五问答不出即失败。
- 合同对象变成文档副本，没有两个真实消费者；若如此回退方案 C。
- 测试改绿但没证明同源；冲突副本和删导出/导入必须红。
- T001 缺件与审查噪声不影响语义基线，但不能当通过证据。

### 补充材料与术语在哪里？

- 决策日志：`specs/clean-architecture-module-boundary-20261209/decision-log.md`
- T002 卡：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T002-模块边界与共同规则.md`
- T001 交接：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/t001-sample-comparison.md#样板交接`
- 两份报告：`.../quality/evidence/raw-requirements/2026-12-08-planning-gap-report.md`、`2026-12-08-delivery-quality-report.md`

## Appendix A — 验收判据（唯一权威）

- [ ] **AC-ARCH-001**：一个没参与写规则的开发者，只读 `specs/backend/architecture.md#专业规则与失败边界`，能对捕获链真实代码指出内层判断、外层读写、装配点、纯查询，并说出四个反例各违反哪条。
  关联 FR-ARCH-001、FR-ARCH-002。
判定方式：人读判语义＋命令判反例与依赖面（两者同属本条，不互相替代）；判定时点：P1 实现与独立审查改完后。
落点：P1/T001 与 `phases/P1-规则与反例.md`；门禁命令由该 Phase 卡给出。
验证：独立读者按固定五问答，并答 P1 追加的两项（规则二/规则三的身份、形状、语义；`run-command.mjs:317-320` 的附加观察）；四反例由隔离副本各跑一次，各自红在具名断言；依赖三面结论落 `quality/tests/dependency-edges.json`。
ORACLE-ARCH-RULES 核五问答案、四反例红点、三面依赖结论。
环境与数据：本机 Node 与 T001 隔离夹具；不写生产目录。
谁判：未参与实现的独立读者与独立测试作者，开发完成后判定。
承接：结论写 P1/T001 的「完成」及 `quality/tests/` 原件。
成本： executor=独立读者与独立测试作者；estimate_min=30；hard_cap_min=90；
  resources=T001 交接节、五条试行规则、`architecture.md` 候选正文、隔离夹具；
  observation=五问答案、四反例红点、依赖结论；retry_cap=1；evidence_tier=人工读回＋命令级。
资源来源：复用 T001 交接节与隔离夹具；不新造样张。
为什么不能再简：五问抓「规则能不能判代码」，四反例抓「规则有没有强制力」；再简只剩「文档存在」。
未执行记 `incomplete`，写判定者、观察协议与证据落点；`unavailable` 须给原因与恢复条件。
通过：五问逐条答对；P1 追加的两项答对；四反例各自红在具名断言；三面依赖结论齐；旧入口仍通。
失败：规则答不出、指错行、追加两项答不出、四反例有任一不红、依赖面用文本扫描冒充真实解析，或旧入口断。
证据：`quality/tests/d5-reader-readback.md`、`quality/tests/dependency-edges.json`、四反例输出原件。

- [ ] **AC-CONTRACT-002**：调用方与针对性测试从同一份合同声明判出复用、错配、未知；五要素 5 正例与 5 负例逐个可判；冲突副本被拒认。
  关联 FR-CONTRACT-001、FR-CONTRACT-002、FR-CONTRACT-003。
判定方式：机器可判；判定时点：P2 实现与独立审查改完后。
落点：P2/T001 与 `phases/P2-合同与同源.md`；门禁命令由该 Phase 卡给出。
验证：测试直接 import `classifyCaptureOutput` 与 `CAPTURE_SETTLEMENT_CONTRACT`；5 正绿、5 负各自红；冲突副本被拒；删导出/导入红；公开入口正常/复用/错配三情形断言 `exit_code`、`output_ref`、`receipt_ref`、`output_disposition`。
ORACLE-CAPTURE-CONTRACT 核五正五负、冲突副本、删除导出、三情形输出。
环境与数据：本机 Node、T001 隔离夹具、仓库自带回执与输出字节；不写生产目录。
谁判：未参与实现的独立测试作者与独立读者，开发完成后判定。
承接：结论写 P2/T001 的「完成」及 `quality/tests/` 原件。
成本： executor=独立测试作者与独立读者；estimate_min=30；hard_cap_min=90；
  resources=T001 交接节、`output-reuse.mjs`、两个既有契约测试、隔离夹具；
  observation=五正五负结果、冲突副本拒认、三情形输出；retry_cap=1；evidence_tier=命令级。
资源来源：复用 T001 隔离夹具与仓库自带回执；不新造样张。
为什么不能再简：五正五负抓「合同有没有形状和语义」，冲突副本抓「有没有唯一正本」，三情形抓「旧入口还通」；再简只剩「函数存在」。
未执行记 `incomplete`，写判定者、观察协议与证据落点；`unavailable` 须给原因与恢复条件。
通过：5 正绿、5 负各自红；冲突副本拒认；删导出/导入红；三情形输出符合预期；旧行为不变。
失败：合同对象只是文档副本、测试各持一份、冲突副本被接受、删导出仍绿，或旧入口断。
证据：`quality/tests/d6-executable-example.md`、合同测试原件、三情形输出。

> 验收判据停留在产品层；全局判定器映射见「需求到阶段追踪」，精确命令留给所属 Phase。

## Appendix B — 需求与编号对照

| 中文 | 机器编号 | Phase | 验收 |
| --- | --- | --- | --- |
| 需求 1 五条规则可判 | FR-ARCH-001 | P1 | AC-ARCH-001 |
| 需求 1 依赖复验与四反例 | FR-ARCH-002 | P1 | AC-ARCH-001 |
| 需求 2 五要素合同 | FR-CONTRACT-001 | P2 | AC-CONTRACT-002 |
| 需求 2 同源引用与冲突副本 | FR-CONTRACT-002 | P2 | AC-CONTRACT-002 |
| 需求 2 可执行例子 | FR-CONTRACT-003 | P2 | AC-CONTRACT-002 |

## 样本与读数

- T001 基线：`quality/evidence/t001-baseline-9936960ccb7bfdb27bf52586788ae060aa1407a50e95dacd25e9f158a7c80018/SHA256SUMS` → 20 行 OK。
- 旧内层测试：`node --test tests/contract/clean-architecture-sample.node-test.mjs` → 6/6。
- 旧公开测试：`npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --api=false` → 4/4。
- 新测试与公开入口读数由 P1/P2 的 Phase 卡给。
