// ORACLE-STEP-SKILLS-REVIEW-GATES — E2E3 再评估修复的步骤卡契约。
//
// 只证结构事实：三条轻档路线每一步都有一行「本步技能」，所引方法文件真实存在；
// 五项横切技能每档必列；文档审查写「同源子代理 + 异源 third-review + 阶段合同镜头」，
// 代码 Phase 开发写「同源 Standards/Spec + 异源 OCR + 独立测试」且缺一记未完成。
//
// 不证明真实审查、调研或 Talk 已执行；字符串命中不等于质量通过。
// 旧版 workflows/make-decision 步骤卡作为负对照：同一检查必须在旧卡上失败，
// 证明本契约检查的是新增内容，不是空转。
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test, expect } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const FLOWS = {
  small: 'workflows/make-decision/flows/small/SKILL.md',
  normal: 'workflows/make-decision/flows/normal/SKILL.md',
  planning: 'workflows/make-decision/flows/planning/SKILL.md',
};
const OLD_FLOWS = {
  small: 'skills/legacy/2026-12-14-original/workflows/make-decision/flows/small/SKILL.md',
  normal: 'skills/legacy/2026-12-14-original/workflows/make-decision/flows/normal/SKILL.md',
  planning: 'skills/legacy/2026-12-14-original/workflows/make-decision/flows/planning/SKILL.md',
};
const STEPS = {
  small: 'workflows/make-decision/flows/small/steps.json',
  normal: 'workflows/make-decision/flows/normal/steps.json',
  planning: 'workflows/make-decision/flows/planning/steps.json',
};
const CROSS_CUTTING = ['talk-with-zhipeng', 'decision-log', 'material-writing', 'simplicity-guard', 'knowledge-graph'];
const SKILL_LINE = '本步技能：';
const DOC_TRACK = /direction\s*轨|detail`?\s*轨/;

const read = path => readFileSync(join(ROOT, path), 'utf8');
const stepsOf = text => [...text.matchAll(/^###\s+(\d+)[.、．]\s+([^\n]+)\n([\s\S]*?)(?=^###\s+\d+[.、．]|^##\s|$(?![\s\S]))/gm)]
  .map(match => ({ id: Number(match[1]), title: match[2], body: match[3] }));
const lines = text => text.split('\n');
const stepBody = (doc, id) => stepsOf(doc).find(step => step.id === id)?.body ?? '';
const crossSection = doc => {
  const list = lines(doc);
  const start = list.findIndex(line => /^##\s+横切技能/.test(line));
  if (start < 0) return '';
  const end = list.findIndex((line, index) => index > start && /^##\s/.test(line));
  return list.slice(start, end < 0 ? undefined : end).join('\n');
};
const referenced = line => [...line.matchAll(/`(skills\/[^`]+)`/g)].map(match => match[1].replace(/#.*$/, ''));

export function stepSkillIssues(docs) {
  const issues = [];
  for (const [level, doc] of Object.entries(docs)) {
    const manifest = JSON.parse(read(STEPS[level])).steps;
    const steps = stepsOf(doc);
    if (steps.length !== manifest.length) issues.push(`${level}: 步骤数 ${steps.length}，步骤表 ${manifest.length}`);
    for (const step of steps) {
      const body = step.body.trimStart();
      const skillLines = lines(body).filter(line => line.startsWith(SKILL_LINE));
      if (skillLines.length !== 1) {
        issues.push(`${level}#${step.id}: 「${SKILL_LINE}」应恰好 1 行，实为 ${skillLines.length}`);
        continue;
      }
      if (!body.startsWith(SKILL_LINE)) issues.push(`${level}#${step.id}: 「${SKILL_LINE}」不在本步首行`);
      const paths = referenced(skillLines[0]);
      if (paths.length === 0) issues.push(`${level}#${step.id}: 技能行没有可读的方法文件`);
      for (const path of paths) if (!existsSync(join(ROOT, path))) issues.push(`${level}#${step.id}: 技能行指向不存在的方法 ${path}`);
      if (!/（[^）]*）/.test(skillLines[0])) issues.push(`${level}#${step.id}: 技能行缺触发条件`);
    }
    const cross = crossSection(doc);
    if (!cross) issues.push(`${level}: 缺「## 横切技能」段`);
    for (const name of CROSS_CUTTING) {
      if (!cross.includes('skills/' + name + '/SKILL.md')) issues.push(`${level}: 横切技能缺 ${name}`);
    }
    for (const line of lines(doc).filter(item => DOC_TRACK.test(item) && /wh-review|同源/.test(item))) {
      if (!/third-review/.test(line)) issues.push(`${level}: 文档审查点缺异源 third-review`);
      if (!/同源/.test(line)) issues.push(`${level}: 文档审查点缺同源`);
      if (/OCR/.test(line)) issues.push(`${level}: 文档审查点误用 OCR`);
    }
    for (const line of lines(doc).filter(item => item.includes('双路审查'))) {
      if (!/同源/.test(line)) issues.push(`${level}: 规格/Phase 审缺同源`);
      if (!/third-review/.test(line)) issues.push(`${level}: 规格/Phase 审缺异源 third-review`);
      if (/OCR/.test(line)) issues.push(`${level}: 规格/Phase 审误用 OCR`);
    }
    for (const [label, needle] of [['方向审', '方向审'], ['细节审', '细节审']]) {
      const hit = lines(doc).find(line => line.includes(needle) && line.includes('third-review'));
      if (!hit) issues.push(`${level}: 缺${label}的 wh-review 同源 + 异源审查点`);
      else if (!/同源/.test(hit)) issues.push(`${level}: ${label}缺同源子代理`);
    }
    const unitLines = lines(doc).filter(line => line.includes('单元审'));
    if (unitLines.length === 0) issues.push(`${level}: 缺单元审`);
    const unit = level === 'planning' ? 'task-maker' : 'spec-maker';
    for (const line of unitLines) {
      if (!line.includes(unit)) issues.push(`${level}: 单元审不是 ${unit}`);
      for (const forbidden of ['spec-specify', 'spec-plan', 'spec-prd']) {
        if (line.includes(forbidden)) issues.push(`${level}: 单元审误写成 ${forbidden}`);
      }
    }
    if (level === 'small' || level === 'normal') {
      const codeLines = lines(doc).filter(line => line.includes('独立测试'));
      if (!codeLines.some(line => line.includes('OCR') && line.includes('同源'))) {
        issues.push(`${level}: 缺「同源 + 异源 OCR + 独立测试」的代码 Phase 审查点`);
      }
      if (!codeLines.some(line => line.includes('OCR') && line.includes('缺一记'))) {
        issues.push(`${level}: 代码 Phase 审查缺「缺一记未完成」`);
      }
      if (!lines(doc).some(line => line.includes('代码审') && line.includes('run-phase') && line.includes('Phase'))) {
        issues.push(`${level}: 缺 run-phase 每 Phase 代码审`);
      }
      const consumerLines = lines(doc).filter(line => /取消整树终末代码审查|不跑整树终末审/.test(line));
      if (!consumerLines.some(line => line.includes('消费者 Phase') && line.includes('集成首验') && line.includes('AC-BOUND-001/002'))) {
        issues.push(`${level}: 缺末个真实消费者 Phase 集成首验或仍要求整树终末审`);
      }
    }
    for (const line of lines(doc).filter(item => /方向审/.test(item) && /third-review/.test(item))) {
      if (/OCR/.test(line)) issues.push(`${level}: 方向审行混入 OCR`);
    }
    if (doc.includes('子代理替代')) issues.push(`${level}: 仍写「子代理替代」`);
  }
  return issues;
}

const changed = () => ({
  small: read(FLOWS.small),
  normal: read(FLOWS.normal),
  planning: read(FLOWS.planning),
});

describe('ORACLE-STEP-SKILLS-REVIEW-GATES 当前步骤卡', () => {
  test('三条轻档路线每步有技能行、横切必列、审查轨按同源+third-review、代码按同源+OCR+独立测试', () => {
    expect(stepSkillIssues(changed())).toEqual([]);
  });

  test('每步技能行只列本步可读方法，且五个横切技能在每档横切段出现', () => {
    for (const [level, doc] of Object.entries(changed())) {
      for (const step of stepsOf(doc)) {
        const line = step.body.trimStart().split('\n')[0];
        expect(line.startsWith(SKILL_LINE), `${level}#${step.id} 技能行`).toBe(true);
        expect(referenced(line).length, `${level}#${step.id} 方法数`).toBeGreaterThan(0);
        for (const path of referenced(line)) expect(existsSync(join(ROOT, path)), `${level}#${step.id} ${path}`).toBe(true);
      }
      for (const name of CROSS_CUTTING) expect(crossSection(doc), `${level} 横切 ${name}`).toContain('skills/' + name + '/SKILL.md');
    }
  });

  test('文档审查不用 OCR：小改动、普通的规格/Phase 审与规划方向/细节审都写同源+third-review', () => {
    const small = changed().small, normal = changed().normal, planning = changed().planning;
    for (const [label, doc] of [['small', small], ['normal', normal]]) {
      const review = lines(doc).find(line => line.includes('双路审查'));
      expect(review, label).toContain('同源');
      expect(review, label).toContain('third-review');
      expect(review, label).not.toContain('OCR');
    }
    const normalDetail = lines(normal).find(line => /detail`?\s*轨/.test(line));
    expect(normalDetail).toContain('third-review');
    expect(normalDetail).not.toContain('OCR');
    for (const track of [/direction\s*轨/, /detail`?\s*轨/]) {
      const line = lines(planning).find(item => track.test(item));
      expect(line, String(track)).toContain('同源');
      expect(line, String(track)).toContain('third-review');
      expect(line, String(track)).not.toContain('OCR');
    }
  });

  test('代码 Phase 开发写同源+异源 OCR+独立测试，缺一记未完成', () => {
    const docs = changed();
    for (const level of ['small', 'normal']) {
      const doc = docs[level];
      const gate = lines(doc).filter(line => line.includes('缺一记'));
      expect(gate.length, level).toBeGreaterThan(0);
      expect(gate.some(line => line.includes('同源') && line.includes('OCR') && line.includes('独立测试')), level).toBe(true);
      for (const line of gate) { expect(line, level).toContain('缺一记'); expect(line, level).toContain('未完成'); }
    }
    expect(changed().normal).toContain('skills/run-phase/SKILL.md');
    expect(changed().small).toContain('skills/run-phase/SKILL.md');
  });

  test('规划方向审与细节审都写同源 + 异源，不写「子代理替代」', () => {
    const planning = changed().planning;
    expect(planning).not.toContain('子代理替代');
    const direction = lines(planning).find(line => /direction\s*轨/.test(line));
    expect(direction).toContain('同源子代理');
    expect(direction).toContain('third-review');
    const detail = lines(planning).find(line => /detail`?\s*轨/.test(line));
    expect(detail).toContain('同源');
    expect(detail).toContain('third-review');
  });

  test('三类都有方向审 + 细节审；单元审只认 spec-maker（小改动/普通）或 task-maker（规划）', () => {
    const docs = changed();
    for (const [level, doc] of Object.entries(docs)) {
      const direction = lines(doc).find(line => line.includes('方向审') && line.includes('third-review'));
      expect(direction, `${level} 方向审`).toBeTruthy();
      expect(direction).toContain('同源');
      const detail = lines(doc).find(line => line.includes('细节审') && line.includes('third-review'));
      expect(detail, `${level} 细节审`).toBeTruthy();
      expect(detail).toContain('同源');
    }
    for (const level of ['small', 'normal']) {
      const unit = lines(docs[level]).filter(line => line.includes('单元审'));
      expect(unit.length, `${level} 单元审`).toBeGreaterThan(0);
      for (const line of unit) {
        expect(line, level).toContain('spec-maker');
        for (const forbidden of ['spec-specify', 'spec-plan', 'spec-prd']) expect(line, level).not.toContain(forbidden);
      }
    }
    const planningUnit = lines(docs.planning).filter(line => line.includes('单元审'));
    expect(planningUnit.length).toBeGreaterThan(0);
    for (const line of planningUnit) {
      expect(line).toContain('task-maker');
      for (const forbidden of ['spec-specify', 'spec-plan', 'spec-prd']) expect(line).not.toContain(forbidden);
    }
  });

  test('小改动/普通的 build-code 写每 Phase 代码审 + 末个消费者 Phase 集成首验（取消整树终末审）', () => {
    const docs = changed();
    for (const level of ['small', 'normal']) {
      const code = lines(docs[level]).find(line => line.includes('代码审') && line.includes('run-phase') && line.includes('Phase'));
      expect(code, `${level} 每 Phase 代码审`).toBeTruthy();
      const consumer = lines(docs[level]).find(line => /取消整树终末代码审查|不跑整树终末审/.test(line) && line.includes('集成首验'));
      expect(consumer, `${level} 末个消费者 Phase 集成首验并取消整树终末审`).toBeTruthy();
      expect(consumer).toContain('AC-BOUND-001/002');
    }
  });
});

describe('ORACLE-STEP-SKILLS-REVIEW-GATES 负对照', () => {
  test('旧版步骤卡缺技能行与审查轨，同一检查判红', () => {
    const old = {
      small: read(OLD_FLOWS.small),
      normal: read(OLD_FLOWS.normal),
      planning: read(OLD_FLOWS.planning),
    };
    expect(stepSkillIssues(old).length).toBeGreaterThan(0);
    for (const doc of Object.values(old)) {
      expect(doc).not.toContain(SKILL_LINE);
    }
  });

  test('删一行技能行、改坏方法路径、抽掉横切行分别被判红', () => {
    const base = changed();
    const withoutLine = { ...base, small: base.small.replace(/^本步技能：.*$/m, '') };
    expect(stepSkillIssues(withoutLine)).toContain('small#1: 「本步技能：」应恰好 1 行，实为 0');
    const badPath = { ...base, small: base.small.replaceAll('skills/talk-with-zhipeng/SKILL.md', 'skills/no-such-skill/SKILL.md') };
    expect(stepSkillIssues(badPath).some(issue => issue.includes('不存在的方法 skills/no-such-skill/SKILL.md'))).toBe(true);
    const noCross = { ...base, planning: base.planning.replace(/\| `skills\/knowledge-graph\/SKILL\.md` \|[^\n]*\n/, '') };
    expect(stepSkillIssues(noCross)).toContain('planning: 横切技能缺 knowledge-graph');
  });

  test('文档审查丢 third-review 或误写 OCR 被判红，代码审丢 OCR 被判红', () => {
    const base = changed();
    const noThird = { ...base, small: base.small.replaceAll('third-review', '') };
    expect(stepSkillIssues(noThird).some(issue => issue.includes('third-review'))).toBe(true);
    const ocrInDoc = { ...base, normal: base.normal.replace('一次 `wh-review` 同源 + 异源的 `detail` 轨', '一次 `wh-review` OCR `detail` 轨') };
    expect(stepSkillIssues(ocrInDoc).some(issue => issue.includes('文档审查点误用 OCR') || issue.includes('detail 轨'))).toBe(true);
    const noOcr = { ...base, small: base.small.replaceAll('异源 OCR', '') };
    expect(stepSkillIssues(noOcr)).toContain('small: 缺「同源 + 异源 OCR + 独立测试」的代码 Phase 审查点');
    const substitute = { ...base, planning: base.planning + '\n子代理替代异源。\n' };
    expect(stepSkillIssues(substitute)).toContain('planning: 仍写「子代理替代」');
  });

  test('缺细节审、单元审写到 spec-plan 或 spec-prd、缺消费者集成首验或仍派整树终末审都判红', () => {
    const base = changed();
    const noDetail = { ...base, normal: base.normal.replaceAll('细节审', '复核') };
    expect(stepSkillIssues(noDetail)).toContain('normal: 缺细节审的 wh-review 同源 + 异源审查点');
    const wrongUnit = { ...base, small: base.small.replace('做 spec-maker 规格单元审', '做 spec-plan 规格单元审') };
    expect(stepSkillIssues(wrongUnit)).toContain('small: 单元审误写成 spec-plan');
    const prdUnit = { ...base, planning: base.planning.replace('做 task-maker 任务单元审', '做 spec-prd 任务单元审') };
    expect(stepSkillIssues(prdUnit)).toContain('planning: 单元审误写成 spec-prd');
    const noConsumerCheck = { ...base, small: base.small.replaceAll('集成首验', '末次审') };
    expect(stepSkillIssues(noConsumerCheck)).toContain('small: 缺末个真实消费者 Phase 集成首验或仍要求整树终末审');
    const mandatoryTerminal = { ...base, normal: base.normal.replace('取消整树终末代码审查', '必须执行整树终末代码审查').replace('不跑整树终末审', '必须跑整树终末审') };
    expect(stepSkillIssues(mandatoryTerminal)).toContain('normal: 缺末个真实消费者 Phase 集成首验或仍要求整树终末审');
    expect(stepSkillIssues(base)).toEqual([]);
  });

  test('横切技能只在某一档出现不够，每档单独必列', () => {
    const base = changed();
    const missing = { ...base, normal: base.normal.replace(/\| `skills\/material-writing\/SKILL\.md` \|[^\n]*\n/, '') };
    expect(stepSkillIssues(missing)).toContain('normal: 横切技能缺 material-writing');
    expect(stepSkillIssues(base)).toEqual([]);
  });
});
