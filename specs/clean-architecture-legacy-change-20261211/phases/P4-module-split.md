# Phase P4 — 模块按独立运行、独立验收、独立回退拆并

本文件写给本 Phase 的实施者、独立审查者、下游 P5 的旧改执行者与模块作者；读完要能说清先建哪个文件、先跑哪条命令、怎么判「该拆／该并／需例外」、什么算失败、例外往哪里写。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；本文件不复述，只说明自己的例外。
> 例外一：文件末机器字段的标题与标签按原词逐字读取，不改名、不翻译。
> 例外二：FR-MODULE-001..005 在 `spec.md:108-112`，本卡任务只做实现分解；`spec.md` 的 AC-MODULE-001 是唯一权威验收，本卡不另立 AC。

## 唯一权威验收（AC-MODULE-001 原文四件）

- 通过：用 T004 模块底座做一次拆并判定，输出该拆/该并/需例外及依据；方法含判据、反例、验收、样例。
- 失败：按文件数/目录数拆；互相影响的功能合并；判据不可判。
- 反例：把两个互相调用的功能塞进一个模块，方法仍判「可」→ 判失败。
- 证据：方法文件 + 样例判定 + 审查记录。

FR-MODULE-001..005 在 spec，本卡任务只做实现分解。本卡不另立 AC；FR-MODULE-001..005 与 trace 行已在 `spec.md:108-112`、`:188-192`，下面每个任务的 ORACLE 都是这些 FR/AC 的实现分解。审查记录落 `quality/evidence/build-code/P4/P4-module-split/review/`。

## 为什么现在做，依据是什么？

模块边界现在没有方法。`specs/backend/architecture.md` 的五条规则判「一段代码合不合规」，T004 判「模块目录、合同、文档、测试位置齐不齐」，`skills/task-breakdown/SKILL.md` 判「包怎么切」，`skills/knowledge-graph/SKILL.md` 的模块知识卡判「模块查不查得到」；没有一处判「一个模块的边界该在哪、两个功能该不该并、不能拆时例外怎么写」。结果是按文件或目录合并：互相影响的功能塞进一处，改一个牵动一片；新功能与旧改各用一套说法，审查也说不出偏离在哪。

- **结果**：新增一份可执行的模块拆分方法，含三边界判据、反例、验收和一份用 T004 模块底座与 `specs/modules/index.md` 现状做的样例；新功能与旧改从同一处读它，审查合同能指出偏离。
- **非目标**：不做全仓模块重划；不迁 `runtime/`、`tools/` 的代码；不改架构五规则与 T002 合同正文；不新增公共命令、运行时 gate 或第二套进度账；不改 `spec.md`、`phases/index.md`、`decision-log.md` 与其它包的卡。
- **与其它 Phase 的区别**：P3 交旧改影响清单与选择点；P5 在真实旧链上做示范；本 Phase 只交「判据＋样例＋读入口＋审查问句」，不替 P5 执行迁移，也不替 T004 重写模块文档。
- **依据**：
  - 需求意图：`quality/evidence/requirements/2026-12-11-requirement-intents.md:307-342`（R-21.1–21.5）。
  - 包界与独立验收：`quality/evidence/breakdown/2026-12-11-breakdown-v2.md:292`、`:326`、`:361-365`。
  - 当前缺口探针：`quality/evidence/build-code/P4/P4-module-split/02-intake-probes.txt` 第 1–4 段（`skills/module-split` 不存在；非归档区无模块拆分字面；架构规范无拆分方法；task-breakdown 只拆包）。
  - T004 底座：`specs/archive/clean-architecture-new-feature-default-20261210/spec.md` 的 FR-MOD/DOC；`specs/archive/clean-architecture-new-feature-default-20261210/phases/P2-module-docs.md` 与 `P3-new-feature-prep.md`；`src/capture-settlement/{domain,ports,usecases}`；`specs/modules/capture-settlement.md`、`specs/modules/index.md`。
  - 现有规则：`specs/backend/architecture.md:15-85` 五条规则；`specs/api/contract.md` 七类公共面；`skills/unit-kernel/SKILL.md` R6 十一格与 R1 审查周期。

## 本 Phase 服务哪些需求与意图？

需求原句与意图逐字取自意图正本；`spec.md:108-112` 已由主会话补 `FR-MODULE-001..005`，本表按 FR 与需求子项对照，不伪造 FR。

| 需求编号 | 需求原句（节录） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-21.1 | 「按可独立运行、独立验收、独立回退拆」 | `2026-12-11-requirement-intents.md:309-314` | 模块边界按三条边界判，不按代码量 | 模块作者｜定一个模块的边界时｜拆并卡｜拿到三边界结论与依据｜不按文件数拆 | 任务 1 的判据＋任务 2 的样例 |
| R-21.2 | 「互相影响的功能不合并；确需合并写清共享状态、调用方向、拆开条件」 | 同件 `:316-321` | 默认拆，合并要付理由 | 模块作者｜两个功能纠缠时｜拆并卡的「并/例外四件」｜拿到共享状态与拆开条件｜不把「放一起方便」当理由 | 任务 1 的判据＋坏样例 |
| R-21.3 | 「每个模块有身份、形状、语义、异常、状态；依赖朝里；消费者可读」 | 同件 `:323-328` | 边界要写到合同五要素与真实消费者 | 审查者｜核模块边界时｜拆并卡第 5–8 字段｜拿到五要素、依赖方向、生产调用点｜不拿测试当唯一消费者 | 任务 1 的卡模板＋任务 3 的审查问句 |
| R-21.4 | 「有模块拆分方法，含拆并判据、反例、验收和样例」 | 同件 `:330-335` | 方法要能执行，不是目录规范 | 方法维护者｜第一次用/改方法时｜`skills/module-split/SKILL.md`｜拿到步骤、反例、验收命令与样例｜不只写原则 | 任务 1、2 |
| R-21.5 | 「新功能和旧改都按同一方法；审查能指出偏离」 | 同件 `:337-342` | 同一文件被两条路读，审查有问句 | 新功能作者与旧改执行者｜准备模块材料/选落点时｜`specs/modules/index.md` 两行｜拿到同一入口｜不各写一套 | 任务 3 |

- 不承接的行：R-20 的旧改落点与偏离四件归 P5；R-14 的旧改识别归 P3；T004 的模块文档内容归 T004 原 owner；本 Phase 只消费它们。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`skills/module-split/SKILL.md` 一份方法（六步＋拆并卡＋八条反例＋验收）；`references/sample-t004.md` 一份 7 个模块的样例判定；`scripts/check-split-card.mjs` 一个形状检查器；`tests/contract/module-split-contract.test.mjs` 与六份夹具（一正五坏）；`specs/modules/index.md` 的新增句与既有旧改入口节各一句；`skills/spec-specify/templates/spec-template.md` 一行模块四样入口；两份审查合同各一条问句。对应 R-21.1–21.5 与 AC-MODULE-001。
- **非目标**：见上节。绕行（唯一）：模板一行若被 `authoring-shape`／`n11-acceptance-rules`／`acceptance-plan` 的冻结断言挡住，只保留索引与审查两处读入口，记具名例外；删除条件＝那组测试放开后补回一行；决定人＝本 Phase 审查者与 T004/P3 模板写主；结束条件＝补回后 `npx --no-install vitest run tests/contract/authoring-shape.test.mjs tests/contract/n11-acceptance-rules.test.mjs tests/contract/acceptance-plan.test.mjs` 仍绿。
- **改动前**：`skills/module-split` 不存在；模块索引 7 行只有状态没有拆并判据；索引已有「旧改入口（T005）」节但没有方法锚；两份审查合同没有「拆分」问句；模块文档漂移测试存在且当前 3 例全过。
- **改动后**：方法、样例、检查器、契约测试可打开；五条坏样例各自非零；索引、spec-maker 与两份合同能 `grep` 到同一入口；运行时不改一行。
- **与相邻 Phase 的边界**：上游 T004 交代码底座与模块文档（只读）；P5 下游读本 Phase 的判据与样例决定旧改落点；本 Phase 不写 P5 的卡，也不写任何 `src/`、`runtime/`、`tools/` 文件。
- **主要风险**：判据过宽，任何模块都能找到拆的理由；判据过窄，只剩「文件多就拆」的旧习惯。若返工，替代走法有两条：①只保留「运行＋验收」两边界，回退降为审查项（代价＝回退不独立）；②把样例从 7 个缩到 2 个正例＋2 个反例（代价＝覆盖不到索引的 6 个未标准化模块）。
- **下一步**：P5 用本 Phase 的判据决定旧改落点；新功能作者按 `specs/modules/index.md` 的新增行先出拆并卡；审查者按两份合同的新问句要卡。
- **执行时强制点（主会话裁决 2026-12-11）**：拆并卡不进 `new-feature-material` 机器门；`check-split-card.mjs` 与两份审查问句就是强制点，不扩材料必填项，避免第二套控制面。卡变成两条既有下一步的必需输入——新功能在 `skills/spec-maker/SKILL.md` 第 5 步加「每个模块块先出拆并卡；缺卡不写规格增量」，旧改在 `specs/modules/index.md` 的旧改入口节加「缺卡不选落点」。机器只判这两句在场、卡形状与样例；不证执行者真的照做，残余风险由审查问句兜。
- **动手前必读**：`specs/modules/index.md` 全文；`specs/modules/capture-settlement.md:1-80`；`specs/backend/architecture.md:15-85`；`skills/knowledge-graph/SKILL.md:58-141`；`skills/task-breakdown/SKILL.md:194-252`；`tests/contract/module-docs-contract.test.mjs`；`runtime/interface/runtime-facade.mjs`、`runtime/task/task-handle.mjs`、`runtime/task/task-store.mjs`、`runtime/interface/run-command.mjs`、`runtime/evidence/storage-root.mjs` 的导出行。
- **未决事实**：①样例判定随代码漂移，实施时以当前字节重跑命令并写日期（owner 本 Phase 实施者）；②模板一行会碰 `authoring-shape`／`n11-acceptance-rules`／`acceptance-plan` 三组断言（已核 `new-feature-material-contract` 不读模板）；会不会红未知（owner 本 Phase 实施者，挡住走绕行）；③`FR-MODULE-001..005` 在 `spec.md:108-112`，trace 在 `:188-192`；本卡只做实现分解；④`phases/index.md` 已由主会话建并入 P4 行；2026-12-11 复跑材料检查 exit 0、`errors=0`，原并发红快照已被本轮实测取代。

### 开工就绪表

每条命令写卡时在本机真跑过一次；原输出见任务库 `quality/evidence/build-code/P4/P4-module-split/08-selfcheck.txt`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `08-selfcheck.txt` 文件头采样 | 机器 | 计划负责人 |
| `node --version` | 0 | 同上 | 机器 | 计划负责人 |
| `shasum -a 256 skills/module-split/SKILL.md` | 0 | `02-intake-probes.txt` 第 1 段（写卡时目录不存在）；实施后文件已落，本探针核对存在性与字节可读 | 机器 | 计划负责人 |
| `shasum -a 256 specs/modules/index.md` | 0 | `02-intake-probes.txt` 第 5 段；`test -s` 无输出会被空输出门拒绝，改等价可读探针 | 机器 | 计划负责人 |
| `shasum -a 256 specs/modules/capture-settlement.md` | 0 | 同上；`test -f` 无输出会被空输出门拒绝，改等价可读探针 | 机器 | 计划负责人 |
| `node --test tests/contract/module-docs-contract.test.mjs` | 0 | `08-selfcheck.txt` 第 2 段 | 机器 | 计划负责人 |
| `npx --no-install markdownlint-cli2 "specs/clean-architecture-legacy-change-20261211/phases/P4-module-split.md"` | 0 | `08-selfcheck.txt` 第 3 段 | 机器 | 计划负责人 |
| `node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-legacy-change-20261211/specs/clean-architecture-legacy-change-20261211` | 0 | `08-selfcheck.txt` 第 1 段（2026-12-11 复跑：`phase_count=6 task_count=23 errors=0`） | 机器 | 计划负责人 |

## 执行者的读序与回读者的首读

- 执行者读序：本卡任务 1 → `specs/modules/index.md` → `specs/modules/capture-settlement.md` → `specs/backend/architecture.md` 五规则 → 五个候选模块的导出行 → `tests/contract/module-docs-contract.test.mjs`。首卡纵切：公开入口是 `node skills/module-split/scripts/check-split-card.mjs`，装配点是 `checkSplitCard`，调用者是契约测试与六份夹具，可见结果是退出码与错误码，失败信号是坏样例仍 0。首改顺序：先写六份夹具与检查器骨架（骨架先可跑、夹具同批，骨架无条件返回 `{ok:true,errors:[]}`），跑契约测试首条断言看红；再补检查规则、`SKILL.md`、样例，最后接读入口与审查合同。
- 回读者的首读符号是 `checkSplitCard` 的返回 `{ok, errors}` 与 `SKILL.md#split-method` 的六步；与执行者首读文件不是同一处，两处分开读，不互相替代。

## 这一 Phase 给谁用，什么时候用？

> `p5-legacy-demo-writer`｜P5 选旧改落点前｜`skills/module-split/SKILL.md#split-method` 与 `#split-card`｜拿到 task-handle/task-store 的「拆」判据与 run-command 的两个失败信号｜不改本 Phase 的卡，不把样例结论当 P5 的迁移方案。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `specs/modules/index.md` | 7 行模块、三态、新增/旧改两处读入口的位置 | 任务 3 前 |
| `specs/modules/capture-settlement.md:1-80` | 已标准化模块的四样与边界写法；样例的「并」正例 | 任务 2 前 |
| `specs/backend/architecture.md:15-85` | 五条规则与依赖三面；方法只引用、不复制 | 任务 1 前 |
| `skills/knowledge-graph/SKILL.md:58-141` | 十段模块知识卡的字段；拆并卡复用业务句与消费者 | 任务 1 前 |
| `skills/task-breakdown/SKILL.md:194-252` | 包的拆并判据与三型表；方法的形状参照 | 任务 1 前 |
| `tests/contract/module-docs-contract.test.mjs` | 模块文档漂移检查；样例验收命令之一 | 任务 2 前 |
| `runtime/interface/run-command.mjs:278-330`、`:323` | `createReceiptPublisher` 的私有缝与 `captureCommand` 的公开入口；run-command「拆」的依据 | 任务 2 前 |
| `runtime/task/task-handle.mjs:82`（`openTask`）、`runtime/task/task-store.mjs:47`（`readTaskFacts`，读面）、`:195`（`writeStageRow`，写面） | 认证打开与单写面的两个状态 owner；task 行「拆」的依据；读面/写面分开标 | 任务 2 前 |
| `runtime/evidence/storage-root.mjs:14`、`:114` | 配置路径唯一 owner；storage-root「并/保持」的依据 | 任务 2 前 |
| `tools/cli/stage-runtime.mjs:1181`（`captureOutputSettlement`，唯一装配点）；`wc -l` 3094 行只作规模观察 | 唯一装配点与装配根；stage-runtime「例外」的依据；行数不作拆并理由 | 任务 2 前 |
| `skills/spec-specify/templates/spec-template.md` 的模块四样节 | 新功能读入口一行加在哪 | 任务 3 前 |
| `skills/wh-review/contracts/spec-maker.md:31-40`、`build-plan.md:75-87` | 审查问句加在既有第 4 问落点，不换问题域 | 任务 3 前 |

### 首卡六项（回读用）

| 项 | 本卡写什么 |
| --- | --- |
| 目标 | 模块作者与新旧功能实现者拿到同一套拆并判据、样例与检查器，能对任一模块给出拆/并/例外与依据。 |
| 操作 | 先写六份夹具与检查器骨架，跑契约测试首条断言看红；再补检查规则、`SKILL.md`、7 模块样例；最后接五处读入口与审查问句。 |
| 成立条件 | AC-MODULE-001 四件可判；检查器对正例 0、五坏各自 1；样例 7/7 且七个身份各一次；五处入口逐文件命中；既有回归按基线判。 |
| 成败信号（含必须失败的坏例） | 成功＝上述全过；失败＝坏样例不红、样例缺节/替换、拆的验收边界与别的模块共用 oracle、合并拆开条件无 owner、入口少一处。必须失败的坏例：`bad-shared-oracle` 判「拆」但写「与 task-store 共用同一 oracle」，检查器必须报 `SHARED_ACCEPTANCE`。 |
| 真跑或替代边界 | 真跑契约测试、五份 CLI 坏例、样例检查、既有回归；替代边界＝模板一行被三组冻结断言挡住时走 `template-bypass.md`，其余入口仍须逐文件命中。 |
| 执行者与原件 | 本 Phase 实施者（T001→T002→T003 串行）；原件落 `quality/evidence/build-code/P4/acceptance/AC-MODULE-001/` 与 `08-selfcheck.txt`；下一消费者 P5、新功能作者、审查者。 |

## 每个文件由谁改，先做什么？

- **新增**：`skills/module-split/SKILL.md`、`skills/module-split/references/sample-t004.md`、`skills/module-split/scripts/check-split-card.mjs`、`skills/module-split/skill-bundle.json`、`tests/contract/module-split-contract.test.mjs`、`tests/fixtures/module-split/{good-split,bad-file-count,bad-mutual-merge,bad-shared-oracle,bad-exception-no-owner,bad-test-only-consumer}.md`。
- **修改**：`skills/catalog.yaml`（一条登记）、`skills/reuse-registry.md`（一行使用场景）、`repo-skills.manifest.json`（由生成器派生，不手改）、`docs/architecture/move-map.json`（十一条登记：技能四文件、契约测试一条、六份夹具各一条）、`specs/modules/index.md`（新增句与既有旧改入口节各一句）、`skills/spec-maker/SKILL.md`（第 5 步一句缺卡停）、`skills/spec-specify/templates/spec-template.md`（模块四样节一行）、`skills/wh-review/contracts/spec-maker.md` 与 `build-plan.md`（各一条问句）。
- **禁止改动**：`specs/backend/architecture.md` 与 `specs/api/contract.md` 的规则与合同正文（T002 写主）；`src/**`、`runtime/**`、`tools/**`（无运行时改动）；`specs/clean-architecture-legacy-change-20261211/spec.md`、`phases/index.md`、`decision-log.md`（主会话）；其它包的 Phase 卡与证据目录；`specs/archive/**`（只读）；`specs/modules/capture-settlement.md`（T004 写主，本 Phase 只读）。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `skills/module-split/SKILL.md` | 六步方法、12 字段拆并卡、八条反例、验收命令、与架构规则的指针 | T001 | 模块作者、P5、两份审查合同、样例 | 架构五规则、模块卡十段、task-breakdown 形状 |
| `skills/module-split/scripts/check-split-card.mjs` | 纯函数 `checkSplitCard(text)`＋CLI；只判字段齐、判定枚举、四件、禁用理由；不判结论对错 | T001 | 契约测试、样例、审查者 | 12 字段与五条坏样例 |
| `tests/fixtures/module-split/*.md` | 一正五坏；坏样例各只违反一条 | T001 | 检查器与契约测试 | 12 字段 |
| `skills/module-split/references/sample-t004.md` | 7 个模块判定（2 并、2 拆、3 例外），每节带依据与复跑命令 | T002 | 模块作者、P5、审查者 | 当前代码字节与索引 |
| `tests/contract/module-split-contract.test.mjs` | 文件/登记/bundle、锚、五规则不复制、样例 7/7、五坏各自红、五处入口与模板绕行、reuse 与派生清单 | T003 | 独立测试、CI、审查 | T001/T002 产物 |
| `skills/catalog.yaml` | 一条 `module-split` 登记；键与邻条同形：`path`、`local_version`、`last_reviewed_at`、`status: native`、`metrics_enabled: false`、`standalone: true`、`purpose`、`design_idea`、`used_by_stages`、`upstream: []`、`local_changes`、`dependency_closure`、`update_policy`；owner 与删除条件写进 `update_policy`，不新增 schema 外字段 | T003 | 分发、检查器、审查 | `check-skill-consistency` 形状 |
| `skills/module-split/skill-bundle.json` | 四个文件（SKILL、sample、script、bundle 自身不列） | T003 | 分发、契约测试 | 文件清单 |
| `docs/architecture/move-map.json` | 十一条 retain 登记（技能四文件、契约测试一条、六份夹具各一条；职责/consumer/owner/删除条件） | T003 | 目录职责读者、审查 | 新文件事实 |
| `specs/modules/index.md` | 第 7 行「新增或改动模块时」句后追加方法锚；第 29 行既有旧改入口节内追加「缺卡不选落点」；不新起节、不改任何模块行 | T003 | 新功能作者、旧改执行者 | 方法锚 |
| `skills/spec-maker/SKILL.md` | 第 5 步加一句「每个模块块先出拆并卡；缺卡不写规格增量」 | T003 | 新功能作者、审查 | 方法锚与卡模板 |
| `skills/spec-specify/templates/spec-template.md` | 模块四样节首句「先出拆并卡」；被三组冻结断言挡住则走绕行 | T003 | 新功能作者、材料检查 | 模板当前字节 |
| `skills/wh-review/contracts/spec-maker.md`、`build-plan.md` | 既有第 4 问落点各加一条可判问句与反例；不新增问题域 | T003 | 审查者 | 方法锚与样例 |

- **读集**：上表全部；另读 `tests/contract/authoring-shape.test.mjs`、`tests/contract/n11-acceptance-rules.test.mjs`、`tests/contract/acceptance-plan.test.mjs`（判断模板一行会不会红）、`tests/contract/skill-manifests.test.mjs`（catalog/bundle 形状）、`tests/contract/four-skill-wiring.test.mjs`（确认新技能不在四技能冻结集）、`tools/cli/build-skill-manifests.mjs`（派生清单）。
- **定序写主**：T001 → T002 → T003 串行；T002 与 T003 不改同一文件；T003 开工前重读 `specs/modules/index.md` 与两份合同当前字节。
- **接口符号清单**：`checkSplitCard(text)` → `{ok, errors}`；CLI `main(argv)` 退出 0/1；成功行 `OK <n> card(s)`；失败行 `SPLIT_CARD_INVALID <code> <file>#<section>`；方法锚 `#split-method`、`#split-card`、`#split-counterexamples`、`#split-acceptance`。
- **合并责任**：本 Phase 实施者提交。主会话裁决 2026-12-11：本 Phase 是 `specs/modules/index.md`、`skills/spec-maker/SKILL.md`、`skills/spec-specify/templates/spec-template.md`、两份审查合同这四类行的 writer；T004 原 owner 只复核，不另设第二写主。开工前重读当前字节，改后交 T004 owner 复核。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

用同一检查器判目标 RED 与 GREEN；`gate_cmd` 是结构前置，只证明命令能跑，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 拆并卡字段齐、判定三态、四件齐、文件数理由被拒 | T001 | RED→GREEN | `npx --no-install vitest run tests/contract/module-split-contract.test.mjs` 非零 → 0；另跑 `check-split-card.mjs bad-file-count.md` 1、`good-split.md` 0 | ORACLE-MODULE-SPLIT-001 与 `quality/evidence/build-code/P4/acceptance/AC-MODULE-001/checker-*.output` |
| 7 个模块各自给出拆/并/例外与依据 | T002 | RED→GREEN | `node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md` 非零 → 0（`OK 7 card(s)`） | ORACLE-MODULE-SPLIT-002 与同目录 `sample-7.output` |
| 五处入口逐文件可 grep、模板绕行有记录、五规则未被复制、catalog/bundle 齐 | T003 | RED→GREEN | `npx --no-install vitest run tests/contract/module-split-contract.test.mjs` 非零 → 0 | ORACLE-MODULE-SPLIT-003 与同目录 `contract-*.output` |
| 旧行为不变 | T003 | GREEN | `node --test tests/contract/module-docs-contract.test.mjs` 0（`pass 3`）；`npx --no-install vitest run tests/contract/skill-manifests.test.mjs` 0（派生清单重生成后；改前基线 `2 failed / 4 passed`，本 Phase 不得新增失败） | 同目录 `regression.output` |

- **覆盖上限**：只证方法文件、检查器、样例、读入口与审查问句；不证模块迁移后的真实收益，不证 P5 的旧→新→旧回退（归 P5），不证模块文档内容正确（归 T004 owner）；**不证执行者真的照「缺卡停」做**——机器强制点是否加到既有材料检查，交主会话决定（owner 主会话）。
- **显式不覆盖**：`runtime/`、`tools/` 行为；审查 provider 传输；全仓模块重划。
- **失败了怎么办**：坏样例不红 → 停 T001，先补检查器；样例判不出三态 → 停 T002，补事实或标 `unavailable`＋owner；模板一行被冻结测试挡住 → 走绕行并记例外；读入口 grep 不到 → 停 T003，改到能 grep 的同一锚。

- **风险**：检查器把措辞当判据，误杀合理表述。**影响**：模块作者被形式挡住。**缓解**：只拒空字段、枚举外的判定、缺四件、纯文件数理由；「拆」要求运行/验收/回退三边界各自有证据与真实消费者，「并」的拆开条件必须有 owner 与触发条件；其它交审查。**回滚**：单提交 `git revert <本包提交>`；最小可撤单元＝一个提交；不可逆步骤＝无。
- **持久状态恢复五问**：本 Phase 不写、不删、不迁持久对象；`facts.jsonl` 只在既有流程写。谁拥有写入＝原流程（不变）；旧数据与引用＝不变；失败信号＝检查器或契约测试非零；如何恢复＝`git revert`；怎样证实回到可用状态＝`module-docs-contract` 3 例与 `skill-manifests` 重跑读数不变。
- **触发条件**：坏样例绿、样例少一节、五规则被复制、索引/合同 grep 不到、`catalog.yaml` 或 bundle 缺文件。
- **预演失败**：①检查器把「依据」里的文件名当违规（误杀正例）→ 契约测试的 good-split 变红；②样例直接抄 `specs/modules/index.md` 的状态词，不写三边界 → `sample-7.output` 出现 `MISSING_FIELD`；③方法正文复制架构五规则标题 → 契约测试的「不复制」断言红。

## 下一消费者拿什么继续？

- **下游**：P5 读 `#split-method` 与样例的 task 行/run-command 行，决定旧改落点与偏离四件；新功能作者读索引两行与 `#split-card`；审查者按两份合同的新问句要卡。残余：游标与样例日期由实施者回填；模板一行是否走绕行由实施者记；`FR-MODULE-001..005` 的正文归主会话。
- **交回什么**：方法文件、样例、检查器、契约测试、索引行草案与两路审查原件；不给 P5 未验证的迁移方案。

## 每张任务卡怎么写？

### 拆并卡的 12 个字段（方法文件与样例共用这一份）

| # | 字段 | 写什么 |
| --- | --- | --- |
| 1 | 业务句 | 动作、对象、失败信号三件；来自模块知识卡或用户问题 |
| 2 | 候选模块 | 从索引与代码取的候选；不写文件清单 |
| 3 | 运行边界 | 一条可单独触发的真实入口（命令或公开符号）与失败信号 |
| 4 | 验收边界 | 一条独立 oracle（测试名/命令/断言）；写清改 A 是否必须改 B |
| 5 | 回退边界 | 单独回退动作；回退后谁还能跑 |
| 6 | 状态 owner | 谁写这份状态或文件；同一写面还是两个写面 |
| 7 | 依赖方向 | 向内依赖、端口、外侧适配器；有没有反向边 |
| 8 | 消费者 | 至少一个生产调用点；测试不算唯一消费者 |
| 9 | 判定 | 只写 `拆`、`并`、`例外` 三态之一 |
| 10 | 依据 | 三条边界逐条成立或不成立；禁止只写文件数/目录数/行数/测试数 |
| 11 | 合并或例外的四件 | 并：共享状态、调用方向、拆开条件、owner；例外：原因、影响、owner、恢复条件 |
| 12 | 验收命令与证据 | 能复跑的命令、期望退出码、证据落点、日期 |

五要素落点（R-21.3）：身份＝1＋2；形状＝3＋7；语义＝4＋10；异常＝3 的失败信号；状态＝5＋6；依赖方向＝7；生产消费者＝8。

### 任务 1：方法正文、拆并卡与形状检查器

为什么做：没有方法时，模块边界只能凭经验；只有散文时，执行者仍会按文件数拆。R-21.1–21.4 要的是「能执行的判据」，所以先落一个可跑的形状检查器，再让正文只写判据与反例（R-21.4）。
谁在什么时候用：`module-split-author`｜第一次定模块边界或改方法时｜`skills/module-split/SKILL.md#split-method`｜按六步出卡并用检查器自检｜不按文件数、不复制架构规则。
交付什么：`SKILL.md` 六步（业务句与候选→运行边界→验收边界→回退边界→影响方向与四件→三态判定）、12 字段拆并卡、八条反例、验收命令；`check-split-card.mjs`；一正五坏夹具；`ORACLE-MODULE-SPLIT-001`。失败信号：缺字段仍绿、判定写「拆」却没有回退边界或共用同一 oracle 仍绿、只写文件数仍绿、测试当唯一消费者仍绿、合并的拆开条件无 owner 仍绿。
不做什么：不判结论对错（交审查与人读）；不做全仓模块重划；不复制五条架构规则正文；不新增运行时 gate 或命令。
前置：无上游 Task；先读 `specs/backend/architecture.md:15-85`、`skills/knowledge-graph/SKILL.md:58-141`、`skills/task-breakdown/SKILL.md:194-252`。
怎么做：①先写 `tests/fixtures/module-split/` 的一正五坏与 `check-split-card.mjs` 骨架（`checkSplitCard` 先无条件返回 `{ok:true,errors:[]}`），再写 `module-split-contract.test.mjs` 的首条断言（坏样例应 exit 1）；跑 `npx --no-install vitest run tests/contract/module-split-contract.test.mjs`，此时坏样例仍 0，首条断言红；②补 `check-split-card.mjs` 规则：按三级标题（`###`）分节、按 `- 字段：值` 取 12 字段；判定只认 `拆/并/例外`；「拆」必须同时有非空运行边界、验收边界、回退边界与至少一个非测试消费者；「拆」的验收边界若出现「共用同一 oracle／同一测试」→ `SHARED_ACCEPTANCE`；「并」必须有共享状态、调用方向、拆开条件，且拆开条件带 owner 与触发条件，否则 `MERGE_REASON_MISSING`；互相调用的功能判并还须写明确实不能拆的证据，否则 `MUTUAL_MERGE`；「例外」必须有原因、影响、owner、恢复条件，否则 `EXCEPTION_REASON_MISSING`；owner 或恢复条件写成 `TBD`／待定／以后补 → `PLACEHOLDER_OWNER`；依据只写文件数/目录数/行数/测试数且不含三边界任两条 → `FILE_COUNT_ONLY`；候选模块出现文件/目录/行数计数 → 同一错误码；③写 `SKILL.md`：六步、三态判据表、12 字段、八条反例、四条防文件数机制（输入禁文件清单、三边界判据表、检查器拒收、审查问句），与架构规则的指针；④用正例跑绿、五条坏例逐个跑红并留输出；另加「方法正文」断言：`SKILL.md#split-method` 有第 0–5 条六步、`#split-counterexamples` 有八条反例、`#split-acceptance` 有四条验收命令；在临时副本删掉第 3 条或一条反例，契约测试必须红；⑤在 `SKILL.md#split-acceptance` 写清「怎么验」的四条命令与覆盖上限。
怎么验收：本卡「怎么验证？」第一行；`good-split.md` 0；五条坏例各自 1 并点名错误码；契约测试首条断言在骨架阶段红（坏样例仍 0）、检查规则补齐后绿。
证据：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/checker-{good,bad-file-count,bad-mutual-merge,bad-shared-oracle,bad-exception-no-owner,bad-test-only-consumer}.output`。
下游（含何时停）：交给 T002 用真模块判；检查器开始判结论对错、或误杀正例，就停在本卡改判据，不放宽坏例。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-21.1（`:309-314`）、R-21.2（`:316-321`）→ FR-MODULE-001、FR-MODULE-002；R-21.3、R-21.4 由 T002 承接；AC-MODULE-001；方案理由：先有可跑的字段检查，正文才不会退化成原则；检查器只判形状，防止把「能写满」当「判得对」。
- **输入**：`specs/backend/architecture.md` 当前字节（95 行）；`skills/knowledge-graph/SKILL.md:58-141`；`skills/task-breakdown/SKILL.md:194-252`；`specs/modules/index.md` 7 行；生产者＝本卡实施者，执行 owner＝本卡实施者，时点＝开工前重读。
- **文件 / 符号**：symbol：`checkSplitCard`、`main`；新增 `skills/module-split/SKILL.md`（锚 `#split-method`、`#split-card`、`#split-counterexamples`、`#split-acceptance`）；新增 `skills/module-split/scripts/check-split-card.mjs`；新增 `tests/fixtures/module-split/*.md`；新增 `tests/contract/module-split-contract.test.mjs`（ORACLE-MODULE-SPLIT-001）。
- **动作**：按「怎么做」①–⑤；检查器零依赖、零 IO（只读传入文本）；CLI 只在 `main` 里读文件；错误码固定 `MISSING_FIELD`、`BAD_VERDICT`、`NO_RUN_BOUNDARY`、`NO_ACCEPTANCE_BOUNDARY`、`NO_ROLLBACK`、`SHARED_ACCEPTANCE`、`MERGE_REASON_MISSING`、`MUTUAL_MERGE`、`EXCEPTION_REASON_MISSING`、`PLACEHOLDER_OWNER`、`FILE_COUNT_ONLY`、`NO_REAL_CONSUMER`。
- **使用场景**：`module-split-author`｜定边界/改方法时｜`skills/module-split/SKILL.md#split-method`｜按六步出卡并自检｜不按文件数。
- **输出 / 失败**：`{ok, errors}` 与 CLI 退出码；失败＝字段缺仍绿、拆无回退仍绿、纯文件数仍绿。
- **边界 / 禁止改动**：五条架构规则正文、T002 合同、`src/**`、`runtime/**`、`tools/**`、`spec.md`/`index.md`/`decision-log.md`、其它包。
- **依赖**：none。
- **测试层级 / 技能**：contract（vitest）；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：正例 `good-split.md`（一个真拆）；坏例五份各只违反一条：`bad-file-count`（理由只有文件数）、`bad-mutual-merge`（两个互相调用的功能判「并」，理由只有「放一起方便」，缺共享状态与拆开条件）、`bad-shared-oracle`（判「拆」但验收边界写「与 task-store 共用同一 oracle」）、`bad-exception-no-owner`（例外缺 owner）、`bad-test-only-consumer`（消费者只有 tests）；夹具只读，不改真实模块。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/module-split-contract.test.mjs`
- **预期退出码**：RED nonzero（坏样例仍 0）；GREEN 0；检查器 CLI 的坏例 1、正例 0。
- **RED 目标失败**：ORACLE-MODULE-SPLIT-001 的首条断言「`bad-file-count.md` 应 exit 1」在骨架阶段失败，实际 exit 0；不是 `ERR_MODULE_NOT_FOUND`。
- **GREEN 判定器**：ORACLE-MODULE-SPLIT-001；正例 0、五条坏例各自 1 并点名错误码；六步/八条反例/四条验收命令在 `SKILL.md` 里 grep 得到；断言位置=`tests/contract/module-split-contract.test.mjs`（`grep ORACLE-MODULE-SPLIT-001`）；反向行为：把 `good-split.md` 的回退边界删掉、把验收边界改成「与 task-store 共用同一 oracle」、把合并拆开条件的 owner 改成 `TBD`、把两个互相调用功能的并卡四件写齐但不写不能拆证据，五处都必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/checker-*.output`。
- **覆盖上限**：只证卡形状与禁用理由；不证判定结论对错、不证真实模块。
- **停止 / 恢复**：检查器判结论对错或误杀正例→停本卡改判据；需要 IO/网络→停并回主会话改方案；不放宽坏例。
- **完成**：前置（不作完成条件）：五条命令真实输出留档。完成条件（只写效果）：一个没读过方法的人能只读 `#split-method` 与 `#split-card` 写出一张卡，检查器对正例 0、五坏各自 1 并点名。

### 任务 2：用 T004 模块底座与索引现状做 7 个模块的样例判定

为什么做：方法不落到真模块上，就不知道判据能不能判；拆包 v2 `:363` 的独立验收就是「用 T004 模块底座与索引的 6 个未标准化模块判一次」。样例同时是防「按文件数拆」的正反例：capture-settlement 三层却判「并」，stage-runtime 3094 行却判「例外」。
谁在什么时候用：`p5-legacy-demo-writer`｜选旧改落点前｜`references/sample-t004.md` 的 7 节｜拿到拆/并/例外与依据｜不把样例当迁移方案。
交付什么：`references/sample-t004.md` 7 节（capture-settlement 并；status begin 例外；runtime-facade 例外；stage-runtime 例外；task-handle＋task-store 拆；run-command 拆；storage-root 并），每节 12 字段、三边界、依据、复跑命令与日期；`ORACLE-MODULE-SPLIT-002`。失败信号：7 节缺节、某节只写「文件多/少」、拆的节没有真实消费者、例外没有 owner、样例与当前代码事实不符。
不做什么：不改任何模块代码或文档；不把样例判「拆」当成立刻迁移；不判模块文档内容对错。
前置：T001 交付；读 `specs/modules/index.md` 7 行、`specs/modules/capture-settlement.md:1-80`、五个候选模块的导出行与调用点。
怎么做：①先写 1 节样例骨架（只写 capture-settlement），跑契约测试看红（期望 7 节、实际 1 节），再跑事实命令并把读数贴进各节：`wc -l`、`grep -n '^export'`、`git grep -l '<符号>' -- runtime tools workflows tests`；②按 12 字段逐节写；③capture-settlement 写「并」：domain/ports/usecases 是结构，不是三个模块，三边界同一 owner；④task-handle/task-store 写「拆」：认证打开 vs 单写面、两个状态 owner、两套 oracle、可分别回退；⑤run-command 写「拆」：`captureCommand` 的真实退出码 vs `createReceiptPublisher` 的写保护失败，两个失败信号，私有缝已存在；⑥storage-root 写「并/保持」：配置路径唯一 owner，文件小不是拆的理由；⑦runtime-facade 与 stage-runtime 写「例外」：技术壳/装配根，没有独立业务状态；status begin 写「例外」：当前只有归档示范卡与 CLI 子命令，没有现行模块文档，owner T005；⑧跑检查器至 `OK 7 card(s)`，请一个没参与写样例的人按 task-handle/task-store 与 storage-root 各判一次，记录是否同类。
怎么验收：检查器 0；7 节齐；独立回放两人结论与样例同类或给出可核的反驳；样例中的每条事实命令可复跑。
证据：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/sample-7.output`、`sample-replay.md`。
下游（含何时停）：交给 P5 与 T003；任一节判不出三态或事实与当前字节不符，停在第二节补事实或标 `unavailable`＋owner，不硬判。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-21.3、R-21.4（`:323-335`）→ FR-MODULE-003、FR-MODULE-004；AC-MODULE-001；方案理由：样例必须覆盖「三层却并」「文件大却例外」「两个状态 owner 该拆」「文件小该并」四种反直觉情形，才证明判据不是文件数。
- **输入**：T001 的 `SKILL.md` 与检查器；`specs/modules/index.md` 当前字节；五个模块导出行与调用点；生产者＝T001 输出，执行 owner＝本卡实施者，时点＝T001 完成后。
- **文件 / 符号**：symbol：`### <模块> — <判定>` 七节；新增 `skills/module-split/references/sample-t004.md`；`tests/contract/module-split-contract.test.mjs`（ORACLE-MODULE-SPLIT-002）。
- **动作**：按「怎么做」①–⑧；每节字段与 T001 的 12 字段逐字一致；日期写 2026-12-11；命令写真实 argv 与退出码。
- **使用场景**：`p5-legacy-demo-writer`｜选落点前｜`skills/module-split/references/sample-t004.md`｜拿拆/并/例外与依据｜不把样例当迁移方案。
- **输出 / 失败**：7 节卡；失败＝缺节、纯文件数、拆无消费者、例外无 owner、事实与字节不符。
- **边界 / 禁止改动**：`src/**`、`runtime/**`、`tools/**`、`specs/modules/**`、`spec.md`/`index.md`/`decision-log.md`。
- **依赖**：none。
- **前置 Task**：T001
- **测试层级 / 技能**：contract（检查器 + 人读回放）；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：7 个真实索引行；先 1 节骨架、再补到 7 节；不复制代码，只引符号与命令。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/module-split-contract.test.mjs`（样例节数断言）与 `node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`（形状）
- **预期退出码**：RED nonzero（契约测试期望 7 节、骨架只有 1 节）；GREEN 0（`OK 7 card(s)`）。
- **RED 目标失败**：ORACLE-MODULE-SPLIT-002 的「样例 7 节」断言在 1 节骨架时失败；检查器对 1 节仍可能 0，所以不能拿检查器单独当 RED。
- **GREEN 判定器**：ORACLE-MODULE-SPLIT-002；7 个约定模块各出现一次（capture-settlement、status begin、runtime-facade、stage-runtime、task-handle＋task-store、run-command、storage-root），判定与样例一致（并/例外/例外/例外/拆/拆/并），外加独立回放记录；断言位置=`tests/contract/module-split-contract.test.mjs`（`grep ORACLE-MODULE-SPLIT-002`）；反向行为：删掉 task-handle 节的「回退边界」、把 run-command 节复制成两节、把 storage-root 节换成 capture-settlement，三处都必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/sample-7.output`、`sample-replay.md`。
- **覆盖上限**：只证 7 个索引行能判；不证迁移后收益、不证模块文档内容。
- **停止 / 恢复**：判不出三态→补事实或 `unavailable`＋owner；事实与代码不符→停在第二节重跑命令，不硬判。
- **完成**：前置（不作完成条件）：T001 正例与五坏留档。完成条件（只写效果）：一个没参与写样例的人能复述 task-handle/task-store 为何拆、storage-root 为何并，并指出至少一条可核依据。

### 任务 3：读入口、审查问句与技能登记

为什么做：方法只放在技能目录里，新功能与旧改都不会读；R-21.5 要「同一方法被两条路读、审查能指出偏离」。读入口必须落在两条路本来就打开的文件上，审查问句必须并进既有第 4 问，才不造第二套控制面。
谁在什么时候用：新功能作者｜写模块四样前｜`specs/modules/index.md` 与 spec 模板；旧改执行者｜选落点前｜索引的旧改入口；审查者｜审模块材料时｜两份合同的新问句。
交付什么：`specs/modules/index.md` 第 7 行新增句与第 29 行既有旧改入口节各一句（旧改节含「缺卡不选落点」）；`skills/spec-maker/SKILL.md` 第 5 步一句「缺卡不写规格增量」；`skills/spec-specify/templates/spec-template.md` 模块四样节首句；`skills/wh-review/contracts/spec-maker.md` 与 `build-plan.md` 各一条问句；`skills/catalog.yaml` 一条；`skills/reuse-registry.md` 一行；`repo-skills.manifest.json`（生成器派生）；`skills/module-split/skill-bundle.json`；`docs/architecture/move-map.json` 十一条；`ORACLE-MODULE-SPLIT-003`。失败信号：五处读入口逐个 grep 不到同一锚、五规则被复制、catalog/bundle 缺文件、reuse 索引缺行、派生清单 `--check` 非零、模板一行让既有测试红。
不做什么：不新增运行时 gate 或公共命令；不改模块索引任何模块行；不改架构五规则与 T002 合同；不改普通/小改动的 flow 文件（P1/P3 写集）。
前置：T001、T002 交付；读索引、模板、两份合同当前字节。
怎么做：①先写 `ORACLE-MODULE-SPLIT-003` 的十条断言（五处读入口逐文件含 `skills/module-split/SKILL.md#split-method`；`SKILL.md` 不含五条规则标题；catalog 一条且键齐；bundle 四文件可读；样例 7/7；五坏各自红；reuse 索引含 `module-split`；`build-skill-manifests --check` 0）并跑红；②改索引：第 7 行句后加方法锚，第 29 行既有旧改入口节内加「缺卡不选落点」，不新起节；③改 `skills/spec-maker/SKILL.md` 第 5 步一句「每个模块块先出拆并卡；缺卡不写规格增量」；④改模板一行，跑 `authoring-shape`／`n11-acceptance-rules`／`acceptance-plan`，红则回退这一行并记绕行；⑤两份合同各加一条问句：`skills/wh-review/contracts/spec-maker.md` 落在第 5 条（第 4 问落点）内，`build-plan.md` 落在 `:75` 子条目与 `:82-88` 的填空位；问句写死「拆并卡有没有；删掉运行边界这一格时 `check-split-card` 报哪个码；判定「拆」的三边界是否各自有证据；只写文件数/目录数即退回」，各带一条会红反例；不新增材料检查，理由写进问句旁：拆并卡由检查器与审查问句管，不进 `new-feature-material` 的必填项；⑥catalog、bundle、reuse 一行；⑦跑 `node tools/cli/build-skill-manifests.mjs` 生成 `repo-skills.manifest.json`，不手改；⑧move-map 十一条；⑨跑契约测试、`build-skill-manifests --check` 与既有回归；⑩若模板一行被挡，写 `quality/evidence/build-code/P4/acceptance/AC-MODULE-001/template-bypass.md`，记原因、影响、owner、恢复条件，并让 ORACLE-003 走绕行分支。
怎么验收：本卡「怎么验证？」第三、四行；五处入口逐个 grep 得到同一锚（索引新增句、索引旧改节、spec-maker 第 5 步、模板一行、两份合同）；模板被挡时以 `template-bypass.md` 四件替代模板锚，其余四处仍须命中；`node tools/cli/build-skill-manifests.mjs --check` 0；reuse 索引含 `module-split`；既有回归按上面两条命令分别判。
证据：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/contract-*.output`、`regression.output`。
下游（含何时停）：交给 P5 与独立测试；模板一行红且改不动就停在该处走绕行，不删既有断言求绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-21.5（`:337-342`）→ FR-MODULE-005；AC-MODULE-001；方案理由：读入口落在两条路本来就打开的文件上，审查问句并进既有问题域，避免第二套控制面。
- **输入**：T001/T002 产物；`specs/modules/index.md`、`skills/spec-specify/templates/spec-template.md`、两份合同当前字节；生产者＝T002 输出，执行 owner＝本卡实施者，时点＝T002 完成后。
- **文件 / 符号**：symbol：`module-split` 条目、`#split-method` 锚；`specs/modules/index.md`（第 7 行一句＋第 29 行一句）；`skills/spec-specify/templates/spec-template.md`（模块四样节首句）；`skills/spec-maker/SKILL.md`（第 5 步一句）；`skills/wh-review/contracts/spec-maker.md`、`build-plan.md`（各一条）；`skills/catalog.yaml`（条目 `module-split`）；`skills/reuse-registry.md`（一行）；`repo-skills.manifest.json`（生成器派生）；`skills/module-split/skill-bundle.json`；`docs/architecture/move-map.json`（十一条）；`tests/contract/module-split-contract.test.mjs`（ORACLE-MODULE-SPLIT-003）。
- **动作**：按「怎么做」①–⑩；模板一行是唯一可绕行项；catalog 条目按邻条键写（`path`、`local_version`、`last_reviewed_at`、`status`、`metrics_enabled`、`standalone`、`purpose`、`design_idea`、`used_by_stages`、`upstream`、`local_changes`、`dependency_closure`、`update_policy`），owner 与删除条件写进 `update_policy`。
- **使用场景**：新功能作者/旧改执行者/审查者｜准备模块材料时｜`specs/modules/index.md` 与 `skills/wh-review/contracts/spec-maker.md`｜拿到同一方法锚与问句｜不各写一套。
- **输出 / 失败**：五处读入口（索引两处、spec-maker、模板、两份合同）、catalog/bundle/reuse/派生清单、十一条登记；失败＝grep 不到、五规则被复制、模板红、派生清单 `--check` 非零、登记缺。
- **边界 / 禁止改动**：索引模块行、模板既有四样字段、合同既有问题域、`src/**`、`runtime/**`、`tools/**`、`spec.md`/`index.md`/`decision-log.md`。
- **依赖**：none。
- **前置 Task**：T001、T002
- **测试层级 / 技能**：contract（vitest）＋既有回归；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：真实索引与合同字节；模板测试用 `authoring-shape`／`n11-acceptance-rules`／`acceptance-plan` 判断是否走绕行；派生清单用 `build-skill-manifests.mjs` 的 `--check`。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/module-split-contract.test.mjs`
- **预期退出码**：RED nonzero（读入口未加/登记缺）；GREEN 0。
- **RED 目标失败**：ORACLE-MODULE-SPLIT-003 断言五处入口任一不含方法锚（模板按绕行分支）；改动前失败并打印缺失文件与锚。
- **GREEN 判定器**：ORACLE-MODULE-SPLIT-003；十条断言全过：①索引第 7 行含锚；②索引第 29 行旧改节含锚与「缺卡不选落点」；③`skills/spec-maker/SKILL.md` 第 5 步含「缺卡不写规格增量」；④spec-maker 合同含问句；⑤build-plan 合同含问句；⑥模板含一行，或存在 `template-bypass.md` 且四件齐；⑦catalog 键齐；⑧bundle 四文件可读；⑨reuse 索引含 `module-split`；⑩`build-skill-manifests --check` 0。既有 `module-docs-contract`（`pass 3`）与 `skill-manifests`（重生成后 0 failed）仍绿；断言位置=`tests/contract/module-split-contract.test.mjs`（`grep ORACLE-MODULE-SPLIT-003`）；反向行为：逐删五处入口任一处、删 reuse 一行、删 `template-bypass.md` 的 owner，三组都必须红。
- **证据**：`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/contract-*.output`、`regression.output`。
- **覆盖上限**：只证读入口与登记；不证作者真的读了、不证审查真的用了。
- **停止 / 恢复**：模板一行红→回退该行走绕行并记例外；catalog 形状不合法→停在本卡按 `check-skill-consistency --root` 与 `build-skill-manifests --check` 的报错改；不放宽既有断言。
- **完成**：前置（不作完成条件）：T001/T002 的门绿。完成条件（只写效果）：非绕行时 `grep -c 'skills/module-split/SKILL.md#split-method' specs/modules/index.md` ≥2，且 `spec-maker.md`、`build-plan.md`、`spec-template.md` 各 ≥1；绕行时模板可缺，但 `template-bypass.md` 的原因/影响/owner/恢复条件四件必须齐；既有回归读数不变。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`specs/clean-architecture-legacy-change-20261211/spec.md`
- **写入集**：`skills/module-split/SKILL.md`、`skills/module-split/references/sample-t004.md`、`skills/module-split/scripts/check-split-card.mjs`、`skills/module-split/skill-bundle.json`、`tests/contract/module-split-contract.test.mjs`、`tests/fixtures/module-split/`、`skills/catalog.yaml`、`skills/reuse-registry.md`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`specs/modules/index.md`、`skills/spec-maker/SKILL.md`、`skills/spec-specify/templates/spec-template.md`、`skills/wh-review/contracts/spec-maker.md`、`skills/wh-review/contracts/build-plan.md`
- **依赖**：none
- **消费者**：模块作者、新功能作者、旧改执行者、P5
- **gate_cmd**：`npx --no-install vitest run tests/contract/module-split-contract.test.mjs`
- **oracle**：ORACLE-MODULE-SPLIT-001（方法正文、检查器、五坏夹具）；ORACLE-MODULE-SPLIT-002（7 模块样例与身份集合）；ORACLE-MODULE-SPLIT-003（五处入口、catalog/bundle/reuse/派生清单）
- **evidence_path**：`quality/evidence/build-code/P4/P4-module-split/08-selfcheck.txt`
- **STOP**：坏样例不红、样例判不出三态、五处入口少一处、catalog/bundle/reuse/派生清单不齐即停；回本卡实施者，模板被冻结断言挡住走 `template-bypass.md` 并记 owner。
- **覆盖 AC**：AC-MODULE-001
- **Done**：前置（不作完成条件）：就绪表 8 条命令的原输出与退出码留档。完成条件（只写效果）：检查器对正例 0、五坏各自 1 并点名；样例 7/7 且七个身份各一次；五处入口逐文件 grep 到同一锚；`build-skill-manifests --check` 0；既有 `module-docs-contract` 与 `skill-manifests` 按基线判；未执行项记 `incomplete` 并写 owner。**run-checks 0 只证明结构与格式，不证明 22 条 AC 有 slot/证据可打开；AC 承接与证据由判者 verdict 单独证。**

## AC 状态（收敛阶段）

> 材料门读的是 AC 承接槽；本阶段只收敛材料，所有 AC 未实现，统一记 `incomplete`，不冒充 pass。实现后由各 AC 判者改本槽。

- **AC-MODULE-001**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
