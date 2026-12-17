import { WORKFLOW_STAGE_SET } from "../stage/stage-registry.mjs";
// 退役登记见 docs/architecture/move-map.json 本文件条目，判死判活的原来源是归档决定日志
// specs/archive/workflowhub-review-efficiency-20261007/decision-log.md 的 037 决定节（:740；F-003/F-006 见 :130），
// 不是 docs/adr/0037-*.md（那是“采用跨语言写作规则”，与本退役无关）。
// 决定：保留实现并接当前消费者 tools/cli/stage-runtime.mjs 的 terminalAssessmentQuality；
// 未决：原“零非测试消费者”判断被 F-003/F-006 冲突推翻，删除须 owner 重新判定且消费者改接；
// 理由与来源随归档决定日志和退役登记只读保留，不新增门、许可或未来 actor。
const STAGES=WORKFLOW_STAGE_SET;
const STATUSES=new Set(["fixed","rejected_invalid","accepted_risk","needs_human","user_decided"]);
function object(value,label){if(!value||typeof value!=="object"||Array.isArray(value))throw new TypeError(`${label} must be an object`);return value;}
function text(value,label){if(typeof value!=="string"||!value.trim())throw new TypeError(`${label} must be non-empty`);return value;}
export function isActionableSeriousFinding(finding){return ["major","blocking"].includes(finding?.severity)&&[undefined,"actionable"].includes(finding.disposition)&&(["direct","corroborated_inference"].includes(finding.evidence_status)||["direct","machine"].includes(finding.evidence_kind));}
export function canonicalReviewFindings(result){if(Object.hasOwn(result ?? {},"findings")){if(!Array.isArray(result.findings))throw new TypeError("review findings must be an array");return result.findings;}return result?.adjudication?.clusters ?? [];}
/** Pure human-facing disposition facts; no snapshot/card/receipt hash gates,
 * workflow-run identity, ledger writes, completion license or automatic retry. */
export function validateReportableFindingDispositions({result,dispositions,authorizedRiskFindingIds=[],userReply=undefined}={}) {
 if(!result)return {facts:{status:"unknown",items:[]},missing_items:["review result is missing"]};
 if(["unavailable","incomplete","unknown"].includes(result.status))return {facts:{status:result.status,items:[]},missing_items:["review has no trusted semantic terminal result"]};
 const findings=canonicalReviewFindings(result);const ids=[...new Set(findings.map((f,index)=>f.id ?? `finding-${index+1}`))];
 if(!ids.length)return {facts:{status:"not_applicable",items:[]},missing_items:[]};
 if(dispositions===undefined)return {facts:{status:"incomplete",items:[]},missing_items:[`finding disposition is missing for: ${ids.join(", ")}`]};
 if(!Array.isArray(dispositions))throw new TypeError("finding_dispositions must be an array");
 const seen=new Set(),missing=[],items=[];const authorized=new Set(authorizedRiskFindingIds);
 for(const item of dispositions){object(item,"finding disposition");const id=text(item.finding_id,"finding_id");if(seen.has(id)||!ids.includes(id))throw new Error(`unknown or duplicate finding disposition: ${id}`);seen.add(id);if(!STATUSES.has(item.status))throw new Error(`invalid finding disposition status: ${item.status}`);
  for(const field of ["original_fact","source","consequence","next_action"])text(item[field],field);
  if(item.status==="accepted_risk"){const actual=userReply && userReply.finding_id===id && typeof userReply.reply==="string" && userReply.reply.trim() && typeof userReply.reply_ref==="string" && userReply.reply_ref.trim();if(!authorized.has(id)||!actual)missing.push(`accepted_risk requires a real user risk reply for ${id}`);}
  if(item.status==="needs_human")missing.push(`finding ${id} still needs a real user decision`);
  if(item.status==="user_decided"){const reply=object(userReply,"user reply");if(reply.finding_id!==id)throw new Error("user reply finding mismatch");text(reply.reply,"verbatim user reply");text(reply.reply_ref,"user reply ref");if(item.source!=="user_reply")throw new Error("user_decided requires source=user_reply");}
  items.push({...item});
 }
 for(const id of ids)if(!seen.has(id))missing.push(`finding disposition is missing for ${id}`);
 return {facts:{status:missing.length?"incomplete":"recorded",items},missing_items:missing};
}
export function deriveSeriousReviewPause({taskId,stage,reviewRef,result,reviewAttempt}={}) {
 text(taskId,"taskId");if(!STAGES.has(stage))throw new TypeError("unsupported stage");
 if(result===undefined){object(reviewAttempt,"unavailable review attempt");return {status:"unavailable",task_id:taskId,stage,findings:[]};}
 const review=object(result,"review result");if(review.task_id!==taskId||review.stage!==stage)throw new Error("review task/stage mismatch");text(reviewRef,"reviewRef");
 if(["unavailable","incomplete","unknown"].includes(review.status))return {status:review.status,task_id:taskId,stage,review_ref:reviewRef,findings:[]};
 if(!["available","available-with-failures"].includes(review.status))return {status:"unknown",task_id:taskId,stage,review_ref:reviewRef,findings:[]};
 const findings=canonicalReviewFindings(review).filter(isActionableSeriousFinding).map((f,index)=>({finding_id:f.id ?? `finding-${index+1}`,severity:f.severity,issue:text(f.issue,"finding issue"),review_ref:reviewRef,impact_scope:[f.path ?? "current delivery"],consequences:[`该问题可能影响 ${f.path ?? "当前交付"}；真实安全保护必须保留。`],options:[{id:"repair",label:"先修复",recommended:true,reason:"消除已证问题",consequence:"修复后继续当前任务",risk:"需要修改与必要验证"},{id:"accept-risk",label:"接受具体风险",recommended:false,reason:"仅限明确可承担的后果",consequence:"保留该问题的真实事实",risk:"可能返工或错误；不能取消真实安全保护"}]}));
 return {status:findings.length?"needs_human":"recorded",task_id:taskId,stage,review_ref:reviewRef,findings};
}
export function buildRiskAcceptance({pause,findingId,selectedOption,replyRef,reply,acceptedAt}={}) {
 const state=object(pause,"review questions");const finding=state.findings?.find(f=>f.finding_id===findingId);if(!finding)throw new Error("risk finding not in current questions");if(selectedOption!=="accept-risk")throw new Error("explicit accept-risk option required");text(reply,"verbatim user reply");text(replyRef,"replyRef");if(!Number.isFinite(Date.parse(acceptedAt)))throw new Error("risk reply time invalid");
 return {task_id:state.task_id,stage:state.stage,review_ref:state.review_ref,finding_id:findingId,issue:finding.issue,impact_scope:[...finding.impact_scope],consequences:[...finding.consequences],selected_option:selectedOption,reply_ref:replyRef,reply,accepted_at:acceptedAt};
}
export function validateRiskAcceptance({acceptance,pause}={}) {const value=object(acceptance,"risk reply fact");const expected=buildRiskAcceptance({pause,findingId:value.finding_id,selectedOption:value.selected_option,replyRef:value.reply_ref,reply:value.reply,acceptedAt:value.accepted_at});for(const key of ["task_id","stage","review_ref","finding_id","issue","impact_scope","consequences"])if(JSON.stringify(value[key])!==JSON.stringify(expected[key]))throw new Error(`risk reply scope mismatch: ${key}`);return value;}
export function validateRiskAcceptanceSet({acceptances,pause}={}) {if(!Array.isArray(acceptances))throw new TypeError("risk replies must be an array");const seen=new Set();for(const value of acceptances){validateRiskAcceptance({acceptance:value,pause});if(seen.has(value.finding_id))throw new Error("duplicate risk finding");seen.add(value.finding_id);}const missing=(pause.findings ?? []).filter(f=>!seen.has(f.finding_id));if(missing.length)throw new Error("risk replies do not cover every actual serious finding");return acceptances;}

const originalFindingSnapshot=finding=>Object.fromEntries(["provider","path","line","issue"].map(key=>[key,finding?.[key]??null]));
const isTaskConfirmationRef=value=>typeof value==="string"&&value.startsWith("quality/evidence/human-confirmations/")&&!value.includes("\\")&&!value.split("/").some(part=>!part||part==="."||part==="..");

export function findingLocatorMatches(value,finding,index) {
 const explicit=finding?.finding_id??finding?.id,pointer=`/findings/${index}`;
 if(value?.finding_pointer!==undefined){
  const snapshot=value.original_finding;
  return value.finding_pointer===pointer&&snapshot!==null&&typeof snapshot==="object"&&!Array.isArray(snapshot)
   &&Object.keys(snapshot).sort().join("\0")==="issue\0line\0path\0provider"
   &&Object.entries(originalFindingSnapshot(finding)).every(([key,item])=>snapshot[key]===item)
   &&(value.finding_id===undefined||value.finding_id===explicit);
 }
 return typeof explicit==="string"&&value?.finding_id===explicit;
}

/** Strong per-finding disposition and accepted_risk rule shared by legacy terminal
 * assessment and normal/small Phase aggregation. IO stays in injected callbacks. */
export function validateReviewFindingDispositions({
 taskId,stage="build-code",review,reviewRef,findings=[],dispositions=[],riskAcceptances,
 sameReviewRef=actual=>Boolean(reviewRef&&actual&&(typeof reviewRef==="string"?actual===reviewRef||actual?.ref===reviewRef:actual.ref===reviewRef.ref&&actual.sha256===reviewRef.sha256)),
 readConfirmation,readRefs,checkPaths,verifyFindingProof,resolveOriginalPath=path=>path,implementationPaths,
}={}) {
 const gaps=[],coverage=[],riskReplyRefs=new Map();
 const require=(condition,message)=>{const ok=Boolean(condition);if(!ok)gaps.push(message);return ok;};
 const list=(value,label)=>{if(!Array.isArray(value)){gaps.push(`${label}: missing array`);return [];}return value;};
 const items=list(findings,"review findings");
 const rows=list(dispositions,"finding dispositions");
 require(rows.length===items.length,"findings: disposition denominator differs");
 const reviewRecord=review??(reviewRef&&typeof reviewRef==="object"?reviewRef:null);
 const reviewRefString=typeof reviewRef==="string"?reviewRef:reviewRef?.ref;
 for(const [index,finding] of items.entries()){
  const id=finding?.finding_id??finding?.id??`/findings/${index}`;
  const matches=rows.filter(row=>findingLocatorMatches(row,finding,index));
  if(!require(typeof id==="string"&&matches.length===1,`finding ${id}: missing unique disposition`))continue;
  const disposition=matches[0];
  require(sameReviewRef(disposition.original_review_ref),`finding ${id}: original review mismatch`);
  const rejected=disposition.status==="rejected_invalid",accepted=disposition.status==="accepted_risk";
  let acceptedResolved=false;
  if(accepted){
   const acceptances=Array.isArray(riskAcceptances)?riskAcceptances:null;
   if(!acceptances)gaps.push(`finding ${id}: missing risk_acceptances; a serious risk cannot be accepted by declaration alone`);
   else{
    const candidates=acceptances.filter(value=>value?.finding_id===id);
    if(candidates.length!==1)gaps.push(`finding ${id}: risk acceptance denominator differs (${candidates.length})`);
    else{
     const acceptance=candidates[0];
     try{
      const pause=deriveSeriousReviewPause({taskId,stage,reviewRef:reviewRefString,result:reviewRecord});
      buildRiskAcceptance({pause,findingId:id,selectedOption:acceptance.selected_option,replyRef:acceptance.reply_ref,reply:acceptance.reply,acceptedAt:acceptance.accepted_at});
      validateRiskAcceptance({acceptance,pause});
      const authorized=Array.isArray(acceptance.authorized_risk_finding_ids)?acceptance.authorized_risk_finding_ids:[];
      require(authorized.includes(id),`finding ${id}: risk acceptance is not authorized by the current decision`);
      require(typeof acceptance.reply==="string"&&acceptance.reply.trim().length>0,`finding ${id}: risk acceptance reply is empty`);
      const replyRef=acceptance.reply_ref;
      require(isTaskConfirmationRef(replyRef),`finding ${id}: risk acceptance reply_ref must name a task confirmation original`);
      const original=typeof readConfirmation==="function"?readConfirmation(replyRef):null;
      require(original?.stage==="build-code"&&typeof original.reply==="string"&&original.reply.includes(acceptance.reply),`finding ${id}: risk acceptance reply differs from the actual user original`);
      const decision=typeof original?.decision==="string"?original.decision:null;
      require(decision==="accept-risk",`finding ${id}: risk acceptance reply authorizes another risk (decision=${JSON.stringify(decision)}；缺 decision 或不是 accept-risk)`);
      const materialRefs=Array.isArray(original?.material_refs)?original.material_refs.filter(value=>typeof value==="string"):[];
      const located=materialRefs.some(value=>{const at=value.lastIndexOf("#");if(at<=0)return false;return value.slice(at+1).trim()===id&&typeof reviewRefString==="string"&&value.slice(0,at).trim()===reviewRefString;});
      require(located,`finding ${id}: risk acceptance reply authorizes another risk (material_refs 没有「本次审查原件 + #${id}」定位项)`);
      const replyOwner=riskReplyRefs.get(replyRef);
      require(!replyOwner||replyOwner===id,`finding ${id}: risk acceptance reply shared across risks (${replyRef} 已授权 ${replyOwner})`);
      riskReplyRefs.set(replyRef,id);
      acceptedResolved=true;
     }catch(error){gaps.push(`finding ${id}: ${error.message}`);}
    }
   }
  }
  require(disposition.status==="fixed"||rejected||acceptedResolved,`finding ${id}: unresolved; risk acceptance not inferred`);
  if(!rejected&&!accepted)readRefs?.(disposition.fix_refs,`finding ${id} fix`);
  const verifications=accepted?[]:readRefs?readRefs(disposition.verification_refs,`finding ${id} independent verification`):[];
  const paths=list(disposition.affected_paths,`finding ${id} affected paths`);
  const originalPaths=Array.isArray(finding?.affected_paths)?finding.affected_paths:typeof finding?.file==="string"?[finding.file]:typeof finding?.path==="string"?[finding.path]:typeof finding?.location?.path==="string"?[finding.location.path]:[];
  require(originalPaths.length>0&&originalPaths.every(path=>paths.includes(resolveOriginalPath(path)))&&(rejected||accepted||!implementationPaths||paths.every(path=>implementationPaths.has(path))),`finding ${id}: affected scope missing/foreign or differs from original finding`);
  if(!accepted&&typeof verifyFindingProof==="function"){
   require(verifications.some(({raw,ref})=>{
    if(raw===null||raw===undefined)return false;
    let proof;try{proof=JSON.parse(raw);}catch{return false;}
    return verifyFindingProof({raw,ref,proof,finding,index,id,disposition,rejected,paths},{require});
   }),`finding ${id}: no bound independent current-byte verification`);
  }
  require(Array.isArray(disposition.coverage_limits),`finding ${id}: coverage unknown`);
  coverage.push(...(disposition.coverage_limits??[]));
 }
 return {resolved:gaps.length===0,gaps,coverage_limits:[...new Set(coverage)]};
}
