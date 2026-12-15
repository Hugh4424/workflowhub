// P30 — 方案调研出口的质量判据与第 3 步出口接线。
//
// 读者：本 Phase 的执行者、独立测试者与 P7 回归网作者。
// 三组坏例＋好例：
//   ORACLE-P30-EXIT-THREE-POINTS    第 3 步出口按挂载点跑判据，启用日 v0/v1 分档，
//                                   配置缺失或非法按 v1（fail-closed）。
//   ORACLE-P30-RESEARCH-QUALITY     研究原件四节、草图 schema、答复绑定（T003）。
//   ORACLE-P30-READER-TIVAN-NOTSEARCH 独立读者、题面模板、无检索件的好例（T004）。
// 每份材料只改一处；命令、cwd、退出码与原输出由 harness 的断言消息带出。
import { describe, it, expect, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CHECKER = join(ROOT, 'tools/cli/check-stage-steps.mjs');
const TASK_ID = 'p30-quality';
const sha256 = value => createHash('sha256').update(value).digest('hex');
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

const RESEARCH_TEXT = `# 受控方案研究：说明过期了怎么发现？

## 现状与依据

- 当前合同与真实调用点见 \`quality/evidence/solution-research/notes.md\`；已知限制是没有重放期望输出。
- 读者结论原件：\`quality/evidence/solution-research/reader.md\`。

## 候选与取舍

### 候选 A：只查路径与文件存在

- 代价：快，但看不到行为漂移。
- 适用条件：只改注释。
- 否决理由：本题风险是行为漂移。

### 候选 B：重放一次实际业务调用

- 代价：需要一条可重放调用与期望输出。
- 适用条件：装配点与输入可读。
- 为什么选它：能看见漂移发生在哪一步。

## 具体草图

先重放实际行为，再按结果更新说明；失败由模块 owner 接手。

## 用户原答

认可当稿（v1）：按候选 B 重放实际行为。
`;
const REPLY_TEXT = '认可当稿（v1）：按候选 B 重放实际行为。';
const DISPLAY = {
  version: 'v1',
  question_id: 'Q-P30-1',
  question: '说明过期了怎么发现？',
  displayed_at: '2026-12-14T02:10:00+08:00',
  items: {
    改哪里: '复用判定与模块卡的装配点说明。',
    谁发现: '主管第一次读拆包方法前按草图核对。',
    失败接手: '模块 owner 补说明，接线坏了由原实施者修。',
    如何验证: '分别跑只查路径与重放实际行为，比较退出码。',
  },
  user_visible_summary: '先重放实际行为，再更新说明；只查路径不够。',
};
const DISPLAY_JSON = `${JSON.stringify(DISPLAY, null, 2)}\n`;
const REPLY_JSON = `${JSON.stringify({
  sketch_ref: 'quality/evidence/solution-research/sketch-display.json',
  sketch_sha256: sha256(Buffer.from(DISPLAY_JSON, 'utf8')),
  question_id: 'Q-P30-1',
  version: 'v1',
  reply_text: REPLY_TEXT,
  session_or_turn: 'turn-2026-12-14-001',
}, null, 2)}\n`;
const readerText = researchSha => `# 独立读者结论

reader_id: p30-controlled-reader
target_sha256: ${researchSha}
verdict: pass

按四节逐条读：现状与依据可打开、候选两个且各写代价与不选理由、草图可操作、原答与答复文件逐字一致。
`;

function decisionLog({ conclusion = '认可当稿', title = '说明过期了怎么发现？', level = 'normal', extra = '' } = {}) {
  return `# 受控决策记录

## 级别与路线

- 用户选择：${level}
- 原 ref：quality/evidence/controlled/choice.json

## 方案调研与确认

- **题面**：题面：${title}｜本档：${level}｜第 3 步研究出口
- **研究原件**：\`quality/evidence/solution-research/research.md\`
- **候选与取舍**：见研究原件「候选与取舍」节；候选 A 只查路径，候选 B 重放实际行为。
- **草图展示**：\`quality/evidence/solution-research/sketch-display.json\`
- **展示版本**：v1
- **当稿版本**：v1
- **用户原答**：\`quality/evidence/solution-research/sketch-reply.json\`
- **独立读者**：\`quality/evidence/solution-research/reader.md\`
- **结论**：${conclusion}
${extra}`;
}

const git = (cwd, args) => execFileSync('git', args, {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' },
}).trim();

async function makeSite({ createdAt = '2026-12-14T02:00:00+08:00', mutate = null } = {}) {
  const { createTask } = await import(pathToFileURL(join(ROOT, 'runtime/task/task-handle.mjs')).href);
  const { initializeTaskStore } = await import(pathToFileURL(join(ROOT, 'runtime/task/task-store.mjs')).href);
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p30-quality-')));
  roots.push(root);
  const work = join(root, 'work');
  mkdirSync(work);
  git(work, ['init', '-q', '-b', 'main']);
  git(work, ['config', 'user.name', 'P30 fixture']);
  git(work, ['config', 'user.email', 'p30@example.invalid']);
  writeFileSync(join(work, 'README.md'), 'base\n');
  git(work, ['add', '.']);
  git(work, ['commit', '-qm', 'base']);
  const head = git(work, ['rev-parse', 'HEAD']);
  const storage = join(root, 'storage');
  mkdirSync(storage);
  const task = await createTask({ storageRoot: storage, manifest: {
    schema_version: '1.0.0', project_name: 'fixture', task_id: TASK_ID,
    created_at: createdAt, target_repo_root: work,
    workspace_mode: 'existing', workspace_root: work, baseline_commit: head,
    activation_cohort: 'post', execution_mode: 'per_invocation',
    record_model: 'vnext-single-write', issue_ids: [], inputs: {},
  } });
  await initializeTaskStore(task.taskPath, { taskId: TASK_ID });
  const materialRoot = join(work, 'specs', TASK_ID);
  mkdirSync(materialRoot, { recursive: true });
  const put = (base, rel, body) => {
    const file = join(base, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
    return file;
  };
  const research = Buffer.from(RESEARCH_TEXT, 'utf8');
  put(task.taskPath, 'quality/evidence/solution-research/notes.md', '# 受控现状依据\n\n- 装配点是复用判定入口。\n');
  put(task.taskPath, 'quality/evidence/solution-research/research.md', research);
  put(task.taskPath, 'quality/evidence/solution-research/sketch-display.json', DISPLAY_JSON);
  put(task.taskPath, 'quality/evidence/solution-research/sketch-reply.json', REPLY_JSON);
  put(task.taskPath, 'quality/evidence/solution-research/reader.md', readerText(sha256(research)));
  put(task.taskPath, 'quality/evidence/controlled/choice.json', '{}\n');
  put(materialRoot, 'decision-log.md', decisionLog());
  const site = { root, work, head, task, taskPath: task.taskPath, materialRoot, put };
  if (mutate) mutate(site);
  return site;
}

function runChecker(site, { repoRoot = ROOT } = {}) {
  return spawnSync(process.execPath, [CHECKER,
    '--stage=make-decision', '--step=3', `--repo-root=${repoRoot}`,
    `--task-path=${site.taskPath}`, `--material-root=${site.materialRoot}`, `--commit=${site.head}`,
    '--json',
  ], { cwd: site.work, encoding: 'utf8', timeout: 120000 });
}

// 覆盖上限：整条 CLI 的退出码还带包级缺口（收敛清单、权威模块集合）与更早步骤的
// 未留痕，一份最小研究夹具补不齐，因此本组按第 3 步这一行的方案调研缺口判「本步
// 出口退没退」；整包退 0 不在这份夹具的证明范围内（已写进卡与验收的覆盖上限）。
function researchExit(result) {
  // 装置失败（超时／被杀／没输出）不能被记成「JSON 解析失败」冒充目标信号。
  if (result.error || result.status === null || !result.stdout) {
    throw new Error(`checker 未返回可解析报告：status=${result.status} signal=${result.signal} error=${result.error?.message ?? ''} stderr=${String(result.stderr ?? '').slice(0, 300)}`);
  }
  let report;
  try { report = JSON.parse(result.stdout); }
  catch (error) { throw new Error(`checker 报告不是合法 JSON：${error.message}；stdout=${String(result.stdout).slice(0, 300)}`); }
  const step = (report.stages ?? [])
    .find(row => row.stage === 'make-decision')
    ?.steps?.find(row => row.step_id === 3);
  return {
    status: result.status,
    step,
    solutionGap: Boolean(step?.solution_gap),
    gapText: String(step?.gap ?? ''),
    errors: (report.errors ?? []).map(String),
    stderr: result.stderr,
  };
}

// 配置损坏的夹具仓库：steps 与 skills 是真的副本，但没有 config/solution-research-gate.json。
function makeConfigBrokenRepo() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'p30-config-broken-')));
  roots.push(root);
  cpSync(join(ROOT, 'workflows'), join(root, 'workflows'), { recursive: true });
  cpSync(join(ROOT, 'skills'), join(root, 'skills'), { recursive: true });
  return root;
}

describe('ORACLE-P30-EXIT-THREE-POINTS 第 3 步出口按挂载点判定，启用日 v0/v1 分档', () => {
  it('v1 任务：结论是待答时第 3 步退非 0 并点名「结论」', async () => {
    const site = await makeSite({
      mutate: s => s.put(s.materialRoot, 'decision-log.md', decisionLog({ conclusion: '待答' })),
    });
    const exit = researchExit(runChecker(site));
    expect(exit.status, JSON.stringify(exit)).not.toBe(0);
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(true);
    expect(exit.gapText).toContain('结论');
  });

  it('v1 任务：同版认可且研究质量齐时第 3 步退 0', async () => {
    const site = await makeSite();
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
    expect(exit.errors.join('\n')).not.toContain('方案调研出口未过');
  });

  it('v0 任务（created_at 早于启用日）：结论是待答时第 3 步仍退 0（有意不判八字段，lead 2026-12-14 裁决）', async () => {
    const site = await makeSite({
      createdAt: '2026-12-01T00:00:00.000Z',
      mutate: s => s.put(s.materialRoot, 'decision-log.md', decisionLog({ conclusion: '待答' })),
    });
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
    expect(exit.errors.join('\n')).not.toContain('方案调研出口未过');
  });

  it('v0 任务：同版认可时第 3 步退 0', async () => {
    const site = await makeSite({ createdAt: '2026-12-01T00:00:00.000Z' });
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
    expect(exit.errors.join('\n')).not.toContain('方案调研出口未过');
  });

  it('配置不可读时按 v1 判（fail-closed），第 3 步退非 0 并点名配置', async () => {
    // 这份材料在 v0 下是好的（八字段全过），但缺 v1 的「独立读者」：配置坏掉时
    // 必须按 v1 判并红，不能因为读不到配置就关掉整组判据。
    const site = await makeSite({
      mutate: s => s.put(s.materialRoot, 'decision-log.md', decisionLog()
        .replace(/- \*\*独立读者\*\*：.*\n/, '')),
    });
    const repoRoot = makeConfigBrokenRepo();
    const exit = researchExit(runChecker(site, { repoRoot }));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(true);
    expect(exit.errors.join('\n')).toMatch(/solution-research-gate\.json|方案调研出口配置/);
  });

  it('task.json 不是合法 JSON 时按 v1 判（fail-closed），第 3 步点名任务清单', async () => {
    const site = await makeSite({
      mutate: s => writeFileSync(join(s.taskPath, 'task.json'), '{'),
    });
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(true);
    expect(exit.errors.join('\n')).toMatch(/任务清单不可读/);
  });
});

const RESEARCH_REL = 'quality/evidence/solution-research/research.md';
const DISPLAY_REL = 'quality/evidence/solution-research/sketch-display.json';
const REPLY_REL = 'quality/evidence/solution-research/sketch-reply.json';
const readResearch = site => readFileSync(join(site.taskPath, RESEARCH_REL), 'utf8');
const putResearch = (site, text) => site.put(site.taskPath, RESEARCH_REL, text);
const readJson = (site, rel) => JSON.parse(readFileSync(join(site.taskPath, rel), 'utf8'));
const putJson = (site, rel, value) => site.put(site.taskPath, rel, `${JSON.stringify(value, null, 2)}\n`);

describe('ORACLE-P30-RESEARCH-QUALITY 研究原件四节、草图 schema、答复绑定', () => {
  it('完整好例（四节齐、两条候选、schema 与绑定都对、无任何检索件）第 3 步退 0', async () => {
    const site = await makeSite();
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
    expect(exit.errors.join('\n')).not.toContain('方案调研出口未过');
  });

  const cases = [
    ['研究原件缺「用户原答」节', site => putResearch(site, readResearch(site).replace(/\n## 用户原答[\s\S]*$/, '\n')), /用户原答/],
    ['「候选与取舍」只有一条', site => putResearch(site, readResearch(site).replace(/\n### 候选 B[\s\S]*?(?=\n## 具体草图)/, '\n')), /候选与取舍/],
    ['「现状与依据」的条目没有可打开的 ref', site => putResearch(site, readResearch(site)
      .replace('- 当前合同与真实调用点见 `quality/evidence/solution-research/notes.md`；已知限制是没有重放期望输出。', '- 当前合同与真实调用点见模块卡；已知限制是没有重放期望输出。')
      .replace('- 读者结论原件：`quality/evidence/solution-research/reader.md`。', '- 读者结论原件：读者件。')), /现状与依据/],
    ['sketch-display.json 缺 displayed_at', site => {
      const display = readJson(site, DISPLAY_REL);
      delete display.displayed_at;
      putJson(site, DISPLAY_REL, display);
    }, /displayed_at/],
    ['sketch-display.json 的 items 缺「失败接手」', site => {
      const display = readJson(site, DISPLAY_REL);
      delete display.items['失败接手'];
      putJson(site, DISPLAY_REL, display);
    }, /失败接手/],
    ['答复 sketch_sha256 与展示字节不符', site => {
      const reply = readJson(site, REPLY_REL);
      reply.sketch_sha256 = '0'.repeat(64);
      putJson(site, REPLY_REL, reply);
    }, /sketch_sha256/],
    ['答复 sketch_ref 与「草图展示」不是同一路径', site => {
      const reply = readJson(site, REPLY_REL);
      reply.sketch_ref = 'quality/evidence/solution-research/other-display.json';
      putJson(site, REPLY_REL, reply);
    }, /sketch_ref/],
    ['答复 sketch_ref 多一个下划线，不能指向同字节的另一份展示', site => {
      const reply = readJson(site, REPLY_REL);
      reply.sketch_ref = DISPLAY_REL.replace('sketch-display', 'sketch-_display');
      site.put(site.taskPath, reply.sketch_ref, readFileSync(join(site.taskPath, DISPLAY_REL)));
      putJson(site, REPLY_REL, reply);
    }, /sketch_ref/],
    ['答复哈希匹配展示字节，但展示 version 与答复不同', site => {
      const display = readJson(site, DISPLAY_REL);
      display.version = 'v10';
      putJson(site, DISPLAY_REL, display);
      const reply = readJson(site, REPLY_REL);
      reply.sketch_sha256 = sha256(readFileSync(join(site.taskPath, DISPLAY_REL)));
      putJson(site, REPLY_REL, reply);
    }, /草图展示 version/],
    ['答复 version 与当稿不符', site => {
      const reply = readJson(site, REPLY_REL);
      reply.version = 'v2';
      putJson(site, REPLY_REL, reply);
    }, /version/],
    ['答复 question_id 与展示文件不等', site => {
      const reply = readJson(site, REPLY_REL);
      reply.question_id = 'Q-OTHER';
      putJson(site, REPLY_REL, reply);
    }, /question_id/],
    ['研究原件「用户原答」节与答复文件原文不一致', site => putResearch(site, readResearch(site)
      .replace(REPLY_TEXT, '认可当稿（v1）：按候选 A 只查路径。')), /逐字|reply_text/],
  ];

  for (const [name, mutate, pattern] of cases) {
    it(`${name}：第 3 步退非 0 并具名点名缺哪一件`, async () => {
      const site = await makeSite({ mutate });
      const exit = researchExit(runChecker(site));
      expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(true);
      expect(exit.gapText).toMatch(pattern);
    });
  }
});

const READER_REL = 'quality/evidence/solution-research/reader.md';
const readReader = site => readFileSync(join(site.taskPath, READER_REL), 'utf8');
const putReader = (site, text) => site.put(site.taskPath, READER_REL, text);
const rewriteDecision = (site, edit) => site.put(site.materialRoot, 'decision-log.md', edit(decisionLog()));

describe('ORACLE-P30-READER-TIVAN-NOTSEARCH 独立读者、题面模板与「不是搜索技能」', () => {
  it('完整好例（四节、schema、绑定、读者 pass 齐，且刻意没有任何检索件）第 3 步退 0', async () => {
    const site = await makeSite();
    expect(existsSync(join(site.taskPath, 'quality/evidence/research'))).toBe(false);
    const exit = researchExit(runChecker(site));
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
    expect(exit.errors.join('\n')).not.toContain('方案调研出口未过');
  });

  it('把质量材料齐但没有任何 research/ 检索回执的夹具再跑一次仍退 0（不新增检索依赖）', async () => {
    const site = await makeSite();
    const exit = researchExit(runChecker(site));
    expect(exit.errors.join('\n')).not.toMatch(/检索|search|deep-research/);
    expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(false);
  });

  const cases = [
    ['缺「独立读者」字段', site => rewriteDecision(site, text => text.replace(/- \*\*独立读者\*\*：.*\n/, '')), /独立读者/],
    ['读者结论 target_sha256 与研究原件不符', site => putReader(site, readReader(site)
      .replace(/target_sha256: [a-f0-9]+/, `target_sha256: ${'0'.repeat(64)}`)), /target_sha256/],
    ['读者结论 verdict 是 needs_revision', site => putReader(site, readReader(site)
      .replace('verdict: pass', 'verdict: needs_revision')), /verdict|pass/],
    ['题面写成一句自由文本（不合模板）', site => rewriteDecision(site, text => text
      .replace(/- \*\*题面\*\*：.*\n/, '- **题面**：说明过期了怎么发现？\n')), /题面/],
    ['题面模板里的档位令牌与「级别与路线」的真实选择不符', site => rewriteDecision(site, text => text
      .replace('｜本档：normal｜', '｜本档：small｜')), /档位/],
  ];

  for (const [name, mutate, pattern] of cases) {
    it(`${name}：第 3 步退非 0 并具名点名缺哪一件`, async () => {
      const site = await makeSite({ mutate });
      const exit = researchExit(runChecker(site));
      expect(exit.solutionGap, JSON.stringify(exit.step)).toBe(true);
      expect(exit.gapText).toMatch(pattern);
    });
  }
});
