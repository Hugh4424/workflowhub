# Phase P31 — 把三条恒红和两个套件的旧红变成有名字、有退出码的基线，并给三件前置缺口各一条可核结论

读者：本 Phase 的执行者（run-phase）、独立审查与独立测试、以及下一位要判断「这次红是不是我弄的」的执行者。
本卡只写本 Phase 的改动与验收判据；全局产品契约与 42 条需求原文在任务证据根，本卡不复述。

> 编号说明：设计包名是 P11（上下文包 `quality/evidence/breakdown/package-context-pack.md:491` 的 `## P11` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P31**。
> 路线说明：本任务设计路线按 lead 2026-12-13 指示走 **planning**（`workflows/make-decision/flows/planning/`）；
> 被测对象是两个合同测试、四个回归套件与三件前置缺口的记录，不是规划宿主本身（E04 另记，见 T005）。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，
> 文件末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`CARD`（`tests/contract/host-chain-supply.contract.test.mjs:27`）、
  `clause0`（`tests/contract/task-breakdown-requirements-handoff.test.mjs:25`；切段函数 `clause` 在 `:14-22`）、
  基线文件 `quality/evidence/baseline/red-baseline.json`（T001 新建）。
- 首改路径：先建 `quality/evidence/baseline/` 的 `check-red-baseline.mjs`、`red-baseline.json`、`README.md`
  （任务根 `…/tasks/clean-architecture-planning-verify-20261212/`，不在产品仓；`red-baseline.first.json` 与 `revisions.jsonl` 由 `record` 生成），
  再改 `tests/contract/host-chain-supply.contract.test.mjs:27`（CARD 指归档路径），
  最后改 `tests/contract/task-breakdown-requirements-handoff.test.mjs:115-121`（断言第 0 条声明的顺序）。
  理由：先有基线，修红才有「红不增」的对照；E02 与 P9 同写第 0 条，必须排在 P9 之后。
- 判错动作：跑 `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs`；
  今天 2 failed（exit 1），T002 后必须 0；再把 `CARD` 临时指回活路径，必须回到 2 failed。
  两个方向任一不符，说明测试没在真读那张卡——停下记读数，不改断言。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P11/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 11），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 首卡六项（写卡人自答，读卡人可回读）

| 项 | 本卡答案 |
| --- | --- |
| 目标 | 四个回归套件各有一份可机判的基线（match 0／new red 1／stale 2）；`host-chain-supply` 的 2 条红与 `task-breakdown-requirements-handoff` 的 1 条红修好；规划档、规划宿主、状态口径三件各一条能判真假的结论。 |
| 操作 | T001 建基线五件并录四套件；T002 把 CARD 指到归档；T003 断言第 0 条声明的顺序（P9 后）；T004／T005 写两份未覆盖记录；T006 写状态读法与 6 行草案。六任务串行，后写者先读前写者当前字节。 |
| 成立条件 | 开工就绪表 16 条命令有真实读数；归档卡存在；P9 落盘后才开 T003；四套件当前读数按 2／1／9／23 记，不冒充 0。 |
| 成败信号 | 成功＝改后两条命令 exit 0、回退／坏例必再红、`--self-test` 五例 0／1／2／2／2、三份记录可被陌生人读出四问；失败＝改后仍红、回退仍绿、新红被写进 expected、未覆盖被写成已解决。必须失败的坏例：CARD 指回活路径 → 2 failed；删 `开工先核` 从句 → E02 测试红。 |
| 真跑或替代边界 | 机器面只证「失败名可复现、可差集、会报 stale」与「两条测试按当前声明的对象判」；不证红的原因正确、不证规划级真实会话存在、不证状态行内容对错。三件人判项按验收 4–6 的观察协议执行。 |
| 执行者与原件 | 执行者 `p31-baseline-author`／`p31-test-fixer`／`p31-gap-author`／`p31-rule-author`；原件在 `$TASK/quality/evidence/baseline/` 与 `$TASK/quality/evidence/acceptance/AC-31b/`；收敛推导在 `quality/evidence/converge/P11/`。 |

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R31 的 E01–E07＋C-11，七列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋三槽 |
| 开始前读什么？ | written | 锚点表 12 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集＋定序写主＋共享写者 |
| 每张任务卡怎么写？ | written | T001–T006 |
| 这一 Phase 怎么验收？ | written | 验收 1–7，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 交 P7 回归网、主会话与下一任务执行者 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 收敛推导与读数原件在 `quality/evidence/converge/P11/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：四个回归套件各有一份「命令＋失败名＋退出码＋测试文件指纹」的基线，机判三种终态
  （match 退 0／new red 退 1／stale 退 2）；`host-chain-supply` 的 2 条红与
  `task-breakdown-requirements-handoff` 的 1 条红修好，同命令转绿；规划档、规划宿主、状态口径
  三件各有一份能当场打开、能判真假的结论（两件具名未覆盖，一件读法＋四处反例）。
- **非目标**：不写 spec 与 AC 终稿；不改 `phases/index.md`；不改产品代码（`run-checks.mjs`、
  `check-stage-steps.mjs`、`stage-runtime.mjs`、`new-feature-material.mjs` 一行不动）；
  常态不写 `skills/task-breakdown/SKILL.md`（当前写主是 P9；T003 的四个坏例是唯一受控临时写窗口，见写集表例外）；不修 U-025 与 23 红本体；
  不把基线接进 CI 或 `run-checks`；不追改归档任务的 `spec.md`／`decision-log.md` 正文。
- **与相邻 Phase 的区别**：P27（P7 包）铺「摘掉一道门就有人拦」的回归网；P29／P30 装需求闸与
  研究门；P24／P25／P26 装规划步门。**P31 只做两类事：把已经存在的红变成可判基线并修掉两条过期测试；
  给三件前置缺口各一条可核结论。** 它不新增门、不改门、不重做 P9/P10 的判据。
- **依据**：
  - 需求 R31：`quality/evidence/requirements/consolidated-42.md:319`；E03 原句所在合并需求件
    `quality/evidence/requirements/clean-architecture-planning-verify-20261212-merged-requirements.md:277`（下文简称 `merged-requirements`）；意图翻译
    `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:383-400`；
    七件逐行 `quality/evidence/requirements/clean-architecture-planning-verify-20261212-requirements-handoff.md:144-150`。
  - 包定义与设计指令：`package-context-pack.md:491-531`（第 6 项「先答测试过期还是功能坏了」「逐条复跑并保原输出」
    「基线写成可机读形状」）。
  - 原始调研（只作旧读数对照，本卡读数一律本次重跑）：`quality/evidence/research/2026-12-12-005-phase-level-quality-audit.md:145-160`（P0 表）、
    `:200-215`（命令与退出码）、`:168-170`（9 红／23 红）。
  - 本卡写前实跑（原件 `quality/evidence/converge/P11/05-readiness.txt`）：
    - `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs` → **exit 1；2 failed / 9 passed (11)**，
      两条都是 `ENOENT`：`specs/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md`。
    - `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs` → **exit 1；1 failed / 27 passed (28)**，
      缺字面 `开工先读两份原件`（当前第 0 条是「开工先核…再读两份原件」）。
    - `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs` → **exit 1；9 failed / 253 passed (262)**，9 名逐条落盘。
    - `npx --no-install vitest run tests/contract/make-decision-flow.test.mjs` → **exit 1；23 failed / 10 passed (33)**，23 名逐条落盘。
    - 归档卡真实存在：`specs/archive/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md`
      59,536 B，`sha256=e84d33017c036b61eff838ef90ac41768f54b743e1f0e43ac9952d254a3f652b`；
      `grep -rn "P4-normal-small-host" tools runtime src workflows tests | grep -v specs/archive` = **1 行**，就是 `tests/contract/host-chain-supply.contract.test.mjs:27` 的 `CARD` 常量；产品代码（tools／runtime／src／workflows）0 命中，测试侧只有这一处读者（`05-readiness.txt` §2）。
    - E03 的两个生效点有绿例：`P4_CHAIN_EVIDENCE_DIR=/tmp/p11-raw/chain npx --no-install vitest run
      tests/contract/host-chain-supply.contract.test.mjs -t "段 1–3"` → exit 0，证据输出第 47 行
      `new-feature: applies=true gaps=0`（`--stage=make-decision` 的材料检查）；同文件「段 4–5」绿例证明
      `run --action=execute` 首步用同一材料门（游标 0→1）。
    - 首写前不可判有原句：`tools/cli/run-checks.mjs:1038` 打印「本次只核 decision-log 可读…不判阶段完成」，
      `:1039` `return 'partial'`；`spec.md` 出现后才走到 `validatePostPhaseContract`（`:1055`）。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R31／E01 host-chain 2 红 | 「3 条恒红基线化或修掉：`host-chain-supply` 2 条（CARD 指活路径）」（`display:395` 原句） | `display:383-400`；`handoff:144` | 测试读的那张卡已经随 T004 收尾搬进 `specs/archive/`，指针跟过去就绿；这不是门坏了。 | `p31-test-fixer`｜T001 之后｜拿测试常量与归档卡｜看到同命令 0；回退指针必须再红｜不改归档卡 | T002 |
| R31／E02 handoff 1 红 | 「`task-breakdown-requirements-handoff` 1 条（T006 P3 改文案未改测试）」（`display:395`） | `display:395`；`handoff:145` | 第 0 条多了一句「先核方案调研认可，再读两份原件」；测试还在找旧句。断言要跟「声明的顺序」，不是跟某一版文案。 | `p31-test-fixer`｜P9 落盘后｜拿第 0 条当前字节与测试断言｜看到顺序三件齐、旧句反例不在｜不改方法正文 | T003 |
| R31／E03 规划档 | 「T004 P3 接线（用户已选）」（`merged-requirements:277`） | `display:383-400`；`display:540` | 判定在「spec 存在后的材料检查」与「build-code 开工核对」两处真实生效；首写前没有可判材料，不是漏接。用户答复原件缺失，不冒充。 | `p31-gap-author`｜T003 之后｜拿两个生效点命令与首写前原句｜看到两处各有读数、未覆盖有 owner｜不改产品 | T004 |
| R31／E04 规划宿主 | 「T006 P3 规划宿主真实回放（unavailable→回执）」（`handoff:147`） | `display:383-400`；`AC-RULES-009/semantic-final.md:5` | 本任务档位是普通，不能冒充规划级会话；回执只能由下一次真实规划级任务补。 | `p31-gap-author`｜T004 之后｜拿 T006 P3 判词与本任务档位｜看到「为什么本任务不能关」与「下次补什么字段」｜不用夹具 | T005 |
| R31／E05 状态口径 | 「状态字段口径钉死：以判词/任务根为准，不以 spec 状态为准」（`handoff:148`） | `display:383-400`；四处反例见 `05-readiness.txt` §5 | 状态行只是索引；成熟度与验收结论以判词与任务根原件为准。四处反例要按当前字节逐处可开。 | `p31-rule-author`｜T005 之后｜拿四处状态行与相反原件｜看到读法一句＋四处两边行号｜不抢写 decision-log | T006 |
| R31／E06 9 红基线 | 「`check-stage-steps.test.mjs` 9 红（U-025、BREAKDOWN-GATE 第 4 步、ESCAPE、6 条 CONTENT）」（`research-005:169`） | `handoff:149`；`research-005:169` | 9 条旧债逐名入基线，不修；新出现第 10 条要能被差集抓到。 | `p31-baseline-author`｜T001｜拿 9 名与文件指纹｜看到 known-red 条目、check 退 0｜不把 9 条写成 1 句「有旧红」 | T001 |
| R31／E07 23 红基线 | 「`make-decision-flow.test.mjs` 23 红（卡内记基线红）」（`research-005:170`） | `handoff:150`；`research-005:170` | 23 条 TCR 旧账逐名入基线，不修。 | `p31-baseline-author`｜T001｜拿 23 名与文件指纹｜看到 known-red 条目｜不修本体 | T001 |
| C-11 状态与真实材料一致 | 「用户要看得到『现在到哪、下一步做什么』；状态必须与真实材料一致」（`consolidated-42.md:273`） | 同左；`display:403` 附近 | 状态字段与判词冲突时，以判词与任务根原件为准；这条读法就是 C-11 的可判形态。 | `p31-rule-author`｜T006｜拿四处反例｜看到读法可判｜不改状态行正文 | T006 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

- **D1 CARD 改归档路径**：源＝`handoff:144`（E01 原句「CARD 指归档路径」）＋归档卡真实存在（本次 `ls`/`sha256` 读数）。
- **D2 位置断言（判先后，不判各自在场）**：源＝`handoff:145`（E02「T006 P3 改文案未改测试」）＋
  `skills/task-breakdown/SKILL.md:40` 当前句的「先核…再读两份原件…两份原件都 active 后」三件＋
  `dc766f6b` 的 diff（只加前置从句）＋现有测试 `:119` 的否定断言（`拿到全部原始需求后`，沿用不新造）。
  四条独立包含断言会把「三段倒序排列」判绿，所以必须比位置：`indexOf("开工先核")` 与 `indexOf("再读两份原件")`
  都 ≥0 且前者小于后者；`indexOf("再读两份原件")` 也必须小于 `indexOf("两份原件都 active 后")`；
  并**排除** `需求清单`（把「先读需求清单，再读两份原件」拦掉）。
- **D3 E03 两个生效点**：源＝`handoff:146`（「接线或具名未覆盖（owner/恢复条件）」）＋`run-checks.mjs:1068`
  与 `:1038-1039` 的当前字节＋`host-chain` 段 1–3／4–5 两个绿例。
- **D4 E04 未覆盖**：源＝`handoff:147`＋`AC-RULES-009/semantic-final.md:5` 的 `unavailable` 原句＋
  `specs/clean-architecture-planning-verify-20261212/decision-log.md:5`（`:7` 同证；本任务档位普通）。
- **D5 E05 读法**：源＝`handoff:148`＋`research-005:145-160`（P0-4 原句）＋四处当前字节反例（`05-readiness.txt` §5）。
- **D6 基线 JSON＋比对器**：源＝`handoff:149-150`（E06/E07「记基线」）＋`display:388`（「命令＋失败名＋退出码」）
  ＋`display:389`（反例「没有失败名与退出码」）＋`package-context-pack.md:508`（「基线写成可机读的形状（命令、失败名、退出码、时间、commit）」）。
- **D7 顺序（P9 后落、按执行时字节重录）**：源＝`P9/03-converge.md:77`（P9 改第 0 条）与 `:81`
  （「handoff 1 个已登记红不变」）＋本次四个套件文件的 `sha256` 读数。

没有一条是「为工具好跑而加」的：没有新 CLI、没有新 config、没有新 schema 版本、没有新门；
基线五件只存在于任务证据区。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删「四套件基线」→ 9 红与 23 红重新变回「有旧红」三个字，E06/E07 与 `display:389` 的反例同时受损。
- 删「CARD 改归档路径」→ `host-chain-supply` 2 条恒红继续挡证据链，E01 未解决。
- 删「E02 断言顺序三件」→ 测试继续找旧句，1 条恒红继续；若改成删断言求绿，则 E02 的「测试保护语义」被删掉，受损。
- 删「E03 两个生效点记录」→ 下一位作者会按「规划档没接线」去加第二道判定，E03 反而被做坏。
- 删「E04 未覆盖记录」→ `unavailable` 被读成「已验证」，E04 说谎。
- 删「E05 读法」→ 四处自证状态继续被当供件成熟度，E05 未解决。

### 三、派发前先做内部调研（完整推导在 `P11/03-converge.md` 第二节，此处只留判词）

- **本来就有**：归档卡、测试的三组断言、第 0 条的当前语义、两个生效点（材料检查与 build-code 开工核对）、
  T006 P3 的 `unavailable` 判词、四处状态反例。
- **没接线**：测试指针没跟归档；测试字面没跟第 0 条；T004 的 AC 段内有一句局部口径（`spec.md:271` 结尾），但没有跨任务的统一读法、也没覆盖 T005/T006/T003；没有红基线机制。
- **用错**：把「规划档」当成「必须在 spec 首写前有调用点」；把 `spec.md` 状态行当验收结论。
- **本来没有**：可机判的红基线（命令／失败名／退出码／文件指纹／owner）；规划级真实会话回执；
  E03 的用户答复原件。

### 四、明令禁止的形态

- 禁止把**新红**加进 `expected_failures` 让 check 变绿；基线只收「执行时已经红、且已有 owner 的旧红」。
- 禁止用**夹具或普通档会话**冒充 E04 的规划宿主回执；禁止把 T006 P3 的受控夹具当宿主证据。
- 禁止把 E03 写成「整项已解决」或「规划档没接线」；canonical 措辞是「两个生效点兑现了『接线』这一项；首写前那一刻未覆盖」——允许前半句（lead 答复原话），禁止把后半句省掉。
- 禁止为让 E02 变绿而**删掉顺序三件断言**或**改 `skills/task-breakdown/SKILL.md`**（P9 写主）。
- 禁止把基线比对器接进 `run-checks`／CI／`vitest.config.mjs`；它是任务证据区工具。
- 禁止在 `spec.md`／`phases/index.md`／`decision-log.md` 上写字；E05 只交草案。

## 方案与取舍、代价、怎么退

- **选定**：先基线化再修（组 A2）＋JSON 基线绑文件指纹（组 B3）＋E03/E04 具名未覆盖（C2／D3）＋E05 交读法草案（E3）。
- **被否一（更简）**：只保存四份静态失败清单，不写比对器。少一个脚本；但「新红能与基线差集」只能靠人眼，也判不出 stale，
  等于把 E06/E07 退回「有旧红」式交代，P-004 的假绿风险重演。**不采用**；代价是接受一个约 100 行的任务级脚本。
- **被否二（更快）**：先修红再建基线（组 A1）。少一次 record；但修的过程没有对照，修出新红与本来就红分不开，
  「红不增」无法证明。**不采用**。
- **被否三（更贴字面）**：E03 真接进 `run-checks.mjs`（组 C1）。满足「接线」两个字；但用户答复原件缺失（等于替用户补选择）、
  首写前没有可判材料（会造一个永远绿的假门）、扩写集到产品与 move-map。**不采用**（lead 2026-12-13 答复 A）。
- **接受什么代价**：四套件基线会随 P9/P10 改被测套件而 stale，需要重录；三份记录是人判件，不冒充机器通过。
- **怎么退**：①只回退两处测试改动——`git checkout -- tests/contract/host-chain-supply.contract.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`
  （或用 T001 记录的前后 sha 逐行反向改两行）；②删除任务证据区新增的 `baseline/` 与 `acceptance/AC-31b/` 目录；
  ③产品代码 0 改动，无生产回滚。回退后的失败后果＝回到今天的 2／1／9／23 红，R31 的 E01–E07 全回「待做」，不牵连别的包。
- **什么会让本卡被推翻**：若 P9 落盘后的第 0 条不再要求「先核认可、再读两份原件」，E02 的前提（顺序）不成立，
  T003 必须按新声明重导；重做单元＝本卡 T003 与第 0 条作者（P9）。若用户改口要求 E03 真接线，重做单元＝主会话＋新开接线包，T004 记录作废。

### 五、本 Phase 的无源增量自查

| 增量 | 源 | 结论 |
| --- | --- | --- |
| `red-baseline.json` 的 11 个字段 | `command`／`file`／`file_sha256`／`exit`／`total`／`passed`／`expected_failures` ← `display:388`＋包定义第 5 项；`state`（known-red→green）← R31「基线或已修」；`owner`／`reason`／`source` ← `research-005:145-160` P0 表的「归属／建议／证据」三列 | 有源 |
| `check-red-baseline.mjs` 的三种终态 | `display:388`（命令＋失败名＋退出码）＋「新红能与基线差集」（包定义第 7 项） | 有源 |
| `file_sha256` 字段 | 「不要照抄旧读数」＋本次四文件 sha 读数；用于判 stale | 有源（防旧读数的直接手段） |
| E03 的两个生效点 | `run-checks.mjs:1068`／`:1038-1039`＋两个绿例 | 有源 |
| E04 的回执字段清单 | `AC-RULES-009/semantic-final.md:5`（判词只写 unavailable）＋本次 gap 分析 | 字段是**建议补齐项**，不是已有合同；卡里明写「建议」，不写成既有字段 |
| E05 的四处反例 | `research-005:145-160` 四处候选＋本次逐处重读（其中 T003 的行号由调研的 `:16` 更正为当前 `:16` 的正文，内容一致） | 有源；行号以本次读数为准 |
| 「6 行草案」 | `handoff:148`（口径钉死）＋decision-log 单写主 | 有源 |

## 这一 Phase 交出什么？

**一句可判的结果**：跑同一套命令时，四个套件各自对得上基线（match 0／new red 1／stale 2）；
`host-chain-supply` 与 `task-breakdown-requirements-handoff` 两条命令从 exit 1 变 exit 0；
三件前置缺口各有可打开的结论，且没有一件把「未覆盖」写成「已解决」。

**成立条件（开工即成立，不是完成条件）**：

- 工作树是 `…/workflowhub-clean-architecture-planning-verify-20261212`，HEAD `55dc65c1`；
- 任务根可写：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`
  （下称 `$TASK`），`quality/evidence/` 可建子目录；
- 归档卡在 `specs/archive/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md`；
- `P9`（P29 卡）已落盘或落盘后再开工 T003；本卡不替 P9 写第 0 条。

**改动前后**：

| 面 | 今天 | 本 Phase 后 |
| --- | --- | --- |
| host-chain-supply | exit 1，2 failed（ENOENT 活路径） | exit 0，11 passed；回退指针必再红 |
| task-breakdown-requirements-handoff | exit 1，1 failed（缺旧字面） | exit 0，28 passed；删前置或改「读需求清单」必再红 |
| check-stage-steps | exit 1，9 failed（无基线） | 同一读数，进基线 `known-red`；第 10 条出现时 check 退 1 |
| make-decision-flow | exit 1，23 failed（无基线） | 同一读数，进基线 `known-red`；新红同上 |
| 规划档 / 规划宿主 / 状态口径 | 三件只有散落说法 | 三份可核记录（两份未覆盖、一份读法＋四处反例） |

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | `55dc65c1…`（与本卡写前一致；不一致则按新 HEAD 重录基线） | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-baseline-author` |
| `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs` | 1 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs` | 1 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs` | 1 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-baseline-author` |
| `npx --no-install vitest run tests/contract/make-decision-flow.test.mjs` | 1 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-baseline-author` |
| `shasum -a 256 <四个测试文件>` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-baseline-author` |
| `grep -n "const CARD" tests/contract/host-chain-supply.contract.test.mjs` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `grep -rn "P4-normal-small-host" tools runtime src workflows tests`（结果不含 `specs/archive`） | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | p31-test-fixer |
| `ls -l specs/archive/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `sed -n "40p" skills/task-breakdown/SKILL.md` | 含「开工先核…再读两份原件」 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `sed -n "117p" tests/contract/task-breakdown-requirements-handoff.test.mjs` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-test-fixer` |
| `grep -n "return 'partial'" tools/cli/run-checks.mjs` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-gap-author` |
| `grep -n "new-feature: applies=true" tools/cli/run-checks.mjs` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-gap-author` |
| `P4_CHAIN_EVIDENCE_DIR=<临时目录> npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs -t "段 1–3"` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-gap-author` |
| `npx --no-install markdownlint-cli2 "specs/clean-architecture-planning-verify-20261212/phases/P31-red-baseline-and-p0-closeout.md"` | 0 | `quality/tests/2026-12-13-051-readiness-p31.json` | 人判 | `p31-baseline-author` |
| `shasum -a 256 tests/contract/host-chain-supply.contract.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` | 0 | `quality/tests/2026-12-14-052-readiness-p31-16.output` | 机器 | `p31-test-fixer` |

最后一条是 2026-12-15 为收口 readiness 补的只读机器探针：`shasum` 对基线要修的两套测试文件取摘要，
证明测试文件指纹仍在基线登记的字节；由 build-code 开工入口（`run --action=execute`）真跑并落 receipt/output。

## 这一 Phase 给谁用，什么时候用？

给「这次跑红到底是不是我弄的」这类判断用：动手前后各跑一次基线，差集为空就与你无关，多出来的名字当场点名。

- **谁**：下一位执行者、P7 回归网作者、本任务收口读者。
- **什么时候**：任何一次跑这四个套件之前和之后；P9/P10 改动落地后第一次跑之前（先看 stale）。
- **拿什么**：`$TASK/quality/evidence/baseline/red-baseline.json` 与 `check-red-baseline.mjs`。
- **期望看到**：`match`（退 0）、`NEW RED:`（退 1，逐名）、`baseline stale`（退 2，要求重录）。

## 开始前读什么？

| 锚点 | 为什么现在读 |
| --- | --- |
| `tests/contract/host-chain-supply.contract.test.mjs:27`、`:61`、`:345`、`:351` | 三处读 CARD 的位置；改常量前先确认没有别处硬编码活路径 |
| `tests/contract/task-breakdown-requirements-handoff.test.mjs:14-30`、`:115-121` | `clause`／`clause0` 与四条断言；改前先读当前断言全文 |
| `skills/task-breakdown/SKILL.md:38-72`（第 0 条） | 当前声明的顺序；E02 断言的对象 |
| `tools/cli/run-checks.mjs:1028-1046`、`:1055`、`:1068` | 规划档「首写前不可判」与「spec 后判」的原句与行号 |
| `runtime/stage/new-feature-material.mjs:349`（`resolveNewFeatureApplicability`） | E03 判定的函数本体；只读不改 |
| `specs/archive/clean-architecture-new-feature-default-20261210/phases/P4-normal-small-host.md` | 归档卡；E01 的读取对象 |
| `phases/P29-requirements-discovery-gate.md`、`phases/P30-solution-gate-and-research-quality.md` | 同批在途包的边界；E02 的串行对象 |
| `quality/evidence/converge/P9/03-converge.md:77`、`:81` | P9 会改第 0 条、且明说 handoff 1 红不变 |
| `quality/evidence/research/2026-12-12-005-phase-level-quality-audit.md:145-160`、`:200-215` | P0 原句与旧读数；只作对照，不照抄 |
| `quality/evidence/requirements/clean-architecture-planning-verify-20261212-requirements-handoff.md:144-150` | E01–E07 七行原文 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:383-400`、`:540` | 意图四件与 E03 缺口登记 |
| `package-context-pack.md:491-531` | 包定义、推荐、设计指令、风险、交付 |

## 每个文件由谁改，先做什么？

| 文件 | 三态 | 写主 | 先做什么 |
| --- | --- | --- | --- |
| `$TASK/quality/evidence/baseline/check-red-baseline.mjs` | 新增 | `p31-baseline-author` | 先写 `--self-test`（五份临时夹具＋逐例打印），再写 record／check |
| `$TASK/quality/evidence/baseline/red-baseline.json` | 新增 | `p31-baseline-author` | 在 HEAD `55dc65c1` 上 record 四套件 |
| `$TASK/quality/evidence/baseline/README.md` | 新增 | `p31-baseline-author` | 写四条命令、三种终态、owner、删除条件 |
| `tests/contract/host-chain-supply.contract.test.mjs` | 修改 | `p31-test-fixer` | 改 `:27` 常量＋注释；不动其余断言 |
| `tests/contract/task-breakdown-requirements-handoff.test.mjs` | 修改 | `p31-test-fixer` | 改 `:115-121` 四条断言＋注释；不动其余用例 |
| `$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`） | 新增 | `p31-gap-author` | 先跑两个生效点命令，再写四件 |
| `$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`） | 新增 | `p31-gap-author` | 先读判词原句与本任务档位，再写四件 |
| `$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`） | 新增 | `p31-rule-author` | 先逐处重读四处反例，再写读法与草案 |
| `skills/task-breakdown/SKILL.md` | 只读（T003 坏例窗口例外） | P9（常态） | 执行 T003 前 `grep -n "开工先"` 读当前字节；四个坏例各自「记 sha→临时改→跑红→立即恢复→核 sha 相等」，窗口内不落盘、不与 P9 并发写；若窗口内发现 P9 字节变化，停 T003 按新字节重导 |
| `tools/cli/run-checks.mjs`、`runtime/stage/new-feature-material.mjs`、`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs` | 只读 | P4/P6/P9/P10/P19 | 只引行号，不改 |
| `spec.md`、`phases/index.md`、`decision-log.md` | 只读 | 主会话 | E05 只交草案，不写 |

**定序写主**：T001→T002→T003（P9 落盘后）→T004→T005→T006 串行；同一时刻只有一位持笔者写任务证据区。
**共享写者**：两个测试文件本包独占；`skills/task-breakdown/SKILL.md` 的写主是 P9，本包只读；
`run-checks.mjs` 等四个产品文件本包只读。后写者开工前重读前写者当前字节（本卡已在 T003 写明）。
**合并责任**：T001 的基线是 T002／T003 的前置（没有基线，修红无法证明「红不增」）；
T003 依赖 P9 落盘；T004–T006 只依赖 T001 的基线判读，不互相依赖。

## 每张任务卡怎么写？

### 任务 1：先建可机判的红基线（四套件，绑文件指纹）

为什么做：今天四个套件共有 35 条红（2＋1＋9＋23），但没有任何一份材料能回答「这条红是不是本来就有的」；
调研只留了「2 条 / 1 条 / 9 红 / 23 红」的计数（`research-005:145-170`），没有逐名与退出码。
R31 要的正是这个：没有基线，后面的绿信号不可判。
谁在什么时候用：`p31-baseline-author`｜T002 之前｜拿四个套件的当前读数｜看到每套一条 known-red 条目、
check 退 0、新红退 1、stale 退 2｜不改测试、不改产品。
交付什么：`$TASK/quality/evidence/baseline/` 五件——`red-baseline.json`（当前基线）、
`red-baseline.first.json`（首次记录的**不可变副本**，此后只读）、`revisions.jsonl`（每次重录追加
`{at, from, to, reason, command}`）、`check-red-baseline.mjs`、`README.md`；四套件各一条条目，
含 `command`、`file`、`file_sha256`、`exit`、`total`、`passed`、`expected_failures[]`（逐名）、
`state`、`owner`、`reason`、`source` 十一项；E01/E02 两条先记 `known-red`，修完后由 T002/T003 改 `green`。
**重录只能走 `--re-record --reason=<为什么>`**：旧值先追加进 `revisions.jsonl`，`red-baseline.first.json` 永不重写；
`--self-test` 逐例打印 `case=<名> expected=<码> actual=<码>` 五行。
**判法写死为相等**：`match`＝实际失败名集合与 `expected_failures` 完全相等、`total`／`passed` 与条目一致、
且 vitest 退出码与条目 `exit` 一致；`NEW RED`（实际多出）退 1；**实际少一条（旧红被修好）也退 2 `stale`**，
要求重录，不许静默 `match`；套件加载失败（非 0 退出但解析出 0 条 assertionResults）退 2，不许当成 0 红。
不做什么：不修任何红；不把 9/23 红的名字合并成类别；不改 `vitest.config.mjs`；不接 CI。
前置：开工就绪表 1–6 行有读数；任务证据区可写。
怎么做：先写 `--self-test`——五份临时夹具断言三终态：①match→0；②多一个名字→1；③少一个期望名→2（`stale`）；
④错 `file_sha256`→2；⑤模拟加载失败（非 0 退出、0 条 assertionResults）→2。跑一次必须退 0，
且逐例打印 `case=<名> expected=<码> actual=<码>` 五行（判读者读这五行，不看「退 0」一句）。
再写 record（`--reporter=json --outputFile` 取 `assertionResults[].fullName`，只收 `status==="failed"`），
按 HEAD 录四套件；最后写 README 的四条命令、三种终态与「不许把新红加进 expected、少红要重录」。
怎么验收：验收 1。
证据：`$TASK/quality/evidence/baseline/`（`self-test.output`、`record.output`、`check.output`）。
下游（含何时停）：T002 修完 E01 后把该条目改 `green` 并重录 `file_sha256`；若 record 读到的失败名与
`05-readiness.txt` 不一致，停 T001，先查是不是 P9/P10 已改套件（那就按当时字节重录并在 README 记差异）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-31／E06、E07；spec 编号：FR-P31-001、FR-P31-006；AC-P31-001；本卡验收 1
- **输入**: `05-readiness.txt` §1（四套件读数）、§6（文件 sha）；`display:388-389`；`package-context-pack.md:508`
- **文件 / 符号**: `$TASK/quality/evidence/baseline/check-red-baseline.mjs`（新建）、`red-baseline.json`（新建）、`README.md`（新建）；符号：`record`／`check`／`--self-test`、`expected_failures`、`file_sha256`
- **动作**: 写 self-test 五例（逐例打印）→ 写 record／check（相等判＋少红／加载失败皆 stale）＋first／revisions → 录四套件 → 写 README
- **使用场景**: `p31-baseline-author`｜T002 之前｜四套件读数（`$TASK/quality/evidence/baseline/check-red-baseline.mjs`）｜每套一条 known-red、三种终态可跑｜不修红
- **输出 / 失败**: 输出 JSON＋脚本＋README 与三份读数；失败是「record 只记计数不记名」或「check 把新红判绿」
- **边界 / 禁止改动**: 四个测试文件、产品代码、`vitest.config.mjs`、`run-checks`；基线五件不进产品仓
- **依赖**: 无（本卡首个任务）；包 9／包 10（Phase P29／P30）若已改套件，按当时字节重录
- **测试层级 / 技能**: 任务证据区自检（`--self-test`）＋真跑；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 四个真实套件＋`/tmp` 下五份临时基线夹具（match／多一名／少一名／错指纹／加载失败，不写仓库）
- **RED/GREEN 门禁命令**: `node $TASK/quality/evidence/baseline/check-red-baseline.mjs --self-test && node $TASK/quality/evidence/baseline/check-red-baseline.mjs check`
- **预期退出码**: RED nonzero（多一个失败名退 1／少一个期望名退 2／file_sha256 改错退 2／加载失败退 2）；GREEN 0（self-test 0；check 0 match）
- **RED 目标失败**: ORACLE-P31-T001；多一个失败名必须退 1；少一个期望名（旧红被修好）必须退 2 `stale`；`file_sha256` 改错退 2；加载失败（非 0 退出、0 条 assertionResults）退 2——四例都在 self-test 内
- **GREEN 判定器**: ORACLE-P31-T001；self-test 逐例打印五行 `case=… expected=… actual=…`（0／1／2／2／2）且整体退 0；check 对四套件退 0 且逐条打印 `match`（相等，不是子集）
- **证据**: `$TASK/quality/evidence/baseline/`
- **覆盖上限**: 只证明「当前四个套件的失败名集合可复现、可比对、能判 stale」；不证明红的原因正确，不证明修后不回归（T002/T003 各管一条）
- **停止 / 恢复**: record 读数与 `05-readiness.txt` 不一致即停，先归因（P9/P10 改动就重录并记差异）；self-test 任一例不符即停，先修比对器
- **完成**: 前置＝开工就绪表 1–6 条读数；完成条件＝五件落盘、`sha256(red-baseline.first.json)` 与 `sha256(red-baseline.json)` 相等、self-test 五行齐且退 0、check 退 0、四套件名字与本次读数逐字一致、`expected_failures` 与首次 record 完全相等

### 任务 2：把 `host-chain-supply` 的 CARD 指到归档路径

为什么做：`:27` 的 `CARD` 指活路径，而该目录已由 T004 收尾提交 `fc6f0b9f` 移进 `specs/archive/`；
两条红都是 `ENOENT`，不是门坏了（同文件另 9 条绿例继续证明门功能）。移动前后字节相同：`fc6f0b9f^` 的活路径 blob 与归档卡当前 sha 都是 `e84d3301…`（`05-readiness.txt` §2），改指针不改被读内容。
谁在什么时候用：`p31-test-fixer`｜T001 之后｜拿测试常量与归档卡｜看到同命令 0；回退指针必须再红｜不改归档卡。
交付什么：`:27` 常量改为归档路径；常量上方一行注释记「2026-12-13 P11：T004 收尾 `fc6f0b9f` 把该目录移进
`specs/archive/`；指针跟归档，不要再指回活路径」；基线里 host-chain 条目改 `green`＋`expected_failures: []`，
重录 `file_sha256`。
不做什么：不改归档卡；不把卡复制回活路径；不动同文件其余断言。
前置：T001 完成；归档卡存在（就绪表第 8 行）。
怎么做：先记录改前读数（2 failed，exit 1）；改常量；跑同命令（11 passed，exit 0）；再把常量临时改回活路径，
跑同命令必须 2 failed；恢复；`sha256` 对照；更新基线条目并 check。
怎么验收：验收 2。
证据：`$TASK/quality/evidence/baseline/acceptance/AC-31a/E01/`（`before.output`、`after.output`、`reverted.output`、`sha256.txt`）。
下游（含何时停）：T003 改另一条红；若 `reverted.output` 仍是 0，停 T002——说明测试没在真读卡，先查断言是否被别的改动架空。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-31／E01；spec 编号：FR-P31-002；AC-P31-002；本卡验收 2
- **输入**: `tests/contract/host-chain-supply.contract.test.mjs:27`、`:61`、`:345`、`:351`；归档卡 `sha256=e84d3301…`
- **文件 / 符号**: `tests/contract/host-chain-supply.contract.test.mjs`（只改 `CARD` 常量与一行注释）；符号：`CARD`、`cardEvidenceDirs`、`supplyReadback`
- **动作**: 记改前 → 改常量 → 跑绿 → 回退指针跑红 → 恢复 → 更新基线
- **使用场景**: `p31-test-fixer`｜T001 之后｜测试常量与归档卡（`tests/contract/host-chain-supply.contract.test.mjs`）｜看到 0；回退再红｜不改卡
- **输出 / 失败**: 输出三份 output 与 sha 对照；失败是「改后仍红」或「回退仍绿」
- **边界 / 禁止改动**: 归档卡、产品代码、同文件其余断言、`specs/clean-architecture-planning-verify-20261212/` 下任何文件
- **依赖**: T001
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 真实归档卡（不建夹具）
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs`
- **预期退出码**: RED 1（改前；回退）；GREEN 0（改后）
- **RED 目标失败**: ORACLE-HOST-003；回退到活路径后必须 2 failed（证明断言仍在读这张卡）
- **GREEN 判定器**: ORACLE-HOST-003；改后 11 passed；`sha256` 前后对照只变测试文件
- **证据**: `$TASK/quality/evidence/baseline/acceptance/AC-31a/E01/`
- **覆盖上限**: 只证明指针与归档一致；不证明卡内容正确（卡内容归 T004）
- **停止 / 恢复**: 改后仍红即停，先读新 ENOENT／断言差异；回退仍绿即停，先查断言是否被架空
- **完成**: 前置＝T001；完成条件＝三份 output、基线条目 `green`、check 退 0

### 任务 3：让 `task-breakdown-requirements-handoff` 断言第 0 条声明的顺序

为什么做：`skills/task-breakdown/SKILL.md:40` 现在是「开工先核…再读两份原件、核版本、S1–S8 任一命中就停」，
测试 `:117` 仍找旧句「开工先读两份原件」；改动来自 T006 P3 `dc766f6b`（只加前置从句，`再读两份原件` 保留）。
R31 要的是「修测试指针与断言」，不是把方法正文改回去。
谁在什么时候用：`p31-test-fixer`｜P9 落盘后｜第 0 条当前字节与测试断言｜看到顺序三件齐、旧句反例不在｜不改方法正文。
交付什么：`:115-121` 改为**位置断言**——`clause0.indexOf("开工先核")` 与 `clause0.indexOf("再读两份原件")`
都 ≥0 且前者小于后者；`indexOf("再读两份原件")` 小于 `indexOf("两份原件都 active 后")`；
`clause0` 不含 `拿到全部原始需求后`（沿用现有 `:119` 的否定断言）且不含 `需求清单`；
两份原件文件名断言保持；加注释说明「断言的是声明的顺序，不是冻结文案」；
基线里 handoff 条目改 `green`＋`expected_failures: []`，重录 `file_sha256`。
不做什么：除 T003 四个坏例的受控临时写窗口外不改 `skills/task-breakdown/SKILL.md`；不删顺序断言；不把断言放宽成「只判非空」。
前置：T001 完成；**P9（P29 卡）已落盘**——可观察标记：`shasum -a 256 skills/task-breakdown/SKILL.md` 不等于本卡写前值 `0583d5a86c31adb4a095192fad59f2f87bdf2b0e257accc71b3efeb2e7350629`，或 `git log -1 --format=%h -- skills/task-breakdown/SKILL.md` 不是 `dc766f6b`；满足其一后 `grep -n "开工先"` 读当前句。
怎么做：先读第 0 条当前字节并记 sha；记改前读数（1 failed）；改四条断言；跑同命令（28 passed）；
再做四个坏例：①把正文的 `开工先核` 从句删掉 → 必须红；②把 `再读两份原件` 改成 `读需求清单` → 必须红；
③把两段倒序（`再读两份原件` 移到 `开工先核` 之前）→ 必须红（位置断言独有）；④在段首插入
「先读需求清单，再读两份原件」→ 必须红（否定断言独有）；每次恢复后 sha 必须与原文相等；
更新基线并 `check`。
怎么验收：验收 3。
证据：`$TASK/quality/evidence/baseline/acceptance/AC-31a/E02/`（`clause0.sha256.txt`、`before.output`、`after.output`、`no-prerequisite.output`、`loose-list.output`、`reordered.output`、`loose-first.output`）。
下游（含何时停）：T004 写 E03 记录；若 P9 把顺序改成别的写法，按同一「顺序三件」重导断言并在卡里记差异，不删三件。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-31／E02；spec 编号：FR-P31-002；AC-P31-003；本卡验收 3
- **输入**: `tests/contract/task-breakdown-requirements-handoff.test.mjs:14-30`、`:115-121`；`skills/task-breakdown/SKILL.md:38-72`；`P9/03-converge.md:77`、`:81`；`git show dc766f6b -- skills/task-breakdown/SKILL.md`
- **文件 / 符号**: `tests/contract/task-breakdown-requirements-handoff.test.mjs`（只改 `:115-121` 四条断言与一行注释）；符号：`clause0`
- **动作**: 读第 0 条 sha → 记改前 → 改位置断言 → 跑绿 → 四个坏例各跑红（删前置／改清单／倒序／先读清单）→ 恢复 → 更新基线
- **使用场景**: `p31-test-fixer`｜P9 落盘后｜当前第 0 条与测试断言（`tests/contract/task-breakdown-requirements-handoff.test.mjs`）｜看到顺序成立、四个坏例都红｜不改正文
- **输出 / 失败**: 输出七份 output 与四次 sha 对照；失败是「改后仍红」或「把前置删掉仍绿」
- **边界 / 禁止改动**: `skills/task-breakdown/SKILL.md`（P9 写主）、产品代码、同文件其余用例
- **依赖**: T001；包 9（Phase P29）落盘
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 真实 `skills/task-breakdown/SKILL.md`＋四次受控临时改动（改前改后 sha 必须相等；见写集表例外）
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs`
- **预期退出码**: RED 1（改前；四个坏例各 1）；GREEN 0（改后）
- **RED 目标失败**: ORACLE-REQ-002；删 `开工先核` 后红；改 `读需求清单` 后红；两段倒序后红（独立包含断言在这一例会绿）；段首插「先读需求清单，再读两份原件」后红（只有否定断言能抓）
- **GREEN 判定器**: ORACLE-REQ-002；改后 28 passed；位置断言在正常顺序退 0；三次恢复后 `sha256` 与原值相等
- **证据**: `$TASK/quality/evidence/baseline/acceptance/AC-31a/E02/`
- **覆盖上限**: 只证明测试断言当前声明的顺序；不证明文档顺序本身合理（归 P9/T006 P3）
- **停止 / 恢复**: P9 未落盘即停；出现 P9 以外的第 0 条差异即停，先查是不是别的包还在写同一句
- **完成**: 前置＝T001＋P9 落盘；完成条件＝七份 output、四次 sha 相等、基线条目 `green`、check 退 0

### 任务 4：给「规划档」写一条可核的生效点与未覆盖记录

为什么做：R31 写「T004 P3 接线（用户已选）」，但展示件自己登记「同一批 9 问里没有这题，交接包 §5 Q2 是待答」
（`display:540`）；代码事实是「spec 首写前没有可判材料，spec 出现后在两处生效」。把这两句混成
「规划档没调用点」会让下一位作者加第二道判定，反而做坏。
谁在什么时候用：`p31-gap-author`｜T003 之后｜拿两个生效点命令与首写前原句｜看到两处各有读数、未覆盖有 owner｜不改产品。
交付什么：`$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`），四件：
①两个生效点（命令＋行号＋读数）：`run-checks.mjs:1068` 在 `--stage=make-decision` 且 spec 存在时打印
`new-feature: applies=…`（`host-chain` 段 1–3 绿例，证据输出第 47 行）；
`stage-runtime run --action=execute` 首步同一材料门（同文件段 4–5 绿例，游标 0→1）。
②首写前为什么不可判：`run-checks.mjs:1031-1039` 与 `:1038` 原句。
③用户答复原件缺失：`display:540`；canonical 措辞＝「两个生效点兑现了『接线』这一项；首写前那一刻未覆盖」，不写「整项已解决」。
④owner＝主会话；恢复条件＝用户补答复原件，或另开「规划档首写前判定」包（需改 `run-checks.mjs` 与 move-map，不在本包写集）。
不做什么：不改产品；不把「具名未覆盖」写成「已接线」；不拿 build-code 的 20/20 冒充规划档。
前置：T003 完成；`P4_CHAIN_EVIDENCE_DIR` 可写临时目录。
怎么做：先在临时目录跑 `-t "段 1–3"` 取 `new-feature: applies=true gaps=0` 与 `-t "段 4–5"` 取游标 0→1，
逐行抄进文件；再读 `:1031-1039` 抄原句；最后写 owner 与恢复条件。
怎么验收：验收 4。
证据：`$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`）＋两次 `-t` 的 output。
下游（含何时停）：T005 写 E04 记录；若两个 `-t` 任一退非 0，停 T004，先查是不是别的包改了 `run-checks`，不改本记录冒充绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-31／E03；spec 编号：FR-P31-003；AC-P31-004；本卡验收 4
- **输入**: `run-checks.mjs:1031-1039`、`:1055`、`:1068`；`host-chain-supply.contract.test.mjs` 段 1–3／4–5；`display:540`；`merged-requirements:277`
- **文件 / 符号**: `$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`）（新建）；符号：`resolveNewFeatureApplicability`、`new-feature: applies`
- **动作**: 跑两个绿例取读数 → 抄三处原句 → 写 owner／恢复条件
- **使用场景**: `p31-gap-author`｜T003 之后｜两个生效点命令（`tools/cli/run-checks.mjs`）｜两处读数与首写前原句｜不改产品
- **输出 / 失败**: 输出一份记录＋两份 output；失败是「只有一句『已接线』没有行号」或「写成没接线」
- **边界 / 禁止改动**: `run-checks.mjs`、`new-feature-material.mjs`、`stage-runtime.mjs`；任何 spec／decision-log
- **依赖**: T003
- **测试层级 / 技能**: 记录类（人判＋机器读数）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: `host-chain-supply` 的真实夹具（临时任务根＋真 CLI），不新建产品夹具
- **RED/GREEN 门禁命令**: `bash -c "test -s $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && grep -q \"run-checks.mjs:1068\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && grep -q \"run-checks.mjs:1038\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && grep -q \"未覆盖（不是通过）\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && grep -q \"恢复条件\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && grep -q \"两个生效点兑现\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && ! grep -q \"整项已解决\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && ! grep -q \"没调用点\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md && ! grep -q \"没接线\" $TASK/quality/evidence/acceptance/AC-31b/E03/E03-planning-new-feature-points.md"`
- **预期退出码**: RED 1（记录缺失、缺三件任一、含「整项已解决／没调用点／没接线」）；GREEN 0（记录齐、含 canonical 措辞且不含被禁断言）
- **RED 目标失败**: 失败断言：ORACLE-P31-T004；拿一份只写「规划档已接线」的坏记录（无行号、无未覆盖）跑同一门禁必须退 1；拿一份含「整项已解决」的坏记录必须退 1。两个绿例 `-t "段 1–3"`／`-t "段 4–5"` 改列「输入」，不再冒充门禁
- **GREEN 判定器**: ORACLE-P31-T004；记录四件齐，两个生效点各带行号与读数，owner 与恢复条件可读
- **证据**: `$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`）
- **覆盖上限**: 只证明两个生效点存在且首写前不可判；不证明「用户真的选过接线」，不证明规划级真实会话（E04）
- **停止 / 恢复**: 任一绿例退非 0 即停，先归因；不拿旧读数冒充本次读数
- **完成**: 前置＝T003；完成条件＝记录落盘、两次 `-t` 读数同批、四件齐

### 任务 5：给「规划宿主回放」写一条未覆盖记录

为什么做：E04 要的是规划级真实任务会话的宿主回执；T006 P3 的判词自己写「小改动/规划无真实任务会话，
按 `unavailable` 保留（owner=阶段主会话）」（`AC-RULES-009/semantic-final.md:5`）；本任务档位是**普通**
（`specs/clean-architecture-planning-verify-20261212/decision-log.md:5` 用户选择：普通），不能冒充。拿夹具或普通档会话顶替，就是第四种假证据。
谁在什么时候用：`p31-gap-author`｜T004 之后｜拿 T006 P3 判词与本任务档位｜看到「为什么本任务不能关」与
「下次补什么字段」｜不用夹具。
交付什么：`$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`），四件：
①判词原句；②本任务档位证据（`specs/clean-architecture-planning-verify-20261212/decision-log.md:5`，`:7` 同证）；③回执必含字段（建议补齐项）：session id、
认可消息序号与时间、首个包作者启动时间、`facts.jsonl` 的 `phase_progress` 游标 0→1、宿主动作链；
④owner＝主会话；恢复条件＝下一次真实规划级任务。
不做什么：不用夹具；不把 `unavailable` 写成已验证；不把本任务会话当规划级会话。
前置：T004 完成；判词文件可读。
怎么做：先抄判词原句与档位行；再按「回执要能回答哪几个问题」列字段；最后写 owner 与恢复条件。
怎么验收：验收 5。
证据：`$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`）。
下游（含何时停）：T006 写状态读法；若主会话当天提供了规划级真实会话日志，改走「有回执」分支并另记 ref，不删本记录。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: R-31／E04；spec 编号：FR-P31-004；AC-P31-005；本卡验收 5
- **输入**: `AC-RULES-009/semantic-final.md:5`（`:7` 是判读者行，不引）；`specs/clean-architecture-planning-verify-20261212/decision-log.md:5`；`handoff:147`；`display:540`
- **文件 / 符号**: `$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`）（新建）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 抄判词原句 → 抄档位行 → 列回执字段 → 写 owner／恢复条件
- **使用场景**: `p31-gap-author`｜T004 之后｜T006 P3 判词与档位（`specs/clean-architecture-planning-verify-20261212/decision-log.md`）｜看到不能关的理由与下次补什么｜不用夹具
- **输出 / 失败**: 输出一份记录；失败是「写宿主已验证」或「用夹具当回执」
- **边界 / 禁止改动**: 任何产品代码、`spec.md`、`decision-log.md`、T006 P3 的判词原件
- **依赖**: T004
- **测试层级 / 技能**: 记录类（人判）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 无夹具（明确不用）
- **RED/GREEN 门禁命令**: `bash -c "test -s $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && grep -q \"无真实任务会话\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && grep -q \"用户选择：普通\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && grep -q \"session id\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && grep -q \"phase_progress\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && grep -q \"恢复条件\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md && ! grep -q \"宿主已验证\" $TASK/quality/evidence/acceptance/AC-31b/E04/E04-planning-host-receipt-gap.md"`
- **预期退出码**: RED 1（记录缺失或含「宿主已验证」）；GREEN 0（记录齐且不含「宿主已验证」）
- **RED 目标失败**: 失败断言：ORACLE-P31-T005；拿一份写「规划宿主已验证」的坏记录跑同一门禁必须退 1；记录只有判词抄件、没有回执字段也必须退 1
- **GREEN 判定器**: ORACLE-P31-T005；四件齐；读者能说出「为什么本任务不能关」与「下次补哪五个字段」
- **证据**: `$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`）
- **覆盖上限**: 只记录缺口与恢复条件；不产生回执，不证明规划宿主可用
- **停止 / 恢复**: 判词文件不可读即停，记 `unavailable`＋owner；主会话提供真实日志则改走「有回执」分支
- **完成**: 前置＝T004；完成条件＝记录落盘、四件齐、两条 grep 读数同批

### 任务 6：钉住「状态以判词为准」的读法，交 6 行并入草案

为什么做：四处状态行与判词／实施事实相反（T004 `spec.md:13/271` 对 `AC-DOC-003/judge.md:18`「不通过」；
T005 `spec.md:8`「草稿」对 `final-report.md:4`「22/22 pass」；T006 `decision-log.md:82`「不实施」对
`07b0d81c` 的 59 文件提交；T003 `spec.md:16`「P1/P2/P6 未实施」对六份 build-code 实施证据）。
T004 只在 AC 段内写了局部口径（`spec.md:271` 结尾「验收结论以各 AC 的独立 verdict/judge 为准」），但没有跨任务的统一读法，另外三处也没有——于是状态行继续被当供件成熟度。
谁在什么时候用：`p31-rule-author`｜T005 之后｜拿四处状态行与相反原件｜看到读法一句＋四处两边行号｜不抢写 decision-log。
交付什么：`$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`）：①读法一句（成熟度与验收结论以判词与
任务根原件为准，状态字段只作索引）；②四处反例逐处「状态行原文＋相反原件原文＋两边 `文件:行`」；
③可判练习（只读状态行的人如何被一条反例纠正）；④6 行草案（读法、四处指针、生效日、owner），
由主会话并入 `decision-log.md` §1。
不做什么：不改四处状态行正文（归档不重写）；不改 `specs/acceptance/acceptance.md`（写主 P16/P17）；
不写 `decision-log.md`。
前置：T005 完成；四处文件可读（本次已逐处读过，`05-readiness.txt` §5）。
怎么做：逐处重读两边并抄原文（不照抄调研转述）；写读法；写可判练习；写 6 行草案；标 owner 与并入时点。
怎么验收：验收 6。
证据：`$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`）＋四处两边的 `文件:行`。
下游（含何时停）：主会话并入 decision-log；若某一处反例在当前字节已不成立（状态行已被改或被别的包改），
记「过期」并给 owner，不硬凑第四处。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**: R-31／E05；C-11；spec 编号：FR-P31-005；AC-P31-006、AC-P31-007；本卡验收 6
- **输入**: T004 `spec.md:13`、`:271`／`AC-DOC-003/judge.md:18`；T005 `spec.md:8`／`final-report.md:4`；T006 `decision-log.md:82`／`07b0d81c`；T003 `spec.md:16`／`build-code/P1–P6`；`research-005:145-160`
- **文件 / 符号**: `$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`）（新建）；N/A — 非代码（本卡只写文档与证据）
- **动作**: 逐处重读两边 → 写读法 → 写可判练习 → 写 6 行草案
- **使用场景**: `p31-rule-author`｜T005 之后｜四处状态行与相反原件（`specs/clean-architecture-planning-verify-20261212/phases/index.md`）｜读法＋四处两边行号｜不抢写 decision-log
- **输出 / 失败**: 输出读法＋四处＋草案；失败是「只写一句读法没有反例」或「改了状态行正文」
- **边界 / 禁止改动**: 四处归档 `spec.md`／`decision-log.md` 正文、`specs/acceptance/acceptance.md`、本任务 `decision-log.md`
- **依赖**: T005
- **测试层级 / 技能**: 记录类（人判）；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 四处真实归档文件（不建夹具）
- **RED/GREEN 门禁命令**: `bash -c "test -s $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"以判词\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"T004\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"T005\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"T006\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"T003\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && grep -q \"6 行\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md && ! grep -q \"一律不信\" $TASK/quality/evidence/acceptance/AC-31b/E05/status-authority.md"`
- **预期退出码**: RED 1（记录缺失、少一处反例或含「一律不信」）；GREEN 0（记录齐且不含「一律不信」）
- **RED 目标失败**: 失败断言：ORACLE-P31-T006；拿一份只写「以判词为准」、没有四处指针的坏记录跑同一门禁必须退 1；拿一份写「状态字段一律不信」的坏记录必须退 1。四处读取命令改列「输入」，不再冒充门禁
- **GREEN 判定器**: ORACLE-P31-T006；四处两边都能按行号打开；一个没读过本包的人按读法判一条状态行，结论与判词一致；6 行草案可原样并入
- **证据**: `$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`）
- **覆盖上限**: 只钉读法，不改状态行、不做穷尽清单（调研只抽四处，`research-005:190` 自述未穷尽）
- **停止 / 恢复**: 某处反例当前字节不成立即记「过期」＋owner，不硬凑；草案并入时点由主会话定
- **完成**: 前置＝T005；完成条件＝记录落盘、四处两边可开、6 行草案齐、未改任何正文

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，
结果由下游接受。本 Phase 是「测试＋记录」类，回放用真实文件与真 CLI，不拿当前任务的材料根当正控。

### 验收 1：AC-31a 四套件基线可复现、可差集、会报 stale

- **怎么验**：`p31-test-runner` 跑 `node $TASK/quality/evidence/baseline/check-red-baseline.mjs --self-test`
  与 `… check`；五例 self-test 的逐例输出与 `check` 的逐套件 `match` 行都作为判据。
- **测试数据从哪来**：T001 录的四套件条目（HEAD `55dc65c1`）＋五份临时基线夹具。
- **怎样算通过**：`node $TASK/quality/evidence/baseline/check-red-baseline.mjs --self-test` 退 0，且输出里能读到五行
  `case=… expected=… actual=…`（依次 0／1／2／2／2）；`… check` 对四套件退 0 并逐条打印 `match`；
  `match` 的定义是实际失败名集合与 `expected_failures` 完全相等、`total`／`passed` 与条目一致、退出码与条目 `exit` 一致；
  条目名字与 `05-readiness.txt` §1 逐字一致；`sha256(red-baseline.first.json) === sha256(red-baseline.json)`（T001 时点）；
  「少一条期望名」「错指纹」「加载失败」三种状态都不能判 `match`。
- **证据是哪一份**：`$TASK/quality/evidence/baseline/`（`self-test.output`、`check.output`、`record.output`、`red-baseline.first.json`、`revisions.jsonl`）。
- **跨任务复比（T002/T003 后由各自判者执行）**：`9/23` 两套的 `expected_failures` 必须与 `red-baseline.first.json` 逐名相同；
  两条修好的套件（host-chain／handoff）的状态变化必须在 `revisions.jsonl` 有 `from→to` 与 `reason`；缺一项即 AC2／AC3 不通过。
- **谁判**：未参与实现的独立子代理 `p31-ac1-judge`。
- **什么条件停手**：self-test 任一例不符，或 check 出现 `NEW RED:`（说明基线把已有红漏了）即停 T001。
- 证明哪几条需求：R31／E06、E07；AC-31a。
- 根本没做：只写一份 Markdown 表、没有比对器——判不通过，因为 `--self-test` 不存在；`--self-test` 只 `exit 0` 不跑五例——判不通过，因为读不到五行 `case=`。
- 现场来源：`red-baseline.json` 与 `check-red-baseline.mjs`。
- 下游角色：`p31-ac2-judge`｜不同上下文｜接受动作＝在基线之上修 E01。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 2：AC-31a E01 修好，且回退指针必再红

- **怎么验**：`p31-test-runner` 跑改前／改后／回退三份命令；`git diff -U0 -- tests/contract/host-chain-supply.contract.test.mjs`
  必须只出现 `CARD` 常量与那一行注释（无其它 hunk）；`sha256` 前后对照。
- **测试数据从哪来**：真实归档卡与真实测试文件；回退＝把 `CARD` 临时改回活路径。
- **怎样算通过**：`npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs` 改前 exit 1（2 failed）、改后 exit 0（11 passed）、回退 exit 1（2 failed）；`git diff -U0` 只有 CARD 与注释两处；恢复后 sha 与 T002 自己写在 `sha256.txt`／基线里的「改后」值一致（T001 只有改前值，不能当比较基准）。
- **证据是哪一份**：`$TASK/quality/evidence/baseline/acceptance/AC-31a/E01/`。
- **谁判**：`p31-ac2-judge`。
- **什么条件停手**：改后仍红，或回退仍绿，即停 T002。
- 证明哪几条需求：R31／E01；AC-31a。
- 根本没做：把整条用例跳过或删断言求绿——判不通过，因为 `reverted.output` 不会红。
- 现场来源：`host-chain-supply.contract.test.mjs:27` 与归档卡。
- 下游角色：`p31-ac3-judge`｜不同上下文｜接受动作＝在基线之上修 E02。
- 判据时点：T002 完成之后、T003 开工之前。

### 验收 3：AC-31a E02 修好，四个坏例各能红

- **怎么验**：`p31-test-runner` 跑改前／改后／删前置／改松散清单／两段倒序／先读需求清单六份命令，并对照四次恢复后的 sha。
- **测试数据从哪来**：真实 `skills/task-breakdown/SKILL.md` 与测试文件；四个坏例是受控临时改动，恢复后 sha 必须相等。
- **怎样算通过**：改前 exit 1（1 failed）；改后 exit 0（28 passed）；删 `开工先核` 从句 exit 1；
  把 `再读两份原件` 改成 `读需求清单` exit 1；**把两段倒序 exit 1**；**段首插「先读需求清单，再读两份原件」exit 1**；
  四次恢复后 sha 与原文一致。
- **证据是哪一份**：`$TASK/quality/evidence/baseline/acceptance/AC-31a/E02/`。
- **谁判**：`p31-ac3-judge`。
- **什么条件停手**：改后仍红（P9 句又变）或任一坏例仍绿（断言被架空）即停 T003。
- 证明哪几条需求：R31／E02；AC-31a。
- 根本没做：删掉顺序断言、把测试改成只判非空——判不通过，因为四个坏例会绿。
- 现场来源：`task-breakdown-requirements-handoff.test.mjs:115-121` 与第 0 条当前字节。
- 下游角色：`p31-ac4-judge`｜不同上下文｜接受动作＝写 E03 生效点记录。
- 判据时点：T003 完成之后、T004 开工之前。

### 验收 4：AC-31b E03 记录四件齐、两处生效点各有读数

- **怎么验**：`p31-gap-author` 之外的独立读者 `p31-ac4-judge` 只读 `E03-planning-new-feature-points.md`，
  回答四问：①两个生效点各在哪一行、哪条命令；②首写前为什么不可判；③为什么记未覆盖；④谁在什么条件下能关掉它。
- **测试数据从哪来**：记录文件＋`05-readiness.txt` §4 的两次 `-t` 读数。
- **怎样算通过**：按 `$TASK/quality/evidence/acceptance/AC-31b/E03/` 的记录逐项核；四问答全且能指到行号与命令；记录里有「未覆盖（不是通过）」与 canonical 措辞「两个生效点兑现了『接线』这一项」；没有「整项已解决」或「没接线」的断言。
- **证据是哪一份**：`$TASK/quality/evidence/acceptance/AC-31b/E03/`（`E03-planning-new-feature-points.md`）。
- **谁判**：`p31-ac4-judge`（与记录作者不同上下文）。
- **什么条件停手**：四问答不出，或出现两种被禁断言之一，即停 T004。
- 证明哪几条需求：R31／E03；AC-31b。
- 根本没做：只写「规划档已接线」——判不通过，因为指不到 `:1038-1039` 与原句。
- 现场来源：`run-checks.mjs:1031-1039`、`:1055`、`:1068` 与两个绿例。
- 下游角色：`p31-ac5-judge`｜不同上下文｜接受动作＝写 E04 未覆盖记录。
- 判据时点：T004 完成之后、T005 开工之前。

### 验收 5：AC-31b E04 记录能说清「为什么本任务不能关、下次补什么」

- **怎么验**：`p31-ac5-judge` 只读记录回答三问：①T006 P3 判词的原句是什么；②本任务为什么不能冒充规划级会话；
  ③下一次回执必须含哪几个字段。
- **测试数据从哪来**：记录＋判词原件＋`specs/clean-architecture-planning-verify-20261212/decision-log.md:5`。
- **怎样算通过**：三问答全；记录里没有「宿主已验证」；字段清单至少含 session id、认可时间、
  首个包作者启动时间、`phase_progress` 游标。
- **证据是哪一份**：`$TASK/quality/evidence/acceptance/AC-31b/E04/`（`E04-planning-host-receipt-gap.md`）。
- **谁判**：`p31-ac5-judge`。
- **什么条件停手**：出现「已验证」或字段清单缺失，即停 T005。
- 证明哪几条需求：R31／E04；AC-31b。
- 根本没做：拿夹具跑一遍写「已回放」——判不通过，因为判词原句是 `unavailable`。
- 现场来源：`AC-RULES-009/semantic-final.md:5`。
- 下游角色：`p31-ac6-judge`｜不同上下文｜接受动作＝写 E05 读法。
- 判据时点：T005 完成之后、T006 开工之前。

### 验收 6：AC-31b E05 读法可判、四处反例两边可开

- **怎么验**：`p31-ac6-judge` 按记录的四处 `文件:行` 逐处打开，确认「状态行原文」与「相反原件原文」都在；
  再用一条反例做可判练习：只读状态行的人会不会被判词纠正。
- **测试数据从哪来**：四处真实归档文件（`05-readiness.txt` §5）＋记录里的读法。
- **怎样算通过**：四处两边都开；读法一句能判「成熟度与验收结论」；6 行草案可原样并入 `decision-log.md` §1
  且不夹带本包自评；`git diff` 显示没有改任何状态行正文。
- **证据是哪一份**：`$TASK/quality/evidence/acceptance/AC-31b/E05/`（`status-authority.md`）。
- **谁判**：`p31-ac6-judge`。
- **什么条件停手**：某处反例当前字节不成立且未标「过期＋owner」，或读法被写成「状态字段一律不信」，即停 T006。
- 证明哪几条需求：R31／E05；C-11；AC-31b。
- 根本没做：只写一句读法、不改反例——判不通过，因为四处无法逐处打开。
- 现场来源：四个归档任务的当前字节。
- 下游角色：主会话｜不同上下文｜接受动作＝把 6 行草案并入 `decision-log.md` §1。
- 判据时点：T006 完成之后。

### 验收 7：AC-31a／b 陌生人只读卡能走出第一步

- **怎么验**：一个没参与写卡的独立读者 `p31-stranger` 只读本卡「首读／首改／判错」三行与
  「为什么现在做」的改动前读数，回答五问：①先改哪个文件与哪个符号；②先跑哪条命令、期望什么；
  ③卡在哪一句（抄原文）；④够不够开工；⑤实际读了哪些卡外文件。
- **测试数据从哪来**：本卡当前字节与目标仓 HEAD `55dc65c1`（只读）。
- **怎样算通过**：按 `$TASK/quality/evidence/converge/P11/` 的 `06-phase-readback.md` 核；五问答全且能指到文件＋行号＋命令；答不出或只复述卡面即不通过。
- **证据是哪一份**：`$TASK/quality/evidence/converge/P11/`（`06-phase-readback.md`：原答逐字、卡住原句、读了哪些卡外文件）。
- **谁判**：未参与写卡的独立子代理 `p31-stranger`。
- **什么条件停手**：答不出即补卡，补完只重跑本条。
- 证明哪几条需求：R31 全景（卡面可执行性）。
- 根本没做：只把卡读一遍说「清楚」——判不通过，因为没给命令与行号。
- 现场来源：本卡三行与改动前读数。
- 下游角色：`run-phase` 执行者｜不同上下文｜接受动作＝按三行开工。
- 判据时点：本卡定稿之后。

## 怎么验证？

- **测试面一：E01**。`npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs`；
  改前 exit 1／2 failed，改后 0／11 passed，回退 1／2 failed。
- **测试面二：E02**。`npx --no-install vitest run tests/contract/task-breakdown-requirements-handoff.test.mjs`；
  改前 1／1 failed，改后 0／28 passed，四个坏例各 1。
- **测试面三：基线**。`node $TASK/quality/evidence/baseline/check-red-baseline.mjs --self-test`（0／1／2／2／2 五例）
  ＋`… check`（四套件 match 退 0）。
- **测试面四：既有回归不增**。`npx --no-install vitest run tests/contract/check-stage-steps.test.mjs`
  与 `… make-decision-flow.test.mjs`：除 E01/E02 外，失败名集合必须与基线逐名相同（9／23），
  出现第 10 条或第 24 条即停。
- **不用测试面**：E03 的两处生效点「真的在规划流程里被消费」、E04 的规划宿主事件、E05 的状态行「该不该改」——
  三件都属人判；按验收 4–6 的观察协议执行，不写成机器门。
- **证明上限**：机器面只证明「失败名可复现、可差集、会报 stale」与「两条测试按当前声明的对象判」；
  不证明红的原因正确，不证明规划级真实会话存在，不证明状态行内容对错。

## 下一消费者拿什么继续？

- **下游**：P7 回归网｜拿四套件基线与三种终态｜动作是把「基线差集」做成摘门读数的一列；
  本卡不替它接 CI。
- **主会话**｜拿 `status-authority.md` 的 6 行草案｜动作是并入 `decision-log.md` §1（decision-log 单写主）。
- **下一任务执行者**｜拿 `red-baseline.json` 与 README 四条命令｜动作是开工前后各跑一次；
  若 `stale`，先按当时字节重录并在 README 记差异。
- **残余与未闭环**：① U-025 与 23 红本体不修（owner＝P4/P19 与另开包）；② 规划级真实宿主回执缺失
  （owner＝主会话，恢复条件＝下一次真实规划级任务）；③ E03 的用户答复原件缺失（owner＝主会话）；
  ④ 基线比对器无常驻产品测试，只有 `--self-test` 与本次读数（覆盖上限，见 T001）。
- **未验证项**：真实 CI／`run-checks` 接入（本卡明确不做）；P9 落盘后第 0 条的最终措辞若再变，
  T003 需按顺序三件重导（已知风险，不是未验项）。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P31 红基线与 P0 收口` 节的 `FR-P31-001…006` 与 Appendix A（续）的 `AC-P31-001…007`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `tests/contract/host-chain-supply.contract.test.mjs`、
  `tests/contract/task-breakdown-requirements-handoff.test.mjs`；
  任务证据区新增 `$TASK/quality/evidence/baseline/{red-baseline.json,red-baseline.first.json,revisions.jsonl,check-red-baseline.mjs,README.md}`、
  `$TASK/quality/evidence/acceptance/AC-31b/{E03/E03-planning-new-feature-points.md,E04/E04-planning-host-receipt-gap.md,E05/status-authority.md}`
- **依赖**: none
- **写序（不当前置）**: 阶段内 T001→T002→T003（包 9 落盘后）→T004→T005→T006 串行；本卡无跨 Phase 前置。
- **消费者**: P27 回归网、主会话（decision-log 并入）、下一任务执行者
- **gate_cmd**: `node $TASK/quality/evidence/baseline/check-red-baseline.mjs --self-test`
  与 `npx --no-install vitest run tests/contract/host-chain-supply.contract.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`
- **oracle**: ORACLE-HOST-003（`tests/contract/host-chain-supply.contract.test.mjs`）、
  ORACLE-REQ-002（`tests/contract/task-breakdown-requirements-handoff.test.mjs`）；两个标签都在文件内可 grep 到。
  基线五件不新增 oracle，按 `--self-test` 的五例判；ORACLE-P31-T001、ORACLE-P31-T004、ORACLE-P31-T005、ORACLE-P31-T006
- **evidence_path**: `planned: $TASK/quality/evidence/baseline/`
- **STOP**: 改后仍红、回退仍绿、任一坏例仍绿、self-test 任一例不符、check 出现 `NEW RED:`、
  基线读数与 `05-readiness.txt` 不一致、或 P9 未落盘即开 T003 时，停对应任务；旧读数与红原件不删，其余安全工作继续
- **覆盖 AC**: AC-31a（T001–T003）、AC-31b（T004–T006）；拆包件把两桶写成「AC-31a 恒红基线／AC-31b 其余六件」（`breakdown.md:986`），本卡按语义把三条恒红与两个旧红套件归 AC-31a、三件非红缺口归 AC-31b；另一种切法（E01 单列、E02–E07 归 AC-31b）在七件计数上同样自洽。编号归属以主会话并入 spec 时为准，本卡不造 AC 终稿。
- **Done**: 前置＝开工就绪表 1–15 条有真实读数（四套件按 2／1／9／23 记，不冒充 0）；
  完成条件＝验收 1–6 各有本次运行产生的原件与独立判词、验收 7 有陌生人原答；
  四件残余如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p31-baseline-author` 建基线；T002／T003 由 `p31-test-fixer` 串行改两条测试；
  T004／T005 由 `p31-gap-author` 写两份未覆盖记录；T006 由 `p31-rule-author` 写读法；
  `p31-test-runner` 跑四套件与 self-test；`p31-stranger` 回读卡面；
  验收 1–6 各派一位 `p31-ac*-judge`。
- **哪一段与谁并行**：T001 必须先完成（没有基线，T002/T003 无法证明红不增）；
  T002 与 T003 同改两个不同文件但同属「修红」一段，串行更省一次上下文；
  T004／T005／T006 三份记录写的是不同对象，但同一持笔者串行写证据区，不并发抢同一目录。
  唯一的跨包依赖是 T003 等 P9 落盘。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P31-001**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-002**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-003**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-004**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-005**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-006**：pass（证据：`quality/reviews/2026-12-13-089-p31-acceptance-tester.md`）
- **AC-P31-007**：pass（证据：`quality/evidence/converge/P11/06-phase-readback.md`）
