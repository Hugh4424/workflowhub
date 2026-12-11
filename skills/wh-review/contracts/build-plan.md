# Build Plan 审查合同

审查当前提交的材料。provider 只读取 bundle，不访问真实仓库、Git、一般 shell、网络或宿主路径。只有实际 host transport 已证明原生硬包根、工具及环境边界的 Codex，可用 cat、sed、rg 等只读文件查看命令读取该 packet 内声明的路径。这不是一般 shell 许可：仍禁止写入、Git、网络、父目录、宿主材料、Agent/subagent 和 wait/poll。原生权限的 minimal runtime 例外只用于工具运行，不属于审查材料。

## 哪些作者单元复用本合同？

spec-specify、spec-plan 与普通路线 spec-maker 的作者单元也复用本合同的实质判断，
不借 build-plan 阶段审查补签，不写阶段 row，不套阶段 red/blue pair。
作者产物就绪先执行 `skills/wh-review/SKILL.md#author-review-dispatch`，
身份与 stage 配置按该处映射；以下是单元材料分支，不替换后面的阶段材料合同。

- `unit=spec-specify`：unit_material 是完整当前 spec 字符串，含唯一 Appendix A。
  对照确认决定与所属意图，核需求解释、验收流程、测试标准、架构边界的实质内容。
  spec-plan 尚未产出的代码锚点、Phase 全文与 index 不伪造为已提供；只判本次规格承诺。
- `unit=spec-plan`：unit_material 是 `{spec, phase_authorities, phase_index}`。
  spec 为当前完整正文；phase_authorities 为每个本次实际路径到完整 Phase 正文的 map；
  phase_index 为纯指针 index 正文。全文与索引须对应，不能只送摘要或一张卡冒整计划。
  本面核全局设计、依赖、共享写主、验法与跨卡连接，不补签 phase-maker 的单卡审查。
- `unit=spec-maker`：复用上述整体计划输入和判断，真实发生地是 make-decision/detail，
  以该地配置选源。**材料范围按「本次审的那个包」取，不取整份计划的全部 Phase**：
  `phase_authorities` 只需含**本包新增或改动的 Phase 全文**，`phase_index` 给索引正文（用作路径与依赖核对），
  已完包只按只读「相关上游」交出，不塞进本层必审对象。这条与
  `workflows/make-decision/SKILL.md#business-document-review` 第一小节同一条
  （「载体是整包，本层只看本包增量、本次 Phase 与 index 本包行」），两处不一致以本节为准。
  理由：整份计划的全部 Phase 随包数增长，到 24 卡时已达 2,128,232 字节，必然撞 carrier 上限；
  而本层要判的只是「本包增量对不对」，把已完包 20 张卡一起塞进来既不必要也会把上限撑爆。
  **超限即阻塞，不许分片、不许截断、不许换身份**：材料超过 carrier 上限（当前 4 MiB）
  或索引 Phase 行数超过 24 时，本面**直接阻塞并记 `unavailable` + owner + 恢复条件**，
  不改成分片多轮、不截正文、不把整计划拆成单卡冒充已审。分片会让「一次审整包」这个前提失效，
  而它正是本面判「本包增量对不对」的唯一基础。
  本体由原 P10 后续创建，现有身份接入不证明本体或真人业务已实现。不产规划 PRD，不用聊天方案卡替代三物实质。
- 上述单元都给 intent_translation、source_refs、context_packet；来源中提供已确认决定、
  原需求与真实答复，context 给本次必要的真实代码／供件事实，不含作者自评或前序发现。
  指针必须有包内可读原文字节，缺原文只能报告对应覆盖限制，不能由文件名推已读。
  review_instructions 沿原组包器生成，未声明键仍拒绝。

完整本对象必须可读；卡／节面的“不给整 spec、多卡全文”不适用于这些整体作者。
不混入无关整阶段材料、别人的自评、实现运行结论或额外权限。
超现有 carrier 预算保具名材料错误，不截正文或换成单卡身份。

## 材料与问题

post 先读 `decision_baseline`，再读当前 `draft_spec`、验收标准、独立 `phase_authorities` 与纯指针 `phase_index`。
原始需求是可选的短摘录。各 Phase 全文可读，不拼成另一份 plan/tasks。
pre/history 仍按旧 approved spec、draft_plan、draft_tasks 的既定范围审查，不冒 post 当前材料。

post 的 `requirement_index`、`phase_risk_index` 与 `decision_log` 是可选键：**提供了**就按下列段核对并在结论里引用；**没提供**就把「未提供」写进 evidence 的覆盖限制，说明因此哪几条无法核对；提供了却缺条目的，既写覆盖限制也给一条点名条目的 finding。不得用推断补齐：

- `requirement_index`：每条需求的编号、原始需求原文的可回读 ref 与 sha256、用户答复原文与位置（文件与行号，或消息标识）；缺一条就在覆盖限制里点名缺哪一条并给一条 finding，不据此判整份索引作废。
- `phase_risk_index`：每个 Phase 的失败后果、回退/恢复、外部依赖、不可逆动作、owner 与未覆盖项。
- `decision_log`：用户答复与已确认决定的原文索引，只读引用，不改写、不以摘要替代；它不是 `decision_baseline` 的替代，两者并存时用原文核对基线是否忠实。

未提供上述可选键时，把「未提供 requirement_index／phase_risk_index／decision_log」写进 evidence 的覆盖限制并说明无法核对的范围；不得把未提供当作已核对。
`context_map` 中同名段与 `requirement_index`／`phase_risk_index` 是同一事实的两种承载位，两处都提供时必须一致；不一致按材料不完整记 finding。

每个 Phase、每条 AC 都回答同一四问，不分院派、不分成两路；需要第二来源时只写「两个独立审查者」，两人答同一套问题、各留原件：

- **方案成立吗**：逐条对照基线中的需求与真实答复，核方案是否回答承诺；缺设计与缺判据分别说明。
- **验收可判吗**：寻找“测试会绿、承诺却失败”的反例，核失败条件是否可观察、能否证伪。
- **范围越界吗**：挑战前提、依赖、共享写主、回退与不必要的新能力，指出未经确认的扩范围，提出更小可行替代。
- **风险覆盖吗**：独立读者能否定位首改路径、实际命令、oracle 与失败恢复；沿完整 Phase 正文核真实消费者与命令，不以文本自洽充当判断。

结论写进 finding 或 evidence 的比对范围。答不出或答“无法判断”就是 finding，写第几问、缺哪份证据、该谁补；四问都不成问题时不写 finding。
共用十二问、第一句判意图兑现与五项通用标准只读 `skills/wh-review/SKILL.md`；本文件只写本面四条差异。

### 先看四条（十二问在本面的落点）

本面原先没有「先看 N 条」机制，只有上面四问；四问与本合同三节结构不同构，不能靠照搬卡面的六节落点来补。本条按本面自己的结构写：四问是主干，下面四条是十二问在本面的**落点**，每条给可判形态。

1. **方案成立吗 → 第 1 问（意图可实现性）**：可判形态——审查者指到「这条意图的用户结果由本计划哪一步产生」，即哪个 Phase、哪条 AC 对应的实现动作会产生它；只写「已承接」「已覆盖」指不出产生步骤，按未答记。
2. **验收可判吗 → 第 5 问**，加**第 7 问（最简性）**：第 5 问的可判形态是「弄坏哪个输入会红、红在哪条断言」；第 7 问的可判形态是**三个必答槽**——①被否的更简计划是什么（写具体：少切几个 Phase、少改哪些文件、少加哪个机制）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。
3. **范围越界吗 → 第 4、10、12 问**：第 4、10 问的可判形态是给出不做的那部分与它的归属单元；**第 12 问在本面的落点是**：违反十五条产品原则的哪一条（给 `P-` 编号，引 `principle_text` 里那一条的原句）、违反哪条代码规范（给路径与行号）、越了哪条边界（给所有者）。三件都对不上时写「无规范偏离」并说明按哪几处原文核过；只写「符合规范」不给核对对象即按未答记。
   **本面没有原则切片**：`principle_text` 只由八个核心单元面生成；阶段面（build-plan）不带 `principle_source` 也不带切片，第 12 问第①件这一面记 `unavailable`，不凭记忆判、不拿 `principle_check` 当依据。
4. **风险覆盖吗 → 第 8、9、11 问**：第 8 问的可判形态是写出「哪条假设不成立会让哪个 Phase 返工」；第 9 问的可判形态是写出「本计划比必要的多做了哪一件或漏了哪件配套」，并说明删掉或补上之后哪条验收仍成立；第 11 问的可判形态是给出未定项、定它的人与最晚时点。
   - **spec-maker 单元的架构落点（同一第 4 问，不新增问题域）**：本包是新功能时，规格增量的四样与执行时点要能被下一个读者指出——每个承载新功能的模块一块，四样（业务规则／调用入口／执行步骤／唯一合同）各给「锚＋符号」，调用入口行给 `执行时点：<次序>；before(<副作用>)`；锚只认 `specs/modules/<模块>.md#<节>` 或未标准化模块的 `AGENTS.md#核心模块`＋`旧改入口：T005`。可判形态：给一条会红的反例（删「唯一合同」行、或把 `before` 改成 `after`），并指到它在材料检查里报的名字。本面只判「指得到、时点在」，不判模块文档内容正确与真实调用次序。同一落点再问拆并卡：每个模块块先按 `skills/module-split/SKILL.md#split-method` 出拆并卡，缺卡不写规格增量；删掉「运行边界」这一格时 `check-split-card` 报 `NO_RUN_BOUNDARY`，依据只写文件数或目录数报 `FILE_COUNT_ONLY`；答不出就按未答记。

### 方案层问题域（本面适用三个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/SKILL.md`（方案层单轮一节）；
本面收 `spec-maker`、`spec-plan`、`spec-specify` 三个整体作者，按上表取域。**具体问句不在本合同写死**。

| 单元 | 适用问题域 | 可判形态（答案必须长什么样） | 问句填空位 |
| --- | --- | --- | --- |
| spec-maker 普通包整体 | A 意图可实现性、B 最简性、D 隐藏假设 | A：指到规格里产生该用户结果的那一步（哪个接口、哪条命令）；B：给过度设计的代价与被否的更简规格；D：写出未写出的假设与它被推翻时返工的单元 | 拆并卡在不在：每个承载新功能的模块块有没有按 `skills/module-split/SKILL.md#split-method` 出卡；删掉运行边界报哪个码；依据是否只写文件数或目录数。 |
| spec-plan 全局设计与索引 | A 意图可实现性、E 冗余与重复、F 判据有效性 | A：跨卡连接是否成立（哪张卡的输出被哪张卡真读）；E：共享写主重复在哪两行；F：索引能否让陌生人定位首改路径，给一条定位失败的例子 | `〔lead 在这里填具体问句〕` |
| spec-specify 完整规格 | A 意图可实现性、C 规范合规、F 判据有效性 | A：需求解释能否落到可实现的承诺；C：规范偏离（给 `P-` 编号或规范路径）；F：验收能否被证伪，给一条「测试会绿但承诺失败」的反例 | `〔lead 在这里填具体问句〕` |

**填空位怎么用**：位里不写问句时本面按上表「可判形态」那一列问；填了之后以填的为准，
可判形态仍是判据。填空位补问句不算改合同，不触发重新审批；换问题域才算改合同。

### 原则材料三槽（本面 spec-specify／spec-plan／spec-maker 三个单元各自必填）

`principle_source`（必填）：原则原文的位置指针加摘要，形态 `specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`；只装位置不装正文，派发者填这一个。
`principle_text`（必填、入口生成）：入口按 `principle_source` 三段解析（README 定位 `P-00X` 行 → 取组文件名与子锚 → 组文件按子锚切出该条）切出的**那一条**正文；只送命中的那一条，不送十五条、不送整份组文件；派发者填它按 `MATERIAL_FORBIDDEN` 拒。正本仍是 `specs/Principles/`，切片只读、不回写。
`principle_check`（必填）：作者按指针打开原文核对后的结论，三段齐（命中哪条编号 → 为什么撞上 → 怎么改或为什么不该改）。
**锚在 README 里不存在（`PRINCIPLE_ANCHOR_NOT_FOUND`）、组文件子锚处切不出正文（`PRINCIPLE_BODY_NOT_FOUND`）、sha256 对不上（`PRINCIPLE_SOURCE_DIGEST_MISMATCH`），入口在派发前直接拒，请求到不了审查者面前**；只有切片缺失时才记 `unavailable`，不许拿 `principle_check` 当依据。
只放开这一条切片；README 与五份组文件都不随包送达。`spec`／`research`／`design` 三样继续禁，出现仍按 `MATERIAL_FORBIDDEN` 拒绝。

可执行性复用包内 `contracts/authoring-contract.md` 的五问与失败恢复；写作规则唯一读 `skills/spec-specify/SKILL.md` 的 WR001。
文本字段、编号与对齐由既有脚本核对，不以它们代替四轴判断，也不把普通文本自洽问题充当模型贡献。
同批共享路径互斥，跨批共享路径需真实依赖和具名先后 writer。方案替代须在已确认方向内。
Phase 字段、编号、索引或审查记录本身不是继续工作的许可证，不按统一顺序锁住工程正文。

可选 context_map/evidence_map 用于指出直接依赖与可验证的相对路径/行范围。未提供或无法复核时说明限制，不补造依据，不默读整个仓库。required/optional reviewer skills 按当前 stage-skill-plan 选择；适用的 simplicity-guard 只是同一 packet 的只读 lens，不单独运行、生成 receipt 或新的 facts。

## 结果与处置

manifest 的 byte size/checksum 只用于实际附件传输与来源核对，不能认证 WorkflowHub 阶段身份或许可。审查记录存于 `quality/reviews/` 的普通日期编号文件；旧结果保留只读，不用 hash/snapshot 判断能否复用或继续。

只输出 provider-protocol 的一个 findings JSON。具体 finding 要能影响交付，保留来源和严重程度。
每条给五项：锚点用 `path`/`line`；问题用 `issue`；依据在 `root_cause`/`evidence` 引用决定或需求原文；替代方案用 `recommendation`；覆盖范围也写 `evidence`，说明审到哪里、哪里未查及原因。
五项是判断义务，沿既有字段承载，不新增结果必填字段，不按字数或“四轴全齐”制造质量许可。
空 findings 合法，不逼审查者造问题，也不等于通过、完成、逐条覆盖或批准。宿主按实际投递、读取事实与限制说明覆盖，不能由包存在推已读。
无文本、坏 JSON、路径/协议错误、超时、取消及其他 provider 失败保留 unavailable/incomplete，未知处保留 unknown，不伪造成功。

所有真实 finding（含普通 finding）都要有 fixed、rejected_invalid、accepted_risk 或 needs_human 处置及理由。accepted_risk 必须对应具体问题、后果和真实用户回复；普通授权不冒充风险接收，真实安全保护不作为可接受损失。缺回复仍待人决定。普通修复不为追求空 findings 重审；明确新问题或真实变更的必要审查由当前方法决定，不查旧快照许可对象。审查是质量事实，不替代既有人类确认。

**方案结论一节由主审记录作者写**：审查记录 `.md` 里紧跟既有首段结论之后要有 `## 方案结论` 一节，四槽固定（意图能否实现｜更简做法与代价｜隐藏假设｜规范偏离）。四槽正文与「谁写、写在哪、与 findings 互不替代」三句只读 `skills/wh-review/SKILL.md` 的「方案结论：四槽、谁写、写在哪」一节，本文件不复述第二份。provider 只交 findings，不写这一节。
