---
name: workflowhub-host-protocol
description: 规定当前 WorkflowHub 会话如何直接执行三阶段，并把调度、任务事实和完成结论分开。
---

# WorkflowHub 宿主协议

当前主会话直接读取并执行两阶段方法。正式开发阶段为 make-decision、build-code；build-plan 与 build-prd 已退役，不写正式开发阶段行；post 的真相材料是 decision-log、spec、独立 Phase 与纯指针 index，规划PRD由make-decision规划路线的spec-prd单作者写。历史pre材料只读。

## 方法与事实

1. 先核实际task worktree、当前材料和目标范围；方法/依赖按 name/path/trigger 读取，steps只是清单。公共doctor/status只报告当前可用性/实际事实，能力缺失不自动阻止不依赖它的工作。
2. make-decision澄清真实方向、写decision-log，普通与小改动由受托共享稿编写者写产品规格与独立Phase，规划路线由spec-prd写PRD；build-code在声明范围实施/针对性验证，各 Phase 独立核真实实现/失败/验收，最后真实消费者 Phase 对真实组合结果做集成首验与 `AC-BOUND-001/002` 最终字节首验（普通与小改动取消整树终末审与 build-code 对外 stage-handoff，历史复杂终末只读）。
3. 使用已有窄工具核工作区/写边界①、采真实命令②、安全原子写文件③、不可逆Git授权④、共享记录锁⑤。工具各自处理实际安全职责，不建立快照/hash/receipt推进许可证。
4. 两道人为门：confirm只接受已展示可审稿的真实答复；authorize只约束不可逆Git动作。已有授权覆盖当前动作/范围时按当前HEAD重新记录消费，漂移拒旧记录；新增范围才需用户选择，普通修复不重复问。
5. 实现就绪并明确通知后，先派独立测试；独立测试明确回报后再派代码审查。文档建议由wh-review；代码Phase（含末 Phase 集成首验）按具名风险选独立子代理或OCR；OCR 不可用（命令不存在（ENOENT）或版本低于1.12.9）如实记 unavailable/unknown，不换执行者，保留检测输出与原始失败；版本检测其它错误不推断未安装。同源审查者（同一冻结 packet 读 review 与 simplicity-guard）独立执行，与 OCR 可用性无关；architect-code-review 仅作显式诊断与历史结果解读；已装 OCR 失败、超时、取消、无效输出、零成功路或空 findings 均保留原始事实。独立质量由独立来源产出，原始provider输出与失败只存一次；实施者不自判质量。
6. 任务执行与阶段事实通过现有公共run记录，review/test/evidence只是事实。缺测试、未修严重发现或质量未知不能宣称完成，但同任务可继续安全修复；不创建新public动作、外部Stage Agent/session/bridge前置。
7. make-decision 等阶段末写人读stage-handoff，列实际绝对材料/证据路径、已做/未做、风险和下一步；build-code 收口聚合各 Phase 结论后直接进 stage-close，不发布对外 stage-handoff，也不要求 terminal 报告。reflection可选普通md，不认证材料，不由交接或复盘推出阶段成功。

## 交付与恢复

代码、验证、用户选择、质量、Git/发布与物理关闭分别报告。评论是给人看的通知，不是第二进度权威；未执行/unknown/unavailable/incomplete照实保留。需要用户决定的变化先完成可审查准备，再说明待决内容和后果。旧outcome/receipt/历史snapshot只读背景，不能恢复成当前writer或工作许可。

## 任务与 worktree

WorkflowHub 运行仓与业务仓分开；只用项目登记资源或认证 task worktree 的实际绝对路径，不扫描目录、不猜路径、不从旧记录回退。路径或任务身份错误只拒绝那次写入，回同一 task 修复；不另建替代任务或恢复许可。外部系统同步需要明确授权，不能从阶段完成或审查结论推断。

## 问题恢复

1. 能安全自行修复就直接修复、测试、回读，说明当前影响；原始失败不覆盖。
2. 缺当前材料时，在同一 task 按材料 owner 的职责修复，不创建替代 task。
3. provider 或工具失败保留原始错误，继续同 task 中不依赖该事实的工作；只在输入未变且错误可恢复时做一次明确重试。
4. 路径互斥属于短暂等待，释放后继续；同一 task 不并发重复执行。
5. build-code 末 Phase 聚合各 Phase 结论并给出真实 final-report 后，按授权范围分别处理修复、交付和 close；严重发现（accepted_risk）须绑定该 finding 的真实用户决定，needs_human 不得关闭；不得把未完成质量事实包装成 release 或物理关闭。
