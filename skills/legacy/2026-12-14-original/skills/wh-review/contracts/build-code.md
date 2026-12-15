# Build Code 代码审查合同

审查当前 Phase 的完整实现差异、适用验收标准全文、直接消费者与相关测试。
本次对象锚定本 Phase 的 diff ＋ 本 Phase 承接的 AC，按完整当前差异与承接判据追包内直接消费者和必要上下文；整个仓库状态、旧审查或上游 Phase 结论不能代替本次对象。一次审查返回有结论／无结论加原因的真实事实，不因未找到问题追加同 scope 轮次。
只根据本次实际提供的代码和材料判断交付问题；旧审查结果只作历史线索。
审查重点按顺序展开：实现与需求一致性 → 真实入口与消费者 → 接口、状态和生命周期 →
测试断言与失败边界 → 实际结果 → 弱 oracle 与假绿 → 交付面四项。不得用只看局部文件的结论代表完整实现。

## 必需正文

读取 contracts/build-code.md、contracts/provider-protocol.md、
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

### 先看四条（十二问在本面的落点）

本面原先没有落点机制，上面六条是检查项而不是问句落点；六条里只有「过度复杂度」一条擦到方案层。本条按本面的九节结构写，不套卡面的六节落点。

1. **第 1 问（意图可实现性）**：可判形态——指到当前 diff 里产生该用户结果的那一行（哪个真实入口、哪个消费者拿到输入）；只写「已实现该 AC」而指不出入口与消费者，按未答记。
2. **第 7 问（最简性）· 第 9 问（过度复杂）**：第 7 问的可判形态是**三个必答槽**——①被否的更简改法是什么（写具体：少改哪个文件、少加哪个机制、能否只改一行）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。第 9 问的可判形态是写出「这段比必要的多做了哪一件」并说明删掉之后哪条测试仍绿。
3. **第 12 问（规范合规）在本面的落点是主落点**：违反哪条产品原则（给 `P-` 编号，引 `principle_text` 里那一条的原句）、违反哪条代码规范（给规范路径与行号，通常是 `specs/code-changes/` 或域规则表的一行）、越了哪条边界（给所有者与该由谁批准）。三件都对不上时写「无规范偏离」并说明按哪几处核过；只写「符合规范」不给核对对象即按未答记。
   **本面没有原则切片**：`principle_text` 只由八个核心单元面生成；阶段面（build-code/phase、build-code/terminal）不带 `principle_source` 也不带切片，第 12 问第①件这一面记 `unavailable`，不凭记忆判、不拿 `principle_check` 当依据。
4. **第 8 问（隐藏假设）**：可判形态——写出「哪条假设不成立这段实现就会错」以及它不成立时哪条测试会红；指不出按未答记。

### 方案层问题域（本面收 run-phase 一个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/SKILL.md`（方案层单轮一节）。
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

交付面判四件事，对象随 `review_scope`：phase 判本 Phase 的完整实现差异，terminal 判整份交付 diff 与完整适用 AC。四项判据与作者侧同源，作者侧正文与门只读 `workflows/build-code/SKILL.md#phase-delivery-done`，本文件只写审查者判什么、写在哪一槽，不复制第二份作者侧正文。

1. **文档与图同批**：本 Phase 改到的 AGENTS 核心模块表、GLOSSARY 术语、`specs/modules/index.md`、代码图与目录登记，出现在本次审查对象的同一批 diff 里；不在同一批即缺项，不认「close 再补」或「另开一次提交」。
2. **final-report 事实**：final-report 里对应本 Phase 的真实进展（产品行为、代码质量、实际物理交付、实际运行启用）已随 Phase 更新，且与本次 diff 的行为一致；缺这一段、写旧值或与 diff 冲突即缺项。
3. **stage 事实在位**：本 Phase 所属 stage 的 stage 行与声明步骤的 step evidence 已在位，本项才到位。缺时本项即缺项，写 `needs_revision`、该 Phase **不 Done**：同时记**上游缺口**，owner=该 stage 写主（make-decision），由写主补；缺口已登记 owner 不等于本项到位，写主补齐前本项不转 `pass`。审查者与 build-code 都不替它补、不代写。此项不设入口门：缺 facts 不判 build-code 停派或拒绝开工，只把缺口登记到本槽并路由回 make-decision。
4. **归档范围精确**：本 Phase 涉及的源路径、归档路径、分支、worktree 与临时目录已在本 Phase 内精确可读，close 可照此直接执行；写成「到 close 再定」或范围含糊即缺项。

**只判不补**：审查者只读判，不写也不代改上述文档、图、final-report、stage facts 与归档范围，不代作者提交或补件；缺项回本 Phase 作者（第 3 项回 make-decision 写主），不回审查者。

**写在哪**：结果卡（该次审查的 verdict）加一栏 `delivery_surface: pass|needs_revision`，**`review_scope=phase` 与 `terminal` 都写**。四项都有当前可读原件时写 `pass`（第 1、2 项还须与本次 diff 同批）；任一项缺、读不到或读不全写 `needs_revision`，并在栏里逐项写缺哪一项、owner 与回谁。结果卡仍是 `skills/wh-review/SKILL.md`「结果卡与修复卡」那同一张人读卡，六项照旧，本槽只是卡上多一行；不新增公共命令、schema 或第二套记录。

**谁写**：主审记录作者写这一槽。provider 只交 findings，不写这一槽——`contracts/provider-protocol.md` 规定 provider 唯一语义输出是一个 findings JSON，不输出 verdict、pass/fail；provider 发现的交付面缺陷照常写成 finding。槽判四项到位没有，不并入 findings，finding 也不顶替本槽；第一段结论与方案结论同样不替本槽。

**缺项即 `needs_revision`**：交付面任一缺项即 `delivery_surface: needs_revision`，该 Phase 不 Done、不得进入下一 Phase、不得留到 stage-close 发现或补，修完再走同一审查复验。终末读到某 Phase 交付面缺失，记该 Phase 与其写主，判该 Phase 审查失效，回原 Phase／原审查者，不在终末补；本项不新增检查器、入口门、动态评分或第二套记录，只用既有同源审查的同一份 verdict。

## 作者怎样调用？

实现就绪的开发者实际执行 `skills/wh-review/SKILL.md#author-review-dispatch` 的代码分支，
声明 run-phase 与真实 phase／terminal scope，沿原代码 adapter 提交当前 diff、
approved_spec、acceptance_criteria、test_evidence、消费者和原执行件。
适用外部 OCR 时读取代码 stage 的真实全 pool；依法低风险走独立子代理时保原分级依据，
不伪造 OCR 或异族，不把材料 unit 身份改成文档请求来绕过本合同。
同源专业镜头与独立测试保各自原件，直接回开发者；主会话不代派。

## 审查执行者与来源

复杂任务每 Phase 仍审一次，按 `docs/standard-workflow.md`「三审查点与结论真实性」的 U-020 授权、五个风险面、范围条件与三维取数，消费 `reviewTierFor` 选择执行者；低风险独立子代理，高风险或影响说不清外部 OCR；终末整卡按同一具名风险事实分流。执行者与来源、三维读数写普通审查记录正文，用 `assertReviewTierRecord` 核对。独立子代理留派发身份与上下文隔离，不写 `ocr` 身份或伪造 `provider_results`；外部 OCR 留 route/provider 原ref与真实终态。OCR 不可用仍保检测输出、原始失败、实际执行者与覆盖限制，不换执行者。小改动与普通任务共用同一套审查规范，细节读各自的 flow：普通读 `workflows/make-decision/flows/normal/SKILL.md`，小改动读 `workflows/make-decision/flows/small/SKILL.md`，规划读 `workflows/make-decision/flows/planning/SKILL.md`。不新增 schema 字段、数字阈值、选择表、动态评分器或第二套审查点。

## 怎样报告

按根因合并重复问题，保留不同消费者或后果所需的具体证据。
每条 finding 给出包内相对路径、真实行号、问题、后果和可执行建议；严重问题还必须给出
root_cause、evidence_kind 和可核对的源码证据。不要猜锚点，也不要以缺少流程记录代替代码问题。
只输出 provider-protocol 规定的一个 findings JSON，不输出 pass、stage 结论或完成许可。
不可用≠空≠pass；空 findings 只表示本轮未提出具体问题，不能证明全部验收或交付完成。

当前代码审查只含 Phase 审查和最终 worktree 审查，不新建 integration 审查步骤。
发现由原开发者逐来源处理，主会话只收摘要与原件；后续修复只复验受影响行为，不为得到空 findings 重复同一审查。

有结论三条件核对：本次审查原件须同时保留至少一路真实 `completed && parse_outcome === "ok"`、该路发现或空 findings 的原始件引用、未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有；无真实丢弃事实不制造占位）。缺一则报告无结论与原因；三条件齐不表示质量通过。

OCR 不可用四件齐：检测输出、原始失败、实际执行者、覆盖限制各有具名原件或保留位置，缺项如实说明。`material_coverage` 的 `read` 仅放有可靠读取证据的材料，`unread` 为明确未送达或未打开，`undetermined` 为未报覆盖或读取不可证；不可证一律进 `undetermined` 不进 `read`。`read_confirmed` 未证保持 `null`／不适用，它是现有 provider 结果上的覆盖事实，不是新增 `material_coverage` 键。字段依据与记录身份按 `skills/wh-review/SKILL.md` 的冻结字段清单读取；不得以 OCR 身份记 wh-review 结果，schema 版本不能代替执行者声明。

## review_scope=terminal — 终末完整合同

上述当前 Phase 对象仅适用于 review_scope=phase。terminal 对象为任务起点提交至冻结实现 HEAD 的整份交付 diff，完整适用 AC；single_round，按同一代码风险政策执行终末审查，不额外派最后 Phase 审查。以下完整终末要求取代 phase 对象，主合同仍为本文件，不必读旧 verify 合同。

# Verify Code 最终代码审查合同

审查最终 worktree 的当前代码差异、真实入口、消费者、相关测试与代码风险。
实现方提供 implementation_assessment、test_context、open_risks 和适用验收标准全文；
这些是判断代码主张的上下文，不要求完整历史证据树，也不把材料审计替代代码审查。

## 审查顺序和重点

终末审查核最终实际差异与完整适用 AC；终末面再宽也不改变每 Phase 的对象是本 Phase 的 diff ＋ 本 Phase 承接的 AC。逐 Phase 消费其原件及覆盖限制，旧审查或上游结论不能替本次对象；有结论／无结论加原因分别报告，不因未找到问题追加同 scope 轮次。

固定顺序：代码入口 → 真实消费者 → 接口与状态 → 测试断言 → 实际结果 → 弱 oracle/假绿。
检查跨 Phase 接口、生命周期、并发与取消、资源释放、权限、数据泄漏和真实失败路径。
核对代码是否被实际调用，异常是否可见；重点寻找“测试通过但用户仍会失败”的具体原因。
不要只复述实现，也不要把模拟、绿色命令、缺失质量或旧审查当作当前结果。

读取包内阶段合同、provider 协议、当前审查重点和声明的 lens 技能全文。
实现、diff、适用验收标准和必要上下文应完整；缺少判断依据时报告真实限制，不能假定通过。
只访问列出的包内文件，不访问仓库、Git、网络、宿主路径，不写文件或派其他 agent。

## 执行方式与失败

执行者仍按当前具名风险政策选择；选择 OCR 时，须已安装且符合 ADR-021 最低版本 1.12.9，执行同一代码审查面。
OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。architect-code-review 是同源补充轴，独立执行，与 OCR 可用性无关；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。
不能把失败改写为空 findings。

有结论三条件核对：终末审查原件须同时保留至少一路真实 `completed && parse_outcome === "ok"`、该路发现或空 findings 的原始件引用、未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有；无真实丢弃事实不制造占位）。缺一则报告无结论与原因；三条件齐不表示质量通过，终末审查回执不能替任一承接 Phase 的结论。


## 输出与处置

按根因合并重复 finding，保留具体消费者、路径、真实行号和源码证据。
严重 finding 必须包含 root_cause、evidence_kind、evidence；无可靠锚点时说明限制，不猜行号。
只返回 provider-protocol 规定的一个 findings JSON，不输出 pass、阶段判决或完成结论。
不可用≠空≠pass。每个实际代码 finding 由原开发者逐来源处置，主会话只收原件与摘要；接受具体风险必须有真实用户回复、
明确影响和后果，不能用标签或空结果代替决定。修复不自动触发同主题的再次审查。

**交付面槽同样写**：`review_scope=terminal` 的结果卡也写 `delivery_surface: pass|needs_revision`，对象为整份交付 diff 与完整适用 AC；四项判据、只判不补与缺项处置只读本文件「交付面审查项（四项）与 `delivery_surface` 槽」一节，本处不复述第二份。某 Phase 交付面缺失即记该 Phase 与其写主，回原 Phase／原审查者，不在终末补。

**方案结论一节由主审记录作者写**：审查记录 `.md` 里紧跟既有首段结论之后要有 `## 方案结论` 一节，四槽固定（意图能否实现｜更简做法与代价｜隐藏假设｜规范偏离）。四槽正文与「谁写、写在哪、与 findings 互不替代」三句只读 `skills/wh-review/SKILL.md` 的「方案结论：四槽、谁写、写在哪」一节，本文件不复述第二份。provider 只交 findings，不写这一节。
