# Phase P37 — 让四个环节出口都回答「整条链今天能不能跑」，并让「改对」可判

读者：本 Phase 的执行者（run-phase 派来的文档写者）、独立测试与独立审查者、以及下一轮要用这两条判据的验收人。
本卡只写本 Phase 的设计与验收；N3／N4 的全局 FR／AC 由主会话并入 `spec.md`，本卡不复述。

> 编号说明：设计包名是 P17（上下文包 `…/breakdown/package-context-pack.md:739-779` 的 `## P17` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P37**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 例外只有一处：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，卡末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`skills/spec-analyze/SKILL.md:136` 的整链三态那一条，和同一节 `## 意图链核对`（节标题在 `:106`）末尾的四阶段表（`:144-151`）。
- 首改路径：同文件 `:136` 那一行（换成「整链读数」），再在 `:142` 与 `:144` 之间插入
  `### 阶段出口的整链读数` 一节；`specs/acceptance/acceptance.md` 的新节插在 `## 真实consumer与接缝` 之前——
  同文件另有 P36（诊断三问）与 P28（十项口径）在写：**节序按 Phase 号**，P36 的节在前、本节的节紧随其后；
  后写者开工前 `shasum -a 256` 重读当前字节，若对方节已在位就插在对方节末尾，不改对方句子。
- 判错动作：`grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md` 改动前必须是 `1`（还在），改动后必须是 `0`（退 1）；
  同一命令若改前就是 `0`，说明字节已被别人改过，停手重核，别在旧假设上动笔。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P17/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 17），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 结果、非目标、与相邻 Phase 的区别、依据读数 |
| 本 Phase 服务哪些需求与意图？ | written | N3、N4 两行六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 结果、改动前／后、与相邻边界、风险与替代走法、未决事实、开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋三条限制 |
| 开始前读什么？ | written | 锚点表 11 行 |
| 每个文件由谁改，先做什么？ | written | 六个文件三态＋禁止改动＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 四个机器面与两个人读面、证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话、run-phase、独立测试、验收域 owner |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 收敛、候选、就绪读数在 `quality/evidence/converge/P17/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一句话可判真假——「在 HEAD `55dc65c1` 的字节上，`skills/spec-analyze/SKILL.md` 不再写『整链三态只在收口阶段报』，
  而是要求四个阶段出口各写一行整链读数（`成立`／`部分成立`／`不成立`／`未验证`，未验证必须点名未到环、预计阶段、未接环与 owner）；
  `specs/acceptance/acceptance.md` 多出两条规则：每个出口必须报整链读数、判『改对』只认同一坏例原件与一次复跑回执；
  一个没参与写卡的人只读这两处，能对一条真实失败写出可判的改对记录，也能指出一种『拿阶段绿当整链』的写法为什么会被打回。」
  对应原问题/FR：N3、N4；包 `:742` 的「四个出口各能读出整链三态（或如实记未验证）；同一坏例原件＋一次复跑回执」。
- **强制点在哪（执行时靠什么拦住，不新增门）**：两条机制都挂在本步**既有**的执行点，不新建 checker 或 gate：
  ① 整链读数并入阶段末 `spec-analyze` 报告既有的「三态并入结束披露 `requirement_coverage` 与 `current_stage_repairs`」那条（`:142`），
  而该报告是四个阶段出口的既有必需产出：make-decision／build-plan／build-code 各有 `stage-end-spec-analyze`／`final-spec-analyze` 的
  `step_slug` 与 `facts.jsonl#spec-analyze` 证据位；**build-prd 的 `steps.json` 没有同名 slug**（第 6 步是 `closeout`），
  它的出口以 `spec-analyze` 四阶段表的「第6步阶段末」为准——这一处只按表，不声称有 slug；
  缺这一行＝本阶段披露缺件；**接收方规则是本卡新增的**（`KR-CHAIN-001` 写明「缺行或写法不合规 → 退回披露；合规的 `未验证` 可正常交接」），
  不借用 `spec-analyze:156` 那个只用于「交接未发布」的「收口不完整」——那一条不覆盖缺披露字段，本卡不把它冒用成既有规则。
  ② 改对记录挂到 build-code 既有的 findings 处置动作（四态）。该动作今天对 `fixed` 要求修订位置：
  `skills/spec-plan/scripts/build-decision-baseline.mjs` 的 `reconcileFindings` 缺位置时产出 `gap` 并标 `proven:false`，
  **但 CLI 的退出码仍是 0**（它记录、不阻断）。所以这里的强制是「对账留痕＋审查问句」，不是机器拒绝——
  本卡把「同一次复跑回执」写成 `fixed` 的同一条必需输入，并点名不核销的角色，这条差别如实写在这里，不冒称「会被拦住」。
  **仍未机器强制的部分**（如实记）：披露字段与处置表目前只校验在场与修订位置，**不校验整链读数的取值、也不校验复跑回执的真伪**；
  那两件靠审查问句与独立测试，缺口与 owner 见「未决事实」第 4 条。
- **非目标**：不加门、不加检查器进程、不改 `tools/cli/**`、不改 `workflows/**`（含 planning 路线正文）、
  不改 `skills/wh-review/**`、不改 `done.md`（它自述不持有完成门）、不改 `spec.md`／`phases/index.md`／`decision-log.md`、
  不写第二套「整链」定义、不新增字段或状态机。
- **与相邻 Phase 的区别**：P36（N2 诊断三问）管「看到症状先答什么」，落点是规划第 2／4 步与审查问句；
  P28（R24／R25）在 `acceptance.md` 加「十项口径」五行指针；本卡管「出口要不要回答整链」与「改对怎么判」，
  `acceptance.md` 上是第三个写者（P36 在它前面插诊断节、P28 另在「缺口与维护」前插十项口径；三写者按 Phase 号定序，后写者重读字节）。P21–P27、P29–P32 都改门与流程，本卡一个门也不加。
- **依据（读数原件 `quality/evidence/converge/P17/05-readiness.txt`，基线 `55dc65c14644c4cf7ee1439189ede21ef23dfc84`）**：
  - 现状缺口：`grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md` = `1`；
    `grep -c '整链' specs/acceptance/acceptance.md` = `0`（退 1）；`grep -cE '改对|复跑|坏例' specs/acceptance/acceptance.md` = `0`（退 1）；
    `grep -rc 'KR-CHAIN-001' specs/acceptance/` 四文件各 `0`。
  - 字节基线：`skills/spec-analyze/SKILL.md` 475 行／78,247 B／`f5396707…`；
    `specs/acceptance/acceptance.md` 28 行／2,642 B／`75f1801b…`；`specs/acceptance/README.md` 20 行／2,366 B／`39268837…`。
  - 原句与需求：`display:485-507`；`consolidated-42.md:88-112`；`raw-requirements/2026-12-08-planning-gap-report.md:9`；
    `raw-requirements/2026-12-08-delivery-quality-report.md:490-503`（后者三列表就是「改对」的原始形态）。
  - 可改证明：`grep -c '整链' tests/contract/spec-analyze-classes.test.mjs` = `0`；改这两句不会打红既有断言。
  - 运行环境：本工作树 `node_modules` 为空（`ls` 0 项），vitest 面跑不了（`MODULE_NOT_FOUND`）；
    `node --test` 与 `npx --no-install markdownlint-cli2` 可用（后者三文件 `0 error(s)`）。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N3 | 「五个环节（调研、需求、计划、实现、验收）每一个都要回答『整条链今天能不能真跑通』；答不出就记未验证，不能拿『我这块绿了』当整链成立。spec 里要写死一条链。」 | `display:488`；`consolidated-42.md:88-99`；包 `:744-748` | 能力本来就有（七环＋整链三态），位置用错（只在收口报）：把整链读数提到四个阶段出口，五环节写成七环的聚合视图，不并存第二条链 | `p37-exit-author`｜每个阶段末写整链读数前｜本阶段材料与四个出口｜看到一行四段式读数、未到环与未接环都点名｜不新增第二条链 | T001、T002 |
| N4 | 「判一次修改对不对，不看文档写全没写全，而看『同一个坏例子再跑一遍，这次还会不会挂』。挂过的样本要留着，改完拿它复跑。」 | `display:500`；`consolidated-42.md:101-112`；包 `:750-752` | 验收域没有「改对」判据，于是「改完了」靠说明文字自证：落三件（坏例原件／复跑回执／处置）＋四类不算 | `p37-fix-recorder`｜声明一处修改已改好、或阶段收口复跑前｜本次失败的原件与改后字节｜看到三件齐的记录或 `不可判`＋owner｜不拿方案写全当改对 | T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡六个写入点只从 N3、N4 与包 P17 的成功句派生，逐条指得回：

- `spec-analyze` 的整链读数节 → N3「每个环节出口都要回答」＋「写死一条链」；七环与四阶段时点是既有字节（`:109`、`:144-151`），不新造。
- 五环节→七环映射表 → N3 的「写死一条链，别让验收人各读各的」＋`consolidated-42.md:98` 的歧义行与建议。
- `KR-CHAIN-001` → N3 的落点（`consolidated-42.md:96`：`acceptance.md`）与「组件各自绿不算」。
- `KR-FIX-001`＋三件表＋四类不算 → N4 原句（`delivery-quality-report:490`）与同件 `:492-503` 的三列表（这次的失败｜改成什么样才算解决｜怎么观测）；
  落点见 `consolidated-42.md:107`（`acceptance.md`＋`tests/contract/` 坏例原件）。
- 合同测试与两个坏例 → N4 的「同一坏例原件＋一次复跑回执」（`consolidated-42.md:111` 的建议）；测试是既有形态（`tests/contract/` 329 个文件）。
- README 两行 → 验收域入口是「什么时候读」的唯一索引（`specs/acceptance/README.md:1-3`、`AGENTS.md` 第 5 节）；缺它只有正文一条路。
- `vitest.config.mjs` 一行与 `move-map.json` 一条 → J7／J8 两条仓库事实（新增 node:test 文件要排除收集、新增文件要登记），配套不为判据。

指不到上述任一句的设计不写。本卡没有「为工具好跑而加」的字段、gate 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删整链读数节、恢复旧句 → 四个出口继续只报阶段三态，「整链」仍只在收口，N3 不成立，受损。
- 删五环节→七环映射表 → 五个环节与七环的关系重新变成口头约定，验收人各读各的，N3 的「写死一条链」受损。
- 删 `KR-CHAIN-001` → 验收域读不到整链口径，验收人不会翻技能正文，N3 的落点受损。
- 删 `KR-FIX-001` 或三件表 → 「改对」继续靠说明文字自证，N4 不成立，受损。
- 删四类不算 → 「设计上不会发生」「方案写全了」重新可以冒充改对，N4 的「理解错的样子」正是这两条，受损。
- 删合同测试与两个坏例 → 判据只有文字，收口没有可复跑的判法，N4 的「同一坏例复跑」落不了地，受损。
- 删 README 两行 → 域入口一步读不到两条规则，只剩正文一条路；对需求不是硬伤，对「可发现」是硬伤，保留。
- 删 `vitest.config.mjs` 一行 → 验收 3 的「配套两处各一行」不成立（它是 AC-P37-003 的一部分，不是可选）；另会让 CI 把 node:test 文件当空套件。
- 删 `move-map.json` 一条 → 验收 3 同一条不成立，且新文件在目录职责表里查不到（`AGENTS.md` 目录规则）。

### 三、派发前先做内部调研

- **已有什么**（`路径:行位`）：
  - 七环与四阶段出口：`skills/spec-analyze/SKILL.md:109-113`、`:144-151`；旧限制句 `:136`。
  - 块 A 的「已到」口径与三态换算：同文件 `:126-142`、`:159-160`。
  - 验收域五节与域入口表：`specs/acceptance/acceptance.md:1-28`；`README.md:1-20`；`done.md:3-9`（自述不持有完成门）。
  - 验收六件与「ORACLE 必须能 grep 到」：`specs/acceptance/acceptance.md:15`；`tools/cli/check-phase-acceptance.mjs`（本卡末 gate 用它）。
  - 四阶段时点与 step slug：`workflows/make-decision/steps.json:337`、`workflows/build-plan/steps.json:283`、`workflows/build-code/steps.json:289`。
  - 同文件夹写序：`phases/P28-ten-clause-closeout.md:182-186`、`:376-377`。
  - 纯文档 Phase 的写法样板：`phases/P35-touch-module-judgment.md`。
  - 新增测试文件的登记形态：`docs/architecture/move-map.json` 的 `skill-prune-contract.test.mjs` 条（五字段）；
    `tests/contract/repository-inventory.test.mjs:8` 读 `entries`。
  - node:test 文件的 vitest 排除写法：`vitest.config.mjs` 的 `exclude` 段（已排除多个 node:test 合同文件）。
- **缺什么**（对 N3／N4 的差距）：缺「四出口都报」这一句与四段式读数形状；缺五环节与七环的书面映射；
  缺验收域的整链口径；缺「改对」三件与四类不算；缺可复跑的结构判定器。逐条给编号，见 `03-converge.md` §一。
- **为什么不能复用**：`spec-analyze` 的「五时点回读」（`:421` 一带）回答的是「原话是否兑现」，不是「整链今天能不能跑」；
  `KR-DONE-001` 管规则退役边界，`KR-EVID-001` 管版本与归档绑定，都不是「改对」；块 A 判单 Phase 单 AC，判不出整链。
  够用的部分（七环、四阶段时点、三态换算、六件检查器）直接引用，不重写。
- **宪法与原则对照**：F5 不加 gate；F8 六件可删可回退；F10 不新增自动检查（只加一个合同测试）；F11 不新增控制面。
  P-001 格式只写一处；P-002 两条规则各给执行时强制点；P-004 不拿阶段绿当整链；P-011 整链只有一个分母；
  P-013 环节面与修改面拆两条；P-015 记 `未验证`／`unavailable`。逐条结论见 `03-converge.md` §八。

### 四、明令禁止的形态

- 在 `acceptance.md` 复制整链读数的格式（`已判环=` 那条形状只能在 `spec-analyze` 出现一次）。
- 新建第二条「整链」定义、第二个链名、或第二本分母。
- 把整链读数写成「已检查 ✓」或只写一个词而不点名未到环／未接环。
- 把 `未验证` 当通过用：四出口全写 `未验证` 却不在收口给三态之一。
- 用「设计上不会发生」「方案写全了」「别的测试绿了」当改对证据。
- 覆盖旧失败原件、或拿修改前的绿签修改后的字节。
- 新增 checker、schema、登记表、进度账本；改 `tools/cli/**`、`workflows/**`、`skills/wh-review/**`。
- 拿「外部标准已读」当依据：本包外部调研不触发（见 §三 与 `03-converge.md` §三），理由写在那里。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `spec-analyze` 的整链读数节＋退役旧句 | N3（`display:488`；`consolidated-42.md:93-98`） | 删掉则整链只在收口，N3 不成立 | 保留 |
| 五环节→七环映射表 | N3「写死一条链」（`consolidated-42.md:98`） | 删掉则两套数各读各的 | 保留 |
| `KR-CHAIN-001`（`acceptance.md`） | N3 落点（`consolidated-42.md:96`） | 删掉则验收域无整链口径 | 保留 |
| `KR-FIX-001`＋三件表＋四类不算 | N4（`display:500`；`consolidated-42.md:107-111`） | 删掉则改对靠说明自证 | 保留 |
| 合同测试＋两个坏例 | N4「同一坏例＋复跑回执」 | 删掉则判据不可复跑 | 保留 |
| `README.md` 两行 | 域入口唯一索引（`README.md:1-3`） | 删掉则一步读不到 | 保留 |
| `vitest.config.mjs` 一行 | 仓库既有排除写法 | 删掉不影响需求 | 保留（配套） |
| `move-map.json` 一条 | `AGENTS.md` 目录规则；`repository-inventory.test.mjs:8` | 删掉不影响需求 | 保留（配套） |

反向：N3、N4 逐条对回上表，无「漏源」；N3 的「业务链只要求如实记未验证」由第四取值 `未验证` 承接，不另写一条链。

## 这一 Phase 交出什么？

- **本 Phase 结果**：见「为什么现在做」第一句（一句可判真假的话）；对应 N3、N4。
- **非目标**：同「为什么现在做」的非目标清单；另加一条——不替主会话把 N3／N4 写进 `spec.md` 的 Appendix A。
- **改动前**：
  - `spec-analyze:136` 写着「整链三态（只在收口阶段报，即 build-code 第11步）」；四阶段表没有「出口报整链」这一要求；
    全文没有五环节与七环的映射。
  - `acceptance.md` 五节无整链、无改对（`grep -c '整链'` = 0、`grep -cE '改对|复跑|坏例'` = 0，均退 1）；
    README 八行规则表两处都缺；`done.md` 只有 `KR-DONE-001` 并自述不持有完成门。
  - `tests/contract/` 里没有一个能判「整链读数是否合规」或「改对记录是否可判」的文件
    （`test -f tests/contract/p37-whole-chain-and-fix-correctness.test.mjs` → `missing`）。
- **改动后**：
  - `spec-analyze` 有整链读数节（四段式一行、四取值、三条判错）＋五环节映射 5 行；`只在收口阶段报` 0 命中；
    四阶段表后有一句「四行出口各写一行整链读数」。
  - `acceptance.md` 有 `KR-CHAIN-001`、`KR-FIX-001` 两条规则与三件表、四类不算；`反例与核对` 多一行；
    README 两行可点（锚点落在新节）。
  - 合同测试可跑：改前红（缺节／旧句仍在）、改后绿；两个坏例（`成立` 却有未到环；只有说明文字的改对记录）必须被拒。
  - `move-map.json` 有一条本测试的登记；`vitest.config.mjs` 的 `exclude` 多一行。
- **与相邻 Phase 的边界**：
  - P36（N2）在 `acceptance.md` 与规划流程加诊断三问；本卡不碰诊断问句，也不改 `workflows/make-decision/**`。
  - P28（R24／R25）在 `acceptance.md` 的「缺口与维护」之前加十项口径；本卡的新节在「专业规则与失败边界」之后，两节不重叠。
  - P13／P20 改 `skills/**` 的剪枝面；本卡只改 `spec-analyze` 的判据正文，不做剪枝。
  - 主会话拿本卡的两条规则并入 `spec.md` 的 Appendix A 与索引；本卡不写全局规格。
- **主要风险**：最可能返工的是「两条链并存」——读者把五环节当成第二条链，于是每个出口各判一套。
  **替代走法一**：只改 `spec-analyze`，`acceptance.md` 不写（成本最低）；代价是验收人仍不会翻技能正文，N3 的落点空着。
  **替代走法二**：在 `acceptance.md` 另立五环节链、`spec-analyze` 不动；代价是两条链并存，正是这次失败的根因（`consolidated-42.md:98`）。
  **替代走法三**：把「改对」写进 `done.md`；代价是 `done.md` 自述不持有完成门（`done.md:3`），写进去要改装它的边界与 `KR-DONE-001` 的语境。
  选中「收编七环＋两处落点」：只有一条链，且判据落在验收人真会翻的两个文件上。
- **下一步**：T001 先写测试与两个坏例并取 RED（无依赖）→ T002 改 `spec-analyze`、T003 改 `acceptance.md` 与 README、T005 两行配套登记
  （三者互不依赖，可与 T001 并行，T005 只依赖 T001）→ T004 用同一份测试复跑取 GREEN（依赖 T001＋T002＋T003＋T005，
  因为测试里有一条「配套两处各 ≥1」的断言）；完成后四条验收各派判者，
  原件落 `quality/evidence/converge/P17/acceptance/`。
- **动手前必读**：本卡「首读／首改／判错」三行；`05-readiness.txt` 的判据读数；`03-converge.md` §二（归一）与 §三（选项）。
- **未决事实**：
  1. `未验证` 作为第四取值——`spec-analyze:113` 原话是「三态只用于阶段与整条链」；本卡按 N3「答不出就记未验证」取第四取值，
     并在 T002 里同批把 `:113` 的适用范围改成「阶段用三态；整条链用四取值」（不是只加不改）。
     owner＝主会话／验收域 owner；恢复条件＝若裁定只留三态，把 `未验证` 改写为 `无法判（未到环=…）`，
     **不得改写成 `不成立`**（那会把「证据没到」与「已证实失败」混成一件事；`:135` 的 `不成立` 是「已到各环全部未接」，不等价）。
  2. AC 编号与全局规格行——草案 AC-P37-001…004；owner＝主会话；恢复条件＝并入 `spec.md` 时给最终编号，本卡「覆盖 AC」同批改。
  3. vitest 面回归——本工作树 `node_modules` 为空，跑不了；owner＝环境／主会话；恢复条件＝装依赖后补跑
     `tests/contract/spec-analyze-classes.test.mjs` 与 `acceptance-*.test.mjs` 两组并附读数（现在记 `unavailable`）。
  4. 披露字段与处置表的机器加强——本卡只把「缺整链读数＝披露缺件」「`fixed` 要有复跑回执」写成审查问句＋合同测试，
     **没有让既有检查器校验取值真伪与回执**（那要改 `tools/cli/**` 与对账器，超出本包写集，也会造第二套控制面）。
     owner＝lead；恢复条件＝另立包在 `check-stage-quality`／`reconcileFindings` 上加两条机械判据，本卡不动。
  5. `acceptance.md` 的最终写序——P28 已写「先到先写、后写者重读」；若主会话另排，按主会话的排法，本条只守「后写者重读」。

### 环2 补证更新（2026-12-14）

- **原判**：`quality/evidence/build-code/P37/acceptance/AC-P37-001/chain-reading.md` 把环2 判「未接」，owner＝调研作者/solution-research 执行者；依据是当时没有「42 条意图逐条挂调研问题与来源落点、并回写意图表」的原件。原判词文件不删不改，保留为历史。
- **新证据**：`quality/evidence/requirements/intent-research-trace.md`（2026-12-14，42 行）每行有需求号、原句、意图、调研问题与来源、落点、回写结论，42/42 行非空；从 display/breakdown/consolidated-42/acceptance-trace 与既有调研报告接线，不新增调研、不新编事实。
- **补判**：按 chain-reading 自己写明的「可退点」——「若接收方拿出『42 条意图逐条挂调研问题与来源落点、并回写意图表』的原件，环2 应改判 `接上`」——环2 改为 `接上（依据意图表）`；其余环（含环4–7）保留原记录，不在本次改动范围。
- **限制**：42 行各有问题、来源、落点与回写；其中 30 行的依据不是外部调研报告。若接收方要求每行都有独立调研报告，这 30 行的调研报告面应记 `unknown`、owner＝调研作者/solution-research 执行者；本卡按 chain-reading 的「至少一个问题与一个来源落点」判据记接上。
- **owner/交接**：补判为 2026-12-14 的接线补证，owner＝主会话/调研作者；如需重发 chain-reading 原件，由主会话按本表复判；原判词、原 owner 不删。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P17/05-readiness.txt`，
基线 `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

每行的时点写在「证据」列：**基线**（开工前必须成立的读数）、**目标**（改完必须成立的读数）；**环境**是只看可用性的第三类。
RED／GREEN 是基线／目标的子标签，写在同一处（如「基线（RED）」），不另立第四、第五类。
同一命令在两个时点出现时，两行分开写，不合并。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-065-readiness-p37-1.output` | 机器 | P37 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-066-readiness-p37-2.output` | 机器 | P37 执行者 |
| `wc -lc skills/spec-analyze/SKILL.md specs/acceptance/acceptance.md specs/acceptance/README.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `shasum -a 256` 同三文件 | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| 同上（改后） | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T002 执行者 |
| `grep -c '整链' skills/spec-analyze/SKILL.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c '整链读数' skills/spec-analyze/SKILL.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T002 执行者 |
| `grep -c '整链' specs/acceptance/acceptance.md` | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c '改对' specs/acceptance/acceptance.md`（`复跑`、`坏例` 同法各跑一次） | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c 'KR-CHAIN-001' specs/acceptance/README.md` | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c 'KR-FIX-001' specs/acceptance/acceptance.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T003 执行者 |
| `grep -c '已判环=' specs/acceptance/acceptance.md` | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T003 执行者 |
| `test -f tests/contract/p37-whole-chain-and-fix-correctness.test.mjs` | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `grep -c '整链' tests/contract/spec-analyze-classes.test.mjs` | 1 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `node --test tests/contract/clean-architecture-sample.node-test.mjs` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | P37 执行者 |
| `node --test tests/contract/p37-whole-chain-and-fix-correctness.test.mjs` | 非零 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T001 执行者 |
| 同上（改后） | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | T004 执行者 |
| `npx --no-install markdownlint-cli2` 三个正本 | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | 各任务执行者 |
| `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P37-whole-chain-and-fix-correctness.md` | 0 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | 计划作者 |
| `node node_modules/vitest/vitest.mjs run tests/contract/spec-analyze-classes.test.mjs` | 非零 | `quality/tests/2026-12-13-067-readiness-p37.json` | 人判 | 环境／主会话 |

## 这一 Phase 给谁用，什么时候用？

一句主句：**每个阶段末写披露的人不必再猜「整链算不算成立」——他照 `spec-analyze` 的整链读数节写一行四段式读数；
声明一处修改已改好的人不必再靠说明文字——他照 `KR-FIX-001` 交三件，判者按同一坏例的复跑回执判「改对／未改对／不可判」。**

- 只在两个时刻用：阶段末写披露时（整链读数）；声明某一处修改已改好、或阶段收口复跑时（改对记录）。
- 不用于：单条 AC 的单 Phase 判词（那是块 A）；不用于完整任务的终末验收（那是收口 Phase 与 `acceptance.md` 的六件）。
- 不用于判别人写得对不对（那是 `wh-review` 的十二问）；本卡只把两条判据放进验收人真会翻的两个文件。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `…/breakdown/package-context-pack.md:739-779` | P17 的包定义、成功句、A/B/C 选项、验证与风险 | 写卡前 |
| `display:485-507`、`consolidated-42.md:88-112` | N3／N4 的意图翻译、歧义与建议 | 写卡前 |
| `raw-requirements/2026-12-08-planning-gap-report.md:9`、`2026-12-08-delivery-quality-report.md:488-503` | 原句与「失败→改成什么样才算解决→怎么观测」三列原始形态 | 写卡前 |
| `skills/spec-analyze/SKILL.md:109-160` | 七环、环级判词、三态换算、四阶段表；旧限制句 `:136` | T001 前 |
| `specs/acceptance/acceptance.md` 全文 28 行、`README.md` 20 行、`done.md` 17 行 | 五节结构、域入口列名、`done.md` 的边界自述 | T002 前 |
| `specs/Principles/README.md` 与 `intent.md`／`enforcement.md`／`acceptance.md`／`judgment.md` | P-001／P-002／P-004／P-009／P-010／P-011／P-013／P-015 的原文与锚 | T001、T002 前 |
| `phases/P28-ten-clause-closeout.md:182-186`、`:376-377` | `acceptance.md` 的三写者写序与 P17 的插入位 | T002 前 |
| `workflows/make-decision/steps.json:337`、`workflows/build-plan/steps.json:283`、`workflows/build-code/steps.json:289` | 四阶段出口的真实 step slug（不写死号） | T001 前 |
| `docs/architecture/move-map.json` 的 `skill-prune-contract.test.mjs` 条 | 新测试文件的登记形态（五字段） | T004 前 |
| `vitest.config.mjs` 的 `exclude` 段 | node:test 文件的排除写法 | T004 前 |
| `tests/contract/repository-inventory.test.mjs:8` | 有人读 `entries`，登记字段不能空 | T004 前 |
| `phases/P35-touch-module-judgment.md` | 纯文档 Phase 的节序、任务卡与四条验收写法 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：
  - `tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`（`node:test`，无依赖）：唯一 writer＝T001 执行者；
    consumer＝`node --test` 与收口复跑、`move-map` 的读者。两个坏例作为常量写在这个文件里。
  - 任务证据区 `quality/evidence/converge/P17/acceptance/`（四条验收原件）、`…/P17/review/`（两路审查原件）。
- **修改**（三态声明）：
  1. `skills/spec-analyze/SKILL.md`：`MODIFY` —— 退役 `:136` 旧句、插入整链读数节、四阶段表后加一句。
     唯一 writer＝T002；consumer＝四个阶段末写披露的人、`spec-analyze` 的所有读者。
  2. `specs/acceptance/acceptance.md`：`MODIFY` —— 插入 `## 整链读数与改对判据`（含两条 KR 规则与三件表），`反例与核对` 加一行。
     唯一 writer＝T003；consumer＝独立测试、build-code 终末执行者、验收域 owner。
  3. `specs/acceptance/README.md`：`MODIFY` —— 八行规则表追加两行，表下 owner 说明各补一句。唯一 writer＝T003。
  4. `vitest.config.mjs`：`MODIFY` —— `exclude` 末尾追加一行（只追加）。唯一 writer＝T005。
  5. `docs/architecture/move-map.json`：`MODIFY` —— `entries` 末尾追加一条 `role: test`。唯一 writer＝T005。
- **禁止改动**：`tools/cli/**`、`workflows/**`（含 `flows/planning/`）、`skills/wh-review/**`、`skills/unit-kernel/**`、
  `skills/spec-maker/**`、`specs/acceptance/done.md`、`specs/acceptance/evidence.md`、`specs/acceptance/*` 以外的域正文、
  `spec.md`、`phases/index.md`、`decision-log.md`、`GLOSSARY.md`、`AGENTS.md`、`CONSTITUTION.md`、G1 证据区。
  理由：本卡只把两条判据放进两处正本＋一个合同测试；上述任一处改动都会造第二份判据或越过写集。
- **读集**：本卡、`03-converge.md`、`05-readiness.txt`、`spec-analyze:100-200`、`acceptance.md`／`README.md`／`done.md`、
  `specs/Principles/README.md`、`phases/P28-ten-clause-closeout.md:176-190`、`move-map.json`（按条目读）、`vitest.config.mjs`。
- **定序写主**：`acceptance.md` 由 P28／P36／P37 共写——先到先写、后写者开工前 `shasum -a 256` 重读当前字节、
  只插自己新节、不改对方句子（`phases/P28-ten-clause-closeout.md:182-186`）。**节序按 Phase 号**：
  P36 的 `## 改法成立前先答三问（诊断）` 在前（同锚 `## 真实consumer与接缝` 之前），本卡的 `## 整链读数与改对判据` 紧随其后（仍在同一标题之前）；
  P28 的十项口径在「缺口与维护」之前，与本节不重叠。若 P36 节已在位，本节插在它之后，不改它的句子（2026-12-13 与 `pkg-p16` 对齐）。
  `move-map.json` 与 `vitest.config.mjs` 同理：只追加自己那一行／条，后写者重读。
  阶段内：T001 与 T002 互不依赖，可并行（不同文件）；T003 依赖 T001＋T002；T004 只追加两处配置，依赖 T003。
- **接口符号清单**：`N/A — 无代码接口`；跨文件共享的只有三个字面：`整链读数`（四段式形状）、
  `KR-CHAIN-001`、`KR-FIX-001`——逐字表见 T001、T002。
- **合并责任**：产出方交回时附 `git status --short` 与六个文件的 `shasum -a 256`；冲突回原 writer。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

五个任务按「先固定坏例与断言（RED）→ 再改两份正本 → 复跑（GREEN）→ 最后两行配套」排；
RED 与 GREEN 之间**只许改被测正文，不许改测试判据**（这是本卡最容易被做错的一处，见任务 1、任务 4）。

### 任务 1：先把两个坏例与断言固定下来，并在改动前的字节上取 RED

为什么做：N4 的原话是「同一个坏例子再跑一遍，这次还会不会挂」。如果先改正文再补测试，
「改前红」就永远拿不到，剩下的只是一个事后写的绿。为什么这条能解决：把坏例与判定函数先写成常量，
改前跑一次必须红，改后跑同一条命令必须绿——这两份原件就是「坏例原件＋复跑回执」。
谁在什么时候用：`p37-test-author`｜任何正文改动之前｜当前字节与两个坏例｜看到 RED 原件与两个坏例被拒的判法｜不改判据正文。
交付什么：`tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`（`node:test`＋`node:assert`，无第三方依赖），三部分：
① **两个坏例常量**（必须被拒，且与判定函数同型——输入是对象，不是一句自由文本）：
甲 `{claimed:'成立', rings:{1:'接上', 2:'未到', 3:'未到', 4:'未到', 5:'未到', 6:'未到', 7:'未到'}}`（输出必须是 `未验证`，不是它声称的 `成立`）；
乙 `{caseId:'C1', badCase:{caseId:'C1', before:{command:'grep -c X f', exit:1, bytes:'v1'}}, rerun:{caseId:'C2', command:'npm test', exit:0, bytes:'pre-fix'}, disposition:'设计上不会发生'}`
（坏例身份不一致＋用了旧字节＋处置是论证，必须判 `不可判`）；
② **两个纯函数**，各写成互斥决策表、按顺序判，不许条件重叠：
`judgeChainReading(rings)`：先判「任一环未到，或任一环材料未取得」→ `未验证`（并回传未到环与缺材料环）；
否则七环全判：全 `接上` → `成立`；全 `未接` → `不成立`；混合 → `部分成立`；已到环为空 → `无法判`。
`judgeFixRecord({badCase, rerun, disposition})` 三值：缺件 → `不可判`；三件齐但 `rerun.caseId !== badCase.caseId`
或 `rerun.bytes !== 'post-fix'`、或处置含「设计上不会发生」「方案写全」「别的测试绿了」→ `不可判`；
三件齐且同一坏例身份、改后字节、复跑命中同一判据 → 再看复跑结果：不再触发原失败 → `改对`，仍触发 → `未改对`。
③ **八条文档断言**：`spec-analyze` 的 `只在收口阶段报` 0 命中且 `整链读数` ≥1；四阶段表四行都在；
映射 5 行都在；`acceptance.md` 的 `KR-CHAIN-001`／`KR-FIX-001` 在场而 `已判环=` 0 命中；三件表与四类不算在场；
README 两行在场；配套两处各 ≥1；两个坏例被拒、两个正例被接受。
失败信号：只断言「字符串在场」而没有坏例被拒；`judgeChainReading` 的条件重叠（同一组环能得两个取值）；
`judgeFixRecord` 在缺 `badCase` 时返回 `可判`；依赖 vitest 或第三方包（那就跑不了）。
不做什么：不改两份正本文档（那是任务 2、3）；不新建 checker 进程；不写第二个测试文件。
前置：无（本卡第一个任务）。基线 `05-readiness.txt`。
怎么做：先写测试与两个坏例 → 在**当前字节**上跑 `node --test` 取 RED（此时文档断言必须红）→ 再单独跑两个坏例，
证明 `judgeChainReading`／`judgeFixRecord` 判 `未验证`／`不可判` → 两份输出落 `…/AC-P37-003/red.txt` 与 `…/bad-cases-rejected.txt`。
怎么验收：验收 3。
证据：`quality/evidence/converge/P17/acceptance/AC-P37-003/`（`red.txt`、`bad-cases-rejected.txt`）。
下游（含何时停）：任务 2、任务 3 可以并行开工；任务 4 用同一份测试复跑。若 RED 一跑就绿，停手——测试没在测真东西，回本任务改断言。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-N3、PRD-N4（`consolidated-42.md:107`、`:111`）；草案 FR-N3-04、FR-N4-04；AC-P37-003；spec FR：FR-P37-003；本卡验收 3
- **输入**: 当前字节（`05-readiness.txt` 的四条基线读数）；`tests/contract/clean-architecture-sample.node-test.mjs`（node:test 写法样板）
- **文件 / 符号**: 新增 `tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`；符号：`ORACLE-P37-CHAIN`、`ORACLE-P37-FIX`、`judgeChainReading`、`judgeFixRecord`、两个坏例常量
- **动作**: 写测试与两个坏例 → 在当前字节跑 `node --test` 取 RED → 单独跑两个坏例证明被拒 → 两份输出落证据目录
- **使用场景**: `p37-test-author`｜任何正文改动之前｜当前字节与两个坏例（`tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`）｜RED 原件与坏例被拒的判法｜不改判据正文
- **输出 / 失败**: 输出一个 node:test 文件与两份读数；失败是只断言字面在场、条件重叠、缺 `badCase` 仍返回 `可判`、或依赖第三方包
- **边界 / 禁止改动**: 两份正本文档（任务 2、3）、`tools/cli/**`、`workflows/**`、其它测试文件
- **依赖**: 无
- **测试层级 / 技能**: 合同测试（`node --test`，无依赖）；主技能 `skills/backend-testing/SKILL.md` 的测试层级与自动作业口径
- **场景 / 夹具或服务**: 正常用例＝改后字节 8 条断言全过；反向用例＝两个坏例常量被拒＋四类回执（缺 badCase、不同 badCase、无关绿测试、旧字节回执）各判 `不可判`；清理＝无临时文件
- **RED/GREEN 门禁命令**: `node --test tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`（必红反例：改动前文档断言必红；改后同一命令必须绿）
- **预期退出码**: RED 非 0（当前字节：`只在收口阶段报` 仍在、`KR-FIX-001` 不在）；GREEN 0（任务 4 复跑时 `pass N / fail 0`）
- **RED 目标失败**: ORACLE-P37-CHAIN — 改动前同一命令必须因 `只在收口阶段报` 命中而失败；若一跑就绿，说明测试没在测真东西，停手
- **GREEN 判定器**: ORACLE-P37-CHAIN、ORACLE-P37-FIX — 8 条断言全过、两个坏例被拒、四类回执各判 `不可判`；
  断言位置=人读协议（本卡「怎么验证」节）＋ `p37-test-author`；标签在本文件命中
- **证据**: `quality/evidence/converge/P17/acceptance/AC-P37-003/`（`red.txt`、`bad-cases-rejected.txt`）
- **覆盖上限**: 只证明断言与坏例固定、RED 真实；不证明文档已改、不证明真实阶段会照它写
- **停止 / 恢复**: RED 一跑就绿即停改断言；坏例被放过即停修判定函数；不删坏例求绿
- **完成**: 前置＝开工就绪表基线读数在场；完成条件＝测试文件在场、RED 原件在场、两个坏例与四类回执各被判拒、`ORACLE-P37-*` 标签 ≥2 命中

### 任务 2：让四个阶段出口都写一行整链读数（退役「只在收口报」）

为什么做：整链三态今天只在 build-code 第 11 步报（`:136`），四个阶段末只报阶段三态，于是每个环节都以为整链由别人回答——
这正是上一轮失败的主因（`raw-requirements/2026-12-08-planning-gap-report.md:9`）。
为什么这条能解决：把同一套七环换算提到四个出口，不新增第二条链；读者在出口上就能看到「已判哪几环、哪几环没到、哪几环没接、谁补」。
**执行时的强制点就在这一步现有的两处，不新增门**：阶段末的 `spec-analyze` 报告是这一步的既有必需产出（`workflows/*/steps.json` 的
`step_slug` 已声明，`facts.jsonl#spec-analyze` 是既有证据位）；读数列进它既有的「三态并入结束披露
`requirement_coverage` 与 `current_stage_repairs`」那条（`:142`）——缺这一行，阶段披露缺一件，按既有「收口不完整」记。
谁在什么时候用：`p37-exit-author`｜阶段末写披露时｜本阶段材料与四个出口｜看到一行四段式读数与三条判错｜不新增第二条链。
交付什么：`skills/spec-analyze/SKILL.md` 三处改动，逐字如下：
① 改写 `:136`（**不是整行删掉**）：前半句「整链三态（只在收口阶段报…）」换成「整链读数（**四个阶段出口都必报**，不只在收口）」；
   后半句「环4–7 用本阶段判词；环1–3 读上游阶段留下的判词，缺记录时用当前材料补判并注『补判』，不因缺记录直接记未接」
   与 `:137` 的「『补判』只以本阶段『拿什么核』列出的材料为限…」**原句搬进新节**（否则 `:137` 成了悬空引用、build-code 口判不了环1–3）。
   再给**互斥决策表**（顺序判、不重叠）：
先判「任一环未到」→ `未验证`（必须点名未到环与预计阶段、未接环与 owner）；
七环全到（各有判词）后再分：全 `接上` → `成立`；全 `未接` → `不成立`；混合 → `部分成立`。
（整链读数只有这四个取值；`spec-analyze:135` 已有的「无法判」是**阶段三态**在已到环为空时的词，不并进整链读数——
本阶段无已到环时写 `未验证` 并在已判环段写「本阶段无已到环」。）
另写四句（口径只留一处，新节不复述）：未到不记未接（沿用 `:130`）；**已到但材料未取得的环仍按 `:131` 记 `未接` 并注原因**，
它不进 `未验证`——`未验证` 只表示「环还没到」，不表示「到了但没读到」；七环没有全判时不得写成立或部分成立；
`:113` 的「三态只用于阶段与整条链」同批改成「阶段用三态；整条链用本节四取值，两者不混用」，否则第四取值与它正面冲突。
② 在 `:142` 与 `:144` 之间插入 `### 阶段出口的整链读数`：一句「链只有一条」＋五环节→七环映射 5 行
（调研＝环2、需求＝环1、计划＝环3、实现＝环4、验收＝环5＋环6＋环7；五环节合起来覆盖全部七环，不另立第六项）＋四段式读数形状（**四个标签都要在场；哪一段为空就写「无」，不留空、不省略标签**）
`整链读数：<取值>；已判环=<环号与判词>；未到环=<环号（预计 <阶段>）｜无>；未接环=<环号（owner=<谁>）｜无>`
＋三条判错（四出口缺这行；拿阶段测试绿／结构绿／文件存在／编号命中／上游摘要写成立；七环没全判写成立）
＋一句「本行并入结束披露的 `requirement_coverage` 与 `current_stage_repairs`，缺行按收口不完整记」
＋一句「前三个出口（make-decision／build-plan／build-prd）按『本阶段判到哪』通常必有环未到，
所以它们的整链读数通常是 `未验证`，规则要的是点名未到环与 owner，不是凑成`成立`」。
③ 四阶段表后加一句「四行出口各按上一节写一行整链读数；本表『本阶段判到哪』只定哪些环已到，不替代整链读数，也不放宽『全部』的覆盖对象」。
失败信号：把五环节写成第二条链；决策表条件重叠（同一组环能得两个取值）；`未验证` 不点名未到环；
在 `acceptance.md` 复制四段式形状；把四阶段表「本阶段判到哪」列改宽或改窄；新增门或改 `steps.json`。
不做什么：不改七环定义与环级判词；不改块 A/B/C/F；不改 `workflows/**` 的 steps 与正文；不加门。
前置：可与任务 1、任务 3 并行（不同文件）。
怎么做：先复跑 `grep -c '只在收口阶段报'` 记 `1`；读 `:100-160` 确认四阶段表与三态说明边界；按①改写（决策表按顺序写，边界三句逐字）；
按②插节（映射 5 行逐行对 `:109` 的七环名）；按③加一句；跑 `grep -c '只在收口阶段报'`（`0`／退 1）、
`grep -c '整链读数'`（≥1）、`npx --no-install markdownlint-cli2`（0 error）留原件。
怎么验收：验收 1、验收 3。
证据：`quality/evidence/converge/P17/acceptance/AC-P37-001/`、`…/AC-P37-003/`。
下游（含何时停）：任务 4 复跑；若决策表的边界三种情况写不进去（说得清却列不出），停本任务补，不交给任务 4。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-N3（`display:488`；`consolidated-42.md:88-99`；包 `:744-748`）；草案 FR-N3-01、FR-N3-02、FR-N3-03；AC-P37-001、AC-P37-003；spec FR：FR-P37-001、FR-P37-003；本卡验收 1、3
- **输入**: `skills/spec-analyze/SKILL.md`（475 行／`f5396707…`）；`05-readiness.txt` 第 5、6 条；`workflows/*/steps.json` 三处 slug
- **文件 / 符号**: 只改 `skills/spec-analyze/SKILL.md`；新增节标题 `### 阶段出口的整链读数`、字面 `整链读数`、四取值＋`无法判`、四段式形状；不新增文件；N/A — 非代码（本卡只写文档与证据）
- **动作**: 退役 `:136` 旧句（换互斥决策表）→ 在 `:142`／`:144` 之间插入整链读数节（链一条＋映射 5 行＋四段式＋三条判错＋并入披露一句）→ 四阶段表后加一句 → 复跑三条命令留原件
- **使用场景**: `p37-exit-author`｜阶段末写披露时｜本阶段材料与四个出口（`skills/spec-analyze/SKILL.md`）｜看到四段式读数与三条判错｜不新增第二条链
- **输出 / 失败**: 输出三处改动；失败是写出第二条链、决策表重叠、`未验证` 不点名、或把「本阶段判到哪」列改宽
- **边界 / 禁止改动**: 七环定义、环级判词、块 A/B/C/F、`workflows/**`、`specs/acceptance/**`、`tools/**` 一律不动
- **依赖**: 无（可与 T001 并行；T001 之后落盘，落盘顺序见「热文件 → 写序」）
- **测试层级 / 技能**: 纯文档（G-2 窄替代）＋人读回放；主技能 `skills/material-writing/SKILL.md`；测面＝判据读数、四出口读回、结构断言（T001）
- **场景 / 夹具或服务**: 正常用例＝当前字节上三处改动；反向用例＝把五环节写成第二条链、决策表条件重叠、`未验证` 不点名（都必须被判错）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `bash -c "grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md"`（必红反例：这一行没被退役时输出 `1`／退 0；退役后同一命令输出 `0`／退 1）
- **预期退出码**: RED 0（输出 `1`，改动前）；GREEN 1（输出 `0`）——G-2 纯文档替代，客观判据是这两次读数加 `整链读数` ≥1
- **RED 目标失败**: 失败断言：ORACLE-P37-CHAIN — 改动前 `grep -c '只在收口阶段报'` 必须输出 `1`、且 `grep -c '整链读数'` 输出 `0`；若已变，停手重核
- **GREEN 判定器**: ORACLE-P37-CHAIN — 改动后 `只在收口阶段报` 0 命中、`整链读数` ≥1、映射 5 行齐、四阶段表后那句在场、决策表三边界齐；
  断言位置=人读协议（本卡「怎么验证」节）＋ `p37-chain-reader`；结构断言由 T001 的测试承载
- **证据**: `quality/evidence/converge/P17/acceptance/AC-P37-001/`（三条命令读数与四出口读回）、`…/AC-P37-003/`（单一权威 grep）
- **覆盖上限**: 只证明四出口都要求写这一行、形状与判错可读；不证明每个阶段真写了、也不证明写出来的那一行判得对
- **停止 / 恢复**: 映射对不上 `:109` 的七环名即停重读；`markdownlint` 非 0 即停修格式；不删七环既有正文绕过
- **完成**: 前置＝开工就绪表第 3–6 条基线读数在场；完成条件＝三处改动在场、`只在收口阶段报` 0 命中、`整链读数` ≥1、映射 5 行齐、决策表三边界齐、三条判错齐、markdownlint 0 error、四出口读回原答在场

### 任务 3：把两条判据落进验收域（整链口径＋改对三件）

为什么做：验收人在判断时只会翻 `specs/acceptance/acceptance.md` 与它的域入口；这两处今天都没有整链口径、没有「改对」判据，
`done.md` 又自述不持有完成门（`done.md:3`），于是「改完了」只能靠说明文字自证。
为什么这条能解决：把「必须报」与「够不够」写进验收人真会翻的地方，格式只在 `spec-analyze` 一处（P-001）。
**执行时的强制点也是既有的，不新增门**：整链读数并入阶段披露的既有字段（缺行＝披露缺件／收口不完整）；
改对记录绑到 build-code 既有的 findings 处置动作（四态 `fixed`／`rejected_invalid`／`accepted_risk`／`needs_human`），
该动作今天已经要求 `fixed` 给出修订位置（对账器 `skills/spec-plan/scripts/build-decision-baseline.mjs` 的 `reconcileFindings`
会拒「fixed 但没有修订位置」）；本任务只把「同一次复跑回执」写成 `fixed` 的同一条必需输入，并点名不核销的角色。
谁在什么时候用：`p37-fix-recorder`｜声明一处修改已改好、阶段收口复跑前｜本次失败的原件与改后字节｜看到三值结论（改对／未改对／不可判）或 `不可判`＋owner｜不拿方案写全当改对。
交付什么：`specs/acceptance/acceptance.md` 与 `README.md` 两处，逐字如下：
① 新节 `## 整链读数与改对判据（2026-12-13 增）`（插在 `## 真实consumer与接缝` 之前；若 P36 的诊断节已在位，就插在它之后——按 Phase 号定序），两条规则：
`### KR-CHAIN-001 — 每个环节出口都报整链读数`（必须是三级标题，README 的 `acceptance.md#kr-chain-001--…` 锚才生成得出来）：一条链（七环）；四个阶段出口各一行；取值 `成立`／`部分成立`／`不成立`／`未验证`
（互斥决策表与四段式形状指回 `skills/spec-analyze/SKILL.md#阶段出口的整链读数`，本件不复制）；`未验证` 要点名未到环、预计阶段、未接环与 owner；
**交接接收方规则**：缺行或写法不合规 → 退回披露；合规的 `未验证` 可正常交接（证据没到不等于已证实失败，不得改写成 `不成立`）；
组件各自绿不算；强制＝结构（合同测试）＋审查问句＋既有披露字段。
`### KR-FIX-001 — 判改对只认同一坏例原件与一次复跑回执`（同样是三级标题）：三件表（`坏例原件`｜`复跑回执`｜`处置`，各给「不合格的样子」）；
三值结论：`改对`（三件齐、同一坏例身份、改后字节、复跑不再触发原失败）／`未改对`（三件齐但复跑仍触发原失败）／`不可判`（缺件、换了坏例、用旧字节或别的绿测试）；
四类不算（设计论证／方案写全／别的绿测试／旧绿签新字节）；
**不核销的角色**：build-code 的 findings 处置人（`fixed` 登记人）与独立测试、终末执行者——用 `fixed` 核销必须同时给复跑回执，缺则保持原状态与 owner；
坏例原件可执行判定落 `tests/contract/`，人读判定落任务证据根并写判者角色与判错原句。
② `## 反例与核对` 加一行：拿阶段全绿写「整链成立」、拿方案写全或别的绿测试写「改对」、把合规的 `未验证` 改写成 `不成立`——三条都按假绿判失败。
③ `README.md` 八行规则表追加两行：`KR-CHAIN-001`、`KR-FIX-001`，「靠什么强制」写 `审查问句＋结构`，
「什么时候读」分别写「阶段末写整链读数前」「声明改好、收口复跑前」；表下 owner 说明各补一句（owner＝验收专业 owner）。
④ 同批更新元数据：`acceptance.md:3` 的「版本/最后更新」与 `README.md:3`、表下两段的「最后更新」改成本次日期；
不改作用域与 owner 归属（owner 仍是验收专业 owner）。
失败信号：在 `acceptance.md` 复制四段式形状（`已判环=`）；把两条规则写成一句口号不给强制点；
把「改对」写进 `done.md`；动 `done.md`／`evidence.md`／P28 的十项口径五行；改 P28／P36 的句子；
把 `未验证` 允许改写成 `不成立`。
不做什么：不改 `acceptance.md` 另外四节的结构；不改 `done.md`；不改 `wh-review`／`run-phase`／对账器代码；
不新建第三份格式或第二个链名；不写 spec。
前置：可与任务 1、任务 2 并行（不同文件）；若任务 2 先落，本节引用它的锚 `#阶段出口的整链读数`。
怎么做：先复跑三条基线（`整链`、`改对|复跑|坏例`、`KR-CHAIN-001` 各 0）；按①插节；按②加一行；按③加两行；
再逐个点锚（`acceptance.md#kr-chain-001--…` 与 `#kr-fix-001--…`），把锚原文与 `grep -c` 留原件。
怎么验收：验收 2、验收 3。
证据：`quality/evidence/converge/P17/acceptance/AC-P37-002/`、`…/AC-P37-003/`。
下游（含何时停）：主会话并入 `spec.md` 时读这两节；若锚点打不开，停本任务改锚，不改判据。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-N3、PRD-N4（`display:488`／`500`；`consolidated-42.md:88-112`；包 `:744-752`）；草案 FR-N3-03、FR-N4-01…03；AC-P37-002、AC-P37-003；spec 编号：FR-P37-001、FR-P37-002、FR-P37-003；AC-P37-004；本卡验收 2、3
- **输入**: `specs/acceptance/acceptance.md`（28 行／`75f1801b…`）、`README.md`（20 行／`39268837…`）、`done.md:3`；`spec-analyze` 新节锚；`phases/P28-ten-clause-closeout.md:182-186`；`skills/spec-plan/scripts/build-decision-baseline.mjs` 的 `reconcileFindings`
- **文件 / 符号**: 只改 `specs/acceptance/acceptance.md`、`specs/acceptance/README.md`；新增字面 `KR-CHAIN-001`、`KR-FIX-001`、`坏例原件`、`复跑回执`、`未改对`、`不可判`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 三条基线读数 → 插新节（两条规则＋三件表＋三值结论＋四类不算＋不核销角色）→ 反例节加一行 → README 加两行与两段 owner 句 → 逐个点锚 → 复跑读数留原件
- **使用场景**: `p37-fix-recorder`｜声明改好、收口复跑前｜失败原件与改后字节（`specs/acceptance/acceptance.md`）｜三值结论或 `不可判`＋owner｜不拿方案写全当改对
- **输出 / 失败**: 输出两处改动；失败是复制格式、只写口号、改到 `done.md`、或允许把 `未验证` 写成 `不成立`
- **边界 / 禁止改动**: `done.md`、`evidence.md`、另四节结构、P28 五行、P36 节、对账器代码、`tools/**`、`workflows/**`、`skills/**` 一律不动
- **依赖**: 无（可与 T001、T002 并行）；锚引用依赖 T002 已落（顺序颠倒时先写指针、锚点复核放到 T002 之后）
- **测试层级 / 技能**: 纯文档＋锚点复算＋人读回放；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常用例＝两节插入与两行表；反向用例＝把 `已判环=` 形状复制进 acceptance、或把 `未验证` 改写成 `不成立`（都必须被判错）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `bash -c "grep -c 'KR-FIX-001' specs/acceptance/acceptance.md"`（必红反例：改动前输出 `0`／退 1；改动后 ≥1／退 0）
- **预期退出码**: RED 1（输出 `0`）；GREEN 0（≥1）——同时 `grep -c '已判环=' specs/acceptance/acceptance.md` 必须为 `0`（不复制格式）
- **RED 目标失败**: 失败断言：ORACLE-P37-FIX — 改动前 `grep -c 'KR-FIX-001'` 输出 `0`、`grep -c '整链'` 输出 `0`；若已变，停手重核
- **GREEN 判定器**: ORACLE-P37-FIX — 两条规则在场、三件表三行齐、三值结论与四类不算齐、`已判环=` 为 0、README 两行可点、不核销角色点名；
  断言位置=人读协议（本卡「怎么验证」节）＋ `p37-fix-judge`；结构断言由 T001 承载
- **证据**: `quality/evidence/converge/P17/acceptance/AC-P37-002/`（判据 grep 与改对记录原答）、`…/AC-P37-003/`（单一权威 grep 与锚原文）
- **覆盖上限**: 只证明两条规则在验收域在场、可读、有强制点；不证明每个任务真照它判，也不证明「失败不再发生」在后续任务里成立
- **停止 / 恢复**: 锚点打不开即停改锚；`已判环=` 非 0 即停删复制段；`done.md` 被顺手改即停还原
- **完成**: 前置＝三条基线读数；完成条件＝新节与两行在场、三件表与三值结论与四类不算齐、`已判环=` 0、两个锚可点、markdownlint 0 error、判者原答在场

### 任务 4：用同一份测试在改后字节上复跑，取 GREEN 并复验两个坏例

为什么做：N4 要的是「同一个坏例子再跑一遍，这次还会不会挂」。只有 RED 没有 GREEN 等于只有一半；而 GREEN 必须由同一份测试跑出，
不许为凑绿改测试。为什么这条能解决：这一份命令在改前红、改后绿，就是两件原件的对照，也是后续任何人能重放的判法。
谁在什么时候用：`p37-green-runner`｜任务 1–3 全部完成之后｜同一份测试与三份改后字节｜看到 `pass N / fail 0` 与坏例仍被拒｜不改测试。
交付什么：`…/AC-P37-003/green.txt`（命令、退出码、`pass N / fail 0` 关键行）；
`…/bad-cases-rejected.txt` 的复跑行（两个坏例仍判 `未验证`／`不可判`，四类回执仍被拒）；
以及 RED 与 GREEN 两次被测字节的 `shasum -a 256`（证明两次是同一判据、不同字节）。
失败信号：为了让测试变绿而改断言或删坏例；用 `grep` 或别的手写检查代替测试；两次字节没有 sha 记录；
把 vitest 面（本工作树跑不了）当成另一道绿。
不做什么：不改测试判据；不改三份正本；不跑全量 330 个合同测试；不装依赖。
前置：任务 1、任务 2、任务 3。
怎么做：先记三个改动文件的 `shasum -a 256`；跑 `node --test`；把输出关键行落 `green.txt`；再单独跑坏例与四类回执；
核对 RED 与 GREEN 的测试文件 sha 相同（同一判据），被测字节 sha 不同（真的改了）。
怎么验收：验收 3。
证据：`quality/evidence/converge/P17/acceptance/AC-P37-003/`（`green.txt`、`bad-cases-rejected.txt`、两次 sha）。
下游（含何时停）：任务 5 与四条验收；若 GREEN 仍红，先判是正文没改到还是断言写错——**只改正文，不改测试求绿**；
分不清即停，回任务 1 与任务 2 对表，不擅自放宽判据。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: PRD-N4（`consolidated-42.md:111`）；草案 FR-N4-04；AC-P37-003；spec FR：FR-P37-003；本卡验收 3
- **输入**: 任务 1 的测试；任务 2、3 的改后字节；任务 1 的 `red.txt`
- **文件 / 符号**: 不改文件（只跑与留原件）；读数落 `…/AC-P37-003/`；N/A — 非代码（本卡只写文档与证据）
- **动作**: 记三文件 sha → 跑 `node --test` → 复跑坏例与四类回执 → 核对两次测试 sha 相同、被测字节 sha 不同 → 留原件
- **使用场景**: `p37-green-runner`｜任务 1–3 之后｜同一份测试与改后字节｜`pass N / fail 0` 与坏例被拒｜不改测试
- **输出 / 失败**: 输出 GREEN 原件与两次 sha；失败是改断言求绿、删坏例、或用 grep 代替测试
- **边界 / 禁止改动**: 测试判据、三份正本、其它测试文件、依赖安装
- **依赖**: T001、T002、T003
- **测试层级 / 技能**: 合同测试复跑（`node --test`）；不跑全量回归
- **场景 / 夹具或服务**: 正常用例＝改后字节全过；反向用例＝把 `整链读数` 节删掉，同一命令必须回到非 0（弄坏必红）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `node --test tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`（必红反例：删掉 `spec-analyze` 的整链读数节，同一命令必须报断言失败）
- **预期退出码**: RED nonzero（弄坏后）；GREEN 0（pass N / fail 0）
- **RED 目标失败**: ORACLE-P37-CHAIN — 任务 1 的 `red.txt` 是同一命令的失败原件；本任务负责它的 GREEN 对照
- **GREEN 判定器**: ORACLE-P37-CHAIN、ORACLE-P37-FIX — GREEN 与坏例被拒两份原件在场、两次测试 sha 相同、被测字节 sha 不同；
  断言位置=人读协议（本卡「怎么验证」节）＋ `p37-green-runner`
- **证据**: `quality/evidence/converge/P17/acceptance/AC-P37-003/`
- **覆盖上限**: 只证明同一份判据在改后字节上不挂；不证明真实阶段会照它写
- **停止 / 恢复**: GREEN 仍红即停判因；只改正文；分不清回任务 1／2 对表
- **完成**: 前置＝T001–T003 完成；完成条件＝GREEN 原件、坏例复跑被拒原件、两次 sha 记录齐

### 任务 5：把新测试登记进目录职责表并排除出 vitest 收集

为什么做：新增文件要先登记（`AGENTS.md` 目录规则；`move-map.json` 的 `entries` 已有 97 条 `tests/`，`tests/contract/repository-inventory.test.mjs:8` 会读它）；
`node --test` 写的文件被 vitest 收集会报「空套件」，仓里已有同类排除行，照做即可。
为什么这条能解决：新文件可被发现、CI 不因收集方式报假红。它是配套，不承担判据。
谁在什么时候用：`p37-config-appender`｜任务 1 建好测试之后｜`move-map.json` 的 `entries` 与 `vitest.config.mjs` 的 `exclude`｜看到一条登记与一行排除｜不动别人的条目。
交付什么：`docs/architecture/move-map.json` 的 `entries` 末尾追加一条（`source`／`destination` 均为
`tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`；`status: add`；`role: test`；`responsibility` 写八条断言、两个坏例与两个判定函数；
`owner: P37 执行者`；`consumer: node --test、收口复跑与目录读者`；`delete_condition` 写判据被替代时删除；
`retention_basis: clean-architecture-planning-verify-20261212 / P37 / AC-P37-001…004；只证判据与坏例在场`）；
`vitest.config.mjs` 的 `exclude` 末尾追加一行同一路径。
失败信号：改别人的条目或别人的排除行；用 `role: production`；删既有行；不登记就交。
不做什么：不改 `move-map.json` 的 `schema_version`／其它条目；不改 `vitest` 的 `include` 或池配置。
前置：任务 1（测试文件已存在）。
怎么做：先 `node -e` 解析两个文件记基线（`entries` 条数与 `exclude` 条数）；各追加一处；再解析一次证明 JSON 有效、
两处各多一条；`grep -c 'p37-whole-chain'` 两文件各 ≥1 留原件。
怎么验收：验收 3（机器面四）。
证据：`quality/evidence/converge/P17/acceptance/AC-P37-003/`（两次解析与两处 `grep`）。
下游（含何时停）：主会话并入索引时读这条登记；若 `repository-inventory.test.mjs` 对 `role: test` 有新要求，停本任务按它的读法补字段。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: PRD-N4 的「坏例原件落 `tests/contract/`」（`consolidated-42.md:107`）；仓库登记规则（`AGENTS.md` 第 3 节）；AC-P37-003；spec FR：FR-P37-003；本卡验收 3
- **输入**: T001 的新文件；`docs/architecture/move-map.json`（`entries` 97 条 `tests/`）；`vitest.config.mjs` 的 `exclude`
- **文件 / 符号**: `docs/architecture/move-map.json`（`entries` 末尾一条）、`vitest.config.mjs`（`exclude` 末尾一行）；符号：`exclude`
- **动作**: 解析两文件记基线 → 各追加一处 → 再解析与 `grep -c` 证明有效 → 留原件
- **使用场景**: `p37-config-appender`｜T001 之后｜两个配置文件（`docs/architecture/move-map.json`）｜一条登记与一行排除｜不动别人的条目
- **输出 / 失败**: 输出一处登记与一行排除；失败是改别人条目、用错 `role`、或 JSON 失效
- **边界 / 禁止改动**: `move-map.json` 其它条目与头字段、`vitest` 的 `include`／池配置、其它测试文件
- **依赖**: T001
- **测试层级 / 技能**: 结构（JSON 解析＋`grep -c`）；不新增测试
- **场景 / 夹具或服务**: 正常用例＝两处追加后解析有效；反向用例＝删一个引号让 JSON 失效（必须解析报错）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `bash -c "grep -c 'p37-whole-chain-and-fix-correctness' docs/architecture/move-map.json"`（必红反例：未追加时输出 `0`／退 1）
- **预期退出码**: RED 1（`0`）；GREEN 0（≥1；`vitest.config.mjs` 同法 ≥1）
- **RED 目标失败**: 失败断言：ORACLE-P37-FIX — 未追加时两文件各 `0`；若已 ≥1，说明有人先加，停手重核
- **GREEN 判定器**: ORACLE-P37-FIX — 两处各 ≥1、`move-map.json` 可解析、`entries` 多一条且 `role: test`；断言位置=人读协议（本卡「怎么验证」节）＋ `p37-test-author`
- **证据**: `quality/evidence/converge/P17/acceptance/AC-P37-003/`（两次解析与两处 `grep`）
- **覆盖上限**: 只证明两处配套在场且 JSON 有效；不证明目录表因此完整
- **停止 / 恢复**: JSON 失效即停回退本次追加；改到别人条目即停还原
- **完成**: 前置＝T001 完成；完成条件＝两处各 ≥1、JSON 可解析、`entries` 多一条 `role: test`、既有行未被改

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡改的是判据正文，所以「真实产物」是改完的 `.md` 字节＋按它真写的一份整链读数与一份改对记录，不是代码 diff。

### 验收 1：AC-P37-001 四个出口各走一次，都能产出一行整链读数

- **怎么验**：`p37-chain-reader`（未参与写卡与实施的独立子代理）在任务 2 完成后，只读 `skills/spec-analyze/SKILL.md` 的
  `### 阶段出口的整链读数` 与四阶段表，先答五问：① 链是哪一条、几个环？② 五个环节各对应哪几环？
  ③ 四个出口各在什么时点写这一行、这一行有哪四段？④ 什么情况记 `未验证`、必须点名什么？⑤ 哪三种写法会被打回？
  再**为四个出口各写一份真实整链读数**，交 `chain-reading.md`：make-decision（已到环1，日志有调研节加环2）、
  build-plan（已到环3，回读环1–2）、build-prd（环3 的 PRD 落点）、build-code（环4–7）。
  **每个出口的那一行由该出口的接收方接受**：make-decision 与 build-plan 的接收方是主会话（阶段收口读披露），
  build-prd 的接收方是 build-plan 的作者，build-code 的接收方是终末执行者；四份接受各签一行「读到 / 退回＋理由」。
- **测试数据从哪来**：`skills/spec-analyze/SKILL.md` 当前字节（`shasum -a 256` 记录）；
  `workflows/{make-decision,build-plan,build-prd,build-code}/steps.json` 的时点；本任务 `phases/index.md` 与 `decision-log.md`（判已到环）。
- **怎样算通过**：五问全答；四段式四个标签都在（空段写「无」，不写空值也不省标签）；四份读数都在；前三个出口写 `未验证` 属正常，判的是**有没有点名未到环与 owner**，
  不判它们「为什么不是成立」；且**没有**把未到环写成未接、**没有**在七环没全判时写 `成立`、
  `未验证` 的三处点名（未到环／预计阶段／未接环＋owner）一个不缺；四份接受各有签署。
  必红例（判者必须能判成失败）：① 只交两份读数（make-decision 与 build-code），另两个出口只复述时点；
  ② 有出口漏写整链读数，而验收仍全绿；③ 把五环节写成第二条链再各判一套——任一出现即判失败。
  下游 `p37-exit-author` 接受动作＝把四行抄进本阶段披露草稿。
- **证据是哪一份**：`quality/evidence/converge/P17/acceptance/AC-P37-001/`（五问原答 `readback.md`、四行读数 `chain-reading.md`、
  四份接受 `accepts/`、`grep.txt` 记 `只在收口阶段报` 0 命中与 `整链读数` ≥1、映射 5 行）。
- **谁判**：未参与实现的独立子代理 `p37-chain-reader`；四个出口的接受方各签一次。
- **什么条件停手**：任一问答不出，停任务 2 补那一句；读者写出第二条链也停，判据没把「一条链」写清；
  四个接受里有两个以上「退回」，停任务 2 重写交接接收方规则。
- 证明哪几条需求：N3；AC-P37-001。
- 真走一步：读者只读该节，说出「首读 `:136` 那一行，再写四段式；未到环写『未到（预计 build-plan）』，不写未接」。
- 回放钉 sha：回放与交付两批对 `skills/spec-analyze/SKILL.md` 各算 `shasum -a 256`，两批相等；回放必须在任务 4 之前（任务 4 不改该文件）。

### 验收 2：AC-P37-002 一条真实失败能写成三值之一

- **怎么验**：`p37-fix-judge`（未参与写卡与实施的独立子代理）在任务 3 完成后，只读 `specs/acceptance/acceptance.md` 的新节，
  先答三问：① 三件各是什么、缺一件怎么记？② 三值 `改对`／`未改对`／`不可判` 各在什么条件下给？③ 四类不算与不核销的角色各是什么？
  再从本任务取证一条**真已落地、有改前／改后字节**的失败：用本卡自身被陌生人回放打回的两处
（`06-stranger-replay.md` 的 S-01 首读方向词、S-02 四取值重叠；改前卡 sha `4c0d8777…`／627 行，改后 sha 见 `05-readiness.txt` 附二），
不用尚未落地的审查发现（如 P35 F1，`architecture.md` 当时未改，没有改后字节），
  按 `KR-FIX-001` 写**两份**记录：`fix-record.md`（三件齐、复跑不再触发原失败 → `改对`）与
  `fix-record-negative.md`（三件齐但复跑仍触发原失败 → `未改对`），并写一条只给说明文字的 `unjudgeable.md`（→ `不可判`）。
- **测试数据从哪来**：`specs/acceptance/acceptance.md` 当前字节与 `README.md`；那条真实失败的原件路径；
  `quality/evidence/converge/P17/acceptance/AC-P37-002/`。
- **怎样算通过**：三问答得出；三份结论各判对（改对／未改对／不可判）；坏例原件带**改前**读数、
  复跑回执带**改后**字节与同一坏例身份；**判者必须自己在改后字节上重跑同一条命令**，把输出与回执逐行比对，
  并要求回执绑定改后字节的 `sha256`（伪造或抄别处的回执，靠这一步打回）；不核销的角色被点名。
  必红例（判者必须能判成失败）：只写「原来有问题」不给读数；复跑跑的是别的绿测试；处置只写「已修」；
  三件齐但复跑仍挂却写成「改对」——任一出现即判失败。
  下游 `p37-fix-recorder` 接受动作＝把 `fix-record.md` 贴进本次任务的收口证据清单。
- **证据是哪一份**：`quality/evidence/converge/P17/acceptance/AC-P37-002/`（`fix-record.md`、`fix-record-negative.md`、
  `unjudgeable.md`、`readback.md`、`grep.txt`）。
- **谁判**：未参与实现的独立子代理 `p37-fix-judge`。
- **什么条件停手**：读者写不出「改前读数」或「改后回执」，说明判据不可执行，停任务 3 补三件表；
  判者说「看起来对」但指不出错在哪也停；三值判不出（尤其把 `未改对` 当 `可判`）即停，回任务 3 补三值定义。
- 证明哪几条需求：N4；AC-P37-002。
- 真走一步：读者交出三件与一句「这条失败改前是 `grep` 命中 1，改后 0，原件路径是 …，结论 `改对`」。
- 回放钉 sha：两批对 `specs/acceptance/acceptance.md` 算 sha，相等；回放必须在 P28／P36 的同文件改动之后（否则两批必然不等，这是排序约束）。

### 验收 3：AC-P37-003 判据只有一处正本、判定器可复跑

- **怎么验**：`p37-single-authority-judge`（未参与实现的独立子代理）在任务 1–5 完成后，自己跑**六条读数**并比对：
  ① `grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md`（应 `0`）；② `grep -c '整链读数' skills/spec-analyze/SKILL.md`（应 ≥1，且是唯一形状定义处）；
  ③ `grep -c '已判环=' specs/acceptance/acceptance.md`（应 `0`，不复制格式）；④ `grep -c 'KR-CHAIN-001' specs/acceptance/README.md` 与
  `grep -c 'KR-FIX-001' specs/acceptance/README.md`（各 ≥1）；⑤ 按任务 4 的命令复跑合同测试（应 `pass N / fail 0`，且两个坏例仍被拒）；
  ⑥ `grep -c 'p37-whole-chain-and-fix-correctness' docs/architecture/move-map.json vitest.config.mjs`（各 ≥1，且 `move-map.json` 可解析）。
  六条读数与卡内「开工就绪表」的目标行逐条对应；四取值（`成立`／`部分成立`／`不成立`／`未验证`）是**取值集合**，六条读数是**检查项**，两者不混用。
- **测试数据从哪来**：四个改动文件与两个配置文件的当前字节；`tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`；
  `…/AC-P37-003/` 的原件。
- **怎样算通过**：六条读数全部符合；`整链读数` 的四段式形状只在 `spec-analyze` 出现；
  测试的 8 条断言全过、两个坏例被拒（RED 与 GREEN 两份原件都在，且两次测试文件 sha 相同、被测字节 sha 不同）。
  必红例（判者必须能判成失败）：把四段式形状复制进 `acceptance.md`；或删掉测试里的坏例常量让它「一跑就绿」——任一出现即判失败。
  下游 `p37-single-authority-judge` 接受动作＝在 `recompute.txt` 末签六条读数。
- **证据是哪一份**：`quality/evidence/converge/P17/acceptance/AC-P37-003/`（`recompute.txt` 六读数、`negative.txt` 坏例被拒两次输出、
  `red.txt` 与 `green.txt`、两次 sha）。
- **谁判**：未参与实现的独立子代理 `p37-single-authority-judge`。
- **什么条件停手**：任一读数不符，停对应任务（`已判环=` 非 0 停任务 3；坏例被放过停任务 1）；配套缺一行也停任务 5。
- 证明哪几条需求：N3、N4；AC-P37-003。
- 真走一步：判者按读数说出「形状一处、规则两处、判定器一个、坏例两个、配套两行」。
- 回放钉 sha：两批对四个改动文件算 sha，逐文件相等。
- 判据时点：任务 5 完成之后、交主会话之前。

### 验收 4：AC-P37-004 陌生人拿这两条判据能判一次「改对了吗」

- **怎么验**：`p37-stranger`（没读过本卡、没参与实现的新上下文）只拿两个改完的文件与一份真实改动材料
  （本卡自身被陌生人打回又改好的两处 S-01／S-02：改前 sha `4c0d8777…`／627 行，改后 sha 见 `05-readiness.txt` 附三；**不用**尚未落地的 P35 F1），
回答三次「这次改对了吗」并写出判据引用；
  由 `p37-ac4-judge` 判这份回答「可判还是敷衍」，并要求它对同一份材料分别给出 `改对`、`未改对`、`不可判` 各一次的判断（三份材料）。
- **测试数据从哪来**：`skills/spec-analyze/SKILL.md` 与 `specs/acceptance/acceptance.md` 的当前字节；三份真实改动材料（含一份复跑仍挂的）；
  `…/AC-P37-004/verdict.md`。
- **怎样算通过**：回答里①引到了 `KR-FIX-001` 的三件、三值之一与四类不算之一；②三份结论分别判对
  （三件齐且不再触发→`改对`；三件齐仍触发→`未改对`；缺件→`不可判` 并点名缺哪件与 owner）；
  ③能指出整链读数在哪一节、`未验证` 要点名什么；④判者核他的「缺件」说法是否真是缺件（不许拿「不可判」蒙）。
  必红例（判者必须能判成失败）：只引「方案写全了」或「测试绿了」；结论写「改对」却给不出改前读数；
  把「复跑仍挂」写成「改对」；**三件明明齐却写「不可判」**——任一出现即判「敷衍」。
  下游 `p37-ac4-judge` 接受动作＝在 `verdict.md` 末签「可判／敷衍」与理由。
- **证据是哪一份**：`quality/evidence/converge/P17/acceptance/AC-P37-004/`（`verdict.md` 判词与 `readback.md` 原答）。
- **谁判**：未参与实现的独立子代理 `p37-ac4-judge`（与 `p37-stranger` 不同上下文）。
- **什么条件停手**：陌生人写不出（说明判据不可执行）停任务 3；判者说「看起来对」但指不出错在哪也停，回任务 3 补三值。
- 证明哪几条需求：N3、N4；AC-P37-004。
- 真走一步：陌生人交出「改前读数、改后读数、缺件与 owner」三样，三次结论各一次。
- 回放钉 sha：两批对两个判据文件算 sha，相等。

## 怎么验证？

- **机器面一：判据读数**。`grep -c '只在收口阶段报' skills/spec-analyze/SKILL.md`（RED `1` → GREEN `0`）；
  `grep -c '整链读数'`（`0` → ≥1）；`grep -c 'KR-FIX-001' specs/acceptance/acceptance.md`（`0` → ≥1）；
  `grep -c '已判环=' specs/acceptance/acceptance.md`（改后仍 `0`，证不复制格式）。
- **机器面二：结构判定器**。`node --test tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`
  （RED 非 0 → GREEN `pass N / fail 0`）；两个坏例常量必须被 `judgeChainReading`／`judgeFixRecord` 判 `未验证`／`不可判`
  两个坏例与四类回执（缺 badCase、不同 badCase、无关绿测试、旧字节回执）必须被判 `未验证`／`不可判`；
  RED 与 GREEN 两次的测试文件 sha 必须相同（同一判据），被测字节 sha 必须不同（真的改了）。
  （必红例：把坏例常量删掉，同一命令仍绿，但 `未到环` 分支就没有被覆盖——这一步由 `p37-single-authority-judge` 人读核）。
- **机器面三：卡片与格式**。`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P37-whole-chain-and-fix-correctness.md`
  → 每条 `### 验收` `形状合规`、`0 failed`；`npx --no-install markdownlint-cli2` 六个改动文件 → `0 error(s)`。
- **机器面四：配套可解析**。`node -e "JSON.parse(require('node:fs').readFileSync('docs/architecture/move-map.json','utf8'))"` → 退出 0；
  `grep -c 'p37-whole-chain-and-fix-correctness' docs/architecture/move-map.json vitest.config.mjs` 各 ≥1。
- **人读面一：四出口读回**。陌生人答五问、为四个出口各写一行真实读数，并由四个出口的接收方各签一次（验收 1）；写出第二条链即判「没读懂」。
- **人读面二：改对可判**。陌生人对一条真实失败写三值记录（改对／未改对／不可判），独立判者判「可判／敷衍」（验收 2、4）。
- **不用测试面**：不重跑 330 个合同测试的全量；本工作树 vitest 面跑不了（`node_modules` 空），记 `unavailable`＋原因＋owner，
  不拿「没装依赖」当通过；不新增 checker、不测 `wh-review`（本卡不碰它）。
- **风险与回退**：
  - 风险：五环节被读成第二条链。影响：每个出口各判一套，正是这次失败的根因。
    缓解：映射表写在 `spec-analyze` 一处、`acceptance.md` 只指回；三条判错里有一条专治「第二条链」；验收 1 的必红例。
  - 回退：删 `spec-analyze` 新节并恢复 `:136` 原句；删 `acceptance.md` 新节与 `反例` 那一行；删 README 两行；
    删测试文件；删 `move-map.json` 那一条与 `vitest.config.mjs` 那一行。这五件分属任务 1（测试）、任务 2（两节）、任务 3（两处）、任务 5（两行配套），可各自单独回退；
    最小可撤单元＝一节；无不可逆步骤（不改代码、不改历史归档、不删旧证据）。
  - 触发条件：`acceptance.md` 出现四段式形状；`未验证` 不点名未到环；坏例被放过；同文件写到别人的节。
- **证明上限**：只证明两条判据在场、可读、可复跑一次，以及一个陌生人对一条真实失败能判；不证明每个阶段真照它写，
  不证明「以后不再发生」，不证明业务链也被回答（业务链只要求如实记 `未验证`），不证明外部标准被对照过。

## 下一消费者拿什么继续？

- **主会话**：拿本卡与 `03-converge.md` 并入 `spec.md` 的 Appendix A（草案 AC-P37-001…004 与全局规格行）和 `phases/index.md` 的 P37 行；
  动作＝把两条规则的锚抄进索引说明，并把「`未验证` 是否第四取值」「vitest 面 unavailable」带进收口清单。
- **run-phase 执行者**：拿本卡、「首读／首改／判错」三行与 `05-readiness.txt`；动作＝按 T001→（T002、T003、T005 并行）→T004 实施，四条验收各交原件与判词；
  残余：本工作树 vitest 面跑不了（owner＝环境／主会话）。
- **独立测试与 build-code 终末执行者**：拿 `KR-CHAIN-001`／`KR-FIX-001` 与合同测试；动作＝阶段末按出口问「这一行在哪」，
  收口按三件问「坏例原件与复跑回执在哪」；不得拿阶段绿代替整链。
- **验收域 owner**：拿两条规则与 README 两行；动作＝维护 owner 说明与锚点；残余：`未验证` 的第四取值待主会话裁定。
- **未验证项**：每个阶段是否真写这一行、改对记录在后续任务里是否判得对、业务链的实际读数；三项都不在本卡证据面内。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P37 整链与改对` 节的 `FR-P37-001…003` 与 Appendix A（续）的 `AC-P37-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `skills/spec-analyze/SKILL.md`、`specs/acceptance/acceptance.md`、`specs/acceptance/README.md`、
  `tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`、`vitest.config.mjs`、`docs/architecture/move-map.json`
- **依赖**: none
- **写序（不当前置）**: 阶段内 T001（测试与 RED）无依赖，T002 与 T003 互不依赖且可与 T001 并行（不同文件），T005 依赖 T001（配套登记），T004 依赖 T001＋T002＋T003＋T005（复跑 GREEN——测试里有一条「配套两处各 ≥1」的断言，配套没落 GREEN 必红）；`acceptance.md` 与包 16（P36）、包 8（P28）共写，按 `phases/index.md`「热文件 → 写序」总表串行。
- **消费者**: 主会话（并入 spec 与索引）、run-phase 执行者、独立测试与 build-code 终末执行者、验收域 owner
- **gate_cmd**: `bash -c "grep -c '整链读数' skills/spec-analyze/SKILL.md"`（正向门禁：成功＝输出 ≥1、退 0；必红反例＝现在的字节输出 `0`／退 1， 即新节还没写。不用「`只在收口阶段报` 必须为 0」那条取反门禁当 gate_cmd，避免通用 runner 按「非 0 即失败」误判）
- **oracle**: ORACLE-P37-CHAIN（四个出口都要求整链读数、坏例 `成立` 被拒）、ORACLE-P37-FIX（改对三值：三件齐且复跑不再触发才判 `改对`，仍触发判 `未改对`）；断言位置=人读协议（本卡「这一 Phase 怎么验收」节）＋ `p37-chain-reader`／`p37-fix-judge`；结构判定器是 T001 新建的 `tests/contract/p37-whole-chain-and-fix-correctness.test.mjs`，建后两个标签在该文件命中
- **evidence_path**: `planned: quality/evidence/converge/P17/acceptance/`（四个 `AC-P37-00n/` 目录；`index.json` 由验收 3 的判者在汇总时建 4 行 planned→verdict，任务卡不再声称由某个执行任务建）
- **STOP**: `只在收口阶段报` 改前不是 `1`、`已判环=` 在 `acceptance.md` 非 0、坏例被放过、
  四条验收任一判「没读懂／不可判」、`markdownlint` 非 0、`move-map.json` 解析失败——任一出现即停对应任务，
  原始失败不删，其余安全工作继续
- **覆盖 AC**: AC-P37-001（验收 1）、AC-P37-002（验收 2）、AC-P37-003（验收 3）、AC-P37-004（验收 4）；编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表的「基线」「环境」两列各条都有真实读数（不按条数计）；
  完成条件＝验收 1–4 各有本次运行产生的原件与独立判词、`只在收口阶段报` 0 命中、`整链读数` 与映射 5 行齐、
  两条规则与 README 两行可点、合同测试红→绿且两个坏例被拒、两处配套各 ≥1 且 JSON 可解析、
  六个文件 `shasum -a 256` 与交付批次相等、`git diff --name-only` 与 `git status --short` 里**本包新增/改动的路径**都能在这六个文件内
  （进场前就存在的 `M tools/cli/check-requirements-table.mjs` 与未跟踪的任务材料目录不算本包改动，也不去还原或提交它们）；vitest 面记 `unavailable`＋owner，不写成通过

## 派发预算

- **各次派发做什么**：T001 由 `p37-test-author` 写（测试与 RED）；T002 由 `p37-exit-author` 写（`spec-analyze`）；
  T003 由 `p37-fix-recorder` 写（验收域两处）；T004 由 `p37-green-runner` 复跑（不改测试）；
  T005 由 `p37-config-appender` 写（两行配套）；验收 1 派 `p37-chain-reader`；验收 2 派 `p37-fix-judge`；
  验收 3 派 `p37-single-authority-judge`；验收 4 派 `p37-stranger`（只读两个判据文件）与 `p37-ac4-judge`（判三值回答）。
- **哪一段与谁并行**：T001 先落（其余任务都要它的断言与坏例，但 T002／T003 只改文件、可先动笔）；T002 与 T003 可并行；
  T004 必须等三者落完；T005 只依赖 T001。验收 1 在 T002 之后即可做；验收 2 在 T003 之后即可做
  （若 P28／P36 还没落同一文件，回放钉 sha 的时点顺延并写明）；验收 3、4 在 T005 之后。四条验收互不依赖，可并行派。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；改卡解释字不追签，只复验受影响面。

## 补充材料

- 意图门、接包、收敛（含 A／B／C 选项与归一推理、十一格卡与「格→FR→AC」映射 11 行、可并入的规格增量草案）、澄清：
  `quality/evidence/converge/P17/01-intent-gate.md`、`02-intake.md`、`03-converge.md`、`04-clarify.md`。
- 就绪读数与负例：`quality/evidence/converge/P17/05-readiness.txt`。
- 两路审查原件与逐条处置：`quality/evidence/converge/P17/review/`。
- 本卡不复制上述正文；审查与验收原件归 `quality/evidence/converge/P17/`。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P37-001**：pass（证据：`quality/evidence/build-code/P37/acceptance/index.json`）
- **AC-P37-002**：pass（证据：`quality/evidence/build-code/P37/acceptance/index.json`）
- **AC-P37-003**：pass（证据：`quality/evidence/build-code/P37/acceptance/index.json`）
- **AC-P37-004**：pass（证据：`quality/evidence/build-code/P37/acceptance/index.json`）
