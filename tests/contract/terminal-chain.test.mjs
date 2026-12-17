import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import * as policy from '../../runtime/review/review-policy.mjs';
import * as conclusion from '../../runtime/review/canonical-review-result.mjs';
import * as materials from '../../skills/wh-review/scripts/review-materials.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
import {buildCodePackages} from '../support/workflow-methods.mjs';
import {consumerTraceGaps,evaluateRing} from '../../runtime/task/final-chain.mjs';
const packages=buildCodePackages();

describe('terminal chain',()=>{
 for (const pkg of packages.filter(p=>p.split)) it(pkg.dir+' rejects a detached or unpackaged terminal method',()=>{
   const file='references/terminal-detail.md', anchor='最后-phase终末承接';
   const step=pkg.step(10);
   expect(()=>pkg.linked(step.replaceAll(file+'#'+anchor,file+'#absent'),file,anchor)).toThrow('missing link');
   expect(()=>pkg.linked('[detached](references/not-shipped.md#x)','references/not-shipped.md','x')).toThrow('undeclared method');
 });
 it('registers terminal without changing phase and legacy identities',()=>{expect(policy.assertReviewIdentity({stage:'build-code',review_scope:'terminal'}).reviewScope).toBe('terminal');expect(policy.assertReviewIdentity({stage:'build-code'}).reviewScope).toBe(null);expect(()=>policy.assertReviewIdentity({stage:'verify-code'})).toThrow(/unknown review stage/);expect(()=>policy.assertReviewIdentity({stage:'verify-code',review_scope:'terminal'})).toThrow();});
 it('derives mode from identity',()=>{expect(policy.requiredReviewMode({stage:'build-code',review_scope:'terminal'})).toBe('single_round');expect(policy.requiredReviewMode({stage:'build-code',review_scope:'phase'})).toBe('full_only');expect(()=>policy.requiredReviewMode({stage:'verify-code'})).toThrow(/unknown review stage/);});
 it('selects all terminal delivery paths and preserves phase/legacy selection',()=>{const sections=[{path:'runtime/a.mjs'},{path:'docs/method.md'},{path:'tests/a.test.mjs'}];expect([...materials.selectTerminalDiffPaths(sections,'build-code','terminal')]).toEqual(sections.map(x=>x.path));expect(materials.selectTerminalDiffPaths(sections,'build-code','phase')).toBe(null);expect(materials.selectVerifyCodeDiffPaths(sections,'build-code')).toBe(null);});
 it('keeps host conclusion semantics and alias',()=>{expect(conclusion.deriveTerminalConclusion).toBe(conclusion.deriveVerifyCodeConclusion);expect(conclusion.deriveTerminalConclusion({status:'available',provider_results:[{provider:'owned',status:'completed',parse_outcome:'ok'}],findings:[]})).toMatchObject({conclusion:'inconclusive',coverage:{providers_completed:1,providers_failed:0}});});
 it('registers matrix and all three schema surfaces',()=>{const matrix=json('runtime/review/stage-materials.json');expect(matrix.surfaces['build-code/terminal'].contract).toBe(matrix.surfaces['build-code/phase'].contract);expect(policy.reviewRuleFor('build-code',null,'terminal')).toEqual({"source_bundle":"diff","required":["changed_files","implementation_assessment","test_context","open_risks","review_instructions","risk_acceptances","authorized_risk_finding_ids"],"optional":["approved_spec","architect_assessment","context_map","acceptance_criteria","acceptance_evidence","evidence_map","final_test_summary","quality_verify","requirement_replay","raw_requirement","intent_translation","principle_check","intent_reconciliation","execution_files","test_evidence"],"generated":["review_instructions"],"forbidden":[]});for(const name of ['attempt','result'])expect(json(`runtime/review/schemas/${name}.schema.json`).properties.review_scope.enum).toContain('terminal');expect(json('runtime/review/schemas/stage-materials.schema.json').properties.surfaces.required).toContain('build-code/terminal');});
 for (const pkg of packages) it(pkg.dir+' carries sixteen complete responsibilities, nine ordered segments and final report',()=>{const body=pkg.terminal();for(let i=1;i<=16;i++)expect(body).toMatch(new RegExp('\\| RP-'+String(i).padStart(2,'0')+'[^\\n]+\\|[^\\n]+\\|[^\\n]+\\|[^\\n]+\\|'));const segments=['冻结实现','spec-analyze','AC/证据对账表','终末独立审查','修 finding 并定向复验','测试充分性与验收对象','UI/浏览器终验','最终 AC 对账和报告','norm-sync/reflection/成本/页面'];const start=body.indexOf('## 最后 Phase：终末承接');expect(start).toBe(0);let last=start;for(const [i,s]of segments.entries()){const pos=body.indexOf(`${i+1}. ${s}`,last);expect(pos).toBeGreaterThan(last);last=pos;}const checkFirstJudgment = value => { expect(value).toContain('最后 Phase 对账沿途结论；仅 AC-BOUND-001/002 因依赖完整最终字节，在此作最终边界首次独立判定。'); expect(value).toContain('业务、实现与效果 AC 的首次结论仍按 spec 正文归属承接 Phase'); expect(value).toContain('其余 AC 不得延期'); }; checkFirstJudgment(body); for (const [before, after] of [['AC-BOUND-001/002 因依赖完整最终字节', 'AC-BOUND-001/002/AC-MERGE-001 因依赖完整最终字节'], ['其余 AC 不得延期', '其余 AC 可延期']]) { const mutant = body.replace(before, after); expect(mutant).not.toBe(body); expect(() => checkFirstJudgment(mutant)).toThrow(); }expect(body).toContain('保存一个不可变普通 final-report 原件');expect(body).toContain('stage-handoff 仍归 caller');});
 it('preserves full terminal contract in build contract and phase boundary',()=>{const body=read('skills/wh-review/contracts/build-code-phase.md')+read('skills/wh-review/contracts/build-code-terminal.md');for(const term of ['material_coverage','read_confirmed','discarded_facts','implementation_assessment','test_context','open_risks','1.12.9','root_cause','single_round','整份交付 diff'])expect(body).toContain(term);expect(body).toContain('本 Phase');});
});

import {mkdtempSync,mkdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {afterEach} from 'vitest';
import Ajv2020 from 'ajv/dist/2020.js';
import {createTask} from '../../runtime/task/task-handle.mjs';
import {recordSimpleReviewRequest} from '../../runtime/review/review-record-route.mjs';
import {resolveTrustedOcrRoute,isCandidateOcrReviewRequest} from '../../runtime/review/ocr-delegation-adapter.mjs';
const temporary=[];afterEach(()=>{while(temporary.length)rmSync(temporary.pop(),{recursive:true,force:true});});
function temporaryRoot(){const r=realpathSync(mkdtempSync(join(tmpdir(),'terminal-chain-owned-')));temporary.push(r);return r;}
const resultSchema=JSON.parse(read("runtime/review/schemas/result.schema.json"));
const validateResult=new Ajv2020({allErrors:true,strict:true,strictRequired:false,formats:{"date-time":true}}).compile(resultSchema);
const terminalMaterials=()=>({changed_files:['src/first.mjs','src/last.mjs'],acceptance_criteria:'AC-OWNED-1: first route works\nAC-OWNED-2: last route works',implementation_assessment:'Owned implementation of both consumer routes',test_context:'Owned fake transport; no real provider called',open_risks:'No external effects observed'});
describe('terminal production seams',()=>{
 it('routes terminal identity through the terminal contract and phase through code-phase',()=>{const routes={stages:{'code-phase':{initial:['codex/owned']},terminal:{initial:['codex/owned']}}};expect(resolveTrustedOcrRoute(routes,'build-code',null,null,'terminal')).toEqual({initial:['codex/owned'],mode:'single_round'});expect(resolveTrustedOcrRoute(routes,'build-code',null,null,'phase')).toEqual({initial:['codex/owned'],mode:'full_only'});expect(resolveTrustedOcrRoute(routes,'build-code',null,null,'integration').mode).toBe('full_only');expect(resolveTrustedOcrRoute(routes,'verify-code',null,null,null)).toBeNull();expect(isCandidateOcrReviewRequest({candidate_experiment:true,stage:'build-code',review_scope:'terminal'})).toBe(true);expect(resolveTrustedOcrRoute({stages:{'code-phase':{initial:['codex/owned']}}},'build-code',null,null,'terminal')).toBeNull();});
 it('delivers both earlier and final Phase diff with terminal contract and manifest',()=>{const r=temporaryRoot(),diff='diff --git a/src/first.mjs b/src/first.mjs\n--- a/src/first.mjs\n+++ b/src/first.mjs\n@@ -1 +1 @@\n-old first\n+new first\ndiff --git a/src/last.mjs b/src/last.mjs\n--- a/src/last.mjs\n+++ b/src/last.mjs\n@@ -1 +1 @@\n-old last\n+new last\n';writeFileSync(join(r,'delivery.diff'),diff);const input={attachmentRoot:r,stage:'build-code',reviewScope:'terminal',materials:terminalMaterials(),source:{diffPath:join(r,'delivery.diff'),baseCommit:'a'.repeat(40),capturedHead:'b'.repeat(40)}};const packet=materials.buildReviewMaterials(input);try{expect(readFileSync(join(packet.bundleRoot,'changes.diff'),'utf8')).toBe(diff);expect(JSON.parse(readFileSync(join(packet.bundleRoot,'manifest.json'),'utf8'))).toMatchObject({stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null});expect(JSON.parse(readFileSync(join(packet.bundleRoot,'source.json'),'utf8'))).toMatchObject({baseline_commit:'a'.repeat(40),captured_head:'b'.repeat(40)});expect(readFileSync(join(packet.bundleRoot,'contracts/build-code.md'),'utf8')).toContain('review_scope=terminal');expect(readFileSync(join(packet.bundleRoot,'review-instructions.md'),'utf8')).toContain('entire delivery diff');expect(readFileSync(join(packet.bundleRoot,'requirements/acceptance_criteria.md'),'utf8')).toContain('AC-OWNED-2');}finally{packet.dispose();}for(const override of [{phaseId:'P8'},{source:null},{surface:'document'}])expect(()=>materials.buildReviewMaterials({...input,...override})).toThrow(/terminal requires/);});
 it('records terminal worktree conclusion and rejects identity and missing result fields',async()=>{const r=temporaryRoot(),repo=join(r,'repo');mkdirSync(repo);const task=await createTask({storageRoot:r,manifest:{schema_version:'1.0.0',project_name:'workflowhub',task_id:randomUUID(),created_at:'2026-10-27T00:00:00Z',target_repo_root:repo,activation_cohort:'post',record_model:'vnext-single-write',execution_mode:'per_invocation',issue_ids:[],inputs:{}}});const request={stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null,surface:'code',materials:terminalMaterials()};const result=await recordSimpleReviewRequest({taskDir:task.taskPath,request,runRound:async received=>{expect(received).toMatchObject({subject_kind:'worktree',phase_id:null});return{status:'unavailable',provider_results:[],findings:[],error:{code:'OWNED_OFFLINE',message:'Owned offline failure'}};}});const value=JSON.parse(task.readRecord(result.result_ref));expect(value).toMatchObject({review_scope:'terminal',subject_kind:'worktree',phase_id:null,conclusion:'inconclusive',coverage:{providers_completed:0,providers_failed:0}});expect(validateResult(value)).toBe(true);for(const key of ['conclusion','coverage']){const bad=structuredClone(value);delete bad[key];expect(validateResult(bad)).toBe(false);}for(const extra of [{phase_id:'P8'},{subject_kind:'phase'}])await expect(recordSimpleReviewRequest({taskDir:task.taskPath,request:{...request,...extra},runRound:async()=>{throw new Error('must not dispatch');}})).rejects.toMatchObject({code:'REVIEW_SUBJECT_INVALID'});});
 it('UNIT-SCHEMA real author declarations and runtime identities agree while unknown and malformed units remain closed',()=>{
    const validate=new Ajv2020({allErrors:true,strict:false}).compile(json('runtime/review/schemas/stage-materials.schema.json')),matrix=json('runtime/review/stage-materials.json');
    expect(validate(matrix),JSON.stringify(validate.errors)).toBe(true);
    for(const [unit,stage,kind,track]of [['card','make-decision',null,'detail'],['task-maker','build-prd','build_prd',null],['spec-prd','build-prd','build_prd',null],['spec-maker','make-decision',null,'detail']]){
      const resolved=policy.reviewUnitFromInput({stage,review_kind:kind,review_track:track,materials:{unit}});
      expect(resolved.surface).toBe(matrix.units[unit].surface);expect(resolved.rule).toEqual(matrix.units[unit]);
    }
    for(const retired of ['decision-maker','phase-maker','spec-specify','spec-plan'])expect(matrix.units).not.toHaveProperty(retired);
    const mutations=[m=>{m.units.unknown=structuredClone(m.units.card)},m=>{delete m.units['spec-maker']},m=>{m.units['card'].undeclared_resume=true},m=>{delete m.units['run-phase'].stages},m=>{m.units['card'].stages=['future-stage']},m=>{m.units['spec-maker'].stages=['build-plan']},m=>{m.units['spec-maker'].artifact_shape='card'},m=>{m.units['run-phase'].bulk_materials=['phase_authorities']},m=>{delete m.units['spec-prd'].artifact_shape}];
    for(const mutate of mutations){const bad=structuredClone(matrix);mutate(bad);expect(validate(bad),JSON.stringify(bad.units)).toBe(false);}
  });
 it('validates matrix pairing and terminal attempt identity using real schema',()=>{const ajv=new Ajv2020({strict:false,formats:{'date-time':true}}),matrix=ajv.compile(json('runtime/review/schemas/stage-materials.schema.json')),attempt=ajv.compile(json('runtime/review/schemas/attempt.schema.json'));const m=json('runtime/review/stage-materials.json');expect(matrix(m)).toBe(true);for(const target of ['surface','profile']){const bad=structuredClone(m);if(target==='surface')delete bad.surfaces['build-code/terminal'];else delete bad.stages['build-code'].profiles.terminal;expect(matrix(bad)).toBe(false);}const fixture={version:'wh-review-attempt.v1',attempt_id:'owned',task_id:'owned',stage:'build-code',review_track:null,review_scope:'terminal',subject_kind:'worktree',phase_id:null,source:{target_commit:'a'.repeat(40),base_commit:'b'.repeat(40),base_tree:'c'.repeat(40),captured_head:'d'.repeat(40)},snapshot_tree:'c'.repeat(40),material_id:'e'.repeat(64),provider_attempts:[],terminal_status:'unavailable',error:{code:'OWNED_OFFLINE',message:'Owned offline failure'}};expect(attempt(fixture),JSON.stringify(attempt.errors)).toBe(true);for(const patch of [{subject_kind:'phase'},{phase_id:'P8'},{stage:'verify-code'}])expect(attempt({...fixture,...patch})).toBe(false);});
});

import {pathToFileURL} from 'node:url';
it('kills a controlled terminal mode behavior mutant and restores the legal result',async()=>{const original=read('runtime/review/review-policy.mjs'),legal=policy.requiredReviewMode({stage:'build-code',review_scope:'terminal'});expect(legal).toBe('single_round');const changed=original.replace('identity.reviewScope === TERMINAL_REVIEW_SCOPE','identity.reviewScope !== TERMINAL_REVIEW_SCOPE');expect(changed).not.toBe(original);const mutant=changed.replace('"../stage/stage-registry.mjs"',JSON.stringify(new URL('../../runtime/stage/stage-registry.mjs',import.meta.url).href)).replace('"./stage-materials.json"',JSON.stringify(new URL('../../runtime/review/stage-materials.json',import.meta.url).href));const path=join(temporaryRoot(),'owned-mode-mutant.mjs');writeFileSync(path,mutant);const loaded=await import(/* @vite-ignore */ pathToFileURL(path).href);expect(()=>expect(loaded.requiredReviewMode({stage:'build-code',review_scope:'terminal'})).toBe('single_round')).toThrow();expect(read('runtime/review/review-policy.mjs')).toBe(original);expect(policy.requiredReviewMode({stage:'build-code',review_scope:'terminal'})).toBe('single_round');});
for (const pkg of packages) it(pkg.dir+' keeps each responsibility tied to its original acceptance and evidence obligations',()=>{const body=pkg.terminal();const expectations=[['RP-01','规范源读回','owner/consumer','unknown'],['RP-02','base/head','captureCommand','疑点有 owner'],['RP-03','已跑、未跑、失败','覆盖率限制','incomplete/unavailable'],['RP-04','blame/log','竞争假设','原决定'],['RP-05','原始需求','物理Phase','每一环实际打开'],['RP-06','single_round','每路终态/失败原件','整份交付 diff'],['RP-07','迟到 finding','失败不被成功路漂白','各终态'],['RP-08','path/cwd/argv/exit','削弱清单','owner'],['RP-09','business_effect','semantic_test_adequacy','code_review'],['RP-10','checkAcceptanceObject','exit 0','exit 1/2'],['RP-11','8 值档位','具名 ref','不补签'],['RP-12','accepted_risk','用户真实决定','不改写原 review'],['RP-13','受影响集合','command/exit/raw','不重派第二次'],['RP-14','console','a11y','未观察'],['RP-15','原始结论','未闭环 case','仅 AC-BOUND-001/002 在最终边界首判，其余引用各 Phase 原首判'],['RP-16','成本同窗口只记一次','norm-sync','skipped']];for(const [id,...terms]of expectations){const row=body.split('\n').find(line=>line.startsWith(`| ${id} `));expect(row,id).toBeDefined();for(const term of terms)expect(row,`${id}: ${term}`).toContain(term);}});

import {execFileSync} from 'node:child_process';
it('packs the task baseline to frozen head across two real fixture commits',()=>{
 const r=temporaryRoot(),repo=join(r,'owned-repo');mkdirSync(repo);const env={...process.env};for(const key of Object.keys(env))if(key.startsWith('GIT_'))delete env[key];
 const git=(...argv)=>execFileSync('git',argv,{cwd:repo,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 git('init','-q');git('config','user.name','Owned terminal fixture');git('config','user.email','terminal@test.invalid');
 writeFileSync(join(repo,'first.mjs'),'export const first = 0;\n');writeFileSync(join(repo,'last.mjs'),'export const last = 0;\n');git('add','.');git('commit','-qm','owned baseline');const baseline=git('rev-parse','HEAD');
 writeFileSync(join(repo,'first.mjs'),'export const first = 1;\n');git('add','first.mjs');git('commit','-qm','owned first Phase');
 writeFileSync(join(repo,'last.mjs'),'export const last = 2;\n');git('add','last.mjs');git('commit','-qm','owned last Phase');const frozen=git('rev-parse','HEAD');
 const diff=git('diff',baseline,frozen)+'\n',diffPath=join(r,'task-delivery.diff');writeFileSync(diffPath,diff);
 const packet=materials.buildReviewMaterials({attachmentRoot:r,stage:'build-code',reviewScope:'terminal',materials:terminalMaterials(),source:{diffPath,baseCommit:baseline,capturedHead:frozen}});
 console.info(JSON.stringify({kind:'owned_terminal_materials_invocation',stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null,base_commit:baseline,captured_head:frozen,diff_path:diffPath,fixture_only:true,provider_dispatched:false}));
 try{const delivered=readFileSync(join(packet.bundleRoot,'changes.diff'),'utf8');expect(delivered).toBe(diff);expect(delivered).toContain('+export const first = 1;');expect(delivered).toContain('+export const last = 2;');expect(JSON.parse(readFileSync(join(packet.bundleRoot,'source.json'),'utf8'))).toMatchObject({baseline_commit:baseline,captured_head:frozen});}finally{packet.dispose();}
});
it('preserves all terminal paths and patch bytes through large diff sharding',()=>{
 const r=temporaryRoot(),paths=['src/first.mjs','docs/final.md'],diff=paths.map((p,i)=>`diff --git a/${p} b/${p}\n--- a/${p}\n+++ b/${p}\n@@ -0,0 +1 @@\n+${String(i).repeat(170000)}\n`).join(''),diffPath=join(r,'large.diff');writeFileSync(diffPath,diff);
 const packet=materials.buildReviewMaterials({attachmentRoot:r,stage:'build-code',reviewScope:'terminal',materials:terminalMaterials(),source:{diffPath,baseCommit:'a'.repeat(40),capturedHead:'b'.repeat(40)}});
 try{const index=JSON.parse(readFileSync(join(packet.bundleRoot,'diff-index.json'),'utf8'));expect(index.changes.map(x=>x.path)).toEqual(paths);const bytes=index.changes.flatMap(x=>x.shards.map(s=>readFileSync(join(packet.bundleRoot,s.ref),'utf8'))).join('');expect(bytes).toBe(diff);}finally{packet.dispose();}
});

for (const pkg of packages) it(pkg.dir+' rejects method variants that lose the single immutable report contract',()=>{
 const body=pkg.terminal();
 const obligations=[
  '经认证 task.appendRecord 保存一个不可变普通 final-report 原件',
  '纯 JSON，或 Markdown 内唯一机验 JSON 数据段；扩展名与实际内容一致，含人读六项结论，以实际 ref 为准',
  '不要求双格式或双报告，同字节复用',
  '逐 AC 档位与原件 ref',
  '缺口不得写成完成',
  'stage-handoff 仍归 caller',
  '第9段保存成本、页面、交付等实际后置独立事实与十环检查报告，不机械生成第二份整体 final-report',
  '仅整体报告有实质内容错误时，沿既有递增命名保存修订的新不可变原件并保留旧件'
 ];
 const check=text=>{for(const obligation of obligations)expect(text).toContain(obligation);expect(text).not.toContain('第9段补充保存新报告原件');};
 check(body);
 const mutations=[
  ['经认证 task.appendRecord','未经认证直接写文件'],
  ['保存一个不可变普通 final-report 原件','保存可覆盖的普通 stage-handoff 原件'],
  ['纯 JSON，或 Markdown 内唯一机验 JSON 数据段','纯 JSON，且 Markdown 内唯一机验 JSON 数据段'],
  ['唯一机验 JSON 数据段','多个机验 JSON 数据段'],
  ['唯一机验 JSON 数据段','普通人读段落'],
  ['扩展名与实际内容一致','扩展名任意'],
  ['含人读六项结论','只含机器计数'],
  ['不要求双格式或双报告','必须双格式和双报告'],
  ['同字节复用','同字节另写副本'],
  ['逐 AC 档位与原件 ref','只有汇总计数'],
  ['缺口不得写成完成','缺口也写完成'],
  ['stage-handoff 仍归 caller','stage-handoff 改由 build-code 产出'],
  ['实际后置独立事实与十环检查报告','更新整体报告正文'],
  ['不机械生成第二份整体 final-report','机械生成第二份整体 final-report'],
  ['仅整体报告有实质内容错误时','每次后置事实变化时'],
  ['保存修订的新不可变原件并保留旧件','覆写原报告并删除旧件']
 ];
 for(const [before,after]of mutations){const mutant=body.replace(before,after);expect(mutant).not.toBe(body);expect(()=>check(mutant)).toThrow();}
 expect(()=>check(body+'\n第9段补充保存新报告原件，不覆写旧报告。')).toThrow();
});

function lowRiskReview(scope='terminal') {
 return {identity:{stage:'build-code',review_scope:scope},risks:{permissionsSecurity:'none',dataMigrationIrreversible:'none',sharedStateConcurrency:'none',publicContractCriticalPath:'none',realExternalDependency:'none'},scope:{singleModule:true,knownDirectConsumers:true},readings:{paths:{status:'read',raw:'runtime/review/review-policy.mjs'},impact:{status:'read',raw:'the existing configured reviewer consumes the identity'},size:{status:'read',raw:'1\t1\truntime/review/review-policy.mjs'}}};
}
describe('P8 four known review roots',()=>{
 it.each(['major','blocking'])('rejects false passing terminal result for %s findings while accepting the producer conclusion',severity=>{
  const findings=[{provider:'owned',severity,path:'owned.mjs',line:1,issue:'Owned concrete issue',recommendation:'Repair owned defect',root_cause:'Owned missing condition',evidence_kind:'direct',evidence:'Owned source branch'}];
  const derived=conclusion.deriveTerminalConclusion({status:'available',provider_results:[{provider:'owned',status:'completed',parse_outcome:'ok'}],findings});
  const value={version:'wh-review-result.v1',task_id:'owned',stage:'build-code',review_scope:'terminal',subject_kind:'worktree',phase_id:null,status:'available',provider_results:[],findings,...derived};
  expect(validateResult(value)).toBe(true);
  for(const falseConclusion of ['pass','pass_with_findings'])expect(validateResult({...value,conclusion:falseConclusion})).toBe(false);
 });
 it('preserves the exact legacy invalid-input diagnostic and same function alias',()=>{
  expect(conclusion.deriveVerifyCodeConclusion).toBe(conclusion.deriveTerminalConclusion);
  expect(()=>conclusion.deriveVerifyCodeConclusion({})).toThrow('REVIEW_EVIDENCE_INVALID: verify-code conclusion input is invalid');
 });
 it('selects an independent reviewer for a low-risk terminal without changing low-risk Phase selection',()=>{
  expect(policy.reviewTierFor(lowRiskReview())).toBe(policy.REVIEW_EXECUTORS.independent);
  expect(policy.reviewTierFor(lowRiskReview('phase'))).toBe(policy.REVIEW_EXECUTORS.independent);
  const risky=lowRiskReview();risky.risks.publicContractCriticalPath='present';
  expect(policy.reviewTierFor(risky)).toBe(policy.REVIEW_EXECUTORS.external);
 });
 it('binds normal/small cross-package ACs to the last real consumer Phase and aggregates Phase reviews without a tree-wide terminal',()=>{
  for(const pkg of packages){
    const body=pkg.terminal();
    expect(body).toContain('不再跑整树终末代码审查');
    expect(body).toContain('最后真实消费者 Phase');
    expect(body).toContain('集成首验');
    expect(body).toContain('AC-BOUND-001/002');
    expect(body).toContain('各 Phase 四态处置聚合');
    expect(body).toContain('accepted_risk 须绑定该 finding 的真实用户决定');
    expect(body).toContain('needs_human 不得关闭');
  }
  for(const file of ['workflows/build-code/SKILL.md','docs/standard-workflow.md']){
    const text=read(file);
    expect(text,file).toMatch(/不再跑整树终末(?:代码)?审查|取消整树终末审|不跑整树终末代码审查/);
    expect(text,file).toContain('最后真实消费者 Phase');
    expect(text,file).toContain('AC-BOUND-001/002');
  }
  const step10=packages[0].steps.steps.find(step=>step.step_id===10).observable_result;
  expect(step10).toContain('聚合各 Phase 结论');
  expect(step10).toContain('最后真实消费者 Phase');
  expect(step10).toContain('不跑整树终末代码审查');
 });
 it('accepts the required independent terminal narrative and rejects an external substitute',()=>{
  const record={input:lowRiskReview(),executor:policy.REVIEW_EXECUTORS.independent,status:'completed',source:{dispatch_identity:'owned-agent',context_isolation:'none'}};
  expect(policy.assertReviewTierRecord(record)).toBe(record);
  expect(()=>policy.assertReviewTierRecord({...record,executor:policy.REVIEW_EXECUTORS.external,source:{route:'owned/offline-terminal',provider_refs:['owned-provider-original']},provider_results:[{provider:'owned',status:'completed'}]})).toThrow();
 });
 it('does not put a path-selection filter in complete diff presentation',()=>{
  const source=read('skills/wh-review/scripts/review-materials.mjs'),start=source.indexOf('function writeReviewDiff('),end=source.indexOf('export function buildReviewMaterials',start);
  const presentation=source.slice(start,end);expect(presentation).not.toContain('terminalPaths');expect(presentation).not.toMatch(/selectTerminalDiffPaths\(/);
 });
});

describe('consumer-Phase binding and per-Phase aggregate ring 9',()=>{
 it('requires an explicit consumer marker for cross-package ACs and rejects a non-last or unknown consumer Phase',()=>{
  const row=phase_task=>({source:'R-1',fr_ac:'AC-1',phase_task,oracle:'ORACLE-1'});
  expect(consumerTraceGaps([row('P1/T001, P2/T002')],['P1','P2']).join('\n')).toContain('无消费者承接');
  expect(consumerTraceGaps([row('p1/T001, p2/T002')],['P1','P2']).join('\n')).toContain('无消费者承接');
  expect(consumerTraceGaps([row('p1/T001, p2/T002（消费者）')],['P1','P2'])).toEqual([]);
  expect(consumerTraceGaps([{...row('P1/T001, P2/T002'),consumer:'p2'}],['P1','P2'])).toEqual([]);
  for(const phase_task of ['P1/T001, P2/T002（消费者）','P1/T001, P2/T002 (consumer)','P1/T001, P2/T002 [consumer]','P1/T001, P2/T002 consumer=P2','P1/T001, P2/T002 消费者=P2']){
   expect(consumerTraceGaps([row(phase_task)],['P1','P2']),phase_task).toEqual([]);
  }
  expect(consumerTraceGaps([{...row('P1/T001, P2/T002'),consumer:'P2'}],['P1','P2'])).toEqual([]);
  expect(consumerTraceGaps([row('P1/T001（消费者）, P2/T002')],['P1','P2']).length).toBeGreaterThan(0);
  expect(consumerTraceGaps([row('P1/T001, P3/T003（消费者）')],['P1','P2']).length).toBeGreaterThan(0);
  expect(consumerTraceGaps([row('P1/T001')],['P1','P2'])).toEqual([]);
 });
 const aggregateRing=extra=>({ref:'quality/reviews/2026-12-18-002-build-code-phase-p2.json',evidence_type:'file_sha256',sha256:'b'.repeat(64),verified:true,readable:true,
  task_id:'owned-p9',stage:'build-code',review_scope:'phase-aggregate',phase_id:null,review_kind:null,surface:'code',
  independent:true,current_scope:true,final:true,phase_reviews_verified:true,
  providers:[{provider:'codex/owned',status:'completed',parse_outcome:'ok',raw_ref:'owned.output',readable:true}],
  material_coverage:[{provider:'codex/owned',read:['owned.mjs'],unread:[],undetermined:[]}],...extra});
 it.each(['normal','small'])('completes %s ring 9 from verified Phase reviews without a terminal review, and blocks missing Phase reviews',level=>{
  const evaluate=extra=>evaluateRing({task_id:'owned-p9',rings:{9:aggregateRing(extra)}},9,{value:level,declared:true});
  expect(evaluate({}).state).toBe('completed');
  expect(evaluate({final:false,phase_reviews_verified:false,gaps:['P2 Phase 审查未取得']}).state).not.toBe('completed');
  expect(evaluate({phase_reviews_verified:false}).state).not.toBe('completed');
  expect(evaluate({final:false}).state).not.toBe('completed');
 });
 it('aggregates real two-Phase normal reviews through runFinalChainCheck and blocks missing consumer binding or unclosed findings',async()=>{
  const {runFinalChainCheck}=await import('../../runtime/task/final-chain-runner.mjs');
  const root=temporaryRoot(),repo=join(root,'repo'),taskPath=join(root,'task'),materialRoot=join(repo,'specs','owned-normal');
  mkdirSync(materialRoot,{recursive:true});
  const put=(base,ref,value)=>{const path=join(base,ref);mkdirSync(join(path,'..'),{recursive:true});writeFileSync(path,typeof value==='string'?value:JSON.stringify(value));return path;};
  put(taskPath,'task.json',{schema_version:'1.0.0',task_id:'owned-normal',baseline_commit:'HEAD',target_repo_root:repo,activation_cohort:'post'});
  put(taskPath,'facts.jsonl','');
  const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-q','-b','main');git('config','user.name','Owned');git('config','user.email','owned@test.invalid');
  put(repo,'first.mjs','export const first = 1;\n');put(repo,'last.mjs','export const last = 1;\n');git('add','.');git('commit','-qm','base');
  const baseline=git('rev-parse','HEAD');
  put(taskPath,'task.json',{...JSON.parse(readFileSync(join(taskPath,'task.json'),'utf8')),baseline_commit:baseline});
  put(repo,'first.mjs','export const first = 2;\n');put(repo,'last.mjs','export const last = 3;\n');git('add','.');git('commit','-qm','two phases');
  const choiceRef='quality/evidence/choice.md';
  put(taskPath,choiceRef,'用户选择 normal。\n');
  put(materialRoot,'decision-log.md',`# Decision\n## 任务身份\n任务：owned-normal\n## 原始需求\nR-001\n## 工作包与决定\n### D-001 — 普通路线\n## 未决项\n无真实未知。\n## 级别与路线\n用户选择：normal\n原 ref：${choiceRef}\n`);
  const writeSpec=consumerMarker=>{
    put(materialRoot,'spec.md','# Spec\n## 功能需求\n- **FR-001**：cross-package result.\n## 验收流程\nRead output.\n## 测试标准\nNode test.\n## 实现设计（全局权威）\n- **修改**：`first.mjs`、`last.mjs`\n### 需求到阶段追踪\n| source | FR/AC | Phase/Task | oracle |\n| --- | --- | --- | --- |\n| R-001 | AC-1 | P1/T001, P2/T002'+consumerMarker+' | ORACLE-1 |\n## Appendix A\n- [ ] AC-1: cross-package result\n');
  };
  writeSpec('（消费者）');
  put(materialRoot,'phases/index.md','| phase | authority ref |\n| --- | --- |\n| `P1` | `phases/P1.md` |\n| `P2` | `phases/P2.md` |\n');
  for(const [id,file] of [['P1','first.mjs'],['P2','last.mjs']]) put(materialRoot,`phases/${id}.md`,'# '+id+'\n- **Write set**：`'+file+'`\n');
  const rawRef='quality/reviews/owned-provider.output';
  put(taskPath,rawRef,JSON.stringify({findings:[]}));
  const writePhase=(phase,file,extra={})=>{
    const identity={stage:'build-code',review_kind:null,surface:'code',review_scope:'phase',subject_kind:'phase',phase_id:phase};
    return put(taskPath,`quality/reviews/2026-12-18-001-build-code-phase-${phase.toLowerCase()}.json`,{
      version:'wh-review-result.v1',status:'available',task_id:'owned-normal',...identity,authoritative:false,
      request:{...identity,material_keys:['actual_diff'],subject:{changed_files:[file]}},
      provider_results:[{provider:'owned',status:'completed',parse_outcome:'ok',raw_output_ref:rawRef}],
      material_coverage:[{provider:'owned',read:['actual_diff'],unread:[],undetermined:[]}],findings:[],...extra,
    });
  };
  writePhase('P1','first.mjs');const p2Path=writePhase('P2','last.mjs');
  const ring=(report,n)=>report.rings.find(row=>row.ring===n);
  const good=runFinalChainCheck({taskPath,materialRoot});
  expect(ring(good,4).state,JSON.stringify(ring(good,4))).toBe('completed');
  expect(ring(good,9).state,JSON.stringify(ring(good,9))).toBe('completed');
  expect(ring(good,9).basis[0].review_scope).toBe('phase-aggregate');
  writeSpec('');
  expect(ring(runFinalChainCheck({taskPath,materialRoot}),4).state).toBe('incomplete');
  writeSpec('（消费者）');
  const p2Original=readFileSync(p2Path,'utf8');
  rmSync(p2Path);
  expect(ring(runFinalChainCheck({taskPath,materialRoot}),9).state).not.toBe('completed');
  writeFileSync(p2Path,p2Original);
  const finding={id:'F1',provider:'owned',severity:'major',path:'last.mjs',line:1,issue:'Unclosed defect',evidence_kind:'direct'};
  const p2Ref='quality/reviews/2026-12-18-001-build-code-phase-p2.json';
  writeFileSync(p2Path,JSON.stringify({...JSON.parse(p2Original),findings:[finding]}));
  const p2Sha=createHash('sha256').update(readFileSync(p2Path)).digest('hex');
  const setStageDispositions=items=>put(taskPath,'facts.jsonl',JSON.stringify({record_kind:'stage',task_id:'owned-normal',stage:'build-code',source:'test',finding_dispositions:items})+'\n');
  setStageDispositions([{finding_id:'F1',original_review_ref:{ref:p2Ref,sha256:p2Sha},status:'needs_human',affected_paths:['last.mjs'],coverage_limits:[]}]);
  const unclosed=runFinalChainCheck({taskPath,materialRoot});
  expect(ring(unclosed,9).state).not.toBe('completed');
  expect(JSON.stringify(ring(unclosed,9).basis)).toContain('unresolved');
  setStageDispositions([{finding_id:'F1',original_review_ref:{ref:p2Ref,sha256:p2Sha},status:'fixed',fix_refs:[{ref:'quality/tests/fix.output',sha256:'c'.repeat(64)}],affected_paths:['last.mjs'],coverage_limits:[]}]);
  const unverifiedFixed=runFinalChainCheck({taskPath,materialRoot});
  expect(ring(unverifiedFixed,9).state).not.toBe('completed');
  expect(JSON.stringify(ring(unverifiedFixed,9).basis)).toContain('verification');
  const proofRef='quality/evidence/p2-fix-verification.json';
  put(taskPath,'quality/tests/fix.output','fixed output\n');
  const fixSha=createHash('sha256').update('fixed output\n').digest('hex');
  const proof={task_id:'owned-normal',stage:'build-code',finding_id:'F1',result:'pass',original_review_ref:{ref:p2Ref,sha256:p2Sha},refs:[{ref:'quality/tests/fix.output',sha256:fixSha}],implementation:[{path:'last.mjs',sha256:fixSha}]};
  put(taskPath,proofRef,proof);
  const proofSha=createHash('sha256').update(JSON.stringify(proof)).digest('hex');
  setStageDispositions([{finding_id:'F1',original_review_ref:{ref:p2Ref,sha256:p2Sha},status:'fixed',fix_refs:[{ref:'quality/tests/fix.output',sha256:fixSha}],verification_refs:[{ref:proofRef,sha256:proofSha}],affected_paths:['last.mjs'],coverage_limits:[]}]);
  expect(ring(runFinalChainCheck({taskPath,materialRoot}),9).state).toBe('completed');
 });
});
