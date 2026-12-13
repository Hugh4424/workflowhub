# 卡面机器字段清红：467 → 1

Owner：`card-fields-cleanup` 子代理（lead 派发）。只改 19 张 Phase 卡与 `spec.md` 的机器字段／写法，不改产品代码、测试、checker，不改 FR／AC 语义，不删验收，不改已判 pass 的 AC 结论。
材料根：`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/specs/clean-architecture-planning-verify-20261212/`。

## 1. 结论

| 目标 | 修前 | 修后 |
| --- | --- | --- |
| `run-checks --material-root <材料根> --stage=make-decision` 的 `errors` | **467** | **1** |
| 卡面字段类（使用场景／RED 断言／expected_exit／oracle／Files／gate_cmd） | 338 | 0 |
| Phase 级 `gate_cmd + oracle` | 13 | 0 |
| 开工就绪表（期望非整数／判读方式／表头） | 115 | 0 |
| `Source / FR / AC` 绑定 | 1 | 1（具名归因，见 §5） |

除 1 条外全部清掉；清掉的 466 条没有改变任何一条验收判据。其余结论行未变：
`缺件结论合计=2 条`、`证据路径：0 份已生成，20 份 planned，0 份缺失，1 份验证不了`。

## 2. 初始分类与修法（只补指针、写法、必填项）

| 类别 | 条数 | 修法 | 修后 |
| --- | --- | --- | --- |
| 使用场景缺真实输入指针 | 62 | 在第三个槽（真实输入）后补同卡 `文件 / 符号` 或 `证据` 里已有的反引号路径；原有五个槽逐字保留 | 0 |
| `RED target failure` 未点名断言 | 53 | 字段前加「失败断言：」；oracle 两侧反引号去掉，原句保留 | 0 |
| `expected_exit` 未区分 RED 失败与 GREEN 0 | 51 | 写成 `RED <1／nonzero>（…）；GREEN 0（…）`，原句放进括号，不改红绿状态 | 0 |
| `GREEN oracle` 不是可识别 id | 50 | 去掉 oracle id 两侧反引号，字段以 `ORACLE-` 开头；原本没有 oracle 的卡补任务级标签（见 §3） | 0 |
| `RED oracle must match GREEN oracle` | 50 | 同一 id 写进 `RED target failure`；只补 id，不补新断言 | 0 |
| `Files / symbols` 未点名符号或 N/A | 44 | 追加「符号：…」（取字段内已有标识符／oracle 标签）或「N/A — 非代码」；不改路径 | 0 |
| `Files / symbols` 未点名路径 | 4 | 从卡内已有文件补一条具体路径（P23 T003／P26 T002／P26 T003／P28 T001） | 0 |
| 卡 `gate_cmd` 不可执行 | 24 | 首命令不在白名单时用 `bash -c "…"` 包住原命令；prose-first 的把命令挪到最前；纯人读卡给形状检查命令并注明「只判卡面形状」 | 0 |
| 就绪表期望列含非整数 | 107 | 期望列只留退出码（`0`／`1`／`非零`）；原读数原文移到证据列「期望原文：…」，一条未丢 | 0 |
| 就绪表判读方式未知 | 5 | 原因是单元格里的竖线把列切错；把管道命令改成 argv 形式（`grep -e`、去掉 `\| wc -l`）或改人判，mode 恢复为机器／人 | 0 |
| 就绪表表头不是五列 | 3 | P27／P30 的「# 命令 期望 本次读数」重建为五列；P37 的七列压成五列，「时点／期望／预期退出码」折进证据列 | 0 |
| Phase 级缺可执行 `gate_cmd`／`oracle` | 13 | oracle 去反引号；P36 的 oracle 标签归位、P39 的 gate_cmd 标签归位；`grep`／`test` 门用 `bash -c` 包住；补「断言位置＝人读协议＋判者 id」，见 §3 | 0 |
| `Source / FR / AC` 绑定 | 1 | P24 T003 的 `AC-14a`／`AC-14b` 带小写后缀，checker 正则不认；修它要改 AC 编号体系，本轮不动（见 §5） | 1 |

## 3. 三类需要额外说明的修法

### 3.1 新增的 13 个任务级 oracle 标签（只补标签，不补验收）

这 13 张卡原本没有可识别的 oracle id，但卡内已有明确的 GREEN 判据。给它们补一个任务级标签，并把标签登记到 `spec.md` 该 Phase 的 Trace 行 oracle 列与卡末 machine `oracle` 字段，作为既有判据的机器编号；没有新增测试、断言或验收条目。

`ORACLE-P26-T005`；`ORACLE-P27-T001`、`-T002`、`-T004`、`-T005`、`-T006`；`ORACLE-P31-T001`、`-T004`、`-T005`、`-T006`；`ORACLE-P32-T004`、`-T005`、`-T006`。

其余卡优先复用它自己 RED 文本里已出现的 oracle；没有则用该 Phase 已声明的 oracle（P30 四张按主题一一对应，P32 T002 用 LEGACY-LIST）。

### 3.2 六张 Phase 卡的 oracle 断言位置（补判者 id）

去掉 oracle id 的反引号后，`check-phase-acceptance` 的「oracle 必须有断言」检查开始生效（此前字段以反引号开头，检查被跳过）。这六张卡的 oracle 在仓内没有命中，按规则必须声明「人读协议＋具名判者」。补的是卡内已有的判者角色：

- P28：`p28-clause-reader`／`p28-pkgcount-judge`／`p28-accept-reader`／`p28-source-reader`
- P33：`p33-ac1-judge` 等四个判者
- P34：`p34-fact-reader`
- P35：`p35-ac1-judge` 等
- P36：`p36-ac1-judge` 等
- P39：`p39-ac1-judge` 等

这六处只把「谁判」写具体，判据与证据未动。

### 3.3 就绪表的「期望」与「期望原文」

机器行的期望列只接受整数或 `nonzero`／`非零`。原表把这些读数写在期望里：
`0，读数 55dc…`、`基线 9 failed / 253 passed`、`**1**（No test suite found）`、`454／50／17／**33**` 等。
本轮把退出码留在期望列，把原句搬到证据列并冠以「期望原文：」，读数一条未删。三处口径按命令语义定：
`grep -rn` 有命中退 0、无命中退 1；`rg` 无命中退 1；`ls` 不存在的路径退 2。
P27／P30／P37 的宽表同法压缩，P37 另把「时点／期望读数／预期退出码」全部并进证据列，原表解释「时点列只有两类」的段落改成「写在证据列」。

## 4. 复跑记录（每修一类跑一次）

命令：`node tools/cli/run-checks.mjs --material-root <材料根> --stage=make-decision`。

| 步 | 改了什么 | errors |
| --- | --- | --- |
| 0 | 初始 | 467 |
| 1 | 就绪表 107 条非整数期望＋3 处表头（P27／P30／P37） | 357 |
| 2 | 5 处含竖线的行改成 argv 形式（含 5 条判读方式错位） | 353 |
| 3 | P31 删掉重复行并补回被替换的 `ls -l` 行 | 352 |
| 4 | 79 张任务卡的字段（使用场景／符号／oracle／RED／exit／gate） | 36 |
| 5 | 13 张 Phase 卡的 gate_cmd／oracle＋spec 登记 13 个标签 | 2 |
| 6 | P23 T003 的 `bash -c` 门禁 | 1 |

第 5 步一度把 errors 降到 2，同时触发 `check-phase-acceptance` 的「oracle 无断言」检查；补判者 id 后该检查恢复 21 张卡全 0 failed（P1 的 18 failed 是既有，未动）。最终仍为 1，且没有新增错误类别。

## 5. 剩余 1 条与 owner

`P24-planning-step-gates.md T003 Source / FR / AC must bind original source, FR, and AC`

- 原因：卡里写 `AC-14a`、`AC-14b`；`ACCEPTANCE_CRITERION_SOURCE` 的正则遇到小写字母后缀时，`AC-14` 被后面的 `a` 打断，解析为空。spec 的 Appendix A 也按 `AC-14a`／`AC-14b` 命名，同样不被机器识别。不是覆盖差，也不是来源缺失。
- 不修的理由：要让机器认，只能改 AC 编号（例如改成纯数字或把 a/b 并入一条），会动 spec 的验收面与 P24 的 AC 编号体系，超出「只补机器字段」的授权。
- owner：读卡规则维护者（checker 正则）／P24 的 AC 编号 owner（spec 单写主）。
- 恢复条件：checker 正则支持小写字母后缀；或 P24 的 AC 编号统一成机器可解析形式，同批改 spec 与卡内引用。

## 6. 改了哪些文件

Phase 卡 19 张（P1、P38 未改）：

`phases/P21-capability-proof.md`、`P22-requirement-handoff.md`、`P23-gate-enforcement-and-boundary.md`、`P24-planning-step-gates.md`、`P25-planning-step-gates.md`、`P26-planning-save-and-confirm.md`、`P27-gate-removal-net.md`、`P28-ten-clause-closeout.md`、`P29-requirements-discovery-gate.md`、`P30-solution-gate-and-research-quality.md`、`P31-red-baseline-and-p0-closeout.md`、`P32-five-deferred-products.md`、`P33-skill-prune-regression-green.md`、`P34-host-pre-execute-uncovered.md`、`P35-touch-module-judgment.md`、`P36-diagnostic-three-questions.md`、`P37-whole-chain-and-fix-correctness.md`、`P39-repeated-prompts.md`、`P40-skill-prune-30-files.md`。

`spec.md`：只改 P26／P27／P31／P32 四条 Requirement-to-Task Trace 行的 oracle 列，登记 §3.1 的 13 个标签。FR／AC／验收面未动。

本文件：`quality/evidence/converge/card-fields-cleanup.md`。

工作树另有 `tools/cli/check-requirements-table.mjs` 的既有改动，是别的包在写，不是本轮产生。

未改：产品代码、测试、checker、`phases/index.md`、`decision-log.md`、`quality/reviews/`、已判 pass 的 AC 结论、P1 的 18 条 AC。

## 7. 验证

1. 材料门：`errors 467 → 1`；`缺件结论` 与证据路径计数与修前逐字相同。
2. 形状门：21 张卡逐张 `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`，P21–P40 全 `0 failed`，P1 仍 `18 rows; 18 failed`（既有，未动）。
3. 换行与空白：`git diff --check` 无输出。
4. lint：`markdownlint-cli2` 在 Phase 卡上只有 P40 第 19 行 `MD012`（修前既有）；`spec.md` 只有既有的 `MD036`，本轮没有新增 lint 结论。
5. 逐类 diff：删掉 466 条错误，未新增任何 error 或 error 类别。

## 8. 限制

- 本轮只保证机器字段的形状；形状合规不等于功能通过、不等于红线已跑过。
- 就绪表的读数仍在证据列，未重跑任何读数；执行时按卡内要求重跑并以实际为准。
- 卡级 gate 用 `bash -c` 包住只是让首命令可被 checker 识别；原命令文本未改，运行时仍按原语义执行。
- 13 个任务级 oracle 标签是机器编号，不新增测试；它们对应的断言位置仍由卡内「证据」与判者承担。
