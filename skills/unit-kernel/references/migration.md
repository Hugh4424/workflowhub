# 定义迁移对照（清重复正文时读）

每条规则原来散在哪、迁到本内核哪一条、原处留什么指针、为什么保留；未迁完的逐行写保留理由、owner 与移除条件。

| 规则 | 原来在哪 | 迁到本内核 | 原处保留什么指针 | 为什么保留 |
| --- | --- | --- | --- | --- |
| **十一格名单（保留，未迁完）** | `workflows/make-decision/SKILL.md` 第 9 步「十一格是结果、…、配套与影响」一句 | 定义已迁 R6；**名单句保留在原处** | 保留原句并加 R6 指针 | 被 `tests/contract/convergence-card-contract.test.mjs:50,108` 与 `tests/contract/module-convergence-card.test.mjs:25,89` 逐字锁定，P1 不改测试。owner＝内核作者；移除条件＝这两条合同测试的真实读者改为读内核后再删 |
| **v2 决策日志模板十一格表（保留，未迁完）** | `skills/decision-log/templates/decision-log-template-v2.md:233-248` 的「格 / 写什么」表（被 `skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md`、`workflows/make-decision/SKILL.md:123` 消费） | 定义已迁 R6；模板表保留 | 模板只留占位提示，加 R6 指针 | 不在 P1 写集（属 P10 的 MODIFY 路径），P1 不改。owner＝P10 方向作者；移除条件＝P10 把模板表改为引用内核 R6 后删表内提示语义 |

被删的重复正文都在上表有行；标「保留，未迁完」的行是被其它冻结合同或写集边界挡住的部分，逐行写了 owner 与移除条件，不是默认留双份。

**谁读**：只在清理重复正文、判断某句能否删或改指针时读；日常执行阶段步骤不读本文件。
