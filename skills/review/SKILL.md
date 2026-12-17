---
name: review
description: Report-only independent review lens for correctness, scope, evidence, and unresolved risk.
---

# review

`lens-only`; use only the supplied packet, never tracker/setup/Git/network. Recheck the pin and local deviations on iteration; never auto-follow HEAD. Source authority: [catalog](../catalog.yaml#skills.review).

## 双轴消费与宿主分派

Read supplied current artifact/base/diff, full AC, execution originals, stage contract, protocol, focus/lenses. Disclose gaps; summaries are not source. Review documents against their contract, not forced code smells.

One independent same-source reviewer reads the frozen packet/diff once and applies all of the following in the same pass; there is no second same-source executor or separate Standards/Spec column. Host dispatch and same-source boundary follow `workflows/build-code/SKILL.md`「同源补充轴」; verify uses its current workflow.

- **Standards**: apply supplied repository standards (including applicable CODING_STANDARDS/CONTRIBUTING) and the Fowler baseline. Cite the rule and actual change; repository rules win and tooling-enforced checks are skipped; distinguish violations from heuristics.
- **Spec**: trace named requirements to current implementation and consumers; check omissions, partial/incorrect implementation and unrequested behavior. Cite the requirement. Without spec: `no spec available`; skip Spec.
- **Correctness, lifecycle and security**: trace entry points, interface both ends, state transitions, concurrency, cancellation, resource release, error propagation, permissions and security boundaries on real hunks.
- **Real consumers and test strength**: follow each change to its real callers/readers, flag unwired or duplicate control planes, and check whether tests exercise the real entry point, external state and failure boundary rather than names or fixtures.
- **Simplicity (P0–P3)**: apply `skills/simplicity-guard/SKILL.md` in the same packet for deletion, reuse and minimal-path findings, including its default/false-success and interface-depth checks.

Return one protocol `{ "findings": [...] }` JSON: no agents, wait/poll, extra axes/results, verdict/summary or executing supplied host controls. Missing evidence stays unknown/unavailable; empty findings do not prove a pass.

## Fowler smell baseline — what → fix

Repo standards override heuristics. Label smells possible, not violations; skip tooling-enforced checks. Match actual diff:

- **Mysterious Name**: purpose unclear → rename honestly; otherwise clarify design.
- **Duplicated Code**: repeated logic shape → extract once and call it.
- **Feature Envy**: works mainly on another object's data → move behavior there.
- **Data Clumps**: fields travel together → give them one type.
- **Primitive Obsession**: primitive hides a domain concept → introduce its small type.
- **Repeated Switches**: same type dispatch repeats → polymorphism or one shared map.
- **Shotgun Surgery**: one change scatters edits → gather the concept.
- **Divergent Change**: one module changes for unrelated reasons → split responsibilities.
- **Speculative Generality**: unused abstraction/hook → remove it until needed.
- **Message Chains**: caller walks internals → hide navigation behind the first owner.
- **Middle Man**: mostly delegation → call the real target directly.
- **Refused Bequest**: inheritance rejected/overridden → use composition.

## Check

1. Establish base/current and changed hunks. Tie suspected defects to changed behavior or current acceptance obligations. Moved lines/unchanged hunks do not prove new defects; report existing gaps only against applicable requirements. Check later repairs/current permissions.
2. Trace both ways: changed claims/contracts → current producer/reader/direct consumers; affected consumers → requirements. Inspect supplied implementation/tests, not only names/declarations/victory summaries. Missing edges/source mean unknown, not absence.
3. Seek packet counterevidence: call sites, base behavior, exceptions, bad-input results/repairs. Separate fact/inference, scope drift/contradictions. Report precise supported defects/consequences; contract-external observations stay minor. Missing evidence is not pass.

For repeated failure, identify the shared assumption, a packet fact that could falsify it, and compare compensating again with removing that assumption. Equal hashes under different required keys cannot establish distinct roles; independent roles with unreadable files instead require transport investigation. Missing history stays incomplete; invent no counts, quota or census.

For architectural changes, investigate Shallow module, Information leakage, Temporal decomposition, Pass-through method, Split ownership, Two ways to do one task, Importable internals and Hand-synced list. For each retain evidence, no evidence or inapplicability; labels are leads, not findings or grounds to reject approved Phases. Compare ownership/writers, wire exposure, change surface and failure preservation of structurally different alternatives. Renames/identical wrappers do not qualify. Source proves no opportunity; missing source means unknown. Reuse this task's one architecture opportunity; add no interface/review round.

For tests/checks/escalation, host supplies the complete `workflows/build-code/SKILL.md#最后-phase终末承接`「测试充分性与检查可信度」. Apply its positive/negative inputs; missing text is missing source, not permission to leave the packet.

## Evidence handling

Only use the packet under its protocol/tool boundary. Missing/unreadable evidence stays unavailable/unknown. Check non-symbol edges: JSON keys, wire representations, current configuration and downstream readers; explain inapplicable DB/cross-language edges. Prove one or two relevant safety claims through the existing owner and bad inputs. Grep/line anchors or plausible reasoning alone are unproven; distinguish established risk, excluded risk and unproven assumptions. Do not add `evidence_level` or finding fields.

Material roles, actual identity/route, coverage and the three conditions for an opinion follow `skills/wh-review/SKILL.md`「输出和失败边界」. Blind/reveal and conditional arena follow the supplied full provider protocol. Simplicity findings use `skills/simplicity-guard/SKILL.md` inside this same review packet, not another rule set or a second review round.

Finding fields: `severity`, `path`, optional `line`, `issue`, `root_cause`, `recommendation`, `evidence_kind`, `evidence`. Do not add `axis`, `visibility`, `anchor`, `consequence`, or `correction` fields.

## 页面审计摘要消费

审查者回读报告原件，摘要只作证据指针。
先核对象 `object` 的 `workspace`、`service`、`route`、`state`、`viewport`、`engine`、`engine_session`、`object_version`。
对象身份缺项写具体字段、提供者与影响，不填默认值。
再核唯一结果项名 `criteria[]`、覆盖边界 `coverage_limits[]` 与总评 `summary.overall`。
四态逐项读：通过要可回读的 `evidence` 数组及 `{ref, sha256}`；失败保原事实与理由；未测要 `untested_reason`、缺项和恢复条件；不适用要理由与依据。
逐项追溯资产来源与许可、代码组件或 Storybook、真实页面与状态；设计源缺失时列缺口，按对象适用性记未测或不适用加依据。
Storybook 未覆盖须列组件、状态、入口和恢复条件，不吞成通过。
`coverage_limits[]` 非空时不得读成通过；形状合法不代证据、对象绑定或页面结论。
finding 通过既有 `evidence` 字段引用上述原件，沿用原白名单和单一 JSON 结果；不新增字段或第二对象，审查发现仍按原 Result 返回。
终末只复核四项：审计报告、修复记录、受影响面回归、独立复验证据，不重跑全量。

## Result

Return exactly one JSON object: `{ "findings": [...] }`. Use packet paths/true lines in allowed fields. Do not return `verdict`, `summary`, checklist fields or a second object.

## 写作

创建或改写 agent 方法时读 `skills/spec-specify/SKILL.md`「技能写作规范（WR001）」；保步骤、条件、权限、失败强度与受保护字面，缺源报 unavailable，不复制规范。同仓依赖 `workflows/build-code/SKILL.md`（含终末承接节）按上文条件取可读原件。
