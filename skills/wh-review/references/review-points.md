# 每个审查点取什么件、走哪条异源、缺一算什么

本件是入口 `skills/wh-review/SKILL.md`「审查点矩阵」与「合同选择表」的展开：六个审查点各自四件——上下文准备、合同准备、派发、完成判据。入口只留矩阵与合同表，本件给每个审查点的取件与算完口径；两者不一致时以入口矩阵与合同表为准。

先按产物分族：文档面（方向、细节、spec-maker、task-maker）的异源只走 third-review；代码面（run-phase、终末）的异源只走 OCR。两族不可互换：用 OCR 做的文档审不算异源文档审，用 third-review 做的代码审不算异源代码审，都按「该路未成立」记。

| 审查点 | 适用路线 | 合同文件 | 镜头（`stage-skill-plan.json`） | 异源执行者 |
| --- | --- | --- | --- | --- |
| 方向审 | 小改动／普通／规划 | `contracts/make-decision-direction.md` | intake-decision-review、plan-ceo-review、review | third-review |
| 细节审 | 小改动／普通／规划 | `contracts/make-decision-detail.md` | simplicity-guard、plan-ceo-review、review、plan-eng-review（UI 加 plan-design-review） | third-review |
| spec-maker 规格审 | 小改动／普通 | `contracts/phase.md`（spec-maker 单元分支） | 同细节轨四个 | third-review |
| task-maker 任务审 | 规划 | `contracts/task.md`（task-maker 单元分支） | review、simplicity-guard | third-review |
| run-phase 代码审（每 Phase） | 小改动／普通 | `contracts/build-code-phase.md` | simplicity-guard、review | OCR |
| 终末审 | 小改动／普通 | `contracts/build-code-terminal.md` | review | OCR |

每点四件：上下文准备、合同准备、派发、完成判据。缺一按该点「缺一」句处置，不拿另一点补。

## 方向审（文档面，三条路线）

- **上下文准备**：材料＝被审大纲本身（包划分、包间依赖与顺序、每包范围边界、验收草案或缺口、风险与失败后果、未解项、较小可逆选项）、`raw_requirement` 原需原文、`research_context`（每条带来源路径或 ID，标已知／未知／冲突，不含 proposed_solution）、`objective_facts`、`current_selection`、`alternatives`＋`selection_rationale`、`key_assumptions`，大纲另给可回读 ref＋sha256；规划方向审另带 `request.subject.planning_binding` 的四项摘要。必读＝`contracts/make-decision-direction.md`、`contracts/provider-protocol.md`、三个镜头全文。禁读＝`spec`／`research`／`design` 三样（`MATERIAL_FORBIDDEN`）与揭示前的 OI 答案、方案结论、确认回复、decision-log、detail 结果、spec、plan、代码、测试；作者自评、前序发现、整段父会话不进包。
- **合同准备**：direction 段定必需键、四问与四镜头三态；镜头＝intake-decision-review、plan-ceo-review、review，只作同一 packet 的只读 lens，不另起一轮；`planning_binding` 不符即具名拒绝，不派 provider。
- **派发**：同源＝子代理独立读同一包，逐包答四问＋四镜头三态＋第⑤问（效果谁看），回件直接回作者；异源＝third-review 通用异源 CLI，调用方备 prompt、材料、合同与 `manifest.json`，用 `--attachments-root`＋`--attachment-delivery=file_only` 提交，provider 取该审查点合同的 `wh_review.stages.<合同名>.initial` 并在同一 group 内并发，`host_provider` 由调用方声明并被自动排除。宿主能起几个子代理不是 provider 清单；判 provider 不可用只看返回的逐路终态。
- **完成判据**：必需键齐（缺＝`MATERIAL_INCOMPLETE`，不建包不派）、reconstruct→reveal→challenge 三段各有真实终态原件、同源回件含四问与四镜头三态、异源至少一路可解析 findings（空 findings 合法）、第一段结论与 `## 方案结论` 由记录作者写。缺一：记 `incomplete`／`unavailable`＋缺哪件＋owner＋恢复条件，不声明已审或覆盖全部。

## 细节审（文档面，三条路线）

- **上下文准备**：材料＝完整当前 decision-log（`approved_direction`，含 grill 判断与真实回答）、本次待审规格或验收草案（可选）、`requirement_index`（可选）、`per_package_projection`（可选，与 `context_map.proposal_projection` 同投影，两处都给须一致）；规划细节审读完整任务卡包，并逐卡核「谁／何时／失败信号」与拆包五问。必读＝`contracts/make-decision-detail.md`、`contracts/provider-protocol.md`、四个镜头全文；规划细节审另读 `skills/task-breakdown/SKILL.md#breakdown-method`。禁读＝方向面的 reconstruct 材料与 questions-only 回件（不复用方向答案冒充细节审）、作者自评与前序发现、整段父会话。
- **合同准备**：detail 段定五问、可选键缺条目处理与「lens 同 packet」规则；镜头＝simplicity-guard、plan-ceo-review、review、plan-eng-review（UI 加 plan-design-review）。
- **派发**：同源＋third-review，附件与并发口径同方向审；`direction` 按每 role 一次配对，`detail` 按每 provider 每轮一次，不重复配对。
- **完成判据**：五问逐包结论、可选键缺条目＝覆盖限制＋点名 finding（不判「未交审」）、`decision_log` 与 `approved_direction` 不一致时明确诊断而不是换摘要、同源与异源各自原件、第一段结论＋方案结论。缺一：缺必填键 → `MATERIAL_INCOMPLETE` 不派；缺任一路 → `incomplete` 并写缺哪路，不声明覆盖。

## spec-maker 规格审（文档面，小改动／普通）

- **上下文准备**：材料＝`unit_material={spec_increment, convergence_card, intent_translation, route}`（字段名逐字），顶层另给 `intent_translation`、`source_refs`、`context_packet`、`principle_source`、`principle_check`，`review_instructions` 由入口生成；规格增量取主会话交来的本包需求、验收与附录 A 原文，十一格卡逐格附 FR/AC 映射。必读＝`contracts/phase.md` 的 spec-maker 单元分支、`contracts/provider-protocol.md`、detail 轨四个镜头全文。禁读＝顶层 `spec`、`phase_authorities`、`phase_index`、`decision_log`（forbidden）、Phase 全文（本步之后才写）、实现代码与运行结果；不把旧 `{spec, phase_authorities, phase_index}` 形状与新四键混用。
- **合同准备**：`contracts/phase.md` 的 spec-maker 单元分支定审什么、材料形状、五条判法与映射表硬判据；镜头取 detail 轨（UI 加 plan-design-review），不因是单元审另立镜头集。
- **派发**：同源＋third-review；身份为 `materials.unit=spec-maker`、`surface=unit/spec-maker`、`stage=make-decision`、`review_track=detail`，审查在规格定稿后、Phase 前一次审整包增量。
- **完成判据**：规格增量与十一格卡逐格映射（少一行、某格无 FR/AC、只写格名各记一条 finding）、五条判法逐条有落点、同源与异源原件、第一段结论＋方案结论。缺一：缺键或形状混用 → `MATERIAL_INCOMPLETE` 不派；缺任一路 → `incomplete`＋owner＋恢复条件，不记已审。

## task-maker 任务审（文档面，规划）

- **上下文准备**：材料＝完整任务节＋地图对应行＋真实答复原文与位置；身份为 `unit=task-maker`、`surface=unit/task-maker`、`stage=build-prd`、`review_kind=build_prd`。必读＝`contracts/task.md` 的 task-maker 单元分支、`contracts/provider-protocol.md`、review 与 simplicity-guard 镜头全文。禁读＝整份 PRD 代本节审、其它任务节全文、实现代码与运行结果、作者自评；不另启 build-prd。
- **合同准备**：`contracts/task.md` 的 task-maker 单元分支；镜头＝review、simplicity-guard（`stage-skill-plan.json` 的 `non_stage.build_prd`），不搬整稿 PRD 判据来替任务节判。
- **派发**：同源＋third-review；每包作者在任务节收敛后自派，回件直接回本节作者。
- **完成判据**：本节独立交付的用户结果可判、前置供件与缺件后果写清、验收有对照物与独立复算者、「为什么做」引原话、同源与异源原件、第一段结论＋方案结论。缺一：缺材料 → `incomplete` 不记通过；缺任一路 → 不记覆盖，不拿整份 PRD 审顶替。

## run-phase 代码审（代码面，小改动／普通，每 Phase）

- **上下文准备**：材料＝完整当前 Phase diff（含未提交与未跟踪交付物，基线用 `git diff --name-only`／`--numstat`）、完整适用 AC、真实入口与直接消费者、相关测试声明、`approved_spec`、`acceptance_criteria`、`test_evidence`、`test_context`、`acceptance_evidence`（只装声明/判据，三字段均在本面允许）、`consumers`（直接消费者声明）、`execution_files`（单个顶层 `{ref, sha256}` 实际结果通道）、原执行件、`review-instructions.md` 与镜头全文，以及 `reviewTierFor` 的原输入、实算分级、断言与执行者来源。必读＝`contracts/build-code-phase.md`、`contracts/provider-protocol.md`、simplicity-guard 与 review 两个镜头全文、同源两栏各自的 `skills/review/SKILL.md` 镜头。禁读＝整个仓库状态、旧审查或上游 Phase 结论（不替本次对象）、包外仓库／Git／网络／宿主路径、作者自评；审查只读，不改代码、测试或材料，不把 `unit` 身份改成文档请求绕过本合同。三字段只装声明/判据；实际结果只经 `execution_files`；代码审只交 findings、不签验收；文档/方案审不读测试结果。
- **合同准备**：`contracts/build-code-phase.md`（审查重点、交付面四项与 `delivery_surface` 槽、有结论三条件）；镜头＝simplicity-guard、review；同源两栏是 Standards 与 Spec，不合并排名。
- **派发**：测试回件交回后，同源与异源两路同批。同源＝两个独立上下文，Standards 与 Spec 各一栏、互不继承结论，不写 `ocr` 身份；异源＝OCR 唯一代码记录入口 `node tools/cli/stage-runtime.mjs review --action=record`，真实 `--stage=build-code`、`review_scope=phase`、实际 `--phase`，经 OCR adapter 读取该 stage 全部启用 initial 全源并行，不取首项、不按同 adapter 合并。测试不在本审查点：由 run-phase 单独派测试子代理，wh-review 不代跑、不重复。同批已有同任务、stage、scope、phase 与完整同版对象的 OCR 组时共用原结果，不重派。
- **完成判据**：两栏原件各自回件、OCR 组逐 provider 真实终态与覆盖三键、有结论三条件（至少一路 `completed && parse_outcome=ok`、可回读原件、`undetermined` 与真实 `discarded_facts`）、`delivery_surface: pass|needs_revision` 四项、`## 方案结论` 四槽。缺一：缺栏或缺 OCR 组 → 不记覆盖；`delivery_surface` 缺项 → `needs_revision`、该 Phase 不 Done、不进下一 Phase；OCR 不可用四件齐（检测输出、原始失败、实际执行者、覆盖限制）记 `unavailable`，不换执行者；单测通过不当真实入口通过。

## 终末审（代码面，小改动／普通）

- **上下文准备**：材料＝任务起点至冻结实现 HEAD 的整份交付 diff、完整适用 AC、`implementation_assessment`、`test_evidence`、`test_context`、`acceptance_evidence`（只装声明/判据，三字段均在本面允许）、`execution_files`（可选；单个顶层 `{ref, sha256}` 实际结果通道）、`open_risks`、逐 Phase 原件与覆盖限制。必读＝`contracts/build-code.md` 的 terminal 段、`contracts/provider-protocol.md`、review 镜头全文。禁读＝不再重派最后 Phase 审、旧审查或上游结论不替本次、不在终末补某 Phase 的交付面、不新建 integration 审查步骤。代码审只交 findings、不签验收。
- **合同准备**：terminal 段取代 phase 对象；镜头＝review（`stage-skill-plan.json` 的 `build-code/terminal`）；`single_round`，按同一代码风险政策执行。
- **派发**：两路同批。同源＝同 run-phase 的两栏；异源＝OCR 同一入口，`--stage=build-code`、`review_scope=terminal`，整卡按同一具名风险事实分流，OCR 须已安装且不低于 1.12.9。测试不在本审查点：由 run-phase 单独派测试子代理，wh-review 不代跑、不重复。
- **完成判据**：整份 diff 与完整 AC、逐 Phase 原件已消费、`delivery_surface` 槽对象为整份交付、有结论三条件、`## 方案结论`、某 Phase 交付面缺失时记该 Phase 与写主并回原 Phase／原审查者。缺一：终末回执不替任一 Phase 结论；缺路或不可用按原规则保源并记 `unavailable`，不记覆盖全部。
