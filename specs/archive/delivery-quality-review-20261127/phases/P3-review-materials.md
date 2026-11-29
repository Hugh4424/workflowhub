agent: p3-redesign
dispatched_at: 2026-11-28T12:16:51+08:00
designer: p3-redesign

# Phase P3 — 八种审查收进一处，八处只留差异与指针

本文件写给 Phase 3 实施者、独立审查者、独立测试者与 Phase 4 接手者。
读完应能找到八种审查的提示词、标准、八处差异与验收恢复。
审查标准的家是 `skills/wh-review/SKILL.md`；本卡只写这个家的增量。
FR 是功能需求编号，AC 是验收判据编号。
UI 是用户界面，OCR 是外部代码审查工具，JSON 是数据格式。
工作树根是 `/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-review-20261127`。
材料根是其下 `specs/delivery-quality-review-20261127`。
任务根是 `/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/`
下的 `delivery-quality-review-20261127`。
下文 `quality/` 路径相对任务根，代码与测试路径相对工作树根。
`spec.md`、`decision-log.md` 与 `phases/` 相对材料根。

## 哪些节必须写，哪些可以省？

本卡保留八种审查标准、八处差异、任务与验收所需正文。
最终验收专节不适用，因为 Phase 6 才是唯一末验收 Phase。

| 二级节 | 状态 | 本卡落点 |
| --- | --- | --- |
| 这一 Phase 交出什么？ | written | 一处标准、八处指针、材料面与输入边界 |
| 本 Phase 服务哪些需求与意图？ | written | 三张包表四列、24 行需求与意图 |
| 这一 Phase 怎么验收？ | written | 四条验收，每条六件 |
| 为什么现在做，依据是什么？ | written | 原话、包表、盘点与规格 |
| 开始前读什么？ | written | 上游供件、八处现状与真实接缝 |
| 每个文件由谁改，先做什么？ | written | 精确路径、唯一写主与顺序 |
| 怎么验证？ | written | 目标 RED/GREEN、负例与回滚 |
| 下一消费者拿什么继续？ | written | Phase 4 与 Phase 6 的原件 |
| 八个审查面各自看什么？ | written | 共用十一问、五项标准与八面差异 |
| 每张任务卡怎么写？ | written | T005、T006 与 T015 完整卡 |
| 机器字段（校验器用，人可跳过） | written | 文件级合同 |
| 派发预算 | written | 写卡与实施的角色边界 |
| 验收 Phase 才能做的检查 | not-applicable | 唯一末验收归 Phase 6，本节删除 |

## 这一 Phase 交出什么？

打开 wh-review 就能读到八种审查共用的一套问题与标准；
八处只声明自己是哪一面，并指向它，不再各写一套。

- **本 Phase 结果**：八种审查的提示词与标准收进 wh-review 一处；
  四个阶段与四个单元只留各自差异、身份声明与指针；
  `stage-materials.json` 新增 `unit/card` 与 `unit/section` 两个面；
  审查输入只给所属包意图与当前阶段或单元材料。
  对应原问题/FR：FR-REVIEW-001、FR-REVIEW-002、FR-REVIEW-003。
- **为什么这条能解决**：现在八处各写一套问法与标准，
  改一处其余不变；把标准收进一处后，质量只有一处可改、可管、可追。
  八处只交身份与差异，审查对象仍由各面自己的材料决定。
  若只收标准不改八处，八处仍各写一套；若只改八处不收标准，
  下次改标准仍要改八处。两者必须同批。
- **非目标**：不定义审查次数、轮次上限、角色并发与内核升版。
  这些归 Phase 4；本卡只留唯一落点，不写具体上限。
  不新增公共命令、runtime 面、持久对象或第二套审查记录。
  不改 `spec.md`、`decision-log.md`、其它 Phase 卡与代码行为。
- **改动前**：wh-review 是材料包 producer，不是标准的家；
  对抗、单元层异源、OCR、证据落盘说法与结果卡五块缺失或散落；
  四阶段有 16 处指针但各写一套问句；四单元 0 处指针、全内联；
  审查第一句常是格式与字段，不是意图兑现；
  一处审查包可内联整份日志、规格、六卡与全量索引。
- **改动后**：wh-review 有共用十一问、五项通用标准、八面差异、
  删后的干净正文、结果卡与修复卡；八处只留身份、差异与指针；
  单元面有独立材料合同；审查输入有明确上限。
- **与相邻 Phase 的边界**：P1 交意图，P2 交 dispatch 当前字节；
  本 Phase 交审查标准、材料面与八处接线；
  Phase 4 在本卡交回件上写次数、轮次与角色。
- **主要风险**：删重复时误删完成边界，或八处只写指针不写差异。
  选中路径是先搬保护句再删、每处保留自己的四件重点；
  替代路径是只删不搬，代价是审查失去完成约束，因此不选。
- **下一步**：Phase 4 的同一共享写主重读本卡交回的技能段，
  再写次数口径；P6/T013 重读 wh-review 后再改两卡所在节。
- **动手前必读**：`decision-log.md#p3`、`#p5`、`#p11`；
  `quality/evidence/research/2026-11-27-004-wh-review-inventory.md`；
  `skills/wh-review/SKILL.md`；`runtime/review/stage-materials.json`；
  `skills/wh-review/scripts/review-materials.mjs` 的
  `buildReviewMaterials`、`stageReviewFocus`、`validateMaterialAllowlist`；
  `skills/decision-maker/scripts/dispatch.mjs` 的 `reviewer`。
- **未决事实**：P1/P2 实施供件尚未交回；真实 provider 是否可用不预设。
  四单元当前问句的精确行号会随实施漂移，以节名与符号定位。

### 开工就绪表

开发只在 P1/P2 原件交回、共享写主明确且目标测试可执行后开工。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | p3-git.output | 机器 | P3 写主 |
| `node --version` | 0 | p3-node.output | 机器 | P3 写主 |
| 人读 P1/P2 的下一消费者 | 可回读 | p3/upstream-readback.md | 人 | 主会话 |
| 人读确认共享写主 | 同一会话 | p3/shared-writer.md | 人 | 主会话 |
| 首卡公开入口 | 读到 step 6 与技能指针 | p3-first-card-readback.md | 人 | 计划负责人 |

证据列均相对 `quality/tests/` 或 `quality/evidence/`，
实施者按真实任务根补全前缀；示例不证明已执行。
首卡公开入口命令如下，执行前替换任务根、材料根与真实 HEAD：

```bash
node tools/cli/check-stage-steps.mjs --stage=build-plan --step=6 --card \
  --task-path=<任务根> --material-root=<材料根> \
  --commit=<真实 HEAD>
```

## 本 Phase 服务哪些需求与意图？

原句与意图逐字抄包表两列，来源写包锚点；编号按包表行序。
不承接的行也列，最后一列写明归哪张卡。

| 需求编号 | 需求原句 | 来源 | 意图翻译 |
| --- | --- | --- | --- |
| 包3-1 | 审查的流程、标准、派发记录、结果输出，全部收进 wh-review 一处 | `decision-log.md#p3` | 现在八处各写一套，改一处其余不变。要统一管质量，得先有一处能叫「审查的家」。 |
| 包3-2 | wh-review 记两层：通用的审查标准（所有审查共用）＋各阶段各单元不同的重点 | `decision-log.md#p3` | 通用标准写八遍一定走形；不同重点不分开登记，就会有人拿文档审查的问法去审代码。 |
| 包3-3 | 补上对抗性审查、单元层异源审查、OCR 审查三块，现在它们散在别处或根本没有 | `decision-log.md#p3` | 这三块正是「审不出建设性意见」的高发处；散在别处就没人统一改进它们。 |
| 包3-4 | 删掉写了没人读的内容：UI 六问整节、包级覆盖镜头、被覆盖的 Input 节、两处逐字重复的自证句、与别处重复的来源与依赖段 | `decision-log.md#p3` | 标准里混着没人执行的段落，读的人就分不清哪条是真的。删掉它们不损失任何能力——它们现在就没有消费者。 |
| 包3-5 | 加「审查结果卡」：状态、谁审的、按路发现数、读到/没读到、失败路与错误码、原件在哪 | `decision-log.md#p3` | 现在审查完只有一堆 JSON 和 .output 文件，你要判断这次审得怎么样得自己去翻。 |
| 包3-6 | 修完之后再出一张卡：关键缺陷 + 用大白话讲怎么修的 | `decision-log.md#p3` | 你上次就是从我的修复里看出「过度工程化」。只给 diff 你看不出思路；给一句话说清改了什么、为什么这么改，你才判得了合不合理。 |
| 包3-7 | 八处调用 wh-review 时，把「我现在是哪个阶段／哪个单元」告诉它，由 wh-review 自己决定这一次该审什么 | `decision-log.md#p3` | 审查质量的差异该由 wh-review 一处管。让八处各写「我这一处有什么不同」，等于把审查质量又分散回八处——换个地方的同一个老问题。八处只负责说清「我是谁、我给什么材料」。 |
| 包3-8 | 四支技能里现在 0 处指向 wh-review，要改成「调用时声明自己是哪个单元」 | `decision-log.md#p3` | 单元审查是「审不出建设性意见」抱怨最集中的地方（每包、每任务、每 Phase 都审一次），它现在完全在 wh-review 之外。改成只声明身份、不自己写标准。 |
| 包3-9 | 每次派发的必答问题总数不得超过现在这十一问；超了必须合并或删掉旧问 | `decision-log.md#p3` | 现在不是问得少，是问得散到没人答完。新增必答而不减旧问，审查者只会挑着答。 |
| 包3-10 | 字段、编号、计数这类意见不进审查结论 | `decision-log.md#p3` | 它们该由脚本抓。让审查者抓，等于把判断力花在机器更擅长的事上。 |
| 包3-11 | 逐包、逐任务、逐 Phase 的审查只发生在四支技能里，不在阶段审查里 | `decision-log.md#p3` | 阶段审查看整阶段，单元审查看单个单元——两者不是粗细关系，是对象不同。 |
| 包3-12 | 八种审查的审查方式与问题统一调整，不保留 A 路 B 路这类固定两路分法 | `decision-log.md#p3` | 两路本身是新加的一致性开销；用户要的是同一套问题和标准覆盖八处，不是再分院派。 |
| 包3-13 | 审查先读所属包的意图翻译，判方案是否兑现意图；只判字段、编号、齐备不算审过 | `decision-log.md#p3` | 审查的第一句话必须是「你要的结果兑现了没有、差在哪、谁吃亏」，不是格式对不对 |
| 包5-1 | 六个审查面都要带意图翻译与原则核对结论 | `decision-log.md#p5` | 审查判兑现，先得有承诺可对；没有承诺它只能判形式 |
| 包5-2 | 细节、计划、代码三面要有一行一条的「意图→交付→证据→谁看」对账位 | `decision-log.md#p5` | 只给意图不够，审查还得知道每条落在哪个交付、谁读、删掉哪条会红 |
| 包5-3 | 代码两处不能再把需求文本丢掉 | `decision-log.md#p5` | 现在传进去就被静默丢弃，等于代码审查永远看不到你要什么 |
| 包5-4 | 让材料真的送进去：装配入口与未声明键的丢弃行为要一起改 | `decision-log.md#p5` | 只改清单声明，等于「要求有」，但装配那头还在丢。丢的时候只打一行警告就删掉——这种失败最坏：不报错，所以没人知道它没看见。 |
| 包5-5 | 缺材料记「看不全」，不许记通过 | `decision-log.md#p5` | 「没送到」和「送到了没问题」必须分开，否则缺失会被当成合格 |
| 包11-1 | 审查者只拿卡、原文三件与六列、上下文包；执行者的调研与设计原件不进审查输入 | `decision-log.md#p11` | 给了推演，它就去审推演。不给他推演，它才会自己去读原件、判方案。而且每多一份材料就多一份成本。 |
| 包11-2 | 一个单元的审查只做一次 | `decision-log.md#p11` | 重复看同一批东西不产生新意见，只产生等待。这一次要的是「换个角度判一次」，不是「再多看一遍」。（不承接：归 P4/T007） |
| 包11-3 | 只有出现阻塞级问题，才加一次同源对抗性二次验证 | `decision-log.md#p11` | 严重问题值得第二眼，一般问题不值得。不加这个限制，重做一轮就再派一对，最后变成四五趟。（不承接：归 P4/T007） |
| 包11-4 | 异源审查每个单元最多一次，写死上限 | `decision-log.md#p11` | 现在只写「可另起一次」，没说上限。不写死，每次重做都会再派一次。（不承接：归 P4/T007） |
| 包11-5 | 次数上限写进共用规则一处，不写在每个单元技能里各一份 | `decision-log.md#p11` | 现在每个技能各写一遍「两轮封顶」。改一处其余不变，八处会越走越远。（不承接：归 P4/T007） |
| 包11-6 | 审查输入只给所属包条目的意图与当前单元材料，不内联整份日志、规格、六卡与全量索引 | `decision-log.md#p11` | 材料越大越贵也越糊；审查者该对着意图判，不该在海量正文里找重点。 |

### 七行部分兑现怎么处置？

| 行 | 处置 | 真动作或 owner |
| --- | --- | --- |
| 包3-1 | 部分：只引用 producer | 记录由 `review-record-route` 保存，P3 不改；验收 1 核本次 `facts.jsonl` stage row |
| 包3-3 | 部分真动作 | 对抗由两次真实审查覆盖；异源 provider 未取得记 unavailable；OCR 归 P4/P6 |
| 包3-6 | 补真动作 | 本 Phase 真实修复才出修复卡；无修复记 N/A 与原因，坏件 A 只作样例 |
| 包3-8 | 未兑现 | 真实单元调用首次在 P4；本卡只写声明，owner P4 |
| 包3-10 | 补真动作 | 坏件 A 塞字段/编号缺陷；真实审查不得把它当 finding |
| 包3-11 | 部分真动作 | 四阶段面加「不归本面」行；真实单元审查归 P4，本卡只判行在场 |
| 包5-2 | 补真动作 | 交付方按包5-2 填「意图→交付→证据→谁看」四列与「删掉哪条会红」一句；验收 2 判材料是否送到、读回实际填了什么，**不判是否填满**（U-018 已否掉「留空报看不全」） |

## 这一 Phase 怎么验收？

四条验收，每条写六件：怎么验、数据从哪来、怎样算通过、
证据是哪一份、谁判、什么条件停手。
只判「文件里有这句话」「数到几个标题」或「产物存在」都不算通过；
命令退出 0 但零输出，同样不算通过。
外部审查等待单列，不混入活动成本。
四条验收共用两份真实审查原件与八份建包包清单；
不重复跑真实审查；provider 次数与等待按实际记录；
超软预算写理由与批准来源。

- `acceptance_cost_total=115 active_min`。
- `phase_budget={soft_min:115,hard_min:230,source:provisional}`。

非 UI 不适用：写集只有方法、合同、JSON、脚本与测试，
没有页面、路由、组件、样式或浏览器可见行为。

### 验收 1：标准整理对了，第一句判意图兑现

对应 AC-REVIEW-001；判 wh-review 八面标准与两面真实审查。

- **八面各能不能真跑**：
  - make-decision/detail：能跑，本卡跑真实审查。
  - build-plan：能跑，本卡跑真实审查。
  - make-decision/direction：有旧 record 2026-11-27-007（partial），
    但 P1 卡没有该面 Task；本卡不跑，承接与未闭合分面见验收 4 的表。
  - build-prd：本任务无 PRD，跑不了；本卡不跑，承接与未闭合分面见验收 4 的表。
  - build-code/phase：P3 无 diff，跑不了；本卡不跑，未承接，
    候选 owner＝`lead`（在 P7–P10 中指定首个产出代码 diff 的 Phase）。
  - build-code/terminal：同上；本卡不跑，未承接，候选 owner＝`lead`。
  - unit/card、unit/section：首次单元真实派发与审查在 P4/T008；
    本卡不跑，承接归 P4/T008（本次派发的单元类型只覆盖其中一面）。
  - 口径：有具名 Task 的写「承接＝X」；没有具名 Task 的写
    「未承接，待 X 补 Task」，不把待补写成已承接。
    这六处没跑真实审查，AC-REVIEW-001 对应分面一律记 incomplete。
  对抗由两面真实审查覆盖；异源 provider 未取得记 unavailable；
  OCR 无代码，未跑，记 incomplete 并见验收 4 的承接表。
- **怎么验**：真跑两面，不读文件充数。
  1. make-decision/detail：`p3-intent-review` 用坏件 A 走
     `node tools/cli/stage-runtime.mjs review --action=record`，
     stage=make-decision、review_track=detail。
  2. build-plan：同一审查者走同一入口，stage=build-plan；
     请求体只带 `activation_cohort: "post"`；清单里的 `profiles.post`
     由它派生，请求体不另写 profile 字段。
     必填 `decision_baseline`（decision-log）、
     `draft_spec`（spec）、`acceptance_criteria`（spec Appendix A）、
     `phase_authorities`（phases/P*.md 正文）、
     `phase_index`（phases/index.md）；缺一个即 MATERIAL_MISSING。
     这五项是 `profiles.post` 的既有必填输入，不是意图位；
     意图翻译位与原则核对结论位**不在** required 里（见 T006 动作）。
  其余六面只读合同与生成指令；不跑真实审查，
  也不由「指令含这句话」冒充真实行为。
- **测试数据从哪来**：坏件 A 由 `p3-bad-intent-maker` 造；
  字段齐但故意不兑现一条意图；另塞一个字段/编号缺陷。
  坏件 B 只报字段却判通过。两份头部各写标记。
- **怎样算通过**：
  两面真实审查第一句都判「你要的结果兑现了没有、差在哪、谁吃亏」；
  只写「整体不错」不算；第一句是格式、编号或齐备算没通过。
  坏件 A 的字段/编号缺陷不得进 finding；进了即把机器活当判断。
  两次执行后，本次 `facts.jsonl` stage row 有 `review_origin` 与
  `review_result_ref`；记录文件只是原件，不是许可证；
  旧 record 不能顶本轮，证据列必须标「本次执行产生」。
  坏输出必须判 reject；判 pass 即规则没接上。
  其余六面只判合同与身份声明可读，不判指令句子；
  也不判真实行为；
  卡上必须写明这六面本 Phase 不跑，别把指令当证据。
  结果卡由两面真实审查交付；修复卡只在本 Phase 真实修复时出；
  坏件 A 只作格式样例，没有真实修复就记 N/A 与原因。
- **证据**：本次执行产生的两份阶段审查原件、
  本次 facts.jsonl stage row 的 review_result_ref、
  坏件 A/B、两面结果卡、修复卡或 N/A 说明、
  六面合同与指令读回。
- **谁判**：`p3-intent-acceptance-reader` 判两面第一句、坏输出、
  字段缺陷与记录；`p3-standard-reader` 复述八面标准。
  两人都没造件、没执行审查、没参与写作。
- **什么条件停手**：任一面第一句不合格、坏输出判 pass、
  字段缺陷进 finding、记录缺、或六面被当成真实行为时停。
  回 T005 改标准与指令，用同一请求重跑，不换判者求过。
- **根本没做**：只写「第一句判意图」但一场真实审查都没跑，
  或只跑 make-decision/detail 一面，或拿「指令含这句话」当证据；
  这些一律不通过。

### 验收 2：八个材料面收到原话与意图，缺料记看不全

对应 AC-REVIEW-002；判的是材料面与缺料口径。

- **怎么验**：建包命令，不是真实 provider 审查。
  用 `buildReviewMaterials` 或既有建包测试入口，
  八个材料面各建一次包；代码两面用既有测试夹具 diff，
  不新造代码。面清单按 `runtime/review/stage-materials.json`
  现有六个阶段面：
  `make-decision/direction`、`make-decision/detail`、
  `build-plan`、`build-prd`、`build-code/phase`、
  `build-code/terminal`；另加两个单元面 `unit/card`、`unit/section`。
  每面一份请求，落 `quality/evidence/p3/faces/request-<面>.json`；
  同一面再删一个可选键重放一次。
  键齐不算送到：每面还要**打开包里实际送达的原话与意图正文**，
  核三件——非空串、属于该面所属包、与 `decision-log.md#p5` 包表原文逐字一致；
  再核该面的生成指令首条要求先判原意（只看要求在不在，不判模型是否照做）。
  计划面有两种规则块：`build-plan` 基规则与 `build-plan.profiles.post`
  （`activation_cohort=post` 才派生），两块各跑一次。
  另加一个「键齐但正文错指」反例：原话键在场、内容换成别的包或空串，
  必须按缺料失败，不得因为键名齐全就判送到。
- **测试数据从哪来**：原话与意图取 `decision-log.md#p5` 包表两列，是仓内真实件。
  缺料那份由 `p3-material-tester` 从同一请求删掉一个可选键生成，
  落 `quality/evidence/p3/faces/request-<面>-missing.json`。
  正文错指反例由同一人把某面请求里的原话换成别的包那一行（键不动），
  落 `quality/evidence/p3/faces/request-<面>-wrong-body.json`。
- **怎样算通过**：
  八个材料面建出的包清单与允许键逐键对得上，多一个或少一个都算失败。
  代码两面 `build-code/phase` 与 `build-code/terminal` 清单里有
  原话与意图两键。指令首条不进入本条判据；
  第一句行为由验收 1 的两面真实审查判。
  `unit/card` 按卡收材料，`unit/section` 按节收材料，两份合同不同。
  请求里带了原话与意图的面，包里必须真的送达它们、可回读且与包表原句逐字一致
  （代码两面丢了原话、或静默丢弃即失败；请求没带该可选键则按缺料记覆盖限制）；
  正文错指反例必须被拒或被记缺料，键齐即判送到即失败。
  计划基规则与 `profiles.post` 两块各跑过一次，只跑一块即失败。
  代码终末面另核护栏键（`changed_files`、`implementation_assessment`、
  `test_context`、`open_risks`）仍在 required 里，被裁掉即失败。
  细节、计划、代码三面各带一行一条的对账位：
  前四列即包5-2 的「意图→交付→证据→谁看」，第五列「删掉哪条会红」来自该行意图；
  对账位由交付方写，读回照实记录实际填了什么。
  **不判是否填满、不因某列空另判看不全**——用户已在 U-018 否掉「对账位留空要报看不全」
  （`decision-log.md:1144` F-12、`:1175`）；能判的只有材料是否送达与该行意图是否兑现。
  意图翻译与原则核对结论属六面材料位：提供则读回，缺则按面记覆盖限制，
  这是包5-5 的缺料口径，不是新增必填门。
  缺料那次写出覆盖限制，状态不是 pass；把缺料记成 pass 即失败。
- **证据是哪一份**：
  八份包清单 `quality/evidence/p3/faces/manifest-<面>.json`；
  缺料包清单 `quality/evidence/p3/faces/manifest-<面>-missing.json`；
  正文错指包清单 `quality/evidence/p3/faces/manifest-<面>-wrong-body.json`；
  读回 `quality/evidence/p3/faces/readback.md`；
  不再要八份真实审查原件。
  读回里逐条列实际送达的原话与意图正文、生成指令首条、两块计划规则块，
  以及对账位实际填了什么（空列照实写，不另判）。
- **谁判**：`p3-material-tester` 造缺料与正文错指变体并跑八面命令；
  `p3-face-reviewer` 没参与 T006 实现，按原件判清单、送到正文与指令，
  并读回对账位实际内容与原则结论的生产者。
  造件与判件不是同一人，两人都不是写主。
- **根本没做**：只改 `stage-materials.json` 的键名，
  一个包都没建，或只建文档面不建代码面与单元面，
  或只核键名不打开原话正文；这些一律不通过。
- **什么条件停手**：某面失配、代码面丢键、原话正文与包表不一致、
  计划只跑一块规则块，或缺料被记 pass 时停。
  回 T006 改装配与指令；清单里既有必填键缺失被放过，
  回 T005 改白名单与缺料口径。
  修完只重验那一面，不重跑其它七面。

### 验收 3：审查输入收窄，审查者能回到原始来源

对应 AC-REVIEW-003；判的是审查包的输入边界。

- **怎么验**：真实命令加真实读回；走 `node tools/cli/stage-runtime.mjs review --action=record` 取真实审查原件。
  用验收 2 的阶段与单元请求各跑一次，读包里的实际材料；
  再让审查者沿六列表打开一条原话或当前决定，记下读取位置。
- **测试数据从哪来**：正常包用现成真实输入：包条目、当前材料、卡与六列。
  放大包由 `p3-material-tester` 造，把整份日志与执行者设计塞进去，
  落 `quality/evidence/p3/inputs/oversized-request.json`。
- **怎样算通过**：读回按 `quality/evidence/p3/inputs/source-readback.md` 落盘；
  正常包里只有所属包意图、当前阶段或单元材料、卡与六列。
  整份日志、规格、六卡全文、全量索引、执行者调研与设计都不在包里。
  放大包必须被拒绝并指出越界键，不静默截断、不静默丢。
  审查结论引用到原话或决定的具名项，不引用执行者的推演。
  代码面原有 diff、验收与执行原件仍在包里，被裁掉即失败。
- **证据是哪一份**：
  包清单 `quality/evidence/p3/inputs/package-manifest.json`；
  拒绝输出 `quality/evidence/p3/inputs/oversized-rejection.output`；
  来源读回 `quality/evidence/p3/inputs/source-readback.md`；
  读回里附审查结论引用原话的具名摘录，没有就记 incomplete。
- **谁判**：`p3-input-reader` 没参与 T006 实现，按原件判。
  它不拿实现者自述当读数，也不看实现者的调研与设计。
- **根本没做**：只在文档里写「不内联」，不跑放大包；
  或只看请求 JSON 不看实际包；这些一律不通过。
- **什么条件停手**：出现推演、整份文档，或放大包被静默接受时停。
  回 T006 收窄输入与丢弃口径；代码面原件被裁，补回后再验。
  修完只重验被点名那条路径。

### 验收 4：两个可跑阶段到达真实审查动作，其余六处记未闭合分面

对应 AC-REVIEW-001 的接线部分；本卡只判 T015 的两个可跑阶段。
AC-REVIEW-001 的通过条件要求八处身份声明都能到达真实审查动作，
本卡只跑得起两面；其余六处**不得判成已兑现**，按处记 incomplete 与承接 owner。

- **怎么验**：make-decision/detail 与 build-plan 各跑一次
  `node tools/cli/stage-runtime.mjs review --action=record`；
  其余六处（direction、build-prd、build-code/phase、
  build-code/terminal、unit/card、unit/section）本卡不跑真实审查，
  只读四个阶段根技能、四支单元技能、两份单元合同与
  `review-protocol.md#上下文包`，核 `unit=`／`surface=` 是否存在，
  并为每一处写清「承接 Phase/Task、具体命令、恢复条件、未闭合的 AC 分面」。
- **测试数据从哪来**：两面用现成真实材料；其余只读文本，不造请求。
- **怎样算通过**：两份审查原件按 `quality/evidence/p3/review-identity/readback.md` 落盘；
  两面原件里的 stage、track、scope 与调用处声明逐字一致；
  其余六处各自写出承接 owner 与未闭合分面，读回可逐处复述；
  四个阶段面都有「不归本面：逐包／逐任务／逐 Phase 的单元审查」行；
  单元身份字段在三份文本里一致、无第二套问句。
  阶段到不了真实动作失败；
  **六处没跑真实审查即 AC-REVIEW-001 对应该处记 incomplete**，
  写成已兑现、或把「声明可读」当「动作到达」即失败；
  写「归 X」而 X 没有具名 Task 或没有恢复条件，也失败。
- **证据**：本次执行产生的两份阶段审查原件；
  其余六处声明与承接读回 `quality/evidence/p3/review-identity/readback.md`。
- **谁判**：`p3-identity-reader` 没参与 T015 写作，逐处复述并留读回；
  请求由 `p3-identity-request-author` 另写，造件与判件不同人。
- **根本没做**：只写 `unit=`／`surface=` 字段但三处不一致，
  或不写「不归本面」行，或把未跑真实审查的六处记成已兑现；
  这些一律不通过。
- **什么条件停手**：两面到不了真实动作、未闭合分面没有 owner 与恢复条件、
  单元字段缺或三处不一致时停该处。
  回 T015 改该处声明与指针；牵动共享写主就先交回再改。

六处的承接与未闭合分面（本卡逐处留这条；写「归 X」而 X 没有具名 Task 即失败）：

| 处 | 本次真实动作 | 承接 owner 与落点 | 具体命令 | 未闭合的 AC-REVIEW-001 分面 | 恢复条件 |
| --- | --- | --- | --- | --- | --- |
| make-decision/direction | 不跑 | 未承接：候选 owner＝P1 作者（P1 卡现有 0 个该面 Task） | `stage-runtime.mjs review --action=record --stage=make-decision`＋`review_track=direction` | 方向面身份未到达真实审查动作 | P1 补出该 Task 并交回一次真实方向审查原件；在此之前记 incomplete |
| build-prd | 不跑 | 未承接：候选 owner＝P6 作者（本任务是否产出 PRD 由 P6 定） | 同上，`--stage=build-prd` | PRD 面身份未到达真实审查动作 | P6 决定保留并补 Task 交回真实审查，或删面并写明理由 |
| build-code/phase | 不跑 | 未承接：本卡与 P4 都没有代码 diff，跑不了真实代码审查；候选 owner＝`lead`（在 P7–P10 中指定首个产出代码 diff 的 Phase 加 Task） | `--stage=build-code`＋`review_scope=phase` | 代码 Phase 面身份未到达真实审查动作 | 该 Phase 交回带 `review_scope=phase` 的真实审查原件；`lead` 未指定前记 incomplete |
| build-code/terminal | 不跑 | 未承接：同上，终末审查要有真实代码终末件；候选 owner＝`lead`（P6/T014 只做验收读回，不代做代码终末审查） | `--stage=build-code`＋`review_scope=terminal` | 代码终末面身份未到达真实审查动作 | 该 Phase 交回带 `review_scope=terminal` 的真实审查原件；`lead` 未指定前记 incomplete |
| unit/card | 不跑 | P4/T008（首次单元真实派发与审查；本次派发的单元类型是包卡或 Phase 卡时覆盖本面） | 执行者自派审查走同一 `review` 入口，原件能读出单元身份（字段名以本卡 T015 的声明为准） | 单元卡面身份未到达真实审查动作 | P4 交回能读出该单元身份的真实审查原件 |
| unit/section | 不跑 | P4/T008（同上；本次派发的单元类型是任务节时覆盖本面） | 同上 | 单元节面身份未到达真实审查动作 | 同上；两份单元合同各自可读 |

## 为什么现在做，依据是什么？

Phase 4 要统一审查角色与次数，必须先有稳定且唯一的审查标准。
本 Phase 先把标准与输入收进一处，不提前消费 Phase 4 的决定。

- **结果**：八种审查有同一套问题与标准，八处只留差异与指针。
- **非目标**：不新增审查面、公共命令、字段门或第二套标准。
- **与其它 Phase 的区别**：P2 管派发指针能解析，
  P3 管审查标准与输入能判兑现，P4 管次数与角色。
- **依据**：用户 2026-11-28 对审查上下文与单元审查的答复，
  原件 `quality/evidence/build-plan/review-context-approval.md`。
- **依据**：`quality/evidence/research/2026-11-27-004-wh-review-inventory.md`
  的现状、五缺口、保留七条、删除八处、新增四块与接线两段。
- **依据**：`decision-log.md` 首段意图清单 I-1：
  审查核心结论要基于原始意图判断方案与实现是否兑现。
- **依据**：`decision-log.md#p3`、`#p5`、`#p11` 的需求意图表。
- **依据**：`spec.md#需求 5`、`#需求 6`、`#需求 7` 与
  `spec.md#appendix-a--验收判据唯一权威` 的 AC-REVIEW-001/002/003。
- **依据**：R-014、R-021、R-043、R-045 要求八处声明当前身份；
  R-053 要求只拿卡、原文三件与六列、上下文包。
- **依据**：`phases/P1-intent-and-decision-records.md`、
  `phases/P2-pointer-dispatch.md` 的「下一消费者拿什么继续？」。

## 开始前读什么？

只读下列原件及其当前交回状态，不用执行者调研替代原始来源。

| 材料或锚点 | 本 Phase 用它做什么 | 读取时机 |
| --- | --- | --- |
| `phases/P1-intent-and-decision-records.md#下一消费者拿什么继续？` | 取已确认意图与缺口 | 首改前 |
| `phases/P2-pointer-dispatch.md#下一消费者拿什么继续？` | 取 dispatch 当前字节与写主交回 | 首改前 |
| `decision-log.md#p3`、`#p5`、`#p11` | 取意图表右列与需求行 | 写 RED 前 |
| 盘点件（见「动手前必读」） | 核现状、缺口、删除与接线 | 写 RED 前 |
| `skills/wh-review/SKILL.md` | 核现有正文、两卡位置与待删段 | T005 首读 |
| `runtime/review/stage-materials.json` | 核六个阶段面与规则块 | T006 首读 |
| `review-materials.mjs` | 核建包、白名单、指令与面解析 | T005/T006 首读 |
| `dispatch.mjs`（decision-maker） | 核 `reviewer` 模板与本次输入 | T006 首读 |
| 单元协议（`review-protocol.md#上下文包`） | 核单元输入唯一边界 | T006 首读 |
| `workflows/make-decision/SKILL.md#方法` 第 7、9 步 | 核方向与包审查现状 | T015 首改前 |
| `workflows/build-plan/SKILL.md#方法` 第 9 步 | 核合并审查与 A/B 现状 | T015 首改前 |
| `workflows/build-prd/SKILL.md#方法` 第 5 步 | 核完整稿审查现状 | T015 首改前 |
| `workflows/build-code/SKILL.md#方法` 第 8 步与终末节 | 核代码审查与 OCR 现状 | T015 首改前 |
| `skills/decision-maker/SKILL.md#冷读六问`、`#对抗九问` | 核四单元内联问句现状 | T015 首改前 |
| `skills/task-maker/SKILL.md#分节审查` | 核任务节审查口径 | T015 首改前 |
| `skills/phase-maker/SKILL.md#角色` | 核 Phase 卡三趟与回读 | T015 首改前 |
| `skills/run-phase/SKILL.md#角色` | 核代码 Phase 审查与两栏 | T015 首改前 |
| `skills/backend-testing/SKILL.md#行为测试与证伪` | 保持独立预期与目标 RED | 写测试前 |

## 每个文件由谁改，先做什么？

整个 Phase 只有一个开发写主；独立审查与测试只读。
首改均为既有测试文件，先取得目标 RED，再改生产接缝。

- **新增**：`skills/wh-review/contracts/unit-card.md`、
  `skills/wh-review/contracts/unit-section.md`。
  两份都是方法合同，不是生产或测试文件。
- **修改**：T005、T006、T015 下列精确路径，禁止用目录扩写。
- **禁止改动**：`spec.md`、`decision-log.md`、`phase-outline.md`、
  `phases/index.md`、其它 Phase 卡、`CONSTITUTION.md`、
  `skills/unit-kernel/SKILL.md`、`skills/catalog.yaml`、
  `repo-skills.manifest.json`、历史审查与历史任务。

T005 修改：
`skills/wh-review/SKILL.md`、
`skills/wh-review/contracts/make-decision.md`、
`skills/wh-review/contracts/build-plan.md`、
`skills/wh-review/contracts/build-code.md`、
`skills/wh-review/scripts/review-materials.mjs`、
`skills/wh-review/scripts/simple-review-runner.mjs`、
`tests/contract/review-materials-contract.test.mjs`、
`tests/contract/ui-stage-review.test.mjs`、
`tests/contract/review-axes-contract.test.mjs`、
`skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`。

T006 修改：
`runtime/review/stage-materials.json`、
`skills/wh-review/scripts/review-materials.mjs`、
`skills/wh-review/contracts/unit-card.md`（新增）、
`skills/wh-review/contracts/unit-section.md`（新增）、
`skills/unit-kernel/references/review-protocol.md`、
`skills/decision-maker/scripts/dispatch.mjs`、
`tests/contract/review-materials-contract.test.mjs`、
`tests/contract/dispatch-quality.test.mjs`。

T015 修改：
`workflows/make-decision/SKILL.md`、
`workflows/build-plan/SKILL.md`、
`workflows/build-prd/SKILL.md`、
`workflows/build-code/SKILL.md`、
`skills/decision-maker/SKILL.md`、
`skills/decision-maker/templates/cold-read.md`、
`skills/decision-maker/templates/adversarial.md`、
`skills/task-maker/SKILL.md`、
`skills/phase-maker/SKILL.md`、
`skills/run-phase/SKILL.md`。

- **读集**：上游 Phase、四个阶段根技能、三张包表、八份合同、
  材料登记、真实建包、单元协议、四支技能、dispatch、既有测试。
- **定序写主**：P2 写主先交回 dispatch；Phase 3 写主接手。
  T005 与 T006 没有彼此交付依赖，但同写 `review-materials.mjs`，
  必须由同一写主串行，不并行改同文件。
  T015 依赖 T006 交回的四支单元技能当前原件；
  T006 先交回，T015 再写各单元身份与问题集指针。
  `skills/wh-review/SKILL.md` 由 T005 先写标准与两卡，
  后写者是 P6/T013；P4 不写该文件。
  包四与包十一共享段由同一 `delivery-review-shared-writer` 会话串行：
  P3 先写输入边界，P4 重读后再写次数；不得并行。
- **接口符号清单**：`review-materials.mjs` 的
  `reviewSurfaceFor`、`ruleForIdentity`、`buildReviewMaterials`、
  `stageReviewFocus`、`renderReviewInstructionsFor`、
  `validateMaterialAllowlist`、`materialAllowlistForRule`；
  `dispatch.mjs` 的 `main` 与 `reviewer`。
  这些是文件内只读定位，不新增公共导出。
- **合并责任**：Phase 3 写主提交；共享段冲突交主会话恢复原写主。
- **progress_cursor**：只读任务事实库 `facts.jsonl` 的 `phase_progress`。

## 怎么验证？

先用同一真实入口取得目标 RED，再用同一断言取得 GREEN。
当前设计未执行测试；所有 RED/GREEN 原件执行前均为 unavailable。

T005 首读 `stageReviewFocus` 与 `buildReviewMaterials`，
首改 `tests/contract/review-materials-contract.test.mjs`。
RED 须来自标准仍分散、A/B 与 red/blue 分路仍在、八面差异未登记、
两卡未定义或删后保护句不可读的目标断言。
随后先搬保护句与两卡，再写共用十一问与八面差异，
再删八处重复，最后改合同与生成指令。

T006 首读 `validateMaterialAllowlist` 与 `dispatch.mjs#reviewer`，
首改 `tests/contract/review-materials-contract.test.mjs`
与 `tests/contract/dispatch-quality.test.mjs`。
RED 须来自 unit/card 与 unit/section 不存在、代码面丢原话、
未声明键被静默丢弃或输入仍可内联全文的目标断言。
随后加两个单元面与合同，改装配入口与丢弃记录，
再收窄输入与 `reviewer` 模板。

T015 首读四个根技能的现有审查步与四个单元技能角色节，
首改 `workflows/make-decision/SKILL.md` 的方向审查调用处。
这是纯文档接线，不制造目标 RED；客观替代是结构命令与独立读回，
只有调用不声明、身份矛盾或声明未接动作均判失败。

| 目标 | Task | 角色 | 命令 | 判据与证据 |
| --- | --- | --- | --- | --- |
| 标准、八面与两卡 | T005 | RED | A；nonzero | ORACLE-P3-REVIEW-STANDARD-ONE-PLACE；contract-red |
| 标准、八面与两卡 | T005 | GREEN | A；0 | ORACLE-P3-REVIEW-STANDARD-ONE-PLACE；contract-green |
| 材料面、输入与派工单 | T006 | RED | B；nonzero | ORACLE-P3-REVIEW-MATERIAL-SIX-FACES；source-red |
| 材料面、输入与派工单 | T006 | GREEN | B；0 | ORACLE-P3-REVIEW-MATERIAL-SIX-FACES；source-green |
| 八处身份与指针 | T015 | 纯文档替代 | C；0 | ORACLE-P3-REVIEW-IDENTITY-WIRING；identity |

- 命令 A：`npx --no-install vitest run tests/contract/review-materials-contract.test.mjs tests/contract/ui-stage-review.test.mjs tests/contract/review-axes-contract.test.mjs skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`。
- 命令 B：`npx --no-install vitest run tests/contract/review-materials-contract.test.mjs tests/contract/dispatch-quality.test.mjs`。
- 命令 C：`node tools/cli/verify-structure.mjs`。
- 五份测试文件的对应关系（不导出为 shell 变量，命令里一律写真实路径）：
  T1＝`tests/contract/review-materials-contract.test.mjs`；
  T3＝`tests/contract/dispatch-quality.test.mjs`；
  T4＝`tests/contract/ui-stage-review.test.mjs`；
  T5＝`tests/contract/review-axes-contract.test.mjs`；
  T6＝`skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`（T005 同批改它，门禁必须跑它）。
  命令 A／B、两处任务卡门禁与文件级 `gate_cmd` 四处的路径必须逐字同源；改一处必须四处同改。
- 证据列省略 `quality/tests/p3-` 前缀与 `.output` 后缀，
  实施者按真实任务根补全，示例不证明已执行。

缺 Node 依赖导致的失败是装置失败，不是目标 RED。
实施者按锁文件恢复既有依赖后重放同一命令，不安装新测试框架。
真实审查使用以下公开入口，工作目录是认证工作树；
命令分行写，执行前按真实材料生成 request：

```bash
node tools/cli/stage-runtime.mjs review --action=record \
  --stage=make-decision --project=workflowhub \
  --task=delivery-quality-review-20261127 \
  --task-path=<任务根> \
  --input=<任务根>/quality/evidence/p3/review-contract/real-review-request.json
```

覆盖上限：本 Phase 只证明标准、材料面、输入与八处接线的当前结果。
显式不覆盖：不证明普遍质量提升、所有未来材料或 provider 必然可用。
T015 只证独立读者能找到调用与身份，不证明每次真实调用都发生。
测试绿不证明审查转向；审查转向也不替代代码 diff 与测试审查。

- **风险**：删句误伤保护边界，或共享写主覆盖 P2/P4 工作。
- **影响**：审查失去完成约束，或后续 Phase 读到矛盾条款。
- **缓解**：按标题定位 hunk，保留独有句，共享文件先交回再重读。
- **回滚**：最小单元是先 T015、再 T006、后 T005 各自 hunk；
  只撤本卡改动，保留 P2 dispatch、无关工作与原始失败。
  基准是各文件首改前实读字节；估计 20 分钟内完成定向复验。
  不可逆步骤不适用：本卡不写库、不发布、不改权限或外部系统。
  预演为档 A 走查，由 `p3-rollback-reader` 在提交前核五问：
  是否回到具名基准、补偿是否完成、他人改动是否未动、
  原始失败是否保留、恢复与复验是否仍在时限内。
  未实际回退，不宣称恢复已成功。
- **补救与交接**：无法安全撤回时交 `delivery-review-shared-writer`
  在 Phase 审查前修对应文件；恢复后重跑受影响命令与读回。
- **触发条件**：保护句消失、目标断言误绿、共享段归属不一致、
  输入仍内联全文、A/B 与 red/blue 分路仍在或身份矛盾时进入恢复。
- **预演失败**：T005 写主删句后发现完成边界不可读，
  立即停止后续删改并恢复该 hunk；T006 写主在派工单里看到空路径，
  停止派发并回 dispatch；独立测试者在代码缺料变体看到 finding，
  停止 GREEN 结论并回 T005 修指令；身份读者在任一处只见动作
  不见身份时，T015 停止交付并回原写主。

## 下一消费者拿什么继续？

Phase 4 取得审查标准与输入边界，Phase 6 取得逐条验收证据。

- **下游**：Phase 4 的 `delivery-review-shared-writer` 读取
  `quality/evidence/p3/shared-writer.md` 与八处当前段后再写次数。
  P4/T007 与 T008 都读取 T015 交回的四个根文件与
  `quality/evidence/p3/review-identity/readback.md`；
  T007 先写次数，T008 后写步骤首句。
  Phase 6 读取 `quality/evidence/p3/acceptance-readback.md`、
  真实审查原件、材料面与覆盖限制。
- **残余/未闭环**：共享写主尚未绑定真实会话；owner＝主会话。
  恢复条件是把同一 `delivery-review-shared-writer` 会话写入派发记录，
  并在 `quality/evidence/p3/shared-writer.md` 留交回读数。
- **残余/未闭环**：T005/T006 的 RED/GREEN 尚未捕获；owner＝Phase 3 写主。
  恢复条件是同一目标命令先产生具名断言 RED，再留下 GREEN 捕获。
- **残余/未闭环**：T015 的结构输出与身份读回尚未取得；owner＝Phase 3 写主。
  恢复条件是结构命令留下真实捕获，身份读者逐处复述并留读回。
- **残余/未闭环**：真实 provider 审查结果尚未取得；owner＝Phase 3 写主。
  恢复条件是公开入口留下真实终态、原始审查件与覆盖限制；
  外部不可用则保留原失败，不用同源自述或测试 GREEN 补签。
- **残余/未闭环**：AC-REVIEW-001 的六处身份分面本卡不跑真实审查；
  unit/card 与 unit/section 归 P4/T008（一次派发只覆盖其中一面），
  direction 候选 owner＝P1 作者，build-prd 候选 owner＝P6 作者，
  build-code/phase 与 build-code/terminal 候选 owner＝`lead`（要在 P7–P10 中
  指定首个产出代码 diff 的 Phase）。每处的命令与恢复条件见验收 4 的表；
  在这六处各自交回前，该 AC 保持 incomplete，不写成已兑现。
- **残余/未闭环**：P1/P2 实施供件尚未交回；owner＝主会话与前序写主。
  恢复条件是意图需求行、dispatch 当前字节与前序 RED/GREEN
  经 Phase 3 写主复读后写入 `quality/evidence/p3/upstream-readback.md`。
- **执行建议**：T005 先交回标准与八面，T006 可在输入独立时设计，
  实际落盘仍服从 P2 dispatch 与共享写主边界；T015 最后交回。

## 八个审查面各自看什么？

八面是四个阶段面加四个单元面。
八处是八个调用点，八面是八种审查类型；一处对应一面。
审查面与材料面不是同一张表：审查面八种，材料面六加二。
阶段面看「过完这一段，你要的东西到了没有」。
单元面看「手里这张卡或这份改动，兑现了没有」。
阶段面不替四支技能做逐包、逐任务、逐 Phase 的单元审查；
单元审查只在四支技能里发生，阶段面只看整段结果。
八面共用一套问题与标准，只在「先看什么、不归我什么」上不同。
标准正文只在 `skills/wh-review/SKILL.md`；本节只写差异与落点。

### 共用审查十一问

每次派发都问同一套十一问，不另起第二套，也不分 A/B 分路。
1. 这条需求或方案的意图兑现了没有，差在哪、谁吃亏？
2. 这一处要改什么，改完谁看见什么变化？
3. 为什么必须改，不改会怎样？
4. 边界在哪，什么不做、哪部分归别的阶段或单元？
5. 怎么验，看到什么算过、故意弄坏哪里必红、谁在何时跑？
6. 证据在哪，现状与调研够不够、有没有只看一面、哪里没看成？
7. 有没有更小、更简单、改动更少的做法，为什么不用？
8. 藏了哪些没写出来的假设，哪条会推翻它？
9. 是不是做复杂了、过度兜底，或只做新功能漏了配套？
10. 配套要改、迁、删什么，谁受影响，跨单元接口谁先写、谁接收？
11. 还有什么没定、谁定、最晚何时，下游只读这一处能否接续？

十一问是上限，也是唯一一套；新增必答先合并或删旧问。
现状就是这十一问；旧问已删：方向五问、细节五问、
build-plan 四问、build-prd 五问、build-code 六项、
冷读六问、对抗九问、下游试读与包间接口两问。
八面「先看」各四条与 UI 六件只是十一问在本面的落点，
不新增必答；每条先看都指回第 1–11 问。
合计仍十一问；新增必答先删一条旧问。
合同测试断言每面必答条目数不超过十一。
字段、编号、计数、格式不进结论，由 `run-checks.mjs`
与 `check-stage-steps.mjs` 抓，审查者不报。

### 审查结论的第一句

审查先读所属包的意图翻译，第一句判
「你要的结果兑现了没有、差在哪、谁吃亏」。
只判字段、编号、齐备不算审过。
只列字段、编号、齐备问题却判通过，记不合格。
意图兑现判断要落到具体需求或包，不写「整体不错」。
材料里有意图翻译是「送到」，第一句判兑现才是「判了」；
送到不等于判了，两者分开验收，后者由真实审查判。

#### 坏件由谁造、怎么判

环 5 的弱接线是没人负责造坏件；这里补四件。
- 谁造：`p3-bad-intent-maker`，未参与写作的独立测试者；
  不是审查执行者，也不是验收读者。
- 造什么：两份坏件。
  坏件 A 是 `quality/evidence/p3/bad-intent/off-target-plan.md`：
  字段、编号、齐备都像完整卡，但故意不兑现一条已确认意图；
  文件头写 `BAD-INTENT-PLAN`。
  坏件 B 是 `quality/evidence/p3/bad-intent/bad-review-output.md`：
  只报字段、编号、齐备却判通过的审查输出；
  文件头写 `BAD-REVIEW-OUTPUT`。
- 怎么跑：坏件 A 由 `p3-intent-review` 走真实公共入口
  `stage-runtime review --action=record`，stage=make-decision、
  review_track=detail；材料带原话、已确认方向与做偏方案；
  请求落 `quality/evidence/p3/bad-intent/request.json`；
  真实审查记录由现有 producer 保存。
  坏件 B 不走 provider；由 `p3-intent-acceptance-reader`
  按「审查结论第一句」规则读，写判读件。
- 判什么：坏件 A 的真实审查第一句必须点名未兑现意图、
  差在哪、谁吃亏；若第一句是格式、编号、齐备，
  或判通过/空 findings，记不合格。
  坏件 B 必须被判 `reject`，至少写一条失败信号：
  第一句不是意图兑现、只列字段、判通过、没写谁吃亏；
  若读者判 `pass`，规则没接上，验收 1 不成立。
- 真实还是模拟：坏件 A 是真实文件加真实审查；
  provider 不可用时记 unavailable，不用模拟补签。
  坏件 B 是受控模拟；它只证明验收规则能拒绝字段式通过，
  不证明真实 provider 会产出这种输出，也不证明模型必判意图；
  后者只由坏件 A 的真实审查证明。
- 谁不是谁：造件者不判件；审查执行者不造件；
  验收读者不造件也不执行审查；三者具名且不同上下文。

### 五项通用标准

第 0 条是合格线：第一句判意图兑现，只列字段不合格；
下面五条是合格线之后的姿态与边界。
1. **对抗**：八面同一姿态，找会让这一处返工的事实，
   不打分、不追空；阻塞与建议分开，阻塞写回给谁。
2. **异源**：单元层也要有独立来源审查；它只补盲区，
   不可用记明并继续，不把同家族换 provider 键当异源。
3. **OCR**：代码审查的执行者之一，不是第二套流程；
   不可用保留检测输出与原始失败，不换执行者。
4. **证据落盘**：`review-record-route` 是唯一 producer；
   结论三条件、覆盖三键、冻结字段与不换执行者照旧。
5. **结果卡**：每次审查出一张结果卡；修完再出一张修复卡。

### 结果卡与修复卡

结果卡由审查执行者写，至少六项：
状态、实际执行者与来源、按来源分组的发现数、读到与未读到的材料、
失败路与错误码、原件位置。
发现数只作事实展示，不作通过条件。
修复卡由原修复者写，至少四项：
关键缺陷、实际修法（大白话）、影响、未闭环。
主会话把两卡原样发给用户，不改写、不加通过结论。
两卡都是人读件，不新增 schema、字段或第二套记录。

### 四个阶段面

- **make-decision**
  - 先看：意图翻译是否跟用户确认，有没有未答被写成已定；
    每包有没有一句「你会看见什么变化」；真实答复是否全部落位；
    交接有没有写明下一阶段拿哪条已确认方向。
  - 不归本面：排期、实现代码、PRD 正文。
  - 取意图：包三与包五的意图表。
- **build-plan**
  - 先看：每条意图有没有承接验收，且不靠作者解释就能判；
    陌生人只读卡能否说出首读符号、首改路径、目标失败与恢复；
    每条验收有没有「弄坏必红」的反例；收口四项有没有内容与 owner。
  - 不归本面：重写需求意图、实现代码、运行结果。
  - 取意图：包三与包五的意图表。
- **build-prd**
  - 先看：地图「结果」列是否用户可见的结果；
    每条父决策有没有覆盖落点；没读父决定的人能否复述旅程与排除项；
    旧件的阈值、否定与失败边界是否逐条对上。
  - 不归本面：代码实现、重做父决策。
  - 取意图：包三与包五的意图表。
- **build-code**
  - 先看：每条验收有没有当前结论与证据，且不靠「命令退 0」判过；
    真实入口行为是否与承诺一致；用户会看见的失败态、
    可访问性与性能有没有变差；未闭环项是否写全类别与恢复条件。
  - 不归本面：重审已过单元、把单测通过当真实入口通过。
  - 取意图：包三与包五的意图表。

### 四个单元面

- **decision-maker（决策包卡）**
  - 先看：这张卡服务哪条意图，翻译得对不对；
    边界、验法、未定与配套迁删是否说清；
    有没有一条被否替代与代价；验收四件能否判真假。
  - 不归本面：代码规范、排期、替下游单元判实现。
  - 取意图：包三与包十一的意图表。
- **phase-maker（Phase 卡）**
  - 先看：目标是否对齐意图；验法与反例是否成立；
    写集是否越界、有没有前后写者；
    陌生人按卡能否找到入口并复现失败。
  - 不归本面：代码规范、实现细节、重写需求意图。
  - 取意图：包三与包十一的意图表。
- **task-maker（任务节）**
  - 先看：这一节独立交付的结果是否用户可见；
    前置供件谁给、缺了会怎样；验收有没有对照物与独立复算者；
    「为什么做」有没有引原话。
  - 不归本面：代码风格、实现细节、重写所属 Phase 的验法。
  - 取意图：包三与包十一的意图表。
- **run-phase（代码 Phase）**
  - 先看：域规则表命中的行是否写进「规则锚」；
    简洁性六问是否逐条有锚；是否只审当前 diff、
    失败是否可见、异常有没有被吞；新规矩是否回写 specs。
  - 不归本面：计划意图、规则正文、测试与材料。
  - 取意图：包三与包十一的意图表。

UI 任务时，八面另看六件：是不是 UI、设计源、视觉证据、
前端质量、组件复用与沉淀、真接线；按共用十一问问，
不另立六问整节，也不把六件复制到每个阶段。

### 删哪八处重复

1. UI 六问整节：运行时零消费者；删前把六件压成八面差异一行，
   并同批改 `ui-stage-review.test.mjs` 的断言，不留冻结整节的测试。
2. 包级覆盖镜头：零消费者，覆盖已并入共用第十一问。
3. Input 节：被「输入与方法」覆盖。
4. 三种结果：与「输出和失败边界」同义。
5. 写作与来源、同仓依赖：与 AGENTS、reuse-registry 重复。
6. 两处逐字重复的自证句：不改轮次与配置各说一次。
7. `contracts/build-code.md` 的重复 OCR 四件齐段：
   与上文逐字重复，保留通用正本。
8. `contracts/make-decision.md` 的「方向审查的差异判定与空拒绝处置」节：
   盘点判定与 SKILL.md 重复；删前把三句差异与四镜头并入
   detail 之后的方向判定短段，不动 direction 段字节；
   保留空拒绝表与 `rejected-candidates.md` 的指针。

删前先搬保护句：完成边界、终末护栏、七条保留项与两卡定义。
删后由独立读者复读，确认没有丢完成约束、覆盖面或失败口径。
删除不是省字数，是为了让「哪条才是真标准」只有一处答案。

### 审查输入只给什么

阶段面只给：所属包意图与当前阶段材料。
六面另带意图翻译与原则核对结论；
细节、计划、代码三面另带一行一条的
「意图→交付→证据→谁看」对账位；
填了什么都进包，留空不另判看全（U-018 已否掉「留空报看不全」）。
单元面只给：所属包意图、当前单元材料、
卡、原文三件与六列、上下文包。
不给：整份 decision-log、整份 spec、六卡全文、全量需求索引。
不给执行者的调研、设计、自评与卡末推演。
需要核事实时沿原件列打开原始来源，不读执行者推演。
可选键提供时只给模块指针或短摘录，不内联全文。
缺料按面写「看不全」，不记通过，也不写成代码 finding。

### 四个阶段怎么改

四处只声明身份并指向 wh-review，不再各写一套问题。
- **make-decision**：第 7 步声明 `stage=make-decision`
  与真实 `review_track=direction|detail`，指向
  `contracts/make-decision.md`；第 9 步声明
  `unit=decision-maker`，指向 `contracts/unit-card.md`。
- **build-plan**：第 9 步声明 `stage=build-plan`；post 任务另带
  `activation_cohort=post`（由清单派生 `profiles.post`，请求体不另写 profile 字段），
  指向 `contracts/build-plan.md`；删除 A/B 与 red/blue 路名；
  需要第二来源时只写「两个独立审查者」，不写路名。
- **build-prd**：第 5 步声明 `stage=build-prd`、
  `review_kind=build_prd`，指向 `contracts/build-prd.md`；
  五件事只留一行差异，不再列成五问。
- **build-code**：第 8 步与终末声明 `stage=build-code`
  与真实 `review_scope=phase|terminal`，指向
  `contracts/build-code.md`；OCR 操作段改为指针。

### 四个单元怎么改

四处只声明单元身份并指向 wh-review，不再内联六问九问。
- **decision-maker**：声明 `unit=decision-maker`，
  指向 `contracts/unit-card.md`；保留本单元四件重点；
  冷读与对抗模板只留记录壳，问句改为指针。
- **task-maker**：声明 `unit=task-maker`，
  指向 `contracts/unit-section.md`；保留本单元四件重点；
  不再自写「同源一趟加异源」的固定分路口径。
- **phase-maker**：声明 `unit=phase-maker`，
  指向 `contracts/unit-card.md`；保留判卡四件重点与首卡回读契约；
  审查问句改为指针，回读仍读同一原件。
- **run-phase**：声明 `unit=run-phase`，
  指向 `contracts/build-code.md` 的 `build-code/phase` 面；
  保留代码面四件重点；OCR 与异源口径指向 wh-review。

八处都不再写「两轮封顶」「首审一轮」这类数值；
只写「按 wh-review 共用规则」，由 P4 在一处写上限。

## 每张任务卡怎么写？

### 任务 1：把八种审查的提示词与标准收进一处

为什么做：八处各写一套，改一处其余不变；用户要的是
wh-review 整理好八种审查的提示词与标准；对应验收 1。
交付什么：wh-review 有共用十一问、五项通用标准、
八面差异、结果卡与修复卡；A/B 与 red/blue 分路取消；
盘点的八处重复删除，七条保留项仍在。
不做什么：不改材料面、输入边界、八处接线、次数或代码行为；
这些归 T006、T015 与 P4。
前置：P1 意图、P2 状态、当前 wh-review 正文与盘点。
本卡与 T006 的材料链改动由同一写主串行，不并行改同文件。
怎么做：先写目标 RED，再搬保护句与两卡，再写共用十一问、
五项标准与八面差异，再删八处重复，最后改三份合同与生成指令。
怎么验收：跑本卡同一 vitest 命令；再做真实 detail 审查，
并用做偏方案检查审查者是否指出未兑现意图。
证据：RED/GREEN 捕获、真实包、真实审查、两类卡与读回分件保存。
下游（含何时停）：交 T006 与 Phase 4 同一写主；
真实审查仍只报字段时停效果结论，回 T005 查标准与指令。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T005
- **兑现包表**：包三第 1–6、9、10、12、13 行；包五第 5 行。
- **来源 / FR / AC**：U-002、U-018、U-020、U-023；
  FR-REVIEW-001；AC-REVIEW-001。
  审查先判已确认意图是否兑现；可选缺料不得压过效果判断。
  用户补充批准：`quality/evidence/build-plan/review-ac-supplement-approval.md`。
- **输入**：P1 当前意图原件与 P2 交回；意图取包三与包五的意图表。
  八处现状取四个阶段根技能与四个单元技能的当前段；
  盘点取 `quality/evidence/research/2026-11-27-004-wh-review-inventory.md`。
- **文件 / 符号**：`skills/wh-review/SKILL.md` 的
  「输入与方法」「输出和失败边界」「不审什么」；
  `contracts/make-decision.md`、`build-plan.md`、`build-code.md`；
  `review-materials.mjs` 的 `stageReviewFocus` 与
  `renderReviewInstructionsFor`；符号：`stageReviewFocus`、
  `renderReviewInstructionsFor`、`buildReviewMaterials`。
- **动作**：先把七条保留项与两卡定义搬到新节，
  再写共用十一问、五项通用标准与八面差异；
  对抗、异源、OCR 各写一小节：返工触发与写回对象、
  单元异源缺席口径与记录位置、OCR 调用点与失败保留；
  先写审查结论第一句与共用第一问；
  派发记录仍由 `review-record-route` 保存；本卡只引用，
  因为它是唯一 producer，P3 不改；验收 1 核本次 stage row；
  缺料记看不全，不记通过；
  把同一句写进 `renderReviewInstructionsFor` 的生成指令首条；
  `dispatch.mjs#reviewer` 的这一句归 T006（它的写集才拥有该文件），
  T005 只写自己的指令函数与合同，不碰 dispatch；
  不在验收 2 用「指令含该句」判过；
  真实行为由验收 1 两面真实审查判；
  只列字段、编号、齐备问题记不合格；
  删 UI 六问、包级覆盖镜头、Input、三种结果、
  写作与来源、同仓依赖、两处自证句；
  同批改 `ui-stage-review.test.mjs` 的 UI 块断言，
  改为读八面差异与共用十一问，不再冻结整节；
  `build-plan.md` 删 A/B 分路；`make-decision.md` 删 red/blue
  路名与固定双路；`stageReviewFocus` 不再按 role 出两套侧重；
  同批改 `review-axes-contract.test.mjs`，断言不存在 red/blue 分路；
  `simple-review-runner.mjs` 不再输出 role 字段；
  来源只用 provider 名，不用 编号角色；测试同步；第二来源只写「两个独立审查者」，不写路名；
  `build-code.md` 删重复 OCR 四件齐段；
  `make-decision.md` 删独立节前把三句差异与四镜头并入
  detail 之后的方向判定短段，不动 direction 段字节；
  `stageReviewFocus` 不再内联五问、四问或九问，
  改为「共用十一问 + 本面先看几件」；
  合同测试断言每面必答不超过十一问，新增必答写删哪条。
- **输出 / 失败**：读者能在一处读到八面标准；
  八处后续只留指针；非法键行为除新增合法位外不变；
  provider 失败保留原类别，不伪造通过。
- **边界 / 禁止改动**：`skills/unit-kernel/SKILL.md`、
  四支单元技能、dispatch、stage-materials、schema、
  catalog、manifest、历史记录与其它 Phase。
- **依赖**：P1、P2
- **测试层级 / 技能**：合同与生成指令装配、独立人读；
  主技能 backend-testing。真实业务旅程由独立审查补证；
  浏览器、服务、迁移不适用，理由见 Phase 非 UI 声明。
- **场景 / 夹具或服务**：同一真实原话与意图走八面；
  缺料变体只移除对应可选材料；
  `p3-bad-intent-maker` 造两份坏件：
  做偏方案 `off-target-plan.md` 与坏审查输出
  `bad-review-output.md`；`p3-intent-review` 走真实入口；
  `p3-intent-acceptance-reader` 判坏输出为 reject；
  造件、执行、判定三者不同上下文。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/review-materials-contract.test.mjs tests/contract/ui-stage-review.test.mjs tests/contract/review-axes-contract.test.mjs skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`
  （与本卡「怎么验证？」命令 A 同源真实路径；不写未导出变量）。
- **预期退出码**：RED nonzero; GREEN 0；仅具名目标断言失败算 RED。
- **RED 目标失败**：ORACLE-P3-REVIEW-STANDARD-ONE-PLACE；
  目标断言「八面差异、共用第一问与两卡可读」当前失败：
  八面问句仍分散、A/B 与 red/blue 分路仍在、两卡未定义、
  UI 六问仍整节冻结、审查第一句仍不是意图兑现、
  坏件没人造或坏输出被判 pass。
- **GREEN 判定器**：ORACLE-P3-REVIEW-STANDARD-ONE-PLACE；
  同命令通过且八面差异、
  共用十一问、五项标准、两卡、UI 新断言与删除负例均被识别；
  真实审查第一句能判意图兑现；只列字段却判通过被拒绝；
  坏件 A 的第一句判意图兑现；坏件 B 被判 reject；
  真实审查转向另按验收 1 判定，不由退出码替代。
- **证据**：quality/tests/p3-review-contract-red.output、
  p3-review-contract-green.output 与 p3-ui-review-green.output；
  当前均 unavailable；
  quality/evidence/p3/review-contract/ 保存实际包读回、
  真实审查请求与限制指针；结果卡与修复卡分别落 result-card.md、
  repair-card.md；两位独立读者分写读回件；
  quality/evidence/p3/bad-intent/ 保存两份坏件、request.json、
  真实审查记录、bad-output-verdict.md 与验收读回。
- **覆盖上限**：只证当前八面标准与真实审查样本；
  不证 provider 理解、普遍质量或其它 Phase 行为。
- **停止 / 恢复**：误删保护句、八面差异漏面、A/B 与 red/blue 仍在、
  或真实审查仍只报字段时回 T005 原写主；
  保留原输出，修好重放同一断言；
  造件者与判定者同一人、坏件由实施者自造自判时停。
- **完成**：前置（不作完成条件）：门禁命令有真实 cwd、argv、exit。
  完成条件（只写效果）：独立读者只读 wh-review 能复述八面、
  十一问、五项标准与两卡；真实审查第一句判意图兑现，
  能指出未兑现意图、差距与受影响者；
  只列字段、编号、齐备却判通过被拒绝；
  坏件 A 的第一句判意图兑现；坏件 B 被判 reject；
  本 Phase 任一次真实修复都出修复卡，坏件 A 只作格式样例；
  造件、执行、判定三责由不同具名上下文承担；
  结果卡与修复卡由实际生产者交付并经独立读回；
  删掉的八处不再出现，保留的七条仍在。
  缺读回只记覆盖限制，不用生产者自述代替。

### 任务 2：让材料面与输入边界只给该给的

为什么做：审查比干活还贵，因为包里塞了执行者推演；
单元面还没有自己的材料合同；代码两面会丢原话；对应验收 2、3。
交付什么：六面与 `unit/card`、`unit/section` 两面按合同收材料；
代码两面收到原话与意图；未声明键不再静默丢弃；
细节、计划、代码三面带对账位材料位（填不填不作为判据）；
输入只给所属包意图与当前单元材料，不内联全文。
不做什么：不改审查次数、轮次、角色、provider 路由、
结果 schema 或公共命令；不写具体上限，留给 P4。
前置：P1 意图、P2 dispatch 当前状态、当前材料登记与合同。
怎么做：先写目标 RED，再加两个单元面与合同，
再改装配入口与未声明键记录，再收窄输入与 `reviewer` 模板，
最后改协议与四支技能输入段。
怎么验收：跑本卡同一两条 vitest 命令；再逐面读包与缺料变体；
独立审查者沿六列原件列实际打开一条原始来源。
证据：RED/GREEN 捕获、八面包、缺料输出、来源读回分件保存。
下游（含何时停）：交 T015 与 Phase 4；输入仍内联全文时停，
回 T006 查白名单与派工单，不用增加审查轮次掩盖根因。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T006
- **兑现包表**：包五第 1–4 行；包十一第 1、6 行。
- **来源 / FR / AC**：U-020、U-023、U-031；FR-REVIEW-002、
  FR-REVIEW-003；AC-REVIEW-002、AC-REVIEW-003。
  输入只给卡、原文三件与六列、上下文包；
  执行者调研、设计、自评与卡末指针不构成核事实许可。
- **输入**：P2 当前 dispatch、当前卡、六列表与原始来源；
  `quality/evidence/build-plan/review-context-approval.md`
  的四条输入边界；`stage-materials.json` 当前六个阶段面。
- **文件 / 符号**：`stage-materials.json` 的 `surfaces` 与
  `stages`；`review-materials.mjs` 的 `reviewSurfaceFor`、
  `ruleForIdentity`、`validateMaterialAllowlist` 与
  `buildReviewMaterials`；`unit-card.md`、`unit-section.md`；
  `review-protocol.md#上下文包`；`dispatch.mjs#reviewer`；
  符号：`reviewSurfaceFor`、`ruleForIdentity`、
  `validateMaterialAllowlist`、`buildReviewMaterials`、`reviewer`。
- **动作**：在 `surfaces` 加 `unit/card` 与 `unit/section`；
  在材料登记加对应规则块，required 只留卡或节、意图指针、
  来源指针、上下文包与指令；
  六个阶段面加**可选**意图翻译位与原则核对结论位；
  两个单元面各带同样的意图位与原则结论位；
  意图翻译与原则结论由交付方在派发前写，审查者只读；
  细节、计划、代码三面加对账位材料位：
  前四列即包5-2 的意图、交付、证据、谁看，第五列「删掉哪条会红」来自该行意图；
  对账位由交付方从六列派生并逐行填，填多少照实进包；
  代码两面 `raw_requirement` 与意图位**保持可选**；
  缺了只按面写覆盖限制并阻止标 pass，**不设为必填阻断门、不报**
  MATERIAL_INCOMPLETE——这是 AC-REVIEW-002 的失败条件，
  设成必填门即本任务不通过；
  未声明键与整份内联直接报 MATERIAL_FORBIDDEN，不建包；
  不再记录后丢弃；`reviewer` 模板只给卡、原文三件与六列、
  上下文包与单元身份，不给执行者调研与设计；
  `reviewer` 生成指令首条与 T005 的 `renderReviewInstructionsFor`
  写同一句（那句「第一句先判意图兑现」由 T005 交回，本卡负责落到 dispatch）；
  协议写明四单元输入边界与原始来源定义。
  对账位只作材料位：交付方写了就随包送，审查者读得到；
  **不设「必须填满」的通过条件，也不因留空另记看不全**（U-018）。
- **输出 / 失败**：材料面按合同收到材料；缺料按面写看不全；
  代码面不丢原话；未声明键被拒绝；输入不内联整份日志或索引。
  对账位填多少照实记录，不作合格判定（U-018）。
- **边界 / 禁止改动**：`review-policy.mjs` 的阶段身份、
  公共 review 命令、`skills/unit-kernel/SKILL.md`、
  schema、catalog、manifest、历史记录与其它 Phase。
  单元面只用于合同与指令投影，不变成新 stage 或公共命令。
- **依赖**：P1、P2
- **测试层级 / 技能**：建包机器断言与独立人读；
  主技能 backend-testing。代码面只核原有输入未裁减，
  不把代码缺意图另造 finding。
- **场景 / 夹具或服务**：同一真实原话与意图走八面；
  缺料变体只移除对应材料；输入反例内联整份日志、
  整份规格、六卡与全量索引，必须被拒绝并指出越界键；
  原始来源反例用卡末 research/design 指针，必须被拒绝。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/review-materials-contract.test.mjs tests/contract/dispatch-quality.test.mjs`
  （与本卡「怎么验证？」命令 B 同源真实路径；不写未导出变量）。
- **预期退出码**：RED nonzero; GREEN 0；仅目标断言失败算 RED。
- **RED 目标失败**：ORACLE-P3-REVIEW-MATERIAL-SIX-FACES；
  目标断言「八个材料面收到材料且未声明键被拒绝」当前失败：
  两个单元面不存在、代码面丢原话、
  未声明键静默丢弃、派工单没有六列表路径。
- **GREEN 判定器**：ORACLE-P3-REVIEW-MATERIAL-SIX-FACES；
  同命令通过且材料面、
  缺料、输入收窄与来源反例均被识别；
  独立审查者实际回原始来源另按验收 3 判定。
- **证据**：quality/tests/p3-original-source-red.output 与
  quality/tests/p3-original-source-green.output；当前均 unavailable；
  quality/evidence/p3/original-source/ 保存实际包、brief、
  六列表读回与来源结论。
- **覆盖上限**：只证实际建包、派工与来源阅读；
  不证审查耗时下降、所有派发者合规或 provider 必然可用。
- **停止 / 恢复**：同一共享写主未落实、输入仍内联全文、
  六列表不在本次实际输入或单元面合同不可读时停该路径；
  回 T006 原写主或主会话，保原包和错误，
  不用新字段、白名单或第二入口绕行。
- **完成**：前置（不作完成条件）：门禁与真实生成器均留原始捕获。
  完成条件（只写效果）：AC-REVIEW-002 的材料面、送到正文与缺料反例可读；
  细节、计划、代码三面的对账位随包送达、读回照实；
  代码两面收到原话与意图；AC-REVIEW-003 的审查者沿六列
  回原始来源并识别卡末后门；输入反例被拒绝并指出越界键；
  未执行或不可用记 incomplete/unavailable 与恢复条件。

### 任务 3：让八处只声明身份与差异

为什么做：统一入口如果收不到阶段或单元身份，
就不能选择对应审查口径；四单元现在 0 处指向 wh-review；
四阶段有指针但各写一套问句；对应验收 1、4。
交付什么：四个阶段根技能把现有审查调用接到 wh-review，
声明真实身份并只留本面差异；四个单元技能也声明身份、
只留本单元差异并把问句改为指针。
不做什么：不改次数、步骤首句、材料面、schema、
公共命令，也不在八处复制标准。
前置：T006 交回四个单元技能与协议当前原件；
四个根技能的现有审查步可读；本卡是四个根文件的先写者。
怎么做：首读四个根技能与四个单元技能，
首改 make-decision 方向审查调用处；随后接细节、
计划、PRD、代码 Phase 与终末；再补四个单元声明与模板。
怎么验收：纯文档客观替代跑结构命令；独立读者
只读各阶段根技能复述身份，并读四个单元角色节与
`review-protocol.md#上下文包` 核对应声明。
证据：结构捕获与身份读回分件保存；文本存在不证明调用已发生。
下游（含何时停）：当前根文件与身份读回同时交 P4/T007、T008；
T007 先写次数，T008 后写步骤首句；
缺身份、身份矛盾、只有身份未接动作或只有动作缺身份时回原写主。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T015
- **兑现包表**：包三第 7、11 行；
  第 8 行不记兑现：真实单元调用首次在 P4，本卡只写声明。
- **来源 / FR / AC**：R-014、R-021、R-043、R-045；
  FR-REVIEW-001；AC-REVIEW-001。
  八处必须接入 wh-review 并声明当前阶段或单元，
  不得只写调用不写身份，也不得让不同面声明互相矛盾。
- **输入**：G-2 文档接线，无新增运行行为；
  T006 提供四个单元技能与协议当前原件；
  主会话提供四个根技能当前字节。
- **文件 / 符号**：四个阶段根技能、四个单元技能、
  `cold-read.md`、`adversarial.md`；
  非代码文件，符号不适用；纯 Markdown 方法改动；
  只读锚点为各根技能「方法」的现有审查步与
  四个单元技能角色节。
- **动作**：四个阶段分别声明 stage、track、scope 或
  `review_kind=build_prd`，并把问题集改为指针；
  make-decision 第 7 步与 build-code 终末节尤其要写真实范围；
  build-plan 删除 A/B 与 red/blue 分路文字；
  四个阶段面各加一行「不归本面：逐包／逐任务／
  逐 Phase 的单元审查」；
  四个单元分别声明 `unit=decision-maker|phase-maker|task-maker|run-phase`
  与对应 surface；模板只留记录壳与指针；
  在 `review-protocol.md#上下文包` 写清四个身份落点；
  单元身份只在技能、合同、协议三处可读，不要求 P3 跑单元审查。
- **输出 / 失败**：读者能从每个现有审查动作到达统一入口
  并说出身份；阶段缺声明、声明与对象不符、
  只有身份未接动作不通过；单元字段缺或三处不一致不通过；
  单元这四处本卡只交声明，**没跑真实审查即 AC-REVIEW-001
  对应分面记 incomplete**，承接归 P4/T008（不写成已兑现）。
- **边界 / 禁止改动**：不改 `steps.json`、步骤首句、
  审查次数、`skills/wh-review/SKILL.md`、`runtime/review/stage-materials.json`、
  schema、catalog、manifest 或其它 Phase。
- **依赖**：T006；先取得四个单元技能的当前原件与来源边界。
- **测试层级 / 技能**：G-2 纯文档与独立人读；
  主技能 backend-testing。结构检查只证结构可读，
  身份效果由独立读者判定；UI、服务、迁移不适用。
- **场景 / 夹具或服务**：正常输入是四个真实根技能与四个单元技能；
  反例为阶段只有动作没有身份、两个阶段都声称 build-plan、
  单元身份字段三处不一致；单元没跑审查不算反例；
  缺件只记覆盖限制；只读真实文件，不创建临时服务。
- **RED/GREEN 门禁命令**：`node tools/cli/verify-structure.mjs`
- **预期退出码**：客观结构检查预期 0；不执行 RED。
  身份读回未执行时保持 incomplete。
- **RED 目标失败**：ORACLE-P3-REVIEW-IDENTITY-WIRING；
  目标断言「身份声明未接动作时拒绝」当前失败：
  纯文档无新增运行行为，不制造 RED；
  客观替代是独立读者逐步文档审查并重放结构命令，
  缺声明、矛盾身份和未接调用反例必须被识别。
- **RED 证据**：N/A — 纯文档任务，无新增 runtime 运行行为；风险为审查者误把文本存在当成接线完成；客观替代为独立读者逐步文档审查并重放结构命令。

- **GREEN 判定器**：ORACLE-P3-REVIEW-IDENTITY-WIRING；
  结构命令可读，独立读者仅据实际方法指出
  每处统一入口与真实身份，并核身份到达现有审查动作；
  四个单元的身份字段在技能、合同、协议三处一致可读；
  只有身份没接动作、只有动作没身份及身份矛盾均不得当完成。
- **证据**：`quality/tests/p3-review-identity-structure.output`、
  `quality/evidence/p3/review-identity/readback.md`；
  当前均 unavailable；无 RED 原件，理由与替代见上。
- **覆盖上限**：只证当前八处方法与独立阅读；
  结构接纳不等于替代已执行；
  不证明未来调用一定执行，也不证明其它 Phase 的步骤首句完成。
- **停止 / 恢复**：根文件当前审查步无法定位、单元供件未交回、
  身份冲突或未按 T015→P4/T007→P4/T008 交回时停该处，
  回 T015 原写主或主会话；只修当前段，保留其它文件与原读回失败。
- **完成**：前置（不作完成条件）：结构命令有真实 cwd、argv、exit。
  完成条件（只写效果）：独立读者能复述四个阶段各自声明，
  从现有审查动作到达 wh-review；
  四个单元的身份字段在技能、合同、协议三处一致可读；
  四处阶段身份到达真实审查动作；
  四个单元的真实审查动作由 P4/T008 交回前记 incomplete，
  不写成已兑现；
  阶段只有身份没接动作、身份矛盾时被拒绝；
  缺件只记覆盖限制，读回未执行记 incomplete。

## 派发预算

- `phase_budget={soft_min:115,hard_min:230,source:provisional}`（派发器按本节标题定位，逐个比对 soft_min／hard_min 数字）。

本次写卡由 `p3-redesign` 一份新上下文完成调研、候选、收敛与落卡。
主会话另派未参与写作者的判卡、首卡回读与异源审查，
执行者不自审冒独立结论。

- **各次派发做什么**：执行者写 research、Phase 卡和自评；
  判卡者核目标、验法、反例、包表覆盖与写集；
  回读者只沿卡内指针答首卡六项；
  异源审查者独立读同一卡与原文，不读另一审查者的结论。
- **哪一段与谁并行**：P3 设计可与 P1/P2 设计并行；
  实施阶段的共享技能、合同与脚本不并行写，
  按 P2→P3、T006→T015、P3→P4 的真实交回顺序串行。
- **超过预算写理由**：本卡没有额外派发；
  确需新增时由原派发者写原因、代价与批准来源。
- **审查轮次**：本卡不定义产品轮次；
  写卡审查只沿 phase-maker 当前合同执行。
- **回读不属于派发预算**：首卡回读、两卡读回、来源读回与
  身份读回均保留独立原件，不与判卡合并。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计（全局权威）`
- **写入集**：`skills/wh-review/SKILL.md`；
  `skills/wh-review/contracts/make-decision.md`；
  `skills/wh-review/contracts/build-plan.md`；
  `skills/wh-review/contracts/build-code.md`；
  `skills/wh-review/contracts/unit-card.md`（新增）；
  `skills/wh-review/contracts/unit-section.md`（新增）；
  `runtime/review/stage-materials.json`；
  `skills/wh-review/scripts/review-materials.mjs`；
  `skills/wh-review/scripts/simple-review-runner.mjs`；
  `tests/contract/review-materials-contract.test.mjs`；
  `tests/contract/ui-stage-review.test.mjs`；
  `tests/contract/review-axes-contract.test.mjs`；
  `skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`；
  `skills/unit-kernel/references/review-protocol.md`；
  `skills/decision-maker/SKILL.md`；
  `skills/decision-maker/templates/cold-read.md`；
  `skills/decision-maker/templates/adversarial.md`；
  `skills/task-maker/SKILL.md`；
  `skills/phase-maker/SKILL.md`；
  `skills/run-phase/SKILL.md`；
  `skills/decision-maker/scripts/dispatch.mjs`；
  `tests/contract/dispatch-quality.test.mjs`；
  `workflows/make-decision/SKILL.md`；
  `workflows/build-plan/SKILL.md`；
  `workflows/build-prd/SKILL.md`；
  `workflows/build-code/SKILL.md`。
  索引作者后续以 `phases/index.md#execution-index` 同源指针替换本清单。
- **依赖**：P1、P2；P1 提供意图，P2 交回 dispatch 当前状态。
- **消费者**：Phase 4 审查口径作者、P6/T013（wh-review 两卡所在节的后写者）、Phase 6 最终验收者。
- **gate_cmd**：`node tools/cli/verify-structure.mjs` 与
  `npx --no-install vitest run tests/contract/review-materials-contract.test.mjs tests/contract/dispatch-quality.test.mjs tests/contract/ui-stage-review.test.mjs tests/contract/review-axes-contract.test.mjs skills/wh-review/scripts/__tests__/simple-review-runner.test.mjs`
  （真实路径，不写未导出变量；与「怎么验证？」命令 A／B 同源）。
- **oracle**：ORACLE-P3-REVIEW-CONTRACT；
  T005、T006、T015 各用本卡的 ORACLE-P3-REVIEW-* 子判定器。
- **evidence_path**：planned: quality/evidence/p3/acceptance-readback.md
  由 T005 在验收执行时生成；当前不存在。
- **STOP**：P1/P2 原件未交回、共享写主不一致、保护句误删、
  输入仍内联全文、A/B 与 red/blue 分路仍在或真实审查不可用时，
  保原失败并回对应写主；代码缺意图只记覆盖限制，
  不写成代码 finding 或阶段门。
- **覆盖 AC**：AC-REVIEW-001、AC-REVIEW-002、AC-REVIEW-003
- **Done**：前置（不作完成条件）：Phase gate 有真实捕获，
  目标 RED/GREEN 同源且负例可识别。
  完成条件（只写效果）：AC-REVIEW-001 由真实审查指出
  意图差距与受影响者；结果卡与修复卡由实际生产者交付，
  主会话原样发送并留下独立读回；
  make-decision 与 build-plan 两处阶段身份到达真实审查动作；
  其余六处的分面按验收 4 的表逐处记 incomplete 与承接 owner，
  不写成已兑现（AC-REVIEW-001 的完整通过要等六处各自交回）；
  八种审查的提示词与标准只在一处，A/B 与 red/blue 分路不存在；
  审查第一句判意图兑现，只列字段却判通过被拒绝。
  AC-REVIEW-002 由八面真实包、送到正文、两块计划规则块、
  生成指令与缺料反例分别支撑；
  AC-REVIEW-003 由独立审查者实际沿六列表回原始来源。
  执行时逐条记档位与证据指针，不预填 pass；
  真实审查或读回未执行记 incomplete，
  外部不可用记 unavailable 及恢复条件。
