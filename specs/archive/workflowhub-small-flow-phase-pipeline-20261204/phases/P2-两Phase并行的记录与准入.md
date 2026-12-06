# Phase P2 — 两 Phase 并行的记录分键与开工准入

本文件写给本 Phase 的实施者、独立判者与同时跑两个 Phase 的执行者。
读完要能指出：两份步证据各落哪一行、多 Phase 读侧凭什么拒绝猜、写集相交时凭什么拒绝开工。

## 为什么现在做，依据是什么？

> **「原卡」指什么（2026-12-05 终审后统一说明）**：本卡由重切前的多张 Phase 卡合并而成。
> 文中「原卡」一律指**重切前那一版编号的卡**，不是现在的 P1–P7。
> 每处已标注它对应的**本卡任务区间**，例如「P1 的 T001–T002」表示那部分内容现在落在这两个任务里。
> **旧卡号（如「原卡 13」）不再作为定位用**——要定位请用本卡的任务号。

本 Phase 只交一件事：两个 Phase 的记录各归各行、读侧不按行位置猜，写集相交又没声明先后的第二个 Phase 开不了工。

两个 Phase 同时开工时，今天会互相写进对方的行：步证据的槽位跨全部行扫，目标行却按「当前行」取；审查记录要不到本 Phase 的行就回落到当前行；读侧两处按行位置取 Phase。同一条裁决（U-009「写集不重叠就可以同时写」）还有另一面：重叠时谁先谁后必须能被拒绝。记录分对是准入成立的前提——准入拒绝的理由就是「两条记录会落进同一行」。

各原卡的问题陈述逐字保留（合并时不改写）：

> P2 的 T006–T008：两个 Phase 同时开工时，今天会互相写进对方的行。 步证据的槽位跨全部行扫，目标行却按「当前行」取； 审查记录要不到本 Phase 的行就回落到当前行； 读侧两处按行位置取 Phase。三处都不按 Phase 分键。
>
> P2 的 T009：写集相交没有任何机器判断。两个 Phase 同时开工、改同一批文件时， 谁先谁后全靠人记，冲突在合并时才暴露。 材料校验那一层被 2026-11-25 的裁决明确要求「写集只作推荐、不再校验」， 所以判定不能放回那里。
>

- **结果**：两个 Phase 各写一份步证据、各提交一次审查，记录各落自己那行；多 Phase 读侧只有显式给 `--phase` 才判；写集相交又没声明先后的第二个 Phase 开工被具名拒绝。
- **本包交付范围**：步证据与审查记录的按 Phase 分键、读侧游标口径、写集相交的成对拒绝。
- **各原卡结果**：各原卡的结果句逐条保留（本 Phase 合并后的结果写在上一条）
  - （P2 的 T006–T008）两个 Phase 各写一份步证据、各提交一次审查，记录各落在自己行；
    读侧在多条 build-code 行并存时，只有显式给 `--phase` 才判。
  - （P2 的 T009）写集相交、且两侧依赖链都没有先后时，第二个 Phase 的开工被具名拒绝；
    声明了先后就放行；写集不相交照旧放行；与 Phase 数量无关。
- **各原卡与其它 Phase 的区别**：各原卡对「与其它 Phase 的区别」的原文逐条保留
  - （P2 的 T006–T008）本卡只管「记录与读取」；
    写集相交的成对拒绝归 P2 的 T009。
  - （P2 的 T009）P2 的 T006–T008 的任务组（T006–T008） 管记录各归各行；本卡只管开工准入的那一道成对判定。
- **各原卡非目标**：各原卡的非目标逐条保留
  - （P2 的 T006–T008）不新增 Phase 数量门；不改写集「只作推荐」的裁决；
    不改 `terminal_assessment_ref` 的归属（它是 task 级事实）。
  - （P2 的 T009）不新增 Phase 数量门；不改写集字段的校验强度；
    不做「谁还在跑」的并发判断（没有按 Phase 的终态标记）。
- **为什么这些内容在一个 Phase**：
  - **这个包的交付范围**：写入分键、审查落行、读侧拒绝猜、开工准入是同一套「按 Phase 分键」的四个面。前三个决定记录落在哪里，第四个决定两个 Phase 能不能同时开；后者的拒绝理由正是前者的事实（`stage-runtime.mjs` 与记录分键共用同一份行定位）。
  - **这个包的验收范围**：AC-PAR-001 至 004 读同一份受控两 Phase 事实库的两行记录与读侧三个读数；AC-PAR-005 读同一份索引在相交与不相交两种声明下的准入结论。五条 AC 的判定对象是同一批记录与同一条准入判定，一次受控两 Phase 回放能把五条一起判。
  - **为什么能一次跑完就判成不成**：契约面四份测试加一次两 Phase 回放即可判完；失败时回修落在本 Phase 写集内（`tools/cli/stage-runtime.mjs`、`runtime/task/task-store.mjs`、`tools/cli/check-stage-steps.mjs`、`skills/run-phase/SKILL.md` 与四份契约测试），不牵动其它包的写集。
- **依据**：
  - P2 的 T006–T008（两Phase并行各归各行）：

    - 答复 U-005：「多个phase可以并行设计的同时，多个phase在条件允许的情况下
    并行开发，两者互不影响」。
    原件：
    `quality/evidence/decision-log-refs/talk/2026-12-04-002-design-decisions.md`
    - 答复 U-009：「写集不重叠就可以同时写」（同上一份原件）。
    - 决策日志 D-3：三处按 Phase 分键，成对拒绝另立。
  - P2 的 T009（写集相交成对拒绝）：

    - 答复 U-005：「多个phase在条件允许的情况下并行开发」。
    原件：
    `quality/evidence/decision-log-refs/talk/2026-12-04-002-design-decisions.md`
    - 答复 U-009：「写集不重叠就可以同时写」——反向就是相交不许同时写。
    - 决策日志 D-3：三处按 Phase 分键 + 写集相交成对拒绝。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包2-需求4 | 多个phase可以并行设计的同时，多个phase在条件允许的情况下并行开发，两者互不影响 | `decision-log.md#2` | 真正的并行是「设计流」与「开发流」重叠，且两个 Phase 写集不相交时可同时写 | 同时跑两个 Phase 的人｜第二个 Phase 开工那一刻｜`quality/evidence/build-code/`｜看到两份步证据各在自己的行、审查各挂自己那条｜不做什么：不替他决定哪两个 Phase 能并行 | T006 改写入与读回，T007 改审查落行，T008 改读侧与游标段；验收 1 至 4 各读一面 |
| 包2-需求4 | 多个phase可以并行设计的同时，多个phase在条件允许的情况下并行开发，两者互不影响 | `decision-log.md#2` | 真正的并行是「设计流」与「开发流」重叠，且两个 Phase 写集不相交时可同时写 | 排多 Phase 计划的人｜第二个写集相交的 Phase 开工时｜`phases/index.md`｜被具名拒绝并被告知把依赖写进索引与卡内｜不做什么：不替他决定哪两个 Phase 该串行 | T009 加判定，验收 5 回放拒绝与放行四条路径 |

本卡承接上表全部需求编号；每一行都对得上本卡的任务与验收小节，无漏源。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

P2 的 T006–T008（两Phase并行各归各行）：

本卡每处改动指到答复 U-005、U-009 或需求 4。指不到的机制不设计。
「按 Phase 分键」不是新机制，它把已经写在宪法 `:174` 的分键要求落到代码。

P2 的 T009（写集相交成对拒绝）：

本卡每处改动指到答复 U-005、U-009 或需求 4。
「相交要声明先后」不是新机制：它就是 `skills/spec-plan/SKILL.md` 的
「写集冲突只串行」那句话的机器形态。

### 二、删除测试（必答问句）

| 原卡 | 改动 | 指到的需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- | --- |
| P2 的 T006–T008 | 步证据按 Phase 选行、只在本行扫槽位 | 包2-需求4 | 删了，第二个 Phase 的证据写进第一个 Phase 的行，两份记录互相覆盖 | 保留 |
| P2 的 T006–T008 | 读侧按同一 Phase 取原始件 | 包2-需求4 | 删了，两 Phase 各写一份后检查器判「多个合格动态引用」，该步永远未留痕 | 保留 |
| P2 的 T006–T008 | 审查记录要不到的 Phase 行时具名拒绝 | 包2-需求4 | 删了，审查结论挂到别的 Phase 行；错误更隐蔽，不是更少 | 保留 |
| P2 的 T006–T008 | 读侧多 Phase 时不按行位置猜 | 包2-需求4 | 删了，读到的 Phase 由行序决定，真并行下随写入顺序抖动 | 保留 |
| P2 的 T006–T008 | `run-phase` 游标段改成与代码一致 | 包2-需求4 | 删了，读者按「后写会覆盖前写」判断，不会让两个 Phase 并行 | 保留 |
| P2 的 T009 | 开工准入点的成对写集判定 | 包2-需求4、U-009 | 删了，写集相交的两个 Phase 谁先谁后全靠人记，冲突到合并才暴露 | 保留 |
| P2 的 T009 | 拒绝文案点名交集路径与两处要改的位置 | 包2-需求4 | 删了，人只知道被拒，不知道该把依赖写在哪 | 保留 |
| P2 的 T009 | 传递祖先的先后判断 | 包2-需求4 | 删了，P1 与 P2 的 T006–T008 的任务组（T006–T008） 隔一层共写文件时被误拒，合法串行开不了工 | 保留 |
| P2 的 T009 | 新测试文件独立成文件 | 包2-需求4 | 删了，断言混进有既有红的文件，绿与红分不清 | 保留 |

### 三、派发前先做内部调研

P2 的 T006–T008（两Phase并行各归各行）：

- **已有什么**：`runtime/task/task-store.mjs` 的 `appendStepEvidence` 与
  `currentBuildCodePosition`；`tools/cli/check-stage-steps.mjs` 的 `originalsFor`；
  `tools/cli/stage-runtime.mjs` 的 `buildCodeRowForPhase`；P24 已落地的「一 Phase 一行」。
- **缺什么**：缺按 Phase 选行的写入；缺按 Phase 取原始件；缺拒绝猜的读侧；
  缺与代码一致的游标段陈述。
- **为什么不能复用**：`currentBuildCodePosition` 只回答「最后写的那一行」；
  要从**步证据的目标行选择**里删掉这个猜法（无 Phase 身份的写入仍保留它），
  读侧另用 `buildCodeRowPositionForPhase`。
- 宪法四条：F5 本卡不新增 gate；F8 只改选行口径，不新增模块；
  F10 收益是两个 Phase 能真并行；F11 控制面不增（新增一个导出函数，不加字段）。

P2 的 T009（写集相交成对拒绝）：

- **已有什么**：`tools/cli/stage-runtime.mjs:1651` 的
  `writeBuildCodePhaseProgressCursor` 是 Phase 开工的唯一写入口；
  `evaluateBuildCodeReadiness`（`:1451`）已经调用
  `validatePostPhaseContract` 并拿到 `phase_rows`；`phase_rows` 带 `id`、`write_set`、
  `dependency`。
- **缺什么**：缺成对比较；缺把比较结果变成具名拒绝；缺一个不依赖既有红文件的夹具。
- **为什么不能复用**：`runtime/stage/stage-content-contracts.mjs:1598` 的 `writeOwners`
  与 `:1607` 的 `serializedPair` 是死代码，且位于被裁决要求「不校验写集」的那一层，
  复活等于把判定放回被禁的位置。
- 宪法四条：F5 本卡只加一道已经写在计划方法里的判定，不加新 stage；
  F8 复用现成的 `phase_rows`，不新增解析器；F10 收益是冲突在开工前暴露；
  F11 控制面不增（不加字段、不加命令）。

### 四、明令禁止的形态

P2 的 T006–T008（两Phase并行各归各行）：

不新增持久化字段、不新增 stage、不新增 schema、不新增第二套进度对象。
不加「Phase 数量上限」这类数量门；不改写集字段的校验强度。

P2 的 T009（写集相交成对拒绝）：

不新增阶段、字段、schema、命令或第二份排期账本；
不在 `validatePostPhaseContract` 里加任何写集错误；
不做 Phase 数量上限；不按时间戳或终态猜「谁还在跑」。

### 五、本 Phase 的无源增量自查

| 原卡 | 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- | --- |
| P2 的 T006–T008 | `buildCodeRowPositionForPhase` 导出 | 包2-需求4 | 删了，写入与读侧各写一份选行口径，两处会走偏 | 保留 |
| P2 的 T006–T008 | 两个步证据具名错误 | 包2-需求4 | 删了，要不到行只能回落，错行无声 | 保留 |
| P2 的 T006–T008 | 审查记录具名拒绝 | 包2-需求4 | 删了，审查挂到别的 Phase 行 | 保留 |
| P2 的 T006–T008 | 读侧拒绝猜与缺口文案 | 包2-需求4 | 删了，读到的 Phase 由行序决定 | 保留 |
| P2 的 T006–T008 | 游标段现状句改正 | 包2-需求4 | 删了，读者仍以为后写覆盖前写 | 保留 |
| P2 的 T009 | `PHASE_WRITE_SET_OVERLAP` 具名拒绝 | 包2-需求4 | 删了，相交的两个 Phase 也能同时开工 | 保留 |
| P2 的 T009 | 传递祖先判断 | 包2-需求4 | 删了，合法串行被误拒 | 保留 |
| P2 的 T009 | 新测试文件与其夹具 | 包2-需求4 | 删了，判定没有反面读数 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：两个 Phase 各写一份步证据、各提交一次审查，记录各落自己那行；多 Phase 读侧只有显式给 `--phase` 才判；写集相交又没声明先后的第二个 Phase 开工被具名拒绝。
- **本包交付范围**：步证据与审查记录的按 Phase 分键、读侧游标口径、写集相交的成对拒绝。
- **非目标**：
  - （P2 的 T006–T008）不做写集相交的成对拒绝（P2 的 T009）；不改任务级终态评估的归属；
      不按 Phase 分测试根（记在覆盖上限）。
  - （P2 的 T009）不判断某个 Phase 是否已经做完；不检查实际 diff 是否超出写集；
      不改写集字段的必填性。
- **改动前**：
  - （P2 的 T006–T008）`:431` 跨全部行扫槽位、`:428` 目标行取当前行、`:445` 按别行下标写；
      `:2505` 审查记录回落当前行；`:1934` 与 `:3692` 按行位置取 Phase。
  - （P2 的 T009）`writeBuildCodePhaseProgressCursor` 只校验目标存在与开工就绪表，
      写集相交不产生任何反馈。
- **改动后**：
  - （P2 的 T006–T008）写入按 `dispatch.phase_id` 选行、只在本行扫槽位；
      审查要不到本 Phase 的行就具名拒绝；读侧按去重后的 Phase 集合判，多于一就报缺口。
  - （P2 的 T009）写游标之前先做成对比较；相交且两侧依赖链都没有先后就具名拒绝，
      文案点名交集路径与要改的两处。
- **与相邻 Phase 的边界**：
  - （P2 的 T006–T008）P2 的 T009 在开工准入点做成对拒绝，读本卡交回的选行口径；
      本卡不碰写集判定。
  - （P2 的 T009）本卡依赖 P2 的 T006–T008 的任务组（T006–T008）——两卡都写 `tools/cli/stage-runtime.mjs`，
      按本卡自己的成对判定，写集相交就必须声明先后；这是「后写者先读前写者字节」的
      输入依赖，不是编号相邻。本卡不碰记录的落行。
- **主要风险**：
  - （P2 的 T006–T008）`tests/contract/check-stage-steps.test.mjs` 被包 1 的 P1 与本卡共用。
      若因此返工，替代走法是本卡新增用例写成独立用例文件、不动既有文件；
      不选它的代价是多一份夹具代码，且读侧断言离被测入口更远。
  - （P2 的 T009）写集声明缺失时判定看不到交集。
      若因此返工，替代走法是让判定把「某侧未声明写集」也报成缺口；
      不选它的代价是撞 2026-11-25 裁决，见「代价、风险与未决」的未决 1。
- **下一步**：
  - （P2 的 T006–T008）P2 的 T009 拿本卡交回的选行口径与 Phase 集合判定做成对拒绝。
  - （P2 的 T009）包 3 与包 5 在并行场景里用这条判定排先后。
- **动手前必读**：
  - （P2 的 T006–T008）见「开始前读什么？」的表。
  - （P2 的 T009）见「开始前读什么？」的表。
- **未决事实**：
  - （P2 的 T006–T008）并行时 `git diff` 混进别 Phase 改动，审查证据被污染。
      影响：验收 1 只判两份证据各归各行，不判审查结论对准了哪次改动。处理：交包 3。
  - （P2 的 T009）`terminal_assessment_ref` 是 task 级事实，多 Phase 并行时收口评估
      只有一个落点。影响：本卡不据此判并发；处理：交收口设计者。

### 开工就绪表

> **就绪探针的语义变更（2026-12-05，需求 24）**：本节原来的 `git status --porcelain`
> 被 `git rev-parse --verify HEAD` 取代。**两者验的不是一回事**：
> 原句想验「工作区是否干净」，而只读白名单只允许 `git rev-parse`，验的是「仓库有 HEAD」。
> 所以本节**不再声称验工作区干净**；工作区是否干净由执行者在动手前自己用
> `git status --porcelain` **人读一次**（人读不进门禁，也不当通过条件）。
> 同理，原来放在就绪表里的 `npx vitest …` 与 `node tools/cli/…` 已移出：
> **跑测试是门禁（`gate_cmd`）的事，不是就绪探针的事。**

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/readiness-git.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/readiness-node.output` | 机器 | 计划负责人 |
| `git rev-parse --short HEAD` | 0 | `quality/tests/readiness-head-p3.output` | 机器 | 计划负责人 |
| 人工核对基线提交是否为 `ebff3624` | 与任务台账同值 | `quality/tests/readiness-baseline.md` | 人 | 计划负责人 |

本卡就绪表的证据位按本卡编号重写：`quality/` 指外置任务根下的 `quality/`，不是仓库根的 `quality/`（仓库根那份已归档到 `docs/archive/`）；每条证据文件名必须带本卡编号，即 `quality/tests/readiness-<项>-P2.output`；
入口最终收成的回执名以 `quality/tests/<日期>-<序号>-readiness-P2.json` 为准。
这个目录不占产品写集，由执行时创建；创建动作记进本卡证据目录。

三条机器命令的当次实读值：`git rev-parse --show-toplevel` 退 0 并打印认证 worktree 根；`node --version` 退 0 并打印 `v24.14.0`；`git rev-parse --verify HEAD` 退 0 并打印 `ebff3624dc97cc711cc3a9ceec581405436543fb`。本卡是「材料加代码」混合卡，本轮四条都**未存证**：`quality/tests/` 目录为空，证据文件还没产生；下一次开工先真跑一次并把退出码与首行输出落进证据位。

## 这一 Phase 给谁用，什么时候用？

> P2 的 T006–T008（两Phase并行各归各行）：
> 同时跑两个 Phase 的执行者｜第二个 Phase 开工时｜`quality/evidence/build-code/`｜
> 看到两份证据各在自己的行、读侧各读到一份｜不做什么：不决定哪两个 Phase 能并行
>
> P2 的 T009（写集相交成对拒绝）：
> 排多 Phase 计划的人｜第二个写集相交的 Phase 开工时｜`phases/index.md`｜
> 被具名拒绝并被告知把依赖写进索引与卡内｜不做什么：不决定哪两个 Phase 串行

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `runtime/task/task-store.mjs:390-453` | 改 `appendStepEvidence` 的选行与槽位扫描 | 动笔前 |
| `runtime/task/task-store.mjs:106-138` | 读现有兼容分支：无 Phase 身份的写入沿用当前行 | 动笔前 |
| `tools/cli/check-stage-steps.mjs:1919-1925` | 改 `originalsFor` 的行范围 | 动笔前 |
| `tools/cli/check-stage-steps.mjs:1930-1945` | 改 `currentPhase`，并在其后加缺口 | 动笔前 |
| `tools/cli/check-stage-steps.mjs:3689-3698` | 收口那处并入既有 `DISPATCH_PHASE_UNBOUND` | 动笔前 |
| `tools/cli/check-stage-steps.mjs:2196-2206` | 读「多个合格动态引用」这条歧义分支 | 动笔前 |
| `tools/cli/stage-runtime.mjs:2503-2510` | 改审查记录的行选择并加具名拒绝 | 动笔前 |
| `skills/run-phase/SKILL.md:366-374` | 改正游标段现状句与 `:374` 的「归 P24」句 | 动笔前 |
| `tests/contract/p9-step-evidence-provenance.test.mjs:24-95` | 读夹具与派发回执形状，新增双 Phase 夹具 | 动笔前 |
| `tests/contract/light-implementation-review.test.mjs:22-50` | 读夹具，给 `facts.jsonl` 补一条游标行 | 动笔前 |
| `quality/evidence/baseline-2026-12-04.md` | 读四条既有红与命令形态 | 开工前 |
| `spec.md#包-2-增量两-phase-同时写代码` | 读本包的四条 FR 与五条 AC | 开工前 |
| `tools/cli/stage-runtime.mjs:1651-1700` | 找写游标的唯一入口与它的前置校验 | 动笔前 |
| `tools/cli/stage-runtime.mjs:1451-1470` | 读 `evaluateBuildCodeReadiness` 的返回，取 `phase_rows` | 动笔前 |
| `runtime/stage/stage-content-contracts.mjs:1598-1607` | 读那对死代码，确认不复用它 | 动笔前 |
| `runtime/stage/stage-content-contracts.mjs:1657-1665` | 读写集「只作推荐」的裁决原文 | 动笔前 |
| `tests/contract/stage-progress-contract.test.mjs:96-171` | 参照受控夹具的合法开工就绪表形状 | 动笔前 |
| `tests/contract/post-build-plan-missing-index.test.mjs:437-447` | 确认共写同路径在材料校验里必须仍 `ok:true` | 动笔前 |
| `quality/evidence/baseline-2026-12-04.md` | 读既有红与命令形态 | 开工前 |
| `spec.md#包-2-增量两-phase-同时写代码` | 读 FR-PAR-003 与 AC-PAR-005 | 开工前 |

本表逐行取自各原卡的「开始前读什么？」，行序与原卡一致；所有路径是仓库相对路径，`quality/` 开头的指外置任务根。

## 每个文件由谁改，先做什么？

- **新增**：
  - （P2 的 T006–T008）`tests/contract/parallel-cursor-read.test.mjs`（读侧用例独立成文件，避免与包 1 的 P1、包 4 的 P3 共用同一份测试）。
  - （P2 的 T009）`tests/contract/phase-write-set-overlap.test.mjs`。
- **修改**：
  - （P2 的 T006–T008）下面七个路径，逐行一个，全部仓库相对路径。
  - （P2 的 T009）`tools/cli/stage-runtime.mjs`，逐行见下表。
- **禁止改动**：
  - - `runtime/stage/stage-content-contracts.mjs`：写集「只作推荐」的裁决在那里。
  - - `workflows/make-decision/` 全部：归包 1。
  - - `CONSTITUTION.md`：本任务任何一包都不改。
  - - `workflows/build-code/steps.json` 的 `observable_result` 首句：被既有断言锁死。
  - - `runtime/stage/stage-content-contracts.mjs`：写集「只作推荐」的裁决在那里，
  - 在里面加任何写集错误都会推翻它。
  - - `tests/contract/stage-progress-contract.test.mjs`：只作参照，不改。
  - - `workflows/make-decision/` 全部：归包 1。
  - - `CONSTITUTION.md`：本任务任何一包都不改。

逐文件责任：

| 路径 | 改什么 | 唯一 writer | 后续消费者 |
| --- | --- | --- | --- |
| `runtime/task/task-store.mjs` | 按 Phase 选行、只在本行扫槽位、新增选行导出与两个具名错误 | T006 | 读侧与 P2 的 T009 |
| `tools/cli/check-stage-steps.mjs` | `originalsFor` 按 Phase 取；`currentPhase` 与收口处拒绝猜 | T006 先写、T008 后写 | 材料检查与收口 |
| `tests/contract/p9-step-evidence-provenance.test.mjs` | 新增双 Phase 用例与两条反向用例 | T006 | 验收 1 的判者 |
| `tools/cli/stage-runtime.mjs` | 审查记录去掉回落，加具名拒绝 | T007 | P2 的 T009、审查入口 |
| `tests/contract/light-implementation-review.test.mjs` | 夹具补一条游标行，新增一条拒绝用例 | T007 | 验收 2 的判者 |
| `tests/contract/parallel-cursor-read.test.mjs` | 新增「两行且没给 `--phase`」用例（新建文件，不改别人的测试） | T008 | 验收 3 的判者 |
| `skills/run-phase/SKILL.md` | 游标段现状句、第 1 句现状分句与 `:374` 的「归 P24」句 | T008 | 跑 Phase 的人、验收 4 的读者 |
| `tools/cli/stage-runtime.mjs` | 就绪函数带回 `phase_rows`；写游标前加成对判定与具名拒绝 | T009 | 跑 Phase 开工的人、包 3、包 5 |
| `tests/contract/phase-write-set-overlap.test.mjs` | 四条路径的受控夹具与断言 | T009 | 验收 5 的判者 |

- **读集**（各原卡逐条保留）：
  - （P2 的 T006–T008）上表七个路径（含新建的那个测试文件），加 `spec.md`、
      `quality/evidence/baseline-2026-12-04.md`。
  - （P2 的 T009）上表两个路径，加 `spec.md`、`runtime/stage/stage-content-contracts.mjs`
      与 `tests/contract/stage-progress-contract.test.mjs`（只读，作夹具形状参照）。
- **定序写主**（各原卡逐条保留）：
  - （P2 的 T006–T008）T006 与 T008 都改 `tools/cli/check-stage-steps.mjs`，
      T006 先写、T008 后写并重读 T006 当前字节。
      T007 与 T006 写集不交，可同批开工。
      本卡与 P3（P3 的 T010–T011 的任务组）共享 `tools/cli/check-stage-steps.mjs` 一处：
      按索引拓朴层，本卡（P2）在层 0、P3 在层 1，本卡先写，P3 后写并重读本卡当前字节。
      测试不再共享：读侧用例写进本卡新建的 `tests/contract/parallel-cursor-read.test.mjs`，
      不改包 1 用过的 `check-stage-steps.test.mjs`。
  - （P2 的 T009）本卡与 P2 的 T006–T008 的任务组（T006–T008） 都改 `tools/cli/stage-runtime.mjs`，
      依赖列已声明 `P2 的 T006–T008 的任务组（T006–T008）`，所以按依赖顺序串行：P2 的 T006–T008 的任务组（T006–T008） 先写、本卡后写并重读 P2 的 T006–T008 的任务组（T006–T008） 当前字节。
      声明依赖是本卡成对判定要求的（写集相交要声明先后），不是编号相邻造依赖。
- **接口符号清单**（各原卡逐条保留）：
  - （P2 的 T006–T008）`appendStepEvidence`、`buildCodeRowPositionForPhase`、
      `originalsFor`、`currentPhase`、`buildCodeRow`、`phase_progress.phase_id`。
  - （P2 的 T009）`writeBuildCodePhaseProgressCursor`、
      `evaluateBuildCodeReadiness`、`phase_rows[].write_set`、
      `phase_rows[].dependency`。
- **合并责任**（各原卡逐条保留）：
  - （P2 的 T006–T008）三个任务各自提交；冲突回原写主，按当前字节重写。
  - （P2 的 T009）T009 独立提交；冲突回原写主，按当前字节重写。
- **progress_cursor**（各原卡逐条保留）：
  - （P2 的 T006–T008）只指向任务库 `facts.jsonl` 的 `phase_progress`。
  - （P2 的 T009）只指向任务库 `facts.jsonl` 的 `phase_progress`。

写集与依赖以本卡「机器字段」块为准；上面逐文件责任表里的路径并集就是本卡写入集，两者必须逐条一致。

## 每张任务卡怎么写？

本 Phase 的任务按开发与验收顺序编为 T006 至 T009，编号连续不跳号；每张卡是一个能独立开发并独立验收的增量，验收范围是本节末尾各条 AC 的子集。

### T006 步证据的写入与读回都按 Phase 分键

为什么做：槽位跨全部行扫、目标行取当前行，两个 Phase 同时写就会互相写进对方。
谁在什么时候用：同时跑两个 Phase 的执行者｜第二个 Phase 写下第一份步证据时｜
`quality/evidence/build-code/`｜两份证据各在自己的行｜不替他决定谁并行。
交付什么：写入按 Phase 选行、只在本行扫槽位；读侧按同一 Phase 取原始件；
历史单行无游标的数据仍照旧读。
不做什么：不改审查记录、不改游标读取、不改写集判定。
前置：读本卡「开始前读什么？」的两处源码与一份测试夹具。
怎么做：先在 `task-store.mjs` 加选行函数并改 `appendStepEvidence` 的选行与槽位范围，
再让 `check-stage-steps.mjs` 的 `originalsFor` 用它，最后补两条反向用例。
怎么验收：本卡验收 1；命令见卡末门禁字段，预期 RED 非零、GREEN 0。
证据：`quality/evidence/build-code/P2/T006/`；本轮未跑，先记计划路径。
下游（含何时停）：交回验收 1 的判者；既有单行用例变红即停手回本卡。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**: 答复 U-005「两者互不影响」、U-009「写集不重叠就可以同时写」；FR-PAR-001、FR-PAR-002；AC-PAR-001。保留「互不影响」的否定强度。
- **输入**: `runtime/task/task-store.mjs:390-453` 的现状实现；`tools/cli/check-stage-steps.mjs:1919-1925`；`tests/contract/p9-step-evidence-provenance.test.mjs` 的夹具与派发回执形状。产出者＝本卡实施者，时点＝改码前。
- **文件 / 符号**: 符号：`runtime/task/task-store.mjs` 的 `appendStepEvidence`（新增导出 `buildCodeRowPositionForPhase`）；`tests/contract/p9-step-evidence-provenance.test.mjs` 新增用例。第一处改动是 `appendStepEvidence` 里 `stageIndex` 的选法。
- **动作**: 开发范围＝一个写入函数、一份测试文件（读侧改动归 T008）。**先写用例并跑到 RED**（并发双 Phase 用例 + 两条反向用例；RED 时实现未改，失败来自目标断言，不是「找不到文件」或夹具失败），再改实现：先加 `buildCodeRowPositionForPhase(rows, phaseId)`：先找 `phase_progress.phase_id === phaseId` 的行；没有这样的行且整个 stage 只有一条无 `phase_progress` 的行时，退回那条（历史兼容）；其余返回 -1 并由调用方抛具名错误。再把 `appendStepEvidence` 的 `stageIndex` 改成用它（`dispatch?.phase_id` 为空时保持取当前行），槽位只在该行内扫，并在使用槽位下标前断言它没有越出本行数组。`originalsFor` 的读侧改动不在本卡，归 T008。
- **使用场景**: 同时跑两个 Phase 的执行者｜第二个 Phase 写下第一份步证据时｜`quality/evidence/build-code/`｜两份证据各在自己的行｜不替他决定哪两个 Phase 能并行
- **输出 / 失败**: 成功是两次写入各落自己行、返回 `inserted`；失败是 `STEP_EVIDENCE_PHASE_ROW_MISSING`（要不到本 Phase 的行）与 `STEP_EVIDENCE_PHASE_AMBIGUOUS`（同 Phase 命中多条），都在写盘前抛出，`facts.jsonl` 字节不变。既有 `EVIDENCE_SLOT_AMBIGUOUS` 与 `EVIDENCE_SLOT_CONFLICT` 语义不变。
- **边界 / 禁止改动**: `runtime/stage/stage-content-contracts.mjs`、`workflows/make-decision/`、`CONSTITUTION.md`、`workflows/build-code/steps.json` 的 `observable_result` 首句。
- **依赖**: 无，可立即开始。
- **测试层级 / 技能**: 契约面一处，即 `node --test` 形态的 `tests/contract/p9-step-evidence-provenance.test.mjs`；主测试技能 `skills/testing-system-blueprint/SKILL.md`。不测浏览器面，理由：无页面改动。
- **场景 / 夹具或服务**: 正常用例是两条 build-code 行各带自己的 `phase_progress`，两次写入各落自己行；**并发用例用 `Promise.all` 同时发出这两次写入**，断言两行都在且各只有自己那份（外部审查要求：只先后调用证明不了并发时不丢写）；反向用例是「要不到本 Phase 的行」（给 P4 的派发但只有本卡行）与「同 Phase 命中多条」；兼容用例是既有单行无游标夹具，必须保持原夹具不改。临时目录用 `createTrackedTempDir` 在同一进程创建、消费、`finally` 回收。
- **RED/GREEN 门禁命令**: `node --test tests/contract/p9-step-evidence-provenance.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-PAR-STEP-EVIDENCE；改动前「两条 build-code 行时，本卡的证据落在本卡行、P2 的 T009 的证据落在 P2 的 T009 行」这条断言必须失败——因为 `:428` 目标行取当前行、`:431` 槽位跨行扫，第二次写入会写进另一条行。
- **GREEN 判定器**: ORACLE-PAR-STEP-EVIDENCE；同一命令退出 0，且两条反向用例各读到 `STEP_EVIDENCE_PHASE_ROW_MISSING`、`STEP_EVIDENCE_PHASE_AMBIGUOUS`，既有单行用例仍全绿；断言位置=`tests/contract/p9-step-evidence-provenance.test.mjs`（新 describe；现在 `grep -c ORACLE-PAR-STEP-EVIDENCE` 得 0，由本卡同批写出，补不上时停在本卡 RED 之前，例外授权人＝本 Phase 独立审查者）
- **证据**: `quality/evidence/build-code/P2/T006/red.output` 与 `green.output`；本轮未跑，先记计划路径。
- **覆盖上限**: 只证 `facts.jsonl` 的行归属；不证两个 Phase 真并行跑完一整轮，也不证审查证据没有混入别 Phase 改动。
- **停止 / 恢复**: 既有单行用例任一变红即停手，先核兼容分支是否只在「单行且无 `phase_progress`」时生效；要得到本 Phase 的行时不得回落当前行。
- **完成**: 前置（不作完成条件）：门禁命令能跑、结构能读。完成条件（只写效果）：两 Phase 各写一份各归各行；两条反向用例各具名拒绝；单行无游标的既有用例仍绿；独立判者按验收 1 复读通过。

### T007 审查记录要不到本 Phase 的行就具名拒绝

为什么做：要不到本 Phase 的行时回落到当前行，审查结论挂到上一个 Phase 身上。
谁在什么时候用：提交 Phase 审查的人｜该 Phase 还没写过游标就提交审查时｜
`quality/reviews/`｜被具名拒绝并被告知先跑该 Phase 的开工｜不挂到别的行。
交付什么：去掉回落，新增 `REVIEW_PHASE_ROW_MISSING`；有本 Phase 行时仍按该行写。
不做什么：不改审查内容校验、不改回读条件、不改任务级终态评估。
前置：读 `stage-runtime.mjs:2503-2510` 的现状与 `light-implementation-review` 夹具。
怎么做：先把 `buildCodeRow` 的回落去掉，再在写行之前加具名拒绝，最后给夹具补一条游标行并加一条拒绝用例。
怎么验收：本卡验收 2；命令见卡末门禁字段。
证据：`quality/evidence/build-code/P2/T007/`；本轮未跑，先记计划路径。
下游（含何时停）：交回验收 2 的判者；既有 `status === 'available'` 断言被改动即停手。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**: 答复 U-005「互不影响」；FR-PAR-001；AC-PAR-002。保留「不落别行」这层否定。
- **输入**: `tools/cli/stage-runtime.mjs:2503-2510`；`tests/contract/light-implementation-review.test.mjs:22-50` 的夹具（`facts.jsonl` 现为空文件）；`tests/contract/light-implementation-review.test.mjs:199-210` 的既有断言。产出者＝本卡实施者，时点＝改码前。
- **文件 / 符号**: 符号：`tools/cli/stage-runtime.mjs` 的 `buildCodeRow` 与写行前的拒绝；`tests/contract/light-implementation-review.test.mjs` 的夹具与新增用例。
- **动作**: 开发范围＝一处行选择、两条用例（**不动共享 fixture**）。**先写用例并跑到 RED**（要不到的 Phase 那条必须先在现状下写出一条记录，才算真 RED），再改 `buildCodeRow`：`wantedPhase` 非空时只用 `buildCodeRowForPhase`，不再回落；紧接着在写行之前，`values.stage === "build-code"` 且 `wantedPhase !== null` 且 `old === null` 时抛 `REVIEW_PHASE_ROW_MISSING`，文案给出该 Phase 与「先跑该 Phase 的开工」这一步。再在需要游标的**用例体内**补一条最小合法 build-code 行（带 `phase_progress` 五键，
  且 `source:"review-record"`）：共享 `fixture()` 不许动，
  `light-implementation-review.test.mjs:163-164` 与 `:174-176` 两处冻结断言要求
  「facts 恰一行且 source=review-record」，改共享夹具会把它们弄红。最后加一条反向用例：给没有行的 P4 提交审查，断言具名拒绝且 `facts.jsonl` 字节未变。
- **使用场景**: 提交 Phase 审查的人｜该 Phase 还没写过游标就提交审查时｜`quality/reviews/`｜被具名拒绝并被告知先跑该 Phase 的开工｜不把审查挂到别的 Phase 行
- **输出 / 失败**: 成功是审查挂在本 Phase 行；失败是 `REVIEW_PHASE_ROW_MISSING` 在写盘前抛出，`facts.jsonl` 字节不变。
- **边界 / 禁止改动**: `runtime/stage/stage-content-contracts.mjs`、`workflows/make-decision/`、`CONSTITUTION.md`；不得改既有断言的期望值，只能补夹具。
- **依赖**: 无，可立即开始；与 T006 写集不交。
- **测试层级 / 技能**: 契约面一处，`npx vitest run tests/contract/light-implementation-review.test.mjs`（vitest 格式）；主测试技能 `skills/testing-system-blueprint/SKILL.md`。不测浏览器面，理由：无页面改动。
- **场景 / 夹具或服务**: 正常用例是有本 Phase 行时审查照旧可记录；反向用例是要不到本 Phase 的行时具名拒绝且字节不变；夹具沿用该文件既有临时目录与 `finally` 回收。
- **RED/GREEN 门禁命令**: `npx vitest run tests/contract/light-implementation-review.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-PAR-REVIEW-ROW；改动前「给没有 build-code 行的 P4 提交审查会被具名拒绝」这条断言必须失败——现状会回落到当前行并写出一条记录。
- **GREEN 判定器**: ORACLE-PAR-REVIEW-ROW；同一命令退出 0，且本卡那条 `status === 'available'` 仍成立、P4 那条得到 `REVIEW_PHASE_ROW_MISSING` 且字节未变；断言位置=`tests/contract/light-implementation-review.test.mjs`（新 describe；现在 `grep -c ORACLE-PAR-REVIEW-ROW` 得 0，由本卡同批写出，补不上时停在本卡 RED 之前，例外授权人＝本 Phase 独立审查者）
- **证据**: `quality/evidence/build-code/P2/T007/red.output` 与 `green.output`；本轮未跑，先记计划路径。
- **覆盖上限**: 只证审查记录的行归属；不证审查结论对准了哪次改动。
- **停止 / 恢复**: 既有断言被改动即停手，按测试变更请求补理由与旧证据；
  改动共享 `fixture()` 后 `:163-164`/`:174-176` 的「恰一行」断言变红也停手——
  正确做法是只在用例体内补行。
- **完成**: 前置（不作完成条件）：门禁命令能跑、结构能读。完成条件（只写效果）：P4 被告知先跑开工；本卡仍可记录；既有断言未改；独立判者按验收 2 复读通过。

### T008 读侧按 Phase 读，并把游标段陈述改成与代码一致

为什么做：读侧按行位置取 Phase，真并行下读到的 Phase 由行序决定；
`run-phase` 还写着「只读写一个对象」，读者据此不敢并行。
谁在什么时候用：跑多 Phase 任务的人｜检查器读证据或在收口读回执时｜
`phases/index.md`｜被要求显式给 `--phase`，或读到本 Phase 自己的记录｜不按时间戳猜。
交付什么：`currentPhase` 与收口两处按去重后的 Phase 集合判；游标段现状句改正。
不做什么：不改三句执行口径、不删宪法引用、不改行的存储方式。
前置：读 T006 交回的选行口径与 `stage-runtime.mjs:2343-2345` 的终态归属注释。
怎么做：先改 `currentPhase` 与收口处的取法，再改 `run-phase` 的现状句与第 1 句现状分句。
怎么验收：本卡验收 3 与验收 4；命令见卡末门禁字段。
证据：`quality/evidence/build-code/P2/T008/`；本轮未跑，先记计划路径。
下游（含何时停）：交回验收 3、4 的判者；把 `--phase` 变成可选或默认取第一行即停手。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T008
- **来源 / FR / AC**: 答复 U-005；FR-PAR-002、FR-PAR-004；AC-PAR-003、AC-PAR-004。保留「不按行位置猜」与「不当基线」两层限制。
- **输入**: T006 交回的 `buildCodeRowPositionForPhase` 与选行口径；`tools/cli/check-stage-steps.mjs:1930-1945`、`:3689-3698`、`:2196-2206`；`skills/run-phase/SKILL.md:366-371`；`runtime/task/task-store.mjs:126-138` 的分键事实。产出者＝T006，时点＝T006 交回后。
- **文件 / 符号**: 符号：`tools/cli/check-stage-steps.mjs` 的 `currentPhase` 与收口段；`skills/run-phase/SKILL.md` 的游标段；新建 `tests/contract/parallel-cursor-read.test.mjs` 承载读侧用例。
- **动作**: 开发范围＝读侧两处取法、`originalsFor` 的行范围、一段正文、一份新测试文件。**先建新文件写用例并跑到 RED**（RED 时实现未改；新文件不存在时 vitest 报「No test files found」属装置失败、不算 RED，所以用例必须先落盘），再把 `originalsFor` 改成只在本 Phase 的行里取（用 T006 的 `buildCodeRowPositionForPhase`，本 Phase 没有行时退回单条无 Phase 的行）。再改 `currentPhase`：去重后的 build-code Phase 集合恰一个才用，多于一个且没给 `--phase` 就 push 具名缺口「当前 Phase unavailable…」；再改收口段同形，猜不到时并入既有 `DISPATCH_PHASE_UNBOUND`。再改游标段：现状句改成「已按 phase 分键、按 phase_id 读」，第 1 句删掉「后写会覆盖前写」的现状描述，三句执行口径与宪法引用原样保留。最后加一条用例：两条 build-code 行、不给 `--phase` 时有缺口，给 `--phase=P2 的 T009` 时读到 P2 的 T009。
- **使用场景**: 跑多 Phase 任务的人｜检查器读证据或在收口读回执时｜`phases/index.md`｜被要求显式给 `--phase`，或读到本 Phase 自己的记录｜不按最新时间戳猜
- **输出 / 失败**: 成功是带 `--phase` 读到本 Phase、单 Phase 任务不给也能读；失败是多 Phase 且没给 `--phase` 时报具名缺口并退出非零，不返回任何一条行的结论。
- **边界 / 禁止改动**: 不改 `run-phase` 的第 2、3 句；不改 `currentBuildCodePosition` 的既有语义；不改 `runtime/stage/stage-content-contracts.mjs`。
- **依赖**: T006（同一份 `check-stage-steps.mjs` 与它交回的选行口径）。
- **测试层级 / 技能**: 契约面一处，`npx vitest run tests/contract/parallel-cursor-read.test.mjs`（vitest 格式的新文件）；方法面一处，由独立读者复读 `run-phase` 游标段。主测试技能 `skills/testing-system-blueprint/SKILL.md`。不测浏览器面，理由：无页面改动。
- **场景 / 夹具或服务**: 正常用例是带 `--phase=P2 的 T009` 读到 P2 的 T009；反向用例是两条行、不给 `--phase`，以及把两条行的写入时刻对调后重跑；夹具沿用该文件既有任务根与材料根构造，临时目录同进程回收。
- **RED/GREEN 门禁命令**: `npx vitest run tests/contract/parallel-cursor-read.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-PAR-CURSOR-READ；改动前「两条 build-code 行、不给 `--phase` 时报具名缺口」这条断言必须失败——现状会取最后一条行的 Phase 并当成当前 Phase。
- **GREEN 判定器**: ORACLE-PAR-CURSOR-READ；同一命令退出 0，且带 `--phase=P2 的 T009` 读到 P2 的 T009、单行任务不给 `--phase` 仍能读、两条行时刻对调后结论不变；断言位置=`tests/contract/parallel-cursor-read.test.mjs`（新 describe；现在 `grep -c ORACLE-PAR-CURSOR-READ` 得 0，由本卡同批写出，补不上时停在本卡 RED 之前，例外授权人＝本 Phase 独立审查者）
- **证据**: `quality/evidence/build-code/P2/T008/red.output` 与 `green.output`；读者原答另存 `quality/evidence/build-code/P2/acceptance/AC-PAR-004/doc-1`；本轮未跑，先记计划路径。
- **覆盖上限**: 只证读侧取法与一段陈述；不证两个 Phase 真并行跑完，也不证审查证据的干净程度。
- **停止 / 恢复**: 把 `--phase` 改成可选、或默认取第一行即停手；单 Phase 任务的既有读法变红也停手。
- **完成**: 前置（不作完成条件）：门禁命令能跑、结构能读。完成条件（只写效果）：多 Phase 不给 `--phase` 被具名拒绝；单 Phase 仍能读；读者读游标段答对三问；独立判者按验收 3、4 复读通过。

### T009 写游标前的成对写集判定

为什么做：写集相交现在没有任何反馈，两个 Phase 同时开工、改同一批文件，
冲突要到合并才暴露。
谁在什么时候用：排多 Phase 计划的人｜第二个写集相交的 Phase 开工时｜
`phases/index.md`｜被具名拒绝并被告知把依赖写进索引与卡内｜不替他决定谁串行。
交付什么：一道成对判定与具名拒绝；放行三条路径（声明了先后、写集不相交、单 Phase）。
不做什么：不加数量门，不在材料校验里加写集错误，不按时间戳猜并发。
前置：读本卡「开始前读什么？」的四处源码与一份参照夹具。
怎么做：先让就绪函数带回 `phase_rows`，再写成对判定并在写游标前调用，
最后用新测试文件覆盖四条路径。
怎么验收：本卡验收 5；命令见卡末门禁字段，预期 RED 非零、GREEN 0。
证据：`quality/evidence/build-code/P2/T009/`；本轮未跑，先记计划路径。
下游（含何时停）：交回验收 5 的判者；判定在材料校验里生效即停手。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T009
- **来源 / FR / AC**: 答复 U-005「在条件允许的情况下并行开发」、U-009「写集不重叠就可以同时写」；FR-PAR-003；AC-PAR-005。保留「不重叠才可以同时写」这层条件。
- **输入**: `tools/cli/stage-runtime.mjs:1651-1700` 与 `:1451-1470`；`runtime/stage/stage-content-contracts.mjs:1598-1607` 与 `:1657-1665`；`tests/contract/stage-progress-contract.test.mjs:96-171` 的夹具形状。产出者＝本卡实施者，时点＝改码前。
- **文件 / 符号**: 符号：`tools/cli/stage-runtime.mjs` 的 `writeBuildCodePhaseProgressCursor` 与 `evaluateBuildCodeReadiness` 的返回值；新增内部函数 `assertWriteSetDisjoint`；新增 `tests/contract/phase-write-set-overlap.test.mjs`。
- **动作**: 开发范围＝一个入口的前置判定加一份测试文件。先让 `evaluateBuildCodeReadiness` 的返回带上 `phase_rows`（它已经在内部拿到 `parsed.facts`，不重新解析）。再写 `assertWriteSetDisjoint({ phaseRows, targetPhaseId })`：取目标写集，对每个其它 Phase 求交集；交集非空，且两侧在依赖链上都没有先后（用 `phase_rows` 的 `dependency` 求传递可达，两个方向都试）时，抛 `PHASE_WRITE_SET_OVERLAP`，文案给出两侧 Phase、交集路径、以及要改的两处（`phases/index.md` 的依赖列与该卡的依赖字段）。最后在 `writeBuildCodePhaseProgressCursor` 写完就绪表、写游标之前调用它。
- **使用场景**: 排多 Phase 计划的人｜第二个写集相交的 Phase 开工时｜`phases/index.md`｜被具名拒绝并被告知把依赖写进索引与卡内｜不替他决定谁串行
- **输出 / 失败**: 成功是四条路径各得预期结论；失败是 `PHASE_WRITE_SET_OVERLAP` 在写盘前抛出，`facts.jsonl` 字节不变；某侧写集为空时不触发（记未决 1）。
- **边界 / 禁止改动**: `runtime/stage/stage-content-contracts.mjs`、`tests/contract/stage-progress-contract.test.mjs`、`workflows/make-decision/`、`CONSTITUTION.md`。
- **依赖**: P1/T001、P1/T002、T006、T007（同一份 `stage-runtime.mjs` 与 `check-stage-steps.mjs` 的前写者，开工前重读它们交回的当前字节）。
- **测试层级 / 技能**: 契约面一处，新文件 `tests/contract/phase-write-set-overlap.test.mjs`（vitest 格式，独立文件以免撞既有红）；主测试技能 `skills/testing-system-blueprint/SKILL.md`。不测浏览器面，理由：无页面改动。
- **场景 / 夹具或服务**: 正常用例是「相交 + 声明 P1→P1」放行、「不相交」放行、「单 Phase」不触发；反向用例是「相交且无依赖」被具名拒绝且字节不变、以及「P1→P1→P2 的 T006–T008 的任务组（T006–T008） 隔一层共写」不误拒；夹具用受控仓库加两到三张带合法开工就绪表的卡，临时目录同进程创建与回收。
- **RED/GREEN 门禁命令**: `npx vitest run tests/contract/phase-write-set-overlap.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0
- **RED 目标失败**: ORACLE-PAR-WRITE-SET-OVERLAP；改动前「写集相交且两侧依赖链都没有先后时，第二个 Phase 开工被拒」这条断言必须失败——现状会把游标写进去。
- **GREEN 判定器**: ORACLE-PAR-WRITE-SET-OVERLAP；同一命令退出 0，且四条放行路径各得预期结论、拒绝时 `facts.jsonl` 字节不变；断言位置=`tests/contract/phase-write-set-overlap.test.mjs`（本卡新建；现在 `grep -c ORACLE-PAR-WRITE-SET-OVERLAP` 得 0，由本卡同批写出，补不上时停在本卡 RED 之前，例外授权人＝本 Phase 独立审查者）
- **证据**: `quality/evidence/build-code/P2/T009/red.output` 与 `green.output`；本轮未跑，先记计划路径。
- **覆盖上限**: 只证开工准入那一刻的成对判定；不证两 Phase 实际改的字节有没有相交，
  也不证写集声明本身是否写全。
- **停止 / 恢复**: 判定在 `validatePostPhaseContract` 里生效即停手，先撤出材料校验层；
  写集不相交却被拒也停手，先核交集比较是否把不同路径当同一路径。
- **完成**: 前置（不作完成条件）：门禁命令能跑、结构能读。完成条件（只写效果）：相交且无依赖被具名拒绝；声明先后、不相交、单 Phase 三条放行；隔一层共写不误拒；独立判者按验收 5 复读通过。

## 这一 Phase 怎么验收？

本节主体是一次真实使用回放；命令只作辅助。

### 验收 1：AC-PAR-001 两 Phase 各写一份步证据，各归各行

- **怎么验**：未参与实现的独立判者 `p3-par-reader`，在 T006 交回后，
  用一份两 Phase 夹具（两条 build-code 行各带自己的 `phase_progress.phase_id`，
  两条派发回执各带自己的 `phase_id`）**用 `Promise.all` 同时发出两次写入**，
  再跑 `node --test tests/contract/p9-step-evidence-provenance.test.mjs` 与
  `npx vitest run tests/contract/parallel-cursor-read.test.mjs`。
- **测试数据从哪来**：仓库内真实测试文件 `tests/contract/p9-step-evidence-provenance.test.mjs`；
  夹具由该文件的临时目录构造，沿用 `finally` 回收。
- **怎样算通过**：两次写入都返回 `inserted`；两行都在、且本卡行只有本卡那份、
  P2 的 T009 行只有 P2 的 T009 那份（并发后不丢写）；检查器对该步读到的合格动态引用恰一份；
  两条命令退出 0 且输出非空。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-PAR-001/doc-1`，
  内含命令、退出码、两次写入的返回值与两行各自的证据条数。
- **谁判**：`p3-par-reader`，未参与本卡写作与实现；判这份证据能否证明两 Phase 的记录互不覆盖。
- **什么条件停手**：任一 Phase 的证据出现在对方行即停，回 T006 改选行；
  单行无游标的既有用例变红也停，先核兼容分支。修完只复测受影响那一条。
- **判据时点**：T006 交回之后、P2 的 T009 开工之前。
- **现场来源**：本阶段 T006 的门禁 Green 输出与两行原始 `facts.jsonl`。
- **下游角色**：另一子代理 `p3-par-reader`｜与实现者不同上下文｜读回写进同一证据目录。
- **真走一步**：陌生人 `p2-rowkey-stranger`｜没读过本卡与相关正文｜
  只给 `tests/contract/p9-step-evidence-provenance.test.mjs`、`runtime/task/task-store.mjs`｜
  首读 夹具里两处 `phase_progress.phase_id` 赋值｜首改 task-store 第 126 行 `inputPhase` 那行｜
  停在哪句「两条 build-code 行各带自己的 `phase_progress.phase_id`」——填 `P<n>` 这个 Phase 号本身（`P1`、`P2`），不是 T 号也不是阶段名；它必须等于 `phases/index.md` Execution Index 第一列那个值（2026-12-05 补齐：答案是 `runtime/task/task-store.mjs:67` 的 `/^P[1-9][0-9]*$/`；夹具写法见 `tests/contract/check-stage-steps.test.mjs:2798` 的 `phase_id: 'P1'` 与 `'P2'`，`task_id` 另占一键）｜
  产物落 `quality/evidence/build-code/P2/acceptance/AC-PAR-001/face-1/`
- **回放钉 sha**：判者对被读的那几份文件逐个算 `shasum -a 256` 并记进原件；交回件里同一批文件的 sha 必须逐文件相同，不拿 `git rev-parse HEAD` 代替。
- **证明哪几条需求**：包2-需求4；AC-PAR-001。
- **AC-PAR-001**：pass — `quality/evidence/build-code/P2/acceptance/AC-PAR-001/doc-1`

### 验收 2：AC-PAR-002 审查记录不落别行

- **怎么验**：同一位独立判者 `p3-par-reader`，在 T007 交回后跑
  `npx vitest run tests/contract/light-implementation-review.test.mjs`；
  再给没有 build-code 行的 P4 提交一次审查，给有行的本卡提交同一份审查。
- **测试数据从哪来**：仓库内真实测试文件 `tests/contract/light-implementation-review.test.mjs`；
  受控任务根由该文件夹具构造。
- **怎样算通过**：P4 那次得到 `REVIEW_PHASE_ROW_MISSING` 且 `facts.jsonl` 字节未变；
  本卡那次的 `review_result_ref` 出现在本卡行、不出现在别的行；命令退出 0 且输出非空。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-PAR-002/doc-1`，
  内含两次提交的返回值、拒绝文案与两行前后字节比对。
- **谁判**：`p3-par-reader`；判这份证据能否证明审查不挂错行。
- **什么条件停手**：P4 那次写出任何一行即停，回 T007；
  既有断言被改过也停，按测试变更请求补理由。
- **判据时点**：T007 交回之后、P2 的 T009 开工之前。
- **现场来源**：本阶段 T007 的门禁 Green 输出与拒绝文案原件。
- **下游角色**：另一子代理 `p3-par-reader`｜与实现者不同上下文｜原答落同一目录。
- **真走一步**：陌生人 `p2-reviewrow-stranger`｜没读过本卡与相关正文｜
  只给 `tests/contract/light-implementation-review.test.mjs`、`runtime/task/task-store.mjs`｜
  首读 `REVIEW_PHASE_ROW_MISSING` 判词处｜首改 抛该判词的那一支｜
  停在哪句「给没有 build-code 行的 P4 提交一次审查」——P4 指一张**还没写过 build-code 游标的卡**，不是本卡、也不是本卡的 T007；本卡这侧的行是 `facts.jsonl` 里 `stage=build-code` 且 `phase_progress.phase_id` 等于它的那条（2026-12-05 补齐：答案是「受控夹具里任意一个与既有行不重号的 Phase 号」，`tests/contract/light-implementation-review.test.mjs:125-131` 的 `light()` 只留 `P1` 一条行，所以 P4 就是给 `phase_id: 'P4'` 这条不存在的行发审查；判据是 `REVIEW_PHASE_ROW_MISSING` 在写盘前抛出——这个码由本卡 T007 新增、今天 `grep` 得 0，落点是 `tools/cli/stage-runtime.mjs:2505-2506` 的 `buildCodeRow` 与紧随其后的写行处）｜
  产物落 `quality/evidence/build-code/P2/acceptance/AC-PAR-002/face-1/`
- **回放钉 sha**：判者对被读的那几份文件逐个算 `shasum -a 256` 并记进原件；交回件里同一批文件的 sha 必须逐文件相同，不拿 `git rev-parse HEAD` 代替。
- **证明哪几条需求**：包2-需求4；AC-PAR-002。
- **AC-PAR-002**：pass — `quality/evidence/build-code/P2/acceptance/AC-PAR-002/doc-1`

### 验收 3：AC-PAR-003 游标读侧拒绝猜

- **怎么验**：独立判者 `p3-cursor-reader` 在 T008 交回后跑
  `npx vitest run tests/contract/parallel-cursor-read.test.mjs`，
  再用受控任务库各跑一次不带 `--phase` 与带 `--phase=P2 的 T009` 的检查器。
- **测试数据从哪来**：仓库内真实测试文件 `tests/contract/parallel-cursor-read.test.mjs`；
  受控任务根与材料根由该文件夹具构造。
- **怎样算通过**：不带 `--phase` 时输出具名缺口且退出非零；
  带 `--phase=P2 的 T009` 时读到 P2 的 T009；两条行的写入时刻对调后结论不变。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-PAR-003/doc-1`，
  内含两次命令输出、退出码与对调前后的对照。
- **谁判**：`p3-cursor-reader`；判这份证据能否证明读侧不再按行位置猜。
- **什么条件停手**：不带 `--phase` 仍读出某一条 Phase 即停，回 T008；
  单 Phase 任务变红也停，先核兼容。
- **判据时点**：T008 交回之后、P2 的 T009 开工之前。
- **现场来源**：本阶段 T008 的门禁 Green 输出。
- **下游角色**：另一子代理 `p3-cursor-reader`｜与实现者不同上下文｜输出落同一目录。
- **真走一步**：陌生人 `p2-cursor-stranger`｜没读过本卡与相关正文｜
  只给 `tools/cli/check-stage-steps.mjs`、`tests/contract/parallel-cursor-read.test.mjs`｜
  首读 `--phase` 的解析处｜首改 不带 `--phase` 时的默认分支｜
  停在哪句「不带 `--phase` 时输出具名缺口且退出非零」——缺口码是**两个字面，不是新造码**：读侧那处写「当前 Phase unavailable…」，收口那处写 `DISPATCH_PHASE_UNBOUND`（2026-12-05 补齐：答案是它们由本卡 T008 写出，不是今天已有的码——`grep -rn "当前 Phase unavailable" tools/ runtime/` 今天 0 命中；字面与所属分支由 `spec.md:775` 与 `phases/P2-…md:427` 的「push 具名缺口『当前 Phase unavailable…』」「并入既有 `DISPATCH_PHASE_UNBOUND`」定死；后者今天已存在，见 `tools/cli/check-stage-steps.mjs:3696`，退出非零在 `:3713`）｜
  产物落 `quality/evidence/build-code/P2/acceptance/AC-PAR-003/face-1/`
- **回放钉 sha**：判者对被读的那几份文件逐个算 `shasum -a 256` 并记进原件；交回件里同一批文件的 sha 必须逐文件相同，不拿 `git rev-parse HEAD` 代替。
- **证明哪几条需求**：包2-需求4；AC-PAR-003。
- **AC-PAR-003**：pass — `quality/evidence/build-code/P2/acceptance/AC-PAR-003/doc-1`

### 验收 4：AC-PAR-004 游标段陈述与代码一致

- **怎么验**：一位没写过这张卡、也没读过本包证据的读者 `p3-doc-reader`，
  只读 `skills/run-phase/SKILL.md` 的游标段，回答三件：一个 Phase 重写游标会不会
  覆盖另一个 Phase？并行时读侧按什么取？哪三句仍然有效？
- **测试数据从哪来**：仓库内真实文件 `skills/run-phase/SKILL.md`；
  对照事实取 `runtime/task/task-store.mjs:126-138`。
- **怎样算通过**：读者答出「按 phase 分键、重写只覆盖自己那条」「读侧要 `--phase`」
  「只记最近一次／收口读回执／不当基线三句仍在」；
  且这一段里读不到「仍只读写一个 phase_progress 对象」与「字段级分键归 P24 落地」。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-PAR-004/doc-1`，
  内含读者原答逐字与两处搜索读数。
- **谁判**：`p3-cursor-reader`；读者 `p3-doc-reader` 只提供原答，不给结论。
- **什么条件停手**：读者仍答「后写会覆盖前写」即停，回 T008；
  三句被删或宪法引用被改也停。
- **判据时点**：T008 交回之后、P2 的 T009 开工之前。
- **现场来源**：本阶段 T008 的正文改动与读者原答。
- **下游角色**：同父兄弟 `p3-doc-reader`｜与实现者分工不同｜原答落同一证据目录。
- **真走一步**：陌生人 `p2-cursordoc-stranger`｜没读过本卡与相关正文｜
  只给 `skills/run-phase/SKILL.md` 的游标节、`runtime/task/task-store.mjs` 第 126–138 行｜
  首读 该节三句的第 1 句「只记最近一次」｜首改 第 3 句「不得当基线」｜
  停在哪句「字段级分键归 P24 落地」——P24 没有可打开的指针，它读到这儿就停｜
  产物落 `quality/evidence/build-code/P2/acceptance/AC-PAR-004/face-1/`
- **回放钉 sha**：判者对被读的那几份文件逐个算 `shasum -a 256` 并记进原件；交回件里同一批文件的 sha 必须逐文件相同，不拿 `git rev-parse HEAD` 代替。
- **证明哪几条需求**：包2-需求4；AC-PAR-004。
- **AC-PAR-004**：pass — `quality/evidence/build-code/P2/acceptance/AC-PAR-004/doc-1`

### 验收 5：AC-PAR-005 写集相交且无先后即具名拒绝

- **怎么验**：未参与实现的独立判者 `p4-overlap-reader`，在 T009 交回后跑
  `npx vitest run tests/contract/phase-write-set-overlap.test.mjs`；
  再由没参与实现的执行者 `p4-plan-runner` 在受控任务库里走一遍：
  两个 Phase 写集相交、依赖都没声明，第二次开工被拒；给第二个补上依赖后重跑。
- **测试数据从哪来**：仓库内真实文件 `tests/contract/phase-write-set-overlap.test.mjs`；
  受控任务库与材料根由该文件构造，参照 `tests/contract/stage-progress-contract.test.mjs`
  的合法开工就绪表形状。
- **怎样算通过**：相交且无依赖那次得到 `PHASE_WRITE_SET_OVERLAP` 且 `facts.jsonl`
  字节未变；补上依赖后写入成功且两行各在自己的 Phase；写集不相交的两 Phase
  照旧各自写入；单 Phase 任务不触发；隔一层共写不误拒；命令退出 0 且输出非空。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-PAR-005/doc-1`，
  内含命令、退出码、四条路径的返回值与拒绝文案原件。
- **谁判**：`p4-overlap-reader`；`p4-plan-runner` 只执行，不给结论。
- **什么条件停手**：相交未声明也写进去即停，回 T009；不相交被拒也停；
  因 Phase 数量被拒也停。修完只复测受影响那一条。
- **判据时点**：T009 交回之后、本卡收口之前。
- **现场来源**：本阶段 T009 的门禁 Green 输出与受控任务库的 `facts.jsonl`。
- **下游角色**：另一子代理 `p4-overlap-reader`｜与实现者不同上下文｜
- **真走一步**：陌生人 `p2-overlap-stranger`｜没读过本卡与相关正文｜
  只给 `tests/contract/phase-write-set-overlap.test.mjs`、本卡写集那两行｜
  首读 夹具里两个 Phase 的写入集声明｜首改 抛 `PHASE_WRITE_SET_OVERLAP` 那一支｜
  停在哪句「两个 Phase 写集相交、依赖都没声明」——**按路径逐条比，不按目录归并**：把两个 Phase 声明的写集各自展开成反引号里的原样字符串，两条字符串完全相等才算相交；`a/x.mjs` 与 `a/y.mjs` 不算相交，`a/` 也不与 `a/x.mjs` 相交（2026-12-05 补齐：比较口径今天已有唯一实现，答案是 `runtime/stage/stage-content-contracts.mjs:650-651` 的 `inlinePaths` 只取反引号内的原始串、`:719-723` 的 `declared`/`changed` 两个 `Set` 直接按原串 `has`，全程没有目录前缀归并；T009 只是照这套口径新做「两个 Phase 之间」的成对比较，不另立归并规则；同一文件的**不同字段**也算共享见 `skills/unit-kernel/SKILL.md:36` 的 R2）｜
  产物落 `quality/evidence/build-code/P2/acceptance/AC-PAR-005/face-1/`
- **回放钉 sha**：判者对被读的那几份文件逐个算 `shasum -a 256` 并记进原件；交回件里同一批文件的 sha 必须逐文件相同，不拿 `git rev-parse HEAD` 代替。
  执行者 `p4-plan-runner` 与实现者分工不同｜产物落同一证据目录。
- **证明哪几条需求**：包2-需求4；AC-PAR-005。
- **AC-PAR-005**：pass — `quality/evidence/build-code/P2/acceptance/AC-PAR-005/doc-1`

> **设计期 `pointer-not-found` 是预期状态（2026-12-05）**：本节「怎么验」里的
> `npx vitest run tests/contract/<新文件>.test.mjs` 指向的是**本 Phase 的任务要新建的文件**，
> 设计阶段它还不存在，所以 `check-phase-acceptance` 会报 `pointer-not-found`。
> 按本任务的分态规则（见 `decision-log.md` 的「证据指针的分态规则」）：
> `evidence_path` 以 `planned:` 开头时，这类诊断**只记录、不改退出码**；
> 一旦本 Phase 开工（去掉 `planned:` 前缀），同一批指针必须全部变成真实存在的文件，否则按硬门判红。
>
>
> **「停在哪句」的写法（2026-12-05 补齐后口径）**：
> 每一条都写成「停在哪句「<原句>」——<答案>（2026-12-05 补齐：答案是 <具体值/路径/行号>）」，
> 答案从仓库里查出来，给路径或行号；空口说材料缺字面不算答案。
> 判者读这一条时，看的是那半句答案**能不能按给的路径打开**；打不开就是这条没过，
> 不再因为「这里缺一个字面」而停。
> 仍写成「需要本卡实施者当场定」的，必须是真决策：卡里写明判据与定了之后记进哪个文件。

## 怎么验证？

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 两 Phase 各写一份各归各行 | T006 | RED | `node --test tests/contract/p9-step-evidence-provenance.test.mjs` 与 `1` | ORACLE-PAR-STEP-EVIDENCE；证据待本轮产出 |
| 两 Phase 各写一份各归各行 | T006 | GREEN | 同一命令与 `0` | ORACLE-PAR-STEP-EVIDENCE；证据待本轮产出 |
| 审查不挂错行 | T007 | RED | `npx vitest run tests/contract/light-implementation-review.test.mjs` 与 `1` | ORACLE-PAR-REVIEW-ROW；证据待本轮产出 |
| 审查不挂错行 | T007 | GREEN | 同一命令与 `0` | ORACLE-PAR-REVIEW-ROW；证据待本轮产出 |
| 读侧不按行位置猜 | T008 | RED | `npx vitest run tests/contract/parallel-cursor-read.test.mjs` 与 `1` | ORACLE-PAR-CURSOR-READ；证据待本轮产出 |
| 读侧不按行位置猜 | T008 | GREEN | 同一命令与 `0` | ORACLE-PAR-CURSOR-READ；证据待本轮产出 |
| 相交且无先后即拒绝 | T009 | RED | `npx vitest run tests/contract/phase-write-set-overlap.test.mjs` 与 `1` | ORACLE-PAR-WRITE-SET-OVERLAP；证据待本轮产出 |
| 相交且无先后即拒绝 | T009 | GREEN | 同一命令与 `0` | ORACLE-PAR-WRITE-SET-OVERLAP；证据待本轮产出 |

- **覆盖上限**：
  - （P2 的 T006–T008）整份证据只证 `facts.jsonl` 的行归属与读侧取法；
      不证两个 Phase 真并行跑完一整轮，不证审查证据没有混入别 Phase 改动，
      也不证测试根按 Phase 分（`vitest.config.mjs:4-10` 走独占批次）。
  - （P2 的 T009）整份证据只证开工准入那一刻的判定；
      不证实际 diff 的相交，不证写集声明是否写全，不证并行执行期间的文件冲突。
- **显式不覆盖**：
  - （P2 的 T006–T008）不覆盖写集相交的成对拒绝（P2 的 T009）；不覆盖包 3 的证据形状；
      不覆盖包 1 的入口与路线。
  - （P2 的 T009）不覆盖记录落行（P2 的 T006–T008 的任务组（T006–T008））；不覆盖审查证据的干净程度（包 3）；
      不覆盖按 Phase 分测试根。
- **红测归因**：
  - （P2 的 T006–T008）`tests/contract/stage-progress-contract.test.mjs` 3 条、
      `tests/contract/make-decision-flows.test.mjs:222`、
      `tests/contract/phase-index-write-authority.test.mjs` 1 条、
      `p4-unit-roles.test.mjs:191` 是既有红，与本卡无关，读数里要单独标出。
  - （P2 的 T009）参照文件 `tests/contract/stage-progress-contract.test.mjs` 的 3 条
      既有红卡在开工就绪表，走不到游标写入（基线第三节）；本卡不碰它，
      所以新判定必须有独立夹具，读数里要单独标出这 3 条不属于本卡。
- **风险**：
  - （P2 的 T006–T008）包 4 的 P3 与本卡共用 `tools/cli/check-stage-steps.mjs`（不是测试文件）。
  - （P2 的 T009）某张卡没声明写集时判定看不到交集。
- **影响**：
  - （P2 的 T006–T008）共用文件被覆盖会把读侧改动冲掉。
  - （P2 的 T009）写集相交的两 Phase 仍可能同时开工。
- **缓解**：
  - （P2 的 T006–T008）索引点明先后写主（本卡 P2 在层 0 先写、P3 在层 1 后写）；
      P3 的依赖列已写 `P1、P2`，否则按 P2 的 T009 的成对判定它开不了工。
  - （P2 的 T009）拒绝文案点名两侧写集来源；缺口记未决 1，交主会话。
- **回滚**：
  - （P2 的 T006–T008）只撤本卡七个路径的 hunk，保留 P2 的 T009 与包 1 的改动；
      最小可撤单元是三处取法加一段正文，回滚须在三十分钟内完成含复跑；
      不可逆步骤不适用（只改仓库内文件，可逆）。
  - （P2 的 T009）只撤本卡两个路径的 hunk，保留 P2 的 T006–T008 的任务组（T006–T008） 与包 1 的改动；
      最小可撤单元是判定调用与它的函数，回滚须在二十分钟内完成含复跑；
      不可逆步骤不适用（只改仓库内文件，可逆）。
- **补救与交接**：
  - （P2 的 T006–T008）覆盖造成回退时由 `p3-par-reader` 定位并回原写主，
      截止为 P2 的 T009 收口前。
  - （P2 的 T009）误拒造成开工阻塞时由 `p4-overlap-reader` 定位并回 T009，
      截止为包 3 开工前。
- **触发条件**：
  - （P2 的 T006–T008）两 Phase 的记录仍互相覆盖，或多 Phase 不给 `--phase` 仍读到某一条。
  - （P2 的 T009）相交未声明仍开工，或不相交被拒。
- **预演失败**：
  - （P2 的 T006–T008）
    - 谁＝T006 实施者；何时＝改完选行未改槽位范围；看到什么＝两行都有两份证据。
    - 谁＝T007 实施者；何时＝删了回落未加拒绝；看到什么＝P4 那次写出一行新记录。
    - 谁＝`p3-cursor-reader`；何时＝验收 3 读回时；看到什么＝对调写入时刻后结论变了。
  - （P2 的 T009）
    - 谁＝T009 实施者；何时＝只在直接依赖上比较；看到什么＝P1 与 P2 的 T006–T008 的任务组（T006–T008） 隔一层共写被拒。
    - 谁＝T009 实施者；何时＝把判定写进材料校验；看到什么＝共写同路径的既有测试变红。
    - 谁＝`p4-plan-runner`；何时＝回放第二次开工；看到什么＝拒绝文案不点名交集路径。
- **本轮已知红（新标签尚未落地）**：
  - （P2 的 T006–T008）`node tools/cli/check-phase-acceptance.mjs
      --phase=phases/P2-两Phase并行的记录与准入.md` 退 2，读数是
      `ORACLE-PAR-STEP-EVIDENCE 在 tests/、tools/、runtime/ 全仓零命中`。
      原因：本卡是设计件，标签由 T006 与测试同批写出。
      恢复条件：T006 落地后同一命令退 0；若那时仍零命中，说明标签没写进测试，停手回 T006。
  - （P2 的 T009）`node tools/cli/check-phase-acceptance.mjs
      --phase=phases/P2-两Phase并行的记录与准入.md` 退 2，读数是
      `ORACLE-PAR-WRITE-SET-OVERLAP 在 tests/、tools/、runtime/ 全仓零命中`。
      原因：本卡是设计件，标签由 T009 与测试同批写出。
      恢复条件：T009 落地后同一命令退 0；若那时仍零命中，停手回 T009。
- **命令形态**：`p9` 是 `node:test`；`light-implementation-review` 与本卡新建的
  `parallel-cursor-read` 是 vitest 格式，用 `node --test` 跑会抛装置错误，不是测试失败。

## 下一消费者拿什么继续？

P2 的 T006–T008（两Phase并行各归各行）：

- **下游**：P2 的 T009 拿本卡的选行口径与「多 Phase 必须显式给 `--phase`」的读法，
  在开工准入点做成对拒绝；包 3 拿 `review_result_ref` 的行归属补证据形状。
  残余未闭环：并行时审查证据混入别 Phase 改动，owner 包 3。

P2 的 T009（写集相交成对拒绝）：

- **下游**：包 3 与包 5 在并行场景里用这条判定排先后；
  残余未闭环：写集未声明时的判定空洞，owner 主会话。

## 派发预算

- **各次派发做什么**：写卡一次；T006、T007、T008、T009 各派一个实施者；每条验收各派一个独立判者，需要读者回放或下游接受的另派读者。
- **哪一段与谁并行**：本卡内部写集互斥的任务可同批开工；写集相交的任务按各自「依赖」列串行，后写者开工前重读前写者当前字节。
- **超过预算写理由**：需要真实回放或下游接受的那几条验收多派一到两路，代价是受控环境里的一次真实执行；其余按纯材料验收派。
- **审查轮次**：按本卡与 `skills/wh-review/SKILL.md` 的任务级限制，一轮。
- **回读不属于派发预算**：按 `skills/phase-maker/SKILL.md` 的回读契约单列。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#实现设计（全局权威）`
- **写入集**: `runtime/task/task-store.mjs`、`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、`tests/contract/p9-step-evidence-provenance.test.mjs`、`tests/contract/light-implementation-review.test.mjs`、`tests/contract/parallel-cursor-read.test.mjs`、`tests/contract/phase-write-set-overlap.test.mjs`、`skills/run-phase/SKILL.md`
- **依赖**: none
- **消费者**: 同时跑两个 Phase 的执行者、排多 Phase 计划的人、包 5 的并行场景读者
- **gate_cmd**: `node --test tests/contract/p9-step-evidence-provenance.test.mjs && npx vitest run tests/contract/light-implementation-review.test.mjs && npx vitest run tests/contract/parallel-cursor-read.test.mjs && npx vitest run tests/contract/phase-write-set-overlap.test.mjs`
- **整卡门禁的红在哪（2026-12-05 终审后补）**：本卡门禁**改动前是红的，但不是目标红**。
  实测 `node --test p9-step-evidence-provenance.test.mjs` → 12 pass / 0 fail；
  `npx vitest run light-implementation-review.test.mjs` → 24 pass / 0 fail；
  `parallel-cursor-read.test.mjs` 与 `phase-write-set-overlap.test.mjs` → **`No test files found` / exit 1**。
  **后两个是本卡任务要新建的文件**，所以现在的红是**装置失败**，不是目标断言失败。
  **真 RED 由 T006 第一步提供**：先把两个新测试文件写出来（含「两 Phase 各归各行」
  「写集相交无先后即拒」的反向断言），跑到红，再改实现。
  **判者读法**：开工前看到 `No test files found`，那是文件还没建，不是本卡坏了。
- **oracle**: ORACLE-PAR-STEP-EVIDENCE、ORACLE-PAR-REVIEW-ROW、ORACLE-PAR-CURSOR-READ、ORACLE-PAR-CURSOR-DOC、ORACLE-PAR-WRITE-SET-OVERLAP；断言位置=人读协议：判者 `p2-parallel-judge` 逐条读本卡验收小节并给结论（设计阶段该标签全仓零命中，属预期；实施后改为 `测试文件:行`）
- **evidence_path**: `planned: quality/evidence/build-code/P2/acceptance/index.json`
- **STOP**: 两 Phase 的记录仍互相覆盖、多 Phase 不给 `--phase` 仍读到某一条、或写集相交未声明却仍能开工，即停手回原写主，按本卡「怎么验证？」的回滚与补救行处理。
- **覆盖 AC**: `AC-PAR-001`、`AC-PAR-002`、`AC-PAR-003`、`AC-PAR-004`、`AC-PAR-005`
- **Done**: 每条承接验收逐条写档位与证据指针，未判项不写通过。
  - AC-PAR-001 计划路径 `quality/evidence/build-code/P2/acceptance/AC-PAR-001/doc-1`，本轮未执行，记 `deferred`。
  - AC-PAR-002 计划路径 `quality/evidence/build-code/P2/acceptance/AC-PAR-002/doc-1`，本轮未执行，记 `deferred`。
  - AC-PAR-003 计划路径 `quality/evidence/build-code/P2/acceptance/AC-PAR-003/doc-1`，本轮未执行，记 `deferred`。
  - AC-PAR-004 计划路径 `quality/evidence/build-code/P2/acceptance/AC-PAR-004/doc-1`，本轮未执行，记 `deferred`。
  - AC-PAR-005 计划路径 `quality/evidence/build-code/P2/acceptance/AC-PAR-005/doc-1`，本轮未执行，记 `deferred`。
  前置（不作完成条件）：门禁命令可跑、结构可读。
  完成条件（只写效果）：独立判者读完五份证据能复述「两份记录各归各行」「多 Phase 要显式给 `--phase`」与「相交又没声明先后就开不了工」。
