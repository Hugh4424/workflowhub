#!/usr/bin/env node
import { WORKFLOW_STAGES } from '../../runtime/stage/stage-registry.mjs';
/**
 * N1 explicit measurement, owner P1/T001; P2 consumes measureSessions.
 * Adopts addyosmani/agent-skills aeac41d4d005999432bb7312f7ff06383a91d59d:
 * skills/observability-and-instrumentation/SKILL.md (questions + numeric self-check),
 * skills/performance-optimization/SKILL.md (repeatable inputs; no benefit verdict).
 * Adopts backnotprop/pstack package f08746cbd6067834e095332d0a25bdec65529dcfc436809c2cb419717d0363b8:
 * skills/principle-explain-the-number/SKILL.md (scope and missing-data explanations).
 * Local differences: raw quantities only, no telemetry platform, profiler, score,
 * fixed question count or benefit claim. Verification: frozen COST contract tests,
 * independent full output/source readback; P2 owns retained ledger attempts.
 * Fixed source hashes and MIT notices: THIRD_PARTY_NOTICES.md, skills/catalog.yaml.
 */
import { closeSync, constants, existsSync, fstatSync, lstatSync, openSync, readSync, readdirSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, parse, resolve, sep } from 'node:path';
import { resolveCanonicalTaskPath } from '../../runtime/task/load-config.mjs';
import { openTask } from '../../runtime/task/task-handle.mjs';
import { readTaskFacts } from '../../runtime/task/task-store.mjs';
import { materialFilesForCohort } from '../../runtime/task/material-workspace.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const usageKeys = ['inputTokens','outputTokens','cacheReadTokens','cacheWriteTokens','reasoningTokens'];
const countKeys = ['dshSteps','codexResponseItems','turns','toolCalls','subagentCalls','commandCalls'];
const nativeKeys = ['input_tokens','output_tokens','cached_input_tokens','cache_write_input_tokens','reasoning_output_tokens'];
const available = value => ({status:'available',value});
const missing = reason => ({status:'not_reported',reason});
const unavailable = reason => ({status:'unavailable',reason});
const validNumber = value => Number.isSafeInteger(value) && value >= 0 && !Object.is(value,-0);
const validCodexTurnId = value => typeof value==='string' && value.trim().length>0;
const canonical = value => JSON.stringify(sort(value));
function sort(value) { if(Array.isArray(value))return value.map(sort);if(value && typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,sort(value[k])]));return value; }
const hash = value => createHash('sha256').update(value).digest('hex');
const recordTime = r => typeof r?.time==='number' ? r.time : typeof r?.timestamp==='string' ? Date.parse(r.timestamp) : NaN;
function date(value) { if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)||!Number.isFinite(Date.parse(value)))throw new TypeError('invalid ISO timestamp');return Date.parse(value); }
const iso = time => Number.isFinite(time) ? new Date(time).toISOString() : null;
const eventId = r => r.type==='assistant/message' ? r.data?.message?.id??null : r.data?.id??r.data?.callId??r.payload?.response_id??r.payload?.item?.id??(r.type==='response_item'?r.payload?.id:null)??null;
function union(intervals) { const sorted=intervals.filter(([a,b])=>b>=a).sort((a,b)=>a[0]-b[0]);let sum=0,end=-Infinity;for(const [a,b] of sorted){sum+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}return sum; }
function metricSum(metrics) { if(!metrics.length)return unavailable('no_sources');if(metrics.some(x=>x.status==='unavailable'))return unavailable('incomplete_sources');const xs=metrics.filter(x=>x.status==='available');if(!xs.length)return missing(metrics[0].reason);if(metrics.some(x=>x.status==='not_reported'&&x.reason!=='not_applicable'))return unavailable('incomplete_sources');const value=xs.reduce((n,x)=>n+x.value,0);return validNumber(value)?available(value):unavailable('unsafe_sum'); }
function sourceDefaults() { return {hostInjectedBytes:{metric:missing('no_authoritative_host_injection_source'),refs:[],scope:'host injection',unit:'byte'},reviewProviderUsage:{metric:missing('task_not_supplied'),refs:[],scope:'current stage review',unit:'provider original'},materialBytes:{metric:missing('task_not_supplied'),refs:[],scope:'current task materials',unit:'byte'}}; }

/** Pure transformation of explicitly loaded, immutable source records. */
export function measureSessions(sources, options={}) {
 if(!Array.isArray(sources)||!options||typeof options!=='object'||Array.isArray(options))throw new TypeError('invalid measurement input');
 if(options.proofSources!==undefined&&!Array.isArray(options.proofSources))throw new TypeError('invalid proof context');
 const ancestrySources=[...sources,...(options.proofSources??[])];
 for(const source of ancestrySources)if(!source||typeof source.sourcePath!=='string'||!isAbsolute(source.sourcePath)||!Array.isArray(source.records)||source.records.some(r=>!r||typeof r!=='object'||Array.isArray(r)))throw new TypeError('invalid LoadedSource');
 const explicit=Object.hasOwn(options,'window'),w=options.window;
 if(explicit&&(!w||typeof w!=='object'||typeof w.includeFrom!=='boolean'||!Object.hasOwn(w,'from')||!Object.hasOwn(w,'until')))throw new TypeError('invalid window');
 const from=explicit?(w.from===null?NaN:date(w.from)):NaN,until=explicit?(w.until===null?NaN:date(w.until)):NaN;
 if(from>until)throw new TypeError('reversed window');
 if(w?.previousBoundaries!==undefined&&!Array.isArray(w.previousBoundaries))throw new TypeError('invalid previous boundaries');
 const issues=[],sessions=[],allIntervals=[],effectiveTimes=[];let activityFailed=false;
 for(const source of options.proofSources??[])issues.push({code:'birth_proof_source',sourcePath:source.sourcePath,message:'proof only; excluded from measured sessions/totals',expected:true});
 const issue=(code,path,message,expected=false,metric)=>issues.push({code,sourcePath:path,message,expected,...(metric?{metric}:{})});
 const groups=new Map();
 for(const source of sources){const header=source.records[0],id=header?.type==='session'?header.id:header?.type==='session_meta'?header.payload?.id:null;const key=id?header.type+':'+id:source.sourcePath;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(source);}
 for(const group of groups.values()){
  const refs=[...new Set(group.map(s=>s.sourcePath))],path=refs[0],header=group[0].records[0],dsh=header?.type==='session',codex=header?.type==='session_meta',family=dsh?'dsh':'codex',id=dsh?header.id:header?.payload?.id;
  let invalid=false;const bad=(code,message,metric)=>{invalid=true;issue(code,path,message,false,metric);};
  if(!id||(!dsh&&!codex)||(dsh&&![0,3,4].includes(header.version)))bad('unknown_format','missing identity or unsupported generation');
  const version=dsh?header?.version:null,key=dsh?'seq':'ordinal';
  const transport=r=>dsh&&['reasoning-chunks','text-chunks','tool-call-chunks'].includes(r.type)&&r.seq===undefined;
  const records=[],seen=new Map();
  for(const source of group){if(source.readIssue){issues.push({...source.readIssue});invalid=true;}for(const r of source.records){const identity=r===source.records[0]?'header':transport(r)?'transport:'+source.records.indexOf(r):r[key];const fingerprint=canonical(r);if(seen.has(identity)){if(seen.get(identity)!==fingerprint){bad('conflicting_event','same position has different content');records.push(r);}continue;}seen.set(identity,fingerprint);records.push(r);}}
  let last=-1;for(const r of records.slice(1).filter(r=>!transport(r))){if(!validNumber(r[key])||r[key]<=last)bad('invalid_position','positions must be unique and increasing');if(!validNumber(recordTime(r)))bad('invalid_event_time','formal event timestamp must be valid');last=r[key];}
  let seed=-Infinity,inheritedBoundaryIssue=null,freshBirth=false;if(dsh&&header?.isSeeded){const b=records.find(r=>r.type==='session/end-seed'&&r.data?.inherited===true);if(!b)bad('inherited_boundary_missing','seed prefix has no explicit boundary');else seed=b.seq;}
  if(codex){const boundary=codexHistoryBoundary(header,records,ancestrySources,Number.isFinite(until)?until:Infinity);seed=boundary.seed;freshBirth=boundary.freshBirth===true;inheritedBoundaryIssue=boundary.issueCode;if(inheritedBoundaryIssue)bad(inheritedBoundaryIssue,'inherited history has no valid ordinal boundary');}
  const times=records.slice(1).filter(r=>r[key]>seed&&(!dsh||/^(turn|step|user|assistant|tool)\//.test(r.type))).map(recordTime).filter(Number.isFinite);
  effectiveTimes.push(...times);
  const lo=explicit?from:Math.min(...times),hi=explicit?until:Math.max(...times),windowValid=Number.isFinite(lo)&&Number.isFinite(hi)&&hi>=lo;
  if(!windowValid)bad('window_unavailable','task start or cutoff is unavailable');
  let consumed=[];for(const r of records){if(Number.isFinite(hi)&&recordTime(r)>hi)break;consumed.push(r);}
  const positioned=consumed.filter(r=>validNumber(r[key])&&r[key]>seed),lastRecord=positioned.at(-1);
  const previous=w?.previousBoundaries?.find(b=>b.sourcePath===path);let previousIndex=-1,boundaryInvalid=false;
  if(previous){previousIndex=records.findIndex(r=>r[key]===previous.lastPosition?.[key]);const r=records[previousIndex];const expectedKind=dsh?'dsh_seq':'codex_ordinal';if(previous.observedAt!==iso(lo)||previous.sessionId!==id||previous.family!==family||!previous.lastPosition||previous.lastPosition.kind!==expectedKind||previousIndex<0||eventId(r)!==previous.lastPosition.eventId||hash(canonical(r))!==previous.lastPosition.recordSha256||hash(records.slice(0,previousIndex+1).map(r=>canonical(r)+'\n').join(''))!==previous.prefixSha256){boundaryInvalid=true;bad('previous_boundary_mismatch','previous source identity, position or prefix changed');}}
  const selected=r=>{const t=recordTime(r);if(!windowValid||r[key]<=seed)return false;const index=records.indexOf(r);if(previous){if(index<=previousIndex)return false;if(t<lo){boundaryInvalid=true;bad('late_event_before_window','newly observed event precedes prior cutoff');return false;}return t<=hi;}return (w?.includeFrom||!explicit?t>=lo:t>lo)&&t<=hi;};
  const chosen=consumed.filter(selected);
  if(w?.previousBoundaries&&!previous&&!w.includeFrom&&consumed.some(r=>r[key]>seed&&recordTime(r)===lo)) {boundaryInvalid=true;bad('boundary_position_unavailable','new source has no observed position at shared timestamp');}
  const usage={},counts={},cumulativePoints=[],snapshots=[];let intervals=[],activeInvalid=false;
  if(dsh){
   // Identity consistency spans the observed prefix; only its first occurrence
   // belongs to the selected slice. A new position is not a new request.
   const messages=new Map(),messageHistory=new Map(),chosenSet=new Set(chosen);
   for(const r of consumed.filter(r=>r.seq>seed&&r.type==='assistant/message')) {
    const messageId=r.data?.message?.id;
    if(typeof messageId!=='string'||!messageId) {
     bad('missing_message_id','formal usage has no stable message id');
     for(const k of usageKeys)usage[k]=unavailable('missing_message_id');
     continue;
    }
    const value=r.data?.usage;
    if(messageHistory.has(messageId)) {
     if(canonical(messageHistory.get(messageId))!==canonical(value)) {
      bad('conflicting_usage','same message id has conflicting usage');
      for(const k of usageKeys)usage[k]=unavailable('conflicting_usage');
     }
     continue;
    }
    messageHistory.set(messageId,value);
    if(chosenSet.has(r))messages.set(messageId,value);
   }
   if(!records.some(r=>r.type==='assistant/message')){bad('no_formal_usage','source has no formal usage events');for(const k of usageKeys)usage[k]=unavailable('no_formal_usage');}
   for(const [index,k] of usageKeys.entries()) {
    if(usage[k])continue;
    const values=[...messages.values()].map(u=>u?.[k]);
    const reported=values.filter(v=>v!==undefined);
    if(reported.some(v=>!validNumber(v))||(index<3&&reported.length!==values.length)) {
     usage[k]=unavailable('invalid_or_missing_field');
     bad('invalid_usage','required or reported token field invalid',k);
    } else if(index>=3&&reported.length!==values.length) {
     usage[k]=missing('field_not_reported');
    } else {
     const sum=values.reduce((a,b)=>a+b,0);
     usage[k]=validNumber(sum)?available(sum):unavailable('unsafe_sum');
     if(!validNumber(sum))bad('unsafe_sum','token sum is unsafe',k);
    }
   }
   const countRows=new Map();
   const uniqueCount=(type,identity)=>{
    const seen=new Map(),selectedRows=[];let conflict=false;
    for(const r of consumed.filter(r=>r.seq>seed&&r.type===type)) {
     const id=identity(r);
     if(id===undefined||id===null){conflict=true;continue;}
     const value=canonical(r.data);
     if(seen.has(id)){if(seen.get(id)!==value)conflict=true;continue;}
     seen.set(id,value);
     if(chosenSet.has(r))selectedRows.push(r);
    }
    countRows.set(type,selectedRows);
    if(conflict){bad('conflicting_count','count identity conflict');return unavailable('conflicting_count');}
    return available(selectedRows.length);
   };
   counts.dshSteps=uniqueCount('step/start',r=>validNumber(r.data?.turn)&&validNumber(r.data?.step)?r.data.turn+':'+r.data.step:undefined);counts.turns=uniqueCount('turn/start',r=>validNumber(r.data?.turn)?r.data.turn:undefined);counts.codexResponseItems=missing('not_applicable');
   counts.toolCalls=uniqueCount('tool/call',r=>r.data?.callId);for(const [k,names] of [['subagentCalls',['subagent']],['commandCalls',['bash','pwsh']]])counts[k]=counts.toolCalls.status==='available'?available((countRows.get('tool/call')??[]).filter(r=>names.includes(r.data?.name)).length):unavailable('conflicting_count');
  }else{
   counts.dshSteps=missing('not_applicable');counts.codexResponseItems=available(chosen.filter(r=>r.type==='response_item').length);const turnContexts=chosen.filter(r=>r.type==='turn_context');if(turnContexts.some(r=>!validCodexTurnId(r.payload?.turn_id))){counts.turns=unavailable('invalid_turn_id');bad('invalid_turn_id','turn_context has no valid turn_id','turns');}else counts.turns=available(new Set(turnContexts.map(r=>r.payload.turn_id)).size);for(const k of ['toolCalls','commandCalls'])counts[k]=missing('unsupported_in_this_task');
   // Count only proved own-source calls. A selected excerpt is not a zero.
   if(inheritedBoundaryIssue||boundaryInvalid||group.some(s=>s.readIssue)||records.some((r,i)=>r.ordinal!==i))counts.subagentCalls=unavailable('incomplete_count_source');
   else {
    const calls=new Map(),nativeCalls=new Map(),chosenSet=new Set(chosen);let count=0,conflict=false;
    for(const r of consumed.filter(r=>r.ordinal>seed&&r.type==='response_item'&&r.payload?.type==='function_call')) {
     const p=r.payload,relevant=p.namespace==='collaboration'&&['spawn_agent','followup_task'].includes(p.name);
     if(!validCodexTurnId(p.call_id)){if(relevant)conflict=true;continue;}
     const body=canonical(p);
     if(calls.has(p.call_id)){if(calls.get(p.call_id)!==body)conflict=true;continue;}
     calls.set(p.call_id,body);nativeCalls.set(p.call_id,r);if(relevant&&chosenSet.has(r))count++;
    }
    const desktop=desktopAttemptCounts(consumed.filter(r=>r.ordinal>seed),id,nativeCalls,lo,hi,w?.includeFrom||!explicit);
    counts.subagentCalls=conflict||desktop.unavailable?unavailable('conflicting_count'):available(count+desktop.count);
    if(conflict||desktop.unavailable)bad('conflicting_count','Codex subagent call requires a stable unambiguous invocation and original association','subagentCalls');
   }
   const preferred=records.some(r=>r.type==='token_usage_record'),series=preferred?'token_usage_record.thread_token_usage':'event_msg.token_count.total_token_usage';
   const points=consumed.filter(r=>preferred?r.type==='token_usage_record':r.type==='event_msg'&&r.payload?.type==='token_count');
   const container=r=>preferred?r?.payload?.thread_token_usage:r?.payload?.info?.total_token_usage;
   const rootBirth=preferred&&seed===-Infinity&&!group.some(s=>s.readIssue)&&recordTime(header)>lo&&recordTime(header)<=hi&&codexFreshRootBirth(header,consumed);
   const point=(r,value)=>({eventRef:path+'#ordinal='+r.ordinal,at:iso(recordTime(r)),value});
   for(const [i,k] of usageKeys.entries()){
    if(inheritedBoundaryIssue){usage[k]=unavailable('inherited_boundary_unavailable');cumulativePoints.push({sourceRef:path,threadId:id,series,metric:k,from:null,until:null});continue;}
    const relevant=points.filter(r=>r.ordinal>seed);let error=points.some(r=>preferred&&r.payload?.thread_id!==id);let prev=-1;for(const r of relevant){const n=container(r)?.[nativeKeys[i]];if(n===undefined&&i>=3)continue;if(!validNumber(n)||n<prev)error=true;else prev=n;}
    const end=relevant.at(-1),endValue=container(end)?.[nativeKeys[i]],saved=previous?.cumulative?.find(p=>p.metric===k);let start=null;
    if(saved){const original=points.find(r=>path+'#ordinal='+r.ordinal===saved.eventRef);if(saved.series!==series||!original||iso(recordTime(original))!==saved.at||container(original)?.[nativeKeys[i]]!==saved.value||records.indexOf(original)>previousIndex){boundaryInvalid=true;bad('previous_boundary_mismatch','previous cumulative observation changed');}else start={eventRef:saved.eventRef,at:saved.at,value:saved.value};}
    else{const base=points.filter(r=>previous||w?.previousBoundaries?recordTime(r)<lo:recordTime(r)<=lo).at(-1);if(base&&validNumber(container(base)?.[nativeKeys[i]]))start=point(base,container(base)[nativeKeys[i]]);else if(freshBirth&&recordTime(header)>=lo&&recordTime(header)<=hi)start={eventRef:path+'#ordinal=0',at:iso(recordTime(header)),value:0};else if(rootBirth)start={eventRef:path+'#ordinal=0',at:iso(recordTime(header)),value:0};else if(!header?.payload?.history_mode&&!header?.payload?.parent_thread_id&&!header?.payload?.source?.subagent&&seed===-Infinity&&!group.some(s=>s.readIssue)&&records.every((r,i)=>r.ordinal===i)&&!records.some(r=>r.payload?.type==='compaction')&&records.filter(r=>recordTime(r)<=lo).every(r=>r.type==='session_meta'||r.type==='turn_context'||r.type==='event_msg'&&(r.payload?.type==='task_started'||recordTime(r)===lo&&r.payload?.type==='item_completed'&&r.payload?.item?.type==='UserMessage')))start={eventRef:path+'#ordinal=0',at:iso(recordTime(header)),value:0};}
    const endPoint=end&&validNumber(endValue)?point(end,endValue):null;cumulativePoints.push({sourceRef:path,threadId:id,series,metric:k,from:start,until:endPoint});
    if(endPoint)snapshots.push({metric:k,series,...endPoint});
    if(endValue===undefined&&i>=3){usage[k]=missing('field_not_reported');continue;}
    if(error||!start||!endPoint||endPoint.value<start.value){usage[k]=unavailable('cumulative_baseline_or_field_invalid');bad('invalid_cumulative','cumulative baseline, identity or field unavailable',k);}else usage[k]=available(endPoint.value-start.value);
   }
  }
  const starts=new Map(),turnHistory=new Map();let invalidTurnId=false;for(const r of consumed.filter(r=>r[key]>seed)){const start=dsh?r.type==='turn/start':r.type==='event_msg'&&r.payload?.type==='task_started',end=dsh?r.type==='turn/end':r.type==='event_msg'&&r.payload?.type==='task_complete';if(!start&&!end)continue;const turn=dsh?r.data?.turn:r.payload?.turn_id,validTurn=dsh?validNumber(turn):validCodexTurnId(turn);if(!validTurn){invalidTurnId=true;activeInvalid=true;continue;}const t=recordTime(r),identity=(start?'start:':'end:')+turn,body=canonical(dsh?r.data:r.payload);if(turnHistory.has(identity)){if(turnHistory.get(identity)!==body)activeInvalid=true;continue;}turnHistory.set(identity,body);if(start){if(starts.has(turn))activeInvalid=true;starts.set(turn,t);}else{if(!starts.has(turn)){activeInvalid=true;continue;}const a=starts.get(turn);if(t<a)activeInvalid=true;else if(windowValid&&Math.min(t,hi)>=Math.max(a,lo))intervals.push([Math.max(a,lo),Math.min(t,hi)]);starts.delete(turn);}}
  for(const a of starts.values())if(windowValid&&hi>=a){intervals.push([Math.max(a,lo),hi]);issue('open_turn',path,'open turn clipped at cutoff',true);}
  const declaredChildren=consumed.filter(record=>record[key]>seed).flatMap(record=>declaredChildIds(record,dsh));
  const missingChildren=[...new Set(declaredChildren)].filter(child=>!sources.some(s=>{const h=s.records[0];return dsh?h?.id===child&&h.parentSession===id:h?.payload?.id===child&&h.payload.parent_thread_id===id;}));for(const child of missingChildren)bad('missing_child','declared child source unavailable: '+child);
  if(invalid||boundaryInvalid){for(const k of usageKeys)if(usage[k]?.status==='available'&&(boundaryInvalid||issues.some(x=>x.sourcePath===path&&['unknown_format','inherited_boundary_missing','conflicting_event','invalid_position','invalid_event_time'].includes(x.code))))usage[k]=unavailable('source_integrity_invalid');}
  const unknownFormat=issues.some(x=>x.sourcePath===path&&x.code==='unknown_format');
  if(unknownFormat||group.some(source=>source.readIssue)||issues.some(x=>x.sourcePath===path&&['inherited_boundary_missing','inherited_boundary_invalid','conflicting_event','invalid_position','invalid_event_time'].includes(x.code)))for(const k of countKeys)if(unknownFormat||counts[k]?.status==='available')counts[k]=unavailable(inheritedBoundaryIssue?'inherited_boundary_unavailable':'source_integrity_invalid');
  if(!windowValid){for(const k of usageKeys)usage[k]=unavailable('window_unavailable');for(const k of countKeys)if(counts[k]?.status==='available')counts[k]=unavailable('window_unavailable');}
  if(!times.length)for(const k of usageKeys)usage[k]=unavailable('no_execution_events');
  const span=Number.isFinite(hi)&&times.length?Math.max(0,Math.min(hi,Math.max(...times))-Math.max(Number.isFinite(lo)?lo:Math.min(...times),Math.min(...times))):NaN;
  const sourceActivityInvalid=issues.some(x=>x.sourcePath===path&&['unknown_format','inherited_boundary_missing','inherited_boundary_invalid','invalid_turn_id','conflicting_event','invalid_position','invalid_event_time','source_read_failed','truncated_tail'].includes(x.code));
  const active=windowValid&&!activeInvalid&&!boundaryInvalid&&!sourceActivityInvalid?available(union(intervals)):unavailable('activity_boundary_invalid');if(active.status!=='available')activityFailed=true;
  if(activeInvalid)bad('invalid_turn_interval','turn boundary has no matching start or conflicts');if(invalidTurnId)bad('invalid_turn_id','turn boundary has no valid association id');
  const position=lastRecord?{kind:dsh?'dsh_seq':'codex_ordinal',[key]:lastRecord[key],eventId:eventId(lastRecord),recordSha256:hash(canonical(lastRecord))}:null;
  const boundary={sourcePath:path,sessionId:id??'unknown',family,observedAt:iso(hi),lastPosition:position,prefixSha256:position?hash(consumed.slice(0,consumed.indexOf(lastRecord)+1).map(r=>canonical(r)+'\n').join('')):null,cumulative:snapshots};
  sessions.push({sessionId:id??'unknown',parentSessionId:dsh?header?.parentSession??null:header?.payload?.parent_thread_id??null,family,version,sourceRefs:refs,spanMs:inheritedBoundaryIssue?unavailable('inherited_boundary_unavailable'):validNumber(span)?available(span):unavailable('window_unavailable'),activeMs:active,usage,counts,observedBoundaries:[boundary],cumulativePoints,missingChildren});
  allIntervals.push(...intervals);
 }
 const globalFrom=explicit?from:Math.min(...effectiveTimes),globalUntil=explicit?until:Math.max(...effectiveTimes),wall=Number.isFinite(globalFrom)&&Number.isFinite(globalUntil)?globalUntil-globalFrom:NaN;
 const missingDescendants=sessions.some(s=>s.missingChildren.length);
 const totals={wallMs:validNumber(wall)?available(wall):unavailable('window_unavailable'),sessionSpanSumMs:metricSum(sessions.map(s=>s.spanMs)),activeUnionMs:sessions.length&&!activityFailed?available(union(allIntervals)):unavailable('activity_boundary_invalid'),waitingMs:unavailable('window_unavailable'),usage:{},counts:{}};
 if(totals.wallMs.status==='available'&&totals.activeUnionMs.status==='available')totals.waitingMs=available(wall-totals.activeUnionMs.value);
 for(const k of usageKeys)totals.usage[k]=metricSum(sessions.map(s=>s.usage[k]??unavailable('unknown_format')));for(const k of countKeys)totals.counts[k]=metricSum(sessions.map(s=>s.counts[k]??unavailable('unknown_format')));
 if(missingDescendants||sources.some(s=>s.readIssue)){const reason=missingDescendants?'missing_child':'source_read_incomplete';for(const k of usageKeys)totals.usage[k]=unavailable(reason);for(const k of countKeys)if(totals.counts[k].status==='available')totals.counts[k]=unavailable(reason);totals.activeUnionMs=unavailable(reason);totals.waitingMs=unavailable(reason);totals.sessionSpanSumMs=unavailable(reason);}
 if(!sources.length)issue('no_sources',undefined,'zero sources is not a successful measurement');
 return {status:issues.some(x=>!x.expected)?'incomplete':'available',window:{from:iso(globalFrom),until:iso(globalUntil),includeFrom:explicit?w.includeFrom:true,startRef:w?.startRef??null,waitingIncluded:true},sessions,totals,sources:options.sourceFacts?structuredClone(options.sourceFacts):sourceDefaults(),issues};
}

// Read only the opened byte bound and revalidate the named source and ancestry.
function safeReadBytes(path) {
 if(!isAbsolute(path)||path.split(/[\\/]/).includes('..'))throw new Error('source path traversal is invalid');
 let cursor=parse(path).root;
 const ancestry=[];
 for(const part of path.slice(cursor.length).split(sep).filter(Boolean).slice(0,-1)) {
  cursor=join(cursor,part);const stat=lstatSync(cursor),real=realpathSync(cursor);
  const alias=process.platform==='darwin'&&((cursor==='/tmp'&&real==='/private/tmp')||(cursor==='/var'&&real==='/private/var'));
  if(stat.isSymbolicLink()&&!alias||!stat.isDirectory()&&!alias)throw new Error('unsafe source ancestor');
  ancestry.push({path:cursor,dev:stat.dev,ino:stat.ino,real});
 }
 const before=lstatSync(path);
 if(!before.isFile()||before.isSymbolicLink())throw new Error('source must be regular non-symlink file');
 const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW);
 try {
  const opened=fstatSync(fd);
  if(opened.dev!==before.dev||opened.ino!==before.ino)throw new Error('source replaced during open');
  const bytes=Buffer.alloc(opened.size);let offset=0;
  while(offset<bytes.length){const read=readSync(fd,bytes,offset,bytes.length-offset,offset);if(!read)throw new Error('source truncated during read');offset+=read;}
  const after=fstatSync(fd),named=lstatSync(path);
  if(after.size!==opened.size||after.mtimeMs!==opened.mtimeMs||after.ctimeMs!==opened.ctimeMs||named.ino!==opened.ino||named.dev!==opened.dev||named.isSymbolicLink())throw new Error('source changed while reading');
  for(const old of ancestry){const current=lstatSync(old.path);if(current.dev!==old.dev||current.ino!==old.ino||realpathSync(old.path)!==old.real)throw new Error('source ancestor replaced');}
  return bytes;
 } finally {closeSync(fd);}
}
function declaredChildIds(record,dsh) {
 if(dsh)return record.type==='subagent/catalog'&&typeof record.data?.childId==='string'?[record.data.childId]:[];
 if(record.type!=='event_msg'||record.payload?.type!=='item_completed')return [];
 const item=record.payload.item;
 const ids=item?.type==='SubAgentActivity'&&item.kind==='started'?[item.agent_thread_id]
  :item?.type==='CollabAgentToolCall'&&item.tool==='spawn_agent'&&Array.isArray(item.receiver_thread_ids)?item.receiver_thread_ids:[];
 return ids.filter(id=>typeof id==='string');
}
function childIds(source, cutoff=Infinity, sources=[]) {
 const dsh=source.records[0]?.type==='session';
 const boundary=dsh?null:codexHistoryBoundary(source.records[0],source.records,sources,cutoff);
 if(boundary?.issueCode)return [];
 const prefix=[];for(const record of source.records){if(recordTime(record)>cutoff)break;prefix.push(record);}
 return [...new Set(prefix.filter(record=>dsh||record.ordinal>boundary.seed).flatMap(record=>declaredChildIds(record,dsh)))];
}
function codexHistoryBoundary(header, records, sources=[], cutoff=Infinity, visiting=new Set()) {
 const payload=header?.type==='session_meta'&&header.payload&&typeof header.payload==='object'&&!Array.isArray(header.payload)?header.payload:{};
 const seedPresent=Object.hasOwn(payload,'subagent_history_start_ordinal');
 const parentHint=Object.hasOwn(payload,'parent_thread_id')&&payload.parent_thread_id!==undefined&&payload.parent_thread_id!==null&&payload.parent_thread_id!=='';
 const subagentHint=payload.source?.subagent!==undefined&&payload.source?.subagent!==null&&payload.source?.subagent!==false;
 // Pagination describes storage; only a complete root prefix can disambiguate it
 // from inherited/omitted history. Never infer a zero cumulative baseline here.
 const inheritedHint=['history_base','forked_from_id'].some(key=>Object.hasOwn(payload,key)&&payload[key]!==undefined&&payload[key]!==null);
 const completeRoot=payload.history_mode==='paginated'&&!parentHint&&!subagentHint&&!seedPresent&&!inheritedHint&&records.every((record,index)=>record.ordinal===index);
 const inherited=(payload.history_mode==='paginated'&&!completeRoot)||parentHint||subagentHint||seedPresent||inheritedHint;
 if(!inherited)return {seed:-Infinity};
 if(validNumber(payload.subagent_history_start_ordinal))return {seed:payload.subagent_history_start_ordinal};
 if(!seedPresent&&!inheritedHint&&codexFreshChildBirth(header,records,sources,cutoff,visiting))return {seed:-Infinity,freshBirth:true};
 return {seed:Infinity,issueCode:seedPresent?'inherited_boundary_invalid':'inherited_boundary_missing'};
}

// A root birth requires the complete first request, not its pagination marker.
function codexFreshRootBirth(header, records) {
 const h=header?.payload,id=h?.id,born=recordTime(header);
 if(!id||h.history_mode!=='paginated'||h.parent_thread_id||h.source?.subagent||Object.hasOwn(h,'subagent_history_start_ordinal')||h.history_base!=null||h.forked_from_id!=null||h.session_id!==undefined&&h.session_id!==id)return false;
 if(records.filter(r=>r.type==='session_meta').length!==1||records.some((r,i)=>r.ordinal!==i||!validNumber(recordTime(r))||recordTime(r)<born||i>0&&recordTime(r)<recordTime(records[i-1])||r.payload?.type==='compaction'))return false;
 const firstIndex=records.findIndex(r=>r.type==='token_usage_record'),first=records[firstIndex],turn=first?.payload?.turn_id;
 if(firstIndex<0||first.payload.thread_id!==id||!validCodexTurnId(turn))return false;
 const prefix=records.slice(1,firstIndex),start=prefix[0],contexts=prefix.filter(r=>r.type==='turn_context'),users=prefix.filter(r=>r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type==='UserMessage');
 const exactDesktopTick=h.cli_version==='0.163.0-alpha.10.2'&&h.source==='vscode'&&h.session_id===id&&recordTime(start)===born+1&&nativeKeys.every(key=>validNumber(first.payload.usage?.[key])&&first.payload.usage[key]===first.payload.thread_token_usage?.[key]);
 if(start?.type!=='event_msg'||start.payload?.type!=='task_started'||start.payload.turn_id!==turn||(recordTime(start)!==born&&!exactDesktopTick)||!contexts.length||contexts.some(r=>r.payload?.turn_id!==turn)||users.length!==1)return false;
 const user=users[0];
 if(!validCodexTurnId(user.payload.item?.id)||user.payload.thread_id!==id||user.payload.turn_id!==turn||contexts[0].ordinal>=user.ordinal||prefix.some(r=>r.type==='event_msg'&&r.payload?.type==='task_started'&&r.payload.turn_id!==turn))return false;
 const activity=r=>r.type==='response_item'&&(['assistant','tool'].includes(r.payload?.role)||['function_call','custom_tool_call','function_call_output','custom_tool_call_output','tool_result'].includes(r.payload?.type))||r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type!=='UserMessage';
 return !prefix.some(r=>activity(r)&&r.ordinal<user.ordinal);
}

// Parse only the observed literal-briefs/Promise.all wrapper; never execute source.
// A quoted call, interpolation, extra statement or different expression is unknown.
function desktopSpawnBriefs(input) {
 if(typeof input!=='string')return null;
 const tokens=[];let i=0;
 while(i<input.length){
  if(/\s/.test(input[i])){i++;continue;}
  const quote=input[i];
  if(quote==='"'||quote==='`'){
   i++;let value='',closed=false;
   while(i<input.length){const c=input[i++];if(c===quote){closed=true;break;}
    if(quote==='`'&&c==='$'&&input[i]==='{')return null;
    if(c==='\\'){const escaped=input[i++],escapes={'n':'\n','r':'\r','t':'\t','b':'\b','f':'\f','v':'\v','\\':'\\','"':'"','`':'`','$':'$'};if(!Object.hasOwn(escapes,escaped))return null;value+=escapes[escaped];}
    else {if(quote==='"'&&(c==='\n'||c==='\r'))return null;value+=c;}
   }
   if(!closed)return null;tokens.push({literal:value});continue;
  }
  const identifier=/^[A-Za-z_$][A-Za-z0-9_$]*/.exec(input.slice(i));
  if(identifier){tokens.push(identifier[0]);i+=identifier[0].length;continue;}
  if(input.slice(i,i+2)==='=>'){tokens.push('=>');i+=2;continue;}
  if('{}[]():,.;='.includes(input[i])){tokens.push(input[i++]);continue;}
  return null;
 }
 let n=0;const take=value=>tokens[n++]===value,sequence=text=>text.split(' ').every(take),literal=()=>{const token=tokens[n++];return token&&typeof token==='object'?token.literal:null;};
 if(!sequence('const briefs = ['))return null;
 const briefs=[];
 do {if(!sequence('{ message :'))return null;const message=literal();if(message===null||!sequence(', reasoning_effort :'))return null;const effort=literal();if(effort!=='high'||!take('}'))return null;briefs.push({message,effort});if(tokens[n]!==',')break;n++;}while(true);
 if(!sequence('] ; const spawned = await Promise . all ( briefs . map ( b => tools . multi_agent_v1__spawn_agent ( { message : b . message , reasoning_effort : b . reasoning_effort , fork_context : false } ) ) ) ; for ( const item of spawned ) text ( item ) ;')||n!==tokens.length)return null;
 return briefs.length?briefs:null;
}

// Shared literal exec association. Birth keeps its stricter success checks below.
function desktopExecEnvelope(own,call) {
 const briefs=desktopSpawnBriefs(call.payload.input);
 if(!briefs||call.payload.status!=='completed'||!validCodexTurnId(call.payload.call_id))return null;
 if(own.filter(r=>r.type==='response_item'&&r.payload?.type==='custom_tool_call'&&r.payload.call_id===call.payload.call_id).length!==1)return null;
 const outputs=own.filter(r=>r.type==='response_item'&&r.payload?.type==='custom_tool_call_output'&&r.payload.call_id===call.payload.call_id);
 if(outputs.length!==1)return null;const output=outputs[0],parts=output.payload.output;
 if(output.ordinal<=call.ordinal||recordTime(output)<recordTime(call)||!Array.isArray(parts)||parts.length!==briefs.length+1||parts.some(p=>p.type!=='input_text'||typeof p.text!=='string')||!/^Script completed\nWall time \d+(?:\.\d+)? seconds\nOutput:\n$/.test(parts[0].text))return null;
 let returned;try{returned=parts.slice(1).map(p=>JSON.parse(p.text));}catch{return null;}
 const turn=output.payload.internal_chat_message_metadata_passthrough?.turn_id;
 const context=own.filter(r=>r.ordinal<call.ordinal&&(r.type==='turn_context'||r.type==='event_msg'&&r.payload?.type==='task_started')).at(-1);
 if(!validCodexTurnId(turn)||context?.payload?.turn_id!==turn)return null;
 return {briefs,output,returned,turn};
}

// A native completion ID proves an attempted invocation, even when no child is born.
function desktopAttemptCounts(own,parent,nativeCalls,lo,hi,includeFrom) {
 const unique=new Map(),normalized=[];let invalid=false,count=0;
 const completion=r=>r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type==='CollabAgentToolCall'&&['spawn_agent','followup_task'].includes(r.payload.item.tool);
 const spawnWrapper=r=>r.type==='response_item'&&r.payload?.type==='custom_tool_call'&&r.payload.name==='exec'&&typeof r.payload.input==='string'&&/\btools\s*\.\s*multi_agent_v1__spawn_agent\s*\(/.test(r.payload.input);
 for(const r of own) {
  const p=r.payload,isCompletion=completion(r),isCustom=r.type==='response_item'&&['custom_tool_call','custom_tool_call_output'].includes(p?.type);
  if(!isCompletion&&!isCustom){normalized.push(r);continue;}
  const id=isCompletion?p.item.id:p.call_id;
  if(!validCodexTurnId(id)){if(isCompletion||spawnWrapper(r))invalid=true;normalized.push(r);continue;}
  const key=(isCompletion?'completion':p.type)+':'+id,body=canonical({payload:p,at:recordTime(r)});
  if(unique.has(key)){if(unique.get(key)!==body)invalid=true;continue;}
  unique.set(key,body);normalized.push(r);
 }
 const accounted=new Set();
 for(const call of normalized.filter(spawnWrapper)) {
  const envelope=desktopExecEnvelope(normalized,call);if(!envelope){invalid=true;continue;}
  const {briefs,output,turn}=envelope;
  const attempts=normalized.filter(r=>completion(r)&&r.ordinal>call.ordinal&&r.ordinal<output.ordinal);
  if(attempts.length!==briefs.length){invalid=true;continue;}
  const remaining=briefs.map(b=>b.message);
  for(const attempt of attempts) {
   const p=attempt.payload,item=p.item,index=remaining.indexOf(item.prompt);
   if(item.tool!=='spawn_agent'||!['completed','failed'].includes(item.status)||!validCodexTurnId(item.id)||p.thread_id!==parent||p.turn_id!==turn||item.sender_thread_id!==parent||index<0||!validNumber(p.started_at_ms)||!validNumber(p.completed_at_ms)||recordTime(call)>p.started_at_ms||p.started_at_ms>p.completed_at_ms||p.completed_at_ms!==recordTime(attempt)||p.completed_at_ms>recordTime(output)){invalid=true;continue;}
   remaining.splice(index,1);accounted.add(item.id);
   const native=nativeCalls.get(item.id);
   if(native){if(native.payload.namespace!=='collaboration'||native.payload.name!==item.tool||recordTime(native)!==p.started_at_ms)invalid=true;continue;}
   if((includeFrom?p.started_at_ms>=lo:p.started_at_ms>lo)&&p.started_at_ms<=hi)count++;
  }
  if(remaining.length)invalid=true;
 }
 if(normalized.some(r=>completion(r)&&!accounted.has(r.payload.item.id)))invalid=true;
 return {count,unavailable:invalid};
}

function desktopFreshChild(own, header, parent, cutoff) {
 const h=header.payload,id=h.id,spawn=h.source.subagent.thread_spawn,born=recordTime(header);
 if(spawn.agent_path!==null||!validCodexTurnId(spawn.agent_nickname)||h.session_id!==parent)return false;
 const proofs=[];
 for(const call of own.filter(r=>r.type==='response_item'&&r.payload?.type==='custom_tool_call'&&r.payload.name==='exec'&&r.payload.status==='completed')){
  const envelope=desktopExecEnvelope(own,call);if(!envelope)continue;
  const {briefs,output,returned,turn}=envelope;
  if(returned.some(r=>!validCodexTurnId(r?.agent_id)||!validCodexTurnId(r.nickname))||new Set(returned.map(r=>r.agent_id)).size!==briefs.length)continue;
  const completions=own.filter(r=>r.ordinal>call.ordinal&&r.ordinal<output.ordinal&&r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type==='CollabAgentToolCall'&&r.payload.item.tool==='spawn_agent');
  if(completions.length!==briefs.length||new Set(completions.map(r=>r.payload.item.id)).size!==briefs.length)continue;
  const remaining=briefs.map(b=>b.message),receivers=new Set();let target=false,valid=true;
  for(const completion of completions){
   const p=completion.payload,item=p.item,ids=item.receiver_thread_ids,agents=item.receiver_agents,index=remaining.indexOf(item.prompt);
   if(item.status!=='completed'||!validCodexTurnId(item.id)||p.thread_id!==parent||p.turn_id!==turn||item.sender_thread_id!==parent||!Array.isArray(ids)||ids.length!==1||receivers.has(ids[0])||!Array.isArray(agents)||agents.length!==1||agents[0]?.thread_id!==ids[0]||index<0||!validNumber(p.started_at_ms)||!validNumber(p.completed_at_ms)||recordTime(call)>p.started_at_ms||p.started_at_ms>p.completed_at_ms||p.completed_at_ms!==recordTime(completion)||p.completed_at_ms>recordTime(output)){valid=false;break;}
   if(own.filter(r=>r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.id===item.id).length!==1){valid=false;break;}
   const reply=returned.find(r=>r.agent_id===ids[0]);if(!reply||reply.nickname!==agents[0].agent_nickname){valid=false;break;}
   remaining.splice(index,1);receivers.add(ids[0]);
   if(ids[0]===id)target=reply.nickname===spawn.agent_nickname&&p.completed_at_ms<=born&&born<=cutoff;
  }
  if(valid&&target&&remaining.length===0)proofs.push(call);
 }
 return proofs.length===1;
}

// A fresh child is proved by immutable parent invocation + completed spawn +
// matching complete child source, never by parent metadata or pagination alone.
function codexFreshChildBirth(header, records, sources, cutoff, visiting) {
 const h=header?.payload,id=h?.id,parent=h?.parent_thread_id,spawn=h?.source?.subagent?.thread_spawn;
 if(!id||!parent||visiting.has(id)||!['0.163.0-alpha.10.2','0.164.0-alpha.11.1'].includes(h.cli_version)||spawn?.parent_thread_id!==parent)return false;
 if(!records.length||records.some((r,i)=>r.ordinal!==i||!validNumber(recordTime(r))||recordTime(r)<recordTime(header))||records.filter(r=>r.type==='session_meta').length!==1||records.some(r=>r.type==='token_usage_record'&&r.payload?.thread_id!==id))return false;
 const children=sources.filter(s=>s.records[0]?.payload?.id===id);
 if(children.some(s=>s.readIssue))return false;
 const parents=sources.filter(s=>s.records[0]?.payload?.id===parent);
 if(!parents.length||parents.some(s=>s.readIssue||canonical(s.records)!==canonical(parents[0].records)))return false;
 const p=parents[0],ph=p.records[0];
 if(ph?.payload?.cli_version!==h.cli_version||p.records.some((r,i)=>r.ordinal!==i||!validNumber(recordTime(r))||recordTime(r)<recordTime(ph)||r.type==='token_usage_record'&&r.payload?.thread_id!==parent)||p.records.filter(r=>r.type==='session_meta').length!==1)return false;
 const next=new Set(visiting);next.add(id);
 const boundary=codexHistoryBoundary(ph,p.records,sources,cutoff,next);
 if(boundary.issueCode)return false;
 const own=p.records.filter(r=>r.ordinal>boundary.seed&&recordTime(r)<=cutoff);
 const starts=own.filter(r=>r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type==='SubAgentActivity'&&r.payload.item.kind==='started'&&r.payload.item.agent_thread_id===id);
 if(starts.length===0)return desktopFreshChild(own,header,parent,cutoff);
 if(starts.length!==1)return false;
 const start=starts[0],item=start.payload.item;
 if(own.filter(r=>r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload.item?.type==='SubAgentActivity'&&r.payload.item.kind==='started'&&r.payload.item.id===item.id).length!==1)return false;
 const calls=own.filter(r=>r.type==='response_item'&&r.payload?.type==='function_call'&&r.payload.call_id===item.id);
 if(calls.length!==1)return false;
 const call=calls[0];let args;try{args=JSON.parse(call.payload.arguments);}catch{return false;}
 if(call.payload.namespace!=='collaboration'||call.payload.name!=='spawn_agent'||args?.fork_turns!=='none'||!validCodexTurnId(item.id)||item.agent_path!==spawn.agent_path)return false;
 const born=recordTime(header),issued=recordTime(call),started=recordTime(start);
 return validNumber(born)&&validNumber(issued)&&validNumber(started)&&call.ordinal<start.ordinal&&issued<=started&&started<=born&&born<=cutoff;
}
function encodeSegment(value) {
 if(value==='.'||value==='..')return value.replaceAll('.','~002E');
 let result='';for(let i=0;i<value.length;i++){const c=value[i];result+=/[A-Za-z0-9._-]/.test(c)?c:'~'+value.charCodeAt(i).toString(16).toUpperCase().padStart(4,'0');}return result;
}
function dshProjectKey(cwd) {
 if(typeof cwd!=='string'||!isAbsolute(cwd))throw new Error('parent header.cwd must be an absolute project identity');
 const separated=cwd.replace(/[\\/:]+/g,'-');
 let encoded='';
 for(let index=0;index<separated.length;index++) {
  const char=separated[index];
  encoded+=/[A-Za-z0-9._-]/.test(char)?char:'~'+separated.charCodeAt(index).toString(16).toUpperCase().padStart(4,'0');
 }
 const body=encoded.replace(/^-+/,'')||'root';
 return '--'+body.slice(0,251)+'--';
}
async function explicitDescendants(initial, cutoff, load) {
 if(typeof load!=='function')throw new TypeError('explicit asynchronous source loader required');
 const sources=[...initial],visited=new Set();
 for(let i=0;i<sources.length;i++) {
  const parent=sources[i],header=parent.records[0],dsh=header?.type==='session',parentId=dsh?header.id:header?.payload?.id;
  if(!parentId||visited.has(parentId))continue;visited.add(parentId);
  for(const child of childIds(parent,cutoff,sources)) {
   if(visited.has(child)||sources.some(s=>(dsh?s.records[0]?.id:s.records[0]?.payload?.id)===child))continue;
   let candidates=[];
   try {
    if(dsh) {
     const home=process.env.DSH_HOME||join(homedir(),'.dsh');
     if(!isAbsolute(home))throw new Error('DSH_HOME must be an absolute root');
     const directory=join(home,'sessions',dshProjectKey(header.cwd),encodeSegment(child));
     const names=readdirSync(directory).filter(n=>/^session(?:\.v\d+)?\.jsonl(?:\.zst(?:d)?)?$/.test(n));
     const generation=n=>Number(n.match(/\.v(\d+)\.jsonl/)?.[1]??0);
     const highest=Math.max(...names.map(generation));candidates=names.filter(n=>generation(n)===highest).map(n=>join(directory,n));
    } else {
     if(!/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(child))continue;
     const parts=parent.sourcePath.split(sep),marker=parts.findLastIndex(p=>p==='sessions'||p==='archived_sessions');if(marker<0)continue;
     const root=parts.slice(0,marker).join(sep)||sep,millis=Number.parseInt(child.replaceAll('-','').slice(0,12),16);
     for(const delta of [-1,0,1]){const date=new Date(millis+delta*86400000).toISOString().slice(0,10).replaceAll('-',sep);for(const kind of ['sessions','archived_sessions']){const directory=join(root,kind,date);let names;try{names=readdirSync(directory);}catch(error){if(error.code==='ENOENT')continue;throw error;}candidates.push(...names.filter(n=>n.includes(child)&&/\.jsonl(?:\.zst(?:d)?)?$/.test(n)).map(n=>join(directory,n)));}}
    }
   } catch(error) {if(error.code!=='ENOENT')parent.readIssue={code:'child_source_failed',sourcePath:parent.sourcePath,message:error.message,expected:false};}
   const loaded=await Promise.all(candidates.map(load)),valid=loaded.filter(s=>{const h=s.records[0];return dsh?h?.id===child&&h.parentSession===parentId:h?.payload?.id===child&&h.payload.parent_thread_id===parentId;});
   if(valid.length){const selected=valid.find(source=>!source.readIssue)??valid[0],broken=loaded.filter(source=>source.readIssue);const first=canonical(selected.records);if(broken.length)selected.readIssue={code:'source_read_failed',sourcePath:broken[0].sourcePath,message:'child session copies include incomplete source: '+broken.map(source=>source.sourcePath+': '+source.readIssue.message).join('; '),expected:false};else if(valid.some(source=>canonical(source.records)!==first))selected.readIssue={code:'conflicting_child_source',sourcePath:selected.sourcePath,message:'same child identity has conflicting source copies',expected:false};sources.push(selected);}
  }
 }
 return sources;
}
function parseArgs(argv){const args={session:[]};const single=new Set(['from','until','project','task','stage','start-ref','phase-card']);for(const arg of argv){if(arg==='--record'){if(args.record)throw new Error('duplicate record');args.record=true;continue;}if(arg==='--migrate'){if(args.migrate)throw new Error('duplicate migrate');args.migrate=true;continue;}if(arg==='--read'){if(args.read)throw new Error('duplicate read');args.read=true;continue;}const match=arg.match(/^--([^=]+)=(.*)$/s);if(!match||(!single.has(match[1])&&match[1]!=='session'))throw new Error('unknown argument '+arg);const [,key,value]=match;if(!value)throw new Error('empty argument '+key);if(key==='session'){if(!isAbsolute(value))throw new Error('session must be absolute file');args.session.push(value);}else{if(Object.hasOwn(args,key))throw new Error('duplicate '+key);args[key]=value;}}
 if(Boolean(args.project)!==Boolean(args.task))throw new Error('project/task must be paired');if(args.stage&&!WORKFLOW_STAGES.includes(args.stage))throw new Error('invalid stage');for(const key of ['from','until'])if(args[key])date(args[key]);if(args.from&&args.until&&date(args.from)>date(args.until))throw new Error('reversed window');if(args['start-ref'])parseSelector(args['start-ref']);
 if([args.record,args.migrate,args.read].filter(Boolean).length>1)throw new Error('record, migrate and read are mutually exclusive');
 if(args.record&&(!args.project||!args.stage||args.from||args.until))throw new Error('record requires identity/stage and disallows explicit window');
 if((args.migrate||args.read)&&!args.project)throw new Error('migrate and read require --project/--task');
 if(args.migrate&&(args.from||args.until||args['start-ref']||args.session.length))throw new Error('migrate takes no window, start-ref or session');
 if(args.read&&(args.from||args.until||args['start-ref']||args.session.length))throw new Error('read takes no window, start-ref or session');
 if(args['phase-card']&&!args.read)throw new Error('--phase-card is only read with --read');
 if(args['phase-card']&&!isAbsolute(args['phase-card']))throw new Error('--phase-card must be an absolute path');
 return args;
}
function taskSourceFacts(args, result) {
 const facts=sourceDefaults();
 if(!args.task)return facts;
 const taskPath=resolveCanonicalTaskPath({project:args.project,task:args.task}).taskPath;
 const task=openTask(taskPath,{projectName:args.project,taskId:args.task});
 const fail=(code,message)=>result.issues.push({code,message,expected:false});
 try {
  const root=authenticatedWorkspace(task);
  // Portable build-prd owns human-readable decision/PRD/attachment refs, not
  // formal post Phase materials. No authoritative machine refs are supplied.
  if(args.stage==='build-prd')throw Object.assign(new Error('build-prd decision/PRD/attachment references are not supplied to this measurement'),{code:'build_prd_material_refs_not_supplied'});
  const materialRoot=join(root,'specs',args.task),map={},sampled=new Map();
  {const path=join(materialRoot,'phases/index.md'),bytes=safeReadBytes(path);sampled.set(path,bytes);map['phases/index.md']=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  const names=materialFilesForCohort(task.manifest.activation_cohort,map,{stage:args.stage});
  const details=names.map(name=>{const path=join(materialRoot,name),stat=lstatSync(path);if(!stat.isFile()||stat.isSymbolicLink())throw new Error('invalid material file '+name);const bytes=sampled.get(path)??safeReadBytes(path);return {path,byteCount:bytes.length,sha256:hash(bytes)};});
  facts.materialBytes={metric:available(details.reduce((n,x)=>n+x.byteCount,0)),refs:details.map(x=>x.path),scope:'authenticated checkout material sample: '+JSON.stringify(details),unit:'byte'};
 } catch(error){const reason=error.code==='build_prd_material_refs_not_supplied'?error.code:'material_source_unavailable';facts.materialBytes={metric:unavailable(reason),refs:[],scope:'current task materials',unit:'byte'};fail(reason,error.message);}
 facts.reviewProviderUsage={metric:missing('stage_not_supplied'),refs:[],scope:'current stage review',unit:'provider original'};
 if(!args.stage)return facts;
 try {
  const rows=readTaskFacts(taskPath).filter(r=>r.record_kind==='stage'&&r.stage===args.stage);
  if(!rows.length){facts.reviewProviderUsage.metric=missing('no_stage_fact');return facts;}
  // P24: build-code can carry one row per Phase. A row with a recorded review ref
  // is the review source; several *different* refs stay a named ambiguity.
  const reviewRefOf=row=>{const wrapped=row.review_result_ref;const value=wrapped&&typeof wrapped==='object'&&!Array.isArray(wrapped)?wrapped.value:wrapped;return typeof value==='string'&&value.trim()?value:null;};
  const distinctRefs=[...new Set(rows.map(reviewRefOf).filter(Boolean))];
  if(distinctRefs.length>1)throw new Error('review_source_ambiguity: multiple stage rows carry different review refs');
  const row=rows.length===1?rows[0]:(rows.find(value=>reviewRefOf(value))??rows.at(-1));
  const wrapped=row.review_result_ref;
  if(wrapped===null||wrapped===undefined){facts.reviewProviderUsage.metric=missing('review_not_reported');return facts;}
  const wrapper=typeof wrapped==='object'&&!Array.isArray(wrapped),ref=wrapper?wrapped.value:wrapped;
  if(wrapper&&ref===null&&typeof wrapped.reason==='string'&&wrapped.reason.trim()){facts.reviewProviderUsage.metric=missing('review_not_reported');return facts;}
  if(typeof ref!=='string'||!ref.trim()||ref!==ref.trim())throw new Error('review_source_ambiguity: no unique review ref');
  const report=JSON.parse(task.readRecord(ref));facts.reviewProviderUsage.refs=[ref];
  const completed=date(report.completed_at),from=result.window.from?date(result.window.from):NaN,until=result.window.until?date(result.window.until):NaN;
  if(!Number.isFinite(from)||!Number.isFinite(until))throw new Error('review window unavailable');
  if(completed<from||completed>until){facts.reviewProviderUsage.metric=missing('no_new_report_in_window');return facts;}
  const providers=report.review_facts?.providers;if(!Array.isArray(providers))throw new Error('review providers unavailable');
  const values=[];for(const p of providers){if(p.usage_status!=='reported'){values.push({provider:p.provider,usage_status:p.usage_status??'not_reported',ref});continue;}if(!p.usage||typeof p.usage!=='object'||Array.isArray(p.usage))throw new Error('reported usage invalid');const usage={};for(const key of ['input','output','cacheRead','cacheWrite','reasoning','totalTokens','prompt_tokens','completion_tokens','input_tokens','output_tokens','cached_input_tokens','cache_read_input_tokens','cache_creation_input_tokens','reasoning_output_tokens'])if(Object.hasOwn(p.usage,key)){if(!validNumber(p.usage[key]))throw new Error('reported quantity invalid');usage[key]=p.usage[key];}const omitted=Object.keys(p.usage).filter(k=>!Object.hasOwn(usage,k));if(omitted.length)result.issues.push({code:'review_usage_fields_omitted',message:'unverified quantity or amount categories omitted; ref='+ref,expected:true});values.push({provider:p.provider,usage,usage_status:Object.keys(usage).length?'reported':'not_reported',ref});}
  facts.reviewProviderUsage.metric=values.some(x=>x.usage_status==='reported')?available(values):missing('quantities_not_reported');
 } catch(error){const reason=error.message.includes('review_source_ambiguity')?'review_source_ambiguity':'review_source_unavailable';facts.reviewProviderUsage.metric=unavailable(reason);fail(reason,error.message);}
 return facts;
}
function human(result){const render=m=>m.status==='available'?JSON.stringify(m.value):m.status+':'+m.reason;const lines=['N1 原始读数；不产 N10 检查器 / N11 总分。', '时间：这段多久、轮次内/等待各多久？等待计入任务墙钟。'];for(const k of ['wallMs','sessionSpanSumMs','activeUnionMs','waitingMs'])lines.push(k+' (ms): '+render(result.totals[k]));lines.push('token：上报哪些输入/输出/缓存量？');for(const [k,m]of Object.entries(result.totals.usage))lines.push(k+' (token): '+render(m));lines.push('步骤/轮次：源发生多少步骤或响应项、多少轮？');for(const k of ['dshSteps','codexResponseItems','turns'])lines.push(k+' (次): '+render(result.totals.counts[k]));lines.push('调用：发起多少子代理与命令工具调用？');for(const k of ['toolCalls','subagentCalls','commandCalls'])lines.push(k+' (次): '+render(result.totals.counts[k]));const families=new Set(result.sessions.map(s=>s.family)),stepKey=families.size===1?(families.has('codex')?'codexResponseItems':'dshSteps'):null;lines.push('结果层五数：wallclock(ms)='+render(result.totals.wallMs)+'; inputTokens='+render(result.totals.usage.inputTokens)+'; outputTokens='+render(result.totals.usage.outputTokens)+'; steps('+(stepKey??'mixed families')+')='+(stepKey?render(result.totals.counts[stepKey]):'unavailable:mixed_step_families')+'; subagentCalls='+render(result.totals.counts.subagentCalls));lines.push('三来源（各自口径，不能互替）：');for(const [k,fact]of Object.entries(result.sources))lines.push(k+' ['+fact.unit+']: '+render(fact.metric)+'; scope='+fact.scope+'; refs='+JSON.stringify(fact.refs));lines.push('会话明细：'+JSON.stringify(result.sessions),'缺报与错误：'+JSON.stringify({issues:result.issues,missing:Object.entries(result.totals.usage).concat(Object.entries(result.totals.counts)).filter(([,v])=>v.status!=='available')}));return lines.join('\n')+'\n';}

function authenticatedWorkspace(task) {
 const directory=path=>{const stat=lstatSync(path);if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('unsafe checkout metadata directory');return realpathSync(path);};
 const text=path=>safeReadBytes(path).toString('utf8').trim();
 const common=root=>{
  const marker=join(root,'.git'),stat=lstatSync(marker);let gitdir;
  if(stat.isDirectory()&&!stat.isSymbolicLink())gitdir=directory(marker);
  else if(stat.isFile()&&!stat.isSymbolicLink()){const match=text(marker).match(/^gitdir: ([^\r\n]+)$/);if(!match)throw new Error('invalid checkout gitdir metadata');gitdir=directory(resolve(root,match[1]));}
  else throw new Error('unsafe checkout gitdir metadata');
  const head=text(join(gitdir,'HEAD'));if(!/^(?:ref: refs\/[^\s]+|[0-9a-fA-F]{40}|[0-9a-fA-F]{64})$/.test(head))throw new Error('invalid checkout HEAD metadata');
  const commonPath=join(gitdir,'commondir');let result=gitdir;
  try{const value=text(commonPath);if(!value||/[\r\n]/.test(value))throw new Error('invalid checkout commondir metadata');result=directory(resolve(gitdir,value));}catch(error){if(error.code!=='ENOENT')throw error;}
  directory(join(result,'objects'));directory(join(result,'refs'));return result;
 };
 let root=realpathSync(process.cwd());
 while(true){try{lstatSync(join(root,'.git'));break;}catch(error){if(error.code!=='ENOENT')throw error;const parent=dirname(root);if(parent===root)throw new Error('authenticated checkout is unavailable');root=parent;}}
 if(task.manifest.workspace_root&&realpathSync(task.manifest.workspace_root)!==root)throw new Error('task workspace identity mismatch');
 if(common(root)!==common(realpathSync(task.manifest.target_repo_root)))throw new Error('task checkout belongs to another repository');
 return root;
}
function taskFor(args) {
 const taskPath=resolveCanonicalTaskPath({project:args.project,task:args.task}).taskPath;
 return openTask(taskPath,{projectName:args.project,taskId:args.task});
}
function parseSelector(value) {
 const match=typeof value==='string'&&value.match(/^(.*)#(seq|item_id|goal_created_at)=(.*)$/s);
 if(!match||!isAbsolute(match[1]))throw new TypeError('invalid start selector');
 if(match[2]==='goal_created_at') {
  const goal=match[3].match(/^(\d+)&authorization=([^&]+)&sha256=([a-f0-9]{64})$/);
  if(!goal||!validNumber(Number(goal[1])))throw new TypeError('invalid native Goal selector');
  let authorizationRef;try{authorizationRef=decodeURIComponent(goal[2]);}catch{throw new TypeError('invalid native Goal authorization ref');}
  if(!/^quality\/evidence\/human-confirmations\/[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(authorizationRef)||authorizationRef.includes('..'))throw new TypeError('invalid native Goal authorization ref');
  return {sourcePath:match[1],kind:'goal_created_at',value:Number(goal[1]),authorizationRef,authorizationSha256:goal[3]};
 }
 if(match[2]==='seq') {
  if(!/^\d+$/.test(match[3])||!validNumber(Number(match[3])))throw new TypeError('invalid seq selector');
  return {sourcePath:match[1],kind:'seq',value:Number(match[3])};
 }
 let id;try{id=decodeURIComponent(match[3]);}catch{throw new TypeError('invalid encoded item_id');}
 if(!id||/[\x00-\x1f\x7f/\\]/.test(id))throw new TypeError('invalid item_id selector');
 return {sourcePath:match[1],kind:'item_id',value:id};
}
// Native Goal creation is selected explicitly and bound to this task's existing
// authorization. Goal updates, synthetic user wrappers and subagent callers are
// not substitutes for the original creation event.
function nativeGoalStart(selector,source,{task,stage,workspaceRoot}={}) {
 const invalid=message=>({from:null,issue:{code:'task_start_unavailable',sourcePath:selector.sourcePath,message:'native Goal start: '+message,expected:false}});
 const records=source?.records??[],header=records[0],thread=process.env.CODEX_THREAD_ID||process.env.CODEX_SESSION_ID;
 if(!task||stage!=='build-code'||!workspaceRoot||process.env.DSH_SESSION_ID||!thread||header?.type!=='session_meta'||header.payload?.id!==thread||header.payload?.parent_thread_id||header.payload?.source?.subagent)return invalid('current main thread identity is not bound');
 const ownedRoots=new Set([realpathSync(task.manifest.target_repo_root),realpathSync(workspaceRoot)]);
 const ownedCwd=value=>{if(typeof value!=='string'||!isAbsolute(value))return false;try{return ownedRoots.has(realpathSync(value));}catch(error){if(error.code==='ENOENT')return false;throw error;}};
 if(!ownedCwd(header.payload.cwd))return invalid('source repository identity differs from task');
 const candidates=records.filter(r=>r.type==='event_msg'&&r.payload?.type==='thread_goal_updated'&&r.payload.goal?.createdAt===selector.value&&r.payload.goal.updatedAt===selector.value&&r.payload.goal.status==='active'&&r.payload.goal.tokensUsed===0&&r.payload.goal.timeUsedSeconds===0);
 if(candidates.length!==1)return invalid('selector must match exactly one initial creation event');
 const event=candidates[0],p=event.payload,goal=p.goal,index=records.indexOf(event),started=records[index+1],context=records[index+2],turn=started?.payload,attribution=turn?.turn_attribution;
 if(p.threadId!==thread||goal.threadId!==thread||!validNumber(recordTime(event))||Math.floor(recordTime(event)/1000)!==selector.value)return invalid('goal thread or creation timestamp differs');
 if(started?.type!=='event_msg'||turn?.type!=='task_started'||turn.started_at!==selector.value||!validCodexTurnId(turn.turn_id)||turn.root_turn_id!==turn.turn_id||attribution?.turn_id!==turn.turn_id||attribution.root_turn_id!==turn.turn_id||attribution.turn_trigger!=='goal'||attribution.parent_turn_id!==null||attribution.initiating_agent_path!==null||context?.type!=='turn_context'||context.payload?.turn_id!==turn.turn_id||context.payload?.root_turn_id!==turn.turn_id||!ownedCwd(context.payload?.cwd)||!validNumber(recordTime(started))||recordTime(started)<recordTime(event)||!validNumber(recordTime(context))||recordTime(context)<recordTime(started))return invalid('adjacent goal-triggered main turn is not bound');
 const authorizationBytes=task.readRecordBytes(selector.authorizationRef);
 if(hash(authorizationBytes)!==selector.authorizationSha256)return invalid('authorization hash differs');
 const authorization=JSON.parse(authorizationBytes.toString('utf8')),materials=authorization.material_refs,materialRoot=join(workspaceRoot,'specs',task.identity.taskId),specPath=join(materialRoot,'spec.md');
 const objective=value=>typeof value==='string'?value.replaceAll('\\n','\n').trim():'';
 if(authorization.stage!==stage||authorization.decision!=='authorized'||authorization.task_id!==undefined&&authorization.task_id!==task.identity.taskId||authorization.project_name!==undefined&&authorization.project_name!==task.identity.projectName||!Array.isArray(materials)||!materials.includes(specPath)||!materials.every(path=>typeof path==='string'&&isAbsolute(path)&&resolve(path)===path&&path.startsWith(materialRoot+sep))||!objective(goal.objective)||objective(goal.objective)!==objective(authorization.reply))return invalid('task, stage or authorized objective differs');
 return {from:iso(recordTime(event))};
}
function startFrom(ref,sources,context) {
 if(!ref)return {from:null,issue:{code:'task_start_unavailable',message:'first record has no authoritative start-ref',expected:false}};
 const selector=parseSelector(ref),source=sources.find(s=>s.sourcePath===selector.sourcePath);
 if(selector.kind==='goal_created_at')return nativeGoalStart(selector,source,context);
 const matches=(source?.records??[]).filter(r=>selector.kind==='seq'
  ?r.type==='user/message'&&r.seq===selector.value
  :r.type==='event_msg'&&r.payload?.type==='item_completed'&&r.payload?.item?.type==='UserMessage'&&r.payload.item.id===selector.value);
 if(matches.length!==1||!validNumber(recordTime(matches[0])))return {from:null,issue:{code:'task_start_unavailable',sourcePath:selector.sourcePath,message:'start-ref must match exactly one real user event',expected:false}};
 return {from:iso(recordTime(matches[0]))};
}
function decodeSource(sourcePath,bytes) {
 const records=[];
 try {
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(text&&!text.endsWith('\n'))throw new Error('truncated_tail: incomplete final line');
  for(const [index,line]of text.split('\n').entries()) {
   if(!line.trim())continue;
   let value;try{value=JSON.parse(line);}catch{throw new Error('invalid_json line '+(index+1));}
   if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('invalid source object line '+(index+1));
   records.push(value);
  }
  const h=records[0],match=sourcePath.match(/\.v(\d+)\.jsonl(?:\.zst(?:d)?)?$/);
  if(h?.type==='session'&&match&&Number(match[1])!==h.version)throw new Error('filename/header version mismatch');
  return {sourcePath,records};
 }catch(error){return {sourcePath,records,readIssue:{code:'source_read_failed',sourcePath,message:error.message,expected:false}};}
}
async function readSourceAsync(sourcePath,signal) {
 try {
  signal?.throwIfAborted();let bytes=safeReadBytes(sourcePath);
  if(/\.zst(?:d)?$/.test(sourcePath)) {
   bytes=await new Promise((resolve,reject)=>{
    const child=spawn('zstd',['-dc'],{stdio:['pipe','pipe','pipe'],signal});
    const chunks=[],errors=[];let size=0,settled=false;
    const fail=error=>{if(!settled){settled=true;reject(error);}};
    child.on('error',fail);child.stdin.on('error',error=>{if(error.code!=='EPIPE')fail(error);});
    child.stdout.on('data',chunk=>{size+=chunk.length;if(size>Math.max(bytes.length*100,64*1024*1024)){child.kill('SIGTERM');fail(new Error('decoded source exceeds bounded buffer'));}else chunks.push(chunk);});
    child.stderr.on('data',chunk=>errors.push(chunk));
    child.on('close',(code,killed)=>{if(settled)return;settled=true;if(code!==0)reject(new Error('invalid compressed source: '+Buffer.concat(errors).toString('utf8')+' '+(killed??'')));else resolve(Buffer.concat(chunks));});
    child.stdin.end(bytes);
   });
  }
  signal?.throwIfAborted();return decodeSource(sourcePath,bytes);
 }catch(error){if(signal?.aborted)throw error;return {sourcePath,records:[],readIssue:{code:'source_read_failed',sourcePath,message:error.message,expected:false}};}
}
function generationPaths(directory) {
 const names=readdirSync(directory).filter(n=>/^session(?:\.v\d+)?\.jsonl(?:\.zst(?:d)?)?$/.test(n));
 const generation=n=>Number(n.match(/\.v(\d+)\.jsonl/)?.[1]??0),highest=Math.max(...names.map(generation));
 return names.filter(n=>generation(n)===highest).map(n=>join(directory,n));
}
function codexPaths(id,root) {
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))throw new Error('current thread UUIDv7 date is unavailable');
 const millis=Number.parseInt(id.replaceAll('-','').slice(0,12),16),paths=[];
 for(const delta of [-1,0,1])for(const kind of ['sessions','archived_sessions']) {
  const date=new Date(millis+delta*86400000).toISOString().slice(0,10).replaceAll('-',sep),directory=join(root,kind,date);
  let names;try{names=readdirSync(directory);}catch(error){if(error.code==='ENOENT')continue;throw error;}
  const suffix=new RegExp(id+'\\.jsonl(?:\\.zst(?:d)?)?$','i');
  paths.push(...names.filter(n=>suffix.test(n)).map(n=>join(directory,n)));
 }
 return paths;
}
async function discoverCurrent(task,signal) {
 const dsh=process.env.DSH_SESSION_ID,thread=process.env.CODEX_THREAD_ID,fallback=process.env.CODEX_SESSION_ID;
 if(dsh&&thread)throw new Error('ambiguous current host identities');
 const load=path=>readSourceAsync(path,signal);let candidates=[],expected;
 if(dsh) {
  const home=process.env.DSH_HOME||join(homedir(),'.dsh');if(!isAbsolute(home))throw new Error('DSH_HOME must be absolute');
  const projects=[...new Set([process.cwd(),task?.manifest.workspace_root,task?.manifest.target_repo_root].filter(Boolean))];
  for(const cwd of projects) {
   const directory=join(home,'sessions',dshProjectKey(cwd),encodeSegment(dsh));
   let paths;try{paths=generationPaths(directory);}catch(error){if(error.code==='ENOENT')continue;throw error;}
   for(const path of paths){const source=await load(path),h=source.records[0];if(h?h.id!==dsh||h.cwd!==cwd:!source.readIssue)throw new Error('current DSH header identity mismatch');candidates.push(source);}
  }
  expected=dsh;
 }else {
  const id=thread||fallback;if(!id)throw new Error('current session environment is unavailable');
  const home=process.env.CODEX_HOME||join(homedir(),'.codex');if(!isAbsolute(home))throw new Error('CODEX_HOME must be absolute');
  for(const path of codexPaths(id,home)) {
   const source=await load(path),h=source.records[0];
   if(h?h.type!=='session_meta'||h.payload?.id!==id:!source.readIssue)throw new Error('current Codex header/thread identity mismatch');
   if(!thread&&h?.type==='session_meta'&&(h.payload.parent_thread_id||h.payload.source?.subagent))throw new Error('root session fallback is not a current main thread');
   candidates.push(source);
  }
  expected=id;
 }
 if(!candidates.length)throw new Error('current session source unavailable for '+expected);
 const broken=candidates.filter(source=>source.readIssue);
 if(broken.length) {
  const selected=candidates.find(source=>!source.readIssue)??candidates[0];
  return {...selected,readIssue:{code:'source_read_failed',sourcePath:broken[0].sourcePath,
   message:'current session copies include incomplete source: '+broken.map(source=>source.sourcePath+': '+source.readIssue.message).join('; '),expected:false}};
 }
 const first=canonical(candidates[0].records);
 if(candidates.some(s=>canonical(s.records)!==first))throw new Error('current session copies conflict');
 return candidates[0];
}
// Read-only CLI ancestry is proof context, never another measured session.
async function loadBirthProofSources(sources,load) {
 const proofSources=[],issues=[],known=new Set(sources.map(s=>s.records[0]?.payload?.id).filter(Boolean));
 const queue=sources.filter(s=>s.records[0]?.type==='session_meta').map(s=>s.records[0].payload?.parent_thread_id).filter(Boolean);
 const home=process.env.CODEX_HOME||join(homedir(),'.codex');
 for(let index=0;index<queue.length;index++) {
  const id=queue[index];if(known.has(id))continue;known.add(id);
  let paths;try{if(!isAbsolute(home))throw new Error('CODEX_HOME must be absolute');paths=codexPaths(id,home);}catch(error){issues.push({code:'birth_proof_unavailable',message:id+': '+error.message,expected:false});continue;}
  if(!paths.length){issues.push({code:'birth_proof_unavailable',message:'parent source missing: '+id,expected:false});continue;}
  let copies=await Promise.all(paths.map(load));
  copies=copies.map(source=>source.records[0]?.type==='session_meta'&&source.records[0]?.payload?.id===id||source.readIssue?source:{...source,readIssue:{code:'source_read_failed',sourcePath:source.sourcePath,message:'proof parent header identity mismatch',expected:false}});
  const broken=copies.find(source=>source.readIssue);
  if(broken){issues.push({...broken.readIssue});copies=copies.map(source=>source.readIssue?source:{...source,readIssue:{...broken.readIssue,message:'parent copies include failed source: '+broken.sourcePath}});}
  proofSources.push(...copies);
  for(const source of copies){const parent=source.records[0]?.payload?.parent_thread_id;if(parent)queue.push(parent);}
 }
 return {proofSources,issues};
}
const LEDGER_HEADER='| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |';
const ledgerEscape=value=>String(value).replaceAll('&','&amp;').replaceAll('\\','&#92;').replaceAll('|','&#124;').replaceAll('\r','&#13;').replaceAll('\n','&#10;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ledgerUnescape=value=>value.replace(/&(amp|#92|#124|#13|#10|lt|gt);/g,(_,e)=>({amp:'&','#92':'\\','#124':'|','#13':'\r','#10':'\n',lt:'<',gt:'>'}[e]));
const renderMetric=m=>m.status==='available'?JSON.stringify(m.value):m.status+':'+m.reason;
function parseLedger(raw) {
 if(raw==='')return [];
 if(!raw.endsWith('\n'))throw new Error('ledger_format_invalid: truncated final row');
 const lines=raw.slice(0,-1).split('\n');
 if(lines[0]!==LEDGER_HEADER||!/^\|(?:\s*-{3,}\s*\|){27}$/.test(lines[1]??''))throw new Error('ledger_format_invalid: header');
 return lines.slice(2).map(line=>{
  if(!line.startsWith('|')||!line.endsWith('|'))throw new Error('ledger_format_invalid: row boundary');
  const cells=line.split('|').slice(1,-1).map(c=>ledgerUnescape(c.trim()));
  if(cells.length!==27)throw new Error('ledger_format_invalid: column count');
  try{date(cells[0]);date(cells[3]);for(const index of [24,25,26])if(!Array.isArray(JSON.parse(cells[index])))throw new Error('not an array');}
  catch(error){throw new Error('ledger_format_invalid: '+error.message);}
  return cells;
 });
}
const LEGACY_SUMMARY_TITLE='# 主会话成本（近似）';
const LEDGER_SEPARATOR='| '+Array(27).fill('---').join(' | ')+' |';
/**
 * P9/T031 — one place decides what an existing main-agent-cost.md is. Only the
 * exact legacy summary shape is migrated; every other non-table file stays a
 * malformed ledger so migration can never wash a bad ledger into a good one.
 */
export function classifyLedgerText(raw) {
 if(typeof raw!=='string')throw new TypeError('ledger text must be a string');
 if(raw==='')return 'empty';
 const lines=raw.endsWith('\n')?raw.slice(0,-1).split('\n'):raw.split('\n');
 if(lines[0].startsWith('|'))return 'ledger';
 if(raw.startsWith('\uFEFF'))return 'malformed';
 if(lines[0].trimEnd()!==LEGACY_SUMMARY_TITLE)return 'malformed';
 if(lines.some(line=>line.startsWith('|')))return 'malformed';
 return 'legacy-summary';
}
function ledgerHeaderBytes() { return LEDGER_HEADER+'\n'+LEDGER_SEPARATOR+'\n'; }
function sha256(bytes) { return hash(bytes); }
async function migrateLegacyLedger(args) {
 const task=taskFor(args);if(task.manifest.activation_cohort!=='post')throw new Error('pre/history task is read-only');
 let notesRef=null,status=null;
 try {
  await task.withRecordLock('main-agent-cost',async()=>{
   let old='';try{old=task.readRecord('main-agent-cost.md');}catch(error){if(error.code!=='ENOENT')throw error;}
   const kind=classifyLedgerText(old);
   if(kind==='empty')throw Object.assign(new TypeError('没有可迁移的旧摘要：main-agent-cost.md 不存在或为空'),{argumentError:true});
   if(kind==='malformed')throw new Error('ledger_format_invalid: header');
   if(kind==='ledger'){
    parseLedger(old);
    let existing;try{existing=task.readRecord('main-agent-cost-notes.md');}catch(error){if(error.code!=='ENOENT')throw error;}
    if(existing===undefined)throw new Error('LEDGER_ALREADY_LEDGER: 当前账本已是表头格式，没有旧摘要可迁移');
    status='already-migrated';notesRef='main-agent-cost-notes.md';return;
   }
   const prior=old;
   let notes;try{notes=task.readRecord('main-agent-cost-notes.md');}catch(error){if(error.code!=='ENOENT')throw error;}
   if(notes!==undefined&&notes!==prior){
    throw new Error('LEDGER_MIGRATION_CONFLICT: main-agent-cost-notes.md 已存在且与当前旧摘要字节不同；两份原件都保留，不覆盖任一份');
   }
   if(notes===undefined)await task.createRecord('main-agent-cost-notes.md',prior);
   const copied=task.readRecord('main-agent-cost-notes.md');
   if(copied!==prior||sha256(copied)!==sha256(prior))throw new Error('LEDGER_MIGRATION_NOT_COPIED: notes 与旧摘要不是同一字节，停止发布表头');
   await task.writeRecordAtomic('main-agent-cost.md',ledgerHeaderBytes());
   const published=task.readRecord('main-agent-cost.md');
   if(published!==ledgerHeaderBytes())throw new Error('COST_LEDGER_WRITE_FAILED: 表头读回不一致，停止');
   parseLedger(published);
   status='migrated';notesRef='main-agent-cost-notes.md';
  });
 } catch(error) {
  if(error.argumentError)throw error;
  process.stderr.write((status==='migrated'?'已发布后失败: ':'迁移未完成: ')+error.message+'\n');
  return 1;
 }
 process.stdout.write(JSON.stringify({status,notes_ref:notesRef,ledger_ref:'main-agent-cost.md',legacy_preserved:true,migrated_rows:0},null,2)+'\n');
 return 0;
}
function ledgerCell(value) {
 const textValue=String(value).trim();
 if(textValue==='')return {status:'not_reported',value:null,reason:'blank_cell'};
 const missing=/^(not_reported|unavailable):(.*)$/.exec(textValue);
 if(missing)return {status:missing[1]==='unavailable'?'unavailable':'not_reported',value:null,reason:missing[2]||'no_reason'};
 if(/^-?\d+$/.test(textValue))return {status:'available',value:Number(textValue),reason:null};
 return {status:'available',value:textValue,reason:null};
}
function phaseBudget(cardPath) {
 if(!cardPath)return {budget:'not_reported',budget_owner:'lead',budget_source:'--phase-card not supplied'};
 let body;try{body=safeReadBytes(cardPath).toString('utf8');}catch(error){return {budget:'not_reported',budget_owner:'lead',budget_source:'phase card unreadable: '+error.message};}
 const match=/phase_budget\s*=\s*\{([^}]*)\}/.exec(body);
 if(!match)return {budget:'not_reported',budget_owner:'lead',budget_source:'phase card carries no phase_budget'};
 const fields=Object.fromEntries(match[1].split(',').map(part=>part.split(':')).filter(pair=>pair.length===2).map(([key,value])=>[key.trim(),value.trim()]));
 const soft=Number(fields.soft_min),hard=Number(fields.hard_min);
 if(!Number.isFinite(soft)||!Number.isFinite(hard))return {budget:'not_reported',budget_owner:'lead',budget_source:'phase_budget lacks numeric soft_min/hard_min'};
 return {budget:{soft_min:soft,hard_min:hard,source:fields.source??'not_reported',variance_threshold:Number(fields.variance_threshold)||null},budget_owner:null,budget_source:cardPath};
}
async function readCostLedger(args) {
 const task=taskFor(args);
 let old;try{old=task.readRecord('main-agent-cost.md');}catch(error){if(error.code==='ENOENT'){process.stderr.write('COST_LEDGER_MISSING: main-agent-cost.md 不存在；先按 stage-reflection 记录阶段成本（owner＝阶段收口执行者）\n');return 1;}throw error;}
 const kind=classifyLedgerText(old);
 if(kind==='legacy-summary'){process.stderr.write('LEDGER_MIGRATION_REQUIRED: 旧摘要是 7 行人写摘要，先跑 --migrate\n');return 1;}
 if(kind==='malformed'){process.stderr.write('ledger_format_invalid: header\n');return 1;}
 const rows=parseLedger(old);
 if(!rows.length){process.stderr.write('COST_LEDGER_EMPTY: 账本只有表头、没有数据行；先跑 --record（owner＝阶段收口执行者）\n');return 1;}
 const wanted=args.stage??null;
 const candidates=wanted?rows.filter(cells=>cells[1]===wanted):rows;
 if(!candidates.length){process.stderr.write(`COST_LEDGER_STAGE_MISSING: 账本没有 ${wanted} 阶段的数据行（owner＝阶段收口执行者）\n`);return 1;}
 const row=candidates.at(-1);
 const rowIndex=rows.indexOf(row);
 const cell=index=>ledgerCell(row[index]);
 const number=index=>{const value=cell(index);return value.status==='available'&&typeof value.value==='number'?value.value:null;};
 const minutes=index=>{const value=number(index);return value===null?null:Math.round((value/60000)*100)/100;};
 const budget=phaseBudget(args['phase-card']);
 const payload={
  stage:row[1], from:row[2], until:row[3], window_status:row[5], start_ref:row[4],
  activity_minutes:minutes(8), external_wait_minutes:minutes(9), wall_minutes:minutes(6),
  command_calls:number(20), input_tokens:number(10), output_tokens:number(11),
  steps:number(15)??number(16), subagent_calls:number(19),
  row_ref:'main-agent-cost.md#L'+(rowIndex+3), recorded_at:row[0], rows:rows.length,
  ...budget,
 };
 payload.missing=['activity_minutes','external_wait_minutes','command_calls','input_tokens','output_tokens','steps','subagent_calls'].filter(key=>payload[key]===null);
 process.stdout.write(JSON.stringify(payload,null,2)+'\n');
 return 0;
}
function ledgerRow(args,result,startRef) {
 const t=result.totals;
 const material=result.sources.materialBytes;
 if(material.metric.status==='available')result.issues.push({code:'material_sample',message:material.scope,expected:true});
 const cells=[new Date().toISOString(),args.stage,result.window.from??'unavailable:task_start_unavailable',result.window.until,startRef??'unavailable:task_start_unavailable',result.status,
  ...['wallMs','sessionSpanSumMs','activeUnionMs','waitingMs'].map(k=>renderMetric(t[k])),
  ...usageKeys.map(k=>renderMetric(t.usage[k])),...countKeys.map(k=>renderMetric(t.counts[k])),
  renderMetric(result.sources.hostInjectedBytes.metric),renderMetric(result.sources.reviewProviderUsage.metric),renderMetric(material.metric),
  JSON.stringify(result.sessions.flatMap(s=>s.sourceRefs)),JSON.stringify(result.sessions),JSON.stringify(result.issues)];
 return '| '+cells.map(ledgerEscape).join(' | ')+' |\n';
}
async function recordMeasurement(args,signal) {
 const task=taskFor(args);if(task.manifest.activation_cohort!=='post')throw new Error('pre/history task is read-only');
 const workspaceRoot=authenticatedWorkspace(task);let publicationState='not_published',publicationWarning=null;
 try {
  return await task.withRecordLock('main-agent-cost',async()=>{
   signal.throwIfAborted();let old='';try{old=task.readRecord('main-agent-cost.md');}catch(error){if(error.code!=='ENOENT')throw error;}
   // First writes require an explicit, verifiable task-start event. The only
   // recovery exception is one historical poisoned first row from the former
   // implementation; it stays append-only history and never supplies a window.
   const ledgerKind=classifyLedgerText(old);
   if(ledgerKind==='legacy-summary')throw new Error('LEDGER_MIGRATION_REQUIRED: main-agent-cost.md 是 7 行人写旧摘要，先跑 --migrate（旧字节原样进 main-agent-cost-notes.md）；本次不写任何字节');
   const rows=parseLedger(old),last=rows.at(-1),reopen=rows.length===1&&last?.[2]==='unavailable:task_start_unavailable'&&last?.[4]==='unavailable:task_start_unavailable'&&Boolean(args['start-ref']);
   if(!last&&!args['start-ref'])throw Object.assign(new TypeError('first record requires --start-ref pointing to the real task-start user event'),{argumentError:true});
   if(last&&args['start-ref']&&!reopen)throw Object.assign(new TypeError('start-ref cannot reset an existing ledger'),{argumentError:true});
   if(last&&!reopen&&(last[2]==='unavailable:task_start_unavailable'||last[4]==='unavailable:task_start_unavailable'))throw new Error('ledger_reopen_required: existing ledger has no authoritative first task-start boundary; preserve it and reopen the ledger before recording another row');
   const until=new Date().toISOString(),load=path=>readSourceAsync(path,signal),explicit=args.session.length>0;
   let sources=[],loadIssue;
   try {
    if(explicit)sources=await Promise.all([...new Set(args.session)].map(load));
    else {
     const current=await discoverCurrent(task,signal),h=current.records[0];
     if(h?.type==='session_meta'&&(h.payload.parent_thread_id||h.payload.source?.subagent)||h?.type==='session'&&(h.origin==='subagent'||h.delegationDepth>0))throw new Error('stage_caller_is_subagent');
     sources=[current];
    }
   }catch(error){if(signal.aborted||error.message==='stage_caller_is_subagent')throw error;loadIssue={code:'current_source_unavailable',message:error.message,expected:false};}
   const previousSources=reopen?[]:(last?JSON.parse(last[24]):[]),startRef=last&&!reopen?last[4]:args['start-ref']??null;
   const selector=args['start-ref']?parseSelector(args['start-ref']):null;
   const extra=[...new Set([...previousSources,...(selector?[selector.sourcePath]:[])])].filter(path=>!sources.some(s=>s.sourcePath===path));
   sources.push(...await Promise.all(extra.map(load)));
   sources=await explicitDescendants(sources,date(until),load);
   // A retained valid user event cannot authenticate a source whose full read
   // failed. This applies only to first/reopened publication; later gaps remain
   // measured and recorded as incomplete evidence.
   if((!last||reopen)&&selector){
    const selected=sources.find(source=>source.sourcePath===selector.sourcePath);
    if(selected?.readIssue)throw new Error((reopen?'ledger reopen':'first record')+' start-ref unavailable: '+selected.readIssue.message);
   }
   const startContext={task,stage:args.stage,workspaceRoot};
   const start=reopen?startFrom(startRef,sources,startContext):last?{from:last[3]}:startFrom(startRef,sources,startContext);
   if(!last&&start.issue){
    if(loadIssue||sources.some(source=>source.readIssue))throw new Error('first record start-ref unavailable: '+start.issue.message);
    throw Object.assign(new TypeError(start.issue.message),{argumentError:true});
   }
   if(reopen&&start.issue){
    if(loadIssue||sources.some(source=>source.readIssue))throw new Error('ledger reopen start-ref unavailable: '+start.issue.message);
    throw Object.assign(new TypeError(start.issue.message),{argumentError:true});
   }
   const previousBoundaries=reopen?[]:(last?JSON.parse(last[25]).flatMap(s=>s.observedBoundaries):[]);
   const result=measureSessions(sources,{window:{from:start.from,until,includeFrom:!last||reopen,startRef,previousBoundaries}});
   if(loadIssue)result.issues.push(loadIssue);
   try{result.sources=taskSourceFacts(args,result);}catch(error){result.sources.reviewProviderUsage.metric=unavailable('task_source_unavailable');result.sources.materialBytes.metric=unavailable('task_source_unavailable');result.issues.push({code:'task_source_unavailable',message:error.message,expected:false});}
   result.status=result.issues.some(x=>!x.expected)?'incomplete':'available';signal.throwIfAborted();
   const prefix=old||LEDGER_HEADER+'\n| '+Array(27).fill('---').join(' | ')+' |\n',next=prefix+ledgerRow(args,result,startRef);
   let writeError,readback,readbackError;publicationState='uncertain';
   try{await task.writeRecordAtomic('main-agent-cost.md',next);}catch(error){writeError=error;}
   try{readback=task.readRecord('main-agent-cost.md');}catch(error){readbackError=error;}
   const writerMessage=writeError?.message??'atomic writer returned without publishing the intended row';
   if(!readbackError&&readback===next&&readback.startsWith(old)){publicationState='published';publicationWarning=writeError??null;}
   else if(!readbackError&&readback===old){publicationState='not_published';throw new Error('publication_not_published: readback equals prior ledger: '+writerMessage);}
   else if(writeError&&readbackError&&old===''&&readbackError.code==='ENOENT'){publicationState='not_published';throw new Error('publication_not_published: no ledger exists: '+writerMessage);}
   else {publicationState='uncertain';throw new Error('publication_uncertain: readback could not confirm prior or intended ledger: '+writerMessage+(readbackError?'; readback: '+readbackError.message:''));}
   process.stdout.write(human(result));process.stdout.write('已发布一条任务账本记录: '+task.recordPath('main-agent-cost.md')+'#L'+(rows.length+3)+'\n');
   if(publicationWarning)process.stderr.write('发布已由读回确认，但原子写入器随后报错：'+publicationWarning.message+'；请先核对该行再决定后续操作。\n');
   if(signal.aborted){process.stderr.write('已发布，随后取消；本笔实际until之后动作未计入。\n');return 1;}
   return result.status==='available'&&!publicationWarning?0:1;
  });
 }catch(error){if(error.argumentError)throw error;const prefix=publicationState==='published'?'已发布后失败: ':publicationState==='uncertain'?'发布状态不确定: ':'本阶段无记录: ';process.stderr.write(prefix+(signal.aborted?'cancelled: ':'')+error.message+'\n');return 1;}
}
async function cliMain(argv=process.argv.slice(2)) {
 let args;try{args=parseArgs(argv);}catch(error){process.stderr.write('参数错误: '+error.message+'\n');return 2;}
 const controller=new AbortController(),interrupt=()=>controller.abort(new Error('cancelled'));
 process.on('SIGTERM',interrupt);process.on('SIGINT',interrupt);
 try {
  if(args.record)return await recordMeasurement(args,controller.signal);
  if(args.migrate)return await migrateLegacyLedger(args);
  if(args.read)return await readCostLedger(args);
  const task=args.task?taskFor(args):null,load=path=>readSourceAsync(path,controller.signal);
  let sources=[];
  try{sources=args.session.length?await Promise.all([...new Set(args.session)].map(load)):[await discoverCurrent(task,controller.signal)];}
  catch(error){process.stderr.write('unavailable: '+error.message+'\n');return 1;}
  sources=await explicitDescendants(sources,args.until?date(args.until):Infinity,load);
  const proof=args.session.length?await loadBirthProofSources(sources,load):{proofSources:[],issues:[]};
  const options={proofSources:proof.proofSources};if(args.from||args.until)options.window={from:args.from??null,until:args.until??null,includeFrom:false,startRef:null};
  const result=measureSessions(sources,options);result.issues.push(...proof.issues);
  try{result.sources=taskSourceFacts(args,result);}catch(error){result.sources.reviewProviderUsage.metric=unavailable('task_source_unavailable');result.sources.materialBytes.metric=unavailable('task_source_unavailable');result.issues.push({code:'task_source_unavailable',message:error.message,expected:false});}
  if(result.issues.some(x=>!x.expected))result.status='incomplete';process.stdout.write(human(result));return result.status==='available'?0:1;
 }catch(error){process.stderr.write((args.record?'本阶段无记录: ':args.migrate?'迁移未完成: ':args.read?'成本读数未取得: ':'工具错误: ')+error.message+'\n');return error.argumentError?2:args.record||args.migrate||args.read?1:2;}
 finally{process.off('SIGTERM',interrupt);process.off('SIGINT',interrupt);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)process.exitCode=await cliMain();
