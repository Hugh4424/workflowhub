# Phase P7 — 其它三单元与 make-decision 本体（R16、R17、R18、R19）

> 状态：**已实施；逐 AC 结论见卡内状态列与任务证据。** 2026-12-07 收口。
> 行号读于 2026-12-06T22:16 的 P5 工作树字节；开工前用 `grep -n` 按节名重定位，节名优先于行号。
> 本卡只覆盖包 7；包 5 的 spec-maker 正文、包 6 的 task-breakdown 与内核最低线、包 4 的小改动整链不在本卡写集。

本文件写给本 Phase 的实施者、独立审查者与下一位读流程的人。
读完要能指出：先改哪一处、按什么命令判、哪里会红、红后回哪里、谁先写谁接手。

## 为什么现在做，依据是什么？

decision-maker 自称「普通任务和复杂任务都用」（`skills/decision-maker/SKILL.md:168`），但用户 R16 已定它只在复杂任务使用。
make-decision 的六类派发只答 decision-maker（`workflows/make-decision/SKILL.md:398-427`），普通路线自存一份六类（`flows/normal/SKILL.md:67-86`），
planning 正文说 task-maker、步骤表却说 decision-maker（`flows/planning/SKILL.md:85`、`steps.json:118`）。
phase-maker 的首卡方法与回读六项只在它一处，但「正文只在这里、别处只读指针、不得复制」没有写成归属句；
task-maker 的分节审查没有内核最低线落点，也没有陌生人首步回放。三份单元还留着 P6 量出的 61／5／7 行噪音。
结果：同一个任务按谁派活得到不同单元，四条路线的质量项不一致，读者仍要现场裁决。

- **结果**：一份覆盖四单元、按任务与产物判定、逐路线落点的派发节；decision-maker 只在复杂；phase-maker 方法正文一处；task-maker 分节审查有落点且完成信号同一最低线；三份单元噪音清零。
- **非目标**：不合并四个单元，不删专业判据；不改包 5 的 spec-maker 正文与包 6 的 task-breakdown；不改包 4 的小改动整链与 R14 归属；不改 decision-log 正文；不改历史原件；不新增检查器、负例、阶段或第二套账；不直接写 `spec.md`。
- **与其它 Phase 的区别**：P5 改 spec-maker 与路线归属；P6 改 task-breakdown、内核最低线与索引；P7 改 decision-maker／phase-maker／task-maker 与 make-decision 派发节；P4 做小改动整链验收。
- **依据**：`decision-log.md:250-285`（包 7 原始需求与意图表）；`:87`（包目录）；`020-outline-skeleton.md:16,34,46`（包 7 边界、验收草案与未解项）；`spec.md` 的包 5 增量；`quality/evidence/make-decision/P6/spec-maker-p6/09-noise.md` §3.4–3.6；本轮 `spec-delta.md`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-016 | decision-maker 改造：只在复杂任务使用 | `decision-log.md:253` | 普通与小改动由 spec-maker 做方案设计与收敛；decision-maker 只在复杂；它的产物与完成信号同一最低线 | 复杂/普通/小改动主会话｜派包时｜decision-maker 与派发节｜能按路线说清谁收敛｜不取消单元、不继续做半套 | T001、T002 的验收 |
| R-017 | phase-maker 改造：首卡纵切与回读六项的归属写清 | `decision-log.md:254` | 方法正文留一处；spec-maker 与 phase-maker 共用一份指针；专业判据保留 | build-plan 与普通/小改动执行者｜写 Phase 卡时｜phase-maker 三节与 spec-maker 第 7 步｜能说出正文在哪、指针在哪｜不整段抄第二份 | T003 的验收 |
| R-018 | task-maker 改造：分节审查与完成信号与其它三单元同一最低线 | `decision-log.md:255` | 分节审查有落点；八件最低线有落点；陌生人回放不缺席；专业判据保留 | 任务节作者与审查者｜交下一包前｜task-maker 分节审查节｜能按八件逐项核｜不改任务卡形状 | T004 的验收 |
| R-019 | make-decision 本体改造：派发节覆盖四单元并按任务判定 | `decision-log.md:256` | 一份派发节；按任务与产物判单元；四条路线共用四项质量项；方向审在 task-breakdown 后、异源审在设计后 | 四条路线主会话｜派活时｜根 `#six-class-dispatch`｜只读一处就能派｜不只改派发节 | T001、T005 的验收 |

## 本 Phase 交出什么？

- **本 Phase 结果**：一份四单元、四路线、四项质量项的派发节；decision-maker 路线声明与最低线落点；phase-maker 方法归属句与最低线落点；task-maker 八件落点与陌生人回放；三份单元噪音删减；三组新合同测试与 `p4-unit-roles` 同批更新；本卡、spec 增量草案、索引行与双路审原件。
- **改动前**：decision-maker 写「普通和复杂都用」；派发节只答一个单元；normal 自存一份六类（P5 已交付 11 步）；planning 正文与步骤表相反；phase-maker 无归属句；task-maker 无最低线与回放；三份噪音 73 行。
- **改动后**：decision-maker 只在复杂；派发节一份覆盖四单元；normal 只留路线差异；planning 统一 task-maker；phase-maker 方法正文一处；task-maker 八件齐；三份噪音清零。
- **与相邻 Phase 的边界**：P5 未交付前不开工（spec-maker 指针与路线归属）；P6 未交付内核最低流程件前不开工（最低线指针悬空）；P7 不改小改动第 3/4 步旧薄收敛（包 4）；包 4 消费本卡的派发节与质量项表。
- **主要风险**：只改派发节不改单元；六类被抄成四份；删噪音删掉真实判据；planning 改动碰 `p4-unit-roles` 旧断言；P6 未交付导致最低线指针悬空。
- **下一步**：用户确认本卡后，由 run-phase 按依赖序 T001→T002→T003→T004→T005 实施；T001 先落派发节与路线差异，T002–T004 再改三个单元，T005 收口。

## 写集与文件归属

| 路径 | 三态 | 谁先写 | 谁接手 | 依据 |
| --- | --- | --- | --- | --- |
| `workflows/make-decision/SKILL.md` | MODIFY | T001（新 `## 六类派发口径（四单元唯一一份）`、`:23`、`:209`、`:398-427` 旧六类迁出） | 无（后续只读核对） | FR-P7-004/005/006 |
| `workflows/make-decision/flows/normal/SKILL.md` | MODIFY | T001（六类改为指针＋路线差异、`:73` 12→11 步） | 无 | FR-P7-004/005 |
| `workflows/make-decision/flows/planning/SKILL.md` | MODIFY | T001（`:85` 删专职 prd 写者，改 task-maker 同一执笔） | 无 | FR-P7-004/005 |
| `workflows/make-decision/flows/planning/steps.json` | MODIFY | T001（`task-convergence` 首句 decision-maker→task-maker；不改 `skill` 字段） | 无 | FR-P7-004 |
| `skills/decision-maker/SKILL.md` | MODIFY | T002（路线声明、最低线落点、陌生人回放、噪音） | 无 | FR-P7-001 |
| `skills/phase-maker/SKILL.md` | MODIFY | T003（方法归属句、最低线落点、噪音） | 无 | FR-P7-002 |
| `skills/task-maker/SKILL.md` | MODIFY | T004（八件落点、陌生人回放、噪音） | 无 | FR-P7-003 |
| `tests/contract/p7-dispatch-routes.test.mjs` | **NEW** | T001 | 无 | AC-P7-004/005/006 |
| `tests/contract/p7-unit-minimum-line.test.mjs` | **NEW** | T002（decision-maker 断言） | T004（追加 task-maker 断言，开工前重读 T002 当前字节） | AC-P7-001/003 |
| `tests/contract/p7-phase-method-single-source.test.mjs` | **NEW** | T003 | 无 | AC-P7-002 |
| `tests/contract/p4-unit-roles.test.mjs` | MODIFY（跨包冻结断言） | T001（`:56` planning 期望 decision-maker→task-maker；small 的 interim 不动）；**须先取得 P4/P5 owner（主会话）书面交回**，未交回则 planning 记 `incomplete`，不硬改 | 无 | AC-P7-004 |
| `specs/delivery-quality-closeout-20261206/phases/P7-other-units-and-make-decision.md` | **DO NOT TOUCH** | 本卡作者 | 无 | 卡本身 |
| `specs/delivery-quality-closeout-20261206/phases/index.md` | **DO NOT TOUCH** | 本卡作者已写 P7 行 | T005 只读核对，不改行 | 索引行与卡头写集一致 |
| `specs/delivery-quality-closeout-20261206/spec.md` | **DO NOT TOUCH** | 包 6 实例持笔 | 主会话在包 6 之后串行并入本卡引用的 `spec-delta.md` | 包 7 不直接写 spec |
| `specs/delivery-quality-closeout-20261206/decision-log.md` | **DO NOT TOUCH** | 写主 | 写主 | 只读，不改正文 |
| `workflows/make-decision/flows/small/SKILL.md`、`flows/small/steps.json` 第 3/4 步 | **DO NOT TOUCH** | 包 4 作者 | 包 4 | 旧薄收敛去留归包 4；P7 只在派发节标 interim |

共享路径：`tests/contract/p7-unit-minimum-line.test.mjs` 由 T002→T004 串行；T004 开工前重读 T002 当前字节。其余文件各只有一个写者。

## 任务卡

### T001 — 四单元派发节与四路线差异

本卡先把 make-decision 的派发节从「只答 decision-maker」改成唯一一份四单元判据，再把 normal／planning 的重复或相反口径收成指针与差异。
先做这一步，因为 T002–T004 的单元正文都要指向这一节。

- **Source / FR / AC**：`R-016`、`R-019`；`FR-P7-004`、`FR-P7-005`、`FR-P7-006`；`AC-P7-004`、`AC-P7-005`、`AC-P7-006`
- **Files / symbols**：`workflows/make-decision/SKILL.md`（`:23`（改为只指派发节）、`:209`（保留并指向派发节）、`:398-427` 的旧六类整段迁出；`:429` 起方案卡/冷读追加要求不动；新节放在 `## 方法` 的 15 步之后、`## 使用技能与执行分工` 之前）；`workflows/make-decision/flows/normal/SKILL.md:69-86`；`workflows/make-decision/flows/planning/SKILL.md:85`；`workflows/make-decision/flows/planning/steps.json:118`；新增 `tests/contract/p7-dispatch-routes.test.mjs`；改 `tests/contract/p4-unit-roles.test.mjs:56`；新增基线文件 `quality/evidence/make-decision/P7/spec-maker-p7/p7-baseline.txt`（T001 开工前 `git status --short`）与 `p7-baseline.sha256`（所有改动/未跟踪文件的内容哈希；任务根证据区，不进仓写集，供 T005 差集）；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：按下列步骤改正文、测试与交付证据。
  1. 新节含四张表：①四单元判定表（单元｜要交的产物｜适用路线｜方法与正文归属｜完成信号）；②四路线表（路线｜步骤与派谁｜方向审｜异源审｜四项质量项落点）；③四项质量项表（派发｜双路审｜完成信号｜陌生人回放，逐路线写落点）；④六类问答（派几个、什么时候派、能不能并行、上下文谁准备、审查谁触发、谁向用户提问），每类对四单元各答一次。
  2. 写死判定顺序：先按要交的产物判单元，再按路线收窄；同一产物在本路线只派一个单元；不按当前是谁派活。
  3. 复杂块只列 decision-maker（收敛）与 phase-maker（build-plan 的规格与 Phase）两个作者槽，保留「本路线不派 spec-maker」排除句；普通块只列 spec-maker；小改动块写目标态 spec-maker 并标第 3/4 步旧薄收敛 interim＋owner 包 4；规划块只列 task-maker，不产 spec/Phase。
  4. 写清方向审在 task-breakdown 第 9 条的最后一段：拆包结果已完整展示之后、逐包收敛之前（P6）；异源审逐路线写：普通/小改动在规格增量定稿后、Phase 设计前（spec-maker 第 6 步）；复杂在 decision-maker 卡后（第 6 步）与 phase-maker 的 Phase 卡设计后；规划在 task-maker 任务节写成后。列里指向这些真实节；测试读 task-breakdown 第 9 条的展示段/方向审段与四条路线实际步骤，逐路断言方向审在拆包展示后且逐包收敛前、异源审在对应设计步骤后，不只核文字。
  5. step 9 只留一句「派发口径只读 `#six-class-dispatch`」，旧六类正文迁出，不复制两份。
  6. normal 删本地 `<a id="six-class-dispatch"></a>`，六类改成「只读 `workflows/make-decision/SKILL.md#six-class-dispatch`；本路线差异：第 4/5 步同一 spec-maker 实例」；P5 已交付 11 步，保留不动，并断 normal 本地无该 id。
  7. planning 先核「专职 prd 写者」是否有真实消费者：有则保留为 task-maker 内部写者（不是第五单元），没有则改「task-maker 同一执笔」；`steps.json:118` 首句改「派遣子代理执行 task-maker 技能进行逐任务卡收敛」；两种情况下 `prd.md`、`tasks/`、附录 B 覆盖行三处产物说明**不能删**，测试断「只改作者名但产物缺失」为红。
  8. 新测试断：四单元名、按产物判定句、四路线、四质量项、六类各含四单元、复杂块无 spec-maker 作者位、normal 本地无 `#six-class-dispatch` id 且指回根节、P5 的 11 步保留、planning 正文与步骤表都是 task-maker 且三处产物说明仍在、方向审/异源审指针可解析到真实节、读 task-breakdown 第 9 条展示段/方向审段与四路线实际步骤并逐路断言顺序（含 normal 第 4 步实际作者槽不是 decision-maker）、small 行有 interim＋owner。`p4-unit-roles:56` 的 planning 期望改 task-maker；small 期望保持到包 4。
- **Inputs**：R16/R19 四件；`020` 骨架包 7 验收草案；当前四份路线正文与步骤表；P5 的复杂路线句（`workflows/make-decision/SKILL.md:209`）与 `p5-route-attribution` 的断言。
- **Outputs / failure**：输出一份四单元派发节与三处路线差异；失败是仍只答一个单元、六类被复制、复杂块出现 spec-maker 作者位、planning 两处仍相反、normal 仍自存完整六类或无根指针。
- **Boundary / DO NOT TOUCH**：不改四单元技能正文（T002–T004）；不改小改动第 3/4 步；不改 build-plan/build-prd/build-code 的六类；不加 `skill` 字段到 planning steps；不新增检查器。
- **Dependency**：`none`（实施顺序在 P5、P6 之后）；planning 改动需 P4/P5 owner（主会话）对 `p4-unit-roles:56` 的书面交回，未交回则 planning 记 `incomplete`，不硬改
- **Test tier / skill**：`contract`
- **Scenario / fixture or service**：读根派发节、三份路线正文与 planning steps；`p7-dispatch-routes` 按表格行与复杂块断言；`p4-unit-roles` 跑 planning 一条。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p4-unit-roles.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/make-decision-flows.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先建测试，在当前正文上跑：根派发节只有 decision-maker，四单元表与四路线表读不到；normal 仍自存完整六类；planning 的 `task-convergence` 首句仍是 decision-maker；`p7-dispatch-routes` 与 `p4-unit-roles` 失败。创建文件前的「no test files found」不算 RED（对应 ORACLE-P7-DISPATCH 失败）。
- **GREEN oracle**：ORACLE-P7-DISPATCH、ORACLE-P7-QUALITY、ORACLE-P7-COMPLEX
- **Evidence**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`（实施后由 run-phase 追加）
- **STOP / recovery**：仍只答一个单元、复杂块出现 spec-maker 作者位、planning 两处仍相反、或 normal 仍自存完整六类，停 T001，回本卡作者改判据；不跳过直接做 T002。
- **Coverage limit**：只证正文有表与断言，不证真实主会话按表派活；真实派发证据归 T005 的 run-checks 与本卡外的真实任务。
- **Done**：四单元表、四路线表、四质量项表、六类各答四单元；复杂块两作者槽；normal 指针＋11 步；planning 正文与 steps 同指 task-maker；新测试绿；`p4-unit-roles` 绿；`git diff --name-only` 只含本任务写集。

### T002 — decision-maker 只在复杂并补最低线

本卡把 decision-maker 从「普通和复杂都用」收到「只在复杂」，并把它的完成信号接到内核最低线；同时按 P6 清单删掉 25 处纯指针与 61 行噪音。
没有这一步，派发节写「只在复杂」也会被单元正文否掉。

- **Source / FR / AC**：`R-016`；`FR-P7-001`、`FR-P7-007`；`AC-P7-001`、`AC-P7-007`
- **Files / symbols**：`skills/decision-maker/SKILL.md`（frontmatter description、`:25`、`:75-79` 什么时候用、`:168`、`:606`、`## 角色` 与 `## 收尾` 之间新增最低线节）；新增 `tests/contract/p7-unit-minimum-line.test.mjs`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：按下列步骤改正文、测试与交付证据。
  1. description 与「什么时候用」写「只在复杂路线使用；普通与小改动由 spec-maker 做方案设计与收敛，本技能不接」；改 `:167-172` 的「适用条件」与「轻档」：只在复杂路线使用；轻档是复杂路线内的轻量模式，不是普通/小改动的替代；删 `:168` 的「普通任务和复杂任务都用」。
  2. `:606` 改为「复杂路线十一格卡与十项只由本技能产出」；`:25` 的「第 11 步双路审」改为它真实的第 5、6 步。
  3. 新增「单元最低流程件落点」节：八件逐项给本单元落点（意图门→第 1 步不合格即停；收敛→第 2–4 步；产物→十一格卡与日志十项；双路审→第 5、6 步；陌生人回放→卡定稿后另给没参与写卡、没看过本包证据的新上下文答内核五问；机械自检→第 8 步脚本自检；落正本→第 7 步日志；单元复盘→第 8 步收尾）。八件名与顺序与 phase-maker、task-maker 的落点表一致；五问原文只读 `skills/unit-kernel/SKILL.md#单元最低流程件`。
  4. 以 `09-noise.md` §3.4 原文为唯一清单（本卡只给定位提示，开工前逐条重读原文并用内容标识定位）：删 20 个纯指针节、5 句散指针、重复框句 `:17/:18`、`:29-30`、`:32`；73 行是噪音测量行数，不是删除行数；删前逐条在它声称的第 N 步 `grep` 到同一规则；grep 不到就停删记缺口，不改写空指针；保留 `## 角色`、`## 收尾` 的三件与四动作、`## 与原则的对应`。
  5. 新测试断：正文有「只在复杂路线使用」；无「普通任务和复杂任务都用」；`grep -c '本节只留这一行指针'`=0；有最低线八件与五问指针；`:606` 有「复杂路线」限定；三份单元的八件名同一组。
- **Inputs**：R16 四件；`decision-log.md:253`；P6 `09-noise.md` §3.4；内核最低线节（P6 交付）；P5 的 R6 路线判据。
- **Outputs / failure**：输出路线声明、八件落点与删后正文；失败是仍写通用、仍有无条件「只由本技能」、指针删后锚断、五问缺失。
- **Boundary / DO NOT TOUCH**：不改 decision-maker 的八步流程语义；不改 `## 角色` 的强制定位句与派发义务；不改 `## 与原则的对应`；不新增文件。
- **Dependency**：`T001`（派发节先写「只在复杂」的路线槽）
- **Test tier / skill**：`contract` + 文本
- **Scenario / fixture or service**：读 decision-maker 全文与删后 `grep`；`p7-unit-minimum-line` 断路线、八件、五问、指针清零。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-unit-minimum-line.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先建测试，在当前正文上跑：读到「普通任务和复杂任务都用」，读不到「只在复杂路线使用」与「单元最低流程件」，退出非零（对应 ORACLE-P7-DECISION-ONLY 失败）。
- **GREEN oracle**：ORACLE-P7-DECISION-ONLY
- **Evidence**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`
- **STOP / recovery**：仍写通用、五问缺失、或删后某条被删规则在对应步骤 `grep` 不到，停 T002；改写为一句指针，不硬删、不新增规则。
- **Coverage limit**：只证正文与测试；不证复杂路线真实派发一次；真实派发归 T005 与包 4 的整链。
- **Done**：路线声明只在复杂；`grep -c '本节只留这一行指针'`=0；八件与五问可读；`:606` 有复杂限定；测试绿；diff 只含本任务写集。

### T003 — phase-maker 方法归属与最低线

本卡把「首卡纵切、回读六项、未知半径的正文只在这里」写成一句可判的归属句，并把 phase-maker 的完成信号接到内核最低线；同时删 5 行噪音。
没有这一步，spec-maker 的指针没有对端，下一轮仍可能被抄成第二份。

- **Source / FR / AC**：`R-017`；`FR-P7-002`、`FR-P7-007`；`AC-P7-002`、`AC-P7-007`
- **Files / symbols**：`skills/phase-maker/SKILL.md`（`## 卡与索引就绪后作者做什么？` `:84`、`## 首卡纵切` `:208`、`## 未知半径与实现决策` `:244`、`:23`、`## 角色`、`## 收尾`、`:15`、`:29-31`、`:69-70`）；新增 `tests/contract/p7-phase-method-single-source.test.mjs`；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：按下列步骤改正文、测试与交付证据。
  0. 在 `## 卡与索引就绪后作者做什么？` 前加 `<a id="phase-card-review"></a>`，供派发表与测试指到稳定锚。
  1. 在 `## 首卡纵切` 节头加一句：「本节与『首卡回读六项与三账』『未知半径与实现决策』是方法正文的唯一一处；spec-maker 第 7 步只留指针；decision-maker、task-maker 不复制。」三节各加一个稳定标识串 `P7-METHOD-SLICE`、`P7-METHOD-READBACK`、`P7-METHOD-RADIUS`，其它单元只允许在同一行同时含路径指针与标识串。
  2. `:24` 的「第 11 步双路审」改为「同源＋异源两路审」（本技能只有八步）；`:79` 的「第 5 步的首卡回读六项」保留并补「内核最低流程件落点」指针。
  3. 新增「单元最低流程件落点」节：八件与 decision-maker/task-maker 同名同序——意图门→第 1 步输入核对；收敛→第 2–4 步；产物→Phase 卡与索引行；双路审→同源回传＋外源 bundle；陌生人回放→首卡回读六项之外再答内核五问；机械自检→交付前自核与 `check-phase-acceptance`；落正本→索引行；单元复盘→由 run-phase 收尾记录、本设计侧不另记。
  4. 按 `09-noise.md` §3.5 删 `:15` 日期从句、`:31` 日期括注、`:29` 重复句、`:69-70` 纯导航句；删前在对应步骤 `grep` 到同一规则。
  5. 新测试断：三节标题在 phase-maker 各恰一次；三个标识串全文只命中 phase-maker（其它单元只在含路径指针的同一行允许）；三节各切成 ≥40 字段落，其它单元不得出现任一段落原文（无标题/无标识串也能抓）；spec-maker 只有两个指定锚的路径指针；最低线八件与五问可读；`grep -c '本节只留这一行指针'` 不新增；反例「不带标题/标识串抄一段正文」与「改写三账并带标识串」都必须红（改写段落的漏检记覆盖限制，交独立读者）。
- **Inputs**：R17 四件；`09-noise.md` §3.5；P5 的 `p5-phase-card` 断言；当前 phase-maker 全文。
- **Outputs / failure**：输出归属句、八件落点与删后正文；失败是方法被复制、归属句缺失、删后锚断。
- **Boundary / DO NOT TOUCH**：不改首卡纵切、回读六项、未知半径的方法正文；不改 spec-plan 的写作方法；不新增第二份方法节；不改其它单元。
- **Dependency**：`T002`（同一批最低线写法先由 decision-maker 定形）
- **Test tier / skill**：`contract` + 文本
- **Scenario / fixture or service**：读三份技能的三节标题与正文；`p7-phase-method-single-source` 断唯一性与指针；`p5-phase-card` 回归。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-phase-method-single-source.test.mjs tests/contract/p5-phase-card.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先建测试，在当前正文上跑：读不到「方法正文的唯一一处」归属句与「单元最低流程件」指针，退出非零；`p5-phase-card` 仍绿（证明 P7 不缩 P5）（对应 ORACLE-P7-PHASE-SOURCE 失败）。
- **GREEN oracle**：ORACLE-P7-PHASE-SOURCE
- **Evidence**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`
- **STOP / recovery**：方法被复制、归属句缺失、或删后锚断，停 T003；回本卡补归属句或改回一句指针，不硬删。
- **Coverage limit**：只证正文唯一性与指针；不证 build-plan 真实派发一次。
- **Done**：三节标题各一次；归属句可读；spec-maker 只两处指针；八件落点齐；`p5-phase-card` 绿；新测试绿；diff 只含本任务写集。

### T004 — task-maker 分节审查落点与陌生人回放

本卡把 task-maker 的分节审查接到内核最低线，补上八件落点与陌生人首步回放，并删 7 行噪音。
没有这一步，task-maker 的完成信号只到「两路审过」，与其它三单元不同线。

- **Source / FR / AC**：`R-018`；`FR-P7-003`、`FR-P7-007`；`AC-P7-003`、`AC-P7-007`
- **Files / symbols**：`skills/task-maker/SKILL.md`（`## 分节审查` `:333-349`、`## 分节审查：同源对抗与异源补盲` `:419-460`、`:27`、`:20`、`:32-35`、`:265-266`、`:339`）；`tests/contract/p7-unit-minimum-line.test.mjs`（追加 task-maker 断言）；符号：N/A — 本卡只改 Markdown/JSON 文档与测试断言，无生产代码符号。
- **Action**：按下列步骤改正文、测试与交付证据。
  1. 在「分节审查」节加八件落点表：意图门→第 1 步接手三件；收敛→第 3–5 步；产物→任务节＋地图行＋覆盖行；双路审→本节同源与外源；陌生人回放→分节审查后、交下一包前，独立读者只读任务节与输入，答内核五问，原答落任务证据区；机械自检→交付前自核；落正本→地图行与覆盖行同批落盘；单元复盘→收尾。
  2. 补一句：「五问原文读 `skills/unit-kernel/SKILL.md#单元最低流程件`；本节不复制五问。」
  3. `:27` 的「第 11 步双路审」改为「同源＋异源两路审」（本技能只有七步）。
  4. 以 `09-noise.md` §3.6 原文为唯一清单（本卡只给定位提示）：删 `:20` 日期从句、`:35` 日期括注、`:32-33` 重复框句、`:265-266`、`:339` 纯指针句；**保留 `:29` 的 `skills/catalog.yaml` 行**；实际删除行数按原文重算，不用 73 行当删除数；删前在对应步骤 `grep` 到同一规则，grep 不到就停删、记具名缺口，不造空指针。
  5. 测试追加：有「单元最低流程件」指针；八件落点齐；有「陌生人首步回放」与五问原答落点；`grep -c '本节只留这一行指针'` 不新增。
- **Inputs**：R18 四件；`09-noise.md` §3.6；内核最低线节（P6 交付）；当前 task-maker 全文与 `#sectional-review` 引用。
- **Outputs / failure**：输出八件落点与回放义务；失败是只有两路审、五问缺失、作者代答、删后锚断。
- **Boundary / DO NOT TOUCH**：不改任务卡六字段与四行验收；不改 `#sectional-review` 锚名；不改规划分支；不新增第二套问句。
- **Dependency**：`T002`（同一份 `p7-unit-minimum-line` 测试由 T002 先建，本卡重读后追加）
- **Test tier / skill**：`contract` + 文本
- **Scenario / fixture or service**：读 task-maker 分节审查节与全文；`p7-unit-minimum-line` 断八件、五问、指针；人工核 `#sectional-review` 锚仍在。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-unit-minimum-line.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：先追加断言，在当前正文上跑：读不到「单元最低流程件」与「陌生人首步回放」，退出非零（对应 ORACLE-P7-TASK-MIN 失败）。
- **GREEN oracle**：ORACLE-P7-TASK-MIN
- **Evidence**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`
- **STOP / recovery**：八件缺一、五问缺失、或锚断，停 T004；回本卡补落点；不把五问改写成第二份。
- **Coverage limit**：只证正文与测试；不证真实任务节的一次陌生人回放（本卡第 8 步另证设计卡的回放）。
- **Done**：八件齐；五问与原答落点可读；锚仍在；测试绿；diff 只含本任务写集。

### T005 — 收口：全量回归、双路审与交付

本卡把前四张的修复收成一次可复验的交付：全量测试、材料检查、文本检查、双路审原件、陌生人回放与复盘。
任何一项红都按具名缺口记，不冒充完成。

- **Source / FR / AC**：`R-016`、`R-017`、`R-018`、`R-019`、`R-020`、`R-021`、`R-022`；`FR-P7-008`、`FR-P7-009`、`FR-P7-010`、`FR-P7-011`；`AC-P7-008`（R20–R22 的断言落在 `p7-unit-minimum-line` 与 `p7-dispatch-routes`）
- **Files / symbols**：任务根 `quality/evidence/make-decision/P7/spec-maker-p7/`（selfcheck、review、stranger-replay、reflection、chat-card）；不改生产文件；符号：N/A — 本卡只写证据文档与收口材料，不改代码。
- **Action**：按下列步骤改正文、测试与交付证据。
  1. 跑全量合同测试与 `run-checks`、`markdownlint`；留命令原文、退出码与关键输出；按 `09-noise.md` §一的口径重算三份与六份合计噪音，读数落 `07-selfcheck.txt`。
  2. 同源 + 异源 `review --action=record`；异源原件必须有 `provider_results` 与逐路状态；不可用记 `unavailable`。
  3. 陌生人首步回放：只给本卡与真实输入，答五问；原答不改写。
  4. 人话卡四件 + 3–5 句白话；单元复盘五问；写集核对用 T001 开工前 `p7-baseline.txt`＋**所有改动/未跟踪文件**的 `p7-baseline.sha256` 与 T005 的 `git status --short`＋重算哈希做差集；写集外文件哈希变化即越界（P5 既有改动以基线哈希为准），不用裸 `git diff` 或只比状态行。
  5. spec 增量草案交主会话串行并入，不在本任务写 `spec.md`。
- **Inputs**：T001–T004 的产物；本卡；`spec-delta.md`；索引行。
- **Outputs / failure**：输出全量读数与原件；失败是任一测试红、`run-checks` 有未归因红、异源 unavailable 却记 pass、缺复盘、写了 `spec.md`。
- **Boundary / DO NOT TOUCH**：不改 decision-log；不改 P1/P2；不改包 4/5/6 正文；不为绿改验收；不写 `spec.md`。
- **Dependency**：`T004`
- **Test tier / skill**：`contract` + `material` + 真实审查 + 人读回放
- **Scenario / fixture or service**：全量命令；真实审查入口；陌生人只给卡与输入。
- **RED/GREEN gate_cmd**：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p7-unit-minimum-line.test.mjs tests/contract/p7-phase-method-single-source.test.mjs tests/contract/p4-unit-roles.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs`
- **expected_exit**：RED 目标断言失败时退出非零（1）；GREEN 时退出 0。
- **RED target failure**：任一 T001–T004 未落地时对应测试红；不是本任务另造 RED（对应 ORACLE-P7-DELIVERY 失败）。
- **GREEN oracle**：ORACLE-P7-DELIVERY
- **Evidence**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`、`11-review/`、`08-stranger-replay/`、`quality/evidence/reflection/`
- **STOP / recovery**：任一红未归因或原件缺，停 T005；按具名缺口写 owner 与恢复条件；不改验收。
- **Coverage limit**：只证本包写集与读数；不证包 4 整链、clean-host 安装与真实业务启用。
- **Done**：规格增量「全局验证策略」列出的十一组测试绿；`run-checks` 有真实读数（P1/P2 内容红与连号红按具名缺口记）；`markdownlint` 0；双路审原件；陌生人原答；人话卡；复盘；diff 只含写集。

## 开工就绪表（五列，开工前真跑）

本表命令于 2026-12-06T21:40+08:00 在仓库根实际运行；读数为当前字节，实施后按同名命令复跑。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `grep -c '本节只留这一行指针' skills/decision-maker/SKILL.md`；`grep -c '六类派发口径' workflows/make-decision/SKILL.md workflows/make-decision/flows/normal/SKILL.md` | `0` | 当前 25；根 1；normal 1（本表下方原输出） | 机器 | T001/T002 实施者；独立审查者复读 |
| `grep -c '普通任务和复杂任务都用' skills/decision-maker/SKILL.md`；`grep -c '只在复杂' skills/decision-maker/SKILL.md` | `0` | 当前 1、0（本表下方原输出） | 机器 | T002 实施者 |
| `grep -c '^## 首卡纵切' skills/phase-maker/SKILL.md`；`grep -c '^### 首卡回读六项与三账' skills/phase-maker/SKILL.md`；`grep -c '^## 未知半径与实现决策' skills/phase-maker/SKILL.md`；`grep -c 'skills/phase-maker/SKILL.md#首卡纵切' skills/spec-maker/SKILL.md` | `0` | 当前 1、1、1、1（本表下方原输出） | 机器 | T003 实施者 |
| `grep -c '单元最低流程件' skills/task-maker/SKILL.md`；`grep -c '陌生人首步回放' skills/task-maker/SKILL.md` | `0` | 当前 0、0（本表下方原输出） | 机器 | T004 实施者 |
| `grep -n 'task-convergence' -A3 workflows/make-decision/flows/planning/steps.json`；`grep -n '专职 prd 写者' workflows/make-decision/flows/planning/SKILL.md` | `0` | 当前 steps 首句 decision-maker、正文有专职写者（本表下方原输出） | 机器 | T001 实施者 |
| `npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs ...`；`node tools/cli/run-checks.mjs --material-root <绝对材料根> --stage=make-decision` | `0` | 当前八组 91 通过；`run-checks` 当前 1／`errors=183`（P6 新检查器落地后；P6 落地前为 24；含 P7 结构红 29 条，owner＝P6 检查器作者）；实施后八组含 P7 新测试全绿，`run-checks` 不再报 contiguous（依赖 P6） | 机器 | T001–T005 实施者 |

### 原输出（2026-12-06T21:40）

```text
$ grep -c '本节只留这一行指针' skills/decision-maker/SKILL.md
25
$ grep -c '六类派发口径' workflows/make-decision/SKILL.md
1
$ grep -c '六类派发口径' workflows/make-decision/flows/normal/SKILL.md
1

$ grep -c '普通任务和复杂任务都用' skills/decision-maker/SKILL.md
1
$ grep -c '只在复杂' skills/decision-maker/SKILL.md
0

$ grep -c '^## 首卡纵切' skills/phase-maker/SKILL.md
1
$ grep -c '^### 首卡回读六项与三账' skills/phase-maker/SKILL.md
1
$ grep -c '^## 未知半径与实现决策' skills/phase-maker/SKILL.md
1
$ grep -c 'skills/phase-maker/SKILL.md#首卡纵切' skills/spec-maker/SKILL.md
1

$ grep -c '单元最低流程件\|陌生人首步回放' skills/task-maker/SKILL.md
0

$ grep -n 'task-convergence' -A3 workflows/make-decision/flows/planning/steps.json
118:      "observable_result": "派遣子代理执行 decision-maker 技能进行收敛。逐任务卡收敛：……"
$ grep -n '专职 prd 写者' workflows/make-decision/flows/planning/SKILL.md
85:**本路线派谁**：本路线派 task-maker 单元（`skills/task-maker/SKILL.md`）；它在写任何 PRD 增量之前派**专职 prd 写者**……

$ npx --no-install vitest run tests/contract/p4-unit-roles.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs
Test Files  8 passed (8)
Tests       91 passed (91)

$ node tools/cli/run-checks.mjs --material-root /Users/Hugh/Hugh/Project/workflowhub-delivery-quality-closeout-20261206/specs/delivery-quality-closeout-20261206 --stage=make-decision
[run-checks][material] phases/index.md:13 P5 ... contiguous P1..Pn; expected P3
[run-checks][material] phases/index.md:14 P6 ... contiguous P1..Pn; expected P4
[run-checks][material] phases/P1-facts-and-handoff.md is missing or empty
[run-checks][material] phases/P2-authorization-recovery.md is missing or empty
[run-checks][material] FR/AC has no executable Phase task coverage: FR-P5-001..009 / AC-P5-001..009
[run-checks][material] errors=24
[run-checks] FAILED: material-contract (exit 1)
EXIT:1
```

- 连号 2 条是 P6 的索引修复项；P1/P2 空是旧草稿未完成；P5 FR/AC 覆盖 18 条是解析器在连号处抛错后的 downstream（P5 卡实际有 T001–T006 与 Source/FR/AC 字段）。三者都是**已知结构红**，owner＝P6/T007 与 P1/P2 作者；P7 不把它们写成通过，也不为绿改解析器。
- 测试命令当前八组 91 通过（P5 工作树 21:53 读数）；P7 三个新测试文件尚未创建，实施时先建测试再跑 RED。90/23 是 P7 索引行加入前的旧读数。

## 首卡纵切

**公开入口**：`specs/delivery-quality-closeout-20261206/phases/P7-other-units-and-make-decision.md` 与 `quality/evidence/make-decision/P7/spec-maker-p7/spec-delta.md`。
**装配点**：`workflows/make-decision/SKILL.md#six-class-dispatch` 的四单元表与四路线表；三份单元技能的「单元最低流程件落点」节；`skills/phase-maker/SKILL.md#首卡纵切` 的归属句；`skills/task-maker/SKILL.md#sectional-review` 的八件表。
**调用者**：复杂/普通/小改动/规划四条路线的主会话在派活时读派发节；四单元执行者读各自最低线落点；独立审查者读四路线表与审查位置。
**可见结果**：派活只读一处；decision-maker 只在复杂；普通与小改动由 spec-maker 从收敛做到 Phase；phase-maker 方法只有一处；task-maker 分节审查有落点；三份单元更短。
**失败信号**：任一单元仍写通用；派发节仍只答一个单元；复杂块出现 spec-maker 作者位；phase-maker 方法被复制；task-maker 缺五问；三份指针未清零；测试未同批更新。

首卡六项：

1. **目标**：见「本 Phase 交出什么」。
2. **操作**：T001 派发节与路线差异 → T002 decision-maker → T003 phase-maker → T004 task-maker → T005 收口。
3. **成立条件**：P5 已交付（spec-maker 指针与路线归属）；P6 的内核「单元最低流程件」已在 2026-12-06T22:2x 工作树出现（`skills/unit-kernel/SKILL.md:396`）；开工前核 P6 自己的交付回执，未确认时按 `blocked-by-P6`；基线 `af4dd907` 加 P5 工作树字节；八组相关测试当前 91 通过；任务根与仓库可写；测试可跑。
4. **成败信号**：见「开工就绪表」六行；含三条必须失败的坏例——故意保留 decision-maker「普通任务和复杂任务都用」，`p7-unit-minimum-line` 必须红；故意在复杂块写「spec-maker 做规格」，`p7-dispatch-routes` 必须红；故意把「三账」抄进 spec-maker，`p7-phase-method-single-source` 必须红。
5. **真跑或替代边界**：本卡的真跑是六条 `grep`／`vitest`／`run-checks`／`markdownlint`；真实审查、陌生人回放与复盘另交原件；未跑真实实施，不宣称实施通过；clean-host 安装与本卡无关。
6. **执行者与原件**：T001–T005 实施者；原件落 `quality/evidence/make-decision/P7/spec-maker-p7/` 与本卡。

## 回读契约

回读者只沿卡内指针读，不翻会话、不猜符号。最小输出六项：

1. 这一 Phase 独立交付什么结果：四单元派发节 + 四路线表 + 四项质量项 + decision-maker 只在复杂 + phase-maker 方法一处 + task-maker 八件与回放 + 三份删噪音。
2. 第一处要读的文件与符号：`workflows/make-decision/SKILL.md#six-class-dispatch` 的四单元表与四路线表；第一处要改的路径：`#six-class-dispatch` 与 `skills/decision-maker/SKILL.md` 的路线声明。
3. 目标测试在实现前为什么必须失败：`p7-dispatch-routes` 现在读不到四单元表与四路线表；失败信号是根派发节只有 decision-maker。
4. 写集边界：见「写集与文件归属」；`p7-unit-minimum-line.test.mjs` 按 T002→T004 串行；越界停在 `git diff --name-only` 多出的路径。
5. 缺什么输入、谁补、恢复条件：P6 内核最低线未交付→等 P6，owner＝P6 实施者；小改动第 3/4 步去留→包 4；`spec.md` 并入→主会话；provider 不可用→审查执行者。
6. 回退时保留哪些无关工作和原始失败：旧正文在 git 历史；旧审查原件不覆盖；只 revert 本次写集；P5/P6 已交付字节不动。

三句：

- **为什么这条能解决**：把「按谁派活」变成「按产物与路线判单元」；把三个单元的自述改成与派发节同一最低线；把方法正文锁在一处；把 task-maker 的完成信号补到同一线；三份噪音先量后删。
- **对应原问题/FR**：R16 四件、R17 四件、R18 四件、R19 四件；FR-P7-001 至 008。
- **残余/未闭环**：小改动第 3/4 步旧薄收敛（包 4）；P6 的内核最低线（本卡依赖）；`spec.md` 并入（主会话）；外部 provider。

**真实消费者读回**：下一消费者＝包 1–4 作者（读派发节与四项质量项）与四单元执行者（读各自最低线落点）；用的动作＝`sed -n '/六类派发口径/,/使用技能与执行分工/p' workflows/make-decision/SKILL.md` 与 `sed -n '/单元最低流程件落点/,/^## /p' skills/decision-maker/SKILL.md`；读回的原件＝本卡「写集与文件归属」与 `spec-delta.md`。**当前未实际读回**（包 1–4 作者尚未接手）；owner＝包 1–4 作者；恢复条件＝他们接手时按上述命令读回并在各自卡里记原答。记 incomplete，不写「已说明」。

## 审查分工

- **规格增量草案 + 十一格卡 + 意图**：T005 同批派同源一份与异源一份，读同一版完整材料（`spec-delta.md`、十一格卡、`decision-log.md` 包 7 表、`020` 骨架）；合同沿用 `skills/wh-review/contracts/spec-maker.md`。P7 卡与 index 不塞进 `unit_material`（合同四键不允许），由机械自检与陌生人回读另证。审查包只交规格增量＋十一格卡＋意图与只读切片；完整路线/单元原文未随包交付，provider 未读面记 `unavailable`，不声称全材料覆盖。
- **Phase 卡**：T005 不在同一对象上再开第二轮整卡审；Phase 卡由没参与写卡的独立读者按首卡六项回读，原答落 `08-stranger-replay/`，答不出即卡不成立。残余风险：Phase 间写集连接问题由首卡回读与 T005 测试发现。
- **索引行**：本卡作者只做指针与一致性检查，不新增审查轮次。
- **三份删减**：每份的删前删后 `grep`／`wc` 读数就是该任务的审查证据；不另开第二轴。

## 验收：每条 AC 四件

AC-001 至 007 的机器读数统一落 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` 的 `AC-P7-00x` 节；AC-008 在自检里另列 review/stranger/reflection/baseline 路径。

| AC | 状态 | 通过 | 失败 | 反例 | 证据 |
| --- | --- | --- | --- | --- |
| AC-P7-001 | pass（small 已无 decision-maker 派发与薄收敛） | decision-maker 正文写「只在复杂路线使用」；无「普通任务和复杂任务都用」；`:606` 有「复杂路线」限定；普通路线派发句不列 decision-maker 为收敛作者；八件落点齐；`p7-unit-minimum-line` 断 decision-maker 八件。`p7-dispatch-routes` 解析 normal 第 4 步实际作者槽，断言 decision-maker 不在其中。小改动第 3/4 步旧薄收敛是包 4 的 interim：本 AC 记 `incomplete`（owner＝包 4），不记 pass，也不作为 P7 失败 | 仍写通用；普通路线第 4 步实际作者仍是 decision-maker；派发节把小改动目标态写成 decision-maker；八件缺一；`:606` 无限定 | 只删通用句但 normal 第 4 步仍写派 decision-maker → `p7-dispatch-routes` 红 | `grep -n` 三处；八件表；`p7-dispatch-routes` 的 normal 步骤断言；small interim 行 |
| AC-P7-002 | pass | phase-maker 三节标题各恰一次；三节各带稳定标识串（`P7-METHOD-SLICE`/`P7-METHOD-READBACK`/`P7-METHOD-RADIUS`）且全文只命中 phase-maker；三节各切 ≥40 字段落，其它单元不得出现任一段落原文；spec-maker 只两个指定锚的路径指针（`#three-part` 不计入）、无正文；decision-maker/task-maker 零正文；归属句可读；phase-maker 八件落点齐、首卡回读含五问；`p7-phase-method-single-source` 绿 | 任一节被复制；spec-maker 出现正文；标题重复；只复制正文不带标题/标识串；段落级复制；八件缺一 | 把「三账」一段（不带标题/标识串）抄进 spec-maker → 段落扫描必须红；整节改写漏检记覆盖限制并交独立读者 | 三个标识串 `grep`；段落级扫描；八件表；测试；独立读者结论 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-003 | pass | task-maker 有「单元最低流程件」指针与八件落点表；分节审查后有陌生人回放五问与原答落点；完成信号引用内核；`p7-unit-minimum-line` 绿 | 只有两路审没有最低线；五问缺失；作者代答 | 删「陌生人首步回放」行 → 测试红 | `grep`；测试；原答 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-004 | pass | 根 `#six-class-dispatch` 含四单元表、按产物判定句、方法与正文归属列、六类对四单元各答一次；normal 只留路线差异与指针；small 第 5 步指 spec-maker；规划 `task-convergence` 派 task-maker 且 `prd.md`/`tasks/`/覆盖行三处产物仍在（或保留专职写者并写明其为 task-maker 内部写者）；`p7-dispatch-routes` 绿 | 仍只答 decision-maker；normal 仍自存完整六类；按人派活；只改作者名而 PRD/tasks 产物缺失 | 只把 planning 首句改 task-maker、删掉三处产物说明 → 测试按产物断言红 | 派发节原文；planning 正文与 steps；测试 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-005 | pass | 路线表四行（复杂/普通/小改动/规划）；质量项表四行（派发/双路审/完成信号/陌生人回放）；每行有落点；方向审列指到 `skills/task-breakdown/SKILL.md` 第 9 条必做段、异源审列逐路线指到 spec-maker 第 6 步（规格后 Phase 前）、decision-maker 第 6 步、phase-maker 的 Phase 卡后审查、task-maker 分节审查；测试读实际步骤顺序，逐路断言方向审在 task-breakdown 第 9 条后、异源审在对应设计步骤后；small 旧薄收敛标 interim＋owner P4；`p7-dispatch-routes` 断表 | 少于四路线；质量项缺一；方向审/异源审只写表不指真实节；实际步骤反序；位置按路线变；interim 被写成已删 | 只改派发节不改路线（R19 原红线）→ normal/planning 实际步骤仍反向 → 顺序断言红；删「规划」行 → 表三行 → 测试红 | 两张表；指针解析；步骤顺序断言；测试；`020` 骨架 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-006 | pass | 复杂块作者槽只有 decision-maker 与 phase-maker；保留「不派 spec-maker」排除句；测试只取该块；`p7-dispatch-routes` 绿 | 复杂块把 spec-maker 写成收敛/规格/Phase 作者；测试拿全文命中误判 | 复杂块加「spec-maker 做规格」→ 测试红 | 复杂块原文；测试 `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-007 | pass | 三份 `grep -c '本节只留这一行指针'`=0；被删规则在对应步骤仍 `grep` 到；grep 不到时停删并记缺口，不造空指针；按 `09-noise.md` §一口径算三份 ≤1%、六份合计 ≤1%；未新增运行时检查器/负例/门禁；`markdownlint` 0 | 只删字不改矛盾；锚断；grep 不到仍删并造空指针；新增检查器 | 删 decision-maker 第 1 步强制定位句 → 第 1 步规则 grep 不到 → 停删记缺口，判该条未完成 | 删前后 `wc`／`grep`；缺口行；markdownlint `quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt` |
| AC-P7-008 | pass（受限） | spec 增量草案可原文并入；P7 卡与 index 行可解析；同源＋异源 `review --action=record` 原件含 `provider_results` 与逐路状态，审查对象是规格增量＋十一格卡＋意图；陌生人原答；机械自检；人话卡四件＋3–5 句白话；单元复盘；写集核对用 T001 开工前 `p7-baseline.txt`＋所有改动/未跟踪文件的 `p7-baseline.sha256` 与 T005 的 `git status --short`＋重算哈希做差集；写集外文件哈希变化即越界 | 任一件缺；异源 unavailable 记 pass；同源冒异源；把 Phase 卡/index 塞进 `unit_material`；卡面无四件；复盘缺；写了 `spec.md`；拿裸 `git diff` 或只比状态行把 P5 改动当 P7 写集 | 只写「审查通过」不给原件 → 判失败；用裸 `git diff` 判写集 → 混入 P5 文件 → 判失败 | 路径；review JSON；原答；selfcheck；reflection；baseline/close 差集 |

## 风险与回退

- **风险 1**：只改派发节，三个单元仍与派发节相反。恢复＝按 AC-001/002/003 的 grep 逐处核；回退点＝每个单元独立提交。
- **风险 2**：把六类抄成四份。恢复＝normal 只留「本路线差异＋指针」；`p7-dispatch-routes` 断标题与全文副本。
- **风险 3**：删噪音删掉真实判据。恢复＝每条删前在对应步骤 `grep`；grep 不到改写为一句指针；回退＝按 git diff 恢复。
- **风险 4**：planning 改 `steps.json` 首句会碰 `p4-unit-roles` 旧断言。恢复＝同批改该测试；不改 `four-skill-wiring` 的阶段声明（不加 `skill` 字段）。
- **风险 5**：P6 的内核最低流程件虽在工作树出现，但 P6 自身交付回执未确认；P7 的指针可能悬空。恢复＝核 P6 交付回执后开工；未确认记 `blocked-by-P6`，不造第二份。
- **回退点**：T001–T005 各自独立提交；旧正文在 git 历史；旧审查原件不覆盖；P5/P6 已交付字节不动。

## 下一消费者

包 1–4 作者：读本卡的派发节与四项质量项，做各自的收口、授权、验收与小改动整链；发现 P7 问题只交变更清单，不改同一文件。
四单元执行者：读各自「单元最低流程件落点」；decision-maker 只在复杂路线；phase-maker 方法只在本技能一处；task-maker 八件与五问。
主会话：用户确认本卡后再派 run-phase；未确认不派工；`spec-delta.md` 在包 6 之后串行并入 `spec.md`。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`quality/evidence/make-decision/P7/spec-maker-p7/spec-delta.md`（待并入 `spec.md`；包 6 持笔期间不直接写）
- **写入集**：`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`skills/decision-maker/SKILL.md`、`skills/phase-maker/SKILL.md`、`skills/task-maker/SKILL.md`、`tests/contract/p7-dispatch-routes.test.mjs`、`tests/contract/p7-unit-minimum-line.test.mjs`、`tests/contract/p7-phase-method-single-source.test.mjs`、`tests/contract/p4-unit-roles.test.mjs`
- **依赖**：P5、P6（P6 的内核最低流程件与索引修复；P5 的 spec-maker 指针与路线归属）
- **消费者**：包 1–4 作者、四单元执行者、流程维护者
- **gate_cmd**：`npx --no-install vitest run tests/contract/p7-dispatch-routes.test.mjs tests/contract/p7-unit-minimum-line.test.mjs tests/contract/p7-phase-method-single-source.test.mjs tests/contract/p4-unit-roles.test.mjs tests/contract/p5-route-attribution.test.mjs tests/contract/p5-phase-card.test.mjs tests/contract/p5-review-order.test.mjs tests/contract/p5-step-merge.test.mjs tests/contract/make-decision-flows.test.mjs tests/contract/p8-method-readback.test.mjs tests/contract/p21-writing-skills-oracles.test.mjs`
- **oracle**：ORACLE-P7-DISPATCH
- **evidence_path**：`quality/evidence/make-decision/P7/spec-maker-p7/07-selfcheck.txt`
- **STOP**：仍只答一个单元、复杂块出现 spec-maker 作者位、单元仍写通用、方法被复制、task-maker 缺五问、三份指针未清零、planning 两处仍相反、测试未同批更新时停对应任务；不改判据求绿。
- **覆盖 AC**：AC-P7-001、AC-P7-002、AC-P7-003、AC-P7-004、AC-P7-005、AC-P7-006、AC-P7-007、AC-P7-008
- **Done**：四单元派发节、四路线表、四项质量项、decision-maker 只在复杂、phase-maker 方法一处、task-maker 八件与回放、三份噪音清零、十一组测试绿、双路审与复盘原件齐；未取得项按 STOP 记 owner。
