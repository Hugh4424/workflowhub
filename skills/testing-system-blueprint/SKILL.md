---
name: testing-system-blueprint
description: 在 build-plan 为每个 Task/Phase 生成分层测试和证据策略。
---

# Testing System Blueprint

build-plan 的 advisory 设计输入，不是通过、开始、继续或完成的 gate；设计写进 spec 全局策略与物理 Phase 的逐 Task 卡，pre/history 只留 plan/tasks。
本技能先定测试面与判据；层级归 test-routing-advisor，执行归 build-code，不重跑蓝图、不建第二 ledger。

## 先读这张表

| 何时读 | 读哪里 |
| --- | --- |
| 判测试层级（simple／feature／fullstack） | [test-routing-advisor](../test-routing-advisor/SKILL.md)：只判类，不定义测试面 |
| 写 oracle、替身或缺 RED 的设计 | [backend-testing「行为测试与证伪」](../backend-testing/SKILL.md#行为测试与证伪)；设计字段用同文件「执行事实」 |
| UI 面的加载／空／错误／边界／a11y | [frontend-testing「UI 交付合同」](../frontend-testing/SKILL.md#ui-交付合同) |
| 写共用测试数据 | 下面「测试数据准备」；细节正本是夹具头与它的 ORACLE-P4 用例 |
| 改本技能文字 | `skills/spec-specify/SKILL.md` 的 WR001 |

## 每个 Task 设计什么

在 Task 卡上列 scope、风险维度与层级、执行器，再写四件：正常与负例、同一 `gate_cmd` 的目标 RED→GREEN、具名失败断言、STOP 与恢复；四件属 Task，Phase 摘要不代、不另建一份设计。
覆盖七维，每维给结论或具名「不适用」理由，不能只写单测通过：行为与状态数据流、错误／取消／恢复、权限与安全、并发与原子性、跨模块 seam、可观测性与来源、UI。
层级按真实改动选、不凭规划标签，风险不明时把未判定的影响面写进当次记录。
测试面与逐面理由按项目在任务「测试标准」及[规划路线](<../../workflows/make-decision/flows/planning/SKILL.md>)的测试设计步骤声明（历史 build-plan 第 7 步只读存于 `skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md`），本技能不定义面、不新增 gate、不执行测试、不提前造入口；post 只写本 Phase 写集与受影响来源，旧 snapshot 只读、不建跨 Phase 绑定；实际结果与 ref 归 build-code task facts（缺失记 unknown／incomplete），不造 pass。

## 测试数据准备

测试数据的内容与四项约定归本技能（唯一数据 owner）；build-plan 在统一准备段写四项，build-code 按它准备并留原件。不建第二 owner、不写固定配额；上限写「为什么需要这么多」的依据，按真实消费入口的实际输入量算；跨项目建库与实库处置记具名缺口。

- **来源与上限依据**：先复用既有标准数据集，否则用同一合成 seed。
- **一条可重复命令**：`node tests/fixtures/execution-quality/prepare-test-data.mjs --data-root <显式隔离根> --sample-version 1.0.0`；同一 seed 复跑得到同一字节。
- **版本或账本落后即失败**：请求版本或现有样本版本落后即非零退出并点名两个版本，缺根或缺版本在产生样本前具名失败。
- **清理四问**：谁拥有（根归调用者，只清清单内自有对象）、何时清（同进程 finally、afterEach 或 `--clean`）、清什么（`manifest.json` 列出的文件）、完成信号（`--clean` 回执 `complete:true` 且根为空）。

隔离根、锁、退出码与符号链接行为以 `tests/fixtures/execution-quality/prepare-test-data.mjs` 头注释和 `tests/contract/temp-dir.test.mjs` 的 ORACLE-P4 用例为正本，本技能不复述，也不声称 TOCTOU 窗口已消除；真实测试入口与它的配置解析者不在夹具写集，属具名缺口：owner=测试数据负责人，时点=该入口纳入写集的后续任务。

## 来源与依赖

[catalog](../catalog.yaml#skills.testing-system-blueprint) 是登记来源，正文非权威，缺登记找维护者；AgentHub 来源路径、采用范围与许可适用性 unknown，见登记。
