# 外源 OCR 的具体请求形状（P-ref）

linked 正本：从 `skills/run-phase/SKILL.md` 逐行搬移（原文行 111–156），未改写。

**这一步常被做错，错的形态固定是：拿宿主子代理工具起一个「审查者」，
再看 `list_subagent_models` 只有一家就记 `unavailable`。**
`list_subagent_models` 查的是**宿主给我派子代理的路由**，不是外源审查的 provider。
外源审查的 provider 由 3rd-review 配置决定，与本单元的子代理路由无关。二者不是一回事。

**唯一入口**（旧裸 `skills/wh-review/scripts/wh-review-cli.mjs run` 已删除，调用即 `REVIEW_ENTRY_RETIRED`）：

```text
node tools/cli/stage-runtime.mjs review --action=record \
  --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> \
  --input=<任务根下的请求文件绝对路径>
```

`--input` 必须在**任务根内**（放 `/tmp` 报 `TASK_PATH_ALIAS`）。请求文件形状：

```json
{"request":{
  "stage":"build-code",
  "surface":"code",
  "review_scope":"phase",
  "unit":"run-phase",
  "materials":{
    "unit":"run-phase",
    "acceptance_criteria":"<本 Phase 承接的 AC 及其通过/失败条件>",
    "approved_spec":{"ref":"<仓内相对路径>","sha256":"<该文件实算 sha256>"},
    "test_evidence":{"ref":"<测试或步骤表路径>","sha256":"<实算>"},
    "review_instructions":"<只判什么、报什么、没有就说什么>"
  }
}}
```

- `materials` 必须是**对象**，不是数组（数组报 `MATERIAL_INCOMPLETE: caller materials must be an object`）。
- `materials` 的键只能取这些：`acceptance_criteria`、`acceptance_map`、`approved_spec`、
  `impact_map`、`intent_reconciliation`、`intent_translation`、`phase_map`、`principle_check`、
  `raw_requirement`、`reuse_map`、`review_instructions`、`test_evidence`、`unit`。
  自造键报 `MATERIAL_FORBIDDEN`。`unit_material` 只属 `surface=unit/<单元>`，代码面用了会报禁止。
- **`duration` 不是判据**：多家 provider 并行、单家通常几十秒到几分钟，
  kimi 一家实测可跑出数十万字节输出。**不要用几分钟的 timeout 判它失败**，
  被自己的超时打断只会得到 `REVIEW_CANCELLED`，那不是 provider 不可用。
- 收件看本入口返回的 `provider_results[]`：每项有 `provider`、`status`、`identity`，
  `status` 只有 `completed`／`failed`／`cancelled`／`running`。
  **「算不算走对」的硬指标只读 `skills/phase-maker/SKILL.md#three-part`，本节不复述**；
  本节只给可执行的请求形状与「看哪个字段」。
- 真实不可用（provider 自己 failed／cancelled）记 `unavailable` 与原因、owner 与恢复条件；
  同族来源只记 `same_source_degraded`。**不许把「我没发」记成「不可用」。**
