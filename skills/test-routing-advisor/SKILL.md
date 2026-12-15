---
name: test-routing-advisor
description: build-plan 逐 Task 预判、build-code 按真实 changed files 重判 simple、feature 或 fullstack 测试层级；只判类、选一条主测试路线，不执行测试、不改仓库。
---

# Test Routing Advisor

两类读者各取一次结论：build-plan 作者写 Task 预判，build-code 执行者在实施前按实际改动重判。
独立读 `changed_files`、`phase_count`、`test_command` 与阶段标识；禁止读取全局同名 skill，禁止执行测试，禁止修改仓库。
测试面、逐面测或不测的理由与可执行命令归项目与 Phase 卡（面可多选）：本技能不提供、不检查面清单，也不新增机器消费者、字段或枚举。
档位只服务人读预判与选一条主测试路线。

## 判类

- `simple`：只改文档、文案、静态配置，或单模块低风险改动；无接口、数据、权限、构建链变化。
- `feature`：一个功能域内的行为变化；需要目标单测和邻接集成测试，但无跨端或基础设施链路。
- `fullstack`：跨前后端、API/协议、数据库迁移、认证授权、部署配置、并发/事务。

`phase_count > 1` 不是单独升级理由；多个 phase 跨功能域时至少 `feature`。
风险不明时选能证明改动后果的**最小可证伪集合**，把未判定的**未知影响面**写进当次记录，不当作升级理由。
**全局重跑**只在改动对象是流程本身且局部无法证明时用：只执行**一次**，**事先说明**范围与理由（`docs/standard-workflow.md#专业质量`）。

## 输出合同

只输出一个 JSON 对象，不加 Markdown：

```json
{"routing_tier": "simple", "routing_rationale": "文档改动，不改变运行时行为", "result": "pass", "ts": "2026-07-14T00:00:00.000Z"}
```

- `routing_tier` 只取 `simple|feature|fullstack`；`routing_rationale` 非空，引用实际 changed files 或边界。
- 输入缺失、路径无法解析或输出不满足本合同记 `result: fail`；仍给最保守可判定 tier，点名缺哪个输入与恢复条件，不编造 changed files。
- `ts` 用 UTC ISO-8601。

## 写在哪里

- build-plan 预判：所属 `phases/P<n>.md` 的逐 Task 卡；pre/history 保留原 `tasks.md`。
- build-code 重判：task facts，同时保留原预判、实际改动与重判理由；两者分开保存，重判不覆盖原预判。

## 包外依赖与来源

- 改写本技能时读 `skills/spec-specify/SKILL.md#技能写作规范（WR001）`，唯一规范、不在此复制；搬运时同带该件。
- 权威登记：[catalog](../catalog.yaml#skills.test-routing-advisor)；本小卡非权威，缺 catalog 时向来源维护者取登记。来源 AgentHub `packages/core/agenthub/skills/test-routing-advisor/SKILL.md`，许可适用性 unknown。
