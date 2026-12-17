import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { WORKFLOW_STAGES } from "../stage/stage-registry.mjs";
import yaml from "js-yaml";
import { validateSkillBundle } from "../adapters/local-skill-resolver.mjs";

import { assertRunnerCompatibility, createRunnerContract } from "../interface/runner-contract.mjs";
import { validateSkillBundleRelease } from "./skill-bundle-release.mjs";

function filesUnder(root, relative, predicate = () => true) {
  const source = path.join(root, relative);
  if (!fs.existsSync(source)) return [];
  return fs.readdirSync(source, { withFileTypes: true }).flatMap((entry) => {
    const locator = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") return [];
      return filesUnder(root, locator, predicate);
    }
    return entry.isFile() && predicate(locator) ? [locator] : [];
  });
}

async function copy(root, destination, locator) {
  const source = path.join(root, locator);
  const stat = fs.lstatSync(source);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`runner release source must be a regular file: ${locator}`);
  const bytes = fs.readFileSync(source);
  const target = path.join(destination, locator);
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await fs.promises.writeFile(target, bytes, { flag: "wx" });
  return { path: locator };
}

function addStaticDependencies(root, locators) {
  const queue = [...locators];
  const imports = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;
  while (queue.length) {
    const locator = queue.pop();
    if (!/\.(?:mjs|js|cjs)$/.test(locator)) continue;
    const content = fs.readFileSync(path.join(root, locator), "utf8");
    for (const match of content.matchAll(imports)) {
      const specifier = match[1] ?? match[2];
      if (!specifier?.startsWith(".")) continue;
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(locator), specifier));
      const candidates = path.posix.extname(base) ? [base] : [`${base}.mjs`, `${base}.js`, path.posix.join(base, "index.mjs")];
      const dependency = candidates.find((candidate) => fs.existsSync(path.join(root, candidate)));
      if (!dependency) throw new Error(`runner dependency is missing: ${locator} -> ${specifier}`);
      if (locators.has(dependency)) continue;
      if (/(?:^|\/)(?:node_modules|__tests__|tests)(?:\/|$)|\.test\.[^/]+$/.test(dependency)) {
        throw new Error(`runner source imports forbidden test content: ${locator} -> ${dependency}`);
      }
      locators.add(dependency);
      queue.push(dependency);
    }
  }
}

// The Runner release owns only the public runtime entrypoints and their
// static import closure.  Skills are published by the separate Skill Bundle;
// schemas and other import.meta.url data are listed explicitly below because
// static import discovery cannot see them.
const RUNNER_ENTRYPOINTS = Object.freeze([
  "tools/cli/stage-runtime.mjs",
  "tools/cli/check-stage-steps.mjs",
  "tools/cli/run-checks.mjs",
  "tools/cli/check-acceptance-object.mjs",
  // build-code reads this existing module as its acceptance-result vocabulary.
  "runtime/evidence/acceptance-evidence-validator.mjs",
  "tools/cli/task-bootstrap.mjs",
  "tools/cli/task-close.mjs",
  // wh-review imports the authenticated TaskHandle/Workspace runtime. Keep
  // the existing Skill entrypoint in the Runner release so callers execute it
  // from the Runner root rather than an isolated agent home.
  "skills/wh-review/scripts/wh-review-cli.mjs",
  "skills/answer-as-page/scripts/render-answer-page.mjs",
  // check-anti-host runs scan-core-files by a static import, so the closure
  // carries it without a second build-time list.
  "tools/cli/check-anti-host.mjs",
  // The remaining checkers spawned by the aggregate installed self-check.
  "tools/cli/check-skill-consistency.mjs",
  "tools/cli/check-stage-quality.mjs",
  "tools/cli/check-decision-log-chain.mjs",
  // The four documented commands named in docs/release-support-matrix.md.
  "tools/cli/check-delivery-claims.mjs",
  "tools/cli/check-specs-archive.mjs",
  "tools/cli/check-replay.mjs",
  "tools/cli/measure-main-agent-cost.mjs",
  "tools/cli/dispatch-package.mjs",
  // Skill scripts import this runtime module from the installed Runner root.
  "runtime/evidence/research-report.mjs",
]);

// These files are data dependencies of the public entrypoint closure. Keep
// the list explicit: a source checkout may contain historical or private
// schemas that are not Runner inputs.
const RUNNER_SCHEMA_DEPENDENCIES = Object.freeze([
  "runtime/review/schemas/result.schema.json",
  "runtime/review/schemas/stage-materials.schema.json",
  // check-skill-consistency reads this source-bundle schema by import.meta.url.
  "runtime/schemas/skill-bundle.schema.json",
  "runtime/review/stage-materials.json",
  "runtime/schemas/human-confirmation.v1.schema.json",
  "runtime/schemas/interaction-completion.v1.json",
  "runtime/schemas/risk-acceptance.v1.json",
]);

// The installed self-check consumes the single source registry: every
// non-retired catalog skill is expected at skills/<name>. The Skill Bundle
// publishes the workflow closure, so catalog-native skills outside that closure
// (for example workflowhub-host-protocol) would otherwise be absent from the
// combined release. Add their declared bundles and files here; bundle-owned
// destination maps stay with the Skill Bundle.
function addCatalogSkillPayloads(root, locators) {
  const catalogPath = path.join(root, "skills/catalog.yaml");
  if (!fs.existsSync(catalogPath)) return;
  const catalog = yaml.load(fs.readFileSync(catalogPath, "utf8"));
  for (const entry of Array.isArray(catalog?.skills) ? catalog.skills : []) {
    if (!entry || typeof entry.path !== "string" || entry.status === "retired") continue;
    // Explicit-diagnosis-only skill; active same-source review uses review + simplicity-guard.
    if (entry.name === "architect-code-review") continue;
    const bundleLocator = entry.path.replace(/SKILL\.md$/, "skill-bundle.json");
    if (!fs.existsSync(path.join(root, bundleLocator)) || locators.has(bundleLocator)) continue;
    const { fileEntries } = validateSkillBundle(root, bundleLocator, entry.path);
    // Bundle-owned destination maps are copied by the Skill Bundle installer;
    // their manifest is transformed there, so do not duplicate those bytes here.
    if (fileEntries.some((item) => item.destination !== undefined)) continue;
    locators.add(bundleLocator);
    for (const item of fileEntries) locators.add(path.posix.join(path.posix.dirname(bundleLocator), item.path));
  }
}

function collectRunnerReleaseFiles(root) {
  const flows = JSON.parse(fs.readFileSync(path.join(root, "workflows/make-decision/steps.json"), "utf8")).flows ?? {};
  const flowPaths = (track, locator) => {
    // Match the existing checker owner and contained relative release locators.
    // Reject before copying any file, including paths that normalize outside root.
    if (typeof locator !== "string" || path.isAbsolute(locator) || locator.includes("\\")
        || /^[A-Za-z]:/.test(locator) || locator.split("/").some(part => part === "." || part === "..")
        || !locator.startsWith(`workflows/make-decision/flows/${track}/`)) {
      throw new Error(`runner flow data path is invalid: ${typeof locator === "string" ? locator : JSON.stringify(locator)}`);
    }
    const source = fs.realpathSync(path.join(root, locator));
    if (!source.startsWith(`${root}${path.sep}`)) throw new Error(`runner flow data path is invalid: ${locator}`);
    return locator;
  };
  const flowData = Object.entries(flows).flatMap(([track, flow]) => {
    // Each flow owns both its method body and its step table; publish the pair
    // through the same containment check instead of publishing steps only.
    if (typeof flow === "string") return [flowPaths(track, flow)];
    if (!flow || typeof flow !== "object" || Array.isArray(flow)) {
      throw new Error(`runner flow declaration is invalid: ${track}`);
    }
    return [flowPaths(track, flow.skill), flowPaths(track, flow.steps)];
  });
  const locators = new Set([
    "AGENTS.md",
    "CONSTITUTION.md",
    // build-code/wh-review callers read this shared execution and evidence contract.
    "docs/standard-workflow.md",
    "package.json",
    "package-lock.json",
      ...RUNNER_ENTRYPOINTS,
    ...RUNNER_SCHEMA_DEPENDENCIES,
    // The installed checker reads stage definitions and make-decision track data
    // by filename; these are execution inputs, not JavaScript imports.
    ...WORKFLOW_STAGES.map(stage => `workflows/${stage}/steps.json`),
    ...flowData,
    // Small-flow step 1 copies this declaration into the task material root;
    // the installed runner must carry the source bytes, not just the checkout.
    "workflows/make-decision/step-consumer-design.md",
    ...filesUnder(root, "contracts", (locator) => locator.endsWith(".json")),
    ...filesUnder(root, "config", (locator) => /\.(?:ya?ml|json)$/.test(locator)),
  ]);
  addCatalogSkillPayloads(root, locators);
  addStaticDependencies(root, locators);
  return locators;
}

export async function buildRunnerRelease({
  packageRoot,
  outputDir,
  runnerContractMajor = 1,
  runnerContractMinor = 0,
} = {}) {
  const root = fs.realpathSync(packageRoot);
  await fs.promises.mkdir(outputDir, { recursive: true });
  const destination = fs.realpathSync(outputDir);
  const locators = collectRunnerReleaseFiles(root);
  const files = await Promise.all([...locators].sort().map((locator) => copy(root, destination, locator)));
  const packageVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
  const release = {
    schema_version: 1,
    release: "workflowhub-runner",
    version: packageVersion,
    ...createRunnerContract({ major: runnerContractMajor, minor: runnerContractMinor }),
    files,
  };
  await fs.promises.writeFile(path.join(destination, "runner-release.json"), `${JSON.stringify(release, null, 2)}\n`, { flag: "wx" });
  return Object.freeze(release);
}

export function validateRunnerRelease({ releaseRoot, skillBundleManifest } = {}) {
  const root = fs.realpathSync(releaseRoot);
  const manifestPath = path.join(root, "runner-release.json");
  if (!fs.existsSync(manifestPath)) throw new Error("runner release manifest is missing");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const allowed = new Set(["schema_version", "release", "version", "runner_contract_major", "runner_contract_minor", "files"]);
  if (manifest.schema_version !== 1 || manifest.release !== "workflowhub-runner"
      || typeof manifest.version !== "string" || !Array.isArray(manifest.files)
      || Object.keys(manifest).some((key) => !allowed.has(key))) {
    throw new Error("runner release manifest schema is invalid");
  }
  createRunnerContract({ major: manifest.runner_contract_major, minor: manifest.runner_contract_minor });
  const seen = new Set();
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== "string"
        || Object.keys(entry).some((key) => !new Set(["path"]).has(key))
        || path.isAbsolute(entry.path) || entry.path.split(/[\\/]/).includes("..") || seen.has(entry.path)) {
      throw new Error("runner release file manifest is invalid");
    }
    seen.add(entry.path);
    const source = path.join(root, entry.path);
    if (!fs.existsSync(source) || !fs.lstatSync(source).isFile() || fs.lstatSync(source).isSymbolicLink()) {
      throw new Error(`runner release file is missing or unsafe: ${entry.path}`);
    }
  }
  // Reconstruct the same entrypoint/data/import closure in the release. A
  // file sitting on disk but omitted from the declared file set is not included
  // input, and missing imports must fail here before npm or runtime dispatch.
  // Files declared by the Skill Bundle are installed from that other root;
  // the Runner manifest only owns its own closure.
  const bundleFiles = new Set((skillBundleManifest?.files ?? []).map((entry) => entry.path));
  for (const locator of collectRunnerReleaseFiles(root)) {
    if (!seen.has(locator) && !bundleFiles.has(locator)) throw new Error(`runner release required file is undeclared: ${locator}`);
  }
  if (!skillBundleManifest) throw new Error("skill bundle contract is required for runner installation");
  assertRunnerCompatibility(skillBundleManifest, manifest);
  return Object.freeze(manifest);
}

export function installRunnerRelease({ releaseRoot, skillBundleRoot, env, run = spawnSync } = {}) {
  const root = fs.realpathSync(releaseRoot);
  const bundleRoot = fs.realpathSync(skillBundleRoot);
  const skillBundleManifest = validateSkillBundleRelease({ releaseRoot: bundleRoot });
  const manifest = validateRunnerRelease({ releaseRoot: root, skillBundleManifest });
  const bundleManifestTarget = path.join(root, "skill-bundle.json");
  const bundleManifestBytes = fs.readFileSync(path.join(bundleRoot, "skill-bundle.json"));
  const checkBundleManifestTarget = (allowMissing) => {
    const stat = fs.lstatSync(bundleManifestTarget, { throwIfNoEntry: false });
    if (!stat && allowMissing) return;
    if (!stat || !stat.isFile() || stat.isSymbolicLink()) {
      throw new Error("installed Skill Bundle manifest is missing or unsafe");
    }
    if (!fs.readFileSync(bundleManifestTarget).equals(bundleManifestBytes)) {
      throw new Error("runner and Skill Bundle disagree on shared file: skill-bundle.json");
    }
  };
  checkBundleManifestTarget(true);
  // Keep the validated Bundle manifest beside its files: ordinary installed
  // callers resolve the declared method closure from this single package root.
  for (const entry of [...skillBundleManifest.files, { path: "skill-bundle.json" }]) {
    const source = path.join(bundleRoot, entry.path);
    const target = path.join(root, entry.path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (fs.existsSync(target) && !fs.readFileSync(target).equals(fs.readFileSync(source))) {
      throw new Error(`runner and Skill Bundle disagree on shared file: ${entry.path}`);
    }
    if (!fs.existsSync(target)) fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
  }
  const result = run("npm", ["ci", "--ignore-scripts", "--omit=dev"], {
    cwd: root,
    encoding: "utf8",
    shell: false,
    ...(env === undefined ? {} : { env }),
  });
  if (result.error || result.status !== 0) {
    throw new Error(`runner clean install failed: ${result.error?.message ?? result.stderr ?? `exit ${result.status}`}`);
  }
  // Recheck the current ordinary filename/compatibility contract after install;
  // the retired hash-manifest AJV schema is not an installation dependency.
  validateRunnerRelease({ releaseRoot: root, skillBundleManifest });
  checkBundleManifestTarget(false);
  fs.writeFileSync(path.join(root, ".gitignore"), "node_modules/\n", { flag: "wx" });
  const gitCommands = [
    ["init", "-q"],
    ["add", "-A"],
    ["-c", "user.name=WorkflowHub Release", "-c", "user.email=release@workflowhub.invalid",
      "commit", "-qm", "installed workflowhub runner"],
  ];
  for (const arguments_ of gitCommands) {
    const git = run("git", arguments_, { cwd: root, encoding: "utf8", shell: false, ...(env === undefined ? {} : { env }) });
    if (git.error || git.status !== 0) {
      throw new Error(`runner Git identity setup failed: ${git.error?.message ?? git.stderr ?? `exit ${git.status}`}`);
    }
  }
  return Object.freeze({ status: result.status, stdout: result.stdout, stderr: result.stderr, manifest });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [packageRoot, outputDir] = process.argv.slice(2);
  process.stdout.write(`${JSON.stringify(await buildRunnerRelease({ packageRoot, outputDir }), null, 2)}\n`);
}
