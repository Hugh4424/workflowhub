// P6 / AC-P6-005 — ORACLE-P6-RELEASE。
// 真实构建 runner 与 skill bundle，联合清单必须含 small 正文与完成义务声明；
// 字节与源一致；从 runner 包删件后 validateRunnerRelease 具名失败。
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
import yaml from "js-yaml";
import { projectReading, resolveCommonSteps } from "../../tools/cli/check-stage-steps.mjs";
import { loadPortableWorkflowManifest } from "../../runtime/task/portable-workflow-run.mjs";
import { runFinalChainCheck } from "../../runtime/task/final-chain-runner.mjs";
import { buildRunnerRelease, validateRunnerRelease } from "../../runtime/distribution/runner-release.mjs";
import { buildSkillBundleRelease, validateSkillBundleRelease } from "../../runtime/distribution/skill-bundle-release.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const roots = [];
afterAll(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const SMALL_SKILL = "workflows/make-decision/flows/small/SKILL.md";
const STEP_CONSUMER = "workflows/make-decision/step-consumer-design.md";

async function built() {
  const root = mkdtempSync(join(tmpdir(), "p6-release-"));
  roots.push(root);
  const runnerDir = join(root, "runner");
  const bundleDir = join(root, "bundle");
  const runner = await buildRunnerRelease({ packageRoot: ROOT, outputDir: runnerDir });
  const bundle = await buildSkillBundleRelease({ packageRoot: ROOT, outputDir: bundleDir });
  return { root, runnerDir, bundleDir, runner, bundle };
}

test("AC-P6-005 联合清单含 small 正文与 step-consumer-design，字节与源一致", async () => {
  const { runnerDir, bundleDir, runner, bundle } = await built();
  const union = new Set([...runner.files, ...bundle.files].map((entry) => entry.path));
  for (const stage of ["make-decision", "build-code"]) {
    const base = `workflows/${stage}`;
    const declaration = yaml.load(readFileSync(join(ROOT,base,"skill-deps.yaml"),"utf8"));
    for (const file of declaration.files.filter(name => name.endsWith(".md"))) {
      const ref = `${base}/${file}`;
      expect(bundle.files.some(entry => entry.path === ref), `workflow method missing: ${ref}`).toBe(true);
      expect(readFileSync(join(bundleDir,ref))).toEqual(readFileSync(join(ROOT,ref)));
    }
  }
  for (const ref of [SMALL_SKILL, STEP_CONSUMER]) {
    expect(union.has(ref), `联合清单缺 ${ref}`).toBe(true);
    expect(runner.files.some((entry) => entry.path === ref), `runner 清单缺 ${ref}`).toBe(true);
    expect(bundle.files.some((entry) => entry.path === ref), `bundle 清单缺 ${ref}`).toBe(true);
    const source = readFileSync(join(ROOT, ref));
    for (const dir of [runnerDir, bundleDir]) {
      const target = join(dir, ref);
      expect(existsSync(target), `安装位读不到 ${dir}/${ref}`).toBe(true);
      expect(sha(readFileSync(target)), `${ref} 字节与源不一致（${dir}）`).toBe(sha(source));
    }
  }
});

test("AC-P6-005 从 runner 包删 step-consumer-design 后 validateRunnerRelease 具名失败", async () => {
  const { root, runnerDir, bundle } = await built();
  const bad = join(root, "bad-runner");
  cpSync(runnerDir, bad, { recursive: true });
  unlinkSync(join(bad, STEP_CONSUMER));
  // The bundle still declares small's method body; only the declaration file is
  // removed, so the runner manifest must reject its own missing required file.
  const bundleManifest = validateSkillBundleRelease({ releaseRoot: join(root, "bundle") });
  expect(bundleManifest.files.some((entry) => entry.path === STEP_CONSUMER)).toBe(true);
  let message = "";
  try {
    validateRunnerRelease({ releaseRoot: bad, skillBundleManifest: bundleManifest });
  } catch (error) {
    message = error.message;
  }
  expect(message, "删件后 validateRunnerRelease 没有失败").toMatch(/missing or unsafe/);
  expect(message, "报错没有点名缺件").toContain(STEP_CONSUMER);
});

// Inspect isolated replacement packages under their *installed* names.
// No candidate is selected by the production runner or copied into production.
function declaredPackage(stage, prefix) {
  const dir = join(ROOT, "workflows", prefix, stage);
  const files = yaml.load(readFileSync(join(dir,"skill-deps.yaml"),"utf8")).files;
  const read = name => {
    expect(files, `${stage} 未声明 ${name}`).toContain(name);
    return readFileSync(join(dir,name));
  };
  const manifest = name => loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: stage, read: () => read(name).toString() });
  return { dir, read, manifest };
}

for (const prefix of ["", "changed"]) {
  for (const stage of ["make-decision", "build-code"]) {
    if (prefix && !existsSync(join(ROOT,"workflows",prefix,stage))) continue;
    test(`${prefix || "installed"}/${stage} derives step methods from the selected route, with no sibling steps in the result`, () => {
      const { read, manifest } = declaredPackage(stage, prefix);
      const root = manifest("steps.json");
      if (stage === "make-decision") {
        expect(root.steps).toEqual([]);
        expect(Object.isFrozen(root.steps)).toBe(true);
        expect(JSON.parse(read("steps.json")).steps).toBeUndefined();
        expect(Object.keys(root.flows).sort()).toEqual(["normal","planning","small"]);
      }
      const levels = stage === "make-decision" ? {normal:9,small:7,planning:11} : {execution:12};
      for (const [level, count] of Object.entries(levels)) {
        const base = level === "execution" ? "" : `flows/${level}/`;
        if (base) {
          expect(root.flows[level].skill).toBe(`workflows/${stage}/${base}SKILL.md`);
          expect(root.flows[level].steps).toBe(`workflows/${stage}/${base}steps.json`);
        }
        const definitions = manifest(base+"steps.json").steps;
        expect(definitions).toHaveLength(count);
        const { merged, gaps } = resolveCommonSteps({ rootManifest:root, level, definitions });
        expect(gaps).toEqual([]);
        for (const step of merged) {
          expect(step.completion_evidence.length).toBeGreaterThan(0);
          // The orchestration step and an explicitly delegated method have
          // different readers. Verify both locations independently.
          const doc = read(base+"SKILL.md");
          const fragment = projectReading(doc, step.method_anchor);
          expect(fragment.bytes).toBeGreaterThan(0);
          expect(fragment.bytes).toBeLessThan(doc.length);
          expect(fragment.file_sha256).toBe(sha(doc));
          expect(sha(fragment.body)).toBe(fragment.sha256);
          for (const sibling of definitions.filter(other => other.step_id !== step.step_id)) {
            expect(fragment.body).not.toContain(`id="step-${sibling.step_slug}"`);
          }
          expect(() => projectReading(doc, "does-not-exist-" + step.step_slug)).toThrow();
          if (stage === "build-code" && step.step_id >= 2 && step.step_id <= 9) {
            expect(step.skill).toBe(`skills/run-phase/SKILL.md#step-${step.step_slug}`);
          }
          if (stage === "make-decision" && step.step_id === 4) {
            expect(step.method_refs).toContain("skills/task-breakdown/SKILL.md#breakdown-method");
          }
        }
      }
    });
  }
}


// The role index is loaded by section. A name on a retired provenance list
// does not establish a dependency. Follow installed methods and declared lenses.
for (const stage of ["make-decision","build-code"]) {
  const prefix = existsSync(join(ROOT,"workflows","changed",stage)) ? "changed" : "";
  test(`${stage} routes each shipped or delegated method to a reader`, () => {
    const {read,dir} = declaredPackage(stage,prefix);
    const manifest = yaml.load(readFileSync(join(dir,"skill-deps.yaml"),"utf8"));
    const entry = read("SKILL.md").toString();
    const guide = read("references/skill-routes.md");
    const sections = ["organize","design","develop","review","ui","finish"].map(id => {
      expect(entry).toContain(`](references/skill-routes.md#${id})`);
      return projectReading(guide,id).body;
    });
    const routes = sections.join("\n");
    const names = new Set([...routes.matchAll(/skills\/([a-z][a-z0-9-]*)\/SKILL\.md/g)].map(m=>m[1]));
    const owner = name => {
      const path=join(ROOT,"skills",prefix,name);
      return existsSync(join(path,"skill-bundle.json")) ? path : join(ROOT,"skills",name);
    };
    const bundle = name => JSON.parse(readFileSync(join(owner(name),"skill-bundle.json"),"utf8"));
    for (const dep of manifest.skills) {
      if (dep.bundle) expect(routes).toContain(dep.bundle.slice(0,-"skill-bundle.json".length));
      else expect(names.has(dep.name),dep.name).toBe(true);
    }
    const catalog=yaml.load(readFileSync(join(ROOT,"skills/catalog.yaml"),"utf8"));
    const byPath=new Map(catalog.skills.map(row=>[row.path,row]));
    for (const name of names) {
      expect(bundle(name).files).toContain("SKILL.md");
      const declaration=byPath.get(`skills/${name}/SKILL.md`);
      expect(declaration,name).toBeDefined();
      for (const ref of declaration.dependency_closure ?? []) {
        const child=/^skills\/([a-z0-9-]+)(?:\/SKILL\.md)?$/.exec(ref)?.[1];
        if (child) expect(names.has(child),name+" -> "+child).toBe(true);
      }
    }
    const plan=JSON.parse(readFileSync(join(owner("wh-review"),"stage-skill-plan.json"),"utf8"));
    for (const lane of Object.values(plan.stages)) for (const variant of Object.values(lane.tracks ?? {lane})) {
      for (const lens of [...variant.required_skills,...(variant.optional_skills??[])]) {
        expect(names.has(lens.name ?? lens)).toBe(true);
      }
    }
    for (const filename of ["unit-card","unit-section","spec-maker","build-code","provider-protocol"]) {
      expect(bundle("wh-review").files).toContain("contracts/"+filename+".md");
    }
  });
}

test("historical declared complex task reads the thin root manifest without throwing", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p6-legacy-complex-")));
  roots.push(root);
  const taskPath = join(root, "task"), materialRoot = join(root, "materials");
  mkdirSync(join(taskPath, "quality/evidence"), { recursive: true });
  mkdirSync(materialRoot, { recursive: true });
  writeFileSync(join(taskPath, "task.json"), JSON.stringify({
    schema_version: "1.0.0", task_id: "p6-legacy-complex", baseline_commit: "HEAD",
    target_repo_root: ROOT, activation_cohort: "post",
  }));
  writeFileSync(join(taskPath, "facts.jsonl"), "");
  writeFileSync(join(taskPath, "quality/evidence/choice.md"), "复杂\n");
  writeFileSync(join(materialRoot, "decision-log.md"), "## 级别与路线\n- 用户选择：复杂\n- 原 ref：quality/evidence/choice.md\n");
  const report = runFinalChainCheck({ taskPath, materialRoot, workflowRoot: ROOT });
  expect(report.level).toMatchObject({ value: "complex", declared: true, source: "level-declaration" });
  expect(JSON.stringify(report.level)).not.toContain("fallback-complex");
  expect(report.workflow_steps.filter(row => row.stage === "make-decision")).toEqual([]);
});
