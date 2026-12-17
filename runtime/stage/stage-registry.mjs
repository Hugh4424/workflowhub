// One executable source for current stage identities; historical readers opt in explicitly.
export const STAGE = Object.freeze({
  MAKE_DECISION: 'make-decision',
  BUILD_CODE: 'build-code',
});
export const FORMAL_DEVELOPMENT_STAGES = Object.freeze([
  STAGE.MAKE_DECISION, STAGE.BUILD_CODE,
]);
export const WORKFLOW_STAGES = Object.freeze([...FORMAL_DEVELOPMENT_STAGES]);
// Consumers only query these Sets. They are not advertised as mutation-proof Set wrappers.
export const FORMAL_DEVELOPMENT_STAGE_SET = new Set(FORMAL_DEVELOPMENT_STAGES);
export const WORKFLOW_STAGE_SET = new Set(WORKFLOW_STAGES);
export const RETIRED_STAGE_BUILD_SPEC = 'build-spec';
// Retired planning stage identity; originals live only under skills/legacy/.
export const RETIRED_STAGE_BUILD_PLAN = 'build-plan';
// Known passive host-configuration identity; never part of a writable or callable stage set.
export const RETIRED_STAGE_VERIFY_CODE = 'verify-code';
// Retired planning workflow identity; only historical review/evidence readers may name it.
export const RETIRED_STAGE_BUILD_PRD = 'build-prd';
