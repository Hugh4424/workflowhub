# 功能规格：新功能默认做法（模块底座 + 新功能材料准备 + 需求发现）

本文件写给实施者、独立验收者与后续维护者；读完要能定位目标、需求、全局设计、Phase 顺序与验收入口。各包详细改法在对应 Phase 文件，本规格不重复包内细节。

> 来源：T004 决策日志、拆包件 v6、两份复盘报告覆盖表、五份包规格增量、外部模块结构调研。
> 范围：用户确认 A（模块底座 + 新功能默认 + 需求发现）；旧改（需求 14）和测试/回归/复用（需求 17）后续。

## 这是什么，给谁用？

给新功能作者、模块作者、规格作者、独立审查者和普通/小改动/复杂三条入口的派发者一套可执行的默认路径：先按业务模块分文件夹（领域/接口/用例），每个模块有固定文档和索引；新功能开工前查/建模块、写清四样并更新文档；make-decision 在拆包前先找全原始需求、列全歧义、做内外调研、问清用户，再交需求交接包。

- 功能名：新功能默认做法（模块底座 + 新功能材料准备 + 需求发现）
- 状态：实施完成（P1–P5 已提交，15 条 AC 有独立证据）；待最终收口
- 非目标：旧功能改造（T005）；测试/回归/复用（T011）；全量文档/术语（T006）；不改公共命令/第二套合同/进度账；不全仓迁移

## 一页看懂：谁要什么结果，怎么算通过？

- 模块作者：业务模块有 `src/<模块>/{domain,ports,usecases}` 三层，适配器在外，依赖朝里；旧行为保持。
- 新功能作者：先查/建模块，计划里四样指到模块文档；缺件/缺执行时点/伪查询在开工前被挡住。
- 普通/小改动作者：展示、确认、派工、首写前过同一道材料门；缺件不前进。
- 审查者：能从计划追到规则执行点；模块文档/合同/代码/测试可查、漂移会红。
- 用户：看到一页需求全集/意图/覆盖/未覆盖/下一步；缺件时看到拒绝文本与位置。

**验收信号**：Appendix A 的 AC-MOD/DOC/PREP/HOST/REQ 共 15 条；每条有四行标签与证据路径。

## 为什么做，给谁用？

### 需求 1：模块三层与文档底座

业务代码没有按业务模块分文件夹；模块知识只在一次性示范卡和聊天里；四样没有固定地方放、查询和更新路径也没有。要的是 `src/<模块>/{domain,ports,usecases}` 三层、每模块一份 `specs/modules/<模块>.md` + 总索引，四样指代码，依赖/测试/owner/更新/状态齐。

### 需求 2：新功能默认做法

新功能开发仍可绕过模块底座；只在文档里写“要用整洁架构”没有材料准备动作。要的是新功能先查/建模块、四样从模块文档取、改变模块时更新文档；缺件在展示/派工/首写前被挡住，但不影响旧任务和夹具。

### 需求 3：需求发现与交接包

make-decision 在拆包前没有需求发现步骤，只拿几句话或一张卡就拆，漏原始需求。要的是来源清单→内外部调研→消歧→只问用户能答的→用户确认真实范围→需求交接包→task-breakdown 第 0/1 条比对独立分母；少一条即停，只剩 4 条判失败。

### 背景是什么？

项目已有 T002 五条规则/合同、T003 六场景/模块卡协议、T001 回执样板；缺的是按业务模块分的三层代码、每模块固定文档、新功能材料准备、普通/小改动宿主接线、需求发现步骤。外部调研确认模块内三层有真实例子，但官方模块文档不含业务规则；规则留在代码，文档只指符号。

## 做成什么样？

- `src/capture-settlement/{domain,ports,usecases}` 三层真实对象；适配器在外；唯一装配点；旧入口/旧 import 行为保持。
- `specs/modules/capture-settlement.md` + `specs/modules/index.md`；四样指代码；六场景有路径/证据；AGENTS/GLOSSARY 可读。
- 复杂新功能计划按模块块写四样 + 执行时点；适用性三源；材料检查/开工核对同一判定；审查合同一条架构核对项。
- 普通/小改动在展示/确认/派工/首写前过同一道材料门；真实宿主信号齐。
- make-decision 需求发现 + 交接包 + 独立分母；task-breakdown 第 0/1 条停止点。

## 阶段大纲：几个阶段，各交什么？

| 阶段 | 一句话结果 | 详细卡 |
| --- | --- | --- |
| P1 | 关键模块「执行验证并保存回执」三层样板，旧行为/旧 import 保持，收益对照有读数。 | `phases/P1-capture-settlement.md` |
| P2 | 模块文档/索引/六场景，四样指代码，漂移会红。 | `phases/P2-module-docs.md` |
| P3 | 复杂新功能材料准备：四样/执行时点/适用性/三入口/8 处调用点。 | `phases/P3-new-feature-prep.md` |
| P4 | 普通/小改动宿主接线：展示/确认/派工/首写前同一道门，真实信号。 | `phases/P4-normal-small-host.md` |
| P5 | make-decision 需求发现/交接包/独立分母/失效/预算/用户页。 | `phases/P5-requirements-discovery.md` |

## 谁先谁后？

P1 → P2 → P3 → P4；P5 独立，可与 P1–P4 并行。包内任务串行；同一文件只有一个写主。

## 还有什么没定？

- P1 收益对照的改后读数要 T002 实验后填；更差则保留旧结构。
- P1 写回执搬进用例后，四条不变量（fd 身份/祖先/单链/原子发布）由外层实现保住，需实施后负控。
- P2 六场景的真实证据、P3 8 处调用点、P4 宿主真实信号、P5 独立分母/预算，都要实施后实测；当前是设计承诺。
- 小改动无程序首写门；收口仍无则 P4 不通过，用户重定范围。
- T001/T002/T003 供件有已知缺口，按 v6 §11 供件表停受影响包，不拿未覆盖收口。

## 功能需求

- **FR-MOD-001**：`src/capture-settlement/` 三个真实层（domain 纯判断、ports 四能力、usecases 经 ports/domain 并决定写回执）；适配器在外；唯一装配点；`src/**` 不 import runtime/tools/node。来源 R-12、CARD-18；关联 AC-MOD-001。
- **FR-MOD-002**：旧入口 `verify --action=execute` 行为与旧 import/导出兼容；回执除时间外逐字节等价；删旧导出/改签名必须红。来源 R-21、CARD-18；关联 AC-MOD-002。
- **FR-MOD-003**：同一代表性业务变更在改前/三层各做一次，记录改动范围/调用方/测试/独立维护者定位；三层不差于改前；**更差是 go/no-go 停止点：P1 及依赖包不得记完成，保留旧结构证据并携读数交用户重定范围**；含 P1 整链段。来源 R-15、CARD-23；关联 AC-MOD-003。
- **FR-DOC-001**：模块文档四样指代码（规则→domain 符号、入口→真实入口、步骤→usecase、合同→合同锚），不抄正文；依赖/测试/owner/更新/状态；AGENTS/GLOSSARY 可读。来源 R-16、R-21、CARD-09；关联 AC-DOC-001。
- **FR-DOC-002**：`specs/modules/index.md` 四列；业务词→模块→规则/合同/代码/测试；三态逐行；未标准化留 T005 入口。来源 R-16、R-20、CARD-15；关联 AC-DOC-002。
- **FR-DOC-003**：六场景各有输入/操作/可观察结果/失败反例/观察者；调用方/测试引用同一合同锚；代码切片变而文档未更新必须红。来源 R-20、R-21、CARD-15/21；关联 AC-DOC-003。
- **FR-PREP-001**：复杂新功能开工前先查 `specs/modules/index.md` 找模块；没有就建 `src/<模块>` 三层和 `specs/modules/<模块>.md`；计划按模块块写四样 + `执行时点：<用例次序>；before(<副作用>)`；功能改变模块时同批更新文档；缺件/缺时点/`after(...)` 非零点名；纯查询写豁免依据。来源 R-13、CARD-01/04；关联 AC-PREP-001。
- **FR-PREP-002**：适用性取决策日志/spec 需求到阶段追踪/目标 Phase Task 三源；三源冲突 `NEW-FEATURE-MIXED`；**启用范围内三源皆无、声明模糊或来源断链 → `NEW-FEATURE-BASIS-INSUFFICIENT` 非零拒绝**；只有已核实历史材料与 `material_path` 含 archive 判不适用、零 error；自报纯查询不足以豁免，伪查询必须走规则支；纯查询正例仍读回真实行。来源 R-13、CARD-02/06/22；关联 AC-PREP-002。
- **FR-PREP-003**：材料检查与 readiness 同一判定；判定先于缓存/游标；审查合同各补一条；8 处调用点逐项中性/同步；**反向依赖负例**（规则依赖指向 CLI/记录适配器）必须非零且开工记录不变。来源 CARD-06/07/08/23；关联 AC-PREP-003。
- **FR-HOST-001**：普通第 6/7 步展示/确认前过材料门；授权回执含命令/退出码/四份输入摘要/时间；确认前比对；派工携带；首写前重核。来源 CARD-03/05；关联 AC-HOST-001。
- **FR-HOST-002**：小改动第 5 步交卡前过同一门；首写前后写集 diff；无程序首写门则 P4 不通过。来源 CARD-03/05/17；关联 AC-HOST-002。
- **FR-HOST-003**：普通/小改动两条路线分开验收；最小整链删上游供件必须红；四类真实信号缺失即不通过；接不上交用户重定范围。来源 CARD-17/22；关联 AC-HOST-003。
- **FR-REQ-001**：make-decision 在 task-breakdown 前串起来源清单/内外部调研/歧义/用户确认/交接包；交接包含用户原话/调研结论/决定/需求全集/范围/影响/排除/覆盖。来源 R-14、CARD-19；关联 AC-REQ-001。
- **FR-REQ-002**：独立分母单独载体；task-breakdown 同时读交接包+分母；等数量替换/漏来源/漏意图/分母缺失必须停；**需求语义变化（原话/决定/范围/验收）使旧交接失效，纯排版编辑不算**；预算 200 行/20 文件/80KB 为初始阈值，owner P5 在实施时用真实交接包测量，超预算停并报告用户，不静默通过。来源 R-14；关联 AC-REQ-002。
- **FR-REQ-003**：报告 16 主题+L28 逐行承接或排除；上一轮根因账必读；用户一页展示；S1–S8 停点。来源 R-14、CARD-19；关联 AC-REQ-003。

## 实现设计（全局权威）

### 代码锚点

- `src/capture-settlement/domain/reuse-rule.mjs`、`ports/capture-settlement-port.mjs`、`usecases/settle-capture-output.mjs`；适配器 `runtime/interface/capture-settlement-receipts.mjs`；唯一装配点 `tools/cli/stage-runtime.mjs#captureOutputSettlement`；旧 `runtime/interface/output-reuse.mjs` 兼容导出。
- `specs/modules/capture-settlement.md`、`specs/modules/index.md`；`AGENTS.md`、`GLOSSARY.md` 受影响行。
- `skills/spec-specify/templates/spec-template.md`、`workflows/build-plan/SKILL.md`、`runtime/stage/stage-content-contracts.mjs`、`tools/cli/run-checks.mjs`、`tools/cli/stage-runtime.mjs` readiness/游标、`skills/wh-review/contracts/build-plan.md`、`contracts/spec-maker.md`。
- 普通/小改动：`workflows/make-decision/flows/normal/SKILL.md`、`flows/small/SKILL.md`、`skills/spec-maker/SKILL.md`、`skills/run-phase/SKILL.md`。
- 需求发现：`workflows/make-decision/SKILL.md`、`steps.json`、`skills/task-breakdown/SKILL.md` 第 0/1 条。

### 接口与失败语义

- 新功能判定：缺四样/缺执行时点/`after(...)`/伪查询/三源冲突 → 非零并点名模块块/行/Phase/owner；纯查询 → 豁免并读回真实行；旧材料/archive → 不适用、不产生新错误。
- readiness：判定先于缓存复用与写游标；失败不写游标。
- 普通/小改动门：缺件 → 退出 1、拒绝记录、不展示/不确认/不派工/不写码；授权回执与当前输入摘要不一致 → 重跑；小改动无程序首写门 → P4 不通过。
- 需求发现：交接包缺类/分母缺失/等数量替换/漏意图/需求变化 → 停 task-breakdown；预算超限 → 失败，不删内容通过。
- 旧入口/旧 import：退出码与处置文本不变；回执除时间外逐字节等价；删旧导出/改签名 → 红。

### 需求到阶段追踪

| 来源 | FR | AC | Phase | Oracle |
| --- | --- | --- | --- | --- |
| R-12、CARD-18 | FR-MOD-001 | AC-MOD-001 | P1 | ORACLE-MOD-001 |
| R-21、CARD-18 | FR-MOD-002 | AC-MOD-002 | P1 | ORACLE-MOD-002 |
| R-15、CARD-23 | FR-MOD-003 | AC-MOD-003 | P1 | ORACLE-MOD-003 |
| R-16、R-21、CARD-09 | FR-DOC-001 | AC-DOC-001 | P2 | ORACLE-DOC-001 |
| R-16、R-20、CARD-15 | FR-DOC-002 | AC-DOC-002 | P2 | ORACLE-DOC-002 |
| R-20、R-21、CARD-15/21 | FR-DOC-003 | AC-DOC-003 | P2 | ORACLE-DOC-003 |
| R-13、CARD-01/04 | FR-PREP-001 | AC-PREP-001 | P3 | ORACLE-PREP-001 |
| R-13、CARD-02/06/22 | FR-PREP-002 | AC-PREP-002 | P3 | ORACLE-PREP-002 |
| CARD-06/07/08/23 | FR-PREP-003 | AC-PREP-003 | P3 | ORACLE-PREP-003 |
| CARD-03/05 | FR-HOST-001 | AC-HOST-001 | P4 | ORACLE-HOST-001 |
| CARD-03/05/17 | FR-HOST-002 | AC-HOST-002 | P4 | ORACLE-HOST-002 |
| CARD-17/22 | FR-HOST-003 | AC-HOST-003 | P4 | ORACLE-HOST-003 |
| R-14、CARD-19 | FR-REQ-001 | AC-REQ-001 | P5 | ORACLE-REQ-001 |
| R-14 | FR-REQ-002 | AC-REQ-002 | P5 | ORACLE-REQ-002 |
| R-14、CARD-19 | FR-REQ-003 | AC-REQ-003 | P5 | ORACLE-REQ-003 |

### 全局验证策略

- `node tools/cli/run-checks.mjs --material-root <材料根>`
- `node --test tests/contract/clean-architecture-capture-layers.test.mjs`
- `node --test tests/contract/module-docs-contract.test.mjs`
- `node --test tests/contract/new-feature-material-contract.node-test.mjs`
- `node --test tests/contract/host-normal-gate.contract.test.mjs`
- `node --test tests/contract/host-small-gate.contract.test.mjs`
- `node --test tests/contract/host-chain-supply.contract.test.mjs`
- `node --test tests/contract/requirements-discovery-contract.test.mjs`
- `npx --no-install markdownlint-cli2 <本次改的每个 .md>`

## 怎么算通过？

Appendix A 是唯一验收权威；各 Phase 只引用 AC 编号。

## 测试计划是什么？

- P1：三层/依赖/唯一装配/纯查询/旧 import/旧行为/收益对照/整链段。
- P2：四样指代码/索引查询/六场景/漂移负控/AGENTS/GLOSSARY。
- P3：缺件/缺时点/时点置后/伪查询/旧材料不假红/三入口/8 处调用点/整链删供件。
- P4：普通四接点/小改动三接点/真实信号/展示后变化/两条路线分开/整链。
- P5：独立分母/等数量替换/漏来源/漏意图/分母缺失/需求变化失效/预算/报告覆盖/用户页。

## 有什么风险和未决？

- P1 收益改后读数未取，更差则保留旧结构。
- P1 写回执搬进用例后四条不变量需实施后负控。
- P2 六场景/P3 8 处调用点/P4 宿主信号/P5 独立分母与预算需实施后实测。
- 小改动无程序首写门；收口仍无则 P4 不通过并重定范围。
- T001/T002/T003 供件缺口按 Phase 卡停受影响包。

## Appendix A — 验收判据（唯一权威）

- **AC-MOD-001**：三层/四能力/唯一装配。
验证：读 `src/capture-settlement/**`，跑 `node --test tests/contract/clean-architecture-capture-layers.test.mjs`；检查 domain 零 import、ports 只声明、usecase 经 ports、`src/**` 不 import runtime/tools/node、入口唯一装配。
通过：三层真实对象；四能力名齐；写回执经端口；依赖/装配负例红；纯查询未迁。
失败：domain 出现 IO/路径/外层 import；usecase 直接 import 别的模块 domain；ports 出现具体实现；装配出现第二处；纯查询被硬塞三层。
证据：`quality/evidence/spec-maker/P1-capture/` 的回执与测试输出。
FR：FR-MOD-001。

- **AC-MOD-002**：旧入口/旧 import 兼容。
验证：跑四个旧测试套件与 `narrow-tool-run-command`；检查旧路径四符号可导入；对比回执除时间外字节；删旧导出/改签名负例。
通过：旧入口退出码/三类处置文本/指针不变；旧四符号可导入且与 domain 同一实体；回执逐字节等价；删导出/改签名红。
失败：旧路径断；回执语义变；删导出仍绿的假通过。
证据：P1-capture 的旧行为对照与测试迁移清单。
FR：FR-MOD-002。

- **AC-MOD-003**：收益对照与整链段。
验证：同一代表性业务变更在改前/三层各做一次，记录文件/符号/调用方/测试/独立维护者定位；跑 P1 整链段，删上游供件；更差时检查 P1 及依赖包是否停止。
通过：三层读数不差于改前（全部相等记“不差于、无增益”）；整链删供件红并点名；更差时 P1/P2/P3/P4 不记完成并有用户重定范围记录。
失败：三层更差仍推；没有改后读数；整链删供件仍绿；更差仍记完成。
证据：`P1-capture/benefit-comparison.md`、整链回执与停止记录。
FR：FR-MOD-003。

- **AC-DOC-001**：四样指代码。
验证：打开 `specs/modules/capture-settlement.md`，四样各指到 domain/入口/usecase/合同锚；查依赖/测试/owner/更新/状态；读 AGENTS/GLOSSARY。
通过：四样可打开且不抄正文；元数据齐；AGENTS/GLOSSARY 可读。
失败：抄规则/合同正文；四样指空；元数据缺。
证据：`P2-docs` 的文档/指纹输出。
FR：FR-DOC-001。

- **AC-DOC-002**：索引查询。
验证：从业务词走索引→模块→规则/合同/代码/测试；查三态与 T005 入口。
通过：四列可走通；三态逐行；未标准化有 T005 入口。
失败：索引只有名字点不开；状态缺；查询断。
证据：`P2-docs` 的查询记录与索引输出。
FR：FR-DOC-002。

- **AC-DOC-003**：六场景与漂移。
验证：六场景各走一遍，记录输入/操作/结果/反例/观察者；改一个代码切片不改文档，跑 `module-docs-contract`。
通过：六场景各有证据；漂移检查红并点名；改文档后绿；AGENTS/GLOSSARY 断链红。
失败：只做三项；漂移仍绿；文档抄正文。
证据：`P2-docs` 的六场景证据与漂移输出。
FR：FR-DOC-003。

- **AC-PREP-001**：四样与执行时点。
验证：复杂新功能计划按模块块写四样+执行时点；缺件/缺时点/`after(...)`/纯查询正例。
通过：缺件/缺时点/置后非零点名；纯查询豁免并可读回。
失败：缺件仍绿；时点置后仍绿；纯查询被硬塞。
证据：`P3-prep` 的入口回执与夹具。
FR：FR-PREP-001。

- **AC-PREP-002**：适用性三源与无声明拒绝。
验证：决策日志/spec 追踪/Task 三源声明；伪查询负例；旧材料/archive；三源冲突；启用范围内删掉声明/声明模糊/来源断链。
通过：伪查询红；旧材料/archive 不产生新错误；冲突 `NEW-FEATURE-MIXED`；启用范围内无声明 `NEW-FEATURE-BASIS-INSUFFICIENT` 非零；纯查询正例。
失败：无声明被放行；自报纯查询豁免；旧材料假红；冲突放行。
证据：`P3-prep` 的适用性回执与无声明负例。
FR：FR-PREP-002。

- **AC-PREP-003**：三入口、8 处调用点与反向依赖。
验证：材料检查/readiness 同判定；判定先于缓存/游标；wh-review 两合同各一条；8 处调用点逐项测试；反向依赖负例（规则依赖指向 CLI/记录适配器）；P3 段整链删供件。
通过：坏材料非零、游标不动；反向依赖非零且开工记录不变；8 处逐项有结论；P3 段整链删供件红。
失败：判定在缓存后；反向依赖放行；8 处未核；整链仍绿。
证据：`P3-prep` 的 CLI 回执、8 处测试、反向依赖回执、审查原件。
FR：FR-PREP-003。

- **AC-HOST-001**：普通四接点。
验证：普通第 6/7 步展示/确认/派工/首写前过门；回执含命令/退出码/四份摘要/时间；确认前比对；缺件负例。
通过：缺件不展示/不确认/不派工；回执五件齐；摘要不一致重跑；首写前重核。
失败：缺件仍展示/派工；回执只有结论；摘要不全。
证据：`P4-host` 的宿主记录/回执/派发回执/首写 diff。
FR：FR-HOST-001。

- **AC-HOST-002**：小改动三接点。
验证：小改动第 5 步交卡前过门；首写前后写集 diff；无程序首写门负例。
通过：缺件不交卡/不派工；diff 只在写集；无门则 P4 不通过。
失败：交卡后检查；把流程文字当程序门；写集外改动。
证据：`P4-host` 的宿主记录/派发/首写 diff。
FR：FR-HOST-002。

- **AC-HOST-003**：两路线分开与整链。
验证：普通/小改动各自结论分开；跨两条路线的最小整链删上游供件；四类信号缺失负例；接不上交用户。
通过：两路线分开判；跨路线整链删供件红；信号缺失不通过；接不上有用户范围答复。
失败：合并一个总判据；整链仍绿；接不上静默未覆盖。
证据：`P4-host` 的整链/供件/信号原件。
FR：FR-HOST-003。

- **AC-REQ-001**：需求发现与交接包。
验证：make-decision 在 task-breakdown 前走来源→调研→消歧→用户确认→交接包；交接包含用户原话/调研/决定/需求全集/范围/影响/排除/覆盖；task-breakdown 第 0/1 条读包。
通过：六段齐；第 0/1 条有回执；缺包/缺类停。
失败：只读任务卡；交接包自指；缺类仍进拆包。
证据：`P5-req` 的交接包/回执。
FR：FR-REQ-001。

- **AC-REQ-002**：独立分母/失效/预算。
验证：分母单独载体；task-breakdown 同时读包+分母；等数量替换/漏来源/漏意图/分母缺失；需求语义变化与纯排版编辑；200 行/20 文件/80KB 实测。
通过：四种反例停；需求语义变化旧包失效、纯排版不误伤；超预算停并报告用户；独立读者能定位回读。
失败：等数量替换过；分母缺失仍翻译；语义变化旧包仍用；超预算静默交付。
证据：`P5-req` 的分母/回执/预算读数与语义变化对照。
FR：FR-REQ-002。

- **AC-REQ-003**：报告覆盖/根因账/用户页。
验证：报告 16 主题+L28 逐行；上一轮根因账逐项；用户页展示；S1–S8 停点。
通过：17 行有承接/排除与证据；根因账有处置；用户页可读；S1–S8 各有停点。
失败：只写“17 行都在”；根因账无处置；用户页读不出遗漏。
证据：`quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md`、`tests/contract/requirements-coverage-page.test.mjs`、`P5-req` 的用户页。
FR：FR-REQ-003。

## 证据根、状态与过程约束

- **AC 状态**：15 条 AC 已按实施证据登记 `pass`（P1/P2/P3/P5 已提交；P4 gap-fix `3cc1aaa3` 后 AC-HOST-002/003 由独立 verdict 判 pass）。设计证据在任务库 `quality/evidence/spec-maker/<包>/`；实施回执在 `quality/evidence/build-code/<Phase>/acceptance/`。材料检查 PASS 只证明结构、分母、槽位可读，不代表验收通过；验收结论以各 AC 的独立 verdict/judge 为准。
- **Task 编号**：Task ID 是 Phase 内编号；跨 Phase 引用必须写 `P#/T###`（例如 `P3/T001`）。
- **过程约束承接**：

| 约束 | 承接 AC 或声明 | 不适用/理由 |
| --- | --- | --- |
| 需求 2 调研真能用 | AC-REQ-001；P1/P3/P4 真实入口回执 | 不适用：调研记录本身不是 AC |
| 需求 3 谁何时用 | AC-DOC-001；AC-PREP-001 | 不适用：使用时刻是文档/计划内容 |
| 需求 4 完成有运行证据 | AC-REQ-003；各包 AC 四件 | 不适用：— |
| 需求 5 整链优先 | AC-HOST-003；P3 段整链 | 不适用：— |
| 需求 6 阶段链路活/并发预算 | AC-HOST-003；P1/P3/P4 入口回执 | 不适用：— |
| 需求 7 时间/预算/错误/隔离 | AC-PREP-001/003；AC-HOST-001/002 | 不适用：— |
| 需求 8 审查看运行证据 | AC-PREP-003；wh-review 合同核对项 | 不适用：— |
| 需求 9 程序强制点 | AC-PREP-003；AC-HOST-002/003 | 不适用：— |
| 需求 10 长期测试资产 | AC-MOD-002；AC-DOC-001/003 | 不适用：— |
| 需求 11 收口/缺口回流 | AC-REQ-003；P5 根因账 | 不适用：— |
| 需求 18 独立交付 | AC-HOST-003；五包主承接/消费者/回退 | 不适用：— |
| 需求 19 状态真实 | 15 条 AC 卡槽与独立 verdict | 不适用：— |
| CARD-10/14 边界 | AC-PREP-001/002 | 不适用：边界由 P3 主承接 |
| CARD-16 同工作树/规则锚 | AC-REQ-001/002 | 不适用：— |
| CARD-20 任务/交付影响面 | AC-REQ-003（报告覆盖/用户页） | 不适用：— |
| CARD-24 八类影响/十五原则/八字段 | AC-MOD-001/003；P1 自查 | 不适用：八类影响由 P1 Phase 卡与 AC 承接 |

## 验收分母与回退

### 验收分母

- 四能力：`resolveRef`、`readReceipt`、`readBytes`、`publishReceipt`。
- P3 八处调用点（以符号为准，行号随入口漂移）：`run-checks.mjs` 的 `runMaterialChecks` 两处解析、`stage-runtime.mjs` 的 `evaluateBuildCodeReadiness` 合同调用/readiness 委托/审查投影、`check-stage-quality.mjs`、`check-skill-consistency.mjs`、`build-page-data.mjs`（归档工具另 1 处单列）。
- 四类真实信号：判定落盘拒绝原因、宿主工具调用、派发前检查退出记录、首写前后 diff。
- 报告 16 主题 + 用户 L28：见 `quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md`，逐行可打开。

### 回退

- P1：移回原 `runtime/interface` 位置，保留旧 import/导出与旧回执；旧入口行为恢复后跑旧套件。
- P2：撤 `specs/modules/**` 与 AGENTS/GLOSSARY 改动，恢复原指针；文档/索引不参与代码回退。
- P3：撤新判定/模板/审查问句，恢复原材料检查/readiness；保留旧材料与旧回执。
- P4：撤普通/小改动门与派工携带，恢复原流程；小改动无程序门则 P4 不通过。
- P5：撤需求发现/交接包/分母，恢复原 make-decision/task-breakdown；保留已确认方向与旧回执。
- 回退顺序 P4→P3→P2→P1；P5 独立。每包回退后该包验收退回未覆盖，不宣布通过。

## Appendix B — 需求与编号对照

- 需求 12（模块三层/纯查询）↔ FR-MOD-001、FR-MOD-003；AC-MOD-001/003；P1。
- 需求 21（合同五要素）↔ FR-MOD-002、FR-DOC-001；AC-MOD-002/AC-DOC-001；P1/P2。
- 需求 15（先样板）↔ FR-MOD-003；AC-MOD-003；P1。
- 需求 16（文档/索引/更新）↔ FR-DOC-001/002/003；AC-DOC-001/002/003；P2。
- 需求 20（六场景）↔ FR-DOC-002/003；AC-DOC-002/003；P2。
- 需求 13（新功能默认）↔ FR-PREP-001/002/003；AC-PREP-001/002/003；P3。
- CARD-03/05/17/22（三入口/宿主）↔ FR-HOST-001/002/003；AC-HOST-001/002/003；P4。
- R-14（需求发现/交接包）↔ FR-REQ-001/002/003；AC-REQ-001/002/003；P5。

## 样本与读数

- 基线：`07b2edcfb0b21eb8c5bdf762a2786d8596606765`。
- 来源：`quality/evidence/breakdown/2026-12-10-t004-breakdown-v6.md`、`quality/evidence/requirements/2026-12-10-report-to-requirement-coverage.md`、五份 `spec-delta-*.md`。
