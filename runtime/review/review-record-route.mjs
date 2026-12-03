import { constants, closeSync, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { withLock } from "../interface/record-lock.mjs";
import { appendRecord } from "../interface/safe-write.mjs";
import { createTaskDiskWriteExecutor } from "../evidence/disk-budget.mjs";
import { reviewIdentityFromInput, reviewUnitFromInput, TERMINAL_REVIEW_SCOPE } from "./review-policy.mjs";
import { parseReviewerOutput, reviewLensRequirement } from "./review-output.mjs";
import { deriveTerminalConclusion } from "./canonical-review-result.mjs";
import { redactProviderHostPaths } from "./provider-material-projection.mjs";
import { findingAnchorGaps } from "../../skills/wh-review/scripts/review-materials.mjs";
import { runSimpleReview } from "../../skills/wh-review/scripts/simple-review-runner.mjs";
import Ajv2020 from "ajv/dist/2020.js";

function coded(code,message) { return Object.assign(new Error(`${code}: ${message}`),{code}); }
function checkedPath(path,{directory=false}={}) {
  const absolute=resolve(path); let cursor="/";
  for(const part of absolute.split("/").filter(Boolean)) { cursor=join(cursor,part); const stat=lstatSync(cursor); if(stat.isSymbolicLink() || realpathSync(cursor)!==cursor) throw coded("REVIEW_PATH_ALIAS","review storage path contains an alias"); }
  const stat=lstatSync(absolute);
  if(directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink!==1) throw coded("REVIEW_PATH_INVALID",directory ? "review storage must be a real directory" : "review input must be a single-link regular file");
  return absolute;
}
function readTask(taskDir) {
  const root=checkedPath(taskDir,{directory:true});const path=checkedPath(join(root,"task.json"));
  const named=lstatSync(path); const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW);
  try { const opened=fstatSync(fd); if(opened.dev!==named.dev || opened.ino!==named.ino) throw coded("REVIEW_PATH_CHANGED","task manifest replaced");
    const manifest=JSON.parse(readFileSync(fd,"utf8")); if(typeof manifest.task_id!=="string" || !manifest.task_id) throw coded("TASK_ID_INVALID","task manifest has no task_id");return {root,manifest};
  } finally {closeSync(fd);}
}
function subject(request) {
  let identity;
  try { identity=reviewIdentityFromInput(request); }
  catch(error) {
    // Existing record/CLI error consumer renders this diagnostic before dispatch.
    throw Object.assign(error,{code:"REVIEW_IDENTITY_INVALID",preflight_protocol:true,diagnostic:{
      field:"stage/review_track/review_kind/review_scope",expected:"one valid existing review lifecycle tuple",
      actual:JSON.stringify({stage:request.stage,review_track:request.review_track??request.reviewTrack??null,review_kind:request.review_kind??request.reviewKind??null,review_scope:request.review_scope??request.reviewScope??null}),
      next_action:"use the current stage's declared review track, kind and scope"}});
  }
  if(request.surface!==undefined && request.surface!==null && !/^(document|code|unit\/[a-z-]+)$/.test(request.surface))throw coded("REVIEW_SURFACE_INVALID","surface must describe document, code or unit material");
  const phase=request.phase_id ?? request.phaseId ?? null;
  const scope=identity.stage==="build-code" && identity.reviewKind===null ? identity.reviewScope ?? "phase" : identity.reviewScope;
  if(scope==="phase" && identity.reviewKind===null && (phase !== null && !/^P[1-9][0-9]*$/.test(phase) || request.subject_kind!==undefined && request.subject_kind!=="phase")) throw coded("REVIEW_SUBJECT_INVALID","phase review requires a concrete phase_id and subject_kind=phase");
  if(scope===TERMINAL_REVIEW_SCOPE && (phase!==null || request.subject_kind!==undefined && request.subject_kind!=="worktree")) throw coded("REVIEW_SUBJECT_INVALID","terminal review requires subject_kind=worktree and phase_id=null");
  // A unit face names its identity through the surface (`unit/<matrix-key>`); the
  // existing `request.unit` echo lets a reader see which unit judged without
  // opening the request file or parsing the surface string.
  const unitIdentity=typeof request.surface==="string"&&/^unit\/[a-z-]+$/.test(request.surface)?request.surface.slice("unit/".length):identity.stage==="build-code"&&request.surface==="code"&&request.unit==="run-phase"?"run-phase":null;
  return {stage:identity.stage,review_track:identity.reviewTrack,review_kind:identity.reviewKind,review_scope:scope,
    subject_kind:scope==="phase" ? "phase" : scope===TERMINAL_REVIEW_SCOPE ? "worktree" : request.subject_kind ?? "document",phase_id:phase,surface:request.surface ?? null,...(unitIdentity?{unit:unitIdentity}:{})};
}
function reportedUsage(value) {
  return value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length > 0 ? value : null;
}
function materialBytes(materials) {
  const values = Object.values(materials ?? {});
  if (values.length === 0) return null;
  return values.reduce((total, value) => {
    if (Buffer.isBuffer(value) || value instanceof Uint8Array) return total + value.byteLength;
    return total + Buffer.byteLength(typeof value === "string" ? value : JSON.stringify(value), "utf8");
  }, 0);
}
function priorMaterialReview(dir, materialId) {
  if (materialId === null) return { hit: false, record_ref: null };
  for (const name of readdirSync(dir).filter(name => name.endsWith(".json")).sort().reverse()) {
    try {
      const previous = JSON.parse(readFileSync(checkedPath(join(dir, name)), "utf8"));
      if (previous.request?.material_id === materialId) return { hit: true, record_ref: `quality/reviews/${name}` };
    } catch { /* Foreign or damaged history stays passive, never a dispatch gate. */ }
  }
  return { hit: false, record_ref: null };
}
function providerCoverage(member, materialKeys) {
  const coverage = member.material_coverage;
  const valid = coverage && coverage.provider === member.provider
    && ["read", "unread", "undetermined"].every(key => Array.isArray(coverage[key])
      && coverage[key].every(value => typeof value === "string" && value.length > 0));
  const fact = valid ? { provider: member.provider, read: [...coverage.read], unread: [...coverage.unread], undetermined: [...coverage.undetermined] }
    : { provider: member.provider, read: [], unread: [], undetermined: [...materialKeys] };
  if (member.status !== "completed" || (member.parse_outcome ?? member.execution?.parse_outcome) !== "ok") {
    fact.undetermined = [...new Set([...fact.undetermined, ...fact.read])];
    fact.read = [];
  }
  return fact;
}
function readProviderOriginal(path, dir) {
  if (dirname(path) !== dir) throw coded("PROVIDER_OUTPUT_REF_INVALID", "provider original is outside this task's review directory");
  const checked = checkedPath(path), named = lstatSync(checked);
  const fd = openSync(checked, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const before = fstatSync(fd);
    if (before.dev !== named.dev || before.ino !== named.ino) throw coded("PROVIDER_OUTPUT_CHANGED", "provider original replaced before reading");
    const bytes = readFileSync(fd), after = fstatSync(fd), current = lstatSync(checked);
    if (before.size !== after.size || before.mtimeMs !== after.mtimeMs
        || current.dev !== after.dev || current.ino !== after.ino || current.nlink !== 1 || current.isSymbolicLink())
      throw coded("PROVIDER_OUTPUT_CHANGED", "provider original changed while reading");
    return bytes;
  } finally { closeSync(fd); }
}
function priorProviderOutputs(dir, root, provider, taskId, discardedFacts, droppedKey) {
  const paths = new Set();
  for (const name of readdirSync(dir).filter(name => name.endsWith(".json"))) {
    let record;
    try {
      record = JSON.parse(readProviderOriginal(join(dir, name), dir).toString("utf8"));
      if (record === null || typeof record !== "object" || Array.isArray(record))
        throw coded("REVIEW_RECORD_INVALID", "historical review record must be an object");
    }
    catch (error) {
      discardedFacts.push({ fact_kind: "provider_output_deduplication_unknown", dropped_key: droppedKey,
        reason: `deduplication: unknown; historical record ${relative(root, join(dir, name)).split("\\").join("/")}; ${error.code ?? error.name ?? "REVIEW_RECORD_UNREADABLE"}: ${error.message}` });
      continue; // Preserve the damaged original; it cannot establish ownership.
    }
    if (record.version !== "wh-review-result.v1" || record.task_id !== taskId || !Array.isArray(record.provider_results)) continue;
    for (const member of record.provider_results) {
      if (member?.provider !== provider) continue;
      for (const ref of [member.output_ref, member.raw_output_ref, ...(Array.isArray(member.evidence_refs) ? member.evidence_refs : [])]) {
        if (typeof ref !== "string" || !ref.endsWith(".output")) continue;
        const path = isAbsolute(ref) ? resolve(ref) : resolve(root, ref);
        if (dirname(path) === dir) paths.add(path);
      }
    }
  }
  return paths;
}
function providerOutputReuse(dir, root, discardedFacts, taskId) {
  const performWrite=createTaskDiskWriteExecutor({taskRoot:root});
  // This request's event ownership plus existing record members are the only
  // provider-to-ref sources. Bare filenames never establish provider identity.
  const owned = new Map();
  return async (provider, slug, output, droppedKey) => {
    const bytes = Buffer.from(output);
    if (!provider) {
      discardedFacts.push({ fact_kind: "provider_output_deduplication_unknown", dropped_key: droppedKey, reason: "deduplication: unknown; provider identity is empty" });
      return appendRecord(dir, slug, "output", bytes, {performWrite});
    }
    const lockName = `provider-output-${createHash("sha256").update(provider).digest("hex").slice(0, 24)}`;
    return withLock(root, lockName, async () => {
      if (!owned.has(provider)) owned.set(provider, priorProviderOutputs(dir, root, provider, taskId, discardedFacts, droppedKey));
      const candidates = owned.get(provider);
      for (const path of candidates) {
        let original;
        try { original = readProviderOriginal(path, dir); }
        catch (error) {
          discardedFacts.push({ fact_kind: "provider_output_deduplication_unknown", dropped_key: droppedKey,
            reason: `deduplication: unknown; ${relative(root, path).split("\\").join("/")}; ${error.code ?? "PROVIDER_OUTPUT_UNREADABLE"}: ${error.message}` });
          continue;
        }
        if (!original.equals(bytes)) continue;
        discardedFacts.push({ fact_kind: "provider_output_reused", dropped_key: droppedKey,
          reason: `same bytes as ${relative(root, path).split("\\").join("/")}` });
        return path;
      }
      const path = await appendRecord(dir, slug, "output", bytes, {performWrite});
      candidates.add(path);
      return path;
    });
  };
}
// D-07 second consumption point: the retained result schema guards the record
// envelope before the single write. Nested facts are not re-judged here because
// the retained schema predates current producer fields (cause_code,
// affected_paths, execution.configured_effort, author ids); that contract gap is
// named for the owner and the schema bytes stay untouched.
const resultSchema = JSON.parse(readFileSync(new URL("./schemas/result.schema.json", import.meta.url), "utf8"));
const envelopeValidator = new Ajv2020({ allErrors: true, strict: true, strictRequired: false, formats: { "date-time": true } }).compile(resultSchema);
function pointerOf(error) {
  const escape = (value) => String(value).replaceAll("~", "~0").replaceAll("/", "~1");
  if (error.keyword === "required") return `${error.instancePath}/${escape(error.params.missingProperty)}`;
  if (error.keyword === "additionalProperties") return `${error.instancePath}/${escape(error.params.additionalProperty)}`;
  return error.instancePath || "";
}
function envelopeOf(record) {
  const copy = { ...record };
  // Keep every root scalar that the schema owns, and satisfy the terminal
  // conclusion/coverage requirement; nested producer facts are the named gap.
  copy.provider_results = [];
  copy.findings = [];
  copy.material_coverage = [];
  delete copy.review_facts;
  delete copy.request;
  delete copy.adjudication;
  delete copy.discarded_facts;
  if (copy.error && typeof copy.error === "object" && "cause_code" in copy.error) {
    const { cause_code, ...error } = copy.error;
    copy.error = error;
  }
  return copy;
}
function assertResultEnvelope(record) {
  if (envelopeValidator(envelopeOf(record))) return record;
  const error = envelopeValidator.errors[0];
  const pointer = pointerOf(error);
  throw Object.assign(new Error(`SCHEMA_VALIDATION_FAILED result-envelope ${pointer || "/"} ${error.keyword}`), {
    code: "SCHEMA_VALIDATION_FAILED", schema: "result-envelope", pointer,
  });
}

async function providerFact(member,dir,slug,root,discardedFacts,reuseOutput) {
  if(!member || typeof member.provider!=="string" || !member.provider) throw coded("PROVIDER_RESULT_INVALID","provider name is missing");
  const fact={...member};
  // Raw output is one immutable local original, never copied into the result.
  for(const key of ["output","raw_output"]) if(typeof fact[key]==="string") {
    if (Buffer.byteLength(fact[key], "utf8") === 0) {
      discardedFacts.push({ fact_kind: "provider_output_not_persisted", dropped_key: `${member.provider}:${key}`, reason: "zero_bytes" });
      delete fact[key];
      continue;
    }
    const path=await reuseOutput(member.provider,slug+"-"+key.replaceAll("_","-"),fact[key],`${member.provider}:${key}`);
    if(key==="raw_output") {
      const ref=relative(root,path).split("\\").join("/");
      if(fact.raw_output_ref && typeof fact.raw_output_ref==="object") {
        if(fact.evidence_refs!==undefined && !Array.isArray(fact.evidence_refs))throw coded("PROVIDER_RESULT_INVALID","provider evidence refs must be an array");
        fact.evidence_refs=[...(fact.evidence_refs ?? []),ref];
      } else fact.raw_output_ref=ref;
    } else fact.output_ref=path;
    delete fact[key];
  }
  return fact;
}
export async function recordSimpleReviewRequest({taskDir,request,runRound=runSimpleReview,signal=null,lockWaitMs=2000}={}) {
  if(typeof runRound!=="function" || !request || typeof request!=="object" || Array.isArray(request)) throw new TypeError("review request and runner are required");
  if(signal!==null && (typeof signal.aborted!=="boolean" || typeof signal.addEventListener!=="function")) throw new TypeError("review signal must be an AbortSignal");
  // The supplied subject is ordinary request provenance, not an identity or
  // completion predicate. Capture its JSON value once so transport mutation
  // cannot erase or relabel the scope the caller actually submitted.
  const subjectJson=Object.hasOwn(request,"subject") ? JSON.stringify(request.subject) : undefined;
  const submittedSubject=subjectJson===undefined ? {} : {subject:JSON.parse(subjectJson)};
  const {root,manifest}=readTask(taskDir);
  if(manifest.activation_cohort!=="post") throw coded("REVIEW_TASK_READ_ONLY","review writes require an explicit post task; pre/history and unknown cohorts are read-only");
  const tuple=subject(request);const dir=join(root,"quality","reviews");
  checkedPath(root,{directory:true});
  const quality=join(root,"quality");try{checkedPath(quality,{directory:true});}catch(error){if(error.code!=="ENOENT")throw error;mkdirSync(quality);checkedPath(quality,{directory:true});}
  try{checkedPath(dir,{directory:true});}catch(error){if(error.code!=="ENOENT")throw error;checkedPath(quality,{directory:true});mkdirSync(dir);checkedPath(dir,{directory:true});}
  // Card bodies are the existing reviewed objects, unlike a shared role label
  // such as PhaseMakerCard. Hold the long lock for that actual resolved body;
  // appendRecord and the disk-budget leaf lock still protect every publication.
  const unitBody=request.materials?.unit_material;
  const unit=reviewUnitFromInput(request);
  const unitObject=unit && unit.rule.source_bundle!=="diff" && unitBody!==undefined
    ? createHash("sha256").update(typeof unitBody==="string"?unitBody:JSON.stringify(unitBody)).digest("hex").slice(0,48) : null;
  const lockName=unitObject ? `review-unit-${unitObject}` : ["review",tuple.stage,tuple.review_scope ?? tuple.review_track ?? tuple.review_kind ?? "document",tuple.phase_id].filter(Boolean).join("-").toLowerCase().replaceAll(".","-");
  const performWrite=createTaskDiskWriteExecutor({taskRoot:root});
  return withLock(root,lockName,async()=>{
    if(signal?.aborted) throw coded("REVIEW_CANCELLED","review cancelled before dispatch");
    const started=new Date().toISOString(); let result;
    let rawCount=0;
    const discardedFacts=[];
    const reuseOutput=providerOutputReuse(dir,root,discardedFacts,manifest.task_id);
    const onProviderOutput=async ({provider,role=null,output})=>{
      if(typeof output!=="string" && !Buffer.isBuffer(output) && !(output instanceof Uint8Array) || typeof provider!=="string")throw coded("PROVIDER_OUTPUT_INVALID","provider raw output must be named text or original bytes");
      if ((typeof output === "string" ? Buffer.byteLength(output, "utf8") : output.byteLength) === 0) {
        discardedFacts.push({ fact_kind: "provider_output_not_persisted", dropped_key: `provider-output:${provider}`, reason: "zero_bytes" });
        return null;
      }
      const event=++rawCount;
      const path=await reuseOutput(provider,`${tuple.stage}-${tuple.review_scope ?? "document"}-provider-${event}`,output,`provider-output:${provider}:${event}`);
      return relative(root,path).split("\\").join("/");
    };
    try { result=await runRound({...request,...tuple,...structuredClone(submittedSubject)},{...(signal ? {signal} : {}),onProviderOutput,taskId:manifest.task_id}); }
    catch(error) { result={...(error.source_ref?{source_ref:error.source_ref,material_id:error.material_id,ocr:error.ocr}:{}),status:"unavailable",outcome:"unavailable",dispatch_state:error.dispatch_state ?? "unknown",provider_results:Array.isArray(error.provider_results)?error.provider_results:[],findings:Array.isArray(error.findings)?error.findings:[],error:{code:error.code ?? "REVIEW_ERROR",message:redactProviderHostPaths(String(error.message ?? error))}}; }
    if(!result || typeof result!=="object" || !["available","available-with-failures","unavailable","incomplete"].includes(result.status)) throw coded("REVIEW_RESULT_INVALID","runner returned no observable result status");
    for(const key of ["stage","review_scope","review_track","review_kind","subject_kind","phase_id","surface"]) if(result[key]!==undefined && result[key]!==tuple[key]) throw coded("REVIEW_SUBJECT_MISMATCH",`runner result differs in ${key}`);
    if (Array.isArray(result.findings) && Array.isArray(result.provider_results)) result={...result,findings:result.findings.filter(finding=>!result.provider_results.some(member=>member.provider===finding.provider && member.identity_authenticated===false))};
    let findings=[];
    // The record writer owns the last word on lens. It keeps the pre-lens
    // whitelist behaviour (an optional extra key is dropped) and then rejects a
    // clean available make-decision direction/detail result that has no legal
    // angle. Historical records without lens are never rewritten here.
    const lensRequirement=unit ? null : reviewLensRequirement(tuple.stage,tuple.review_track);
    const droppedIllegalLens=[];
    let missingLens=0;
    const partialFindings=["unavailable","incomplete"].includes(result.status) && Array.isArray(result.findings) && result.findings.length>0;
    if(["available","available-with-failures"].includes(result.status) || partialFindings) {
      if(!Array.isArray(result.provider_results) || result.provider_results.length===0) throw coded("PROVIDER_RESULT_INVALID","semantic result has no provider provenance");
      if(partialFindings && result.findings.some(finding=>typeof finding?.provider!=="string" || !result.provider_results.some(member=>member?.provider===finding.provider))) throw coded("PROVIDER_RESULT_INVALID","partial finding is not bound to an observed provider");
      const parsed=parseReviewerOutput(JSON.stringify({findings:result.findings}),{requireEvidence:true,lensPolicy:"ignore"});
      // Normalization keeps finding order. Consume each submitted finding once
      // so identical findings from different providers retain their own source.
      // Match on the normalized form, not the raw submission: an out-of-
      // vocabulary lens is dropped by the same `ignore` policy, so comparing a
      // normalized finding against a raw one would never match and would turn a
      // harmless extra key into REVIEW_RESULT_INVALID. The declared lens stays
      // part of the match key because two angles on one anchor are distinct.
      const originals=result.findings.map(raw=>({raw,normalized:parseReviewerOutput(JSON.stringify({findings:[raw]}),{requireEvidence:true,lensPolicy:"ignore"}).findings[0]})).filter(item=>item.normalized!==undefined);
      findings=parsed.findings.map(normalized=>{const index=originals.findIndex(item=>item.normalized.path===normalized.path&&item.normalized.issue===normalized.issue&&(item.normalized.line ?? null)===(normalized.line ?? null)&&(item.normalized.lens ?? null)===(normalized.lens ?? null));if(index<0) throw coded("REVIEW_RESULT_INVALID","normalized finding has no submitted source");const [{raw}]=originals.splice(index,1);const merged={...raw,...normalized};if(normalized.lens===undefined){if(raw.lens===undefined)missingLens+=1;else droppedIllegalLens.push(raw.lens);delete merged.lens;}else if(lensRequirement && !lensRequirement.includes(merged.lens)){droppedIllegalLens.push(merged.lens);delete merged.lens;}return merged;});
      result={...result,discarded_facts:[...(result.discarded_facts ?? []),...(parsed.discarded_facts ?? [])]};
    }
    if(lensRequirement && ["available","available-with-failures"].includes(result.status)) {
      const missing=missingLens;
      const illegal=droppedIllegalLens.length;
      if(missing+illegal>0) result={...result,status:"incomplete",...(result.outcome!==undefined?{outcome:"incomplete"} : {}),
        error:{code:"REVIEW_LENS_INVALID",message:`new ${tuple.stage}/${tuple.review_track} finding has a contract-invalid lens: missing=${missing}, illegal=${illegal}; allowed: ${lensRequirement.join(", ")}`}};
    }
    // P22/T005（N-049）回件侧：请求声明了原则来源，回件就必须给得出锚。
    // 只在「请求确实带了 principle_source」时启用——没声明的请求不受影响，
    // 这样不强拒既有的真实派发用例（它们不带该键）。判据本体只在一处：
    // skills/wh-review/scripts/review-materials.mjs#findingAnchorGaps。
    if (request.materials && Object.hasOwn(request.materials, "principle_source")
        && ["available", "available-with-failures"].includes(result.status)) {
      const anchorGaps = findingAnchorGaps(findings);
      if (anchorGaps.length > 0) {
        result = { ...result, status: "incomplete", ...(result.outcome !== undefined ? { outcome: "incomplete" } : {}),
          error: { code: "REVIEW_ANCHOR_MISSING",
            message: `request declared principle_source, so every finding must carry a P-0xx anchor or unavailable+reason; ${anchorGaps.join("; ")}` } };
      }
    }
    const providers=[];
    const uniqueProviders=new Map();
    for(const member of result.provider_results ?? []) {
      const previous=uniqueProviders.get(member.provider);
      const semantic=value=>value?.status === "completed" && (value.parse_outcome ?? value.execution?.parse_outcome) === "ok";
      if(!previous || (semantic(member) && !semantic(previous))) uniqueProviders.set(member.provider,member);
    }
    for(const [index,member] of [...uniqueProviders.values()].entries()) providers.push(await providerFact(member,dir,`${tuple.stage}-${tuple.review_scope ?? "document"}-provider-${index+1}`,root,discardedFacts,reuseOutput));
    const slug=`${tuple.stage}-${tuple.review_scope ?? tuple.review_track ?? "document"}${tuple.phase_id ? "-"+tuple.phase_id.toLowerCase() : ""}`;
    const {material_id,authenticated_evidence,authenticated_evidence_sha256,snapshot_tree,candidate_tree,base_tree,request_key,request_hash,closure_manifest,material_revision,source,...ordinary}=result;
    const completed=new Date().toISOString();
    const materialId=typeof material_id === "string" ? material_id : null;
    const materialKeys=Object.keys(request.materials ?? {});
    const providerFacts=providers.map(member=>{
      const usage=reportedUsage(member.usage ?? member.execution?.usage ?? null);
      return { provider:member.provider, status:member.status,
        opinion_returned:member.status === "completed" && (member.parse_outcome ?? member.execution?.parse_outcome) === "ok",
        findings_count:findings.filter(finding=>finding.provider === member.provider).length,
        duration_ms:member.timing?.duration_ms ?? member.execution?.timing?.duration_ms ?? null,
        usage, usage_status:usage === null ? "not_reported" : "reported" };
    });
    // 不得以 OCR 身份记 wh-review 结果；schema 版本不是执行者声明。
    // 记录身份、schema 版本与执行者声明不得互相顶替。
    const record={version:"wh-review-result.v1",...ordinary,task_id:manifest.task_id,...tuple,started_at:started,completed_at:completed,
      request:{...tuple,...submittedSubject,material_keys:materialKeys,material_id:materialId,...Object.fromEntries(["only_providers","dispatch_reason","supplements"].filter(key=>Object.hasOwn(request,key)).map(key=>[key,structuredClone(request[key])]))},provider_results:providers,findings,
      review_facts:{providers:providerFacts,material_bytes:materialBytes(request.materials),wall_clock_ms:Date.parse(completed)-Date.parse(started),
        usage_coverage:{reported:providerFacts.filter(member=>member.usage_status === "reported").length,total:providers.length},
        already_reviewed:priorMaterialReview(dir,materialId)},
      material_coverage:providers.map(member=>providerCoverage(member,materialKeys)),
      ...((result.discarded_facts?.length || discardedFacts.length) ? {discarded_facts:[...(result.discarded_facts ?? []),...discardedFacts]} : {}),
      ...(signal?.aborted ? {status:providers.some(member=>member.status === "completed" && (member.parse_outcome ?? member.execution?.parse_outcome) === "ok") ? "available-with-failures" : "unavailable",error:{code:"REVIEW_CANCELLED",message:"review cancelled; settled provider facts retained"}} : {}),authoritative:false};
    if(tuple.review_scope===TERMINAL_REVIEW_SCOPE) {
      const {conclusion,coverage}=deriveTerminalConclusion({status:record.status,provider_results:providers,findings});
      Object.assign(record,{conclusion,coverage});
    }
    assertResultEnvelope(record);
    const path=await appendRecord(dir,slug,"json",JSON.stringify(record,null,2)+"\n",{performWrite});
    const ref=relative(root,path).split("\\").join("/");return {status:record.status,result_ref:ref,path,stage:tuple.stage,review_scope:tuple.review_scope,subject_kind:tuple.subject_kind,phase_id:tuple.phase_id,authoritative:false};
  },{waitMs:lockWaitMs});
}
