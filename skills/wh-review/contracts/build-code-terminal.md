# Build Code 终末审查合同（review_scope=terminal）

## review_scope=terminal — 终末完整合同

**判断目标**：异源 provider 只找影响交付质量的问题和改进——意图兑现、接线、验收可判、范围、风险与更简做法。文档对不对、字段名、编号、计数、格式与索引齐整由既有脚本与合同测试抓，不写成 finding。

上述当前 Phase 对象仅适用于 review_scope=phase（见 `contracts/build-code-phase.md`）。terminal 对象为任务起点提交至冻结实现 HEAD 的整份交付 diff，完整适用 AC；single_round，按同一代码风险政策执行终末审查，不额外派最后 Phase 审查。以下完整终末要求取代 phase 对象，本文件就是终末主合同，不必读旧 verify 合同。

## 材料边界：声明/判据与结果通道

文档/方案审不读测试结果；本面是终末代码审。终末的 `implementation_assessment`、`open_risks`、`test_context`、`acceptance_evidence` 与 `execution_files` 分别承载实现评估、开放风险、逐 Phase 测试声明与覆盖限制的汇总、AC 判据/验收对象声明/预期证据类型、实际结果通道；`test_context` 与 `acceptance_evidence` 不装退出码、原始输出或 typed result。三字段均在本面 allowlist（`test_context` 必填，`test_evidence`/`acceptance_evidence` 可选）；`test_evidence` 也只装声明/判据。实际结果只经 `execution_files`（可选；单个顶层 `{ref, sha256}`，指向测试/运行 owner 生产的合并实际结果文件；文件须带冻结 S0 身份（`fixed_s0`/`frozen_s0`：`head_commit`、`base_commit`、`files`/`changed_files`、`file_sha256`；删文件记 `deleted_files`），入口组包前与捕获的变更集双向对账并核对基线、HEAD、声明的 diff 摘要与冻结源字节，缺失/不一致按 `MATERIAL_INCOMPLETE` 具名缺口）；省略时审查可以运行，但必须写明「结果未读」，不能据此签行为通过。终末保持 `single_round`，不新增测试先行门，不重新派最后 Phase 审查；代码审只交 findings、不签验收。

## 审查顺序和重点

终末审查核最终实际差异与完整适用 AC；终末面再宽也不改变每 Phase 的对象是本 Phase 的 diff ＋ 本 Phase 承接的 AC。逐 Phase 消费其原件及覆盖限制，旧审查或上游结论不能替本次对象；有结论／无结论加原因分别报告，不因未找到问题追加同 scope 轮次。

固定顺序：代码入口 → 真实消费者 → 接口与状态 → 测试断言 → 实际结果 → 弱 oracle/假绿。
检查跨 Phase 接口、生命周期、并发与取消、资源释放、权限、数据泄漏和真实失败路径。
核对代码是否被实际调用，异常是否可见；重点寻找“测试通过但用户仍会失败”的具体原因。
不要只复述实现，也不要把模拟、绿色命令、缺失质量或旧审查当作当前结果。

读取包内阶段合同（`contracts/build-code-terminal.md`、`contracts/provider-protocol.md`）、当前审查重点和声明的 lens 技能全文。
实现、diff、适用验收标准和必要上下文应完整；缺少判断依据时报告真实限制，不能假定通过。
只访问列出的包内文件，不访问仓库、Git、网络、宿主路径，不写文件或派其他 agent。

## 执行方式与失败

执行者仍按当前具名风险政策选择；选择 OCR 时，须已安装且符合 ADR-021 最低版本 1.12.9，执行同一代码审查面。
OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。同源审查者（review + simplicity-guard 同包）独立执行，与 OCR 可用性无关；architect-code-review 仅作显式诊断与历史结果解读；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。
不能把失败改写为空 findings。

有结论三条件与覆盖三键读 `skills/wh-review/references/materials-and-failure.md` 的「输出和失败边界」一节，终末不另立口径；终末审查回执不能替任一承接 Phase 的结论。

**测试不在本合同**：测试由 run-phase 单独派测试子代理执行，wh-review 不代跑、不重复；终末只读各 Phase 测试声明与覆盖限制，实际结果经 `execution_files` 或原执行件引用读取。

## 输出与处置

按根因合并重复 finding，保留具体消费者、路径、真实行号和源码证据。
严重 finding 必须包含 root_cause、evidence_kind、evidence；无可靠锚点时说明限制，不猜行号。
只返回 provider-protocol 规定的一个 findings JSON，不输出 pass、阶段判决或完成结论。
不可用≠空≠pass。每个实际代码 finding 由原开发者逐来源处置，主会话只收原件与摘要；接受具体风险必须有真实用户回复、
明确影响和后果，不能用标签或空结果代替决定。修复不自动触发同主题的再次审查。

**交付面槽同样写**：`review_scope=terminal` 的结果卡也写 `delivery_surface: pass|needs_revision`，对象为整份交付 diff 与完整适用 AC；四项判据、只判不补与缺项处置只读 `contracts/build-code-phase.md` 的「交付面审查项（四项）与 `delivery_surface` 槽」一节，本处不复述第二份。某 Phase 交付面缺失即记该 Phase 与其写主，回原 Phase／原审查者，不在终末补。

**方案结论一节由主审记录作者写**：四槽形状、写者与位置只读 `skills/wh-review/references/dispatch-and-records.md#plan-conclusion`；provider 只交 findings，不写这一节。
