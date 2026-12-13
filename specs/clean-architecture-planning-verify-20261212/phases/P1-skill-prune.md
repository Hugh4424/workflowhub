# Phase P1 — skill-prune 重写

读者：本 Phase 的执行者（run-phase）、独立审查与测试、下一位接手 G 组的人。
本卡只写本 Phase 的实现增量；全局目标在 `spec.md`（本包增量草案见证据根 `G1-spec-delta.md`）。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | 承接 R33–R35，六列表 |
| 设计必须逐条有源 | written | 五小节＋无源增量自查表 |
| 这一 Phase 交出什么？ | written | 含开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 八个路径逐条 |
| 每张任务卡怎么写？ | written | T001–T008 |
| 这一 Phase 怎么验收？ | written | 验收 1–16，排在任务卡之后 |
| 怎么验证？ | written | 测试面与全局门 |
| 下一消费者拿什么继续？ | written | 交回 G 组下一消费者与主会话 |
| 验收 Phase 才能做的检查 | not-applicable | 末验收 Phase 才填；P1 不是末验 Phase |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导与原始输出都在证据根，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：`skills/skill-prune/SKILL.md` 从 153 行/13,103 B 降到 ≤80 行/≤5,120 B，四步可读、两张主表、A/B/C 各 3 次跑完一次并留下五件交付物。
- **非目标**：不重写 `workflows/make-decision`、`workflows/build-code` 与两份精简候选（只判它们，不改它们）；不做 owner/恢复表、十项通用评分、F/D/M/N 四组、多轮方法审。
- **与其它 Phase 的区别**：本任务当前只有 P1 一个 Phase；其余 33 条需求在决策日志「里程碑：G 试点优先」里等 G 试点结论，不因本 Phase 扩张。
- **依据**：
  - 用户 2026-12-12 原话：先做 G 组试点，`quality/evidence/raw-requirements/2026-12-12-002-user-second-round.md`。
  - 决策日志「方案调研与确认」结论「认可当稿」（`specs/clean-architecture-planning-verify-20261212/decision-log.md:77-86`）。
  - 重设计说明 §五–§八（`/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md:79-178`）。
  - 差距分析 §④–§⑥（`quality/evidence/research/2026-12-12-006-skill-prune-redesign-gap.md:204-354`）。

## 本 Phase 服务哪些需求与意图？

需求编号用 R33–R35；来源给需求展示件的行号。**格式偏离已记**：决策日志尚无「包表」，无法用 `包N-行M`，改用需求编号，由主会话并轨。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R33 | 「skill 本身必须短。目标不超过 80 行、5KB；能一页读完。」（上限按 5,120 B 判） | `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:369-378` | 从 153 行压回一页；四步、R/E/J、能机械判的先落检查再删散文 | 技能维护者｜打开技能要判断一段字该不该留｜`skills/skill-prune/SKILL.md`｜看到四步与 5 列表，不再看到 11 列与四组条件｜不做什么：不改被审的工作流正文 | 本卡 T001、T002 的交付物 |
| R34 | 「三条件：A 全量、B 仅领域、C 最小根（0 技能/额外文档）。每条件 3 次独立复现；干净提交只差被测文本。审计 transcript：实际打开了哪些文件。」 | 同文件 `:380-389` | 盲测真按 A/B/C 各 3 次跑；预登记一条线；leak 审计看实际打开；裁判换模型 | run-phase 执行者｜实施完成后要证明剩下的文字值得上下文｜`quality/evidence/build-code/G1/acceptance/AC-PRUNE-004/`｜看到 9 个运行目录与逐次打开清单｜不做什么：不拿 12 次四组条件冒充 A/B/C | 本卡 T005、T006 的验收 4　验收 8　验收 13 |
| R35 | 「分数表：条件、三次分数、中位、必过项、实际打开、结论。按预登记删失败文本；最终版本没测就保旧。」 | 同文件 `:391-400` | 出口做成可复核：8 列分数、未测保旧、复发失败转检查、12 条清单、五件、两张模板、不做 5 条 | 读报告的第三方｜拿到一份精简结论要复核｜`.../G1/acceptance/AC-PRUNE-015/`｜看到五件与 8 列表各能打开｜不做什么：不新增 owner 表与十项量表 | 本卡 T001、T004、T006、T007、T008 的交付物 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

八个写入路径与五件交付物都指到 R33/R34/R35 或它们的子条（重设计 §五步 1–4、§六、§八）。
指不到的一律不设计：本卡没有「为工具好跑而加」的字段、gate 或脚本。

### 二、删除测试（必答问句）

「把它删掉，哪条原始需求会受损？」

- 删 5 列盘点表 → R33 的「逐声明分类」没有落点，受损。
- 删 8 列分数表 → R35 的「三次分数、中位、必过项、实际打开、结论」读不出，受损。
- 删 12 条清单 → R35 的「两候选逐条过」无处落，受损。
- 删 `tests/contract/skill-prune-contract.test.mjs` → A7 与 G7 的「复发失败转检查」无检查可依，受损。
- 删 `move-map` 三行职责更新 → 登记文字与正文相反，读者按旧职责找模板会落空，受损。

### 三、派发前先做内部调研

- **已有什么**：`tests/contract/module-docs-contract.test.mjs:314-321` 已有「入口装配」单行坐标断言（只覆盖一行）；`tools/cli/check-skill-consistency.mjs` 核登记一致（不核坐标）；`tools/cli/build-skill-manifests.mjs --check` 核 bundle 与 catalog 一致。
- **缺什么**：全卡坐标扫描（R35 的转检查、G7）；正文行数与字节上限的合同断言（R33 的 A1 在仓内无机器读者）。
- **为什么不能复用**：单行断言不覆盖「改一处漏一处」这一类；`check-skill-consistency` 只核登记与 bundle 闭包，不读 `SKILL.md` 的坐标与长度。

### 四、明令禁止的形态

不为跑通工具加字段、schema、bridge；不为「完整」加门；不新增运行时评分器。
新测试只读文件、只断言，不进 CLI，不进 `run-checks` 的白名单命令表。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `skills/skill-prune/SKILL.md` 重写 | R33（`:369-378`） | 删掉则四步与两表无处读，R33 受损 | 保留 |
| `references/inventory.md` 5 列主表 | R33、R35（`:391-400`） | 删掉则盘点无模板，A3 无从判 | 保留 |
| `references/scorecard.md` 8 列主表 | R35 | 删掉则分数表无模板，A3 与 A15 受损 | 保留 |
| `tests/contract/skill-prune-contract.test.mjs` | R35 的「复发失败转 test/lint」＋G7 | 删掉则 G7 未闭合，A7 只剩提醒 | 保留 |
| `skills/catalog.yaml`、`repo-skills.manifest.json`、`move-map.json` 三处登记更新 | R35 的「方法自己超目标」修复与登记一致 | 删掉则版本、描述与正文相反，读者按旧文字找模板落空 | 保留 |
| 五件交付物与 12 条清单结论 | R34、R35 | 删掉则 A4/A5/A15 无证据 | 保留 |

反向：R33/R34/R35 逐条对回上表，无「漏源」。

## 这一 Phase 交出什么？

- **本 Phase 结果**：`skills/skill-prune/` 三件正文与模板压到目标形，加一条新合同测试与三处登记更新；对应原问题/FR：R33（A1–A3）、R34（A4、A8、A13）、R35（A5–A16）。
- **非目标**：不采用也不修改 `workflows/start-task`、`workflows/build-task` 正文；同批更新 `skills/reuse-registry.md` 的 skill-prune 使用场景一行（写集含）。
- **改动前**：`SKILL.md` 153 行/13,103 B，`inventory.md` 50 行/11 列，`scorecard.md` 59 行/9 列＋十项，条件名 F/D/M/N。
- **改动后**：`SKILL.md` ≤80 行/≤5,120 B；`inventory.md` 一张 5 列主表；`scorecard.md` 一张 8 列主表；条件名 A/B/C；新增一条合同测试。
- **与相邻 Phase 的边界**：本任务当前只有 P1；上游是已完成的调研与需求整理，下游是 G 试点结论（决定是否拿这套方法量其余需求）。
- **主要风险**：9 次隔离运行做不成（无干净提交/无独立模型），A4 与 A8 只剩 incomplete。替代走法一：按预登记记「不可比」保旧、原字节不动，代价是 R34 无法闭合、G 试点结论只剩方法可读。替代走法二：只跑 A/C 对照（去掉 B），代价是「仅领域」这一档无从判，A13 只能证明两个条件名。选中第一条：它保住旧版并留下真实原因，不伪造次数。
- **下一步**：T008 通过后由主会话收口，决定是否把本方法用于其余需求。
- **动手前必读**：本卡「开始前读什么？」六行；`G1-spec-delta.md`。
- **已定事实**：`reuse-registry.md` 一行描述同批更新（主会话 2026-12-12 决定），完成条件：正文定稿后 `grep` 该行与新正文一致。

### 开工就绪表

每条命令在写进本表前真跑过一次，退出码与首行输出记在「证据」列；基线 commit `07b0d81c`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 rev-parse HEAD` | 0 | `quality/tests/readiness-head.output`（实测 `07b0d81ca430db6ca5f1f3e31700f5e0f8000a4b`） | 机器 | 计划负责人 |
| `git -C /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212 status --porcelain` | 0 | `quality/tests/readiness-status.output`（实测只有 `?? specs/clean-architecture-planning-verify-20261212/`） | 机器 | 计划负责人 |
| `test -f /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/skill-prune/SKILL.md` | 0 | `quality/tests/readiness-file.output`（实测 exit 0） | 机器 | 计划负责人 |
| `shasum -a 256 /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/skills/skill-prune/SKILL.md` | 0 | `quality/tests/readiness-sha.output`（实测 `4039f8c45936c79af1da0cbb2a3c824890fe061f7be11b5d0fd84424b90e485a`） | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/tests/readiness-node.output`（实测 `v24.14.0`） | 机器 | 计划负责人 |
| `node tools/cli/build-skill-manifests.mjs --check` | 0 | `quality/tests/readiness-manifests.output`（实测 `manifest check passed: 57 repository skills, 5 external entries`） | 机器 | 计划负责人 |
| `node tools/cli/check-skill-consistency.mjs --root /Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212` | 0 | `quality/tests/readiness-consistency.output`（实测 `current declarations consistent`；**必须用空格传参**，`--root=` 单参数形式被脚本拒，实测 exit 1） | 机器 | 计划负责人 |
| 人工核对：`npx --no-install markdownlint-cli2 skills/skill-prune/SKILL.md` 当前是红的（1 error，MD032 在 `:29`） | 重写后 0 error（此行为基线读数，不作开工门） | `quality/tests/readiness-lint-baseline.output`（实测 `1 error(s)`） | 人 | 方法维护者 |

## 这一 Phase 给谁用，什么时候用？

`g1-phase-runner`｜T001 交付后、准备量其余需求之前｜拿 `skills/skill-prune/SKILL.md` 与 `references/scorecard.md`｜打开就能看到四步、5 列与 8 列两张表，按它在一个小文件上跑完一轮｜不改被审技能正文。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/G1/G1-spec-delta.md` | FR/AC 与 A1–A15、G1–G9 的判据（**证据根绝对路径**；工作树里没有 `quality/`，不要按工作树找） | 开工前 |
| `skills/skill-prune/SKILL.md:1-153` | 现状基线：表头以「位置」开头的 11 列表、F/D/M/N、两节回改叙事 | 写卡前 |
| `G1-spec-delta.md` | FR/AC 与 A1–A15、G1–G9 的判据 | 开工前 |
| `quality/evidence/research/2026-12-12-006-…-gap.md:204-354` | D1–D9、K1–K12、C1–C12、A1–A15 | T001 前 |
| `/Users/Hugh/Downloads/skill-prune-redesign-2026-12-12.md:79-178` | 四步、两张模板、12 条清单、明确不做 | T001 前 |
| `skills/spec-plan/SKILL.md:139-164` | 验收＝一次真实使用回放与六件 | T006 前 |
| `skills/wh-review/SKILL.md:16-76` | 审查入口与两路派发 | T006 前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/skill-prune-contract.test.mjs`
- **证据根**：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/quality/evidence/build-code/G1/`；本卡所有 `acceptance/<AC-id>/…` 都相对这个绝对路径读，不相对工作树。
- **角色映射**：`g1-skill-maintainer`＝T001 写者；`g1-eval-runner`＝T002/T005 写者兼验收 1 的读数执行者；`g1-test-reader`＝T004 与验收 3/6/7/11/12；`g1-eval-judge`＝T006；`g1-candidate-judge`＝T007；`g1-release-reader`＝T003/T008 与验收 15/16/18。
- **修改**：`skills/skill-prune/SKILL.md`、`skills/skill-prune/references/inventory.md`、`skills/skill-prune/references/scorecard.md`、`skills/skill-prune/skill-bundle.json`（仅当随包文件清单变化）、`skills/catalog.yaml`、`repo-skills.manifest.json`（由生成器写，不手改）、`docs/architecture/move-map.json`
- **禁止改动**：`workflows/`（本包只判不改，`grep -rn "skill-prune" workflows/` 现为 0 命中）、`runtime/`、`tools/`、其它 `skills/`、`tests/` 下既有测试文件、`specs/archive/` 与历史证据。

| 路径 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- |
| `skills/skill-prune/SKILL.md` | 重写成四步正文 | T001 执行者 | 技能维护者、`references` 的表头指针 | 差距分析 D/K/C、重设计 §五 |
| `references/inventory.md` | 合成一张 5 列主表 | T002 执行者 | T005 的盘点表填写者 | 正文第 1 步 |
| `references/scorecard.md` | 合成一张 8 列主表 | T002 执行者 | T006 的分数表填写者 | 正文第 3–4 步 |
| `tests/contract/skill-prune-contract.test.mjs` | 新建四条断言 | T004 执行者 | `npm run check` 与后续改正文的人 | 正文定稿字节 |
| `skills/catalog.yaml` | 版本、purpose、local_changes、design_idea | T003 执行者 | `build-skill-manifests`、`check-skill-consistency` | 正文定稿 |
| `repo-skills.manifest.json` | 由 `node tools/cli/build-skill-manifests.mjs` 重新生成 | 生成器（T003 执行者运行） | 清单检查与外部读者 | 先改完 `catalog.yaml` |
| `docs/architecture/move-map.json` | **四条** entry（`:11671` SKILL.md、`:11688` bundle、`:11703` inventory、`:11718` scorecard）的 responsibility 与 retention_basis | T003 执行者 | `verify-structure` 与目录读者 | 正文定稿 |
| `skills/skill-prune/skill-bundle.json` | 仅当随包文件清单变化 | T003 执行者 | `validateSkillBundle` | 正文与 references 定稿 |

- **读集**：上文「开始前读什么？」六行，加现版三件全文字节。
- **定序写主**：同一时刻只有一个持笔者；`repo-skills.manifest.json` 必须晚于 `catalog.yaml`（生成器读它）。
- **接口符号清单**：`validateSkillBundle`（读 `skill-bundle.json`）、`checkSkillConsistency`（读 `catalog.yaml`）；不改签名。
- **合并责任**：一条执行线；冲突回 T001 执行者串行。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本卡不存进度值。

## 每张任务卡怎么写？

### 任务 1：重写正文到四步与目标字节

为什么做：现版 153 行/13,103 B，读者要读 11 列表与四组条件才能判断一段字该不该留；R33 要一页读完。
谁在什么时候用：`g1-skill-maintainer`｜重写完成后的第一次盘点之前｜拿 `skills/skill-prune/SKILL.md`｜看到四步与两张表的指针，不见 owner 列与十项表｜不改被审工作流正文。
交付什么：正文 ≤80 行/≤5,120 B，四步各带完成条件，含 R/E/J 三类、E 先红后绿、A/B/C、一条预登记线、leak、盲评、8 列出口、五件、明确不做 5 条、12 条清单、失败回退三条、一行参考。
不做什么：不复制 `references` 的表头；不动 `workflows/`、`runtime/`、`tools/`。
前置：差距分析 D1–D9 与 K1–K12；重设计 §五与 §八。
怎么做：先删现版三处整节——`## 五、留下的文字怎么写（三层判据）`（`:89-115`）、两节回改叙事合起来一次删（`## 首次实跑回改…` `:131-140` 与 `## 六、坐标类失败…` `:142-153`）、`## 引用`（`:124-129`）；再把 `## 一`–`## 四` 压成四步；最后加 12 条清单（正文在 `G1-spec-delta.md` 的 FR-PRUNE-010）与「明确不做」。
怎么验收：验收 1、2、6、12；门禁命令见机器字段。
证据：`acceptance/AC-PRUNE-001/wc.txt`、`acceptance/AC-PRUNE-002/recital.md`。
下游（含何时停）：T002 与 T003 从本卡字节出发；若写完仍 >80 行，停在本卡压字，不把表搬到别处凑数。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-33；FR-PRUNE-001、FR-PRUNE-003、FR-PRUNE-010、FR-PRUNE-013、FR-PRUNE-014；AC-PRUNE-001、AC-PRUNE-002、AC-PRUNE-006、AC-PRUNE-012
- **输入**: 现版 `skills/skill-prune/SKILL.md`（153 行/13,103 B，sha256 `4039f8c4…e485a`）；差距分析 D/K/C 表
- **文件 / 符号**: 符号：`ORACLE-PRUNE-SIZE` 断言与四步正文；文件：`skills/skill-prune/SKILL.md`
- **动作**: 删第二套流程节 → 压四步 → 补 12 条清单与明确不做 → 逐句核四步完成条件
- **使用场景**: `g1-skill-maintainer`｜重写完成后首次盘点｜`skills/skill-prune/SKILL.md`｜看到四步与两张表指针｜不改被审正文
- **输出 / 失败**: 输出新正文与 `wc` 读数；失败信号是 >80 行、>5,120 B、四步缺完成条件、出现 owner 列
- **边界 / 禁止改动**: `workflows/`、`runtime/`、`tools/`、其它 `skills/`、`tests/` 既有文件
- **依赖**: 无
- **测试层级 / 技能**: 材料类；主技能 `skills/spec-specify/SKILL.md` 的 WR001；测面＝字节与行数读数＋独立读者复述
- **场景 / 夹具或服务**: 正常用例＝改完跑 `wc` 与复述；反向用例＝把 11 列表搬进 references 充当瘦身（判不过）
- **RED/GREEN 门禁命令**: node --test tests/contract/skill-prune-contract.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-SIZE 断言必须失败：改前读数 153 行/13,103 B 超出 ≤80 行/≤5,120 B 上限
- **GREEN 判定器**: ORACLE-PRUNE-SIZE 同断言转绿（行 ≤80 且字节 ≤5,120）；断言位置=`tests/contract/skill-prune-contract.test.mjs`（T004 新建，标签与断言同批写入）
- **证据**: `acceptance/AC-PRUNE-001/wc.txt`、`acceptance/AC-PRUNE-002/recital.md`
- **覆盖上限**: 行数与字节不证明方法可执行；可执行性由 T005 证明
- **停止 / 恢复**: 压到 78 行仍超字节时停在本卡改字，不删事实性内容；恢复由 T001 执行者重写该节
- **完成**: 前置＝`wc` 两条读数；完成条件＝正文定稿（写入集内字节不再变）＋`wc` 读数达标＋独立读者复述四步通过。`ORACLE-PRUNE-SIZE` 的绿由 T004 在**定稿字节**上复验，属 T004 的完成条件，不回流当 T001 的完成门（否则 T001 等 T004、T004 等 T001）

### 任务 2：两张模板各压成一张主表

为什么做：现版 `inventory.md` 4 张表、核心 11 列；`scorecard.md` 4 张表、固定 9 列＋十项，读者要跨表拼。
谁在什么时候用：`g1-eval-runner`｜填盘点表与分数表之前｜拿 `references/inventory.md` 与 `references/scorecard.md`｜看到各一张主表，列数为 5 与 8｜不改正文四步。
交付什么：`inventory.md` 一张 5 列主表；`scorecard.md` 一张 8 列主表；consent 与失败形状各不超过三行。
不做什么：不再保留文件台账、候选差异、十项量表、预登记 11 字段表。
前置：T001 的四步定稿（表头必须与正文第 1、3–4 步一致）。
怎么做：先定表头 5 列与 8 列，再把旧表里仍需要的内容并进「处置与证据」与「结论」两列。
怎么验收：验收 3、11；列数用 `awk -F'|'` 数表头。
证据：`acceptance/AC-PRUNE-003/columns.txt`、`acceptance/AC-PRUNE-011/receipts-index.md`。
下游（含何时停）：T005 与 T006 按这两张表填；若某列放不下 E 的回执，停在 T002 改列语义，不另起第三张表。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-33 / R-35；FR-PRUNE-002、FR-PRUNE-012；AC-PRUNE-003、AC-PRUNE-011
- **输入**: T001 定稿正文；现版两个 references（50 行/3,650 B、59 行/3,551 B）
- **文件 / 符号**: 符号：`ORACLE-PRUNE-COLUMNS` 表头列数断言；文件：`skills/skill-prune/references/inventory.md`、`skills/skill-prune/references/scorecard.md`
- **动作**: 定 5 列与 8 列表头 → 旧表内容并入两列 → 删多余三张表
- **使用场景**: `g1-eval-runner`｜填表之前｜`skills/skill-prune/references/inventory.md`｜看到一张 5 列表｜不改正文
- **输出 / 失败**: 输出两文件与表头列数读数；失败是表头 6 列或出现第二张主表
- **边界 / 禁止改动**: `skills/skill-prune/SKILL.md`（T001 持笔）、其它技能
- **依赖**: T001
- **测试层级 / 技能**: 材料类；主技能 `skills/material-writing/SKILL.md`；测面＝表头列数与「主表唯一」
- **场景 / 夹具或服务**: 正常＝两张表各数一次；反向＝主表 5 列但表下另起 owner 表（判不过）
- **RED/GREEN 门禁命令**: node --test tests/contract/skill-prune-contract.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-COLUMNS 断言必须失败：改前 inventory 表头 11 列、scorecard 9 列，期望恰为 5 与 8
- **GREEN 判定器**: ORACLE-PRUNE-COLUMNS 转绿（两表头分别 5 与 8）；断言位置=`tests/contract/skill-prune-contract.test.mjs`（T004 同批写入）
- **证据**: `acceptance/AC-PRUNE-003/columns.txt`、`acceptance/AC-PRUNE-011/receipts-index.md`
- **覆盖上限**: 列数对不证明列内有真内容；内容由 T005 的实跑证明
- **停止 / 恢复**: 某列放不下回执时停在 T002 改列语义并记原因，不新增第三张表
- **完成**: 前置＝列数读数；完成条件＝ORACLE-PRUNE-COLUMNS 绿且 E 回执能落进「处置与证据」

### 任务 3：三处登记随正文变

为什么做：正文与模板换了形，`catalog.yaml` 的 purpose/design_idea/local_changes、`move-map` 三条 responsibility、`skill-bundle.json` 若文件清单变都属于「同一事实只一处」的配套。
谁在什么时候用：`g1-release-reader`｜正文与模板定稿后跑清单检查之前｜拿 `skills/catalog.yaml` 与 `docs/architecture/move-map.json`｜看到描述与正文一致、版本升一档｜不改运行时。
交付什么：三处登记更新；`repo-skills.manifest.json` 由生成器重写；`build-skill-manifests --check` 退 0。
不做什么：不改其它技能正文；不动 `tools/cli/`。
前置：T001、T002 定稿。
怎么做：先改 `catalog.yaml`（版本 0.1.0 → 0.2.0、purpose、local_changes），再跑生成器，最后改 `move-map` 三条。
怎么验收：验收 15 的登记面；`build-skill-manifests --check` 退 0。
证据：`acceptance/AC-PRUNE-015/five.md` 的登记段。
下游（含何时停）：T008 复测前必须已生成新 manifest；生成器报错就停，不手改 manifest。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-35；FR-PRUNE-015；AC-PRUNE-015
- **输入**: T001、T002 定稿；`skills/catalog.yaml:1381-1393`、`docs/architecture/move-map.json:11670-11731`
- **文件 / 符号**: 符号：`validateSkillBundle` 读的 bundle 清单与 catalog 条目；文件：`skills/catalog.yaml`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`skills/skill-prune/skill-bundle.json`
- **动作**: 改 catalog 四字段 → 跑 `build-skill-manifests.mjs` → 改 move-map 三条 responsibility
- **使用场景**: `g1-release-reader`｜定稿后跑清单检查前｜`skills/catalog.yaml`｜看到描述与正文一致｜不碰运行时
- **输出 / 失败**: 输出清单检查 exit 0；失败是手改 manifest 或版本未升
- **边界 / 禁止改动**: `runtime/`、`tools/`、其它 `skills/`（`skills/reuse-registry.md` 只改 skill-prune 一行）
- **依赖**: T001、T002
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`build-skill-manifests --check` 与 `check-skill-consistency`
- **场景 / 夹具或服务**: 正常＝生成后 check 退 0；反向＝手写 manifest 后 check 报差异
- **RED/GREEN 门禁命令**: node tools/cli/build-skill-manifests.mjs --check
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-REGISTRY 断言必须失败：改 catalog 未重生成时 `--check` 必须报清单与来源不一致
- **GREEN 判定器**: ORACLE-PRUNE-REGISTRY 转绿（`manifest check passed`）；断言位置=`tools/cli/build-skill-manifests.mjs` 的现成检查（不新增断言）
- **证据**: `acceptance/AC-PRUNE-015/five.md`
- **覆盖上限**: 登记一致不证明方法有效
- **停止 / 恢复**: 生成器报错停 T003，不手改生成物；恢复由 T003 执行者修 catalog
- **完成**: 前置＝两条检查退出码；完成条件＝正文描述与三处登记逐条对得上

### 任务 4：把坐标类复发失败转成合同测试

为什么做：P4 的坐标失败在 F1/F2/F3/D3 与 N2s 重复出现，只写成候选里的检查指令；R35 要求转 test/lint，G7 要求有仓级检查。
谁在什么时候用：`g1-test-reader`｜正文定稿后跑 `npm run check` 前｜拿 `tests/contract/skill-prune-contract.test.mjs`｜看到四条断言与两类坏例｜不改既有测试。
交付什么：新测试四条断言（行数上限、字节上限、`SKILL.md` 全卡坐标、`references/*.md` 全卡坐标）；坏例真红、好例真绿。
不做什么：不改 `tests/contract/module-docs-contract.test.mjs`；不把上限写进 CLI 或运行时门。
前置：T001、T002 定稿（断言读它们的字节）。
怎么做：先写坏例（临时把一处行号改错，确认红），再写好例（恢复后确认绿），最后把两类断言写进同一文件。
怎么验收：验收 7；坏例与好例的原件都要留。
证据：`acceptance/AC-PRUNE-007/receipt/`。
下游（含何时停）：T008 复测要含这条测试；坏例不红就停在 T004 修检查，不改断言降标准。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-35；FR-PRUNE-009；AC-PRUNE-007
- **输入**: T001、T002 定稿字节；`tests/contract/module-docs-contract.test.mjs:314-321`（只读参照，不改）
- **文件 / 符号**: 符号：`ORACLE-PRUNE-COORD`、`ORACLE-PRUNE-SIZE` 断言；文件：`tests/contract/skill-prune-contract.test.mjs`
- **动作**: 写四条断言 → 造坏例跑红 → 恢复跑绿 → 保存两次原件
- **使用场景**: `g1-test-reader`｜定稿后跑 `npm run check` 前｜`tests/contract/skill-prune-contract.test.mjs`｜看到四条断言与两类坏例｜不改既有测试
- **输出 / 失败**: 输出四条断言与两次原件；失败是断言的坏例仍绿（假绿）
- **边界 / 禁止改动**: 其它 `tests/` 文件、`tools/`、`runtime/`
- **依赖**: T001、T002
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`node --test tests/contract/skill-prune-contract.test.mjs`
- **场景 / 夹具或服务**: 正常＝好例绿；反向＝把一处 `:行号` 改错应红；清理＝恢复原字节
- **RED/GREEN 门禁命令**: node --test tests/contract/skill-prune-contract.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-COORD 断言必须失败：坏例（同一坐标只改主段落、漏改表格行）下须点名该断言失败
- **GREEN 判定器**: ORACLE-PRUNE-COORD 与 ORACLE-PRUNE-SIZE 同断言在恢复后转绿；断言位置=`tests/contract/skill-prune-contract.test.mjs`（本卡新建）
- **证据**: `acceptance/AC-PRUNE-007/receipt/bad.*`、`receipt/good.*`
- **覆盖上限**: 只覆盖 `skills/skill-prune/` 内的坐标与长度，不覆盖全仓
- **停止 / 恢复**: 坏例不红时停 T004 修检查，不删断言、不改正文迁就检查
- **完成**: 前置＝`node --test` 两次退出码；完成条件＝坏例非零且点名、好例零

### 任务 5：小样本跑完四步的运行面

为什么做：R34 要 A/B/C 各 3 次，P4 的 A/B/C 命名、C 的严格隔离与「只差被测文本」三项不符（G1、G2、G6）。
谁在什么时候用：`g1-eval-runner`｜T001–T002 定稿后的第一次盲测｜拿 `references/inventory.md` 与预登记页｜看到 9 个运行目录与逐次打开清单｜不把 12 次四组条件当 A/B/C。
交付什么：预登记页（一条淘汰线）、9 个运行目录（各带分数与实际打开）、leak 表、E 回执。
不做什么：不改被审样本文件；不做 F/D/M/N；不拿自述当打开记录。
前置：T001、T002；被测对象是 `skills/skill-prune/SKILL.md` 的候选字节（重写后冻结 sha256），A 挂全量、B 挂领域、C 只挂 `AGENTS.md`。
怎么做：写预登记（任务、A/B/C 定义、评分表、一条线、证据位置）→ 在干净提交上各跑 3 次 → 逐次留 transcript → 解析出打开清单 → 落 leak 表。
怎么验收：验收 4、9、11、13；9 个目录与 leak 表可打开。
证据：`acceptance/AC-PRUNE-004/index.json`、`acceptance/AC-PRUNE-009/never-opened.md`。
下游（含何时停）：T006 判分只用这批运行；跑不满 9 次就记 incomplete＋owner，不凑数。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**: R-34；FR-PRUNE-004、FR-PRUNE-005、FR-PRUNE-006；AC-PRUNE-004、AC-PRUNE-009、AC-PRUNE-013、AC-PRUNE-017
- **输入**: T001、T002 定稿；样本文件路径（预登记里写死）
- **文件 / 符号**: 符号：`ORACLE-PRUNE-RUNS` 的人读协议（9 个运行目录与挂载集合）；文件：证据根 `acceptance/AC-PRUNE-004/`，非代码文件
- **动作**: 写预登记 → 建三个条件 → 各跑 3 次 → 留 transcript → 解析打开清单
- **使用场景**: `g1-eval-runner`｜第一次盲测｜`references/scorecard.md`｜看到 9 个运行目录｜不把四组条件当 A/B/C
- **输出 / 失败**: 输出预登记、9 个目录、leak 表；失败是运行 8 个或 C 条件仍挂 `skills/`
- **边界 / 禁止改动**: 被审样本、`workflows/`、`skills/` 其它文件
- **依赖**: T001、T002
- **测试层级 / 技能**: 人读协议＋机器读数；主技能 `skills/run-phase/SKILL.md`；测面＝目录计数与 transcript 解析
- **场景 / 夹具或服务**: 正常＝9 个目录各带分数；反向＝同一提交跑 9 次但文本未变（判不可比）
- **RED/GREEN 门禁命令**: node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P1-skill-prune.md
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-RUNS 断言必须失败：C 目录 transcript 出现 `skills/` 打开记录即判该项失败
- **GREEN 判定器**: ORACLE-PRUNE-RUNS 转绿（A/B/C 各 3 个、共 9 个）；断言位置=人读协议＋`g1-eval-judge`（判者角色 id）
- **证据**: `acceptance/AC-PRUNE-004/index.json`、`acceptance/AC-PRUNE-009/never-opened.md`
- **覆盖上限**: 只证明这一轮运行，不证明全仓效果
- **停止 / 恢复**: 缺少隔离环境时记 `unavailable`＋owner＋恢复条件，停该条件，其余两条件继续
- **完成**: 前置＝9 个目录；完成条件＝leak 表由 transcript 解析、E 有红绿回执

### 任务 6：盲评与分数决定

为什么做：R34 要独立模型裁判与去标识；R35 要 8 列分数、未测保旧、从未打开清单与五件交付。
谁在什么时候用：`g1-eval-judge`｜9 次运行都结束后｜拿匿名成品与 `references/scorecard.md`｜看到 8 列分数与一条结论｜不改被审正文。
交付什么：8 列分数表、裁判原件（模型 id 与执行者不同）、密封映射、从未打开清单、五件交付物。
不做什么：不拿同家族模型冒充独立；不在裁判输入里留 SHA、分支名与作者备注。
前置：T005 的 9 个运行。
怎么做：剥标识（去 diff 头、分支、备注）→ 密封映射 → 独立模型判分（正负探针）→ 按预登记的一条线判 → 填 8 列 → 列从未打开清单。
怎么验收：验收 8、9、14、15。
证据：`acceptance/AC-PRUNE-008/judge.json`、`AC-PRUNE-014/grep.txt`、`AC-PRUNE-015/five.md`。
下游（含何时停）：T008 复测绑这次的 sha256；裁判不可用就记 unavailable，不用同族顶。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，可跳过（人可跳过）**

- **任务编号**：T006
- **来源 / FR / AC**: R-34 / R-35；FR-PRUNE-007、FR-PRUNE-008、FR-PRUNE-011；AC-PRUNE-008、AC-PRUNE-009、AC-PRUNE-014、AC-PRUNE-015、AC-PRUNE-018
- **输入**: T005 的 9 个运行；预登记页
- **文件 / 符号**: 符号：`ORACLE-PRUNE-BLIND` 的人读协议（裁判 identity 与输入扫描）；文件：证据根 `acceptance/AC-PRUNE-008/`，非代码文件
- **动作**: 剥标识 → 密封映射 → 换模型判 → 按线判 → 填 8 列 → 列清单
- **使用场景**: `g1-eval-judge`｜9 次运行结束后｜`references/scorecard.md`｜看到 8 列与一条结论｜不改正文
- **输出 / 失败**: 输出分数表与裁判原件；失败是裁判与执行者同家族或输入含 SHA
- **边界 / 禁止改动**: 运行原件、被审正文
- **依赖**: T005
- **测试层级 / 技能**: 人读协议＋grep 抽查；主技能 `skills/wh-review/SKILL.md`
- **场景 / 夹具或服务**: 正常＝8 列全填；反向＝把短 SHA 当已去标识（判不过）
- **RED/GREEN 门禁命令**: node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P1-skill-prune.md
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-BLIND 断言必须失败：裁判输入命中 40 位 SHA 或裁判与执行者同家族时判该项失败
- **GREEN 判定器**: ORACLE-PRUNE-BLIND 转绿（0 命中且裁判模型 id 与执行者不同）；断言位置=`acceptance/AC-PRUNE-014/grep.txt`＋`g1-eval-judge`
- **证据**: `acceptance/AC-PRUNE-008/judge.json`、`AC-PRUNE-015/five.md`
- **覆盖上限**: 只证明这一题的分数，不跨题复用
- **停止 / 恢复**: 独立模型不可用时记 `unavailable`＋owner，不用同族顶；恢复条件＝配置出现异族 provider
- **完成**: 前置＝grep 读数；完成条件＝裁判独立、8 列齐、五件各可打开

### 任务 7：12 条清单逐条过两个候选

为什么做：R35 要两个大技能的核心要点显式保留，候选不过就不采用；现版正文与 references 里这条清单不存在。
谁在什么时候用：`g1-candidate-judge`｜准备决定是否采用精简候选之前｜拿 `workflows/start-task/SKILL.md` 与 `workflows/build-task/SKILL.md`｜看到 12 行结论｜不改候选正文。
交付什么：12 行结论表，每行给通过/不过与依据行号；不过的写「不采用」与缺哪条。
不做什么：不改两个候选；不用候选自己的话当清单（清单来自重设计 §六）。
前置：T001 的清单定稿。
怎么做：逐条对两个候选各判 6 条，每条给行号；判不出的写「答不出」并标不采用。
怎么验收：验收 5。
证据：`acceptance/AC-PRUNE-005/checklist-12.md`。
下游（含何时停）：G 试点的采用结论用这张表；12 行不满就停 T007 补判，不凑结论。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**: R-35；FR-PRUNE-010；AC-PRUNE-005
- **输入**: T001 的 12 条清单；两个候选正文（`workflows/start-task/SKILL.md` 192 行、`workflows/build-task/SKILL.md` 153 行）
- **文件 / 符号**: 符号：`ORACLE-PRUNE-CHECK12` 的人读协议（12 行结论表）；文件：证据根 `acceptance/AC-PRUNE-005/`，非代码文件
- **动作**: 12 条逐条判 → 每行给行号 → 不过的写不采用
- **使用场景**: `g1-candidate-judge`｜决定是否采用候选前｜`workflows/start-task/SKILL.md`｜看到 12 行结论｜不改候选
- **输出 / 失败**: 输出 12 行表；失败是某行只写「符合」
- **边界 / 禁止改动**: 两个候选正文、其它 `workflows/`
- **依赖**: T001
- **测试层级 / 技能**: 人读协议；主技能 `skills/spec-plan/SKILL.md`
- **场景 / 夹具或服务**: 正常＝12/12；反向＝两候选 6/6 全过但清单抄自候选（判不过）
- **RED/GREEN 门禁命令**: node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P1-skill-prune.md
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-CHECK12 断言必须失败：结论表不足 12 行或某行无行号时判该项失败
- **GREEN 判定器**: ORACLE-PRUNE-CHECK12 转绿（12 行结论且每行带行号）；断言位置=人读协议＋`g1-candidate-judge`
- **证据**: `acceptance/AC-PRUNE-005/checklist-12.md`
- **覆盖上限**: 只判这 12 条，不判候选其余质量
- **停止 / 恢复**: 判不出时写「答不出」并记 owner，不编结论
- **完成**: 前置＝12 行读数；完成条件＝12 行各带结论与行号

### 任务 8：最终字节复测与 G1–G9 关闭表

为什么做：G6 要求最终候选在最终字节上被测，R35 要求未测保旧；现版结论只绑旧底板，最终 N3 从未测。
谁在什么时候用：`g1-release-reader`｜决定采用或保旧之前｜拿仓内最终 `SKILL.md` 与分数表｜看到结论 sha256 与仓内 sha256 相等｜不改被审正文。
交付什么：复测原件（或「未测＋保旧」记录）、G1–G9 九行关闭表、A1–A15 汇总。
不做什么：不把旧分迁给新字节；不改已定的预登记线。
前置：T004、T006、T007。
怎么做：算仓内 `sha256` → 与分数绑定值比 → 不等则按要求重跑受影响条件或记未测保旧 → 填九行关闭表。
怎么验收：验收 10、16。
证据：`acceptance/AC-PRUNE-010/sha256.txt`、`acceptance/AC-PRUNE-016/closure.md`。
下游（含何时停）：主会话按这张表收口；sha 不等且未重跑就记 incomplete，不声明完成。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T008
- **来源 / FR / AC**: R-35；FR-PRUNE-008、FR-PRUNE-015；AC-PRUNE-010、AC-PRUNE-016、AC-PRUNE-018
- **输入**: T004 的测试、T006 的分数表、T007 的清单结论
- **文件 / 符号**: 符号：`ORACLE-PRUNE-SHABIND` 的两值比对；文件：证据根 `acceptance/AC-PRUNE-010/`，非代码文件
- **动作**: 算 sha → 比对 → 不等则重跑或记未测 → 填九行关闭表
- **使用场景**: `g1-release-reader`｜采用前最后一步｜`skills/skill-prune/SKILL.md`｜看到两行 sha 相等｜不改正文
- **输出 / 失败**: 输出复测原件与九行表；失败是仍用旧分
- **边界 / 禁止改动**: 预登记线、被审正文
- **依赖**: T004、T006、T007
- **测试层级 / 技能**: 合同测试＋人读；主技能 `skills/run-phase/SKILL.md`
- **场景 / 夹具或服务**: 正常＝sha 相等；反向＝改两个字后沿用旧中位（判不过）
- **RED/GREEN 门禁命令**: node tools/cli/check-phase-acceptance.mjs --phase=specs/clean-architecture-planning-verify-20261212/phases/P1-skill-prune.md
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-PRUNE-SHABIND 断言必须失败：结论绑定 sha256 与仓内最终字节不等且未记「未测」时判失败
- **GREEN 判定器**: ORACLE-PRUNE-SHABIND 转绿（两值逐字相等，或记未测且旧字节未动）；断言位置=人读协议＋`g1-release-reader`
- **证据**: `acceptance/AC-PRUNE-010/sha256.txt`、`AC-PRUNE-016/closure.md`
- **覆盖上限**: 只证明结论与字节对得上，不证明方法有用
- **停止 / 恢复**: 不等且不能重跑时记 `incomplete`＋owner＋恢复条件，不声明完成
- **完成**: 前置＝`shasum` 读数；完成条件＝九行关闭表每行有证据或具名未闭合

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。

### 验收 1：AC-PRUNE-001 正文不超过 80 行与 5,120 字节

- 怎么验：`g1-phase-runner` 在 T001 改完后跑 `wc -lc skills/skill-prune/SKILL.md`，并把两条读数写进原件。
- 测试数据从哪来：`skills/skill-prune/SKILL.md` 本次改后的真实字节，基线 `07b0d81c` 的 153 行/13,103 B。
- 怎样算通过：行 ≤80 且字节 ≤5,120；下游 `g1-eval-runner` 拿这份正文直接开工填 5 列表，不再回头改。
- 证据是哪一份：`quality/evidence/build-code/G1/acceptance/AC-PRUNE-001/wc.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：超限回 T001 压字；退出 0 但没有输出即停，不算通过。
- 证明哪几条需求：R33、AC-PRUNE-001。
- 真走一步：陌生人首步回放落 `acceptance/AC-PRUNE-001/face-1/`，他须说出先打开哪个文件、先跑哪条命令。
- 回放钉 sha：回放与交付两批各对 `skills/skill-prune/SKILL.md` 算 `shasum -a 256`，两批逐文件相等。
- 下游角色：另一子代理｜与 T001 实现者不同父｜接受动作＝按 5 列表填一行并落 `acceptance/AC-PRUNE-004/inventory-row.md`。
- 判据时点：T001 完成之后、T002 开工之前。
- 现场来源：本阶段 T001 产生新字节。

### 验收 2：AC-PRUNE-002 独立读者能说出四步

- 怎么验：派一个没读过正文的新上下文，只给 `skills/skill-prune/SKILL.md`，要求复述四步并说出执行顺序。
- 测试数据从哪来：同一次改后的 `skills/skill-prune/SKILL.md`。
- 怎样算通过：复述出「盘点→先强制再删再缩根→盲测→按规则删并转检查」，四步不漏、顺序对；下游主会话据此确认方法可读。
- 证据是哪一份：`acceptance/AC-PRUNE-002/recital.md`（原答逐字）。
- 谁判：未参与写作的独立子代理。
- 什么条件停手：漏步或顺序错回 T001 改结构；只说「能看懂」不算。
- 证明哪几条需求：R33、AC-PRUNE-002。
- 真走一步：回放落 `acceptance/AC-PRUNE-002/face-1/`，须抄出他停在哪一句。
- 回放钉 sha：回放与交付两批对 `SKILL.md` 的 sha256 逐字相等。
- 下游角色：另一子代理｜与写卡者不同上下文｜接受动作＝把四步写进 G 组结论页并落 `acceptance/AC-PRUNE-002/accepted.md`。
- 判据时点：T001 完成之后。
- 现场来源：本阶段 T001 的新正文。

### 验收 3：AC-PRUNE-003 两张主表列数为 5 与 8

- 怎么验：`g1-test-reader` 用 `awk -F'|'` 数两个 references 的表头列数，并核每个文件只有一张主表。
- 测试数据从哪来：`skills/skill-prune/references/inventory.md`、`references/scorecard.md`。
- 怎样算通过：表头分别 5 与 8 列，无第二张主表；下游 T005 直接按这两张表填。
- 证据是哪一份：`acceptance/AC-PRUNE-003/columns.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：列数不符回 T002；出现第二张表也回 T002。
- 证明哪几条需求：R33、R35、AC-PRUNE-003。
- 真走一步：回放落 `acceptance/AC-PRUNE-003/face-1/`。
- 回放钉 sha：两批对两个 references 各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T002 不同上下文｜接受动作＝照表填一行并落 `acceptance/AC-PRUNE-003/filled-row.md`。
- 判据时点：T002 完成之后、T005 开工之前。
- 现场来源：本阶段 T002 的两张主表。

### 验收 4：AC-PRUNE-004 小样本完整跑完四步

- 怎么验：`g1-eval-runner` 在 `skills/skill-prune/SKILL.md` 候选字节上跑完盘点、E 回执、预登记、A/B/C 各 3 次与决定。
- 测试数据从哪来：预登记里写死的样本路径与 9 个运行目录 `acceptance/AC-PRUNE-004/runs/`。
- 怎样算通过：五件交付物各可打开、至少一条 E 有坏例非零与好例零、9 个目录各带分数；下游主会话据此判断 G 试点是否成立。
- 证据是哪一份：`acceptance/AC-PRUNE-004/index.json`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：运行 8 个或缺 E 回执即停该条件；条件名不是 A/B/C 也算不过。
- 证明哪几条需求：R34、AC-PRUNE-004。
- 真走一步：回放落 `acceptance/AC-PRUNE-004/face-1/`，须说出先填哪一列。
- 回放钉 sha：两批对样本文件与正文各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T005 不同父｜接受动作＝照盘点表填第二行并落 `acceptance/AC-PRUNE-004/inventory-row-2.md`。
- 判据时点：T005 完成后、T006 判分之前。
- 现场来源：本阶段 T005 的 9 次运行。

### 验收 5：AC-PRUNE-005 12 条清单逐条有结论

- 怎么验：`g1-candidate-judge` 对 `workflows/start-task/SKILL.md` 与 `workflows/build-task/SKILL.md` 各判 6 条。
- 测试数据从哪来：两个候选正文与 T001 的清单。
- 怎样算通过：12/12 有结论且各带行号；下游主会话按表决定采用或保旧。
- 证据是哪一份：`acceptance/AC-PRUNE-005/checklist-12.md`。
- 谁判：未参与写作的独立子代理。
- 什么条件停手：某行只写「符合」即回 T007 补判。
- 证明哪几条需求：R35、AC-PRUNE-005。
- 真走一步：回放落 `acceptance/AC-PRUNE-005/face-1/`。
- 回放钉 sha：两批对两个候选文件算 sha256，逐文件相等（本卡不改候选，两批应相同）。
- 下游角色：另一子代理｜与 T007 不同上下文｜接受动作＝把 12 行抄进 G 组结论页并落 `acceptance/AC-PRUNE-005/accepted.md`。
- 判据时点：T007 完成之后。
- 现场来源：本阶段 T007 的结论表。

### 验收 6：AC-PRUNE-006 正文没有第二套流程、改动不越界

- 怎么验：`g1-test-reader` 跑三条命令：①`grep -nE 'F／D／M|F/D/M|十项|owner（角色）|恢复条件|N 新版|D−M|短组|九次|十二次|9 次|12 次'`；②`git diff --name-only 07b0d81c`；③`grep -c '^[0-9]\+\. '` 数「明确不做」条目。**第二套流程**的定义：同一件事有两套条件名、两段比较或两张评分表并存。
- 测试数据从哪来：`skills/skill-prune/SKILL.md`、两个 references 与本 Phase 的 diff。
- 怎样算通过：禁用词 0 命中（或只落在「明确不做」节）、改动文件全在写集内、「明确不做」恰 5 条；下游 T005 按正文执行时不再遇到两套条件名。
- 证据是哪一份：`acceptance/AC-PRUNE-006/grep.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：命中正文其余位置即回 T001 删。
- 证明哪几条需求：R35、AC-PRUNE-006。
- 真走一步：回放落 `acceptance/AC-PRUNE-006/face-1/`。
- 回放钉 sha：两批对三个文件各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T001 不同上下文｜接受动作＝按正文跑一次盘点并落 `acceptance/AC-PRUNE-006/consumer-run/`。
- 判据时点：T001 完成之后。
- 现场来源：本阶段 T001 的正文。

### 验收 7：AC-PRUNE-007 删除有依据、复发失败有检查

- 怎么验：`g1-test-reader` 跑 `node --test tests/contract/skill-prune-contract.test.mjs` 的坏例与好例，并逐条核删文对 D1–D9。
- 测试数据从哪来：新建测试文件与 T001 的 diff。
- 怎样算通过：坏例非零且点名 `ORACLE-PRUNE-SIZE` 或 `ORACLE-PRUNE-COORD`，好例零；每条删除有 D 编号；下游 T008 复测复用它。
- 证据是哪一份：`acceptance/AC-PRUNE-007/receipt/bad.exit`、`good.exit`、`deletions.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：坏例仍绿即停 T004 修检查，不删断言。
- 证明哪几条需求：R33、R35、AC-PRUNE-007。
- 真走一步：回放落 `acceptance/AC-PRUNE-007/face-1/`，须说出先跑哪条命令。
- 回放钉 sha：两批对测试文件与 `SKILL.md` 各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T004 不同父｜接受动作＝把该测试加进自己的检查清单并落 `acceptance/AC-PRUNE-007/consumer-run/`。
- 判据时点：T004 完成之后、T008 复测之前。
- 现场来源：本阶段 T004 的新测试。

### 验收 8：AC-PRUNE-008 盲评可复核

- 怎么验：`g1-eval-judge` 读分数表与裁判原件，核裁判模型 id 与执行者不同、映射密封、输入无标识。
- 测试数据从哪来：9 个运行目录与裁判原件。
- 怎样算通过：三项全过；下游主会话据分数与决定下采用或保旧。
- 证据是哪一份：`acceptance/AC-PRUNE-008/judge.json`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：裁判同家族即记不可比并停该比较。
- 证明哪几条需求：R34、AC-PRUNE-008。
- 真走一步：回放落 `acceptance/AC-PRUNE-008/face-1/`。
- 回放钉 sha：两批对分数表与 judge.json 各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T006 不同上下文｜接受动作＝按分数表复算一次中位并落 `acceptance/AC-PRUNE-008/recount.md`。
- 判据时点：T006 完成之后。
- 现场来源：本阶段 T006 的判分原件。

### 验收 9：AC-PRUNE-009 报告列出从未打开的文件

- 怎么验：`g1-eval-runner` 从逐次 transcript 解析打开清单，与报告里的「从未打开」清单对账。
- 测试数据从哪来：`acceptance/AC-PRUNE-004/runs/*/transcript.jsonl`。
- 怎样算通过：清单非空或明写「无」并给依据，数据来自解析而非自述；下游读报告的人能据此删白占上下文的文件。
- 证据是哪一份：`acceptance/AC-PRUNE-009/never-opened.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：来源是自述即停，记 incomplete。
- 证明哪几条需求：R34、R35、AC-PRUNE-009。
- 真走一步：回放落 `acceptance/AC-PRUNE-009/face-1/`。
- 回放钉 sha：两批对清单与一条 transcript 各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T005 不同上下文｜接受动作＝按清单删一行并落 `acceptance/AC-PRUNE-009/consumer-run/`。
- 判据时点：T005 完成之后、T006 出报告之前。
- 现场来源：本阶段 T005 的 transcript。

### 验收 10：AC-PRUNE-010 未测保旧

- 怎么验：`g1-release-reader` 算仓内 `sha256` 与分数绑定值比对。
- 测试数据从哪来：`skills/skill-prune/SKILL.md` 最终字节与分数表的绑定值。
- 怎样算通过：两值逐字相等；或不等但记未测且旧字节未动；下游主会话据此决定收口或重跑。
- 证据是哪一份：`acceptance/AC-PRUNE-010/sha256.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：不等且未记未测即停，记 incomplete。
- 证明哪几条需求：R35、AC-PRUNE-010。
- 真走一步：回放落 `acceptance/AC-PRUNE-010/face-1/`。
- 回放钉 sha：本条的读数就是两批 sha 比对，两次命令与值写进原件。
- 下游角色：另一子代理｜与 T008 不同父｜接受动作＝按读数在结论页写「采用/保旧」并落 `acceptance/AC-PRUNE-010/accepted.md`。
- 判据时点：T008 完成之后、收口之前。
- 现场来源：本阶段 T008 的复测读数。

### 验收 11：AC-PRUNE-011 E 的处置能打开到路径＋命令＋退出码

- 怎么验：`g1-test-reader` 逐行打开盘点表 E 行的「处置与证据」。
- 测试数据从哪来：`references/inventory.md` 的 5 列表与本次回执目录。
- 怎样算通过：每行都能打开到路径＋命令＋退出码；下游 T006 判分时不必回头问证据在哪。
- 证据是哪一份：`acceptance/AC-PRUNE-011/receipts-index.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：只写「已有测试」即回 T002 与 T005 补回执。
- 证明哪几条需求：R33、AC-PRUNE-011。
- 真走一步：回放落 `acceptance/AC-PRUNE-011/face-1/`。
- 回放钉 sha：两批对 `inventory.md` 与回执目录各取一份 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T002 不同上下文｜接受动作＝打开两行回执并落 `acceptance/AC-PRUNE-011/consumer-run/`。
- 判据时点：T005 完成之后。
- 现场来源：本阶段 T005 的回执。

### 验收 12：AC-PRUNE-012 根说明只留 J、正文不复述模板字段

- 怎么验：`g1-test-reader` 读正文第 2 步与两个 references 的表头，核是否只有一处完整陈述。
- 测试数据从哪来：三个文件定稿字节。
- 怎样算通过：正文有「根说明只留 J，能指测试/合同/模块卡的改指针」一句；表头只在 references 出现一次。
- 证据是哪一份：`acceptance/AC-PRUNE-012/root-rule.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：正文抄了表头即回 T001 删。
- 证明哪几条需求：R35、AC-PRUNE-012。
- 真走一步：回放落 `acceptance/AC-PRUNE-012/face-1/`。
- 回放钉 sha：两批对三个文件各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T001 不同上下文｜接受动作＝按第 2 步缩一次根说明并落 `acceptance/AC-PRUNE-012/consumer-run/`。
- 判据时点：T001 完成之后。
- 现场来源：本阶段 T001 的第 2 步。

### 验收 13：AC-PRUNE-013 条件名是 A/B/C 并对应三档

- 怎么验：`g1-eval-runner` 在正文、预登记与分数表三处 grep 条件名，逐条核对应。
- 测试数据从哪来：三处定稿字节与 9 个运行目录名。
- 怎样算通过：三处都出现 A/B/C 且分别对应全量/仅领域/最小根；下游 T006 按同一套名字判分。
- 证据是哪一份：`acceptance/AC-PRUNE-013/naming.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：任一处仍是 F/D/M/N 即回 T001 与 T005 改。
- 证明哪几条需求：R34、AC-PRUNE-013。
- 真走一步：回放落 `acceptance/AC-PRUNE-013/face-1/`。
- 回放钉 sha：两批对三处各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T005 不同上下文｜接受动作＝按 A/B/C 建一个运行目录骨架并落 `acceptance/AC-PRUNE-013/consumer-run/`。
- 判据时点：T005 完成之后。
- 现场来源：本阶段 T005 的条件命名与目录。

### 验收 14：AC-PRUNE-014 裁判输入去标识

- 怎么验：`g1-eval-judge` 对每份裁判输入 grep 40 位与 7 位十六进制、分支名、作者备注。
- 测试数据从哪来：`acceptance/AC-PRUNE-014/judge-input/`。
- 怎样算通过：0 命中；下游 T006 的分数据此可用。
- 证据是哪一份：`acceptance/AC-PRUNE-014/grep.txt`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：命中即回 T006 重剥标识，不重跑分数。
- 证明哪几条需求：R34、AC-PRUNE-014。
- 真走一步：回放落 `acceptance/AC-PRUNE-014/face-1/`。
- 回放钉 sha：两批对输入目录各取一份 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T006 不同上下文｜接受动作＝按去标识输入判一分并落 `acceptance/AC-PRUNE-014/consumer-run/`。
- 判据时点：T006 剥完标识、出分之前。
- 现场来源：本阶段 T006 的输入目录。

### 验收 15：AC-PRUNE-015 五件交付物各可独立打开

- 怎么验：`g1-release-reader` 对五件各跑 `test -e` 并打开正文。
- 测试数据从哪来：盘点表、回执目录、预登记页、运行记录目录、分数与决定。
- 怎样算通过：五件齐且各能打开；下游主会话据此收口。
- 证据是哪一份：`acceptance/AC-PRUNE-015/five.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：合并件冒充两件即回 T006 拆开。
- 证明哪几条需求：R35、AC-PRUNE-015。
- 真走一步：回放落 `acceptance/AC-PRUNE-015/face-1/`。
- 回放钉 sha：两批对五件各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T006 不同父｜接受动作＝只拿五件做一次复核并落 `acceptance/AC-PRUNE-015/consumer-run/`。
- 判据时点：T006 完成之后。
- 现场来源：本阶段 T006 的五件。

### 验收 16：AC-PRUNE-016 G1–G9 逐项关闭或具名未闭合

- 怎么验：`g1-release-reader` 读九行关闭表，逐行打开证据路径。
- 测试数据从哪来：`acceptance/AC-PRUNE-016/closure.md` 与前十五条的验收原件。
- 怎样算通过：九行每行有可打开证据或「未闭合＋owner＋恢复条件」；下游主会话据此写 G 试点结论。
- 证据是哪一份：`acceptance/AC-PRUNE-016/closure.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：某行只写「已修」即回 T008 补证据。
- 证明哪几条需求：R35、AC-PRUNE-016。
- 真走一步：回放落 `acceptance/AC-PRUNE-016/face-1/`。
- 回放钉 sha：两批对关闭表算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T008 不同上下文｜接受动作＝按九行写一句采用或保旧并落 `acceptance/AC-PRUNE-016/accepted.md`。
- 判据时点：T008 完成之后、主会话收口之前。
- 现场来源：本阶段 T008 的关闭表。

### 验收 17：AC-PRUNE-017 C 条件真的只挂最小根

- 怎么验：`g1-eval-runner` 解析 C 条件三个运行目录的 transcript，数 `skills/`、`specs/`、`docs/`、`GLOSSARY.md` 四类路径打开次数。
- 测试数据从哪来：`acceptance/AC-PRUNE-004/runs/C1..C3/transcript.jsonl`。
- 怎样算通过：四类打开次数各为 0，C 目录挂载清单只有 `AGENTS.md`；下游 T006 判分时不必再问 C 挂了几份文档。
- 证据是哪一份：`acceptance/AC-PRUNE-017/c-isolation.json`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：任一 C 目录出现四类路径即停该条件，重跑 C 或记不可比。
- 证明哪几条需求：R34、AC-PRUNE-017。
- 真走一步：回放落 `acceptance/AC-PRUNE-017/face-1/`。
- 回放钉 sha：两批对 C 目录挂载清单与一条 transcript 各算 sha256，逐文件相等。
- 下游角色：另一子代理｜与 T005 不同上下文｜接受动作＝按 C 挂载清单复建一个空目录并落 `acceptance/AC-PRUNE-017/consumer-run/`。
- 判据时点：T005 完成之后、T006 判分之前。
- 现场来源：本阶段 T005 的 C 条件运行。

### 验收 18：AC-PRUNE-018 外源 finding 逐条四态处置

- 怎么验：`g1-release-reader` 读审查处置表，逐条核四态与理由，并打开修复项的复验位置。
- 测试数据从哪来：两路审查原件与逐条处置表。
- 怎样算通过：每条 finding 有四态之一与理由，`accepted_risk` 绑定真实答复，修复项可打开；下游主会话据此判断本包是否收口。
- 证据是哪一份：`acceptance/AC-PRUNE-018/disposition.md`。
- 谁判：未参与实现的独立子代理。
- 什么条件停手：某条只写「已处理」即回处置表补；空 findings 不当作通过。
- 证明哪几条需求：R35、AC-PRUNE-018。
- 真走一步：回放落 `acceptance/AC-PRUNE-018/face-1/`。
- 回放钉 sha：两批对处置表算 sha256，逐文件相等。
- 下游角色：另一子代理｜与处置表作者不同上下文｜接受动作＝按四态复核三条并落 `acceptance/AC-PRUNE-018/consumer-run/`。
- 判据时点：两路审查都回来后、T008 之前。
- 现场来源：本阶段第 6 步的两路审查原件。

## 怎么验证？

- **测试面一：材料形状**。`wc -lc` 与表头列数读数为准，`node --test tests/contract/skill-prune-contract.test.mjs` 承担可重复断言。
- **测试面二：登记一致**。`node tools/cli/build-skill-manifests.mjs --check` 与 `node tools/cli/check-skill-consistency.mjs --root=<工作树>` 必须各退 0。
- **测试面三：lint**。`npx --no-install markdownlint-cli2 skills/skill-prune/SKILL.md` 必须 `0 error(s)`；基线现在是 1 error（MD032 在 `:29`），重写后应消失。
- **不用测试面**：9 次盲测与人读复述属人判，按验收 2、4、8 的观察协议执行，不写成机器门。
- **证明上限**：机器面只证明字节、列数与登记一致，不证明方法有效；方法有效由 A4 的 9 次运行与 A8 的独立裁判证明。

## 下一消费者拿什么继续？

- **下游**：主会话（G 组收口人）｜拿五件交付物、8 列分数、九行关闭表与两路审查原件｜动作是写 G 试点结论并决定是否用本方法量其余需求。
- **对手方**：`workflows/start-task`、`workflows/build-task` 的维护者｜拿 12 行清单结论｜动作是决定是否采用候选。
- **残余与未闭环**：`reuse-registry.md` 一行描述同批更新，已纳入写集。
- **未验证项**：9 次运行在独立模型不可用时只能记 incomplete；本卡不预设它一定能做成。

## 派发预算

- **各次派发做什么**：T001 与 T002 同一位开发写者串行；T003 由同一写者续做；T004 由测试作者写新测试；T005 由 `g1-eval-runner` 跑 9 次；T006 派独立裁判；T007 派候选判者；T008 由复测读者做。
- **哪一段与谁并行**：T007 与 T005–T006 可并行（不同文件、不同读者）；T004 与 T005 可并行，但 T004 读正文定稿字节，须在 T001 之后。
- **超过预算写理由**：本卡不设次数上限；9 次运行是 R34 的硬要求，不是加派。
- **审查轮次**：本 Phase 只派一次独立审查与一次独立测试，按内核 R1，不重开。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `spec.md#Appendix A 增量（G1 验收面）` 与 `spec.md#功能需求（FR）` 的 `FR-PRUNE-001…015`：G1 增量已并入 spec，本节是唯一验收面（`AC-PRUNE-001…018`）
- **写入集**（推荐，不校验）: `skills/skill-prune/SKILL.md`、`skills/skill-prune/references/inventory.md`、`skills/skill-prune/references/scorecard.md`、`skills/skill-prune/skill-bundle.json`、`skills/catalog.yaml`、`repo-skills.manifest.json`、`docs/architecture/move-map.json`、`skills/reuse-registry.md`、`tests/contract/skill-prune-contract.test.mjs`
- **依赖**: none
- **消费者**: G 组收口人（主会话）
- **gate_cmd**: `node --test tests/contract/skill-prune-contract.test.mjs`
- **oracle**: ORACLE-PRUNE-SIZE；断言位置=`tests/contract/skill-prune-contract.test.mjs`（T004 新建，标签与断言同批写入；本卡写作时该文件尚不存在，属新建标签的同一批）
- **evidence_path**: `planned: quality/evidence/build-code/G1/acceptance/index.json`
- **STOP**: 正文压不进 80 行/5,120 B，或坏例不红，或 9 次运行缺隔离环境时停该条路径；找 T001／T004／T005 的持有者修；其余安全工作继续，原失败原件不删
- **覆盖 AC**: AC-PRUNE-001…AC-PRUNE-018（全部 18 条）
- **Done**: 前置＝本卡 7 条机器开工就绪命令退 0（lint 行是基线读数，不作门）、`node --test tests/contract/skill-prune-contract.test.mjs` 退 0、`markdownlint-cli2` 0 error；完成条件＝16 条验收各在 `acceptance/<AC-id>/` 有本次运行产生的原件与独立判词，且九行关闭表无未处置项；只能人读的项未执行时记 `incomplete`，不记为 Done
