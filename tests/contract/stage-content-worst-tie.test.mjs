// 同秩取词的行为门（2026-12-04 补，判者指出「行为判据没有门」）。
// 起因：ACCEPTANCE_STATUS_RANK 里 fail 与 missing 同为 7；只用「遇到更大才替换」时
// worst([fail, missing]) = fail、worst([missing, fail]) = missing —— 同一组值倒序换出两个结论，
// 直接违反 spec-plan「顺序能改变结论就判未解决」。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acceptanceWorstForTest as worst } from '../../runtime/stage/stage-content-contracts.mjs';

const permutations = (items) => items.length <= 1
  ? [items]
  : items.flatMap((item, index) => permutations([...items.slice(0, index), ...items.slice(index + 1)]).map(rest => [item, ...rest]));

test('同秩 fail 与 missing：任何输入顺序都得 fail（不是 missing）', () => {
  for (const order of permutations(['fail', 'missing'])) {
    assert.equal(worst(order), 'fail', `顺序 ${order.join(',')} 得 ${worst(order)}，应为 fail`);
  }
});

test('同秩 fail 与 missing 混在其它档位里：结论不随顺序变', () => {
  const values = ['pass', 'incomplete', 'fail', 'missing', 'inconsistent'];
  const seen = new Set(permutations(values).map((order) => worst(order)));
  assert.deepEqual([...seen], ['fail'], `不同顺序得出了不同结论：${[...seen].join(' / ')}`);
});

test('全 pass 取 pass；全缺取 missing', () => {
  assert.equal(worst(['pass', 'pass']), 'pass');
  assert.equal(worst(['missing', 'missing']), 'missing');
});

test('秩不同时仍按秩取更差：unavailable 输给 fail', () => {
  for (const order of permutations(['unavailable', 'fail'])) {
    assert.equal(worst(order), 'fail');
  }
});

// 混合时间戳：无时间行之间必须取 worst，不能按文件顺序取最后一条
// （2026-12-04 计算者实测：按文件顺序取时，两条无时间行档位不同会随倒序翻转结论）
test('无时间行之间取 worst：档位不同的两条无时间行，正序倒序结论相同', () => {
  const forward = ['fail', 'incomplete'];
  const backward = ['incomplete', 'fail'];
  const byFileOrder = (xs) => xs[xs.length - 1];
  assert.notEqual(byFileOrder(forward), byFileOrder(backward), '若这两者相同，本用例就失去判别力');
  assert.equal(worst(forward), 'fail');
  assert.equal(worst(backward), 'fail');
  assert.equal(worst(forward), worst(backward), '无时间行取 worst 后必须与顺序无关');
});

// 整面都没有时间戳：也必须取 worst，不能按文件顺序取最后一行
// （2026-12-04 计算者指出：原条款只覆盖「部分有部分没有」的混合面，整面全无时间戳时两句给不同答案）
test('整面无时间戳：档位不同的两行，正序倒序结论相同', () => {
  const forward = ['fail', 'pass'];
  const backward = ['pass', 'fail'];
  const byFileOrder = (xs) => xs[xs.length - 1];
  assert.notEqual(byFileOrder(forward), byFileOrder(backward), '若相同，本用例失去判别力');
  assert.equal(worst(forward), 'fail');
  assert.equal(worst(backward), 'fail');
});
