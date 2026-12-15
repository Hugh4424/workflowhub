# Phase P33 — 让已交付的 skill-prune 保持可复跑的绿，并把 18 条判词的字节绑定如实标出来

读者：本 Phase 的执行者（run-phase）、独立审查与独立测试、以及 P20（用 skill-prune 改 30 份技能）的作者。
本卡只写本 Phase 的复跑与回读增量；R33–R35 的全局规格与 18 条 AC 在 `spec.md` 与 G1 证据区，本卡不复述。

> **2026-12-14 变更注记**：用户在本会话决定「交付物不要限制行数和大小」；R33 大小上限被取代，`c909a3e1` 删除 `ORACLE-PRUNE-SIZE` 与合同测试的两条大小断言。当前合同 9 tests / 8 pass / 0 fail / 1 skipped，当前工作树 `SKILL.md` 122 行/8,615 B。本卡 2026-12-13 的 T001–T003 叙述、12 例计数与 75 行/4,953 B 等读数按当时口径保留为历史；验收 1、2 的现行判据已改为 9 例与大小只作读数。决定与复算见 `quality/evidence/close-r33.md`。

> 编号说明：设计包名是 P13（上下文包 `quality/evidence/breakdown/package-context-pack.md:573-612` 的 `## P13` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P33**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，
> 文件末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`ORACLE-PRUNE-COLUMNS`、`ORACLE-PRUNE-COORD`（`ORACLE-PRUNE-SIZE` 已于 `c909a3e1` 删除）
  （`tests/contract/skill-prune-contract.test.mjs`）；`candidate_sha256`
  （`quality/evidence/build-code/G1/acceptance/AC-PRUNE-010/sha256.txt`）。
- 首改路径：`N/A — 本卡不改仓库`；第一处落盘是任务证据根
  `quality/evidence/converge/P13/acceptance/AC-P33-001/contract.out`（不是仓库文件）。
- 判错动作：用 `npx --no-install vitest run tests/contract/skill-prune-contract.test.mjs` 跑合同，
  得到 `No test suite found` 就判 skill-prune 坏了——错的是 runner，不是被审对象；
  应改用 `node --test`，当前看到 `tests 9 / pass 8 / fail 0 / skipped 1`（历史 12/11/0/1）才是绿。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P13/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 13），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R33–R35 三行，六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 9 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集（仓库 N/A）＋证据文件表＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 交 P20、主会话与收口 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导与读数原件在 `quality/evidence/converge/P13/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：P20 的作者只读本卡与证据根，能当场重跑 12 例合同、看到三个字节仍在上限内（2026-12-13 历史读数；现行为 9 例、大小只作读数），
  并说出哪几条 G1 判词只对旧字节有效；仓库字节一个也没变。
- **非目标**：不重写 skill-prune，不改 `skills/skill-prune/` 任何字节；不重跑 9 次盲测；
  不改 18 条 AC、不改 `spec.md`、不改 `phases/index.md`、不改 `decision-log.md`；
  不把合同接进 `npm run check`（那是另一个写入决定）。
- **与相邻 Phase 的区别**：P1（G1）已经交付 skill-prune 的重写与 18 条判词；
  P13 是它的回归锚，只复跑与引用。P20 在本卡之后用 skill-prune 改 30 份技能；
  P11 的三条恒红、P14 的宿主检查点、P15–P19 的规范与诊断都不在本卡。
- **依据**：
  - 包定义与设计指令：`package-context-pack.md:573-612`；R33–R35 意图 `display:409-443`。
  - G1 规格与 18 条 AC：`spec.md:28-44`、`:104-279`；G1 证据索引：`decision-log.md:109-116`。
  - lead 2026-12-13 两条裁定：AC-PRUNE-010 记 stale（owner＝主会话，恢复条件＝重跑 9 次才重绑）；
    AC-PRUNE-006 记 needs_human，不改 v6 措辞，建议收窄 AC 扫描。
  - 当前字节（HEAD `55dc65c1`，读数原件 `05-readiness.txt`）：
    `skills/skill-prune/SKILL.md` 75 行 / 4,953 B / `e5e16674…`；
    `references/inventory.md` 11 行 / 968 B / `c965e32b…`；
    `references/scorecard.md` 13 行 / 814 B / `b4a11b34…`。
  - 当前合同：`node --test tests/contract/skill-prune-contract.test.mjs` → 当前 9 例（历史 12 例），
    `pass 11 / fail 0 / skipped 1`，exit 0；同一文件用 `vitest` 跑 → `No test suite found`，exit 1。
  - 当前判词冲突：AC-PRUNE-010 绑 `93a0778a…`（79 行 / 4,265 B），与当前 `e5e16674…` 不等；
    AC-PRUNE-006 的禁用词扫描在当前 `skills/skill-prune/SKILL.md:33` 命中「恢复条件」，
    不在「明确不做」节（`:61-68`）。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。
本包不写 spec；「原句」取意图翻译行，用户原话见 `display:418`、`:430`、`:442`。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R33 | 「skill-prune 的正文要压到一页以内（≤80 行 / 5KB），四步走，能转成检查的先转检查，而不是再做一套流程控制面。R/E/J 三类判定要保留，E 类先红后绿再删。」（2026-12-14 用户改为「大小只作读数、不作替换门槛」，见 `quality/evidence/close-r33.md`） | `display:412`；包 `:585` | 一页能读完、四步能照做、能机械判的落检查；不是把字删小。 | `p33-replay-runner`｜P33 开工后｜当前 `skills/skill-prune/SKILL.md` 与合同测试｜看到 75 行/4,953 B 与 11 例真绿＋1 例未运行（历史）；现行为 122 行/8,615 B 与 9 例（8 绿＋1 skip）｜不改正文 | T001 |
| R34 | 「A/B/C 各跑三次，干净提交只差文本；预登记一条淘汰线；审计‘实际打开了哪些文件’；盲评去标识并用独立模型当裁判。要的是可复现的对照，不是‘我们试过了’。」 | `display:424`；包 `:586` | 9 次运行与判词要能回读；本包不重跑，只回读并标旧字节。 | `p33-ledger-author`｜P33 T001 后｜18 个 AC 目录与当前 sha｜看到 18 行状态与 stale 名单｜不改判词原件 | T002 |
| R35 | 「出口要固定成三样：8 列分数表、12 条核心清单、五件交付物；未测的保旧，复发的失败转成检查，别写成新散文。还要写清‘明确不做’的 5 条与 A1–A15 验收。」 | `display:436`；包 `:587` | 出口可读、未测保旧、复发失败有检查；本包把「未测／旧字节」如实标出来。 | `p33-p20-reader`｜P20 开工前｜复跑协议与 18 行台账｜看到命令、期望、stale 与禁区｜不改仓库 | T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡的四个产出物只从 R33／R34／R35 与包 P13 的成功句派生，逐条指得回：

- 复跑回执 → R33 的「一页正文＋检查承接」与包 `:580` 的「12 例 0 fail」。
- 三件字节读数 → R33 的「≤80 行 / 5KB」与包 `:580` 的「主文字节仍在 80 行 / 5,120 B 内」（2026-12-14 起只作读数，不再作上限判据）。
- 18 行判词台账 → R34 的「9 次运行的输入、实际打开清单与判词都能回读」＋ R35 的「未测保旧」；
  包 `:580` 的「18/18 判词仍可按 sha 回读」是它的起点，当前字节把这句话推翻，
  台账按事实分级。
- P20 协议 → 包 `:592` 的「外部材料只在 P20 的候选筛选里用」＋ `:611-612` 的「复跑读数随 Phase 交」。

指不到上述任一句的设计不写。本卡没有「为工具好跑而加」的字段、gate 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删复跑回执 → P20 拿不到「现在到底跑哪条命令、期望几个 pass」的当场读数，R33 的「可复跑」受损。
- 删三件字节读数 → 「≤80 行 / 5KB」只剩一句历史结论，读者无法在当前字节上重算，R33 受损（现行口径：大小只作读数）。
- 删 18 行台账 → AC-010 的旧 sha 与 AC-006 的字面红会被 P20 当成现行绿，R34／R35 的「回读／未测保旧」受损。
- 删 P20 协议 → 下一位只能从 P13 包读一句「12 例 0 fail」，仍会踩 `vitest` 假红，R33／R34 的可复跑受损。
- 删「不改仓库」这句边界 → 执行者可能顺手改 v6 或 AC，违反 lead 的 A 收口与包 `:607`，R33–R35 的旧判词会被覆盖，受损。

### 三、派发前先做内部调研（完整推导在 `03-converge.md` §一，此处只留判词）

- **本来就有**：12 例合同测试（3 条无条件正向＋1 条候选目录条件用例＋8 条负向控制）、三件字节、18 个 AC 目录、G1 关闭表。
- **缺什么**：复跑协议、18 条判词的当前字节状态、AC-006 的可重复扫描、P20 接手件。
- **没接线**：合同测试是孤儿——`package.json` 的 `check` 不跑它，`vitest.config.mjs` 的
  `exclude` 也没有它；`npx vitest run <该文件>`（`npm run test:contract` 用的同一 runner）会把它当空套件报错（`05-readiness.txt` 第 7 条）。
  P1 卡 `:144` 写的消费方 `npm run check` 已过期。
- **用错**：`vitest` 跑该合同假红；「判词能打开」当「判词还有效」；把 11 例真绿＋1 例未运行当 18 条全绿；
  把 skip 当 fail。
- **为什么不能只跑一条命令**：只跑 `node --test` 只能证明 11 例真绿＋1 例未运行，证明不了 18 条判词的字节绑定；
  只读 18 条判词又证明不了当前行为；两件必须同批。

### 四、明令禁止的形态

- 不新增测试、脚本、gate、schema 或第二套进度账本；本卡只写证据文件。
- 不改 `skills/skill-prune/**`、`tests/**`、`specs/**`、`phases/index.md`、`spec.md`、`decision-log.md`、
  `vitest.config.mjs`、`package.json`。
- 不重跑 9 次盲测、不重绑旧 sha、不修 AC-006；三项分别留给 lead 与主会话。
- 不把 `vitest` 假红写成 skill-prune 失败；不把 skip 写成 fail。
- 不把「18 行台账」写成「18/18 当前字节全绿」；stale 与 needs_human 必须留在台账里。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `acceptance/AC-P33-001/contract.out`＋`index.json` | R33、R34、R35（`display:412-442`） | 删掉则 12 例复跑无原件，R33 受损 | 保留 |
| `acceptance/AC-P33-002/bytes.txt` | R33（`display:412`） | 删掉则字节读数与旧上限无当前原件，R33 受损（2026-12-14 起上限改为只作读数） | 保留 |
| `ledger/18-verdicts.md`＋`ledger/recompute.txt` | R34、R35（`display:424-442`） | 删掉则 AC-010／AC-006 的旧字节问题被藏，R34／R35 受损 | 保留 |
| `replay-protocol.md` | R33–R35；包 `:611-612` | 删掉则 P20 无手动入口，R33 的可复跑受损 | 保留 |
| `acceptance/AC-P33-004/readback.md` | R33–R35；包 `:611` | 删掉则协议是否可读无证据，R33 受损 | 保留 |

反向：R33／R34／R35 三条逐条对回上表，无「漏源」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句话可判真假——「在 HEAD `55dc65c1` 的当前字节上，`node --test` 跑出
  `11 例真绿 + 1 例按设计 skip（未运行）`（历史；现行为 8 例真绿＋1 例 skip）；三件字节在 80 行/5,120 B 内（历史；2026-12-14 起大小只作读数）；18 条判词逐条有
  `状态` 与 `处置`，其中 AC-010 状态 `current_bytes_violated`／处置 `stale`、
  AC-006 状态 `current_bytes_violated`／处置 `needs_human`；P20 读者只读协议能说出命令、期望、
  全量 stale 名单与禁区」。
  对应原问题/FR：R33、R34、R35；包 P13 `:580` 的「12 例 0 fail」与「18/18 回读」。
- **非目标**：不重写 skill-prune；不重跑 9 次；不修 AC-006；不把合同接进默认 check；
  不写 spec、不改索引与正本。
- **改动前**：没有复跑回执；18 条判词只有 `verdicts.md` 的 18/18 pass，没有当前字节状态；
  AC-010 绑 `93a0778a…`（旧）；AC-006 的字面扫描未重跑；`vitest` 假红未记录；合同测试无默认消费者。
- **改动后**：一份 12 例复跑回执（11 例真绿＋1 例 skip）＋三件字节读数＋18 行分级台账＋一页 P20 协议；
  stale 与 needs_human 各有 owner 与恢复条件；仓库字节零改动。
- **与相邻 Phase 的边界**：P1 已交 skill-prune 与 18 条判词，本卡不重写；
  P20 用本卡的协议改 30 份技能，本卡不替它改；主会话用本卡的 stale 名单决定 AC-010／AC-006 的处置。
- **主要风险**：最可能返工的是「把旧判词当现行绿」——P20 若照 `verdicts.md` 的 18/18 直接开工，
  会基于 AC-010 旧 sha 与 AC-006 字面红做 30 份技能。
  **替代走法一**：B，重跑 9 次盲测并在当前字节上重绑；代价是 9 次运行＋独立裁判，
  且仍不修 AC-006，换来的只是 AC-004／008／009／010／014／017 的当前字节证据。
  **替代走法二**：C，只跑字节与行数；代价是丢掉 12 例行为回归，连 AC-006 的字面红都发现不了。
  选中 A：成本最低、能同时发现两类问题，且不写仓库；B 只在 lead 明确要求「重验已完成项」时改用。
- **隐藏假设（第 8 问）**：旧盲测证据（9 次运行与独立裁判）仍足以让 P20 在不重跑 9 次的情况下开工。
  若这条不成立（主会话判定旧证据不足以支撑 P20），P33 从 A 切 B，暂停 P20，返工 T002 台账与 T003 交接；
  原句见包 §5（`:598`）。
- **下一步**：T001 复跑 → T002 台账 → T003 协议与 P20 回读；完成后由主会话把 stale／needs_human
  带进收口，P20 按协议开工。
- **动手前必读**：本卡「首读／首改／判错」三行；`03-converge.md` §一、§六；
  `05-readiness.txt` 第 6、7、11、12 条。
- **未决事实**：① AC-010 是否按当前字节重绑——owner＝主会话，恢复条件＝lead 要求 B；
  ② AC-006 扫描面是否收窄——owner＝主会话，lead 已判不改 v6；
  ③ 合同是否接进默认 check——owner＝测试配置 owner，本包不写；
  ④ 第 12 例 skip（未提供 `SKILL_PRUNE_CANDIDATE_DIR`）——owner＝P33 执行者，
  恢复条件＝提供目录后单跑；本 Phase 不把该例计入绿；
  ⑤ 18 行 stale 全量（不只 AC-010／AC-006）——以 T002 台账为准，owner＝主会话。
  五项都不阻塞本卡验收，但都必须在台账或交接里具名。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P13/05-readiness.txt`，
基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树
`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-055-readiness-p33-1.output` | 机器 | P13 执行者 |
| `git status --porcelain -uall` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `wc -lc skills/skill-prune/SKILL.md skills/skill-prune/references/inventory.md skills/skill-prune/references/scorecard.md` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `shasum -a 256 skills/skill-prune/SKILL.md skills/skill-prune/references/inventory.md skills/skill-prune/references/scorecard.md` | 0 | `quality/tests/2026-12-13-056-readiness-p33-4.output` | 机器 | P13 执行者 |
| `node --test tests/contract/skill-prune-contract.test.mjs` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `test -f skills/skill-prune/SKILL.md` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `test -f tests/contract/skill-prune-contract.test.mjs` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `test -d /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/G1/acceptance` | 0 | `quality/tests/2026-12-13-058-readiness-p33.json` | 人判 | P13 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-057-readiness-p33-9.output` | 机器 | P13 执行者 |

## 这一 Phase 给谁用，什么时候用？

一句主句：**P20 的作者不必再猜「skill-prune 现在到底绿不绿」——他照一页协议跑一条 `node --test`、
量三个字节、看 18 行台账，就能知道哪条是现行绿、哪条只对旧字节有效、哪条要交主会话。**

- 只在 P20 开工前用一次；P20 开工后仍可按同一协议复跑；主会话只在收口时读全量 stale／needs_human 名单（至少含 AC-010、AC-006）。
- 不用于改 skill-prune 正文，也不用于宣称 18/18 当前字节全绿。

## 开始前读什么？

本表 `quality/...` 均相对任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`；
工作树路径写绝对路径或 `skills/...`。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `package-context-pack.md:573-612` | P13 的包定义、成功句、选项 A/B/C、验证与风险 | 写卡前 |
| `display:409-443` | R33–R35 的意图翻译、根本问题、理解错的样子 | 写卡前 |
| `spec.md:28-44`、`:104-279` | G1 的 FR 与 18 条 AC 的通过／失败／反例 | 写卡前 |
| `skills/skill-prune/SKILL.md` 全文 75 行 | 当前字节与被审对象；四步、R/E/P/J、明确不做 5 条 | T001 前 |
| `tests/contract/skill-prune-contract.test.mjs` 全文 | 12 例的标签、负向控制、skip 条件 | T001 前 |
| `quality/evidence/build-code/G1/acceptance/verdicts.md`、`index.json` | 18 条判词的结论、证据路径、判者 | T002 前 |
| `quality/evidence/build-code/G1/acceptance/AC-PRUNE-010/sha256.txt` | 旧 sha `93a0778a…` 与两值相等声明 | T002 前 |
| `quality/evidence/build-code/G1/acceptance/AC-PRUNE-006/grep.txt` | AC-006 的禁用词口径与「只落明确不做」判据 | T002 前 |
| `quality/evidence/breakdown/package-context-pack.md:47`（P20 行）与 `:863-884` | P20 的输入、前置 P13、30 份技能清单 | T003 前 |

## 每个文件由谁改，先做什么？

- **新增（任务证据根，不是仓库）**：
  `quality/evidence/converge/P13/acceptance/AC-P33-001/contract.out`、
  `quality/evidence/converge/P13/acceptance/AC-P33-001/index.json`、
  `quality/evidence/converge/P13/acceptance/AC-P33-001/vitest-neg-control.txt`、
  `quality/evidence/converge/P13/acceptance/AC-P33-001/baseline-status.txt`、
  `quality/evidence/converge/P13/acceptance/AC-P33-002/bytes.txt`、
  `quality/evidence/converge/P13/ledger/18-verdicts.md`、`quality/evidence/converge/P13/ledger/recompute.txt`、
  `quality/evidence/converge/P13/acceptance/AC-P33-004/readback.md`、`quality/evidence/converge/P13/replay-protocol.md`、
  `quality/evidence/converge/P13/acceptance/index.json`。
  各验收判者的回件另写 `acceptance/AC-P33-001/judge-review.md`、`AC-P33-002/judge-review.md`、
  `AC-P33-003/judge-review.md`、`AC-P33-004/judge-review.md`，不写回 T002／T003 的交付原件。
- **修改**：`N/A — 本卡不改仓库任何文件`；任务证据根的已有文件只追加，不覆盖 G1 原件。
- **禁止改动**：`skills/skill-prune/**`、`tests/**`、`specs/**`、`phases/index.md`、`spec.md`、
  `decision-log.md`、`vitest.config.mjs`、`package.json`、`quality/evidence/build-code/G1/**`（只读）。
  理由：本包是回归锚，不是重写；改任何一处都会让旧判词与当前字节的对照失去意义。
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P13/`；
  本卡所有 `quality/evidence/...` 都相对这个绝对路径读，不相对工作树。
- **角色映射**：`p33-replay-runner`＝T001 执行者兼验收 1／2 读数；`p33-ledger-author`＝T002 写者；
  `p33-protocol-author`＝T003 写者；`p33-ac*-judge`＝各验收独立判者；
  `p33-p20-reader`＝验收 4 的 P20 角色读者（未参与写卡与执行）。

| 路径（相对证据根） | 三态 | 写什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- | --- |
| `acceptance/AC-P33-001/contract.out` | NEW | `node --test` 的完整 stdout/stderr 与退出码（只此一次） | T001 | 验收 1 判者、P20 | 当前合同测试 |
| `acceptance/AC-P33-001/vitest-neg-control.txt` | NEW | `vitest` 的 `No test suite found` 与 exit 1（负向控制，不作绿） | T001 | 验收 1 判者 | 同一合同文件 |
| `acceptance/AC-P33-001/index.json` | NEW | 12 例逐例 name/status、skip 原因、命令、cwd、时间 | T001 | 验收 1 判者 | `contract.out` |
| `acceptance/AC-P33-001/baseline-status.txt` | NEW | 开工前 `git status --porcelain -uall` 全量基线与时间 | T001 | 验收 1 判者、边界复核 | 开工前状态 |
| `acceptance/AC-P33-002/bytes.txt` | NEW | 三件 `wc -lc` 与 `shasum -a 256`、读数、历史上限与结论 | T001 | 验收 2 判者、P20 | 当前三件字节 |
| `ledger/18-verdicts.md` | NEW | 18 行：AC、判据、证据路径、绑定 sha/行、状态、处置、owner、恢复条件 | T002 | 验收 3 判者、主会话、P20 | G1 18 个 AC 目录 |
| `ledger/recompute.txt` | NEW | AC-006／AC-010／AC-012 等可重算项的当前命令与读数 | T002 | 验收 3 判者 | 当前正文与 G1 原件 |
| `replay-protocol.md` | NEW | 一页：命令、期望、skip 理由、P20 先做三件、全量 stale 名单、禁区 | T003 | P20、验收 4 判者 | T001／T002 |
| `acceptance/AC-P33-004/readback.md` | NEW | P20 读者原答逐字（四问＋一行开工计划＋本次 node --test 命令、cwd、时间、首行输出、退出码） | T003 | 验收 4 判者 | `replay-protocol.md` |
| `acceptance/AC-P33-001/judge-review.md` | NEW | 验收 1 判者复跑读数与 12 例比对 | `p33-ac1-judge` | 本卡收口 | `contract.out`、`index.json` |
| `acceptance/AC-P33-002/judge-review.md` | NEW | 验收 2 判者重算的三件读数 | `p33-ac2-judge` | 本卡收口 | `bytes.txt` |
| `acceptance/AC-P33-003/judge-review.md` | NEW | 18 行逐行复核：命令／输出／与台账差异 | `p33-ac3-judge` | 本卡收口、主会话 | `ledger/18-verdicts.md` |
| `acceptance/AC-P33-004/judge-review.md` | NEW | 验收 4 判者对四问与台账一致性的判词 | `p33-ac4-judge` | 本卡收口 | `readback.md`、`ledger/18-verdicts.md` |
| `acceptance/index.json` | NEW | 4 行 planned → 判者验收后改 verdict | T003 | 收口、主会话 | 四条验收 |

- **读集**：`05-readiness.txt`、当前三件字节、合同测试、G1 `verdicts.md`／`index.json`／
  `AC-PRUNE-006/grep.txt`／`AC-PRUNE-010/sha256.txt`。
- **定序写主**：T001 → T002 → T003 串行；同一时刻只有一位持笔者写台账或协议。
  T002 不覆盖 T001 的 `contract.out`／`bytes.txt`；T003 不覆盖 T002 的台账。
- **接口符号清单**：`ORACLE-PRUNE-COLUMNS`、`ORACLE-PRUNE-COORD`（`ORACLE-PRUNE-SIZE` 已随 `c909a3e1` 删除）
  （既有合同，不改签名）；本卡新增的 `ORACLE-P33-RUNNER`／`-LEDGER`／`-HANDOFF`
  只作本卡验收的人读协议名，不写进任何测试文件。
- **合并责任**：T001 的读数交给 T002；T002 的 stale 名单交给 T003；冲突回 T002 的写者，
  不另起第二本台账。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：复跑合同与三件字节（当时 12 例；现 9 例）

为什么做：包 §2 说「12 例 0 fail、字节在限内」，但今天没有一条默认命令会以绿的方式跑这份合同；
P1 卡写的消费方 `npm run check` 已不成立。P20 开工前需要一个当场能重跑的读数，
而不是一条历史结论。不做的后果：P20 会拿旧结论当现行绿，或误用 `vitest` 得到假红。
谁在什么时候用：`p33-replay-runner`｜P33 开工后、T002 之前｜拿当前三件字节与合同测试｜
看到 `12 例 / 11 pass / 0 fail / 1 skip`、三件字节与 sha｜不改仓库任何文件。
交付什么：一份完整 `node --test` 输出与用例索引（当时 12 例；现行为 9 例）；一份三件字节读数（行、字节、sha、结论；2026-12-14 起不设上限）。
失败信号：`fail > 0`，或**开工后新增**的本卡写集外仓库改动；大小只作读数，不因超过 80 行/5,120 B 判失败（2026-12-14 起）；开工前已有的全量基线（写卡时 23 行）照记，不算失败；判断「新增」用 `git status --porcelain -uall` 的全清单与声明文件 sha 两批比对。
不做什么：不改 skill-prune、不改测试、不改 `package.json`／`vitest.config.mjs`；
不把 `vitest` 的假红当 skill-prune 失败。
前置：无（本卡首个任务）；当前 HEAD `55dc65c1`。
怎么做：先 `git status --porcelain -uall` 记开工前全量状态（写卡时 23 行；开工时以实跑为准），并对工作树根下 `specs/clean-architecture-planning-verify-20261212/spec.md`／`decision-log.md`／`phases/index.md`、`skills/skill-prune/**`、合同测试各算 sha256，一起写进 `acceptance/AC-P33-001/baseline-status.txt`；再跑
`node --test tests/contract/skill-prune-contract.test.mjs`，把完整 stdout/stderr 与退出码写进
`acceptance/AC-P33-001/contract.out`；从输出抄 12 个用例名、状态与 skip 原因到 `index.json`；
再跑 `wc -lc` 与 `shasum -a 256` 三件，写 `acceptance/AC-P33-002/bytes.txt`；
最后用 `npx --no-install vitest run tests/contract/skill-prune-contract.test.mjs` 跑一次负向控制，
把 `No test suite found` 与 exit 1 记进 `acceptance/AC-P33-001/vitest-neg-control.txt`（只作跑错 runner 的证据，不作绿，不混进 `contract.out`）。
怎么验收：验收 1、2；门禁命令与预期退出码见卡末。
证据：`quality/evidence/converge/P13/acceptance/AC-P33-001/`、`quality/evidence/converge/P13/acceptance/AC-P33-002/`。
下游（含何时停）：T002 只读本任务的读数；若 `fail > 0` 停 T001（大小只作读数，不再以字节越限停，2026-12-14 起），
owner＝skill-prune 维护者，不自行改字；若 `git status --porcelain -uall` 开工后新增写集外行，或声明文件 sha 变化，停 T001 先查谁在写。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-33、R-34、R-35（`display:412-442`；包 `:580`、`:607`）；AC-P33-001、AC-P33-002；spec FR：FR-P33-001、FR-P33-002；本卡验收 1、2
- **输入**: 当时 `skills/skill-prune/SKILL.md`（75 行/4,953 B/`e5e16674…`，历史读数；当前 122 行/8,615 B）、两张 references、`tests/contract/skill-prune-contract.test.mjs`；HEAD `55dc65c1`（历史）
- **文件 / 符号**: N/A — 本任务不写仓库；只读上述三件与合同测试；证据写 `quality/evidence/converge/P13/acceptance/AC-P33-001/`、`quality/evidence/converge/P13/acceptance/AC-P33-002/`；符号：`ORACLE-PRUNE-COLUMNS`、`ORACLE-PRUNE-COORD`（`ORACLE-PRUNE-SIZE` 已随 `c909a3e1` 删除）
- **动作**: `git status --porcelain -uall` ＋声明文件 sha 记基线 → `node --test` 跑 12 例并留完整输出 → 抄 12 例索引 → `wc -lc`＋`shasum -a 256` 三件 → `vitest` 负向控制另存 `vitest-neg-control.txt`
- **使用场景**: `p33-replay-runner`｜P33 开工后、T002 之前｜当前三件字节与合同测试（`quality/evidence/converge/P13/acceptance/AC-P33-001/`）｜看到 9/8/0/1（历史 12/11/0/1）与三行字节｜不改仓库
- **输出 / 失败**: 输出 `contract.out`、`index.json`、`bytes.txt`、`baseline-status.txt`、`vitest-neg-control.txt`；失败是 `fail>0`、或 `git status -uall` 开工后新增写集外行／声明文件 sha 变化（大小只作读数，不以字节越限判失败，2026-12-14 起）
- **边界 / 禁止改动**: `skills/skill-prune/**`、`tests/**`、`specs/**`、`phases/index.md`、`spec.md`、`decision-log.md`、`vitest.config.mjs`、`package.json`、G1 证据区；本任务是回归锚，不是重写
- **依赖**: 无
- **测试层级 / 技能**: 合同测试（`node --test`）；主技能 `skills/backend-testing/SKILL.md`；测面＝9 例合同（历史 12 例）＋三条字节读数＋一条 runner 负向控制
- **场景 / 夹具或服务**: 正常用例＝当前仓库真实字节；反向用例＝同一文件用 `vitest` 跑（必须 exit 1，`No test suite found`）；清理＝无临时文件，证据只追加
- **RED/GREEN 门禁命令**: `node --test tests/contract/skill-prune-contract.test.mjs`
- **预期退出码**: GREEN 0；RED 不适用 — 本卡无代码改动，没有「改动前必须失败」的断言；客观替代＝T001 的 `vitest` 假红负向控制（exit 1）与 T002 的错标台账负向控制
- **RED 目标失败**: ORACLE-P33-RUNNER — 用 `npx --no-install vitest run tests/contract/skill-prune-contract.test.mjs` 跑同一文件必须 exit nonzero 并报 `No test suite found`；这不是本卡的改动前 RED，是 runner 选择的负向控制
- **GREEN 判定器**: ORACLE-P33-RUNNER — `node --test` 同一文件 exit 0，当前 `tests 9 / pass 8 / fail 0 / skipped 1`（历史 12/11/0/1），skip 原因为 `未提供 SKILL_PRUNE_CANDIDATE_DIR`；断言位置=`phases/P33-skill-prune-regression-green.md`（人读协议）＋`p33-replay-runner`
- **证据**: `quality/evidence/converge/P13/acceptance/AC-P33-001/contract.out`、`index.json`、`baseline-status.txt`、`vitest-neg-control.txt`、`quality/evidence/converge/P13/acceptance/AC-P33-002/bytes.txt`
- **覆盖上限**: 只证明当时 HEAD 的 12 例与三件字节（现行为 9 例）；不证明 18 条判词的当前字节状态（T002）、不证明盲测独立性、不证明 v6 之后所有字节都没漂
- **停止 / 恢复**: `fail>0` 即停（大小只作读数，不以字节越限停，2026-12-14 起），owner＝skill-prune 维护者，不自行改字；`git status -uall` 开工后新增写集外行或声明文件 sha 变化即停，先查是否别的包在写；恢复后只重跑本任务，不重跑 T002
- **完成**: 前置＝开工就绪表 9 条有真实读数；完成条件＝`contract.out` 有完整用例与退出码（历史 12 例）、`index.json` 有对应用例行、`bytes.txt` 有三件读数与 sha、`baseline-status.txt` 有开工时全量 `-uall` 清单与声明文件 sha、`vitest-neg-control.txt` 有假红、`git status -uall` 无开工后新增的本任务写集外行；独立判者 `p33-ac1-judge` 复跑同一命令读数一致

### 任务 2：把 18 条判词逐条回读并按字节绑定分级

为什么做：`verdicts.md` 只有「18/18 pass」，没有「绑哪份 sha、当前字节还对不对得上」。
AC-PRUNE-010 的 `93a0778a…` 已与当前 `e5e16674…` 不等；AC-PRUNE-006 的禁用词在当前 `:33` 命中；
AC-PRUNE-012 的规则行从 `:26` 漂到 `:31`。不逐条回读，P20 会把旧判词当现行绿。
谁在什么时候用：`p33-ledger-author`｜T001 之后、T003 之前｜拿 18 个 AC 目录、当前 sha、`verdicts.md`｜
看到 18 行状态与 stale／needs_human 名单｜不改判词原件、不改正文。
交付什么：`ledger/18-verdicts.md`（18 行，列：AC、判据、证据路径、绑定 sha/行、当前状态、处置、owner、恢复条件；
其中 AC-004／008／009／014／017 另记 9 次运行的 `candidate_sha256`、实际打开记录与裁判身份）
＋`ledger/recompute.txt`（18 行逐行的当前命令与读数，含 AC-006／AC-010／AC-012 与固定出口回读）。
失败信号：某行写「当前字节 pass」但拿不出当前字节的重算；某行缺证据路径或 `状态`／`处置`；
AC-010 的处置不是 `stale`；AC-006 的处置不是 `needs_human`；把 18 行写成 18/18 全绿。
不做什么：不改 G1 原件、不改任何 AC、不改 skill-prune 正文；不重跑 9 次；不替主会话决定 AC-006 的扫描面。
前置：T001 的 `contract.out` 与 `bytes.txt`；G1 `verdicts.md`、`index.json`、18 个 AC 目录。开工前先 `test -d` 该 acceptance 目录并 `ls` 一次，记进 `ledger/recompute.txt`；打不开记 `unavailable`，不重建。
怎么做：先枚举 18 个 AC 目录并逐个打开 `verdicts.md` 对应行与证据文件；对每个 AC 记四件：
判据原文、证据路径、证据里的绑定 sha/行（没有就写 `无字节绑定`）、当前状态与处置。
`状态` 只取五值：`current_bytes_verified`（当前字节上重算通过）、
`criterion_holds_evidence_stale`（判据仍成立但证据绑旧字节/旧行）、
`current_bytes_violated`（当前字节上字面判据不成立）、
`evidence_stale_unverified`（不重跑就无法判，如 9 次盲测）、
`unavailable`（证据打不开或原件缺失）。
`处置` 只取四值：`pass`、`stale`、`needs_human`、`historical`；状态与处置分两列，不混写。
再重算四类：① 合同测试覆盖的 SIZE／COLUMNS／COORD（T001 已跑，直接引用）；
② AC-006 的禁用词 `grep` 与「明确不做」节边界；③ AC-012 的规则行与 J 判定串当前行；
④ 固定出口回读：`references/scorecard.md` 8 列、`references/core-retention.md` 12 条、
五件交付物、5 条「明确不做」、AC-016 的 G1–G9／A1–A15 行。
对 AC-004／008／009／014／017，逐次打开 9 个 run 目录（A1–C3）的 `meta.json`、`opened.json`、
预登记 `preregister.md`、`score-decision.md` 与裁判原件，记 `candidate_sha256` 是否全等旧 sha `93a0778a…`；
并核未测项是否保旧、复发失败是否有 test/lint 指向；不重跑，缺件记 `evidence_stale_unverified`。
最后写 `状态` 与 `处置`：AC-010 状态 `current_bytes_violated`、处置 `stale`（owner＝主会话，
恢复条件＝重跑 9 次）；AC-006 状态 `current_bytes_violated`、处置 `needs_human`
（owner＝主会话，恢复条件＝收窄 AC 扫描或接受字面红）；其余 stale 行逐条写绑定 sha/行与恢复条件。
怎么验收：验收 3；`p33-ac3-judge` 逐行复核 18 行，不是抽 3 行。
证据：`quality/evidence/converge/P13/ledger/18-verdicts.md`、`quality/evidence/converge/P13/ledger/recompute.txt`。
下游（含何时停）：T003 用本台账写协议；若某 AC 证据目录缺失，记 `unavailable` 并写 owner，
不重建、不猜；若 18 行不足，停 T002 补行，不凑数。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-34、R-35（`display:424-442`；包 `:580`、`:606`）；AC-P33-003；spec FR：FR-P33-003；本卡验收 3
- **输入**: T001 的 `contract.out`／`bytes.txt`；`quality/evidence/build-code/G1/acceptance/verdicts.md`、`index.json`、`AC-PRUNE-001`–`AC-PRUNE-018`
- **文件 / 符号**: N/A — 本任务不写仓库；只读 18 个 AC 目录与当前字节；证据写 `quality/evidence/converge/P13/ledger/`；符号：`candidate_sha256`、`ORACLE-PRUNE-COLUMNS`、`ORACLE-PRUNE-COORD`（`ORACLE-PRUNE-SIZE` 已随 `c909a3e1` 删除）
- **动作**: 枚举 18 个 AC → 逐条打开判词与证据 → 记绑定 sha/行 → 重算 SIZE／COLUMNS／COORD／AC-006／AC-012／固定出口 → 对 5 条盲测 AC 逐次回读 9 个 run → 五值状态＋四值处置 → 写 18 行台账与 recompute
- **使用场景**: `p33-ledger-author`｜T001 之后、T003 之前｜18 个 AC 目录与当前 sha（`quality/evidence/converge/P13/ledger/`）｜看到 18 行状态与 stale 名单｜不改判词与正文
- **输出 / 失败**: 输出 `18-verdicts.md`、`recompute.txt`；失败是某行当前字节 pass 无重算、AC-010 的处置不是 stale、AC-006 的处置不是 needs_human、或缺证据路径／状态／处置
- **边界 / 禁止改动**: G1 证据区（只读）、`skills/skill-prune/**`、`tests/**`、`specs/**`、`spec.md`、`decision-log.md`；不改 AC、不重跑 9 次
- **依赖**: T001
- **测试层级 / 技能**: 人读协议＋命令复算；主技能 `skills/material-writing/SKILL.md`；测面＝18 行台账、18 行逐行复核、四类重算
- **场景 / 夹具或服务**: 正常用例＝当前 HEAD 的 18 个 AC 目录；反向用例＝把 AC-010 的 `93a0778a…` 当当前 sha 写 pass（必须被台账拒绝）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P33-skill-prune-regression-green.md`（只判卡面形状；人读协议与判词见 RED 目标失败与证据）
- **预期退出码**: RED 1（台账判不过）；GREEN 0（人读判者通过）；N/A — 无运行行为，不以 node --test 退 0 冒充台账通过
- **RED 目标失败**: 失败断言：ORACLE-P33-LEDGER — 「18/18 当前字节全绿」这一句必须被台账拒绝：AC-010 的绑定 sha `93a0778a…` 与当前 `e5e16674…` 不等，台账必须写状态 `current_bytes_violated`、处置 `stale`
- **GREEN 判定器**: ORACLE-P33-LEDGER — 台账 18 行齐，每行有 `状态`（五值）与 `处置`（四值）；AC-010 状态 `current_bytes_violated`／处置 `stale`，AC-006 状态 `current_bytes_violated`／处置 `needs_human`；`p33-ac3-judge` 逐行复核 18 行；断言位置=`phases/P33-skill-prune-regression-green.md`（人读协议）＋`p33-ac3-judge`
- **证据**: `quality/evidence/converge/P13/ledger/18-verdicts.md`、`quality/evidence/converge/P13/ledger/recompute.txt`
- **覆盖上限**: 只覆盖 G1 的 18 条 AC 与当前 HEAD；不重验盲测独立性、不重绑旧 sha、不判 18 条判词的语义质量
- **停止 / 恢复**: AC 证据目录缺失记 `unavailable` 并写 owner，不重建；18 行不足停 T002 补行，不凑数；AC-010／AC-006 的处置只按 lead 已答写，不自行改 AC
- **完成**: 前置＝T001 的 `contract.out`／`bytes.txt`；完成条件＝18 行齐、五值状态与四值处置、AC-010 处置 stale、AC-006 处置 needs_human、`p33-ac3-judge` 逐行复核 18 行通过

### 任务 3：写 P20 复跑协议并让 P20 读者只读协议答四问

为什么做：今天 P20 只能从 P13 包读一句「12 例 0 fail」，没有一页写清「跑哪条命令、期望什么、
哪条可以 skip、哪些要交主会话」。不写协议，P20 仍会踩 `vitest` 假红或把 18/18 当现行绿。
谁在什么时候用：`p33-p20-reader`｜P20 开工前｜拿 `replay-protocol.md`｜
看到命令、期望、全量 stale 名单、禁区｜不改仓库。
交付什么：`replay-protocol.md`（一页：命令、期望计数、skip 理由、18 行台账入口、全量 stale／needs_human 名单、禁区）
＋`acceptance/AC-P33-004/readback.md`（P20 读者原答逐字，含本次运行回执）
＋`acceptance/index.json`（4 行：AC、evidence_dir、verdict=planned；各判者验收后改 pass／unavailable）。
失败信号：读者用 `vitest`；读者说「18/18 当前字节全绿」；读者说不出 AC-010／AC-006 两条；
读者答不出当前 9/8/0/1（历史 12/11/0/1）或 skip 理由。
不做什么：不替 P20 改技能、不写 30 份清单、不把协议写成第二套流程控制面。
前置：T001、T002。
怎么做：先把 T001 的命令与 T002 的 18 行台账压成一页；命令只写
`node --test tests/contract/skill-prune-contract.test.mjs`，期望写
  当前 `tests 9 / pass 8 / fail 0 / skipped 1`（历史 12/11/0/1），skip 写 `未提供 SKILL_PRUNE_CANDIDATE_DIR`；
再写「哪两条交主会话」：AC-010 stale（重绑要 9 次）、AC-006 needs_human（扫描面太宽）；
最后请 `p33-p20-reader` 只读协议与 P20 包，答四问并写一行「我开工先跑什么」。
怎么验收：验收 4；读者原答逐字落 `acceptance/AC-P33-004/readback.md`。
证据：`quality/evidence/converge/P13/replay-protocol.md`、`quality/evidence/converge/P13/acceptance/AC-P33-004/readback.md`。
下游（含何时停）：P20 按协议开工；若读者答不出任一问，停 T003 改协议，补完只重跑验收 4。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-33、R-34、R-35（`display:412-442`；包 `:611-612`）；AC-P33-004；spec FR：FR-P33-004；本卡验收 4
- **输入**: T001 的 `contract.out`／`bytes.txt`；T002 的 `18-verdicts.md`；P20 行 `package-context-pack.md:47` 与 P20 节 `:863-884`
- **文件 / 符号**: N/A — 本任务不写仓库；证据写 `replay-protocol.md`、`acceptance/AC-P33-004/readback.md`、`acceptance/index.json`（4 行 planned，判者验收后改 verdict）；符号：`ORACLE-P33-HANDOFF`（人读协议名）
- **动作**: 把命令／期望／skip 压成一页；从 T002 台账全量读 stale／needs_human 行（不只两条）写进协议 → 请 `p33-p20-reader` 只读协议答四问 → 原答落盘
- **使用场景**: `p33-p20-reader`｜P20 开工前｜协议与台账（`replay-protocol.md`）｜看到命令、期望、stale、禁区｜不改仓库
- **输出 / 失败**: 输出协议、readback、`acceptance/index.json`（4 行 planned）；失败是读者用 vitest、说 18/18 全绿、或说不出 AC-010／AC-006
- **边界 / 禁止改动**: `skills/skill-prune/**`、`tests/**`、`specs/**`、`phases/index.md`、`spec.md`、`decision-log.md`；不替 P20 改技能、不写 30 份清单
- **依赖**: T001、T002
- **测试层级 / 技能**: 人读协议；主技能 `skills/material-writing/SKILL.md`；测面＝P20 读者四问＋一行开工计划
- **场景 / 夹具或服务**: 正常用例＝协议＋台账；反向用例＝只给包里的「18/18」一句、不给台账，读者若说全绿即失败；清理＝无
- **RED/GREEN 门禁命令**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P33-skill-prune-regression-green.md`（只判卡面形状；人读协议与判词见 RED 目标失败与证据）
- **预期退出码**: RED 1（协议判不过）；GREEN 0（人读判者通过）；N/A — 无运行行为，不以 node --test 退 0 冒充协议通过
- **RED 目标失败**: ORACLE-P33-HANDOFF — 只拿包 §2 的「18/18 判词可按 sha 回读」、不拿台账的读者，必须不能说出「18/18 当前字节全绿」；说出即判失败
- **GREEN 判定器**: ORACLE-P33-HANDOFF — 读者说出 `node --test`、当前 `9/8/0/1`（历史 `12/11/0/1`；说明 skip 例未运行）、skip 理由、全量 stale 名单（至少含 AC-010、AC-006）、AC-010 处置 stale、AC-006 处置 needs_human，并写一行「先跑合同、再量字节、不动 skill-prune」；判定由 `p33-ac4-judge` 做，不判自己；断言位置=`phases/P33-skill-prune-regression-green.md`（人读协议）＋`p33-ac4-judge`
- **证据**: `quality/evidence/converge/P13/replay-protocol.md`、`quality/evidence/converge/P13/acceptance/AC-P33-004/readback.md`
- **覆盖上限**: 只证协议可读、P20 能开工；不证 P20 真改了 30 份技能，也不证 18 条判词语义正确
- **停止 / 恢复**: 读者答不出任一问即停 T003 改协议；补完只重跑验收 4，不重跑 T001／T002
- **完成**: 前置＝T001／T002 产物；完成条件＝协议可打开、P20 读者四问有原答、一行开工计划与本次运行回执在场

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡不改仓库，所以「真实产物」是任务证据根里的复跑回执、台账与协议，不是代码 diff。

### 验收 1：AC-P33-001 合同可复跑且计数对得上（当前 9 例；历史 12 例）

- **怎么验**：`p33-ac1-judge`（未参与实现的独立子代理）在 T001 完成后，自己跑一次
  `node --test tests/contract/skill-prune-contract.test.mjs`，把输出与 T001 的 `contract.out` 逐行比对。
- **测试数据从哪来**：`tests/contract/skill-prune-contract.test.mjs` 当前字节；
  T001 的 `quality/evidence/converge/P13/acceptance/AC-P33-001/contract.out` 与 `index.json`。
- **怎样算通过**：当前 `c909a3e1` 后两次都 exit 0；`tests 9 / pass 8 / fail 0 / skipped 1`；skip 行逐字为
  `未提供 SKILL_PRUNE_CANDIDATE_DIR：候选卡扫描由调用方提供目录`；9 个用例名与状态逐行一致。
  历史 `tests 12 / pass 11 / fail 0 / skipped 1` 与 `judge-review.md` 只对 2026-12-13 旧合同有效，不改写成当前读数。
  skip 不是 fail，但不计入绿。
  下游 `p33-ac1-judge` 接受动作＝把复跑读数写进 `acceptance/AC-P33-001/judge-review.md`。
- **证据是哪一份**：历史 `quality/evidence/converge/P13/acceptance/AC-P33-001/contract.out`、`index.json`（12 例）＋`quality/evidence/close-r33.md`（当前 9 例实测）。
- **谁判**：未参与实现的独立子代理 `p33-ac1-judge`。
- **什么条件停手**：`fail > 0` 或计数不符，停 T001 回 skill-prune 维护者；不自行改测试或正文；
  退出 0 但无输出也停，不算通过。
- 证明哪几条需求：R33、R34、R35；AC-P33-001。
- 真走一步：`p33-ac1-judge` 只读本卡，先说出「先打开 `tests/contract/skill-prune-contract.test.mjs`、
  先跑 `node --test`」，并按卡真跑一次；原答落 `acceptance/AC-P33-001/judge-review.md`。
- 回放钉 sha：回放与交付两批对 `skills/skill-prune/SKILL.md`、`references/inventory.md`、
  `references/scorecard.md` 各算 `shasum -a 256`，两批逐文件相等。
- 下游角色：`p33-ac1-judge`｜与 T001 不同上下文｜接受动作＝把复跑读数与当前 9 例比对写进 `acceptance/AC-P33-001/judge-review.md`。
- 判据时点：T001 完成之后、T002 开工之前。
- 现场来源：本阶段 T001 的复跑回执。
- 根本没做：只把 `verdicts.md` 的「12 例 0 fail」抄一遍——判不通过，因为没有本次运行输出，且当前合同已是 9 例。

### 验收 2：AC-P33-002 三个字节读数可重算（大小只作读数）

- **怎么验**：`p33-ac2-judge` 在 T001 完成后重跑
  `wc -lc` 与 `shasum -a 256` 三件，与 `bytes.txt` 逐行比对。
- **测试数据从哪来**：`skills/skill-prune/SKILL.md`、`references/inventory.md`、`references/scorecard.md` 当前字节；
  `acceptance/AC-P33-002/bytes.txt`。
- **怎样算通过**：历史 `bytes.txt` 的 `SKILL.md` 75 行 / 4,953 B、`inventory.md` 11 行 / 968 B、
  `scorecard.md` 13 行 / 814 B 与三个 sha 逐字相等，只对 2026-12-13 旧字节有效；
  当前工作树读数与 sha 由 `quality/evidence/close-r33.md` 记录（122 行/8,615 B 等），不因超过 80 行/5,120 B 判失败；
  下游 `p33-ac2-judge` 接受动作＝把三件重算读数写进 `acceptance/AC-P33-002/judge-review.md`。
- **证据是哪一份**：历史 `quality/evidence/converge/P13/acceptance/AC-P33-002/`（原件 `bytes.txt`）＋`quality/evidence/close-r33.md`（当前读数）。
- **谁判**：未参与实现的独立子代理 `p33-ac2-judge`。
- **什么条件停手**：sha 不等、把旧 sha 写成当前 pass、或把大小重新当交付门槛，停 T001；不改 skill-prune 压字。
- 证明哪几条需求：R33；AC-P33-002。
- 真走一步：`p33-ac2-judge` 只读本卡，说出「先量 SKILL.md，再看两张模板」，并真跑一次 `wc`／`shasum`。
- 回放钉 sha：同验收 1 的三件 sha 两批相等。
- 下游角色：`p33-ac2-judge`｜不同上下文｜接受动作＝把三行重算写进 `acceptance/AC-P33-002/judge-review.md`。
- 判据时点：T001 完成之后。
- 现场来源：本阶段 T001 的三件字节读数。
- 根本没做：只读 `05-readiness.txt` 不重算——判不通过，因为不是本次运行。

### 验收 3：AC-P33-003 18 行回读台账如实分级

- **怎么验**：`p33-ac3-judge` 在 T002 完成后，打开 `ledger/18-verdicts.md`，
  **逐行复核 18 行**：打开每行证据路径、核对绑定 sha/行、按台账状态复算一次，
  把「命令／输出／与台账差异」写进 `acceptance/AC-P33-003/judge-review.md`；
  不是抽 3 行，也不把复核结果写回 T002 的 `recompute.txt`。
- **测试数据从哪来**：`quality/evidence/build-code/G1/acceptance/AC-PRUNE-010/sha256.txt`、
  `AC-PRUNE-006/grep.txt`、`AC-PRUNE-012/root-rule.md`、当前 `skills/skill-prune/SKILL.md`
  与 `ledger/18-verdicts.md`、`ledger/recompute.txt`。
- **怎样算通过**：18 行齐；每行有证据路径、绑定 sha/行、`状态`（五值之一）、
  `处置`（四值之一）、owner／恢复条件；AC-PRUNE-010 状态 `current_bytes_violated`、
  处置 `stale`，并写 `93a0778a…` 与 `e5e16674…` 两值；
  AC-PRUNE-006 状态 `current_bytes_violated`、处置 `needs_human`，并写当前 `:33` 命中与
  「明确不做」`:61-68` 边界；没有任何一行把旧 sha 写成当前字节 pass；
  18 行逐行在 `judge-review.md` 有复算读数，差异已登记或为空。
  下游 `p33-ac3-judge` 接受动作＝把 18 行复核写入 `acceptance/AC-P33-003/judge-review.md`。
- **证据是哪一份**：`quality/evidence/converge/P13/ledger/`（原件 `18-verdicts.md` 与 `recompute.txt`）。
- **谁判**：未参与实现的独立子代理 `p33-ac3-judge`。
- **什么条件停手**：AC-010 的处置不是 stale、AC-006 的处置不是 needs_human、
  或某行「当前字节 pass」无重算，停 T002；不把 18 行改成 18/18 全绿来「通过」。
- 证明哪几条需求：R34、R35；AC-P33-003。
- 真走一步：`p33-ac3-judge` 只读台账，说出「AC-010 只对旧字节有效、AC-006 要交主会话」，
  并按台账真跑一次复算。
- 回放钉 sha：两批对 `ledger/18-verdicts.md`、`ledger/recompute.txt` 与 18 个 AC 目录逐个算 sha，逐文件相等。
- 下游角色：`p33-ac3-judge`｜不同上下文｜接受动作＝18 行复核写入 `acceptance/AC-P33-003/judge-review.md`。
- 判据时点：T002 完成之后、T003 之前。
- 现场来源：本阶段 T002 的 18 行台账。
- 根本没做：只数 18 个目录存在——判不通过，因为没核绑定与状态。

### 验收 4：AC-P33-004 P20 作者只读协议能说出复跑与禁区

- **怎么验**：`p33-p20-reader`（未参与写卡与执行的独立子代理）只读
  `replay-protocol.md` 与 P20 包（`package-context-pack.md:47`、`:863-884`），
  答四问：① 先跑哪条命令、期望几个 pass／fail／skip？② 哪一条判词只对旧字节有效、谁处理？
  ③ 哪一条判词是 needs_human、为什么不改 v6？④ 开工时绝对不能做什么？
- **测试数据从哪来**：`quality/evidence/converge/P13/replay-protocol.md`；
  `package-context-pack.md:47`、`:863-884`。
- **怎样算通过**：四问全答；命令是 `node --test`（不是 `vitest`）；当前计数 `8 例真绿 + 1 例 skip 未运行`
  （写全 `9/8/0/1`；历史 `12/11/0/1` 只对旧合同有效，必须说明 skip 例未运行）；stale 名单与台账一致（至少含 AC-010、AC-006，
  其余 stale 行也列出）；AC-010 处置 stale、owner＝主会话；AC-006 处置 needs_human、不改 v6；
  禁区含「不改 skill-prune、不重跑 9 次、不把 18/18 当现行绿」；
  readback 必须含本次 `node --test` 的命令、cwd、时间、首行输出与退出码（不跑只答不算通过）；
  并写一行「P20 开工先跑合同、再量字节、不动 skill-prune」。
  下游主会话/收口接受动作＝把这一行抄进 P20 的开场检查。
- **证据是哪一份**：`quality/evidence/converge/P13/acceptance/AC-P33-004/`（原件 `readback.md`，原答逐字）。
- **谁判**：未参与写卡与执行的独立子代理 `p33-ac4-judge`；`p33-p20-reader` 只作被问者，
  不判自己的答案，也不参与验收 1／2／3。
- **什么条件停手**：任一问答不出，停 T003 改协议；读者说「18/18 当前字节全绿」也算失败。
- 证明哪几条需求：R33、R34、R35；AC-P33-004。
- 真走一步：读者按协议真跑一次 `node --test`，把命令与首行输出抄进 readback；不跑只读不算。
- 回放钉 sha：两批对 `replay-protocol.md` 算 sha，逐文件相等。
- 下游角色：`p33-ac4-judge`｜与 T003 不同上下文｜接受动作＝判词写进 `acceptance/AC-P33-004/judge-review.md`。
- 判据时点：T003 完成之后、P20 开工之前。
- 现场来源：本阶段 T003 的协议与 T002 的台账。
- 根本没做：读者只读包 §2 的「18/18」一句就答「全绿」——判不通过，因为没读台账。

## 怎么验证？

- **机器面一：合同复跑**。`node --test tests/contract/skill-prune-contract.test.mjs`；
  期望 exit 0，当前 `tests 9 / pass 8 / fail 0 / skipped 1`（历史 12/11/0/1）；`vitest` 同一文件是假红负例（exit 1）。
- **机器面二：字节读数**。`wc -lc` 与 `shasum -a 256` 三件；历史 75/4,953、11/968、13/814，sha `e5e16674…`、`c965e32b…`、`b4a11b34…`（只对旧字节）；当前工作树读数见 `quality/evidence/close-r33.md`，大小只作读数。
- **人读面一：18 行台账**。18 行齐、五值状态＋四值处置、AC-010 处置 stale、AC-006 处置 needs_human；
  18 行逐行复核（必含 AC-010、AC-006 两行）。
- **人读面二：P20 协议**。读者只读协议答四问＋一行开工计划；答不出即改协议。
- **不用测试面**：不重跑 A/B/C 九次（B 选项）、不重绑旧 sha、不修 AC-006、不把合同接进默认 check；
  四项都写 owner 与恢复条件，不写成已覆盖。
- **风险与回退**：
  - 风险：把 stale 判词当现行绿，P20 基于假绿改 30 份技能。影响：错的范围会扩散到 30 份技能。
    缓解：台账逐行写状态与处置（stale／needs_human 是对应行的处置），协议开场写禁区。
  - 回退：本卡不写仓库，回退＝重写证据文件；G1 原件只读保留，不覆盖。
    最小可撤单元＝一份台账或一份协议；无不可逆步骤；回滚时限＝无（不写仓库）。
  - 触发条件：AC-010 的旧 sha 未标、AC-006 的字面红被写成绿、读者说 18/18 全绿。
- **证明上限**：机器面只证明当时 HEAD 的 12 例与三件字节（现行为 9 例与三件读数）；人读面只证明 18 条判词的
  字节绑定状态与协议可读；不证明盲测独立性、不证明 18 条判词的语义质量、不证明 v6 之后
  所有字节都没漂。

## 下一消费者拿什么继续？

- **下游**：P20 作者｜拿 `replay-protocol.md`、`ledger/18-verdicts.md`｜
  动作是在开工前跑一次合同、量三个字节、把全量 stale／needs_human 名单（至少含 AC-010、AC-006）交主会话；本卡不替它改 30 份技能。
- **主会话**：拿 `ledger/18-verdicts.md` 的全量 stale／needs_human 名单（至少含 AC-010、AC-006）｜动作是决定 AC-010 是否重绑
  （重跑 9 次）与 AC-006 的扫描面是否收窄；本卡不改 AC、不改 v6。
- **残余与未闭环**：AC-010 stale（owner＝主会话；恢复条件＝按当前字节重跑 9 次，否则保留旧判词）；
  AC-006 needs_human（owner＝主会话；lead 已判不改 v6，建议收窄 AC 扫描）；
  合同未接进默认 check（owner＝测试配置 owner；本卡不写）。
- **未验证项**：18 条判词的语义质量、盲测独立性、v6 之后是否有其它未记录的字节漂移；
  三项都不在本卡证据面内。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P33 skill-prune 复跑` 节的 `FR-P33-001…004` 与 Appendix A（续）的 `AC-P33-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `N/A — 本卡不写仓库`；证据写
  `quality/evidence/converge/P13/acceptance/AC-P33-001/`、`quality/evidence/converge/P13/acceptance/AC-P33-002/`、`quality/evidence/converge/P13/acceptance/AC-P33-003/`、
  `quality/evidence/converge/P13/acceptance/AC-P33-004/`、`quality/evidence/converge/P13/ledger/`、`quality/evidence/converge/P13/replay-protocol.md`
- **依赖**: none
- **写序（不当前置）**: 阶段内 T001→T002→T003 串行；包 20（P40）在本卡之后落盘（P40 的唯一前置是本卡）。
- **消费者**: P40 作者、主会话（收口）、测试配置 owner（是否接线）
- **gate_cmd**: `node --test tests/contract/skill-prune-contract.test.mjs`（只门 T001／AC-P33-001；T002／T003 由 `p33-ac3-judge`／`p33-ac4-judge` 的人读协议门，不以退 0 冒充）
- **oracle**: ORACLE-P33-RUNNER（runner 选择：`node --test` 绿、`vitest` 假红；断言位置＝本卡人读协议＋`p33-ac1-judge`）、
  ORACLE-P33-LEDGER（18 行台账分级：AC-010 stale、AC-006 needs_human）、
  ORACLE-P33-HANDOFF（P20 读者四问）；三者都落在本卡的人读协议（判者 `p33-ac3-judge`／`p33-ac4-judge`／`p33-ac1-judge`／`p33-ac2-judge`），
  底层行为断言仍是既有 `ORACLE-PRUNE-COLUMNS`／`ORACLE-PRUNE-COORD`（`tests/contract/skill-prune-contract.test.mjs`；`ORACLE-PRUNE-SIZE` 已随 `c909a3e1` 删除）
- **evidence_path**: `planned: quality/evidence/converge/P13/acceptance/index.json`（T003 建 4 行 planned，各判者验收后改 verdict）
- **STOP**: `fail>0`、`git status -uall` 开工后新增写集外行、AC-010 处置不是 stale、
  AC-006 处置不是 needs_human、P20 读者说「18/18 当前字节全绿」——任一出现即停对应任务，
  原始失败不删，其余安全工作继续；大小只作读数，不因超过 80 行/5,120 B 停手（2026-12-14 起）
- **覆盖 AC**: AC-P33-001（验收 1）、AC-P33-002（验收 2）、AC-P33-003（验收 3）、AC-P33-004（验收 4）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 9 条有真实读数；
  完成条件＝验收 1–4 各有本次运行产生的原件与独立判词、18 行台账齐、P20 读者原答在场、
  仓库 `git status -uall` 无开工后新增的本卡写集外行、声明文件 sha 未变；stale／needs_human 与五项未决如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p33-replay-runner` 跑；T002 由 `p33-ledger-author` 写；
  T003 由 `p33-protocol-author` 写；验收 1–3 各派一位 `p33-ac*-judge`；
  验收 4 派 `p33-p20-reader` 答四问、`p33-ac4-judge` 判；首卡陌生人回放另由 `p33-stranger` 在写卡阶段做（`06-stranger-replay.md`）。
- **哪一段与谁并行**：T001 必须先完成（T002 读它的 `contract.out` 与 `bytes.txt`）；
  T002 依赖 T001；T003 依赖 T002。**没有可并行的实现段**——三个任务同写证据根，
  同一时刻只有一位持笔者。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件与本轮当前字节重绑；证据路径相对任务证据根（`quality/...`）。2026-12-15 `close-p1p33-rebind` 已按当前字节（122 行/8,615 B，sha `85c28bc3…`；合同 9/8/0/1）重绑 4 条，旧判词与旧原件保留。重绑原文见 `quality/evidence/close-p1p33-rebind.md`。

- **AC-P33-001**：pass；当前字节重绑：判者 `p33-current-judge` 复跑 `node --test` exit 0、`tests 9 / pass 8 / fail 0 / skipped 1`（旧 12/11/0/1 保留）（证据：`quality/evidence/converge/P13/acceptance/AC-P33-001/contract-current.out`）
- **AC-P33-002**：pass；当前字节重绑：三件 122/8,615、65/4,776、76/5,963 与三 sha 已重算；大小只作读数（证据：`quality/evidence/converge/P13/acceptance/AC-P33-002/bytes-current.txt`）
- **AC-P33-003**：pass；当前台账 `18-verdicts-current.md` 18 行齐，AC-PRUNE-010 记 stale、AC-PRUNE-006 记 needs_human；判者 `p33-current-judge` 4/4 pass（证据：`quality/evidence/converge/P13/ledger/18-verdicts-current.md`）
- **AC-P33-004**：pass；当前协议＋新读者原答与本次运行回执（9/8/0/1、exit 0）；判者复核 pass（证据：`quality/evidence/converge/P13/acceptance/AC-P33-004/readback-current.md`）
