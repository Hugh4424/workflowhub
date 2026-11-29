agent: p2-redesign
dispatched_at: 2026-11-28T12:35:00+08:00
designer: p2-redesign

# Phase P2 — 派发必须带原件指针

本文件写给 Phase 2 实施者、独立测试者、独立审查者与 Phase 3 接手者。
读完应能找到每条需求的意图、每条验收的六件与失败信号。
FR 是功能需求编号，AC 是验收判据编号。
RED 是改前目标断言失败，GREEN 是同一断言在改后通过。
CLI 是命令行入口，STOP 是文件末的停止与恢复标签。
本卡只写待实施增量，不记录实施、测试或审查状态。

工作树根记作 `$WT`，材料根记作 `$MAT`，任务根记作 `$TASK`。
`$WT` 是认证 worktree：`workflowhub-delivery-quality-review-20261127`。
`$MAT` 是 `$WT/specs/delivery-quality-review-20261127`。
`$TASK` 是外置任务库里的同名任务目录。
下文 `quality/` 证据路径均相对 `$TASK`。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 全局判据只在 `spec.md#Appendix A — 验收判据（唯一权威）`。
> 本卡不另建第二份验收权威。

## 哪些节必须写，哪些可以省？

本卡保留全部适用节。
最终验收专节不适用，因为 Phase 6 才是唯一末验收 Phase。

| 节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 哪些节必须写 | written | 本表 |
| 这一 Phase 交出什么 | written | 结果、边界、风险与未决 |
| 开工就绪表 | written | 机器探针与人读核对 |
| 本 Phase 服务哪些需求与意图？ | written | 包表 9 行四列，含包十的空缺格 |
| 这一 Phase 怎么验收？ | written | 八条验收各写齐六件与停手条件 |
| 为什么现在做 | written | 原问题、依据与分界 |
| 开始前读什么 | written | 真实材料与读取时机 |
| 每个文件由谁改 | written | 精确写集与唯一写主 |
| 怎么验证 | written | 目标失败、反例与恢复 |
| 下一消费者拿什么继续 | written | Phase 3 供件与残余 |
| 每张任务卡怎么写 | written | T004 八问与全部字段 |
| 派发预算 | written | 写卡、判卡与实施边界 |
| 机器字段 | written | 文件级合同 |
| 验收 Phase 才能做的检查 | not-applicable | 全任务验收归 Phase 6 |

## 这一 Phase 交出什么？

派发者交出的每条需求都带原件标题指针与一句意图。
坏指针在写派工单之前被拒，执行者拿到的是原话，不是转述。
对应原问题是派发只剩代理摘要。
对应 FR 是 FR-DISPATCH-001。

- **本 Phase 结果**：四类执行者按标题读到原话，坏指针没有派工单可发。
- **非目标**：机器不判内容对错，因为标题对、内容错仍会放行。
  不新增脚本或第二入口，因为四份规则副本正是这次要治的病。
  不做审查材料、角色轮次、总结卡、页面或历史迁移。
- **改动前**：省略 `--out` 退 2；包后 `--check` 退 2。
  包前 `--check` 被吞并写盘；截断 `#U-03` 被前缀放行并写盘。
  拼错参数在带 `--out` 时静默覆盖 brief。
  载体已含两个指针函数的校验；坏标题与坏上游已在 mkdir 前退 1，不建目录。
  旧规则仍要求行号与哈希；入口另要求 `upstream_evidence`，模板未写。
- **改动后**：同一命令先核指针再写文件，坏输入不产生 brief。
  四支技能各留一句动作，规则与命令只在模板一处。
  模板补上游证据行，测试夹具提供真实上游件。
  包固定到证据目录，四支用同一条路径。
  调研落盘路径与模块定位随「读什么」交给执行者。
- **与相邻 Phase 的边界**：Phase 1 供已确认意图与包表落点。
  本 Phase 交出可运行入口、模板新节与四支技能指针。
  Phase 3 用这些指针生成审查材料，不改本 Phase 的入口。
- **主要风险**：未提交的指针载体在实施前丢失。
  选中路径是修现有入口，代价是要先确认载体在位。
  替代路径是四支各写脚本，代价是四套规则与清单同步，因此不选。
  载体丢失时也不选替代路径；主会话交回原字节，缺件即停。
- **下一步**：独立测试者重放同一组输入，独立审查者核差异与来源。
  Phase 3 在模板与四支技能交回后接续。
- **动手前必读**：
  `quality/evidence/build-plan/phase-design/P2/research.md`。
  `spec.md#需求 4：派发怎样避免只剩代理摘要？` 与验收 4。
  `decision-log.md#包十：派发时只给摘要，信息在传话里就丢光了`。
  `phases/P1-intent-and-decision-records.md#下一消费者拿什么继续？`。
  `skills/decision-maker/scripts/dispatch.mjs` 的 `main`。
  同文件 `verifyUpstreamEvidence` 与 `upstream_evidence` 的既有判法。
  `skills/decision-maker/templates/package-context.md#原始需求翻译契约`。
- **未决事实**：包十末尾旧句仍写「指针 + 哈希 + 意图」。
  它与同节「不算哈希」冲突；同节还有一句「只给指针不给哈希」同样冲突。
  本 Phase 禁改 `decision-log.md`。
  owner 是 P6/T012 写主；恢复是保留原句作历史、由 T012 标取代。
  四支角色表仍有七行写「原文三件与六列」，其中四行归包十一。
  本 Phase 只在模板新节与四支首句接住它。
  owner＝包十一写主（四行）与主会话（三行），时点＝下一次动那几行时。

### 开工就绪表

开工前只跑本表一次，缺件由具名负责人恢复。
机器项只读，人工项未取得时不伪造通过。

首卡公开入口：

```sh
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card \
  --task-path="$TASK" --material-root="$MAT" \
  --commit="$(git rev-parse HEAD)"
```

载体探针：

```sh
git diff --stat -- skills/decision-maker/scripts/dispatch.mjs
```

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | quality/tests/P2-git.output | 机器 | 主会话 |
| `node --version` | 0 | quality/tests/P2-node.output | 机器 | 主会话 |
| 运行上方载体探针 | 含 dispatch.mjs 且增删非零 | quality/tests/P2-carrier.output | 人 | 主会话 |
| 运行首卡命令并读回 | 能复述技能指针与首改路径 | quality/tests/P2-first-card.md | 人 | 未参与写卡的读者 |
| 读关键符号并记 HEAD | 可读，提交 sha 已记 | quality/evidence/p2-carrier.md | 人 | 主会话 |

关键符号是 `main`、`normaliseRequirements`、`verifyRequirementOrigin`
与 `verifyUpstreamEvidence`。
机器探针只证明命令可执行，不证明指针规则正确。
首卡读回只证明入口可消费，不替代独立测试或审查。

载体恢复责任固定如下。
当前载体持有者是本任务主会话，即未提交改动者。
文件与接口负责人是 `decision-maker` 技能维护者。
恢复承接人是 `phase2-dev`，即主会话派发的 P2 唯一开发子代理。
依据是 `quality/evidence/decision-maker/p10/research.md` 的难点三节。
开工前，主会话须在 `quality/evidence/p2-carrier.md` 登记三方与绑定。
缺任一身份、原件引用或提交 sha，T004 保持停止。

## 本 Phase 服务哪些需求与意图？

本表逐字抄 `decision-log.md` 包十与包九的「这个包包含哪些需求」表。
左列是需求原句、右列是意图翻译；两列都不改写、不缩写、不换说法。
需求编号按包表行序，格式 `包N-行M`；来源写包锚 `decision-log.md#pN`。
包九只接第 5 行；同表其余十一行不归本 Phase，由包九的其它落点接。
包十第 2 行的意图格由 P1/T002 补写；未补写前本表照实记
「该行意图未生产，owner＝P1 写主」，与 P6 的 V4-2 同口径，
不取正文或 R-049 代补。
包10-行2 未补写前不派发：该行意图未生产，派发会只剩指针。
它的指针形状约束对所有需求生效，由 `normaliseRequirements` 与
`verifyRequirementOrigin` 执行。
补写后按普通需求派发；验收 A 核该行时以补写后的原文为准。
未补写时该行记 incomplete，owner＝P1 写主，不判 P2 缺。
P1 卡须点名 T002 写 包10-行2 这一格，否则 P2 完成后仍空。
来源列记包表锚；派发 source 指原话节，两者不是同一个指针。
来源列的 `#p10`／`#p9` 是 `<a id>` 锚；删掉锚会断意图来源。
行 2 右列是待补说明，不是意图原文；补写前按未生产记。
旧写法的「行 1–行 8」与「包九行」即本表 8 行加 `包9-行5`。
怎么算达成、什么不算达成、谁判一律移进验收节，本表不再逐行写。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包10-行1 | 每条需求要带原件标题指针，让执行者自己按标题读原件 | `decision-log.md#p10` | 你的一句话经我转述就丢了最要紧的部分；只有原件能保证执行者看到的是你的话，不是我的理解。 |
| 包10-行2 | 指针用标题，不用行号也不用哈希 | `decision-log.md#p10` | （取 P1/T002 补写后的意图；未补写记「该行意图未生产，owner＝P1 写主」） |
| 包10-行3 | 不要把这些文档的正文抄进上下文 | `decision-log.md#p10` | 抄一遍容易错（我这次抄的原文，行位就对不上），而且把上下文塞满，真正要读的东西反而挤掉了。 |
| 包10-行4 | 不算哈希、不用行号：这些文件一直在更新，写死任何一版都立刻过期 | `decision-log.md#p10` | 指针要的是「永远指得到」，不是「锁定某一版」。锁定版本就要求每次编辑后重算全部指针，白花计算还必然漏。 |
| 包10-行5 | 给不出可解析的指针就派不出去 | `decision-log.md#p10` | 规定了「应该带」但没规定「不带会怎样」，等于没规定——这次就是这么漏的。 |
| 包10-行6 | 四支单元技能都要有能跑的核验入口 | `decision-log.md#p10` | 现在只有一支有脚本，另三支的规定是纯文字；没有能跑的东西，规定只是一句话。 |
| 包10-行7 | 把核验与生成抽成共用一份，不新增第四份正文 | `decision-log.md#p10` | 四份正文各写一遍，改一处其余三处不变——这正是这次要治的病。 |
| 包10-行8 | 拦住要在派发那一刻，不是事后核「你说没说原文」 | `decision-log.md#p10` | 你已经两次点出「事后弥补没有意义」。 |
| 包9-行5 | 主会话的调研结果落盘成文件，把路径和模块定位交给执行子代理 | `decision-log.md#p9` | 执行子代理不该重做一遍调研，但也不该只吃一份摘要——给指针，它自己决定要不要更细。 |

## 这一 Phase 怎么验收？

本 Phase 首判 AC-DISPATCH-001；意图兑现由验收 A–G 的具名读者判。
每条写齐六件：怎么验、测试数据、怎样算通过、证据、谁判、什么条件停手。
证据一律是这次执行产生的原件，不拿计划路径或上一轮原件顶替。
不适用 UI 六项：本卡只改 CLI、技能正文和契约测试。
没有页面、路由、组件、样式或浏览器可见行为。

- **成本账**：验收 4 给独立测试者 30 活动分钟与 60 硬上限。
  A–G 的读回沿用同一观察，不另立预算；超时只记观察，不删判据。
- **资源账**：本机 Node、真实 Markdown 标题、现有脚本与受控临时目录。
  不需要外部服务、凭据、真实用户或网络。
- **范围账**：只证本 Phase 的派发行为与四支技能可达性。
  不证其它 Phase 的审查效果，也不证未来需求。
- **读数账**：每次记录 argv、cwd、退出码、原输出、brief 内容与旧件字节。
  读数只作观察，不设阈值；没观察的写「还没观察」与重跑人。

### 验收 4：同一上下文包可重放，坏输入派出前就失败

判据原文只读 `spec.md#Appendix A — 验收判据（唯一权威）`的验收 4。

- **怎么验**：真实命令。
  独立测试者把同一份基准上下文包复制到受控临时目录，每次只改一个输入。
  正常组覆盖：全量生成、省略 `--out`、`--check` 在包前与包后两种位置。
  省略 `--out` 的那次先单独建目录放包副本，避免写进基准包目录。
  非法组覆盖：裸摘要、错标题、截断 `#U-03`、截断 `#原话与答复`、行号指针、`--chek`、
  `--out` 缺值、`--out --chek <包>` 组合、多余位置参数、`--check` 与 `--out` 同用。
  截断前缀另跑一次全量模式，用不存在的 `--out` 观察建目录顺序。
  坏标题与坏上游是回归守卫，不建目录已成立。
  另跑一次已有旧三份的输出目录：让第二份 brief 写入抛错，确认退出非零、旧三份字节不变、没有新 brief 混入；去掉故障后同一命令重试一次成功。
- **测试数据从哪来**：真实子集加受控合成件。
  真实标题取 `decision-log.md#原话与答复索引` 的 U-025、U-028、U-029、U-031。
  包表行号只作意图对照；行 2 意图由 P1/T002 补写，未补写不派发。
  基准包由 `p2-baseline-author` 按模板样张自抄，落
  `quality/evidence/build-code/P2/baseline/package-context.json`。
  基准包的 `upstream_evidence` 取真实上游件，含 `dispatch_id` 与 `observed_at`。
  上游件不得 `cp` 旧件：`observed_at` 与 mtime 须相差小于 24 小时。
  缺件或补录件属装置失败，不计 P2 结论。
  旧三份由第一次正常生成留在受控输出目录；第二份写入故障用同进程包装 `fs.writeFileSync` 在第二份抛错，只在受控副本生效，不写真实目录。
  实现者不参与造件；判者是另一具名子代理 `p2-pointer-tester`。
  临时副本用前缀 `delivery-quality-review-20261127-p2-ac4-`，同进程建、`finally` 回收。
- **怎样算通过**：三组各自要读到具体东西。
  正常组每跑一次，stdout 是可解析 JSON，含 `ok: true` 与三个 brief 路径。
  三个 brief 都能打开，首段是 `# <包名>`。
  需求小节每条只含 `### 需求编号`、指针行、意图行，不含正文提要。
  `--check` 两种位置都只打结论，点名每条需求指针可解析。
  `--check` 前后包所在目录清单不变。
  语义类错误退出 1；参数类错误退出 2。
  stderr 点名原因：标题不存在、行号指针、未知参数 `--chek`。
  `--out --chek <包>` 组合按缺值归参数类，退出 2：`--chek` 不被吞作输出目录，目录不创建，有哨兵旧件 shasum 不变。
  无旧件时目录清单不变；有哨兵时旧件 shasum 不变。
  不存在的 `--out` 目录在坏指针后仍不存在。
  坏写入变体退出非零，`outDir` 仍只有旧三份且 shasum 不变，没有半批新件；重试同一命令后三份都换成新批，无需手工清理。
  默认 `outDir` 已存在时 `mkdirSync` 是空操作，所以必须看这条显式目录。
  退出 0 但 stdout 为空、或 brief 没生成，一律不算通过。
- **证据是哪一份**：`quality/tests/p2-pointer-dispatch-green.output` 是主证据。
  改前对照是 `quality/tests/p2-pointer-dispatch-red.output`。
  坏写入对照是 `quality/tests/p2-pointer-dispatch-partial-write.output`。
  读 CLI 段：每次的 argv、cwd、退出码、原输出、目录清单与两次 shasum。
- **谁判**：`p2-pointer-tester`，主会话在 T004 完成后指派。
  判者不得是 `phase2-dev`，也不得是造基准包的 `p2-baseline-author`。
- **什么条件停手**：正常组任一次失败，回 `phase2-dev` 修参数解析，重跑整组。
  非法组出现写 brief、哨兵字节变化或不存在的目录出现，停验收 4。
  回原写主把 `verifyUpstreamEvidence` 与需求校验都移到建目录之前。
  再重验「无旧件」「有哨兵旧件」「不存在目录」三种。
  退出码与原因不符（例如缺标题却退出 2），回写主把 `usage` 与校验分流。
  两轮同一原因失败报主会话；不放宽判据、不改测试求绿。
- **根本没做**：测试者只跑一次正常包，没跑坏输入；没有 argv、退出码与目录清单，判不通过。

### 验收 A：执行者拿到的是用户原话

- **怎么验**：真实任务。
  `p2-voice-reader` 只拿 `executor-brief.md` 开工。
  按 `source` 指针打开原件那一节，找到被标为用户原话的 U 行。
- **测试数据从哪来**：真实件。
  brief 取验收 4 正常组全量生成的那一份。
  原件节取该需求原话所在节：包十取
  `decision-log.md#原话与答复索引` 的 U-025、U-028、U-029、U-031。
  基准是该节原句加包十表该行需求；行 2 以 P1/T002 补写后的原文为准。
  基准包每条需求必填 `requirement_id: 包10-行N`，brief 标题才能对上包表行。
- **怎样算通过**：逐条核 U-025、U-028、U-029、U-031，缺一不通过。
  一，写出指针落到的节名与 U 编号；抄出的句子与该节原句逐字一致。
  该节必须把它标为用户原话，不是决策者转述。
  二，写出包十表行号（如 `包10-行1`）；把 brief 意图、该原句、该行需求并排抄出。
  三，若抄出的是决策者转述，或意图只能对上包表右列、对不上用户原句，
  判「追不到用户原话」不通过。
  行 2 未补写时记 incomplete、owner＝P1 写主，不判 P2 缺。
- **证据是哪一份**：`quality/evidence/build-code/P2/original-voice-readback.md`。
  同批附 brief 路径、该次 stdout 行与 U 行原文；署名在首行。
- **谁判**：`p2-voice-reader`，主会话在 T004 后指派，非 `phase2-dev`。
- **什么条件停手**：复述不是原句，先判读回不成立，让同一读者重读一次。
  指针只指包表、不含用户原话时，回 T004 改指针来源，不改判据求过。
  brief 意图与包表不一致，回 P1 意图写主或 T004 的 `renderRequirement`，修后重做。
  指针指到别的真实需求，回 `phase2-dev` 修 `verifyRequirementOrigin`，
  再重跑验收 4 正常组；两轮同因失败报主会话。
- **根本没做**：brief 只印一句意图，没有 source 指针；读者打不开原话节，判不通过。

### 验收 B：指针不随编辑失效

- **怎么验**：红绿测试。
  改前 `tests/contract/pointer-dispatch.test.mjs` 不存在。
  新增该文件后用同一命令跑首次 RED；修后同一命令 GREEN。
- **测试数据从哪来**：受控合成件。
  测试内用 `createTrackedTempDir` 复制原件副本，并在文件开头加一行。
  加在目标节之后无效，必须加在开头，才会推动行号。
  同一副本上的行号指针是同一轮的反例。
- **怎样算通过**：两轮输出都要读到用例名与状态。
  改前文件不存在；新增用例后首次 RED，目标用例失败，不能记「本来通过」。
  修后同一命令退出 0，B 用例显示 `√`。
  **行号指针用例也用 `test.fails()` 写成「必须被拒绝」**，正确时显示 `√`——
  不能写成会 `×` 的用例：Vitest 里 `×` 即失败，失败就非零退出，
  与「退出 0」互斥；两个条件不能同时成立。
  输出里没有任何一步要求重算 sha256 或改行号。
  另读模板与 brief 的指针与意图区：不得出现 sha256。
  HANDOFF 的引用形状按本 Phase 改成路径或标题指针；AGENTS.md 的证据规则不动。
  退出 0 但用例列表为空，不算通过。
- **证据是哪一份**：`quality/tests/p2-pointer-dispatch-red.output` 的用例段。
  修后取 `quality/tests/p2-pointer-dispatch-green.output` 的同一段。
  RED 是新增测试文件后的首次运行，不是改前代码运行；不制造假 RED。
- **谁判**：`p2-stability-tester`，非 `phase2-dev` 或 `p2-baseline-author`。
- **什么条件停手**：改后用例仍红，回 `phase2-dev` 修指针校验，重跑同一命令。
  行号负控变绿，停 B，回原写主修 `normaliseRequirements`，不得只改测试。
  需要重算哈希才能通过，停这条路径，写清设计回退并报主会话。
- **根本没做**：测试文件没新增，只贴一段「指针稳定」说明；没有命令与退出码，判不通过。

### 验收 C：上下文不被正文挤占

- **怎么验**：真实任务。
  `p2-brief-shape-reader` 只读 brief 开工：先只凭 brief 说这条需求的约束与边界，
  再打开原件补全。
- **测试数据从哪来**：真实件加两个受控件。
  brief 取验收 4 正常组全量生成那份；原件是 `decision-log.md#原话与答复索引`。
  受控件一：旧格式包 `requirements[0].raw` 填入该节一句正文，另跑一次。
  受控件二：把同一句正文整段塞进 `requirements[0].intent`，再跑一次。
- **怎样算通过**：读回件写五处，原件按 `quality/evidence/p2/pointer-receipt.md` 落盘。
  一，逐字写出该节一句正文，并说明 brief 里没有这一句。
  二，写出只读 brief 时说不出该句的事实，写清卡在哪。
  三，带 `raw` 的样例生成的 brief 里同样不出现该句。
  四，`intent` 塞正文的样例即使 exit 0，也判没兑现。
  五，打开原件后能抄出该句，并说明必须开原件才够。
  brief 里出现正文段落即判没兑现；命令不判 `intent` 内容，这一条由读者判。
- **证据是哪一份**：`quality/evidence/build-code/P2/brief-shape-readback.md`。
  同批附三次生成的 stdout 与 brief 路径；署名在首行。
- **谁判**：`p2-brief-shape-reader`，非 `phase2-dev`。
- **什么条件停手**：brief 出现正文句，回 `phase2-dev` 改 `renderRequirement`，
  重跑验收 4 后同一读者重做；带 `raw` 样例仍输出正文，停 C。
  `intent` 塞正文仍判通过，停 C，换未参与读者重做或写清该通道不关的 owner。
  读者不开原件却称 brief 够用，判回读不成立，换未参与读者重做。
- **根本没做**：brief 直接抄了原件整段正文；读者不用开原件，判不通过。

### 验收 D：坏指针在派出前被挡

- **怎么验**：真实命令。
  同一 dispatch 命令在三种目录各跑一次非法输入：没有旧件、有哨兵 brief、
  `--out` 指向一个尚不存在的目录。
- **测试数据从哪来**：受控合成件。
  基准包副本加哨兵 brief，串写 `SENTINEL-P2-<时间戳>`。
  截断样例一：`utterances.md#U-030` 基包截成 `#U-03`。
  截断样例二：`decision-log.md#原话与答复索引` 基包截成 `#原话与答复`。
  现入口靠 `headings.some(h => h.includes(wanted))` 放行这两条。
- **怎样算通过**：每跑一次都要读到四项。
  一，退出码 1；参数类错误（未知参数、缺值、多参数、开关同用）是 2。
  二，stderr 点名原因，例如「标题不存在」「行号指针」「未知参数 --chek」。
  三，无旧件时目录清单不变；有哨兵时旧件 shasum 不变。
  四，不存在的 `--out` 目录在失败后仍不存在。
  默认 `outDir` 已存在时 `mkdirSync` 是空操作，必须看这条显式目录。
  全量模式下截断前缀修后也不建目录；坏标题与坏上游是回归守卫。
  任一项不满足即不通过。
- **证据是哪一份**：`quality/tests/p2-pointer-dispatch-red.output` 与 `green.output`。
  两份都要有 argv、cwd、退出码、stderr 原句、目录清单与两次 shasum。
- **谁判**：`p2-pointer-tester`，非 `phase2-dev`。
- **什么条件停手**：出现写入或新目录，回 `phase2-dev` 把校验移到建目录之前。
  重验三种目录；退出码与原因不符，回写主修错误分流。
  两轮同因失败报主会话；不删反例、不改断言求绿。
- **根本没做**：坏指针跑了但没看目录与旧件；只报 exit 1，判不通过。

### 验收 E：四支都能真的跑到

- **怎么验**：真实任务。
  四名读者各按自己那支角色节读指针句，照句里的命令真跑一次。
  每次 `--out` 用受控临时目录，不写共享目录。
  四支是 decision-maker、phase-maker、task-maker、run-phase。
- **测试数据从哪来**：真实件。
  四支技能正文、`skills/decision-maker/templates/package-context.md` 的新节。
  基准包取 `quality/evidence/build-code/P2/baseline/package-context.json`。
  包内必须带 `upstream_evidence`，其 `dispatch_id` 与 `observed_at` 可读。
  缺 `upstream_evidence` 是装置失败，四支一起停，不算 E 的结论。
  真实标题取 `decision-log.md#原话与答复索引`；包由 `p2-baseline-author` 造。
- **怎样算通过**：四份读回各写五项，缺一即不通过。
  一，本支角色节里那句指针原文；并指出表内旧名指模板新节；
  二，照抄出的 argv；三，真实 cwd；
  四，好包退出码 0 与 stdout 的 `ok: true` 行；
  五，坏包（裸摘要）退出码非 0，读者按角色节拒绝派发并写出原因。
  任一支在模板里解析不到锚，该支判失败。
  只写「有命令」而没有两次运行输出，判不通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/skill-readback.md`，四支各一节。
  每节带读者署名、argv、两次退出码与原始输出首行。
- **谁判**：`p2-skill-reader-decision`、`p2-skill-reader-phase`、
  `p2-skill-reader-task`、`p2-skill-reader-run` 四名独立读者。
  四人都不得是 `phase2-dev` 或 `p2-baseline-author`。
- **什么条件停手**：某支读不到指针句，回 `phase2-dev` 补该角色节，重做该支。
  命令跑不起来，回写主修模板命令或脚本，四支全部重跑。
  同一支两轮失败报主会话；其它三支的结论不替它判过。
- **根本没做**：四支只写「有命令」不跑；没有两次退出码，判不通过。

### 验收 F：改一处，四支同时生效

- **怎么验**：只读结构核对加测试命令，不改任何共享文件。
  `p2-single-source-reviewer` 跑
  `npx --no-install vitest run tests/contract/pointer-dispatch.test.mjs -t 单源`，期望 exit 0。
  再读模板新节、四支角色节与测试文件里的同一组断言。
- **测试数据从哪来**：真实件加受控临时副本。
  模板与四支角色节取当前工作树；断言取
  `tests/contract/pointer-dispatch.test.mjs` 的「单源」用例。
  负控在受控临时副本上删掉模板锚，断言四支指针全部失配。
  共享文件不动，副本用 `createTrackedTempDir`，`finally` 回收。
- **怎样算通过**：命令 exit 0，且四处都要读到。
  一，四支派发前动作只含模板锚、一句动作与旧名映射，不含命令或规则副本。
  二，模板新节是唯一命令处；四支的锚都能解析到它。
  三，改动路径里没有新增的 `skills/**/*.mjs`；既有 `dispatch.mjs` 修改在写集内。
  四，删掉临时副本的模板锚后，四支指针全部失配；共享文件字节未变。
  单源由指针图证明：四支都指向同一锚，规则只在该节。
- **证据是哪一份**：`quality/evidence/build-code/P2/single-source-readback.md`。
  内含命令、退出码、四支指针原文、改动路径清单与负控输出。
- **谁判**：`p2-single-source-reviewer`。
  非 `phase2-dev`，也不得是验收 E 那四名读者。
- **什么条件停手**：命令非零或出现第二份命令或规则副本，判 F 失败。
  回 `phase2-dev` 改；`skills/**` 出现新 `.mjs`，停 F，改掉后再验。
  删锚负控仍能解析，停 F，回 `phase2-dev` 修指针或测试。
- **根本没做**：四支各写一份完整命令；只改模板不动四支，判不通过。

### 验收 G：调研指针真的到场

- **怎么验**：真实任务。
  `p2-research-reader` 从 brief 的「读什么」打开调研原件，找到模块定位，
  再写出自己要不要更细的调研。
- **测试数据从哪来**：真实件加一个负控。
  调研原件是 `quality/evidence/build-plan/phase-design/P2/research.md`。
  它的路径与两条模块定位写进基准包 `evidence` 字段。
  brief 的「读什么」逐字来自 `evidence`；模板行只指导填包，不改渲染。
  两条定位是 `main` 的写文件顺序与 `verifyRequirementOrigin` 的标题匹配结论。
  负控是合法需求、但 `evidence` 只写一句摘要不写路径的包；它会生成 brief。
- **怎样算通过**：读回件写四处，原件按 `quality/evidence/build-code/P2/research-pointer-readback.md` 落盘。
  一，brief 里的路径与原件的一级标题一致。
  二，复述原件里两条「模块路径 + 结论」，路径与原件一致。
  三，写出「更细或不更细」的决定与理由。
  四，负控那次确实生成了 brief，但读者读不到调研路径，判没兑现。
  读者被要求重做同一调研，同样判没兑现。
- **证据是哪一份**：`quality/evidence/build-code/P2/research-pointer-readback.md`。
  同批附调研原件路径、两次生成的 stdout 行与 brief 路径；署名在首行。
- **谁判**：`p2-research-reader`，非 `phase2-dev`。
- **什么条件停手**：brief 里没有路径，回包作者补 `evidence`，不判 P2 代码。
  G 是读回判据，不是派发门；机器不拦 `evidence` 摘要，owner＝主会话与包作者。
  重跑验收 4 正常组后重做。
  原件里没有可复述的「模块路径 + 结论」，回主会话补调研落盘，不降级成摘要。
  负控没有 brief 可读，先修夹具，不判 G；两轮同因失败报主会话。
- **根本没做**：brief 的读什么只有一句摘要；读者打不开调研原件，判不通过。

### 任务 1：让派发只带原件指针，坏指针派不出去

为什么做：派发者今天能用裸摘要或拼错参数生成派工单。
截断标题会被前缀放行；包前 `--check` 会写盘。
坏标题与坏上游已退 1、不建目录，作回归守卫。
执行者拿到的是转述，不是你的原话。
这条对应原问题与 FR-DISPATCH-001，以及 AC-DISPATCH-001。

交付什么：同一现有 CLI 只接受标题指针与一句意图。
坏指针在写 brief 前被拒，旧件字节不变。
四支技能沿同一命令走到核验，brief 只带指针与意图。
失败信号是任一支仍要行号或哈希、坏输入生成 brief、或只核写文件。

不做什么：不新增脚本、字段、schema、第二入口或内容判定器。
不改审查材料、角色轮次、总结卡、页面、索引与历史迁移。
不改 `dispatch-quality.test.mjs`、决策日志链检查器或四份技能包清单。

前置：P1 已确认的意图落点、真实标题、当前载体与本机 Node。
依赖是 P1；没有 P1 供件时本 Task 消费不到包表意图。

怎么做：先读 `main`、`normaliseRequirements`、`verifyRequirementOrigin`
与 `verifyUpstreamEvidence`。
首改新测试，再改入口、模板与四支角色节。
入口先改参数解析，再把 upstream 与需求校验都移到建目录与写文件之前。
模板收回规则与命令，四支只留一句指针。
brief 的原件指针指到该需求原话所在节；包十取 `#原话与答复索引` 的 U-行，不指包表。

怎么验收：跑同一 `npx --no-install vitest run` 门禁命令。
改前目标断言失败，改后同一断言通过。
意图兑现另由验收 A–G 判，退出码只作前置读数。

证据：RED/GREEN、技能读回、原话读回、单源读回与调研读回。
证据不证明所有派发者都会执行命令，也不证明未来需求。

下游（含何时停）：Phase 3 接当前入口与模板。
两个指针载体函数缺失、共享路径有并发写者或需改冻结断言时立即停。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-049、R-050 与 R-058。
  R-049 要求标题指针与一句意图，不搬正文、行号或哈希。
  R-050 要求不可解析指针在派发前失败。
  R-058 要求调研落盘并把路径与模块定位交给执行子代理。
  包十表行 1–8 与包九调研行都要兑现。
  行 2 意图由 P1/T002 补写；未补写记 incomplete，owner＝P1 写主。
  派发 source 指原话节，不指包表。
  决定是 `decision-log.md#包十：派发时只给摘要，信息在传话里就丢光了`。
  FR-DISPATCH-001 / AC-DISPATCH-001。
- **输入**: `phases/P1-intent-and-decision-records.md#下一消费者拿什么继续？`。
  P1 产出包表该需求的已确认意图，主会话开工前交回实际供件。
  当前 `decision-log.md#原话与答复索引` 的 U 行提供用户原话；包表提供意图。
  基准包由 `p2-baseline-author` 造，覆盖 U-025、U-028、U-029、U-031。
  落点 `quality/evidence/build-code/P2/baseline/package-context.json`。
  上下文包另带 `upstream_evidence`，夹具提供带 dispatch_id 与 observed_at 的真实件。
  上游件不得 `cp` 旧件；observed_at 与 mtime 须相差小于 24 小时。
  `decision-log.md#原话与答复索引` 提供原话与截断反例。
  主会话在 Node 父进程环境中提供 `$TASK` 与 `$WT` 两个既有变量。
  本任务主会话提供含两个指针函数的当前脚本。
  独立测试者在实现与修复后取得全部结果。
  Phase 3 具名消费者另取 brief、原件正文与包表意图格。
  消费者身份由主会话登记，且不得是 T004 实现者。
- **文件 / 符号**: 新增 `tests/contract/pointer-dispatch.test.mjs`。
  修改 `skills/decision-maker/scripts/dispatch.mjs`。
  修改 `skills/decision-maker/templates/package-context.md`。
  修改四支技能：`skills/decision-maker/SKILL.md`、
  `skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、
  `skills/run-phase/SKILL.md`。
  符号是 `main`、`normaliseRequirements`、`verifyRequirementOrigin`、
  `verifyUpstreamEvidence`、
  `renderRequirement`、`usage`、`HANDOFF`。
  实读来源为当前工作树。
- **动作**: 先写测试的正常、只核、非法与旧件保护场景并跑 RED。
  再在 `main` 顺序扫描 argv，使 `--out` 真可选。
  遇到 `--out` 先看下一个词：以 `--` 开头则按缺值报错，不把它当目录；否则才消费该值。
  遇 `--check` 置位。
  遇到其它 `--x` 记未知参数，剩余第一个词是包路径。
  多于一个位置参数、`--out` 缺值与 `--check` 同用分别报错。
  全量生成时先在 `outDir` 之外的暂存目录写全三份，三份都成功后才按同一批发布到 `outDir`；发布前失败不碰旧三份，发布中失败按发布前备份回滚；重试同一命令从新暂存重建。
  包路径先按 cwd 读，读不到再按 `$TASK` 解析。
  在 `normaliseRequirements` 识别行号，不让 `#L` 落入普通标题缺失。
  在 `verifyRequirementOrigin` 删除前缀匹配，只认完整标题或具名锚。
  把 `verifyUpstreamEvidence` 与需求校验都移到 mkdir 与写文件之前。
  不改 `verifyUpstreamEvidence` 的判法；模板包节补上游证据行，夹具供真实件。
  brief 的原件指针指到原话节；包十取 `#原话与答复索引` 的 U-行。
  行 2 未补写时不派发；补写后按普通需求派发。
  `--check` 校验通过后立即输出结论并返回，不建目录、不写文件。
  在 `renderRequirement` 只印需求编号、指针与意图，不印正文。
  旧包带 `raw` 时忽略；字段保留不删，摘要通道关闭。
  `--check` 输出可解析 JSON；不要求压成一行。
  同步 `usage`、需求区标题、执行者事实引用与 `HANDOFF`。
  在模板把「原文三件」换成「原件指针与一句意图」。
  新节开头用旧名接住角色表七行，避免旧叫法断链。
  模板同时改需求行、契约首句、六列原文句、样张与冷读答法。
  模板写清包落盘位置与同一条命令，并写清机器只判指得到。
  模板把调研来源行改成落盘路径与模块定位。
  四支角色节各改首句与编号第 2 条。
  四支首句写明表内旧名「原文三件与六列」指模板新节。
  四支只指向模板锚，并写「不 exit 0 不得派发」。
  正常生成后，由 Phase 3 独立消费者逐条核原话、意图格与意图。
  消费者错指真实需求或正文与意图不一致均拒收。
- **输出 / 失败**: 全量模式生成三个既有 brief，内容含真实指针与意图。
  三份先暂存后整批发布；任一份写入失败不发布本批，旧三份保持原字节；重试同一命令可重建，无需手工清理。
  省略 `--out` 时写包所在目录。
  `--check` 只输出可解析结论与内容限制，不写文件。
  参数或包读取错误退出 2，需求或指针错误退出 1。
  所有非法输入均不生成或覆盖 brief，也不新建输出目录。
  不存在的 `--out` 目录在失败后不得出现。
  缺 `upstream_evidence` 或补录件沿用既有退出 1，不算 P2 目标。
  `intent` 塞正文时命令不判内容，由验收 C 的读者判。
  结构合法但错指需求或意图不一致不是 CLI 非法输入。
  独立消费者必须拒收，该结果不能记 T004 通过。
  临时目录由同进程 `finally` 回收，原始证据与交付物不在回收范围。
- **边界 / 禁止改动**: 不改 `spec.md`、`decision-log.md`、
  `phase-outline.md`、`phases/index.md`、`runtime/interface/temp-dir.mjs`、
  `tools/cli/check-decision-log-chain.mjs`、
  `tests/contract/decision-evidence-consumption.test.mjs`、
  `tests/contract/dispatch-quality.test.mjs` 与四份 `skill-bundle.json`。
  它们分别属产品权威、索引整合、临时目录 owner、另一机器合同与包清单事实。
- **依赖**: P1
- **测试层级 / 技能**: CLI 行为与技能合同，主技能 `backend-testing`。
  真实公开 argv 覆盖 AC-DISPATCH-001。
  UI、网络服务、数据库与迁移不适用，因为没有对应交付面。
- **场景 / 夹具或服务**: 正例是完整标题、省略 `--out` 的全量生成。
  正例还包括 `<包> --check` 与 `--check <包>`，二者都只核不写。
  反例是裸摘要、错误标题、截断 `#U-03`（utterances 基包）、
  截断 `#原话与答复`（decision-log 基包）、未知参数与拼错参数。
  反例还包括 `--out` 缺值、`--out --chek <包>` 组合、额外位置参数与 `--check` 同 `--out`。
  行号独立跑冒号、`#L` 单行与 `#L` 范围。
  每个反例分别在无旧件与有哨兵旧件时运行。
  截断前缀另跑全量模式，修后观察不写 brief、不建目录。
  坏标题与坏上游已如此，作回归守卫。
  另跑 `--out` 指向不存在目录 + 截断前缀，修后目录不得出现。
  另跑 `intent` 塞正文的样例，brief 会印出该段，交验收 C 判。
  另跑 `evidence` 只写摘要的负控，brief 仍生成，交验收 G 判。
  基准包由 `p2-baseline-author` 造，含真实 `upstream_evidence`；四支读回用它。
  模板逐块读需求行、契约首句、六列原文句、样张与冷读答法。
  另跑一份开头加过一行的原件副本，作回归守卫，本来通过。
  另跑已有旧三份时的第二份写入失败，确认不出现新旧混合，重试可恢复。
  另跑标题真实但意图不相关的边界样例。
  另跑旧包 `raw` 带正文句的样例，brief 不得出现该句。
  独立消费增加错指真实需求、正文与意图不一致两个反例。
  另跑调研指针样例，brief 的读什么须含落盘路径与模块定位。
  使用 `delivery-quality-review-20261127-p2-dispatch-` 前缀。
  同一进程创建、消费并在 `finally` 调用 `dispose()`。
  capture 在创建前启动。
- **RED/GREEN 门禁命令**:`npx --no-install vitest run tests/contract/pointer-dispatch.test.mjs`
- **预期退出码**: RED nonzero; GREEN 0。
  只有具名目标业务断言失败算 RED。
  装置、导入、Node 或真实材料读取失败另记。
- **RED 目标失败**: ORACLE-POINTER-DISPATCH；断言省略 `--out` 的合法调用成功。
  断言包前后 `--check` 只核不写；包前当前会写盘。
  断言截断标题 `#U-03` 与 `#原话与答复` 被拒。
  断言 `#L` 单行与范围报「行号指针」，不是普通标题缺失。
  断言 `--out --chek <包>` 被拒、退出 2、目录不建、旧件不变。
  断言模板派发规则块不再要求行号或哈希。
  四种情况分开：坏标题退 1、目录未建；坏上游退 1、目录未建。
  截断前缀退 0、目录已建并写三份；包前 `--check` 退 0、写盘。
  前两种是回归守卫；后两种是本轮 RED。其余文字未满足。
  若执行时已满足则如实记本来通过，不回退实现造 RED。
- **GREEN 判定器**: ORACLE-POINTER-DISPATCH；同一公开入口让正常标题完成生成。
  `<包> --check` 与 `--check <包>` 均只核不写。
  输出声明只判指得到，内容以原件为准。
  拼错参数与其它具名非法输入给出具体失败并保护旧件；`--out --chek <包>` 退 2 且不建目录。
  行号写法（冒号、`#L` 单行、`#L` 范围）非零并报告「行号指针」。
  截断 `#U-03` 与 `#原话与答复` 均非零且不写 brief。
  坏标题与坏上游退 1、目录未建；这是回归守卫，不算目标 RED。
  截断前缀与包前 `--check` 修后必须非零、不写盘、不建目录。
  四支技能均能沿指针找到该命令，且不复制整条命令。
  不存在的 `--out` 目录在坏标题、坏上游或截断前缀后不出现。
  已有旧三份时第二份 brief 写入失败：不发布本批、旧三份字节不变、没有新件混入；重试同一命令可整批替换。
  模板的派发规则块只要求标题指针。
  非派发的答复规则保留；HANDOFF 的引用形状按本 Phase 改。
  独立消费者逐条证明原话、包表意图格与一句意图同属一条需求。
  错指真实需求、标题相似或正文与意图不一致分别失败。
- **证据**: 计划 RED 是 `quality/tests/p2-pointer-dispatch-red.output`。
  计划 GREEN 是 `quality/tests/p2-pointer-dispatch-green.output`。
  坏写入对照是 `quality/tests/p2-pointer-dispatch-partial-write.output`。
  技能读回是 `quality/evidence/build-code/P2/skill-readback.md`。
  原话读回是 `quality/evidence/build-code/P2/original-voice-readback.md`。
  brief 形状读回是 `quality/evidence/build-code/P2/brief-shape-readback.md`。
  单源读回是 `quality/evidence/build-code/P2/single-source-readback.md`。
  调研读回是 `quality/evidence/build-code/P2/research-pointer-readback.md`。
  真实消费是 `quality/evidence/build-code/P2/consumer-readback.md`。
  当前 unavailable — 设计阶段未新增或执行测试。
  测试变更请求为 none，只新增测试。
- **覆盖上限**: CLI 只证具名输入，技能与模板只证文本可达。
  独立消费只证本次实际包逐条语义对齐。
  不证明未来需求、主动绕过、其它阶段行为或全仓无回归。
  不证明所有派发者都会执行命令。
- **停止 / 恢复**: 两个指针载体函数缺失即停 T004。
  本任务主会话交回原载体，`decision-maker` 技能维护者判接口。
  `phase2-dev` 承接恢复复核。
  三方身份、实际子代理绑定、载体路径与提交 sha 须先写入
  `quality/evidence/p2-carrier.md`。
  缺项保持停止。
  共享文件已有写者时由主会话定先后。
  目标失败回原 P2 开发会话修并重跑同一命令。
  错指需求回派发包作者修 source。
  意图不一致回 P1 意图写主修供件。
  缺唯一稳定坐标回原件作者恢复具名锚。
  修正后由同一消费者复读，不改 CLI 或判据求绿。
  清理失败单独保留，不得替换业务失败。
  需改冻结断言时停该改动并走既有测试变更请求。
- **完成**: 前置（不作完成条件）：同一门禁命令有真实 cwd、argv、exit 与原输出。
  目标 RED 归因成立且 GREEN 可重放。
  完成条件（只写效果）：
  验收 A 的执行者能抄出 U 行原句，并指出包表行与意图。
  验收 B 的受控编辑后同一指针仍打开同一节。
  验收 C 的 brief 读不到正文关键句，intent 塞正文也判没兑现。
  验收 D 的坏输入没有派工单可发，旧件字节不变，不存在目录不出现。
  验收 E 的四支读者都能跑到同一命令。
  验收 F 的规则与命令只有一份，没有新脚本，共享文件未改。
  验收 G 的执行者能打开调研原件；负控有 brief 但无路径。
  独立审查无未处置阻塞发现。
  证据指针为上述 RED/GREEN 与各验收读回（含 Phase 3 消费读回）。
  未观察项保持 incomplete，不预填通过。

## 派发预算

本次写卡由 `p2-redesign` 一份新上下文完成调研、收敛与落卡。
主会话另派未参与写作者的判卡与首卡回读。
执行者不自审冒独立结论。

- **各次派发做什么**：执行者写 research、Phase 卡与自评。
  判卡者核目标、验法、反例与写集。
  回读者只沿卡内指针答首卡六项。
- **哪一段与谁并行**：P2 设计可与 P1/P3 设计并行。
  实施阶段的共享技能与 `dispatch.mjs` 不并行写。
  按真实交回顺序串行。
- **超过预算写理由**：本卡没有额外派发。
  确需新增时由原派发者写原因、代价与批准来源。
- **审查轮次**：按本卡与 `skills/wh-review/SKILL.md` 的当前限制执行。
  不在本 Phase 新增全仓次数上限。
- **回读不属于派发预算**：首卡回读与真实消费者读回均保留独立原件。
  不与判卡合并。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#需求 4：派发怎样避免只剩代理摘要？`
- **写入集**（推荐，不校验）: `tests/contract/pointer-dispatch.test.mjs`；
  `skills/decision-maker/scripts/dispatch.mjs`；
  `skills/decision-maker/templates/package-context.md`；
  `skills/decision-maker/SKILL.md`；`skills/phase-maker/SKILL.md`；
  `skills/task-maker/SKILL.md`；`skills/run-phase/SKILL.md`
- **依赖**: P1
- **消费者**: Phase 3 审查材料作者、四支单元派发者、P4、P5（重读当前入口后写共享技能）、Phase 6 最终验收者
- **gate_cmd**: `npx --no-install vitest run tests/contract/pointer-dispatch.test.mjs`
- **oracle**: ORACLE-POINTER-DISPATCH
- **证据路径**: planned：quality/tests/p2-pointer-dispatch-green.output
- **STOP**: 指针载体缺失、共享路径并发写或需改冻结断言时停任务 1。
  当前载体持有者为任务主会话，接口负责人为 `decision-maker` 技能维护者。
  恢复承接人为 `phase2-dev`。
  三方身份、实际绑定、载体路径与实施时提交 sha 先写入载体读回件。
  缺项保持停止。
  恢复后保留原失败并重跑同一 gate_cmd，不从零重造入口。
- **覆盖 AC**: AC-DISPATCH-001
- **Done**: 前置（不作完成条件）：gate_cmd 实际执行并保留真实 RED/GREEN。
  完成条件（只写效果）：AC-DISPATCH-001 由独立测试者按验收 4 判定。
  验收 A–G 的意图观察都有真实读回。
  四支技能指向同一命令，模板规则块不再要求行号或哈希。
  证据为 RED/GREEN 与各验收读回（含 C）；未执行语义读回记 incomplete。
