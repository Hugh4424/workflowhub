# 如何发外部 OCR 请求并读回结果？

外部 provider 取自 3rd-review 配置，宿主的 `list_subagent_models` 只能列出子代理路由，不能据此判外源不可用。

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
  "phase_id":"<当前 P 编号，如 P3>",
  "materials":{
    "unit":"run-phase",
    "acceptance_criteria":"<本 Phase 承接的 AC 及其通过/失败条件>",
    "approved_spec":{"ref":"<仓内相对路径>","sha256":"<该文件实算 sha256>"},
    "test_evidence":{"ref":"<测试或步骤表路径>","sha256":"<实算>"},
    "execution_files":{"ref":"<测试/运行 owner 的合并实际结果文件，任务内相对路径>","sha256":"<该文件实算 sha256>"},
    "review_instructions":"<只判什么、报什么、没有就说什么>"
  }
}}
```

- Phase 请求填本次开工的 `phase_id`，缺对应 build-code 行报 `REVIEW_PHASE_ROW_MISSING`，回该 Phase 开工入口。
  普通与小改动（含末 Phase 集成首验与最终字节首验）一律用 `review_scope=phase`；`review_scope=terminal`（移除 `phase_id`、覆盖完整交付范围）仅供只读历史复杂任务兼容，现行任务不调用。
- `materials` 必须是**对象**，不是数组（数组报 `MATERIAL_INCOMPLETE: caller materials must be an object`）。
- `materials` 的键只能取这些：`acceptance_criteria`、`acceptance_evidence`、`acceptance_map`、`approved_spec`、
  `consumers`、`execution_files`、`impact_map`、`intent_reconciliation`、`intent_translation`、`phase_map`、
  `principle_check`、`raw_requirement`、`reuse_map`、`review_instructions`、`test_context`、`test_evidence`、`unit`。
  自造键报 `MATERIAL_FORBIDDEN`。`unit_material` 只属 `surface=unit/<单元>`，代码面用了会报禁止。
- `execution_files` 的公开原始请求只接受单个顶层 `{ref, sha256}`（恰好两个键、非空字符串、安全相对 POSIX ref、64 位小写 sha256）；裸字符串、数组、嵌套 ref、空值或缺键在解析前报 `MATERIAL_INCOMPLETE`。只有公共入口解析后的内部文本通道可携带实际结果字节，不是 caller 可填形状。
- 代码面 `execution_files` 的实际结果文件须带冻结 S0 身份（JSON `fixed_s0`/`frozen_s0`：`head_commit`、`base_commit`、`files`/`changed_files`、`file_sha256`，纯删除交付可 `file_sha256:{}` + `deleted_files`；多仓另带逐仓 `repositories` 的 base/head）；入口组包前用捕获时冻结的同一份快照对账：变更集/删除集只由捕获决定、调用方 `changed_files` 只作核对不得增补、逐文件哈希与冻结字节一致、核对基线与 HEAD 及声明的 diff；缺失/漏列/新增/删除不符/哈希不符返回 `MATERIAL_INCOMPLETE`，不得把旧结果配到新 diff；跨仓路径带 `repos/<id>/` 命名空间逐仓对账，两仓改同名文件合法，仓库身份不明或越出声明范围返回 `MATERIAL_INCOMPLETE`；调用方 `surface=document` 标签不能跳过该校验。
- 不按 `duration` 判失败，调用方超时打断产生的 `REVIEW_CANCELLED` 不能证明 provider 不可用。
- 用返回的 `path` 或任务根下的 `result_ref` 打开审查原件，从原件的 `provider_results[]` 逐路读 `provider`、`status`、`identity`。
  `status` 取 `completed`、`failed`、`cancelled` 或 `running`，按 `skills/phase-maker/SKILL.md#three-part` 判来源与覆盖。
  真实不可用记 `unavailable`、原因、owner 与恢复条件，保留失败原件。
