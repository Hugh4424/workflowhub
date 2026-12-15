---
name: norm-sync
description: 每Phase收口、终末、写经验或任务收口前，把已独立验证的变化写入唯一专业源并同步索引；拒写不足项，保幂等与partial恢复。
---

# Norm Sync

这是当前agent执行的方法，非后台同步器、runtime命令或质量许可证；无缺省项目根、目录或账号。

## 开工前备齐哪些件

| 件 | 要什么 |
| --- | --- |
| 任务与目标 | 真实task handle；权威根realpath；精确文件、原owner、条款ID、规则表行与锚点、AGENTS 指针、经验位置、每件before |
| 变化与证据 | 已独立验证的old→new、范围与反例；来源、版本、复制/同步许可；可回读的独立验证原件 |

缺件停在依赖它的步骤，写明缺口与提供者。目标根取适用域`specs/<域>/`规则表；表不存在先按`project-norm-init`「规则的建与读」在同一锁内建，不另立根。

## 触发与路由

交付后自首次可用起：build-code每Phase收口处理本Phase已验证变化；终末、stage-reflection写经验前与stage-close收口前再核。不推迟到build-code结束，不为重复触发造第二有效条款。每次先读[主题路由](references/routes.md)选原owner与真实consumer；P1/P2等早期建设只在本方法可用后回核旧验证，按当前before处理并保晚于旧收口的时点，不倒称已调用。无适用新变化写具名无变化与来源，不建候选或进度账本。

## 角色：执行者、独立验证者

执行者只写本次授权目标：不把未验证推断写成规则、不靠模板或文件存在补证据、不自签质量，也不越过caller写集。独立验证交未参与改稿的执行者，按[交回与验证](#交回与验证)A–I实际消费。

## 1. 锁外核证与准备

锁外核目标、权限、独立证据、原文、权利、范围与反例；读当前目标与项目AGENTS用途，准备最小old→new及索引变化。AI起草、读源、独立核证与consumer兼容研究同在锁外，不持锁等child。

- 许可unknown沿[KR-EVID-001](../../specs/acceptance/evidence.md#kr-evid-001--分开版本事实归档绑定与权利)的实际范围处理；个人研究分支有明确授权就继续同步并保权利事实，不算拒写；许可与写入权限分开判。质量unknown不自动变成规范证据。
- 已验证经验进对应专业规则；未验证推断与待判断待办留原载体，不清理、不复制第二经验正文；无对应经验项写不适用，不为演示造条目。

**完成信号**：每条拟同步内容都有可回读事实、写入权限、精确目标与before；缺一不写该目标。来源不可回读、验证不足、未决冲突、无适用目标的，分别说明不写及原因，保原件，其余安全项继续。

## 2. 锁内重读与判重

同项目各task的规范、AGENTS与经验共用`withLock(projectRoot,"norm-sync",callback)`（`runtime/interface/record-lock.mjs`）；同一项目同一root/name。`task.withRecordLock`只锁task库，不能替代项目锁。其它项目分开顺序执行，不嵌套双锁；结构建与规则写同root/name。

锁内重读每件before，与准备字节逐字比较：漂移保双方差异、停该项，不猜合并。重复键`task＋正文锚点`（`specs/<域>/`该行`路径#slug`）先核真实条款、内容与来源：完全同事实且目标/索引已符合时返回无变化；同锚点异内容为冲突；两个锚点同义为第二处（second home），拒写并回原owner。旧delta存在不证明目标写成功，中断后仍读真实文件。

## 3. 先存唯一delta

目标未动前，调用认证`task.appendRecord({dir:"quality/evidence/norm-deltas",slug,ext,bytes})`存本次唯一delta，逐件列规则表行、锚点正文、AGENTS 指针与经验条目的before/after，并记条款ID、task、原源/独立证据、目标/owner、old/new、范围/反例/版本/权利与回退consumer影响。可保必要原字节，不是目录快照；同字节原件只复用ref，不靠长度或命令相同去重。delta失败则目标仍未动，保原错误。

## 4. 逐件写入与读回

用既有`writeFileAtomic(projectRoot,relPath,bytes,options)`按序写：**该域规则表行→该行锚点正文→AGENTS 指针（仅新增域或首行时）→对应已验证且已同步的经验条目**。表行锚点必须与正文标题同一提交出现；锚点外不写同句正文。每件立即读回与after比较。路径属于该projectRoot且在写集；权限、符号链接与路径错误沿原工具暴露。index只给元数据与最后更新，不复制规则；字段见路由。

**完成信号**：每件已写、未写、失败与回读ref都留；第二件失败时第一件可能已变，结果partial，不能写全组未写或完成。未到经验阶段或无该项只记未执行或不适用的真实原因；不提前清T005等writer条目。单文件rename原子不是多文件事务、CAS或全进程隔离；不合作编辑者可能重读后改文件，风险交回时披露。

## 5. 失败、中断与补偿

失败或取消先保原错误及已发生的写入；中断后按具名delta读实际文件，不猜全部未写。补偿或回退先核已消费新版的直接/间接consumer与兼容影响，再在同项目同锁内逐件核当前字节**仍等本次after**才用原工具恢复对应before；有人改了after就停该项，保当前/本次双方及原owner，不覆盖他人、不整目录回滚。规范原不存在的情形交原owner按现安全I/O与授权处理，不能猜删。恢复不需新许可证，缺真实授权或原件只停该路径。

**完成信号**：规则表行、锚点正文、AGENTS 指针、经验四件都留实际结果；未恢复保持partial，定向复验受影响consumer，不重写旧delta或失败原件。

## 交回与验证

输出真实触发点、条款ID、原件与目标、每文件状态、无变化/拒写/partial原因、锁root/name、错误与恢复、影响consumer；逐件列规则表行、锚点正文、AGENTS 指针、经验条目状态。第二处只报不改，写`second_home: <文件:行> — <规则名>`与`refused`，两处字节都不动。普通事实进caller已有task记录；不新增状态、账本、trace或gate。

独立执行者实际消费正反输入：合法A、同事实重复B、同ID异内容C、无目标/冲突/缺证D、同物理根两writer E、规范成功索引失败F、恢复前他人修改G、delta失败H、中断读回I。未知权利同按上条KR-EVID-001分支。用原withLock/安全写或已批准窄I/O，保真实输入、调用、错误与最终字节；无自动脚本不宣入口。另核两连续Phase收口、四触发与真实reader；隔离实验不证明外部writer或真实运行。

## 判据位

- 锁与建表同锁：`runtime/interface/record-lock.mjs`、`tools/cli/rule-tables.mjs`
- `second_home`/判重键/两处字节：`tools/cli/rule-tables.mjs#check`、`tests/contract/rule-tables.test.mjs`
- bundle含routes且入口可达：`tests/contract/knowledge-reuse-norm-wiring.test.mjs`
- 改本方法先读WR001：`skills/spec-specify/SKILL.md`

日常同步不读，改方法或强制面异常时核。

## 写作与来源

来源、版本、维护与本地偏离唯一回catalog登记；复用现规范分权与既有项目锁、认证记录、安全写，不导入第三方引擎。接口签名按实际源码，失配保unavailable交原owner，不扩公共面。
