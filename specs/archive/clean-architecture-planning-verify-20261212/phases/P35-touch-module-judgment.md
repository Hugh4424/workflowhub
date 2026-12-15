# Phase P35 — 让「碰一个模块先判」有问句、让维护性三问有答位

读者：本 Phase 的执行者（run-phase 派来的文档写者）、独立审查与独立测试、以及下一位要碰模块的作者。
本卡只写本 Phase 的规范增量；N1 的全局规格与 AC 归主会话并入 `spec.md`，本卡不复述。

> 编号说明：设计包名是 P15（上下文包 `quality/evidence/breakdown/package-context-pack.md:657-695` 的 `## P15` 节），
> Phase 编号与包号不同名；lead 2026-12-13 指定本卡编号为 **P35**。
> 路线说明：本任务路线是 **planning**；本卡不写 spec、不改 `phases/index.md`、不改 `decision-log.md`。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；
> 例外只有一处：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的骨架原词保留，卡末「机器字段」块的标签逐字读取、不改名。

**首读／首改／判错（陌生人先看这三行）**：

- 首读符号：`### 五条规则怎么用`（`specs/backend/architecture.md:74`）与它下面新增的
  `### 碰一个模块先判（三行记录）`；维护性三问在 `## 维护性三问：这一次的答案`。
- 首改路径：`specs/backend/architecture.md` 第 79 行那条 bullet 之后、第 81 行标题之前（`:80` 是空行，别按空行定位）
  插入判据节；第 91 行（`## 反例与核对` 正文末）之后、第 93 行标题之前插入三问答位（`:92` 是空行）。
- 判错动作：用 `grep -c '碰一个模块先判' specs/backend/architecture.md` 逐字查；
  改动前读数必须是 `0`（`grep` 退出 1），改动后必须 `≥1`（退出 0）。
  看到 `0` 就去查「是不是加到了 `specs/backend/README.md` 而不是正文」——那是另一个文件。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P15/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 15），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节（结果、非目标、与相邻 Phase 的区别、依据） |
| 本 Phase 服务哪些需求与意图？ | written | N1 一行六列表 |
| 设计必须逐条有源（唯一判据） | written | 五小节：有源表、删除测试、派发前内部调研、禁止形态、无源增量自查 |
| 这一 Phase 交出什么？ | written | 含成立条件、改动前／后与开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋两条限制 |
| 开始前读什么？ | written | 锚点表 9 行 |
| 每个文件由谁改，先做什么？ | written | 三处写入集＋禁止改动＋定序写主 |
| 每张任务卡怎么写？ | written | T001–T003 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 四个测试面与六条证明上限 |
| 下一消费者拿什么继续？ | written | 交主会话、P16 与后续碰模块的作者 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | written | 推导、死指针读数与被否选项在 `quality/evidence/converge/P15/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：一个要改某个模块的人，在写第一行代码前能在本次任务卡上写出三行——
  「按规则判过／不重构／新判断已纯函数化」；维护性三问第一次有书面答案可读；
  `AGENTS.md` 的架构节能点到这三行与三答；三行要引的证据今天都能打开。
  强制点写在判据节里：三行是本次任务卡的必需输入，开工读卡的人先看它，缺三行或证据打不开即判不过；
  这是审查问句级的强制，不是机器门——本卡不声称「每个模块都会被机器强制先判」。
- **非目标**：不重写五条规则，不改它们的判法；不动 `skills/wh-review`、`workflows/**`，
  也不在流程正文里加第二条判据；不新增检查器、字段、gate 或登记表；
  不改 `GLOSSARY.md` 与 `docs/architecture/move-map.json`；不写 spec、不改索引与正本；
  不把三行接进派发或开工的机器判定（那要另立包，owner＝lead）。
- **与相邻 Phase 的区别**：P16（诊断三问）管「看到症状先答什么」，落点是规划第 2／4 步与 `wh-review`；
  本卡管「碰模块先判什么」，落点是后端规范正文。P21–P30 都改门与流程；
  本卡一个门也不加，只加一段能被读、能被引的判据。
- **依据**：
  - 意图与需求：`display:461-471`；`consolidated-42.md:61-73`；包 `:657-695`。
  - 用户原话三处：`raw-requirements/2026-12-12-001-user-request.md:12`、
    `2026-12-12-002-user-second-round.md:17`、`2026-12-08-user-all-words.md:28`。
  - lead 2026-12-13 三条裁定：落点两处（`architecture.md`＋`AGENTS.md`）；
    「老代码」写到可判（题 1A）；`skills/wh-review` 不算落点（题 2A）。
  - 当前字节（HEAD `55dc65c1`，读数原件 `05-readiness.txt`）：
    `specs/backend/architecture.md` 95 行／15,279 B／`e8312abb…`；
    `AGENTS.md` 177 行／17,979 B／`a5e20535…`；
    `specs/backend/README.md` 13 行／1,657 B／`40a3f105…`。
  - 改动前判据读数：`grep -c '碰一个模块先判' specs/backend/architecture.md` ＝ `0`（退出 1）；
    `grep -c '维护性三问'` 在 `architecture.md` 与 `AGENTS.md` 各 ＝ `0`。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表。来源给意图翻译件的行号；「使用场景」四槽＝角色｜时机｜拿什么｜期望看到。
本包不写 spec；「原句」取意图翻译行，用户原话见 `display:470`。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N1 | 「碰一个模块，先判它现在是不是按『业务在内、技术在外、依赖朝里』摆的、这次改动要不要顺手把边界摆正；不整体重构，只把新写的判断抽成纯函数。同时正面回答三个问题：这套架构是不是更好维护、`AGENTS.md` 的架构节怎么改、老代码靠什么留住。」 | `display:464`；包 `:662` | 规则已在，判据位不在：补一个「碰模块先判」的动作与三行记录，补三问答位，再让 `AGENTS.md` 指回 | `p35-module-toucher`｜写第一行代码前｜本次模块路径与改动意图｜看到三行字段与三问答案可照填｜不整体重构 | T001、T002、T003 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡的三个写入点只从 N1 与包 P15 的成功句派生，逐条指得回：

- 判据节（问句＋三行）→ N1 的「碰模块先判」与 `consolidated-42.md:73` 的三行验收雏形。
- 三问答位 → 12-08 原话 L28 的四问；归并成三问的依据是 `consolidated-42.md:65`。
- `AGENTS.md` 一行指回 → N1 的「`AGENTS.md` 架构节能指出对应条目」。
- `specs/backend/README.md` 一行导航 → 包 `:677` 的「漏一处就断链」这一代价；
  域入口是「什么时候读」的唯一索引，缺它只有 AGENTS 一条路能进。
- 证据指针更正 → N1 的三行第 1 行要「按规则判过」，判过要能指到一条当天能打开的证据；
  三处死指针使这一行不可判（读数见 `05-readiness.txt` 末段与 `03-converge.md` §一.4）。

指不到上述任一句的设计不写。本卡没有「为工具好跑而加」的字段、gate 或新检查器。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删判据节 → N1 的「碰模块先判」没有落点，三行无处写，受损。
- 删三行里的「不重构」（简写口径见任务 1「交付什么」那段解释） → 「不整体重构、只动被触碰模块」的边界消失，第三行会被读成顺手全重构，受损。
- 删三行里的「新判断已纯函数化」 → 12-12 的窄化答复（只把新判断纯函数化）失去落点，受损。
- 删三问答位 → 12-08 四问没有答案位，N1 的「三问有书面答案」不成立，受损。
- 删 `AGENTS.md` 指回行 → N1 的「`AGENTS.md` 架构节能指出对应条目」不成立，受损。
- 删 `specs/backend/README.md` 导航行 → 域入口读不到判据位，只剩一条入口，「怎么用」受损。
- 删证据指针更正 → 三行第 1 行拿不出能打开的证据，判过不可判，受损。
- 删「不写 ADR」这句说明 → 不影响任何需求；保留只为让读者知道选项 B 被想过，属记录不属设计。

### 三、派发前先做内部调研

- **已有什么**（给 `路径:行位`）：
  - 五条规则与「五条规则怎么用」：`specs/backend/architecture.md:17-63`、`:74-79`。
  - 旧功能先查四件：`AGENTS.md:96-105`（问「能不能改」，不问「摆得对不对」）。
  - 动接口前的四个处置答案，含「能否作一次纯函数判断」：`specs/code-changes/interface.md:6` 规则 1。
  - 模块三态与「迁三层或记具名例外」：`specs/modules/index.md` 状态三态与旧改入口段。
  - 逐文件层判定表（实物样板）：`…/research/2026-12-12-003-code-state-and-clean-architecture.md` §③。
  - 可跑证据：`tests/contract/clean-architecture-rules.test.mjs`（`ORACLE-RULES-D2①`–`④`）、
    `clean-architecture-capture-compat.test.mjs`（`ORACLE-MOD-002`）、
    `clean-architecture-sample.node-test.mjs`（`ORACLE-CAPTURE-LAYER`）。
- **缺什么**（对 N1 的差距）：缺「碰模块」的时刻；缺三行字段与落点；缺三问答位；缺导航指回。
  逐条给 N1 编号，见 `03-converge.md` §一.2。
- **为什么不能复用**：上面五件都只判「一条边／一个接口／一个未标准化模块」，
  没有一件要求「拿到模块路径时先判三行、并写下来」；复用它只能得到局部判法，N1 的
  「给定一个被触碰的模块，能读出三行」仍不成立。够用的部分（判法与证据）直接引用，不重写。
- **宪法对照**：F5 不加 gate；F8 两节文本可删可回退；F10 不新增自动检查；
  F11 不新增控制面。四条逐条结论见 `03-converge.md` §六。

### 四、明令禁止的形态

- 新增 checker、schema、登记表、进度账本或「三行记录.json」。
- 在 `skills/wh-review`、`workflows/**`、`AGENTS.md` 里复制三行字段名或判据正文（第二份）。
- 把三行写成「已检查 ✓」三格表格：第一行要求逐条给理由，打勾即判失败。
- 改五条规则的判法、删旧正文、清洗 `specs/modules/decision-chain.md:3` 的异语境表述。
- 拿「外部原文已读」当依据：外部正文今天读不到（`web_fetch` 三次被拒），记 `unavailable`。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `specs/backend/architecture.md` 判据节 | N1（`display:464`；`consolidated-42.md:73`） | 删掉则「碰模块先判」无落点，N1 受损 | 保留 |
| 同文件三问答位 | N1 第 3 问（`2026-12-08-user-all-words.md:28`） | 删掉则四问无答案位，N1 受损 | 保留 |
| 同文件证据指针更正与缺口行 | N1 的三行第 1 行（判过要能指证据） | 删掉则判过不可判，N1 受损 | 保留 |
| 第 1 行从「按规则五判过」落成「五条逐条点名」 | N1 原话「检查是否是整洁性架构」（`2026-12-12-001-user-request.md:12`）；`consolidated-42.md:73` 的雏形是本行的简写 | 删掉这行解释则读者以为我们改了需求口径；保留后仍是同一条 N1，未新增需求 | 保留（解释性加宽，不加需求） |
| `AGENTS.md` 架构节一行 | N1（「`AGENTS.md` 架构节能指出对应条目」） | 删掉则 N1 这句不成立 | 保留 |
| `specs/backend/README.md` 一行 | 包 `:677`（断链代价）＋N1「怎么用」 | 删掉则域入口读不到判据位 | 保留 |
| `quality/evidence/converge/P15/acceptance/AC-P35-00n/` | N1 的验收四件（`consolidated-42.md:73`） | 删掉则四条验收无原件 | 保留 |

反向：N1 一条逐条对回上表，无「漏源」；N1 没有不承接的部分（它只一条需求）。

## 这一 Phase 交出什么？

- **本 Phase 结果**：一句话可判真假——「在 HEAD `55dc65c1` 的字节上，`specs/backend/architecture.md` 多出
  『碰一个模块先判（三行记录）』与『维护性三问：这一次的答案』两节；`AGENTS.md` 架构节与
  `specs/backend/README.md` 各多一行指回；三行第 1 行引的证据全部能打开；
  一个没参与的人照判据节能对一个真实模块写出三行」。
  对应原问题/FR：N1；包 P15 `:664` 的「能读出三行记录、AGENTS 能指回、三问有答案」。
- **非目标**：不重写五条规则；不动审查技能与流程正文；不加门、不加检查器；
  不改术语表、目录职责登记、索引、spec 与正本。
- **改动前**：判据节与三问答位都不存在（`grep -c` 各 `0`）；`AGENTS.md` 架构节只有五条规则正文与接口合同两条指针；
  域入口五列表没有「碰模块」这一行；规则一/二把 `ORACLE-CAPTURE-LAYER` 指到
  `clean-architecture-rules.test.mjs`（命中 `0`），规则五把三面结论指到不存在的
  `quality/tests/dependency-edges.json`。
- **改动后**：判据节与三问答位可读；两处导航各一行、链接可点；
  `ORACLE-CAPTURE-LAYER` 指到 `clean-architecture-sample.node-test.mjs`（命中 `5`）；
  缺失的依赖三面原件在「缺口与维护」有一行缺口、owner 与恢复条件。
- **与相邻 Phase 的边界**：P16 拿本卡的「判据位写法」作参照，但落点在规划与审查；
  主会话拿本卡的三问答位并入 `spec.md` 的 Appendix A；P20 的 skill-prune 不含本卡（写入集无 `skills/**`）。
- **主要风险**：最可能返工的是「判据位写成第二套规则」——读者会把新节当另一份五条规则，
  于是两处各写一份判法。
  **替代走法一**：只改 `AGENTS.md`，把三行写在架构节里；代价是架构节从 9 行涨到 40 行以上，
  且与「五条规则正文只在 `architecture.md`」的现有分工冲突，还会让 `AGENTS.md` 变成规范正文。
  **替代走法二**：只在 `architecture.md` 写，不动 `AGENTS.md` 与域入口；代价是 N1 的
  「`AGENTS.md` 能指出对应条目」不成立，且域入口断链。
  选中三处同批：三处合计不到 40 行，能同时满足入口、导航与唯一判据。
- **下一步**：T001 写判据节与三问答位 → T002 更正证据指针、登记缺口 → T003 加两处导航；
  完成后交主会话并入 spec 与索引，并把三问答位作为 Appendix A 的答案来源。
- **动手前必读**：本卡「首读／首改／判错」三行；`05-readiness.txt` 的判据读数；
  `03-converge.md` §一.4（三处死指针）与 §二（选项取舍）。
- **未决事实**：
  1. 依赖三面原件何时补——owner＝原架构/运行时 owner，恢复条件＝补 `quality/tests/dependency-edges.json`
     或把规则五的证据改指既有 `ORACLE-RULES-D2①`–`④`；本卡只登记，不补。
  2. 三问答位的答案需要随架构变化同批改——owner＝后端域规则 owner，恢复条件＝任一条规则或样板模块变更时。
  3. 包 `:672` 与 `:690` 对 `skills/wh-review` 的口径不一致——已由 lead 2026-12-13 裁定为题 2A（不算落点），
     本卡按 2A 执行，不再请示。
  4. 三行要不要机器强制——本卡只提供「开工读卡＋审查问句」这个执行时点，不加 gate；
     若主会话要机器门，需另立包改派发或开工步骤（owner＝lead，最晚时点＝P35 交卡前定）。
  5. `specs/backend/README.md` 那行导航是否保留——owner＝lead；撤掉不影响三条强制验收，
     只影响从域入口能否一步点到判据位（最晚时点＝并入索引时）。

### 开工就绪表

每条命令在写进本表前真跑过一次；读数原件 `quality/evidence/converge/P15/05-readiness.txt`，
基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`（工作树
`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212`）。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-061-readiness-p35-1.output` | 机器 | P35 执行者 |
| `node --version` | 0 | `quality/tests/2026-12-13-062-readiness-p35-2.output` | 机器 | P35 执行者 |
| `wc -lc specs/backend/architecture.md AGENTS.md specs/backend/README.md` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `shasum -a 256 specs/backend/architecture.md AGENTS.md specs/backend/README.md` | 0 | `quality/tests/2026-12-13-063-readiness-p35-4.output` | 机器 | P35 执行者 |
| `test -f tests/contract/clean-architecture-rules.test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `test -f tests/contract/clean-architecture-sample.node-test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `test -f tests/contract/clean-architecture-capture-compat.test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c '碰一个模块先判' specs/backend/architecture.md` | 1 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c '维护性三问' specs/backend/architecture.md AGENTS.md` | 1 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c 'ORACLE-RULES-D2' tests/contract/clean-architecture-rules.test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c 'ORACLE-MOD-002' tests/contract/clean-architecture-capture-compat.test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c 'ORACLE-CAPTURE-LAYER' tests/contract/clean-architecture-sample.node-test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c 'ORACLE-CAPTURE-LAYER' tests/contract/clean-architecture-rules.test.mjs` | 1 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c '^import' src/capture-settlement/domain/reuse-rule.mjs` | 1 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `test -d core` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `test -d scripts` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c '"source": "core/' docs/architecture/move-map.json` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `grep -c '"source": "scripts/' docs/architecture/move-map.json` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `node --test tests/contract/clean-architecture-capture-compat.test.mjs` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |
| `npx --no-install markdownlint-cli2 "specs/backend/architecture.md" "AGENTS.md" "specs/backend/README.md"` | 0 | `quality/tests/2026-12-13-064-readiness-p35.json` | 人判 | P35 执行者 |

负例读数（只作背景，不进表）：`ls quality/tests/dependency-edges.json` → `No such file or directory`，退出 1；
它是「规则五点名的证据今天打不开」的原件，不是开工条件。

## 这一 Phase 给谁用，什么时候用？

一句主句：**下一位要碰模块的作者不必再猜「这套规则要不要判、判完写哪」——他照判据节写三行，
照三问答位读答案，从 `AGENTS.md` 或域入口都能一步点到同一处。**

- 只在「要改某个模块、还没写第一行代码」时用一次；改完不必再写第二份。
- 不用于全仓重构，也不用于新功能适用性检查（那归上一轮的 T004，不是本卡的任务号）；不用于判别人写得对不对（那是审查，见 `wh-review`）。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `package-context-pack.md:657-695` | P15 的包定义、成功句、A/B/C 选项、验证与风险 | 写卡前 |
| `display:461-471`（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md`，任务根读） | N1 的四件、原句与依赖 | 写卡前 |
| `specs/backend/architecture.md` 全文 95 行 | 五条规则、五条规则怎么用、真实 consumer、反例与核对、缺口与维护 | T001 前 |
| `AGENTS.md:13-21`（架构规则节） | 现有 5 条 bullet 与两条指针；本卡只加一行 | T003 前 |
| `specs/backend/README.md` 全文 13 行 | 五列表的列名与「靠什么强制」取值 | T003 前 |
| `specs/code-changes/interface.md` 规则 1、规则 5 | 纯函数判断已有；处置结论落在本次卡、不另建登记表 | T001 前 |
| `specs/modules/index.md` 三态与旧改入口段 | 6 个「未标准化」模块与「迁三层或记具名例外」 | T001 前（写第三问答案） |
| `tests/contract/clean-architecture-*.mjs`（6 个文件） | 三行第 1 行要引的可跑证据 | T001、T002 前 |
| `quality/evidence/converge/P15/03-converge.md` §一.4 | 三处死指针的读数与处置取舍 | T002 前 |

## 每个文件由谁改，先做什么？

- **新增**：`N/A — 本卡不新建仓库文件`；证据区由执行期建 `acceptance/index.json`（4 行 planned，T003 交）与四个 AC 目录，不算仓库文件。
- **修改**：
  1. `specs/backend/architecture.md`——加两节（判据节、三问答位）＋更正一处证据文件名＋在「缺口与维护」加一行缺口。
     唯一 writer＝T001／T002 的同一执行者；consumer＝碰模块的作者、审查者、`AGENTS.md` 与域入口的读者。
  2. `AGENTS.md`——架构规则节加一行指回。唯一 writer＝T003 的执行者；consumer＝项目总规范的读者。
  3. `specs/backend/README.md`——五列表加一行。唯一 writer＝T003 的执行者；consumer＝域入口的读者。
- **禁止改动**：`skills/**`（`wh-review` 与 30 份技能都在 P20 的剪枝面内）、`workflows/**`、
  `tests/**`、`GLOSSARY.md`、`docs/architecture/move-map.json`、`specs/modules/index.md`、
  `specs/modules/decision-chain.md`、其它 `specs/` 域正文、`phases/index.md`、`spec.md`、
  `decision-log.md`、G1 证据区。理由：本卡只加判据位与导航；上述任一处改动都会造第二份判据、
  命中剪枝候选或越过写集。
- **读集**：`03-converge.md`、`05-readiness.txt`、`specs/backend/architecture.md`、
  `AGENTS.md`、`specs/backend/README.md`、`specs/code-changes/interface.md`、`specs/modules/index.md`、
  6 个 `tests/contract/clean-architecture-*.mjs`。
- **定序写主**：同一个文件只有一个持笔者。`architecture.md` 由 T001 先改（加两节），
  T002 接着改同一文件（只动证据行与缺口行），两者串行、不并行；T003 只改另两个文件，可与 T002 并行。
  后写者开工前重读前写者当前字节（`shasum -a 256` 比对 `05-readiness.txt` 的值或前一步的读数）。
- **接口符号清单**：`N/A — 无代码接口`；跨文件共享的只有两个节标题与三行标签，逐字见表见 T001。
- **合并责任**：产出方交回时附 `git status --short` 与三个文件的 `shasum -a 256`；冲突回原 writer。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：在规范正文加「碰一个模块先判」与「维护性三问」

为什么做：五条规则只在 review 或收口时被读，碰模块的人在写第一行代码前没有任何判据位；
三问答位一处也没有，于是「已集成」被读成「自动判」。不做的后果：下一个碰模块的人仍只判不改、只写不问。
谁在什么时候用：`p35-module-toucher`｜写第一行代码前｜本次模块路径与改动意图｜
看到三行字段、三种判错形态与三问答案｜不整体重构。
交付什么：`specs/backend/architecture.md` 多出两节，节标题与三行标签逐字如下：
判据节标题 `### 碰一个模块先判（三行记录）`，三行标签 `第 1 行 按规则判过`、`第 2 行 不重构`、
`第 3 行 新判断已纯函数化`；三问答位标题 `## 维护性三问：这一次的答案`，
三个小节 `### 一、这套架构是不是更好维护？`、`### 二、AGENTS.md 的架构节怎么改？`、
`### 三、老代码靠什么留住？`；第三问答案是一张六列表：`老代码｜怎么算保住｜命令｜期望｜失败例｜谁保`，
三行分别覆盖兼容桶、历史兼容区、6 个未标准化模块。
判据节还必须另带三句：①强制点（三行是本次任务卡的必需输入，开工读卡的人先看它；
缺三行或证据打不开时，审查者当场判不过，不进入下一步）；②规则五的证据今天打不开时怎么写
（记 `unavailable`＋谁补，不许当判过）；③第一问的答案只据仓内证据，外部对照 `unavailable`，
写 owner 与恢复条件，不得写成已论证。
第 1 行的「按规则判过」要写明是对五条逐条点名：N1 的原话是「检查是否是整洁性架构」，
验收雏形写「按规则五判过」是简写，规则五只给依赖方向与纯查询豁免，其余四条才是具体判法；
这次把简写落成五条逐条，属解释性加宽，不加新需求（见 `03-converge.md` §五）。
第一问那三件事要各自点名：能单测、依赖边能逐条指着说、旧入口靠兼容桶不必改；
另三件不在：没有全仓自动门、没有样板模块的层仍靠人读、依赖三面原件当前缺失。
失败信号：三行写成打勾；两节出现与五条规则并行的第二套判法；第三问只写一句口号；
把强制点写成只有事后审查、不写在开工读卡的位置。
不做什么：不改五条规则的判法；不删旧正文；不动别处文件；不新建登记表。
前置：无（本卡首个任务）；基线 `05-readiness.txt`。
怎么做：先在 `### 五条规则怎么用` 节末、`## 真实consumer与接缝` 之前插入判据节：
一句时刻（写第一行代码前）＋三行各一句定义＋落点（本次 Phase 卡的接口与数据流段或任务卡，
照 `specs/code-changes/interface.md` 规则 5 不另建表）＋三种判错形态＋证据清单；
三行定义按这四句写：第 1 行逐条给「命中／不适用＋一句理由」，五条都要点名，某条证据打不开就写
`unavailable` 与谁补；第 2 行写「不整体重构＋只动被触碰模块」，本次确要摆正边界就写范围、退出条件与谁批；
第 3 行写本次新判断抽到哪个 domain 函数（没有就写「本次无新判断」加依据），零 import 证据实现后补；
再写强制点、规则五缺口处置、第一问只据仓内证据这三句；
再在 `## 反例与核对` 节末、`## 缺口与维护` 之前插入三问答位：
第一问写「是，但只在三件事上／不在三件事上」并注明只据仓内证据，第二问写「只加一行指针，不复制」，
第三问写六列表并与 `specs/modules/index.md` 的 6 行逐一对上，每行的命令真跑一次再写。
怎么验收：验收 1、验收 4；门禁命令见卡末。
证据：`quality/evidence/converge/P15/acceptance/AC-P35-001/`、`…/AC-P35-004/`。
下游（含何时停）：T002 在同一文件继续改证据行；若第三问的 6 行与索引对不上，停 T001 重读
`specs/modules/index.md`，不自己改索引。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: PRD-N1（`display:464`；`consolidated-42.md:61-73`；包 `:657-695`）；草案 FR-N1-01、FR-N1-02；AC-P35-001、AC-P35-004；spec FR：FR-P35-001、FR-P35-002、FR-P35-004；本卡验收 1、4
- **输入**: `specs/backend/architecture.md`（95 行／`e8312abb…`）；`specs/code-changes/interface.md` 规则 5；`specs/modules/index.md` 三态与旧改入口段；`…/research/2026-12-12-003-code-state-and-clean-architecture.md` §③（写法样板）
- **文件 / 符号**: 只改 `specs/backend/architecture.md`；新增两个节标题与三行标签（逐字见正文）；不新增文件；N/A — 非代码（本卡只写文档与证据）
- **动作**: 在 `:79` 之后插入判据节（时刻＋三行＋落点＋三种判错＋证据清单＋强制点／缺口处置／只据仓内证据三句）→ 在 `:91` 之后插入三问答位（三小节，第三问六列表）→ 跑 `wc -lc` 与 `npx markdownlint-cli2` 复核
- **使用场景**: `p35-module-toucher`｜写第一行代码前｜本次模块路径与改动意图（`specs/backend/architecture.md`）｜看到三行与三问答案可照填｜不整体重构
- **输出 / 失败**: 输出两节正文；失败是三行写成打勾、出现第二套判法、或第三问只写口号
- **边界 / 禁止改动**: 五条规则正文（`:17-63`）不改判法；`specs/backend/README.md`、`AGENTS.md` 归 T003；`skills/**`、`workflows/**`、`tests/**`、`GLOSSARY.md`、`move-map.json`、索引、spec、正本一律不动
- **依赖**: 无
- **测试层级 / 技能**: 纯文档（G-2 窄替代）＋人读回放；主技能 `skills/material-writing/SKILL.md`；测面＝判据读数（`grep -c`）、陌生人回读、第三问 6 行对账
- **场景 / 夹具或服务**: 正常用例＝当前字节上插入两节；反向用例＝把三行写成「已检查 ✓」三格表格（必须被判错）；清理＝无临时文件
- **RED/GREEN 门禁命令**: `bash -c "grep -c '碰一个模块先判' specs/backend/architecture.md"`（必红反例：节标题少两个字即回到 `0`／退 1）
- **预期退出码**: RED 1（输出 `0`，改动前）；GREEN 0（输出 ≥1）——G-2 纯文档替代，客观判据是这两次读数
- **RED 目标失败**: 失败断言：ORACLE-P35-JUDGE — 改动前 `grep -c '碰一个模块先判' specs/backend/architecture.md` 必须输出 `0`；若已 ≥1 说明有人先写，停手重核
- **GREEN 判定器**: ORACLE-P35-JUDGE — 改动后同一命令输出 ≥1，且陌生人只读该节能说出三行填法与三问答案；断言位置=`phases/P35-touch-module-judgment.md`（人读协议）＋`p35-ac1-judge`
- **证据**: `quality/evidence/converge/P15/acceptance/AC-P35-001/`（判据读数与节标题 grep）、`…/AC-P35-004/`（陌生人三行原答）
- **覆盖上限**: 只证明判据位在场且可读；不证明每个任务真照它判，也不证明第三问的答案长期正确
- **停止 / 恢复**: 第三问 6 行与索引对不上即停，重读索引，不改索引；出现第二套判法即停，回本任务改写法
- **完成**: 前置＝开工就绪表读数在场；完成条件＝两节在场、三行标签逐字、第三问六列表三行齐（命令／期望／失败例／owner 各就位）、`markdownlint` 0 error、陌生人原答在场

### 任务 2：让三行要引的证据今天打得开

为什么做：规则一/二把 `ORACLE-CAPTURE-LAYER` 指到 `clean-architecture-rules.test.mjs`，
该文件命中 `0`，真身在 `clean-architecture-sample.node-test.mjs`（`5` 处）；
规则五点名的 `quality/tests/dependency-edges.json` 与 `ORACLE-RULES-EDGES` 在 HEAD 都不存在。
不修这一处，三行第 1 行就「答不出哪一行」，而 `### 五条规则怎么用` 明写「答不出哪一行就停」。
谁在什么时候用：`p35-evidence-fixer`｜T001 之后｜T001 的新节与 6 个合同测试｜
看到一处文件名更正、一行缺口（带 owner 与恢复条件）｜不改五条规则判法。
交付什么：按断言拆文件，不改判法——规则一两条 bullet 保留 `clean-architecture-rules.test.mjs` 给 `ORACLE-RULES-D2①/②`，
另起半句补 `tests/contract/clean-architecture-sample.node-test.mjs` 给 `ORACLE-CAPTURE-LAYER` 正例；
规则二只补 `sample` 文件名（D2② 变体的文件不另补）；
`## 缺口与维护` 多一行：依赖三面原件缺失、owner＝原架构/运行时 owner、恢复条件＝补该件或改指既有断言。
失败信号：把 rules 文件名整体换掉（D2①/② 会被指到 0 命中的文件）；改了规则判法；把缺失原件写成「已有」；删掉规则五的指向而不登记缺口。
不做什么：不补 `dependency-edges.json`（那是原架构 owner 的活）；不改任何测试；不重写规则五。
前置：T001（同一文件，先写完两节）。
怎么做：这条不是「把一个文件名改掉」——`architecture.md:20` 与 `:23` 的同一句里同时挂着两族断言：
`ORACLE-RULES-D2①/②` 在 `clean-architecture-rules.test.mjs`（该文件命中 `12`），
`ORACLE-CAPTURE-LAYER` 正例在 `clean-architecture-sample.node-test.mjs`（命中 `5`）。
按字面换文件名会把 D2①/② 指到 sample（那里 `0` 处）且没有检查会红。所以要**按断言拆文件**：
规则一的两条 bullet 保留 `rules.test.mjs` 给 D2①/②，另起半句把正例的 `sample.node-test.mjs` 补上；
规则二只补 `sample.node-test.mjs`（正例）；D2② 变体的文件不另补，仍由规则一那句的 `rules.test.mjs` 覆盖，不删任何现有字。
再在「缺口与维护」加一行缺口；最后复跑三条计数与 `ls quality/tests/dependency-edges.json` 留原件。
怎么验收：验收 2。
证据：`quality/evidence/converge/P15/acceptance/AC-P35-002/`。
下游（含何时停）：T003 与主会话读这一行缺口；若更正后仍为 `0`，停 T002 重核文件名，不猜。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: PRD-N1 三行第 1 行（`consolidated-42.md:73`）；草案 FR-N1-04；AC-P35-002；spec FR：FR-P35-002；本卡验收 2
- **输入**: T001 的新节；`05-readiness.txt` 第 12、13、负例三条读数；`specs/backend/architecture.md:20-23`、`:28-35`、`:60-63`、`:93-95`
- **文件 / 符号**: 只改 `specs/backend/architecture.md`；符号：`ORACLE-CAPTURE-LAYER` 的文件路径、`## 缺口与维护` 新行
- **动作**: 三条 `grep -c` 记基线（`sample` 名 0、`rules` 名 2、D2 标签 12）→ 按断言拆文件：规则一保留 rules 给 D2①/② 并补 sample 给正例，规则二只补 sample 文件名（D2② 不另补）→ 「缺口与维护」加一行缺口 → 复跑三条与 `ls` 留原件
- **使用场景**: `p35-evidence-fixer`｜T001 之后｜新节与 6 个合同测试（`specs/backend/architecture.md`）｜看到一处更正与一行缺口｜不改规则判法
- **输出 / 失败**: 输出更正后的行与缺口行；失败是改判法、把缺失写成已有、或删指向不登记
- **边界 / 禁止改动**: 五条规则的核心句、谁在何时做、样板行、什么算违反不动；`tests/**` 不动；`quality/tests/` 不新建文件
- **依赖**: T001
- **测试层级 / 技能**: 纯文档＋命令复算；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常用例＝两个文件的 `grep -c` 读数；反向用例＝把 `dependency-edges.json` 写成「已存在」（必须被 `ls` 的退出 1 打回）
- **RED/GREEN 门禁命令**: `bash -c "grep -c 'clean-architecture-sample.node-test.mjs' specs/backend/architecture.md"`（T001 后基线 `1` → T002 后 `≥3`：判据节一次＋规则一两处＋规则二一次；必红反例：把规则一/二里刚补的 sample 文件名删掉即回到 `1`，判不过）
- **预期退出码**: RED 0（输出 `1`：T001 判据节已含一次，T002 尚未补）；GREEN 0（输出 `≥3`）
- **RED 目标失败**: 失败断言：ORACLE-P35-EVIDENCE — T002 开工时该命令必须是 `1`；若已 `≥3` 说明别人先补过，停手重核；若 `0` 说明 T001 没写证据清单
- **GREEN 判定器**: ORACLE-P35-EVIDENCE — `architecture.md` 的 sample 文件名 `≥3`、`clean-architecture-rules.test.mjs` 仍命中 `2`（没被换掉）、`ORACLE-RULES-D2` 在 `tests/contract/clean-architecture-rules.test.mjs` 仍 `12`、`ls quality/tests/dependency-edges.json` 仍退出 1 且缺口行在场；断言位置=`phases/P35-touch-module-judgment.md`（人读协议）＋`p35-ac2-judge`
- **证据**: `quality/evidence/converge/P15/acceptance/AC-P35-002/`（四个读数原件）
- **覆盖上限**: 只证明两处指针可打开与缺口已登记；不证明依赖三面结论本身成立
- **停止 / 恢复**: 更正后 `architecture.md` 对真身文件名仍命中 `0` 即停，重核文件名并回 `clean-architecture-sample.node-test.mjs`；不猜第三个文件名
- **完成**: 前置＝T001 完成；完成条件＝sample 文件名 `≥3`、rules 文件名仍 `2`、D2 标签仍 `12`、缺口行在场、`ls` 负例仍在、规则判法未被改

### 任务 3：让 `AGENTS.md` 与域入口一步点到判据位

为什么做：N1 要求「`AGENTS.md` 架构节能指出对应条目」；域入口是「什么时候读」的唯一索引，
缺它只有一条路能进。不做的后果：判据位写了没人读，与今天的「规则在、判据位不在」同效。
谁在什么时候用：`p35-nav-reader`｜改完两个导航之后｜`AGENTS.md` 与 `specs/backend/README.md`｜
看到两行指针、点得到判据节与三问答位｜不复制正文。
交付什么：`AGENTS.md` 架构规则节加一行（指向判据节与三问答位，不写字段名）；
`specs/backend/README.md` 五列表加一行（必做导航：`碰一个模块前先写三行`｜判据节锚点｜审查问句｜已强制｜碰模块写第一行代码前）；
它的源是 N1 的「我如何使用这套架构」与包 `:677` 的断链代价，所以不进「可删」那一栏。
失败信号：指针指到不存在的锚；在 `AGENTS.md` 复制三行字段名或判据正文；域入口那行写成散文。
不做什么：不改架构规则节其它 5 条 bullet；不改五列表其它 5 行；不动 `docs/architecture/move-map.json`。
前置：T001（要指向的两节已存在）；T002 只改证据行，不产生 T003 要指向的节，二者可并行。
怎么做：先读 `AGENTS.md:13-21` 与 `specs/backend/README.md` 全文，确认锚点写法（`specs/backend/architecture.md#…`）；
加两行后逐个点开锚点，把 `grep -c` 与锚点原文留在验收证据里。
怎么验收：验收 3。
证据：`quality/evidence/converge/P15/acceptance/AC-P35-003/`。
下游（含何时停）：主会话并入索引时读这两行的锚点；锚点打不开即停 T003 改锚，不改判据位。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: PRD-N1（「`AGENTS.md` 架构节能指出对应条目」）；包 `:677`（断链代价）；草案 FR-N1-03；AC-P35-003；spec FR：FR-P35-003；本卡验收 3
- **输入**: T001 的判据节与三问答位；`AGENTS.md:13-21`；`specs/backend/README.md` 13 行
- **文件 / 符号**: `AGENTS.md`（架构规则节一行，同行含两个锚点）、`specs/backend/README.md`（五列表一行，可选）；不新增文件；N/A — 非代码（本卡只写文档与证据）
- **动作**: 读两个文件确认锚点写法 → 各加一行 → 逐个点锚点 → 留 `grep -c` 与锚点原文
- **使用场景**: `p35-nav-reader`｜导航加完后｜两个导航文件（`AGENTS.md`）｜看到两行、点得到两节｜不复制正文
- **输出 / 失败**: 输出两行指针；失败是锚不存在、复制字段名、或域入口行写成散文
- **边界 / 禁止改动**: 其余 bullet 与五行不动；`move-map.json`、索引、spec、正本不动；不在 `AGENTS.md` 写三行字段名
- **依赖**: T001
- **测试层级 / 技能**: 纯文档＋锚点复算；主技能 `skills/material-writing/SKILL.md`
- **场景 / 夹具或服务**: 正常用例＝两个文件的锚点；反向用例＝把锚写成 `#碰模块先判`（不存在，必须点不开）
- **RED/GREEN 门禁命令**: `bash -c "grep -c '碰一个模块先判' AGENTS.md; grep -c '维护性三问' AGENTS.md"`（两条独立命令；必红反例：锚写成 `#碰模块先判` 时 `p35-nav-reader` 点不开，两条命令的输出也就指不到真节）
- **预期退出码**: RED 1（两条命令各输出 `0`，改动前）；GREEN 0（两条各输出 `1`：同一行里两个标题各命中一次，按行计数各 `1`）
- **RED 目标失败**: 失败断言：ORACLE-P35-NAV — 改动前 `AGENTS.md` 对两个标题的命中各为 `0`；若已 ≥1 停手重核
- **GREEN 判定器**: ORACLE-P35-NAV — 两条命令各输出 `1`；`AGENTS.md` 那一行里的两个锚点都能在 `specs/backend/architecture.md` 里读到标题原文；断言位置=`phases/P35-touch-module-judgment.md`（人读协议）＋`p35-nav-reader`
- **证据**: `quality/evidence/converge/P15/acceptance/AC-P35-003/`（两个 `grep -c` 与锚点原文）
- **覆盖上限**: 只证明两处导航可点、不复制正文；不证明读者真的会读
- **停止 / 恢复**: 锚点打不开即停 T003 改锚；不在 `AGENTS.md` 补正文绕过
- **完成**: 前置＝T001 完成；完成条件＝`AGENTS.md` 一行在场（两条命令各 `1`）、两个锚点原文可读、域入口那行也在且可点、`markdownlint` 0 error、未复制字段名

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。
本卡改的是规范正文，所以「真实产物」是改完的三个 `.md` 字节与按它真做一次的三行记录，不是代码 diff。

### 验收 1：AC-P35-001 判据节与三问答位可读

- **怎么验**：`p35-ac1-judge`（未参与写卡的独立子代理）在 T001 完成后，只读 `specs/backend/architecture.md` 新增两节，
  答五问：① 三行分别写什么、写在哪？② 哪三种写法算判错？③ 三行第 1 行要引哪几条证据、在哪个文件？
  ④ 三问的三个答案各是什么？⑤ 第三问点名的三类老代码、各自命令与 owner 是什么？
  并当场把第三问的四条命令各跑一次：`node --test tests/contract/clean-architecture-capture-compat.test.mjs`（`pass 5 / fail 0`）、
  `test -d core` 与 `test -d scripts`（各退出 0）、`grep -c '^| .*未标准化' specs/modules/index.md`（期望 `6`；
  `grep -c '未标准化'` 会多算 3 处正文，不能拿它当 6 行），对照答案里写的期望与失败例。
- **测试数据从哪来**：`specs/backend/architecture.md` 当前字节（`shasum -a 256` 记录）；
  `specs/modules/index.md` 的 6 行「未标准化」（读者可自行打开核对）。
- **怎样算通过**：五问全答；三行标签逐字；判错三种齐；证据清单指到三个测试文件与零 import 命令；
  第三问三类齐、每类都有命令＋期望＋失败例＋具体 owner；四条命令的实测与答案一致；
  判据节里三句（强制点、规则五缺口处置、第一问只据仓内证据）都在；读者能说出「写第一行代码前写」。下游 `p35-module-toucher` 接受动作
  ＝把三行抄进一个真实任务卡草稿（见验收 4）。
- **证据是哪一份**：`quality/evidence/converge/P15/acceptance/AC-P35-001/readback.md`（原答逐字）
  与 `…/AC-P35-001/grep.txt`（三行标签与两个节标题的 `grep -c`）。
- **谁判**：未参与实现的独立子代理 `p35-ac1-judge`。
- **什么条件停手**：任一问答不出，停 T001 补那一句；读者说「打勾就行」也停，判据节没写清判错形态。
- 证明哪几条需求：N1；AC-P35-001。
- 真走一步：读者只读该节，说出「先读 `### 五条规则怎么用`，再在我自己的任务卡写三行」。
- 回放钉 sha：回放与交付两批对 `specs/backend/architecture.md` 各算 `shasum -a 256`，两批相等；
  回放必须发生在 T002 改完同一文件之后，否则两批必然不等（这是排序约束，不是放宽）。
- 下游角色：`p35-ac1-judge`｜与写卡者不同上下文｜接受动作＝在 `readback.md` 末签一行「我会先写三行再动手」。
- 判据时点：T002 完成之后（全文件定稿）、交主会话之前。
- 现场来源：本阶段 T001 的新增两节与 T002 的缺口行。

### 验收 2：AC-P35-002 三行引的证据今天打得开

- **怎么验**：`p35-ac2-judge` 在 T002 完成后，自己跑六条命令并与 T002 原件比对：
  `grep -c 'clean-architecture-sample.node-test.mjs' specs/backend/architecture.md`、
  `grep -c 'clean-architecture-rules.test.mjs' specs/backend/architecture.md`、
  `grep -c 'ORACLE-RULES-D2' tests/contract/clean-architecture-rules.test.mjs`、
  `grep -c 'ORACLE-CAPTURE-LAYER' tests/contract/clean-architecture-sample.node-test.mjs`、
  `grep -c '^import' src/capture-settlement/domain/reuse-rule.mjs`、
  `node --test tests/contract/clean-architecture-capture-compat.test.mjs`。
- **测试数据从哪来**：三个 `tests/contract/clean-architecture-*.mjs` 当前字节；
  `src/capture-settlement/domain/reuse-rule.mjs`；`acceptance/AC-P35-002/*.txt`。
- **怎样算通过**：`≥3`（判据节＋规则一/二都补了 sample 文件名）、`2`（rules 文件名没被换掉）、
  `12`（D2 标签仍在 rules 文件）、`5`（正例文件命中）、`0`（零 import）、`pass 5 / fail 0`；
  `ls quality/tests/dependency-edges.json` 仍退出 1 且缺口行写了 owner 与恢复条件。
  下游 `p35-ac2-judge` 接受动作＝在 `recompute.txt` 末尾签六个读数。
- **证据是哪一份**：`quality/evidence/converge/P15/acceptance/AC-P35-002/`（四个读数原件与 `recompute.txt`）。
- **谁判**：未参与实现的独立子代理 `p35-ac2-judge`。
- **什么条件停手**：任一读数不符，停 T002；缺口行缺 owner 或恢复条件也算失败。
- 证明哪几条需求：N1；AC-P35-002。
- 真走一步：读者按规则一/二写的文件名真打开一次，命中 `5`。
- 回放钉 sha：两批对 `specs/backend/architecture.md` 算 sha，相等。
- 下游角色：`p35-ac2-judge`｜不同上下文｜接受动作＝四个读数签进 `recompute.txt`。
- 判据时点：T002 完成之后（可与 T003 并行，互不依赖）。
- 现场来源：本阶段 T002 的更正行与缺口行。

### 验收 3：AC-P35-003 两处导航一步点到判据位

- **怎么验**：`p35-nav-reader`（未参与写卡与执行的独立子代理）只读 `AGENTS.md:13-21` 与
  `specs/backend/README.md`，各点一次指针，答三问：① 两处各指向哪个节？② 锚点原文在被指文件里能读到吗？
  ③ 两处有没有复制三行字段名或判据正文？
- **测试数据从哪来**：`AGENTS.md` 与 `specs/backend/README.md` 当前字节；
  `specs/backend/architecture.md` 的节标题；`acceptance/AC-P35-003/nav.txt`。
- **怎样算通过**：`AGENTS.md` 两条命令各 `grep -c` ＝ `1`；两个锚点原文可读；两处都没有字段名与判据句
  （`grep -c '第 1 行 按规则判过' AGENTS.md` ＝ `0`）；`specs/backend/README.md` 那行也在且锚点可点；
  读者能说出「从 AGENTS 一步到判据节」。若 lead 依未决 5 决定撤掉 README 行，本验收记 `incomplete`＋owner（lead），
  不冒充通过。下游主会话/收口接受动作＝把 `AGENTS.md` 那行的两个锚点抄进索引说明。
- **证据是哪一份**：`quality/evidence/converge/P15/acceptance/AC-P35-003/`（`nav.txt` 与原答 `readback.md`）。
- **谁判**：未参与实现的独立子代理 `p35-nav-reader`。
- **什么条件停手**：任一锚点打不开，停 T003 改锚；`AGENTS.md` 出现字段名也停。
- 证明哪几条需求：N1；AC-P35-003。
- 真走一步：读者从 `AGENTS.md` 架构节点进判据节，抄下第一节标题。
- 回放钉 sha：两批对 `AGENTS.md`（以及保留时的 `specs/backend/README.md`）算 sha，逐文件相等。
- 下游角色：`p35-nav-reader`｜不同上下文｜接受动作＝两行锚点抄进索引说明草稿。
- 判据时点：T003 完成之后、交主会话之前。
- 现场来源：本阶段 T003 的两行指针。

### 验收 4：AC-P35-004 陌生人照判据写得出一份三行记录

- **怎么验**：`p35-stranger`（没读过本卡、没参与实现的新上下文）只拿判据节与一个真实模块路径
  （`runtime/interface/run-command.mjs`），按三行真写一次，交出 `three-lines.md`；
  由 `p35-ac4-judge` 判这份三行「可判还是敷衍」。
- **测试数据从哪来**：`specs/backend/architecture.md` 的判据节；
  `runtime/interface/run-command.mjs`；`tests/contract/clean-architecture-rules.test.mjs`；
  `acceptance/AC-P35-004/three-lines.md`。
- **怎样算通过**：三行都在，且：第 1 行逐条给五条的理由（不适用也写，证据打不开写 `unavailable`＋谁补）；
  第 2 行写「不整体重构＋只动被触碰模块」；第 3 行写「本次无新判断」或给出判断名＋落点；
  三行至少各引一条能打开的断言或命令。判者要能回答「这份三行如果写错，错在哪一行」——答不出按未通过。
  必红例（判者必须能判成失败）：三行写成「已检查 ✓」三格表、或三行缺失只有节标题、或第 1 行只写「符合」不逐条——
  三种任一出现即判「敷衍」，不得因为是新节、字面在场而放过。
  下游 `p35-ac4-judge` 接受动作＝在 `three-lines.md` 末签「可判／敷衍」与理由。
- **证据是哪一份**：`quality/evidence/converge/P15/acceptance/AC-P35-004/`（`three-lines.md`、`readback.md`）。
- **谁判**：未参与实现的独立子代理 `p35-ac4-judge`（与 `p35-stranger` 不同上下文）。
- **什么条件停手**：陌生人写不出（说明判据节不可执行）停 T001；判者说「看起来对」但指不出错在哪也停，
  回 T001 补判错形态。
- 证明哪几条需求：N1；AC-P35-004。
- 真走一步：陌生人交出首读符号、首改路径、要跑的命令与停在哪一句（抄原文）。
- 回放钉 sha：两批对 `specs/backend/architecture.md` 算 sha，相等。
- 下游角色：`p35-ac4-judge`｜不同上下文｜接受动作＝在 `three-lines.md` 末签判词。
- 判据时点：T002 完成之后（全文件定稿；可与验收 2、3 并行）。
- 现场来源：本阶段 T001 的判据节。

## 怎么验证？

- **机器面一：判据读数**。`grep -c '碰一个模块先判' specs/backend/architecture.md`（RED `0`／退 1 → GREEN ≥1／退 0）；
  `grep -c '维护性三问'` 同法；`grep -c '碰一个模块先判' AGENTS.md` 与 `grep -c '维护性三问' AGENTS.md` 各 → `1`
  （同一行两个标题，按行计数各 `1`）。
- **机器面二：证据读数**。`grep -c 'clean-architecture-sample.node-test.mjs' specs/backend/architecture.md` → `≥3`；
  `grep -c 'clean-architecture-rules.test.mjs' specs/backend/architecture.md` → `2`（没被换掉）；
  `grep -c 'ORACLE-RULES-D2' tests/contract/clean-architecture-rules.test.mjs` → `12`；
  `grep -c 'ORACLE-CAPTURE-LAYER' tests/contract/clean-architecture-sample.node-test.mjs` → `5`；
  `grep -c '^import' src/capture-settlement/domain/reuse-rule.mjs` → `0`；
  `node --test tests/contract/clean-architecture-capture-compat.test.mjs` → `pass 5 / fail 0`。
- **机器面三：格式**。`npx --no-install markdownlint-cli2` 三个文件 → `0 error(s)`，且三个文件不在 ignore 名单。
- **人读面一：判据可读**。陌生人答五问（验收 1）；答不出即改判据节。
- **人读面二：三行可写**。陌生人对一个真实模块写出三行并由独立判者判「可判／敷衍」（验收 4）。
- **不用测试面**：不重跑 6 个 `clean-architecture-*` 合同全量（只跑兼容那一个作零 import 与旧路径的抽样）；
  不补 `dependency-edges.json`；不改五条规则；不测 `skills/wh-review`（本卡不碰它）。
- **风险与回退**：
  - 风险：判据节被读成第二套规则，读者两处各看一半。影响：判过标准不一致。
    缓解：三行字段与判错形态只在判据节写一次，两处导航只留一行指针，并用「同一件事两处完整陈述」作判错形态。
  - 回退：删判据节与三问答位、删两行导航、把证据文件名改回原值、删「缺口与维护」里新增的那一行缺口，
    四件都删后复核 `shasum -a 256 specs/backend/architecture.md` 回 `e8312abb…`；
    只删前两件会留下缺口行，字节回不到基线，必须在同批一起撤。
    最小可撤单元＝一节；无不可逆步骤（不改代码、不改测试、不改历史归档）。
  - 触发条件：`AGENTS.md` 出现字段名；判据节与五条规则出现两套判法；锚点打不开。
- **证明上限**：只证明判据位与两处导航在场、可读、可执行一次；不证明每个任务真照它判，
  不证明三问答案长期正确，不证明依赖三面结论成立，不证明外部做法（Clean Architecture／ArchUnit）被对照过。

## 下一消费者拿什么继续？

- **主会话**：拿三问答位作为 `spec.md` Appendix A 的答案来源、拿本卡与 `03-converge.md` 并入索引与规格；
  动作＝把两处导航的锚点抄进索引说明，并把「依赖三面原件缺失」带进收口清单。
- **P16（诊断三问）作者**：拿本卡的「判据位写法」（节标题＋逐条理由＋判错形态＋证据清单）作参照；
  动作＝把同一写法用到规划第 2／4 步与 `wh-review` 的落点上；本卡不替它改那些文件。
- **后续碰模块的作者**：拿判据节与三问答位；动作＝在本次任务卡写三行、按第三问答案核老代码；
  残余/未闭环：依赖三面原件缺失（owner＝原架构/运行时 owner；恢复条件＝补该件或改指既有断言）。
- **未验证项**：三问答案是否够用、每个任务是否真照它判、外部做法对照；三项都不在本卡证据面内。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P35 碰模块先判` 节的 `FR-P35-001…004` 与 Appendix A（续）的 `AC-P35-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `specs/backend/architecture.md`、`AGENTS.md`、`specs/backend/README.md`
- **依赖**: none
- **写序（不当前置）**: 阶段内 T001→T002 串行（同一文件），T003 只依赖 T001、可与 T002 并行；包 16（P36）参考本卡写法。
- **消费者**: 主会话（并入 spec 与索引；也是本 Phase 的级判者，核四条 AC 原件后决定并入）、P36 作者、后续碰模块的作者与审查者
- **gate_cmd**: `bash -c "grep -c '碰一个模块先判' specs/backend/architecture.md"`（必红反例：节标题少两个字即回到 `0`／退 1）
- **oracle**: ORACLE-P35-JUDGE（判据节在场且可读；断言位置＝本卡人读协议＋`p35-ac1-judge`）、ORACLE-P35-EVIDENCE（证据指针可打开）、
  ORACLE-P35-NAV（两处导航一步点到）、ORACLE-P35-USE（陌生人写得出一份三行）；
  四者都落在本卡的人读协议（判者 `p35-ac1-judge`／`p35-ac2-judge`／`p35-ac4-judge`），断言位置＝本卡人读协议＋`p35-ac1-judge`，底层可跑断言是既有 `ORACLE-RULES-D2①`–`④`
  （`tests/contract/clean-architecture-rules.test.mjs`）、ORACLE-MOD-002
  （`tests/contract/clean-architecture-capture-compat.test.mjs`）、ORACLE-CAPTURE-LAYER
  （`tests/contract/clean-architecture-sample.node-test.mjs`）
- **evidence_path**: `planned: quality/evidence/converge/P15/acceptance/index.json`（T003 交付里建 4 行 planned；各 AC 判者验收后改 verdict）
- **STOP**: `grep` 基线不为 `0`、两节标题不在位、`AGENTS.md` 出现字段名、锚点打不开、三行写成打勾表、
  `ls quality/tests/dependency-edges.json` 被写成「已有」——任一出现即停对应任务，原始失败不删，其余安全工作继续
- **覆盖 AC**: AC-P35-001（验收 1）、AC-P35-002（验收 2）、AC-P35-003（验收 3）、AC-P35-004（验收 4）；
  编号以 spec「20 包编号对照」为准（已并入 Appendix A（续））
- **Done**: 前置＝开工就绪表 20 条有真实读数；
  完成条件＝验收 1–4 各有本次运行产生的原件与独立判词、`AGENTS.md` 一行可点、
  证据读数与缺口行在场、三个文件 `shasum -a 256` 与交付批次相等（回放排在 T002 之后）、
  `git status --short` 只出现写入集文件；未决五项如实登记，不写成已覆盖

## 派发预算

- **各次派发做什么**：T001 由 `p35-rule-author` 写；T002 由 `p35-evidence-fixer` 写；
  T003 由 `p35-nav-author` 写；验收 1、2 各派一位 `p35-ac1-judge`／`p35-ac2-judge`；
  验收 3 派 `p35-nav-reader`；验收 4 派 `p35-stranger`（只读判据节）与 `p35-ac4-judge`（判三行）。
- **哪一段与谁并行**：T001 必须先完成（T002 在同一文件接着改，T003 要指向已存在的节）；
  T002 与 T003 可并行（写集不重叠）；验收 2、3、4 可在对应任务完成后并行，验收 1 必须先做。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；
  改卡解释字不追签，只复验受影响面。

## 补充材料

- 推导与选项取舍：`quality/evidence/converge/P15/03-converge.md`。
- 三处死指针的读数与负例：`quality/evidence/converge/P15/05-readiness.txt` 末段。
- 包自身口径不一致（`:672` 与 `:690`）与 lead 的裁定：`quality/evidence/converge/P15/04-clarify.md`。
- 本卡不复制上述正文；审查与验收原件归 `quality/evidence/converge/P15/`。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P35-001**：pass（证据：`quality/evidence/converge/P15/acceptance/index.json`）
- **AC-P35-002**：pass（证据：`quality/evidence/converge/P15/acceptance/index.json`）
- **AC-P35-003**：pass（证据：`quality/evidence/converge/P15/acceptance/index.json`）
- **AC-P35-004**：pass（证据：`quality/evidence/converge/P15/acceptance/index.json`）
