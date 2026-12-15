#!/usr/bin/env node
/**
 * Private record entry for the planning route's three evidence batches (P24).
 *
 * Governance: this is NOT a public runtime behavior. It is a private capability
 * of the planning-gate owner (`src/planning-gate/`): it writes one append-only
 * batch file through the existing task store (`appendRecord`) and adds no second
 * progress source, no new facts kind and no overwrite path. Consumers: the
 * planning route's step 2/4/5 recorders (`runtime/stage/planning-evidence.mjs`
 * reads them back). Delete condition: when the planning gates are replaced by an
 * independently verified owner and every caller is migrated.
 *
 *   node tools/cli/record-planning-evidence.mjs \
 *     --task-path=<abs task root> --slug=<step2-replies|prd-map|breakdown-recompute> \
 *     --input=<input json> [--json]
 *
 * Only the three declared slugs are accepted. The input is validated against the
 * same shape the gates read before a byte is written; a malformed input exits 1
 * and leaves the existing batches untouched.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { appendRecord } from '../../runtime/interface/safe-write.mjs';
import {
  canonicalMapText, PRD_MAP_SCHEMA, PRD_MAP_DIR,
} from '../../src/planning-gate/domain/prd-first-write-rule.mjs';
import { PLANNING_REPLY_SCHEMA, PLANNING_REPLY_DIR } from '../../src/planning-gate/domain/planning-reply-rule.mjs';
import { BREAKDOWN_RECOMPUTE_DIR, BREAKDOWN_RECOMPUTE_SCHEMA } from '../../src/planning-gate/domain/breakdown-recompute-rule.mjs';

const SLUGS = Object.freeze({
  'step2-replies': { dir: PLANNING_REPLY_DIR, schema: PLANNING_REPLY_SCHEMA },
  'prd-map': { dir: PRD_MAP_DIR, schema: PRD_MAP_SCHEMA },
  'breakdown-recompute': { dir: BREAKDOWN_RECOMPUTE_DIR, schema: BREAKDOWN_RECOMPUTE_SCHEMA },
});

const text = value => typeof value === 'string' && value.trim() !== '';
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

function fail(code, message) {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function parseArgs(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--json') { values.json = true; continue; }
    const match = /^--(task-path|slug|input)(?:=(.*))?$/.exec(token);
    if (!match) fail('PLANNING_EVIDENCE_INPUT', `未知参数：${token}`);
    const key = match[1];
    const value = match[2] ?? argv[++index];
    if (!text(value)) fail('PLANNING_EVIDENCE_INPUT', `--${key} 缺值`);
    if (values[key] !== undefined) fail('PLANNING_EVIDENCE_INPUT', `--${key} 重复`);
    values[key] = value;
  }
  return values;
}

// Shape checks only: they stop an obviously malformed batch from becoming the
// newest evidence, and they are the same fields the gates read. Content judgment
// stays with the gates.
function validate(slug, value) {
  const definition = SLUGS[slug];
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('PLANNING_EVIDENCE_INPUT', '输入不是 JSON 对象');
  if (value.schema_version !== definition.schema) fail('PLANNING_EVIDENCE_INPUT', `输入 schema_version 必须是 ${definition.schema}`);
  if (slug === 'step2-replies') {
    if (!text(value.answered_version)) fail('PLANNING_EVIDENCE_INPUT', '缺 answered_version');
    if (!Array.isArray(value.source_set) || !value.source_set.length) fail('PLANNING_EVIDENCE_INPUT', '缺 source_set');
    if (!Array.isArray(value.replies)) fail('PLANNING_EVIDENCE_INPUT', '缺 replies 数组');
    if (!text(value.source_index_ref) || !digest(value.source_index_sha256)) fail('PLANNING_EVIDENCE_INPUT', '缺 source_index_ref 或 source_index_sha256');
    if (!value.display || typeof value.display !== 'object') fail('PLANNING_EVIDENCE_INPUT', '缺 display 展示回执');
    // 第 2 步展示回执绑定的是「来源｜原话｜意图｜判据」展示字节。
    if (!digest(value.display.sha256)) fail('PLANNING_EVIDENCE_INPUT', 'display.sha256 不是 64 位十六进制（第 2 步展示字节）');
  }
  if (slug === 'prd-map') {
    if (!Array.isArray(value.rows) || !value.rows.length) fail('PLANNING_EVIDENCE_INPUT', '缺 rows 三列地图');
    if (!value.display || typeof value.display !== 'object') fail('PLANNING_EVIDENCE_INPUT', '缺 display 展示回执');
    // 第 5 步展示回执绑定的是三列行规范字节；与第 2 步的展示字节分开命名。
    if (!digest(value.display.map_sha256)) fail('PLANNING_EVIDENCE_INPUT', 'display.map_sha256 不是 64 位十六进制（第 5 步三列行摘要）');
    // The map is bound to the reply version it was built from; the first-write
    // gate compares it with the cited step-2 batch. Declared here so the documented
    // shape and the gate read the same field.
    if (!text(value.answered_version)) fail('PLANNING_EVIDENCE_INPUT', '缺 answered_version（与第 2 步批次同版）');
  }
  if (slug === 'breakdown-recompute') {
    if (!text(value.reader_id)) fail('PLANNING_EVIDENCE_INPUT', '缺 reader_id（独立复算读者）');
    if (!digest(value.source_sha256)) fail('PLANNING_EVIDENCE_INPUT', '缺 source_sha256');
    if (!value.mapping || typeof value.mapping !== 'object') fail('PLANNING_EVIDENCE_INPUT', '缺 mapping');
    if (!value.dependencies || typeof value.dependencies !== 'object') fail('PLANNING_EVIDENCE_INPUT', '缺 dependencies');
    if (!value.one_person || typeof value.one_person !== 'object') fail('PLANNING_EVIDENCE_INPUT', '缺 one_person');
  }
  return definition;
}

export function recordPlanningEvidence({ taskPath, slug, input } = {}) {
  if (!text(taskPath) || !isAbsolute(taskPath)) fail('PLANNING_EVIDENCE_INPUT', '--task-path 必须是绝对任务根');
  const definition = SLUGS[slug];
  if (!definition) fail('PLANNING_EVIDENCE_SLUG', `只接受三个 slug：${Object.keys(SLUGS).join('、')}（实际 ${slug ?? '缺'}）`);
  let value;
  try { value = JSON.parse(readFileSync(resolve(input), 'utf8')); }
  catch (error) { fail('PLANNING_EVIDENCE_INPUT', `--input 不可读或不是 JSON：${error.message}`); }
  validate(slug, value);
  const bytes = Buffer.from(`${JSON.stringify(value, null, 2)}\n`, 'utf8');
  return { definition, value, bytes };
}

async function main(argv) {
  const values = parseArgs(argv);
  const { definition, bytes } = recordPlanningEvidence({ taskPath: values['task-path'], slug: values.slug, input: values.input });
  const directory = resolve(values['task-path'], definition.dir);
  // The evidence directory is the batch's fixed home; creating it is part of the
  // declared slot, not a second ledger.
  mkdirSync(directory, { recursive: true });
  const path = await appendRecord(directory, values.slug, 'json', bytes);
  return { path, slug: values.slug, bytes: bytes.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(result => {
    process.stdout.write(`${JSON.stringify(result)}\n`);
  }).catch((error) => {
    process.stderr.write(`${JSON.stringify({ code: error.code ?? 'PLANNING_EVIDENCE_FAILED', message: error.message })}\n`);
    process.exitCode = 1;
  });
}
