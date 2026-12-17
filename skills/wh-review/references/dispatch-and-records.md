# 派审七步、结果卡与方案结论

本件是入口 `skills/wh-review/SKILL.md`「怎么算完」的展开：作者派审与回收的七步、结果卡与修复卡、方案结论四槽、方案层单轮。入口只留五句完成判据，本件给可照做的动作；两者不一致时以合同为准。

<a id="autodispatch"></a>

## 派发动作：一次调用完成预检、异源与同源模板

作者只需调一个动作，不自己记分步、不自己拼异源命令：

```bash
node {skill-root}/scripts/dispatch-review.mjs --request <request.json> [--task-dir <task-dir>] [--out-dir <out-dir>]
```

**它一次做完四件**：①按审查点预检材料，缺必填键直接阻塞；②按面自动跑异源——文档面调 third-review，代码面调 `node tools/cli/stage-runtime.mjs review --action=record`（OCR）并读回逐路真实终态；③在异源进程运行期间就把同一份冻结材料清单（`material_id` + 逐项 `path`/`bytes`/`sha256`）写进 `same-source-brief.md`，执行者只填 `brief` 四槽，同源与异源共读同一份字节；④回传每路原件引用、状态与 `material_manifest`，缺同源或缺异源任一路返回 `blocked` 并列出缺项，绝不写通过。第一次调用即可带回 `hetero-result.json`；同源原件收回后，把它作为 `hetero.recorded_ref` 再调同一动作收口，动作不再重跑异源，并按记录的 `material_id` 重渲染同源 brief。

请求形状：

```json
{
  "review_point": "direction|detail|spec-maker|task-maker|run-phase|terminal",
  "materials": { "按审查点必备的键": "…" },
  "hetero": {
    "request": "packet/request.json",
    "attachments": "packet/manifest.json",
    "attachments_root": "/approved/packet",
    "recorded_ref": "quality/reviews/上一轮异源原件.json"
  },
  "same_source": {
    "result_refs": ["quality/reviews/standards-r1.md", "quality/reviews/spec-r1.md"],
    "brief": { "goal": "…", "boundary": "…", "input_refs": "…", "checkable_result": "…" }
  }
}
```

- 请求里的相对路径按 `--task-dir`（缺省执行 cwd）解析。
- 文档面（方向、细节、spec-maker、task-maker）必填 `hetero.request`；代码面（run-phase、终末）必填 `hetero.input`、`hetero.project`、`hetero.task`、`hetero.task_path`，`hetero.stage` 缺省 `build-code`。
- 代码面 `execution_files` 的公开原始请求只接受单个顶层 `{ref, sha256}` 描述符（恰好两个键、非空字符串、安全相对 POSIX ref、64 位小写 sha256）；已解析文本只限公共入口之后的内部预检通道，不是 caller 可填形状。
- 外层 `request.materials` 与 `hetero.input` 里的 `request.materials` 必须是同一份（必备键与 `execution_files` 描述符一致）；不一致在派发前阻塞。
- 代码面 `execution_files` 实际结果文件须带冻结 S0 身份（`fixed_s0`/`frozen_s0`：`head_commit`、`base_commit`、`files`/`changed_files`、`file_sha256`；纯删除可用 `file_sha256:{}`+`deleted_files`；多仓另给逐仓 base/head）；入口用捕获时冻结的同一份快照对账：变更/删除集只由捕获决定，调用方 `changed_files` 不得增补，逐文件哈希匹配冻结字节，跨仓按 `repos/<id>/<path>` 精确对账，未变更仓库的同名文件不得冒领，两仓同改一路径冲突拒绝；缺失/不符按 `MATERIAL_INCOMPLETE` 具名缺口。调用方 `surface` 标签不能跳过。
- 同源 brief 的冻结清单来源：文档面在派 third-review 前读取并逐项核 `hetero.attachments`（packet `manifest.json`）的真实字节与 sha256，算 `deliveredMaterialId` 后先落盘 `same-source-brief.md` 再派异源；代码面由 `stage-runtime.mjs` 在组包成功后、OCR 开跑前经内部 `WORKFLOWHUB_REVIEW_MANIFEST_OUT` 原子发布清单，派发动作以事件监听收到后趁 OCR 仍在运行写 brief，收尾清理临时 handoff 文件。无真实 packet 的 mock 调用按 `materials` 派生确定性清单。
- 同源原件数按合同：文档面至少 1 路，代码面至少 2 路（Standards 与 Spec 各一）；`result_refs` 指向已收回的真实回件，缺文件按缺同源记。
- `hetero.recorded_ref`、`result_ref` 与 `source_ref` 都按任务根内相对 POSIX 路径解析（拒绝绝对路径、`..`、符号链接与越界），`source_ref` 必须可读且摘要与真实字节一致，`result_ref`/`source_ref` 在记录与绑定中须是同一份；代码面还要求结果里的 `task_id`、`stage`、`review_scope`、`phase_id` 存在且匹配当前任务与审查点。代码面工作树取任务清单解析（`workspace_mode:existing` 的空/空白 `workspace_root` 即不可用，不退回启动 cwd）；审查期间或结束时 Git/未跟踪清单不可读记显式 unavailable，闭路返回 `HETERO_RECORD_UNBOUND`。
- `hetero.recorded_ref` 只在第二轮闭路时给：异源原件已在手就不再重跑，动作按该原件里的 `status` 与 `provider_results` 判终态；同时必须绑定同一审查点、同一 `materials` 摘要、同一冻结输入（`hetero.request`/`hetero.input` 字节）、同一被审结果身份（`result_ref` 的 material_id/source_ref）与当前任务工作树 S0/diff（取任务清单的 `workspace_root`，不是调用方启动 cwd）；`git ls-files` 失败或工作树不可读时 S0 记不可用，不能闭路。未绑定、材料不同、结果/来源变化、输入字节改变或工作树 S0 不同的旧回件保留为原始记录，当前调用返回覆盖缺口（`HETERO_RECORD_UNBOUND`），不按回件自报状态记 complete。
- 材料描述符按同一材料根规则解析：`quality/tests|evidence/` 下在任务根，其余在任务工作树；同名副本不跨根回退阅读。
- 退出码：`0` 两路齐；`1` 阻塞（逐项看 `missing` 与 `next_action`）；`2` 请求不可读或参数非法。`--out-dir` 另存 `dispatch-result.json`、`same-source-brief.md`、`hetero-result.json` 与异源 stdout/stderr 原件。
- 动作只判「两路原件到没到」，不写第一段结论、方案结论或 `delivery_surface`；那些仍归主审记录作者。

### provider 由审查点合同决定，不交给执行器自选

每个审查点只读一个合同路由；provider 列表来自 `~/.config/workflowhub/config.json` 的 `wh_review.stages.<合同名>.initial`，本动作把它交给执行器，执行器不得改从自己的 tier 列表取：

| 审查点 | 合同（`wh_review.stages` 的 key） | 异源执行器 |
| --- | --- | --- |
| 方向审 | `direction` | third-review |
| 细节审 | `detail` | third-review |
| spec-maker 规格审 | `spec-maker` | third-review |
| task-maker 任务审 | `task-maker` | third-review |
| run-phase 代码审 | `code-phase` | OCR |
| 终末审 | `terminal` | OCR |

- **怎么传给 third-review**：third-review 没有 provider 过滤参数，它的选择来自 `--config` 的 `tiers` 与 v2/v3 请求的 `provider_allowlist`。动作把合同的 `initial` 同时写进两份派生件——`hetero-third-review.config.json` 的 `tiers: [<initial>]` 和（请求已是 v2/v3 时）`hetero-third-review.request.json` 的 `provider_allowlist`——再以 `--config`／`--request` 提交；包内原有 allowlist 被合同列表覆盖。两份派生件在 `--out-dir` 下留作原件。
- **大正文分片**：任何脱敏后超过 300 KiB（307200 字节）内联阈值的材料（含 bulk carrier）由建包入口切成约 96 KiB 的有序分片，写入 `material-shards/<NN>-<stem>/part-NNNN.<ext>` 与 `index.json`（记原始/交付字节数、sha256 与脱敏 delta），原 `materials/...` 路径留带 `shard_index_ref` 的小指针；单文件不超过 4 MiB，所有分片与索引都进 `manifest.json` 参与 `material_id`。
- **代码审**：OCR 入口自己按合同路由取 `initial`（`code-phase` 给 phase、`terminal` 给终末）；动作另从同一份 host config 读期望列表，用于回执与越界校验。
- **回执字段**（`dispatch-result.json` 的 `hetero` 与 `hetero-result.json` 同名）：`provider_source`（`wh_review.stages.<合同名>`）、`provider_selection.{configured,dispatched,returned,conforms,unexpected,missing,transport,config_ref,config_sha256}`。`returned` 是执行器真实回报的 provider，`conforms=false` 时列进 `unexpected`。
- **失败口径**：合同没配这个审查点 → `STAGE_ROUTE_MISSING`；合同列的 provider 在 3rd-review config 里不存在 → `STAGE_PROVIDER_NOT_CONFIGURED`；执行器回报了列表外的 provider → 记 `provider_not_in_stage_config`、`hetero.status=unavailable`、整次派发 `blocked`，不判 complete。三种都保留已跑出的原件与真实错误。

<a id="author-review-dispatch"></a>

## 作者在产物就绪后怎样派审并收回结果？

作者亲自用当前宿主可用的委托工具执行本节，主会话只给作者 brief 和原件指针；这是可搬运的方法动作，不依赖某个宿主的专有 API，次数与实例预算只读内核 R1。

1. **核对象与输入**：按所在路线与产物定审查点（见 `references/review-points.md`），再按 `references/unit-routing.md` 选真实 unit、合同与 stage 路由，实际打开当前完整产物、所属意图、原始来源、上下文包与适用专业规则；记录对象版本、输入引用、允许范围与原件接收者。只读本次原件，不交整段父会话、作者自评或胜利摘要。
2. **同批发出**：在等待任何结果前，向同源独立角色与外源执行角色同时提交 brief；两者读同版产物与合同，互不读取对方发现、不继承作者上下文。brief 给目标、边界、输入引用、可检查结果，回传固定六项、直接回作者。实现就绪的代码，测试由 run-phase 单独派测试子代理；wh-review 不代跑、不重复，开发仍不自签测试。
3. **执行外源**：由上面的派发动作自动执行；手工复核时按产物分族走异源，两族不可互换。文档面只走 third-review 通用异源 CLI：调用方备 prompt、材料、合同与 `manifest.json`，用 `--attachments-root` ＋ `--attachment-delivery=file_only` 提交，同一 group 内按 tiers 并发。代码面只走 OCR 唯一记录入口 `node tools/cli/stage-runtime.mjs review --action=record`，input 用 `{request:{stage,surface,materials}}`，`review_track` 只在需要分轨时给，request 的 stage 与 `--stage` 一致；材料可给顶层 `{ref, sha256}` 由入口在认证 worktree 读成正文并核 hash，也可内联完整字节。旧裸入口 `node skills/wh-review/scripts/wh-review-cli.mjs run` 已删除，调用即报 `REVIEW_ENTRY_RETIRED`。代码入口由工具自动读取可信配置的 initial，保留全部启用 provider，不取首项、不按同 adapter 合并、不写死 provider 名；各 provider 独立上下文并行，不等一个来源结束再派下一个。用 OCR 做的文档审不算异源文档审，用 third-review 做的代码审不算异源代码审，两者都按该路未成立记。
4. **逐源保真**：沿实际 adapter/source/model 分开标明异族、同族补充、unknown；无需手工 profile 或远端型号认证，缺可信身份记 unknown。同家族外源只记 same_source_degraded，普通同族子代理不冒异源。全部配置项都要有本次实际结果、真实不可用或按原规则的跳过理由。守到全组真实 settled，保每路原文、终态、解析、覆盖、失败与取消原件；部分成功不抹其它来源，空 findings 与发送成功都不是质量通过。
5. **原件回作者并消费**：外源与同源角色各自把原件及逐路引用直接交原作者，主会话不代派、不转述、不代审。作者逐来源实际打开回件，按位置、根因、后果归并，逐项保原发现及四态处置理由，不按品牌或多数票消掉有效单源发现；普通修复回自己，影响方向/验收的歧义交主会话按既有 talk 原答处理。
6. **汇合与完成陈述**：本批适用结果汇合后按 R1 处理修后定向复验，后到的有效事实只交原作者和原首审上下文核新增受影响面，保旧已闭原件；按原测试合同复测受影响 AC，再回主会话六项摘要与原件指针，逐项披露未读、未跑、不可用及下一消费者。漏派不冒不可用；真实不可用保原主结论并继续安全工作，不声明覆盖全部或审查通过。作者自查不能代独立质量裁决。
7. **有效审后不追签**：有效审后只改解释字，不重派整卡首审、不回填指纹、不因改一个字判原件失效。原件里指向「审的是哪一版」只写 `target_commit`，它作人读参考、不作通过条件；改稿后只做受影响面的定向复验。缺署名、假原答、错包、破原件仍具名拒绝。

**完成信号**：七步都有本次实际结果；缺任一步只交受阻情况（缺什么、归谁、恢复条件），不声明已审或覆盖全部。

## 结果卡与修复卡

结果卡由审查执行者写，至少六项：状态、实际执行者与来源、按来源分组的发现数、读到与未读到的材料、失败路与错误码、原件位置。发现数只作事实展示，不作通过条件。
修复卡由原修复者写，至少四项：关键缺陷、实际修法（大白话）、影响、未闭环。两卡都是人读件，不新增 schema、字段或第二套记录；本 Phase 没有真实修复时记 N/A 与原因。主会话把两卡原样发给用户，不改写、不加通过结论。

**回件必含「走到哪一步、停在哪一句」**：结论段除状态与发现数外，还要写清这次读到哪一份材料、核到哪一处符号，以及材料里哪一句让人停下来、为什么停。只写「通过」「已审」「没发现问题」而没有停点的回件按没审完记，不收。两层各写自己那一步与那一句，后一层不重抄前一层的停点；两层都缺停点时，缺的那层按没审记，不用另一层的停点顶替（N-038、N-039）。

<a id="plan-conclusion"></a>

## 方案结论：四槽、谁写、写在哪

方案层判断有固定形状、固定载体、固定写者，才判得了有没有。

- **写什么**：四槽固定，逐槽一行，不写成自由散文——①**意图能否实现**：照这份方案做下去，原意图的用户结果能不能被产生出来；能，指到产生它的那一步；不能，写差在哪一步、谁吃亏。②**更简做法与代价**：被否的更简做法是什么、为什么不用、不用它的代价是什么（第 7 问三个必答槽）。③**隐藏假设**：方案默认成立、但没写出来的前提是哪几条，其中哪条一旦不成立会推翻整个方案。④**规范偏离**：违反哪条产品原则（给 `P-` 编号）、哪条代码规范（路径与行号）、哪条边界（所有者）；三件都没有时写「无规范偏离」并给出按哪几处原文核过。
- **谁写**：**主审记录作者**写。provider 只交 findings，不写这一节——`contracts/provider-protocol.md` 规定 provider 唯一语义输出是 findings JSON，明写除 findings 外不要 verdict、summary、pass/fail；方案结论四槽跨不过这条边界，所以落在记录作者手上，与第一段结论是同一分工思路。
- **写在哪**：现有审查记录 `.md` 正文里，紧跟既有首段结论之后的独立一节，**节名固定为 `## 方案结论`**；一份对象一份记录，四槽写在同一节里。不是新文件、不是新 schema、不是第二份 findings。

**三件互不替代**：findings 指缺陷（provider 交），第一段结论判整体到了没有（记录作者写），方案结论判方案本身对不对（记录作者写）。**两者都缺一不算审完**：只有 findings 没有方案结论，等于只报了「这处写错了」而没有报「这个方案本来能更简单」；只有方案结论没有 findings，等于只有判断没有可修项。方案结论的槽不能改写成第二条 finding，finding 也不能顶替方案结论的槽。五个合同的「结果怎么写」段只放指向本件的指针。

## 方案层单轮：什么时候跑、用什么材料、问什么、谁判

用户 2026-12-02 定的走法是「不重审，另加一轮只审方案层」；这一轮不是常规轮里多问一句，也不与常规轮并发。

- **时点**：新对象走完常规轮、结论落盘之后才跑。理由：两轮同时跑会互相污染材料与判据，且方案层要读「常规轮已经判过的那一版产物」。已交回的 19 张卡不补跑。
- **材料**：与常规轮同一套键（`unit_material`／`intent_translation`／`source_refs`／`context_packet`），不新增键；原则那一条直接引包内 `principle_text`，切片缺失记 `unavailable`。
- **问什么**：六个问题域（A 意图可实现性、B 最简性、C 规范合规、D 隐藏假设、E 冗余与重复、F 判据有效性）按该单元适用表取域，加本节四槽。具体问句的填空位由该单元 owner 按真实产出定，本节只给域与可判形态。
- **谁判**：**与常规轮判者不同人**。常规轮判者已对同一产物形成判断，再判方案层等于自证；这一轮判者是独立记录作者，不同名、不同上下文。
- **两段结论分开落**：常规轮结论与方案层结论落在同一份审查记录的两个独立段，`## 方案结论` 是方案层那一段；两段不合并，后到的不覆盖前一段。这一轮不新增审查轨编号、调度器或第二套问句。
