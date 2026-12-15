---
name: spec-clarify
description: One independent-axis card for the material ambiguities in a spec; classify decided vs open, then stop until a real reply.
---

# Spec Clarify

The caller hands you the current `spec.md`, the accepted upstream decision material, and named artifacts.
A missing piece returns to the caller; never derive or accept task, root, repository, or product paths.

## Who does what

The main session alone asks the user; the caller or spec author supplies the material, takes back contradictions and repairs, and re-enters with the real reply.
A sub-agent supplies facts or an independent critique only: it never asks or answers for the user or turns an inference into a decision.

## How the run goes

### 1. Classify

Label every relevant statement as one of three:

1. **Locked upstream decision** — inherit its wording, option meaning, ordering, recommendation, and scope; do not rename or re-ask.
2. **Upstream unresolved item** — explicitly left to the specification.
3. **New ambiguity** — first seen in this draft.

Compare the draft and each candidate option with the locked decisions; discard the conflicting ones.
If every candidate conflicts, do not show a fake choice: report the contradiction and exact completion condition to the caller; never ask the user to invent a fourth option.
Never settle a contradiction yourself: a conflict with a locked decision or a known fact returns to the caller for repair; a self-contradiction on a product choice is one card axis.
An existing answer is decided fact (step 5); verify environment facts instead of re-asking.
An unavailable fact becomes `unknown` with impact, owner, and next action; wait only on dependent axes, keeping independent settled axes in this batch.
If nothing material stays open, record `trigger=false`, the concrete reason, and zero open direction-changing questions; never skip Clarify silently.

**Done when** every statement is classified, contradictions disposed of, open points name impact and owner, and a no-trigger outcome is written.

### 2. Batch: independent axes now, dependent later

Keep only what changes scope, acceptance, interfaces, data, security, or operations.
Behaviors choosable separately are separate decision axes, even on one field; an option pairing them, or a question mixing output shape, input transformation, or field membership, is invalid.
Put independent axes in one batch; dependent axes stay out of that batch and are re-ranked after a real answer, asked only if still material.

**Done when** each question carries exactly one decision axis, and every held axis names the answer it waits on.

### 3. Send one card

The card's first line is `spec-clarify · batch N · M open ambiguities` (N, M real numbers); skill name, batch number, and ambiguity count are mandatory.
Then state what this batch can change.

Each question offers 2 or 3 mutually exclusive valid options with direct consequence and main risk, plus one recommendation and its reason.
The user answers by option number.

With a structured tool, each question carries `question_id`, `axis`, `options` (≤3), and `recommended`; the reply carries `answers` (`option_id`/`free_text`) and the real session source.
Without it, send an equal plain-language card, record the degradation, and never fabricate a tool call or reply.

Keep off the card: open-ended prompts, internal IDs (name a draft requirement by subject, never `R-3`), hashes, receipts, runner details, completed-work, next-step, or generic action sections, and formal evidence references.

**Done when** the card is displayable as written and a user can answer it without asking what an option means.

### 4. Sending the card ends this invocation

Hand control back to the caller immediately.
In the same invocation do not publish another batch, revise `spec.md`, start review, or infer an answer.
Continue only in a later invocation with the new real reply bound to this batch; dependent axes run visible ask → wait → resume cycles.

**Done when** the invocation ends on one card and affected material is unchanged.

### 5. After a real reply

The real reply and its exact scope are decided fact; a partial reply continues only axes whose premises are settled.
Leave unanswered axes open; do not repeat answered questions or settle a dependent axis yourself.
Recheck affected choices when material changes; unchanged clarification needs no new authorization.
A missing or cancelled answer stays unresolved; never fabricate an answer or an approval.
No transcript, hash, or snapshot receipt is required.

**Done when** every continued axis cites its premise and every unanswered axis stays open.

## 十个维度（Ten-dimension）completeness check

Before the spec author continues, check these ten against the original requirement and current facts: user journey, page/surface scope, data and state transitions, success boundary, failure boundary, permissions/actors, integrations and external effects, non-goals, deferred handoff, and acceptance/observable evidence.

A missing dimension is recorded as `unknown`, `deferred`, or one real question with affected scope, owner, and next action; it is never silently invented by the author or a sub-agent, and never disguised as a user decision.
This is an index of open decisions, not a second specification.

## Writing and porting

Read `skills/spec-specify/SKILL.md` (WR001) when creating or rewriting agent method text; it is the only standard layer.
Source and local deviation: [`catalog.yaml#skills.spec-clarify`](../catalog.yaml#skills.spec-clarify); this card is not the authority, and a standalone copy without the catalog asks the maintainer for the registration.
Adopted: Spec Kit clarify and Matt grilling. Not adopted: one-question loops, path-discovery scripts, editing the spec while asking, extra hooks. Judge updates against that fixed source, not HEAD; port with the originals this file points to, and record `unavailable` if one is missing.
