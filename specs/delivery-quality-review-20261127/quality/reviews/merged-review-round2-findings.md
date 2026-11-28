# 合并审查第二轮 findings（59 条）

状态：available-with-failures｜dispatch：dispatched｜outcome：partial

按严重度：blocking 6、major 51、minor 2

## 1. [major] materials/14-phase_index.md:14

**问题**：非删除类：第三问「风险是否可核」无法完整回答。投递未提供 requirement_index、phase_risk_index 与 decision_log 原件，审查者不能核对 R-001–R-068 的逐条原文落点、各 Phase 的风险与恢复登记，以及基线摘要是否忠实于真实答复。

**建议**：由材料提供者补交三份可回读索引：需求原文 ref/sha256 与用户答复位置、逐 Phase 风险及恢复信息、decision_log 原件；补齐前把这些范围保持为未核对，不以摘要代替。

---

## 2. [major] materials/03-acceptance_criteria.md:221

**问题**：非删除类：AC-SUMMARY-001 的通过条件互相矛盾，严格按 Appendix A 会在已知没有 task-maker 真实记录时永远无法通过，宽松执行又会漏掉承诺的四类真实卡。第 221 行豁免未执行类型，第 233-234 行却要求包、Phase、任务、代码 Phase 四类真实卡全部具备。

**建议**：在唯一权威 Appendix A 中选择并统一一种口径：若采用 P5 的已确认解释，就改成「本次实际执行过的各类单元均真实发卡，未执行类型登记但不补造」，并同步 P6 末验；若坚持四类实证，则必须提供一次真实 task-maker 执行。

---

## 3. [major] requirements/phases/P4-review-rounds-and-roles.md:778

**问题**：非删除类：产物出处核验不能兑现 R-046 的「只有派发才产得出来」和 AC-ROLE-001 的「手写同形产物必须失败」。把真实 brief 复制进本轮目录即可通过当前文本核验，主会话仍能伪造派发产物。

**建议**：由 dispatch 在 agent 不能改写的受保护记录中绑定本轮执行身份，下游向该记录核验；若现有平台做不到，就把该硬保证回给用户决策，不以文本 origin 检查冒充结构强制。

---

## 4. [major] requirements/phases/P3-review-materials.md:366

**问题**：非删除类：AC-REVIEW-001 要求八处身份都到达真实审查动作，但当前计划四处只有候选 owner、没有承接 Task，两个单元面也没有完整的真实审查安排。P6 只读证据，不能替这些面生产证据，因此整条 AC 没有可完成的执行路径。

**建议**：为 direction、build-prd、build-code phase/terminal 及两个单元面分别落实具名 Task、真实审查入口和原件；若某面确定不在本任务交付，须回用户调整范围与 AC，而不是以 candidate owner 加 incomplete 收口。

---

## 5. [major] requirements/phases/P8-execution-enforce.md:134

**问题**：删除类（删文件）：P8 新建 `convergence-checklist.md` 作为唯一收敛清单并逐包复制五件声明块，重新引入第二份包清单与第二处收敛正文。这样既违反同包条目自足的决定，也违背先复用既有载体、不要为已存在内容新增载体的要求。

**建议**：删除这份新清单的生产设计，直接以 decision-log 各包条目及其现有指针作为唯一收敛来源，让 build-plan 第 1 步读取同包条目；若只需导航，只保留不承载第二份正文的指针。

---

## 6. [major] requirements/phases/P9-cost-reflection.md:752

**问题**：非删除类：P9 的写卡三原件与成对失败子面没有真实 consumer。P9 明确要求 P10 出现具名任务调用 `readAuthoringOriginals`/`verifyProblemPair`，但 P10 的 T035–T038 只处理材料合同、六列、事实源与结账读回，没有这次调用，AC-COST-001 的子面 6 因而不可能通过。

**建议**：把该 consumer 落到 P10 的具名现有 Task 或重新明确承接 Task：在真实写卡入口调用两个读取函数，并用现场正例、回填负例与不同源成对负例验收；不要只登记 owner。

---

## 7. [major] requirements/phases/P10-contract-closeout.md:786

**问题**：非删除类：风险接受验收会绿，但用户可能从未授权当前这条严重风险。现有校验只确认答复是某份真实原件的子串、授权数组含 finding id；一份针对其他风险的真实答复配通用话术仍能通过，违背「用户答复＋授权范围」的承诺。

**建议**：在 terminalAssessmentQuality 中核对 reply_ref 原件所授权的对象、后果与 finding 范围，并加入「真实答复但授权对象不同」的负控；把修复落到该消费面的具名 Task，未完成前 R01 不得判通过。

---

## 8. [major] requirements/phases/P7-gate-semantics.md:359

**问题**：非删除类：T019 的正例夹具 H 固定为 17 行，但当前 Appendix A 有 18 条 AC，读取器又当场从 Appendix A 取得应验集合并对缺项报错。于是 V4-4 的「夹具 H 退 0」永远不可能成立，目标 GREEN 无法按设计复放。

**建议**：从当前 Appendix A 的全部 18 条 AC 生成 H/G 系列夹具，确保 H 每项都有合规证据；只有 G3 才单独删除一条用于 `ac-missing` 负控，避免正例本身缺项。

---

## 9. [major] requirements/phases/P8-execution-enforce.md:576

**问题**：非删除类：P8 无条件要求每个 build-code Phase 都有 dev、review、test 三次派发，缺 test 即拒绝收口；这与 R-054「执行子代理自己决定要不要测试和审查、派几个二级」及 P4/R1 的「独立测试至多一次」冲突。按 P8 执行会强制额外测试，按 P4 执行又可能让 P8 永远拒绝收口。

**建议**：统一角色语义：回执应覆盖执行者实际选择派发的角色，测试一旦执行就保持独立；若确需每个 Phase 强制三次派发，须回用户修改 R-054 与 P4/R1，而不是由 P8 单方面加硬性要求。

---

## 10. [major] materials/14-phase_index.md:13

**问题**：第四问「风险覆盖吗」不成立：本次投递没有随附 requirement_index、phase_risk_index 与 decision_log，R-001–R-068 的逐条落点、每个 Phase 的失败后果、回退、外部依赖、不可逆动作、owner 与未覆盖项都无法按声明核对，只能逐卡读自述。索引自己写了覆盖限制，但覆盖限制不是可回读索引，缺证据仍按缺证据处理。

**建议**：补三份可回读索引并写入 manifest：requirement_index 给每条需求的原文 ref 与答复位置，phase_risk_index 给每 Phase 的六项风险事实，decision_log 给决定原文引用；补齐前把受影响条目标记未核对。

---

## 11. [major] materials/02-draft_spec.md:597

**问题**：第一问「方案成立吗」在写主与授权面不成立：spec 声明「P4–P6 不新增生产或测试文件」，但 P4 卡 T007 写集含 CONSTITUTION.md、docs/standard-workflow.md、runtime/review/review-policy.mjs、tests/contract/p4-review-cadence.test.mjs，T008 写集含 AGENTS.md 与 p4-unit-roles.test.mjs；spec 的 P4 修改清单与索引 P4 行都不含这些路径，索引 L43 却声称该行取自卡内 T007/T008 写集。同文件串行因此没有唯一顺序：docs/standard-workflow.md 只在索引 L46 写 P6→P7，AGENTS.md 有 P1/T001 与 P4/T008 两个写者却无先后，stage-runtime.mjs 有 P7、P8/T022、P9/T030 三方写入却未进任何共享写序。

**建议**：以卡为准重算 P4–P10 全局写集与共享写序，把 CONSTITUTION.md、docs/standard-workflow.md、AGENTS.md、stage-runtime.mjs、p4-review-cadence.test.mjs、p4-unit-roles.test.mjs 等纳入并写明前后写者；同步改 spec 本节、索引 P4 行与共享写序注。

---

## 12. [major] materials/02-draft_spec.md:1326

**问题**：第二问「验收可判吗」在 AC-GATE-001 上给出一个反例：附录 A 的通过条件写成「六组读数 V1-1 至 V1-14 全 pass」，证据只指 `quality/evidence/p7/gate-exit/` 下十四份；但这十四条只是 P7 验收 1 的第一组读数，P7 卡要求六组全部通过，另有 V2-1…V2-9、V3-1…V3-6、V4-1…V4-9、V5-1…V5-6、V6-1…V6-5（共 49 条）与 aggregate／readiness／final-gate／gate-coverage／cost 五个目录。判者按「附录 A 唯一权威」只看十四份即可判 pass，聚合门、就绪探针、末道门、差集与预算分支可以没改仍判过。

**建议**：把六组读数与六个证据目录写进 AC-GATE-001 的「通过／证据」，或把「V1-1 至 V1-14」改成「至少含 V1-1 至 V1-14，并逐组给出 V2–V6 读数与目录」；同步 P7 的 summary.json 组清单。

---

## 13. [major] materials/02-draft_spec.md:1367

**问题**：第二问在 AC-COST-001 上不成立：附录 A 说「子面 2 的发布门已由 P9/T030 交付，按 pass／fail 判」，而同一 spec 的 Phase 9 代码锚点说该发布门「本轮未闭环，记缺口」，P9 卡又把 T030 的 assertStageReflection、收口发布分支与七项写入放进写集并写「不再挂 lead」。判者无法决定这一子面记 pass/fail 还是 blocked：按锚点会把已交付的门记成缺口，按 AC 会把设计缺口当成已交付。

**建议**：二者取一并附证据：若 T030 交付，就改 Phase 9 锚点句并留一次缺复盘拒发读数；若未闭环，就把 AC 的子面 2 改成 blocked 并写 owner 与恢复条件，删掉「已由 P9/T030 交付」。

---

## 14. [major] requirements/phases/P3-review-materials.md:330

**问题**：第一问在 R-043／R-045「八处只调用 wh-review 并声明身份」上不成立：AC-REVIEW-001 的通过条件要求八处身份声明都到达真实审查动作，P3 验收 4 只跑 make-decision/detail 与 build-plan 两面，其余六面写「未承接／候选 owner＝lead」，十张 Phase 卡里没有任何 Task 承接 direction、build-prd、build-code/phase、build-code/terminal 等面；P4/T008 只覆盖一次单元派发中的 unit/card 或 unit/section 之一。结果是该 AC 只能永远 incomplete，而 P3 仍可按「记录 incomplete」收口，承诺的八处统一没有设计与判据。

**建议**：在现有 Phase 内给六面各指定一个真实 Task（至少跑一次该面审查，或在卡上写明删面理由并同步改 AC-REVIEW-001 与 R-043/R-045），不要只留 lead 候选与 incomplete。

---

## 15. [major] requirements/phases/P10-contract-closeout.md:508

**问题**：第二问在 AC-CLOSE-001 上不成立：AC 的通过条件要求「行 13 承接方指向真读模板的那个任务」，但 P10 自己写承接方是 P8/T023 与 T026 两处且「T023 现有必读键还没有 `unobtained` 与 `context_consumption`」，P10 的 Done 又把「行13 的 T023 清单未点名」保留为 incomplete。也就是说被指名的承接方不读该字段，判者要么判 AC 失败，要么按一个不读模板的任务判 pass，正是「缺值被空串／缺键伪装成正常」。

**建议**：在 P8/T023 的必填键与拒绝面同批加 `unobtained` 与 `context_consumption`（并在其验收负控里加「缺键即拒」），或把 AC-CLOSE-001 的行 13 改成记缺口并写 owner，不要让通过条件指向不读该字段的任务。

---

## 16. [major] materials/14-phase_index.md:14

**问题**：【方案成立吗】本轮审查包未提供 requirement_index、phase_risk_index 与 decision_log 原件，导致无法独立核对决策基线摘要是否忠实于用户原话与原始需求，也无法按统一索引核对 R-001–R-068 的逐条落点及各 Phase 的失败后果、回退、外部依赖与不可逆动作。按 build-plan 合同，未提供的可选索引属于必须具名披露的覆盖限制，不得用推断补齐。（非删除类）

**建议**：由材料提供者（本轮 build-plan 投递与主会话）在下一轮投递前补齐可回读的 decision_log 原件、requirement_index（含需求编号、原文 ref/sha256、用户答复位置）与 phase_risk_index，并与 P1–P10 卡逐条对齐；补齐前相关范围保持未核对。

---

## 17. [blocking] requirements/phases/P4-review-rounds-and-roles.md:746

**问题**：【方案成立吗／验收可判吗】R-046、R-047 与 AC-ROLE-001 明确承诺「主会话自己完成单元时，下游检查必须失败」，但 P4/T008 只在 steps.json 与技能 Markdown 里写入文本提示（要求下游人工按 origin 核对），未修改任何运行时或 CLI 检查代码。由此产生明显反例：p4-unit-roles.test.mjs 断言文本存在即可变绿，但实际执行中主会话仍可不经 dispatch.mjs 直接手写同形产物并推进下游，重演 U-021/U-022 指出「测试全绿却仍绕过单元技能」的失败。（非删除类）

**建议**：最小修复：将产物头 origin 与本轮派发目录/dispatch-receipt 的一致性校验接入现有下游入口（如 check-stage-steps.mjs 或 stage-runtime.mjs 的开工检查，或明确并入 P8/T025 的派发回执消费链），使无有效派发出处的产物在命令层直接退非零，并同步更新 p4-unit-roles.test.mjs 跑真实 CLI 负控。

---

## 18. [blocking] requirements/phases/P9-cost-reflection.md:421

**问题**：【方案成立吗／验收可判吗】AC-COST-001 规定「任一子面 blocked 或 incomplete 时整条不判 pass」，且在 P10 交付后由末验 P6/T014 合并判定；但 P9 明确把子面 6（写卡三原件读取面）标为 blocked 并指派给 P10 卡写主，而 P10 全文没有承接该读取面的任何 Task，同时 P9 子面 4（build-code 收口）将 workflows/build-code/SKILL.md:336 的旧句「不再产出 stage-handoff」留给 P3–P7 共享写主却无人修改。结果是即便 P1–P10 全部按计划实施完毕，AC-COST-001 仍必然停在 blocked、结构上不可能通过。（非删除类）

**建议**：最小修复：一是在 P10（或 P8/T027）中补入具名 Task 负责调用 P9/T034 的 readAuthoringOriginals 与 verifyProblemPair 消费写卡三原件与成对件；二是在 P7/T021（已位于 workflows/build-code/SKILL.md 写序链末尾）或 P6/T012 同步删除/改写 build-code/SKILL.md:336 的「不再产出 stage-handoff」旧句，使 AC-COST-001 在 P10 后可真实判通。

---

## 19. [blocking] requirements/phases/P6-parallel-goals-and-closeout.md:217

**问题**：【方案成立吗／验收可判吗】全局依赖图规定 P6/T011–T013 必须先于 P7 交付，但 P6/T012 的验收 2（V2-6、V2-7、V2-9、V2-11）直接要求消费后续 Phase 才交付的能力：check-phase-acceptance.mjs（P7/T019）、派发引用复盘结论（P8/T023、P9/T029）与阶段成本读数（P7/T021、P9/T031）。这导致 P6/T012 在 P7–P9 实施前不可能验收通过，而 P7–P9 又依赖 P6/T011–T013 先交回，形成执行死锁或被迫以未验状态放行。（非删除类）

**建议**：最小修复：将 P6/T012 验收 2 中依赖 P7/P8/P9 实现的 V2-6（机器读取器校验）、V2-7（读取器拒字符串门）、V2-9（派发强制读复盘）与 V2-11（账本成本读数）移出 P6/T012 的前置完成条件，明确 P6/T012 只验模板与方法正文落位，运行期消费由 P7/T019、P7/T021、P8/T023、P9/T029–T031 首判并在 P6/T014 末验聚合。

---

## 20. [major] requirements/phases/P3-review-materials.md:46

**问题**：【方案成立吗】用户答复 U-020 与需求 R-045 明确反对在八处调用点各自保留「我这一处有什么不同」，要求审查标准与各面差异全部收进 wh-review 一处，八处只声明「我是谁、审什么对象、材料在哪」。但 P3 方案与 T015 反而在八处全部保留「各自差异 / 本单元四件重点」，甚至把「八处只写指针不写差异」列为主要风险，直接违背已确认方向并保留多处维护分叉的根因。（删除类）

**建议**：最小修复：删除 P3 正文与 T015 中要求八处「保留各自差异／本单元四件重点」的条款，改为八处仅声明阶段/单元身份、待审对象与材料位置并指向 wh-review，所有阶段与单元的差异重点唯一维护在 skills/wh-review/SKILL.md 及对应面合同中。

---

## 21. [major] requirements/phases/P3-review-materials.md:364

**问题**：【方案成立吗／验收可判吗】AC-REVIEW-001 通过条件要求「八处身份声明都能到达真实审查动作」，但 P3 验收 4 仅运行 make-decision/detail 与 build-plan 两面，其余六处中至少五处（make-decision/direction、build-prd、build-code/phase、build-code/terminal 及 unit/card 与 unit/section 中未被 P4/T008 抽中的一面）在 P1–P10 全计划内均无任何具名执行 Task。按 WR001 验收硬规则，在当前任务与计划内不可能被判为通过的验收属于设计缺陷，导致 AC-REVIEW-001 必然无法闭环。（非删除类）

**建议**：最小修复：对本任务确实产出代码 diff 的 Phase（如 P7 或 P8）补入 build-code/phase 与 build-code/terminal 真实审查承接 Task，并在 P4/T008 明确同时覆盖 unit/card 与 unit/section 或按实裁定范围；对本任务不产出 PRD 或不再重跑方向阶段的面，由用户确认后在 Appendix A 的 AC-REVIEW-001 中将其明确改为条件适用／受控回放判据，消除无主空悬。

---

## 22. [major] requirements/phases/P10-contract-closeout.md:508

**问题**：【方案成立吗／验收可判吗】包十五第 13 行（占位符替身 unobtained）与 R03（六列消费记录 context_consumption）在 P8 与 P10 之间存在生产/消费顺序倒置与落点分裂：计划顺序是 P8 先于 P10 执行，但 P8/T023 需在 dispatch.mjs 与 package-context.md 中校验并拒绝 context_consumption 与占位符，而这两个字段直到 P10/T036 才被写入 package-context.md；同时 P8 内部把占位符模板放在 T023、拒绝记录却写在 T026，且 T023 必读键并未包含 unobtained，导致 P8 实施时无合同可验、P10 补字段后派发入口仍不校验 unobtained。（非删除类）

**建议**：最小修复：将 package-context.md 的 context_consumption 与 unobtained 字段定义前移至 P8/T023（与 dispatch.mjs 必填及占位符拒绝同卡落地、同批测试），P10/T036 不再重复修改 package-context.md，只保留 R03/行13 在结账表中的读回核对。

---

## 23. [major] requirements/phases/P8-execution-enforce.md:381

**问题**：【方案成立吗／验收可判吗】P8 的机器写集与索引行只声明 6 个文件，但卡内 T022–T028 实际要求修改约 18 个以上文件，其中包含全局规格明确禁止 P8 修改的只读文件（spec.md 仅允许 P6/T012 与 P10/T037 写、workflows/build-code/SKILL.md 声明 P8 只读，以及 decision-log.md、stage-runtime.mjs、task-close.mjs、phase-template.md 等）。按 P8/T028 自身验收 7 的 git diff --name-only 对账规则，实际改动必然超出声明写集导致自相矛盾或跨 Phase 覆盖冲突。（非删除类）

**建议**：最小修复：逐一清理 P8 越权写集——移除 T028 对 spec.md、decision-log.md 的直写（spec 与 index 已登记 P8/AC-ENFORCE-001，无需 T028 再改）及 T027 文件清单中与 #L376 矛盾的 workflows/build-code/SKILL.md；将其余确需修改的真实文件（如 workflows/build-plan/steps.json、check-decision-log-chain.mjs、stage-runtime.mjs pre-dispatch 段等）补入 P8 机器写集、spec.md 与 phases/index.md 并排出共享文件唯一先后写序。

---

## 24. [major] requirements/phases/P5-summary-and-reflection.md:150

**问题**：【验收可判吗】AC-SUMMARY-001 与 P5/T009 在「未执行的单元类型如何影响通过」上存在直接矛盾，并制造了假绿反例：AC-SUMMARY-001 通过条件与 spec.md#L871 要求核对包、Phase、任务与代码 Phase 的真实卡且缺 task-maker 记 incomplete，但 P5/T009 将「首发样本仅 T009 自身贴出一张卡、其余未跑类型记不算缺口」定义为可判 AC-SUMMARY-001 pass。按此口径，即便 decision-maker、phase-maker、task-maker 从未真跑过新七节卡，验收仍可绿灯通过，无法证明 R-063 承诺的四支单元技能共用标准已真实生效。（非删除类）

**建议**：最小修复：统一 spec.md、AC-SUMMARY-001 与 P5/T009 的口径——明确本任务实际执行的三类单元（包、Phase、代码 Phase）均须在聊天原件中留证，仅 T009 单张卡不得判 pass；确无执行事件的 task-maker 单独在覆盖限制中记 incomplete（或由用户确认降为「结构指针+其余三类真实送达」的显式范围），不在同一份规格与 AC 内自相矛盾。

---

## 25. [major] requirements/phases/P1-intent-and-decision-records.md:133

**问题**：【方案成立吗】包六第 6 行（phase 设计、phase 执行、task 设计、审查与验收都必须读所属包的需求＋意图翻译表）与第 7 行（全流程七环以意图为核心）在 P1 中仅承接前两环，并将剩余环节挂给「owner=lead，P2/P3/P4 需求表补列并给 Task/AC」；但审读 P2、P3、P4 全文后，三卡需求表均未补列这两行，且「phase 设计（phase-maker）开工先读所属包需求＋意图翻译表」在全计划十张卡中完全没有落地动作与验收判据，形成需求静默漏接。（非删除类）

**建议**：最小修复：在 P4/T008（已修改 skills/phase-maker/SKILL.md 与 workflows/build-plan/steps.json）中补入 phase-maker 开工先读所属包需求＋意图翻译表的动作，并在 P2/P3/P4 需求表补列包6-行6/行7 对应承接行，消除 P1 悬空指针。

---

## 26. [major] requirements/phases/P7-gate-semantics.md:1088

**问题**：【验收可判吗】P7 的两道新门禁存在明确的假绿反例：其一，T019 的 check-phase-acceptance.mjs --final 只定义了机器行 pass↔0 与 fail↔非零的比对，未定义当 AC 行档位为 incomplete 或 unavailable 时 --final 应返回什么退出码，若按默认未命中失败退出 0，则全表 incomplete 的末验门仍会退 0 假绿（若退 1 又未在 V4-1..V4-9 给出预期与负例）；其二，T018 的 readiness.no-target 仅在整表级检查「所有机器探针 targets 都为空」，由于每张开工就绪表默认自带 git rev-parse --show-toplevel，只要保留该行，其余探针全写成无目标的 date +%s 仍可退 0 放行。（非删除类）

**建议**：最小修复：一是在 T019 明确 --final 遇到任一 AC 为 incomplete/unavailable 时退出非零（并具名列出未闭环 AC 编号，不与 pass 混淆），同时在 V4 补充对应负例；二是在 T018 明确排除全局环境探针（git rev-parse / node --version）后，至少一条任务目标探针须带非空 targets 与目标文件/锚点，或在就绪表标明哪些行是目标探针并逐行校验。

---

## 27. [blocking] requirements/phases/P10-contract-closeout.md:680

**问题**：方案成立吗？终末收口仍可接受用户对另一项风险的答复，使当前风险在未经授权的情况下被标成 accepted_risk。

**建议**：由 P7 的终末消费者写主补上对确认原件的风险对象和授权范围核验，由 P10/T035 补同对象通过、错对象拒绝的成对案例，并让 P6/T014 复读结果。

---

## 28. [major] requirements/phases/P8-execution-enforce.md:486

**问题**：方案成立吗？T022 把首卡读回设为 build-plan 第 1 步的完成证据，而同一条链要到第 6 步才产生首卡。新任务可能在第 1 步停住，无法到达生产首卡的步骤。

**建议**：第 1 步只核并记录收敛清单与同包五件。首卡在第 6 步生产后，由 build-code pre-dispatch 核验。用开工时没有首卡的干净任务根跑通这一顺序，再分别抽掉第 1 步输入和第 6 步产物。

---

## 29. [major] requirements/phases/P8-execution-enforce.md:384

**问题**：范围越界吗？P8/T023 把 P9 复盘和 P10 六列记录变成真实派发的拒绝条件，但计划把生产方排在 P8 之后。提前启用会阻塞后续正常派发，延后启用又缺一个具名动作验证真实链路。

**建议**：保留 P8 的消费实现，明确由哪一步在 P9 和 P10 的真实产物可用后启用拒绝，并由 T014 实跑一次派发及两次抽件负控。

---

## 30. [major] requirements/phases/P3-review-materials.md:362

**问题**：方案成立吗，验收可判吗？AC-REVIEW-001 承诺八处都实际进入审查。方向、PRD、代码 Phase 和代码终末四面只有候选接手人，P4/T008 的一次真实单元运行也只覆盖卡面或节面之一。

**建议**：为剩余各面在对应 Phase 指定实际承接任务和触发时点，记录该面进入 wh-review 后消费的身份及审查回传，并由 T014 逐面核对。范围需要调整时，回到 U-020 的承诺确认。

---

## 31. [major] requirements/phases/P4-review-rounds-and-roles.md:252

**问题**：验收可判吗？主会话可以先做一次真实派发，再自行写产物并复制本轮 brief 的单元、执行者和出处。现有两个负例均可被拒绝，而这份手写产物仍可通过设计中的三项核对。

**建议**：让下游消费平台回传或执行者受控发布记录，把实际交回的产物与本轮派发对应起来。增加「真实本轮 brief 已存在，但产物由主会话写成」的负控。

---

## 32. [major] requirements/phases/P2-pointer-dispatch.md:505

**问题**：验收可判吗？把某条需求的指针换成另一条真实需求的完整标题，匹配仍可成功，执行者却会拿到错误原话。

**建议**：复用上下文包已有的需求标识，核对目标节内的对应条目。加一例完整、可读、但属于另一条需求的指针，要求全量派发在生成 brief 前拒绝。

---

## 33. [major] requirements/phases/P6-parallel-goals-and-closeout.md:168

**问题**：验收可判吗？调度器可以始终只跑两个包，在交回一个后补一个，并满足现有的上限、并行和补位检查。只要第三个独立包已就绪，这种运行就没有兑现保持三个在跑的决定。

**建议**：让真实调度证据同时显示各时点的就绪队列。第三个独立包已就绪且有空位时，核对是否派出，并加入该包持续排队的失败样例。

---

## 34. [major] requirements/phases/P7-gate-semantics.md:372

**问题**：验收可判吗？一条本阶段真实但与当前 AC 无关的成功命令，可以提供非空输出、时间、判者和退出码，仍让末道门接受未执行的验收。

**建议**：把机器回执关联到该 AC 的已登记验收入口和本轮判定对象，加入两条 AC 交换真实成功回执的负控。

---

## 35. [major] requirements/phases/P9-cost-reflection.md:233

**问题**：验收可判吗？单行账本测试通过后，交接仍可能在多阶段账本上把最后一行的成本归到正在收口的另一阶段。

**建议**：让交接按正在收口的阶段及执行窗口选取账本行。验收追加两个阶段或同阶段两轮的不同读数，检查正确行被消费，并在本轮缺行时拒绝发布。

---

## 36. [major] requirements/phases/P6-parallel-goals-and-closeout.md:636

**问题**：验收可判吗？终验者按该行的证据清单即可合判 AC-CLOSE-001，却可能从未检查 P10/T038 的历史结账。终末证据和写入回执齐全时，错误的历史缺口归属仍可能漏过。

**建议**：T014 对 AC-CLOSE-001 消费 T035–T038 的结果，打开 P10 的逐行结账、缺口原件抽查和 R25 逐件落点。加入只抽走 T038 结账证据、其余收口证据完整的负控。

---

## 37. [minor] materials/01-decision_baseline.md:6

**问题**：风险覆盖吗？本包缺少独立索引，无法逐条核对基线摘录的原话来源，也无法据此确认每个 Phase 的回退、外部依赖和未覆盖项是否完整。

**建议**：由材料提供者补交现有的逐需求原话索引、逐 Phase 风险索引和用户答复原文索引，或在覆盖记录里保留对应的未���范围。

---

## 38. [major] materials/14-phase_index.md:13

**问题**：本轮审查包未随附 `requirement_index`、`phase_risk_index` 与 `decision_log` 三份可选索引，第三问（范围越界）与第四问（风险覆盖）在「P7–P10 是否承接包十五五十七处遗漏」「每 Phase 的失败后果、回退、外部依赖、不可逆动作与 owner」这些范围上只能答「无法判断」，而审查材料里只有决策基线摘要与各卡自述，摘要被当成原作使用就会让「已覆盖」的承诺建立在不可回读的转述上。索引把缺口压成一行覆盖限制，但没有把不可核对范围落到具体 Phase 与 AC 的判读位置，读者仍可能按卡头声明认为逐条已对齐。

**建议**：补三份可回读索引（R 编号→原件 ref；每 Phase 的失败后果、回退、外部依赖、不可逆动作、owner 与未覆盖项；用户答复原文位置），或在每张 Phase 卡与每条 AC 上逐条标注「未提供索引，本行按未核对」；补齐前把 P7–P10 与 R-001–R-068 的逐条落点记 incomplete，不写成已承接。（非删除类：补证，不删材料。）

---

## 39. [major] requirements/phases/P7-gate-semantics.md:72

**问题**：P7 把 `P6/T014` 写成自己的上游供件（交给它 `check-phase-acceptance.mjs` 与末验消费位设计），但同一套材料规定 T014 在 P10 交付之后才运行，规格也明写「P7 消费 P6 的设计供件 T011–T013，不消费 P6/T014」；按 P7 这句读，P7 的开工条件在自己与 P8–P10 全部完成之前不可能满足，第四问「新读者能否定位首个动作」在这里得到的答案是「等一个后置卡」，P7 会停在自己造的环上。P8 卡的未决事实又写该读取器「由 P7/T019 设计并交付」，三处说法互斥。

**建议**：把 P7 边界句改成「P7/T019 自产 `check-phase-acceptance.mjs`；P6/T014 只在 P10 之后读回」，删掉 T014 供件半句，并在索引 P7 行与 P8 未决事实里用同一句话描述这条边。（删除类：删掉互斥的旧供件句。）

---

## 40. [major] materials/02-draft_spec.md:191

**问题**：规格「背景与排除」写「不新增第十一个及以后的 Phase、检查器、指标、状态字段、公共命令」，而 P7 的交出里明确新增 `tools/cli/check-phase-acceptance.mjs`（公共 CLI 读取器）与 `runtime/task/step-coverage.mjs`、`runtime/task/stage-cost.mjs`；照排除句做的人会拒绝建这些文件，照交付句做的人又必须建，第三问「范围是否越界」因此没有唯一答案，而 AC-GATE-001、AC-ENFORCE-001 的证据全指向这个新读取器。P6 卡已经写成「除包七第 13 行要求的唯一最小读取器外，不新增检查器」，规格没同步这条例外。

**建议**：在排除句补一行具名例外：只允许 `check-phase-acceptance.mjs` 与两处 runtime 模块，写明消费者（T027/T028 与收口读取面）和「为何不能复用现有 check-stage-steps / stage-runtime」，并把该清单与「新增文件清单」逐条对齐。（删除类：删掉绝对禁令中与新证据冲突的措辞。）

---

## 41. [major] requirements/phases/P1-intent-and-decision-records.md:59

**问题**：P1 写「改动前：原则目录已有 8 条未提交」，并在写集里把 `specs/Principles/README.md` 标为 EXISTING、要求「不重建、不覆盖用户已写内容」，而决策基线记录的现场事实是「该目录当前不存在」，规格的全局写集又把它列进「第一批新增」；首改动作到底是校订 8 条还是新建文件，取决于哪一条前提为真，T001 的两条完成条件与 AC-INTENT-001「8 条齐三件」也就没有确定对象，新读者按卡做会先找一份可能不存在的文件。

**建议**：由 P1 写主开工前实读该路径一次并在卡上写死一种状态：存在则列出 8 条标题与未提交事实；缺失则把 T001 改成新建，并把「8 条」的来源改成原则条目清单或用户原话，同时改规格「新增文件清单」或改卡头之一。（非删除类：统一前提，不删条目。）

---

## 42. [major] requirements/phases/P5-summary-and-reflection.md:137

**问题**：AC-SUMMARY-001 的「通过」要求包、Phase、任务与代码 Phase 四类真实卡都含七节，但同一条 AC 的「环境与数据」写「未执行的类型不要求补发，也不算缺口」，P5 验收一更明写「本条判两件，不判『四类各有一份记录』」；按后两句判，四类里只跑过一类也能判通过，规格「一页看懂」里「四类单元都交七节总结卡」的承诺就永远不需要反例，承诺可能失败而验收照样绿。

**建议**：二选一并同批改到 Appendix A：要么把通过条件改成「本次执行过的类型各自合格，未执行类型逐类写 owner 与补证时点」，并删去「四类都含七节」的措辞；要么保留四类，把该类缺件写成 incomplete＋owner 而不是「不算缺口」。（删除类：删掉重复的第二套通过口径。）

---

## 43. [major] requirements/phases/P10-contract-closeout.md:75

**问题**：P10 要求「终末审查面的 required 多两项，审查包能真的要求它们（测试期望随 TCR 同步）」，但同卡非目标明写「不改 `tools/cli/`、`tests/`、`runtime/schemas/` 的任何字节」，写集只有三个文件，也没有任何 Phase 的具名任务承接那条测试期望；结果是 `stage-materials.json` 一变，冻结测试要么红着没人有权修，要么由写集之外的写者动手，与「冻结断言只记漂移、改动须走测试变更请求」直接冲突，第四问的失败恢复在这里没有 owner。

**建议**：给这条测试期望补一个具名承接：或在本卡写集加入该测试并写 TCR 与判者，或写进 P6/T013 的既有写集并同批改索引行与写序；两者都不做时须把该测试标成「已知红＋漂移记录」并写 owner 与恢复条件。（非删除类：补 owner，不删字段。）

---

## 44. [major] materials/03-acceptance_criteria.md:311

**问题**：AC-COST-001 的「通过」写「子面 2 的发布门已由 P9/T030 交付，按 pass／fail 判」，同一条 AC 的「恢复」又留「发布门写主未定时该子面记 blocked」，规格「实现设计」则写 `assertStageReflection` 发布门「本轮未闭环，记缺口」；判定者按任一句都能给出不同档位，而「任一子面 blocked 或 incomplete 时整条不判 pass」意味着这条 AC 的最终结论取决于先读到哪一句，第四问「失败恢复由谁负责」因此没有唯一答案。

**建议**：在 Appendix A 用一句话写死子面 2 的状态：已交付就给 P9/T030 的命令与证据路径和失败条件；未闭环就整条记 blocked 并写 owner，同时删掉规格 `:524` 的旧句或改成同一状态。（删除类：删掉互斥的旧状态句。）

---

## 45. [major] requirements/phases/P3-review-materials.md:177

**问题**：AC-REVIEW-001 的通过条件要求「八处身份声明都能到达真实审查动作」，但 P3 验收一把 build-prd 与 build-code/phase、build-code/terminal 三面写成「本卡不跑、未承接」，owner 只写「候选 owner＝`lead`（在 P7–P10 中指定首个产出代码 diff 的 Phase）」，没有任何 Phase 或 Task 具名承接；这三面不会产生真实审查动作，AC 只能永久 incomplete，而规格追踪表仍把 R-014、R-043、R-045 记在 AC-REVIEW-001 名下，第三、四问在「谁补、什么条件可恢复」上都没有答案。

**建议**：给这三面各写一条具名 Task（最小动作可只是真实建包加一次真实审查）与判者，或明确写「本轮三面不判」并把 AC-REVIEW-001 的通过条件收窄到「本任务有具名 Task 的面」，同时把未承接三面列进覆盖限制与 owner 恢复条件。（非删除类：补 Task 或收窄判据。）

---

## 46. [major] materials/01-decision_baseline.md:75

**问题**：范围越界吗与方案成立吗均无法完全成立：本轮审查包未提供 requirement_index、phase_risk_index 与 decision_log 原件，且新增的 P7–P10（R-068，共 23 张 Task、4 条 AC、19 份新测试与多处新 CLI/runtime 模块）在决策基线中缺少可核对的用户授权原文。R-068 仅标注“上下文：U-001、本轮指令”，但 U-001 原文只涉及以复杂路线启动任务和建 worktree/todo，未授权把前五任务 57 处机制扩进本任务；同时规格正文将遗漏数写成“一百八十余处”，与包十五的“五十七处”不一致。若未经真实用户原话确认就直接实施 P7–P10，会导致范围在无授权依据下翻倍扩张。

**建议**：非删除类（simplicity-guard P0 必要性核验）：由本轮 build-plan 材料提供者与主会话补齐可回读的 decision_log 原件、requirement_index 与 phase_risk_index，在决策日志补登授权 P7–P10 的真实用户答复 U 编号并统一 57 处口径；在取得真实用户确认前，更小可行替代是仅按已确认的 P1–P6（U-001 至 U-038）推进，将 P7–P10 拆出或暂停实施。

---

## 47. [blocking] materials/02-draft_spec.md:578

**问题**：范围越界吗与风险覆盖吗同时不成立：全局规格（spec.md）和 Phase 索引（14-phase_index.md）的写集与跨 Phase 共享写序和 P4、P6、P8 物理 Phase 卡严重脱节，多个真实共享文件未登记或写序错误。具体而言，P4 实际修改并新增 10 份未列进 spec/index 的文件（含 CONSTITUTION.md、AGENTS.md、docs/standard-workflow.md、review-policy.mjs、check-stage-steps.mjs 及 4 份测试），P8 正文与任务卡实际触达 15 份以上未列进机器写集的文件（含 stage-runtime.mjs、spec.md、decision-log.md、build-plan/steps.json、phase-template.md），P6/T012 也写 spec.md 与 phase-template.md 却漏列于 spec.md 的 P6 写集。若实施者或调度者按 spec/index 排共享文件串行顺序，会导致 stage-runtime.mjs、spec.md、AGENTS.md、docs/standard-workflow.md、build-plan/steps.json 与 phase-template.md 发生静默覆盖，直接触发规格自身列出的风险 2。

**建议**：非删除类：以各物理 Phase 卡的真实任务写集为唯一来源，一次性重算 materials/02-draft_spec.md（:578-738、:865）与 materials/14-phase_index.md（:27-33、:46）的写集与共享写序，补全 stage-runtime.mjs（P7/T018 → P8/T022,T025 → P9/T030）、AGENTS.md（P1/T001 → P4/T008）、docs/standard-workflow.md（P4/T007–T008 → P6/T013 → P7/T019）、spec.md（P6/T012 → P8/T028 → P10/T037）、build-plan/steps.json（含 P8/T022）及 phase-template.md（P6/T012 → P8/T027）；并清除 P7/P8 将自身 Phase 计划卡列入代码写集的自写声明。

---

## 48. [blocking] requirements/phases/P7-gate-semantics.md:421

**问题**：风险覆盖吗与验收可判吗不成立：P7 新增的两条强门禁规则与前序 Phase 卡自身设计直接冲突，且 P5/T009 的版本断言在 P4 之后会假绿。第一，P7/T019 默认开启 --reject-string-gates，规定任何含 node -e 且带 includes(、=== 数字 或中文字面匹配的门命令一律判 string-gate 退 2，这会直接拒收 P5/T009 与 P5/T010 的 inline 门禁命令；第二，P7/T018 规定 0 字节 stdout 的就绪探针一律判 readiness.empty-output 非零，会直接打断 P1 开工就绪表的 test -f 探针；第三，P5/T009 的 inline 断言仅检查内核版本 kv!=='1.1.0'，而 P4/T007 已先行升版，导致 P5 漏升版时断言依然通过。

**建议**：删除类（simplicity-guard P0/P2）：删除 P7/T019 中一刀切的 --reject-string-gates 词法拦截，或将其范围限定为仅拦截无回执的纯文件字符串终门而不误杀结构契约断言；将 P1:104 的 test -f 探针替换为有非空输出的只读命令（如 shasum -a 256 skills/task-breakdown/SKILL.md）；将 P5/T009 的版本断言改为相对开工前记录的 P4 基线版本递增，并同步修正 spec.md:869 对 T010 RED 的描述。

---

## 49. [major] requirements/phases/P9-cost-reflection.md:417

**问题**：风险覆盖吗与方案成立吗不成立：P7–P10 之间的跨 Phase 生产—消费接口存在多处断链与冲突，直接导致 AC-COST-001 按自身通过条件在当前 10 个 Phase 内无法闭环。最关键的是，P9/T034 把写卡三原件与成对失败的读取面推给“P10 卡写主”并把 AC-COST-001 子面 6 标为 blocked，但 P10（T035–T038）完全没有该任务且禁止修改 tools/cli 与 phase-template.md，使子面 6 永久 blocked，违反 WR001“不可能判为通过的验收就是错验收”硬规则。此外，P8/T026 与 P9/T032 约定的交接指针路径不一致，P9 内部对子面 4 是否 blocked、spec.md 对 T030 发布门是否闭环、P7/T021 与 P9/T031 是否复用 evaluateStageCost、以及 P8 对 unobtained 拒绝落点归 T023 还是 T026 均互相矛盾。

**建议**：非删除类：在开工前统一锁定四处跨卡接缝——① 对 P9/T034 的写卡读取面，明确二选一：要么在 P8/T027（已改 phase-template.md 与 dispatch.mjs）补入调用 readAuthoringOriginals/verifyProblemPair 的动作，要么将该子面从 AC-COST-001 的本任务通过条件中移除并单列为延期；② 统一 P8/T026 与 P9/T032 的交接指针路径（统一用 quality/evidence/p9/<stage>-handoff.json 或 handoff/<stage>-handoff-envelope.json 之一）；③ 修正 spec.md:524 与 P9:421 的过期缺口句，使其与 P9/T030、T032 的实际交付一致；④ 明确 P9/T031 是否调用 P7/T021 的 evaluateStageCost，并在 P8 中把 unobtained 校验统一落到 T023。

---

## 50. [major] materials/02-draft_spec.md:193

**问题**：范围越界吗不成立：P7–P10 引入了大量新 CLI、新 runtime 导出、新回执文件与历史迁移机制，直接违背规格自身“不新增检查器、公共命令、公共 runtime 接口、持久状态、兼容分支，不迁移历史任务”的既定边界，也违背用户 U-018、U-029、U-030 反对过度工程化和新增载体的原则。特别是 P9/T031 为保留一个已关闭历史任务（任务三）的 7 行人写摘要，新建了带文件锁、create-only notes、sha256 校验、冲突重试与三组新 CLI 参数（--migrate/--read/--phase-card）的迁移引擎；P7/T019 新建独立 CLI check-phase-acceptance.mjs 而非复用现有 run-checks.mjs；P8/T023、T025 在 P2 刚收窄为纯指针校验的 dispatch.mjs 上叠加 7 个以上必填字段与按角色写 dispatch-receipt.json，把窄入口膨胀成重型总控。

**建议**：删除类（simplicity-guard P0/P1/P2）：① P0 删除 P9/T031 的历史摘要迁移引擎（--migrate、notes、冲突重试），严格遵守 spec.md:195“历史任务只读不迁移”，仅让 --record 对非表头旧文件明确报错并保持历史只读；② P1/P2 将 P7/T019 的六件与 AC 读回并入既有 tools/cli/run-checks.mjs（stage-content-contracts.mjs），不新增第二套检查 CLI；③ 将 P8 对 dispatch.mjs 的扩权收敛到现有 upstream_evidence / 必要输入检查，不新增 dispatch-receipt.json 载体；若确需保留任一新增公共 CLI/runtime 接口，须先更新 spec.md:193,738,781 并取得用户确认。

---

## 51. [major] materials/02-draft_spec.md:849

**问题**：范围越界吗与风险覆盖吗不成立：规格明文限定本任务获批可改的冻结断言只有 P1 的 3 份测试文件，且“不能用上述批准扩大范围”，但 P4/T007、P7/T016–T020 与 P10/T035 共计划修改 8 份未获批的既有契约测试。更严重的是，同一计划内对未获批 TCR 的执行顺序互相矛盾：P7/T017 指示先改生产实现把 4 条既有冻结断言跑红再提交 TCR，而 P10/T035 规定“先改 JSON 再补 TCR 均判失败”，未批前必须冻结生产字节与测试字节。新读者实施时无法判断应遵循哪套顺序，且一旦未获批 TCR，P4/P7/P10 的对应门禁将长期挂红或停摆。

**建议**：非删除类：在 build-code 开工前，由主会话一次性收拢 P4（2 份）、P7（5 份）、P10（1 份）共 8 份受影响冻结测试的 TCR 清单并走完独立审查与用户批准，或按 R-067 统一明确“先批后改”（与 P10/T035、P1/T002 一致），删除 P7/T017:917 先改实现跑红冻结测试的冲突步骤，并同步更新 materials/02-draft_spec.md:849-853 的批准范围说明。

---

## 52. [major] requirements/phases/P9-cost-reflection.md:665

**问题**：风险覆盖吗不成立：沿 P6、P8、P9、P10 正文追踪新读者的首个可执行命令与门禁命令时，存在三处直接导致命令报错、漏测或读到过期基线的硬编码错误。第一，P9/T032 的 RED/GREEN 门禁命令写的是 tests/integration/p9-build-code-closeout-handoff.test.mjs，而 P9 自身写集、文件级 gate_cmd 与 spec.md 声明的文件名均为 .node-test.mjs，新读者直接执行 T032 门禁命令会触发文件不存在的 setup 失败而非目标 RED；第二，P8 文件级 gate_cmd、正文验证命令与写集表均漏掉了第 7 份测试 tests/contract/p8-unit-reflection-dispatch.test.mjs，导致 Phase 级门禁漏跑 P9 消费侧测试；第三，P6、P8、P9、P10 在首卡就绪命令及 T036 门禁命令中硬编码了静态提交哈希 --commit=d148b0b2a7325a430bdff280de9b1991d06115b1，前序 Phase 一旦提交即与当前 HEAD 失配。

**建议**：非删除类：三处均做最小原地修正——① 将 requirements/phases/P9-cost-reflection.md:665 与 :687 的 .test.mjs 改为 .node-test.mjs（与 :390、:448、:814 一致）；② 在 requirements/phases/P8-execution-enforce.md:380、:412-417 与 :734-735 补齐 tests/contract/p8-unit-reflection-dispatch.test.mjs；③ 将 P6:124、P8:202、P9:110、P10:155,648,856 中的硬编码 SHA 替换为 $(git rev-parse HEAD)。

---

## 53. [major] requirements/phases/P2-pointer-dispatch.md:502

**问题**：风险覆盖问未成立。第二份暂存件写入失败的测试无法验证发布中途失败时旧三件是否仍可用，也无法发现执行者在回滚前读到新旧混批。

**建议**：由 T004 写主明确三个产物的共同发布点。复用现有交接入口，在三件齐备后一次切换执行者所读的批次，再从第二件发布失败和发布中读取两个场景验证旧批可读、没有混批、重试后新批可读。

---

## 54. [major] requirements/phases/P3-review-materials.md:362

**问题**：风险覆盖问未成立。AC-REVIEW-001 需要八处到达真实审查动作，T015 只跑两处。方向、PRD 和两个代码面都还依赖候选负责方，两个单元面也需要实际派发命中相应类型，末验可能只能持续记录未闭合。

**建议**：由主会话把剩余六面的首次真实调用和证据归入已有任务，逐面写清触发数据、命令和交回条件。确认本任务不会产生某个面所需真实材料时，保留该分面未完成，并由用户决定是否调整验收范围。

---

## 55. [major] requirements/phases/P7-gate-semantics.md:1280

**问题**：范围越界问未成立。T021 将已有成本读数的阶段也置于新的收口拒绝条件下。达到软阈值却没有拆分理由，或超过硬阈值却没有绑定窗口的确认，都会让收口步骤被判未留痕。

**建议**：先将四支预算结果作为成本读回信息。按包十五的决定拦截缺少真实读数或步骤留痕的情况。若要让预算阈值另行阻断收口，请主会话确认触发条件和恢复责任后再写入门禁。

---

## 56. [major] requirements/phases/P8-execution-enforce.md:611

**问题**：风险覆盖问未成立。T026 依赖 P9 发布结构化交接文件才能让收口正例通过，但 P9 没有任务交付该文件。即使 P9 的阶段复盘、成本账本和发布门各自通过，真实 `task-close` 仍可能缺少 T026 必读的输入。

**建议**：由 T026 和 T030 写主沿用同一个交接出口。能从该出口读取所需字段时，让 T026 直接消费其原件。若确需结构化文件，把生成动作、字段来源与失败恢复落到 T030，并在 AC-ENFORCE-001 末验用一次真实发布结果跑正例，再抽掉一件跑拒绝路径。

---

## 57. [major] requirements/phases/P9-cost-reflection.md:423

**问题**：方案成立问和风险覆盖问未成立。T034 能声明写卡证据并在 store 校验补录件，但真实写卡动作仍可绕过该校验。按当前分工，交完 P10 后 AC-COST-001 的该分面仍会阻塞。

**建议**：由主会话在现有写卡入口指定唯一写主，让它在写卡前调用 `readAuthoringOriginals` 和 `verifyProblemPair`。用同一真实入口验证完整执行证据可写卡，补录证据退 `AUTHORING_EVIDENCE_BACKFILLED` 且不落卡，再将原件交 T014。

---

## 58. [major] requirements/phases/P6-parallel-goals-and-closeout.md:636

**问题**：验收可判问未成立。T014 的 AC-CLOSE-001 消费清单偏向风险字段和交接证据，漏读 T038 的二十五行结账首判。合同字段和交接证据齐备时，末验仍可能漏掉无执行方的历史缺口或没有实际任务承接的交叉项。

**建议**：让 T014 直接消费 T038 的二十五行结账表、五条原文抽查和 R25 逐件承接回读，并按 AC-CLOSE-001 原判据落结论。增加一个结账行缺执行方的反例，确认合同字段齐全时该 AC 仍不能通过。

---

## 59. [minor] materials/14-phase_index.md:14

**问题**：范围越界问和风险覆盖问存在覆盖限制。当前包无法逐条核对 R-001–R-068 的原文与答复落点、P1–P10 的风险与恢复责任，以及基线摘要是否忠实于已确认决定。

**建议**：由本轮材料提供者补交可回读的 `requirement_index`、`phase_risk_index` 和 `decision_log`，再对照各 Phase 正文逐项核对。

---

