# 按本步读取与交接

## <a id="read-current"></a>取当前卡和读取回执

外层命令从 WorkflowHub 安装根执行，verify 捕获时工作目录为业务工作树根，读取脚本用绝对路径，任务根与材料根取认证绝对路径。
指定实际步号 N、任务和阶段。

```sh
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=N --card --json --task-path=<任务根> --material-root=<材料根> --commit=<真实HEAD>
```

按卡的进入与停止条件、原件位置、答复要求和自查命令执行。
当前执行者取 `card.skill.file#card.skill.anchor`，第四步先按[拆包读取](#breakdown)。
挂载共用方法时，直接从 `card.skill_refs` 取本步的 `common_steps.section`，交发现者或研究者用同一读取入口取对应小节。
共用方法的读件随执行原件保留，不能替代本步主方法回执。
将要读的定位写入本次输入 JSON，参数取实值。

```json
{"slug":"p1-skill-read","argv":["<node>","<WorkflowHub安装根>/tools/cli/check-stage-steps.mjs","--read-step-skill=<file>#<anchor>","--stage=make-decision","--step=N","--phase=<当前Phase>","--task-path=<任务根>","--material-root=<材料根>","--commit=<真实HEAD>"]}
```

不在 Phase 内的工作（如复杂路线全局步骤）省略 `--phase`；Phase 内读取必须带 `--phase=P<n>`。

```sh
node tools/cli/stage-runtime.mjs verify --action=execute --stage=make-decision --project=<项目> --task=<任务> --task-path=<任务根> --input=<输入文件>
```

从同次捕获的 `output_ref` 所指 JSON 取 `body` 本节，`section` 定位片段，`original_ref` 定位安装根文件，宿主 `skill_original_ref` 指归档原件。
步骤检查传 `--current-read-receipt=<本次 receipt_ref>`；Phase 内同时传 `--phase=<当前Phase>`，回执只认同一 Phase 的更晚读取。
原件缺失、步骤、方法或提交不符保持未判定，不能用检查器自读冒充当前读取。
无更晚读件时，单靠回执不能区分会话。

## <a id="breakdown"></a>第四步先拆包

1. `--step=4 --card --json` 返回 `reading_skill` 后才取 `skills/task-breakdown/SKILL.md#breakdown-method`。
   `card` 暂空时也按该定位[捕获原文](#read-current)并保存回执。
   缺同版草图认可不读，旧改先核[原答与清单](research.md#legacy-choice-gate)，未答不得写受影响范围。
2. 拆包者取同版交接包与独立分母，按第 0–9 条拆包，先按返回节做第 0 条。
   由拆包者在同一原件续读「第 1 至 9 条」、适用的三型拆法、`#frontmatter-consumption`、`#package-cards` 和 `#stop-conditions`，意图有争议再取 `#intent-translation`。
   交需求、意图、包映射与人话卡等原件，按原方法执行 `check-requirements-table.mjs`，不以计数代替覆盖。
   普通、小改动、复杂在完整展示后、交卡前按第 9 条审同一快照，保留 ref、sha256 和本次授权。
   规划方向审在骨架确认后。
3. 拆包产物就绪，再取第四步卡，追加 `--current-read-receipt=<拆包回执>`。
   若主方法就是拆包方法，复用首次读取。
   否则按返回的 `reading_skill` 或 `card.skill` 捕获主方法，在读取 argv 也传这份拆包回执。
   本步检查传主方法回执，保留它绑定的拆包回执。
   首派作者前消费第四步拆包结果与本次授权，不能拿主方法位置当拆包成功。

## <a id="gap"></a>跳过与受阻

显式跳过用 `--skip-with-gap=N --reason=<原因> --owner=<负责人> --recovery=<恢复条件>`，附可核当前 `--phase` 或真实 `--commit`。
缺字段或当前身份不可读不记录。
返回的下一步提示只供导航，原缺口跨 Phase、提交和运行持续可见。
只有更晚、同身份、未失效且由现有完成来源引用的本步真实原件才解除。
逐件按 `source`、`step_slug` 和 ref 读回，`trace-only` 只证明留痕。

## <a id="finish"></a>阶段事实与交接

阶段写主通过既有 task-store 单写面保存真实 make-decision 阶段行和每步原件引用。
独立判者据 `step-consumer-design.md`、`observable_result` 和实际原件判，沿 confirm、review、appendRecord 或 capture 留原结论。
`criteria_ref` 只填实际文件与节锚。
缺件回该步写主，后继不代补。

收口前经同一 verify 捕获检查器 `--stage=make-decision --task-path=<任务根> --material-root=<材料根> --json` 的全阶段报告，不传 `--step`。
检查已完成前缀或全阶段时，对各步逐个重复传 `--current-read-receipt=<该步回执>`，每步每 Phase 只交一份，不能让程序猜历史件；同一步多 Phase 的回执按各自捕获的 `--phase` 绑定。
第四步只交已绑定拆包读取的主方法回执，不同时交两份。
读取主方法本身的 `--read-step-skill` 仍只传单份前置。
有 `closeout` 步时，检查该步用 `--stage-gate-ref=<同版全阶段捕获 JSON>`，缺失、过期或非零回原执行者。
逐项披露 `closeout.gaps`、恢复条件、负责人和实际覆盖。
验收者重读路线与实际原件，按 `skills/spec-analyze/SKILL.md` 复用同版只读结论，仅补输入改变和未解疑点。
需要页面按[驾驶舱](step-update-timing.md#page)处理。

单元完成即按 `skills/stage-reflection/SKILL.md` 留记录。
阶段末只汇总一次，归纳分类，写业务仓 `specs/Improvements.md` 经验或具名无发现依据，越界记不可用，不写工具仓。
同一真实阶段窗口只记一次成本，缺读数写无记录及原因。
由反思流程内的 `skills/stage-handoff/SKILL.md` 发布唯一不可变交接并独立读回绝对路径。
逐包列首判、原件、未验范围与负责人，联合链逐条列正例、负例与行为原件，UI 引设计基准。
保留失败、未执行和缺件，不重发交接，不在反思中做 Git 操作。

## <a id="discipline"></a>执行纪律

执行纪律：缺失即未完成，跨包原件和确认不混用，问题按[集中提问](context.md#package-answer)去重，确认与推进分开问，少打扰不等于跳过步骤。按 `steps.json` 留本步原件，不在决策日志新增步骤节，问答原件开头写明批次类型。可读不证明完成，既有日志不回改。复杂路线第9步逐包收敛时更新8项证据指针与包状态。第10步细节审查前执行 `node tools/cli/check-stage-steps.mjs --stage=make-decision --task-path=<任务目录> --material-root=<材料目录>`，有未收敛包就停在细节审查前。5 列状态表点名未收敛包并以非 0 退出，十列同判。
