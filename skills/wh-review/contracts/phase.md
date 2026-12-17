# 计划与规格审查合同（phase）

本文件是 spec-maker 规格审的主合同。provider 只读取本次 bundle，不访问真实仓库、Git、一般 shell、网络或宿主路径；只有实际 host transport 已证明原生硬包根、工具及环境边界的 Codex，可用 cat、sed、rg 等只读文件查看命令读取该 packet 内声明的路径，仍禁止写入、Git、网络、父目录、宿主材料与子代理。

**判断目标**：异源 provider 只找影响交付质量的问题和改进——意图兑现、接线、验收可判、范围、风险与更简做法。文档对不对、字段名、编号、计数、格式与索引齐整由既有脚本（`run-checks.mjs`、`check-stage-steps.mjs`、`review-materials.mjs`）与合同测试抓，不写成 finding；材料键与必填项由入口在建包前校验，审查者不代判格式。

## 本面收谁

`unit=spec-maker`：普通与小改动路线的本包规格增量、完整十一格卡、意图翻译与本次 Phase。真实发生地是 make-decision 的 spec-maker 单元，公开请求带 `stage=make-decision`、`review_track=detail`、`materials.unit=spec-maker`，按单元身份选 `wh_review.stages.spec-maker`；材料按「本次审的那个包」取，不塞整份计划或其它已完包。`spec_increment` 不得粘贴整份 `spec.md` 模板骨架（标题加多个全文小节即拒）。超过 300 KiB 内联阈值的正文自动写入有序附件分片，单文件 4 MiB 上限按分片保证，不截断、不换身份；索引 Phase 行数超过 24 时仍记 `unavailable`＋owner＋恢复条件。

## 共用十二问

每次派发都答全套十二问，不另立第二套；问句正文与第 1 问的强制产出只读 `skills/wh-review/references/questions-and-faces.md`。本面给四条落点，不新增必答。

## 判什么

方案成立吗（第 1 问）、验收可判吗（第 5、7 问）、范围越界吗（第 4、10、12 问）、风险覆盖吗（第 8、9、11 问）。每个 Phase 与每条 AC 都答这四件；答不出或答「无法判断」就是 finding，写第几问、缺哪份证据、该谁补。

### 先看四条（十二问在本面的落点）

1. **方案成立吗 → 第 1 问**：指到「这条意图的用户结果由本计划哪一步产生」——哪个 Phase、哪条 AC 对应的实现动作会产生它；只写「已承接」「已覆盖」指不出产生步骤，按未答记。
2. **验收可判吗 → 第 5 问，加第 7 问**：第 5 问给「弄坏哪个输入会红、红在哪条断言」；第 7 问给三个必答槽——①被否的更简计划是什么（少切几个 Phase、少改哪些文件、少加哪个机制）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。
3. **范围越界吗 → 第 4、10、12 问**：给出不做的那部分与它的归属单元；第 12 问给违反的 `P-` 编号（引 `principle_text` 原句）、规范路径与行号、边界所有者。三件都对不上时写「无规范偏离」并说明按哪几处核过。本单元面由入口按 `principle_source` 生成 `principle_text` 切片，切片缺失时第 12 问第①件记 `unavailable`，不凭记忆判、不拿 `principle_check` 当依据。
4. **风险覆盖吗 → 第 8、9、11 问**：第 8 问写「哪条假设不成立会让哪个 Phase 返工」；第 9 问写「本计划比必要的多做了哪一件或漏了哪件配套」，并说明删掉或补上之后哪条验收仍成立；第 11 问给未定项、定它的人与最晚时点。

## 方案层问题域（本面收 spec-maker 一个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/references/dispatch-and-records.md`（方案层单轮）。**具体问句不在本合同写死**；本面只保证每域有落点与可判形态。

| 单元 | 适用问题域 | 可判形态（答案必须长什么样） | 问句填空位 |
| --- | --- | --- | --- |
| spec-maker 普通包整体 | A 意图可实现性、B 最简性、D 隐藏假设 | A：指到规格里产生该用户结果的那一步（哪个接口、哪条命令）；B：给过度设计的代价与被否的更简规格；D：写出未写出的假设与它被推翻时返工的单元 | 拆并卡在不在：每个承载新功能的模块块有没有按 `skills/module-split/SKILL.md#split-method` 出卡；删掉运行边界报 `NO_RUN_BOUNDARY`；依据是否只写文件数或目录数。 |

**填空位怎么用**：位里不写问句时本面按上表「可判形态」那一列问；填了之后以填的为准，可判形态仍是判据。填空位补问句不算改合同；换问题域才算改合同。

## 原则材料三槽（spec-maker 单元必填）

`principle_source`（必填）：`specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`，只装位置不装正文，派发者填这一个。
`principle_text`（必填、入口生成）：入口按 `principle_source` 三段解析切出的**那一条**正文；只送命中的那一条，不送十五条、不送整份组文件；派发者填它按 `MATERIAL_FORBIDDEN` 拒。
`principle_check`（必填）：作者按指针核对后的结论，三段齐（命中哪条编号 → 为什么撞上 → 怎么改或为什么不该改）。
**锚不存在（`PRINCIPLE_ANCHOR_NOT_FOUND`）、子锚处切不出正文（`PRINCIPLE_BODY_NOT_FOUND`）、sha256 对不上（`PRINCIPLE_SOURCE_DIGEST_MISMATCH`），入口在派发前直接拒**；只有切片缺失时才记 `unavailable`，不许拿 `principle_check` 当依据。三槽语义与解析链只读 `skills/wh-review/references/materials-and-failure.md#material-slots`；`spec`／`research`／`design` 三样继续禁。

## 结果与处置

manifest 的 byte size/checksum 只用于实际附件传输与来源核对，不能认证阶段身份或许可。审查记录存于 `quality/reviews/` 的普通日期编号文件；旧结果保留只读，不用 hash/snapshot 判断能否复用或继续。

只输出 provider-protocol 的一个 findings JSON。每条给五项：锚点用 `path`/`line`；问题用 `issue`；依据在 `root_cause`/`evidence` 引用决定或需求原文；替代方案用 `recommendation`；覆盖范围也写 `evidence`，说明审到哪里、哪里未查及原因。五项沿既有字段承载，不新增结果必填字段。
空 findings 合法，不逼审查者造问题，也不等于通过、完成、逐条覆盖或批准。无文本、坏 JSON、路径/协议错误、超时、取消及其他 provider 失败保留 unavailable/incomplete，未知处保留 unknown，不伪造成功。

所有真实 finding 都要有 fixed、rejected_invalid、accepted_risk 或 needs_human 处置及理由；accepted_risk 必须对应具体问题、后果和真实用户回复，普通授权不冒充风险接收。普通修复不为追求空 findings 重审。
**方案结论一节由主审记录作者写**：四槽形状、写者与位置只读 `skills/wh-review/references/dispatch-and-records.md#plan-conclusion`；provider 只交 findings，不写这一节。
