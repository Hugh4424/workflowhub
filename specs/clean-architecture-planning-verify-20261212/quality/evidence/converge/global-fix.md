# 全局方案修整记录（按 global-solution-review 的 16 条收口）

- 执行者：`global-fix`（lead 派发，收口修整子代理）
- 时间：2026-12-13 19:05–19:30（Asia/Shanghai）
- 输入：`quality/evidence/converge/global-solution-review.md`（G-01…G-16）＋ `spec.md` ＋ `phases/P1`、`phases/P21…P40` ＋ `phases/index.md`
- 边界：**不改 20 包的设计内容、不改产品代码、不改任务事实**；写集＝材料根的 `spec.md`、`phases/index.md`、`phases/P1-skill-prune.md`、`phases/P21…P40`（21 张卡）与本文件
- 材料根：`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/`
- 任务根：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`

## ① 结论与状态

| 项 | 修没修 | 读数证据 |
| --- | --- | --- |
| **G-03 阻断**（index P39 写入集） | **已修** | `phases/index.md` 的 P39 行写入集＝`tools/cli/run-checks.mjs`、`tests/contract/run-checks-output.test.mjs`，去掉 checker／stage-runtime |
| **G-01 阻断**（包号↔Phase 号双轨） | **已修** | spec L16 加「设计包 n = Phase P(n+20)，n=1…20」唯一口径行；`phases/index.md` 顶行加同一行映射；19 张卡（P22–P40）新增「路径根」行并带同一映射；P29:4／P29:206／P23:108／P23:163／P21:116／P24:61／P25:111 的混用句改写成「设计包 n（Phase P(n+20)）」 |
| **G-02 阻断**（依赖／消费者两列） | **已修** | index 两列改为 Phase 号并与卡内机器字段逐字相等；`run-checks` 的 dependency 21 条、consumer 18 条**全部归零** |
| **G-04 阻断**（spec 自身范围与读数） | **已修** | L8/L14 改「G1 ＋ P21–P40 二十包」；`725 errors` 改成指向 `quality/evidence/spec/spec-check.txt` 的指针＋按类归因（不再写死过期数字） |
| **G-05 高**（19 张卡宣称 spec 未并入／无 FR-AC） | **已修** | 20 张卡的「全局规格」全部改成「已并入：`### Pxx …` 节的 `FR-…` 与 Appendix A（续）的 `AC-…`」；P40 删「不占 42 条分母、无 FR/AC」与「本包无 AC 编号」，改绑 `AC-P40-001…006`；P27 的「AC 编号待回填」、8 张卡的「编号待并入后确认」、P39 的「当前只有 G1 增量」、P21 的「P1 增量未并入前」、P32 的「index 当前 10 行」、P1 卡的「并入前暂指 G1-spec-delta」一并改掉 |
| **G-06 高**（热文件写序表） | **已修** | `phases/index.md` 新增唯一总表「热文件 → 写序」11 行（checker P24→P29→P30→P32→P38；stage-runtime P24→P25→P26→P30；move-map P1→P23→P24→P29→P30→P32→P37；planning/SKILL.md P21→P24→P25→P26→P32→P36；steps.json；acceptance.md；task-breakdown/SKILL.md；dispatch.mjs；human-confirm.mjs；skill-prune/；run-checks.mjs 只 P39）；21 张卡的写序句改成引用总表，不再各自列一份跨包清单（P25／P32 卡内保留自用的落盘表，口径与总表一致） |
| **G-08 高**（三类 vs 四类） | **已修** | `FR-PRUNE-002` 改为 5 列表头 `R/E/P/J` ＋四类定义（P 分 P-core／P-ref）；`AC-PRUNE-003` 标题与通过判据加「四类都在」，新增 `four-classes.md` 证据位；spec 的 `R/E/J` 字面量（需求解释段、代码锚点、AC 通过行）同步 |
| **G-09 高**（证据根不在材料根／裸目录） | **已修**（可见面） | 19 张卡补「路径根」行（工作树／任务根各一行＋映射）；P21、P23、P28 的裸路径与 P27、P36 的目录路径改成 `planned:` 具名文件（任务根相对）；P40 的 5 个裸目录收进 `planned:` 父目录并点名 owner＝`p40-judge`。`run-checks` 的证据读数从「14 planned／11 缺失／1 验证不了」变为 **20 planned／0 缺失／1 验证不了** |

**机器读数（同一命令、同一材料根）**

```bash
cd /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212
node tools/cli/run-checks.mjs --material-root "$PWD/specs/clean-architecture-planning-verify-20261212" --stage=make-decision
```

| 读数 | 修前（审查基线 18:52） | 修后（19:21／19:29 复跑） |
| --- | --- | --- |
| `errors=` | **517** | **467** |
| dependency（跨包依赖） | 21 | **0** |
| consumer differs | 18 | **0** |
| evidence_path missing | 11 | **0**（20 份 planned、1 份 unverified） |
| 缺件结论 | 2（review.missing-original） | 2（未变，G-11 未修） |
| 退出码 | 1 | 1 |

余下 467 条全是卡内机器字段，**不在本轮写集**（见 §④）。按类：readiness 行 112、RED target 104、使用场景 62、Files/symbols 48、gate_cmd＋oracle 13、Source/FR/AC 1、ac_status 1。

**验收节形状（`check-phase-acceptance --phase=…`，P21–P40）**：20 张全 `0 failed`，行数 5/5/3/7/6/6/7/4/7/6/7/7/4/5/4/5/4/4/4/6，合计 106——与审查 §3.3 一致，修整未动验收行。

## ② 已做与未做

### 已做（逐条对应审查建议）

- **G-03**：index P39 写入集改成卡与 spec `FR-P39-004` 的写集（2 个文件），消费者同步为该卡的「主会话（并入 spec 与索引）、P32（数据层）、后续改输出面的作者与审查者」。
- **G-02**：21 行的「依赖」「消费者」两列按 Phase 号重写，并把 20 张卡里对应的机器字段改成同一套 Phase 号（包号只留在「包 n（Phase P(n+20)）」的说明括号里）。改后依赖闭合：P24←P22、P25←P24、P26←P24,P25、P27←P24,P25,P26、P28←P21,P24,P25,P27、P29←P22,P24、P30←P24,P25,P26,P29、P38←P24,P25、P40←P33；其余 `none`。
- **G-01**：三处加映射（spec、index、19 张卡的路径根行）；混用句按 P32 的写法统一（「设计包 n（Phase P(n+20)）」或「包 n」），指名修的是 P29 的「设计包 P4/P9/P10/P18/P19/P24」与 P23 的「与 P15、P1、P24 并发写」两处；任务卡里的 `P2/T07`、`P9/P10`、`P5` 等裸包号也改成 Phase 号或「包 n」。
- **G-04**：开头范围改 20 包（并写明是 21 张卡：P1 ＋ P21–P40）；「725 errors」改成「读数只认 `spec-check.txt` 当前字节」＋按类归因（readiness／RED／GREEN／使用场景／Files／gate_cmd）。
- **G-05**：20 张卡「全局规格」全部指向 spec 本体与具体 FR/AC；P40 的两句矛盾（不占 42 条分母、无 FR/AC、本包无 AC 编号）删掉并改绑 AC。
- **G-06**：index 一张总表 11 行；卡内「共享文件与前后写者」「主要风险」「与相邻 Phase 的边界」「合并责任」四处改为引用总表。
- **G-09**：路径根行 19 张；证据路径按「任务根相对 + 具名文件 + planned」重写 6 张（P21、P23、P27、P28、P36、P40）；P27 的两套路（包 7 的 `converge/P7/readiness/` 与 Phase 27 的 `build-code/P27/acceptance/`）各加根前缀。
- **G-08**：`FR-PRUNE-002` 四类＋P 的两分；`AC-PRUNE-003` 判据加「四类都在（表头字面量由 FR-PRUNE-002 定，不由列数判）」并补反例（列数 5 但表头 `R/E/J` 仍须红）。

### 未做（按指令不修，或不在写集）

- **G-07（6 项用户拍板）**：未代答。已在 spec「20 包未证与未决」表新增一行：状态 `accepted_risk／pending`，影响写明「3 项已按默认执行、6.1 的『先做 G 试点』在 raw-requirements 找不到原句」，owner＝用户（逐条答）＋主会话（收答后改表），恢复条件＝用户逐条答复；未答前不得写成用户确认。
- **467 条机器字段红**：不在本轮写集。spec 未证表新增一行，写明当前读数 467（审查基线 517）、owner＝各 Phase 卡作者＋主会话分发、承接＝build-code 终末的独立测试与审查、恢复条件＝逐类修到 0 或按类具名豁免。
- **G-10／G-11**（P16 丢原件、规格级审查原件机器不可读）：未改流程，只在 spec 未证表各记一行 owner 与恢复条件（G-11 的 2 条 `review.missing-original` 仍在缺件结论里，未掩盖）。
- **G-12／G-13／G-14／G-15／G-16**：本轮未动（未在派发写集）；G-12 的 7 项已有 4 项由本轮带进未证表，其余仍在原卡。

## ③ 产物与原件引用

改动的文件（全部在材料根内，21 张卡 ＋ spec ＋ index ＋ 本文件）：

| 文件 | 改了什么 |
| --- | --- |
| `spec.md` | L8/L14 范围；L16 编号映射行；L334 读数改指针；`FR-PRUNE-002`／`AC-PRUNE-003`（四类）；代码锚点表头；未证表 ＋4 行（6 项待拍板、467 条机器红、P16 丢件、规格级审查） |
| `phases/index.md` | 顶行编号映射；P1、P21–P40 的「依赖／消费者」两列按 Phase 号重写；P39 写入集改正；新增「热文件 → 写序」总表与读法 |
| `phases/P1-skill-prune.md` | 全局规格改指 spec 的 Appendix A 增量（不再指 G1-spec-delta） |
| `phases/P21…P40`（20 张） | 路径根行（含映射）；全局规格指已并入的节；依赖／消费者改 Phase 号；写序引用总表；evidence_path 改 planned 具名文件；混用句改写；P27/P30/P33/P34/P35/P36/P37/P38/P39 的「编号待并入」改「以 20 包编号对照为准」；P40 删两句矛盾并改绑 AC |

原件位置：

- 修前快照（本轮入口）：`/tmp/phases-backup-1797160585/`（21 张卡的修前字节，仅作回滚用，不在材料根）
- 审查原件：`quality/evidence/converge/global-solution-review.md`
- 复跑输出：本文件的读数即 2026-12-13 19:21／19:29 两次 `run-checks` 的 tail（`errors=467`、`20 planned／0 缺失／1 验证不了`）

## ④ 失败与限制

1. **机器门未归零**：`errors=467`，退出码仍 1。余红全在卡内机器字段（readiness 行、RED/GREEN、使用场景、Files、gate_cmd、Source/FR/AC、ac_status），属各卡作者的写集；本轮只保证「跨包一致性」这一层归零。**不得把 467 读成通过**。
2. **`planned:` 是具名缺口，不是证据**：20 份 evidence_path 全部未生成（build-code 还没跑），checker 只把它们记为 facts 里的 planned，不计错也不计通过。
3. **P36 的 1 份 unverified**：绝对路径改任务根相对后仍需「本次锚」（facts sha256 或声明 sha256）才能转 verified；本轮没有运行事实，故保持 unverified。
4. **审查 §5 的失效条件**：本文件只在 2026-12-13 19:29 的字节上成立；此后 spec／index／P39／P40 再被改动需按改动面重核，不重开全局审。
5. **两处判断（非用户答复）**：`FR-PRUNE-002` 取四类、`AC-PRUNE-003` 加「四类都在」按 lead 转述的「用户已接受四类」执行；若用户实际未答，这两处应按 `accepted_risk` 记，而不是当成用户确认。

## ⑤ 下一消费者动作

- **build-code 派发前**：按 `phases/index.md`「热文件 → 写序」表定开工序（checker P24→P29→P30→P32→P38；stage-runtime P24→P25→P26→P30；move-map P1→P23→P24→P29→P30→P32→P37），后写者开工前重读前写者字节。
- **交付说明**：必须写明「材料门 467 条机器字段红＋2 条缺件结论（G-11）＋P16 原件 known loss（G-10）」，不得只报「20 包全绿形状」。
- **主会话**：G-07 的 6 项逐条问用户一次（未答前记 `accepted_risk`）；`decision-log.md` 的 §1／§6／§15 过期三处仍待改（G-15，未在本轮写集）。
- **终末独立测试**：接管 467 条的分级归零，或按类具名豁免并给 owner。
