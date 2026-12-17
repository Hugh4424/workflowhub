# Phase 派发：预算、验收六件与三角色回执

本文件是 `skills/phase-maker/SKILL.md` 移出的两节正文的逐字正本（正文只留指针）；行文与原文一致，不另加判据。

## 派发预算与验收六件

写卡与派发前先读 `skills/spec-plan/templates/phase-template.md#派发预算`：Phase 卡的派发与并行说明节指针打不开时派发退 `INPUT_UNREADABLE`，七步流程指针缺失或不足七步时退 `SEVEN_STEPS_MISSING`；派发预算数字（`soft_min`／`hard_min`／`source`）2026-11-29 已退役，不再要求写、也不再与卡逐字比对。`check-phase-acceptance.mjs` 读每条验收六件（怎么验／测试数据从哪来／怎样算通过／证据是哪一份／谁判／什么条件停手），缺一件退出非零。

## 三角色三次派发与回执

build-code Phase 的 dev／review／test 三次派发各用独立 out 目录，并在派发命令带 `--role=dev|review|test --target-commit=<开工基线或实现提交>`；`tools/cli/dispatch-package.mjs` 每个角色只写该角色的 `executor-brief.md` 与 `dispatch-receipt.json`。阶段收口按 `quality/evidence/phase-dispatch/<P>/` 读三份回执；同目录不同角色会被拒（`DISPATCH_RECEIPT_COLLISION`），缺角色、错 commit、错 Phase、补录或计数不符时不收口。按 test → review → 审后提交的顺序，测试与审查时实现尚未提交，`implementationCommit` 合法等于 `baselineCommit`，此时 review／test 回执的 `target_commit` 等于开工基线算有效；只有回执 commit 与对应角色应核的 commit 不一致时才判 `DISPATCH_COMMIT_MISMATCH`。
