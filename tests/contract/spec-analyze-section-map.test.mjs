// ORACLE-P20-SPEC-ANALYZE: spec-analyze 的六组判词与收口卡第 4 节的四阶段阻塞判据
// 必须留在 SKILL.md 正文，不能随收口卡搬进 references；正文提到的 references/*.md
// 必须真实存在（指针悬空要红）。
// 坏例：把任一条判词句换成「见 references/」→ 本文件对应断言必红。先对原版跑红，
// 再对精简版跑绿；只在精简版绿属于自证，不算。
import { expect, test } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SKILL_DIR = resolve(ROOT, 'skills/spec-analyze');
const body = () => readFileSync(resolve(SKILL_DIR, 'SKILL.md'), 'utf8');

test('第一组：七环环级判词仍在正文（接上／未接与任一条答不出记未接）', () => {
  const text = body();
  expect(text).toContain('环级只有两个判词：`接上`、`未接`；阶段用阶段三态');
  expect(text).toContain('判定问句全部答「是」记 `接上`；任一答「否」或答不出记 `未接`');
});

test('第二组：阶段三态判词仍在正文（成立／部分成立／不成立与无法判）', () => {
  const text = body();
  expect(text).toContain('`成立`＝已到各环全部接上；`部分成立`＝至少一环接上、至少一环未接；`不成立`＝已到各环全部未接');
  expect(text).toContain('已到环不得为空；为空记「无法判」，不写成立');
});

test('第三组：整链读数四取值仍在正文', () => {
  const text = body();
  expect(text).toContain('取值只有 `成立`、`部分成立`、`不成立`、`未验证` 四个');
  expect(text).toContain('`整链读数：<取值>；已判环=<环号与判词>；未到环=<环号（预计 <阶段>）｜无>；未接环=<环号（owner=<谁>）｜无>`');
});

test('第四组：块 A 四判词仍在正文', () => {
  expect(body()).toContain('判词只有四个：`已实现`、`部分`、`未实现`、`未发生`。');
});

test('第五组：块 B 三级证明力仍在正文', () => {
  const text = body();
  expect(text).toContain('只有三级：`能证明意图`、`只证明形式`、`不能证明`');
  expect(text).toContain('只有 `能证明意图` 的证据支撑 `已实现`');
});

test('第六组：块 C 归因三值、修法六值与谁能做三值仍在正文', () => {
  const text = body();
  for (const snippet of [
    '`设计问题`：方案或验收标准对这件事没定义',
    '`实现问题`：方案定义得可判，实现没做到、没开始或偏离',
    '`资源问题`：方案可判、实现方向没有错',
    '修法只选一条；确有两条以上时按 `改验收标准` ＞ `补方案` ＞ `等资源` ＞ `改实现方式` ＞ `修 bug` ＞ `补材料` 取第一条为主修法',
    '`执行子代理可做`：现有授权与写集内能改文件、补件、修 bug',
    '`只能用户做`：要改意图、验收标准、范围',
    '`需外部条件`：要真实用户、真实场景、外部环境、额度或时间',
  ]) expect(text).toContain(snippet);
});

test('正文提到的 references/*.md 与相对 md 链接都真实存在（指针不悬空）', () => {
  const text = body();
  const links = [...text.matchAll(/\]\((?!https?:)([^)#\s]+\.md)(?:#[^)]*)?\)/g)].map(match => match[1]);
  const refs = [...text.matchAll(/references\/[\w.-]+\.md/g)].map(match => match[0]);
  for (const path of new Set([...links, ...refs])) {
    expect(existsSync(resolve(SKILL_DIR, path)), `${path} 必须存在`).toBe(true);
  }
});

test('收口总结卡第 4 节的四阶段阻塞判据仍在正文，且逐行等值', () => {
  // 原版这四行嵌在第 4 节的有序列表里（三空格缩进）；卡移走后缩进可不同，文字必须逐字等值。
  const lines = new Set(body().split('\n').map(line => line.trim()));
  const blocking = [
    '- make-decision：还有 `需求没翻译` 或 `翻译了没确认`，必须写 `不可以进入 build-plan`。',
    '- build-plan：还有 `需求无 Phase 承接` 或 `验收标准缺失或不可执行`，必须写 `不可以进入 build-code`。',
    '- build-prd：还有 `父决定无落点`，必须写 `不可以交付 PRD`。',
    '- build-code：还有 `未处置` 且谁来收口不是 `需外部条件`，必须写 `不可以执行 stage-close`。',
  ];
  for (const line of blocking) expect(lines.has(line), `缺阻塞判据行：${line}`).toBe(true);
});
