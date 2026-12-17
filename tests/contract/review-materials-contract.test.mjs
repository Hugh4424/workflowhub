import {mkdtempSync,realpathSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";import {createHash} from "node:crypto";import {tmpdir} from "node:os";import {join} from "node:path";
import {afterEach,describe,expect,it} from "vitest";
import {measureMaterialBytes,UNIT_INLINE_LIMIT_BYTES,BULK_CARRIER_LIMIT_BYTES,buildReviewMaterials,validateBuildPlanRequest,unitMaterialRule,canonicalMaterialManifest,validateAuthorityMap,validateBuildCodeAcceptanceMap,validateVerifyAcceptanceSummary,classifyReviewableCodePath,selectVerifyCodeDiffPaths,verifyCodeDiffDeliveryForPath,reviewInstructionsFor,materialAllowlistForRule,redactProviderHostPaths,assertPrincipleSourceShape,findingAnchorGaps} from "../../skills/wh-review/scripts/review-materials.mjs";
import {assertReviewIdentity,reviewRuleFor} from "../../runtime/review/review-policy.mjs";
const roots=[];afterEach(()=>{for(const root of roots.splice(0))rmSync(root,{recursive:true,force:true});});
// P22/T005：原则指针在入口是必填，夹具必须真给（摘要按 README 实际字节算，
// 不能用假 hex：切片入口会核 sha256）。
const UNIT_PRINCIPLE = `specs/Principles/README.md#p-004-不许假绿 sha256=${createHash("sha256").update(readFileSync(new URL("../../specs/Principles/README.md", import.meta.url))).digest("hex")}`;
function root(){const r=realpathSync(mkdtempSync(join(tmpdir(),"review-material-current-")));roots.push(r);return r;}
const verify=()=>({changed_files:"src/app.mjs",implementation_assessment:"actual code",test_context:"owned test",open_risks:"unknown"});
function packet(input){const r=root();const {source,...rest}=input;const supplied=source?{...source,diffPath:join(r,"changes.diff"),capturedHead:source.capturedHead??"a".repeat(40),baseCommit:source.baseCommit??"b".repeat(40)}:null;if(supplied)writeFileSync(supplied.diffPath,"diff --git a/src/app.mjs b/src/app.mjs\n@@ -1 +1 @@\n+ACTUAL_DIFF\n");return buildReviewMaterials({attachmentRoot:r,reviewDataRoot:r,...rest,...(supplied?{source:supplied}:{})});}
describe("current packet material contracts",()=>{
 it("delivers complete implementation material, actual diff and AC bytes",()=>{const r=root(),bytes="x".repeat(600*1024),diff="diff --git a/src/app.mjs b/src/app.mjs\n@@ -1 +1 @@\n+ACTUAL_DIFF\n";writeFileSync(join(r,"owned.diff"),diff);const b=buildReviewMaterials({attachmentRoot:r,stage:"build-code",reviewScope:"terminal",materials:{...verify(),implementation_assessment:bytes,acceptance_criteria:"AC-1: actual behavior"},source:{diffPath:join(r,"owned.diff"),capturedHead:"a".repeat(40),baseCommit:"b".repeat(40)}});try{expect(readFileSync(join(b.bundleRoot,"changes.diff"),"utf8")).toBe(diff);expect(readFileSync(join(b.bundleRoot,"requirements/acceptance_criteria.md"),"utf8")).toBe("AC-1: actual behavior");const entry=b.deliveryManifest.find(e=>e.path.includes("implementation_assessment"));expect(readFileSync(join(b.bundleRoot,entry.path),"utf8")).toBe(bytes);expect(b.deliveryManifest.some(e=>e.path==="skills/review/SKILL.md")).toBe(true);expect(b.deliveryManifest.some(e=>e.path==="contracts/provider-protocol.md")).toBe(true);}finally{b.dispose();}});
 it("refuses unknown keys by name instead of dropping them, and still rejects retired inputs",()=>{expect(()=>packet({stage:"build-code",reviewScope:"terminal",source:{},materials:{...verify(),acceptance_criterias:"near miss"}})).toThrow(/MATERIAL_UNDECLARED_KEY: acceptance_criterias/);expect(()=>packet({stage:"build-code",reviewScope:"phase",materials:{phase_coverage:"retired"}})).toThrow(/MATERIAL_FORBIDDEN/);expect(()=>packet({stage:"build-code",reviewScope:"terminal",source:{},materials:Object.create({changed_files:"inherited"})})).toThrow(/plain object/);});
 it("assembles the real post Phase body and pointer index",()=>{const materials={raw_requirement:"R-1: current behavior",acceptance_criteria:"AC-1: actual",draft_spec:"AC-1: actual",phase_authorities:{"phases/P1.md":"# Phase P1\nphysical write set: src/app.mjs\n"},phase_index:"## Execution Index\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| P1 | phases/P1.md | phase-p1 | src/app.mjs | none | build-code |\n"};const b=packet({stage:"build-plan",activationCohort:"post",materials});try{const text=b.deliveryManifest.map(e=>readFileSync(join(b.bundleRoot,e.path),"utf8")).join("\n");expect(text).toContain("physical write set: src/app.mjs");expect(text).toContain("## Execution Index");expect(text).toContain("AC-1: actual");}finally{b.dispose();}});
 it("keeps the declared reviewer lenses and one shared prompt for both packets",()=>{const red=reviewInstructionsFor("make-decision","direction",false,null,null,"reconstruct","red"),blue=reviewInstructionsFor("make-decision","direction",false,null,null,"reconstruct","blue");expect(red).toBe(blue);expect(red).not.toContain("role=red");expect(blue).not.toContain("role=blue");expect(red).toContain("skills/intake-decision-review/SKILL.md");expect(red).toContain("no proposed solution");});
 it("carries the face's landing points without adding a second mandatory question set",()=>{
   const keys=["本面先看五件","不新增必答","第 1 问","第 5 问","第 10 问","只查格式、合同或退出码不算效果"];
   for(const mode of["combined","challenge","full"]){const text=reviewInstructionsFor("make-decision","direction",false,null,null,mode);for(const key of keys)expect(text).toContain(key);expect(text).not.toContain("answer five questions");}
   const detail=reviewInstructionsFor("make-decision","detail",false,null,null);
   for(const key of ["本面先看五件","不新增必答","第 7 问","第 5 问","第 4 问"]) expect(detail).toContain(key);
   expect(detail).not.toContain("answer five questions");
   for(const role of ["red","blue"]){
     const plan=reviewInstructionsFor("build-plan",null,false,null,null,"full",role);
     for(const item of ["方案成立吗","验收可判吗","范围越界吗","风险覆盖吗","不新增必答"]) expect(plan).toContain(item);
     expect(sharedQuestionsHead(plan), "生成的阶段指令读不到「共用 N 问」自称").not.toBeNull();
     expect(plan).not.toContain("answer the four questions");
   }
 });

 it("redacts host paths only in the provider view",()=>{const original={path:"/Users/owned/private/a.mjs",text:"original"};expect(redactProviderHostPaths(original).path).not.toContain("/Users/owned/private");expect(original.path).toBe("/Users/owned/private/a.mjs");});
 it("requires the new-template design record in direction, detail and build-plan lenses",()=>{const direction=reviewInstructionsFor("make-decision","direction",false,null,null,"full");expect(direction).toContain("initial proposal, who rejected it and why");for(const mode of["combined","challenge","full"])expect(reviewInstructionsFor("make-decision","direction",false,null,null,mode)).toContain("initial proposal, who rejected it and why");const detail=reviewInstructionsFor("make-decision","detail",false,null,null);expect(detail).toContain("ten template design items");expect(detail).toContain("配套与影响");for(const key of["配套调整","配套迁移","配套移除","影响范围"])expect(detail).toContain(key);const plan=reviewInstructionsFor("build-plan",null,false,null,null);expect(plan).toContain("downstream-consumption check");expect(plan).toContain("write set, acceptance and risk");});
  it("keeps canonical manifests deterministic and rejects generic AC maps", () => {
    expect(canonicalMaterialManifest([
      { path: "b.json", bytes: 2, sha256: "b" },
      { path: "a.json", bytes: 1, sha256: "a" },
    ])).toBe(JSON.stringify([
      { path: "a.json", bytes: 1, sha256: "a" },
      { path: "b.json", bytes: 2, sha256: "b" },
    ]));
    const valid = {
      acceptance_ids: ["AC-1", "AC-2"],
      entries: [
        { id: "AC-1", change_ids: ["C-1"], implementation: "implementation for AC-1", verification: "test for AC-1", implementation_anchor_ids: ["impl-1"], verification_anchor_ids: ["test-1"] },
        { id: "AC-2", change_ids: ["C-2"], implementation: "implementation for AC-2", verification: "test for AC-2", implementation_anchor_ids: ["impl-2"], verification_anchor_ids: ["test-2"] },
      ],
    };
    expect(() => validateBuildCodeAcceptanceMap(valid)).not.toThrow();
    expect(() => validateBuildCodeAcceptanceMap({
      ...valid,
      entries: valid.entries.map((entry) => ({ ...entry, implementation: "same", verification: "same", change_ids: [] })),
    })).toThrow(/generic mapping is not allowed/);
  });

  it("rejects one shared proving anchor across multiple AC evidence entries", () => {
    const anchor = { id: "shared", path: "runtime/interface/run-command.mjs", start_line: 220, end_line: 235, role: "implementation", reason: "shared fixture anchor" };
    const map = {
      state: "complete",
      summary: "fixture evidence map",
      entries: [
        { id: "AC-002", subject: "first", rationale: "first", disposition: "complete", anchors: [anchor] },
        { id: "AC-009", subject: "second", rationale: "second", disposition: "complete", anchors: [{ ...anchor, id: "shared-again" }] },
      ],
    };
    expect(() => validateAuthorityMap("evidence_map", map)).toThrow(/(?:share|overlap) one proving anchor/i);
  });

  it("rejects an empty verify acceptance summary before provider dispatch", () => {
    expect(() => validateVerifyAcceptanceSummary(JSON.stringify({ criteria: [] })))
      .toThrow(/empty criteria list/);
    expect(() => validateVerifyAcceptanceSummary("当前验收材料已准备"))
      .toThrow(/must name current ACs/);
    expect(validateVerifyAcceptanceSummary(JSON.stringify({ criteria: [
      { acceptance_criterion_id: "AC-01", status: "incomplete", actual_outcome: "证据不足" },
    ] }))).toBe(true);
  });

  it("rejects a verify summary copied from an older AC set", () => {
    const oldIds = Array.from({ length: 26 }, (_, index) => `AC-${String(index + 1).padStart(2, "0")}`);
    const currentIds = Array.from({ length: 32 }, (_, index) => `AC-${String(index + 1).padStart(2, "0")}`);
    expect(() => validateVerifyAcceptanceSummary(oldIds.join("\n"), { expectedCriterionIds: currentIds }))
      .toThrow(/does not match current spec AC set/);
    expect(validateVerifyAcceptanceSummary(currentIds.join("\n"), { expectedCriterionIds: currentIds })).toBe(true);
  });

  it("does not treat AC range prose as a canonical criterion id", () => {
    expect(() => validateVerifyAcceptanceSummary(JSON.stringify({ criteria: [
      { id: "AC-01..32", status: "incomplete" },
    ] }))).toThrow(/must identify ACs/);
    expect(() => validateVerifyAcceptanceSummary("AC-01..32", {
      expectedCriterionIds: ["AC-01", "AC-02"],
    })).toThrow(/must name current ACs/);
  });

  it("accepts the same typed AC identifiers used by integration review", () => {
    expect(validateVerifyAcceptanceSummary(JSON.stringify({ criteria: [
      { acceptance_criterion_id: "AC-E2E-001", status: "incomplete", actual_outcome: "证据不足" },
    ] }))).toBe(true);
  });

  it("keeps verify-code implementation and test source provider-visible across project roots", () => {
    expect(verifyCodeDiffDeliveryForPath("frontend/src/workbench-screen.tsx")).toBe("included");
    expect(verifyCodeDiffDeliveryForPath("paperbuilder/application/position_comments.py")).toBe("included");
    expect(verifyCodeDiffDeliveryForPath("tests/test_position_comments_application.py")).toBe("included");
    expect(verifyCodeDiffDeliveryForPath("specs/task/plan.md")).toBe("summary");
  });

  it("classifies external implementation and test paths while excluding generated sources", () => {
    expect(classifyReviewableCodePath("frontend/src/workbench-screen.tsx")).toBe("implementation");
    expect(classifyReviewableCodePath("tests/test_position_comments_application.py")).toBe("test");
    expect(classifyReviewableCodePath("vendor/adapter.py")).toBeNull();
    expect(classifyReviewableCodePath("frontend/dist/app.min.js")).toBeNull();
    expect(classifyReviewableCodePath("generated/client.generated.ts")).toBeNull();
    expect(verifyCodeDiffDeliveryForPath("vendor/adapter.py")).toBe("summary");
    expect(verifyCodeDiffDeliveryForPath("frontend/dist/app.min.js")).toBe("summary");
  });

  it("selects every reviewable implementation and test diff above 486777B", () => {
    const sections = [
      { path: "tests/z.test.ts", bytes: Buffer.alloc(260 * 1024) },
      { path: "paperbuilder/application/core.py", bytes: Buffer.alloc(260 * 1024) },
      { path: "frontend/src/secondary.ts", bytes: Buffer.alloc(80 * 1024) },
      { path: "vendor/generated.py", bytes: Buffer.alloc(1) },
      { path: "README.md", bytes: Buffer.alloc(1) },
    ];
    expect(sections.reduce((total, section) => total + section.bytes.length, 0)).toBeGreaterThan(486777);
    expect([...selectVerifyCodeDiffPaths(sections, "verify-code")]).toEqual([
      "tests/z.test.ts",
      "paperbuilder/application/core.py",
      "frontend/src/secondary.ts",
    ]);
    expect(selectVerifyCodeDiffPaths(sections, "build-code")).toBeNull();
  });

});


// ORACLE-N3-P6-MINI: expectations come from the approved P6 applicability table,
// independently of buildReviewMaterials' current codePacket selection.
describe("N3 P6 mini design lens boundary", () => {
  const lensPath = "skills/simplicity-guard/SKILL.md";
  const lensBytes = () => readFileSync(new URL("../../skills/simplicity-guard/SKILL.md", import.meta.url));
  const miniMaterials = () => ({
    raw_requirement: "Keep one small mini-task design within its approved scope.",
    decision_log: "The mini-task has one outcome; implementation follows design review.",
    spec: "The design review sees its current requirements, risks, tests and rollback.",
  });

  it.each(["mini_task.design", "mini_task.implementation"])("rejects retired identity %s before materialization", reviewKind => {
    const request = {stage:"build-code",reviewKind,materials:miniMaterials()};
    expect(()=>assertReviewIdentity(request)).toThrow(/unsupported|unknown|review.kind/i);
    expect(()=>packet(request)).toThrow(/unsupported|unknown|review.kind/i);
  });

  const controls = [
    ["detail", () => ({stage: "make-decision", reviewTrack: "detail", materials: {
      raw_requirement: "R-1: one small outcome", approved_direction: "D-1: implement that outcome with bounded scope",
      requirement_index: "R-1 | original ref+sha256: prd.md#R-1 @ 1-8 | user reply: 2026-11-01T09:12+08:00",
      per_package_projection: "P1 | scope: one outcome | plan: bounded change | acceptance: AC-1 | risk: none known | source_ref: decision-log.md#L3",
    }}), true],
    ["post build-plan", () => ({stage: "build-plan", activationCohort: "post", materials: {
      raw_requirement: "R-1: one small outcome", draft_spec: "AC-1: actual outcome", acceptance_criteria: "AC-1: actual outcome",
      phase_authorities: {"phases/P1.md": "# Phase P1\nphysical write set: src/app.mjs\n"},
      phase_index: "## Execution Index\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| P1 | phases/P1.md | phase-p1 | src/app.mjs | none | build-code |\n",
      requirement_index: "R-1 | original ref+sha256: prd.md#R-1 @ 1-8 | user reply: 2026-11-01T09:12+08:00",
      phase_risk_index: "P1 | failure: wrong consumer | rollback: revert | external: none | irreversible: none | owner: build-code | uncovered: none",
      decision_log: "user reply 2026-11-01T09:12+08:00; confirmed: one bounded outcome",
    }}), true],
    ["phase build-code", () => ({stage: "build-code", reviewScope: "phase", materials: {
      approved_spec: "AC-1: actual outcome", acceptance_criteria: "AC-1: actual outcome", test_evidence: "Owned targeted output",
    }}), true],
    ["terminal build-code", () => ({stage: "build-code", reviewScope: "terminal", source: {}, materials: verify()}), true],
    ["build-prd", () => ({stage: "build-prd", reviewKind: "build_prd", materials: {
      decision_log: "Approved bounded direction", raw_requirement: "The original requirement text",
      prd: "Current complete PRD", task_map: "One independently delivered card",
      design_facts: "CLI outcome; no product UI", quality_facts: "Packet test only; live review not observed",
    }}), true],
    ["blind direction", () => ({stage: "make-decision", reviewTrack: "direction", materials: {
      raw_requirement: "R-1: user needs one small outcome", research_context: "Research: the existing packet builder is the only current producer; source runtime/review/provider-material-projection.mjs; known: one builder; unknown: concurrent writers; conflict: none.", objective_facts: "Current tool has an existing packet builder",
      convergence_outline: "Question: what boundary is needed? Constraint: preserve the user's scope. Failure: scope expansion. Smaller reversible options remain open.",
      current_selection: "Keep the existing packet builder", alternatives: "Add a second packet builder",
      selection_rationale: "Reuse keeps the single packet owner", key_assumptions: "The current builder still satisfies the review contract",
    }}), false],
  ];
  it.each(controls)("preserves %s applicability", (_name, input, expectedLens) => {
    const b = packet(input());
    try {
      const paths = b.deliveryManifest.map(entry => entry.path);
      expect(paths.includes(lensPath)).toBe(expectedLens);
      expect(existsSync(join(b.bundleRoot, lensPath))).toBe(expectedLens);
      if (expectedLens) expect(readFileSync(join(b.bundleRoot, lensPath)).equals(lensBytes())).toBe(true);
      else expect(readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8")).not.toContain(lensPath);
    } finally { b.dispose(); }
  });
});

describe("optional requirement and risk indexes", () => {
  const indexMaterials = () => ({
    raw_requirement: "R-1: one small outcome",
    requirement_index: "R-1 | original ref+sha256: prd.md#R-1 @ 1-8 | user reply: 2026-11-01T09:12+08:00",
  });
  it("delivers the new detail and post build-plan index keys without dropping them", () => {
    const detail = packet({stage: "make-decision", reviewTrack: "detail", materials: {
      ...indexMaterials(),
      approved_direction: "D-1: implement that outcome with bounded scope",
      per_package_projection: "P1 | scope: one outcome | plan: bounded change | acceptance: AC-1 | risk: none known | source_ref: decision-log.md#L3",
    }});
    try {
      expect(detail.discarded_facts).toEqual([]);
      const text = detail.deliveryManifest.map(entry => readFileSync(join(detail.bundleRoot, entry.path), "utf8")).join("\n");
      expect(text).toContain("R-1 | original ref+sha256");
      expect(text).toContain("P1 | scope: one outcome");
    } finally { detail.dispose(); }
    const post = packet({stage: "build-plan", activationCohort: "post", materials: {
      ...indexMaterials(),
      draft_spec: "AC-1: actual outcome", acceptance_criteria: "AC-1: actual outcome",
      phase_authorities: {"phases/P1.md": "# Phase P1\nphysical write set: src/app.mjs\n"},
      phase_index: "## Execution Index\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| P1 | phases/P1.md | phase-p1 | src/app.mjs | none | build-code |\n",
      phase_risk_index: "P1 | failure: wrong consumer | rollback: revert | external: none | irreversible: none | owner: build-code | uncovered: none",
      decision_log: "user reply 2026-11-01T09:12+08:00; confirmed: one bounded outcome",
    }});
    try {
      expect(post.discarded_facts).toEqual([]);
      const text = post.deliveryManifest.map(entry => readFileSync(join(post.bundleRoot, entry.path), "utf8")).join("\n");
      expect(text).toContain("phase_risk_index");
      expect(text).toContain("failure: wrong consumer");
      expect(text).toContain("decision_log");
    } finally { post.dispose(); }
  });

  it("keeps the indexes optional so an index-free request still builds", () => {
    const detail = packet({stage: "make-decision", reviewTrack: "detail", materials: {
      raw_requirement: "R-1: one small outcome", approved_direction: "D-1: implement that outcome with bounded scope",
    }});
    try {
      expect(detail.discarded_facts).toEqual([]);
      const instructions = readFileSync(join(detail.bundleRoot, "review-instructions.md"), "utf8");
      expect(instructions).not.toContain("Supplied material is incomplete");
      expect(detail.deliveryManifest.some(entry => entry.path === "review-instructions.md")).toBe(true);
    } finally { detail.dispose(); }
  });
});

// ORACLE-P3-REVIEW-CONTRACT: one standard home, eight material faces.
// The shared first sentence and twelve questions live in
// skills/wh-review/references/questions-and-faces.md (SKILL.md is only a router)
// and must also open every generated instruction, so the same words cannot drift.
const SHARED_SENTENCE = "第一句只判所属包意图兑现了没有：差在哪、谁吃亏；只列字段、编号、齐备不算审过。";
// 这里读的是「共用 N 问」这个自称，不是某个固定数字。P20/T002 把条数从十一
// 扩到十二并整体改名，若这里写死字面，下次加问就又要改测试——那正是
// 2026-12-01 已删掉的「逐条字面锁」换了个位置重犯。所以：
// 标题用正则认「共用十?[一二三四五六七八九十\d]+问」，取实际命中的那一段当锚。
const SHARED_QUESTIONS_HEAD_PATTERN = /共用\s*十[一二三四五六七八九]问|共用\s*\d{1,2}问/u;
const SHARED_QUESTIONS_HEAD = SHARED_QUESTIONS_HEAD_PATTERN.source;
function sharedQuestionsHead(text) {
  return text.match(SHARED_QUESTIONS_HEAD_PATTERN)?.[0] ?? null;
}
const standard = () => readFileSync(new URL("../../skills/wh-review/references/questions-and-faces.md", import.meta.url), "utf8");
// 过去这里有一份 ELEVEN 字面表，要求这 11 条问句逐个都在。加问或改写任意一条就撞锁，
// 于是有人为了过测试去改设计而不是改问。按 2026-12-01 用户指令删掉逐条字面锁。
// 现在只核「本节之内还能读到带编号的问句」：把问句清空会红，加问或改写不会红。
// 条数与措辞不锁——但「本节的编号条目数不少于本节自称的数字」这条下限保留：
// 它抓的是「标题还写十二问、正文已经删到三条」这种自相矛盾，不锁任何一版数字。
// 本仓两种载体都认：技能正文是 `## 共用 N 问` 标题（读到下一个标题为止），
// 生成的指令是「共用 N 问：1 …」内联（没有下一个标题，取固定长度窗口）。
function sharedQuestionsBlock(text) {
  const section = text.match(/^#{1,3}\s*(共用\s*(?:十[一二三四五六七八九]|\d{1,2})问)\s*$/mu);
  const head = section?.[1] ?? sharedQuestionsHead(text);
  if (head === null) return "";
  const at = section ? section.index + section[0].indexOf(head) : text.indexOf(head);
  const tail = text.slice(at + head.length);
  const end = tail.search(/\n#{1,2} /u);
  return end < 0 ? tail.slice(0, 2000) : tail.slice(0, end);
}
function readsNumberedQuestion(text) {
  return /(?:^|[\s：:])\d{1,2}\s*[.．、]?\s*[^\s\d。；]{2,}/u.test(sharedQuestionsBlock(text));
}
// 只核「≥1 条」会放过「11 条删到 1 条」。这里按块内自称的数量做下限：本节开头若写了
// 「共用 N 问」，编号条目数不得少于该数；没自称就不设下限（不锁措辞、不锁条数）。
function countsNumberedQuestions(text) {
  return (sharedQuestionsBlock(text).match(/(?:^|[\s：:])\d{1,2}\s*[.．、]\s*[^\s\d。；]{2,}/gu) || []).length;
}
// 「共用十二问」曾在这里被读成 11：旧映射写的是 indexOf(字) + 10，
// 而「十二」是 10+2，indexOf("二")=1 得 11，整整少一条。P20/T002 修两处：
// ① 十X 的映射改成 10 + (序号 + 1)，即 10 + indexOf + 1；
// ② 数字形态（「共用12问」「共用 12 问」）直接读数字，不再走中文映射兜底。
// 自检：十一问→11、十二问→12、十二问的数字形态→12、十三问→13、无自称→0。
function declaredQuestionCount(text) {
  const head = text.match(/(?:共用)\s*(?:十\s*([一二三四五六七八九])|([两二三四五六七八九十\d]{1,3}))\s*问/u);
  if (!head) return 0;
  if (head[1]) return "一二三四五六七八九".indexOf(head[1]) + 11;
  if (/^\d+$/.test(head[2])) return Number(head[2]);
  const map = { 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  return map[head[2]] ?? 0;
}
// 第 1 问改成强制产出后的形状：三列表头与两个锚名。删任一处即红；措辞可改写。
const INTENT_TABLE_HEADERS = ["意图", "兑现", "没兑现"];
const FINDING_ANCHORS = ["requirement_ref", "intent_ref"];
const UNIT_FORBIDDEN = ["decision_log", "spec", "phase_authorities", "requirement_index", "research", "design", "self_assessment"];

describe("one standard home with eight faces", () => {
  // 2026-12-04（stage-close 的「仍适用判据必须打破一次」）：**原测试只解析数字，不查一致性**——
  // 把生成指令里一处「共用十二问」改回「共用十一问」，`declaredQuestionCount` 只会读到 11，
  // 而断言用的是 `toBeGreaterThanOrEqual`，所以**60 条全绿也发现不了**。
  // 这条补上：生成指令里**不许出现旧称「共用十一问」**（同一次输出里两种称号并存，读的人不知道按几问答）。
  it("never ships the retired 共用十一问 label in generated instructions", () => {
    // 只取**真实可组合**的面（其它组合本身会抛 MATERIAL_INCOMPLETE，与本题无关）：
    const combos = [
      ["build-code", null], ["build-code", "phase"], ["build-code", "terminal"],
      ["build-plan", null],
    ];
    for (const [stage, scope] of combos) {
      const out = reviewInstructionsFor(stage, null, false, scope);
      expect(out, `${stage}/${scope} 的生成指令里仍有旧称「共用十一问」`).not.toContain("共用十一问");
      expect(out, `${stage}/${scope} 的生成指令里读不到「共用十二问」`).toContain("共用十二问");
    }
  });
  it("keeps the shared first sentence and the shared questions block in the review skill", () => {
    const text = standard();
    expect(text).toContain(SHARED_SENTENCE);
    expect(sharedQuestionsHead(text), "技能正文读不到「共用 N 问」这一节标题").not.toBeNull();
    expect(readsNumberedQuestion(text), "共用问句节只剩标题、读不到任何编号问句").toBe(true);
    expect(countsNumberedQuestions(text), "共用问句节里编号问句少于本节自称的数量（删掉了几条却在标题里还写那么多）")
      .toBeGreaterThanOrEqual(declaredQuestionCount(text) || 0);
    const card = readFileSync(new URL("../../skills/wh-review/contracts/unit-card.md", import.meta.url), "utf8");
    for (const header of INTENT_TABLE_HEADERS) {
      expect(card, `unit-card.md 缺意图对齐表表头「${header}」：第 1 问的强制产出形状不见了`).toContain(header);
    }
    for (const anchor of FINDING_ANCHORS) {
      expect(card, `unit-card.md 缺 finding 锚「${anchor}」：无锚的 finding 又会通过`).toContain(anchor);
    }
    // 必须是真表格行（三列），不是散文里提了一句「意图→兑现→没兑现」。
    expect(card, "unit-card.md 缺三列表表格行：图/散文提到不算，表格被删即红")
      .toMatch(/^\|[^\n|]*意图[^\n|]*\|[^\n|]*兑现[^\n|]*\|[^\n|]*没兑现[^\n|]*\|/mu);
    const routing = readFileSync(new URL("../../skills/wh-review/references/unit-routing.md", import.meta.url), "utf8");
    for (const face of ["make-decision", "build-plan", "build-prd", "build-code"]) expect(routing).toContain(face);
    for (const face of ["decision-maker", "task-maker", "phase-maker", "run-phase"]) expect(routing).toContain(face);
  });

  it("opens every generated instruction with the same first sentence and the shared questions", () => {
    for (const instruction of [
      reviewInstructionsFor("make-decision", "detail"),
      reviewInstructionsFor("build-plan"),
      reviewInstructionsFor("build-code", null, false, "phase"),
      reviewInstructionsFor("build-code", null, false, "terminal"),
    ]) {
      expect(instruction).toContain(SHARED_SENTENCE);
      expect(sharedQuestionsHead(instruction), "生成的指令读不到「共用 N 问」自称").not.toBeNull();
      expect(readsNumberedQuestion(instruction),
        "生成的审查指令里共用问句节只剩标题、读不到编号问句").toBe(true);
      expect(instruction.indexOf(SHARED_SENTENCE)).toBeLessThan(400);
    }
  });

  it("no longer splits one face into two question lanes", () => {
    for (const instruction of [
      reviewInstructionsFor("build-plan", null, false, null, null, "full", "red"),
      reviewInstructionsFor("build-plan", null, false, null, null, "full", "blue"),
      reviewInstructionsFor("make-decision", "detail", false, null, null, "full", "red"),
      reviewInstructionsFor("make-decision", "detail", false, null, null, "full", "blue"),
    ]) {
      expect(instruction).not.toContain("role=red");
      expect(instruction).not.toContain("role=blue");
      expect(instruction).not.toContain("方案成立吗 —");
      expect(instruction).not.toContain("范围越界吗 —");
    }
    expect(reviewInstructionsFor("build-plan", null, false, null, null, "full", "red"))
      .toBe(reviewInstructionsFor("build-plan", null, false, null, null, "full", "blue"));
  });
});

describe("eight material faces carry the original words and the intent", () => {
  const faces = [
    ["make-decision/direction", () => ({ stage: "make-decision", reviewTrack: "direction", materials: {
      raw_requirement: "R-1: original words", research_context: "Research: source spec.md; known: one; unknown: none; conflict: none.",
      objective_facts: "Current fact", convergence_outline: "One bounded option",
      current_selection: "Keep it", alternatives: "Drop it", selection_rationale: "It is bounded", key_assumptions: "It holds",
    } })],
    ["make-decision/detail", () => ({ stage: "make-decision", reviewTrack: "detail", materials: {
      raw_requirement: "R-1: original words", approved_direction: "D-1: directed",
    } })],
    ["build-plan", () => ({ stage: "build-plan", materials: {
      raw_requirement: "R-1: original words", approved_spec: "AC-1: actual", acceptance_criteria: "AC-1: actual",
      draft_plan: "P1", draft_tasks: "T1",
    } })],
    ["build-plan.profiles.post", () => ({ stage: "build-plan", activationCohort: "post", materials: {
      raw_requirement: "R-1: original words", decision_baseline: "D-1: confirmed",
      draft_spec: "AC-1: actual", acceptance_criteria: "AC-1: actual",
      phase_authorities: { "phases/P1.md": "# Phase P1\nphysical write set: src/app.mjs\n" },
      phase_index: "## Execution Index\n| phase | authority ref | semantic anchor | write set | dependency | consumer |\n| --- | --- | --- | --- | --- | --- |\n| P1 | phases/P1.md | phase-p1 | src/app.mjs | none | build-code |\n",
    } })],
    ["build-prd", () => ({ stage: "build-prd", reviewKind: "build_prd", materials: {
      raw_requirement: "R-1: original words", decision_log: "D-1", prd: "Current PRD", task_map: "T1",
      design_facts: "CLI", quality_facts: "packet only",
    } })],
    ["build-code/phase", () => ({ stage: "build-code", reviewScope: "phase", materials: {
      raw_requirement: "R-1: original words", approved_spec: "AC-1: actual", acceptance_criteria: "AC-1: actual", test_evidence: "Owned output",
    } })],
    ["build-code/terminal", () => ({ stage: "build-code", reviewScope: "terminal", source: {}, materials: verify() })],
  ];

  it.each(faces)("accepts the intent slots and delivers them on %s", (_name, input) => {
    const ruleOf = (spec) => spec.stage === "build-plan" && spec.activationCohort === "post"
      ? reviewRuleFor("build-plan", null, null).profiles.post
      : spec.reviewKind === "build_prd"
        ? reviewRuleFor("build-prd")
        : reviewRuleFor(spec.stage, spec.reviewTrack ?? null, spec.reviewScope ?? null);
    const rule = materialAllowlistForRule(ruleOf(input()));
    const terminal = _name === "build-code/terminal";
    if (terminal) {
      // The terminal face cannot carry the intent slots yet: the frozen rule
      // equality in tests/contract/terminal-chain.test.mjs:13 (outside this
      // write set) rejects any added key. This is recorded as a named
      // incomplete in quality/evidence/p3/acceptance-readback.md; it is NOT
      // asserted as an acceptable state here, so the suite cannot lock the gap in.
      for (const key of ["changed_files", "implementation_assessment", "test_context", "open_risks"]) expect(rule.required).toContain(key);
    } else {
      // P20/T003 把八个核心单元的原则两槽移进了 required，其余面仍是可选。
      // 旧断言写死 `rule.optional`，那等于要求「principle_check 必须可选」——
      // 正是本卡要改掉的旧状态。现在按该面自己的实际位置判：required 或 optional
      // 任一即可，两个都没有才算红。这样加槽、移槽都不会逼人改设计来过测试。
      for (const key of ["intent_translation", "principle_check"]) {
        expect([...rule.required, ...rule.optional], `${_name} 的 ${key} 既不在 required 也不在 optional`)
          .toContain(key);
      }
    }
    const b = packet({ ...input(), materials: terminal ? input().materials : { ...input().materials, intent_translation: "R-1 -> delivered by P1", principle_check: "P-002: no false green" } });
    try {
      expect(b.discarded_facts).toEqual([]);
      const text = b.deliveryManifest.map(entry => readFileSync(join(b.bundleRoot, entry.path), "utf8")).join("\n");
      if (terminal) expect(text).toContain("actual code");
      else {
        expect(text).toContain("R-1: original words");
        expect(text).toContain("R-1 -> delivered by P1");
        expect(text).toContain("P-002: no false green");
      }
    } finally { b.dispose(); }
  });

  it("delivers the intent-to-delivery reconciliation slot on the detail, plan and code faces", () => {
    const rows = "R-1 | P1 | AC-1 evidence | build-code | deleting R-1 turns the P1 acceptance red";
    const detail = packet({ stage: "make-decision", reviewTrack: "detail", materials: {
      raw_requirement: "R-1", approved_direction: "D-1", intent_reconciliation: rows,
    } });
    try {
      expect(detail.discarded_facts).toEqual([]);
      const text = detail.deliveryManifest.map(entry => readFileSync(join(detail.bundleRoot, entry.path), "utf8")).join("\n");
      expect(text).toContain("deleting R-1 turns the P1 acceptance red");
    } finally { detail.dispose(); }
  });

  it("keeps the code phase face's original words and intent optional rather than a blocking gate", () => {
    const b = packet({ stage: "build-code", reviewScope: "phase", materials: {
      approved_spec: "AC-1: actual", acceptance_criteria: "AC-1: actual", test_evidence: "Owned output",
    } });
    try {
      expect(b.discarded_facts).toEqual([]);
      const instructions = readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8");
      expect(instructions).not.toContain("Supplied material is incomplete: raw_requirement");
      expect(instructions).toContain(SHARED_SENTENCE);
    } finally { b.dispose(); }
  });
});

describe("unit card and unit section material contracts", () => {
  const cardMaterials = () => ({
    unit_material: "# Decision package card\nintent: R-1 delivered by P1",
    intent_translation: "R-1 -> the package card must name the user-visible change",
    source_refs: "decision-log.md#p3\nphases/P3.md",
    context_packet: "quality/evidence/p3/context.json",
    principle_source: UNIT_PRINCIPLE,
    principle_check: "P-004 → 这张卡自称交付了 R-1 → 改动要能被弄坏必红",
  });
  const sectionMaterials = () => ({
    unit_material: "## Task section\nchanges one seam of the review skill",
    intent_translation: "R-2 -> this section narrows the review input",
    source_refs: "tasks/T006.md",
    context_packet: "quality/evidence/p3/context.json",
    principle_source: UNIT_PRINCIPLE,
    principle_check: "P-004 → 本节收窄审查输入 → 收窄后的断言仍要能弄坏必红",
  });

  it("UNIT-BOUND only an own registered card unit avoids the full post stage contract", () => {
    const request = materials => ({ stage: "build-plan", activation_cohort: "post", materials });
    for (const unit of ["card", "phase-maker"]) expect(() => validateBuildPlanRequest(request({ unit, ...cardMaterials() }))).not.toThrow();
    for (const unit of ["", "unknown", {}, null, false]) expect(() => validateBuildPlanRequest(request({ unit, ...cardMaterials() }))).toThrow(/unknown unit/);
    expect(() => validateBuildPlanRequest(request(Object.assign(Object.create({ unit: "card" }), cardMaterials())))).toThrow(/plain object/);
    expect(() => validateBuildPlanRequest(request(cardMaterials()))).toThrow(/decision_baseline/);
    expect(() => validateBuildPlanRequest({ ...request(cardMaterials()), unit: "card", surface: "unit/card" })).toThrow(/decision_baseline/);
    expect(() => validateBuildPlanRequest(request({ unit: "section", ...sectionMaterials() }))).toThrow(/unit section.*stage review identity/);
  });

  it("UNIT-GLOBAL-BUDGET keeps full author carriers independent of bounded context and reconciles every declared Phase", () => {
    const source={intent_translation:"one visible result",source_refs:["spec.md#original"],context_packet:"original source",principle_source:UNIT_PRINCIPLE,principle_check:"P-004 → 这份产物自称完整 → 删掉一段必须红"};
    const plan={spec:"Complete specification including Appendix A",phase_authorities:{"phases/P1.md":"# Phase P1\nComplete Phase body"},phase_index:"## Execution Index\n| phase | authority ref |\n| --- | --- |\n| P1 | phases/P1.md |\n"};
    const request=(unit,body)=>({stage:unit==="spec-maker"?"make-decision":unit==="spec-prd"?"build-prd":"build-plan",...(unit==="spec-maker"?{review_track:"detail"}:unit==="spec-prd"?{review_kind:"build_prd"}:{}),activation_cohort:"post",materials:{unit,unit_material:body,...source}});
    for(const unit of ["spec-specify","spec-prd"]){
      expect(()=>validateBuildPlanRequest(request(unit,"x".repeat(BULK_CARRIER_LIMIT_BYTES)))).not.toThrow();
      const large=request(unit,"x\n".repeat(BULK_CARRIER_LIMIT_BYTES+1));
      expect(()=>validateBuildPlanRequest(large)).not.toThrow();
      const built=buildReviewMaterials({attachmentRoot:root(),stage:large.stage,reviewKind:large.review_kind,materials:large.materials});
      try{
        const pointerEntry=built.deliveryManifest.find(entry=>entry.path.startsWith("materials/")&&entry.path.includes("unit_material"));
        const pointer=JSON.parse(readFileSync(join(built.bundleRoot,pointerEntry.path),"utf8"));
        const index=JSON.parse(readFileSync(join(built.bundleRoot,pointer.shard_index_ref),"utf8"));
        expect(index.shards.length).toBeGreaterThan(40);
        for(const shard of index.shards)expect(shard.bytes).toBeLessThan(BULK_CARRIER_LIMIT_BYTES);
      }finally{built.dispose();}
      const over=request(unit,"Complete artifact");over.materials.context_packet="x".repeat(UNIT_INLINE_LIMIT_BYTES);expect(()=>validateBuildPlanRequest(over)).not.toThrow();
    }
    for(const unit of ["spec-plan","spec-maker"]){
      expect(()=>validateBuildPlanRequest(request(unit,plan))).not.toThrow();
      expect(()=>validateBuildPlanRequest(request(unit,{...plan,phase_authorities:{}}))).toThrow(/physical files|phase_authorities/);
      expect(()=>validateBuildPlanRequest(request(unit,{...plan,phase_authorities:{"phases/P1.md":{ref:"phase.md",sha256:"a".repeat(64)}}}))).toThrow(/missing or invalid/);
      expect(()=>validateBuildPlanRequest(request(unit,{...plan,prd:"unrequested extra artifact"}))).toThrow(/unit_material requires either the spec-maker increment package.*or the historical \{spec, phase_authorities, phase_index\} plan shape/);
    }
  });

  it("builds both unit faces with their own contract and identity", () => {
    for (const [unit, materials, contract] of [["card", cardMaterials(), "contracts/unit-card.md"], ["section", sectionMaterials(), "contracts/task.md"]]) {
      const b = buildReviewMaterials({ attachmentRoot: root(), unit, materials });
      try {
        expect(b.deliveryManifest.some(entry => entry.path === contract), `${unit} contract`).toBe(true);
        expect(b.deliveryManifest.some(entry => entry.path === "contracts/provider-protocol.md")).toBe(true);
        expect(b.discarded_facts).toEqual([]);
        const text = b.deliveryManifest.map(entry => readFileSync(join(b.bundleRoot, entry.path), "utf8")).join("\n");
        expect(text).toContain(materials.intent_translation);
        expect(text).toContain(materials.unit_material);
        const manifest = JSON.parse(readFileSync(join(b.bundleRoot, "manifest.json"), "utf8"));
        expect(manifest.surface).toBe(`unit/${unit}`);
      } finally { b.dispose(); }
    }
    expect(unitMaterialRule("card").contract).not.toBe(unitMaterialRule("section").contract);
  });

  // P20/T003：六个核心单元把原则两槽移进 required，其余单元留可选。
  // 这里按矩阵实际值判，不重抄一份名单：名单一旦重抄就成了第二份权威，
  // 加单元或移槽时两处会各说一套。
  it("puts the principle pointer and the author check in required for exactly the eight core units", () => {
    const core = ["decision-maker", "phase-maker", "task-maker", "run-phase", "spec-specify", "spec-plan", "spec-prd", "spec-maker"];
    const matrix = JSON.parse(readFileSync(new URL("../../runtime/review/stage-materials.json", import.meta.url), "utf8"));
    for (const unit of core) {
      const rule = matrix.units[unit];
      expect(rule.required, `${unit} principle_source 未进 required`).toContain("principle_source");
      expect(rule.required, `${unit} principle_check 未进 required`).toContain("principle_check");
      // 只放开原则这一个文件：三样旧禁令必须还在 forbidden 里。
      for (const key of ["spec", "research", "design"]) {
        expect(rule.forbidden, `${unit} 的 ${key} 被放开了`).toContain(key);
      }
      expect(rule.forbidden, `${unit} 把原则文件列进了 forbidden`).not.toContain("specs/Principles/README.md");
    }
    // P22/T005（N-049）改了这里的口径：`card`／`section` 也进 required。
    // 原来这两面留可选，结果是代码审查路径拿不到原则切片（37 条 finding 带锚 0 条）。
    // 八支核心单元仍按上面的清单逐个判，本行只把两个通用面从「可选」翻成「必填」。
    for (const unit of ["card", "section"]) {
      expect(matrix.units[unit].required, `${unit} 没有原则槽：代码审查面拿不到原则切片`).toContain("principle_source");
    }
  });

  it("refuses principle_source carrying text instead of a pointer plus sha256", () => {
    // 形态只认「路径#锚 sha256=<64 位小写hex>」；内联十五条正文会被拒。
    const good = `specs/Principles/README.md#p-004-不许假绿 sha256=${"a".repeat(64)}`;
    expect(() => assertPrincipleSourceShape(good, "unit/card")).not.toThrow();
    expect(() => assertPrincipleSourceShape(undefined, "unit/card")).not.toThrow();
    for (const bad of [
      "P-004 不许假绿：验收必须能被弄坏",
      "specs/Principles/README.md",
      `specs/Principles/README.md#p-004 sha256=${"A".repeat(64)}`,
      `specs/Principles/README.md#p-004 sha256=${"a".repeat(63)}`,
    ]) {
      expect(() => assertPrincipleSourceShape(bad, "unit/card"), bad).toThrow(/MATERIAL_INCOMPLETE.*principle_source/);
    }
  });

  it("generates the principle slots' reading contract into the core unit instruction", () => {
    // 生成规则三件（从哪读／挑哪几条／挑不出写什么）必须在跑出来的指令里，
    // 否则「必填」只是一格空白，作者只能凭猜填。
    // sha256 现在被真校验（P20 原则切片）：夹具不能再填假摘要，用 README 实际摘要。
    const readmeSha = createHash("sha256").update(readFileSync(new URL("../../specs/Principles/README.md", import.meta.url))).digest("hex");
    for (const unit of ["decision-maker", "task-maker", "spec-prd"]) {
      const b = buildReviewMaterials({ attachmentRoot: root(), unit, materials: {
        ...cardMaterials(), ...(unit === "task-maker" ? sectionMaterials() : {}),
        principle_source: `specs/Principles/README.md#p-004-不许假绿 sha256=${readmeSha}`,
        principle_check: "P-004 → 本条 finding 依赖的命令退 0 判过 → 改成弄坏必红",
      } });
      try {
        const text = readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8");
        expect(text, `${unit} 指令缺原则两槽的读取契约`).toContain("principle_source");
        expect(text, `${unit} 指令缺 unavailable 契约`).toContain("unavailable");
        expect(text, unit === "spec-prd" ? "" : "x").not.toBe("never");
      } finally { b.dispose(); }
    }
  });

  it("records missing unit material as a coverage limit instead of a pass", () => {
    // 原则指针缺失在 P22/T005 之后是具名拒绝、不是覆盖限制；这一条测的是
    // 「其余必填件缺失只记覆盖限制」，所以给全原则两槽、只留一件没给。
    const b = buildReviewMaterials({ attachmentRoot: root(), unit: "card", materials: { unit_material: "the card only", principle_source: UNIT_PRINCIPLE, principle_check: "P-004 → 只读了卡本身 → 补读来源" } });
    try {
      expect(readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8")).toContain("Supplied material is incomplete:");
    } finally { b.dispose(); }
  });

  it("rejects whole-document inlining and undeclared unit keys instead of dropping them", () => {
    for (const key of UNIT_FORBIDDEN) {
      expect(() => buildReviewMaterials({ attachmentRoot: root(), unit: "card", materials: { ...cardMaterials(), [key]: "the whole document" } }))
        .toThrow(/MATERIAL_FORBIDDEN/);
    }
    expect(() => buildReviewMaterials({ attachmentRoot: root(), unit: "section", materials: { ...sectionMaterials(), design_notes: "executioner design" } }))
      .toThrow(/MATERIAL_FORBIDDEN.*design_notes/);
  });

  it("rejects an unknown unit face", () => {
    expect(() => buildReviewMaterials({ attachmentRoot: root(), unit: "package", materials: cardMaterials() })).toThrow(/MATERIAL_INCOMPLETE|unknown unit/i);
  });
});

describe('STAGE-TRANSPORT bounded complete post design documents', () => {
  const rule = () => reviewRuleFor('build-plan', null, null).profiles.post;
  const materials = () => ({ decision_baseline: 'Confirmed source', draft_spec: 'Whole design', acceptance_criteria: 'Whole AC', phase_authorities: { 'phases/P1.md': '# Phase P1\ncomplete body\n' }, phase_index: '## Execution Index\n| phase | authority ref |\n| --- | --- |\n| P1 | phases/P1.md |\n' });
  const bulkBytes = value => Buffer.byteLength(JSON.stringify(value.phase_authorities, null, 2) + '\n');
  it('accepts exactly the shared phase and spec envelope', () => {
    const value = materials(); value.draft_spec = 's'.repeat(BULK_CARRIER_LIMIT_BYTES - bulkBytes(value));
    expect(() => measureMaterialBytes(rule(), value)).not.toThrow();
  });
  it('keeps both constants as inline/shard thresholds without raising them or hard-rejecting large bodies', () => {
    const value = materials(); value.draft_spec = 's'.repeat(BULK_CARRIER_LIMIT_BYTES - bulkBytes(value) + 1);
    expect(UNIT_INLINE_LIMIT_BYTES).toBe(307200); expect(BULK_CARRIER_LIMIT_BYTES).toBe(4 * 1024 * 1024);
    expect(() => measureMaterialBytes(rule(), value)).not.toThrow();
  });
  it('no longer hard-rejects the nonbulk aggregate over 300 KiB because large bodies shard', () => {
    const value = materials(); value.acceptance_criteria = 'a'.repeat(UNIT_INLINE_LIMIT_BYTES);
    expect(() => measureMaterialBytes(rule(), value)).not.toThrow();
  });
  it('still validates draft metadata objects without treating them as text', () => {
    const value = materials(); value.draft_spec = { note: 'x'.repeat(UNIT_INLINE_LIMIT_BYTES) };
    expect(() => measureMaterialBytes(rule(), value)).not.toThrow();
  });
  it('admits a draft string over 300 KiB outside the post Phase contract for automatic sharding', () => {
    const value = materials(); value.draft_spec = 's'.repeat(UNIT_INLINE_LIMIT_BYTES + 1);
    expect(() => measureMaterialBytes({ required: ['draft_spec'], optional: [], generated: [] }, value)).not.toThrow();
  });
});

// ORACLE-P3-REVIEW-MATERIAL-FACES: a document cannot enter a packet by being
// split across legal keys, and the four unit identities the skills declare must
// resolve to a real material rule.
describe("packet byte budget and unit identities", () => {
  const big = "x".repeat(120 * 1024);
  // P22/T005：`source_bundle=diff` 的面必须交「审的是哪一份字节」与基线 commit。
  const scopedDiff = () => { const dir = root(); const path = join(dir, "scoped.diff"); writeFileSync(path, "diff --git a/a b/a\n@@ -1 +1 @@\n+x\n"); return path; };
  const card = {
    unit_material: "# Card", intent_translation: "R-1 -> delivered", source_refs: "spec#p5",
    context_packet: "quality/evidence/p3/context.json",
    // P22/T005：`card`／`section` 也进 required，夹具必须真给原则指针。
    principle_source: UNIT_PRINCIPLE,
    principle_check: "P-004 → 这条 finding 只靠命令退 0 → 改成弄坏必红",
  };

  it("shards large legal unit bodies instead of refusing the 300 KiB aggregate, and still refuses undeclared whole-document keys", () => {
    const b = buildReviewMaterials({ attachmentRoot: root(), unit: "card", materials: { ...card, unit_material: "x".repeat(UNIT_INLINE_LIMIT_BYTES + 1024), intent_translation: "y".repeat(120 * 1024) } });
    try {
      const pointer = JSON.parse(readFileSync(join(b.bundleRoot, b.deliveryManifest.find(entry => entry.path.startsWith("materials/") && entry.path.includes("unit_material")).path), "utf8"));
      expect(pointer.shard_index_ref).toBeTruthy();
    } finally { b.dispose(); }
    let error = null;
    try {
      buildReviewMaterials({ attachmentRoot: root(), unit: "card", materials: { ...card, spec: big } });
    } catch (caught) { error = caught; }
    expect(error, "whole-document keys remain forbidden").not.toBeNull();
    expect(error.code).toBe("MATERIAL_FORBIDDEN");
  });

  it("delivers a real decision log inline and shards a decision log over 4 MiB into bounded attachments", () => {
    const small = buildReviewMaterials({ attachmentRoot: root(), stage: "build-prd", reviewKind: "build_prd", materials: {
      decision_log: "z".repeat(198272), prd: "Current PRD", task_map: "T1",
      design_facts: "CLI", quality_facts: "packet only",
    } });
    try { expect(small.deliveryManifest.some(entry => entry.path.includes("decision_log"))).toBe(true); }
    finally { small.dispose(); }
    const large = buildReviewMaterials({ attachmentRoot: root(), stage: "build-prd", reviewKind: "build_prd", materials: {
      decision_log: "z\n".repeat(BULK_CARRIER_LIMIT_BYTES), prd: "Current PRD", task_map: "T1",
      design_facts: "CLI", quality_facts: "packet only",
    } });
    try {
      const pointerEntry = large.deliveryManifest.find(entry => entry.path.startsWith("materials/") && entry.path.includes("decision_log"));
      const pointer = JSON.parse(readFileSync(join(large.bundleRoot, pointerEntry.path), "utf8"));
      const index = JSON.parse(readFileSync(join(large.bundleRoot, pointer.shard_index_ref), "utf8"));
      expect(index.shards.length).toBeGreaterThan(40);
      expect(index.full_bytes).toBe(2 * BULK_CARRIER_LIMIT_BYTES);
    } finally { large.dispose(); }
  });

  it("shards an implementation carrier over 4 MiB instead of rejecting it", () => {
    const b = buildReviewMaterials({ attachmentRoot: root(), stage: "build-code", reviewScope: "terminal", source: {
      diffPath: (() => { const dir = root(); const p = join(dir, "d.diff"); writeFileSync(p, "diff --git a/a b/a\n@@ -1 +1 @@\n+x\n"); return p; })(),
      capturedHead: "a".repeat(40), baseCommit: "b".repeat(40),
    }, materials: { ...verify(), implementation_assessment: "i\n".repeat(BULK_CARRIER_LIMIT_BYTES) } });
    try {
      const pointerEntry = b.deliveryManifest.find(entry => entry.path.startsWith("materials/") && entry.path.includes("implementation_assessment"));
      const pointer = JSON.parse(readFileSync(join(b.bundleRoot, pointerEntry.path), "utf8"));
      const index = JSON.parse(readFileSync(join(b.bundleRoot, pointer.shard_index_ref), "utf8"));
      expect(index.shards.length).toBeGreaterThan(40);
      expect(index.full_bytes).toBe(2 * BULK_CARRIER_LIMIT_BYTES);
    } finally { b.dispose(); }
  });

  it("sends each unit identity the lens of its own face", () => {
    const instructionFor = (unit, materials) => {
      const b = buildReviewMaterials({ attachmentRoot: root(), unit, materials });
      try { return readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8"); } finally { b.dispose(); }
    };
    for (const unit of ["card", "decision-maker", "phase-maker"]) {
      const text = instructionFor(unit, card);
      expect(text, unit).toContain("Review one unit card");
      expect(text, unit).not.toContain("Review one task section");
    }
    expect(instructionFor("task-maker", card)).toContain("Review one task section");
    const runPhase = buildReviewMaterials({ attachmentRoot: root(), unit: "run-phase",
      materials: { approved_spec: "AC-1", acceptance_criteria: "AC-1", test_evidence: "owned", principle_source: UNIT_PRINCIPLE, principle_check: "P-004 → 审的是代码面 → 引切片原文" },
      source: { diffPath: scopedDiff(), baseCommit: "b".repeat(40) } });
    const runPhaseInstruction = (() => { try { return readFileSync(join(runPhase.bundleRoot, "review-instructions.md"), "utf8"); } finally { runPhase.dispose(); } })();
    const runPhaseText = runPhaseInstruction;
    expect(runPhaseText).toContain("Review one build-code Phase");
    expect(runPhaseText).toContain("不归本面：计划意图、规则正文、测试与材料");
  });

  it("accepts the four unit identities the skills declare", () => {
    for (const unit of ["decision-maker", "phase-maker", "task-maker"]) {
      const rule = unitMaterialRule(unit);
      expect(rule.surface).toBe(`unit/${unit}`);
      expect(rule.contract).toBe(unit === "task-maker" ? "contracts/task.md" : "contracts/unit-card.md");
      const b = buildReviewMaterials({ attachmentRoot: root(), unit, materials: { ...card } });
      try { expect(b.deliveryManifest.some(entry => entry.path === rule.contract)).toBe(true); }
      finally { b.dispose(); }
    }
    const runPhase = unitMaterialRule("run-phase");
    expect(runPhase.contract).toBe("contracts/build-code.md");
    expect(runPhase.surface).toBe("unit/run-phase");
    const b = buildReviewMaterials({ attachmentRoot: root(), unit: "run-phase", source: { diffPath: scopedDiff(), baseCommit: "b".repeat(40) }, materials: {
      approved_spec: "AC-1", acceptance_criteria: "AC-1", test_evidence: "owned test",
      principle_source: UNIT_PRINCIPLE, principle_check: "P-004 → 审的是代码面 → 引切片原文",
    } });
    try { expect(b.deliveryManifest.some(entry => entry.path === "contracts/build-code.md")).toBe(true); }
    finally { b.dispose(); }
  });
});

// P22/T005（ORACLE-P22-REQUEST-REFUSE）：审查入口拿到的材料必须与预期一致。
// 三种缺件各有一个具名拒绝：缺范围清单／缺基线 commit／回件 finding 缺原则锚。
// 「提醒审查者注意」不算解决，入口必须拒派或拒收。
describe("P22 审查入口：缺范围、缺基线、缺原则锚都拒收", () => {
  const README_SHA = createHash("sha256").update(readFileSync(new URL("../../specs/Principles/README.md", import.meta.url))).digest("hex");
  const POINTER = `specs/Principles/README.md#p-004-不许假绿 sha256=${README_SHA}`;
  const unitMaterials = () => ({
    approved_spec: "AC-1: 实际行为", acceptance_criteria: "AC-1: 实际行为", test_evidence: "owned output",
    principle_source: POINTER, principle_check: "P-004 → 本条命中假绿 → 改成弄坏必红",
  });
  const scopedDiff = () => { const dir = root(); const path = join(dir, "p22-scoped.diff"); writeFileSync(path, "diff --git a/a b/a\n@@ -1 +1 @@\n+x\n"); return path; };

  it("refuses a diff-scoped review request with no scope list or no baseline commit", () => {
    // 拒绝落在建包处：请求预检自己的拒绝次序（裸 run-phase 仍是 ROUTE_UNAVAILABLE）是冻结契约，
    // 所以这两条具名拒绝写在 buildReviewMaterials，不放回 validateBuildPlanRequest。
    const build = (materials, source) => buildReviewMaterials({ attachmentRoot: root(), stage: "build-code", activation_cohort: "post",
      materials: { unit: "run-phase", ...materials }, ...(source === undefined ? {} : { source }) });
    // 缺范围清单：没有「审的是哪一份字节」。
    expect(() => build(unitMaterials())).toThrow(/MATERIAL_MISSING: 审查范围清单/);
    // 缺基线 commit：读数对不上。
    expect(() => build(unitMaterials(), { diffPath: scopedDiff() })).toThrow(/MATERIAL_MISSING: 基线 commit/);
    // 两件都在才放行。
    const built = build(unitMaterials(), { diffPath: scopedDiff(), baseCommit: "b".repeat(40) });
    built.dispose();
    // 缺原则字节：`card`／`section` 现在 required，缺了就具名记成「材料不全」，
    // 不再只是静默少一格。真正的**拒派**要等派发侧开始带指针——今天强拒会把
    // 整条真实派发堵死（`wh-review-public-entry-and-ref-resolution` 的
    // UNIT-POOL-5／UNIT-070／UNIT-SPEC01 就在用不带指针的 card 包），所以拒派
    // 归派发侧 owner，不归本卡；本卡只保证「缺了会被点名」。
    const b = buildReviewMaterials({ attachmentRoot: root(), unit: "card", materials: {
      unit_material: "# Card", intent_translation: "R-1 -> delivered", source_refs: "spec#p5",
      context_packet: "quality/evidence/p3/context.json",
    } });
    try {
      expect(readFileSync(join(b.bundleRoot, "review-instructions.md"), "utf8")).toMatch(/Supplied material is incomplete:[^\n]*principle_source/);
    } finally { b.dispose(); }
  });

  it("puts the principle slice into required on the card and section faces too", () => {
    const matrix = JSON.parse(readFileSync(new URL("../../runtime/review/stage-materials.json", import.meta.url), "utf8"));
    for (const unit of ["card", "section"]) {
      expect(matrix.units[unit].required, `${unit} 拿不到原则切片：N-049 的原件是 37 条 finding 带锚 0 条`).toContain("principle_source");
      expect(matrix.units[unit].required).toContain("principle_check");
      expect(matrix.units[unit].generated, `${unit} 的 principle_text 必须由入口生成`).toContain("principle_text");
    }
  });

  it("refuses a review result whose findings carry no principle anchor", () => {
    expect(findingAnchorGaps([{ issue: "少了一条反例", requirement_ref: "R-1" }]))
      .toEqual([expect.stringContaining("finding 1 缺原则锚")]);
    // 有 P-0xx 编号即算有锚。
    expect(findingAnchorGaps([{ issue: "少了一条反例", principle: "P-004" }])).toEqual([]);
    expect(findingAnchorGaps([{ issue: "少了一条反例", note: "引 P-004 那句判真假" }])).toEqual([]);
    // 确实查不到时写 unavailable 加具名原因，也算有锚。
    expect(findingAnchorGaps([{ issue: "少了一条反例", principle: "unavailable", reason: "包内没有 principle_text 切片" }])).toEqual([]);
    // 只写 unavailable 不给原因，等于没锚。
    expect(findingAnchorGaps([{ issue: "少了一条反例", principle: "unavailable" }])).toEqual([expect.stringContaining("finding 1 缺原则锚")]);
  });
});
