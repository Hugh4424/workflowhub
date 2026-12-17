// N-045「谁写谁判谁签」只在一处说了算的机器门（2026-12-04 判者 r13 要求补）。
//
// 为什么需要它：B4 原先要求四支各自复述「主会话不代派、不转述」，与内核 :390
// 「同一句口径不在单元技能或阶段技能里再写一份」直接冲突。B4 已改成只核「指针在」，
// 但那样就把「抓复述」的检测面丢了——判者要求补一条，让「复述 0 处」不只靠人工 grep。
//
// 本门两条：
// ① 八处（五支 + 四阶段）都必须有指向内核权威节 `#谁写谁判谁签` 的指针；
// ② 八处正文都不得出现内核那句口径的复述（含同义写法）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const NINE = [
  'skills/spec-maker/SKILL.md',
  'skills/task-maker/SKILL.md',
  'skills/legacy/2026-12-14-original/skills/phase-maker/SKILL.md',
  'skills/legacy/2026-12-14-original/skills/decision-maker/SKILL.md',
  'skills/run-phase/SKILL.md',
  'workflows/make-decision/SKILL.md',
  'skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md',
  'workflows/build-code/SKILL.md',
];
const AUTHORITY = 'skills/unit-kernel/SKILL.md#谁写谁判谁签';

// 复述的同义写法。每加一条都要同时确认「权威节本身不算」（本门只扫八处，不扫内核）。
const RESTATE = [
  /主会话不得/u,          // 「主会话不得自己写 X」
  /不得自己/u,            // 「不得自己跑测试」「不得自己判」
  /不代派/u,              // 「主会话不代派」
  /不代签/u,
  /不转述/u,
  /派谁[（(][^）)]*独立审查/u, // 「派谁（本阶段派执行者与独立审查/测试角色）」——把内核派谁又展开一遍
];

const read = (rel) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');

test('八处都有指向内核权威节 #谁写谁判谁签 的指针', () => {
  for (const rel of NINE) {
    assert.ok(read(rel).includes(AUTHORITY), `${rel} 没有指向 ${AUTHORITY} 的指针——按 N-045 应留指针而不是复述`);
  }
});

test('八处正文都不复述内核那句口径（含同义写法）', () => {
  const hits = [];
  for (const rel of NINE) {
    const lines = read(rel).split('\n');
    lines.forEach((line, i) => {
      for (const pat of RESTATE) {
        if (pat.test(line)) hits.push(`${rel}:${i + 1} → ${line.trim().slice(0, 60)}`);
      }
    });
  }
  assert.deepEqual(hits, [], `以下位置仍在复述内核口径，应收成指针：\n${hits.join('\n')}`);
});

test('内核权威节本身存在且有四行表（防止指针指向一个空节）', () => {
  const kernel = read('skills/unit-kernel/SKILL.md');
  assert.match(kernel, /^## 谁写、谁判、谁签$/mu, '内核「谁写、谁判、谁签」节不见了');
  assert.match(kernel, /\|\s*判者（独立审查子代理）\s*\|/u, '内核该节的四行表不见了');
});
