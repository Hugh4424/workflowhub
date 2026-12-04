# 一次复杂任务为什么开发了却没效果

材料：`delivery-quality-review-20261127`（WorkflowHub 独立审查重构）。
读者：任务 owner，以及后续改造 WorkflowHub 的人。
读法：每节先看结论，再照该节证据表逐条打开原件核对。

这份材料只做一件事：把一个真实复杂任务的失败按环节拆开，每条判断都给出
可回读的绝对路径、行位或命令读数。

它不提出方案，不下决定，不替代后续与其它任务教训合并后的设计。

## 一、结论

这次任务的失败不在判据松、不在审查粗、不在缺口没人收。

这些是症状。根因在更前面：整条流水线里没有任何一步由程序驱动，全部靠读
文档后自觉遵守。于是「按标准做」变成自愿行为，高负载下必然退化。

三条读数足够说明形状。

第一条。四阶段合计四十五步，带可运行命令的只有三步。派发脚本一次提交
新增六百四十四行严格校验，全仓被程序调用零处。

第二条。单元执行者一次开工要读两千二百七十六行文档，其中一张 Phase 卡
平均九百九十三行、一百七十三个列表条目。

第三条。交付当天全绿，任务归档第二天五份测试立刻变红，因为我实测它们
绑死了已被删除的任务材料目录。红的是十项。

三件事指向同一个形状：东西造出来了，但交付之前没有发生过一次真实使用。

| 读数 | 值 | 怎么核 |
| --- | --- | --- |
| 四阶段步数／带命令步数 | 45／3 | 见第七节表 |
| 派发脚本新增行数 | 644 | `git diff --numstat d148b0b2..165b422b` |
| 派发脚本被生产代码调用 | 0 处 | 测试外无调用；测试内有引用 |
| 单元执行最小阅读量 | 2276 行 | 四份技能 `wc -l` 相加再加卡均值 |
| 归档后变红的测试 | 5 份／10 项失败 | 在仓根跑那五份契约测试 |

## 二、事实

### 这次交付做了什么

统计命令：`git diff --numstat d148b0b2..165b422b`，按路径前缀归类。

| 类别 | 新增行 | 文件数 | 是什么 |
| --- | ---: | ---: | --- |
| 技能与阶段正文 | 3136 | 49 | agent 要读的指令 |
| 检查器与运行时 | 3735 | 21 | 事后判的代码 |
| 测试 | 5638 | 49 | 守护上面两项 |
| 任务材料 | 14938 | 22 | 一次性文档 |
| 治理文档 | 169 | 4 | 宪法与清单 |

合计六十五笔提交、一百五十二个文件、净增约两万七千行。

六十五笔里四十七笔改产品，十六笔只改任务材料，两笔其它。

工期两天多一点，首笔与末笔时间如下表。

| 读数 | 值 | 原件 |
| --- | --- | --- |
| 首笔提交时间 | 2026-11-28 18:53:23 +0800 | `git log --format="%ci"` 区间末行 |
| 末笔提交时间 | 2026-11-30 07:39:01 +0800 | 同上首行 |
| 提交笔数 | 65 | `git rev-list --count d148b0b2..165b422b` |

一次性材料一万四千九百三十八行，是产品改动（技能加检查器六千八百七十一行）
的两倍多。两者一起验收、一起收口。

### 需求与验收的最后档位

需求分母六十七条（撤销与作废的两条不计），验收原十八条，其中五条经
owner 决定退役、本任务不判，可判十三条。

| 分母 | 已实现 | 部分 | 未实现 |
| --- | ---: | ---: | ---: |
| 现行需求 67 条 | 5 | 62 | 0 |
| 可判验收 13 条 | 4 | 9 | 0 |

十八条的原始分布是「已实现 3／部分 15／未实现 0」。

按「未实现为零」看不出问题。真正要看的是「部分」占九成左右。

证据：

| 读数 | 绝对路径 | 行位或字段 |
| --- | --- | --- |
| 67 条需求分布 | `任务库/quality/evidence/closeout/closeout-summary-card-v2.md` | 第 30 行 |
| 18 条原始分布 | `任务库/quality/evidence/closeout/final-analysis-v2.md` | 第 47 行 |
| 13 条重判 | `任务库/quality/evidence/closeout/ac-rejudge-2.md` | 第 13、79 行 |
| 5 条退役与原话 | `任务库/quality/evidence/closeout/ac-retirement-2026-11-29.md` | 第 13、19–25、54 行 |
| 退役标记入 spec | `仓库/specs/archive/delivery-quality-review-20261127/spec.md` | 第 1191、1328、1380、1488、1509 行 |

上表两处省略号的全称：

```text
任务库 = /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127
仓库   = /Users/Hugh/Hugh/Project/workflowhub
```

以下全文沿用这两个前缀，凡写 `任务库/` 或 `仓库/` 的都可按上面两行还原成
完整绝对路径。

### 审查与缺口

统计方法：逐个读任务库 `quality/reviews/` 下五十一份 JSON，累加
`findings` 数组长度。其中两份是全稿合并件，与单卡审查重复计数，
去重后才是真实发现数。

| 读数 | 值 | 说明 |
| --- | ---: | --- |
| 原始累加 | 619 | 含两份合并件重复 |
| 去重后 | 477 | 真实发现数 |
| 其中阻塞级 | 57 | 去重后 |
| 其中重大级 | 349 | 去重后 |
| 进了处置表的 | 122 行 | 十二份处置件逐行数 |

发现提出来了，但只有一成五（122 行对 477 条）进了处置表。三个阶段行里的
处置字段全是空数组。

| 读数 | 绝对路径 | 行位或字段 |
| --- | --- | --- |
| 64 行缺口总数 | `任务库/quality/evidence/closeout/gap-handoff.md` | 第 139 行 |
| 5 条等真实场景 | 同上 | 第 168 行 |
| 58 条能改没改 | 同上 | 第 176 行 |
| 处置字段为空 | `任务库/facts.jsonl` | 三行阶段记录的 `finding_dispositions` |
| 审查发现原件 | `任务库/quality/reviews/` | 51 份 JSON，其中 2 份合并件 |
| 处置件 | `任务库/quality/` 下 `*disposition*.md` | 12 份 |

### 机制的真实运行状态

| 机制 | 设计状态 | 实际运行 | 关键读数 |
| --- | --- | --- | --- |
| 派发校验 | 644 行，能拒七类坏输入 | 生产代码调用 0 处 | 测试内有引用 |
| 卡验收门 | 十张卡各 exit 0 | 只判六件齐不齐 | 不执行任何判据 |
| 验收级机器门 | 已实现 599 行 | 真实任务从未运行 | 只在夹具里跑过 |
| 阶段末分析 | 应三阶段各一次 | 三次都是空值 | 分析字段全 null |
| 收口缺口声明 | 有字段 | 提交时是空数组 | 缺口数组为空 |
| 完整测试 | 5638 行 | 归档后十项变红 | 绑死材料目录 |

| 读数 | 绝对路径 | 行位或字段 |
| --- | --- | --- |
| 派发脚本 | `仓库/skills/decision-maker/scripts/dispatch.mjs` | 校验函数自第 23 行起 |
| 派发脚本用法提示 | 同上 | 第 177 行 |
| 派发脚本无生产调用 | `仓库/tools`、`runtime`、`core`、`workflows`、`skills` | 检索均 0 命中 |
| 测试内引用脚本源码 | `仓库/tests/contract/` 九份测试 | 读源码做断言，非调用执行 |
| 卡验收门 | `仓库/tools/cli/check-phase-acceptance.mjs` | 全文无进程执行调用 |
| 验收级机器门行数 | 同上一文件 | `git diff --numstat` 该路径 |
| 阶段行为空 | `任务库/facts.jsonl` | 三行 `spec_analyze`、`handoff` |
| 收口缺口空 | `任务库/quality/evidence/close/2026-11-29-020-close-plan.json` | 缺口数组、七步清单 |
| 收口末件 | `任务库/quality/evidence/close/2026-11-29-041-close-action.json` | 操作与状态字段 |

## 三、调研阶段有什么问题

结论：调研问的是「现在什么样」，没问「改完之后谁在什么时刻被迫用它」。

这个差别决定了后面每个环节的形状。

调研结论只能支撑现状描述，支撑不了使用方式。第四节的意图翻译、第六节的
方案设计都继承了这个缺口。

具体表现是：调研原件齐全、结论也落盘了，但调研问题清单里没有一条是
「这次改完之后，谁在哪一步不得不使用它」。

于是整条链上没有任何一环产出的东西，是为了让人用而做的。

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 调研原件 | `任务库/quality/evidence/research/2026-11-27-001-internal.md` | 全文 |
| 用户意图答复原件 | `任务库/quality/evidence/human-confirmations/2026-11-29-001-intent-confirmation.md` | 第 6–9 行 |
| 该时间差被判只证明形式 | `任务库/quality/evidence/closeout/final-analysis-v2.md` | 第 29 行 |

调研原件时间 11-27 19:57，用户答复 11-29 11:09，答复晚于调研近两天。
这本身不是本节的失败，但说明「调研前确认意图」这件事在本轮没有发生。

## 四、拆包和意图翻译阶段有什么问题

结论：意图翻译了语气，没翻译动作。

意图表本身做得细，四问齐全，能回指原话。但它翻译出来的是态度，
不是可执行动作。

两条典型。一条要求「事后查没有意义，要让不用技能当场做不下去」。另一条
要求「拦住要在派发那一刻，不是事后核」。

两句话都对，也都翻译不出「谁在什么时刻做了什么」。落地时只能落成
「加一个能拒坏输入的脚本」。

脚本确实加了，也确实能拒。但谁运行它，没人回答。这就是第七节要讲的
根本问题。

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 需求原文（当场做不下去） | `仓库/specs/archive/delivery-quality-review-20261127/decision-log.md` | 第 82 行 |
| 需求原文（派发那一刻拦住） | 同上 | 第 86 行 |
| 落地形态 | `仓库/skills/decision-maker/scripts/dispatch.mjs` | 第 23 行起，六处拒绝 |

## 五、逐包收敛和需求设计阶段有什么问题

结论：把「收敛完成」当成了「需求实现」。

十四个包全记收敛完成，对应的六十七条需求九成判部分。这两件事被当成了
同一件事。

具体两处。

第一处，一条需求扇出到二十三个任务、四条验收。它的原文是「前五个任务
审计出的五十七处遗漏要在本任务全部接上」。这一条本身无法验收，因为它
是个筐，不是一件事。

第二处，包数口径自己没统一。决策日志里有十四个编号包加一个额外的包，
正文同时出现三种说法。这说明收敛阶段没做「同一件事只有一个说法」的核对。

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 扇出需求原文 | `仓库/specs/archive/delivery-quality-review-20261127/decision-log.md` | 第 104 行 |
| 扇出落点（追踪表） | `仓库/specs/archive/delivery-quality-review-20261127/spec.md` | 第 820 行起 |
| 十四个编号包 | `仓库/specs/archive/delivery-quality-review-20261127/decision-log.md` | 第 328–1767 行 |
| 额外的包 | 同上 | 第 2039 行 |
| 正文写「十四个包」 | 同上 | 第 1002 行 |

## 六、计划和方案细节设计有什么问题

结论：设计的产出物是「怎么验」，不是「怎么用」。

十张卡平均九百九十三行，最长的两张一千四百行上下。其中一到三成是验收、
证据、判者、恢复条件。一张卡平均一百七十三个列表条目，最多的两百二十三条。

条目里真正的动作只有几行，其余是为将来检查做准备。

结果就是执行者读不完，读完也记不住，只能挑重点做。

卡还写了另一个东西：一百九十九次「记 incomplete」。这不是执行时发现缺口，
是设计时就预留了不完成的出口。

设计阶段的判断标准本该是「这样做能不能达成」。实际用的是
「这样做能不能被判出来」。

全部十张卡的读数：

| 卡 | 行数 | 列表条目 | 记 incomplete 次数 |
| --- | ---: | ---: | ---: |
| P1 | 893 | 182 | 20 |
| P2 | 685 | 102 | 4 |
| P3 | 1253 | 207 | 14 |
| P4 | 850 | 154 | 22 |
| P5 | 785 | 134 | 30 |
| P6 | 1391 | 155 | 38 |
| P7 | 1427 | 206 | 34 |
| P8 | 744 | 223 | 0 |
| P9 | 824 | 199 | 25 |
| P10 | 1075 | 172 | 12 |
| 合计 | 9927 | 1734 | 199 |

十张卡的绝对路径（上表行数即该文件 `wc -l` 读数）：

| 卡 | 绝对路径 |
| --- | --- |
| P1 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P1-intent-and-decision-records.md` |
| P2 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P2-pointer-dispatch.md` |
| P3 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P3-review-materials.md` |
| P4 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P4-review-rounds-and-roles.md` |
| P5 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P5-summary-and-reflection.md` |
| P6 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P6-parallel-goals-and-closeout.md` |
| P7 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P7-gate-semantics.md` |
| P8 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P8-execution-enforce.md` |
| P9 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P9-cost-reflection.md` |
| P10 | `仓库/specs/archive/delivery-quality-review-20261127/phases/P10-contract-closeout.md` |

三个读数的算法：

| 列 | 命令 |
| --- | --- |
| 行数 | `wc -l < 该文件>` |
| 列表条目 | `grep -cE "^\s*[-*] " 该文件` |
| incomplete 次数 | `grep -o "记 incomplete\|记incomplete" 该文件 \| wc -l` |

## 七、实施阶段有什么问题

结论：流程没有被执行，只被描述。

四个阶段合计四十五步，带可运行命令的只有三步。其余四十二步写的是
「应该观察到什么」，不是「运行什么」。

也就是说整个开发过程没有任何程序强制。执行者读了文字，自己判断、
自己做、自己报告做了。

| 阶段 | 步数 | 含 `node` 命令的步 | 绝对路径 |
| --- | ---: | ---: | --- |
| make-decision | 15 | 0 | `仓库/workflows/make-decision/steps.json` |
| build-plan | 12 | 2 | `仓库/workflows/build-plan/steps.json` |
| build-prd | 6 | 0 | `仓库/workflows/build-prd/steps.json` |
| build-code | 12 | 1 | `仓库/workflows/build-code/steps.json` |
| 合计 | 45 | 3 | — |

这解释了为什么六十五笔提交里只有四十七笔改产品，其余在处理材料。
也解释了为什么四百多条审查发现里三成是文档形态问题：审查在数行号、
指针对不对，因为这是它能快速确认的部分。

实施阶段还有一处硬伤：交付的东西不可复用。

五份新增测试直接写死了本任务的材料目录。任务一归档、目录一删，
这五份测试立刻红。

我实际跑过：五份文件全红，十项失败，三十一项通过。

交付当天是绿的，第二天自己红了。

| 读数 | 绝对路径 | 绑死位置 |
| --- | --- | --- |
| 测试 1 | `仓库/tests/contract/p8-phase-dispatch.test.mjs` | 第 16 行 |
| 测试 2 | `仓库/tests/contract/p8-consumer-enforcement.test.mjs` | 第 16 行 |
| 测试 3 | `仓库/tests/contract/p8-invalidation-consumer.test.mjs` | 第 17 行 |
| 测试 4 | `仓库/tests/contract/pointer-dispatch.test.mjs` | 第 21、257 行 |
| 测试 5 | `仓库/tests/contract/phase-acceptance-readback.test.mjs` | 第 15、357、407 行 |
| 实测读数 | 同上五份合跑 | `5 failed (5)`／`10 failed 31 passed (41)` |
| 原目录已不存在 | `仓库/specs/delivery-quality-review-20261127` | `ls` 返回 No such file |
| 材料现址 | `仓库/specs/archive/delivery-quality-review-20261127` | 目录存在 |

## 八、审查为什么没发现问题

结论：审查看的是材料，不是运行时。

它能看到「卡上有没有写这条验收」，看不到「这条验收有没有被执行」。

四百七十七条去重后发现的实际分布印证这一点。

| 发现类型 | 条数 | 占比 |
| --- | ---: | ---: |
| 文档形态（指针、编号、措辞、字段） | 156 | 32.7% |
| 文档前后矛盾 | 51 | 10.7% |
| 机制可被绕过 | 44 | 9.2% |
| 材料或证据缺失 | 17 | 3.6% |
| 实现缺失或未接线 | 16 | 3.4% |
| 设计自相矛盾 | 12 | 2.5% |
| 需求没有落点 | 4 | 0.8% |
| 其它 | 177 | 37.1% |

「机制可被绕过」这一类最有价值，四十四条。它们的形状都是
「证据绿了，行为没变」。但这类发现提出来之后，处置率也不到一成五。

两条典型原文：

> 验收可判吗：四支技能的读者找到同一条命令，且独立测试者跑通该命令，
> 仍可能有技能在实际派发时绕过核验，直接把摘要交给执行者。
>
> 验收可判吗？执行者可以先做调研，再补翻译和确认回执。离开步骤时材料齐备，
> 仍无法证明确认发生在调研前。

审查还有一处结构性问题：同源审查是同一个模型换上下文。

下一个任务的实测是：十九个阶段都有同源审查，逐卡异源只有两个真做了。
而且至少五份同源首审交的是「零实质发现」。

同一个模型换个上下文，抓不出同一个模型的盲区。

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 477 条分类 | `任务库/quality/reviews/` 三十份含发现件 | 按 `issue` 字段归类 |
| 619 → 477 | 同上五十一份 JSON | 排除 2 份合并件 |
| 处置率 | `任务库/quality/` 下 12 份处置件 | 合计 122 行 |
| 19 阶段审查实测 | `下一任务库/quality/evidence/build-plan/phase-review-audit/2026-11-30-001-nineteen-phase-factual-audit.md` | 第 8、61、62 行 |
| 零发现首审（P4） | `下一任务库/quality/reviews/2026-11-30-027-p4-samesource-review.md` | 结论段 |
| 零发现首审（P9） | `下一任务库/quality/reviews/2026-11-30-044-p9-independent-design-review.md` | 结论段 |
| 零发现首审（P11） | `下一任务库/quality/reviews/2026-11-30-048-p11-independent-qa-review.md` | 结论段 |
| 零发现首审（P13） | `下一任务库/quality/reviews/2026-11-30-052-p13-card-reviewer-independent-review-original.md` | 结论段 |
| 零发现首审（P7） | `下一任务库/quality/reviews/P7/2026-11-30-001-p7-independent-cold-adversarial-review.md` | 结论段 |

上表 `下一任务库` 的全称：

```text
/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130
```

## 九、收口为什么教训没回流

结论：上一轮留下的六十四条缺口，下一轮引用零次。

这不是「还没来得及看」，是没有消费点。六十四行缺口里五十八条是
「能改没改」，本该在下一轮开工前处理。

收口文档写得很细，每行都有 owner 和恢复条件。但没有任何一步要求下一轮
开工前读它。

收口规范自己写着一句话：不把质量缺失单独当停止交付的理由。这句话本身
合理，但它和「教训要回流」是冲突的。一边说质量缺失不挡交付，一边指望
教训在下一轮生效，两件事接不上。

还有一处不对称。计划阶段有「缺口清单非空时不许收口」，执行阶段没有
等价条款。于是同一件事在计划链上被拦住、在交付链上被放行。

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 64 行缺口 | `任务库/quality/evidence/closeout/gap-handoff.md` | 第 139 行 |
| 5 条等场景 | 同上 | 第 168 行 |
| 58 条能改没改 | 同上 | 第 176 行 |
| 下一轮零引用 | `下一任务库/specs/delivery-quality-routing-cost-20261130/` | 检索缺口文件名，决策日志命中 0 |
| 收口放行句 | `仓库/skills/stage-close/SKILL.md` | 第 24 行 |
| 计划阶段对称条款 | `仓库/workflows/build-plan/SKILL.md` | 第 179 行 |
| 执行阶段等价条款 | `仓库/workflows/build-code/SKILL.md` 与上一文件 | 检索均无命中 |

## 十、治理层为什么没兜住

结论：三道门看上去都在，实际都只判形状。

第一道判步骤有没有留痕。第二道判卡上六件齐不齐。第三道判收口字段填没填。
没有一道判「这条需求做到了没有」。

更关键的是一处覆盖漏洞。仓库的检查命令只跑一个契约测试文件，而契约测试
共二百七十一个。所以那五份归档后变红的测试，检查命令根本不会发现。
我自己跑了一遍完整测试才发现。

这说明「交付是否健康」当前没有任何自动判据。

治理层还漏了一件事：交付物和任务材料混在一起。这次任务材料一万四千九百
三十八行，技能正文三千一百三十六行。材料是给这一次用的，技能是给以后
每一次用的。两者一起交付、一起验收、一起收口。结果一次性材料占了大头，
却被当成产品交付的一部分来审。

收口链条本身是完整的，七步全执行了。问题不在执行，在判据。

| 读数 | 绝对路径 | 行位或值 |
| --- | --- | --- |
| 检查命令 | `仓库/package.json` | 第 7 行 `check` 脚本 |
| 该命令跑的契约测试 | `仓库/tests/contract/four-skill-wiring.test.mjs` | 脚本末段唯一点名 |
| 契约测试总数 | `仓库/tests/contract/*.test.mjs` | 271 份 |
| 检查命令实测 | 在 `仓库` 跑 `node tools/cli/run-checks.mjs` | 输出 ALL CHECKS PASSED |
| 收口七步 | `任务库/quality/evidence/close/2026-11-29-020-close-plan.json` | 步骤清单七项 |
| 收口末件 | `任务库/quality/evidence/close/2026-11-29-041-close-action.json` | 清理完成 |
| 收口原件数 | `任务库/quality/evidence/close/` | 41 份 |

## 十一、workflowhub 应该怎么改

这一节只写本轮证据指向的方向，不写方案。方案要等其它任务的教训合并后
再定。

三个方向，按证据强度排序。

### 方向一：让流程可执行，不只是可阅读

证据强度最高。四十五步只有三步带命令；派发脚本六百四十四行，生产代码零调用。

这两条读数说明当前流程是说明书，不是流水线。如果每一步都能被程序驱动，
那么「按标准做」就不再依赖自觉。

判断方向是否成立只需看一件事：能不能让「不做这一步就进不了下一步」
变成程序事实，而不是文档要求。

### 方向二：设计的产出物改成使用说明

证据强度中等偏高。十张卡平均九百九十三行、一百七十三个列表条目，
一到三成是验收准备。

这说明设计阶段在为检查做准备。如果产出物改成「谁在什么时刻拿它做什么」，
验收自然变薄。因为能说清使用方式的东西，本来就好验。

判断方向是否成立只需看一件事：能不能让设计阶段的输出，主要篇幅用来
回答「怎么用」，而不是「怎么验」。

### 方向三：交付前必须有一次真实使用

证据强度最高，也最容易被忽略。

五份测试绑死一次性材料目录，归档即红，没有任何机制发现。近千行的卡，
没有执行者读完的读数。

这说明「造出来」和「能用」之间没有连接点。

判断方向是否成立只需看一件事：能不能让「真实用过一次」成为交付的必经
环节，而不是可选的验收项。

### 需要一并考虑的

上面三个方向都会改变现在的形状，有三处冲突要提前摆出来。

第一处。方向一要求步骤可执行，现在四十五步几乎全是文字。这是重写，
不是修补。

第二处。方向二要求卡变薄，现在卡承载了大量验收细节。细节移走之后放在哪，
需要新答案。

第三处。方向三要求真实使用，现在大量交付是流程内部机制。内部机制没有
外部使用者，它的「真实使用」要重新定义。

这三处不是反对理由，是设计新方案时必须回答的问题。

本节读数出处见第二节、第六节、第七节、第十节，不重复列。

## 十二、改完怎么验证

结论：看新方案能不能让这次的失败不再发生，不看新方案有没有写全。

可以用这次的六条真实失败做检验。六条都是「行为变没变」，不是「文档写没写」。

| 这次的失败 | 改成什么样才算解决 | 怎么观测 |
| --- | --- | --- |
| 派发脚本零调用 | 不用它就走不到下一步 | 摘掉脚本调用，流程应停在原步 |
| 卡近千行读不完 | 执行者能读完并照着做对 | 让没参与的人只读卡执行一次 |
| 测试绑死一次性材料 | 材料归档后测试仍绿 | 归档后跑同一批测试 |
| 检查命令不跑全量 | 交付健康有自动判据 | 造一份红的交付，看能否自动发现 |
| 缺口下一轮零引用 | 下一轮开工前被迫处理 | 下一轮开工时的第一件读取物 |
| 九成需求判部分 | 需求能说清「谁何时用它」 | 逐条需求能否答出这三个字 |

如果新方案改完，这六条仍然只能靠事后检查确认，那么方向就还没对。

还有一条检验方式，和上面六条不同。

新方案自己也要能被这条检查：新方案的设计产物，是「怎么用」还是「怎么验」。
如果还是「怎么验」占大头，那么它复制了这次的病。

六条对应的原始读数见第二节至第十节，逐条已给路径。

## 附录 A 编号对照

正文用中文描述，这里给出与本轮材料内部编号的对应。

| 正文位置 | 内部编号 | 出处 |
| --- | --- | --- |
| 四节两条需求 | R-046、R-050 | 决策日志第 82、86 行 |
| 五节扇出需求 | R-068 | 决策日志第 104 行 |
| 六节十张卡 | P1–P10 | 归档 `phases/` |
| 九节缺口分类 | G28、S3、M8、PF3、F21、O1 | 缺口交接件第 139 行 |
| 十一节方向一 | `dispatch.mjs`、四阶段 `steps.json` | 技能脚本与步骤表 |
| 十二节六条检验 | R-046、R-049、R-050、R-045、R-010、R-028 | 决策日志需求行 |

需求原文行位（`仓库/specs/archive/delivery-quality-review-20261127/decision-log.md`）：

| 编号 | 行号 | 原文首句 |
| --- | ---: | --- |
| R-010 | 46 | 审查没基于原始目标；八处审不出建设性意见 |
| R-028 | 64 | 四个阶段审查主要看：整个阶段结束后是否满足阶段目标 |
| R-045 | 81 | 八处只调用 wh-review 并声明当前是什么阶段或单元 |
| R-046 | 82 | 让「不用单元技能」在做的当下就做不下去 |
| R-049 | 85 | 派发不许只给摘要 |
| R-050 | 86 | 这条不是事后校验：它要在派发那一刻就拦住 |
| R-068 | 104 | 前五个任务审计出五十七处机制没真跑 |

## 附录 B 可回读的原件

所有路径为完整绝对路径。表中两处省略号按下面全称还原。

```text
/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127
/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130
/Users/Hugh/Hugh/Project/workflowhub
```

### 任务库（证据与事实）

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 需求 67 条分布 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/closeout-summary-card-v2.md` | 第 30 行 |
| 18 条 AC 原始分布 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/final-analysis-v2.md` | 第 47 行 |
| 13 条重判 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/ac-rejudge-2.md` | 第 13、79 行 |
| 5 条退役与理由 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/ac-retirement-2026-11-29.md` | 第 13、19–25、54 行 |
| 64 行缺口 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/closeout/gap-handoff.md` | 第 139、168、176 行 |
| 阶段行为空 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/facts.jsonl` | 三行 |
| 收口缺口空 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/close/2026-11-29-020-close-plan.json` | 字段 |
| 收口末件 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/close/2026-11-29-041-close-action.json` | 字段 |
| 477 条审查发现 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/reviews/` | 51 份 JSON |
| 调研原件 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/research/2026-11-27-001-internal.md` | 全文 |
| 意图答复原件 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127/quality/evidence/human-confirmations/2026-11-29-001-intent-confirmation.md` | 第 6–9 行 |

### 仓库（交付物与判据）

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| spec 与退休标记 | `/Users/Hugh/Hugh/Project/workflowhub/specs/archive/delivery-quality-review-20261127/spec.md` | 第 1135 行起；退休第 1191、1328、1380、1488、1509 行 |
| 决策日志 | `/Users/Hugh/Hugh/Project/workflowhub/specs/archive/delivery-quality-review-20261127/decision-log.md` | 第 46、64、81、82、85、86、104 行 |
| 十张 Phase 卡 | `/Users/Hugh/Hugh/Project/workflowhub/specs/archive/delivery-quality-review-20261127/phases/` | 十个文件，读数见第六节 |
| 四阶段步骤表 | `/Users/Hugh/Hugh/Project/workflowhub/workflows/make-decision/steps.json` 等四份 | 步数见第七节 |
| 派发脚本 | `/Users/Hugh/Hugh/Project/workflowhub/skills/decision-maker/scripts/dispatch.mjs` | 第 23 行起；用法第 177 行 |
| 卡验收门 | `/Users/Hugh/Hugh/Project/workflowhub/tools/cli/check-phase-acceptance.mjs` | 全文 |
| 收口规范 | `/Users/Hugh/Hugh/Project/workflowhub/skills/stage-close/SKILL.md` | 第 24 行 |
| 计划缺口条款 | `/Users/Hugh/Hugh/Project/workflowhub/workflows/build-plan/SKILL.md` | 第 179 行 |
| 检查命令 | `/Users/Hugh/Hugh/Project/workflowhub/package.json` | 第 7 行 |
| 五份红测试 | `/Users/Hugh/Hugh/Project/workflowhub/tests/contract/` 下五份 | 行位见第七节 |
| 阅读量四份技能 | `/Users/Hugh/Hugh/Project/workflowhub/workflows/build-code/SKILL.md`、`skills/run-phase/SKILL.md`、`skills/unit-kernel/SKILL.md`、`skills/wh-review/SKILL.md` | 438＋178＋369＋293 |

### 下一任务的实测

| 读数 | 绝对路径 | 行位 |
| --- | --- | --- |
| 19 阶段审查实测 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-review-audit/2026-11-30-001-nineteen-phase-factual-audit.md` | 第 8、61、62 行 |
| 零发现首审 P4 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-027-p4-samesource-review.md` | 结论段 |
| 零发现首审 P7 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/P7/2026-11-30-001-p7-independent-cold-adversarial-review.md` | 结论段 |
| 零发现首审 P9 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-044-p9-independent-design-review.md` | 结论段 |
| 零发现首审 P11 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-048-p11-independent-qa-review.md` | 结论段 |
| 零发现首审 P13 | `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/reviews/2026-11-30-052-p13-card-reviewer-independent-review-original.md` | 结论段 |

## 附录 C 可复跑的命令

下面每条都能直接粘贴执行，读数与本材料一致。

统计交付构成：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
git diff --numstat d148b0b2..165b422b | awk '
$3 ~ /^skills\/|^workflows\// {sk+=$1; skf++}
$3 ~ /^tools\/cli\/|^runtime\/|^core\// {ck+=$1; ckf++}
$3 ~ /^tests\// {ts+=$1; tsf++}
$3 ~ /^specs\// {sp+=$1; spf++}
END {printf "技能 %d 行/%d 文件\n检查器 %d 行/%d 文件\n测试 %d 行/%d 文件\n材料 %d 行/%d 文件\n",
           sk,skf,ck,ckf,ts,tsf,sp,spf}'
```

统计四阶段步数与命令数：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
for s in make-decision build-plan build-prd build-code; do
  python3 -c "
import json
d=json.load(open('workflows/$s/steps.json'))
n=len(d['steps'])
c=sum(1 for x in d['steps'] if 'node ' in (x.get('observable_result') or ''))
print('$s', n, '步,', c, '步含命令')"
done
```

验证派发脚本在生产代码里零调用（测试目录除外）：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
grep -rn "dispatch\.mjs" --include=*.mjs tools runtime core workflows skills \
  | grep -v "decision-maker/scripts/dispatch.mjs:"
```

预期输出为空。再加 `tests` 一起检索会命中九份契约测试，
它们是读脚本源码做断言，不是调用它执行派发。

统计十张卡读数：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
D=specs/archive/delivery-quality-review-20261127/phases
for f in $D/P*.md; do
  n=$(grep -o "记 incomplete\|记incomplete" $f | wc -l)
  echo "$(wc -l < $f) 行 $(grep -cE '^\s*[-*] ' $f) 条目 $n 次 $(basename $f)"
done
```

复现五份测试变红：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
npx --no-install vitest run \
  tests/contract/p8-phase-dispatch.test.mjs \
  tests/contract/p8-consumer-enforcement.test.mjs \
  tests/contract/p8-invalidation-consumer.test.mjs \
  tests/contract/pointer-dispatch.test.mjs \
  tests/contract/phase-acceptance-readback.test.mjs
```

统计审查发现：

```sh
cd /Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-review-20261127
python3 - <<'EOF'
import json,glob
tot=uniq=0
for f in glob.glob('quality/reviews/*.json'):
    d=json.load(open(f))
    n=len(d.get('findings') or [])
    tot+=n
    if 'merged-review' not in f: uniq+=n
print('原始',tot,'去重',uniq)
EOF
```

验证检查命令覆盖范围：

```sh
cd /Users/Hugh/Hugh/Project/workflowhub
python3 -c "import json;print(json.load(open('package.json'))['scripts']['check'])"
ls tests/contract/*.test.mjs | wc -l
```
