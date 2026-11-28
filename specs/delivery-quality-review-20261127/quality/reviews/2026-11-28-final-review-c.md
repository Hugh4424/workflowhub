# 终审：P8、P9、P10 三张卡的「根本没做」例子（2026-11-28，review-c）

范围：`phases/P8-execution-enforce.md`、`phases/P9-cost-reflection.md`、`phases/P10-contract-closeout.md` 的验收节与「根本没做」例子。
只判一件事：按同一张卡「怎样算通过／判法」自己推一遍，例子的结果是否真为「不通过」。

口径（沿用同轮 `2026-11-28-final-review-b.md` 的写法，并补 blocked 一项）：

- **不通过**＝判法给出 fail／不合格／判没做／incomplete 之一。
- **通过**＝判法放行或明确记 pass。
- **blocked**＝判法明确说「不会被判不通过」或「不判 pass、待他卡交回」，单列为 blocked，**不算**「判不通过」。
- 例子按字面理解；「例子写了但没有对应判法」按不过记。
- 引文格式「Pn:行号」，均已回查当前文件。

---

## 一、三张卡判定

| 卡 | 判定 | 依据 |
| --- | --- | --- |
| P8 | **过** | 七条验收的例子按卡上判法分别落到 fail 或 incomplete；无一条被明确放行。六行机制表已把「两端接通」改写成「只有一端／未闭环」，但行 5 的「P1 产」与行 6 的「只有生产端」有事实偏差（见第三节）。 |
| P9 | **不过** | 验收 1、2 的例子落到 blocked，卡上明写「照常派发即该子面 blocked」「这个例子目前不会被判不通过」；blocked 不是「判不通过」。验收 3–6 的例子会判 fail／incomplete。 |
| P10 | **过** | 四条验收的例子按判法分别落到不合格／答不出／判不过；20 条缺口抽查 5 条，执行方都是触发时点真正动手的人。 |

---

## 二、P8 逐条验收

| 验收 | 「根本没做」例子（P8 行号） | 卡上判法 | 按判法推出的结果 | 结论 |
| --- | --- | --- | --- | --- |
| 1 接包输入门 | L236：任务根只放空壳 `first-card.md` 和空清单，生产动作一次没跑 | 第 1 步缺清单／五件非零；pre-dispatch 缺首卡拒绝 | fail／incomplete：卡 L217 自认「第 1 步实测缺清单仍 exit 0」，全卡七条记 incomplete；但「两处 consumer 直接拒绝」今天不成立（见下） | 过 |
| 2 派发输入门 | L248：问答批次 0 行，context 里手填四列副本 | dispatch 读 `prior_qa.batch_ref` 原批为空，按整批 0 行退 1、不生成 brief | fail：0 行是具名拒绝条件；坏变体⑦直接钉住读原批 | 过 |
| 3 变更输入门 | L260：只写「已失效」，不标步骤、不写时间、不改受影响首卡 | 检查器缺六标签（含时间）非零；第 1 步停受影响包 | incomplete：卡 L260 明写「当前实测检查器对坏变体仍 exit 0，T024 改退出码前本验收记 incomplete」；不是 fail，但按口径算不通过 | 过 |
| 4 阶段输入门 | L271：阶段卡手写「开发 1 次／审查 1 次／测试 1 次」，无 writer/parser | 卡上手写数与 ledger 总数不符即拒；角色/commit 未建记 incomplete | incomplete：卡 L271 明写「整条只能记 incomplete，不能冒充两端接通」；好变体也只能到 incomplete | 过 |
| 5 收口输入门 | L284：只写一份「已完成」交接，终末证据／成本／风险字段／外置清单／真实使用者都没有 | claims 缺六个必读字段、`task-close` 拒绝 | fail：缺字段是具名拒绝；坏变体①–⑨覆盖 | 过 |
| 6 方法输入门 | L296：Phase 卡只贴「验收通过」，brief 无方法节，review 不答接收侧 | `check-phase-acceptance.mjs` 六件不齐非零；dispatch 拒 brief | incomplete：该读取器当前不存在，卡 L448 记 incomplete、owner＝P7/T019；不是 fail，但按口径算不通过 | 过 |
| 7 重写与端到端 | L309：四份设计件照旧，P8／AC／FR 未登记，端到端用受控夹具跑绿 | `git diff` 对写入集；声明-only 负控；`run-checks` 非零 | fail：AC／FR 未登记与 diff 对不上都触发判不过；声明-only 负控仍通过也判不过 | 过 |

### P8 六行机制表逐行事实（L157–L173）

| 行 | 卡上「两端接通」 | 现在的事实 |
| --- | --- | --- |
| 行 4 | 「分母口径（15 处）；不是单链」 | 不是两端声明；它回答的是分母，不是 producer／consumer 对。15 处另有 L132–L148 的表。 |
| 行 5 | 「只有消费端（P1 产；T023 读）」 | T023 不产为真（P8:505）。四列生产文本在 `workflows/make-decision/SKILL.md:254` 与 `skills/talk-with-zhipeng/SKILL.md:279`；P1 卡全文 0 命中「问答四列」，P1/T003（P1:767）只写包条目，不产四列。因此「P1 产」没有 P1 Task 支撑，只是既有技能文本；T023 的消费面也未实现。 |
| 行 6 | 「只有生产端（检查器非零未实现）」 | 消费端非零不存在：`tools/cli/check-stage-steps.mjs:2859` 明写「失效行缺口（只进报告，不改退出码）」；`GAP_CODE_EXIT`（同文件 :985–:990）没有失效码；`check-decision-log-chain.mjs` 全文无「失效」逻辑；`INVALIDATION_FIELDS`（:329）是「标注人、修改权、理由、新依据、受影响位置、接手人」，**没有「时间」**。生产端也缺「时间」，所以「只有生产端」并不完整。 |
| 行 7 | 「卡面两端（safe-write 产逐条记录；claims/task-close 读；未跑）」 | `appendRecord` 每次新建不可变 JSON，卡上「逐条记录」与函数语义一致；坏变体③已改成「目录不存在、连 `none.json` 都没有」，不再与空清单合法形冲突。两端都只在卡面，未跑。 |
| 行 8 | 「未闭环（总数可从 ledger 读；角色/commit 无 writer/parser）」 | `record-phase-dispatch.mjs`、`readPhaseDispatch`、`phaseDispatchGaps` 全仓 0 命中，已删；`subagent_dispatches` 在 `tests/acceptance/card-09-session-ledger.mjs:75` 可读。行 8 成立。但 P8:60 的承接判定写「P8 全责：阶段卡读回、阶段收口强制与计数账本都归 P8」，与 T025（P8:577）「writer/parser 未建、整条 incomplete」有张力。 |
| 行 12 | 「只有消费端（P7/T019 读取器未交付）」 | `tools/cli/check-phase-acceptance.mjs` 不存在；P7/T019 未交付。P8 的 T027/T028 消费面也只是计划，未实现。 |

### P8 不过项

无（按本报告口径）。以下是不过项的 caveat，不翻成 pass：

1. 验收 1 的「第 1 步读不到真实五件就非零」今天不成立：实跑 `check-stage-steps --stage=build-plan --step=1` 在缺收敛清单时 exit 0，输出「收敛清单指针未取得」「失效行缺口只进报告」。卡 L217 已自认这一点，靠「七条全部记 incomplete」落不通过，不是靠它自己写的「consumer 直接拒绝」。
2. 验收 1 的「pre-dispatch 读不到首卡」对「空壳 `first-card.md`」不成立：`stage-runtime` 的 pre-dispatch readiness 读的是 Phase 卡的就绪表，`grep` 首卡 0 命中；空壳文件在，读得到。
3. 验收 3 的「检查器缺六标签（含时间）非零」不是现有代码事实：现有 `INVALIDATION_FIELDS` 没有「时间」，且失效缺口只进报告；它靠「记 incomplete」落不通过，不是靠非零。
4. 验收 4 的「ledger 总数对不上」不保证发生；好变体也只能到 incomplete，该条没有可通过路径。
5. 验收 6 的「`check-phase-acceptance.mjs` 六件不齐非零」依赖一个不存在的读取器；它靠「未交付记 incomplete」落不通过。

---

## 三、P9 逐条验收

| 验收 | 「根本没做」例子（P9 行号） | 卡上判法 | 按判法推出的结果 | 结论 |
| --- | --- | --- | --- | --- |
| 1 单元复盘进派发 | L327：一个单元记录都没写，下一单元照常派发，brief 没有「上一单元复盘」节 | P8/T023 缺记录退 `UNIT_REFLECTION_MISSING` 且不生成 brief；P9 记录/步骤声明/store 也读不到 | **blocked**：卡 L327 明写「照常派发即该子面 blocked，不能判 pass」；P8/T023 未交时 brief 端到端 blocked（L171、L187、L191）。P9 侧无记录会使 V1-1 的 store 读回失败，但例子主句的结果是 blocked，不是「判不通过」 | **不过** |
| 2 阶段复盘进交接 | L328：没有 `spec_analyze`、没有单元记录，但交接仍被 `appendRecord` 写出 | `readStageReflection` 缺记录抛 `STAGE_REFLECTION_MISSING`；发布拒发记 blocked | **blocked**：卡 L328 逐字写「当前 `appendRecord` 无内容门，P9 没有发布入口；这个例子**目前不会**被判不通过，所以子面 2 记 blocked owner=lead，不判 pass」。这是卡自己承认例子不会判不通过 | **不过** |
| 3 成本账本 | L329：没有 `main-agent-cost.md`，`--record` 仍 exit 0 或写一行占位数字 | 缺账本应退 `COST_LEDGER_MISSING`；无真实 from/until 与六项数字不算 | incomplete／不合格：无账本时 V3-1、V3-2、V3-3 全无，V3-4 交接成本行也拒；写占位数字按 V3-3 不合格。但「`--record` 缺账本退 `COST_LEDGER_MISSING`」不是该命令的事实：该拒绝在交接成本行 V3-4，不在 `--record`（`measure-main-agent-cost.mjs:699` 的 `recordMeasurement` 有 `--start-ref` 会建账本并 exit 0） | 过 |
| 4 build-code 收口 | L330：收口步骤没有 `completion_evidence` 指针，`check-stage-steps` 仍报该步 present | 四阶段收口必须读到 handoff；读不到具名失败 | fail：V4-4 逐字「缺指针、坏 sha256、只给 `task_original_ref` 三个负例都被 `check-stage-steps` 判失败，并点名该步骤；报 present 即不合格」 | 过 |
| 5 执行时证据 | L331：只给 `ref`/`sha256`，没有收据 JSON 或收据缺 `argv`/`cwd`/`exit_code`/`started_at`，`verifyStepEvidence` 仍通过 | P9 可判的一半必须退 `STEP_EVIDENCE_RECEIPT_INCOMPLETE` | fail：V5-1／V5-2 具名拒绝；缺任一字段即 `STEP_EVIDENCE_RECEIPT_INCOMPLETE` | 过 |
| 6 写卡三原件 | L332：一张卡没有目标失败、样本读取、写集冲突三份原件，也没有成对件，写卡门仍放行 | `readAuthoringOriginals`/`verifyProblemPair` 必须退 `AUTHORING_EVIDENCE_BACKFILLED`/`PAIR_NOT_ADJACENT` | fail／incomplete：V6-1 缺一份即判不合格；V6-2 回填负例必须被拒；没有真实写卡现场时记 incomplete | 过 |

### P9 第 8 行是否诚实标未闭环

是。三处逐字：

- L44：`skills/stage-handoff/SKILL.md` 第 8 行「只改合同，**不能保证**缺复盘时交接发不出去」。
- L202：「真实发布仍可 `appendRecord` 直写，这一步只能证 reader 拒绝，不能证发布拒发；发布拒发记 blocked owner=`lead`」。
- L328：「当前 `appendRecord` 无内容门，P9 没有发布入口；这个例子**目前不会**被判不通过……记 blocked，不判 pass」。

卡上没有再声称「缺复盘就发不出去」。

### P9 五条 blocked 的 owner 与恢复条件（L411–L417）

| 子面 | owner | 恢复条件／未交时 |
| --- | --- | --- |
| 单元复盘→派发 | P8/T023（已确认承接） | 交 `unit_reflection` 进 `REQUIRED`、`dispatch_id`、`verifyUnitReflection`/`renderUnitReflection`、`p8-unit-reflection-dispatch.test.mjs`；未交子面 1 blocked。 |
| 阶段复盘→交接 | `lead` 指派 stage-runtime/safe-write 写主 | 五项：`run` 映射加 `handoff`、`assertStageReflection` 自由函数、发布入口先断言再 `appendRecord`、`spec_analyze` 七项生产者、零单元冲突定一处；未交子面 2 blocked，owner=`lead`。 |
| build-code 收口 | P9 写 `steps.json`；P8/P10 读者未确认 | `completion_evidence` 指向 `quality/evidence/p9/build-code-handoff.json`；未交子面 4 blocked，待 P8/P10 读者确认。 |
| 声明步证据 | P8/T023（`dispatch_id`，已确认）；P7（收据时刻与门，未确认） | P9 只校 `argv`/`cwd`/`exit_code`/`started_at`；`written_at` 待 P7 确认；未交子面 5 blocked。 |
| 写卡三原件 | 未承接，待 P8/P10 确认（P-012） | 建议 `phase-maker`/`phase-template` 读 `steps.json` 的三原件/成对件；未交子面 6 blocked。 |

五条都写了 owner 与「未交时 blocked」；恢复条件最具体的是子面 2 的五项，其余是「P8/T023 交回」「P7 确认」「P8/P10 确认」。没有一条写成「有人会补」。

### P9 不过项

- **验收 1 不过**：例子主句的结果是 blocked（L327），不是 fail／不合格／判没做／incomplete；P8/T023 未交时 brief 端到端 blocked，卡自己写「不能判 pass」。
- **验收 2 不过**：卡逐字写「这个例子目前不会被判不通过」（L328）。`appendRecord` 无内容门、P9 没有发布入口，所以「交接仍被写出」在 P9 可判的范围内会放行；blocked 不是「判不通过」。
- 验收 3 仍有措辞偏差（`--record` 缺账本不退 `COST_LEDGER_MISSING`），但按整条 V3-1／V3-4 仍判不通过，故记过；这一偏差不翻成 pass。

---

## 四、P10 逐条验收

| 验收 | 「根本没做」例子（P10 行号） | 卡上判法 | 按判法推出的结果 | 结论 |
| --- | --- | --- | --- | --- |
| 1 三字段 | L375：三项只写进 `surfaces[...].semantic_fields`，就宣称材料合同加了 | `reviewRuleFor('build-code',null,'terminal').required` 必须含三项；审查包只按 required∪optional 放行 | fail：`reviewRuleFor(...).required` 今天是 `["changed_files","implementation_assessment","test_context","open_risks","review_instructions"]`，不含三项；`semantic_fields` 不进 required，审查包不读它 | 过 |
| 2 六列与 `unobtained` | L397：六行只写「已读」，`unobtained` 三键空字符串或 `provider: 相关人` | 读者逐列答 `read_by`/`ref`；`unobtained` 空值或角色名判不合格 | fail：六列只有「已读」答不出 `read_by`/`ref`；空值／角色名按「未取得未写」判不合格；两半都写在 L389–L392 的通过条件里 | 过 |
| 3 事实源与十槽 | L422：五个事实与十槽只写在本卡，`spec.md` 一个字没动 | 读者读 `spec.md` 新节；`spec.md` 只能有事实源节与指针、不得有 25 行副本 | fail：`spec.md` 无节则读者按节名打不开；复制 25 行则触发 L414–L415 的「第二份正本」判不过 | 过 |
| 4 二十五行读回 | L449：读者只核「25 行都有字」，补字段行一律判成立，不打开落点文件、不判坏副本 | 5 行抽样各带命令与输出；补字段行在真实文件读到字段；三份坏副本判不合格 | fail：只数「有字」三条都不满足；卡 L435–L437 逐条要求，L449 明写「判者必须判不过」 | 过 |

### P10 二十条缺口的「谁」抽查 5 条（L319–L340）

| 行 | 卡上执行方 | 触发时点 | 是否真正动手的人 |
| --- | --- | --- | --- |
| R02 | 当次编辑 `spec.md` 的作者（补件提供者＝spec owner） | 下一次该文件被编辑时 | 是；不是「有人」 |
| R08 | 当次写 `phases/index.md` 三链验收行的作者 | 下一次该行出现时 | 是 |
| R09 | 当次 `build-plan` 第 6 步写首卡的作者 | 下一次写首卡之前 | 是 |
| R20 | 当次 build-code 入口读四合同的作者 | 下一次入口读四合同时 | 是 |
| R23 | 当次写 build-code 收口 facts 行的作者 | 下一次 `run --action=execute` 写收口行时 | 是 |

20 行逐行都有「当次＋具体步骤／动作的作者、执行者、派出者、提交者或末验者」，没有把「有人」「读者」「相关方」当执行方。抽查 5 条与卡上建议的 R02、R08、R09、R20、R23 同。

### P10 不过项

无。

---

## 五、未核与限制

- 未执行 P8／P9／P10 的夹具、坏变体与真实收口；只读卡、判法、当前代码与任务根现状。
- 未核 P9 的 `SPEC` 级 RED/GREEN 是否真实跑过；本报告只判「例子按判法会得到什么」。
- 未核 P10 的 T038 读回件与三份坏副本是否真实存在；只判例子与判法是否自洽。
