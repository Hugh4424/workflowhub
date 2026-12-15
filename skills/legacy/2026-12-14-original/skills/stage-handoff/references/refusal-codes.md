# 拒发码处置（stage-handoff 搬运原文）

本文件是 `skills/stage-handoff/SKILL.md` 步骤 5 拒发码表与「另三类」处置（原 71–82 行）的逐字搬运，没有改写、缩写或摘要；主文件该处只留「看到码回谁」一句＋码名。

四类拒发，每条写清「看到这个码做什么、回谁」：

- `HANDOFF_ASSERTION_REQUIRED`：没有同一令牌，或令牌不是本次由 `assertStageHandoffPublish` 签发；先按上一句取同一令牌再发。直写会在 `quality/evidence/closeout/external-writes/` 留一条 `handoff_assertion_bypass` 记录，那是失败留痕，不是发布许可；回原 stage owner 核发布路径。
- `STAGE_REFLECTION_MISSING`：当前 stage 行没有七项聚合、`record_refs` 打不开或 `cost_ref` 不是账本行；回阶段收口执行者（owner＝原 stage owner）补齐 `facts.jsonl` 阶段行七项后重发，不造七项。
- `COST_LEDGER_MISSING`／`COST_LEDGER_EMPTY`：账本不存在、没有 27 列真实数据行，或复盘 `cost_ref` 与最新行不一致；回阶段成本记录者按既有成本入口补一行，缺行不发。
- `HANDOFF_POINTER_MISMATCH`：指针的 `handoff_sha256`、`cost_line_ref`、`spec_analyze_ref`、`fifth_line_ref`（读不到阶段复盘或晋升行）与本次不符，或 `handoff_path` 已存在且字节不同；回原 pointer owner 改同一份 `quality/evidence/p9/<stage>-handoff.json` 后重取令牌重发，不换固定名。

另三类各按名字处置：

- `HANDOFF_POINTER_MISSING`：收口步骤没声明 `closeout_handoff_ref` 指针，或指针不可读；回 pointer owner 补声明。
- `HANDOFF_ALREADY_PUBLISHED`：同字节已发布过；不新增第二份，改用既有 ref 读回。
- `RECORD_SEQUENCE_EXHAUSTED`：当日三位序号耗尽；不覆盖旧件，回 stage owner 换日或披露未发布。
