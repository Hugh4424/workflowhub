# WorkflowHub 接口合同

版本/最后更新：2026-10-25。作用域：本项目当前任务。owner：public runtime及task API owner；consumer：CLI调用者、独立测试与任务作者。

## 依据与职责

[runtime facade](../../runtime/interface/runtime-facade.mjs)和[task handle](../../runtime/task/task-handle.mjs)是实际合同；schema与校验仍在原实现。

本件是专业规则读法与最小适用边界，不替代原字段、业务需求、判据或执行记录。捕获输出复用的唯一合同与分类器在 [src/capture-settlement/domain/reuse-rule.mjs](../../src/capture-settlement/domain/reuse-rule.mjs)（旧路径 `runtime/interface/output-reuse.mjs` 只 re-export 四个原符号）；本页只给正本锚、冲突判法与最小例子，不复制字段。

## 专业规则与失败边界

公共行为仅doctor/status/run/review/verify/confirm/authorize；请求在委托边界核兼容，不透传storage/framework内部表示。task必须由openTask以真实project/task身份打开，普通记录/命令/Git沿handle既有方法；appendRecord保create-only原件，命令exit/signal/timeout/cancel原样留存。输入非法与来源不可读保错误，不以空结果冒成功；具体参数只读原符号，不强加HTTP或OpenAPI。

**捕获输出复用合同的正本**：`src/capture-settlement/domain/reuse-rule.mjs` 的 `CAPTURE_SETTLEMENT_CONTRACT`（身份/形状/语义/异常/状态五要素）、纯分类器 `classifyCaptureOutput` 与候选选择 `selectCandidateRef`；真实调用链是 `tools/cli/stage-runtime.mjs#captureOutputSettlement`（唯一装配）→ `src/capture-settlement/usecases/settle-capture-output.mjs#createSettleCaptureOutput`（用例经 `runtime/interface/capture-settlement-receipts.mjs` 取数、经 `runtime/interface/run-command.mjs#createReceiptPublisher` 的 `publishReceipt` 写回）→ domain，`tests/contract/clean-architecture-contract.test.mjs` 与 `clean-architecture-capture-compat.test.mjs` 引用同一符号；候选选择 `selectCandidateRef` 的覆盖在 `tests/contract/clean-architecture-capture-layers.test.mjs`。字段只读模块入口，本页不复制第二份。

**冲突怎么判**（分两层，别把「行为变」都当成「加载期拒认」）：加载期拒认＝五要素与各层键集不符、`identity.subject`/`caller` 不是固定串、`shape.input` 的值不在 `plain-object`/`non-empty-string`/`Uint8Array` 三词内、`state.replay` 不是 `false`；这些副本在 import 时抛 `OUTPUT_SETTLEMENT_CONTRACT_INVALID`。改成词表内另一个允许的类型词、改 `exceptions.invalidInput` 的值或 `semantics.reasons` 文本**不拒认**：分类器的拒绝与返回跟着新值变（反例在合同测试）。其余 `state`/`exceptions` 文本只是声明，没有消费点，改了行为不变。合同自身缺 `exceptions.invalidInput`（缺失或空串）时以固定码 `OUTPUT_SETTLEMENT_CONTRACT_INVALID` 失败（owner=`runtime/interface owner`，反例为合同测试的 `empty-code.mjs` 副本）。分类器对非法入参抛合同里的码，调用方把它转成 `deduplication: unknown (<原因>)` 并保留新输出。读到一份自称合同的文件时，先看它能否被 import 并通过上述加载期校验，再看真实调用方与测试是否 import 同一路径。

**最小可复制例子**（在运行者当前检出的 workflowhub 仓根执行；不要 `cd` 到任何已归档/已删除的工作树）：

```text
cd <项目根>
node tools/cli/stage-runtime.mjs verify --action=execute --stage=build-code --project=workflowhub --task=<本次任务 id> --task-path=<任务根> --input=<任务根内的 input.json>
```

`<项目根>` 是运行者自己的仓根；`<任务根>` 是已认证任务目录（如 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/<任务 id>`）。`--input` 按给定路径读取；符号链接或 realpath 别名（例如 macOS 的 `/tmp`）会被 `TASK_PATH_ALIAS` 拒绝，所以本任务把输入放在任务根内，便于回读与复核。输入 JSON 至少 `{"argv":["node","-e","console.log(1)"],"slug":"p2-contract-example"}`；正常跑核 `exit_code` 0、`output_ref`/`receipt_ref` 为新文件、无 `output_disposition`；复用跑把正常跑的 `receipt_ref`/`output_ref` 填回，得 `reused: <output_ref> (same bytes)`；错配跑填另一个 `output_ref`，得 `deduplication: unknown (candidate receipt/ref mismatch)`。三情形完整输入与 stdout 对照的历史原件在旧任务根 `.../clean-architecture-module-boundary-20261209/quality/tests/d6-executable-example.md`（历史只读，未随本任务重建，本任务根无此文件）；本任务在认证任务根上重跑的三份原件在 `.../clean-architecture-project-rules-20261211/quality/evidence/build-code/P5/acceptance/AC-RULES-012/T002/contract-002/d6/`（正常、复用、错配各一份 stdout；错误/失败分支与输入同目录），被引用文件的当前字节以 `shasum -a 256 <path>` 现场复算为准，本页不保存跨任务指纹。

## 真实consumer与接缝

`tools/cli/stage-runtime.mjs`消费public facade；方法作者经`openTask`消费appendRecord/captureCommand，现有resolver只消费bundle，不证明方法运行。

## checker 与 runtime 的共享事实

`tools/cli/check-stage-steps.mjs` 的生产调用共用下列 8 个顶层导出和 `directionMaterialApi()` 的 7 个成员。名单口径是「非测试的生产调用」：测试缝与只在本文件内部使用的导出不列；新增运行时 import 同批登记本节，删改名单内符号同批改调用点。

### 顶层导出（8）

| 导出 | 真实调用点 | 返回与失败 |
| --- | --- | --- |
| `solutionResearchGateGaps` | `tools/cli/check-stage-steps.mjs#runStageStepsCheck`（调研出口和拆包前）、`tools/cli/dispatch-package.mjs:950`（派包前） | 返回 `string[]`：空数组＝没发现缺口。两类句子的前缀不同：早退类（材料根未取得、归属不合规（不属于当前任务／形状不符／遗留任务缺 target_repo_root／Git common dir 不可比／另一仓库 worktree）、任务身份不可读、decision-log 读不到或没有「方案调研与确认」一节）以「方案调研出口：」或「方案调研出口未留痕：」开头；内容缺口（四件缺项、研究原件不可读、版本不一致、答复与当稿不对版等）是无前缀人读句，如「题面」空缺，调用方不得用前缀分类。不抛。 |
| `breakdownArtifactCheck` | `tools/cli/stage-runtime.mjs#planningBreakdownGaps`、`tools/cli/dispatch-package.mjs:951` | 返回 `{ gaps, sections, readout }`：`gaps` 是 `string[]`，空＝三节齐；`sections` 是命中的节，`readout` 只作人读、不作判据。不抛。 |
| `requirementsDiscoveryGateGaps` | `tools/cli/stage-runtime.mjs#stageRuntimeMain` | 在同一拟写稿上核正式意图变更所需的交接、独立分母、覆盖与确认，返回逐项缺口。草图认可不能替代这组原件。 |
| `installedSkillBytes` | `tools/cli/stage-runtime.mjs#archiveStepSource` | 只从安装根内读取已声明方法的 Markdown 原件，返回 Buffer。路径越界、链接或源不可读均抛错，归档时整件哈希须与读取事件一致。 |
| `formalIntentChanges` | `tools/cli/stage-runtime.mjs#stageRuntimeMain` | 返回 `string[]` 变化描述：空＝四件正式值没变。不抛。 |
| `firstCardInput` | `tools/cli/stage-runtime.mjs#preDispatchFirstCard` | 返回 `{ present, gaps, facts }`：首卡读不到或没给任务根 → `present:false`、`gaps` 为空、原因在 `facts`；首卡在场 → `present:true`，`gaps` 给出首卡缺口。不抛。 |
| `runStageStepsCheck` | `tools/cli/run-checks.mjs:1339`；本文件 CLI 的 `--card`／`--step` 主路径 | 返回报告对象：`errors`（`string[]`，缺证据记 gap、不抛）、`step_gate`（步门判词；缺投影按未过）、`convergence.gap_codes`、`skill_binding.ok`、`common_steps.ok`、`level`。步骤定义读不到时该阶段记 `definition:'unavailable'` 并进 `errors`，不按「未留痕」报。 |
| `directionMaterialApi` | `tools/cli/run-checks.mjs:440`、`:1342`、`:1367`；`skills/spec-plan/scripts/build-decision-baseline.mjs:369` | 返回成员对象，下表 7 个成员是运行时合同面；对象里另有 checker 内部使用的成员，不在名单内。不抛。 |

### 方法读取与回执

步骤卡给出 `reading_skill`，显式选中的方法按原件中的锚读取。
`resolveCommonSteps` 只在挂载步将共用的 `section` 纳入 `method_refs`。执行者可从 `card.skill_refs` 读取，不能拿共用方法的回执替代主方法。
`--read-step-skill` 返回的小节正文和 `section` 绑定片段，`event` 的六字段继续绑定整份原件；Phase 内读取传 `--phase=P<n>`（匹配 `/^P[1-9][0-9]*$/`），`event` 追加 `phase` 字段。
`original_ref` 相对安装根，宿主 verify 将同一哈希的原件只保存一次，`skill_original_ref` 相对任务根。
读取命令本身只读，历史整件回执按原字节验证。当前安装源已变化时不能用旧快照证明当前读取。
卡片列出的可见字节与整件字节分开计量，均不代表实际模型 token。

同一步需先拆包再读作者方法时，主方法的读取命令绑定先前的拆包回执。
核多步时可逐步重复传 `--current-read-receipt`，同一步同一 Phase 只传一份；带 `--phase` 的回执按 Phase 分键绑定到同名检查，另一 Phase 的更晚同技能捕获不使本 Phase 回执失效，主方法回执沿原命令核对拆包原件。
单一阶段不带 `--step`、`--card` 的全阶段报告核实际留痕，不能把自己判为已核回执。
收口单步另以 `--stage-gate-ref` 消费该次成功捕获，缺件、错阶段、部分范围或过期都不能通过。

### `directionMaterialApi()` 的生产成员（7）

| 成员 | 真实调用点 | 返回与失败 |
| --- | --- | --- |
| `convergencePointerRefs` | `tools/cli/run-checks.mjs:444`、`:1398` | 返回去重后的收敛清单相对路径 `string[]`；没有指针＝空数组。不抛。 |
| `coldReadGaps` | `tools/cli/run-checks.mjs:478` | 返回 `{ gaps, errors }`：`gaps` 是 `string[]`，空＝冷读面没发现缺口；`errors` 带包名，供报告。不抛。 |
| `fiveMaterialDeclarationGaps` | `tools/cli/run-checks.mjs:490`；`skills/spec-plan/scripts/build-decision-baseline.mjs:370`、`:437` | 返回 `{ present, gaps, errors }`：缺整块声明时 `present:false` 且五类缺口各具名；在场时 `present:true`。不抛。 |
| `fiveMaterialHeading` | `tools/cli/run-checks.mjs:482` | 固定串 `五件同包原件`，是值不是函数，没有失败分支。 |
| `convergenceChecklistGaps` | `tools/cli/run-checks.mjs:1433` | 返回去重后的 `string[]`：`未收敛：<包名>` 前缀是机器生成，其余为具名缺口；空＝该表没发现缺口。不抛。 |
| `gapFailureCode` | `tools/cli/run-checks.mjs:1440` | 返回 `PACKAGE_UNCONVERGED`／`EVIDENCE_MISSING`／`DIRECTION_MATERIAL`／`UNCLASSIFIED` 之一；只读文本，不抛。 |
| `convergenceExitCode` | `tools/cli/run-checks.mjs:1343`、`:1440` | 返回 `0` 或 `1`。`gap_codes` 不是数组抛 `TypeError`，`code` 为 `GAP_CODES_INVALID`；数组里有表外码抛 `TypeError`，`code` 为 `GAP_CODE_UNREGISTERED`。 |

### 失败语义

- 空数组不等于通过：`gaps`／`errors` 为空只表示本次判据没发现缺口，不是阶段完成、不是验收通过。
- 命令四个退出码：`0`＝范围内没有阻断；`1`＝真缺口（步门未过、收敛码 1、consumer 拒绝等）；`2`＝输入非法（「不支持参数」「参数缺值」「未知阶段」「--step 必须为正整数」）或 consumer 未执行、技能读取未执行；`3`＝consumer 不可判定。退出 `0` 不表示阶段完成。
- 两个 `TypeError` 码只在 `convergenceExitCode` 触发：传非数组得 `GAP_CODES_INVALID`，传表外码得 `GAP_CODE_UNREGISTERED`；表外码是具名输入错误，不静默退 `0`。
- `UNCLASSIFIED` 只记录、不拦；`DIRECTION_MATERIAL` 只在方向阶段退 `1`。

### 正控根与负控

- **正控只许两种**：① 本任务真实材料根 `<workspace_root>/specs/<task_id>`（`task.json` 有 `workspace_root` 时必须与它 `realpath` 精确相等）；② 隔离夹具（临时 storage＋`createTask`＋`initializeTaskStore`＋临时 worktree 里的 `specs/<task_id>`，级别行写「用户选择：规划」＋紧随它的可读「原 ref」）。
- **形状与归属**：没有 `workspace_root` 的遗留任务只接受 `specs/<task_id>` 形状（basename＝`task_id`、父目录名＝`specs`）且与该任务 `target_repo_root` 同 Git common dir；两种都不成立就是根不合规。
- **归档根只作负控**：`specs/archive/**` 下的规划根必须被拒（退出非零），拒绝串含「第 N 步：材料根」并接两种根拒绝之一（`材料根不属于当前任务`／`材料根不是 specs/<task_id> 形状`），且不含「方案调研出口：材料根」。研究出口的旧前缀「方案调研出口：」保持不变；规划第 5/7 步派包前先判根，normal／small／root 的第 4/9 步行为不变。
- **记录四字段**（正控两条、负控两条）：`root`（绝对路径）、`kind`（`task-material-root`／`isolated-fixture`／`negative`）、`owner_task_id`（该根 `task.json` 的 `task_id`）、`command`（逐字 argv）。`command` 必须含 `--material-root=<root>`，`--task-path` 指向 `owner_task_id` 的任务；`root` 与 `command` 里的 `--material-root` 逐字相等；`kind` 与退出码同向（正控可非零但不得是根拒绝，负控必非零）。下一个 Phase 的验收判者接收前先读这四行。
- **复算命令**：`grep -rn '^import .*check-stage-steps\|await import(.*check-stage-steps' --include=*.mjs tools runtime skills`（期望 4 个文件、7 行）；名单口径：29 个顶层 `export` − 6 个名单内顶层导出 = 23；其中 `gapFailureCode`／`convergenceExitCode`／`convergenceChecklistGaps` 同时是名单内 7 成员，只在「顶层 import 零命中」意义下算名单外，其余 20 个对生产 import 与 `.directionMaterialApi()` 成员解构都零命中。合同 13 项与生产实际调用符号集合双向相等，自动断言在 `tests/contract/material-root-positive-control.test.mjs` 的 `ORACLE-P38-LIST`。

## 反例与核对

反例：复制接口/质量字段表并以本文存在宣称真实任务通过，或失败改成默认成功；合同冲突副本（改 `identity.subject`、删 `state`、把 `state.replay` 改 `true` 或删 `semantics.reasons.bytesMismatch`）若仍能加载或判出 `reused`，说明正本不是唯一，由 `tests/contract/clean-architecture-contract.test.mjs` 的 `ORACLE-CAPTURE-CONTRACT-CONFLICT` 复跑。独立reader从项目AGENTS到本入口、正文和具名原源，选一正常及无效输入核唯一owner/错误方向；执行结果只写任务原件，不写本文为pass。

## 缺口与维护

未读具体任务的权限、环境、并发和服务效果保持unknown，由对应任务/专业owner补真实原件；仅暂停依赖缺规则的判断，安全工作继续。修改本件先核适用原源/consumer，不从当前偶然实现推应然标准；原源变化同步必要导航，不清洗历史。
