# 收口一致性修整：5 张卡的形状失败与 125 条 AC 覆盖差

Owner：`consistency-fix` 子代理（lead 派发）；只改 Phase 卡与 spec 的编号/声明，不改产品代码、不改 20 包设计内容。
材料根：`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/`。

## 1. 结论

| 目标 | 修前 | 修后 |
| --- | --- | --- |
| `check-phase-acceptance` 的 5 张卡（P25／P26／P27／P32／P39） | 26 行 failed（6／6／5／7／2） | **0 failed**（6／6／7／7／4 行全合规） |
| `run-checks --material-root … --stage=make-decision` 的 errors | **725** | **517** |
| 其中 `AC/FR has no executable Phase task coverage` | **125**（67 FR ＋ 58 AC） | **0** |
| 其中 `Source / FR / AC must bind original source, FR, and AC` | 89 | 1（见 §5） |

本轮共清掉 208 条：125 条覆盖差 ＋ 83 条来源绑定错（6 条来自 P22／P28 标签改对，77 条来自来源编号从 `R12` 归一为 `R-12` 等）。修后与修前逐行比对，**没有新增任何 error 或 error 类别**。

其余 517 条仍红，全部是卡自身的机器字段错误（`使用场景`、`RED target failure`、`expected_exit`、`GREEN oracle`、`Files / symbols`、`gate_cmd`、`consumer`/`dependency` 与索引不一致、就绪表行），不在本任务范围；逐类数量见 §5。

## 2. 选了哪个方案，为什么

**选 A：改 Phase 任务卡的「来源 / FR / AC」，把 spec 的编号补进卡；spec 一个字未改。**

理由：
- B（把 spec 改成卡内现有编号）清不掉 125 条：P22／P28 卡内没有任何 FR/AC 号，P40 卡明确写「本包无 AC 编号」，P25／P26／P27 卡写「AC 编号待主会话并入 spec 后回填」；要把 B 走通，必须先给这些卡造号，等于先做 A 再改 spec，且会动 G1 之外的 20 包验收面，违反「不改 20 包设计内容」。
- A 只动声明字段：卡内已绑定的机器字段（`gate_cmd`、`GREEN oracle`、`证据`、`写入集`）原样保留；spec 的 Appendix A 与追踪表是唯一验收面，不动它就不会改判据语义。
- 编号归属按 spec 的「20 包编号对照」与 Appendix A 每条 AC 的「关联 FR」反推：AC 落到它在卡里对应的那条「验收 N」所在任务；Phase 级验收（回归、陌生人回读、交付存在性）落到该 Phase 最后一张任务卡，并在下面逐条写明。

## 3. 5 张卡各改了什么（语义未变）

共同点：这 5 张卡的「验收 N」原来是旧六件套之外的写法（`通过条件／失败条件／反例／证据／谁判`），缺 `怎么验`、`测试数据从哪来`、`怎样算通过`、`证据是哪一份`、`什么条件停手` 的标签。改动只做标签归位与指针补全，原句逐字保留。

### P25（`phases/P25-planning-step-gates.md`，6 条验收）

- 每条验收把 `通过条件`→`怎样算通过`、`失败条件`→`什么条件停手`、`证据`→`证据是哪一份`、`谁判`→`谁判`（加粗标签），原句逐字保留。
- 每条补 `怎么验` 与 `测试数据从哪来`：指向本节「反例」的坏例与 `quality/evidence/build-code/P25/acceptance/AC-P25-00N/`。
- `证据是哪一份` 追加可读目录指针（原 `acceptance/V1-binding/xxx.output` 这种文件形状不是合法证据形状）；原文文件名作为裸名保留。
- `谁判` 从「独立测试」改为具名独立测试者 `p25-acN-judge`（未参与实现的独立测试者），否则只写「独立测试」不算可核判者。

### P26（`phases/P26-planning-save-and-confirm.md`，6 条验收）

同上；验收 3 的两条 `通过条件（保存侧／确认侧）` 合并到一条 `怎样算通过`，两侧原文都保留。判者改 `p26-acN-judge`。

### P27（`phases/P27-gate-removal-net.md`，7 条验收）

- 验收 1：`证据是哪一份` 的 `readiness/four-files-base.output` 等文件形状改为目录 `quality/evidence/converge/P7/readiness/` ＋裸文件名。
- 验收 2：`怎样算通过` 原来只有说明性 token `why`，补 `quality/evidence/converge/P7/readiness/text-negative.output` 读数指针。
- 验收 3：`怎么验` 里 `node tests/support/gate-removal.mjs --row=<id> --json` 指向尚不存在的脚本（T001 新建），改为 `planned:tests/support/gate-removal.mjs`（owner `p27-net-author`）。
- 验收 5：`怎样算通过` 补 `quality/evidence/converge/P7/acceptance/AC-P27-005/` 读数指针；`证据` 改目录指针。
- 验收 6：`证据` 改目录 `quality/evidence/converge/P7/readiness/`（`removal-assertion-mutation.output`，T002 产出）。

### P32（`phases/P32-five-deferred-products.md`，7 条验收）

同上标签归位＋补 `怎么验`／`测试数据从哪来`（读数落 `quality/evidence/build-code/P32/acceptance/AC-P32-00N/`）；判者改 `p32-acN-judge`（验收 4／6 原文是「独立读者」，保留）。验收 5 的 `tests/contract/vitest-exclude-drift.test.mjs` 是 T005 计划新建件，改为 `planned:tests/contract/vitest-exclude-drift.test.mjs`（owner `p32-test-author`）。

### P39（`phases/P39-repeated-prompts.md`，4 条验收）

- 验收 1：`证据是哪一份` 的 `…/AC-P39-001/readback.md` 文件形状改为目录 `…/AC-P39-001/`＋裸文件名。
- 验收 4：`怎么验` 引用的 `tests/contract/run-checks-output.test.mjs` 尚未落盘，改为 `planned:tests/contract/run-checks-output.test.mjs`（owner `p39-test-author`），命令改为「落盘后 `node planned:…`」。

## 4. AC/FR 编号补进卡：逐包对应

格式：`Tnnn ← FR / AC`；括号里是卡内这条「验收 N」的原有落点。

| Phase | 任务卡与补进的 spec 编号 |
| --- | --- |
| P22 | T001 ← FR-P22-003／AC-P22-003（验收 3）；T002 ← FR-P22-004／AC-P22-004（验收 4）；T003 ← FR-P22-001、002／AC-P22-001、002、005（验收 1、2、5）；T004 ← FR-P22-004／AC-P22-004（验收 4 演示面） |
| P24 | T001 ← FR-P24-001（AC-12）；T002 ← FR-P24-002（AC-13）；T003 ← FR-P24-003（AC-14a/b）；T004 ← FR-P24-004／AC-P24-007（验收 5、6＋Phase 级回归 7） |
| P25 | T001 ← FR-P25-001…004／AC-P25-001…006（测试先行卡，验收 1–6）；T002 ← FR-P25-004／AC-P25-001、002；T003 ← FR-P25-001／AC-P25-003；T004 ← FR-P25-002／AC-P25-004；T005 ← FR-P25-002、003、004／AC-P25-005、006 |
| P26 | T001 ← FR-P26-001…003／AC-P26-001…006；T002 ← FR-P26-001、002／AC-P26-003；T003 ← FR-P26-001／AC-P26-001、002、005；T004 ← FR-P26-001…003／AC-P26-004、006；T005 ← FR-P26-003／AC-P26-004 |
| P27 | T001 ← FR-P27-001、002／AC-P27-001、003；T002 ← FR-P27-001／AC-P27-003、006；T003 ← FR-P27-001／AC-P27-002；T004 ← FR-P27-002／AC-P27-004；T005 ← FR-P27-003…005／AC-P27-005；T006 ← FR-P27-001／AC-P27-007 |
| P28 | T001 ← FR-P28-001／AC-P28-001、002；T002 ← FR-P28-001、002／AC-P28-003、004 |
| P29 | T001 ← FR-P29-001；T002 ← FR-P29-001；T003 ← FR-P29-002；T004 ← FR-P29-001…003／AC-P29-006、007（Phase 级负例与回归） |
| P30 | T001 ← FR-P30-001；T002 ← FR-P30-002、005 关联的四条 FR／AC-P30-005；T003 ← FR-P30-003；T004 ← FR-P30-003、004／AC-P30-006 |
| P31 | T001 ← FR-P31-001、006／AC-P31-001；T002 ← FR-P31-002／AC-P31-002；T003 ← FR-P31-002／AC-P31-003；T004 ← FR-P31-003／AC-P31-004；T005 ← FR-P31-004／AC-P31-005；T006 ← FR-P31-005／AC-P31-006、007 |
| P32 | T001 ← FR-P32-001／AC-P32-001、002；T002 ← FR-P32-001、005／AC-P32-001、002、007；T003 ← FR-P32-002／AC-P32-003、004；T004 ← FR-P32-003／AC-P32-006；T005 ← FR-P32-004／AC-P32-005；T006 ← FR-P32-005／AC-P32-007 |
| P33 | T001 ← FR-P33-001、002；T002 ← FR-P33-003；T003 ← FR-P33-004 |
| P34 | T001–T004 ← FR-P34-001；T004 另补 AC-P34-005（六件交付存在性） |
| P35 | T001 ← FR-P35-001、002、004；T002 ← FR-P35-002；T003 ← FR-P35-003 |
| P36 | T001 ← FR-P36-001；T002 ← FR-P36-002；T003 ← FR-P36-003、004／AC-P36-005 |
| P37 | T001 ← FR-P37-003；T002 ← FR-P37-001、003；T003 ← FR-P37-001…003／AC-P37-004；T004、T005 ← FR-P37-003 |
| P38 | T001 ← FR-P38-001；T002 ← FR-P38-002；T003 ← FR-P38-003、004 |
| P39 | T001 ← FR-P39-001；T002 ← FR-P39-001…004／AC-P39-002、003、004；T003 ← FR-P39-001…004／AC-P39-001…004（卡内 `AC-P39-002/003/004` 斜杠写法改成逐个全写，否则只解析到第一个） |
| P40 | T001 ← FR-P40-001、002／AC-P40-001；T002 ← FR-P40-001、002／AC-P40-002、003、004；T003、T005、T007 ← 同上；T004 ← FR-P40-003／AC-P40-006；T006、T008 ← FR-P40-001、002／AC-P40-004、005；T009 ← FR-P40-001…003／AC-P40-002、003、006；T010 ← FR-P40-001、003／AC-P40-003、006 |

同名同批做的第二件事：来源编号按 spec 的写法归一（spec 追踪表说明「校验器要求来源 ID 带连字符」）：

- `R12→R-12`、`R16–R19→R-16–R-19`、`R23-a→R-23-a`、`R30-1→R-30-1`；
- `N1…N6→PRD-N1…PRD-N6`、`I1…I5→PRD-I1…PRD-I5`、`P20-1…4→PRD-P20-1…4`。

这一项是 77 条来源绑定错误的直接原因，也在「只改编号/声明」范围内；P21、P23 两张本来通过的卡只做了同一处归一，验收面未动。

## 5. 复跑读数与残余归因

命令与读数（原始输出已留存 `run-checks` 的 stdout）：

1. 5 张卡：
   `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`
   - P25：6 rows; 0 failed；P26：6 rows; 0 failed；P27：7 rows; 0 failed；P32：7 rows; 0 failed；P39：4 rows; 0 failed。
   - 同批全跑 21 张：P21–P40 全 0 failed；**P1（G1 的 18 条 AC）仍 18 failed**，原因是同一种旧六件套缺 `怎么验`，按约束「不改 G1 的 18 条 AC」本轮未动。
2. 材料检查：
   `node tools/cli/run-checks.mjs --material-root <材料根> --stage=make-decision`
   - 修前：`errors=725`；修后：`errors=517`。
   - `AC/FR has no executable Phase task coverage`：125 → 0。
   - 逐行 diff：清掉 208 条，新增 **0** 条。
   - 其它结论行未变：`缺件结论合计=2 条`、`证据路径：0 份已生成，14 份 planned，11 份缺失，1 份验证不了`。

剩余 517 条的归因（均为卡自身机器字段，不在本任务写集）：

| 类别 | 条数 |
| --- | --- |
| `使用场景` 缺真实输入指针 | 62 |
| `RED target failure` 未点名断言 | 53 |
| `expected_exit` 未区分 RED 失败与 GREEN 0 | 51 |
| `RED oracle must match GREEN oracle` | 50 |
| `GREEN oracle` 不是可识别 id | 50 |
| `Files / symbols` 未点名符号或 N/A | 44 |
| `gate_cmd` 不可执行 | 24 |
| `consumer differs from Phase index` | 18 |
| `dependency must match the index…` | 14 |
| 需要 gate_cmd＋oracle 的其它项 | 13 |
| 依赖 Phase/Task 先后错误 | 8 |
| `Files / symbols` 未点名路径 | 4 |
| `evidence_path … index.json` 不存在 | 2 |
| 就绪表行（期望列含非整数退出码／判读方式未知／表头） | 114 |
| `Source / FR / AC must bind …` | 1 |

最后 1 条是 P24/T003：卡里写 `AC-14a、AC-14b`，而校验器的 AC 正则（`AC(?:-\d{1,3}|(?:-[A-Z][A-Z0-9]*)+-\d{1,3})`）不认小写后缀，`AC-14` 又被后面的 `a` 打断，所以这两个 id 解析为空。这是校验器正则的限制，不是覆盖差；改 spec 的编号会动验收面，本轮不动，留作已知限制（owner＝读卡规则维护者；恢复条件＝正则支持小写后缀，或 P24 的 AC 编号统一成大写无后缀）。

## 6. 改了哪些文件

材料根内（全部是 Phase 卡；spec、decision-log、index 一字未改）：

- `phases/P21-capability-proof.md`、`phases/P23-gate-enforcement-and-boundary.md`：仅来源编号归一（`R01→R-01` 等），验收面未动。
- `phases/P22-requirement-handoff.md`、`phases/P28-ten-clause-closeout.md`：`来源 / 需求` → `来源 / FR / AC`，补 spec FR/AC。
- `phases/P24-…`、`P25-…`、`P26-…`、`P27-…`、`P29-…`、`P30-…`、`P31-…`、`P32-…`、`P33-…`、`P34-…`、`P35-…`、`P36-…`、`P37-…`、`P38-…`、`P39-…`、`P40-…`：补 spec FR/AC＋来源编号归一；其中 P25／P26／P27／P32／P39 另有验收节形状修整（见 §3）。
- 本文件：`quality/evidence/converge/consistency-fix.md`。

未改：`spec.md`、`phases/index.md`、`decision-log.md`、任何产品代码、任何 20 包设计内容、G1 的 18 条 AC。

## 7. 限制

- 5 张卡的 `怎么验` 是「按本节反例逐条跑真实入口」＋可读读数目录指针，不是逐条命令复述；每条反例的夹具与错误码仍在卡内原文里，指针只保证形状可核，不代表功能已通过（形状合规 ≠ 功能通过）。
- P25／P26／P27／P32／P39 的 `planned:` 测试文件仍未落盘（`tests/contract/p25-planning-step-gates.test.mjs`、`p26-planning-save-gate.test.mjs`、`p32-legacy-choice-machine.test.mjs`、`vitest-exclude-drift.test.mjs`、`run-checks-output.test.mjs`、`tests/support/gate-removal.mjs`），owner 见各卡 `RED/GREEN 门禁命令` 与 §3。
- P35／P36／P37／P39 卡内 `草案 FR-Nx-0y` 与 spec 的三位编号并存：本轮按 Appendix A 每条 AC 的「关联 FR」补 spec 号，未删卡内旧锚；P35 T002 的旧锚 `FR-N1-04` 与它自己那条 AC-P35-002 的关联 FR（FR-P35-002）本就对不上，属修前既有不一致，已按 AC 关联补号，未改卡内旧句。
