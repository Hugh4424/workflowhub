# Phase P28 — 把被压掉的十处口径补回验收与改动点

本文件写给本 Phase 的实施者、独立审查者与下一位消费者（run-phase 执行者、P16/P17 的同文件后写者）；
读完要能找到本 Phase 改哪两处、依据哪两条需求、十处怎么判、什么算失败、哪些事没有做。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准。
> 本文件不复述标准，只说明自己的例外。
> 例外：文末「机器字段」块的标题与块内标签按原词逐字读取，不改名、不翻译。

本 Phase 只把十处口径补进**可判位置**；三张表、第 8 步与包数复算的判据正文仍归各自 owner
（P1、P5、`tools/cli/check-requirements-table.mjs`），本卡不复制第二份。
收敛过程在任务证据区 `quality/evidence/converge/P8/01-converge.md`（下称「收敛件」），
十处逐条落点在 `quality/evidence/converge/P8/ten-places.md`（下称「落点表」）。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P8/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 8），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 哪些节必须写，哪些可以省？ | written | 本节 |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R24、R25，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句，四槽 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 三态写集与前后写者 |
| 每张任务卡怎么写？ | written | T001–T002 |
| 这一 Phase 怎么验收？ | written | 验收 1–4，排在任务卡之后 |
| 怎么验证？ | written | 测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 三个下游与未闭环 |
| 验收 Phase 才能做的检查 | not-applicable | 本任务末验 Phase 归主会话安排；P28 不是末验卡 |
| 派发预算 | written | 见文末 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 补充材料 | not-applicable | 推导与读数都在收敛件、落点表与 `readiness/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：验收人打开阶段正文与验收规则，对十处口径中的任一处，能当场说出「判什么、在哪判、判不过长什么样」；
  十处判据的**正文只在十项口径表一份**，验收规则只留 TEN 编号与指针；其中包数口径那处今天就能跑出一条绿和一条红。
- **非目标**：不新增检查器、gate、字段、测试文件或进度对象；不改 `steps.json`、
  `check-stage-steps.mjs`、`specs/api/contract.md`、`skills/task-breakdown/SKILL.md`、归档卡；不写 spec。
- **与其它 Phase 的区别**：P1（`P21` 卡）新建三张表出口，P5（`P25` 卡）新建第 8 步「纳入」，
  P7 铺回归网；P28 只把它们的判据**读得到地接进验收路径**，并补三处真正缺的判据句（证据目录、
  默认排除四类、两类独立验证）。P28 不重写 P1/P5 的规则。
- **依据**：
  - 两条需求与四件：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md#L293`–`#L320`。
  - 十处原句与「缺哪句」：`quality/evidence/research/2026-12-12-001-requirements-research.md#L363`–`#L379`（F10 在 `#L379`）。
  - 现状：本仓检出 `55dc65c1` 上，`三张表`／`包数`／`纳入`／`条件依赖` 在
    `workflows/make-decision/SKILL.md` 与 `specs/acceptance/acceptance.md` 的命中数为 0
    （读数 `quality/evidence/converge/P8/readiness/baseline.output`、`…/tengaps.output`）。
  - 已有判法：`tools/cli/check-requirements-table.mjs#L328`–`#L337` 复算包计数，
    真表退 0、改坏的表退 1（`…/readiness/tablecheck-good.output`、`…/tablecheck-bad.output`）。
  - 依赖包的落点：`phases/P21-capability-proof.md#L209`（第 3 步五条 `path#章节`）、
    `phases/P25-planning-step-gates.md#L346`–`#L360`（第 8 步三处同句）。

## 本 Phase 服务哪些需求与意图？

意图一栏只给一句，正文与四件在展示件同一行位置，不复制第三份；需求原句在展示件，引用不转写。

| 需求编号 | 需求原句（一句） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R24 | 三处被压成半句的判据补回对应验收或改动点，超预算要有具名处置 | `display.md#L293`–`#L304` | 让验收人读得到判据，而不是按自己那套判 | `p28-accept-reader`｜写一份验收组或改动点时｜拿 `specs/acceptance/acceptance.md` 与十项口径表｜看到三处各有判据与落点、超预算有具名处置｜不改判据内容 | T001 的十项口径表＋验收 1、2 |
| R25 | 七处口径各有具体落点，证据能按目录打开原件 | `display.md#L305`–`#L320` | 让「只读四组会漏」的那七处各有一处可读落点 | `p28-clause-reader`｜核一条证据是否可打开时｜拿落点表与验收规则｜看到七处各有判法与原件目录｜不写「加一句说明」 | T001 的五行指针＋验收 3 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡每个字段、每一句规则都能指到 R24／R25、十处 F 项（`research-001#L363`–`#L379`）或收敛件的已定判断（D1–D11）。
指不到的一律不设计：本卡没有「为工具好跑而加」的字段、门或脚本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删十项口径表 → 十处又回到「只在附录」，R24「每处有具体落点」与 R25「七处各有落点」同时受损。
- 删 F2 的复算命令 → 包数口径只剩一句原则，超预算没有判法，R24 的 E4 受损。
- 删验收规则里的五行指针 → F4 的证据目录、F5 的契约与 consumer、F9 的两类证据没有落点，R25 受损三处。
- 删交接包 ④/⑥ 两句 → 条件依赖（F10）与默认排除四类（F7）仍读不到，R25 受损两处。
- 删「P1/P5 落盘前只到卡面」的未决行 → 未落盘的路径被写成现在可跑，R24 的诚实口径受损。

### 三、派发前先做内部调研

- **已有什么**：`check-requirements-table.mjs` 的 `--packages` 复算（`#L328`–`#L337`，今天可跑）；
  `specs/api/contract.md#L15` 的五要素；交接包八类 ④/⑥ 的既有字段；P1/P5 的设计卡已给出目标落点。
- **缺什么**：十处在验收路径的命中数为 0；F4 的裸文件名规则、F7 的四类默认排除、F9 的两类证据区分
  在任何现行文件里都没有一句可判的话；F2 的复算命令没有写在验收人能读到的地方。
- **为什么不能复用**：验收人不读 `tools/cli` 与别的包的设计卡；既有 acceptance 28 行只有通用口径，
  没有这十处的任何一处名字。故必须新增落点，但不能新增第二套判据正文（规则正文仍回原处）。

### 四、明令禁止的形态

不新增第二套需求表、第二份验收索引、第二个进度对象；不把十处改写成新的检查器；
不改运行时、checker、合同页、拆包技能与归档卡；不为「看起来完整」补一份 spec；
不把「十处都出现」当功能通过。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出 | 对应需求或收敛判断 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| make-decision 的十项口径表（10 行） | R24、R25；D1 | 删掉则十处回到附录，两条需求的核心诉求落空 | 保留 |
| 交接包 ④ 的条件依赖一句 | R25 F10；D11 | 删掉则条件依赖只在附录，验收人读「前置」时以为无关 | 保留 |
| 交接包 ⑥ 的默认排除四类 | R25 F7；D8 | 删掉则报告里的数字与私事仍可能被当成本项目要求 | 保留 |
| acceptance 新节五行指针（F4/F5/F6/F8/F9） | R25；D5、D6、D7、D9、D10 | 删掉则三处缺判据继续缺、两处用错继续混 | 保留 |
| 三条负例与复跑原件 | R24 F2/E4；D3 | 删掉则包数口径只有命令没有「坏例必红」的证据 | 保留 |

反向：R24、R25 逐条对回上表，无「漏源」；F1–F10 十项逐条对回十行表，无「漏项」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：阶段正文多一张十行口径表（唯一正本，十处判据正文只在这里一份），验收规则多五行指针，
  交接包两个槽各多一句；三条负例与包数复算的绿/红原件各可打开。
- **改动前**：`workflows/make-decision/SKILL.md` 891 行里没有 `三张表`／`包数`／`纳入`／`条件依赖`；
  `specs/acceptance/acceptance.md` 28 行里同样 0 命中；F2 的复算只在 `tools/cli` 里。
- **改动后**：新增两节与两句；十处各有「判据／落点／判法」；包数口径好表退 0、坏表退 1 并点名。
- **与相邻 Phase 的边界**：P1（F1）、P5（F3）先落盘，本卡只引用其落点；P7 定回归，本卡只写「待替换」；
  P16/P17 是 `make-decision` 与 `acceptance` 的同文件后写者，本卡不碰它们的节。
- **主要风险**：表与 P1/P5 的规则各写一份，变成第二套口径。
  回退：表只留判据一句＋指针，规则正文回原处；旧原件不删。
- **下一步**：T002 的负例跑完后交两路审查；run-phase 按本卡实施；P16/P17 按写序接手。
- **动手前必读**：本卡「开始前读什么？」八行；落点表；收敛件第 0、3、4 节。
- **已定事实**：`steps.json` 与 `check-stage-steps.mjs` 不在本包写集；`specs/api/contract.md` 只引不写；
  归档卡只读（收敛件 D5–D11 与 `03-clarify.md`）。

### 开工就绪表

每条命令在写进本表前真跑过一次；原输出在 `quality/evidence/converge/P8/readiness/`，基线提交 `55dc65c1`。
**字节前提**：跑包数两条命令时 `tools/cli/check-requirements-table.mjs` 在工作区有旁人未提交的改动（`git status` 显示 M 标记，+7/−4），
所以那两条读数对应的是**当时工作区字节**，不是 `55dc65c1` 的字节；复跑前先读当前 diff，读数变了按当前字节重记（owner＝主会话）。
（下文路径均相对仓库根或任务根；任务证据根＝`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212`。）

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-046-readiness-p28.json` | 人判 | 计划作者 |
| `node tools/cli/check-requirements-table.mjs /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md --ids-file /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P8/readiness/requirements-ids.txt --task-root /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212 --packages P1=5,P2=4,P3=2,P4=4,P5=4,P6=3,P7=1,P8=2,P9=3,P10=2,P11=1,P12=1,P13=3,P14=1,P15=1,P16=1,P17=2,P18=1,P19=1` | 0 | `quality/tests/2026-12-13-046-readiness-p28.json` | 人判 | 计划作者 |
| `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P28-ten-clause-closeout.md` | 0 | `quality/tests/2026-12-13-046-readiness-p28.json` | 人判 | 计划作者 |
| `rg -n -e 三张表 -e 包数 -e 纳入 -e 条件依赖 workflows/make-decision/SKILL.md specs/acceptance/acceptance.md` | 1 | `quality/tests/2026-12-13-046-readiness-p28.json` | 人判 | 计划作者 |
| `node tools/cli/check-requirements-table.mjs /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P8/readiness/negative-two-counts.md --ids-file /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/converge/P8/readiness/requirements-ids.txt --task-root /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212 --packages P1=5,P2=4,P3=2,P4=4,P5=4,P6=3,P7=1,P8=2,P9=3,P10=2,P11=1,P12=1,P13=3,P14=1,P15=1,P16=1,P17=2,P18=1,P19=1` | 1 | `quality/tests/2026-12-13-046-readiness-p28.json` | 人判 | 计划作者 |
| `shasum -a 256 specs/acceptance/acceptance.md` | 0 | `quality/tests/2026-12-14-049-readiness-p28-6.output` | 机器 | 计划作者 |

最后一条是 2026-12-15 为收口 readiness 补的只读机器探针：`shasum` 对验收规则正文取摘要，
证明本卡判据所落的 `specs/acceptance/acceptance.md` 当前字节；由 build-code 开工入口（`run --action=execute`）真跑并落 receipt/output。

## 这一 Phase 给谁用，什么时候用？

`p28-accept-reader`｜写或核一份验收组之前｜拿 `specs/acceptance/acceptance.md` 与 `workflows/make-decision/SKILL.md` 的十项口径表｜
对任一处说出判据、落点与判不过长什么样｜不改判据正文。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/converge/P8/01-converge.md` | D1–D11、方案取舍与十一格卡 | 开工前 |
| `quality/evidence/converge/P8/ten-places.md` | 十处原句、分类、落点与判法（本卡的实施蓝本） | T001 前 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md#L293`–`#L320` | R24／R25 的四件与原句 | T001 前 |
| `quality/evidence/research/2026-12-12-001-requirements-research.md#L363`–`#L379` | F1–F10 的「缺哪句」与建议 | T001 前 |
| `workflows/make-decision/SKILL.md#requirements-discovery-gate` | 交接包八类 ④/⑥ 的现有字段 | T001 前 |
| `specs/acceptance/acceptance.md` | 验收域现有五节与缺口段（新节插在「缺口与维护」前） | T001 前 |
| `tools/cli/check-requirements-table.mjs#L328`–`#L337` | 包计数复算的现有实现（只读） | T002 前 |
| `specs/clean-architecture-planning-verify-20261212/phases/P21-capability-proof.md#L209`、`specs/clean-architecture-planning-verify-20261212/phases/P25-planning-step-gates.md#L346`–`#L360` | F1／F3 的落点与「P1/P5 落盘前只到卡面」的依据 | T001 前 |

## 每个文件由谁改，先做什么？

- **新增**：任务证据区 `quality/evidence/build-code/P28/acceptance/`（四条验收原件）、
  `quality/evidence/build-code/P28/negative/`（四份材料与复跑输出）。仓库内无新增文件。
- **写入集三态**：
  - `MODIFY`：`workflows/make-decision/SKILL.md`、`specs/acceptance/acceptance.md`。
  - `NEW`：`quality/evidence/build-code/P28/acceptance/`、`quality/evidence/build-code/P28/negative/`。
  - `DO NOT TOUCH`：`workflows/make-decision/flows/planning/steps.json`（P1/P4/P5/P16）、
    `tools/cli/check-stage-steps.mjs`（P4/P9/P10/P18/P19）、`tools/cli/check-requirements-table.mjs`（只读复用）、
    `specs/api/contract.md`（P18）、`skills/task-breakdown/SKILL.md`（P2/P9）、
    `specs/<task>/spec.md`、`specs/<task>/phases/index.md`、`specs/<task>/step-consumer-design.md`（主会话）、
    `specs/clean-architecture-planning-verify-20261212/phases/P21-*`、`specs/clean-architecture-planning-verify-20261212/phases/P25-*`、
    `quality/evidence/breakdown/…-display.md`、`quality/evidence/breakdown/…-breakdown.md`（只读输入）。
- **角色映射**：`p28-runner`＝T001–T002 写者；四个验收判者 `p28-clause-reader`、`p28-pkgcount-judge`、
  `p28-accept-reader`、`p28-source-reader` 是四个不同角色，与写者不同上下文。
- **定序写主**：同一时刻只有一个持笔者。T001 定「十项口径表」的行与锚 → T002 按同一行做负例；
  T002 必须晚于 T001（否则负例没有对象）。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `workflows/make-decision/SKILL.md` | 在 `## 六类派发口径（四单元唯一一份）` **之前**插入 `<a id="ten-clauses"></a>## 规划验收的十项口径（唯一正本）` 十行表；交接包 ④ 加 `条件依赖见 TEN-10` 一句、⑥ 加 `默认排除四类见 TEN-07` 一句 | T001 | 验收人、P16（同文件后写者）、run-phase | 落点表 |
| `specs/acceptance/acceptance.md` | 在 `## 缺口与维护` **之前**新增 `## 验收路径上的十项口径` 五行指针（`F4 → TEN-04`、`F5 → TEN-05`、`F6 → TEN-06`、`F8 → TEN-08`、`F9 → TEN-09`），不复制判据正文 | T001 | 验收人、P17（同文件后写者）、独立测试 | 落点表、`specs/api/contract.md#L15` |
| `quality/evidence/build-code/P28/negative/` | 四份材料：缺一张表的调研报告、包数两种说法的逐需求表、映射冲突负例、超预算一负一正；各带复跑输出 | T002 | 判者、下一消费者 | T001 的表 |
| `quality/evidence/build-code/P28/acceptance/` | 四条验收原件与判词 | 各验收判者 | 主会话收口 | 本卡验收节 |

**共享路径写序**：`workflows/make-decision/SKILL.md` 由 P16 与本包共写；`specs/acceptance/acceptance.md`
由 P16／P17 与本包共写；**交接包 ④/⑥ 两个槽位另有 P9 在写**（P9 的 R26 会改这两类的字段）。
规则是「先到先写、后写者开工前重读当前字节、只在各自新节/槽位插入、不改对方句子」（内核 R2）。
两边都未落盘时，本包先写自己的新节并把「读到的是 55dc65c1 的字节」记进原件；
P9／P16／P17 落盘后本包只需复跑验收 3 的 `git diff --name-only` 与 ④/⑥ 两条指针，不重开审查。

## 每张任务卡怎么写？

### 任务 1：写十项口径表，并把五行指针与两个槽位指针同批落到可读位置

为什么做：十处口径今天在验收人读的两个文件里 0 命中；F2 的判法在 `tools/cli` 里，验收人不会去那里找。
为什么这条能解决：验收人做判断时只会翻这两处；把判据与落点放进这两处、别处只留指针，他就不必去第三方文件找，也不会各判各的。
谁在什么时候用：`p28-accept-reader`｜写或核一份验收组之前｜拿 acceptance 与 make-decision 表｜
看到十处各有判据与落点｜不改判据正文。
交付什么：`workflows/make-decision/SKILL.md` 一张 10 行表（列：口径｜分类｜判据｜落点｜判法｜owner）；
**TEN-01…TEN-10 与 F1…F10 一一对应（TEN-0n＝Fn）；「分类」只取三值：缺判据／读不到／用错；
判者是 `p28-clause-reader` 与 `p28-pkgcount-judge`，写者不兼**；
交接包 ④ 一句 `条件依赖见 TEN-10`、⑥ 一句 `默认排除四类见 TEN-07`；`specs/acceptance/acceptance.md`
新节**五行指针**（`F4 → TEN-04`、`F5 → TEN-05`、`F6 → TEN-06`、`F8 → TEN-08`、`F9 → TEN-09`），
**不复制判据正文**（判据只在表里一份）。
不做什么：不重写 F1／F3 的三表与第 8 步规则；不改 steps.json、checker、contract、task-breakdown；
不新增检查器、gate、测试文件；不碰 P16/P17/P9 的节与槽位内容。
前置：落点表定稿；P1/P5 卡已读（落点只在卡面时照实标）。
怎么做：先定表头与十个 ID（TEN-01…TEN-10） → 按落点表逐行填判据/落点/判法 →
再写 acceptance 五行指针（只写 TEN 编号，不复制表的行） → 最后在交接包 ④/⑥ 各加一个 TEN 指针。
怎么验收：验收 1、验收 3；表十行可打开，acceptance 五行指针与两个槽位指针都能回到 TEN 行。
证据：`quality/evidence/build-code/P28/acceptance/AC-P28-001/`、`…/AC-P28-003/`。
下游（含何时停）：T002 按表做负例；P16/P17 按写序接手；若某行落点在 P1/P5 落盘前打不开，停在该行写
「P1/P5 落盘前只到卡面」，不整表返工。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-24、R-25；十处 F 项（`research-001#L363`–`#L379`）；收敛件 D1–D11；spec 编号：FR-P28-001；AC-P28-001、AC-P28-002
- **输入**：落点表；展示件 R24／R25 段；`make-decision` 交接包 ④/⑥ 现字节；`acceptance.md` 现字节
- **文件 / 符号**： 具体路径＝`specs/acceptance/acceptance.md`、`workflows/make-decision/SKILL.md`；符号＝`#ten-clauses`（新节锚）、`#requirements-discovery-gate`（④/⑥）、acceptance 新节标题
- **动作**：定十行 → 填判据/落点/判法 → 写 acceptance 五行指针 → 交接包 ④/⑥ 各一个 TEN 指针
- **使用场景**：`p28-accept-reader`｜写或核验收组前｜`specs/acceptance/acceptance.md`｜看到十处各有判据与落点｜不改判据正文
- **输出 / 失败**：输出改后两文件；失败是某行只有说明、落点打不开、acceptance 复制判据正文、或把 P1/P5 未落盘写成可跑
- **边界 / 禁止改动**：`steps.json`、`check-stage-steps.mjs`、`check-requirements-table.mjs`、`specs/api/contract.md`、`skills/task-breakdown/SKILL.md`、`spec.md`、`phases/index.md`、P21/P25 卡、归档卡
- **依赖**：无（包 1（Phase P21）／包 5（Phase P25）落盘只影响两行的判法可跑性）
- **测试层级 / 技能**：材料类；主技能 `skills/material-writing/SKILL.md`；测面＝`check-phase-acceptance` 形状＋`p28-clause-reader` 人判
- **场景 / 夹具或服务**：正常＝十行齐且落点可打开；反向＝只在附录写「三张表」（判不过）
- **RED/GREEN 门禁命令**：`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P28-ten-clause-closeout.md`（**只作开工前的形状校验**）；目标面的 RED/GREEN 由 `p28-clause-reader` 在改前、改后各跑一次同一份读者规程，记录「打不开或缺判法的 TEN 编号」
- **预期退出码**： RED 1（目标面：读者规程回报 10 个缺失编号；形状校验本身为 0 且本卡已合规）；GREEN 0（0 个缺失）
- **RED 目标失败**： 失败断言：ORACLE-P28-TEN 在改前必须判不过：读者按落点表逐行打开 `workflows/make-decision/SKILL.md` 与 `specs/acceptance/acceptance.md`，十行**全部**打不开（`readiness/tengaps.output`：四关键词命中 0）
- **GREEN 判定器**： ORACLE-P28-TEN 转绿（十行**逐行**打开、各记原件位置与判法，缺失 0；断言位置＝本卡人读协议＋`p28-clause-reader`
- **证据**：`quality/evidence/build-code/P28/acceptance/AC-P28-001/`
- **覆盖上限**：只证明十处接线在场与落点可打开，不证明判据内容对
- **停止 / 恢复**：某行落点打不开时停该行、写「P1/P5 落盘前只到卡面」，其余九行继续
- **完成**：前置＝落点表定稿；完成条件＝十行齐、acceptance 五行指针在、交接包 ④/⑥ 各一个 TEN 指针在、T002 的负例有对象

### 任务 2：四份材料与包数复算，让「没做到」会红

为什么做：纯文本补丁最容易只加说明不进判据（拆包件 §5.7 的 P8 风险）；要用三份坏例证明每处真的会红。
谁在什么时候用：`p28-pkgcount-judge` 与两个读者｜T001 之后、验收前｜拿四份材料与复跑命令｜
看到该红的红了、该点名处点了名｜不改判据。
交付什么：四份材料与复跑输出——① 缺一张表的调研报告：`check-stage-steps` 的缺件夹具步退非零（P1 的断言面，
P1 未落盘时用 P21 卡 T001 的夹具命令，记 `incomplete` 与 owner）；② 包数两种说法的逐需求表：
`check-requirements-table` 退 1 并点名包计数（已有 `readiness/tablecheck-bad.output`，本任务复跑）；
③ 映射冲突负例：计数不变、包名或包→需求映射有两种说法，由读者判红；
④ 超预算一负一正：缺三项处置判红，三项处置齐（超了／按哪条／谁批）判过。
不做什么：不新写检查器；不把负例做成第二套测试框架；不改坏例原件（只复制到 `negative/`）。
前置：T001 的表与判法；P1 的夹具命令（未落盘时照实记）。
怎么做：复制四份输入到 `negative/` → 各注入一处坏（或一正） → 跑真有命令的那两条 → 人判后三条 →
把三次读数与判词写回表行的「判法」列。
怎么验收：验收 2；两条机器命令一绿一红，映射冲突与超预算一负一正各有读者判词与点名。
证据：`quality/evidence/build-code/P28/negative/`、`…/acceptance/AC-P28-002/`。
下游（含何时停）：T001 的表按本任务回填判法；某条负例不红即停该条，把「判法没接上」写进表，
不回退成「再加一句说明」。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-24（F2、E4）；收敛件 D3；spec 编号：FR-P28-001、FR-P28-002；AC-P28-003、AC-P28-004
- **输入**：T001 的表；`readiness/negative-two-counts.md`；P21 卡 T001 的夹具命令
- **文件 / 符号**：文件＝`quality/evidence/build-code/P28/negative/`；符号＝`--packages`、`包计数`、`超预算三项`
- **动作**：复制输入 → 各注入一处坏/正 → 跑两条真命令 → 人判后三条 → 回填判法列
- **使用场景**：`p28-pkgcount-judge`｜T001 后、验收前｜`quality/evidence/build-code/P28/negative/`｜看到红命令点名与读者判词｜不改判据
- **输出 / 失败**：输出四份材料与输出；失败是坏例仍绿、或没有点名缺哪一项、或正例被判红
- **边界 / 禁止改动**：真表、真 ids 清单、`check-requirements-table.mjs`、`check-stage-steps.mjs`
- **依赖**：T001
- **测试层级 / 技能**：材料类＋现成检查器；主技能 `skills/backend-testing/SKILL.md` 的测试层级段；测面＝两条真命令＋一条人判
- **场景 / 夹具或服务**：正常＝坏例退非零并点名；反向＝把坏例改成好例仍红（判法过严，回 T001）
- **RED/GREEN 门禁命令**：`node tools/cli/check-requirements-table.mjs` 对 `negative-two-counts.md` 跑包计数（负例）与对真表跑（正例）
- **预期退出码**： RED 1（负例）；GREEN 0（正例）
- **RED 目标失败**： 失败断言：ORACLE-P28-PKGCOUNT 在改前必须判不过：坏表退 0（今天坏表已退 1，故本条的 RED 是「表里还没写这条判法」，改后判法可回读）
- **GREEN 判定器**： ORACLE-P28-PKGCOUNT 转绿（坏表退 1 并点名、好表退 0、两条原件在；断言位置＝本卡人读协议＋`p28-pkgcount-judge`
- **证据**：`quality/evidence/build-code/P28/acceptance/AC-P28-002/`
- **覆盖上限**：只证明包数与超预算会红，不证明十处内容都对
- **停止 / 恢复**：P1 未落盘时第①条记 `incomplete` 与 owner＝P1，不拿别的夹具冒
- **完成**：前置＝T001；完成条件＝四份材料各可打开、两条真命令读数与后三条判词齐、判法列已回填

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：没参与写卡的人拿真实产物用一遍，结果由下一位消费者接受。
四条验收各判一面，互不替代；机器面只证接线与复算，不证内容对。

### 验收 1：AC-P28-001 十处各有可判落点，读者按表能打开

- **验证类型**：只读卡回放（文档产物，不是最小链）；回执由读者逐行写。
- **怎么验**：`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P28-ten-clause-closeout.md`
  先核卡形状；再由 `p28-clause-reader` 只读十项口径表，**逐行**按落点打开原件并写出判法（十行都要留读数，不只抽样）；
  另做一次**种缺陷**回放：拿一份真实卡（`phases/P22-requirement-handoff.md`），把其中一条证据的目录改成裸文件名，
  读者按 TEN-04 必须判红，判绿即本验收不过。
- **测试数据从哪来**：T001 改后的 `workflows/make-decision/SKILL.md` 与 `specs/acceptance/acceptance.md`；
  落点表 `quality/evidence/converge/P8/ten-places.md`；P1/P5 卡（落点未落盘时作依据）。
- **怎样算通过**：10/10 行各有判据、落点、判法，且**逐行**打开过并留「原件位置／失败条件／判词」；
  TEN-01／TEN-03 必须分成两条状态记录：**卡面就绪**（P1/P5 未落盘时可判）与**生效验收**（依赖落盘后复跑，未到记 `incomplete`＋owner）；
  读数落 `quality/evidence/build-code/P28/acceptance/AC-P28-001/`。
- **证据是哪一份**：`quality/evidence/build-code/P28/acceptance/AC-P28-001/`（`readback.md` 与形状读数）。
- **谁判**：`p28-clause-reader`（未参与写表的独立读者）。
- **什么条件停手**：某行打不开或只有说明，即回 T001 补该行；**某行未抽中却写着空泛判法**也算红，不得只靠行数与非空字段过关；
  把「表里有这一行」当判法，按未通过记。
- **根本没做**：只在 appendix 位置写「三张表」而不在验收路径，或十行里有一行只写「见某文件／读者判断」——判不通过，
  因为逐行读回时那一行指不到位置。
- **判据时点**：T001 完成后、T002 之前判；不晚于 T002 的负例回填。
- **证明哪几条需求**：R24、R25。

### 验收 2：AC-P28-002 包数口径与超预算能红也能绿

- **验证类型**：机器复算＋只读判词（不是最小链）。
- **怎么验**：`node tools/cli/check-requirements-table.mjs` 分别跑真表（`--packages` 声明）与
  `negative-two-counts.md`；`p28-pkgcount-judge` 再读**三份**材料：映射冲突负例（计数不变、包名或包→需求映射有两种说法）、
  超预算负例（缺三项处置）、超预算正例（三项处置齐）。
- **测试数据从哪来**：`quality/evidence/converge/P8/readiness/requirements-ids.txt`（42 条，来自需求原件）；
  真表 `quality/evidence/breakdown/…-breakdown.md`；三份材料在 `quality/evidence/build-code/P28/negative/`。
- **怎样算通过**：真表退 0 且 `结果：PASS`；坏表退 1 且点名 `包计数 P7=2，期望 1`；
  映射冲突负例被读者判红（计数相同也不算过）；超预算负例判红并写出缺哪三项；超预算正例判过；四次原件与退出码齐。
- **证据是哪一份**：`quality/evidence/build-code/P28/acceptance/AC-P28-002/`（`pkgcount.txt`、`budget.md`）。
- **谁判**：`p28-pkgcount-judge`（未参与写表的独立判者）。
- **什么条件停手**：好表红→查 ids 与包数声明；坏表绿→停该路径并把「检查器没在判」写进表；不改真表求绿。
- **根本没做**：只在表里写命令不跑，或只跑计数不看映射冲突——判不通过，因为没有退出码与第二种说法的判词。
- **判据时点**：T002 完成后、本 Phase 收口前。
- **证明哪几条需求**：R24（F2、E4）。

### 验收 3：AC-P28-003 五行指针与两个槽位读得到，写集不越界

- **验证类型**：只读卡回放（不是最小链）。
- **怎么验**：`git diff --name-only 55dc65c1 -- workflows/make-decision/SKILL.md specs/acceptance/acceptance.md`
  实核只改了声明写集（`tools/cli/check-requirements-table.mjs` 的旁人改动**不算本包**，不得因它判越界）；`p28-accept-reader` 只读
  `specs/acceptance/acceptance.md` 新节与 `workflows/make-decision/SKILL.md` 的 ④/⑥ 两个槽位，
  **逐条**回答五问＋两槽：证据落点要不要目录（TEN-04）、契约三样与 consumer 在哪（TEN-05）、
  两个词怎么分（TEN-06）、链名怎么写（TEN-08）、两类验证怎么分（TEN-09），以及 ④ 条件依赖、⑥ 默认排除四类各在哪。
- **测试数据从哪来**：T001 改后的两文件；基线 `55dc65c1` 的 `git diff`；`specs/api/contract.md#L15`。
- **怎样算通过**：上述限定 diff 只有两文件；五问＋两槽逐条答得出，且每条能沿 TEN 指针回到唯一表行；
  契约三样指到 `#L15`；越界、或 acceptance 复制了判据正文，即不过。
- **证据是哪一份**：`quality/evidence/build-code/P28/acceptance/AC-P28-003/`（`diff.txt`、`readback.md`）。
- **谁判**：`p28-accept-reader`（未参与写验收节的独立读者）。
- **什么条件停手**：**本包自己**越界改动即停并复原**本包改的那一段**（不整文件 checkout，不冲掉旁人的未提交改动）；
  读者答不出即回 T001 补指针，不把关键词出现当通过。
- **根本没做**：只把「目录」「契约」「最小链」三个词写进去，或只核了五问里的三条——判不通过，因为读者指不到具体位置。
- **判据时点**：T001 完成后、收口前。
- **证明哪几条需求**：R25（F4、F5、F9）。

### 验收 4：AC-P28-004 两条需求对回十行，无漏源，未决有 owner

- **验证类型**：只读卡回放（不是最小链）。
- **怎么验**：`p28-source-reader` 拿 R24／R25 原句与十处 F 项，逐条对回十行表与两个槽位，标出每行对应的需求编号；
  再核**六项**未决（P1/P5 落盘、P7 卡、acceptance 与 ④/⑥ 写序、F5 consumer 由 P18 定、第 8 步第三处由主会话写、DQ4 问句位由 P16 落）各有 owner 与恢复条件。
- **测试数据从哪来**：`quality/evidence/breakdown/…-display.md#L293`–`#L320`；`quality/evidence/research/…-001#L363`–`#L379`；
  落点表；本卡「下一消费者」未闭环段。
- **怎样算通过**：十行各有需求编号，F1–F10 十项无漏；四项未决 owner 与恢复条件齐；读者能复述四问。
  读数与判词落 `quality/evidence/build-code/P28/acceptance/AC-P28-004/`。
- **证据是哪一份**：`quality/evidence/build-code/P28/acceptance/AC-P28-004/`（`coverage.md`、`readback.md`）。
- **谁判**：`p28-source-reader`（未参与写卡与写表的独立读者）。
- **什么条件停手**：对不上即补行或写「不承接＋理由」；把「每行都写 R24/R25」当覆盖，按未通过记。
- **根本没做**：只给十行编号、不指 F 项与需求——判不通过，因为反查链断了。
- **判据时点**：收口前、索引行之前。
- **证明哪几条需求**：R24、R25。

## 怎么验证？

- **测试面一：卡形状**。`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P28-ten-clause-closeout.md`
  必须 `形状合规`；它只判六件在场与指针可解析，不代表功能通过，不能当验收通过引用。
- **测试面二：十行接线**。落点表十行各有一处可打开落点与一条判法；`p28-clause-reader` **逐行**读回（十行都留读数）。
  机器只核「行数＝10、每行六列中判据/落点/判法三列非空、落点可打开」，不核内容对错。
- **哪些行没有机器红**：TEN-01/03/04/05/06/07/08/09/10 只有人判（判者协议）；
  唯一机器红在 TEN-02 的包计数，且它只证计数、不证包名与映射（后两者由 `p28-pkgcount-judge` 判）。
- **测试面三：F2 复算**。真表退 0、坏表退 1 并点名；两条原件在 `readiness/` 与 `negative/`。
- **不用测试面**：九处的内容判断（链名、证据类型、consumer 是否具名）是人读判，按验收 1、3、4 的判者协议执行；
  不写成断言，避免造出假字段。
- **证明上限**：机器面只证形状、接线与一条复算；不证明十处判据在真实任务里一定判得对，
  也不证明 P1/P5 的落点落盘后仍成立。后者由复跑与 owner 承接。

## 下一消费者拿什么继续？

- **下游一：run-phase 执行者**｜拿本卡、落点表与 `readiness/`｜按 T001、T002 实施，
  四条验收各交原件与判词；P1/P5 未落盘的两行照「只到卡面」写，不冒充可跑。
- **下游二：P16（make-decision 同文件后写者）**｜拿 `#ten-clauses` 锚与写序｜
  在其诊断问句位落笔前重读本包当前字节，不复制十项口径表的行。
- **下游三：P17（acceptance 同文件后写者）**｜拿 `## 验收路径上的十项口径` 新节锚｜
  整链口径落笔前重读，不改本包五行指针。
- **下游四：P9（交接包 ④/⑥ 槽位共写者）**｜拿 ④/⑥ 两个 TEN 指针与写序｜
  改这两类字段前重读本包当前字节，保留指针句、不另写判据正文。
- **未闭环一**：TEN-01／TEN-03 的判法在 P1／P5 落盘前只到卡面。owner＝P1／P5 执行者，
  恢复条件＝其 Phase 落盘后本包复跑 `check-stage-steps` 与 `grep '纳入'`。
- **未闭环二**：TEN-02 的回归行待 P7 卡定稿后替换。owner＝P7，恢复条件＝P7 卡落盘。
- **未闭环三**：`specs/acceptance/acceptance.md` 与 `make-decision` ④/⑥ 的写序由主会话排（P9／P16／P17）。owner＝主会话，
  恢复条件＝这些包落盘后本包复跑验收 3 的限定 `git diff --name-only`。
- **未闭环四**：F5 的 consumer 是否具名由 P18 的合同页最终定。owner＝P18，
  恢复条件＝合同页定稿后复核 TEN-05 的落点与「具名」判法。
- **未闭环五**：第 8 步第三处 `specs/<task>/step-consumer-design.md` 的同一句由主会话按 P25 T005 写。
  owner＝主会话，恢复条件＝其落盘后复跑验收 3 的 ④/⑥ 两条指针。
- **未闭环六**：DQ4 的正式问句位由 P16 落，本包只在 acceptance 写链名规则与指针。
  owner＝P16，恢复条件＝P16 落 DQ4 后复核 TEN-08 的链名指针。

## 派发预算

- **各次派发做什么**：T001 与 T002 由同一位写者串行（同一张表先定行、再做负例）；
  四条验收各由独立判者做（四个不同角色），写者不兼判。
- **哪一段与谁并行**：T002 的两条机器命令与第③条人判可并行（不同判者）；
  T002 必须晚于 T001。与 P16／P17 的写序由主会话排，本包不并行抢同一文件。
- **超过预算写理由**：本卡不设次数上限；十行是 R24／R25 的存量，不是加派。
- **审查轮次**：本 Phase 只派一次同源审与一次异源审（对象＝收敛件＋落点表＋本卡），
  按内核 R1 不重开；修复后只对该面窄复验。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P28 十处口径收口` 节的 `FR-P28-001…002` 与 Appendix A（续）的 `AC-P28-001…004`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**: `workflows/make-decision/SKILL.md`、`specs/acceptance/acceptance.md`；任务证据区 `quality/evidence/build-code/P28/`
- **依赖**: P21（包 1）、P24（包 4，第 4 步排序与 F2 的承接面）、P25（包 5）、P27（包 7）（拆包 §5.8 组 5）
- **写序（不当前置）**: 共写同一文件或槽位的包 9（P29）、包 16（P36）、包 17（P37）不当前置：按 `phases/index.md`「热文件 → 写序」总表落盘并重读前写者字节。
- **消费者**: run-phase、P36（同文件后写者）、P37（acceptance 后写者）、P29（④/⑥ 共写者）、独立验收读者
- **gate_cmd**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P28-ten-clause-closeout.md`
- **oracle**: ORACLE-P28-TEN（十行各有判据/落点/判法）；ORACLE-P28-PKGCOUNT（坏表退 1、好表退 0 并点名）；ORACLE-P28-ACCEPT（acceptance 五行指针可回表、两个槽位指针在、写集不越界；断言位置＝本卡人读协议＋四个判者角色（`p28-clause-reader`／`p28-pkgcount-judge`／`p28-accept-reader`／`p28-source-reader`）
- **evidence_path**: planned: quality/evidence/build-code/P28/acceptance/index.json
- **STOP**: 某行落点打不开、坏例不红、或写集越界时停该条路径，回对应任务补；P1/P5 未落盘时该行记「只到卡面」＋owner，不冒充可跑；其余九处继续，原失败原件不删
- **覆盖 AC**: AC-P28-001、AC-P28-002、AC-P28-003、AC-P28-004
- **Done**: 前置＝开工就绪表五条命令退 0（负例那条按预期退 1）、`check-phase-acceptance` 判形状合规；
  完成条件＝四条验收各在 `quality/evidence/build-code/P28/acceptance/<AC-id>/` 有本次运行产生的原件与独立判词，
  未闭环**六项**各有 owner 与恢复条件；只能人读的项未执行时记 `incomplete`，不记为 Done

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P28-001**：pass（证据：`quality/evidence/build-code/P28/acceptance/AC-P28-001/verdict.md`）
- **AC-P28-002**：pass（证据：`quality/evidence/build-code/P28/acceptance/AC-P28-002/verdict.md`；T002① 补充面 2026-12-15 按同一 AC 的重跑判词：`quality/evidence/build-code/P28/acceptance/AC-P28-002/verdict-t002-1-replay.md`，负例 exit 1 点名 `planning-history-faults.md#历史故障账`，正例 exit 0；不扩大 AC 原文）
- **AC-P28-003**：pass（证据：`quality/evidence/build-code/P28/acceptance/AC-P28-003/verdict.md`）
- **AC-P28-004**：pass（证据：`quality/evidence/build-code/P28/acceptance/AC-P28-004/verdict.md`）
