# 包 B 上下文：合同与同源（AC2）

## 本包结果

`specs/api/contract.md#专业规则与失败边界` 写出合同正本选择与冲突判法；`runtime/interface/output-reuse.mjs` 加 `classifyCaptureOutput` + `CAPTURE_SETTLEMENT_CONTRACT`；`tools/cli/stage-runtime.mjs:1179` 改为调用它；两个既有契约测试同步；新增合同测试；D6 可执行例子。

## 消费者

T003 模块入口核对与可执行例子；T006 术语与合同指针；T008/T009 语义与状态判据。

## 验收

AC2：D3 + D4 + D6；五要素 5 正 5 负；冲突副本拒认；删合同导出/导入红；可执行例子三情形。

## 具体要设计清楚

1. **合同对象 schema**：`CAPTURE_SETTLEMENT_CONTRACT` 的 `identity`/`shape`/`semantics`/`exceptions`/`state` 各有哪些键、值是什么。非法入参统一 `OUTPUT_SETTLEMENT_CONTRACT_INVALID`；保留 `OUTPUT_REUSE_*`、`OUTPUT_SETTLEMENT_FAILED`。
2. **分类器**：`classifyCaptureOutput({priorReceipt, observedInvocation, candidateRef, previousBytes, freshBytes})` 的入参校验、返回形状（`{kind:"reused", outputRef}` / `{kind:"unknown", reason}`）、什么时候调 `isSameInvocation`/`isSameBytes`。
3. **CLI 改法**：`captureOutputSettlement` 保留读文件、路径/安全校验、disposition 字符串；判断交给分类器；改前改后逐行说清。
4. **两个既有测试**：`clean-architecture-sample.node-test.mjs:59-60/:64-65/:96/:148-160/:155` 怎么改；`stage-evidence-contract.test.mjs:131-159` 哪些冻结、哪些新增。
5. **五正五负用例**：每条输入、期望返回值或错误码；测试文件与子测试名。
6. **D6 可执行例子**：正常/复用/错配三输入、命令、期望 `exit_code`/`output_ref`/`receipt_ref`/`output_disposition`。
7. **回退**：撤新增判定/调用，保留 T001 两谓词；恢复既有断言改前字节；删新声明/测试；恢复 move-map。
8. **风险**：合同对象变文档副本、分类器只是转发、测试改绿但没证明同源、`run-command` 是否要改。

## 不做

不写 spec；不改 `specs/backend/architecture.md`（包 A 的写集）；不统一所有模块；不建文档生成体系；不在 `api/contract.md` 复制模块字段。

## 开工先读

`context/shared-context.md`；`skills/spec-maker/SKILL.md`；`skills/unit-kernel/SKILL.md`；`skills/spec-plan/SKILL.md`；`skills/spec-plan/templates/phase-template.md`；`skills/material-writing/SKILL.md`；`skills/wh-review/SKILL.md`；`skills/wh-review/contracts/spec-maker.md`；`skills/backend-testing/SKILL.md`。
