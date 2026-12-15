// The candidate v2 template must record the level as a real heading. The old
// template wrote `- **级别与路线**：…`, which every level reader keyed on a
// heading silently ignored, so a small task fell back to the complex table.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { resolveLevel } from '../../runtime/task/final-chain.mjs';

const read = path => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');
const TEMPLATE = 'skills/decision-log/templates/decision-log-template-v2.md';

function section(text, title) {
  const lines = text.split('\n');
  const start = lines.findIndex(line => /^#{1,6} /.test(line) && line.replace(/^#+\s*/, '').trim() === title);
  expect(start, `missing section ${title}`).toBeGreaterThanOrEqual(0);
  const rank = /^#+/.exec(lines[start])[0].length;
  let end = start + 1;
  while (end < lines.length && !new RegExp(`^#{1,${rank}} `).test(lines[end])) end += 1;
  return lines.slice(start, end).join('\n');
}

describe('candidate decision-log v2 template level shape', () => {
  test('records the level as a heading with the two declaration lines', () => {
    const template = read(TEMPLATE);
    const level = section(template, '级别与路线');
    expect(level.startsWith('### 级别与路线')).toBe(true);
    expect(level).toContain('用户选择');
    expect(level).toMatch(/用户选择.*紧跟.*原\s*ref/);
    expect(level).toContain('不写推荐级别');
    // The superseded bold field must not survive beside the heading, or a writer
    // would still produce two shapes.
    expect(template).not.toMatch(/^\s*-\s*\*\*级别与路线\*\*/m);
  });

  test('the producer level reader accepts the template subsection depth', () => {
    const decisionLog = '## 1. 入口\n### 级别与路线\n- 用户选择：小改动\n- 原 ref：quality/evidence/choice.md\n';
    expect(resolveLevel({ decisionLog })).toMatchObject({ value: 'small', declared: true });
  });
});
