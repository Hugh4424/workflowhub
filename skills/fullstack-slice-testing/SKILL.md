---
name: fullstack-slice-testing
description: build-code 确认真实跨边界改动后，用最小真实链路复现一条用户可观察 slice；build-plan 不调用本技能。
---

# Fullstack Slice Testing

build-code 按 changed files 确认改动跨前端/API/后端/数据库、认证/协议/并发，或边界不清时，跑一条用户可观察 slice：
启动/健康 → 输入 → 真实请求 → 服务 → 持久化 → 返回 → 前端呈现，再跑失败与恢复。
端口、进程、fixture、schema、协议与清理按真实环境保留；mock-only 一层绿不代替 seam。

断言、替身、缺 RED 与执行事实读 `skills/backend-testing/SKILL.md#行为测试与证伪` 与「执行事实」；同一循环贯通真实链路，记适用截图与未覆盖 seam。
写作读 `skills/spec-specify/SKILL.md`（WR001）；来源登记见 `../catalog.yaml#skills.fullstack-slice-testing`。
