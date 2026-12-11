# Phase P6 — 拆包自带逐需求表模板与可复跑检查，先展示后送审

本文件写给本 Phase 的实施者、独立审查者与下一位拆包执行者；读完要能说清改哪几个文件、模板与检查器落在哪、用什么命令判它成立，以及哪几条事实还没接上。

> 写作标准只读 `skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；本文件不复述。
> 验收写法与档位只读 `docs/architecture/test-asset-governance-rules.md` 与 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。
> 卡内编号第一次出现就带人话名：R-22.1 是「给逐需求表一份可复制模板」、R-22.2 是「加可复跑的完整性检查」、R-22.3 是「写死先展示后送审」、R-22.4 是「收拢重复判据」、R-22.5 是「用本任务 57 条真演练」；R-14–R-22 是九组需求；P1–P6 是六个包（P1 共用机制、P2 展示、P3 旧改选择、P4 模块拆分、P5 旧改示范、P6 本包）；AC 是验收编号，FR 是功能编号，T 是任务编号，U 是未决轴，G1 是「5 条需求没有覆盖目标」的缺口编号，INT 是覆盖核对里的意图条目编号，D1–D5 是重复判据编号，W1–W5 是缺模板／没接线编号。

## 为什么现在做，依据是什么？

用户对拆包这件事的原话是「那么多文字，根本看不清」与「需求发现与交接闸彻底失败」（原件 `quality/evidence/raw-requirements/2026-12-11-user-feedback-gate-failure.md`、`…-format-and-modules.md`；答复 `quality/evidence/decision-log-refs/talk/05-intent-rejected.json`、`06-format-and-modules.json`）。P2 解决了「给用户看的两次展示」，本 Phase 解决「执行者自己写的那张表」与「谁来判它齐」。

现在做不到的四件（逐条可指到字节）：

1. **没有可复制模板**：技能第 7 条把表形推给 `skills/task-breakdown/references/逐需求五问审查表.md`（`SKILL.md:142-144`），而那份附件关于表形只有两句：「一条需求一行，五问结论与反证写在同一格」（`:23-24`）。没有列名、没有列序、没有骨架、没有一条填好的例子——本轮 57 条表的 11 列是当场发明的，换个人写就会变形。
2. **没有可复跑检查**：全仓 `grep -rn 'check-requirements-table'` → 0；唯一的检查器是 `quality/evidence/breakdown/check-table-v2.py`（266 行，把仓库路径、57 条、P1–P6 计数、G1 五节全写死），放在任务证据目录里，换个任务即失效；它此后只作历史读数，验收一律用新命令。
3. **「未展示不得送审」没有硬句**：第 9 条 ④（`SKILL.md:166`）只拦「方向审未回件／`sha256` 不匹配／findings 未处置 → 不交每包人话卡」，没有一句说「没给用户看就不许送审」。本轮就是这么错的：没展示拆包结果就去做方向审（R-22.3 原句）。
4. **同一判据五处复述**：问题陈述的格数与判据散在 `SKILL.md:20/90/96/97`、`references/问题陈述模板.md:10-26`、`references/逐需求五问审查表.md:11`、`references/拆包第0至9条正反例.md:23`，而唯一正本在 `skills/decision-log/templates/decision-log-template-v2.md:69-76` 与 `:81`（「这两块的条文全仓只在这里写一次」）；五问判法、验收四件、第 8 条差集判据、方向审 `ref`＋`sha256` 停手判据各还有一处复述（台账 D1–D5 在 `quality/evidence/build-code/P6/p6-converge-1/03-converge.md` §1.1）。

不修的后果：下一位执行者继续手工发明列、继续漏条、继续「先审后展示」；判据改一处漏四处；用户第三次读不清。

做成什么样：拆包技能自带一件可整块复制的 11 列模板（附件）、一条任何任务都能跑的命令（`node tools/cli/check-requirements-table.mjs`）、一句写在正文里的「先展示、后送审」，并且这些判据各只剩一处；本任务 57 条按模板重排后检查器 PASS／exit 0，六条反例各判红一次。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| P6-1（R-22.1） | 「技能提供一份逐需求表模板，一行一条需求，十格/五问/四件各有固定列；执行者按模板填，不再自由发挥」 | `quality/evidence/requirements/2026-12-11-requirement-intents.md:346-352` | 把「写表」从自由发挥变成填空：列名固定、顺序固定、有骨架可抄 | 拆包执行者｜写第 7 条那张表之前｜拿本任务 57 条与模板附件｜看到一张能整块复制、列名与顺序都不必再想的表｜不做：不改判据、不改五问内容 | T601 |
| P6-2（R-22.2） | 「有机器可查的完整性检查：行数等于需求数，缺行/重复/空列报错；检查结果随拆包交」 | 同上 `:353-359` | 写完不用靠人扫一眼：跑一条命令就知道漏没漏、空没空 | 拆包执行者与方向审者｜写完表、交卡前｜拿表文件与覆盖核对附录 A｜看到 `PASS／exit 0`，或逐条 `FAIL` 行点名缺哪列哪组｜不做：不新开阶段门 | T602、T604 |
| P6-3（R-22.3） | 「技能正文明确：先完整展示拆包结果，再自派方向审；未展示不得送审」 | 同上 `:360-366` | 审查对象必须是用户已看到的那一版；顺序错了审查再早也没用 | 拆包执行者｜第 9 条交卡前｜拿展示记录路径与第 9 条正文｜看到「先①展示、再②送审；无展示记录不得送审」写在正文｜不做：不改第 9 条①（P2 的展示段） | T603 |
| P6-4（R-22.4） | 「判据只在正文一处，references 只放模板与反例；重复段落删掉或改指」 | 同上 `:367-373` | 判据一处、模板另一处；改判据只改一处 | 拆包技能维护者｜改判据前｜拿正文与五份附件｜看到附件里只剩模板/反例/清单，判据句已改成指针｜不做：不改别的技能里的旧判据 | T604 |
| P6-5（R-22.5） | 「用本任务的 57 条需求按新模板重做一遍；检查通过；结果给用户看」 | 同上 `:374-380` | 改了技能必须真跑一遍，否则下次还是不会用 | 拆包执行者与用户｜本 Phase 验收时｜拿 57 条表与检查器｜看到重排件、PASS 读数、六条反例的红｜不做：不改 v2 原件 | T605 |

**版式口径一读（写清不留口头约定）**：R-22.1 的原句说「一行一条需求」，本轮 57 条表用的是「一条需求一节、节内 10 个字段」。本卡取后者，并把「一行」按「**一条需求一条记录**」读：用户已两次否决密表（`talk/05`、`06`），而「五问」「反证」「证据」三列每格都要写多句、要贴读数，表格行装不下。这条读法写进模板的「11 列怎么排」与四条反例，不只写在卡里。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`skills/task-breakdown/` 里有一份可整块复制的 11 列逐需求表模板（新附件）、一条可复跑的完整性检查（`tools/cli/check-requirements-table.mjs`）、一句「未展示不得送审」的硬约束；五处重复判据改成指针。
- **包级独立验收（用新检查器，不用旧一次性脚本）**：本任务 57 条按模板重排后跑 `node tools/cli/check-requirements-table.mjs <重排件> --ids-file <独立清单> --expect-count 57 --coverage … --gap-set …` 必须 `PASS`／exit 0；十条反例（含原六条，对应 C1–C6）各 exit 1；删一节再把另一节改成缺掉编号的**不等量替换**必须 exit 1。`check-table-v2.py` 只作历史读数保留，不再作为本包的验收证据。
- **非目标**：不改 P2 的展示段（第 0 条意图展示段、第 9 条①、`references/拆包第0至9条正反例.md` 的第 0 条段与第 9 条段）；不改 `#package-cards` 四样；不改规模表（理由见「未决事实」U8）；不改 `run-checks.mjs`、`check-stage-steps.mjs`（读器归检查器维护者）；不写 `spec.md`、不改 `phases/index.md`、不改 `decision-log.md`、不改其他包文件；不改 `build-plan`/`build-prd`/`phase-template`/`spec-plan` 里的旧拆包判据（U1）。
- **改动前**：第 7 条没有模板指针；五份附件里没有逐需求表模板；仓库没有拆包表检查命令；第 9 条没有「未展示不得送审」句；五处判据复述。
- **改动后**：附件新增一份 11 列模板（含骨架、一条示例、四条反例、自查命令）；第 7 条与「先读这张表」指过去；新命令六组判据、exit 0/1/2；第 9 条在 ① 之后写死「展示先于送审」；四处判据改指针；`skill-bundle.json` 与 `move-map.json` 登记；一份新契约测试盯住以上全部。
- **与相邻 Phase 的边界**：P2 未落盘时按当前 `SKILL.md` 第 9 条字节写，并在证据里记改前 `shasum -a 256`；P2 落盘后由同一实施者重读、只补 P2 段的差异，不重写 P2 段、不改第 0 条与第 9 条①。读 P2 卡 `phases/P2-breakdown-display.md` 的两套展示模板定稿（`:89-121` 的题头与三条硬约束），本卡只写「送审前必须有展示记录」，不重写展示模板；P2 卡的隐藏例外（`:33` 把「规模表」也列为 P6）本卡不接，见 U8；交给下一位拆包执行者的是模板文件、命令与正文。
- **主要风险**：改正文撞三份既有测试的硬字符串。替代走法：先把硬字符串抄成清单（见 T603「硬字符串」），逐条保留后再写新句；代价是多一轮对照，换来不同批修测试。
- **回退与恢复（四件）**：①**最小可撤单元**＝本卡写入集的 10 个文件（3 新增＋7 修改），按**一个提交**落盘，不夹别包改动；②**回退动作**＝对该提交执行 `git revert <本包提交>`（单提交回退；新增文件随 revert 一并移除，`move-map` 两条随之消失）；③**触发条件**＝三份既有测试按基线增红且同批修不回、模板/检查器 sha 与原型不同、十条反例有一条不红、或 `git diff --name-only` 出现写入集外文件；④**恢复判据**＝`npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 回到 31 passed，`node --test tests/contract/task-breakdown-wiring.test.mjs` 的 A1/A4/A5/A6/A7 仍绿（A2/A3/A8 按基线红不增），且 `git diff --name-only` 只含本包写入集 10 个路径。
- **下一步**：拆包技能维护者按本卡落地；落地后本任务「用 57 条跑一遍」的读数随卡交。**R-22.5 的最后一件事是主会话把同一版重排件与 PASS 读数展示给用户，回执落 `quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/display-receipt.md`（owner 主会话）；回执不在，R-22.5 记 incomplete，不记已兑现。**
- **动手前必读**：本卡「开始前读什么？」与「逐需求表模板与检查器的落地形状」两节。
- **未决事实**：
  - U1 跨技能旧拆包判据的删除/改指（Owner＝`build-plan`/`build-prd`/`phase-template`/`spec-plan` 各写主，即 P7/P9/P10；`SKILL.md:235` 原文点名）。本包不改，不冒充「判据已只剩一处」。
  - U2 `phases/index.md` 并入（Owner＝主会话）。
  - U3 本卡与 `spec.md` 的登记对照（Owner＝主会话，行锚按当前字节）：`spec.md:180` 已登记 **FR-P6-001**（一条覆盖 R-22.1–22.5）、`:211` 的 Trace 行登记 **AC-BREAKDOWN-002／T601／ORACLE-BREAKDOWN-002**、`:293` 是 AC-BREAKDOWN-002 正文。本卡五个任务共用这三个登记号（不另发明编号），但 **T602–T605 还没有各自的 Trace 行**，且 `spec.md:293-298` 的「证据」仍写旧的一次性脚本 `check-table-v2.py`（应为新命令）。两处都需主会话写 spec 时补齐/改指；`run-checks` 会因此报 P6 的 trace 缺口，属 U3，不是本卡缺陷。
  - U4 **G1：R-17.2、R-18.1、R-18.3、R-18.5、R-20.3 在覆盖核对附录 A 没有 INT 目标**（Owner＝覆盖核对记录者；恢复条件＝补 INT，或改成组级派生并在附录 A 注明）。影响：任何逐需求表的「覆盖目标含本节」检查跑到这 5 节必红 → 本 Phase 的检查器必须吃一份**具名缺口清单**（`--gap-set`）并要求格里写 `G1`，**不是跳过检查、也不是给这 5 节编目标**；恢复后从 `--gap-set` 移除即可，命令与断言不动。本卡不假装解决 G1；另：`--gap-set` 的缺口集合是**作者申报**，检查器只做三件（集合一致、格内写 `G1`、反查附录 A 确认真无目标），不替作者判定哪个才是真缺口。
  - U5 「用户真看过展示」是运行时事实（Owner＝主会话）；本 Phase 只能做到「展示记录落盘＋送审前有检查记录」，不写「已展示给用户」。
  - U6 `build-skill-manifests --check` 基线 exit 1（Owner＝技能清单维护者）；本 Phase 不修，落地后重跑并记差异是否增加。
  - U7 `tests/contract/task-breakdown-wiring.test.mjs` 的 A2/A3/A8 基线红（Owner＝P1/P2 执行者）；本 Phase 只保 A1/A4/A5/A6/A7。
  - U9 **版式口径已定（2026-12-11）**：「一行一条需求」按「一条需求一条记录」读；依据是用户两次否决密表（`talk/05`、`06`）并确认 Markdown 分段格式。不再挂待确认；若用户后来要真表格行，模板与 C2/C6 同改。
  - U10 **送审前的运行时拦截**（Owner＝主会话＋检查器维护者，跨包）：本卡只做到「正文禁止句＋送审材料须指向展示记录」，`review --action=record` 还不消费展示记录；要做成「缺展示记录就拒绝派发」，得改审查入口，不在本包写集。
  - U8 P2 卡 `:33` 把「规模表」列为 P6，但 R-22 五条不含它、v2 §10.3 包 6 也不含（Owner＝主会话裁决）；本 Phase **不改规模表**，也不把它的验收算进本卡。

### 开工就绪表

每条命令写卡前真跑过（2026-12-11，工作树 `c08ee2bd`）；读数与退出码见「证据」列。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --short HEAD` | 0 | `c08ee2bd`（本卡写卡时基线） | 机器 | 计划负责人 |
| `test -f skills/task-breakdown/SKILL.md && test -d skills/task-breakdown/references` | 0 | 退出 0，文件与目录在 | 机器 | 计划负责人 |
| `grep -c '逐需求表模板' skills/task-breakdown/SKILL.md` | 1 | 改前命中 0：正文没有模板指针 | 机器 | 计划负责人 |
| `grep -rn 'check-requirements-table' --include=*.mjs --include=*.json .` | 1 | 改前命中 0：仓库没有这件 | 机器 | 计划负责人 |
| `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` | 0 | `Test Files 2 passed`／`Tests 31 passed` | 机器 | 计划负责人 |
| `node --test tests/contract/task-breakdown-wiring.test.mjs` | 1 | `pass 5 / fail 3`：A2、A3、A8（A1/A4/A5/A6/A7 绿） | 机器 | 计划负责人 |
| `node quality/evidence/build-code/P6/p6-converge-1/prototype/check-requirements-table.mjs quality/evidence/build-code/P6/p6-converge-1/drill/requirements-table.md --ids-file quality/evidence/build-code/P6/p6-converge-1/drill/requirement-ids.txt --expect-count 57 --coverage quality/evidence/requirements/2026-12-11-requirements-coverage-check.md --gap-set R-17.2,R-18.1,R-18.3,R-18.5,R-20.3 --repo <工作树> --task-root .`（cwd＝任务根） | 0 | 原型已跑：`结果：PASS`，exit 0；十条反例各 exit 1、等量替换 exit 1（`…/drill/check.txt`） | 机器 | 计划负责人 |
| `grep -c 'FR-P6-001' specs/clean-architecture-legacy-change-20261211/spec.md` | 2 | `spec.md:180` 定义行＋`:211` Trace 行，实测 2 | 机器 | 计划负责人 |
| `npx --no-install markdownlint-cli2 "skills/task-breakdown/SKILL.md" "skills/task-breakdown/references/*.md"` | 0 | `Linting: 6 file(s)`／`Summary: 0 error(s)` | 机器 | 计划负责人 |
| 人判：P2 是否已落盘（第 0 条与第 9 条① 的改后字节） | 读到 `specs/…/phases/P2-breakdown-display.md` 与 P2 已落盘 | 写卡时 P2 未落盘（`git status --short` 只有 `specs/` 未跟踪），本卡按「落盘后重读」写 | 人 | 主会话／P2 执行者 |

> 本表读数在 2026-12-11 12:3x 按当前字节重算（HEAD 仍 `c08ee2bd`；`spec.md` 已落盘，故新增一行 spec 登记读数）。P4 的就绪表不在本包写集，本包不改；此处只重算本卡的九行，避免拿旧期望当现状。

## 这一 Phase 给谁用，什么时候用？

> `p6-breakdown-writer`（本 Phase 实施者）｜开发完成后第一次照新模板写逐需求表时｜拿 `quality/evidence/breakdown/2026-12-11-requirements-table-v2.md` 的 57 条与覆盖核对附录 A｜看到一张 11 列齐、能整块复制的表，和一条 `PASS／exit 0` 的检查读数｜不做什么：不改判据、不改展示段、不改别的包文件。

## 路径按哪个根读（写卡与实现都用这一条）

- 仓内路径（`skills/`、`tests/`、`tools/`、`docs/`、`specs/`、`workflows/` 开头）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-legacy-change-20261211`。
- `quality/` 开头的路径相对任务材料根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-legacy-change-20261211/`；本轮原型与演练都在该根下 `quality/evidence/build-code/P6/p6-converge-1/`（`prototype/`、`drill/`）。
- 卡里出现的相对路径都按这两条解析，不按「当前目录」猜。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/task-breakdown/SKILL.md:19-24`、`:87-98`、`:140-147`、`:157-172`、`:267-284` | 确认要改的五处位置与要保留的原句 | 改前、改后各一次 |
| `skills/task-breakdown/references/` 五份附件（共 204 行） | 判据收拢的四处落点（D2–D4）与「另立新文件」的边界 | 改前 |
| `skills/task-breakdown/skill-bundle.json`（6 个文件） | 加附件必须同批改，否则 A6 红 | 改前、改后 |
| `docs/architecture/move-map.json:11072` 邻域 | 新文件登记条目的字段形状（照已有 `拆包第0至9条正反例.md` 条目写） | 改前 |
| `tests/contract/task-breakdown-wiring.test.mjs:263-270`（A6）、`:100-105`（A1） | A6 判 bundle 集合相等；A1 判四份附件可读 | 改前、改后 |
| `tests/contract/p6-task-breakdown-mandatory.test.mjs:31-85` | 三张表的硬字符串与第 9 条 ①②③④ 的断言 | 改前、改后 |
| `tests/contract/task-breakdown-requirements-handoff.test.mjs:114-165` | 第 0 条与闸节的硬字符串（本卡不碰第 0 条，但跑它证明没碰坏） | 改后 |
| `quality/evidence/build-code/P6/p6-converge-1/03-converge.md` | 十一格卡、J1–J8 已定判断、D1–D5 台账、U1–U8 | 开工前 |
| `quality/evidence/build-code/P6/p6-converge-1/prototype/` | 模板草案与检查器原型（实现者逐字节落地，不重写） | T601/T602 前 |
| `quality/evidence/build-code/P6/p6-converge-1/drill/` | 57 条重排件、六条反例夹具、检查日志（T605 的基线） | T605 前 |
| `specs/clean-architecture-legacy-change-20261211/phases/P2-breakdown-display.md:89-121`、`:163-170` | 展示记录的题头、① 的字面量、②–④ 的硬字符串 | 改前 |

## 每个文件由谁改，先做什么？

- **新增**：`skills/task-breakdown/references/逐需求表模板.md`、`tools/cli/check-requirements-table.mjs`、`tests/contract/p6-requirements-table.test.mjs`。
- **修改**：`skills/task-breakdown/SKILL.md`、`skills/task-breakdown/references/问题陈述模板.md`、`skills/task-breakdown/references/逐需求五问审查表.md`、`skills/task-breakdown/references/根因影响验收清单.md`、`skills/task-breakdown/references/拆包第0至9条正反例.md`（只第 1、8 条段）、`skills/task-breakdown/skill-bundle.json`、`docs/architecture/move-map.json`（只追加两条）。
- **禁止改动**：`skills/task-breakdown/SKILL.md` 的第 0 条段与第 9 条①（P2 的展示段）、`references/拆包第0至9条正反例.md` 的第 0 条段与第 9 条段（P2）、`#package-cards`、规模表、`references/存在性判据.md`；`workflows/make-decision/SKILL.md`、`workflows/build-plan/**`、`workflows/build-prd/**`、`skills/spec-plan/**`（U1）；`tools/cli/run-checks.mjs`、`tools/cli/check-stage-steps.mjs`；`spec.md`、`phases/index.md`、`decision-log.md`；其他包目录与材料；`quality/evidence/breakdown/` 下的任何原件（v2 表与一次性脚本只读）。

逐文件责任：

- `skills/task-breakdown/SKILL.md`：唯一 writer 本 Phase 实施者；consumer 是下一位拆包执行者与现有读器（`check-stage-steps.mjs` 认「第 9 条 停止条件与方向审」节与 ①②③④）；依赖输入是改前字节 `8684848f…`（P2 落盘后重读）与两份既有测试的硬字符串。T601→T602→T603→T604 四段串行改同一文件（T602 与 T603 都往第 9 条 ④ 追加，T602 先加「交卡前跑检查」，T603 再加「展示记录缺节/`table-check.txt` 不是 `PASS` 同样停在④」），后写者先读前写者字节。
- `skills/task-breakdown/references/逐需求表模板.md`：唯一 writer 本 Phase 实施者；consumer 是拆包执行者与检查器文档；输入是原型 `quality/evidence/build-code/P6/p6-converge-1/prototype/逐需求表模板.md`（原型 sha256 `0d3231c9…`；落地版最终 `344eb047…`。原型有真缺陷，落地版被修正，不再要求逐字相等；差异写进 `08-selfcheck`）。
- `tools/cli/check-requirements-table.mjs`：唯一 writer 本 Phase 实施者；consumer 是拆包执行者、方向审者与新契约测试；输入是原型 `prototype/check-requirements-table.mjs`。
- `skill-bundle.json`：唯一 writer 本 Phase 实施者（只加一行）；consumer 是 `task-breakdown-wiring.test.mjs` 的 A6 与技能解析器。
- `docs/architecture/move-map.json`：唯一 writer 本 Phase 实施者（只追加两条）；consumer 是目录职责登记；与别包无交集。
- `tests/contract/p6-requirements-table.test.mjs`：唯一 writer 本 Phase 实施者。

- **读集**：本卡、`03-converge.md`、`01-intent-gate.md`、上面「开始前读什么？」表里的全部路径。
- **定序写主**：`SKILL.md` 由本 Phase 实施者一人串行（T601→T603→T604）；与 P2 的交接按 v2 §10.2（P1→P2→P6），本 Phase 开工前重读 P2 字节并记 `shasum`。
- **接口符号清单**：共享符号只有 Markdown 锚点 `#breakdown-method`、`#package-cards`、`#stop-conditions`、`#scale-required`（都不新增、不改名）与新命令名 `check-requirements-table`；没有导出的 JS 符号。
- **合并责任**：本 Phase 实施者提交；冲突回原 writer 串行，不建第二协调账本。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不存进度。

## 逐需求表模板与检查器的落地形状（T601/T602 共用，写给执行者与读器）

**模板**：`skills/task-breakdown/references/逐需求表模板.md`，固定为「标题＋六节」（共 7 个 `#`/`##` 标题），顺序不动：

```text
# 逐需求表模板
## 11 列怎么排            ← 一张 11 行表：序号｜列名（逐字）｜写什么｜不合格的样子；末尾写「一行一条需求＝一条需求一条记录」的口径与理由
## 可复制骨架             ← 一个 ```text 块，节标题＋10 个 `- **列名**：` 行，占位符用 <…>
## 一条示例（示例场景，不是本任务证据）  ← 一条填满的 11 列
## 四条反例               ← 空列／五问写 ✓ 串／反证写成失败条件／覆盖借别组
## 填完怎么自查           ← 一条 `node tools/cli/check-requirements-table.mjs …` 命令＋期望 `PASS`／exit 0＋六组判据一句话
## 本件不写什么           ← 判据、五问问句、验收四件、包级拆并判据各指回哪里
```

**11 列（逐字，顺序不动）**：需求（节标题）｜包｜谁/场景｜现在怎么坏｜存在性｜成功判据｜失败/反例｜证据｜五问｜反证｜覆盖。列名与顺序取本轮 57 条表（`2026-12-11-requirements-table-v2.md`），**不改名**——改名等于让已跑过的 57 条全部失效。

**检查器**：`tools/cli/check-requirements-table.mjs`，接口与退出码：

```text
node tools/cli/check-requirements-table.mjs <table.md> --ids-file <独立需求清单>
  [--expect-count 57] [--coverage <覆盖核对的附录 A 文件>]
  [--gap-set R-17.2,R-18.1,…] [--packages P1=13,P2=12,…]
  [--repo <工作树>] [--task-root <任务材料根>]
--ids-file 是必需输入：清单来自需求原件（不是从被检表里抄），只给 --expect-count 时「漏一条再补一条」仍会 PASS
exit 0 通过；exit 1 不通过（逐条 `[table-check] FAIL …` 行）；exit 2 用法错误
```

六组判据（每组一行报告，不合并成一句）：

| 组 | 判什么 | 典型 FAIL 行 |
| --- | --- | --- |
| C1 行数／集合 | **必须给** `--ids-file`（独立清单）；缺清单直接 FAIL；`--expect-count` 只作交叉核对；节数＝期望；给了清单时逐条比对；重复节报错；像需求节却不是「编号＋一句名」的 `##` 标题报错 | `C1 未声明需求数：必须给 --expect-count 或 --ids-file` |
| C2 列齐 | 每节 11 列齐、列名逐字、列序一致；无未知列、无重复列；节标题有内容 | `C2 R-14.1 缺列：反证` |
| C3 空列 | 空值，或去掉标点与空白后**整格就是**占位词（无／待定／同上／见上／略／后续补／本次执行／见上文／TBD／N/A） | `C3 R-14.1.证据=占位词` |
| C4 反证不是失败条件 | 必须写「推翻」＋一条读数；出现「失败条件／就失败／没做到」等措辞即报 | `C4 R-14.1 写成验收失败条件（含「就失败」）` |
| C5 覆盖目标含本节 | 引用的 INT 在附录 A 存在且目标集合含本节；标「组级」时必须写出组范围（`R-a.b..R-c.d 组`）且本节落在范围内（只写「组级」两字不豁免）；0 目标节必须写 `G1` 并进 `--gap-set`，而 `--gap-set` 里每一节都要**反查附录 A 确认真无目标**、且格内不引 INT（作者自报不算） | `C5 R-14.1 引用的 INT-FEEDBACK3-005 目标不含本节，又没标「组级」` |
| C6 五问 | 五问按「问题：存在：根因：影响：消失：」齐、逐问有依据、不得用 ✓、不得全表同串 | `C6 R-14.1 用 ✓ 代替依据` |

另有「证据行锚存在性」一组：证据列的 `路径#L行` 必须能打开且行号不超文件行数。

**检查结果随拆包交**：落到展示记录同目录的 `table-check.txt`（命令原文＋原输出＋退出码），第 9 条 ④ 把它列为交卡前的停手项。

## 每张任务卡怎么写？

### T601：给逐需求表一份可整块复制的 11 列模板，正文指过去

为什么做：第 7 条把表形推给一份只写了两句的附件（`SKILL.md:142-144` → `逐需求五问审查表.md:23-24`），执行者只能自己发明列；本轮 57 条表的 11 列就是临场发明的，换人写就变形（R-22.1）。
谁在什么时候用：`p6-breakdown-writer`（本 Phase 实施者）｜开发完成后第一次写逐需求表时｜拿本任务 57 条与覆盖核对附录 A｜看到一张能整块复制、列名与顺序固定的表｜不做什么：不改判据、不改五问问句。
交付什么：新附件 `references/逐需求表模板.md`（标题＋六节，见「落地形状」）；`SKILL.md` 第 7 条与「先读这张表」各加一条指针；`skill-bundle.json` 加一行。失败信号：模板里出现「判法：」或逐格判法条文（允许「不合格的样子」列与四条反例）；11 列改名或改序；正文没有指针；bundle 没加。
不做什么：不碰第 0 条、第 9 条（T603 负责）、`#package-cards`、规模表；不改五问附件的内容（T604 负责）。
前置：读原型 `prototype/逐需求表模板.md` 与 `03-converge.md` 的 J1/J2；改前跑基线：`npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`（期望 0）与 `node --test tests/contract/task-breakdown-wiring.test.mjs`（期望 1，记 A2/A3/A8 三条既有红）。
怎么做：

1. `cp` 原型 `quality/evidence/build-code/P6/p6-converge-1/prototype/逐需求表模板.md` 到 `skills/task-breakdown/references/逐需求表模板.md`；落盘后两边各跑 `shasum -a 256` 并列记进证据，原型 `0d3231c9…`、落地版 `344eb047…`；原型有真缺陷，落地版被修正，不再要求逐字相等；差异写进 `08-selfcheck`。
2. `SKILL.md:23` 后加一行（列表项原文）：「- 逐需求表 11 列模板（骨架、一条示例、四条反例）：references/逐需求表模板.md。」
3. 第 7 条（`SKILL.md:143-144`）在「问句与表形见 references/逐需求五问审查表.md」后加一句：「整张表的 11 列、骨架与四条反例见 references/逐需求表模板.md；填完跑 node tools/cli/check-requirements-table.mjs <表路径> …，期望 [table-check] 结果：PASS。」
4. `skill-bundle.json` 的 `files` 数组加 `"references/逐需求表模板.md"`（位置按字典序排在 `逐需求五问审查表.md` 前后均可，A6 只比集合）。
5. 先落测试再跑 RED：`tests/contract/p6-requirements-table.test.mjs` 的第 1 组（标题＋六节、11 列逐字、骨架、四反例、正文指针、bundle 含新路径）在改前字节上必须**断言失败**（不是「测试文件不存在」）。
硬字符串（本任务别处已冻结，改后必须仍在）：第 0 条段的 `一次展示全部需求四行`、`逐条确认`、`完成信号（两条）`、`全部需求的四行齐`、`用户确认原答`、`未确认[^。]*不进第 1 条`；`开工先读两份原件`、`两份原件都 active 后`、`核头字段与版本`、`requirements-discovery-gate`、`判法只读正本`、`不复述`、`coverage-check.md`、`登记不是放行`、`不开工`、`四种反例必须停`、`轻档`、`S1–S4`、`不减件`、`S1–S8`；规模表 10 行与 `第 9 条 停止条件与方向审`、`①②③④`。
怎么验收：AC-BREAKDOWN-002；命令 `npx vitest run tests/contract/p6-requirements-table.test.mjs`，RED 时第 1 组断言失败、GREEN 时 exit 0；同批 `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 必须 0。
证据：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-1/`（模板 sha 与原型对照、测试 RED/GREEN 原输出、`grep` 指针读数）。
下游（含何时停）：T602 读本任务落地的模板与命令名；T605 用落地后的模板重排 57 条。模板与原型 sha 不同、或 A6 红未修时停，回本任务修，不往下走。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T601
- **来源 / FR / AC**：逐需求表模板；来源 R-22.1（`…-requirement-intents.md:346-352`）；FR-P6-001（spec 已登记）；AC-BREAKDOWN-002
- **输入**：`skills/task-breakdown/SKILL.md` 改前字节（`8684848f…`）、`skill-bundle.json`（`a41f398e…`）、原型 `prototype/逐需求表模板.md`、两份既有测试；producer＝本卡，consumer＝T602/T605 与下一位拆包执行者
- **文件 / 符号**：新增 `skills/task-breakdown/references/逐需求表模板.md`（非代码文件，符号：N/A — 对外只有 Markdown 标题与列名）；`skills/task-breakdown/SKILL.md`（`#breakdown-method` 第 7 条与「先读这张表」）；`skills/task-breakdown/skill-bundle.json`（`files` 数组）；新增 `tests/contract/p6-requirements-table.test.mjs`（测试标签 `ORACLE-BREAKDOWN-002`）
- **动作**：落模板八节、补两条指针、bundle 加一行、写模板形状断言测试
- **使用场景**：`p6-breakdown-writer`｜开发完成后第一次写逐需求表时｜`quality/evidence/requirements/2026-12-11-requirement-intents.md` 的 57 条与覆盖核对附录 A｜看到一张能整块复制、列名与顺序都不必再想的表｜不做什么：不改判据、不改五问问句
- **输出 / 失败**：输出＝模板文件＋正文指针＋bundle 一行；失败＝模板含判据、列改名改序、正文无指针、bundle 未加、A6 红
- **边界 / 禁止改动**：第 0 条、第 9 条、`#package-cards`、规模表、五问附件、`run-checks`、spec/index/decision-log、其他包
- **依赖**：P2（只影响重读字节，不阻本任务；P2 未落盘时按当前字节写并记 sha）
- **测试层级 / 技能**：contract（静态断言）；技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**：正例＝本任务 57 条表；反向用例＝模板里写判据正文、11 列改名、正文无指针
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/p6-requirements-table.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0
- **RED 目标失败**：`ORACLE-BREAKDOWN-002` 在改前字节上必须失败（模板文件不存在、正文无 `逐需求表模板` 指针）
- **GREEN 判定器**：ORACLE-BREAKDOWN-002；断言位置＝`tests/contract/p6-requirements-table.test.mjs`＋人读协议＋判者 `p6-breakdown-judge`
- **证据**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-1/`
- **覆盖上限**：不判「执行者按模板写得更好」；那只能由第 9 条方向审与人读判
- **停止 / 恢复**：模板与原型 sha 不同、A6 红未修、既有测试红即停，按硬字符串清单补回；找不到原句时保真实错误与改前字节，回本任务修
- **完成**：前置＝门禁命令真跑、退出码与首行输出留证；完成条件＝模板标题＋六节齐且与原型 sha 相同、正文两处指针在、bundle 含新路径、A6 绿、独立判者接受；未验项＝U1/U3/U8

### T602：加一条任何任务都能跑的逐需求表完整性检查

为什么做：写完不知道有没有漏条，只能靠人看；唯一的检查器是写死 57 与仓库路径的一次性脚本（`check-table-v2.py`），换任务即失效（R-22.2）。
谁在什么时候用：`p6-breakdown-writer`｜写完表、交卡前｜拿表文件与附录 A｜看到 `PASS／exit 0` 或逐条 `FAIL`｜不做什么：不新开阶段门。
交付什么：`tools/cli/check-requirements-table.mjs`（六组判据＋证据行锚，exit 0/1/2）；第 9 条 ④ 加一句「交卡前跑它，读数随展示记录交」；`docs/architecture/move-map.json` 加两条登记。失败信号：检查器缺组、退出码不对、写死任务路径、把判据并进 `run-checks`。
不做什么：不改 `run-checks.mjs`/`check-stage-steps.mjs`；不删 `check-table-v2.py`（证据只读）；不改表格式。
前置：T601 落地（模板的「11 列怎么排」表是列名的**文档源**；检查器与重排脚本各有一份常量，由本任务新增的交叉比对断言盯住三者一致）。
怎么做：

1. `cp` 原型 `quality/evidence/build-code/P6/p6-converge-1/prototype/check-requirements-table.mjs` 到 `tools/cli/check-requirements-table.mjs`；落盘后 `shasum -a 256` 两边并列，必须都是 `ec2aadb3f1e878daf42ed0e12c1c1e31c7609317e4db834853fec4efa1f84e78`。
2. `node tools/cli/check-requirements-table.mjs --help` → exit 0，打印用法。
3. 对 T605 的 57 条重排件跑一次：`--ids-file quality/evidence/build-code/P6/p6-converge-1/drill/requirement-ids.txt --expect-count 57 --coverage quality/evidence/requirements/2026-12-11-requirements-coverage-check.md --gap-set R-17.2,R-18.1,R-18.3,R-18.5,R-20.3 --repo <工作树> --task-root .`（cwd＝任务根） → 期望 `PASS`／exit 0（表与附录 A 用任务根相对路径，`node` 用工作树路径，不混两个根）。
4. 第 9 条 ④（`SKILL.md:166`）在原有停手项后追加一句：「交卡前跑 node tools/cli/check-requirements-table.mjs，读数（PASS／FAIL 行与退出码）落到展示记录同目录的 table-check.txt；不是 PASS 不得交卡。」（该句属本包拥有的 ④ 段，不动 ①②）。
5. `move-map.json` 的 `entries` 末尾追加两条，字段照 `:11072` 那条逐项给齐：`source`、`destination`、`status`、`role`、`responsibility`、`owner`、`consumer`、`module_consumers`（无则 `[]`）、`named_data_readers`（无则 `[]`）、`delete_condition`、`retention_basis`：`skills/task-breakdown/references/逐需求表模板.md`、`tools/cli/check-requirements-table.mjs`；`status: "add"`、`role: "production"`、`owner: "task-breakdown 方法维护者"`（检查器写「拆包技能维护者与检查器维护者」）、`consumer` 写真实读方（正文/测试/执行者）、`delete_condition` 写「正文不再指向且无执行者读取后」。
6. 测试第 2 组：`--help` exit 0；三条正例（3 节最小表）exit 0；六条反例各 exit 1 且输出含对应 `C1…C6`；断言源码含 `select`/无 `run-checks` 引用；断言第 9 条 ④ 含 `table-check.txt`。
硬字符串（第 9 条 ②③④ 现有，改后必须仍在）：`自派独立上下文`、`ref`、`sha256`、`四态`、`停手项与交卡`、`sha256[^。]*不匹配[^。]*不交`、`①`–`④`、`一次完整展示拆包结果`。
怎么验收：AC-BREAKDOWN-002；命令 `npx vitest run tests/contract/p6-requirements-table.test.mjs`（第 2 组）＋真跑 `node tools/cli/check-requirements-table.mjs …` 两条（正例 exit 0、反例 exit 1）。
证据：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-2/`（正例读数、六条反例读数、`--help` 输出、sha 对照）。
下游（含何时停）：T605 用落地后的命令重跑 57 条与六条反例；检查器与原型 sha 不同、或反例有一条不红时停，回本任务修。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T602
- **来源 / FR / AC**：可复跑完整性检查；来源 R-22.2（`:353-359`）；FR-P6-001；AC-BREAKDOWN-002
- **输入**：原型 `prototype/check-requirements-table.mjs`、T601 的模板、`move-map.json`（`:11072` 条目形状）、附录 A；producer＝本卡，consumer＝T605 与拆包执行者
- **文件 / 符号**：新增 `tools/cli/check-requirements-table.mjs`（无导出符号，唯一入口是 CLI `main`，判据见 `--help`）；`skills/task-breakdown/SKILL.md`（第 9 条 ④）；`docs/architecture/move-map.json`（`entries` 两条）
- **动作**：落检查器、`--help` 自检、跑正例、④ 加交卡前跑检查、登记两条、写第 2 组断言
- **使用场景**：`p6-breakdown-writer`｜写完表、交卡前｜`quality/evidence/build-code/P6/p6-converge-1/drill/requirements-table.md` 与附录 A｜看到 `PASS`／`exit 0`，或逐条 `FAIL` 行点名缺哪列哪组｜不做什么：不新开阶段门
- **输出 / 失败**：输出＝新命令＋④ 的停手句＋两条登记；失败＝缺组、退出码错、写死路径、并进 run-checks、反例不红
- **边界 / 禁止改动**：`run-checks.mjs`、`check-stage-steps.mjs`、`check-table-v2.py`、表格式、第 9 条①②
- **依赖**：T601
- **测试层级 / 技能**：contract（子进程真跑＋退出码）；技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**：正例＝3 节最小表；反例＝缺列、空列、反证写成失败条件、覆盖借别组、少一节、五问 ✓ 串
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/p6-requirements-table.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0
- **RED 目标失败**：`ORACLE-BREAKDOWN-002` 在 T601 字节上必须失败（`tools/cli/check-requirements-table.mjs` 不存在，子进程 spawn 报 ENOENT）
- **GREEN 判定器**：ORACLE-BREAKDOWN-002；断言位置＝`tests/contract/p6-requirements-table.test.mjs`＋人读协议＋判者 `p6-breakdown-judge`
- **证据**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-2/`
- **覆盖上限**：不判「表内容对不对」；只判表内一致，结论对错归第 9 条方向审
- **停止 / 恢复**：反例有一条不红即停，回检查器补组；不许改反例夹具迁就检查器
- **完成**：前置＝`--help` 与两条真跑留证；完成条件＝五组＋证据行锚各有 FAIL 行、六反例各红一次、正例 0、登记两条在、独立判者接受；未验项＝U4/U6

### T603：第 9 条写死「先完整展示，再方向审；未展示不得送审」

为什么做：本轮没给用户看拆包结果就去做方向审；正文只有 ①→② 的编号先后，没有一句嘴上的硬约束（R-22.3）。
谁在什么时候用：`p6-breakdown-writer`｜第 9 条交卡前｜拿展示记录路径与审查原件｜看到「先①展示、再②送审；无展示记录不得送审」｜不做什么：不改第 9 条①。
交付什么：第 9 条在 ① 之后加一段「展示先于送审」的硬约束；② 补一句「审查对象必须是用户看到的那一版」；④ 的停手项含展示记录与 `table-check.txt`。失败信号：只写编号先后、没有禁止句；把禁止句塞进①（那是 P2 的段）；②③④ 丢掉既有字面量。
不做什么：不改 ① 的正文与四样；不改 ③ 的四态；不改前置编排第 4 段（T604 的 D5）；不改展示记录题头（P2）。
前置：P2 落盘后重读 `SKILL.md` 第 9 条（记 `python3 -c` 切片读出的原句）；先跑 `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs` 记基线 0。
怎么做：

1. 在第 9 条 ① 段之后、② 段之前插入（不并入①、不改①的字）：

   ```text
   **展示先于送审（硬约束）**：必须先按①完成一次完整展示并把展示记录落盘（`quality/evidence/breakdown/<task>-display.md`），再按②派方向审；
   没有展示记录、或记录缺①要求的节，不得送审；送审即判本条未完成，退回①补展示，不拿审查结论顶展示。
   展示记录里的 `ref` 与 `sha256` 必须与送审材料指向同一版；对不上即停，先补齐同一版再派审。
   ```

2. ② 段首句后加一句：「方向审的审查对象是用户已看到的那一版（同一 ref 与 sha256），不是改后的草稿。」
3. ④ 段在原有停手项后追加：`展示记录缺节、table-check.txt 缺或不是 PASS，同样停在④。`
4. 不改 `：168` 的「方向审只执行一次」段与 ③ 的四态句。
怎么验收：AC-BREAKDOWN-002；`npx vitest run tests/contract/p6-requirements-table.test.mjs`（第 3 组：正文含「展示先于送审」「不得送审」「展示记录」三处字面、且该段位置在 ① 之后 ② 之前）＋ `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs` 必须 0（AC-P6-003 的 ①–④ 断言不破）。
证据：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-3/`（改前改后切片、RED/GREEN、① 与 ②③④ 的字节对照）。
下游（含何时停）：方向审者与下一位拆包执行者读新句；P2 的 `p2-result-display.test.mjs` 若新增硬字符串，先补进本任务清单再改。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T603
- **来源 / FR / AC**：先展示后送审；来源 R-22.3（`:360-366`）；FR-P6-001；AC-BREAKDOWN-002
- **输入**：P2 落盘后的第 9 条字节、P2 卡 `:163-170` 的字面量清单；producer＝本卡，consumer＝方向审者与下一位拆包执行者
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`（第 9 条 ① 之后、②③④；Markdown 锚点 `#breakdown-method`，符号：N/A — 非代码文件）
- **动作**：插入硬约束段、② 补一句、④ 追加停手项
- **使用场景**：`p6-breakdown-writer`｜第 9 条交卡前｜`quality/evidence/breakdown/2026-12-11-requirements-table-v2.md` 的 57 条与展示记录路径｜看到「先①展示、再②送审；无展示记录不得送审」写在正文｜不做什么：不改第 9 条①
- **输出 / 失败**：输出＝三段正文改动；失败＝只写顺序、没有禁止句、改动落到①、丢既有字面量
- **边界 / 禁止改动**：第 9 条①、第 0 条、`#package-cards`、展示记录题头、`：168` 的一次性审查段、③ 四态句
- **依赖**：T601（同文件串行，先 T601 后本任务）；P2 落盘（重读字节）
- **测试层级 / 技能**：contract（静态断言）＋人读；技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**：正例＝本任务第 9 条改后段；反向用例＝只有「①②③④」而无禁止句、禁止句写进①
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/p6-requirements-table.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0
- **RED 目标失败**：`ORACLE-BREAKDOWN-002` 在 T601/T602 字节上必须失败（「展示先于送审」字面不存在）
- **GREEN 判定器**：ORACLE-BREAKDOWN-002；断言位置＝`tests/contract/p6-requirements-table.test.mjs`＋人读协议＋判者 `p6-breakdown-judge`
- **证据**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-3/`
- **覆盖上限**：**不判「运行时真的拦住了先审后展示」**——没有运行时门禁，见 AC-BREAKDOWN-002 未验行
- **停止 / 恢复**：`p6-task-breakdown-mandatory` 任一例红即停，按字面量清单补回；不许改那三份测试迁就本段
- **完成**：前置＝基线 0 与改后 0 各留原输出；完成条件＝三处字面在、位置在①之后②之前、既有测试绿、独立判者接受；未验项＝U5

### T604：把五处重复判据改成指针（D1–D5），判据只留正文与内核

为什么做：同一判据散在正文与四份附件里，改一处漏一处；本轮已定位 5 处（D1–D5，见 `03-converge.md` §1.1），且问题陈述的格数在正文说「八格」、模板给「十格」，读者必须自己猜（R-22.4）。
谁在什么时候用：`p6-breakdown-writer`｜改判据前｜拿正文与五份附件｜看到附件只剩模板/反例/清单，判据句变指针｜不做什么：不改别技能里的旧判据（U1）。
交付什么：`SKILL.md` 四处口径统一为「八要素（八格）」＋`:90` 补「该件另加两列共十格」；`问题陈述模板.md` 删逐格判据改指针；`逐需求五问审查表.md` 五条判法改指针；`根因影响验收清单.md` 验收四件改指针；`拆包第0至9条正反例.md` 第 8 条删判据半句；前置编排第 4 段改指针。失败信号：删了判据却没留指针；改了 `:184` 规模表里的「八格」（既有测试冻结）；动了 P2 的第 0 条段与第 9 条段。
不做什么：不改 `存在性判据.md`（三态本来就该在附件）；不删任何格；不改五问问句本身；不改 `#package-cards`。
前置：T603 完成（同文件串行）；先抄一份「现在长什么样」的切片作对照。
怎么做（逐条落点，替换后的句子可直接粘贴）：

1. **D1a** `SKILL.md:20`：把「- 问题陈述八格模板：」改成「- 问题陈述八要素（八格）模板：」。
2. **D1b** `:90`：把「八格与填写顺序见 references/问题陈述模板.md。」改成「八要素（八格）与填写顺序见 references/问题陈述模板.md；该件另加『需求』『意图翻译』两列，合计十格。」
3. **D1c** `:96`：`**做完长什么样**：八格齐，` → `**做完长什么样**：八要素（八格）齐，`。
4. **D1d** `:97`：`八格缺格却写已填` → `八要素（八格）缺格却写已填`。
5. **D1e**（同上）执行后自查：`grep -c '判法：\|不算问题陈述' 问题陈述模板.md` 应为 1（只剩「只把原句换个说法」那一条）。
6. **D2** `逐需求五问审查表.md:11-15`：五条「判法：…」改成「判法见 SKILL.md 第 1 条／第 2 条／第 3 条／第 4 条／第 6 条」，保留问句名；表形段末加一句「整张表的 11 列见 references/逐需求表模板.md」。
7. **D3** `根因影响验收清单.md:24`：验收四件那句改成「问题消失验收的四件只读内核『验收四件』段，本件不复制；本件只留反证登记位（每条主因旁一格，写『若被推翻看什么读数』）」。
8. **D4** `拆包第0至9条正反例.md:57`（第 8 条正例）：现文字是「两个方向各有一行差集结果，为空时才写「完整」；非空时那个行里写着缺哪个编号；判据见 SKILL.md#breakdown-method 第 8 条。」把前半句判据收成「照第 8 条算两个方向」，保留后面读到的现象，改成：「正例：按第 8 条把源−覆盖与覆盖−源各算一遍，两行都写 ∅；非空时那行写缺哪个编号；判据见 SKILL.md#breakdown-method 第 8 条。」**只动第 1、8 条段，第 0 条与第 9 条段是 P2 的。**
9. **D5** `SKILL.md:279`：**只加指针、不删停句**——保留原句「读第 9 条产出的方向审 ref 与其 sha256；缺件或 sha 不匹配即停，不派发。」（`tests/contract/p6-task-breakdown-mandatory.test.mjs:83-84` 冻结了「第 9 条产出的方向审 ref」与「sha 不匹配即停」两处字面，删了必红；且「不派发」是派发侧动作，与第 9 条的「不交卡」不是同一条判据），在其后加一句「回件的判据（绑定、四态处置）只在第 9 条②③④，本节不复述。」
10. 测试第 4 组：断言四处旧判据字面**不再出现**（`判法：八格齐`、`判法：通过、失败、反例、证据`、`两个方向各有一行差集结果，为空时才写「完整」`、`问题消失验收写通过条件、失败条件`；D5 那条**不删**，另断言其后面出现了「只在第 9 条②③④」这句指针），且新指针字面**出现**；断言 `:184` 规模表那格仍含「八格」。
硬字符串：同 T601 清单，另加 `第 9 条 停止条件与方向审`（不得改名）、`#breakdown-package`、`#package-cards` 锚、`第 9 条产出的方向审 ref`、`sha 不匹配即停`（前置编排两句，`p6-task-breakdown-mandatory.test.mjs:83-84` 冻结）。
怎么验收：AC-BREAKDOWN-002；`npx vitest run tests/contract/p6-requirements-table.test.mjs`（第 4 组）＋ `npx vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 必须 0＋`node --test tests/contract/task-breakdown-wiring.test.mjs` 的 A1/A4/A5/A6/A7 仍绿。
证据：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-4/`（改前改后切片、旧字面 `grep -c` 由 1 变 0、指针字面由 0 变 1、五份附件行数变化）。
下游（含何时停）：拆包技能维护者后续改判据只改正文；跨技能旧判据交 U1 的各写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T604
- **来源 / FR / AC**：判据收拢；来源 R-22.4（`:367-373`）；FR-P6-001；AC-BREAKDOWN-002
- **输入**：T603 之后的 `SKILL.md` 字节（T602 已先往第 9 条 ④ 追加过检查句，按 T601→T602→T603→T604 的顺序读）、五份附件、`decision-log-template-v2.md:63-75`、内核「验收四件」段
- **文件 / 符号**：`skills/task-breakdown/SKILL.md`（`:20`、`:90`、`:96`、`:97`、`:279`）；`skills/task-breakdown/references/问题陈述模板.md`、`逐需求五问审查表.md`、`根因影响验收清单.md`、`拆包第0至9条正反例.md`（第 1、8 条段；符号：N/A — 非代码文件）
- **动作**：四处口径统一、五处判据改指针、删两处判据复述、补两条交叉指针
- **使用场景**：`p6-breakdown-writer`｜改判据前｜`skills/task-breakdown/SKILL.md` 与 `skills/task-breakdown/references/` 五份附件｜看到附件只剩模板/反例/清单，判据句已改成指针｜不做什么：不改别技能里的旧判据
- **输出 / 失败**：输出＝五处改指针＋四处口径统一；失败＝删判据没留指针、动 `:184`、动 P2 段、旧字面仍命中
- **边界 / 禁止改动**：规模表 `:181-192`、第 0 条段、第 9 条① 与第 9 条段（除 `:279` 的前置编排）、P2 的反例段、`存在性判据.md`、其他技能
- **依赖**：T603（同文件串行）
- **测试层级 / 技能**：contract（静态断言＋旧字面计数）；技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**：正例＝改后五处指针；反向用例＝把判据删掉不留指针、只改措辞不改指
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/p6-requirements-table.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`
- **预期退出码**：RED nonzero；GREEN 0
- **RED 目标失败**：`ORACLE-BREAKDOWN-002` 在 T603 字节上必须失败（五处旧判据字面仍命中、指针字面不存在）
- **GREEN 判定器**：ORACLE-BREAKDOWN-002；断言位置＝`tests/contract/p6-requirements-table.test.mjs`＋人读协议＋判者 `p6-breakdown-judge`
- **证据**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-4/`
- **覆盖上限**：只判本技能内；跨技能旧判据（`build-plan`/`build-prd`/`phase-template`/`spec-plan`）不在本任务，见 U1
- **停止 / 恢复**：既有测试红或 `:184` 被改即停，按清单补回；旧字面删不掉时保原文与失败读数，回本任务逐条核
- **完成**：前置＝旧字面 `grep -c` 基线读数留证；完成条件＝五处旧字面归 0、五处指针在、`:184` 未变、三份既有测试按基线不增红、独立判者接受；未验项＝U1

### T605：用本任务 57 条按模板重做一遍，检查器 PASS，六条反例各判红

为什么做：改完技能不演练，下次还是不会用（R-22.5 原句）；本轮已有可跑的原型与六条反例，但那是写卡时的读数，落地后的件必须重跑一次。
谁在什么时候用：`p6-breakdown-writer`｜T601/T602 落地后｜拿 57 条表、落地后的模板与命令｜看到 57 节 11 列齐、`PASS／exit 0`、六条反例各 exit 1｜不做什么：不改 v2 原件。
交付什么：57 条重排件（脚本只重排、逐格回读断言）、检查器 PASS 读数、六条反例各一条 FAIL 读数、一条**手写**的 11 列记录（证明模板能照抄）、一条把「反证」写成失败条件的坏例读数。失败信号：重排件与 v2 逐格不一致；检查器 PASS 但六条反例有一条不红；手写那条过不了检查器。
不做什么：不改 `2026-12-11-requirements-table-v2.md` 与 `check-table-v2.py`（只读）；不给 G1 五节编 INT 目标。
前置：T601、T602 落地（sha 与原型相同）。
怎么做：

1. 跑 `node quality/evidence/build-code/P6/p6-converge-1/drill/rebuild.mjs`，得到 57 节重排件与独立需求清单；若要落 `face-5/`，把脚本里的 `OUT` 改成 `face-5/requirements-table.md` 后再跑（否则脚本只写 `drill/`，门禁会读不到）。
2. 对重排件跑落地后的命令（带上 57／附录 A／G1 五节的 `--gap-set`）→ 期望 `PASS`／exit 0。
3. 对九条反例（`drill/fixtures/f1…f9`）与重复 ID 夹具 `f10-duplicate-id.md` 各跑一次 → 期望 exit 1，主因分别落在 C1/C2/C3/C4/C5/C6/C1/C3/C1/C1（一条改动可能同时触发多组 FAIL，按主因读）。
4. **不等量替换反例**：把重排件删掉一节、再把另一节改成缺掉的那个编号（总节数仍 57）→ 期望 exit 1 且 C1 点名「缺节／重复节」；这一条专门证明「只数字数」不够。
5. 坏例：把任一节的「反证」改成「如果没做到就失败」→ 期望 FAIL／exit 1 且点名 `C4`。
6. 把第 1–5 步的命令原文、原输出、退出码落到 `acceptance/AC-BREAKDOWN-002/face-5/`，汇总成 `table-check.txt`。
怎么验收：AC-BREAKDOWN-002；人工与机器双判：机器看五组退出码（0/0/1×6/0/1），人看「手写那条真不是复制的」（比对文字差异）。
证据：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/{rebuild.txt,table-check.txt,fixtures.txt,handwritten.md,handwritten-check.txt,bad-counter.txt}`。
下游（含何时停）：主会话收口后把重排件与 PASS 读数给用户看（R-22.5 的最后一件）；任一步退出码不符即停，回对应任务修，不改反例迁就检查器。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T605
- **来源 / FR / AC**：真实演练；来源 R-22.5（`:374-380`）；FR-P6-001；AC-BREAKDOWN-002
- **输入**：`2026-12-11-requirements-table-v2.md`（`33f9ab20…`）、附录 A、T601 模板、T602 命令、`drill/` 原件
- **文件 / 符号**：只写 `quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/`（证据目录，符号：N/A — 不写仓库源码）
- **动作**：重排 57 条、跑正例与六反例、手写一条、造一条坏例、留全量读数
- **使用场景**：`p6-breakdown-writer`｜T601/T602 落地后｜`quality/evidence/breakdown/2026-12-11-requirements-table-v2.md` 的 57 条与 `tools/cli/check-requirements-table.mjs`｜看到 57 节 11 列齐、`PASS`／exit 0、六条反例各 exit 1｜不做什么：不改 v2 原件
- **输出 / 失败**：输出＝五组读数与一条手写记录；失败＝重排件与 v2 不一致、反例不红、手写那条不过
- **边界 / 禁止改动**：v2 表、一次性脚本、G1 五节的目标、其他包证据
- **依赖**：T601、T602
- **测试层级 / 技能**：contract＋消费者运行（consumer-run）；技能 `skills/backend-testing/SKILL.md`
- **场景 / 夹具或服务**：57 条真实需求；六条反例夹具；一条手写；一条坏例
- **RED/GREEN 门禁命令**：`node /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-legacy-change-20261211/tools/cli/check-requirements-table.mjs quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/requirements-table.md --ids-file quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/requirement-ids.txt --expect-count 57 --coverage quality/evidence/requirements/2026-12-11-requirements-coverage-check.md --gap-set R-17.2,R-18.1,R-18.3,R-18.5,R-20.3 --repo /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-legacy-change-20261211 --task-root .`（cwd＝任务根）
- **预期退出码**：RED 目标失败时断言 nonzero（期望 1 实得 0）；GREEN 0＝重排件 0、六条反例各 1、手写 0、坏例 1，五组逐个核
- **RED 目标失败**：ORACLE-BREAKDOWN-002 的断言「`drill/fixtures/f4-counter-as-failure.md` 必须 exit 1 且输出含 `C4`」在夹具被改成合格句时必失败（断言 `exit 0 != 1`）；改前基线＝原型已跑出正例 0、六反例各 1（`drill/check.txt`）
- **GREEN 判定器**：ORACLE-BREAKDOWN-002；断言位置＝`tests/contract/p6-requirements-table.test.mjs`＋人读协议＋判者 `p6-breakdown-judge`
- **证据**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/`
- **覆盖上限**：不判「结果已给用户看」；那是主会话动作（U5），只交回执
- **停止 / 恢复**：任一步退出码不符即停；反例不红先查夹具是否被改，再查检查器；不许为了绿改反例
- **完成**：前置＝T601/T602 sha 对照；完成条件＝五组退出码全符、手写那条与 v2 文字不同且 PASS、坏例点名 C4、读数全留；未验项＝U5

## 这一 Phase 怎么验收？

### 验收 1：AC-BREAKDOWN-002 第 1 面——陌生人只拿模板就能填出一条合格记录（本面的手写件不得由本 Phase 执行者代写）

- **怎么验**：开发完成后，未参与实现的 `p6-template-writer` 只拿 `skills/task-breakdown/references/逐需求表模板.md` 与一条真实需求（R-22.4 的四件），照骨架填一条 11 列记录，再用模板里的「最小自查」命令跑一次（`--ids-file` 用自己那一节的编号、`--expect-count 1`；覆盖组需附录 A 才启用）。
- **测试数据从哪来**：`quality/evidence/requirements/2026-12-11-requirement-intents.md:367-373` 的真实四件；`2026-12-11-requirements-table-v2.md` 的 R-22.4 节作对照（不给他看）。不合成需求。
- **怎样算通过**：11 列齐、列名与顺序逐字一致、每条不合格项都能在模板「不合格的样子」列里找到依据；检查器对这份 1 节小表 exit 0；`p6-breakdown-judge` 写 `verdict.md`＝pass。
- **失败长什么样**：缺列或改列名；五问写成一句话；反证写成失败条件；证据写「见上」；模板里读不到「一行一条需求」的口径，导致他排成 11 列表格。
- **反例**：模板里删掉「四条反例」节，陌生人把反证写成「没做到就失败」，检查器必须判红并点名 C4。
- **证据是哪一份**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-1/{handwritten.md,table-check.txt,template-sha.txt}`，判定件 `verdict.md`。
- **谁判**：`p6-breakdown-judge`（未参与实现与写卡的独立子代理）。
- **什么条件停手**：11 列有任何一列对不上、或检查器不红，回 T601 修并复测本条。
- **证明哪几条需求**：R-22.1；R-22.5 的「按模板重做」由 AC-BREAKDOWN-002 全量证。
- **判据时点**：T601 GREEN 后即可判，不晚于 Phase 收口。
- **现场来源**：T601 落地的模板文件与 T605 的手写件。
- **陌生人首步回放**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-1/`；答五件：首读 `## 可复制骨架`、首改自己那份 1 节小表、先跑模板「填完怎么自查」那条命令、期望 `PASS`／exit 0、卡住原句照抄。
- **回放钉 sha**：对模板文件 `shasum -a 256`，回放与交付两批相等。
- **下游角色**：`p6-breakdown-judge`｜与实现者不同上下文｜接受动作＝读 `handwritten.md` 与 `table-check.txt` 写 `verdict.md`。

### 验收 2：AC-BREAKDOWN-002 检查器五组判据各有 FAIL 行，正例 exit 0

- **怎么验**：开发完成后，未参与实现的 `p6-checker-runner` 用 3 节最小表跑正例，用六条反例各跑一次；再把检查器源码与 `run-checks.mjs` 对照，确认没有并进阶段门。
- **测试数据从哪来**：`drill/fixtures/` 六条真实反例（缺列、空列、反证写成失败条件、覆盖借别组、少一节、五问 ✓ 串）；3 节最小表由 runner 现场写。
- **怎样算通过**：正例 `PASS`／exit 0；六条反例各 exit 1 且 FAIL 行分别含 C1/C2/C3/C4/C5/C6；`--help` exit 0；`grep -c 'require.*run-checks' tools/cli/check-requirements-table.mjs` → 0；`p6-breakdown-judge` 接受。
- **失败长什么样**：某组没有 FAIL 行（等于没判）；反例红了但点名错组；检查器读任务材料路径（换任务即失效）；退出码只有 0。
- **反例**：把 `f5-coverage.md` 的覆盖改成 `INT-FEEDBACK3-005`（该 INT 目标不含 R-14.1），必须红并点名 C5——「借别组 INT」是本轮最容易被放过的错。
- **证据是哪一份**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-2/{positive.txt,fixtures.txt,help.txt,source-grep.txt}`，判定件 `verdict.md`。
- **谁判**：`p6-breakdown-judge`。
- **什么条件停手**：任一组无 FAIL 行，回 T602 补组；不许删夹具迁就。
- **证明哪几条需求**：R-22.2；R-22.1 的「列齐」由 C2 一并证。
- **判据时点**：T602 GREEN 后、T605 前。
- **现场来源**：T602 落地的检查器与 T605 的读数。
- **陌生人首步回放**：`…/AC-BREAKDOWN-002/face-1/`；答五件，卡住原句照抄。
- **回放钉 sha**：对 `tools/cli/check-requirements-table.mjs` 逐文件 sha，回放与交付两批相等。
- **下游角色**：`p6-breakdown-judge`｜不同上下文｜接受动作＝写 `verdict.md`。

### 验收 3：AC-BREAKDOWN-002 正文能判「未展示能不能送审」，且第 9 条① 未被改

- **怎么验**：开发完成后，未参与实现的 `p6-order-reader` 只读第 9 条与 P2 卡 `:89-121`，回答「没给用户看拆包结果，能不能送方向审」并抄下依据句；再用只读命令核 ① 段与展示记录题头字节未变。
- **测试数据从哪来**：改后 `SKILL.md` 第 9 条；P2 卡 `:89-121` 的题头。不合成。
- **怎样算通过**：`p6-order-reader` 答「不能」并抄到「不得送审」原句；`git diff -U0 skills/task-breakdown/SKILL.md` 里 ① 段无改动行；②③④ 的既有字面量仍在；`p6-breakdown-judge` 接受。
- **失败长什么样**：读者只能读出「①②③④ 顺序」而读不出禁止；① 被改；②③④ 丢 `sha256`／`四态`／`停手项与交卡`。
- **反例**：把硬约束句从 ① 之后挪进附件（正文不再有），测试第 3 组必须红。
- **证据是哪一份**：`…/AC-BREAKDOWN-002/{order-reader-answer.md,diff-scope.txt,literals.txt}`，判定件 `verdict.md`。
- **谁判**：`p6-breakdown-judge`。
- **什么条件停手**：① 被改或字面量丢，回 T603 修。
- **证明哪几条需求**：R-22.3。
- **判据时点**：T603 GREEN 后。
- **现场来源**：T603 改后第 9 条与 P2 卡。
- **陌生人首步回放**：`…/AC-BREAKDOWN-002/face-1/`。
- **回放钉 sha**：对 `SKILL.md` 取改后 sha 与回放时 sha，两批相等（P2 未落盘时记「基线与 P2 落盘后各一次」）。
- **下游角色**：`p6-breakdown-judge`｜不同上下文｜接受动作＝写 `verdict.md`。
- **未验行**：**运行时不判**——「展示发生过」没有运行时门禁（没有命令能读「用户看过」），本 Phase 只做到「正文有禁止句＋送审材料须指向展示记录」。owner＝主会话/检查器维护者；恢复条件＝把送审材料与展示记录的 `sha256` 比对接进 `review --action=record`（跨包改动，不在本卡）。

### 验收 4：AC-BREAKDOWN-002 五处旧判据字面归零、五处指针出现、规模表未变

- **怎么验**：未参与实现的 `p6-dedupe-auditor` 用 `grep -c` 逐条核五处旧字面与五处新指针，并对 `:181-192` 规模表取 sha 与改前比。
- **测试数据从哪来**：改前字节（`8684848f…`，P2 落盘后重取）与改后字节；`03-converge.md` §1.1 的五处落点。
- **怎样算通过**：五处旧字面 `grep -c` 由 1 变 0；五处指针 `grep -c` 由 0 变 1；规模表 10 行 5 格与改前逐字相同；三份既有测试按基线不增红；`p6-breakdown-judge` 接受。
- **失败长什么样**：旧字面还在（等于没改）；指针写了但判据没删（两处仍在）；规模表被顺手改了；判据删了没留指针（读者读不到）。
- **反例**：把 `逐需求五问审查表.md` 的五条判法删掉但不写指针，测试第 4 组必须红（指针字面缺失）。
- **证据是哪一份**：`…/AC-BREAKDOWN-002/{grep-before-after.txt,scale-table-sha.txt,pointer-inventory.md}`，判定件 `verdict.md`。
- **谁判**：`p6-breakdown-judge`。
- **什么条件停手**：旧字面任一仍命中、或规模表变了，回 T604 修。
- **证明哪几条需求**：R-22.4。
- **判据时点**：T604 GREEN 后。
- **现场来源**：T604 改后五份文件。
- **陌生人首步回放**：`…/AC-BREAKDOWN-002/face-1/`。
- **回放钉 sha**：对五份文件逐个 sha，两批相等。
- **下游角色**：`p6-breakdown-judge`｜不同上下文｜接受动作＝写 `verdict.md`。
- **未验行**：跨技能旧判据（U1）不在本条；`build-skill-manifests --check` 基线红（U6）也不由本条修。

### 验收 5：AC-BREAKDOWN-002 57 条重排 PASS、六反例各红、手写一条 PASS、坏例点 C4

- **怎么验**：T605 的五组真跑；`p6-drill-runner` 只拿落地后的命令与 57 条表，独立重跑一遍并比对退出码。
- **测试数据从哪来**：`2026-12-11-requirements-table-v2.md` 的 57 条（只读）、附录 A、G1 五节、`drill/fixtures/` 六条反例。
- **怎样算通过**：五组退出码依次为 0／0／1,1,1,1,1,1／0／1；重排件与 v2 逐格相同（回读断言）；手写那条与 v2 文字不同且 PASS；坏例点名 C4；`p6-breakdown-judge` 接受。
- **失败长什么样**：重排件与 v2 不一致（说明重排脚本改写了内容）；反例有一条绿（检查器漏判）；手写那条其实是复制（判不出模板能不能照抄）；G1 五节被编了 INT 目标（拿别组充数）。
- **反例**：把 `f4-counter-as-failure.md` 的「反证」改成含「推翻」的正常句，它就不再红——证明红是那句坏话带来的，不是夹具自带。
- **证据是哪一份**：`quality/evidence/build-code/P6/acceptance/AC-BREAKDOWN-002/face-5/{rebuild.txt,table-check.txt,fixtures.txt,swap.txt,display-receipt.md}`，判定件 `verdict.md`；读数是新检查器 `tools/cli/check-requirements-table.mjs` 的输出（57 条重排 PASS、十条反例各 exit 1、一条不等量替换 exit 1）。`check-table-v2.py` 的旧读数只作历史对照，不进本条证据。
- **谁判**：`p6-breakdown-judge`（与 T605 执行者不同上下文）。
- **什么条件停手**：任一组退出码不符，回 T601/T602/T605 对应项修。
- **证明哪几条需求**：R-22.5；R-22.2 的「结果随拆包交」由 `table-check.txt` 一并证。
- **判据时点**：T605 完成后、Phase 收口前。
- **现场来源**：T605 的五组读数与 `drill/`。
- **陌生人首步回放**：`…/AC-BREAKDOWN-002/face-1/`。
- **回放钉 sha**：对 `tools/cli/check-requirements-table.mjs` 与重排件各取 sha，两批相等。
- **下游角色**：`p6-breakdown-judge`｜不同上下文｜接受动作＝写 `verdict.md`。
- **未验行**：**「结果给用户看」不判**（U5，owner 主会话）；G1 五节仍是 0 目标（U4，owner 覆盖核对记录者）。

**不适用项**：本 Phase 不碰页面、路由、组件与样式，UI 六项不适用（写集无前端文件）。

## 怎么验证？

- RED：`tests/contract/p6-requirements-table.test.mjs` 的四组断言分别在对应任务改前字节上失败，命令、退出码与原输出留 `…/acceptance/AC-BREAKDOWN-002/face-5/red.*`。
- GREEN：`npx vitest run tests/contract/p6-requirements-table.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs` 退出 0；`node --test tests/contract/task-breakdown-wiring.test.mjs` 的 A1/A4/A5/A6/A7 仍绿（A2/A3/A8 基线红由 P1/P2 承接，落地后重跑应减少或保持）。
- 真跑：`node tools/cli/check-requirements-table.mjs` 正例 0、六条反例各 1（读数落 `acceptance/AC-BREAKDOWN-002/face-5/`）。
- 写集复核：`git diff --name-only` 只含本卡写入集 10 个路径（3 新增＋7 修改；`docs/architecture/move-map.json` 只追加两条）；`git diff -U0 skills/task-breakdown/SKILL.md` 不含第 0 条段与第 9 条① 的改动行。
- 规模表复核：`:181-192` 十行五格的 sha 与改前相同。

## 下一消费者拿什么继续？

- **下游**：拆包技能维护者与下一位拆包执行者｜拿改后的第 7 条、模板附件、`tools/cli/check-requirements-table.mjs` 与第 9 条的新句，直接写下一张表并送审。
- **残余与未闭环**：U1 跨技能旧判据（各文件写主）、U3 FR/AC 未登记（主会话）、U4 G1 五节无目标（覆盖核对记录者）、U5 用户是否真看过（主会话）、U6 manifest 基线红（技能清单维护者）、U7 wiring 三红（P1/P2）、U8 规模表归属（主会话裁决）。未恢复前不写「判据已全仓只剩一处」，也不写「已展示给用户」。
- **停手**：三份既有测试红、模板/检查器 sha 与原型不同、六条反例有一条不红、`git diff` 越界时停，回原 writer 修。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md`（已落盘；本包的登记位置＝`spec.md:180` FR-P6-001、`:211` Trace 行、`:293` AC-BREAKDOWN-002）。`spec.md` 目前没有「实现设计全局权威」这一节，落地前由主会话补；本卡不写 spec。
- **写入集**（推荐，不校验）：`[skills/task-breakdown/SKILL.md, skills/task-breakdown/references/逐需求表模板.md, skills/task-breakdown/references/问题陈述模板.md, skills/task-breakdown/references/逐需求五问审查表.md, skills/task-breakdown/references/根因影响验收清单.md, skills/task-breakdown/references/拆包第0至9条正反例.md, skills/task-breakdown/skill-bundle.json, tools/cli/check-requirements-table.mjs, tests/contract/p6-requirements-table.test.mjs, docs/architecture/move-map.json]`
- **依赖**：`[P2]`（P2 的展示段与题头；P2 未落盘不阻模板与检查器，但第 9 条②–④ 改写前必须重读其字节）
- **消费者**：拆包执行者、方向审者、下一位改判据的拆包技能维护者
- **gate_cmd**：`npx vitest run tests/contract/p6-requirements-table.test.mjs tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/task-breakdown-requirements-handoff.test.mjs`（若 `tests/contract/p2-result-display.test.mjs` 已存在，同批跑它；改第 9 条②–④ 前先 `ls` 该文件并读其字面量）
- **oracle**：ORACLE-BREAKDOWN-002；断言位置=tests/contract/p6-requirements-table.test.mjs:1 与人读协议＋判者 p6-breakdown-judge（标签与断言由 T601 同批落盘，不得先写标签）
- **evidence_path**：`quality/evidence/build-code/P6/p6-converge-1/drill/check.txt`（本轮原型真跑的读数，已存在；实施后落盘件的读数按 T605「证据」一栏另存，路径以那栏为准）
- **STOP**：三份既有测试红、模板/检查器 sha 与原型不同、六反例有一条不红、`git diff` 越界、动了第 0 条段／第 9 条①／规模表时停；回原 writer 修，不弱化断言、不改反例迁就
- **覆盖 AC**：AC-BREAKDOWN-002（T601–T605 共用；T602–T605 无独立 AC，owner 主会话，恢复条件＝补 AC）
- **Done**：前置（不作完成条件）：五组门禁命令真跑并留 argv、cwd、退出码与原始输出；模板与检查器落盘后 sha 与原型并列。完成条件（只写效果）：`AC-BREAKDOWN-002` 的五个验收面各有独立判者写 `verdict.md`＝pass；六条反例各判红一次、坏例点名 C4；57 条重排件 11 列齐且 PASS；五处旧判据字面归零、五处指针在、规模表未变；第 9 条有「未展示不得送审」句且 ① 未改。未验项：U1 跨技能旧判据（owner 各文件写主）、U2 索引并入（owner 主会话）、U3 FR/AC 登记（owner 主会话）、U4 G1 五节无 INT 目标（owner 覆盖核对记录者）、U5 用户是否真看过（owner 主会话）、U6 manifest 基线红（owner 技能清单维护者）、U7 wiring A2/A3/A8（owner P1/P2）、U8 规模表归属（owner 主会话）。八项记 `incomplete` 并写恢复条件；不写通过。

## AC 状态（收敛阶段）

> 材料门读的是 AC 承接槽；本阶段只收敛材料，所有 AC 未实现，统一记 `incomplete`，不冒充 pass。实现后由各 AC 判者改本槽。

- **AC-BREAKDOWN-002**: incomplete — 设计与 Phase 卡已交，实现与独立验收未做；owner=本 Phase 实施者。
