# Phase P2 — 授权与恢复（R-003）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 本卡只覆盖包 2；包 1 的四类事实与交接、包 3 的真实试点、包 4–7 的流程改造不在本卡写集。
> 本卡替换 2026-12-06T18:40 停止的旧方向草稿（205 行）；旧稿原文只读保存于 `quality/evidence/make-decision/P2/spec-maker-p2/00-old-draft-snapshot.md`，不作本卡判据。

**行号基准**：本卡行号以基线提交 `af4dd907` 的版本为准（可用 `git show af4dd907:<path>` 对照）；`skills/stage-close/SKILL.md`、`skills/spec-plan/templates/phase-template.md` 等共享文件若已有前写者（P1 或其它并行作者）的改动，开工前按节标题重新定位，不按行号硬切。

**证据根**：本卡中所有 `quality/...` 路径都相对任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206`，不在工作树内；`specs/...` 与 `runtime/...` 等相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206`。

本文件写给本 Phase 的实施者、独立测试者与陌生接续者。
读完要能指出：先改哪一个文件与符号、按哪条命令判、哪里会红、红后回哪里、谁先写谁接手、哪几件本任务不真做。

## 为什么现在做，依据是什么？

动作先做、授权后补，或只写「可以恢复」，会让错误版本、错误目标和破坏性数据变更失去最后保护。当前 `consume` 不比较授权创建时间与本次消费时间：本实例把 grant 的 `created_at` 调到 +1 小时后，真实入口仍接受并写出 1 个 consumed 件（`06-time-order-repro.json`）。同时，Phase 模板只有回滚五问，没有恢复五问；关闭方法在归档、删除与清理前也不读恢复答案。

- **结果**：晚于消费创建的授权在真实入口被拒、不写 consumed 件、拒绝发生在任何落盘之前；**动作已开始后才创建的授权也被拒**（消费件与关闭证据写明两个时刻）；持续授权、同一步骤幂等、严格原提交匹配保持原样。会改持久状态的 Phase 卡答出恢复五问；关闭方法在破坏性动作前读同一张卡，缺项只停该动作及其下游。
- **非目标**：不新建授权对象、恢复对象、账本或关闭系统；不改历史 grant 与 consumed 原件；不改历史 Phase 卡与关闭回执；不做真实第 5 层演练；不改 task-close 执行器；不把动作开始时间做成新账本（复用现有 capture 的 `started_at`）。
- **与其它 Phase 的区别**：本 Phase 只管动作前授权的时间序与恢复答案；四类事实与交接归 P1；真实流程试点归 P3；派发与流程删减归 P4–P7。
- **依据**：`decision-log.md:32`、`:120`、`:124-128`（R-003）；`quality/evidence/breakdown/2026-12-06-020-outline-skeleton.md:11,29`；`quality/evidence/research/2026-12-06-002-closeout-current-state.md` 4.3／4.4；原案 P30（`specs/archive/delivery-quality-reform-20261121/WorkflowHub-交付质量现状调研/模块优化/00-原则总纲.md:295`）与 P32（同文件 `:310-315`）；本卡规格增量草案 `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md#appendix-p2-1`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-003 | 授权先于动作，持久变更有恢复答案 | `decision-log.md:32` | 真实入口在动作前核对；晚于消费创建的新授权被拒且动作未开始；持续授权不逐动作重签；持久状态变更前五问有据，最高风险只在获准隔离环境演练 | 授权消费方｜消费授权前｜`runtime/interface/git-authorize.mjs` 的 grant 与当前 HEAD｜读到拒绝或合法 consumed 件｜不改历史 grant；Phase 作者与关闭者｜写卡或删除前｜模板五问块与关闭 §6／§7｜读到五问与演练原件｜不伪造演练 | T001、T002、T003、T004 的验收 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：`consume` 的时间序拒绝与三条回归保持；模板的恢复五问字段与触发判法；关闭方法的人工读回；两个合同测试文件与独立读者原答；本卡与规格增量草案。
- **非目标**：不新增对象；不追溯改历史；不把第 5 层演练做成每任务固定仪式；不加机器门到 task-close。
- **改动前**：`consume` 不比较创建与消费时间，临时反例错误放行；动作入口不把开始时间交给 consume，「动作先做、事后补授权」无法识别；模板没有恢复五问；关闭 §6／§7 不读卡。
- **改动后**：晚授权报 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`，无新 consumed 件，拒绝在任何落盘之前；相等放行、+1ms 拒绝、非法时间报 `AUTHORIZATION_RECORD_INVALID`；动作入口把本次动作的 `started_at` 交给 consume，授权创建晚于它时报 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 并在消费件／关闭证据写明；持久状态 Phase 五问齐，无持久变更写具名不适用；关闭前按动作找到卡并读五问，缺项停该动作及下游。
- **与相邻 Phase 的边界**：P1 在 `skills/stage-close/SKILL.md` 上先写 §1／§4；本 Phase 写 §2／§6／§7，开工前重读 P1 当前字节。P3 消费本包实际授权与恢复原件；P4 只读本包结论。
- **主要风险**：误拦合法持续授权；五问写成空话或逃逸门；关闭读回被误当机器门。若因它返工，替代走法是只改比较位置或作用域，保留幂等与持续授权用例。
- **下一步**：用户确认本卡后，由 run-phase 按 T001→T002→T003→T004 实施；T003 等 T002 的测试文件与 P1 的 stage-close 当前字节；T004 等 T001 的同一 `consume` 与 T003 的同一 `stage-close` 节。
- **动手前必读**：`runtime/interface/git-authorize.mjs:641-765`；`tests/contract/narrow-tool-git-authorize.test.mjs`；`skills/spec-plan/templates/phase-template.md:936-942`；`skills/stage-close/SKILL.md:29-46,123-170`；`vitest.config.mjs:20-66`（冻结测试排除与 `node:test` 约定）。
- **未决事实**：真实第 5 层演练未发生；真实 Git 动作在拒绝时未发生只能由调用序证明，本包记 `unverified`（owner＝P2 实施者）；关闭读回无机器强制（owner＝lead）。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `runtime/interface/git-authorize.mjs` | MODIFY | T001（`consume` 的 `:755` 后、`:756` 前加消费时刻比较） | T004（同一 `consume` 追加可选 `actionStartedAt` 比较；T004 开工前重读 T001 字节） | FR-AUTH-001、FR-AUTH-004 |
| `runtime/task/task-handle.mjs` | MODIFY | T004（`consumeGitAuthorization` 透传 `actionStartedAt`） | 无 | FR-AUTH-004 |
| `tests/contract/p2-authorization-time-order.test.mjs` | **NEW**（vitest） | T001（晚授权/相等/非法时间与三条回归的新用例；不改冻结的现有测试文件） | T004（同文件追加动作开始时间用例；T004 开工前重读 T001 字节） | AC-AUTH-001、AC-AUTH-004 |
| `skills/spec-plan/templates/phase-template.md` | MODIFY | T002（`:936-942` 风险段加五问字段） | 无 | FR-AUTH-002 |
| `tests/contract/p2-recovery-five.test.mjs` | **NEW**（vitest） | T002（建文件，`ORACLE-RECOVERY-FIVE`） | T003（同文件追加 `ORACLE-RECOVERY-CLOSE`；T003 开工前重读 T002 字节） | AC-AUTH-002、AC-AUTH-003 |
| `skills/stage-close/SKILL.md` | MODIFY | P1 先写 §1（`:10-28`）与 §4（`:57-114`）；T003 只写 §6（`:123-146`）与 §7（`:147-170`）；T004 写 §2（`:29-46` 动作入口）并在 §6／§7 各加一句动作开始时间（T003 先写，T004 开工前重读） | 无 | FR-AUTH-003、FR-AUTH-004；同文件不同节，按内核 R2 串行 |
| `tests/contract/narrow-tool-git-authorize.test.mjs` | **DO NOT TOUCH** | 冻结文件（文件头要求断言变更走 test change request＋独立审查）；本包不改，故不触发变更请求 | 无 | 新用例放独立文件；原 23 条作回归门 |
| `tests/contract/phase-author-first-card.test.mjs` | **DO NOT TOUCH** | 冻结文件；本包不改 | 无 | 避开其既有 3 条红与 vitest 排除 |
| `skills/stage-close/SKILL.md` §1／§4 | **DO NOT TOUCH by P2** | §1／§4 归 P1 | 无 | 同文件节级边界 |
| `core/task-close.mjs`、`tools/cli/task-close.mjs` | **DO NOT TOUCH** | 本包不加机器门 | 无 | 关闭读回是技能读者门 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 主会话持笔；本包增量交 `spec-delta.md` 串行并入 | 主会话 | R22 共享文件写主 |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **DO NOT TOUCH** | 本实例只交索引行草案 `09-index-row.md`；主会话合并 | 主会话 | R22 |
| 历史 grant、历史 consumed、历史 Phase 卡、历史关闭回执、`specs/archive/` | **DO NOT TOUCH** | 只读 | 无 | 不改历史原件 |

共享路径：`tests/contract/p2-recovery-five.test.mjs` 由 T002→T003 串行；`skills/stage-close/SKILL.md` 由 P1→P2 串行，P2 开工前重读、完工后核 §1／§4 无 hunk。

## 开工就绪表（五列，开工前真跑）

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/p2-readiness-git-root.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/p2-readiness-node.output` | 机器 | 计划负责人 |
| `test -f runtime/interface/git-authorize.mjs` | 0 | `quality/tests/p2-readiness-authorize-file.output` | 机器 | 计划负责人 |
| `test -f tests/contract/narrow-tool-git-authorize.test.mjs` | 0 | `quality/tests/p2-readiness-authorize-test.output` | 机器 | 计划负责人 |
| `npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs` | 0 | `quality/tests/p2-readiness-baseline-test.output` | 机器 | 计划负责人 |
| 人工核对：模板无「恢复五问」、关闭 §6／§7 不读卡、`spec.md` 无 FR-AUTH／AC-AUTH、冻结测试文件与 vitest 排除约定 | 与 2026-12-07T00:00 现状一致 | `quality/evidence/make-decision/P2/spec-maker-p2/02-intake.md` 的到达点表 | 人 | 包 2 实施者 |

本表五条机器命令在 2026-12-06T23:55–23:56 由写卡人真跑：git root 路径见 `p2-readiness-git-root.output`；Node `v24.14.0`；两个 `test -f` 退出 0；基线测试 `23 passed`、退出 0（`p2-readiness-baseline-test.output`）。人工项按 `02-intake.md` 在 00:00 核过。
数字前提：`spec.md` 的「无 P2 增量」以 2026-12-07T00:00 的 1029 行版本为准；`decision-log.md` 以 `shasum -a 256` 为 `fe6f45f22f1f82921f913e5346d1401168603aeca08e922809fc877079868962` 的字节版本为准（它是文件哈希，不是 Git 对象）；换版重跑同一命令，不沿用旧值。

## 首卡纵切

- **公开入口**：`consume()`（`runtime/interface/git-authorize.mjs:670` 导出）——经 `TaskHandle.consumeGitAuthorization`（`runtime/task/task-handle.mjs:118-119`）与 primitive CLI `node runtime/interface/git-authorize.mjs consume` 两条真实入口调用。
- **装配点**：T001 在 `consume` 的 `:755` `verifySelected();` 之后、`:756` `const publishWrite` 之前取一次 `consumedAt` 并比较；`:760` 构造 consumed JSON 时复用同一个 `consumedAt`。不要放在 `:758`（那是 `publishWrite` 三元回调的闭合），否则只落进回调体，且 `:760` 已先求值 `new Date()`，比较值与落盘值不同源。
- **调用者**：`skills/stage-close/SKILL.md:29-46`（§2）的动作前 record／consume 形状；`core/task-close.mjs:547-571` 的授权包装；合同测试与 CLI。
- **可见结果**：合法消费返回 consumed 回执（`operation`、`step_id`、`authorization_ref`、`consumed_at`，scoped 还带 `phase`／`branch`／`head`）；晚授权抛 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`；相等放行；非法时间抛 `AUTHORIZATION_RECORD_INVALID`。
- **失败信号**：把 grant 的 `created_at` 调到消费之后 → 非零、`quality/authorizations` 无新 consumed 件、grant 字节不变、`performWrite` 未调用；调用方按 §2 次序在拿到成功回执前不执行动作。

首读符号：`consume`；首改路径：`runtime/interface/git-authorize.mjs:755` 之后、`:756` 之前；判错动作：`npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs`。T002 的五问另从 `skills/spec-plan/templates/phase-template.md:936` 开始，不是本卡第一个写点。

## 回读契约

1. 这一 Phase 独立交付什么结果，谁先消费：时间序拒绝与三条回归、恢复五问字段与关闭读回；先由 P2 实施者消费，再由 P3 读取授权与恢复原件。
2. 第一处要读的文件与符号：`runtime/interface/git-authorize.mjs` 的 `consume`；第一处要改的路径：`:755` `verifySelected();` 之后、`:756` `const publishWrite` 之前插入比较，`:760` 复用同一个 `consumedAt`；T002 的五问从 `skills/spec-plan/templates/phase-template.md:936` 开始。
3. 目标测试在实现前为什么必须失败：新增 `ORACLE-AUTH-TIME-ORDER` 断言晚授权必须报拒绝码；当前实现接受，故非零；RED 必须是断言失败，不是导入/夹具失败。
4. 写集边界、共享路径的前后写者、越界时停在哪里：见「写集与文件归属」；`stage-close` 由 P1→P2 串行，P2 写 §2／§6／§7；越界停在 `git diff -U0 -- skills/stage-close/SKILL.md` 的 §1／§4 hunk。
5. 缺什么输入、谁补、恢复条件：真实第 5 层演练不做，记 `unverified`／`not_applicable`，owner＝实际动作所有者；关闭机器门不做，owner＝lead；`spec.md` 并入 owner＝主会话。
6. 回退时保留哪些无关工作和原始失败：旧 grant／旧 consumed／旧 Phase 卡／旧关闭回执保留；只 revert 本任务 hunk；原始失败与两路审查原件不覆盖。

## 任务卡

### T001 — 新消费分支的时间序拒绝与三条回归

本卡先把最危险的缺口补上：授权创建晚于消费时必须拒绝，且拒绝发生在任何落盘之前。先做它，因为五问与关闭读回都不依赖它，但它是 R-003 的第一句。

- **Source / FR / AC**：`R-003`；`FR-AUTH-001`；`AC-AUTH-001`
- **Files / symbols**：`runtime/interface/git-authorize.mjs` 的 `consume`（symbol: `consume`；插入点 `:755` `verifySelected();` 后、`:756` `const publishWrite` 前；`consumed_at` 写入 `:760`）；新建 `tests/contract/p2-authorization-time-order.test.mjs`（vitest，symbol: `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`；不改冻结的 `narrow-tool-git-authorize.test.mjs`）
- **Action**：在选定 grant、核完任务／分支／HEAD／外部 scope、`:755` `verifySelected();` 之后，在 `:756` `const publishWrite` 之前取一次 `consumedAt = new Date().toISOString()`；把 `grant.value.created_at` 与 `consumedAt` 都解析为有限毫秒（grant 非法时间已在 `records():610-613` 报 `AUTHORIZATION_RECORD_INVALID`，新分支不得绕过）；`createdAtMs > consumedAtMs` 抛 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`（带 grant 路径、两个时刻与「动作未开始」）；相等放行。合法消费把同一个 `consumedAt` 写入 `consumed_at`。retry 分支（`:728-741`）、持续授权跨 HEAD（`:143-160` 用例）、严格 HEAD（`:97-106` 用例）一律不改。
- **Inputs**：`git-authorize.mjs:670-765` 当前字节；`narrow-tool-git-authorize.test.mjs` 的 23 条用例与临时仓夹具（可复制最小夹具到新文件）；`06-time-order-repro.json` 与 `06-consumed-receipt-copy.json` 的基线反例。
- **Outputs / failure**：输出拒绝码、无 consumed 新件、grant 字节不变、`performWrite` 未调用；失败是晚授权仍成功、写出消费件、相等被拒、+1ms 放行、非法时间被放行、持续授权或幂等变红。
- **Boundary / DO NOT TOUCH**：不改 retry、不新增授权对象、不改历史 grant／consumed、不改 `core/task-close.mjs`；不改冻结的 `narrow-tool-git-authorize.test.mjs`（避免 test change request）与 `phase-author-first-card.test.mjs`。
- **测试变更请求**：不适用——本卡不修改任何带「冻结」头的测试文件；新用例放 `p2-authorization-time-order.test.mjs` 与 `p2-recovery-five.test.mjs`。若实施者选择改冻结文件，必须另补测试变更请求与独立审查原件，否则本卡拒绝该路径。
- **Dependency**：`none`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：正例＝grant 早于消费、相等、+1ms；反例＝grant 调到未来、`created_at` 改成 `not-a-date`；夹具＝在新文件里复制现有临时 Git 仓库最小夹具（`useGitRepo`／临时 task 目录），结束清理；相等与 +1ms 用可控时钟（`vi.setSystemTime` 或等价 `Date` stub），不用 sleep。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs`；回归门 `npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs`；定向复验 `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs -t "AUTHORIZATION_CREATED_AFTER_CONSUMPTION"`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先在新文件建用例（晚授权必须报码且无消费件）；在当前实现上跑，`ORACLE-AUTH-TIME-ORDER` 断言失败，退出非零；「no test files found」、导入错、夹具 setup 失败另记，不算 RED。原 23 条在旧文件上作回归门，不改其断言。
- **GREEN oracle**：ORACLE-AUTH-TIME-ORDER 晚授权报 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`、consumed 件数不变、grant 字节不变、`performWrite` 未调用；相等放行、+1ms 拒绝；非法 `created_at` 报 `AUTHORIZATION_RECORD_INVALID`；同一步骤重放返回原回执且不新写；build-code scoped 跨 HEAD 仍成功；无 phase 授权 HEAD 不符仍报 `AUTHORIZATION_HEAD_MISMATCH`；原 23 条全绿。
- **Evidence**：`quality/evidence/make-decision/P2/T001/red.output`、`green.output`、`regression-23.output`；基线反例 `06-time-order-repro.json`、`06-consumed-receipt-copy.json`；实施后由 run-phase 追加。
- **Coverage limit**：只证 primitive 入口与现有调用方；不证真实 Git 动作未发生（记 `unverified`），不证所有历史授权，不证 retry 伪造回执。
- **STOP / recovery**：误拦持续授权或幂等时停手，只修比较位置或作用域；保原失败，不改测试求绿；回退点＝单函数 hunk。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码；基线 23 条与 RED 反例可读。完成条件（只写效果）：晚授权被拒且无消费件、拒绝在落盘前；相等放行、+1ms 拒绝、非法时间报码；持续授权、同步骤幂等、严格 HEAD 仍绿；原 23 条全绿。

### T002 — 恢复五问进现有 Phase 模板

本卡把「可以恢复」变成可判的五问，并把触发条件与演练条件分开。

- **Source / FR / AC**：`R-003`；`FR-AUTH-002`；`AC-AUTH-002`
- **Files / symbols**：`skills/spec-plan/templates/phase-template.md`（风险段 `:936-942`，symbol: 持久状态恢复五问）；新建 `tests/contract/p2-recovery-five.test.mjs`（symbol: `ORACLE-RECOVERY-FIVE`）
- **Action**：在风险段追加一条「持久状态恢复五问」，五问逐字照原案 P32：`谁拥有写入`、`旧数据与引用怎样保持完整`、`失败信号是什么`、`如何恢复服务`、`怎样证实回到可用状态`。每问写做法与原件。**触发判法**：先列本 Phase 会写／删／迁移的持久对象；列出任一项即五问必答；列不出且确无持久状态变更才写「不适用」＋具体理由。**演练**：第 5 层（删除持久数据、外部通知、真实迁移）另要隔离演练，写获准范围、失败注入、恢复后从原入口读回已知结果；未演练写「未演练」＋owner＋恢复条件，且明确「未演练不等于可执行」。**分界**：回滚五问判撤回是否成功，恢复五问判动作前有无恢复答案，不得互替。
- **Inputs**：`phase-template.md:936-942` 当前字节；`00-原则总纲.md:310-315`；research 002 4.4；`decision-log.md:126-127`。
- **Outputs / failure**：输出五问字段、触发判法、演练三态、分界句与测试；失败是五问缺一或改名、非第 5 层持久写入写不适用、只写「可以恢复」、无原件却写「已演练」、用回滚答案填恢复五问。
- **Boundary / DO NOT TOUCH**：不改现有风险／回滚字段的判据；不新建恢复对象、账本或每任务演练；不改冻结测试文件。
- **Dependency**：`none`
- **Test tier / skill**：`contract` + 人读协议
- **Scenario / fixture or service**：样例 A（删数据，第 5 层，五问齐＋演练原件）合格；B（只写可以恢复）不合格；C（已演练无原件）不合格；D（改持久配置，非第 5 层，写不适用）不合格；D2（回滚答案填恢复五问）不合格；E（确无持久变更，不适用＋理由）合格。样例卡落 `quality/evidence/make-decision/P2/acceptance/AC-AUTH-002/samples/`，由 run-phase 派一次性子代理把模板与样例交给读者；读者不读本卡与证据目录。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs`；定向 `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-FIVE"`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先建 `ORACLE-RECOVERY-FIVE` 的断言（模板含五标签、触发判法、演练三态与分界句）；当前模板没有这些 token，断言失败，退出非零；文件不存在或导入错不算 RED。
- **GREEN oracle**：ORACLE-RECOVERY-FIVE 五标签逐字在场、触发判法在场、不适用边界在场、演练三态与「未演练不等于可执行」在场、回滚/恢复分界句在场；独立读者对 A／E 合格、B／C／D／D2 不合格。
- **Evidence**：`quality/evidence/make-decision/P2/T002/red.output`、`green.output`；读者原答 `quality/evidence/make-decision/P2/acceptance/AC-AUTH-002/`。
- **Coverage limit**：只证模板文字与读者可填；不证真实迁移演练，不证所有历史卡回溯补问。
- **STOP / recovery**：五问与现有字段冲突时停手，回模板 writer；若字段解析器把 bullet 当 Task 字段，改挂「回滚」行同段，判据不变。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码；样例与坏样例可读。完成条件（只写效果）：模板五问与分界句在场；读者能逐条填出并指原件；非第 5 层持久写入写不适用被判不合格；无演练原件写「已演练」被判不合格；测试绿。

### T003 — 关闭方法读同一张卡的五问

本卡把恢复答案接到真正执行归档、删除与清理的人；只做技能读回，不加机器门。

- **Source / FR / AC**：`R-003`；`FR-AUTH-003`；`AC-AUTH-003`
- **Files / symbols**：`skills/stage-close/SKILL.md` §6（`:123-146`）与 §7（`:147-170`），symbol: 持久状态恢复五问读回；`tests/contract/p2-recovery-five.test.mjs` 追加 `ORACLE-RECOVERY-CLOSE`
- **Action**：§6 在取得删除确认前加人工读回：按 close plan 的持久状态变更动作找到声明该对象的 Phase 卡（`phases/index.md` 各卡的五问块；多张全读；零张写 `unavailable`），五问齐且有原件才继续；第 5 层另读演练原件；缺项只停该动作及下游依赖（记 `blocked_by`），已完成 commit／PR／push 事实不改写，关闭证据写停止项、`blocked_by`、所读卡与理由；完全不含持久变更时写「不适用＋理由」。§7 删未知/私有/非 Git 字节时引用同一读回。五问正文只在模板一处，关闭只留指针。**不改 `core/task-close.mjs`／`tools/cli/task-close.mjs`，不声称 close-action JSON 会拒绝。**
- **Inputs**：T002 的模板当前字节；`stage-close:123-170` 当前字节；P1 在 `stage-close` 上的当前字节（开工前重读）。
- **Outputs / failure**：输出读回段、卡映射、`blocked_by` 与测试；失败是关闭不读、缺问仍归档／删除／通知、停全部或改写已完成事实、复制第二份五问、只有「已读」没有实际结果。
- **Boundary / DO NOT TOUCH**：不改 §1／§4（P1）；不改 task-close 执行器；不改历史关闭回执；不新建第二份五问或机器门。
- **Dependency**：`T002`（同一新测试文件；T002 先写）；`P1` 在 `stage-close` 上先写 §1／§4（写序事实，见「写集与文件归属」；P1 未落地前不开工）。**P1 落地的可核标记**：`skills/stage-close/SKILL.md` §1 出现 `FINAL_REPORT_FACTS_INCOMPLETE`，或 §4 出现 `Change Path:`／`Recovery:`（这三者都不在基线 `af4dd907` 的该文件里；基线已有的 `PR_DESCRIPTION_INCOMPLETE` 不作标记）。开工前 `grep`，一句都没有就记「P1 未落地」并停，不按行号猜。
- **Test tier / skill**：`contract` + 人读协议
- **Scenario / fixture or service**：受控 close 样例：卡缺「失败信号」→ 目标动作停、下游记 `blocked_by`、已完成 commit 事实不变；卡 D（改持久配置）缺「旧数据完整」→ 同样停；零张卡命中 → `unavailable` 并停；完全无持久变更 → 不适用＋理由；把读回句删除 → 测试红；关闭文件复制五标签 → 单一权威断言红。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-CLOSE"`；整文件 `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先加 `ORACLE-RECOVERY-CLOSE` 的断言（§6 含读回句、`blocked_by`、卡映射；关闭文件不重复五标签）；当前 §6 没有，断言失败，退出非零。
- **GREEN oracle**：ORACLE-RECOVERY-CLOSE 读回句、卡映射、`blocked_by`、不重复五标签在场；独立读者在受控样例上判「缺问 → 停目标动作与下游、已完成事实不变」与「完全无持久变更 → 不适用＋理由」；关闭文件复制五标签 → 红。
- **Evidence**：`quality/evidence/make-decision/P2/T003/red.output`、`green.output`；读者原答 `quality/evidence/make-decision/P2/acceptance/AC-AUTH-003/`。
- **Coverage limit**：只证技能文字与读者协议；不证 task-close 会自动拒绝，不证真实删除动作。
- **STOP / recovery**：与 P1 的 §1／§4 hunk 冲突时停手，回 P1 写主；保原失败，不改判据求绿。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码。完成条件（只写效果）：关闭方法按动作读同一张卡；缺项停该动作及下游并记 `blocked_by`；无持久变更写不适用＋理由；五问只在模板一处；读者能按样例说出停点与保留事实。

### T004 — 动作入口记开始时间，挡「动作先做、事后补授权」

本卡补 T001 挡不住的那条：授权在动作开始之后才创建。不改授权对象，只把现有动作 capture 的开始时间交给 consume。

- **Source / FR / AC**：`R-003`；`FR-AUTH-004`；`AC-AUTH-004`
- **Files / symbols**：`runtime/interface/git-authorize.mjs` 的 `consume`（symbol: `consume`，新增可选 `actionStartedAt` 比较）；`runtime/task/task-handle.mjs` 的 `consumeGitAuthorization`（symbol: `consumeGitAuthorization`，透传 `actionStartedAt`）；`skills/stage-close/SKILL.md` §2（`:29-46`）与 §6／§7（`:123-170`，symbol: 动作开始时间）；`tests/contract/p2-authorization-time-order.test.mjs`（追加 `AUTHORIZATION_CREATED_AFTER_ACTION_START` 用例）
- **Action**：① `consume` 增加可选 `actionStartedAt`（ISO 字符串，来自本次动作入口已记录的 capture `started_at`）：两个时刻先解析为有限毫秒；`grant.created_at > actionStartedAt` 时抛 `AUTHORIZATION_CREATED_AFTER_ACTION_START`，带 grant 路径、`created_at`、`action_started_at` 与「授权创建晚于动作开始」，**不写** consumed 件、不改 grant、不调用 `performWrite`；合法时把 `action_started_at` 写进 consumed JSON（只多一个字段，不新建对象）。② `TaskHandle.consumeGitAuthorization` 原样透传该参数。③ 动作入口（stage-close §2 的 commit/push/merge/archive/cleanup 与 §6／§7 的破坏性动作）在动作真正开始前把 `started_at` 写进**现有** capture 回执（`captureCommand` 已写 `started_at`，不新增字段）；若消费发生在动作开始之后，调 consume 时把该 capture 的 `started_at` 作为 `actionStartedAt` 传入；正常「先 consume 再动作」不传（没有动作开始时间可传，T001 已覆盖）。④ 被拒时把 code、grant 路径、`created_at`、`action_started_at` 写进现有关闭证据（stage-close 的关闭回执文件），不新建账本。⑤ 没有动作开始记录时明确写「无法判定动作先做」记 `unverified`，不猜时间、不把 T001 当 T004。
- **Inputs**：T001 后的 `consume` 当前字节；`runtime/task/task-handle.mjs:118-119`；`runtime/interface/run-command.mjs:272-312`（`captureCommand` 已写 `started_at`／`ended_at`）；`skills/stage-close/SKILL.md:29-46,123-170`；research 002 4.3 的 T03 历史对照（动作在授权前）。
- **Outputs / failure**：输出拒绝码、无 consumed 新件、grant 不变、consumed 合法时含 `action_started_at`、关闭证据有拒绝事实；失败是授权晚于动作开始仍成功、写消费件、合法消费缺 `action_started_at`、关闭证据不写、把无记录说成已判定。
- **Boundary / DO NOT TOUCH**：不新建授权对象、动作时间账本或 capture 新字段；不改 retry、持续授权、严格 HEAD；不改 `core/task-close.mjs`／`tools/cli/task-close.mjs`；不改冻结测试文件。
- **Dependency**：`T001`（同一 `consume` 与同一测试文件）；`T003`（同一 `stage-close` §6／§7，T003 先写）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：正例＝动作开始 T1 晚于 grant 创建 T0（合法，consumed 含 `action_started_at`）；反例＝动作开始 T0 早于 grant 创建 T2（拒绝、无消费件）；边界＝动作开始与 grant 创建相等（放行）；无 `actionStartedAt`＝只走 T001；夹具＝临时 Git 仓库＋临时 task 目录，`vi.setSystemTime` 控时。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs -t "AUTHORIZATION_CREATED_AFTER_ACTION_START"`；整文件 `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先加 `ORACLE-AUTH-ACTION-START` 断言：动作开始 T0、grant 创建 T2、consume 传 T0 必须报码且无 consumed；当前 `consume` 忽略未知参数并接受，断言失败，退出非零；导入/夹具错不算 RED。
- **GREEN oracle**：ORACLE-AUTH-ACTION-START 晚于动作开始的 grant 报 `AUTHORIZATION_CREATED_AFTER_ACTION_START`、无 consumed、grant 字节不变；动作开始晚于 grant 创建时成功且 consumed 含 `action_started_at`；相等放行；T001 的八例与原 23 条仍绿；关闭证据样例写出拒绝事实。
- **Evidence**：`quality/evidence/make-decision/P2/T004/red.output`、`green.output`；关闭证据样例 `quality/evidence/make-decision/P2/acceptance/AC-AUTH-004/rejection-receipt.md`。
- **Coverage limit**：只在动作开始时间已被现有 capture 记录时有效；没有记录的动作写 `unverified`；不证 task-close 机器回执，不证所有调用点都传了该参数。
- **STOP / recovery**：误拦合法消费时停手，只修传入条件（仅动作已开始时传）；保原失败，不改测试求绿；与 T003 的 §6／§7 hunk 冲突时回 T003 写主。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码。完成条件（只写效果）：动作先做、事后补授权的消费被拒且无消费件；合法消费的 consumed 含动作开始时间；关闭证据写明拒绝码与两个时刻；T001 与 23 条回归仍绿；无记录时写 `unverified`。

## 验收：每条 AC 四件

| AC | 状态 | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-AUTH-001 | pass | 晚授权被拒、无消费件、调用序下动作未开始：真实临时 Git 仓库上：① grant 早于或等于消费 → 成功并写 consumed；② 调到消费之后 → 报 `AUTHORIZATION_CREATED_AFTER_CONSUMPTION`，consumed 件数不变、grant 字节不变、`performWrite` 未调用；③ mock timers 相等放行、+1ms 拒绝；④ 非法 `created_at` → `AUTHORIZATION_RECORD_INVALID`；⑤ 同一步骤重放返回原回执；⑥ build-code scoped 跨 HEAD 仍成功；⑦ 无 phase HEAD 不符仍报 `AUTHORIZATION_HEAD_MISMATCH`；⑧ 原 23 条全绿。「动作未开始」由拒绝在落盘前＋调用序保证；真实动作未发生记 `unverified`（owner＝P2 实施者） | 晚授权仍成功；写新 consumed；拒绝在落盘后；非法时间放行；相等被拒或 +1ms 放行；持续授权被要求重签；重放变红；严格 HEAD 放宽；门禁红 | `created_at` +1 小时 → 当前接受并新增 1 件（`06-time-order-repro.json`）；实现后必须报码且件数不变；`not-a-date` → 必须报 `AUTHORIZATION_RECORD_INVALID`；相等写成 `>=` → 相等用例红 | `p2-authorization-time-order.test.mjs` 的 RED/GREEN；`narrow-tool-git-authorize.test.mjs` 的 23 passed 回归门；临时仓前后计数；`06-time-order-repro.json`；可控时钟两态输出 `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md` |
| AC-AUTH-002 | pass | 五问在卡上且可被独立读者试填：模板含五标签逐字（照 P32）、触发判法、不适用边界、演练三态与「未演练不等于可执行」、回滚/恢复分界句；A／E 合格、B／C／D／D2 不合格；`ORACLE-RECOVERY-FIVE` 绿 | 五问缺一或改名；非第 5 层持久写入写不适用；不适用为空；只写「可以恢复」；无原件写已演练；回滚答案冒恢复五问仍合格；测试红 | A 合格；B「可以恢复」不合格；C「已演练无原件」不合格；D 改持久配置写不适用不合格；D2 回滚答案填恢复五问不合格；E 无持久变更不适用合格 | 模板 grep 五标签与分界句；`npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-FIVE"` 输出；读者原答 `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md` |
| AC-AUTH-003 | pass | 关闭方法读同一张卡、缺则停该动作（人工读者门）：§6 含读回句、卡映射（多张全读、零张 unavailable）、五问齐才继续、第 5 层读演练原件、缺项停目标动作及下游并记 `blocked_by`、已完成事实不改写、关闭证据写停止项与所读卡；§7 引用同一读回；五问正文只在活技能模板一处；`ORACLE-RECOVERY-CLOSE` 绿；行为面由独立读者受控样例判 | 关闭不读；缺问仍归档／删除／通知；非第 5 层持久写入被当不适用；停全部或改写已完成事实；复制第二份五问；只有「已读」没有结果；测试红 | 卡缺「失败信号」→ 删库动作停、下游 `blocked_by`、已完成 commit 不变；卡 D 缺「旧数据完整」→ 同样停；零张卡命中 → unavailable 并停；无持久变更 → 不适用＋理由；删读回句 → 红；关闭复制五标签 → 红 | `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-CLOSE"` 输出；受控 close 样例读者原答；两文件 grep（活技能模板 1、关闭 0；spec/归档不计） `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md` |
| AC-AUTH-004 | pass | 动作先做、事后补授权被拒且留拒绝事实：真实临时仓＋临时 task：① 动作开始 T0、grant 创建 T2 > T0，`consume` 传 `actionStartedAt=T0` → 抛 `AUTHORIZATION_CREATED_AFTER_ACTION_START`，consumed 件数不变、grant 字节不变、`performWrite` 未调用；② 动作开始 T1 晚于 grant 创建 T0 → 成功且 consumed 含 `action_started_at`；③ 两个时刻相等 → 放行；④ 不传 `actionStartedAt` 时行为与 T001 一致；⑤ 关闭证据样例含拒绝码、grant 路径、`created_at`、`action_started_at`；⑥ T001 八例与原 23 条仍绿；`ORACLE-AUTH-ACTION-START` 绿 | 授权晚于动作开始仍成功；写新 consumed；合法消费缺 `action_started_at`；关闭证据不写；无动作记录却写已判定；T001 或 23 条回归红；门禁红 | 动作开始 T0、grant 创建 +1 小时、consume 传 T0 → 实现前被接受（当前忽略参数）；实现后必须报码且无消费件；把 T001 的 `consumedAt` 当动作开始时间传 → 应判 T004 不成立（两个检查不是一件事） | `p2-authorization-time-order.test.mjs` 的 RED/GREEN；临时仓前后计数；关闭证据样例 `acceptance/AC-AUTH-004/rejection-receipt.md` `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md` |

## 怎么验证？

用同一判定器判 RED 与 GREEN；`gate_cmd` 只证明命令能跑、结构能读，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 晚授权被拒且无消费件 | T001 | RED | `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs` 与 `nonzero` | ORACLE-AUTH-TIME-ORDER 与 `quality/evidence/make-decision/P2/T001/red.output` |
| 晚授权被拒且无消费件 | T001 | GREEN | 同一命令与 `0`；回归门 `npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs` 与 `0` | ORACLE-AUTH-TIME-ORDER 与 `quality/evidence/make-decision/P2/T001/green.output` |
| 五问在模板且可试填 | T002 | RED | `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs` 与 `nonzero` | ORACLE-RECOVERY-FIVE 与 `quality/evidence/make-decision/P2/T002/red.output` |
| 五问在模板且可试填 | T002 | GREEN | 同一命令与 `0` | ORACLE-RECOVERY-FIVE 与 `quality/evidence/make-decision/P2/T002/green.output` 与读者原答 |
| 关闭读回与停点 | T003 | RED | `npx --no-install vitest run tests/contract/p2-recovery-five.test.mjs -t "ORACLE-RECOVERY-CLOSE"` 与 `nonzero` | ORACLE-RECOVERY-CLOSE 与 `quality/evidence/make-decision/P2/T003/red.output` |
| 关闭读回与停点 | T003 | GREEN | 同一命令与 `0` | ORACLE-RECOVERY-CLOSE 与受控 close 读者原答 |

| 动作先做后补授权被拒 | T004 | RED | `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs -t "AUTHORIZATION_CREATED_AFTER_ACTION_START"` 与 `nonzero` | ORACLE-AUTH-ACTION-START 与 `quality/evidence/make-decision/P2/T004/red.output` |
| 动作先做后补授权被拒 | T004 | GREEN | 同一命令与 `0`；整文件 `npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs` 与 `0` | ORACLE-AUTH-ACTION-START 与 `quality/evidence/make-decision/P2/T004/green.output`、关闭证据样例 |
覆盖上限：只证 primitive 入口、模板文字、关闭文字与两次独立读者回读；不证真实 Git 动作未发生、不证真实第 5 层演练、不证 task-close 机器拒绝、不证所有历史授权与历史卡。
显式不覆盖：不证干净宿主、不证真实外部通知、不证真实迁移、不证 retry 伪造回执。
失败了怎么办：晚授权仍放行回 `git-authorize.mjs` writer；五问缺项回模板 writer；关闭读回冲突回 `stage-close` writer（先核 P1）；读者答不出回 T002／T003 补样例或指针；保原失败，不改判据求绿。

## 风险与回退

- **风险 1**：时间比较误伤合法持续授权。恢复＝比较只放新消费分支，retry 不动；先跑现有跨 HEAD 用例；回退点＝单函数 hunk。
- **风险 2**：系统时钟回拨导致合法消费被拒。恢复＝先取真实回拨读数再决定是否改比较窗；不预先放宽；回退点＝单函数 hunk。
- **风险 3**：五问变成空话或逃逸门。恢复＝只有完全无持久变更才可写不适用；触发判法要求先列持久对象；B／D／D2 三张坏样例必须判不合格；回退点＝模板单文件 revert。
- **风险 4**：关闭读回被误当机器门。恢复＝卡与验收明写「技能读者门，不改 task-close」；机器只判指针与单一权威；回退点＝`stage-close` 单文件 revert。
- **风险 5**：与 P1 的 `stage-close` §1／§4 冲突。恢复＝P1 先写；P2 写 §2／§6／§7；完工 `git diff -U0 -- skills/stage-close/SKILL.md` 核 §1／§4 无 hunk；回退点＝只撤 §2／§6／§7 hunk。
- **风险 6**：模板新增 bullet 与字段解析器冲突。恢复＝改挂「回滚」行同段，判据不变；回退点＝模板单文件 revert。
- **持久状态恢复五问（本 Phase 自身）**：**不适用**——本 Phase 只改仓库内文本与测试，不写、不删、不迁移任何持久状态对象；没有第 5 层动作，因此不演练、不填五问。理由与依据：本卡写集全部是 Git 跟踪的仓内文件。
- **风险 7（动作开始时间）**：动作入口没有记录 `started_at` 时 T004 无法判定；把 consume 时刻误当动作开始时间会变成 T001 的重复检查；动作已开始但 consume 在动作前调用时没有可传值。恢复＝只在 capture 已有 `started_at` 时传；无记录写 `unverified`；T004 与 T001 的用例分开断言，禁止互替。
- **风险 8（T004 误拦）**：把「动作开始」取在 record 之前，会让合法 grant 的创建时间晚于它而被拒。恢复＝动作开始只在动作真正开始处取；正常「先 consume 再动作」不传；用相等与先后两态用例锁住。
- **回滚**：每条任务独立提交；只撤本卡受影响 hunk，保留其它改动、原输入与失败原件；不可逆步骤不适用（只改仓内文本、测试与既有函数）；最小可撤单元＝T001／T002／T003 各一次提交；回滚须在下一 Phase 开工前完成并重跑该任务门禁；预演结论＝`unavailable`（本卡未真退，owner＝P2 实施者，恢复条件＝实施后首次回滚时补）。

## 下一消费者拿什么继续？

- **下游**：P3 读取本包实际授权与恢复原件，做整链验收；P4 只读本包判据。P1 在 `stage-close` 上先写，P2 实施前重读 P1 当前字节。
- 交回时间序拒绝、三条回归读数、五问模板与关闭读回、两次独立读者原答。
- 未完成项：真实第 5 层演练记 `unverified`／`not_applicable`（owner＝实际动作所有者）；真实 Git 动作未发生记 `unverified`（owner＝P2 实施者）；关闭机器门不做（owner＝lead）；`spec.md` 并入 owner＝主会话。

## 派发预算

- **各次派发做什么**：T001–T003 各一次实现；实施后派一次独立审查与一次独立测试；两条人读协议各派一个未参与写卡的读者。
- **哪一段与谁并行**：T001 与 T002 写集不相交，可并行；T003 依赖 T002 的同一测试文件与 P1 的同一 `stage-close`，串行。
- **超过预算写理由**：无。
- **审查轮次**：按内核 R1，一个周期一次；阻塞才加一次定向复验。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#appendix-p2-1`（并入后生效；并入前草案见 `quality/evidence/make-decision/P2/spec-maker-p2/spec-delta.md#appendix-p2-1`）
- **写入集**：`runtime/interface/git-authorize.mjs`、`runtime/task/task-handle.mjs`、`tests/contract/p2-authorization-time-order.test.mjs`、`skills/spec-plan/templates/phase-template.md`、`skills/stage-close/SKILL.md`、`tests/contract/p2-recovery-five.test.mjs`
- **依赖**：`P1`
- **消费者**：动作执行者与独立测试者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p2-authorization-time-order.test.mjs tests/contract/p2-recovery-five.test.mjs && npx --no-install vitest run tests/contract/narrow-tool-git-authorize.test.mjs`
- **oracle**：ORACLE-AUTH-TIME-ORDER
- **evidence_path**：`planned: quality/evidence/make-decision/P2/acceptance/index.json`
- **STOP**：晚授权仍成功、持续授权或幂等变红、五问缺一或伪造演练、关闭读回缺失仍归档时停对应路径，回本卡 writer；不改判据求绿。
- **覆盖 AC**：AC-AUTH-001、AC-AUTH-002、AC-AUTH-003、AC-AUTH-004
- **Done**：前置（不作完成条件）：五条就绪命令跑过并留退出码；四条门禁命令有真实 RED/GREEN 输出。完成条件（只写效果）：晚授权非零且无消费件、拒绝在落盘前；动作先做后补授权也被拒且留拒绝事实；相等/非法时间有读数；持续授权、同步骤幂等、严格 HEAD 仍绿；五问齐且读者可填；关闭方法读同一张卡、缺项停该动作及下游；真实第 5 层演练与真实 Git 动作记 `unverified`。
