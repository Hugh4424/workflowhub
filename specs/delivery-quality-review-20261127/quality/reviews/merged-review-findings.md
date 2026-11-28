# 合并审查 findings（83 条）
状态：available-with-failures｜dispatch：dispatched｜outcome：partial
按严重度：blocking 11、major 65、minor 7

## 1. [minor] manifest.json:8

**问题**：非删除类。原始答复与逐 Phase 风险相关的审查问题只能部分回答：本包未提供 requirement_index、phase_risk_index 或 decision_log，不能把决策基线摘要当作已经核对原始需求 ref、用户答复原文位置及各 Phase 风险登记。

**建议**：补充这三个索引，或在 context_map 提供一致的同名段；至少应能回读原始需求 ref 与 sha256、用户答复位置，以及每个 Phase 的失败后果、恢复、依赖、不可逆动作、owner 和未覆盖项。

---

## 2. [major] materials/03-acceptance_criteria.md:261

**问题**：非删除类。AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 没有“验证、通过、失败、证据”四项完整判据，独立验收者无法仅从唯一验收权威判断怎样算成功或失败。各 Phase 的局部测试即使变绿，也不能补出全局承诺的通过条件。

**建议**：为这四条 AC 补齐四个标签，并像前十四条一样补足执行者、资源、判定时点、恢复和证据类型；不要依赖 Phase 卡代替 Appendix A 的唯一判据。

---

## 3. [major] requirements/phases/P6-parallel-goals-and-closeout.md:375

**问题**：非删除类。T014 把全 AC 分母固定为 14，但当前 Appendix A 已有 18 条 AC，AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 没有进入全 AC 表。最终验收可以在 R-068 的四组新承诺未逐条判定的情况下声称覆盖完整。

**建议**：把四条新 AC 加入 T014 的逐条首判和证据消费表，并明确 P7–P10 交回后才执行最终 T014；同步更新规格中的六阶段旧叙述、Appendix B 和“不新增第七个 Phase”的过期非目标。

---

## 4. [major] materials/14-phase_index.md:22

**问题**：非删除类。索引中的 P7、P8 写入集没有覆盖当前 Phase 卡的真实改动，且 P8 还列入卡内明确禁止改写的 phases/index.md。独立实施者无法据此确定完整授权写面，差异核对可以只检查缩水的子集而漏掉未登记改动。

**建议**：按当前卡重建 P7、P8 索引行，纳入实际 runtime、CLI、工作流和测试路径，并移除 P8 的 phases/index.md；同时核对全局写集，使索引不再只作不完整的推荐清单。

---

## 5. [major] requirements/phases/P2-pointer-dispatch.md:266

**问题**：非删除类。AC-DISPATCH-001 的验收 B 要求同一 Vitest 命令退出 0，同时要求行号指针用例显示“×”。在 Vitest 中“×”表示测试失败，通常会使套件非零退出，因此这条通过条件自身不可同时成立。

**建议**：把“行号指针被拒绝”写成测试内的断言并显示通过；标题稳定和行号拒绝两个用例都应为绿色。若要直接观察 CLI 失败，则在测试内断言其退出码，而不是要求测试套件出现失败用例。

---

## 6. [major] requirements/phases/P3-review-materials.md:959

**问题**：非删除类。T006 将六面意图材料及代码两面的 raw_requirement、意图位改成必填，缺失直接报 MATERIAL_INCOMPLETE；这与 AC-REVIEW-002 要求的“可选缺料形成覆盖限制、不得新增必填门或代码阶段门”相反。测试可以因拒绝缺料而变绿，但承诺的缺料建包与覆盖报告行为已经失败。

**建议**：恢复这些材料位的可选语义；缺料变体应生成对应面的覆盖限制，且不得伪造代码 finding 或阻断代码阶段。保留现有真正必需的卡、节和代码原始输入校验，并增加缺料而非必填拒绝的负控。

---

## 7. [major] requirements/phases/P4-review-rounds-and-roles.md:251

**问题**：非删除类。AC-ROLE-001 的负控只覆盖“没有 origin”的手写产物，主会话只要复制一个真实 brief 的 origin 到手写同形产物，仍可通过下游验收。于是测试全绿也不能兑现 R-046 所要求的“未使用单元技能就做不下去”。

**建议**：让下游把 origin 解析到实际 dispatch 产出记录，并核对当前单元及产物归属，增加复制或伪造有效 origin 的负控；若只能保留文本声明，就必须缩小 AC 和成果声明并取得用户明确决定，不能宣称结构强制已成立。

---

## 8. [major] requirements/phases/P7-gate-semantics.md:223

**问题**：非删除类。T016 为全 N/A 阶段增加 lead 批准后退 0 的例外，但 R-068 与 AC-GATE-001 承诺“只有全部步骤有留痕才退 0”。全 N/A 显然没有全部留痕；不进 pass_set 并不能消除进程门禁已经放行这一行为差异。

**建议**：删除该退 0 例外，保持全 N/A 非零并单独报告原因；若确需合法例外，必须先取得用户对 AC-GATE-001 的明确改判，再同步修改基线、验收和负控。

---

## 9. [major] requirements/phases/P7-gate-semantics.md:1027

**问题**：非删除类。T019 的全 AC 读取器强制每行提供 argv、exit_code、stdout_ref，并用 pass 与退出 0 对应；但现有多条 AC 明确是“只能人读”。诚实的人读证据会因此被拒，或者验收者被迫增加无意义命令来证明绿色，仍不能证明用户效果。

**建议**：按判定方式支持不同回执：机器验收读命令与退出码，人读验收读独立判者、原始读回和具体反例，外部不可用保留原失败。增加一条纯人读正例及缺独立判者的负例，不要对人读 AC 套用 pass↔exit 0。

---

## 10. [major] requirements/phases/P7-gate-semantics.md:1099

**问题**：非删除类。T019 的第 16 项检查要求 `## 包级覆盖镜头` 节体非空且能判漏包，而 P3/T005 已明确删除该节。P3 正确落地后，P7 的最终门会对符合新设计的材料必然报错，跨 Phase 验收无法同时通过。

**建议**：把第 16 项检查改指 P3 新的统一覆盖正文和漏包反例，不要恢复已删除的旧标题；用 P3 落地后的真实 wh-review 结构重写该 fixture。

---

## 11. [major] requirements/phases/P8-execution-enforce.md:526

**问题**：非删除类。T023 无条件要求上一批问答非空且存在复盘；首次单元或本无歧义的单元没有这些历史输入，因此永远无法首次派发。该设计会逼迫执行者编造问答与复盘，也违背 R-060 所述“没歧义就直接完成”的路径。

**建议**：复用现有步骤声明增加可判定的首次单元与无提问路径：首次单元允许没有上一单元复盘，当前确实无提问时允许空的问答批次并记录事实；一旦存在相关批次或前一单元，缺件仍必须拒绝，并保留隐瞒缺件的负控。

---

## 12. [major] requirements/phases/P9-cost-reflection.md:697

**问题**：非删除类。T033 只强制收据的 argv、cwd、exit_code、started_at，并把 dispatch_id、written_at、receipt_kind 留作可选；计划还明确承认改标为 capture 的收口 readback 会放行。测试即使变绿，包十五第 11 行所禁止的补录证据仍会被当作执行时证据。

**建议**：在写入时强制真实的 dispatch_id、written_at 与 receipt_kind，并和实际派发及捕获记录对账；把“改标 readback”列为必须拒绝的验收用例，同时落实 P7 的消费调用后才能判 AC-COST-001 该子面。

---

## 13. [major] requirements/phases/P9-cost-reflection.md:541

**问题**：非删除类。T030 只改交接合同和 reader，缺复盘时 appendRecord 仍可发布，阶段行七项也没有生产者。实现真正拒发所需五项工作只交给未指派的 lead，没有进入任何 Task，因此 AC-COST-001 和包十五第 10 行无法靠当前计划兑现。

**建议**：在 P9 或后续 Phase 增加具名 Task，明确 stage-runtime handoff 入口、发布前 assertStageReflection、七项生产者、直写旁路及零单元语义的实现文件与测试；缺复盘不能发布必须成为完成前的真实负控。

---

## 14. [major] requirements/phases/P10-contract-closeout.md:234

**问题**：非删除类。T035 把顶层 user_reply 设为终末材料必填项，却承认没有任何消费者，验收也排除顶层与条目 reply 的同源检查。顶层答复与 risk_acceptances 条目来自不同确认时，现有正例仍可能闭合，风险接受所要求的真实用户答复无法得到验证。

**建议**：在 terminalAssessmentQuality 或现有收口消费者中实现顶层与条目 reply、reply_ref 的同源校验，并加入不一致反例；若条目级信息已足够，应经明确决定删除冗余必填字段，而不是保留无读者的必填项。

---

## 15. [major] requirements/phases/P10-contract-closeout.md:699

**问题**：非删除类。T035 一处指示先修改 stage-materials.json 再提 TCR，却同时声称 TCR 未批前 JSON 与断言都没动；后文又要求 TCR 先改期望再改 JSON。独立实施者无法确定合法顺序，可能先改合同再补审批，破坏冻结断言变更的证据链。

**建议**：统一为唯一顺序：先提交 TCR 和独立审查，取得批准后由授权写者修改合同与测试；未批准时两者都保持原字节并保留当前失败。删除与此顺序矛盾的“先追加三项”指示。

---

## 16. [major] materials/02-draft_spec.md:352

**问题**：第一问「方案成立吗」在这里答不出：规格的阶段大纲写「六阶段沿用用户已确认大纲，不重新切分方向」，排除项又写「不新增第七个 Phase」，但规格追踪表第 678 行起已经列出 P7/T016 等任务，索引第 11 行也以 P1–P10 作整合权威。按大纲施工的实现者只会做六个 Phase，P7–P10 承载的五十七处遗漏要么被判成未批准的扩范围，要么整批漏做，R-068 的承诺无法兑现。

**建议**：在规格里二选一并写死：把 P7–P10 并入 P1–P6 的任务，或取得用户对十阶段的确认后同时改第 352 行的大纲与第 193 行的排除项；索引第 11 行只在规格定稿后宣称 P1–P10。

---

## 17. [major] materials/14-phase_index.md:22

**问题**：方案成立吗这一问答不出唯一顺序：索引把 P7 的依赖写成 P6、消费者写成「P6/T014 末验」（第 22–25 行），而 P6/T014 的动作要求先读 P7/T019 交付的 check-phase-acceptance.mjs，并写「读取器未交 → 该行记 incomplete，owner=P7」（P6 第 1195 行）；四条新 AC 又规定判定时点在各 Phase 实施后（Appendix A 第 262、269、276、283 行）。末验要么在 P7–P10 实施前就做，AC-GATE/ENFORCE/COST/CLOSE 只能记 incomplete 或不被判定；要么等 P10 之后做，此时「P7 依赖 P6」不成立。结果是最需要证据的四个承诺在末验里既不失败也不被判到，等于假绿。

**建议**：把 T014 移出 P6、作为 P10 之后的收口任务；或在索引里把 P7–P10 的依赖改成「P6 设计件」并把 T014 标成后置末验。只保留一种顺序，并同批写进 P6 卡与索引。

---

## 18. [major] materials/14-phase_index.md:22

**问题**：索引不足以决定落盘顺序：它声明写序按文件算（第 5 行），但 P7 行只列 7 个路径，P7 卡的修改清单还包括 runtime/task/step-coverage.mjs、tools/cli/run-checks.mjs、tools/cli/stage-runtime.mjs、runtime/task/delivery-claims.mjs、tools/cli/check-delivery-claims.mjs、skills/stage-reflection/SKILL.md 与六个新建文件（P7 第 586–609 行）。P10 卡称索引行含 runtime/stage/stage-content-contracts.mjs，第 25 行却没有；P9 行用 workflows/*/steps.json 通配，而 P9 卡实际首改 build-code 与 build-plan 两份步骤表。按索引排期时这些共享文件的写者不可见，后写者可以覆盖先写者，AC-PARALLEL-001 要求的真实写集也就判不出来。

**建议**：用每张卡的写集生成索引行，并在索引校验里加一条「卡内路径必须出现在本行」；P9 的通配改成具体文件，P10 行补 stage-content-contracts.mjs，P7 行补齐代码与测试路径。

---

## 19. [major] requirements/phases/P7-gate-semantics.md:609

**问题**：方案成立吗这一问不成立：规格写「CONSTITUTION.md 只由 P4/T007 按 R-024 实际改判 F4／Q3」（spec 第 613 行），P7 却把 CONSTITUTION.md 列进修改清单，由 T019「在同一规则对应的条里加一句」（P7 第 609、613 行）。用户只批准改 F4／Q3 两条，这一句是未经确认的宪法加条；同一文件同时存在 P4/T007 与 P7 两个写者，索引只登记 P7（第 22 行，P4 行第 19 行没有该文件），批准的改判可能被另一写者覆盖或在无排序下冲突。

**建议**：把该门禁句落到 docs/standard-workflow.md 或 P7 自己的方法正文；若确需进宪法，先取得用户确认，并在索引里把 CONSTITUTION.md 归给唯一写者、写明 P4→P7 的先后。

---

## 20. [major] materials/03-acceptance_criteria.md:260

**问题**：第二问「验收可判吗」不成立：Appendix A 开头承诺每条承诺写清验证、通过、失败并留下证据，但 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001（第 260、267、274、281 行）只写到「谁判」就结束，没有通过、失败、证据、恢复。唯一可判的通过条件因此落在 P7–P10 卡里（如 P7 第 156 行「AC-GATE-001 的判决是六组全部通过才通过」），而 Appendix A 第 362 行明写「Phase 卡引用同号验收，不另写通过条件」。两处并存时交付者可以挑较弱的一份过审：AC-ENFORCE-001 第 271 行允许「各一条真实拒绝或真实读回」，六份自写读回就能通过，而「读不到就走不下去」从未被拒绝路径验证。

**建议**：在 Appendix A 为四条 AC 补齐通过、失败、证据与恢复四段（AC-ENFORCE 至少要求每个机制一条真实拒绝，不接受只用读回替代），P7–P10 卡只留指针并删掉本地的通过条件。

---

## 21. [major] materials/03-acceptance_criteria.md:44

**问题**：第二问不成立：AC-INTENT-002 的通过条件是「执行路径先于调研」，验证方法是「沿两类路线走到翻译步」（第 42 行），证据是步骤卡片投影（第 51 行），都只判步骤表顺序。P1 卡自己在需求表里把「翻译必须在拆包之前完成」标成「本轮未兑现」（第 125 行），包6-行5 同样「本轮未兑现」（第 131 行）。于是步骤表改绿、本任务真实的拆包仍未先翻译也能判过，正是包六「写进文档不等于会有人读」的复现。

**建议**：在 AC-INTENT-002 的通过条件里加一条真实运行：本轮至少一条进入拆包的需求在调研前完成翻译并取得确认，证据是需求行与调研原件的时间先后；做不到就把该项记覆盖限制，不用步骤投影判过。

---

## 22. [major] requirements/phases/P1-intent-and-decision-records.md:132

**问题**：第一问不成立：P1 把包6-行6/7/9/10/11 标成「部分未兑现」，把剩余部分交给「owner P2/P3/P4」（第 132–137 行），但三张卡的需求表分别只抄包十（P2 第 34 行）、包三/包五/包十一（P3 第 26 行）、包四/包九/包十一（P4 第 31 行），没有这些行，Appendix A 也没有对应判据。被用户答复过的「phase 设计、phase 执行、task 设计、审查与验收都必须读所属包需求＋意图翻译表」因此没有任何 Phase 或 AC 认领，验收时可以整项缺席而不被发现。

**建议**：在 P2/P3/P4（或 P6）的需求表里显式列出这几行并给出承接 Task/AC；或把剩余部分改成有具名 owner 与恢复条件的覆盖限制，不要留「owner P2/P3/P4」的空指针。

---

## 23. [minor] materials/14-phase_index.md:11

**问题**：覆盖限制无法补核：本次 packet 没有 requirement_index、phase_risk_index 与 decision_log 三个可选索引，索引第 11 行却宣称 P7–P10 承接「五十七处遗漏」。因此 R-001–R-068 是否逐条落进 Phase、每个 Phase 的失败后果、回退/恢复、外部依赖、不可逆动作、owner 与未覆盖项是什么，都无法按声明核对，只能依赖各卡自述；未提供不等于已核对。

**建议**：补一份 requirement_index（R 编号→Phase/Task/AC）与 phase_risk_index（每 Phase 的失败后果、回退、外部依赖、不可逆动作、owner、未覆盖项）；补不出时把索引第 11 行的承接声明降为覆盖限制并写清无法核对的区间。

---

## 24. [blocking] materials/03-acceptance_criteria.md:261

**问题**：【非删除类】问 2（验收可判吗）与问 1（方案成立吗）不成立：唯一验收权威 Appendix A 中的 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 全部缺失「验证：」「通过：」「失败：」「证据：」四项判据，同时 spec.md 未整合 R-068（包十五）与 P7–P10 的需求、场景、PFACT 和全局设计，且仍保留「不新增第七个 Phase」禁令。反例：实施者只要满足单卡的局部命令退 0，即可在 Appendix A 无可证伪失败条件的情况下声称四条 AC 通过，而包十五要求的 57 处审计遗漏并未真正闭合。

**建议**：在 materials/02-draft_spec.md 与 Appendix A 中为 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 补全非空的「验证：」「通过：」「失败：」「证据：」及成本/恢复项；同步补齐需求 15–18、对应 SCN/PFACT（消除 PFACT-012–014 冲突并定义 PFACT-015），将有效来源扩展至 R-068 并更新「不新增第七个 Phase」与 P7–P10 全局写集/依赖设计。

---

## 25. [blocking] materials/14-phase_index.md:22

**问题**：【非删除类】问 1（方案成立吗）与问 4（风险覆盖吗）不成立：Phase 索引与各卡对 P6 与 P7–P10 形成循环依赖，导致计划无法按声明顺序执行并完成末验。P7 声明依赖 P6、P8 依赖 P7、P9 依赖 P8、P10 依赖 P9，同时四张卡的消费者均为「P6/T014 末验」；而 P6/T014 把核验 P7/T019 读取器、P7 步骤门退出码及 P7–P10 四张卡的验收证据列为自身完成条件。反例：先做 P6 则 P6/T014 因 P7–P10 未交而必然停在 incomplete；先做 P7–P10 则违反索引与 P7 卡的「依赖：P6」前置。

**建议**：解除循环依赖（二选一）：把 P7 的依赖改为仅依赖其真实读取的上游（如 P1 及 P6/T012 的模板设计），并将全任务末验 T014 移出 P6 成为位于 P1–P10 之后的独立终末收口阶段；或者明确拆分 P6 生产与终末验收的先后边界，使依赖图为有向无环图，并同步更新 P6 卡的 AC 分母（当前仍写 14 条）与各卡依赖字段。

---

## 26. [blocking] requirements/phases/P3-review-materials.md:959

**问题**：【非删除类】问 1（方案成立吗）与问 2（验收可判吗）不成立：P3/T006 要求把六个阶段面的意图翻译位与原则核对结论位、以及代码两面的 raw_requirement 与意图位改为必填并在缺失时报 MATERIAL_INCOMPLETE，直接触发 AC-REVIEW-002 的明确失败条件「缺意图被设成新必填门或代码阶段门」，且与 spec.md 全局接口及 P3 卡自身验收/STOP 口径自相矛盾。反例：按 T006 实现后，T006 自身单测全绿，但代码审查在缺少意图或原话时会被新必填门阻断，违背 spec 承诺的「可选＋写覆盖限制」。

**建议**：修改 P3/T006（:959-966），保持六面及代码两面的意图、原则结论与 raw_requirement 为可选材料位；缺失时只按面写入覆盖限制并阻止标 pass，不设为必填阻断门，使动作段与 AC-REVIEW-002、spec.md:628 及 P3:244,1175 一致。

---

## 27. [major] requirements/phases/P3-review-materials.md:962

**问题**：【删除类】问 1（方案成立吗）不成立：P3/T006 仍为细节、计划、代码三面新增五列「意图→交付→证据→谁看→删掉哪条会红」对账位并要求「只留位不填行或某列为空记看不全、判不合格」，这直接违背用户在 U-018 中明确否决该设计的答复，属于已否决能力的范围回流（simplicity-guard P0：缺必要性应删）。

**建议**：删除 P3/T006 与验收 2 中新增「五列对账位」及「留空报看不全/判不合格」的实现与验收要求（P3:148,252-254,747-748,962-964,971-972），改为在包5-2 处按 U-018 标注作废/不承接，直接复用既有原始需求与意图材料判兑现。

---

## 28. [blocking] requirements/phases/P9-cost-reflection.md:404

**问题**：【非删除类】问 1（方案成立吗）与问 2（验收可判吗）不成立：R-068（包十五）承诺在本任务内把 57 处未真跑机制全部接上并给出可执行验收，但 P9 的 6 个验收子面有 5 个（子面 1、2、4、5、6）因缺少对应生产者或拒绝门写主而被卡内预置为 blocked，同时 P9 明写「任一子面 blocked 或 incomplete，AC-COST-001 不判 pass」，导致 AC-COST-001 在当前计划下从设计起点就必然无法通过。同类跨卡断链也存在于 P8/T025（phase_dispatch 的 role/commit writer/parser 声明未建、整条记 incomplete）与 P10/T035–T036（顶层 user_reply 在 P8 零消费、unobtained 拒绝落点在 P8/T023 与 T026 冲突）。

**建议**：在开工前为以下无主断链明确唯一落点 Phase/Task（或由用户正式缩减/延期对应子项并同步改写 AC）：(1) P9 子面 2 的 spec_analyze 七项生产者、stage-runtime handoff 动作与发布前复盘门；(2) P9 子面 5 的 written_at 生产者与 P7 声明步门对回填件的拒绝接线（目前 P9:260 明写任务四改标 readback 会放行）；(3) P9 子面 6 的写卡三原件读取面；(4) P8/T025 的 phase_dispatch role/commit 写入与解析；(5) P8 对 P10 顶层 user_reply 与 unobtained 的唯一拒绝落点。

---

## 29. [major] requirements/phases/P3-review-materials.md:321

**问题**：【非删除类】问 2（验收可判吗）与问 1（方案成立吗）不成立：AC-REVIEW-001 明确要求「八处身份声明都能到达真实审查动作…身份声明只写调用而未接真实审查动作即失败」，但 P3/T015 验收 4 将 8 处中的 6 处（含用户 U-020/R-045/包3-8 重点指出的全部四支单元技能）降级为仅读文本声明，并写明「单元没接真实动作不算失败」。反例：四支单元技能只写静态身份文本而从未真实触发 wh-review，P3/T015 验收 4 仍可通过，而 AC-REVIEW-001 与 R-045 承诺失败；且 P3 声称这 6 处「待 P1/P4/P6 加 Task」，但本包内 P1/P4/P6 并未承接对应 Task。

**建议**：删除 P3:321,1070,1110 中「单元没接真实动作不算失败」的降级条款；将四支单元技能的真实审查调用验收明确落到首次执行单元的 Phase（如 P4/T007–T008 具名承接 unit/card、unit/section 与 build-code/phase，P6/T014 承接 build-code/terminal），并在本任务无 PRD 时按 AC-REVIEW-001 对 build-prd 如实保留 incomplete 与恢复条件，而不是在 P3 内判过。

---

## 30. [major] requirements/phases/P4-review-rounds-and-roles.md:255

**问题**：【非删除类】问 1（方案成立吗）与问 2（验收可判吗）不成立：R-046（源自 U-021/U-022）与 AC-ROLE-001 明确要求不靠事后提醒，让「手写的同形产物绕过派发被收下」在下游检查必败；但 P4/T008 仅在 brief 与步骤首句加文本约定（产物头写 origin、下游先核出处），并承认产物出处只是文本核验、派发时间无独立生产面。反例：验收 2 的负例（manual-unit.md）故意不写 origin 头以测出拒绝，若主会话手写同形产物并顺手填一行 origin 文本，下游检查无法核对真实派发记录而会放行，导致测试通过而 AC-ROLE-001 承诺失败；此外 P4 机器字段 gate_cmd 漏掉了 T008 的测试文件 p4-unit-roles.test.mjs。

**建议**：在 P4/T008 中将下游出处核验升级为核对 dispatch.mjs 实际生成的 brief 文件路径与任务内派发记录存在性（而不仅检查产物头是否写了 origin 字样），并新增「手写带伪造 origin 头的同形产物」反例；若用户确认仅保留文本核验，须先更新 AC-ROLE-001 边界并在 P4 诚实标注未闭环；同时在 P4:780 的 gate_cmd 中补入 tests/contract/p4-unit-roles.test.mjs。

---

## 31. [major] requirements/phases/P7-gate-semantics.md:609

**问题**：【非删除类】问 1（方案成立吗）与问 3（范围越界吗）不成立：多张 Phase 卡突破了既定的宪法修改授权、冻结测试审批边界与共享写主顺序。(1) 用户 U-006/R-024 与 spec.md:612 仅授权 P4/T007 改判 CONSTITUTION.md 的 F4/Q3，但 P7/T019 未经用户授权与宪法独立审查即直接修改 CONSTITUTION.md；(2) R-067 与 spec.md:613,732-736 声明仅 P1 四处冻结断言获批修改，其余记漂移不改断言，但 P3/T005、P4/T007、P7/T017/T018/T020、P10/T035 均计划修改未获批的冻结测试（其中 P4:491 误称已获批，P7:900 与 P10:748 承认未获批）；(3) P7/T021 写 skills/stage-reflection/SKILL.md 时仅声明 P1→P7 写序，漏掉同写该文件的 P5/T010 与 P9。

**建议**：(1) 删除 P7/T019 对 CONSTITUTION.md 的未授权修改（保留在 docs/standard-workflow.md 或单列待用户批准的未决项）；(2) 按 R-067 统一冻结测试处置：要么在开工前补齐 P3/P4/P7/P10 各自的测试变更请求与用户/独立审查批准，要么先按「记漂移不改断言」执行并同步修改对应任务的完成条件；(3) 在 index.md 与各卡统一重算 skills/stage-reflection/SKILL.md（P1→P5→P7→P9）及 P3/P8 实际触达文件的写集与先后写主。

---

## 32. [minor] materials/01-decision_baseline.md:1

**问题**：【非删除类】覆盖限制披露（按 build-plan 审查合同记录不可核对范围）：本次审查包仅提供决策基线摘要（materials/01-decision_baseline.md），未提供可选键 requirement_index、phase_risk_index 与 decision_log 原件，也未提供各卡引用的外部证据与源码文件，因此无法独立核验基线摘要是否忠实于原始需求与用户答复原件，也无法核验各卡声称的代码行号、函数符号与批准件内容。

**建议**：若宿主需要核验基线忠实度、原始需求 sha256 回读、Phase 风险索引一致性及代码锚点真实性，请在后续审查包中按 contracts/build-plan.md 补齐 requirement_index、phase_risk_index、decision_log 原件与被引用源码/批准原件；在未补齐前不得把本次文档面审查当作对上述范围的已核对结论。

---

## 33. [major] requirements/phases/P1-intent-and-decision-records.md:255

**问题**：验收可判吗？执行者可以先做调研，再补翻译和确认回执。离开步骤时材料齐备，仍无法证明确认发生在调研前。

**建议**：由 T002 在真实调研入口核验当前需求的意图与确认状态，并追加一次先尝试调研、再补回执的负控。轻档也走同一验证。

---

## 34. [major] requirements/phases/P2-pointer-dispatch.md:490

**问题**：验收可判吗？按提案逐词解析时，`--out --chek <包>` 可将拼错的选项吞作输出目录，生成派工单。单独测拼错参数和末尾缺值都能通过。

**建议**：T004 应在消费 `--out` 的值前识别选项边界，并加入组合反例，验证退出 2、目录不创建、旧件不变。

---

## 35. [major] requirements/phases/P3-review-materials.md:307

**问题**：验收可判吗？两处能到达真实审查动作、另外六面只做声明读回时，P3 接线分面仍可过，但失联的调用方不会被识别为未兑现。

**建议**：由 T015 和六个调用面的负责人补上逐面接线任务与真实入口证据。AC-REVIEW-001 应在各处都能到达审查动作前保持未完成。

---

## 36. [major] requirements/phases/P3-review-materials.md:247

**问题**：验收可判吗？包清单的键全部正确时，原话附件内容仍可能为空、来自错误需求，或未进入现役计划规则的审查指令。

**建议**：由 T006 逐面打开实际送达的原话和意图正文，再核生成指令是否要求判断原意。对两种计划规则块分别跑一次，并加入键齐但正文错指的反例。

---

## 37. [major] requirements/phases/P4-review-rounds-and-roles.md:251

**问题**：验收可判吗？主会话手写同形产物并引用一个真实但属于别次派发的 brief 时，当前无出处负例仍会被拒绝，错误归属却可能被接收。

**建议**：由 T008 与派发入口负责人让接收方按当前派发原始回执核对执行者和产物归属，并让独立测试者尝试复用真实旧 brief 与完整产物头。

---

## 38. [major] requirements/phases/P5-summary-and-reflection.md:221

**问题**：验收可判吗？用 T010 自身或后续 Phase 的一份记录，加三份盲样，可以验证判重方法，却无法证明本次每个包在收敛当场复盘。

**建议**：由 T010 和包收敛负责人对照当前包条目逐包读取收敛时刻与同时发生的复盘原件。已收敛而无同期原件的包列为未完成，并将已验证的判重效果单独记录。

---

## 39. [blocking] requirements/phases/P6-parallel-goals-and-closeout.md:587

**问题**：方案成立吗？若按 Phase 完成状态兑现依赖，P7 要等 P6，P6 的终验又要等 P7 至 P10 的首判，执行会停在循环依赖上。

**建议**：由 lead 把 P6 工程供件和 T014 终验写成两个具名交接条件。明确 P7 只等需要的 P6 供件，T014 等 P7 至 P10 首判后再执行。

---

## 40. [major] requirements/phases/P6-parallel-goals-and-closeout.md:629

**问题**：验收可判吗？终验可以填满列出的十四项，却没有逐条判定 P7 至 P10 的四项新增承诺。读取 Phase 档位也无法证明其 AC 已逐项复核。

**建议**：由 T014 从当前独立验收附录导出预期 AC 集合，逐项绑定首判和终验结论。加入删掉一条新增 AC、其余证据齐备的反例。

---

## 41. [major] requirements/phases/P7-gate-semantics.md:1111

**问题**：验收可判吗？终末读回表只要保留至少一条有效记录，删除整条未通过的 AC 后，其余各行仍可满足回执、时窗和非空输出条件。

**建议**：由 T019 在真实 `--final` 入口从当前验收权威取得应验对象集合，拒绝缺项、重复替代和未知项。用非空但少一条失败 AC 的表验证拒绝。

---

## 42. [major] requirements/phases/P8-execution-enforce.md:526

**问题**：方案成立吗？合法的首次派发没有上一单元可复盘，也可能没有任何须问用户的真取舍。按当前缺一退出的规则，这类工作无法启动。

**建议**：由 T023 在同一派发入口明确首批和无真取舍的可验证来源，并区分有前置记录却遗漏的情况。验收分别跑合法首次派发、无需提问和缺失已有问答三类输入。

---

## 43. [major] requirements/phases/P8-execution-enforce.md:580

**问题**：方案成立吗？阶段窗口总数一致时，三次调用仍可能都由开发角色发起，或审查针对错误提交。当前方案无法从总数验证任何一个绑定。

**建议**：由 T025 与派发负责人把角色和对象提交写入现有真实派发回执，并让收口读取这些绑定。增加总数相等但缺独立测试、审查对象错误的反例。

---

## 44. [blocking] requirements/phases/P9-cost-reflection.md:407

**问题**：方案成立吗？AC-COST-001 要求阶段复盘成为发布交接的必读输入，但计划没有安排实现负责人接通发布前断言。缺复盘的交接仍能发布。

**建议**：由 lead 在当前 Phase 计划中指定发布入口写主，补齐阶段复盘生产者及发布前核验。用正常发布入口验证缺记录时不落交接件，再用真实收口记录验证可发布。

---

## 45. [major] requirements/phases/P9-cost-reflection.md:265

**问题**：验收可判吗？收口补录件只要填齐四项字段并改标为 capture，就能通过 P9 的字段核验；执行时取证的承诺仍未得到验证。

**建议**：由 P7 门禁作者与 P9 收据作者确认同一来源绑定，让门禁从实际执行产生的回执反查派发和捕获时点。将现有改标反例升级为真实收口入口必须拒绝的用例。

---

## 46. [major] requirements/phases/P10-contract-closeout.md:366

**问题**：验收可判吗？用一份确实存在、但授权了另一条风险或另一范围的用户答复，现有正反例仍可能全过，终末却会错误闭合当前风险。

**建议**：由 T035 与终末消费入口负责人核验答复原件与当前发现、具体后果及授权范围的对应关系。增加引用可读但授权对象错误的负控。

---

## 47. [minor] materials/02-draft_spec.md:402

**问题**：覆盖限制。投递包未提供 requirement_index、phase_risk_index 或 decision_log，无法逐条回读基线引用的原始需求与用户答复，也无法核对各 Phase 的全量风险记录。

**建议**：由材料提供者补投可回读的原文索引、决定日志及逐 Phase 风险索引，沿现有上下文指针交付。

---

## 48. [minor] manifest.json:8

**问题**：覆盖限制：未提供 requirement_index、phase_risk_index、decision_log，无法独立核对原始用户答复、逐 Phase 风险登记及已确认决定原文；文档中的引用不能被视为这些事实已经核验。

**建议**：后续若需确认上述事实，由材料 owner 补充带原件位置和原文的索引；本次相关判断仅限定在已提供正文，不据摘要推定用户已确认。

---

## 49. [blocking] materials/14-phase_index.md:21

**问题**：第4问（风险覆盖）不成立：P6 被声明为“无下游 Phase”且 T014 末验覆盖 P1–P10，但 P7 依赖整个 P6，P7–P10 又必须交回 P6/T014；T014 自身只声明依赖 P1–P5 与 T011–T013。无论先执行哪一侧都无法满足全部前置，最终验收无法合法发生。

**建议**：由 lead 在不新增 Phase 的前提下重排：P6/T011–T013 先作为后续 Phase 输入，P7–P10 只依赖这部分；P6/T014 移到 P10 之后，并显式依赖 P7–P10 及各自首判，删除“无下游”声明。P8 消费 P9/P10 的好例也按“实现交回”和“最终验收”两个时点安排。

---

## 50. [major] materials/02-draft_spec.md:193

**问题**：第3问（范围越界）不成立：全局规格仍声明六个 Phase、不新增第七个 Phase，且称 P3–P6 不新增生产或测试文件；当前计划却有 P1–P10，并在 P3、P4、P7 等卡新增合同、运行时模块和测试。实施者无法据此判断新增文件是否获授权，也无法获得完整共享写主与回退边界。

**建议**：由规格 owner 将阶段大纲、依赖图和写集统一为实际 P1–P10，逐文件列明新增生产/测试文件及写主；没有直接需求依据的新增面应删除，而不是仅以 Phase 卡自行扩权。同步清理“只六阶段”和“P3–P6 不新增文件”的旧排除。

---

## 51. [major] requirements/phases/P3-review-materials.md:965

**问题**：第3、4问均不成立：P3/T006 把六面意图与原则材料改为必填，并把代码两面的 raw_requirement 与意图缺失直接报 MATERIAL_INCOMPLETE，违反已接受的可选材料与覆盖限制语义。这样会把缺料重新变成阶段门，而不是按面保留“看不全”。

**建议**：删除类（删材料）：由 P3 写主将这些键恢复为可选；缺料只写覆盖限制，代码缺料不得产生代码 finding 或阶段门。保留对账位内容要求，但用缺料读回证明限制可见，不再用 MATERIAL_INCOMPLETE 替代。

---

## 52. [major] requirements/phases/P3-review-materials.md:841

**问题**：第4问（风险覆盖）不成立：T005 的动作要求修改 dispatch.mjs#reviewer 的生成指令，但同卡边界又禁止 T005 改 dispatch，T006 写集才拥有该文件。独立实施者无法确定授权写主，可能越界修改或漏掉审查指令的真实生产接缝。

**建议**：由 P3 写主把 dispatch.mjs#reviewer 的修改只归 T006，并从 T005 动作中删除该句；T005 只改其自有指令函数与合同。同步核对测试归属和全局/索引写集，避免两个 Task 对同一文件形成双重授权。

---

## 53. [major] requirements/phases/P2-pointer-dispatch.md:558

**问题**：第4问（风险覆盖）不成立：P2 的 RED/GREEN 门禁使用 Vitest，而全局验证策略要求同一新测试用 node --test。独立测试者无法确定唯一命令与 oracle，测试收集方式、输出格式及退出语义可能随运行器变化。

**建议**：由规格 owner 与 P2 写主选择一个项目已支持的运行器，并统一全局策略、P2 验收 B/F、T004 门禁及证据要求；若选 Vitest，使用不下载依赖的既有调用方式。最终保留真实 argv、cwd、退出码和原输出。

---

## 54. [major] requirements/phases/P7-gate-semantics.md:1108

**问题**：第3问（范围越界）不成立：P7/T019 要直接修改 CONSTITUTION.md 增加门禁规则，但全局规格明确该文件只由 P4/T007 按 R-024 改判。P7 因而获得了一个未经既定改判与独立审查路径确认的共享写面。

**建议**：删除类（删材料）：从 P7/T019 写集移除 CONSTITUTION.md，仅在普通方法中引用 P7 读取器。若该规则确需进入宪法，交由 P4/T007 的唯一写主按 R-024 的独立审查与同批复核流程承接。

---

## 55. [major] requirements/phases/P8-execution-enforce.md:577

**问题**：第3、4问不成立：P8 对包十五行8声明全责，却在 T025 明确不建立 role/commit writer/parser，并把整条机器派发计数记为 incomplete、允许另立 Task 以后再补。阶段卡只能核对 ledger 总数，无法核实三角色及其审查对象，R-068 要求本任务全部接上的机制被计划主动留下。

**建议**：由 P8 作者在 T025 内复用现有 dispatch brief/回执写入 role、对象 commit、dispatch_id、observed_at，并用同一 parser 让阶段卡和收口读回；增加错角色、错 commit、缺测试的拒绝反例，不新建第二账本，也不以另立 Task 代替本任务交付。

---

## 56. [major] requirements/phases/P9-cost-reflection.md:529

**问题**：第4问（风险覆盖）不成立：T030 只修改交接合同和 reader，明确不能保证缺复盘时交接发不出去；真正的发布门、七项生产者和旁路处置仅交给 lead 以后指派，没有进入任何可执行 Task。AC-COST-001 因而只能保持 blocked，无法满足复盘成为交接必需输入的承诺。

**建议**：由 lead 在现有 P9 或明确归属的现有 Phase 内指定 stage-runtime/safe-write 写主与 Task，完成发布入口先 assert 再 appendRecord、spec_analyze 七项生产、直写旁路处置及零单元冲突，并用缺复盘拒发反例验收；不得以 blocked 作为本任务最终处置。

---

## 57. [major] requirements/phases/P9-cost-reflection.md:689

**问题**：第4问（风险覆盖）不成立：T033 仍允许旧调用不写 dispatch_id、written_at、receipt_kind、brief_sha256，并承认四项齐全的 readback 改标 capture 会放行。正是“收口补录冒充执行时证据”的坏路径仍被保留，包十五行11没有真正实现。

**建议**：对所有新产生的步骤证据要求 dispatch_id、written_at、receipt_kind 和 receipt_ref，历史件只读不迁移；在现有 record-step-evidence 写入侧生成这些字段，并由 P7 的 check-stage-steps 调同一校验。加入“readback 改标 capture 必须拒绝”的端到端反例。

---

## 58. [major] requirements/phases/P10-contract-closeout.md:234

**问题**：第3、4问不成立：P10 新增顶层 user_reply 为必填，却明确没有任何消费者，验收还排除它与条目 reply 的同源比对。该字段既不能证明用户答复真实同源，又成为新的无效合同负担，风险接受可能在缺一层核验的情况下被视为已补齐。

**建议**：优先复用现有条目级 reply/reply_ref 与 authorized_risk_finding_ids，删除无消费者的顶层 user_reply 必填项；若确需保留顶层对象，则在 terminalAssessmentQuality 校验它与各条目同源，并增加不对应答复和失效 ref 的反例。

---

## 59. [major] requirements/phases/P6-parallel-goals-and-closeout.md:1340

**问题**：第4问（风险覆盖）不成立：P6 的“覆盖 AC”和 AC 分母仍只有原十四条，遗漏后续新增的 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001。即使逐卡读取 P7–P10，末验仍可在没有逐条判定这四条 AC 的情况下宣称覆盖全部 AC。

**建议**：由 P6 写主把四条 AC 加入全 AC 汇总、分母和“覆盖 AC”清单，分别指向 P7–P10 的首判、证据和未闭环项；T014 对每条 AC 独立给档位，不能仅以十张 Phase 卡有档位代替。

---

## 60. [major] materials/03-acceptance_criteria.md:260

**问题**：第四问（风险覆盖／判得出来吗）不成立：AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 只有「判定方式／落点／环境与数据／谁判」四行，没有「通过／失败／证据」，也没有恢复与读数。判 P7–P10 的人无法从唯一权威判一条是否达标，只能去各 Phase 卡里找通过条件；而各卡确实自己写了通过条件，正好与本附录尾部「Phase 卡引用同号验收，不另写通过条件」对抗，承诺被夹在两份互相否认的正文之间。

**建议**：在 AC-GATE-001 至 AC-CLOSE-001 每条补齐「通过／失败／证据」以及恢复、读数三行（内容可指向各 Phase 已写的六组读数），并从 P7–P10 卡里删去重复的通过条件、只留指针；这是补正文，不是新增材料。

---

## 61. [blocking] materials/14-phase_index.md:22

**问题**：第四问不成立：索引给 P7–P10 四行标的消费者都是「P6/T014 末验」，可 P6 正是这四行的前置（P7 依赖 P6，P8 依赖 P7，P9 依赖 P8，P10 依赖 P9）。若依赖按字面读成「P6 完成」，P7 永远开不了工；若读成「P6 前五个任务完成」，P6/T014 又要读 P7/T019 才交付的 check-phase-acceptance.mjs 并给 P7–P10 四卡批档——末验在 P10 之前还是之后，读者判不出来。更硬的一处是 P6 卡的覆盖 AC 只列到 AC-ACCEPT-001 共十四条，新增的 AC-GATE／ENFORCE／COST／CLOSE 没有任何末端承接者。

**建议**：同批裁决一件并写进索引：或把末验改成 P10 之后的独立收口任务，把 P7–P10 行的消费者列改指它；或把 P6/T014 的覆盖 AC 扩到十八条，并把 P7–P10 行的依赖改写成「P6 的前五个任务」；两种都要在四行里写出末验的真实时点，并删掉「无下游 Phase」与「P6/T014 末验」并存的说法。

---

## 62. [major] requirements/phases/P10-contract-closeout.md:83

**问题**：第三、四问不成立：P10 只把 P2 认作 package-context.md 的前写者，并「四份交回后本卡才动笔」；但 P8 的写入集同样含该文件，而 P8 在 P10 之前落盘。按这张先后表，P10 的实施者会拿 P2 时期的旧字节去插「消费记录」小节，P8 加的问答四列与真取舍分诊要求可能被整段覆盖；P10 的 STOP 只要求 P2 交件，缺 P8 字节不会停，覆盖回来的东西也没人会看见。

**建议**：把 P10 卡与索引 P10 行的前写者写成 P2 → P8，把 P8 交回的当前字节加入 P10 开工前置与 STOP 条件，并在索引注释补一行写序覆盖 P2→P8→P10；只改这两处指针，不新增记录。

---

## 63. [major] requirements/phases/P9-cost-reflection.md:796

**问题**：第三问（范围越界／写面对不上）与第四问都不成立：P9 把整个 `workflows/*/steps.json` 当一个路径登记，等于把六份以上根步骤表与轻档步骤表全部开放给它，而任务卡只点名 build-code 与 build-plan 两份。读者既算不出 P9 会改哪些步骤表，也看不出它与已排好写序的 P1／P4／P5 在同一文件里怎么让位——索引写序只排到 P4→P5 的「步骤首句／R9 半句」，P9 没有具名后写位。文件里同一根因的另一种写法是把写集降级成「建议范围」，这让共享路径既无边界也无具名前后 writer。

**建议**：把写入集改成具体文件（至少 `workflows/build-code/steps.json`、`workflows/build-plan/steps.json`，其余由各 Task 逐个列出），在索引 P9 行补一句「build-plan/steps.json 只改写卡步骤，P5 落 R9 半句后重读再改」，并删掉通配符与「建议范围」措辞。

---

## 64. [minor] materials/14-phase_index.md:23

**问题**：第四问不成立：索引 P8 行把 `quality/tests/p8-*.test.mjs` 与 `phases/index.md` 写进写入集，可 P8 卡自报写集是 6 项、测试落在 `tests/contract/p8-*.test.mjs`、且明写「`phases/index.md` 不写」。按索引读，实施者会去 quality/tests 找不存在的测试，并以为 P8 有权改这份记录所有人写集的索引文件——这正与索引开头「写集取自当前卡」相反。

**建议**：删掉 P8 行写入集里的 `phases/index.md`，把 `quality/tests/p8-*.test.mjs` 改成 `tests/contract/p8-*.test.mjs` 并补上 delivery-claims 两文件；改齐前在该行留一句「与 P8 卡不一致，owner=索引作者」。

---

## 65. [blocking] materials/14-phase_index.md:21

**问题**：第四问（风险覆盖吗）与第三问（范围越界吗）不成立：P6 与 P7–P10 构成依赖循环死锁，独立读者无法按声明顺序开工或完成末验。索引声明 P6 仅依赖 P1–P5 且无下游 Phase，而 P7 依赖 P6、P8 依赖 P7、P9 依赖 P8、P10 依赖 P9，同时 P7–P10 全部把 P6/T014 末验作为消费者；但 P6/T014 正文要求消费 P7/T019 的读取器、P7 的步骤门及 P7–P10 全部验收证据，缺件即记 incomplete。这导致无论先跑 P6 还是先跑 P7，都必然违反前置依赖或使末验卡死在未完成态。

**建议**：非删除类（结构定序修复）：将 P6 的生产交付（T011–T013）与全任务末验（T014）解耦——最简方案是把 P7 的依赖从 `P6` 改为 `P1、P5、P6/T011–T013`（或仅列真实读到的前序写主），并把 `P6/T014` 明确移至 P10 之后（或单独作为终末验收阶段依 P1–P10），同步更新 `phases/index.md` 的 P6 依赖与消费者列，以及 P6/T014 的依赖字段。

---

## 66. [blocking] materials/03-acceptance_criteria.md:261

**问题**：第一问（方案成立吗）、第二问（验收可判吗）与第三问（范围越界吗）均不成立：承接包十五与 P7–P10 的四条新增验收（AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001）缺少强制的四段判据标签（验证、通过、失败、证据）与恢复/成本边界，且 PFACT 编号与已有 AC 冲突或悬空。同时 `spec.md` 正文与排除条款仍明令「不新增第七个 Phase、检查器、指标、状态字段、公共命令」，导致 P7–P10 在全局产品规格中处于既无合法判据、又违反显式非目标的状态。

**建议**：非删除类（规格合同补全）：在 `materials/02-draft_spec.md` 与 `materials/03-acceptance_criteria.md` 中，(1) 为 AC-GATE-001、AC-ENFORCE-001、AC-COST-001、AC-CLOSE-001 补全 `验证：`、`通过：`、`失败：`、`证据：` 及承接/成本/恢复项；(2) 为四条需求分配独立且不冲突的 `PFACT-015`–`PFACT-018` 与 `SCN-*` 正文条目，解除与 `PFACT-012`–`PFACT-014` 的编号碰撞；(3) 修订 `spec.md:193` 的排除句并补充 P7–P10 的全局实现设计、写集与阶段大纲，删除 `spec.md:702-707` 重复的 `P8/T023`–`T028` 追踪行。

---

## 67. [blocking] materials/02-draft_spec.md:579

**问题**：第三问（范围越界吗）与第四问（风险覆盖吗）不成立：多个跨 Phase 共享文件的写主、写序与写入集在 `spec.md`、`phases/index.md` 与 P4/P6/P7/P8/P10 卡之间严重冲突，实施时必然出现后写覆盖先写或越界修改。具体包括：`tools/cli/check-stage-steps.mjs` 被 P1、P4/T007、P7/T016+T021、P8 改动，但 P7/P8 写序均遗漏 P4；`CONSTITUTION.md` 被 P4/T007 与 P7/T019 同写，却与 spec「只由 P4/T007 改」矛盾；`spec.md` 被 P6/T012、P8/T028、P10/T037 三卡同写，但 P10 宣称「spec.md 只有 P10 写」且 `spec.md` 头部已有阶段目标；`skills/stage-reflection/SKILL.md` 的 P7 写序遗漏 P5/T010 与 P9；P4、P7、P8 实际触达文件远超 `phases/index.md` 与 `spec.md` 声明的写集。

**建议**：非删除类（共享写主与写集对齐）：按 Phase 升序为每个共享文件建立唯一写序并在相关卡与 `phases/index.md`、`spec.md` 中对齐：(1) `tools/cli/check-stage-steps.mjs` 统一为 `P1/T002 → P4/T007 → P7/T016 → P7/T021 → P8/T022,T024,T025`；(2) `CONSTITUTION.md` 明确 `P4/T007 → P7/T019` 顺序（或取消 P7/T019 对宪法的未授权修改）；(3) `spec.md` 明确 `P6/T012（核实已存在后免改）→ P8/T028 → P10/T037`；(4) `skills/stage-reflection/SKILL.md` 明确 `P1/T001 → P5/T010 → P7/T021 → P9/T029,T030,T034`；(5) 将 P4、P7、P8 实际修改文件（含 `AGENTS.md`、测试文件等）与 `phases/index.md` 逐项对齐，并修正 `phases/index.md:23` 中 P8 的 `quality/tests/p8-*.test.mjs` 与 `phases/index.md` 误列。

---

## 68. [major] requirements/phases/P9-cost-reflection.md:161

**问题**：第二问（验收可判吗）与第四问（风险覆盖吗）不成立：P9 六个验收子面中有五个（子面 1、2、4、5、6）在设计期就缺乏闭环的生产者或拒绝消费者，且 P9 自定规则「任一子面 blocked 或 incomplete，AC-COST-001 不判 pass、Phase 记未完成」；同样 P8/T025 明言 `phase_dispatch` 全仓无 writer/parser，整条验收 4 只能记 incomplete。这违反 WR001「在当前任务、资源与预算下不可能判为通过的验收就是错的验收」硬规则，使 P8 与 P9 的核心交付在开工前即注定无法闭合。

**建议**：非删除类（补齐跨卡闭环或收缩验收边界）：二选一——(1) 将无主接缝明确指派到对应 Phase 的具名 Task（如 `stage-runtime` 七项生产与交接门归 P9/T030，`written_at` 归 P7/T016 或 P9/T033，`phase_dispatch` writer/parser 归 P8/T025，`build-code/SKILL.md:336` 归 P9/T032 串行后写），使 AC-COST-001 与 AC-ENFORCE-001 验收 4 在本任务内可判通过；(2) 若用户确认本轮不做这些机器门，则按 WR001 缩小包十五对应条目与 AC-COST-001/P8 验收 4 的通过条件，改为本轮可验证范围并将剩余项显式登记为后续任务，不得留着必 blocked 的验收作完成条件。

---

## 69. [major] requirements/phases/P7-gate-semantics.md:408

**问题**：第三问（范围越界吗）不成立（删除类 finding，simplicity-guard P0/P1）：P7/T019 为替换归档任务五的 17 条旧字符串门，在 `check-phase-acceptance.mjs` 中新增 15 条跨文档定制检查，属于未经确认的范围膨胀，且其第 16 条检查（`section-empty` 要求 `wh-review/SKILL.md` 的 `## 包级覆盖镜头` 非空并能判漏包）与 P3/T005 明确删除该节的决定直接冲突。同时 P7/T021 新建 `runtime/task/stage-cost.mjs` 与 `tools/cli/check-stage-cost.mjs` 读取 `main-agent-cost.md` 和 `phase_budget`，与 P9/T031 在既有 `tools/cli/measure-main-agent-cost.mjs` 上新增 `--read`、`--phase-card` 形成两套并行成本读取 CLI。

**建议**：删除类（simplicity-guard P0 与 P1/P2 减法）：(1) P0 删除 P7/T019 中复刻归档卡的 15 条定制检查（`P7:391-409,1082-1101`，尤其是与 P3 冲突的 #16 `## 包级覆盖镜头` 与仅属历史任务的 `package-coverage-ledger.md`、`direction-to-phase-checklist`、`五个名字` 检查），让 `check-phase-acceptance.mjs` 只保留包七第 13 行与包十五第 2/12 行要求的最小两面能力：单卡验收六件可读性检查与 `--final` 回执非空/防字符串门检查；(2) P1/P2 删除 P7/T021 新增的 `tools/cli/check-stage-cost.mjs`（合并到 P9/T031 扩展的既有 `tools/cli/measure-main-agent-cost.mjs --read --phase-card`），由 `check-stage-steps.mjs` 的 `closeout` 分支直接复用同一份读取/分支求值逻辑，消除双入口维护。

---

## 70. [major] requirements/phases/P10-contract-closeout.md:721

**问题**：第四问（风险覆盖吗）不成立：多位新读者按卡定位首改落点或门禁命令时，会直接撞上同卡或跨卡自相矛盾的指令，导致改错位置或门禁漏测。具体包括：(1) P10/T035 动作要求往 `stages["build-code"].profiles.terminal.required` 追加三项并走 TCR，但同一张卡的输出/失败却写「三项写错位置（写进 stages 数组）或顺手动 required/optional 均为失败」且证据栏写 `测试变更请求：none`，卡内还同时存在 P10 写集 3 文件与 4 文件（含 `stage-content-contracts.mjs`）、`context_consumption` 在 P8 已承接与 0 命中两套相反表述；(2) P3/T015 在 `:764` 写 build-plan 声明 `profile=post`，而 `:192` 明言应是 `activation_cohort: "post"（不是 profile=post）`；(3) `gate_cmd` 与测试运行器多处漂移：`spec.md:743` 对 P2 写 `node --test` 而 P2 卡写 `npx vitest run`；`spec.md:748` 称 P4 用卡内 inline 判定器不改测试，而 P4 卡新增 2 份测试、改 2 份测试，且文件末 `gate_cmd`（`P4:780`）漏掉 T008 的 `p4-unit-roles.test.mjs`；P3 文件末 `gate_cmd`（`P3:1166-1168`）使用未导出的 `$P3_T*` 变量且漏跑 T005 修改的 `simple-review-runner.test.mjs`。

**建议**：非删除类（首改与命令精确化）：(1) 清理 P10 残留旧句：修正 `P10:725-726` 为「写进 `semantic_fields` 或改 `generated/forbidden` 为失败」、`P10:748` 改为具体 TCR 声明、统一 `P10:111-114,1011` 为 3 文件写集并删除 `P10:596,778` 与 `P10:179` 矛盾的「0 命中」旧句；(2) 将 `P3:764` 的 `profile=post` 改为 `activation_cohort=post` 并在 `P3:1166-1168` 展开真实路径且补入 `skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`；(3) 统一 P2 测试命令（`spec.md:743` 与 `P2:558,657` 选定同一 runner），更新 `spec.md:748` 以反映 P4 真实测试文件并在 `P4:780` 补入 `tests/contract/p4-unit-roles.test.mjs`。

---

## 71. [minor] materials/01-decision_baseline.md:1

**问题**：覆盖限制（第一问与第四问部分无法核对）：本次投递包未提供 `requirement_index`、`phase_risk_index`、`decision_log` 原件及 `context/` 代码片段，审查者只能依据 `01-decision_baseline.md`（摘要）与各 Phase 卡自述进行静态核对，无法独立验证基线是否忠实于 `decision-log.md` 原文、每条原始需求的 sha256 与真实用户答复行号，也无法核实各卡引用的仓库代码行号（如 `check-stage-steps.mjs:1115`、`stage-runtime.mjs:2033-2065`、`P1/T003` 改标题对 P2/P4 文本指针的实际影响范围）。

**建议**：非删除类（补齐审查覆盖范围）：由主会话或 build-plan 投递者在后续复核时补充 `decision_log` 原件、`requirement_index`（含原始需求 ref 与 sha256）、`phase_risk_index`（含各 Phase 回退、依赖与未覆盖项）以及 P1–P10 关键改点的源码片段；在补齐前，所有依赖源码行号或 `decision-log.md` 未摘录段落的合规结论均保持未核实（unverified），不得按已核对处理。

---

## 72. [major] materials/14-phase_index.md:11

**问题**：方案成立吗、风险覆盖吗？P1–P10 的需求溯源、风险交接和决定保真只有部分材料可核，无法确认每个实施者是否拿到了自己负责的原始承诺与恢复条件。

**建议**：由建包方用现有需求、风险与决定记录补交这三类索引，逐项指向原件，并标明仍取不到的条目和提供者。

---

## 73. [major] requirements/phases/P1-intent-and-decision-records.md:254

**问题**：验收可判吗？AC-INTENT-002 的负控能识别步骤声明写晚或确认缺失，但没有演练声明顺序正确时，执行者先做调研、随后补齐翻译与回执的情况。

**建议**：让 p1-sequence-reader 在同一轮真实入口回放中对照翻译、确认和首个调研动作的执行时原件，并加入声明不动、只交换实际动作顺序的负控。缺任一时点就保留 incomplete。

---

## 74. [major] requirements/phases/P2-pointer-dispatch.md:515

**问题**：风险覆盖吗？P2 验了坏输入保护，却没定义全量生成三个 brief 时如何处理第二次或第三次写入失败。已有输出目录可能同时留下新旧 brief，重试也没有可用的恢复判据。

**建议**：沿用现有目录和三份 brief，先完整生成并暂存本批内容，再按同一批发布。为已有目录补一条后续写入失败的受控负例，要求消费者看不到混合版本，并能安全重试。

---

## 75. [major] requirements/phases/P3-review-materials.md:307

**问题**：方案成立吗、验收可判吗？AC-REVIEW-001 要求八处身份声明实际到达审查。P3 只运行两个面，另外六面可用声明读回满足本卡判据，实际接线断开也不会被该判据识别。

**建议**：用现有入口逐一触发其余六个面，并在审查接收端核对收到的身份。当前跑不了的面要列明承接 Task、具体命令、恢复条件与未闭合的 AC 分面。

---

## 76. [major] requirements/phases/P4-review-rounds-and-roles.md:251

**问题**：验收可判吗？AC-ROLE-001 的手写负例删掉了出处，无法检验旧 brief 被复制到本次手写产物后，下游是否仍会接收它。

**建议**：让 T008 的独立测试者保留完整产物头和一份真实但属于其他派发的 brief，走实际下游开工路径。以已有派发原件核对当前执行者、派发与产物的绑定，记录拒收及恢复后的正常接收。

---

## 77. [major] requirements/phases/P5-summary-and-reflection.md:167

**问题**：范围越界吗？P5 把已完成单元的聊天送达义务扩为下一单元的开工门。前单元的发卡证据缺失时，这条规则也会拦住本可独立进行的工作。

**建议**：在原单元收尾核对聊天原件。缺件由该单元主会话补发，原单元维持未完成档位。只有下一单元确实消费该交付时，才把它写成具名依赖。

---

## 78. [major] requirements/phases/P6-parallel-goals-and-closeout.md:629

**问题**：风险覆盖吗？终验宣称覆盖 P1–P10，但 T014 没有把 P7–P10 的待交证据列成可执行的终验入口条件。只按现有 14 项汇总时，包十五的真实拒绝或端到端读回可以漏出最终交接。

**建议**：保留一个终验。为 T014 明定 P7–P10 交回后的执行顺序，并逐一引用四项首判的正反例、原始证据和缺件回退责任。把 P6 提供给 P7 的前置交付明确限于 T011–T013，避免 P7 等待反过来依赖它的 T014。

---

## 79. [major] requirements/phases/P7-gate-semantics.md:1163

**问题**：范围越界吗、风险覆盖吗？T020 在修复有卡但门覆盖不全时顺带让 `not_required` 一律退出非零。无卡轻档即使没有覆盖差集，也可能在共用 CLI 被拦。

**建议**：把本次退出码变化限制在实际存在的覆盖差集。保留已被当前调用方接受的轻档语义，并对同一 CLI 加无卡轻档、有卡零声明、声明与捕获齐全三种行为对照。

---

## 80. [major] requirements/phases/P8-execution-enforce.md:529

**问题**：方案成立吗、风险覆盖吗？无前序单元的首次派发没有上一单元复盘，T023 会按缺必需输入拒绝，而该前序复盘也无法在首次派发前由正常流程产生。

**建议**：在同一派发入口用实际派发记录确认有没有前序单元。仅对确无前序的首派记录不适用。对已有前序而复盘缺失的派发继续拒绝，并独立重放首派、后续缺件与后续齐件。

---

## 81. [major] requirements/phases/P9-cost-reflection.md:407

**问题**：方案成立吗？AC-COST-001 需要缺阶段复盘时拒绝发布交接。P9 已明确这条路径未闭环，P8 的收口检查也未给出正常交接发布入口在写事实前调用拒绝逻辑的交付。

**建议**：由 lead 把发布前检查具名交给一个现有入口的唯一写主，复用 P9 的阶段记录读取。用同一发布命令验证缺本阶段复盘时不追加交接事实、补齐后只发布一次。

---

## 82. [major] requirements/phases/P9-cost-reflection.md:150

**问题**：风险覆盖吗？迁移在备份写成后、账本表头发布前中断，重试时可能被已有的 create-only 备份挡住。卡片未给出安全继续迁移的判据。

**建议**：在现有锁内允许把与仍在原路径的旧摘要字节完全相同的备份作为已完成步骤。备份不同则停并保留两份原件。原子发布新表头，并用一次中途失败和同命令重试证明能恢复。

---

## 83. [major] requirements/phases/P10-contract-closeout.md:234

**问题**：方案成立吗、验收可判吗？终末材料可以装入顶层 `user_reply`，但没有生产端消费者核对它是否与每个接受项同源。若顶层引用了另一份答复，条目级检查仍可能通过。

**建议**：在终末评估的现有授权检查处明确唯一写主，绑定当前确认原件、接受项和授权范围。用同一终末入口跑一份正确授权和一份错配答复负例，确保错配不能使严重 finding 变为已接受。

---

