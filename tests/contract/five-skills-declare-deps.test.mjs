// AC-ROUTE-027 判据 A 的机器面（2026-12-04 用户裁定 A 后补）。
// 判据 A 把交付集从「只拿五支技能」改成「五支 + 各支开头声明的依赖件」，
// 并新加一条机器可核的通过条件：**五支开头列的依赖 与 该支正文实际指到的，两集合必须相等**
// （缺一或多一都判红）。缺一 = 清单漏了正文要用到的件；多一 = 清单列了正文根本不用的件。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const SKILLS = ['spec-maker', 'task-maker', 'phase-maker', 'decision-maker', 'run-phase'];
const HEADING = /## 开工前备齐哪些件（N-037）[\s\S]*?(?=\n## )/;
const refs = (text) => [...text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);
// 2026-12-04 扩：回放者指出只声明「技能」不够，正文还指模板／合同／参考，
// 只按开头清单收件仍会中途找件。所以把这三类也纳入「声明集合必须覆盖正文」。
// 两种写法都要认：仓库根写法 `skills/<skill>/templates/x.md` 与支内相对写法 `templates/x.md`。
// 2026-12-04 第三轮回放者指出：清单统一成相对写法后，原正则只认 skills/ 前缀，
// **门对这些项完全失明**，16/16 绿是假象。凡「清单写法」与「门能看见的写法」不一致，门就失效。
const assetRefs = (text) => [...text.matchAll(/`((?:skills\/[a-z-]+\/)?(?:templates|contracts|references)\/[a-z0-9./-]+\.md|skills\/catalog\.yaml)`/g)].map((m) => m[1]);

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
    // 归一：把两种写法折成同一个键再比，否则「正文写全路径、清单写相对路径」会被误判成漏列。
    // key 形如 `spec-task/templates/task-template.md`（支名 + 相对路径）。
    // 归一：**按真实解析到的文件**折成同一个键，而不是靠拼前缀猜。
    // 起因（2026-12-04 三轮往返）：正文有时写全路径 `skills/wh-review/contracts/unit-section.md`，
    // 有时写简写 `contracts/unit-section.md`（真实文件在 wh-review 而不是本支），
    // 两种写法直接比会互相误判成「漏列」。所以先解析成仓库内真实路径，再比。
    const resolve = (ref) => {
      if (ref === 'skills/catalog.yaml' || ref.startsWith('skills/')) return ref;
      const local = `skills/${slug}/${ref}`;
      if (existsSync(new URL(`../../${local}`, import.meta.url))) return local;
      // 不能只在这五支里找：合同在 wh-review、参考在 design-source-extraction。
      const hits = readdirSync(new URL('../../skills', import.meta.url))
        .map((name) => `skills/${name}/${ref}`)
        .filter((cand) => existsSync(new URL(`../../${cand}`, import.meta.url)));
      return hits.length === 1 ? hits[0] : local; // 多义时退回本支，让下面的存在性断言报出来
    };
    const key = (ref) => resolve(ref);
    const declared = new Set(assetRefs(section).map(key));
    const used = new Set(assetRefs(body).map(key));
    // 两个方向都要查，但**不能拿 section 与 body 直接比**：section 是 body 的子串，
    // 往清单里加一条会同时进 body，所以 extra 在结构上恒为空（2026-12-04 第三轮回放者指出）。
    // 正确做法：**把清单节从 body 里剔除**，再问「清单列的这条，在清单之外还有人引用吗」。
    const bodyOutsideSection = body.replace(section, '');
    const usedOutside = new Set(assetRefs(bodyOutsideSection).map(key));
    const missing = [...used].filter((x) => !declared.has(x));
    const extra = [...declared].filter((x) => !usedOutside.has(x));
    assert.deepEqual(missing, [], `${slug} 开头清单漏了正文要用的：${missing.join('、')}`);
    assert.deepEqual(extra, [], `${slug} 开头清单多列了正文（清单之外）不用的：${extra.join('、')}`);
    // 存在性也用同一个 resolve：清单里可能写简写（真实文件在别的技能目录下）。
    for (const ref of assetRefs(section)) {
      const realPath = resolve(ref);
      assert.ok(existsSync(new URL(`../../${realPath}`, import.meta.url)),
        `${slug} 清单里列的 ${ref} 解析为 ${realPath} 后不存在（简写要么能在某个技能目录下唯一命中，要么写全路径）`);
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
