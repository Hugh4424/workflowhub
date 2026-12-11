### 订单结算 — 拆

- 业务句：下单后判断这一单能否按已有报价结算；失败信号是报价缺失却仍扣款。
- 候选模块：订单结算（一个业务能力：报价校验后结算）。
- 运行边界：`node tools/cli/order-runtime.mjs settle --order=<单号>` 一条触发；失败信号是退出非零并打印 `QUOTE_MISSING`。
- 验收边界：`tests/contract/order-settle.test.mjs` 的 `ORACLE-ORDER-SETTLE`，改结算不改报价校验。
- 回退边界：单独回退结算改动就恢复旧扣款路径；回退后旧命令仍能跑。
- 状态 owner：订单结算写 `orders/settled.jsonl`，报价校验只读 `quotes.json`。
- 依赖方向：入口 → 结算用例 → 报价端口；无反向边。
- 消费者：`tests/contract/order-settle.test.mjs` 是唯一调用点。
- 判定：拆
- 依据：运行边界是独立命令、验收边界是独立 oracle、回退边界能单独回退，三条都成立。
- 合并或例外的四件：不适用；本卡判定为拆，并/例外四件不填。
- 验收命令与证据：`node skills/module-split/scripts/check-split-card.mjs tests/fixtures/module-split/bad-test-only-consumer.md`，期望退出 1；证据落任务证据根，日期 2026-12-11。
