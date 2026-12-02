#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {runSimpleReview} from "./simple-review-runner.mjs";
import {recordSimpleReviewRequest} from "../../../runtime/review/review-record-route.mjs";
import {isUnresolvedMaterialRef,redactProviderHostPaths} from "../../../runtime/review/provider-material-projection.mjs";
import {verifyFinal} from "./review-runner.mjs";
import {loadTrustedThirdReviewConfig,validateAllWhReviewRoutes} from "./third-review-host-config.mjs";
import {reviewIdentityFromInput} from "../../../runtime/review/review-policy.mjs";

// The public entry `stage-runtime.mjs review --action=record` resolves top-level
// {ref, sha256} materials before dispatch. This bare seam never does, so a ref
// descriptor here would reach the provider packet as JSON text and look like
// delivered bytes. Refuse it by name instead of serializing it: no second
// entry may pass an unread file off as read.
function refusedMaterialRefs(materials) {
  if(!materials || typeof materials!=="object" || Array.isArray(materials)) return [];
  return Object.entries(materials).filter(([,value])=>isUnresolvedMaterialRef(value)).map(([key])=>key);
}

export async function runReviewRecovery(input,{runRound=runReviewRound,signal=null,sameSourceFallback=null}={}) {
  if(!input || typeof input!=="object" || Array.isArray(input)) throw new TypeError("review input is required");
  if(sameSourceFallback!==null) throw new TypeError("sameSourceFallback is retired; broker owns provider recovery");
  const refused=refusedMaterialRefs(input.materials);
  if(refused.length) throw Object.assign(new Error(`MATERIAL_MISSING: ${refused.join(", ")} must be resolved by the public review entry (stage-runtime.mjs review --action=record) before dispatch; this bare seam does not read refs`),{code:"MATERIAL_MISSING"});
  const identity=reviewIdentityFromInput(input);
  const request={...input,stage:identity.stage,review_track:identity.reviewTrack,review_scope:identity.reviewScope,review_kind:identity.reviewKind};
  if(input.taskDir ?? input.task_dir) return recordSimpleReviewRequest({taskDir:input.taskDir ?? input.task_dir,request,runRound,signal});
  // Bare invocations remain one actual call, with no hash sink/history lookup.
  return runRound(request,{...(signal ? {signal} : {})});
}
export async function runReviewRound(input,options={}) {return runSimpleReview(input,options);}
export function verifyFinalReview(input) {return verifyFinal({taskDir:input.taskDir ?? input.task_dir,resultRef:input.result_ref ?? input.resultRef,taskId:input.task_id ?? null,stage:input.stage ?? null,reviewTrack:input.review_track ?? input.reviewTrack});}
export function doctorThirdReviewConfig() {const trusted=loadTrustedThirdReviewConfig();validateAllWhReviewRoutes(trusted.whReview);return {status:"ok",stages:Object.keys(trusted.whReview?.stages ?? {})};}
async function main() {
  // `run` is retired: it was the second review entry and it never resolved
  // {ref, sha256}. The single review entry is
  // `node tools/cli/stage-runtime.mjs review --action=record`.
  const command=process.argv[2];
  if(command==="run") throw Object.assign(new Error("`run` is retired: use `node tools/cli/stage-runtime.mjs review --action=record`, which resolves top-level {ref, sha256} materials under the authenticated worktree; this CLI keeps only verify-final and doctor"),{code:"REVIEW_ENTRY_RETIRED"});
  if(!["verify-final","doctor"].includes(command)) throw new Error("usage: wh-review-cli.mjs <verify-final|doctor> [input.json]; reviews run only through `node tools/cli/stage-runtime.mjs review --action=record`");
  if(command==="doctor") {process.stdout.write(JSON.stringify(doctorThirdReviewConfig())+"\n");return;}
  const input=JSON.parse(readFileSync(process.argv[3] ?? 0,"utf8"));
  const result=verifyFinalReview(input);
  process.stdout.write(JSON.stringify(redactProviderHostPaths(result))+"\n");
  if(result.status==="unavailable" || result.status==="incomplete") process.exitCode=1;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) main().catch(error=>{process.stderr.write(JSON.stringify(redactProviderHostPaths({code:error.code ?? "REVIEW_ERROR",message:error.message}))+"\n");process.exitCode=1;});
