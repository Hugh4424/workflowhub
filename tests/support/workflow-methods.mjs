// Read only the declared method and its explicit references. Candidate and
// installed packages are separate test inputs, never production overrides.
import { existsSync, readFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { projectReading } from '../../tools/cli/check-stage-steps.mjs';

const root = fileURLToPath(new URL('../../workflows/', import.meta.url));
export function decisionPackages() {
  return ['make-decision', 'changed/make-decision']
    .filter(dir => existsSync(join(root, dir, 'skill-deps.yaml')))
    .map(dir => {
      const base = resolve(root, dir);
      const declaration = yaml.load(readFileSync(join(base, 'skill-deps.yaml'), 'utf8'));
      const read = file => {
        if (!declaration.files.includes(file) || posix.normalize(file) !== file || file.startsWith('../') || file.startsWith('/')) {
          throw Error('Undeclared method: ' + file);
        }
        return readFileSync(join(base, file));
      };
      const entry = JSON.parse(read('steps.json'));
      function route(name) {
        if (name === 'complex') {
          return { method:declaration.files.includes('flows/complex/SKILL.md') ? 'flows/complex/SKILL.md':'SKILL.md', steps:entry.steps };
        }
        const flow = entry.flows[name];
        const file = role => {
          if (!flow[role].startsWith('workflows/make-decision/')) throw Error('Unexpected flow owner');
          return flow[role].slice('workflows/make-decision/'.length);
        };
        return { method:file('skill'), steps:JSON.parse(read(file('steps'))).steps };
      }
      function step(name, id) {
        const {method, steps} = route(name);
        const row = steps.find(s => s.step_id === id);
        if (!row) throw Error(name + ' missing step ' + id);
        return projectReading(read(method), row.method_anchor).body;
      }
      function materials(body, anchor) {
        const file = 'references/materials.md';
        if (!body.includes('](../../' + file + '#' + anchor + ')')) throw Error('Missing method link: ' + anchor);
        return projectReading(read(file), anchor).body;
      }
      return { dir, read, entry, route, step, materials, split:route('complex').method !== 'SKILL.md' };
    });
}

// Exercise the same anchors after the candidate replaces workflows/build-code.
// Keep the original inline terminal and the split layout independently readable.
export function buildCodePackages() {
  const dirs = ['build-code'];
  if (existsSync(join(root, 'changed/build-code'))) dirs.push('changed/build-code');
  return dirs.map(dir => {
    const base = resolve(root, dir);
    const deps = readFileSync(join(base, 'skill-deps.yaml'), 'utf8');
    const manifest = yaml.load(deps);
    const read = file => {
      if (!manifest.files.includes(file) || posix.normalize(file) !== file || file.startsWith('../') || file.startsWith('/')) {
        throw Error(dir + ' undeclared method: ' + file);
      }
      return readFileSync(join(base, file));
    };
    const steps = JSON.parse(read('steps.json'));
    const method = read('SKILL.md').toString('utf8');
    const split = manifest.files.includes('references/ui.md');
    if (!split && (dir.startsWith('changed/') || method.includes('references/ui.md'))) throw Error(dir + ' missing UI declaration');
    function step(id) {
      const row = steps.steps.find(s => s.step_id === id);
      if (!row?.method_anchor || row.method_anchor !== 'step-' + row.step_slug) throw Error(dir + ' invalid step ' + id);
      const body = projectReading(Buffer.from(method), row.method_anchor).body;
      if (!body.startsWith(id + '. ')) throw Error(dir + ' misplaced step ' + id);
      return body;
    }
    function phase(id) {
      const row = steps.steps.find(s => s.step_id === id);
      const path = 'skills/run-phase/SKILL.md';
      if (!manifest.skills.some(s => s.name === 'run-phase' && s.path === path)
          || row?.skill !== path + '#' + row?.method_anchor || !step(id).includes('`' + row.skill + '`')) {
        throw Error(dir + ' missing run-phase route for step ' + id);
      }
      return projectReading(readFileSync(join(root, '..', path)), row.method_anchor).body;
    }
    function linked(body, file, anchor) {
      if (!body.includes('](' + file + '#' + anchor + ')')) throw Error(dir + ' missing link: ' + file + '#' + anchor);
      return projectReading(read(file), anchor).body;
    }
    function terminal() {
      const anchor = '最后-phase终末承接';
      return split ? linked(step(10), 'references/terminal-detail.md', anchor)
        : projectReading(Buffer.from(method), anchor).body;
    }
    function audit() {
      if (split) return linked(step(7), 'references/ui.md', '页面审计');
      const before = terminal().split('\n1. 冻结实现')[0];
      if (!before.includes('`references/terminal-detail.md`')) throw Error(dir + ' missing pre-freeze audit reference');
      return read('references/terminal-detail.md').toString('utf8').split('**原文 E')[0];
    }
    return { dir, method, steps, deps, manifest, split, step, phase, linked, terminal, audit };
  });
}
