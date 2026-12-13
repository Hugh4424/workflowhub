# 全局方案细节审查（唯一一次）

- 审查者：`global-solution-review`（lead 派发，只读）
- 时间：2026-12-13 18:46–19:05（Asia/Shanghai）
- 对象：`spec.md`（1,405 行／123,248 B）＋ `phases/P21…P40`（20 张）＋ `phases/P1-skill-prune.md` ＋ `phases/index.md` ＋ `decision-log.md`；证据侧 `quality/evidence/converge/P1…P20/`、`consistency-fix.md`、`requirements/consolidated-42.md`
- 只读声明：本审查**未改** spec、任何 Phase 卡、index、decision-log、任何产品代码；唯一写入是本文件。
- 取材根（两个根，务必分开读）：
  - 材料根（spec 与卡）：`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/`
  - 证据根（converge、requirements、reviews）：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`
  - 这条「材料根／任务根分离」本身合法（P21 卡首行已声明），但它造成的问题见 G-09。

## 输入可读性（先记 4 条，影响下文判定强度）

| # | 事实 | 影响 |
| --- | --- | --- |
| I-1 | 20 包证据（`converge/P1…P20/`、每包 `03-converge.md`／`review/`／`08-chat-card.md`）**都在证据根**，材料根 `quality/evidence/converge/` 只有 `consistency-fix.md` | 按材料根读会误判「无收敛证据」；本审查按证据根读，已逐包核对 |
| I-2 | `consolidated-42.md` 在证据根 `requirements/`，不在材料根 | 同上 |
| I-3 | 证据根 `quality/evidence/spec/spec-check.txt` 停在 **725 errors**（18:28），当前真实读数 **517** | spec 正文引用了这个过期读数（G-04） |
| I-4 | P16 第一份同源审查原件被同名覆盖丢失（作者已写 `P36-review-same-source-overwrite-note.md` 披露） | 该包同源义务由现存第二份＋处置表承担（G-10） |

---

## ① 结论

**需修后交（fix-then-deliver）。不推翻 20 包设计，问题集中在「收口一致性」，共 16 条，最高严重度为阻断。**

判定依据（都可复跑，见附录）：

1. **设计面是完整的**：42 条需求在 P21–P40 都有落点；20 包各自交出了 03-converge（方案、取舍、风险、未证）、同源＋异源 review 与 disposition（原件在 `converge/P*/review/` 与 `quality/reviews/2026-12-13-*.json` 两处）、chat-card、就绪读数；写主与串行在大多数热文件上写清了（P24/P25/P26/P27/P30/P32/P36/P37 的边界节质量高）。
2. **形状面已全绿**：21 张卡的验收节 `check-phase-acceptance` 20 张 `0 failed`（仅 P1 的 18 条仍红）。
3. **但机器面与指针面没闭合**：`run-checks --stage=make-decision` 仍 `errors=517`，其中 **21 条依赖**、**18 条消费者**、**11 条 evidence_path**、**1 条 Source/FR/AC 绑定**属跨包/索引一致性，是本审查的对象；另有 **7 张卡**仍宣称 spec「只有 G1 增量、Nx 无 FR/AC」，**spec 自己的开头**还写着「只写 G1 包（R33–R35）」。
4. **有一条会挡住 build-code 开工**：包号↔Phase 号双轨编号（G-01）让依赖机器判不出先后，而 `check-stage-steps.mjs` 有 5 个写主、`move-map.json` 有 6 个写主，串行表又不全（G-06）——按现在的材料直接开工，存在「后写者覆盖前写者、丢掉一道门」的真实路径。

**可交部分（不必返工）**：20 包的方案与验收判据、每包的 review/disposition、未证项的 owner 与恢复条件。**必须修的部分**：G-01…G-09（9 条）在同一轮改完即可复跑归零，不需要重开设计。

---

## ② 问题清单

严重度：**阻断**＝不改就不能进 build-code；**高**＝可开工但会产出「判绿了却不对」或返工；**中**＝读者/下一消费者会读错；**低**＝陈旧指针。

### G-01 阻断｜包号与 Phase 号双轨，`P<数字>` 与「包号」二义

- **跨包**：P21–P40 全部 ＋ index ＋ spec；根因级。
- **实事**：`包 n`（1–20，converge 证据目录用）与 `Phase P(n+20)`（21–40，卡与 spec 用）共用 `P<数字>`；spec 又把 Phase 号叫「包号」（「证据根按**包号**落在 `build-code/P<包号>/`」＝P24，而 converge 的「包 P4」是包 4）。映射 `包 n = Phase P(n+20)` 全文无一处写出。
- **后果**（已实测）：`run-checks` 报 **21 条**依赖错（`P24/T001 dependency P2 must be an earlier Phase`、`P28/T001 … P5`、`P31/T001 … P9／P10`、`P31/T003 … P9`、`P37/T002 dependency T003` 等）；卡内同句混用两套（P29:203「设计包 P4/P9/P10/P18/P19/P24 写」＝包 4/9/10/18/19 ＋ Phase 24；P23:105「与 P15、P1、P24 并发写」＝包 15 ＋ Phase 1 ＋ Phase 24）。
- **反例**：P32 卡已自我修正并留证：「表内**设计包号写在括号里、Phase 号写在行内**，避免上一版把两者混用」——说明这是已知缺陷，只有 P32 修了。
- **建议处置**：① index 顶部加一行映射（`包 n = Phase P(n+20)，n=1..20；converge/ 用包号，build-code/ 用 Phase 号`）；② 每卡「路径根」补同一行；③ 按 P32 写法统一 P23/P24/P25/P26/P29/P30/P31/P35/P37/P40 的混用句；④ 依赖字段一律改 Phase 号（配合 G-02）。

### G-02 阻断｜index 与卡的「依赖／消费者」两列 14＋18 条不一致

- **跨包**：P24、P25、P26、P28、P29、P30、P31、P32、P33、P34、P35、P37、P39、P40（依赖，14 条）；18 张卡消费者不一致。
- **实事**：`run-checks` 逐卡报「dependency must match the index…」（14）与「consumer differs from Phase index」（18）。典型：index P25 依赖 `P2`，卡写 `P4（P24 卡…）`；index P40 依赖 `none`，卡写 `P33`；index P33 `none`、卡 `无上游 Phase` 却写「P20 依赖本卡」。
- **后果**：依赖闭合与交接面**在机器面不成立**。典型错序风险：index P29 依赖 `none`，卡写「同写 `check-stage-steps.mjs`，本卡在 P24 之后落盘」；index P32/P39 依赖 `none`，卡却自称共享文件的后写者；index P25 依赖 `P2`（无此 Phase）。照 index 排程，P29/P32 可能先于 P24 落盘，五个写主改同一份门禁器。
- **建议处置**：两列以 Phase 号重写，复跑 `run-checks` 到 0；卡内 `依赖` 保留人读解释，但首 token 必须是 Phase 号。

### G-03 阻断｜index 的 P39 写入集写错

- **跨包**：P39（受影响的是 P24/P25/P26/P30 的热点文件）。
- **实事**：index P39 写入集写 `tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`；P39 卡机器字段写 `tools/cli/run-checks.mjs`、`tests/contract/run-checks-output.test.mjs` 并明写「无跨 Phase 共享写」；spec FR-P39-004 也写「写集只含 `run-checks.mjs`、输出测试与证据目录」。**三处里两处对、index 错。**
- **后果**：按 index 派工的执行者会去改门禁器和运行时（本任务最热的两个文件），并可能顺手把别人的门删掉。
- **建议处置**：改 index 该单元格为 `tools/cli/run-checks.mjs`、`tests/contract/run-checks-output.test.mjs`；顺带核 P39 的消费者列。

### G-04 阻断｜spec 自身的范围与读数过期

- **跨包**：spec 开头 ＋ §20 包功能规格首段。
- **实事**：L8「本阶段目标：**G1 包**…这是本阶段终点」、L14「增量范围：**只写 G1 包（R33–R35）**；不改其它包」——而正文已含 20 包、106 条 AC。「20 包功能规格（P21–P40）」节首段又写「材料门读数…exit 1、**725 errors**，剩余红已归因到 Phase 卡未声明的编号」——当前实测 **517**，且余红主体是机器字段（readiness 115／RED 104／GREEN oracle 100／使用场景 62／Files 48／gate_cmd 37），不是编号。
- **后果**：读者按开头会把 20 包当附录；按 725 判断「还剩一堆编号问题」，实际是另一类问题。
- **建议处置**：改开头三行为「G1＋P21–P40 二十包」；读数句改成指针（「读数见 `quality/evidence/spec/spec-check.txt`，随手更新」）或重跑后写 517 并改归因。

### G-05 高｜19 张卡仍宣称 spec 未并入／无 FR-AC，其中 7 张与 spec 直接冲突

- **跨包**：「待并入／并入前暂指 converge」12 张——P22、P23、P24、P25、P26、P27、P28、P29、P30、P31、P32、P34；「当前只有 G1 增量／Nx 无 FR/AC」7 张——P21、P35、P36、P37、P38、P39、P40。仅 P33 的「本卡不复述、全局规格在 spec」是可接受写法。
- **直接冲突**：spec 已有 `FR-P35-001…004／AC-P35-001…004`、`FR-P36-*／AC-P36-*`、`FR-P37-*`、`FR-P38-*`、`FR-P39-*`、`FR-P40-*`，而卡说「无 FR/AC」。P40 更矛盾：全局规格写「P20 不占 42 条分母、**无 FR/AC**、本卡不引具体 AC」，同一张卡的任务卡却已绑 `FR-P40-001…003／AC-P40-001…006`（consistency-fix §4 补的）。
- **后果**：读者/派发器按「全局规格」行会认为这些包不进验收面；P40 会被误判为「不占分母所以不用判」。
- **建议处置**：一次批量把 19 张卡的「全局规格」改成「spec 已并入，本节 #Pxx 是唯一验收面」；P40 删「不占 42 条分母、无 FR/AC」两句（保留「卡不写 spec」）。

### G-06 高｜热点文件串行表不完整（checker 5 写主、move-map 6 写主）

- **跨包**：P24/P29/P30/P32/P38（`tools/cli/check-stage-steps.mjs`）；P23/P24/P29/P30/P32/P37（`docs/architecture/move-map.json`）。
- **实事**：
  - checker：P24 的串行清单写「本卡与 P9/P10/P19 串行」（＝P29/P30/P39），**漏 P32 与 P38**；P38 全文无 checker 串行声明；P32 自认后写者并声明「若 P4/P5/… 在本包之后落盘则改由它们重读」，但 P24/P29/P38 没有任何一句承认 P32 在后。
  - move-map：只有 P23、P29、P32 写了并发/后写规则；P24、P30、P37 只在自己的写入集里列它，没有写序。
- **后果**：`check-stage-steps.mjs` 是九步门禁的唯一实现，两个写者交错即丢门。这正是「后包依赖前包但前包没落盘」的硬缺口形态：机器判不出先后（G-01/G-02），卡里也没写全。
- **建议处置**：在 index 增设**唯一一张**「热文件 → 写序」总表（checker：P24→P29→P30→P32→P38；stage-runtime：P24→P25→P26→P30；move-map：P23→P24→P29→P30→P32→P37；planning/SKILL.md：P21→P24→P25→P26→P32→P36），各卡只引用不再各写一份。

### G-07 高｜6 个「仍需用户拍板」项没有答复原件，其中 3 项已被执行默认采用

- **出处**：`consolidated-42.md` §6（6.1–6.6）。
- **实事**：
  - 6.2 第 8 步 detail-review：spec `FR-P25-003` 已按「纳入」写（选择 A），**无用户答复**；
  - 6.4「12 条核心清单」标题：spec 与交付都按「不改」走（选择 B），**无用户答复**，AC-PRUNE-018 留 `needs_human` 由四态消化；
  - 6.6 大文本：P40 实际按「纳入」做了 30 份（选择 A），**无用户答复**；
  - 6.3 T004 P3：按「记未覆盖」走（B），spec 未证表有 P31 E04 ✓；
  - 6.1「先做 G 试点」：`decision-log.md:85` 把它当用户原答引用，但 `raw-requirements/2026-12-12-002-user-second-round.md` 里没有这句话（consolidated-42 已核，属**引用原文不存在**）；
  - 6.5 R/E/P/J 四类 vs R/E/J 三类：见 G-08，未定案。
- **后果**：三条已落地但没有授权原文；一条引用不存在的原话。按「未答不当同意」，这三条至多算 `accepted_risk`，不能算用户确认。
- **建议处置**：交用户一次逐条确认（6 条，每条给推荐）；未答前在 spec 未证表写 `accepted_risk＋owner 主会话＋恢复条件＝用户逐条答复`；把 `decision-log:85` 的引用改成「执行者判断」或补原件。

### G-08 高｜G1 交付的四类 R/E/P/J 与 spec 的三类 R/E/J 冲突，AC 静默通过

- **跨包**：P1/G1（已交付）↔ spec `FR-PRUNE-002`／`AC-PRUNE-003`。
- **实事**：`skills/skill-prune/SKILL.md:18,29` 与 `references/inventory.md` 表头是 **R/E/P/J 四类**（P-core 留正文、P-ref 移链接），合同测试断言表头恰为 `["文件","字节","声明","R/E/P/J","处置与证据"]`；spec `FR-PRUNE-002` 写「三类各一句定义：R/E/J」，盘点表列头写 `R/E/J`。AC-PRUNE-003 只判「列数 5 与 8」→ **列数相同，四类/三类都过**。
- **后果**：一个「判据与交付不同版」的包被判绿；G1 的 18 条 AC「全 pass」里含这一条。
- **建议处置**：按 G-07 的 6.5 定案后二选一——改 `FR-PRUNE-002` 为四类并补 P 的定义（推荐，与已交付一致），或回退 P 类并重跑合同测试；同时给 `AC-PRUNE-003` 加一句「列头字面量由 FR-PRUNE-002 定，不由列数判」。

### G-09 高｜证据根不在材料根，6 张卡的 evidence_path 打不开，P40 的 6 条里 5 条是裸目录

- **跨包**：P21、P23、P27、P28、P36、P40（`evidence_path does not exist`，11 条）；P40 的 6 条里 5 条是 `30-receipts/`、`anchors/`、`tests/`、`readback/`、`defects/` 这类**裸相对目录**（无根、无文件名），第 6 条是 `converge/P20/acceptance/`。
- **实事**：真实证据在任务根（I-1），`run-checks` 只搜材料根 → 判不存在；P27 用 `quality/evidence/converge/P7/readiness/`（包 7）与 `build-code/P27/acceptance/`（Phase 27）并列，读者无法从字符串判断该去哪个根。
- **后果**：终末验收会拿不到原件；裸目录写法在任何根下都不可核。
- **建议处置**：每卡「路径根」抄 P21 卡首行的写法（材料根／任务根各一行）；P40 五条裸目录改成「任务根相对 + 具名文件」；P27 两条路径各加根前缀。

### G-10 中｜P16 第一份同源审查原件已丢失（不可恢复，已披露）

- **实事**：两个同源实例被指到同一路径，第二份覆盖第一份（`298 行／40,107 B／57b10c32…` 已不存在）；作者留了 overwrite-note，F1–F9 逐条转写进 disposition，关键读数已独立重跑。
- **判定**：**接受为 known loss**，不算隐瞒；但它破了「报告不可变／保留原件」的底线，交付说明必须写明。恢复条件：无（原件不可恢复）。
- **建议处置**：不改流程正文，只在交付说明与 spec 未证表各记一行；后续派发 brief 写死不同输出路径。

### G-11 中｜规格级（整份 spec）同源/异源审查原件在 `quality/reviews` 不可机读

- **实事**：`run-checks` 报 2 条 `review.missing-original`（class=same_source、cross_source，unit=`decision-maker|spec-maker`）。该目录实际有 122 份 review 文件（含 P19 引用的 078/087），但没有任何一份命中检查器的命名规则（`same-source|同源` / `heterologous|cross-source|异源|document-provider` ＋ `spec-maker`）。
- **后果**：20 包各自有审查，但**针对整份 spec 的审查在机器面不存在**；本次全局审是唯一一份，且它是「全局方案细节审」不是规格同源/异源审。
- **建议处置**：要么补一份规格级异源审并按要求命名，要么把 20 包审查汇成一份带索引的规格级审查件；至少让检查器能读到。

### G-12 中｜spec「20 包未证与未决」表只 5 行，漏 7 项

- **已有 5 行**：R09 42 条实答、P31 E04 宿主回放、P34 宿主检查点、P30 跨档对照与身份、P40 token 与成品分数——都有 owner 与恢复条件 ✓。
- **漏的 7 项**：① 517 条机器红（owner＝卡作者/主会话）；② P1 的 18 条验收形状红（owner＝主会话，consistency-fix §7 已记）；③ `AC-14a/14b/15a/15b` 不可解析（owner＝读卡规则维护者，consistency-fix §5 已记）；④ P16 丢原件（G-10）；⑤ 6 项用户待拍板（G-07）；⑥ P40「实际加载 token 与成品分数」已列但未写影响面；⑦ R32 在追踪表无行（G-14）。
- **处置**：把这 7 项补进同一张表，统一「状态／影响／owner／恢复条件」四列。

### G-13 中｜编号形式不一致，4 条 AC 机器读不出

- **跨包**：P24、P31、G1。
- **实事**：P24 六条 AC 是 `AC-12／AC-13／AC-14a／AC-14b／AC-15a／AC-15b`（spec 编号对照表明写「沿用卡内验收名」），其中 4 条带小写后缀，校验器正则不认 → `ac_status` 里 `total_declared=120`（124−4）、`P24/T003 Source / FR / AC` 1 条红；P31 卡内仍 **78 处** `AC-31a／AC-31b`，spec 已「归并为七条」，卡只在来源行附「spec 编号：AC-P31-001」；G1 的 AC 顺序是 017→018→015→016。
- **后果**：P24 的 6 条 AC 无法与任务卡机器绑定；P31 的 78 处要靠人读映射。
- **建议处置**（任一）：P24 改 `AC-P24-001…006`（改 spec＋卡＋任务卡三处，一次到位，推荐）；或让读卡正则支持小写后缀。P31 卡内 78 处批量替换为 `AC-P31-00x`。G1 的 AC 顺序调回 015→016→017→018。

### G-14 中｜42 条覆盖齐，但分母口径与追踪表有 3 处缺陷

- **跨包**：P32、P33、P1、P40。
- **实事**：① **R-32 在 spec 追踪表无行**——P32 行写 `PRD-I1…I5`，而卡写「覆盖需求 R32（I1–I5）」，R-32 只在卡里落地；② **R-33/R-34/R-35 双落点**：P1（实现＋18 AC）与 P33（复跑＋ORACLE-PRUNE-SIZE 同一 oracle）各占一行，不说明「交付／复验」会被读成重复干活；③ **两个来源族不在 42 内**：`PRD-I1…I5`（P32）、`PRD-P20-1…4`（P40）在 `consolidated-42.md` 里检索不到（42＝R01–R36＋N1–N6 已核）。
- **处置**：追踪表补 `R-32 → P32` 一行；给 R33–R35 两行各加「（实现）／（复验）」；表下加一句「I*／P20-* 是拆包侧的二级来源，不增分母」。

### G-15 低｜decision-log 三处过期

- **实事**：§1「当前状态：…**拆包未开始**」；「里程碑：**收窄为 G1**，其余 33 条需求保留在交接包」；§6「Phase 卡：`phases/G1-skill-prune.md`」——该文件不存在（实际 `phases/P1-skill-prune.md`，index 也这么写）。
- **后果**：决策日志是本任务进度权威之一，读者会以为 20 包没开工。**处置**：改这三处；G1 卡名改 `P1-skill-prune.md`。

### G-16 低｜P40 的输入指针指向第四个根（主检出 `tasks/`）

- **实事**：P40 卡引 `tasks/skill-prune-20261213/quality/evidence/requirements/global-skill-plan.md`；该文件只在**主检出** `/Users/Hugh/Hugh/Project/workflowhub/tasks/…` 存在，任务工作树无 `tasks/`；`consolidated-42.md` 已记「查错根」这件事。
- **处置**：改写成「材料根／任务根／主检出」三行根的写法，或复制一份到任务根。

---

## ③ 覆盖与冲突矩阵摘要

### 3.1 42 条覆盖：**齐（42/42）**，无遗漏

| 需求组 | 落点包 | 判定 |
| --- | --- | --- |
| R01–R05（调研三样、真跑、独立人、unknown owner、坏样本） | P21 | 齐，5 条 AC |
| R06–R09（谁/何时/做什么、量什么、单正本、四行确认） | P22 | 齐；R09 实答 0 条＝未证（有 owner） |
| R10–R11（程序拦、三类越权真拒） | P23 | 齐 |
| R12–R15（第 2–5 步真门） | P24 | 齐，6＋1 条 AC，编号缺陷见 G-13 |
| R16–R19（第 6–9 步） | P25 | 齐 |
| R20–R22（两入口同一判定、confirm 核件、删旧门） | P26 | 齐；与 P24 的归属已写清（P24 造门／P26 收口删旧） |
| R23-a…e（摘门回归网四文件、20 问、回放、风险） | P27 | 齐 |
| R24–R25（F1–F3、F4–F10） | P28 | 齐 |
| R26–R28（需求发现闸、逐条确认、四种假动作） | P29 | 齐 |
| R29–R30（意图门移位、solution-research 质量） | P30 | 齐 |
| R31（P0 七件、红基线） | P31 | 齐；E04 未证（有 owner） |
| **R32（P1 五件：旧改机检、五路径、AC-DOC-003、白名单、T002 状态）** | **P32** | **落在卡里，spec 追踪表缺行（G-14）** |
| R33–R35（skill-prune） | P1（实现）＋P33（复验） | 齐，但双落点需标注（G-14）；三类/四类冲突（G-08） |
| R36（宿主执行前检查点） | P34 | 齐；三项 uncovered（有 owner） |
| N1（碰模块先判） | P35 | 齐 |
| N2（诊断三问） | P36 | 齐 |
| N3、N4（整链、改对） | P37 | 齐 |
| N5（第 5/7 步正控根与隐式合同） | P38 | 齐 |
| N6（同一提示不重复弹） | P39 | 齐 |

**重复做同一件事**：只有 1 处「同源双写」需要标注，无真重复——R33–R35 由 P1 交付、P33 复跑（P33 的 gate 复用 `ORACLE-PRUNE-SIZE`），这是「交付＋复验」不是两次实现。P24↔P26 的保存门、P29↔P30 的两个门、P36↔P37 的 acceptance.md 都已按「造门／收口」「需求门／方案门」「正本／第二第三写者」拆开，逐包已审不赘。

### 3.2 写集冲突矩阵（只看被 ≥2 包写的热文件）

| 热文件 | 写主 | 串行是否写清 | 判定 |
| --- | --- | --- | --- |
| `tools/cli/check-stage-steps.mjs` | P24、P29、P30、P32、P38（＋index 误记 P39） | P24 漏 P32/P38；P38 无声明；P32 单向自认后写 | **不闭合**（G-03、G-06） |
| `tools/cli/stage-runtime.mjs` | P24、P25、P26、P30 | P24 列 P25/P26；P26 声明后写；P30 靠依赖 P24/P25/P26 | 基本闭合（P24 清单漏 P30） |
| `workflows/make-decision/flows/planning/SKILL.md` | P21、P24、P25、P26、P32、P36 | P21 列 P4/P5/P16/P20；P24 列 P20；P36 列 P2/P4/P5/P20 | 部分（P32 不在任何人的清单里） |
| `flows/planning/steps.json` | P21、P24、P25、P32 | P24/P25 有表；P26 明写不写；P36 声明不改字节 | 部分 |
| `specs/acceptance/acceptance.md` | P28、P36、P37 | P37 一处写清「三写者按 Phase 号定序，后写者重读」 | **闭合** |
| `docs/architecture/move-map.json` | P23、P24、P29、P30、P32、P37 | 只有 P23/P29/P32 有；P24/P30/P37 无 | **不闭合**（G-06） |
| `skills/task-breakdown/SKILL.md` | P22、P29（P31 受控临时写） | P29 明写在 P22 后；P31 写临时窗口与 sha 复原 | **闭合** |
| `runtime/interface/human-confirm.mjs` | P24、P25 | P24 列 P25/P26（P26 并不写它，多列一处） | 基本闭合 |
| `skills/decision-maker/scripts/dispatch.mjs` | P24、P25 | P24 写「T002 与 P5/T15 串行」 | **闭合** |

### 3.3 spec ↔ 卡一致（抽查，不重复逐包）

| 项 | 结论 |
| --- | --- |
| AC 条数（spec vs 卡验收节） | 20 包**逐包相等**：5/5/3/7/6/6/7/4/7/6/7/7/4/5/4/5/4/4/4/6，合计 106；卡内验收节 106 行，`check-phase-acceptance` 全绿 |
| FR 条数（spec vs 卡） | 基本一致；P36/P38 有「兼容锚」（各多 5 条 FR-N 别名，等价指针，不增判据），需在追踪表旁说明 |
| AC 编号 | P24 六条与 spec 同形但不合正则（G-13）；P31 卡 78 处旧号（G-13）；其余一致 |
| 验收面唯一 | spec 声明「Appendix A（续）是唯一验收面，上文只留指针」✓；但 19 张卡的全局规格行反向指 converge／说未并入（G-05） |
| 证据根 | spec 写 `build-code/P<包号>`（Phase 号），卡同时用 converge/P<包号>（包号），两套（G-01/G-09） |

---

## ④ 未证／未决清单（全局）

| # | 项 | 状态 | 影响 | owner 与恢复条件 |
| --- | --- | --- | --- | --- |
| U-1 | R09：42 条逐条实答 | 未证（0 条实答） | P22 只证形状，不证用户答过 | 主会话；恢复＝42 条正式投影固定字节并逐条收答（spec 已有，补进未证表） |
| U-2 | P31 E04 规划级宿主真实回放 | unavailable | R31 本任务不能关闭 | 主会话／下一次真实规划级任务；恢复＝带 session id、认可时间、首个包作者启动时间、`phase_progress` 回执 |
| U-3 | P34 宿主执行前检查点 | uncovered／blocked | 三项不能声称接入 | 宿主维护者；恢复＝宿主协议提供可拦点与生产 caller |
| U-4 | P30 四档同一业务题、读者身份真实性 | 未覆盖 | 机器只证形状与字节绑定 | P30 执行者；恢复＝跨档对照与身份原件 |
| U-5 | P40 实际加载 token 与成品分数 | 未证 | 只证四件读数，不证效果 | P40 判者；恢复＝独立评分原件 |
| **U-6** | **517 条机器红**（readiness 115／RED 104／GREEN oracle 100／使用场景 62／Files 48／gate_cmd 37／dependency 21／consumer 18／evidence_path 11／Source-FR-AC 1／ac_status 1） | 已实测（本审查复跑） | 交付面不可机读通过 | 卡作者＋主会话；恢复＝逐类修到 0 或按类具名豁免（每类要 owner） |
| **U-7** | **P1 的 18 条验收形状红** | 实测 18 failed | G1 是已交付包，形状却全红 | 主会话；恢复＝按六件套补标签（consistency-fix §7 已记「不改 G1 18 条 AC」是当时的约束，收口前要改口） |
| **U-8** | **AC-14a/b、AC-15a/b 不可解析** | 实测（`ac_status.unparsed` 无这 4 条） | P24 六条 AC 无法机读绑定 | 读卡规则维护者；恢复＝正则支持小写后缀，或 P24 改 `AC-P24-00x` |
| **U-9** | **P16 第一份同源原件** | 丢失，不可恢复 | 同源义务由第二份＋处置表承担 | 已尽披露义务；恢复＝无（记 known loss） |
| **U-10** | **6 项用户待拍板（6.1–6.6）** | 未答；3 项已按默认执行（第 8 步纳入、12 条标题不改、大文本纳入） | 属「未答当同意」 | 用户；恢复＝逐条答复；未答前记 `accepted_risk` |
| **U-11** | **G1 三类 vs 四类** | 未定案（G-08） | 判据与交付不同版却判绿 | 用户（6.5）＋主会话；恢复＝改 FR 或回退 P 类 |
| **U-12** | **R-32 追踪缺行** | 事实（G-14） | 42 条矩阵靠人读补 | 主会话；恢复＝追踪表补一行 |
| U-13 | 规格级同源/异源审查 | 机器面缺失（G-11） | 整份 spec 无规格级审查原件 | 主会话；恢复＝补一份异源审或汇成索引件 |

> 与 spec 原表的关系：U-1…U-5 是 spec 已有的 5 行（原样保留）；U-6…U-13 是本审查新增，建议并入同一张表。

---

## ⑤ 只此一次审查的声明

1. 本审查按 lead 的约束**只执行一次，不派第二次全局审查**；因此本文件的问题清单是**完整清单**，不再有「下一轮再说」的余项。上表 16 条即全部，若处置后仍需复核，应由 build-code 终末的独立测试与审查承接，不再开全局审查轮。
2. 本审查**只读**：未改 spec、20 张卡、P1 卡、index、decision-log、任何产品代码、任何 converge 证据；唯一写入是本文件。
3. 本审查**不重复逐包细节**：20 包的方案、取舍、review/disposition、chat-card 已在各包证据里逐包审过；本文件只判「跨包的覆盖、冲突、依赖、指针、未证」。
4. 判据来源：`run-checks --material-root … --stage=make-decision`、`check-phase-acceptance --phase=<卡>`、`consolidated-42.md`、spec 的「20 包编号对照／未证与未决／Appendix A（续）」、各卡「机器字段」节。**形状合规 ≠ 功能通过**：21 卡验收节全绿只说明六件套标签齐，不代表任何一条门真跑过。
5. 结论只在上述读数下成立；若材料在 2026-12-13 19:05 之后被改动（尤其 spec、index、P39/P40 卡），本清单需按改动面重核，而不是重开一次全局审。

---

## 附录：复跑命令与读数（原件可复现）

```bash
cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212
# 1) 材料门：errors=517；缺件结论 2（review.missing-original same/cross）；
#    证据路径 0 已生成／14 planned／11 缺失／1 验证不了；ac_status total_declared=120
node tools/cli/run-checks.mjs \
  --material-root "$PWD/specs/clean-architecture-planning-verify-20261212" \
  --stage=make-decision

# 2) 验收节形状：P21–P40 全 0 failed；P1 18 rows / 18 failed
for f in specs/clean-architecture-planning-verify-20261212/phases/P*.md; do
  node tools/cli/check-phase-acceptance.mjs --phase="$f" | tail -1
done
```

关键读数（本审查实跑，2026-12-13 18:52–18:56）：

- `errors=517`；分类：readiness row 112（＋表头 3）、RED target failure 104、GREEN oracle 100、使用场景 62、Files/symbols 48、gate_cmd 37、dependency 21、consumer differs 18、evidence_path 11、Source/FR/AC 1、ac_status 1。
- 依赖错逐条：`P24/T001 P2`、`P24/T001 T07`、`P28/T001 P5`、`P31/T001 P9`、`P31/T001 P10`、`P31/T003 P9`、`P37/T002 T003`，外加 14 张卡的 `dependency must match the index`。
- 验收形状：P1 `18 rows; 18 failed`；P21–P40 均 `0 failed`（行数 5/5/3/7/6/6/7/4/7/6/7/7/4/5/4/5/4/4/4/6，合计 106）。
- 证据根：`converge/P1…P20` 齐（每包 `03-converge.md` 或 `P<n>-converge.md`、`review*`、`readiness`、`chat-card`）；`requirements/consolidated-42.md` 齐；`quality/reviews` 122 份但无一份命中审查原件命名规则。
