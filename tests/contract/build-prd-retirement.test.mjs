import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import yaml from "js-yaml";
import {
  FORMAL_DEVELOPMENT_STAGES,
  RETIRED_STAGE_BUILD_PRD,
  STAGE,
  WORKFLOW_STAGES,
} from "../../runtime/stage/stage-registry.mjs";
import { assertReviewIdentity, reviewRuleFor } from "../../runtime/review/review-policy.mjs";
import * as portable from "../../runtime/task/portable-workflow-run.mjs";
import { resolvePortableStageFiles, buildSkillBundleRelease } from "../../runtime/distribution/skill-bundle-release.mjs";
import { stageRuntimeCliMain } from "../../tools/cli/stage-runtime.mjs";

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
    expect(Object.keys(STAGE).sort()).toEqual(["BUILD_CODE", "BUILD_PLAN", "MAKE_DECISION"]);
    expect(RETIRED_STAGE_BUILD_PRD).toBe("build-prd");
    expect(WORKFLOW_STAGES).not.toContain("build-prd");
    expect(() => portable.loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: "build-prd" })).toThrow(/unreadable/);
    expect(portable.loadPortableWorkflowManifest({ worktreeRoot: ROOT, workflow: "build-plan" }).stage_slug).toBe("build-plan");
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
