// The candidate isolated-browser-qa package references `references/browser-use.md`
// from its read table and §4. The live 12-file bundle intentionally keeps that
// reference out; the candidate package must declare it, otherwise the static
// dependency checker fails once the candidate replaces the installed skill.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { validateSkillBundle } from '../../runtime/adapters/local-skill-resolver.mjs';
import { findUndeclaredStaticDependencies } from '../../runtime/evidence/skill-static-deps.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SKILL_DIR = join(ROOT, 'skills/isolated-browser-qa');
const BUNDLE = 'skills/isolated-browser-qa/skill-bundle.json';
const SKILL = 'skills/isolated-browser-qa/SKILL.md';

describe('candidate isolated-browser-qa bundle declares the browser-use reference', () => {
  test('browser-use.md is registered and every referenced local file is in the bundle', () => {
    const bundle = JSON.parse(readFileSync(join(ROOT, BUNDLE), 'utf8'));
    expect(bundle.files).toContain('references/browser-use.md');
    expect(bundle.files).toHaveLength(13);
    const checked = validateSkillBundle(ROOT, BUNDLE, SKILL);
    expect(checked.fileEntries.some(entry => entry.path === 'references/browser-use.md')).toBe(true);
    expect(findUndeclaredStaticDependencies({ skillDir: SKILL_DIR, fileEntries: checked.fileEntries })).toEqual([]);
  });
});
