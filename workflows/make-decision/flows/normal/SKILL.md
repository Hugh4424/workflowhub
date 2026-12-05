---
name: make-decision-normal
description: 普通任务在定方向内完成方案审、一次确认、实施与整次代码审，然后收口交付。
---

# 普通流程

## 材料、身份与读取点

先只读根 SKILL「入口路由」及 decision-log.md「级别与路线」，选中本路线后执行以下步骤；不重跑复杂15步。流程步骤、实施/审查、收口、验收各在到达时重新读取同一节，缺失按复杂并记具体缺口与owner，不把未答当授权。判级只认用户选择与它自己的原 ref，级别不写入新字段。接手者做首动作前，先读原提供者在执行首行写下的任务性质与所选路线：性质与档位分开，性质只由原提供者按原需或原答 ref 写，性质不明时只保事实、影响范围与具名 owner，不凭标题或模型名补定值。新功能先追真实调用与数据形状；故障先在原入口稳定复现再一次缩一个输入；重构先固定旧行为再迁 caller。

本路线所有方案、确认、实施、测试、适用审查与收口都在 make-decision 内完成，只写 make-decision 一行阶段事实；不写 build-code 阶段行。spec、独立 Phase 与纯指针 phases/index.md 是材料，不是阶段执行。复用 spec-specify/spec-plan 原方法，按 AGENTS post 材料覆盖条款写入；不得新增运行时 Phase 数量 gate。

不写死问题数或轮数，收敛以真实未决清零为准；零未决写来源与理由，跳过是不调用，不用空跑或复制技能充数。每项未知保实际缺口与下一owner。

需求变化触发新一轮讨论：用户新增或修改需求、范围、验收或非目标时，必须新起一个 talk 批次，不得以「前一批已问完」或「当前 chat 消息」替代；新批次记录触发它的需求变化原 ref 与批号。零问题仍合法，但必须写明已问过什么、为什么无问题，不能只写「无问题」。进入逐模块收敛前先做一次 grill 检查：方向、范围、验收三项若有未答问题，必须问；三项都已答且无新问题，才可记「无问题」并写理由。

流程执行者选步骤前读取「级别与路线」；确认后实施与组装审查前读取「级别与路线」；反思与物理交付前读取「级别与路线」；逐 AC 对账前读取「级别与路线」。原 ref 缺失或不可回读、该节或关键事实缺失时记具体缺口与 owner，按复杂路线处理，不冒用户授权，不用另一节重复原值兜底。

## 步骤证据与退出

完整路线的步骤证据沿用根 SKILL 检查器：状态列未收敛或证据类具名缺口影响退出，格式/命名缺口只报告；合法旧形状不因非零被误拒。
本路线保留正向对照，不把两份旧 mini（同卡 P8:100）或格式通过当作步骤完成。

## 中途重判

每次取得真实改动与影响证据、准备继续步骤或审查时，对照已选路线承诺的交付物、AC、独立用户故事是否变化；核跨层或层间影响，以及新增架构、迁移、权限、安全等未知风险。真实 diff 与影响证据用于说明变了什么，不凭 diff 大小或 Phase 数量改级或加审。普通续步遇到持续失败或长耗时，先找新事实、改假设或换方法；耗时与失败次数不撤销授权，原失败保留，不自动停，也不因此把普通任务改判。

发现超出原判断的影响就暂停相关路径，按根 SKILL「入口路由」展示新增事实、再问一次类型、等真实答复、记新事实，不再生成新推荐；未答不得改级，保留原选择和待答，其余授权内安全工作继续。已有授权继续有效，分别核对当前授权是否涵盖改动、真实写集是否越界；新增方向或范围未获许可时回用户选择，只停该相关路径，审查建议不能代用户改级。

在同一决策记录 decision-log.md「级别与路线」追加变更，保留旧级别与旧判断，写新增事实、证据原 ref、用户真实选择或未答、理由、新范围与影响；入口取值沿唯一原 ref，不复制原始返回，不改写历史判断。

升级保留已完成的方向、方案、spec/Phase 与实施，只补未做步骤与适用审查，已写代码补一次代码审，不重做调研；按根 SKILL「升级到复杂流程与材料接管」逐项核已有输入和真实缺口后接续。只有用户明确选择才降级，并记录理由与新范围；代理只能建议，不得自动降级。风险未变保持原级别与原路线，风险未变不加审；小改动按 run-phase 第 8 步自派独立审查与独立测试，不由改级取得，不因“看起来大”改判。

## 步骤

### 1. `entry-route` — 入口与级别

**产物**：四档问法与真实原答（「- 用户选择：<档位>」紧跟「- 原 ref：<可回读 ref>」两行）只写在决策记录「级别与路线」同节；未答保持未选。

**进入下一步条件**：接手者先读「级别与路线」的真实原答并按这一档执行；原 ref 可回读；缺原 ref 或未答记缺口并停该路径，不把推荐当已选、不按推荐开流程。

### 2. `outline-hypothesis` — 完整大纲

**产物**：目标、边界、模块方向假设、验收与推翻依据可读。

**进入下一步条件**：模块与独立交付结果能对应，假设不冒已定方案。

### 3. `internal-research-talk` — 内部调研与真实问答

**产物**：实际执行内部调研，按 knowledge-graph 先图后源，再用 talk-with-zhipeng 消费结论、候选与真实答复；外部仅按会改变方向的缺口。

**进入下一步条件**：真实内部原文/结论与未决可定位，不用空skipped代替；未答不当已选。

### 4. `module-convergence` — 逐模块收敛

**产物**：派遣子代理执行 spec-maker 技能逐包收敛并当次交出本包三处文件。这一包由第四步派出的 spec-maker 自己完成剩余收敛；普通档仍出完整十一格卡、一次方案审与一次冷读（卡形状与归属按内核 R6），不另立第二套收敛清单：接包、只核真未知、收敛方向并写已定判断；未定轴留第五步澄清。每包交出的终点是规格增量、独立 Phase 与索引行三处同时存在。深度随模块。方案可实现的四问与三件取舍只读 `skills/wh-review/contracts/unit-card.md#方案可实现四问`，本步不另写判据。

**在途与提问**：在途上限读内核 R2（一包收敛后立即补一个就绪包；数字只在 R2，本处不复写）；提问排队读内核 R3（问答串行、一次一批、未答不代答）。

**进入下一步条件**：本包真实未决清零，零未决写来源与理由；包边界、已答与未答都能指到原件；同一实例已经持笔，第五步由它续写，不另派作者重读整包调研。

### 5. `write-light-materials` — 写方案与Phase

**本路线派谁**：本路线派 spec-maker 单元（`skills/spec-maker/SKILL.md`）；它在写任何 spec 增量之前派**专职 spec 写者**（只读 `skills/spec-specify/SKILL.md`）：它只交 spec 增量、不兼写 Phase；写 Phase 的是本步同一 spec-maker 实例，两件事不是一个人做。

<a id="six-class-dispatch"></a>

**六类派发口径（本路线唯一一份；主会话只读这一节就照它派）**：本路线第 4、5 步派活时，六类同名同序逐条答；单元技能只留自己的义务，不重复这批标准。

1. **派几个**：本路线派 spec-maker 单元（**这一层**）；它在写任何规格增量之前派专职写者（**下一层**），两层不是一个人，写 Phase 的仍是同一 spec-maker 实例。
2. **什么时候派**：第 4 步接包即派 spec-maker 实例；写任何规格增量之前由它派专职写者；写 Phase 不另派作者。
3. **能不能并行**：同一实例串行走完 12 步；只有互不依赖的包才可同批并行。在途上限只读 `skills/unit-kernel/SKILL.md` 的 R2，本处不复写数字。
4. **上下文谁准备**：spec-maker 自己接包、只核真未知；派发者给需求与意图翻译表、`spec.md` 当前材料与写集边界。
5. **审查谁触发**：spec-maker 实例在产物就绪后自派同源对抗与外源 bundle 各一份，有测试面时才另派独立测试一份；个数与批次读内核 R1；主会话只收原件与摘要。
6. **谁向用户提问**：主会话问，一次真实答复；spec-maker 不直接找用户，真歧义交派发者转主会话用 talk 问。提问门槛只读 `skills/unit-kernel/SKILL.md` 的 R3。

**产物**：由第四步同一 spec-maker 实例续写，不另派规格作者重读整包调研；spec 在极简五类节基础上加现状、备选与依赖；逐行POSIX写集、AC、oracle/测试命令与风险齐备；1–2 个 Phase 与纯指针 phases/index.md。这三处落盘后，由同一 spec-maker 实例按 `skills/spec-maker/SKILL.md` 的「本包产物谁审、审完谁接？」与根节 `business-document-review` 第一小节实派本包文件审，结论交下一依赖包作者；同一实例接回原发现。

**读取**：方案作者先实际读取 skills/spec-clarify/SKILL.md 原方法，提供当前 spec、已确认上游决策材料与受控 named-artifact callbacks，沿原输入合同核对，不自行发现项目路径，也不启动 build-plan。

**分类**：逐条区分 Locked upstream decision（已答/已定上游决定）、Upstream unresolved item（上游明确留给规格的未决项）、New ambiguity（草稿中新发现歧义）。继承真实已答与适用范围、原选项/顺序/推荐和语义，不给已定决定换名重问。

**十维核对**：对原始需求与当前事实逐项核 user journey、page/surface、data/state、success、failure、permissions/actors、integrations/external effects、non-goals、deferred handoff、acceptance/evidence。unknown/deferred 保真实缺口，写影响范围、具名 owner 与下一动作，不补造事实或决定；这只索引未决，不另建规格或账本。

**分支与续步**：无实质歧义时显式记录 trigger=false、具名原因和零开放方向问题，这是已执行核对的结果，不是免读原方法。有实质歧义时仅当前 frontier 中已具前提的独立轴批问，不提前问依赖轴；发布卡即归还控制，结束当前调用。未获真实回复不修改 spec、不启动审查、不推断或代答；真实回复后按原方法续当前第5步，仅续已具前提轴，部分未答仍留未决，已答不复问。环境事实由 agent 核实，冲突 locked 决定的候选不伪装新选择；无法在原决定内成立就报告具体矛盾与修复条件，不能让用户补造选项。此处澄清不新增方案确认点；原一次确认顺序不变。

**进入下一步条件**：本包已审且未被退回；默认 1 个 Phase，确有独立交付单元才 2；数量是作者义务，不新增runtime gate。spec-specify/spec-plan 与 spec-clarify 原方法实际消费完，有驾驶舱则按下节更新。本包未收敛不得启动下一包或先落其文件；最后一包也先审再进第六步。卡由 spec-maker 随回传交出；主会话收到包收口通知后原样贴卡，再取确认；单元自己贴的不算交付。

### 6. `detail-review` — 一次方案审

**产物**：沿 wh-review 现有 detail 细节轨做整体方案审一次，完整材料、真实provider终态、原始finding/失败及处置可回读。另由没写任何包、也没参加第一层本包审的人按根节 `business-document-review` 第二小节做一次全套文件审；两路同批可发，但对象、原件与结论各一份，两路的原结论与处置都读回。

**进入下一步条件**：已完成逐模块收敛；不新增逐模块的方案卡重审；每包业务文件的文件审仍按第五步派，审查失败/不可用保持真实，方向与验收分歧交用户，不伪造通过。detail 读完整 decision-log，不以业务文件冒日志对象；整体核读真实全套，不以 detail 结论冒整套；两路都无未处置阻塞才进第七步。第 7 步前按 `skills/spec-analyze/SKILL.md` 原方法对本次草稿与真实原件做一次只读一致性核对（这是第 10 步同一方法在确认前的确认准备，不新增步骤、不建审批门），其结论与两层原件一并交第七步确认主持者；实施后第 10 步的同一核对仍照原样执行。

### 7. `approve-solution` — 一次确认

**产物**：用户对方向＋方案的真实一次确认。确认前同批展示本包审与整套审两份原件、各自结论与未闭环，再取这一次真实答复。

**进入下一步条件**：对 N6 两次确认的降级：跳过单独骨架确认，理由是方案审前已收敛，确认方案即确认骨架；未答停草稿，确认后才实施。展示对象与两层原件对不上时不取确认；原真答不由实施者代签。

### 8. `implement-and-test` — 实施与目标测试

**产物**：确认后实施，逐项比较 git diff --name-only 的真实 diff 与声明写集；跑目标测试保存命令、cwd、退出、回执与AC结果。越界写及失败各记具体路径/测试名、原因和原件。

**进入下一步条件**：越界暂停该路径回用户选择，测试失败暂停物理交付，按 diagnosing-bugs 修到通过；无法修保原件，仅用户真实接受具名剩余风险/责任人后继续，未答不继续。

### 9. `implementation-review` — 整次实现审一次

**产物**：主动调用现有 review --action=record --stage=build-code 入口发起代码审，直接复用 workflows/build-code/SKILL.md 的审查面、材料与 provider；整次实施一次，不按 Phase 分审或裁剪整工作区真实 diff。输入含当前spec、完整AC/验收、目标测试回执/原件、真实改动路径与diff、声明写集、阶段合同及所需镜头。

**进入下一步条件**：请求/结果绑定同一 task_id；stage=build-code、review_scope=phase、subject_kind=phase、review_kind=null、phase_id=null，保持P2窄fulltuple，不省略身份冒null。审查记录挂 build-code 名下且落 quality/reviews；任务阶段仍是 make-decision，不写 build-code 阶段行。报告写清差异：「审查面是 build-code，任务阶段没跑 build-code」。按原build-code同次OCR与Standards/Spec补充方法保存各轴原件/失败/覆盖，不新增mini规则或逐Phase审查点；有效finding修复回原实施者，仅复验受影响case。

### 10. `reflect-and-handoff` — 一致性核对与反思收口

**产物**：验收者再读级别与路线，按 spec-analyze 对照真实原件与缺口；stage-reflection 写业务仓 specs/Improvements.md 经验或具名无发现依据，越界不可用不回落工具仓；内部 stage-handoff 发布并读回唯一绝对路径。

**进入下一步条件**：归纳→分类→真实阶段成本→发布→报告沿原owner，同一窗口只测一次；失败写本阶段无记录与原因，不填0。反思不做Git，审查身份差异与实际测试限制同报。

在原出页条件已触发或已有当前驾驶舱时，逐AC结论形成后按 skills/answer-as-page/SKILL.md 共同接口首次核对并刷新页面与同名侧车；未触发具名说明，不强制出页。

### 11. `closeout` — 物理交付

**产物**：实现与适用审查结束、有效finding处置后调用 stage-close；PR正文读当前spec，按授权执行提交/PR/合并，最终归档清理前展示实际范围并沿原owner取得一次真实确认。

**进入下一步条件**：收口执行者再读级别与路线与真实测试/审查原件，确认stage随实际make-decision；交接可独立读回，物理交付与反思分开，失败/未执行/清理分别说明。

物理交付/PR完成后在同一出页条件下按 skills/answer-as-page/SKILL.md 同一共同接口用 `stage-closed` 与新报告第二次核对并刷新页面与同名侧车、保旧件；仍属make-decision，不新增阶段或审查。环10只取报告事实，无真实交付声明不伪填PR，声明待交付时记skipped。

## 技能清单

下表逐项承接父 PRD 原31共用技能分母，必需／按需／跳过写在各自流程，不建中央矩阵。除退役项外统一读取 skills/<name>/SKILL.md 的唯一原定义，条件未命中就在当前日志写具体未触发理由，不因表中有名字而加载或调用全部技能。

| 技能 | 适用 | 触发或未触发理由 |
| --- | --- | --- |
| `mini-task` | 跳过 | 原31分母保留其名；独立路线已退役，入口能力改由 workflows/make-decision/scripts/entry-evaluation.mjs 承接，不读已删技能。 |
| `talk-with-zhipeng` | 必需 | 大纲、模块或任务卡收敛中的真实问答消费原方法；未答保待答。 |
| `decision-log` | 必需 | 每次来源、决定与未决项写入当前唯一日志前读取原方法。 |
| `deep-research` | 必需 | 调研步骤按真实缺口读原 R0–R5 方法；内部必做，外部仅按缺口与授权。 |
| `anysearch` | 按需 | deep-research 的外部发现获准且有真实缺口才调用；否则写未触发理由。 |
| `grill-with-docs` | 按需 | 出现已解决领域术语/冲突或需要质询时读原 owner；无触发留有源 no change 理由。 |
| `spec-clarify` | 必需 | 第5步先消费原方法的三分类与十维核对，再判问答；无实质歧义显式 trigger=false、具名原因和零开放方向问题，已答不复问。 |
| `spec-specify` | 必需 | 写方案步骤复用原方法与 WR001，产本级 spec，不启动 build-plan。 |
| `spec-prd` | 跳过 | 当前路线不写PRD，已有真实需求材料直接消费。 |
| `spec-analyze` | 必需 | 第 7 步确认前、确认后及收口前各按原方法核材料、真实答复与实际原件，一致性不冒验收。 |
| `testing-system-blueprint` | 按需 | 需要确定新测试方案时消费；已有明确目标 oracle 则直接使用，不重建体系。 |
| `test-routing-advisor` | 必需 | 实施前按真实 changed files 选择 simple/feature/fullstack 与针对性测试路线。 |
| `backend-testing` | 按需 | 命中后端/合同面才实际读并执行目标正反例；无后端写集写不适用。 |
| `frontend-testing` | 按需 | 真实前端写集才读与执行；无前端改动不调用。 |
| `fullstack-slice-testing` | 按需 | 跨端真实调用链才读；超出本级风险先沿级别与路线回用户选择。 |
| `isolated-browser-qa` | 按需 | 产生页面或真实浏览器可见变更并需要验收才读；无页面/浏览器面写不适用，不冒截图通过。 |
| `project-norm-init` | 按需 | 已授权目标确需新UI工程时读；无新工程不调用，风险扩大先重判。 |
| `design-source-readiness` | 按需 | 存在需消费的真实设计来源时读取；无来源或无UI设计面写未触发。 |
| `frontend-prototype-render` | 按需 | 需要真实原型帮助用户选择且在授权内才读；不靠原型替正式实现或验收。 |
| `frontend-component-quality` | 按需 | 真实UI组件改动触发原质量检查；无组件写集不调用。 |
| `wh-review` | 必需 | 方案审沿 detail 轨一次；整次实施一次代码审沿 build-code 面/provider。 |
| `intake-decision-review` | 跳过 | 普通不另开方向审查点；不把 intake 方向 lens 塞进 detail 包。 |
| `plan-ceo-review` | 按需 | 方案/方向审查真实选中产品镜头才读，不额外发起审查轮。 |
| `review` | 必需 | 整次实现审引用 build-code 同源 Standards/Spec 方法与同scope材料，轴不增审查点。 |
| `simplicity-guard` | 必需 | 当前方案取舍或已有审查 packet 使用原 P0–P3/并发镜头；不单开审查。 |
| `plan-design-review` | 按需 | 存在实际设计面且当前方案审选择该镜头时消费；否则记录未触发。 |
| `architect-code-review` | 必需 | 代码审同次补充轴复用原方法与完整AC，不增加逐Phase审查。 |
| `diagnosing-bugs` | 按需 | 真实测试RED/失败或性能回退时读原紧反馈方法；无失败不空跑诊断。 |
| `stage-reflection` | 必需 | 阶段末一次归纳、经验、交接、真实成本；局部Phase不另开成本窗口。 |
| `stage-handoff` | 必需 | stage-reflection 内部发布并独立读回同一份交接，不重复发布。 |
| `resolving-merge-conflicts` | 按需 | 已授权物理交付遇真实merge/rebase冲突时读；无冲突不调用。 |

材料作者另须在写方案步骤读 skills/spec-plan/SKILL.md 原 Phase+纯指针索引方法；它不替换31分母。 answer-as-page 与 stage-close 也不替换原31分母：前者按下节出页条件消费；后者在最后一步物理交付消费 skills/stage-close/SKILL.md，授权与最终close确认沿原owner。

## 驾驶舱

刷新时点：骨架确认后、每细化完一包、方向/范围/验收发生实质变化、Phase定稿收口前；使用同一页面owner串行刷新。

到达出页条件时调用 skills/answer-as-page/SKILL.md 原方法：三个以上相关概念、分支、多维对比或层级关系适合出页；没有这些信息形状时记录未触发理由。符合条件才由本流程主会话作为生成 owner 调用，不以示例数据或产物存在冒真实生成。

出页后骨架确认用 `skeleton-confirmed`，每包进入 decision-log 收敛后用 `package-converged`，用户确认的方向/范围/验收实变与 Phase 定稿实变用 `direction-scope-acceptance-changed`；Phase 审后提交与 norm-sync 后用 `phase-closed`。由本流程主会话在真实时点调用 answer-as-page 同一事件入口，不手拼 pageData；只改措辞或指针不生成。路径由调用者指定，默认任务库证据区 overview-<date>.html 与同名 .nodes.json；同一页面 owner 串行更新，先读旧页/侧车，安全原子写，中断保旧件与真实失败。

页面按skills/answer-as-page/SKILL.md 原 owner 的当前页面结构读取当前材料、task facts、测试、审查、真实改动；缺环标「缺」，未产生写「尚未产生＋到时会填什么」。顶部显示 decision-log 的 sha256/字节/行数指纹、时间与当前步骤。页面是只读派生，不新增进度账本，不反写任务事实；来源、比较基准或工具缺失如实记录。生成/QA 仍沿 answer-as-page 与 isolated-browser-qa 的真实场景；未生成不报页面通过。

## 方法来源与失败

方法写作指向 skills/spec-specify/SKILL.md「技能写作规范（WR001）」；本流程仅编排，不复制专业方法。原始执行、测试、审查与用户答复沿现有记录接口保单份，失败和未执行保持真实。表与正文通过只证明材料契约，真实调用/页面/同范围减负与成本必须按当前spec验收，未取得写 incomplete 与具体条件/owner。
