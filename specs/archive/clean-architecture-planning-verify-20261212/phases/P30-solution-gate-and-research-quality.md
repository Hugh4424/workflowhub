# Phase P30 — 让两个门各管各的事，把方案调研出口从「节存在」升成「质量可判」

读者：本 Phase 的执行者（run-phase）、独立审查与独立测试、以及下一位改 `check-stage-steps.mjs` 或 `skills/solution-research/` 的包作者。
本卡只写本 Phase 的实现增量与验收判据；全局产品契约与 42 条需求原文在任务证据根，本卡不复述。

> 编号说明：设计包名是 P10（上下文包 `quality/evidence/breakdown/package-context-pack.md:449` 的 `## P10` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P30**。
> 路线说明：本任务路线是 **planning**；被测对象是四档第 3 步出口、`decision-log.md` 写入门与
> 派发前核对，不是 normal／small 的其它步骤。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，
> 文件末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`solutionResearchGateGaps`（`tools/cli/check-stage-steps.mjs:2649`）、
  `formalIntentChanges`（同文件 `:2732`）、`requirementsDiscoveryGateGaps`（同文件 `:2498`）、
  `cardSkillRef` 里的出口判据（同文件 `:2141`）。
- 首改路径：`stageRuntimeMain` 的 `artifact` 分支里那段
  `if (values.stage === "make-decision" && relativeName === "decision-log.md")` 块
  （`tools/cli/stage-runtime.mjs:2827-2848`，它就在 `stageRuntimeMain` 的 `command === "artifact"`
  分支内）→ `solutionResearchGateGaps`（`tools/cli/check-stage-steps.mjs:2649-2730`）→
  `skills/solution-research/SKILL.md:12-71`（唯一方法正文）。
- 判错动作（今天就能跑、能显示现状）：`grep -c "requirementsDiscoveryGateGaps" tools/cli/stage-runtime.mjs`
  → 今天 `0`（写入门从不读需求闸），改后必须是 `1`；`grep -c "solutionResearchGateGaps" tools/cli/stage-runtime.mjs`
  → 今天 `2`（import＋写入门调用），改后仍为 `2` 但第二处换成需求闸。
  真正的 RED 由 T001 先写坏例再跑：
  `node --test --test-name-pattern="ORACLE-P30-INTENT-AT-REQUIREMENTS" tests/contract/task-breakdown-wiring.test.mjs`。
  **注意**：该标签今天不存在（`node --test` 会把整个文件记成一条通过，不是 RED），所以顺序是
  「T001 先落坏例 → 跑出 RED → 改代码 → GREEN」，不是今天就能红的命令。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P10/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 10），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R29／R30 八行，六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋三槽 |
| 开始前读什么？ | written | 锚点表 12 行 |
| 每个文件由谁改，先做什么？ | written | 三态写集＋定序写主＋共享写者 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–6，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 交 P7 回归网、P11 基线与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由 P11 与收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 设计推导与读数原件在 `quality/evidence/converge/P10/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：正式意图的写入门只在需求发现闸上拦，方案调研出口只剩三个真实时点；
  一份研究原件、草图、答复、独立读者结论缺一件或对不上版本，第 3 步出口当场具名拒绝，
  且**拒绝发生在「把草图当已定方案用」的那一刻**，不再发生在写正式意图时。
- **非目标**：不写 spec 与 AC 终稿；不改 `phases/index.md`；不新增第二个调研入口或第二套确认机制；
  不改 `skills/wh-review/` 与 `skills/task-breakdown/` 的方法正文；不追改历史任务的
  `decision-log.md` 与已完成研究原件；不把「研究内容对不对」写成机器门（内容质量仍归独立读者）。
- **与相邻 Phase 的区别**：P29（P9 包）把需求发现闸做成真闸（八动作、分母、逐条确认、17 行）；
  P24／P25 装规划第 2–9 步的其它门；P27（P7 包）铺摘门读数；**P30 只做两件事：把 R29 的门换到
  正确的阶段与时刻；把 R30 的研究质量从「字段有值」升成「原件、草图、答复、读者四件对得上」**。
  P30 不重做 P29 的闸判据，直接调用它。
- **依据**：
  - 需求 R29：`quality/evidence/requirements/consolidated-42.md:317`；意图翻译
    `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:357-367`。
  - 需求 R30：同表 `:318`；意图翻译 `display:369-379`。
  - 包定义与设计指令：`package-context-pack.md:449-488`（第 6 项「不要先写新增一个 gate」）。
  - 原始调研：`quality/evidence/research/2026-12-12-004-make-decision-frontend-and-solution-research.md:436-464`
    （「移除 `stage-runtime.mjs:2830-2846` 对正式需求意图的 solution gate」「正式需求意图的写入门应是
    requirements gate」「机器可做『节存在＋条目数＋每条带 ref』的最低检查」）。
  - 架构与原则（拆内层模块的依据）：`specs/backend/architecture.md` 的「业务在内、技术在外、依赖朝里」；
    `specs/Principles/README.md#p-002`（机制必须有执行时的强制点）与 N1（碰模块先判要不要重构；
    只把新判断纯函数化）。
  - 代码现状（目标仓 HEAD `55dc65c14644c4cf7ee1439189ede21ef23dfc84`，2026-12-13 读数）：
    - 写入门：`stage-runtime.mjs:2834` 判 `formalIntentChanges`，`:2839-2843` 调
      `solutionResearchGateGaps`，`:2845` 抛「方案调研出口未过…未取得当稿同版认可前不发布正式意图」；
      `grep -c "requirementsDiscoveryGateGaps\|requirementsGateReadbackGaps" tools/cli/stage-runtime.mjs` = **0**。
      即：写正式意图这条路上**从不读需求闸**。
    - 第 3 步出口：`decision-log.md#方案调研与确认` 走 `readDeclaredEvidence`
      （`check-stage-steps.mjs:377-475`），到 `:472-474` 只判「节非空」，**不调** `solutionResearchGateGaps`；
      需求闸在翻译步与第 4 步才跑（`:3060-3100`、`:3106`），第 3 步不跑它。
      而四档 `steps.json` 第 3 步的声明原文写着「本步出口另挂共用步骤 `solution-research-gate`…
      未取得肯定答复即停在此处」（`flows/planning/steps.json:44`、`flows/normal/steps.json:44`、
      `flows/small/steps.json:48`、根 `steps.json:72`）。**声明在出口，执行在写入门**——这是本次的根因。
    - 出口仍真拦的两处：第 4 步读拆包正文（`check-stage-steps.mjs:2141`）、首次派包作者
      （`:3106`，以及 `skills/decision-maker/scripts/dispatch.mjs:693`）。
    - 研究质量：`SOLUTION_RESEARCH_FIELDS` 八字段（`:2561`）只判「有值且非占位词」（`:2673`）；
      `题面` 只判「字段在」（`:2676-2677`）；研究原件只判可读（`:2580` `solutionResearchOriginal`），
      不解析四节；无草图 schema、无答复 sha 绑定、无独立读者落点。
  - 改动前读数（本卡写前实跑，原件 `quality/evidence/converge/P10/05-readiness.txt`）：
    `node --test tests/contract/task-breakdown-wiring.test.mjs` → 11 tests／11 pass／61.5 s，
    其中 `ORACLE-P3-ORDER` 断言「无方案调研与确认 → 正式意图被拒」；
    `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/make-decision-common-steps.test.mjs`
    → 9 failed／274 passed（283）／44.85 s，vitest 自身退出码 1，9 个失败名逐一登记。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R29-a 意图门移位 | 「正式意图写入门从 solution gate 移到 requirements gate」（`consolidated-42:317`） | `display:357-367`；包定义 `:460-461` | 写正式意图前该核的是「需求找全了、分母与逐条确认都在」，不是「方案草图被认可」；核错了门就让「先方案后意图」的顺序被机器锁死。 | `p30-intent-author`｜改写入门时｜拿 `decision-log.md` 与需求闸三件｜看到缺闸时被拒并点名「需求发现闸」｜不改方案出口的字段 | T001 |
| R29-b 出口收权到三件 | 「solution gate 只保留首次读拆包正文、首次派包、首次用草图/方案三件事」（同句） | `display:360-363`；包定义 `:478` | 三件都是「草图被真正拿去用」的时刻；第 3 步出口是第一个这样的时刻，今天只判节存在，等于没拦。 | `p30-exit-author`｜改出口判据时｜拿第 3 步完成卡与挂载声明｜看到认可当稿才算本步完成、否决/待答/另一版都停｜不改第 4 步与派发的调用点 | T002 |
| R30-1 真解析原件四节 | 「真解析原件四节」（`consolidated-42:318`） | `display:369-379`；调研 `:445-449` | 现状与依据、候选与取舍、具体草图、用户原答四节必须真有内容，且每节有条目与来源；只判「路径可读」等于没读。**本卡只做调研许可的最低检查（节存在＋条目数＋每条带 ref），不冒充内容质量。** | `p30-research-author`｜写第 3 步产物时｜拿研究原件与任务材料｜看到缺节、只有一条候选、条目无 ref 各被具名拒绝｜不改内容质量判据 | T003 |
| R30-2 草图有 schema | 同句 | `display:372`；调研 `:450-452` | 展示给用户的草图要有一份机器可读的展品（版本、题号、题面、展示时间、四件条目、用户可见摘要），否则「用户看过哪一版」无从判。 | `p30-sketch-author`｜展示相草图时｜拿 `sketch-display.json` 契约｜看到缺键、版本不符被拒｜不改 talk 工具 | T003 |
| R30-3 答复绑 ref/sha/version | 同句 | `display:372`；调研 `:453-456` | 答复必须指回那一份草图字节、那一版号与那一道题；同一份自造文件不能同时当依据与答复。 | `p30-reply-author`｜收答复时｜拿答复文件与草图字节｜看到 ref、sha、版本、题号任一不符即拒｜不判答复者身份 | T003 |
| R30-4 独立读者判（形状与字节绑定） | 「有独立读者判」（同句） | `display:374`；调研 `:457-459` | 读者结论要落盘、绑所判字节、结论词可判。**本卡只做到这一步；「读者是否真是另一个人」机器不覆盖，写进证明上限。** | `p30-reader`｜第 3 步出口前｜拿研究原件与图表｜看到读者结论与所判字节 sha 绑定｜不冒充身份判定 | T004 |
| R30-5 题面模板与档位一致（四档一致未覆盖） | 「题面四档一致」（同句） | `display:372`；调研 `:460-462` | 四档不能各写一句题面：用同一模板、档位是模板里的令牌且与真实档位相等。**「四档同一业务题」跨档不可观测，本卡不声称已覆盖。** | `p30-exit-judge`｜判第 3 步出口时｜拿 `题面` 字段与 `级别与路线`｜看到模板不合或档位不符被拒｜不比较另三档 | T004 |
| R30-6 不是搜索技能 | 「明确它不是搜索技能」（同句） | `display:372`；调研 `:464`（P1 五条） | 这个出口判的是「方案研究做没做够」，不要求任何检索回执；需要外部发现时读 `skills/deep-research/`。用「无检索件的好例退 0」证，不用口号证。 | `p30-exit-judge`｜判出口时｜拿一份没有任何检索件的已确认夹具｜看到它照样退 0｜不新增检索依赖 | T004 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

八件设计各有出处，指不到 R29／R30 一句、调研一行或 N1 架构规则的不设计。
本卡没有「为工具好跑而加」的 flag 或 schema 版本：草图 schema、答复绑定、读者结论三件的字段
都来自 `research/2026-12-12-004:450-459` 的原文，题面模板来自同节 `:460-462`，
第 3 步出口的判据来自四档 `steps.json` 第 3 步已经写下的声明原句，
内层模块拆分来自 `specs/backend/architecture.md` 与 N1，启用边界来自包定义 `:483` 的
「按任务版本区分，不追改旧件」。

### 二、被否的更简做法、阻碍与不用它的代价（三槽都要写）

| 更简做法 | 阻碍（为什么不能只做它） | 不用它的代价（选复杂做法的代价） |
| --- | --- | --- |
| 只把 `:2845` 的报错文本改成「需求闸未过」，判据仍读方案出口 | 机器仍按方案出口判定，顺序仍倒置；读者看到「需求闸」会去找闸，而闸根本没被读 | 少改 1 个函数、少改 1 份测试；换来的是第二个「声明在 A、执行在 B」 |
| 只把第 3 步出口的节判据换成「八字段非空」，不解析研究原件 | 四个空标题照样过；R30-1 的「真解析」不成立 | 少写一个纯判断模块与 8 份坏例；换来的是「形式门过了＝质量过了」 |
| 只给答复加 `sketch_sha256` 一项，不做 `sketch_ref`／`question_id` 一致 | 换一个 ref 或题号仍能过同一版 sha（同一草图复用到另一题） | 少 2 条判据、少 2 份坏例；换来的是「答复绑了字节却没绑题」 |
| 把新判据直接堆进 `check-stage-steps.mjs`（不建 domain 模块） | 内层规则继续住在 4766 行的 CLI 里，脱离任务根无法单测；违反依赖朝里（`specs/backend/architecture.md`） | 少 2 个新文件、少 1 条 move-map 登记；换来的是判据与 IO 缠在一起，下一次改动只能靠真任务回放验证 |

### 三、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删「正式意图写入门改读需求闸」（`stage-runtime` 那五行）→ 写正式意图仍被方案出口拦，
  R29-a 的「移位」不存在，且顺序仍是先方案后意图，受损。
- 删「第 3 步出口跑 `solutionResearchGateGaps`」→ 出口退回「节非空」，
  「首次用草图/方案」只剩声明，R29-b 的三件变两件，受损。
- 删「四节解析」→ 研究原件只判可读，空节、一条候选、无 ref 条目全放行，R30-1 受损。
- 删「草图 schema 与答复 sha 绑定」→ 自造答复与旧版答复重新放行，R30-2／R30-3 受损。
- 删「独立读者字段与结论文件」→ 质量回到作者自签，R30-4 受损。
- 删「题面模板」→ 四档各写一句，R30-5 退回今天的三行自由文本，受损（只保住形状，不保住一致）。
- 删「不要求检索件」的负例 → 「不是搜索技能」只是一句散文，无法证明门没有偷偷要求检索，
  R30-6 受损。
- 删「8 份 route 文本里的『不写正式意图』从句」→ 方法正文说意图不归方案出口，路线正文说归，
  读者判不出该找谁，R29-a 在文字面自相矛盾，受损。

### 四、派发前先做内部调研（完整推导在 `P10/03-converge.md`，此处只留判词）

- **本来就有**：门本体（`solutionResearchGateGaps`，八字段判据齐全）、
  四档挂载声明与「挂在第 3 步、早于第 4 步」的静态校验
  （`resolveCommonSteps` 的 `:2455-2490`）、第 4 步读拆包与首次派包两处真拦截、
  纯函数吃字符串的测试形态（`check-stage-steps.test.mjs` 的 `put`＋`invoke`）。
- **没接线**：第 3 步出口**声明了**这个门，检查器只按「节非空」判（`:472-474`），
  从不调用 `solutionResearchGateGaps`；写入门**调用了**这个门，但它是意图的门——两处各错一半。
- **用错**：`formalIntentChanges` 是「需求意图表四件变了」的检测器，被拿来当方案出口的触发器；
  读者看到「方案调研出口未过」时以为方案有问题，实际是需求意图要写。
- **本来没有**：草图 schema、答复 sha/版本/题号绑定、独立读者结论落点、题面模板、
  研究原件四节解析——五件都不存在（`grep -rn "sketch-display\|sketch-reply" skills/ tools/` 只命中
  `skills/solution-research/SKILL.md:48`、`:51` 两处「文件该长成这个路径名」的示例）。
- **为什么不能只改一个字**：把 `:2845` 的报错改成「需求闸未过」而不换判据，机器仍读方案出口，
  顺序仍倒置；把出口文字改得更严而不接判据，只是第二个「声明在 A、执行在 B」。
- **可行性**：新判据全部是「读文件＋解析＋比 sha」，没有网络、没有新依赖；
  `sha256` 已有 `createHash` 在用（`check-stage-steps.mjs:2341`），`anchoredSection` 已有，
  JSON 读取与 `spawnSync git` 都在既有测试模式下跑过。

### 五、明令禁止的形态

- 不新增第四个「首次」时点：R29 只保留三件，任何第四个拦截点都要回 owner 重新定。
- 不把「研究内容对不对」写成机器门：可操作性、取舍成立与否、答复身份仍归独立读者。
- 不让作者用字段自证版本：启用协议由 `config/solution-research-gate.json` 的启用日决定；
  **配置不可读或非法时按 v1 处理（fail-closed）**，不得因为读不到配置就关掉整组判据。
- 不覆盖旧原件：旧任务的 `decision-log.md`、旧研究原件、旧答复只读保留。
- 不并两路审查为一路、不把「跑绿了」当验收。
- 不在 `check-stage-steps.mjs` 里继续堆字面量：内层规则进 `src/solution-research/domain/`（零 import），
  任务文件读取与哈希进 `runtime/stage/`，CLI 只做适配。

### 六、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `src/solution-research/domain/solution-research-rule.mjs` | R30-1～R30-5 ＋ `specs/backend/architecture.md`／N1 | 删掉则判据继续住在 CLI，脱离任务根无法单测；违反依赖朝里 | 保留（职责：纯判断；consumer：读取器；owner：本 Phase 出口判据作者；测试：`solution-research-quality.test.mjs`；删除条件：判据整体迁回单文件且仍可脱离任务根单测时） |
| `runtime/stage/solution-research-evidence.mjs` | 同上 | 删掉则每个调用方各写一套读文件与哈希 | 保留（同上五件） |
| `config/solution-research-gate.json` | 包定义 `:483`「按任务版本区分」＋ P-002 | 删掉则新判据对历史任务与最小夹具一律生效，基线必红 | 保留（职责：版本边界；consumer：读取器；owner：本 Phase 出口判据作者；测试：`solution-research-quality.test.mjs` 的 v0／v1 两例；删除条件：所有 `created_at < activated_at` 的任务收口后删除） |
| `tools/cli/stage-runtime.mjs` 五行改动 | R29-a | 见删除测试第 1 条 | 保留 |
| `tools/cli/check-stage-steps.mjs`：出口判据、`decisionText` 可选参数、报错文本 | R29-a／b | 见删除测试第 1、2 条 | 保留 |
| `skills/solution-research/SKILL.md` 三段改写 | R29／R30 | 删掉则方法正文与实际执行相反 | 保留 |
| 8 份 route 文件的从句删除（`不写正式意图`） | R29-a | 见删除测试第 8 条 | 保留 |
| `skills/reuse-registry.md:30` 一行登记 | R29 | 删掉则登记处仍写「首次写正式意图」 | 保留 |
| `tests/contract/solution-research-quality.test.mjs` | R30 四条 | 删掉则新判据无坏例 | 保留 |
| `docs/architecture/move-map.json` 两条登记 | R30 ＋ `docs/architecture/move-map.json` 现有格式 | 删掉则新文件职责无主 | 保留 |

反向：R29／R30 八行逐行对回上表，无「漏源」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句话可判真假——「在一份需求闸三件齐、但没有任何『方案调研与确认』的任务材料上，
  正式意图能被写入；在一份草图缺版本、答复 sha 对不上、或研究原件缺一节的材料上，第 3 步出口退非零
  并点名缺哪一件」。
- **本 Phase 成立条件（一条总判）**：三个时点各有一条「摘掉对应判据就没人拦」的坏例必须失败；
  R30 的十六份材料里十五份坏例必须退非零、一份好例必须退 0；基线 9 个失败名只减不增。
- **本卡指名的「必须失败的坏例」（只此一条）**：T002 的 `ORACLE-P30-EXIT-THREE-POINTS` 里那条
  「v1 任务把『结论』写成待答，第 3 步出口仍判本步完成」——它今天退 0（只判节非空），
  改后必须退非 0 并点名「结论」。其余坏例是补充，不替代这一条。
- **改动前**（可重算，前提＝目标仓 HEAD `55dc65c1`，读数原件 `P10/05-readiness.txt`）：
  - `task-breakdown-wiring.test.mjs` 11/11 通过，`ORACLE-P3-ORDER` 断言意图写入被方案出口拒。
  - `check-stage-steps.test.mjs`＋`make-decision-common-steps.test.mjs`：9 failed／274 passed（283），
    vitest 退出码 1。
  - `stage-runtime.mjs` 从不读需求闸（`grep -c` = 0）；第 3 步出口不跑出口判据（只在 `:2141`
    与 `:3106` 两处调用）。
  - 本任务的 `requirementsDiscoveryGateGaps(...)` 实跑返回 `[]`（三件齐，闸今天是过的）——
    所以门移位不会卡住本任务当前的材料；真正的风险是 P29 的新判据落盘后可能更严。
- **改动后**：新增两文件＋一份配置；`stage-runtime` 换判据；`check-stage-steps` 出口接上判据、
  两个既有调用点保持；方法正文与 8 份 route 文本一致；新增一个测试文件四个 oracle 组；
  基线 9 个失败名只减不增。
- **与相邻 Phase 的边界**：P29 交需求闸的判据本体，本卡只**调用**它（不复制动作 1–8）；
  P24／P25 交其它步骤的门，本卡不碰；P27 的摘门读数可在本卡落盘后补两行，但不由本卡写。
- **三件的口径（本卡的解释，必须写明）**：R29 原句的三件是「首次读拆包正文、首次派包、
  首次用草图/方案」。**本卡把第三件解释为「第 3 步出口」**，理由是：调研原文把「第 3 步完成卡」
  单列为一条 P0（`research:447-449`），而「首次用草图/方案」在流水线里第一个真实消费点
  就是第 3 步出口（草图交出去才算被用）；第 4 步拆包入口另有「先消费当稿认可」的文字，
  但它与第 4 步读拆包正文同一个时刻，不另算一件。另一种读法（第三件＝第 4 步拆包消费）
  会让三件只剩两件，与 R29 的「三件」不符，故不采用；若 owner 采另一种读法，改动点是删掉 T002
  一步，其余不动。
- **主要风险**：① 第 3 步出口变严会让既有夹具新增失败名（`task-breakdown-wiring.test.mjs:421`
  的夹具 `created_at` 是运行时刻，过了启用日就自动变 v1）。处置＝该夹具的 `created_at` 钉死为
  早于启用日（写进 T003 的写集），并在验收 5 用失败名差集核；② 8 份 route 文件与
  P4／P5／P6／P16 写集重叠。处置＝串行，后写者开工前重读前写者当前字节，只删一个从句；
  ③ 第 4 步读拆包与派发两处**调用点不动，但 v1 下它们读到的判据更严**（研究原件或答复不合格时，
  这两处也会拒），这是预期收紧，必须由 T003／T004 的坏例覆盖，不能写成「这两处行为不变」。
- **下一步**：T001 先跑通「两端各错一半」的读数；T002 接出口与启用日；T003 做研究质量三件；
  T004 收读者、题面与「不是搜索技能」，并把 move-map 同批落盘。
- **已知不修（必须随卡交付）**：
  1. **题面的「四档同一业务题」不可运行时比较**（一次任务只走一档）。本卡只保「唯一模板＋
     档位令牌相等」，跨档一致记为未覆盖；owner＝本 Phase 的出口判据作者；
     恢复条件＝出现第二个真实证据源（同一业务题的多档回放）时再加判据。
  2. **独立读者身份真实性不机器判**：机器只判「结论文件可读、`target_sha256` 绑所判字节、
     verdict 是 `pass`」；自造一份同名读者文件识别不出来。owner＝主会话；恢复条件＝宿主提供
     可验证的读者身份原件（带签名的调用记录）。
  3. **答复是否真由用户所答不机器判**：sha／版本／题号只证明三份文件彼此一致；
     `session_or_turn` 只判非空。owner＝主会话。
  4. **v0 任务在「配置可读且 `activated_at` 不变」的前提下是永久豁免**（`created_at` 创建后不变，
     不会「下一次重跑就变 v1」）；配置损坏期间按 v1 判并记 `incomplete`，修复后按 `created_at` 重判。
     owner＝本 Phase 的出口判据作者；恢复条件＝该任务以新 `task_id` 重开、或 owner 主动改
     `activated_at`、或 owner 书面接受现状。
  5. 本卡不改任何真实任务的 `decision-log.md`；本任务当前闸三件齐（`[]`），门移位不会挡它。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P10/05-readiness.txt`，
基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树
`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-049-readiness-p30-1.output` | 机器 | 计划负责人 |
| `git status --porcelain` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -c -e "requirementsDiscoveryGateGaps" -e "requirementsGateReadbackGaps" tools/cli/stage-runtime.mjs` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -c "solutionResearchGateGaps" tools/cli/stage-runtime.mjs` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -c "solutionResearchGateGaps(" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -rl "不写正式意图" workflows/` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -c "solution-research-gate" workflows/make-decision/flows/*/steps.json` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `grep -rn -e "sketch-display" -e "sketch-reply" skills/ tools/` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `node --test tests/contract/task-breakdown-wiring.test.mjs` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/make-decision-common-steps.test.mjs --reporter=dot` | 1 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `node -e "import('./tools/cli/check-stage-steps.mjs').then(...)"` 对本任务材料跑 `requirementsDiscoveryGateGaps` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |
| `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P30-solution-gate-and-research-quality.md` | 0 | `quality/tests/2026-12-13-050-readiness-p30.json` | 人判 | 计划负责人 |

## 这一 Phase 给谁用，什么时候用？

一句主句：**执行者不必猜「这个门到底在管哪件事」——意图的门在需求闸，草图的门在草图被用的那一刻，
两处各有一份退非零的读数可以当场重跑。**
`使用者｜时机｜拿什么｜期望看到`：

- `P7 回归网作者`｜本卡落盘后｜四个 `ORACLE-P30-*` 与基线失败名清单｜看到四组坏例各有一条能红的命令｜
  不据此写「门已收口」。
- `P11 基线作者`｜本卡落盘后｜`05-readiness.txt` 与验收 5 的差集读数｜看到 9 个失败名只减不增｜
  不把基线红算成通过。
- `下一位改 solution-research 或写入门的人`｜动这两个文件前｜本卡「首读／首改／判错」三行与验收 2｜
  看到先跑哪条命令、改哪个函数、判错看哪句 stderr｜不改方法正文的其它节。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `package-context-pack.md:449-488` | P10 的包定义、方案方向、设计指令与风险 | 写卡前 |
| `display:357-379` | R29／R30 的意图翻译、根本问题与「理解错的样子」 | 写卡前 |
| `consolidated-42.md:317-318` | 两条需求的状态与影响文件 | 写卡前 |
| `research/2026-12-12-004:436-464` | 原始调研（P0 移位、P1 质量五条、第 3 步完成卡一条） | 写卡前 |
| `tools/cli/stage-runtime.mjs:2820-2850` | 今天写入门怎么判、注释怎么说 | T001 前 |
| `tools/cli/check-stage-steps.mjs:2498-2557` | 需求闸四件与读回包装（本卡要加可选 `decisionText`） | T001 前 |
| `tools/cli/check-stage-steps.mjs:2558-2735` | 出口八字段、三 ref 可读、版本与结论判据、`materialRootOwnerGap` | T003 前 |
| `tools/cli/check-stage-steps.mjs:377-475` | 声明证据怎么读、`#节` 只判非空（第 3 步出口要接判据的落点） | T002 前 |
| `tools/cli/check-stage-steps.mjs:2420-2496` | `resolveCommonSteps` 的 `record.attached`／`mounted`（第 3 步出口按挂载点判） | T002 前 |
| `tests/contract/task-breakdown-wiring.test.mjs:378-430`、`:560-720`、`:802-886` | P3 的既有夹具（`approvalBlock` 八字段、`created_at` 是运行时刻）与本卡要改的断言 | T001 前 |
| `tests/contract/make-decision-common-steps.test.mjs:378-430` | 夹具怎么写 `steps.json`／`common_steps`／三件产物（T002 的 CLI 级夹具照此形状） | T002 前 |
| `skills/solution-research/SKILL.md` 全文 106 行 | 唯一方法正文；本卡改哪几段、哪些字不动 | T001／T003／T004 前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/solution-research/domain/solution-research-rule.mjs`、
  `runtime/stage/solution-research-evidence.mjs`、`config/solution-research-gate.json`、
  `tests/contract/solution-research-quality.test.mjs`。
- **修改**：`tools/cli/stage-runtime.mjs`、`tools/cli/check-stage-steps.mjs`、
  `skills/solution-research/SKILL.md`、`skills/reuse-registry.md`、
  8 份 route 文件（`workflows/make-decision/SKILL.md`＋`steps.json`、`flows/{planning,normal,small}/SKILL.md`＋`steps.json`）、
  `tests/contract/task-breakdown-wiring.test.mjs`、`docs/architecture/move-map.json`。
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P10/`；
  本卡读数相对这个绝对路径读，不相对工作树。
- **角色映射**：`p30-intent-author`＝T001 唯一写者；`p30-exit-author`＝T002 唯一写者（同一时刻同一
  文件只有一位持笔者）；`p30-research-author`＝T003 写者；`p30-reader-author`＝T004 写者；
  `p30-test-runner`＝四个测试面的红绿执行者；`p30-card-reader`＝首卡六项独立回读；
  `p30-ac*-judge`＝各验收的独立判者。
- **禁止改动**：`phases/index.md`、`spec.md`、`decision-log.md`、既有 `phases/P*.md`、
  `skills/wh-review/`、`skills/task-breakdown/`、`specs/archive/`、
  `tools/cli/check-requirements-table.mjs`（当前 lead 修改中）。

| 路径 | 三态 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- | --- |
| `src/solution-research/domain/solution-research-rule.mjs` | NEW | 零 import 的纯判断：四节存在与条目数、每条 ref 形状、草图 schema、答复绑定（ref／sha／version／question_id／逐字）、读者结论头字段与 verdict、题面模板与档位令牌；输入是已解析对象与已读字节，输出 `{gaps, report}` | T002（骨架）→T003→T004 串行 | `runtime/stage/solution-research-evidence.mjs` | R30 六条 |
| `runtime/stage/solution-research-evidence.mjs` | NEW | 读 `decision-log.md`（含拟发布字节）、解析三 ref、读文件、算 sha256、读启用日配置（**缺失或非法 → 按 v1**）、返回纯判断输入；不写任何文件 | 串行写者（T002→T004） | `tools/cli/check-stage-steps.mjs` | 纯判断 |
| `config/solution-research-gate.json` | NEW | `activated_at`、`protocol`（v0／v1 各自包含哪些检查）、`owner`、`delete_condition`、`previous_protocol` | T002 | 读取器、P11 基线 | 包定义 `:483`；P24／P29 同批设计中的形状（**尚未落盘，不是已存在先例**） |
| `tools/cli/stage-runtime.mjs` | MODIFY | `:2827-2848` 五段：注释、import、`formalChanges` 之后的判据换成需求闸、报错文本点名「需求发现闸」；只换这一块 | T001 | 所有 make-decision 写入门 | `requirementsDiscoveryGateGaps` |
| `tools/cli/check-stage-steps.mjs` | MODIFY | ①`requirementsDiscoveryGateGaps` 加可选 `decisionText`（默认行为不变）②`solutionResearchGateGaps` 改成薄适配器：旧八字段判据（`:2673` 的循环）保持不动，v1 附加判据委托纯判断模块 ③第 3 步出口按挂载点跑出口判据 ④`:2668` 报错文本去掉「首次写正式意图」 | T001（①④）→T002（③）→T003→T004 串行 | 步读回、卡模式、`dispatch.mjs`、P7 | 纯判断与读取器 |
| `skills/solution-research/SKILL.md` | MODIFY | `:12-18` 三件（删「首次写正式意图」，加第 3 步出口）／`:38-60` 机器可读形状扩到 v1 字段与三份文件契约／`:62-71`「正式意图写入门」整节改成「意图门不在这里，在哪」的指针／`:95-101` 覆盖限制加三条（题面跨档不可比、读者身份、答复身份） | T001（:12-18、:62-71）→T003（:38-60）→T004（:95-101） | 四档执行者与判者 | R29／R30 |
| 8 份 route 文件 | MODIFY | 各删一处从句「、不写正式意图」；其余字节不动 | T001 | 四档执行者 | R29-a |
| `skills/reuse-registry.md:30` | MODIFY | 登记行三件改成「首次用草图/方案、首次读拆包正文、首次派包作者」 | T001 | 复用登记读者 | R29 |
| `tests/contract/task-breakdown-wiring.test.mjs` | MODIFY | ①`:421` 的夹具 `created_at` 钉死为早于启用日（并给 v1 另一份夹具）②`:607-628` 的「早写正式意图」改成「需求闸未过 → 拒」＋新增「需求闸齐 → 放行」③`:693-708` 的 H8 改成「同一次 draft 删掉『需求发现与交接』节再写正式意图 → 按拟发布字节拒」 | T001 | P7 回归网 | 新写入门 |
| `tests/contract/solution-research-quality.test.mjs` | NEW | 三组坏例＋好例：`ORACLE-P30-EXIT-THREE-POINTS`／`-RESEARCH-QUALITY`／`-READER-TIVAN-NOTSEARCH`（`ORACLE-P30-INTENT-AT-REQUIREMENTS` 落在上一个文件，只此一处） | T002→T003→T004 同批追加（同一文件串行） | P7 回归网、P11 基线 | 各任务定稿 |
| `docs/architecture/move-map.json` | MODIFY | 两个新文件的职责、owner、真实 consumer、删除条件 | T004 | `verify-structure`、后续读者 | 文件定稿 |

- **定序写主**：`tests/contract/task-breakdown-wiring.test.mjs` 由 T001 持笔（断言翻转与新增正例）；
  T003 只被允许动两件夹具事实：把 `:421` 的 `created_at` 钉死为早于启用日、给 v1 用例加一份独立夹具
  （不改 T001 写的断言），且开工前重读 T001 的当前字节。
  `check-stage-steps.mjs` 与两个新文件同一时刻只有一位持笔者，按 T001→T002→T003→T004
  串行；`skills/solution-research/SKILL.md` 按 T001→T003→T004 逐段接力，后写者开工前重读前写者当前字节。
- **共享文件与前后写者**：`check-stage-steps.mjs` 同时被 P4／P9／P10／P18／P19 写——
  本卡只在 P29（P9 包）与 P24／P25 落盘之后开工，开工前重读当前字节；`stage-runtime.mjs` 同时被
  P3／P4／P5／P6／P19 写——本卡只改 `:2827-2848` 一块；8 份 route 文件同时被
  P4／P5／P6／P16 写——本卡只删一个从句。
- **接口符号清单**：`solutionResearchGateGaps`（签名不变；v0 行为不变，v1 更严）、
  `requirementsDiscoveryGateGaps`（加可选 `decisionText`，默认读磁盘不变）、
  `formalIntentChanges`（不动）、`cardSkillRef`／作者卡两处调用（**调用点不动，但 v1 下读到的判据更严**）、
  `dispatch.mjs:693`（同上）。
- **合并责任**：T001 的两端读数（写入门换位置＋8 份 route 文本一致）是 T002 的前置；
  T002 的启用日配置与出口判据是 T003／T004 的前置（没有它，新判据对历史夹具生效会把基线刷红）。

## 每张任务卡怎么写？

### 任务 1：把正式意图的写入门换到需求发现闸上

为什么做：今天写正式意图判的是方案调研出口（`stage-runtime.mjs:2834-2845`），而这条路**从不读**
需求发现闸（`grep -c` = 0）。后果是顺序被机器锁成「先方案后意图」，与 R27／R29 要求相反。
谁在什么时候用：`p30-intent-author`｜T002 之前｜拿 `decision-log.md` 拟发布字节与需求闸三件产物｜
看到缺闸时被拒并点名「需求发现闸」、闸齐时即使没有「方案调研与确认」也能写｜不改出口字段。
交付什么：`stage-runtime.mjs` 的判据替换与报错文本；`requirementsDiscoveryGateGaps` 的可选
`decisionText`；`check-stage-steps.mjs:2668` 的报错文本去掉「首次写正式意图」；
8 份 route 文件的从句删除；`skills/reuse-registry.md:30` 的登记改写；
`skills/solution-research/SKILL.md:12-18` 与 `:62-71` 两段；`task-breakdown-wiring.test.mjs` 的两处断言
与新正例。
不做什么：不动方案出口的八字段判据与三 ref 检查（T003 才动）；不动第 4 步与派发两处（T002 才动）；
不给写入门加启用日（这是修接线错误，不是新增约束）。
前置：开工就绪表 12 条读数；P29 的 `requirementsDiscoveryGateGaps` 已落盘（若未落盘，
写入门先只接旧四件并记 `incomplete`，不自己实现一套八动作）。
怎么做：先写坏例——① 需求闸三件缺任一，与正式意图同一次 draft，必须退非 0 并点名
「需求发现闸／交接包／分母／覆盖核对」；② 需求闸三件齐、`decision-log.md` 里**没有**
「方案调研与确认」节，同一次 draft 必须退 0 且字节落盘；③ 同一次 draft 把「需求发现与交接」节删掉
并写正式意图，必须按**拟发布字节**判。再改判据：把 `solutionResearchGateGaps` 调用换成
`requirementsDiscoveryGateGaps({taskPath, materialRoot, decisionText: 拟发布字节})`，报错文本写
「正式意图写入门未过：… 属正式意图变化，但 …；正式意图只在需求发现闸（交接包／分母／覆盖核对／
逐条确认）之后发布，方案调研出口不管这一步；已发布字节保持原样」。再删 8 份 route 的从句
（只删「、不写正式意图」六字及其前的顿号），改 SKILL 的两段与登记行，最后改测试。
怎么验收：验收 1、2。
证据：`quality/evidence/build-code/P30/acceptance/AC-P30-001/`（三份坏例与一份好例的 stderr 与
`sha256` 前后对照）。
下游（含何时停）：T002 在出口接判据；若 P29 的闸函数在本卡开工时尚未落盘，停 T001 的坏例 ①，
只落 ②③ 与文本改动，记 `incomplete`＋owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-29-a；AC-P30-001；spec FR：FR-P30-001；本卡验收 1、2
- **输入**: `stage-runtime.mjs:2820-2850`；`check-stage-steps.mjs:2498-2557`、`:2558-2735`、`:2668`；`display:357-367`；`research/2026-12-12-004:436-443`
- **文件 / 符号**: 文件：`tools/cli/stage-runtime.mjs`、`tools/cli/check-stage-steps.mjs`、`skills/solution-research/SKILL.md:12-18`、`:62-71`、`skills/reuse-registry.md:30`、8 份 route 文件、`tests/contract/task-breakdown-wiring.test.mjs`；符号：`requirementsDiscoveryGateGaps`（加 `decisionText`）、`formalIntentChanges`（不动）、`stageRuntimeMain` 的 `artifact` 分支
- **动作**: 三个坏例红 → 换判据（拟发布字节）→ 报错文本 → 删 8 处从句 → SKILL 两段 → 登记行 → 测试翻转
- **使用场景**: `p30-intent-author`｜T002 之前｜拟发布字节＋需求闸三件（`tools/cli/stage-runtime.mjs`）｜看到缺闸被拒、闸齐放行｜不改出口字段
- **输出 / 失败**: 输出新的写入门与四份读数；失败信号是缺需求闸仍能写、或拒绝后字节被改
- **边界 / 禁止改动**: `check-requirements-table.mjs`、`skills/wh-review/`、`skills/task-breakdown/`、`phases/index.md`、`spec.md`、既有 Phase 卡；不改出口八字段
- **依赖**: 无（本卡首个任务）；P29 的 `requirementsDiscoveryGateGaps` 落盘是坏例 ① 的前置
- **测试层级 / 技能**: 合同测试（`node --test`）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 沿用 `task-breakdown-wiring.test.mjs` 的 `p3RouteFixture`（真临时 git 仓库＋真 CLI）；需求闸三件按 `make-decision-common-steps.test.mjs:404-410` 的换算落盘
- **RED/GREEN 门禁命令**: `node --test --test-name-pattern="ORACLE-P30-INTENT-AT-REQUIREMENTS|ORACLE-P3-ORDER" tests/contract/task-breakdown-wiring.test.mjs`
- **预期退出码**: RED nonzero（非 0）；GREEN 0
- **RED 目标失败**: ORACLE-P30-INTENT-AT-REQUIREMENTS；在未改字节上，「需求闸齐、无方案调研节 → 正式意图可写」必须失败（今天被拒），且 stderr 是「方案调研出口未过…」
- **GREEN 判定器**: ORACLE-P30-INTENT-AT-REQUIREMENTS；同一用例转绿；缺需求闸的用例退非 0 且 stderr 含「需求发现闸」；拒绝后 `sha256(decision-log.md)` 不变；同稿删闸节按拟发布字节拒
- **证据**: `quality/evidence/build-code/P30/acceptance/AC-P30-001/`
- **覆盖上限**: 只证明判据换了位置、且判的是拟发布字节；不证明需求闸的八动作本身（归 P29），不证明「用户真的先确认了意图」
- **停止 / 恢复**: P29 未落盘即停坏例 ①；8 份 route 文件里出现本卡未预期的字节差异即停，先查是不是别的包还在写
- **完成**: 前置＝三个坏例红读数；完成条件＝坏例 ①②③ 与好例各一份读数落盘、8 处从句删净（`grep -rl` = 0）、`task-breakdown-wiring` 全绿

### 任务 2：把第 3 步出口从「节非空」接成真判据

为什么做：四档 `steps.json` 第 3 步的声明写着「未取得肯定答复即停在此处」，但检查器只判
「`decision-log.md#方案调研与确认` 节非空」（`check-stage-steps.mjs:472-474`），
从不调用 `solutionResearchGateGaps`——声明在出口，执行在写入门。R29 的三件里，
本卡把「首次用草图/方案」解释为这一处（解释与理由见「这一 Phase 交出什么？」）。
谁在什么时候用：`p30-exit-author`｜T003 之前｜拿第 3 步完成卡与挂载声明｜
看到否决／待答／另一版都让本步未判定｜不改第 4 步与派发的调用点。
交付什么：`runStageStepsCheck` 里按 `record.attached` 命中当前步时跑出口判据；
`config/solution-research-gate.json`（启用日 v0／v1，**配置缺失或非法按 v1**）；
新测试文件第二组（CLI 级夹具）。
不做什么：不改「挂在第 3 步、早于第 4 步」的静态校验；不新增第四个时点。
前置：T001 落盘。
怎么做：先写坏例——用真实 `workflows/make-decision/steps.json` 与三档 `flows/*/steps.json` 的
副本建夹具仓库，材料根写一份结论为「待答」的 `方案调研与确认`（三个 ref 都可读、版本同版），跑
`--stage=make-decision --step=3 --repo-root=<夹具仓库> --task-path=<根> --material-root=<根>`，
必须退非 0 且点名「结论」；同一夹具改成「认可当稿」后必须退 0；
把任务 `created_at` 改成早于启用日，同两份夹具都必须回到旧行为。
再改代码：在 `runStageStepsCheck` 里、紧接 `stageCommonEntries` 计算处（`check-stage-steps.mjs:3011-3012`
那句 `const requirementsGateRequired = …` 之后）加一段：取 `stageCommonEntries`，
`find(entry => entry.common_id === SOLUTION_RESEARCH_COMMON_ID && entry.mounted)`，
当 `entry.attached === step.step_slug` 且该任务属 v1 时，跑
`solutionResearchGateGaps({taskPath, materialRoot})` 并把缺口并进该步；v0 保持原样。
最后落 `config/solution-research-gate.json`，读取器对「文件缺失／JSON 非法／字段缺失」都按 v1 处理
（fail-closed）并记 `incomplete`：此时 `activated_at` 不可知，不能假装能判 v0；配置修好之后按
`created_at` 重判（该 v0 的仍回到 v0），不把一次配置故障变成任务的永久升级。
只有「任务无 `created_at`」或「配置可读且 `created_at < activated_at`」才走 v0。
怎么验收：验收 3、5。
证据：`quality/evidence/build-code/P30/acceptance/AC-P30-002/`（v1 待答／v1 认可／v0 待答／v0 认可／
配置损坏五份 output）。
下游（含何时停）：T003 在这条链上加研究质量判据；若 v0 夹具从绿变红，停 T002 先修启用日读取。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-29-b；AC-P30-002；spec 编号：FR-P30-001、FR-P30-002、FR-P30-003、FR-P30-004；AC-P30-005；本卡验收 3、5
- **输入**: `check-stage-steps.mjs:377-475`、`:2420-2496`、`:3011-3012`、`:3060-3100`；四档 `steps.json` 第 3 步声明
- **文件 / 符号**: 文件：`tools/cli/check-stage-steps.mjs`、`config/solution-research-gate.json`（新建）、`tests/contract/solution-research-quality.test.mjs`；符号：`SOLUTION_RESEARCH_COMMON_ID`、`stageCommonEntries`、`solutionResearchGateGaps`
- **动作**: 五例红（v1 待答红、v1 认可绿、v0 待答绿、v0 认可绿、配置损坏红）→ 出口接判据 → 启用日配置（fail-closed）
- **使用场景**: `p30-exit-author`｜T003 之前｜第 3 步完成卡与挂载声明（`tools/cli/check-stage-steps.mjs`）｜看到否决/待答让本步未判定｜不改调用点
- **输出 / 失败**: 输出五份 output 与配置；失败是 v1 待答仍判完成、配置损坏却放行、或 v0 夹具新增失败名
- **边界 / 禁止改动**: 第 4 步与派发的**调用点**；`resolveCommonSteps` 的静态位置校验；`phases/index.md`
- **依赖**: T001；`config/solution-research-gate.json` 由本任务新建
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 夹具仓库（`steps.json`＋三档 flow 副本）＋临时材料根＋`task.json`（带早于／晚于启用日两种 `created_at`、以及配置损坏一份）
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/solution-research-quality.test.mjs -t ORACLE-P30-EXIT-THREE-POINTS`
- **预期退出码**: RED nonzero（非 0）；GREEN 0
- **RED 目标失败**: ORACLE-P30-EXIT-THREE-POINTS；「v1 任务结论待答仍判第 3 步完成」必须失败：今天退 0
- **GREEN 判定器**: ORACLE-P30-EXIT-THREE-POINTS；v1 待答非 0 且点名「结论」；v1 认可退 0；v0 两份与今天同结论；配置损坏退非 0
- **证据**: `quality/evidence/build-code/P30/acceptance/AC-P30-002/`
- **覆盖上限**: 只证明出口按挂载点跑判据、启用日分档生效；不证明「草图真的被用户看过」
- **停止 / 恢复**: v0 夹具新增失败名即停；配置损坏却放行即停（那是 fail-open 回归）
- **完成**: 前置＝五例读数；完成条件＝五份 output、配置可读、既有基线失败名只减不增

### 任务 3：把研究质量从「字段有值」升成「原件、草图、答复三件对得上」

为什么做：今天出口只判八字段有值、三 ref 可读、展示版本=当稿版本、结论=认可当稿
（`check-stage-steps.mjs:2649-2730`）。研究原件可以是四个空标题；草图可以是
`display.md` 一句「已展示」；答复可以是作者自己写的 `reply.md`——都能过。
谁在什么时候用：`p30-research-author`｜T004 之前｜拿研究原件、`sketch-display.json`、`sketch-reply.json`｜
看到缺节／缺键／sha 不符各被具名拒绝｜不改内容质量判据。
交付什么：`src/solution-research/domain/solution-research-rule.mjs`（纯判断）、
`runtime/stage/solution-research-evidence.mjs`（读取器）、`solutionResearchGateGaps` 改成薄适配器、
`skills/solution-research/SKILL.md:38-60` 的机器可读形状扩到 v1、新测试文件第三组。
不做什么：不判「取舍成不成立」「草图可不可操作」「答复是谁说的」；不要求任何检索件；
**不改 `:2673` 的八字段循环**（第 9 项由 T004 以 v1 附加项的方式加，不进这个数组）。
前置：T002（启用日配置）。
怎么做：先写坏例——① 研究原件缺「用户原答」节；② 「候选与取舍」只有一条；③ 「现状与依据」的
条目没有可打开的 ref；④ `sketch-display.json` 缺 `displayed_at`；⑤ `items` 缺「失败接手」；
⑥ `sketch-reply.json` 的 `sketch_sha256` 与展示文件字节不符；⑦ 答复 `sketch_ref` 与「草图展示」
不是同一路径；⑧ 答复 `version` 与当稿不符；⑨ 答复 `question_id` 与展示文件的不等；
⑩ 研究原件的「用户原答」节引文与答复文件原文不一致。再写纯判断：四节按二级标题逐字匹配
（`现状与依据`／`候选与取舍`／`具体草图`／`用户原答`），候选节至少两个条目且各含「代价」
「否决」类字样（**只证有这一栏，不证取舍成立**，写进覆盖上限）；草图 schema 要
`version`／`question_id`／`question`／`displayed_at`／`items`（四项键：改哪里／谁发现／失败接手／如何验证）／
`user_visible_summary`；答复 schema 要 `sketch_ref`／`sketch_sha256`／`question_id`／`version`／
`reply_text`／`session_or_turn`；判据：`sketch_sha256`＝展示字节 sha256、`sketch_ref`＝`草图展示`同路径、
`version`＝当稿、`question_id` 与展示相等、`reply_text` 逐字出现在研究原件「用户原答」节。
再写读取器：解析 ref、读字节、算 sha、读启用日、拼成纯判断输入；读不到返回具名缺口而不是抛。
最后把 `solutionResearchGateGaps` 改成：先跑既有八字段判据（`:2673` 循环不动），v1 时再委托纯判断模块并合并缺口。
怎么验收：验收 4、5。
证据：`quality/evidence/build-code/P30/acceptance/AC-P30-003/`（十份坏例＋一份完整好例）。
下游（含何时停）：T004 在同一模块上加独立读者、题面模板与「不是搜索技能」的负例；
若第二节标题写法在不同档已有既成习惯，停 T003 先只认这四种逐字标题并在 skill 里写清。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-30-1、R-30-2、R-30-3；AC-P30-003；spec FR：FR-P30-003；本卡验收 4、5
- **输入**: `check-stage-steps.mjs:2558-2735`（尤其 `:2561`、`:2673`）；`research/2026-12-12-004:445-456`；`skills/solution-research/SKILL.md:38-60`
- **文件 / 符号**: 文件：`src/solution-research/domain/solution-research-rule.mjs`（新建）、`runtime/stage/solution-research-evidence.mjs`（新建）、`tools/cli/check-stage-steps.mjs`、`skills/solution-research/SKILL.md`、`tests/contract/solution-research-quality.test.mjs`、`tests/contract/task-breakdown-wiring.test.mjs`（把 `:421` 的夹具 `created_at` 钉死为早于启用日）；符号：`evaluateSolutionResearch`、`solutionResearchEvidence`、`solutionResearchGateGaps`
- **动作**: 十个坏例红 → 纯判断（四节／schema／绑定）→ 读取器（读字节与 sha）→ 适配器合并 → skill 正文
- **使用场景**: `p30-research-author`｜T004 之前｜研究原件＋两份 JSON（`src/solution-research/domain/solution-research-rule.mjs`）｜看到缺节/缺键/sha 不符各拒｜不改内容判据
- **输出 / 失败**: 输出纯判断与读取器＋十份坏例读数；失败是空节仍绿、一条候选仍绿、sha 不符仍绿、题号不符仍绿
- **边界 / 禁止改动**: `:2673` 的八字段循环；`dispatch.mjs`；`skills/deep-research/`；任何检索能力的登记
- **依赖**: T002
- **测试层级 / 技能**: 合同测试（vitest，纯函数＋临时材料根）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 临时材料根＋`task.json`（v1）＋四节研究原件＋两份 JSON；不建 git 仓库
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/solution-research-quality.test.mjs -t ORACLE-P30-RESEARCH-QUALITY`
- **预期退出码**: RED nonzero（非 0）；GREEN 0
- **RED 目标失败**: ORACLE-P30-RESEARCH-QUALITY；「研究原件四节只剩三个标题」必须失败，今天退 0
- **GREEN 判定器**: ORACLE-P30-RESEARCH-QUALITY；十个坏例各点名缺哪一件；完整好例退 0；既有八字段坏例（空值、三 ref 同文件、版本不符）仍红
- **证据**: `quality/evidence/build-code/P30/acceptance/AC-P30-003/`
- **覆盖上限**: 只证明「节／条目数／schema／sha／版本／题号」可判；不证明四节内容为真、不证明取舍成立、不证明答复是用户本人所答
- **停止 / 恢复**: 既有八字段坏例因为适配器改写而变绿即停；纯判断模块出现任何 import 即停（零 import 是内层规则）
- **完成**: 前置＝十个坏例红读数；完成条件＝十红一绿、既有出口坏例不退化、skill 的 v1 形状可照抄

### 任务 4：让「谁判过、题面是哪句、要不要检索」三件事各有落点

为什么做：R30 还差三件：独立读者结论要落盘（今天只有一句「由主会话与独立读者读原件判断」）、
题面要可判（今天只判字段在）、并明确它不是搜索技能（今天没有任何判据）。
谁在什么时候用：`p30-reader-author`｜本包收口前｜拿 `research/reviews/` 下的读者结论与题面｜
看到读者结论与所判字节 sha 绑定、题面模板与档位一致｜不冒充机器判身份。
交付什么：v1 附加字段 `独立读者`（**不进 `:2561` 的八项数组**；`solutionResearchFields` 在 `:2570`
按 `SOLUTION_RESEARCH_FIELDS.includes(key)` 过滤，所以 v1 分支要有自己的解析——用 `V1_EXTRA_FIELDS`
单独读该字段，或把 `:2570` 的过滤改成「八项＋v1 附加项」而 `:2673` 的必填循环仍只用八项）、
读者结论文件头字段判据、
题面模板与档位相等判据、「不要求检索件」的负例、`move-map` 两条登记、`SKILL.md:95-101` 的三条覆盖限制。
不做什么：不判读者身份真伪；不跨四档比较题面；不把 `skills/deep-research/` 接成必需项。
前置：T003（同一纯判断模块）。
怎么做：先写坏例——① `独立读者` 字段缺；② 读者结论文件 `target_sha256` 与研究原件不符；
③ `verdict: needs_revision` 却当认可；④ 题面写成一句自由文本（不合模板）；
⑤ 题面模板里的档位令牌与 `decision-log.md#级别与路线` 的真实档位不符。
另加一条**正例**：一份没有任何检索件的完整夹具（四节齐、schema 齐、绑定对、读者 `pass`）必须退 0。
再写纯判断：读者结论头字段（`reader_id`／`target_sha256`／`verdict`）与题面模板
（`题面：<业务题>｜本档：<complex|normal|small|planning>｜第 3 步研究出口`）；
档位从 `levelAuthority` 的真实选择行取，不从题面自己取。再在 skill 里写清落点约定
（`quality/evidence/research/reviews/<...>-solution-research-review.md`）与
「本技能不是搜索技能，外部发现读 `skills/deep-research/SKILL.md`」一句。
最后在 `docs/architecture/move-map.json` 登记两个新文件。
怎么验收：验收 4、5、6。
证据：`quality/evidence/build-code/P30/acceptance/AC-P30-004/`（五份坏例；正例与 T003 的完整好例共用一份，
该好例刻意不含检索件）。
下游（含何时停）：P7 把四个 `ORACLE-P30-*` 收进回归网；P11 用基线差集判红不增；
若读者结论头字段与 `quality/reviews/` 的记录格式冲突，停 T004 先只认新目录的
`-solution-research-review.md` 一种。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-30-4、R-30-5、R-30-6；AC-P30-004；spec 编号：FR-P30-003、FR-P30-004；AC-P30-006；本卡验收 4、5、6
- **输入**: `research/2026-12-12-004:457-464`；`check-stage-steps.mjs:583`（`levelAuthority`）、`:2676-2677`（题面判据现状）；`skills/solution-research/SKILL.md:60`、`:95-101`
- **文件 / 符号**: 文件：`src/solution-research/domain/solution-research-rule.mjs`、`runtime/stage/solution-research-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`skills/solution-research/SKILL.md`、`docs/architecture/move-map.json`、`tests/contract/solution-research-quality.test.mjs`；符号：`levelAuthority`（只读）、v1 附加字段常量（新建，不改 `SOLUTION_RESEARCH_FIELDS`）
- **动作**: 五坏例红＋两正例绿 → 纯判断（读者／题面）→ skill 落点约定与「不是搜索技能」→ move-map
- **使用场景**: `p30-reader-author`｜收口前｜读者结论与题面（`src/solution-research/domain/solution-research-rule.mjs`）｜看到 sha 绑定与档位一致｜不冒充身份判定
- **输出 / 失败**: 输出七份读数与登记；失败是 `needs_revision` 仍放行、题面自由文本仍绿、无检索件被误判为缺件
- **边界 / 禁止改动**: `skills/wh-review/` 的记录格式；`quality/reviews/` 既有文件；`skills/deep-research/`；`:2561` 的八项数组
- **依赖**: T003
- **测试层级 / 技能**: 合同测试（vitest）；主技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**: 临时材料根＋v1 `task.json`＋研究原件＋两份 JSON＋`research/reviews/` 一份读者件
- **RED/GREEN 门禁命令**: `npx --no-install vitest run tests/contract/solution-research-quality.test.mjs -t ORACLE-P30-READER-TIVAN-NOTSEARCH`
- **预期退出码**: RED nonzero（非 0）；GREEN 0
- **RED 目标失败**: ORACLE-P30-READER-TIVAN-NOTSEARCH；「读者 verdict 是 needs_revision 但出口退 0」必须失败：今天根本没有这层判断
- **GREEN 判定器**: ORACLE-P30-READER-TIVAN-NOTSEARCH；五坏例各拒；无检索件的好例与完整好例都退 0；读者件 sha 与所判字节一致才算有结论
- **证据**: `quality/evidence/build-code/P30/acceptance/AC-P30-004/`
- **覆盖上限**: 只证明「读者件可读、sha 绑定、verdict 词、题面形状与档位」；不证明读者是独立的人或独立上下文，不证明题面在四档之间真的同一句
- **停止 / 恢复**: 读者件格式与 `quality/reviews/` 冲突即停并只认新目录；题面模板与既有真实 `decision-log` 写法差太远即停，改两段式并写明迁移口径，不静默放宽
- **完成**: 前置＝五坏两正读数；完成条件＝七份读数落盘、v1 附加字段可读、`grep` 能在 skill 里找到落点约定与「不是搜索技能」一句

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，
结果由下游接受。本 Phase 是代码＋方法正文类，回放用临时任务根／夹具仓库与真 CLI，
不拿当前任务的材料根当正控。

### 验收 1：AC-P30-001 意图门只在需求闸上拦

- **怎么验**：`p30-test-runner` 用三份材料各跑一次 `node tools/cli/stage-runtime.mjs run --action=draft --stage=make-decision --name=decision-log.md`：
  ① 需求闸三件缺任一（与正式意图同一次 draft）② 需求闸三件齐但**没有**「方案调研与确认」节
  ③ 需求闸齐、同一次 draft 删掉「需求发现与交接」节后再写正式意图。
- **测试数据从哪来**：`task-breakdown-wiring.test.mjs` 的 `p3RouteFixture`（真临时 git 仓库、真任务根、
  真 CLI）；三件产物按 `make-decision-common-steps.test.mjs:404-410` 的换算落盘。
- **怎样算通过**：① 退非 0，stderr 点名「需求发现闸」，`sha256(decision-log.md)` 不变；
  ② 退 0 且字节落盘（这是**正例**，不是失败）；③ 退非 0。判据命令见
  `node --test --test-name-pattern="ORACLE-P30-INTENT-AT-REQUIREMENTS" tests/contract/task-breakdown-wiring.test.mjs`，
  原件落 `AC-P30-001/sha-before-after.txt`。
- **证据是哪一份**：`AC-P30-001/`（`no-gate.output`、`gate-only.output`、`gate-removed-same-draft.output`、
  `sha-before-after.txt`）。
- **谁判**：未参与实现的独立子代理 `p30-ac1-judge`。
- **什么条件停手**：① 退 0、或 ② 退非 0、或 ③ 退 0，任一即停 T001。
- 证明哪几条需求：R29-a、AC-P30-001。
- 根本没做：只改 `:2845` 的报错文本、判据仍读方案出口——判不通过，因为 `gate-only.output` 会退非 0。
- 现场来源：`stage-runtime.mjs` 的新判据与 `requirementsDiscoveryGateGaps` 的 `decisionText`。
- 下游角色：`p30-ac2-judge`｜不同上下文｜接受动作＝在「闸齐」夹具上核三处拦截点。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 2：AC-P30-001 三处拦截点仍在，第四处已移走

- **怎么验**：`p30-test-runner` 在「需求闸齐」的同一夹具上各跑一次：① 第 4 步读拆包正文
  （`node tools/cli/check-stage-steps.mjs --stage=make-decision --step=4 --read-step-skill=skills/task-breakdown/SKILL.md#breakdown-method --task-path=<根> --material-root=<根> --repo-root=<夹具仓库>`）
  没有当稿认可；② `node skills/decision-maker/scripts/dispatch.mjs <ctx.json> --out <dir>` 缺当稿认可；
  ③ 第 5／7 步作者卡 `--card` 没有当稿认可；④ 写正式意图必须**不再**被这三处任一拦。
- **测试数据从哪来**：`task-breakdown-wiring.test.mjs` 的三处既有夹具（`:570-590` 读、`:628-653` 派、
  `:676-690` 作者卡）与 T001 的写入门夹具。
- **怎样算通过**：①②③ 各退非 0 并点名「方案调研出口／当稿／派包前置」；④ 退 0。
  四份 stdout 落 `AC-P30-001/`，同批给出「三件还在、第四件已移走」的对照行。
  说明：②③ 是同一个「首次派包」时刻的两个入口（派发脚本与作者卡），合并计一件；
  ① 是「首次读拆包正文」；④ 是被移走的第四处。
- **证据是哪一份**：`AC-P30-001/`（`read-no-approval.output`、`dispatch-no-approval.output`、
  `author-card-no-approval.output`、`intent-write-allowed.output`）。
- **谁判**：未参与实现的独立子代理 `p30-ac2-judge`。
- **什么条件停手**：①②③ 任一退 0（拦截点被误删）或 ④ 退非 0（意图门没真的换位置）即停。
- 证明哪几条需求：R29-b、AC-P30-001。
- 根本没做：只删写入门、不检查三处还在——判不通过，因为删过头时 ①②③ 会变绿而没人发现。
- 现场来源：`check-stage-steps.mjs:2141`、`:3106`、`dispatch.mjs:693`。
- 下游角色：`p30-ac3-judge`｜不同上下文｜接受动作＝加第 3 步出口判据。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 3：AC-P30-002 第 3 步出口按判据判，v0 任务保持旧行为

- **怎么验**：`p30-test-runner` 用同一夹具仓库四份材料各跑一次
  `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=3 --repo-root=<夹具仓库> --task-path=<根> --material-root=<根>`：
  v1 待答、v1 认可、v0 待答、v0 认可；另跑一份配置损坏的材料。
- **测试数据从哪来**：真实 `steps.json` 副本＋临时材料根；v0／v1 由 `task.json.created_at` 与
  `config/solution-research-gate.json` 的 `activated_at` 决定；`--repo-root` 必须指向夹具仓库，
  否则读的是安装根的真实 `steps.json`。
- **怎样算通过**：v1 待答退非 0 且点名「结论」；v1 认可退 0；v0 两份与今天同结论（待答也退 0）；
  配置损坏退非 0（fail-closed）。五份 stdout 落 `AC-P30-002/`，命令同 T002 的门禁命令。
- **证据是哪一份**：`AC-P30-002/`（四份 output 与 `activated-at.txt`、`config-broken.output`）。
- **谁判**：未参与实现的独立子代理 `p30-ac3-judge`。
- **什么条件停手**：v0 夹具新增失败名、v1 待答退 0、或配置损坏却退 0，任一即停 T002。
- 证明哪几条需求：R29-b、AC-P30-002。
- 根本没做：只把出口文字改严、不接判据——判不通过，因为 v1 待答会退 0。
- 现场来源：`runStageStepsCheck` 的挂载点判定与 `config/solution-research-gate.json`。
- 下游角色：`p30-ac4-judge`｜不同上下文｜接受动作＝在 v1 任务上加研究质量坏例。
- 判据时点：T002 完成之后、T003 开工之前。

### 验收 4：AC-P30-003／004 研究原件、草图、答复、读者四件对不上就拒

- **怎么验**：`p30-test-runner` 用 16 份材料各跑一次同一入口：
  `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=3 --repo-root=<夹具仓库> --task-path=<根> --material-root=<根>`。
  10 份研究质量坏例（T003）＋5 份读者／题面坏例（T004）＋1 份完整好例
  （这份好例**刻意不含任何检索件**，因此同时充当 R30-6 的负控：出口不要求检索）；
  每份材料只改一处，逐份的 `solutionResearchGateGaps` 缺口落 `.output`。
  同一组判据的标签化回归由 T003／T004 在 `solution-research-quality.test.mjs` 落盘后接管
  （`-t ORACLE-P30-RESEARCH-QUALITY`／`-t ORACLE-P30-READER-TIVAN-NOTSEARCH`）。
- **测试数据从哪来**：临时材料根＋v1 `task.json`；坏例各自只改一处。
- **怎样算通过**：10＋5 份坏例各退非 0 且点名缺哪一件；1 份完整好例退 0；既有八字段坏例
  （空值、三 ref 同文件、版本不符）仍红。判据命令同上，原件落 `AC-P30-003/` 与 `AC-P30-004/`。
- **证据是哪一份**：`AC-P30-003/`（10 份 `.output`＋`gaps.txt`）、`AC-P30-004/`（4 份 `.output`＋2 份好例）。
- **谁判**：未参与实现的独立子代理 `p30-ac4-judge`。
- **什么条件停手**：任一坏例退 0，或「无检索件的好例」被误拒，即停对应任务。
- 证明哪几条需求：R30-1～R30-4；R30-5 只证形状、R30-6 只证不要求检索（四档一致与身份真实性不在内）。
- 根本没做：只判「文件存在」而不读字节——判不通过，因为 sha 不符那条会退 0。
- 现场来源：`src/solution-research/domain/solution-research-rule.mjs` 与读取器。
- 下游角色：`p30-ac5-judge`｜不同上下文｜接受动作＝跑回归与基线差集。
- 判据时点：T003／T004 完成之后。

### 验收 5：AC-P30-005 基线失败名只减不增

- **怎么验**：`p30-test-runner` 在 T001–T004 完成后跑
  `node --test tests/contract/task-breakdown-wiring.test.mjs` 与
  `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/make-decision-common-steps.test.mjs tests/contract/solution-research-quality.test.mjs`，
  把失败名与基线逐名比对（基线命令与原件见 `05-readiness.txt` 第 9、10 条与 `AC-P30-REGRESSION/`）。
- **测试数据从哪来**：`05-readiness.txt` 的基线：`11/11 pass` 与 `9 failed／274 passed（283）`，
  9 个失败名逐一登记。
- **怎样算通过**：`task-breakdown-wiring` 全绿（含翻转后的两处断言）；`check-stage-steps` 的失败名集合
  是基线集合的子集；`make-decision-common-steps` 全绿；新测试文件全绿。
- **证据是哪一份**：`AC-P30-REGRESSION/`（`baseline-names.txt`、`after-names.txt`、`diff.txt`）。
- **谁判**：未参与实现的独立子代理 `p30-ac5-judge`。
- **什么条件停手**：出现基线里没有的失败名即停，先归因。
- 证明哪几条需求：R29、R30（不得以破坏既有行为换新判据）。
- 根本没做：只跑新测试文件——判不通过，因为 `diff.txt` 没有既有失败名对照。
- 现场来源：四个测试文件的当前字节与基线原件。
- 下游角色：`P11 基线作者`｜不同上下文｜接受动作＝把 9 个失败名与新 oracle 收进基线表。
- 判据时点：T004 完成之后、收口之前。

### 验收 6：AC-P30-006 陌生人只读卡能开工（首卡六项＋三问）

- **怎么验**：一个没参与写卡的独立读者（`p30-stranger`）只读本卡，先按
  `skills/phase-maker/SKILL.md:247` 的**首卡六项**回读：目标、操作、成立条件、成败信号（含一条必须
  失败的坏例）、真跑或替代边界、执行者与原件；再答三问：① 正式意图的写入门今天在哪、改后在哪（今天读哪个判据、改后读哪个判据）；
  ② 要摘掉哪一个调用能让「第 3 步出口不再判质量」；③ 改坏之后第一条会红的命令是什么。
- **测试数据从哪来**：本卡当前字节与目标仓 HEAD `55dc65c1`（读者只读，不改文件）；
  命令取自本卡「首读／首改／判错」三行与 T001 的门禁命令。
- **怎样算通过**：六项各能用卡内文字回答；三问全答且能指到具体文件＋行号＋可复制命令；
  答不出或只能复述卡面即不通过。原答逐字落 `quality/evidence/converge/P10/stranger/06-stranger-replay.md`。
- **证据是哪一份**：`quality/evidence/converge/P10/stranger/`
  （`06-stranger-replay.md`，内含原答逐字、卡住原句与「读了哪些卡外文件」清单）。
- **谁判**：未参与写卡的独立子代理 `p30-stranger`（与写卡者不同上下文）。
- **什么条件停手**：六项任一答不出或三问任一答不出即补卡，补完只重跑本条。
- 证明哪几条需求：R29-a、R29-b（卡面可执行性）。
- 根本没做：只把卡读一遍就说「清楚」——判不通过，因为没给命令与行号。
- 现场来源：本卡全文与代码现状段。
- 下游角色：`run-phase` 执行者｜不同上下文｜接受动作＝按三行开工。
- 判据时点：本卡定稿之后。

## 怎么验证？

- **测试面一：R29 写入门**。`node --test tests/contract/task-breakdown-wiring.test.mjs`；
  翻转后的 `ORACLE-P3-ORDER` 与新例 `ORACLE-P30-INTENT-AT-REQUIREMENTS` 必须同批绿，
  基线 11/11 变 13/13（新增两例：闸齐放行、同稿删闸节被拒）。
- **测试面二：R30 质量判据**。`npx --no-install vitest run tests/contract/solution-research-quality.test.mjs`；
  三组 `-t ORACLE-P30-*` 各红后转绿（共 16 份材料：15 坏例＋1 好例）。
- **测试面三：第 3 步出口与启用日**。同文件 `-t ORACLE-P30-EXIT-THREE-POINTS`；
  v1／v0／配置损坏五例各一份 output。
- **测试面四：既有回归**。`npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/make-decision-common-steps.test.mjs`；
  基线 `9 failed／274 passed（283）`，失败名只减不增。
- **不用测试面**：草图是否可操作、取舍成不成立、答复是否用户本人、读者是否真独立、
  题面是否是四档同一业务题——五件都属人判或不可观测；按验收 4、6 与「已知不修」执行，不写成机器门。
- **证明上限**：机器面只证明「判据在正确的时点、读正确的字节、缺件会具名」；
  不证明用户真的先确认了意图，不证明研究内容正确，不证明四档题面在同一业务题上真的相同
  （一次任务只走一档，跨档比较不可观测）。

## 下一消费者拿什么继续？

- **下游**：P7 回归网｜拿四个 `ORACLE-P30-*` 与验收 1–5 的原件｜动作是把四组坏例收进摘门表，
  并给「写入门」「第 3 步出口」「第 4 步读」「派发」四行各配一行摘门读数；本卡不替它写那四行。
- **对手方**：P29（P9 包）的写主｜拿 `requirementsDiscoveryGateGaps` 的当前字节与
  `decisionText` 新参数｜动作是确认本卡没有改它的八动作判据，只在外面加一个可选入参。
- **残余与未闭环**：① 题面跨四档、读者身份、答复身份三条覆盖上限（各自 owner 见「已知不修」）；
  ② v0 任务是永久豁免（`created_at` 不变），owner＝本 Phase 的出口判据作者，
  恢复条件＝任务以新 `task_id` 重开或 owner 书面接受；③ 第 4 步读与派发两处在 v1 下会变严，
  若 P3 的既有断言因此变红，按验收 5 的失败名差集处理，不删断言。
- **未验证项**：真实用户在第 3 步被拦时的体验（本卡只验机器判据）；四档以外路线（build-plan／
  build-prd）是否复用同一出口（今天不复用，本卡不扩）。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P30 方案门与研究质量` 节的 `FR-P30-001…004` 与 Appendix A（续）的 `AC-P30-001…006`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `src/solution-research/domain/solution-research-rule.mjs`、
  `runtime/stage/solution-research-evidence.mjs`、`config/solution-research-gate.json`、
  `tools/cli/stage-runtime.mjs`、`tools/cli/check-stage-steps.mjs`、`skills/solution-research/SKILL.md`、
  `skills/reuse-registry.md`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/steps.json`、
  `workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、
  `workflows/make-decision/flows/normal/{SKILL.md,steps.json}`、
  `workflows/make-decision/flows/small/{SKILL.md,steps.json}`、
  `tests/contract/task-breakdown-wiring.test.mjs`、`tests/contract/solution-research-quality.test.mjs`、
  `docs/architecture/move-map.json`
- **依赖**: P29（包 9：requirementsDiscoveryGateGaps 与逐条确认）；P24／P25／P26（同写 check-stage-steps.mjs／stage-runtime.mjs，本卡在其后落盘）；阶段内 T001→T002→T003→T004 串行
- **消费者**: P27 回归网、P31 基线、主会话（并入 spec 与索引行）
- **gate_cmd**: `node --test tests/contract/task-breakdown-wiring.test.mjs` 与
  `npx --no-install vitest run tests/contract/solution-research-quality.test.mjs`
- **oracle**: ORACLE-P30-INTENT-AT-REQUIREMENTS（落 `tests/contract/task-breakdown-wiring.test.mjs`，
  只此一处、只由 `node --test` 跑）；ORACLE-P30-EXIT-THREE-POINTS、
  ORACLE-P30-RESEARCH-QUALITY、ORACLE-P30-READER-TIVAN-NOTSEARCH（落
  `tests/contract/solution-research-quality.test.mjs`，只由 vitest 跑）。
  **未建前判法**：文件尚未落盘时按 `-t`／`--test-name-pattern` 标签存在与否判；落盘后按标签判，
  不得用「人读协议」冒充坏例真红。
- **evidence_path**: `planned: quality/evidence/build-code/P30/acceptance/index.json`
- **STOP**: 缺需求闸仍能写正式意图、第 4 步读或派发任一被误删、v1 待答仍判完成、
  配置损坏却放行、任一份质量坏例退 0、无检索件的好例被误拒、或出现基线里没有的失败名时，
  停对应任务；基线红原件不删，其余安全工作继续
- **覆盖 AC**: AC-P30-001（验收 1、2）、AC-P30-002（验收 3）、AC-P30-003（验收 4 的研究三件）、
  AC-P30-004（验收 4 的读者与题面）、AC-P30-005（验收 5）、AC-P30-006（验收 6）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 12 条有真实读数（基线按 `11/11`、`9 failed／274 passed` 记，
  不冒充 0；第 12 条 `check-phase-acceptance` 定稿后必须 `0 failed`）；
  完成条件＝验收 1–5 各有本次运行产生的原件与独立判词、验收 6 有陌生人原答；
  三条覆盖上限与 v0 永久豁免如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p30-intent-author` 写；T002 由 `p30-exit-author` 写
  （同改 `check-stage-steps.mjs`，同一时刻一位持笔者）；T003 由 `p30-research-author` 写
  （新模块＋读取器＋skill 正文）；T004 由 `p30-reader-author` 续写同一模块并加登记；
  T001–T004 的坏例与好例由 `p30-test-runner` 跑；首卡六项由 `p30-card-reader` 回读（验收 6 同批）；
  验收 1–5 各派一位 `p30-ac*-judge`。
- **哪一段与谁并行**：T001 必须先完成（写入门改动会改测试面一）；T002 依赖 T001；
  T003／T004 依赖 T002 的启用日配置。**没有可并行的实现段**——四个任务同改两个文件；
  只有 `solution-research/SKILL.md` 的三段与 8 份 route 文本可在 T002 跑测试时并行准备，
  但落盘仍按 T001→T003→T004 顺序。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P30-001**：pass（证据：`quality/evidence/build-code/P30/acceptance/AC-P30-001/verdict.md`）
- **AC-P30-002**：pass（证据：`quality/evidence/build-code/P30/acceptance/AC-P30-002/verdict.md`）
- **AC-P30-003**：pass（证据：`quality/evidence/build-code/P30/acceptance/AC-P30-003/verdict.md`）
- **AC-P30-004**：pass（证据：`quality/evidence/build-code/P30/acceptance/AC-P30-004/verdict.md`）
- **AC-P30-005**：pass（证据：`quality/evidence/build-code/P30/acceptance/AC-P30-005/verdict.md`）
- **AC-P30-006**：pass（证据：`quality/evidence/build-code/P30/acceptance/index.json`）
