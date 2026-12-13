// ORACLE-P32-VITEST-EXCLUDE-DRIFT — 双向防漂：node:test 文件漏进 vitest 整树收集会
// 以 "No test suite found" 报红（同一文件在 `node --test` 下是绿的），而逐个文件的
// exclude 名单没人维护就会一直漏。这条测试把两件事同时钉住：
//   (a) include 根内每个 import "node:test" 的 *.test.mjs 必须出现在 exclude；
//   (b) exclude 里每条 *.test.mjs 必须在盘上存在，且确实 import "node:test"。
// 两向都读 vitest.config.mjs 的当前字节，不抄常量；不带参数、不写文件。
//
// 覆盖上限：只覆盖 include 根内的 *.test.mjs；其它扩展名的 node:test 文件不在判据内，
// 也不证明被排除文件自身的测试质量（见 P32 卡证明上限 5）。
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve('.');
const CONFIG = resolve(ROOT, 'vitest.config.mjs');
const SKIP_DIRECTORIES = new Set(['node_modules', '.git', 'coverage', 'dist', 'graphify-out']);

function arrayBlock(source, name) {
  const marker = `${name}: [`;
  const start = source.indexOf(marker);
  if (start < 0) return null;
  let depth = 0, end = -1;
  for (let index = start + marker.length - 1; index < source.length; index += 1) {
    if (source[index] === '[') depth += 1;
    else if (source[index] === ']') { depth -= 1; if (depth === 0) { end = index; break; } }
  }
  return end < 0 ? null : source.slice(start, end + 1);
}
const quoted = block => [...String(block ?? '').matchAll(/"([^"]+)"/g)].map(match => match[1]);

function walk(directory, files = []) {
  for (const name of readdirSync(directory)) {
    if (SKIP_DIRECTORIES.has(name)) continue;
    const path = join(directory, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (name.endsWith('.test.mjs')) files.push(path);
  }
  return files;
}
const usesNodeTest = path => {
  const body = readFileSync(path, 'utf8');
  return /from\s+["']node:test["']/.test(body) || /require\(\s*["']node:test["']\s*\)/.test(body);
};

describe('ORACLE-P32-VITEST-EXCLUDE-DRIFT vitest exclude 与 node:test 文件双向对齐', () => {
  it('every node:test file under the include roots is excluded, and every excluded test file really is node:test', () => {
    const config = readFileSync(CONFIG, 'utf8');
    const includeRoots = quoted(arrayBlock(config, 'include')).map(entry => entry.replace(/\*\*\/\*\.test\.mjs$/, ''));
    const excludes = quoted(arrayBlock(config, 'exclude'));
    expect(includeRoots.length, 'vitest.config.mjs 的 include 必须是可解析的数组').toBeGreaterThan(0);
    expect(excludes.length, 'vitest.config.mjs 的 exclude 必须是可解析的数组').toBeGreaterThan(0);

    const scanned = includeRoots
      .map(root => resolve(ROOT, root))
      .filter(root => existsSync(root))
      .flatMap(root => walk(root, []))
      .map(path => relative(ROOT, path))
      .sort();
    expect(scanned.length, 'include 根内应能扫到大量 *.test.mjs；扫不到说明扫描失效').toBeGreaterThan(100);

    const nodeTest = scanned.filter(rel => usesNodeTest(resolve(ROOT, rel)));
    const excluded = new Set(excludes.filter(entry => entry.endsWith('.test.mjs')));
    const missing = nodeTest.filter(rel => !excluded.has(rel));
    expect(missing, `(a) 以下文件 import "node:test" 却没进 vitest exclude，整树收集会报 No test suite found：${missing.join('、')}`).toEqual([]);

    const wrong = [];
    for (const entry of excluded) {
      const absolute = resolve(ROOT, entry);
      if (!existsSync(absolute)) { wrong.push(`${entry}（盘上不存在）`); continue; }
      if (!usesNodeTest(absolute)) wrong.push(`${entry}（不 import node:test，被多排）`);
    }
    expect(wrong, `(b) 以下 exclude 条目不是 node:test 文件或不存在，会把真 vitest 测试排掉：${wrong.join('、')}`).toEqual([]);
  });
});
