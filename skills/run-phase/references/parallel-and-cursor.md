# 多 Phase 并行、三角色派发回执与游标

## 何时补位

make-decision 的设计并行和开发并行分开计。
设计侧最多 5 个包收敛，确认一包补一个就绪包。
普通与小改动由主会话维护 `spec.md` 与 `phases/index.md`，作者交本包 Phase 和审查记录。
开发侧按[并行条件](../SKILL.md#multi-phase-parallel)最多 3 个 Phase 同时在途，提交一项才补一项，审测和修复期间不补位。
共享工作树或资源未隔离时按原写主串行，不为凑满名额开工。

## 实际派发

主会话只派 dev。
该 Phase 开发者通知实现就绪后，由开发者自派 test；test 明确回报后，再由开发者自派 review。两者只读、独立，结果直接回原开发。
各次派发沿 `skills/decision-maker/templates/package-context.md` 填当前角色的一页输入。
上下文对象 `ctx.stage` 取 `build-code`，`ctx.phase_id` 取物理卡的实际编号，如 `P2`。
小改动调用本执行单元也用这个角色路由，阶段交付仍归 make-decision。

- **dev**　按 `workflows/build-code/references/phase-roles.md#开发上下文` 交背景、改动、不做、依赖、验收和回报约定，含本轮写集、上游提交、原件指针与逐条意图。
- **review**　按[第 8 步](../SKILL.md#step-review-change)交真实差异、来源、涉及模块与消费者、承接验收、执行原件、审查范围和交付四项。
- **test**　按[角色](../SKILL.md#phase-roles)交受影响文件与用例、字面命令、真实输入、验收条目和回执位置，不给开发者的判断。

先按模板对该份上下文单独 `--check`，非零退原派发者补，不带角色或输出参数。
通过后走同一 `tools/cli/dispatch-package.mjs` 生成入口，去掉 `--check`，带 `--role=<dev|review|test>`、`--target-commit=<实际目标提交>` 和 `--out <任务根>/quality/evidence/phase-dispatch/<P>/<role>/`。
每个角色只生成自己的 `executor-brief.md`：dev 写 Phase 实现、声明写集与就绪回报；test 只读 Phase 卡与真实差异，经认证 `verify --action=execute` 跑声明测试并回开发；review 只读 Phase 卡、真实差异与项目规范，把 findings 回开发。
角色目录独立，实际发出的宿主消息附该角色的 `executor-brief.md`，回传引用同一 origin 与 `dispatch-receipt.json`。
收件人先核阶段、Phase、角色、权限和所用技能，拒收旧设计指令、错包或别的角色的任务书。
Phase 内读步骤技能（`--read-step-skill`）与跑步骤检查时都传 `--phase=<当前Phase>`；多 Phase 同一步的回执按各自 `--phase` 绑定，互不判旧。
按实际派发留宿主调用、执行者、时间与收到的指令，生成文件不能证明已派发。
补测直接回原测试者，阻塞复验按内核 R1 回原首审者，不覆盖首派回执、不再生成普通审查任务。

## 读回本次身份

按 `workflows/build-code/references/terminal-detail.md#收口读回` 核提交身份。
只有未提交差异时保留工作树现状、真实差异与提交身份缺口，不提前提交、覆盖旧件或把开工基线记成实现提交。
收口逐份读三角色回执和证据原件，按 `phase_id` 与实际 base commit 定位。
多 Phase 并存时缺 `--phase` 会报「当前 Phase unavailable…」或 `DISPATCH_PHASE_UNBOUND`，补 `--phase=<P#>` 再判，不按行号猜。

`phase_progress` 按 `phase_id` 分键，只覆盖本 Phase 最近落点，不证明完成或执行顺序。
每张卡以该次写入的 `phase_progress.base_head` 为基线，游标位置不得当基线。
并行卡可以从同一 HEAD 开工。
