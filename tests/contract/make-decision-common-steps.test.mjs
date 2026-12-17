// ORACLE-P1-SHARED-STEPS — P1/T005 独立冻结判据：P1/T001–T004 的十二组结论锁。
// 权威：Phase 卡 specs/clean-architecture-legacy-change-20261211/phases/P1-shared-steps-gate.md
//       与 03-converge.md 的 E10 十二组；AC-SHARED-001/002、AC-GATE-001/002/003。
// DO NOT weaken：删一档 attach_to、删挂载步、加一条与闸无关的假想共用项、拆包三节齐但
// 闸证据缺，都必须红；四类矛盾（11 vs 9、第10步、答复位、小改动复制段）回旧值时也必须红。
// 结构面 only：真实对话执行闸与小改动/规划真跑归 P2/P3/T009，本文件不声称行为已验。
//
// 本文件按目标合同写死（ORACLE-P1-SHARED-STEPS）：在 P1 改动之前，`resolveCommonSteps`
// 与 `requirementsGateReadbackGaps` 都还不存在，十二组断言必须先在当前字节上失败；
// 改完后同一份文件必须全绿，断言不删不弱化。
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync, realpathSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { describe, test, expect } from 'vitest';
import { decisionPackages } from '../support/workflow-methods.mjs';

// 动态导入同一模块：目标符号尚未导出时是断言失败（真 RED），不是导入装置失败。
const checker = await import('../../tools/cli/check-stage-steps.mjs');

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = rel => readFileSync(join(ROOT, rel), 'utf8');
const levelFile = (level, file) => `workflows/make-decision/${level === 'complex' ? '' : `flows/${level}/`}${file}`;
const rootManifest = () => JSON.parse(read('workflows/make-decision/steps.json'));
const levelManifest = level => JSON.parse(read(levelFile(level, 'steps.json')));
const levelText = level => read(levelFile(level, 'SKILL.md'));
const LEVELS = ['normal', 'small', 'planning'];
const HISTORICAL_COMPLEX_ROOT = JSON.parse(execFileSync('git', ['show', '4adef258:workflows/make-decision/steps.json'], { cwd: ROOT, encoding: 'utf8' }));
const historicalComplexManifest = () => structuredClone(HISTORICAL_COMPLEX_ROOT);
const historicalComplexSteps = () => HISTORICAL_COMPLEX_ROOT.steps.map(step => ({ ...step }));
const GATE = 'requirements-discovery-gate';
const GATE_EVIDENCE = 'decision-log.md#需求发现与交接';
const steps2of = level => levelManifest(level).steps;
const gateOf = manifest => (Array.isArray(manifest.common_steps) ? manifest.common_steps : []).find(entry => entry.common_id === GATE);
const resolveFor = (level, manifest = rootManifest()) => {
  expect(typeof checker.resolveCommonSteps, 'resolveCommonSteps 必须是读取器的导出（共用步骤唯一合并点）').toBe('function');
  return checker.resolveCommonSteps({ rootManifest: manifest, level, definitions: levelManifest(level).steps });
};

describe('ORACLE-P1-SHARED-STEPS ① 根声明面在场且 attach_to 覆盖三个活动档位', () => {
  test('root common_steps declares the gate once for all three active routes', () => {
    const manifest = rootManifest();
    expect(Array.isArray(manifest.common_steps), '根 steps.json 顶层必须有 common_steps 数组').toBe(true);
    const gate = gateOf(manifest);
    expect(gate, `common_steps 必须有一条 common_id=${GATE}`).toBeTruthy();
    expect(Object.keys(gate.attach_to).sort(), '三档必须逐档显式声明，不靠「缺省＝全档」').toEqual([...LEVELS].sort());
    expect(gate.required, '共用步骤默认是必需项').toBe(true);
    expect(gate.section, '声明面要指到方法正文（闸节），不只给一个 id').toContain('#requirements-discovery-gate');
    expect(gate.evidence.uri_or_path, '共用步骤的证据位').toBe(GATE_EVIDENCE);
    expect(gate.evidence.kind, '证据位带 kind').toBe('decision_log_section');
  });
});

describe('ORACLE-P1-SHARED-STEPS ② 活动档位与历史复杂内联表都解析到同一条 common_id', () => {
  test('every active level resolves the same common_id without gaps', () => {
    for (const level of LEVELS) {
      const { entries, gaps } = resolveFor(level);
      expect(gaps, `${level} 档继承不应有缺口`).toEqual([]);
      const entry = entries.find(item => item.common_id === GATE && item.level === level);
      expect(entry, `${level} 档必须解析到 ${GATE}`).toBeTruthy();
      expect(entry.mounted, `${level} 档挂载步必须可解析`).toBe(true);
      expect(entry.attached, `${level} 档挂载步 slug`).toBe(gateOf(rootManifest()).attach_to[level]);
    }
  });
  test('historical inline complex root table still resolves read-only on load-context', () => {
    const manifest = historicalComplexManifest();
    const { entries, gaps } = checker.resolveCommonSteps({ rootManifest: manifest, level: 'complex', definitions: historicalComplexSteps() });
    expect(gaps).toEqual([]);
    expect(entries.find(item => item.common_id === GATE)).toMatchObject({ level: 'complex', attached: 'load-context', mounted: true });
  });
});

describe('ORACLE-P1-SHARED-STEPS ③ 合并后挂载步带闸的证据位', () => {
  test('the mounted step carries decision-log.md#需求发现与交接, deduped', () => {
    for (const level of LEVELS) {
      const { merged } = resolveFor(level);
      const slug = gateOf(rootManifest()).attach_to[level];
      const step = merged.find(item => item.step_slug === slug);
      expect(step, `${level} 档挂载步 ${slug} 必须在步骤表里`).toBeTruthy();
      const hits = step.completion_evidence.filter(item => item.uri_or_path === GATE_EVIDENCE);
      expect(hits, `${level} 档挂载步 ${slug} 合并后必须带闸证据位`).toHaveLength(1);
      const declaredBefore = levelManifest(level).steps.find(item => item.step_slug === slug).completion_evidence
        .filter(item => item.uri_or_path === GATE_EVIDENCE).length;
      expect(step.completion_evidence.length, `${level} 档合并只补缺，不造重复`).toBe(
        levelManifest(level).steps.find(item => item.step_slug === slug).completion_evidence.length + (declaredBefore ? 0 : 1));
      expect(declaredBefore, `${level} 档原有闸证据计数只可能是 0 或 1`).toBeLessThanOrEqual(1);
    }
    const historical = historicalComplexSteps();
    const before = historical[0].completion_evidence.filter(item => item.uri_or_path === GATE_EVIDENCE);
    const { merged, gaps } = checker.resolveCommonSteps({ rootManifest: historicalComplexManifest(), level: 'complex', definitions: historical });
    expect(gaps).toEqual([]);
    expect(before).toHaveLength(1);
    expect(merged[0].completion_evidence.filter(item => item.uri_or_path === GATE_EVIDENCE)).toHaveLength(1);
    expect(merged[0].completion_evidence).toHaveLength(historical[0].completion_evidence.length);
  });
});

describe('ORACLE-P1-SHARED-STEPS ④ 删一档 attach_to 即具名缺口', () => {
  test('removing any one level is a named gap even when reading another level', () => {
    for (const removed of LEVELS) {
      const manifest = structuredClone(rootManifest());
      delete manifest.common_steps.find(entry => entry.common_id === GATE).attach_to[removed];
      const own = resolveFor(removed, manifest);
      expect(own.gaps.some(gap => gap.includes(removed)), `${removed} 档自己的缺口要点名该档`).toBe(true);
      const other = resolveFor('normal', manifest);
      expect(other.gaps.some(gap => gap.includes(removed)), `其它档读取时也要报 ${removed} 缺声明`).toBe(true);
    }
    const historical = historicalComplexManifest();
    delete historical.common_steps.find(entry => entry.common_id === GATE).attach_to.complex;
    const complexOwn = checker.resolveCommonSteps({ rootManifest: historical, level: 'complex', definitions: historicalComplexSteps() });
    expect(complexOwn.gaps.some(gap => gap.includes('complex'))).toBe(true);
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑤ 挂载步不存在即具名缺口', () => {
  test('a mount slug that the level table does not carry is named', () => {
    const manifest = structuredClone(rootManifest());
    manifest.common_steps.find(entry => entry.common_id === GATE).attach_to.normal = 'no-such-step';
    const { gaps } = resolveFor('normal', manifest);
    expect(gaps.some(gap => gap.includes('no-such-step')), '缺口要点名解析不到的挂载步').toBe(true);
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑥ flow 不复制闸正文', () => {
  test('three flow tables and bodies do not carry a second copy of the gate', () => {
    for (const level of ['normal', 'small', 'planning']) {
      const blob = `${JSON.stringify(levelManifest(level))}\n${levelText(level)}`;
      for (const marker of ['八个动作', '来源清单十类', '五个检查点与预算', '交接包八类内容', '独立分母与比对键', 'S1–S8 统一停点']) {
        expect(blob, `${level} 档不许复制闸正文「${marker}」`).not.toContain(marker);
      }
    }
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑦ 小改动仍挂同一 id，且无「免做」字样', () => {
  test('small keeps the same common_id and only shortens length', () => {
    const blob = `${JSON.stringify(levelManifest('small'))}\n${levelText('small')}`;
    expect(blob, '小改动正文必须能发现同一条共用步骤').toContain(GATE);
    expect(blob, '轻档只减篇幅，不许写「免做」').not.toMatch(/免做/);
    // 卡面点名的反例是「本档可跳过独立分母」：只禁「免做」两个字不够，任何
    // 「跳过某件轻档必需件」的写法都必须红。
    expect(blob, '轻档不许跳过独立分母、八动作、交接包或停点')
      .not.toMatch(/跳过[^。；\n|`"]{0,6}(独立分母|八动作|交接包|停点)/);
    expect(blob, '轻档不许写「本档可跳过」').not.toMatch(/本档[^。；\n]{0,4}跳过/);
    const { entries, gaps } = resolveFor('small');
    expect(gaps).toEqual([]);
    expect(entries.filter(item => item.common_id === GATE && item.mounted)).toHaveLength(1);
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑧ 加一条与闸无关的假想共用项，各档都读到', () => {
  const FIXTURE = {
    common_id: 'oracle-fixture-common',
    section: 'workflows/make-decision/SKILL.md#common-steps',
    evidence: { kind: 'decision_log_section', uri_or_path: 'decision-log.md#夹具共用项' },
    required: true,
    attach_to: { normal: 'outline-hypothesis', small: 'outline-hypothesis', planning: 'direction-outline' },
    excludes: [],
  };
  test('an unrelated second common item reaches every declared level, not just the gate id', () => {
    const manifest = structuredClone(rootManifest());
    manifest.common_steps.push(structuredClone(FIXTURE));
    for (const level of LEVELS) {
      const { merged, gaps } = resolveFor(level, manifest);
      expect(gaps, `${level} 档第二条款共用项不应造缺口`).toEqual([]);
      const step = merged.find(item => item.step_slug === FIXTURE.attach_to[level]);
      expect(step, `${level} 档挂载步`).toBeTruthy();
      expect(step.completion_evidence.some(item => item.uri_or_path === FIXTURE.evidence.uri_or_path),
        `${level} 档必须读到假想共用项，不许对单个 id 特判`).toBe(true);
    }
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑨ excludes 要理由与 owner，缺一即缺口', () => {
  const withExcludes = excludes => {
    const manifest = structuredClone(rootManifest());
    manifest.common_steps.push({
      common_id: 'oracle-fixture-common',
      section: 'workflows/make-decision/SKILL.md#common-steps',
      evidence: { kind: 'decision_log_section', uri_or_path: 'decision-log.md#夹具共用项' },
      required: true,
      attach_to: { normal: 'outline-hypothesis', small: 'outline-hypothesis', planning: 'direction-outline' },
      excludes,
    });
    return manifest;
  };
  test('a reasoned exclusion drops only that level; the others still require it', () => {
    const manifest = withExcludes([{ level: 'planning', reason: '夹具：规划路线不消费该共用项', owner: '夹具负责人' }]);
    const planning = resolveFor('planning', manifest);
    expect(planning.gaps).toEqual([]);
    expect(planning.entries.find(item => item.common_id === 'oracle-fixture-common')).toMatchObject({ excluded: true });
    expect(JSON.stringify(planning.merged), '被排除的档不合并该项').not.toContain('夹具共用项');
    for (const level of ['normal', 'small']) {
      const { merged, gaps } = resolveFor(level, manifest);
      expect(gaps).toEqual([]);
      const step = merged.find(item => item.step_slug === manifest.common_steps.at(-1).attach_to[level]);
      expect(step.completion_evidence.some(item => item.uri_or_path === 'decision-log.md#夹具共用项'),
        `${level} 档仍要求该共用项`).toBe(true);
    }
  });
  test('an exclusion without reason and owner is a named gap', () => {
    const manifest = withExcludes([{ level: 'planning' }]);
    const { gaps } = resolveFor('planning', manifest);
    expect(gaps.some(gap => gap.includes('reason') && gap.includes('owner')),
      '例外缺 reason/owner 必须具名').toBe(true);
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑩ 只声明不落地必红：每档正文要能发现它', () => {
  test('each declared level names the common id or the gate section in its own body', () => {
    expect(levelText('complex'), '复杂路线正文有闸节').toContain('id="requirements-discovery-gate"');
    for (const level of ['normal', 'small', 'planning']) {
      const body = levelText(level);
      expect(body.includes(GATE) || body.includes('#requirements-discovery-gate'),
        `${level} 档正文必须出现 ${GATE} 或闸节指针，只写声明不算生效`).toBe(true);
    }
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑪ 拆包三节齐但闸证据缺，第 2 步仍不判完成', () => {
  const fixture = ({ gateSection }) => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-gate-readback-')));
    const task = join(root, 'task');
    const materials = join(root, 'materials');
    const put = (base, path, body) => {
      const file = join(base, path);
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, body);
    };
    // 三节齐：意图翻译、覆盖、每包人话卡（内容判据归既有拆包检查，这里只摆在场）。
    put(task, 'quality/evidence/breakdown/2026-12-11-001-intent.md', '# 意图翻译\n\n## 需求 1：夹具需求\n');
    put(task, 'quality/evidence/breakdown/2026-12-11-002-coverage.md', '# 覆盖\n\n## 覆盖表\n\n## 方向一：源 − 覆盖\n\n## 方向二：覆盖 − 源\n');
    put(task, 'quality/evidence/breakdown/2026-12-11-003-cards.md', '# 每包人话卡\n\n## 包 1：夹具包\n');
    // P29：启用日只对新任务生效。本夹具是存量任务（created_at 早于 2026-12-14），
    // 只补身份文件，断言一字不改。
    put(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'fixture', project_name: 'fixture', created_at: '2026-12-01T00:00:00.000Z' }));
    put(materials, 'decision-log.md', gateSection
      ? '# 夹具决策日志\n\n## 级别与路线\n\n- 用户选择：普通\n\n## 需求发现与交接\n\n- 动作 1–8 完成。\n'
      : '# 夹具决策日志\n\n## 级别与路线\n\n- 用户选择：普通\n');
    return { root, task, materials };
  };
  const addGateArtifacts = site => {
    const put = (rel, body) => {
      const file = join(site.task, rel);
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, body);
    };
    put('quality/evidence/requirements/fixture-requirements-handoff.md', '# 需求交接包\n\n- producer_id: `fixture`\n- status: active\n');
    put('quality/evidence/requirements/fixture-denominator.md', '# 独立分母\n\n- producer_id: `fixture-denominator`\n- status: active\n');
    put('quality/evidence/requirements/fixture-coverage-check.md', '# 覆盖核对\n\n- 双向差集：∅\n');
  };
  test('the breakdown readback names the missing gate evidence and accepts the present one', () => {
    expect(typeof checker.requirementsGateReadbackGaps, '拆包读回的闸门必须是读取器的导出').toBe('function');
    const missing = fixture({ gateSection: false });
    try {
      const gaps = checker.requirementsGateReadbackGaps({ taskPath: missing.task, materialRoot: missing.materials, required: true });
      expect(gaps.some(gap => gap.includes('需求发现与交接')),
        '三节齐但 decision-log 缺全会话节时必须具名，不许判完成').toBe(true);
      const present = fixture({ gateSection: true });
      addGateArtifacts(present);
      try {
        expect(checker.requirementsGateReadbackGaps({ taskPath: present.task, materialRoot: present.materials, required: true }),
          '闸节＋交接包＋独立分母＋覆盖核对齐时不应造缺口').toEqual([]);
      } finally { rmSync(present.root, { recursive: true, force: true }); }
      // 只有 decision-log 的一节标题、没有三件产物：闸没真跑，不许判完成。
      const titleOnly = fixture({ gateSection: true });
      try {
        const gaps = checker.requirementsGateReadbackGaps({ taskPath: titleOnly.task, materialRoot: titleOnly.materials, required: true });
        expect(gaps.some(gap => gap.includes('requirements-handoff.md')), '缺交接包要具名').toBe(true);
        expect(gaps.some(gap => gap.includes('denominator.md')), '缺独立分母要具名').toBe(true);
        expect(gaps.some(gap => gap.includes('coverage-check.md')), '缺覆盖核对要具名').toBe(true);
      } finally { rmSync(titleOnly.root, { recursive: true, force: true }); }
      const unrequired = fixture({ gateSection: false });
      try {
        expect(checker.requirementsGateReadbackGaps({ taskPath: unrequired.task, materialRoot: unrequired.materials, required: false }),
          '未声明共用步骤的阶段行为不变（只增不改）').toEqual([]);
      } finally { rmSync(unrequired.root, { recursive: true, force: true }); }
    } finally { rmSync(missing.root, { recursive: true, force: true }); }
  });
  test('a voided requirements handoff cannot stand in for the gate', () => {
    const site = fixture({ gateSection: true });
    try {
      mkdirSync(join(site.task, 'quality/evidence/requirements'), { recursive: true });
      writeFileSync(join(site.task, 'quality/evidence/requirements/fixture-requirements-handoff.md'),
        '# 需求交接包\n\n- producer_id: `fixture`\n- status: voided\n');
      const gaps = checker.requirementsGateReadbackGaps({ taskPath: site.task, materialRoot: site.materials, required: true });
      expect(gaps.some(gap => gap.includes('voided')), 'status: voided 的交接包不许当闸证据').toBe(true);
    } finally { rmSync(site.root, { recursive: true, force: true }); }
  });
});

for (const pkg of decisionPackages()) describe('ORACLE-P1-SHARED-STEPS ⑫ ' + pkg.dir, () => {
  if (pkg.split) {
    test('普通九步、小改动七步，三路线使用同一份发现方法', () => {
      const root = pkg.read('SKILL.md').toString();
      const normal = pkg.route('normal').steps;
      expect(root).toContain('(flows/normal/SKILL.md)');
      expect(root).not.toMatch(/普通[^|\n]*11\s*步/);
      expect(normal).toHaveLength(9);
      expect(normal.at(-1)).toMatchObject({step_id:9,step_slug:'reflect-and-handoff'});
      expect(pkg.step('normal',9)).toContain('build-code');
      expect(pkg.read(pkg.route('normal').method).toString() + JSON.stringify(normal)).not.toMatch(/11\s*步|第\s*10\s*步/);
      for (const id of [1,3]) expect(normal[id-1].requires_user_reply).toBe(true);
      const gate = gateOf(pkg.entry);
      expect(gate.section).toBe('workflows/make-decision/references/requirements.md#'+GATE);
      const body = pkg.read('references/requirements.md').toString();
      for (const marker of ['交接包','独立分母','S1–S8','命中任一 S 项','**S1 ','**S2 ','**S3 ','**S4 ']) expect(body).toContain(marker);
      for (const level of LEVELS) {
        const definitions = pkg.route(level).steps;
        const {merged,gaps} = checker.resolveCommonSteps({rootManifest:pkg.entry,level,definitions});
        expect(gaps).toEqual([]);
        const index = 1;
        expect(gate.attach_to[level]).toBe(definitions[index].step_slug);
        expect(pkg.step(level,index+1)).toContain('(../../references/requirements.md#'+GATE+')');
        expect(merged[index].completion_evidence.filter(e=>e.uri_or_path===GATE_EVIDENCE)).toHaveLength(1);
        expect(merged[index].method_refs).toContain(gate.section);
        expect(merged[2].method_refs).toContain('skills/solution-research/SKILL.md#solution-research-gate');
        expect(merged[3].method_refs).not.toContain(gate.section);
      }
      const small = pkg.route('small').steps;
      expect(small).toHaveLength(7);
      expect(pkg.step('small',2)).toMatch(/保留.*独立分母.*停点/);
      expect(small[1].observable_result).toContain(GATE);
      for (const row of small) expect(row.observable_result).not.toMatch(/正文产物：|正文进入下一步条件：|缺件停在哪：|谁补：/);
    });
    return;
  }
  test('route table says ordinary 9 steps and no stale step number survives', () => {
    const route = read('workflows/make-decision/SKILL.md');
    expect(route, '四路线表不许再写「普通 11 步」').not.toMatch(/\|\s*普通\s*\|\s*11\s*步/);
    expect(route, '四路线表普通档写 9 步').toMatch(/\|\s*普通\s*\|\s*9\s*步/);
    expect(levelText('normal'), '普通路线正文也不许再写 11 步').not.toMatch(/11\s*步/);
    const normal = levelManifest('normal');
    expect(JSON.stringify(normal), '普通步骤表不许再引用第10步').not.toContain('第10步');
    expect(normal.steps, '普通档是 9 步').toHaveLength(9);
    expect(normal.steps.find(step => step.step_id === 9).observable_result, '第 9 步引用第 9 步').toContain('第9步');
    // F3：闸节说复杂档挂第 1 步，声明面就必须挂 load-context；两处不同值即红。
    expect(route, '闸节写复杂档挂第 1 步 load-context').toMatch(/复杂路线挂第 1 步 `load-context`|复杂路线挂第 1 步/);
    expect(gateOf(rootManifest()).attach_to.complex, '声明面的复杂档挂载步与闸节同值').toBe('load-context');
    expect(steps2of('complex')[0].completion_evidence.some(item => item.uri_or_path === GATE_EVIDENCE),
      '复杂档闸证据必须落在声明面写的第 1 步').toBe(true);
  });
  test('ordinary steps 1 and 3 require a real user reply, matching the body', () => {
    const normal = levelManifest('normal');
    expect(normal.steps.find(step => step.step_id === 1).requires_user_reply).toBe(true);
    expect(normal.steps.find(step => step.step_id === 3).requires_user_reply).toBe(true);
  });
  test('small steps carry pointers instead of seven copied body sections', () => {
    const small = levelManifest('small');
    expect(small.steps).toHaveLength(7);
    for (const step of small.steps) {
      for (const copied of ['正文产物：', '正文进入下一步条件：', '缺件停在哪：', '谁补：']) {
        expect(step.observable_result, `${step.step_slug} 不许再复制「${copied}」整段`).not.toContain(copied);
      }
    }
    const step2 = small.steps.find(step => step.step_id === 2).observable_result;
    expect(step2, '小改动第 2 步要正向写清两份原件').toContain('两份原件');
    expect(step2, '小改动第 2 步要正向写清拆包前必停 S1–S4').toContain('S1–S4');
    expect(step2, '小改动第 2 步挂同一条共用 id').toContain(GATE);
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑬ 缺档必须让真实检查器退出非 0（退出码载体）', () => {
  const ENTRY = join(ROOT, 'tools/cli/check-stage-steps.mjs');
  const write = (base, rel, body) => {
    const file = join(base, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, typeof body === 'string' ? body : `${JSON.stringify(body, null, 2)}\n`);
  };
  // 受控夹具：一个「已留痕」的步骤 + 一条共用项。声明面完好时整阶段本应 exit 0；
  // 删掉某一档 attach_to 后必须 exit 1，而不是「打印缺口、仍退 0」。
  const fixture = ({ attachTo }) => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-common-exit-')));
    const repo = join(root, 'repo'), materials = join(root, 'materials'), task = join(root, 'task');
    write(repo, 'workflows/make-decision/steps.json', {
      schema_version: '2.0.0', stage_slug: 'make-decision',
      steps: [{
        step_id: 1, step_slug: 'controlled-step', method_anchor: '受控方法', requires_user_reply: false,
        observable_result: '受控步。 判定消费：workflows/make-decision/SKILL.md#方法 第1步；原件：decision-log.md#级别与路线。',
        completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }],
      }],
      flows: {
        small: { skill: 'workflows/make-decision/flows/small/SKILL.md', steps: 'workflows/make-decision/flows/small/steps.json' },
        normal: { skill: 'workflows/make-decision/flows/normal/SKILL.md', steps: 'workflows/make-decision/flows/normal/steps.json' },
        planning: { skill: 'workflows/make-decision/flows/planning/SKILL.md', steps: 'workflows/make-decision/flows/planning/steps.json' },
      },
      common_steps: [{
        common_id: 'oracle-fixture-common',
        section: 'workflows/make-decision/SKILL.md#common-steps',
        evidence: { kind: 'decision_log_section', uri_or_path: 'decision-log.md#共用步骤证据' },
        required: true,
        attach_to: attachTo,
        excludes: [],
      }],
    });
    // R01：共用步骤的证据位也是声明面的一件；只摆 attach_to 不摆证据会让
    // 「缺一件即未留痕」把这个只测接线的夹具判红。
    write(materials, 'decision-log.md', '# 受控决策日志\n\n## 级别与路线\n\n- 用户选择：复杂\n- 原 ref：quality/evidence/raw-requirements/fixture.md\n\n## 共用步骤证据\n\n- 受控共用步骤证据。\n');
    write(task, 'quality/evidence/raw-requirements/fixture.md', '受控选档原件。\n');
    write(task, 'task.json', { schema_version: '1.0.0', execution_mode: 'per_invocation', record_model: 'vnext-single-write',
      project_name: 'controlled', task_id: 'common-steps-exit', baseline_commit: 'HEAD', target_repo_root: repo,
      activation_cohort: 'post', write_resolution_source: 'config', issue_ids: [], inputs: {} });
    write(task, 'facts.jsonl', '');
    const invoke = () => {
      const result = spawnSync(process.execPath, [ENTRY,
        `--task-path=${task}`, `--material-root=${materials}`, `--repo-root=${repo}`,
        '--stage=make-decision', '--json'], { cwd: repo, encoding: 'utf8' });
      return { ...result, report: result.stdout ? JSON.parse(result.stdout) : null };
    };
    return { root, invoke };
  };
  const LEVELS_ATTACH = { complex: 'controlled-step', normal: 'controlled-step', small: 'controlled-step', planning: 'controlled-step' };
  test('a complete declaration exits 0, and deleting one level exits non-zero with a named gap', () => {
    const healthy = fixture({ attachTo: { ...LEVELS_ATTACH } });
    try {
      const ok = healthy.invoke();
      expect(ok.report.common_steps, '报告要带 common_steps 面').toMatchObject({ ok: true });
      expect(ok.status, `声明面完好时受控夹具应退 0（errors=${(ok.report.errors ?? []).join('；')}）`).toBe(0);
    } finally { rmSync(healthy.root, { recursive: true, force: true }); }
    for (const removed of LEVELS) {
      const broken = fixture({ attachTo: { ...LEVELS_ATTACH, [removed]: LEVELS_ATTACH[removed] } });
      try {
        const data = JSON.parse(readFileSync(join(broken.root, 'repo/workflows/make-decision/steps.json'), 'utf8'));
        delete data.common_steps[0].attach_to[removed];
        writeFileSync(join(broken.root, 'repo/workflows/make-decision/steps.json'), `${JSON.stringify(data, null, 2)}\n`);
        const bad = broken.invoke();
        expect(bad.report.common_steps.ok, `删 ${removed} 档后 common_steps.ok 必须是 false`).toBe(false);
        expect(bad.report.common_steps.gaps.some(gap => gap.includes(removed)), `缺口要点名 ${removed} 档`).toBe(true);
        expect(bad.status, `删 ${removed} 档后检查器必须 exit≠0（AC-SHARED-001）`).not.toBe(0);
      } finally { rmSync(broken.root, { recursive: true, force: true }); }
    }
  });
  test('the real gate id without its three artifacts blocks the CLI too (not just the pure function)', () => {
    const build = artifacts => {
      const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-gate-cli-')));
      const repo = join(root, 'repo'), materials = join(root, 'materials'), task = join(root, 'task');
      // 第 4 步用真实的翻译/拆包入口 slug，才会进入拆包/闸读回那条链（P3 起
      // 翻译步从第 2 步移到第 4 步；本夹具只重绑位置，不弱化任何断言）。
      write(repo, 'workflows/make-decision/steps.json', {
        schema_version: '2.0.0', stage_slug: 'make-decision',
        steps: [
          { step_id: 1, step_slug: 'controlled-step', method_anchor: '受控方法', requires_user_reply: false,
            observable_result: '受控步。 判定消费：workflows/make-decision/SKILL.md#方法 第1步；原件：decision-log.md#级别与路线。',
            completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }] },
          { step_id: 2, step_slug: 'outline-hypothesis-talk', method_anchor: '受控方法', requires_user_reply: false,
            observable_result: '受控大纲。 判定消费：workflows/make-decision/SKILL.md#方法 第2步；原件：decision-log.md#级别与路线。',
            completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }] },
          { step_id: 3, step_slug: 'research-and-diverge', method_anchor: '受控方法', requires_user_reply: false,
            observable_result: '受控调研。 判定消费：workflows/make-decision/SKILL.md#方法 第3步；原件：decision-log.md#级别与路线。',
            completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }] },
          { step_id: 4, step_slug: 'outline-revision-check', method_anchor: '受控方法', requires_user_reply: false,
            observable_result: '受控拆包。 判定消费：workflows/make-decision/SKILL.md#方法 第4步；原件：decision-log.md#级别与路线。',
            completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }] },
        ],
        flows: {
          small: { skill: 'workflows/make-decision/flows/small/SKILL.md', steps: 'workflows/make-decision/flows/small/steps.json' },
          normal: { skill: 'workflows/make-decision/flows/normal/SKILL.md', steps: 'workflows/make-decision/flows/normal/steps.json' },
          planning: { skill: 'workflows/make-decision/flows/planning/SKILL.md', steps: 'workflows/make-decision/flows/planning/steps.json' },
        },
        common_steps: [{
          common_id: GATE,
          section: 'workflows/make-decision/SKILL.md#requirements-discovery-gate',
          evidence: { kind: 'decision_log_section', uri_or_path: GATE_EVIDENCE },
          required: true,
          attach_to: { complex: 'controlled-step', normal: 'outline-hypothesis-talk', small: 'outline-hypothesis-talk', planning: 'outline-hypothesis-talk' },
          excludes: [],
        }],
      });
      write(materials, 'decision-log.md', '# 受控决策日志\n\n## 级别与路线\n\n- 用户选择：复杂\n- 原 ref：quality/evidence/raw-requirements/fixture.md\n\n## 需求发现与交接\n\n- 动作 1–8 完成。\n');
      write(task, 'task.json', { schema_version: '1.0.0', project_name: 'controlled', task_id: 'gate-cli', baseline_commit: 'HEAD',
        target_repo_root: repo, activation_cohort: 'post', issue_ids: [], inputs: {} });
      write(task, 'facts.jsonl', '');
      if (artifacts) {
        write(task, 'quality/evidence/requirements/fixture-requirements-handoff.md', '# 需求交接包\n\n- producer_id: `fixture`\n- status: active\n');
        write(task, 'quality/evidence/requirements/fixture-denominator.md', '# 独立分母\n\n- producer_id: `fixture-denominator`\n- status: active\n');
        write(task, 'quality/evidence/requirements/fixture-coverage-check.md', '# 覆盖核对\n\n- 双向差集：∅\n');
      }
      const result = spawnSync(process.execPath, [ENTRY, `--task-path=${task}`, `--material-root=${materials}`,
        `--repo-root=${repo}`, '--stage=make-decision', '--json'], { cwd: repo, encoding: 'utf8' });
      return { root, result, report: result.stdout ? JSON.parse(result.stdout) : null };
    };
    const missing = build(false);
    try {
      const text = JSON.stringify(missing.report);
      expect(text, '闸三件产物缺失要具名').toMatch(/requirements-handoff\.md/);
      expect(missing.result.status, '闸证据不全必须影响退出码（CLI 级，不只是纯函数）').not.toBe(0);
    } finally { rmSync(missing.root, { recursive: true, force: true }); }
    const present = build(true);
    try {
      expect(JSON.stringify(present.report), '三件齐时不应出现闸产物缺口').not.toMatch(/需求发现闸证据不全/);
    } finally { rmSync(present.root, { recursive: true, force: true }); }
  });
  test('a declaration face that is not an array, or empty, is a named gap (not a silent fallback)', () => {
    for (const shape of [{}, []]) {
      const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-common-shape-')));
      const repo = join(root, 'repo'), materials = join(root, 'materials'), task = join(root, 'task');
      write(repo, 'workflows/make-decision/steps.json', {
        schema_version: '2.0.0', stage_slug: 'make-decision',
        steps: [{ step_id: 1, step_slug: 'controlled-step', method_anchor: '受控方法', requires_user_reply: false,
          observable_result: '受控步。 判定消费：workflows/make-decision/SKILL.md#方法 第1步；原件：decision-log.md#级别与路线。',
          completion_evidence: [{ kind: 'decision_log_section', uri_or_path: 'decision-log.md#级别与路线' }] }],
        common_steps: shape,
      });
      // R01：共用步骤的证据位也是声明面的一件；只摆 attach_to 不摆证据会让
    // 「缺一件即未留痕」把这个只测接线的夹具判红。
    write(materials, 'decision-log.md', '# 受控决策日志\n\n## 级别与路线\n\n- 用户选择：复杂\n- 原 ref：quality/evidence/raw-requirements/fixture.md\n\n## 共用步骤证据\n\n- 受控共用步骤证据。\n');
      write(task, 'task.json', { schema_version: '1.0.0', project_name: 'controlled', task_id: 'common-shape', baseline_commit: 'HEAD',
        target_repo_root: repo, activation_cohort: 'post', issue_ids: [], inputs: {} });
      write(task, 'facts.jsonl', '');
      try {
        const result = spawnSync(process.execPath, [ENTRY, `--task-path=${task}`, `--material-root=${materials}`,
          `--repo-root=${repo}`, '--stage=make-decision', '--json'], { cwd: repo, encoding: 'utf8' });
        const report = JSON.parse(result.stdout);
        expect(report.common_steps.ok, `common_steps=${JSON.stringify(shape)} 不许静默按缺失处理`).toBe(false);
        expect(report.common_steps.gaps.join('；')).toMatch(/不是数组|空数组/);
        expect(result.status, '声明面形状错误必须影响退出码').not.toBe(0);
      } finally { rmSync(root, { recursive: true, force: true }); }
    }
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑭ 三路线挂载步在各自步骤表里可解析（含 flow 侧）', () => {
  test('every route mounts on a slug its own table carries and gets the gate evidence', () => {
    for (const level of LEVELS) {
      const attach = gateOf(rootManifest()).attach_to[level];
      const table = levelManifest(level).steps;
      expect(table.some(step => step.step_slug === attach), `${level} 档步骤表必须带挂载步 ${attach}`).toBe(true);
      const { merged, entries, gaps } = resolveFor(level);
      expect(gaps, `${level} 档挂载无缺口`).toEqual([]);
      expect(entries[0]).toMatchObject({ common_id: GATE, level, attached: attach, mounted: true });
      const mounted = merged.find(step => step.step_slug === attach);
      expect(mounted.completion_evidence.some(item => item.uri_or_path === GATE_EVIDENCE), `${level} 档挂载步带闸证据`).toBe(true);
    }
  });
});

describe('ORACLE-P1-SHARED-STEPS ⑮ 旧 voided 交接包不与新 active 包冲突', () => {
  test('an old voided handoff beside a current active one is history, not a gate failure', () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'p1-gate-history-')));
    const task = join(root, 'task'), materials = join(root, 'materials');
    const write = (base, rel, body) => { const file = join(base, rel); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, body); };
    write(materials, 'decision-log.md', '# 受控决策日志\n\n## 级别与路线\n\n- 用户选择：普通\n\n## 需求发现与交接\n\n- 动作 1–8 完成。\n');
    // P29：同一份存量夹具身份，断言不改。
    write(task, 'task.json', JSON.stringify({ schema_version: '1.0.0', task_id: 'fixture', project_name: 'fixture', created_at: '2026-12-01T00:00:00.000Z' }));
    write(task, 'quality/evidence/requirements/2026-12-10-requirements-handoff.md', '# 需求交接包\n\n- producer_id: `fixture`\n- status: voided\n');
    try {
      write(task, 'quality/evidence/requirements/2026-12-11-requirements-denominator.md', '# 独立分母\n\n- producer_id: `fixture-denominator`\n- status: active\n');
      write(task, 'quality/evidence/requirements/2026-12-11-requirements-coverage-check.md', '# 覆盖核对\n\n- 双向差集：∅\n');
      expect(checker.requirementsGateReadbackGaps({ taskPath: task, materialRoot: materials, required: true }).some(gap => gap.includes('voided')),
        '只有旧 voided 包时阻断').toBe(true);
      write(task, 'quality/evidence/requirements/2026-12-11-requirements-handoff.md', '# 需求交接包\n\n- producer_id: `fixture`\n- status: active\n');
      expect(checker.requirementsGateReadbackGaps({ taskPath: task, materialRoot: materials, required: true }),
        '旧 voided + 新 active 并存时不算闸失败（失败原件原地保留，重跑可继续）').toEqual([]);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
