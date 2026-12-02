# build-prd review contract

This is one dedicated non-stage review of a complete `build-prd` PRD. It is a
report/provider-fact surface, not a formal stage and not a completion gate.
本次只执行一次完整 PRD 审查；它不是第五 formal stage，也不创建 canonical stage attempt/result。

## Review identity

- The review kind is `build_prd` and the surface is `build-prd`.
- `build-prd` is a top-level sibling under `non_stage`; it is not in the five
  formal stages, `REVIEW_STAGES`, or any canonical stage attempt/result.
- The caller submits one complete PRD packet. The packet must not masquerade as
  `build-plan` by substituting `approved_spec`, `draft_plan`, `draft_tasks`, or
  a code diff.
- The existing heterologous broker makes one group request. The caller keeps
  provider identities, transport outcomes, partial coverage, and unavailable
  errors as facts. No second review flow, retry-for-clean-findings loop, or
  quality gate is created here.

## Author-unit branch

`materials.unit=spec-prd` reviews the actual author's complete PRD as a unit,
using this contract's substantive focus and the build-prd / build_prd route.
It does not claim a formal stage review, write a stage row or replace task-maker's
sectional reviews. The author executes
`skills/wh-review/SKILL.md#author-review-dispatch` before handing back the final PRD.

In this branch, `unit_material` is the complete current PRD string, including
its map, task sections and appendix B coverage table. `intent_translation` names
the inherited intent. `source_refs` supplies readable original requirements,
parent decisions and real map answers; `context_packet` supplies applicable design
facts, shared definitions and scope. When replacing an old file, include its full
body and known/unknown/conflicting research and risk facts in those source/context
materials. Missing old text remains incomplete for fidelity, never inferred.
`review_instructions` is generated. The common unit inputs replace only the
carrier in this branch, not the PRD/source/confirmation obligations below.

Read the complete PRD being judged; the single-section prohibition on unrelated
whole documents cannot forbid this unit's own body. No engineering diff or
canonical stage completion is admitted. The stage-level packet below remains
unchanged and is not a substitute for this author action.

## Required packet materials

The provider-visible bundle contains only the complete PRD review surface:

- `decision_log`: the frozen parent decision and source binding.
- `prd`: the complete current PRD body, including the appendix B decision
  coverage table（附录 B 决策覆盖表）.
- `task_map`: the result-oriented task map and card ownership/dependencies.
- `design_facts`: applicable UI/non-UI and design confirmation facts, including
  an explicit unavailable or not-applicable state when relevant.
- `quality_facts`: existing review, coverage, and quality limitations. These are
  facts to inspect, not a pass signal.
- `review-instructions.md`: the fixed instructions generated for this surface.

`raw_requirement` is optional on this surface: it is not in `required`. When it is
provided, it must be the original requirement text (the PRD card's original text
or the user's own words), not a summary and not a substitute for `prd`; the
reviewer checks the PRD coverage against that original text. When it is absent,
the reviewer records the coverage limit in evidence and writes a finding that
the original requirement could not be verified; it must not infer the original
requirement from the PRD itself. 缺原文或只给摘要时，PRD 覆盖判定记 `incomplete`，
不记 `pass`。把该键升为 `required` 需先有真实生产者，当前不设硬门。

Optional source, confirmation, delivery, analyze, reflection, and bounded map
facts may be supplied only when declared by the material matrix. `source_facts`
stays optional in the matrix, but its content is mandatory when the PRD replaces
an old file: 替换旧件时 `source_facts` 必含旧件全文、调研三类事实（已知／未知／冲突，各带来源）
与风险事实；只给摘要或节选不算提供旧件。The appendix B decision coverage table still
travels with `prd`. A review that lacks the old file records `incomplete` for
old-file fidelity instead of writing `pass`; 缺旧件或只给摘要记 `incomplete`，不写 `pass`，
也不得声称覆盖完整。
Build-plan materials, engineering task rows, changes/diff, and canonical stage evidence
are forbidden on this surface.

## Review focus

Review in this order: complete PRD coverage and task ownership, user result and
card boundaries, dependencies and handoff, applicable design/source facts,
acceptance and failure criteria, old-file fidelity when the PRD replaces an old
file, and unnecessary scope. Coverage is checked by sampling the appendix B
decision coverage table against the cards (覆盖抽读), not by reading only the
new file; 旧件保真 compares the old file's thresholds, negations, and failure
boundaries with the new cards. `simplicity-guard`,
product-direction, and applicable design lenses are one packet-level lens set;
they are not extra provider calls. Findings must be concrete and anchored to
the submitted bundle.

### 先看四条（十二问在本面的落点）

本面原先没有落点机制：Review focus 是一段顺序清单，方案层只有「unnecessary scope」一条。本条按本面的六节结构写，不套卡面的六节落点。

1. **第 1 问（意图可实现性）**：可判形态——指到 PRD 里产生该用户结果的那一步（哪条旅程、哪个界面状态、哪个卡片的哪一行）；只写「已覆盖该父决策」而指不出产生步骤，按未答记。
2. **第 2、5 问**：每条结果用户可见没有、排除项能否复述（第 2 问）；每条验收有没有可判的通过与失败信号（第 5 问）。可判形态是给出弄坏哪里会红、红在哪条判据。
3. **第 7 问（最简性）**：三个必答槽——①被否的更简 PRD 范围是什么（写具体：删掉哪个功能、少写哪张卡片）；②为什么不用它（具体阻碍，不写「不适用」）；③不用它的代价是什么。任一槽写不出具体对象即按未答记。**做了用户不需要的功能**也落在本槽。
4. **第 12 问（规范合规）**：违反十五条产品原则的哪一条（给 `P-` 编号，引 `principle_text` 里那一条的原句）、违反哪条代码规范（给路径与行号；纯 PRD 面没有可核的规范行时写「本面无代码规范可核」并给出按哪几处核过）、越了哪条边界（给所有者）。三件都对不上时写「无规范偏离」并说明按哪几处核过；只写「符合规范」不给核对对象即按未答记。
   **本面没有原则切片**：`principle_text` 只由八个核心单元面生成；build-prd 面不带 `principle_source` 也不带切片，第 12 问第①件这一面记 `unavailable`，不凭记忆判、不拿 `principle_check` 当依据。

### 方案层问题域（本面收 spec-prd 一个单元，具体问句留填空位）

六个问题域定义与逐单元适用表读 `skills/wh-review/SKILL.md`（方案层单轮一节）与 [方案层问题域](../SKILL.md)。**具体问句不在本合同写死**。

| 单元 | 适用问题域 | 可判形态（答案必须长什么样） | 问句填空位 |
| --- | --- | --- | --- |
| spec-prd 完整 PRD | A 意图可实现性、B 最简性、E 冗余与重复 | A：产品需求是否满足用户（指到旅程或状态的那一步）；B：做了用户不需要的功能时给「删掉哪一件」与被否代价；E：重复能力指向哪两处 | `〔lead 在这里填具体问句〕` |

**填空位怎么用**：位里不写问句时本面按上表「可判形态」那一列问；填了之后以填的为准，
可判形态仍是判据。填空位补问句不算改合同，不触发重新审批；换问题域才算改合同。

### 原则材料三槽（spec-prd 单元必填；非单元面不带）

`principle_source`（必填）：`specs/Principles/README.md#<锚> sha256=<64 位小写十六进制>`，只装位置不装正文，派发者填这一个。
`principle_text`（必填、入口生成）：入口按 `principle_source` 三段解析（README 定位 `P-00X` 行 → 取组文件名与子锚 → 组文件按子锚切出该条）切出的**那一条**正文；只送命中的那一条，不送十五条、不送整份组文件；派发者填它按 `MATERIAL_FORBIDDEN` 拒。正本仍是 `specs/Principles/`，切片只读、不回写。
`principle_check`（必填）：作者按指针核对后的结论，三段齐（命中哪条编号 → 为什么撞上 → 怎么改或为什么不该改）。
**锚在 README 里不存在（`PRINCIPLE_ANCHOR_NOT_FOUND`）、组文件子锚处切不出正文（`PRINCIPLE_BODY_NOT_FOUND`）、sha256 对不上（`PRINCIPLE_SOURCE_DIGEST_MISMATCH`），入口在派发前直接拒**；只有切片缺失时才记 `unavailable`，不许拿 `principle_check` 当依据。
**非单元 build-prd 面不带这两槽也不带切片**，第 12 问第①件那一面记 `unavailable`。
只放开这一条切片；README 与五份组文件都不随包送达。`spec`／`research`／`design` 三样继续禁，出现仍按 `MATERIAL_FORBIDDEN` 拒绝。

## Debate, analysis, and reflection

Only a substantive product-direction disagreement may be proposed for debate;
ordinary corrections and implementation disagreements do not trigger debate.
Debate is bounded to at most 2 rounds (two rounds maximum) and an unresolved issue remains
`needs_human`. Consistency analysis and end reflection are report-only facts;
they do not invoke another provider review, create a second flow, or become a
gate. A review with no findings is advice, not planning completion.

## Failure and provenance

`unavailable`, `partial`, provider failure, transport failure, missing material,
and coverage limits remain visible with their original provider/error facts.
They must never be rewritten as `pass`, empty findings, or a canonical stage
completion. This implementation returns the provider fact/report only; the
existing canonical attempt/result schemas and record route intentionally do not
persist `build_prd` as a formal stage.

Return exactly one findings JSON object when a provider responds. Do not emit a
verdict, summary, pass/fail label, checklist, or second JSON object.

**方案结论一节由主审记录作者写**：审查记录 `.md` 里紧跟既有首段结论之后要有 `## 方案结论` 一节，四槽固定（意图能否实现｜更简做法与代价｜隐藏假设｜规范偏离）。四槽正文与「谁写、写在哪、与 findings 互不替代」三句只读 `skills/wh-review/SKILL.md` 的「方案结论：四槽、谁写、写在哪」一节，本文件不复述第二份。provider 只交 findings，不写这一节。
