# 派发输入记录

本文件是 `skills/phase-maker/SKILL.md` 移出的派发输入记录四条的逐字正本（正文只留指针）；行文与原文一致，不另加判据。

1. **要答哪三问**：六个短名——冷读：对应原文哪句／哪项被降级／删掉哪条验收会红；对抗：谁做被写成读者／有角色没原件／绕过有无负控。本节只写这六个短语，不写整句问句；问句全文、六列列名与样张只在一处：`skills/decision-maker/templates/package-context.md` 的「原件指针与一句意图」节；两处不一致以那节为准。
2. **上下文包谁填、缺了退谁**：派发者在派发前按模板那一节填指针与意图；填不出就按模板该节的失败项办，不得派发；执行者（代码阶段是开发者）或审查者（代码阶段是独立审查者）因缺指针或意图答不出，退回派发者补，不拿会话摘要或转义补。
3. **原件放哪**：调研与自判报告 `quality/evidence/<阶段>/<日期>-<单元>-research.md`、上下文包 `…-context.json`、审查原件 `quality/reviews/<日期>-<单元>-review.md`（phase-maker 的回读另 `-readback.md`、异源另 `-heterologous.md`；task-maker 同源与异源各一份）；设计产物就是卡本身或代码 diff，不另存；run-phase 的测试走既有 capture 与 `quality/tests/`。
4. **完成证据怎么写**：上面这些路径写进该步 claim 的 `inputs`（一条一个纯路径，不加前缀）；角色→路径对照写进同一 claim 的 `observation` 首行；原件头写 `agent:`／`dispatched_at:`。都是人读标注，不改字段、不进 `steps.json`；step claim 的机器只核 `inputs` 非空。**两处例外要说准**：①decision-maker 自己的 `--bind` 会比「卡末声明的设计者／审查者」与原件自填 `designer`／`reviewer` 是否同名——只是字符串比较，同名可以自填两人绕过，独立上下文仍由人读署名与派发记录判；②`--bind` 只在显式运行时生效，本阶段不把它当完成依据，谁跑、何时跑写进交接。
