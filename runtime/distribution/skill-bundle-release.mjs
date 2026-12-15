import { FORMAL_DEVELOPMENT_STAGES } from "../stage/stage-registry.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import yaml from "js-yaml";

import { createSkillBundleContract } from "../interface/runner-contract.mjs";
import { validateSkillBundle, resolveSkillPackage } from "../adapters/local-skill-resolver.mjs";
import { resolveStageSkillPackages } from "../stage/stage-skill-runtime.mjs";

const STAGES = FORMAL_DEVELOPMENT_STAGES;
const PORTABLE_WORKFLOW_KIND = "portable_workflow";
const REQUIRED_PORTABLE_WORKFLOW = Object.freeze({
  component_id: "build-prd",
  workflow: "build-prd",
  kind: PORTABLE_WORKFLOW_KIND,
  path: "workflows/build-prd/SKILL.md",
});
const PORTABLE_WORKFLOW_FILES = Object.freeze(["SKILL.md", "skill-deps.yaml", "steps.json"]);
const FORBIDDEN = /(?:^|\/)(?:node_modules|tests?|__tests__|specs?|evidence|archive|history|historical)(?:\/|$)|(?:^|\/)[^/]*\.test\.[^/]+$/;
const RELEASE_MANIFEST_LOCATOR = "skill-bundle.json";

function inside(root, candidate) {
  return candidate === root || candidate.startsWith(`${root}${path.sep}`);
}

function promptSkillReferences(prompt) {
  return [...new Set(prompt.split("\n").filter(line => !line.includes("原组件路径"))
    .flatMap(line => [...line.matchAll(/skills\/([a-z][a-z0-9-]*)\/SKILL\.md/g)].map(match => match[1])))];
}
function workflowDeclarations(root) {
  // The retired M2 config registry is not a publishing input. This existing
  // portable workflow declaration has one real package reader and must have
  // readable source bytes; missing source is a publication failure.
  readStableFile(root, REQUIRED_PORTABLE_WORKFLOW.path, "portable workflow declaration");
  return { portable: [REQUIRED_PORTABLE_WORKFLOW] };
}

function assertRoot(candidate, label) {
  if (!path.isAbsolute(candidate)) throw new TypeError(`${label} must be absolute`);
  return fs.realpathSync(candidate);
}

function assertDestinationAncestor(directory, destination, label) {
  let stat;
  try {
    stat = fs.lstatSync(directory);
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    throw new Error(`${label} contains an unsafe destination component: ${directory}`);
  }
  const resolved = fs.realpathSync(directory);
  if (!inside(destination, resolved)) {
    throw new Error(`${label} destination escapes output directory: ${directory}`);
  }
  return true;
}

function prepareOutputDirectory(outputDir) {
  if (typeof outputDir !== "string" || !path.isAbsolute(outputDir)) {
    throw new TypeError("outputDir must be absolute");
  }
  const lexical = path.resolve(outputDir);
  // Do not let recursive mkdir traverse an attacker-controlled symlink. Walk
  // only as far as the nearest existing ancestor: system aliases such as
  // macOS /var -> /private/var remain valid, while a pre-existing component
  // directly in the requested output path is rejected.
  const missing = [];
  let current = lexical;
  let existingStat;
  while (true) {
    try {
      existingStat = fs.lstatSync(current);
      break;
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
      missing.push(current);
      const parent = path.dirname(current);
      if (parent === current) throw new Error("outputDir has no existing directory ancestor");
      current = parent;
    }
  }
  if (existingStat.isSymbolicLink() || !existingStat.isDirectory()) {
    throw new Error(`outputDir contains an unsafe destination component: ${current}`);
  }
  fs.realpathSync(current);
  for (const directory of missing.reverse()) {
    try { fs.mkdirSync(directory); } catch (error) {
      if (error?.code !== "EEXIST") throw error;
    }
    const stat = fs.lstatSync(directory);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error(`outputDir contains an unsafe destination component: ${directory}`);
    }
    fs.realpathSync(directory);
  }
  const stat = fs.lstatSync(lexical);
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    throw new Error("outputDir must be a real directory");
  }
  const destination = fs.realpathSync(lexical);
  const entries = fs.readdirSync(lexical, { withFileTypes: true });
  if (entries.length > 0) {
    throw new Error("outputDir must be empty before publishing a skill bundle");
  }
  return destination;
}

function ensureDestinationParent(destination, locator) {
  assertLocator(locator);
  const target = path.join(destination, locator);
  const relativeParent = path.relative(destination, path.dirname(target));
  if (relativeParent.startsWith("..") || path.isAbsolute(relativeParent)) {
    throw new Error(`release destination escapes output directory: ${locator}`);
  }
  if (!assertDestinationAncestor(destination, destination, "skill bundle release")) {
    throw new Error(`skill bundle release destination is unavailable: ${locator}`);
  }
  let current = destination;
  for (const segment of relativeParent ? relativeParent.split(path.sep) : []) {
    current = path.join(current, segment);
    if (!assertDestinationAncestor(current, destination, "skill bundle release")) {
      try { fs.mkdirSync(current); } catch (error) {
        if (error?.code !== "EEXIST") throw error;
      }
      if (!assertDestinationAncestor(current, destination, "skill bundle release")) {
        throw new Error(`skill bundle release destination is unsafe: ${locator}`);
      }
    }
  }
}

function assertLocator(locator, { localPayload = false } = {}) {
  if (!locator || locator.startsWith("/") || locator.startsWith("\\") || /^[A-Za-z]:/.test(locator)
      || locator.includes("\\") || locator.split("/").some((segment) => segment === "." || segment === "..")) {
    throw new Error(`release locator must be contained and relative: ${locator}`);
  }
  const runtimeSource = localPayload && /^runtime\/evidence\/[^/]+\.mjs$/.test(locator);
  if (FORBIDDEN.test(locator) && !runtimeSource) throw new Error(`skill bundle contains forbidden path: ${locator}`);
}

function readStableFile(root, locator, label = "release file", options = {}) {
  assertLocator(locator, options);
  const packageRoot = fs.realpathSync(root);
  const source = path.join(packageRoot, locator);
  let fd;
  try {
    const lexicalStat = fs.lstatSync(source);
    if (lexicalStat.isSymbolicLink() || !lexicalStat.isFile()) {
      throw new Error(`${label} is missing or unsafe: ${locator}`);
    }
    const resolvedBeforeOpen = fs.realpathSync(source);
    if (!inside(packageRoot, resolvedBeforeOpen)) throw new Error(`${label} escapes package root: ${locator}`);
    if (lexicalStat.nlink > 1) throw new Error(`${label} may not be hard-linked: ${locator}`);
    const flags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0);
    fd = fs.openSync(source, flags);
    const descriptorStat = fs.fstatSync(fd);
    if (!descriptorStat.isFile()) throw new Error(`${label} must be a regular file: ${locator}`);
    if (descriptorStat.nlink > 1) throw new Error(`${label} may not be hard-linked: ${locator}`);
    const pathStat = fs.statSync(source);
    if (pathStat.dev !== descriptorStat.dev || pathStat.ino !== descriptorStat.ino) {
      throw new Error(`${label} changed during read: ${locator}`);
    }
    const resolvedAfterOpen = fs.realpathSync(source);
    if (!inside(packageRoot, resolvedAfterOpen)) throw new Error(`${label} escapes package root: ${locator}`);
    return fs.readFileSync(fd);
  } catch (error) {
    if (["ENOENT", "ELOOP", "ENOTDIR"].includes(error?.code)) {
      throw new Error(`${label} is missing or unsafe: ${locator}`, { cause: error });
    }
    throw error;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function listReleaseFiles(root) {
  const files = [];
  const walk = (directory, prefix) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const locator = prefix ? `${prefix}/${entry.name}` : entry.name;
      const absolute = path.join(directory, entry.name);
      const stat = fs.lstatSync(absolute);
      if (stat.isSymbolicLink()) throw new Error(`skill bundle release contains unsafe symlink: ${locator}`);
      if (stat.isDirectory()) walk(absolute, locator);
      else if (stat.isFile()) files.push(locator);
      else throw new Error(`skill bundle release contains unsupported file: ${locator}`);
    }
  };
  walk(fs.realpathSync(root), "");
  return files.sort();
}

function validatePortableReleaseDeclarations(manifest, seen, root) {
  if (!Array.isArray(manifest.portable_workflows)) {
    throw new Error("skill bundle portable workflow declarations are missing");
  }
  if (manifest.portable_workflows.length !== 1) {
    throw new Error("skill bundle portable workflow declarations are invalid");
  }
  const declarations = new Map();
  for (const declaration of manifest.portable_workflows) {
    if (!declaration || typeof declaration !== "object" || Array.isArray(declaration)
        || Object.keys(declaration).some((key) => !new Set(["component_id", "workflow", "kind", "path", "files"]).has(key))
        || typeof declaration.component_id !== "string"
        || declaration.component_id.trim() === ""
        || typeof declaration.workflow !== "string"
        || !/^[a-z][a-z0-9-]*$/.test(declaration.workflow)
        || declaration.kind !== PORTABLE_WORKFLOW_KIND
        || declaration.path !== `workflows/${declaration.workflow}/SKILL.md`
        || !Array.isArray(declaration.files)
        || declaration.files.length !== PORTABLE_WORKFLOW_FILES.length
        || new Set(declaration.files).size !== declaration.files.length
        || declaration.files.some((locator) => typeof locator !== "string")) {
      throw new Error("skill bundle portable workflow declaration is invalid");
    }
    if (declarations.has(declaration.workflow)) throw new Error(`duplicate portable workflow declaration: ${declaration.workflow}`);
    if (declaration.workflow === REQUIRED_PORTABLE_WORKFLOW.workflow
        && (declaration.component_id !== REQUIRED_PORTABLE_WORKFLOW.component_id
          || declaration.kind !== REQUIRED_PORTABLE_WORKFLOW.kind
          || declaration.path !== REQUIRED_PORTABLE_WORKFLOW.path)) {
      throw new Error("required portable workflow declaration is invalid: build-prd");
    }
    declarations.set(declaration.workflow, declaration);
    for (const locator of declaration.files) {
      assertLocator(locator);
      if (!seen.has(locator)) throw new Error(`portable workflow file is missing from manifest: ${locator}`);
      readStableFile(root, locator, "portable workflow source");
    }
  }
  for (const [workflow, declaration] of declarations) {
    const expectedFiles = PORTABLE_WORKFLOW_FILES.map((file) => `workflows/${workflow}/${file}`);
    if (JSON.stringify(declaration.files) !== JSON.stringify(expectedFiles)) {
      throw new Error(`portable workflow file closure is invalid: ${workflow}`);
    }
  }
  if (!declarations.has(REQUIRED_PORTABLE_WORKFLOW.workflow)) {
    throw new Error(`required portable workflow declaration is missing: ${REQUIRED_PORTABLE_WORKFLOW.workflow}`);
  }
  return [...declarations.values()];
}

function registerCopySource(copySources, outputLocator, sourceLocator, locators) {
  const previous = copySources.get(outputLocator);
  if (previous !== undefined && previous !== sourceLocator) {
    throw new Error(`skill bundle output path collision: ${outputLocator}`);
  }
  if (previous === undefined && locators.has(outputLocator) && outputLocator !== sourceLocator) {
    throw new Error(`skill bundle output path collision: ${outputLocator}`);
  }
  copySources.set(outputLocator, sourceLocator);
}

function addSkillClosure(root, name, locators, visited, context = {}, dependency = null) {
  const bundleLocator = dependency?.bundle ?? `skills/${name}/skill-bundle.json`;
  if (visited.has(bundleLocator)) return;
  visited.add(bundleLocator);
  const base = path.posix.dirname(bundleLocator);
  const expectedSkillPath = dependency?.path ?? `${base}/SKILL.md`;
  const { bundle, fileEntries } = validateSkillBundle(root, bundleLocator, expectedSkillPath);
  locators.add(bundleLocator);
  if (context.includeDestinations && context.copySources) {
    registerCopySource(context.copySources, bundleLocator, bundleLocator, locators);
  }
  if (context.bundleTransforms && fileEntries.some((entry) => entry.destination !== undefined)) {
    context.bundleTransforms.add(bundleLocator);
  }
  for (const entry of fileEntries) {
    const sourceLocator = path.posix.join(base, entry.path);
    const destinationLocator = path.posix.join(base, entry.destination ?? entry.path);
    assertLocator(sourceLocator);
    assertLocator(destinationLocator);
    if (context.includeDestinations) {
      if (context.copySources) registerCopySource(context.copySources, destinationLocator, sourceLocator, locators);
      locators.add(destinationLocator);
    } else {
      locators.add(sourceLocator);
    }
  }
  if (context.localPayload) {
    const registration = context.registry.get(expectedSkillPath);
    if (!registration) throw new Error(`skill has no catalog owner: ${name}`);
    for (const ref of registration.dependency_closure ?? []) {
      // A catalog dependency may name a resource already declared in this exact
      // bundle (for example its LICENSE); it is not another native skill.
      if (String(ref).startsWith(`${base}/`) && locators.has(ref)) continue;
      const match = String(ref).match(/^skills\/([a-z][a-z0-9-]*)(?:\/SKILL\.md)?$/);
      if (!match) throw new Error(`invalid catalog dependency: ${name} -> ${ref}`);
      addSkillClosure(root, match[1], locators, visited, context);
    }
  }
  if (name !== "wh-review") return;
  const plan = JSON.parse(fs.readFileSync(path.join(root, base, "stage-skill-plan.json"), "utf8"));
  for (const definition of Object.values(plan.stages ?? {})) {
    const variants = definition.tracks ? Object.values(definition.tracks) : [definition];
    for (const variant of variants) {
      for (const lens of [
        ...(variant.required_skills ?? []),
        ...(variant.optional_skills ?? []).map((entry) => typeof entry === "string" ? entry : entry.name),
      ]) addSkillClosure(root, lens, locators, visited, context);
    }
  }
}

function addStaticImportClosure(root, locators, { requireDependencies = false, localPayload = false } = {}) {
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
      if (!dependency && requireDependencies && (localPayload || base.startsWith("skills/"))) {
        throw new Error(`skill bundle import is missing: ${locator} -> ${specifier}`);
      }
      if (!dependency || locators.has(dependency)) continue;
      if (!dependency.startsWith("skills/")) {
        if (!localPayload) continue;
        if (!dependency.startsWith("runtime/")) {
          const registry = JSON.parse(readStableFile(root, "docs/architecture/move-map.json", "source ownership registry"));
          const declared = registry.entries?.find(entry => entry.source === dependency && entry.role === "production" && entry.status === "retain");
          if (!declared) throw new Error('portable import has no registered production source owner: ' + locator + ' -> ' + dependency);
        }
      }
      assertLocator(dependency, { localPayload });
      locators.add(dependency);
      queue.push(dependency);
    }
  }
}

function collectSourceClosure(root, copySources = new Map(), bundleTransforms = new Set()) {
  return collectDeclaredClosure(root, {
    includeDestinations: true,
    copySources,
    bundleTransforms,
  });
}

function collectDeclaredClosure(root, {
  release = false,
  localPayload = false,
  stages = STAGES,
  includePortableWorkflows = true,
  includeDestinations = release,
  copySources = null,
  bundleTransforms = null,
} = {}) {
  const locators = new Set();
  const visitedSkills = new Set();
  const context = {
    localPayload,
    includeDestinations,
    copySources: copySources ?? (includeDestinations ? new Map() : null),
    bundleTransforms: bundleTransforms ?? (includeDestinations ? new Set() : null),
  };
  if (localPayload) {
    const catalog = yaml.load(readStableFile(root, "skills/catalog.yaml", "skill registry").toString("utf8"));
    // Native and adopted family members keep their existing catalog identity/owner.
    context.registry = new Map([...(catalog.skills ?? []), ...(catalog.capability_decisions ?? [])]
      .filter(entry => typeof entry.path === "string").map(entry => [entry.path, entry]));
    locators.add("skills/catalog.yaml");
  }
  const declaredPortableWorkflows = workflowDeclarations(root).portable
    .filter((entry) => entry.kind === PORTABLE_WORKFLOW_KIND)
    .map(({ workflow }) => workflow);
  const workflows = [...new Set([...stages, ...(includePortableWorkflows ? declaredPortableWorkflows : [])])];
  for (const workflow of workflows) {
    const base = `workflows/${workflow}`;
    const workflowDirectory = path.join(root, base);
    if (declaredPortableWorkflows.includes(workflow)) {
      const stat = fs.lstatSync(workflowDirectory);
      if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error(`portable workflow directory must be a real directory: ${workflow}`);
      const resolved = fs.realpathSync(workflowDirectory);
      const resolvedRoot = fs.realpathSync(root);
      if (!(resolved === resolvedRoot || resolved.startsWith(`${resolvedRoot}${path.sep}`))) {
        throw new Error(`portable workflow directory escapes package root: ${workflow}`);
      }
    }
    const loaded = localPayload ? resolveStageSkillPackages({ packageRoot: root, stage: workflow }) : null;
    const manifest = loaded?.manifest ?? yaml.load(fs.readFileSync(path.join(root, base, "skill-deps.yaml"), "utf8"));
    // Publish the same on-demand method documents as the local workflow.
    // Only relative, declared Markdown belongs to the skill bundle. The runner
    // still owns executable scripts and step manifests.
    const publicMethods = new Set(["SKILL.md", "skill-deps.yaml"]);
    if (workflow === "make-decision") {
      publicMethods.add("flows/small/SKILL.md");
      publicMethods.add("step-consumer-design.md");
    }
    if (!localPayload && !declaredPortableWorkflows.includes(workflow)) {
      if (manifest.files !== undefined && !Array.isArray(manifest.files)) {
        throw new Error(`workflow files declaration is invalid: ${workflow}`);
      }
      for (const name of manifest.files ?? []) {
        if (typeof name !== "string") throw new Error(`invalid workflow file: ${workflow}`);
        assertLocator(name);
        if (/^(?:references\/.+\.md|flows\/[a-z][a-z0-9-]*\/SKILL\.md)$/.test(name)) publicMethods.add(name);
      }
    }
    const declarationFiles = localPayload ? (manifest.files ?? PORTABLE_WORKFLOW_FILES)
      : declaredPortableWorkflows.includes(workflow) ? PORTABLE_WORKFLOW_FILES : [...publicMethods];
    if (localPayload && (!Array.isArray(declarationFiles) || new Set(declarationFiles).size !== declarationFiles.length
      || PORTABLE_WORKFLOW_FILES.some(file => !declarationFiles.includes(file)))) throw new Error(`workflow files declaration is invalid: ${workflow}`);
    for (const name of declarationFiles) {
      if (localPayload && (typeof name !== "string" || path.isAbsolute(name) || name.includes("\\") || name.split("/").includes(".."))) throw new Error(`workflow file escapes its owner: ${workflow}/${name}`);
      const locator = path.posix.join(base, name);
      if (localPayload) readStableFile(root, locator, "local workflow source");
      if (release || localPayload || fs.existsSync(path.join(root, base, name))) locators.add(locator);
    }
    for (const dependency of manifest.skills ?? []) {
      if (!dependency || !/^[a-z][a-z0-9-]*$/.test(dependency.name ?? ""))
        throw new Error(`skill dependency path/bundle does not match its declared name: ${workflow}`);
      // The resolver owns explicit flat/family identity and containment; publication
      // consumes that exact declaration instead of reconstructing a second flat path.
      resolveSkillPackage({ packageRoot: root, manifestPath: `${base}/skill-deps.yaml`, dependency });
      if (localPayload && !loaded.payloads.has(dependency.name)) throw new Error(`unresolved stage skill: ${workflow}/${dependency.name}`);
      addSkillClosure(root, dependency.name, locators, visitedSkills, context, dependency);
    }
    for (const file of declarationFiles.filter(file => file.endsWith(".md"))) {
      const prompt = readStableFile(root, path.posix.join(base, file), "workflow method").toString("utf8");
      for (const name of promptSkillReferences(prompt)) addSkillClosure(root, name, locators, visitedSkills, context);
    }
  }
  addStaticImportClosure(root, locators, { requireDependencies: release || localPayload, localPayload });
  return locators;
}

// Internal local execution input; does not build/publish a public release or
// grant permission for provider delivery. Source/use boundaries remain facts.
export function resolvePortableStageFiles({ packageRoot, stage } = {}) {
  const root = assertRoot(packageRoot, "packageRoot");
  if (!STAGES.includes(stage)) throw new Error(`unsupported portable stage: ${stage}`);
  const files = [...collectDeclaredClosure(root, { localPayload: true, stages: [stage], includePortableWorkflows: false })].sort();
  for (const locator of files) readStableFile(root, locator, "local portable source", { localPayload: true });
  return Object.freeze({ root, stage, files: Object.freeze(files) });
}

function captureSourceBytes(root, locators, copySources = new Map()) {
  return new Map([...locators].map((locator) => [
    locator,
    readStableFile(root, copySources.get(locator) ?? locator, "release source"),
  ]));
}

function normalizeSkillBundleManifest(bytes, locator) {
  let bundle;
  try {
    bundle = JSON.parse(bytes.toString("utf8"));
  } catch (error) {
    throw new Error(`skill bundle manifest is invalid: ${locator}`, { cause: error });
  }
  if (!Array.isArray(bundle.files)) throw new Error(`skill bundle files are invalid: ${locator}`);
  let changed = false;
  bundle.files = bundle.files.map((entry) => {
    if (typeof entry === "string") return entry;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error(`skill bundle asset entry is invalid: ${locator}`);
    }
    if (!Object.hasOwn(entry, "destination")) return entry;
    changed = true;
    const { destination, ...outputEntry } = entry;
    outputEntry.path = destination;
    return outputEntry;
  });
  return changed ? Buffer.from(`${JSON.stringify(bundle, null, 2)}\n`) : bytes;
}

function assertSameMap(left, right) {
  return left.size === right.size && [...left].every(([key, value]) => right.get(key) === value);
}

function assertSameSet(left, right) {
  return left.size === right.size && [...left].every((value) => right.has(value));
}

function assertSourceBytesStable(root, locators, sourceBytes, stagingDir, copySources, bundleTransforms) {
  for (const locator of locators) {
    const sourceLocator = copySources.get(locator) ?? locator;
    const expectedSource = sourceBytes.get(locator);
    const currentSource = readStableFile(root, sourceLocator, "release source");
    const copied = readStableFile(stagingDir, locator, "copied release file");
    const expectedOutput = bundleTransforms.has(locator)
      ? normalizeSkillBundleManifest(expectedSource, sourceLocator)
      : expectedSource;
    if (!currentSource.equals(expectedSource) || !copied.equals(expectedOutput)) {
      throw new Error(`source changed during skill bundle release: ${locator}`);
    }
  }
}

async function copy(packageRoot, outputDir, locator, sourceLocator, normalizeBundle) {
  const sourceBytes = readStableFile(packageRoot, sourceLocator, "release source");
  const bytes = normalizeBundle ? normalizeSkillBundleManifest(sourceBytes, sourceLocator) : sourceBytes;
  ensureDestinationParent(outputDir, locator);
  const target = path.join(outputDir, locator);
  await fs.promises.writeFile(target, bytes, { flag: "wx" });
  return { path: locator };
}

export async function buildSkillBundleRelease({
  packageRoot,
  outputDir,
  runnerContractMajor = 1,
  runnerContractMinMinor = 0,
} = {}) {
  const root = assertRoot(packageRoot, "packageRoot");
  const outputPath = path.resolve(outputDir);
  prepareOutputDirectory(outputDir);
  const outputParent = fs.realpathSync(path.dirname(outputPath));
  if (!assertDestinationAncestor(outputParent, outputParent, "skill bundle release")) {
    throw new Error("skill bundle release parent is unavailable");
  }
  let stagingDir = fs.mkdtempSync(path.join(outputParent, `.${path.basename(outputPath)}.staging-`));
  try {
    const copySources = new Map();
    const bundleTransforms = new Set();
    const locators = collectSourceClosure(root, copySources, bundleTransforms);
    const sourceBytes = captureSourceBytes(root, locators, copySources);
    const files = await Promise.all([...locators].sort().map((locator) => copy(
      root,
      stagingDir,
      locator,
      copySources.get(locator) ?? locator,
      bundleTransforms.has(locator),
    )));
    assertSourceBytesStable(root, locators, sourceBytes, stagingDir, copySources, bundleTransforms);
    // Re-resolve after copying so a manifest/import graph mutation cannot add
    // an un-copied file, change its logical destination, or alter copied bytes.
    const finalCopySources = new Map();
    const finalBundleTransforms = new Set();
    const finalLocators = collectSourceClosure(root, finalCopySources, finalBundleTransforms);
    if (!assertSameSet(finalLocators, locators)
        || !assertSameMap(finalCopySources, copySources)
        || !assertSameSet(finalBundleTransforms, bundleTransforms)) {
      throw new Error("source closure changed during skill bundle release");
    }
    const finalBytes = captureSourceBytes(root, finalLocators, finalCopySources);
    for (const locator of locators) {
      if (!finalBytes.get(locator).equals(sourceBytes.get(locator))) {
        throw new Error(`source changed during skill bundle release: ${locator}`);
      }
    }
    const contract = createSkillBundleContract({ major: runnerContractMajor, minMinor: runnerContractMinMinor });
    const release = {
      schema_version: 1,
      skill: "workflowhub",
      ...contract,
      portable_workflows: workflowDeclarations(root).portable
        .filter((entry) => entry.kind === PORTABLE_WORKFLOW_KIND)
        .map((entry) => ({
          component_id: entry.component_id,
          workflow: entry.workflow,
          kind: entry.kind,
          path: entry.path,
          files: PORTABLE_WORKFLOW_FILES.map((file) => `workflows/${entry.workflow}/${file}`),
        })),
      files,
    };
    ensureDestinationParent(stagingDir, RELEASE_MANIFEST_LOCATOR);
    await fs.promises.writeFile(path.join(stagingDir, RELEASE_MANIFEST_LOCATOR), `${JSON.stringify(release, null, 2)}\n`, { flag: "wx" });
    // Validate the complete staged tree before it becomes visible. The final
    // rename replaces the caller-provided empty directory atomically; any
    // failure leaves the previous output untouched and removes only staging.
    const validated = validateSkillBundleRelease({ releaseRoot: stagingDir });
    // Verify the actual copied bytes again after declaration validation; the
    // current source returning to its original bytes cannot hide a changed copy.
    assertSourceBytesStable(root, locators, sourceBytes, stagingDir, copySources, bundleTransforms);
    fs.renameSync(stagingDir, outputPath);
    stagingDir = null;
    return Object.freeze(validated);
  } finally {
    if (stagingDir !== null) fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

export function validateSkillBundleRelease({ releaseRoot } = {}) {
  const root = fs.realpathSync(releaseRoot);
  let manifest;
  try {
    manifest = JSON.parse(readStableFile(root, RELEASE_MANIFEST_LOCATOR, "skill bundle manifest").toString("utf8"));
  } catch (error) {
    if (["ENOENT", "ELOOP", "ENOTDIR"].includes(error?.code)) {
      throw new Error("skill bundle manifest is missing or unsafe", { cause: error });
    }
    throw error;
  }
  const allowed = new Set([
    "schema_version", "skill", "runner_contract_major", "runner_contract_min_minor", "portable_workflows", "files",
  ]);
  createSkillBundleContract({
    major: manifest.runner_contract_major,
    minMinor: manifest.runner_contract_min_minor,
  });
  if (manifest.schema_version !== 1 || manifest.skill !== "workflowhub" || !Array.isArray(manifest.files)
      || Object.keys(manifest).some((key) => !allowed.has(key))) {
    throw new Error("skill bundle manifest schema is invalid");
  }
  const seen = new Set();
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== "string" || entry.path === RELEASE_MANIFEST_LOCATOR
        || Object.keys(entry).some((key) => !new Set(["path"]).has(key))
        || path.isAbsolute(entry.path) || entry.path.split(/[\\/]/).includes("..") || seen.has(entry.path)) {
      throw new Error("skill bundle file manifest is invalid");
    }
    const bytes = readStableFile(root, entry.path);
    seen.add(entry.path);
  }
  validatePortableReleaseDeclarations(manifest, seen, root);
  // Reconstruct from workflow and skill declarations, independently of the
  // top-level inventory: removing an asset and its inventory entry must fail.
  const required = collectDeclaredClosure(root, { release: true });
  for (const locator of required) {
    if (!seen.has(locator)) throw new Error(`skill bundle declared file is missing from manifest: ${locator}`);
  }
  for (const locator of seen) {
    if (!required.has(locator)) throw new Error(`skill bundle manifest contains file outside required closure: ${locator}`);
  }
  const releaseFiles = new Set(listReleaseFiles(root));
  releaseFiles.delete(RELEASE_MANIFEST_LOCATOR);
  for (const locator of releaseFiles) {
    assertLocator(locator);
    if (!seen.has(locator)) throw new Error(`skill bundle release contains unmanifested file: ${locator}`);
  }
  for (const locator of seen) {
    if (locator === RELEASE_MANIFEST_LOCATOR) continue;
    if (!releaseFiles.has(locator)) throw new Error(`skill bundle file is missing or unsafe: ${locator}`);
  }
  return Object.freeze(manifest);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [packageRoot, outputDir] = process.argv.slice(2);
  process.stdout.write(`${JSON.stringify(await buildSkillBundleRelease({ packageRoot, outputDir }), null, 2)}\n`);
}
