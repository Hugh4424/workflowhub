# 任务节审查合同（task）

本文件是 task-maker 任务审的主合同（规划路线每包一次）。provider 只读取本次 bundle，不访问真实仓库、Git、一般 shell、网络或宿主路径；只有实际 host transport 已证明原生硬包根、工具及环境边界的 Codex，可用 cat、sed、rg 等只读文件查看命令读取该 packet 内声明的路径，仍禁止写入、Git、网络、父目录、宿主材料与子代理。

**判断目标**：异源 provider 只找影响交付质量的问题和改进——这一节独立交付的结果、前置供件、验收可判、依赖与范围。字段名、编号、格式与地图行齐整由既有脚本与合同测试抓，不写成 finding；材料键与必填项由入口在建包前校验，审查者不代判格式。

## 本面收谁

`materials.unit=task-maker`、`surface=unit/task-maker`、`stage=build-prd`、`review_kind=build_prd`。材料是完整任务节正文＋地图对应行＋真实答复原文与位置，顶层另给 `intent_translation`、`source_refs`、`context_packet`、`principle_source`／`principle_text`／`principle_check`，可选 `intent_reconciliation`。
不给：整份 decision-log、整份 PRD、其它任务节全文、全量需求索引、作者自评与卡末推演；不另启 build-prd 阶段。

## 共用十二问

每次派发都答全套十二问，不另立第二套；问句正文与第 1 问的强制产出只读 `skills/wh-review/references/questions-and-faces.md`。本面给四条落点，不新增必答。

## 判什么

按本面顺序核：这一节独立交付的结果是否用户可见 → 前置供件谁给、缺了会怎样 → 验收有没有对照物与独立复算者 → 「为什么做」有没有引原话；再核依赖、边界、范围与更简做法。答不出或答「无法判断」就是 finding，写第几问、缺哪份证据、该谁补。

### 先看四条（十二问在本面的落点）

1. **结果可见吗（第 1、2 问）**：指到本节里产生该用户结果的那一步（哪个函数、哪条命令、哪次界面变化、哪个消费者）；只写「本节已承接」而指不出产生步骤，按未兑现记。
2. **前置供件谁给（第 4、10 问）**：写清供件人、缺件时本节停在哪、由谁补。
3. **验收可判吗（第 5 问）**：每条验收有对照物与独立复算者；给一条「弄坏哪里会红、红在哪条判据」的反例。
4. **「为什么做」有原话吗（第 3 问）**：引原需或真实答复的原句与位置，不引作者转述。

**第 7 问在本面的落点（必答三槽）**：①被否的更简做法是什么（写具体做法，不写「没有更简做法」）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。
**第 8、9 问在本面的落点**：第 8 问写出「哪条假设不成立这一节就要重做」及它不成立时哪条验收会红；第 9 问写出「这一节比必要的多做或少做了哪一件」及删掉或补上之后哪条验收仍成立。

## 方案层问题域（本面收 task-maker 一个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/references/dispatch-and-records.md`（方案层单轮）。**具体问句不在本合同写死**。

| 单元 | 适用问题域 | 可判形态（答案必须长什么样） | 问句填空位 |
| --- | --- | --- | --- |
| task-maker 任务节 | A 意图可实现性、B 最简性、F 判据有效性 | A：指到本节产生该结果的那一步；B：给「拆得更小之后少做什么」与被否代价；F：给一条本节验收的必红反例（弄坏哪里会红、红在哪条断言） | `〔lead 在这里填具体问句〕` |

**填空位怎么用**：位里不写问句时本面按上表「可判形态」那一列问；填了之后以填的为准，可判形态仍是判据。填空位补问句不算改合同；换问题域才算改合同。

## 原则材料三槽（task-maker 单元必填）

`principle_source`（必填）：`specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`，只装位置不装正文，派发者填这一个。
`principle_text`（必填、入口生成）：入口按 `principle_source` 三段解析切出的**那一条**正文；只送命中的那一条，不送十五条、不送整份组文件；派发者填它按 `MATERIAL_FORBIDDEN` 拒。
`principle_check`（必填）：作者按指针核对后的结论，三段齐（命中哪条编号 → 为什么撞上 → 怎么改或为什么不该改）。
**锚不存在（`PRINCIPLE_ANCHOR_NOT_FOUND`）、子锚处切不出正文（`PRINCIPLE_BODY_NOT_FOUND`）、sha256 对不上（`PRINCIPLE_SOURCE_DIGEST_MISMATCH`），入口在派发前直接拒**；只有切片缺失时才记 `unavailable`，不许拿 `principle_check` 当依据。三槽语义与解析链只读 `skills/wh-review/references/materials-and-failure.md#material-slots`；`spec`／`research`／`design` 三样继续禁。

## 结果与处置

只输出 provider-protocol 的一个 findings JSON。每条 finding 给五项：锚点 `path`/`line`；问题 `issue`；依据 `root_cause`/`evidence`（引需求或规格原文）；替代方案 `recommendation`；覆盖范围也写 `evidence`，说明审到哪里、哪里未查及原因。空 findings 合法，不等于通过。
不可用、坏 JSON、路径/协议错误、超时、取消等保留 unavailable/incomplete，不伪造成功；同族来源只记 `same_source_degraded`，不冒异源。

所有真实 finding 都要有 fixed、rejected_invalid、accepted_risk 或 needs_human 处置及理由；accepted_risk 只认绑定该条发现的真实用户答复。审查是质量事实，不替代用户确认。
**方案结论一节由主审记录作者写**：四槽形状、写者与位置只读 `skills/wh-review/references/dispatch-and-records.md#plan-conclusion`；provider 只交 findings，不写这一节。
