---
name: stage-handoff
description: 阶段收口内部发布当前、可复制的人读交接，保留按原件路径单独读取与续接，不作工作门。
---

# stage-handoff

每个 stage 末由当前主会话在收口内部发布一份给人读、可复制的交接 md，供用户或下游会话按实际原件路径单独读取续接。交接是当前材料与 task facts 的派生视图，是阶段复盘与成本读数的必需消费者；各次原件留存，不作质量结论、工作许可证或正式材料替身。

## 开工前备齐哪些件

| 什么时候用 | 读哪里 |
| --- | --- |
| 写交接正文、交回前自检 | `skills/material-writing/SKILL.md` 的材料写作形状 |
| 改本方法文字 | `skills/spec-specify/SKILL.md#技能写作规范wr001` |
| 交接边界要做文档图回执 | `references/graph-receipt.md` |
| 看到拒发码 | `references/refusal-codes.md` |
| 接手者续做 | 步骤 7 与 `references/takeover-readback.md` |
| 改四个 workflow 的保存句 | `references/workflow-consumers.md` |

消费者是接收交接的用户与下游新会话；缺源如实 `unavailable`，不复制规范或改变原授权与收口步骤。
搬运时需同时提供或由调用者提供上表可读原件。

## 走哪条分支

| 你现在的处境 | 走哪条 |
| --- | --- |
| 阶段末要发布这一份交接 | 步骤 1–6，报告 `appendRecord` 返回的实际绝对路径 |
| 已拿到交接的实际绝对路径、要接手 | 步骤 7，再按 `references/takeover-readback.md` 续做一步 |

## 方法

### 步骤 1：确定当前 task、stage 与对象范围

先确定当前 task、stage 与对象范围。只对当前新流程任务执行写入；旧任务、未完成旧任务与历史对象只读，不改其文件、不产出新交接或兼容链。身份或范围无法确定时披露缺口，继续安全读取，不猜作当前任务。post 读 decision-log、spec、相关独立 Phase 与指针 index，以及已发生的任务、测试、独立审查和 Git 事实；历史 plan/tasks 只读。尚未产生的下游材料写 not_applicable，应有却不可读的写具体失败，不借旧任务或旧交接补齐。

做完：写得出当前 task、stage 与对象范围三个值，历史对象已标只读，读过的来源各有一条真实指针。

### 步骤 2：按四类信息定位来源并写出阶段工作陈述

按下表定位四类信息，给出有实际 source 指针的阶段工作陈述。

| 信息 | 来源与读取边界 |
| --- | --- |
| 已决定 | 只指向 decision-log 的 ADR 或原始决定正文，决定权威仍在原件 |
| 已完成且验证 | 当前阶段 facts 与实际测试、审查、逐项原件；引用真实 evidence 命令、退出、失败签名及原件路径，未实测和质量限制原样披露 |
| 未完成 | 当前 spec、物理 Phase 与实际 task facts，列具体未完 Task/事项；phase_progress 只辅助定位，不证明完成或形成历史清单 |
| Phase 三角色与往返 | 当前 Phase 的开发/审查/测试身份、`workflows/build-code/SKILL.md#phase-三角色与七步顺序` 位置、两方明确回报、普通及迟到 finding 回原开发的往返原 ref、每轮审后提交次数；缺回报和未解决项原样披露，不从无消息推断完成 |
| 证据位置 | 原始 quality/tests、quality/reviews 和当前材料的纯文本路径；可读不证明有效、新鲜或证据链认证 |

阶段值只用 not-started、in-progress、succeeded、failed、blocked、unverified、abandoned 七值。build-code 的 `succeeded` 须同时满足 user case 全部执行完、宿主侧结论已算出、证据指针已写；验收 phase 未完成不得写 `succeeded`，只能写 `unverified` 或 `blocked` 并说明原因；此约束只管完成陈述，不阻断同 task 修复。missing、unavailable、incomplete 等质量缺口另述，不转成 succeeded、blocked 或第八状态；游标、ready 值或 exit 0 不能推定阶段成功。succeeded 须由当前 stage 合同下的实际交付、适用质量与现有事实支持；有既定方向或计划确认步骤的 stage 还须引用该 stage 的真实确认，上游确认不能单独推定当前 stage succeeded。依据不足写无法确定；源值非法保留原值与来源作为问题，不作合法阶段值，也不反写源 stage。

做完：四类信息各有实际 source 指针，阶段值只取七个合法值之一，并写出它由哪些当前事实支持。
公开状态读回：用既有任务身份与本次交接阶段（显式 `--stage=<本次交接阶段>`）读公开 status 的 `current_close`（`route_state` 与 `domains.stage_quality`）；步骤 2/3/4/7 都把三态、质量摘要（只取 `domains.stage_quality`）、项表逐项结果、动作（执行主体、对象、来源、恢复条件；缺字段显示 unknown + owner，等待/未知不显示为可执行）、缺口（source_refs、影响、owner、恢复条件）与红交付失败信号写入既有四类信息或区块，审查与测试分列（route_state 项 L-02/L-03/C-01/C-02；规划路线按 P1 规划项表标 not_applicable（无 L-02/L-03/C-01/C-02）并引 `spec.md#规划项表routeplanning`（P1 规划项表））。同任务同阶段只是必要条件，是否同源以 `STATUS_STAGE_CONFLICT` 缺口为准，`stage_source` 只显示来源、不单独自证。旧顶层 `quality`/`quality_status` 与旧标签原值保留，只在只读历史/兼容块显示，不当当前输入。状态不可读、任务或阶段上下文缺失、阶段不符、缺 `current_close` 或缺 owner/source_refs 时写 `incomplete`/`unavailable` 与 owner、恢复条件。交接发布者把发布时投影快照（`task_id`、`stage`、`route_state.state`、item 的 id/result、gap 的 code/owner/source_refs、`route_state.source_refs`、发布时 status 的 ref/sha）写入既有区块或同批只读原件；ref/sha 未捕获写 unknown + owner=交接发布者（publisher），不编造；快照缺失或读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件。发布前只保留一份公开 status 输出作为当次读数：交接正文与发布时投影快照都从这一份输出派生；若发布前重新读取状态，正文与快照同时重取，不得正文用旧读数、快照用新读数。步骤 7 以发布时快照为基准：当前同任务同阶段状态只作「发布后进展」对照，变化标「发布后进展」、不判不一致，不覆盖旧交接。本技能仍是派生视图、非质量门，不新增 facts 字段、写入器、schema、公共命令或门；发布令牌、写后确认与接手三句边界不变；不写规范落点或下一轮读取（T010）。读回结构（字段清单）：`route_state.state/route/subroute/stage/stage_source/source_refs`；`items[].id/title/result/coverage/source_refs/gaps/action`；`actions[].state/kind/actor/object/source_ref/recovery_condition/required/gaps`；`gaps[].code/message/owner/recovery_condition/source_refs`；`domains.stage_quality.status/review_origin/review_result_ref/terminal_assessment_ref/terminal_assessment/gaps`。动作执行主体/对象/来源/恢复条件逐项显示；缺口逐项显示 source_refs/影响/owner/恢复条件；审查与测试分列各带 result/owner/gaps/source_refs。

### 步骤 3：发布前回读并保存检查原件

发布前实际回读来源中的 task/stage、四类信息、阶段值和纯文本引用路径，按「回读结果」报告本次检查结果、输入范围、具体路径和原始错误。先用现有安全写入工具把原始检查输出保存为当前 task 的 quality/tests 唯一原件，确认它已存在且可读；失败观察也如实保存。已有实际命令输出只引用原件，不复制。检查结果不是继续工作的许可；检查输出无法保存时如实披露，不能声称本次检查原件已产生。

交接边界按 `references/graph-receipt.md`：本阶段 owner 用 `appendRecord(handoffDir, "knowledge-graph-handoff", "json", bytes)` 产出文档图回执（字节含 `payload_paths`），正文只引用其绝对路径；读者按同一路径读回同一字节，不重跑代码图，不写每工作树副本；缺件或字节不符退 `HANDOFF_GRAPH_RECEIPT_MISSING`。

做完：本次回读的原始检查输出已保存为当前 task 的 `quality/tests` 唯一原件且确认可读；报告里有输入范围、具体路径与原始错误。
步骤 3 的发布前回读沿用步骤 2 的公开状态读回与发布时投影快照：用当前任务身份与显式 `--stage=<本次交接阶段>` 读公开 status 的 `current_close`（`route_state`、`domains.stage_quality`）；同源以 `STATUS_STAGE_CONFLICT` 为准，旧顶层只作只读历史/兼容；快照缺失或读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；三态、质量摘要、项表逐项结果、动作四字段、缺口与审查/测试分列按步骤 2 同一规则，不新增 facts 字段、写入器、schema、公共命令或门。

### 步骤 4：按 13 区块内容合同组织正文

正文按序含 13 个区块：任务身份、背景与目标、当前阶段与进度、重要决策、核心方案、踩过的坑、重要参考调研、关键事实与数据状态、成功与失败边界、未决项与风险、下一步动作、待读文件清单、可自行判断与必须问用户的边界。区块内容确实不适用时写 `not_applicable` 与具体理由；应有却缺失的内容照实写质量缺口，不作不适用。缺区块标题本身不判缺陷；此内容合同供人读，不新增机器校验或必填字段；四类信息仍须可独立定位。

核心方案写清本次改了什么、故意没改什么及理由、潜在风险与影响面；与真实 diff 不一致时以真实 diff 为准，并在审查处置说明差异。不贴完整 diff，不增加区块或校验器。

**交付事实只引用 final-report 与原件**：本 stage 已有 final-report（`quality/evidence/build-code/final-report.md`）时，交付事实只引用它的四类事实行与各原件指针，不另写结论、摘要判词或第二份四行；final-report 是四类事实的唯一正文。交接必须给两问落点——「以后改哪里／坏了怎么退」：指向 final-report 的 `Change Path:`／`Recovery:` 两行（两问的唯一正文），不复制全文；PR 交付说明从同一对答案取，不另造第二份。尚未产生 final-report 的 stage 写「无 final-report；本阶段交付事实见 <原件>」并给原件，不自造结论。

关键事实只引用已经存在且可读的发布前检查原件及其真实结果，不预填未来写后检查。引用已冻结原件时写它的 `commit:path`、Git 对象 id 与相对行位，并指向既有确认原件里同一对象的时点；交接本身不存摘要、不另建第二份哈希账本。开放问题写真实 owner 与恢复条件。包含最终 close 或 worktree/任务分支保留事项时，先读 `docs/standard-workflow.md` 默认安全收口，正文列实际归档/删除目标、具名例外与待最终范围确认的动作，不把保留整个 worktree 当惯例。

做完：13 区块正文成型，关键事实只引已存在的发布前检查原件，四类信息逐类有源，未决项带 owner。
步骤 4 的正文沿用步骤 2 的公开状态读回与发布时投影快照：用当前任务身份与显式 `--stage=<本次交接阶段>` 读公开 status 的 `current_close`（`route_state`、`domains.stage_quality`）；同源以 `STATUS_STAGE_CONFLICT` 为准，旧顶层只作只读历史/兼容；发布时投影快照写入既有区块或同批只读原件，快照缺失或读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；三态、质量摘要、项表逐项结果、动作四字段、缺口与审查/测试分列按步骤 2 同一规则，不新增 facts 字段、写入器、schema、公共命令或门。

### 步骤 5：取同一断言令牌并 create-only 发布

当前 stage owner 按已有目录职责准备当前 task 的既存真实目录 handoffDir＝quality/evidence/handoff。先在 `runtime/task/task-store.mjs` 调 `assertStageHandoffPublish({ taskRoot, stage, bytes })`，它返回本次签发的 `token`（形如 `stage-reflection:<sha256>`）；再把整个返回对象作为 `options.assertion` 传给 `runtime/interface/safe-write.mjs` 的 `appendRecord(handoffDir, '<stage>-handoff', 'md', bytes)`，比较的是其中 `options.assertion.token`。两次调用必须传同一份 `bytes`。返回值是已经 create-only 发布的绝对路径 string，报告该实际路径，不再次 write/create 返回路径。UTC 日期、同目录当日三位序号与碰撞重试由现有工具分配；不另写固定名、current 副本或命名算法。

看到拒发码，按码回对应 owner 补件后重发；逐码处置见 `references/refusal-codes.md`：`HANDOFF_ASSERTION_REQUIRED`、`STAGE_REFLECTION_MISSING`、`COST_LEDGER_MISSING`／`COST_LEDGER_EMPTY`、`HANDOFF_POINTER_MISMATCH`、`HANDOFF_POINTER_MISSING`、`HANDOFF_ALREADY_PUBLISHED`、`RECORD_SEQUENCE_EXHAUSTED`。

做完：`appendRecord` 用同一令牌发布成功并返回新的绝对路径，正文就是这次准备的字节。

### 步骤 6：写后只读确认与指针纠正

写后只读确认返回路径的本次字节、task 与 stage 是否对应刚才准备的正文，不把这次结果嵌回同一不可变 handoff。写入或确认失败时保留原始错误、目标绝对路径和旧件可能过时的影响；写入失败不声称生成新件，确认失败保留已经发布的原字节，结果进入既有质量事实或下一次普通记录，不回写本件。旧交接不能冒充本次成功；只准备正文未写入时明确未写。

发布前就要备好同一份指针：`quality/evidence/p9/<stage>-handoff.json` 的五个字段先写全——`handoff_path`（发布后指向实际路径；发布前先写一个尚未存在的目标名即可，不必等于 allocator 返回名）、`handoff_sha256`（准备发布的这份 `bytes` 的 sha256，用 `shasum -a 256` 实算）、`fifth_line_ref`、`cost_line_ref`、`spec_analyze_ref`（`facts.jsonl#<行>`）；缺一即退 `HANDOFF_POINTER_MISMATCH`。发布门按 `handoff_sha256` 与本次字节比对；`handoff_path` 必须是 `quality/evidence/handoff/` 下的相对路径，写绝对路径或目录外路径、或该路径已存在且字节不同，都退 `HANDOFF_POINTER_MISMATCH`。发布后由原 pointer owner 把同一份指针的 `handoff_path` 改成返回路径的 root 相对形式（`quality/evidence/handoff/<YYYY-MM-DD>-<NNN>-<stage>-handoff.md`），再按指针第二次读回并核对 `handoff_sha256`；没改到返回路径或二次读回字节不符，写 incomplete 并点名 owner，不写已绑定。已有历史交接件时只新增一份，不改写或覆盖旧件，旧件只读。

做完：返回路径的字节 sha256 与准备的一致且 task/stage 对应；同一份 p9 指针已由原 owner 改到本次返回路径，第二次读回字节相符。

### 步骤 7：接手者读回、说清三句并续做一步

新读者收到明确原件绝对路径时直接只读，核对 task/stage；引用带对象 id 时先 `git cat-file -e <对象>` 再 `git show` 读同一对象的字节，按记录的相对行位核对，读到的是同一份原件才继续；对象不存在、行位漂移或与确认原件不同版时，保留原错误并按记录的 owner 回原提供者，不改所读原件、不拿工作树当前字节顶替；仅给 task 入口时，从当前 facts 与材料定位实际 stage，再筛选 YYYY-MM-DD-NNN-<stage>-handoff.md，按同 stage 日期、序号选原件；旧固定名只读，选中最近名字不证明正文新鲜。

按同一方法回读 source、四类与问题，说清三句：做到哪、还差什么、下一步等谁；每句指到交接正文的具体段与行位，并覆盖「以后改哪里」「坏了怎么退」，至少打开一个两问或原件指针，读到与记录相同的字节。**只拿交接、不翻旧会话**：答不出某句时停在该句并写缺什么，不提示、不追问、不用旧聊天补答案。续做对象只取交接「未决项与风险」里的一条，做一次授权内只读核对并交出读数或原错；三句口径、缺件停点与授权边界见 `references/takeover-readback.md`。已有任务授权的 build-code 直接接续，含两技能规定的必要 Git 动作，不因新会话或读取交接重新确认；接续至最终 close 时按 `docs/standard-workflow.md` 默认安全收口回读交付与具名例外，取得一次实际范围确认后执行并回读；旧交接中的保留建议不是永久保留指令，交接读取本身也不是删除授权。

做完：说得出做到哪、还差什么、下一步等谁三句，每句指到交接正文具体段；并按交接「未决项与风险」的一条做了只读核对，交出读数或原错。
步骤 7 沿用步骤 2 的公开状态读回：用当前任务身份与显式 `--stage=<本次交接阶段>` 读公开 status 的 `current_close`（`route_state`、`domains.stage_quality`），同源以 `STATUS_STAGE_CONFLICT` 为准；步骤 7 以发布时快照为基准：当前同任务同阶段状态只作「发布后进展」对照，变化标「发布后进展」、不判不一致，不覆盖旧交接；快照缺失或读不到写 `HANDOFF_SNAPSHOT_MISSING` + owner=交接发布者（publisher）+ 恢复条件；三态、质量摘要、项表逐项结果、动作四字段、缺口与审查/测试分列按步骤 2 同一规则，不新增 facts 字段、写入器、schema、公共命令或门。

## 交接文档图回执

文档图回执的 producer、回执对象、引用、consumer/读回与边界五条原文见 `references/graph-receipt.md`；本节只留指针，不重写摘要。

## 信息来源

复杂任务 build-code 终末默认消费 `workflows/build-code/SKILL.md#最后-phase终末承接` 的 final-report，不自动调用本技能发布 handoff 或引导下一验证阶段。只有用户另行明确请求人读续接指针时才按该请求使用；它不新增 stage、机器门或授权。

交接正文的「关键事实与数据状态」分四类写：

| 类别 | 必须写什么 |
| --- | --- |
| 真实验过 | 实际读到的结论，附可打开的原件绝对路径与覆盖限制 |
| 只是缺件 | 缺哪件、谁补、恢复条件；状态写未取得或未发生 |
| 没有做 | 没做的动作与真实原因；原因读不到写 unknown |
| 下一步 | 具体动作、执行人和可执行入口，不写方向口号 |

四类之后另起一段写「阶段复盘」一行，该行不计入上述四类，某类无事项写「无」，整阶段无复盘记录按下方「未执行」写。

### 交接必须写明什么

「阶段复盘」是四类之外的第五行，格式固定为一行，行首不加列表符：

阶段复盘｜晋升：<简称>→<落点 path#锚>（旧错 <path#L> <失败读数>；当前 <path#L>）｜驳回：<简称>（理由）｜未执行：<动作>（原因）｜记录 <reflection 路径>

第五行的每一段都读同一处阶段行 `spec_analyze.value` 的七项聚合，不另抄一份：`record_refs`（打开每条单元记录）、`cost_ref`（指向本次成本账本行）、`promoted`（晋升）、`dismissed`（驳回）、`not_executed`（未执行）、`readings_changed`（原读数 → 现读数）、`next_action`（下次改什么）。「下一步」行引用 `promoted`（晋升）的落点（同一 path#锚），不写方向口号；成本行读 `cost_ref` 指的那一行，三项读数（活动分钟、命令数、外部等待）与账本同列同值。七项缺任一项、`record_refs` 打不开或 `cost_ref` 不是账本行时，交接不发布，按下方「未执行」形写具名原因。

分隔符固定为全角「｜」，类名固定为晋升、驳回、未执行，末项固定为记录（无记录形除外）。路径以当前 task 根为基准写相对路径，外部原件写绝对路径。行内不写次数、日期、时长或哈希，不建汇总件与哈希账本。不设字数上限；唯一结构上限是每类 ≤5 条，第 6 条起不在行内逐条列，明细本就在记录路径指向的复盘记录里。有记录形态（占位示例，不是本阶段声称，也不是任何历史事实）：

阶段复盘｜晋升：<简称>→skills/stage-handoff/SKILL.md#结束条件与边界（旧错 <path#L> <失败读数>；当前 <path#L>）｜驳回：<简称>（理由）｜未执行：<动作>（原因）｜记录 quality/evidence/reflection/unit-2026-11-25-001-p5-unit-mode-section.md

本阶段没有任何复盘记录时，整行只用下面这条无记录形，不写晋升或驳回项，也不把未执行项写成「无」：

阶段复盘｜未执行：本阶段无单元复盘记录（缺 <单元>），原因 <具体原因|unknown>

不得把整行写成「阶段复盘」紧跟一个「无」，也不得把未执行项写成「无」：两者都表示假装做过；收口执行者与独立复读者逐字核这两串为空（本仓没有这个机器检查器，不按它宣称通过）。部分执行时行首改「阶段复盘（部分）｜」，其余同格式。下一读者协议：取行内记录路径读同一字节，再按旧错 path#L 对旧字节跑行内命令看失败、对当前字节看通过；不符给具名文本，不改所读原件。

逐包，以及需要联合验收的每条链，各占一行，写首判、原件绝对路径、覆盖限制和责任人。只写原件路径，不建汇总件或哈希账本；缺件保持未取得或未发生。不得把机器通过、夹具绿或用户的总方向确认写成业务已验。

### 交接首段、复盘消费与成本读数

交接正文第一段答本阶段目标：到了／没到／差在哪、谁吃亏。允许引用一条 finding，或目标句加结果原句；首段不是 pass 结论，也不写「通过」。两类原件都拿不出时，不许写「到了」，并写明本段不是 pass。首段与「阶段复盘」第五行分工不同：首段答目标，复盘行答踩过的原则与未执行项。

交接必须引用本次复盘结论，引用位就是「阶段复盘」第五行；下一次派发必须读该复盘。这条要求引用内容，不把 reflection 变成质量门或放行条件。「阶段复盘」整行写「未执行」照发、下一次派发又不读它，判不合格，不写成本次已收口。

成本读数三项：活动分钟、命令数、外部等待（分钟或不可得原因），取自已发布的同一成本账本行（`main-agent-cost.md` 最新数据行，`--read` 的同一份输出），不在交接里重算或另记。缺任一项记未完成；只写「成本正常」「开销可控」不算。

四类之外另起一行，交接在「成功与失败边界」区块末尾写「真实使用者动作：<谁>、<做了什么>、<留下什么>」；这一行不是四类之后的「阶段复盘」第五行，不进四类、不进「关键事实与数据状态」区块，也不新增字段或区块；被具名使用者不在本包写者集合（写者集合＝本包全部实现作者），记录者不得同时是被具名使用者（记录者＝写下本条记录的人）。只写「已通知／已说明」不算；没有真实下游记 incomplete 或 unavailable 并写恢复条件。

## 回读结果

复杂任务回读上述三角色与往返来源，分别核开发最后确认、审查与测试明确回报及提交点；迟到 finding 应在同一 Phase 回同一开发修复，受影响方重新回报。只定位真实原件与缺项，不重写七步，不替开发/独立审查/测试签结论。

单纯缺四类信息属于 incomplete：逐项披露缺项、影响和下一步，不判齐备，不产生硬缺陷 failed。非法阶段值，以及引用路径不存在或实际不可读，属于本次记录检查的硬缺陷：保留原值或具体路径、实际错误与真实 failed 观察。**本段只判引用路径存在/可读；内容身份按步骤 7 与冻结对象三态判**：①交接写了 `commit:path#blob` 或外置原件 sha256 时，按该对象读回并核字节；工作树当前字节与冻结对象不同不判该冻结对象陈旧，但不得用它顶替。②只写路径且记录了 sha256 时，当前字节与该 sha256 不同判陈旧。③只写路径且没有对象 id 或 sha256 时，内容身份判 `incomplete`，记录检查仍按「路径可读即通过」。只对交接记录过的 sha256 或 `commit:path#blob` 比较；不得用工作树当前字节、裸提交号或 `phases_head` 代替。对象不存在、不可读或字节不符都称陈旧。

两类问题都允许在同一 task/root 修复当前材料或来源后执行通常的新记录动作，旧交接和失败原件保持不变；不改变原 stage 工作状态或历史 test/review。检查不能只给建议而不实跑：由非实现者上下文消费实际检查原件，保留其输入范围和原始输出；适用硬缺陷场景须留至少一次真实 failed 观察。缺原件或未执行独立消费时明确 unavailable/未执行，不能报告已完成检查或质量通过。

`appendRecord` 自身的错误码与重试边界见 `references/refusal-codes.md`；保留各次实际原件，冲突不能静默覆盖或退回固定名。

## 结束条件与边界

下一会话能从实际交接路径定位当前材料、四类 source、未知/失败与一个可执行下一步；发布前检查原件、不可变 handoff、写后只读确认和必要非实现者消费均按实际情况报告，缺项不假称完成。

四个 workflow 保存句与本方法绑定，按句首定位（行位随编辑漂移，不按旧行号打开），逐句原文与落点见 `references/workflow-consumers.md`。

收口本轮未执行或仅部分执行时，在真实 stage 结束的交接中写明未执行的动作、真实原因及影响，引用原来源；原因不可见保持 unknown。未披露按「回读结果」记 incomplete，同 task 安全修复继续；未执行不能以「本次无问题」代替。

正式阶段事实仍由既有任务流程记录，本技能不新增 facts 状态/evidence 字段、writer、schema、公共命令、解析器或持久对象；不写状态/质量 graph，不把测试 GREEN 当作人类接受、发布或物理交付。缺交接只披露，同任务继续修复不依赖它。

停止汇报：没有未决就停止，用白话说明到哪了、下一步做什么，并给出可打开的交接绝对路径。汇报里带上三句：做到哪、还差什么、下一步等谁；缺件写明停在哪一处、谁接手。有缺口时按影响决定继续安全工作还是停对应路径，不把停止写成完成。
