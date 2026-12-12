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

## 反例与核对

反例：复制接口/质量字段表并以本文存在宣称真实任务通过，或失败改成默认成功；合同冲突副本（改 `identity.subject`、删 `state`、把 `state.replay` 改 `true` 或删 `semantics.reasons.bytesMismatch`）若仍能加载或判出 `reused`，说明正本不是唯一，由 `tests/contract/clean-architecture-contract.test.mjs` 的 `ORACLE-CAPTURE-CONTRACT-CONFLICT` 复跑。独立reader从项目AGENTS到本入口、正文和具名原源，选一正常及无效输入核唯一owner/错误方向；执行结果只写任务原件，不写本文为pass。

## 缺口与维护

未读具体任务的权限、环境、并发和服务效果保持unknown，由对应任务/专业owner补真实原件；仅暂停依赖缺规则的判断，安全工作继续。修改本件先核适用原源/consumer，不从当前偶然实现推应然标准；原源变化同步必要导航，不清洗历史。
