# Phase P3 — 每卡验证与前置复验（R4、R5）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 行号读于 2026-12-06T23:5x 的 `af4dd907` 工作树字节；开工前用 `grep -n` 按节名重定位，节名优先于行号。
> 本卡只覆盖包 3；包 1/2 的交付、包 4 的小改动整链、包 5 的 spec-maker 正文、包 6 的 task-breakdown、包 7 的其它三单元不在本卡写集。

本文件写给本 Phase 的实施者、独立审查者与下一位读流程的人。
读完要能指出：先改哪一处、按什么命令判、哪里会红、红后回哪里、谁先写谁接手、哪几件本任务不真做。

**路径基准**：本卡的 `quality/...` 都是任务根 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206` 下的路径；仓库根下没有这些文件。`skills/`、`tests/`、`phases/` 才是仓库根相对路径。

## 为什么现在做，依据是什么？

每张实施卡做完只写“已完成”，到阶段末才补测试；前置任务只写完成，不看最终报告和独立判词；经验只留在复盘文件里，下一读者不知道去哪个原入口找。结果是任务 5 的“18 pass”与逐项 17 pass 并存在研究件里没人挡，任务 6 的 `not_passed` 可以靠后续局部门测试“看起来好了”，任务 7 的成本三字段缺失可以填 0；每卡测试没有完成时的四件原件，完成自述仍能过。

- **结果**：每张实施卡完成时当场跑目标测试，留命令、cwd、退出、原输出；任务 5、6、7 的最终报告与独立判词从真实入口逐项复验，未过项停相关结论并写下游失效范围与修复 owner；经验落六个既有入口，不另建台账；本任务试点留下可回读证据；真实陌生人续做与真实宿主启用记未验证。
- **非目标**：不重做任务 1–7；不新增阶段、runner、检查器、台账、第二套索引或第二份进度权威；不改 `spec.md`、`phases/index.md`、`decision-log.md` 正文；不改历史原件；不真做干净宿主、真实接续、恢复演练与真实宿主启用；不替任务 5/6/7 改旧报告。
- **与其它 Phase 的区别**：P1 做四类事实与交接；P2 做授权与恢复；P3 做每卡完成证据、前置 5/6/7 复验、经验落点与本任务试点；P4 做小改动整链验收。
- **依据**：`decision-log.md:33-34`（需求表）、`:75`（用户已定前置只验 5/6/7）、`:136-151`（包 3 原需与意图表）、`:86`（包目录）；`020-outline-skeleton.md:13,20-22,32,53`（包 3 边界、顺序、验收草案与未验证项）；`research/2026-12-06-001-predecessor-delivery-audit.md` 第 5/6/7 节；`quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md#appendix-p3-1`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R4 | 每卡当场验证，联合复验前置，经验由后人使用 | `decision-log.md:33` | 真实入口与独立证据判质量，不靠完成自述；前置只验任务 5/6/7 的最终报告与独立判词；经验落六个原入口 | 每卡执行者｜卡完成时｜run-phase 第 9 步与卡 `Done`｜四件原件可打开｜不以自述代替 | T001、T002、T003 的验收 |
| R5 | 用本任务实测小改动流程的效果 | `decision-log.md:34` | 走完七步并保留卡点、返工、成本和质量原件；每包有真实外部独立审查；未观察不判效果 | 本任务执行者与用户｜本任务收口时｜P3 试点证据包与双路审原件｜能逐项打开原件｜不宣称效果已达成 | T004 的验收 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：run-phase 第 9 步与 Phase 模板 `Done` 的每卡四件判据；stage-close 第 1 节的任务 5/6/7 联合复验段；stage-reflection 单元模式的六个经验入口；本任务试点证据包（每卡四件、5/6/7 逐项复验表、经验落点表、未验证项表）；本卡、`spec-delta.md`、索引行草案与双路审原件。
- **改动前**：`run-phase:334` 的 Done 只要求逐条承接 AC；`phase-template:1173` 的 Done 没有“当场跑”；`stage-close:25` 没有 5/6/7 段；`stage-reflection:110-151` 没有六入口；任务 5/6/7 的冲突只留在研究件；P3 卡不存在。
- **改动后**：每卡完成有四件；Phase Done 前逐任务核；任务 5/6/7 逐项结论、未过阻断与 owner 可读；经验每条有入口与下一读者；试点证据包可回读；未验证项如实。
- **与相邻 Phase 的边界**：P1/P2 交付后才开工（P3 消费其实际报告、交接与授权）；P4 只读本卡判据，不改本卡实现；P5/P6/P7 已写同一工作树，T001/T002/T003 开工前重读它们当前字节。
- **主要风险**：只改文字不落地，执行者仍可自述 Done；stage-close 第三写者与 P1/P2 冲突；任务 5/6/7 原件打不开；外部审查不可用。回退点＝四个技能各自独立提交；旧审查原件不覆盖。
- **下一步**：用户确认本卡后，由 run-phase 按依赖序 T001→T002→T003→T004 实施；T001 先落每卡四件，T002 再落 5/6/7 复验，T003 落经验入口，T004 做试点与交付。
- **动手前必读**：`skills/run-phase/SKILL.md:306-340`、`skills/spec-plan/templates/phase-template.md:486-511,1173`、`skills/stage-close/SKILL.md:1-40`、`skills/stage-reflection/SKILL.md:110-151`、`skills/unit-kernel/SKILL.md:412-424`、`quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md#appendix-p3-1`。
- **未决事实**：P1/P2 实际交付未发生（owner＝P1/P2 执行者；最晚＝T004 开工前；未解决时 T004 对应证据 `unavailable`）；任务 5 的“18 pass”与逐项 17 pass 冲突（owner＝任务 5 报告作者/独立判者；最晚＝T002 表成稿前；未解决时任务 5 下游结论停用）；任务 6 无替代 T014 的新全量独立终判（owner＝任务 6 独立判者；最晚＝T002 表成稿前；未解决时按 `not_passed` 记）；任务 7 成本三字段缺失（owner＝任务 7 收口执行者；最晚＝T002 表成稿前；未解决时成本结论 `incomplete`，不填 0）；真实陌生人续做与真实宿主启用未发生（owner＝包 3 执行者/独立验收者；最晚＝本任务收口前；未解决时 `unverified`）。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `skills/run-phase/SKILL.md` | MODIFY | T001（第 9 步 `:334` 段） | 无（P5 已先写同文件，T001 开工前重读） | FR-P3-001 |
| `skills/spec-plan/templates/phase-template.md` | MODIFY | T001（`Done` 字段 `:1173`，必要时同步 `:608`） | 无（P2 可能先写同文件恢复五问，T001 开工前重读） | FR-P3-001 |
| `skills/stage-close/SKILL.md` | MODIFY | T002（第 1 节 `:25` 后新增段） | 无（P1、P2 先后写同文件；T002 开工前重读当前字节） | FR-P3-002 |
| `skills/stage-reflection/SKILL.md` | MODIFY | T003（单元模式 `:110-151` 加段） | 无 | FR-P3-003 |
| `tests/contract/p3-card-completion-evidence.test.mjs` | **NEW** | T001 | 无 | AC-P3-001 |
| `tests/contract/p3-prerequisite-reverify.test.mjs` | **NEW** | T002 | 无 | AC-P3-002 |
| `tests/contract/p3-experience-landing.test.mjs` | **NEW** | T003 | 无 | AC-P3-003 |
| `tests/contract/p3-pilot-evidence.test.mjs` | **NEW** | T004 | 无 | AC-P3-004 |
| 任务根 `quality/evidence/P3/` | **NEW** | T002/T003/T004 | 无 | AC-P3-002/003/004 |
| `specs/delivery-quality-closeout-20261206/phases/P3-verify-prerequisites.md` | **DO NOT TOUCH** | 本卡作者 | 无 | 卡本身 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **DO NOT TOUCH** | 主会话单写主 | 主会话合并本卡索引行草案 | R22 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 主会话单写主 | 主会话合并 `spec-delta.md` | R22 |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读 |
| `phases/P1-*.md`、`P2-*.md`、`P5-*.md`、`P6-*.md`、`P7-*.md` | **DO NOT TOUCH** | 各自作者 | 无 | 只读输入 |

共享路径：`skills/run-phase/SKILL.md` 由 P5→T001 串行；`skills/stage-close/SKILL.md` 由 P1→P2→T002 串行；`skills/spec-plan/templates/phase-template.md` 若 P2 已写恢复五问，由 P2→T001 串行。后写者开工前重读前写者当前字节，不拿旧字节覆盖。

## 这一 Phase 给谁用，什么时候用？

每卡执行者｜卡完成时｜拿本卡 T001 的四件判据与 `evidence_path`｜能说出命令、cwd、退出和原输出在哪｜不自述代替。
阶段收口者｜收口前｜拿 T002 的 5/6/7 复验表与 stage-close 段｜能说出哪条结论被阻断、下游失效范围和修复 owner｜不拿别的通过顶替。
单元作者与下一读者｜写复盘时｜拿 T003 的六入口段｜能把经验放到原导航/工具/检查/标准/信息访问/验证入口并写下一读者｜不新建台账。
本任务用户与独立验收者｜任务收口时｜拿 T004 的试点证据包｜能逐项打开四件、复验表、经验表与未验证项｜不把未验证写成通过。

## 任务卡

### T001 — 每卡完成当场测试与四件原件

本卡先把“卡完成时跑目标测试”写进现有执行入口，再把“Done 前逐任务核四件”写进 Phase 模板。先做这一步，因为 T004 的试点要以这条判据读每卡原件；没有它，试点只能看自述。

谁在什么时候用：`runphase-p3` 在卡完成时读 `skills/run-phase/SKILL.md`，写入四件判据。

- **Source / FR / AC**：`R-004`；`FR-P3-001`；`AC-P3-001`
- **使用场景**：`runphase-p3`｜卡完成时｜`skills/run-phase/SKILL.md` 的 `契约头承接` 段｜写入四件判据并可回读｜不以自述代替
- **Files / symbols**：`skills/run-phase/SKILL.md` 第 9 步“契约头承接”`:334`；`skills/spec-plan/templates/phase-template.md` 的 `Done` 字段 `:1173`（必要时同步 `完成` 字段 `:608`）；新增 `tests/contract/p3-card-completion-evidence.test.mjs`；符号：`Done` 字段、`契约头承接`、ORACLE-P3-CARD-EVIDENCE
- **Action**：在 `run-phase` 第 9 步与 Phase 模板 `Done` 写入“卡完成时跑、四件落 `evidence_path`、Done 只核件”的判据。
  1. 在 `run-phase` `:334` 段加一句：任务卡**完成时**当场跑该卡 `gate_cmd`（或该任务声明的 `N/A — 理由`），把 `argv`、`cwd`、退出码、原始输出写到该卡 `evidence_path`；Phase Done 前只**逐任务核这四件**，不把“阶段末统一重跑”当卡完成证据；补跑件标补跑时点与原因，不冒“当场”。四件齐不等于通过：退出码须为 0 且原输出满足该卡通过判据；非零、失败签名、空输出或缺件都不得记 Done。
  2. 在 `phase-template` 的 `Done` 字段加一句：卡完成当场跑本卡 `gate_cmd`，四件落 `evidence_path`；Phase Done 只核件、不重跑；退出 0 与原输出满足通过判据才算完成；缺一件或非零按未完成；示范句保留“命令实际跑过并留 cwd、exit 与原始输出”的既有写法。
  3. 新增测试：读两个文件，断“卡完成时”“只逐任务核”“退出 0”“通过判据”“argv”“cwd”“原始输出”“不得记 Done”同处出现；再建两个反例夹具——只有“已完成”、以及四件齐但 `exit=1`——断言测试都能点名。
- **Inputs**：`run-phase` 第 2/5 步既有 capture 句（`:210`、`:251`）；`phase-template` 的 `Done` 与两个示例（`:1173`、`:1474`、`:1487`）；P5 已写同文件的当前字节。
- **Outputs / failure**：输出两句判据与一个合同测试；失败是只写“已跑”、把四件拆到两处、改了第 2/5 步既有 capture、或测试只数关键词不查反例。
- **Boundary / DO NOT TOUCH**：不改第 2/5 步既有 capture 语义；不改 `gate_cmd`/`expected_exit` 字段名；不改 P5 已写的多 Phase 并行段；不新增检查器；不改 `skills/unit-kernel/SKILL.md`。
- **Dependency**：none
- **Test tier / skill**：`contract` + 文本
- **Scenario / fixture or service**：读 run-phase 与模板；跑 `p3-card-completion-evidence`；用反例夹具（只有“已完成”的卡）断测试失败。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p3-card-completion-evidence.test.mjs`
- **expected_exit**：`RED nonzero；GREEN 0`
- **RED target failure**：先建测试，在当前正文上跑：读不到“卡完成时”“只逐任务核”“退出 0”“通过判据”“argv、cwd、退出码、原始输出”“不得记 Done”，断言失败，退出非零（ORACLE-P3-CARD-EVIDENCE）。创建文件前的 `no test files found` 不算 RED。
- **GREEN oracle**：ORACLE-P3-CARD-EVIDENCE
- **Evidence**：`quality/evidence/P3/card-completion.md`（实施后由 run-phase 追加，含命令、cwd、退出、原输出）
- **STOP / recovery**：只写“已跑”、四件拆两处、或改了第 2/5 步 capture 语义，停 T001，回本卡作者改判据；不跳过直接做 T002。
- **Coverage limit**：只证两个技能正文与一个合同测试；不证真实执行者按新正文跑过（归 T004 试点）；不证 `check-stage-steps` 已读回四件。
- **Done**：两句判据在指定段；测试绿；两个反例夹具（只有“已完成”、四件齐但 `exit=1`）都能点名；`git diff --name-only` 只含本任务写集。

### T002 — 前置任务 5/6/7 联合复验与阻断

本卡把“按当前任务声明的实际依赖复验前置最终报告与独立判词，逐项读、未过停相关结论”写进 stage-close 第 1 节；任务 5/6/7 的具体名单只写在本任务收口材料，不写进通用技能当所有任务的固定名单；再做一次真实逐项复验，产出可回读的表。先做这一步，因为 T004 的试点证据包要以这张表为骨架。

谁在什么时候用：`p3-closeout-reader` 在收口前读 `skills/stage-close/SKILL.md`，核对前置复验通用段。

- **Source / FR / AC**：`R-004`；`FR-P3-002`；`AC-P3-002`
- **使用场景**：`p3-closeout-reader`｜收口前｜`skills/stage-close/SKILL.md` 第 1 节｜读到通用段与任务 5/6/7 表｜不把任务 1–4 列必验
- **Files / symbols**：`skills/stage-close/SKILL.md` 第 1 节 `:25` 后新增通用“前置任务联合复验”段；新增 `tests/contract/p3-prerequisite-reverify.test.mjs`；任务根 `quality/evidence/P3/prerequisite-reverify.md`；符号：前置任务联合复验段、`prerequisite-reverify.md`、ORACLE-P3-PREREQ
- **Action**：在 `stage-close` 第 1 节新增通用前置复验段，并在本任务证据表列任务 5/6/7 与真实入口读数。
  1. 在 stage-close `:25` 后新增**通用**段：按当前任务收口材料声明的实际依赖，逐项复验前置的最终报告与独立判词；逐项记录“报告值／独立判词值／结论（pass/incomplete/fail/unavailable）／原件指针／真实入口读数”，并为任务 5/6/7 各写一行总结论（任务 6 必须为 `not_passed`）；任一项未过，停该项相关结论，写“下游失效范围”和“修复 owner”；不拿其它项通过顶替；不重做前置、不改历史原件；不写死任何任务的编号名单。
  2. 任务 5/6/7 的具体名单只写本任务收口材料 `quality/evidence/P3/prerequisite-reverify.md`：任务 5、任务 6、任务 7；任务 1–4 只按本任务实际读取的供件抽核，不列为必验。
  3. 给真实入口：任务 5 用 `final-report.md` §二＋`quality/reviews/2026-11-27-002...`＋`node tools/cli/run-checks.mjs --task-path <任务5根> --workflow-root <当前工作树>` 的只读读数；任务 6 用 T014 `2026-11-29-001-final-report.md`＋`final-reader-verdict.md`＋`npx --no-install vitest run tests/contract/terminal-chain.test.mjs tests/contract/phase-acceptance-readback.test.mjs` 的只读读数；任务 7 用 `2026-12-04-730-stage-close-final-report.md`＋`P19/acceptance/verdict.md`＋`2026-12-04-491-task-level-gaps.json`＋任务根 `main-agent-cost.md`，成本入口不可用记 `unavailable`。入口不可用记 `unavailable` 与恢复条件，不拿摘要顶替；不跑会改旧任务的命令。
  4. 逐项复验并落表：任务 5 按 19 条 AC 逐项，记录“报告 18 pass”与逐项 17 pass 的冲突；任务 6 按 18 条 AC 与 25 行逐项，记录 `not_passed` 与 `AC-GATE-001=fail`；任务 7 按 P19 26 条与成本三字段逐项，记录 4/2/1/19 与三红。每条未过项写下游失效范围与 owner。
  5. 新增测试：读 stage-close 通用段，断“最终报告”“独立判词”“逐项”“真实入口”“停相关结论”“下游失效范围”“修复 owner”同处出现，并断通用段**不出现**“任务 5、6、7”固定名单；读本任务表，断三组、任务级总结论（任务 6 不为 pass）与未过 owner；用一份“未过项无 owner”的夹具断测试能点名。
- **Inputs**：`stage-close:25` 既有旧判据段；任务 5 报告 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-acceptance-20261126/quality/evidence/build-code/final-report.md` 与判词 `.../quality/reviews/2026-11-27-002-p9-ac18-ac19-judgment.md`；任务 6 报告 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/2026-11-29-001-final-report.md` 与判词 `.../quality/evidence/p6/final-acceptance/final-reader-verdict.md`；任务 7 报告 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-code/2026-12-04-730-stage-close-final-report.md`、判词 `.../quality/evidence/build-code/P19/acceptance/verdict.md`、缺口账 `.../2026-12-04-491-task-level-gaps.json`、成本账 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/main-agent-cost.md`；`research/001` 第 5/6/7 节；`decision-log.md:75`；`020:22,53`。
- **Outputs / failure**：输出 stage-close 通用段、任务 5/6/7 逐项复验表、测试；失败是把任务 1–4 也列必验、把 5/6/7 名单写进通用技能、只写“看过”、未过项无 owner、拿别的 pass 顶替、或重跑旧任务。
- **Boundary / DO NOT TOUCH**：不改任务 5/6/7 的报告与判词；不改 P1/P2 已写 stage-close 段；不新增第二份复验账本；不改 `decision-log.md`；不跑会改旧任务状态的命令。
- **Dependency**：none
- **Test tier / skill**：`contract` + 真实读取
- **Scenario / fixture or service**：读三组报告与判词；跑 `p3-prerequisite-reverify`；用“未过项无 owner”夹具断测试失败。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p3-prerequisite-reverify.test.mjs`
- **expected_exit**：`RED nonzero；GREEN 0`
- **RED target failure**：先建测试，在当前 stage-close 上跑：读不到“最终报告”“独立判词”“逐项”“真实入口”“下游失效范围”“修复 owner”，断言失败，退出非零（ORACLE-P3-PREREQ）。
- **GREEN oracle**：ORACLE-P3-PREREQ
- **Evidence**：`quality/evidence/P3/prerequisite-reverify.md`（逐项表）＋ `quality/evidence/P3/prerequisite-reverify-selfcheck.txt`
- **STOP / recovery**：任务 5/6/7 原件打不开、版本漂移、或未过项写不出 owner，停该项复验，记 `unavailable` 与恢复条件；不换路径、不拿摘要顶替。
- **Coverage limit**：只证三组报告与判词的逐项读取与阻断；不证旧任务本身已修复；不证任务 1–4 的全部结论。
- **Done**：stage-close 通用段齐且不含固定 5/6/7 名单；三组逐项表齐且每项有结论/原件/真实入口读数/未过 owner；测试绿；任务 1–4 只列抽核；`diff` 只含本任务写集。

### T003 — 经验落六入口，不另建台账

本卡把“经验进入原导航、工具、检查、标准、信息访问或验证入口”写进单元复盘，防止经验只留在复盘文件里。先做这一步，因为 T004 的经验落点表要以这六个入口为列。

谁在什么时候用：`p3-unit-author` 在写复盘时读 `skills/stage-reflection/SKILL.md`，写入六入口与下一读者。

- **Source / FR / AC**：`R-004`；`FR-P3-003`；`AC-P3-003`
- **使用场景**：`p3-unit-author`｜写复盘时｜`skills/stage-reflection/SKILL.md` 单元模式｜写入六入口与下一读者｜不新建台账
- **Files / symbols**：`skills/stage-reflection/SKILL.md` 的“单元模式：单元复盘记录” `:110-151`；新增 `tests/contract/p3-experience-landing.test.mjs`；任务根 `quality/evidence/P3/experience-landing.md`；符号：单元模式五问、`experience-landing.md`、ORACLE-P3-LANDING
- **Action**：在 `stage-reflection` 单元模式写入六入口经验落点判据，并产出本任务经验表。
  1. 在五问模板后加一段：每条经验必须落到六个既有入口之一——导航、工具、检查、标准、信息访问、验证；写清入口、下一读者、真实动作；六类都落不下写具名原因与 owner；不新建台账、清单、技能、阶段或第二份进度对象。
  2. 给每个入口一个现有锚：导航＝`AGENTS.md`/`skills/unit-kernel/references/pointer-index.md`；工具＝现有 CLI/runtime 入口；检查＝现有 checker/test；标准＝`specs/Principles/` 或域 README 五列表；信息访问＝`skills/stage-handoff/` 或证据指针；验证＝现有测试/oracle/验收协议。锚只作例子，不新造文件。
  3. 用本任务已发生的经验填 `quality/evidence/P3/experience-landing.md`：索引连号→检查（`p6-index-designed-set`）；small 证据回落→工具（`record-step-evidence.mjs`）＋检查（`p6-small-step-evidence`）；旧稿 24 缺口→检查（`check-stage-steps`＋`p6-breakdown-current-draft`）；发布包缺件→工具（两个 collector）＋检查（`p6-release-closure`）；七步 flags→信息访问（`step-consumer-design.md` 复制）＋验证（`p6-small-method-flags`）；spec-maker 专职写者矛盾→导航（11 步）＋标准（P5）。每条写下一读者与真实动作。
  4. 新增测试：读 stage-reflection 段，断六个入口名、下一读者、真实动作、“不另建台账”；读 `experience-landing.md` 断每条有入口/下一读者/真实动作；用一份“新建台账”夹具断测试能点名。
- **Inputs**：`stage-reflection:110-151` 现有五问与三组只读行；`:192` 的 norm-sync/Improvements 归口；P6 的 `09-noise.md`、P5/P6/P7 的实际修复点。
- **Outputs / failure**：输出六入口段、经验落点表、测试；失败是只写“已记录”、新建台账/清单/技能/阶段、六入口缺一、没有下一读者。
- **Boundary / DO NOT TOUCH**：不改五问模板与三组只读行；不改 `specs/Improvements.md` 的既有条目；不新建文件作为“经验台账”；不改 P7 的三份单元技能。
- **Dependency**：none
- **Test tier / skill**：`contract` + 文本
- **Scenario / fixture or service**：读 stage-reflection 段；跑 `p3-experience-landing`；用“新建台账”夹具断测试失败。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p3-experience-landing.test.mjs`
- **expected_exit**：`RED nonzero；GREEN 0`
- **RED target failure**：先建测试，在当前 stage-reflection 上跑：读不到“导航、工具、检查、标准、信息访问、验证”六入口与“不另建台账”，断言失败，退出非零（ORACLE-P3-LANDING）。
- **GREEN oracle**：ORACLE-P3-LANDING
- **Evidence**：`quality/evidence/P3/experience-landing.md`
- **STOP / recovery**：六类都落不下、或必须新建文件才能落，停 T003，写具名原因与 owner；不新建台账。
- **Coverage limit**：只证六入口段与本任务经验表；不证所有历史经验已归档；不证 P7 三份技能。
- **Done**：六入口段齐；经验表每条有入口、下一读者、真实动作；测试绿；无新建台账；`diff` 只含本任务写集。

### T004 — 本任务试点证据包与未验证项

本卡把前三条判据用在本任务真实卡上：跑已实施卡的 `gate_cmd`，读任务 5/6/7 原件，填七步回执表、经验表，记未验证项。这是 R5 的试点证据，不是重做前置任务。

谁在什么时候用：`p3-pilot-runner` 在试点收口时读 `quality/evidence/P3/`，写入试点证据包。

- **Source / FR / AC**：`R-005`；`FR-P3-004`、`FR-P3-005`；`AC-P3-004`、`AC-P3-005`
- **使用场景**：`p3-pilot-runner`｜试点收口时｜`quality/evidence/P3/` 证据包｜逐项打开四件/复验/经验/未验证｜不补造
- **Files / symbols**：任务根 `quality/evidence/P3/`（`card-completion/`、`prerequisite-reverify.md`、`experience-landing.md`、`pilot-seven-steps.md`、`unverified.md`、`p3-baseline.txt`）；新增 `tests/contract/p3-pilot-evidence.test.mjs`；不改生产文件；符号：`card-completion`、`pilot-seven-steps`、`unverified`、`p3-baseline`、ORACLE-P3-PILOT
- **Action**：在任务根 P3 证据目录产出试点证据包（每卡四件、5/6/7 表、经验表、七步回执、未验证项）并用合同测试读形状。
  1. 开工先写 `p3-baseline.txt`：`git status --porcelain` 与每个改动的 `sha256`；实施后只允许本卡写集相对基线新增，P5/P6/P7 既有未提交改动列入基线、不算 P3 越界。
  2. 对当前已实施且声明 `gate_cmd` 的卡逐卡跑其 `gate_cmd`，保存命令、cwd、退出码、原输出到 `quality/evidence/P3/card-completion/<P#>/<task>/`；P1/P2 未实施，记 `unavailable`＋owner，不补造输出。P5 命令：`npx --no-install vitest run tests/contract/p5-phase-card.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-step-merge.test.mjs`；P6 命令：`npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs tests/contract/p6-unit-minimum-line.test.mjs tests/contract/p6-release-closure.test.mjs tests/contract/p6-small-step-evidence.test.mjs tests/contract/p6-breakdown-current-draft.test.mjs tests/contract/p6-small-method-flags.test.mjs tests/contract/p6-index-designed-set.test.mjs`；P7 命令：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p7-unit-minimum-line.test.mjs tests/contract/p7-phase-method-single-source.test.mjs`。
  3. 确认 T002 的 `prerequisite-reverify.md` 每条有结论、原件指针、未过项的下游失效范围与 owner；不复制旧报告汇总句。
  4. 确认 T003 的 `experience-landing.md` 每条有入口、下一读者、真实动作。
  5. 写 `pilot-seven-steps.md`：逐步记录本任务七步的实际回执（命令/动作与原件路径）、卡点、返工、成本读数（缺字段写 `unavailable` 与 owner）与质量原件；某步未发生写 `unavailable`＋owner，不补造；效果结论只写观察范围，不写“已证明优于旧路线”。
  6. 写 `unverified.md` 四行：干净宿主、真实接续（陌生人续做）、第 5 层恢复演练、真实宿主启用（R1 面）；每行写 `unverified`、owner、恢复条件，不写 pass。
  7. 新增 `p3-pilot-evidence.test.mjs`：读证据包，断每张有 `gate_cmd` 的卡有四件且退出为 0（或缺席有 owner）、`prerequisite-reverify.md` 有三组、任务级总结论与未过 owner、`experience-landing.md` 每条有入口/下一读者/真实动作、`pilot-seven-steps.md` 有七步行与卡点/返工/成本字段、`unverified.md` 有四行且每行有 `unverified`/owner/恢复条件、`p3-baseline.txt` 差集不含 P3 写集外路径；缺一件测试红。
- **Inputs**：T001–T003 产物；P5/P6/P7 的 `gate_cmd` 与当前测试；任务 5/6/7 报告与判词；`decision-log.md:75`；`020:53`。
- **Outputs / failure**：输出试点证据包与测试；失败是用摘要代替原件、未验证写成 pass、缺任务 5/6/7 任一项、缺经验表、缺每卡四件、缺七步回执/卡点/返工/成本，或把未观察写成效果已达成。
- **Boundary / DO NOT TOUCH**：不改生产文件；不改任务 5/6/7 原件；不重跑旧任务；不把 `unavailable` 写成 pass；不新增第二份账本。
- **Dependency**：T001、T002、T003
- **Test tier / skill**：`contract` + 真实读取 + 人读回放
- **Scenario / fixture or service**：跑 P5/P6/P7 `gate_cmd`；读三组报告/判词；读证据包；跑 `p3-pilot-evidence`。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p3-pilot-evidence.test.mjs`
- **expected_exit**：`RED nonzero；GREEN 0`
- **RED target failure**：先建测试，在当前证据包（尚不存在）上跑：读不到 `card-completion/`、`prerequisite-reverify.md`、`experience-landing.md`、`pilot-seven-steps.md`、`unverified.md`，断言失败，退出非零（ORACLE-P3-PILOT）。
- **GREEN oracle**：ORACLE-P3-PILOT、ORACLE-P3-DELIVERY
- **Evidence**：`quality/evidence/make-decision/P3/spec-maker-p3/08-selfcheck.txt`（设计侧）；实施后的试点证据写入任务根 P3 证据目录（实施后生成，设计时不存在）
- **STOP / recovery**：任一卡未实施、任务 5/6/7 原件打不开、未验证项写不出 owner，停该项，记 `unavailable`/`unverified` 与恢复条件；不补造。
- **Coverage limit**：只证当前工作树已实施卡与三组报告/判词；不证 P1/P2 未实施卡；不证真实陌生人续做与真实宿主启用；不证效果优于旧路线。
- **Done**：`p3-baseline.txt` 已写；每张有 `gate_cmd` 的卡有四件且退出 0 或缺席 owner；三组复验表齐、任务级总结论齐且未过项有 owner；六入口表齐；七步回执表齐（缺项有 owner）；未验证四项 `unverified` 且有 owner/恢复条件；测试绿；差集只含本任务写集。

## 开工就绪表（五列，写卡人真跑）

本表命令于 2026-12-06T23:59+08:00 在仓库根实际运行；证据文件在任务根 `quality/evidence/make-decision/P3/spec-maker-p3/readiness/`。实施后按同名命令复跑，读数变化写进实施记录。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `readiness/01-git-root.output` | 机器 | T001 实施者；独立审查者复读 |
| `node --version` | 0 | `readiness/02-node-version.output` | 机器 | T001 实施者 |
| `test -f skills/run-phase/SKILL.md` | 0 | `readiness/03-run-phase-file.output` | 机器 | T001 实施者 |
| `test -f skills/stage-close/SKILL.md` | 0 | `readiness/04-stage-close-file.output` | 机器 | T002 实施者 |
| `test -f skills/stage-reflection/SKILL.md` | 0 | `readiness/05-stage-reflection-file.output` | 机器 | T003 实施者 |
| `test -f skills/spec-plan/templates/phase-template.md` | 0 | `readiness/06-phase-template-file.output` | 机器 | T001 实施者 |
| `grep -c "契约头承接" skills/run-phase/SKILL.md` | 1 | `readiness/07-run-phase-anchor.output` | 机器 | T001 实施者 |
| `grep -c "收口前把本次材料" skills/stage-close/SKILL.md` | 1 | `readiness/08-stage-close-anchor.output` | 机器 | T002 实施者 |
| `grep -c "单元模式：单元复盘记录" skills/stage-reflection/SKILL.md` | 2 | `readiness/09-reflection-anchor.output` | 机器 | T003 实施者 |
| `grep -c "完成条件要么可执行" skills/spec-plan/templates/phase-template.md` | 1 | `readiness/10-template-done.output` | 机器 | T001 实施者 |
| `test -f /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206/quality/evidence/research/2026-12-06-001-predecessor-delivery-audit.md` | 0 | `readiness/11-research-file.output` | 机器 | T002 实施者 |
| `test -f /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-closeout-20261206/quality/evidence/breakdown/2026-12-06-020-outline-skeleton.md` | 0 | `readiness/12-outline-file.output` | 机器 | T002 实施者 |

### 原输出（2026-12-06T23:59）

```text
$ git rev-parse --show-toplevel
/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206
EXIT:0
$ node --version
v24.14.0
EXIT:0
$ test -f skills/run-phase/SKILL.md; echo EXIT:$?
EXIT:0
$ test -f skills/stage-close/SKILL.md; echo EXIT:$?
EXIT:0
$ test -f skills/stage-reflection/SKILL.md; echo EXIT:$?
EXIT:0
$ test -f skills/spec-plan/templates/phase-template.md; echo EXIT:$?
EXIT:0
$ grep -c "契约头承接" skills/run-phase/SKILL.md
1
$ grep -c "收口前把本次材料" skills/stage-close/SKILL.md
1
$ grep -c "单元模式：单元复盘记录" skills/stage-reflection/SKILL.md
2
$ grep -c "完成条件要么可执行" skills/spec-plan/templates/phase-template.md
1
$ test -f /Users/Hugh/.../quality/evidence/research/2026-12-06-001-predecessor-delivery-audit.md; echo EXIT:$?
EXIT:0
$ test -f /Users/Hugh/.../quality/evidence/breakdown/2026-12-06-020-outline-skeleton.md; echo EXIT:$?
EXIT:0
```

### 当前基线测试（写卡人实跑，2026-12-06T23:59）

```text
$ npx --no-install vitest run tests/contract/p6-task-breakdown-mandatory.test.mjs ... p6-index-designed-set.test.mjs
Test Files  7 passed (7)
     Tests  22 passed (22)
EXIT:0

$ npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs ... p7-phase-method-single-source.test.mjs
Test Files  3 passed (3)
     Tests  20 passed (20)
EXIT:0

$ npx --no-install vitest run tests/contract/p5-phase-card.test.mjs ... p5-step-merge.test.mjs
Test Files  4 passed (4)
     Tests  16 passed (16)
EXIT:0
```

- 这三组是**当前工作树**的已实施卡基线，不是 T004 的试点原件；T004 要把每组的命令、cwd、退出与完整输出另存到 `quality/evidence/P3/card-completion/`，不拿本表顶替。
- P1/P2 的 `gate_cmd` 尚未有可跑测试（卡头标注未完成/旧方向）；T004 记 `unavailable`＋owner，不补造输出。

## 这一 Phase 怎么验收？

**主验收（一次真实使用回放）**：T004 的试点证据包收齐后，一个没参与写卡、没参与实施的人只读任务根 `quality/evidence/P3/`，按下面五条逐项打开：每张已实施卡的四件、任务 5/6/7 的逐项复验表、六入口经验表、七步回执、未验证四项、双路审原件。能逐项指出“原件在哪、结论是什么、未过项停哪条、owner 是谁”才算过；只能复述卡面或摘要不算。下面五条是这同一次回放的五个观察面，不另开五轮。

**验收 1（AC-P3-001，一次真实使用回放）**：拿一张已实施卡（如 P6/T001），按本卡 T001 的判据在卡完成时跑 `gate_cmd`，把命令、cwd、退出、原输出落到 `evidence_path`；另一个没参与的人只读这四件，能说出输出了什么、退出几、cwd 在哪；再把四件里的 `cwd` 删掉，`p3-card-completion-evidence` 必须点名缺件。当前基线：P6 七组 22 pass、P7 三组 20 pass、P5 四组 16 pass，命令与退出见上；完整输出待 T004 另存。

**验收 2（AC-P3-002，一次真实使用回放）**：拿任务 5、6、7 的最终报告与独立判词，按 T002 的表逐项读；读的人要能指出任务 5 报告“18 pass”与逐项 17 pass 的冲突、任务 6 `not_passed` 的具体行、任务 7 P19 的 4/2/1/19 与成本三红；每条未过项有下游失效范围与 owner。当前基线：三组原件已实际打开（见 `02-intake.md`）；逐项表待 T002 产出。

**验收 3（AC-P3-003，一次真实使用回放）**：拿本任务已发生的六条经验，按 T003 的六入口表各放一条；下一读者只读表，能说出“我去哪个原入口、打开哪个文件、做什么动作”；若把“检查”改成“新建台账”，`p3-experience-landing` 必须红。当前基线：六条经验已有真实修复点（P5/P6/P7 的测试与文件）；表待 T003 产出。

**验收 4（AC-P3-004，一次真实使用回放）**：T004 的试点包收齐后，独立读者只读 `quality/evidence/P3/`，能逐项打开每卡四件、三组复验表、六入口表、七步回执、未验证四项；把 `unverified.md` 的“真实宿主启用”改成 `pass`，`p3-pilot-evidence` 必须红。

**验收 5（AC-P3-005，交付物与写集）**：本卡、`spec-delta.md`、索引行草案、同源与异源审查原件、陌生人原答、机械自检、单元复盘、人话卡齐；`git diff --name-only` 只含本卡写集；异源不可用记 `unavailable`，不记 pass。

### 验收 1：T004 试点证据包（主验收）

- **怎么验**：`node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206/specs/delivery-quality-closeout-20261206 --stage=make-decision`；再按本卡 T004 的 `p3-pilot-evidence` 读证据包。
- **测试数据从哪来**：`quality/evidence/make-decision/P3/spec-maker-p3/readiness` 的 12 条就绪输出；任务 5/6/7 的最终报告与判词；P5/P6/P7 当前 `gate_cmd`。
- **怎样算通过**：`quality/evidence/make-decision/P3/spec-maker-p3/08-selfcheck.txt` 的“检查 3/4”读数；T004 的 `p3-pilot-evidence` 绿；未验证四项写 `unverified` 且每行有 owner/恢复条件。
- **证据是哪一份**：`quality/evidence/make-decision/P3/spec-maker-p3/`；实施后另存任务根 P3 证据目录。
- **谁判**：`p3-stranger`（未参与写卡的独立读者）；实施侧由 run-phase 第 8 步的独立审查者判。
- **什么条件停手**：证据包缺件、任务 5/6/7 原件打不开、未过项无 owner、未验证写成 pass、或 `p3-pilot-evidence` 红时停 T004，不派实施。
- **反例（必红）**：把 `unverified.md` 的“真实宿主启用”改成 `pass`，`p3-pilot-evidence` 必须红；把任务 6 的 `not_passed` 写成 `pass`，复验表断言必须红。

### 每条 AC 四件

| AC | 状态 | 需求 | 通过条件 | 失败条件 | 反例 | 证据 |
| --- | --- | --- | --- | --- | --- |
| AC-P3-001 | pass | R4 | 每卡当场测试四件：run-phase 第 9 步与 Phase 模板 `Done` 各含“卡完成时当场跑 `gate_cmd`”“Phase Done 前只逐任务核件”“`argv`/`cwd`/退出码/原始输出落 `evidence_path`”“退出 0 且原输出满足通过判据”；`p3-card-completion-evidence` 绿；T004 每张已实施卡有四件且退出 0 | 只写“已跑”或“已完成”；只给阶段末汇总；把阶段末统一重跑当卡完成证据；四件缺一仍记 Done；四件齐但退出非零/失败签名/空输出仍记 Done；改了第 2/5 步既有 capture | 把“第 5 步跑过一次”当“卡完成时跑过”→ 测试红；只留一张阶段末重跑件 → 测试红；四件齐但 exit=1 → 不得 Done | 两个技能正文；测试输出；T004 每卡四件原件 `quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md` |
| AC-P3-002 | pass | R4 | 前置 5/6/7 逐项复验与阻断：stage-close 第 1 节有通用“前置任务联合复验”段，按当前任务声明的实际依赖读最终报告与独立判词；本任务 5/6/7 名单在 `quality/evidence/P3/prerequisite-reverify.md`；逐项表每条有报告值／判词值／结论／原件指针／真实入口读数；任务 5/6/7 各有一行总结论（任务 6 为 `not_passed`）；未过项有下游失效范围与修复 owner；`p3-prerequisite-reverify` 绿 | 把任务 1–4 也列为必验；只写“看过”；未过项无 owner；拿别的 pass 顶替；重做前置；把 5/6/7 名单写进通用技能当所有任务的固定名单；入口不可用仍记 pass | 任务 5 只抄“18 pass”不做逐项 → 表缺项 → 测试红；任务 6 写“后续门测试通过所以 pass” → 失败；通用技能出现“任务 5、6、7”固定名单 → 失败 | stage-close 通用段；T002 复验表；任务 5/6/7 原件与入口读数 |
| AC-P3-003 | pass | R4 | 经验六落点不另建台账：stage-reflection 单元模式含“导航、工具、检查、标准、信息访问、验证”六入口、下一读者、真实动作、不另建台账；`p3-experience-landing` 绿；测试读 `experience-landing.md` 断每条有入口/下一读者/真实动作 | 只写“已记录”；新建台账/清单/技能/阶段；六入口名缺一；没有下一读者 | 写“经验已记录在复盘文件” → 无入口无读者 → 测试红 | stage-reflection 段；经验表；测试 `quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md` |
| AC-P3-004 | pass | R5 | 本任务试点证据包与未验证项：`quality/evidence/P3/` 有每卡四件（含退出 0 与通过判据）、任务 5/6/7 逐项复验表、经验表、七步真实回执表、未验证四项；`p3-pilot-evidence` 绿；每项写 `unverified`、owner、恢复条件 | 用摘要代替原件；未验证写成 pass；缺任务 5/6/7 任一项；缺经验表；缺七步回执/卡点/返工/成本；把未观察写成效果已达成 | 只写“陌生人续做未做”不写 owner → 测试红；把宿主启用写成 pass → 失败；七步表只写“已走完”无逐步回执 → 失败 | 证据包；测试；未验证表；七步回执表 |
| AC-P3-005 | incomplete | R4/R5 | 交付物、写集与双路审：P3 卡、`spec-delta.md`、索引行草案、同源与异源审查原件、陌生人原答、机械自检、单元复盘、人话卡齐；`git status --porcelain`＋内容哈希相对 `p3-baseline.txt` 的差集只含本卡写集；异源有真实外部独立审查原件（至少一路异族 `completed` 语义结果）并逐条处置 findings | 任一件缺；异源记“跳过”；同源冒异源；异源 `unavailable`/failed/空结果却记 pass；改了 `spec.md`/`index.md`/`decision-log.md` 正文 | 只给审查结论不给原件 → 失败；异源 unavailable 仍写 AC pass → 失败；改了 `phases/index.md` → diff 越界 | 文件路径；审查 JSON；原答；selfcheck；reflection |

## 首卡纵切

**公开入口**：`phases/P3-verify-prerequisites.md` 与它引的 `quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md#appendix-p3-1`。
**装配点**：`skills/run-phase/SKILL.md:334`、`skills/spec-plan/templates/phase-template.md:1173`、`skills/stage-close/SKILL.md:25`、`skills/stage-reflection/SKILL.md:110-151`。
**调用者**：每卡执行者、阶段收口者、单元作者、下一读者。
**可见结果**：每卡完成有四件；任务 5/6/7 有逐项结论与阻断；经验有六入口与下一读者；试点包可回读；未验证项如实。
**失败信号**：只写“已完成”没有四件；任务 5 抄“18 pass”；任务 6 拿后续门测试治愈；任务 7 成本填 0；经验只写“已记录”；新生台账；陌生人续做写 pass。

首卡六项：

1. **目标**：见“这一 Phase 交出什么”。
2. **操作**：T001 每卡四件 → T002 前置 5/6/7 → T003 经验六入口 → T004 试点证据包。
3. **成立条件**：基线 `af4dd907`；P5/P6/P7 已交付同文件/测试；P1/P2 未实施时 T004 记 `unavailable`；任务 5/6/7 原件可读；外部审查入口可用或记 `unavailable`。
4. **成败信号**：见“开工就绪表”与“每条 AC 四件”；含一条必须失败的坏例——故意把任务 6 的 `not_passed` 写成 `pass`，`p3-prerequisite-reverify` 或 `p3-pilot-evidence` 必须红；故意把“真实宿主启用”写成 `pass`，`p3-pilot-evidence` 必须红。
5. **真跑或替代边界**：写卡人真跑 12 条只读命令与三组基线测试；真实审查与陌生人回放另交原件；未跑真实实施，不宣称实施通过；P1/P2 未实施、真实陌生人续做、真实宿主启用记 `unavailable`/`unverified`。
6. **执行者与原件**：T001–T004 实施者；原件落任务根 `quality/evidence/P3/` 与 `quality/evidence/make-decision/P3/spec-maker-p3/`。

## 回读契约

回读者只沿卡内指针读，不翻会话、不猜符号。最小输出六项：

1. 这一 Phase 独立交付什么结果：每卡四件、任务 5/6/7 逐项复验与阻断、经验六入口、试点证据包与未验证项。
2. 第一处要读的文件与符号：`skills/run-phase/SKILL.md` 第 9 步“契约头承接”；第一处要改的路径：`:334` 段与 `phase-template` 的 `Done`。
3. 目标测试在实现前为什么必须失败：`p3-card-completion-evidence` 现在读不到“逐任务重跑 + 四件 + 不得记 Done”，必须先红；失败信号是 `grep` 该句为 0。
4. 写集边界：见“写集与文件归属”；共享路径按 P1→P2→T002、P5→T001 串行；越界停在 `git diff --name-only` 多出的路径。
5. 缺什么输入、谁补、恢复条件：P1/P2 实际交付归其执行者；任务 5 的“18 pass”归任务 5 报告作者/独立判者；任务 6 新终判归任务 6 独立判者；任务 7 成本归任务 7 收口执行者；provider 不可用归审查执行者。
6. 回退时保留哪些无关工作和原始失败：旧正文在 git 历史；旧审查原件不覆盖；只 revert 本次写集；任务 5/6/7 原件只读。

三句：

- **为什么这条能解决**：把“完成自述”换成“卡完成时四件”，把“前置只写完成”换成“5/6/7 逐项报告＋判词＋阻断”，把“经验留在复盘”换成“六入口＋下一读者”，再用本任务试点证据包验。
- **对应原问题/FR**：R4 的每卡验证、联合复验与经验落点；R5 的本任务试点；FR-P3-001 至 005。
- **残余/未闭环**：P1/P2 未实施；任务 5/6/7 旧报告冲突不由本包修；真实陌生人续做与真实宿主启用未做；效果比较未观察。

**真实消费者读回**：下一消费者＝本任务收口者与下一任务作者；用的动作＝打开 `quality/evidence/P3/prerequisite-reverify.md` 与 `experience-landing.md`；读回的原件＝本卡“每条 AC 四件”与 T004 证据包。**当前未实际读回**（P3 尚未实施，收口者与下一作者未接手）；owner＝P3 实施者/主会话；恢复条件＝他们接手时按上述路径读回并在回执里记原答。记 `incomplete`，不写“已说明”。

## 审查分工

- **设计侧（本实例）**：规格增量＋十一格卡＋意图翻译已由本实例自派同源一份与异源一份，合同用 `skills/wh-review/contracts/spec-maker.md`（身份 `stage=make-decision`、`review_track=detail`、`surface=unit/spec-maker`、`unit=spec-maker`）；原件落 `quality/evidence/make-decision/P3/spec-maker-p3/review/`。异源不可用记 `unavailable` 与 owner，不记 pass。
- **Phase 卡**：由没参与写卡的陌生人按首卡六项＋内核五问回读，原答落 `stranger-replay/`；同一对象不开第二轮整卡审。
- **实施侧（T004 之后）**：按 run-phase 第 8 步自派独立审查与独立测试；本卡不另加审查轴。
- **任务 5/6/7**：只读其报告与判词，不重审旧任务；旧判词原样保留。

## 风险与回退

- **风险 1**：只改文字不落地，执行者仍可自述 Done。恢复＝T001 测试断“卡完成时跑 + 只逐任务核 + 退出 0/通过判据 + 不得记 Done”，T004 用真实卡原件证；回退点＝两个技能各一次提交。
- **风险 2**：stage-close 是 P1/P2 之后的第三写者，P1/P2 当前字节未定。恢复＝T002 开工前重读 P1/P2 当前字节；冲突回 P1/P2 写主，不覆盖。
- **风险 3**：任务 5/6/7 原件打不开或版本漂移。恢复＝记 `unavailable` 与 owner，不换路径、不拿摘要顶替。
- **风险 4**：外部审查 provider 不可用。恢复＝记 `unavailable` 与恢复条件；AC-P3-005 保持 `incomplete`，不记 pass，不拿同源冒异源。
- **回退点**：T001–T004 各自独立提交；旧正文在 git 历史；旧审查原件不覆盖。

## 下一消费者

本任务收口者：读 T002 的 5/6/7 复验表与 T003 的经验表，在收口时按 `skills/stage-close/SKILL.md` 的新段逐条核，不重做前置。
下一任务作者：读 T001 的四件判据与 T003 的六入口，开工时按同一判据跑第一张卡。
包 4 作者：只读本卡判据，不改本卡实现；发现小改动整链问题交变更清单。
主会话：用户确认本卡后再派 run-phase；未确认不派工。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`quality/evidence/make-decision/P3/spec-maker-p3/spec-delta.md#appendix-p3-1`（设计草案；主会话并入后为 `spec.md#appendix-p3`）
- **写入集**：`skills/run-phase/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/stage-close/SKILL.md`、`skills/stage-reflection/SKILL.md`、`tests/contract/p3-card-completion-evidence.test.mjs`、`tests/contract/p3-prerequisite-reverify.test.mjs`、`tests/contract/p3-experience-landing.test.mjs`、`tests/contract/p3-pilot-evidence.test.mjs`
- **依赖**：`P1、P2`（任务根报告/交接/授权；未交付时只限制对应证据，T004 记 unavailable）
- **消费者**：每卡执行者、前置复验者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p3-card-completion-evidence.test.mjs tests/contract/p3-prerequisite-reverify.test.mjs tests/contract/p3-experience-landing.test.mjs tests/contract/p3-pilot-evidence.test.mjs`
- **oracle**：ORACLE-P3-CARD-EVIDENCE；断言位置：tests/contract/p3-card-completion-evidence.test.mjs:1（实施时创建）；设计时人读协议；判者角色 p3-same-source
- **evidence_path**：`quality/evidence/make-decision/P3/spec-maker-p3/08-selfcheck.txt`
- **STOP**：只写“已完成”没有四件、任务 5/6/7 未过项无 owner、经验新建台账、未验证写成 pass、改共享正本、测试未同批更新时停对应任务；不改判据求绿。
- **覆盖 AC**：AC-P3-001、AC-P3-002、AC-P3-003、AC-P3-004、AC-P3-005
- **Done**：每卡四件判据、5/6/7 逐项复验与阻断、经验六入口、试点证据包与未验证项齐；四个合同测试绿；双路审与陌生人回放原件齐；未取得项按 STOP 记 owner。
