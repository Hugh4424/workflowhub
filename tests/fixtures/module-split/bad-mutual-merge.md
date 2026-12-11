### 报价校验与订单结算 — 并

- 业务句：下单后先校验报价再结算；失败信号是报价缺失却仍扣款。
- 候选模块：报价校验与订单结算（两个互相调用的功能）。
- 运行边界：`node tools/cli/order-runtime.mjs settle --order=<单号>` 一条触发；失败信号是退出非零并打印 `QUOTE_MISSING`。
- 验收边界：`tests/contract/order-settle.test.mjs` 的 `ORACLE-ORDER-SETTLE`，两个功能一起跑同一套断言。
- 回退边界：回退本模块改动就一起退回旧结算路径。
- 状态 owner：结算写 `orders/settled.jsonl`；报价校验只读 `quotes.json`。
- 依赖方向：入口 → 结算用例 → 报价校验函数；单向无环。
- 消费者：`tools/cli/order-runtime.mjs#settleOrder` 是生产调用点。
- 判定：并
- 依据：两个功能互相调用，放一起方便；运行边界与验收边界本来就同一条命令。
- 合并或例外的四件：理由：放一起方便；owner：订单模块 owner。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs tests/fixtures/module-split/bad-mutual-merge.md`，期望退出 1；证据落任务证据根，日期 2026-12-11。
