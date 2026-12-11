---
name: build-task
description: build-code 的精简候选入口：按当前 Phase 合同实施最小改动，保留真实验证，派独立审查与测试；试用时投影到 workflows/build-code/SKILL.md。
---

# Build Task

这是 `build-code` 的精简候选，原阶段身份与步骤表不变；原版 `workflows/build-code/SKILL.md` 与步骤表保留。
按新名试用：把本正文投影到试用根的 `workflows/build-code/SKILL.md`，保留同次声明的 `steps.json`、`run-phase` 与附件；所有命令仍传原阶段 ID `build-code`，不向 CLI 传新名。

读者：拿到独立 Phase 卡、要在既有任务里实施与验收的执行者。
拿它做什么：按 Phase 写集做最小正确改动，先拿真 RED 再实现，交独立审查与只读测试，最后按 AC 逐条承接。
读完第一件事：先读 `skills/unit-kernel/SKILL.md` 的同版条款、本 Phase 卡与 `skills/run-phase/SKILL.md`。

## 内核接线

本阶段按 `skills/unit-kernel/SKILL.md` 同一版本引用共用规则，条文只在核心里改。

- 入口版本：v1.4.0（与 `skills/unit-kernel/SKILL.md` 同版）
- 消费条款：R1、R2、R5、R8、R11 与执行流水线；R1 用于第 8 步 `review-change` 的单周期审查，R2 用于第 3 步唯一开发写手与共享文件串行，R5 用于第 9 步 `analyze-review-findings` 的四态处置，R8 用于第 8 步按同一具名代码风险政策选择终末执行者，R11 用于本入口的阶段口径四项
- 阶段输出：当前 Phase 的最小正确改动、目标测试与验证原件、finding 处置表、终末承接报告
- 冲突回报：与本内核冲突时以内核为准；内核缺条或条号对不上记具名缺口，回报内核 owner（`skills/unit-kernel/SKILL.md` 的维护者），不就地改写正文
- 升版顺序：先改内核正文并升版本，再同批改接线指针，最后逐处核同版与条号

方法在 `skills/run-phase/SKILL.md`：第 2–9 步的输入、首动作、交付与拒认以它为准；本文件只留步骤编号、阶段边界与产物。本阶段不另写目标句：目标就是前面阶段目标的总和，直接对全部验收与真实入口行为负责。

<a id="开工预检先跑通一次真实业务"></a>
## 开工预检（整个阶段一次，派首个 Phase 前）

做的人是本阶段派发者；跑不通就不派第一个 Phase。

1. **真实输入**：写明本轮受控 spec/README 的绝对路径、可再生来源与真实 HEAD；安装记录、宿主 status 与旧报告不是业务事实。
2. **保存与接收**：用 `stage-runtime.mjs run --action=draft` 真跑一次，记 argv、cwd、退出码、原始输出与目标前后字节；再让没写这段方法的人打开读回，确认可用才算接收。
3. **缺件停派**：只移走可再生 input、保留快照，提交同 argv；必须非零（ENOENT 同类），目标字节与 inode 不变，且没 spawn 开发者、没写 README、没扩权限/并行。非零就停。
4. **恢复顺序**：恢复同一 input 实字节 → 同 argv 成功 → 接收者读回 → 才派第一个 Phase。

安装事实、宿主调用事实、业务事实分列；任一段未执行，预检记 `incomplete`＋owner＋恢复条件。证据落任务根 `quality/evidence/build-code/preflight/`。

<a id="task-graph-与-context-pointers"></a>
## Task graph 与 context pointers

- Phase 内的 Task 是依赖图，不是可跳过的步骤表；只从阻塞边已满足的 frontier 取。
- 生产者先于消费者；独立输入与写集才可并行；共享文件由原持笔者串行。
- 派发指向当前 spec、Phase/Task、研究原件与已有提交；摘要只补本次目标、写集、完成与停止条件，不复制全文。
- 重活交独立上下文，主会话收实际结果与原件；修复回原实施会话。

<a id="长任务怎么控制"></a>
## 长任务怎么控制

- `execution_budget` 只作可选人读参考：window_minutes、command_cap、wait_cap、retry_reserve 按真实来源记；缺观察写未观察，不补默认。
- 每三十分钟或五十命令对照一次预算与新增验收事实；达到 1.5 倍先停扩，达到 2 倍或连续一个检查窗无新事实，停当前空转路径并复盘（根因、验收是否过复杂、最小替代）。
- 在 Phase 边界、长命令前后与阻塞时写检查点：目标、已完成、未完成、命令、证据指针、下一动作；不新增状态对象或第二账本。
- 等待用事件通知与宿主完成回报，禁止 sleep/轮询空转；等待期间只做不写共享资源的活；同一参数查询只做一次。
- 子代理每十五分钟回报阶段、预计完成与新事实；两次无回报停该轴，核任务拥有的进程与资源。
- 并行前先列共享资源（同运行根、快照、仓库目录、输出文件）：同一处只有一个写主；后写者开工前重读当前字节。
- 普通命令显式 timeoutMs（通常 30 分钟，真实环境 90 分钟）；超时、取消与清理走 `task.captureCommand`；只回收本任务进程。
- 不可重试失败首次即零重试，停该外部路径并记恢复条件；审查 provider 的不可用、失败、超时、取消、无效输出与空 findings 按 `skills/wh-review/SKILL.md`，不套用超时/轮数上限，不换执行者。
- 判据与 `gate_cmd` 冻结；变更先给请求、成本影响、独立批准与用户重新确认；不改判据的合法修复不受阻。

<a id="方法"></a>
## 方法（12 步；每步细节只读 run-phase）

1. <a id="step-read-current-task-documents"></a>**read-current-task-documents**：核工作区、分支、状态、当前 Phase 与写集；接续时按 `skills/stage-handoff/SKILL.md` 回读材料与 facts；受保护类别先实读；授权外改动只停该处。按 Phase 卡「开工就绪表」跑一次，实际退出决定是否继续。
2. <a id="step-write-red-tests"></a>**write-red-tests**：消费冻结目标测试与 `DO NOT TOUCH`，实跑目标断言拿真 RED；导入/环境/配置失败不算目标 RED；无真 RED 不进实现。
3. <a id="step-implement-change"></a>**implement-change**：在允许文件/符号内做最小纵切，先接公开入口与真实消费者；越界或吞错即未完成。首写门与 diff-before/after 按 run-phase。
4. <a id="step-inspect-and-route-actual-tests"></a>**inspect-and-route-actual-tests**：先做测试环境四项检查，再按真实 changed files 选测试路线；环境失败不冒充目标 RED。
5. <a id="step-run-tests"></a>**run-tests**：跑声明测试面与 `gate_cmd`，用 `verify --action=execute` 或 `captureCommand` 保 argv、cwd、退出、原输出；先跑本任务自己的验收，再跑影响面。
6. <a id="step-inspect-acceptance-and-ui"></a>**inspect-acceptance-and-ui**：逐条跑真实场景对照 oracle；UI 按两尺寸截图与用户接受偏差；命令退 0 不等于验收通过。
7. <a id="step-scan-diff"></a>**scan-diff**：整体 diff 一次扫全部任务；核写集、消费者、错误传播、并发原子性、资源释放；扫描写权不转给审查者。
8. <a id="step-review-change"></a>**review-change**：对当前完整 diff、承接 AC、声明测试面与实际原件发起一次独立审查；同批派同源补充轴与外源 OCR；审查者不跑测试面。
9. <a id="step-analyze-review-findings"></a>**analyze-review-findings**：逐条保留原文并按内核 R5 四态处置（fixed/rejected_invalid/accepted_risk/needs_human）；有效问题回原实施会话，先列受影响 file/case，再只跑该集合；改完由原测试者复测受影响验收。
10. <a id="step-run-final-aggregate-and-ac-trace"></a>**run-final-aggregate-and-ac-trace**：所有实施任务结束后做一次最终聚合，逐 AC 消费沿途原件；对账实现、真实效果、测试与未覆盖项；最后 Phase 跑一次 `node tools/cli/run-checks.mjs --task-path <认证任务根>` 并存 stdout 原件，逐项读 `missing_steps`；exit 0 不证明步骤齐全。
11. <a id="step-stage-end-spec-analyze"></a>**stage-end-spec-analyze**：用 `skills/spec-analyze/SKILL.md` 对照原需、材料、实现、测试、发现处置与用户可见结果；缺项写未启动/未执行/失败/不适用/unknown/unavailable。
12. <a id="step-closeout"></a>**closeout**：按 `skills/stage-reflection/SKILL.md` 收口，保存并读回最终报告；逐条列「类别｜真实尝试 ref｜阻塞｜提供者｜恢复条件」；incomplete 不写成通过。Phase 收口按 `skills/norm-sync/SKILL.md` 读一次并记 changed/no-change；术语有变化按 `skills/grill-with-docs/SKILL.md` 写回并读回，未变写有来源的 no-change，含义未解交原 owner。

## 坐标与指针变更（首次盲评后补）

改模块卡、文档或合同里的坐标时，主段落改对不等于改完：

1. `grep` 全文旧值（含 `文件:行号` 与简写 `:行号`），逐处标「现行指针」或「历史反例」。
2. 现行指针必须全部改成当前角色；历史反例必须写明旧值已失效，且不放在会被当作入口的段落。
3. 把「全卡每个坐标都指向当前角色」写进成品检查；先跑这条，再跑原检查，两件都绿才算完成。
4. 判定不了是反例还是漏改时按漏改处理，回原写主；不拿「它只是说明」当理由。

<a id="six-class-dispatch"></a>
## 六类派发口径（四单元唯一一份）

| 类 | 谁做 | 交什么 |
| --- | --- | --- |
| 收敛 | decision-maker | 五行表、十一格卡、覆盖 |
| 规格 | phase-maker / spec-maker（规划路线由 task-maker 出 prd/tasks） | spec 增量、验收、Phase 卡 |
| 拆包 | task-breakdown 使用者 | 意图翻译、覆盖、每包人话卡 |
| 审查 | 独立审查者 | 一次审查与发现 |
| 领域 | grill-with-docs | 写回读回或 no change |
| 收口 | stage-close / stage-reflection | 交接与复盘 |

<a id="phase-三角色与七步顺序"></a>
## 三角色与七步顺序

- 开发者（唯一写手）：本 Phase 执行者；负责第 2–9 步、真 RED、最小 diff、测试面、AC 结果与 findings 自改；自审自签不在职责内。
- 独立审查者：不同上下文；实现就绪并明确通知后派，只判差异与发现，不跑测试面；交一次审查、翻译对照与 `delivery_surface: pass|needs_revision`（四项全齐才 pass）。
- 独立测试者：只读测试执行者，与审查者不同上下文；只跑声明的测试面并逐条验收，发现问题回开发者修，改完由同一人复测受影响项。
- 派测试的 brief 必须带齐五件：受影响 file/case、字面 argv、真实输入路径、Phase 卡验收条目、回执落点；缺一不派。
- 开发者不直接找用户：真歧义交主会话用 talk 问一次，答复回同一执行上下文。
- 审查与测试同批发出，不等待一个结束再派另一个；两方回报在开发最后确认前汇合。

<a id="phase-delivery-done"></a>
## Phase 交付完成（不是测试通过）

交付面四项全齐才 `pass`：文档与图、final-report、stage facts、归档范围；任一缺、读不到或读不全即 `needs_revision`，逐项写缺项、owner 与回谁（stage 事实项回 make-decision 写主）。交付面与代码同批提交，不新增检查者、入口门或第二账本。

## 人为门与审查点

- 改 AC、oracle、写集、方向或验收对象：回原决定人；代理不自行改材料求绿。
- 用户独占的凭证、不可逆动作或严重超授权风险：停该路径一次问清，给可直接回复的选项。
- 审查 provider 不可用不换执行者、不写通过；其余安全修复继续。
- 终末的 push、merge、归档与删除归 `stage-close`，本阶段不执行。

<a id="最后-phase终末承接"></a>
## 最后 Phase：终末承接

- 末 Phase 保留完整端到端串演，只作复核与必要未闭环 case 补充；业务、实现与效果 AC 的首次结论仍归承接 Phase。
- `run-checks` 十环：环 1–9 取真实状态，环 10 在 build_code 记 `skipped`，stage-close 后由原调用方补终态。
- 最终报告逐条承接 AC：编号、8 值档位、具名证据指针；未验项写类别、条件与 owner；不把 incomplete 写成通过。
- 测试充分性与检查可信度按 `skills/run-phase/SKILL.md` 与 `skills/backend-testing/SKILL.md`；终末独立原件保存、公共 status 消费与关闭动作按 `skills/stage-close/SKILL.md` 与 `skills/spec-analyze/SKILL.md`。

## 当前步怎么执行

主会话从本阶段步骤表投影当前卡，只读本步与必要前置；显式给任务根、材料根、阶段与当前步。

```text
node tools/cli/check-stage-steps.mjs --stage=build-code --step=N --card --task-path=<任务根> --material-root=<材料根> --phase=<当前Phase>
```

首次实际取技能正文前，按 `--card` 返回的 `skill.file#skill.anchor` 取本步技能，再把读取 argv 写成输入 JSON，交现有 `verify --action=execute` 捕获；同次 `receipt_ref` 是本次读取唯一身份。步骤检查追加 `--current-read-receipt=<receipt_ref>`；缺当次回执、路径或提交不符时本步记未判定。

显式跳过用 `--skip-with-gap=N --reason=<原因> --owner=<负责人> --recovery=<恢复条件>`；跳过后仍是第 N 步并带具名缺口。收口读同一报告的 `closeout.gaps`。

<a id="测试充分性与检查可信度"></a>
### 测试充分性与检查可信度

错在范围修：检查错时修检查本身或收窄其范围，不绕过检查、不在上下游加豁免。通过太易时先查观察方法：核断言、替身与夹具是否真能失败，再动实现。检查可信度的三值结论分为已验证/未验证/无法判断，不把未知写成通过；不替换 AC 的既有结果档位。同一修正复发时，把教训落为具名检查，先在有源真实历史错误上失败，再验证当前修复。

详细测试与失败面只读 `skills/run-phase/SKILL.md` 第 5–6 步与 `skills/backend-testing/SKILL.md`；本节不另立第二套测试门。

## 引用

- 执行细节：`skills/run-phase/SKILL.md`（第 2–9 步）。
- 共用规则：`skills/unit-kernel/SKILL.md`。
- 审查：`skills/wh-review/SKILL.md` 与 `skills/wh-review/contracts/build-code.md`（`build-code/phase` 面）。
- 阶段收尾：`skills/spec-analyze/SKILL.md`、`skills/stage-reflection/SKILL.md`、`skills/stage-handoff/SKILL.md`、`skills/stage-close/SKILL.md`。
- 协作与写入权、共享文件串行：`skills/unit-kernel/SKILL.md#共享文件写主`；写作规范：`skills/spec-specify/SKILL.md` 的 WR001。
- PR 描述按 `skills/stage-close/SKILL.md`；驾驶舱按 `skills/answer-as-page/SKILL.md`；固定来源与写作规范按 `skills/spec-specify/SKILL.md` 的 WR001；不指向被本候选替换掉的原节。
