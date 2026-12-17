import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import yaml from "js-yaml";
import {
  FORMAL_DEVELOPMENT_STAGES,
  RETIRED_STAGE_BUILD_PLAN,
  RETIRED_STAGE_BUILD_PRD,
  STAGE,
  WORKFLOW_STAGES,
} from "../../runtime/stage/stage-registry.mjs";
import { assertReviewIdentity, reviewRuleFor, reviewUnitFromMaterials } from "../../runtime/review/review-policy.mjs";
import * as portable from "../../runtime/task/portable-workflow-run.mjs";
import { resolvePortableStageFiles, buildSkillBundleRelease } from "../../runtime/distribution/skill-bundle-release.mjs";
import { stageRuntimeCliMain } from "../../tools/cli/stage-runtime.mjs";
import { buildRunnerRelease } from "../../runtime/distribution/runner-release.mjs";

const ROOT = realpathSync(new URL("../..", import.meta.url).pathname);
const archive = "skills/legacy/2026-12-14-original/workflows/retired/build-prd";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

describe("build-prd retirement keeps current workflows and the live review identity separate", () => {
  it("removes the callable workflow and makes the old stage identity passive", () => {
    expect(existsSync(join(ROOT, "workflows/build-prd"))).toBe(false);
    for (const file of ["SKILL.md", "skill-deps.yaml", "steps.json"]) {
      expect(existsSync(join(ROOT, archive, file)), file).toBe(true);
    }
    expect(WORKFLOW_STAGES).toEqual(FORMAL_DEVELOPMENT_STAGES);
    expect(Object.keys(STAGE).sort()).toEqual(["BUILD_CODE", "MAKE_DECISION"]);
    expect(RETIRED_STAGE_BUILD_PRD).toBe("build-prd");
    expect(WORKFLOW_STAGES).not.toContain("build-prd");
    expect(() => portable.loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: "build-prd" })).toThrow(/unreadable/);
    expect(() => portable.loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: "build-plan" })).toThrow(/unreadable/);
    expect(portable.loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: "make-decision" }).stage_slug).toBe("make-decision");
  });

  it("keeps the legacy archive manifest byte-bound to the retired originals", () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, "skills/legacy/2026-12-14-original/manifest.json"), "utf8"));
    const entry = manifest.workflows.find(item => item.name === "build-prd");
    expect(entry).toMatchObject({
      retired: true,
      retired_date: "2026-12-15",
      retired_archived_path: archive,
      retained_active: false,
      replaced_by: null,
    });
    for (const file of ["SKILL.md", "skill-deps.yaml", "steps.json"]) {
      expect(entry.sha256[file], file).toBe(sha256(readFileSync(join(ROOT, archive, file))));
    }
  });

  it("rejects the retired stage at every active entry and removes the portable writer", async () => {
    await expect(stageRuntimeCliMain(["status", "--action=begin", "--stage=build-prd", "--project=workflowhub", "--task=owned"])).rejects.toThrow(/current workflow --stage/);
    expect(() => resolvePortableStageFiles({ packageRoot: ROOT, stage: "build-prd" })).toThrow(/stage/);
    expect(portable).not.toHaveProperty("runPortableWorkflow");
    expect(portable).not.toHaveProperty("projectPortableWorkflowStatus");
    expect(portable).not.toHaveProperty("readLatestPortableTerminal");
  });

  it("publishes a normal skill bundle with no portable workflow declaration", async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "build-prd-retirement-")));
    try {
      const output = join(root, "release");
      await buildSkillBundleRelease({ packageRoot: ROOT, outputDir: output });
      const release = JSON.parse(readFileSync(join(output, "skill-bundle.json"), "utf8"));
      expect(release.portable_workflows).toEqual([]);
      expect(release.files.some(file => file.path.startsWith("workflows/build-prd/"))).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }, 60000);

  it("keeps planning-review build-prd identity alive without advertising an active stage", () => {
    expect(assertReviewIdentity({ stage: "build-prd", review_kind: "build_prd" })).toEqual({
      stage: "build-prd", reviewTrack: null, reviewScope: null, reviewKind: "build_prd",
    });
    expect(() => assertReviewIdentity({ stage: "build-prd" })).toThrow(/requires review_kind build_prd/);
    expect(reviewRuleFor("build-prd")).toMatchObject({ source_bundle: "none" });
  });

  it("removes active registrations while keeping the retired history discoverable", () => {
    const catalog = yaml.load(readFileSync(join(ROOT, "skills/catalog.yaml"), "utf8"));
    expect(catalog.skills.filter(skill => (skill.used_by_stages ?? []).includes("build-prd"))).toEqual([]);
    const moveMap = JSON.parse(readFileSync(join(ROOT, "docs/architecture/move-map.json"), "utf8"));
    expect(moveMap.entries.filter(entry => (entry.source ?? "").startsWith("workflows/build-prd/") || (entry.destination ?? "").startsWith("workflows/build-prd/"))).toEqual([]);
    const repoManifest = JSON.parse(readFileSync(join(ROOT, "repo-skills.manifest.json"), "utf8"));
    expect(repoManifest.skills.some(item => item.name === "build-prd")).toBe(false);
    expect(repoManifest.reuse_entries.some(item => item.name === "build-prd" && item.entry?.startsWith("workflows/build-prd"))).toBe(false);
    const reuse = readFileSync(join(ROOT, "skills/reuse-registry.md"), "utf8");
    expect(reuse).not.toMatch(/^\| build-prd \|.*workflows\/build-prd/m);
    expect(reuse).toContain("workflows/retired/build-prd/");
  });
});

describe("PR-9 retires build-plan, decision-maker and phase-maker and merges same-source code review", () => {
  it("removes active directories while keeping the 2026-12-14 legacy originals untouched", () => {
    for (const dir of ["workflows/build-plan", "skills/decision-maker", "skills/phase-maker"]) {
      expect(existsSync(join(ROOT, dir)), `${dir} must be retired`).toBe(false);
      expect(existsSync(join(ROOT, "skills/legacy/2026-12-14-original", dir)), `${dir} archive missing`).toBe(true);
    }
    for (const file of ["SKILL.md", "skill-deps.yaml", "steps.json"]) {
      expect(existsSync(join(ROOT, "skills/legacy/2026-12-14-original/workflows/build-plan", file))).toBe(true);
    }
    expect(RETIRED_STAGE_BUILD_PLAN).toBe("build-plan");
    expect(FORMAL_DEVELOPMENT_STAGES).toEqual(["make-decision", "build-code"]);
    expect(WORKFLOW_STAGES).not.toContain("build-plan");
  });

  it("rejects --stage=build-plan at the public runtime CLI and retires its review units", async () => {
    await expect(stageRuntimeCliMain(["status", "--action=begin", "--stage=build-plan", "--project=workflowhub", "--task=owned"]))
      .rejects.toThrow(/current workflow --stage/);
    expect(() => resolvePortableStageFiles({ packageRoot: ROOT, stage: "build-plan" })).toThrow(/stage/);
    expect(() => assertReviewIdentity({ stage: "build-plan" })).toThrow(/unknown review stage/);
    for (const unit of ["decision-maker", "phase-maker", "spec-specify", "spec-plan"]) {
      expect(() => reviewUnitFromMaterials({ unit })).toThrow(/unknown unit/);
    }
    expect(assertReviewIdentity({ stage: "build-prd", review_kind: "build_prd" })).toMatchObject({ stage: "build-prd", reviewKind: "build_prd" });
  });

  it("publishes a skill bundle with zero files from the three retired packages or architect-code-review", async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "pr9-retirement-")));
    try {
      const output = join(root, "release");
      await buildSkillBundleRelease({ packageRoot: ROOT, outputDir: output });
      const release = JSON.parse(readFileSync(join(output, "skill-bundle.json"), "utf8"));
      const forbidden = ["workflows/build-plan/", "skills/decision-maker/", "skills/phase-maker/", "skills/architect-code-review/"];
      for (const prefix of forbidden) {
        expect(release.files.filter(file => file.path.startsWith(prefix)), `unexpected bundle files under ${prefix}`).toEqual([]);
      }
      expect(release.files.map(file => file.path)).toContain("skills/unit-kernel/templates/package-context.md");
      expect(release.files.map(file => file.path)).toContain("skills/unit-kernel/templates/cold-read.md");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }, 60000);

  it("publishes a runner bundle with zero files from the three retired packages or architect-code-review", async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "pr9-runner-retirement-")));
    try {
      const output = join(root, "runner");
      await buildRunnerRelease({ packageRoot: ROOT, outputDir: output });
      const release = JSON.parse(readFileSync(join(output, "runner-release.json"), "utf8"));
      const forbidden = ["workflows/build-plan/", "skills/decision-maker/", "skills/phase-maker/", "skills/architect-code-review/"];
      for (const prefix of forbidden) {
        expect(release.files.filter(file => file.path.startsWith(prefix)), `unexpected runner files under ${prefix}`).toEqual([]);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }, 60000);

  it("keeps retired registrations out of catalog, move-map and active code review instructions", () => {
    const catalog = yaml.load(readFileSync(join(ROOT, "skills/catalog.yaml"), "utf8"));
    for (const name of ["decision-maker", "phase-maker"]) {
      const entry = catalog.skills.find(skill => skill.name === name);
      expect(entry).toMatchObject({ status: "retired", used_by_stages: [] });
      expect(entry.path ?? null).toBeNull();
    }
    expect(catalog.skills.find(skill => skill.name === "architect-code-review").used_by_stages).toEqual([]);
    for (const entry of [...catalog.skills, ...(catalog.capability_decisions ?? [])]) {
      expect(entry.used_by_stages ?? [], `${entry.name} still lists build-plan`).not.toContain("build-plan");
    }
    const moveMap = JSON.parse(readFileSync(join(ROOT, "docs/architecture/move-map.json"), "utf8"));
    expect(moveMap.entries.filter(entry => /^(workflows\/build-plan|skills\/decision-maker|skills\/phase-maker)\//.test(entry.destination ?? ""))).toEqual([]);

    const plan = JSON.parse(readFileSync(join(ROOT, "skills/wh-review/stage-skill-plan.json"), "utf8"));
    expect(plan.stages["build-code"].required_skills).toEqual(["simplicity-guard", "review"]);
    expect(plan.stages["build-code"].optional_skills ?? []).toEqual([]);
    for (const stage of ["make-decision", "build-code"]) {
      const deps = yaml.load(readFileSync(join(ROOT, `workflows/${stage}/skill-deps.yaml`), "utf8"));
      for (const retired of ["decision-maker", "phase-maker", "architect-code-review"]) {
        expect(deps.skills.find(entry => entry.name === retired), `${stage} still depends on ${retired}`).toBeUndefined();
      }
    }
    for (const file of [
      "workflows/build-code/SKILL.md",
      "workflows/build-code/references/same-source-axis.md",
      "workflows/build-code/references/skill-routes.md",
      "skills/review/SKILL.md",
      "skills/simplicity-guard/SKILL.md",
    ]) {
      const body = readFileSync(join(ROOT, file), "utf8");
      expect(body, `${file} must bind one same-source reviewer to review + simplicity-guard`).toMatch(/review/);
      expect(body, `${file} must not dispatch architect-code-review`).not.toMatch(/architect-code-review 是同源补充轴|宿主显式派发 `Standards\/Spec`|Standards 与 Spec 由两个|Standards 与 Spec（各由不同上下文/);
    }
  });
});
