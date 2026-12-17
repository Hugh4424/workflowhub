import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { dispatchReview, REVIEW_POINTS } from "../../skills/wh-review/scripts/dispatch-review.mjs";
import {
  BULK_CARRIER_LIMIT_BYTES,
  UNIT_INLINE_LIMIT_BYTES,
  buildReviewMaterials,
  reviewMaterialBytes,
  validateBuildPlanRequest,
} from "../../skills/wh-review/scripts/review-materials.mjs";
import { resolveTrustedReviewRoute } from "../../skills/wh-review/scripts/third-review-host-config.mjs";
import { deliveredMaterialId } from "../../runtime/review/review-packet-identity.mjs";
import { assertReviewIdentity, reviewContractFor, reviewIdentityFromInput } from "../../runtime/review/review-policy.mjs";
import { resolveReviewRouteIdentity } from "../../runtime/review/review-route-identity.mjs";
import { captureReviewSource } from "../../skills/wh-review/scripts/review-source.mjs";
import { prepareTaskBoundBuildCodeReviewBundle } from "../../tools/cli/stage-runtime.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const readRepo = (rel) => readFileSync(join(ROOT, rel), "utf8");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const roots = [];

function tempDir(prefix = "wh-review-sync-") {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  roots.push(dir);
  return dir;
}

function writeFile(root, rel, content) {
  const path = join(root, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  return path;
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    chmodSync(root, 0o755);
    rmSync(root, { recursive: true, force: true });
  }
});

const DETAIL_MATERIALS = {
  raw_requirement: "R-1: 调用方要拿到同一份冻结材料",
  approved_direction: "D-1: 同源与异源读取同一份 packet manifest",
};

function fakeThirdReview(taskDir, outDir, packetRoot) {
  const script = writeFile(taskDir, "fake-third-review.mjs", [
    'import { existsSync, readFileSync, writeFileSync } from "node:fs";',
    'import { join } from "node:path";',
    `const outDir = ${JSON.stringify(outDir)};`,
    `const packetRoot = ${JSON.stringify(packetRoot)};`,
    'const args = process.argv.slice(2);',
    'const value = (name) => args.find((arg) => arg.startsWith("--" + name + "="))?.slice(name.length + 3);',
    'const request = JSON.parse(readFileSync(value("request"), "utf8"));',
    'const config = JSON.parse(readFileSync(value("config"), "utf8"));',
    'const providers = Array.isArray(request.provider_allowlist) ? request.provider_allowlist : config.tiers.flat();',
    'const manifestPath = value("attachments");',
    'const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));',
    'const members = manifest.files.map((entry) => ({',
    '  path: entry.path,',
    '  bytes: readFileSync(join(manifestPath, "..", entry.path)).length,',
    '}));',
    'const briefPath = join(outDir, "same-source-brief.md");',
    'writeFileSync(join(outDir, "fake-hetero-observation.json"), JSON.stringify({',
    '  brief_existed_during_hetero: existsSync(briefPath),',
    '  brief: existsSync(briefPath) ? readFileSync(briefPath, "utf8") : null,',
    '  manifest_files: manifest.files,',
    '}));',
    'process.stdout.write(JSON.stringify({',
    '  status: "available",',
    '  outcome: "completed",',
    '  providers: providers.map((provider) => ({ provider, status: "completed", raw_output_ref: "raw/" + provider.replaceAll("/", "-") + ".txt" })),',
    '}) + "\\n");',
  ].join("\n"));
  const brokerConfig = writeFile(taskDir, "third-review-config.json", JSON.stringify({
    version: 4,
    runtime: { root: join(taskDir, "runtime") },
    attachment_roots: [{ root: packetRoot, sources: [".wh-review-packets"] }],
    tiers: [["kimi/pro"]],
    providers: { "kimi/pro": { enabled: true, command: process.execPath, model: "model/kimi" } },
  }, null, 2));
  return {
    command: [process.execPath, script],
    config: brokerConfig,
    attachmentRoot: packetRoot,
    whReview: { version: 2, stages: { detail: { initial: ["kimi/pro"] } } },
  };
}

const CODE_MATERIALS = Object.fromEntries(REVIEW_POINTS["run-phase"].requiredMaterials.map((key) => [
  key,
  key === "execution_files"
    ? { ref: "quality/evidence/execution-result.json", sha256: "a".repeat(64) }
    : `code/${key}`,
]));

describe("Task 2: same-source brief and heterologous reviewer share one frozen manifest", () => {
  it("document face writes the brief with the exact packet manifest before fake third-review runs", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetRoot = join(taskDir, "packets");
    mkdirSync(packetRoot);
    const packet = buildReviewMaterials({
      attachmentRoot: packetRoot,
      stage: "make-decision",
      reviewTrack: "detail",
      materials: DETAIL_MATERIALS,
    });
    const trusted = fakeThirdReview(taskDir, outDir, packetRoot);
    writeFile(taskDir, "packet/request.json", JSON.stringify({ version: 4, required_result_protocol: "workflowhub-result.v3", prompt: "review" }));
    writeFile(taskDir, "quality/reviews/same-source.md", "同源回件\n");

    const result = await dispatchReview({
      review_point: "detail",
      materials: { decision_log: "D-1: 同源与异源读取同一份 packet manifest" },
      hetero: { request: "packet/request.json", attachments: join(packetRoot, packet.sourcePrefix, "manifest.json"), attachments_root: packetRoot },
      same_source: {
        result_refs: ["quality/reviews/same-source.md"],
        brief: { goal: "判细节方案能否兑现", boundary: "只读包内材料", input_refs: packet.sourcePrefix, checkable_result: "六项回件" },
      },
    }, { taskDir, outDir, trustedConfig: trusted });

    expect(result.status).toBe("complete");
    const observed = JSON.parse(readFileSync(join(outDir, "fake-hetero-observation.json"), "utf8"));
    expect(observed.brief_existed_during_hetero).toBe(true);
    expect(result.material_id).toBe(packet.materialId);
    expect(result.material_manifest.material_id).toBe(packet.materialId);
    expect(result.material_manifest.files).toEqual(packet.deliveryManifest.filter((entry) => entry.path !== "manifest.json"));
    for (const entry of packet.deliveryManifest.filter((entry) => entry.path !== "manifest.json")) {
      expect(observed.brief).toContain(entry.path);
      expect(observed.brief).toContain(entry.sha256);
    }
    expect(observed.brief).toContain(packet.materialId);
    const saved = JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.material_id).toBe(packet.materialId);
    expect(saved.request_binding.material_manifest.files).toEqual(packet.deliveryManifest.filter((entry) => entry.path !== "manifest.json"));

    const closing = await dispatchReview({
      review_point: "detail",
      materials: { decision_log: "D-1: 同源与异源读取同一份 packet manifest" },
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: { result_refs: ["quality/reviews/same-source.md"] },
    }, { taskDir, outDir, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.status).toBe("complete");
    expect(closing.material_id).toBe(packet.materialId);
    expect(readFileSync(join(outDir, "same-source-brief.md"), "utf8")).toContain(packet.materialId);
  });

  it("code face publishes the OCR manifest event and writes the brief while fake stage-runtime is still running", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetRoot = join(taskDir, "packets");
    mkdirSync(packetRoot);
    const hostConfigPath = writeFile(taskDir, "host/config.json", JSON.stringify({
      wh_review: { version: 2, stages: { "code-phase": { initial: ["kimi/flash"] } } },
    }));
    const repoRoot = join(taskDir, "repo");
    mkdirSync(repoRoot);
    const packetScript = [
      `import { buildReviewMaterials } from ${JSON.stringify(join(ROOT, "skills/wh-review/scripts/review-materials.mjs"))};`,
      'import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";',
      'import { join } from "node:path";',
      'const input = JSON.parse(readFileSync(process.argv[process.argv.indexOf("--input") + 1], "utf8"));',
      'const { execution_files: _resolvedByHost, ...packetMaterials } = input.request.materials;',
      `const packet = buildReviewMaterials({ attachmentRoot: ${JSON.stringify(packetRoot)}, stage: "build-code", reviewScope: "phase", materials: packetMaterials });`,
      'writeFileSync(process.env.WORKFLOWHUB_REVIEW_MANIFEST_OUT, JSON.stringify({ material_id: packet.materialId, files: packet.deliveryManifest, bundle_root: packet.bundleRoot }) + "\\n");',
      'const briefPath = join(process.env.WORKFLOWHUB_REVIEW_BRIEF_OUT, "same-source-brief.md");',
      'await new Promise((resolve, reject) => {',
      '  const timer = setTimeout(() => reject(new Error("brief was not written while OCR was running")), 10000);',
      '  const check = () => { if (existsSync(briefPath) && readFileSync(briefPath, "utf8").includes(packet.materialId)) { clearTimeout(timer); clearInterval(watcher); resolve(); } };',
      '  const watcher = setInterval(check, 10);',
      '});',
      `writeFileSync(${JSON.stringify(join(outDir, "fake-ocr-observation.json"))}, JSON.stringify({ brief_existed_during_hetero: existsSync(briefPath), brief: readFileSync(briefPath, "utf8") }));`,
      'packet.dispose();',
      'process.stdout.write(JSON.stringify({ status: "recorded", result_ref: "quality/reviews/ocr.json", material_id: packet.materialId, provider_results: [{ provider: "kimi/flash", status: "completed" }] }) + "\\n");',
    ].join("\n");
    writeFile(taskDir, "tools/cli/stage-runtime.mjs", packetScript);
    writeFile(taskDir, "input.json", JSON.stringify({
      request: { stage: "build-code", review_scope: "phase", surface: "code", materials: CODE_MATERIALS },
    }));
    writeFile(taskDir, "quality/reviews/standards.md", "Standards\n");
    writeFile(taskDir, "quality/reviews/spec.md", "Spec\n");

    const result = await dispatchReview({
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, cwd: taskDir, outDir, hostConfigPath });

    expect(result.status).toBe("complete");
    const observed = JSON.parse(readFileSync(join(outDir, "fake-ocr-observation.json"), "utf8"));
    expect(observed.brief_existed_during_hetero).toBe(true);
    expect(result.material_id).toBeTruthy();
    expect(observed.brief).toContain(result.material_id);
    for (const entry of result.material_manifest.files) {
      expect(observed.brief).toContain(entry.path);
      expect(observed.brief).toContain(entry.sha256);
    }
    expect(existsSync(join(outDir, "ocr-manifest-handoff.json"))).toBe(false);
  }, 15000);

  it("document face resolves relative attachments against the trusted attachment root when attachments_root is omitted", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetRoot = join(taskDir, "packets");
    mkdirSync(packetRoot);
    const packet = buildReviewMaterials({
      attachmentRoot: packetRoot,
      stage: "make-decision",
      reviewTrack: "detail",
      materials: DETAIL_MATERIALS,
    });
    const trusted = fakeThirdReview(taskDir, outDir, packetRoot);
    writeFile(taskDir, "packet/request.json", JSON.stringify({ version: 4, required_result_protocol: "workflowhub-result.v3", prompt: "review" }));
    writeFile(taskDir, "quality/reviews/same-source.md", "同源回件\n");

    const result = await dispatchReview({
      review_point: "detail",
      materials: { decision_log: "D-1: 同源与异源读取同一份 packet manifest" },
      hetero: { request: "packet/request.json", attachments: `${packet.sourcePrefix}/manifest.json` },
      same_source: { result_refs: ["quality/reviews/same-source.md"] },
    }, { taskDir, outDir, trustedConfig: trusted });

    expect(result.status).toBe("complete");
    expect(result.material_id).toBe(packet.materialId);
    const observed = JSON.parse(readFileSync(join(outDir, "fake-hetero-observation.json"), "utf8"));
    expect(observed.brief_existed_during_hetero).toBe(true);
    expect(observed.brief).toContain(packet.materialId);
  });

  it("code face reads an atomically renamed handoff even when OCR exits immediately", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetRoot = join(taskDir, "packets");
    mkdirSync(packetRoot);
    const hostConfigPath = writeFile(taskDir, "host/config.json", JSON.stringify({
      wh_review: { version: 2, stages: { "code-phase": { initial: ["kimi/flash"] } } },
    }));
    const packetScript = [
      `import { buildReviewMaterials } from ${JSON.stringify(join(ROOT, "skills/wh-review/scripts/review-materials.mjs"))};`,
      'import { readFileSync, writeFileSync, renameSync } from "node:fs";',
      'const input = JSON.parse(readFileSync(process.argv[process.argv.indexOf("--input") + 1], "utf8"));',
      'const { execution_files: _resolvedByHost, ...packetMaterials } = input.request.materials;',
      `const packet = buildReviewMaterials({ attachmentRoot: ${JSON.stringify(packetRoot)}, stage: "build-code", reviewScope: "phase", materials: packetMaterials });`,
      'const tmp = process.env.WORKFLOWHUB_REVIEW_MANIFEST_OUT + ".tmp";',
      'writeFileSync(tmp, JSON.stringify({ material_id: packet.materialId, files: packet.deliveryManifest, bundle_root: packet.bundleRoot }) + "\\n");',
      'renameSync(tmp, process.env.WORKFLOWHUB_REVIEW_MANIFEST_OUT);',
      `writeFileSync(${JSON.stringify(join(outDir, "fake-packet-manifest.json"))}, JSON.stringify(packet.deliveryManifest));`,
      'packet.dispose();',
      'process.stdout.write(JSON.stringify({ status: "recorded", result_ref: "quality/reviews/ocr.json", material_id: packet.materialId, provider_results: [{ provider: "kimi/flash", status: "completed" }] }) + "\\n");',
    ].join("\n");
    writeFile(taskDir, "tools/cli/stage-runtime.mjs", packetScript);
    writeFile(taskDir, "input.json", JSON.stringify({
      request: { stage: "build-code", review_scope: "phase", surface: "code", materials: CODE_MATERIALS },
    }));
    writeFile(taskDir, "quality/reviews/standards.md", "Standards\n");
    writeFile(taskDir, "quality/reviews/spec.md", "Spec\n");

    const result = await dispatchReview({
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, cwd: taskDir, outDir, hostConfigPath });

    expect(result.status).toBe("complete");
    const packetManifest = { files: JSON.parse(readFileSync(join(outDir, "fake-packet-manifest.json"), "utf8")) };
    expect(packetManifest.files.length).toBeGreaterThan(0);
    expect(result.material_id).toBeTruthy();
    expect(result.material_manifest.source).toBeUndefined();
    expect(result.material_manifest.files).toEqual(packetManifest.files);
    expect(result.brief_template).toContain(result.material_id);
    for (const entry of packetManifest.files) expect(result.brief_template).toContain(entry.sha256);
    expect(existsSync(join(outDir, "ocr-manifest-handoff.json"))).toBe(false);
  });

  it("code face falls back to ocr.manifest in stage-runtime stdout and verifies its material_id", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetRoot = join(taskDir, "packets");
    mkdirSync(packetRoot);
    const hostConfigPath = writeFile(taskDir, "host/config.json", JSON.stringify({
      wh_review: { version: 2, stages: { "code-phase": { initial: ["kimi/flash"] } } },
    }));
    const packetScript = [
      `import { buildReviewMaterials } from ${JSON.stringify(join(ROOT, "skills/wh-review/scripts/review-materials.mjs"))};`,
      'import { readFileSync, writeFileSync } from "node:fs";',
      'const input = JSON.parse(readFileSync(process.argv[process.argv.indexOf("--input") + 1], "utf8"));',
      'const { execution_files: _resolvedByHost, ...packetMaterials } = input.request.materials;',
      `const packet = buildReviewMaterials({ attachmentRoot: ${JSON.stringify(packetRoot)}, stage: "build-code", reviewScope: "phase", materials: packetMaterials });`,
      `writeFileSync(${JSON.stringify(join(outDir, "fake-packet-manifest.json"))}, JSON.stringify(packet.deliveryManifest));`,
      'process.stdout.write(JSON.stringify({ status: "recorded", result_ref: "quality/reviews/ocr.json", material_id: packet.materialId, ocr: { manifest: packet.deliveryManifest }, provider_results: [{ provider: "kimi/flash", status: "completed" }] }) + "\\n");',
    ].join("\n");
    writeFile(taskDir, "tools/cli/stage-runtime.mjs", packetScript);
    writeFile(taskDir, "input.json", JSON.stringify({
      request: { stage: "build-code", review_scope: "phase", surface: "code", materials: CODE_MATERIALS },
    }));
    writeFile(taskDir, "quality/reviews/standards.md", "Standards\n");
    writeFile(taskDir, "quality/reviews/spec.md", "Spec\n");

    const result = await dispatchReview({
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, cwd: taskDir, outDir, hostConfigPath });

    expect(result.status).toBe("complete");
    const packetManifest = { files: JSON.parse(readFileSync(join(outDir, "fake-packet-manifest.json"), "utf8")) };
    expect(result.material_id).toBeTruthy();
    expect(result.material_manifest.files).toEqual(packetManifest.files);
    expect(result.brief_template).toContain(result.material_id);
  });

  it("falls back cleanly when a mocked hetero runner has no packet manifest", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const result = await dispatchReview({
      review_point: "detail",
      materials: { decision_log: "D-1: 同源与异源读取同一份 packet manifest" },
      hetero: { request: "packet/request.json" },
    }, {
      taskDir,
      outDir,
      runHetero: async () => ({
        status: "available", ok: true,
        providers: [{ source: "kimi/pro", status: "completed", ref: "raw/kimi.txt" }],
        originals: [{ source: "kimi/pro", status: "completed", ref: "raw/kimi.txt" }],
      }),
    });
    expect(result.status).toBe("blocked");
    expect(result.missing).toEqual(["same_source"]);
    expect(existsSync(join(outDir, "same-source-brief.md"))).toBe(true);
  });

  it("rejects tampered packet bytes and escaping manifest paths before spawning the provider", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    const packetDir = join(taskDir, "packets");
    mkdirSync(packetDir);
    writeFile(packetDir, "body.md", "frozen body\n");
    const manifestPath = writeFile(packetDir, "manifest.json", JSON.stringify({
      files: [{ path: "body.md", bytes: 13, sha256: sha256(Buffer.from("frozen body\n")) }],
    }));
    writeFile(taskDir, "packet/request.json", JSON.stringify({ version: 4, prompt: "review" }));
    writeFile(taskDir, "quality/reviews/same.md", "同源回件\n");
    let spawned = false;
    const runHetero = async () => { spawned = true; return { status: "available", ok: true, providers: [], originals: [] }; };
    const sameSource = { result_refs: ["quality/reviews/same.md"] };

    writeFile(packetDir, "body.md", "tampered body\n");
    const tampered = await dispatchReview({
      review_point: "detail", materials: { decision_log: "D-1" }, same_source: sameSource,
      hetero: { request: "packet/request.json", attachments: manifestPath },
    }, { taskDir, outDir, runHetero });
    expect(tampered.hetero.code).toBe("HETERO_INPUT_INVALID");
    expect(spawned).toBe(false);

    writeFile(packetDir, "body.md", "frozen body\n");
    writeFile(packetDir, "manifest.json", JSON.stringify({
      files: [{ path: "../escape.md", bytes: 1, sha256: "a".repeat(64) }],
    }));
    const escaping = await dispatchReview({
      review_point: "detail", materials: { decision_log: "D-1" }, same_source: sameSource,
      hetero: { request: "packet/request.json", attachments: manifestPath },
    }, { taskDir, outDir, runHetero });
    expect(escaping.hetero.code).toBe("HETERO_INPUT_INVALID");
    expect(spawned).toBe(false);
  });

  it("does not fabricate a material_id when the real runner fails before building a packet", async () => {
    const taskDir = tempDir();
    const outDir = join(taskDir, "out");
    writeFile(taskDir, "packet/request.json", JSON.stringify({ version: 4, prompt: "review" }));
    writeFile(taskDir, "quality/reviews/same.md", "同源回件\n");
    const brokerConfig = writeFile(taskDir, "broker.json", JSON.stringify({
      tiers: [["kimi/pro"]], providers: { "kimi/pro": { enabled: true, command: process.execPath } },
    }));
    const result = await dispatchReview({
      review_point: "detail", materials: { decision_log: "D-1" },
      hetero: { request: "packet/request.json" },
      same_source: { result_refs: ["quality/reviews/same.md"], brief: { goal: "g", boundary: "b", input_refs: "i", checkable_result: "c" } },
    }, {
      taskDir, outDir,
      trustedConfig: { command: [join(taskDir, "missing-third-review")], config: brokerConfig, attachmentRoot: taskDir, whReview: { stages: { detail: { initial: ["kimi/pro"] } } } },
    });
    expect(result.status).toBe("blocked");
    expect(result.hetero.status).toBe("unavailable");
    expect(result.material_id).toBeUndefined();
    expect(readFileSync(join(outDir, "same-source-brief.md"), "utf8")).not.toContain("material_id");
    expect(JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8")).request_binding.material_id).toBeUndefined();
  });
});

describe("Task 2: large non-diff bodies shard automatically instead of being rejected", () => {
  const expectCompleteShards = (packet, key, originalValue) => {
    const redacted = reviewMaterialBytes(key, originalValue);
    const pointerEntry = packet.deliveryManifest.find((entry) => entry.path.startsWith("materials/") && entry.path.includes(key));
    expect(pointerEntry, `canonical material entry for ${key}`).toBeTruthy();
    const pointer = JSON.parse(readFileSync(join(packet.bundleRoot, pointerEntry.path), "utf8"));
    const index = JSON.parse(readFileSync(join(packet.bundleRoot, pointer.shard_index_ref), "utf8"));
    expect(index.key).toBe(key);
    expect(index.full_bytes).toBe(redacted.length);
    expect(index.full_sha256).toBe(sha256(redacted));
    expect(index.shards.length).toBeGreaterThan(1);
    const parts = index.shards.map((shard, ordinal) => {
      expect(shard.offset).toBe(ordinal === 0 ? 0 : index.shards[ordinal - 1].offset + index.shards[ordinal - 1].bytes);
      const bytes = readFileSync(join(packet.bundleRoot, shard.ref));
      expect(bytes.length).toBe(shard.bytes);
      expect(sha256(bytes)).toBe(shard.sha256);
      expect(bytes.length).toBeLessThan(BULK_CARRIER_LIMIT_BYTES);
      expect(packet.deliveryManifest).toContainEqual(expect.objectContaining({ path: shard.ref, bytes: shard.bytes, sha256: shard.sha256 }));
      return bytes;
    });
    expect(Buffer.concat(parts).equals(redacted)).toBe(true);
    return index;
  };

  it("shards a >300 KiB non-diff body with ordered hashes that reproduce the exact redacted bytes", () => {
    const packetRoot = tempDir();
    const body = ("# 大段设计正文\n/Users/Hugh/private/secret.txt\n" + "甲乙丙丁".repeat(90_000)).slice(0, UNIT_INLINE_LIMIT_BYTES + 20_000);
    const packet = buildReviewMaterials({
      attachmentRoot: packetRoot,
      unit: "card",
      materials: {
        unit_material: body,
        intent_translation: "R-1 -> 交付",
        source_refs: "spec.md#R-1",
        context_packet: "quality/evidence/context.json",
        principle_check: "P-004 -> 不假绿",
      },
    });
    try {
      const index = expectCompleteShards(packet, "unit_material", body);
      expect(index.shards.length).toBeGreaterThan(1);
      const manifest = JSON.parse(readFileSync(join(packet.bundleRoot, "manifest.json"), "utf8"));
      expect(deliveredMaterialId(manifest.files)).toBe(packet.materialId);
    } finally {
      packet.dispose();
    }
  });

  it("splits a >4 MiB single file into multiple attachments each under 4 MiB", () => {
    const packetRoot = tempDir();
    const huge = "line-" + "z".repeat(1024) + "\n";
    const body = huge.repeat(Math.ceil((BULK_CARRIER_LIMIT_BYTES + 128 * 1024) / Buffer.byteLength(huge)));
    const packet = buildReviewMaterials({
      attachmentRoot: packetRoot,
      stage: "build-code",
      reviewScope: "terminal",
      materials: {
        changed_files: "src/app.mjs",
        implementation_assessment: body,
        test_context: "owned tests",
        open_risks: "none",
      },
      source: { diffPath: writeFile(packetRoot, "owned.diff", "diff --git a/src/app.mjs b/src/app.mjs\n@@ -1 +1 @@\n+x\n"), capturedHead: "a".repeat(40), baseCommit: "b".repeat(40) },
    });
    try {
      const index = expectCompleteShards(packet, "implementation_assessment", body);
      expect(index.shards.length).toBeGreaterThan(40);
    } finally {
      packet.dispose();
    }
  });

  it("splits a >4 MiB single-line body without newlines into bounded shards", () => {
    const packetRoot = tempDir();
    const body = `prefix-${"x".repeat(BULK_CARRIER_LIMIT_BYTES + 300 * 1024)}-suffix`;
    const packet = buildReviewMaterials({
      attachmentRoot: packetRoot,
      unit: "card",
      materials: {
        unit_material: body,
        intent_translation: "R-1 -> 交付",
        source_refs: "spec.md#R-1",
        context_packet: "quality/evidence/context.json",
        principle_check: "P-004 -> 不假绿",
      },
    });
    try {
      const index = expectCompleteShards(packet, "unit_material", body);
      expect(index.shards.length).toBeGreaterThan(40);
      expect(index.full_bytes).toBe(Buffer.byteLength(body));
    } finally {
      packet.dispose();
    }
  });

  it("surfaces real filesystem errors when the packet directory is not writable", () => {
    if (typeof process.getuid === "function" && process.getuid() === 0) return;
    const packetRoot = tempDir();
    const packets = join(packetRoot, ".wh-review-packets");
    mkdirSync(packets);
    chmodSync(packets, 0o555);
    let caught = null;
    try {
      buildReviewMaterials({ attachmentRoot: packetRoot, stage: "make-decision", reviewTrack: "detail", materials: DETAIL_MATERIALS });
    } catch (error) {
      caught = error;
    } finally {
      chmodSync(packets, 0o755);
    }
    expect(caught?.code).toBe("EACCES");
  });
});

describe("Task 2: spec-maker unit identity and whole-spec substitution guard", () => {
  it("maps make-decision + unit spec-maker to spec-maker and rejects the retired build-plan route", () => {
    expect(reviewContractFor({ stage: "make-decision", unit: "spec-maker" })).toBe("spec-maker");
    expect(reviewContractFor({ stage: "make-decision", review_track: "detail" })).toBe("detail");
    expect(() => reviewContractFor({ stage: "build-plan" })).toThrow(/unknown review stage/);
    expect(assertReviewIdentity({ stage: "make-decision", unit: "spec-maker" })).toMatchObject({ stage: "make-decision", unit: "spec-maker" });
    expect(() => assertReviewIdentity({ stage: "build-code", unit: "spec-maker" })).toThrow(/unit spec-maker/);

    const whReview = {
      version: 2,
      stages: {
        detail: { initial: ["kimi/detail"] },
        "spec-maker": { initial: ["kimi/spec"] },
      },
    };
    expect(resolveTrustedReviewRoute(whReview, "make-decision", null, null, null, "spec-maker")?.initial).toEqual(["kimi/spec"]);
    expect(resolveTrustedReviewRoute(whReview, "make-decision", "detail")?.initial).toEqual(["kimi/detail"]);

    const coalesced = reviewIdentityFromInput({ stage: "make-decision", review_track: "detail", materials: { unit: "spec-maker" } });
    expect(coalesced).toMatchObject({ stage: "make-decision", reviewTrack: "detail", unit: "spec-maker" });
    expect(reviewContractFor(coalesced)).toBe("spec-maker");
    const configCalls = [];
    const resolved = resolveReviewRouteIdentity(
      { stage: "make-decision", review_track: "detail", materials: { unit: "spec-maker" } },
      {
        loadConfig: (options) => { configCalls.push(options); return { whReview, config: {} }; },
        resolveRoute: (value, stage, track, kind, scope, unit) => resolveTrustedReviewRoute(value, stage, track, kind, scope, unit),
        selectProviders: (_config, route) => ({ providers: route.initial }),
      },
    );
    expect(configCalls).toEqual([{ requestedStage: "make-decision", requestedTrack: "detail", requestedReviewKind: null, requestedUnit: "spec-maker" }]);
    expect(resolved.provider_selection.providers).toEqual(["kimi/spec"]);
  });

  const specMakerRequest = (specIncrement) => ({
    stage: "make-decision",
    review_track: "detail",
    materials: {
      unit: "spec-maker",
      unit_material: {
        spec_increment: specIncrement,
        convergence_card: "十一格卡",
        intent_translation: "R-1 -> P1",
        route: "normal",
      },
      intent_translation: "R-1 -> P1",
      source_refs: ["spec.md#R-1"],
      context_packet: "quality/evidence/context.json",
      principle_check: "P-001 -> 单一正本",
      principle_source: `specs/Principles/README.md#p-001 sha256=${"a".repeat(64)}`,
    },
  });

  it("refuses a whole spec.md template skeleton pasted as spec_increment", () => {
    const wholeSpec = [
      "# 功能规格：示例功能",
      "## 这是什么，给谁用？",
      "给命令行使用者。",
      "## 一页看懂：谁要什么结果，怎么算通过？",
      "## 为什么做，给谁用？",
      "## 做成什么样？",
      "## 打算怎么做？",
      "## 阶段大纲：几个阶段，各交什么？",
      "## 谁先谁后？",
      "## 还有什么没定？",
      "## 实现设计（全局权威）",
      "### 代码锚点",
      "### 接口与失败语义",
      "### 需求到阶段追踪",
      "### 全局验证策略",
      "## Appendix A — 验收判据（唯一权威）",
    ].join("\n");
    let caught = null;
    try {
      validateBuildPlanRequest(specMakerRequest(wholeSpec));
    } catch (error) {
      caught = error;
    }
    expect(caught?.code).toBe("MATERIAL_FORBIDDEN");
    expect(caught?.message).toMatch(/whole spec\.md skeleton/);
  });

  it("accepts a legal spec-delta that mentions one identical whole-spec heading", () => {
    const delta = "本包只增量修改 `spec.md` 的 `## 实现设计（全局权威）` 下「代码锚点」一行，不改动整份规格骨架。";
    expect(() => validateBuildPlanRequest(specMakerRequest(delta))).not.toThrow();
  });
});

describe("Task 2: delivery_surface decycling and cross-repository S0 integrity", () => {
  it("phase and terminal delivery_surface judge review-time facts without requiring final-report or build-code stage row", () => {
    const contract = readRepo("skills/wh-review/contracts/build-code-phase.md");
    const section = contract.slice(contract.indexOf("## 交付面审查项"), contract.indexOf("## 作者怎样调用"));
    expect(section).not.toMatch(/final-report 里对应本 Phase 的真实进展[^\n]*已随 Phase 更新/);
    expect(section).toContain("未生成时不算缺项");
    expect(section).toContain("make-decision");
    expect(section).not.toMatch(/本 Phase 所属 stage 的 stage 行与声明步骤的 step evidence 已在位，本项才到位/);
    expect(section).toContain("execution_files");
    expect(section).toContain("冻结 S0");

    const roles = readRepo("workflows/build-code/references/phase-roles.md");
    const four = roles.slice(roles.indexOf("## 交付四项"), roles.indexOf("每 Phase 提交前"));
    expect(four).toContain("未生成时不算缺项");
    expect(four).toContain("make-decision");

    expect(readRepo("skills/spec-maker/references/section-details.md")).not.toContain("不截断、分片或换审查身份");
    expect(readRepo("skills/spec-maker/references/section-details.md")).toContain("自动写入有序分片");
    const detailContract = readRepo("skills/wh-review/contracts/make-decision-detail.md");
    expect(detailContract).not.toContain("带真实 `unit=spec-maker` 的 detail 是现整包计划合同");
    expect(detailContract).toContain("wh_review.stages.spec-maker");
    expect(readRepo("skills/wh-review/references/helper-integration.md")).not.toContain("仍用该地配置选源");
    expect(readRepo("skills/wh-review/references/helper-integration.md")).toContain("wh_review.stages.spec-maker");
    expect(readRepo("skills/wh-review/contracts/phase.md")).not.toContain("本面没有原则切片");
  });

  it("cross-repo same-named file claimed as reviewed in an unchanged repo fails S0 reconciliation", () => {
    const root = tempDir();
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const makeRepo = (name, changed) => {
      const dir = join(root, name);
      mkdirSync(dir);
      git(dir, "init", "-q", "-b", "main");
      git(dir, "config", "user.name", "task2 fixture");
      git(dir, "config", "user.email", "task2@example.invalid");
      git(dir, "config", "commit.gpgsign", "false");
      writeFile(dir, "same.mjs", "export const value = 1;\n");
      git(dir, "add", ".");
      git(dir, "commit", "-qm", "baseline");
      const head = git(dir, "rev-parse", "HEAD");
      if (changed) writeFile(dir, "same.mjs", `export const value = "${name}-changed";\n`);
      return { id: name, dir, head };
    };
    const wh = makeRepo("wh", true);
    const pb = makeRepo("pb", false);
    const attachmentRoot = join(root, "attachments");
    const taskDir = join(root, "task");
    mkdirSync(attachmentRoot);
    mkdirSync(join(taskDir, "quality/evidence"), { recursive: true });
    const paths = ["same.mjs"];
    const scope = {
      taskId: "t-cross",
      primaryRoot: wh.dir,
      repositories: [
        { id: "wh", sourceRoot: wh.dir, targetRepoRoot: wh.dir, baseCommit: wh.head, expectedHead: wh.head, expectedBranch: "main", paths },
        { id: "pb", sourceRoot: pb.dir, targetRepoRoot: pb.dir, baseCommit: pb.head, expectedHead: pb.head, expectedBranch: "main", paths },
      ],
      evidenceFiles: [],
      authorizationSource: { confirmationRef: "fixture", materialRefs: [] },
    };
    const changedBytes = Buffer.from('export const value = "wh-changed";\n');
    const s0 = {
      head_commit: wh.head,
      base_commit: wh.head,
      repositories: {
        wh: { head_commit: wh.head, base_commit: wh.head },
        pb: { head_commit: pb.head, base_commit: pb.head },
      },
      files: ["repos/wh/same.mjs", "repos/pb/same.mjs"],
      file_sha256: {
        "repos/wh/same.mjs": sha256(changedBytes),
      },
    };
    const executionBytes = JSON.stringify({ fixed_s0: s0 });
    writeFile(taskDir, "quality/evidence/execution.json", executionBytes);
    const materials = {
      changed_files: ["repos/wh/same.mjs", "repos/pb/same.mjs"],
      approved_spec: "AC-1: cross repo",
      acceptance_criteria: "AC-1: cross repo",
      test_evidence: "owned test",
      execution_files: executionBytes,
    };
    const context = {
      manifest: { activation_cohort: "post" },
      workspace: { worktreeRoot: wh.dir, targetRepoRoot: wh.dir, branch: "main", baselineCommit: wh.head },
      task: { taskPath: taskDir, identity: { taskId: "t-cross" } },
    };
    let caught = null;
    try {
      prepareTaskBoundBuildCodeReviewBundle(context, { stage: "build-code", review_scope: "terminal", materials }, {
        loadConfig: () => ({ attachmentRoot }),
        reviewReadScope: scope,
      });
    } catch (error) {
      caught = error;
    }
    expect(caught?.code).toBe("MATERIAL_INCOMPLETE");
    expect(caught?.message).toMatch(/repository|changed set|S0/);

    const singleCapture = captureReviewSource({
      sourceRoot: wh.dir, baselineCommit: wh.head, reviewDataRoot: attachmentRoot,
      writeSet: paths, repositoryId: "wh", secureRead: true, expectedHead: wh.head, expectedBranch: "main",
    });
    try {
      expect(singleCapture.changedPaths).toEqual(["repos/wh/same.mjs"]);
      expect(singleCapture.sourceBytes["repos/wh/same.mjs"].equals(changedBytes)).toBe(true);
    } finally {
      singleCapture.dispose();
    }

    writeFile(pb.dir, "deleted.mjs", "export const present = true;\n");
    const deletedS0 = {
      ...s0,
      files: ["repos/wh/same.mjs", "repos/pb/deleted.mjs"],
      deleted_files: ["repos/pb/deleted.mjs"],
    };
    let deletedCaught = null;
    try {
      prepareTaskBoundBuildCodeReviewBundle(context, {
        stage: "build-code", review_scope: "terminal",
        materials: { ...materials, changed_files: ["repos/wh/same.mjs"], execution_files: JSON.stringify({ fixed_s0: deletedS0 }) },
      }, {
        loadConfig: () => ({ attachmentRoot }),
        reviewReadScope: scope,
        captureSource: (options) => {
          const captured = captureReviewSource(options);
          if (options.repositoryId === "pb") {
            return { ...captured, changedPaths: ["repos/pb/deleted.mjs"], sourceBytes: {} };
          }
          return captured;
        },
      });
    } catch (error) {
      deletedCaught = error;
    }
    expect(deletedCaught?.code).toBe("MATERIAL_INCOMPLETE");
    expect(deletedCaught?.message).toMatch(/deleted_files lists a file that still exists/);
  });

  it("accepts same-named modified files in two repositories when S0 binds each repos/<id>/ path", () => {
    const root = tempDir();
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const makeRepo = (id) => {
      const dir = join(root, id);
      mkdirSync(dir);
      git(dir, "init", "-q", "-b", "main");
      git(dir, "config", "user.name", "task2 fixture");
      git(dir, "config", "user.email", "task2@example.invalid");
      git(dir, "config", "commit.gpgsign", "false");
      writeFile(dir, "src/shared.mjs", `export const value = "${id}-v1";\n`);
      git(dir, "add", ".");
      git(dir, "commit", "-qm", "baseline");
      const head = git(dir, "rev-parse", "HEAD");
      const bytes = Buffer.from(`export const value = "${id}-v2";\n`);
      writeFile(dir, "src/shared.mjs", bytes);
      return { id, dir, head, bytes };
    };
    const wh = makeRepo("wh");
    const pb = makeRepo("pb");
    const attachmentRoot = join(root, "attachments");
    const taskDir = join(root, "task");
    mkdirSync(attachmentRoot);
    mkdirSync(join(taskDir, "quality/evidence"), { recursive: true });
    const paths = ["src/shared.mjs"];
    const scope = {
      taskId: "t-cross-both",
      primaryRoot: wh.dir,
      repositories: [
        { id: "wh", sourceRoot: wh.dir, targetRepoRoot: wh.dir, baseCommit: wh.head, expectedHead: wh.head, expectedBranch: "main", paths },
        { id: "pb", sourceRoot: pb.dir, targetRepoRoot: pb.dir, baseCommit: pb.head, expectedHead: pb.head, expectedBranch: "main", paths },
      ],
      evidenceFiles: [],
      authorizationSource: { confirmationRef: "fixture", materialRefs: [] },
    };
    const s0 = {
      head_commit: wh.head,
      base_commit: wh.head,
      repositories: {
        wh: { head_commit: wh.head, base_commit: wh.head },
        pb: { head_commit: pb.head, base_commit: pb.head },
      },
      files: ["repos/wh/src/shared.mjs", "repos/pb/src/shared.mjs"],
      file_sha256: {
        "repos/wh/src/shared.mjs": sha256(wh.bytes),
        "repos/pb/src/shared.mjs": sha256(pb.bytes),
      },
    };
    writeFile(taskDir, "quality/evidence/execution.json", JSON.stringify({ fixed_s0: s0 }));
    const bundle = prepareTaskBoundBuildCodeReviewBundle({
      manifest: { activation_cohort: "post" },
      workspace: { worktreeRoot: wh.dir, targetRepoRoot: wh.dir, branch: "main", baselineCommit: wh.head },
      task: { taskPath: taskDir, identity: { taskId: "t-cross-both" } },
    }, {
      stage: "build-code", review_scope: "terminal",
      materials: {
        changed_files: ["repos/wh/src/shared.mjs", "repos/pb/src/shared.mjs"],
        acceptance_criteria: "AC-1: cross repo",
        implementation_assessment: "both repos updated",
        test_context: "owned test",
        open_risks: "none",
        execution_files: JSON.stringify({ fixed_s0: s0 }),
      },
    }, { loadConfig: () => ({ attachmentRoot }), reviewReadScope: scope });
    try {
      const source = JSON.parse(readFileSync(join(bundle.bundleRoot, "source.json"), "utf8"));
      expect(source.repositories.map((repo) => repo.id)).toEqual(["wh", "pb"]);
      const diff = readFileSync(join(bundle.bundleRoot, "changes.diff"), "utf8");
      expect(diff).toContain("a/repos/wh/src/shared.mjs");
      expect(diff).toContain("a/repos/pb/src/shared.mjs");
    } finally {
      bundle.dispose();
    }
  });
});
