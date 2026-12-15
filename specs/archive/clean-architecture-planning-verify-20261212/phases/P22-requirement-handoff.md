# Phase P22 — 让每条需求能被下一位执行者接手

本文件写给本 Phase 的实施者、独立审查者与下一位消费者（P4 的第 2 步门、task-breakdown 使用者）；
读完要能找到本 Phase 改哪三处、依据哪四条需求、怎么验、什么算失败、哪些事没有做。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准。
> 本文件不复述标准，只说明自己的例外。
> 例外：文末「机器字段」块的标题与块内标签按原词逐字读取，不改名、不翻译。
> 验收与档位不自造：写法见 `docs/architecture/test-asset-governance-rules.md`；
> 八值档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。

本 Phase 只交「需求行与确认记录的形状」；第 2 步出口门、确认先于研究的顺序归 P4（R12）。
设计过程与推翻条件在任务证据区 `quality/evidence/converge/P2/01-converge.md`（下称「收敛件」），
本卡是它的执行面，两处不一致以本卡为准（收敛件是推导，本卡是契约）。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P2/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 2），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 哪些节必须写，哪些可以省？ | written | 本节 |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | R06–R09，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句，四槽 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 三态写集与前后写者 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–5，排在任务卡之后 |
| 怎么验证？ | written | 测试面与证明上限 |
| 下一消费者拿什么继续？ | written | 三个下游与五条未闭环 |
| 验收 Phase 才能做的检查 | not-applicable | 本任务末验 Phase 归主会话安排；P22 不是末验卡 |
| 派发预算 | written | 见文末 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 补充材料 | not-applicable | 推导与读数都在收敛件与 `readiness/`，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：每条需求有一份唯一正本，分别写着「谁在何时拿它做什么」与「量什么算失败」；
  用户看到的那一版带版本摘要，答复逐条落在需求编号上，换版即作废。
- **非目标**：不加门、不改 `steps.json`、不改 `check-stage-steps.mjs`、不覆盖现有展示件、
  不写 spec、不改 42 条需求原文。
- **与其它 Phase 的区别**：P22 定形状（字段、投影、答复记录）；P4 定位置与门
  （第 2 步展示、收逐条答复、版本绑定、拒时外部调用为零）。P22 不越 P4 的线。
- **依据**：
  - 四条需求与意图四件：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md`
    第 73–119 行（R06 73–83、R07 85–95、R08 97–107、R09 109–119）；该件 sha256 `e798aa34…e22456`（926 行）。
  - 42 条状态：`quality/evidence/requirements/consolidated-42.md` 第 294–297 行（R09 记「部分完成」）。
  - 现状三处形状：模板第 57 行五列表、task-breakdown 第 38–75 行展示规则、交接包第④类行式。
  - lead 2026-12-13 的三条答复：实答记 `incomplete`；`steps.json` 留给 P4；展示件不覆盖。

## 本 Phase 服务哪些需求与意图？

格式偏离已记：决策日志尚无「包表」，无法用 `包N-行M`；改用需求编号，由主会话并轨。
「需求表述」列不是逐字原话：逐字原句只在展示件一份，本表给一句可读表述与行锚，不复制第三份。

| 需求编号 | 需求表述（非逐字，逐字在展示件） | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R06 | 每条需求能回答「谁、什么时候、拿它做什么」 | `display.md:73-83` | 让下一位执行者凭一行判断这条今天用不用得上 | 计划作者｜需求定稿前｜打开需求索引一行｜看到三槽非空且各有触发时点｜不改需求原话 | T003 的索引三槽＋验收 1 |
| R07 | 每条需求写清量什么、在哪量、什么算失败 | `display.md:85-95` | 把验收从「字段在不在」升到「跑起来好坏可判」 | 验收人｜写运行条件时｜打开索引同一行运行条件槽｜看到一正一反两例能判｜不写「按流程做」 | T003 的运行条件槽＋验收 2 |
| R08 | 同一事实只留一份正本，别处只放指针 | `display.md:97-107` | 同一事实只留一份正本，别处只放能解析回它的 ref | 三问与运行条件取 `requirement-index.md#L43`；看到全仓只一处正文｜不复制第二份 | T001 的正本表＋验收 3 |
| R09 | 四行同版展示、逐条确认、换版失效 | `display.md:109-119` | 要的是每条被看过，不是整段被点头 | 主会话与用户｜需求定稿前｜打开展示件一条｜看到四行带 ref 与版本摘要，答复落在条上｜不拿组级答复代替 | T002 的记录形状＋T004 演示＋验收 4 |

**R09 正式收窄（2026-12-14，owner＝主会话）**：

- 逐条确认槽保留；确认来源＝2026-12-13 六项会话确认＋测试路线（`test_simulated`）；不要求用户再逐条答 42 条。
- **形状 pass、逐条实答不适用**；原「0 条实答、R09 未兑现」与 AC-P22-004 原 `incomplete` 判词保留为历史，不删不改。
- **不冒充**：六项会话确认只覆盖当次六个决定点，不等于 42 条逐条实答；`test_simulated` 只证形状；均不得写成「42 条逐条实答已取得」。
- 理由：设计/收敛已在前序完成（42 条意图四件、20 包收敛与 spec 落点、六项会话确认），逐条重复确认无新增信息；用户 2026-12-14 明确拒绝。
- 口径与限制：`test_simulated` 仅用于 E2E 测试路线证明逐条确认/版本绑定形状，不发布真实意图；用户拒绝的逐字会话原件不在仓内，按「主会话转述、owner＝主会话」记，不伪造。
- 指针：`spec.md` 的 FR-P22-004、AC-P22-004、`R09 正式收窄决定（2026-12-14）`；本卡验收 4；`quality/evidence/requirements/intent-research-trace.md` 第 9 行。

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本卡每个字段、每一段规则都能指到 R06–R09 或收敛件的已定判断（D1–D8）。
指不到的一律不设计：本卡没有「为工具好跑而加」的字段、门或脚本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删需求索引 → R06、R07 没有承载，R08 没有正本，受损。
- 删「正本归属」五行 → 读者仍能在三处读到三种说法，R08 受损。
- 删展示件的判据段 → R09 的第四行空着，用户确认的是一份不完整的投影，受损。
- 删答复行的展示 sha → 换版失效无从判定，R09 的后半句受损。
- 删三问的两槽（只留「谁」）→ R06 的「何时」「拿它做什么」没有落点，受损。

### 三、派发前先做内部调研

- **已有什么**：展示与逐条确认的形状（`task-breakdown:38-63`）；「未确认不得进调研」一句
  （同件 `:72`）；需求索引是「本任务唯一原件」的声明（`decision-log/SKILL.md:269-270`）；
  交接包第④类的逐条指针行（`make-decision/SKILL.md:292`）；合同五要素（`contract.md:15`）；
  内容确认的范围定义（`GLOSSARY.md:295`）。
- **缺什么**：需求索引缺字段（无三问、无运行条件、无确认状态）；展示缺判据段与版本摘要；
  答复没有逐条落点；第 2 步出口不读展示与答复（第 2 步 normal 与 planning 只声明 `talk/` 目录与 facts（目录被 checker 明确拒收），
  small 档多一项 `quality/evidence/breakdown/`）；checker 对 `talk_original` 只认「有答复字样」（`check-stage-steps.mjs:334`）。
- **为什么不能复用**：现有三处都不承担「唯一正本」；`talk/` 是目录，不是逐条答复。

### 四、明令禁止的形态

不新增第二套需求表、第二份答复索引、第二个进度对象；不把散文规则改写成新的检查器；
不改运行时、不改 checker、不改展示件本体；不为「完整」补一份 spec。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出 | 对应需求或收敛判断 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 模板 §2 两列与正本表 | R06、R07、R08；D1、D2 | 删掉则三问与正本无落点 | 保留 |
| decision-log SKILL 索引十槽与确认段 | R08、R09；D1、D4 | 删掉则索引形状无权威、答复无版本 | 保留 |
| task-breakdown 第 0 条判据段与答复记录 | R09；D3、D4 | 删掉则投影少一行、换版无从判 | 保留 |
| 需求索引 42 行 | R06、R07、R08；D1 | 删掉则 42 条无一处可判 | 保留 |
| 三条样例与换版演示 | R09；D4 | 删掉则换版失效只有文字没有读数 | 保留 |

反向：R06–R09 逐条对回上表，无「漏源」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：三处规则改完，加一份 42 行的需求索引；展示件仍是用户看到的那一版，
  但新增判据段与版本摘要；答复逐条落在需求编号上并绑版本。
- **正本归属（一句话）**：原话与意图四件以展示件为正本；三问与运行条件以需求索引为正本；
  决策日志 §2 表只作指针；答复记录单独一行一条。四处都用 ref 相连，不复制正文。
- **索引的十个槽（逐字，实施前先定这十个名字）**：
  `需求号｜来源｜原话ref｜意图四件ref｜谁｜何时｜拿它做什么｜运行条件｜落点｜确认`。
  需求号保留原编号：36 条 `R01`–`R36` 与 6 条 `N1`–`N6`，合计 42 行，不重编号。
  「原话ref」「意图四件ref」只写展示件行锚，不抄正文；「运行条件」是正文（量什么｜在哪量｜什么算失败）。
- **答复行的五个值**：`需求号｜展示 sha256｜答复原文或 ref｜语气｜时点`；
  唯一正本是决策日志模板 §2 的答复索引（不是索引文件）；需求索引的「确认」槽只写 ref，
  不存答复正文，不另设第二份答复索引。
- **版本摘要的计算范围**：对展示件正文**去掉题头 `- 本版展示 sha256：…` 这一行**后的字节算 sha256；
  写入题头后复算必须相等，否则该版不算同版。
- **改动前**：模板 §2 需求表五列、无正本表；SKILL 只说索引是唯一原件、不列字段；
  第 0 条展示四段、无判据段、无版本摘要；需求索引文件不存在（`decision-log-refs/` 只有 `talk/`）。
- **改动后**：模板 §2 表七列＋正本归属五行；SKILL 列索引十槽与答复五列；
  第 0 条展示加判据段与版本摘要；`requirement-index.md` 42 行。
- **与相邻 Phase 的边界**：P4 接门与顺序；P9 接交接包第④类的指针句；P8 接正文口径补丁。
- **主要风险**：42 条回填时来源不清仍硬填，会把错判据写进正本。
  回退：该行写 `unknown`＋owner，退回原需求写者；不删条目、不降标准。
- **下一步**：T004 的演示通过后交两路审查；P4 拿索引与答复形状接第 2 步门。
- **动手前必读**：本卡「开始前读什么？」八行；收敛件第 3–6 节。
- **已定事实**：`steps.json` 不在本包写集（lead 已答复）；展示件不覆盖（lead 已答复）。

### 开工就绪表

每条命令在写进本表前真跑过一次；原输出在任务根
`quality/evidence/converge/P2/readiness/`（下表简称 `readiness/`）。基线提交 `55dc65c1`。
表中命令可直接复制执行。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `sed -n '57p' /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/decision-log/templates/decision-log-template-v2.md` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `node -e "const s=require('/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/workflows/make-decision/flows/normal/steps.json').steps.find(x=>x.step_id===2);console.log(JSON.stringify(s.completion_evidence))"` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `grep -c '^#### 需求 ' /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `ls /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/decision-log-refs/` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `grep -n '身份/形状/语义/异常/状态' /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/api/contract.md` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `node tools/cli/check-stage-steps.mjs --task-path /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212 --material-root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212 --stage make-decision --step 2` | 0 | `quality/tests/2026-12-13-034-readiness-p22.json` | 人判 | 计划作者 |
| `shasum -a 256 /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md` | 0 | `quality/tests/2026-12-14-043-readiness-p22-8.output` | 机器 | 计划作者 |

前六条是实现前必须退 0 的读数；第七条是**基线读数**，它的「`talk/` 记缺」是真实现状，
如实记录、不作为任何验收或 Done 的前置。
第八条是 2026-12-15 为收口 readiness 补的只读机器探针：`shasum` 对 42 条需求展示件取摘要，
证明本卡引用的需求正本与本基线字节一致；由 build-code 开工入口（`run --action=execute`）真跑并落 receipt/output。

## 这一 Phase 给谁用，什么时候用？

`p22-runner`｜T003 交付后、P4 接第 2 步门之前｜拿 `requirement-index.md` 与模板 §2 表｜
打开一行就能说出谁在何时用它、量什么算失败、答复是哪一版｜不改需求原话。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `…/quality/evidence/converge/P2/01-converge.md` | D1–D8、方案选项与十一格卡 | 开工前 |
| `…/breakdown/clean-architecture-planning-verify-20261212-display.md:73-119` | R06–R09 的逐字原句、意图四件与来源 | T001 前 |
| `…/breakdown/clean-architecture-planning-verify-20261212-breakdown.md:442-948` | 42 条的五问与十格（三问与判据的取材） | T003 前 |
| `…/breakdown/clean-architecture-planning-verify-20261212-breakdown.md:102-137` | R06–R09 的十格（本包四条自身的问题陈述） | T001 前 |
| `skills/decision-log/templates/decision-log-template-v2.md:50-140` | 现需求表与答复索引形状 | T001 前 |
| `skills/decision-log/SKILL.md:260-280`、`:330-390` | 需求索引声明与确认步骤 | T001 前 |
| `skills/task-breakdown/SKILL.md:38-72` | 展示规则、完成信号与「未确认不得进调研」 | T002 前 |
| `workflows/make-decision/SKILL.md:289-292` | 交接包第④类的行式，判 P9 要接哪一句 | T001 后 |
| `specs/api/contract.md:15` | 契约五要素的判法位置，只引不复制 | T003 前 |

省略号前缀＝任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`；
仓库路径相对检出根。两类根不同，读时按「…」展开，不要用同一个前缀。

## 每个文件由谁改，先做什么？

- **新增**：任务根 `quality/evidence/decision-log-refs/requirement-index.md`（不是仓库文件）；
  验收原件目录 `quality/evidence/build-code/P22/acceptance/`。
- **写入集三态**：
  - `MODIFY`：`skills/decision-log/templates/decision-log-template-v2.md`、`skills/decision-log/SKILL.md`、
    `skills/task-breakdown/SKILL.md`。
  - `NEW`：上面两个任务根路径。
  - `DO NOT TOUCH`：`workflows/make-decision/flows/*/steps.json`（P4/P5/P16）、
    `tools/cli/check-stage-steps.mjs`（P4/P9/P10/P18/P19）、`workflows/make-decision/SKILL.md`（P8/P9/P16）、
    `specs/api/contract.md`（P18）、`specs/acceptance/acceptance.md`（P16/P17）、
    `GLOSSARY.md`（领域负责人）、`…/breakdown/…-display.md`（intent-display 的产物）、
    `specs/<task>/spec.md`、`specs/<task>/phases/index.md`、`specs/<task>/phases/P1-skill-prune.md`。
- **角色映射**：一个写者做 T001–T003（同一套槽名，串行）；另一位做 T004；
  五个验收判者各一人，与写者不是同一上下文，见验收节。
- **定序写主**：T001 定十槽名 → T002 按同一名字改展示与答复 → T003 按同一名字回填；
  T003 必须晚于 T001（否则 42 行按旧列名写）。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `skills/decision-log/templates/decision-log-template-v2.md` | §2 需求表加两列＋正本归属五行＋答复行五列 | T001 | 主会话写日志、T003 回填、P4 读表 | 收敛件 D1/D2/D4 |
| `skills/decision-log/SKILL.md` | 需求索引十槽；确认段加逐条、版本与失效 | T001 | 日志作者、审查者 | 同上 |
| `skills/task-breakdown/SKILL.md` | 第 0 条展示加判据段与版本摘要、答复记录五列 | T002 | 拆包执行者、主会话展示 | 收敛件 D3/D4 |
| `…/decision-log-refs/requirement-index.md` | 42 行十槽 | T003 | P4、下一执行者、验收读者 | T001 的槽名；展示件与拆包件 |
| `…/build-code/P22/acceptance/` | 五条验收原件 | 各验收判者 | 主会话收口 | 本卡验收节 |

- **与 P20 的写集冲突**：`skills/task-breakdown/SKILL.md` 与 `skills/decision-log/SKILL.md` 也在 P20 的
  剪枝清单里（拆包件 §5.11）。定序：P22 先定槽名与段落，P20 后移表；后写者开工前重读前写者当前字节。
  两包都改同一文件不构成合并理由（拆包件 §5.6）。

## 每张任务卡怎么写？

### 任务 1：把需求索引定成唯一正本，模板与 SKILL 同批改

为什么做：今天同一条需求在模板表、展示件、交接包三处各有形状，读者按最方便那份为准（R08）；
索引虽被声明为「本任务唯一原件」，却没有字段（`decision-log/SKILL.md:269-270`）。
谁在什么时候用：`p22-runner`｜写下一份决策日志或回填需求之前｜拿模板 §2 与 SKILL｜
看到需求表七列、正本归属五行、索引十槽｜不改需求原话。
交付什么：模板 §2 表两列（三问、判据 ref）＋正本归属五行（事实／唯一正本／别处怎么写）＋
答复行五列；SKILL 列十个槽名与失效条件一句。十个槽名逐字见「这一 Phase 交出什么？」。
不做什么：不加第八列；不改第 6 段意图列；不动 `spec.md` 与 `phases/`。
前置：收敛件 D1、D2、D4 定稿；lead 三条答复已记。
怎么做：先抄定十槽名与答复五列 → 再改 §2 表与正本表 → 最后在 SKILL 同一处引用槽名
（不复制槽定义）。
怎么验收：验收 3；两边都有的两个公共槽名（`三问（谁｜何时｜拿它做什么）`、`判据`）逐字一致，
其余槽名只要求索引与 SKILL 内部一致（模板是表格列，形状不同，不要求逐字）；`rg` 两条门禁见机器字段。
证据：`acceptance/AC-P22-003/`（判者产出的计数）+ 本任务改后 `rg` 读数存同目录 `columns.txt`。
下游（含何时停）：T002 与 T003 按同一槽名改；若某槽在两文件叫法不一，停在 T001 统一，不各改一半。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-06、R-07、R-08、R-09；收敛件 D1、D2、D4；spec 编号：FR-P22-003；AC-P22-003
- **输入**: 现版模板第 50–140 行；SKILL 第 260–280、330–390 行；收敛件第 3 节
- **文件 / 符号**: 文件＝`skills/decision-log/templates/decision-log-template-v2.md`、
  `skills/decision-log/SKILL.md`；无代码符号（材料类）
- **动作**: 抄定十槽名与答复五列 → 模板加两列与正本表 → SKILL 引用同一槽名
- **使用场景**: `p22-runner`｜写日志或回填前｜模板 §2（`skills/decision-log/templates/decision-log-template-v2.md`）｜看到七列与五行正本表｜不改原话
- **输出 / 失败**: 输出改后两文件；失败是两文件槽名不一致或出现第八列
- **边界 / 禁止改动**: `spec.md`、`phases/`、`GLOSSARY.md`、`steps.json`、checker
- **依赖**: 无
- **测试层级 / 技能**: 材料类；主技能 `skills/material-writing/SKILL.md`；测面＝`rg` 读数与独立读者
- **场景 / 夹具或服务**: 正常＝两文件槽名逐字一致；反向＝模板多一列（判不过）
- **RED/GREEN 门禁命令**: `bash -c "rg -q '三问（谁｜何时｜拿它做什么）' skills/decision-log/templates/decision-log-template-v2.md && rg -q '正本归属' skills/decision-log/templates/decision-log-template-v2.md"`
- **预期退出码**: RED 1（今天两串都不在）；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P22-SINGLE 的人读协议在改前必须判不过：同一判据两处正文
- **GREEN 判定器**: ORACLE-P22-SINGLE 转绿（按标识串列出全部引用点后只剩一处正文）；断言位置=人读协议＋`p22-source-reader`
- **证据**: `acceptance/AC-P22-003/`
- **覆盖上限**: 只证明形状与一处正文，不证明 42 条内容都对
- **停止 / 恢复**: 槽名统一不了时停 T001，把冲突写进卡；恢复由 T001 写者定名后同批改
- **完成**: 前置＝门禁 GREEN；完成条件＝两个公共槽名逐字一致、答复五列定义只有一处、正本表五行齐

### 任务 2：展示件补判据段与版本摘要，答复逐条绑版本

为什么做：现在展示四段里没有「判据」，用户确认的是一份不含运行条件的投影（R09 的第四行空着）；
题头也没有版本，答复无从绑字节（`task-breakdown:38-63`）。
谁在什么时候用：`p22-runner`｜下一次展示需求之前｜拿拆包技能第 0 条｜
看到每条「四行＋依赖」与版本摘要｜不改需求原话。
交付什么：第 0 条展示块按「四行→五段」映射改：现有「意图翻译」段＝意图行、「来源」段＝来源行、
「原句」段＝原话行，新增 `- **判据**：<引用索引运行条件槽，带 ref>`＝判据行，
「依赖」段保留为附加段（不属四行）。合计五段；R09 的「四行」指前四行，不指段数。
题头加 `- 本版展示 sha256：<值>`（算法见「这一 Phase 交出什么？」）；
完成信号加「每条有答复行或『未确认』且答复带 sha」；失效一句（展示摘要变即旧答作废）；
答复行五列定义与模板 T001 同批一致。
不做什么：不改四行的顺序；不把运行条件抄成第二份正文（引用＋ref）；不动展示件本体。
前置：T001 的槽名与答复五列定稿。
怎么做：先加判据段 → 再加版本摘要 → 再改完成信号 → 最后写失效与答复五列。
怎么验收：验收 4；`rg` 核判据段与版本摘要在场（见机器字段）。
证据：`acceptance/AC-P22-004/`（判者产出的版本读数）+ 改后 `rg` 读数存同目录 `markers.txt`。
下游（含何时停）：T004 用这条规则做演示；P4 用它对第 2 步出口；规则与 T001 冲突就停 T002。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-09；收敛件 D3、D4；spec 编号：FR-P22-004；AC-P22-004
- **输入**: `task-breakdown:38-72`；T001 定稿的槽名与答复五列
- **文件 / 符号**: 文件＝`skills/task-breakdown/SKILL.md`；无代码符号
- **动作**: 加判据段 → 加版本摘要 → 改完成信号 → 写失效与答复五列
- **使用场景**: `p22-runner`｜下次展示前｜第 0 条（`skills/task-breakdown/SKILL.md`）｜看到四行＋判据与版本摘要｜不改原话
- **输出 / 失败**: 输出改后正文；失败是判据抄成第二份正文或版本摘要缺失
- **边界 / 禁止改动**: 展示件本体、第 1–9 条、其它技能
- **依赖**: T001
- **测试层级 / 技能**: 材料类；主技能 `skills/material-writing/SKILL.md`；测面＝`rg` 标记与独立读者
- **场景 / 夹具或服务**: 正常＝判据段与版本摘要都在；反向＝判据抄全文（判不过）
- **RED/GREEN 门禁命令**: `bash -c "rg -q '判据：' skills/task-breakdown/SKILL.md && rg -q '本版展示 sha256' skills/task-breakdown/SKILL.md"`
- **预期退出码**: RED 1（今天两串都不在）；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P22-VERSION 的人读协议在改前必须判不过：展示无版本摘要，旧答无法判失效
- **GREEN 判定器**: ORACLE-P22-VERSION 转绿（改一字节后旧答不覆盖新稿）；断言位置=人读协议＋`p22-version-judge`
- **证据**: `acceptance/AC-P22-004/`
- **覆盖上限**: 只证明记录形状，不证明用户真答过
- **停止 / 恢复**: 与 T001 槽名冲突时停 T002 回 T001 统一；恢复由 T002 写者按定稿槽名改
- **完成**: 前置＝T001 定稿；完成条件＝判据段与版本摘要在场、完成信号含答复 sha、答复五列与模板一致

### 任务 3：回填 42 条需求索引

为什么做：索引是本包唯一正本，今天不存在（`decision-log-refs/` 只有 `talk/`）；
42 条的三问与运行条件没有一处可读（R06、R07）。
谁在什么时候用：`p22-runner`｜T001 之后、展示与门之前｜拿索引｜
打开一行读全十槽｜不改需求原话。
交付什么：`requirement-index.md` 42 行，每行十个槽（原话与意图只写展示件 ref）；
来源不清的行写 `unknown`＋owner，不猜；四问取材不足的行同样写 `unknown`＋owner。
不做什么：不改展示件；不重判 42 条完成状态；不为凑齐把「按流程做」写成运行条件；
不替需求写者改需求。
前置：T001 槽名；展示件 42 小节（原话与意图）与拆包件五问（三问与判据取材）。
怎么做：先立 42 个行头（R01–R42）→ 按编号从展示件取原话与意图行锚 →
从拆包件 `R-01.1` 至 `R-42.1` 取谁/场景/成功判据/失败反例 → 写成三问与运行条件 →
缺项写 `unknown`＋owner → 三问答不出的行按 R06 处置：退回需求写者或拆小，
写明退回谁、停在哪一步（不自行补、不留在清单里当占位）→ 复算 42 行。
怎么验收：验收 1、2、5；行数门禁见机器字段。
证据：`acceptance/AC-P22-001/`、`acceptance/AC-P22-002/`。
下游（含何时停）：P4 读索引接门；某条来源不清就停在该行写 `unknown`，不整表返工。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-06、R-07、R-08；收敛件 D1；spec 编号：FR-P22-001、FR-P22-002；AC-P22-001、AC-P22-002、AC-P22-005
- **输入**: 展示件 42 小节（`display.md:13-120`）；拆包件 `breakdown.md:442-948`（R-01.1 至 R-42.1）
- **文件 / 符号**: 文件＝`…/decision-log-refs/requirement-index.md`；无代码符号
- **动作**: 立 42 行头 → 取原话与意图锚 → 取三问 → 取运行条件 → 缺项写 unknown
- **使用场景**: `p22-runner`｜T001 后｜索引（`…/decision-log-refs/requirement-index.md`）｜看到 42 行十槽｜不改原话
- **输出 / 失败**: 输出 42 行；失败是某行缺槽却写「无」或抄旧完成状态
- **边界 / 禁止改动**: 展示件、42 条原文、需求状态表
- **依赖**: T001
- **测试层级 / 技能**: 材料类；主技能 `skills/material-writing/SKILL.md`；测面＝行数与槽数读数
- **场景 / 夹具或服务**: 正常＝42 行齐；反向＝某行运行条件写「按流程做」（判不过）
- **RED/GREEN 门禁命令**: `bash -c "test \"$(rg -c '^(R[0-9]{2}|N[0-9])｜' quality/evidence/decision-log-refs/requirement-index.md)\" -eq 42"`
- **预期退出码**: RED 1（文件不存在或行数不是 42）；GREEN 0
- **RED 目标失败**: 失败断言：ORACLE-P22-ROW 的人读协议在改前必须判不过：索引文件不存在，三问无处可读
- **GREEN 判定器**: ORACLE-P22-ROW 转绿（42 行逐行判槽，缺槽行必须显式带 owner）；断言位置=人读协议＋`p22-row-reader`
- **证据**: `acceptance/AC-P22-001/`
- **覆盖上限**: 只证明行与槽在场，不证明每条判据都对
- **停止 / 恢复**: 来源不清时该行写 `unknown`＋owner，停在 T003 不整表返工
- **完成**: 前置＝门禁 GREEN；完成条件＝42 行十槽齐，缺项均带 owner

### 任务 4：三条样例与换版失效演示

为什么做：规则只有文字时，没人能看出「换一版旧答还算不算」；要用一份最小样例给出读数（R09）。
谁在什么时候用：`p22-demo-runner`｜T002 定稿后、P4 接门前｜拿三条样例与版本摘要｜
看到改字节后旧答不再覆盖｜不改展示件。
交付什么：R06、R07、R09 三条的投影样例（四行＋判据＋依赖，带 ref）＋三条样例答复行
（标注「样例，非用户原答」）＋改一字节前后的两个文件与两个 sha 与判者读数。
不做什么：不把样例答复冒充用户原答；不覆盖现有 42 条展示件；不改索引行内容。
前置：T002 的规则；T003 的索引行（样例取其中三条）。
怎么做：写样例正文档 → 按「去版本行」算法算 sha 写入题头 → 复算核对相等 →
写三条样例答复绑 sha → 另存改一字节的正文文件 → 两个 sha 不等 → 按规则判旧答失效。
怎么验收：验收 4 的演示面；两次读数与判者结论都在原件里。
证据：`acceptance/AC-P22-004/`。
下游（含何时停）：P4 用同一规则接门；样例与真答混放时停在 T004 分开存。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-09；收敛件 D4；spec 编号：FR-P22-004；AC-P22-004
- **输入**: T002 的规则；T003 的三行索引
- **文件 / 符号**: 文件＝`acceptance/AC-P22-004/sample-before.md`、`sample-after.md`；无代码符号
- **动作**: 算 sha → 写题头复算 → 写样例答复 → 改一字节另存 → 判失效
- **使用场景**: `p22-demo-runner`｜T002 后｜样例目录（`acceptance/AC-P22-004/sample-before.md`）｜看到两次 sha 与判词｜不改展示件
- **输出 / 失败**: 输出两份样例与判词；失败是旧样例答复在改字节后仍被当有效
- **边界 / 禁止改动**: 展示件、索引行、用户答复原件
- **依赖**: T002、T003
- **测试层级 / 技能**: 人读协议＋`shasum`；主技能 `skills/wh-review/SKILL.md`；测面＝两次 sha 比对
- **场景 / 夹具或服务**: 正常＝改字节后判失效；反向＝不改字节却判失效（判不过）
- **RED/GREEN 门禁命令**: `bash -c "test \"$(shasum -a 256 quality/evidence/build-code/P22/acceptance/AC-P22-004/sample-before.md | cut -c1-64)\" != \"$(shasum -a 256 quality/evidence/build-code/P22/acceptance/AC-P22-004/sample-after.md | cut -c1-64)\""`
- **预期退出码**: RED 1（sha 相等时判不过）；GREEN 0（sha 不等时，正是改后证据）
- **RED 目标失败**: 失败断言：ORACLE-P22-VERSION 的人读协议在改前必须判不过：无样例、无版本读数
- **GREEN 判定器**: ORACLE-P22-VERSION 转绿（两个 sha 不等且旧答被判作废）；断言位置=人读协议＋`p22-version-judge`
- **证据**: `acceptance/AC-P22-004/`
- **覆盖上限**: 只证明规则可判，不证明用户会答
- **停止 / 恢复**: 样例与真实答复混放时停在 T004 分目录；恢复由 T004 写者重放样例
- **完成**: 前置＝T002、T003；完成条件＝两份样例、两次 sha 与判词齐，样例答复明确标「样例」

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：没参与写卡或写索引的人拿真实产物用一遍，结果由下游接受。
五条验收各判一面，互不替代。**R09 的 42 条实答不在这五条里冒充通过**：
验收 4 只判记录形状；2026-12-14 正式收窄后按「形状 pass、逐条实答不适用」记，
判者仍须记下当次实答条数，不得把形状通过写成 42 条逐条实答已取得。
判者角色：`p22-row-reader`、`p22-condition-judge`、`p22-source-reader`、`p22-version-judge`、
`p22-downstream-reader` 五个不同角色，写者不能兼。

### 验收 1：AC-P22-001 42 行逐行判三问

- **怎么验**：用 `rg -n '^(R[0-9]{2}|N[0-9])｜' quality/evidence/decision-log-refs/requirement-index.md` 取全部 42 行；
  `p22-row-reader` 逐行写「谁｜何时｜拿它做什么」，缺槽行标出来并核它有没有 owner。
- **测试数据从哪来**：T003 交付的 42 行索引；判者不得只看抽样，抽样只能作复核。
- **怎样算通过**：42/42 三槽非空且各有触发时点；缺槽行只有两类——带 `unknown`＋owner，或根本不该进本包。
  读数落 `quality/evidence/build-code/P22/acceptance/AC-P22-001/`。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-P22-001/`。
- **谁判**：`p22-row-reader`（未参与写索引的独立读者）。
- **什么条件停手**：任一行缺槽又无 owner 即回 T003 补该行；不删条目降标准、不改抽样面。
- **证明哪几条需求**：R06。

### 验收 2：AC-P22-002 42 行逐行判运行条件，并抽一正一反

- **怎么验**：用 `rg -n '运行条件' quality/evidence/decision-log-refs/requirement-index.md` 逐行判
  「量什么｜在哪量｜什么算失败」是否可判；`p22-condition-judge` 再抽 1 条写出一正一反，
  并抽 1 条契约类指到身份/形状/语义三样各自的**字段或词表**：读法入口
  `specs/api/contract.md#L15`，字段级正本 `src/capture-settlement/domain/reuse-rule.mjs` 的
  `CAPTURE_SETTLEMENT_CONTRACT`（五要素）；不要求「各在哪一行」。
- **测试数据从哪来**：同一份 42 行索引；契约类抽 `src/capture-settlement` 相关的一条。
- **怎样算通过**：42/42 有测点与失败信号，只写「按流程做」的行判不过；
  正例与反例都成立、换一人照写能复判。读数落 `quality/evidence/build-code/P22/acceptance/AC-P22-002/`。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-P22-002/`。
- **谁判**：`p22-condition-judge`（未参与写索引的独立判者）。
- **什么条件停手**：任一行写不出测点即回 T003 改该行；把判据改成「字段齐」按未通过记。
- **证明哪几条需求**：R07。

### 验收 3：AC-P22-003 抽 3 条事实，按标识串列出全部引用点后只剩一处正文

- **怎么验**：按 `specs/Principles/intent.md` 的 P-001 方法，为「逐字原话」「运行条件」「三问」
  各选一个标识串，用 `rg -n '<标识串>'` 在仓库与任务根列出**全部**引用点，
  `p22-source-reader` 逐点判「正文」还是「ref/引用」。
  范围＝仓库工作树（不含 `specs/archive`、`docs/archive`）＋任务根 `quality/`；
  标识串由判者在原件里先写出来，换一个人用同一串能复现同一批点。
- **测试数据从哪来**：T001 改后模板与 SKILL、T003 的索引；样例答复不参与计数。
- **怎样算通过**：每条事实只有一个正文点，其余每点都能解析到它；换说法写的第二处也算第二处正文
  （按语义判，不按字面计数）。读数落 `quality/evidence/build-code/P22/acceptance/AC-P22-003/`。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-P22-003/`。
- **谁判**：`p22-source-reader`（未参与写模板的独立读者）。
- **什么条件停手**：出现第二处正文即回 T001 或 T003 删；把「字面计数 1」当唯一证据按未通过记。
- **证明哪几条需求**：R08。

### 验收 4：AC-P22-004 答复逐条落点并绑版本（只判形状）

- **怎么验**：读 42 行确认槽（每行「答 ref」或「未确认」）；用
  `shasum -a 256 quality/evidence/build-code/P22/acceptance/AC-P22-004/sample-before.md` 与
  `shasum -a 256 quality/evidence/build-code/P22/acceptance/AC-P22-004/sample-after.md`
  取两个值；`p22-version-judge` 按 T002 规则判旧样例答复是否仍覆盖新稿，并记形状结论与当次实答条数
  （2026-12-14 正式收窄后为「形状 pass、逐条实答不适用」）。
- **测试数据从哪来**：T003 的 42 行；T004 的三条样例与两次 sha。
- **怎样算通过**：42 行各有答或「未确认」；每条答复有需求号、展示 sha、答复原文或 ref；
  一句答复只能登记一行（组级答复登记成多行判不过）；若当次真实答复为 0 条，形状照判；
  2026-12-14 正式收窄后，原件写「形状 pass、逐条实答不适用」并记当次实答条数，不再以 0 条实答判 R09 未兑现；
  原「R09 兑现＝未兑现（0 条实答）」与 `incomplete` 判词保留为历史；
  两个 sha 不等且旧答被判作废；一句答复只登记一行，组级答复登记成多行判不过；
  原件写明形状结论、当次实答条数与 2026-12-14 收窄决定。读数落
  `quality/evidence/build-code/P22/acceptance/AC-P22-004/`。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-P22-004/`。
- **谁判**：`p22-version-judge`（未参与写规则的独立判者）。
- **什么条件停手**：任一行无答也无「未确认」即回 T003；改字节后仍判旧答有效即回 T002 改规则。
- **证明哪几条需求**：R09（形状面；逐条实答按 2026-12-14 正式收窄为不适用；见未闭环一）。

### 验收 5：AC-P22-005 下一执行者只读索引能开工

- **怎么验**：`p22-downstream-reader` 只拿一行索引与模板 §2 表，回答四问：
  下一执行者拿哪条、什么时候用、量什么算失败、原件在哪；原答逐字落文件。
- **测试数据从哪来**：42 行索引中随机一行；模板 §2 表改后字节。
- **怎样算通过**：四问都答得出且指到具体路径；能说出「打开索引第几行」。读数落
  `quality/evidence/build-code/P22/acceptance/AC-P22-005/`。
- **证据是哪一份**：`quality/evidence/build-code/P22/acceptance/AC-P22-005/`。
- **谁判**：`p22-downstream-reader`（未参与写索引与写卡的独立读者）。
- **什么条件停手**：答「看需求文档」或答不出失败信号即回 T001 或 T003 补字段，不把问题推给读者。
- **证明哪几条需求**：R06、R07 的消费面。

## 怎么验证？

- **测试面一：行与槽在场**。`rg -c '^(R[0-9]{2}|N[0-9])｜'` 与逐行槽数读数；不新增测试文件，不写进 CLI。
- **测试面二：一处正文**。按标识串列出全部引用点后逐点判（见验收 3），不只看字面计数。
- **测试面三：卡面形状**。`node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P22-requirement-handoff.md`
  必须判「形状合规」；它只判本卡形状，**不是** T001–T004 的业务门禁，也不能当验收通过引用。
- **不用测试面**：三问与判据「判得对不对」、答复是否真被用户答过，都是人读判，
  按验收 1、2、4、5 的判者协议执行；不把它写成断言或关键词检查。
- **证明上限**：机器面只证明行数、槽数与一处正文；不证明 42 条内容正确，
  也不证明用户答过。后者由判者与未闭环行分别承接。

## 下一消费者拿什么继续？

- **下游一：P4 的第 2 步门**｜拿索引十槽、展示四行＋判据与版本摘要、答复五列｜
  动作＝把「展示四行、收逐条答复、绑版本、拒时外部调用为零」接成出口门；
  按未闭环二的最晚时点接完。
- **下游二：P9 的交接包第④类**｜拿本卡的槽名与正本表｜
  动作＝在第④类行式后加一句「三问与运行条件取需求索引」；不改行式的来源与意图锚。
- **下游三：P8 的正文补丁**｜拿收敛件第 3 节的已定判断｜动作＝把口径补进 make-decision 正文的改动点。
- **本包不交 FR/AC**：lead 派发明令不写 spec，十一格逐格只落到五条编号验收（见收敛件第 6 节）。
  spec 并入 P22 段时由主会话补 FR/AC 并把映射改指过去（未闭环四）。

### 未闭环（每条有 owner、最晚时点与到点处置）

1. **42 条实答：2026-12-14 正式收窄为不适用**。逐条确认槽保留；确认来源＝2026-12-13 六项会话确认＋测试路线（`test_simulated`）；
   不再向用户逐条收 42 条。原「0 条实答」与 AC-P22-004 原 `incomplete` 保留为历史，状态更新见本卡「验收状态」。
   owner＝主会话（收窄决定的会话原件）；恢复条件不再适用；若验收方不认该收窄，由主会话/用户重定口径，不在本卡自行改回。
2. **确认先于研究的顺序矛盾**。owner＝P4（R12）；最晚＝P4 卡过审前。
   到点未改则本包形状面照常有效；R09 按 2026-12-14 正式收窄记为形状 pass、逐条实答不适用。
3. **42 条正式重展未做**。随 R09 2026-12-14 正式收窄，不再要求重展 42 条并逐条收答，本条不再触发；
   若将来重新收真实答复，原恢复条件（「本版展示 sha256」须有对应正文，否则答复不得登记）复原。owner＝主会话。
4. **FR/AC 增量为空**。owner＝主会话（spec 并入 P22 段时补）；最晚＝本任务 spec 并入该段时。
   到点未补则十一格只有验收锚、没有 FR/AC 链，下游按验收编号检索。
5. **合同偏离待书面确认**。owner＝lead；最晚＝本包收口前。
   偏离依据＝lead 2026-12-13 派发与两条答复（本包不写 spec、形状面作通过面）；
   若 lead 不认这条偏离，本包按 `needs_human` 退回，不自行补 spec。
6. **承重假设：P4 第 2 步门会读这份索引**。owner＝P4；最晚＝P4 卡定稿前。
   推翻条件＝P4 的门仍只读 `decision-log.md` §2 或 `talk/`；不成立时 R06/R07 记未兑现，
   索引降为候选材料，T003 的返工点＝把十槽并回 §2 表。

## 派发预算

- **各次派发做什么**：T001–T003 由同一位写者串行（同一套槽名）；T004 由另一位样例执行者做；
  五条验收各由独立判者做（五个不同角色）。
- **哪一段与谁并行**：T003 与 T002 可并行（不同文件），但都读 T001 的槽名；
  T004 必须晚于 T002 与 T003。
- **超过预算写理由**：本卡不设次数上限；42 行回填是 R06/R07 的量，不是加派。
- **审查轮次**：本 Phase 只派一次同源审与一次异源审（对象＝收敛件＋本卡），
  按内核 R1 不重开；修复后只对该面窄复验。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P22 需求可接手` 节的 `FR-P22-001…004` 与 Appendix A（续）的 `AC-P22-001…005`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `skills/decision-log/templates/decision-log-template-v2.md`、`skills/decision-log/SKILL.md`、`skills/task-breakdown/SKILL.md`；任务根 `quality/evidence/decision-log-refs/requirement-index.md`、`quality/evidence/build-code/P22/`
- **依赖**: none
- **消费者**: P24（第 2 步门）、P29（交接包第④类）、P28（正文补丁）、task-breakdown 使用者
- **gate_cmd**: `node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P22-requirement-handoff.md`（只判本卡形状）
- **oracle**: ORACLE-P22-ROW（42 行三问）；断言位置=人读协议＋`p22-row-reader`。ORACLE-P22-SINGLE（一处正本）；断言位置=人读协议＋`p22-source-reader`。ORACLE-P22-VERSION（换版失效）；断言位置=人读协议＋`p22-version-judge`
- **evidence_path**: `planned: quality/evidence/build-code/P22/acceptance/index.json`
- **STOP**: 42 条里出现来源不清又无 owner 的行，或出现第二处正文，或改字节后旧答仍被判有效时停该条路径；找对应写者修；其余条目继续，原失败原件不删
- **覆盖 AC**: AC-P22-001、AC-P22-002、AC-P22-003、AC-P22-004、AC-P22-005
- **Done**: 前置＝前六条开工读数退 0、`check-phase-acceptance` 判形状合规、T001–T004 各自门禁 GREEN；完成条件＝五条验收各在 `acceptance/<AC-id>/` 有本次运行产生的原件与独立判词，且五条未闭环各有 owner 与最晚时点；R09 按 2026-12-14 正式收窄记形状 pass、逐条实答不适用，不得写成 42 条逐条实答已取得；只能人读的项未执行时记 `incomplete`，不记为 Done

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-P22-001**：pass（证据：`quality/evidence/build-code/P22/acceptance/AC-P22-001/verdict.md`）
- **AC-P22-002**：pass（证据：`quality/evidence/build-code/P22/acceptance/AC-P22-002/verdict.md`）
- **AC-P22-003**：pass（证据：`quality/evidence/build-code/P22/acceptance/AC-P22-003/verdict.md`）
- **AC-P22-004**：pass（2026-12-14 正式收窄后的形状面；原判 incomplete 与 0 条实答保留为历史；逐条实答不适用；本行按主会话收窄决定更新，不是新独立判词）（证据：`quality/evidence/build-code/P22/acceptance/AC-P22-004/verdict.md`；收窄决定：`spec.md`「R09 正式收窄决定（2026-12-14）」）
- **AC-P22-005**：pass（证据：`quality/evidence/build-code/P22/acceptance/AC-P22-005/verdict.md`）
