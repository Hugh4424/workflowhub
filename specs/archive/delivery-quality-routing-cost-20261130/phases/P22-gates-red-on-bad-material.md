<a id="phase-P22"></a>

# Phase P22 — 一组坏材料喂进去，门或审查必须变红并说清缺什么

本文件写给本 Phase 的实施者、独立审查者与下游（P23、P24 的作者与 build-code 执行者）。
读完要能说清：哪九份坏材料、每份该在哪一处变红、红了以后报出的是「缺哪一件／哪一句／停在哪一步」。
本卡的判定器只有一个：**一组坏材料逐份喂进去，每一份都红，且红的理由指到具体那一件。**
本卡把新增验收写成 AC-ROUTE-028，并给出要贴进 `spec.md#Appendix A` 的原文；附录追加 owner=lead，本卡不改 `spec.md`。
本卡是设计卡：探针读数与当前红绿都有真实取法与 commit，真跑发生在执行期，没发生的面按 `incomplete` 记。

## 为什么现在做，依据是什么？

门与读器现在会「绿着放行坏材料」。逐条实读（`575c9f61`）：

- `runtime/stage/stage-content-contracts.mjs:764` 的 `phaseTaskProseGaps` 实现是
  `phaseTaskCards(body).filter(card => card.taskId && !card.prose)`：`taskId` 为空即整张卡跳过。
  把 P7 卡 7 张任务卡的正文删空，`cardCount` 仍 7、`taskId` 全变 `null`、`gaps` 仍 `[]`（N-023 的原件）。
- `tools/cli/check-phase-acceptance.mjs:660` 在证据全缺时仍印「通过」，`:552` 只在 `0 rows` 时退 2；
  2026-12-03 本卡实测 `node tools/cli/check-phase-acceptance.mjs --phase=<P7 卡>`：四行全印「通过」、
  `4 rows; 0 failed`、exit 0（原件 `quality/evidence/build-code/P7/spec-maker-3/07-delivery/probe-reader-wording.txt`）；
  它的 `STRING_GATE_PATTERNS`（`:30-33`）已经拒绝 `grep -c` 一类字符串门（这是 N-026 的一半已实现）。
- `tests/contract/phase-acceptance-readback.test.mjs` 在 `575c9f61` 上 **8 红**（`pnpm exec vitest run` 实跑），
  红在「六件齐却判过」与「判者只有确认词」两类——正是 N-026／N-038 的现场。
- `ACCEPTANCE_STATUS_RANK` 与 worst 合成已存在于 `stage-content-contracts.mjs:999-1018`，
  但 `worst` 在三份标准里 0 次、`判据时点` 全仓 11 处且不在 `spec-plan` 与模板——N-024／N-027 的缺口在标准不在代码。
- 审查请求：`skills/wh-review/scripts/review-materials.mjs:325` 的 `validateBuildPlanRequest` 已有拒绝骨架；
  `runtime/review/stage-materials.json` 的 `card`／`section` 两个代码审查面**没有** `principle_source`
  （八支单元都有），所以代码审查路径拿不到原则切片（N-049 的原件：37 条 finding 带锚 0 条）。
- 五件同包原件：`tools/cli/check-stage-steps.mjs:1075` 已定义 `FIVE_MATERIAL_CLASSES`（方案卡／质询／冷读／对抗／真实答复），
  但只有部分类有具名 gap（`缺真实问答指针`、`讨论原件缺质询`、`缺冷读原件`…），其余没有门（N-046）。

- **结果**：九份坏材料逐份喂进去，九份全红，每份都说出缺哪一件、哪一句或停在哪一步；
  读器不再能把形状说成功能；审查回件缺「走到哪一步、停在哪一句」即不完整。
- **非目标**：不新增第二个检查器（B-2）；不改五件的定义；不改 `ACCEPTANCE_STATUS_RANK` 的档位语义；
  不改 `spec.md`、不改 `specs/Principles/`、不改另外 20 张卡。
- **与其它 Phase 的区别**：P21 判「照技能写得出卡」，本卡判「坏材料会不会被放行」，P23 判排期，P24 判游标。
- **依据**：`decision-log.md` 包 14 的 D-1…D-13（D-11…D-13 见 `:2013-2022`）；意图原件 `2026-12-03-141`、`2026-12-03-210`、`2026-12-03-260`、`2026-12-03-270`。

### 为什么这是一张卡？

S1 成立：14 条需求都只在同一个动作里露出来——**把一组坏材料喂进门或审查，看它红不红**。
S2 也成立：读器的措辞（N-026）与门（N-023）是同一份材料上的两个观察面；
拆开就要两个判者判同一批材料。S4：单拆任一条，九份材料的清单一次都不变。
所以一张卡、七张任务卡；不按「门／读器／审查」三个文件拆（那正是按文件拆）。

## 本 Phase 服务哪些需求与意图？

需求原句逐字取意图原件小节标题行；完整原句在本轮需求索引原件第二节。

| 需求编号 | 需求原句 | 来源 | 意图翻译 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| N-022 | 保存文档时机器要能拦住空壳 | `decision-log.md#工作包-14机器门与读器能抓住没做` | 所有写入口都有门，不是有一个门 | `写卡人`｜保存那一刻｜任一写入口｜空壳过不去｜不判入口之外的路径 | T001 |
| N-023 | 只有标题没有正文的卡必须判不通过 | 同上 | 空得越多越红，不是再加一个检测器 | `坏材料作者`｜喂一张空壳卡｜`runtime/stage/stage-content-contracts.mjs`｜返回 7 条而不是 `[]`｜不判内容好不好 | T001 |
| N-024 | 同一验收多行判读给出同一结果 | 同上 | 换谁算都同一档位；换人不解决规则没写清 | `两个独立判者`｜同一份多行材料｜`skills/spec-plan/SKILL.md`｜两次算出同一档位｜不判规则本身对不对 | T003 |
| N-026 | 读器说形状合规，不能被读成功能通过 | 同上 | 结论强度与判据强度一致；exit 0 不能当功能通过 | `引用读器输出的人`｜看到 exit 0｜`tools/cli/check-phase-acceptance.mjs`｜措辞与退出码同时表达「形状合规、非功能通过」｜不改词就算解决 | T002/T004 |
| N-027 | 每条验收写清何时判，且不成环 | 同上 | 环在写出时被发现，不是执行到那里卡住 | `写 AC 的人`｜并排看谁等谁那一刻｜`skills/spec-plan/SKILL.md`｜并排能看出环｜不靠加字段 | T003/T004 |
| N-038 | Phase 设计质量要有可判判据（含 N-039） | 同上 | 能开工才算好；审查者按卡真走一步 | `没写过这张卡的人`｜只拿卡与真实输入｜`specs/<task-id>/phases/P<n>-*.md`｜走出第一步并交出产物｜不判字段齐不齐 | T002/T003/T004/T007 |
| N-041 | 审查入口拿到的材料必须与预期一致 | 同上 | 材料范围可核；缺件拒绝派发 | `审查者`｜收到审查请求那一刻｜`skills/wh-review/scripts/review-materials.mjs`｜范围清单与基线 commit 都在｜不让审查者自己补件 | T005 |
| N-046 | 五件门不许有缺口 | 同上 | 五件都有门；强调不构成门 | `交件的人`｜交三件时｜`tools/cli/check-stage-steps.mjs`｜缺任一件被报出缺哪件｜不新造缺件词表 | T006 |
| N-048 | 「写清步骤」不等于「真做一次」 | 同上 | 两类证据各有类型与落点 | `读证据的人`｜打开证据目录｜`quality/evidence/<阶段>/<P>/acceptance/<AC-id>/`｜一眼分出「说明」与「真跑痕迹」｜不改注释说明 | T007 |
| N-049 | 审查要拿得到原则切片 | 同上 | 材料给到了才算；提醒不算 | `代码审查者`｜收到请求那一刻｜`runtime/review/stage-materials.json`｜请求里带原则切片、回件 finding 有锚｜不新造字段 | T005 |
| N-051 | 回放必须钉在最终字节上 | `decision-log.md:286`；D-11（`:2013`）；原件 `2026-12-03-270` | 回放对象＝交付对象；跑过但跑旧版等于没跑 | `复核人`｜比对回放与交付 sha｜回放记录｜两处 sha 同一值或写出差异与理由｜不只要求跑一遍 | T003/T004 |
| N-052 | 下游由谁扮演必须写明 | 同上 | 角色范围可判；独立性不写清谁都能说自己独立 | `判下游的人`｜读 AC 的下游那一行｜`skills/spec-plan/templates/phase-template.md`｜角色类型在允许范围内｜不要求下游必须独立 | T003/T004 |
| N-054 | 证据只留一种写法 | 同上 | 只有一种，读器与人按同一路径找 | `找证据的人`｜按 AC 找证据｜`quality/evidence/<阶段>/<P>/acceptance/<AC-id>/<类型>/`｜一种形状找得到｜不让读器同时支持两种 | T007 |
| A-6 | 回放钉 sha（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 A-6 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| B-3 | 审查按写集不算整树（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 B-3 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| B-4 | 原则切片（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 B-4 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| C-3 | 两种证据混用（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 C-3 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| G-02 | 证据两种形状（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 G-02 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| G-07 | useOriented 误判（**2026-12-04 指派**：全量审计发现这 17 条从未指派；指派依据是「这条改哪个文件／哪套标准」） | `2026-12-04-300-intents-abc-g-forty.md` 的 G-07 段 | 见该段四件的「预期方案」 | 见该段四件的「理解错的样子」 | 本卡任务，见上表 |
| G-08 | 读器输出不能读成功能通过（**2026-12-04 补录**：功能一直覆盖，编号没落卡；见 `2026-12-04-490-abcg-14-coverage.md`） | `2026-12-04-300-intents-abc-g-forty.md` G-08 段 | 见该段四件 | 见该段「理解错的样子」 | T003 的 GREEN 判定器 |
| G-09 | finding 锚由谁补、在哪步补（**2026-12-04 补录**：功能一直覆盖，编号没落卡；见 `2026-12-04-490-abcg-14-coverage.md`） | `2026-12-04-300-intents-abc-g-forty.md` G-09 段 | 见该段四件 | 见该段「理解错的样子」 | T005 的 GREEN 判定器 |

**N-051／N-052／N-054 的归包已由日志作出**：`decision-log.md:286` 的包 14 行现写 14 条并把这三条列名，
`:33` 记「包 14 覆盖 11→14 条」，逐条理由在 `:2013-2022`（D-11／D-12／D-13）。本卡只消费这个判定。
**被更正的一处**：本卡初稿曾按「日志未记、补记 owner=lead」写，那是读了旧字节；现按当前日志改正。
不承接：N-025（归包 12）；**N-043（改卡不追签）与 N-044（对账过期）也不在本卡承接范围**——本卡正文只在「四个动作」与「审查处置」两处**引用**它们作为动作依据（`:490`／`:524`／`:539`），它们的实现落点分别在 P21（`wh-review` 的不追签口径）与 P21（对账过期的共享字面唯一家），卡内承接表因此只有 14 行，不含这两条。
**N-022 的写入口全集已定（第五轮 finding 6）**：实测 `tools/cli/stage-runtime.mjs:2735` 的
`"run:draft": "artifact"` 说明**材料写入只有一个公共路由**——`run --action=draft`（内部操作 `artifact`）；
其余 `run:execute`／`review:record`／`verify:execute`／`authorize:*` 都不是材料正文写入口。
**所以 N-022 的分母是 1 个入口，不是「未定」**，该面不再记 `incomplete`。
**唯一的例外**：`facts.jsonl` 的 stage row 写入走 `runtime/task/task-store.mjs`（任务事实，不是材料正文），
**不属 N-022 的「保存文档」范围**，单列不计入分母。
**负例**：把一张空壳卡从 `run --action=draft` 发布 → 必须被拒；若某次实测发现还有第二个材料写入口，**停该步回 lead 扩写集**，不许只改一个入口就宣称「所有入口都有门」。

## 设计必须逐条有源（唯一判据）

1. **每条设计必须有源**：七张任务卡每处改动都指到上表某条 N 号；指不到的记 `无源增量`。
2. **删除测试**：「把它删掉，哪条原始需求会受损？」答不出就删。
3. **派发前先做内部调研**：已有什么、缺什么、为什么不能复用。
   已有 `phaseTaskProseGaps`（`:764`）、`ACCEPTANCE_STATUS_RANK`（`:999`）、`FIVE_MATERIAL_CLASSES`（`check-stage-steps:1075`）、
   `validateBuildPlanRequest`（`review-materials.mjs:325`）、`principle_source` 通道（`review-materials.mjs:34/:1186`）。
   不能复用：新写一个总检查器（五面形状不同，且违反 F5／F11），或把 N-024 写成代码（缺口在标准）。
4. **明令禁止的形态**：为让检查器读到而新增 schema；同义第二套判据；把「形状合规」印成「通过」。
5. **本卡无源增量自查**：

| 本 Phase 产出物 | 对应需求或行位 | 删除测试答案 | 结论 |
| --- | --- | --- | --- |
| `phaseTaskProseGaps` 收无名卡 | N-023、N-022 | 删后删空正文仍返回 `[]` | 保留 |
| 读器措辞与汇总行免责 | N-026 | 删后 exit 0 仍被当功能通过 | 保留 |
| 合成规则与判据时点两处正文 | N-024、N-027 | 删后两人算出不同档位且都算对 | 保留 |
| 验收节三句（真走一步／回放 sha／下游角色） | N-038、N-051、N-052 | 删后字段齐但开不了工的卡仍通过 | 保留 |
| 审查请求两个必填与缺件拒绝 | N-041 | 删后审查者按整棵树算 diff | 保留 |
| 代码审查面加 `principle_source` | N-049 | 删后 finding 无锚照样收 | 保留 |
| 五件逐件具名 gap | N-046 | 删后交三件也叫完成 | 保留 |
| 证据形状一种与类型分目录 | N-048、N-054 | 删后两种写法并存，读的人两种都找或都不找 | 保留 |
| 第二个总检查器／新 schema | 无源 | 删掉不损任何一条原需 | 不建 |

F5 不加新门（只在既有门上加缺失件）；F8 就地改；F10 不造生成器；F11 不建控制面。

## 这一 Phase 交出什么？

一句话：把九份坏材料逐份喂进去，九份全红，每份都报出缺哪一件、哪一句或停在哪一步；
读器不再能把形状说成功能，审查请求缺范围或原则字节就派不出去。

- **本 Phase 结果**：门、读器与审查请求三处对坏材料的反应改成「必红并具名」。
  对应原问题：`decision-log.md` 包 14 的「坏材料组」。
- **非目标**：不改五件是哪五件；不改档位语义；不做陌生人回放的质量判（那是 P21 的判定器）；
  不改 `spec.md`（AC 原文见末节，owner=lead）。
- **与相邻 Phase 的边界**：P21 交回四个动作正文与每步产物路径；本卡把它们编码成必红；
  **P23 与本卡不是「写集不相交」**：`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`、
  `skills/run-phase/SKILL.md` 三处由本卡先写（一段一个写主），P23 后接当前字节；索引里 P23 依赖 P22。
- **改动前**（`575c9f61` 实读）：`phaseTaskProseGaps` 对无 `taskId` 的 7 张卡返回 `gaps=[]`；
  `check-phase-acceptance.mjs` 在证据全缺时印「通过」且 exit 0；
  `phase-acceptance-readback.test.mjs` 8 红、`review-materials-contract.test.mjs` 57 绿、`check-stage-steps.test.mjs` 237 绿。
- **改动后**：删空正文返回 7 条缺；读器印「形状合规」并在汇总行写「不代表功能通过」；八红逐条归因（修好的转绿、不属本卡的写 owner）；
  请求缺**范围清单**或**基线 commit** 时拒派（`MATERIAL_MISSING: 审查范围清单` / `MATERIAL_MISSING: 基线 commit`，拒绝落在 `buildReviewMaterials`——**裸 `run-phase` 仍是 `ROUTE_UNAVAILABLE`，那是冻结契约**，见 `review-materials-contract.test.mjs` 该用例头注）；
  **缺原则切片不拒派，按仓库既有裁定「具名记材料不全 + 覆盖限制」，不判通过**（2026-12-04 实测：我先做成硬拒，`review-materials-contract` 里「records missing unit material as a coverage limit」与「refuses a diff-scoped review request」两条红——说明**硬拒会改掉冻结契约**，已回退）；
  **回件 finding 缺原则锚时被拒收**（`REVIEW_ANCHOR_MISSING`，回件侧校验，已接进 `review:record`）；五件各有一个具名 gap。
- **主要风险**：`phaseTaskProseGaps` 返回值语义变宽会让历史 20 张卡集体变红，看起来像「全都坏了」。
  替代走法（不选，代价写明）：只修规划路线一处——代价是 N-022 的「所有写入口」永远差一处，且下次再加路线又漏。
- **下一步**：lead 指定唯一实施者与独立判者；P21 先交回，本卡接其当前字节。
- **动手前必读**：`runtime/stage/stage-content-contracts.mjs:694-800`、`tools/cli/check-phase-acceptance.mjs:1-100`、
  `skills/wh-review/scripts/review-materials.mjs:300-360` 与 `:1180-1230`、`runtime/review/stage-materials.json`、
  `tools/cli/check-stage-steps.mjs:1070-1100` 与 `:850-1070`。
- **未决事实**：九份坏材料的第 ⑤ 份（多行验收互相矛盾）现成材料里没有，由本卡制造一份受控样本，
  owner=`p22-writer`，时点=执行前；造不出时该份记 `incomplete`，其余八份照跑。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | quality/tests/readiness-p22-head.output | 机器 | 计划负责人 |
| `node --version` | 0 | quality/tests/readiness-p22-node.output | 机器 | 计划负责人 |
| `shasum -a 256 tests/contract/review-materials-contract.test.mjs` | 0 | quality/tests/readiness-p22-review.output | 机器 | 唯一实施者；独立测试者复读 |
| `shasum -a 256 tests/contract/check-stage-steps.test.mjs` | 0 | quality/tests/readiness-p22-steps.output | 机器 | 唯一实施者；独立测试者复读 |
| 人工核：九份坏材料的现成八份可造，原件只读 | 八份可复现 | quality/evidence/build-code/P22/bad-materials.md | 人 | `p22-writer`；独立判者复读 |

## 这一 Phase 给谁用，什么时候用？

> `p22-bad-material-feeder`｜本卡最后变更落盘后、要判「坏材料会不会被放行」那一刻｜九份坏材料与三处入口（`runtime/stage/stage-content-contracts.mjs`、`tools/cli/check-phase-acceptance.mjs`、`skills/wh-review/scripts/review-materials.mjs`）｜逐份看到红且报出缺哪件｜不判门的误报率。

## 开始前读什么？

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `runtime/stage/stage-content-contracts.mjs:694-800` | 改 `phaseTaskProseGaps` 收无名卡 | 写卡前 |
| `runtime/stage/stage-content-contracts.mjs:999-1018` | 只读：`ACCEPTANCE_STATUS_RANK` 与 worst，不改档位 | 写卡前 |
| `tools/cli/check-phase-acceptance.mjs:1-100` 与 `:540-680` | 改措辞、汇总行与「形状合规」判词 | 写卡前 |
| `tools/cli/check-stage-steps.mjs:1070-1100` | 五件类名与具名 gap 的现状 | 写卡前 |
| `skills/wh-review/scripts/review-materials.mjs:300-360` | 请求必填与缺件拒绝 | 写卡前 |
| `skills/wh-review/scripts/review-materials.mjs:1180-1230` | 原则切片通道（`principle_source`→`principle_text`） | 写卡前 |
| `runtime/review/stage-materials.json` | 为 `card`／`section` 补 `principle_source` | 写卡前 |
| `skills/spec-plan/SKILL.md` 与 `templates/phase-template.md` | 合成规则、判据时点、验收三句 | 写卡前 |

## 每个文件由谁改，先做什么？

- **新增**：N/A — 只改既有三个机制文件、四份标准与两份测试，不建新文件。
- **修改**：十二个路径（含 `tests/contract/check-stage-steps.test.mjs`），见下表与七张任务卡。
- **禁止改动**：`spec.md`；`specs/Principles/`；`CONSTITUTION.md`；`phases/P1-*.md` 至 `P21-*.md`；
  `ACCEPTANCE_STATUS_RANK` 的档位语义；`runtime/evidence/acceptance-evidence-validator.mjs` 的 8 值词表。

| 文件 | 改什么 | 任务 | 需求 |
| --- | --- | --- | --- |
| `runtime/stage/stage-content-contracts.mjs` | `phaseTaskProseGaps` 收无名卡；返回值语义变宽 | T001 | N-022、N-023 |
| `tools/cli/check-phase-acceptance.mjs`（判词段 `:540-680`） | 「通过」改形状词、汇总行免责、exit 与措辞同强度 | T002 | N-026 |
| `tools/cli/check-phase-acceptance.mjs`（证据形状段 `:225-241`） | 收紧 `isDocumentPointer` 并加存在性判定，文件式判缺件 | T007 | N-054 |
| `skills/spec-plan/SKILL.md` | 合成规则（按面取最新、多面 worst、冲突记 inconsistent）；判据时点 | T003 | N-024、N-027 |
| `skills/spec-plan/templates/phase-template.md` | 验收节三句：真走一步、回放 sha、下游角色；判据时点字段 | T003、T004 | N-027、N-038、N-051、N-052 |
| `skills/wh-review/SKILL.md` | 回件必含「走到哪一步、停在哪一句」；两层审不重复 | T004 | N-038、N-039 |
| `skills/wh-review/scripts/review-materials.mjs` | 请求两个必填（范围清单、基线 commit）与缺件拒绝 | T005 | N-041 |
| `runtime/review/stage-materials.json` | `card`／`section` 两面的 `principle_source` 进 required | T005 | N-049 |
| `tools/cli/check-stage-steps.mjs` | 五件逐件具名 gap | T006 | N-046 |
| `skills/run-phase/SKILL.md` | 证据一种写法与类型分目录；迁移只在下次重跑时做 | T007 | N-048、N-054 |
| `tests/contract/phase-author-first-card.test.mjs` | 空壳负控：删空正文后必红 | T001 | N-023 |
| `tests/contract/review-materials-contract.test.mjs` | 缺范围／缺原则字节的拒绝断言 | T005 | N-041、N-049 |
| `tests/contract/check-stage-steps.test.mjs` | 缺第 N 件必报缺哪件的断言 | T006 | N-046 |
| `tests/contract/phase-acceptance-readback.test.mjs` | 新增「P22 形状合规只称形状」用例（先建用例跑红）；与 `stage-runtime.mjs` 的读器改动同批 | T002、T004 | N-026、N-038 |
| `tests/contract/p8-method-readback.test.mjs` | 新增「真走一步」相关断言（先建用例跑红） | T007 | N-038、N-039 |

- **读集**：上表十一个路径当前字节，加 `runtime/evidence/acceptance-evidence-validator.mjs`（只读）、
  `skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」节。
- **定序写主**：同一路径同一时间一个写者；T001→T002→T003→T004→T005→T006→T007 串行，
  T005 与 T006 写集不重叠可并行；`phase-template.md` 接 P21 交回的当前字节后再改。
- **接口符号清单**：`phaseTaskProseGaps`（返回值语义变宽；**实测只有 1 个生产调用点**——`tools/cli/stage-runtime.mjs:2521`；`tools/cli/run-checks.mjs` 里是 **0** 处，原写「两处＋一处」是错的。另有 1 个**测试**消费者 `tests/contract/authoring-shape.test.mjs`（`grep -c` = 3），它才是这个函数真正的形状判据所在，原卡从头到尾没提它，必须同批核）、`ACCEPTANCE_STATUS_RANK`（不改）、
  `validateBuildPlanRequest`（加两个必填）、`FIVE_MATERIAL_CLASSES`（不改类名）。
- **合并责任**：唯一实施者按任务号合入；`phaseTaskProseGaps` 的**全部真实消费者**——生产侧 `tools/cli/stage-runtime.mjs:2521`（1 处）、测试侧 `tests/contract/authoring-shape.test.mjs`（3 处引用，含「空正文／隐藏注释／代码块示例」三种负控）——同批核，冲突回原写主。
- **progress_cursor**：只指向 `facts.jsonl` 的 `phase_progress`，本文件不保存进度值。

## 怎么验证？

先改 `phaseTaskProseGaps`（最硬的假绿），再改读器措辞与 exit，再补标准两处，再补验收三句，
再改请求与原则面，再补五件 gap，最后统一证据形状。
每个任务的 `RED/GREEN 门禁命令`：改前必须因具名断言失败，改后同一命令退出 0。
本卡只证「坏材料会红、红的理由具名」，**不证明门判得准**（误报率不在本卡）。

- **风险**：返回值变宽让历史卡集体变红；把「加了断言」当「门真的抓住坏材料」。
- **影响**：所有跑读器的人、`phase-maker`、build-code 执行者会同时看到新措辞与新缺件。
- **缓解**：先在当前树跑一遍全量记改前红数与新增红数，按「新增红必须是坏材料」逐条核；不是坏材料的新增红回退该条判据。
- **回滚**：三个机制文件各自独立可回退；四份标准整段替换即可回退；不可逆步骤：无。
- **补救与交接**：`phase-acceptance-readback` 8 红逐条归因——属本卡的转绿，不属本卡的写 owner 与恢复条件；
  承接人=`p22-writer`；截止=本卡收口前。
- **触发条件**：`pnpm exec vitest run tests/contract/phase-acceptance-readback.test.mjs` 红数增加，或 `run-checks --material-root` 的 `errors` 从 0 变大。
- **预演失败**：①`p22-writer` 改完 `phaseTaskProseGaps` 后 20 张卡新增 40 条缺——信号是新增红里出现非空壳卡，
  动作是回退该条判据并逐条核；②`p22-judge` 喂第 ⑥ 份（缺范围清单）时入口仍派发——信号是返回成功，
  动作是判该份绿、回 T005；③读器改成「形状合规」后 exit 仍 0 且无免责句——信号是 `grep` 到汇总行无「不代表功能通过」，
  动作是回 T002 补汇总行。

## 下一消费者拿什么继续？

- **下游**：P23 拿「审查请求必填两项」与「五件 gap 口径」；P24 拿读器措辞与证据形状（不重复造）；「游标不当基线」三句归 P23。
  build-code 执行者拿九份坏材料的判定结果作为门的行为基线。
  残余/未闭环：`spec.md#Appendix A` 尚未追加 AC-ROUTE-028（owner=lead）；`phase-acceptance-readback` 8 红的归因待执行。
- **没有可交接的已核实事实时**：不适用——本卡交回三份机制文件与九份坏材料的判定。

## 每张任务卡怎么写？

七张卡按「一个能独立开发的增量」切；同一文件的改动落在同一张卡。字段判据只读 `skills/spec-task/SKILL.md`。

### 任务 1：删空正文的卡必须返回缺，而不是返回空数组

为什么做：所有检测器只问「这一格填了没有」；`taskId` 为空即整张卡跳过，删得越干净越通过。
交付什么：`runtime/stage/stage-content-contracts.mjs`（`phaseTaskProseGaps` 收无编号但有标题的卡，缺件名用标题）；`tests/contract/phase-author-first-card.test.mjs` 负控。
**返回形状（写死，断言照它写）**：函数返回 `string[]`，每个元素是「能指到那一张卡的稳定标识」——
有 `任务编号` 时用编号（如 `'T001'`），没有编号但有标题时用**标题原文**（如 `'任务 3：两处读取按 phase_id 取'`），
两者都没有时用**序号**（如 `'第 2 张'`）。顺序按卡内出现顺序；空数组表示每张卡都有正文。
**断言写法**：删空正文后 `expect(gaps).toEqual(['任务 3：…'])` 逐字相等，不用 `toContain`（`toContain` 分不出「缺件名对不对」）。
失败信号：删空后仍返回 `[]`；只加字数下限。
谁在什么时候用：`p22-bad-material-feeder`｜喂一张空壳卡｜`runtime/stage/stage-content-contracts.mjs`｜返回 7 条缺｜不判内容好不好。
不做什么：不改 `phaseTaskCards` 的分卡规则；不改十一格。
前置：`phaseTaskProseGaps` 现实现（`:764`）；`phase-author-first-card.test.mjs` 现负控。
怎么做：改过滤条件并给缺件名 → 跑两个真实消费者（`stage-runtime.mjs:2521`、`authoring-shape.test.mjs`）→ 加负控断言。
怎么验收：`node --test tests/contract/phase-author-first-card.test.mjs`；改前该断言必须失败，改后退出 0。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`；不证内容质量。
下游：T006 复用同一缺件名口径。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-022、N-023；包 14 D-1；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`runtime/stage/stage-content-contracts.mjs:744-766`；**实测的真实消费者**：`tools/cli/stage-runtime.mjs:2521`（1 处生产调用）、`tests/contract/authoring-shape.test.mjs`（3 处测试引用）；`tools/cli/run-checks.mjs` **0 处**
- **文件 / 符号**：上述机制文件与 `tests/contract/phase-author-first-card.test.mjs`；符号 `phaseTaskProseGaps`
- **动作**：改过滤条件（`taskId` 为空但标题符合任务卡形状时也记缺）→ 缺件名用标题 → **同批核两个真实消费者**（`stage-runtime.mjs:2521` 与 `authoring-shape.test.mjs`）→ 加负控
- **使用场景**：`p22-bad-material-feeder`｜喂一张空壳卡｜`runtime/stage/stage-content-contracts.mjs`｜返回 7 条缺｜不判内容好不好
- **输出 / 失败**：删空返回 7 条、只留标题也返回 7 条；失败信号是仍返回 `[]`
- **边界 / 禁止改动**：不改 `phaseTaskCards` 分卡规则、不改十一格、不改档位词表
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；行为面有真实断言
- **场景 / 夹具或服务**：正例是 **`specs/delivery-quality-routing-cost-20261130/phases/P7-phase-writing.md`**（实测含 7 张 `### 任务 N：` 卡；陌生人只读探针实测「删光正文后 `gaps=[]`、连任务编号字段一起删也仍是 `gaps=[]`」——缺陷是真的）；反例是同一份卡删空正文后必须返回非空（当前返回 `[]`，所以会红）。
  **读法**：`readFileSync('specs/delivery-quality-routing-cost-20261130/phases/P7-phase-writing.md','utf8')` 直接喂给函数；不另造夹具（P7 卡在仓里、路径稳定、7 张是真实规模）。
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P22 空壳必红' tests/contract/phase-author-first-card.test.mjs`（**用例名尚未存在，本任务先建**：实测该文件 10 条用例名无一含此串，`node --test --test-name-pattern='<该串>'` 零匹配时会印 `pass 1 / fail 0`——**那是假绿，不是红**。所以本任务第一步是**新增这条用例**，再让它红。）
- **预期退出码**：RED nonzero；GREEN 0（只判本任务新增用例，用例名须含「空壳」；整文件基线 2 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P22-SHELL-RED；断言「删空正文后 `phaseTaskProseGaps` 返回 7 条」在改前必须失败
- **九份材料 2026-12-04 由独立喂料者从零重跑（`p22-refeeder`，没写过本卡）：8 红 / 0 绿 / 1 判不了**
  （原件 `face-1/`；旧一轮 22 份留在 `face-1/round-0336-old/` 作对照，不删）。
  逐份：①删光正文→`T001…T007 requires reader prose`（**7 条，不是旧记的 6 条**）；②只留标题→7 条标题原文；
  ③每格占位词→`still carries the template placeholder`；④证据全缺→`evidence-unreadable`；
  ⑤多行验收矛盾→`ac-duplicate`；⑥缺范围/基线→`MATERIAL_MISSING: 审查范围清单`／`基线 commit`；
  ⑦五件缺第 N 件→`包 1 冷读：缺冷读当前原件`；⑨缺原则字节→**不拒派但具名截住**
  （`Supplied material is incomplete: principle_check, principle_source`，且不发切片）。
  **⑧「有清步骤说明、无 `trace.jsonl`」判 `cannot_judge`**：该入口只核指针形状，带尾斜杠的目录式指针
  直接通过，不读目录内容、不查存在性——喂料者另加对照探针（同形状指向**不存在**的目录），
  输出字节完全相同（exit 0、形状合规），**证明它看不见「说明 vs 真跑痕迹」**，所以判红判绿都会造假。
  该条的判定点在验收期（`runtime/evidence/acceptance-evidence-validator.mjs` 目前只校验 `refs`／`sha256` 结构，
  不查目录在不在），owner＝验收域 owner。
  **2026-12-04 更正恢复条件**（原写「该 validator 增加『目录存在且非空』这一面」——**那条路是错的，已实测**）：
  - 该 validator 的注释明写「**Validate evidence shape only; it has no TaskKernel or TaskHandle dependency**」，
    给它加文件系统依赖会破坏它「只校形状」的职责边界；
  - 真正卡住的是**根不同**：验收期检查的 `repoRoot` 是**仓库根**，而证据 `quality/evidence/build-code/...` 在**任务根**
    （仓库有 `quality/evidence/` 但无 `build-code/`）；且「目录形按形状放行」是设计——
    **P7 卡里那三个目录仓库与任务根都没有，是「计划中的证据」**；
  - **实测证据**：给通用证据分支加存在性检查后，`phase-acceptance-readback` 从 **8 failed 涨到 11**，
    `passes the real P7 card's six pieces` 挂掉，已回退。
  **所以恢复条件改为**：让验收期检查**能拿到任务根**（任务根靠 `task.json` 识别，`taskRoot` 已有真实消费者；
  可行做法是加 `--task-root` 显式参数，**无该参数时行为一分不变**），**不是**给通用证据分支加存在性检查。
  方案见 `quality/evidence/build-code/2026-12-04-530-gap8-fix-plan.md`。
  **不删这条验收、不改判据。**
- **喂料者另报两处与卡文不符**（他没为贴合卡文改任何代码）：①卡的负例 (ii)「空正文卡首发布放行」**不成立**
  ——prose 门先于自核门触发，骨架卡首发布也 exit 1；「草稿不能无声变交付」那半是真的
  （合法卡首发布 0，同文件覆盖发布无自核原件 → `SELFCHECK_MISSING` exit 1）。②⑤ 没有现成材料
  （卡指定的 `P22/bad-materials/` 不存在），他按「同一 AC 两行相反档位」在 scratch 自造读回表；
  若「多行验收」指卡内验收节而非读回表，这份要换入口重跑。
- **另**：喂料者一开始把证据写进了**仓库**的 `quality/evidence/...`（正确位置是任务根），我已搬回任务根。
  搬运时我误删了仓库里 265 个已跟踪文件，用 `git checkout -- quality/evidence` 全部恢复，工作树已干净。
- **判者 `judge-a` 三处拍板（2026-12-04，我照办不改判据）**：
  ①**⑧ 认 `cannot_judge`**：判者自己在 HEAD `c41be9e3` 重跑了 `case8`（真目录、里面只有 64 字节 `steps.md`）
  与 `case8b`（指向不存在目录），**输出逐字相同**（`形状合规`／`1 rows; 0 failed`／exit 0）；
  机制在 `check-phase-acceptance.mjs:252-254`——尾斜杠目录直接 `return true`，不查存在性。
  **要它变红只有两条路**（**2026-12-04 更正：原来写的第一条路是错的**）：
  ①~~给 `acceptance-evidence-validator.mjs` 加「目录存在且非空」~~ ——**这条路已实测排除**：
  该 validator 注释明写「shape only；no TaskKernel dependency」，加文件系统依赖破坏它的职责边界；
  **真正的卡点是根不同**（验收期 `repoRoot`＝仓库根，证据在任务根），
  且「目录形按形状放行」是设计——P7 卡那三个目录是「计划中的证据」，加检查会让
  `phase-acceptance-readback` 从 8 failed 涨到 11、P7 卡挂（已实测并回退）。
  ②**AC 侧写明豁免＋owner**（改 AC 是用户的事）。
  **可行的第三条**（本卡禁改，记 owner）：让验收期检查**能拿到任务根**——
  任务根靠 `task.json` 识别、`taskRoot` 已有真实消费者；做法是加 `--task-root` 显式参数，
  **无该参数时行为一分不变**。方案见 `quality/evidence/build-code/2026-12-04-530-gap8-fix-plan.md`。
  **本卡禁改它，记 owner 缺口，不硬改。**
  ②**⑨ 判红**，按「具名截住＋不判通过」：包具名 `principle_check, principle_source`、写
  「Missing quality is unknown, not a pass」、不发 `principle_text` 切片。若改按「拒派才算红」，⑨ 变绿、
  总数 7 红 1 判不了 1 绿，**总判不变**。
  ③**⑤ 不用换入口重跑**：卡 `:666-670` 把「多行验收材料」定义成读回表（`face-2/multirow.json`），⑤ 同义；
  `bad-materials/` 只是「放哪」。保留意见：该入口只抓「同 AC 多行」，**不单独判「档位相反」**——要报「相反」是加判据，不是重跑。
- **④ 的覆盖收窄（判者确认）**：本轮 ④ 是「整行不写」形状（红），**不是**旧一轮「指到不存在目录」形状；
  后者与 ⑧ 是同一盲区（读器看不见），不作为 ④ 的第二种形状。
- **AC-028 总判 `needs_revision`**（判者 `verdict.md`；上一轮原文保留 `verdict-r1.md`）：
  验收 1 `needs_revision`（8 红 0 绿 1 判不了）、验收 2 与 3 `incomplete`（`calc-a.md`／`calc-b.md` 不存在、`face-3/` 空）、
  三处 `consumer-run/` 缺。`P22/acceptance/index.json` 已按判者要求补上（三面档位＋判者裁定＋known_gaps，不自判）。
- **GREEN 判定器**：ORACLE-P22-SHELL-RED；删光、只留标题、每格占位词三档都红；反例是只加字数下限，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`
- **覆盖上限**：只证空不空，不证内容好不好
- **停止 / 恢复**：历史卡集体变红时逐条核「新增红必须是空壳卡」，不是则回退该条判据
- **完成**：前置：命令可跑。完成条件：三档全红、两个真实消费者（`stage-runtime.mjs:2521` 与 `authoring-shape.test.mjs`）同批核、反例红

### 任务 2：读器只说它核过的那部分，exit 不再被当功能通过

为什么做：读器输出用词与能力不匹配；改词只是第一步，exit 0 仍是假绿。
交付什么：`tools/cli/check-phase-acceptance.mjs`（判词段 `:540-680`：印「形状合规」、汇总行写「不代表功能通过」；exit 与措辞同强度）。
失败信号：只换同义词；exit 0 照旧。
谁在什么时候用：`p22-reader-user`｜引用读器输出时｜`tools/cli/check-phase-acceptance.mjs`｜看到措辞与 exit 同时表达非功能通过｜不判内容。
不做什么：不改六件判据、不改 `0 rows` 退 2 的既有行为。
前置：`check-phase-acceptance.mjs:540-680`；`phase-acceptance-readback.test.mjs` 的 8 红。
怎么做：改措辞与汇总行 → 核 exit 语义 → 把 8 红逐条归因（本卡修好的转绿、其余写 owner）。
怎么验收：`pnpm exec vitest run tests/contract/phase-acceptance-readback.test.mjs`，8 红逐条有归因，改后本卡面的红转绿。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/`；不证人会不会误会。
下游：T004 与 P24 读同一措辞，不另写。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-026；包 14 D-2；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`tools/cli/check-phase-acceptance.mjs:1-100` 与 `:540-680`；`tests/contract/phase-acceptance-readback.test.mjs` 的 8 红
- **文件 / 符号**：`tools/cli/check-phase-acceptance.mjs`、`tests/contract/phase-acceptance-readback.test.mjs`；符号 `概形合规`（判词）、`不代表功能通过`
- **动作**：改判词与汇总行 → 核 exit → 8 红逐条归因并记 owner
- **使用场景**：`p22-reader-user`｜引用读器输出时｜`tools/cli/check-phase-acceptance.mjs`｜措辞与 exit 同时表达非功能通过｜不判内容
- **输出 / 失败**：措辞与 exit 同强度；失败信号是只换同义词或 exit 照旧
- **边界 / 禁止改动**：不改六件判据、不改 `0 rows` 退 2、不改档位词表
- **依赖**：T001（缺件口径先定）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；行为面有真实断言
- **场景 / 夹具或服务**：正例是证据全缺的材料；反例是只把「通过」换成「OK」，必须仍红
- **RED/GREEN 门禁命令**：`pnpm exec vitest run tests/contract/phase-acceptance-readback.test.mjs -t 'P22 形状合规只称形状'`（**用例名尚未存在，本任务先建**：实测该文件 22 条用例名无一含「形状合规」，`-t '形状合规'` 实测 `22 skipped`——**零匹配等于什么都没跑**。第一步是新增这条用例。）
- **预期退出码**：RED nonzero；GREEN 0（只判本任务新增用例，用例名须含「形状合规」；整文件基线 8 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P22-READER-STRENGTH；断言「证据全缺时输出不含可被当功能结论的『通过』」在改前必须失败
- **GREEN 判定器**：ORACLE-P22-READER-STRENGTH；措辞与汇总行同时表达形状合规、exit 不单独作功能结论；反例是换同义词，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/`
- **覆盖上限**：只证措辞与 exit 语义，不证人不误会
- **停止 / 恢复**：8 红中不属本卡的红写 owner 与恢复条件，不删断言求绿
- **完成**：前置：命令可跑。完成条件：措辞与 exit 同强度、8 红逐条归因、反例红

### 任务 3：多行验收合成规则与判据时点各写一处

为什么做：两人各自发明的合并规则都合理，结论不同却都算对；环只在并排时才看得见。
交付什么：`skills/spec-plan/SKILL.md`（写死「按面取最新、多面取 worst、冲突记 inconsistent」，**并写死「最新」怎么定**：按 `recorded_at` 升序取最后一行；缺 `recorded_at` 时按文件内出现顺序取最后一行；两行 `recorded_at` 完全相同（并列）时，若档位不同记 `inconsistent` 并具名两行，档位相同则取该档——**不许「随便挑一条」**）；`skills/spec-plan/templates/phase-template.md`（每条 AC 带判据时点、时点不得晚于它喂养的门）。
失败信号：只加字段仍环着；规则只写在代码里标准仍 0。
谁在什么时候用：`p22-two-calculators`｜同一份多行材料各算一次｜`skills/spec-plan/SKILL.md`｜两次算出同一档位｜不判规则对不对。
不做什么：不改 `ACCEPTANCE_STATUS_RANK`；不加检查器。
前置：`stage-content-contracts.mjs:999-1018` 的既有合成；`判据时点` 全仓 11 处现状。
怎么做：写两条正文 → 给一个环的负例 → **两人各算三类材料，逐类比档位**：
（a）**同一面两条不同档位**（如一行 `pass`、一行 `fail`）——两人必须都算出同一个具名档位；
（b）**输入顺序互换**（同一组行，一次按 `recorded_at` 升序、一次降序摆）——**结论必须相同**；顺序能改变结论即说明「最新」的定义没写死，判未解决；
（c）**并列时间戳**（两行 `recorded_at` 完全相同但档位不同）——两人必须都记 `inconsistent` 并具名这两行，不许一人记 `fail` 一人记 `pass`。
（d）**判据时点成环的具名负例**（第三轮 finding 4：N-027 未解决时 AC-ROUTE-028 仍能过）——给一份验收材料，验收 3 的判据时点写成「等 G1–G6 判过」，而 G1 又写成「等验收 3 判过」。`p24-judge` 必须在写卡/审卡阶段就发现这个环、**点名环的两端**（哪两条、各写在哪）、记下拒绝位置；发现不了或只说「顺序有问题」不点名两端的，判未解决。该负例原件列入 AC-ROUTE-028 的 Done。
怎么验收：`node --test --test-name-pattern='P22 多行合成' tests/contract/p8-method-readback.test.mjs`——改前红（两条正文不在）、改后绿；并附三类材料（a／b／c）两人各自的具名档位，三类的档位必须两两相同，顺序互换后结论必须不变。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/`；不证规则对不对。
下游：T004 的验收节读同一节名。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T003
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-024、N-027；包 14 D-4、D-5；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`runtime/stage/stage-content-contracts.mjs:999-1018`；`skills/spec-plan/SKILL.md` 同节；`phase-template.md` 验收节
- **文件 / 符号**：`skills/spec-plan/SKILL.md`、`skills/spec-plan/templates/phase-template.md`；符号 `判据时点`、`worst`
- **动作**：写合成规则与判据时点两条正文 → 给环的负例 → 两人各算一次并记原件
- **使用场景**：`p22-two-calculators`｜同一份多行材料各算一次｜`skills/spec-plan/SKILL.md`｜两次算出同一档位｜不判规则对不对
- **输出 / 失败**：两条正文、环负例在场；失败信号是只加字段仍环着
- **边界 / 禁止改动**：不改 `ACCEPTANCE_STATUS_RANK`、不加检查器、不改六件
- **依赖**：无
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是同一份多行材料两人各算；反例是加字段但仍成环，断言必须失败
- **RED/GREEN 门禁命令**：`node --test tests/contract/p8-method-readback.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P22-MERGE-RULE；断言「`spec-plan` 含 worst 合成与判据时点两条正文」在改前必须失败
- **GREEN 判定器**：ORACLE-P22-MERGE-RULE；两条正文在场、环负例被点名；反例是字段在但仍环，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/merge.md`
- **覆盖上限**：只证可复现规则在场，不证规则正确
- **停止 / 恢复**：跨 Phase 环只能发现卡内环时，把「只能发现卡内环」写进卡，不许含糊
- **完成**：前置：命令可跑。完成条件：两条正文、负例、两人同档位原件

### 任务 4：验收节三句——真走一步、回放钉 sha、下游由谁扮演

为什么做：字段齐但开不了工的卡能通过；回放与定稿脱钩；下游可以是誰没规定。
交付什么：`skills/spec-plan/templates/phase-template.md`（验收节三句）；`skills/wh-review/SKILL.md`（回件必含「走到哪一步、停在哪一句」）。
失败信号：只加一条清单；回件只有结论没有停点。
谁在什么时候用：`p22-stranger-stepper`｜只拿卡与真实输入｜`specs/<task-id>/phases/P<n>-*.md`｜走出第一步并说出停在哪句｜不判字段齐不齐。
不做什么：不加第七件；不改六件判据；不新增判据条数。
前置：`phase-template.md` 验收六件与「纯文档出口」；`skills/wh-review/SKILL.md` 本包文件审四判据。
怎么做：三句写进验收节 → 回件段写死 → 用 P21 卡真走一次。
怎么验收：`node --test tests/contract/phase-author-first-card.test.mjs` 退出 0，加断言三句在场。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/`；不证卡内容质量。
下游：build-code 执行者按同一句回放。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T004
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-038、N-039、N-051、N-052；包 14 D-6、D-11、D-12；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`skills/spec-plan/templates/phase-template.md` 验收节；`skills/wh-review/SKILL.md#business-document-review` 第一小节
- **文件 / 符号**：`skills/spec-plan/templates/phase-template.md`、`skills/wh-review/SKILL.md`；符号 `走到哪一步`、`回放对象`、`下游角色`
- **动作**：三句写进验收节 → 回件段写死「走到哪一步、停在哪一句」→ 用 P21 卡真走一次
- **使用场景**：`p22-stranger-stepper`｜只拿卡与真实输入｜`specs/<task-id>/phases/P<n>-*.md`｜走出第一步并说出停在哪句｜不判字段齐不齐
- **输出 / 失败**：三句在场、回件有停点；失败信号是只加清单
- **边界 / 禁止改动**：不加第七件、不改六件、不新增判据条数
- **依赖**：T003（判据时点先有落点）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是 P21 卡真走一次；反例是回件只写「通过」，断言必须失败
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P22 真走一步' tests/contract/phase-author-first-card.test.mjs`（**用例名尚未存在，本任务先建**：实测 10 条用例名无一含「真走一步」，零匹配会印假绿。）
- **预期退出码**：RED nonzero；GREEN 0（只判本任务新增用例，用例名须含「真走一步」；整文件基线 2 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P22-STEP-THROUGH；断言「验收节含真走一步、回放对象 sha、下游角色三句」在改前必须失败
- **GREEN 判定器**：ORACLE-P22-STEP-THROUGH；三句在场、回件停点段在场；反例是回件只写通过，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/`
- **覆盖上限**：只证三句与回件段在场，不证陌生人真走得出
- **停止 / 恢复**：下游角色类型不明确时按三类（真实用户／另一子代理／同父兄弟）各给适用条件，不许留通称
- **完成**：前置：命令可跑。完成条件：三句、回件段、P21 卡试走一次

### 任务 5：审查请求缺范围或原则字节，入口直接拒派

为什么做：审查者按整棵树算 diff、拿不到原则切片，四种错都不报错，只让他审错对象。
交付什么：`skills/wh-review/scripts/review-materials.mjs`（请求加两个必填并拒绝）；`runtime/review/stage-materials.json`（代码审查面加 `principle_source`）。
失败信号：审查者自己补件；只改文档不加入口。
谁在什么时候用：`p22-review-requester`｜发审查请求那一刻｜`skills/wh-review/scripts/review-materials.mjs`｜缺件被拒、材料与范围逐条对得上｜不判审查质量。
不做什么：不改合同结构；不改既有审查原件；不新造 schema 字段。
前置：`validateBuildPlanRequest`（`:325`）；`stage-materials.json` 的 `card`／`section` 两面。
怎么做：加两个必填并拒 → 两面加 `principle_source` → 用缺件请求跑一次拒绝。
怎么验收：`pnpm exec vitest run tests/contract/review-materials-contract.test.mjs` 退出 0，加两条拒绝断言。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`；不证审查者会用。
下游：P23 读同一请求形状；P24 不改它。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-041、N-049；包 14 D-7、D-10；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`skills/wh-review/scripts/review-materials.mjs:325-360` 与 `:1180-1230`；`runtime/review/stage-materials.json`
- **文件 / 符号**：上述两份与 `tests/contract/review-materials-contract.test.mjs`；符号 `validateBuildPlanRequest`、`principle_source`
- **动作**：加两个必填与拒绝 → 两面加 `principle_source` → **回件侧校验 finding 必须带原则锚**（第六轮 finding 3：只做请求侧，回件无锚照样能收）。
  ① 加两个必填与拒绝 → 两面加 `principle_source` → 缺件请求跑一次拒绝；
  ② **回件侧加一条校验**：审查回件里每条 finding **必须带原则锚**（`P-0xx` 编号，或 `unavailable` + 具名原因）；
     **缺锚的回件判不合格并退回**，不许静默收下；
  ③ **两个负例**：(i) 请求缺 `principle_source` → 入口拒派；(ii) **回件里有 finding 不带锚 → 必须被拒收**。
     **只做 (i) 不做 (ii)，N-049 等于没解决**（原件里 37 条 finding 带锚 0 条就是这么来的）。
- **使用场景**：`p22-review-requester`｜发审查请求那一刻｜`skills/wh-review/scripts/review-materials.mjs`｜缺件被拒、范围可核｜不判审查质量
- **输出 / 失败**：两条拒绝生效、原则切片进包；失败信号是审查者自己补件
- **边界 / 禁止改动**：不改合同结构、不改既有审查原件、不新造 schema 字段
- **依赖**：无（可与 T004 并行）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；行为面有真实断言
- **场景 / 夹具或服务**：正例是完整请求；反例是缺范围清单或基线 commit，入口必须拒
- **RED/GREEN 门禁命令**：`pnpm exec vitest run tests/contract/review-materials-contract.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P22-REQUEST-REFUSE；断言「缺范围清单或基线 commit 时拒绝派发」在改前必须失败
- **GREEN 判定器**：ORACLE-P22-REQUEST-REFUSE；两种缺件各被拒且报文点名缺哪件；反例是只加文档不加入口，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/request.md`
- **覆盖上限**：只证缺件被拒与切片进包，不证 finding 有锚（那是审查者的事）
- **停止 / 恢复**：`wh-review` 请求形状与 P20 写集重叠时，只加两个必填与一个材料字段，不改合同结构
- **完成**：前置：命令可跑。完成条件：两条拒绝、切片进包、反例红

### 任务 6：五件各有一个门在查，缺哪件报哪件

为什么做：交三件也叫完成；门只查其中几件。
交付什么：`tools/cli/check-stage-steps.mjs`（五件逐件具名 gap，缺件记法沿用现有 `missing` 口径）；`tests/contract/check-stage-steps.test.mjs` 缺件断言。
失败信号：只报「缺件」不报缺哪件。
谁在什么时候用：`p22-deliverer`｜交三件时｜`tools/cli/check-stage-steps.mjs`｜被报出缺哪一件｜不新造词表。
不做什么：不改五件的定义；不新造缺件词表。
前置：`FIVE_MATERIAL_CLASSES`（`:1075`）与现有 gap 名。
怎么做：逐类核现有 gap → 补缺的类 → 给一份缺第 N 件的材料跑一次。
怎么验收：`pnpm exec vitest run tests/contract/check-stage-steps.test.mjs` 退出 0（基线 237 绿），加一条缺件断言。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`；不证门的误报率。
下游：P23 读同一 gap 口径。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-046；包 14 D-8；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`tools/cli/check-stage-steps.mjs:850-1100`；`FIVE_MATERIAL_CLASSES`；现有 gap 名清单
- **文件 / 符号**：`tools/cli/check-stage-steps.mjs`、`tests/contract/check-stage-steps.test.mjs`；符号 `FIVE_MATERIAL_CLASSES`
- **动作**：逐类核 gap → 补缺类 → 缺第 N 件跑一次并报出缺哪件
- **使用场景**：`p22-deliverer`｜交三件时｜`tools/cli/check-stage-steps.mjs`｜被报出缺哪一件｜不新造词表
- **输出 / 失败**：五类各有具名 gap；失败信号是只报「缺件」
- **边界 / 禁止改动**：不改五件定义、不新造缺件词表
- **依赖**：T001（缺件名口径）
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；行为面有真实断言
- **场景 / 夹具或服务**：正例是五件齐的材料；反例是缺第 3 件，必须报出缺哪件
- **RED/GREEN 门禁命令**：`pnpm exec vitest run tests/contract/check-stage-steps.test.mjs`
- **预期退出码**：RED nonzero; GREEN 0
- **RED 目标失败**：ORACLE-P22-FIVE-GATES；断言「五类各有一个具名 gap」在改前必须失败（当前只部分类有）
- **GREEN 判定器**：ORACLE-P22-FIVE-GATES；五类各有 gap、缺件报出缺哪件；反例是只报「缺件」，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/five.md`
- **覆盖上限**：只证五类有门，不证门判得准
- **停止 / 恢复**：某类的原件格式未定时该类记 `incomplete` 与 owner，其余类照跑
- **完成**：前置：命令可跑。完成条件：五类 gap 在场、缺件报具名、反例红

### 任务 7：证据只有一种写法，两种证据分得开

为什么做：64 条文件式与 5 条目录式并存；「写清步骤」与「真做一次」用同一种证据类型。
交付什么：`skills/run-phase/SKILL.md`（证据节写死目录式一处、两类证据分目录）；`tools/cli/check-phase-acceptance.mjs`（证据形状段 `:225-241`：收紧并加存在性判定）；迁移只在下次重跑该 AC 时做。
失败信号：让读器同时支持两种；注一句「这是真跑」就分开了。
谁在什么时候用：`p22-evidence-finder`｜按 AC 找证据｜`quality/evidence/<阶段>/<P>/acceptance/<AC-id>/<类型>/`｜一种形状找得到｜不改历史。
不做什么：不批量迁移 64 条历史；不改读器同时支持两种。
前置：`skills/run-phase/SKILL.md` 的「证据：放哪、叫什么、证明什么」；`check-phase-acceptance` 按目录找的现行为。
怎么做：写死一种形状 → 两类分目录 → 给一条文件式证据验证「找不到即判缺件」。
怎么验收：`node --test tests/contract/phase-author-first-card.test.mjs` 退出 0，加断言一种形状。
证据：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/`；不证迁移完成。
下游：build-code 执行者按同一形状落证据。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T007
- **来源 / FR / AC**：CARD-P22；PRD-P7；N-048、N-054；包 14 D-9、D-13；FR-ROUTE-017、FR-ROUTE-025；AC-ROUTE-007、AC-ROUTE-012；AC-ROUTE-028
- **输入**：`skills/run-phase/SKILL.md` 证据节；`tools/cli/check-phase-acceptance.mjs` 找证据的现行为
- **文件 / 符号**：`skills/run-phase/SKILL.md`、`tools/cli/check-phase-acceptance.mjs`；符号 `acceptance/<AC-id>/<类型>/`
- **动作**：写死目录式一种 → 两类证据分目录 → 用一条文件式证据验证判缺件
- **使用场景**：`p22-evidence-finder`｜按 AC 找证据｜`quality/evidence/<阶段>/<P>/acceptance/<AC-id>/<类型>/`｜一种形状找得到｜不改历史
- **输出 / 失败**：一种形状、两类可分；失败信号是让读器同时支持两种
- **边界 / 禁止改动**：不批量迁移历史、不改读器双支持、不改证据类型词表
- **依赖**：T002
- **测试层级 / 技能**：契约测试一层；主技能 `skills/backend-testing/SKILL.md`；无运行行为
- **场景 / 夹具或服务**：正例是 P8 那 5 条目录式；反例是文件式路径，必须判缺件
- **RED/GREEN 门禁命令**：`node --test --test-name-pattern='P22 证据只留一种形状' tests/contract/phase-author-first-card.test.mjs`（**用例名尚未存在，本任务先建**：实测 10 条用例名无一含「一种形状」，零匹配会印假绿。）
- **预期退出码**：RED nonzero；GREEN 0（只判本任务新增用例，用例名须含「一种形状」；整文件基线 2 红，不写整文件 exit 0）
- **RED 目标失败**：ORACLE-P22-EVIDENCE-ONE-SHAPE；断言「证据节只写一种形状且两类分目录」在改前必须失败
- **GREEN 判定器**：ORACLE-P22-EVIDENCE-ONE-SHAPE；一种形状、两类分目录、文件式判缺件；反例是只加注释说明，必须仍红
- **证据**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/evidence.md`
- **覆盖上限**：只证形状一种，不证迁移完成
- **停止 / 恢复**：历史证据不批量改；迁移只在下次重跑该 AC 时做，历史缺件写 owner
- **完成**：前置：命令可跑。完成条件：一种形状、两类可分、反例红

### 四个动作落在哪一句（与 decision-maker 同构）

本卡交付时四个动作各真做一次，不是只写完成信号；另加两件同一密度的收口动作：**陌生人首步回放**（N-038）与**对账过期**（N-044）。
四个动作名逐字固定为：**机械自检／贴卡要点／同源＋异源两路审／落正本**。
五件逐件写「输入 → 动作 → 产物（仓内路径） → 完成信号 → **不过长什么样**」；没有可打开产物的那件，算没做。
路径按两个根读：材料根 `specs/delivery-quality-routing-cost-20261130/`；任务根
`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/`（下文写「任务根」）。
下面的读数是 2026-12-03 在基线 `d563c0f1` 实跑得来，不是引用上一轮。

1. **机械自检**（作者自己做，不许跳）
   - **输入**：本卡、`phases/index.md` 的本卡行、`spec.md:838` 的追踪行、九份坏材料的现有八份。
   - **动作**：逐条真跑，每条留命令原文、exit 与输出首行：
     ① `pnpm exec vitest run tests/contract/review-materials-contract.test.mjs`——期望 `Tests 57 passed (57)`（基线实测）；
     ② `pnpm exec vitest run tests/contract/check-stage-steps.test.mjs`——期望 `Tests 237 passed (237)`（基线实测）；
     ③ `node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"`——期望
     `PASS … phase_count=24 task_count=93 errors=0` 与末行 `ALL CHECKS PASSED`，exit 0（基线实测）；同一次输出另有 42 条「缺件结论」
     （readiness.evidence 22／readiness.stale 14／readiness.missing-original 6），那 42 条**只记录、不改 exit**，不算通过也不成本卡覆盖；
     ④ 三个字面读数：`grep -cE '^\| .P[0-9]+' specs/delivery-quality-routing-cost-20261130/phases/index.md` = 24、
     `grep -c '^### 任务 ' <本卡>` = 7、`grep -c '^### 验收 ' <本卡>` = 3。
   - **产物**：任务根 `quality/evidence/build-code/P22/selfcheck.txt`（逐条命令＋exit＋输出摘录＋归因＋本步的不过长什么样）；
     真跑后 `test -e` 该路径必须退 0，没有这个文件 = 本步没做。
   - **完成信号**：四条都有命令、期望与实际并列；红项有 owner 与恢复条件；`errors=0` 与那 42 条分开记。
   - **不过长什么样**：只写「检查通过」不给命令；把「42 条只记录」说成「errors 里有 42 条」；
     拿读器印「通过」当功能通过；抄上一轮输出当这次跑的。
   - **判据可执行**：**不许写整文件 exit 0** 的两处——
     ① `tests/contract/phase-author-first-card.test.mjs` 基线 10 条用例／8 过／**2 红**（`ORACLE-PLAN-FIRST 公开首卡：真实 CLI 输出首个读取指针与真实步骤名称`、`ORACLE-PLAN-FIRST 改坏必红：删 phases/index.md 后公开首卡读回不完整并点名缺件`），整文件退 0 在本卡内不可达；
     ② `tests/contract/phase-acceptance-readback.test.mjs` 基线 22 条／14 过／**8 红**（`ORACLE-P7-GATE-EXIT` 六件判据 6 条＋`Appendix A registration` 2 条）。
     四处门禁（T001／T002／T004／T007）一律用用例级判据，**且用例由本任务先建**：
     `node --test --test-name-pattern='P22 空壳必红' tests/contract/phase-author-first-card.test.mjs`、
     `pnpm exec vitest run tests/contract/phase-acceptance-readback.test.mjs -t 'P22 形状合规只称形状'`；改前该用例必须失败、改后同一命令通过，
     **实测依据**：这四个模式原写的串（`空壳`／`形状合规`／`真走一步`／`一种形状`／`ORACLE-P22-READER-STRENGTH`）
     在对应文件里 `grep -c` 全为 **0**——不先建用例，命令永远零匹配：`node --test` 会印 `pass 1 / fail 0`（假绿），
     `vitest -t` 会印 `22 skipped`（什么都没跑）。
     另核两条既有红（2 条／8 条）改前改后条数不变；不属本卡的红写 owner 与恢复条件，不删断言求绿。
2. **贴卡要点**（作者直接把要点写进聊天，不写文件、不给链接、不给摘要）
   - **输入**：本卡五件事——判定器一句话、七张任务卡各改哪一处、四个动作落在哪一句、九份坏材料是哪九份、三条验收各判什么。
   - **动作**：在聊天里贴 5–8 条要点正文；贴出即交付，**不等确认**（N-043）；有用户独占的决定才另问一次（本卡无）。
   - **产物**：聊天正文 ＋ 任务根 `quality/evidence/build-code/P22/display.md`（贴出时间、正文首句、执行者名）。
   - **完成信号**：每条能独立读懂；有一行专门写「没做／未验／不可用」；读数带命令。
   - **不过长什么样**：只给路径不给件；把「九份坏材料」写成「一组坏材料」而不列九条；
     贴完等确认才继续；把「已全部完成」写在有未验项时；`display.md` 里只有文件名、没有贴出的原文首句。
3. **同源＋异源两路审**（自己派、自己不可代答）
   - **输入**：完整审查材料 `{spec, phase_authorities, phase_index}`——**完整当前 spec、本包新增或改动的 Phase 全文 map、index 正文**；
  **不送整份计划的全部 Phase 全文**（2026-12-03 修订：`wh-review/contracts/build-plan.md` 的 `unit=spec-maker` 已改为「材料范围按本次审的那个包取」）。照旧写「索引所列全部 Phase 全文」会重新构造一个 24 卡负载，既超范围又可能再撞 carrier 上限——这正是上一轮三次被入口拒收的原因。
     不是聊天卡、摘要或裸指针。
   - **动作**：① 同批发两路：同源独立一份（冷读＋对抗并排原件）、异源一份；两路读同一版产物，提交前互不可见，都不继承本实例上下文
     （两路的身份、提交要求与回件形状只在 `skills/wh-review/SKILL.md#author-review-dispatch` 一处，本卡不复写）；
     ② 异源走唯一入口 `node tools/cli/stage-runtime.mjs review --action=record`，input 外壳
     `{request: {stage: "make-decision", review_track: "detail", surface: "unit/spec-maker", materials: {unit: "spec-maker", unit_material, …}}}`；
     `unit_material` 里嵌完整三件，顶层不放 `spec`／`phase_authorities`（放了报 `MATERIAL_FORBIDDEN`）；
     ③ 逐路收回真实原件；任一路真不可用记 `unavailable` ＋ owner ＋ 恢复条件，**不写「跳过」、不写「已审」**，也不拿一路冒两路；
     ④ 逐条 finding 四态处置：改／不改加理由／交 owner／只复验受影响面；改完不重开整卡首审（N-043）。
   - **产物**：任务根 `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路各一份真原件）
     ＋ 处置表 任务根 `quality/reviews/P22-disposition.md`（逐条 finding 四态与窄复验的原 ref）。
   - **完成信号**：两路各有真实结果或真实不可用；每条 finding 有四态处置；旧原件不被覆盖。
   - **不过长什么样**：拿同源冒两路；只给结论不给原件；异源写「跳过」；把空 findings 或「发送成功」当质量通过。
   - **基线实况（不是假设）**：2026-12-03 异源三次被入口拒收——`MATERIAL_INCOMPLETE: post phase index and physical files differ`、
     `MATERIAL_INCOMPLETE: phases/P1-route-choice.md is missing or invalid`、`MATERIAL_FORBIDDEN`（载体上限，当时 1,048,576 字节；
     现为 `skills/wh-review/scripts/review-materials.mjs:251` 的 `4 * 1024 * 1024`）。三次都 `blocked_before_dispatch`、0 provider 调用，
     原件 `quality/reviews/2026-12-03-019…021-make-decision-detail.json`（E-041）。**恢复条件**：上限已提到 4,194,304 字节，
     按同一入口重试一次，仍拒才记 `unavailable`；owner=wh-review 合同 owner（P20）＋lead。
4. **陌生人首步回放**（派没读过卡的人，只给卡与真实输入，记它停在哪一句）
   - **输入**：一张真实卡 `specs/delivery-quality-routing-cost-20261130/phases/P21-writing-skills-one-route.md`
     ＋ 卡内「开始前读什么？」表列出的前三个锚点；不给摘要、不给结论、不给证据目录。
   - **动作**：派一个**没读过被审那张卡、没参与任务 4、也不知道卡是谁写的**新上下文；禁止它读证据目录与其它卡，
     要它按卡走一次并答五件：第一处要读的符号、第一处要改的路径、要跑的那条命令与期望结果、
     卡在哪一句（抄原文）、实际读了哪些卡外文件；**不追问、不补充、不提示**。它还要核两件：回放记录里的 sha 与交付 sha 是否同一值；
     下游那一行写的是哪类角色、独立性怎么保证。
   - **产物**：任务根 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/`（`trace.jsonl` 记首读／首改／命令／停点，
     `result.json` 记 sha 比对与下游角色，`use.json` 同目录）＋ 原答逐字 `face-3/stranger-answer.md`。
   - **完成信号**：能说出首读符号、首改路径与判错动作并交出一小步真实产物；sha 同一值（或卡里写出差异与理由）；
     下游角色在三类允许范围内且写了独立性怎么保证。
   - **不过长什么样**：只问「能不能看懂」；给陌生人看卡外说明或本卡结论；它答不出具体路径与命令却记通过；
     sha 对不上时改判据凑过。
   - **判者**：`p22-judge`（与验收 1、2 同一判者），判这次只读 face-3 原件；本卡三条验收的原件互不代替。
5. **落正本＋对账过期**（交付进仓，不落证据目录；只追加不改旧正文）
   - **动作 1（落正本）**：把「哪几张卡对应哪些需求、新 AC 号是否已登记」追加到材料根 `decision-log.md` 的
  **`decision-log.md` 不在本卡写集**（该文件写主是 P18；索引里四张卡的写入集都不含它）。本卡只交「追加内容 + 原引用」这一件交付物，**落盘由 lead 或 P18 具名写者做**；执行者不得直接改它——否则只能在「跳过必需交付动作」与「越权改共享正本」之间二选一。
     `## 6. 证据索引` 表末（现末行 `E-043`，`grep -c '^| E-' decision-log.md` = 43）——**只追加**，`git diff` 只有新增行。
     四卡与需求的对应已由 `E-037` 一行承载，本卡追加本轮步骤补齐那一行，不重写 E-037。
     三处定稿是 `specs/delivery-quality-routing-cost-20261130/phases/P22-gates-red-on-bad-material.md`、
     `phases/index.md` 的本卡行、以及七张任务卡改的三个机制文件与四份标准；证据目录只放原件，**不放卡的副本**。
   - **动作 2（对账过期）**：把本卡引用的每个共享字面用 `grep`／`wc` 当场重算，逐条写「卡里写的 → 实测 → 命令」：

     | 本卡引用的字面 | 卡里写的 | 实测（基线 `d563c0f1`，2026-12-03） | 命令 |
     | --- | --- | --- | --- |
     | 追踪行红数（「已知预期红」段） | 14 条、owner=lead、时点=本卡执行前 | **0 条**：追踪行已在 `spec.md:838`；该段口径过期，只作历史保留 | `grep -c 'P22卡来源' spec.md` = 1；`run-checks` 实测 `errors=0` |
     | 九份坏材料 | 9 份（现成 8＋第⑤份由 `p22-writer` 造） | 现成 8 份可造；第⑤份**未造**（`quality/evidence/build-code/P22/bad-materials.md` 未生成） | `test -e …/P22/bad-materials.md` |
     | `phase-author-first-card` 整文件 | 「各自退出 0」 | **不可达**：10 条／8 过／2 红 | `node --test tests/contract/phase-author-first-card.test.mjs` |
     | `phase-acceptance-readback` 8 红 | 8 条 | 8 条（22 条／14 过） | `pnpm exec vitest run tests/contract/phase-acceptance-readback.test.mjs` |
     | 本卡规模 | 7 张任务卡、3 条验收、8 个 oracle | 7／3／8 | `grep -c '^### 任务 '`、`grep -c '^### 验收 '`、`grep -o 'ORACLE-P22-[A-Z-]*' \| sort -u \| wc -l` |

     差异写 owner 与落点，已能改的同批改，改不了的登记；发现过期只在聊天里说、不落文件的不算。
   - **产物**：`decision-log.md` 的追加段（材料根）＋ 任务根 `quality/evidence/build-code/P22/reconcile.md`
     （逐条「引用值→实测值→命令→差异结论」）。
   - **完成信号**：每条共享字面有命令、读数与差异结论；过期项有 owner；追加段没动旧正文。
   - **不过长什么样**：只写「已同步」不给命令与读数；「8 红」「14 条」这类数字不算就写；
     改了旧正文（那就不是追加）；`reconcile.md` 里列了五条命令、只跑了两条。

五件的产物都能 `test -e`；下表是判在不在场的清单（基线读数取自 `d563c0f1`）：

| 件 | 产物（仓内路径） | 根 | 基线在场 |
| --- | --- | --- | --- |
| 机械自检 | `quality/evidence/build-code/P22/selfcheck.txt` | 任务 | 未生成，真跑后必须 0 |
| 贴卡要点 | `quality/evidence/build-code/P22/display.md` | 任务 | 未生成 |
| 双路审 | `quality/reviews/<日期>-<序号>-make-decision-detail.json`（两路）＋`quality/reviews/P22-disposition.md` | 任务 | 异源拒绝原件 3 份在场；同源路未生成 |
| 陌生人首步回放 | `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/` | 任务 | 未生成 |
| 落正本＋对账 | `decision-log.md` 的 `## 6. 证据索引` 追加行＋`quality/evidence/build-code/P22/reconcile.md` | 材料／任务 | `E-037` 在场；本卡追加行与 reconcile 未生成 |

## 这一 Phase 怎么验收？

本节是附节，排在任务卡之后。主体只有一件事：**把一组坏材料逐份喂进去，看门或审查红不红、红在哪一件。**
判据不是「加了一条检测器」，也不是命令退 0；口径同「怎么验证？」首段。
三次回放各出各的原件：九份坏材料、读器强度、陌生人按卡真走一步，互不代替。
证据落一个目录、按类型分子目录、共用同一 AC 编号。
「根本没做」长什么样：只跑一条 `grep` 就报门已加、只给一份坏材料就报「一组都抓得住」、只读结论不读停点。

不适用 —— 本卡没有页面与交互交付；写集是机制文件与 `.md`，仓库根无 `apps/`。

### 验收 1：AC-ROUTE-028 九份坏材料逐份喂进去，九份全红且报出缺哪件

- **判据时点**：AC 级九份坏材料逐份喂完后、由 `p22-judge` 判；不晚于 P23 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

> **AC-ROUTE-028 的完整 Task 承接表（第三轮 finding 2）**：本条由本卡全部任务卡合成承担——**T001–T007** 各自的「来源 / FR / AC」都已引用本 AC；AC 级效果（不是单任务效果）由本条三个回放面按卡末 AC-ROUTE-028 的 Done 一次判。读的人沿「AC → 本卡全部任务 → 各自证据」单向可追到底，不需要另建第二张表。


- **怎么验**：`p22-bad-material-feeder` 没写过本卡、没参与任何任务实施。
  在本卡最后变更落盘后，他在同进程 scratch 里造九份坏材料，逐份喂进对应入口，逐份记「红还是绿、红在哪一句、缺哪一件」：
  ①删光正文的卡；
  ②**只留标题的骨架卡**——**在派发／收口入口喂，必须红；草稿保存不判**。
     **2026-12-04 更正**：上一轮我在这里写了「必须带 `status: draft` 标记」——**全仓没有这个标记**
     （`grep -rn "status.*draft" runtime/ tools/` 实测 0 处，只有 `doctor/status/draft` 这些无关词）。
     那是我凭空发明的机制；AGENTS.md 明写「新增机制先登记：职责、真实 consumer、owner、测试、删除条件，
     没有当前消费者的重复控制面不新增」。**所以本条不引入 `status: draft`。**
     **改按仓库已有的东西判**：草稿保存走 `run --action=draft`，它已有 P21 落的自核门
     （首发布豁免、**覆盖发布必须带自核原件**）；「草稿不能当交付」由**派发/收口入口**保证——
     骨架卡（只有标题、无正文）在那里必须被 `phaseTaskProseGaps` 判红并点名缺哪些行。
     两个负例：**(i)** 骨架卡走派发/收口 → 必须红并点名；
     **(ii) 原写「空正文卡走 `run --action=draft` 首次发布 → 放行」实测不成立**（2026-12-04 喂料者实测，
     判者复核认可）：**prose 门先于自核门触发**，骨架卡首次发布也 `exit 1`。
     **所以 (ii) 改为可验的形状**：合法卡首次发布 → `exit 0`（正控）；**同一文件第二次覆盖发布、无自核原件
     → 必须被 `SELFCHECK_MISSING` 拒**（`exit 1`）。这两步合起来才证明「草稿不能无声变成交付」，
     而不是靠一句「首次发布放行」——那句是错的。
     **不做成第二套标记**——那会与自核门重复。

  ③**每格留占位词**——**判空规则必须可执行，不能只说「占位词」（第四轮 finding 4）**：
     **做法必须逐字段取值再判，不能「先删整行再判空」（第五轮 finding 5：
     先丢弃字段行会把携带实际内容的字段一起丢掉，既判不出占位值，又会把合法复用模板文字的正常卡判空）**：
     **(a) 解析**：把每张卡解析成 `{字段名: 字段值}`，**保留每个字段的值**（不删除）；
     机器字段行（`- **X**：` 开头）与非字段的 prose 行都要保下来，只做分类不做丢弃。
     **(b) 值级判据**：对每个**字段值**分别判——值为空、或**去空白后等于该字段的模板占位值**
     （从 `skills/spec-plan/templates/phase-template.md` 取**同名字段**的默认值逐字比对）、
     或值去掉标点后为纯占位词集合成员（如「待定」「TODO」「…」「<...>」），即判该字段「未填」。
     **(c) 判卡**：**只要有任一必填字段判「未填」，就判该卡「占位词」并返回未填的字段名清单**
     （如 `['交付什么','怎么做']`）。
     **模板文字本身不是判空依据**：一个字段的值可以**与模板合法文字相同**，只要它不是模板占位值。
     **三个对照必须都跑**：**(i) 误报对照 A**——一张含**与模板相同合法文字**的正常卡必须**不**被判占位词；
     **(i2) 误报对照 B**——一张**字段有实质内容但 prose 复用模板句**的正常卡同样必须**不**被判占位词；
     **(ii) 真负例**——`taskId` 保留、机器字段齐全、但每格值都是模板占位词的真卡，必须被判占位词。
     **只用字数下限或宽泛关键词判的，判本任务未解决。**

  ④证据全缺的卡；⑤多行验收互相矛盾的材料；⑥缺范围清单或缺基线 commit 的审查请求；
  ⑦缺第 N 件交付的任务材料；⑧只有「清步骤」说明、没有 `trace.jsonl` 的证据；⑨不含原则字节的审查请求。
- **测试数据从哪来**：现成八份由 `tools/cli/check-phase-acceptance.mjs` 与
  `runtime/stage/stage-content-contracts.mjs` 的现有材料改造；第 ⑤ 份由 `p22-writer` 造一份受控样本放
  `quality/evidence/build-code/P22/bad-materials/`；原件只读，坏例只在 scratch 里造。
- **怎样算通过**：九份全部红；每份都报出「缺哪件／哪一句／停在哪一步」；读器输出不出现可被当功能结论的「通过」。
  一份绿即判没解决；只报「缺件」不报缺哪件，同样判没解决。
  下游接受记录：`p22-judge` 据九份判定写出「哪几份判得了、哪几份判不了」的一段，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/consumer-run/`。
- **证据是哪一份**：本条类型是流程／方法，目录 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-1/`。
  `trace.jsonl` 九行各一份坏材料；`result.json` 九份判定；`use.json` 同目录。
- **谁判**：`p22-judge`，未参与写卡与实施的独立判者；只读九份原件与三处入口的当前字节。
- **什么条件停手**：某份红得没有理由（只退非零无输出）时判该份没解决，回对应任务补报文；
  第 ⑤ 份造不出时该份记 `incomplete` 与 owner，其余八份照跑。
- **证明哪几条需求**：N-022、N-023、N-026、N-027、N-038、N-041、N-046、N-048、N-049、N-051、N-054；AC-ROUTE-028。

### 验收 2：AC-ROUTE-028 读器与合成规则可复现，换人算出同一档位

- **判据时点**：AC 级九份坏材料逐份喂完后、由 `p22-judge` 判；不晚于 P23 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p22-calc-a` 与 `p22-calc-b` 是两位互不通信的判者，都没写过本卡、没参与任务 3。
  在本卡最后变更落盘后，两人各拿同一份多行验收材料（三行不同档位、一行冲突），各按 `spec-plan` 的合成规则算一次，
  再各跑一次 `check-phase-acceptance` 并抄下措辞与 exit。
- **测试数据从哪来**：多行材料取 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/multirow.json`
  （由 `p22-writer` 造，三行档位分别为 pass／incomplete／inconsistent）；读器入口是
  `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`，卡取 P21 卡副本。
- **怎样算通过**：两人算出的档位相同（都是 worst）；两人抄下的措辞里都不出现可当功能结论的「通过」，且汇总行含「不代表功能通过」；
  exit 都表达「形状合规、非功能通过」。任一不同即判没解决，不判「谁水平低」。
  下游接受记录：`p22-judge` 据两份结果写「可复现／不可复现」并指到两份原件，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/consumer-run/`。
- **证据是哪一份**：本条类型是流程／方法，目录 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-2/`。
  `calc-a.md` 与 `calc-b.md` 是两人各自的原件；`result.json` 记比对；`use.json` 同目录。
- **谁判**：`p22-judge`，与验收 1 同一判者；判这次只读 face-2 原件，两次独立成立。
- **什么条件停手**：两人算出不同档位时停该规则改动，回 T003 把规则写死；材料只有一行时不判可复现，记 `incomplete`。
- **证明哪几条需求**：N-024、N-026、N-027；AC-ROUTE-028。

### 验收 3：AC-ROUTE-028 陌生人只拿卡与真实输入，真走出第一步并说出停在哪一句

- **判据时点**：AC 级九份坏材料逐份喂完后、由 `p22-judge` 判；不晚于 P23 开工。**判早了判不了，判晚了改不动**（N-027／G-04）；本卡内不存在「要等下游才能判」的验收。

- **怎么验**：`p22-stranger-stepper` 没写过被审的那张卡、没参与本卡任务 4，也不知道卡是谁写的。
  在本卡最后变更落盘后，他只拿一张真实卡（P21 卡）与卡内指针给的真实输入，按卡走一次：
  说出第一处要读的符号、第一处要改的路径、要跑的那条命令，并真的做一小步；走不通就写「停在哪一句」。
  他还要做两件事：核回放记录里的 sha 与交付 sha 是否同一值；核下游那一行写的是哪类角色、独立性怎么保证。
- **测试数据从哪来**：真实卡是 `specs/delivery-quality-routing-cost-20261130/phases/P21-writing-skills-one-route.md`；
  真实输入取该卡「开始前读什么？」表列出的前三个锚点。
  **回放字节必须钉在内容摘要上，不能用 `git rev-parse HEAD` 相等代替（第三轮 finding 5）**：
  同一 HEAD 下未提交的相关文件可以任意变化，甚至先跑旧稿再改定稿也会得到相同 SHA。
  改为：①回放时对**实际交付的那几个文件**逐个算 `shasum -a 256` 并记进原件；
  ②最终交付时再算一次同一批文件的 sha；③**两批 sha 必须逐文件相等**；
  ④若最终提交后相关路径仍有未提交差异（`git status --porcelain -- <paths>` 非空），逐条写出差异与理由，不许只报「HEAD 相同」。
- **怎样算通过**：他能说出首读符号、首改路径与判错动作，并交出一小步的真实产物；
  回放 sha 与交付 sha 同一值（或卡里写出差异与理由）；下游角色在三类允许范围内且写了独立性怎么保证。
  任一件缺即判该次回放没发生；只说「能看懂」不算。
  下游接受记录：`p22-judge` 据这次回放写「走通／卡在哪句」并指到产物，产物在 `consumer-run/`，完整路径
  `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/consumer-run/`。
- **证据是哪一份**：本条类型是技能／文档，目录 `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/face-3/`。
  `trace.jsonl` 记首读、首改、命令与停点；`result.json` 记 sha 比对与下游角色判定；`use.json` 同目录。
- **谁判**：`p22-judge`，与前两次同一判者；判这次只读 face-3 原件。
- **什么条件停手**：卡里首改路径打不开时停该卡，回该卡作者补路径；sha 对不上时判该条验收不合格，不改判据凑过。
- **证明哪几条需求**：N-038、N-039、N-051、N-052；AC-ROUTE-028。

## 派发预算

- **各次派发做什么**：本轮设计由同一作者完成调研、落卡与 finding 处置；卡与索引可读后自派同源一份冷读与对抗，再派一份异源。
- **哪一段与谁并行**：T005 与 T006 写集不重叠可并行；其余串行。**与 P23 串行**：三处方法正文由本卡先写、P23 后接；与 P21 串行（读其当前字节）。
- **超过预算写理由**：九份坏材料若需重造，由 lead 按内核 R1 判并写理由。
- **审查轮次**：三次回放各按内核 R1 一个周期；审查按 Phase 派一次。
- **回读不属于派发预算**：按 `skills/phase-maker/SKILL.md` 的回读契约单列。
- **流程指针**：`skills/spec-maker/SKILL.md#ordinary-package-work`（**12 步，不是 7 步**；意图门在第 1 步、派 spec 写者在第 5 步）。

## 新增验收要贴进 `spec.md`（owner=lead，本卡不改该文件）

```markdown
- [ ] **AC-ROUTE-028**：一组坏材料喂进去，门或审查必须变红并说清缺什么。
  - **需求**：N-022、N-023、N-024、N-026、N-027、N-038、N-039、N-041、N-046、N-048、N-049、
    N-051、N-052、N-054（14 条；N-051／N-052／N-054 待补记）。
  - **通过条件**：九份坏材料全红且报出缺哪件；两人各算同一档位；陌生人按卡真走一步并交出产物。
  - **失败条件**：任一份绿；只报「缺件」不报缺哪件；换人算出不同档位；回件无停点。
  - **反例**：只把「通过」换成「OK」的改动，措辞判据必须仍红。
  - **证据路径**：`quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/`。
```

### 已知预期红：本卡落盘后 `run-checks` 红在哪、谁修、什么时候修

本卡不改 `spec.md`（追踪行由设计步骤另写）。所以本卡落盘、而追踪行未补时，
`node tools/cli/run-checks.mjs --material-root <材料根>` 在本卡上红 **14 条**，全是同一类：
`spec.md Requirement-to-Task Trace` 缺一张含 `P22` 的行，于是 7 张任务卡的 FR/AC 与 7 个 oracle 都报
「no P22 row binding …」或「no P22 row carrying … oracle …」。**修复 owner=lead、时点=本卡执行前。**
把下面这一行原样贴进 `spec.md` 的 Requirement-to-Task Trace 表，这 14 条红即归零，不新增字段：

```markdown
| [P22卡来源](phases/P22-gates-red-on-bad-material.md#phase-P22)：CARD-P22；PRD-P7；N-022、N-023、N-024、N-026、N-027、N-038、N-039、N-041、N-046、N-048、N-049、N-051、N-052、N-054；包 14 D-1…D-10 | FR-ROUTE-017、FR-ROUTE-025 | AC-ROUTE-007、AC-ROUTE-012、AC-ROUTE-028 | P22 | ORACLE-P22-EVIDENCE-ONE-SHAPE、ORACLE-P22-SHELL-RED、ORACLE-P22-STEP-THROUGH（**这三个是真标签**，在 `phase-author-first-card.test.mjs` 里；原写 `ORACLE-P22-BAD-MATERIALS` 是**写卡时自造的**，全仓 0 命中）、ORACLE-P22-SHELL-RED、ORACLE-P22-READER-STRENGTH、ORACLE-P22-MERGE-RULE、ORACLE-P22-STEP-THROUGH、ORACLE-P22-REQUEST-REFUSE、ORACLE-P22-FIVE-GATES、ORACLE-P22-EVIDENCE-ONE-SHAPE | 逐卡决定与首判见本 Phase 卡；AC 新号待登记；current |
```

判法：贴完重跑同一命令，本卡的 14 条红消失；其它卡的红不因此变化。
在这行补上之前，本卡不宣称 `run-checks` 通过，也不把既有红算成本卡覆盖。

**2026-12-03 对账：本段口径已过期，只作历史保留。** 追踪行已在基线 `d563c0f1` 落进 `spec.md:838`（`grep -c 'P22卡来源' spec.md` = 1）；`node tools/cli/run-checks.mjs --material-root "$(pwd)/specs/delivery-quality-routing-cost-20261130"` 实测 `PASS … phase_count=24 task_count=93 errors=0`、末行 `ALL CHECKS PASSED`、exit 0。原来那 14 条是 E-037 记的「追踪行未补」那一轮的口径（当时 `#Appendix A` 未追加）；现在不按 14 条豁免、按实测判，重跑若再出现这 14 条，说明追踪行被删，回 lead 补同一行。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#Appendix A`
- **写入集**（推荐，不校验）：`phases/index.md#execution-index`；完整路径集合见索引行。
- **依赖**：`P21`
- **消费者**：P23 排期作者与 build-code 执行者、P24 作者（读同一措辞）
- **gate_cmd**：`pnpm exec vitest run tests/contract/review-materials-contract.test.mjs`
- **oracle**：ORACLE-P22-EVIDENCE-ONE-SHAPE、ORACLE-P22-SHELL-RED、ORACLE-P22-STEP-THROUGH（**这三个是真标签**，在 `phase-author-first-card.test.mjs` 里；原写 `ORACLE-P22-BAD-MATERIALS` 是**写卡时自造的**，全仓 0 命中）；断言位置=`tests/contract/phase-author-first-card.test.mjs` 的空壳负控与 `tests/contract/review-materials-contract.test.mjs` 的缺件拒绝
- **evidence_path**：planned: `quality/evidence/build-code/P22/acceptance/index.json`；实际原件由未来 append 交回
- **STOP**：`phaseTaskProseGaps` 变宽后历史卡新增非空壳红时回退该条判据；第 ⑤ 份造不出记 `incomplete` 与 owner；
  异源不可用记未执行＋owner＋恢复条件；原失败保留。
- **覆盖 AC**：AC-ROUTE-028
- **Done**：前置（不作完成条件）：`gate_cmd` 退出 0、七张任务卡的门禁命令可读、`run-checks --material-root` 在本卡上 0 条非追踪行红（落卡期 14 条已在基线对账归零：行在 `spec.md:838`，`run-checks` 实测 `errors=0`；见「已知预期红」的对账注）。
  完成条件（只写效果）：三次回放由同一独立判者逐次只读本次原件判过——九份坏材料全红、两人同档位、陌生人真走一步，
  各有原件与下游接受；`spec.md#Appendix A` 的 AC-ROUTE-028 已由 lead 追加（未追加记 `incomplete`，owner=lead）。
  已知基线红（不记成本卡新增覆盖）：`phase-acceptance-readback.test.mjs` 8 红（`575c9f61` 实跑）。

- **AC-ROUTE-028**：incomplete `quality/evidence/build-code/P22/acceptance/AC-ROUTE-028/index.json`（验收 28（一组坏材料喂进去必红）；本卡首判，设计态完成、实现未发生，三次回放与下游接受均未执行；owner=P22 实施者与独立判者；恢复条件＝本卡任务全部落地后按卡内三次回放面各真跑一次，再由没写本卡的人判）
