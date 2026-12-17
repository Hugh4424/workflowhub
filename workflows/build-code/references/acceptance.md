# 验收与独立复核

## 验收对象

终末独立测试者使用 `skills/spec-specify/templates/spec-template.md` 的唯一 `checkAcceptanceObject`，从实际规格取「验收对象」。
执行时使用业务工作树真实规格路径与本次来源、UI 适用性或 CLI 映射。

```sh
node <WorkflowHub安装根>/tools/cli/check-acceptance-object.mjs --spec <当前spec绝对路径> --context <实际context.json> --check-sources
```

没有 context 就省略可选参数，披露未核来源。
留 argv、cwd、输入原 ref、输出及退出码。
0 只证明最小结构和所查本地文件，1 记缺项或缺源，2 记输入、节或 producer 错误，未跑保持未验证。

## 检查可信度

按[测试充分性与检查可信度](../SKILL.md#测试充分性与检查可信度)与 `skills/backend-testing/SKILL.md` 的行为测试与证伪、执行事实核断言、替身、RED 和冻结边界。
新增或扩展检查须同一判据下合法通过、受控违规命中目标失败、恢复原字节后通过。
适用代码做真实行为变异，不能以字符串改动替代。
保留输入、argv/cwd、原输出、exit/signal/timeout 与恢复字节，违规仍绿点名遗漏 case，恢复失败记 incomplete。
无新增检查按真实 diff 给不适用依据，仅免执行，正反输入仍读。
接线或外发另按 backend-testing 的自动作业与对外传输核到接收端。

逐项列五类削弱的路径、来源和理由。
包括阈值或严重度降低，新增 skip、删 case 或唯一结果断言，静音指令，以 stub、空 catch 或 TODO 代实现，以及无源 allow/exception。
等价重构、收紧和原范围内有源例外单列。
本仓声明 check-added-failure-masks 门的 Task 沿 run-phase 第 5 步实跑 `--base` 与 `--strict`，逐项核新增行 path:line 与处置。
`--self-test` 只证两类模式触发和不扫历史行，不能代真实面。
升级依赖先读 changelog，major 再读迁移说明，按有据分组做前后同一行为验证，核包管理器生成的直接及传递 lockfile 差异。
未升级给 diff 依据。

读 producer 原报告和实际输入数量、范围。
全绿摘要和零输入不能覆盖漂移或未达断言，合法 advisory 不作故障。
门命令用 `verify --action=execute`，沿 build-code source 读 `quality/evidence/gate-results/` 原件与同次回执、输出哈希、实施 diff、材料和环境指纹。
`node tools/cli/check-delivery-claims.mjs --task-path=<任务根>` 分别读 implemented/verified/accepted 的原件。
缺件、红门、自签、签后换字节或无实际收口读回退 1，保缺口。
历史回放用 `node tools/cli/check-replay.mjs --cases=<冻结案例>`，只认环境可比且命中预定失败。
不可比、夹具失配和未观察到红分别保留，检查不能认证真人身份或授权 Git。

## 终末判定

开发者在唯一报告生成后派 `context_mode=none` 的独立 terminal-assessor（普通与小改动核各 Phase 结论聚合及末 Phase 集成首验、`AC-BOUND-001/002` 最终字节首验，不要求整树终末代码审查）。
独立判者实读报告、材料与实现字节、全量 AC 原判、业务效果、测试断言、执行与修复回执、各 provider raw。
不继承作者结论，不以退出 0、文件在场、空 findings 或 fixed 字样判通过。

### 独立判者交什么

按真实 typed contract 交独立 raw JSON。
记录 task_id、stage、final_report、materials/implementation 的路径和哈希、acceptance 全分母和原件、business_effect、semantic_test_adequacy、原 review、finding_dispositions 与 boundary_checks。
两维各列 covered_ac_ids、result、refs、coverage_limits 和 proofs。
`receipt` 和 `output` 引同一次真实 capture，`inputs` 列实际来源路径/哈希，语义判断的 `test_sources` 指命令真正消费的断言源及哈希。

逐 AC 在 `current_applicability` 写 basis 和 refs，区分首判时版本与当前适用依据。
不要求历史方法全文哈希等于当前，但本次材料、实现、修复范围及 proof 源必须与当前字节一致。
删除路径用 `deleted:true`、`sha256:null`、`base_sha256` 绑定真实基线与当前缺席。
旧 JSON 只读同对象 AC 身份（id、acceptance_criterion_id、criterion_id、ac、ac_id 或 task 的精确 AC 分词）和结果（result、conclusion、tier、independent_status）。
冲突按不一致保留，顶层 pass 不扩散，Markdown 不冒机器 verdict。

AC-BOUND-001 可在报告前首判，不回填未来报告哈希。
AC-BOUND-002 未发生时报告写 pending。
独立判者先读报告及任务额外 continuation 精确字节，存 BOUND002 首判，用 final_report 和 `continuation:{ref,sha256}` 指实物，不能回指未来 assessment。
同一人的整体 raw 在 acceptance 引该首判，不补签旧结论。

各路原始材料按 `provider_raw_refs` 列所读全部原件 ref/sha256，含同 provider 补充流，旧 path-only raw 保持原样。
原审查 inconclusive、未读、undetermined 或失败时，用 `review_coverage_closure` 写 result、review_ref、basis、covered_gaps、refs。
逐项对应 `review:<原结论>`、`coverage:<provider>:<原材料路径>`、`provider:<失败方ID>`，不漏项或加异源项。
引用当前业务与语义 proof 已捕获并核验的 receipts，解释各缺口是否闭合。
缺闭合保持 incomplete，原 review 的失败和限制始终保留。

### 谁证实修复

fixed 要真实修复和独立复验，rejected_invalid 要对应原 finding/review 的独立无效性说明。
两者保原发现，不从投影推导 accepted_risk。
proof 绑定原 finding ID、review ref/hash、受影响路径、当前实现 hash 及执行原件。
同一独立判者本次核修复可复用 terminal-assessor 派发身份，在独立 raw 的 `finding_verification_attestations` 逐条列 finding_id 和 `proof_ref:{ref,sha256}`。
其他 finding-verifier 的 proof 不改，由 raw 的 `finding_verification_completions` 列 proof_ref、reader_identity、source_ref。
外层 dispatch 必须与 proof.reader.source_ref 指向同一派发，final/delivery 绑定实际 proof 字节或精确产物回执。
不能只拿派发证明复验，proof 不回指后产绑定。

### 调用方怎样保存和读回

先归档公开派发、子代理 final 与父级 delivery，再保存 provenance 封套，仅含 task_id、stage、raw_ref 和 reader。
reader.identity 为真实线程，reader.source_ref 指含 dispatch、final、delivery 三个 ref/hash 的公开绑定原件。
dispatch 记录 task_id、stage=build-code、role、agent_thread_id、context_mode=none 和真实 implementation_authors，判者不得属于作者。
final 与 delivery 的 agent_thread_id 一致，public_text 逐字一致。
内容为独立 raw 精确字节，或含 task_id、stage、agent_thread_id 和精确指向 raw_ref 的 artifact_ref（ref/sha256）的真实 JSON 产物回执。
单独 verifier 同规则绑定对应 proof。
仍须实读并核原件，不接受路径或摘要，不取私有会话或内部推理，来源不可证记 unknown/incomplete。

主会话沿[就绪入口](phase-roles.md#就绪入口)同一 run 命令，仅将输入替换成 `{"terminal_assessment_ref":{"ref":"<封套路径>","sha256":"<真实摘要>"}}`，不混传游标。
用[第 1 步](../SKILL.md#step-read-current-task-documents)的 `status --action=begin` 只读回独立判定、逐 AC 适用与限制。
无引用保持旧投影，坏引用、JSON 或 I/O 如实报错。
同字节审后提交不使结论过期，变化字节缺当前证明不得记通过。
页面沿同一 status、manifest 身份、认证 cwd 和绝对任务根按显式 ac_ids/工作包关联展示，调用失败直显，未关联对象不继承总览结论。
status 不能替代修复、Git 授权或关闭决定。
