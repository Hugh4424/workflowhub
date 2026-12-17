# 独立判断

## <a id="unit-review"></a>单元审查与回报

设计作者在本包方案可独立判读时亲自按 `skills/wh-review/SKILL.md#author-review-dispatch` 派二级子代理。
同源独立审查者和异源审查执行者同批读同一版原始对象、原需与意图、已答和本包上下文，互不看发现，不继承作者自评。
审查和修复都直接回原作者，主会话不代派、不转述。

- 普通与小改动用 `skills/wh-review/contracts/phase.md` 的 spec-maker 单元分支，第七步一次审完本包完整 Phase、十一格设计卡与主会话供给的规格切片。
  使用 `materials.unit=spec-maker`、`stage=make-decision`、`review_track=detail`（身份从 `materials.unit` 解析，路由 `wh_review.stages.spec-maker`）、`surface=unit/spec-maker` 与 `unit_material={spec_increment, convergence_card, intent_translation, route}`。
  `spec_increment` 取主会话交来的本包需求、验收和附录 A 原文，不能拿整套计划、粘贴整份 `spec.md` 模板骨架或新造的规格文件顶替。
  `convergence_card` 在完整十一格与逐格映射后附本包 Phase 全文，两路必须读同版，不拿摘要或路径冒充。
  首卡回读另留原答。
- 规划由每包 task-maker 用 `skills/wh-review/contracts/unit-section.md` 审完整任务和对应地图行、真实答复，走 `unit=task-maker`、`surface=unit/task-maker`、`stage=build-prd`、`review_kind=build_prd`。这是审查请求身份，不另启 build-prd。
- 历史复杂路线的 `unit/decision-maker` 已随 decision-maker 退役，只读历史合同见 `skills/legacy/2026-12-14-original/`。

异源执行者从认证工作树执行 `node tools/cli/stage-runtime.mjs review --action=record`，工具不在工作树时脚本用安装根绝对路径。
按真实身份传 `--stage`、`--project`、`--task`、`--task-path` 与 `--input`，输入为 `{request:{stage,surface,materials,...}}`，分轨及审查种类依所属合同。
用配置的 initial 并行派齐启用来源，保存同一 group 的逐路 raw、终态、覆盖和失败。
仅起另一名同族子代理不能证明异源。
同源审者通过认证 `openTask.appendRecord` 写 `quality/reviews`，头含 `agent`、`dispatched_at`、`origin`。
正文写实际已读与未读、不确定对象与路径锚、意图首判、逐项判据、发现两端位置与严重性。

原作者按 R5 保留每条原发现和处置，修复只请原审者定向复验影响面。
缺一路、失败、零成功路、空发现或无法判定如实交覆盖限制和恢复条件，不以同源顶替、不追空结果、不自签通过。
仅在问题已解决、独立判断与实物回读齐备后，按[交卡](context.md#package-answer)回报完成。
未通过只交求助或受阻状态，修复仍归原作者。

## <a id="business-document-review"></a>业务文档两段审

仅普通、规划。
逐包由单元作者按[单元审查](#unit-review)执行，普通整套由受托共享稿编写者组织，规划整套由主会话组织，独立判者分开取原件。
阶段 `direction` 和 `detail` 输入依 `skills/wh-review/contracts/make-decision.md`。
取舍用 simplicity-guard 镜头，选中产品或设计面才取 plan-ceo-review 或 plan-design-review。
下一消费者读真实原件，作者读回不能代替接收。
同版同对象已有合规审查覆盖以下判据直接复用，内容实变或缺面只补相关部分。

### <a id="package-review"></a>本包四项

判者未写该包、不复用前置聊天卡审上下文，结论直接回本包作者，收敛后随依赖交下游。
按[本包所属单元](#unit-review)实际送达的范围判，后写入的共享行由独立回读补核，不扩大原审覆盖。

1. 逐条对原需与意图翻译，指出意图、边界、非目标与验收的正文位置。
2. 下一依赖包作者只读本包能指出首改文件、第一条验证与缺件停点。
3. 与已交包逐一比接口收供字段、共享值，冲突点出两端位置与写主。
4. 每项验收有通过、失败、至少一个反例和可打开的证据，缺项点名。

### <a id="whole-review"></a>全套文件审

全包收敛后，由未写任何包、未参加本包审的人在同一最终版整体审一次。
同源与外源按[审查入口和留证](#unit-review)同批执行，材料取 wh-review 的实际整体对象合同，不借单元身份。
输入取原需、决定、共享定义和作者实际交出的全部文件。
普通核规格、索引与全部独立 Phase，规划核 PRD、地图、附录 B 和全部具名任务。
双向对照原件与索引，逐个点出漏行、孤儿、重复、断锚和有行无全文。
不从索引自举全集，缺输入只能核已声明冲突，不能声称能发现未声明冲突。

1. 每条原需有明确的规格与 Phase 或规划任务承接。
2. 每个接口收供端与共享事实一致。
3. 依赖无环无孤儿，前置确有产物。
4. 任取一张卡能指出首改和验证，不能只挑最易卡。
5. 从原需到交付单元再到验收全链可追，断点列两端。

只核跨包和覆盖，不重审单卡。
单包缺陷退原作者，跨包缺陷退两端，断链退材料写主。
修后由原整体审者定向复验一次，结论交最终确认主持者，仍阻塞则保持未收敛。

## <a id="ten-clauses"></a>规划验收的十项口径

独立读者按真实对象判，缺件和未执行分开记录。

| 口径 | 怎样判，何时停 |
| --- | --- |
| TEN-01 | [方向调研](../flows/planning/SKILL.md#step-research)须三张表、独立最小链与坏样本回放五件，缺一件点名并停。声明齐备不能证明执行。 |
| TEN-02 | `check-requirements-table.mjs <逐需求表> --ids-file <独立编号清单> --task-root <任务根> --packages <本次包声明>` 核计数。独立读者还核包名、数量及包到需求映射唯一并如实记录；预算数字只作观察信息，不作退回依据。 |
| TEN-03 | [第八步](../flows/planning/SKILL.md#step-detail-review)须纳入拆包五问，点明消费判据、谁何时核与结果位置。对照步骤表、正文与消费者声明的同句，漏一项或不同版退回。 |
| TEN-04 | 证据有目录或可执行解析规则，抽三条实际打开，裸文件名不算。 |
| TEN-05 | 契约验收指到 `specs/api/contract.md` 的身份、形状、语义与异常状态。新机制验收组 3 指明真实调用者和触发点，指不出即退。 |
| TEN-06 | 三张表指现状运行证据、未验证假设、历史故障账。三份读数特指归档任务 clean-architecture-quality-plan-20261208 的 `quality/evidence/build-prd/package-07/baseline-readout.json` 中 `sources`、`absolute`、`two_concurrent_readers`，不可互代。 |
| TEN-07 | 来源项目的业务角色、环境、权限、性能数字以及一次性规模数字、私事、未证单因推断、旧任务编号行位与补丁默认排除。交接包排除项带决定 ref 或报告行号。 |
| TEN-08 | 历史故障与修复是否仍在，区分规划链和业务链，各列链名、谁补、补到哪。 |
| TEN-09 | 最小链由未写方案者用真实输入跑通一步并留回执。只读卡回放由未写卡者仅凭卡执行一次。任务卡「第 2 条检验」只收前者，普通写集核对无需冒充两者。 |
| TEN-10 | 条件依赖在「前置／依赖」单列条件、成立时判据和不成立时为何不是硬依赖，不能只写在附录。 |
