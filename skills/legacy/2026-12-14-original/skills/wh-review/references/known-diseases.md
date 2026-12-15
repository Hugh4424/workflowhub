# wh-review 引用件：八类已确诊的病与一处具体错法

本件是 `skills/wh-review/SKILL.md` 的按需加载件。下面两段是该正文整块搬入的原文，逐字不改；正文只留判法与指针，不复制第二份摘要。

## 八类已确诊的病（原节正文，含 A2／A7 两个专段）

| 编号 | 病 | 审查合同能防吗 | 怎么写、怎么判 | 防不了时归谁 |
| --- | --- | --- | --- | --- |
| A1 | 门禁没测目标（只断言文案／读同名不同路径的文件／`grep -c` 零阅读／多任务共用一条门禁两个 grep 都 0／**文件名拼错被 vitest 静默吞掉、退出码仍 0**） | 只能部分防 | 要求审查者核「这条 finding 依赖的门禁是否读了被改的那个文件」，判法是 finding 必须同时给门禁命令原文与被读文件路径两件，缺一件按不可判记。**第五种另加一条辅助判据**：凡「跑完看到绿」的读数，`Test Files` 的数字必须等于你数的文件数；数字对不上就是有文件被吞，不记通过 | 主要归 `tools/cli/check-phase-acceptance.mjs`（扩 `stringGateGaps`：命令里的路径与卡内写集比对，不同则拒）与 `skills/spec-plan/templates/phase-template.md`（门禁写法要求给「弄坏必红」）；owner 是 P7 与模板四写主 |
| A2 | `ORACLE-*` 零命中（名字填了、底下没有断言） | 只能部分防 | 要求每个 `oracle` 名带「断言位置」：要么 `测试文件:行`，要么「人读协议＋判者角色」。判法：填了名字却给不出断言位置的，按未填记，不许写成通过（本卡自己就按这条写了人读协议栏） | 归 `skills/spec-plan/templates/phase-template.md`（`oracle` 与 `GREEN 判定器` 各加「断言位置」子件）与 `tools/cli/check-phase-acceptance.mjs`（新拒绝码 `oracle-not-backed`）；owner 是 P7 与模板四写主 |
| A3 | 判据没有定义词（「中断点为空」「用时明显下降」等） | 能防 | 要求每处用法同时给定义处指针；判法是审查者发现「用了未定义判据词」即 finding，finding 必须给两个行位：用法行、定义行缺位 | 定义本身归写卡技能（`skills/spec-plan/SKILL.md` 与模板）；owner 是 P7 |
| A4 | 同一份材料内两句相反指令 | 能防 | **第 12 问第三件「越了哪条边界」正好覆盖它**：判法是并排读「唯一判据白名单」与「引用依据」两处，finding 必须给两处行号与冲突句 | 不适用（合同层能防）；写卡侧一致性自查归模板，owner 是 P7 |
| A5 | 永远为真（两版都不经历该过程；或有 `unavailable` 逃生口） | 能防 | 要求每条「怎样算通过」写「弄坏哪里必红」；判法：无必红的通过条件按恒真记，审查者必须报 finding | 不适用；写卡侧归模板与 `skills/spec-plan/SKILL.md`，owner 是 P7 |
| A6 | 口号伪装成规则（「零到三条」「不建第二账本」） | 能防 | 要求每个规则句带落点与责任人两件；判法：给不出落点与责任人的句子按口号记，审查者必须报 finding | 不适用；写卡侧归 `skills/material-writing/SKILL.md` 与模板，owner 是 P7 |
| A7 | 字段格式不让写说明（改字段名、改前缀、依赖字段写说明致「T005 依赖 T005」） | 不能防（纯工具缺陷） | 正确姿势已有先例：`skills/spec-plan/templates/phase-template.md` 的 G-2 示例保留字段名、把披露写进值内。推广判法：任何字段的补充说明写在字段值内、用括号或分号分隔，不改字段名、不新造字段 | 归 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue` 与 `Dependency` 的前导 token 解析（括号说明与声明分开读）；owner 是 P7。**这条最容易修、收益最大** |
| A8 | 循环依赖（甲等乙、乙等甲） | 只能部分防 | 要求状态类结论（`pass`／`incomplete`）不得作为同一对象继续工作的前置；判法：finding 必须给「甲等乙、乙等甲」的两条依赖原文 | 主要归写卡技能（依赖定序）与 `spec.md` 的阶段依赖表；owner 是 P7 与 spec 作者 |

**A2 专段：怎么让「填了一个没有断言的名字」被当场发现。** 最小改法三件，缺一件都发现不了：①模板的 `oracle` 与 `GREEN 判定器` 两个字段各加一个子件「断言位置」，只接受 `测试文件:行` 或「人读协议＋判者角色 id」两种值；②`tools/cli/check-phase-acceptance.mjs` 加具名拒绝码 `oracle-not-backed`（名字在 `tests/`＋`tools/`＋`runtime/` 零命中且未声明人读协议时拒）；③审查侧逐条核「这个 oracle 名有没有被断言」，核不到就是 finding。三件的 owner 分别是模板四写主、P7、wh-review owner。**本文件此前自己也犯了这条**：七个 `ORACLE-REVIEW-*` 名字在仓内零命中，已在相应阶段卡里补「断言位置」栏，本文件不再把 `grep` 计数当它们的门禁。

**A7 专段：怎么让字段内披露对所有字段生效。** 根因在 `runtime/stage/stage-content-contracts.mjs` 的 `fieldValue` 与 `Dependency`：后者用 `\b[PT]\d+\b` 取 token，会把括号里的「T005」也当依赖，于是出现「T005 依赖 T005」。最小改法两件：①`Dependency` 只从值的前导声明段取 token，括号或分号之后的说明段不参与解析；②模板把 G-2 的写法从「纯文档示例」提升为通用规则。判法：给一个依赖字段写「P3（附注：T005 是本文内引用，不是依赖）」，改前解析出两个 token、改后只解析出一个；删掉括号说明后两种解析相同。owner 是 P7。

## 具体错法（原「作者在产物就绪后怎样派审并收回结果？」第 3 步内，2026-12-06 实测）

   **具体错法（2026-12-06 实测，六张 Phase 卡因此 0 次真外源）**：
   拿 `list_subagent_models` 去查「有几家 provider」，看见只有一家就记 `unavailable`。
   那个工具查的是**宿主给我派子代理的路由**，不是本入口的审查 provider；
   审查 provider 由 3rd-review 配置决定，与本单元的子代理路由无关。
   两者混用会得出「只有一家、只能同族」的假结论，而配置里可能十几家都 enabled。
   **判「provider 不可用」只能看本入口返回的 `provider_results[]` 的真实终态**，
   不看自己那一侧的工具能起几个子代理。
