# Phase P1 — 四类事实与可接续交接（R-001、R-002）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 本卡只覆盖包 1；包 2 的授权、包 3 的真实试点、包 4 的派发、包 5 的 spec-maker、包 6 的 task-breakdown、包 7 的其它三单元不在本卡写集。
> 本卡替换 2026-12-06T18:40 停止的旧方向草稿（238 行）；旧稿原文只读保存于 `quality/evidence/make-decision/P1/spec-maker-p1/00-old-draft-snapshot.md`，不作本卡判据。

本文件写给本 Phase 的实施者、独立审查者与陌生接续者。
读完要能指出：先改哪一个文件与符号、按哪条命令判、哪里会红、红后回哪里、谁先写谁接手、哪几件本任务不真做。

## 为什么现在做，依据是什么？

交付时把「产品行为、代码质量、实际物理交付、实际运行启用」揉成一个完成结论，会掩盖安装后没跑业务、交付后未启用等缺口。最终报告当前只有六项结论，没有固定四行；PR 交付说明只有 Summary／Evidence／Merge Danger，没有「以后改哪里／坏了怎么退」；交接正文可以另写一份结论；同一份 `stage-handoff` 又一处要求读冻结对象、另一处说内容变化不算陈旧。结果下一位要么翻旧聊天，要么拿工作树当前字节当旧原件。

- **结果**：最终报告固定四类事实行并逐行绑定当时原件；交付说明固定两问并在缺失时拒绝；交接只引用 final-report 与原件；旧提交或外置原件按内容核身份，同路径换字节判陈旧。未参与者只拿交接能说出三句并打开一个指针。
- **非目标**：不新建第二份报告、第二份交接、内容寻址账本或接续 runner；不强制没有接续需要的任务生成交接；不操作真实宿主；不真做陌生人续做（记 `unverified`）；不改历史报告与历史交接。
- **与其它 Phase 的区别**：本 Phase 只做交付事实与交接身份；动作前授权归 P2；真实流程试点归 P3；派发口径归 P4。
- **依据**：`decision-log.md:30-31`（需求表）、`:91-109`（包 1 原需与意图表）、`:331-332`（R-001／R-002）；`020-outline-skeleton.md:13,32`（包 1 边界与验收草案）；`research/2026-12-06-002-closeout-current-state.md` 4.1／4.2；`specs/archive/delivery-quality-reform-20261121/prd.md:1152-1231`（归档任务八）；本卡规格增量草案 `spec-delta.md#appendix-p1-1`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-001 | 产品行为、代码质量、实际交付和运行启用分别交代 | `decision-log.md:30` | 四类事实各绑定当时原件；缺哪项只限制哪项，安装成功不替业务或启用 | 用户与独立验收者｜报告成稿后｜final-report 四行与原件｜能逐行打开四类原件｜不重写历史报告 | T001、T002 的验收 |
| R-002 | 新人从原件继续，关闭工作树后仍能核内容身份 | `decision-log.md:31` | 未参与者不翻旧聊天即可说出三句并运行首个只读动作；同名异内容必须失败 | 陌生接续者｜收到不可变交接后｜具名交接与冻结对象｜能说出三句并读回同字节｜不发布、不清理 | T003、T004 的验收 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：final-report 固定四行与每行原件；PR 交付说明固定两问；交接只引用 final-report 与原件；冻结对象按内容核身份；三句可读与一个指针可开的受控回执；本卡、规格增量草案、索引 P1 行与双路审原件。
- **改动前**：final-report 只有六项结论；PR 没有 Change Path／Recovery；交接可另写结论；`stage-handoff:196` 与 `:96` 相反；无受控接续样例。
- **改动后**：四行固定且缺件写 `未取得`；两问缺失即 `PR_DESCRIPTION_INCOMPLETE`；交接交付事实只引 final-report 与原件；同路径换字节判陈旧并拒绝；三句与一个指针有独立读者原答。
- **与相邻 Phase 的边界**：P2 在 `skills/stage-close/SKILL.md` 上后写，开工前重读本包当前字节；P3 消费本包实际报告与交接；P4 只读本包判据。
- **主要风险**：把「格式齐」当「事实成立」；旧报告与旧交接被新校验拒；两问放进 Summary 后挤占；重写 `:196` 与其它消费者冲突。
- **下一步**：用户确认本卡后，由 run-phase 按依赖序 T001→T002→T003→T004 实施；T001 先改 build-code 与 stage-close 第 1 节，T002 再改同一 stage-close 第 4 节与 task-close。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `workflows/build-code/SKILL.md` | MODIFY | T001（`:321` final-report 段） | 无 | FR-P1-001 |
| `skills/stage-close/SKILL.md` | MODIFY | T001（`:12` 关闭 reader） | T002（`:67-90` PR 合同）；同文件不同节，后写者开工前重读前写者字节 | FR-P1-001／002 |
| `core/task-close.mjs` | MODIFY | T001（`checkFinalReportFacts`、close plan 调用） | T002（`buildDefaultPrDescription:449`、`validatePrTwoQuestions`）；T002 开工前重读 T001 当前字节 | FR-P1-001／002 |
| `skills/stage-handoff/SKILL.md` | MODIFY | T003（`:53`、`:196`） | T004（`:96-104` 三句与指针）；同文件不同节，串行 | FR-P1-003／004／005 |
| `tools/cli/check-decision-log-chain.mjs` | MODIFY | T003（`createGitBlobReader` 只加 `export`，不改逻辑） | 无 | AC-P1-004 的读器行为测试 |
| `tests/contract/p1-final-report-facts.test.mjs` | **NEW** | T001 | 无 | AC-P1-001 |
| `tests/contract/stage-close-pr-contract.test.mjs` | MODIFY | T002 | 无 | AC-P1-002 |
| `tests/contract/p1-handoff-reference.test.mjs` | **NEW** | T003 | T004 追加 `ORACLE-P1-HANDOFF-THREE` 断言；同文件串行 | AC-P1-003／004／005 |
| `tests/contract/decision-evidence-consumption.test.mjs` | **DO NOT TOUCH** | 既有 ORACLE-P2-BLOB-BINDING 作为回归门 | 无 | AC-P1-004 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 包 6 实例持笔；本包增量交主会话串行并入 | 主会话 | 本卡只交 `spec-delta.md` 草案 |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读，不改正文 |
| `specs/delivery-quality-closeout-20261206/phases/P1-facts-and-handoff.md` | 本卡 | 本实例 | 无 | 卡本身 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | MODIFY | 本实例只回填 P1 行 | 后续包按行追加 | 索引行与卡头写集一致 |
| 历史报告、历史交接、`specs/archive/` | **DO NOT TOUCH** | 只读 | 无 | 不改历史原件 |

共享路径：`skills/stage-close/SKILL.md` 由 T001→T002 串行；`core/task-close.mjs` 由 T001→T002 串行；`skills/stage-handoff/SKILL.md` 由 T003→T004 串行；`p1-handoff-reference.test.mjs` 由 T003→T004 串行。P2 在实施期后写 `stage-close`，开工前重读本包当前字节；本卡只声明，不替 P2 写。

## 开工就绪表（五列，开工前真跑）

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/tests/p1-readiness-git-root.output` | 机器 | 计划负责人 |
| `git status --short` | 0 | `quality/tests/p1-readiness-git-status.output` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/p1-readiness-node.output` | 机器 | 计划负责人 |
| `test -f skills/stage-handoff/SKILL.md` | 0 | `quality/tests/p1-readiness-handoff-file.output` | 机器 | 计划负责人 |
| `shasum -a 256 specs/delivery-quality-closeout-20261206/decision-log.md` | 0 | `quality/tests/p1-readiness-decision-log-sha.output` | 机器 | 计划负责人 |
| 人工核对四类事实与两问的字段位置 | 与 `build-code:321`、`stage-close:12,67-90`、`task-close.mjs:449,483` 现状一致；旧 `stage-handoff:196` 与 `:96` 相反 | `quality/evidence/make-decision/P1/spec-maker-p1/02-intake.md` 的到达点表 | 人 | 包 1 实施者 |

本表五条机器命令在 2026-12-06T21:33 由写卡人真跑，退出码与首行输出见 `quality/tests/p1-readiness-*.output`；人工项在 21:40 按 02-intake 的到达点核过。
数字前提：`decision-log.md` 的 sha256 以本次读取的 357 行、19 条需求版本为准；换版重跑同一命令，不沿用旧值。

## 首卡纵切

- **公开入口**：`prepareDeliveryClosePlan({ taskDir, delivery })`（`core/task-close.mjs:596`）——stage-close 在真 PR 前唯一调用它生成 close plan。
- **装配点**：T001 的 `checkFinalReportFacts(text)`（新增导出）与 `prepareDeliveryClosePlan`（`:596`）的调用；T002 的两问装配在 `preparePr`（`:496`）→ `buildDefaultPrDescription`（`:449`）与 `validatePrDescription`（`:483`）。
- **调用者**：`skills/stage-close/SKILL.md` 第 4 节（`:57-113`）的 PR 创建路径，以及第 1 节（`:12`）的关闭 reader。
- **可见结果**：`plan.pr.body` 同时含 `Change Path:` 与 `Recovery:`；final-report 四行齐时 close plan 正常生成，缺行时 `FINAL_REPORT_FACTS_INCOMPLETE` 且不生成 close plan。
- **失败信号**：删 `Recovery:` → `PR_DESCRIPTION_INCOMPLETE`，且 `quality/evidence/close/` 无新件；删 final-report 一行 → `FINAL_REPORT_FACTS_INCOMPLETE`，同一路径不产出 close plan。

首读符号：`checkFinalReportFacts`（T001 新增）；首改路径：`workflows/build-code/SKILL.md:321` 的 final-report 段；判错动作：`npx --no-install vitest run tests/contract/p1-final-report-facts.test.mjs`。T002 的两问另从 `core/task-close.mjs:449` 开始，不是本卡第一个写点。

## 回读契约

1. 这一 Phase 独立交付什么结果，谁先消费：四类事实四行、交付说明两问、交接只引用与冻结身份；先由 P1 实施者消费，再由 P2 与 P3 读取。
2. 第一处要读的文件与符号：`workflows/build-code/SKILL.md:321` 的 final-report 段；第一处要改的路径：同段加四行表，然后 `core/task-close.mjs:596` 的 `prepareDeliveryClosePlan`（T001）；T002 的两问才从 `:449` 开始。
3. 目标测试在实现前为什么必须失败：新增断言读不到四行标签与两问，`p1-final-report-facts`／`stage-close-pr-contract` 先红；信号是断言名指向缺失字段。
4. 写集边界、共享路径的前后写者、越界时停在哪里：见「写集与文件归属」；共享 `stage-close`、`task-close`、`stage-handoff` 由 T001→T002、T003→T004 串行；越界停在 `git diff --name-only`。
5. 缺什么输入、谁补、恢复条件：真实陌生续做不做，记 `unverified`，owner＝包 3；真实宿主启用缺，owner＝独立验收者；`spec.md` 并入 owner＝主会话。
6. 回退时保留哪些无关工作和原始失败：旧报告、旧交接、其它包未提交工作保留；只 revert 本任务 hunk；原始失败与旧审查原件不覆盖。

## 任务卡

### T001 — final-report 四类事实四行与 `未取得`

本卡先把最终报告从「六项结论」改成「六项结论＋固定四类事实表」。先做它，因为 T002 的两问与 T003 的交接引用都以同一份 final-report 为正文。

- **Source / FR / AC**：`R-001`；`FR-P1-001`；`AC-P1-001`
- **Files / symbols**：`workflows/build-code/SKILL.md:321`（final-report 段，纯文档）；`skills/stage-close/SKILL.md:12`（关闭 reader 核项，纯文档）；`core/task-close.mjs` 新增 `checkFinalReportFacts(ref)` 并在 `prepareDeliveryClosePlan`（`:596`）按 `delivery.final_report_ref` 调用，symbol: `checkFinalReportFacts`、`prepareDeliveryClosePlan`；新增 `tests/contract/p1-final-report-facts.test.mjs`
- **Action**：在 build-code final-report 段固定四类事实表：表头 `事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）`，四行标签 `产品行为`、`代码质量`、`实际物理交付`、`实际运行启用`；每行写实际阶段或步骤、路径＋sha256 或 `commit:path#blob`、未覆盖条件；未发生或原件不可得写 `未取得` 并在末列给具名 owner 与恢复条件（owner/恢复条件用与两问同一占位词 matcher，`无`/`N/A`/`unknown` 不算）；安装成功只进「实际物理交付」。JSON 报告用 `delivery_facts`，不用既有 `four_facts`。stage-close 第 1 节要求关闭 reader 逐行核同表。`checkFinalReportFacts(ref)` 按 caller 声明的 `delivery.final_report_ref`（相对 taskDir，`.md` 或 `.json`）读取，不做目录推断；只核四标签、四行顺序、每行非空、`未取得` 的具名 owner 与占位词，不核字数。`prepareDeliveryClosePlan` 在 build-code task（任务事实有 `stage=build-code` stage 行）未声明 ref 或声明了读不到时，报 `FINAL_REPORT_FACTS_INCOMPLETE`；非 build-code 未声明时跳过并记 `final_report: not_applicable`。
- **Inputs**：`build-code:321` 与 `stage-close:12` 当前字节；`task-close.mjs:449-495` 现有报告与 PR 路径；`research/2026-12-06-002-closeout-current-state.md` 4.1 的正例／破坏对照。
- **Outputs / failure**：输出四标签、四列表头、`未取得` 规则与 `checkFinalReportFacts`；失败是只有标题没有原件字段、四行写成同一句「已完成」、安装成功替业务、缺行仍生成 close plan。
- **Boundary / DO NOT TOUCH**：不改 `delivery-claims.mjs` 的 `FOUR_FACTS`，不新建第二份报告，不改历史报告；不改 PR 两问（T002）、不改交接（T003）。
- **Dependency**：`none`
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：正例＝四行齐、每行有原件或 `未取得`＋具名 owner；反例＝缺一行、只有标题、`未取得` 无 owner、安装成功替业务、`产品行为｜未取得｜未取得｜无`；受控样例 A＝物理交付引安装日志、产品行为/运行启用写 `未取得`＋owner（应判合格），B＝产品行为引安装日志（应判不合格），独立读者须分别判对；用临时任务根分别写 `.md` 与 `.json` 两种受控报告（`.json` 用 `delivery_facts`），不写真实任务库；既有 `prFixture` 无 build-code stage 行，按跳过分支保持绿。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p1-final-report-facts.test.mjs`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先建测试，在当前正文上跑：ORACLE-P1-FINAL-REPORT 断言 `build-code` 与 `stage-close` 四标签在场、`checkFinalReportFacts` 已导出并报 `FINAL_REPORT_FACTS_INCOMPLETE`；当前两者都不成立，断言失败，退出非零。创建文件前的「no test files found」不算 RED。
- **GREEN oracle**：ORACLE-P1-FINAL-REPORT 四标签在两文件在场；`.md` 与 `.json` 四行齐的样例都通过；缺一行、只有标题、`未取得` 无具名 owner 或占位 owner 报 `FINAL_REPORT_FACTS_INCOMPLETE`；真实消费者 `prepareDeliveryClosePlan` 在 build-code task 未声明 ref、声明 ref 读不到或报告坏时不生成 close plan；非 build-code 未声明时记 `final_report: not_applicable` 并跳过。
- **Evidence**：`quality/evidence/make-decision/P1/spec-maker-p1/07-selfcheck.txt`（实施后由 run-phase 追加）；独立读者受控样例原答落 `quality/evidence/make-decision/P1/acceptance/AC-P1-001/`。
- **STOP / recovery**：四行表在真实报告里写不进去、或 `checkFinalReportFacts` 与既有报告格式冲突时停 T001，回本卡作者改判据；不删旧报告求绿。
- **Coverage limit**：只证契约、四行样例与 close plan 拒绝面；不证真实报告的业务事实成立，也不证真实宿主启用。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码；四行样例与坏样例可读。完成条件（只写效果）：两文件含四标签与四列；`checkFinalReportFacts` 对好样例 ok、对坏样例报 `FINAL_REPORT_FACTS_INCOMPLETE`；`prepareDeliveryClosePlan` 不因坏报告产出 close plan；独立读者在好样例上逐行打开原件、在缺行样例上判 `未取得`。

### T002 — 交付说明固定两问

本卡把「以后改哪里／坏了怎么退」放进 PR 正文 Summary，并让默认稿与显式稿走同一校验。它依赖 T001 先写同一 `stage-close` 与 `task-close` 文件。

- **Source / FR / AC**：`R-001`；`FR-P1-002`；`AC-P1-002`
- **Files / symbols**：`core/task-close.mjs` 的 `buildDefaultPrDescription:449` 与 `validatePrDescription:483`，symbol: `buildDefaultPrDescription`、`validatePrDescription`；`skills/stage-close/SKILL.md:67-90`（纯文档）；`tests/contract/stage-close-pr-contract.test.mjs`
- **Action**：final-report 固定 `Change Path:`／`Recovery:` 两行作为唯一正文；PR 的 `## Summary` 复用同一对答案。`buildDefaultPrDescription` 从 final-report 读取两行，取不到时以具名 `PR_DESCRIPTION_INCOMPLETE: no change-path source` 失败，不写模板；新增 `validatePrTwoQuestions(body)` 只在 close plan 生成时（`preparePr`）调用，`validatePrDescription` 保持原三段断言，旧 plan 执行期不重跑。两问用与四类事实同一占位词 matcher；不新增 PR 第四段。
- **Inputs**：T001 的 `stage-close` 当前字节；`task-close.mjs:449-495`；`stage-close-pr-contract.test.mjs` 的 `validBody` 与正反例。
- **Outputs / failure**：输出默认稿两行、显式稿校验与测试；失败是两问可空、只在显式稿要求、占位词算答案、默认稿不生成。
- **Boundary / DO NOT TOUCH**：不改三段标题序列、不改 Before／After 与 Door／Blast Radius 的既有断言；不改 final-report 四行（T001）；不改交接（T003）。
- **Dependency**：`T001`（同一 `stage-close` 与 `task-close`；T001 先写）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：正例＝默认稿与显式稿都含两问；反例＝删 `Change Path:`、删 `Recovery:`、两问写占位词、默认稿缺一行；用既有 `prFixture`，不新建服务。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/stage-close-pr-contract.test.mjs`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先在测试里加两问断言；ORACLE-P1-PR-TWO-QUESTIONS 断言默认稿与 `validBody` 含非空两问；当前没有两行，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P1-PR-TWO-QUESTIONS 默认稿与显式稿都含非空两问；删任一或写占位词仍报 `PR_DESCRIPTION_INCOMPLETE`；既有三段与 Before／After 断言保持绿。
- **Evidence**：`quality/evidence/make-decision/P1/spec-maker-p1/07-selfcheck.txt`；默认稿实际字节与反例输出落 `quality/evidence/make-decision/P1/acceptance/AC-P1-002/`。
- **STOP / recovery**：两问放进 Summary 后真实 PR 不可读、或既有断言被挤坏时停 T002，回本卡作者改落点；不改判据求绿。
- **Coverage limit**：只证默认稿、显式稿与拒绝面；不证真实 PR 已创建或合并。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码。完成条件（只写效果）：默认稿与显式稿都能读到非空两问；缺任一或占位词被拒且不产出 close plan；既有三段断言未退化。

### T003 — 交接只引用 final-report 与原件、冻结对象按内容核身份

本卡消掉交接的两处相反口径，并把交付事实收回 final-report 一处正文。

- **Source / FR / AC**：`R-002`；`FR-P1-003`、`FR-P1-004`；`AC-P1-003`、`AC-P1-004`
- **Files / symbols**：`skills/stage-handoff/SKILL.md:53`（步骤 4）、`:196`（回读结果），symbol: N/A — 纯文档；`tools/cli/check-decision-log-chain.mjs` 的 `createGitBlobReader` 只加 `export`（不改逻辑），symbol: `createGitBlobReader`；新增 `tests/contract/p1-handoff-reference.test.mjs`；复用 `tests/contract/decision-evidence-consumption.test.mjs:931` 的 ORACLE-P2-BLOB-BINDING
- **Action**：`step 4` 加「交付事实只引 final-report 与原件，不另写结论」与「两问落点（final-report 的 Change Path/Recovery 两行），不复制全文」，并写「无 final-report 的 stage 写『无 final-report；本阶段交付事实见 <原件>』」；`:196` 只加作用域句「本段只判引用路径存在/可读；内容身份按步骤 7 与冻结对象三态判」，并把 hash 禁令改为「只对交接记录过的 sha256 或 `commit:path#blob` 比较」；步骤 7 `:96` 保留现有读法。测试三组：规则文字、受控好／坏交接样例、临时 Git 仓库行为测试；行为测试用 `tools/cli/check-decision-log-chain.mjs` 的 `createGitBlobReader`（T003 只加一行 `export`，不改逻辑；若 reviewer 要求不导出，则退化为只引用既有 ORACLE-P2-BLOB-BINDING 并记 `unverified`），覆盖「工作树改字节仍读旧对象」「换 blob 报 `BLOB_MISMATCH`」「`git worktree remove` 后从主仓对象库读同一 blob（取不到记 `unverified`＋owner）」。
- **Inputs**：`stage-handoff` 全文；`createGitBlobReader` 与 ORACLE-P2-BLOB-BINDING；`research/2026-12-06-002-closeout-current-state.md` 4.2 的 T08 正例与断链。
- **Outputs / failure**：输出一句引用规则、一段统一陈旧口径、一个新合同测试；失败是交接另写结论、旧句残留、同路径换字节被接受、拿工作树字节顶替。
- **Boundary / DO NOT TOUCH**：不改步骤 7 的读器实现；不改 `check-decision-log-chain.mjs`；不改历史交接；不新增读器或哈希账本；不改 `:96` 的冻结读法。
- **Dependency**：`none`（与 T002 不同文件；按本卡串行序仍排在 T002 后开工，不声明依赖以免与并行预算冲突）
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：正例＝`commit:path#blob` 读到同字节、好交接样例只引 final-report；反例＝同路径换 blob、路径不存在、坏样例贴第二份四行、旧句残留；用既有 blob fixture 与受控交接样例。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p1-handoff-reference.test.mjs`；既有回归另跑 `npx --no-install vitest run tests/contract/decision-evidence-consumption.test.mjs -t "ORACLE-P2-BLOB-BINDING"`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先建测试，在当前 `stage-handoff` 上跑：ORACLE-P1-HANDOFF-REFERENCE 断言旧句 0 命中、新句在场；当前 `:196` 仍含「路径仍可读而内容变化不判陈旧」，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P1-HANDOFF-REFERENCE 引用句在场、旧句 0 命中、新句含「不拿工作树当前字节顶替」；同一测试另盖 ORACLE-P1-FROZEN-BINDING；ORACLE-P2-BLOB-BINDING 五用例绿。
- **Evidence**：`quality/evidence/make-decision/P1/spec-maker-p1/07-selfcheck.txt`；两处 `grep` 与测试输出落 `quality/evidence/make-decision/P1/acceptance/AC-P1-003/`、`AC-P1-004/`。
- **STOP / recovery**：重写 `:196` 与其它交接消费者冲突时停 T003，回 `stage-handoff` 写主改一处；保原失败，不改判据求绿。
- **Coverage limit**：只证交接正文规则与既有读器的拒绝面；不证所有历史交接，也不证真实续做。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码。完成条件（只写效果）：交接交付事实只引 final-report 与原件；两问有落点；好样例通过、坏样例被拒；旧句 0 命中；同路径换字节报 `BLOB_MISMATCH`，合法冻结对象读回同字节。

### T004 — 三句可读、一个指针可开、真实续做未验证

本卡只验交接的可读性与指针，不真做陌生人续做；真实续做记 `unverified`。

- **Source / FR / AC**：`R-002`；`FR-P1-005`；`AC-P1-005`
- **Files / symbols**：`skills/stage-handoff/SKILL.md:96-104`（接手者读回三句与续做一步），symbol: N/A — 纯文档；`tests/contract/p1-handoff-reference.test.mjs` 追加 `ORACLE-P1-HANDOFF-THREE` 文本断言；受控样例与独立读者原答落 `quality/evidence/make-decision/P1/acceptance/AC-P1-005/`
- **Action**：在步骤 7 补「只拿交接、不翻旧会话；三句各指到正文具体段；三句覆盖以后改哪里与坏了怎么退；至少打开一个两问或原件指针」；用一份按新口径写的受控交接样例，派没读过本卡、没参与实现的独立读者答三句并打开一个指针；另做一份删掉「下一步等谁」段的坏样例，读者必须答不出并判失败；真实首个动作不执行，记录 `unverified` 与 reason／owner／恢复条件。
- **Inputs**：T003 后的 `stage-handoff` 当前字节；受控好／坏交接样例；`quality/evidence/make-decision/P1/spec-maker-p1/03-converge.md` 的验收上限。
- **Outputs / failure**：输出独立读者原答、打开的指针与 `unverified` 记录；失败是三句写成「按交接继续」、指不出具体段、一个指针都打不开、把真实续做写成已验。
- **Boundary / DO NOT TOUCH**：不改 final-report、PR 合同、历史交接；不真做真实任务续做、不发布、不清理；不把受控样例当真实任务原件。
- **Dependency**：`T003`（同一 `stage-handoff` 与同一测试文件；T003 先写）
- **Test tier / skill**：`contract` + 人读协议
- **Scenario / fixture or service**：好样例＝三句齐、一个指针可读；坏样例＝删「下一步等谁」；独立读者不读本卡与证据目录，只给样例与卡内指针。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p1-handoff-reference.test.mjs -t "ORACLE-P1-HANDOFF-THREE"`
- **expected_exit**：RED nonzero; GREEN 0
- **RED target failure**：先在测试里加 ORACLE-P1-HANDOFF-THREE 的「不翻旧会话／至少打开一个指针」断言；当前步骤 7 没有这两句，断言失败，退出非零。
- **GREEN oracle**：ORACLE-P1-HANDOFF-THREE 文本断言绿；独立读者在好样例上说出三句并打开一个指针，在坏样例上答不出并判失败；真实续做记录为 `unverified`。
- **Evidence**：`quality/evidence/make-decision/P1/spec-maker-p1/stranger-replay/`（本卡回放）与 `quality/evidence/make-decision/P1/acceptance/AC-P1-005/`（样例与读者原答）。
- **STOP / recovery**：读者答不出时先补交接样例或步骤 7 的指针，不提示、不追问；坏样例也答得出时判该验收不成立，回本卡作者改样例。
- **Coverage limit**：只证三句可读与一个指针；真实续做、真实宿主启用、所有历史交接都不覆盖。
- **Done**：前置（不作完成条件）：门禁命令跑过并留退出码。完成条件（只写效果）：独立读者只拿交接说出三句并打开一个指针；坏样例被识别为失败；真实续做有 `unverified` 记录与 owner。

## 验收：每条 AC 四件

| AC | 状态 | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P1-001 | pass（受控） | 四类事实四行：`build-code:321` 与 `stage-close:12` 都含固定四标签与四列表头；每行要求做到哪一步、当时原件、未覆盖条件；缺的写 `未取得` 并给具名 owner；`checkFinalReportFacts` 对四行齐样例 ok、坏样例报 `FINAL_REPORT_FACTS_INCOMPLETE`；独立读者在样例 A 判合格（安装只进物理交付、业务/启用 `未取得`）、样例 B 判不合格（产品行为引安装日志） | 只有标题没有字段；四行写成同一句「已完成」；安装成功替业务或启用；任一文件缺一行；测试红 | 删「实际运行启用」行 → 测试四标签断言红；把一行的 `未取得` 改成「待确认」→ `checkFinalReportFacts` 不认；写 `产品行为｜未取得｜未取得｜无` → owner 占位，必须报 `FINAL_REPORT_FACTS_INCOMPLETE` | 测试输出；两文件 `grep -n` 四标签；独立读者原答 `quality/evidence/make-decision/P1/acceptance/index.json` |
| AC-P1-002 | pass（受控） | 交付说明两问：final-report 与 `stage-close:67-90` 都固定 `Change Path:`／`Recovery:`；默认稿从 final-report 读取、显式稿同合同；缺一行、空值或占位词 → `PR_DESCRIPTION_INCOMPLETE`；`validatePrTwoQuestions` 只在 prepare 调用，旧 plan 执行期不重跑；`stage-close-pr-contract` 正反例符合 | 两问可空；只在显式稿要求；占位词算答案；默认稿写模板；旧 plan 被执行期拦死；测试红 | 删 `Recovery:` → `prepareDeliveryClosePlan` 非零；默认稿只写 `Change Path:` → 非零 | 测试输出；`grep` 两行；默认稿实际字节 `quality/evidence/make-decision/P1/acceptance/index.json` |
| AC-P1-003 | pass（受控） | 交接只引用：`stage-handoff:53` 含「交付事实只引 final-report 与原件，不另写结论」与「两问落点」两句；无 final-report 的 stage 写「无 final-report；本阶段交付事实见 <原件>」；受控好样例只含 final-report 指针与原件、坏样例贴第二份四行时必须分别通过／拒绝；独立读者在好样例上找不到第二份结论 | 交接另写四行或摘要判词；复制 final-report 正文；无 final-report 时自造结论；坏样例仍通过；测试红 | 在好样例里贴一份四行摘要 → 样例测试必须判坏，若仍绿则红 | `grep` 原文；样例与测试输出 `quality/evidence/make-decision/P1/acceptance/index.json` |
| AC-P1-004 | pass（受限） | 冻结身份：`stage-handoff:196` 不再写「路径仍可读而内容变化不判陈旧」；三条判据在场；临时 Git 仓库上 `commit:path#blob` 工作树改字节后仍读旧对象、换 blob 报 `BLOB_MISMATCH`、路径＋记录 sha 不符判陈旧、只写路径无对象判 `incomplete`；ORACLE-P2-BLOB-BINDING 五用例绿 | 仍写内容变化不判陈旧；同路径换字节被接受；拿工作树当前字节顶替冻结对象；测试红 | 保留旧句 → 旧句 0 命中断言红；换 blob 测试非零 | `grep` 两处原文；样例与读器测试输出 |
| AC-P1-005 | pass（受控） | 三句与未验证：独立读者只拿受控交接样例说出做到哪、还差什么、下一步等谁，三句覆盖以后改哪里与坏了怎么退，每句指到正文具体段；至少打开一个两问或原件指针读到同一字节；坏样例（删「下一步等谁」）答不出；真实首个动作不执行，记录 `unverified` 与 reason／owner／恢复条件 | 三句写成「按交接继续」；指不出具体段；答不出两问；一个指针都打不开；把真实续做写成已验；没有 `unverified` 记录 | 删「下一步等谁」段 → 读者答不出第三句，判失败；把 `unverified` 改成 pass → 记录与证据不符 | 独立读者原答；打开指针的输出；`unverified` 记录 `quality/evidence/make-decision/P1/acceptance/index.json` |

## 怎么验证？

用同一判定器判 RED 与 GREEN；`gate_cmd` 只证明命令能跑、结构能读，不产出验收结论。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 四行契约与坏样例拒绝 | T001 | RED | `npx --no-install vitest run tests/contract/p1-final-report-facts.test.mjs` 与 `nonzero` | ORACLE-P1-FINAL-REPORT 与 `quality/evidence/make-decision/P1/T001/red.output` |
| 四行契约与坏样例拒绝 | T001 | GREEN | 同上与 `0` | ORACLE-P1-FINAL-REPORT 与 `quality/tests/p1-final-report-facts.output` |
| 默认稿与显式稿两问 | T002 | RED | `npx --no-install vitest run tests/contract/stage-close-pr-contract.test.mjs` 与 `nonzero` | ORACLE-P1-PR-TWO-QUESTIONS 与 `quality/evidence/make-decision/P1/T002/red.output` |
| 默认稿与显式稿两问 | T002 | GREEN | 同上与 `0` | ORACLE-P1-PR-TWO-QUESTIONS 与 `quality/tests/stage-close-pr-contract.output` |
| 交接引用与冻结身份 | T003 | RED | `npx --no-install vitest run tests/contract/p1-handoff-reference.test.mjs` 与 `nonzero`；既有冻结回归另跑 `npx --no-install vitest run tests/contract/decision-evidence-consumption.test.mjs -t "ORACLE-P2-BLOB-BINDING"` 与 `0` | ORACLE-P1-HANDOFF-REFERENCE、ORACLE-P1-FROZEN-BINDING 与 `quality/evidence/make-decision/P1/T003/red.output` |
| 交接引用与冻结身份 | T003 | GREEN | 同上两条命令与 `0` | ORACLE-P1-HANDOFF-REFERENCE、ORACLE-P1-FROZEN-BINDING 与 `quality/tests/p1-handoff-reference.output` |
| 三句可读与指针 | T004 | RED | `npx --no-install vitest run tests/contract/p1-handoff-reference.test.mjs -t "ORACLE-P1-HANDOFF-THREE"` 与 `nonzero` | ORACLE-P1-HANDOFF-THREE 与 `quality/evidence/make-decision/P1/T004/red.output` |
| 三句可读与指针 | T004 | GREEN | 同上与 `0` | ORACLE-P1-HANDOFF-THREE 与 `quality/evidence/make-decision/P1/acceptance/AC-P1-005/stranger-readback.md` |

覆盖上限：只证四行契约、PR 两问、交接引用规则、既有冻结读器的拒绝面与一次受控三句回读；不证真实最终报告的业务事实成立，不证真实宿主启用，不证真实陌生人续做。
显式不覆盖：不证干净宿主安装、不证真实业务启用、不证所有历史交接、不证真实任务首步续做。
失败了怎么办：四行缺原件回报告作者；PR 缺字段回 `core/task-close.mjs` 写者；读回失败回 `stage-handoff` 写者；读者答不出回 T004 补样例或指针；保原失败，不改判据求绿。

## 风险与回退

- **风险 1**：四行表格式过严，真实报告写不进去。恢复＝只核标签、非空与 `未取得` owner，不核字数；回退点＝`build-code` 与 `task-close` 各自独立提交。
- **风险 2**：两问放进 Summary 后与既有内容挤占。恢复＝放 Summary 末尾；仍不可读时改放 Merge Danger 内两行并同批改测试；回退点＝`task-close` 与测试同批 revert。
- **风险 3**：重写 `:196` 与其它交接消费者冲突。恢复＝先跑一次真实交接读回；只改 `:196`，不碰 `:96`；回退点＝单文件 revert。
- **风险 4**：`checkFinalReportFacts` 读到旧报告时拒绝，阻塞在途任务。恢复＝只对新报告生效、旧任务按当时字节只读；在途任务补四行后重跑，不删旧原件；回退点＝`task-close` 单独 revert。
- **风险 5**：受控样例被误当真实任务原件。恢复＝样例路径固定在 `quality/evidence/make-decision/P1/acceptance/`，并标注 `controlled-sample`；真实续做记录 `unverified`。
- **回滚**：每条任务独立提交；只撤本卡受影响 hunk，保留其它改动、原输入与失败原件；不可逆步骤不适用（只改仓内文本与既有校验）；最小可撤单元＝每个任务一次提交；回滚须在下一 Phase 开工前完成并重跑该任务门禁；预演结论＝`unavailable`（本卡未真退，owner＝P1 实施者，恢复条件＝实施后首次回滚时补）。

## 下一消费者拿什么继续？

- **下游**：P2 实施者在 `skills/stage-close/SKILL.md` 上后写，开工前重读本包当前字节；P3 读取本包实际 final-report 与交接；P4 只读本包判据。
- 交回四类事实四行口径、PR 两问、交接引用规则、冻结身份与三句回执。
- 未完成项：真实陌生续做记 `unverified`（owner＝包 3）；真实宿主启用记 `未取得`（owner＝独立验收者）；`spec.md` 并入 owner＝主会话；外部 provider 可用性 owner＝第 11 步审查执行者。

## 派发预算

- **各次派发做什么**：T001–T004 各一次实现／验证；实施后派一次独立审查与一次独立测试；双路审在第 11 步同批发。
- **哪一段与谁并行**：T001 与 T003 写集不相交，可并行；T002 依赖 T001 的同一 `stage-close` 与 `task-close`；T004 依赖 T003 的同一 `stage-handoff` 与测试文件。
- **超过预算写理由**：无。
- **审查轮次**：按内核 R1，一个周期一次；阻塞才加一次定向复验。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#appendix-d`（并入后生效；并入前草案见 `quality/evidence/make-decision/P1/spec-maker-p1/spec-delta.md#appendix-p1-1`）
- **写入集**：`workflows/build-code/SKILL.md`、`skills/stage-close/SKILL.md`、`core/task-close.mjs`、`skills/stage-handoff/SKILL.md`、`tools/cli/check-decision-log-chain.mjs`、`tests/contract/p1-final-report-facts.test.mjs`、`tests/contract/stage-close-pr-contract.test.mjs`、`tests/contract/p1-handoff-reference.test.mjs`、`specs/delivery-quality-closeout-20261206/phases/index.md`
- **依赖**：`none`
- **消费者**：用户、陌生接续者、独立验收者与 P2 实施者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p1-final-report-facts.test.mjs tests/contract/stage-close-pr-contract.test.mjs tests/contract/p1-handoff-reference.test.mjs`
- **oracle**：ORACLE-P1-FINAL-REPORT
- **evidence_path**：`planned: quality/evidence/make-decision/P1/acceptance/index.json`
- **STOP**：四行缺原件、PR 缺字段、冻结对象读不回或读者答不出时停对应路径，回本卡 writer；不改判据求绿。
- **覆盖 AC**：AC-P1-001、AC-P1-002、AC-P1-003、AC-P1-004、AC-P1-005
- **Done**：前置（不作完成条件）：五条就绪命令跑过并留退出码；四条门禁命令有真实 RED/GREEN 输出。完成条件（只写效果）：四行各能打开原件或写 `未取得`；默认与显式稿含两问且缺则拒；交接只引用 final-report 与原件；同路径换字节被拒；陌生读者只拿交接说出三句并打开一个指针；真实续做有 `unverified` 记录。
