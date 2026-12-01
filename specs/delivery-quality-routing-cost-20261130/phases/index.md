# Phase 索引 — 人工入口、逐包交付与成本可读

本表仅导航已存在的独立权威，不证明实施或质量完成。
写入集列是新同仓卡完整路径集合的唯一作者输入。
后写者重渲染导航时保已有路径列，不从Task局部路径反推整集。
本索引只列实际保存并交回完整供件的卡，不建立未来Phase行。

## Execution Index

| 阶段 | 权威引用 | 语义锚点 | 写入集 | 依赖 | 消费者 |
| --- | --- | --- | --- | --- | --- |
| `P1` | `phases/P1-route-choice.md` | `这一 Phase 交出什么？` | `tests/contract/make-decision-flow.test.mjs`、`tests/contract/make-decision-flows.test.mjs`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/steps.json` | `none` | 下一阶段计划作者与未来build-code执行者 |
| `P2` | `phases/P2-intent-breakdown.md` | `这一 Phase 交出什么？` | `docs/architecture/move-map.json`、`repo-skills.manifest.json`、`skills/catalog.yaml`、`skills/task-breakdown/SKILL.md`、`skills/task-breakdown/references/拆包第0至9条正反例.md`、`skills/task-breakdown/references/逐需求五问审查表.md`、`skills/task-breakdown/skill-bundle.json`、`tests/contract/intent-breakdown-consumption.test.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/steps.json` | `P1` | P3共用内核作者、后续材料兼容与普通/规划文件链作者、未来build-code执行者 |
| `P3` | `phases/P3-kernel-consumers.md` | `这一 Phase 交出什么？` | `docs/architecture/move-map.json`、`repo-skills.manifest.json`、`skills/catalog.yaml`、`skills/decision-maker/SKILL.md`、`skills/decision-maker/scripts/dispatch.mjs`、`skills/decision-maker/scripts/status.mjs`、`skills/decision-maker/scripts/validate-card.mjs`、`skills/decision-maker/templates/adversarial.md`、`skills/decision-maker/templates/card.md`、`skills/decision-maker/templates/cold-read.md`、`skills/phase-maker/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/spec-prd/SKILL.md`、`skills/task-maker/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/unit-kernel/references/pointer-index.md`、`skills/unit-kernel/references/review-protocol.md`、`skills/unit-kernel/skill-bundle.json`、`tests/contract/check-stage-steps.test.mjs`、`tests/contract/convergence-defaults.test.mjs`、`tests/contract/decision-evidence-consumption.test.mjs`、`tests/contract/direction-package-review-scope.test.mjs`、`tests/contract/prd-sectional-review.test.mjs`、`tests/contract/unit-kernel-wiring.test.mjs`、`tools/cli/check-stage-steps.mjs`、`workflows/build-code/SKILL.md`、`workflows/build-plan/SKILL.md`、`workflows/build-prd/SKILL.md`、`workflows/make-decision/SKILL.md` | `P2` | 当前四类单元作者与P4/P5/P6/P7/P9/P16后续作者 |
| `P4` | `phases/P4-package-convergence.md` | `这一 Phase 交出什么？` | `skills/decision-maker/SKILL.md` | `P2、P3` | make-decision逐包作者与后续build-plan计划作者 |
| `P5` | `phases/P5-talk-real-answers.md` | `这一 Phase 交出什么？` | `skills/talk-with-zhipeng/SKILL.md` | `P3` | 原问题作者与P19最终联合验收者 |
| `P6` | `phases/P6-spec-writing.md` | `这一 Phase 交出什么？` | `GLOSSARY.md`、`skills/spec-plan/SKILL.md`、`skills/spec-specify/SKILL.md` | `P3` | P7计划方法、P8材料兼容、P10普通规格作者、P14/P17术语表后写者与P19最终汇合 |
| `P7` | `phases/P7-phase-writing.md` | `phase-P7` | `skills/phase-maker/SKILL.md`、`skills/spec-plan/SKILL.md` | `P3、P6` | P8材料兼容作者、P10普通规格作者、P14估算作者与P19最终汇合 |
| `P8` | `phases/P8-reader-compatibility.md` | `这一 Phase 交出什么？` | `runtime/task/final-chain-runner.mjs`、`skills/decision-log/SKILL.md`、`skills/spec-plan/scripts/build-decision-baseline.mjs`、`skills/spec-plan/templates/index-template.md`、`skills/spec-plan/templates/phase-template.md`、`tests/contract/check-stage-steps.test.mjs`、`tests/contract/decision-evidence-consumption.test.mjs`、`tests/contract/final-chain-runner.test.mjs`、`tests/contract/status-derivation.test.mjs`、`tools/cli/check-decision-log-chain.mjs`、`tools/cli/check-stage-steps.mjs`、`tools/cli/stage-runtime.mjs` | `P3、P7` | P9新任务作者、P18日志后写者、P19最终汇合与未来build-code执行者 |
| `P9` | `phases/P9-task-standard-and-planning-chain.md` | `这一 Phase 交出什么？` | `docs/architecture/move-map.json`、`repo-skills.manifest.json`、`skills/catalog.yaml`、`skills/decision-log/SKILL.md`、`skills/reuse-registry.md`、`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/spec-prd/SKILL.md`、`skills/spec-prd/skill-bundle.json`、`skills/spec-prd/templates/planning-prd-template.md`、`skills/spec-prd/templates/prd-template.md`、`skills/spec-task/SKILL.md`、`skills/spec-task/skill-bundle.json`、`skills/spec-task/templates/task-template.md`、`skills/task-maker/SKILL.md`、`tests/contract/make-decision-flow.test.mjs`、`tests/contract/prd-card-shape.test.mjs`、`tests/contract/prd-task-section-consumption.test.mjs`、`tests/contract/ui-stage-build-prd.test.mjs`、`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`、`tools/cli/stage-runtime.mjs`、`workflows/build-prd/skill-deps.yaml`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md`、`workflows/make-decision/flows/planning/steps.json`、`workflows/make-decision/skill-deps.yaml` | `P3、P8` | P12规划文件审、P13分型核对、P18日志后写者、P19最终汇合及未来build-code执行与独立下游读者 |
| `P10` | `phases/P10-normal-spec-maker.md` | `phase-P10` | `docs/architecture/move-map.json`、`repo-skills.manifest.json`、`runtime/interface/record-step-evidence.mjs`、`runtime/review/schemas/stage-materials.schema.json`、`runtime/review/stage-materials.json`、`skills/catalog.yaml`、`skills/reuse-registry.md`、`skills/spec-maker/SKILL.md`、`skills/spec-maker/skill-bundle.json`、`skills/unit-kernel/references/review-protocol.md`、`skills/wh-review/SKILL.md`、`skills/wh-review/contracts/unit-card.md`、`tests/contract/normal-spec-maker-consumption.test.mjs`、`tests/contract/p4-unit-roles.test.mjs`、`tests/contract/review-materials-contract.test.mjs`、`tests/e2e/stage-runtime-five-stage-e2e.test.mjs`、`tools/cli/stage-runtime.mjs`、`workflows/make-decision/flows/normal/SKILL.md`、`workflows/make-decision/flows/normal/steps.json`、`workflows/make-decision/skill-deps.yaml` | `P2、P3、P6、P7、P8、P9` | P11普通文件审、P19最终汇合及未来普通路线执行者与独立接手者 |
| `P11` | `phases/P11-normal-artifact-review.md` | `phase-P11` | `skills/spec-maker/SKILL.md`、`skills/wh-review/contracts/make-decision.md`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/normal/SKILL.md` | `P3、P10` | P12规划文件审、普通下一依赖包作者、原最终确认组织者与P19最终汇合 |
| `P12` | `phases/P12-planning-artifact-review.md` | `phase-P12` | `skills/task-maker/SKILL.md`、`skills/wh-review/contracts/make-decision.md`、`workflows/make-decision/SKILL.md`、`workflows/make-decision/flows/planning/SKILL.md` | `P9、P11` | P13分型核对者、P19最终汇合与未来规划执行者 |
| `P13` | `phases/P13-type-aware-analysis.md` | `phase-P13` | `skills/spec-analyze/SKILL.md`、`skills/spec-analyze/packet-lens.md` | `P3、P9、P10` | 阶段主会话与原材料作者、P19最终汇合及未来三类型分析执行者和独立接手者 |
| `P14` | `phases/P14-cost-estimates-reflection.md` | `phase-P14` | `GLOSSARY.md`、`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、`skills/stage-reflection/SKILL.md` | `P3、P6、P7、P8、P9` | P17交接作者、P19最终汇合与未来成本复盘及计划执行者 |
| `P15` | `phases/P15-failure-events-single-writer.md` | `这一 Phase 交出什么？` | `AGENTS.md`、`workflows/build-code/SKILL.md` | `P3` | P16执行方法作者、P19最终汇合与未来失败接手者和派发者 |
| `P16` | `phases/P16-preflight-and-run-phase.md` | `phase-P16` | `skills/run-phase/SKILL.md`、`specs/delivery-quality-routing-cost-20261130/phases/P16-preflight-and-run-phase.md`、`tests/contract/auto-recovery.test.mjs`、`tests/contract/ui-stage-build-code.test.mjs`、`workflows/build-code/SKILL.md` | `P3、P15` | 未来build-code阶段派发者与run-phase执行者、P19最终汇合 |
| `P17` | `phases/P17-handoff-and-readback.md` | `phase-P17` | `GLOSSARY.md`、`skills/stage-handoff/SKILL.md` | `P3、P6、P14` | 接手交接的新会话、P19最终联合与未来stage收口者 |
| `P18` | `phases/P18-decision-log-truth-and-writing.md` | `phase-P18` | `skills/decision-log/SKILL.md` | `P3、P8、P9、P10` | 日志材料作者、原make-decision/spec读者、P19最终装配联合 |
| `P19` | `phases/P19-final-byte-and-business-union.md` | `phase-P19` | none | `P1、P2、P3、P4、P5、P6、P7、P8、P9、P10、P11、P12、P13、P14、P15、P16、P17、P18` | 原整任务验收者与阶段收口者、后续真实任务接手者 |

## 并行与合并导航（人读指针）

| 组与 Phase | 前置与可并行条件 | 共享路径与先后写主 | 合并点 | 首判与终末 AC 指针 |
| --- | --- | --- | --- | --- |
| 当前首组：P1 | 无前序；独立读工作可并行 | 见本卡逐文件责任与spec谁先谁后；根入口后续写序见spec与实际卡 | 本卡下一消费者 | spec验收1、24；本卡Done；最终汇合见spec阶段十九 |
| P2：拆包与具体意图 | 依赖见P2卡；当前设计不要求前序实施已发生 | 见P2逐文件责任及spec共享写序，重读P1当前根入口 | 本卡下一消费者 | spec验收2；本卡Done |
| P3：共用规则与现四支消费 | 依赖P2真实交回；未来供件见P3卡 | 根入口/读器接P2当前字节，后写顺序见spec与P3共享表 | 当前四类单元与后续表达作者 | spec验收3；本卡Done |
| P4：单包收敛方法 | 依赖见P4卡；共用供件齐后与P5独立 | P3先交本方法当前字节，P4只重排本地动作 | 本卡下一消费者 | spec验收4；本卡Done |
| P5：真实问答交回 | 依赖见P5卡；共用供件齐后与P4独立 | 本方法独占；接口与失败回原提供者 | 本卡下一消费者 | spec验收5；本卡Done |
| P6：唯一中文规格写法 | 依赖P3导航供件；开工条件见P6卡 | 术语共享写序见spec；卡内责任保同一写主 | 本卡下一消费者 | spec验收6；本卡Done |
| P7：唯一阶段卡写法 | 依赖P3导航与P6已判规格，真实供件见P7卡 | spec-plan接P6当前正文，再交P8；现阶段作者方法接P3 | 本卡下一消费者 | spec验收7；本卡Done |
| P8：旧新读器兼容 | 依赖P3共享checker与P7现写法；不等待P9真producer | 同读器按spec与卡责任表串行，模板仅两句搬位与原纯指针 | P9实际新旧业务链作者 | spec验收8；本卡Done |
| P9：旧标准消费与新规划生产链 | 依赖P3/P8；两任务按卡内先旧链首判再新链 | 原读兼容字节先交；新家句/模板/保存窄接缝同本卡，登记同writer串行 | 文件审/分型核对/日志后写及最终汇合 | spec验收9、10；各Task独立首判 |
| P10：普通每包同作者交三物 | 未来执行前置P2/P3/P6/P7/P8/P9；只读研究与安全准备可并行 | 七共享路径P9/T002先交、T001首hunk前读完整当前字节/原保护/该版验证；P9根全文直供P11沿P10边后写 | 普通文件审与最终汇合 | spec验收11；本卡Done |
| P11：普通文件本包与全套审 | 依赖P3/P10；T001本包、T002全套分别保真实对象 | spec-maker与normal接P10；根/现合同同writer先交P11再P12 | 普通下一依赖包与原最终确认组织者 | spec验收12；两Task分子结果保总判 |
| P12：规划文件逐包与整体审 | 依赖P9/P11；Task接P9/T002、P11/T002 | 根与现合同接P11；task-maker/planning接P9，保旧分节对象 | 分型核对与最终汇合 | spec验收13；本卡Done |
| P13：真实三类型材料核对 | 依赖P3/P9/P10；普通存量时点与物理供件见全局数据说明 | spec-analyze与packet-lens唯一方法对齐，不扩公共入口 | 原材料修复者与最终汇合 | spec验收14；本卡Done |
| P14：成本/估算/完整三模式复盘 | 依赖P3/P6/P7/P8/P9实际交回，三Task按卡内供件先后 | reflection T001→T003；spec-plan六→七→九→十四；模板八→九→十四；术语六→十四→十七 | 交接作者与最终汇合 | spec验收15、25、16各本卡首判；末阶段只最终联合 |
| P15：失败恢复与同作业/共享交回 | 依赖P3；T001先交失败段，T002后交事件与共享段 | AGENTS本卡唯一writer；build-code三→十五→十六，后写接当前全件 | 执行方法作者与最终汇合 | spec验收17、18各独立首判；本卡Done |
| P16：真实开工业务与完整八步执行 | 依赖P3/P15；T001先跑真实材料业务，再T002迁移/全文消费 | build-code接三→十五→十六；run-phase接三；独立合同owner先窄TCR；本卡仅未来业务增量 | build-code派发者与run-phase执行者 | spec验收19、20各本卡首判；末阶段只汇合 |
| P17：完整交接与真实接手动作 | 依赖P3/P6/P14；T001接真实导航/前写术语/完整反思供件 | GLOSSARY六→十四→十七，stage-handoff本卡唯一writer，保前八行及安全写/指针边界 | 接手新会话与最终联合 | spec验收21；本卡Done |
| P18：日志真实来源与完整写法 | 依赖P3/P8/P9/P10；P10/T001普通三物/真选择在对应类型消费前供，不作当前设计门 | decision-log八→九→十八接当前全件；P10/T001是业务供件非同路径前写，原日志/题答/历史不改 | 日志作者与最终装配联合 | spec验收22；本卡Done |
| P19：最终全字节/三类型业务与全源汇合 | P1—P18最终实际交回及各原首判；T001后T002 | 生产写literal none，验收业务物/证据沿各真实授权根和原handle，保完整终态diff | 原整任务验收者与阶段收口者 | spec验收23、26本卡首判；其余26表只消费原Task结论 |
