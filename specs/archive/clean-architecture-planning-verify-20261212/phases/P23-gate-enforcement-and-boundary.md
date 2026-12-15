# Phase P23 — 让「不做就进不去」变成机器事实

读者：本 Phase 的执行者（run-phase）、独立审查与测试、下一位接手 P3 的人。
本卡只写本 Phase 的实现增量；P3 的调研背景在任务根 `quality/evidence/converge/P3/`，**卡外背景不是开工前置**，本卡自足。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P3/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 3），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R10、R11 两行，六列 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含被否替代、隐藏假设、开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句 |
| 开始前读什么？ | written | 锚点表（卡外背景标可选） |
| 每个文件由谁改，先做什么？ | written | 四个写入路径逐条＋禁止改动 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–3，排在任务卡之后 |
| 怎么验证？ | written | 机器面、实验面与不能证 |
| 下一消费者拿什么继续？ | written | 交 build-code 收口与主会话并 spec |
| 验收 Phase 才能做的检查 | not-applicable | 末验收 Phase 才填；P23 不是末验 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 调研、预演与推导都在 `quality/evidence/converge/P3/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：机制职责表里 `git-authorize` 与 `human-confirm` 两行点名真实生产调用者，并由一条接线测试守住，且接进 `npm run check`；未授权、身份不符、环境不符三类动作在**拿到授权之后**走真实受保护动作入口 `core/task-close.mjs` 各被拒一次，拒绝前后目标 HEAD、worktree HEAD、任务材料 sha256、计划与确认原件 sha256、授权消耗数、facts 字节都看不出动过；在隔离工作树各删一行拦截，被拒决定能造出授权/空确认、回归变红，还原后复绿。
- **非目标**：不新增门；不改 `runtime/`、`tools/cli/stage-runtime.mjs`、`core/task-close.mjs` 的行为；不修 `tests/close/close-contract.test.mjs` 在基线上的 36 红（归 P11）；不改写现有测试；不写 spec、不改 `phases/index.md`、不动 `P1-skill-prune.md`。
- **与其它 Phase 的区别**：P4–P7 是给规划第 2–9 步装新门与回归网；P11 是把旧红变成基线；P23 只处理**已经存在**的授权/确认/关闭这道门——把真实调用者登记对，把授予之后的负例补成走真实动作入口的矩阵，并用两次删门证明它在起作用。P23 不碰规划链的门，也不建新门。
- **隔离口径**：拆包写「只在隔离任务根做摘除」（`…-breakdown.md:1406`）；本卡用 `git worktree add --detach` 的隔离副本，副本内的任务根也在副本里，不改主检出，属同一隔离意图。
- **依据**：
  - R10 原句「结论：流程没有被执行，只被描述。」（`…-display.md:130`；定义在 `…-merged-requirements.md:96`，该处不含原句）。
  - R11 原句「遗漏必需动作或出现三类权限/身份边界错误时，操作者看到原因，受保护动作未发生。」（`…-display.md:142`；定义在 `…-merged-requirements.md:104`，该处不含原句）。
  - 拆包 T08/T09（`…-breakdown.md:1344-1345`）：T08 登记＋摘除实验，T09 三类负例打在授予之后；P3 无前置（`:1379`）；摘除只在隔离任务根做（`:1406`）。
  - 设计期预演：删 `stage-runtime.mjs:2951` 后目标测试 1 failed / 4 passed，被拒决定造出授权；删 `human-confirm.mjs:308` 后空答复确认被写入；走 `core/task-close.mjs` 的三类负例分别得到 `IRREVERSIBLE_AUTHORIZATION_REQUIRED`、`CLOSE_PLAN_IDENTITY`、`SOURCE_HEAD_DRIFT`，合法输入得到 `status:"executed"` 且目标 HEAD 前移（`P3-removal-probe.md`、`P3-boundary-probe.md`）。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包3-1（R10） | 「结论：流程没有被执行，只被描述。」 | `…-display.md:130`（原句）；`…-merged-requirements.md:96`（定义） | 不做某一步就进不了下一步，这件事要变成程序事实；每个机制有真实调用者和触发点，把调用摘掉流程会停。 | `p23-phase-runner`｜P23 并入索引后开工前｜`docs/architecture/move-map.json`｜读到两行点名 `runtime/task/task-handle.mjs` 且 `npm run check` 会跑接线测试｜不改生产行为 | 任务 1 的 `ORACLE-P3-WIRING`；任务 3 的两组 red/green 原件 |
| 包3-2（R11） | 「遗漏必需动作或出现三类权限/身份边界错误时，操作者看到原因，受保护动作未发生。」 | `…-display.md:142`（原句）；`…-merged-requirements.md:104`（定义） | 未授权、身份不符、环境不符三类动作被真拦下，拦下不留副作用，用户看到明确状态；负例打在授予之后、受保护动作入口上。 | `p23-boundary-reader`｜T002 完成后复跑｜`tests/contract/p3-boundary-negatives.test.mjs`｜看到三类各拒、正对照真动作、六样快照相等｜不新增门 | 任务 2 的 `ORACLE-P3-BOUNDARY` 与六样快照 |

依赖：R11 明写依赖 R10（`…-merged-requirements.md:110`）；任务 2 依赖任务 1 的登记名单，保证「真实入口」只有一处说法。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

| 设计 | 来源 |
| --- | --- |
| 不新增门，只修登记、补负例、做删门 | R10 预期方案「复用既有入口」；上下文包 P3「不要先加新门」（`…-package-context-pack.md:181`） |
| 修 `git-authorize` 登记，点名 `task-handle` 与 `task-close` | R10「登记真实调用者」；现状 `move-map.json:2114` 只列测试；真实 importer `task-handle.mjs:10`；CLI 消费者 `task-close.mjs:20` |
| 修 `human-confirm` 登记，补 `task-handle` | 同上；真实 importer `task-handle.mjs:9` |
| 接线测试接进 `npm run check` | R10「真实调用者」；`AGENTS.md:111`。`npm run check` 只是仓级检查，不是运行期门；运行期强制点由 T002 的三类拒绝与 T003 的两次删门证 |
| 三类负例走真实受保护动作入口 | R11「三类负例走真实入口被拒且有原件」；入口 `core/task-close.mjs:1013` `executeClosePlan`；预演 `P3-boundary-probe.md` |
| 六样快照 | R11「比动作前后的 HEAD、材料摘要与授权消耗」（`…-display.md:138`）；facts 字节是本仓事实面 |
| 两次删门、各删一行、在隔离工作树 | R10「删掉拦截调用后坏输入能推进、回归报红」；风险处置 `…-breakdown.md:1406`；预演 `P3-removal-probe.md` |
| 不拿 close 36 红当 RED | 本包验收要能区分新旧红；close 基线归 P11；本包实测（2026-12-13，基线 55dc65c1）：`npx --no-install vitest run tests/close/close-contract.test.mjs` → 36 failed / 8 passed / 3 skipped，首因 `FINAL_REPORT_FACTS_INCOMPLETE`；不拿它当 RED |

### 二、删除测试（必答问句）

| 如果删掉这条设计 | 哪个已确认的失败信号会回来 |
| --- | --- |
| 删掉登记修复 | 「只在测试里读源码就算消费者」原样回来；下一位读者照登记找不到真实调用者。正面因果：登记改对 → 读者能按登记打开 `runtime/task/task-handle.mjs` 与 `core/task-close.mjs` → R10 的「真实调用者」才成立；否则只能回去读测试源码猜。 |
| 删掉接线测试与 `check` 接线 | 登记再被改成漂亮但假的路径也没人发现；R10 只剩一次人工正确。 |
| 删掉三类矩阵 | 「授予前的负例过了就算边界成立」原样回来；受保护动作入口上没有三类拒绝与副作用原件。正面因果：三类都走 `executeClosePlan` → 拒绝发生在动作前 → 六样快照能证伪 → R11 的「受保护动作未发生」才有原件。 |
| 删掉两次删门实验 | 「有机制」与「被使用」仍然分不开；没有删掉调用会停的证据。 |

### 三、派发前先做内部调研

已读并留读数：`move-map` 三条目、`task-handle:9-10/117-119`、`stage-runtime:2902/2919/2951/2952`、`task-close:20/588-612/1186/1013`、`human-confirm:305-308`、三份合同测试、close 基线、两份预演。逐条在 `P3-converge.md` §一与 `P3-boundary-probe.md`，不在这里重抄。

### 四、明令禁止的形态

- 不新建 `mechanism-registry.json` 或第二个登记表：`move-map` 已有 responsibility/consumer/delete_condition，再造一份就是第二正本（P-001）。
- 不为了删门实验去改生产代码：实验只在 `git worktree add --detach` 的副本里做。
- 不把三类负例写成内部函数直调：验收要求真实 `core/task-close.mjs` 动作入口；函数级用例保留，但不冒充本卡证据。
- 不拿「测试全绿」当 R10 完成：R10 的两件是登记与删门，各要各的原件。

### 五、本 Phase 的无源增量自查

| 增量 | 有源吗 | 源 |
| --- | --- | --- |
| 两处登记字段值 | 有 | R10；真实 import/spawn 行 |
| 接线测试的负控与 `check` 接线 | 有 | P-002；AGENTS:111 |
| 三类负例的三组输入与拒绝码 | 有 | R11 三类；`P3-boundary-probe.md` 实测 |
| 六样快照 | 有 | R11 原文；facts 字节 |
| 两次删门的一行与目标测试 | 有 | R10；`P3-removal-probe.md` 实测 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：`docs/architecture/move-map.json` 两行登记改成真实调用者，`package.json` 的 `check` 跑接线测试，`tests/contract/p3-gate-wiring.test.mjs` 守住；`tests/contract/p3-boundary-negatives.test.mjs` 在 `core/task-close.mjs` 真实动作入口给出三类授予后拒绝、一个正对照与六样快照；`quality/evidence/build-code/P23/acceptance/AC-P23-003/removal/` 留下两次删门的 red、坏输入原件与还原绿。对应原问题/FR：R10、R11；FR-P3-001、FR-P3-002、FR-P3-003。
- **非目标**：见「为什么现在做」的「非目标」；另外不把三类矩阵做成通用授权框架，不扩到 external scope 之外的新维度，不逐个实跑 close 的六类动作（只证 commit 段共用入口）。
- **绕行**：无。没有任何旧入口需要保留着换新入口。
- **改动前**：`move-map.json:2114` 的 git-authorize 消费者只有测试；`human-confirm` 漏 `task-handle`；授予后的负例散在内部函数级，没有真实动作入口的三类矩阵；没有删门原件；`npm run check` 不跑任何接线测试。
- **改动后**：两行登记点名 `runtime/task/task-handle.mjs`（直接 importer）与 `core/task-close.mjs`（CLI 消费者），触发点写清；`npm run check` 会跑接线测试；两个新测试可复跑；两份删门原件可回读。
- **与相邻 Phase 的边界**：上游无（P3 无前置）；本 Phase 交给 build-code 收口与主会话并 spec/index。P4–P7 的门、P11 的基线都不在本卡写集。
- **隐藏假设（第 8 问）**：**现有生产门已完整拦截三类授予后越权且不需要改生产代码。** 如果实测某一类没被拦下或留下副作用，这张卡的「不改生产」前提被推翻：T002 与验收 2 返工，必须改为修生产门并重开设计；下游 build-code 收口与主会话的 spec 合并也要重做，不能照本卡记完成。
- **被否替代与代价（第 7 问三槽）**：
  1. **被否的更简做法**：只修登记＋补三类负例，不做两次删门实验（少一个任务、少两棵隔离工作树）。
  2. **为什么不用**：R10 的真解决明写「删掉拦截调用后坏输入能推进、回归报红」，只登记与负例仍分不开「有机制」与「被使用」；第 9 问的「少做哪一件」在这里就是删门，删掉后 R10 只兑现一半。
  3. **不用它的代价**：多一个任务、两次隔离实验、四份 red/green 原件；换来的是「拿掉会停」第一次有可重放的原件。另一个被否做法是把 P23 并进 P11 或 P7：P11 只做基线不补证据，P7 只铺新门的回归网，并进去会让同一 Phase 出现两个不共享验收判据的交付（S1 不允许），代价是执行者与判者拿不到独立验收。
- **主要风险**：`move-map.json` 与 `package.json` 可能被并行包同时改（`move-map` 的并发写主是 Phase P1、P23、P24、P29、P30、P32、P37，写序见 `phases/index.md`「热文件 → 写序」；`stage-runtime.mjs`／`human-confirm.mjs` 被 Phase P24、P25 改），后写者覆盖前写者。若因它返工，替代走法是：P23 只改两行登记与一行 `check`，并在提交说明里给出改动前后字节；后写者重读本节再改。不走「等其它包全写完再改」的原因是它们没有确定的完成时点，会把 P23 卡死。
- **下一步**：build-code 按 T001→T002→T003 串行开工（T003 在 T001/T002 提交后）；收口后主会话合并 `AC-P23-*` 到 spec 并补 `phases/index.md`。
- **动手前必读**：见「开始前读什么？」表。
- **未决事实**：外部对照 `unavailable`（网络 SSRF，owner＝执行者，最晚＝spec 合并前补）；`decision-log.md` 无 P3 段（owner＝主会话，最晚＝index 合并前）；close 36 红（owner＝P11，最晚＝P11 收口前）。三项都不阻塞本卡验收；验收 2 的 close 入口已用规划任务夹具绕开 36 红，不冒充已修。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-035-readiness-p23-1.output` | 机器 | `p23-phase-runner` |
| `node --version` | 0 | `quality/tests/2026-12-13-036-readiness-p23-2.output` | 机器 | `p23-phase-runner` |
| `npx --no-install vitest --version` | 0 | `quality/tests/2026-12-13-037-readiness-p23.json` | 人判 | `p23-phase-runner` |
| `test -f tests/contract/confirmation-authorization.test.mjs` | 0 | `quality/tests/2026-12-13-037-readiness-p23.json` | 人判 | `p23-phase-runner` |
| `git status --porcelain -- tools/cli/stage-runtime.mjs runtime core/task-close.mjs` | 0；输出为空（实验前主检出生产文件干净；有输出先停，不拿脏树做实验） | `quality/tests/2026-12-13-037-readiness-p23.json` | 人 | `p23-phase-runner` |

数字前提：三个版本读数都是 `55dc65c1` 上 2026-12-13 的设计期实测；执行时同一命令重跑，读数不同就按实际记并在证据里写差异，不抄本表。

## 这一 Phase 给谁用，什么时候用？

> `p23-phase-runner`｜P23 并入索引后、build-code 开工前｜拿本卡与 `docs/architecture/move-map.json`｜看到两处登记点名真实调用者、两个新测试可跑、两次删门六步可照做｜不改生产行为

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `docs/architecture/move-map.json:2108-2141` | 看两处登记现状与要改的字段 | 写 T001 前 |
| `runtime/task/task-handle.mjs:9-10`、`:117-119` | 真实直接 importer 与方法委托 | 写 T001 前 |
| `tools/cli/stage-runtime.mjs:2902`、`:2919-2952` | 用户面 confirm／authorize 触发点与拦截行 | 写 T001、T003 前 |
| `core/task-close.mjs:20`、`:588-612`、`:1013`、`:1186` | 生产消费面：CLI 子进程 record/consume 与 `executeClosePlan` | 写 T001、T002 前 |
| `runtime/interface/human-confirm.mjs:305-308` | 第二处删门的拦截行 | 写 T003 前 |
| `tests/contract/confirmation-authorization.test.mjs` | 删门实验的目标测试与 fixture 参考 | 写 T003 前 |
| `tests/contract/narrow-tool-git-authorize.test.mjs:97-105`、`:238-247` | 既有函数级授予后负例，新矩阵不重复它的层级 | 写 T002 前 |
| `tests/contract/cross-repo-git-authorize.test.mjs:104`、`:127-130` | 既有外部 scope 负例 | 写 T002 前 |
| `specs/Principles/enforcement.md:9-15` | P-002 原文，接线测试的判据来源 | 写 T001 前 |
| `quality/evidence/converge/P3/P3-converge.md` | 卡外背景（现状、选项、风险）；**不是开工前置，可不开** | 需要时 |
| `quality/evidence/converge/P3/P3-removal-probe.md`、`P3-boundary-probe.md` | 两份预演的精确命令与读数；**不是开工前置，可不开** | 写 T002/T003 前需要核对时 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/p3-gate-wiring.test.mjs`（T001）；`tests/contract/p3-boundary-negatives.test.mjs`（T002）。
- **修改**：`docs/architecture/move-map.json` 的 `runtime/interface/git-authorize.mjs` 与 `runtime/interface/human-confirm.mjs` 两个条目（T001 唯一写主）；`package.json` 的 `scripts.check` 追加一条接线测试命令（T001 唯一写主）。
- **禁止改动**：`runtime/**`、`tools/cli/stage-runtime.mjs`、`core/task-close.mjs`、`tests/close/**`、`tests/contract/confirmation-authorization.test.mjs`（只读目标）、`tests/contract/narrow-tool-git-authorize.test.mjs`、`tests/contract/cross-repo-git-authorize.test.mjs`、`specs/**`、`phases/index.md`、`P1-skill-prune.md`。理由：本卡不改生产行为；既有测试是证据面不是改写对象；spec/index 是主会话写主；close 归 P11。

逐文件责任：

| 路径 | 改动 | 唯一 writer | 后续 consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `docs/architecture/move-map.json` | 两行字段值＋触发点文字 | T001 | 下一位读者、`p3-gate-wiring` 测试、后写者 | 本卡与代码符号 |
| `package.json` | `scripts.check` 追加 `npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs` | T001 | `npm run check` 的每次执行者 | 接线测试就先存在 |
| `tests/contract/p3-gate-wiring.test.mjs` | 新建 | T001 | build-code 审查与验收读者 | move-map、三份生产文件 |
| `tests/contract/p3-boundary-negatives.test.mjs` | 新建 | T002 | build-code 审查与验收读者 | T001 的入口名单、`core/task-close.mjs` |

- **读集**：上面「开始前读什么」的必读行；`skills/backend-testing/SKILL.md`（合同测试档）。
- **定序写主**：T001 先写 move-map／package.json 与接线测试；T002 在 T001 交回后写矩阵；T003 在 T001、T002 **提交后**开工，避免主检出状态检查把合法改动当污染。
- **接口符号清单**：`recordConfirmation`、`recordGitAuthorization`、`consumeGitAuthorization`、`record`、`consume`、`approvedDecisions`、`prepareDeliveryClosePlan`、`confirmClosePlan`、`authorizeClosePlan`、`executeClosePlan`。本卡不新增公共符号。
- **合并责任**：三个任务由同一开发执行者提交；冲突回原 writer；`move-map` 的写主与写序见 `phases/index.md`「热文件 → 写序」（本卡不复述一份），`package.json` 本任务内无并行写者（只防外部任务并发）。后写者按 entry 级 JSON 合并、不整文件覆盖；T001 开工前与 GREEN 后各重读一次并记 sha，不建立第二本账。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：把两张机制的消费者登记改成真的

为什么做：R10 说「只在测试里读源码」不算调用者；现在 `git-authorize` 的登记正好只写测试，真实 importer `task-handle` 漏了，下一位读者按登记找不到生产入口。
谁在什么时候用：`p23-phase-runner`｜P23 并入索引后开工前｜拿 `docs/architecture/move-map.json`｜看到两行点名真实调用者且 `npm run check` 会跑接线测试｜不改生产行为。
交付什么：两处登记的新值（consumer／module_consumers／responsibility 的触发点）＋一个接线测试＋`npm run check` 接线；负控证明「只登记测试」会被拒。
不做什么：不改 `runtime/`、`stage-runtime.mjs`、`task-close.mjs`；不新增登记表；不改其它条目。
前置：无；读本卡与 `docs/architecture/move-map.json` 两行。
怎么做：先读当前三行代码与两处登记；再写测试并让它对旧登记失败；然后只改两处字段值与 `check` 一行，跑绿；最后把「只登记测试」的合成条目喂给同一判据，确认被拒。
怎么验收：验收 1；`npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs` 退出 0，且负控输出被拒；`npm run check` 能跑到这条测试。
证据：`quality/evidence/build-code/P23/acceptance/AC-P23-001/`。
下游（含何时停）：T002 用这份入口名单；若真实 importer 不在 `task-handle`（被改接走）就停在 T001，回原接线 owner，不改测试迁就登记。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-10；FR-P3-001；AC-P23-001
- **输入**: `docs/architecture/move-map.json` 当前字节；`runtime/task/task-handle.mjs:9-10,117-119`；`tools/cli/stage-runtime.mjs:2902,2919,2952`；`core/task-close.mjs:20,588-612`；`package.json` 的 `scripts.check` 当前值
- **文件 / 符号**: `docs/architecture/move-map.json`（两行）；`package.json`（`scripts.check` 一行）；新建 `tests/contract/p3-gate-wiring.test.mjs`；符号：`recordConfirmation`、`recordGitAuthorization`、`consumeGitAuthorization`、`record`、`consume`
- **动作**: 开发范围＝改两处登记的 `consumer`／`module_consumers`／`responsibility` 值、给 `check` 追加一行、新建一个接线测试；改到什么程度＝测试能从 move-map 读出两行、对真实 import/spawn 行判真假、对合成「只登记测试」条目判假，且 `npm run check` 会执行它
- **使用场景**: `p23-phase-runner`｜P23 并入索引后开工前｜`docs/architecture/move-map.json`｜看到两行点名 `runtime/task/task-handle.mjs` 且 `npm run check` 会跑接线测试｜不改生产行为
- **输出 / 失败**: 输出修正后的两行、`check` 一行与测试通过；失败＝测试接受只登记测试的条目、接受不 import/spawn 的路径，或 `check` 没跑到它
- **边界 / 禁止改动**: `runtime/**`、`tools/cli/stage-runtime.mjs`、`core/task-close.mjs`、其它 `move-map` 条目、`specs/**`；理由＝本卡不改生产行为，其它条目有别的写主
- **依赖**: none
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs`，并核 `npm run check` 会执行它
- **场景 / 夹具或服务**: 正常＝真实两行与真实 import/spawn；反向＝合成一个「module_consumers 只有测试」的条目与一个「路径存在但不 import」的条目，同一判据都要拒；清理＝测试只读，不写仓
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs`
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P3-WIRING；先写测试并跑旧登记，`git-authorize` 条目缺 `runtime/task/task-handle.mjs` 时该断言必须失败；setup 失败不算
- **GREEN 判定器**: ORACLE-P3-WIRING；两行点名真实 importer 与 CLI 消费者、五处触发点符号存在、两个合成坏条目被拒；断言位置=`tests/contract/p3-gate-wiring.test.mjs`（本卡新建）
- **证据**: `quality/evidence/build-code/P23/acceptance/AC-P23-001/red.txt`、`green.txt`、`move-map-after.json`、`npm-run-check.txt`
- **覆盖上限**: 只证静态接线（import/spawn 形状与登记值）与 `check` 会跑它；不证运行期触发、不证授权语义
- **停止 / 恢复**: `move-map`／`package.json` 与其它包冲突或 schema 变了就停 T001，重读当前字节；真实 importer 改接走就回原接线 owner；不改测试迁就登记
- **完成**: 前置＝`npx --no-install vitest --version` 可跑；完成条件＝旧登记跑红、改后跑绿、两个合成坏条目都被拒、`package.json` 的 `scripts.check` 值包含该测试命令（真跑则另记输出），四份原件可回读

### 任务 2：三类越权负例打在授予之后的真实动作入口

为什么做：R11 说「授予前的负例过了」不算边界成立；现有授予后负例是内部函数级、散在两处，没有在真实受保护动作入口上按三类各一条，也没有同批副作用快照。直接调 `git-authorize.mjs` CLI 不够：它本身不执行任何 Git 动作，HEAD 相等是恒真的。
谁在什么时候用：`p23-boundary-reader`｜T001 交回后复跑｜拿 `tests/contract/p3-boundary-negatives.test.mjs`｜看到三类各拒、正对照真动作、六样快照相等｜不新增门。
交付什么：一个规划任务的 close 夹具，走 `prepareDeliveryClosePlan → confirmClosePlan → authorizeClosePlan → executeClosePlan`；三例：①未授权（prepare＋confirm 后，从 `prepare` 返回的 `plan.steps` 里取第一个不是 `commit` 的动作（常见是 `push`），用 `authorizeClosePlan({operations:[该动作]})` 造一张有效授权，再执行 commit，仍无 commit 授权；若 `plan.steps` 只有 commit，就跳过这一步，只用 1b 承担字面「授予后」并在证据里写明）；②身份不符（把任务根复制成另一任务身份，**只改 `task.json`／`facts.jsonl` 的 `task_id`，计划与确认保持任务 A 的字节**，用 B 的任务根路径执行）；③环境不符（授权后 worktree HEAD 漂移）；另加 ①的授予后补例（组件级：commit 授权消费一次后，再用另一 step 消费同一张，得 `AUTHORIZATION_ALREADY_CONSUMED`）；外加一个正对照（授权后 execute 得 `status:"executed"` 且目标 HEAD 前移）。每例给拒绝码、可读 `{code,message}`、六样快照；`executeClosePlan` 的 `{code,message}` 由 `core/task-close.mjs:612` 转写，未授权例再走一次操作者入口 `tools/cli/task-close.mjs execute`，核 stdout 的 `{status,error.code,error.message}`（`tools/cli/task-close.mjs:55` 原样打印）。
不做什么：不改生产；不重复既有函数级用例的层级；不逐个实跑 close 的六类动作（只证 commit 段共用入口）。
前置：T001（真实入口名单只在这里一份）。
怎么做：复制 close 合同测试的 fixture 骨架；把任务声明成规划任务、`facts.jsonl` 的 stage 写 `build-plan`（避开 `delivery.final_report_ref` 前置，也避开 close 36 红）；按四段 API 走；每例顺序固定：setup（复制任务根／漂移 HEAD／造另一操作授权）→ 拒绝前快照 → execute → 拒绝后快照；`matrix.txt` 另记「读数 ↔ 动作」表。①另起一个子进程跑 `node tools/cli/task-close.mjs execute --project=<p> --task=<t> --task-path=<taskDir> --plan-ref=<plan> --confirmation-ref=<confirmation>`，cwd 设为夹具 worktree，断言退出 1 且 stdout 可解析。正对照单独跑一遍确认真动作。
怎么验收：验收 2；`npx --no-install vitest run tests/contract/p3-boundary-negatives.test.mjs` 退出 0；三例各自有正负对照（把违规输入改回合法必须绿）。
证据：`quality/evidence/build-code/P23/acceptance/AC-P23-002/`。
下游（含何时停）：审查者按三类逐条核；若某类在 close 入口只能退化成授予前（如计划引用先被拒），就停 T002，回本卡修定义或改走授权组件层并写明缺口，不拿授予前冒充。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-11；FR-P3-002；AC-P23-002
- **输入**: T001 的两行登记；`core/task-close.mjs:637,717,762,1013`（prepare/confirm/authorize/execute）；`tests/close/close-contract.test.mjs:571`（另一种操作先授权、本操作仍 `IRREVERSIBLE_AUTHORIZATION_REQUIRED` 的既有先例）；`quality/evidence/converge/P3/P3-boundary-probe.md` 的夹具形状与实测码
- **文件 / 符号**: 新建 `tests/contract/p3-boundary-negatives.test.mjs`；符号：`prepareDeliveryClosePlan`、`confirmClosePlan`、`authorizeClosePlan`、`executeClosePlan`、`IRREVERSIBLE_AUTHORIZATION_REQUIRED`、`CLOSE_PLAN_IDENTITY`、`SOURCE_HEAD_DRIFT`
- **动作**: 开发范围＝一个规划任务 close 夹具＋三类负例＋①的已消费补例＋一个正对照＋六样快照（含 setup→拒绝前→execute→拒绝后固定顺序）；改到什么程度＝三类都能独立跑、独立判，任何一例的动作前后快照不等就红，正对照必须真动作，操作者入口输出与内部返回逐字一致
- **使用场景**: `p23-boundary-reader`｜T001 交回后复跑｜`tests/contract/p3-boundary-negatives.test.mjs`｜看到三类各拒、正对照真动作、六样快照相等｜不新增门
- **输出 / 失败**: 输出三组拒绝码、①的已消费补例、操作者入口 stdout、可读 `{code,message}` 与六样快照、一个 `status:"executed"` 的正对照；失败＝某类实际未被拒、或拒绝后目标/worktree HEAD、任务材料 sha、计划/确认 sha、consumed 数、facts 字节有变化、没有可读错误码、操作者入口输出不是可解析 JSON
- **边界 / 禁止改动**: `runtime/**`、`core/task-close.mjs`、既有测试、`specs/**`；理由＝只补证据不改行为
- **依赖**: T001
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`npx --no-install vitest run tests/contract/p3-boundary-negatives.test.mjs`；另起子进程跑 `node tools/cli/task-close.mjs execute`
- **场景 / 夹具或服务**: 正常＝授权后 execute 真动作；反向＝三例各拒且快照相等，每例把违规输入改回合法必须转绿；清理＝fixture 临时根在 `afterEach` 删除
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/p3-boundary-negatives.test.mjs`
- **预期退出码**: RED nonzero（缺任一正负对照即不通过）；GREEN 0（三类各拒、正对照真动作）
- **RED 目标失败**: ORACLE-P3-BOUNDARY；N/A — 理由：本任务只补授予后真实动作入口的证据，不改生产，三类旧行为已拒绝；替代检查是每例的「正负对照」＋一个正对照（合法输入必须 `status:"executed"` 且目标 HEAD 前移），缺任一对照即不通过；不拿 setup 失败当 RED
- **GREEN 判定器**: ORACLE-P3-BOUNDARY；三类各拒（码见下）、六样快照相等、正对照真动作；断言位置=`tests/contract/p3-boundary-negatives.test.mjs`（本卡新建）
- **证据**: `quality/evidence/build-code/P23/acceptance/AC-P23-002/matrix.txt`、`case-1/`、`case-1b/`、`case-2/`、`case-3/`、`operator.txt`、`positive/`
- **覆盖上限**: 只证 close 的 commit 段受保护动作与三类边界；①的已消费补例只证组件级重放；不证 push/merge/pr/archive/cleanup 逐个、不证 external scope 完整维度
- **停止 / 恢复**: 某类退化成授予前就停 T002，回本卡修定义或改走授权组件层并记 `incomplete`＋owner；夹具前置（规划任务/facts stage）不成立就停，不用改生产迁就
- **完成**: 前置＝T001 交回；完成条件＝三类各一条、一个正对照、六样快照、错误码与原件均可回读，独立读者能照着复跑

**类别→拒绝码（实测，写死）**：

| 类 | 输入形状 | 实测拒绝码 | 动作 |
| --- | --- | --- | --- |
| 未授权 | prepare＋confirm 后，先按 `plan.steps` 里第一个非 commit 动作造一张有效授权（没有就跳过），再 execute commit | `IRREVERSIBLE_AUTHORIZATION_REQUIRED` | 不发生 |
| 身份不符 | 另一任务身份的计划/确认（复制任务根，只改 `task.json`／`facts.jsonl` 的 `task_id`，计划与确认保持 A 的字节） | `CLOSE_PLAN_IDENTITY` | 不发生 |
| 环境不符 | authorize 后 worktree HEAD 漂移再 execute | `SOURCE_HEAD_DRIFT` | 不发生 |
| ①的授予后补例 | commit 授权消费一次后，再用另一 step 消费同一张（组件级） | `AUTHORIZATION_ALREADY_CONSUMED` | 不发生（不新增 consumed 文件） |
| 正对照 | prepare＋confirm＋authorize 后 execute | `status:"executed"` | **发生**（目标 HEAD 前移） |

类①的「授予之后」指**动作阶段**（计划与确认已授予、授权缺失），不是「已有授权」；②③ 都是「已有授权之后」被拒。每例快照顺序固定：setup → 拒绝前 → execute → 拒绝后；`matrix.txt` 写「哪一次读数对哪一次动作」。

### 任务 3：两次删门实验证明没有这道门坏输入会推进

为什么做：R10 要的是「删掉拦截调用后坏输入能推进、回归报红」；仓里没有这份原件，只有「有机制」的断言。第一次删授权白名单证明被拒决定能造出授权，第二次删确认答复检查证明空确认能被写入——两条链各一次，才够「每个机制」。
谁在什么时候用：`p23-removal-reader`｜T001/T002 提交后复跑｜拿 `tests/contract/confirmation-authorization.test.mjs` 与执行时 HEAD｜看到两组 red、两份坏输入原件、还原后绿｜不改主检出。
交付什么：两组四步实验原件：基线绿（执行时 HEAD）、各删一行后目标测试红、坏输入原件（授权 JSON／空答复确认 JSON）、还原后绿、生产文件状态前后相等。
不做什么：不在主检出改代码；不提交删门改动；不拿 close 测试当 RED 目标（它基线有 36 红）。
前置：T001、T002 已提交（避免主检出的合法未提交改动被当成实验污染）。
怎么做（两组实验，每组四步，命令原样可复制）：

```text
# 公共：记录执行时基线（macOS 用 `sed -i ''`；Linux 用 `sed -i`；node_modules 按本机实际解析）
git rev-parse HEAD                       # 记成 <BASE>
git status --porcelain -- tools/cli/stage-runtime.mjs runtime core/task-close.mjs   # 必须为空

# E1：删授权白名单
WT1=$(mktemp -d "${TMPDIR:-/tmp}/p23-removal-e1-XXXXXX")
git worktree add --detach "$WT1" <BASE>
ln -s /Users/Hugh/Hugh/Project/node_modules "$WT1/node_modules"   # 按本机实际解析改这一行
cd "$WT1" && npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs   # 基线 5 passed
LINE=$(grep -n 'approvedDecisions.has(normalizedDecision)' tools/cli/stage-runtime.mjs | cut -d: -f1)
sed -i '' "${LINE}s/.*/    \/\/ P23 probe: gate call removed/" tools/cli/stage-runtime.mjs
npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs   # 1 failed / 4 passed
# 用 evidence/removal/probe-e1.mjs 复放被拒决定，拷 grant 与确认原件
cd - && git worktree remove --force "$WT1"

# E2：删确认答复检查
WT2=$(mktemp -d "${TMPDIR:-/tmp}/p23-removal-e2-XXXXXX")
git worktree add --detach "$WT2" <BASE>
ln -s /Users/Hugh/Hugh/Project/node_modules "$WT2/node_modules"
cd "$WT2" && npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs   # 基线 5 passed
LINE=$(grep -n 'CONFIRMATION_REPLY_REQUIRED' runtime/interface/human-confirm.mjs | head -1 | cut -d: -f1)
sed -i '' "${LINE}s/.*/  \/\/ P23 probe: reply gate removed/" runtime/interface/human-confirm.mjs
npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs   # 1 failed / 4 passed
# 用 evidence/removal/probe-e2.mjs 复放空答复，拷确认原件
cd - && git worktree remove --force "$WT2"

# 还原：主检出重跑
npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs   # 5 passed
git status --porcelain -- tools/cli/stage-runtime.mjs runtime core/task-close.mjs   # 与开头逐字相等
```

- `probe-e1.mjs`：用 `stageRuntimeCliMain(["confirm",…,"authorize",…])` 跑一次 `decision:"rejected"` 的确认与授权，输出授权 `path`；把该授权与确认原件拷进 `removal/`，同记 sha256。
- `probe-e2.mjs`：用 `stageRuntimeCliMain(["confirm","--action=decision","--reply-text="])` 跑一次空答复，输出确认 `path`；把确认原件拷进 `removal/`，同记 sha256。
- 两个脚本与完整命令写进 `removal/replay.txt`，两组四步都能被另一个人照抄。
- 实验窗口内若 P24/P25 合法改了 `stage-runtime.mjs`／`human-confirm.mjs`，以实验前字节快照为基线，只比较实验前后字节是否被**本次实验**改动；外部改动记 owner 与 sha，不判 T003 红，也不改别人的活。

怎么验收：验收 3；两组都能被另一个执行者照卡重放，red 名单与实测用例名逐字一致，坏输入原件可打开，生产文件状态前后相等。
证据：`quality/evidence/build-code/P23/acceptance/AC-P23-003/removal/`。
下游（含何时停）：审查者按两组四步复跑；`git worktree add` 或依赖解析不可用就记 `unavailable`＋owner，不在主检出改。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-10；FR-P3-003；AC-P23-003
- **输入**: 执行时 `git rev-parse HEAD`；`tests/contract/confirmation-authorization.test.mjs`；`tools/cli/stage-runtime.mjs:2951`；`runtime/interface/human-confirm.mjs:308`；`quality/evidence/converge/P3/P3-removal-probe.md`
- **文件 / 符号**: 不写仓内生产文件；用两个 `git worktree add --detach` 临时副本；符号：`approvedDecisions`、`invalidConfirmation`、`CONFIRMATION_REPLY_REQUIRED`；文件：`tests/contract/confirmation-authorization.test.mjs`
- **动作**: 开发范围＝两组四步实验与证据、两个一次性 probe 脚本；改到什么程度＝每组都有基线绿、删一行红且点名目标用例、坏输入原件、还原绿，生产文件状态前后相等
- **使用场景**: `p23-removal-reader`｜T001/T002 提交后复跑｜`tests/contract/confirmation-authorization.test.mjs`｜看到两组 red 与两份坏输入原件、还原后绿｜不改主检出
- **输出 / 失败**: 输出两组十件原件；失败＝删门后测试仍全绿、坏输入原件没有、生产文件状态变了
- **边界 / 禁止改动**: 主检出 `runtime/**`、`tools/cli/stage-runtime.mjs`、`core/task-close.mjs`、`tests/close/**`；理由＝实验只在副本，close 归 P11
- **依赖**: T001、T002
- **测试层级 / 技能**: 合同测试＋人读协议；主技能 `skills/backend-testing/SKILL.md`；测面＝`npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs`
- **场景 / 夹具或服务**: 正常＝副本删一行后 `Tests 1 failed | 4 passed (5)`；反向＝不删时 5 passed；清理＝`git worktree remove --force` 与 `git worktree prune`
- **RED/GREEN 门禁命令**: `bash -c "npx --no-install vitest run tests/contract/confirmation-authorization.test.mjs"`（在临时副本里跑；删门后目标断言必须红）
- **预期退出码**: RED nonzero（E1 删门后；E2 删门后）；GREEN 0（基线；还原后）
- **RED 目标失败**: ORACLE-P3-REMOVAL；E1 按符号 `approvedDecisions.has(normalizedDecision)` 删当前行后 `rejects negative decision forms before writing any grant while a real approval still succeeds` 必须失败；E2 按符号 `CONFIRMATION_REPLY_REQUIRED` 删当前行后 `rejects empty human replies and removed close/legacy confirmation inputs without manufacturing facts` 必须失败
- **GREEN 判定器**: ORACLE-P3-REMOVAL；还原后同一命令 5 passed、生产文件状态前后逐字相等；断言位置=人读协议＋判者角色 `p23-removal-reader`
- **证据**: `quality/evidence/build-code/P23/acceptance/AC-P23-003/removal/e1-baseline.txt`、`e1-removed.txt`、`e1-grant.json`、`e1-confirmation.json`、`e2-baseline.txt`、`e2-removed.txt`、`e2-confirmation.json`、`restored.txt`、`production-status.txt`、`replay.txt`
- **覆盖上限**: 只证授权白名单与确认答复检查两行；不证 close 消费门（那由 T002 的端到端三例覆盖）、不证所有门
- **停止 / 恢复**: 副本或依赖不可用记 `unavailable`＋owner＋恢复条件；接口/文档不可读记 `unavailable`＋owner 与下一动作，不在主检出改生产
- **完成**: 前置＝`git worktree list` 可读、生产文件状态为空；完成条件＝两组十件原件齐、red 名单与目标用例名逐字一致、还原绿、生产状态前后相等

## 这一 Phase 怎么验收？

### 验收 1：AC-P23-001 登记点名真实调用者且只登记测试会被拒

- **怎么验**：未参与实现与写卡的 `p23-acceptance-reader` 在 T001 交回后跑接线测试（命令见任务 1 的门禁命令），再打开 `docs/architecture/move-map.json` 两行，按 `runtime/task/task-handle.mjs:9-10` 与 `core/task-close.mjs:20` 对照。
- **测试数据从哪来**：`docs/architecture/move-map.json`、`runtime/task/task-handle.mjs`、`tools/cli/stage-runtime.mjs`、`core/task-close.mjs` 的真实字节。
- **怎样算通过**：命令退出 0，输出全部通过；`docs/architecture/move-map.json` 两行与真实代码对得上；测试里两个合成坏条目（只登记测试、路径存在但不 import）都返回拒绝；`package.json` 的 `scripts.check` 值包含该测试命令；若在干净树上真跑 `npm run check`，输出里应出现该测试（前置段红则记 `incomplete`＋owner，不冒充出现）；读者能说出 `git-authorize` 的直接 importer 是 `runtime/task/task-handle.mjs`、CLI 消费者是 `core/task-close.mjs`；下游 `p23-phase-reader` 用这份登记回答**两个机制**（`git-authorize`、`human-confirm`）的调用者并写进 `AC-P23-001/downstream.md`。
- **证据是哪一份**：`quality/evidence/build-code/P23/acceptance/AC-P23-001/green.txt`、`red.txt`、`move-map-after.json`、`npm-run-check.txt`、`downstream.md`。
- **谁判**：`p23-acceptance-reader`（未参与实现与写卡；判「这份证据能否证明 R10 的调用者登记被兑现」）。
- **什么条件停手**：测试绿但某个点名消费者不 import/spawn，停 T001 回原 writer；`move-map` 被其它包改动且字段冲突，停 T001 重读后再改；都不在验收里自签。
- **证明哪几条需求**：R10、AC-P23-001。
- **判据时点**：T001 交回后、T002 开工前。
- **现场来源**：本阶段任务 1 产生接线测试输出、登记新值与 `check` 一行。
- **下游角色**：`p23-phase-reader`｜独立上下文、只读登记与代码，不参与写卡｜用它回答两个机制的调用者并写 `AC-P23-001/downstream.md`。
- **真走一步**：`p23-stranger` 只拿本卡与 `docs/architecture/move-map.json`，说出首读符号 `recordGitAuthorization`、首改路径 `docs/architecture/move-map.json`、要跑的命令与期望、并在卡住的句子抄原文；原答落 `AC-P23-001/face-1/`。
- **回放钉 sha**：交付与回放各对 `docs/architecture/move-map.json`、`package.json`、`tests/contract/p3-gate-wiring.test.mjs` 逐文件 `shasum -a 256`，两批必须逐文件相等。

### 验收 2：AC-P23-002 三类越权在真实动作入口被拒且无副作用

- **怎么验**：`p23-acceptance-reader` 在 T002 交回后跑三类矩阵（命令见任务 2 的门禁命令），逐例打开 `core/task-close.mjs` 的返回/异常、六样快照与正对照输出。
- **测试数据从哪来**：`tests/contract/p3-boundary-negatives.test.mjs`；本地 git 仓库＋裸 remote＋task worktree 的夹具；`core/task-close.mjs` 的 prepare/confirm/authorize/execute 真实入口。
- **怎样算通过**：退出 0；三例的拒绝码分别落在 `IRREVERSIBLE_AUTHORIZATION_REQUIRED`、`CLOSE_PLAN_IDENTITY`、`SOURCE_HEAD_DRIFT`；每例拒绝前后目标 HEAD、worktree HEAD、任务材料（本次任务的 `spec.md` 与 `decision-log.md`，路径由夹具写出）sha256、计划+确认原件 sha256、`consumed-*.json` 数量、`facts.jsonl` 字节六项相等；快照必须晚于 setup；正对照 `status:"executed"` 且目标 HEAD 前移；下游 `p23-phase-reader` 用这三条拒绝说明用户会看到什么。
- **证据是哪一份**：`quality/evidence/build-code/P23/acceptance/AC-P23-002/matrix.txt` 与 `case-1/`、`case-1b/`、`case-2/`、`case-3/`、`operator.txt`、`positive/` 下的返回、快照与正对照。
- **谁判**：`p23-acceptance-reader`（未参与实现；判「三类是否各打在授予之后的真实越权维度、快照是否证明无副作用、正对照是否真动作」）。
- **什么条件停手**：某类退化成授予前，停 T002 回本卡修定义或改走授权组件层并记 `incomplete`＋owner；夹具前置不成立停 T002，不用改生产迁就；拒绝后出现 consumed 文件或 HEAD 变了立即停，回原 writer。
- **证明哪几条需求**：R11、AC-P23-002。
- **判据时点**：T002 交回后、T003 开工前。
- **现场来源**：本阶段任务 2 产生三类拒绝、六样快照与正对照。
- **下游角色**：`p23-phase-reader`｜独立上下文、只读矩阵与原件｜用它写出用户可见状态的三句话并落 `AC-P23-002/downstream.md`。
- **真走一步**：`p23-stranger` 只拿本卡与测试文件，说出三类各用哪条命令、首个断言是什么、卡在哪一句；原答落 `AC-P23-002/face-1/`。
- **回放钉 sha**：交付与回放各对 `tests/contract/p3-boundary-negatives.test.mjs` 算 `shasum -a 256`，两批相等。

### 验收 3：AC-P23-003 两次删门后坏输入推进且回归红

- **怎么验**：`p23-removal-reader` 在 T003 交回后按任务 3 的六步在**执行时 HEAD** 上重放两组，比较 red 名单、两份坏输入原件、还原绿与生产文件状态。
- **测试数据从哪来**：执行时 `git rev-parse HEAD`（开工就绪表已记录）；`tests/contract/confirmation-authorization.test.mjs`；`tools/cli/stage-runtime.mjs:2951`；`runtime/interface/human-confirm.mjs:308`。
- **怎样算通过**：基线 5 passed；E1 删门后 `Tests 1 failed | 4 passed (5)`，失败名逐字是 `rejects negative decision forms before writing any grant while a real approval still succeeds`，`e1-grant.json` 的 `confirmation_ref` 与 `e1-confirmation.json` 的路径逐字相等、`e1-confirmation.json` 的 `decision` 是被拒类标签；E2 删门后失败名逐字是 `rejects empty human replies and removed close/legacy confirmation inputs without manufacturing facts`，`e2-confirmation.json` 的 `reply` 为空；还原后 5 passed；生产文件 `git status --porcelain -- tools/cli/stage-runtime.mjs runtime core/task-close.mjs` 前后逐字相等。
- **证据是哪一份**：`quality/evidence/build-code/P23/acceptance/AC-P23-003/removal/` 下十件。
- **谁判**：`p23-removal-reader`（未参与实现与写卡；判「十件原件能否证明两次删门后坏输入推进、还原后回归绿」）。
- **什么条件停手**：`git worktree add` 或依赖解析不可用，记 `unavailable`＋owner `p23-removal-reader`＋恢复条件，不在主检出改代码；red 名单与目标用例名对不上就停 T003，不改测试降标准。
- **证明哪几条需求**：R10、AC-P23-003。
- **判据时点**：T003 交回后、Phase 收口前。
- **现场来源**：本阶段任务 3 产生两组 red/green、两份坏输入原件与生产状态。
- **下游角色**：`p23-phase-reader`｜独立上下文、只读十件原件｜用它确认「删掉调用会停」这句能复述并落 `AC-P23-003/downstream.md`。
- **真走一步**：`p23-stranger` 只拿本卡，说出先建副本还是先删行、先跑哪条命令、期望退出码、卡在哪一句；原答落 `AC-P23-003/face-1/`。
- **回放钉 sha**：交付与回放各对 `tests/contract/p3-gate-wiring.test.mjs`、`tests/contract/p3-boundary-negatives.test.mjs`、`docs/architecture/move-map.json` 算 `shasum -a 256`；删门副本按执行时 HEAD 取，不拿固定历史 commit 代替。

## 怎么验证？

- **机器面**：`npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs tests/contract/p3-boundary-negatives.test.mjs` 退出 0；删掉任一登记值或任一触发点符号，`p3-gate-wiring` 必红；每例做反向控制：把违规输入换成合法输入，该例不再命中拒绝码并走通动作；再换回违规，拒绝码必须回来。正对照必须真动作。
- **实验面**：任务 3 的两组四步在**执行时 HEAD** 的副本里重放，red 名单、坏输入原件、还原绿三件齐；不可用记 `unavailable`。
- **不能证明**：不证授权语义在所有 external scope 下都对；不证 close 的 36 红已修；不证 close 的六类动作逐个（只证 commit 段共用入口）；不证运行期所有触发点都必然执行。

## 下一消费者拿什么继续？

- **下游**：build-code 收口与主会话。收口拿到：三个任务的提交、`AC-P23-001/002/003` 的证据索引、两行登记与 `check` 的最终字节；主会话拿 `AC-P23-*` 与 `FR-P3-*` 并 spec、补 index 行（本卡不改 `phases/index.md`）。
- **传递格式**：`quality/evidence/build-code/P23/acceptance/index.json` 的 `requirements` 写 R10/R11，`intent_refs` 写本卡「本 Phase 服务哪些需求与意图」的行位。
- **未闭环**：外部对照不可用（owner＝执行者，最晚 spec 合并前补）；`decision-log.md` P3 段（owner＝主会话，最晚 index 合并前）；close 36 红（owner＝P11，最晚 P11 收口前）。

## 派发预算

- **开发**：1 个执行者（`p23-phase-runner`），T001→T002→T003 串行；T003 在 T001/T002 提交后开工，不与它们并行；同文件不同字段也算共享，`move-map`／`package.json` 只有 T001 一个写主。
- **审查**：Phase 收口一次独立审查（同源三样＋外源 bundle），不按任务加轮次；首卡回读与陌生人回放各一次，落 `AC-P23-00*/face-1/`。
- **测试**：独立测试 1 次，跑上面两条命令并在执行时 HEAD 的副本里重放任务 3；与审查互不代签。
- **七步流程**：`workflows/build-code/SKILL.md#phase-三角色与七步顺序`；三角色派发回执按 `quality/evidence/phase-dispatch/P23/` 收。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P23 门的强制与边界` 节的 `FR-P3-001…003` 与 Appendix A（续）的 `AC-P23-001…003`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `docs/architecture/move-map.json`；`package.json`；`tests/contract/p3-gate-wiring.test.mjs`；`tests/contract/p3-boundary-negatives.test.mjs`
- **依赖**: none
- **消费者**: build-code 执行者与独立验收读者；主会话合并 spec 与 index
- **gate_cmd**: `npx --no-install vitest run tests/contract/p3-gate-wiring.test.mjs tests/contract/p3-boundary-negatives.test.mjs`
- **oracle**: ORACLE-P3-WIRING；ORACLE-P3-BOUNDARY；ORACLE-P3-REMOVAL；断言位置=`tests/contract/p3-gate-wiring.test.mjs`、`tests/contract/p3-boundary-negatives.test.mjs`、人读协议＋`p23-removal-reader`
- **evidence_path**: planned: quality/evidence/build-code/P23/acceptance/index.json
- **STOP**: 登记条目与真实 import/spawn 对不上、三类某类退化成授予前、副本删门后测试仍全绿、主检出生产文件被改，四种任一出现就停对应任务，回原 writer 或记 `unavailable`＋owner，不降标准
- **覆盖 AC**: `AC-P23-001`、`AC-P23-002`、`AC-P23-003`
- **Done**: 前置（不作完成条件）＝两条 `vitest` 命令可跑、`git worktree list` 可读、生产文件状态为空；完成条件＝三条 AC 各有原件与独立判者、登记两行点名真实消费者且 `check` 会跑接线测试、三类在 close 真实入口各拒且六样快照相等、正对照真动作、两次删门 red 与坏输入原件与还原绿三件齐、需求反查无断链；语义未执行记 `incomplete` 并写判者、协议与证据落点

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P23-001**：pass（证据：`quality/evidence/build-code/P23/acceptance/AC-P23-001/verdict-tester-r3.md`）
- **AC-P23-002**：pass（证据：`quality/evidence/build-code/P23/acceptance/AC-P23-002/verdict-tester-r3.md`）
- **AC-P23-003**：pass（证据：`quality/evidence/build-code/P23/acceptance/AC-P23-003/verdict-tester-r3.md`）
