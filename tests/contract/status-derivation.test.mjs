import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createTask } from '../../runtime/task/task-handle.mjs';
import { initializeTaskStore, writeStageRow } from '../../runtime/task/task-store.mjs';
import { currentBuildCodeStageRow } from '../../runtime/task/delivery-claims.mjs';
import { prepareDeliveryClosePlan, confirmClosePlan, authorizeClosePlan } from '../../core/task-close.mjs';
import { taskCloseMain } from '../../tools/cli/task-close.mjs';
const roots=[],taskId='ordinary-status-reader';
const git=(cwd,args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
afterEach(()=>{while(roots.length)rmSync(roots.pop(),{recursive:true,force:true});});
async function fixture({baselineFile=false}={}){const root=realpathSync(mkdtempSync(join(tmpdir(),'workflowhub-status-reader-')));roots.push(root);const repo=join(root,'repo'),worktree=join(root,'worktree'),storage=join(root,'storage'),home=join(root,'home');for(const p of[repo,storage,home])mkdirSync(p);git(repo,['init','-q','-b','main']);git(repo,['config','user.name','Owned status reader']);git(repo,['config','user.email','owned@test.invalid']);if(baselineFile){writeFileSync(join(repo,'obsolete.txt'),'retired baseline\n');git(repo,['add','.']);}git(repo,['commit','--allow-empty','-qm','owned baseline']);git(repo,['worktree','add','-q','-b',`task/workflowhub/${taskId}`,worktree,'main']);const task=await createTask({storageRoot:storage,manifest:{schema_version:'1.0.0',project_name:'workflowhub',task_id:taskId,created_at:'2026-10-03T00:00:00Z',activation_cohort:'post',record_model:'vnext-single-write',execution_mode:'per_invocation',target_repo_root:repo,workspace_mode:'existing',workspace_root:worktree,issue_ids:[],inputs:{}}});await initializeTaskStore(task.taskPath,{taskId});const materials=join(worktree,'specs',taskId);mkdirSync(join(materials,'phases'),{recursive:true});for(const[file,body]of Object.entries({'decision-log.md':'# Decision\r\n','spec.md':'# Spec\n','phases/index.md':'## Execution Index\n\n| phase | authority ref |\n| --- | --- |\n| `P1` | `phases/P1.md` |\n','phases/P1.md':'# Phase P1\n'}))writeFileSync(join(materials,file),body);return{root,repo,worktree,storage,home,task,materials};}
function status(f,override){const module=new URL('../../tools/cli/stage-runtime.mjs',import.meta.url).href,script=`import {stageRuntimeCliMain} from ${JSON.stringify(module)};let dispatches=0;try{const value=await stageRuntimeCliMain(JSON.parse(process.argv[1]),{cwd:process.argv[2],services:{runReviewRound:async()=>{dispatches++;return{status:'unavailable',provider_results:[],findings:[],executor:'wh-review',error:{code:'OWNED_TRANSPORT_UNAVAILABLE',message:'Controlled unavailable provider'}};}}});console.log(JSON.stringify({ok:true,value,dispatches}));}catch(error){console.log(JSON.stringify({ok:false,error:{name:error.name,code:error.code??null,message:error.message}}));}`;const argv=override??['status','--action=begin','--stage=build-code','--project=workflowhub',`--task=${taskId}`,`--task-path=${f.task.taskPath}`];return JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script,JSON.stringify(argv),f.worktree],{env:{PATH:'/usr/bin:/bin:/usr/sbin:/sbin',HOME:f.home,XDG_CONFIG_HOME:join(f.home,'.config'),WORKFLOWHUB_TASK_DIR:f.storage},encoding:'utf8',timeout:10000,stdio:['ignore','pipe','pipe']}));}
const bytes=f=>({manifest:readFileSync(join(f.task.taskPath,'task.json')),facts:readFileSync(join(f.task.taskPath,'facts.jsonl'))});
async function named(f,ref='quality/reviews/2026-10-03-owned-reader.json'){await writeStageRow(f.task.taskPath,{stage:'build-code',source:'owned:named-quality-reader',review_origin:'conducted',review_result_ref:ref});return{ref,path:join(f.task.taskPath,ref)};}
describe('current public status reads ordinary facts, not completion projections',()=>{
  it('records only a typed terminal original reference through public run and preserves prior ordinary facts',async()=>{
    const f=await fixture();await named(f);const original=readFileSync(join(f.task.taskPath,'facts.jsonl'),'utf8');
    const ref='quality/evidence/independent-terminal.json',raw=JSON.stringify({task_id:taskId,stage:'build-code',reader:{identity:'independent-reader'}});
    mkdirSync(join(f.task.taskPath,'quality/evidence'),{recursive:true});writeFileSync(join(f.task.taskPath,ref),raw);
    const terminal_assessment_ref={ref,sha256:createHash('sha256').update(raw).digest('hex')};
    const input=join(f.task.taskPath,'quality/evidence/run-input.json');writeFileSync(input,JSON.stringify({terminal_assessment_ref}));
    const result=status(f,['run','--action=execute','--stage=build-code','--project=workflowhub',`--task=${taskId}`,`--task-path=${f.task.taskPath}`,`--input=${input}`]);
    expect(result.ok,JSON.stringify(result)).toBe(true);const r=result.value;expect(r.status).toBe('recorded');const row=JSON.parse(readFileSync(join(f.task.taskPath,'facts.jsonl'),'utf8'));
    expect(row.terminal_assessment_ref).toEqual(terminal_assessment_ref);expect(row.review_result_ref).toEqual(JSON.parse(original).review_result_ref);
    expect(row).not.toHaveProperty('completed');const current=status(f);expect(current.ok).toBe(true);expect(current.value.quality_status).toBe('incomplete');
  });
  it('discloses actual material presence and missing path without manufacturing quality or stage completion',async()=>{const f=await fixture(),before=bytes(f),ready=status(f);expect(ready.ok).toBe(true);expect(ready.value.work_status).toBe('ready');expect(ready.value.materials).toEqual({'decision-log.md':true,'spec.md':true,'phases/index.md':true,'phases/P1.md':true});expect(ready.value.quality_status).toBe('unknown');expect(ready.value.facts).toEqual([]);rmSync(join(f.materials,'spec.md'));const missing=status(f);expect(missing.ok).toBe(true);expect(missing.value.work_status).toBe('not_ready');expect(missing.value.missing_materials).toEqual(['spec.md']);expect(missing.value.quality_status).toBe('unknown');expect(bytes(f)).toEqual(before);for(const result of[ready.value,missing.value])for(const retired of['completed','status_groups','product_release','quality_gaps','release_gaps','close_preparation_gaps','actionable_now'])expect(result).not.toHaveProperty(retired);});
  // ORACLE-PLANNING-TERMINAL: planning ends at the confirmed PRD, named task
  // files and the handoff/closeout originals. It has no spec.md/phases/index.md
  // and no bridge into build-code: build-code's not_ready is the correct
  // reading, not a missing entry. Three light routes never pass through
  // build-plan either, so the reader invents no next stage.
  const planningTerminalMaterials=f=>{writeFileSync(join(f.materials,'decision-log.md'),'# 决策日志\n\n## 任务身份\n\n| 字段 | 值 |\n| --- | --- |\n| 任务类型 | 规划任务 |\n\n## 级别与路线\n\n- 用户选择：规划\n\n## 原始需求\n\n- 受控规划需求\n');writeFileSync(join(f.materials,'prd.md'),'# PRD\n\n| 任务 | 一句话目的 | task 文件 |\n| --- | --- | --- |\n| 包1 检查器 | 受控 | tasks/T001-checker.md |\n');mkdirSync(join(f.materials,'tasks'));writeFileSync(join(f.materials,'tasks/T001-checker.md'),'# 任务 T001\n');rmSync(join(f.materials,'spec.md'));rmSync(join(f.materials,'phases/index.md'));};
  it('keeps a planning task terminal at PRD + tasks: build-code not_ready is correct and no bridge is invented',async()=>{const f=await fixture();planningTerminalMaterials(f);const before=bytes(f),r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.work_status).toBe('not_ready');expect(r.value.missing_materials).toEqual(['spec.md','phases/index.md']);expect(r.value).not.toHaveProperty('planning_handoff');expect(r.value).not.toHaveProperty('next_stage');expect(bytes(f)).toEqual(before);const planning=status(f,['status','--action=begin','--stage=make-decision','--project=workflowhub',`--task=${taskId}`,`--task-path=${f.task.taskPath}`]);expect(planning.ok,JSON.stringify(planning)).toBe(true);expect(planning.value.work_status).toBe('ready');});
  it.each([['unavailable','unavailable'],['available','incomplete'],['available-with-failures','incomplete'],['incomplete','incomplete']])('reads the real named local %s review fixture as %s without certifying whole-stage completion',async(reviewStatus,quality)=>{const f=await fixture(),n=await named(f),raw=JSON.stringify({task_id:taskId,stage:'build-code',status:reviewStatus})+'\n';writeFileSync(n.path,raw);const before=bytes(f),r=status(f);expect(r.ok).toBe(true);expect(r.value.work_status).toBe('ready');expect(r.value.quality_status).toBe(quality);expect(r.value.quality).toEqual({status:quality,review_origin:'conducted',review_result_ref:n.ref});expect(r.value.facts).toHaveLength(1);expect(r.value).not.toHaveProperty('completed');expect(bytes(f)).toEqual(before);expect(readFileSync(n.path,'utf8')).toBe(raw);});
  it('reads old row fields only as original passive bytes, without creating a completion or stage-outcome authority',async()=>{const f=await fixture(),path=join(f.task.taskPath,'facts.jsonl'),rows=[{task_id:taskId,record_kind:'stage',stage:'build-plan',source:'old:stage-end',snapshot_tree:'a'.repeat(40)},{task_id:taskId,record_kind:'stage',stage:'build-code',source:'old:stage-end',review_origin:'not_run',material_digest:{value:'b'.repeat(64)},layer_states:{implementation_completion:'completed'},completed:true,status_groups:{quality:'completed'}}],raw=rows.map(row=>'  '+JSON.stringify(row)).join('\n')+'\n';writeFileSync(path,raw);const before=bytes(f),r=status(f);expect(r.ok).toBe(true);expect(r.value.facts).toEqual(rows);expect(r.value.quality_status).toBe('unknown');expect(r.value.work_status).toBe('ready');for(const retired of['completed','status_groups','product_release'])expect(r.value).not.toHaveProperty(retired);expect(bytes(f)).toEqual(before);expect(readFileSync(path,'utf8')).toBe(raw);});
  it('keeps absent named review unknown and exposes malformed or wrong-identity named source errors without mutation',async()=>{const f=await fixture(),n=await named(f),before=bytes(f),absent=status(f);expect(absent.ok).toBe(true);expect(absent.value.quality_status).toBe('unknown');for(const[raw,name,message]of[['{not JSON}\n','SyntaxError',null],[JSON.stringify({task_id:'foreign-task',stage:'build-code',status:'available'})+'\n','Error','review result differs from current row identity'],[JSON.stringify({task_id:taskId,stage:'verify-code',status:'available'})+'\n','Error','review result differs from current row identity']]){writeFileSync(n.path,raw);const r=status(f);expect(r.ok).toBe(false);expect(r.error.name).toBe(name);if(message)expect(r.error.message).toBe(message);expect(readFileSync(n.path,'utf8')).toBe(raw);expect(bytes(f)).toEqual(before);} });
});

// Controlled originals exercise the real public reader. These fixtures are not
// actual independent terminal acceptance for WorkflowHub itself.
async function terminalFixture(options){
 const f=await fixture(options),h=b=>createHash('sha256').update(b).digest('hex');
 writeFileSync(join(f.materials,'spec.md'),options?.specBody??'# Spec\n## Appendix A\n- **AC-ONE**: program returns 42\n');
 writeFileSync(join(f.worktree,'answer.mjs'),'console.log(0)\n');
 writeFileSync(join(f.worktree,'answer.test.mjs'),"import assert from 'node:assert/strict';import{execFileSync}from'node:child_process';assert.equal(execFileSync(process.execPath,['answer.mjs'],{encoding:'utf8'}),'42\\n');\n");
 const evidence=join(f.task.taskPath,'quality/evidence');mkdirSync(evidence,{recursive:true});
 function save(name,value){const raw=typeof value==='string'?value:JSON.stringify(value);const ref='quality/evidence/'+name;writeFileSync(join(f.task.taskPath,ref),raw);return{ref,sha256:h(raw)};}
 const {recordSimpleReviewRequest}=await import('../../runtime/review/review-record-route.mjs');
 const before=execFileSync(process.execPath,[join(f.worktree,'answer.mjs')],{encoding:'utf8'});expect(before).toBe('0\n');
 const materialPaths=['decision-log.md','spec.md','phases/index.md','phases/P1.md'].map(p=>`specs/${taskId}/${p}`);
 const packetState={};
 if(options?.packet){
  git(f.worktree,['add','.']);git(f.worktree,['commit','-qm','owned actual reviewed snapshot before repair']);
  const {deliveredMaterialId}=await import('../../runtime/review/review-packet-identity.mjs'),{reviewMaterialBytes}=await import('../../skills/wh-review/scripts/review-materials.mjs');
  const paths=['answer.mjs','answer.test.mjs',...materialPaths],head=git(f.worktree,['rev-parse','HEAD']),base=git(f.repo,['rev-parse','main']),qualified=paths.map(p=>'repos/wh/'+p);
  const source={captured_head:head,baseline_commit:base,repositories:[{id:options.packetWrongRepo?'foreign':'wh',captured_head:head,baseline_commit:base,changed_paths:qualified,selected_paths:options.packetUnselected?qualified.filter(p=>p!=='repos/wh/answer.mjs'):qualified,coverage_limit:'Owned reviewed source scope'}]};
  if(options.packetLegacySource)delete source.repositories;
  if(options.packetInvalidRepositories)source.repositories={};
  if(options.packetInvalidHead)source.captured_head='f'.repeat(40);
  if(options.packetWrongAncestry){source.captured_head=base;source.baseline_commit=head;}
  const bytes=reviewMaterialBytes('source.json',source);packetState.source=source;packetState.source_ref=save('actual-reviewed-packet-source.json',bytes.toString('utf8'));
  packetState.manifest=[{path:'source.json',bytes:bytes.length,sha256:h(bytes)},...paths.map(path=>{const bytes=readFileSync(join(f.worktree,path));return{path:'repos/wh/'+path,bytes:bytes.length,sha256:h(bytes)};})];
  packetState.material_id=deliveredMaterialId(packetState.manifest);packetState.subject={base_commit:base,head_commit:head,changed_files:paths};
 }
 const findingPath=options?.packet&&!options.packetDirectPath?(options.packetForeignPath?'repos/foreign/answer.mjs':'repos/wh/answer.mjs'):'answer.mjs';
 const finding={...(options?.idless?{}:{id:'F1'}),provider:'owned-fixture',severity:options?.blocking?'blocking':'major',path:findingPath,line:1,affected_paths:[findingPath],issue:'Owned before repair returns 0 instead of 42',recommendation:'Return 42',evidence_kind:'direct',evidence:'Observed owned program stdout is 0',root_cause:'Owned literal is zero'};
 const submittedFindings=options?.twoFindings?[finding,{...finding,issue:'A second actual observation still sees zero instead of the expected42'}]:[finding];
 const recorded=await recordSimpleReviewRequest({taskDir:f.task.taskPath,request:{stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null,materials:{},...(packetState.subject&&!options?.packetWithoutSubject?{subject:options?.packetSubject?options.packetSubject(packetState.subject):packetState.subject}:{})},runRound:async()=>({status:'available',executor:'ocr',...(packetState.manifest?{material_id:packetState.material_id,ocr:{manifest:packetState.manifest},...(options.canonicalSource?{source_ref:packetState.source_ref}:{})}:{}),provider_results:[{provider:'owned-fixture',status:'completed',parse_outcome:'ok',raw_output:JSON.stringify({findings:submittedFindings})}],findings:submittedFindings})});
 const review={ref:recorded.result_ref,sha256:h(readFileSync(recorded.path))},reviewOriginal=JSON.parse(readFileSync(recorded.path,'utf8'));
 expect(reviewOriginal.conclusion).toBe(options?.blocking?'reject':'needs_revision');
 const originalFinding=i=>Object.fromEntries(['provider','path','line','issue'].map(key=>[key,reviewOriginal.findings[i][key]??null]));
 const locatingAt=i=>options?.idless||options?.packet?{finding_pointer:'/findings/'+i,original_finding:originalFinding(i),...(reviewOriginal.findings[i].id?{finding_id:reviewOriginal.findings[i].id}:{})}:{finding_id:'F1'};
 const provider_raw_refs=reviewOriginal.provider_results.flatMap(p=>[p.raw_output_ref,...(p.evidence_refs??[])]).filter(Boolean).map(ref=>({ref,sha256:h(readFileSync(join(f.task.taskPath,ref)))}));
 await writeStageRow(f.task.taskPath,{stage:'build-code',source:'owned-canonical-publisher-fixture',review_origin:'conducted',review_result_ref:review.ref});
 writeFileSync(join(f.worktree,'answer.mjs'),'console.log(42)\n');
 const businessRun=await f.task.captureCommand({cwd:f.worktree,slug:'owned-business-effect',argv:[process.execPath,'answer.mjs']});
 const semanticRun=await f.task.captureCommand({cwd:f.worktree,slug:'owned-semantic-test',argv:[process.execPath,'--test','answer.test.mjs']});
 expect(businessRun.exit_code).toBe(0);expect(semanticRun.exit_code).toBe(0);
 const local=path=>({ref:path.slice(f.task.taskPath.length+1),sha256:h(readFileSync(path))});
 const observed=readFileSync(businessRun.output_ref,'utf8');
 expect(observed).toBe('42\n');const actual=save('actual-output.txt',observed);
 const verdict=save('ac-first-verdict.json',{task_id:taskId,stage:'build-code',id:'AC-ONE',result:'pass',refs:[actual],observed,expected:'42\n'});
 const identity={task_id:taskId,stage:'build-code'};let dispatch;let dispatchIndex=0;function bindDispatch(input_refs){dispatch=save('dispatch-'+(++dispatchIndex)+'.json',{...identity,role:'terminal-assessor',agent_thread_id:'fresh-reader',context_mode:'none',implementation_authors:['implementation-author'],input_refs});return dispatch;}
 const sourceHashes=paths=>paths.map(path=>({path,sha256:h(readFileSync(join(f.worktree,path)))}));
 const verifier=save('fix-verifier-dispatch.json',{...identity,role:'finding-verifier',agent_thread_id:'fix-reader',context_mode:'none',implementation_authors:['implementation-author']});
 const fixed=save('independent-fix-verification.json',{...identity,...locatingAt(0),original_review_ref:review,result:'pass',reader:{identity:'fix-reader',source_ref:verifier},implementation:sourceHashes(['answer.mjs']),refs:[actual],observed,expected:'42\n'});
 const completionFinal=save('fix-public-final.json',{agent_thread_id:'fix-reader',public_text:JSON.stringify({...identity,agent_thread_id:'fix-reader',artifact_ref:fixed})});
 const completionDelivery=save('fix-public-delivery.json',{agent_thread_id:'fix-reader',public_text:JSON.stringify({...identity,agent_thread_id:'fix-reader',artifact_ref:fixed})});
 const completion=save('fix-public-bindings.json',{dispatch:verifier,final:completionFinal,delivery:completionDelivery});
 git(f.worktree,['add','.']);git(f.worktree,['commit','-qm','owned tracked repaired source and materials']);let reportIndex=0;let report=save('unique-final-report.json',{...identity,head:git(f.worktree,['rev-parse','HEAD']),materials:sourceHashes(materialPaths),acceptance:[{id:'AC-ONE',result:'incomplete',reason:'Report records generation-time facts before fresh independent closure'}],six_conclusions:['source implemented','criterion first verdict exists','business command captured','semantic assertion captured','canonical review preserved','independent post-report closure follows'],continuation_request:{requested:false,reason:'Owned fixture has no user request for a separate human continuation'}});bindDispatch([report]);
 const raw={...identity,result:'pass',finding_verification_completions:[{proof_ref:fixed,reader_identity:'fix-reader',source_ref:completion}],provider_raw_refs,final_report:report,materials:sourceHashes(materialPaths),implementation:sourceHashes(['answer.mjs','answer.test.mjs']),acceptance:[{id:'AC-ONE',result:'pass',refs:[verdict],current_applicability:{basis:'Original criterion unchanged; current controlled command and current source prove same behavior',refs:[actual]}}],business_effect:{result:'pass',refs:[actual],covered_ac_ids:['AC-ONE'],proofs:[{receipt:local(businessRun.receipt_ref),output:local(businessRun.output_ref),inputs:sourceHashes(['answer.mjs'])}],coverage_limits:['one controlled command']},semantic_test_adequacy:{result:'pass',refs:[verdict],covered_ac_ids:['AC-ONE'],proofs:[{receipt:local(semanticRun.receipt_ref),output:local(semanticRun.output_ref),inputs:sourceHashes(['answer.mjs']),test_sources:sourceHashes(['answer.test.mjs'])}],coverage_limits:['one assertion']},review,finding_dispositions:[{...locatingAt(0),original_review_ref:review,status:'fixed',fix_refs:[actual],verification_refs:[fixed],affected_paths:['answer.mjs'],coverage_limits:[]}],boundary_checks:{}};
 if(packetState.source_ref&&!options.canonicalSource)raw.review_source_ref=packetState.source_ref;
 if(options?.twoFindings){const proof=save('second-current-finding-proof.json',{...identity,...locatingAt(1),original_review_ref:review,result:'pass',reader:{identity:'fix-reader',source_ref:verifier},implementation:sourceHashes(['answer.mjs']),refs:[actual],observed,expected:'42\n'}),public_text=JSON.stringify({...identity,agent_thread_id:'fix-reader',artifact_ref:proof}),final=save('second-fix-final.json',{agent_thread_id:'fix-reader',public_text}),delivery=save('second-fix-delivery.json',{agent_thread_id:'fix-reader',public_text});raw.finding_dispositions.push({...raw.finding_dispositions[0],...locatingAt(1),verification_refs:[proof]});raw.finding_verification_completions.push({proof_ref:proof,reader_identity:'fix-reader',source_ref:save('second-fix-binding.json',{dispatch:verifier,final,delivery})});}
 function refreshReport(overrides={}){git(f.worktree,['add','.']);git(f.worktree,['commit','--allow-empty','-qm','owned refreshed snapshot']);const previous=JSON.parse(readFileSync(join(f.task.taskPath,report.ref),'utf8'));report=save('unique-final-report-'+(++reportIndex)+'.json',{...previous,head:git(f.worktree,['rev-parse','HEAD']),materials:sourceHashes(materialPaths),acceptance:raw.acceptance.map(v=>({id:v.id,result:'incomplete',reason:'Generation-time fact; fresh independent closure follows'})),...overrides});raw.final_report=report;bindDispatch([report]);return report;}
 function publish(value=raw){const text=JSON.stringify(value),raw_ref=save('independent-raw.json',text),final=save('public-final.json',{agent_thread_id:'fresh-reader',public_text:text}),delivery=save('public-delivery.json',{agent_thread_id:'fresh-reader',public_text:text}),source_ref=save('public-bindings.json',{dispatch,final,delivery});return save('assessment-provenance.json',{...identity,raw_ref,reader:{identity:'fresh-reader',source_ref}});}
 function run(ref,extra={}){const input=save('record-input.json',{terminal_assessment_ref:ref,...extra});return status(f,['run','--action=execute','--stage=build-code','--project=workflowhub',`--task=${taskId}`,`--task-path=${f.task.taskPath}`,`--input=${join(f.task.taskPath,input.ref)}`]);}
 return{f,raw,publish,run,save,review,report,actual,fixed,dispatch,verifier,sourceHashes,materialPaths,refreshReport,bindDispatch,packetState};
}
describe('terminal independent originals projected through real public run/status',()=>{
 it('ORACLE-READER-COMPAT: a fenced 验收判据 example is not the declared denominator section',async()=>{const x=await terminalFixture({specBody:'# Spec\n```md\n## 验收判据\n- **AC-FAKE**: 示例\n```\n## 验收判据\n- **AC-ONE**: program returns 42\n'});expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.quality_status).toBe('pass');});
 it('ORACLE-READER-COMPAT: 验收判据 declares the same AC denominator and an out-of-section mention never stands in',async()=>{const current=await terminalFixture({specBody:'# Spec\n## 验收判据\n- **AC-ONE**: program returns 42\n'});expect(current.run(current.publish()).ok).toBe(true);const passed=status(current.f);expect(passed.ok,JSON.stringify(passed)).toBe(true);expect(passed.value.quality_status).toBe('pass');const missing=await terminalFixture({specBody:'# Spec\n## 背景\n### AC-ONE\n只在节外出现，不作声明。\n## 验收判据\n本节不声明判据编号，只提到 AC-ONE 见上文。\n'});expect(missing.run(missing.publish()).ok).toBe(true);const rejected=status(missing.f);const text=JSON.stringify(rejected.ok?rejected.value:rejected);expect(text).toContain('acceptance: current spec has no readable declared AC denominator');expect(rejected.ok?rejected.value.quality_status:'incomplete').toBe('incomplete');});
 it('keeps original major review while independently verified current repair closes finite terminal quality',async()=>{const x=await terminalFixture(),ref=x.publish(),reviewBefore=readFileSync(join(x.f.task.taskPath,x.review.ref)),reportBefore=readFileSync(join(x.f.task.taskPath,x.report.ref));expect(x.run(ref).ok).toBe(true);const r=status(x.f);expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.quality_status).toBe('pass');expect(r.value.work_status).toBe('ready');expect(r.value.quality.terminal_assessment.review_conclusion).toBe('needs_revision');expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(reviewBefore);expect(readFileSync(join(x.f.task.taskPath,x.report.ref))).toEqual(reportBefore);const before=bytes(x.f);git(x.f.worktree,['add','.']);git(x.f.worktree,['commit','--allow-empty','-qm','same independently read bytes']);expect(status(x.f).value.quality_status).toBe('pass');expect(bytes(x.f)).toEqual(before);writeFileSync(join(x.f.worktree,'answer.mjs'),'console.log(99)\n');expect(status(x.f).value.quality_status).toBe('incomplete');});
 it.each(['no-business','no-semantic','missing-AC','wrong-finding','fake-fixed','missing-verification','foreign-scope','missing-raw','self-reader','missing-final-delivery','arbitrary-business','arbitrary-semantic','foreign-AC'])('keeps %s incomplete instead of inferring completion from empty or declared facts',async(kind)=>{const x=await terminalFixture();if(kind==='no-business')delete x.raw.business_effect;if(kind==='no-semantic')delete x.raw.semantic_test_adequacy;if(kind==='missing-AC')x.raw.acceptance=[];if(kind==='wrong-finding')x.raw.finding_dispositions[0].finding_id='foreign';if(kind==='fake-fixed')x.raw.finding_dispositions[0].status='accepted_risk';if(kind==='missing-verification')x.raw.finding_dispositions[0].verification_refs=[];if(kind==='foreign-scope')x.raw.finding_dispositions[0].affected_paths=['foreign.mjs'];if(kind==='missing-raw'){const rv=JSON.parse(readFileSync(join(x.f.task.taskPath,x.review.ref),'utf8'));delete rv.provider_results[0].raw_ref;x.raw.review=x.save('review-without-raw.json',rv);}if(kind==='arbitrary-business'){x.raw.business_effect.refs=[x.save('arbitrary-business.txt','no execution evidence')];x.raw.business_effect.proofs=[];}if(kind==='arbitrary-semantic'){x.raw.semantic_test_adequacy.refs=[x.save('arbitrary-semantic.txt','no semantic verdict')];x.raw.semantic_test_adequacy.proofs=[];}if(kind==='foreign-AC')x.raw.acceptance[0].refs=[x.save('foreign-ac.json',{task_id:'other-task',stage:'build-plan',id:'AC-ONE',result:'pass'})];const ref=x.publish();if(kind==='self-reader'){const d=JSON.parse(readFileSync(join(x.f.task.taskPath,x.dispatch.ref),'utf8'));d.implementation_authors.push('fresh-reader');writeFileSync(join(x.f.task.taskPath,x.dispatch.ref),JSON.stringify(d));}if(kind==='missing-final-delivery')rmSync(join(x.f.task.taskPath,'quality/evidence/public-delivery.json'));expect(x.run(ref).ok).toBe(true);const r=status(x.f);expect(r.ok? r.value.quality_status:'incomplete').toBe('incomplete');});
 it('rejects bad identity/hash/mixed input without changing previous row and refuses added unreviewed paths',async()=>{const x=await terminalFixture(),ref=x.publish();expect(x.run(ref).ok).toBe(true);const before=bytes(x.f);for(const invalid of [{...ref,sha256:'0'.repeat(64)},{ref:'quality/evidence/../outside.json',sha256:ref.sha256},{...ref,extra:true}]){expect(x.run(invalid).ok).toBe(false);expect(bytes(x.f)).toEqual(before);}expect(x.run(ref,{phase_progress:{phase_id:'P1',task_id:'T1'}}).ok).toBe(false);expect(bytes(x.f)).toEqual(before);writeFileSync(join(x.f.worktree,'unreviewed.mjs'),'export const extra=true;\n');expect(status(x.f).value.quality_status).toBe('incomplete');});
});

it('publishes exactly the newly saved actual review in the same invocation without replacing other current facts',async()=>{
 const f=await fixture();await named(f);
 // A Phase-named review publishes only to that Phase's own build-code row. The
 // fixture must really open P1 first; keeping the historical no-Phase row also
 // proves the new row binds the new review without rewriting the old row.
 const head=git(f.worktree,['rev-parse','HEAD']);
 await writeStageRow(f.task.taskPath,{stage:'build-code',source:'owned:named-p1-phase-row',review_origin:'not_run',evidence:{value:[{command:'node --version',exit_code:0,failure_signature:'none'}],reason:null},phase_progress:{phase_id:'P1',task_id:'T001',phases_head:head,base_head:head,recorded_at:new Date().toISOString()}});
 const readRows=()=>readFileSync(join(f.task.taskPath,'facts.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
 const beforeP1=readRows().find(row=>row.phase_progress?.phase_id==='P1'),beforeLegacy=readRows().find(row=>!row.phase_progress);
 expect(beforeP1).toBeTruthy();expect(beforeLegacy).toBeTruthy();
 const input=join(f.task.taskPath,'quality/evidence/review-input.json');mkdirSync(join(f.task.taskPath,'quality/evidence'),{recursive:true});writeFileSync(input,JSON.stringify({request:{stage:'build-code',review_scope:'phase',phase_id:'P1',subject_kind:'phase',surface:'document',materials:{}}}));
 const result=status(f,['review','--action=record','--stage=build-code','--project=workflowhub',`--task=${taskId}`,`--task-path=${f.task.taskPath}`,`--input=${input}`]);expect(result.ok,JSON.stringify(result)).toBe(true);expect(result.dispatches).toBe(1);
 const rows=readRows(),row=rows.find(value=>value.phase_progress?.phase_id==='P1'),legacy=rows.find(value=>!value.phase_progress);
 expect(row.review_result_ref).toBe(result.value.result_ref);expect(row.evidence).toEqual(beforeP1.evidence);
 expect(legacy.review_result_ref).toEqual(beforeLegacy.review_result_ref);expect(legacy.evidence).toEqual(beforeLegacy.evidence);
 expect(result.value.authoritative).toBe(false);const raw=readFileSync(join(f.task.taskPath,result.value.result_ref));expect(status(f).value.quality.review_result_ref).toBe(result.value.result_ref);expect(readFileSync(join(f.task.taskPath,result.value.result_ref))).toEqual(raw);
});

it('does not trust an edited envelope or rehashed raw when original public delivery bytes disagree',async()=>{const x=await terminalFixture(),ref=x.publish(),file=join(x.f.task.taskPath,ref.ref),env=JSON.parse(readFileSync(file,'utf8'));env.business_effect={result:'pass',refs:[x.actual]};const override=x.save('envelope-with-self-verdict.json',env);expect(x.run(override).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');delete env.business_effect;const original=JSON.parse(readFileSync(join(x.f.task.taskPath,env.raw_ref.ref),'utf8'));original.business_effect.result='fail';env.raw_ref=x.save('changed-raw-after-public-final.json',original);const changed=x.save('envelope-with-changed-raw.json',env);expect(x.run(changed).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');});
it('represents a real deletion by absent current bytes plus the exact baseline bytes and rejects fake deletion',async()=>{const x=await terminalFixture({baselineFile:true}),h=bytes=>createHash('sha256').update(bytes).digest('hex');const old=readFileSync(join(x.f.worktree,'obsolete.txt'));rmSync(join(x.f.worktree,'obsolete.txt'));x.raw.implementation.push({path:'obsolete.txt',deleted:true,sha256:null,base_sha256:h(old)});x.refreshReport();expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');writeFileSync(join(x.f.worktree,'obsolete.txt'),old);expect(status(x.f).value.quality_status).toBe('incomplete');});
it('cannot close an original finding by independently verifying only another changed file',async()=>{const x=await terminalFixture(),h=b=>createHash('sha256').update(b).digest('hex');writeFileSync(join(x.f.worktree,'other.mjs'),'console.log(7)\n');const other={path:'other.mjs',sha256:h(readFileSync(join(x.f.worktree,'other.mjs')))};x.raw.implementation.push(other);x.refreshReport();const proof=JSON.parse(readFileSync(join(x.f.task.taskPath,x.fixed.ref),'utf8'));proof.implementation=[other];x.raw.finding_dispositions[0].affected_paths=['other.mjs'];const wrong=x.save('wrong-file-independent-proof.json',proof);x.raw.finding_dispositions[0].verification_refs=[wrong];const public_text=JSON.stringify({task_id:taskId,stage:'build-code',agent_thread_id:'fix-reader',artifact_ref:wrong}),final=x.save('wrong-file-public-final.json',{agent_thread_id:'fix-reader',public_text}),delivery=x.save('wrong-file-public-delivery.json',{agent_thread_id:'fix-reader',public_text});x.raw.finding_verification_completions=[{proof_ref:wrong,reader_identity:'fix-reader',source_ref:x.save('wrong-file-public-bindings.json',{dispatch:x.verifier,final,delivery})}];expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');});

it('retains a historical first verdict after unrelated same-file evolution while current proof bytes still matter',async()=>{const x=await terminalFixture(),old=JSON.parse(readFileSync(join(x.f.task.taskPath,x.raw.acceptance[0].refs[0].ref),'utf8'));old.snapshot={source_path:'answer.mjs',source_sha256:'0'.repeat(64)};x.raw.acceptance[0].refs=[x.save('historical-first-verdict.json',old)];x.raw.acceptance[0].current_applicability.basis='Old immutable first verdict has an earlier whole-file hash; current independent proof executes unchanged answer behavior after unrelated comment evolution.';expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');writeFileSync(join(x.f.worktree,'answer.mjs'),'console.log(5)\n');expect(status(x.f).value.quality_status).toBe('incomplete');});

it.each(['missing','wrong-public-bytes','wrong-artifact','wrong-thread'])('rejects different finding verifier completion %s',async(kind)=>{const x=await terminalFixture();const completion=x.raw.finding_verification_completions[0];if(kind==='missing')x.raw.finding_verification_completions=[];else{const binding=JSON.parse(readFileSync(join(x.f.task.taskPath,completion.source_ref.ref),'utf8'));const payload=kind==='wrong-public-bytes'?'unrelated public verdict':JSON.stringify({task_id:taskId,stage:'build-code',agent_thread_id:kind==='wrong-thread'?'other':'fix-reader',artifact_ref:kind==='wrong-artifact'?x.actual:x.fixed});binding.final=x.save('changed-fix-final.json',{agent_thread_id:'fix-reader',public_text:payload});binding.delivery=x.save('changed-fix-delivery.json',{agent_thread_id:'fix-reader',public_text:payload});completion.source_ref=x.save('changed-fix-binding.json',binding);}expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');});
it('accepts a different finding verifier public final containing exact preexisting proof bytes',async()=>{const x=await terminalFixture(),c=x.raw.finding_verification_completions[0],b=JSON.parse(readFileSync(join(x.f.task.taskPath,c.source_ref.ref),'utf8')),public_text=readFileSync(join(x.f.task.taskPath,x.fixed.ref),'utf8');b.final=x.save('proof-bytes-final.json',{agent_thread_id:'fix-reader',public_text});b.delivery=x.save('proof-bytes-delivery.json',{agent_thread_id:'fix-reader',public_text});c.source_ref=x.save('proof-bytes-binding.json',b);expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');});
it.each([true,false])('reuses verified terminal reader only with exact proof attestation %s',async(attested)=>{const x=await terminalFixture(),proof=JSON.parse(readFileSync(join(x.f.task.taskPath,x.fixed.ref),'utf8'));proof.reader={identity:'fresh-reader',source_ref:x.dispatch};const fixed=x.save('same-reader-proof.json',proof);x.raw.finding_dispositions[0].verification_refs=[fixed];x.raw.finding_verification_completions=[];x.raw.finding_verification_attestations=attested?[{finding_id:'F1',proof_ref:fixed}]:[{finding_id:'F1',proof_ref:x.actual}];expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe(attested?'pass':'incomplete');});
it.each([{ac:'AC-ONE',tier:'pass'},{acceptance:[{ac:'AC-ONE',result:'pass'}]},{ac:'AC-ONE',independent_status:'pass'}])('reads existing exact AC same-object typed verdict %j without rewriting originals',async(original)=>{const x=await terminalFixture();x.raw.acceptance[0].refs=[x.save('existing-shape.json',{task_id:taskId,stage:'build-code',...original})];expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');});
it.each([{ac:'AC-ONE',id:'AC-OTHER',tier:'pass'},{ac:'AC-ONE',tier:'pass',result:'fail'},{ac:'AC-ONE',independent_status:'fail',result:'pass'},{ac:'AC-ONE',tier:'unknown'},{result:'pass',nested:{ac:'AC-ONE'} }])('rejects conflicting or unscoped original AC verdict %j',async(original)=>{const x=await terminalFixture();x.raw.acceptance[0].refs=[x.save('conflicting-shape.json',{task_id:taskId,stage:'build-code',...original})];expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');});
it.each([false,true,'empty','unrelated','drift','missing-gaps','foreign-gap','coverage-full','coverage-missing','coverage-missing-material'])('requires explicit independent closure of canonical inconclusive coverage %s',async(closed)=>{const x=await terminalFixture(),{recordSimpleReviewRequest}=await import('../../runtime/review/review-record-route.mjs'),r=await recordSimpleReviewRequest({taskDir:x.f.task.taskPath,request:{stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null,materials:String(closed).startsWith('coverage-')?{'answer.mjs':'actual owned material'}:{}},runRound:async()=>({status:'available',executor:'ocr',provider_results:[{provider:'owned-fixture',status:'completed',parse_outcome:'ok',raw_output:JSON.stringify({findings:[]})},...(String(closed).startsWith('coverage-')?[{provider:'owned-failed',status:'failed',parse_outcome:'invalid',raw_output:'Owned actual transport failure; no verdict'}]:[])],findings:[]})}),h=b=>createHash('sha256').update(b).digest('hex'),canonical=JSON.parse(readFileSync(r.path,'utf8'));expect(canonical.conclusion).toBe('inconclusive');x.raw.review={ref:r.result_ref,sha256:h(readFileSync(r.path))};x.raw.provider_raw_refs=canonical.provider_results.flatMap(p=>[p.raw_output_ref,...(p.evidence_refs??[])]).filter(Boolean).map(ref=>({ref,sha256:h(readFileSync(join(x.f.task.taskPath,ref)))}));x.raw.finding_dispositions=[];if(closed)x.raw.review_coverage_closure={review_ref:x.raw.review,result:'pass',covered_gaps:['review:inconclusive'],refs:[x.raw.business_effect.proofs[0].receipt,x.raw.semantic_test_adequacy.proofs[0].receipt],basis:'Independent actor explicitly read zero-finding original and checked current business and semantic scope; zero findings alone does not establish coverage'};if(String(closed).startsWith('coverage-')){expect(canonical.material_coverage).toEqual(expect.arrayContaining([expect.objectContaining({provider:'owned-fixture',undetermined:['answer.mjs']})]));x.raw.review_coverage_closure.covered_gaps=['review:inconclusive','coverage:owned-fixture:answer.mjs','coverage:owned-failed:answer.mjs','provider:owned-failed'];if(closed==='coverage-missing')x.raw.review_coverage_closure.covered_gaps.pop();if(closed==='coverage-missing-material')x.raw.review_coverage_closure.covered_gaps.splice(1,1);}if(closed==='missing-gaps')delete x.raw.review_coverage_closure.covered_gaps;if(closed==='foreign-gap')x.raw.review_coverage_closure.covered_gaps.push('coverage:foreign:file');if(closed==='empty')x.raw.review_coverage_closure={};if(closed==='unrelated')x.raw.review_coverage_closure.refs=[x.actual];await writeStageRow(x.f.task.taskPath,{stage:'build-code',source:'owned-inconclusive-publisher-fixture',review_origin:'conducted',review_result_ref:r.result_ref});expect(x.run(x.publish()).ok).toBe(true);if(closed==='drift')writeFileSync(join(x.f.worktree,'answer.mjs'),'console.log(99)\n');expect(status(x.f).value.quality_status).toBe(closed===true||closed==='coverage-full'?'pass':'incomplete');expect(JSON.parse(readFileSync(r.path,'utf8')).conclusion).toBe('inconclusive');});

// Terminal084 reader countercases: one real tracked report, never the report as its own upstream verdict.
it.each(['text-only','wrong-task','wrong-stage','nonexistent-head','foreign-head','old-head-current-fields','missing-ac','extra-ac','missing-material','wrong-material-hash','two-json-blocks'])('rejects final report %s despite a separately bound pass raw',async(kind)=>{const x=await terminalFixture();const original=JSON.parse(readFileSync(join(x.f.task.taskPath,x.report.ref),'utf8'));let value={...original};if(kind==='wrong-task')value.task_id='other-task';if(kind==='wrong-stage')value.stage='build-plan';if(kind==='nonexistent-head')value.head='0'.repeat(40);if(kind==='foreign-head'){git(x.f.repo,['commit','--allow-empty','-qm','foreign actual commit']);value.head=git(x.f.repo,['rev-parse','HEAD']);}if(kind==='old-head-current-fields')value.head=git(x.f.worktree,['rev-parse','HEAD^']);if(kind==='missing-ac')value.acceptance=[];if(kind==='extra-ac')value.acceptance.push({id:'AC-FOREIGN',result:'pass'});if(kind==='missing-material')value.materials=value.materials.slice(1);if(kind==='wrong-material-hash')value.materials=value.materials.map((v,i)=>i? v:{...v,sha256:'0'.repeat(64)});const payload=kind==='text-only'?taskId+' build-code arbitrary text':kind==='two-json-blocks'?'# Report\n```json\n'+JSON.stringify(original)+'\n```\n```json\n'+JSON.stringify({...original,task_id:'other'})+'\n```':value;x.raw.final_report=x.save('malformed-actual-report'+(typeof payload==='string'?'.md':'.json'),payload);x.bindDispatch([x.raw.final_report]);expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f);expect(result.ok?result.value.quality_status:'incomplete').toBe('incomplete');});
it('accepts one Markdown machine JSON segment and preserves report generation-time incomplete results',async()=>{const x=await terminalFixture(),original=JSON.parse(readFileSync(join(x.f.task.taskPath,x.report.ref),'utf8'));expect(original.acceptance[0].result).toBe('incomplete');x.raw.final_report=x.save('one-report.md','# Human report\n```json\n'+JSON.stringify(original)+'\n```\n');x.bindDispatch([x.raw.final_report]);expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');});
it.each(['self-report','copied-report','conflicting-sources','nested-conflict','unknown-verdict','only-support','unreadable-source'])('rejects upstream AC %s rather than picking any matching pass',async(kind)=>{const x=await terminalFixture(),valid=x.raw.acceptance[0].refs[0];if(kind==='self-report'||kind==='copied-report'){const report=JSON.parse(readFileSync(join(x.f.task.taskPath,x.report.ref),'utf8'));report.acceptance[0].result='pass';x.raw.final_report=x.save('self-proving-report.json',report);x.raw.acceptance[0].refs=[kind==='self-report'?x.raw.final_report:x.save('copied-self-report.json',report)];x.bindDispatch([x.raw.final_report]);}if(kind==='conflicting-sources')x.raw.acceptance[0].refs=[valid,x.save('explicit-fail-first-verdict.json',{task_id:taskId,stage:'build-code',ac:'AC-ONE',tier:'fail'})];if(kind==='nested-conflict')x.raw.acceptance[0].refs=[x.save('nested-conflicting-verdict.json',{task_id:taskId,stage:'build-code',id:'AC-ONE',result:'pass',details:[{ac:'AC-ONE',tier:'fail'}]})];if(kind==='unknown-verdict')x.raw.acceptance[0].refs=[valid,x.save('unknown-first-verdict.json',{task_id:taskId,stage:'build-code',ac:'AC-ONE',result:'unknown'})];if(kind==='only-support')x.raw.acceptance[0].refs=[x.actual];if(kind==='unreadable-source')x.raw.acceptance[0].refs=[valid,{ref:'quality/evidence/not-produced.json',sha256:'0'.repeat(64)}];expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f);expect(result.ok?result.value.quality_status:'incomplete').toBe('incomplete');if(kind==='conflicting-sources'&&result.ok)expect(result.value.quality.terminal_assessment.acceptance.find(v=>v.id==='AC-ONE').result).toBe('inconsistent');});
it('accepts a genuine first verdict with readable support that has no AC judgment',async()=>{const x=await terminalFixture();x.raw.acceptance[0].refs.push(x.actual);expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('pass');});
it.each(['closed','missing-verification','unfixed'])('retains canonical blocking reject while deriving only actual current independent repair %s',async(kind)=>{const x=await terminalFixture({blocking:true}),before=readFileSync(join(x.f.task.taskPath,x.review.ref));expect(JSON.parse(before).conclusion).toBe('reject');if(kind==='missing-verification')x.raw.finding_dispositions[0].verification_refs=[];if(kind==='unfixed')x.raw.finding_dispositions[0].status='accepted_risk';expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe(kind==='closed'?'pass':'incomplete');expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(before);});
it('does not override a completed independent raw fail with pass facets',async()=>{const x=await terminalFixture();x.raw.result='fail';expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe('incomplete');});
async function boundaryFixture(kind='same-reader'){
 const x=await terminalFixture();writeFileSync(join(x.f.materials,'spec.md'),'# Spec\n## Appendix A\n- **AC-ONE**: program returns 42\n- **AC-BOUND-002**: independent post-report and requested continuation readback\n');x.raw.materials=x.sourceHashes(x.materialPaths);const request=x.save('public-user-request.json',{task_id:taskId,role:'user',text:'请给一份人读续接文件 stage-handoff'});x.raw.acceptance.push({id:'AC-BOUND-002',result:'pass',refs:[],current_applicability:{basis:'Fresh reader actually reads this report and separately requested continuation',refs:[x.actual]}});for(const facet of ['business_effect','semantic_test_adequacy'])x.raw[facet].covered_ac_ids.push('AC-BOUND-002');const report=x.refreshReport({continuation_request:{requested:true,source_ref:request}}),continuation=x.save('actual-human-continuation.md','# '+taskId+'\nstage: build-code\nActual report '+report.ref+' sha256 '+report.sha256+'\nNext authorized action is evidence readback.\n'),dispatch=x.bindDispatch([report,continuation,request]);let reader={identity:'fresh-reader',source_ref:dispatch};let otherDispatch;if(kind.startsWith('different')){otherDispatch=x.save('other-post-reader-dispatch.json',{task_id:taskId,stage:'build-code',role:'terminal-assessor',agent_thread_id:'post-reader',context_mode:'none',implementation_authors:['implementation-author'],input_refs:[report,continuation,request]});reader={identity:'post-reader',source_ref:otherDispatch};}let proof={task_id:taskId,stage:'build-code',id:'AC-BOUND-002',result:'pass',reader,final_report:report,continuation,continuation_request_source:request};if(kind==='missing-reader')delete proof.reader;if(kind==='missing-continuation')delete proof.continuation;if(kind==='wrong-continuation')proof.continuation=x.actual;if(kind==='wrong-request-source')proof.continuation_request_source=x.actual;if(kind==='wrong-report')proof.final_report=x.actual;const ref=x.save('actual-post-report-verdict.json',proof);x.raw.acceptance.at(-1).refs=[ref];x.raw.boundary_checks['AC-BOUND-002']={result:'pass',refs:[ref]};if(kind==='different-completed'||kind==='different-wrong-public'){const public_text=kind==='different-wrong-public'?'unrelated public output':JSON.stringify({task_id:taskId,stage:'build-code',agent_thread_id:'post-reader',artifact_ref:ref}),final=x.save('post-final.json',{agent_thread_id:'post-reader',public_text}),delivery=x.save('post-delivery.json',{agent_thread_id:'post-reader',public_text});x.raw.boundary_checks['AC-BOUND-002'].completion_ref=x.save('post-public-bindings.json',{dispatch:otherDispatch,final,delivery});}return x;
}
it.each(['same-reader','different-completed'])('accepts real post-report proof and exact requested continuation with %s public attestation',async(kind)=>{const x=await boundaryFixture(kind);expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f);expect(result.ok,JSON.stringify(result)).toBe(true);expect(result.value.quality_status,JSON.stringify(result.value.quality.terminal_assessment)).toBe('pass');const report=JSON.parse(readFileSync(join(x.f.task.taskPath,x.raw.final_report.ref),'utf8'));expect(report.acceptance.find(v=>v.id==='AC-BOUND-002').result).toBe('incomplete');});
it.each(['missing-reader','different-dispatch-only','different-wrong-public','missing-continuation','wrong-continuation','wrong-request-source','wrong-report'])('rejects unproven post-report boundary %s',async(kind)=>{const x=await boundaryFixture(kind);expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f);expect(result.ok?result.value.quality_status:'incomplete').toBe('incomplete');});

// Actual084 shape: immutable canonical pointer + registered packet source namespace.
it.each(['idless','explicit-id','canonical-source','wrong-hash','missing-source','foreign-prefix','unregistered-path','wrong-mapping','wrong-index','duplicate-pointer','wrong-review','wrong-original','raw-override'])('actual canonical packet finding binding %s',async(kind)=>{const x=await terminalFixture({packet:true,idless:kind!=='explicit-id',blocking:true,canonicalSource:['canonical-source','raw-override'].includes(kind),packetForeignPath:kind==='foreign-prefix',packetUnselected:kind==='unregistered-path',packetWrongRepo:kind==='wrong-mapping',twoFindings:kind==='duplicate-pointer'}),original=readFileSync(join(x.f.task.taskPath,x.review.ref)),d=x.raw.finding_dispositions[0];expect(d.finding_pointer).toBe('/findings/0');if(kind!=='explicit-id')expect(JSON.parse(original).findings[0]).not.toHaveProperty('id');if(kind==='wrong-hash')x.raw.review_source_ref={...x.packetState.source_ref,sha256:'0'.repeat(64)};if(kind==='missing-source')delete x.raw.review_source_ref;if(kind==='wrong-index')d.finding_pointer='/findings/99';if(kind==='duplicate-pointer')x.raw.finding_dispositions[1].finding_pointer='/findings/0';if(kind==='wrong-review')d.original_review_ref=x.actual;if(kind==='wrong-original')d.original_finding={...d.original_finding,issue:'Different original issue'};if(kind==='raw-override')x.raw.review_source_ref=x.save('parent-authored-override.json',{...x.packetState.source,repositories:[]});expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f),quality=result.ok?result.value.quality_status:'incomplete';expect(quality,JSON.stringify(result)).toBe(['idless','explicit-id','canonical-source'].includes(kind)?'pass':'incomplete');expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(original);});
it.each([false,true])('consumes actual ac_id first-verdict shape and refuses mixed identity conflict %s',async(conflict)=>{const x=await terminalFixture();x.raw.acceptance[0].refs=[x.save('actual-ac-id-shape.json',{task_id:taskId,stage:'build-code',acceptance:[{ac_id:conflict?'AC-OTHER':'AC-ONE',...(conflict?{id:'AC-ONE'}:{}),result:'pass'}]})];expect(x.run(x.publish()).ok).toBe(true);expect(status(x.f).value.quality_status).toBe(conflict?'incomplete':'pass');});

it('accepts a tracked implementation blob larger than the default git show buffer when exact report HEAD bytes match',async()=>{const x=await terminalFixture(),large=Buffer.alloc(1024*1024+4096,0x61);writeFileSync(join(x.f.worktree,'large-implementation.txt'),large);x.raw.implementation.push(...x.sourceHashes(['large-implementation.txt']));x.refreshReport();expect(Number(git(x.f.worktree,['cat-file','-s','HEAD:large-implementation.txt']))).toBe(large.length);expect(x.run(x.publish()).ok).toBe(true);const result=status(x.f);expect(result.ok,JSON.stringify(result)).toBe(true);expect(result.value.quality_status,JSON.stringify(result)).toBe('pass');});

it.each(['receipt','wrong-task','wrong-stage','wrong-thread','wrong-ref','wrong-hash','path-only','summary','delivery-mismatch','raw-tamper'])('terminal public artifact receipt: %s',async(kind)=>{
 const x=await terminalFixture(),original=x.publish(),envelope=JSON.parse(readFileSync(join(x.f.task.taskPath,original.ref),'utf8')),rawBefore=readFileSync(join(x.f.task.taskPath,envelope.raw_ref.ref));
 const receipt={task_id:taskId,stage:'build-code',agent_thread_id:'fresh-reader',artifact_ref:{...envelope.raw_ref}};
 if(kind==='wrong-task')receipt.task_id='foreign-task';if(kind==='wrong-stage')receipt.stage='build-plan';if(kind==='wrong-thread')receipt.agent_thread_id='foreign-reader';if(kind==='wrong-ref')receipt.artifact_ref=x.actual;if(kind==='wrong-hash')receipt.artifact_ref.sha256='0'.repeat(64);
 const public_text=kind==='path-only'?envelope.raw_ref.ref:kind==='summary'?JSON.stringify({task_id:taskId,stage:'build-code',agent_thread_id:'fresh-reader',summary:'pass'}):JSON.stringify(receipt),final=x.save('receipt-terminal-final.json',{agent_thread_id:'fresh-reader',public_text}),delivery=x.save('receipt-terminal-delivery.json',{agent_thread_id:'fresh-reader',public_text:kind==='delivery-mismatch'?public_text+' ':public_text}),binding=x.save('receipt-terminal-bindings.json',{dispatch:x.dispatch,final,delivery}),ref=x.save('receipt-terminal-envelope.json',{...envelope,reader:{identity:'fresh-reader',source_ref:binding}});
 if(kind==='raw-tamper')writeFileSync(join(x.f.task.taskPath,envelope.raw_ref.ref),Buffer.concat([rawBefore,Buffer.from(' ')]));
 expect(x.run(ref).ok).toBe(true);const result=status(x.f);expect(result.ok?result.value.quality_status:'incomplete',JSON.stringify(result)).toBe(kind==='receipt'?'pass':'incomplete');
 if(kind!=='raw-tamper')expect(readFileSync(join(x.f.task.taskPath,envelope.raw_ref.ref))).toEqual(rawBefore);
});


// Additional native producer seams only: existing assertions and old fixture
// behavior stay unchanged. Authorization is a stage start, not a new manifest.
async function authorizedStageBoundaryFixture(){
 const x=await terminalFixture(),f=x.f,originalHead=git(f.worktree,['rev-parse','HEAD']);
 git(f.worktree,['checkout','-qb','authorized-stage-source','main']);writeFileSync(join(f.worktree,'historical-unrelated.txt'),'already existed before stage authorization\n');git(f.worktree,['add','.']);git(f.worktree,['commit','-qm','unrelated earlier task change']);
 const authorizationHead=git(f.worktree,['rev-parse','HEAD']);git(f.worktree,['merge','--no-edit',originalHead]);x.refreshReport();
 const dir=join(f.task.taskPath,'quality/evidence/human-confirmations');mkdirSync(dir,{recursive:true});
 const authorization={stage:'build-code',decision:'authorized',reply:'Implement the approved task in its own checkout',material_refs:x.materialPaths.map(p=>join(f.worktree,p)),head:authorizationHead,created_at:'2026-10-03T01:00:00Z'};
 const initial=join(dir,'2026-10-03-001-build-code-authorized.json');writeFileSync(initial,JSON.stringify(authorization));
 writeFileSync(join(dir,'2026-10-03-002-later-scope-approved.json'),JSON.stringify({...authorization,decision:'scope-approved',head:git(f.worktree,['rev-parse','HEAD']),created_at:'2026-10-03T02:00:00Z'}));
 writeFileSync(join(dir,'2026-10-03-003-later-authorized.json'),JSON.stringify({...authorization,head:git(f.worktree,['rev-parse','HEAD']),created_at:'2026-10-03T03:00:00Z'}));
 return {...x,authorization,authorizationHead,initial};
}
it('stage authorization baseline uses earliest actual authorized head without rebinding the task manifest or later reset',async()=>{
 const x=await authorizedStageBoundaryFixture(),before=readFileSync(join(x.f.task.taskPath,'task.json'));expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');expect(readFileSync(join(x.f.task.taskPath,'task.json'))).toEqual(before);
});
it('legacy approve authorization uses the earliest approved head without a later authorization reset',async()=>{
 const x=await authorizedStageBoundaryFixture(),before=readFileSync(join(x.f.task.taskPath,'task.json'));x.authorization.decision='approve';writeFileSync(x.initial,JSON.stringify(x.authorization));expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');expect(readFileSync(join(x.f.task.taskPath,'task.json'))).toEqual(before);
});
it.each(['foreign-task','invalid-head','ambiguous-earliest'])('stage authorization baseline rejects %s rather than choosing a narrower later head',async(kind)=>{
 const x=await authorizedStageBoundaryFixture();if(kind==='foreign-task')x.authorization.material_refs=[join(x.f.worktree,'specs/foreign-task/spec.md')];if(kind==='invalid-head')x.authorization.head='f'.repeat(40);writeFileSync(x.initial,JSON.stringify(x.authorization));if(kind==='ambiguous-earliest')writeFileSync(join(x.f.task.taskPath,'quality/evidence/human-confirmations/2026-10-03-004-ambiguous-authorized.json'),JSON.stringify({...x.authorization,head:git(x.f.worktree,['rev-parse','HEAD'])}));expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation base:'))).toBe(true);
});
it('stage authorization baseline retains a new change to a previously unrelated path in the current denominator',async()=>{
 const x=await authorizedStageBoundaryFixture();writeFileSync(join(x.f.worktree,'historical-unrelated.txt'),'changed during current stage rework\n');x.refreshReport();expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation: current path denominator differs')&&g.includes('historical-unrelated.txt'))).toBe(true);
});
it('canonical source DTO binds actual manifest and material_id without inventing request.subject',async()=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,packetWithoutSubject:true,idless:true});const original=JSON.parse(readFileSync(join(x.f.task.taskPath,x.review.ref),'utf8'));expect(original.request.subject).toBeUndefined();expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');
});
it('legacy direct source DTO binds its original manifest without repositories',async()=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,packetWithoutSubject:true,idless:true,packetLegacySource:true,packetDirectPath:true}),sourceBefore=readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref)),reviewBefore=readFileSync(join(x.f.task.taskPath,x.review.ref));expect(x.packetState.source).not.toHaveProperty('repositories');expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');expect(readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref))).toEqual(sourceBefore);expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(reviewBefore);
});
it.each(['missing-repositories-qualified','invalid-repositories','invalid-head','wrong-ancestry'])('legacy source DTO still rejects %s',async(kind)=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,packetWithoutSubject:true,idless:true,packetLegacySource:kind!=='invalid-repositories',packetDirectPath:kind!=='missing-repositories-qualified',packetInvalidRepositories:kind==='invalid-repositories',packetInvalidHead:kind==='invalid-head',packetWrongAncestry:kind==='wrong-ancestry'});expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>g.includes(kind==='missing-repositories-qualified'?'affected scope':kind==='invalid-repositories'?'original source packet identity differs':'source binding unavailable'))).toBe(true);
});
it.each(['material-id','changed-source','raw-override'])('canonical source DTO rejects %s using the original packet binding',async(kind)=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,packetWithoutSubject:true,idless:true});
 if(kind==='material-id'){const p=join(x.f.task.taskPath,x.review.ref),r=JSON.parse(readFileSync(p,'utf8'));r.request.material_id='0'.repeat(64);writeFileSync(p,JSON.stringify(r));x.review.sha256=createHash('sha256').update(readFileSync(p)).digest('hex');}
 if(kind==='changed-source'){const p=join(x.f.task.taskPath,x.packetState.source_ref.ref);writeFileSync(p,readFileSync(p,'utf8')+' ');}
 if(kind==='raw-override')x.raw.review_source_ref=x.save('forged-source-override.json',x.packetState.source);
 expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');const gaps=r.value.quality.terminal_assessment.gaps;expect(gaps.some(g=>g.includes(kind==='raw-override'?'raw source override differs':kind==='changed-source'?'source binding unavailable':'original source packet identity differs'))).toBe(true);
});


// Exercise the actual producer's ordinary subject provenance without rewriting
// its canonical review or replacing the authenticated source packet.
it.each(['ordinary','normalized-no-paths','both-consistent','descriptive-only'])('ordinary subject source binding accepts %s without fabricated changed_files',async(kind)=>{
 const packetSubject=normalized=>{const ordinary={base:normalized.base_commit,head:normalized.head_commit,phase:'P11',scope:'Complete current delivery'};if(kind==='ordinary')return ordinary;if(kind==='normalized-no-paths')return{base_commit:normalized.base_commit,head_commit:normalized.head_commit};if(kind==='both-consistent')return{...ordinary,...normalized};return{phase:'P11',scope:'Complete current delivery'};};
 const x=await terminalFixture({packet:true,canonicalSource:true,idless:true,packetSubject}),reviewBefore=readFileSync(join(x.f.task.taskPath,x.review.ref)),sourceBefore=readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref));
 expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(reviewBefore);expect(readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref))).toEqual(sourceBefore);
});
it.each(['head-conflict','base-conflict','head-type','base-type','head_commit-type','base_commit-type','changed_files-type','changed_files-member','null','array','foreign-path'])('ordinary subject source binding rejects %s without weakening source authority',async(kind)=>{
 const packetSubject=normalized=>{const s={...normalized,head:normalized.head_commit,base:normalized.base_commit};if(kind==='head-conflict')s.head=s.base_commit;if(kind==='base-conflict')s.base=s.head_commit;if(['head-type','base-type','head_commit-type','base_commit-type'].includes(kind))s[kind.replace('-type','')]=42;if(kind==='changed_files-type')s.changed_files='answer.mjs';if(kind==='changed_files-member')s.changed_files.push(null);if(kind==='null')return null;if(kind==='array')return[];if(kind==='foreign-path')s.changed_files=['foreign.mjs'];return s;};
 const x=await terminalFixture({packet:true,canonicalSource:true,idless:true,packetSubject}),reviewBefore=readFileSync(join(x.f.task.taskPath,x.review.ref));expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>g.includes(kind==='foreign-path'?'affected scope':'original source packet identity differs'))).toBe(true);expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(reviewBefore);
});
it('ordinary subject source binding preserves an independently incomplete aggregate',async()=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,idless:true,packetSubject:s=>({base:s.base_commit,head:s.head_commit,phase:'P11',scope:'Complete current delivery'})});x.raw.result='incomplete';x.raw.acceptance[0].result='incomplete';expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>g.includes('original source packet identity differs')||g.includes('affected scope'))).toBe(false);
});
it.each(['material-id','source-hash','wrong-ancestry','wrong-mapping','unregistered-path','foreign-prefix','missing-repositories-qualified','changed-source'])('ordinary subject source authority still rejects %s',async(kind)=>{
 const x=await terminalFixture({packet:true,canonicalSource:true,idless:true,packetSubject:s=>({base:s.base_commit,head:s.head_commit,phase:'P11',scope:'Complete current delivery'}),packetWrongAncestry:kind==='wrong-ancestry',packetWrongRepo:kind==='wrong-mapping',packetUnselected:kind==='unregistered-path',packetForeignPath:kind==='foreign-prefix',packetLegacySource:kind==='missing-repositories-qualified'});
 if(['material-id','source-hash'].includes(kind)){const p=join(x.f.task.taskPath,x.review.ref),r=JSON.parse(readFileSync(p,'utf8'));if(kind==='material-id')r.request.material_id='0'.repeat(64);else r.ocr.manifest.find(v=>v.path==='source.json').sha256='0'.repeat(64);writeFileSync(p,JSON.stringify(r));x.review.sha256=createHash('sha256').update(readFileSync(p)).digest('hex');}
 if(kind==='changed-source'){const p=join(x.f.task.taskPath,x.packetState.source_ref.ref);writeFileSync(p,readFileSync(p,'utf8')+' ');}
 const reviewBefore=readFileSync(join(x.f.task.taskPath,x.review.ref)),sourceBefore=readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref));expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f);expect(r.value.quality_status).toBe('incomplete');expect(r.value.quality.terminal_assessment.gaps.some(g=>/source packet identity|source binding unavailable|affected scope/.test(g))).toBe(true);expect(readFileSync(join(x.f.task.taskPath,x.review.ref))).toEqual(reviewBefore);expect(readFileSync(join(x.f.task.taskPath,x.packetState.source_ref.ref))).toEqual(sourceBefore);
});


// Source-only authorization uses the existing producers and public CLI. The
// controlled goal is test input, not a claimed human/host authentication proof.
async function sourceOnlyAuthorizationFixture() {
 const x=await terminalFixture(),f=x.f,originalHead=git(f.worktree,['rev-parse','HEAD']);
 const spec=readFileSync(join(f.materials,'spec.md'));
 git(f.worktree,['checkout','-qb','source-only-stage-start','main']);
 mkdirSync(f.materials,{recursive:true});writeFileSync(join(f.materials,'spec.md'),spec);
 writeFileSync(join(f.worktree,'historical-unrelated.txt'),'already present at authorized stage start\n');
 git(f.worktree,['add','.']);git(f.worktree,['commit','-qm','owned prior source and approved specification']);
 const authorizationHead=git(f.worktree,['rev-parse','HEAD']);
 const source={source:'user-provided active Codex goal',thread_id:'11111111-1111-4111-8111-111111111111',objective:'Implement the approved task in its own checkout',goal_created_at:Math.floor(Date.now()/1000)-1};
 const sourcePath=await f.task.appendRecord({dir:'quality/evidence',slug:'build-code-user-authorization-source',ext:'json',bytes:JSON.stringify(source)});
 const start={event:'task-start',task_id:taskId,stage:'build-code',created_at:new Date().toISOString(),cwd:f.worktree,head:authorizationHead,actor:'owned-stage-developer'};
 const startPath=await f.task.appendRecord({dir:'quality/evidence',slug:'build-code-task-start',ext:'json',bytes:JSON.stringify(start)});
 const confirmation=await f.task.recordConfirmation({stage:'build-code',decision:'authorized',reply:source.objective,materialRefs:[sourcePath]},{cwd:f.worktree});
 expect(confirmation.head).toBe(authorizationHead);
 git(f.worktree,['merge','--no-edit',originalHead]);x.refreshReport();
 return {...x,authorizationHead,source,sourcePath,start,startPath,confirmation};
}

describe('source-only authorization baseline through the existing producer and public status',()=>{
 it('uses the original source-bound start and preserves immutable originals without a new permission or later reset',async()=>{
  const x=await sourceOnlyAuthorizationFixture(),f=x.f;
  const watched=[join(f.task.taskPath,'task.json'),x.sourcePath,x.startPath,x.confirmation.path];
  const before=watched.map(p=>readFileSync(p));
  await f.task.recordConfirmation({stage:'build-code',decision:'authorized',reply:'A later implementation confirmation cannot reset the beginning',materialRefs:[join(f.materials,'spec.md')]},{cwd:f.worktree});
  expect(x.run(x.publish()).ok).toBe(true);const factsBefore=readFileSync(join(f.task.taskPath,'facts.jsonl'));
  const r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);
  expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');
  expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation base:')||g.startsWith('implementation: current path denominator differs'))).toBe(false);
  watched.forEach((p,i)=>expect(readFileSync(p)).toEqual(before[i]));
  expect(readFileSync(join(f.task.taskPath,'facts.jsonl'))).toEqual(factsBefore);
 });
});


const sourceOnlyFs=await import('node:fs');
describe('source-only authorization baseline negative boundaries',()=>{
 it.each(['missing-source','extra-source','outside-task','path-alias','source-symlink','source-hardlink','objective','source-kind','thread-id','goal-time','fractional-goal-time','missing-start','duplicate-start','start-symlink','start-hardlink','start-task','start-stage','start-cwd','start-head','start-after-confirmation','invalid-start-time','nonancestor','missing-historical-spec','ambiguous-earliest-head','ambiguous-earliest-source'])(
  'rejects %s and keeps the task baseline instead of selecting a later valid approval',async(kind)=>{
   const x=await sourceOnlyAuthorizationFixture(),f=x.f;
   const confirmation=JSON.parse(readFileSync(x.confirmation.path,'utf8'));
   const put=(path,value)=>writeFileSync(path,JSON.stringify(value));
   if(kind==='missing-source')rmSync(x.sourcePath);
   if(kind==='extra-source')confirmation.material_refs.push(x.sourcePath);
   if(kind==='outside-task'){const outside=join(f.root,'outside-source.json');put(outside,x.source);confirmation.material_refs=[outside];}
   if(kind==='path-alias')confirmation.material_refs=[join(f.task.taskPath,'quality')+'/evidence/../evidence/'+x.sourcePath.split('/').at(-1)];
   // Publish through the real writers before introducing an invalid read alias;
   // the disk-budget writer correctly refuses symlinks anywhere in its usage.
   const deferredAliases=[];
   for(const [label,path]of [['source',x.sourcePath],['start',x.startPath]]){
    if(kind===label+'-symlink')deferredAliases.push(()=>{const actual=path+'.owned-original';sourceOnlyFs.renameSync(path,actual);sourceOnlyFs.symlinkSync(actual,path);});
    if(kind===label+'-hardlink')sourceOnlyFs.linkSync(path,path+'.owned-link');
   }
   if(kind==='objective')put(x.sourcePath,{...x.source,objective:'Another task, with a different approved objective'});
   if(kind==='source-kind')put(x.sourcePath,{...x.source,source:'capture summary claiming host verification'});
   if(kind==='thread-id')put(x.sourcePath,{...x.source,thread_id:''});
   if(kind==='goal-time')put(x.sourcePath,{...x.source,goal_created_at:Math.ceil(Date.parse(x.start.created_at)/1000)+1});
   if(kind==='fractional-goal-time')put(x.sourcePath,{...x.source,goal_created_at:x.source.goal_created_at+0.5});
   if(kind==='missing-start')rmSync(x.startPath);
   if(kind==='duplicate-start')await f.task.appendRecord({dir:'quality/evidence',slug:'second-task-start',ext:'json',bytes:JSON.stringify(x.start)});
   if(kind==='start-task')put(x.startPath,{...x.start,task_id:'another-task'});
   if(kind==='start-stage')put(x.startPath,{...x.start,stage:'build-plan'});
   if(kind==='start-cwd')put(x.startPath,{...x.start,cwd:f.repo});
   if(kind==='start-head')put(x.startPath,{...x.start,head:git(f.worktree,['rev-parse','HEAD'])});
   if(kind==='start-after-confirmation')put(x.startPath,{...x.start,created_at:new Date(Date.parse(confirmation.created_at)+1000).toISOString()});
   if(kind==='invalid-start-time')put(x.startPath,{...x.start,created_at:'not an execution time'});
   if(kind==='nonancestor'){
    const spec=readFileSync(join(f.materials,'spec.md'));
    git(f.worktree,['checkout','-qb','unrelated-source-authorization','main']);
    mkdirSync(f.materials,{recursive:true});writeFileSync(join(f.materials,'spec.md'),spec);
    git(f.worktree,['add','.']);git(f.worktree,['commit','-qm','owned divergent authorization candidate']);
    confirmation.head=git(f.worktree,['rev-parse','HEAD']);git(f.worktree,['checkout','source-only-stage-start']);
    put(x.startPath,{...x.start,head:confirmation.head});
   }
   if(kind==='missing-historical-spec'){confirmation.head=git(f.worktree,['rev-parse','main']);put(x.startPath,{...x.start,head:confirmation.head});}
   if(kind==='ambiguous-earliest-head')put(join(f.task.taskPath,'quality/evidence/human-confirmations/2000-01-01-999-earliest-conflict.json'),{...confirmation,head:git(f.worktree,['rev-parse','HEAD'])});
   if(kind==='ambiguous-earliest-source'){
    const reply='Different original objective at the same earliest timestamp';
    const path=await f.task.appendRecord({dir:'quality/evidence',slug:'other-authorization-source',ext:'json',bytes:JSON.stringify({...x.source,objective:reply})});
    put(join(f.task.taskPath,'quality/evidence/human-confirmations/2000-01-01-999-earliest-conflict.json'),{...confirmation,reply,material_refs:[path]});
   }
   put(x.confirmation.path,confirmation);
   await f.task.recordConfirmation({stage:'build-code',decision:'authorized',reply:'Later valid specification approval is not the original start',materialRefs:[join(f.materials,'spec.md')]},{cwd:f.worktree});
   expect(x.run(x.publish()).ok).toBe(true);deferredAliases.forEach(apply=>apply());
   const before=bytes(f),r=status(f);
   expect(r.ok,JSON.stringify(r)).toBe(true);expect(r.value.quality_status).toBe('incomplete');
   const gaps=r.value.quality.terminal_assessment.gaps;
   expect(gaps.some(g=>g.startsWith('implementation base:')),JSON.stringify(gaps)).toBe(true);
   expect(gaps.some(g=>g.startsWith('implementation: current path denominator differs')&&g.includes('historical-unrelated.txt')),JSON.stringify(gaps)).toBe(true);
   expect(bytes(f)).toEqual(before);
  });
 it('keeps a previously unrelated path changed during this stage in the current denominator',async()=>{
  const x=await sourceOnlyAuthorizationFixture();writeFileSync(join(x.f.worktree,'historical-unrelated.txt'),'changed during this stage\n');x.refreshReport();
  expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f),gaps=r.value.quality.terminal_assessment.gaps;
  expect(r.value.quality_status).toBe('incomplete');expect(gaps.some(g=>g.startsWith('implementation base:'))).toBe(false);
  expect(gaps.some(g=>g.startsWith('implementation: current path denominator differs')&&g.includes('historical-unrelated.txt'))).toBe(true);
 });
 it('preserves an independently incomplete aggregate after resolving only the source baseline',async()=>{
  const x=await sourceOnlyAuthorizationFixture();x.raw.result='incomplete';x.raw.acceptance[0].result='incomplete';
  expect(x.run(x.publish()).ok).toBe(true);const r=status(x.f),gaps=r.value.quality.terminal_assessment.gaps;
  expect(r.value.quality_status).toBe('incomplete');expect(gaps.some(g=>g.startsWith('implementation base:')||g.startsWith('implementation: current path denominator differs'))).toBe(false);
 });
});


describe('source-only task-start discovery and private diagnostics',()=>{
 it.each(['unrelated-invalid-json','unrelated-symlink','unrelated-hardlink','nested-start','quoted-start'])(
  'does not couple valid authorization to %s',async(kind)=>{
   const x=await sourceOnlyAuthorizationFixture(),f=x.f;expect(x.run(x.publish()).ok).toBe(true);
   const unrelated=join(f.task.taskPath,'quality/evidence/unrelated-provider-failure.json');
   if(kind==='unrelated-invalid-json')writeFileSync(unrelated,'PRIVATE_SOURCE_SENTINEL_9351 not JSON');
   if(kind==='unrelated-symlink'){const target=join(f.root,'owned-unrelated-private.json');writeFileSync(target,'PRIVATE_SOURCE_SENTINEL_9351');sourceOnlyFs.symlinkSync(target,unrelated);}
   if(kind==='unrelated-hardlink'){const target=join(f.root,'owned-unrelated-private.json');writeFileSync(target,'PRIVATE_SOURCE_SENTINEL_9351');sourceOnlyFs.linkSync(target,unrelated);}
   if(kind==='nested-start')writeFileSync(unrelated,JSON.stringify({nested:x.start}));
   if(kind==='quoted-start')writeFileSync(unrelated,JSON.stringify({provider_text:JSON.stringify(x.start)}));
   const before=bytes(f),r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);
   expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe('pass');
   expect(JSON.stringify(r)).not.toMatch(/PRIVATE_SO|Unexpected token|not valid JSON/);
   expect(bytes(f)).toEqual(before);
  });
 it.each(['damaged-start','damaged-original-source','odd-name-duplicate','escaped-key-duplicate','odd-name-damaged-start'])(
  'keeps %s fail-closed without exposing original text',async(kind)=>{
   const x=await sourceOnlyAuthorizationFixture(),f=x.f;expect(x.run(x.publish()).ok).toBe(true);
   if(kind==='damaged-start')writeFileSync(x.startPath,'PRIVATE_SOURCE_SENTINEL_9351 not JSON');
   if(kind==='damaged-original-source')writeFileSync(x.sourcePath,'PRIVATE_SOURCE_SENTINEL_9351 not JSON');
   const other=join(f.task.taskPath,'quality/evidence/ordinary-looking-note.json');
   if(kind==='odd-name-duplicate')writeFileSync(other,JSON.stringify(x.start));
   if(kind==='escaped-key-duplicate')writeFileSync(other,JSON.stringify(x.start).replace('"event"','"ev\\u0065nt"'));
   if(kind==='odd-name-damaged-start')writeFileSync(other,'{"event":"task-start", PRIVATE_SOURCE_SENTINEL_9351');
   const before=bytes(f),r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);
   expect(r.value.quality_status).toBe('incomplete');
   expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation base:'))).toBe(true);
   expect(JSON.stringify(r)).not.toMatch(/PRIVATE_SO|Unexpected token|not valid JSON/);
   expect(bytes(f)).toEqual(before);
  });
});


describe('source-only malformed JSON string declarations',()=>{
 const cases=[
  {name:'escaped top-level key',raw:'{"ev\\u0065nt":"task-start", PRIVATE_SOURCE_SENTINEL_9351',expected:'incomplete'},
  {name:'escaped top-level value',raw:'{"event":"task\\u002dstart", PRIVATE_SOURCE_SENTINEL_9351',expected:'incomplete'},
  {name:'escaped key and value',raw:'{"ev\\u0065nt":"task\\u002dstart", PRIVATE_SOURCE_SENTINEL_9351',expected:'incomplete'},
  {name:'declaration after complete nested value',raw:'{"context":{"event":"other","items":[1,2]},"ev\\u0065nt":"task-start", PRIVATE_SOURCE_SENTINEL_9351',expected:'incomplete'},
  {name:'damaged canonical candidate with invalid escape',raw:'{"ev\\qent":"task-start", PRIVATE_SOURCE_SENTINEL_9351',expected:'incomplete',canonical:true},
  {name:'unrelated nested declaration before damaged tail',raw:'{"context":{"event":"task-start"}, PRIVATE_SOURCE_SENTINEL_9351',expected:'pass'},
  {name:'unrelated quoted declaration before damaged tail',raw:'{"note":"\\"event\\":\\"task-start\\"", PRIVATE_SOURCE_SENTINEL_9351',expected:'pass'},
  {name:'undecodable anonymous key escape',raw:'{"ev\\qent":"task-start", PRIVATE_SOURCE_SENTINEL_9351',expected:'pass'},
  {name:'undecodable anonymous value escape',raw:'{"event":"task\\qstart", PRIVATE_SOURCE_SENTINEL_9351',expected:'pass'},
  {name:'unrelated array context before damaged tail',raw:'[{"event":"task-start"}, PRIVATE_SOURCE_SENTINEL_9351',expected:'pass'},
  {name:'complete escaped declaration with truncated outer object',raw:'{"ev\\u0065nt":"task-start"',expected:'incomplete'},
  {name:'known escaped declaration before later invalid escape',raw:'{"ev\\u0065nt":"task-start","note":"\\q"',expected:'incomplete'},
  {name:'deep context with truncated enclosing objects',raw:'{"outer":{"inner":{"ev\\u0065nt":"task-start"',expected:'pass'},
 ];
 it.each(cases)('$name has the declared boundary without disclosing original text',async({raw,expected,canonical})=>{
  const x=await sourceOnlyAuthorizationFixture(),f=x.f;expect(x.run(x.publish()).ok).toBe(true);
  const path=canonical?x.startPath:join(f.task.taskPath,'quality/evidence/ordinary-looking-prefix.json');writeFileSync(path,raw);
  const before=bytes(f),r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);
  expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe(expected);
  expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation base:'))).toBe(expected==='incomplete');
  expect(JSON.stringify(r)).not.toMatch(/PRIVATE_SO|Unexpected token|not valid JSON/);
  expect(bytes(f)).toEqual(before);
 });
});


describe('source-only task-start stage declaration integrity',()=>{
 const cases=[
  {name:'missing stage',stage:undefined,expected:'incomplete'},
  {name:'null stage',stage:null,expected:'incomplete'},
  {name:'empty stage',stage:'',expected:'incomplete'},
  {name:'whitespace stage',stage:' ',expected:'incomplete'},
  {name:'numeric stage',stage:17,expected:'incomplete'},
  {name:'object stage',stage:{},expected:'incomplete'},
  {name:'array stage',stage:[],expected:'incomplete'},
  {name:'unknown stage',stage:'unregistered-stage',expected:'incomplete'},
  {name:'retired build-prd stage',stage:'build-prd',expected:'incomplete'},
  ...['make-decision','build-plan'].flatMap(stage=>[
   {name:`other legal stage ${stage}`,stage,expected:'pass'},
   {name:`named other legal stage ${stage}`,stage,expected:'pass',canonical:true},
  ]),
 ];
 it.each(cases)('$name preserves the start boundary without private diagnostics',async({stage,expected,canonical})=>{
  const x=await sourceOnlyAuthorizationFixture(),f=x.f;expect(x.run(x.publish()).ok).toBe(true);
  const record={...x.start,stage,note:'PRIVATE_SOURCE_SENTINEL_9351'};
  await f.task.appendRecord({dir:'quality/evidence',slug:canonical?'other-task-start':'ordinary-stage-note',ext:'json',bytes:JSON.stringify(record)});
  const before=bytes(f),r=status(f);expect(r.ok,JSON.stringify(r)).toBe(true);
  expect(r.value.quality_status,JSON.stringify(r.value.quality.terminal_assessment?.gaps)).toBe(expected);
  expect(r.value.quality.terminal_assessment.gaps.some(g=>g.startsWith('implementation base:'))).toBe(expected==='incomplete');
  expect(JSON.stringify(r)).not.toMatch(/PRIVATE_SO|Unexpected token|not valid JSON/);
  expect(bytes(f)).toEqual(before);
 });
});

// ORACLE-STATUS-ROW-SINGLE: T001 freezes the pre-merge row identity/order
// baseline of the two equal rules and proves the public CLI keeps exactly one.
describe('current build-code row has one shared rule',()=>{
  const row=(source,recorded_at)=>({task_id:taskId,record_kind:'stage',stage:'build-code',source,...(recorded_at===undefined?{}:{phase_progress:{phase_id:source,recorded_at}})});
  const cases=[
    ['no timestamp selects the last candidate',[row('no-time-a'),row('no-time-b')],'no-time-b',['no-time-a','no-time-b']],
    ['a replaced row keeps its position and wins by record time',[row('replaced-newer','2026-10-03T02:00:00Z'),row('later-line-older','2026-10-03T01:00:00Z')],'replaced-newer',['replaced-newer','later-line-older']],
    ['multi phase picks the most recently recorded row',[row('P1','2026-10-03T05:00:00Z'),row('P2','2026-10-03T01:00:00Z'),row('P3','2026-10-03T03:00:00Z')],'P1',['P1','P2','P3']],
    ['two candidates with the same time pick the later line',[row('tie-first','2026-10-03T03:00:00Z'),row('tie-later','2026-10-03T03:00:00Z')],'tie-later',['tie-first','tie-later']],
    ['no build-code row is null',[{task_id:taskId,record_kind:'stage',stage:'build-plan',source:'P0'}],null,[]],
  ];
  it.each(cases)('freezes shared baseline: %s',(_label,facts,expected,order)=>{
    const selected=currentBuildCodeStageRow(facts);
    expect(selected?.source??null).toBe(expected);
    expect(facts.filter(value=>value?.record_kind==='stage'&&value.stage==='build-code').map(value=>value.source)).toEqual(order);
  });
  it('ORACLE-STATUS-ROW-SINGLE: the CLI source no longer carries a second implementation and consumes the shared export',()=>{
    const source=readFileSync(new URL('../../tools/cli/stage-runtime.mjs',import.meta.url),'utf8');
    expect(source, 'a local duplicate rule remains in stage-runtime.mjs').not.toMatch(/function\s+currentBuildCodeRow\s*\(/);
    expect(source, 'stage-runtime.mjs must import the shared row export from delivery-claims.mjs')
      .toMatch(/import\s*\{[^}]*\bcurrentBuildCodeStageRow\b[^}]*\}\s*from\s*["']\.\.\/\.\.\/runtime\/task\/delivery-claims\.mjs["']/);
  });
});

// ORACLE-STATUS-SURFACE: T004 public status exposes one read-only current_close
// by route; old top-level fields keep their exact old values.
const t004RouteDoc = (type, choice) => `# 决策日志\n\n## 任务身份\n\n| 字段 | 值 |\n| --- | --- |\n| 任务类型 | ${type} |\n\n## 级别与路线\n\n${choice ? `- 用户选择：${choice}\n- 原 ref：quality/evidence/choice.md\n` : ''}`;
const t004ChoiceRef = (f) => { mkdirSync(join(f.task.taskPath, 'quality', 'evidence'), { recursive: true }); writeFileSync(join(f.task.taskPath, 'quality', 'evidence', 'choice.md'), '# Level choice\n'); };
const t004WriteRoute = (f, type, choice) => { writeFileSync(join(f.materials, 'decision-log.md'), t004RouteDoc(type, choice)); if (choice) t004ChoiceRef(f); };
const t004Status = (f, stage, extra = []) => status(f, ['status', '--action=begin', ...(stage ? [`--stage=${stage}`] : []), '--project=workflowhub', `--task=${f.taskId ?? taskId}`, `--task-path=${f.task.taskPath}`, ...extra]);

describe('T004 public status current_close by route', () => {
  it('ORACLE-STATUS-SURFACE: planning route reads P-01..P-08 without requiring a build-code envelope and keeps old fields', async () => {
    const f = await fixture(), before = bytes(f);
    t004WriteRoute(f, '规划任务', '规划');
    const r = t004Status(f, 'make-decision');
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const close = r.value.current_close;
    expect(close?.route_state).toMatchObject({ schema_version: 'route-state.v1', producer: 'status', route: 'planning', subroute: 'planning', stage: 'make-decision', stage_source: 'status --stage' });
    expect(Object.keys(close.domains)).toEqual(['work_progress', 'stage_quality', 'physical_delivery']);
    expect(close.route_state.items.map((item) => item.id)).toEqual(['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08']);
    expect(close.route_state.items.find((item) => item.id === 'P-07')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'T007_PLANNING_WALKTHROUGH_UNCOVERED', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(close.route_state.gaps.map((gap) => gap.code)).toEqual(expect.arrayContaining(['T007_PLANNING_WALKTHROUGH_UNCOVERED', 'T007_PLANNING_HANDOFF_UNCOVERED']));
    expect(JSON.stringify(close.route_state)).not.toMatch(/build-code-handoff-envelope|GATE_NOT_CAPTURED/);
    expect(close.domains.physical_delivery).toMatchObject({ status: 'not_started' });
    expect(close.route_state.state).not.toBe('complete');
    for (const item of close.route_state.items) expect(item.action).toMatchObject({ state: 'allowed', kind: 'read', actor: expect.any(String), object: expect.any(String), source_ref: expect.any(String), recovery_condition: expect.any(String) });
    expect(r.value.work_status).toBe('ready');
    expect(r.value.quality_status).toBe('unknown');
    expect(r.value.facts).toEqual([]);
    expect(r.value.quality).toEqual({ status: 'unknown', review_origin: 'not_run', review_result_ref: null });
    expect(bytes(f)).toEqual(before);
  });

  it('ORACLE-STATUS-SURFACE: light route reads L items, maps not_required to not_applicable, and keeps stage_quality frozen keys', async () => {
    const f = await fixture();
    t004WriteRoute(f, '普通任务', '普通');
    const r = t004Status(f, 'make-decision');
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const close = r.value.current_close;
    expect(close?.route_state).toMatchObject({ route: 'light', subroute: 'normal', stage: 'make-decision' });
    expect(close.route_state.items.map((item) => item.id)).toEqual(['L-01', 'L-02', 'L-03', 'L-04', 'L-05']);
    expect(close.route_state.items.find((item) => item.id === 'L-02')).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable', raw_result: 'not_required' });
    expect(close.route_state.items.find((item) => item.id === 'L-05')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'LIGHT_HANDOFF_UNCOVERED' })] });
    expect(close.route_state.state).not.toBe('complete');
    expect(['unknown', 'partial']).toContain(close.route_state.state);
    expect(close.domains.stage_quality).toEqual({ status: r.value.quality_status, review_origin: r.value.quality.review_origin, review_result_ref: r.value.quality.review_result_ref });
    expect(Object.keys(close.domains.stage_quality).sort()).toEqual(['review_origin', 'review_result_ref', 'status']);
    expect(r.value.quality).toEqual({ status: 'unknown', review_origin: 'not_run', review_result_ref: null });
  });

  it('ORACLE-STATUS-SURFACE: undeclared level and missing --stage are unknown routes with named gaps, never default light', async () => {
    const noLevel = await fixture();
    writeFileSync(join(noLevel.materials, 'decision-log.md'), t004RouteDoc('普通任务', null));
    const r = t004Status(noLevel, 'make-decision');
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(r.value.current_close.route_state).toMatchObject({ route: 'unknown', subroute: 'unknown', state: 'unknown', items: [] });
    expect(r.value.current_close.route_state.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'LEVEL_UNKNOWN', owner: expect.any(String), recovery_condition: expect.any(String) }), expect.objectContaining({ code: 'T002_CONTRACT_UNCOVERED', owner: 'T002 作者/合同 owner', recovery_condition: expect.any(String) })]));
    const noStage = await fixture();
    const before = bytes(noStage);
    const s = t004Status(noStage, null);
    expect(s.ok, JSON.stringify(s)).toBe(true);
    expect(s.value.current_close.route_state).toMatchObject({ route: 'unknown', subroute: 'unknown', state: 'unknown', items: [] });
    expect(s.value.current_close.route_state.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'STATUS_STAGE_MISSING', owner: 'status 调用者', recovery_condition: '带显式 --stage 重读' }), expect.objectContaining({ code: 'T002_CONTRACT_UNCOVERED' })]));
    expect(bytes(noStage)).toEqual(before);
  });

  it('ORACLE-STATUS-SURFACE: --stage differing from the last facts stage adds STATUS_STAGE_CONFLICT and never completes', async () => {
    const f = await fixture();
    t004WriteRoute(f, '普通任务', '普通');
    await writeStageRow(f.task.taskPath, { stage: 'make-decision', source: 'owned:route-conflict-row' });
    const r = t004Status(f, 'build-code');
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const state = r.value.current_close.route_state;
    expect(state.route).toBe('complex');
    expect(state.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'STATUS_STAGE_CONFLICT', owner: '任务事实写主/调用者', recovery_condition: expect.any(String) })]));
    expect(state.state).toBe('unknown');
  });

  it('ORACLE-STATUS-SURFACE: complex before build-code stays in_progress without light items; terminal route exposes C items and frozen stage_quality', async () => {
    const beforeBuild = await fixture();
    t004WriteRoute(beforeBuild, '普通任务', '复杂');
    const inProgress = t004Status(beforeBuild, 'make-decision');
    expect(inProgress.ok, JSON.stringify(inProgress)).toBe(true);
    expect(inProgress.value.current_close.route_state).toMatchObject({ route: 'complex', subroute: 'complex', state: 'in_progress', items: [] });
    expect(inProgress.value.current_close.route_state.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'COMPLEX_NOT_IN_BUILD_CODE' })]));
    expect(inProgress.value.current_close.route_state.items.some((item) => String(item.id).startsWith('L-'))).toBe(false);

    const x = await terminalFixture();
    expect(x.run(x.publish()).ok).toBe(true);
    const r = status(x.f);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const close = r.value.current_close, state = close.route_state;
    expect(state).toMatchObject({ route: 'complex', subroute: 'complex', stage: 'build-code' });
    expect(state.items.map((item) => item.id)).toEqual(['C-01', 'C-02', 'C-03', 'C-04']);
    expect(state.items.find((item) => item.id === 'C-01')).toMatchObject({ result: 'unknown', coverage: 'uncovered', gaps: [expect.objectContaining({ code: 'CONCURRENCY_CARRIER_UNCOVERED', owner: 'T009/运行 owner', recovery_condition: expect.any(String) })] });
    expect(state.items.find((item) => item.id === 'C-03')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'CLOSE_NOT_STARTED' })] });
    expect(state.items.find((item) => item.id === 'C-04')).toMatchObject({ result: 'not_applicable', coverage: 'not_applicable', raw_result: 'not_required' });
    const c02 = state.items.find((item) => item.id === 'C-02');
    expect(c02).toMatchObject({ result: 'complete' });
    expect(c02.review_ref).toEqual({ ref: x.review.ref, sha256: x.review.sha256 });
    expect(c02.source_refs).toContain(x.review.ref);
    expect(state.state).not.toBe('complete');
    const frozen = close.domains.stage_quality;
    expect(Object.keys(frozen).sort()).toEqual(['gaps', 'review_origin', 'review_result_ref', 'status', 'terminal_assessment', 'terminal_assessment_ref']);
    expect(frozen.status).toBe(r.value.quality_status);
    expect(frozen.status).toBe(r.value.quality.status);
    expect(frozen.review_origin).toBe(r.value.quality.review_origin);
    expect(frozen.review_result_ref).toBe(r.value.quality.review_result_ref);
    expect(frozen.terminal_assessment_ref).toEqual(r.value.quality.terminal_assessment_ref);
    expect(frozen.terminal_assessment).toEqual(r.value.quality.terminal_assessment);
    expect(frozen.gaps).toEqual(r.value.quality.terminal_assessment.gaps);
    expect(r.value.work_status).toBe('ready');
    expect(r.value.quality).toMatchObject({ status: 'pass', review_origin: 'conducted', review_result_ref: expect.any(String), terminal_assessment_ref: expect.any(Object) });
    for (const retired of ['completed', 'status_groups', 'product_release', 'quality_gaps', 'release_gaps', 'close_preparation_gaps', 'actionable_now', 'planning_handoff', 'next_stage']) expect(r.value).not.toHaveProperty(retired);
  });

  it('ORACLE-STATUS-SURFACE: a Phase-only review never completes C-02; only the current terminal review original counts', async () => {
    const f = await fixture();
    const ref = 'quality/reviews/2026-10-03-001-phase-review.json';
    mkdirSync(join(f.task.taskPath, 'quality/reviews'), { recursive: true });
    writeFileSync(join(f.task.taskPath, ref), JSON.stringify({ version: 'wh-review-result.v1', authoritative: false, task_id: taskId, stage: 'build-code', review_scope: 'phase', subject_kind: 'phase', review_kind: null, phase_id: null, status: 'available', provider_results: [], findings: [] }));
    await writeStageRow(f.task.taskPath, { stage: 'build-code', source: 'owned:phase-review-only', review_origin: 'conducted', review_result_ref: ref });
    const r = status(f);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const item = r.value.current_close.route_state.items.find((entry) => entry.id === 'C-02');
    expect(item).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'TERMINAL_REVIEW_MISSING', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(item.result).not.toBe('complete');
  });

  it('ORACLE-STATUS-SURFACE: replacing the terminal review reference with a Phase review keeps C-02 incomplete and keeps the original SHA', async () => {
    const x = await terminalFixture();
    const original = JSON.parse(readFileSync(join(x.f.task.taskPath, x.review.ref), 'utf8'));
    const phaseReviewBytes = Buffer.from(JSON.stringify({ ...original, review_scope: 'phase', subject_kind: 'phase' }), 'utf8');
    const phaseReviewRef = 'quality/reviews/phase-review-as-terminal.json';
    writeFileSync(join(x.f.task.taskPath, phaseReviewRef), phaseReviewBytes);
    x.raw.review = { ref: phaseReviewRef, sha256: createHash('sha256').update(phaseReviewBytes).digest('hex') };
    const ref = x.publish();
    expect(x.run(ref).ok).toBe(true);
    const r = status(x.f);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const item = r.value.current_close.route_state.items.find((entry) => entry.id === 'C-02');
    expect(item).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'TERMINAL_REVIEW_INVALID', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(item.review_ref).toEqual({ ref: x.raw.review.ref, sha256: x.raw.review.sha256 });
    expect(item.result).not.toBe('complete');
  });

  it('ORACLE-STATUS-SURFACE: light route physical action is allowed with existing authorizations, waiting after removal, allowed after restore', async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'workflowhub-status-close-')));
    roots.push(root);
    const repo = join(root, 'repo'), bare = join(root, 'origin.git'), id = 'close-route', storage = join(root, 'storage'), home = join(root, 'home');
    const worktree = join(root, `repo-${id}`), taskDir = join(storage, 'Projects', 'workflowhub', 'tasks', id);
    const branch = `task/workflowhub/${id}`, source = `specs/${id}`;
    for (const path of [repo, bare, storage, home, taskDir]) mkdirSync(path, { recursive: true });
    git(repo, ['init', '-q', '-b', 'main']); git(repo, ['config', 'user.name', 'Owned status close']); git(repo, ['config', 'user.email', 'owned@test.invalid']);
    writeFileSync(join(repo, 'README.md'), 'base\n'); git(repo, ['add', '.']); git(repo, ['commit', '-qm', 'base']);
    git(bare, ['init', '--bare', '-q']); git(repo, ['remote', 'add', 'origin', bare]); git(repo, ['push', '-q', 'origin', 'main']);
    git(repo, ['worktree', 'add', '-q', '-b', branch, worktree, 'main']);
    mkdirSync(join(worktree, source), { recursive: true });
    writeFileSync(join(worktree, source, 'decision-log.md'), t004RouteDoc('普通任务', '普通'));
    mkdirSync(join(taskDir, 'quality', 'evidence'), { recursive: true }); writeFileSync(join(taskDir, 'quality', 'evidence', 'choice.md'), '# Level choice\n');
    writeFileSync(join(worktree, source, 'spec.md'), '# Spec\n');
    git(worktree, ['add', '.']); git(worktree, ['commit', '-qm', 'materials']);
    writeFileSync(join(taskDir, 'task.json'), JSON.stringify({ schema_version: '1.0.0', project_name: 'workflowhub', task_id: id, created_at: '2026-10-20T00:00:00Z', target_repo_root: repo, record_model: 'vnext-single-write', activation_cohort: 'post' }) + '\n');
    writeFileSync(join(taskDir, 'facts.jsonl'), JSON.stringify({ task_id: id, record_kind: 'stage', stage: 'make-decision', source: 'owned-test' }) + '\n');
    const f = { root, storage, home, worktree, taskId: id, task: { taskPath: taskDir } };
    const taskJsonBefore = readFileSync(join(taskDir, 'task.json'));
    const prepared = await prepareDeliveryClosePlan({ taskDir, delivery: { remote: 'origin', target_branch: 'main', task_branch: branch, spec_source_path: source, spec_archive_path: `specs/archive/${id}` } });
    const confirmed = await confirmClosePlan({ taskDir, planRef: prepared.plan_ref, replyText: 'Owned human: approve displayed close scope' });
    await authorizeClosePlan({ taskDir, planRef: prepared.plan_ref, confirmationRef: confirmed.confirmation_ref });
    const allowed = t004Status(f, 'make-decision');
    expect(allowed.ok, JSON.stringify(allowed)).toBe(true);
    const allowedClose = allowed.value.current_close;
    expect(allowedClose.route_state).toMatchObject({ route: 'light', subroute: 'normal' });
    expect(allowedClose.domains.physical_delivery).toMatchObject({ status: 'incomplete', action: { state: 'allowed', kind: 'external' } });
    expect(allowedClose.route_state.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'complete', coverage: 'covered' });
    expect(allowedClose.route_state.actions.some((action) => action.kind === 'external' && action.state === 'allowed')).toBe(true);
    expect(allowedClose.route_state.state).not.toBe('blocked');

    const grants = readdirSync(join(taskDir, 'quality', 'evidence', 'git-authorizations')).filter((name) => /-authorize-/.test(name)).map((name) => join(taskDir, 'quality', 'evidence', 'git-authorizations', name));
    expect(grants.length).toBeGreaterThan(0);
    const saved = grants.map((path) => [path, readFileSync(path)]);
    for (const path of grants) rmSync(path);
    const waiting = t004Status(f, 'make-decision');
    expect(waiting.ok, JSON.stringify(waiting)).toBe(true);
    const waitingClose = waiting.value.current_close;
    expect(waitingClose.domains.physical_delivery.action).toMatchObject({ state: 'waiting' });
    expect(waitingClose.domains.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'AUTHORIZATION_MISSING', owner: expect.any(String), recovery_condition: expect.any(String) })]));
    expect(waitingClose.route_state.state).toBe('blocked');
    expect(waitingClose.route_state.items.find((item) => item.id === 'L-04')).toMatchObject({ result: 'missing' });
    for (const [path, body] of saved) writeFileSync(path, body);
    const restored = t004Status(f, 'make-decision');
    expect(restored.ok, JSON.stringify(restored)).toBe(true);
    expect(restored.value.current_close.domains.physical_delivery.action.state).toBe('allowed');
    expect(restored.value.current_close.route_state.state).not.toBe('blocked');
    expect(restored.value.quality).toEqual(allowed.value.quality);
    // Same snapshot + same plan default across both entries; later HEAD edits
    // on the same confirmation/branch must be waiting with a named reason.
    const stageSource = readFileSync(new URL('../../tools/cli/stage-runtime.mjs', import.meta.url), 'utf8');
    expect((stageSource.match(/readActionAuthorization\s*\(/g) ?? []).length).toBe(1);
    expect(stageSource).toMatch(/physicalInput\?\.action_originals/);
    const physicalAction = restored.value.current_close.domains.physical_delivery.action;
    const routeAction = restored.value.current_close.route_state.actions.find((action) => action.kind === 'external' && action.state === 'allowed' && action.actor === physicalAction.actor && action.object === physicalAction.object && action.source_ref === physicalAction.source_ref);
    expect(routeAction).toMatchObject({ state: physicalAction.state, actor: physicalAction.actor, object: physicalAction.object, source_ref: physicalAction.source_ref, recovery_condition: physicalAction.recovery_condition, gaps: physicalAction.gaps });
    const defaultClose = await taskCloseMain(['status', '--project=workflowhub', `--task=${id}`, `--task-path=${taskDir}`], { cwd: worktree });
    expect(defaultClose.physical_input.plan_ref).toBe(prepared.plan_ref);
    expect(defaultClose.physical_delivery).toMatchObject({ status: restored.value.current_close.domains.physical_delivery.status, action: physicalAction });
    const changedHead = grants.map((path) => [path, readFileSync(path, 'utf8')]).map(([path, body]) => [path, body.replace(/"head": "[a-f0-9]+"/, `"head": "${'f'.repeat(40)}"`)]);
    for (const [path, body] of changedHead) writeFileSync(path, body);
    const headWaiting = t004Status(f, 'make-decision');
    expect(headWaiting.ok, JSON.stringify(headWaiting)).toBe(true);
    expect(headWaiting.value.current_close.domains.physical_delivery.action).toMatchObject({ state: 'waiting' });
    expect(headWaiting.value.current_close.domains.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'AUTHORIZATION_HEAD_MISMATCH', owner: expect.any(String), recovery_condition: expect.any(String) })]));
    const headClose = await taskCloseMain(['status', '--project=workflowhub', `--task=${id}`, `--task-path=${taskDir}`], { cwd: worktree });
    expect(headClose.physical_delivery.action).toMatchObject({ state: 'waiting' });
    expect(headClose.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'AUTHORIZATION_HEAD_MISMATCH' })]));
    // OCR-032-12 / STD-R-09: the derived task-branch push grant (push-task) is
    // its own scope. Removing it must leave L-04 and the physical action
    // waiting; folding it into target push would hide the missing grant.
    const pushGrants = saved.filter(([path]) => JSON.parse(readFileSync(path, 'utf8')).operation === 'push');
    expect(pushGrants.length).toBe(2);
    const taskPush = pushGrants.find(([path]) => JSON.parse(readFileSync(path, 'utf8')).branch === prepared.plan.task_branch);
    expect(taskPush).toBeTruthy();
    rmSync(taskPush[0]);
    const narrowed = t004Status(f, 'make-decision');
    expect(narrowed.ok, JSON.stringify(narrowed)).toBe(true);
    const narrowedClose = narrowed.value.current_close;
    const narrowedL04 = narrowedClose.route_state.items.find((item) => item.id === 'L-04');
    expect(narrowedL04.result).not.toBe('complete');
    expect(narrowedL04.action.state).toBe('waiting');
    expect(narrowedL04.action.state).toBe(narrowedClose.domains.physical_delivery.action.state);
    expect(narrowedClose.domains.physical_delivery.action.gaps).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'AUTHORIZATION_NARROWED', message: expect.stringContaining('push-task') })]));
    writeFileSync(taskPush[0], taskPush[1]);
    // SPEC-R-06 P1 side: source_refs are portable relative originals/symbol refs.
    for (const item of restored.value.current_close.route_state.items) for (const ref of item.source_refs) {
      expect(ref.startsWith('/'), ref).toBe(false);
      expect(ref.endsWith('/'), ref).toBe(false);
    }
    for (const ref of restored.value.current_close.route_state.source_refs) {
      expect(ref.startsWith('/'), ref).toBe(false);
      expect(ref.endsWith('/'), ref).toBe(false);
    }
    // SPEC-R-06 action sources: route/physical actions use task-relative,
    // locatable refs; no host absolute path is exposed on the read face.
    for (const action of restored.value.current_close.route_state.actions) {
      if (typeof action.source_ref === 'string') {
        expect(action.source_ref.startsWith('/'), action.source_ref).toBe(false);
      }
    }
    for (const item of restored.value.current_close.route_state.items) {
      if (item.action && typeof item.action.source_ref === 'string') {
        expect(item.action.source_ref.startsWith('/'), item.action.source_ref).toBe(false);
      }
    }
    const physicalActionSource = restored.value.current_close.domains.physical_delivery.action.source_ref;
    expect(physicalActionSource.startsWith('/')).toBe(false);
    expect(existsSync(join(taskDir, physicalActionSource))).toBe(true);
    for (const [path, body] of saved) writeFileSync(path, body);
    expect(readFileSync(join(taskDir, 'task.json'))).toEqual(taskJsonBefore);
  });

  it('ORACLE-STATUS-SURFACE: C-02 compares the published terminal review sha256, not only its ref', async () => {
    const x = await terminalFixture();
    expect(x.run(x.publish()).ok).toBe(true);
    const factsPath = join(x.f.task.taskPath, 'facts.jsonl');
    const lines = readFileSync(factsPath, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    const row = lines.find((entry) => entry.record_kind === 'stage' && entry.stage === 'build-code' && entry.terminal_assessment_ref);
    expect(row).toBeTruthy();
    row.review_origin = 'conducted';
    row.review_result_ref = { ref: x.review.ref, sha256: '0'.repeat(64) };
    writeFileSync(factsPath, lines.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
    const r = status(x.f);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const c02 = r.value.current_close.route_state.items.find((entry) => entry.id === 'C-02');
    expect(c02).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'TERMINAL_REVIEW_SHA_MISMATCH', owner: expect.any(String), recovery_condition: expect.any(String) })] });
    expect(c02.review_ref).toEqual({ ref: x.review.ref, sha256: x.review.sha256 });
    row.review_result_ref = { ref: x.review.ref };
    writeFileSync(factsPath, lines.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
    const missing = status(x.f);
    expect(missing.ok).toBe(true);
    expect(missing.value.current_close.route_state.items.find((entry) => entry.id === 'C-02')).toMatchObject({ result: 'missing', gaps: [expect.objectContaining({ code: 'TERMINAL_REVIEW_SHA_MISSING' })] });
  });
});
