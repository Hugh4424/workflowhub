// ORACLE-POINTER-DISPATCH
// P2 / T004：派发只带「原件标题指针 + 一句意图」，坏指针在写 brief 之前被拒。
// 本文件是新增测试，不改既有冻结断言；夹具全部在受控临时目录内创建并在 finally 回收。
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createTrackedTempDir } from '../../runtime/interface/temp-dir.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DISPATCH = path.join(ROOT, 'tools/cli/dispatch-package.mjs');
const TEMPLATE = path.join(ROOT, 'skills/unit-kernel/templates/package-context.md');
const SKILLS = [
  'skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md',
  'skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md',
  'skills/task-maker/SKILL.md',
  'skills/run-phase/SKILL.md',
].map((relative) => path.join(ROOT, relative));
const REAL_SOURCE = 'specs/delivery-quality-review-20261127/decision-log.md#原话与答复索引';
const PREFIX = 'delivery-quality-review-20261127-p2-dispatch-';
const opened = [];

const DOC = `# 夹具原件

## 原话与答复索引

用户原话：派发必须带原件指针，不许只剩摘要。

### U-030

用户原话：行号会漂，标题才指得到。

## 另一节

正文内容。
`;

function openTemp() {
  const tracked = createTrackedTempDir(PREFIX);
  const dir = tracked.path;
  fs.writeFileSync(path.join(dir, 'doc.md'), DOC);
  return { tracked, dir };
}

function upstreamAt(dir) {
  const file = path.join(dir, 'upstream.md');
  fs.writeFileSync(file, `dispatch_id: fixture-${process.pid}-${Date.now()}\nobserved_at: ${new Date().toISOString()}\n`);
  return file;
}

function writePackage(dir, { source = 'doc.md#原话与答复索引', intent = '让执行者按标题读到用户原话，不读我的转述。', raw, upstream } = {}) {
  const requirement = { requirement_id: '包10-行1', source, intent };
  if (raw !== undefined) requirement.raw = raw;
  const pkg = {
    name: `P2 夹具包 ${process.pid}`,
    goal: '验证派发只带原件指针与一句意图。',
    requirements: [requirement],
    evidence: ['doc.md#原话与答复索引'],
    boundaries: ['不改共享文件；临时目录内完成。'],
    acceptance: ['正常生成三份 brief；坏指针不生成。'],
    open_questions: ['无'],
    output_path: '临时输出',
    upstream_evidence: upstream ?? upstreamAt(dir),
  };
  const file = path.join(dir, 'package-context.json');
  fs.writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
  return file;
}

function run(args, { cwd, env = {}, nodeArgs = [] } = {}) {
  const result = spawnSync(process.execPath, [...nodeArgs, DISPATCH, ...args], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      WORKFLOWHUB_REPO_ROOT: cwd,
      WORKFLOWHUB_TASK_ROOT: cwd,
      ...env,
    },
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function parseJson(text) {
  return JSON.parse(text);
}

function sha(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function templateHeadings(text) {
  return text.split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/<[^>]+>/g, '').replace(/\s*#*\s*$/, '').trim());
}

function skillAnchor(text) {
  return /「([^」]*原件指针与一句意图[^」]*)」节/.exec(text)?.[1] ?? null;
}

function resolvesAnchor(skillText, templateText) {
  const anchor = skillAnchor(skillText);
  return Boolean(anchor) && templateHeadings(templateText).includes(anchor);
}

function requirementSection(brief) {
  const start = brief.indexOf('## 本包要接的需求');
  expect(start).toBeGreaterThanOrEqual(0);
  const rest = brief.slice(start + 3);
  const end = rest.indexOf('\n## ');
  return end < 0 ? rest : rest.slice(0, end);
}

afterAll(() => {
  for (const tracked of opened.splice(0)) {
    try { tracked.dispose(); } catch { /* afterAll must keep cleaning the rest */ }
  }
});

describe('ORACLE-POINTER-DISPATCH', () => {
  it('正常全量生成：省略 --out 时写包所在目录，三份 brief 都带指针与意图', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const result = run([pkg], { cwd: dir });
    expect(result.status, result.stderr).toBe(0);
    const json = parseJson(result.stdout);
    expect(json.ok).toBe(true);
    expect(Object.keys(json.files)).toHaveLength(3);
    for (const file of Object.values(json.files)) {
      expect(fs.existsSync(file), file).toBe(true);
      expect(path.dirname(file)).toBe(dir);
    }
    const brief = fs.readFileSync(json.files.executor, 'utf8');
    expect(brief.startsWith('# ')).toBe(true);
    const section = requirementSection(brief);
    expect(section).toContain('### 包10-行1');
    expect(section).toContain('`doc.md#原话与答复索引`');
    expect(section).toContain('让执行者按标题读到用户原话');
    expect(section).toContain('原件标题指针');
    expect(section).not.toContain('原文三件');
    for (const [name, file] of Object.entries({ reviewer: json.files.reviewer, heterologous: json.files.heterologous })) {
      const body = fs.readFileSync(file, 'utf8');
      expect(body, name).not.toMatch(/reviewed_card_sha256|sha256|shasum/i);
      expect(body, name).not.toContain('原文三件');
      expect(body, name).not.toContain('intent_translation');
      expect(body, name).toContain('原件标题指针');
      expect(body, name).toContain('一句意图');
      const req = requirementSection(body);
      expect(req, name).toContain('`doc.md#原话与答复索引`');
      expect(req, name).toContain('让执行者按标题读到用户原话');
    }
  });

  it('真实标题可解析：decision-log 的原话节按完整标题打开', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { source: REAL_SOURCE });
    const result = run([pkg], { cwd: dir, env: { WORKFLOWHUB_REPO_ROOT: ROOT } });
    expect(result.status, result.stderr).toBe(0);
    const json = parseJson(result.stdout);
    expect(fs.readFileSync(json.files.executor, 'utf8')).toContain(`\`${REAL_SOURCE}\``);
  });

  it('包前 --check 只核不写：输出可解析 JSON 并点名每条需求指针', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const before = fs.readdirSync(dir).sort();
    const result = run(['--check', pkg], { cwd: dir });
    expect(result.status, result.stderr).toBe(0);
    const json = parseJson(result.stdout);
    expect(json.ok).toBe(true);
    expect(json.check).toBe(true);
    expect(json.requirements.length).toBe(1);
    expect(json.requirements[0].source).toBe('doc.md#原话与答复索引');
    expect(json.requirements[0].resolved).toBe(true);
    expect(fs.readdirSync(dir).sort()).toEqual(before);
  });

  it('包后 --check 只核不写：不建目录、不写三份 brief', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const before = fs.readdirSync(dir).sort();
    const result = run([pkg, '--check'], { cwd: dir });
    expect(result.status, result.stderr).toBe(0);
    expect(parseJson(result.stdout).check).toBe(true);
    expect(fs.readdirSync(dir).sort()).toEqual(before);
  });

  it('坏标题退 1 且不建目录（回归守卫）', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { source: 'doc.md#不存在的标题' });
    const out = path.join(dir, 'not-created');
    const result = run([pkg, '--out', out], { cwd: dir });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('标题不存在');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('坏上游退 1 且不建目录（回归守卫）', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { upstream: 'missing-upstream.md' });
    const out = path.join(dir, 'not-created-upstream');
    const result = run([pkg, '--out', out], { cwd: dir });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('upstream_evidence 读不到');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('截断标题 #原话与答复 被拒：不写 brief、不建不存在的输出目录', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { source: 'doc.md#原话与答复' });
    const out = path.join(dir, 'truncated-out');
    const result = run([pkg, '--out', out], { cwd: dir });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('标题不存在');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('截断标题 #U-03 被拒：不写 brief、不建不存在的输出目录', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { source: 'doc.md#U-03' });
    const out = path.join(dir, 'truncated-u-out');
    const result = run([pkg, '--out', out], { cwd: dir });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('标题不存在');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('行号指针三形式都报「行号指针」，不只报标题缺失', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    for (const source of ['doc.md:12', 'doc.md#L12', 'doc.md#L12-L15']) {
      const current = writePackage(dir, { source });
      const out = path.join(dir, `line-${source.replace(/[^a-zA-Z0-9]/g, '-')}`);
      const result = run([current, '--out', out], { cwd: dir });
      expect(result.status, source).toBe(1);
      expect(result.stderr, source).toContain('行号指针');
      expect(fs.existsSync(out), source).toBe(false);
    }
  });

  it('指针不随编辑失效：文件开头加一行后同一标题仍解析，行号指针仍被拒', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const sourceText = fs.readFileSync(
      path.join(ROOT, 'specs/delivery-quality-review-20261127/decision-log.md'),
      'utf8',
    );
    fs.writeFileSync(path.join(dir, 'decision-log.md'), `实施后新增的一行，推动全部行号\n${sourceText}`);
    const pkg = writePackage(dir, { source: 'decision-log.md#原话与答复索引' });
    const result = run([pkg], { cwd: dir });
    expect(result.status, result.stderr).toBe(0);
    const json = parseJson(result.stdout);
    const brief = fs.readFileSync(json.files.executor, 'utf8');
    expect(brief).toContain('`decision-log.md#原话与答复索引`');
    expect(brief).not.toMatch(/sha256|shasum/i);

    const linePkg = writePackage(dir, { source: 'decision-log.md:183' });
    const out = path.join(dir, 'line-pointer-out');
    const rejected = run([linePkg, '--out', out], { cwd: dir });
    expect(rejected.status).toBe(1);
    expect(rejected.stderr).toContain('行号指针');
    expect(fs.existsSync(out)).toBe(false);
  });

  it('拼错参数带有效 --out 时退 2，不静默覆盖旧 brief', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'sentinel-out');
    fs.mkdirSync(out);
    const sentinel = path.join(out, 'executor-brief.md');
    fs.writeFileSync(sentinel, 'SENTINEL-P2-OLD\n');
    const before = sha(sentinel);
    const result = run(['--out', out, '--chek', pkg], { cwd: dir });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('--chek');
    expect(sha(sentinel)).toBe(before);
    expect(fs.readdirSync(out).sort()).toEqual(['executor-brief.md']);
  });

  it('参数类错误统一退 2：--out 缺值、未知参数、多余位置参数、--check 与 --out 同用', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'param-out');
    const cases = [
      ['--out', '--chek', pkg],
      ['--chek', pkg],
      [pkg, 'extra.json'],
      ['--check', '--out', out, pkg],
    ];
    for (const args of cases) {
      const result = run(args, { cwd: dir });
      expect(result.status, args.join(' ')).toBe(2);
      expect(fs.existsSync(out), args.join(' ')).toBe(false);
    }
  });

  it('旧包 raw 正文不渲染：需求小节只留编号、指针与意图', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const body = 'P2-BODY-SENTINEL-不应当出现在 brief 里';
    const pkg = writePackage(dir, { raw: body });
    const result = run([pkg], { cwd: dir });
    expect(result.status, result.stderr).toBe(0);
    const json = parseJson(result.stdout);
    const brief = fs.readFileSync(json.files.executor, 'utf8');
    const section = requirementSection(brief);
    expect(section).not.toContain(body);
    expect(brief).not.toContain(body);
    expect(brief).not.toContain('sha256');
    expect(section).not.toMatch(/sha256|shasum/i);
  });

  it('写入故障不产生新旧混合：旧三份字节不变，重试后整批替换', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'atomic-out');
    fs.mkdirSync(out);
    const names = ['executor-brief.md', 'reviewer-brief.md', 'heterologous-brief.md'];
    for (const name of names) fs.writeFileSync(path.join(out, name), `OLD-${name}\n`);
    const before = Object.fromEntries(names.map((name) => [name, sha(path.join(out, name))]));
    const preload = path.join(dir, 'inject-second-write.mjs');
    fs.writeFileSync(preload, `import fs from 'node:fs';
const original = fs.writeFileSync;
let writes = 0;
fs.writeFileSync = function (...args) {
  writes += 1;
  if (writes === 2) throw new Error('P2 injected second brief write failure');
  return original.apply(this, args);
};
`);
    const failed = run([pkg, '--out', out], {
      cwd: dir,
      nodeArgs: ['--import', pathToFileURL(preload).href],
    });
    expect(failed.status).not.toBe(0);
    expect(fs.readdirSync(out).sort()).toEqual([...names].sort());
    for (const name of names) expect(sha(path.join(out, name)), name).toBe(before[name]);
    const retried = run([pkg, '--out', out], { cwd: dir });
    expect(retried.status, retried.stderr).toBe(0);
    const json = parseJson(retried.stdout);
    expect(json.ok).toBe(true);
    for (const name of names) expect(sha(path.join(out, name)), name).not.toBe(before[name]);
  });

  it('回滚失败不丢旧件：保留 .previous 备份并明确报告', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'rollback-fail-out');
    fs.mkdirSync(out);
    const names = ['executor-brief.md', 'reviewer-brief.md', 'heterologous-brief.md'];
    for (const name of names) fs.writeFileSync(path.join(out, name), `OLD-${name}\n`);
    const preload = path.join(dir, 'inject-rollback-failure.mjs');
    fs.writeFileSync(preload, `import fs from 'node:fs';
const original = fs.renameSync;
let calls = 0;
fs.renameSync = function (...args) {
  calls += 1;
  if (calls >= 5) throw new Error('P2 injected placement and rollback failure');
  return original.apply(this, args);
};
`);
    const failed = run([pkg, '--out', out], {
      cwd: dir,
      nodeArgs: ['--import', pathToFileURL(preload).href],
    });
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('回滚未完全成功');
    const kept = /旧件备份保留在 (.+)$/m.exec(failed.stderr)?.[1]?.trim();
    expect(kept, failed.stderr).toBeTruthy();
    expect(fs.existsSync(kept)).toBe(true);
    const backups = fs.readdirSync(path.join(kept, '.previous')).sort();
    expect(backups).toEqual([...names].sort());
  });

  it('放置失败但回滚成功：旧三份字节不变、无暂存残留、重试成功', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'rollback-ok-out');
    fs.mkdirSync(out);
    const names = ['executor-brief.md', 'reviewer-brief.md', 'heterologous-brief.md'];
    for (const name of names) fs.writeFileSync(path.join(out, name), `OLD-${name}\n`);
    const before = Object.fromEntries(names.map((name) => [name, sha(path.join(out, name))]));
    const preload = path.join(dir, 'inject-placement-failure.mjs');
    fs.writeFileSync(preload, `import fs from 'node:fs';
const original = fs.renameSync;
let calls = 0;
fs.renameSync = function (...args) {
  calls += 1;
  if (calls === 5) throw new Error('P2 injected second placement failure');
  return original.apply(this, args);
};
`);
    const failed = run([pkg, '--out', out], {
      cwd: dir,
      nodeArgs: ['--import', pathToFileURL(preload).href],
    });
    expect(failed.status).not.toBe(0);
    expect(fs.readdirSync(out).sort()).toEqual([...names].sort());
    for (const name of names) expect(sha(path.join(out, name)), name).toBe(before[name]);
    expect(fs.readdirSync(dir).filter((name) => name.startsWith('.dispatch-'))).toEqual([]);
    const retried = run([pkg, '--out', out], { cwd: dir });
    expect(retried.status, retried.stderr).toBe(0);
    for (const name of names) expect(sha(path.join(out, name)), name).not.toBe(before[name]);
  });

  it('新建 --out 放置失败时不留下空目录', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir);
    const out = path.join(dir, 'new-out');
    const preload = path.join(dir, 'inject-first-placement-failure.mjs');
    fs.writeFileSync(preload, `import fs from 'node:fs';
const original = fs.renameSync;
let calls = 0;
fs.renameSync = function (...args) {
  calls += 1;
  if (calls === 1) throw new Error('P2 injected first placement failure');
  return original.apply(this, args);
};
`);
    const failed = run([pkg, '--out', out], {
      cwd: dir,
      nodeArgs: ['--import', pathToFileURL(preload).href],
    });
    expect(failed.status).not.toBe(0);
    expect(fs.existsSync(out)).toBe(false);
  });

  it('D 负控：错指针在派发门失败，下游拿不到 brief', () => {
    const { tracked, dir } = openTemp();
    opened.push(tracked);
    const pkg = writePackage(dir, { source: 'doc.md#U-999' });
    const out = path.join(dir, 'wrong-pointer-out');
    const result = run([pkg, '--out', out], { cwd: dir });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('标题不存在');
    expect(fs.existsSync(out)).toBe(false);
    expect(fs.existsSync(path.join(dir, 'executor-brief.md'))).toBe(false);
  });

  it('单源：模板是唯一命令处，四支技能只留模板锚与一句动作', () => {
    const template = fs.readFileSync(TEMPLATE, 'utf8');
    const start = template.indexOf('## 原件指针与一句意图');
    expect(start).toBeGreaterThanOrEqual(0);
    const rest = template.slice(start + 3);
    const end = rest.indexOf('\n## ');
    const section = end < 0 ? rest : rest.slice(0, end);
    expect(section).toContain('原文三件与六列');
    expect(section).toContain('文件.md#标题');
    expect(section).toContain('dispatch.mjs');
    expect(section).toContain('--check');
    expect(section).toContain('context.json');
    expect(section).toContain('两种模式');
    expect(section).not.toContain('同一条命令');
    expect(section).not.toMatch(/路径:行号|行位|sha256|shasum/i);

    for (const file of SKILLS) {
      const text = fs.readFileSync(file, 'utf8');
      const relative = path.relative(ROOT, file);
      expect(text, relative).toContain('原件指针与一句意图');
      expect(text, relative).toContain('原文三件与六列');
      expect(text, relative).toContain('context.json');
      expect(text, relative).toMatch(/不\s*exit\s*0\s*不得派发/);
      expect(text, relative).not.toContain('node tools/cli/dispatch-package.mjs');
      expect(text, relative).not.toMatch(/…-context\.md/);
      expect(text, relative).not.toContain('需求原文');
      // 四支不得再留一份派发失败规则清单；失败项只在模板该节。
      expect(text, relative).not.toContain('六列有空行');
      expect(text, relative).not.toContain('指针带行号');
      expect(text, relative).not.toContain('缺指针、缺意图');
    }

    // 删锚负控：用标题解析器逐个消费四支的锚；真模板解析得到，删锚副本解析不到。
    const tracked = createTrackedTempDir(PREFIX);
    try {
      const broken = template.replace('## 原件指针与一句意图', '## 被删除的锚');
      const brokenPath = path.join(tracked.path, 'package-context.md');
      fs.writeFileSync(brokenPath, broken);
      const before = Object.fromEntries(SKILLS.map((file) => [file, sha(file)]));
      for (const file of SKILLS) {
        const relative = path.relative(ROOT, file);
        const text = fs.readFileSync(file, 'utf8');
        expect(resolvesAnchor(text, template), relative).toBe(true);
        expect(resolvesAnchor(text, broken), relative).toBe(false);
      }
      const after = Object.fromEntries(SKILLS.map((file) => [file, sha(file)]));
      expect(after).toEqual(before);
      expect(fs.readFileSync(brokenPath, 'utf8')).toBe(broken);
    } finally {
      tracked.dispose();
    }
  });
});
