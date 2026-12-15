---
name: backend-testing
description: 在 build-code 看到真实后端改动后执行风险导向测试；build-plan 只记录预判的 skill，不调用本技能。
---

# Backend Testing

触发：build-code 有真实后端改动（业务/校验/错误/权限、持久化/迁移、并发/幂等）后执行下面三节；设计阶段只由 testing-system-blueprint 读「行为测试与证伪」与「执行事实」，build-plan 不执行测试、不新增 gate。

## 行为测试与证伪

公开入口给具体输入，用独立业务事实断言字面结果/效果，再写实现。
真实接口、序列化与数据边界优先；替身按 真实 > Fake > Stub > Mock 选，并写明更真实选项为何不可用。
Fake 守真实契约，Stub 固定边界响应，Mock 只观察声明交互，不代关键 seam。

三反模式逐 case 判，勿按 matcher 形状批改：

- **Implementation-coupled**：只验内部 helper 次数/顺序、等价重构就红；改验公开结果，等价重构应不变。次数本身是 AC 外部行为（如每 provider 单次派发）则保留。
- **Tautological**：被测函数算预期、同式重算（如 `expect(add(a,b)).toBe(a+b)`）、手抄实现快照或常量自等；改用独立事实（2 和 3 应得 5）。返回 undefined/错值须击中；合法缺省有契约理由，absence 配证明入口到达的 presence。
- **Horizontal slicing**：先铺多项未有行为的测试再批量实现；改为同一输入 → 公开调用 → 独立结果 → 实现闭环后下一切片。

一个行为测试 → 目标断言 RED → 最小实现 → 同命令 GREEN，再加正常/失败/取消切片。
命令取当前 Phase 的 gate_cmd 或该路径既有具名测试，保来源、测试名与 oracle。
收集、导入、服务或环境失败不算目标 RED。
无实用测试路径时写 failing-before 不可得的原因，跑最近既有检查并列漏掉的 seam；也跑不了则写缺输入、owner 与 unavailable。
纯方法用完整正反输入交独立读者；结构只证兼容，offline CLI 不证在线 search。

读完整 case，保具体输入、独立预期、替身与反事实；确认真弱后按当前 Phase 独立 TCR 改，未判定记 unknown。
缺 RED 不免冻结断言保护，不按错误实现改预期。

## 执行事实

设计列 changed files、FR/AC、场景、oracle、具名命令、expected exit、fixture/service 状态、代码/材料来源、evidence 路径与 coverage limits；需要截图就附路径。
执行者在 task facts 补实际 exit、stdout/stderr hash 与原 ref、结果/不适用与跳过原因，分列目标 RED、恢复 GREEN、邻近检查与未覆盖。
失败、缺环境与服务不可用保留原事实；独立方法或模拟不冒真实服务通过。

post 按当前 spec、物理 Phase Task、预判与 facts 定位，只记本 Phase 声明改动与命令实际来源，不建跨 Phase snapshot；pre/history tasks/snapshot 只读，不重绑。
只跑受影响具名集合；无新改动或疑点就引用已有原件，不重跑无关全量回归。
证据不是推进 gate，缺失保 unknown/incomplete。

## 自动作业与对外传输

适用：本次改动新增或改变了自动触发（没有人工逐步调用也会跑）或对外发送（字节离开本进程、本机或本仓：子进程出网、远端仓库、外部服务；本地不回网的子进程不算）。
判据两问各答一次：会不会无人逐步调用就触发、会不会让字节跨边界；都为否才可不写本节。

不适用也要写三件，缺一件不算：判据、改了什么（本次真实 diff 的路径范围）、谁读回哪份原件确认「不跨边界」。
只写「不适用」「纯内部改动」不算。

派发 brief 必须带本节指针，只写「已调用」不算读过，缺指针 `dispatch.mjs` 退 1 `METHOD_REF_MISSING`。
review/test 回传逐问答三问：① 证到第几段；② 拒了什么（身份、拒绝段位前、谁的原件）；③ 接收侧有没有收到（由接收侧或已批准隔离边界写哪份原件）。

四段按真实边界写，触发是前提不是段：

| 段 | 证到什么 | 不算 |
| --- | --- | --- |
| 分诊 | 谁判断这次输入该不该处理、归哪条路 | 只写「路由选对了」 |
| 实际处理 | 约定处理真的做完并留下持久副作用 | 只写「函数被调用了」「exit 0」 |
| 发布 | 结果真的交给外部系统 | 发送侧回执只算本段 |
| 原使用方读回 | 本该收到结果的一方独立读回最终状态 | 同一份文件、同 producer、同次 argv 冒充读回 |

四段是上限不是下限。
只证到分诊仅当改动没有跨出本进程、本机、本仓且没有持久副作用；跨了边界就缺哪段写哪段 `unknown`／`incomplete`。
每段写清谁写的、写在哪、谁读的。
发送侧回执（argv/cwd/exit/signal/output_ref，`runtime/interface/run-command.mjs`）只证「请求交出去了」，属发布段的发送侧记录。
手边只有一份时读回写 `unknown`，不写「已读回」。

拒绝也要在接收侧落地：传输前被拒时，由独立受控接收方或已批准隔离边界记录「有没有收到请求」。
发送侧自记（`blocked_before_dispatch`、calls=0、授权 consume 报错）只说明发送侧没继续；「最终修订没变」「末字节相同」是内容比较，不能推断「从未发请求」。

自动入口有正常启动方法与备用装配两条时，同一坏输入两条都实跑，比「新增修订的条数与身份」（不比内容）：两条各自零新增才算拒绝成立，任一条新增一条即未成立。

两条真实边界分开判，不合成一条：

- **OCR 派发**：接收侧是 provider 进程，出网与发出的字节不可控，本仓只有发送侧记录；读回写 `incomplete`，恢复条件＝独立受控接收方或已批准隔离边界，不能由发送侧自记补。
- **授权 push**：`git-authorize` 只做 record/consume，`git push` 仍由调用方经 `run-command` 执行；读回用 `git ls-remote --heads` 读远端 OID 与 `gh pr view` 的 repo/head/base/OID 绑定（`skills/stage-close/SKILL.md` 第 1、4、7 节）。读回手段可用不等于已推送：没有推送授权写 `unavailable`，不写 `incomplete` 冒充已尝试。
- 读回复用仓内既有读法，不新造回执机制；`tests/contract/ocr-delegation-route.test.mjs` 只是方法示例，隔离边界下不得当作已读回。

只跑到触发与发送、或没有接收侧记录时，用现有 `unknown`／`incomplete` 并写原因与恢复条件；不新增枚举、不加执行清单字段、不设门。
本次真实发送、push、后台作业没有演示时按事实记 `incomplete`，没有授权记 `unavailable`。

## 写作规范与依赖

创建/编辑方法按 WR001（`skills/spec-specify/SKILL.md`），不复制；来源权威 [catalog](../catalog.yaml#skills.backend-testing)。
