# 审查输入、原则三槽与失败边界

本件是入口 `skills/wh-review/SKILL.md` 的按需加载件：材料只给什么、原则材料三槽、输出和失败边界、不审什么。合同里的「冻结字段清单」「输出和失败边界」「原则材料三槽（唯一口径）」指针指到本件；入口不复述第二份。

## 审查输入只给什么

阶段面只给：所属包意图与当前阶段材料；核心单元面另带意图翻译（`intent_translation`）、原则原文指针（`principle_source`）、命中的那一条原则切片（`principle_text`）与原则核对结论（`principle_check`）。阶段面与非单元面不带切片，第 12 问第①件那一面记 `unavailable`。
细节、计划、代码三面另带一行一条的意图对账位（`intent_reconciliation`）：「意图→交付→证据→谁看」四列加「删掉哪条会红」一句；填了什么都进包，留空不另判看不全（U-018 已否掉「留空报看不全」）。
单元面给本次被审的完整产物、所属意图、原始来源与上下文包，按作者产物映射选合同。卡／任务节面不给无关整份 decision-log、整份 spec、多卡全文或全量需求索引；整体规格／计划／PRD 面须给其本身全文，不受单卡禁令误伤。不把作者自评、前序审查发现与无关推演作为判断输入；缺料按面写「看不全」，不记通过，也不写成代码 finding。

<a id="material-slots"></a>

## 原则材料三槽（唯一口径）

八个核心单元（decision-maker、phase-maker、task-maker、spec-maker、spec-plan、spec-specify、spec-prd、run-phase）的三个原则槽在 `required` 里，缺任一个按缺材料记，不记通过。

| 槽 | 装什么 | 谁写 | 打不开时 |
| --- | --- | --- | --- |
| `principle_source` | 原则原文的**位置**：`specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>` | 派发者 | 锚不存在／正文切不出／sha 不符，入口派发前直接拒 |
| `principle_text` | 命中的**那一条**原则正文切片（标题＋一句判真假＋什么算违反，一条 180–250 字节） | **入口生成**（派发者填即 `MATERIAL_FORBIDDEN`） | 切片缺失记 `unavailable`，不许退回用 `principle_check` 当依据 |
| `principle_check` | **作者**按原文核对后的结论：命中哪条→为什么撞上→怎么改或为什么不该改 | 被审对象作者 | 缺了就是缺材料 |

只送命中的那一条：不送十五条全文、不送整份组文件、不把 README 放进包。三段解析链与 `PRINCIPLE_ANCHOR_NOT_FOUND`／`PRINCIPLE_BODY_NOT_FOUND`／`PRINCIPLE_SOURCE_DIGEST_MISMATCH` 三种派发前拒绝都由入口在派发前完成，审者只看包里有没有 `principle_text`，不需要打开实现文件；`spec`／`research`／`design` 在八个核心单元继续禁，出现按 `MATERIAL_FORBIDDEN` 拒绝。方向审等文档正文的 307200 字节（300 KiB）是内联阈值：超过时自动写入 `material-shards/` 有序分片并在原路径留指针，不再按总内联字节硬拒；任何单个交付文件不超过 4 MiB。

<a id="output-boundaries"></a>

## 输出和失败边界

Phase 三角色按 `workflows/build-code/SKILL.md#phase-三角色与七步顺序`：仅在实现就绪并明确回报后启动审查，审查只读，不改代码、测试或材料。普通 finding 直接回原开发；迟到 finding 重开同一 Phase，回同一开发修，审查与测试只复验受影响面。两方回报在开发最后确认前汇合，缺回报不提交。

结论须从本次原件同时读出三条件：至少一路真实 `completed && parse_outcome === "ok"`；该路发现或空 findings 有可回读的原始件引用；记录保留未确认项 `material_coverage.undetermined` 与真实 `discarded_facts`（若有；无真实丢弃事实不造占位）。三条件缺一，报告无结论及具体原因。
`material_coverage` 三键语义固定：`read` 仅含有可靠读取证据的材料；`unread` 是明确未送达或未打开；`undetermined` 是 provider 未报覆盖或读取不可证。不可证一律进 `undetermined`，不进 `read`；`read_confirmed` 未证保持 `null`／不适用。
available 只表示实际收到可读建议，至少一个有效语义 sibling 可以与其它失败并存；partial/available-with-failures 不等于通过。空 findings 只表示本次完成阅读后未提出问题；未执行、不可用、取消、无效 JSON 或缺材料都不是空 findings，也不是用户同意或交付完成。
单路失败或取消后，已有 `completed && parse_outcome=ok` 的意见仍可供下游消费；汇总必须标 `available-with-failures` / partial，不冒充完整结论。零路语义结果仍 `unavailable`。保留真实失败类别（timeout、cancelled、invalid output、material missing、RATE_LIMITED 等），不新增请求级 timeout。
`OUTPUT_INVALID` 且保留原始输出的失败来源，操作者必须只读回读该原始输出一次，并记录「其中是否存在唯一可解析的 findings JSON」；只准据此救回真实发现，禁止把失败改写成通过或空 findings。
冻结字段（`review_origin`、`review_result_ref`、provider 结果的 `status`／`parse_outcome`、`review_facts.providers[].opinion_returned`、`material_coverage`、`discarded_facts`、`executor`）只填已发生事实的读取结果，不自造字段；各字段的 producer/carrier/reader 与 schema 归现有实现 owner，记录作者按原件填值，不打开这些实现文件。不得以 OCR 身份记 wh-review 结果；schema 版本不是执行者声明。
原始私有 provider 文本仅留在原有安全诊断位置；公开报告用原始记录引用、脱敏信息和真实错误，不外泄 cookie/token/password/Authorization/API key 或宿主私有路径。材料、独立质量、用户选择、Git/发布分别记录，不由 review 输出授予继续工作权限。

## 不审什么

审查只查真问题，下面三类不在审查范围：文风与措辞（不判用词、句长、排版）；字段校验与格式（不判字段名、schema、格式）；条数与建议（不数 findings 条数、不写改法建议）。本节不改审查轮次与 provider 配置。
