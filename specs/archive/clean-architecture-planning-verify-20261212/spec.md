# 功能规格：G1 skill-prune 重写与 P21–P40 二十包增量

本文件写给产品规格作者、实施者与独立验收读者；读完要能定位用户目标、场景、来源与唯一验收判据。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准。
> 本文件不复述标准，只说明自己的例外。

本阶段目标：G1 包（skill-prune 重写）＋ P21–P40 二十包，各交出一份可直接实施与验收的规格增量；读者能按 Appendix A 的 18 条 AC（G1）与 Appendix A（续）的 20 包 AC 判真假，条数以两节正文为准。
这是本阶段终点，不是整任务结论。
P21–P40 二十个包的功能需求与验收已并入本文件：FR 在「20 包功能规格（P21–P40）」，AC 在「Appendix A（续）」；G1 的 18 条 AC 原样保留，两节共同构成唯一验收面。


- 并入目标：本文件（G1 增量已并入；P21–P40 二十包增量见下文「20 包功能规格」）。
- 增量范围：20 包＝G1（P1，R33–R35）＋ P21–P40 二十个交付 Phase（R01–R32、R36、N1–N6）；不改这 21 张 Phase 卡之外的东西、归档材料与历史证据。
- 写法来源：`skills/spec-specify/SKILL.md`（本文按它的读者问题节＋FR＋PFACT＋唯一 Appendix A 增量排）。
- **编号映射（全文唯一口径）**：设计包 n = Phase P(n+20)，n=1…20。`quality/evidence/converge/P<n>/`、拆包件与上下文包的 `## P<n>` 节用**设计包号**；本文件、`phases/P*.md`、`quality/evidence/build-code/P<n>/`、`phases/index.md` 用 **Phase 号**。两套号不互换，映射表见 `phases/index.md` 顶行。

## 这份增量解决谁的什么问题？

技能维护者想用一句话说清「这段面向代理的文字该不该留」，现在打开 `skills/skill-prune/SKILL.md` 要先读 153 行、11 列表与四组条件。
本增量把这件事压回一页：四步、四类、两条件三组、两张表、五件交付物。
读者：实施这个增量的 run-phase 执行者、判它的独立审查者、以及下一个需要按这套方法精简别的技能的作者。

## 需求解释

1. **R33**（`breakdown/…-display.md:369-378`）：正文大小**只作读数、不作替换门槛**（2026-12-14 用户决定，取代原「≤80 行/≤5,120 B」；变更记录 `quality/evidence/close-r33.md`）；四步（原链：盘点→先强制再删再缩根→盲测→按规则删并转检查；2026-12-15 当前 v8 表述：①这个问题该由目标技能解决吗？②哪些动作可省，哪些规则已有检查？③怎样测出真实差异？④什么时候采用候选？）；R/E/P/J 四类（R33 原写 R/E/J 三类，P 类是 2026-12-13 用户接受 P-core／P-ref 分法后加的第 4 类，见 FR-PRUNE-002）；E 先红后绿再删；结构、分类与逐次六项指标（任务背景、时间、token、实际打开、流程、成品质量）合同仍强制。
2. **R34**（`:380-389`）：A/B/C 各 3 次（任务口径，裁定见下）；干净提交只差被测文本；预登记一条淘汰线；leak 审计实际打开；盲评去标识＋独立模型裁判＋探针。
3. **R35**（`:391-400`）：8 列分数表；未测保旧；复发失败转 test/lint；12 条核心清单；五件交付物；两张模板；明确不做 5 条（原 R35 §3.8 的五项禁止；2026-12-15 当前 v8 已并入流程，逐项核查不再单列标题，见 FR-PRUNE-013）；A1–A15；G1–G9 关闭。

**R34 口径裁定（2026-12-15）**：本任务采用 A/B/C 各 3 次、9 个运行目录。原始需求（`breakdown/…-display.md:380-389`）、用户重设计文档（`/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md` §3.5、§四）与 AC-PRUNE-004 都写 3 次；当前 `skills/skill-prune/SKILL.md:103` 与 `references/scorecard.md:19,63-65` 的「每题每条件至少 5 次／五次填两行」是工作树未提交 v8 改写引入的漂移，任务证据里没有用户决定记录。选 5 会把验收从 9 个运行目录扩到 15 个，属扩验收，故不采用、不进入本任务验收。owner＝skill-prune 维护者：下次改该技能时改回 3，或由用户批准升为 5 并同步修改 FR-PRUNE-004、AC-PRUNE-004 后重跑；任一路都会改字节，须重绑 sha256。裁定依据与复跑读数见 `quality/evidence/close-partial-5.md`。

## 功能需求（FR）

- **FR-PRUNE-001**：`skills/skill-prune/SKILL.md` 读一遍能说出四步（当前 v8 四节：①这个问题该由目标技能解决吗？②哪些动作可省，哪些规则已有检查？③怎样测出真实差异？④什么时候采用候选？原四步链保留为历史）；正文大小只作读数、不作替换门槛；四步结构、R/E/P/J 分类与六项指标合同仍强制。来源：R33＋2026-12-14 用户决定（`quality/evidence/close-r33.md`）＋2026-12-15 当前 v8 重绑（`quality/evidence/close-p40-partials.md`）；状态：current。
- **FR-PRUNE-002**：盘点表恰 5 列（文件｜字节｜声明｜R/E/P/J｜处置与证据），逐文件逐声明；四类各一句定义：**R 复述**＝这句在代码、类型或测试里已有唯一正本，删掉读正本仍知道；**E 可强制**＝能写成一条行为检查（规则被违反时任务失败），坏例非零、好例零；**P 流程**＝执行顺序、完成条件与交接规则，分两类：**P-core**（每步都要读的主干）留正文、**P-ref**（只在少数分支用的模板/示例/边界表）移进 linked 文件、测试逐字消费的文本不许移出正文；**J 判断**＝用一句话交代为什么不能自动化、在哪里用，最多两行（原表述「机器只能记录不能裁决」保留为历史，2026-12-15 按当前 v8 重绑）。来源：R33（§五步1）＋2026-12-13 用户接受四类（P-core／P-ref）；状态：current。
- **FR-PRUNE-003**：E 类先落检查：坏例非零、好例零，再删对应散文；缺回执就保留原文。来源：R33（§五步2）；状态：current。
- **FR-PRUNE-004**：盲测按 A/B/C 三条件各 3 次独立复现，挂载集合逐项写死：**A 全量**＝`AGENTS.md`＋`skills/`＋`specs/`＋`docs/`＋`GLOSSARY.md`；**B 仅领域**＝`AGENTS.md`＋`skills/`＋`specs/`；**C 最小根**＝只有 `AGENTS.md`，且 `skills/`、`specs/`、`docs/`、`GLOSSARY.md` 一律不挂。来源：R34；状态：current。
- **FR-PRUNE-005**：跑前预登记一条淘汰线（例：B/C 中位不高于 A 2 分即删较长文本），跑后只按它判、不改线；预登记页须写条件挂载集合、评分表与证据位置。来源：R34；状态：current。
- **FR-PRUNE-006**：逐次审计 transcript：实际打开了哪些文件，不只看系统提示里有什么。来源：R34；状态：current。
- **FR-PRUNE-007**：盲评去分支/SHA/备注；裁判与执行者**不同 provider 家族**（不是「模型名不同」）；每题带正负探针；匿名映射密封。来源：R34；状态：current。
- **FR-PRUNE-008**：分数表恰 8 列，逐列有值；结论只绑实测字节（sha256）；未测保旧，不继承旧分。来源：R35；状态：current。
- **FR-PRUNE-009**：同一失败出现两次以上转成 test/lint，不写新散文。来源：R35；状态：current。
- **FR-PRUNE-010**：12 条核心清单正文如下（3 列 × 6 行，逐字取自 `/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md:146-163`），候选逐条过，不过不采用：<br>1 四档入口与级别是真实选择 ／ 每 Phase 唯一写主<br>2 先调研，再拆包 ／ 先 RED，再最小实现<br>3 未认可当稿，不首次正式读、写、派包 ／ 接真实入口，不以内部函数代替<br>4 包收敛有来源、取舍、验收、风险 ／ 独立测试与审查，finding 回原开发<br>5 同一对象只审一次 ／ Phase 提交只含写集<br>6 一致性与交接有停点 ／ 不新增第二套控制面，证据保留。来源：R35（§六）；状态：current。
- **FR-PRUNE-011**：五件交付物：盘点表、强制回执、预登记、运行记录、分数与决定。来源：R35；状态：current。
- **FR-PRUNE-012**：两张模板：`references/inventory.md` 一张 5 列主表、`references/scorecard.md` 一张 8 列主表。来源：R35；状态：current。
- **FR-PRUNE-013**：原 R35 §3.8 的「明确不做」5 条不再单列一节；当前 v8 以流程本身保证五项禁止：①不设 owner/恢复条件表；②不做 F/D/M/N 四组；③不做十项通用评分；④方法与候选分开判；⑤不为「完整」加门、缺证据保留原文。同时正文明确写出「移 references 不算 E」「只看字节不算更好」「测试逐字消费的文本留正文」。旧要求与清单原文保留为历史（`quality/evidence/close-p40-partials.md`）。来源：R35（§八）；状态：current。
- **FR-PRUNE-014**：根说明只留判断和必要指针（可指向测试、合同或模块卡的规则以指针出现，规则正文在原处）；正文不复述模板字段。原表述「根说明只留 J；能指测试/合同/模块卡的改指针」保留为历史（2026-12-15 按当前 v8 重绑）。来源：R35；状态：current。
- **FR-PRUNE-015**：G1–G9 九项逐项有关闭证据或具名未闭合项（owner＋恢复条件）。来源：R35；状态：current。

## 事实（PFACT）

| PFACT | 事实 | 状态 | 证据 | 受影响 FR |
| --- | --- | --- | --- | --- |
| PFACT-001 | 现版 153 行/13,103 B；`inventory.md` 50 行/3,650 B；`scorecard.md` 59 行/3,551 B | verified | `wc -lc`，commit 07b0d81c | FR-001、FR-012 |
| PFACT-002 | 现版盘点表 11 列、记分卡 9 列、评分固定十项、条件为 F/D/M/N | verified | `skills/skill-prune/references/*.md` 表头行 | FR-002、FR-008、FR-012、FR-013 |
| PFACT-003 | 本仓 `workflows/` 对 skill-prune 的引用为 0 | verified | `grep -rn "skill-prune" workflows/` = 0 命中 | FR-015 |
| PFACT-004 | `skills/writing-for-agents/` 不在本仓 | verified | `ls -d skills/writing-for-agents` → 不存在 | FR-010、FR-013 |
| PFACT-005 | skill-prune 在 `catalog.yaml`、`repo-skills.manifest.json`、`move-map.json` 各有一处登记 | verified | `skills/catalog.yaml:1381-1393`（`- name: skill-prune` 起，含 `local_version: 0.1.0`）；`repo-skills.manifest.json:760-772`（`"name": "skill-prune"`）；`docs/architecture/move-map.json:11671`（SKILL.md）、`:11688`（skill-bundle.json）、`:11703`（inventory.md）、`:11718`（scorecard.md）；commit `07b0d81c` | FR-015 |

## 场景

1. **维护者要删一段说明**：打开 `skills/skill-prune/SKILL.md` 第 1 步，填 5 列一行；判 E 就先写检查，坏例红、好例绿，再删原句。
2. **维护者要证明剩下的文字值得留**：写预登记一页，A/B/C 各跑 3 次，审计 transcript，交给另一个模型的裁判看匿名成品，按一条线判删或留。
3. **pare 之后读报告的人**：看 8 列分数表就知道每组的分数、中位、必过项、实际打开与结论；看「从未打开」清单就知道哪些文件白占上下文。

## 实现设计（全局权威）

G1 只改 `skills/skill-prune/` 的方法正文、两张模板与三处登记，并新增一条合同测试；不新增运行时、状态机或公共命令。

### 代码锚点

- **来源边界**：本节的实现对象只来自 R33–R35 与用户重设计说明；不创建第二份需求账本。
- **现状与目标差异**：基线 `skills/skill-prune/SKILL.md` 153 行/13,103 B；2026-12-14 起大小只作读数、不作替换门槛（当前工作树 122 行/8,615 B；旧读数 79 行/4,265 B、75 行/4,953 B、72 行/5,042 B 保留为历史，见 `quality/evidence/close-r33.md`）；现版 `references/inventory.md` 4 张表/11 列，目标 1 张 5 列主表；`references/scorecard.md` 4 张表/9 列＋十项，目标 1 张 8 列主表。
- **读取顺序**：先读 `skills/skill-prune/SKILL.md` 的四步与出口，再读 `references/inventory.md`、`references/scorecard.md` 的表头，最后读 `skills/catalog.yaml`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`skills/reuse-registry.md` 的登记行。
- **代码锚点**：`skills/skill-prune/SKILL.md` 的 `## 1. 这个问题该由目标技能解决吗？` 到 `## 4. 什么时候采用候选？`；`skills/skill-prune/references/inventory.md` 的 `| 文件 | 字节 | 声明 | R/E/P/J | 处置与证据 |`；`skills/skill-prune/references/scorecard.md` 的 `| 条件 | 第1次 | 第2次 | 第3次 | 中位 | 必过项 | 实际打开 | 结论 |`；`tests/contract/skill-prune-contract.test.mjs` 的 `ORACLE-PRUNE-COLUMNS` 与 `ORACLE-PRUNE-COORD`（`ORACLE-PRUNE-SIZE` 已于 `c909a3e1` 删除，历史读数见 `quality/evidence/close-r33.md`）。行号只作定位辅助，以符号为准。
- **运行条件**：Node 24 与仓内 `node --test`；不依赖网络、数据库或外部服务。

### 接口与失败语义

- **选择的架构方案**：重写现文件，不新建并列版；保留旧版失败原件作坏例，不保留旧版正文作第二正本。
- **模块职责**：`SKILL.md` 只排步骤与判据；两张 `references` 只放主表；三处登记只放名称、描述与路径；合同测试只判字节、列数与坐标。
- **接口与数据流**：输入是仓内面向代理的文本与 `git ls-files` 树；输出是盘点表、强制回执、预登记、运行记录、分数与决定五件；文本精简后由三处登记指向同一正文。
- **失败语义**：E 缺坏例红/好例绿时保留原文并记缺口；盲评不可比时保旧并记原因；同一失败出现两次以上转 test/lint；未测字节不继承旧分。
- **新增控制面**：`N/A — 使用既有 skills 目录与既有合同测试入口，无新运行时控制面`。

### 需求到阶段追踪

| Source | FR | AC | Phase | oracle |
| --- | --- | --- | --- | --- |
| R-33 | FR-PRUNE-001、FR-PRUNE-003、FR-PRUNE-010、FR-PRUNE-013、FR-PRUNE-014 | AC-PRUNE-001（已取代）、AC-PRUNE-002、AC-PRUNE-006、AC-PRUNE-012 | P1 | ORACLE-PRUNE-COLUMNS、ORACLE-PRUNE-COORD |
| R-33 / R-35 | FR-PRUNE-002、FR-PRUNE-012 | AC-PRUNE-003、AC-PRUNE-011 | P1 | ORACLE-PRUNE-COLUMNS |
| R-35 | FR-PRUNE-015 | AC-PRUNE-015 | P1 | ORACLE-PRUNE-REGISTRY |
| R-35 | FR-PRUNE-009 | AC-PRUNE-007 | P1 | ORACLE-PRUNE-COORD |
| R-34 | FR-PRUNE-004、FR-PRUNE-005、FR-PRUNE-006 | AC-PRUNE-004、AC-PRUNE-009、AC-PRUNE-013 | P1 | ORACLE-PRUNE-RUNS |
| R-34 / R-35 | FR-PRUNE-007、FR-PRUNE-008、FR-PRUNE-011 | AC-PRUNE-008、AC-PRUNE-009、AC-PRUNE-014、AC-PRUNE-015 | P1 | ORACLE-PRUNE-BLIND |
| R-35 | FR-PRUNE-010 | AC-PRUNE-005 | P1 | ORACLE-PRUNE-CHECK12 |
| R-35 | FR-PRUNE-008、FR-PRUNE-015 | AC-PRUNE-010、AC-PRUNE-016、AC-PRUNE-017、AC-PRUNE-018 | P1 | ORACLE-PRUNE-SHABIND |

正文中文编号与机器编号的对照见「编号对照（本增量恰好一张）」。追踪只引用真实原件或具名缺口；ID 出现但没有具体行为与反例，不算覆盖。

P21–P40 按 Phase 一行追踪，任务级细节留在各 Phase 卡。来源列把 `consolidated-42.md` 的 R01 记作 `R-01`（校验器要求来源 ID 带连字符）；N1–N6 以 `PRD-N#`、P20-1…4 以 `PRD-P20-#` 作身份锚，均指同一份需求总表行，不是新来源。

| Source | FR | AC | Phase | oracle |
| --- | --- | --- | --- | --- |
| R-01、R-02、R-03、R-04、R-05 | FR-PROOF-001、FR-PROOF-002、FR-PROOF-003、FR-PROOF-004、FR-PROOF-005 | AC-P1-001、AC-P1-002、AC-P1-003、AC-P1-004、AC-P1-005 | P21 | ORACLE-P21-THREE-TABLES、ORACLE-P21-CAPABILITY-RECEIPT、ORACLE-P21-INDEPENDENT-CHAIN、ORACLE-P21-ASSUMPTION-EXPIRY、ORACLE-P21-BAD-SAMPLE |
| R-06、R-07、R-08、R-09 | FR-P22-001、FR-P22-002、FR-P22-003、FR-P22-004 | AC-P22-001、AC-P22-002、AC-P22-003、AC-P22-004、AC-P22-005 | P22 | ORACLE-P22-ROW、ORACLE-P22-SINGLE、ORACLE-P22-VERSION |
| R-10、R-11 | FR-P3-001、FR-P3-002、FR-P3-003 | AC-P23-001、AC-P23-002、AC-P23-003 | P23 | ORACLE-P3-WIRING、ORACLE-P3-BOUNDARY、ORACLE-P3-REMOVAL |
| R-12、R-13、R-14、R-15 | FR-P24-001、FR-P24-002、FR-P24-003、FR-P24-004 | AC-12、AC-13、AC-14a、AC-14b、AC-15a、AC-15b、AC-P24-007 | P24 | ORACLE-P24-STEP2-REPLY、ORACLE-P24-STEP3-ZERO-CALL、ORACLE-P24-BREAKDOWN-RECOMPUTE、ORACLE-P24-FIRST-WRITE |
| R-16、R-17、R-18、R-19 | FR-P25-001、FR-P25-002、FR-P25-003、FR-P25-004 | AC-P25-001、AC-P25-002、AC-P25-003、AC-P25-004、AC-P25-005、AC-P25-006 | P25 | ORACLE-P25-CONFIRM-BINDING、ORACLE-P25-CONFIRM-SCOPE、ORACLE-P25-REVIEW-VERSION、ORACLE-P25-DISPATCH-SUPPLY、ORACLE-P25-STEP8-SENTENCE |
| R-20、R-21、R-22 | FR-P26-001、FR-P26-002、FR-P26-003 | AC-P26-001、AC-P26-002、AC-P26-003、AC-P26-004、AC-P26-005、AC-P26-006 | P26 | ORACLE-P26-SAVE-ONE-GATE、ORACLE-P26-FIRST-WRITE、ORACLE-P26-REWRITE-DRIFT、ORACLE-P26-CONFIRM-SUPPLIES、ORACLE-P26-CONFIRM-VERSION、ORACLE-P26-PORTABLE-NOT-AUTHORITY、ORACLE-P26-T005 |
| R-23-a、R-23-b、R-23-c、R-23-d、R-23-e | FR-P27-001、FR-P27-002、FR-P27-003、FR-P27-004、FR-P27-005 | AC-P27-001、AC-P27-002、AC-P27-003、AC-P27-004、AC-P27-005、AC-P27-006、AC-P27-007 | P27 | ORACLE-P27-P6-AMBIGUOUS、ORACLE-P27-SAVE-LEVEL、ORACLE-P27-CLOSE-SIDECAR、ORACLE-P27-TEXT-NEGATIVE、ORACLE-P27-PRDFIRSTWRITE、ORACLE-P27-PLANNINGBINDING、ORACLE-P27-DISPATCHSUPPLY、ORACLE-P27-T001、ORACLE-P27-T002、ORACLE-P27-T004、ORACLE-P27-T005、ORACLE-P27-T006 |
| R-24、R-25 | FR-P28-001、FR-P28-002 | AC-P28-001、AC-P28-002、AC-P28-003、AC-P28-004 | P28 | ORACLE-P28-TEN、ORACLE-P28-PKGCOUNT、ORACLE-P28-ACCEPT |
| R-26、R-27、R-28 | FR-P29-001、FR-P29-002、FR-P29-003 | AC-P29-001、AC-P29-002、AC-P29-003、AC-P29-004、AC-P29-005、AC-P29-006、AC-P29-007 | P29 | ORACLE-P29-ACTIONS、ORACLE-P29-IDENTITY、ORACLE-P29-CONFIRMATION、ORACLE-P29-COVERAGE |
| R-29、R-30 | FR-P30-001、FR-P30-002、FR-P30-003、FR-P30-004 | AC-P30-001、AC-P30-002、AC-P30-003、AC-P30-004、AC-P30-005、AC-P30-006 | P30 | ORACLE-P30-INTENT-AT-REQUIREMENTS、ORACLE-P30-EXIT-THREE-POINTS、ORACLE-P30-RESEARCH-QUALITY、ORACLE-P30-READER-TIVAN-NOTSEARCH |
| R-31 | FR-P31-001、FR-P31-002、FR-P31-003、FR-P31-004、FR-P31-005、FR-P31-006 | AC-P31-001、AC-P31-002、AC-P31-003、AC-P31-004、AC-P31-005、AC-P31-006、AC-P31-007 | P31 | ORACLE-HOST-003、ORACLE-REQ-002、ORACLE-P31-T001、ORACLE-P31-T004、ORACLE-P31-T005、ORACLE-P31-T006 |
| PRD-I1、PRD-I2、PRD-I3、PRD-I4、PRD-I5 | FR-P32-001、FR-P32-002、FR-P32-003、FR-P32-004、FR-P32-005 | AC-P32-001、AC-P32-002、AC-P32-003、AC-P32-004、AC-P32-005、AC-P32-006、AC-P32-007 | P32 | ORACLE-P32-LEGACY-LIST、ORACLE-P32-LEGACY-SHA、ORACLE-P32-LEGACY-CONSUME、ORACLE-P32-LEGACY-NO-SIGNAL、ORACLE-P32-USE-A、ORACLE-P32-USE-B、ORACLE-P32-USE-C、ORACLE-P32-USE-E、ORACLE-P32-USE-F、ORACLE-P32-T004、ORACLE-P32-T005、ORACLE-P32-T006 |
| R-33、R-34、R-35 | FR-P33-001、FR-P33-002、FR-P33-003、FR-P33-004 | AC-P33-001、AC-P33-002、AC-P33-003、AC-P33-004 | P33 | ORACLE-P33-RUNNER、ORACLE-P33-LEDGER、ORACLE-P33-HANDOFF、ORACLE-PRUNE-COLUMNS、ORACLE-PRUNE-COORD（`ORACLE-PRUNE-SIZE` 已删除） |
| R-36 | FR-P34-001 | AC-P34-001、AC-P34-002、AC-P34-003、AC-P34-004、AC-P34-005 | P34 | ORACLE-P34-FACTS、ORACLE-P34-THREE、ORACLE-P34-BAD-CLAIM、ORACLE-P34-NO-FAKE、ORACLE-P34-DELIVERY |
| PRD-N1 | FR-P35-001、FR-P35-002、FR-P35-003、FR-P35-004 | AC-P35-001、AC-P35-002、AC-P35-003、AC-P35-004 | P35 | ORACLE-P35-JUDGE、ORACLE-P35-EVIDENCE、ORACLE-P35-NAV、ORACLE-P35-USE |
| PRD-N2 | FR-P36-001、FR-P36-002、FR-P36-003、FR-P36-004、FR-N2-001、FR-N2-002、FR-N2-003、FR-N2-004、FR-N2-010 | AC-P36-001、AC-P36-002、AC-P36-003、AC-P36-004、AC-P36-005 | P36 | ORACLE-P36-CANON、ORACLE-P36-STEP2、ORACLE-P36-STEP4、ORACLE-P36-REVIEW |
| PRD-N3、PRD-N4 | FR-P37-001、FR-P37-002、FR-P37-003 | AC-P37-001、AC-P37-002、AC-P37-003、AC-P37-004 | P37 | ORACLE-P37-CHAIN、ORACLE-P37-FIX |
| PRD-N5 | FR-P38-001、FR-P38-002、FR-P38-003、FR-P38-004、FR-N5-001、FR-N5-002、FR-N5-003、FR-N5-004、FR-N5-005 | AC-P38-001、AC-P38-002、AC-P38-003、AC-P38-004 | P38 | ORACLE-P38-CONTRACT、ORACLE-P38-HEADER、ORACLE-P38-ROOT、ORACLE-P38-LIST、ORACLE-P38-PREFIX |
| PRD-N6 | FR-P39-001、FR-P39-002、FR-P39-003、FR-P39-004 | AC-P39-001、AC-P39-002、AC-P39-003、AC-P39-004 | P39 | ORACLE-P39-MAP、ORACLE-P39-FOLD、ORACLE-P39-VERBOSE、ORACLE-P39-BOUNDARY |
| PRD-P20-1、PRD-P20-2、PRD-P20-3、PRD-P20-4 | FR-P40-001、FR-P40-002、FR-P40-003 | AC-P40-001、AC-P40-002、AC-P40-003、AC-P40-004、AC-P40-005、AC-P40-006 | P40 | ORACLE-P20-FOUR-READINGS |

### 全局验证策略

- **验证策略**：一个技能精简域；正常路径是重写后结构、分类与列数达标，大小只作读数；反向路径是「只改主段落漏改表格行」；大小上限已于 2026-12-14 取消（`quality/evidence/close-r33.md`）。
- **RED 与 GREEN 设计**：同一判定器 `tests/contract/skill-prune-contract.test.mjs`；RED 为坐标漏改，GREEN 为坐标扫描与列数检查达标；大小读数不作 RED/GREEN 门槛；未执行不宣称 RED 或 GREEN。
- **最终聚合**：`node --test tests/contract/skill-prune-contract.test.mjs`、`wc -lc skills/skill-prune/SKILL.md`（只记录读数，不设上限）、`node tools/cli/verify-structure.mjs`；由验收 Phase 逐条消费。
- **不能证明的内容**：不证明方法在真实仓内一定好用，也不证明 9 次盲评的结论可迁移；可执行性由 P1 的小样本运行证明。

## Appendix A 增量（G1 验收面）

G1 验收只在本节有一份正文；别处只留指针。四条标签顺序固定、无缩进。

- [ ] **AC-PRUNE-001**（2026-12-14 已取代：大小只作读数、不作替换门槛）
  关联FR-PRUNE-001。
  当前判据：`skills/skill-prune/SKILL.md` 的大小只作读数，不设行数或字节上限；四步结构、R/E/P/J 分类与六项指标合同仍由 AC-PRUNE-002、003、004、008、012 等强制。决定、理由与复算见 `quality/evidence/close-r33.md`。
  验证：`wc -lc skills/skill-prune/SKILL.md` 记录读数，不据此判通过或失败。
  通过：读数被记录，且未把大小重新写成替换门槛；结构、分类、六项指标合同同时成立。
  失败：把 80 行/5,120 B 重新当作交付门槛；或删去结构、分类、六指标合同。
  历史判据（保留，不再执行）：原「正文不超过 80 行、5,120 字节」；通过为行数 ≤80 且字节 ≤5,120（基线 153 行/13,103 B，commit `07b0d81c`）。历史读数：G1 79 行/4,265 B（exit 0）、P33 75 行/4,953 B、HEAD 72 行/5,042 B；当前工作树 122 行/8,615 B。
  反例：正文超过 80 行/5,120 B 就判失败——2026-12-14 起这是错判，大小不是替换门槛。
  证据：`quality/evidence/build-code/G1/acceptance/AC-PRUNE-001/wc.txt`（历史原件，sha256 `7d9abfd5…`）＋`quality/evidence/close-r33.md`（本次决定与读数）。

- [ ] **AC-PRUNE-002**：读一遍能说出四步
  关联FR-PRUNE-001。
  验证：派一个没读过正文、没参与写作的新上下文，只给 `skills/skill-prune/SKILL.md`，要求复述四节并说出执行顺序。
  通过：复述出当前 v8 四节「①这个问题该由目标技能解决吗？②哪些动作可省，哪些规则已有检查？③怎样测出真实差异？④什么时候采用候选？」四节不漏、顺序对。
  失败：漏一节、顺序颠倒，或只说「有四节」说不出四个动作。
  反例：读者照抄四个二级标题，但说不出「先证原版红再证候选绿」——标题在、执行顺序的语义不在。
  历史判据（保留，不再执行）：原四步链「盘点 → 先强制再删再缩根 → 盲测 → 按规则删并把复发失败转检查」；当前 v8 四节承载同一流程，旧链不再单独作为判据。2026-12-15 重绑见 `quality/evidence/close-p40-partials.md`。
  证据：`acceptance/AC-PRUNE-002/recital.md`（读者原答逐字）。

- [ ] **AC-PRUNE-003**：模板恰两张主表，列数为 5 与 8，且四类 R/E/P/J 都在
  关联FR-PRUNE-002、FR-PRUNE-012。
  验证：读 `references/inventory.md` 与 `references/scorecard.md` 的表头行，数列；再读正文的四类定义段，逐类指出定义句与至少一处使用。
  通过：inventory 主表 5 列（文件｜字节｜声明｜R/E/P/J｜处置与证据）；scorecard 主表 8 列（条件｜第1次｜第2次｜第3次｜中位｜必过项｜实际打开｜结论）；两个文件各只有一张主表；四类都在——`R/E/P/J` 是表头字面量（由 FR-PRUNE-002 定，不由列数判），且 R、E、P、J 各有定义句与至少一处使用（P 的 P-core／P-ref 两分也各有落点）。
  失败：6 列或 9 列；同一个文件里出现第二张评分/盘点主表；表头是 `R/E/J`（三类）或其它字面量；四类里任一类只有名字没有定义或没有使用处。
  反例：主表 5 列、表下另起一张「owner 与恢复条件」表——主表列数对、模板数超两张；另一个反例：列数仍是 5、表头写 `R/E/J`，四类判据因此整类缺失却线路由过。
  证据：`acceptance/AC-PRUNE-003/columns.txt`（逐表头的 `awk -F'|' '{print NF}'` 读数）＋`acceptance/AC-PRUNE-003/four-classes.md`（四类的定义句与使用处）。

- [ ] **AC-PRUNE-004**：小样本完整跑完四步
  关联FR-PRUNE-004、FR-PRUNE-005。
  验证：被测对象钉死为 `skills/skill-prune/SKILL.md` 的候选字节（重写后、冻结 sha256），按四步跑完：盘点 → E 回执 → 预登记 → A/B/C 各 3 次 → 决定；A 条件挂全量文本、B 挂领域说明、C 只挂最小根说明。
  通过：五件交付物各可打开；至少一条 E 有坏例非零与好例零的原件；9 个运行目录各带分数；9 个目录的 `candidate_sha256` 全等于被测候选的 sha256。
  失败：运行目录 8 个；或缺 E 回执；或条件名不是 A/B/C；或某个目录的 `candidate_sha256` 指向另一个文件。
  反例：跑了 12 次但条件是 F/D/M/N 四个名字——次数够、条件错，读者无法把结果对回 A/B/C。
  证据：`acceptance/AC-PRUNE-004/index.json`（九次运行与五件的索引行）。

- [ ] **AC-PRUNE-005**：12 条核心清单逐条过两个候选
  关联FR-PRUNE-010。
  验证：对 `skills/legacy/2026-12-14-original/workflows/retired/start-task/SKILL.md` 与 `skills/legacy/2026-12-14-original/workflows/retired/build-task/SKILL.md` 各过 6 条，逐条给结论与依据行号。
  通过：12/12 有结论；不过的条写清缺哪条与「不采用」。
  失败：11 条有结论，或某条只写「符合」不给行号。
  反例：两候选都 6/6 通过，但清单是照现版正文抄的六句话——用被审对象自己的话判它自己。
  证据：`acceptance/AC-PRUNE-005/checklist-12.md`（12 行表格）。
  退役收口（2026-12-14）：核对对象已归档，原字节 sha256 与归档前一致；收口回执见 `quality/evidence/retirement-exec.md`。

- [ ] **AC-PRUNE-006**：正文没有第二套流程
  关联FR-PRUNE-013。
  验证：三条检查——①`grep -nE 'F／D／M|F/D/M|十项|owner（角色）|恢复条件|N 新版|D−M|短组|九次|十二次|9 次|12 次' skills/skill-prune/SKILL.md skills/skill-prune/references/*.md`；②逐条核原 R35 §3.8 的五项禁止在当前正文的落点（不设 owner/恢复条件表；不做 F/D/M/N 四组；不做十项通用评分；方法与候选分开判；不为「完整」加门、缺证据保留原文）；③核三句明写「移 references 不算 E」「只看字节不算更好」「测试逐字消费的文本留正文」。
  通过：①0 命中；②五项禁止均成立（没有这些控制面、表或分组）；③三句都在正文。
  失败：正文仍带十项评分表、F/D/M/N 四组、owner 与恢复条件两列；或五项禁止任一项以第二套流程出现；或三句任一句缺失。
  反例：把 F/D/M 改名成 A/B/C，却保留「先比 D−M 再比 F−短组」两段比较——名字换了，第二套流程还在。
  历史判据（保留，不再执行）：原要求「明确不做」恰 5 条且逐条有名字，以及 P1 一次性实施的改动文件范围核查；当前 v8 已无该节标题，五项禁止改由流程承载。2026-12-15 重绑见 `quality/evidence/close-p40-partials.md`。
  证据：`acceptance/AC-PRUNE-006/grep.txt`（三项检查与逐行读数）。

- [ ] **AC-PRUNE-007**：每条删除有依据，复发失败有检查
  关联FR-PRUNE-003、FR-PRUNE-009。
  验证：逐条删文对回 006 §4.1 的 D1–D9；坐标类复发失败（P4 的 F1/F2/F3/D3/N2s，见 005 `:100-106`）有仓级检查，用**现版 153 行/13,103 B 的 `SKILL.md` 当第一个坏例**先跑出真红，再在重写后的字节上跑绿。
  通过：每条删除有 D 编号或规则依据；检查存在且坏例非零、好例零；坏例之一是「候选成品卡里同一坐标只改主段落、漏改表格行」这一形态，且检查扫描对象是**候选成品卡与技能正文两类文件**。
  失败：有删除答不出规则；或检查不存在；或只有一句提醒；或坏例在重写后已无对象（空集恒绿）。
  反例：写一句「改坐标后记得同步全卡」的新散文并声称已转检查——那是提醒，不是检查。
  证据：`acceptance/AC-PRUNE-007/receipt/`（坏例与好例的命令、退出码、原输出）。
  当前字节重验（2026-12-15）：当前 122 行字节下合同测试 6 条负控与 2 条正控绿；提供候选卡目录时 9/9 全绿；D1–D9 的删除项在当前正文与两张模板中 0 命中；读数见 `quality/evidence/close-p40-partials/AC-PRUNE-007-current-readback.txt` 与 `skill-prune-contract-with-candidate.output`。
  #### AC-PRUNE-007 的转检查断言清单（写集第 8 个路径，主会话 2026-12-12 答选 A）
  新建 `tests/contract/skill-prune-contract.test.mjs`，只加下表的断言；不改任何既有测试文件。
  | # | 断言 | 坏例（应红） | 好例（应绿） |
  | --- | --- | --- | --- |
  | 1 | ~~`skills/skill-prune/SKILL.md` 行数 ≤80~~（已随 `c909a3e1` 删除：大小只作读数） | — | — |
  | 2 | ~~同文件字节 ≤5,120~~（已随 `c909a3e1` 删除：大小只作读数） | — | — |
  | 3 | 全卡坐标扫描：`skills/skill-prune/SKILL.md` 里每个 `路径:行号` 反查得到**同角色符号** | 现版 `:80` 这类旧行号（真实存在过）与人为「只改主段落、漏改表格行」的成品卡 | 全部指向当前角色的行 |
  | 4 | 全卡坐标扫描：`references/*.md` 里每个 `路径:行号` 同法核 | 把 `inventory.md` 的一处行号改成缺行 | 全部指向当前行 |
  「同角色符号」的解析规则（写死，供 T004 实现）：坐标取 `路径:行号` 或 `` `路径` ``＋同段内的锚名；
  反查时打开该文件第 `行号` 行，要求该行包含该锚名或其对应符号名（锚名到符号名的映射表写在测试文件顶部，逐条给 3–8 个；映射表里没有的坐标按「未覆盖」记，不计绿）。
  扫描对象固定两类：`skills/skill-prune/**.md` 与候选成品卡目录；空集（扫到 0 个坐标）按红处理，不按绿。
  执行时点：重写前先跑一次（对现版字节），出真红；重写后同一命令出绿。
  两条不做的：
  - 不把断言写成「文件存在」「包含某词」——那判不出坐标漂移。
  - 不把上限写进运行时或 CLI 门；它只是本技能的合同测试，不新增控制面。

- [ ] **AC-PRUNE-008**：盲评可复核
  关联FR-PRUNE-007。
  验证：读分数表、裁判原件与密封映射：裁判的 provider 家族与执行者不同（不是「模型名不同」）；裁判输入 `grep` 无分支名、提交号、作者备注；映射密封文件存在。
  通过：三项全过；三项任一项拿不到真实值即记 `incomplete`，不记通过。
  失败：裁判与执行者是同一 provider 家族（含「另一个子代理但同族」）；或任一项无原件。
  反例：匿名 ID `P01–P09` 加不同子代理，但同一模型家族——上下文独立、模型不独立。
  证据：`acceptance/AC-PRUNE-008/judge.json`（裁判身份、模型 id、输入清单）。

- [ ] **AC-PRUNE-009**：报告列出从未打开的文件
  关联FR-PRUNE-006、FR-PRUNE-008。
  验证：读运行记录与报告，核「本次从未打开」清单及其数据来源。
  通过：清单非空或明写「无」并给依据；数据来自逐次 transcript 解析，不来自参与者自述。
  失败：只写「未核验」，或清单来源是自述。
  反例：清单列的是「系统提示里没有的文件」，而不是「这次运行实际没打开的文件」——两件事。
  证据：`acceptance/AC-PRUNE-009/never-opened.md`（清单＋解析命令）。

- [ ] **AC-PRUNE-010**：未测保旧，不继承旧分
  关联FR-PRUNE-008。
  验证：`shasum -a 256 skills/skill-prune/SKILL.md` 与分数/决定绑定的 sha256 比对。
  通过：相等；或不相等但记「未测」且旧版原字节未动。
  失败：新字节沿用上一轮中位数。
  反例：改了两个词后仍用上一轮 8/10/10 的中位结论——字节变了，分数没重取。
  证据：`acceptance/AC-PRUNE-010/sha256.txt`（仓内字节与结论绑定值的两行读数）。

- [ ] **AC-PRUNE-011**：E 的处置能打开到路径＋命令＋退出码
  关联FR-PRUNE-003。
  验证：逐行打开盘点表里 E 行的「处置与证据」。
  通过：每行都能打开到回执路径＋命令＋退出码。
  失败：只写「已有测试」，或指向一个不覆盖该声明的绿测试。
  反例：证据指向 `tests/contract/x.test.mjs` 退 0，但该测试断言的是别条规则——绿在这里不承载那句声明。
  证据：`acceptance/AC-PRUNE-011/receipts-index.md`（E 行与回执的一对一表）。

- [ ] **AC-PRUNE-012**：根说明只留判断和必要指针，正文不复述模板字段
  关联FR-PRUNE-014。
  验证：读正文第 2 步与两个 references 的表头。
  通过：正文有一条「根说明只留判断和必要指针」（可指向测试/合同/模块卡的规则以指针出现），并写出 J 的当前定义（「为什么不能自动化、在哪里用，最多两行」）；正文不出现 5 列或 8 列表头的第二份完整陈述。
  失败：正文与模板两处各写一份表头；或第 2 步没有这条规则；或 J 定义缺「为什么不能自动化／在哪使用」。
  反例：第 2 步写了「根说明只留判断」，同一节又把 5 列表头抄一遍——规则在、单一权威破了。
  历史判据（保留，不再执行）：原「根说明只留 J，能指测试/合同/模块卡的改指针」＋ J 判定串「机器只能记录不能裁决＋最多两行：为什么不能自动化、在哪使用」；当前 v8 口径见上（2026-12-15 重绑见 `quality/evidence/close-p40-partials.md`）。
  证据：`acceptance/AC-PRUNE-012/root-rule.md`（规则行与表头出现处的行号）。

- [ ] **AC-PRUNE-013**：条件命名是 A/B/C 并能对应三档
  关联FR-PRUNE-004。
  验证：`grep -n` 正文、预登记与分数表里的条件名。
  通过：三处都出现 A/B/C，并分别对应「全量／仅领域／最小根（0 技能/额外文档）」。
  失败：仍以 F/D/M/N 作主条件名。
  反例：正文写 A/B/C，预登记表仍用 F/D/M 行——报告出现两套名字。
  证据：`acceptance/AC-PRUNE-013/naming.txt`。

- [ ] **AC-PRUNE-014**：裁判输入去标识
  关联FR-PRUNE-007。
  验证：三项各一条命令：①`grep -nE 'index [0-9a-f]{7,40}\.\.[0-9a-f]{7,40}|\\b[0-9a-f]{40}\\b'`；②分支名 `grep -nE '^(On branch|分支)|\\b(feature|fix|chore|main|master)/[A-Za-z0-9._-]+'`；③作者备注 `grep -nE '^(注|备注|Note|TODO|作者)[:：]'`。
  通过：三项各自 0 命中，逐份输入的命中数与退出码都写进证据。
  失败：命中 diff 头。
  反例：把 40 位 SHA 改成 7 位短号——仍能定位到提交，去标识没成立。
  证据：`acceptance/AC-PRUNE-014/grep.txt`（逐份输入与命中数）。

- [ ] **AC-PRUNE-017**：C 条件真的只挂最小根
  关联FR-PRUNE-004。
  验证：解析 C 条件三个运行目录的逐次 transcript，数 `skills/`、`specs/`、`docs/`、`GLOSSARY.md` 四类路径的打开次数。
  通过：四类路径打开次数各为 0；C 目录的挂载清单只有最小根说明一项。
  失败：任一 C 目录里出现这四类路径的打开记录，或挂载清单列了第二份文档。
  反例：把目录改名成 `spec/` 或把 `GLOSSARY.md` 塞进根说明的附件里——名字变了，挂载没变。
  证据：`acceptance/AC-PRUNE-017/c-isolation.json`（三类路径的逐步解析结果）。

- [ ] **AC-PRUNE-018**：外源 finding 逐条四态处置
  关联FR-PRUNE-015。
  验证：读审查处置表，逐条核 `fixed`／`rejected_invalid`／`accepted_risk`／`needs_human` 与理由，并核每条修复指向的字节或断言。
  通过：每条 finding 有四态之一与理由；`accepted_risk` 绑定该条发现的真实答复；修复项有可打开的复验位置。
  失败：某条只写「已处理」；或空 findings 被当作通过。
  反例：把三条未修 finding 合并成一行「其余不影响」——合并处置不逐条，无法复核。
  证据：`acceptance/AC-PRUNE-018/disposition.md`。

- [ ] **AC-PRUNE-015**：五件交付物各可独立打开
  关联FR-PRUNE-011。
  验证：五个路径各 `test -e`：盘点表、强制回执目录、预登记页、运行记录目录、分数与决定。
  通过：五件齐，各能打开到正文或原件。
  失败：缺强制回执或缺运行记录。
  反例：把「分数与决定」并进「运行记录」一份文件，看起来五件实则四件——合并件不算两件。
  证据：`acceptance/AC-PRUNE-015/five.md`（五条 `test -e` 与退出码）。

- [ ] **AC-PRUNE-016**：G1–G9 逐项关闭或具名未闭合
  关联FR-PRUNE-015。
  验证：读九行关闭表，逐行核对：每行必须写一个 AC 编号（G1–G8 全在此列）或「未闭合＋owner＋恢复条件」。
  通过：G1–G8 八行各有 AC 编号且该 AC 通过；G9 允许具名未闭合，但必须给 owner 与恢复条件；九行证据路径都可打开。
  失败：某行只写「已修」「已处理」；或 G1–G8 任一行写成「具名未闭合」；或行内 AC 编号不属于 AC-PRUNE-001…018。
  反例：G4（实际打开无独立记录）写「已审视」，证据却是参与者自述清单——自述不是独立记录。
  证据：`acceptance/AC-PRUNE-016/closure.md`。
  当前字节重验（2026-12-15）：G6 的原读数「两值相等」已不成立，当前按 AC-PRUNE-010 第二分支 pass；G1/G3/G4/G5/G8 依赖的 AC 仍未闭合，关闭表按当前状态重读见 `quality/evidence/close-p40-partials/AC-PRUNE-016-current.md`；本 AC 因此仍为 partial，owner＝主会话。

## Appendix A 增量：G1–G9 关闭口径（与 AC-016 配对）

| 缺口 | 关闭判据 | 对应 AC |
| --- | --- | --- |
| G1 未按 A/B/C 跑，C 不严格 | 三条件名为 A/B/C；C 只挂 `AGENTS.md`，`skills/`、`specs/`、`docs/`、`GLOSSARY.md` 打开次数各为 0 | AC-004、AC-013、AC-017 |
| G2 条件命名不一致 | 报告出现 A/B/C 且能对回三档 | AC-013 |
| G3 裁判同 provider | 裁判模型 id 与执行者不同 provider 家族 | AC-008 |
| G4 实际打开无独立记录 | 打开清单由逐次 transcript 解析得出 | AC-009 |
| G5 盲评含 SHA | 裁判输入 0 命中 SHA/分支/备注 | AC-014 |
| G6 最终候选未测 | 结论绑定的 sha256 等于仓内最终字节的 sha256；或不相等但记「未测」且旧版原字节未动（AC-010 第二分支；2026-12-15 重绑） | AC-010 |
| G7 复发失败未转检查 | 坐标类失败有仓级检查，现版字节当第一个坏例先红，重写后绿 | AC-007 |
| G8 无未打开清单 | 报告有「从未打开」清单（或明写无） | AC-009 |
| G9 外源 finding 未全闭合 | 两路审查的每条 finding 有四态之一与理由，修复项有可打开的复验位置 | AC-018 |

## 编号对照（本增量恰好一张）

| 中文编号 | 机器编号 |
| --- | --- |
| 需求 33／34／35 | R33／R34／R35 |
| 验收 1–18 | AC-PRUNE-001…AC-PRUNE-018 |
| 验收 A1–A15（来自 006 §6） | A1→AC-001、A2→AC-002、A3→AC-003、A4→AC-004、A5→AC-005、A6→AC-006、A7→AC-007、A8→AC-008、A9→AC-009、A10→AC-010、A11→AC-011、A12→AC-012、A13→AC-013、A14→AC-014、A15→AC-015；AC-016（G1–G9 关闭表）、AC-017（C 隔离）、AC-018（外源四态处置）是 A1–A15 之外的三条，不占 A 号 |
| 事实 1–5 | PFACT-001…PFACT-005 |
| 缺口 G1–G9 | G1…G9（006 §3.4） |

## 来源绑定

| 条目 | 来源 | source_status |
| --- | --- | --- |
| FR-PRUNE-001–003、AC-001–003、AC-011–012 | R33 与重设计 §五步 1–2 | current |
| FR-PRUNE-001、AC-PRUNE-001 的 2026-12-14 变更（大小只作读数） | 用户 2026-12-14 本会话决定＋提交 `c909a3e1` | current；原始决定与复算见 `quality/evidence/close-r33.md`，旧判据保留为历史 |
| FR-PRUNE-004–007、AC-004、AC-008–009、AC-013–014、AC-017 | R34 与重设计 §五步 3 | current |
| FR-PRUNE-008–015、AC-005–007、AC-010、AC-015–016、AC-018 | R35 与重设计 §五步 4、§六–§八 | current |
| G1–G9 关闭口径 | `research/2026-12-12-006-…-gap.md:190-201` | current |

## 20 包功能规格（P21–P40）

本节把 42 条需求里 P21–P40 二十个包的功能需求与验收并入同一份规格；G1（P1）增量保留在上文不动。
本节只回答「做什么、验收什么」：实现步骤、命令与停止条件留在各 Phase 卡，判据正文只在 Appendix A（续）。
编号沿用 Phase 卡已声明的 FR/AC（如 `FR-PROOF-001`、`AC-P1-001`、`AC-12`）；卡未声明的由本节补 `FR-P<包号>-…`／`AC-P<包号>-…` 形式，两套编号的对照见「20 包编号对照」。
来源列写 R 编号（新增需求）或 N 编号（补全需求）与 Phase 号；证据根统一在 `quality/evidence/build-code/P<包号>/acceptance/`。
不确定项逐条写「未证＋owner」，不补默认值。
本次并入后的材料门读数只认 `quality/evidence/spec/spec-check.txt` 的当前字节（读数随手更新，本文不复写数字）：spec 段 unknown FR/AC 与追踪缺行为 0，剩余红按类归因到 Phase 卡字段（readiness 行、RED/GREEN、使用场景、Files、gate_cmd 等），不是编号问题。

### P21 能力可证

**功能需求**

- **FR-PROOF-001**：规划第 3 步调研出口挂三张表——现在真跑得起来的能力、未验证假设、历史故障账；缺一张即点名并停住，不进第 4 步。来源：R01；Phase：P21；状态：current。
- **FR-PROOF-002**（2026-12-15 范围收窄：抽样 3 条能力）：「我们已经有这个能力」以现状能力表抽样 3 行逐条配真跑的命令、输入、真实根、读数与可点回执；拿不出回执写「未验证」＋owner。抽样范围＝当前能力表 3 条，其余能力不进本 AC 的分母，保持「未验证」，不因表存在转「已具备」。原 R02 的「每条」保留为历史原句；剩余能力若要在本任务声明已具备，owner＝主会话，最晚在下一次真实规划任务第 3 步出口前决定扩样或补跑并落回执。来源：R02＋2026-12-15 抽样范围决定（理由与四问见 `quality/evidence/close-p1.md`）；Phase：P21；状态：current（2026-12-15 抽样口径）。
- **FR-PROOF-003**：方向定稿前由未参与写方案的执行者用真实输入跑通最小一步，记录执行者身份、独立性依据、命令、回执与目标效果七件。来源：R03；Phase：P21；状态：current。
- **FR-PROOF-004**：每条「还不知道」写 owner 与最晚关闭步骤；到期未验的假设标「已退出」，不再留在方向里撑承诺。来源：R04；Phase：P21；状态：current。
- **FR-PROOF-005**：用历史「看到有就当能用」的坏样本复算，至少推翻一条「已具备」并给现值。来源：R05；Phase：P21；状态：current。

**验收**：`AC-P1-001`…`AC-P1-005`（判据见 Appendix A（续））。

### P22 需求可接手

**功能需求**

- **FR-P22-001**：需求索引逐行回答「谁｜什么时候｜拿它做什么」，缺槽行显式带 `unknown`＋owner，不删条目降标准。来源：R06；Phase：P22；状态：current。
- **FR-P22-002**：每行写「量什么｜在哪量｜什么算失败」，并抽一正一反两例；只写「按流程做」不算。来源：R07；Phase：P22；状态：current。
- **FR-P22-003**：同一事实只有一处正文，其余引用点都能解析回它；出现第二处正文即不合格。来源：R08；Phase：P22；状态：current。
- **FR-P22-004**：四行同版展示、逐条确认、换版失效；每条答复绑需求号、展示 sha 与原文。**2026-12-14 正式收窄**：逐条确认槽保留，确认来源＝2026-12-13 六项会话确认＋测试路线（`test_simulated`）；不要求用户再逐条答 42 条；形状 pass、逐条实答不适用（原「0 条实答、R09 未兑现」与 AC-P22-004 原 `incomplete` 保留为历史）。理由：设计/收敛已在前序完成，逐条重复确认无新增信息；用户 2026-12-14 明确拒绝（逐字原件不在仓内，主会话转述，owner＝主会话）。来源：R09；Phase：P22；状态：current（2026-12-14 收窄口径）。

**验收**：`AC-P22-001`…`AC-P22-005`（判据见 Appendix A（续））。

### P23 门的强制与边界

**功能需求**

- **FR-P3-001**：门禁机制登记到真实调用者、触发点与 `package.json` 检查命令；只登记测试或路径存在不 import 的条目必须被拒。来源：R10；Phase：P23；状态：current。
- **FR-P3-002**：未授权、身份不符、环境不符三类越权在真实动作入口被拒，拒绝后目标 HEAD、任务材料、计划原件、回执与 `facts.jsonl` 六样快照不变。来源：R11；Phase：P23；状态：current。
- **FR-P3-003**：按符号删门后坏输入能推进、回归红；还原后同一命令回绿且生产文件状态前后逐字相等。来源：R10；Phase：P23；状态：current。

**验收**：`AC-P23-001`…`AC-P23-003`（判据见 Appendix A（续））。

### P24 第 2–5 步真门

**功能需求**

- **FR-P24-001**：第 2 步四行逐条展示并收同版逐条答复；组级答复、缺条或版本不符即红并点名 R 编号。来源：R12；Phase：P24；状态：current。
- **FR-P24-002**：第 3 步首个外部检索与内部 brief 之前核第 2 步答复同版；错版则 `blocked`、`external_calls=0`，不产生输出目录。来源：R13；Phase：P24；状态：current。
- **FR-P24-003**：第 4 步拆包复算：依赖不得倒序、一条 AC 只落一个任务、来源不重复不缺失、`one_person=two` 必须写理由与复核人。来源：R14；Phase：P24；状态：current。
- **FR-P24-004**：第 5 步三列薄地图先落证据区并同版展示；收到同版真答前，两个保存入口都写不出工作树 `prd.md` 与 `tasks/`，确认后能首写且地图一致。来源：R15；Phase：P24；状态：current。

**验收**：`AC-12`、`AC-13`、`AC-14a`、`AC-14b`、`AC-15a`、`AC-15b`、`AC-P24-007`（判据见 Appendix A（续））。

### P25 第 6–9 步真门

**功能需求**

- **FR-P25-001**：第 6 步方向审只对当次确认的骨架与同版问答；记录的 `planning_binding` 两个摘要必须与确认文件、骨架字节相等，版本不符即具名拒绝且 provider 调用为零。来源：R16；Phase：P25；状态：current。
- **FR-P25-002**：第 7 步写派发件前核第 5 步确认、第 6 步回件与每条 finding 处置；缺一件则 `PLANNING_SUPPLY_UNMET`、exit 1，且 `--out` 目录不存在。来源：R17；Phase：P25；状态：current。
- **FR-P25-003**：第 8 步细节审给一句可判处置：逐卡核对「谁／何时／失败信号」与 `#breakdown-method` 五问，未提供的写覆盖限制并点名该卡与「谁在哪核」。来源：R18；Phase：P25；状态：current。
- **FR-P25-004**：第 9 步细节确认必须覆盖当次已存在的任务文件，不能拿第 5 步骨架那次答复顶替；记录每条材料 `sha256`。来源：R19；Phase：P25；状态：current。

**验收**：`AC-P25-001`…`AC-P25-006`（判据见 Appendix A（续））。

### P26 保存与确认

**功能需求**

- **FR-P26-001**：规划档与便携 PRD 两个保存入口用同一道判定；首写与换版重写都查第 4 步复算、最小链、第 5 步展品展示与同版真答，缺一件即具名拒绝且保旧稿字节。来源：R20；Phase：P26；状态：current。
- **FR-P26-002**：`recordConfirmation` 之前核本次展品、原答与拆包复算、最小链两项供件；缺件记不下来，只接第 5 步骨架确认，第 9 步归 P25。来源：R21；Phase：P26；状态：current。
- **FR-P26-003**：真删旧的「类型标签＋文件名＋声明档位就放行」授权；P24 两处首写门并入唯一判定，删前清点消费者、删后定向回归绿，旧失败原件只读保留。来源：R22；Phase：P26；状态：current。

**验收**：`AC-P26-001`…`AC-P26-006`（判据见 Appendix A（续））。

### P27 摘门回归网

**功能需求**

- **FR-P27-001**：四个具名测试文件补正负对照：正例绿、反例红并点名；坏输入被具名拒绝且不留副作用。来源：R23-a；Phase：P27；状态：current。
- **FR-P27-002**：`human-confirm`／`authorize`／`git-authorize`／`task-close` 四个只读边界不改原合同与调用方，并各有一条「拒绝后字节／HEAD／ref 不变」断言。来源：R23-b；Phase：P27；状态：current。
- **FR-P27-003**：20 问 1–11 逐问给「今日仍成立／已过期／待证」三值结论与证据路径，12–20 只点名 owner。来源：R23-c；Phase：P27；状态：current。
- **FR-P27-004**：调研回放真跑一次并至少推翻一条历史「已具备」，或如实写「未推翻」与原因；六条检验 1/2/6 有落点，3/4/5 指到承接包。来源：R23-d；Phase：P27；状态：current。
- **FR-P27-005**：7 条风险逐句给 owner、恢复条件与今日状态；不拿「已登记」当已处置。来源：R23-e；Phase：P27；状态：current。

**验收**：`AC-P27-001`…`AC-P27-007`（判据见 Appendix A（续））。

### P28 十处口径收口

**功能需求**

- **FR-P28-001**：被压成半句的十处判据各补回判据、落点与判法；超预算要有具名处置，读者按表能逐行打开原件。来源：R24；Phase：P28；状态：current。
- **FR-P28-002**：七处「只读四组会漏」的口径各有具体落点与可打开原件；`acceptance.md` 只放五行指针，不复制判据正文。来源：R25；Phase：P28；状态：current。

**验收**：`AC-P28-001`…`AC-P28-004`（判据见 Appendix A（续））。

### P29 需求发现闸

**功能需求**

- **FR-P29-001**：需求发现闸的八个动作在各声明步出口真执行；每动作有产物，缺一件点名动作号；缺 `task.json`、身份门不成立同样被拒。来源：R26；Phase：P29；状态：current。
- **FR-P29-002**：一条需求一条答，组级答复不推进；四件意图逐条认过；第 1 步四档列全；调研→确认→拆包顺序有步出口拦。来源：R27；Phase：P29；状态：current。
- **FR-P29-003**：四类假动作（4 条卡、组级答复、空草图、自造答复）各有一条能红的负例；17 行报告缺一行即停并点名；S1–S8 结论是可解析的行。来源：R28；Phase：P29；状态：current。

**验收**：`AC-P29-001`…`AC-P29-007`（判据见 Appendix A（续））。

### P30 方案门与研究质量

**功能需求**

- **FR-P30-001**：正式意图写入门从方案出口移到需求发现闸；首次读拆包正文、首次派包、首次用草图三处拦截点保留，第四处移走。来源：R29-a、R29-b；Phase：P30；状态：current。
- **FR-P30-002**：第 3 步出口按「当稿认可」判：v1 待答退非零并点名结论，v1 认可退 0，v0 任务保持旧行为，配置损坏 fail-closed。来源：R29-b；Phase：P30；状态：current。
- **FR-P30-003**：研究原件四节（现状与依据、候选与取舍、具体草图、用户原答）真有内容；草图有机器可读展品；答复绑 `ref`、`sha`、版本与题号；独立读者结论落盘并绑所判字节。四档同一业务题与读者身份真实性不在机器覆盖内：未证，owner＝P30 执行者。来源：R30-1…R30-4；Phase：P30；状态：current。
- **FR-P30-004**：题面模板与真实档位一致；出口不要求任何检索件，用「无检索件的好例退 0」证明它不是搜索技能。来源：R30-5、R30-6；Phase：P30；状态：current。

**验收**：`AC-P30-001`…`AC-P30-006`（判据见 Appendix A（续））。

### P31 红基线与 P0 收口

**功能需求**

- **FR-P31-001**：四套件基线可复现、可差集、会报 `stale`；`expected_failures` 与实际失败名完全相等才算 `match`，旧红逐名入基线。来源：R31／E06、E07；Phase：P31；状态：current。
- **FR-P31-002**：E01（归档卡指针）与 E02（声明顺序断言）各修好，且回退指针／四个坏例必须再红；不许删断言求绿。来源：R31／E01、E02；Phase：P31；状态：current。
- **FR-P31-003**：E03 规划档两个生效点各有读数，记录四件齐；首写前不可判要写明，不写「整项已解决」。来源：R31／E03；Phase：P31；状态：current。
- **FR-P31-004**：E04 规划宿主真实回放缺口如实记 `unavailable`：写清为什么本任务不能关、下次补哪五个字段。未证：本任务档位为普通，owner＝主会话／下一次规划级任务。来源：R31／E04；Phase：P31；状态：current。
- **FR-P31-005**：状态字段口径钉死为「以判词与任务根原件为准，不以 spec 状态行为准」；四处反例两边都能打开，草案可并入决策日志。来源：R31／E05、C-11；Phase：P31；状态：current。
- **FR-P31-006**：既有 9＋23 条旧红逐名入基线，不修；新出现失败名要能被差集抓到。来源：R31／E06、E07；Phase：P31；状态：current。

**验收**：`AC-P31-001`…`AC-P31-007`（判据见 Appendix A（续））。

### P32 五件延后产物

**功能需求**

- **FR-P32-001**：旧改题加机检：影响清单存在、九列且编号连续、题面 `sha` 与清单绑定、题面五件齐；第 4 步未答不得写「受影响范围」；零信号放行，声明与实物冲突按有信号严格判。来源：I1；Phase：P32；状态：current。
- **FR-P32-002**：使用路径 E、F 各补一条删实现即红的断言；A/B/C 各立一份人读协议（动作／看什么／什么算过／什么算不过），并明写只有 D＋E＋F 有机器覆盖。来源：I2；Phase：P32；状态：current。
- **FR-P32-003**：AC-DOC-003 按当前字节重采六场景读数、重出带 `sha` 的判词；旧判词标 `superseded`，一字未动。来源：I3；Phase：P32；状态：current。
- **FR-P32-004**：33 个被 vitest 当空套件收的 `node:test` 文件补进 `exclude`，并加双向防漂检查：再漏一个红、误排真 vitest 测试也红。来源：I4；Phase：P32；状态：current。
- **FR-P32-005**：T002 状态出更正件，分「读者入口／机器面／读回面／状态面」四段；重跑在当前权限下不可执行要附原输出，不把 pass 写成闭环。来源：I5；Phase：P32；状态：current。

**验收**：`AC-P32-001`…`AC-P32-007`（判据见 Appendix A（续））。

### P33 skill-prune 复跑

**功能需求**

- **FR-P33-001**：合同可复跑；当前（`c909a3e1` 后）`tests 9 / pass 8 / fail 0 / skipped 1`，skip 例写「未运行」，不把 skip 计成绿；历史读数 `tests 12 / pass 11 / fail 0 / skipped 1` 保留。来源：R33、R34、R35；Phase：P33；状态：current。
- **FR-P33-002**：三件字节重算：`SKILL.md` 大小只作读数（不设上限，2026-12-14 决定），两张模板行数与 `sha` 与交付读数逐字相等；历史读数（75 行/4,953 B、11 行/968 B、13 行/814 B）只对旧字节有效。来源：R33；Phase：P33；状态：current。
- **FR-P33-003**：18 行回读台账逐行核证据路径、绑定 `sha`、状态与处置；AC-PRUNE-010 记 `stale`、AC-PRUNE-006 记 `needs_human`，无一行把旧字节写成当前 pass。来源：R34、R35；Phase：P33；状态：current。
- **FR-P33-004**：P20 作者只读协议能说出复跑命令、当前 9/8/0/1（历史 12/11/0/1）、skip 理由、stale 名单与禁区「不动 skill-prune」。来源：R35；Phase：P33；状态：current。

**验收**：`AC-P33-001`…`AC-P33-004`（判据见 Appendix A（续））。

### P34 宿主执行前检查点未覆盖

**功能需求**

- **FR-P34-001**：试着把宿主展示、发送、启动代理接到 `任务＋步骤＋展品` 绑定的执行前检查点；接不上如实记 `uncovered`／`blocked`＋owner＋恢复条件，不把 brief 生成成功当宿主已拦，不造 `tools/pre-execute*`，不改宿主协议文案。未证：当前无生产 caller，owner＝宿主维护者。来源：R36；Phase：P34；状态：current（未覆盖）。

**验收**：`AC-P34-001`…`AC-P34-005`（判据见 Appendix A（续））。

### P35 碰模块先判

**功能需求**

- **FR-P35-001**：`specs/backend/architecture.md` 补「碰一个模块先判」判据节：三行记录（按规则判过／不重构／新判断已纯函数化）、三种判错形态、三问答案与证据清单，读者能照填。来源：N1；Phase：P35；状态：current。
- **FR-P35-002**：三行引用的证据今天打得开：三个测试文件命中、`reuse-rule.mjs` 零 import、兼容测试 `pass 5 / fail 0`；缺口行写 owner 与恢复条件。来源：N1；Phase：P35；状态：current。
- **FR-P35-003**：`AGENTS.md` 与 `specs/backend/README.md` 两处导航一步点到判据节，不复制字段名与判据正文。来源：N1；Phase：P35；状态：current。
- **FR-P35-004**：没读过卡的陌生人只拿判据节与一个真实模块路径，能写出一份三行记录。来源：N1；Phase：P35；状态：current。

**验收**：`AC-P35-001`…`AC-P35-004`（判据见 Appendix A（续））。

### P36 诊断三问

**功能需求**

- **FR-P36-001**：验收域正本写清三问：它原本应该怎样、这个症状可能从哪来、怎么证伪我的猜测；每问「算答过」指到具体对象，答不出就停、记 `incomplete`＋谁补；措辞只在正本一处。来源：N2；Phase：P36；状态：current。
- **FR-P36-002**：规划第 2 步与第 4 步各有一个可执行判据位：陌生人拿真实症状能写三行；缺证伪检查的任务票判「未收敛」。来源：N2；Phase：P36；状态：current。
- **FR-P36-003**：卡面审查第 8 问能问出三问、判得掉假答案（只写「可能是缓存问题」按未答记）；不新增第 5 条及以后的问域。来源：N2；Phase：P36；状态：current。
- **FR-P36-004**：三处接线在，判法只有正本一处；`steps.json` 字节不变，没有新增字段或第二套判法。来源：N2；Phase：P36；状态：current。
- **FR-N2-001**：Phase 卡草案兼容锚，等同 FR-P36-001（正本三问）。来源：N2；Phase：P36；状态：current。
- **FR-N2-002**：Phase 卡草案兼容锚，等同 FR-P36-002（第 2 步判据位）。来源：N2；Phase：P36；状态：current。
- **FR-N2-003**：Phase 卡草案兼容锚，等同 FR-P36-002 的缺证伪检查面。来源：N2；Phase：P36；状态：current。
- **FR-N2-004**：Phase 卡草案兼容锚，等同 FR-P36-003（卡面第 8 问）。来源：N2；Phase：P36；状态：current。
- **FR-N2-010**：Phase 卡草案兼容锚，等同 FR-P36-002 的第 4 步判据位。来源：N2；Phase：P36；状态：current。

**验收**：`AC-P36-001`…`AC-P36-005`（判据见 Appendix A（续））。

### P37 整链与改对

**功能需求**

- **FR-P37-001**：一条链七环；调研、需求、计划、实现、验收五个环节各对应环；四个阶段出口各写一行四段式整链读数；未到环、预计阶段、未接环与 owner 必须点名；五环节不写成第二条链。来源：N3；Phase：P37；状态：current。
- **FR-P37-002**：判一次修改对不对落三件：坏例原件（改前读数）、复跑回执（改后字节与同一坏例身份）、处置（`改对`／`未改对`／`不可判`）；四类不算（只写说明、复跑别的绿测试、只写「已修」、三件齐仍挂写改对）各被拒。来源：N4；Phase：P37；状态：current。
- **FR-P37-003**：整链形状只在 `skills/spec-analyze/SKILL.md` 一处，验收域只放规则与指针；判定器 8 条断言可复跑，两个坏例被拒。来源：N3、N4；Phase：P37；状态：current。

**验收**：`AC-P37-001`…`AC-P37-004`（判据见 Appendix A（续））。

### P38 checker 与 runtime 共享事实

**功能需求**

- **FR-P38-001**：`specs/api/contract.md` 写清 6 个顶层导出与 7 个成员的真实调用点、返回/失败形态、四个 CLI 退出码与两个 `TypeError` 码；名单外导出生产零 import 调用（29−6＝23；其中 3 个同时是 7 成员、只对顶层 import 零命中）。来源：N5；Phase：P38；状态：current。
- **FR-P38-002**：checker 头注释只留一行指针，不复制名单；首句说清「步门判定＋报告」。来源：N5；Phase：P38；状态：current。
- **FR-P38-003**：第 5／7 步正负对照只用真实 `specs/<task_id>` 或隔离夹具；归档根只作负控；记录四字段 `root`／`kind`／`owner_task_id`／`command` 与命令逐项对得上。来源：N5；Phase：P38；状态：current。
- **FR-P38-004**：研究出口旧前缀「方案调研出口：」不变，第 5／7 步的根拒绝串以 `第 N 步：材料根` 开头。来源：N5；Phase：P38；状态：current。
- **FR-N5-001**：Phase 卡草案兼容锚，等同 FR-P38-001 的 6＋7 导出名单面。来源：N5；Phase：P38；状态：current。
- **FR-N5-002**：Phase 卡草案兼容锚，等同 FR-P38-001 的失败语义面。来源：N5；Phase：P38；状态：current。
- **FR-N5-003**：Phase 卡草案兼容锚，等同 FR-P38-003（第 5／7 步正控根）。来源：N5；Phase：P38；状态：current。
- **FR-N5-004**：Phase 卡草案兼容锚，等同 FR-P38-003 的记录四字段面。来源：N5；Phase：P38；状态：current。
- **FR-N5-005**：Phase 卡草案兼容锚，等同 FR-P38-002（头注释）。来源：N5；Phase：P38；状态：current。

**验收**：`AC-P38-001`…`AC-P38-004`（判据见 Appendix A（续））。

### P39 同一提示不重复弹

**功能需求**

- **FR-P39-001**：先定位提示的 emit 点：文件＋行＋调用链；六个锚点逐个给保留/排除理由；两次同参数运行的 `diff` 为空；候选不写成结论。来源：N6；Phase：P39；状态：current。
- **FR-P39-002**：默认输出把逐条 `report-only` 折成一行含检查器名与行数的摘要；失败与阻断仍全文，不折叠；退出码不变。来源：N6；Phase：P39；状态：current。
- **FR-P39-003**：`--verbose` 输出与改动前基线逐字 `diff` 为空；注入失败仍 exit 1 且全文可见。来源：N6；Phase：P39；状态：current。
- **FR-P39-004**：不新增门、字段或账本；写集只含 `run-checks.mjs`、输出测试与证据目录，`task.json` 不动。来源：N6；Phase：P39；状态：current。

**验收**：`AC-P39-001`…`AC-P39-004`（判据见 Appendix A（续））。

### P40 skill-prune 30 份正文

**功能需求**

- **FR-P40-001**：把已交付的 skill-prune 方法逐份用到 30 份正文：主文缩短、节名锚保留、该份测试 0 fail、独立读者按原场景复述通过；四条件逐份成立，不拿总字节代替逐份。来源：P20-1、P20-2；Phase：P40；状态：current。
- **FR-P40-002**：试点回执能被第二个人照四条命令复跑；30 份逐份回执的「处置」与 `git diff` 一致，四个读数齐。来源：P20-2；Phase：P40；状态：current。
- **FR-P40-003**：25 处死锚改有效或删除、`build-prd` 第 5/6 条不占步号、五份「不动判词」各带依据与解封条件；不删判据、不批量改字。来源：P20-3、P20-4；Phase：P40；状态：current。

**验收**：`AC-P40-001`…`AC-P40-006`（判据见 Appendix A（续））。

## 20 包编号对照

Phase 卡先声明的编号与本节补的编号并存时，以本表为准；两条都指同一验收对象，不新增第二套判据。

| 包 | 需求来源 | FR 编号 | AC 编号 | 说明 |
| --- | --- | --- | --- | --- |
| P21 | R01–R05 | FR-PROOF-001…005 | AC-P1-001…005 | AC-P1 是 Phase 卡原编号，不是 G1 的 AC-PRUNE |
| P22 | R06–R09 | FR-P22-001…004 | AC-P22-001…005 | 卡未造 FR/AC，本节补 |
| P23 | R10、R11 | FR-P3-001…003 | AC-P23-001…003 | 卡内 FR-P3 原编号 |
| P24 | R12–R15 | FR-P24-001…004 | AC-12、AC-13、AC-14a/b、AC-15a/b、AC-P24-007 | 前六条沿用卡内验收名；回归面本节补 AC-P24-007 |
| P25 | R16–R19 | FR-P25-001…004 | AC-P25-001…006 | 卡未造 AC，本节补 |
| P26 | R20–R22 | FR-P26-001…003 | AC-P26-001…006 | 卡未造 AC，本节补 |
| P27 | R23-a…e | FR-P27-001…005 | AC-P27-001…007 | 卡未造 AC，本节补 |
| P28 | R24、R25 | FR-P28-001…002 | AC-P28-001…004 | 卡未造 AC，本节补 |
| P29 | R26–R28 | FR-P29-001…003 | AC-P29-001…007 | AC 沿用卡内 |
| P30 | R29–R30 | FR-P30-001…004 | AC-P30-001…006 | AC 沿用卡内 |
| P31 | R31／E01–E07 | FR-P31-001…006 | AC-P31-001…007 | AC-31a／31b 归并为七条 |
| P32 | I1–I5 | FR-P32-001…005 | AC-P32-001…007 | 卡未造 AC，本节补 |
| P33 | R33–R35 | FR-P33-001…004 | AC-P33-001…004 | AC 沿用卡内 |
| P34 | R36 | FR-P34-001 | AC-P34-001…005 | AC 沿用卡内 |
| P35 | N1 | FR-P35-001…004 | AC-P35-001…004 | 卡内 FR-N1-01…04 为两字符尾号，本节改为三位 |
| P36 | N2 | FR-P36-001…004＋兼容锚 FR-N2-001…004、FR-N2-010 | AC-P36-001…005 | 兼容锚逐条等同，不新增判据 |
| P37 | N3、N4 | FR-P37-001…003 | AC-P37-001…004 | 卡内 FR-N3/N4 为两字符尾号，本节归一 |
| P38 | N5 | FR-P38-001…004＋兼容锚 FR-N5-001…005 | AC-P38-001…004 | 兼容锚逐条等同，不新增判据 |
| P39 | N6 | FR-P39-001…004 | AC-P39-001…004 | 卡内 FR-N6-01…05 归一 |
| P40 | P20-1…4 | FR-P40-001…003 | AC-P40-001…006 | 卡无需求编号与 AC，本节补 |

## 20 包未证与未决

| 项 | 状态 | 影响 | owner 与恢复条件 |
| --- | --- | --- | --- |
| R09 的 42 条逐条实答 | 不适用（2026-12-14 正式收窄：形状 pass、逐条实答不适用） | 形状面仍按 P22 AC-P22-004 判；原「0 条实答、R09 未兑现」保留为历史；不再要求用户逐条答 42 条 | 主会话；恢复条件不再适用（确认来源＝2026-12-13 六项会话确认＋测试路线 `test_simulated`）。若验收方不认该收窄，由主会话/用户重定口径，不在 P22 自行改回 |
| P31 E04 规划级宿主真实回放 | unavailable | R31 不能在本任务关闭；不得声称宿主已验证 | 主会话／下一次真实规划级任务；恢复条件＝带 session id、认可时间、首个包作者启动时间、`phase_progress` 回执 |
| P34 宿主执行前检查点 | uncovered／blocked | 三项都不能声称已接入 | 宿主维护者；恢复条件＝宿主协议提供可拦点与生产 caller |
| P30 四档同一业务题、读者身份真实性 | 未覆盖 | 机器只证形状与字节绑定 | P30 执行者；恢复条件＝跨档对照与身份原件 |
| P40 实际加载 token 与成品分数 | 未证 | 只证四件读数，不证效果 | P40 判者；恢复条件＝独立评分原件 |
| 6 项用户待拍板（`consolidated-42.md` §6.1–6.6） | accepted_risk／pending（未答不当同意，本轮不代答） | 3 项已按默认执行（第 8 步纳入、12 条核心清单标题不改、大文本纳入 30 份）；6.1 的「先做 G 试点」在 `raw-requirements/2026-12-12-002-user-second-round.md` 找不到原句，只能记执行者判断 | owner＝用户（逐条答）＋主会话（收答后改本表与 `decision-log.md`）；恢复条件＝用户对 6.1–6.6 逐条答复；未答前不得写成用户确认 |
| 机器字段红（`run-checks --material-root specs/clean-architecture-planning-verify-20261212 --stage=make-decision`，2026-12-13 19:21 复跑读数 467；审查基线 517） | 已实测｜不在本轮写集 | 材料门不归零：余红是 readiness 行、RED/GREEN、使用场景、Files、gate_cmd 等卡内机器字段；本轮只修跨包一致性（依赖 21＋消费者 18＋证据路径 11 已归零） | owner＝各 Phase 卡作者＋主会话（分发）；承接＝build-code 终末的独立测试与审查；恢复条件＝逐类修到 0，或按类具名豁免并写 owner |
| P16 第一份同源审查原件（G-10） | known loss（不可恢复，已披露） | 同源义务由现存第二份与处置表承担；交付说明必须写明 | 主会话；恢复条件＝无（原件不可恢复），后续派发 brief 写死不同输出路径 |
| 规格级同源／异源审查原件（G-11） | 机器面缺失（`review.missing-original` 2 条） | 整份 spec 无机器可读的规格级审查原件；本轮全局方案细节审不是同源/异源审 | 主会话；恢复条件＝补一份规格级异源审并按规定命名，或把 20 包审查汇成带索引的规格级审查件 |

### R09 正式收窄决定（2026-12-14）

- **决定**：R09 的逐条确认槽保留；确认来源＝2026-12-13 六项会话确认＋测试路线（`test_simulated`）；不要求用户再逐条答 42 条；**形状 pass、逐条实答不适用**。
- **不冒充**：六项会话确认覆盖的是当次六个决定点，不等于 42 条逐条实答；`test_simulated` 只证逐条确认/版本绑定形状；两者都不得写成「42 条逐条实答已取得」。
- **理由**：设计/收敛已在前序完成（42 条意图四件、20 包收敛与 spec 落点、六项会话确认），逐条重复确认无新增信息；用户 2026-12-14 明确拒绝再逐条答。
- **不做/不改**：不新增门、不新增 AC、不把逐条实答不适用写成「42 条逐条实答已取得」；原「0 条实答、R09 未兑现」与 AC-P22-004 原 `incomplete` 判词保留为历史，不删不改。
- **边界**：`test_simulated` 只用于 E2E 测试路线证明逐条确认/版本绑定形状，不发布真实意图；4 条同版展示、需求号、展示 sha、换版失效等形状判据不变。
- **落点与指针**：本规格 FR-P22-004、AC-P22-004；`phases/P22-requirement-handoff.md` 的 R09 收窄节与验收 4；`quality/evidence/requirements/intent-research-trace.md` 第 9 行；本次改动清单见 `quality/evidence/close-r09.md`。
- **未闭合**：用户拒绝的逐字会话原件不在仓内，按「主会话转述、owner＝主会话」记；不伪造答复。

## Appendix A（续）20 包唯一验收面

本节与上文 G1 的 Appendix A 增量共同构成唯一验收面；G1 的 18 条 AC 仍是 `AC-PRUNE-001…018`。本节是 P21–P40 的 AC 正文，上文只留指针。四行标签顺序固定、无缩进；执行事实由 build-code 终末给。
每条 AC 的证据根按包号落在 `quality/evidence/build-code/P<包号>/acceptance/<AC 号>/`，下表只写相对目录。

| 包 | AC 范围 | 验收面一句话 | 证据根 |
| --- | --- | --- | --- |
| P21 | AC-P1-001…005 | 三表出口、能力回执、独立最小链、假设到期、坏样本推翻 | `P21/acceptance/` |
| P22 | AC-P22-001…005 | 42 行三问与运行条件、一处正文、逐条答复、下游可开工 | `P22/acceptance/` |
| P23 | AC-P23-001…003 | 真实调用者登记、三类越权拒绝、删门回归 | `P23/acceptance/` |
| P24 | AC-12、13、14a/b、15a/b、AC-P24-007 | 第 2–5 步四道真门与既有回归 | `P24/acceptance/` |
| P25 | AC-P25-001…006 | 第 6–9 步版本、供件、处置与旧路线 | `P25/acceptance/` |
| P26 | AC-P26-001…006 | 保存唯一判定、确认供件、删旧授权、便携不授权 | `P26/acceptance/` |
| P27 | AC-P27-001…007 | 四文件正负对照、只读边界、20 问、回放、风险、自证伪、新门 | `P27/acceptance/` |
| P28 | AC-P28-001…004 | 十处口径、包数复算、五行指针、需求回源 | `P28/acceptance/` |
| P29 | AC-P29-001…007 | 八动作、身份、逐条确认、17 行、四假动作、本任务负例、回归 | `P29/acceptance/` |
| P30 | AC-P30-001…006 | 意图门、第三出口、研究四件、读者、基线、陌生人 | `P30/acceptance/` |
| P31 | AC-P31-001…007 | 基线、E01/E02、E03–E05、陌生人 | `P31/acceptance/` |
| P32 | AC-P32-001…007 | 旧改机检、E/F 断言与三协议、白名单、判词重出、状态更正 | `P32/acceptance/` |
| P33 | AC-P33-001…004 | 9 例复跑（历史 12 例）、字节读数、18 行台账、P20 协议 | `P33/acceptance/` |
| P34 | AC-P34-001…005 | 宿主事实、三项未覆盖、读者四问、下游三行、六件 | `P34/acceptance/` |
| P35 | AC-P35-001…004 | 判据节、证据可开、导航、陌生人三行 | `P35/acceptance/` |
| P36 | AC-P36-001…005 | 三问正本、第 2 步可执行、缺证伪红、卡面第 8 问、接线 | `P36/acceptance/` |
| P37 | AC-P37-001…004 | 四出口整链读数、三值改对、单一正本、陌生人判 | `P37/acceptance/` |
| P38 | AC-P38-001…004 | 名单可复算、失败语义、5/7 正负对照、头注释 | `P38/acceptance/` |
| P39 | AC-P39-001…004 | emit 点、默认折叠、verbose 回读、不越界 | `P39/acceptance/` |
| P40 | AC-P40-001…006 | 试点可复跑、30 份回执、锚 0 破、测试 0 fail、读者复述、缺陷与判词 | `P40/acceptance/` |

### P21 验收

- [ ] **AC-P1-001**：缺一件证据，规划调研出口点名并停住
  关联 FR-PROOF-001、FR-PROOF-003、FR-PROOF-004、FR-PROOF-005。来源：R01；Phase：P21。
  验证：独立读者拿缺 `planning-history-faults.md` 的夹具，按第 3 步出口逐条核；执行者跑 `check-stage-steps.mjs --stage=make-decision --step=3` 的缺件夹具与五件齐夹具。
  通过：读者点名缺件并写「停在第 3 步，不进第 4 步」；检查器缺件退非零且输出含该路径，五件齐退 0。
  失败：缺件仍进第 4 步；检查器退 0；或退出非零但输出不点名缺件。
  证据：`P21/acceptance/AC-P1-001/` 的读者原答与两次检查器输出。

- [ ] **AC-P1-002**：抽三条能力复跑，每条有回执
  关联 FR-PROOF-002。来源：R02；Phase：P21。
  验证：读者按能力表三行命令逐条复跑，点开每行回执；再复制表并删回执，看该行是否改判。
  通过：三条退出码与表一致、回执 argv 与命令一致、删回执后该行改判「未验证」。
  失败：某条无回执仍写「有」；或删回执后仍判有。
  证据：`P21/acceptance/AC-P1-002/replay.md` 与三份 `quality/tests/` 回执。

- [ ] **AC-P1-003**：独立执行者跑通最小一步并留回执
  关联 FR-PROOF-003。来源：R03；Phase：P21。
  验证：独立执行者用真实输入跑一次，写七件记录与身份原件；判者指出执行者不是作者。
  通过：七件齐、回执 argv 与命令一致、判者能指认独立性。
  失败：回执来自作者或同一上下文；或缺身份原件仍写通过。
  证据：`P21/acceptance/AC-P1-003/readback.md` 与独立回执。

- [ ] **AC-P1-004**：到期未验假设退出承诺
  关联 FR-PROOF-004。来源：R04；Phase：P21。
  验证：读者拿假设表与第 4 步入口句，找出「最晚关闭步骤已到仍未验」的行，核它是否标「已退出」并写 owner。
  通过：至少一条到期项被标退出并写 owner，读者能说出撤回的承诺。
  失败：假设表缺列；或到期项仍挂在方向里；或读者只复述表头。
  证据：`P21/acceptance/AC-P1-004/readback.md`。

- [ ] **AC-P1-005**：历史坏样本至少推翻一条「已具备」
  关联 FR-PROOF-005。来源：R05；Phase：P21。
  验证：读者复算一条旧推断，并在副本删掉该能力依赖的回执后重读方向，看是否仍宣称成立。
  通过：故障表至少一条「已具备」改「被推翻」并给现值；删回执后方向不再宣称成立。
  失败：回放后「已具备」条数不变；或删回执后仍宣称成立；或旧原件被改写。
  证据：`P21/acceptance/AC-P1-005/replay.md` 与故障表。

### P22 验收

- [ ] **AC-P22-001**：42 行逐行判三问
  关联 FR-P22-001。来源：R06；Phase：P22。
  验证：读者按 `quality/evidence/decision-log-refs/requirement-index.md` 取全部 42 行，逐行写「谁｜何时｜拿它做什么」，缺槽行核 owner。
  通过：42/42 三槽非空且各有触发时点；缺槽行只有「带 `unknown`＋owner」或「不该进本包」两类。
  失败：任一行缺槽又无 owner。
  证据：`P22/acceptance/AC-P22-001/` 的逐行读数。

- [ ] **AC-P22-002**：42 行逐行判运行条件，并抽一正一反
  关联 FR-P22-002。来源：R07；Phase：P22。
  验证：逐行判「量什么｜在哪量｜什么算失败」，再抽一正一反与一条契约类三样字段。
  通过：42/42 有测点与失败信号；正反例换一人照写能复判；只写「按流程做」判不过。
  失败：某行写不出测点；或把判据改成「字段齐」。
  证据：`P22/acceptance/AC-P22-002/`。

- [ ] **AC-P22-003**：抽 3 条事实只剩一处正文
  关联 FR-P22-003。来源：R08；Phase：P22。
  验证：为三条事实各选标识串，列全部引用点并逐点判「正文」或「ref」，范围为工作树（去归档）＋任务根。
  通过：每条事实只有一处正文，其余点都能解析到它。
  失败：出现第二处正文（含换说法写的）；或把字面计数 1 当唯一证据。
  证据：`P22/acceptance/AC-P22-003/` 的引用点清单。

- [ ] **AC-P22-004**：答复逐条落点并绑版本（只判形状）
  关联 FR-P22-004。来源：R09；Phase：P22。
  验证：读 42 行确认槽，取改前改后两个 `sha256`，判旧答是否仍覆盖新稿。
  通过：42 行各有答或「未确认」；答复带需求号、展示 sha 与原文；两个 sha 不等且旧答作废；**2026-12-14 正式收窄后**：形状 pass、逐条实答不适用（原「形状通过 ≠ R09 兑现」的 0 条实答记录保留为历史，不再作为未兑现理由）；决定见本规格「R09 正式收窄决定（2026-12-14）」。
  失败：组级答复登记成多行；或改字节后旧答仍有效；或把形状通过写成 42 条逐条实答已取得。
  证据：`P22/acceptance/AC-P22-004/` 与两次 `sha256`；收窄决定见本规格「R09 正式收窄决定（2026-12-14）」。

- [ ] **AC-P22-005**：下一执行者只读索引能开工
  关联 FR-P22-001、FR-P22-002。来源：R06、R07；Phase：P22。
  验证：读者只拿一行索引与模板 §2 表，回答四问：拿哪条、何时用、量什么算失败、原件在哪。
  通过：四问答得出且指到具体路径，能说出「打开第几行」。
  失败：答「看需求文档」或答不出失败信号。
  证据：`P22/acceptance/AC-P22-005/` 原答。

### P23 验收

- [ ] **AC-P23-001**：登记点名真实调用者且只登记测试会被拒
  关联 FR-P3-001。来源：R10；Phase：P23。
  验证：跑接线测试与 `npm run check`，打开 `move-map.json` 两行，核 `git-authorize` 的直接 importer 与 CLI 消费者；两个合成坏条目必须被拒。
  通过：命令退 0；两行与真实代码对得上；坏条目被拒；读者能说出两个机制的真实调用者。
  失败：测试绿但点名消费者不 import／spawn；或坏条目被放行。
  证据：`P23/acceptance/AC-P23-001/` 的绿/红输出、`move-map-after.json`、`downstream.md`。

- [ ] **AC-P23-002**：三类越权在真实入口被拒且无副作用
  关联 FR-P3-002。来源：R11；Phase：P23。
  验证：跑三类矩阵与正对照，逐例读返回／异常、六样快照与正对照输出。
  通过：三例拒绝码分别落在三个具名码；六样快照前后相等；正对照真动作且 HEAD 前移。
  失败：某类退化成授予前；或拒绝后 HEAD／材料／回执变化；或缺正对照。
  证据：`P23/acceptance/AC-P23-002/matrix.txt` 与各 case 目录。

- [ ] **AC-P23-003**：两次删门后坏输入推进且回归红
  关联 FR-P3-003。来源：R10；Phase：P23。
  验证：按符号删 E1／E2 两处门各跑一次，比较 red 名单、坏输入原件、还原绿与生产文件状态。
  通过：基线 5 passed；删门后各 1 failed 且失败名逐字命中；还原后 5 passed；生产文件前后逐字相等。
  失败：删门后仍全绿；或失败名对不上；或生产文件被改。
  证据：`P23/acceptance/AC-P23-003/removal/` 十件。

### P24 验收

- [ ] **AC-12**：第 2 步缺一条逐条答复即红并点名
  关联 FR-P24-001。来源：R12；Phase：P24。
  验证：隔离根建 `step2-replies` 批次，只写组级答复、42 条 `replies` 为空，跑 `check-stage-steps.mjs --stage=make-decision --step=2`。
  通过：退非零并点名第一条缺答复的 R 编号与 `planning_step2_reply_missing`；补齐 42 条同版后 `planning_step2_*` 缺口为空（整条 CLI 的其它门由 P29/P30/P38 的 AC 判，不在本条）。
  失败：坏例退 0；或输出为空；或缺口不点名。
  证据：`P24/acceptance/AC-12/run-bad.output`、`run-good.output`。

- [ ] **AC-13**：第 3 步拒绝时外部调用为零
  关联 FR-P24-002。来源：R13；Phase：P24。
  验证：用错版批次（`answered_version=v2`、当前 `v3`）调用研究入口，注入会抛错的 `search`／`fetch`；再对 `dispatch.mjs` 内部 brief 跑同一错版。
  通过：返回 `state=blocked`，两回调计数都为 0，回执含 `external_calls: 0`；内部 brief exit 1 且目录不存在；同版两回调各 1 次。
  失败：错版仍调用任一回调；或回执无计数字段。
  证据：`P24/acceptance/AC-13/blocked.json`、`completed.json`、`calls.txt`。

- [ ] **AC-14a**：依赖倒序、AC 双落、来源缺重各红
  关联 FR-P24-003。来源：R14；Phase：P24。
  验证：复制真实任务表与 AC 表到隔离根，依次改 `T12` 依赖为 `T13`、让 `AC-12` 同时落 `T10`/`T11`、删一条 R、复制一条 R，各跑第 4 步。
  通过：四次都退出非零并分别点名；恢复原表后 `planning_breakdown_*` 缺口为空（整条 CLI 的其它门归各自 AC）。
  失败：任一坏例退 0；或只看「三节齐」。
  证据：`P24/acceptance/AC-14a/` 五份输出。

- [ ] **AC-14b**：两人才能做完未写理由即红，独立读者能复算同结论
  关联 FR-P24-003。来源：R14；Phase：P24。
  验证：独立读者只拿拆包件、任务表与来源集合，独立写 `R→包→任务→AC`、依赖与 `one_person` 映射；执行者比对并跑一条 `one_person=two` 无理由行。
  通过：两人映射逐项相等；来源三向差集为空；无理由行退非零并点名；回执 `source_sha256` 与拆包件字节相等。
  失败：映射不一致；或读者复算不出仍写「一致」。
  证据：`P24/acceptance/AC-14b/recompute.json`、`compare.txt`、两份坏例输出。

- [ ] **AC-15a**：展品落证据区且三列一致
  关联 FR-P24-004。来源：R15；Phase：P24。
  验证：用 `record-planning-evidence.mjs` 在隔离根证据区写 `prd-map.v1` 与展示回执，核三列与 `display.map_sha256`。
  通过：地图只在证据区、恰三列、`display.map_sha256 === map.map_sha256`，展示时间与主持人可读。
  失败：地图落工作树；或列数不是三；或缺展示回执。
  证据：`P24/acceptance/AC-15a/map.json`、`display.json`、`compare.txt`。

- [ ] **AC-15b**：确认前两个保存入口都写不出，确认后能首写
  关联 FR-P24-004。来源：R15；Phase：P24。
  验证：隔离根先不放确认，从 `artifact --stage=make-decision` 与 `--stage=build-prd` 两个入口各写一次 `prd.md`；再放 `approve-outline` 确认各首写一次并回读。
  通过：确认前两入口都退非零且目标不存在／字节不变；确认后两入口都退 0、文件出现且地图逐行一致；缺 ref 时确认记不下来。
  失败：任一入口确认前写出；或确认后写不出；或拒绝后字节改变。
  证据：`P24/acceptance/AC-15b/` 六份输出与 `sha-before-after.txt`。

- [ ] **AC-P24-007**：既有 262 例不新增失败名
  关联 FR-P24-001、FR-P24-002、FR-P24-003、FR-P24-004。来源：R12–R15；Phase：P24。
  验证：跑 `check-stage-steps.test.mjs` 与 `planning-step-gates.test.mjs`，把失败名与基线 9 个逐名比对。
  通过：`check-stage-steps` 失败名集合是基线子集；新测试全绿；基线只减不增。
  失败：出现新失败名仍算通过；或把基线红算成绿。
  证据：`P24/acceptance/AC-REGRESSION/` 的基线名、改后名与差集。

### P25 验收

- [ ] **AC-P25-001**：确认时记下每条材料的字节身份
  关联 FR-P25-004。来源：R19；Phase：P25。
  验证：规划确认记录逐条核 `material_bindings` 的 `{ref, bytes, sha256}` 与 `shasum -a 256`；非规划确认核字段集不变。
  通过：每条绑定与实算一致；非规划记录仍恰为 `stage/decision/reply/material_refs/head/created_at`。
  失败：ref 不存在仍写出；或非规划记录多字段；或绑定形状错却落盘。
  证据：`P25/acceptance/AC-P25-001/` 的坏缺件、坏字段集与好绑定。

- [ ] **AC-P25-002**：细节答复不能拿骨架那次顶
  关联 FR-P25-004。来源：R19；Phase：P25。
  验证：材料根只有证据区展品时给两条证据区 ref；已有 `tasks/T001-a.md` 时提交第 5 步 refs 原样一次，再只给 `prd.md` 一次。
  通过：前两种通过、后两种各报 `CONFIRMATION_MATERIAL_SCOPE` 并点名缺的任务文件。
  失败：已有任务文件仍收骨架 refs；或缺任务文件仍通过。
  证据：`P25/acceptance/AC-P25-002/` 四份输出。

- [ ] **AC-P25-003**：方向审只能对那一版
  关联 FR-P25-001。来源：R16；Phase：P25。
  验证：改请求声明的 sha 末位、改骨架一字节各跑一次，观察错误码、provider 调用数与 `quality/reviews/` 新文件数。
  通过：声明不符报 `PLANNING_REVIEW_VERSION_MISMATCH`、provider 0、新文件 0；记录的 `confirmation_sha256` 与 `outline_sha256` 与实算相等。
  失败：版本不符仍派 provider；或缺 `planning_binding` 仍落记录。
  证据：`P25/acceptance/AC-P25-003/` 两份坏例与好 subject。

- [ ] **AC-P25-004**：缺一件就不写 brief
  关联 FR-P25-002。来源：R17；Phase：P25。
  验证：确认＋方向审（含两摘要）＋全部 finding 处置齐时写三份 brief；再删确认、删处置、改 `flow: planning` 各跑一次。
  通过：齐时 brief 首段带两份供件；缺任一供件报 `PLANNING_SUPPLY_UNMET`、exit 1 且 `--out` 目录不存在；路由冲突报 `PLANNING_ROUTE_CONFLICT`；普通任务不跑本门。
  失败：缺件仍写出 brief／建目录；或普通任务被新门挡住。
  证据：`P25/acceptance/AC-P25-004/` 的七份坏例与两份正例。

- [ ] **AC-P25-005**：第 8 步有一句能判的处置
  关联 FR-P25-003。来源：R18；Phase：P25。
  验证：三处 `grep -F` 同句各命中 1 次；删任一处后测试红。
  通过：句子点名「谁／何时／失败信号」与 `#breakdown-method` 五问，写明「由第 8 步审查者按 detail 轨五问核对，结论落 `quality/reviews/`」与「未提供写覆盖限制并点名该卡」。
  失败：只改一处；或写成「默认不碰」。
  证据：`P25/acceptance/AC-P25-005/grep.txt` 与删句后的红。

- [ ] **AC-P25-006**：旧路线不被误伤
  关联 FR-P25-002、FR-P25-004。来源：R17、R19；Phase：P25。
  验证：普通任务与根 make-decision 的旧 `dispatch --check`、`confirm` 旧夹具、`stage-risk-acceptance` 各跑一次。
  通过：输出与基线同命令、同退出码、同关键行；无绑定 `recordConfirmation` 键集不变。
  失败：普通路线被新门挡住；或 `recordConfirmation` 多写字段。
  证据：`P25/acceptance/AC-P25-006/`。

### P26 验收

- [ ] **AC-P26-001**：没有确认，第一版也写不出去；两路同一码
  关联 FR-P26-001。来源：R20；Phase：P26。
  验证：规划任务、拆包当前稿成形、无 `prd-map.v1` 确认时，从 `--stage=make-decision` 与 `--stage=build-prd` 两个入口各写 `prd.md`。
  通过：两路都退非零、错误 `PLANNING_SAVE_CONFIRMATION_MISSING`、目标不存在；补五类齐确认后两路各写一次都 exit 0 且字节等于输入。
  失败：无确认仍写出；或两路错误码不同；或首写与重写用两套判据。
  证据：`P26/acceptance/AC-P26-001/` 两路四份输出。

- [ ] **AC-P26-002**：键一漂移就拒，加详情不拒
  关联 FR-P26-001。来源：R20；Phase：P26。
  验证：先首写，再只加详情行、把「待建」任务填真名后重写；随后删一个任务键、改任务名／目的、新增确认外任务键、换具体 `tasks/T*.md` 路径各重写一次。
  通过：加详情重写成功；四类漂移各报 `PLANNING_SAVE_MAP_DRIFT` 且 `prd.md` 的 `sha256` 前后相等。
  失败：漂移仍写；或第 7 步式加详情被误挡。
  证据：`P26/acceptance/AC-P26-002/`。

- [ ] **AC-P26-003**：四件与确认每类缺件各一条具名负例
  关联 FR-P26-001、FR-P26-002。来源：R20、R21；Phase：P26。
  验证：保存侧逐类造缺件（拆包未成形、最小链缺/坏、展品漂移、答复换版、无地图）；确认侧逐类造缺件并核记录键集。
  通过：每类报对应 `PLANNING_SAVE_*`／`PLANNING_CONFIRM_*`，`prd.md` 的 `sha256` 前后相等或不存在；规划记录键集恰为七键（含 P25 的 `material_bindings`），非规划记录六键。
  失败：缺件仍写；或非规划记录多字段；或展示时刻在未来的确认被接受。
  证据：`P26/acceptance/AC-P26-003/` 逐类输出。

- [ ] **AC-P26-004**：旧授权被删，P24 的判定并入一处适配层调用，保留项有据
  关联 FR-P26-003。来源：R22；Phase：P26。
  验证：跑验收 1、2 的行为负例；再跑结构探针：`isPlanningSaveName` 0 行、`planningSaveGaps` 2 行（1 定义＋1 调用）、`judgePlanningFirstWrite` 1 调用且 `judgePrdFirstWrite(` 直调 0 行、`breakdownArtifactCheck` 10 行。
  通过：行为负例真红；结构探针命中且旧授权无命中；四组旧测试绿。
  失败：仍有旧授权命中；或两套门并存；或为删门改 `check-stage-steps.mjs`／`dispatch.mjs`。
  证据：`P26/acceptance/AC-P26-004/` 的行为与结构读数。

- [ ] **AC-P26-005**：terminal 记录不是授权
  关联 FR-P26-001。来源：R20；Phase：P26。
  验证：只有便携 terminal `succeeded` 记录、没有规划确认时，保存 `prd.md`，并从 `--stage=build-prd` 再写一次。
  通过：报 `PLANNING_SAVE_CONFIRMATION_MISSING`；无确认时工作树不产生 `prd.md`。
  失败：terminal 记录被当授权；或无确认仍写出。
  证据：`P26/acceptance/AC-P26-005/`。

- [ ] **AC-P26-006**：旧路线与保留判据不变
  关联 FR-P26-001、FR-P26-002、FR-P26-003。来源：R20–R22；Phase：P26。
  验证：跑 `human-confirmation-v3`、`narrow-tool-human-confirm`、`p6-breakdown-current-draft`、`portable-workflow-run` 四组；再核 `solutionResearchGateGaps` 未动。
  通过：四组与基线同命令、同退出码、同关键行；正式意图变化仍被同一门拦；「类型=规划任务、无档位」两路行为与设计一致。
  失败：普通路线被挡；或记录字段集变化。
  证据：`P26/acceptance/AC-P26-006/`。

### P27 验收

- [ ] **AC-P27-001**：四个具名文件与五个边界文件仍全绿
  关联 FR-P27-001、FR-P27-002。来源：R23-a、R23-b；Phase：P27。
  验证：跑就绪表第 1、2 条命令，与 `four-files-base.output`、`readonly-boundaries.output` 逐项对照。
  通过：退出 0；两段用例数不少于基线，且用例名包含基线全部；用时如实记录。
  失败：出现新失败名；或只跑新增三例、不跑整文件。
  证据：`P27/acceptance/AC-P27-001/` 两份输出。

- [ ] **AC-P27-002**：变造文本必须被同一断言拒绝
  关联 FR-P27-001。来源：R23-a；Phase：P27。
  验证：跑 `-t "P7 负对照"`；再把 `has()` 换成恒真函数跑一次。
  通过：三处最小变造各捕获到原 `why` 消息；换恒真函数后第 1、3 例由绿变红；第 2 例以步数断言自身失守（10 条即抛）为对照。
  失败：任一例在真断言下也绿；或只加三例不做恒真对照。
  证据：`P27/acceptance/AC-P27-002/text-negative.output`（两次运行）。

- [ ] **AC-P27-003**：三行摘门读数
  关联 FR-P27-001。来源：R23-a；Phase：P27。
  验证：逐行跑 `node tests/support/gate-removal.mjs --row=<id> --json`，每行三次（改前／摘门／复原），核 `target_diff`。
  通过：三行都 `proven`：改前 passed、摘门后 failed 且命中 `expected_failure`、复原 passed、`target_diff` 两集合成立。
  失败：某行 `NO_EFFECT`；或目标树出现 diff；或只写「删门即绿」不给读数。
  证据：`P27/acceptance/AC-P27-003/` 三份 removal 输出。

- [ ] **AC-P27-004**：只读边界零改动，拒绝后字节／HEAD／ref 不变
  关联 FR-P27-002。来源：R23-b；Phase：P27。
  验证：`git diff --quiet HEAD --` 三个冻结文件；重跑四个边界各一条「拒绝后不变」断言；与 `readiness/p7-baseline-dirty.txt` 基线比对。
  通过：冻结文件 diff 0、blob sha 与基线相等；写集外 diff 摘要不变；四边界各有一条可打开的不变断言且本次通过。
  失败：任一冻结文件出现 diff；或某边界没有「不变」断言。
  证据：`P27/acceptance/AC-P27-004/` 的基线、改后与只读账。

- [ ] **AC-P27-005**：四张表各有真内容
  关联 FR-P27-003、FR-P27-004、FR-P27-005。来源：R23-a、R23-c/d/e；Phase：P27。
  验证：按表内路径逐条打开三条；核矩阵四行、Q1–Q11 结论与证据、Q12–Q20 owner、六条检验落点、7 行风险、回放读数。
  通过：四行齐；Q1–Q11 各三值结论＋路径；Q12–Q20 各 owner；六条检验 1/2/6 有落点、3/4/5 有承接；7 行 owner＋恢复条件；回放至少一条被推翻或如实写未推翻。
  失败：某行只有「有落点」没路径；或 12–20 被答成已覆盖。
  证据：`P27/acceptance/AC-P27-005/` 四张表与回放输出。

- [ ] **AC-P27-006**：这张网自己也要能被证伪
  关联 FR-P27-001。来源：R23-a；Phase：P27。
  验证：在临时树注释掉某行反例断言（不是删门），跑该行实验，复原后再跑。
  通过：注释后该行从 `proven` 变 `NO_EFFECT` 且退非零；复原后回 `proven`。
  失败：注释后仍 `proven`；或只证「摘门会失败」不证「断言被拿掉会被发现」。
  证据：`P27/acceptance/AC-P27-006/removal-assertion-mutation.output`。

- [ ] **AC-P27-007**：三道新门各有一行状态
  关联 FR-P27-001。来源：R23-a；Phase：P27。
  验证：对三行各跑 `--row=<id> --json`，核行状态与门是否落盘一致，并跑 `grep -c "judgePrdFirstWrite"` 等探针。
  通过：门已落盘该行 `proven`；未落盘则 `declared`＋`unavailable`＋owner＋恢复条件且 `proven` 为空。
  失败：门不存在却 `proven`；或门已存在仍停在 `declared`。
  证据：`P27/acceptance/AC-P27-007/` 三份输出。

### P28 验收

- [ ] **AC-P28-001**：十处各有可判落点，读者按表能打开
  关联 FR-P28-001。来源：R24；Phase：P28。
  验证：独立读者只读十项口径表，逐行按落点打开原件并写判法；再做一次种缺陷回放（把一条证据目录改成裸文件名，必须判红）。
  通过：10/10 行有判据、落点、判法并逐行打开；TEN-01／TEN-03 分「卡面就绪」与「生效验收」两状态；种缺陷回放判红。
  失败：某行打不开或只有说明；或未抽中行写空泛判法；或种缺陷判绿。
  证据：`P28/acceptance/AC-P28-001/` 的 `readback.md` 与形状读数。

- [ ] **AC-P28-002**：包数口径与超预算能红也能绿
  关联 FR-P28-001。来源：R24；Phase：P28。
  验证：`node tools/cli/check-requirements-table.mjs` 跑真表与 `negative-two-counts.md`；读者再判映射冲突负例、超预算负例与正例。
  通过：真表退 0；坏表退 1 并点名 `包计数 P7=2，期望 1`；映射冲突判红；超预算负例判红并写缺哪三项；正例判过。
  失败：好表红；或坏表绿仍收口；或只跑计数不看映射冲突。
  证据：`P28/acceptance/AC-P28-002/pkgcount.txt`、`budget.md`。

- [ ] **AC-P28-003**：五行指针与两个槽位读得到，写集不越界
  关联 FR-P28-002。来源：R25；Phase：P28。
  验证：`git diff --name-only 55dc65c1 -- workflows/make-decision/SKILL.md specs/acceptance/acceptance.md`；读者逐条回答五问＋两槽。
  通过：限定 diff 只有两文件；五问＋两槽逐条答得出且能沿 TEN 指针回唯一表行；契约三样指到 `#L15`。
  失败：本包越界；或 `acceptance.md` 复制判据正文；或读者答不出。
  证据：`P28/acceptance/AC-P28-003/diff.txt`、`readback.md`。

- [ ] **AC-P28-004**：两条需求对回十行，无漏源，未决有 owner
  关联 FR-P28-001、FR-P28-002。来源：R24、R25；Phase：P28。
  验证：读者拿 R24／R25 原句与十处 F 项逐条对回十行表与两个槽位，核六项未决的 owner 与恢复条件。
  通过：十行各有需求编号，F1–F10 无漏；未决 owner 与恢复条件齐；读者能复述四问。
  失败：只给十行编号不指 F 项与需求；或未决缺 owner。
  证据：`P28/acceptance/AC-P28-004/coverage.md`、`readback.md`。

### P29 验收

- [ ] **AC-P29-001**：删一个动作的产物即红并点名动作号，声明步出口也判
  关联 FR-P29-001。来源：R26；Phase：P29。
  验证：用 `ORACLE-P29-ACTIONS` 夹具逐个删动作 1–6 的产物各跑一次；声明步出口另用 `--step=1`、`--step=4` 复核；再跑缺 `task.json` 与 P1 最小夹具。
  通过：七个坏例退非零并点名动作号；`--step=1` 退非零并点名；缺 `task.json` 点名「任务清单不可读」；完整夹具退 0；P1 夹具不新增失败名。
  失败：任一坏例退 0；或缺口不点名动作号；或退出 0 但输出为空。
  证据：`P29/acceptance/AC-P29-001/` 的逐动作输出与好例。

- [ ] **AC-P29-002**：同 producer、双向漏约束或超预算无例外即红
  关联 FR-P29-001。来源：R26；Phase：P29。
  验证：在完整夹具上改 `producer_id`、`read_packet_conclusions`、`intent_scheme_version`、行数、C-07、N/M/K、需求条数、M 声明各跑一次；再跑带例外 ref 的好例与真实交接包。
  通过：八份坏例各退非零并点名 S5/S6/S7/S8／动作 7；带例外 ref 好例退 0；真实包展开 13 键退 0。
  失败：同 producer、双向漏 C-07 或超预算无 ref 仍退 0；或例外 ref 不可读却当通过。
  证据：`P29/acceptance/AC-P29-002/` 九份输出。

- [ ] **AC-P29-003**：组级答复不推进、四件缺件红、档位缺档红、顺序颠倒红
  关联 FR-P29-002。来源：R27；Phase：P29。
  验证：用 `ORACLE-P29-CONFIRMATION` 夹具跑 4 条卡／组级答复、缺意图件、坏引用；另用第 1 步与第 3 步复核没档位、缺档、没调研先确认、先草图后确认；再跑完整批次。
  通过：各坏例点名缺的需求号／件名／「没问档位」／「未调研先确认」；完整批次退 0。
  失败：4 条卡仍推进；或四件缺件仍绿；或没档位默认 complex；或顺序颠倒放行。
  证据：`P29/acceptance/AC-P29-003/` 九份输出。

- [ ] **AC-P29-004**：17 行缺一行即停并点名，S 结论可解析
  关联 FR-P29-003。来源：R28；Phase：P29。
  验证：用 `ORACLE-P29-COVERAGE` 夹具删 L28、改空证据、只留 4 行 S、S7 无例外 ref、S1 命中随手写 ref 各跑一次；再跑好例。
  通过：四份坏例各退非零并点名 L28／空证据／缺 S 编号／S7；好例退 0。
  失败：缺 L28 仍退 0；或 S7 无 ref 仍退 0；或只数 17 行不看承接。
  证据：`P29/acceptance/AC-P29-004/` 五份输出。

- [ ] **AC-P29-005**：四类假动作各有一条能红的负例
  关联 FR-P29-003。来源：R28；Phase：P29。
  验证：用四份坏夹具各跑一次：4 条卡但账自洽、组级答复、空草图、自造答复；补全后同一夹具再跑。
  通过：四份坏例各退非零并点名；补全后退 0。
  失败：任一假动作仍推进；或把「4 条卡」当需求全集。
  证据：`P29/acceptance/AC-P29-005/` 五份输出。

- [ ] **AC-P29-006**：本任务材料当第一条负例，严格模式必须红且点名四处真实缺口
  关联 FR-P29-001、FR-P29-002、FR-P29-003。来源：R26–R28；Phase：P29。
  验证：`requirementsDiscoveryGateGaps({strict:true, taskPath, materialRoot})` 读当前任务材料；再跑完整好夹具。
  通过：严格模式退非零，至少点名缺逐条确认批次、交接包超预算无例外、coverage 无 17 行、S3/S7 不可解析；好夹具退 0。
  失败：严格模式对当前材料退 0；或缺口少于四处；或把本任务材料当好例。
  证据：`P29/acceptance/AC-P29-006/own-material-strict.output`、`good-fixture.output`、`diff.txt`。

- [ ] **AC-P29-007**：既有基线不新增失败名
  关联 FR-P29-001、FR-P29-002、FR-P29-003。来源：R26–R28；Phase：P29。
  验证：跑五个既有测试文件，把失败名与基线 9＋1 逐名比对。
  通过：`check-stage-steps` 失败名是基线子集；handoff 仍那 1 个；另两个全绿；新测试全绿；基线只减不增。
  失败：出现新失败名；或只跑新测试。
  证据：`P29/acceptance/AC-P29-REGRESSION/` 的基线名、改后名与差集。

### P30 验收

- [ ] **AC-P30-001**：意图门只在需求闸上拦，三处拦截点仍在
  关联 FR-P30-001。来源：R29-a、R29-b；Phase：P30。
  验证：三份材料各写一次正式意图（需求闸缺件／需求闸齐但无方案节／齐但删交接节）；再在闸齐夹具上跑第 4 步读拆包、`dispatch.mjs`、作者卡三处。
  通过：缺需求闸退非零且点名「需求发现闸」、`sha256` 不变；闸齐退 0；删交接节退非零；三处拦截点各退非零，写意图退 0。
  失败：缺闸退 0；或三处任一退 0；或写意图仍被三处拦。
  证据：`P30/acceptance/AC-P30-001/` 的七份输出与 `sha-before-after.txt`。

- [ ] **AC-P30-002**：第 3 步出口按判据判，v0 任务保持旧行为
  关联 FR-P30-002。来源：R29-b；Phase：P30。
  验证：同一夹具跑 v1 待答、v1 认可、v0 待答、v0 认可与配置损坏五份。
  通过：v1 待答退非零并点名「结论」；v1 认可退 0；v0 两份与今天同结论；配置损坏退非零。
  失败：v0 新增失败名；或 v1 待答退 0；或配置损坏退 0。
  证据：`P30/acceptance/AC-P30-002/` 五份输出与 `activated-at.txt`。

- [ ] **AC-P30-003**：研究原件、草图、答复、读者四件对不上就拒
  关联 FR-P30-003。来源：R30-1…R30-4；Phase：P30。
  验证：10 份研究质量坏例＋5 份读者／题面坏例＋1 份完整好例（刻意不含检索件）各跑第 3 步出口；再跑既有八字段坏例。
  通过：15 份坏例各退非零并点名缺件；好例退 0；八字段坏例仍红。
  失败：任一坏例退 0；或无检索件好例被误拒；或只判「文件存在」不读字节。
  证据：`P30/acceptance/AC-P30-003/` 十份输出与 `AC-P30-004/` 五份输出。

- [ ] **AC-P30-004**：读者结论与题面绑字节
  关联 FR-P30-003、FR-P30-004。来源：R30-4…R30-6；Phase：P30。
  验证：读读者 `verdict.md` 的 sha 与所判字节、题面模板与真实档位；跑四档令牌与无检索件好例。
  通过：读者 sha 与所判字节相等、结论词可判、题面模板与档位相等；无检索件好例退 0。
  失败：读者结论无 sha；或题面与档位不符；或把「看起来对」当结论。
  证据：`P30/acceptance/AC-P30-004/` 六份输出。

- [ ] **AC-P30-005**：基线失败名只减不增
  关联 FR-P30-001…004。来源：R29、R30；Phase：P30。
  验证：跑 `task-breakdown-wiring.test.mjs` 与三个既有测试文件，把失败名与基线 9 个逐名比对。
  通过：wiring 全绿；`check-stage-steps` 失败名是基线子集；common-steps 全绿；新测试全绿。
  失败：出现基线外失败名；或只跑新测试。
  证据：`P30/acceptance/AC-P30-REGRESSION/` 三件。

- [ ] **AC-P30-006**：陌生人只读卡能开工
  关联 FR-P30-001、FR-P30-002、FR-P30-003、FR-P30-004。来源：R29、R30；Phase：P30。
  验证：没参与写卡的读者只读本卡，按首卡六项与三问回答：先改哪个文件与符号、先跑哪条命令、卡在哪一句、够不够开工。
  通过：四问答得出并指到文件＋行号＋命令；只复述卡面不通过。
  失败：答不出或只写「清楚」。
  证据：`P30/acceptance/AC-P30-006/` 原答。

### P31 验收

- [ ] **AC-P31-001**：四套件基线可复现、可差集、会报 stale
  关联 FR-P31-001、FR-P31-006。来源：R31／E06、E07；Phase：P31。
  验证：跑 `check-red-baseline.mjs --self-test` 与 `check`，读五行 `case=… expected=… actual=…` 与四套件 `match`。
  通过：self-test 退 0 且五行读数 0／1／2／2／2；`check` 四套件退 0 并逐条 `match`；少一条期望名、错指纹、加载失败都不算 `match`。
  失败：self-test 任一例不符；或出现 `NEW RED:`；或只写 Markdown 表、没有比对器。
  证据：`P31/acceptance/AC-P31-001/` 的 self-test、check、record 与两份基线。

- [ ] **AC-P31-002**：E01 修好，且回退指针必再红
  关联 FR-P31-002。来源：R31／E01；Phase：P31。
  验证：跑改前／改后／回退三份命令；`git diff -U0` 只允许 `CARD` 常量与注释两处；核前后 `sha256`。
  通过：改前 2 failed、改后 11 passed、回退 2 failed；diff 只有两处；恢复后 sha 与改后值一致。
  失败：改后仍红；或回退仍绿；或跳过用例／删断言求绿。
  证据：`P31/acceptance/AC-P31-002/` 三份输出。

- [ ] **AC-P31-003**：E02 修好，四个坏例各能红
  关联 FR-P31-002。来源：R31／E02；Phase：P31。
  验证：跑改前／改后／删前置／改松散清单／两段倒序／先读需求清单六份命令，并核四次恢复后的 sha。
  通过：改前 1 failed；改后 28 passed；四个坏例各 1 failed；恢复后 sha 与原文一致。
  失败：改后仍红；或任一坏例仍绿；或把测试改成只判非空。
  证据：`P31/acceptance/AC-P31-003/` 六份输出。

- [ ] **AC-P31-004**：E03 记录四件齐、两处生效点各有读数
  关联 FR-P31-003。来源：R31／E03；Phase：P31。
  验证：独立读者只读记录，回答两个生效点在哪一行哪条命令、首写前为何不可判、为何记未覆盖、谁能关掉。
  通过：四问答全且能指到行号与命令；记录有「未覆盖（不是通过）」；没有「整项已解决」或「没接线」。
  失败：四问答不出；或出现两种被禁断言；或只写「规划档已接线」。
  证据：`P31/acceptance/AC-P31-004/E03-planning-new-feature-points.md`。

- [ ] **AC-P31-005**：E04 记录能说清「为什么本任务不能关、下次补什么」
  关联 FR-P31-004。来源：R31／E04；Phase：P31。
  验证：读者只读记录回答三问：判词原句、本任务为什么不能冒充规划级会话、下次回执必须含哪些字段。
  通过：三问答全；没有「宿主已验证」；字段清单至少含 session id、认可时间、首个包作者启动时间、`phase_progress`。
  失败：出现「已验证」；或字段清单缺失；或拿夹具跑一遍写「已回放」。
  证据：`P31/acceptance/AC-P31-005/E04-planning-host-receipt-gap.md`（未证：owner 主会话）。

- [ ] **AC-P31-006**：E05 读法可判、四处反例两边可开
  关联 FR-P31-005。来源：R31／E05、C-11；Phase：P31。
  验证：按记录四处 `文件:行` 逐处打开「状态行原文」与「相反原件」；用一条反例做可判练习。
  通过：四处两边都开；读法一句能判「成熟度与验收结论」；6 行草案可原样并入决策日志；`git diff` 未改任何状态行正文。
  失败：某处反例当前字节不成立且未标「过期＋owner」；或读法写成「状态字段一律不信」。
  证据：`P31/acceptance/AC-P31-006/status-authority.md`。

- [ ] **AC-P31-007**：陌生人只读卡能走出第一步
  关联 FR-P31-001、FR-P31-002、FR-P31-003、FR-P31-004、FR-P31-005、FR-P31-006。来源：R31；Phase：P31。
  验证：未参与写卡的读者只读「首读／首改／判错」三行与改动前读数，回答五问：先改哪个文件与符号、先跑哪条命令、卡在哪一句、够不够开工、读了哪些卡外文件。
  通过：五问答全并指到文件＋行号＋命令。
  失败：答不出；或只复述卡面。
  证据：`P31/acceptance/AC-P31-007/06-phase-readback.md`。

### P32 验收

- [ ] **AC-P32-001**：清单缺、sha 错、题面缺件，第 3 步都判不完成
  关联 FR-P32-001。来源：I1；Phase：P32。
  验证：规划任务、决策日志有旧改题面时，逐份构造清单不存在、九列／编号坏、sha 不符、题面五件缺一、四件齐五种材料，各跑第 3 步。
  通过：前四种各报 `LEGACY_CHOICE_LIST_MISSING`／`_SHAPE`／`_SHA_MISMATCH`／`_QUESTION_INCOMPLETE` 且判不完成；四件齐判完成。
  失败：缺件仍判完成；或错误码不点名缺哪件；或零信号任务被挡。
  证据：`P32/acceptance/AC-P32-001/` 五份输出。

- [ ] **AC-P32-002**：未答不写范围；零信号放行、声明与实物冲突必红
  关联 FR-P32-001。来源：I1；Phase：P32。
  验证：有旧改信号且第 4 步未答就写「受影响范围」；有原答且 sha 一致；零信号任务；声明「新功能」但材料根有旧改件，各跑第 3／4 步。
  通过：未答写范围报 `LEGACY_CHOICE_SCOPE_WITHOUT_ANSWER`；有原答判完成；零信号两步都完成；声明与实物冲突仍按有信号严格判。
  失败：未答仍完成；或零信号被误挡；或声明压过实物信号。
  证据：`P32/acceptance/AC-P32-002/` 五份输出。

- [ ] **AC-P32-003**：删对账或多字段拒绝，断言必须红
  关联 FR-P32-002。来源：I2；Phase：P32。
  验证：跑 `stage-evidence-contract.test.mjs`（8 条绿）；真删 F 的 `receipt_ref` 比较、恢复 E 的 `exit 7` 映射后各重跑。
  通过：8 条绿；删比较后红；恢复映射后红；既有 6 条语义不变。
  失败：删比较后仍绿；或把判据改成「输出文件存在」。
  证据：`P32/acceptance/AC-P32-003/` 的绿、删后红、恢复后红。

- [ ] **AC-P32-004**：三份协议能被人照做，且明写没有人读以外的覆盖
  关联 FR-P32-002。来源：I2；Phase：P32。
  验证：三份 `protocol.md` 各有动作／看什么／什么算过／什么算不过＋「本路径只有人读覆盖」；三位判者各交 `verdict.md`（身份、判时、打开的原件、结论）。
  通过：四件齐；判者结论逐条；明写机器覆盖只有 D＋E＋F。
  失败：协议缺件；或把「有人读协议」写进机器覆盖数；或判者结论由作者代写。
  证据：`P32/acceptance/AC-P32-004/` 三份协议与判词。

- [ ] **AC-P32-005**：漏项归零，且再漏一个会被点名
  关联 FR-P32-004。来源：I4；Phase：P32。
  验证：`scan.txt` 的 33 条逐条核 `vitest.config.mjs`；跑 `vitest-exclude-drift.test.mjs`；从 `exclude` 删一个 `node:test`、加一个非 `node:test` 各跑一次。
  通过：33 条全在；测试 0；删一个被点名红；多排一个被点名「多排」红；收集面不再出现 `No test suite found`。
  失败：仍有漏项；或防漂只做单向；或把真 vitest 测试排掉。
  证据：`P32/acceptance/AC-P32-005/` 的 scan、collect、drift 绿/红。

- [ ] **AC-P32-006**：新判词绑当前字节，旧件一字未动
  关联 FR-P32-003。来源：I3；Phase：P32。
  验证：核 `verdict.md` 首行 sha 与 `shasum -a 256 specs/modules/capture-settlement.md` 相等；核 `input-sha.txt` 三文件与当前字节；核六场景输出与 `superseded.md`、旧 `judge.md`。
  通过：sha 相等；六场景各有 stdout／退出码；旧件 sha 与改前一致且仍写「不通过」。
  失败：判词 sha 与当前字节不等；或旧件被改；或六场景只跑一部分写「全过」。
  证据：`P32/acceptance/AC-P32-006/` 四件。

- [ ] **AC-P32-007**：状态分层写清，写集不越界
  关联 FR-P32-005。来源：I5；Phase：P32。
  验证：读 `correction.md` 四段与两段读数命令；核 `rerun-unavailable.output` 原文；把 `git status --short` 与基线相减后核路径。
  通过：四段齐且读数各带命令；`rerun-unavailable.output` 是 `WorkflowHub identity conflict` 原文；剩余路径 ⊆ 写集；`four-skill-wiring` 仍 6/2。
  失败：把 pass 写成闭环；或改归档 spec／旧判词；或相减后仍有写集外路径。
  证据：`P32/acceptance/AC-P32-007/` 的更正件、git status 与测试输出。

### P33 验收

- [ ] **AC-P33-001**：合同可复跑且计数对得上（当前 9 例；历史 12 例）
  关联 FR-P33-001。来源：R33、R34、R35；Phase：P33。
  验证：判者自己跑 `node --test tests/contract/skill-prune-contract.test.mjs`，与 `contract.out` 逐行比对。
  通过：两次 exit 0；当前 `tests 9 / pass 8 / fail 0 / skipped 1`（历史 12/11/0/1 只对旧合同有效）；skip 理由逐字；用例名与状态一致。
  失败：`fail > 0`；或计数不符；或退出 0 但无输出。
  证据：`P33/acceptance/AC-P33-001/contract.out`、`index.json`（历史 12 例）＋`quality/evidence/close-r33.md`（当前 9 例实测）。

- [ ] **AC-P33-002**：三个字节读数可重算（大小只作读数，不设上限）
  关联 FR-P33-002。来源：R33；Phase：P33。
  验证：重跑 `wc -lc` 与 `shasum -a 256` 三件，与 `bytes.txt` 逐行比对。
  通过：历史 `bytes.txt` 的 75 行／4,953 B 等三件读数与所绑 sha 相等，只对 2026-12-13 旧字节有效；当前工作树读数（122 行/8,615 B、65 行/4,776 B、76 行/5,963 B）由 `quality/evidence/close-r33.md` 记录；不因超过 80 行/5,120 B 判失败。
  失败：把旧 sha 写成当前字节的 pass；或只读就绪表不重算；或把大小重新写成替换门槛。
  证据：`P33/acceptance/AC-P33-002/bytes.txt`（历史原件，sha256 `b5581a5c…`）与本次重算（`quality/evidence/close-r33.md`）。

- [ ] **AC-P33-003**：18 行回读台账如实分级
  关联 FR-P33-003。来源：R34、R35；Phase：P33。
  验证：判者逐行打开 18 行证据路径，按台账状态复算一次，写「命令／输出／与台账差异」。
  通过：18 行齐，每行有证据路径、绑定 sha/行、五值状态、四值处置、owner／恢复条件；AC-PRUNE-010 记 `stale`、AC-PRUNE-006 记 `needs_human`。
  失败：任一行把旧 sha 写成当前 pass；或处置不符；或只数 18 个目录。
  证据：`P33/acceptance/AC-P33-003/` 台账与 `recompute.txt`。

- [ ] **AC-P33-004**：P20 作者只读协议能说出复跑与禁区
  关联 FR-P33-004。来源：R35；Phase：P33。
  验证：未参与写卡与执行的读者只读 `replay-protocol.md` 与 P20 包，答四问：先跑哪条命令、期望几个 pass/fail/skip、哪条判词只对旧字节有效、谁处理、哪条禁区。
  通过：四问答全并说出 `node --test`、当前 9/8/0/1（历史 12/11/0/1）、stale 至少含 AC-010／AC-006、不动 skill-prune。
  失败：答不出；或把旧字节 pass 当当前。
  证据：`P33/acceptance/AC-P33-004/` 原答。

### P34 验收

- [ ] **AC-P34-001**：宿主事实可复算，换个人能重跑
  关联 FR-P34-001。来源：R36；Phase：P34。
  验证：读者按事实表逐条跑 `readiness/02`、`03` 的命令，核 DSH 版本、`prepare`、waterfall、`subagent`／`send_message` 参数、展示先落盘、session 无 veto、仓内 0 caller、`tools/pre-execute*` 不存在、公共面七类。
  通过：F1–F9 逐条在，每条有版本、`文件:行`、命令与退出码；旧调研标版本且只作对照。
  失败：任一条缺版本或 `文件:行`；或与 `readiness/02` 不一致未记差异。
  证据：`P34/acceptance/AC-P34-001/` 事实表。

- [ ] **AC-P34-002**：三项记录齐，状态只两值，不声称已接入
  关联 FR-P34-001。来源：R36；Phase：P34。
  验证：读者逐行核展示／发送／启动代理三项的状态、什么算接上、owner、恢复条件与「不声称」两段。
  通过：三项齐；状态只 `uncovered`／`blocked`；每项有 owner 与恢复条件；注册探测写 `blocked`；没有 `covered`／`已接入`。
  失败：任一项写成 `covered`；或缺 owner／恢复条件；或把 `blocked` 写成 `incomplete`。
  证据：`P34/acceptance/AC-P34-002/` 记录。

- [ ] **AC-P34-003**：读者四问答全，坏记录四处各被拒
  关联 FR-P34-001。来源：R36；Phase：P34。
  验证：读者只读好记录答四问；再读 `bad-claim.md`，逐处点名拒绝理由。
  通过：四问答全且指到记录行；坏例四处各被点名；原答逐字落盘。
  失败：四问答不出；或坏例被放过；或拿作者复述当读者原答。
  证据：`P34/acceptance/AC-P34-003/reader-replay.md`、`bad-claim.md`。

- [ ] **AC-P34-004**：下游三行齐，仓内没有假门、文案未改
  关联 FR-P34-001。来源：R36；Phase：P34。
  验证：读者打开 `downstream-handoff.md`，对 P25／P26／P31 三行核原句与 owner；跑两条 `test ! -e tools/pre-execute*`、`git status --short`、host-protocol `shasum`。
  通过：三行各带逐字原句与 owner；两条 `test` 退 0；host-protocol sha 与基线一致；产品仓 `git status` 无一条属 P34 写集、其余脏路径逐条归属他人（2026-12-13 主会话授权 amend：基线段改为共享树可判；字面失败原件保留）。
  失败：缺一行；或 owner 空；或 `tools/pre-execute*` 出现；或 sha 变了。
  证据：`P34/acceptance/AC-P34-004/`。

- [ ] **AC-P34-005**：六件交付物在位，零交付不能拿绿
  关联 FR-P34-001。来源：R36；Phase：P34。
  验证：逐个 `test -s` 六件：事实表、三项记录、读者原答、坏例、下游三行、自检；再跑 `test ! -e` 与 `git status`。
  通过：六条 `test -s` 全 0；两条 `test ! -e` 0；host-protocol sha 与基线一致；产品仓 `git status` 无一条属 P34 写集（2026-12-13 主会话授权 amend：基线段改为共享树可判；字面失败原件保留）。
  失败：任一文件缺失或为空；或只跑存在性就报完成。
  证据：`P34/acceptance/AC-P34-005/`。

### P35 验收

- [ ] **AC-P35-001**：判据节与三问答位可读
  关联 FR-P35-001。来源：N1；Phase：P35。
  验证：读者只读 `specs/backend/architecture.md` 新增两节，答五问（三行写什么／三种判错／第 1 行引哪些证据／三问答案／三类老代码的命令与 owner）；当场跑第三问四条命令。
  通过：五问全答；三行标签逐字；判错三种齐；证据指到三个测试文件与零 import 命令；四条命令实测与答案一致。
  失败：任一问答不出；或读者说「打勾就行」。
  证据：`P35/acceptance/AC-P35-001/readback.md`、`grep.txt`。

- [ ] **AC-P35-002**：三行引的证据今天打得开
  关联 FR-P35-002。来源：N1；Phase：P35。
  验证：判者跑六条 `grep -c`／`ls`／`node --test`：sample 文件名 ≥3、rules 文件名命中 2、`ORACLE-RULES-D2` 仍 12、正例文件 5、`^import` 0、兼容测试 `pass 5 / fail 0`。
  通过：六个读数全符合；`dependency-edges.json` 仍退出 1 且缺口行有 owner 与恢复条件。
  失败：任一读数不符；或缺口行缺 owner。
  证据：`P35/acceptance/AC-P35-002/recompute.txt` 与四个读数原件。

- [ ] **AC-P35-003**：两处导航一步点到判据位
  关联 FR-P35-003。来源：N1；Phase：P35。
  验证：读者只读 `AGENTS.md` 架构节与 `specs/backend/README.md`，各点一次指针，答三问：指向哪个节、锚点原文可读否、两处有没有复制字段名或判据正文。
  通过：两条命令各命中 1；两个锚点原文可读；两处没有字段名与判据句；读者能说「从 AGENTS 一步到判据节」。
  失败：任一锚点打不开；或 `AGENTS.md` 出现字段名。
  证据：`P35/acceptance/AC-P35-003/nav.txt`、`readback.md`。

- [ ] **AC-P35-004**：陌生人照判据写得出一份三行记录
  关联 FR-P35-004。来源：N1；Phase：P35。
  验证：没读过卡的新上下文只拿判据节与 `runtime/interface/run-command.mjs`，按三行真写一次。
  通过：三行都写清且能指到证据；陌生人能说出「先读哪一节、先改哪一行」。
  失败：写不出；或只抄字段名。
  证据：`P35/acceptance/AC-P35-004/three-lines.md`。

### P36 验收

- [ ] **AC-P36-001**：三问正本可读、六件齐
  关联 FR-P36-001、FR-N2-001。来源：N2；Phase：P36。
  验证：读者只读 `specs/acceptance/acceptance.md` 新增节，答六问（三问是什么／每问指到什么／第二问答不出先做什么／答案写哪／三种必红反例／三处消费方）。
  通过：六问全答；三问与 `T007:154` 同义且不新造第四问；停点写清「先读原件、不改故障路径、记 `incomplete` 与谁补」；承载点是既有产物。
  失败：任一问答不出；或判者说「有假设就算答过」。
  证据：`P36/acceptance/AC-P36-001/readback.md`、`grep.txt`。

- [ ] **AC-P36-002**：规划第 2 步的判据位能被执行一次
  关联 FR-P36-002、FR-N2-002、FR-N2-010。来源：N2；Phase：P36。
  验证：陌生人拿正本节、第 2 步字节与两个真实症状原件，任选其一写三行；判者按「能核」判答过／口号。
  通过：三行都在；①指到期望行为原件；②写出偏离点并给可跑命令或原件位置；③「猜错」是能推翻该猜测的观测。
  失败：三行写成三个「✓」；或第③问写「测试转绿就说明猜对了」；或第②问只写「可能是缓存问题」。
  证据：`P36/acceptance/AC-P36-002/three-lines.md`、`readback.md`。

- [ ] **AC-P36-003**：缺证伪检查的任务票被判未收敛
  关联 FR-P36-002、FR-N2-003。来源：N2；Phase：P36。
  验证：判者拿第 4 步字节对两份任务票判「收敛／未收敛」：甲票只写「改完跑一次测试看看」，乙票写「把 X 改回去，Y 必须红，红在 Z 断言」。
  通过：甲票判未收敛并点出缺能证伪②的检查；乙票判收敛；判者能抄第 4 步支持句；`grep -c '弄坏哪一处必红'` ≥1。
  失败：甲票判收敛；或乙票判未收敛。
  证据：`P36/acceptance/AC-P36-003/tickets.md`、`readback.md`。

- [ ] **AC-P36-004**：卡面审查问得出三问、判得掉假答案
  关联 FR-P36-003、FR-N2-004。来源：N2；Phase：P36。
  验证：判者只读 `skills/wh-review/contracts/unit-card.md` 第 8 问两条落点，对两张卡判：甲写「怀疑是缓存问题，加个 TTL」；乙写三问齐且证伪方向正确。
  通过：甲按未答记（缺①与③），已写改法按 blocker 记；乙按答过记；`grep -cE '^[5-9]\. \*\*'` 为 0。
  失败：甲被判过；或乙的证伪方向读反仍判对；或合同出现 `5. **` 及以后条目。
  证据：`P36/acceptance/AC-P36-004/cards.md`、`readback.md`。

- [ ] **AC-P36-005**：接线在，且没有第二套判法／没有新增字段
  关联 FR-P36-004。来源：N2；Phase：P36。
  验证：跑六条读数：三个文件 `原本应该怎样` 各 ≥1、第 2/4 步两句各 ≥1、`^[5-9]` 为 0、`诊断三问` 各 ≥1、`git status` 只列三文件、`steps.json` sha 与就绪表相等。
  通过：六条全符合；规划两处只有问句标签＋指回正本节名；卡面合同写明正本出处。
  失败：任一条不符；或某处只把「原本应该怎样」抄进引文而没有判据位／停点／落点。
  证据：`P36/acceptance/AC-P36-005/` 六读数。

### P37 验收

- [ ] **AC-P37-001**：四个出口各走一次，都能产出一行整链读数
  关联 FR-P37-001。来源：N3；Phase：P37。
  验证：读者只读 `skills/spec-analyze/SKILL.md` 的整链节与四阶段表，答五问，再为四个出口各写一份真实读数；每个出口由接收方签「读到／退回」。
  通过：五问全答；四段式四标签都在（空段写「无」）；四份读数都在；未验证点名未到环／预计阶段／未接环＋owner；四份接受各有签署。
  失败：只交两份读数；或某出口漏写仍全绿；或把五环节写成第二条链。
  证据：`P37/acceptance/AC-P37-001/` 的 `chain-reading.md`、`accepts/`、`grep.txt`。

- [ ] **AC-P37-002**：一条真实失败能写成三值之一
  关联 FR-P37-002。来源：N4；Phase：P37。
  验证：读者先从验收域答三问，再取一条真已落地、有改前／改后字节的失败，写两份记录（改对／未改对）与一份只给说明的 `unjudgeable.md`；判者在改后字节上重跑同一命令并比对。
  通过：三问答得出；三份结论各判对；坏例带改前读数、回执带改后字节与同一坏例身份；不核销角色被点名。
  失败：只写「原来有问题」；或复跑别的绿测试；或三件齐仍挂却写 `改对`。
  证据：`P37/acceptance/AC-P37-002/` 三份记录与 `readback.md`。

- [ ] **AC-P37-003**：判据只有一处正本、判定器可复跑
  关联 FR-P37-003。来源：N3、N4；Phase：P37。
  验证：跑六条读数：`只在收口阶段报` 0、`整链读数` ≥1 且唯一形状定义、`已判环=` 0、README 两条规则各 ≥1、合同测试 8 条过且两个坏例被拒、两个配置文件各 ≥1 且 `move-map.json` 可解析。
  通过：六条全符合；四段式形状只在 `spec-analyze`；RED/GREEN 两份原件在且两次测试文件 sha 相同、被测字节 sha 不同。
  失败：把四段式复制进 `acceptance.md`；或删坏例常量让它一跑就绿。
  证据：`P37/acceptance/AC-P37-003/recompute.txt`、`red.txt`、`green.txt`。

- [ ] **AC-P37-004**：陌生人拿这两条判据能判一次「改对了吗」
  关联 FR-P37-001、FR-P37-002、FR-P37-003。来源：N3、N4；Phase：P37。
  验证：陌生人对三份真实改动材料各判一次 `改对`／`未改对`／`不可判`，并引 `KR-FIX-001` 三件与四类不算；判者判「可判／敷衍」。
  通过：三份结论分别判对；引用三件与三值之一；缺件写 `不可判` 并点名缺哪件与 owner。
  失败：只引「方案写全了」或「测试绿了」；或三件齐写 `不可判`；或复跑仍挂写 `改对`。
  证据：`P37/acceptance/AC-P37-004/verdict.md`、`readback.md`。

### P38 验收

- [ ] **AC-P38-001**：名单可复算
  关联 FR-P38-001、FR-N5-001、FR-N5-002。来源：N5；Phase：P38。
  验证：读者按合同新节复算 6 个顶层导出与 7 个成员的真实调用点；用 `grep -rn` 重算生产 import 文件集合；逐项核 29 行分类与名单外导出零调用（29−6＝23；其中 3 个同时是 7 成员、只对顶层 import 零命中，其余 20 个对生产 import 与成员解构都零命中）。
  通过：6＋7 项各有可打开调用点；生产 import 恰 4 个文件、7 行；13 项与生产集合双向相等；名单外导出零调用（29−6＝23：3 个成员的顶层 import 零命中、20 个的 import 与成员解构零命中）。
  失败：任一调用点打不开；或生产 import 多于 4 个；或名单外导出有生产调用。
  证据：`P38/acceptance/AC-P38-001/contract-readback.md`、`recompute.txt`。

- [ ] **AC-P38-002**：失败语义可判
  关联 FR-P38-001、FR-N5-001。来源：N5；Phase：P38。
  验证：读者按 13 项名单答返回/失败形态与四问；真跑两次 `node --input-type=module -e`，拿两个 `TypeError.code`。
  通过：四问答对；两个码实跑为 `GAP_CODES_INVALID` 与 `GAP_CODE_UNREGISTERED`；读者能说「空数组不等于通过」「`UNCLASSIFIED` 只记录不拦」。
  失败：任一问在合同里答不出；或两个码实跑不符。
  证据：`P38/acceptance/AC-P38-002/readback.md`、`typeerror.txt`。

- [ ] **AC-P38-003**：第 5/7 步正负对照与记录四字段
  关联 FR-P38-003、FR-P38-004、FR-N5-003、FR-N5-004。来源：N5；Phase：P38。
  验证：用隔离夹具跑第 5／7 步（`level=planning`），再用归档形状规划根跑同两条；逐行写 `root`／`kind`／`owner_task_id`／`command`。
  通过：正控出现「派包前置」且无根拒绝；负控退非零，输出（stdout+stderr）含 `第 5 步：材料根`／`第 7 步：材料根` 且不含旧研究前缀；四字段与命令逐项对得上。
  失败：正控出现根拒绝；或负控不进 5/7 分支；或记录缺字段；或 `--material-root` 与 `root` 不等。
  证据：`P38/acceptance/AC-P38-003/` 的 RED/GREEN 与 `control-record.md`。

- [ ] **AC-P38-004**：头注释只留指针、不复制名单
  关联 FR-P38-002、FR-N5-005。来源：N5；Phase：P38。
  验证：读者只读 `tools/cli/check-stage-steps.mjs` 前 40 行，答三问；跑 `grep -c 'checker-与-runtime-的共享事实'` 与 `grep -c 'directionMaterialApi'`。
  通过：指针 1 行、锚点能在合同打开；首句与「步门判定＋报告」一致；前 40 行名单成员名 0。
  失败：前 40 行出现第二个名单成员名；或没有指针。
  证据：`P38/acceptance/AC-P38-004/header.txt`。

### P39 验收

- [ ] **AC-P39-001**：emit 点被指认且两轮一致
  关联 FR-P39-001。来源：N6；Phase：P39。
  验证：读者只读 `emit-map.md`、`before-after.txt` 与用户原话，答四问，并重跑 `diff run1.out run2.out`。
  通过：四问全答；emit 点给到文件＋行＋调用链；六个锚点逐条有理由；`diff` 退出 0 且空；未证项有原因与 owner；候选不写成结论。
  失败：任一问答不出；或把候选写成 emit 点。
  证据：`P39/acceptance/AC-P39-001/readback.md`、`rerun.diff`。

- [ ] **AC-P39-002**：默认输出不再逐条重弹
  关联 FR-P39-002。来源：N6；Phase：P39。
  验证：重建最小夹具跑 `run-checks --material-root … --stage=make-decision`，记退出码、`report-only` 计数、摘要行计数；再跑一次比较两次输出。
  通过：退出 0；stdout／stderr 的 `report-only` 都 0；`check-skill-consistency:` 摘要行 1 且含检查器名与行数；两次 diff 均空。
  失败：任一计数不符；或摘要行缺检查器名；或折叠引入随机。
  证据：`P39/acceptance/AC-P39-002/` 两次输出与计数。

- [ ] **AC-P39-003**：`--verbose` 可回读、阻断不折叠
  关联 FR-P39-003。来源：N6；Phase：P39。
  验证：跑四组：夹具默认、同夹具 `--verbose`、两个 `RUN_CHECKS_FORCE_FAIL_CHECKER` 注入、畸形夹具；对比基线。
  通过：默认 0 条 `report-only`；verbose 与基线逐字 diff 空；两个注入都 exit 1 且含 `FORCED FAILURE`／`FAILED:` 全文；畸形夹具仍 exit 1；`level.unreadable lines=` 同一句 stdout 去重后 1 次、stderr 1 次。
  失败：verbose 少于 27 行；或注入失败被折叠；或 `WARN` 不可见。
  证据：`P39/acceptance/AC-P39-003/verbose.txt` 与四组输出。

- [ ] **AC-P39-004**：不新增门、不越写集
  关联 FR-P39-004。来源：N6；Phase：P39。
  验证：核全量 `git status` 与基线差异；核 `foldCheckerReport` 函数体不含 `readFile`／`writeFile`／`process.env`／`spawn`／`import(`；跑输出测试；核三夹具退出码与基线相同；核 `task.json` 与 `facts.jsonl`。
  通过：五项全对；写集只含 `run-checks.mjs`、输出测试、证据目录与一行 `phase_progress`；三夹具退出码 0／1／1。
  失败：清单外一行即越界；或函数体含 IO；或改了检查器。
  证据：`P39/acceptance/AC-P39-004/boundary.txt`。

### P40 验收

- [ ] **AC-P40-001**：试点回执能被第二个人照着复跑
  关联 FR-P40-001、FR-P40-002。来源：P20-1、P20-2；Phase：P40。
  验证：判者只读 `acceptance/T001/receipt.md` 与改后 `stage-close` 正文，照四条命令各跑一次，与回执比对。
  通过：四条都能跑且读数逐项一致（两个 `wc` 数、4 个活锚、`bundle.files` 两项、测试无新增红）。
  失败：任一读数不符；或只抄回执不跑。
  证据：`P40/acceptance/AC-P40-001/judge-replay.md`、`receipt.md`。

- [ ] **AC-P40-002**：30 份逐份回执与处置对得上
  关联 FR-P40-001、FR-P40-002。来源：P20-1、P20-2；Phase：P40。
  验证：判者逐份核 30 行「处置」与 `git diff`、四个读数、减量区间与 4 份不动依据。
  通过：30 行齐；移的份有新 `references/`、压的份只有删行、不动的份 diff 为空；每行四读数；合计减量 ≈100–110 KB；4 份不动各有依据。
  失败：某行处置与 diff 不符；或只数「30 行都在」。
  证据：`P40/acceptance/AC-P40-002/receipts.md` 与 `judge-review.md`。

- [ ] **AC-P40-003**：全仓入站锚与运行期锚 0 破
  关联 FR-P40-001。来源：P20-1；Phase：P40。
  验证：跑三条只读命令：全仓 `path#锚` 逐个核标题或 `<a id>`；`steps.json` 的 `method_anchor` 逐个核；死锚清单前后计数。
  通过：破锚 0（改动前已有的只许减少）；`method_anchor` 解析 0 失败；死锚 25→0。
  失败：新增 1 处破锚；或只 grep 节名不核 `path#锚`。
  证据：`P40/acceptance/AC-P40-003/anchors/` 的 before／after。

- [ ] **AC-P40-004**：该份测试 0 fail（既有红走例外审批）
  关联 FR-P40-001、FR-P40-002。来源：P20-2；Phase：P40。
  验证：按基线清单逐份跑该份直读测试，只判「新增红」；对 `acceptance-plan.test.mjs` 的既有 1 red 单独核。
  通过：每份 0 fail；既有红三件齐（登记、owner 批准、红集合只缩）；`skipped` 不改写 fail。
  失败：新增红 > 0；或既有红未登记未获批；或只跑 `npm test` 看总红数。
  证据：`P40/acceptance/AC-P40-004/tests/` 的 baseline 与 after。

- [ ] **AC-P40-005**：独立读者按原场景复述（每档抽一份）
  关联 FR-P40-001。来源：P20-1、P20-2；Phase：P40。
  验证：未参与改、未读过卡的读者只读四份改后正文，按原使用场景各复述：先改哪、跑哪条命令、缺件停哪、哪条判据不能丢。
  通过：四份都能说出顺序、判据与失败信号，且与改前语义一致；引用 `references/` 的份能说清去哪读。
  失败：任一份复述与改前语义不同；或只答「能开工」。
  证据：`P40/acceptance/AC-P40-005/answers.md`。

- [ ] **AC-P40-006**：三处缺陷与两份判词可当场复核
  关联 FR-P40-003。来源：P20-1、P20-3；Phase：P40。
  验证：核三件：25 处死锚改成有效锚或删除（`grep` 前后计数）；`build-prd` 第 5/6 条不占步号（`stepSection` 取到真步）；五份「不动判词」各带依据与解封条件。
  通过：25→0；`stepSection` 取到步 1／3 且名字相符；五份判词各含「为什么不动／解封条件／owner」。
  失败：死锚计数未降；或撞号仍在；或判词缺解封条件。
  证据：`P40/acceptance/AC-P40-006/defects/`。
