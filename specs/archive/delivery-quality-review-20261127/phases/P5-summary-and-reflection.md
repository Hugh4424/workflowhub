agent: p5-designer
dispatched_at: 2026-11-28T12:40:00+08:00
designer: p5-redesign
revision: 5（整份重写：按包十三、包十四包表逐行重设，旧卡作废）

# Phase P5 — 单元总结卡与复盘沉淀

本文件写给 Phase 5 唯一写主、独立审查者、独立测试者与后续验收者。
读完要能回答四件事：兑现包表哪几行、七节卡正文在哪、谁判读哪份原件、怎么判兑现。
本卡只写待实施增量，不写实施、测试或审查完成状态。
RED 是改前目标断言失败，GREEN 是同一断言在改后通过。
FR 是功能需求编号，AC 是验收判据编号。
R9 是内核将新增的单元总结卡条款，当前正文只有 R1 至 R8。
包表指 `decision-log.md` 里包十三、包十四各一张「这个包包含哪些需求」表。
判重键指认出「同一类问题」的那一对事实：那一步＋现象。
inline 判定器指直接写在本卡内、用 Node 执行的只读断言命令。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」。
> 文件末机器字段按模板原词保留，不为行宽改名。
> 全局判据只在 `spec.md#Appendix A — 验收判据（唯一权威）`。

## 哪些节必须写，哪些可以省？

本卡保留实施与独立验收所需正文，删掉只有末验 Phase 才用的专节。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 两类用户结果、相邻边界与风险 |
| 本 Phase 服务哪些需求与意图？ | written | 两张包表十三行，逐行抄原文与意图 |
| 这一 Phase 怎么验收？ | written | 两条验收各写六件，含双盲样件与判者 |
| 为什么现在做，依据是什么？ | written | 原话、规格、包表行与写作标准 |
| 开始前读什么？ | written | P1/P4 供件、技能、模板与测试 |
| 每个文件由谁改，先做什么？ | written | 精确写集、串行与后写者 |
| 怎么验证？ | written | 两条 inline 判定器、覆盖上限与回滚 |
| 下一消费者拿什么继续？ | written | 两项效果、残余与恢复条件 |
| 每张任务卡怎么写？ | written | T009 与 T010 完整卡 |
| 派发预算 | written | 一次开发、一次审查、一次测试 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同 |
| 验收 Phase 才能做的检查 | not-applicable | 唯一末验收归 Phase 6，本节删除 |

## 这一 Phase 交出什么？

四支单元技能都写「本单元完成即发七节卡」并指同一处标准。
本次真跑过的单元完成时，用户在聊天里读到卡；没跑的类型不要求补。
复盘作者能回指已写原则，读取入口写进原则文件，下一轮真读到不在本任务验。
本 Phase 承接包十三、包十四，分别对应 FR-SUMMARY-001 与 FR-REFLECT-001。

- **本 Phase 结果**：规则落在四支技能，本次真跑过的单元都在聊天发了卡；
  复发记录按同一判重键回指标题，读取位置写进原则文件。
- **非目标**：不新增发送回执、判重检查器、原则索引、指标、步骤或公共命令。
  现有聊天、复盘记录与原则文件能承接这三件结果，新机器控制面没有获批消费者。
- **改动前**：四支技能各写一套总结，卡落在任务目录；复盘五问不问是否再踩已写原则。
- **改动后**：R9 唯一定义七节卡，四支只留同一指针；复盘多一处必答，沉淀只进原则文件。
- **与相邻 Phase 的边界**：P1 建原则文件与拆包前读取入口，P4 交内核当前字节与步骤首句。
  本 Phase 交七节卡标准、复盘回指与两处真实效果判读，P6 再终验。
- **主要风险**：把文件存在或命令成功当成用户收到卡、当成复发已判重。
  选中路径是真实回传、聊天与记录由独立读者判，命令只作前置读数。
  替代路径是加机器回执与判重器，代价是新增未获批的公共消费者，本 Phase 不选。
- **下一步**：P6 读本 Phase 的真实效果与缺口，补必要未闭环案例。
- **动手前必读**：本卡「开始前读什么？」按读序列出的原件。
- **未决事实**：本次实际跑了哪几类单元，要到执行完才确定。
  没跑的类型不补发、不记缺口，按「规则已落，下次执行时生效」登记。

为什么这条能解决：旧失败分别在两个出口，单元完成时没人交卡、复盘不问原则。
本卡把交卡与发送写进四支收尾的同一指针，把原则核对写进既有复盘记录。
对应原问题与 FR 是总结形状分散、发送缺席和原则反复重犯。
残余是人读追责挡不住故意绕过，且真实供件未取得时不能冒通过。

### 首个公开入口、首读符号与首改路径是什么？

Phase 的首个公开入口是下面这条只读卡片投影：

```sh
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card \
  --task-path=<任务根> --material-root=<材料根> --commit=<真实 HEAD>
```

首读符号是 `cardSkillRef`，随后读 `declaredSkillRef` 与 `skillFileFor`。
它们证明公开卡仍读 `skills/phase-maker/SKILL.md#八步`，不退回阶段默认。
该入口只证计划方法可读取，不执行 Markdown，也不证本 Phase 实施完成。

T009 再读内核 R4、R6 与 P4 交回的当前字节。
首个生产改动是 `skills/unit-kernel/SKILL.md` 的 R9 行，改前必须先取得目标 RED。
T010 首读复盘技能的五问模板行与 P4 交回后的现字节。
其首改路径是 P1 交回的 `specs/Principles/README.md`。

### 开工就绪表

开发只在上游供件交回、共享写主明确且目标判定器可执行后开工。
机器项只读，人工项未取得时不伪造通过。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | quality/tests/p5-readiness-git.output | 机器 | Phase 5 写主 |
| `node --version` | 0 | quality/tests/p5-readiness-node.output | 机器 | Phase 5 写主 |
| 人工读取 P4 交回的内核、四支技能与三个根步骤表当前字节 | P4 交回后读到内核版本行与步骤首句；未交回记未取得 | quality/evidence/p5/upstream-readback.md | 人 | 主会话 |
| 人工读取 P1 交回的原则文件与拆包前读取入口 | 原则标题、条目形状与读取位置可回读；未交回记未取得 | quality/evidence/p5/upstream-readback.md | 人 | 主会话 |
| 首卡公开入口：跑上方命令并读回卡片 | 0 | quality/tests/p5-first-card-readback.md | 人 | 计划负责人指定的独立读者 |

步骤首句按 P4 交回原件读，本卡不预设它写了什么。
缺 P1 原则文件只停 T010；缺 P4 内核与步骤首句会停 T009 首改。

## 本 Phase 服务哪些需求与意图？

本 Phase 承接包十三七行与包十四六行，共十三行。
十三行全部承接，没有不承接行。
需求原句与意图翻译逐字抄 `decision-log.md#p13` 与 `#p14` 的包表。
编号按包表行序；判法与判者写在「这一 Phase 怎么验收？」，本节不重复。
意图正本只在决策日志包条目表，本卡不复制第三份。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包13-1 | 单元总结卡做成四支技能共用的标准，只在内核写一份 | `decision-log.md#p13` | 四支技能各发明一套，谁也说不清哪套对。你读的时候还要先学四种格式。 |
| 包13-2 | 七节固定：问题、原文、意图翻译、方案、审查与修复、验收、说人话 | `decision-log.md#p13` | 你要的是固定形状，读过一次下次就知道去哪找。每次换格式等于每次重新学。 |
| 包13-3 | 每句都有主语和宾语，不打开原件也看得懂 | `decision-log.md#p13` | 我上一版为了省字数把主语也删了，读起来像电报。省的是推导过程，不是句子成分。 |
| 包13-4 | 方案和验收只写要点，细节留在方案卡原件 | `decision-log.md#p13` | 你要判断的是「这事做得对不对」，不是「他是怎么做的」。细节给多了反而看不清。 |
| 包13-5 | 审查与修复用表格 | `decision-log.md#p13` | 只有这一件是天生对照关系：抓到什么、改成什么。表格最省地方。 |
| 包13-6 | 四支单元技能只留一句指针，不各写一份 | `decision-log.md#p13` | 四份正文各写一遍，改一处其余三处不变——这是这一轮反复出现的病。 |
| 包13-7 | 每个单元执行完，主会话就在聊天里出卡 | `decision-log.md#p13` | 卡写得再好，落在任务目录里你等于没收到。这一轮三张卡你一张都没看到。 |
| 包14-1 | 每个包收敛完成后当场做一次复盘 | `decision-log.md#p14` | 攒到阶段末就变成写总结，写总结会挑好看的写。当场做，还记着疼。 |
| 包14-2 | 复盘回答一个具体问题：这个包有没有踩到一条已经说过的原则 | `decision-log.md#p14` | 不是问「学到什么」，那会得到空话。要问「有没有又踩了同一个坑」。 |
| 包14-3 | 沉淀成产品原则，写进一个下次做设计会被读到的地方 | `decision-log.md#p14` | 这一轮我认了错，但那条教训没地方攒。下一轮换个人，又从头踩一遍。 |
| 包14-4 | 同一类问题第二次出现，复盘必须指到上一次那条原则 | `decision-log.md#p14` | 不指到，就当新问题处理。当新问题处理，就还会犯第三次。 |
| 包14-5 | 沉淀的不是「要小心」这类话，是能判真假的一句 | `decision-log.md#p14` | 「不要加指标」能判——看到新加的可核对字段就能抓。「要重视质量」不能判，写了等于没写。 |
| 包14-6 | 让下一轮做设计的人真的读到它 | `decision-log.md#p14` | 写在只有复盘的人才看的地方，等于没沉淀。要写在翻译意图那一步会读到的位置。 |

## 这一 Phase 怎么验收？

两条验收都用真实单元与真实记录，由未参与实现的独立读者判。
必证两件事：真实卡片真的发到聊天；第二次踩坑真的指回上次原则。
命令退出码只作前置读数，不替代这两件事。
判据原文只读 Appendix A 的 AC-SUMMARY-001 与 AC-REFLECT-001。
非 UI 不适用：写集只有方法、Markdown、技能登记与生成清单。
写集没有页面、路由、组件、样式或浏览器可见行为。

### 验收一：规则落在四支技能，真跑过的单元都在聊天发卡

本条判两件，不判「四类各有一份记录」。
一件是规则已落：四支单元技能都写「本单元完成即发七节卡」并指同一处标准。
一件是真跑过的类型：本次实际执行的单元，完成时都发了卡，有平台记录或用户引用。
没跑的类型不要求补，写「该类单元本任务未执行，规则已落，下次执行时生效」。

- **怎么验**：先跑 `node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-review-20261127/phases/P5-summary-and-reflection.md`，先逐支读四支技能的收尾节，再按类型打开本次真跑过的回传与聊天。
  按七节逐节读卡，再把卡与回传原文、平台记录三方对照。
  另拿一份受控坏卡作负控，要求读者逐句指出读不懂处。
- **测试数据从哪来**：仓内真实件为主。
  `p5-dispatcher` 提供本次真跑过的类型回传，与对应平台侧聊天记录。
  聊天只认平台会话原始记录或用户本人引用原话；主会话自写转述不作证据。
  本次没跑的类型不取样、不补造，按上面那句登记即可。
  首发样本是 T009 自身完成时贴的那张卡，算本次真跑的一条；没有它就不算跑过。
  受控合成件一份：造件人 `p5-badcase-writer` 把下方坏卡逐字写进
  `quality/evidence/p5/summary/controlled/bad-card.md`，约五分钟。
  造件人不改写坏卡，也不参与判读。
- **怎样算通过**：读回按 `quality/evidence/p5/acceptance/independent-test.md` 落盘；先判两件，再对真跑过的类型逐类读下面七件事。
  两件之一不成立即不过；七件事缺一件，该类不过，别的类型不受影响。
  本次一类单元都没真跑、一条真实卡都没有时，这条判 incomplete，不判 pass。
  行一：四支技能、四个入口与 card-human 模板里没有第二份七节定义。
  行二：真跑类型的卡标题逐字是问题、原文、意图翻译、方案、审查与修复、验收、说人话。
  行三：每节标题下第一句就是答案，读者不打开别的原件也能复述这一节在说什么。
  另逐句核主语与宾语：出现无主语或无宾语的句子，这一节不合格。
  行四：方案与验收两节只留要点，并各指一份原件路径。
  行五：审查与修复是一张「抓到什么／改成什么」两列对照表。
  行六：四支收尾各一句指针，句里含交卡、原样贴、没贴算未完成三件。
  行七：聊天里的卡与回传原文逐字相同，且卡出现在平台记录里。
  只对本次真跑过的单元判这条；没跑的单元不发卡，也不算没过。
  坏卡必须被判不合格，并指出至少三处读不懂，例如黑话、内部编号、空话。
  上一单元的聊天送达只在原单元收尾核对，不扩成下一单元开工门：缺卡由该单元主会话补发，原单元维持未完成档位，不判过。只有下一单元确实消费该交付时，才把它写成具名依赖；否则不因上一单元缺卡停开工。
  拿十一格核对卡顶聊天卡、只发摘要或路径、只判文件存在，都算没过。
- **根本没做**：一个单元都没跑、一张卡都没发、聊天里没有卡。
  这种情形判 incomplete，不判 pass；规则虽落但没有一次真实执行作证。
- **证据是哪一份**：`quality/evidence/p5/summary/row-by-row.md` 逐类逐项写复述与结论。
  聊天原件只收平台截图或用户本人引用，存同目录 `chat-2026-11-28.png`。
  主会话自写的副本不作行七证据；拿不到原始记录就记 incomplete，不补造。
  坏卡与读者判词在 `quality/evidence/p5/summary/controlled/bad-card.md`。
  两份都要本次真实执行产生，缺任一份按没做记。
- **谁判**：`p5-card-reader`，由本 Phase 独立审查者或 P6 终验者指定。
  发送卡的主会话不得指定判者，只交原件，不评结论。
  它未参与 R9、四支指针与模板写作，也不是本条实现者。
  它只读四支规则、真跑类型回传、平台记录、坏卡与本条判据，不读实现者自述。
  判定时刻在 T009 实现、独立审查与修复完成之后。
  结论写进 `row-by-row.md`，并按 AC-SUMMARY-001 记档。
- **什么条件停手**：缺节或四支复制正文 → 回 `p5-dev` 修 T009，改后重验七行。
  卡只在文件、聊天是摘要或换词 → 回该单元主会话补发，原单元维持未完成档位，同一份卡不重判。
  本次没跑的类型 → 写「该类单元本任务未执行，规则已落，下次执行时生效」，
  不记 incomplete、不当缺口、不补造记录或卡。
  坏卡未落盘 → 停这条验收，不拿演示卡顶。
  缺平台记录、或只有主会话自写副本 → 行七记 incomplete，不判过。
  同一原因两次判不过 → 停手报主会话，换读者或改交付，不重跑到过。

### 那张受控坏卡逐字写什么？

造件人照抄下面这段，不补正文，落
`quality/evidence/p5/summary/controlled/bad-card.md`。

> 问题：按 R9 归口，T009 落 AC-SUMMARY-001。
> 原文：见 U-010 的 L0 口径。
> 意图翻译：对齐 P4 形状与 R6 十一格。
> 方案：沿用 D2/M3 的 M 系改法。
> 审查与修复：见 M5 收口。
> 验收：AC-SUMMARY-001 绿。
> 说人话：按上面闭环。

### 三份盲样各写什么？

造件人按下面三行各写一份，都放 `quality/evidence/p5/reflection/controlled/`，
再在 `manifest.md` 写造件人、造件时刻、三份配对与哪份是正例。

> case-a（正例）：同一对事实，另答一问写「回指上次那条」，晋升行不另立。
> case-b（坏件一）：另答一问写「没踩到」，晋升行另立一条新原则，不回指。
> case-c（坏件二）：回指标题逐字取自原则文件，但不是上次那条。

三份都按 `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录` 的模板逐字写，
只改判重结论；五问、另答一问、三句与头三行都齐，格式与真实记录一致。

### 验收二：复盘回指旧原则；下一轮真读到不在本任务验

- **怎么验**：盲判样件按 `quality/evidence/p5/acceptance/` 落盘；真实任务加受控三份盲样。
  先让判读者盲判三份样件，判完才对照映射；盲判必须早于读真实记录。
  再逐行读本轮复盘记录与原则文件；不造下一轮翻译件。
  再对照当前包条目逐包读收敛时刻与同期复盘原件；已收敛而无同期原件的包记 incomplete，不判过。
- **测试数据从哪来**：仓内真实件是 `specs/Principles/README.md`，按 P5 生效后现字节读。
  真实记录只取 P5 生效后完成的单元，例如 T010 自身收尾或 P6 的单元。
  已收敛的包按 P-007 不补录，不拿补写件充当「当场」。
  收敛时刻取 `decision-log.md` 包条目与阶段收尾原件；同期复盘原件取 `quality/evidence/reflection/` 的当次记录，由包收敛负责人提供；缺则记 incomplete 与提供者，不补录。
  受控合成件三份由 `p5-badcase-writer` 造，由 `p5-dispatcher` 指定。
  它不得同时是写主、记录作者或判读者；造在
  `quality/evidence/p5/reflection/controlled/` 下，约五分钟。
  文件名是 `case-a.md`、`case-b.md`、`case-c.md` 与 `manifest.md`。
  三份都另写，与真实记录不同字节；正文不带「坏件」字样，格式与真实记录一致。
  不造下一轮翻译件，也不找模拟翻译者顶替。
- **怎样算通过**：读者只判行一至行五、行七，再对三份样件逐份下判。
  行一：记录与单元完成同一轮次；发出时刻与该单元收尾的派发或回传时刻可比。
  对不上或只有阶段末补写，这一行记 incomplete，不采信记录自述。
  行二：记录答的是「这个包有没有又踩一条说过的原则」，答句是原则标题。
  行三：新原则落在同一份原则文件，晋升行指得到该条目。
  行四：真实记录写出上次那条标题与本应挡住的那一步。
  判重键沿用既有「那一步＋现象」，从包十四第 4、5 行推出，不另造第二把。
  行五：拿本次某一步去对原则里可观察的违反情形，对得上。
  行七（包收敛，行六单列在下）：逐包读当前已收敛包的收敛时刻与同期复盘原件；已收敛而无同期原件的包记 incomplete，不判过；本次没有已收敛包时也记 incomplete 并写提供者，不判过；盲样只证判重方法，不代替逐包当场核对。
  若命中本 Phase 自己的方案（例如发送段没生效），停这条验收，回写后重判。
  盲判：三份都判对才算通过。
  case-a 判合格；case-b 判不合格并报出上次标题与该步现象；
  case-c 判不合格并指出它指的不是上次那条。
  只写「已读原则」「重视质量」「无」而说不出最接近的，都算没过。
  取不到 P5 生效后完成的单元记录时，行一至四记 incomplete，不补造。
  另跑受控负例：在仓库外的临时副本里给副本的 phase-maker 加上同一问句，
  同一命令在副本里必须非零；真实 phase-maker 不动，本卡对它只读。
  跑完只留命令、退出码与改动 diff 到 `quality/evidence/p5/reflection/negative-control.md`，
  不留整树快照；加不红说明负控没接上，行四记 incomplete。
- **行六（包十四第 6 行）本任务无下一轮，按 incomplete 记。**
  owner＝下一轮承担意图翻译的执行者，由下一轮主会话指派。
  恢复条件＝下一轮拆包前该执行者引用该原则标题并说出它改了哪句意图。
  本轮只验原则文件写明这个读取位置，不验真读到；行六不进通过条件。
- **根本没做**：一条复盘记录都没有，三份盲样也没造，原则文件也没读。
  这种情形判 incomplete，不判 pass；没有任何一次真实复盘或盲判作证。
- **证据是哪一份**：`quality/evidence/p5/reflection/row-by-row.md` 逐行写复述与盲判判词。
  逐包收敛核对写 `quality/evidence/p5/reflection/package-convergence.md`，每包一行：包号、收敛时刻、同期复盘原件、档位、缺口 owner。
  原则文件的读取位置读回在 `quality/evidence/p5/reflection/principle-readback.md`，
  只记哪一句写明翻译意图那一步的读取入口。
  三份样件、映射与读者对照时刻留在
  `quality/evidence/p5/reflection/controlled/` 的
  `case-a.md`、`case-b.md`、`case-c.md`、`manifest.md`。
  `controlled/` 只是判读输入，不是记录权威，汇总不得把它当真实记录。
- **谁判**：`p5-reflection-author` 只写记录，不判自己写的记录。
  `p5-principle-reader` 判行一至五、行七，含行四盲判、读取位置可读与逐包收敛核对；行六不判。
  两人都不写该记录、不造盲样，也不与写主 `p5-dev` 同一会话。
  判定时刻在 T010 实现、独立审查与修复完成之后。
  结论写进 `row-by-row.md` 与 `principle-readback.md`。
- **什么条件停手**：原则文件未交回或标题断链 → 回 `p5-dev` 与 P1 原则作者修。
  记录只写「无」或感想 → 回复盘作者重写同一记录，不接受补一句了事。
  盲样未落盘、坏件被判合格或正例被判失败 → 行四记 incomplete。
  这时回 `p5-dispatcher` 换读者重判，样件与映射保留交 P6，不删不改。
  取不到 P5 生效后完成的单元记录，或该记录是阶段末补写 → 行一至四记 incomplete。
  已收敛包无同期复盘原件 → 该包行七记 incomplete，不判过，不补录。
  一条记录都没有、三份盲样也没造 → 整条验收记 incomplete，不判 pass。
  行六不判；翻译入口读不到只记 incomplete 与 owner，不算本条失败。
  同一原因两次判不过 → 停这条验收报主会话，不重跑到过。

两条验收按 Appendix A 仍是三十五加二十五活动分钟。
坏卡与双盲样件造件另计约五分钟，合计六十五活动分钟。
`acceptance_cost_total=65 active_min`。
`phase_budget={soft_min:65,hard_min:120,source:spec Appendix A 加负控造件}`。
预算只供计划复核，不缩减判据，也不作机器退出门。

## 为什么现在做，依据是什么？

P4 已把内核字节与步骤首句交回，P1 将提供原则文件和拆包前读取入口。
现在必须把交卡、发送与原则核对落到真实收尾读者，否则上游指针仍无正文。

- **结果**：用户收到可读总结，复盘作者能回指旧原则，读取入口写进原则文件。
  下一轮真读到不在本任务验，按 incomplete 留待下一轮。
- **非目标**：十一格定义、拆包卡、阶段交接类名和机器步骤身份保持原义。
- **与其它 Phase 的区别**：P4 管角色与轮次，本 Phase 管单元完成后的交付与复盘。
- **依据**：`quality/evidence/direction-review/utterances.md#U-034` 至 `#U-038`。
- **依据**：`decision-log.md` 包十三第 788 至 841 行、包十四第 844 至 905 行。
- **依据**：`spec.md#需求 10`、`#需求 11` 与 `#Appendix A`。
- **依据**：`skills/material-writing/SKILL.md` 十一条，七节卡写法只引不抄。

## 开始前读什么？

先读上游交回，再读唯一权威与真实消费者，不拿执行者推演替代来源。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `phases/P1-intent-and-decision-records.md#下一消费者拿什么继续？` | 取得原则文件与拆包前读取入口的交回状态 | T010 首改前 |
| `phases/P4-review-rounds-and-roles.md#下一消费者拿什么继续？` | 取得内核字节、步骤首句与 R9 依赖交回 | T009 首改前 |
| `decision-log.md#p13` 与 `#p14` 两段 | 取需求意图表原文、七节名与三条解法 | 写意图表前 |
| `spec.md#需求 10：用户怎样收到同形状的单元总结？` | 固定七节、原样发送与未发送后果 | 写 RED 前 |
| `spec.md#需求 11：复盘怎样防止同类问题反复出现？` | 固定判重、标题回指与最接近标题 | T010 首改前 |
| `spec.md#Appendix A — 验收判据（唯一权威）` | 固定两项 AC 的对象、资源与失败含义 | 写判定器前 |
| `skills/material-writing/SKILL.md#材料写作标准（唯一）` | 七节卡的句长、主语、表格与黑话写法 | 写 R9 正文前 |
| `skills/unit-kernel/SKILL.md#规则条款表` | 首读 R4、R6，新增 R9 | T009 首读 |
| `skills/stage-reflection/SKILL.md#单元模式：单元复盘记录` | 找到五问模板行与三句，加另答一问 | T010 首读 |
| 同文件 `#用户选择后的归口` | 实读既有「那一步＋现象」判重键 | T010 首改前 |
| 四支技能各自的 `#收尾：单元复盘记录` | 放同一 R9 指针，保留各自边界 | 对应 Task 首改前 |
| `skills/decision-maker/templates/card-human.md` | 改七节骨架，删旧十一节写法 | T009 首改前 |
| 三个根 `steps.json` 第 9、6、4 步 | 读 P4 交回的 R9 半句现字节 | T009 后写前 |
| `tests/contract/unit-reflection-wiring.test.mjs` | 核五问字段名与三步顺序仍是冻结合同 | T010 改前 |
| `tools/cli/check-stage-steps.mjs` 的 `cardSkillRef` 等三符号 | 核首卡公开读取位置 | 首卡回读前 |

P1/P4 的 Phase 卡是计划来源，实际供件以执行后交回的原件为准。
`specs/Principles/README.md` 已存在（2026-11-28 13:19 实读，含 P-001 至 P-008）。
本 Phase 只在其上加判重说明与本轮条目，不重建、不搬旧条目。
该文件是唯一上游供件，不能拿本卡或索引代替。

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主，标识为 `p5-dev`。
主会话在本 Phase 的绑定标识是 `p5-dispatcher`；审查与测试只读。
P1 与 P4 先交回，T009 再写；T009 交回后 T010 重读再写。
P6 是三条重叠路径的后写者，只在 T010 交回后重写。

### 任务 1（T009）修改哪些文件？

- `MODIFY skills/unit-kernel/SKILL.md`：加 R9 行与「单元总结卡的权威归口」节，按 R4 升一版。
- `MODIFY skills/decision-maker/SKILL.md`：旧十一节聊天写法若仍在则清掉，接同一 R9 指针。
- `MODIFY skills/phase-maker/SKILL.md`：只接 R9 指针，保留「这里不另记」。
- `MODIFY skills/task-maker/SKILL.md`：接同一 R9 指针。
- `MODIFY skills/run-phase/SKILL.md`：接同一 R9 指针，卡片随 Phase 单元记录交。
- `MODIFY skills/decision-maker/templates/card-human.md`：改为七节骨架，只留节名与 R9 指针。
- `MODIFY workflows/make-decision/SKILL.md`：入口版本同版并消费 R9。
- `MODIFY workflows/build-plan/SKILL.md`：同版并消费 R9。
- `MODIFY workflows/build-prd/SKILL.md`：同版并消费 R9。
- `MODIFY workflows/build-code/SKILL.md`：同版并消费 R9。
- `MODIFY workflows/make-decision/steps.json`：第 9 步把 R9 半句改成已落，其它字段不动。
- `MODIFY workflows/build-plan/steps.json`：第 6 步只改同一 R9 半句。
- `MODIFY workflows/build-prd/steps.json`：第 4 步只改同一 R9 半句。
- `MODIFY skills/decision-log/templates/decision-log-template-v2.md`：只更新内核版本字样。

T009 不写 catalog 与 manifest，登记归 T010，避免登记先于正文落定。
三个根步骤表由 P4 先写步骤首句，T009 是后写者，只动 R9 半句。
索引 P5 行若需补路径，由索引作者同批补，本卡不改索引。

R9 正文只写七节定义、四类取值、五类旧写法、方案与验收只留要点并指原件、
发送追责与指针句。
七节各写成三级标题「节名：读者的问题」，节名固定，冒号后是问题。
每节标题下写正文，第一句就是答案；不加第八个三级标题。
「说人话」末句保留「还等你定的那一件事」这个落点。
发送追责句照下面这句字面写，四支指针句含同三件：
「执行单元随回传交出七节卡；主会话原样贴到聊天；没贴按该单元未完成记。」
phase-maker 的指针多一句，说明它随 Phase 单元记录交卡，不另发一张。
十一格文件卡、文件审查与五段流水线仍归 R6，不改其定义。

### 任务 2（T010）修改哪些文件？

- `MODIFY specs/Principles/README.md`：加判重说明与本轮条目，同义则按同键合并。
- `MODIFY skills/stage-reflection/SKILL.md`：单元模式加另答一问与答法，不改五问与三步顺序。
  问句逐字写「这个包有没有又踩一条说过的原则」，答法含「回指上次那条标题」。
- `MODIFY skills/decision-maker/SKILL.md`：在 R9 指针之后接同一问句。
- `MODIFY skills/task-maker/SKILL.md`：在既有收尾节接同一问句。
- `MODIFY skills/run-phase/SKILL.md`：在既有收尾节接同一问句。
- `MODIFY skills/catalog.yaml`：正文落定后更新本 Phase 触及条目，保留上一轮 `local_changes`。
- `MODIFY repo-skills.manifest.json`：最后由既有生成器重生成，不手工编辑。

`skills/phase-maker/SKILL.md` 在 T010 中只读，不得加这问。
真实复盘记录仍由既有单元收尾写入 `quality/evidence/reflection/`。
真实记录不预造文件名，执行者取得真实路径后写入读回原件。
受控盲样的路径固定，见验收二的坏记录小节；两者不混。

原则文件里的一句判重说明写三件：判重键是什么、对上算同一类、第二次回指。
新条目沿用 P1 交回的条目形状，只补本轮条目，不改形状。
每条原则写一句可观察的违反情形，读者能拿某一步对上。

### 哪些文件禁止改动？

- `DO NOT TOUCH spec.md`、`decision-log.md`、`phase-outline.md` 与其它 Phase 卡。
  产品承诺与计划导航各有唯一写主，本 Phase 不代改。
- `DO NOT TOUCH phases/index.md`。索引由主会话后续整合，本卡不猜摘要。
- `DO NOT TOUCH skills/decision-maker/templates/card.md`。
  它是十一格文件核对卡，不是聊天总结卡。
- `DO NOT TOUCH skills/unit-kernel/references/unit-fields.json`。
  通用字段语义与七节聊天卡是不同消费者合同。
- `DO NOT TOUCH skills/task-breakdown/SKILL.md`。拆包卡与第零条归 P1。
- `DO NOT TOUCH skills/stage-handoff/SKILL.md`。阶段复盘类名与汇总边界不变。
- `DO NOT TOUCH AGENTS.md` 与 `specs/Improvements.md`。原则读取入口归 P1。
- `DO NOT TOUCH skills/decision-maker/scripts/validate-card.mjs`。
- `DO NOT TOUCH tools/cli/check-stage-steps.mjs`。
  两者都不是本 Phase 的判重或发送门，不新增机器判定。
- `DO NOT TOUCH CONSTITUTION.md`、`constitution-checklist.md` 与历史归档。
  本 Phase 没有改宪或回写历史授权。
- 全部测试、其余步骤表、schema、facts 与未列入修改集的产品代码均只读。
  新行为由两条 inline 判定器与独立人读覆盖，不改测试求绿。

### 读集、接口与合并责任是什么？

- **读集**：本卡「开始前读什么？」列出的供件、原话、标准、模板与测试接缝。
- **定序写主**：P1/P4 先交回；T009 先写内核与四支指针，T010 后写原则与复盘问句。
  同一文件不同字段仍共享，禁止两个 Task 并行落盘。
- **后写者 P6**：`skills/decision-maker/SKILL.md`、`decision-log-template-v2.md` 与
  `workflows/build-code/SKILL.md` 在 T010 交回后由 P6 重读再写；P5 不与其并行。
- **接口符号清单**：`cardSkillRef`、`declaredSkillRef`、`skillFileFor`；
  人读锚为 R4、R6、R9 与既有「那一步＋现象」判重键句。
- **合并责任**：`p5-dev` 提交本 Phase；冲突回原写主，主会话协调上游交回。
- **progress_cursor**：只读任务事实库 `facts.jsonl` 的 `phase_progress`。

## 怎么验证？

T009 用冻结 inline 判定器先取目标 RED，再取同命令的 GREEN。
T010 同法先取目标 RED，再取 GREEN，另由独立读者判真实效果。
所有执行输出由现有 capture 保存，计划路径不等于已取得证据。

T009 判定器切出 R9 专属节，逐个点名七节标题并按「节名：问题」读。
它另读四支技能，拒绝 R9 标题被复制进四支，并要求指针三件在场。
它再读四个入口的版本与 R9 消费条款、模板的七节骨架、三个步骤表的 R9 半句。
这些断言只证结构与条款在场，不证明真实发送或内容可懂。

T010 判定器读原则文件的判重说明与条目、复盘技能的另答一问、三支入口同问。
它另断言 phase-maker 没有这句，防止误加义务。
它不证判重正确；读取入口是否可读由独立读者核，下一轮真读到此轮不验。

| 目标 | Task | 角色 | 命令与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 七节卡唯一标准与四支指针 | 任务 1 | RED | T009 inline 命令；nonzero | ORACLE-SEVEN-SECTION-CARD；quality/tests/p5-seven-section-red.output |
| 七节卡唯一标准与四支指针 | 任务 1 | GREEN | 同一命令；0 | ORACLE-SEVEN-SECTION-CARD；quality/tests/p5-seven-section-green.output |
| 原则复发判重与入口接线 | 任务 2 | RED | T010 inline 命令；nonzero | ORACLE-PRINCIPLE-RECURRENCE；quality/tests/p5-principle-red.output |
| 原则复发判重与入口接线 | 任务 2 | GREEN | 同一命令；0 | ORACLE-PRINCIPLE-RECURRENCE；quality/tests/p5-principle-green.output |
| 两项真实效果 | 任务 1、2 | 效果 | 独立读者回读；无退出码 | 两项 oracle；quality/evidence/p5/ 两份 row-by-row.md |
| 行四坏件被判失败 | 任务 2 | 效果 | 判读者逐份判盲样；无退出码 | ORACLE-PRINCIPLE-RECURRENCE；quality/evidence/p5/reflection/controlled/ |

覆盖上限：inline 只证结构、版本与条款可读。
真实聊天发送、内容可懂、主会话未改词与复发判重必须由独立人读补证。
本 Phase 不证明长期每个单元都会照做，也不证明机器能拦住跳过者。

失败了怎么办：保留原失败与无关工作，按下列边界恢复。

- **风险**：七节正文被复制回四支，或复盘判重被写成机器命中。
- **影响**：标准再次分叉，用户收到不同形状，原则复发仍被当首次。
- **缓解**：同一写主串行、两条 inline 负例、独立人读与真实复发记录。
- **回滚**：先撤 T010，再撤 T009 各自 hunk；保留 P1/P4、无关工作与原始失败。
  基准是各 Task 首改前实读字节，manifest 从恢复后的 catalog 重生成。
  不可逆步骤不适用：本卡不写库、不发布、不改权限或外部系统。
  预演为档 A 走查，由 `p5-rollback-reader` 在提交前核五问。
  档 A 走查是只按步骤走查、不实际回退；五问是回到基准、补偿做到、
  他人改动没动、失败原件还在、耗时不超时限。
  未实际回退，不宣称恢复已经成功。
- **补救与交接**：撤不动时由 `p5-dev` 在 Phase 审查前修对应文件。
  聊天缺发由主会话补发；恢复后只重跑受影响命令与读回。
- **触发条件**：R9 正文重复、P4 版本被覆盖、phase-maker 被加复盘义务、
  原则标题断链、真实回传被演示替代或聊天被摘要时执行恢复。
- **预演失败一**：T009 写主在 phase-maker 抄入七节定义，
  必须停止后续修改，删回同一指针并保留内核正文。
- **预演失败二**：T010 写主发现同一「那一步＋现象」出现两个标题，
  必须停止新增，回原则文件合并并保留原旧错来源。
- **预演失败三**：独立读者看到任务分节真实回传缺失或聊天被改写，
  必须把对应行记 incomplete 并回主会话，不得采信命令绿色。

自动触发与对外发送不适用。
本 Phase 不会无人逐步调用就触发，也不会让字节离开本进程、本机或本仓。
主会话在既有聊天发卡是人工交付动作，不新增自动发布入口。
独立审查按真实 diff 和聊天原件确认该边界。

## 下一消费者拿什么继续？

P4 的 R9 依赖由真实条款闭合，P6 取得本 Phase 的真实效果与未闭环项。

- **P4 闭合**：读 `quality/evidence/p5/summary/r9-closure.md` 与当前 R9。
  该件只引用实际内核、四入口与四支指针，不改写 P4 原卡或历史证据。
  若指针要改，由 P4 原写主按收尾增量处理，不由 P5 代改。
- **P6 总结验收**：读四支技能规则、真跑过的类型回传、row-by-row 读回与平台记录。
  未跑类型只看那句登记，不算缺口。
- **P6 复盘验收**：读真实记录路径、原则标题回读、读取位置与盲样判定。
  盲样目录 `quality/evidence/p5/reflection/controlled/` 只是判读输入。
  P6 按 `manifest.md` 分清真记录与坏件，不把坏件当记录汇总。
  结构完成不能替代首次真实复发、真实翻译与坏件被判失败。
- **真实消费者读回**：`p5-card-reader` 对照回传与平台记录，
  `p5-reflection-author` 写真实记录，`p5-principle-reader` 按标题回读。
  `p5-badcase-writer` 只造盲样。四者都不得是本 Phase 写主；未执行记 incomplete。
- **残余/未闭环**：逐项写在下面，每项带 owner 与恢复条件。
  - 发送与判重靠人读追责，判错不报错；缺的是机器保证。
    owner＝`p5-dev` 与 `p5-card-reader`；
    恢复条件＝出现真实误判原件后，由读者复读并补记缺口。
  - 本任务没有下一轮，包十四第 6 行按 incomplete 记，只做到读取入口写明。
    owner＝下一轮承担意图翻译的执行者，由下一轮主会话指派。
    恢复条件＝下一轮拆包前该执行者引用该原则标题并说出它改了哪句意图。
    在此之前该项记 incomplete，不当已验。
  - 盲样与真实记录靠目录和映射区分，混进汇总会污染记录。
    owner＝`p5-dispatcher` 与 P6；恢复条件＝发现混入时按 `manifest.md` 剔除，
    并在 row-by-row 读回补记缺口，不改真实记录原件。
  - 不可伪造发送回执不在本 Phase；缺的是机器回执。
    owner＝用户；恢复条件＝用户决定是否另案增加回执机制。

## 每张任务卡怎么写？

两张卡各交一个消费者可观察结果，连续实现步骤留在各自卡内。
本 Phase 接续 P4 末号 T008，使用 T009 与 T010。

### T009 — 让四支技能写下发卡规则并让真跑的单元都发卡

为什么做：用户要读一种总结，却面对不同形状，而且卡可能只落在文件里。
这条能解决是因为唯一写法与发送追责同时进入四支收尾节。
对应原问题与 FR 是总结不可读、发送无责任，承接 FR-SUMMARY-001。
兑现包表：包十三第 1 至 7 行，逐行落在验收一的行一到行七。

交付什么：R9 定义七节卡，四支技能只留同一指针，主会话原样发到聊天。
失败是任一支复制正文、旧十一节残留、真实卡缺节或聊天被摘要换词。

不做什么：不改十一格核对卡、三个根步骤表以外的步骤表、测试、机器字段或发送回执。
不新增检查器、指标、第二份原则索引或另一份七节正文。

前置：P4 的 R9 依赖、内核字节、步骤首句与 P1 当前材料可读。
依赖 T003、T008，确保 P1 与 P4 都先于本 Phase。
主会话提供本次真跑过的类型回传与对应平台记录。
本次没跑的类型不取样、不补造，按登记句写。

怎么做：先读 `cardSkillRef` 等三符号完成公开首卡回读。
再读 R4、R6，跑 inline RED，首改内核 R9 行与专属节。
随后改四支指针、decision-maker 旧写法、七节骨架与四个入口。
再读 P4 交回的三个步骤表原句，把 R9 半句改成已落，其它字段不动。
最后核 P4 指针闭合；catalog 与 manifest 登记归 T010，本 Task 不写。

怎么验收：同一 inline 命令先 RED 后 GREEN，再跑本 Phase 声明的既有套件。
独立读者先核四支规则，再按七节读真跑过的类型回传并对照平台记录。
结构命令与测试退出码只作前置，不作 AC 通过结论。

证据：保存 RED/GREEN、四支规则读回、真跑类型回传、平台记录与 R9 闭合。
证据不证明主会话永远会发送，也不能用缺失类型的演示卡冒真实效果。

下游（含何时停）：T010 重读四支技能，P4 原写主读 R9 闭合，P6 读真实交付。
P4 指针若要改，由 P4 原写主按收尾增量处理，P5 不代改。
P4 供件或真实回传类型缺失时停受影响验收，回主会话补输入。
发现七节正文复制或旧十一节残留时回本 Task 写主，不改测试求绿。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T009
- **来源 / FR / AC**：R-062、R-063；包十三第 1 至 7 行；U-034、U-035、U-038；
  FR-SUMMARY-001；AC-SUMMARY-001。
  七节固定，方案与验收只留可懂要点，主会话必须原样发送。
- **输入**：P4 内核与步骤首句、三个根步骤表、四支技能、card-human 模板、
  P1 当前材料、标准生效后真跑类型的完成记录、平台侧聊天记录。
  主会话提供原件；执行单元产卡，独立读者在实现修复后消费。
- **文件 / 符号**：`skills/unit-kernel/SKILL.md`、`skills/decision-maker/SKILL.md`、
  `skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、
  `skills/run-phase/SKILL.md`、`skills/decision-maker/templates/card-human.md`、
  `workflows/make-decision/SKILL.md`、`workflows/build-plan/SKILL.md`、
  `workflows/build-prd/SKILL.md`、`workflows/build-code/SKILL.md`、
  `workflows/make-decision/steps.json`、`workflows/build-plan/steps.json`、
  `workflows/build-prd/steps.json`、
  `skills/decision-log/templates/decision-log-template-v2.md`；
  只读符号 `cardSkillRef`、`declaredSkillRef`、`skillFileFor`；
  人读锚 R4、R6、R9 与四支「收尾：单元复盘记录」。
- **动作**：先取得 inline RED，再加 R9 与「单元总结卡的权威归口」。
  规则表 R9 行主题写「单元总结卡」，专属节标题逐字用「单元总结卡的权威归口」。
  七节各写成三级标题「节名：读者的问题」，节名固定，正文第一句就是答案。
  正文一句一行，句子有主语和宾语，不出现未解释的黑话、内部编号或层号。
  审查与修复用两列对照表，其它节不用表格承载步骤。
  方案与验收两节只写要点，各指一份原件路径；细节留在方案卡原件，不搬进卡。
  发送追责句逐字写「执行单元随回传交出七节卡；主会话原样贴到聊天；
  没贴按该单元未完成记。」四支指针句含同三件，phase-maker 多一句随单元记录交卡。
  T009 自身完成时由 `p5-dispatcher` 把 T009 的七节卡原样贴进当前会话聊天。
  贴出的消息位与时刻写进 `row-by-row.md`；这是发送动作的第一次真实执行。
  没贴按本单元未完成记；补发另记补发时刻，原发时刻空缺仍按未完成。
  同节再加一句：原单元收尾先核本单元卡已在聊天出现，缺则由本单元主会话补发，本单元维持未完成；只有下一单元确实消费该交付时才写成具名依赖，不把送达扩成下一单元开工门。
  清掉 decision-maker 旧十一节聊天写法；十一格文件卡与五段流水线保留原义。
  R9 半句按 P4 交回原句改，不改步骤身份字段与其它键。
  内核按 R4 升一版，四个入口同版并消费 R9。
- **输出 / 失败**：读者只在 R9 找到完整七节定义，四支只读同一指针。
  真实卡随回传交出并原样到聊天；复制正文、旧十一节、摘要发送均失败。
  缺真实类型只记 incomplete，不生成假回执或默认成功。
- **边界 / 禁止改动**：`skills/decision-maker/templates/card.md`、R6、
  `skills/unit-kernel/references/unit-fields.json`、
  `skills/task-breakdown/SKILL.md`、三个根步骤表以外的步骤表、全部测试、
  `tools/cli/check-stage-steps.mjs`、`CONSTITUTION.md` 与历史件。
  这些属既有核对、其它 owner 或未授权范围。
- **依赖**：P4（交回内核字节与步骤首句）；P1（当前材料与原则文件）
- **测试层级 / 技能**：步骤与技能合同、登记一致性、独立人读；
  主技能 backend-testing。inline 证结构，真实回传与聊天证效果。
- **场景 / 夹具或服务**：正例是真跑类型的回传与平台侧聊天记录。
  反例是缺意图翻译、只发摘要、方案卡只落日志、phase-maker 复制七节正文、
  十一格卡冒充聊天卡，以及用 Phase 内 Task 顶替 task-maker 单元。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import fs from 'node:fs';import assert from 'node:assert/strict';const r=p=>fs.readFileSync(p,'utf8');const K='ORACLE-SEVEN-SECTION-CARD';const SEVEN=['问题','原文','意图翻译','方案','审查与修复','验收','说人话'];const k=r('skills/unit-kernel/SKILL.md');assert.ok(/^\| R9 \| 单元总结卡 \|/m.test(k),K+' R9 row');const part=k.split('## 单元总结卡的权威归口');assert.ok(part.length===2,K+' R9 section');const sec=part[1].split(/\n## /)[0];const heads=[...sec.matchAll(/^### (.+)$/gm)].map(m=>m[1]);const at=[];for(const n of SEVEN){const i=heads.findIndex(h=>h.startsWith(n+'：')&&h.slice(n.length+1).trim().length>0);assert.ok(i>=0,K+' heading '+n);at.push(i);}for(let i=1;i<at.length;i++)assert.ok(at[i]>at[i-1],K+' order '+SEVEN[i]);const lines=sec.split('\n');for(const n of SEVEN){const s=lines.findIndex(l=>l.startsWith('### '+n+'：'));let body='';for(let j=s+1;j<lines.length&&!/^### /.test(lines[j]);j++)body+=lines[j].trim();assert.ok(body.length>0,K+' empty '+n);}assert.ok(k.includes('原单元收尾先核'),K+' card-delivery check');const kv=(/内核版本：v(\d+\.\d+\.\d+)/.exec(k)||[])[1];assert.ok(kv,K+' kernel version');assert.ok(kv!=='1.1.0',K+' kernel bumped');for(const n of ['decision-maker','phase-maker','task-maker','run-phase']){const t=r('skills/'+n+'/SKILL.md');for(const h of heads)assert.ok(!t.includes(h),K+' copied '+n);for(const tok of ['随回传交出','主会话原样贴到聊天','没贴按该单元未完成记'])assert.ok(t.includes(tok),K+' pointer '+n+' '+tok);}for(const w of ['make-decision','build-plan','build-prd','build-code']){const t=r('workflows/'+w+'/SKILL.md');assert.ok(t.includes('入口版本：v'+kv),K+' entry '+w);assert.ok(t.includes('单元总结卡'),K+' entry card '+w);}const card=r('skills/decision-maker/templates/card-human.md');for(const n of SEVEN)assert.ok(card.includes('## '+n),K+' skeleton '+n);for(const h of ['一句话结果','对应需求','现状缺口','方案与取舍','数据与状态','风险与回退','白话复述','配套与影响'])assert.ok(!card.includes('## '+h),K+' legacy '+h);for(const [f,id] of [['workflows/make-decision/steps.json',9],['workflows/build-plan/steps.json',6],['workflows/build-prd/steps.json',4]]){const row=JSON.parse(r(f)).steps.find(x=>x.step_id===id);assert.ok(row.observable_result.includes('R9'),K+' steps R9 '+f);assert.ok(!row.observable_result.includes('未落'),K+' steps landed '+f);}console.log(K+' ok');"`；弄坏必红：删掉 R9 行、或把七节标题改成六节，同一命令必须退非零（附该变体读数）。
- **预期退出码**：RED 目标失败 nonzero（缺 R9 行或七节标题）；GREEN 0（同一命令通过）。
  指针三件、抄正文与内容可懂由人读，不是机器断言。
- **RED 目标失败**：ORACLE-SEVEN-SECTION-CARD；
  当前失败断言是「R9 row」，因为内核还没有 R9 行与专属节。
- **GREEN 判定器**：ORACLE-SEVEN-SECTION-CARD；
  同一命令通过，R6 仍可读；四支指针三件与未抄正文由 `p5-card-reader` 人读。
  缺节、复制正文、版本错位、入口漏 R9 或步骤表仍写未落都会停在具体标题上。
- **证据**：`quality/tests/p5-seven-section-red.output`；
  `quality/tests/p5-seven-section-green.output`；
  `quality/evidence/p5/summary/row-by-row.md`；
  `quality/evidence/p5/summary/r9-closure.md`。
  当前均为计划落点，未执行前保持 unavailable；测试变更请求为 none。
- **覆盖上限**：只证当前结构、版本与本次取得的真实单元交付。
  不证不可伪造发送、长期执行；没跑的类型不在此列，不算缺口。
- **停止 / 恢复**：P4 交回或版本不符、目标断言未到达、真实类型缺失、
  步骤表 R9 半句不可读、七节正文复制或聊天未原样发送时停受影响路径。
  结构回 `p5-dev`，真实供件与发送回主会话。
  只撤本 Task hunk，保留上游、其它单元与原始失败。
- **完成**：前置（不作完成条件）是 inline 红绿、既有套件与三步 R9 半句有真实捕获。
  完成条件（只写效果）是 AC-SUMMARY-001 两件都成立时记 pass。
  一是四支技能各写「本单元完成即发七节卡」并指同一处标准。
  二是本次真跑过的类型，完成时卡都在平台记录里，按七节读得懂。
  没跑的类型写登记句，不记 incomplete、不当缺口。
  七节卡没有未解释黑话或内部编号。
  缺真实回传或聊天时记 incomplete，并在 Phase 收口报告标覆盖缺口。

### T010 — 让复盘指回原则并写下下一轮读取入口

为什么做：原则写下后，下一次复盘仍可能把同一问题当首次，下一轮也读不到它。
这条能解决是因为判重键、另答一问与沉淀落点接在同一份原则文件上。
对应原问题与 FR 是原则无人回头核对、教训没有家，承接 FR-REFLECT-001。
兑现包表：第 1 至 5 行落行一至行五；第 6 行按 incomplete 记，不落通过判据。

交付什么：原则文件写清判重键、条目形状与翻译意图那一步的读取入口。
复盘技能加另答一问，三支入口同问，真实复发记录回指同一标题。
失败是另造判重键、复制原则、标题断链、空泛「无」或给 phase-maker 加义务。

不做什么：不改五问、三句、三组只读行、三步写入顺序和记录文件名。
不改 stage-handoff 类名，不加检查器、统计、字段、编号或原则索引。

前置：T009 已交回四支技能，P1 已交回原则文件与拆包前读取入口。
依赖 T009，不与其并行写共享文件。
主会话提供本任务真实重复问题与实际复盘记录消费者。

怎么做：先读既有「那一步＋现象」原句与五问模板行现字节。
首改原则文件，写判重说明并补齐本轮条目，同义按同键合并。
再在 stage-reflection 的五问之后写另答一问与两种答法。
最后在三支写记录技能各接同一问句，phase-maker 保持原样。
T010 自身完成时同样由 `p5-dispatcher` 把七节卡原样贴进当前会话聊天，
消息位与时刻写进 `quality/evidence/p5/summary/row-by-row.md` 的对应单元行。
正文全部落定后更新 catalog 的技能条目，由既有生成器重生成 manifest。
更新 catalog 时保留 P1 已写入的 `local_changes`，本轮只追加本次变化。

怎么验收：按本 Task 命令先 RED 后 GREEN，不制造仪式性 RED。
独立复盘作者完成一次真实复发记录，`p5-principle-reader` 按标题回读。
读取入口只核原则文件写明位置，不造下一轮翻译件。
结构与首次真实使用分别留件，结构通过不代替判重与阅读效果。

证据：保存红绿、三份入口读回、真实记录路径、标题回读与读取位置读回。
证据不证明人永远判对；判错不报错，也没有机器替人发现。

下游（含何时停）：P6 读取真实记录、读取位置、盲样判定与限制。
原则文件未交回、同义条目冲突或标题无法回读时回本 Task 写主。
真实记录未产生时效果记 incomplete，不拿结构读回冒通过。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T010
- **来源 / FR / AC**：R-064、R-065；包十四第 1 至 6 行；U-038；
  FR-REFLECT-001；AC-REFLECT-001。
  复发必须回指同一原则标题，判重由人按那一步与现象判断。
- **输入**：T009 四支技能现字节、P1 原则文件与读取入口、本任务真实重复问题、
  三份记录入口与旧错原件。主会话提供来源；独立复盘作者写记录，读者复核标题。
  受控盲样由造件人 `p5-badcase-writer` 落盘，映射在 `controlled/manifest.md`。
- **文件 / 符号**：`specs/Principles/README.md`、`skills/stage-reflection/SKILL.md`、
  `skills/decision-maker/SKILL.md`、`skills/task-maker/SKILL.md`、
  `skills/run-phase/SKILL.md`、`skills/catalog.yaml`、`repo-skills.manifest.json`；
  N/A — 纯文档无生产函数符号；只读测试符号 `sectionText`、`hasHeading`；
  人读锚「用户选择后的归口」「单元模式：单元复盘记录」「记录另答三句」。
- **动作**：在原则文件写三句字面：「判重键是可观察的违反情形：同一条原则写成能判真假的一句。」
  「对上即同一类，回指上次那条标题。」「本文件是翻译意图那一步要读的位置。」
  每条原则写一句能判真假的违反情形，感想类不写；新条目沿用 P1 条目形状。
  **新原则归入对应类别的组文件**：按它管的是哪件事归组，不按编号顺序追加；
  README 只在五列表里加一行，锚点指到组文件里那一节。
  **现有组都放不下、且这一类失败在本项目已出现第二次时，才新开一组**；
  只出现一次的先塞进最接近的组。开组要动三处：新建组文件、README 加行、
  组文件内按同一形状写；**不动 AGENTS 的域表**（Principles 域已在表里）。
  在 stage-reflection 的五问之后写「记录另答一问」，问句逐字为
  「这个包有没有又踩一条说过的原则」，两种答法随其后。
  若原则不可读，写来源缺口与 owner，不写「无」。
  三支写记录技能各接同一问句与「没答按缺这一问记」，phase-maker 不加。
  既有五问字段、三句、三步顺序与记录目录不改。
  最后更新 catalog 条目与复盘消费说明，由既有生成器重生成 manifest。
- **输出 / 失败**：真实记录能按标题回读原则，并说明本应挡住的那一步。
  同类写成首次、标题断链、空泛「无」、另造键或机器命中代人判均失败。
  盲样坏件被判合格、或正例被判失败，同按没判对记，行四不通过。
- **边界 / 禁止改动**：`skills/phase-maker/SKILL.md` 的复盘段、
  `skills/stage-handoff/SKILL.md`、五问模板行、三句、三组只读行、记录命名、
  `specs/Improvements.md`、全部测试、步骤表、schema、facts、历史记录与原则索引。
- **依赖**：T009
- **测试层级 / 技能**：步骤与技能合同、登记一致性、独立人读；
  主技能 backend-testing。inline 证条款在场，独立读者证判重与阅读。
- **场景 / 夹具或服务**：正例是本任务真实重复问题与 P1 原则条目读取位置。
  受控坏件由 `p5-badcase-writer` 真实写进 `quality/evidence/p5/reflection/controlled/`：
  三份都另写，一份正常回指、一份写成首次、一份指错标题，与真件不同字节。
  映射在 `manifest.md`，读者不知对应关系。
  反例是另立第二条原则、写「要重视质量」、只写「无」、给 phase-maker 加问句。
  只读真实文件与真实记录；盲样是任务证据区里的受控件，不是临时夹具。
- **RED/GREEN 门禁命令**：`node --input-type=module -e "import fs from 'node:fs';import assert from 'node:assert/strict';const r=p=>fs.readFileSync(p,'utf8');const K='ORACLE-PRINCIPLE-RECURRENCE';const Q='这个包有没有又踩一条说过的原则';const P='specs/Principles/README.md';assert.ok(fs.existsSync(P),K+' principles file');const p=r(P);for(const tok of ['判重键是可观察的违反情形','回指上次那条标题','翻译意图','违反情形'])assert.ok(p.includes(tok),K+' principles '+tok);const s=r('skills/stage-reflection/SKILL.md').split('## 单元模式：单元复盘记录')[1].split(/\n## /)[0];assert.ok(s.includes(Q),K+' unit question');assert.ok(s.includes('回指上次那条标题'),K+' unit answer');for(const n of ['decision-maker','task-maker','run-phase'])assert.ok(r('skills/'+n+'/SKILL.md').includes(Q),K+' entry '+n);assert.ok(!r('skills/phase-maker/SKILL.md').includes(Q),K+' phase-maker excluded');console.log(K+' ok');"`；弄坏必红：删掉 R9 行、或把七节标题改成六节，同一命令必须退非零（附该变体读数）。
- **预期退出码**：RED 目标失败 nonzero（原则文件或另答一问缺席）；GREEN 0（同一命令通过）。
  判重是否正确与读取入口是否可读由独立读者核，不是机器断言。
- **RED 目标失败**：ORACLE-PRINCIPLE-RECURRENCE；
  当前失败断言是「principles 判重键是可观察的违反情形」，
  因为原则文件已存在但还没有 P5 的判重说明。
- **GREEN 判定器**：ORACLE-PRINCIPLE-RECURRENCE；
  同一命令通过，既有复盘接线测试与登记检查仍绿；
  标题回读与翻译引用由 `p5-principle-reader` 人读。
  另造键、空泛「无」、误加 phase-maker 都会被停在具体断言上。
- **证据**：`quality/tests/p5-principle-red.output`；
  `quality/tests/p5-principle-green.output`；
  `quality/evidence/p5/reflection/row-by-row.md`；
  `quality/evidence/p5/reflection/package-convergence.md`；
  `quality/evidence/p5/reflection/principle-readback.md`；
  `quality/evidence/p5/reflection/controlled/case-a.md`；
  `quality/evidence/p5/reflection/controlled/case-b.md`；
  `quality/evidence/p5/reflection/controlled/case-c.md`；
  `quality/evidence/p5/reflection/controlled/manifest.md`。
  当前均为计划落点，未执行前保持 unavailable；测试变更请求为 none。
- **覆盖上限**：只证条款与入口在场，加上本次真实记录、盲样判定、读取位置与逐包收敛核对。
  不证长期判对；本次已收敛包逐包核收敛时刻与同期复盘，未收敛包不证未来。
  盲样坏件只证这一次判读者能拒，不证以后每位读者都会拒。
- **停止 / 恢复**：原则文件未交回、同义条目冲突、标题无法回读、
  记录被结构读回替代、盲样未落盘或 phase-maker 被加义务时停受影响路径。
  条款回 `p5-dev`，真实记录、盲样与读取位置回主会话。
  只撤本 Task hunk，保留 T009、上游与原始失败。
- **完成**：前置（不作完成条件）是红绿、既有复盘测试与登记检查有真实捕获。
  完成条件（只写效果）是 AC-REFLECT-001 在真实记录、盲样与逐包收敛原件齐备时记 pass。
  记录写出同一标题与本应挡住的那一步，没踩也写出最接近标题与理由。
  三份盲样逐份判对：case-a 合格，case-b 与 case-c 不合格并报出上次标题。
  已收敛包逐包核收敛时刻与同期复盘；缺同期原件的包记 incomplete，不以盲样替代逐包当场核对。
  原则文件写明翻译意图那一步的读取入口，由读者按句回读。
  包十四第 6 行记 incomplete，owner 与恢复条件写进「下一消费者」残余清单。
  缺真实记录或盲样时记 incomplete，并在 Phase 收口报告标覆盖缺口。

## 派发预算

本 Phase 一次派发：主会话派一个开发写主、一个独立审查、一个独立测试。
两个 Task 串行，不复用并行面，也不新增第二写主。
开发写主 `p5-dev` 独占写集，审查与测试只读并用既有 capture 留回执。
独立角色四位按验收派：卡读者、复盘作者、判读者与造件人。
造件人 `p5-badcase-writer` 独立于前三位，四位不兼职、不与写主同一会话。

## 机器字段（校验器用，人可跳过）

- **Global spec**: `spec.md`
- **Write set**: `skills/unit-kernel/SKILL.md`；
  `skills/decision-maker/SKILL.md`；`skills/phase-maker/SKILL.md`；
  `skills/task-maker/SKILL.md`；`skills/run-phase/SKILL.md`；
  `skills/decision-maker/templates/card-human.md`；
  `workflows/make-decision/SKILL.md`；`workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；`workflows/build-code/SKILL.md`；
  `workflows/make-decision/steps.json`；`workflows/build-plan/steps.json`；
  `workflows/build-prd/steps.json`；
  `skills/decision-log/templates/decision-log-template-v2.md`；
  `specs/Principles/README.md`；`skills/stage-reflection/SKILL.md`；
  `skills/catalog.yaml`；`repo-skills.manifest.json`
- **Dependency**: P1、P4
- **Consumer**: Phase 4 R9 指针接手者、Phase 6 最终验收者、四类单元执行者与主会话
- **gate_cmd**: `node tools/cli/verify-structure.mjs && npx --no-install vitest run tests/contract/unit-reflection-wiring.test.mjs && node tools/cli/build-skill-manifests.mjs --check --root=/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`
  （2026-11-29 主会话更正：该测试文件 `import { describe, expect, it } from "vitest"`，用 `node --test` 跑必然报「Vitest failed to access its internal state」装置失败，不是目标失败；原写法改前改后同样失败。命令其余两段不变。）
- **oracle**: ORACLE-P5-SUMMARY-REFLECT；分项只读两任务的
  ORACLE-SEVEN-SECTION-CARD 与 ORACLE-PRINCIPLE-RECURRENCE。
- **evidence_path**: `planned: quality/evidence/p5/phase-effect.md`
- **STOP**: 目标断言未到达、P1 或 P4 供件未交回、真实类型缺失、
  七节正文被复制、盲样未落盘、phase-maker 被加复盘义务或聊天未原样发送时停受影响路径。
  结构回 `p5-dev`，真实供件与发送回主会话，不改 AC 或冻结断言求绿。
- **覆盖 AC**: AC-SUMMARY-001；AC-REFLECT-001
- **Done**: 前置（不作完成条件）是两任务的 inline 红绿、既有套件与登记检查有真实捕获。
  完成条件（只写效果）如下。
  AC-SUMMARY-001：incomplete；规则未落、本次真实卡未产生，所以现在记 incomplete。
  判两件：四支技能各写「本单元完成即发七节卡」并指同一处标准；
  本次真跑过的类型，完成时卡在平台记录里、按七节读得懂。两件成立才改判 pass。
  一类单元都没真跑、一条真实卡都没有时，这条记 incomplete，不判 pass。
  没跑的类型只写登记句，不记 incomplete、不当缺口。证据指到 row-by-row 读回。
  AC-REFLECT-001：incomplete；P5 生效后完成的单元记录回指同一标题并说明本应挡住的步骤；
  没踩写出最接近标题与理由；原则文件写明翻译意图那一步的读取入口。
  包十四第 6 行记 incomplete，owner＝下一轮承担意图翻译的执行者，恢复条件写进残余清单。
  受控坏件由 `p5-badcase-writer` 真实落盘，同一判读者判其失败并报出上次标题。
  坏件未落盘、被判合格或缺记录时记 incomplete。
  两项还须各自独立审查与测试结论、真实原件读回和下游交接；命令退出零不替代这些效果。
- **索引偏差**: 索引 P5 行的消费者列按原文保留，本卡「这一 Phase 怎么验收？」的「谁判」项给真实读者；
  索引要改由索引作者同批改，本卡不改索引。
