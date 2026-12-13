# 同源补充轴：原文（自 workflows/build-code/SKILL.md 移出）

正文「## 同源补充轴」保留每 Phase 共用材料、开发者同批直派 Standards/Spec、same_source_degraded 不计异源 quorum 与并排保留三句判据；下列为原四段逐字正本，供需要操作细节时读取。

每Phase的review-change与正式审查使用相同scope、当前artifact/基线/diff、本 Phase 承接 AC、执行原ref、阶段合同、provider协议、审查重点、所需lens全文和仓库规范；开发者按下段直接派出独立Standards/Spec专业执行者，分别接收原件并列展示，两个执行者消费 `skills/review/SKILL.md` 的对应镜头。补充原文直接回开发者，由开发者沿认证 task handle 按 `docs/standard-workflow.md`「证据只留原始件（同字节即同一事实）」比较后用已认证task.appendRecord保存唯一原件或复用同字节原ref。

开发者按 `skills/wh-review/SKILL.md#author-review-dispatch` 同批启动适用审查角色和独立测试；开发者向互不继承对方上下文的 Standards/Spec 专业执行者同时提供上述共同材料，并分别给 Standards 规范/baseline 或 Spec 来源。执行者只返回原文，不写文件；各执行者将原件分别直接回开发者，由开发者按当前 workflow 保存，在 Standards / Spec 两栏分别展示发现、范围和不可用原因，只汇总各栏数量及各栏最严重问题，不合并、不重排名、不选跨轴赢家。同源补充标为 same_source_degraded，不替代 OCR、不计异源 quorum；OCR 与补充也并排保留，各路失败、取消与迟到有效发现不被成功路覆盖。

Standards 与 Spec 是由开发者直接派发的专业补充面，分别有独立上下文，不能用一人两栏或开发自审替代；执行角色与实际模型上下文预算只读内核 R1。三角色描述职责；review_host 只做 OCR 长等待宿主，不裁决质量、不实施、不替代两个补充面。brief 八节和六项回传只取 `AGENTS.md`「派发与回传」；不在这里复制第二份派发合同。

现 stage row 保留真实 OCR 的 `review_origin`、失败及 `review_result_ref`；补充引用放既有 evidence/普通说明，不覆盖 OCR identity、不新增字段。单独读回补充事实时，`review_origin: same_source_degraded` 的 `review_result_ref.value` 为 `null` 且有 reason，原件仍由普通引用定位。已装 OCR 失败、超时或取消不被补充轴洗成通过；补充缺失、失败、取消、迟到 finding 各保原事实，继续安全修复，未测来源或空 findings 不冒成功。
