# 外部调研：哪些类型的技能最受益于剪枝／渐进披露

> 目的：给 skill-prune 选候选提供外部依据，不替本仓做决定。
> 方法：2026-12-13 用 exa／tavily／anysearch 检索；优先官方文档、arXiv 与基准站。
> **限制（重要）**：本机 DNS 把外网域名解析到 `198.18.x.x` 私网地址，`web_fetch` 与 `research` 的正文抓取全部被 SSRF 拦截。**以下每条都只读到搜索摘要（title + snippet），没有读到任何一页全文**；凡标「仅摘要」的，引用的是摘要里出现的原句或数字，不是全文结论。二手博客单独降权标注。

## 0. 先给结论

1. **最该剪的是「参考型 + 分支型 + 可脚本化 + 与代码重复」的内容**；最不该剪的是「每次都要走完的流程主干」和「判断／踩坑／失败恢复」。
2. 渐进披露真正省 token 的条件很窄：**本次触发不需要那份参考**。一旦每次都要读，拆分只是把同一批 token 挪到另一次工具调用，还多一层导航。
3. **没有证据支持「技能越短越好」**。有证据的是「无关内容越少越好」；而呈现格式（清单 vs 原则、长 vs 短）本身对成功率影响接近零（见 ③、④）。
4. 技能的效果高度异质：同一技能在部分任务上帮忙、在另一部分上帮倒忙；**平均增益会掩盖回归**，所以候选筛选要用配对实测 + 回归数，而不是篇幅。
5. 在真实软件工程任务里，**多数技能增益为零**（49 个技能中 39 个 ΔP=0），但注入成本 +10.5% token。对本仓这种「技能即流程」的仓库，这条比「删多少字」更值得先问。

---

## ① 哪些类型适合剪（删／移／缩）

| # | 类型 | 处置 | 依据（均为摘要） | 置信 |
| --- | --- | --- | --- | --- |
| S1 | 参考型大块：API 表、字段表、命令手册、样例集、长清单 | 移到 `references/`，正文只留触发条件与指针 | Anthropic 官方把 resources 定为第三层，按需加载；agentskills 建议「domain-specific deep-dives 移入 references」 | 高 |
| S2 | 分支型说明：只有少数任务会用到的那一节 | 按分支拆文件，并在正文写「何时读哪个」 | Anthropic 文档要求「tell the agent exactly when to read」；无条件链接会诱导全读（JREAM 博客，二手） | 高 |
| S3 | 确定性动作：可执行、可复现的检查／生成步骤 | 移 `scripts/`，只让输出进上下文 | 官方 overview：scripts 经 bash 运行，只有输出进上下文，正文不必进 | 高 |
| S4 | 与代码／测试／合同重复的复述（本仓 R 类） | 直接删，留唯一正本指针 | 官方「context window is a public good」＋本仓唯一正本原则；无外部反例 | 中 |
| S5 | 触发词堆砌、过长 description | 压缩 description | 元数据约 100 token／技能，**常驻**；正文只在触发时付费 | 高 |
| S6 | 基座模型已经会的通识 | 整段删或整个技能退役 | skill-creator 的判据：baseline 不带技能也能过，说明技巧已被模型吸收，「技能没坏，只是不再需要」 | 中（二手转述） |
| S7 | 自动生成、低质或与任务不匹配的技能 | 优先退役，不要花力气改写 | SkillsBench：人工 curated 技能 +16.6pp，self-generated 技能「negligible benefit」 | 中 |
| S8 | 已超预算的长正文（官方经验线 500 行 / <5k words） | 先删冗余，再拆 references | Anthropic 文档反复给 500 行线；超线时拆分是官方建议路径 | 高 |

**适合剪的共同结构**：内容可以按「这次任务用不用得上」切开，且切开后不影响执行顺序。参考型、目录型、样例型、脚本型都满足；流程型不满足。

## ② 哪些类型不适合剪（或只能压措辞，不能移内容）

| # | 类型 | 为什么不能移 | 依据 |
| --- | --- | --- | --- |
| N1 | 流程主干：步骤顺序、停止条件、验收、回滚 | 每次触发都要走完；移到 references 后模型可能不读、或读了不照做 | OpenSkillEval：默认只有约 48% 的运行会读技能文件（Claude Opus 4.6 约 20%）；强制后升到约 94%，但仍会跳过或违反规定步骤（仅摘要） |
| N2 | 判断类（本仓 J 类）：取舍、风险、何时停、何时问人 | 机器无法裁决，删掉后没有替代正本 | 与本仓 R/E/J 定义一致；外部无「判断可外置」的证据 |
| N3 | 反例、踩坑、失败恢复 | 删了直接制造回归；技能本来就该带「什么时候会坏」 | Regression Tax：324 次回归转变抵消了 59% 的总增益（仅摘要） |
| N4 | 边界与禁止项（「不要做 X」） | 必须与主步骤同屏；拆开后模型常只读一半 | Anthropic 文档：引用要保持一层深，否则「Claude may only partly read files referenced from other reference files」（二手转述官方警告） |
| N5 | 深层引用链（references 再指 references） | 官方明确要求 references 直接从 SKILL.md 链出，保证读完整文件 | Anthropic best practices：「Keep references one level deep from SKILL.md」 |
| N6 | 强领域程序性知识本体 | 这正是技能增益最大的地方，删内容会打掉主要收益 | SkillsBench：Healthcare +51.9pp（34.2%→86.1%）、Manufacturing +41.9pp；增益集中在「需要专门程序知识的领域」 |
| N7 | 本来就没超预算的短技能 | 再拆只增加导航跳数，不省常驻 token | Presentation Granularity 研究：粒度／抽象层次的影响「small and statistically uncertain」 |

**一句话边界**：剪「查得到的东西」，不剪「必须照着做的东西」和「只有这里才写的东西」。

## ③ 渐进披露在什么条件下真正减少 token

成本结构（官方三层，摘要）：

```
常驻 = Σ 每个技能的 metadata（约 100 token）
触发 = 该技能的 SKILL.md 正文（<5k words 建议）
按需 = 本次真正打开的 references / scripts 输出
```

所以「拆到 references」的净收益是：

```
收益 = 本次未打开的 reference 的 token − 多一次工具调用的开销 − 导航/误读风险
```

成立需要同时满足：

- **C1 分支性**：单次任务只需要其中一部分；若每次都要读全，拆分不省 token，只多一跳。
- **C2 明确读条件**：正文要写「什么时候读哪个文件」；只写「详见 references/」等于邀请模型全读或全不读（JREAM 博客，二手，低置信）。
- **C3 一层深**：references 直接从 SKILL.md 链出；嵌套引用会导致只读一部分（官方警告，摘要）。
- **C4 高频触发**：常驻成本按技能数付，触发成本按次数付；低频技能拆分的绝对收益很小，优先压 description。
- **C5 内容可独立**：拆出去的部分不承载顺序依赖；流程步骤拆出去会破坏执行（见 N1）。
- **C6 模型真的会读**：读不到等于没生效。OpenSkillEval 的 48%／20% 读取率说明「省 token」和「起作用」是同一枚硬币的两面。

**反条件（拆分反而更差）**：一次任务要同时打开 3 个以上 reference。实践者报告的经验线是「大多数调用只加载 0–2 个参考文件；到 20 个文件时一次复杂查询会同时加载 6–8 个，上下文密度反而压垮注意力」（Agent Engineer Master 博客，二手，低置信；与 Chroma 的 context rot 方向一致）。

**关于「格式」的重要反证**：一项控制实验把同一技能改写成高抽象（原则）／低抽象（清单）／加一个示例，结果是——低抽象相对高抽象：GPT-5.5 +0.7pp，DeepSeek V4-Flash **−6.7pp**；加一个示例 +0.7／+1.3pp，置信区间都跨 0。作者结论：**技能「有没有」影响大，「怎么写／写多细」影响小且不稳定**（arXiv 2605.31408，仅摘要）。这直接约束「靠改写和缩短提升质量」的期待。

## ④ 技能评估的常见做法与建议

外部已经收敛出四件套，和本仓 spec 的 A/B/C 设计同源：

1. **配对 A/B（同任务、同环境）**：每个用例跑两次——带技能 vs 不带技能；改版时 baseline 换成上一版。Anthropic skill-creator 的做法是同一轮并行起两个干净上下文子代理，grader 打分，comparator 在不知道来源的情况下盲比（官方文章 + 多个二手转述，仅摘要）。
2. **分段消融**：只删／只移一段，测该段边际贡献。SkillsBench 明确把「SKILL.md 指令 vs 代码模板 vs 脚本 vs 示例」的 factorial ablation 列为未解问题；2026-12 的 *What Makes an Agent Skill Effective?* 已按 procedure／examples／validation／recovery 四段做「整份 vs 缺一段」的六条件设计（仅读到设计，**结果未读到**，不作结论）。
3. **真实任务 + 确定性判分**：SkillsBench 用程序化断言而非 LLM judge，降低评分噪声；真实仓任务比玩具题更能暴露跳过步骤。SWE-Skills-Bench 用 98 技能 × 10 需求 × 2 模式的真实仓库矩阵，结论是平均 +1.2pp、token +10.5%、80% 技能零增益。
4. **盲评与去标识**：裁判不知道 A/B 来源、去掉分支／SHA／备注；裁判与执行者不同 provider 家族；带正负探针。skill-creator 的 blind comparator 是现成范式。
5. **必须看回归，不只看均值**：Regression Tax 在近 6,000 次 office 任务运行里数出 553 次增益转变 vs 324 次回归转变，回归抵消 59% 毛增益；且该实验每个条件只跑一次，作者自己承认随机波动未知。→ 至少 3 次取中位、记录逐任务回归数、预登记淘汰线。
6. **把 token／时延计入成本**：SWE-Skills-Bench 的 +10.5% token overhead 说明「有用」不等于「划算」；skill-creator benchmark 也同时报 pass rate、耗时、token。

对本仓的可操作建议：候选先过「零增益筛查」（with/without 各 3 次，看中位与回归），再谈删多少字；删减本身再用分段消融证明「删掉的那段确实没贡献」。

## ⑤ 来源与限制

| 来源 | 读到什么（摘要级） | 用途 | 置信 |
| --- | --- | --- | --- |
| https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | 「Concise is key. The context window is a public good.」；「Keep references one level deep from SKILL.md」；500 行经验线 | ①③ | 高（官方，仅摘要） |
| https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills | metadata 是第一层渐进披露，正文第二层，附加文件按需 | ③ | 高（官方，仅摘要） |
| https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview | 参考文件读取才进上下文；脚本只让输出进上下文 | ①③ | 高（官方，仅摘要） |
| https://code.claude.com/docs/en/skills | 支持文件让 SKILL.md 保持精简，详细参考按需加载 | ① | 高（官方，仅摘要） |
| https://skillsbench.ai/blogs/introducing-skillsbench · https://arxiv.org/html/2602.12670 | 87 任务／11 域；curated +16.6pp（33.9→50.5）；Healthcare +51.9pp；self-generated 几乎无益；L0–L3 中 L2→L3（可执行示例与参考资源）增益最大；软件工程域被点为反例（具体数值摘要被截断，未读到） | ①②④ | 中高（基准，仅摘要） |
| https://arxiv.org/html/2603.15401（SWE-Skills-Bench） | 49 技能平均 +1.2pp，token +10.5%，39/49 零增益 | ②④ | 中（仅摘要） |
| https://arxiv.org/html/2605.31408（Presentation Granularity） | 可用性有显著增益；抽象层次／示例的粒度效应小且不稳健（+0.7／−6.7／+0.7／+1.3pp，CI 跨 0） | ③④ | 中（仅摘要） |
| https://arxiv.org/html/2607.22520（Regression Tax） | 553 增益 vs 324 回归，回归抵消 59% 毛增益；单次运行、观察性机制 | ②④ | 中（仅摘要） |
| https://arxiv.org/html/2605.23657（OpenSkillEval） | 可用≠会用；默认读取率约 48%（Opus 4.6 约 20%），强制后约 94%，仍会跳过步骤 | ②③ | 中（仅摘要） |
| https://arxiv.org/html/2612.12725（What Makes an Agent Skill Effective?） | 四段（procedure/examples/validation/recovery）× 六条件的消融设计；**结果未读到** | ④ | 低（只读到设计） |
| https://claude.com/resources/articles/improving-skill-creator-test-measure-and-refine-agent-skills | evals：测试用例、with/without 并行、grader、blind comparator、benchmark 报通过率/耗时/token | ④ | 中（官方文章，仅摘要＋二手转述） |
| https://www.trychroma.com/research/context-rot | 输入越长、干扰越多，性能越差，且任务相关 | ③ | 中（仅摘要） |
| https://arxiv.org/abs/2310.06839（LongLLMLingua） | 纯熵压缩会引入噪声，个别数据集上比 zero-shot 更差 | ③（「短≠好」） | 中（仅摘要） |
| 博客：JREAM／Agent Engineer Master／ombharatiya 等 | 「无条件链接诱导全读」「一次加载 0–2 个参考最稳」「技能被跳过是渐进披露的隐藏税」 | ③ | 低（二手观点） |

**未做到／读不到**：
- 所有页面正文（含 Anthropic 官方文档、arXiv HTML）均因 SSRF 拦截未抓取；引用均为搜索摘要，可能与全文有出入。
- 2612.12725 的消融结果、SkillsBench 软件工程域的具体负值、OpenSkillEval 的完整数字未读到。
- 没有做本地复现；本文件不构成「某类技能一定该剪」的实证，只是候选筛选的外部信号。

## ⑥ 给选候选的 5 条判断规则

1. **先看「这次用不用得上」**：内容能按任务分支切开、单次只用一小部分 → 优先剪（移 references 或删）。每次都要全读的 → 不拆，只压措辞。
2. **流程主干与判断不剪**：步骤、顺序、停止条件、验收、回滚、J 类取舍、踩坑与恢复，只能删重复句，不能搬走。搬走等于赌模型会去读——读取率只有约一半。
3. **先删「有唯一正本」和「能写成检查」的，再谈拆分**：与代码／测试／合同重复的复述直接删；能写成 lint/test 的规则转检查。删除省的是每次触发的固定成本，拆分省的是「这次没打开」的或然成本。
4. **按触发频率分配力气**：常驻成本按技能数付（约 100 token/个），触发成本按次数付。高频技能值得做拆分＋评估；低频技能只压 description、删死重，不做多文件重构。
5. **用配对实测选，不用篇幅选**：同一真实任务 with/without（或旧版/新版）各 ≥3 次，报中位、回归数、token；零增益的候选优先整段删或退役，而不是改写。注意均值会骗人——回归能吃掉约六成毛增益。
