// ORACLE-FLOW-STEPS — P5/T007–T009. Independent frozen material oracle.
// Authority: N8 spec FR-ENTRY/FLOW/SKILL/CLOSE; decision-log B/C/D/E/F;
// original 31-skill denominator: archived framework PRD, cross-level shared list.
// Static material coverage only: actual route execution, page generation and cost belong to P7.
import { readFileSync, existsSync, readdirSync, mkdtempSync, realpathSync, mkdirSync, symlinkSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { afterEach, describe, test, expect } from 'vitest';
import { decisionPackages } from '../support/workflow-methods.mjs';
import { projectReading } from '../../tools/cli/check-stage-steps.mjs';
import * as portableWorkflow from '../../runtime/task/portable-workflow-run.mjs';
import { assertStageHandoffPublish } from '../../runtime/task/task-store.mjs';
import * as humanConfirm from '../../runtime/interface/human-confirm.mjs';
import { stageRuntimeMain } from '../../tools/cli/stage-runtime.mjs';
const packages = decisionPackages();
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const path = 'workflows/make-decision';
function read(p) { expect(existsSync(join(root, p)), `required material: ${p}`).toBe(true); return readFileSync(join(root,p),'utf8'); }
const text = level => read(`${path}/${level === 'complex' ? '' : `flows/${level}/`}SKILL.md`);
const steps = level => JSON.parse(read(`${path}/${level === 'complex' ? '' : `flows/${level}/`}steps.json`));
function has(s, re, why) { expect(s, why).toMatch(re); }
function section(s, title) { const lines=s.split('\n'); const start=lines.findIndex(l => /^#{1,6} /.test(l) && l.includes(title)); expect(start,`section ${title}`).toBeGreaterThanOrEqual(0); const rank=lines[start].match(/^#+/)[0].length; let end=start+1; while(end<lines.length && !new RegExp(`^#{1,${rank}} `).test(lines[end])) end++; return lines.slice(start,end).join('\n'); }
function blocks(s) { return [...s.matchAll(/^###\s+(\d+)[.、．]\s+([^\n]+)\n([\s\S]*?)(?=^###\s+\d+[.、．]|^##\s|$(?![\s\S]))/gm)].map(m=>({id:Number(m[1]),title:m[2],body:m[3]})); }
function ordered(s, patterns) { let i=-1; for(const re of patterns) { const tail=s.slice(i+1); const m=re.exec(tail); expect(m,`ordered contract ${re}`).not.toBeNull(); i+=1+m.index+m[0].length; } }
// Only the skill applicability matrix defines one row per skill; other tables
// (e.g. the step projection list) may legitimately repeat a skill name.
function skillMatrixRows(doc) { const lines=doc.split('\n'); const start=lines.findIndex(l => /^\|\s*技能\s*\|\s*适用\s*\|/.test(l)); expect(start,'skill applicability matrix header').toBeGreaterThanOrEqual(0); const rows=[]; for(let i=start+2;i<lines.length && lines[i].startsWith('|');i+=1) rows.push(lines[i]); return rows; }
const shared31 = ['mini-task','talk-with-zhipeng','decision-log','deep-research','anysearch','grill-with-docs','spec-clarify','spec-specify','spec-prd','spec-analyze','testing-system-blueprint','test-routing-advisor','backend-testing','frontend-testing','fullstack-slice-testing','isolated-browser-qa','project-norm-init','design-source-readiness','frontend-prototype-render','frontend-component-quality','wh-review','intake-decision-review','plan-ceo-review','review','simplicity-guard','plan-design-review','architect-code-review','diagnosing-bugs','stage-reflection','stage-handoff','resolving-merge-conflicts'];
const complexBaseline = [
  {
    "step_slug": "load-context",
    "completion_evidence": [
      {
        "kind": "decision_log_section",
        "uri_or_path": "decision-log.md#级别与路线"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      },
      {
        "kind": "task_original_ref",
        "uri_or_path": "ui_source_reply"
      },
      // P1/T005 (FR-P1-002, AC-GATE-001): the frozen oracle was stale at 3 entries;
      // the baseline bytes already carried the 4th (decision-log.md#需求发现与交接).
      // This sync only adds that entry — no production change to step 1.
      {
        "kind": "decision_log_section",
        "uri_or_path": "decision-log.md#需求发现与交接"
      },
    ]
  },
  {
    "step_slug": "outline-hypothesis-talk",
    "completion_evidence": [
      {
        "kind": "talk_original",
        "uri_or_path": "quality/evidence/decision-log-refs/talk/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      },
      {
        "kind": "decision_log_section",
        "uri_or_path": "decision-log.md#原始需求"
      },
    ]
  },
  {
    "step_slug": "research-and-diverge",
    "completion_evidence": [
      {
        "kind": "research_report",
        "uri_or_path": "quality/evidence/research/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "outline-revision-check",
    "completion_evidence": [
      {
        "kind": "quality_evidence",
        "uri_or_path": "quality/evidence/decision-log-refs/requirement-index.md"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "outline-talk",
    "completion_evidence": [
      {
        "kind": "talk_original",
        "uri_or_path": "quality/evidence/decision-log-refs/talk/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "adversarial-direction-check",
    "completion_evidence": [
      {
        "kind": "command_receipt",
        "uri_or_path": "quality/tests/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "direction-advice",
    "completion_evidence": [
      {
        "kind": "review",
        "uri_or_path": "quality/reviews/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "module-breadth-confirm",
    "completion_evidence": [
      {
        "kind": "talk_original",
        "uri_or_path": "quality/evidence/decision-log-refs/talk/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "module-convergence",
    "completion_evidence": [
      {
        "kind": "decision_log_section",
        "uri_or_path": "decision-log.md#每个包定了哪些决定"
      },
      {
        "kind": "task_original_ref",
        "uri_or_path": "facts.jsonl#package-convergence"
      }
    ]
  },
  {
    "step_slug": "detail-advice",
    "completion_evidence": [
      {
        "kind": "review",
        "uri_or_path": "quality/reviews/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "grill-with-docs",
    "completion_evidence": [
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "write-decision-draft",
    "completion_evidence": [
      {
        "kind": "quality_draft",
        "uri_or_path": "quality/evidence/decision-log-refs/drafts/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "stage-end-spec-analyze",
    "completion_evidence": [
      {
        "kind": "quality_evidence",
        "uri_or_path": "quality/evidence/spec-analyze/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "approve-decision",
    "completion_evidence": [
      {
        "kind": "human_confirmation",
        "uri_or_path": "quality/evidence/human-confirmations/"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  },
  {
    "step_slug": "closeout",
    "completion_evidence": [
      {
        "kind": "handoff",
        "uri_or_path": "quality/evidence/handoff/"
      },
      {
        "kind": "cost_ledger",
        "uri_or_path": "main-agent-cost.md"
      },
      {
        "kind": "phase_task_facts",
        "uri_or_path": "facts.jsonl"
      }
    ]
  }
];

for (const pkg of packages) describe('Shared unit methods / '+pkg.dir, () => {
  const unit = name => read('skills/'+(pkg.dir.startsWith('changed/') ? 'changed/' : '')+name+'/SKILL.md');
  // P1/T004 (FR-SPECMAKER-001): spec-maker serves the small route too, and under
  // that route it hands each finished Phase card to the main session rather than
  // waiting for the whole package.
  test('spec-maker serves both routes and hands off each card on the small route', () => {
    const doc = unit('spec-maker');
    expect(doc,'old single-route exclusion retired').not.toMatch(/只服务普通路线(?!与小改动路线)/);
    has(doc,/普通路线/, 'ordinary route still served');
    has(doc,/小改动/, 'small route served');
    // per-card handoff must be readable at the card-writing step; after P5 the
    // index and chat card are merged into step 10, so the card-writing step owns it.
    const card = section(doc,'独立 Phase');
    for(const [name,body] of [[pkg.split ? 'step 6' : 'step 7',card]]) {
      has(body,/小改动/, `${name} names the small route`);
      has(body,/主会话/, `${name} hands the card to the main session`);
      has(body,pkg.split ? /每张卡.*审查.*回读.*交主会话.*不等整批/ : /每写完一张|逐张|一张卡/, `${name} hands off per card, not per package`);
    }
    // registrations must agree with the body
    has(read('skills/catalog.yaml'), /spec-maker[\s\S]{0,400}?小改动/, 'catalog purpose covers both routes');
    const deps = yaml.load(pkg.read('skill-deps.yaml').toString());
    const author = deps.skills.find(row => row.name === 'spec-maker');
    expect(author.trigger).toMatch(pkg.split ? /small.*step4.*step5.*per_phase/ : /small.*step5.*per_phase/);
    // 11-step identity, merged from 12 by P5
    expect((doc.match(/^### \d+\. /gm) ?? []).length).toBe(11);
  });

  // P1/T005 (FR-SPECMAKER-002/003): spec-maker and task-maker each own one
  // dedicated two-track review section, shaped like decision-maker/phase-maker:
  // the unit dispatches both tracks itself, and not dispatching means this unit
  // is not complete. Neither may copy wh-review's question text.
  test('spec-maker and task-maker each own one self-dispatched two-track review section', () => {
    // F9: spec-maker's unit contract is a numbered 11-step section, so its
    // two-track section sits at ### level to keep step 12 inside that parent.
    // Accept either level, but demand exactly one such section per file.
    // Top-level (##) sections only, except spec-maker whose 11-step unit
    // contract keeps its two-track section at ### (F9). Counting ## everywhere
    // else avoids mistaking task-maker's own `### 两路构成…` subsection for a
    // second dedicated section.
    const headsOf = (doc, rank) => [...doc.matchAll(new RegExp(`^${rank} (.+)$`,'gm'))].map(m=>m[1].trim());
    for(const name of ['spec-maker','task-maker']) {
      const doc = unit(name);
      const candidates = name === 'spec-maker'
        ? [...headsOf(doc,'##'), ...headsOf(doc,'###').filter(h=>/同源|异源|两路/.test(h))]
        : headsOf(doc,'##');
      const sections = candidates.filter(h=>/审查/.test(h));
      const dual = sections.filter(h=>/同源|异源|两路/.test(h));
      expect(dual.length, `${name}: exactly one dedicated two-track review section (heads: ${sections.join(' | ')})`).toBe(1);
      const body = section(doc, dual[0]);
      has(body,/同源/,'same-source track named');
      has(body,/异源|外源/,'independent/foreign track named');
      has(body,/自派|自己派|本实例派|本支派/,'the unit dispatches both tracks itself');
      has(body,/未完成/,'not dispatching means the unit is incomplete');
      has(body,/不等主会话|不.{0,6}(?:等|由).{0,6}主会话/,'does not wait for the main session to dispatch');
      // pointer to wh-review rather than a second copy of its questions
      has(body,/skills\/wh-review\/SKILL\.md/,'points at the single review owner');
      // F3: the old check matched an empty string in practice. Copying wh-review's
      // question text must trip this. A second copy shows up as a numbered list of
      // question-shaped items inside the section, which wh-review alone owns.
      // Widened after review: a copy can hide a question mark mid-line
      // (「问题一：…？」「意图兑现：…？答：」). Count question-shaped list items
      // rather than requiring the mark to end the line.
      // Any prose line carrying a question mark counts: a copy may be written as
      // 「问题一：…？」, a bullet, a numbered item, or a colon-headed line.
      const questionLines = (body.match(/^[^\n]*[？?][^\n]*$/gm) ?? [])
        .filter(line => !/wh-review/.test(line)).length;
      // The sections may explain themselves with at most one rhetorical question;
      // a copied twelve-question set is always many more.
      expect(questionLines, `no second copy of the twelve questions (found ${questionLines} question-bearing lines)`).toBeLessThanOrEqual(1);
      expect(body,'no second copy of a question-count claim').not.toMatch(/十二问[^\n]{0,20}(?:如下|分别是|共\s*12)/);
    }
    // step identity after P5: 11 numbered steps, merged from 12
    expect((unit('spec-maker').match(/^### \d+\. /gm) ?? []).length).toBe(11);
    // F9: all eleven numbered steps must live inside the「11 步」parent section.
    // A new ## heading inserted mid-list silently pushes the last step out while
    // the plain count above still says 11.
    const sm = unit('spec-maker');
    const eleven = section(sm,'普通包怎样走完 11 步');
    for(const n of [1,10,11]) has(eleven,new RegExp(`^### ${n}\\. `,'m'),`step ${n} stays inside the 11-step section`);
    expect((eleven.match(/^### \d+\. /gm) ?? []).length,'eleven steps inside the parent section').toBe(11);
    expect((unit('task-maker').match(/^## (?:一|两|三|四|五|六|七|八|九|十)/gm) ?? []).length).toBeGreaterThan(0);
  });

});

// Only the original format carries inline skill matrices, titled paragraphs
// and a combined entry/complex method. Its companion examples remain unchanged.
if (packages.some(pkg => !pkg.split)) {
describe('ORACLE-FLOW-STEPS: preserved complex and explicit route contracts', () => {
  test('root keeps N6 15 slugs and artifact identities, including closeout', () => {
    const s=steps('complex'); expect(s.schema_version).toBe('2.0.0'); expect(s.stage_slug).toBe('make-decision');
    expect(s.steps.map(({step_slug,completion_evidence})=>({step_slug,completion_evidence}))).toEqual(complexBaseline);
    expect(s.steps.map(s=>s.step_id)).toEqual(Array.from({length:15},(_,i)=>i+1));
    for(const step of s.steps) { expect(step.observable_result.trim()).not.toBe(''); expect(step.completion_evidence.length).toBeGreaterThan(0); }
    has(s.steps[7].observable_result,/入口路由|对应流程/,'step 8 routes rather than disabling light routes');
    expect(text('complex')).not.toMatch(/三种分级今天不可实跑/);
  });
  test('entry order uses only entry facts, shows recommendation with first question and explicit choice', () => {
    const s=section(text('complex'),'入口路由');
    // P1/T002 (FR-ENTRY-001): the entry only lists the four levels once and asks
    // once. It no longer calls the entry evaluation or displays the seven entry
    // facts, and no recommendation may stand in for the person's own answer.
    ordered(s,[/这次是普通、小改动、复杂，还是规划？/,/级别与路线/,/未答|未选/]);
    for(const re of [/四档/,/小改动/,/普通/,/复杂/,/规划/,/人工|人答|用户.{0,16}(选择|答)/,/未答/,/不.{0,10}(推荐|默认|代答)/,/diff/,/Phase/]) has(s,re,'entry choice contract');
    expect(s,'old recommended-level writer retired').not.toMatch(/按以下顺序推荐|推荐级别（高亮）|推荐一档/);
    // The retired automation must be unreadable in this section: no entry
    // evaluation call, no seven-fact display, no recommended route.
    expect(s,'entry evaluation no longer demanded').not.toMatch(/evaluateEntryRoute|entry-evaluation\.mjs/);
    expect(s,'seven entry facts no longer displayed').not.toMatch(/七项|boundary_clear|single_outcome|limited_impact|major_architecture/);
    has(s,/级别与路线/,'single decision-log reader section'); has(s,/decision-log|决策记录/,'route authority');
    // The narrowed reader: only the user's own choice plus its own original ref.
    for(const re of [/用户选择/,/原\s*ref/]) has(s,re,'level declaration reads choice and its own original ref');
    for(const re of [/流程步骤/,/实施.{0,8}审查/,/收口/,/验收/,/读不到|缺失/,/复杂/,/缺口/]) has(s,re,'four independent readers and missing-section behavior');
    const rootSteps=steps('complex');
    const routeIndex=JSON.stringify(rootSteps.flows ?? '')+s+read(`${path}/skill-deps.yaml`);
    for(const level of ['small','normal','planning']) for(const file of ['SKILL.md','steps.json']) { expect(routeIndex).toContain(`flows/${level}/${file}`); read(`${path}/flows/${level}/${file}`); }
  });
  for(const [level,count] of [['small',7],['normal',9],['planning',11]]) {
    test(`${level}: every numbered step has a result and a next-step condition`, () => {
      const s=steps(level), doc=text(level), bs=blocks(doc);
      expect(s.stage_slug).toBe('make-decision'); expect(s.steps).toHaveLength(count); expect(bs).toHaveLength(count);
      expect(s.steps.map(x=>x.step_id)).toEqual(Array.from({length:count},(_,i)=>i+1));
      expect(new Set(s.steps.map(x=>x.step_slug)).size).toBe(count); expect(s.steps.at(-1).step_slug).toBe(level === 'normal' ? 'reflect-and-handoff' : 'closeout');
      s.steps.forEach((step,i)=>{ expect(step.step_slug).toMatch(/^[a-z][a-z0-9-]+$/); expect(step.observable_result.trim()).not.toBe(''); expect(step.completion_evidence.length).toBeGreaterThan(0); for(const e of step.completion_evidence) { expect(e.kind).toBeTruthy(); expect(e.uri_or_path).toBeTruthy(); } expect(step.completion_evidence.some(e => e.uri_or_path !== 'facts.jsonl'), `${level} ${step.step_slug} declares a non-facts trace`).toBe(true); expect(bs[i].id).toBe(i+1); expect(bs[i].title).toContain(step.step_slug); has(bs[i].body,/产物[^\n]*[：:][^\n]+/,'actual step output'); has(bs[i].body,/进入[^\n]*条件[^\n]*[：:][^\n]+/,'next step condition'); });
      for(const re of [/调研/,/大纲/,/决策|决定/,/收敛/,/不.{0,8}(写死|限制|固定).{0,15}(问题|提问|问答|轮数)/,/未决.{0,8}清零/,/跳过.{0,12}(不调用|不执行)/]) has(doc,re,'common actions and real skip');
      expect(doc).not.toMatch(/(?:最多|至多|上限[为是：:]?)\s*[1-9一二三四五六七八九十]+\s*(?:个问题|轮问答|轮提问)/);
    });
  }
  test('small: per-Phase pipeline hands off each card; real diff and test failures stay visible', () => {
    const doc=text('small'), b=blocks(doc);
    // P1/T003 (FR-FLOW-001/002): nine steps become seven. Step 5 is the
    // per-Phase pipeline (design one card, hand it to the main session, user
    // confirms, dispatch run-phase, then keep designing the next card).
    expect(b).toHaveLength(7); has(b[1].body,/目标/,'outline goal'); has(b[1].body,/推翻/,'falsifiable outline');
    for(const re of [/方案/,/替代/,/验收/,/后果/]) has(b[3].body,re,'thin convergence is substantive');
    // The researcher hands off to the first package author at step 4. Step 4
    // is `convergence` and must produce the full eleven-cell card plus the
    // 11-row cell→FR→AC mapping; the old thin-convergence shape is gone.
    has(b[2].body,/调研角色.*不派包作者/,'step 3 does not dispatch an author');
    has(b[3].body,/spec-maker/,'step 4 author is spec-maker');
    expect(b[3].title,'step 4 slug is convergence').toContain('convergence');
    for(const re of [/十一格/,/11\s*行/,/映射/]) has(b[3].body,re,'step 4 produces full card and 11-row mapping');
    has(b[4].body,/同一[^\n]{0,12}spec-maker[^\n]{0,12}实例|同一实例/,'step 5 continues the same spec-maker instance');
    expect(doc,'small terminology points to the single sources').toContain('十一格卡、两路审与方案卡人话标准只读 `skills/unit-kernel/SKILL.md` R6、`skills/spec-maker/SKILL.md` 第 6 步与内核 `#方案卡人话标准`；本文件不复述');
    expect(doc,'cold-read six-question pointer stays reachable after subtraction').toContain('冷读六问的六问原文只读 `skills/unit-kernel/templates/cold-read.md`');
    // step 5 must be the pipeline: spec-maker writes spec + per-Phase cards
    for(const re of [/spec/,/Phase/]) has(b[4].body,re,'spec and Phase cards produced');
    has(b[4].body,/spec-maker/,'spec-maker serves this route at step 5');
    has(b[4].body,/交主会话/,'每写完一张卡就交主会话');
    has(b[4].body,/确认/,'user confirms each card');
    has(b[4].body,/run-phase/,'dispatch run-phase after confirmation');
    // F2: `/继续|下一张/` was satisfied by「未答不继续」from the moved implementation
    // section, so a serial「design everything then start」rewrite stayed green.
    // Demand the design-flow-continues statement itself, and reject serial wording.
    has(b[4].body,/设计流(?:不停|继续)/,'design flow itself keeps going, not a bare 继续');
    expect(b[4].body,'serial design-then-start is rejected').not.toMatch(/(?:全部|所有|整包).{0,12}(?:设计|写完).{0,12}(?:后|再).{0,10}(?:开工|派工|实施)/);
    // F3: the old regex only caught「只/仅/限」glued to the numeral. Old-card wording
    // like「1 个 Phase 含目标/写集…」and「只做 1 个 Phase。」slipped through.
    // Count-noun forms only: 「1 个 Phase」「一个 Phase」「单张 Phase」are caps;
    // 「每张 Phase 卡」「逐张 Phase 卡」are the pipeline itself and must stay allowed.
    const capRe = /(?:只|仅|最多|限|不超过)\s*(?:\d+|[一二两])\s*(?:个|张)\s*Phase|(?:\d+|[一二两])\s*个\s*Phase|单张\s*Phase/;
    expect(b[4].body,'no Phase-count cap in the pipeline step').not.toMatch(capRe);
    expect(doc,'no Phase count cap retained anywhere on this route').not.toMatch(capRe);
    has(b[4].body,/Phase 数按拆包结果定/,'Phase count is decided by the breakdown');
    // step 5 carries the former step-7 implementation contract verbatim in strength
    for(const re of [/越界/,/git diff --name-only|真实\s*diff|真实改动/,/写集/,/失败/,/暂停.{0,12}物理交付/,/修.{0,15}通过/]) has(b[4].body,re,'implementation/scope contract moved into step 5');
    // P6/T024 (FR-QUAL-001, U-004/U-007): the small route no longer keeps an
    // exemption. Assert the requirement positively AND assert no exemption
    // wording survives — flipping only the positive side leaves a stray
    // 「不另开独立审查」 green.
    has(doc,/小改动按 run-phase 第 8 步自派独立审查与独立测试/,'small route self-dispatches independent review and test under run-phase step 8');
    expect(doc).not.toMatch(/无独立审查|不设独立审查|不做独立审查|不另开独立审查|禁止以默认代码审/);
    expect(steps('small').steps.some(s=>/review/.test(s.step_slug))).toBe(false);
    has(b[5].body,/一致性/,'consistency before delivery'); has(b[5].body,/反思/,'reflection'); has(b[6].body,/物理交付/,'physical delivery last');
    // P1/T003 review finding F1: renaming the last two slugs must rename their
    // payloads too. A stale payload leaves `closeout` without handoff and
    // git_authorization evidence, and silently drops the final user confirmation.
    const table=steps('small').steps;
    expect(table[5].step_slug).toBe('reflect-and-handoff');
    expect(table[5].observable_result).toMatch(/一致性|反思/);
    expect(table[5].completion_evidence.map(e=>e.kind)).toEqual(expect.arrayContaining(['handoff']));
    expect(table[6].step_slug).toBe('closeout');
    expect(table[6].observable_result).toMatch(/物理交付/);
    expect(table[6].completion_evidence.map(e=>e.kind)).toEqual(expect.arrayContaining(['handoff','git_authorization']));
    expect(table[6].requires_user_reply,'physical delivery still waits for the user').toBe(true);
  });
  test('normal: plan review, one confirmation, consistency and handoff to build-code', () => {
    const doc=text('normal'), b=blocks(doc); expect(b).toHaveLength(9);
    has(b[2].body,/内部调研/,'internal research mandatory'); has(b[2].body,/talk-with-zhipeng/,'actual talk consumer');
    has(b[4].body,/Phase 数量按拆包结果定/,'Phase count is decided by the breakdown'); expect(b[4].body,'no Phase-count cap').not.toMatch(/(?:只|仅|最多|限|不超过)\s*(?:\d+|[一二两])\s*(?:个|张)\s*Phase|(?:\d+|[一二两])\s*个\s*Phase|单张\s*Phase/);
    has(b[5].body,/方案审/,'plan review at 6'); has(b[5].body,/细节|detail/,'existing detail track'); has(b[6].body,/确认/,'confirmation at 7');
    has(b[7].body,/一致性核对/,'consistency check at 8'); has(b[8].body,/交接/,'handoff at 9'); has(b[8].body,/build-code/,'handoff names build-code');
    expect(steps('normal').steps.map(s=>s.step_slug)).toEqual(['entry-route','outline-hypothesis','internal-research-talk','module-convergence','write-light-materials','detail-review','approve-solution','spec-analyze-consistency','reflect-and-handoff']);
    for(const re of [/N6/,/两次/,/降级|跳过/,/理由|方案即|确认方案/,/build-code/,/spec/,/AC/,/验收.{0,20}证据/,/失败/,/不实施|不做实施/]) has(doc,re,'normal review and stage identity');
    has(doc,/实施、测试、提交与收口交 build-code|实施.{0,20}build-code/,'implementation handed to build-code');
    expect(doc).not.toMatch(/\bverify-code\b/);
  });
  test('planning: two confirmations surround direction and task-card detail reviews; no implementation artifacts', () => {
    const doc=text('planning'), b=blocks(doc); expect(b).toHaveLength(11);
    has(b[4].body,/确认/,'first confirmation at 5'); has(b[4].body,/骨架/,'skeleton approval'); has(b[5].body,/方向审/,'direction review after skeleton'); has(b[6].body,/任务卡/,'task convergence'); has(b[7].body,/细节审/,'detail review after convergence'); has(b[8].body,/确认/,'second confirmation at 9'); has(b[8].body,/细节/,'detail approval');
    for(const field of ['任务目标','范围','调研','方向','依赖','验收','风险','产出物','消费者']) expect(b[6].body).toContain(field);
    has(doc,/不产.{0,12}spec\s*[／/]\s*Phase/,'no spec/Phase'); has(doc,/不做实施|不实施/,'no implementation'); has(doc,/不做.{0,8}物理交付|不物理交付/,'no physical delivery'); has(b[10].body,/PRD/,'handoff consumer');
  });
});

// ORACLE-P27-TEXT-NEGATIVE (R23-a, AC-P27-002): every assertion above reads the
// real material, so a weakened assertion stays green until someone edits the
// material bytes. These three cases forge exactly the sentence each planning
// assertion guards — replacing *every* occurrence, because the same wording
// appears more than once (the step-5 block carries four「确认」; the document
// carries three「不产 spec/Phase」) — and require the original assertion to
// throw its own `why`. They reuse `has`/`blocks`, add no framework and write no
// disk bytes.
describe('P7 负对照：变造文本必须被同一断言拒绝', () => {
  test('第 5 步块的全部「确认」换成「审阅」后 first confirmation at 5 必须抛错', () => {
    const block = blocks(text('planning'))[4];
    expect(block.body).toContain('确认');
    const forged = block.body.replaceAll('确认', '审阅');
    expect(forged).not.toContain('确认');
    expect(() => has(forged, /确认/, 'first confirmation at 5')).toThrow(/first confirmation at 5/);
  });

  test('11 步删掉一条后步数断言必须抛错', () => {
    const b = blocks(text('planning'));
    expect(b).toHaveLength(11);
    expect(() => expect(b.slice(0, 10)).toHaveLength(11)).toThrow();
  });

  test('全文「不产 spec/Phase」全部换成「不产出规格」后该断言必须抛错', () => {
    const doc = text('planning');
    expect(doc).toMatch(/不产.{0,12}spec\s*[／/]\s*Phase/);
    const forged = doc.replace(/不产.{0,12}spec\s*[／/]\s*Phase/g, '不产出规格');
    expect(forged).not.toMatch(/不产.{0,12}spec\s*[／/]\s*Phase/);
    expect(() => has(forged, /不产.{0,12}spec\s*[／/]\s*Phase/, 'no spec/Phase')).toThrow(/no spec\/Phase/);
  });
});

describe('ORACLE-FLOW-STEPS: per-flow original skill denominator and cockpit ownership', () => {
  for(const level of ['complex','small','normal','planning']) {
    test(`${level}: all original 31 skills have an explicit status and reason, without duplicate definitions`, () => {
      const doc=text(level); expect(shared31).toHaveLength(31);
      for(const category of ['必需','按需','跳过']) expect(doc).toContain(category);
      const matrix=skillMatrixRows(doc);
      for(const name of shared31) {
        const rows=matrix.filter(l=>new RegExp('(?:`'+name+'`|\\['+name+'\\])').test(l));
        expect(rows,`${level}/${name}: one explicit matrix row`).toHaveLength(1);
        has(rows[0],/必需|按需|跳过/,`${name}: selected applicability`);
        const cells=rows[0].split('|').map(x=>x.trim()).filter(Boolean); expect(cells.length,`${name}: status plus actual trigger/reason`).toBeGreaterThanOrEqual(3); expect(cells.at(-1).replace(/[`—-]/g,'').trim().length,`${name}: nonempty trigger or skip reason`).toBeGreaterThan(2);
        if(name==='mini-task') { has(rows[0],/跳过|退役/,'original denominator retained as retired'); has(rows[0],/entry-evaluation|入口/,'retired ability has migrated consumer'); }
        else { read(`skills/${name}/SKILL.md`); }
      }
      // A second level-specific definition would contradict the single shared owner.
      for(const flow of ['small','normal','planning']) if(existsSync(join(root,`${path}/flows/${flow}/skills`))) expect(readdirSync(join(root,`${path}/flows/${flow}/skills`))).toEqual([]);
    });
  }
  for(const level of ['small','normal','planning','complex']) test(`${level}: cockpit has explicit source, owner, sidecar and four update times`, () => {
    const doc=section(text(level),'驾驶舱');
    for(const re of [/answer-as-page/,/三个以上|3个以上/,/概念/,/分支/,/对比/,/层级/,/骨架确认后/,/每细化完一包/,/方向.{0,8}范围.{0,8}验收.{0,8}实质变化/,/Phase.{0,8}定稿.{0,8}收口前/,/调用者指定/,/任务库证据/,/overview-<date>\.html/,/同名.{0,12}\.nodes\.json/,/同一页面.{0,8}owner.{0,8}串行/,/缺环.{0,8}缺/,/尚未产生/,/到时会填什么/,/顶部/,/decision-log|决策记录/,/sha256|指纹/,/只读派生/,/不.{0,8}(进度账本|第二进度)/]) has(doc,re,'cockpit authority/update contract');
    if(level==='small') { has(doc,/不建页/,'small named exception'); has(doc,/小聊|一句事实|纯文字/,'N6 exception rationale'); }
  });
  test('dependencies, catalog and new-file responsibilities name real consumers', () => {
    const deps=yaml.load(read(`${path}/skill-deps.yaml`)); const entry=deps.skills.find(s=>s.name==='answer-as-page'); expect(entry).toBeDefined(); expect(entry.path).toBe('skills/answer-as-page/SKILL.md'); expect(entry.trigger.trim()).not.toBe('');
    const catalog=yaml.load(read('skills/catalog.yaml')); expect(catalog.skills.find(s=>s.name==='answer-as-page').used_by_stages).toContain('make-decision');
    const entries=JSON.parse(read('docs/architecture/move-map.json')).entries;
    for(const level of ['small','normal','planning']) for(const file of ['SKILL.md','steps.json']) { const p=`${path}/flows/${level}/${file}`; const e=entries.find(e=>e.destination===p); expect(e,`registered ${p}`).toBeDefined(); for(const k of ['owner','consumer','responsibility','delete_condition']) expect(e[k]?.trim(),`${p}/${k}`).toBeTruthy(); has(e.consumer,/make-decision|执行者|P6|P7/,'actual route consumer'); }
  });
});

}

// TCR-P5-CLARIFY-FINDING (182) and TCR-P5-ROUTING-FACTS (183).
// Append-only extension. The original 17 cases above remain byte-for-byte frozen.
// These validators read named human paragraphs, not runtime state or keyword counts.
const clarifyDimensions = ['user journey','page/surface','data/state','success','failure','permissions/actors','integrations/external effects','non-goals','deferred handoff','acceptance/evidence'];
function paragraph(s, label) {
  const match = s.match(new RegExp(`^\\s*\\*\\*${label}\\*\\*\\s*[：:]([^\\n]*(?:\\n(?!\\s*\\n|\\s*\\*\\*)[^\\n]+)*)`, 'm'));
  return match?.[1] ?? '';
}
function obligations(source, rules, prefix) {
  return rules.filter(([re])=>!re.test(source)).map(([,why])=>`${prefix}: ${why}`);
}
function affirmativeCommand(source, pattern) {
  return source.split(/[；;。\n]/).some(clause => {
    const re = new RegExp(pattern.source, pattern.flags.replace('g','')+'g');
    for (const match of clause.matchAll(re)) {
      const before=clause.slice(0,match.index);
      if (!/(?:不|不得|禁止|不应|不能|不要)\s*$/.test(before)) return true;
    }
    return false;
  });
}
function clarifyIssues(doc, step) {
  const body = blocks(doc).find(b=>b.id===5)?.body ?? '';
  const parts = ['读取','分类','十维核对','分支与续步'].map(label=>paragraph(body,label));
  const issues=[];
  let last=-1;
  for(const label of ['读取','分类','十维核对','分支与续步']) { const pos=body.indexOf(`**${label}**`); if(pos<0 || pos<=last) issues.push(`step5: ordered ${label}`); last=pos; }
  issues.push(...obligations(parts[0],[[/(?:实际|先|必须).{0,16}(?:读|消费).{0,24}skills\/spec-clarify\/SKILL\.md/,'read original method before classification']], 'step5/read'));
  issues.push(...obligations(parts[1],[[/Locked upstream decision/i,'locked upstream classification'],[/Upstream unresolved item/i,'upstream unresolved classification'],[/New ambiguity/i,'new ambiguity classification'],[/已答|已回答/,'inherit actual replies'],[/范围/,'inherit reply scope']], 'step5/classify'));
  for(const dimension of clarifyDimensions) if(!parts[2].toLowerCase().includes(dimension)) issues.push(`step5/dimensions: ${dimension}`);
  issues.push(...obligations(parts[2],[[/unknown/i,'unknown remains unknown'],[/deferred/i,'deferred remains deferred'],[/影响.{0,8}范围|影响范围/,'affected scope'],[/owner/,'named owner'],[/下一动作/,'next action'],[/不.{0,10}(?:补造|编造|伪造).{0,12}(?:事实|决定)|不得.{0,12}(?:事实|决定)/,'no invented fact or decision']], 'step5/dimensions'));
  const branch=parts[3];
  issues.push(...obligations(branch,[
    [/无.{0,6}(?:实质)?歧义[\s\S]*trigger\s*=\s*false/,'explicit no-ambiguity false branch'],
    [/具名原因|具体原因/,'named no-trigger reason'],[/零开放方向问题|0\s*(?:个)?开放方向问题/,'zero open direction questions'],
    [/实质歧义[\s\S]*frontier/,'material ambiguity current frontier'],[/独立轴|独立决策轴/,'only independent axes'],
    [/依赖轴.{0,12}(?:不提前|不得提前|留待)|不.{0,10}提前.{0,10}依赖轴/,'dependent axes wait'],
    [/发(?:布)?卡.{0,16}(?:归还|交还)控制/,'publishing returns control'],
    [/未.{0,8}(?:真实回复|真实答复)[\s\S]*不.{0,10}(?:改|修改|写)\s*spec/,'no spec edit before real reply'],
    [/未.{0,8}(?:真实回复|真实答复)[\s\S]*不.{0,10}(?:发起|启动|开始)审查/,'no review before real reply'],
    [/不.{0,8}(?:推断|代填|代答)/,'no simulated answer'],
    [/真实(?:回复|答复)[\s\S]*续[\s\S]*已具前提/,'resume only ready axes after reply'],
    [/已答.{0,12}不复问|不.{0,8}复问.{0,8}已答/,'do not re-ask answered facts'],
    [/环境.{0,12}(?:agent|代理).{0,12}核实/,'agent verifies observable environment'],
    [/冲突.{0,12}locked[\s\S]*不.{0,10}(?:伪装|冒).{0,8}新选择/i,'do not repackage locked conflict'],
  ],'step5/branch'));
  const contradictions=[/有(?:具体|实质)?歧义才(?:读|读取)/,/无歧义.{0,10}跳过.{0,10}(?:读取|原方法)/,/提问后(?:仍|直接|同次)?继续.{0,10}(?:改\s*spec|审查)/,/未(?:获)?真实回复(?:仍|直接)?(?:继续|续步)/,/已答(?:项)?(?:仍|重新)(?:提问|问)/,/提前(?:询问|问)依赖轴/,/unknown.{0,8}(?:补成|填成)事实/i];
  if(contradictions.some(re=>affirmativeCommand(body,re))) issues.push('step5: affirmative contradictory instruction');
  const row=doc.split('\n').find(l=>/^\|\s*`spec-clarify`\s*\|/.test(l)) ?? '';
  if(!/^\|\s*`spec-clarify`\s*\|\s*必需\s*\|/.test(row)) issues.push('skill row: original clarify method is mandatory');
  issues.push(...obligations(step?.observable_result ?? '',[[/skills\/spec-clarify\/SKILL\.md/,'step5 original-method reader'],[/已答|Locked upstream/i,'step5 classification'],[/十维|user journey/,'step5 ten dimensions'],[/trigger\s*=\s*false/,'step5 explicit no-trigger branch'],[/真实回复|真实答复/,'step5 real response continuation']], 'steps observable'));
  return issues;
}
function routeIssues(entry, load, canonical, decision) {
  const issues=[];
  const writer=paragraph(entry,'唯一写入');
  // P1/T001–T002 (FR-ENTRY-001/002): the entry writer no longer records the
  // evaluation return or the seven level facts. It records only the user's own
  // choice plus that choice's own original ref; nothing else may be demanded.
  if(!writer.includes('用户选择')) issues.push('canonical writer: 用户选择');
  if(!/原\s*ref/.test(writer)) issues.push('canonical writer: 原 ref');
  for(const retired of ['status','reason','expanded_risks','choices','boundary_clear','single_outcome','limited_impact','major_architecture','migration','permission','security']) if(writer.includes(retired)) issues.push(`canonical writer still demands retired field: ${retired}`);
  for(const [s,label] of [[writer,'entry writer'],[canonical,'template canonical']]) issues.push(...obligations(s,[[/级别与路线/,'canonical section'],[/唯一|单份/,'single writer/original']],label));
  // The template still documents the canonical section and its original ref.
  issues.push(...obligations(canonical,[[/用户选择/,'template records the user choice'],[/原\s*ref/,'template records the original ref']],'template canonical'));
  issues.push(...obligations(load,[[/只写.{0,24}级别与路线/,'load writes canonical only'],[/工作包与决定[\s\S]*只.{0,8}引用/,'workpackage reference only'],[/不.{0,12}(?:复制|抄).{0,12}(?:取值|原值|返回)/,'no second values']], 'complex load'));
  // The retired automatic evaluation must not be commanded anywhere in the loader.
  if(/evaluateEntryRoute|entry-evaluation\.mjs/.test(load)) issues.push('complex load: retired entry evaluation still commanded');
  // F4: the writer must not re-command the retired automation either. Appending
  //「推荐级别」「调用命令」「evaluateEntryRoute」to the real 唯一写入 line used to stay
  // green because the fixture had been relaxed to plain prose.
  // Negated mentions (「不再写调用命令」「不写推荐级别」) are how the retirement is
  // documented, so only affirmative commands count.
  // A clause that carries a negation marker anywhere before the banned term is
  // documentation of the retirement, not a command. Drop such clauses whole.
  const commanding = text => String(text ?? '').split(/[；;。\n]/)
    .filter(clause => !/不再|不写|不给|不摆|不按|勿|禁止|只读/.test(clause))
    .join('\n');
  const writerCommand = commanding(writer);
  for(const banned of [/推荐级?别?/, /调用命令/, /evaluateEntryRoute|entry-evaluation\.mjs/]) {
    if(banned.test(writerCommand)) issues.push(`canonical writer re-commands retired automation: ${banned}`);
  }
  for(const [s,label] of [[entry+'\n'+load,'root'],[canonical,'template']]) issues.push(...obligations(s,[
    [/未返回/,'absent response fields stay absent'],[/unassessed[\s\S]*owner/,'missing source unassessed owner'],[/未评估|未决/,'unavailable evaluation remains unresolved'],
    [/paused[\s\S]*(?:第\s*8\s*步|第8)[\s\S]*(?:第\s*14\s*步|第14)[\s\S]*至少一条[\s\S]*拆分/,'paused displayed with split option at 8/14'],
    [/原\s*ref[\s\S]*(?:缺失|不可回读|不可得)[\s\S]*(?:缺口|原件不可得)/,'missing original is reported'],
    [/不.{0,12}(?:另存|复制)[\s\S]*raw|raw[\s\S]*不.{0,12}(?:另存|复制)/,'raw bytes single original'],
  ],label));
  for(const field of ['做什么','不做什么','风险','改动']) if(!decision.includes(`**${field}**`)) issues.push(`D-0xx: ${field}`);
  issues.push(...obligations(decision,[[/级别与路线/,'decision references canonical'],[/原\s*ref/,'decision references original'],[/只.{0,8}引用/,'decision has no duplicate values']], 'D-0xx'));
  // The decision body and complex loader must not command a second fact writer.
  for(const [s,label] of [[load,'complex load'],[decision,'D-0xx']]) {
    if(affirmativeCommand(s,/(?:记入|写入|记录)[^；;。\n]{0,100}工作包与决定/) || s.split(/[；;。\n]/).some(clause=>clause.includes('工作包与决定') && affirmativeCommand(clause,/(?:逐项记录|存四原值|复制返回|记录真实返回)/))) issues.push(`${label}: second writer`);
    if(/(?:记录|保存|复制)[^。\n]{0,80}(?:status|expanded_risks)[^。\n]{0,80}(?:原值|真实返回|逐项记录)|返回包含的[^。\n]{0,120}逐项记录/.test(s)) issues.push(`${label}: copied return values`);
    if(/(?:记录|复制|保存)本任务承诺的独立可交付验收单元数/.test(s)) issues.push(`${label}: copied cost fact`);
  }
  if(/缺(?:失)?\s*ref[^。\n]{0,70}(?:用|读取)工作包[^。\n]{0,30}(?:兜底|原值)|复制raw到第二原件/.test(entry+'\n'+load+'\n'+canonical)) issues.push('canonical: duplicate raw or fallback writer');
  return issues;
}
function readerIssues(doc, level='complex') {
  const issues=[];
  if(level==='planning' && !/实施不适用|不做实施|不实施/.test(doc)) issues.push('reader: planning implementation is N/A');
  for(const [re,name] of [[/(?:选步骤|选择步骤)前[^；;。\n]*读[^；;。\n]*级别与路线/,'step selection'],[level==='planning' ? /(?:审查|组装审查)[^；;。\n]*前[^；;。\n]*读[^；;。\n]*级别与路线/ : /(?:实施|组装审查)[^；;。\n]*前[^；;。\n]*读[^；;。\n]*级别与路线/,'implementation/review'],[/(?:反思|物理交付|交接)[^；;。\n]*前[^；;。\n]*读[^；;。\n]*级别与路线/,'reflection/delivery'],[/(?:逐\s*AC|逐条验收)[^；;。\n]*前[^；;。\n]*读[^；;。\n]*级别与路线/,'acceptance']]) if(!re.test(doc)) issues.push(`reader: ${name}`);
  if(!/原\s*ref[\s\S]*(?:缺失|不可回读)[\s\S]*缺口[\s\S]*owner[\s\S]*复杂/.test(doc)) issues.push('reader: missing original owner and complex fallback');
  if(!/不.{0,12}(?:冒|当).{0,12}(?:用户授权|授权)/.test(doc)) issues.push('reader: fallback is not authorization');
  return issues;
}

if (packages.some(pkg => !pkg.split)) describe('ORACLE-FLOW-STEPS appended TCR182/183: method consumption and canonical writer',()=>{
  test('root binds decision-log writes to the authenticated worktree material route',()=>{
    const doc=text('complex');
    for(const phrase of [
      '认证 worktree 的 `specs/<task-id>/decision-log.md`',
      'run --action=draft --stage=make-decision --name=decision-log.md',
      '`taskPath` 只用于 `task.json`、`facts.jsonl`、`quality/` 和 `evidence/`',
      '不得把 `taskPath` 或 `WORKFLOWHUB_TASK_DIR` 当作当前材料／decision-log 的写入根',
      '记录 `unavailable` 并停止该写入路径，不 fallback 到 taskPath',
    ]) expect(doc,`decision-log canonical material writer: ${phrase}`).toContain(phrase);
  });
  for(const level of ['small','normal']) test(`${level}: step5 consumes clarify before deciding whether to ask`,()=>{
    expect(clarifyIssues(text(level),steps(level).steps[4])).toEqual([]);
  });
  test('root and D-0xx use one entry fact writer while preserving return/failure contracts',()=>{
    // F9: P1/T002 edits the v2 template (the six-section template new tasks use);
    // the v1 file is kept原样 as history and still documents the retired entry
    // contract, so reading it here tested the wrong artifact.
    const doc=text('complex'), template=read('skills/decision-log/templates/decision-log-template-v2.md');
    const load=doc.match(/1\. (?:<a id="[^"]+"><\/a>)?`load-context`：[\s\S]*?(?=\n2\. )/)?.[0] ?? '';
    // P1's write set covers the v2 template only. v2 is the six-section template
    // new tasks use and records the level inside「## 1. 入口」as two bullet lines;
    // it has no「级别与路线」heading and no「D-0xx」section (those belong to v1,
    // which stays原样 as history). Read what v2 really has.
    // Coverage boundary, stated rather than faked: v2 carries the level lines and
    // the entry contract, but it does not carry v1's「未返回/unassessed/paused/raw」
    // failure block nor a「D-0xx」decision section. Those obligations are only
    // checkable on v1, which this card must not touch. So assert the parts v2
    // really owns, and assert the retired automation is absent from it.
    const v2Entry = section(template,'1. 入口');
    const writer = paragraph(section(doc,'入口路由'),'唯一写入');
    expect(writer).toContain('用户选择');
    expect(writer).toMatch(/原\s*ref/);
    // Negated mentions document the retirement; only affirmative demands fail.
    const demanding = writer.split(/[；;。\n]/)
      .filter(clause => !/不再|不写|不给|不摆|不按|只读/.test(clause)).join('\n');
    for(const retired of ['推荐级','调用命令','evaluateEntryRoute','boundary_clear']) {
      expect(demanding,`entry writer no longer demands ${retired}`).not.toContain(retired);
    }
    expect(v2Entry,'v2 template records the user choice').toContain('用户选择');
    expect(v2Entry,'v2 template records the original ref').toMatch(/原\s*ref/);
    // Same rule as above: 「不写推荐级别」 documents the retirement, it is not a demand.
    const v2Demanding = v2Entry.split(/[；;。\n]/)
      .filter(clause => !/不再|不写|不给|不摆|不按|只读/.test(clause)).join('\n');
    expect(v2Demanding,'v2 template drops the seven-fact writer').not.toMatch(/七项|boundary_clear|推荐级别/);
    expect(paragraph(load,'入口评估'),'loader no longer commands the retired evaluation').not.toMatch(/evaluateEntryRoute|entry-evaluation\.mjs/);
  });
  for(const level of ['complex','small','normal','planning']) test(`${level}: each consumer reads canonical route at its own action boundary`,()=>{
    expect(readerIssues(section(text(level),level==='complex'?'入口路由':level==='planning'?'边界与读取点':'材料、身份与读取点'),level)).toEqual([]);
  });
});

// Independent legal human-material examples exercise each checker before its
// production result is trusted. A mutation changes only one obligation.
const clarifyLegalBody = `
### 5. \`write-light-materials\`
**产物**：方案。
**读取**：先实际读取 skills/spec-clarify/SKILL.md 原方法。
**分类**：Locked upstream decision、Upstream unresolved item、New ambiguity；已答继承真实回复和范围。
**十维核对**：${clarifyDimensions.join('、')}；unknown/deferred 保留影响范围、owner、下一动作，不补造事实或决定。
**分支与续步**：无实质歧义时 trigger=false，记录具名原因和零开放方向问题；有实质歧义按当前 frontier 批问独立轴，不提前问依赖轴。发布卡即归还控制；未获真实回复不修改 spec、不启动审查，不代答。真实回复后只续已具前提轴；已答不复问。环境事实由 agent 核实，冲突 locked 的候选不伪装新选择。
**进入下一步条件**：上述真实消费完成。
## 技能清单
| \`spec-clarify\` | 必需 | 先读原方法后判触发。 |`;
const clarifyLegalStep={observable_result:'实际读取 skills/spec-clarify/SKILL.md；已答分类与十维核对，无歧义 trigger=false，实际歧义等真实回复后续。'};
// P1/T001–T002: the canonical writer records the user's choice and that choice's
// own original ref only; the evaluation return and seven facts are retired.
const routeLegalWriter='级别与路线唯一写入 用户选择 与 原 ref 两行，单份唯一，不另存副本。';
const routeLegalFailures='未返回不补值；缺来源 unassessed 与 owner；不可用保持未评估/未决；paused 在第8步与第14步同批展示至少一条拆分建议；原 ref 缺失或不可回读时报原件不可得缺口，不另存或复制 raw。';
const routeLegalEntry=`**唯一写入**：${routeLegalWriter}\n\n${routeLegalFailures}`;
const routeLegalLoad='四档列全问一次，原答只写「级别与路线」；工作包与决定只引用 canonical 稳定锚与必要决定含义，不复制取值。'+routeLegalFailures;
const routeLegalCanonical='## 级别与路线\n'+routeLegalWriter+routeLegalFailures;
const routeLegalDecision='#### D-0xx — 入口评估\n- **做什么**：只引用级别与路线及真实原 ref。\n- **不做什么**：不复制取值。\n- **风险**：失败沿唯一节。\n- **改动**：原四字段 shape 保留。';
const readerLegal='选步骤前读取级别与路线；确认后实施与组装审查前读取级别与路线；反思与物理交付前读取级别与路线；逐 AC 对账前读取级别与路线。原 ref 缺失或不可回读时记录缺口与 owner、按复杂处理，不冒用户授权。';
describe('ORACLE-FLOW-STEPS appended checker counterexamples (controlled material only)',()=>{
  test('clarify checker: legal → each single violation rejected → same legal restored',()=>{
    expect(clarifyIssues(clarifyLegalBody,clarifyLegalStep)).toEqual([]);
    const mutations=[
      ['skill row conditional',s=>s.replace('| 必需 |','| 按需 |')],
      ['list-only method name',s=>s.replace('**读取**：先实际读取 skills/spec-clarify/SKILL.md 原方法。','**读取**：材料可读。')],
      ['read only after judging ambiguity',s=>s.replace('先实际读取 skills/spec-clarify/SKILL.md 原方法。','有实质歧义才读取 skills/spec-clarify/SKILL.md。')],
      ['classification missing',s=>s.replace('Upstream unresolved item','')],
      ...clarifyDimensions.map(d=>[`dimension missing ${d}`,s=>s.replace(d,'')]),
      ['unknown invented',s=>s.replace('unknown/deferred 保留影响范围','unknown补成事实；deferred 保留影响范围')],
      ['false branch missing',s=>s.replace('trigger=false','未触发')],
      ['false reason missing',s=>s.replace('具名原因','')],
      ['open questions missing',s=>s.replace('零开放方向问题','')],
      ['continue in same invocation',s=>s.replace('发布卡即归还控制','发布卡即归还控制；提问后同次继续改spec')],
      ['resume without response',s=>s.replace('真实回复后只续已具前提轴','未获真实回复仍继续；真实回复后只续已具前提轴')],
      ['re-ask answered facts',s=>s.replace('已答不复问','已答重新提问')],
      ['ask dependent axes early',s=>s.replace('不提前问依赖轴','提前问依赖轴')],
    ];
    for(const [name,mutate] of mutations) { const changed=mutate(clarifyLegalBody); expect(changed,name).not.toBe(clarifyLegalBody); expect(clarifyIssues(changed,clarifyLegalStep).length,name).toBeGreaterThan(0); expect(clarifyIssues(clarifyLegalBody,clarifyLegalStep),`${name}: restoration`).toEqual([]); }
    expect(clarifyIssues(clarifyLegalBody,{observable_result:'只有材料，没有原方法读取点。'}).length,'steps drift').toBeGreaterThan(0);
  });
  test('canonical writer checker: legal → second writer or lost failure fact rejected → restored',()=>{
    const legal=[routeLegalEntry,routeLegalLoad,routeLegalCanonical,routeLegalDecision];
    expect(routeIssues(...legal)).toEqual([]);
    const mutations=[
      ['complex writes workpackage',1,s=>s+'把返回四值记入工作包与决定。'],
      ['negated then affirmative second writer',1,s=>s+'工作包不复制原值；仍把返回四值记入工作包与决定。'],
      ['workpackage fallback',0,s=>s+'缺ref时用工作包原值兜底。'],
      ['duplicate raw original',0,s=>s+'复制raw到第二原件。'],
      ['canonical raw reference missing',2,s=>s.replaceAll('原 ref','历史值')],
      ['canonical choice line missing',0,s=>s.replace('用户选择','档位')],
      ['four-field shape broken',3,s=>s.replace('**风险**','**备注**')],
    ];
    for(const [name,index,mutate] of mutations) { const changed=[...legal]; changed[index]=mutate(changed[index]); expect(changed[index],name).not.toBe(legal[index]); expect(routeIssues(...changed).length,name).toBeGreaterThan(0); expect(routeIssues(...legal),`${name}: restoration`).toEqual([]); }
  });
  test('reader checker: an opening-only read or one consumer reading another section is rejected',()=>{
    expect(readerIssues(readerLegal)).toEqual([]);
    const clauses=['选步骤前读取级别与路线','确认后实施与组装审查前读取级别与路线','反思与物理交付前读取级别与路线','逐 AC 对账前读取级别与路线'];
    for(const clause of clauses) for(const replacement of ['',clause.replace('级别与路线','工作包与决定'),clause.replace('前读取','只启动时读取')]) {
      expect(readerIssues(readerLegal.replace(clause,replacement)).length,`individual reader: ${clause} -> ${replacement}`).toBeGreaterThan(0);
      expect(readerIssues(readerLegal)).toEqual([]);
    }
    const planningLegal=readerLegal.replace('确认后实施与组装审查前','组装审查前').replace('反思与物理交付前','反思与交接前')+'实施不适用。';
    expect(readerIssues(planningLegal,'planning')).toEqual([]);
    expect(readerIssues(planningLegal.replace('实施不适用。',''),'planning').length).toBeGreaterThan(0);
    expect(()=>section('## 其它标题\n有读取文字。','边界与读取点')).toThrow();
    for(const source of [readerLegal.replace('逐 AC 对账前读取级别与路线','逐 AC 对账前读取工作包与决定'),readerLegal.replace('实施与组装审查前读取级别与路线','实施与组装审查只沿启动时读取的级别与路线'),readerLegal.replace('原 ref 缺失或不可回读时记录缺口与 owner、按复杂处理','原 ref 缺失时沿用工作包值')]) { expect(readerIssues(source).length).toBeGreaterThan(0); expect(readerIssues(readerLegal)).toEqual([]); }
  });
});


// N10 P6/T031 additive oracle; all earlier cases and TCR segments remain unchanged.
if (packages.some(pkg => !pkg.split)) describe('N10 direction review order',()=>{
  function directionOrderIssues(body,list){
    const required=['direction-advice','module-breadth-confirm','module-convergence','detail-advice'];
    const indexes=required.map(slug=>list.findIndex(s=>s.step_slug===slug));
    const issues=[];
    const positions=required.map(slug=>body.indexOf('`'+slug+'`：'));
    if(positions.some(i=>i<0)||positions.some((v,i)=>i>0&&v<=positions[i-1]))issues.push('text order');
    if(list.length!==15||list.some((v,i)=>v.step_id!==i+1))issues.push('step shape');
    if(indexes.some(i=>i<0)||indexes.some((v,i)=>i>0&&v<=indexes[i-1]))issues.push('order');
    const part=n=>body.split(new RegExp('^'+n+'\\. (?:<a id="[^"]+"></a>)?`','m'))[1]?.split(/^\d+\. (?:<a id="[^"]+"><\/a>)?`/m)[0]??'';
    if(!/只问方向轴与骨架/.test(part(5))||!/第 9 步/.test(part(5)))issues.push('outline scope');
    if(!/第 7 步方向审查已回读/.test(part(8))||!/未达不开始逐包收敛/.test(part(8)))issues.push('readback');
    return issues;
  }
  test('direction review order: legal material rejects removed guards and swapped steps',()=>{
    const body=text('complex'),list=steps('complex').steps;
    expect(directionOrderIssues(body,list)).toEqual([]);
    for(const needle of ['只问方向轴与骨架','第 7 步方向审查已回读','未达不开始逐包收敛'])expect(directionOrderIssues(body.replace(needle,'已删除'),list).length).toBeGreaterThan(0);
    const seven=body.match(/^7\. (?:<a id="[^"]+"><\/a>)?`direction-advice`：[\s\S]*?(?=^8\. )/m)?.[0];
    expect(seven).toBeTruthy();
    expect(directionOrderIssues(body.replace(seven,'').replace(/^10\. (?:<a id="[^"]+"><\/a>)?`/m,seven+'10. `'),list)).toContain('text order');
    const changed=structuredClone(list);[changed[6],changed[8]]=[changed[8],changed[6]];
    expect(directionOrderIssues(body,changed)).toContain('order');
    expect(directionOrderIssues(body,list)).toEqual([]);
  });
  test('planning closeout declares no physical-delivery git authorization', () => {
    const closeout = steps('planning').steps.find(step => step.step_slug === 'closeout');
    expect(closeout.completion_evidence.map(entry => entry.uri_or_path)).toEqual([
      'quality/evidence/handoff/',
      'facts.jsonl',
    ]);
  });

});

for (const pkg of packages) describe(`ORACLE-P1-SHARED-STEPS: ${pkg.dir} root common_steps is the single declaration for three routes`, () => {
  test('the gate is declared once and every active route resolves the same evidence slot', async () => {
    const { resolveCommonSteps } = await import('../../tools/cli/check-stage-steps.mjs');
    const root = pkg.entry;
    const gate = (root.common_steps ?? []).find(entry => entry.common_id === 'requirements-discovery-gate');
    expect(gate, 'root common_steps must declare the requirements-discovery gate').toBeTruthy();
    expect(Object.keys(gate.attach_to).sort(), 'three active routes are declared explicitly').toEqual(['normal', 'planning', 'small']);
    for (const level of ['normal', 'small', 'planning']) {
      const { merged, gaps } = resolveCommonSteps({ rootManifest: root, level, definitions: pkg.route(level).steps });
      expect(gaps, `${level} inherits without gaps`).toEqual([]);
      const mounted = merged.find(step => step.step_slug === gate.attach_to[level]);
      expect(mounted, `${level} mount step ${gate.attach_to[level]} resolves`).toBeTruthy();
      expect(mounted.completion_evidence.some(entry => entry.uri_or_path === gate.evidence.uri_or_path),
        `${level} carries the gate evidence after merge`).toBe(true);
    }
  });
});

// Split methods are followed from the selected route. A matching phrase in
// an unlinked appendix, another route, or the installed package cannot help.
const splitRoutes = {
  normal: ['entry-route','outline-hypothesis','internal-research-talk','module-convergence','write-light-materials','detail-review','approve-solution','spec-analyze-consistency','reflect-and-handoff'],
  small: ['entry-route','outline-hypothesis','bounded-research','convergence','per-phase-pipeline','reflect-and-handoff','closeout'],
  planning: ['entry-route','direction-outline','research','outline-revision','approve-outline','direction-review','task-convergence','detail-review','approve-details','reflect-and-handoff','closeout'],
};

function checkSequence(doc, list, slugs) {
  const numbered = blocks(doc);
  expect(numbered).toHaveLength(slugs.length);
  expect(list.map(row => row.step_slug)).toEqual(slugs);
  slugs.forEach((slug, i) => {
    const row = list[i];
    expect(row.step_id).toBe(i + 1);
    expect(row.method_anchor).toBe('step-' + slug);
    expect(numbered[i].id).toBe(row.step_id);
    expect(numbered[i].title).toContain('id="' + row.method_anchor + '"');
    expect(numbered[i].title).toContain('`' + slug + '`');
    expect(numbered[i].body.trim().length).toBeGreaterThan(0);
    expect(row.observable_result).toMatch(/\S.+原件：\S/);
    expect(row.completion_evidence.length).toBeGreaterThan(0);
    for (const e of row.completion_evidence) {
      expect(e.kind).toBeTruthy();
      expect(e.uri_or_path).toBeTruthy();
    }
  });
}

function checkClarification(work) {
  ordered(work, [/skills\/spec-clarify\/SKILL\.md/, /上游已定.*未决.*新歧义/, /逐条核旅程/, /无实质歧义.*trigger=false.*理由.*零开放方向问题/, /有歧义.*#package-answer.*主会话/]);
  for (const dimension of ['旅程','页面','数据与状态','成功','失败','权限与角色','集成与外部影响','非目标','延期交接','验收与证据']) {
    expect(work.split('\n').find(line => line.includes('逐条核旅程'))).toContain(dimension);
  }
  expect(work).toMatch(/继承原选项.*顺序.*推荐.*语义.*范围/);
  expect(work).toMatch(/环境事实由执行者查.*未知或延期.*影响.*负责人.*下一动作/);
  expect(work).toMatch(/获真答前不定受影响的规格、不送审/);
  expect(work).toMatch(/部分答复只续已就绪轴.*冲突已定决定.*矛盾与修复条件/);
  expect(work).not.toMatch(/无歧义.*跳过.*读取|未答.*(?:直接|仍可)(?:送审|改规格)|提前询问依赖轴|把未知补成事实/);
  const owner = read('skills/spec-clarify/SKILL.md').replace(/\s+/g, ' ');
  for (const re of [/do not show a fake choice/, /dependent axes stay out of that batch/, /or infer an answer/, /do not repeat answered questions/, /never silently invented/]) {
    expect(owner).toMatch(re);
  }
}

function checkPlanningConfirmation(step, row) {
  expect(row.requires_user_reply).toBe(true);
  const method = 'skills/spec-prd/SKILL.md#planning-prd';
  expect(row.skill).toBe(method);
  expect(step).toContain(method);
  expect(step).toMatch(/展示前.*主会话.*spec-prd.*唯一写主/);
  expect(step).toMatch(/不提前写.*任务详情.*不派.*task-maker/);
  expect(step).not.toContain('skills/task-maker/SKILL.md#expand-task-section');
  expect(step).toMatch(/tasks\/T.*\.md.*待建/);
  expect(step).toMatch(/展示摘要须等于地图摘要[\s\S]*对该展品取首次真答/);
  expect(step).toMatch(/未答.*拒绝.*错版保草稿/);
  expect(step).toContain('confirm --decision=approve-outline');
}

function checkPlanningBoundary(step) {
  expect(step).toMatch(/不产规格与 Phase，不实施、不物理交付/);
  expect(step).toMatch(/接收整体 PRD.*具名任务.*附录 B.*两次答复原件/);
}

function checkComplexOrder(doc, list) {
  checkSequence(doc, list, splitRoutes.complex);
  const part = n => blocks(doc)[n - 1].body;
  expect(part(5)).toMatch(/只确认当前骨架和顺序/);
  expect(part(7)).toMatch(/review_track=direction[\s\S]*convergence_outline.*排除答案/);
  expect(part(8)).toMatch(/回读每条发现.*fixed.*rejected_invalid.*accepted_risk.*needs_human/);
  expect(part(8)).toMatch(/方向审不可用.*用户.*真实答复.*未处置或未答不进入逐包收敛/);
  expect(part(9)).toMatch(/先收敛细节.*可执行验收/);
  expect(part(10)).toMatch(/未收敛或缺证回对应包[\s\S]*review_track=detail/);
}

for (const pkg of packages.filter(item => item.split)) describe(`ORACLE-FLOW-STEPS ${pkg.dir} 分路线方法`, () => {
  const {step, route, entry} = pkg;
  const rootDoc = pkg.read('SKILL.md').toString();
  const deps = yaml.load(pkg.read('skill-deps.yaml').toString());
  const ref = (file, anchor) => projectReading(pkg.read('references/' + file + '.md'), anchor).body;

  test('入口只问三档一次，缺答或冲突保持待决，缺来源不代授权', () => {
    const input = section(rootDoc, '入口路由');
    ordered(input, [/第一批首题问设计源/, /只问一次「这次是普通、小改动，还是规划？/, /未答.*保持未选.*停在选路/, /用户原答只写入当前日志「级别与路线」/, /- 用户选择：<档位>\n- 原 ref：<可回读 ref>/, /写回后只打开所选路线/]);
    expect(input).not.toMatch(/evaluateEntryRoute|entry-evaluation\.mjs|boundary_clear|single_outcome|limited_impact|major_architecture|推荐一档|调用命令/);
    expect(input).toMatch(/接手续步、组装审查、确认后实施、逐项验收、反思与物理交付前.*读该节最新选择.*原件/);
    expect(input).toMatch(/选择缺项.*引用不通.*conflict.*invalidatedByRisk.*缺口与负责人.*待决/);
    expect(input).not.toMatch(/按复杂路线保守处理/);
    expect(input).not.toMatch(/^\| 复杂 \|/m);
    expect(input).toMatch(/不能代替用户选择.*未取真答不得启动/);
    expect(section(rootDoc,'中途重判')).toMatch(/差异大小.*Phase 数量都不决定档位/);
    expect(section(rootDoc,'升级到复杂流程与材料接管')).toMatch(/历史复杂任务只读接管.*不再接受新的复杂选档/);
    const context = ref('context','materials');
    expect(context).toContain('run --action=draft --stage=make-decision --name=decision-log.md');
    expect(context).toContain('specs/<task-id>/');
    expect(context).toMatch(/写入失败.*unavailable.*保旧件.*停该写入路径/);
    expect(context).toMatch(/不向外置任务根.*WORKFLOWHUB_TASK_DIR.*回写材料副本/);
    expect(rootDoc).toMatch(/认证工作区.*外置任务根存.*task.json.*facts.jsonl.*quality\//);
    const template = 'skills/decision-log/templates/decision-log-template-v2.md';
    expect(context).toContain(template);
    const v2 = section(read(template),'1. 入口');
    expect(v2).toMatch(/用户选择.*紧跟.*原 ref/);
    expect(v2).not.toMatch(/七项|boundary_clear|evaluateEntryRoute/);
    expect(v2).toContain('不写推荐级别');
    expect(rootDoc).toMatch(/跳过.*step-reader.md#gap.*当前步不前移/);
    expect(ref('step-reader','gap')).toMatch(/--skip-with-gap=.*--reason=.*--owner=.*--recovery=/);
  });

  for (const [level, slugs] of Object.entries(splitRoutes)) test(`${level} 入口、步骤身份、当前方法与阶段出口一一对应`, () => {
    const {method, steps: list} = route(level);
    expect(method).toBe(`flows/${level}/SKILL.md`);
    expect(section(rootDoc,'入口路由')).toContain(`](${method})`);
    const doc = pkg.read(method).toString();
    const manifest = JSON.parse(pkg.read(`flows/${level}/steps.json`));
    expect(manifest.stage_slug).toBe('make-decision');
    expect(manifest.steps).toEqual(list);
    checkSequence(doc, list, slugs);
    for (const row of list) {
      expect(step(level,row.step_id).trim()).toContain(blocks(doc)[row.step_id-1].body.trim());
      expect(row.completion_evidence.some(e => e.uri_or_path !== 'facts.jsonl')).toBe(true);
    }
    expect(step(level,1)).toContain('](../../SKILL.md#入口路由)');
    expect(step(level,1)).toContain('](../../references/context.md#materials)');
    const gate = entry.common_steps.find(item => item.common_id === 'requirements-discovery-gate');
    expect(gate.section).toBe('workflows/make-decision/references/requirements.md#requirements-discovery-gate');
    expect(gate.attach_to[level]).toBe(slugs[1]);
    expect(step(level,2)).toContain('](../../references/requirements.md#requirements-discovery-gate)');
    expect(step(level,3)).toContain('](../../references/research.md#research-exit)');
    expect(step(level,3)).toContain('](../../references/research.md#legacy-choice-gate)');
    expect(step(level,slugs.indexOf('reflect-and-handoff') + 1)).toContain('](../../references/step-reader.md#finish)');
    expect(doc).not.toMatch(/(?:最多|至多|上限为)\s*[1-9一二三四五六七八九十]+\s*(?:个问题|轮问答|轮提问)/);
    const local = join(root, 'workflows', pkg.dir, 'flows', level, 'skills');
    if (existsSync(local)) expect(readdirSync(local)).toEqual([]);
  });

  test('根表只存三档路由与共用步骤，交接指针挂在三档 reflect-and-handoff', () => {
    expect(entry.schema_version).toBe('2.0.0');
    expect(entry.stage_slug).toBe('make-decision');
    expect(entry.steps).toBeUndefined();
    expect(Object.keys(entry.flows).sort()).toEqual(['normal','planning','small']);
    for (const level of ['small','normal','planning']) {
      expect(entry.flows[level]).toEqual({
        skill: `workflows/make-decision/flows/${level}/SKILL.md`,
        steps: `workflows/make-decision/flows/${level}/steps.json`,
      });
    }
    for (const common of entry.common_steps) {
      expect(Object.keys(common.attach_to).sort(), `${common.common_id} attach_to`).toEqual(['normal','planning','small']);
    }
    const handoff = entry.common_steps.find(item => item.common_id === 'closeout-handoff');
    expect(handoff).toMatchObject({
      closeout_handoff_ref: { kind: 'handoff_pointer', uri_or_path: 'quality/evidence/p9/make-decision-handoff.json' },
      required: true,
      attach_to: { small: 'reflect-and-handoff', normal: 'reflect-and-handoff', planning: 'reflect-and-handoff' },
      excludes: [],
    });
    expect(handoff.evidence).toBeUndefined();
  });

  for (const level of ['small','normal']) test(`${level} 第五步先澄清，按前提续答，再由拆并结果定 Phase 数`, () => {
    const body = step(level,5);
    const work = pkg.materials(body,'spec-work');
    checkClarification(work);
    const answer = ref('context','package-answer');
    expect(answer).toMatch(/主会话.*去重.*提问工具[\s\S]*依赖前答.*答后重排[\s\S]*原执行者/);
    for (const needle of ['skills/spec-clarify/SKILL.md','验收与证据','trigger=false','不送审']) {
      expect(() => checkClarification(work.replace(needle,''))).toThrow();
    }
    expect(work).toMatch(/skills\/task-breakdown\/SKILL.md#breakdown-phase.*独立 Phase.*一包一份[\s\S]*拆并.*调整包界.*按独立交付结果定/);
    expect(deps.skills.find(item => item.name === 'spec-specify').trigger).toMatch(/normal.*small.*host.*spec/);
    for (const doc of [work, pkg.read(route(level).method).toString()]) {
      // An in-flight limit is not a cap on the number of delivery units.
      expect(doc).not.toMatch(/(?:总数|总共|整项任务|全路线|全任务|全程|最多只能交付).{0,8}(?:\d+|[一二三两])\s*(?:个|张)?\s*Phase|(?:限|不超过)\s*(?:\d+|[一二两])\s*(?:个|张)\s*Phase/);
    }
    expect(step(level,4)).toMatch(/未决清零.*依据|未决清零.*来源/);
    expect(deps.skills.find(item => item.name === 'spec-clarify').trigger).toMatch(/normal.*small.*step5.*classify.*ten_dimensions.*branch/);
  });

  test('普通一次方案确认，展示前后独立核对，实施留给 build-code', () => {
    const normal = id => step('normal',id);
    expect(normal(3)).toMatch(/先查项目知识图.*实际来源[\s\S]*不能省去内部调研/);
    expect(normal(6)).toMatch(/一次 .*detail.*完整决策日志.*全套文件审/);
    expect(normal(6)).toMatch(/确认前由独立读者.*spec-analyze[\s\S]*失败或缺件不展示、不取确认/);
    expect(normal(7)).toMatch(/一次确认同时覆盖骨架与方案，不单问骨架/);
    expect(route('normal').steps[6].requires_user_reply).toBe(true);
    expect(normal(8)).toMatch(/独立读者.*spec-analyze.*实际确认.*只读核对/);
    expect(normal(9)).toMatch(/交 build-code.*规格.*Phase.*验收与证据[\s\S]*不实施、不测试、不提交/);
    expect(pkg.read(route('normal').method).toString()).not.toMatch(/\bverify-code\b/);
  });

  test('小改动逐卡确认即派，范围与测试失败对物理交付有约束', () => {
    const list = route('small').steps;
    expect(step('small',2)).toMatch(/目标.*可推翻/);
    expect(step('small',4)).toMatch(/方案.*替代.*验收.*后果/);
    const body = step('small',5);
    ordered(body, [/写完整 Phase/, /双路审查/, /取本卡真实确认/, /一包一交.*不等其他包/, /缺答只停该卡派工/, /确认后.*立即派.*skills\/run-phase\/SKILL.md/, /跑目标测试.*退出码.*原始回执/, /第八步自派独立代码审查和测试/]);
    expect(body).toMatch(/#开发上下文.*背景.*改动.*不做.*验收.*回报/);
    expect(body).toMatch(/开发最多同时\s*3\s*个 Phase.*审后提交.*补.*就绪/);
    expect(body).not.toMatch(/(?:全部|所有|整包).{0,12}(?:设计|写完).{0,12}(?:后|再).{0,10}(?:开工|派工|实施)|(?:不设|不做|无|不另开)独立审查/);
    expect(body).toMatch(/git diff --name-only.*逐路径核对.*未跟踪路径[\s\S]*越界停/);
    expect(body).toMatch(/失败保原件.*查原意.*定向复验.*不因修 bug 重启.*未解失败暂停物理交付/);
    expect(step('small',6)).toMatch(/一致性核对[\s\S]*交接/);
    expect(list[5].completion_evidence.map(e => e.kind)).toContain('handoff');
    expect(step('small',7)).toMatch(/物理交付[\s\S]*真实授权[\s\S]*最终归档与清理前.*真实确认/);
    expect(list[6].requires_user_reply).toBe(true);
    expect(list[6].completion_evidence.map(e => e.kind)).toEqual(expect.arrayContaining(['handoff','git_authorization']));
  });

  test('规划两次真答夹住方向审与细节审，缺确认、少一步或擅改交付边界均失败', () => {
    const {steps:list,method} = route('planning');
    const plan = id => step('planning',id);
    checkPlanningConfirmation(plan(5),list[4]);
    expect(plan(6)).toMatch(/骨架确认后.*direction/);
    expect(list[6].skill).toBe('skills/task-maker/SKILL.md#expand-task-section');
    expect(plan(7)).toMatch(/方向审.*处置[\s\S]*#package-brief[\s\S]*每包派一个 task-maker[\s\S]*#sectional-review/);
    expect(plan(7)).toMatch(/不写 PRD[\s\S]*主会话.*串行.*地图行.*附录 B/);
    expect(()=>checkPlanningConfirmation(plan(5), {...list[4],skill:list[6].skill})).toThrow();
    expect(()=>checkPlanningConfirmation(plan(5).replace('不派逐包','立即派逐包'),list[4])).toThrow();
    expect(plan(7)).toMatch(/目标、范围.*调研.*方向.*依赖.*验收.*风险.*产物与消费者/);
    expect(plan(8)).toMatch(/全包收敛后.*detail/);
    expect(plan(9)).toMatch(/细节、范围、风险和验收真实新答[\s\S]*未答保草稿/);
    expect(list[8].requires_user_reply).toBe(true);
    checkPlanningBoundary(plan(11));
    expect(list[10].completion_evidence.map(e => e.uri_or_path)).toEqual(['quality/evidence/handoff/','facts.jsonl']);
    expect(() => checkPlanningConfirmation(plan(5).replaceAll('首次真答','审阅'),list[4])).toThrow();
    expect(() => checkSequence(pkg.read(method).toString().replace(plan(6),''),list,splitRoutes.planning)).toThrow();
    expect(() => checkPlanningBoundary(plan(11).replace('不产规格与 Phase','写规格与 Phase'))).toThrow();
  });

  test('四路线共享原 31 项，直接依赖、执行单元、审查镜头与退役项分别按其来源核对', () => {
    const prefix = pkg.dir.startsWith('changed/') ? 'changed/' : '';
    const execution = yaml.load(read('workflows/'+prefix+'build-code/skill-deps.yaml')).skills;
    const tracks = JSON.parse(read('skills/wh-review/stage-skill-plan.json')).stages['make-decision'].tracks;
    const delegated = ['test-routing-advisor','backend-testing','frontend-testing','fullstack-slice-testing'];
    const lenses = ['intake-decision-review','review'];
    expect(new Set(shared31).size).toBe(31);
    for (const name of shared31) {
      const declared = deps.skills.filter(item => item.name === name);
      if (name === 'mini-task') {
        expect(declared).toHaveLength(0);
        expect(rootDoc).not.toMatch(/skills\/mini-task\/|evaluateEntryRoute/);
        expect(rootDoc).toContain('不运行入口评估');
        continue;
      }
      if (name === 'architect-code-review') {
        expect(declared).toHaveLength(0);
        expect(execution.filter(item => item.name === name)).toHaveLength(0);
        expect(read(`skills/${name}/SKILL.md`)).toContain('显式诊断与历史结果解读');
        continue;
      }
      read(`skills/${name}/SKILL.md`);
      if (lenses.includes(name)) {
        expect(tracks.direction.required_skills).toContain(name);
        expect(tracks.direction.lens_owner).toBe('wh-review');
        continue;
      }
      const entries = delegated.includes(name) ? execution.filter(item => item.name === name) : declared;
      expect(entries, name).toHaveLength(1);
      expect(entries[0].path).toBe(`skills/${name}/SKILL.md`);
      expect(entries[0].trigger.trim(), name).not.toBe('');
    }
    expect(step('small',5)).toContain('skills/run-phase/SKILL.md');
    expect(read('skills/'+prefix+'run-phase/SKILL.md')).toMatch(/skills\/test-routing-advisor\/SKILL.md.*simple\/feature\/fullstack/);
    expect(step('small',7)).toMatch(/冲突才取 resolving-merge-conflicts/);
    const design = ref('skill-routes','design');
    expect(rootDoc).toContain('](references/skill-routes.md#design)');
    for (const [name, trigger, id] of [['spec-prd', /planning.*host.*step5.*step7/, 5],['task-maker', /planning.*step7.*per_package.*direction/, 7]]) {
      expect(deps.skills.find(item=>item.name===name).trigger).toMatch(trigger);
      const method = route('planning').steps[id-1].skill;
      expect(design).toContain(method);
      expect(step('planning',id)).toContain(method);
    }
    expect(ref('review','business-document-review')).toMatch(/选中产品或设计面才取 plan-ceo-review 或 plan-design-review/);
    expect(ref('research','research-exit')).toMatch(/获准且确有缺口才用 anysearch/);
    expect(ref('context','ui-source')).toMatch(/有稿直接沿用[\s\S]*无稿.*design-source-readiness.*已授权.*frontend-prototype-render/);
  });

  test('驾驶舱经阶段交接读取，四个更新时点、写主、来源与小改动例外保留', () => {
    expect(ref('step-reader','finish')).toContain('](step-update-timing.md#page)');
    const page = ref('step-update-timing','page');
    expect(step('small',1)).toContain('不建驾驶舱页');
    expect(page).toMatch(/小改动不建页[\s\S]*三个以上.*概念.*分支.*对照.*层级.*主会话.*skills\/answer-as-page\/SKILL.md/);
    for (const event of ['skeleton-confirmed','package-converged','direction-scope-acceptance-changed','收口前']) expect(page).toContain(event);
    expect(page).toMatch(/同一写主.*串行.*任务证据区.*overview-<date>.html.*同名.*\.nodes.json/);
    expect(page).toMatch(/只读派生，不反写进度[\s\S]*顶部.*日志摘要.*缺环写缺.*未产生写将填内容/);
    expect(read('skills/answer-as-page/SKILL.md')).toMatch(/调用者指定[\s\S]*小聊.*一句事实.*纯文字[\s\S]*decision-log.*sha256/);
    expect(deps.skills.find(item => item.name === 'answer-as-page')).toMatchObject({path:'skills/answer-as-page/SKILL.md',trigger:expect.stringMatching(/except_small/)});
    expect(yaml.load(read('skills/catalog.yaml')).skills.find(item => item.name === 'answer-as-page').used_by_stages).toContain('make-decision');
  });
});

test('P3 fix-window OCR-T-02: normal/small routes receive the independent test report before dispatching code review, never same-batch review and test', () => {
  for (const level of ['normal', 'small']) {
    const doc = text(level);
    expect(doc, `${level} must not keep same-batch review/test wording`).not.toMatch(/同批(?:派|三件)[^\n]*(?:代码审|独立测试)/);
    expect(doc, `${level} must not keep same-batch source+test wording`).not.toMatch(/同批派同源[^\n]*独立测试/);
    expect(doc, `${level} must state test report first then code review`).toMatch(/先收独立测试回报[，、]?再派/);
    expect(doc, `${level} must keep the independent test report as a real consumer expression`).toMatch(/先收独立测试回报/);
  }
});

describe('PR-6 thin root manifest, flow loader and common handoff pointer', () => {
  test('loader accepts the thin routing root and loads each declared flow table', () => {
    expect(typeof portableWorkflow.loadPortableWorkflowFlow).toBe('function');
    const rootManifest = portableWorkflow.loadPortableWorkflowManifest({ worktreeRoot: root, workflow: 'make-decision' });
    expect(rootManifest.steps).toEqual([]);
    expect(Object.isFrozen(rootManifest.steps)).toBe(true);
    expect(Object.keys(rootManifest.flows).sort()).toEqual(['normal', 'planning', 'small']);
    for (const [level, count] of [['small', 7], ['normal', 9], ['planning', 11]]) {
      const flow = portableWorkflow.loadPortableWorkflowFlow({ worktreeRoot: root, workflow: 'make-decision', level });
      expect(flow.stage_slug).toBe('make-decision');
      expect(flow.steps).toHaveLength(count);
    }
  });

  test('loader rejects empty or missing flow tables instead of falling back to root steps', () => {
    expect(typeof portableWorkflow.loadPortableWorkflowFlow).toBe('function');
    const routeRoot = {
      schema_version: '2.0.0', stage_slug: 'make-decision',
      flows: { normal: { skill: 'workflows/make-decision/flows/normal/SKILL.md', steps: 'workflows/make-decision/flows/normal/steps.json' } },
    };
    const read = path => path.endsWith('flows/normal/steps.json')
      ? JSON.stringify({ schema_version: '2.0.0', stage_slug: 'make-decision', steps: [] })
      : JSON.stringify(routeRoot);
    expect(() => portableWorkflow.loadPortableWorkflowFlow({ worktreeRoot: root, workflow: 'make-decision', level: 'normal', read }))
      .toThrow(/steps manifest is invalid/);
    expect(() => portableWorkflow.loadPortableWorkflowFlow({ worktreeRoot: root, workflow: 'make-decision', level: 'small', read }))
      .toThrow(/flow.*unavailable|outside the declared flow/i);
  });

  test('resolveCommonSteps mounts closeout-handoff without polluting step completion_evidence', async () => {
    const { resolveCommonSteps } = await import('../../tools/cli/check-stage-steps.mjs');
    const rootManifest = JSON.parse(read(`${path}/steps.json`));
    const flowSteps = JSON.parse(read(`${path}/flows/normal/steps.json`)).steps;
    const { merged, entries, gaps } = resolveCommonSteps({ rootManifest, level: 'normal', definitions: flowSteps });
    expect(gaps).toEqual([]);
    expect(entries.find(item => item.common_id === 'closeout-handoff')).toMatchObject({ mounted: true, attached: 'reflect-and-handoff' });
    const reflect = merged.find(step => step.step_slug === 'reflect-and-handoff');
    expect(reflect.completion_evidence.some(item => item.kind === 'handoff_pointer')).toBe(false);
    expect(reflect.method_refs ?? []).not.toContain('quality/evidence/p9/make-decision-handoff.json');
    const invalid = structuredClone(rootManifest);
    invalid.common_steps.find(item => item.common_id === 'closeout-handoff').closeout_handoff_ref = { kind: 'handoff_pointer', uri_or_path: 'decision-log.md#级别与路线' };
    expect(resolveCommonSteps({ rootManifest: invalid, level: 'normal', definitions: flowSteps }).gaps.some(gap => /closeout-handoff/.test(gap) && /quality\/evidence\/p9/.test(gap))).toBe(true);
  });

  test('stage handoff publish gate reads the shared pointer for small, normal and planning', async () => {
    for (const stage of ['small', 'normal', 'planning']) {
      const dir = realpathSync(mkdtempSync(join(tmpdir(), `pr6-handoff-${stage}-`)));
      try {
        const put = (rel, body) => { const file = join(dir, rel); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, body); };
        const unitRef = 'quality/evidence/reflection/unit-2026-12-18-001-pr6.md';
        const costRef = 'main-agent-cost.md#L3';
        const bytes = Buffer.from(`# 阶段交接 ${stage}\n\n阶段复盘｜晋升：无｜驳回：无｜未执行：无\n`);
        put('task.json', JSON.stringify({ schema_version: '1.0.0', project_name: 'pr6', task_id: 'pr6-handoff', created_at: '2026-12-18T00:00:00.000Z', activation_cohort: 'post', target_repo_root: root, workspace_root: root }));
        put(unitRef, '# 单元复盘记录\n\n- 晋升：无\n- 驳回：无\n- 未执行：无\n');
        put('main-agent-cost.md', '| 记录时间(UTC) | 阶段 | from(UTC) | until(UTC) | 起点来源 | 窗口状态 | 任务墙钟(ms) | 会话跨度和(ms) | 轮次内并集(ms) | 等待(ms) | 输入(token) | 输出(token) | 缓存读(token) | 缓存写(token) | 推理(token) | DSH步骤(次) | Codex响应项(次) | 轮次(次) | 工具调用(次) | 子代理调用(次) | 命令调用(次) | 宿主实际注入(byte) | 审查provider上报(原口径) | 当前材料(byte) | 来源refs | 会话明细与累计点 | 缺报与错误 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| 2026-12-18T01:10:00.000Z | make-decision | 2026-12-18T00:00:00.000Z | 2026-12-18T01:05:00.000Z | quality/evidence/start.json#seq=1 | available | 3600000 | 3600000 | 3500000 | 100000 | 1000 | 200 | not_reported:none | not_reported:none | not_reported:none | 12 | not_reported:not_codex | 3 | 30 | 4 | 40 | not_reported:no_authoritative_host_injection_source | not_reported:no_new_report_in_window | not_reported:fixture | [] | [] | [] |\n');
        put('facts.jsonl', `${JSON.stringify({
          record_kind: 'stage', task_id: 'pr6-handoff', stage: 'make-decision', source: 'pr6 fixture',
          spec_analyze: { value: {
            record_refs: [unitRef], cost_ref: costRef,
            promoted: [{ summary: '受控夹具晋升项', landing: 'tests/contract/make-decision-flows.test.mjs', command: 'npx --no-install vitest run tests/contract/make-decision-flows.test.mjs', cwd: root }],
            dismissed: [{ summary: '无（受控夹具无驳回候选）' }],
            not_executed: [{ summary: '无（受控夹具无未执行动作）' }],
            readings_changed: '无（受控夹具）', next_action: '无（受控夹具）',
          } },
        })}\n`);
        mkdirSync(join(dir, 'quality/evidence/handoff'), { recursive: true });
        const pointerRef = `quality/evidence/p9/make-decision-handoff.json`;
        put(pointerRef, JSON.stringify({
          kind: 'handoff_pointer',
          handoff_path: `quality/evidence/handoff/${stage}-handoff.md`,
          handoff_sha256: createHash('sha256').update(bytes).digest('hex'),
          fifth_line_ref: `${unitRef}#三组只读行`,
          cost_line_ref: costRef,
          spec_analyze_ref: 'facts.jsonl#1',
        }));
        const result = await assertStageHandoffPublish({ taskRoot: dir, taskId: 'pr6-handoff', stage: 'make-decision', bytes });
        expect(result.pointer_ref).toBe(pointerRef);
        expect(result.pointer_field).toBe('closeout_handoff_ref');
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });
});

describe('PR-7 normal approve-solution confirmation binding', () => {
  const ID = 'normal-confirm-pr7';
  const sha256 = value => createHash('sha256').update(value).digest('hex');
  const roots = [];
  let seq = 0;
  afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

  function makeNormalCase({ level = '普通' } = {}) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'pr7-normal-confirm-')));
    roots.push(root);
    const repo = join(root, 'repo');
    const worktree = join(root, `repo-${ID}`);
    const storage = join(root, 'storage');
    const taskDir = join(storage, 'Projects', 'workflowhub', 'tasks', ID);
    const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    mkdirSync(repo);
    mkdirSync(taskDir, { recursive: true });
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, 'config', 'user.name', 'PR7 fixture');
    git(repo, 'config', 'user.email', 'pr7@example.invalid');
    writeFileSync(join(repo, 'README.md'), 'base\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-qm', 'base');
    git(repo, 'worktree', 'add', '-q', '-b', `task/workflowhub/${ID}`, worktree, 'main');
    const specs = join(worktree, 'specs', ID);
    mkdirSync(join(specs, 'phases'), { recursive: true });
    const put = (base, rel, value) => {
      const file = join(base, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
      return file;
    };
    put(taskDir, 'task.json', {
      schema_version: '1.0.0', project_name: 'workflowhub', task_id: ID, created_at: '2026-12-18T00:00:00+08:00',
      target_repo_root: repo, workspace_mode: 'existing', workspace_root: worktree,
      record_model: 'vnext-single-write', activation_cohort: 'post',
    });
    put(taskDir, 'facts.jsonl', '');
    put(taskDir, 'quality/evidence/decision-log-refs/talk/entry.json', { reply: level, confirmed: true });
    put(specs, 'decision-log.md', [
      '# Decision（普通路线受控夹具）', '',
      '## 1. 入口', '', '### 级别与路线', '',
      `- 用户选择：${level}`, '- 原 ref：quality/evidence/decision-log-refs/talk/entry.json', '',
      '## 任务身份', '', '| 任务类型 | 普通任务 |', '',
    ].join('\n'));
    put(specs, 'spec.md', '# 普通规格\n\n目标、范围与验收。\n');
    put(specs, 'phases/index.md', [
      '# Phase 索引', '', '## 执行索引', '',
      '| phase | authority ref | semantic anchor | write set | dependency | consumer |',
      '| --- | --- | --- | --- | --- | --- |',
      '| `P1` | `phases/P1.md` | P1 目标 | src/a.mjs | none | build-code |',
      '| `P2` | `phases/P2.md` | P2 目标 | src/b.mjs | P1 | build-code |',
      '| `P3` | `phases/P3.md` | P3 目标 | src/c.mjs | P2 | build-code |',
      '',
    ].join('\n'));
    for (const n of [1, 2, 3]) put(specs, `phases/P${n}.md`, `# Phase P${n}\n\n## 目标\n\nP${n} 独立交付。\n`);
    git(worktree, 'add', '.');
    git(worktree, 'commit', '-qm', 'materials');

    const sameRef = n => `quality/reviews/2026-12-18-00${n}-make-decision-detail-p${n}-same.md`;
    const heteroRef = n => `quality/reviews/2026-12-18-01${n}-make-decision-detail-p${n}.json`;
    const putReview = (rel, value) => put(taskDir, rel, value);
    putReview(sameRef(1), '---\nagent: same-reviewer\ndispatched_at: 2026-12-18T01:00:00Z\norigin: quality/evidence/dispatch.md\nphase: P1\n---\n# 同源审查\n');
    putReview(heteroRef(1), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', review_track: 'detail', phase_id: 'P1', status: 'available', provider_results: [], findings: [] });
    putReview(sameRef(2), '---\nagent: same-reviewer\ndispatched_at: 2026-12-18T01:00:00Z\norigin: quality/evidence/dispatch.md\nphase: P2\n---\n# 同源审查\n');
    putReview(heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', review_track: 'detail', request: { phase_id: 'P2' }, status: 'available', provider_results: [], findings: [] });
    putReview(sameRef(3), '---\nagent: same-reviewer\ndispatched_at: 2026-12-18T01:00:00Z\norigin: quality/evidence/dispatch.md\n---\n# 同源审查\n\n审查对象：Phase P3 全文。\n');
    putReview(heteroRef(3), { status: 'available', result_ref: 'quality/reviews/2026-12-18-013-make-decision-detail-p3.json', request_binding: { phase_id: 'P3' } });
    const materialRefs = [
      `specs/${ID}/spec.md`, `specs/${ID}/phases/index.md`,
      `specs/${ID}/phases/P1.md`, `specs/${ID}/phases/P2.md`, `specs/${ID}/phases/P3.md`,
      sameRef(1), heteroRef(1), sameRef(2), heteroRef(2), sameRef(3), heteroRef(3),
    ];
    return { root, worktree, storage, taskDir, specs, put, materialRefs, sameRef, heteroRef };
  }

  async function runConfirm(c, fields) {
    const saved = process.env.WORKFLOWHUB_TASK_DIR;
    process.env.WORKFLOWHUB_TASK_DIR = c.storage;
    const input = join(c.root, `confirm-${++seq}.json`);
    writeFileSync(input, `${JSON.stringify(fields, null, 2)}\n`);
    try {
      return await stageRuntimeMain(['confirm', '--project=workflowhub', `--task=${ID}`, `--task-path=${c.taskDir}`, '--stage=make-decision', `--input=${input}`], { cwd: c.worktree });
    } finally {
      if (saved === undefined) delete process.env.WORKFLOWHUB_TASK_DIR;
      else process.env.WORKFLOWHUB_TASK_DIR = saved;
    }
  }

  const confirmDir = c => join(c.taskDir, 'quality/evidence/human-confirmations');
  const confirmationFiles = c => existsSync(confirmDir(c)) ? readdirSync(confirmDir(c)).filter(name => name.endsWith('.json')).sort() : [];

  test('missing one Phase review track or empty review refs rejects with CONFIRMATION_REVIEW_MISSING before writing', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.filter(ref => ref !== c.heteroRef(2)),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringMatching(/P2.*异源/) });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.filter(ref => ref !== c.sameRef(2)),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringMatching(/P2.*同源/) });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.filter(ref => !ref.startsWith('quality/reviews/')),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringMatching(/P1.*同源/) });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('a P10 review original never satisfies P1 (word-boundary Phase binding)', async () => {
    const c = makeNormalCase();
    c.put(c.taskDir, 'quality/reviews/2026-12-18-010-make-decision-detail-p10-same.md', '---\nphase: P10\n---\n# P10\n');
    c.put(c.taskDir, 'quality/reviews/2026-12-18-110-make-decision-detail-p10.json', { phase_id: 'P10', status: 'available' });
    const withoutP1 = c.materialRefs.filter(ref => ![c.sameRef(1), c.heteroRef(1)].includes(ref))
      .concat(['quality/reviews/2026-12-18-010-make-decision-detail-p10-same.md', 'quality/reviews/2026-12-18-110-make-decision-detail-p10.json']);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: withoutP1,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringMatching(/P1/) });
  });

  test('missing phases/P2.md from materialRefs rejects with CONFIRMATION_MATERIAL_SCOPE naming it', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.filter(ref => ref !== `specs/${ID}/phases/P2.md`),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_SCOPE', message: expect.stringContaining('phases/P2.md') });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('complete spec, index, Phases and two-track originals bind exact bytes and never authorize development', async () => {
    const c = makeNormalCase();
    const factsBefore = readFileSync(join(c.taskDir, 'facts.jsonl'));
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    });
    expect(result.status).toBe('recorded');
    const record = JSON.parse(readFileSync(result.path, 'utf8'));
    expect(record.material_refs).toEqual(c.materialRefs);
    expect(record.material_bindings).toHaveLength(c.materialRefs.length);
    for (const [index, rel] of c.materialRefs.entries()) {
      const absolute = rel.startsWith('quality/') ? join(c.taskDir, rel) : join(c.worktree, rel);
      const bytes = readFileSync(absolute);
      expect(record.material_bindings[index]).toEqual({ ref: absolute, bytes: bytes.length, sha256: sha256(bytes) });
    }
    expect(readFileSync(join(c.taskDir, 'facts.jsonl'))).toEqual(factsBefore);
    expect(existsSync(join(c.taskDir, 'quality/evidence/git-authorizations'))).toBe(false);
  });

  test('stale caller materialBindings or an old review phase_sha256 rejects before writing', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    const staleBindings = c.materialRefs.map(rel => {
      const absolute = rel.startsWith('quality/') ? join(c.taskDir, rel) : join(c.worktree, rel);
      const bytes = readFileSync(absolute);
      return { ref: absolute, bytes: bytes.length, sha256: sha256(bytes) };
    });
    staleBindings[0] = { ...staleBindings[0], sha256: '0'.repeat(64) };
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs, materialBindings: staleBindings,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_STALE' });

    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', phase_id: 'P2', status: 'available', provider_results: [], request: { phase_id: 'P2', phase_sha256: '1'.repeat(64) } });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_VERSION_MISMATCH', message: expect.stringContaining('P2') });

    const currentP2Sha = sha256(readFileSync(join(c.specs, 'phases/P2.md')));
    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', phase_id: 'P2', status: 'available', provider_results: [], reviewed_phase_sha256: currentP2Sha });
    c.put(c.taskDir, c.sameRef(2), `---\nphase: P2\nphase_sha256: ${'2'.repeat(64)}\n---\n# 同源审查 P2\n`);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_VERSION_MISMATCH', message: expect.stringContaining('P2') });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('same-source prose mentioning downstream P2 does not satisfy P2 missing same-source review', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    c.put(c.taskDir, c.sameRef(1), '---\nagent: same-reviewer\nphase: P1\n---\n# 同源审查 P1\n\n核对 P1 与下游 P2 的接口边界。\n');
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.filter(ref => ref !== c.sameRef(2)),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺同源审查原件') });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('same-source markdown declaring P1 and its sha may mention P2 in prose when P2 has its own valid originals', async () => {
    const c = makeNormalCase();
    const p1Sha = sha256(readFileSync(join(c.specs, 'phases/P1.md')));
    const p2Sha = sha256(readFileSync(join(c.specs, 'phases/P2.md')));
    c.put(c.taskDir, c.sameRef(1), `---\nphase: P1\nphase_sha256: ${p1Sha}\n---\n# 同源审查 P1\n\n核对 P1 与下游 P2 的接口边界。\n`);
    c.put(c.taskDir, c.sameRef(2), `---\nphase_id: P2\nphase_sha256: ${p2Sha}\n---\n# 同源审查 P2\n`);
    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', phase_id: 'P2', reviewed_phase_sha256: p2Sha, status: 'available', provider_results: [] });
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    });
    expect(result.status).toBe('recorded');
  });

  test('same-source markdown with malformed or uppercase declared sha rejects VERSION_MISMATCH and undeclared Phase counts for none', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    const p2Sha = sha256(readFileSync(join(c.specs, 'phases/P2.md')));
    c.put(c.taskDir, c.sameRef(2), `---\nphase: P2\nphase_sha256: ${p2Sha.toUpperCase()}\n---\n# 同源审查 P2\n`);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_VERSION_MISMATCH', message: expect.stringContaining('P2') });

    c.put(c.taskDir, c.sameRef(2), `---\nphase: P2\nreviewed_phase_sha256: ${p2Sha.slice(0, 63)}\n---\n# 同源审查 P2\n`);
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_VERSION_MISMATCH', message: expect.stringContaining('P2') });

    c.put(c.taskDir, c.sameRef(2), '---\nagent: same-reviewer\n---\n# 同源审查\n\n核对 P2 的实现细节。\n');
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺同源审查原件') });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('heterologous JSON requires a canonical wh-review-result or dispatch shape, not a bare phase_id stub', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    c.put(c.taskDir, c.heteroRef(2), { agent: 'same-reviewer', phase_id: 'P2', status: 'failed' });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺异源审查原件') });

    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: 'other-task', stage: 'make-decision', phase_id: 'P2', status: 'available', provider_results: [] });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺异源审查原件') });

    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', phase_id: 'P2', status: 'available' });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺异源审查原件') });

    c.put(c.taskDir, c.heteroRef(2), { request_binding: { phase_id: 'P2' }, hetero: { status: 'available', result_ref: 'quality/reviews/ocr-p2.json' } });
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    });
    expect(result.status).toBe('recorded');
    expect(confirmationFiles(c)).toHaveLength(before.length + 1);
  });

  test('heterologous JSON with a malformed declared sha rejects VERSION_MISMATCH', async () => {
    const c = makeNormalCase();
    const before = confirmationFiles(c);
    c.put(c.taskDir, c.heteroRef(2), { version: 'wh-review-result.v1', task_id: ID, stage: 'make-decision', request: { phase_id: 'P2' }, status: 'available', provider_results: [], reviewed_phase_sha256: 'malformed' });
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_VERSION_MISMATCH', message: expect.stringContaining('P2') });
    expect(confirmationFiles(c)).toEqual(before);
  });

  test('unrelated .output files under quality/reviews are ignored and worktree review/ paths never satisfy Phase tracks', async () => {
    const c = makeNormalCase();
    const rawOutput = 'quality/reviews/2026-12-18-099-provider.output';
    c.put(c.taskDir, rawOutput, 'raw provider stdout\n');
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: [...c.materialRefs, rawOutput],
    });
    expect(result.status).toBe('recorded');
    const record = JSON.parse(readFileSync(result.path, 'utf8'));
    const outputBytes = readFileSync(join(c.taskDir, rawOutput));
    expect(record.material_bindings.at(-1)).toEqual({ ref: join(c.taskDir, rawOutput), bytes: outputBytes.length, sha256: sha256(outputBytes) });

    const worktreeSame = `specs/${ID}/review/P2-same.md`;
    c.put(c.worktree, worktreeSame, '---\nphase: P2\n---\n# 同源审查 P2\n');
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: [...c.materialRefs.filter(ref => ref !== c.sameRef(2)), worktreeSame],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_REVIEW_MISSING', message: expect.stringContaining('P2 缺同源审查原件') });
  });

  test('package review/ originals inside the task root satisfy the Phase tracks', async () => {
    const c = makeNormalCase();
    const pkgSame = 'quality/evidence/make-decision/P1/author/review/same.md';
    const pkgHetero = 'quality/evidence/make-decision/P1/author/review/dispatch-result.json';
    c.put(c.taskDir, pkgSame, '---\nphase: P1\n---\n# 同源审查 P1\n');
    c.put(c.taskDir, pkgHetero, { status: 'complete', request_binding: { phase_id: 'P1' }, hetero: { status: 'available', result_ref: 'quality/reviews/p1.json', providers: [{ source: 'third-review' }] } });
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.map(ref => ref === c.sameRef(1) ? pkgSame : ref === c.heteroRef(1) ? pkgHetero : ref),
    });
    expect(result.status).toBe('recorded');
  });

  test('unreadable or escaping review refs reject with CONFIRMATION_MATERIAL_UNREADABLE', async () => {
    const c = makeNormalCase();
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: c.materialRefs.map(ref => ref === c.heteroRef(1) ? 'quality/reviews/missing.json' : ref),
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_UNREADABLE' });
    const outside = join(c.root, 'outside-review.md');
    writeFileSync(outside, '---\nphase: P1\n---\n');
    symlinkSync(outside, join(c.taskDir, 'quality/reviews/escape.md'));
    await expect(runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案',
      materialRefs: [...c.materialRefs, 'quality/reviews/escape.md'],
    })).rejects.toMatchObject({ code: 'CONFIRMATION_MATERIAL_UNREADABLE' });
  });

  test('after confirmation, a formatting-only edit to P3 changes only P3 in diffMaterialBindings', async () => {
    const c = makeNormalCase();
    const result = await runConfirm(c, {
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: c.materialRefs,
    });
    const previous = JSON.parse(readFileSync(result.path, 'utf8')).material_bindings;
    writeFileSync(join(c.specs, 'phases/P3.md'), `${readFileSync(join(c.specs, 'phases/P3.md'), 'utf8')}\n`);
    const current = c.materialRefs.map(rel => {
      const absolute = rel.startsWith('quality/') ? join(c.taskDir, rel) : join(c.worktree, rel);
      const bytes = readFileSync(absolute);
      return { ref: absolute, bytes: bytes.length, sha256: sha256(bytes) };
    });
    expect(typeof humanConfirm.diffMaterialBindings).toBe('function');
    const diff = humanConfirm.diffMaterialBindings(previous, current);
    expect(diff.changed).toEqual([join(c.specs, 'phases/P3.md')]);
    expect(diff.added).toEqual([]);
    expect(diff.removed).toEqual([]);
    expect(diff.unchanged).toHaveLength(c.materialRefs.length - 1);
    for (const n of [1, 2]) {
      expect(diff.unchanged).toContain(join(c.specs, `phases/P${n}.md`));
      expect(diff.unchanged).toContain(join(c.taskDir, c.sameRef(n)));
      expect(diff.unchanged).toContain(join(c.taskDir, c.heteroRef(n)));
    }
  });

  test('human-confirm accepts approve-solution bindings only for make-decision and keeps other decisions strict', async () => {
    const c = makeNormalCase();
    const binding = { ref: join(c.specs, 'spec.md'), bytes: 10, sha256: 'a'.repeat(64) };
    await expect(humanConfirm.recordConfirmation({
      stage: 'make-decision', decision: 'approve-solution', reply: '确认普通方案', materialRefs: [], materialBindings: [binding],
    }, { cwd: c.worktree, dir: join(c.root, 'direct-ok') })).resolves.toMatchObject({ decision: 'approve-solution' });
    await expect(humanConfirm.recordConfirmation({
      stage: 'make-decision', decision: 'approve-other', reply: '其他确认', materialRefs: [], materialBindings: [binding],
    }, { cwd: c.worktree, dir: join(c.root, 'direct-no') })).rejects.toMatchObject({ code: 'INVALID_MATERIAL_BINDINGS' });
  });

  test('diffMaterialBindings treats non-array inputs as empty binding lists', () => {
    const binding = { ref: '/tmp/pr7-binding.md', bytes: 3, sha256: 'a'.repeat(64) };
    expect(humanConfirm.diffMaterialBindings('not-an-array', [binding])).toEqual({ unchanged: [], changed: [], added: [binding.ref], removed: [] });
    expect(humanConfirm.diffMaterialBindings([binding], null)).toEqual({ unchanged: [], changed: [], added: [], removed: [binding.ref] });
    expect(humanConfirm.diffMaterialBindings(undefined, undefined)).toEqual({ unchanged: [], changed: [], added: [], removed: [] });
  });

  test('small-route confirmations keep the historical unbound path', async () => {
    const c = makeNormalCase({ level: '小改动' });
    const result = await runConfirm(c, { stage: 'make-decision', decision: 'approve-solution', reply: '确认', materialRefs: [] });
    const record = JSON.parse(readFileSync(result.path, 'utf8'));
    expect(Object.keys(record).sort()).toEqual(['created_at', 'decision', 'head', 'material_refs', 'reply', 'stage'].sort());
  });
});

describe('PR-7 single delegated shared-draft writer', () => {
  const pkg = decisionPackages().find(item => item.dir === 'make-decision');
  const ref = (file, anchor) => projectReading(pkg.read(`references/${file}.md`), anchor).body;
  const kernelShared = () => section(read('skills/unit-kernel/SKILL.md'), '共享文件写主');

  test('kernel, root and spec-maker assign shared files to one delegated writer and forbid package-author edits', () => {
    const shared = kernelShared();
    for (const file of ['decision-log.md', 'spec.md', 'phases/index.md']) {
      expect(shared).toContain(file);
    }
    has(shared, /受托共享稿编写者[^\n]{0,80}唯一写主|唯一写主[^\n]{0,80}受托共享稿编写者/, 'kernel names the delegated shared writer as sole writer');
    has(shared, /主会话[^\n]{0,80}不持[^\n]{0,10}笔/, 'kernel keeps the main session off the shared pen');
    has(shared, /重读[^\n]{0,80}当前字节/, 'kernel requires rereading current bytes before merge');
    has(shared, /保留前包索引行/, 'kernel preserves earlier package index rows');
    has(shared, /不加锁文件|不加锁代写/, 'kernel adds no lockfile');
    has(shared, /规划[^\n]{0,80}spec-prd/, 'planning stays with main session and spec-prd');

    const rootDoc = pkg.read('SKILL.md').toString();
    const dispatch = section(rootDoc, '派谁，什么时候派？');
    has(dispatch, /受托共享稿编写者[^\n]{0,80}decision-log\.md[^\n]{0,40}spec\.md[^\n]{0,40}phases\/index\.md/, 'root dispatch assigns all three shared files to one delegated writer');
    has(dispatch, /主会话[^\n]{0,80}不[^\n]{0,10}(?:写|持)[^\n]{0,10}共享/, 'root keeps main session off shared writes');
    has(dispatch, /skills\/unit-kernel\/SKILL\.md#共享文件写主/, 'root points to the kernel anchor');

    const specMaker = read('skills/spec-maker/SKILL.md');
    has(specMaker, /不改共享[^\n]{0,80}decision-log\.md[^\n]{0,40}spec\.md[^\n]{0,40}phases\/index\.md/, 'spec-maker forbids editing shared files');
    has(specMaker, /skills\/unit-kernel\/SKILL\.md#共享文件写主/, 'spec-maker points to the kernel anchor');
    const specSpecify = read('skills/spec-specify/SKILL.md');
    has(specSpecify, /受托共享稿编写者/, 'spec-specify names the delegated shared writer for normal/small merges');
  });

  for (const level of ['normal', 'small']) {
    test(`${level} steps 4-5 hand shared merges to the delegated writer while spec-maker only delivers package increments`, () => {
      const step4 = pkg.step(level, 4);
      const step5 = pkg.step(level, 5);
      has(step4, /受托共享稿编写者/, `${level} step 4 dispatches the delegated shared writer`);
      expect(step4).not.toMatch(/主会话用 spec-specify 准备共享骨架|主会话用 `skills\/spec-specify\/SKILL\.md` 写共享/);
      has(step5, /受托共享稿编写者[^\n]{0,80}(?:并入|合并|维护)/, `${level} step 5 merges shared deltas through the delegated writer`);
      has(step5, /重读[^\n]{0,60}当前字节/, `${level} step 5 rereads current bytes`);
      expect(step5).not.toMatch(/主会话独写共享/);
      has(ref('materials', 'spec-work'), /受托共享稿编写者/, 'materials#spec-work names the delegated shared writer');
      has(ref('context', 'package-brief'), /受托共享稿编写者/, 'context#package-brief names the delegated shared writer');
      const wholeReviewDoc = ref('review', 'business-document-review');
      has(wholeReviewDoc, /受托共享稿编写者/, 'review#business-document-review names the delegated shared writer');
      has(wholeReviewDoc, /普通[^\n]{0,40}受托共享稿编写者[^\n]{0,40}规划[^\n]{0,40}主会话/, 'review#business-document-review assigns planning whole-set review to the main session');
      const consumer = read('workflows/make-decision/step-consumer-design.md');
      expect(consumer).not.toContain('主会话用 spec-specify 独写规格与索引');
    });
  }

  test('normal step 7 and materials#confirm bind Phase digests and recheck only the affected Phase after confirmation', () => {
    const step7 = pkg.step('normal', 7);
    for (const needle of ['spec.md', 'phases/index.md', 'material_bindings', 'CONFIRMATION_REVIEW_MISSING', 'diffMaterialBindings', 'phases/P3.md', 'P1', 'P2']) {
      expect(step7).toContain(needle);
    }
    const confirm = ref('materials', 'confirm');
    for (const needle of ['material_bindings', 'diffMaterialBindings', 'phases/P3.md', '同源', '异源', 'CONFIRMATION_REVIEW_VERSION_MISMATCH']) {
      expect(confirm).toContain(needle);
    }
    has(confirm, /不触发整稿重审|不重开整轮审查/, 'confirm rechecks only the affected Phase');
  });
});
