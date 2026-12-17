# Build Code 代码 Phase 审查合同

审查当前 Phase 的完整实现差异、适用验收标准全文、直接消费者与相关测试。

**判断目标**：异源 provider 只找影响交付质量的问题和改进——意图兑现、接线、验收可判、范围、风险与更简做法。文档对不对、字段名、编号、计数、格式与索引齐整由既有脚本与合同测试抓，不写成 finding。

本次对象锚定本 Phase 的 diff ＋ 本 Phase 承接的 AC，按完整当前差异与承接判据追包内直接消费者和必要上下文；整个仓库状态、旧审查或上游 Phase 结论不能代替本次对象。一次审查返回有结论／无结论加原因的真实事实，不因未找到问题追加同 scope 轮次。
只根据本次实际提供的代码和材料判断交付问题；旧审查结果只作历史线索。
审查重点按顺序展开：实现与需求一致性 → 真实入口与消费者 → 接口、状态和生命周期 →
测试断言与失败边界 → 实际结果 → 弱 oracle 与假绿 → 交付面四项。不得用只看局部文件的结论代表完整实现。

## 材料边界：声明/判据与结果通道

文档/方案审不读测试结果：测试结果键与 `execution_files` 不在文档面 allowlist，由现有材料预检返回 `MATERIAL_FORBIDDEN`。本面是 build-code 代码审：`test_evidence`、`test_context`、`acceptance_evidence` 三字段只装声明/判据（测试面、命令、输入、oracle、AC 映射、声明的覆盖限制、验收判据与预期证据类型），不装退出码、原始输出、pass/fail 或覆盖率结果；三字段均在本面 allowlist（`test_evidence` 必填，`test_context`/`acceptance_evidence` 可选），`consumers` 作为直接消费者声明同样可传。
实际结果只经 `execution_files`：值是单个顶层 `{ref, sha256}`，指向测试/运行 owner 生产的合并实际结果文件（真实命令回执/原始输出/验收结果）；文件须带冻结 S0 身份（`fixed_s0`/`frozen_s0`：`head_commit`、`base_commit`、`files`/`changed_files`、`file_sha256`；删文件记 `deleted_files`），入口组包前与捕获的变更集双向对账并核对基线、HEAD、声明的 diff 摘要与冻结源字节，不一致、漏列或缺失按 `MATERIAL_INCOMPLETE` 具名缺口；不得用数组或嵌套 ref，解析后的实际 bytes 进入 provider packet。代码审在测试回件交回后开始，读同一实现冻结点（S0）的 diff、三字段声明与 `execution_files` 实际结果作判断上下文，只交 findings、不签验收，不写行为/验收通过或运行/并发结论；行为通过只由测试、验收、status/closeout 与可执行读面产生，记录字段与 `providerCoverage` 不因该通道扩展。

## 必需正文

读取 contracts/build-code-phase.md、contracts/provider-protocol.md、
review-instructions.md 中的当前审查重点，以及包内声明的 lens 技能全文。
读取完整当前 Phase diff 和适用验收标准；根据具体问题追到包内消费者、测试和相关上下文。
材料不足时说明未覆盖范围；不得到包外读取仓库、Git、网络或宿主文件，也不得自行派其他 agent。

## 找什么

- 需求是否在真实入口生效，生产者、消费者和接口两端是否一致。
- 并发、取消、资源释放、权限、秘密保护、外部副作用和错误传播是否完整。
- 当前改动是否引入无消费者的机制、重复控制、过度复杂度或隐藏兼容路径。
- 测试是否走到真实分支和失败路径；模拟是否绕过待验证行为。
- 命令成功是否被错误地当成用户结果成功，未执行或不可用是否被误报为通过。

**交付面**是本面的第六个审查项：判交付物有没有在生产它的 Phase 里完成，四项与 `delivery_surface` 槽见下节「交付面审查项」；它不新增入口门、检查器或独立步骤。

<a id="face-first-four"></a>

### 先看四条（十二问在本面的落点）

本面原先没有落点机制，上面六条是检查项而不是问句落点；六条里只有「过度复杂度」一条擦到方案层。本条按本面的九节结构写，不套卡面的六节落点。

1. **第 1 问（意图可实现性）**：可判形态——指到当前 diff 里产生该用户结果的那一行（哪个真实入口、哪个消费者拿到输入）；只写「已实现该 AC」而指不出入口与消费者，按未答记。
2. **第 7 问（最简性）· 第 9 问（过度复杂）**：第 7 问的可判形态是**三个必答槽**——①被否的更简改法是什么（写具体：少改哪个文件、少加哪个机制、能否只改一行）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。第 9 问的可判形态是写出「这段比必要的多做了哪一件」并说明删掉之后哪条测试仍绿。
3. **第 12 问（规范合规）在本面的落点是主落点**：违反哪条产品原则（给 `P-` 编号，引 `principle_text` 里那一条的原句）、违反哪条代码规范（给规范路径与行号，通常是 `specs/code-changes/` 或域规则表的一行）、越了哪条边界（给所有者与该由谁批准）。三件都对不上时写「无规范偏离」并说明按哪几处核过；只写「符合规范」不给核对对象即按未答记。
   **本面没有原则切片**：`principle_text` 只由八个核心单元面生成；阶段面（build-code/phase、build-code/terminal）不带 `principle_source` 也不带切片，第 12 问第①件这一面记 `unavailable`，不凭记忆判、不拿 `principle_check` 当依据。
4. **第 8 问（隐藏假设）**：可判形态——写出「哪条假设不成立这段实现就会错」以及它不成立时哪条测试会红；指不出按未答记。

### 方案层问题域（本面收 run-phase 一个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/references/dispatch-and-records.md`（方案层单轮一节）。
**具体问句不在本合同写死**；本合同只保证每域有落点与可判形态。

| 单元 | 适用问题域 | 可判形态（答案必须长什么样） | 问句填空位 |
| --- | --- | --- | --- |
| run-phase 实现 diff | B 最简性、C 规范合规、E 冗余与重复 | B：给更少改动的做法与被否代价；C：给规范路径与行号或 `P-` 编号；E：给既有可复用的件（路径），说明为什么又造了一份 | `〔lead 在这里填具体问句〕` |

**填空位怎么用**：位里不写问句时本面按上表「可判形态」那一列问；填了之后以填的为准，
可判形态仍是判据。填空位补问句不算改合同，不触发重新审批；换问题域才算改合同。

### 原则材料三槽（run-phase 单元必填；阶段面不带）

`principle_source`（必填）：`specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`，只装位置不装正文，派发者填这一个。
`principle_text`（必填、入口生成）：入口按 `principle_source` 三段解析（README 定位 `P-00X` 行 → 取组文件名与子锚 → 组文件按子锚切出该条）切出的**那一条**正文；只送命中的那一条，不送十五条、不送整份组文件；派发者填它按 `MATERIAL_FORBIDDEN` 拒。正本仍是 `specs/Principles/`，切片只读、不回写。
`principle_check`（必填）：作者按指针核对后的结论，三段齐（命中哪条编号 → 为什么撞上 → 怎么改或为什么不该改）。
**锚在 README 里不存在（`PRINCIPLE_ANCHOR_NOT_FOUND`）、组文件子锚处切不出正文（`PRINCIPLE_BODY_NOT_FOUND`）、sha256 对不上（`PRINCIPLE_SOURCE_DIGEST_MISMATCH`），入口在派发前直接拒**；只有切片缺失时才记 `unavailable`，不许拿 `principle_check` 当依据。
**阶段面（build-code/phase、build-code/terminal）不带这两槽也不带切片**，第 12 问第①件那一面记 `unavailable`。
只放开这一条切片；README 与五份组文件都不随包送达。`spec`／`research`／`design` 三样继续禁，出现仍按 `MATERIAL_FORBIDDEN` 拒绝。

## 交付面审查项（四项）与 `delivery_surface` 槽

交付面判四件事，对象随 `review_scope`：phase 判本 Phase 的完整实现差异（最后真实消费者 Phase 另核集成首验与 `AC-BOUND-001/002` 最终字节首验），terminal 判整份交付 diff 与完整适用 AC（仅供只读历史复杂任务）。四项判据与作者侧同源，作者侧正文与门只读 `workflows/build-code/SKILL.md#phase-delivery-done`，本文件只写审查者判什么、写在哪一槽，不复制第二份作者侧正文。

1. **文档与图同批**：本 Phase 改到的 AGENTS 核心模块表、GLOSSARY 术语、`specs/modules/index.md`、代码图与目录登记，出现在本次审查对象的同一批 diff 里；不在同一批即缺项，不认「close 再补」或「另开一次提交」。
2. **final-report 一致性（不循环等报告）**：只判审查时已存在的原件。若 `final-report` 已生成，其中对应本 Phase／本 scope 的真实进展（产品行为、代码质量、实际物理交付、实际运行启用）不得与本次冻结 diff 冲突，写旧值或与 diff 冲突即缺项；`final-report` 由 `workflows/build-code/references/terminal-detail.md` 在终末第 8 段产出，Phase 审查与终末第 4 段审查时尚未生成时不算缺项，不要求提前补写。当前实际交付证据（冻结 S0、完整 diff、`execution_files` 真实测试/AC 回件）缺失或伪造仍按材料缺口拒绝，不因此豁免。
3. **上游 stage 事实在位（不要求未写的 build-code 行）**：只核上游 `make-decision` 的 stage 行与声明步骤的 step evidence 是否已在位；缺失时本项记 `needs_revision`，同时记**上游缺口**，owner=该 stage 写主（make-decision），由写主补，审查者与 build-code 都不替它补、不代写。本项不要求、也不等待收口时才写入的 `build-code` stage 行，不设开工门：缺上游 facts 不判 build-code 停派或拒绝开工，只把缺口登记到本槽并路由回 make-decision。
4. **归档范围精确**：本 Phase 涉及的源路径、归档路径、分支、worktree 与临时目录已在本 Phase 内精确可读，close 可照此直接执行；写成「到 close 再定」或范围含糊即缺项。

**只判不补**：审查者只读判，不写也不代改上述文档、图、final-report、stage facts 与归档范围，不代作者提交或补件；缺项回本 Phase 作者（第 3 项回 make-decision 写主），不回审查者。

**写在哪**：结果卡（该次审查的 verdict）加一栏 `delivery_surface: pass|needs_revision`，**`review_scope=phase` 与 `terminal` 都写**。四项都有当前可读原件时写 `pass`（第 1 项须与本次 diff 同批；第 2 项仅在 final-report 已生成时核与 diff 不冲突，未生成时不算缺项）；任一项缺、读不到或读不全写 `needs_revision`，并在栏里逐项写缺哪一项、owner 与回谁。结果卡仍是 `skills/wh-review/references/dispatch-and-records.md`「结果卡与修复卡」那同一张人读卡，六项照旧，本槽只是卡上多一行；不新增公共命令、schema 或第二套记录。

**谁写**：主审记录作者写这一槽。provider 只交 findings，不写这一槽——`contracts/provider-protocol.md` 规定 provider 唯一语义输出是一个 findings JSON，不输出 verdict、pass/fail；provider 发现的交付面缺陷照常写成 finding。槽判四项到位没有，不并入 findings，finding 也不顶替本槽；第一段结论与方案结论同样不替本槽。

**缺项即 `needs_revision`**：交付面任一缺项即 `delivery_surface: needs_revision`，该 Phase 不 Done、不得进入下一 Phase、不得留到 stage-close 发现或补，修完再走同一审查复验。终末读到某 Phase 交付面缺失，记该 Phase 与其写主，判该 Phase 审查失效，回原 Phase／原审查者，不在终末补；本项不新增检查器、入口门、动态评分或第二套记录，只用既有同源审查的同一份 verdict。

## 作者怎样调用？

实现就绪的开发者实际执行 `skills/wh-review/references/dispatch-and-records.md#author-review-dispatch` 的代码分支，
声明 run-phase 与真实 phase scope，沿原代码 adapter 提交当前 diff、
approved_spec、acceptance_criteria、三字段声明/判据、`execution_files` 实际结果通道（单个顶层 `{ref, sha256}`）、消费者和原执行件。
适用外部 OCR 时读取代码 stage 的真实全 pool；依法低风险走独立子代理时保原分级依据，
不伪造 OCR 或异族，不把材料 unit 身份改成文档请求来绕过本合同。
同源专业镜头保各自原件，直接回开发者；主会话不代派。
测试不在本合同：由 run-phase 单独派测试子代理执行，wh-review 不代跑、不重复；代码审在测试回件交回后开始，只读三字段声明/判据与 `execution_files` 实际结果（或原执行件引用），只交 findings、不签验收。

## 审查执行者与来源

各 Phase（含最后真实消费者 Phase）仍审一次，按 `docs/standard-workflow.md`「三审查点与结论真实性」的 U-020 授权、五个风险面、范围条件与三维取数，消费 `reviewTierFor` 选择执行者；低风险独立子代理，高风险或影响说不清外部 OCR；历史复杂路线的终末整卡曾按同一具名风险事实分流，现仅只读兼容。普通与小改动取消整树终末审与 build-code 对外 stage-handoff，跨包需求绑定最后真实消费者 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验；严重发现（`accepted_risk`）须绑定该 finding 的真实用户决定，`needs_human` 不得关闭。执行者与来源、三维读数写普通审查记录正文，用 `assertReviewTierRecord` 核对。独立子代理留派发身份与上下文隔离，不写 `ocr` 身份或伪造 `provider_results`；外部 OCR 留 route/provider 原ref与真实终态。OCR 不可用仍保检测输出、原始失败、实际执行者与覆盖限制，不换执行者。小改动与普通任务共用同一套审查规范，细节读各自的 flow：普通读 `workflows/make-decision/flows/normal/SKILL.md`，小改动读 `workflows/make-decision/flows/small/SKILL.md`，规划读 `workflows/make-decision/flows/planning/SKILL.md`。不新增 schema 字段、数字阈值、选择表、动态评分器或第二套审查点。

## 怎样报告

按根因合并重复问题，保留不同消费者或后果所需的具体证据。
每条 finding 给出包内相对路径、真实行号、问题、后果和可执行建议；严重问题还必须给出
root_cause、evidence_kind 和可核对的源码证据。不要猜锚点，也不要以缺少流程记录代替代码问题。
只输出 provider-protocol 规定的一个 findings JSON，不输出 pass、stage 结论或完成许可。
不可用≠空≠pass；空 findings 只表示本轮未提出具体问题，不能证明全部验收或交付完成。

当前代码审查只含 Phase 审查（跨包集成首验与最终字节首验由最后真实消费者 Phase 在同一 Phase 审内完成），不新建 integration 审查步骤；最终 worktree 审查仅供只读历史复杂任务。
发现由原开发者逐来源处理，主会话只收摘要与原件；后续修复只复验受影响行为，不为得到空 findings 重复同一审查。

有结论三条件核对：本次审查原件须同时保留至少一路真实 `completed && parse_outcome === "ok"`、该路发现或空 findings 的原始件引用、未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有；无真实丢弃事实不制造占位）。缺一则报告无结论与原因；三条件齐不表示质量通过。

OCR 不可用四件齐：检测输出、原始失败、实际执行者、覆盖限制各有具名原件或保留位置，缺项如实说明。`material_coverage` 的 `read` 仅放有可靠读取证据的材料，`unread` 为明确未送达或未打开，`undetermined` 为未报覆盖或读取不可证；不可证一律进 `undetermined` 不进 `read`。`read_confirmed` 未证保持 `null`／不适用，它是现有 provider 结果上的覆盖事实，不是新增 `material_coverage` 键。字段依据与记录身份按 `skills/wh-review/references/materials-and-failure.md` 的冻结字段清单读取；不得以 OCR 身份记 wh-review 结果，schema 版本不能代替执行者声明。

## 输出与处置

按根因合并重复 finding，保留具体消费者、路径、真实行号和源码证据。
严重 finding 必须包含 root_cause、evidence_kind、evidence；无可靠锚点时说明限制，不猜行号。
只返回 provider-protocol 规定的一个 findings JSON，不输出 pass、阶段判决或完成结论。
不可用≠空≠pass。每个实际代码 finding 由原开发者逐来源处置，主会话只收原件与摘要；接受具体风险必须有真实用户回复、明确影响和后果，不能用标签或空结果代替决定。修复不自动触发同主题的再次审查。

**交付面槽**：`review_scope=phase` 的结果卡写 `delivery_surface: pass|needs_revision`；四项判据、只判不补与缺项处置只读本文件「交付面审查项（四项）与 `delivery_surface` 槽」一节。任一缺项即 `needs_revision`，该 Phase 不 Done、不进下一 Phase。

**方案结论一节由主审记录作者写**：四槽形状、写者与位置只读 `skills/wh-review/references/dispatch-and-records.md#plan-conclusion`；provider 只交 findings，不写这一节。
