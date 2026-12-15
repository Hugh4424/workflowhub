// Read-only status composition for the current task.
//
// This module deliberately owns no store and writes no record.  It composes
// the existing authenticated quality facts with the existing close
// plan, immutable step records, and live physical observations.  The close
// writer remains in core/task-close.mjs; this file is only its status reader.
import { isAbsolute, relative, resolve, sep } from "node:path";

export const CURRENT_STATUS_DOMAINS = Object.freeze([
  "work_progress",
  "stage_quality",
  "physical_delivery",
]);

export const PHYSICAL_DELIVERY_STATUSES = Object.freeze([
  "not_started",
  "incomplete",
  "removed",
  "not_applicable_recorded",
  "unavailable",
  "unknown",
]);

export const PHYSICAL_DELIVERY_FACTS = Object.freeze([
  "delivery_committed",
  "archive",
  "merge",
  "push",
  "worktree_cleanup",
  "formal_cleanup_safe",
  "branch_cleanup",
  "remote_branch_cleanup",
  "task_branch_pushed",
  "pull_request_opened",
]);

const FAILED_STEP_STATUSES = new Set(["failed", "error", "record_failed"]);

const ACTION_INPUT_KEYS = Object.freeze(["actor", "object", "source_ref"]);
const CLOSE_OWNER = "关闭 owner/human-confirm owner 与原件 owner";
const CLOSE_RECOVERY = "用原入口补齐或收窄该原件，不自动授权";

function clone(value) {
  return value === undefined ? undefined : structuredClone(value);
}

function asObject(value, label) {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) throw new TypeError(`${label} must be an object`);
  return value;
}

function known(value) {
  return typeof value === "string" && value.trim() !== "" && value !== "unknown";
}

function actionGap(code, message, owner = CLOSE_OWNER, recovery_condition = CLOSE_RECOVERY) {
  return { code, message, owner, recovery_condition };
}

/**
 * Portable source ref (SPEC-R-06): a task-root absolute path becomes its
 * task-relative ref when it is an openable original inside this task; directory
 * refs and host paths outside the task root return null (never a fabricated
 * path). Relative symbol/original refs pass through unchanged.
 */
export function portableSourceRef(ref, taskRoot = null) {
  if (typeof ref !== "string" || ref.trim() === "") return null;
  if (!isAbsolute(ref)) return ref.endsWith("/") ? null : ref;
  if (typeof taskRoot !== "string" || taskRoot.trim() === "") return null;
  const rel = relative(resolve(taskRoot), resolve(ref));
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) return null;
  const normalized = rel.split(sep).join("/");
  return normalized && !normalized.endsWith("/") ? normalized : null;
}

/**
 * The read-face action source_ref is portable in the same way as source_refs.
 * A relative ref (symbol or original) passes through. An absolute task-root
 * path is relativized. An absolute path outside the task root cannot be shown
 * as an executable source: it is filtered to null with a named gap, and the
 * action becomes unknown (a missing field is never "executable").
 */
export function portableActionSourceRef(action, taskRoot = null) {
  if (!action || typeof action !== "object" || Array.isArray(action)) return action;
  const sourceRef = action.source_ref;
  if (!isAbsolute(sourceRef)) return action;
  const normalized = portableSourceRef(sourceRef, taskRoot);
  if (normalized) return { ...action, source_ref: normalized };
  const gap = actionGap(
    "ACTION_SOURCE_REF_UNPORTABLE",
    `动作原件引用不在当前任务根内，不能作为可搬移的原件引用：${sourceRef}`,
    "动作来源 owner", "由调用入口传入任务根内可定位的原件引用后重读。",
  );
  return { ...action, source_ref: null, state: "unknown", gaps: [...(Array.isArray(action.gaps) ? action.gaps : []), gap] };
}

/**
 * Pure authorization judgement for one read/external action. It reads only the
 * plain values of the existing confirmation and git-authorization originals;
 * it never writes, never reads files and never invents an authorization.
 * `originals` carries the already-read originals plus the current `plan_ref`
 * and the action's required `operations`.
 */
export function resolveActionAuthorization(action, originals = {}) {
  if (!action || typeof action !== "object" || Array.isArray(action)) {
    return { state: "unknown", gaps: [actionGap("ACTION_UNKNOWN", "动作对象不可读；不能判为可执行", "动作来源 owner", "补齐动作对象后重读")] };
  }
  const missing = ACTION_INPUT_KEYS.filter((key) => !known(action[key]));
  if (missing.length) {
    return { state: "unknown", gaps: [actionGap("ACTION_INPUT_UNKNOWN", `动作缺 ${missing.join("/")}；未知字段不编造`, "动作来源 owner", "由调用入口传入既有角色与原件引用后重读")] };
  }
  if (action.kind === "read") return { state: "allowed", gaps: [] };
  if (action.kind !== "external") {
    return { state: "unknown", gaps: [actionGap("ACTION_KIND_UNKNOWN", `动作类型 ${String(action.kind)} 不在 read/external 内`, "动作来源 owner", "由动作生产者登记既有类型后重读")] };
  }
  const source = asObject(originals, "action originals");
  const planRef = known(source.plan_ref) ? source.plan_ref : null;
  const operations = Array.isArray(source.operations) ? [...new Set(source.operations.filter(known))] : [];
  if (!planRef) {
    return { state: "unknown", gaps: [actionGap("ACTION_PLAN_REF_UNKNOWN", "外部动作缺当前 plan 原件引用；不能证明授权覆盖", "动作来源 owner", "由调用入口传入既有 close plan 引用后重读")] };
  }
  if (!operations.length) {
    return { state: "unknown", gaps: [actionGap("ACTION_OPERATION_UNKNOWN", "外部动作缺动作范围；不能证明授权覆盖", "动作来源 owner", "由调用入口传入该动作的既有 operation 范围后重读")] };
  }
  const confirmations = Array.isArray(source.confirmations) ? source.confirmations : [];
  const authorizations = Array.isArray(source.authorizations) ? source.authorizations : [];
  const unreadable = Array.isArray(source.unreadable) ? source.unreadable : [];
  const planRead = source.plan_read && typeof source.plan_read === "object" ? source.plan_read : null;
  if (planRead && planRead.status === "failed") {
    return { state: "unknown", gaps: [actionGap(
      planRead.code ?? "AUTHORIZATION_PLAN_UNAVAILABLE",
      `当前 close plan 读取或校验失败：${planRead.reason ?? "unknown"}（ref=${known(planRead.ref) ? planRead.ref : planRef}）；不能判为已授权`,
      "关闭 owner/plan 原件 owner", "修复 plan 原件或读取后重读；不自动授权",
    )] };
  }
  if (unreadable.length) {
    return { state: "waiting", gaps: unreadable.slice(0, 8).map((row) => actionGap("AUTHORIZATION_UNREADABLE", `既有确认/授权原件读不到：${known(row?.ref) ? row.ref : "unknown"}；不能判为已授权`)) };
  }
  const valueOf = (row) => (row && typeof row === "object" && row.value && typeof row.value === "object" && !Array.isArray(row.value) ? row.value : row);
  const coveringRows = confirmations.filter((row) => {
    const value = valueOf(row);
    return value && typeof value === "object"
      && value.decision === "confirmed" && known(value.reply)
      && Array.isArray(value.material_refs) && value.material_refs.includes(planRef)
      && value.covers_plan !== false;
  });
  const covering = coveringRows.map(valueOf);
  if (!covering.length) {
    const failures = (Array.isArray(source.failures) ? source.failures : [])
      .filter((failure) => failure && failure.kind === "confirmation" && known(failure.code));
    if (failures.length) {
      return {
        state: "waiting",
        gaps: failures.slice(0, 8).map((failure) => actionGap(
          failure.code,
          `既有确认原件未覆盖当前 plan：${failure.reason ?? failure.code}（ref=${known(failure.ref) ? failure.ref : "unknown"}）`,
          "关闭 owner/human-confirm owner 与原件 owner", "按既有入口恢复/重做该确认原件后重读；不自动确认",
        )),
      };
    }
    return { state: "waiting", gaps: [actionGap("CONFIRMATION_MISSING", `既有已确认原件未覆盖当前 plan：${planRef}`)] };
  }
  const planInfo = source.plan && typeof source.plan === "object" && !Array.isArray(source.plan) ? source.plan : null;
  const branchFor = (rawOperation) => {
    if (!planInfo) return null;
    if (["commit", "pr", "push-task"].includes(rawOperation)) return known(planInfo.task_branch) ? planInfo.task_branch : null;
    if (["merge", "archive", "push", "cleanup"].includes(rawOperation)) return known(planInfo.target_branch) ? planInfo.target_branch : null;
    return null;
  };
  const headsFor = (rawOperation) => {
    if (!planInfo) return [];
    const taskAction = ["commit", "pr", "push-task"].includes(rawOperation);
    const initial = taskAction ? planInfo.source_head : planInfo.target_head;
    const stepHeads = taskAction ? source.step_heads?.task : source.step_heads?.target;
    return [initial, ...(Array.isArray(stepHeads) ? stepHeads : [])].filter(known);
  };
  // The execution entry takes ONE confirmed reply for the whole close action
  // set: every required operation must be covered by that same confirmation
  // (operation + branch + latest grant HEAD). Two confirmations that each cover
  // only part of the set never make the group executable.
  const evaluateConfirmation = (row) => {
    const ref = row?.ref ?? row?.path;
    if (!known(ref)) return { ref: null, gaps: [actionGap("CONFIRMATION_MISSING", `既有确认原件缺可核对引用；不能证明对 ${planRef} 的覆盖`)] };
    const grants = authorizations.map(valueOf).filter((value) => value && typeof value === "object" && value.confirmation_ref === ref);
    const gapsOut = [];
    for (const rawOperation of operations) {
      const operation = rawOperation === "push-task" ? "push" : rawOperation;
      const branch = branchFor(rawOperation);
      const candidates = grants.filter((grant) => grant.operation === operation && (branch === null || grant.branch === branch));
      if (!candidates.length) {
        gapsOut.push(actionGap(
          grants.length > 0 ? "AUTHORIZATION_NARROWED" : "AUTHORIZATION_MISSING",
          `${grants.length > 0 ? "既有授权原件未覆盖动作范围" : "缺该动作范围的授权原件"}：${rawOperation}（同一确认 ${ref}）`,
        ));
        continue;
      }
      if (planInfo) {
        const allowedHeads = headsFor(rawOperation);
        if (!allowedHeads.length) {
          gapsOut.push(actionGap("AUTHORIZATION_HEAD_UNVERIFIED", `缺当前事务已知 HEAD（plan source/target head 或已完成动作记录），不能证明授权 HEAD 覆盖：${rawOperation}（同一确认 ${ref}）`));
          continue;
        }
        // Align with the execution entry: it takes the latest matching grant
        // (filename order in this task's authorization directory) and rejects
        // when that grant's HEAD does not cover the transaction. An older grant
        // with a valid HEAD must not mask the newer one.
        const latest = [...candidates].sort((left, right) =>
          String(left.ref ?? left.path ?? "").localeCompare(String(right.ref ?? right.path ?? ""))).at(-1);
        if (!allowedHeads.includes(latest.head)) gapsOut.push(actionGap("AUTHORIZATION_HEAD_MISMATCH", `既有授权原件 HEAD 不覆盖当前事务已知 HEAD：${rawOperation}（同一确认 ${ref}）；执行路径会以 AUTHORIZATION_HEAD_MISMATCH 拒绝`));
      }
    }
    return { ref, gaps: gapsOut };
  };
  const evaluations = coveringRows.map(evaluateConfirmation);
  if (evaluations.some((evaluation) => evaluation.gaps.length === 0)) return { state: "allowed", gaps: [] };
  const best = [...evaluations].sort((left, right) =>
    left.gaps.length - right.gaps.length || String(right.ref ?? "").localeCompare(String(left.ref ?? "")))[0];
  return { state: "waiting", gaps: best.gaps };
}

export function resolveActionState(action, originals = {}) {
  return resolveActionAuthorization(action, originals).state;
}

function physicalInputOf(close) {
  const nested = asObject(close.physical_input ?? {}, "physical input");
  const pick = (key) => (known(close[key]) ? close[key] : known(nested[key]) ? nested[key] : "unknown");
  const planRef = pick("plan_ref");
  const sourceRef = known(close.source_ref) ? close.source_ref : known(nested.source_ref) ? nested.source_ref : planRef;
  const originals = close.action_originals ?? nested.action_originals ?? null;
  return {
    plan_ref: planRef,
    source_ref: sourceRef,
    actor: pick("actor"),
    action_originals: originals && typeof originals === "object" && !Array.isArray(originals) ? originals : {},
  };
}

function operationsOf(plan) {
  if (!Array.isArray(plan?.steps)) return [];
  const base = [...new Set(plan.steps.map((step) => (typeof step === "string" ? step : known(step?.operation) ? step.operation : known(step?.step_id) ? step.step_id : null)).filter(known))];
  // The execution entry derives the task-branch publication grant from
  // merge/push when the plan declares `task_branch_push`; the read face must
  // check that same derived scope instead of ignoring it.
  if (plan?.task_branch_push && (base.includes("merge") || base.includes("push")) && !base.includes("push-task")) base.push("push-task");
  return base;
}

function physicalAction(close, input, plan, fields) {
  const action = {
    state: "unknown",
    kind: fields.kind ?? "external",
    actor: input.actor,
    object: fields.object,
    source_ref: input.source_ref,
    recovery_condition: fields.recovery_condition ?? null,
    required: fields.required !== false,
    gaps: [],
  };
  const originals = {
    ...input.action_originals,
    plan_ref: known(input.action_originals.plan_ref) ? input.action_originals.plan_ref : known(input.plan_ref) ? input.plan_ref : null,
    operations: Array.isArray(fields.operations) && fields.operations.length ? fields.operations : operationsOf(plan),
  };
  const resolved = resolveActionAuthorization(action, originals);
  action.state = resolved.state;
  action.gaps = [...action.gaps, ...resolved.gaps];
  return action;
}

function asStepRecords(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new TypeError("close step_records must be an array");
  return value.filter((entry) => entry && typeof entry === "object").map(clone);
}

function completionRecords(close) {
  const supplied = close.completed;
  if (supplied === undefined || supplied === null) return [];
  if (typeof supplied !== "object" || Array.isArray(supplied)) throw new TypeError("close completed result must be an object");
  return [clone(supplied)];
}

function result(status, fields = {}) {
  if (!PHYSICAL_DELIVERY_STATUSES.includes(status)) throw new Error(`unsupported physical delivery status: ${status}`);
  return Object.freeze({ status, ...fields });
}

function planHashFor(close) {
  return close.plan_hash ?? close.plan?.plan_hash ?? null;
}

function physicalFacts(close) {
  return asObject(close.facts ?? close, "close facts");
}

function hasReadFailure(close) {
  return close.read_error !== undefined
    || close.read_failure !== undefined
    || close.physical_read_status === "unavailable"
    || close.read_status === "unavailable"
    || close.unavailable === true;
}

function hasInsufficientIdentity(close) {
  return close.identity_status === "insufficient"
    || close.identity_status === "unknown";
}

function completedResultConflict(records, close) {
  if (records.length > 1) return true;
  const completed = records[0];
  if (!completed) return false;
  const planHash = planHashFor(close);
  // A completion record is only current when it can be bound to the
  // immutable plan being read.  Do not let a caller with an un-hashed plan
  // promote physical facts to a completed state.
  if (!planHash) return true;
  if (completed.status !== "completed") return true;
  if (close.task_id && completed.task_id && close.task_id !== completed.task_id) return true;
  return completed.plan_hash !== planHash;
}

function cleanupShape(facts) {
  const cleanup = facts.cleanup;
  if (cleanup === undefined || cleanup === null) return null;
  if (typeof cleanup !== "object" || Array.isArray(cleanup)) return { invalid: true };
  const flags = ["removed", "skipped", "incomplete"].filter((key) => cleanup[key] === true);
  return { value: cleanup, flags };
}

/**
 * Derive exactly one physical-delivery state from an existing close view.
 * The function never treats a quality snapshot as an execution fact.
 */
export function derivePhysicalDeliveryStatus(input = {}) {
  const close = asObject(input, "close projection");
  const plan = close.plan ?? null;
  const facts = physicalFacts(close);
  const steps = asStepRecords(close.step_records);
  const completions = completionRecords(close);
  const cleanup = cleanupShape(facts);
  const planHash = planHashFor(close);
  const physicalInput = physicalInputOf(close);

  if (hasInsufficientIdentity(close)) {
    return result("unknown", {
      reason: "close identity is insufficient",
      plan_hash: planHash,
      action: physicalAction(close, physicalInput, plan, {
        kind: "read", object: "close identity",
        recovery_condition: "补齐当前任务身份与 close plan 绑定后重读。",
      }),
    });
  }

  if (hasReadFailure(close)) {
    return result("unavailable", {
      reason: String(close.read_error ?? close.read_failure ?? "physical close state could not be read"),
      plan_hash: planHash,
      action: physicalAction(close, physicalInput, plan, {
        kind: "read", object: "physical close state",
        recovery_condition: "恢复物理现场与 close 原件读取后，重读当前 close plan。",
      }),
    });
  }

  // No plan is an explicit lifecycle state only after the physical read has
  // succeeded. A failed read cannot safely be inferred as "not started".
  if (plan === null || plan === undefined) {
    return result("not_started", {
      reason: "no close plan exists",
      plan_hash: null,
      action: physicalAction(close, physicalInput, plan, {
        kind: "read", object: "close plan",
        recovery_condition: "先按原入口准备并确认 close plan，再读回物理交付。",
      }),
    });
  }

  if (cleanup?.invalid || (cleanup?.flags?.length ?? 0) > 1) {
    return result("unknown", {
      reason: "physical cleanup state is contradictory",
      plan_hash: planHash,
      action: physicalAction(close, physicalInput, plan, {
        kind: "read", object: "physical cleanup state",
        recovery_condition: "核对相互冲突的清理原件后重读。",
      }),
    });
  }

  if (completedResultConflict(completions, close)) {
    return result("unknown", {
      reason: "close completion results conflict",
      plan_hash: planHash,
      completed_count: completions.length,
      action: physicalAction(close, physicalInput, plan, {
        kind: "read", object: "close completion results",
        recovery_condition: "核对相互冲突的完成结果原件后重读。",
      }),
    });
  }

  const existingWorkspace = close.workspace_mode === "existing"
    || close.existing_workspace === true
    || cleanup?.flags?.includes("skipped")
    || facts.cleanup?.skipped === true;
  if (existingWorkspace) {
    return result("not_applicable_recorded", {
      reason: "authenticated existing workspace is retained",
      plan_hash: planHash,
      recorded: clone(cleanup?.value ?? facts.cleanup ?? null),
    });
  }

  // The remote branch fact was added after the original close projection.
  // Historical callers without that field remain readable; current close
  // readbacks always declare it and therefore cannot silently omit it.
  const currentSeven = Array.isArray(plan.steps) && JSON.stringify(plan.steps) === JSON.stringify(["commit", "push-task", "pr", "merge", "archive", "push", "cleanup"]);
  // The ordinary route now archives inside the delivery commit and pushes the
  // task branch separately. Its plan declares that ordering, so this reader
  // requires the same verified action evidence instead of a legacy completion
  // record that the current writer no longer produces.
  const archiveBeforeCommit = plan.archive_before_commit === true && Array.isArray(plan.steps)
    && JSON.stringify(plan.steps) === JSON.stringify(["commit", "merge", "archive", "push", "cleanup"]);
  const strict = currentSeven || archiveBeforeCommit;
  const legacyFacts = PHYSICAL_DELIVERY_FACTS
    .filter((name) => !["task_branch_pushed", "pull_request_opened"].includes(name))
    .filter((name) => name !== "remote_branch_cleanup" || Object.prototype.hasOwnProperty.call(facts, name));
  const requiredFacts = currentSeven ? PHYSICAL_DELIVERY_FACTS
    : archiveBeforeCommit ? PHYSICAL_DELIVERY_FACTS.filter((name) => name !== "pull_request_opened")
    : legacyFacts;
  const missingFacts = requiredFacts.filter((name) => facts[name] !== true);
  const cleanupRemoved = cleanup?.flags?.includes("removed");

  // A recovered plan may retain an immutable failed step for audit while its
  // later readback proves that the physical state is now complete.  Current
  // state must follow the readback; the old failure remains visible in the
  // separate close.step_records view.
  const oid = value => typeof value === "string" && /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(value);
  let actionIndex = -1;
  const missingActions = strict ? plan.steps.filter(operation => {
    const index = steps.findIndex((step, index) => index > actionIndex && step.operation === operation && step.status === "completed" && oid(step.source_head) && oid(step.target_head));
    if (index < 0) return true;
    actionIndex = index; return false;
  }) : [];
  if (strict && missingFacts.length === 0 && missingActions.length === 0 && cleanupRemoved) return result("removed");
  if (!currentSeven && missingFacts.length === 0 && cleanupRemoved && completions.length === 1) {
    return result("removed", {
      plan_hash: planHash,
      completed_count: 1,
    });
  }

  const failedSteps = steps
    .filter((step) => FAILED_STEP_STATUSES.has(step.status) || step.error !== undefined)
    .map((step) => ({
      ...(step.step_id === undefined ? {} : { step_id: step.step_id }),
      ...(step.operation === undefined ? {} : { operation: step.operation }),
      ...(step.error === undefined ? {} : { error: String(step.error) }),
    }));
  if (failedSteps.length > 0) {
    const nextAction = "沿用同一 close plan，先读回失败步骤的现场状态，再补做未完成动作。";
    return result("incomplete", {
      plan_hash: planHash,
      failed_steps: failedSteps,
      missing_facts: missingFacts,
      next_action: nextAction,
      action: physicalAction(close, physicalInput, plan, {
        object: `close plan ${planHash ?? "unknown"} failed steps: ${failedSteps.map((step) => step.operation ?? step.step_id ?? "unknown").join(", ")}`,
        recovery_condition: nextAction,
        operations: [...new Set([...failedSteps.map((step) => step.operation).filter(known), ...missingActions])],
      }),
    });
  }

  if (strict) {
    const nextAction = "沿用同一 close plan，补齐缺失的物理事实与步骤读回。";
    return result("incomplete", {
      missing_facts: missingFacts,
      missing_actions: missingActions,
      next_action: nextAction,
      action: physicalAction(close, physicalInput, plan, {
        object: `close plan ${planHash ?? "unknown"} missing facts/actions`,
        recovery_condition: nextAction,
        operations: [...new Set([...missingActions, ...operationsOf(plan)])],
      }),
    });
  }
  if (missingFacts.length === 0 && cleanupRemoved) {
    const nextAction = "保留当前 close plan，先完成现场读回并记录唯一 completed result。";
    // Legacy (non-strict) plans keep their old read shape: the frozen old
    // projection test forbids a recovery key anywhere in this branch's JSON.
    // Current plans are strict and carry the structured action below.
    return result("incomplete", {
      plan_hash: planHash,
      completed_count: completions.length,
      missing_completed_result: true,
      next_action: nextAction,
    });
  }

  const nextAction = "保留当前计划与步骤记录，补齐未完成物理动作并现场读回。";
  return result("incomplete", {
    plan_hash: planHash,
    missing_facts: missingFacts,
    ...(cleanup?.value ? { cleanup: clone(cleanup.value) } : {}),
    next_action: nextAction,
    action: physicalAction(close, physicalInput, plan, {
      object: `close plan ${planHash ?? "unknown"} unfinished actions`,
      recovery_condition: nextAction,
    }),
  });
}

function domain(value, fallbackReason) {
  if (value === undefined || value === null) return Object.freeze({ status: "unknown", reason: fallbackReason });
  if (typeof value !== "object" || Array.isArray(value)) throw new TypeError("status domain must be an object");
  return Object.freeze(clone(value));
}

function closeView(input) {
  const close = asObject(input, "close projection");
  const plan = close.plan ?? null;
  const stepRecords = asStepRecords(close.step_records);
  const completions = completionRecords(close);
  return Object.freeze({
    plan: clone(plan),
    step_records: Object.freeze(stepRecords),
    completed: completions.length === 0 ? null : completions.length === 1 ? completions[0] : Object.freeze(completions),
    known_gaps: Object.freeze(clone(close.known_gaps) ?? []),
  });
}

/**
 * Compose the three stable status domains and the separate close records.
 * `close` is deliberately returned as plan/step/completed only; no derived
 * status is persisted or promoted to a second authority.
 */
export function deriveCurrentCloseProjection({
  task_id: taskId = null,
  work_progress: workProgress,
  stage_quality: stageQuality,
  root_causes: rootCauses = [],
  named_refs: namedRefs = [],
  stage_reflection: stageReflection = null,
  status_matrix: statusMatrix = null,
  identity = null,
  source_completeness: sourceCompleteness = null,
  close: closeInput,
  ...directClose
} = {}) {
  const close = closeInput === undefined ? directClose : asObject(closeInput, "close projection");
  const physical = derivePhysicalDeliveryStatus(close);
  const domains = {
    work_progress: domain(workProgress, "work progress is unavailable"),
    stage_quality: domain(stageQuality, "stage quality is unavailable"),
    physical_delivery: physical,
  };
  return Object.freeze({
    schema_version: "current-close-projection.v1",
    task_id: taskId,
    producer: "deriveCurrentCloseProjection",
    domains: Object.freeze(domains),
    root_causes: Object.freeze(clone(rootCauses) ?? []),
    named_refs: Object.freeze(clone(namedRefs) ?? []),
    stage_reflection: clone(stageReflection),
    status_matrix: clone(statusMatrix),
    identity: clone(identity),
    source_completeness: clone(sourceCompleteness),
    close: closeView(close),
  });
}
