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

test('五节的依赖清单不是空表（防止「建了节但不填」骗过上面五条）', () => {
  for (const slug of SKILLS) {
    const body = readFileSync(new URL(`../../skills/${slug}/SKILL.md`, import.meta.url), 'utf8');
    const section = body.match(HEADING);
    assert.ok(section && refs(section[0]).length >= 5, `${slug} 的依赖清单少于 5 条，可疑`);
  }
});
