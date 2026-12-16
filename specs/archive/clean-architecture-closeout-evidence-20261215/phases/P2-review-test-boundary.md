# Phase P2 — 审查与测试各走各的判词

本文件写给 P2 实施者、独立审查者、P3 页面/路线消费者与 T009 整链评审者；读完要能按精确写集改到材料入口、流程投影与合同测试，并知道行为通过不归审查签。

> 写作标准：`skills/material-writing/SKILL.md` 的「材料写作标准（唯一）」；不复述。
> 例外一：文件末「机器字段」块的标题与标签按原词逐字读，不改名。
> 例外二：任务卡末「校验器用，人可跳过」之后按固定字段写。
> 验收标准与档位不自造：写法见 `docs/architecture/test-asset-governance-rules.md`；八值档位只引 `runtime/evidence/acceptance-evidence-validator.mjs` 的词表。

## 为什么现在做，依据是什么？

审查、测试与可执行检查现在混在一起：文档/方案审被要求看运行结果，build-code 代码审的三字段被当成结果材料，Phase 测试与代码审可以并行，机械规则靠审查者人看。

用户 2026-12-15 已确认边界：文档/方案审不读测试结果；build-code phase 与终末代码审都保留（同源 Standards/Spec + OCR 异源）；phase 先独立测试后代码审，终末 `single_round`；代码审可读实际结果与 diff，但只交 findings、不签验收；三字段只装测试声明/验收判据；可强制规则落现有检查与合同测试。

- **结果**：`wh-review` 与 `build-code` 的材料入口、合同与流程投影都表达同一条边界；合同测试固定它，旧记录仍可读。
- **非目标**：不新建控制面、公共命令、完成账、持久 schema、CI 或新审查轮次；不改 P1 的 status/closeout 读面和 P3 的页面/路线/handoff；不扩 `providerCoverage` 成运行证据读取；不在审查记录加运行/并发字段；不借 scripts 写集改 provider 终态、记录字段或新增第二控制面。
- **与其它 Phase 的区别**：P1 判完成/缺口/动作；P3 判页面、三条路线与交接读回；P2 只判审查与测试/可执行检查的边界、顺序与记录。
- **依据**：
  - 用户确认 004：`quality/evidence/decision-log-refs/talk/2026-12-15-004-user-confirmations-review-test.md`（任务根）。
  - 用户确认 005（需求 2/6 新意图确认）：`quality/evidence/decision-log-refs/talk/2026-12-15-005-intent-confirmations.json`。
  - 用户确认 006（最小写集扩展含 wh-review scripts）：`quality/evidence/decision-log-refs/talk/2026-12-15-006-scope-confirmation.json`。
  - 用户确认 011（scripts 加回 P2 写集并指定签核角色；未点名具体个人）：`quality/evidence/decision-log-refs/talk/2026-12-15-011-detail-review-dispositions.json`。
  - T008 任务卡 L13、L40–45、L71、L120、L134、L150、L152：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T008-完成与审查证据.md`。
  - 拆包展示包 2 与人话卡：`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-breakdown-display.md`（任务根）。
  - 需求 2/4/6 的 v3 意图：`quality/evidence/breakdown/clean-architecture-closeout-evidence-20261215-display.md:24`、`:58`、`:90`。
  - 研究 004 第 1–5 节：`quality/evidence/research/2026-12-15-004-review-test-flow-placement.md`；研究 002：`quality/evidence/research/2026-12-15-002-review-vs-test-boundary.md`。
  - 代码侦察 §1.6–1.8、§4、§5、§7：`quality/evidence/recon/t008-code-recon.md`。

## 本 Phase 服务哪些需求与意图？

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| 包2-行1 | 需求 8：审查与测试分开；文档/方案审不读测试结果；build-code 每 Phase 先测试后代码审，代码审可读结果/diff 但不签验收。 | `decision-log.md` 的「2. 需求与确认」节；`requirements-table.md:17`（R-01.2）；U-05 | 把“行为有没有真发生”从审查判词里拿出来，交给测试、验收与可执行检查；文档/方案审不读测试结果；代码审在测试后读实际结果与 diff，只交 findings、不签验收。 | run-phase 第 8 步执行者｜派发 phase 代码审前｜`runtime/review/stage-materials.json` 与 `skills/wh-review/contracts/build-code-phase.md`｜代码审只收到声明与结果通道，不收到验收签｜不新增审查角色或轮次 | T001 的材料入口与 T002 的顺序投影 |
| 包2-行2 | 第 19 问：运行证据可回放、并发干扰可说明。 | `decision-log.md` 的「2. 需求与确认」节；`requirements-table.md:41`（R-01.4）、`:113`（R-02.4）；U-05 | 给结论前能打开当次命令、输入、输出、时间和同一时窗资源域；答不出就留未覆盖，不写成通过。 | build-code 代码审查者｜测试回报后、判行为结论前｜`quality/evidence/build-code/P2/acceptance/AC-RTB-004/`｜只能从测试/验收读面取得第 19 问答案，审查记录不扩字段｜不替 P1/T009 声称整链 | 验收 4 的第 19 问归属与回放 |
| 包2-行3 | 审查回放：审查、测试、可执行检查各回放各自该拦住的失败。 | `decision-log.md` 的「2. 需求与确认」节；`requirements-table.md:65`（R-01.6）；U-05 | 用旧失败回放 A 文档/方案审、B 代码审、C 测试/验收/可执行检查，证明各自能拦住各自该拦住的失败，互不替代。P2 只做 A/B 与 P2 侧合同断言；C 归 P1/T009，不计 P2 pass。 | P3 页面/路线消费者｜消费审查/测试分列前｜`quality/evidence/build-code/P2/acceptance/AC-RTB-004/`｜A/B 健康+坏样本原件可读，C 缺口有 owner｜不用一个审查判词包办 | 验收 4 的 A/B 回放；C 见下游/缺口 |
| 包2-行4 | 包 8 只管完成/审查/状态（需求 4、8、19），不重复承接需求 9。 | `decision-log.md#L348`；`requirements-table.md:89`（R-02.2） | 不对正常修复加新门；审查/测试边界落现有入口与合同测试，不再造一套控制面。 | P2 实施者｜写合同测试前｜`runtime/review/stage-materials.json` 与 `skills/run-phase/SKILL.md`｜只改现有入口与测试；不出现新命令｜不新增确认/风险强制点 | T001/T002 的写集与验收 3 |
| 包2-行5 | 包 2 的合同、包 8 的完成/审查口径；包 9 经同一来源交当次运行、故障与恢复原件。 | `decision-log.md#L313-L314`、`#L539`；`requirements-table.md:101`（R-02.3） | 缺件保持未覆盖，带 owner 与恢复条件；不替上游补签，不把下游当本包验收。 | P2 实施者｜交回前核供件｜`quality/evidence/build-code/P2/` 的缺件记录｜未交件保持 incomplete/unavailable 并指名 owner｜不把组件绿当整链绿 | 验收 4 与未决缺口表 |
| 包2-行6 | 现有运行原件仍须带同一时窗、同一资源域的可回查并发背景；取不到则留未覆盖。 | `decision-log.md#L369`；`requirements-table.md:113`（R-02.4） | 当前复核义务不取消；取不到就未覆盖；不新增第二份制度；延后分存触发=第一次真实并发验收前，owner=T008/running owner+T009，费用/决策条件与恢复条件在第一次真实并发前评估。 | T009 整链评审者｜第一次真实并发验收前｜`quality/evidence/build-code/P2/acceptance/AC-RTB-004/`｜第 19 问归测试/验收/收口读面｜不用 task 锁或孤立开始时间冒充共享资源 | 验收 4 与未决缺口表 |
| 包2-行7 | 包 8 先交状态和证据判法，未取得运行证据的状态保留未覆盖。包 9 交同次整链与故障原件后，由独立验收者从正常入口复验包 8 的状态和下一步。 | `decision-log.md#L637`；`specs/archive/clean-architecture-quality-plan-20261208/prd.md#L81`；`requirements-table.md:125`（R-02.5） | 本包只交本地边界与合同测试，不声称整链；T009 的真实运行另由 T009 交。 | T009 整链评审者｜消费 P2 本地结果时｜`quality/evidence/build-code/P2/acceptance/index.json`｜拿到 P2 合同、正反样例与未覆盖项｜不把本地绿当整链绿 | 验收 3 与下一消费者节 |

## 设计必须逐条有源（唯一判据）

### 一、每条设计必须有源

本 Phase 的机制、字段、gate、脚本、模板节都指回包 2 的 R-01.2/1.4/1.6、R-02.2/2.3/2.4/2.5 与 U-05。
宪法条与产品原则只作约束，不是源；无源增量不设计。

### 二、删除测试

- 删掉三字段语义：代码审继续把 `test_evidence` 当结果，违反需求 2 与 U-05。
- 删掉执行结果通道：代码审无法读实际结果，用户确认的“可读结果与 diff”落空。
- 删掉先测试后审查的顺序：回到同批并行，独立测试结果无法进入代码审。
- 删掉终末 `single_round` 保留声明：会新增测试先行门或重开最后 Phase 审，违反用户确认。
- 删掉第 19 问归属与 A/B 回放：运行/并发重新落回审查或无人回答。
- 删掉旧记录可读与记录不扩字段：旧审查原件失效，或审查记录再次混入运行证据。

### 三、派发前内部调研

- **已有什么**：`runtime/review/stage-materials.json` 的三字段与 allowlist；`skills/wh-review/scripts/review-materials.mjs` 的 `materialAllowlistForRule`；`skills/wh-review/scripts/dispatch-review.mjs` 的 `execution_files` 必填；`skills/wh-review/contracts/build-code-phase.md` / `build-code-terminal.md`；`skills/run-phase/SKILL.md` 第 8 步；`workflows/build-code/SKILL.md` 与 `steps.json`；现有合同测试 `tests/contract/review-materials-contract.test.mjs` 等。
- **缺什么**：三字段“只声明/判据”的合同语义；`execution_files` 与 allowlist 的统一及实际 bytes 通道；测试/审查先后顺序的流程与合同测试；A/B 回放边界与 C 下游缺口。
- **为什么不能直接复用**：现有 allowlist 拒绝 `execution_files`；现有流程明写可并行；现有顺序测试固定“可并行”；现有合同把三字段与测试原件混称。只写文档不改入口/测试，就是用户已否定的“只改文字”。
- **宪法 F5/F8/F10/F11**：不新增 gate（F5）；复用现有 allowlist、命令与材料预检（F8）；自动化只固定可判定边界，不判文案语义（F10）；不扩控制面，不改审查记录 schema（F11）。

### 四、明令禁止的形态

- 不新增派发预算数字、回执引用、环境变量开关。
- 不新增 schema、bridge、中间件或第二套判据。
- 不把“测试报告是否合理”塞进 `run-checks` 当假 gate。
- 不新增 CI、公共命令、完成账、第二套审查点。

### 五、本 Phase 的无源增量自查

| 本 Phase 产出物 | 对应需求编号或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| 三字段声明/判据与 `execution_files` 通道 | R-01.2、U-05 | 删掉后代码审只剩声明或找不到结果通道，违反用户确认 | 保留 |
| 流程与合同测试固定“先测试后代码审” | R-01.2、U-05 | 删掉后回到同批并行，测试结果无法进入代码审 | 保留 |
| 终末 `single_round` 保留声明 | R-01.2、需求 6 | 删掉后会新增测试先行门或重开终末审 | 保留 |
| 第 19 问归属与 A/B 回放边界 | R-01.4、R-01.6、R-02.4 | 删掉后运行/并发落回审查或无人作答 | 保留 |
| 旧记录可读与记录字段不扩的反向断言 | R-02.2、U-05 | 删掉后旧记录失效或审查记录被扩成运行证据 | 保留 |

## 这一 Phase 交出什么？

- **本 Phase 结果**：`wh-review` 与 `build-code` 的执行者得到一份由现有材料入口、合同与流程投影共同表达、并由合同测试固定的边界：文档/方案审不读测试结果；代码审保留并在独立测试后只交 findings；三字段只声明/判据，实际结果走独立执行原件通道；旧记录仍可读。对应原问题/FR：需求 2/4/6 与 FR-RTB-001 至 FR-RTB-004。
- **非目标**：不新增第二套控制面、公共命令、完成账、持久 schema、CI；不替 P1 写 status/closeout 读面，不替 P3 写页面/路线/交接，不替 T009 做真实整链；不扩 `providerCoverage` 或审查记录字段；不改旧归档字节。
- **改动前**：`skills/run-phase/SKILL.md:71,259` 与 `workflows/build-code/SKILL.md:83` 允许审查/测试并行；`runtime/review/stage-materials.json:373,398,409,626` 把三字段列为材料而未定义只声明；`skills/wh-review/scripts/dispatch-review.mjs:64` 要求 `execution_files` 但该键不在 allowlist；`skills/wh-review/contracts/build-code-phase.md:87` 写“审查只读 test_evidence 与测试原件”。
- **改动后**：上述位置表达同一条边界；文档面入口拒绝测试结果键；代码面接受声明与 `execution_files`；流程文本与 `steps.json` 写先测试后代码审；终末 `single_round` 保留；合同测试固定且旧记录仍可读。
- **与相邻 Phase 的边界**：P1 交出 status/closeout 的完成判法与读面；P3 消费本 Phase 的审查/测试分列；T009 消费本地判法、正反样例与未覆盖项，负责真实整链与真实并发。
- **主要风险**：`execution_files` 通道未获签核，导致它不能进 allowlist，脚本也不能按通道需要修改。签核义务=wh-review owner + T008 原写主（P2 合同既有角色）；用户 2026-12-15 确认（011）把 scripts 加回 P2 写集并选择指定签核人，但未点名具体个人。具体签核人未具名、未签核前：通道项只能 incomplete，不能写通过；不执行需要签核的动作（不改 allowlist 的 `execution_files`、不为通道修改 scripts、不声明入口已通）。签核是通道项完成条件，不是开工前置：先做三字段语义、合同文本与合同测试。用户已授权 scripts 回写集；仅当通道签核要求时，才可为 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发修改 `skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs`，不得借机改 provider 终态、记录字段或第二控制面；`runtime/review/schemas/stage-materials.schema.json` 仍 DO NOT TOUCH。**不得**用“代码审只读 diff/声明、实际结果留给测试/验收”降级替代；缩小已确认边界必须回原决定人/用户重新答复，本 Phase 不预授权。通道项停在 allowlist 写入前并回 wh-review owner/T008 原写主（具体签核人待点名）。
- **下一步**：由 build-code 在本 Phase 写集内实施并做独立测试；完成后交 P3 消费，交 T009 整链复验。T010 不是本 Phase 直接消费者；它在 T008/T009 收口后读 P1/P3/status 的完成判法与结果；本包只把边界合同交 T009。
- **动手前必读**：`skills/wh-review/SKILL.md#author-review-dispatch`；`skills/wh-review/contracts/build-code-phase.md`；`skills/wh-review/contracts/build-code-terminal.md`；`skills/wh-review/contracts/provider-protocol.md`；`runtime/review/stage-materials.json:366-416`；`skills/run-phase/SKILL.md:255-281`；`workflows/build-code/SKILL.md:70-100`；`workflows/build-code/steps.json:129,210`；`quality/evidence/research/2026-12-15-004-review-test-flow-placement.md#L100-L115`（任务根）。
- **未决事实**：`execution_files` 与 allowlist 未统一且实际 bytes 未证，通道签核人未具名；`test_summary` 无独立生产方；T002 合同与 T007 真实规划级供件缺件；C 的 P1 status/closeout 新读面与 T009 真实整链/并发原件未交；L369 运行/并发背景分存延后项仍待第一次真实并发验收前评估。影响、owner 与恢复条件见本卡风险与验收。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/evidence/build-code/P2/readiness.md` | 机器 | 计划负责人 |
| 人工核对当前工作树状态（`git status --short`；该 git 子命令不在就绪只读探针白名单，不能用机器探针执行） | 与基线提交一致、无未跟踪残留，读数写入 `quality/evidence/build-code/P2/readiness.md` | `quality/evidence/build-code/P2/readiness.md` | 人 | 计划负责人 |
| `shasum -a 256 runtime/review/stage-materials.json skills/wh-review/contracts/build-code-phase.md skills/wh-review/contracts/build-code-terminal.md skills/run-phase/SKILL.md workflows/build-code/SKILL.md workflows/build-code/steps.json skills/wh-review/scripts/dispatch-review.mjs skills/wh-review/scripts/review-materials.mjs runtime/review/schemas/stage-materials.schema.json` | 0 | `quality/evidence/build-code/P2/readiness.md` | 机器 | 计划负责人 |
| `node --version` | 0 | `quality/evidence/build-code/P2/readiness.md` | 机器 | 计划负责人 |
| 人工核对当前通道缺口：`execution_files` 不在 allowlist、`test_summary` 无独立生产方、签核角色已定但具体签核人未具名 | 缺口已记录；具体签核人未具名前通道项 incomplete；通道签核只在通道写入前取得，不是开工前置 | `quality/evidence/build-code/P2/readiness.md` | 人 | wh-review owner / T008 原写主（具体签核人待点名） |

- 期望列只填整数退出码（人判行按人读期望）；读到的当前基线提交、九份基线摘要与 Node 版本由机器行执行者写入 `quality/evidence/build-code/P2/readiness.md` 作证据说明；当前工作树状态由人判行核对并写入同一原件。

## 这一 Phase 给谁用，什么时候用？

`P3 页面/路线消费者与 T009 整链评审者`｜消费审查/测试分列或交回 P2 本地结果前｜`quality/evidence/build-code/P2/acceptance/index.json` 与 `specs/clean-architecture-closeout-evidence-20261215/phases/P2-review-test-boundary.md`｜看到文档/方案审不读测试结果、代码审只交 findings、三字段只声明与实际结果通道，以及未覆盖项｜不替 P1 写 status/closeout、不替 T009 做真实整链。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `skills/wh-review/SKILL.md#author-review-dispatch` | 按作者派审入口自派同源与异源，原件回作者 | 开工前 |
| `skills/wh-review/contracts/build-code-phase.md:1-117` | 读代码审当前对象、材料与“只 findings”边界 | 写卡前 |
| `skills/wh-review/contracts/build-code-terminal.md:1-42` | 读终末 `single_round` 与终末材料边界 | 写卡前 |
| `skills/wh-review/contracts/provider-protocol.md:1-109` | 读 provider 唯一语义输出 findings 与覆盖口径 | 写卡前 |
| `runtime/review/stage-materials.json:366-416` | 读 build-code phase/terminal 的 required/optional/generated | 写卡前 |
| `skills/wh-review/scripts/dispatch-review.mjs:55-75` | 读 run-phase 代码审的 `requiredMaterials` 含 `execution_files` | 写卡前 |
| `skills/run-phase/SKILL.md:255-281` | 读第 8 步当前的同批派发与两方回报 | 写卡前 |
| `workflows/build-code/SKILL.md:70-100` | 读 Phase 三角色、七步顺序与交付面 | 写卡前 |
| `workflows/build-code/steps.json:124-131,209-211` | 读第 5、8 步 observable | 写卡前 |
| `workflows/build-code/references/same-source-axis.md:1-30` | 读同源/OCR 同批材料与声明测试面 | 写卡前 |
| `skills/run-phase/references/roles.md:1-10`、`parallel-and-cursor.md:12-28` | 读三角色顺序与派发回执 | 写卡前 |
| `quality/evidence/research/2026-12-15-004-review-test-flow-placement.md#L100-L115`（任务根） | 读 `execution_files`/allowlist 与 `test_summary` 缺口 | 写卡前 |
| `quality/evidence/decision-log-refs/talk/2026-12-15-004-user-confirmations-review-test.md`（任务根） | 核对用户确认边界 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：`tests/contract/review-test-boundary.test.mjs`（T001 写；材料边界、allowlist、实际 bytes、旧记录、记录字段反向断言）；`tests/contract/review-test-order.test.mjs`（T002 写；流程顺序、终末 `single_round`、无新 gate）；`tests/contract/review-ab-replay.test.mjs`（T003 写；A/B 健康+坏样本与 C 下游缺口的存在/格式、空 findings 不作通过）；任务根证据 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/`（T003 写；A/B 健康+坏样本、C 缺口与 `verdict.json`，不改产品代码）。三测试文件分属三任务，不并行写同一文件。
- **修改**：`runtime/review/stage-materials.json`（T001）；`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/build-code-phase.md`、`build-code-terminal.md`、`provider-protocol.md`、`references/review-points.md`、`references/unit-routing.md`（T001）；`skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs`（仅通道签核要求时，T001 用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发）；`skills/run-phase/SKILL.md`、`references/roles.md`、`references/parallel-and-cursor.md`（T002）；`workflows/build-code/SKILL.md`、`steps.json`、`references/same-source-axis.md`（T002）；`tests/contract/terminal-chain.test.mjs`（T001）；`tests/contract/acceptance-plan.test.mjs`（T002）。
- **禁止改动**：`runtime/review/review-record-route.mjs`（`providerCoverage` 保持只归材料覆盖/provider 终态）；`runtime/review/canonical-review-result.mjs`（审查结论四值不改）；`runtime/review/schemas/stage-materials.schema.json`（本包不改 schema；如检查器要求再回 owner）；`tools/cli/run-checks.mjs`、`check-*`、CI；`specs/clean-architecture-closeout-evidence-20261215/spec.md`、`phases/index.md`、决策日志；P1/P3/T009 任务根与写集。本次 scripts 授权只限 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发，不借机改 provider 终态、审查记录字段或第二控制面。理由：本包只做审查/测试边界，越界会形成第二控制面或与他包双写。
- **读集**：本文件「开始前读什么？」表与三任务 `输入` 字段。
- **定序写主**：T001 与 T002 写集不相交，可并行；T003 依赖 T001/T002，写任务根证据与 `tests/contract/review-ab-replay.test.mjs`，不改产品代码；同一任务内的测试与合同文本同批。无共享路径先后表。
- **接口符号清单**：`materialAllowlistForRule`（只读入口规则）、`execution_files`（新允许键）、`test_evidence`/`test_context`/`acceptance_evidence`（语义为声明/判据）、`verdict.json`（T003 证据格式，见 spec-delta AC-RTB-004）；不改函数签名。
- **合并责任**：三任务由同一 Phase 开发写主提交；冲突按原 writer 回退；失败保原件。
- **progress_cursor**：只指向任务事实库 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 每张任务卡怎么写？

### 任务 1：让审查材料只装声明，补上实际结果通道

为什么做：文档/方案审的合同已经禁读结果，但代码审的三字段与实际结果混在一起；`execution_files` 被派发入口要求，却不在材料 allowlist 中，代码审无法证明能读真实结果。
谁在什么时候用：`run-phase 第 8 步执行者`｜派发 phase 代码审前｜`runtime/review/stage-materials.json` 与 `tests/contract/review-test-boundary.test.mjs`｜代码审请求只带声明/判据与 `execution_files`，文档审请求被拒｜不新增结果字段或新控制面。
交付什么：`stage-materials.json` 的 build-code phase/terminal 与 run-phase unit 允许 `execution_files`；合同与说明把三字段定义为声明/判据、实际结果只走独立执行通道；合同测试固定文档面拒绝与代码面接受；旧记录仍可读。
不做什么：不改 `providerCoverage`、审查记录 schema、审查结论四值；不新增命令/schema/CI；不改 P1/P3/T009 的路径；不把 `test_summary` 造成新生产方；scripts 只按通道签核要求用于 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发，不借机改 provider 终态、记录字段或第二控制面；`runtime/review/schemas/stage-materials.schema.json` 仍 DO NOT TOUCH。
前置：当前基线九份文件（见开工就绪表）；用户确认 U-05、006（scripts 授权）与 011（scripts 回写集；签核角色=wh-review owner + T008 原写主，具体签核人未具名）。通道签核是通道项完成条件，不是本卡开工前置；未取得时先做三字段语义、合同文本与合同测试，通道写入停在该步并记 incomplete。具体签核人未具名/未签核前，不执行需要签核的动作（不改 allowlist 的 `execution_files`、不为通道修改 scripts、不写入口已通）；不得代签。若签核要求改 scripts，先记录两脚本修改前 sha 与当前 bytes 到 `AC-RTB-001/`。
怎么做：

1. 先写 `tests/contract/review-test-boundary.test.mjs` 的目标断言：文档面带 `test_evidence`/`test_context`/`acceptance_evidence`/`execution_files` 被拒；代码面带三字段声明与**单个顶层 `{ref,sha256}`** 的 `execution_files` 可通过预检；phase/terminal/run-phase 的正向请求分别通过现有材料预检与对应派发必填校验；解析后的实际结果 bytes 进入 provider packet；旧记录可读；通过既有写出面断言顶层记录键与 `provider_results`/`material_coverage` 已知键不含 `runtime_evidence`/`concurrency`/`resource_domain` 等新字段；审查只 findings 的合同文本可读出。
2. 记录通道签核（具体签核人具名、原件落盘，不得代签）；签核在场后，在 `runtime/review/stage-materials.json` 的 `stages.build-code.profiles.phase.optional`、`stages.build-code.profiles.terminal.optional`、`units.run-phase.optional` 加入 `execution_files`；保留三字段的 required/optional 位置与 `test_summary` 旧声明。若签核要求改 scripts，同批只改 `skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs` 对单个顶层 `{ref,sha256}` 的解析/派发并保留旧行为测试；不得改 provider 终态或记录字段。签核未取得时先做第 1、3、4、5 步，通道写入与 scripts 通道修改停在本步并记 incomplete。
3. 改 `skills/wh-review/contracts/build-code-phase.md`、`build-code-terminal.md`、`provider-protocol.md`、`SKILL.md`、`references/review-points.md`、`references/unit-routing.md`：三字段只装声明/判据；实际结果走单个顶层 `{ref,sha256}` 的 `execution_files`（指向合并结果文件，内容含真实回执/输出/验收结果）；代码审只 findings、不签验收；文档审不读测试结果；旧记录仍可读。
4. 按现有测试更新 `tests/contract/terminal-chain.test.mjs` 的 terminal 规则期望；不改其他旧断言来消音。
5. 实跑命令，保存 RED/GREEN 与原件。
怎么验收：`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/terminal-chain.test.mjs`，RED 由 `ORACLE-RTB-BOUNDARY` 的具名断言产生，GREEN 退出 0；若按签核改了 scripts，同一 RED/GREEN 测试与既有 wh-review 脚本测试均须在绿，且 provider 终态/记录字段不变；独立读者打开 allowlist/合同测试与预检/派发正例，复述文档面拒绝与代码面通道。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-001/` 与 `AC-RTB-003/` 的 receipt、原输出、预检/派发正例与旧记录读回；通道签核放 `quality/evidence/build-code/P2/channel-calibration.md`；旧记录/旧字段读回原件同目录；若改了 scripts，另放两脚本修改前 sha 与修改后测试原件。
下游（含何时停）：T002、P3、T009 读合同测试与材料通道；通道签核未取得或 allowlist 改后旧请求失败时停在本卡，保失败原件，回 wh-review owner/T008 原写主（具体签核人待点名）。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-01.2、R-01.4、R-02.2、U-05；FR-RTB-001、FR-RTB-003；AC-RTB-001、AC-RTB-003。三字段只声明/判据，实际结果只经 `execution_files`；文档审不读测试结果；旧记录可读、记录不扩字段。
- **输入**：当前基线 `runtime/review/stage-materials.json`、`skills/wh-review/contracts/build-code-phase.md`、`build-code-terminal.md`、`skills/wh-review/scripts/dispatch-review.mjs:64`、`skills/wh-review/scripts/review-materials.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs`；用户确认 004/005/006/011；通道签核（角色=wh-review owner + T008 原写主；具体签核人未具名）；两脚本修改前 sha（仅签核要求修改时）。
- **文件 / 符号**：`runtime/review/stage-materials.json`（build-code phase/terminal、run-phase unit）；`skills/wh-review/SKILL.md`；`skills/wh-review/contracts/build-code-phase.md`、`build-code-terminal.md`、`provider-protocol.md`；`skills/wh-review/references/review-points.md`、`unit-routing.md`；`skills/wh-review/scripts/dispatch-review.mjs`、`skills/wh-review/scripts/simple-review-runner.mjs`（仅通道签核要求时；只改 `execution_files` 单个顶层 `{ref,sha256}` 的解析/派发）；`tests/contract/review-test-boundary.test.mjs`（新）；`tests/contract/terminal-chain.test.mjs`（规则期望）。不改 `providerCoverage`、`deriveTerminalConclusion`、schema。符号：`materialAllowlistForRule`、`execution_files`、`test_evidence`、`test_context`、`acceptance_evidence`、通道派发入口。
- **动作**：先写目标测试并证明它在当前 allowlist/合同文本下失败；再在 `stage-materials.json` 加 `execution_files` 可选键（不删三字段、不删 `test_summary` 旧声明）；改合同/参考把三字段限定为声明/判据、实际结果只走 `execution_files`、代码审只 findings；若签核要求，只改两 scripts 的单个顶层 ref 解析/派发；改 `terminal-chain.test.mjs` 的规则期望；跑测试并保 RED/GREEN。
- **使用场景**：`run-phase 第 8 步执行者`｜派发 phase 代码审前｜`runtime/review/stage-materials.json` 与 `tests/contract/review-test-boundary.test.mjs`｜代码审请求只带声明/判据与 `execution_files`，文档审请求被拒｜不新增结果字段或新控制面
- **输出 / 失败**：文档面带测试结果键在派发前返回 `MATERIAL_FORBIDDEN`；代码面允许三字段声明与单个顶层 `{ref,sha256}` 的 `execution_files`，实际 bytes 进 packet；旧记录可读；审查只 findings；缺当前 profile 必填声明返回 `MATERIAL_INCOMPLETE`，terminal 省略可选的 `acceptance_evidence` 合法；`execution_files` 未提供且当前 profile 必填时返回 `MATERIAL_INCOMPLETE`；不可读时保材料失败，不写已读或通过；具体签核人未具名/未签核时通道项记 `incomplete`，不写通过。
- **边界 / 禁止改动**：不改 `runtime/review/review-record-route.mjs`、`canonical-review-result.mjs`、`schemas/stage-materials.schema.json`、`tools/cli/run-checks.mjs`、`check-*`、CI、共享 spec/index、P1/P3/T009；不新增第二套审查点、结果字段或 schema；不借 scripts 修改 provider 终态、记录字段或第二控制面。
- **依赖**：无；人工前置是通道签核，不是 Task 依赖；签核未取得时不写入口已改；具体签核人未具名不代签。
- **测试层级 / 技能**：契约测试（`tests/contract`）+ 既有 review 材料预检；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面；不跑真实 provider。
- **场景 / 夹具或服务**：对象构造的文档面/代码面材料请求；读取既有旧审查记录 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json`（sha256 `a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef`，含 `test_evidence`）做旧形状读回，不复制、不改写；合成对象只作补充；无外部服务；临时对象不落盘。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/terminal-chain.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-RTB-BOUNDARY` 用新合同断言“代码面 allowlist 接受单个顶层 `{ref,sha256}` 的 `execution_files`、实际 bytes 进 provider packet、phase/terminal/run-phase 正向请求通过预检与派发、文档面拒绝测试键、旧记录可读”；在当前基线上代码面不接受 `execution_files`，该断言失败。不是 setup/收集失败，也不是断言旧行为存在。
- **GREEN 判定器**：ORACLE-RTB-BOUNDARY 同一命令退出 0；文档面拒绝 `test_evidence`/`test_context`/`acceptance_evidence`/`execution_files`；代码面接受三字段声明与单个顶层 `{ref,sha256}` 的 `execution_files`；实际 bytes 进入 provider packet；旧记录可读；记录无运行/并发新字段；移除通道、文档面允许测试键或记录新增运行字段时同一断言红。
- **证据**：`quality/evidence/build-code/P2/acceptance/AC-RTB-001/receipt.json`、`AC-RTB-003/receipt.json` 与原始输出；实际 bytes 进 packet 的测试原件；记录键集反向断言原件；`quality/evidence/build-code/P2/channel-calibration.md`；旧记录读回原件；改 scripts 时的修改前 sha 与修改后测试原件。
- **覆盖上限**：只证明材料 allowlist/预检/合同文本、实际 bytes 进 packet 与旧记录可读；不证明真实 provider 可用、不证明 P1 status 读面、不证明 A/B 回放。
- **停止 / 恢复**：通道签核未取得时只停通道写入与 scripts 通道修改，三字段语义/合同测试继续；allowlist 改后旧请求失败或旧记录读不回时停相应面；保失败原件，回 wh-review owner/T008 原写主（具体签核人待点名）；不得把入口已改写成完成，也不得用降级替代。恢复条件：具体签核人具名、签核原件在场且实际 bytes 测试通过；任何缩小已确认边界回原决定人/用户。
- **完成**：前置（不作完成条件）：当前基线九份摘要可读，命令有真实退出码与输出。完成条件（只写效果）：AC-RTB-001 与 AC-RTB-003 的合同测试真跑通过，独立读者能指出文档面拒绝、代码面通道、实际 bytes 进 packet、预检/派发正例与旧记录读回；通道签核原件在场且签核人具名；任一未达成写 `incomplete` 并给 owner 与恢复条件。

### 任务 2：把测试先于代码审写进流程并钉住终末

为什么做：`skills/run-phase/SKILL.md` 与 `workflows/build-code/SKILL.md` 现在明确允许审查与测试并行，独立测试结果无法在代码审前进入；步骤投影也写同批。终末必须保持 `single_round`，不能被误改成新的测试先行门。
谁在什么时候用：`run-phase 第 8 步执行者`｜实现就绪、派发审查前｜`skills/run-phase/SKILL.md` 与 `workflows/build-code/SKILL.md`｜先拿到独立测试回件，再派代码审；终末仍是 `single_round`｜不新增步骤、角色、机器顺序门或轮次。
交付什么：流程文本、角色说明、`steps.json` 第 5/8 步 observable 与合同测试都表达“独立测试先回报、代码审后开始”；终末保留 `single_round` 且不新增测试先行门；两方回报仍在开发最后确认前汇合。
不做什么：不新增机器顺序 gate 或“测试完成回执”字段；不改终末为两次审；不改 `providerCoverage`；不替 P1/P3 改读面；不改审查轮次定义。
前置：当前基线 `skills/run-phase/SKILL.md:71（角色段）、:99（流程摘要）、:259（第 8 步首动作）`、`workflows/build-code/SKILL.md:83`、`steps.json:129,210`；用户确认 004/005；本卡无 T001 代码依赖，可并行。
怎么做：

1. 先写 `tests/contract/review-test-order.test.mjs` 断言：run-phase/build-code 文本与 `steps.json` 写先测试后审查且不再写“同批/可并行”；终末 `single_round` 保留；无新增 step/角色/gate；同源 Standards/Spec 与 OCR 保留；代码审只 findings。
2. 改 `skills/run-phase/SKILL.md` 的角色段（71）、流程摘要（99）与第 8 步首动作（259），以及 `references/roles.md`、`references/parallel-and-cursor.md`：测试先回报，再派代码审；两方回报在最后确认前汇合；不新增步骤或角色。
3. 改 `workflows/build-code/SKILL.md` 第 3 步（83）与 `steps.json` 第 5/8 步 observable：去掉并行/同批表述，保留终末 `single_round`。
4. 改 `tests/contract/acceptance-plan.test.mjs` 的顺序读取断言为“先测试后代码审”；逐条记录旧断言、新断言、理由（测试变更请求），保留 L528–L531 的非顺序不变量：两方回报汇合、开发最后确认、不得等第 9 步才派独立测试、提前/延迟派发负例按新语义仍成立；保留旧断言 RED 与用户确认。
5. 跑测试并保原输出。
怎么验收：`npx vitest run tests/contract/review-test-order.test.mjs tests/contract/acceptance-plan.test.mjs`，RED 由 `ORACLE-RTB-ORDER` 的具名断言产生，GREEN 退出 0；独立读者打开文本与 `steps.json` 复述顺序与终末 `single_round`。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-002/` 的 receipt、原输出与文本锚；`acceptance-plan.test.mjs` 的旧/新断言与测试变更请求；本 Phase 自身第 8 步的测试回件与审查记录时间（若可读）。
下游（含何时停）：P3 与 T009 读顺序合同；若文本变更导致旧合同测试冲突且无法同批改到新语义，停本卡，保失败，回原测试/norm owner。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-01.2、R-01.6、R-02.2、U-05；FR-RTB-002、FR-RTB-003；AC-RTB-002、AC-RTB-003。独立测试先回报再代码审；终末 `single_round`；不新增顺序 gate；代码审只 findings。
- **输入**：`skills/run-phase/SKILL.md:71,99,259`、`references/roles.md:6-7`、`references/parallel-and-cursor.md:14`、`workflows/build-code/SKILL.md:83`、`steps.json:129,210`、`references/same-source-axis.md:17`；用户确认 004/005；现有 `tests/contract/acceptance-plan.test.mjs:520-552` 的顺序块（L528 不等待第 9 步、L529 最后确认、L530 汇合、L531 不得等第 9 步才派测试）。
- **文件 / 符号**：`skills/run-phase/SKILL.md`、`references/roles.md`、`references/parallel-and-cursor.md`；`workflows/build-code/SKILL.md`、`steps.json`、`references/same-source-axis.md`；`tests/contract/review-test-order.test.mjs`（新）；`tests/contract/acceptance-plan.test.mjs`（顺序断言）。不改步骤编号、角色数量、终末步骤来源与审查轮次。符号：`skills/run-phase` 第 8 步、`steps.json` 第 5/8 步 observable、`acceptance-plan.test.mjs` 顺序断言。
- **动作**：先写目标测试并在当前文本下证明“仍可并行”断言失败；再把第 8 步首动作改成先派独立测试、测试回报后派代码审；同步 roles/parallel/steps 第 5/8 步与同源材料；更新 `acceptance-plan.test.mjs` 顺序期望并记录测试变更请求；保留终末 `single_round` 原文与无新 gate。
- **使用场景**：`run-phase 第 8 步执行者`｜实现就绪、派发审查前｜`skills/run-phase/SKILL.md` 与 `workflows/build-code/SKILL.md`｜先拿到独立测试回件，再派代码审；终末仍是 `single_round`｜不新增步骤、角色、机器顺序门或轮次
- **输出 / 失败**：流程文本与 `steps.json` 写“测试回报后代码审”；尝试同批并行或缺测试回报时由独立验收/合同测试判为未达成；终末无新测试先行门；若冲突则保原失败，不通过改断言求绿。
- **边界 / 禁止改动**：不改 `runtime/review/stage-materials.json`（T001）、`wh-review` 合同（T001）、`providerCoverage`、审查记录 schema、共享 spec/index、P1/P3/T009；不新增 step、角色、gate、CI 或回执字段。
- **依赖**：无；与 T001 写集不相交，可并行。
- **测试层级 / 技能**：契约测试（`tests/contract`）+ 现有流程投影读取；主技能 `skills/backend-testing/SKILL.md`；无 UI/数据库/网络面。
- **场景 / 夹具或服务**：读取现有 `steps.json` 与流程文本；受控文本副本做反向断言；无外部服务；测试仅读/内存构造，不生成第二份步骤清单。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/review-test-order.test.mjs tests/contract/acceptance-plan.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-RTB-ORDER` 用新合同断言“流程文本与 `steps.json` 不再写同批/可并行、终末保留 `single_round`、无新增 gate”；在当前基线上文本仍写并行，故该断言失败。不是 setup/收集失败，也不是断言旧行为存在。
- **GREEN 判定器**：ORACLE-RTB-ORDER 同一命令退出 0；流程文本与 `steps.json` 写先测试后代码审；不再出现审查/测试并行或同批派审；终末 `single_round` 保留；同源 Standards/Spec 与 OCR 保留；审查只 findings；无新增 step/角色/gate。
- **证据**：`quality/evidence/build-code/P2/acceptance/AC-RTB-002/receipt.json` 与原始输出；`quality/evidence/build-code/P2/acceptance/AC-RTB-002/test-change-request.md`（旧/新断言、理由、旧 RED、用户确认）；本 Phase 第 8 步测试回件与审查开始时间（可读时）。
- **覆盖上限**：只证明流程文本/步骤投影与合同测试；不证明机器顺序门（本包不新增）；不证明真实整链、provider 可用或 P1 status 读面。
- **停止 / 恢复**：流程文本/旧测试冲突、终末被改出测试先行门、或新增顺序 gate 时停本卡；保原失败，回 build-code/wh-review owner；不得删旧测试或放宽断言求绿。恢复条件：新语义与测试同批通过并留测试变更请求。
- **完成**：前置（不作完成条件）：文本与 `steps.json` 基线可读，命令有真实退出码与输出。完成条件（只写效果）：AC-RTB-002、AC-RTB-003 的顺序合同测试真跑通过；独立读者能从文本/步骤说“测试先回报、再代码审”与终末 `single_round`；实际顺序读不出时记 `incomplete` 并写 owner。

### 任务 3：交出 A/B 受控回放原件

为什么做：AC-RTB-004 要 A/B 各自拦住一个真实失败；本 Phase 的 T001/T002 不生产 A/B 回放，C 又按决定归 P1/T009、不算 P2 pass。没有 A/B 生产就会让空 findings 或不带缺陷的健康样本冒充回放。本卡新增 `tests/contract/review-ab-replay.test.mjs`，把“证据存在/格式、空 findings 不作通过”变成可执行的红绿门，不再把 T001/T002 的合同测试冒作 T003 的 RED。
谁在什么时候用：`T009 整链评审者`｜消费 P2 的 A/B 边界前｜`quality/evidence/build-code/P2/acceptance/AC-RTB-004/`｜看到 A/B 健康+坏样本、各自具体 finding 与 C 缺口｜不替 P1/T009 做 C。
交付什么：A 文档/方案健康+坏样本与独立文档审查原件；B 代码健康+坏样本与代码审（同源 Standards/Spec + OCR）原件；C 缺口记录（owner=P1/T009）；以及固定上述证据存在/格式与空 findings 不作通过的 `tests/contract/review-ab-replay.test.mjs`。A/B 坏样本必须各命中一个具体缺陷；健康样本只作对照，空 findings 不是坏样本通过。
不做什么：不为 C 新造生产任务；不改产品代码；不改共享 spec/index；不新增 provider、审查轮次或角色；不替 P1/T009 声称 C；只写 T003 写集内的 `tests/contract/review-ab-replay.test.mjs` 与任务根证据。
前置：T001/T002 的合同与流程改动；用户确认 004/005/006/011；既有 A/B 审查入口；C 的缺口来源。
怎么做：

1. **先写合同测试并保 RED**：新增 `tests/contract/review-ab-replay.test.mjs`，从任务根读 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/`（任务根取 `WORKFLOWHUB_TASK_ROOT`，缺省 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-closeout-evidence-20261215`），在用例体内断言 A-health/A-bad/B-health/B-bad/C-downstream 目录、`verdict.json` 与各自至少一份非 `verdict.json` 原件存在；A/B `verdict.json` 有 `review`、`sample`、`provider_status`、`status`、`findings`、`empty_findings_is_pass`（必须为 `false`），且 `provider_status` 为 `available`（不可用记 `unavailable`，停 `incomplete`，不用测试绿），坏样本 `findings` 非空，空 findings 不得记作 `status: pass`；A 另有 `input_has_test_result_keys: false`；C 的 `owner` 含 P1 与 T009、`counts_as_p2_pass: false`。先在证据未产出时跑，记录证据缺失导致的 RED（在用例体内失败，不是 setup/收集失败）。
2. **A**：准备受控文档/方案健康样本（AC 可判、有 oracle）与坏样本（验收不可判/缺验证设计）；用现有文档/方案审（不读测试结果）各审一次，保存 A-health/A-bad 原件与样本，并写各目录 `verdict.json`。
3. **B**：准备受控代码健康样本（代码与断言一致）与坏样本（改比较对象/断言与实现不一致）；独立测试后，用同源 Standards/Spec + OCR 各审一次，保存 B-health/B-bad 原件与样本，并写各目录 `verdict.json`；坏样本须有具体代码 finding。
4. **C**：只写下游/缺口记录，owner=P1（status/closeout/executable）+T009（真实运行/并发），写 `C-downstream/verdict.json`（`owner` 含 P1 与 T009、`counts_as_p2_pass: false`）；不生产 C、不把 C 写入 P2 pass。
5. 用未参与写卡/实现的新读者 `p2-stranger-reader` 只拿本卡与卡内指针做首步回放，原答落 `face-1/`；方法面交 `consumer-run/`。
6. 保存真实 provider 结果；不可用记 `unavailable`，空 findings 不作 A/B 坏样本通过；重跑 `tests/contract/review-ab-replay.test.mjs` 并保 GREEN。
怎么验收：`npx vitest run tests/contract/review-ab-replay.test.mjs` 退出 0；`p2-acceptance-reader` 读 A/B 健康+坏样本与 C 缺口，坏样本各命中具体 finding，健康样本不误报，C 不进 P2 pass。T001/T002 的合同测试作为前置保持绿，但不作为 T003 的 RED/GREEN 门。
证据：`quality/evidence/build-code/P2/acceptance/AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream,face-1,consumer-run}/` 的 `verdict.json` 与原件；`tests/contract/review-ab-replay.test.mjs` 的 RED/GREEN 原输出；provider 终态与原件。
下游（含何时停）：T009/P3 读 A/B 与 C 缺口；真实 provider 不可用或坏样本未命中时停该条，保失败，回 A/B 回放执行者；C 缺件回 P1/T009。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：R-01.4、R-01.6、R-02.4、R-02.5、U-05；FR-RTB-004；AC-RTB-004。A/B 受控回放；C 只记下游/缺口，不计 P2 pass。
- **输入**：T001/T002 的合同与流程；受控 A/B 健康+坏样本；既有旧失败来源（《规划缺口报告》L395–397、L516–519；《交付质量报告》L341–345；T008 卡 L120）；既有审查入口；用户确认 004/005/006/011。
- **文件 / 符号**：`tests/contract/review-ab-replay.test.mjs`（新，T003 写；证据存在/格式与空 findings 断言）；任务根 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream,face-1,consumer-run}/` 的 `verdict.json`、`.md` 原件与样本；只读现有审查/验收入口。C 不生产。符号：`verdict.json` 的 `review`/`sample`/`provider_status`/`status`/`findings`/`empty_findings_is_pass`/`input_has_test_result_keys`/`owner`/`counts_as_p2_pass`，`review-ab-replay` 合同断言。
- **动作**：先写 `tests/contract/review-ab-replay.test.mjs` 并在证据未产出时跑出 RED（证据缺失，不是 setup/收集失败）；再准备 A 文档健康/坏样本并做独立文档审；准备 B 代码健康/坏样本并在独立测试后做同源 Standards/Spec + OCR；保存 A/B 原件与 `verdict.json`；写 C 缺口记录与 `verdict.json`；用 `p2-stranger-reader` 做 face-1，方法面交 consumer-run；provider 不可用保失败；重跑同一合同测试得到 GREEN。
- **使用场景**：`T009 整链评审者`｜消费 P2 的 A/B 边界前｜`quality/evidence/build-code/P2/acceptance/AC-RTB-004/`｜看到 A/B 健康+坏样本、各自具体 finding 与 C 缺口｜不替 P1/T009 做 C
- **输出 / 失败**：证据缺失、`verdict.json` 格式不合或空 findings 被记作通过时 `review-ab-replay` 测试失败；A/B 坏样本各有具体 finding；健康样本不误报；空 findings 不作坏样本通过；C 缺口有 owner 且 `counts_as_p2_pass: false`；provider 不可用记 unavailable，不伪造。
- **边界 / 禁止改动**：不生产 C；不改产品代码；只写 `tests/contract/review-ab-replay.test.mjs` 与任务根证据；不改共享 spec/index、P1/P3/T009；不新增 provider、轮次、角色或 gate。
- **依赖**：T001、T002。
- **测试层级 / 技能**：契约测试（`tests/contract/review-ab-replay.test.mjs`，T003 写）+ 人工/供应商读回；主技能 `skills/backend-testing/SKILL.md` 与 `skills/wh-review/SKILL.md`；无 UI/数据库面；真实 provider 不可用记 unavailable。
- **场景 / 夹具或服务**：A 健康/坏样本、B 健康/坏样本与各自 `verdict.json`；C 下游缺口 `verdict.json`；任务根取 `WORKFLOWHUB_TASK_ROOT`，缺省 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-closeout-evidence-20261215`；真实 provider 不可用记 unavailable；P1/T009 的 C 不生产，只记缺口。
- **RED/GREEN 门禁命令**：`npx vitest run tests/contract/review-ab-replay.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：`ORACLE-RTB-REPLAY`：在 T003 产出证据前，`tests/contract/review-ab-replay.test.mjs` 对 `AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream}/verdict.json` 与原件存在的断言失败（证据文件缺失）；产出后若坏样本 `findings` 为空却被记作 `status: pass`（空 findings 被当通过）或 `provider_status` 不是 `available`，同一断言失败。不是 setup/收集失败，也不是断言旧行为存在。
- **GREEN 判定器**：ORACLE-RTB-REPLAY；同一命令退出 0；A/B 健康+坏样本与 C 下游缺口目录、`verdict.json` 与原件齐全且格式合规；A/B `provider_status=available`；A/B 坏样本 `findings` 非空、`empty_findings_is_pass=false`、空 findings 不通过；A 的 `input_has_test_result_keys=false`；C `owner` 含 P1/T009 且 `counts_as_p2_pass=false`；A/B 坏样本各有具体 finding、健康样本不误报；断言位置=`tests/contract/review-ab-replay.test.mjs`＋人读协议＋p2-acceptance-reader。
- **证据**：`quality/evidence/build-code/P2/acceptance/AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream,face-1,consumer-run}/` 的 `verdict.json` 与原件；`tests/contract/review-ab-replay.test.mjs` 的 RED/GREEN 原输出；provider 终态与原件。
- **覆盖上限**：只证 A/B 受控样本与 P2 侧边界，合同测试只核证据存在/格式与空 findings 不作通过，不替代具体 finding 的人读；不证 C 的 P1/T009 读面、不证真实整链/并发、不证 provider 普遍可用。
- **停止 / 恢复**：真实 provider 不可用、坏样本未命中、证据缺件/格式不合或空 findings 被当通过时停该条，保失败，回 A/B 回放执行者；C 缺件回 P1/T009；不得用健康样本或空 findings 顶替。恢复条件：证据与原件按格式补齐且同一合同测试转绿、人读坏样本命中具体 finding。
- **完成**：前置（不作完成条件）：T001/T002 合同可读，既有合同测试退出 0。完成条件（只写效果）：A/B 坏样本各命中具体 finding、健康样本不误报、空 findings 不作通过；C 只作带 owner 的缺口；`tests/contract/review-ab-replay.test.mjs` 在证据产出前红、产出后绿；未达成写 `incomplete` 与恢复条件。

## 这一 Phase 怎么验收？

本 Phase 的验收不是只判文本齐；每条 AC 由未参与实现的独立执行单元按真实输入与真实命令走一次，并接受下游读取。

### 验收 1：AC-RTB-001 文档/方案审不带测试结果，代码审三字段只声明/判据

- **怎么验**：实现完成后，现有独立测试/验收子代理（记作 `p2-acceptance-reader`，不新增角色）用受控材料请求走现有 entrypoint（材料 allowlist/预检与派发必填校验），运行 `npx vitest run tests/contract/review-test-boundary*.test.mjs tests/contract/terminal-chain.test.mjs`；再打开 `runtime/review/stage-materials.json` 与 `skills/wh-review/contracts/build-code-phase.md`，复述文档面拒绝与代码面通道；读一份既有旧记录。
- **测试数据从哪来**：`tests/contract/review-test-boundary.test.mjs` 内的受控对象、`runtime/review/stage-materials.json`、`skills/wh-review/contracts/build-code-phase.md`、既有旧记录（下文验收 3 的路径与 sha）、`quality/evidence/build-code/P2/channel-calibration.md`（任务根）。
- **怎样算通过**：命令退出 0；文档面对 `test_evidence`/`test_context`/`acceptance_evidence`/`execution_files` 返回 `MATERIAL_FORBIDDEN`；代码面接受三字段声明与 `execution_files`；phase、terminal、run-phase 正向请求分别通过现有预检与派发必填校验；旧记录读回；通道签核原件在场且签核人具名；独立读者能指明合同原句与入口。具体签核人未具名/未签核时通道项只能 `incomplete`，不写通过。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-RTB-001/verdict.md`、`receipt.json`、`face-1/` 与测试原输出；读回原句落同目录。
- **谁判**：现有的独立测试/验收子代理（记作 `p2-acceptance-reader`，不新增角色）。
- **什么条件停手**：通道签核缺失或具体签核人未具名、allowlist 改后旧请求失败、或旧记录读不回时停该条；回 wh-review owner/T008 原写主，保留失败原件，不把部分结果记通过。
- **证明哪几条需求**：R-01.2、R-01.4、U-05。
- **下游角色**：`P3 页面/路线消费者`｜同父兄弟子代理，按审查/测试分列读取｜消费本目录的合同与测试原件。
- **判据时点**：本 Phase 代码审与修复结束后、交付确认前判；代码审前的测试只作运行记录，最终判词用代码审后的同版。
- **现场来源**：本阶段任务 1 的 `review-test-boundary` 测试运行与材料预检。
- **真走一步**：未参与写卡/实现的 `p2-stranger-reader` 只拿本卡与卡内指针，指出首读符号、首改路径、要跑的命令与期望结果、停在哪一句；原答落 `quality/evidence/build-code/P2/acceptance/AC-RTB-001/face-1/`。
- **回放钉 sha**：对实际交付的合同/测试文件逐个 `shasum -a 256` 并在交付时复算逐文件相等；不用 HEAD 代替。

### 验收 2：AC-RTB-002 先测试后代码审，终末 single_round，审查只交 findings

- **怎么验**：`p2-acceptance-reader` 运行 `npx vitest run tests/contract/review-test-order*.test.mjs tests/contract/acceptance-plan.test.mjs`，打开 `skills/run-phase/SKILL.md`、`workflows/build-code/SKILL.md`、`workflows/build-code/steps.json`；再读本 Phase 自身第 8 步的独立测试回件、代码审派发回执与审查记录，核对测试回件交回早于各代码审派发/开始，且测试与审查输入同属 S0；逐路读 Standards、Spec、OCR；读终末合同确认 `single_round` 与无新测试先行门。
- **测试数据从哪来**：`tests/contract/review-test-order.test.mjs`、`tests/contract/acceptance-plan.test.mjs`、本 Phase 第 8 步测试回件与审查记录/回执、`workflows/build-code/steps.json`。
- **怎样算通过**：命令退出 0；文本与步骤写“测试回报后代码审”且不再写并行/同批；本 Phase 的测试回件交回早于各代码审派发/开始，且测试与审查输入同属 S0（读不出则记 `incomplete`）；同源 Standards/Spec 与 OCR 保留；终末 `single_round`；代码审只有 findings、不签验收。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-RTB-002/verdict.md`、`receipt.json`、`face-1/` 与顺序读回原件；`test-change-request.md`。
- **谁判**：现有的独立测试/验收子代理（记作 `p2-acceptance-reader`，不新增角色）。
- **什么条件停手**：文本/步骤仍写并行、测试回件晚于代码审、终末新增测试先行或审查写验收通过时停该条；回 build-code/wh-review owner，保原失败，不声明完成。
- **证明哪几条需求**：R-01.2、R-01.6、R-02.5。
- **下游角色**：`T009 整链评审者`｜不同上下文的下游，读本目录的顺序合同与回执｜据此接真实整链。
- **判据时点**：本 Phase 代码审结束后、交付确认前判。
- **现场来源**：本阶段任务 2 的 `review-test-order` 测试运行与本 Phase 第 8 步真实派发。
- **真走一步**：未参与写卡/实现的 `p2-stranger-reader` 只拿本卡与卡内指针，指出首读符号、首改路径、要跑的命令与期望结果、停在哪一句；原答落 `quality/evidence/build-code/P2/acceptance/AC-RTB-002/face-1/`。
- **回放钉 sha**：对实际交付的流程/步骤文件逐个 `shasum -a 256` 并在交付时复算逐文件相等；不用 HEAD 代替。

### 验收 3：AC-RTB-003 可强制规则落现有检查，旧读法不坏

- **怎么验**：`p2-acceptance-reader` 跑 `npx vitest run tests/contract/review-test-boundary*.test.mjs tests/contract/review-test-order*.test.mjs tests/contract/terminal-chain.test.mjs tests/contract/acceptance-plan.test.mjs`；通过既有写出面断言顶层记录键与 `provider_results`/`material_coverage` 已知键；再做反向对照（移除 `execution_files`、文档面允许测试键、顺序改回并行、审查记录加运行字段）确认对应断言变红；读旧记录/旧字段原件并核算前后 sha。
- **测试数据从哪来**：上述测试文件、既有旧记录 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/workflowhub-thin-core-card-06-20260919/quality/reviews/2026-10-02-139-build-code-phase-p5.json`（sha256 `a8320f158ffc862a6e1406b01f47cacd38d276b1620e3729512a1263b3b914ef`）、`runtime/review/stage-materials.json`、`skills/wh-review/contracts/*`、`runtime/review/review-record-route.mjs`（只读）。
- **怎样算通过**：该命令退出 0，四个测试文件均被发现并通过；记录顶层键与 `provider_results`/`material_coverage` 已知键不含 `runtime_evidence`/`concurrency`/`resource_domain` 等新字段（`result.schema.json` 开放，只钉当前写出面）；反向对照使对应断言红；旧记录 sha 前后一致且可读；没有新增命令/schema/CI；`providerCoverage` 与审查结论四值未被改动。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-RTB-003/verdict.md`、`receipt.json`、`face-1/`、反向对照原输出与旧记录读回。
- **谁判**：现有的独立测试/验收子代理（记作 `p2-acceptance-reader`，不新增角色）。
- **什么条件停手**：测试只核文本、反向对照不红、旧记录读不回或出现新增命令/schema 时停该条；回原 writer；保留失败。
- **证明哪几条需求**：R-01.2、R-02.2、U-05。
- **下游角色**：`P3 审查/测试分列消费者`｜同父兄弟子代理，读合同测试与旧记录读回｜据此显示分列。
- **判据时点**：本 Phase 代码审与修复结束后、交付确认前判；代码审前的测试只作运行记录。
- **现场来源**：本阶段任务 1/2 的合同测试与反向对照运行。
- **真走一步**：未参与写卡/实现的 `p2-stranger-reader` 只拿本卡与卡内指针，指出首读符号、首改路径、要跑的命令与期望结果、停在哪一句；原答落 `quality/evidence/build-code/P2/acceptance/AC-RTB-003/face-1/`。
- **回放钉 sha**：对实际交付的合同测试与旧记录读回原件逐个 `shasum -a 256` 并在交付时复算逐文件相等；不用 HEAD 代替。

### 验收 4：AC-RTB-004 第 19 问归属与 A/B 回放边界

- **怎么验**：`p2-acceptance-reader` 先跑 `npx vitest run tests/contract/review-ab-replay*.test.mjs`，再读 T003 的 A/B 健康+坏样本回放原件：A 用受控文档/方案健康样本与坏样本（坏样本=验收不可判/缺验证设计，来源《规划缺口报告》L395–397、L516–519），输入不含测试结果键；B 用受控代码健康样本与坏样本（坏样本=改比较对象/断言与实现不一致，《交付质量报告》L341–345、T008 卡 L120），在独立测试后读 diff 与 `execution_files`，只 findings。C 是 P1/T009 的下游/缺口，只读其缺口记录，不要求 C 回放通过，也不计 P2 pass。真实 provider 不可用记 `unavailable`。
- **测试数据从哪来**：`tests/contract/review-ab-replay.test.mjs` 断言的 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/{A-health,A-bad,B-health,B-bad,C-downstream}/verdict.json` 与原件；A/B 健康+坏样本与 C-downstream 缺口记录；本 Phase 的代码审记录与测试/验收原件；旧的《规划缺口报告》与《交付质量报告》在既有任务根 `clean-architecture-quality-plan-20261208/quality/evidence/raw-requirements/`；`quality/evidence/build-code/P2/spec-delta-P2.md`（任务根）。
- **怎样算通过**：`npx vitest run tests/contract/review-ab-replay*.test.mjs` 退出 0：A/B 健康+坏样本、C 下游缺口目录与 `verdict.json` 齐全、格式合规、A/B 目录各至少一份非 `verdict.json` 原件、A/B `provider_status=available`；A/B 坏样本 `findings` 非空、`empty_findings_is_pass=false`、空 findings 不作通过；A 的 `input_has_test_result_keys=false`；C 的 `owner` 含 P1/T009 且 `counts_as_p2_pass=false`。另 A/B 各有健康+坏样本原件且互不替代；A 坏样本命中受控文档缺陷，健康样本不出该具体 finding，输入无测试结果键；B 坏样本命中受控代码缺陷，健康样本不误报，审查只 findings、不签验收；空 findings 不得作为 A/B 坏样本通过件；C 只作带 owner=P1/T009 的下游缺口，不写 P2 pass；P1/T009 未交项写 owner 与恢复条件；判读对照 `quality/evidence/build-code/P2/spec-delta-P2.md` 与 `skills/wh-review/contracts/build-code-phase.md`。
- **证据是哪一份**：`quality/evidence/build-code/P2/acceptance/AC-RTB-004/verdict.md`、`A-health/`、`A-bad/`、`B-health/`、`B-bad/`、`C-downstream/`、`face-1/`、`consumer-run/` 的 `verdict.json` 与原件；`tests/contract/review-ab-replay.test.mjs` 的 RED/GREEN 原输出。
- **谁判**：现有的独立测试/验收子代理（记作 `p2-acceptance-reader`，不新增角色）；A/B 由 T003 的现有审查角色生产，`p2-acceptance-reader` 只判。
- **什么条件停手**：`review-ab-replay` 合同测试失败（证据缺件、格式不合或空 findings 被当通过）；A 读测试结果、坏样本不命中或空 findings；B 签验收、坏样本不命中、空 findings 或健康样本单独充当通过；把 C 写成 P2 pass；provider 不可用时停该条，保失败，回 A/B 回放执行者；C 缺件回 P1/T009。
- **证明哪几条需求**：R-01.4、R-01.6、R-02.4、R-02.5。
- **下游角色**：`T009 整链评审者`｜不同上下文的下游，读 A/B 与 C 缺口｜接真实整链与真实并发。
- **判据时点**：T003 与代码审完成后、交付确认前判。
- **现场来源**：本阶段任务 3 的 A/B 回放原件、C-downstream 缺口记录与 `review-ab-replay` 合同测试运行。
- **真走一步**：未参与写卡/实现的 `p2-stranger-reader` 只拿本卡与卡内指针，指出首读符号、首改路径、要跑的命令与期望结果、停在哪一句；原答落 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/face-1/`。
- **回放钉 sha**：对 A/B 样本与原件逐个 `shasum -a 256` 并在交付时复算逐文件相等；不用 HEAD 代替。
- **consumer-run**：本 Phase 有可运行合同测试，不是纯文档豁免；A/B 方法面由 T009 按 `consumer-run/` 实际消费一次，缺件记未覆盖。

## 怎么验证？

本 Phase 用既有材料预检、流程投影与合同测试验证；不新增机器顺序门。行为面的通过由测试/验收读面产生，不由审查签。

开工前四要素：验证层为契约测试与文本/投影读取；命令见下；预期退出码 RED nonzero、GREEN 0；失败条件为材料 allowlist 不接受通道、文档面接受测试结果、流程仍写并行、终末新增测试先行、旧记录不可读、旧测试被删、A/B 证据缺失/格式不合或空 findings 被当通过。

| 目标 | Task | 角色 | gate_cmd 与预期退出码 | 判据与证据路径 |
| --- | --- | --- | --- | --- |
| 材料边界 | T001 | RED | `npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/terminal-chain.test.mjs` 与 1 | ORACLE-RTB-BOUNDARY 与待采集；本卡不预填 |
| 材料边界 | T001 | GREEN | 同上与 0 | ORACLE-RTB-BOUNDARY 与 `quality/evidence/build-code/P2/acceptance/AC-RTB-001/` |
| 先测试后代码审 | T002 | RED | `npx vitest run tests/contract/review-test-order.test.mjs tests/contract/acceptance-plan.test.mjs` 与 1 | ORACLE-RTB-ORDER 与待采集；本卡不预填 |
| 先测试后代码审 | T002 | GREEN | 同上与 0 | ORACLE-RTB-ORDER 与 `quality/evidence/build-code/P2/acceptance/AC-RTB-002/` |
| A/B 回放 | T003 | RED | `npx vitest run tests/contract/review-ab-replay.test.mjs` 与 1 | ORACLE-RTB-REPLAY 与待采集（证据缺失） |
| A/B 回放 | T003 | GREEN | 同上与 0 | ORACLE-RTB-REPLAY 与 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/` |

覆盖上限：只证合同、材料预检、流程文本/步骤投影、旧记录读回与 A/B 证据存在/格式；不证真实 provider 可用、真实模型结论、真实整链、真实并发、P1 的 status/closeout 新读面；具体 finding 的真伪由 `p2-acceptance-reader` 人读。
显式不覆盖：A/B 的真实 provider 输出不可用时只记 `unavailable`；C 的 P1 status 与 T009 整链未交时记 `incomplete`/`unavailable`。

失败了怎么办：文档面接受测试结果键或代码面 allowlist 仍拒绝 `execution_files`，回 T001；流程仍写并行或终末被改出测试先行门，回 T002；A/B 证据缺失/格式不合或空 findings 被当通过，回 T003；旧测试冲突回原测试 owner，保失败，不改断言消音；通道签核未取得回 wh-review owner/T008 原写主（具体签核人待点名）。恢复后只复验受影响面。

- **风险**：通道签核人未具名/未核定或旧顺序测试冲突导致返工；触发条件是 allowlist/preflight 不一致或现有测试固定文本。
- **影响**：无法证明代码审可读实际结果，或 Phase 无法 Done。
- **缓解**：先取签核、先写测试并留旧断言/用户确认；不改 schema/新门。
- **回滚**：原 writer 只撤本卡受影响 hunk；保留旧输入与失败原件；最小可撤单元是 T001 的 allowlist/合同/scripts 条件改动、T002 的流程/测试改动与 T003 的 `review-ab-replay` 测试，按任务分别撤回；回滚时限为当次审查修复内（估计，执行者回填）；无可复位持久数据，不适用数据补偿；预演结论：未真退，回滚走查按本卡写集与旧测试原件核对（不是已演练）。
- **持久状态恢复五问**：本 Phase 不写/删/迁移持久任务数据，只改仓库文本与合同测试；不适用持久状态恢复五问。
- **补救与交接**：未满足项由原任务 writer 修；承接人 `P2 开发写主`（build-code 派发的执行子代理名）；截止在本 Phase 交付审查前；下一消费者 P3/T009。
- **触发条件**：通道签核缺失或具体签核人未具名、材料预检失败、旧记录读不回、现有测试无法同批更新、终末被改出测试先行门或 A/B 证据缺失/格式不合。
- **预演失败**：
  1. T001 实施者在加 `execution_files` 前发现 sign-off 缺或具体签核人未具名；此时 `MATERIAL_INCOMPLETE` 或 allowlist 仍拒绝，停止通道写入与 scripts 通道修改，保留失败，回 wh-review owner/T008 原写主待点名。
  2. T002 实施者改文档后 `acceptance-plan.test.mjs` 仍期望并行；此时旧断言红，停补测试并写测试变更请求，不删断言。
  3. 审查者读旧记录时发现旧字段解析失败；此时独立验收记 `unavailable`，回 review record owner，不把旧记录改写成新形状。
  4. T003 先写 `review-ab-replay` 测试并在证据未产出时运行；此时证据缺失导致 RED，属目标失败；补齐证据后同一测试转绿；若空 findings 被记作通过，同一断言保持红，不得改为通过。

## 下一消费者拿什么继续？

- **下游**：P3 拿本 Phase 的审查/测试分列合同、旧记录读回与合同测试原件；T009 拿本 Phase 的本地正反样例、材料通道边界与未覆盖项（真实整链、真实并发、P1 status 未交）。T010 不是本 Phase 直接消费者；它在 T008/T009 收口后读 P1/P3/status 的同一完成判法，本 Phase 只把边界合同交 T009。
- **共享失败信号**：T008/T009 共用的红交付失败信号仍由 P1 status/closeout 与 T008/T009 验收原件承载；本 Phase 不改信号本身，T009 从这些既有原件读取，P2 只交边界合同与本地样例。
- **C 下游/缺口**：测试/验收/status/可执行检查的坏运行证据回放归 P1 的 status/closeout/executable 检查与 T009 真实运行；本 Phase 只在 `quality/evidence/build-code/P2/acceptance/AC-RTB-004/C-downstream/` 记缺口、owner 与恢复条件，不生产 C、不写 P2 pass。
- 残余/未闭环：`execution_files`/`test_summary` 通道缺口、通道签核人未具名、A/B 实际回放、C 的 P1 status/closeout 与 T009 真实整链/并发、L369 延后项、T002/T007 上游缺件；owner 与恢复条件见「未决事实」与验收 4。
- 没有可交接的已核实事实时写 `N/A — 理由`；本 Phase 有上述交接件。

## 交付面（Phase 完成前必须齐）

| 项 | 本 Phase 交什么 | 证据/命令 | owner | 谁判 | 怎么判 |
| --- | --- | --- | --- | --- | --- |
| 文档与图同批 | 本 Phase 改到的 `skills/wh-review`、`skills/run-phase`、`workflows/build-code` 文档与步骤投影；不涉及 AGENTS 核心表/GLOSSARY/模块索引/代码图 | 本 Phase 提交路径与 diff | 模块/技能 owner | 同源审查者 | 文档与代码同批；无文档/图缺口即 pass |
| final-report 事实 | 本 Phase 的产品行为、代码质量、物理交付、实际运行启用四类事实随 Phase 更新并与 diff 一致 | `quality/evidence/build-code/final-report.md` | Phase 写主 | 同源审查者（既有 `delivery_surface` 槽） | 只核四类事实与 diff 是否一致、是否写旧值；不替 P1 status 判行为通过 |
| stage 事实在位 | 本 Phase 所属 stage 行与声明步骤 step evidence 已在位 | `facts.jsonl` / step evidence 回执 | 阶段写主 | 同源审查者（既有 `delivery_surface` 槽） | 只核在位；缺则 needs_revision，回写主补；不判业务 |
| 归档范围精确 | 本 Phase 涉及的源路径、分支、worktree、临时目录精确可读 | close plan 前置原件 | 派发者 | 同源审查者 | 范围精确可读 |

以上四项只沿用既有 `delivery_surface` 的文档/事实在位判词，不是行为验收。provider 只交 findings；同源审查者只读判、不改不补；行为与测试通过由测试/验收读面和 P1 status/closeout 判断；审查发现矛盾只交 finding。

## 派发预算

- **各次派发做什么**：写卡阶段由 spec-maker 一次写完本 Phase 与本包规格增量；审查同批派同源独立子代理与异源 third-review 文档面；实施阶段由 build-code 按 Phase 三角色派 dev/review/test 各一次，Phase 内三任务、同一审查周期。
- **T003**：A/B 回放与 `tests/contract/review-ab-replay.test.mjs` 是证据＋合同测试任务，由现有审查角色与验收角色执行，不新增角色/轮次；不生产 C。`p2-stranger-reader` 是陌生人首步回放读者，按回读单列，不计 build-code 三角色。
- **验收判者**：`p2-acceptance-reader` 就是现有独立测试/验收子代理的记法，不新增角色或第四次派发；判词计入该角色的验收回件。
- **哪一段与谁并行**：T001 与 T002 写集不相交，可并行；同 Phase 的审查与测试顺序按本 Phase 改后的流程：独立测试先回报，再代码审（终末 `single_round`）；与 P1/P3 不共享写集，P3 消费本 Phase。
- **超过预算写理由**：本卡不预设超预算；通道签核是外部确认点，不是额外审查轮。需要多派时写原因、代价与批准人。
- **审查轮次**：一个 Phase 一次代码审周期；普通修复不重派；阻塞 finding 按内核 R1 一次定向复验；不因空 findings 追加轮次。
- **回读不属于派发预算**：回读按 `skills/phase-maker/SKILL.md#回读契约` 单列。

## 本 Phase 自带判据小结

- **自己验了什么**：P2 提交 `a80c5a25857019d6837f1b8434ebad78ac9a1de6`（20 路径）；最终 gate `quality/tests/2026-12-15-059-p2-phase-gate-green-final.*` 5 files / 139 tests / exit 0；既有 wh-review 脚本测试 2 files / 145 tests / exit 0（`060`）；独立验收 `quality/evidence/build-code/P2/acceptance/index.json`：AC-RTB-001 `incomplete`（通道签核人 lead 为角色 handle，用户 012 要求真实个人；owner=lead/用户）、AC-RTB-002 `pass`（原判词 incomplete；lead 裁定 R1 定向复验后，同一验收读者 `AC-RTB-002/verdict-R1-reread.md` 判 same-S0 与 provider 实际读取 diff/execution_files 满足，原 `verdict.md` 保留）、AC-RTB-003 `pass`、AC-RTB-004 `pass`（A/B 坏样本各命中具体 finding、健康样本 0、空 findings 不作通过；C 仅下游缺口、owner=P1/T009、counts_as_p2_pass=false）；代码审两轴（Standards/Spec）+ OCR 015（kimi/flash、codex/medium 均 completed/parse_outcome=ok）+ R1 定向复验（同 provider、015→最终 S0 delta，4 findings 无 blocking）汇合；主结果卡 `quality/reviews/2026-12-15-p2-build-code-phase-review.md` 记 `delivery_surface: pass`（第 2 项按终末统一写 N/A）。
- **没验什么 / 未验项**（类别、条件、owner）：AC-RTB-001 签核人身份（用户/角色 owner 认可 lead 或另点个人；owner=lead/用户，未签前 incomplete）；R1 4 条 finding（R1-1/2/3 既有机制/入口缺口，2 major+1 minor，owner=wh-review owner/T008 原写主；R1-4 minor 测试强度，owner=p2-dev 下一授权写窗口）；`skills/run-phase/references/external-ocr.md` 缺 `execution_files` 键/示例（owner=run-phase/wh-review owner）；`consumers` 在 dispatch 必填与 allowlist 的既有不一致（owner=wh-review owner+T008 原写主）；OCR 结构化 coverage 少报（raw 原输出证两路实际读取；owner=p2-dev/OCR coverage parser）；C 的 P1 status/closeout 与 T009 真实整链/并发与消费（owner=P1/T009）；T002/T007 上游、L369 延后；均保留 `incomplete`/`unknown`/`unavailable` + owner。
- **审查与处置**：独立测试、同源 Standards/Spec、OCR 015、R1 定向复验、独立验收四份判词与 `verdict-R1-reread.md` 齐备；findings 处置在 `quality/reviews/2026-12-15-p2-findings-disposition.md` 与 `2026-12-15-p2-r1-findings-disposition.md`；lead 裁定 `quality/evidence/build-code/P2/lead-rulings-2026-12-15.md` 与执行回件 `lead-rulings-execution.md`；不重开整轮、不重发 OCR#3、不重派两轴；无新代码提交（`a80c5a25` 保持）。
- **规范同步**：norm-sync 已执行，delta `quality/evidence/norm-deltas/2026-12-15-001-2026-12-15-p2-norm-sync.json`，20 路径读回 0 mismatch（`quality/evidence/build-code/P2/norm-sync.md`）；本 Phase 改到方法/合同文本（wh-review/run-phase/workflows/build-code），按 write set 内写入并读回。
- **硬限制/已知取舍**：`execution_files` 裸字符串放宽接受为兼容边界（owner=lead/wh-review owner，退出条件=旧占位字符串退役且调用方全部用 `{ref,sha256}`）；P2 步骤证据 8 条为 readback 降级（capture 被 manifest 无 workspace_root 的 cwd 校验拒绝；owner=任务 manifest/阶段写主，真实 argv/exit/原输出仍在 `quality/tests`）；既有 19 条基线失败与 markdownlint 既有错误为 pre-existing，不计 P2；P1/P2 步骤证据路径冲突已解（P1 标准路径原字节还原并 sha 8/8 match；P2 用 `quality/evidence/step-evidence/P2/` 并重新登记，owner=lead，方法层后续迁移）。
- **规则锚**：`quality/evidence/build-code/P2/version-anchors.md`；材料变更影响：本小结只记 P2 收口判据与缺口，不改 spec/AC/写集；当前绑定见 decision-log「规格合并与 Phase 合同（当前唯一绑定）」。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`runtime/review/stage-materials.json`；`skills/wh-review/SKILL.md`；`skills/wh-review/contracts/build-code-phase.md`；`skills/wh-review/contracts/build-code-terminal.md`；`skills/wh-review/contracts/provider-protocol.md`；`skills/wh-review/references/review-points.md`；`skills/wh-review/references/unit-routing.md`；`skills/wh-review/scripts/dispatch-review.mjs`；`skills/wh-review/scripts/simple-review-runner.mjs`；`skills/run-phase/SKILL.md`；`skills/run-phase/references/roles.md`；`skills/run-phase/references/parallel-and-cursor.md`；`workflows/build-code/SKILL.md`；`workflows/build-code/steps.json`；`workflows/build-code/references/same-source-axis.md`；`tests/contract/review-test-boundary.test.mjs`；`tests/contract/review-test-order.test.mjs`；`tests/contract/review-ab-replay.test.mjs`；`tests/contract/terminal-chain.test.mjs`；`tests/contract/acceptance-plan.test.mjs`
- **依赖**：none
- **消费者**：wh-review、run-phase、build-code、P3、T009
- **gate_cmd**：`npx vitest run tests/contract/review-test-boundary.test.mjs tests/contract/review-test-order.test.mjs tests/contract/review-ab-replay.test.mjs tests/contract/terminal-chain.test.mjs tests/contract/acceptance-plan.test.mjs`
- **oracle**：ORACLE-RTB-BOUNDARY；ORACLE-RTB-ORDER；ORACLE-RTB-REPLAY；断言位置=人读协议＋p2-acceptance-reader＋tests/contract/review-ab-replay.test.mjs（T001/T002 新建测试与目标断言在实现批同批写出；T003 的 review-ab-replay 在证据产出前红、产出后绿；未写出时按未填记）
- **evidence_path**：planned: `quality/evidence/build-code/P2/acceptance/index.json`
- **STOP**：通道签核未取得或具体签核人未具名、allowlist/preflight 不一致、旧记录不可读、流程仍写并行或终末被改出测试先行门、A/B 证据缺失/格式不合或空 findings 被当通过时停对应任务；回原 owner；保失败原件；不通过删测试或放宽断言求绿；不借 scripts 修改 provider 终态、记录字段或第二控制面。
- **覆盖 AC**：AC-RTB-001、AC-RTB-002、AC-RTB-003、AC-RTB-004
- **Done**：2026-12-15 交付（带具名缺口）：P2 提交 `a80c5a25857019d6837f1b8434ebad78ac9a1de6`（20 路径）；最终 gate 5 files / 139 tests / exit 0（`059`），既有 wh-review 脚本测试 2 files / 145 tests / exit 0（`060`）；独立验收 `quality/evidence/build-code/P2/acceptance/index.json`：AC-RTB-001 `incomplete`（通道签核人 lead 为角色 handle，用户 012 要求真实个人；owner=lead/用户，恢复=认可或另点个人重出签核）、AC-RTB-002 `pass`（R1 定向复验后同一验收读者 `verdict-R1-reread.md` 判 same-S0 与 provider 读取满足；原 `verdict.md` 保留 incomplete）、AC-RTB-003 `pass`、AC-RTB-004 `pass`（C 仅下游缺口，owner=P1/T009、不计 P2 pass）；主结果卡 `quality/reviews/2026-12-15-p2-build-code-phase-review.md` 记 `delivery_surface: pass`（第 2 项按终末统一写 N/A）；R1 4 条 finding（2 major+2 minor，无 blocking；R1-1/2/3 owner=wh-review owner/T008 原写主，R1-4 owner=p2-dev 下一授权写窗口）与 external-ocr/consumers/OCR coverage 少报/C 下游/T002/T007 上游/L369 等按具名缺口保留；不写成全部通过，不重开整轮，详见下「本 Phase 自带判据小结」。

## 补充材料

推导、原始输出与被否方案只供核对；正文按具名原件路径与节锚点回读。本 Phase 不新增字段、schema 或第二套记录。
