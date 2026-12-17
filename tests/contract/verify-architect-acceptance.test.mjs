import{readFileSync}from"node:fs";import{expect,it}from"vitest";import{runSimpleReview}from"../../skills/wh-review/scripts/simple-review-runner.mjs";
import { loadStageSkillManifest } from "../../runtime/stage/stage-skill-runtime.mjs";
const read=p=>readFileSync(p,"utf8");
it("keeps one review owner active through settled providers and the formal record across normal OCR and unavailable detection",()=>{
  const skill=read("skills/wh-review/SKILL.md"),pointer=sourceSection(skill,"## Long-review host convention");
  expect(pointer).toContain("references/code-entry-and-long-review.md#long-review-host-convention");
  const convention=read("skills/wh-review/references/code-entry-and-long-review.md");
  const section=sourceSection(convention,"## Long-review host convention");
  expect(section).toBeDefined();
  expect(section.split("\n").filter(line=>line.startsWith("- "))).toHaveLength(3);
  for(const wording of ["同一宿主活动／任务所有权","同一原句柄","逐路原件与整组结果","不重启请求、不短轮询","失败／取消按真实终态分别保留","跨活动所有权未经验证","应保持活动直到收齐","unknown/incomplete","显式取消","不自动重发、不换上下文重扣费"]){expect(section).toContain(wording);}
  expect(section).not.toContain("wait/poll");
  for(const stage of ["build-code"])expect(sourceSection(read(`workflows/${stage}/SKILL.md`),"## OCR 能力与缺省记录")).toContain("不换执行者");
  const {manifest}=loadStageSkillManifest(process.cwd(),"build-code");
  expect(manifest.skills.find(entry=>entry.name==="wh-review")).toEqual({name:"wh-review",path:"skills/wh-review/SKILL.md",trigger:"every_code_review_invocation_method_only"});
  expect(manifest.skills.find(entry=>entry.name==="architect-code-review")).toBeUndefined();
  expect(manifest.external_capabilities.find(entry=>entry.id==="wh-review-provider").required_when).toBe("document_review");
  expect(manifest.external_capabilities.find(entry=>entry.id==="ocr-cli")).toMatchObject({required_when:"code_review",version_policy:">=1.12.9"});
  const plan=JSON.parse(read("skills/wh-review/stage-skill-plan.json"));
  expect(plan.stages["build-code"].required_skills).toEqual(["simplicity-guard","review"]);
});
it("records unavailable independently of successful commands or empty findings",async()=>{let calls=0;const result=await runSimpleReview({stage:"build-code",review_scope:"terminal",materials:{changed_files:"src/app.mjs",implementation_assessment:"owned code",test_context:"owned tests",open_risks:"unknown"}},{loadConfig(){calls++;throw new Error("owned missing route");}});expect(calls).toBe(1);expect(result).toMatchObject({status:"unavailable",error:{code:"ROUTE_UNAVAILABLE"},findings:[]});expect(result).not.toHaveProperty("passed");});

function sourceSection(source, heading) {
  const marker = heading + "\n";
  if (!source || source.split(marker).length !== 2) return undefined;
  return source.split(marker)[1].split(/\n#{1,6} /)[0];
}
function supplementalSourceStatus(source) {
  if (!source) return "unknown";
  const predicates = [/same_source_degraded/, /不计异源\s*quorum/, /不替代 OCR/,
    /不覆盖 OCR identity/, /不合并、不重排名、不选跨轴赢家/,
    /一位独立同源审查者/, /同一冻结 packet/, /skills\/review\/SKILL\.md/, /skills\/simplicity-guard\/SKILL\.md/,
    /appendRecord/, /唯一原件/, /evidence/,
    /失败/, /取消/, /迟到/, /空 findings 不冒成功/];
  return predicates.every(predicate => predicate.test(source)) ? "match" : "reject";
}

it("keeps no-substitution policy independent of the same-source supplemental axis",()=>{
  const assertPolicy = section => {
    expect(section).toBeDefined();
    for(const wording of ["不换执行者", "同源审查者", "独立执行", "与 OCR 可用性无关", "unavailable/unknown", "保留检测输出与原始失败", "版本检测其它错误不推断未安装"])expect(section).toContain(wording);
    expect(section.replace("reset/删除/回退/cleanup 需已有授权明确覆盖", "").replace("不扫描目录、不猜路径、不从旧记录回退", "")).not.toMatch(/才由|才用|才允许|回退/);
  };
  for(const [file, heading] of [
    ["workflows/build-code/SKILL.md", "## OCR 能力与缺省记录"],
    ["skills/workflowhub-host-protocol/SKILL.md", "## 方法与事实"],
  ]) {
    const section=sourceSection(read(file), heading);assertPolicy(section);
    for(const wording of ["不换执行者", "与 OCR 可用性无关", "版本检测其它错误不推断未安装"])expect(()=>assertPolicy(section.replace(wording,"invalid changed policy"))).toThrow();
  }
  expect(()=>assertPolicy(undefined)).toThrow();
});
it("keeps one same-source reviewer on review + simplicity-guard separate from OCR identity and source-calibrates it",()=>{
  const section=sourceSection(read("workflows/build-code/SKILL.md"),"## 同源补充轴");
  expect(section).toBeDefined();
  expect(supplementalSourceStatus(section)).toBe("match");
  for(const [original,replacement] of [["same_source_degraded","heterologous"],["不计异源 quorum","计异源 quorum"],["不替代 OCR","替代 OCR"],["不覆盖 OCR identity","覆盖 OCR identity"],["不合并、不重排名、不选跨轴赢家","合并排名"],["一位独立同源审查者","Standards 与 Spec 两个执行者"],["唯一原件","重复镜像"],["空 findings 不冒成功","空 findings 证明成功"]]){
    const changed=section.replaceAll(original,replacement);expect(changed).not.toBe(section);expect(supplementalSourceStatus(changed)).toBe("reject");
  }
  for(const wording of["Standards","Spec","一位独立同源审查者","review_result_ref","唯一原件","null","reason","显式诊断","历史结果解读"])expect(section).toContain(wording);
  expect(section).not.toMatch(/Standards 与 Spec 由两个|两个互不继承|分栏各用独立上下文/);
  const reviewSkill=read("skills/review/SKILL.md");
  for(const wording of["One independent same-source reviewer","simplicity-guard","Standards","Spec","Correctness, lifecycle and security","Real consumers and test strength",'{ "findings": [...] }',"no agents, wait/poll","Missing evidence stays unknown/unavailable"])expect(reviewSkill).toContain(wording);
  expect(reviewSkill).not.toContain("Provider deduplication never merges host axes");
  const architect=sourceSection(read("skills/architect-code-review/SKILL.md"),"## 历史同源补充记录解读");
  expect(architect).toBeDefined();
  for(const wording of["Standards/Spec","只读保留","不再派发或合并双栏","same_source_degraded","不计异源 quorum","不替代 OCR","review_origin","review_result_ref","失败","取消","迟到","空 findings"])expect(architect).toContain(wording);
  const steps=JSON.parse(read("workflows/build-code/steps.json")).steps;
  const review=steps.filter(step=>step.step_slug==="review-change");
  expect(review).toHaveLength(1);
  for(const wording of["每 Phase","一位独立同源审查者","同一冻结 packet","review 与 simplicity-guard","不合并排名","same_source_degraded","不计异源 quorum","不覆盖 OCR identity","review_result_ref","appendRecord 仅存一次","既有 evidence","失败","取消","迟到"])expect(review[0].observable_result).toContain(wording);
  const normal="same_source_degraded 不计异源 quorum，不替代 OCR，不覆盖 OCR identity；一位独立同源审查者在同一冻结 packet 读 skills/review/SKILL.md 与 skills/simplicity-guard/SKILL.md，不合并、不重排名、不选跨轴赢家。开发者 appendRecord 保存唯一原件，后续 evidence 引用原件；失败、取消、迟到保留，空 findings 不冒成功。";
  expect(supplementalSourceStatus(normal)).toBe("match");
  for(const [original,replacement]of[["same_source_degraded","heterologous"],["不计异源 quorum","计异源 quorum"],["不替代 OCR","替代 OCR"],["不覆盖 OCR identity","覆盖 OCR identity"],["不合并、不重排名、不选跨轴赢家","合并排名"],["保存唯一原件","镜像两份"],["空 findings 不冒成功","空 findings 证明成功"]])expect(supplementalSourceStatus(normal.replace(original,replacement))).toBe("reject");
  expect(supplementalSourceStatus(undefined)).toBe("unknown");
});

it("uses the migrated entry evaluator and removes its retired executable path", async()=>{
 const entry=await import("../../workflows/make-decision/scripts/entry-evaluation.mjs");
 expect(typeof entry.evaluateEntryRoute).toBe("function");
 await expect(import("../../skills/mini-task/scripts/mini-task-runner.mjs")).rejects.toThrow();
});
