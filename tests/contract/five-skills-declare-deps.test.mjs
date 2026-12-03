// AC-ROUTE-027 判据 A 的机器面（2026-12-04 用户裁定 A 后补）。
// 判据 A 把交付集从「只拿五支技能」改成「五支 + 各支开头声明的依赖件」，
// 并新加一条机器可核的通过条件：**五支开头列的依赖 与 该支正文实际指到的，两集合必须相等**
// （缺一或多一都判红）。缺一 = 清单漏了正文要用到的件；多一 = 清单列了正文根本不用的件。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SKILLS = ['spec-maker', 'task-maker', 'phase-maker', 'decision-maker', 'run-phase'];
const HEADING = /## 开工前备齐哪些件（N-037）[\s\S]*?(?=\n## )/;
const refs = (text) => [...text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);
// 2026-12-04 扩：回放者指出只声明「技能」不够，正文还指模板／合同／参考，
// 只按开头清单收件仍会中途找件。所以把这三类也纳入「声明集合必须覆盖正文」。
const assetRefs = (text) => [...text.matchAll(/`(skills\/[a-z-]+\/(?:templates|contracts|references)\/[a-z0-9./-]+\.md|skills\/catalog\.yaml)`/g)].map((m) => m[1]);

for (const slug of SKILLS) {
  test(`${slug}：开头声明的依赖与该支正文实际指到的集合相等`, () => {
    const body = readFileSync(new URL(`../../skills/${slug}/SKILL.md`, import.meta.url), 'utf8');
    const section = body.match(HEADING);
    assert.ok(section, `${slug} 缺「## 开工前备齐哪些件（N-037）」这一节——判据 A 要求每支开头列清依赖`);
    const declared = new Set(refs(section[0]));
    const used = new Set(refs(body));
    used.delete(slug); // 自引用不算依赖
    const onlyDeclared = [...declared].filter((x) => !used.has(x));
    const onlyUsed = [...used].filter((x) => !declared.has(x));
    assert.deepEqual(onlyDeclared, [], `${slug} 清单多列了正文用不到的件：${onlyDeclared.join('、')}`);
    assert.deepEqual(onlyUsed, [], `${slug} 清单漏了正文要用到的件：${onlyUsed.join('、')}`);
  });
}

for (const slug of SKILLS) {
  test(`${slug}：开头清单覆盖正文指向的模板／合同／参考，且每份真实存在`, async () => {
    const { existsSync } = await import('node:fs');
    const body = readFileSync(new URL(`../../skills/${slug}/SKILL.md`, import.meta.url), 'utf8');
    const section = body.match(HEADING)[0];
    const declared = new Set(assetRefs(section));
    const used = new Set(assetRefs(body));
    const missing = [...used].filter((x) => !declared.has(x));
    assert.deepEqual(missing, [], `${slug} 开头清单漏了正文要用的模板／合同／参考：${missing.join('、')}`);
    for (const path of declared) {
      assert.ok(existsSync(new URL(`../../${path}`, import.meta.url)), `${slug} 清单里列的 ${path} 在仓库里不存在`);
    }
  });
}

test('五节的依赖清单不是空表（防止「建了节但不填」骗过上面五条）', () => {
  for (const slug of SKILLS) {
    const body = readFileSync(new URL(`../../skills/${slug}/SKILL.md`, import.meta.url), 'utf8');
    const section = body.match(HEADING);
    assert.ok(section && refs(section[0]).length >= 5, `${slug} 的依赖清单少于 5 条，可疑`);
  }
});

// 产物行数不得低于该支步数（2026-12-04 事故后补）
// 起因：改命名规则时误删了 spec-maker 的整张 12 步表，产物行从 12 变 0，
// p8 三条同时红才被发现。这条门直接盯「产物行数 ≥ 步数」，让同类事故当场红。
const STEP_COUNT = { 'spec-maker': 12, 'task-maker': 7, 'phase-maker': 8, 'decision-maker': 8, 'run-phase': 8 };
for (const slug of SKILLS) {
  test(`${slug}：产物行数不少于该支声明的步数（防一次编辑删掉整张表）`, () => {
    const body = readFileSync(new URL(`../../skills/${slug}/SKILL.md`, import.meta.url), 'utf8');
    const lines = body.split('\n').filter((l) => /^- \*\*产物\*\*[：:]/.test(l.trim()));
    assert.ok(lines.length >= STEP_COUNT[slug],
      `${slug} 产物行只有 ${lines.length} 条，少于步数 ${STEP_COUNT[slug]}——整张步骤表可能被删过`);
  });
}
