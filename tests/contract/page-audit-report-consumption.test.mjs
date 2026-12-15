// ORACLE-C07-WIRING: P4/T009–T011 static method contract, not page acceptance.
// Source: current P4 card; P1's page-audit.md owns report semantics.
import {describe, it, expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildCodePackages} from '../support/workflow-methods.mjs';

const root = new URL('../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const review = read('skills/review/SKILL.md');
const pack = 'skills/frontend-testing/references/page-audit.md';
const identity = ['workspace', 'service', 'route', 'state', 'viewport', 'engine', 'engine_session', 'object_version'];
const hasField = (text, field) => [...text.matchAll(/`([^`\n]+)`/g)].some(([, token]) => token === field);
const findingFields = ['severity', 'path', 'line', 'issue', 'root_cause', 'recommendation', 'evidence_kind', 'evidence'];
const section = (text, heading) => text.split(/(?=^## )/m).find(part => part.startsWith(`## ${heading}\n`)) ?? '';
const statements = text => text.split(/[\n。；;]/).filter(Boolean);
const hasStatement = (text, patterns) => statements(text).some(line => patterns.every(pattern => pattern.test(line)));
function wiringErrors({split, method, phase, terminal, audit, manifest, plan}) {
  const errors = [];
  const freeze = terminal.indexOf('\n1. 冻结实现');
  const before = freeze < 0 ? '' : terminal.slice(0, freeze);
  const trigger = split ? method : before;
  if (!hasStatement(trigger, [/页面审计/, /冻结前/, /必须/]) || !method.includes('页面审计')
      || !hasStatement(audit, [/页面审计/, /冻结前/, /必须/, /回读报告原件/])) errors.push('pre-freeze trigger');
  const boundaries = split ? method : phase;
  if (!/浏览器可见面/.test(boundaries) || !/N\/A/.test(boundaries) || !/unavailable/.test(boundaries)) errors.push('trigger boundaries');
  if (!phase.includes(pack) || !audit.includes(pack)) errors.push('judgment pack');
  if (split) {
    if (!method.includes('](references/ui.md#页面审计)')) errors.push('pre-freeze route');
    for (const n of [1, 7]) {
      const row = terminal.split('\n').find(line => line.startsWith(n + '. '));
      if (!row?.includes('](ui.md#页面审计)')) errors.push('terminal audit route ' + n);
    }
    if (!audit.includes('局部最多三轮') || !audit.includes('整任务不设轮数上限')) errors.push('audit budget');
  } else if (!before.includes('`references/terminal-detail.md`')) errors.push('pre-freeze route');
  if (!hasStatement(section(read(pack), '回修闭环'), [/局部最多三轮/, /一轮无新增通过项即停/])) errors.push('local audit budget');
  const pre = audit;
  for (const token of ['页面审计', 'page-audit.md', 'check-page-audit.mjs', '四态', 'coverage_limits', 'summary.overall', 'finding', '定位', '路由', '最小修复', '独立复验', '一轮无新增通过项即停', ...identity]) {
    if (!(identity.includes(token) ? hasField(pre, token) : pre.includes(token))) errors.push(`pre-freeze block: ${token}`);
  }
  const rp14 = terminal.split('\n').find(line => line.startsWith('| RP-14 ')) ?? '';
  for (const [scope, value] of [['pre-freeze block', pre], ['RP-14', rp14]]) {
    if (!hasStatement(value, [/四项/, /审计报告/, /修复记录/, /受影响面回归/, /独立复验证据/, /不重跑全量/])) errors.push(`${scope}: terminal four`);
  }
  if (/终末(?:重新审计|全量重跑|重跑全量)/.test(pre)) errors.push('terminal rerun');
  if (manifest.skills.filter(item => item.name === 'frontend-testing').length !== 1 || manifest.skills.find(item => item.name === 'frontend-testing')?.trigger !== 'actual_frontend_test_or_browser_visible_page_audit') errors.push('frontend trigger');
  if (plan.steps.length !== 12 || plan.steps.some(item => /page-audit/.test(item.step_slug))) errors.push('12 existing steps');
  const numbers = [...terminal.matchAll(/^([1-9])\. /gm)].map(match => Number(match[1]));
  if (JSON.stringify(numbers) !== '[1,2,3,4,5,6,7,8,9]') errors.push('terminal order');
  return errors;
}
function reviewErrors(text = review) {
  const errors = [];
  const page = section(text, '页面审计摘要消费');
  if (!page || !(text.indexOf('## Evidence handling') < text.indexOf('## 页面审计摘要消费') && text.indexOf('## 页面审计摘要消费') < text.indexOf('## Result'))) errors.push('summary section location');
  for (const token of [...identity, 'criteria[]', 'coverage_limits[]', 'summary.overall', '通过', '失败', '未测', '不适用', 'evidence', 'untested_reason', '资产', '代码组件', '页面', 'Storybook', '未覆盖', '证据指针']) {
    if (!(identity.includes(token) ? hasField(page, token) : page.includes(token))) errors.push(`summary: ${token}`);
  }
  if (!hasStatement(page, [/coverage_limits/, /非空/, /通过/, /不得|不能|不读/])) errors.push('coverage retained');
  if (!hasStatement(page, [/不适用/, /依据/])) errors.push('inapplicability basis');
  if (!hasStatement(page, [/四项/, /审计报告/, /修复记录/, /受影响面回归/, /独立复验证据/, /不重跑全量/])) errors.push('review terminal four');
  const allowed = text.match(/^Finding fields: (.*?)\. Do not add/m)?.[1] ?? '';
  const fields = [...allowed.matchAll(/`([^`]+)`/g)].map(match => match[1]);
  if (JSON.stringify(fields) !== JSON.stringify(findingFields)) errors.push('finding whitelist');
  return errors;
}
function reportErrors(text = review) {
  const page = section(text, '页面审计摘要消费');
  const errors = [];
  if (!hasStatement(page, [/criteria\[\]/, /唯一/])) errors.push('single result array');
  if (/results\s*(?:\[\]|:\s*\[)|visual-diff-report\.v1/.test(page)) errors.push('second report contract');
  if (!page.includes('{ref, sha256}')) errors.push('evidence item contract');
  if (!hasStatement(page, [/通过/, /evidence/]) || !hasStatement(page, [/未测/, /untested_reason/])) errors.push('state evidence');
  if (!hasStatement(page, [/对象/, /缺项/, /具体/])) errors.push('identity gaps');
  return errors;
}

describe.each(buildCodePackages())('ORACLE-C07-WIRING build-code wiring $dir', pkg => {
  const fixture = () => ({
    split: pkg.split, method: pkg.step(7), phase: pkg.phase(7),
    terminal: pkg.terminal(), audit: pkg.audit(), manifest: structuredClone(pkg.manifest), plan: structuredClone(pkg.steps),
  });
  it('binds the trigger, pre-freeze block, terminal four and 12 steps', () => {
    expect(wiringErrors(fixture())).toEqual([]);
  });
  it('rejects missing standalone engine in the pre-freeze block', () => {
    const input = fixture();
    input.audit = input.audit.replace('`engine`', '');
    expect(input.audit).toContain('`engine_session`');
    expect(wiringErrors(input)).toContain('pre-freeze block: engine');
  });
  it('rejects moving the audit block after freezing', () => {
    const input = fixture();
    if (input.split) {
      const link = '](references/ui.md#页面审计)';
      input.method = input.method.replace(link, '](references/ui.md#设计判断)');
      input.terminal = input.terminal.replace('1. 冻结实现', '1. 冻结实现后才[页面审计' + link);
    } else {
      const [pre, rest] = input.terminal.split('\n1. 冻结实现');
      input.terminal = '1. 冻结实现\n' + pre + rest;
    }
    expect(wiringErrors(input)).toContain('pre-freeze route');
  });
  it('rejects removing terminal four at either consumer', () => {
    const input = fixture();
    expect(wiringErrors({...input, audit:input.audit.replaceAll('四项', '若干项')})).toContain('pre-freeze block: terminal four');
    expect(wiringErrors({...input, terminal:input.terminal.replaceAll('四项', '若干项')})).toContain('RP-14: terminal four');
  });
  it('rejects restoring the old frontend trigger', () => {
    const input = fixture();
    input.manifest.skills.find(item => item.name === 'frontend-testing').trigger = 'actual_frontend_test';
    expect(wiringErrors(input)).toContain('frontend trigger');
  });
  it('rejects terminal full reruns', () => {
    const input = fixture();
    input.audit = input.audit.replaceAll('不重跑全量', '终末重跑全量');
    expect(wiringErrors(input)).toContain('terminal rerun');
  });
  it('rejects adding a thirteenth workflow step', () => {
    const input = fixture();
    input.plan.steps.push({step_id: 13, step_slug: 'page-audit'});
    expect(wiringErrors(input)).toContain('12 existing steps');
  });
});

describe('ORACLE-C07-WIRING review lens consumes page audit summary', () => {
  it('reads four states, object identity and uncovered evidence without new finding fields', () => {
    expect(reviewErrors()).toEqual([]);
  });
  it('rejects missing standalone engine in the review summary', () => {
    expect(reviewErrors()).toEqual([]);
    const page = section(review, '页面审计摘要消费');
    expect(page).toContain('`engine`');
    const missing = page.replace('`engine`', '');
    expect(missing).toContain('`engine_session`');
    expect(reviewErrors(review.replace(page, missing))).toContain('summary: engine');
  });
  it('rejects deleting criteria from the summary instructions', () => {
    expect(reviewErrors()).toEqual([]);
    expect(reviewErrors(review.replaceAll('criteria[]', ''))).toContain('summary: criteria[]');
  });
  it('rejects relabelling untested items as passed', () => {
    expect(reviewErrors()).toEqual([]);
    expect(reviewErrors(review.replaceAll('未测', '通过'))).toContain('summary: 未测');
  });
  it('preserves the four protected sections and Fowler baseline byte for byte', () => {
    // Digests come from the unmodified 5b9c181 P4 input, before adding the section.
    const protectedSections = {
      '双轴消费与宿主分派': 'e5d64e9be732689fe802c5d55f5606145c2917dab428f569ad74e586a73cb64e',
      'Fowler smell baseline — what → fix': 'f7281ae2c1d65ae7e14f7df22fed483e2e755f98171ef535c39fb69d60ebe7e3',
      Check: 'b81c92efcca5b44f56d0146652452fa971c606e366826656ffc3dc0be94ad18b',
      'Evidence handling': '801411a2b28f5aa96dbcd26b18d90309442dc6a179c7bb7de087007fdd4d0fde',
      Result: 'd153b07ce91f26ecd915b41c5fefe8014c695c8f5aee2ae7af3d715b39f80f64',
    };
    for (const [heading, digest] of Object.entries(protectedSections)) expect(createHash('sha256').update(section(review, heading)).digest('hex'), heading).toBe(digest);
  });
});

describe('ORACLE-C07-WIRING report expression', () => {
  it('keeps criteria as the sole result array and references original evidence', () => {
    expect(reportErrors()).toEqual([]);
  });
  it('rejects a second results array', () => {
    expect(reportErrors()).toEqual([]);
    expect(reportErrors(review.replaceAll('criteria[]', 'results[]'))).toContain('second report contract');
  });
  it('rejects an extra finding field', () => {
    expect(reviewErrors()).toEqual([]);
    expect(reviewErrors(review.replace('Finding fields: `severity`', 'Finding fields: `axis`, `severity`'))).toContain('finding whitelist');
  });
});
