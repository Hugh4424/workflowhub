# 编号对照表与机器字段放哪

## 编号对照表

每份材料恰好一张：正文中文编号与机器编号逐行对应；漏建＝材料未完成。

| 材料 | 编号对照表位置 |
| --- | --- |
| decision-log | 「旧编号对照」 |
| spec | Appendix B |
| PRD | 附录 C |
| Phase | 卡内「任务 N」与任务编号 |
| 阶段报告、交接 | 末尾「编号对照」；无机器编号时写「本材料无机器编号」 |

## 机器字段

集中在材料末尾，标「校验器用，人可跳过」；可折行，续行缩进。
首行不得为空或占位。
Phase 卡的任务卡必须在文件末机器块之前；放到机器块之后会被
`validatePostPhaseContract` 拒绝（`tests/contract/phase-contract-prose.test.mjs`）。

## 根

材料按 `specs/<task-id>/` 读；原件与证据按任务根 `quality/` 读。
