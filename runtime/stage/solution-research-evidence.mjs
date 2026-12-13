// P30 — 方案调研出口的启用日读取器。
//
// 读者：`tools/cli/check-stage-steps.mjs` 的 `solutionResearchGateGaps` 与第 3 步
// 出口判词。只读任务根、材料根与 `config/solution-research-gate.json`，不写任何
// 文件；缺配置、坏配置、缺任务清单都返回具名状态，不抛、不静默退回 v0。
//
// 分档口径（与 P29 的 requirements-gate 同形）：
// - 任务无 `created_at`（旧夹具）→ v0；
// - 任务有可解析的 `created_at` 且早于 `activated_at` → v0；
// - 可解析且不早于 → v1；
// - 配置缺失/非法、或 `created_at` 有值但不可解析 → v1（fail-closed），
//   并由调用方把 `incomplete` 记进本步判词。

import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { evaluateSolutionResearchQuality, parseSolutionResearchFields, solutionResearchRefValue } from '../../src/solution-research/domain/solution-research-rule.mjs';

const SOLUTION_RESEARCH_HEADING = '方案调研与确认';

export function solutionResearchGateActivation({ repoRoot } = {}) {
  let raw;
  try {
    raw = readFileSync(resolve(repoRoot, 'config/solution-research-gate.json'), 'utf8');
  } catch (error) {
    return { ok: false, error: `方案调研出口配置不可读：读不到 config/solution-research-gate.json（${error.code ?? error.message}）；按 v1 判（fail-closed）` };
  }
  try {
    const parsed = JSON.parse(raw);
    const activatedAt = typeof parsed.activated_at === 'string' ? parsed.activated_at : null;
    const time = activatedAt ? Date.parse(activatedAt) : NaN;
    if (!Number.isFinite(time)) {
      return { ok: false, error: `方案调研出口配置不可读：activated_at「${activatedAt ?? '缺'}」不可解析；按 v1 判（fail-closed）` };
    }
    if (!parsed.protocol || typeof parsed.protocol !== 'object' || Array.isArray(parsed.protocol)) {
      return { ok: false, error: '方案调研出口配置不可读：缺 protocol（v0/v1 各自包含哪些检查）；按 v1 判（fail-closed）' };
    }
    return { ok: true, activatedAt, time };
  } catch (error) {
    return { ok: false, error: `方案调研出口配置不可读：${error.message}；按 v1 判（fail-closed）` };
  }
}

export function solutionResearchProtocol({ taskPath = null, repoRoot = null } = {}) {
  let raw = null;
  try { raw = readFileSync(resolve(taskPath, 'task.json'), 'utf8'); }
  catch { raw = null; }
  // 没有 task.json：旧夹具／未建清单按存量任务走 v0（卡「任务无 created_at → v0」）。
  if (raw === null) return { protocol: 'v0', incomplete: null };
  let manifest;
  try { manifest = JSON.parse(raw); }
  catch (error) {
    // 有文件但读不成 JSON：不能假装是旧任务，按 v1 fail-closed 并具名。
    return { protocol: 'v1', incomplete: `任务清单不可读：task.json 不是合法 JSON（${error.message}）；按 v1 判（fail-closed）` };
  }
  const createdAt = typeof manifest?.created_at === 'string' && manifest.created_at ? manifest.created_at : null;
  if (createdAt === null) return { protocol: 'v0', incomplete: null };
  const activation = solutionResearchGateActivation({ repoRoot });
  if (!activation.ok) return { protocol: 'v1', incomplete: activation.error };
  const createdTime = Date.parse(createdAt);
  if (!Number.isFinite(createdTime)) {
    return { protocol: 'v1', incomplete: `方案调研出口启用日无法判定：task.json 的 created_at「${createdAt}」不可解析；按 v1 判（fail-closed）` };
  }
  return { protocol: createdTime < activation.time ? 'v0' : 'v1', incomplete: null };
}

function sectionBody(text, heading) {
  const lines = String(text ?? '').split(/\r?\n/);
  const start = lines.findIndex(line => new RegExp(`^##\\s+${heading}\\s*$`).test(line));
  if (start < 0) return null;
  const body = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) break;
    body.push(lines[index]);
  }
  return body.join('\n').trim();
}


// 只在任务根与材料根内读普通文件；越界、符号链接、目录都按读不到处理。
function readTaskRef(ref, roots) {
  if (!ref || isAbsolute(ref)) return null;
  for (const root of roots) {
    if (!root) continue;
    let realRoot, realPath;
    try {
      const named = lstatSync(resolve(root, ref));
      if (!named.isFile() || named.isSymbolicLink()) continue;
      realRoot = realpathSync(root);
      realPath = realpathSync(resolve(root, ref));
    } catch { continue; }
    const rest = relative(realRoot, realPath);
    if (rest.startsWith('..') || isAbsolute(rest)) continue;
    try { return readFileSync(realPath); } catch { continue; }
  }
  return null;
}

// v1 质量判据的读取器：解析「方案调研与确认」的标签值、读三份原件字节、算草图
// 展示的 sha256，再交给纯判断。读不到返回具名缺口，不抛。
export function solutionResearchQualityGaps({ taskPath = null, materialRoot = null, decisionText = null, level = null } = {}) {
  let decision;
  if (typeof decisionText === 'string') decision = decisionText;
  else {
    try { decision = readFileSync(resolve(materialRoot, 'decision-log.md'), 'utf8'); }
    catch { return ['方案调研出口质量判据：读不到 decision-log.md 的「方案调研与确认」；四节与绑定未判定']; }
  }
  const block = sectionBody(decision, SOLUTION_RESEARCH_HEADING);
  // 节缺失由 solutionResearchGateGaps 报留痕缺口；这里不重复同一事实。
  if (!block) return [];
  const fields = parseSolutionResearchFields(block);
  const roots = [taskPath, materialRoot].filter(root => typeof root === 'string' && root);
  const researchBytes = readTaskRef(solutionResearchRefValue(fields['研究原件']), roots);
  const displayBytes = readTaskRef(solutionResearchRefValue(fields['草图展示']), roots);
  const replyBytes = readTaskRef(solutionResearchRefValue(fields['用户原答']), roots);
  const readerBytes = readTaskRef(solutionResearchRefValue(fields['独立读者']), roots);
  return evaluateSolutionResearchQuality({
    researchText: researchBytes ? researchBytes.toString('utf8') : null,
    displayText: displayBytes ? displayBytes.toString('utf8') : null,
    replyText: replyBytes ? replyBytes.toString('utf8') : null,
    readerText: readerBytes ? readerBytes.toString('utf8') : null,
    fields,
    displaySha256: displayBytes ? createHash('sha256').update(displayBytes).digest('hex') : null,
    researchSha256: researchBytes ? createHash('sha256').update(researchBytes).digest('hex') : null,
    level,
    refReadable: ref => Boolean(readTaskRef(solutionResearchRefValue(ref), roots)),
  });
}
