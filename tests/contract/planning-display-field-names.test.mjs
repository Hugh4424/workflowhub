// P24/P26 — the two planning display receipts must not share one digest field
// name with two meanings. Step 2 binds the displayed 「来源｜原话｜意图｜判据」
// bytes as `display.sha256`; step 5 binds the canonical three-column map rows as
// `display.map_sha256`. Swapping either name is a named red, not a silent pass.
import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { judgeStep2Replies } from '../../src/planning-gate/domain/planning-reply-rule.mjs';
import { judgePrdFirstWrite } from '../../src/planning-gate/domain/prd-first-write-rule.mjs';

const sha256 = value => createHash('sha256').update(value).digest('hex');

function step2Batch(displayField) {
  const displayValue = 'a'.repeat(64);
  const display = {
    id: 'batch-001', version: 'v1', displayed_at: '2026-12-14T00:00:00+08:00', host: 'controlled-host',
    rows: [['来源', '原话', '意图', '判据']],
    [displayField]: displayValue,
  };
  return {
    schema_version: 'step2-replies.v1',
    answered_version: 'v1',
    source_set: ['R01'],
    source_index_ref: 'quality/evidence/decision-log-refs/requirement-index.md',
    source_index_sha256: 'b'.repeat(64),
    display,
    replies: [{
      id: 'R01', answer: '已逐条确认', version: 'v1', display_sha256: displayValue,
      reply_ref: 'quality/evidence/decision-log-refs/talk/batch-001-R01.md', reply_sha256: 'c'.repeat(64),
    }],
  };
}

function step5Input(displayField) {
  const rows = [{ task: 'T01', purpose: 'p', file: 'tasks/T01.md' }];
  const canonical = '任务｜一句话目的｜task 文件\nT01｜p｜tasks/T01.md\n';
  const mapSha = sha256(canonical);
  const display = { id: 'display-001', version: 'v1', displayed_at: '2026-12-14T00:00:00+08:00', host: 'controlled-host', [displayField]: mapSha };
  const map = { schema_version: 'prd-map.v1', rows, version: 'v1', map_sha256: mapSha, sha256: mapSha, display };
  const refs = {
    map: { ref: 'm', readable: true }, display: { ref: 'd', readable: true },
    step2: { ref: 's', readable: true }, recompute: { ref: 'r', readable: true },
  };
  return {
    map, canonicalSha: mapSha, display,
    decisionText: '## 方案调研与确认\n- 结论：认可当稿\n',
    confirmations: [{ ref: 'c', value: { created_at: '2026-12-14T00:00:01+08:00', reply: '确认 display-001 版 v1' } }],
    refs,
  };
}

describe('planning display receipts name their digest by what they bind', () => {
  test('step 2 reads display.sha256 (displayed bytes), not display.map_sha256', () => {
    const accepted = judgeStep2Replies({ batch: step2Batch('sha256') }).gaps.join('\n');
    expect(accepted).not.toContain('display.sha256 不是 64 位十六进制');
    const rejected = judgeStep2Replies({ batch: step2Batch('map_sha256') }).gaps.join('\n');
    expect(rejected).toContain('display.sha256 不是 64 位十六进制');
  });

  test('step 5 reads display.map_sha256 (three-column rows), not display.sha256', () => {
    const accepted = judgePrdFirstWrite(step5Input('map_sha256')).gaps.join('\n');
    expect(accepted).not.toContain('display.map_sha256 不是 64 位十六进制');
    const rejected = judgePrdFirstWrite(step5Input('sha256')).gaps.join('\n');
    expect(rejected).toContain('display.map_sha256 不是 64 位十六进制');
  });
});
