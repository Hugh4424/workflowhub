#!/usr/bin/env node
// ORACLE-P27-* — the gate-removal harness for the P27 regression net.
//
// One row in `gate-removal-rows.json` names a gate (its file, an exact anchor,
// the replacement that removes it), the counterexample test that is supposed to
// be refused, and the failure sentence that must appear when the gate is gone.
// For each row this script:
//
//   1. creates a throw-away `git worktree` of the target HEAD and links the
//      target `node_modules`; every reading is taken there, so the three
//      readings differ only by the removed gate (the target tree itself may
//      carry another Phase's dirty files and is never an experiment surface);
//   2. runs the declared test title in that tree (the "before" reading);
//   3. replaces the anchor one-for-one (count must be 1) and runs the same test
//      title again (the "after" reading), checking the failure sentence
//      matches `expected_failure`;
//   4. restores the file with `git checkout --`, runs the title again (the
//      "restored" reading), removes the tree and prunes it;
//   5. proves the target tree was not touched: the three frozen files keep no
//      diff against HEAD, the content of the frozen files, the row's gate and
//      test files and the P27 write set is byte-identical before and after,
//      and `git worktree list` holds no residue.
//
// Verdicts are exactly four: `proven`, `NO_EFFECT`, `ANCHOR_MISMATCH`,
// `unavailable` (plus `ABORTED` when a precondition such as "the test title is
// absent", "an exception escaped the experiment" or "the target tree has
// residue" fails). Anything else must not be written as a reading.
//
// `--mutate-assertion` is the net's falsification check: it applies the row's
// `assertion_mutation` (the counterexample assertion becomes always-true) AND
// the same gate removal, then reads the result with the same comparison as a
// normal row. The tree differs from HEAD, yet the case is still green, so the
// reading is `NO_EFFECT`; reporting `proven` would mean the harness compares
// "did the file change" rather than "did the case change". Its non-zero exit
// code is the expected outcome; the JSON says `mutation_expected: "NO_EFFECT"`.
//
// Usage:
//   node tests/support/gate-removal.mjs --row=R-P6-AMBIGUOUS --json
//   node tests/support/gate-removal.mjs --row=R-P6-AMBIGUOUS --mutate-assertion --json
//
// Exit codes: proven 0, NO_EFFECT 2, ANCHOR_MISMATCH 3, ABORTED 4,
// unavailable 5, usage/rows error 6.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROWS = join(HERE, 'gate-removal-rows.json');
// T004 freezes these three paths: the planning save entry lives in
// `stage-runtime.mjs`, which P24/P25/P26 all edit, so it is judged by write-set
// membership instead of a frozen sha.
const FROZEN_FILES = [
  'runtime/interface/human-confirm.mjs',
  'runtime/interface/git-authorize.mjs',
  'core/task-close.mjs',
];
// The P27 write set: its content summary must be identical before and after
// every experiment (the tree already carries other dirty files, so a whole-tree
// diff can never be empty).
const OWN_WRITE_SET = ['tests/support', 'tests/contract/make-decision-flows.test.mjs'];
const EXIT = { proven: 0, NO_EFFECT: 2, ANCHOR_MISMATCH: 3, ABORTED: 4, unavailable: 5, usage: 6 };
const TIMEOUT_DEFAULT = 600_000;

function usage(message) {
  if (message) console.error(`gate-removal: ${message}`);
  console.error('usage: node tests/support/gate-removal.mjs --row=<id> [--mutate-assertion] [--json] [--rows=<path>] [--target=<repo>] [--timeout=<ms>]');
  process.exit(EXIT.usage);
}

function parseArgs(argv) {
  const options = { json: false, mutateAssertion: false, rows: DEFAULT_ROWS, target: null, timeout: TIMEOUT_DEFAULT, row: null };
  for (const arg of argv) {
    if (arg === '--json') options.json = true;
    else if (arg === '--mutate-assertion') options.mutateAssertion = true;
    else if (arg.startsWith('--row=')) options.row = arg.slice('--row='.length);
    else if (arg.startsWith('--rows=')) options.rows = resolve(arg.slice('--rows='.length));
    else if (arg.startsWith('--target=')) options.target = resolve(arg.slice('--target='.length));
    else if (arg.startsWith('--timeout=')) options.timeout = Number(arg.slice('--timeout='.length));
    else usage(`unknown argument ${arg}`);
  }
  return options;
}

function git(cwd, args, { allowFailure = false } = {}) {
  try {
    return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    if (allowFailure) return { failed: true, status: error.status ?? 1, stderr: String(error.stderr ?? '') };
    throw error;
  }
}

// Repository-relative proof: an absolute path, a `..` segment or a backslash in
// a row path would let an experiment write outside the throw-away tree or into
// a production file that the row never declared. Rows are data, so they are
// validated, not trusted.
function requireRepoRelative(field, value, id) {
  if (value === undefined || value === null) return;
  if (typeof value !== 'string' || value.length === 0) usage(`row ${id} has an empty ${field}`);
  if (value.startsWith('/') || value.includes('\\') || value.split('/').includes('..') || value.split('/').includes('.')) {
    usage(`row ${id} ${field} must be a plain repo-relative path, got ${JSON.stringify(value)}`);
  }
}

function loadRow(path, id) {
  const parsed = JSON.parse(readFileSync(path, 'utf8'));
  const rows = Array.isArray(parsed) ? parsed : parsed.rows;
  if (!Array.isArray(rows)) usage(`${path} has no rows array`);
  const row = rows.find((candidate) => candidate?.id === id);
  if (!row) usage(`row ${id} is not declared in ${path}`);
  for (const field of ['id', 'oracle', 'file', 'anchor', 'test_file', 'test_title', 'owner']) {
    if (typeof row[field] !== 'string' || row[field].length === 0) usage(`row ${id} is missing ${field}`);
  }
  requireRepoRelative('file', row.file, id);
  requireRepoRelative('test_file', row.test_file, id);
  requireRepoRelative('assertion_mutation.file', row.assertion_mutation?.file, id);
  return row;
}

function countOccurrences(haystack, needle) {
  if (!needle) return 0;
  return haystack.split(needle).length - 1;
}

function runTitle(cwd, testFile, title, timeout) {
  const output = join(tmpdir(), `p27-vitest-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const result = spawnSync('npx', ['--no-install', 'vitest', 'run', testFile, '-t', title,
    '--reporter=json', `--outputFile=${output}`], { cwd, encoding: 'utf8', timeout });
  try {
    if (result.error) return { status: 'unavailable', failure: String(result.error.message ?? result.error) };
    if (!existsSync(output)) {
      return { status: 'unavailable', failure: `no json report (exit ${result.status}): ${String(result.stderr ?? '').slice(-2000)}` };
    }
    const report = JSON.parse(readFileSync(output, 'utf8'));
    const assertions = (report.testResults ?? []).flatMap((suite) => suite.assertionResults ?? []);
    const hit = assertions.find((assertion) => `${assertion.fullName ?? ''} ${assertion.title ?? ''}`.includes(title));
    if (!hit) return { status: 'absent', failure: `no assertion matched test_title: ${title}` };
    const failure = (hit.failureMessages ?? []).join('\n') || hit.failureMessage || '';
    return { status: hit.status, failure };
  } catch (error) {
    return { status: 'unavailable', failure: `unreadable vitest report: ${error.message}` };
  } finally {
    try { rmSync(output, { force: true }); } catch { /* best effort */ }
  }
}

function createWorktree(target) {
  const root = mkdtempSync(join(tmpdir(), 'p27-gate-removal-'));
  const tree = join(root, 'tree');
  git(target, ['worktree', 'add', '--detach', '--quiet', tree, 'HEAD']);
  symlinkSync(join(target, 'node_modules'), join(tree, 'node_modules'), 'dir');
  return { root, tree };
}

function destroyWorktree(target, root, tree) {
  git(target, ['worktree', 'remove', '--force', tree], { allowFailure: true });
  git(target, ['worktree', 'prune'], { allowFailure: true });
  try { rmSync(root, { recursive: true, force: true }); } catch { /* best effort */ }
}

function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function filesUnder(target, relative) {
  const absolute = join(target, relative);
  if (!existsSync(absolute)) return [];
  if (statSync(absolute).isFile()) return [relative];
  return readdirSync(absolute, { withFileTypes: true })
    .flatMap((entry) => filesUnder(target, `${relative}/${entry.name}`));
}

// A porcelain string only says "path X is modified"; it cannot see a second
// edit to an already-dirty file. The content snapshot hashes every file the
// experiment could plausibly touch, so "the target tree was not written" is a
// byte-level claim, not a status-text claim.
function contentSnapshot(target, row) {
  const paths = new Set([...FROZEN_FILES, row.file, row.test_file]);
  if (row.assertion_mutation?.file) paths.add(row.assertion_mutation.file);
  for (const relative of OWN_WRITE_SET) for (const file of filesUnder(target, relative)) paths.add(file);
  const snapshot = {};
  for (const relative of [...paths].sort()) {
    snapshot[relative] = existsSync(join(target, relative)) ? sha256File(join(target, relative)) : null;
  }
  return snapshot;
}

function porcelain(target) {
  return String(execFileSync('git', ['-C', target, 'status', '--porcelain=v1', '-uall', '--', ...OWN_WRITE_SET], { encoding: 'utf8' }));
}

function frozenDiff(target) {
  return String(execFileSync('git', ['-C', target, 'diff', '--name-only', 'HEAD', '--', ...FROZEN_FILES], { encoding: 'utf8' })).trim();
}

function shorten(value, limit = 400) {
  const text = String(value ?? '');
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (!options.row) usage('--row=<id> is required');
  const row = loadRow(options.rows, options.row);
  const at = new Date().toISOString();
  const target = options.target ?? String(git(process.cwd(), ['rev-parse', '--show-toplevel'])).trim();
  if (!existsSync(target)) usage(`target ${target} does not exist`);
  if (String(git(target, ['rev-parse', '--is-inside-work-tree'], { allowFailure: true })).trim() !== 'true') {
    usage(`target ${target} is not a git work tree`);
  }

  const frozenBefore = frozenDiff(target);
  const porcelainBefore = porcelain(target);
  const contentBefore = contentSnapshot(target, row);
  const result = {
    id: row.id, oracle: row.oracle, file: row.file, test_file: row.test_file, test_title: row.test_title,
    mode: options.mutateAssertion ? 'assertion-mutation' : 'gate-removal',
    mutation_expected: options.mutateAssertion ? 'NO_EFFECT' : 'proven',
    target, target_head: String(git(target, ['rev-parse', 'HEAD'])).trim(), at,
    before: null, after: null, restored: null,
    failure_matched: false, expected_failure: row.expected_failure ?? null, observed_failure: null,
    target_diff: null, verdict: 'unavailable', reason: null,
  };

  let tree = null;
  let root = null;
  try {
    ({ root, tree } = createWorktree(target));
    if (resolve(tree) === resolve(target) || resolve(tree).startsWith(`${resolve(target)}/`)) {
      result.verdict = 'ABORTED';
      result.reason = 'the throw-away worktree must never be the target tree';
      return result;
    }

    // All three readings are taken in the throw-away tree: the target working
    // tree may already carry another Phase's edits, so comparing it against a
    // clean HEAD tree would confound "the gate was removed" with "someone else
    // edited the tree".
    result.before = runTitle(tree, row.test_file, row.test_title, options.timeout);
    if (result.before.status !== 'passed') {
      result.verdict = 'ABORTED';
      result.reason = `the counterexample does not pass on the untouched HEAD tree (${result.before.status}): ${shorten(result.before.failure, 300)}`;
      return result;
    }

    const rawPath = join(tree, row.file);
    if (!existsSync(rawPath)) {
      result.verdict = 'ANCHOR_MISMATCH';
      result.reason = `gate file ${row.file} does not exist in the throw-away tree`;
      return result;
    }
    const bytes = readFileSync(rawPath, 'utf8');
    const anchorCount = countOccurrences(bytes, row.anchor);
    if (anchorCount !== 1) {
      result.verdict = 'ANCHOR_MISMATCH';
      result.reason = `anchor occurs ${anchorCount} times in ${row.file}; the row is stale (exit 3, no fuzzy match)`;
      return result;
    }
    writeFileSync(rawPath, bytes.replace(row.anchor, row.replacement ?? ''));

    if (options.mutateAssertion) {
      const mutation = row.assertion_mutation;
      if (!mutation?.anchor) {
        result.verdict = 'ABORTED';
        result.reason = 'row has no assertion_mutation block';
        return result;
      }
      const mutationPath = join(tree, mutation.file ?? row.test_file);
      if (!existsSync(mutationPath)) {
        result.verdict = 'ANCHOR_MISMATCH';
        result.reason = `assertion file ${mutation.file ?? row.test_file} does not exist in the throw-away tree`;
        return result;
      }
      const mutationBytes = readFileSync(mutationPath, 'utf8');
      const mutationCount = countOccurrences(mutationBytes, mutation.anchor);
      if (mutationCount !== 1) {
        result.verdict = 'ANCHOR_MISMATCH';
        result.reason = `assertion anchor occurs ${mutationCount} times in ${mutation.file ?? row.test_file}`;
        return result;
      }
      writeFileSync(mutationPath, mutationBytes.replace(mutation.anchor, mutation.replacement ?? ''));
    }

    result.after = runTitle(tree, row.test_file, row.test_title, options.timeout);
    result.observed_failure = result.after.failure ? shorten(result.after.failure, 2000) : null;
    // The gate-removal and the assertion-mutation runs share one comparison:
    // the verdict always reads the case status after the edit, never "the file
    // changed". `--mutate-assertion` therefore cannot have its own shortcut to
    // NO_EFFECT; a weakened assertion that still fails reports NO_EFFECT only
    // because the case did not pass.
    if (result.after.status === 'passed') {
      result.verdict = 'NO_EFFECT';
      result.reason = options.mutateAssertion
        ? 'the counterexample stayed green after its assertion was neutralised and the gate removed; the reading compares case status, not the file diff'
        : 'the counterexample still passes after the gate is removed';
    } else if (result.after.status !== 'failed') {
      result.verdict = 'NO_EFFECT';
      result.reason = `the counterexample is ${result.after.status} after removal; a removal reading needs a real failure`;
    } else if (row.expected_failure && result.after.failure.includes(row.expected_failure)) {
      result.failure_matched = true;
      result.verdict = 'proven';
    } else {
      result.verdict = 'NO_EFFECT';
      result.reason = `failure sentence does not match expected_failure (${JSON.stringify(row.expected_failure ?? null)})`;
    }

    // The restored reading is mandatory for every run that applied a change: it
    // is what proves the counterexample comes back once the gate (and, in
    // mutation mode, the assertion) is put back. A proven verdict is provisional
    // until this run passes.
    git(tree, ['checkout', '--', row.file]);
    if (options.mutateAssertion && row.assertion_mutation?.file) git(tree, ['checkout', '--', row.assertion_mutation.file]);
    result.restored = runTitle(tree, row.test_file, row.test_title, options.timeout);
    if (result.restored.status !== 'passed') {
      result.verdict = 'ABORTED';
      result.reason = `the counterexample does not pass again after restoring (${result.restored.status}): ${shorten(result.restored.failure, 300)}`;
    }
    return result;
  } catch (error) {
    // An exception means some step (restore, checkout, cleanup bookkeeping) did
    // not finish; a provisional `proven` must never survive it.
    if (result.verdict === 'proven') result.verdict = 'ABORTED';
    else if (result.verdict === 'unavailable') result.verdict = 'ABORTED';
    result.reason = error.message;
    return result;
  } finally {
    if (tree) destroyWorktree(target, root, tree);
    const contentAfter = contentSnapshot(target, row);
    result.target_diff = {
      frozen_clean: frozenDiff(target) === frozenBefore && frozenDiff(target) === '',
      porcelain_unchanged: porcelain(target) === porcelainBefore,
      content_unchanged: JSON.stringify(contentAfter) === JSON.stringify(contentBefore),
      frozen_files: FROZEN_FILES,
      write_set_paths: OWN_WRITE_SET,
      content_paths: Object.keys(contentAfter),
      worktree_residue: tree ? String(git(target, ['worktree', 'list', '--porcelain'], { allowFailure: true })).includes(`worktree ${tree}`) : false,
    };
    result.target_diff.write_set_unchanged = result.target_diff.porcelain_unchanged
      && result.target_diff.content_unchanged;
    if (result.verdict === 'proven' && (!result.target_diff.frozen_clean || !result.target_diff.write_set_unchanged || result.target_diff.worktree_residue)) {
      result.verdict = 'ABORTED';
      // The experiment never writes to the target tree, so a changing write set
      // is another author's concurrent edit, not "the experiment touched the
      // tree". Both invalidate the reading, but the reason must not misattribute
      // the cause to this script.
      result.reason = !result.target_diff.write_set_unchanged
        ? 'the P27 write set changed while the experiment ran (another author edited it); rerun after the edit stops'
        : 'the throw-away experiment touched the target tree (frozen diff or worktree residue)';
    }
  }
}

const reading = main();
if (reading.verdict === 'ABORTED' && !reading.before) reading.reason = reading.reason ?? 'precondition failed before any reading';
const code = EXIT[reading.verdict] ?? EXIT.ABORTED;
if (parseArgs(process.argv.slice(2)).json) {
  console.log(JSON.stringify({ ...reading, exit_code: code }));
} else {
  const lines = [
    `row:      ${reading.id} (${reading.oracle})`,
    `mode:     ${reading.mode} (expected ${reading.mutation_expected})`,
    `target:   ${reading.target}`,
    `before:   ${reading.before?.status ?? 'not-run'}`,
    `after:    ${reading.after?.status ?? 'not-run'}`,
    `restored: ${reading.restored?.status ?? 'not-run'}`,
    `verdict:  ${reading.verdict}`,
    `target_diff: ${JSON.stringify(reading.target_diff)}`,
    `reason:   ${reading.reason ?? '-'}`,
  ];
  console.log(lines.join('\n'));
}
process.exitCode = code;
