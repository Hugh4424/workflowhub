// P6 / AC-P6-005 — ORACLE-P6-RELEASE。
// 真实构建 runner 与 skill bundle，联合清单必须含 small 正文与完成义务声明；
// 字节与源一致；从 runner 包删件后 validateRunnerRelease 具名失败。
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect, test } from "vitest";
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
