// AC-ROUTE-027 判据 A 的机器面（2026-12-04 用户裁定 A 后补）。
// 判据 A 把交付集从「只拿五支技能」改成「五支 + 各支开头声明的依赖件」，
// 并新加一条机器可核的通过条件：开头清单列的依赖 与 该支正文实际指到的，两集合必须相等。
//
// 本文件经过几轮返工，把踩过的坑写在下面，免得下次又改回瞎的门：
// 1) 「多列」不能用 `声明 - 正文` 判——声明节是正文的子串，往清单加一条会同时进正文，extra 恒空。
//    正确做法：把声明节从正文剔除，再问「这条在清单之外还有人引用吗」。
// 2) 清单条目有全路径与简写两种写法（`skills/wh-review/contracts/x.md` 与 `contracts/x.md`），
//    正则只认一种时，另一种对门完全不可见，绿是假象。所以两种都认。
// 3) 比较要按**真实解析到的文件**归一，不能靠拼前缀猜——简写的真实文件可能在别的技能目录下
//    （合同在 wh-review、参考在 design-source-extraction）。
// 4) 步数基线用常量，另加交叉校验：凡是正文用 `第 N 步` 标题的支，常量必须与标题数一致。
//    曾试过一律从标题现数，失败——五支写法不统一（spec-maker 用表格、phase-maker 无该标题）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const SKILLS = ['spec-maker', 'task-maker', 'phase-maker', 'decision-maker', 'run-phase'];
const STEP_COUNT = { 'spec-maker': 12, 'task-maker': 7, 'phase-maker': 8, 'decision-maker': 8, 'run-phase': 8 };
const HEADING = /## 开工前备齐哪些件（N-037）[\s\S]*?(?=\n## )/;

// 技能文件引用：`skills/<slug>/SKILL.md`
const refs = (text) => [...text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);

// 附加件引用：全路径或简写，两类都认
const assetRefs = (text) => [...text.matchAll(/`((?:skills\/[a-z-]+\/)?(?:templates|contracts|references)\/[a-z0-9./-]+\.md|skills\/catalog\.yaml)`/g)].map((m) => m[1]);

const url = (rel) => new URL(`../../${rel}`, import.meta.url);

// 把引用解析成仓库内真实路径：全路径原样；简写先试本支，再在全部技能目录里找唯一命中。
const makeResolver = (slug) => (ref) => {
  if (ref.startsWith('skills/')) return ref;
  const local = `skills/${slug}/${ref}`;
  if (existsSync(url(local))) return local;
  const hits = readdirSync(url('skills'))
    .map((name) => `skills/${name}/${ref}`)
    .filter((cand) => existsSync(url(cand)));
  return hits.length === 1 ? hits[0] : local;
};

// 只认「真正的步骤标题」：`第 N 步` 后面要么行尾、要么冒号（可带说明）。
// 排除附注型标题——`### 第 9 步的窄路径`（decision-maker）与 `### 第 7 步补充`（run-phase）不是步骤。
// 用**去重后计数**而不是取最大：run-phase 的步骤编号是 2–9（共 8 步），最大编号 9 不等于步数。
const countStepHeadings = (body) =>
  new Set([...body.matchAll(/^#{2,3} 第 (\d+) 步(?:[：:].*)?$/gm)].map((m) => Number(m[1]))).size;

for (const slug of SKILLS) {
  const body = readFileSync(url(`skills/${slug}/SKILL.md`), 'utf8');

  test(`${slug}：开头声明的技能依赖与该支正文实际指到的集合相等`, () => {
    const section = body.match(HEADING);
    assert.ok(section, `${slug} 缺「## 开工前备齐哪些件（N-037）」这一节`);
    const declared = new Set(refs(section[0]));
    const used = new Set(refs(body));
    used.delete(slug); // 自引用不算依赖
    assert.deepEqual([...declared].filter((x) => !used.has(x)), [], `${slug} 清单多列了正文用不到的技能`);
    assert.deepEqual([...used].filter((x) => !declared.has(x)), [], `${slug} 清单漏了正文要用到的技能`);
  });

  test(`${slug}：开头清单覆盖正文指向的模板／合同／参考，双向且每份真实存在`, () => {
    const section = body.match(HEADING);
    assert.ok(section, `${slug} 缺「开工前备齐哪些件」节`);
    const resolve = makeResolver(slug);
    const declared = new Set(assetRefs(section[0]).map(resolve));
    const used = new Set(assetRefs(body).map(resolve));
    const outside = new Set(assetRefs(body.replace(section[0], '')).map(resolve));

    // 漏列：正文要用、清单没写
    assert.deepEqual([...used].filter((x) => !declared.has(x)), [], `${slug} 清单漏了正文要用的模板／合同／参考`);
    // 多列：清单写了，但清单之外没人引用它
    assert.deepEqual([...declared].filter((x) => !outside.has(x)), [], `${slug} 清单多列了清单之外不用的件`);
    // 存在性：清单里的每一条都要能落到真实文件
    for (const ref of assetRefs(section[0])) {
      const real = resolve(ref);
      assert.ok(existsSync(url(real)), `${slug} 清单里列的 ${ref} 解析为 ${real} 后不存在`);
    }
  });

  test(`${slug}：产物行数不少于步数（防一次编辑删掉整张表），且与步骤标题不矛盾`, () => {
    const lines = body.split('\n').filter((l) => /^- \*\*产物\*\*[：:]/.test(l.trim()));
    assert.ok(lines.length >= STEP_COUNT[slug],
      `${slug} 产物行只有 ${lines.length} 条，少于 ${STEP_COUNT[slug]} 步——整张步骤表可能被删过`);
    const headings = countStepHeadings(body);
    if (headings > 0) {
      assert.equal(headings, STEP_COUNT[slug],
        `${slug} 正文有 ${headings} 个「第 N 步」标题，门里的基线是 ${STEP_COUNT[slug]}——合法改步数时请同步`);
    }
  });
}

test('五节的依赖清单不是空表（防止「建了节但不填」骗过上面各条）', () => {
  for (const slug of SKILLS) {
    const body = readFileSync(url(`skills/${slug}/SKILL.md`), 'utf8');
    const section = body.match(HEADING);
    assert.ok(section && refs(section[0]).length >= 5, `${slug} 的依赖清单少于 5 条，可疑`);
  }
});
