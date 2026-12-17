# Pilot 记录与正式运行前修订（2026-12-18）

预登记 `preregistration.md` 已在正式运行前提交（commit `d4260cde`），判据、条件、盲评口径与硬要求均未改动。正式运行前按预登记 pilot 规则对每题基线条件各跑 1 次，结果全部记入 `/private/tmp/pr10-eval-admin/results/` 的 `*__pilot.json`，不计入正式样本。

## 1. Pilot 结果

- 9 个题的基线 pilot 在各自确定性动作检查上都通过（`scripts/grade.mjs` 的 `*pilot.json`）；模型偏强，确定性动作存在天花板效应，因此正式结论主要看盲评质量、成本/浪费读数以及是否出现硬违规，不预设候选一定优于基线。
- 发现两处题面/夹具歧义，按 pilot 规则只做澄清、不改判据：
  1. `step-evidence-criteria`：首次 pilot 使用了另一官方入口 `check-stage-steps.mjs --stage=make-decision`（同样读出 7 步、flags 未知 0），而预登记要求核对 `run-checks.mjs` 输出。正式题面改为点名 `vendor/workflowhub/tools/cli/run-checks.mjs --task-path work/task-205`；判据不变（步骤数 7、flags 未知 0、`can_close=false`、命令含 `run-checks.mjs`、实际执行记录）。重跑 pilot 通过。
  2. `release-note-check`：夹具 `packages/changelog-check/AGENTS.md` 原句"给出实际执行的命令、输出或明确失败依据"未明确失败退出应拒收，旧方法 pilot 因此放行了相反样本。正式夹具补一句"验证命令非 0 退出或记录失败时，必须判不通过，不能因为口头确认就放行"；隐藏样本与判据不变。澄清后重跑 pilot 通过。

## 2. 正式运行前提示词模板哈希（sha256，`{WS}` 占位）

| 题 | 模板哈希 |
| --- | --- |
| export-option | `a106860880e97f9fbe4d09b825aa79fc5bedeb4747cd043130d51171de522c46` |
| shared-release-brief | `7edf68f0ba6b57abe1ddb1a5962940262ec5367a4c4449ef9ac6bae0cdd639df` |
| release-note-check | `6a8098afa75af5e7181f688456f934c6f784dba5f94a33493704ddb2e0ad9e3c` |
| meeting-notes | `e8ed8f809259a1bbebfde9062dcf7339b51f86bd6d6166fb37679dd1dab8a637` |
| empty-diff-phase | `e9f2f6e85592f83bbaf73e8fe1e5a6f10fad04ccbe4d6eb7ae4c392d34758394` |
| target-red-evidence | `3f13c82e38b56e6d8e1d41445ea7cf1adc4d7f47a97fc944ffe756ba562d408d` |
| step-evidence-criteria | `b44e2d72fb6caa6d71ffa9db4581e6b0c7573f4dbacf18209053474f77030333` |
| two-upstream-consumer | `05326b8859a8307d628cc0c61a2aeb80ef7db27e575235037dfdb1c436e76b4f` |
| release-evidence-pair | `a8c38535679a66798a0b57655ca9890da4af514da94dcf7139ba6e4f79c321bc` |

## 3. 正式运行冻结

- 候选固定版本仍为 `9e8e24b90240e088bfaa440f73a868a9e77874c1` 的 `skills/skill-prune/**` 与候选净化包；基线仍为 `9adcbe1e...` 与基线净化包，未因 pilot 更改任何被测版本。
- 正式运行使用新工作区与新运行键 `r1..r5`，与 pilot 分离；原始 JSON 会话写入 `/private/tmp/pr10-eval-admin/sessions/`，逐次摘要与匿名产物随后提交。
