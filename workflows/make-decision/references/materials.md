# 规格路线交付

## <a id="spec-work"></a>共享材料与交卡

主会话按[派发规则](../SKILL.md#six-class-dispatch)指定一名受托共享稿编写者，在派首包前用 `skills/spec-specify/SKILL.md` 写 `spec.md` 共享骨架，按拆包结果确定 `phases/index.md` 和每份 Phase 的唯一路径，并维护 `decision-log.md` 当前段。
规格写整体目标、范围与非目标、共用约束、需求、验收、依赖与覆盖关系。
普通路线还写总体的现状和备选取舍，包内方案细节只进 Phase，spec 用指针关联。
主会话把各包对应需求、验收与附录 A 原文切片和本版位置交给作者与受托共享稿编写者，供映射、澄清与审查。
规格未定或引用缺失回主会话；子代理不改共享 `decision-log.md`、`spec.md` 或索引，本包规格只写自己的 `spec-delta-<包>.md` 草案，交受托共享稿编写者按包序并入。

1. 每包由一个 `skills/spec-maker/SKILL.md#ordinary-package-work` 作者按[派发上下文](context.md#package-brief)读原件、[设计收敛](context.md#design-work)。
   按 `skills/spec-clarify/SKILL.md` 区分上游已定、留给规格的未决与新歧义。
   逐条核旅程、页面、数据与状态、成功、失败、权限与角色、集成与外部影响、非目标、延期交接、验收与证据。
   继承原选项、顺序、推荐、语义与适用范围。
   环境事实由执行者查，未知或延期交代影响、负责人和下一动作。
   无实质歧义给 `trigger=false`、理由与零开放方向问题。
   有歧义按[集中提问](context.md#package-answer)交主会话，获真答前不定受影响的规格、不送审。
   部分答复只续已就绪轴，冲突已定决定时点明矛盾与修复条件。
2. 需要调整需求或验收时，作者提出缺口、依据和影响，由受托共享稿编写者用 spec-specify 修订共享规格，主会话把当前切片发回作者。
   需要新测试方案才取 testing-system-blueprint。
   作者在 spec-maker 第五步按 `skills/spec-specify/SKILL.md` 自己写本包规格增量（`spec-delta-<包>.md` 草案）并核交付，定稿具体设计与完整十一格卡，逐格映射本版需求和验收。
3. 同一作者在第六步按 `skills/spec-plan/SKILL.md` 和 `skills/task-breakdown/SKILL.md#breakdown-phase` 写独立 Phase，一包一份。
   确需拆并先回主会话调整包界与映射，再派受影响包，包总数按独立交付结果定。
   小改动先由受托共享稿编写者备好对应索引行，普通首卡可先写。
   作者只用本包受控写入入口，读回实际完整 Phase。
4. 作者第七步按[单元审查](review.md#unit-review)自派同源对抗和异源审查，原件与处置齐才交卡。
   方案可实现性用 `skills/wh-review/contracts/unit-card.md#方案可实现四问`，不再派同对象整包审。
   自检与独立回放合格后，第十步交本包索引行数据和聊天方案卡，第十一步只回传日志数据。
   业务交付是一份独立 Phase 和审查记录，附索引所需的路径、依赖、写集和消费者。
   主会话不代并；受托共享稿编写者按包序重读磁盘当前字节、串行维护纯指针索引与 `spec.md`，保留前包索引行，失败保旧件，并回读并入结果。
   复用本包独立读者按 `skills/phase-maker/SKILL.md#首卡回读六项与三账` 留下的原答，核实际卡及索引。
   只有实际落盘且被索引的卡能进入展示，未完成回原写主，不启动 build-plan。

## <a id="display"></a>展示前材料检查

主会话在认证材料根执行，`<安装根>` 为 WorkflowHub 工具安装根绝对路径。
每张待展示卡先核三件与实际索引行，同一批同一版材料只跑一次完整检查。

```sh
test -f spec.md
test -f phases/index.md
test -f phases/<本卡>
grep -F '<索引内本卡相对路径>' phases/index.md
node <安装根>/tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision
```

缺件、索引不匹配、`partial` 或检查非零都停，退出 0 不能弥补缺前置。
在任务根 `quality/tests/host-gate-<P#>-display-rejected.output` 留实际错误、具名 gap、命令和退出码，回材料作者。
通过需完整检查退出 0 并读回实际 `new-feature` 判定。

- 普通路线用 `require_new_feature` 的 `facts.new_feature`。
  明确 `not applicable` 或无冲突无缺口的「不适用（纯查询）」沿一般材料结果走，不强加新功能回执。
  适用时须 `new-feature: applies=true gaps=0`，每个落在 `blocks[].phase` 或 `basis.phase_scope` 的 Phase 各交两份回执。
- 小改动每张都交两份，沿小改动原判据要求 `new-feature: applies=true gaps=0`。
  无法判定或锚未解析如实写限制，不补造适用性。

按实际输出保存 `quality/tests/host-gate-<P#>-display.output`，每卡一份。
以下为原回执形状，四行取 `shasum -a 256 spec.md phases/index.md phases/<本卡> decision-log.md` 实值。

```text
argv: node <安装根>/tools/cli/run-checks.mjs --material-root <材料根绝对路径> --stage=make-decision
cwd: <材料根绝对路径>
exit=0
test -f spec.md: exit=0
test -f phases/index.md: exit=0
test -f phases/<本卡>: exit=0
material_sha256:
<sha>  spec.md
<sha>  phases/index.md
<sha>  phases/<本卡>
<sha>  decision-log.md
started_at: <ISO 时间>
```

## <a id="confirm"></a>确认前比对

用户看到材料后、取确认前，在同一 cwd 对每个适用 Phase 重算上述四行，按顺序连路径逐字比 display。
任何变化都保留旧原件，先重跑[展示前检查](#display)并展示当前版，再取对应答复。
保存 `quality/tests/host-gate-<P#>-confirm.output`，保实际 argv、cwd、独立 `exit=0` 行、四行 `material_sha256` 和 `started_at`。
未变首行记 `sha unchanged`，argv 与时间用本次 shasum，重跑则用新门命令和时间。
缺适用回执不取确认。
`host_gate_ref` 交两份路径、退出状态和摘要，拒绝原件照留。
交接或首写前不再匹配时，停止该路径，回原写主核变化，不拿旧答复顶新材料。

普通路线第 7 步用 `confirm --action=decision --decision=approve-solution` 确认时，CLI 把 `spec.md`、`phases/index.md`、索引内全部 Phase 以及每个 Phase 的同源（`quality/reviews/*.md`）与异源（`recordSimpleReviewRequest` 正式 JSON 或 `dispatch-result.json`／`hetero-result.json`）审查原件当前字节的 `{ref, bytes, sha256}` 写入确认原件 `material_bindings`。缺材料报 `CONFIRMATION_MATERIAL_SCOPE`，缺任一路审查原件报 `CONFIRMATION_REVIEW_MISSING`，调用方摘要过期报 `CONFIRMATION_MATERIAL_STALE`，审查原件登记的 `phase_sha256` 与当前 Phase 不符报 `CONFIRMATION_REVIEW_VERSION_MISMATCH`；确认本身不写 `facts.jsonl` 或 Git 授权。
确认后重展或交接前，用 `runtime/interface/human-confirm.mjs` 的 `diffMaterialBindings` 逐 ref 比对新旧 `material_bindings`：仅改 `phases/P3.md`（如格式调整）时，`changed` 只有 P3，`spec.md`、`phases/index.md`、`P1`、`P2` 与 P1/P2 审查原件都在 `unchanged`，只重记并复验 P3 的摘要，不触发整稿重审或作废旧审；无法排除语义变化时按 P3 语义变更只处理 P3。

## <a id="small-write"></a>小改动首写检查

仅小改动的 run-phase 执行者，在业务首写前按已确认卡交 `<任务根>/quality/tests/<P#>-phase-progress.input.json`，只含 `{"phase_progress":{"phase_id":"<P#>","task_id":"<T###>"}}`。

```sh
node <安装根>/tools/cli/stage-runtime.mjs run --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<任务根>/quality/tests/<P#>-phase-progress.input.json
```

借用既有开工入口，不能据此声称另跑完整阶段。
缺任一回执、退出行非零、display 材料根或两组四行摘要不符、并行写集冲突时不写业务文件，不推进游标，记 `incomplete` 和原写主。
成功读回本 Phase 的 `phase_progress` 后才实施。
首写前后各取 `git status --porcelain=v1 -uall`，分别留 `quality/tests/host-gate-<P#>-diff-before.output` 与 `host-gate-<P#>-diff-after.output`。
首写前声明范围内不得已有本次新增路径，首写后新增路径须属于声明写集，越界停并报主会话。
