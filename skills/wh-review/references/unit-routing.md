# 单元身份、材料边界与辅助方法接入

本件是入口 `skills/wh-review/SKILL.md`「细节去哪读」的按需加载件：每种真实产物用哪个单元与合同、归属边界、辅助方法与未来 producer 的接入。入口只留审查点矩阵与合同选择表，本件给真实身份与材料边界。

<a id="unit-artifact-routing"></a>

## 每种真实产物用哪个单元和合同？

本表只定义调用和材料归属；专业判断沿原合同，不复制十二问。实际注册取 `runtime/review/stage-materials.json` 的 units；未知或跨 stage 身份拒绝，不能把名字改成 phase-maker、card 或 section 绕过。所有文档单元都提供 unit_material、intent_translation、source_refs、context_packet，review_instructions 由原组包器生成；card/section 旧别名只在其原作者的真实 stage 兼容。

| 真实作者／完整对象 | materials.unit；结果 surface | stage 路由 | 复用合同与材料边界 |
| --- | --- | --- | --- |
| decision-maker：决策包卡 | decision-maker；unit/decision-maker | make-decision，review_track=detail | contracts/unit-card.md；完整包卡与其原需、意图、上下文 |
| phase-maker：本张 Phase 卡 | phase-maker；unit/phase-maker | build-plan | contracts/unit-card.md；完整本卡、必要索引行及卡内来源；首卡回读另件 |
| task-maker：本任务节 | task-maker；unit/task-maker | build-prd，review_kind=build_prd | contracts/task.md 的 task-maker 单元分支；完整本节及地图对应行、真实答复，不冒整 PRD 审；`contracts/unit-section.md` 只作历史兼容 |
| spec-specify：完整产品规格 | spec-specify；unit/spec-specify | build-plan | contracts/phase.md 的规格单元分支；unit_material 是完整 spec 字符串，含唯一 Appendix A |
| spec-plan：全局设计与 Phase/index 整体 | spec-plan；unit/spec-plan | build-plan | 同合同的整体计划单元分支；unit_material 为 {spec, phase_authorities, phase_index}，spec 为完整当前正文，Phase map 每个路径给全文，index 为纯指针正文 |
| spec-prd：完整 PRD | spec-prd；unit/spec-prd | build-prd，review_kind=build_prd | contracts/task.md 的作者单元分支；unit_material 为完整 PRD，含地图、卡节及覆盖表 |
| spec-maker：普通包规格增量、十一格卡与意图翻译 | spec-maker；unit/spec-maker | make-decision，review_track=detail | contracts/phase.md 的 spec-maker 单元分支；材料按本包取（本包增量、本次 Phase 全文、index 本包行）；`contracts/spec-maker.md` 只作历史兼容 |
| run-phase：当前实现 diff 与承接 AC | run-phase；代码原 surface/phase 元组 | build-code，review_scope=phase；最后 Phase 合并终末时为 terminal | contracts/build-code-phase.md／contracts/build-code-terminal.md；approved_spec、acceptance_criteria、test_evidence/test_context/acceptance_evidence（只装声明/判据）、`consumers`（直接消费者声明）、`execution_files`（单个顶层 `{ref, sha256}` 实际结果通道）、真实 diff/原执行件 |

**归属边界（一行）**：`unit=spec-maker` 的主合同是 `contracts/phase.md` 的 spec-maker 单元分支，材料按本包取；旧四键规格增量包与 `contracts/spec-maker.md` 只作历史兼容，不换 surface、不把身份与 stage 互换；规格／计划写法是它的内部 helper，不拆第二个审查周期。
run-phase 材料边界：三字段只装声明/判据；实际结果只经 `execution_files`；文档/方案审不读测试结果；代码审只交 findings、不签验收。
同一作者只辅助所属单元写作时，把产物直接交该单元作者，随同一对象的周期消费；独立承担表中的整体交付时，才以自己的真实 unit 调用。spec-plan 的整体审查只核全局设计与跨卡连接，不补签各 phase-maker 的单卡审；spec-prd 的整体审查只核整稿关系，不补签 task-maker 的任务节审。各 unit 原件不覆盖阶段 row，不套整阶段 red/blue pair，也不宣称整个 stage 已审。

## 辅助方法和计划新增作者在哪里接入？

完整接入表（十行逐字原文）、spec-maker 的接入身份与未来 producer 的开工要求见 `references/helper-integration.md`；本件只留当前状态：

| 实际方法 | 产物接收者／本轮审查归属 |
| --- | --- |
| 计划新增 spec-task（当前未创建） | P9 的唯一任务细节标准，由 task-maker/spec-prd/spec-plan 实际消费；它不是第二作者或派发器，任务节回节面、工程 Task 回所属计划／代码面 |

## 共用编排怎样保住代码审查？

run-phase 作者按同批动作派发同源与外源执行角色，不以低风险免掉本次外源补盲。原代码主审仍由 `reviewTierFor` 和标准方法的具名风险事实选择独立子代理或外部 OCR；该 helper 只选择／核普通主审记录，不自动启动独立主审或拼接两份结果。
独立主审由作者自派隔离上下文，沿原 workflow 保存普通原件，不冒 OCR 或异族，不塞进要求 provider provenance 的外源 record producer。外源补盲实际调用合法代码 review 入口；新代码单元请求用 run-phase 身份，经真实 OCR adapter 自动读取该 stage 配置的全部启用 initial，各 provider 独立并行。
若同批已启动同任务、stage、scope、phase 与完整同版对象的真实 OCR 组，原外源执行者只持该同一请求到终态，实际原件同时供主审与补盲消费，不再调 review；仅 HEAD 或 diff hash 相同不证明完整同包。原件原本是 stage 则保 stage 身份，本来是 unit 就保 unit／无阶段行，不借复用补阶段签。OCR 检测失败、缺源或实际不可用按原规则保源继续，不改用文档包审代码。
