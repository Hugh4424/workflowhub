# Phase P24 — 给规划路线第 2–5 步装上真门

读者：本 Phase 的执行者（run-phase）、独立审查与测试、下一位接手 make-decision 规划路线的人。
本卡只写本 Phase 的实现增量；全局产品契约与需求意图在任务证据根系，本卡不复述全文。

> 编号说明：设计包名是 P4（`quality/evidence/breakdown/package-context-pack.md` 的 `## P4｜…`），Phase 编号已被 G1 占用，lead 2026-12-13 指定本卡编号为 **P24**。
> 路线说明：lead 2026-12-13 核对需求原文后确认，R12/R15/R18 写的是 `flows/planning/{steps.json,SKILL.md}`；本任务档位是普通档，但 flow 是 **planning**。本卡只改 `workflows/make-decision/flows/planning/{SKILL.md,steps.json}`，不改 normal/small。
> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」是本文件唯一标准；本文件只说明自己的例外：任务卡与机器字段按 `skills/spec-plan/SKILL.md` 的八块骨架原词保留。

**路径根（先看这一行）**：本卡仓库路径（`workflows/…`、`tools/…`、`runtime/…`、`src/…`、`skills/…`、`specs/…`、`tests/…`、`docs/…`）相对工作树 `/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-planning-verify-20261212/`；本卡所有 `quality/…`（含 `converge/P4/`）相对**任务根** `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-planning-verify-20261212/`，不是工作树的 `specs/<task>/`。**编号映射**：设计包 n = Phase P(n+20)，n=1…20——本卡的 `converge/P<n>` 与「设计包 P<n>」用设计包号（本卡是包 4），`build-code/P<n>`、`phases/index.md` 与本卡文件名用 Phase 号；两套号不互换，写序总表见 `phases/index.md` 的「热文件 → 写序」。

## 哪些节必须写，哪些可以省？

| 二级节 | 本卡状态 | 落点或理由 |
| --- | --- | --- |
| 为什么现在做，依据是什么？ | written | 见下第一节 |
| 本 Phase 服务哪些需求与意图？ | written | 承接 R12–R15，六列表 |
| 这一 Phase 交出什么？ | written | 含开工就绪表 |
| 这一 Phase 给谁用，什么时候用？ | written | 一句主句＋四槽 |
| 开始前读什么？ | written | 锚点表 |
| 每个文件由谁改，先做什么？ | written | 写集三态与前后写者 |
| 每张任务卡怎么写？ | written | T001–T004 |
| 这一 Phase 怎么验收？ | written | 验收 1–7，排在任务卡之后 |
| 怎么验证？ | written | 测试面、基线红、全局门 |
| 下一消费者拿什么继续？ | written | 交回规划主会话与 P7 |
| 验收 Phase 才能做的检查 | not-applicable | 本 Phase 不是末验收 Phase；末验由 P7 与收口 Phase 做 |
| 机器字段（校验器用，人可跳过） | written | 文件末 |
| 派发预算 | written | 见文末 |
| 补充材料 | not-applicable | 推导、失败原件与读数都在证据根，本卡不复制 |

## 为什么现在做，依据是什么？

- **结果**：规划路线第 2 步缺一条逐条答复即红并点名；第 3 步拒绝时外部调用为 0 且有原件；第 4 步顺序颠倒、同一验收落两个任务、来源缺项/重复、某任务两人才能做完却没写理由各能红；第 5 步确认前 `prd.md` 与 `tasks/T<n>-*.md` 都写不出，确认后能首写且回读与展品一致。
- **非目标**：不重写 `task-breakdown` 的拆包方法；不改 `skills/wh-review` 的审查合同；不做 P6 的换版重写门；其它阶段的 `talk_original` 通用读法不在本卡删除，但规划第 2 步的旧声明必须替换；不给全部规划步骤加新命令。
- **与其它 Phase 的区别**：P5 管第 6–9 步；P6 管两个保存入口的换版重写与旧宽门退役；P7 铺回归网。本 Phase 只装规划路线第 2–5 步的入口门与首写门。
- **依据**：
  - 用户 2026-12-08 原话：「你的拆包逻辑有些不合理，太粗了，一个包需要开发的任务和验收的范围太多了！而且顺序也不对！需要先把一些底层机制做好，再来做优化。」（`quality/evidence/raw-requirements/2026-12-08-user-all-words.md#L123`）
  - 归档任务卡 T007 第 2–5 步原文（`specs/archive/clean-architecture-quality-plan-20261208/tasks/T007-规划流程的真实验证.md#L107-L109`）。
  - 拆包件 P4 人话卡与 R12–R15 映射（`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md#L575-L615`、`#L967-L970`）。
  - 上下文包 P4 节（`quality/evidence/breakdown/package-context-pack.md#L192` 起）。
  - 代码现状：`tools/cli/check-stage-steps.mjs#L2750` 的 `runStageStepsCheck` 只按 `completion_evidence` 读原件；`#L332` 的 `kindSpecificGap` 对 `talk_original` 只判「有答复字样」；`#L1742` 的 `breakdownArtifactCheck` 只查三节与包号；`tools/cli/stage-runtime.mjs#L2800` 的 `planningSave` 允许规划任务写 `prd.md`/`tasks/`，`#L2849` 的首写没有同版真答门；`runtime/interface/human-confirm.mjs#L305` 的 `recordConfirmation` 不核 `materialRefs` 是否存在。

## 本 Phase 服务哪些需求与意图？

编号沿用 42 条总表（R12–R15）。来源给意图翻译件的行号；意图原文与意图翻译逐字取自该件，不用本卡复述代替。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R12 | 「主会话先按实际源集合一次展示四行，向用户逐条收确认或纠正，并在现有 `quality/evidence/decision-log-refs/talk/` 批次为每条显式记原连接和对应展示字节。」 | `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:147-157`；归档原文 `T007…md#L107` | 规划第 2 步要真展示四行、真收到逐条答复、并记住是哪一版被答；四行口径按 R09 是「来源｜原话｜意图｜判据」；只写目录或只回一句总话都不算。 | `p24-planning-runner`｜第 2 步出口｜拿 `decision-log.md` 与 `talk/` 批次｜看到缺一条答复即红并点名 R 编号｜不改第 3–5 步正文 | T001 |
| R13 | 「先在 `runStageStepsCheck` 的规划投影复用现有检查，只校第 2 步该批确认和合同描述，不把第 3 步尚未产出的报告当研究开工前置。」 | `…display.md:159-169`；归档原文 `T007…md#L108` | 正式研究开工前先核第 2 步答复是不是同一版；不是就拒，且外部调用为零；内部研究与外部研究走同一判定。 | `p24-research-runner`｜第 3 步首个 search/fetch 之前、内部 brief 生成之前｜拿第 2 步批次与研究方向输入｜看到拒绝回执 `external_calls=0`、输出目录不存在｜不改检索方法 | T002 |
| R14 | 「拿一份拆包件跑检查，顺序颠倒红、同一验收落两个任务红、某任务要两人才能做完却没写理由红；独立读者能复算出同一结论。」 | `…display.md:171-181`；扩写 `quality/evidence/requirements/consolidated-42.md#L146`；原话 `raw-requirements/2026-12-08-user-all-words.md#L123` | 第 4 步拆包要真复算：一份来源只归一个主承接、一条验收只落一个任务、顺序按真实供件、别人能复算同结论，并判一人能不能做完。 | `p24-breakdown-runner`｜第 4 步出口｜拿拆包件与独立复算回执｜看到顺序颠倒/验收双落/来源缺项/两人无理由各红｜不改拆包正文 | T003 |
| R15 | 「该执笔先把同版三列薄地图存到当前任务既有证据区的本次 Talk 供件……收到真实答复后……随后同一执笔在正常保存入口首写工作树 PRD 骨架，地图须与已确认展品一致。」 | `…display.md:183-193`；扩写 `consolidated-42.md#L166`；归档原文 `T007…md#L109` | 第 5 步先把三列薄地图放证据区并真展示；收到同版真答后才允许首写工作树骨架（`prd.md` 与具名 `tasks/T<n>-*.md`）；缺供件、错版、未答、被拒时证据区草稿留着，工作树不得出现首写。 | `p24-prd-writer`｜第 5 步确认前与确认后｜拿证据区地图、确认原件与 `prd.md`/`tasks/`｜看到确认前两个 `artifact` 入口都写不出、确认后能首写且地图一致｜不改 P6 的换版重写门 | T004 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：规划第 2–5 步的四个门与 `artifact` 两个首写入口（`make-decision` 的 `planningSave`、`build-prd` 的 `prd` 分支）的门，均以「同名坏例真红、好例真绿」证明；第 2 步历史批次按启用日 grandfather，第 3–5 步对旧任务的新动作仍生效。
- **非目标**：不做 P5 的第 6–9 步门；不做 P6 的换版重写与旧宽门删除；不新增公共 runtime 行为；不改 `skills/wh-review` 合同；不改拆包正文的写作方法。
- **改动前**：第 2 步 `talk_original` 只判「有答复字样」；第 3 步无开工前同版核与外部调用计数；第 4 步只查三节与包号；第 5 步 `stage-runtime.mjs#L2800` 的 `planningSave` 首写无门，`human-confirm.mjs#L305` 不核 `materialRefs` 存在。
- **改动后**：四步各有独立门与具名缺口；第 2 步批次含四行、逐条答复、展示字节与版本；第 3 步拒绝回执 `external_calls=0`；第 4 步解析拆包件现有两张表并比独立复算回执；第 5 步地图落证据区，`artifact` 的 `make-decision`/`build-prd` 两个入口共用 `judgePrdFirstWrite`，`confirm` 按任务根核 refs 存在。
- **与相邻 Phase 的边界**：设计包 5（Phase P25）从第 6 步起读本 Phase 的第 5 步确认原件；设计包 6（Phase P26）在本 Phase 的首写门之后接管换版重写；设计包 7（Phase P27）在本 Phase 的四个 `ORACLE-P24-*` 上补正负对照。设计包 20（Phase P40）与本卡同改 `flows/planning/SKILL.md` 时串行落盘。跨 Phase 写集串行**不在本卡复述**，一律按 `phases/index.md`「热文件 → 写序」总表（`check-stage-steps.mjs`：P24→P29→P30→P32→P38；`stage-runtime.mjs`、`human-confirm.mjs`：P24→P25→P26→P30；`dispatch.mjs`：P24→P25→P30）。后写者开工前重读前写者当前字节；冲突时后写者停手，找 lead 定先后。

> **与 P26 的协调（主会话 2026-12-13 定）**：为满足 R20「首写、重写都查四件」只留一套四件与一套错误码，P26 做唯一的保存判定（首写＋重写），本卡的 `judgePrdFirstWrite` 降为被 P26 调用的纯组件；本卡第 5 步两处直接调用点在 P26 落地时移除，本卡不直接调。

- **主要风险**：① 收紧第 2 步会让当前任务历史材料变红。处置是 `config/planning-gates.json` 的启用日只豁免**启用日前已完成**的第 2 步历史批次；第 3–5 步对旧任务的新动作仍受门；同一测试必须证明「启用后新建任务被门」「启用前旧任务第 2 步不追溯」「启用前旧任务第 3 步仍被门」三件。当前任务 `created_at=2026-12-12T00:19:24.940Z` 只适用第 2 步历史豁免。② `breakdownArtifactCheck` 当前有 **9** 条基线红（8 个 `ORACLE-BREAKDOWN-*` ＋ `U-025`，见 `04-selfcheck-baseline.txt`），新增判据只允许减少、不允许增加失败名；同名新红按失败名＋断言位置区分。③ 第 5 步两个保存入口共用判定容易漂移。处置是只写一份纯函数 `judgePrdFirstWrite`，两处只做字节读取与异常映射。④ `dispatch.mjs` 同时是 P5 T15 的写集，T002 先交回当前字节，P5 后写者重读，不并行。
- **方案取舍与被否替代**：① 被否的更简做法＝只在 `steps.json` 增 `per_requirement_reply`／`display_bytes` 两种字段，由通用读法消费，不新增 rule 文件；② 不用的具体阻碍＝通用读法无法表达「展示字节与答复版本必须相等」这类跨字段相等，且收窄 `kindSpecificGap` 会波及其它流程；③ 代价＝多写三个 rule 文件、一个 `planning-evidence.mjs` 与一个记录入口。另有一条被否的合并：不把 P24 与 P6 并成一个 Phase；阻碍是 P6 要判「换版重写与旧宽门退役」两个独立结果；代价是 P6 要重读本卡的 `judgePrdFirstWrite` 并补自己的失败原件。
- **可推翻假设**：假设「`stage-runtime.mjs` 的 `artifact` 分支（`make-decision` 的 `planningSave` 与 `build-prd` 的 `prd`）是 `prd.md` 仅有的两条首写入口；`runPortableWorkflow` 只写 terminal JSON，不写 `prd.md`」。若运行时不成立（例如另有第三处写入），T004 的首写门会被绕过，P6 的换版重写门与 P7 的回归网都要返工；验证方式是用 `grep -rn "prd.md" tools runtime` 清点写入点，并在 T004 记录清点结果。
- **下一步**：T004 通过后交 P5 与 P7；P5 读第 5 步确认原件与地图，P7 把四个门纳入回归网。

### 开工就绪表

每条命令在写进本表前真跑过一次，退出码与首行输出记在证据列；以下命令在任务工作树根执行；基线 commit `55dc65c14644c4cf7ee1439189ede21ef23dfc84`，读数原件 `quality/evidence/converge/P4/04-selfcheck-baseline.txt`。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/tests/2026-12-13-038-readiness-p24-1.output` | 机器 | 计划负责人 |
| `git status --porcelain` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `grep -n "export function runStageStepsCheck" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `grep -n "export function breakdownArtifactCheck" tools/cli/check-stage-steps.mjs` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `grep -n "const planningSave" tools/cli/stage-runtime.mjs` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `grep -n "await context.artifacts.writeAtomic" tools/cli/stage-runtime.mjs` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `grep -n "export async function recordConfirmation" runtime/interface/human-confirm.mjs` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `node -e "const fs=require('fs'),c=require('crypto');console.log(c.createHash('sha256').update(fs.readFileSync('workflows/make-decision/flows/planning/steps.json')).digest('hex'))"` | 0 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs` | 1 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人判 | 计划负责人 |
| 人工核对：`04-selfcheck-baseline.txt#L35-L43` 的 9 个 `FAIL` 行与本 Phase 新判据不重叠 | 新判据失败名增加即停 T003 | `quality/tests/2026-12-13-039-readiness-p24.json` | 人 | 审查者 |

## 这一 Phase 给谁用，什么时候用？

`p24-planning-runner`｜规划任务第 2 步出口、第 3 步开工前、第 4 步出口、第 5 步首写前后｜拿 `decision-log.md`、`talk/` 批次、拆包件、证据区地图与 `prd.md`/`tasks/`｜看到四类具名缺口与两个保存入口的拒绝/放行读数｜不改 P5/P6 的判定。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `quality/evidence/breakdown/package-context-pack.md#L192` 起的 P4 节 | 原始意图、现状、方案选项与五处同批改清单 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-display.md:147-193` | R12–R15 的意图翻译与原句 | 写卡前 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md#L1335-L1374` | 任务表（任务、包、需求、写集、验收一句、依赖） | T003 前 |
| `quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md#L960-L1000` | 需求→包→任务→AC 表 | T003 前 |
| `tools/cli/check-stage-steps.mjs:2750`（`runStageStepsCheck`） | 规划步投影与完成判据的唯一入口 | T001 前 |
| `tools/cli/check-stage-steps.mjs:1742`（`breakdownArtifactCheck`） | 现有拆包三节判据与返回形状 | T003 前 |
| `tools/cli/stage-runtime.mjs:2784-2850`（`artifact` 分支） | 首写门要插的位置与 `planningSave` 条件 | T004 前 |
| `runtime/interface/human-confirm.mjs:305`（`recordConfirmation`） | `materialRefs` 存在性校验的位置 | T004 前 |
| `skills/deep-research/scripts/research-run.mjs:28`（`runResearch`） | 第 3 步首个 search/fetch 回调前的插入点 | T002 前 |
| `skills/decision-maker/scripts/dispatch.mjs:68`（`verifyUpstreamEvidence`） | 内部研究的 brief 前置门要接在同一处 | T002 前 |
| `workflows/make-decision/flows/planning/steps.json:23-130` | 第 2–5 步的现声明与证据位 | T001/T004 前 |
| `tests/contract/check-stage-steps.test.mjs` | 既有 262 例的基线红与坏例风格 | T001 前 |

## 每个文件由谁改，先做什么？

- **新增**：`src/planning-gate/domain/planning-reply-rule.mjs`、`src/planning-gate/domain/breakdown-recompute-rule.mjs`、`src/planning-gate/domain/prd-first-write-rule.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/record-planning-evidence.mjs`、`config/planning-gates.json`、`tests/contract/planning-step-gates.test.mjs`。
- **修改**：`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、`runtime/task/final-chain-runner.mjs`、`runtime/interface/human-confirm.mjs`、`skills/deep-research/scripts/research-run.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、`docs/architecture/move-map.json`。
- **证据根**：`quality/evidence/converge/P4/`（相对任务根；实际任务根由调用方给出，不在卡里写死）。
- **角色映射**：`p24-gate-author`＝T001/T002/T003 的唯一写者（同一文件串行）；`p24-prd-gate-author`＝T004 的唯一写者；`p24-test-reader`＝T001–T004 的红绿执行者；`p24-independent-recompute-reader`＝T003 的复算回执作者。
- **禁止改动**：`tools/cli/check-requirements-table.mjs`（lead 当前修改中）、`skills/wh-review/`、`skills/task-breakdown/`、`specs/archive/`、`P1-skill-prune.md`、`phases/index.md`。

| 路径 | 三态 | 改什么 | 唯一 writer | consumer | 依赖输入 |
| --- | --- | --- | --- | --- | --- |
| `src/planning-gate/domain/planning-reply-rule.mjs` | NEW | 纯判断：四行「来源｜原话｜意图｜判据」、逐条答复、来源正本差集、展示字节与版本 | T001 | `runtime/stage/planning-evidence.mjs` | R12 |
| `src/planning-gate/domain/breakdown-recompute-rule.mjs` | NEW | 纯判断：唯一承接、唯一验收、依赖顺序、一人做完 | T003 | `planning-evidence.mjs` | R14 |
| `src/planning-gate/domain/prd-first-write-rule.mjs` | NEW | 纯判断：地图三列、展示回执、确认 refs、首写资格 | T004 | `stage-runtime.mjs` 两个入口 | R15 |
| `runtime/stage/planning-evidence.mjs` | NEW | 读文件、解析 JSON、调纯判断、返回具名缺口 | 串行写者（T001→T003→T004） | `check-stage-steps.mjs`、`stage-runtime.mjs` | 三个 rule 文件 |
| `tools/cli/record-planning-evidence.mjs` | NEW | 私有记录入口：只写 step2-replies / prd-map / breakdown-recompute 三个 slug，走 `appendRecord` | T001 | 规划主会话 | `runtime/interface/safe-write.mjs` |
| `tools/cli/check-stage-steps.mjs` | MODIFY | 注册 `planning_replies`／`prd_map`／`breakdown_recompute` 三种证据；第 2–5 步规划投影调门；`kindSpecificGap` 读三种新形状 | T001→T002→T003→T004 串行 | 规划步出口 | T001 的 rule |
| `tools/cli/stage-runtime.mjs` | MODIFY | `artifact` 的 `make-decision` 与 `build-prd` 两个分支首写前调 `judgePrdFirstWrite`；`confirm` 按任务根核 refs 存在 | T004 | 保存入口 | T003 的复算回执 |
| `runtime/task/final-chain-runner.mjs` | MODIFY | `EVIDENCE_KINDS` 增三种 kind 名 | T001 | 声明面与检查器共用词表 | R12–R15 |
| `runtime/interface/human-confirm.mjs` | MODIFY | `recordConfirmation` 增 refs 存在性校验（显式传任务根，不用默认 cwd） | T004 | `stage-runtime` confirm | R15/E3 |
| `skills/deep-research/scripts/research-run.mjs` | MODIFY | `runResearch` 增 `openGate` 与 `external_calls` 计数；拒绝时零回调；缺门即 blocked | T002 | 规划第 3 步 | R13 |
| `skills/decision-maker/scripts/dispatch.mjs` | MODIFY | brief 发布前调同一 `judgeResearchOpen`；拒绝时 exit 1、不建输出目录 | T002 | 内部研究 brief | R13 |
| `workflows/make-decision/flows/planning/SKILL.md` | MODIFY | 第 2–5 步的方法正文与同批改清单 | 各任务只改本步段落，按 T001→T004 串行 | 规划执行者 | R12–R15 |
| `workflows/make-decision/flows/planning/steps.json` | MODIFY | 第 2 步 `planning_replies`、第 3 步 `research_open`、第 4 步 `breakdown_recompute`、第 5 步 `prd_map`（替换 `prd.md#任务地图` 与 `human-confirmations/` 目录声明） | 各任务只改本步条目 | 检查器 | 同上 |
| `config/planning-gates.json` | NEW | 启用日 `activated_at=2026-12-13T23:59:59+08:00`、`owner=p24-gate-author`、删除条件 | T001 | `planning-evidence.mjs` | 过渡决策 |
| `docs/architecture/move-map.json` | MODIFY | 新增七个文件的职责与 owner | T004 | `verify-structure` | 文件定稿 |
| `tests/contract/planning-step-gates.test.mjs` | NEW | 四组坏例与好例；标签 `ORACLE-P24-*` | T001–T004 同批追加 | P7 回归网 | 各任务定稿 |

- **定序写主**：`check-stage-steps.mjs` 同一时刻只有 T001/T002/T003/T004 一位持笔者；`stage-runtime.mjs` 与 `human-confirm.mjs` 由 T004 一位持笔者；`dispatch.mjs` 由 T002 持笔，P5 T15 从 T002 交回的当前字节续写，不并行；`planning/SKILL.md` 与 `steps.json` 按任务顺序逐段接力，后写者开工前重读前写者当前字节。
- **接口符号清单**：`runStageStepsCheck`、`breakdownArtifactCheck`、`kindSpecificGap`、`runResearch`、`recordConfirmation`、`judgePrdFirstWrite`；不改前五个的公开签名，只加可选参数与返回缺口。
- **合并责任**：T001 的 rule 与 evidence kind 是 T002/T003/T004 的共同前置；T001 未完成前 T002/T003 不写检查器；T003 未完成前 T004 不写首写门。

## 每张任务卡怎么写？

### 任务 1：第 2 步逐条答复与版本绑定门

为什么做：现版第 2 步只读 `talk/` 目录，`kindSpecificGap` 对 `talk_original` 只判「有答复字样」，目录又被 `readDeclaredEvidence` 判为「导航，不满足完成声明」；结果是要么靠 facts 动态 ref 冒过，要么整步读不到证据，分不清「真展示并答过」与「目录存在」。
谁在什么时候用：`p24-gate-author`｜第 2 步出口被判之前｜拿 `decision-log.md`、`talk/` 批次与 `steps.json`｜看到缺一条逐条答复即红并点名 R 编号｜不改第 3–5 步。
交付什么：一个新证据形状 `step2-replies.v1`、一个私有记录入口、一个纯判断 `judgeStep2Replies`、检查器第 2 步规划投影的调用、`planning/SKILL.md` 第 2 步与 `steps.json` 第 2 步的声明、`config/planning-gates.json`（启用日／owner／删除条件见写集）。
不做什么：不改其它阶段的 `talk_original` 通用读法；规划第 2 步的旧声明必须替换，并做消费者清点（`grep -rn "talk_original" workflows/make-decision/flows` 逐条标「本步已替换／其它步保留」）；不要求用户重答历史批次；不把目录存在当完成。
前置：R12 意图翻译与 R09 的四行口径；`config/planning-gates.json` 的启用日。
怎么做：先写坏例——临时任务根只有一份组级答复、42 条无逐条条目，跑检查器必须红并点名第一条缺答复的 R 编号；再写 `planning-reply-rule.mjs` 的纯判断（四行标签恰为「来源｜原话｜意图｜判据」；`source_index_ref` 指向当前需求正本且 sha 相等，从该正本解析出的 id 集合与 `source_set` 完全相等；`source_set` 与 `replies` 的 id 集合相等；每条 `answer` 非空、`reply_ref` 可读且 sha 相等且不同 id 不复用同一 `reply_ref`、`display_sha256` 与 `display.sha256` 相等、`version` 与 `answered_version` 相等）；再写 `config/planning-gates.json` 并让门按「第 2 步历史批次豁免、第 3–5 步始终生效」读；再写 `planning-evidence.mjs` 的读文件与「最新批次唯一」解析；再在 `runStageStepsCheck` 的规划第 2 步调它，把缺口写成 `planning_step2_reply_missing` 一类具名 kind 并令该步 `未留痕`；再写 `record-planning-evidence.mjs`，只允许三个 slug，走 `appendRecord`；最后改方法正文与 `steps.json`，并记录 `talk_original` 消费者清点结果。
怎么验收：验收 1、7；坏例与好例各留原件。
证据：`quality/evidence/build-code/P24/acceptance/AC-12/`、`.../AC-12/reply-batch.json`。
下游（含何时停）：T002 读 `answered_version`；若批次里出现「未确认」条目，门必须红，不许把未确认当已答。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**: R-12；AC-12；spec FR：FR-P24-001；本卡验收 1
- **输入**: `workflows/make-decision/flows/planning/steps.json:23-40`（现 `talk_original` 声明）；`tools/cli/check-stage-steps.mjs:332`（`kindSpecificGap`）；`:2750`（`runStageStepsCheck`）；`config/planning-gates.json`
- **文件 / 符号**: 文件：`src/planning-gate/domain/planning-reply-rule.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/record-planning-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`runtime/task/final-chain-runner.mjs`、`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、`tests/contract/planning-step-gates.test.mjs`；符号：`judgeStep2Replies`、`planning_replies`
- **动作**: 坏例红 → 纯判断（含来源正本差集与 reply_ref 唯一）→ 读文件适配 → 检查器第 2 步接线 → 记录入口 → 方法正文与步骤表 → `talk_original` 消费者清点
- **使用场景**: `p24-gate-author`｜第 2 步出口判定前｜`quality/evidence/decision-log-refs/talk/`｜看到缺答复即红并点名｜不改第 3–5 步
- **输出 / 失败**: 输出新证据形状与门；失败信号是组级答复仍绿、目录存在仍绿、版本不同仍绿
- **边界 / 禁止改动**: `skills/task-breakdown/`、`skills/wh-review/`、`P1-skill-prune.md`、`phases/index.md`、`tools/cli/check-requirements-table.mjs`
- **依赖**: P22（包 2：四行口径与逐条确认）；`reply_ref` 复用拆包件里包 2 第 7 个任务的答复原件，不另立第二正本
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝`tests/contract/planning-step-gates.test.mjs` 与 `check-stage-steps.test.mjs` 的基线比对
- **场景 / 夹具或服务**: 正常＝42 条逐条有答复且同版；反向＝1 份组级答复、42 条无条目答复、答复版本 v2 而展示 v3、从 `source_set` 删一条需求、两个 id 复用同一 `reply_ref`（五种都判不过）
- **RED/GREEN 门禁命令**: npx --no-install vitest run tests/contract/planning-step-gates.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P24-STEP2-REPLY 必须失败：坏例只有组级答复、来源正本少一条、或两个 id 复用同一答复时检查器仍投影 `已完成`，或缺口未点名缺答复的 R 编号
- **GREEN 判定器**: ORACLE-P24-STEP2-REPLY 转绿（缺任一条即红并点名；42 条齐且同版才绿）；断言位置=`tests/contract/planning-step-gates.test.mjs`
- **证据**: `quality/evidence/build-code/P24/acceptance/AC-12/`
- **覆盖上限**: 只证明第 2 步的答复形状与版本；不证明答复内容对不对，也不证明答复来自用户——后者由主会话的 talk 批次与用户原答承担，本门不冒充。验收 1 另加一条「规划者自造 42 份 reply_ref」反例。
- **停止 / 恢复**: 组级答复仍绿时停 T001 修门，不改断言降标准；恢复由 T001 执行者重读 R12 原文
- **完成**: 前置＝坏例红读数；完成条件＝`ORACLE-P24-STEP2-REPLY` 坏例红、好例绿，且 `steps.json` 第 2 步已改声明

### 任务 2：第 3 步开工前同版核与外部调用为零

为什么做：现版第 3 步的 `solutionResearchGateGaps` 在研究产出后读 `decision-log.md#方案调研与确认`，不是开工前；拒绝时没有外部调用计数，钱和时间已经花掉。
谁在什么时候用：`p24-research-runner`｜第 3 步首个 search/fetch 之前、内部 brief 生成之前｜拿第 2 步批次与研究方向输入｜看到拒绝回执 `external_calls: 0`、输出目录不存在｜不改检索方法。
交付什么：`runResearch` 的 `openGate` 输入（规划时缺门即 `blocked`，不得静默通过）、`external_calls` 计数、拒绝时的 `blocked` 回执（不调 `search`/`fetch`）、`dispatch.mjs` 内部 brief 前置的同版判定、检查器第 3 步对回执的同版绑定判据。
不做什么：不改 `deep-research` 的 R0–R5 检索顺序；不把第 3 步尚未产出的报告当开工前置；不新增公共 runtime 行为。
前置：T001 的批次形状与 `answered_version`。
怎么做：先写坏例——第 2 步批次 `answered_version=v2`、当前展示 v3，注入会抛错的 `search`/`fetch`，跑 `runResearch` 必须返回 `state=blocked` 且两回调调用次数为 0；再对 `dispatch.mjs` 跑内部 brief 同一错版，必须 exit 1 且输出目录不存在；再把 `openGate` 判定放在 `runResearch` 第一个回调之前，计数在每次真正调用前加一；规划时没有 `openGate` 也必须 `blocked`；再把 `blocked` 回执写到 `recordDir` 并带 `input_gate` 与 `external_calls`；再在 `runStageStepsCheck` 第 3 步读回执：合法报告要求 `input_gate.answered_version === 当前 step2 批次 answered_version` 且 `external_calls` 为整数（外部研究 >0、内部研究可为 0），拒绝回执要求 `external_calls === 0`；最后改方法正文与 `steps.json`。
怎么验收：验收 2、7；拒绝与合法两条都留原件。
证据：`quality/evidence/build-code/P24/acceptance/AC-13/`。
下游（含何时停）：第 4 步只接受 `state=completed` 且 `input_gate` 同版的报告；`blocked` 回执停在第 3 步，不进入拆包。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**: R-13；AC-13；spec FR：FR-P24-002；本卡验收 2
- **输入**: `skills/deep-research/scripts/research-run.mjs:28`；`skills/decision-maker/scripts/dispatch.mjs:68`；T001 的批次；`planning/steps.json:40-57`
- **文件 / 符号**: 文件：`skills/deep-research/scripts/research-run.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、`tests/contract/planning-step-gates.test.mjs`；符号：`runResearch`、`verifyUpstreamEvidence`、`external_calls`、`openGate`
- **动作**: 坏例注入零回调 → 前置判定 → 计数 → blocked 回执 → 检查器绑定 → 方法正文
- **使用场景**: `p24-research-runner`｜首个检索/抓取之前｜第 2 步批次与研究方向（`skills/deep-research/scripts/research-run.mjs`）｜看到 `external_calls: 0` 与具名缺口｜不改检索方法
- **输出 / 失败**: 输出 blocked 回执与合法报告绑定；失败是拒绝后仍调用、或计数缺失
- **边界 / 禁止改动**: `skills/deep-research/SKILL.md` 的检索顺序、`skills/solution-research/` 的合同、`runtime/` 公共行为
- **依赖**: T001
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝零回调断言与回执字段
- **场景 / 夹具或服务**: 正常＝同版时两个回调各 1 次、内部 brief 生成成功；反向＝错版时 0 次、内部 brief exit 1 且输出目录不存在、规划时缺 `openGate` 也 blocked；工具不可用记 `tool_unavailable` 且计数仍为 0
- **RED/GREEN 门禁命令**: npx --no-install vitest run tests/contract/planning-step-gates.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P24-STEP3-ZERO-CALL 必须失败：错版时 `runResearch` 仍调用 search 或 fetch、`dispatch.mjs` 仍生成 brief，或回执没有 `external_calls`
- **GREEN 判定器**: ORACLE-P24-STEP3-ZERO-CALL 转绿（错版零回调、内部 brief exit 1 且无输出目录、回执 `external_calls=0`；合法版同版且计数为整数）；断言位置=`tests/contract/planning-step-gates.test.mjs`
- **证据**: `quality/evidence/build-code/P24/acceptance/AC-13/`
- **覆盖上限**: 只证明「拒绝时零外部调用与内部 brief 不生成」；不证明检索质量与外部结果可信
- **停止 / 恢复**: 拒绝后仍调用即停 T002，先修门再谈检索；恢复由 T002 执行者重读 R13 原文
- **完成**: 前置＝坏例红读数；完成条件＝零回调坏例红、合法好例绿、回执字段可读

### 任务 3：第 4 步拆包复算与最小链

为什么做：现版 `breakdownArtifactCheck` 只查三节在不在、包号连不连续；唯一承接、唯一验收、依赖顺序、独立复算与「一人做完」都没有判据。用户在 12-08 原话里点名「太粗了、顺序也不对」。
谁在什么时候用：`p24-breakdown-runner`｜第 4 步出口与首次派包作者前｜拿拆包件的任务表与需求→AC 表｜看到顺序颠倒/验收双落/来源缺项/两人无理由各红｜不改拆包正文。
交付什么：`breakdownArtifactCheck` 的新判据（解析现有任务表与 AC 表，不建第二张表）、独立复算回执形状 `breakdown-recompute.v1`（固定落点 `quality/evidence/breakdown/<task-id>-breakdown-recompute.json`）、检查器在规划第 4 步的调用、方法正文与 `steps.json` 第 4 步声明。
不做什么：不改 `skills/task-breakdown/` 的拆包方法；不新增 JSON 任务表；不把包号连续当拆法成立；不把 9 条基线红算进本任务。
前置：T001 的批次（顺序判据要读第 2 步同版答复对应的需求集合）。
怎么做：先写五个坏例——①把 `T12` 的依赖改成 `T13`（依赖指向后出现的任务），必须红并点名循环/倒序；②同一 `AC-12` 出现在 `T10` 与 `T11` 两行，必须红并点名双落；③任务表从第 2 步同版来源集合里少一条 R，必须红并点名缺项；④同一 R 在任务表出现两行，必须红并点名重复；⑤独立复算回执的 `one_person` 里某任务缺判断、或判 `two` 却没写理由/复核人，必须红。再写纯判断 `judgeBreakdownRecompute`：解析任务表的「任务｜包｜需求｜写集｜验收一句｜依赖」与 AC 表的「R → 包 → 任务 → AC」，要求任务表与 AC 表的 R 集合、第 2 步来源集合三向相等；每个 AC 恰一行；依赖只指向表中更早出现的任务、无环；独立回执必须给每个任务一条 `one_person` 判断（`one` 或 `two`），`two` 必须带理由与复核人。再写独立复算回执：`reader_id`、`source_sha256`、`mapping`、`dependencies` 与 `one_person`，检查器重算后逐项比对；`reader_id` 不得等于检查器执行者 id，相等即红。最后接进 `breakdownArtifactCheck`，并在函数内标出新旧分界：旧三节/包号 gaps 归 P6/T20 退役，新承接/验收/来源/顺序/one_person gaps 归本卡保留；P6 只删旧 gaps，不删新 gaps。第 4 步对旧任务的新动作仍生效，不随第 2 步历史豁免。
怎么验收：验收 3、4、7；五坏例各留原件，独立复算回执留原件。
证据：`quality/evidence/build-code/P24/acceptance/AC-14a/`、`.../AC-14b/`。
下游（含何时停）：第 5 步首写门读本任务的复算回执；五坏例任一不红就停 T003，不进入 T004。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**: R-14；AC-14a、AC-14b；spec FR：FR-P24-003；本卡验收 3、4
- **输入**: `tools/cli/check-stage-steps.mjs:1742`；拆包件任务表 `#L1335-L1374`；AC 表 `#L960-L1000`；独立复算回执
- **文件 / 符号**: 文件：`src/planning-gate/domain/breakdown-recompute-rule.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、`tests/contract/planning-step-gates.test.mjs`；符号：`breakdownArtifactCheck`、`judgeBreakdownRecompute`
- **动作**: 五坏例红 → 纯判断（含来源三向差集与 one_person）→ 回执形状 → 检查器接线 → 方法正文
- **使用场景**: `p24-breakdown-runner`｜第 4 步出口｜拆包件与独立复算回执（`src/planning-gate/domain/breakdown-recompute-rule.mjs`）｜看到五坏例各红｜不改拆包正文
- **输出 / 失败**: 输出新判据与回执；失败是顺序颠倒仍绿、AC 双落仍绿、来源缺项/重复仍绿、one_person 缺判断或 two 无理由仍绿
- **边界 / 禁止改动**: `skills/task-breakdown/`、拆包正文、`specs/` 归档
- **依赖**: T001
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝五坏例与独立复算比对
- **场景 / 夹具或服务**: 正常＝任务表依赖全向后、AC 唯一、来源三向相等、每个任务有 one_person 判断；反向＝倒序、双落、来源缺项、来源重复、two 无理由；独立复算回执来自未参与写拆包的读者
- **RED/GREEN 门禁命令**: npx --no-install vitest run tests/contract/planning-step-gates.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P24-BREAKDOWN-RECOMPUTE 必须失败：倒序、AC 双落、来源缺项/重复、one_person 缺判断或 two 无理由任一仍判 `已完成`
- **GREEN 判定器**: ORACLE-P24-BREAKDOWN-RECOMPUTE 转绿（五坏例各红并点名；好例与独立复算回执一致）；断言位置=`tests/contract/planning-step-gates.test.mjs`
- **证据**: `quality/evidence/build-code/P24/acceptance/AC-14a/`、`.../AC-14b/`
- **覆盖上限**: 只判表内可复算的承接、验收与依赖；不判包内容好坏；「底层机制先于优化」只在依赖如实声明时由顺序判据间接覆盖
- **停止 / 恢复**: 任一坏例仍绿即停 T003；恢复由 T003 执行者补判据，不删坏例
- **完成**: 前置＝五坏例红读数；完成条件＝五坏例红、好例绿、独立复算回执与重算一致

### 任务 4：第 5 步证据区地图与首写门

为什么做：现版 `stage-runtime.mjs#L2800` 的 `planningSave` 允许规划任务写 `prd.md`/`tasks/`，`#L2849` 的首写没有同版真答门；`human-confirm.mjs#L305` 不核 `materialRefs` 是否存在。用户原话要求「先存证据区、展示、收到真实答复后才首写」。
谁在什么时候用：`p24-prd-gate-author`｜第 5 步确认前与确认后｜拿证据区地图、确认原件与 `prd.md`/`tasks/`｜看到确认前两个 `artifact` 入口都写不出、确认后能首写且地图一致｜不改 P6 的换版重写。
交付什么：证据区三列地图 `prd-map.v1`（含主持人展示回执 `display`）、私有记录入口的 `prd-map` slug、`judgePrdFirstWrite` 纯判断、`artifact` 的 `make-decision`（`planningSave`）与 `build-prd`（`prd`）两个分支的调用、检查器第 5 步的规划投影、`confirm` 的 refs 存在性校验、`steps.json` 第 5 步与 `planning/SKILL.md` 第 5 步。
不做什么：不做换版重写门（P6）；不改 `runPortableWorkflow`（实测只写 terminal JSON，不写 `prd.md`，见「可推翻假设」）；不把确认记录改成第二套确认账本。
前置：T003 的复算回执；T001 的批次；`decision-log.md#方案调研与确认` 的同版认可。
怎么做：先写坏例——确认原件 `material_refs` 为空，从 `artifact --stage=make-decision name=prd.md` 与 `artifact --stage=build-prd name=prd.md` 两个入口各写一次，都必须被拒且目标字节不变；地图没有 `display` 回执、或确认指向另一份展示字节，也必须被拒。再写纯判断 `judgePrdFirstWrite`：首写要求 `decision-log.md#方案调研与确认` 的 `结论=认可当稿`、`material_refs` 含地图/显示回执/第 2 步批次/第 4 步复算四件且都可读、地图恰三列、`display.map_sha256 === map.map_sha256`、确认原件是任务根下**最新一份** `approve-outline` 且 `created_at >= display.displayed_at`（旧确认不能授权新地图）、确认 `reply` 含 `display.id` 与地图版本、目标字节里的地图表与地图逐行相等；再写 `planning-evidence.mjs` 的读取与缺口；再在 `artifact` 的 `planningSave` 与 `build-prd` 的 `prd` 分支各调一次，异常映射为 `PLANNING-FIRST-WRITE-DENIED`；再在 `recordConfirmation` 增 refs 存在性校验（显式传任务根）；再在 `runStageStepsCheck` 第 5 步调同一判定，缺确认/错版/被拒不得投影完成；再改方法正文与 `steps.json`，把第 5 步展品从 `prd.md#任务地图` 与 `human-confirmations/` 目录改成 `prd-map.v1` 具名件与具名确认原件。
怎么验收：验收 5、6、7；两个 `artifact` 入口各留拒绝与放行原件。
证据：`quality/evidence/build-code/P24/acceptance/AC-15a/`、`.../AC-15b/`。
下游（含何时停）：P5 第 6 步读确认原件与地图；P6 在本门之后做换版重写；两入口任一能绕过就停 T004，不进入 P5。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**: R-15；AC-15a、AC-15b；spec 编号：FR-P24-004；AC-P24-007；本卡验收 5、6
- **输入**: `workflows/make-decision/flows/planning/steps.json:85-130`；`tools/cli/stage-runtime.mjs:2784-2850` 的 `artifact` 分支；`runtime/interface/human-confirm.mjs:305`；`runtime/task/portable-workflow-run.mjs:191`（只读事实，不改）
- **文件 / 符号**: 文件：`src/planning-gate/domain/prd-first-write-rule.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/stage-runtime.mjs`、`tools/cli/check-stage-steps.mjs`、`runtime/interface/human-confirm.mjs`、`workflows/make-decision/flows/planning/{SKILL.md,steps.json}`、`tests/contract/planning-step-gates.test.mjs`；符号：`judgePrdFirstWrite`、`recordConfirmation`、`runStageStepsCheck`
- **动作**: 两入口坏例红 → 纯判断（含展示回执绑定）→ 适配 → 两分支接线 → 检查器第 5 步 → confirm 核 refs（任务根）→ 方法正文
- **使用场景**: `p24-prd-gate-author`｜第 5 步确认前后｜证据区地图与确认原件（`src/planning-gate/domain/prd-first-write-rule.mjs`）｜看到两入口拒绝/放行与字节不变｜不改 P6
- **输出 / 失败**: 输出首写门与地图形状；失败是确认前任一入口写出 `prd.md`/`tasks/`、或确认后仍写不出
- **边界 / 禁止改动**: P6 的换版重写、`skills/spec-prd/` 模板、`runtime/` 公共行为
- **依赖**: T003
- **测试层级 / 技能**: 合同测试；主技能 `skills/backend-testing/SKILL.md`；测面＝两入口拒绝与放行、字节前后比对
- **场景 / 夹具或服务**: 正常＝确认后从 `artifact --stage=make-decision name=prd.md` 与 `--stage=build-prd name=prd.md` 各首写成功、地图一致；反向＝确认前两入口各试一次、refs 缺一件、地图无展示回执、确认指向另一展示字节、地图版本不同、旧确认时间早于展示
- **RED/GREEN 门禁命令**: npx --no-install vitest run tests/contract/planning-step-gates.test.mjs
- **预期退出码**: RED nonzero；GREEN 0
- **RED 目标失败**: ORACLE-P24-FIRST-WRITE 必须失败：确认前任一入口仍写出 `prd.md`/`tasks/`、拒绝后字节改变、地图无展示回执或确认指向另一展示字节仍放行
- **GREEN 判定器**: ORACLE-P24-FIRST-WRITE 转绿（两入口确认前都拒且字节不变；确认后两入口各首写成功、地图逐行一致）；断言位置=`tests/contract/planning-step-gates.test.mjs`
- **证据**: `quality/evidence/build-code/P24/acceptance/AC-15a/`、`.../AC-15b/`
- **覆盖上限**: 只证明首写；不证明换版重写与旧宽门退役（P6）。实测 `runPortableWorkflow` 只写 terminal JSON，不写 `prd.md`，所以它不是本门的一条写入入口。
- **停止 / 恢复**: 任一入口能绕过即停 T004；恢复由 T004 执行者补同一纯判断调用
- **完成**: 前置＝两入口坏例红读数；完成条件＝两入口确认前拒且字节不变、确认后放行、地图与展示回执一致

## 这一 Phase 怎么验收？

每条验收是一次真实使用回放：一个没参与实现的子代理，拿改完的真实产物按使用场景用一遍，结果由下游接受。本 Phase 是代码类，回放用隔离任务根与真实 CLI，不用当前任务的材料根当正控（N5）。

### 验收 1：AC-12 第 2 步缺一条逐条答复即红并点名

- **怎么验**：`p24-test-reader` 在隔离任务根建一份 `step2-replies` 批次，只写组级答复、42 条 `replies` 为空；跑 `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --task-path=<隔离根> --material-root=<隔离材料根>`，读退出码与输出里的 R 编号。
- **测试数据从哪来**：隔离根由测试夹具生成，`created_at` 晚于 `config/planning-gates.json` 的 `activated_at`；真实输入是 `display.md` 的四行与 42 条需求 id。
- **怎样算通过**：退出码非 0，输出点名第一条缺答复的 R 编号，并写明 `planning_step2_reply_missing`；补齐 42 条逐条答复且同版后退出码 0。
- **证据是哪一份**：`quality/evidence/build-code/P24/acceptance/AC-12/run-bad.output`、`run-good.output`。
- **谁判**：未参与实现的独立子代理 `p24-ac12-judge`。
- **什么条件停手**：坏例退出 0 或缺口不点名即停 T001；退出 0 但输出为空也算停手。
- 证明哪几条需求：R12、AC-12。
- 根本没做：只把 `talk/` 目录塞一份组级答复、42 条无条目答复——判不通过，因为 `run-bad.output` 里没有点名 R 编号，且检查器仍投影已完成。
- 现场来源：T001 的新证据形状与检查器第 2 步接线。
- 下游角色：`p24-research-runner`｜与 T001 不同上下文｜接受动作＝拿 `answered_version` 开第 3 步并把拒绝回执落 `AC-13/`。
- 判据时点：T001 完成之后、T002 开工之前。

### 验收 2：AC-13 第 3 步拒绝时外部调用为零

- **怎么验**：`p24-test-reader` 用错版批次（`answered_version=v2`、当前 `v3`）调用 `runResearch`，注入会抛错的 `search`/`fetch`；再对 `dispatch.mjs` 生成内部 brief 跑同一错版；读返回值、两个回调调用计数、`blocked` 回执与内部输出目录是否存在。
- **测试数据从哪来**：隔离任务根、T001 的批次、`recordDir` 临时目录。
- **怎样算通过**：返回 `state=blocked`，`search` 与 `fetch` 调用次数都为 0，回执含 `external_calls: 0` 与 `input_gate`；`dispatch.mjs` exit 1 且内部 brief 输出目录不存在；同版时两回调各 1 次、内部 brief 生成成功且报告含 `input_gate`。
- **证据是哪一份**：`quality/evidence/build-code/P24/acceptance/AC-13/blocked.json`、`completed.json`、`calls.txt`。
- **谁判**：未参与实现的独立子代理 `p24-ac13-judge`。
- **什么条件停手**：错版仍调用任一回调即停 T002；回执无计数字段也算停。
- 证明哪几条需求：R13、AC-13。
- 根本没做：把第 3 步判定放在 `runResearch` 返回后，报告里补一句「已核同版」——判不通过，因为 `calls.txt` 显示错版时 search 仍被调用。
- 现场来源：T002 的 `runResearch` 前置判定与计数。
- 下游角色：`p24-breakdown-runner`｜与 T002 不同上下文｜接受动作＝只接受 `state=completed` 且 `input_gate` 同版的报告，拒绝回执停在第 3 步。
- 判据时点：T002 完成之后、T003 开工之前。

### 验收 3：AC-14a 依赖倒序与 AC 双落各红

- **怎么验**：`p24-test-reader` 拿真实拆包件的任务表与 AC 表复制到隔离任务根的 `quality/evidence/breakdown/`（`breakdownArtifactCheck` 读的是 `resolve(taskPath, 'quality/evidence/breakdown')`，不是 `materialRoot`），先改 `T12` 依赖为 `T13`，跑 `node tools/cli/check-stage-steps.mjs --stage=make-decision --step=4 --task-path=<隔离根> --material-root=<隔离材料根>`；再让 `AC-12` 同时落 `T10`/`T11`，再跑一次；再从任务表删一条 R、复制一条 R 各跑一次。
- **测试数据从哪来**：`quality/evidence/breakdown/clean-architecture-planning-verify-20261212-breakdown.md` 的任务表 `#L1335-L1374` 与 AC 表 `#L960-L1000` 的隔离副本。
- **怎样算通过**：四次都退出非 0，分别点名 `T12` 的依赖倒序、`AC-12` 的双落、缺的 R 编号、重复的 R 编号；恢复原表后退出 0。
- **证据是哪一份**：`acceptance/AC-14a/reversed.output`、`double-ac.output`、`missing-source.output`、`duplicate-source.output`、`good.output`。
- **谁判**：未参与实现的独立子代理 `p24-ac14a-judge`。
- **什么条件停手**：任一坏例仍退出 0 即停 T003；只看「三节齐」不算通过。
- 证明哪几条需求：R14、AC-14a。
- 根本没做：只检查包号连续、三节在场就判完成——判不通过，因为倒序、双落、缺来源、重来源四份输出都没有点名。
- 现场来源：T003 的任务表/AC 表解析与顺序判据。
- 下游角色：`p24-prd-gate-author`｜与 T003 不同上下文｜接受动作＝把复算回执 ref 放进第 5 步确认原件。
- 判据时点：T003 完成之后、T004 开工之前。

### 验收 4：AC-14b 两人才能做完未写理由即红，独立读者能复算同结论

- **怎么验**：`p24-independent-recompute-reader` 只拿拆包件、任务表与第 2 步同版来源集合，独立写出 `R→包→任务→AC`、`任务→依赖` 与 `任务→one_person` 映射；`p24-test-reader` 把它与检查器重算结果逐项比对，并把一条 `one_person=two` 却无理由/复核人的任务行跑红。
- **测试数据从哪来**：隔离拆包件与独立读者回执 `breakdown-recompute.v1`。
- **怎样算通过**：两人映射逐项相等；来源三向差集为空；`one_person=two` 无理由任务行退出非 0 并点名任务；回执的 `source_sha256` 与拆包件字节 sha 相等。
- **证据是哪一份**：`acceptance/AC-14b/recompute.json`、`compare.txt`、`two-person-missing-reason.output`、`one-person-missing.output`。
- **谁判**：未参与实现的独立子代理 `p24-ac14b-recompute-reader` 与 `p24-ac14b-judge`（复算读者与测试读者为两人）。
- **什么条件停手**：映射不一致即停 T003 查解析；读者复算不出就记 `unavailable` 并写明缺哪张表，不改成「看起来一致」。
- 证明哪几条需求：R14、AC-14b。
- 根本没做：拿检查器自己的输出当独立复算——判不通过，因为 `recompute.json` 的 `reader_id` 与检查器执行者相同，且没有独立映射表。
- 现场来源：T003 的复算回执与测试夹具。
- 下游角色：`p24-prd-gate-author`｜与复算读者不同上下文｜接受动作＝把复算回执 ref 写进第 5 步确认原件。
- 判据时点：T003 完成之后、T004 开工之前。

### 验收 5：AC-15a 展品落证据区且三列一致

- **怎么验**：`p24-test-reader` 用 `record-planning-evidence.mjs` 写一份 `prd-map.v1`（含 `display` 展示回执）到隔离任务根的 `quality/evidence/decision-log-refs/talk/`；只核证据区地图，不在本条写 `prd.md`。
- **测试数据从哪来**：隔离任务根、真实三列地图输入（任务｜一句话目的｜task 文件）与主持人展示回执。
- **怎样算通过**：地图只落证据区、恰三列、`display.map_sha256 === map.map_sha256` 且展示时间/主持人可读；地图落工作树或缺少展示回执即退出非 0。
- **证据是哪一份**：`acceptance/AC-15a/map.json`、`display.json`、`compare.txt`。
- **谁判**：未参与实现的独立子代理 `p24-ac15a-judge`。
- **什么条件停手**：地图落进工作树、列数不是三列或展示回执缺失即停 T004；退出 0 但比对为空也算停。
- 证明哪几条需求：R15、AC-15a。
- 根本没做：把三列地图直接写进工作树 `prd.md` 再声称「已展示」——判不通过，因为证据区没有 `prd-map.v1`，`map.json` 不存在。
- 现场来源：T004 的 `prd-map` 记录入口与第 5 步方法正文。
- 下游角色：P5 第 6 步方向审｜与本 Phase 不同上下文｜接受动作＝读证据区地图与第 5 步确认原件，落方向审回件。
- 判据时点：T004 完成之后、P5 开工之前。

### 验收 6：AC-15b 确认前两个保存入口都写不出，确认后能首写

- **怎么验**：`p24-test-reader` 在隔离任务根先不放确认原件，从 `artifact --stage=make-decision name=prd.md` 与 `artifact --stage=build-prd name=prd.md` 两个入口各写一次，比对目标字节 sha；再放一份 `approve-outline` 确认原件（refs 含地图、展示回执、第 2 步批次、第 4 步复算），从两个入口各首写一次并回读。
- **测试数据从哪来**：隔离任务根、地图、展示回执、第 2 步批次、复算回执、确认原件。
- **怎样算通过**：确认前两个入口都退出非 0、目标文件不存在或字节不变；确认后两个入口都退出 0、目标文件出现且地图逐行一致；`node tools/cli/stage-runtime.mjs confirm` 缺任一 ref 时记不下来。
- **证据是哪一份**：`acceptance/AC-15b/before-make-decision.output`、`before-build-prd.output`、`after-make-decision.output`、`after-build-prd.output`、`sha-before-after.txt`、`confirm-missing-ref.output`。
- **谁判**：未参与实现的独立子代理 `p24-ac15b-judge`。
- **什么条件停手**：任一入口确认前写出即停 T004；确认后写不出也停；拒绝后字节改变立即停。
- 证明哪几条需求：R15、AC-15b。
- 根本没做：只改 `steps.json` 的展品路径、不动写入侧——判不通过，因为 `before-make-decision.output` 显示 `prd.md` 仍被写出。
- 现场来源：T004 的两个入口调用与 confirm refs 校验。
- 下游角色：P6 换版重写｜与本 Phase 不同上下文｜接受动作＝拿确认原件与首写门失败原件做换版重写门。
- 判据时点：T004 完成之后、P6 开工之前。

### 验收 7：既有 262 例不新增失败名

- **怎么验**：`p24-test-reader` 在 T001–T004 完成后跑 `npx --no-install vitest run tests/contract/check-stage-steps.test.mjs tests/contract/planning-step-gates.test.mjs`，把失败名与基线 9 个逐名比对。
- **测试数据从哪来**：基线 `04-selfcheck-baseline.txt` 的 9 个失败名；本次运行输出。
- **怎样算通过**：`check-stage-steps.test.mjs` 的失败名集合是基线集合的子集；新增测试文件全绿；基线 9 个只减不增；同名新红按失败名＋断言位置区分。
- **证据是哪一份**：`acceptance/AC-REGRESSION/baseline-names.txt`、`after-names.txt`、`diff.txt`。
- **谁判**：未参与实现的独立子代理 `p24-regression-judge`。
- **什么条件停手**：出现新失败名即停 T003/T004，先归因再改；不把基线红算成通过。
- 证明哪几条需求：R12–R15（不得以破坏既有行为换新门）。
- 根本没做：只跑新测试文件、不跑既有 262 例——判不通过，因为 `diff.txt` 没有既有失败名对照。
- 现场来源：T001–T004 的改动与基线读数。
- 下游角色：P7 回归网｜与实现者不同上下文｜接受动作＝把 9 个基线名与 4 个新 oracle 收进 P7 的对照表。
- 判据时点：T004 完成之后、P7 开工之前。

## 怎么验证？

- **测试面一：第 2 步**。`npx --no-install vitest run tests/contract/planning-step-gates.test.mjs -t ORACLE-P24-STEP2-REPLY`；坏例必须非 0 并点名 R 编号。
- **测试面二：第 3 步**。同文件 `-t ORACLE-P24-STEP3-ZERO-CALL`；错版时 `search`/`fetch` 计数为 0，回执 `external_calls=0`。
- **测试面三：第 4 步**。同文件 `-t ORACLE-P24-BREAKDOWN-RECOMPUTE`；倒序、双落、来源缺项/重复、one_person 缺判断各红，独立复算回执与重算一致。
- **测试面四：第 5 步**。同文件 `-t ORACLE-P24-FIRST-WRITE`；两入口确认前都拒且字节不变，确认后两入口放行。
- **测试面五：既有回归**。`npx --no-install vitest run tests/contract/check-stage-steps.test.mjs`；基线 9 个失败名只减不增。
- **不用测试面**：地图内容是否好用、答复内容是否正确、拆包包内容是否合理，属人判；按验收 1–6 的观察协议执行，不写成机器门。
- **证明上限**：机器面只证明门在坏例上会红、在好例上会绿；不证明用户会答、不证明拆包设计一定合理。

## 下一消费者拿什么继续？

- **下游**：P5 第 6–9 步作者｜拿第 2 步批次、第 5 步证据区地图、第 5 步确认原件与第 4 步复算回执｜动作是让方向审读回本次骨架与同版问答。
- **对手方**：P6 两个保存入口作者｜拿 `judgePrdFirstWrite` 与两条入口拒绝原件｜动作是接换版重写门，不重做首写门。
- **残余与未闭环**：`config/planning-gates.json` 的 grandfather 只豁免**启用日前已完成的第 2 步历史批次**；第 3–5 步对旧任务的新动作仍受门。当前任务 `created_at=2026-12-12T00:19:24.940Z`，第 2 步历史批次不被追溯判红；这不是「已补齐历史答复」。
- **未验证项**：第 4 步「底层机制先于优化」只在依赖如实声明时由顺序判据间接覆盖；没有声明依赖的优化任务不被单独识别。此限制写进 T003 的覆盖上限，不冒充已覆盖。

## 机器字段（校验器用，人可跳过）

- **全局规格**: `specs/clean-architecture-planning-verify-20261212/spec.md`（已并入：`### P24 第 2–5 步真门` 节的 `FR-P24-001…004` 与 Appendix A（续）的 `AC-12、AC-13、AC-14a/b、AC-15a/b、AC-P24-007`；编号以 spec「20 包编号对照」为准；本卡不写 spec）
- **写入集**（推荐，不校验）: `tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs`、`runtime/task/final-chain-runner.mjs`、`runtime/interface/human-confirm.mjs`、`skills/deep-research/scripts/research-run.mjs`、`skills/decision-maker/scripts/dispatch.mjs`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`src/planning-gate/domain/planning-reply-rule.mjs`、`src/planning-gate/domain/breakdown-recompute-rule.mjs`、`src/planning-gate/domain/prd-first-write-rule.mjs`、`runtime/stage/planning-evidence.mjs`、`tools/cli/record-planning-evidence.mjs`、`config/planning-gates.json`、`docs/architecture/move-map.json`、`tests/contract/planning-step-gates.test.mjs`
- **依赖**: P22（包 2：第 2 步四行口径与逐条确认）；阶段内 T001→T002→T003→T004 串行
- **消费者**: P25 第 6–9 步作者、P26 保存入口作者、P27 回归网
- **gate_cmd**: `npx --no-install vitest run tests/contract/planning-step-gates.test.mjs tests/contract/check-stage-steps.test.mjs`
- **oracle**: ORACLE-P24-STEP2-REPLY；ORACLE-P24-STEP3-ZERO-CALL；ORACLE-P24-BREAKDOWN-RECOMPUTE；ORACLE-P24-FIRST-WRITE；断言位置=人读协议＋p24-test-reader（仅过渡、不作完成证据）；最终=`tests/contract/planning-step-gates.test.mjs`（T001 第一笔先落含四个标签的最小测试骨架，断言先红；未建前不得用「人读协议」冒充坏例真红）
- **evidence_path**: `planned: quality/evidence/build-code/P24/acceptance/index.json`
- **STOP**: 第 2 步组级答复仍绿、第 3 步错版仍调用外部、第 4 步五坏例任一仍绿、第 5 步任一入口能绕过、或既有 262 例新增失败名时，停对应任务；找该任务执行者修；基线 9 红原件不删，其余安全工作继续
- **覆盖 AC**: AC-12、AC-13、AC-14a、AC-14b、AC-15a、AC-15b（六条）；另加本卡验收 7 的回归面
- **Done**: 前置＝开工就绪表九条机器命令有真实读数（基线测试按 `9 failed / 253 passed` 记，不冒充 0）、`config/planning-gates.json` 可读、四个 `ORACLE-P24-*` 在测试文件里可 grep；完成条件＝验收 1–7 各有本次运行产生的原件与独立判词；人读项未执行时记 `incomplete`，不记为 Done

## 派发预算

- **各次派发做什么**：T001 由 `p24-gate-author` 写；T002 与 T003 由同一写者续做（同改 `check-stage-steps.mjs`，串行；T002 另持 `dispatch.mjs`）；T004 由 `p24-prd-gate-author` 写（改 `stage-runtime.mjs` 与 `human-confirm.mjs`，并接检查器第 5 步）；T001–T004 的坏例与好例由 `p24-test-reader` 跑；T003 的独立复算由 `p24-independent-recompute-reader` 做。
- **哪一段与谁并行**：T002 与 T003 不并行（同文件）；T003 的独立复算读者与 T004 可并行（不同文件、不同输入）；T004 的两入口测试与 P5 的材料阅读可并行，但 P5 开工要等 T004 完成。
- **超过预算写理由**：本卡不设次数上限；四个门各一组坏例是 R12–R15 的硬要求，不是加派。
- **审查轮次**：本 Phase 只派一次同源独立审查与一次异源 bundle，按内核 R1；改卡解释字不追签，只复验受影响面。

## 验收状态（机器可读槽位）

状态取自本任务的独立判词原件，不改判词；证据路径相对任务证据根（`quality/...`）。`pass` 只表示该判词记录的结论，不等于对当前字节的重新验证；`incomplete` 的原因与补证方案见各判词和 `quality/evidence/close-ac-index.md`（材料侧说明，不是判词）。

- **AC-12**：pass；按 2026-12-14 owner 限定口径 pass；原判 incomplete 保留（证据：`quality/evidence/build-code/P24/acceptance/AC-12/verdict-scoped.md`）
- **AC-13**：pass（证据：`quality/evidence/build-code/P24/acceptance/index.json`）
- **AC-14a**：pass；按 2026-12-14 owner 限定口径 pass；原判 incomplete 保留（证据：`quality/evidence/build-code/P24/acceptance/AC-14a/verdict-scoped.md`）
- **AC-14b**：pass（证据：`quality/evidence/build-code/P24/acceptance/index.json`）
- **AC-15a**：pass（证据：`quality/evidence/build-code/P24/acceptance/index.json`）
- **AC-15b**：pass（证据：`quality/evidence/build-code/P24/acceptance/index.json`）
- **AC-P24-007**：pass（证据：`quality/evidence/build-code/P24/acceptance/index.json`）
