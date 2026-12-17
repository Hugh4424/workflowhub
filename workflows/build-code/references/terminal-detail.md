# 终末分工

## 最后 Phase：终末承接

普通与小改动在各 Phase 实施和审测后进入终末收口，聚合各 Phase 覆盖与处置，不再跑整树终末代码审查（`review_scope=terminal`），也不发布 build-code 对外 stage-handoff。
跨包需求绑定到最后一个真实消费者 Phase，由该 Phase 在真实组合结果上做集成首验与 `AC-BOUND-001/002` 最终字节首验；只有同次实收该 Phase 当前改动且独立覆盖成立，才能计入该 Phase。
复杂路线不再作为新任务入口；历史复杂终末身份（`build-code/terminal`）与审查原件只读兼容，现行任务不得新开 terminal 审。
业务、实现与效果 AC 的首次结论仍按 spec 正文归属承接 Phase，其余 AC 不得延期。
最后 Phase 对账沿途结论；仅 AC-BOUND-001/002 因依赖完整最终字节，在此作最终边界首次独立判定。此处的最终边界即最后真实消费者 Phase。

1. 冻结实现。开发者交基线、完整交付差异、就绪和[页面审计](ui.md#页面审计)原件，冻结仅固定审查对象。
2. spec-analyze。独立上下文按[第 11 步](../SKILL.md#step-stage-end-spec-analyze)聚合原始结论与实际效果。
3. AC/证据对账表。独立判者按 spec 唯一分母列沿途首判与未闭环项。
4. 终末独立审查（普通与小改动改为末 Phase 集成首验与各 Phase 审查/处置聚合；整树终末独立审查仅供只读历史复杂任务）。开发者按[分级与材料](same-source-axis.md#分级与材料)以末 Phase 范围同批派主审、同源与全部启用外源，核真实组合结果与 `AC-BOUND-001/002` 最终字节，并聚合沿途审查与四态处置。
5. 修 finding 并定向复验。回原实施会话，保失败、修改后的差异及独立复验。
6. 测试充分性与验收对象。测试者按[验收对象](acceptance.md#验收对象)读证据，补未闭环项。
7. UI/浏览器终验。按[页面审计](ui.md#页面审计)复核已有报告，UI 任务另复核第 6 步对照结论与第 7 步组件沉淀，非 UI 跳过并给依据。
8. 最终 AC 对账和报告。开发者按[报告](#报告)交原件，独立判者按[终末判定](acceptance.md#终末判定)读回。
9. norm-sync/reflection/成本/页面。执行者交规范同步和审后提交，主会话按[收口读回](#收口读回)完成反思、交接与关闭。

普通与小改动第 4 段用 `stage=build-code`、`review_scope=phase` 与实际末 Phase `phase_id`，只送本 Phase 集成首验范围与真实组合结果。
`review_scope=terminal`、`subject_kind=worktree`、`phase_id=null`、以任务起点提交为 base 送整份交付 diff 并路由 `single_round`，仅用于只读历史复杂任务，现行普通与小改动不调用。

按当段分给下列执行者，只读负责行及其引用。
同版结论与原件可直接引用，材料、实现或判断依据变化才重核影响部分。

| 编号与输入 | 段 | 执行者 | 证据 | 验收 |
| --- | --- | --- | --- | --- |
| RP-01 规则锚与架构机会 | 1 | 独立复核者 | 规范源读回，含路径、稳定节、版本和 owner/consumer | 架构评估只取既有原件，无则 unknown，缺源只停对应判断 |
| RP-02 冻结范围、交接与授权 | 1 | 开发者 | 工作区、分支、base/head、写集、captureCommand 与 handoff 读回 | 不扩范围，疑点有 owner，旧原件不改写 |
| RP-03 真实入口、消费者、diff 与全部 AC | 2 | 独立判者 | 逐 AC 列已跑、未跑、失败、不可用及覆盖率限制 | 状态、原因和原件可查，缺件保持 incomplete/unavailable |
| RP-04 why 与历史约束 | 2 | 独立判者 | blame/log、图查询及原决定 | 分列事实、竞争假设和 unknown，不用最近提交代替理由 |
| RP-05 需求链抽查 | 2 | 独立判者 | 原始需求、裁决、FR/AC、索引、物理Phase、实现和质量原件 | 每一环实际打开，记录路径、结果与未取得原因 |
| RP-06 末 Phase 集成首验与历史终末独立审查 | 4 | 独立主审与同批补充者 | 末 Phase 集成首验与 AC-BOUND-001/002 最终字节读数、调用参数、实际执行者、每路终态/失败原件及覆盖；只读历史复杂件另含整份交付 diff 与 build-code/terminal 的 single_round | 普通与小改动按末 Phase 范围判集成首验，缺真实终态记 unavailable；不新开整树 terminal 审 |
| RP-07 原 review 与处置聚合 | 4 | 开发者保全原件 | provider 原始件、各终态、取消与迟到 finding、各 Phase 四态处置聚合 | 原来源可定位，失败不被成功路漂白，迟到发现回同一开发；accepted_risk 须绑定该 finding 的真实用户决定，needs_human 不得关闭 |
| RP-08 声明测试面 | 6 | 独立测试者 | 每 Phase 一行，path/cwd/argv/exit、原输出、实跑状态、断言/替身、RED、变异与削弱清单 | 未跑列阻碍、owner 和恢复条件，缺表保持 incomplete/inadequate |
| RP-09 按金钱、隐私权限、不可逆后果、外部副作用、跨 Phase 旅程、失败恢复选样 | 6 | 独立判者 | 每 case/AC 已查或未查的理由、证据 | business_effect、semantic_test_adequacy、code_review 各判，缺数据或权限记未知，不从 provider 覆盖推导 |
| RP-10 真实验收对象 | 6 | 测试者调用 checkAcceptanceObject | argv/cwd/exit、输入与来源文件 | exit 0 只证结构与所查来源，exit 1/2 分开记 |
| RP-11 spec 归属与 Done | 3 | 独立判者 | AC 编号、承接 Phase、`runtime/evidence/acceptance-evidence-validator.mjs` 的 8 值档位与具名 ref | 附读数或未观察条件、谁何时重跑，缺首判回 owner，不补签 |
| RP-12 原 finding 及影响 | 5 | 原开发者 | 原文与 fixed、rejected_invalid、accepted_risk、needs_human 处置 | 不改写原 review，无法修复列影响、证据、owner 与选项，接受风险须绑定用户真实决定 |
| RP-13 修复或真实疑点 | 5 | 原开发修、独立复验 | 先列 file/case 受影响集合，再留 command/exit/raw 和恢复结果 | 不重派第二次正常审查，无需重跑写依据 |
| RP-14 UI/浏览器 | 7 | 独立测试者 | isolated-browser-qa 的页面、console、a11y、截图或未观察原因，非 UI 说明依据 | 缺入口记 unavailable，终末只复核四项，审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量 |
| RP-15 完整串演及最终对账 | 8 | 开发者汇集独立原件 | 逐 AC 原始结论、读数、未闭环 case、缺口及十环读回 | 仅 AC-BOUND-001/002 在最终边界首判，其余引用各 Phase 原首判；最终边界即最后真实消费者 Phase |
| RP-16 反思与收口 | 9 | 主会话，独立上下文核读数 | norm-sync 回执、报告读回、成本、页面与同名侧车 | 成本同窗口只记一次，环 1–9 据实，关闭前环 10 为 skipped；聚合各 Phase 结论进 stage-close，不发布对外 stage-handoff |

### 报告

第 8 段经认证 task.appendRecord 保存一个不可变普通 final-report 原件（纯 JSON，或 Markdown 内唯一机验 JSON 数据段；扩展名与实际内容一致，含人读六项结论，以实际 ref 为准）。
不要求双格式或双报告，同字节复用。
记录任务、材料与 HEAD 身份、逐 AC 档位与原件 ref、未完成项、终末审查与失败。
功能验收、独立人读功能判断与代码审查分别引用，缺口不得写成完成。
用 RP-11 同一格记录读数或还没观察、等什么、谁在哪步重跑，分项计数相加与总数不符点明差值。
缺口按[第 12 步](../SKILL.md#step-closeout)逐类写。

Markdown 四类事实表表头为 `事实｜做到哪一步｜当时原件｜未覆盖条件或未取得（owner）`。
四行依次为 `产品行为`、`代码质量`、`实际物理交付`、`实际运行启用`。
每行写真实阶段或动作，安装成功只说明物理交付。
原件填 `<相对路径>#sha256=<64 位小写十六进制>` 或 `commit:<7–64 位提交哈希>:<路径>#<40–64 位 blob>`。
缺件填 `未取得`，末列具名写 owner 与恢复条件，不用占位词。
`Change Path:` 与 `Recovery:` 两行说明以后改哪里、坏了怎么退，供 PR 的 `## Summary` 复用。
JSON 用 `delivery_facts` 的四个 `{fact,step,origin,uncovered}` 和顶层 `change_path`、`recovery`，不与 delivery-claims 的 four_facts 互转。
关闭按 `delivery.final_report_ref` 的任务根相对路径读取，`FINAL_REPORT_FACTS_INCOMPLETE` 交报告作者处理。

第9段保存成本、页面、交付等实际后置独立事实与十环检查报告，不机械生成第二份整体 final-report。
仅整体报告有实质内容错误时，沿既有递增命名保存修订的新不可变原件并保留旧件。
正式 facts 与 reflection 归 caller；make-decision 路线与只读历史复杂任务的 stage-handoff 仍归 caller，build-code 收口不再发布对外 stage-handoff。

### 收口读回

按 `skills/stage-reflection/SKILL.md` 汇总沿途记录、分类归口，核真实开工窗口与成本。
独立上下文实跑一次项目声明的会话用量命令，当场展示时间窗、分账与计数，不另落派生文件。
受控比较只读复算，缺读数或记录失败保留原因，不补造账本。
build-code 收口只聚合各 Phase 结论、反思记录与唯一不可变 final-report 的绝对路径及 sha256，不发布对外 stage-handoff，不生成或校验 `quality/evidence/p9/build-code-handoff.json`，也不要求 `terminal` 审查报告。
聚合完成后直接沿[终末承接](../SKILL.md#最后-phase终末承接)进入 `skills/stage-close/SKILL.md`。

第 12 步取卡与单步检查均传 `--phase=<P> --baseline-commit=<开工基线> --implementation-commit=<实现提交> --dispatch-window-start=<派发窗口开始>`。
同一检查器从 `quality/evidence/phase-dispatch/<P>/` 读 dev、review、test 实际派发，不另起一轮派发检查。
dev 对开工基线，review/test 对实际实现提交；首次审测时实现尚未提交，实现提交可等于开工基线，不得以「实现提交身份未绑定」拒绝，也不得为凑身份事后补录或预先提交。
缺目录、缺角色、补录、提交或窗口不符保留退出 1 和具名缺口；只有角色回执的 `target_commit` 与其预期提交不符才报 `DISPATCH_COMMIT_MISMATCH`。
不得为补回执再派一次审查或把审后提交写成首审目标。

成本落账后，沿[当前步捕获](../SKILL.md#当前步怎么执行)的 verify 输入方式捕获全阶段检查。
argv 形如 `node <WorkflowHub安装根>/tools/cli/check-stage-steps.mjs --stage=build-code --task-path=<任务根> --material-root=<材料根> --json`。
按已读取的各步重复传 `--current-read-receipt=<各步当次回执>`，不带 `--step`、`--card`、`--stage-gate-ref`。
仅在检查 closeout 单步时追加 `--stage-gate-ref=<同一 HEAD 和材料的全阶段成功捕获回执>`。
读实际退出码、errors、consumer_gaps、step_gate.blocking、step_gate.cost 的三项读数与 under/between/over/unrecorded 分支。
缺回执、过期、未过或分支未决交原 owner，退出 0 不能证明完成。
按 closeout.gaps 列出所有未清缺口、负责人和恢复条件。

沿[驾驶舱刷新](../SKILL.md#驾驶舱刷新)使用十环原件。
反思后按[终末承接](../SKILL.md#最后-phase终末承接)交 stage-close 实际执行。
每步读回提交、推送、PR、合并、归档和清理结果，未执行项分列。
图或材料与原 Phase 提交不一致时回原作者，关闭不改内容。
同范围已有真实确认直接复用，未答只停须确认的破坏动作，重入先读现有成果。
